// Đạo diễn: đọc 1 cảnh trong phim.json + timeline (thời gian, tiếng nói) → dựng sân khấu, điều khiển diễn viên và máy quay.
import { THREE, PI, V, G, at, reseed, hash } from './felt.js';
import { makeActor, swaddle } from './cast.js';
import { makeProp } from './props.js';
import { makeSet } from './sets.js';
import { pose, ACTIONS, HOLD, hugSpacing } from './actions.js';

const FREE = ['cradle', 'hug', 'pray', 'bow', 'hold', 'drink', 'eat', 'chop', 'dig', 'reach', 'pour', 'saw', 'plane', 'hammer', 'wipe', 'scoop', 'untie', 'cheer', 'wave', 'sweep', 'play', 'read', 'give', 'stir', 'point-up', 'point'];   // động tác tự lo tay, không cần thế cầm đồ
const DEG = PI / 180, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const SPEED = { walk: .75, run: 1.7, sneak: .4, fly: 1.1, swim: .8 }, INSIDE = ['room', 'stable', 'cave', 'stone-home'];
const ONE = ['lantern', 'paper-lantern', 'stick', 'crook', 'broom', 'axe', 'sword', 'wand', 'fishing-rod', 'flower', 'candle', 'balloon', 'umbrella', 'kite', 'bucket', 'basket', 'letter', 'apple', 'carrot', 'bell', 'fish', 'jar', 'coins', 'saw', 'plane', 'hammer', 'honeycomb', 'cup'];
// cỡ cảnh: [chiều cao khung thấy được (đv = chiều cao nhân vật 2.0), lề ngang, điểm nhìn theo % chiều cao]
export const SIZES = { epic: [7.6, 3.2, .62], wide: [4.9, 1.9, .55], full: [3.3, 1.2, .5], medium: [2.05, .95, .66], close: [1.35, .72, .71], extreme: [.82, .45, .735] };
export const ANGLES = { eye: 5, low: -9, high: 24, top: 55, dutch: 3, over: 8, ground: -3 };
export const MOVES = ['static', 'push', 'pull', 'pan-left', 'pan-right', 'orbit-left', 'orbit-right', 'rise', 'fall', 'follow', 'zoom-in', 'handheld'];

