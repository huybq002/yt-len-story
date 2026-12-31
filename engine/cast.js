// Dàn nhân vật len: búp bê người / thú đứng hai chân, thú bốn chân, chim, em bé.
import { THREE, PI, V, G, at, rnd, hash, mergeGeometries, felt, ball, box, lathe, cap, tube, cone, ring, curls, coils, stitch, glow, glowMat, mat, shiny } from './felt.js';

// Mắt có mí: chính con mắt khép lại theo đường mí cong, viền mi mảnh chạy sát mép cắt (không gắn mảnh da rời nên không lồi, không hở).
// set(h, n): h = 1 mở hết … 0 nửa mắt; dưới .4 nhìn từ trên xuống thành lườm; n = mí nghiêng (theo mày).
function cutEye(k, color) {
  const rx = .053 * k, ry = .061 * k, rz = .032 * k, N = 14, Q = 7, eye = new THREE.MeshPhysicalMaterial({ color: '#0b0705', roughness: .12 }), edge = (u, h, n) => (h + n * u) * ry * Math.sqrt(Math.max(0, 1 - u * u));
  const orb = (r, m, s, z = 0) => new THREE.Mesh(new THREE.SphereGeometry(r * k, 36, 30).scale(...s).translate(0, 0, z), m), orbs = color ? [orb(.04, eye, [1, 1.15, .6], .014), orb(.056, new THREE.MeshPhysicalMaterial({ color, roughness: .2 }), [1, 1.12, .55])] : [orb(.053, eye, [1, 1.15, .6])];
  const base = orbs.map(o => o.geometry.attributes.position.array.slice()), lash = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(V(-rx, 0, rz), V(rx, 0, rz)), N, .006 * k, Q), mat('#0d0806')); let was = '';
  return { parts: [...orbs, lash], set(h, n) {
    const key = h.toFixed(3) + n.toFixed(3); if (key == was) return; was = key; const open = h > .96; lash.visible = !open; const dry = Math.min(1, Math.max(0, (.96 - h) / .12)); for (const o of orbs) o.material.specularIntensity = 1 - dry; // mí khép thì bỏ bóng, không thì mép cắt bắt đèn thành đốm trắng
    orbs.forEach((o, j) => { const b = base[j], a = o.geometry.attributes.position; for (let i = 0; i < b.length; i += 3) a.array[i + 1] = open ? b[i + 1] : Math.min(b[i + 1], edge(b[i] / rx, h, n)); a.needsUpdate = true; });
    if (open) return; const a = lash.geometry.attributes.position, th = Math.min(1, (1 - h) / .25) * .0085 * k; for (let i = 0; i <= N; i++) { const u = -1 + 2 * i / N, y = edge(u, h, n), z = rz * Math.sqrt(Math.max(0, 1 - u * u - (y / ry) ** 2)) + (color ? .004 * k : 0), r = th * Math.sqrt(1 - .98 * u * u); for (let q = 0; q <= Q; q++) { const w = q / Q * 2 * PI; a.setXYZ(i * (Q + 1) + q, u * rx * .985, y + Math.cos(w) * r, z + Math.sin(w) * r); } } a.needsUpdate = true; lash.geometry.computeVertexNormals();
  } };
}


const R = .5;
const onFace = (x, y, k = 1) => { const yy = y / .93; return [x, y, Math.sqrt(Math.max(.0001, R * R - x * x - yy * yy)) * .95 * k]; };
// loài thú dùng cho búp bê đứng hai chân
export const SPECIES = {
  rabbit: { fur: '#e9e0d6', in: '#eab0aa', ear: 'long', tail: 'puff', nose: '#d9807a' }, bear: { fur: '#8a5a38', in: '#c99a6c', ear: 'round', snout: '#d2a878', tail: 'puff', nose: '#2a1a14' },
  fox: { fur: '#d4692e', in: '#3a2620', ear: 'point', snout: '#f4e6d4', tail: 'bush', nose: '#2a1a14', tip: '#f7ecdc' }, cat: { fur: '#a9a29c', in: '#e7b1a8', ear: 'point', snout: '#efe8e0', tail: 'thin', nose: '#d98078', whisk: 1 },
  dog: { fur: '#c49462', in: '#7a5232', ear: 'flop', snout: '#f0e0c8', tail: 'thin', nose: '#2a1a14' }, mouse: { fur: '#9d958f', in: '#efb7b0', ear: 'big', snout: '#cfc6bf', tail: 'rat', nose: '#d9807a', whisk: 1 },
  pig: { fur: '#efb0a6', in: '#d98a84', ear: 'point', snout: '#e8988f', tail: 'curl', nose: null, pig: 1 }, tiger: { fur: '#e2913a', in: '#f6e8d4', ear: 'round', snout: '#f8eddc', tail: 'thin', nose: '#c8605a', stripe: '#3a241a', whisk: 1 },
  wolf: { fur: '#767c86', in: '#3b3e46', ear: 'point', snout: '#d9d9da', tail: 'bush', nose: '#1f1a1c', tip: '#d9d9da' }, lion: { fur: '#dba452', in: '#b47a34', ear: 'round', snout: '#f3dfb8', tail: 'thin', nose: '#5a3424', mane: '#8a4a22' },
  frog: { fur: '#7fae52', in: '#5b8a3a', ear: 'frog', tail: null, nose: null, wide: 1 }, monkey: { fur: '#7a5036', in: '#e2b48c', ear: 'side', snout: '#e6bd96', tail: 'thin', nose: '#5a3828' },
  chick: { fur: '#f2cf5a', in: '#e8b83a', ear: null, tail: 'puff', beak: '#e8893a' }, owl: { fur: '#8d6a4c', in: '#5b4230', ear: 'tuft', tail: null, beak: '#e0a040', disc: '#e8d6b8' }, turtle: { fur: '#8fae6a', in: '#5b7a44', ear: null, tail: null, shell: '#8a5e34' },
};

