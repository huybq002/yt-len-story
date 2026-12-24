// node tools/render.mjs still <phim> [rộng] [cảnh,cảnh]  → build/<phim>/xem/*.jpg: mỗi cú máy 1 ảnh + kiểm tra che khuất
// node tools/render.mjs clip  <phim> [rộng]              → build/<phim>/frames/<cảnh>/%05d.jpg (30 hình/giây, nhiều tiến trình chạy chung được)
// node tools/render.mjs muot  <phim>                     → dò nhân vật nhảy cóc giữa hai khung (không vẽ hình, nhanh)
// node tools/render.mjs catalog                          → in danh mục tên hợp lệ
import { createRequire } from 'module'; import fs from 'fs'; import http from 'http'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), [mode, name, w0, pick] = process.argv.slice(2);
let pw; for (const r of [root + '/', '/']) try { pw ??= createRequire(r)('playwright'); } catch {} if (!pw) { console.error('Thiếu playwright: npm i playwright && npx playwright install chromium'); process.exit(1); }
const srv = http.createServer((q, r) => { const p = q.url.split('?')[0]; if (p == '/') { r.setHeader('content-type', 'text/html'); return r.end('<body style="margin:0"><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script><script type="module" src="/engine/main.js"></script>'); } try { r.setHeader('content-type', 'text/javascript'); r.end(fs.readFileSync(path.join(root, path.normalize(p)))); } catch { r.statusCode = 404; r.end(); } }).listen(0, '127.0.0.1');
await new Promise(r => srv.once('listening', r));
const gpu = process.env.GPU ? ['--use-gl=angle', '--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const b = await pw.chromium.launch({ args: gpu }), pg = await b.newPage(); let bad = 0; pg.on('pageerror', e => { bad = 1; console.log('LỖI', e.message, e.stack?.split('\n')[1] ?? ''); }); pg.on('console', m => m.type() == 'error' && console.log(m.text().slice(0, 900)));
await pg.goto(`http://127.0.0.1:${srv.address().port}/`); for (let k = 0; k < 300 && !bad && !await pg.evaluate('window.ready'); k++) await new Promise(r => setTimeout(r, 100)); if (bad) process.exit(1);
if (mode == 'catalog') { const c = await pg.evaluate(() => catalog); fs.writeFileSync(root + '/engine/catalog.json', JSON.stringify(c, null, 1).replace(/\n\s{2,}/g, ' ')); for (const k in c) console.log(k + ': ' + c[k].join(', ')); await b.close(); srv.close(); process.exit(bad); }
const film = JSON.parse(fs.readFileSync(`${root}/phim/${name}/phim.json`)), out = `${root}/build/${name}`, T = JSON.parse(fs.readFileSync(out + '/timeline.json')), [ax, ay] = (film.format ?? '9:16').split(':').map(Number);
const short = +(w0 ?? 540), W = ax <= ay ? short : Math.round(short * ax / ay / 2) * 2, H = ax <= ay ? Math.round(short * ay / ax / 2) * 2 : short; await pg.setViewportSize({ width: W, height: H }); await pg.evaluate(([w, h]) => setup(w, h), [W, H]);
const save = (f, d) => { fs.writeFileSync(f + '.tmp', Buffer.from(d.split(',')[1], 'base64')); fs.renameSync(f + '.tmp', f); }, FPS = 30, C = 30, moc = x => Math.floor(x * FPS + .5 + 1e-6), soKhung = s => moc(s.start + s.dur) - moc(s.start);   // số khung tính theo mốc trên cả phim nên không lệch dồn với tiếng; tools/mux.py tính y hệt
const ids = pick ? pick.split(',') : T.scenes.map(s => s.id), rot = +(process.env.WORKER ?? 0) % ids.length; ids.unshift(...ids.splice(rot)); let warn = [];
const phan = process.env.PHAN?.split('/').map(Number);   // PHAN=3/16: máy số 3 trong 16 máy, các khúc 1 giây chia xoay vòng để cảnh nặng rải đều cho mọi máy
for (const id of ids) {
  const i = T.scenes.findIndex(s => s.id == id), tl = T.scenes[i]; if (!tl) { console.log('không có cảnh', id); continue; } let ok = false; const load = async () => { if (!ok) { await pg.evaluate(([f, i, t]) => load(f, i, t), [film, id, tl]); ok = true; } };
  if (mode == 'muot') { await load(); (await pg.evaluate(f => smooth(f), FPS)).forEach(x => warn.push(`${id}: ${x}`)); continue; }
  if (mode == 'still') { await load(); fs.mkdirSync(out + '/xem', { recursive: true }); const only = process.env.SHOT; for (let k = 0; k < tl.shots.length; k++) { if (only && +only != k + 1) continue; const s = tl.shots[k], r = await pg.evaluate(k => check(k), k); r.forEach(x => warn.push(`${id} cú máy ${k + 1}: ${x}`)); if (!only && k == tl.shots.length - 1) fs.writeFileSync(`${out}/xem/${id}.txt`, warn.filter(x => x.startsWith(id + ' cú')).join('\n')); const us = process.env.U?.split(',').map(Number) ?? [.6]; for (const u of us) save(`${out}/xem/${String(i + 1).padStart(2, 0)}_${id}_${k + 1}${us.length > 1 ? '_' + u : ''}.jpg`, await pg.evaluate(t => frame(t), s.t0 + (s.t1 - s.t0) * u)); } continue; }
  const d = `${out}/frames/${id}`, L = `${out}/lock`; fs.mkdirSync(d, { recursive: true }); fs.mkdirSync(L, { recursive: true }); const N = soKhung(tl); let c = 0, t0 = Date.now(), g0 = 0; for (const s of T.scenes.slice(0, i)) g0 += Math.ceil(soKhung(s) / C);   // số thứ tự khúc đầu cảnh, tính trên cả phim
  for (let a = 0; a < N; a += C) { if (phan && (g0 + a / C) % phan[1] != phan[0]) continue; try { fs.mkdirSync(`${L}/${id}-${a}`); } catch { continue; } for (let k = a; k < Math.min(N, a + C); k++) { const f = `${d}/${String(k).padStart(5, 0)}.jpg`; if (fs.existsSync(f)) continue; await load(); save(f, await pg.evaluate(t => frame(t), k / FPS)); c++; } }
  if (c) console.log(id, c, 'khung', ((Date.now() - t0) / c | 0) + 'ms/khung');
}
if (mode == 'muot') bad ||= +!!warn.length;
if (mode == 'muot') warn.length && console.log('NHẢY CÓC:\n- ' + warn.join('\n- '));
else if (warn.length) console.log('CẢNH BÁO máy quay:\n- ' + warn.join('\n- ')); else if (mode == 'still') console.log('Máy quay: không thấy lỗi che khuất / lệch khung');
await b.close(); srv.close(); process.exit(bad);