export function build(sc, film, scene, tl, aspect) {
  reseed(1000 + (scene.seed ?? 1) * 77); const inside = INSIDE.includes(scene.set), S = makeSet(sc, scene), FG = [], ticks = [], place = {}, acts = {};
  const pos = a => Array.isArray(a) ? { x: a[0], z: a[1] ?? 0 } : place[a] ? place[a](0) : { x: 0, z: 0 };
  // ---- đạo cụ
  for (const p of scene.props ?? []) {
    const g = makeProp(p), at0 = p.at ?? [0, 0], x = at0[0], z = at0[1] ?? 0, y = (p.y ?? 0) + (['star', 'moon', 'sun', 'cloud', 'rainbow'].includes(p.type) ? 0 : S.floor(x, z)); g.scale.multiplyScalar(p.scale ?? 1); g.position.set(x, y, z); g.rotation.y = (p.rot ?? 0) * DEG; sc.add(g); if (g.tick) ticks.push(g.tick); if (p.only) FG.push({ g, only: p.only });
    const bx = new THREE.Box3().setFromObject(g), f = () => ({ x, z, y, H: bx.max.y - y, W: Math.min(3, bx.max.x - bx.min.x) }); if (p.id) place[p.id] = f; if (p.float) { const b = y, k = x; ticks.push(t => g.position.y = b + Math.sin(t * 1.3 + k) * .07); }
  }
  // ---- diễn viên: gom mọi chỉ đạo thành các mốc thời gian
  const list = scene.actors ?? [];
  list.forEach((a, k) => {
    const def = film.cast[a.who], r = makeActor(def), h = (def.height ?? 1) * (a.scale ?? 1), A = { a, k, r, h, H: r.H * h, W: (r.W ?? .95) * h, K: [], M: [], F: [], P: [], hold: [], LK: [] }; r.root.scale.setScalar(h); sc.add(r.root); acts[a.who] = A;
    A.K.push({ t: -9, do: a.do ?? 'idle' }); A.M.push({ t: -9, v: a.mood ?? 'calm' }); A.F.push({ t: -9, v: a.face ?? 'camera' }); A.LK.push({ t: -9, v: a.look }); A.p0 = { x: a.at?.[0] ?? 0, z: a.at?.[1] ?? 0, y: a.y ?? 0 }; A.L = [];
  });
  tl.shots.forEach((s, i) => (scene.shots[i].act ?? []).forEach(c => {
    const A = acts[c.who]; if (!A) return; const t = s.t0 + (c.at ?? 0) * (s.t1 - s.t0); if (c.do && !SPEED[c.do] || c.do && !c.to) A.K.push({ t, do: c.do }); if (c.mood) A.M.push({ t, v: c.mood }); if (c.place) A.P.push({ t: t - .001, to: c.place, y: c.y, jump: true }); if (c.face !== undefined) A.F.push({ t: c.snap ? t - .001 : t, v: c.face, snap: c.snap }); if (c.look !== undefined) A.LK.push({ t, v: c.look }); if (c.hold !== undefined) A.hold.push({ t, v: c.hold });
    if (c.to) A.P.push({ t, to: c.to, y: c.y, gait: SPEED[c.do] ? c.do : 'walk', end: c.in ? t + c.in : null, max: s.t1 });
  }));
  for (const l of tl.lines) if (acts[l.who]) { acts[l.who].L.push(l); if (l.mood) acts[l.who].M.push({ t: l.t0 - .15, v: l.mood }); }
  if (list.some(a => a.to)) for (const a of list) if (a.to) acts[a.who].P.push({ t: 0, to: a.to, gait: SPEED[a.do] ? a.do : 'walk', end: tl.dur, max: tl.dur });
  // đường đi: các đoạn thẳng có vào/ra mượt
  const LOW = { kneel: .28, untie: .28, sit: .39 };
  for (const w in acts) {
    const A = acts[w]; if (A.r.kind == 'doll' && A.K.some(k => LOW[k.do])) A.r.poses(); A.low = t => { if (A.r.kind != 'doll') return 0; const n = A.K.reduce((i, k, j) => k.t <= t ? j : i, -1), L = j => LOW[A.K[j]?.do] ?? 0, u = n < 0 ? 1 : Math.min(1, Math.max(0, (t - A.K[n].t) / .45)); return (L(n - 1) + (L(n) - L(n - 1)) * u * u * (3 - 2 * u)) * A.r.bh * A.h; }; let p = A.p0; A.seg = []; A.P.sort((a, b) => a.t - b.t); for (const k of ['K', 'M', 'F', 'LK']) A[k].sort((a, b) => a.t - b.t);
    A.P.forEach((m, i) => { const T = Array.isArray(m.to) ? { x: m.to[0], z: m.to[1] ?? p.z } : (() => { const q = place[m.to] ? place[m.to](0) : acts[m.to].p0, d = Math.hypot(q.x - p.x, q.z - p.z) || 1, off = .95; return { x: q.x - (q.x - p.x) / d * off, z: q.z - (q.z - p.z) / d * off }; })(); T.y = m.y ?? p.y; const D = m.jump ? 0 : Math.hypot(T.x - p.x, T.z - p.z, T.y - p.y); let e = m.end ?? m.t + D / (SPEED[m.gait] * Math.max(.6, A.h) * 1.0); if (A.P[i + 1]) e = Math.min(e, A.P[i + 1].t); A.seg.push({ t0: m.t, t1: m.jump ? m.t + 1e-4 : Math.max(m.t + .3, e), a: p, b: T, jump: m.jump, D, gait: m.gait }); p = T; });
    A.where = t => { let q = A.p0, mv = null; for (const s of A.seg) if (t >= s.t0) { const u = clamp((t - s.t0) / (s.t1 - s.t0), 0, 1), e = .12, v = u < e ? u * u / (2 * e) : u > 1 - e ? 1 - e - (1 - u) ** 2 / (2 * e) : u - e / 2, w = v / (1 - e); q = { x: s.a.x + (s.b.x - s.a.x) * w, y: s.a.y + (s.b.y - s.a.y) * w, z: s.a.z + (s.b.z - s.a.z) * w }; mv = s.jump ? null : u < 1 ? { s, d: s.D * w } : { s, d: s.D, done: t - s.t1 }; } return { ...q, mv, H: A.H - A.low(t), W: A.W, y0: q.y }; };
    place[w] = t => { const q = A.where(t); return { ...q, y: q.y + (A.a.on ? 0 : S.floor(q.x, q.z)) }; };
    if (A.a.ride) { const R = acts[A.a.ride]; A.ride = R; place[w] = t => { const q = place[A.a.ride](t); return { ...q, y: q.y + (R.H * .5) - .28 * A.h, H: A.H, W: A.W }; }; }
    // đồ cầm tay
    const mk = v => { if (!v || v == 'none') return null; const o = typeof v == 'string' ? { type: v } : v, g = o.type == 'baby' ? swaddle() : makeProp(o), two = o.two ?? !ONE.includes(o.type), k = (o.scale ?? 1) * (g.S ?? .85); g.scale.setScalar(k); if (g.tick) ticks.push(g.tick); if (two && A.r.kind == 'doll') { if (o.type == 'baby') { g.position.set(0, .6 * A.r.bh, .34 + .1 * A.r.bw); g.scale.setScalar(o.scale ?? 1); } else if (o.type == 'lamb') g.scale.setScalar(o.scale ?? 1); else if (o.type == 'flute') { g.position.set(.16, 1.27, .56); g.rotation.z = PI / 2 - .15; } else g.position.set(0, .56 * A.r.bh, .3 + .22 * A.r.bw); A.r.body.add(g); } else if (A.r.kind == 'doll') { g.position.y = -(g.top ?? g.grip ?? 0) * k; g.position.z = .075; A.r.arms[0].userData.hand.add(g); } else { g.position.set(0, -.18, .42); g.scale.multiplyScalar(.6); A.r.head.add(g); } return { g, two, up: ['lantern', 'paper-lantern', 'candle', 'wand', 'umbrella', 'balloon', 'kite'].includes(o.type) }; };
    A.H0 = [{ t: -9, h: mk(A.a.hold) }, ...A.hold.sort((a, b) => a.t - b.t).map(x => ({ t: x.t, h: mk(x.v) }))];
  }
  const cur = (L, t) => { let i = 0; while (L[i + 1] && L[i + 1].t <= t) i++; return i; };
  const faceAt = (A, v, t, p) => { if (typeof v == 'number') return v * DEG; const m = { camera: 0, left: -75 * DEG, right: 75 * DEG, away: PI, 'left-front': -40 * DEG, 'right-front': 40 * DEG }[v]; if (m !== undefined) return m; const q = place[v]?.(t); if (!q) return 0; const a = Math.atan2(q.x - p.x, q.z - p.z); return clamp(a, -50 * DEG, 50 * DEG); };   // nhìn nhau nhưng vẫn hé mặt về máy quay
  // điểm nhìn: id, "camera", "up", "down", [x,y,z]
  const lookPt = (v, t, p) => { if (!v || v == 'none') return null; if (Array.isArray(v)) return { x: v[0], y: v[1], z: v[2] }; if (v == 'camera') { const C = camera(shotAt(t), t).p; return C; } if (v == 'up') return { x: p.x + .5, y: 9, z: p.z + 7 }; if (v == 'down') return { x: p.x + Math.sin(p.yaw) * .8, y: p.y, z: p.z + Math.cos(p.yaw) * .8 }; const q = place[v]?.(t); return q && { x: q.x, y: q.y + (q.H ?? 1) * (acts[v] ? .72 : .6), z: q.z }; };
  const aim = (v, t, p, A) => { const q = lookPt(v, t, p); if (!q) return [0, 0, 0, 0]; const dx = q.x - p.x, dz = q.z - p.z, a = wrap(Math.atan2(dx, dz) - p.yaw), e = Math.atan2(q.y - (p.y + (p.H ?? A.H) * .72), Math.hypot(dx, dz)); const lim = film.cast[A.a?.who]?.veil ? .46 : .54; return [clamp(a * .8, -lim, lim), clamp(-e * .8, -.5, .26), clamp(a * 1.6, -1, 1), clamp(e * 2, -1, 1)]; };
  const speaker = t => tl.lines.find(l => t > l.t0 - .1 && t < l.t1 + .25 && acts[l.who]);

  const loud = (E, x) => { let a = 0, n = 0; for (let j = Math.floor(x) - 1; j <= Math.floor(x) + 2; j++) { const w = Math.max(0, 1.6 - Math.abs(j - x)); a += w * (E[j] ?? 0); n += w; } return a / n; };   // độ to của giọng, làm mượt để miệng không rung
  function perform(t) { // t liên tục, không làm tròn: làm tròn thì nhân vật giật so với máy quay
    const sp = speaker(t);
    for (const w in acts) {
      const A = acts[w], P = pose(), p = place[w](t), k = A.k + 1, i = cur(A.K, t), a = A.K[i], prev = A.K[i - 1], blend = sm((t - a.t) / .35), mv = A.where(t).mv, moving = mv && mv.done === undefined, fade = moving ? sm((t - mv.s.t0) / .25) * sm((mv.s.t1 - t) / .25) : 0;
      const line = A.L.find(l => t >= l.t0 && t < l.t1), talk = line ? loud(line.env, (t - line.t0) * 24) : 0;
      if (prev && blend < 1) ACTIONS[prev.do]?.(P, t - prev.t * (prev.t > 0), (1 - blend) * (1 - fade)); ACTIONS[a.do]?.(P, t - a.t * (a.t > 0), blend * (1 - fade * .8));
      const share = L => (L.includes(a.do) ? blend : 0) + (prev && L.includes(prev.do) ? 1 - blend : 0), rest = share(['idle', 'look-left', 'look-right']);   // vào/ra theo đà đổi động tác, không bật tắt đột ngột
      if (line && rest) ACTIONS.talk(P, t + k, rest * sm((t - line.t0) / .3) * sm((line.t1 - t) / .3) * (1 - fade * .7));
      if (moving) { const g = mv.s.gait, stride = (g == 'run' ? 1.15 : .72) * A.h; if (g == 'fly') ACTIONS.fly(P, t, fade); else if (g == 'swim') ACTIONS.swim(P, t, fade); else { P.walk = fade * (g == 'run' ? 1.5 : g == 'sneak' ? .7 : 1); P.phase = mv.d / stride; if (g == 'sneak') ACTIONS.sneak(P, t, fade); if (g == 'run') { P.lean += .17 * fade; P.y += Math.abs(Math.sin(P.phase * 2 * PI)) * .07 * fade; } const s = Math.sin(P.phase * 2 * PI) * .5 * P.walk; P.arm[0][0] += s; P.arm[1][0] -= s; } }
      if (A.ride && A.ride.where(t).mv?.done === undefined && A.ride.where(t).mv) P.y += Math.abs(Math.sin(A.ride.where(t).mv.d / .72 * 2 * PI)) * .05; if (A.ride) { P.sit = 1; P.arm[0] = [.9, .1, 0]; P.arm[1] = [.9, .1, 0]; }
      const hi = cur(A.H0, t); A.H0.forEach((h, j) => { if (h.h) h.h.g.visible = j == hi; }); const h = A.H0[hi].h, ho = A.H0[hi - 1]?.h, hu = hi ? sm((t - A.H0[hi].t) / .35) : 1; { const need = d => d && FREE.includes(d) ? 0 : 1, n1 = need(a.do), n0 = prev ? need(prev.do) : n1, w = n0 + (n1 - n0) * blend; for (const [q, u] of [[ho, 1 - hu], [h, hu]]) if (q && w * u > 0) HOLD[q.two ? 'two' : q.up ? 'up' : 'one'](P, t, w * u); }
      // hướng thân, hướng đầu
      const fi = cur(A.F, t), fa = faceAt(A, A.F[fi].v, t, p); let yaw = fi > 0 ? (() => { const b = faceAt(A, A.F[fi - 1].v, t, p); return b + wrap(fa - b) * (A.F[fi].snap ? 1 : sm((t - A.F[fi].t) / .45)); })() : fa;
      if (mv && Math.hypot(mv.s.b.x - mv.s.a.x, mv.s.b.z - mv.s.a.z) > .25) { const d = Math.atan2(mv.s.b.x - mv.s.a.x, mv.s.b.z - mv.s.a.z), u = moving ? sm((t - mv.s.t0) / .4) : 1 - sm(mv.done / .5), last = cur(A.F, t) > 0 && A.F[fi].t > mv.s.t0; yaw = yaw + wrap(d - yaw) * (last && moving ? 0 : u); }
      const swap = !(h && !h.two) ? share(['point', 'reach', 'wave', 'knock', 'point-up']) * sm((yaw - .2) / .2) : 0; if (swap) P.arm = P.arm.map((v, i) => v.map((x, j) => x + (P.arm[1 - i][j] - x) * swap));   // dùng tay phía máy quay, đổi tay từ từ
      const si0 = shotAt(t), main = [scene.shots[si0].camera?.on ?? 'all'].flat().some(x => x == 'all' || String(x).split('.')[0] == w), free = A.r.kind == 'doll' && !moving && P.close < .5 && !A.LK[cur(A.LK, t)].v ? share(['idle', 'pray', 'hold', 'hand-heart']) * (mv ? sm(mv.done / .5) : 1) : 0,
        chat = Math.max(0, ...tl.lines.filter(l => acts[l.who]).map(l => sm((t - l.t0 + .45) / .35) * sm((l.t1 + .6 - t) / .35)));
      if (free && !main) { const q = free * (1 - chat); const n = Math.floor((t + k * 1.9) / 3.4), side = m => { const v = hash(m * 3 + k * 11); return v < .35 ? -.32 : v > .65 ? .32 : 0; }, u = sm(((t + k * 1.9) % 3.4) / .5); P.look += (side(n - 1) * (1 - u) + side(n) * u) * q; P.tilt += Math.sin(t * .8 + k * 2.1) * .022 * q; }   // người phụ không đứng đờ: đảo mắt nhìn quanh, đổi chân
      if (free && sp && sp.who != w) P.nod += Math.pow(Math.max(0, Math.sin(t * 1.6 + k * 2.3)), 10) * .1 * free * chat;   // đang nghe thì thỉnh thoảng gật
      if ((!scene.vo || free) && P.close < .5 && !moving) for (const sp of tl.lines) if (sp.who != w && acts[sp.who] && t > sp.t0 - .1 && t < sp.t1 + .25) { const q = place[sp.who](t), d = clamp(wrap(Math.atan2(q.x - p.x, q.z - p.z) - yaw), -.5, .5), u = sm((t - sp.t0 + .1 - (scene.vo ? hash(k * 7) * .5 : 0)) / .4) * sm((sp.t1 + .25 - t) / .3); const e = u * (scene.vo ? free : mv ? sm(mv.done / .5) : 1); P.look += d * e; P.nod += clamp((p.y + A.H - q.y - q.H) * .16, -.3, .3) * e; }
      const li = cur(A.LK, t), py = { ...p, yaw }, l1 = aim(A.LK[li].v, t, py, A), l0 = li ? aim(A.LK[li - 1].v, t, py, A) : l1, lk = sm((t - A.LK[li].t) / .4), le = sm((t - A.LK[li].t) / .16), mx = (i, k) => l0[i] + (l1[i] - l0[i]) * k; P.look += mx(0, lk); P.nod += mx(1, lk);   // mắt đi trước, đầu theo sau
      const dn = Math.floor((t + k * .7) / 1.15), idle = !A.LK[li].v; const du = sm(((t + k * .7) % 1.15) / .1), dart = m => hash((dn - 1) * m + k) * (1 - du) + hash(dn * m + k) * du - .5; A.r.gaze(mx(2, le) + dart(7) * (idle ? .9 : .3), mx(3, le) + dart(13) * (idle ? .5 : .2));   // liếc trong 0,1 giây, không nhảy tức thì
      const R = A.r.root; R.rotation.set(0, yaw, 0); R.position.set(p.x + P.dx, p.y + P.y * A.h, p.z); if (P.roll) { if (A.r.kind == 'doll') { R.rotation.set(-PI / 2 * P.roll, yaw, 0, 'YXZ'); R.position.y += .36 * A.h * P.roll; } else R.position.y -= 0; }
      const mi = cur(A.M, t); A.r.mood(A.M[mi].v, A.M[mi - 1]?.v, sm((t - A.M[mi].t) / .3)); if (A.r.kind != 'doll') P.y -= .3 * P.floor + .26 * P.kneel; else if (P.floor || P.kneel) R.position.y = p.y + P.y * A.h; if (h?.two) P.elbow = P.elbow.map(e => e * .3); A.hug = A.r.kind === 'doll' && !h && !P.floor && !P.kneel && !P.roll ? P.hug : 0; A.r.face(t, talk, P.close, k, P.nod + P.lean); A.r.apply(P, t, k); if (A.r.kind === 'doll') { const H = A.r.arms[0]; H.userData.hand.quaternion.identity(); if (h && !h.two) H.userData.hand.quaternion.copy(H.quaternion).invert(); }
    }
    // Ôm kiểu đứng sát vai: ghép cặp gần nhất, mỗi người chỉ đưa tay phía bạn diễn lên vai.
    // Mỗi khung dựng lại từ P, không tích lũy biến đổi theo thứ tự dựng.
    const hugging = Object.values(acts).filter(A => A.hug > 0), paired = new Set();
    for (const A of hugging) {
      if (paired.has(A)) continue;
      const B = hugging.filter(B => B !== A && !paired.has(B)).sort((B,C) => A.r.root.position.distanceToSquared(B.r.root.position) - A.r.root.position.distanceToSquared(C.r.root.position))[0];
      if (!B) continue;
      const weight = Math.min(A.hug, B.hug), a = A.r.root.position, b = B.r.root.position;
      const spacing = hugSpacing(a, b, (A.W + B.W) * .5 + .08, weight);
      if (!spacing) continue;
      a.x -= spacing.x; a.z -= spacing.z; b.x += spacing.x; b.z += spacing.z;
      sc.updateMatrixWorld(true);
      for (const [from,to] of [[A,B],[B,A]]) {
        const body = from.r.body, other = to.r.body;
        const local = body.worldToLocal(to.r.root.getWorldPosition(V()));
        const i = local.x >= 0 ? 1 : 0;
        const arm = from.r.arms[i];
        const otherSide = other.worldToLocal(from.r.root.getWorldPosition(V())).x >= 0 ? 1 : -1;
        const shoulder = other.localToWorld(V(otherSide * .35 * to.r.bw, 1.0 * to.r.bh, .14));
        const dir = body.worldToLocal(shoulder).sub(arm.position);
        if (dir.lengthSq() < .0001) continue;
        // Gập vừa phải để không cắm tay xuyên thân khi khoảng cách ngắn.
        const bend = clamp((.5 - dir.length()) / .15, 0, 1) * weight;
        arm.userData.elbow(bend);
        const rest = arm.userData.hand.position.clone().normalize();
        arm.quaternion.slerp(new THREE.Quaternion().setFromUnitVectors(rest, dir.normalize()), weight);
      }
      paired.add(A); paired.add(B);
    }
    const si = shotAt(t); FG.forEach(f => f.g.visible = f.only ? f.only.includes(si + 1) : f.i == si); S.tick(t); ticks.forEach(f => f(t));
  }
  const yawOf = (A, t) => { const m = A.where(t).mv; return m && m.done === undefined && m.s.D > .05 ? Math.atan2(m.s.b.x - m.s.a.x, m.s.b.z - m.s.a.z) : faceAt(A, A.F[cur(A.F, t)].v, t, place[A.a.who](t)); };
  // ---- máy quay
  function camera(i, t) {
    const s = tl.shots[i], c = scene.shots[i].camera ?? {}, u = clamp((t - s.t0) / (s.t1 - s.t0), 0, 1), e = sm(u) * .6 + u * .4, size = c.size ?? 'medium', Z = SIZES[size], move = c.move ?? 'push', tight = ['medium', 'close', 'extreme'].includes(size), follow = move == 'follow';
    let on = c.on ?? 'all'; if (on == 'all') on = list.length ? list.map(a => a.who) : ['_']; on = [on].flat();
    const T = follow ? [t] : [s.t0 + .1, (s.t0 + s.t1) / 2, s.t1 - .06], B = { x0: 1e9, x1: -1e9, z: 0, y: 0, H: 0, n: 0, zn: -1e9 }; for (const w of on) for (const q of T) { const [wn, part] = typeof w == 'string' ? w.split('.') : [w]; let p = Array.isArray(w) ? { x: w[0], z: w.at(-1), y: w.length > 2 ? w[1] - .7 : 0, H: 1.4, W: 1 } : place[wn]?.(q) ?? { x: 0, z: 0, y: 0, H: 2, W: 1 }; const A = acts[wn]; if (part && A) { const a = yawOf(A, q), hd = part == 'hand', f = hd ? .42 * A.h : .12; p = { x: p.x + Math.sin(a) * f, z: p.z + Math.cos(a) * f, y: p.y + (hd ? .22 * A.H : -.06), H: (hd ? .7 : .62) * A.h, W: .5 }; } else  if (A?.r.kind == 'doll' && ['lie', 'lie-sleep', 'fall'].includes(A.K[cur(A.K, q)].do)) { const a = yawOf(A, q), d = (tight ? 1.4 : .9) * A.h; p = { ...p, x: p.x - Math.sin(a) * d, z: p.z - Math.cos(a) * d, y: p.y - .55 * A.h, H: 1.6 * A.h, W: 1.1 * A.h }; } else if (A?.r.fwd && tight) { const a = yawOf(A, q), h = Math.min(A.H, 1.3 * A.h); p = { ...p, x: p.x + Math.sin(a) * A.r.fwd * A.h, z: p.z + Math.cos(a) * A.r.fwd * A.h, y: p.y + A.H - h, H: h, W: .6 }; } else if (A?.r.kind == 'beast' && tight) p = { ...p, y: p.y - p.H * .3 }; B.x0 = Math.min(B.x0, p.x - p.W * .28); B.x1 = Math.max(B.x1, p.x + p.W * .28); B.z += p.z; B.zn = Math.max(B.zn, p.z); B.y += p.y; B.H = Math.max(B.H, p.H + p.y); B.lo = Math.min(B.lo ?? 9, p.y); B.n++; }
    B.z = B.z / B.n * .5 + B.zn * .5; B.y /= B.n; const top = B.H, base = B.y, H = Math.max(.45, top - base), hs = H / 2, multi = B.x1 - B.x0 > 1;
    const fov = c.fov ?? (size == 'epic' || size == 'wide' ? 40 : size == 'extreme' || size == 'close' ? 26 : 32), tan = Math.tan(fov * DEG / 2), hv = Z[0] * (size == 'epic' || size == 'wide' ? Math.max(.85, hs) : hs), wv = B.x1 - B.x0 + Z[1] * Math.max(.6, hs), port = aspect < 1;
    let D = Math.max(hv / 2 / tan * (port ? 1.05 : .9), wv / 2 / (tan * aspect)); D *= c.dist ?? 1;
    const D0 = D, k = move == 'push' ? 1.1 - e * .2 : move == 'pull' ? .9 + e * .24 : 1, zoom = move == 'zoom-in' ? 1 - e * .3 : 1; D *= k;
    let az = (c.side ?? [8, -10, 14, -6][(i + (scene.seed ?? 0)) % 4]) * DEG + (c.side === undefined && on.length == 1 && acts[String(on[0]).split('.')[0]] && tight ? clamp(yawOf(acts[String(on[0]).split('.')[0]], s.t0 + .6) * .6, -.6, .6) : 0), el = (ANGLES[c.angle ?? 'eye'] + (c.tilt ?? 0)) * DEG; const az0 = az; if (move == 'orbit-left') az += (.5 - e) * -26 * DEG; if (move == 'orbit-right') az += (.5 - e) * 26 * DEG; if (move == 'rise') el += (e - .35) * 20 * DEG; if (move == 'fall') el += (.6 - e) * 20 * DEG;
    const F = fit(i, c, on, B, az0, D0, tan);   // chỉ đưa số KHÔNG đổi theo t: kết quả được nhớ cho cả cú máy, mỗi máy dựng bắt đầu ở một khung khác nhau, theo t thì hình nhảy ở chỗ nối D *= F.f;
    let lx = (B.x0 + B.x1) / 2 + F.dx, ly = base + H * (hv / hs < 2.6 ? Z[2] : Z[2]), lz = B.z; if (port) ly -= hv * .055; if (c.angle == 'low' && tight) ly += hv * .1; if (multi && size != 'extreme') ly = Math.min(ly, base + H * .62); if (port && !tight) { const vis = 2 * D * tan, foot = size == 'epic' ? .2 : .215, hi = (H + .12) / vis; ly = (B.lo ?? base) + vis * (.5 - Math.min(foot, Math.max(.06, .9 - hi))); if (c.angle == 'high') ly = Math.min(ly, base + H * .62); if (c.angle == 'top') ly = base + H * .4; }   // chân nhân vật ở 1/5 dưới khung: bớt mặt đất trống
    lx += (c.shift?.[0] ?? 0); ly += (c.shift?.[1] ?? 0);
    if (c.angle == 'over' && c.over) { const o = place[c.over](t), d = clamp(Math.atan2(o.x - lx, o.z - lz), -52 * DEG, 52 * DEG), L = Math.hypot(o.x - lx, o.z - lz); az = d + (d > 0 ? -.17 : .17); D = Math.max(D, L + 1.7); }
    const pan = move == 'pan-left' ? (.5 - e) * .9 : move == 'pan-right' ? (e - .5) * .9 : 0, w = move == 'handheld' ? 3 : 1, sx = Math.sin(t * .7 + i) * .012 * w * D / 4 + (w > 1 ? Math.sin(t * 5.1) * .008 : 0), sy = Math.sin(t * .53 + i * 2) * .009 * w * D / 4 + (w > 1 ? Math.sin(t * 6.3) * .006 : 0);
    let x = lx + Math.sin(az) * Math.cos(el) * D + sx, y = ly + Math.sin(el) * D + sy, z = lz + Math.cos(az) * Math.cos(el) * D; const px = pan * D / 4; if (inside) x = clamp(x, -2.9, 2.9);
    y = Math.max(y, S.floor(x, z) + .3, scene.set == 'sea' ? .5 : -9); return { p: V(x + px * .35, y, z), l: V(lx + px, ly, lz), fov: fov * zoom, f: Math.hypot(x - lx, y - ly, z - Math.min(lz + .25, B.zn + .25)), roll: c.angle == 'dutch' ? 7 * DEG : 0, ap: c.blur ?? ({ epic: .35, wide: .6, full: .85, medium: 1.05, close: 1.2, extreme: 1.3 }[size]), D };
  }
  // người không phải chủ thể mà bị mép khung cắt ngang mặt: nới khung (không bao giờ thu, kẻo cụt đầu chủ thể) hoặc dịch ngang một ít cho họ vào trọn hay ra hẳn
  const fits = new Map();
  function fit(i, c, on, B, az, D, tan) {
    if (fits.has(i)) return fits.get(i); const none = { f: 1, dx: 0 }, move = c.move ?? 'push', s = tl.shots[i];
    if (c.fit === false || move == 'follow' || c.angle == 'over' || c.angle == 'top' || c.size == 'extreme') return none;
    const main = new Set([on].flat().map(w => String(w).split('.')[0])), lx = (B.x0 + B.x1) / 2 + (c.shift?.[0] ?? 0), lz = B.z, ca = Math.cos(az), sa = Math.sin(az), O = [];
    for (const w in acts) if (!main.has(w)) for (const q of [.1, .5, .9]) { const A = acts[w], p = place[w](s.t0 + (s.t1 - s.t0) * q); O.push({ x: p.x - lx, z: p.z - lz, r: .58 * A.h }); }
    if (!O.length) return none;
    const ks = move == 'push' ? [1.1, .9] : move == 'pull' ? [.9, 1.14] : [1, 1], half = d => Math.max(.3, d) * tan * aspect;
    const need = (f, dx) => Math.max(...[B.x0 - .25, B.x1 + .25].map(x => Math.abs((x - lx - dx) * ca) / half(D * f * Math.min(...ks) - (B.zn - lz) * ca)));
    const limit = Math.max(.96, need(1, 0)), score = (f, m) => { const dx = m * half(D); if ((f != 1 || m) && need(f, dx) > limit) return 1e9; let bad = 0; for (const o of O) for (const k of ks) { const lat = (o.x - dx) * ca - o.z * sa, hw = half(D * f * k - (o.x * sa + o.z * ca)), v = Math.max(0, Math.min(lat + o.r, hw) - Math.max(lat - o.r, -hw)) / (2 * o.r); if (v > .05 && v < .93) bad += .5 + Math.min(v, 1 - v); } return bad / 6 * 10 + Math.abs(f - 1) * 5 + Math.abs(m) * 5; };
    let best = none, sc0 = score(1, 0); for (const f of [1, 1.08, 1.16, 1.24]) for (const m of [0, -.1, .1, -.2, .2, -.3, .3, -.4, .4]) { const v = score(f, m); if (v < sc0 - 1e-6) { sc0 = v; best = { f, dx: m * half(D) }; } }
    fits.set(i, best); return best;
  }
  const shotAt = t => { let i = 0; while (tl.shots[i + 1] && tl.shots[i + 1].t0 <= t + 1e-4) i++; return i; };
  // tiền cảnh mờ sát ống kính, chỉ hiện trong đúng cú máy đó
  const OUT = { meadow: 'grass', hill: 'grass', forest: 'fern', garden: 'grass', countryside: 'grass', river: 'grass', mountain: 'grass', snow: 'pine-branch' };
  scene.shots.forEach((h, i) => { const c = h.camera ?? {}, auto = ['full', 'wide', 'epic'].includes(c.size) && c.angle != 'top' && c.angle != 'high'; if (c.fg === false || !(c.fg || auto && OUT[scene.set])) return; const o = typeof c.fg == 'object' ? c.fg : { type: typeof c.fg == 'string' ? c.fg : OUT[scene.set] }, s = tl.shots[i]; if (!o.type) return;
    const C = camera(i, (s.t0 + s.t1) / 2), d = C.p.distanceTo(C.l), f = C.l.clone().sub(C.p).normalize(), r = V(-f.z, 0, f.x).normalize(), dist = Math.min(1.7, d * .33), hh = Math.tan(C.fov * DEG / 2) * dist, ww = hh * aspect, side = o.side ?? (i % 2 ? 'left' : 'right');
    for (const sd of side == 'both' ? [-1, 1] : [side == 'left' ? -1 : 1]) { const g = makeProp({ ...o }); const bx = new THREE.Box3().setFromObject(g), sz = bx.getSize(V()), up = o.type == 'pine-branch'; if (up) { g.scale.multiplyScalar(hh * (o.scale ?? 1) * .62 / sz.y); g.position.copy(C.p).addScaledVector(f, dist).addScaledVector(r, sd * ww * .86); g.position.y += hh * .7; }
      else {   // cây cỏ tiền cảnh mọc từ mặt đất: tìm chỗ đất nằm ngay dưới mép khung; không có chỗ như vậy thì bỏ, không treo theo máy
        const u = r.clone().cross(f), tn = Math.tan(C.fov * DEG / 2), P = V(); let k = 0; for (let q = .9; q < d * .7; q += .05) { P.copy(C.p).addScaledVector(f, q).addScaledVector(r, sd * q * tn * aspect * .86); P.y = S.floor(P.x, P.z); const v = P.clone().sub(C.p), z = v.dot(f); if (z > .5 && v.dot(u) / (z * tn) > -1.12) { k = z; break; } }
        if (!k) continue; g.scale.multiplyScalar(Math.min(.75, k * tn * .62) * (o.scale ?? 1) / sz.y); g.position.copy(P); g.position.y -= .03; }
      g.rotation.y = sd; sc.add(g); FG.push({ g, i }); } });
  // kiểm tra máy quay: vật che mặt, chủ thể ra khỏi khung
  function check(i, cam) {
    const s = tl.shots[i], out = [], ray = new THREE.Raycaster(); for (const q of [.15, .85]) { const t = s.t0 + (s.t1 - s.t0) * q; perform(t); const C = camera(i, t); cam.position.copy(C.p); cam.fov = C.fov; cam.lookAt(C.l); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); sc.updateMatrixWorld(true);
      // thú xuyên vào đầu người: đỉnh lưới của đầu thú nằm trong khối đầu búp bê; hoặc hai đầu dính nhau trên hình
      for (const b of list) { const B = acts[b.who]; if (!B || B.r.kind == 'doll' || !B.r.head) continue; for (const a of list) { const A = acts[a.who]; if (!A || A === B || A.r.kind != 'doll') continue; const h = new THREE.Vector3(), v = new THREE.Vector3(); A.r.head.getWorldPosition(h); h.y += .4 * A.h; let k = 0; B.r.head.traverse(m => { if (!m.isMesh || m.isInstancedMesh || !m.visible) return; const P = m.geometry.attributes.position; for (let j = 0; j < P.count; j += 5) if (v.fromBufferAttribute(P, j).applyMatrix4(m.matrixWorld).distanceTo(h) < .46 * A.h) k++; }); if (k > 3) out.push(`${b.who} xuyên vào đầu ${a.who}`); } }
      let on = scene.shots[i].camera?.on ?? 'all'; if (on == 'all') on = list.map(a => a.who); for (const w of [on].flat()) { const A = acts[w]; if (!A) continue; const h = new THREE.Vector3(); A.r.head.getWorldPosition(h); if (A.r.kind == 'doll') h.y += .4 * A.h * (Math.abs(A.r.root.rotation.x) > .5 ? 0 : 1); const n = h.clone().project(cam); if (Math.abs(n.x) > .93 || Math.abs(n.y) > .97) out.push(`${w} ra ngoài khung hình`);
        ray.set(C.p, h.clone().sub(C.p).normalize()); ray.far = C.p.distanceTo(h) - .75 * A.h; const obs = []; sc.traverse(m => { if (m.isMesh && m.visible && !m.isInstancedMesh && m.material.isMeshStandardMaterial) { let p = m, mine = false; while (p) { if (p === A.r.root) mine = true; if (p.visible === false) mine = true; p = p.parent; } if (!mine) obs.push(m); } }); if (ray.far > .1 && ray.intersectObjects(obs, false).length) out.push(`${w} bị che mặt`); } } return [...new Set(out)];
  }
  // dò chỗ nhảy cóc: đầu, tay mỗi nhân vật và máy quay phải đi trơn giữa hai khung liền nhau (chỗ cắt cú máy thì được nhảy)
  function smooth(fps) {
    const N = Math.floor(tl.dur * fps), H = {}, out = [], v = new THREE.Vector3(), put = (n, k) => { (H[n] ??= [])[k] = v.clone(); };
    for (let k = 0; k < N; k++) { const t = k / fps; perform(t); sc.updateMatrixWorld(true); for (const w in acts) { const r = acts[w].r; r.head.getWorldPosition(v); put(w + ' đầu', k); r.head.localToWorld(v.set(0, .3, .5)); put(w + ' mặt', k); r.arms.forEach((a, i) => { a.userData.hand?.getWorldPosition(v); a.userData.hand && put(w + ' tay ' + (i + 1), k); }); } fits.clear(); const C = camera(shotAt(t), t); v.copy(C.p); put('máy quay', k); v.copy(C.l); put('điểm ngắm', k); }
    for (const n in H) { const P = H[n]; for (let k = 1; k < N - 2; k++) { if (new Set([-1, 0, 1, 2].map(j => shotAt((k + j) / fps))).size > 1) continue; const d = P[k + 1].distanceTo(P[k]), q = Math.max(P[k].distanceTo(P[k - 1]), P[k + 2].distanceTo(P[k + 1])); if (d > .03 && d > q * 2) out.push(`${n} nhảy ${d.toFixed(2)} ở giây ${(k / fps).toFixed(2)} (cú máy ${shotAt(k / fps) + 1})`); } }
    return out;
  }
  return { perform, camera, shotAt, check, smooth, cont: S.cont };
}