function ears(H, sp) {
  const f = sp.fur, n = sp.in;
  for (const s of [-1, 1]) {
    if (sp.ear == 'long') H.add(at(G(ball(.11, f, { s: [1, 3.1, .55], fuzz: 1400 }), at(ball(.07, n, { s: [1, 3.3, .3], fuzz: 500 }), 0, 0, .045)), s * .17, .74, -.04, -.08, 0, -s * .16));
    if (sp.ear == 'round' || sp.ear == 'big') { const r = sp.ear == 'big' ? .25 : .15; H.add(at(G(ball(r, f, { s: [1, 1, .45], fuzz: 1000 }), at(ball(r * .66, n, { s: [1, 1, .3], fuzz: 400 }), 0, 0, r * .33)), s * (sp.ear == 'big' ? .42 : .34), sp.ear == 'big' ? .4 : .38, -.04, 0, 0, -s * .3)); }
    if (sp.ear == 'point') H.add(at(G(cone(.16, .34, f, { fuzz: 1000 }), at(cone(.1, .24, n, { fuzz: 400 }), 0, -.02, .075, .1)), s * .28, .5, -.02, -.05, 0, -s * .38));
    if (sp.ear == 'flop') H.add(at(ball(.13, n, { s: [.8, 1.9, .5], fuzz: 1200 }), s * .47, .12, .02, 0, 0, s * .28));
    if (sp.ear == 'side') H.add(at(G(ball(.14, f, { s: [.8, 1, .5], fuzz: 600 }), at(ball(.09, n, { s: [.8, 1, .3], fuzz: 200 }), 0, 0, .05)), s * .52, .03, 0, 0, s * .3, 0));
    if (sp.ear == 'tuft') H.add(at(cone(.09, .26, f, { fuzz: 700, len: .06 }), s * .3, .5, .02, 0, 0, -s * .6));
    if (sp.ear == 'frog') H.add(at(ball(.16, f, { fuzz: 700 }), s * .24, .4, .14));
    if (sp.disc) H.add(at(ball(.2, sp.disc, { s: [1, 1.05, .3], fuzz: 900, len: .04 }), s * .175, -.02, .4, .02, s * .36));
  }
}
function tailOf(sp) {
  const f = sp.fur, k = sp.tail; if (!k) return null;
  if (k == 'puff') return at(ball(.13, f, { fuzz: 1200, len: .06 }), 0, .4, -.47);
  if (k == 'bush') return at(G(ball(.17, f, { s: [1, 2, 1], fuzz: 2400, len: .07 }), at(ball(.12, sp.tip ?? f, { s: [1, 1.2, 1], fuzz: 900, len: .07 }), 0, .3, 0)), .12, .5, -.62, -.75, 0, -.25);
  if (k == 'curl') return tube([[0, .42, -.4], [.07, .47, -.48], [0, .53, -.53], [-.06, .47, -.56], [.02, .42, -.62]], .025, f, { fuzz: 200 });
  return tube([[0, .35, -.4], [.05, .32, -.62], [.12, .5, -.76], [.1, .75, -.76]], k == 'rat' ? .022 : .045, k == 'rat' ? sp.in : f, { fuzz: 500 });
}
function hats(H, o) {
  const h = o.hat, c = o.hatColor;
  if (h == 'non-la') H.add(at(G(felt(new THREE.ConeGeometry(.78, .5, 40, 5, true), c ?? '#e3cd94', { side: THREE.DoubleSide, fuzz: 2200, len: .02, rep: [9, 1] }), ...[.2, .4, .6, .76].map(r => at(ring(r, .008, '#c2a662', { fuzz: 80 }), 0, .25 - r * .645, 0, PI / 2))), 0, .53, -.02, -.1));
  if (h == 'santa' || h == 'gnome') { const k = c ?? (h == 'santa' ? '#c33535' : '#4a7a52'); H.add(at(lathe([[.5, 0], [.44, .2], [.28, .45], [.12, .66], [0, .74]], k, { fuzz: 2600 }), 0, .2, -.03, -.12), at(ring(.49, .075, h == 'santa' ? '#f6efe4' : '#e8c86a', { fuzz: 1500, len: .05 }), 0, .23, -.03, PI / 2 - .12), at(ball(.095, '#f6efe4', { fuzz: 600, len: .05 }), 0, .95, -.12)); }
  if (h == 'helmet') { const k = c ?? '#9aa0ab'; H.add(at(lathe([[.53, 0], [.52, .14], [.42, .34], [.2, .47], [0, .5]], k, { fuzz: 2200, len: .02 }), 0, .14, -.03, -.08), at(ring(.53, .045, o.hatTrim ?? '#c9a24a', { fuzz: 700 }), 0, .17, -.03, PI / 2 - .08), curls(Array.from({ length: 9 }, (_, i) => { const a = -1.05 + i * .26; return [0, .2 + Math.cos(a) * .52, -.03 + Math.sin(a) * .5, .085]; }), '#b7372c', { fuzz: 900 })); }   // mũ sắt lính La Mã
  if (h == 'beanie') H.add(at(lathe([[.51, 0], [.5, .15], [.38, .34], [.16, .45], [0, .47]], c ?? '#d98a3a', { fuzz: 2600 }), 0, .15, -.03, -.1), at(ring(.5, .06, o.hatTrim ?? '#f0e2c8', { fuzz: 1100 }), 0, .18, -.03, PI / 2 - .1), at(ball(.11, o.hatTrim ?? '#f0e2c8', { fuzz: 900, len: .06 }), 0, .67, -.09));
  if (h == 'crown') { H.add(at(lathe([[.4, 0], [.43, .1], [.45, .22], [.43, .3]], c ?? '#e9b94a', { side: THREE.DoubleSide, fuzz: 900 }), 0, .34, 0)); const L = []; for (let i = 0; i < 8; i++) { const a = i * .7854; L.push([Math.sin(a) * .44, .68, Math.cos(a) * .44, .055]); } H.add(curls(L, '#f7dc8a', { fuzz: 300 })); }
  if (h == 'bang') H.add(...[[.19, .05, .1], [.25, -.06, .03], [.31, .04, -.04]].map(([y, z, x]) => at(ring(.485 - Math.max(0, y - .2) * .5, .05, c ?? '#efe6d2', { fuzz: 700, len: .02 }), 0, y, -.02, PI / 2 + x, z, 0)), at(ball(.075, c ?? '#efe6d2', { fuzz: 300, len: .02 }), .49, .17, .1), at(cap(.028, .13, c ?? '#efe6d2', { fuzz: 200, len: .02 }), .54, .06, .1, 0, 0, .35));   // băng vải quấn đầu
  if (h == 'turban') H.add(...[0, 1, 2].map(i => at(ring(.47 - i * .1, .11, c ?? '#e3cfa6', { fuzz: 1000 }), 0, .27 + i * .12, 0, PI / 2 - .12 + i * .05)));
  if (h == 'straw' || h == 'wide' || h == 'witch') { const k = c ?? (h == 'straw' ? '#dcb765' : h == 'witch' ? '#4a3a68' : '#6b4a32'), t = h == 'witch' ? [[.42, 0], [.3, .3], [.14, .62], [0, .85]] : [[.42, 0], [.41, .2], [.34, .32], [0, .35]]; H.add(at(lathe(t, k, { fuzz: 1800 }), 0, .3, -.02), at(ball(.72, k, { s: [1, .05, 1], fuzz: 2200 }), 0, .31, -.02), at(ring(.42, .035, o.hatTrim ?? '#a8443a', { fuzz: 300 }), 0, .36, -.02, PI / 2)); }
  if (h == 'bow') H.add(at(G(ball(.09, c ?? '#d9566a', { s: [1.3, 1, .6], fuzz: 400 }), at(ball(.09, c ?? '#d9566a', { s: [1.3, 1, .6], fuzz: 400 }), .2, 0, 0), at(ball(.05, c ?? '#d9566a', { fuzz: 200 }), .1, 0, .03)), .2, .44, .2, 0, 0, -.35));
  if (h == 'flowers') for (let i = 0; i < 9; i++) { const a = -1.9 + i * .475; H.add(at(ball(.075, ['#f2b8b0', '#f6e9e0', '#f3d27a'][i % 3], { fuzz: 350 }), Math.sin(a) * .47, .3, Math.cos(a) * .44)); }
}

// dáng người: [rộng thân, cao thân, rộng đầu, cao đầu, cỡ đầu]
export const SHAPES = { thuong: [1, 1, 1, 1, 1], cao: [.9, 1.24, .97, 1.05, .96], beo: [1.3, .97, 1.09, .96, 1.02], lun: [1.14, .8, 1.06, .94, 1.04], gay: [.8, 1.12, .9, 1.1, .94], nho: [.92, .86, 1, 1, 1.08] };
export function doll(o = {}) {
  const sp = SPECIES[o.species], skin = o.skin ?? sp?.fur ?? '#e9b48c', robe = o.robe ?? '#6fa3b4', root = G(), body = G(), head = G(), fr = sp ? 1 : 0, torso = G(), [bw, bh, hw, hh, hs2] = SHAPES[o.shape ?? 'thuong'] ?? SHAPES.thuong; body.add(torso); torso.scale.set(bw, bh, bw); if (sp && o.fur) sp.fur = o.fur; root.add(body);
  // ---- thân, áo
  const pants = o.outfit == 'pants';
  if (pants) { torso.add(lathe([[0, 1.1], [.17, 1.09], [.29, .98], [.34, .72], [.37, .5], [.35, .4], [0, .38]], robe, { fuzz: 3400, lump: .018 })); for (const s of [-1, 1]) root.add(at(cap(.135, .22, o.pants ?? '#4a5a78', { fuzz: 1000 }), s * .17, .31, 0)); }
  else torso.add(lathe([[0, 1.1], [.17, 1.09], [.29, .98], [.34, .72], [.4, .4], [.46, .14], [.445, .055], [0, .055]], robe, { fuzz: 4200, lump: .018 }), stitch(o.coat ? .462 : .468, .235, o.trim ?? '#f0dcae'));
  if (o.belly) torso.add(ball(.27, robe, { s: [1.05, 1, .85], fuzz: 1500, lump: .015 })), torso.children.at(-1).position.set(0, .5, .22);
  if (o.belt) torso.add(at(ring(.355, .035, o.belt), 0, .66, 0, PI / 2));
  if (o.coat) torso.add(lathe([[.2, 1.12], [.34, 1.0], [.395, .72], [.46, .42], [.52, .2]], o.coat, { ps: .42, pl: 2 * PI - .84, side: THREE.DoubleSide, fuzz: 4200, lump: .02 }), ...[-1, 1].map(s => tube([[s * .1, 1.08, .19], [s * .15, .95, .33], [s * .175, .7, .375], [s * .2, .42, .43], [s * .22, .2, .49]], .03, o.coat, { fuzz: 500 })));
  if (o.sash) torso.add(tube([[-.24, 1.05, .1], [-.08, .92, .33], [.12, .78, .38], [.34, .64, .2]], .045, o.sash, { fuzz: 500 }));
  if (o.scarf) torso.add(at(ring(.27, .085, o.scarf, { fuzz: 1500 }), 0, 1.04, .02, PI / 2), at(box(.15, .42, .07, o.scarf, { fuzz: 700 }), .16, .82, .33, -.18, 0, .1));
  if (o.apron) torso.add(lathe([[.352, .74], [.405, .45], [.462, .22]], o.apron, { ps: -.75, pl: 1.5, side: THREE.DoubleSide, fuzz: 1000 }));
  if (o.buttons) for (let i = 0; i < 3; i++) torso.add(at(ball(.03, o.buttons, { fuzz: 60, len: .01 }), 0, .92 - i * .15, .325 + i * .026));
  if (o.cape) torso.add(lathe([[.26, 1.12], [.4, .95], [.5, .6], [.6, .2]], o.cape, { ps: 1.1, pl: 2 * PI - 2.2, side: THREE.DoubleSide, fuzz: 3600, lump: .03 }));
  if (sp?.shell) torso.add(at(ball(.44, sp.shell, { s: [1, 1.1, .5], fuzz: 2200 }), 0, .66, -.3), ...[[0, .72], [-.2, .9], [.2, .9], [-.2, .5], [.2, .5]].map(([x, y]) => at(ball(.12, '#b98a52', { s: [1, 1, .3], fuzz: 300 }), x, y, -.51 + Math.abs(x) * .15)));
  const tail = sp && tailOf(sp); if (tail) torso.add(tail);
  const legs = pants ? root.children.filter(c => c !== body) : [];
  const feet = [-1, 1].map(s => at(ball(.13, o.shoe ?? (sp ? skin : '#5a3822'), { s: [1, .75, 1.35], fuzz: 500 }), s * .19, .09, .1)); root.add(...feet);
  const arms = [-1, 1].map(s => {
    const a = G(lathe([[0, .06], [.1, .03], [.115, -.12], [.135, -.33], [.13, -.42], [0, -.42]].reverse().reverse(), o.sleeve ?? o.coat ?? robe, { fuzz: 1300 }), at(ball(.092, o.gloves ?? skin, { fuzz: 450, len: .02 + fr * .015 }), 0, -.475, 0), at(ball(.04, o.gloves ?? skin, { s: [.8, 1.25, .8], fuzz: 120, len: .016 }), -s * .072, -.44, .05, .25, 0, s * .5));
    a.position.set(s * .35 * bw, 1.0 * bh, .065); a.userData.hand = at(G(), 0, -.5, .03); a.add(a.userData.hand); a.userData.elbow = elbowRig(a); body.add(a); return a;
  });
  // ---- đầu, mặt
  head.position.y = 1.02 * bh; body.add(head); const H = at(G(), 0, .46 * hh * hs2, 0); H.scale.set(hw * hs2, hh * hs2, hw * hs2); head.add(H);
  H.add(ball(R, skin, { s: [1, .93, .95], fuzz: sp ? 6000 : 5200, len: sp ? .046 : .02, wid: sp ? .0022 : .0017, bump: sp ? 1.6 : .8, soft: !sp, lump: .008 })); if (sp) ears(H, sp);
  const ey = sp?.ear == 'frog' ? .42 : -.02, ex = sp?.ear == 'frog' ? .24 : .185, fz = p => sp?.ear == 'frog' ? [p[0], p[1], .29 + (p[2] - .4) * .2] : sp?.disc ? [p[0], p[1], p[2] + .045] : p, eyes = G(), lids = G(), brows = [], tears = G(), happy = G(), gaze = [], cheeks = [], eyeC = o.eyes; H.add(eyes, lids, happy, tears);
  for (const s of [-1, 1]) {
    const [x, y, z0] = fz([s * ex, ey, onFace(s * .185, -.02)[2]]), k = (o.eyeSize ?? 1) * 1.1, z = z0 + fr * .014, E = at(G(), x, y, z), ball3 = (r, m, sc) => { const q = new THREE.Mesh(new THREE.SphereGeometry(r * k, 22, 16), m); q.scale.set(...sc); return q; };
    const white = ball3(.066, new THREE.MeshStandardMaterial({ color: '#e4dccf', roughness: .6 }), [1, 1.15, .5]), pup = G(), cut = cutEye(k, eyeC); pup.add(...cut.parts);
    const hl = ball3(.0135, glowMat('#ffffff'), [1, 1, 1]), h2 = ball3(.0065, glowMat('#dfe8ff'), [1, 1, 1]); hl.position.set(.017 * k, .023 * k, .033 * k + (eyeC ? .01 : 0)); h2.position.set(-.012 * k, -.02 * k, .034 * k + (eyeC ? .01 : 0)); pup.add(hl, h2); E.add(white, pup); eyes.add(E);
    gaze.push({ E, white, pup, cut, hl, h2, s, k });
    const arc = sg => tube([-1, -.5, 0, .5, 1].map(u => { const p = onFace(s * .185 + u * .072, -.02 + sg * (1 - u * u) * .042 - (sg > 0 ? .012 : 0), 1.015); return sp?.ear == 'frog' ? [s * ex + u * .072, ey + sg * (1 - u * u) * .04, .3] : fz([p[0], p[1], p[2] + fr * .012]); }), .0125, '#2a160e', { fuzz: 40, len: .01 }); lids.add(arc(-1)); happy.add(arc(1));
    if (sp?.ear != 'frog') { const c = onFace(s * .19, .14, 1.02), b = at(G(tube([-1, 0, 1].map(u => { const p = fz(onFace(s * .19 + u * .07, .125 + (1 - u * u) * .02 - s * u * .012, 1.02)); return [p[0] - c[0], p[1] - c[1], p[2] - c[2]]; }), o.beard ? .024 : .014, o.brow ?? (sp ? sp.in : o.hair) ?? '#4a2c1a', { fuzz: 220, len: .02 })), ...c); b.userData.y = c[1]; brows.push(b); H.add(b); }
    const cp = onFace(s * .29, -.13), ck = at(ball(.085, o.cheek ?? '#e88a78', { s: [1, .72, .22], fuzz: 260, len: .016, lump: 0 }), cp[0], cp[1], cp[2] - (sp ? -.008 : .008), .12, s * .62, 0); ck.userData.y = cp[1]; cheeks.push(ck); H.add(ck);
    const tr = new THREE.Mesh(new THREE.SphereGeometry(.028, 12, 10), new THREE.MeshStandardMaterial({ color: '#a8dcff', roughness: .05, emissive: '#3a6c96' })); tr.scale.set(.8, 1.3, .5); tears.add(tr);
  }
  // mõm, mũi, mỏ
  let mz = 1.012, my = -.2, mw = 1;
  if (sp?.snout) { H.add(at(ball(.19, sp.snout, { s: sp.pig ? [.9, .7, .8] : [1.05, .78, .85], fuzz: 1100, len: .03 }), 0, -.14, .4)); my = -.2; mz = null; }
  const mp = (u, dy) => mz ? onFace(u * .06 * mw, my + dy, o.beard ? 1.07 : mz) : [u * .06, my + dy, .4 + .1615 * Math.sqrt(Math.max(0, 1 - (u * .06 / .2) ** 2 - ((my + dy + .14) / .148) ** 2)) + .004];
  if (sp?.wide) mw = 2.6; if (o.beard) my = -.215;
  if (sp?.beak) { const k = at(G(at(cone(.075, .17, sp.beak, { fuzz: 150, len: .012 }), 0, .012, .05, PI / 2), at(cone(.055, .11, sp.beak, { fuzz: 80, len: .01 }), 0, -.03, .03, PI / 2 + .25)), 0, -.12, .46); H.add(k); H.userData.jaw = k.children[1]; }
  else if (sp?.pig) { H.add(at(ball(.1, '#dc857c', { s: [1.1, .8, .5], fuzz: 300 }), 0, -.1, .555)); for (const s of [-1, 1]) H.add(at(ball(.02, '#8a4640', { s: [.8, 1.2, .5], fuzz: 0 }), s * .037, -.1, .605)); }
  else if (sp?.nose) H.add(at(ball(.05, sp.nose, { s: [1.25, .85, .8], fuzz: 80, len: .01 }), 0, -.075, sp.snout ? .55 : .49));
  else if (!sp) H.add(at(ball(o.noseSize ?? .047, o.nose ?? '#dd9a74', { fuzz: 200, len: .014 }), ...onFace(0, -.085, 1.03)));
  if (sp?.whisk) for (const s of [-1, 1]) for (const a of [-.03, .02]) H.add(tube([[s * .15, -.13 + a, .5], [s * .32, -.12 + a * 2, .47], [s * .44, -.14 + a * 3, .4]], .005, '#f4efe8', { fuzz: 0 }));
  if (sp?.stripe) for (const [x, w] of [[0, .16], [-.11, .12], [.11, .12]]) H.add(tube([0, .5, 1].map(u => onFace(x, .28 + u * w, 1.03)), .02, sp.stripe, { fuzz: 200 }));
  const mc = '#93392f', ln = (f, w = 1.35, r = .0115) => tube([-1, -.5, 0, .5, 1].map(u => mp(u * w, f(u))), r, mc, { fuzz: 30, len: .008 }), M = { smile: ln(u => -(1 - u * u) * .036 + .008), soft: ln(u => -(1 - u * u) * .018, .85), sad: ln(u => (1 - u * u) * .036 - .026, 1.2), flat: ln(u => -.006, .9), wavy: ln(u => Math.sin(u * 5.2) * .012 - .008, 1.15), smirk: ln(u => u * .018 - (1 - u * u) * .016, 1.1) };
  const gp = mp(0, .006), grin = at(G(new THREE.Mesh(new THREE.SphereGeometry(1, 26, 14, 0, 2 * PI, PI / 2, PI / 2), new THREE.MeshStandardMaterial({ color: '#5a1a1a', roughness: .8, side: THREE.DoubleSide })), at(new THREE.Mesh(new THREE.SphereGeometry(.42, 18, 12), new THREE.MeshStandardMaterial({ color: '#e07a76', roughness: .7 })), 0, -.56, .62)), gp[0], gp[1], gp[2] - .006); grin.scale.set(.088 * Math.min(1.7, mw), .078, .026); M.grin = grin;
  const mo = at(G(ball(.052, '#5a1f1c', { s: [mw * .9, 1, .35], fuzz: 0, lump: 0 }), at(ball(.027, '#d9706a', { s: [mw, .6, .4], fuzz: 0, lump: 0 }), 0, -.018, .008)), ...mp(0, -.012)); M.open = mo; if (!sp?.beak) H.add(...Object.values(M));
  // ---- tóc, râu, khăn
  const hs = o.hairStyle ?? (o.veil ? 'part' : 'curly'), hc = o.hair;
  if (sp?.mane) { const L = []; for (let i = 0; i < 46; i++) { const a = i / 46 * 2 * PI; for (const [r, z, k] of [[.5, .12, .13], [.56, -.06, .15]]) L.push([Math.sin(a) * r, Math.cos(a) * r * .95, z, k]); } H.add(coils(L, sp.mane, { len: .05 })); }
  if (hc && !sp && !o.veil && hs == 'curly') { const L = []; for (let i = 0; i < 560; i++) { const y = 1 - 2 * (i + .5) / 560, a = i * 2.39996, r = Math.sqrt(1 - y * y), x = r * Math.cos(a), z = r * Math.sin(a); if (z > .1 && y < .52 + Math.abs(x) * -.25 || y < -.62) continue; L.push([x * .5, y * .475 + .015, z * .485, rnd(.05, .072)]); } H.add(coils(L, hc)); }
  if (hc && !sp && !o.veil && ['short', 'long', 'bun', 'pigtails', 'bald'].includes(hs)) {
    if (hs != 'bald') { const L = []; for (let i = 0; i < 44; i++) for (const half of [0]) { const a = i / 44 * 2 * PI, front = Math.cos(a) > .35, end = front ? .62 + rnd(-.05, .05) : hs == 'short' ? 1.75 : 1.95, p = []; for (let k = 0; k <= 7; k++) { const th = .03 + (end - .03) * k / 7, aa = a + (front ? Math.sin(a) * .5 * k / 7 : 0); p.push(V(Math.sin(th) * Math.sin(aa) * .515, Math.cos(th) * .485 + .015, Math.sin(th) * Math.cos(aa) * .495)); } if (hs == 'long' && !front) { const q = p[7]; p.push(V(q.x * 1.05, q.y - .25, q.z * 1.03), V(q.x * .98, q.y - .5, q.z * 1.0)); } L.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 18, .042, 6)); } H.add(felt(mergeGeometries(L), hc, { fuzz: 3600, len: .025, lump: 0, rep: [2.5, .5] }), felt(new THREE.SphereGeometry(.505, 26, 18, 0, 2 * PI, 0, .7).scale(1, .95, .97), hc, { fuzz: 0 }), felt(new THREE.SphereGeometry(.507, 26, 18, PI + .25, PI - .5, .3, 1.5).scale(1, .95, .97), hc, { fuzz: 0 })); }
    else { const L = []; for (let i = 0; i < 40; i++) { const a = .9 + i / 39 * (2 * PI - 1.8), y = -.05 + rnd(-.1, .12); L.push([Math.sin(a) * .5, y, Math.cos(a) * .48, .075]); } H.add(coils(L, hc)); }
    if (hs == 'bun') H.add(at(coils(Array.from({ length: 26 }, (_, i) => { const y = 1 - 2 * (i + .5) / 26, a = i * 2.4, r = Math.sqrt(1 - y * y); return [r * Math.cos(a) * .13, y * .13, r * Math.sin(a) * .13, .06]; }), hc), 0, .53, -.12));
    if (hs == 'pigtails') for (const s of [-1, 1]) H.add(at(coils(Array.from({ length: 24 }, (_, i) => [Math.sin(i * 2.4) * .06 * (1 - i / 34), -i * .02, Math.cos(i * 2.4) * .06, .065]), hc, { c: [0, -.2, 0] }), s * .52, .02, -.02, 0, 0, s * .2), at(ring(.065, .025, o.hatColor ?? '#d9566a', { fuzz: 150 }), s * .52, .07, -.02, PI / 2));
  }
  if (o.beard) { const L = []; for (let i = 0; i < 760; i++) { const y = 1 - 2 * (i + .5) / 760, a = i * 2.39996, r = Math.sqrt(1 - y * y), x = r * Math.cos(a), z = r * Math.sin(a); if (z < -.05 || y > -.3 + Math.max(0, Math.abs(x) - .62) * 1.1 || y > -.36 && Math.abs(x) < .12 || Math.abs(x) < .16 && y > -.52 && y < -.4) continue; L.push([x * .5, y * .49 - .012, z * .49, rnd(.038, .054)]); }
    if (o.beard2 ?? o.longBeard) for (let i = 0; i < 40; i++) L.push([rnd(-.17, .17) * (1 - i / 60), -.45 - i * .009, .33 - i * .002 + rnd(0, .06), .06]); H.add(coils(L, o.beard)); }
  if (o.veil) {
    const hc2 = hc ?? '#8a5230', T = []; for (let i = 0; i < 17; i++) for (const s of [-1, 1]) { const b = .1 + i * .092, p = []; for (let k = 0; k <= 7; k++) { const u = k / 7, a = s * (.02 + u * (1.45 - i * .02)), el = 1.02 - b * .28 + Math.sin(u * 1.57) * -.95 * (1 - i * .03), th = PI / 2 - el, q = V(Math.sin(a) * Math.sin(th), Math.cos(th), (Math.cos(a) - i * .085) * Math.sin(th)).normalize().multiplyScalar(.505 + .01 * (i % 3)); p.push(V(q.x, q.y * .95, q.z * .97)); } T.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 16, .03, 6)); }
    H.add(felt(mergeGeometries(T), hc2, { fuzz: 2200, len: .025, lump: 0, rep: [2, .4] }));
    const op = o.open ?? 1, pr = [[0, .59], [.2, .565], [.42, .42], [.56, .16], [.58, -.12], [.55, -.42], [.6, -.75], [.66, -1.02]], cv = new THREE.SplineCurve(pr.map(p => new THREE.Vector2(...p))).getPoints(9);
    // cửa khăn mở rộng ở ngang mặt trở xuống (nhìn nghiêng vẫn thấy mặt, không đè lên đồ bế); thân khăn có nếp rủ
    const sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, mo2 = y => op + .34 * sm((.45 - y) / .3);
    const bend = g => { const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), r = Math.hypot(x, z); let a = Math.atan2(x, z); if (a < 0) a += 2 * PI; const u = (a - op) / (2 * PI - 2 * op), b = mo2(y) + u * (2 * PI - 2 * mo2(y)), q = r * (1 + .05 * Math.sin(u * 2 * PI * 6) * sm((.15 - y) / .6)); P.setXYZ(i, Math.sin(b) * q, y, Math.cos(b) * q); } };
    H.add(lathe(pr, o.veil, { ps: op, pl: 2 * PI - 2 * op, side: THREE.DoubleSide, fuzz: 5200, lump: .022, bend }), ...[-1, 1].map(s => tube(cv.map(p => [s * p.x * Math.sin(mo2(p.y)), p.y, p.x * Math.cos(mo2(p.y))]), .032, o.veil, { fuzz: 700 })), tube(Array.from({ length: 25 }, (_, i) => { const u = i / 24, b = mo2(-1.02) + u * (2 * PI - 2 * mo2(-1.02)), q = .66 * (1 + .05 * Math.sin(u * 2 * PI * 6)); return [Math.sin(b) * q, -1.01, Math.cos(b) * q]; }), .022, '#' + new THREE.Color(o.veil).multiplyScalar(.7).getHexString(), { fuzz: 500 }), felt(new THREE.SphereGeometry(.6, 30, 10, 0, 2 * PI, 0, .82).rotateX(-.3).scale(1, .97, .95), o.veil, { fuzz: 1500, side: THREE.DoubleSide }));
    if (o.band) H.add(at(ring(.555, .03, o.band), 0, .2, 0, PI / 2 + .12));
  }
  hats(H, o);
  if (o.glasses) for (const s of [-1, 1]) H.add(at(ring(.095, .012, o.glasses === true ? '#3a2c26' : o.glasses, { fuzz: 30, len: .008 }), s * .185, -.02, .475, 0, s * .32), tube([[s * .27, 0, .44], [s * .42, .02, .3], [s * .5, .02, .05]], .01, o.glasses === true ? '#3a2c26' : o.glasses, { fuzz: 20 }), ...(s > 0 ? [ tube([[-.09, 0, .5], [0, .012, .515], [.09, 0, .5]], .01, o.glasses === true ? '#3a2c26' : o.glasses, { fuzz: 10 })] : []));
  // ---- hào quang, cánh
  const wings = []; if (o.halo) { const h = new THREE.Mesh(new THREE.TorusGeometry(.36, .024, 10, 50).rotateX(PI / 2 - .25), glowMat('#ffd77a', 2.2)); h.position.set(0, 1.07 + (o.hat ? .3 : 0), -.05); head.add(h); }
  if (o.wings) for (const s of [-1, 1]) { const w = G(), c = o.wings === true ? '#fffaf0' : o.wings; for (let i = 0; i < 6; i++) { const a = .35 + i * .3, l = .78 - i * .07; w.add(at(ball(.12, c, { s: [.95, l / .24, .42], fuzz: 800, len: .05 }), s * Math.sin(a) * l * .55, Math.cos(a) * l * .55, -i * .025, 0, 0, -s * a)); } w.position.set(s * .12, .8, -.3); w.scale.setScalar(1.55); body.add(w); wings.push(w); }

  // [mày xoay (+ = giận), mày cao, miệng, mí (−.9 mở to … 1.2 khép), cỡ mắt, lòng trắng, má nhô, kiểu nhắm mắt]
  const MOOD = { happy: [-.05, .02, 'smile', -.6, 1, 0, .012], joy: [-.15, .055, 'grin', -.8, 1, 0, .03, 'happy'], calm: [0, 0, 'soft', -.45, 1, 0, 0], neutral: [0, 0, 'flat', -.4, 1, 0, 0], sad: [-.6, .02, 'sad', .02, 1, 0, 0], cry: [-.7, .015, 'sad', 0, 1, 0, .01, 'shut'], angry: [.7, -.045, 'flat', .05, 1, 0, 0], scared: [-.6, .075, 'wavy', -.95, .86, 1, 0], surprised: [-.08, .11, 'o', -.95, 1.12, 1, 0], awe: [-.28, .1, 'o', -.95, 1.14, .9, .008], sleepy: [-.15, -.01, 'flat', .45, 1, 0, 0], peaceful: [-.08, .015, 'soft', 0, 1, 0, .01, 'shut'], tender: [-.22, .02, 'smile', .06, 1, 0, .014], worried: [-.5, .035, 'wavy', -.5, 1, 0, 0], tired: [-.35, -.005, 'flat', .28, 1, 0, 0], sly: [.4, -.02, 'smirk', .1, 1, 0, .01], determined: [.42, -.03, 'flat', -.2, 1, 0, 0], laugh: [-.2, .06, 'grin', -.5, 1, 0, .034, 'happy'] };
  let cur = MOOD.calm, mouth = 'soft', shutK = null, crying = false, gx = 0, gy = 0;
  let posed = null;
  return {
    poses() { posed ??= poseMorphs(torso); },
    root, body, head, arms, feet, wings, kind: 'doll', bw, bh, H: 1.02 * bh + .98 * hh * hs2, W: .95 * Math.max(bw, hw),
    mood(n, prev, k = 1) { const a = MOOD[prev] ?? MOOD[n] ?? MOOD.calm, b = MOOD[n] ?? MOOD.calm; cur = b.map((v, i) => typeof v == 'number' ? a[i] + (v - a[i]) * k : k > .5 ? v : a[i]); mouth = cur[2]; shutK = (k > .5 ? b : a)[7]; crying = n == 'cry';
      brows.forEach((q, i) => { q.rotation.z = (i ? 1 : -1) * cur[0]; q.position.y = q.userData.y + cur[1]; }); cheeks.forEach(q => { q.position.y = q.userData.y + cur[6]; q.scale.setScalar(1 + cur[6] * 5); }); tears.visible = crying; },
    gaze(x, y) { gx = x; gy = y; },
    face(t, talk = 0, close = 0, k = 1, pitch = 0) { // chớp mắt, liếc, miệng
      const per = 2.9 + (k % 3) * .6, ph = (t + k * 1.37) % per, blink = ph < .13 ? 1 : ph < .22 || ph > per - .05 ? .4 : 0, shut = close > .5 || shutK == 'shut' || blink == 1, hap = shutK == 'happy' && close < .5; lids.visible = shut && !hap; happy.visible = hap; eyes.visible = !shut && !hap;
      const bow = Math.max(0, pitch - .1) * .8; // cúi đầu: máy nhìn từ trên xuống nên mí phải mở thêm, không thì thành lườm
      for (const g of gaze) { const e = cur[4]; g.pup.position.set(gx * .02, gy * .017, cur[5] > .15 ? .013 : .003); g.pup.scale.setScalar(cur[5] > .4 ? .84 * Math.max(1, e) : e); g.white.visible = cur[5] > .15; g.white.scale.set(e * (.9 + cur[5] * .2), 1.15 * e * (.9 + cur[5] * .2), .5); const h = blink && cur[5] <= .15 ? .32 : cur[5] > .15 ? 1 : Math.max(.45, Math.min(1, .66 - .65 * (cur[3] - gy * .1) + bow)); g.cut.set(h, g.s * cur[0] * .3); const hs = Math.min(1, .35 + .65 * h); g.hl.visible = h > .4; g.h2.visible = h > .75; g.hl.scale.setScalar(hs); g.hl.position.y = Math.min(.023, .061 * h * .92 - .0135 * hs - .013) * g.k; }
      const open = talk > .12, v = open ? .45 + Math.min(1, talk) * .95 : .95; for (const n in M) if (n != 'open') M[n].visible = !open && n == mouth; M.open.visible = open || mouth == 'o'; const [mx, my2] = open ? shape(t * 6, k) : [1, 1]; mo.scale.set((open ? 1.15 - v * .2 : .95) * mx, v * my2, 1);   // khẩu hình đổi giữa tròn, dẹt, rộng if (H.userData.jaw) H.userData.jaw.rotation.x = PI / 2 + .25 + (open ? v * .5 : ['o', 'grin'].includes(mouth) ? .5 : 0);
      tears.children.forEach((q, i) => { const u = (t * .8 + i * .43) % 1, p = onFace((i ? 1 : -1) * .2, -.07 - u * .2, 1.03); q.position.set(...p); q.scale.setScalar(Math.min(1, u * 5) * (1 - u * .3)); });
    },
    // P = tư thế do actions.js tính
    apply(P, t, k) {
      arms.forEach((a, i) => { const e = Math.min(1, Math.max(0, P.elbow[i])); a.userData.elbow(e); a.rotation.set(-P.arm[i][0], P.arm[i][2] ?? 0, (i ? 1 : -1) * P.arm[i][1]); a.rotateX(bentBy(e)); });   // xoay quanh trục của chính cánh tay: bàn tay nằm đúng hướng như khi tay duỗi (chắp tay vẫn chạm nhau)
      const f = Math.floor(t * 12 + .01), w = P.walk, p = P.phase * 2 * PI;
      feet.forEach((q, i) => { const a = p + i * PI; q.position.set((i ? 1 : -1) * .19 * bw, .08 + Math.max(0, Math.cos(a)) * .05 * w + (P.sit ? .02 : 0), .1 * bw + Math.sin(a) * .13 * bw * w + P.sit * .36 + P.floor * .4 - P.kneel * .34); q.rotation.x = -P.sit * .9 + P.air * .6; });
      const drop = (KNEEL.drop * P.kneel + FLOOR.drop * P.floor) * bh; posed?.forEach(m => { m.morphTargetInfluences[0] = P.kneel; m.morphTargetInfluences[1] = P.floor; }); torso.position.y = drop; legs.forEach(l => l.visible = P.kneel + P.floor < .5);
      body.position.y = Math.abs(Math.sin(p)) * .035 * w - (P.floor ? 0 : P.sit * .02) - drop; body.rotation.set(P.lean + .04 * w, P.twist, Math.sin(p) * .045 * w + P.tilt); body.scale.set(1 + P.squash * .5, 1 - P.squash + Math.sin(t * 1.9 + k) * .006, 1 + P.squash * .5);
      head.rotation.set(P.nod + Math.sin(t * 1.3 + k * 2) * .02, P.look + Math.sin(t * .9 + k) * .03, P.headTilt - Math.sin(p) * .03 * w);
      wings.forEach((w, i) => { w.rotation.y = (i ? 1 : -1) * (.15 + Math.sin(t * (3.4 + P.flap * 6)) * (.16 + P.flap * .25)); }); if (tail) tail.rotation.y = Math.sin(t * 3 + k) * .12;
    },
  };
}

// quỳ / ngồi bệt: phần áo dưới thắt lưng chùng xuống và xòe ra, thân trên hạ theo (không lún cả người xuống đất)
const WAIST = .7, KNEEL = { c: .4, flare: .24, lap: .1 }, FLOOR = { c: .56, flare: .34, lap: .5 };
for (const q of [KNEEL, FLOOR]) q.drop = WAIST * q.c;
function poseMorphs(torso) {
  const out = [], v = new THREE.Vector3(), w = new THREE.Vector3();
  torso.traverse(m => {
    if (!m.isMesh) return; const rel = new THREE.Matrix4(); for (let q = m; q !== torso; q = q.parent) { q.updateMatrix(); rel.premultiply(q.matrix); } const inv = rel.clone().invert(), P = m.geometry.attributes.position;
    m.geometry.morphAttributes.position = [KNEEL, FLOOR].map(k => { const a = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i); w.copy(v).applyMatrix4(rel);
      if (w.y < WAIST) { const u = 1 - Math.max(0, w.y) / WAIST, s = 1 + k.flare * u; w.x *= s; w.z *= s + (w.z > 0 ? k.lap * u : 0); if (w.y > 0) w.y *= 1 - k.c; } else w.y -= k.drop;
      w.applyMatrix4(inv).sub(v).toArray(a, i * 3); }
      return new THREE.Float32BufferAttribute(a, 3); });
    m.geometry.morphTargetsRelative = true; m.updateMorphTargets(); out.push(m);
  });
  return out;
}

// khuỷu tay: ống áo uốn mềm quanh một điểm giữa cánh tay (không có khớp, không có đường nối), bàn tay đi theo
const BEND = 1.25, ELY = -.21;
function bendAt(v, w) { const f = -BEND * w, y = v.y - ELY, c = Math.cos(f), s = Math.sin(f); return new THREE.Vector3(v.x, ELY + y * c - v.z * s, y * s + v.z * c); }
// gập khuỷu làm bàn tay đưa ra trước thêm một góc: vai phải bớt đúng góc đó để bàn tay vẫn nằm trên hướng cũ
const bentBy = e => { const h = bendAt(new THREE.Vector3(0, -.475, 0), 1), z = h.z * e, y = -.475 + (h.y + .475) * e; return Math.atan2(z, -y); };
function elbowRig(arm) {
  const [sleeve, ...rigid] = arm.children, v = new THREE.Vector3(), soft = [];
  sleeve.traverse(m => { if (!m.isMesh) return; const P = m.geometry.attributes.position, a = new Float32Array(P.count * 3);
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const u = Math.min(1, Math.max(0, (ELY + .09 - v.y) / .18)); bendAt(v, u * u * (3 - 2 * u)).sub(v).toArray(a, i * 3); }
    m.geometry.morphAttributes.position = [new THREE.Float32BufferAttribute(a, 3)]; m.geometry.morphTargetsRelative = true; m.updateMorphTargets(); soft.push(m); });
  const base = rigid.map(o => ({ o, p: o.position.clone(), q: bendAt(o.position, 1), rx: o.rotation.x }));
  return e => { soft.forEach(m => m.morphTargetInfluences[0] = e); base.forEach(b => { b.o.position.lerpVectors(b.p, b.q, e); if (b.o !== arm.userData.hand) b.o.rotation.x = b.rx - BEND * e; }); };
}

// ---------- thú bốn chân ----------
export const BEASTS = {
  dog: { c: '#c49462', m: '#f0e0c8', k: '#6a4630', ear: 'flop', tail: 'up' }, cat: { c: '#d99a56', m: '#f6ead8', k: '#a8642e', ear: 'point', tail: 'long', slim: .85, stripe: '#a8642e' }, fox: { c: '#d4692e', m: '#f6e8d6', k: '#3a2620', ear: 'point', tail: 'bush', slim: .85 },
  wolf: { c: '#767c86', m: '#d9d9da', k: '#3b3e46', ear: 'point', tail: 'bush', big: 1.15 }, horse: { c: '#8a5232', m: '#a87450', k: '#2e1c14', ear: 'small', tail: 'hair', neck: .42, leg: .62, big: 1.25, mane: 1, long: 1 }, cow: { c: '#efe6da', m: '#efb9a8', k: '#4a342a', ear: 'side', tail: 'thin', horn: '#d8c6a0', big: 1.25, spot: '#5a3e30' },
  buffalo: { c: '#5d5a5e', m: '#8a8488', k: '#2c2a2e', ear: 'side', tail: 'thin', horn: '#c9bca4', big: 1.35, hornBig: 1 }, pig: { c: '#efb0a6', m: '#e2908a', k: '#c9756e', ear: 'point', tail: 'curl', leg: .26, pig: 1 }, deer: { c: '#b8804e', m: '#f0dcc0', k: '#4a2e1e', ear: 'side', tail: 'puff', neck: .36, leg: .6, slim: .8, antler: '#8a6240', dots: '#f4e6d0' },
  bear: { c: '#7a4e30', m: '#c99a6c', k: '#3a241a', ear: 'round', tail: 'puff', big: 1.35, leg: .36 }, tiger: { c: '#e2913a', m: '#f8eddc', k: '#3a241a', ear: 'round', tail: 'long', big: 1.2, stripe: '#3a241a' }, lion: { c: '#dba452', m: '#f3dfb8', k: '#8a4a22', ear: 'round', tail: 'thin', big: 1.2, lion: '#8a4a22' }, goat: { c: '#e8dfd2', m: '#f4ece0', k: '#6a5a4e', ear: 'side', tail: 'puff', horn: '#a89878', beard: 1 },
  rabbit: { c: '#e9e0d6', m: '#f8f2ea', k: '#c9b8aa', ear: 'long', tail: 'puff', leg: .18, big: .6 }, mouse: { c: '#9d958f', m: '#d6cdc6', k: '#e2a8a0', ear: 'big', tail: 'thin', leg: .15, big: .42 },
};
export function beast(kind, o = {}) {
  const b = { ...BEASTS[kind], ...(o.color ? { c: o.color } : {}) }, g = G(), root = G(g), leg = b.leg ?? .42, sl = b.slim ?? 1, by = leg + .24, legs = [];
  g.add(at(ball(.33, b.c, { s: [.85 * sl, .85 * sl, 1.5], fuzz: 4200, len: .04 }), 0, by, 0), at(ball(.22, b.m, { s: [.9 * sl, .5, 1.7], fuzz: 900 }), 0, by - .17, .02));
  for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const l = at(G(at(cap(.085 * sl, leg * .75, b.c, { fuzz: 700 }), 0, -leg * .45, 0), at(ball(.1 * sl, b.k, { s: [1, .7, 1.2], fuzz: 250 }), 0, -leg * .93, .02)), x * .17 * sl, leg + .03, z * .31); g.add(l); legs.push(l); }
  const nk = b.neck ?? .12, h = at(G(), 0, by + .12, .4); g.add(h); h.add(tube([[0, -.08, -.1], [0, nk * .4, .02], [0, nk + .1, .1]], .15 * sl, b.c, { fuzz: 1200 }));
  const f = at(G(ball(.27, b.c, { s: [1, .95, .95], fuzz: 2400, len: .035 }), at(ball(.15, b.m, { s: [1, .8, b.long ? 1.7 : 1.15], fuzz: 800 }), 0, -.08, .2)), 0, nk + .2, .15); h.add(f); const nz = b.long ? .44 : .36;
  if (b.pig) { f.add(at(ball(.09, '#dc857c', { s: [1.1, .85, .4], fuzz: 200 }), 0, -.06, .36)); for (const s of [-1, 1]) f.add(at(ball(.018, '#8a4640', { fuzz: 0 }), s * .035, -.06, .4)); } else f.add(at(ball(.042, '#2a1a16', { s: [1.3, .9, .7], fuzz: 40, len: .008 }), 0, -.035, nz));
  const eyes = G(), lids = G(), jaw = at(ball(.05, '#5a1f1c', { s: [1, 1, .5], fuzz: 0 }), 0, -.13, nz - .05); f.add(eyes, lids, jaw); jaw.visible = false;
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(.036, 16, 12), shiny); e.position.set(s * .125, .04, .215); eyes.add(e); const w = new THREE.Mesh(new THREE.SphereGeometry(.011, 8, 8), glowMat('#fff')); w.position.set(s * .125 + .012, .056, .245); eyes.add(w); lids.add(tube([-1, 0, 1].map(u => [s * .125 + u * .042, .04 - (1 - u * u) * .018, .236]), .008, '#2a160e', { fuzz: 0 }));
    const E = { flop: () => at(ball(.085, b.k, { s: [.8, 1.9, .5], fuzz: 600 }), s * .25, .06, -.02, 0, 0, s * .3), point: () => at(G(cone(.09, .2, b.c, { fuzz: 500 }), at(cone(.055, .13, b.k, { fuzz: 100 }), 0, -.01, .045)), s * .15, .28, -.02, 0, 0, -s * .3), small: () => at(cone(.055, .17, b.c, { fuzz: 300 }), s * .11, .28, -.03, 0, 0, -s * .2), side: () => at(ball(.07, b.c, { s: [1.8, .8, .5], fuzz: 500 }), s * .3, .1, -.04, 0, 0, -s * .2), round: () => at(ball(.09, b.c, { s: [1, 1, .5], fuzz: 500 }), s * .19, .22, -.03), big: () => at(G(ball(.16, b.c, { s: [1, 1, .4], fuzz: 600 }), at(ball(.1, '#efb7b0', { s: [1, 1, .3], fuzz: 200 }), 0, 0, .05)), s * .24, .22, -.04), long: () => at(G(ball(.075, b.c, { s: [1, 3, .5], fuzz: 800 }), at(ball(.045, '#eab0aa', { s: [1, 3.2, .3], fuzz: 200 }), 0, 0, .032)), s * .1, .42, -.06, -.15, 0, -s * .15) }[b.ear]; if (E) f.add(E());
    if (b.horn) f.add(tube(b.hornBig ? [[s * .16, .17, -.03], [s * .4, .2, -.08], [s * .52, .38, -.12], [s * .42, .52, -.12]] : [[s * .12, .2, -.02], [s * .2, .32, -.03], [s * .17, .43, -.02]], b.hornBig ? .05 : .034, b.horn, { fuzz: 80 }));
    if (b.antler) f.add(tube([[s * .09, .22, -.03], [s * .17, .42, -.08], [s * .28, .6, -.05]], .024, b.antler, { fuzz: 100 }), tube([[s * .16, .4, -.07], [s * .1, .54, 0]], .02, b.antler, { fuzz: 40 }), tube([[s * .22, .5, -.07], [s * .34, .5, .02]], .02, b.antler, { fuzz: 40 }));
  }
  if (b.stripe) for (let i = 0; i < 5; i++) { const z = -.36 + i * .17, r = Math.sqrt(1 - (z / .5) ** 2) * .285 * sl; g.add(tube([-1, -.5, 0, .5, 1].map(u => [Math.sin(u * 1.5) * r, by + Math.cos(u * 1.5) * r, z]), .022, b.stripe, { fuzz: 200 })); }
  if (b.spot) for (const [x, y, z, r] of [[.22, .12, .1, .13], [-.24, .06, -.15, .15], [.18, .16, -.3, .1], [-.16, .2, .2, .09]]) g.add(at(ball(r, b.spot, { s: [.6, 1, 1], fuzz: 500 }), x, by + y, z));
  if (b.dots) for (let i = 0; i < 12; i++) g.add(at(ball(.026, b.dots, { fuzz: 60 }), (i % 2 ? 1 : -1) * .2, by + .16 + (i % 3) * .03, -.36 + i * .055));
  if (b.mane) h.add(coils(Array.from({ length: 13 }, (_, i) => [0, .02 + i * (nk + .34) / 13, -.13 + i * .018, .085]), b.k, { len: .06 }));
  if (b.lion) f.add(coils(Array.from({ length: 40 }, (_, i) => { const a = i * .3142, q = i > 19 ? .33 : .27; return [Math.sin(a) * q, Math.cos(a) * q, i > 19 ? -.1 : .02, .1]; }), b.lion, { len: .05 }));
  if (b.beard) f.add(at(cone(.05, .18, b.c, { fuzz: 400, len: .05 }), 0, -.24, .24, PI));
  const T = { up: () => tube([[0, by + .1, -.45], [0, by + .28, -.6], [0, by + .45, -.58]], .045, b.c, { fuzz: 500 }), long: () => tube([[0, by + .05, -.45], [0, by, -.7], [.05, by + .22, -.86], [.05, by + .44, -.8]], .04, b.c, { fuzz: 700 }), bush: () => at(G(ball(.13, b.c, { s: [1, 1, 2.1], fuzz: 2000, len: .07 }), at(ball(.09, b.m, { s: [1, 1, 1.2], fuzz: 600, len: .06 }), 0, 0, -.23)), 0, by + .06, -.7, .3), hair: () => at(coils(Array.from({ length: 16 }, (_, i) => [rnd(-.04, .04), -i * .035, -i * .012, .075]), b.k, { len: .07 }), 0, by + .1, -.52), thin: () => G(tube([[0, by + .08, -.46], [0, by - .02, -.58], [0, by - .3, -.6]], .022, b.c, { fuzz: 200 }), at(ball(.05, b.k, { s: [1, 1.5, 1], fuzz: 300 }), 0, by - .34, -.6)), puff: () => at(ball(.09, b.m, { fuzz: 700, len: .05 }), 0, by + .1, -.5), curl: () => tube([[0, by + .08, -.45], [.06, by + .14, -.52], [0, by + .19, -.55], [-.04, by + .12, -.58]], .02, b.c, { fuzz: 100 }) }[b.tail];
  const tail = G(T()); g.add(tail); g.scale.setScalar(b.big ?? 1); return animalApi(root, g, h, legs, { eyes, lids, jaw, tail, fwd: .62 * (b.big ?? 1), H: (by + .12 + nk + .5) * (b.big ?? 1), W: .8 * (b.big ?? 1) });
}
const VISEMES = [[1.2, .8], [.7, 1.15], [1, 1], [1.4, .6], [.85, .9]], shape = (x, k) => { const n = Math.floor(x), u = Math.min(1, (x - n) * 1.6), s = u * u * (3 - 2 * u), at = m => VISEMES[Math.floor(hash(m + k * 17) * 5)], a = at(n - 1), b = at(n); return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s]; };   // khẩu hình trượt từ kiểu này sang kiểu kia
export function animalApi(root, g, h, legs, x = {}) {
  const base = g.scale.x, q = legs.map(l => l.position.y); let shut = false;
  return { root, body: g, head: h, arms: [], gaze() {}, kind: 'beast', fwd: x.fwd ?? 0, H: x.H ?? 1.2, W: x.W ?? .8, mood(n) { shut = ['sleepy', 'peaceful', 'cry'].includes(n); },
    face(t, talk = 0, close = 0, k = 1) { const c = shut || close > .5 || (t + k * 1.3) % 3.1 < .17; if (x.eyes) { x.eyes.visible = !c; x.lids.visible = c; } if (x.jaw) { x.jaw.visible = talk > .12; x.jaw.scale.y = .4 + talk; } },
    apply(P, t, k) { const p = P.phase * 2 * PI; legs.forEach((l, i) => { l.rotation.x = Math.sin(p + (i % 3 ? PI : 0)) * .55 * P.walk - P.lie * (i < 2 ? 1.35 : -1.35) - P.sit * (i < 2 ? 0 : -1.1); l.position.y = q[i]; }); const f = Math.floor(t * 12 + .01);
      g.position.y = Math.abs(Math.sin(p)) * .05 * P.walk - P.lie * .3 * base - P.sit * .06; g.rotation.set(P.lean * .4 - P.sit * .38, P.twist, P.tilt + Math.sin(p) * .03 * P.walk); g.scale.set(base * (1 + P.squash * .4), base * (1 - P.squash + Math.sin(t * 2 + k) * .008), base);
      h.rotation.set(P.nod * 1.3 + P.lie * .35 + P.eat * .95 + P.sit * .3 + Math.sin(t * 1.4 + k) * .035, P.look + Math.sin(t * .8 + k) * .06, P.headTilt); if (x.tail) x.tail.rotation.y = Math.sin(t * (3 + P.joy * 9) + k) * (.12 + P.joy * .25); x.wings?.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (.12 + (P.flap ? (.7 + Math.sin(t * 20) * .7) * P.flap : 0)); }); } };
}
export const BIRDS = { chicken: { c: '#f3e9da', b: '#e2a03a', comb: '#cf3f38', k: '#d9c6a8' }, rooster: { c: '#a8452e', b: '#e2a03a', comb: '#d8382f', k: '#2e4a44', tail: 1 }, chick: { c: '#f4d35e', b: '#e8893a', k: '#e8bf42', s: .5 }, duck: { c: '#f5efe2', b: '#e8953a', k: '#e2d8c4', flat: 1 }, bird: { c: '#5b93c2', b: '#e0a040', k: '#3d6a94', s: .5 }, crow: { c: '#33323c', b: '#4a4650', k: '#22212a', s: .7 }, owl: { c: '#8d6a4c', b: '#e0a040', k: '#6a4c36', s: .8, disc: '#ead9bc' }, penguin: { c: '#2e3440', b: '#e8953a', k: '#232833', belly: '#f6f0e6' }, dove: { c: '#faf6ee', b: '#e0a48a', k: '#efe8dc', s: .5 } };
export function bird(kind, o = {}) {
  const b = { ...BIRDS[kind], ...(o.color ? { c: o.color, k: '#' + new THREE.Color(o.color).multiplyScalar(.72).getHexString() } : {}) }, g = G(), legs = []; g.add(at(ball(.3, b.c, { s: [.92, 1, 1.15], fuzz: 3600, len: .045 }), 0, .46, 0), at(ball(.25, b.belly ?? b.c, { s: [.85, .95, .8], fuzz: 1200 }), 0, .43, .12));
  for (const s of [-1, 1]) { const l = at(G(at(cap(.022, .12, b.b, { fuzz: 0 }), 0, -.08, 0), at(ball(.06, b.b, { s: [1, .35, 1.4], fuzz: 40 }), 0, -.16, .03)), s * .11, .19, 0); g.add(l); legs.push(l); }
  const h = at(G(ball(.2, b.c, { fuzz: 1700, len: .035 })), 0, .82, .12); g.add(h); const beak = b.flat ? at(ball(.08, b.b, { s: [1, .35, 1.3], fuzz: 100 }), 0, -.02, .23) : at(cone(.05, .13, b.b, { fuzz: 60, len: .01 }), 0, -.02, .23, PI / 2); h.add(beak); const jaw = at(cone(.035, .09, b.b, { fuzz: 0 }), 0, -.055, .2, PI / 2 + .5); h.add(jaw);
  if (b.comb) h.add(curls([[0, .2, .06, .05], [0, .22, -.01, .055], [0, .19, -.08, .045]], b.comb, { fuzz: 300 }), at(ball(.04, b.comb, { s: [.7, 1.4, .7], fuzz: 80 }), 0, -.12, .18));
  const eyes = G(), lids = G(); h.add(eyes, lids); for (const s of [-1, 1]) { if (b.disc) h.add(at(ball(.1, b.disc, { s: [1, 1, .3], fuzz: 400 }), s * .085, .03, .155, 0, s * .4)); const z = b.disc ? .195 : .165, e = new THREE.Mesh(new THREE.SphereGeometry(b.disc ? .035 : .026, 14, 12), shiny); e.position.set(s * .09, .035, z); eyes.add(e); const w = new THREE.Mesh(new THREE.SphereGeometry(.009, 8, 8), glowMat('#fff')); w.position.set(s * .09 + .008, .047, z + .023); eyes.add(w); lids.add(tube([-1, 0, 1].map(u => [s * .09 + u * .03, .035 - (1 - u * u) * .012, z + .014]), .006, '#2a160e', { fuzz: 0 })); }
  const wings = [-1, 1].map(s => { const w = at(G(at(ball(.17, b.k, { s: [.35, 1, 1.35], fuzz: 1000, len: .05 }), s * .04, -.13, -.03)), s * .25, .6, 0); g.add(w); return w; });
  // chim bay mang tính biểu tượng (bồ câu Thánh Thần): giấu chân, sải cánh rộng, đuôi xoè, quầng sáng nhẹ
  if (o.spirit) { legs.forEach(l => l.visible = false); wings.forEach((w, i) => { const s = i ? 1 : -1; w.clear(); w.position.set(s * .17, .62, -.02); for (let k = 0; k < 4; k++) w.add(at(ball(.15, k % 2 ? b.k : b.c, { s: [2.2 - k * .3, .22, .7], fuzz: 900, len: .04 }), s * (.25 - k * .03), .09 - k * .035, -k * .1, 0, 0, s * .4)); }); h.position.set(0, .7, .3); h.scale.setScalar(.82);
    for (const q of [-1, 0, 1]) g.add(at(ball(.13, b.c, { s: [.55, .18, 1.7], fuzz: 500, len: .04 }), q * .09, .47, -.42, .2, q * .35)); g.add(at(glow('#fff1c4', 2.1, .3), 0, .55, -.25)); }
  const tail = at(b.tail ? coils(Array.from({ length: 14 }, (_, i) => [0, i * .03, -Math.sin(i * .22) * .16, .07]), b.k) : ball(.1, b.k, { s: [.9, .6, 1.5], fuzz: 600, len: .05 }), 0, .56, -.34, .5); tail.visible = !o.spirit; g.add(tail); g.scale.setScalar((b.s ?? 1) * 1.05); return animalApi(G(g), g, h, legs, { eyes, lids, jaw, tail, wings, H: 1.05 * (b.s ?? 1), W: .6 * (b.s ?? 1) });
}

// ---------- em bé, cừu, lừa, lạc đà (từ phim Giáng sinh) ----------
export function baby() {
  const g = G(), b = G(cap(.15, .26, '#f4ead6', { fuzz: 1600 }));
  for (let i = 0; i < 4; i++) b.add(at(felt(new THREE.TorusGeometry(.155, .02, 8, 26).rotateX(Math.PI / 2 + (i % 2 ? .35 : -.35)), '#e2d2b2', { fuzz: 200, rep: [3, .3] }), 0, -.16 + i * .1, 0));
  const h = G(ball(.175, '#f0bf9c', { fuzz: 1200, len: .018 })); h.position.y = .33; b.add(h);
  h.add(felt(new THREE.SphereGeometry(.2, 28, 18, .75 + 1.5708, 6.2832 - 1.5, 0, 2.2), '#f4ead6', { side: THREE.DoubleSide, fuzz: 1000 }));
  for (const s of [-1, 1]) { h.add(tube([-1, 0, 1].map(u => [s * .068 + u * .026, -.012 - (1 - u * u) * .014, Math.sqrt(.031 - (s * .068 + u * .026) ** 2) * 1.01]), .006, '#2a160e', { fuzz: 0 })); h.add(at(ball(.034, '#ea8f7e', { s: [1, .7, .3], fuzz: 80, len: .01 }), s * .105, -.055, .137, 0, s * .6)); }
  h.add(at(ball(.018, '#e2a07c', { fuzz: 40, len: .008 }), 0, -.035, .178), tube([[-.02, -.075, .16], [0, -.084, .162], [.02, -.075, .16]], .005, '#9c4a3c', { fuzz: 0 }), curls([[0, .155, .1, .035], [.03, .165, .07, .035], [-.03, .165, .07, .03]], '#7a4a2a', { fuzz: 200 }));
  g.add(b); g.head = h; return g;
}
export function sheep(c = '#efe6d3', face = '#4b3a30') {
  const g = G(), L = []; for (let i = 0; i < 120; i++) { const y = 1 - 2 * (i + .5) / 120, a = i * 2.39996, r = Math.sqrt(1 - y * y); L.push([r * Math.cos(a) * .27, y * .25 + .5, r * Math.sin(a) * .38, rnd(.08, .11)]); }
  g.add(coils(L, c, { c: [0, .5, 0], fuzz: 4200 }), at(ball(.24, c, { s: [1, 1, 1.4], fuzz: 0 }), 0, .5, 0));
  g.legs = [[-.14, .2], [.14, .2], [-.14, -.2], [.14, -.2]].map(([x, z]) => { const l = at(cap(.05, .2, face, { fuzz: 250, len: .02 }), x, .16, z); g.add(l); return l; });
  const h = G(ball(.17, face, { s: [.85, 1, 1.15], fuzz: 900, len: .02 }), coils([[0, .15, .04, .07], [.07, .13, .02, .065], [-.07, .13, .02, .065], [0, .15, -.06, .075], [.08, .11, -.07, .07], [-.08, .11, -.07, .07]], c, { fuzz: 700 })); h.position.set(0, .7, .45); g.add(h); g.head = h;
  for (const s of [-1, 1]) { h.add(at(ball(.075, face, { s: [1.5, .55, .5], fuzz: 200, len: .02 }), s * .19, .04, -.02, 0, 0, -s * .45)); const e = new THREE.Mesh(new THREE.SphereGeometry(.027, 14, 12), shiny); e.position.set(s * .075, .03, .165); h.add(e); const w = new THREE.Mesh(new THREE.SphereGeometry(.009, 8, 8), glowMat('#fff')); w.position.set(s * .075 + .008, .042, .188); h.add(w); }
  return g;
}
export function donkey(o = {}) {
  const c = o.c ?? '#8d8076', m = '#efe4d2', k = o.dark ?? '#4a3f3a', g = G();
  g.add(at(cap(.33, .62, c, { fuzz: 3500 }), 0, .92, 0, Math.PI / 2));
  if (o.hump) g.add(at(ball(.27, c, { s: [.9, 1.15, 1.1], fuzz: 1500 }), 0, 1.3, -.05), at(ball(.31, '#a8323a', { s: [1.08, .6, 1.05], fuzz: 1200 }), 0, 1.33, -.05), at(felt(new THREE.TorusGeometry(.35, .04, 8, 30), '#e8b84a', { fuzz: 400 }), 0, .98, -.05));
  g.legs = [[-.18, .33], [.18, .33], [-.18, -.33], [.18, -.33]].map(([x, z]) => { const l = G(at(cap(.085, .5, c, { fuzz: 700 }), 0, -.3, 0), at(ball(.1, k, { s: [1, .7, 1.1], fuzz: 200 }), 0, -.6, 0)); l.position.set(x, .68, z); g.add(l); return l; });
  const h = G(); h.position.set(0, 1.15, .5); g.add(h); g.head = h; const L = o.hump ? .55 : .35;
  h.add(lathe([[0, -.3], [.27, -.22], [.25, -.05], [.185, .2], [.16, .45], [.15, .62], [0, .66]].reverse(), c, { fuzz: 2600 })); h.children[0].rotation.x = .42; h.children[0].position.set(0, .02, -.02);
  const f = G(ball(.25, c, { s: [.9, .95, 1.15], fuzz: 1500 }), at(ball(.19, m, { s: [1, .85, 1.1], fuzz: 900 }), 0, -.09, .26)); f.position.set(0, L + .3, .3); h.add(f);
  for (const s of [-1, 1]) { f.add(at(ball(.1, c, { s: o.hump ? [.6, 1, .4] : [.7, 2.6, .5], fuzz: 600 }), s * .14, o.hump ? .23 : .36, -.06, 0, 0, -s * .28)); const e = new THREE.Mesh(new THREE.SphereGeometry(.042, 16, 12), shiny); e.position.set(s * .17, .05, .2); f.add(e); const w = new THREE.Mesh(new THREE.SphereGeometry(.012, 8, 8), glowMat('#fff')); w.position.set(s * .185, .07, .235); f.add(w); f.add(at(ball(.022, k, { fuzz: 0 }), s * .07, -.06, .46)); }
  const M = []; for (let i = 0; i < 9; i++) M.push([0, .1 + i * (L + .32) / 9, -.1 + i * .035, .08]); if (!o.hump) M.push([0, L + .52, .28, .09], [0, L + .5, .38, .07]); h.add(curls(M, k, { fuzz: 900, len: .07 }));
  g.add(tube([[0, 1, -.62], [0, .85, -.75], [0, .55, -.76]], .035, k, { fuzz: 300 })); return g;
}
export function camel(c = '#c79a66', bl = '#a8323a') {
  const g = G(), k = '#6e4a2c'; g.legs = [];
  g.add(at(cap(.3, .6, c, { fuzz: 3000 }), 0, 1.08, 0, Math.PI / 2), at(ball(.29, c, { s: [.85, 1.1, 1.05], fuzz: 1600 }), 0, 1.42, -.05), at(lathe([[0, .34], [.2, .31], [.31, .18], [.36, 0], [.38, -.2]], bl, { side: THREE.DoubleSide, fuzz: 1800 }), 0, 1.43, -.05), at(stitch(.385, -.14, '#f0c862', 26), 0, 1.43, -.05));
  for (const [x, z] of [[-.17, .3], [.17, .3], [-.17, -.3], [.17, -.3]]) { const l = G(at(cap(.07, .62, c, { fuzz: 700 }), 0, -.38, 0), at(ball(.085, c, { fuzz: 200 }), 0, -.38, 0), at(ball(.1, k, { s: [1, .6, 1.2], fuzz: 200 }), 0, -.76, .02)); l.position.set(x, .82, z); g.add(l); g.legs.push(l); }
  const h = G(); h.position.set(0, 1.12, .42); g.add(h); g.head = h;
  h.add(tube([[0, -.02, 0], [0, -.02, .25], [0, .18, .46], [0, .5, .52], [0, .78, .52]], .125, c, { fuzz: 2000 }));
  const f = G(ball(.17, c, { s: [.95, .95, 1.1], fuzz: 1100 }), at(cap(.105, .16, c, { fuzz: 800 }), 0, -.05, .2, Math.PI / 2 + .18), at(ball(.115, '#ead2ab', { s: [1, .8, .8], fuzz: 500 }), 0, -.08, .33), coils([[0, .16, 0, .06], [.06, .15, -.05, .055], [-.06, .15, -.05, .055], [0, .13, -.12, .06]], k, { fuzz: 400 })); f.position.set(0, .87, .56); h.add(f);
  for (const s of [-1, 1]) { f.add(at(ball(.05, c, { s: [.7, 1.4, .5], fuzz: 200 }), s * .14, .15, -.05, 0, 0, -s * .7), at(ball(.013, k, { fuzz: 0 }), s * .045, -.06, .425)); const e = new THREE.Mesh(new THREE.SphereGeometry(.034, 16, 12), shiny); e.position.set(s * .135, .035, .1); f.add(e); const w = new THREE.Mesh(new THREE.SphereGeometry(.01, 8, 8), glowMat('#fff')); w.position.set(s * .15, .05, .128); f.add(w); f.add(tube([[s * .1, .075, .13], [s * .14, .085, .11], [s * .165, .07, .07]], .012, k, { fuzz: 60 })); }
  f.add(at(felt(new THREE.TorusGeometry(.125, .014, 8, 26), bl, { fuzz: 100 }), 0, -.05, .2, .18)); for (const s of [-1, 1]) h.add(tube([[s * .12, .8, .72], [s * .16, .45, .62], [s * .2, .25, .2], [s * .2, .3, -.3]], .012, bl, { fuzz: 60 }));
  g.add(tube([[0, 1.1, -.58], [0, .95, -.7], [0, .6, -.7]], .028, k, { fuzz: 200 })); return g;
}

// ---------- tạo nhân vật từ mô tả trong phim.json ----------
export function makeActor(d) {
  const k = d.type ?? 'human';
  if (k == 'human' || SPECIES[k] && d.stand !== false) return doll({ ...d, species: k == 'human' ? undefined : k });
  if (BEASTS[k]) return beast(k, d); if (BIRDS[k]) return bird(k, d);
  if (k == 'sheep') { const g = sheep(d.color, d.face); return animalApi(G(g), g, g.head, g.legs, { H: 1.05, fwd: .5 }); }
  if (k == 'donkey') { const g = donkey({ c: d.color }); return animalApi(G(g), g, g.head, g.legs, { H: 2.1, W: 1, fwd: .8 }); }
  if (k == 'camel') { const g = camel(d.color); return animalApi(G(g), g, g.head, g.legs, { H: 2.2, W: 1, fwd: .8 }); }
  if (k == 'baby') { const g = baby(); g.rotation.set(-.55, 0, PI / 2 - .12); g.position.set(.12, .2, 0); const r = G(G(g)); return { ...animalApi(r, r.children[0], G(), [], { H: .42, W: .85 }), kind: 'thing' }; }
  throw Error('Không có loại nhân vật: ' + k);
}
export function swaddle() { const g = baby(); g.rotation.set(-.5, .15, 1.2); return G(g); }
export const ACTOR_TYPES = ['human', ...Object.keys(SPECIES), ...Object.keys(BEASTS), ...Object.keys(BIRDS), 'sheep', 'donkey', 'camel', 'baby'];
