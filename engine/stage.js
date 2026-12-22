// Đạo diễn: đọc 1 cảnh trong phim.json + timeline (thời gian, tiếng nói) → dựng sân khấu, điều khiển diễn viên và máy quay.
import { THREE, PI, V, G, at, reseed, hash } from './felt.js';
import { makeActor } from './cast.js';
import { makeProp } from './props.js';
import { makeSet } from './sets.js';
import { pose, ACTIONS, HOLD } from './actions.js';

const DEG = PI / 180, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const SPEED = { walk: .75, run: 1.7, sneak: .4, fly: 1.1, swim: .8 }, INSIDE = ['room', 'stable', 'cave'];
const ONE = ['lantern', 'paper-lantern', 'stick', 'crook', 'broom', 'axe', 'sword', 'wand', 'fishing-rod', 'flower', 'candle', 'balloon', 'umbrella', 'kite', 'bucket', 'basket', 'letter', 'apple', 'carrot', 'bell', 'fish'];
// cỡ cảnh: [chiều cao khung thấy được (đv = chiều cao nhân vật 2.0), lề ngang, điểm nhìn theo % chiều cao]
export const SIZES = { epic: [7.6, 3.2, .62], wide: [4.9, 1.9, .55], full: [3.3, 1.2, .5], medium: [2.05, .95, .66], close: [1.35, .72, .71], extreme: [.82, .45, .735] };
export const ANGLES = { eye: 5, low: -9, high: 24, top: 55, dutch: 3, over: 8, ground: -3 };
export const MOVES = ['static', 'push', 'pull', 'pan-left', 'pan-right', 'orbit-left', 'orbit-right', 'rise', 'fall', 'follow', 'zoom-in', 'handheld'];

export function build(sc, film, scene, tl, aspect) {
  reseed(1000 + (scene.seed ?? 1) * 77); const inside = INSIDE.includes(scene.set), S = makeSet(sc, scene), ticks = [], place = {}, acts = {};
  const pos = a => Array.isArray(a) ? { x: a[0], z: a[1] ?? 0 } : place[a] ? place[a](0) : { x: 0, z: 0 };
  // ---- đạo cụ
  for (const p of scene.props ?? []) {
    const g = makeProp(p), at0 = p.at ?? [0, 0], x = at0[0], z = at0[1] ?? 0, y = (p.y ?? 0) + (['star', 'moon', 'sun', 'cloud', 'rainbow'].includes(p.type) ? 0 : S.floor(x, z)); g.scale.multiplyScalar(p.scale ?? 1); g.position.set(x, y, z); g.rotation.y = (p.rot ?? 0) * DEG; sc.add(g); if (g.tick) ticks.push(g.tick);
    const bx = new THREE.Box3().setFromObject(g), f = () => ({ x, z, y, H: bx.max.y - y, W: Math.min(3, bx.max.x - bx.min.x) }); if (p.id) place[p.id] = f; if (p.float) { const b = y, k = x; ticks.push(t => g.position.y = b + Math.sin(t * 1.3 + k) * .07); }
  }
  // ---- diễn viên: gom mọi chỉ đạo thành các mốc thời gian
  const list = scene.actors ?? [];
  list.forEach((a, k) => {
    const def = film.cast[a.who], r = makeActor(def), h = (def.height ?? 1) * (a.scale ?? 1), A = { a, k, r, h, H: r.H * h, W: (r.W ?? .95) * h, K: [], M: [], F: [], P: [], hold: [] }; r.root.scale.setScalar(h); sc.add(r.root); acts[a.who] = A;
    A.K.push({ t: -9, do: a.do ?? 'idle' }); A.M.push({ t: -9, v: a.mood ?? 'calm' }); A.F.push({ t: -9, v: a.face ?? 'camera' }); A.p0 = { x: a.at?.[0] ?? 0, z: a.at?.[1] ?? 0, y: a.y ?? 0 }; A.L = [];
  });
  tl.shots.forEach((s, i) => (scene.shots[i].act ?? []).forEach(c => {
    const A = acts[c.who]; if (!A) return; const t = s.t0 + (c.at ?? 0) * (s.t1 - s.t0); if (c.do && !SPEED[c.do] || c.do && !c.to) A.K.push({ t, do: c.do }); if (c.mood) A.M.push({ t, v: c.mood }); if (c.face !== undefined) A.F.push({ t, v: c.face }); if (c.hold !== undefined) A.hold.push({ t, v: c.hold });
    if (c.to) A.P.push({ t, to: c.to, y: c.y, gait: SPEED[c.do] ? c.do : 'walk', end: c.in ? t + c.in : null, max: s.t1 });
  }));
  for (const l of tl.lines) if (acts[l.who]) { acts[l.who].L.push(l); if (l.mood) acts[l.who].M.push({ t: l.t0 - .15, v: l.mood }); }
  if (list.some(a => a.to)) for (const a of list) if (a.to) acts[a.who].P.push({ t: 0, to: a.to, gait: SPEED[a.do] ? a.do : 'walk', end: tl.dur, max: tl.dur });
  // đường đi: các đoạn thẳng có vào/ra mượt
  for (const w in acts) {
    const A = acts[w]; let p = A.p0; A.seg = []; A.P.sort((a, b) => a.t - b.t); for (const k of ['K', 'M', 'F']) A[k].sort((a, b) => a.t - b.t);
    A.P.forEach((m, i) => { const T = Array.isArray(m.to) ? { x: m.to[0], z: m.to[1] ?? p.z } : (() => { const q = place[m.to] ? place[m.to](0) : acts[m.to].p0, d = Math.hypot(q.x - p.x, q.z - p.z) || 1, off = .95; return { x: q.x - (q.x - p.x) / d * off, z: q.z - (q.z - p.z) / d * off }; })(); T.y = m.y ?? p.y; const D = Math.hypot(T.x - p.x, T.z - p.z, T.y - p.y); let e = m.end ?? m.t + D / (SPEED[m.gait] * Math.max(.6, A.h) * 1.0); if (A.P[i + 1]) e = Math.min(e, A.P[i + 1].t); A.seg.push({ t0: m.t, t1: Math.max(m.t + .3, e), a: p, b: T, D, gait: m.gait }); p = T; });
    A.where = t => { let q = A.p0, mv = null; for (const s of A.seg) if (t >= s.t0) { const u = clamp((t - s.t0) / (s.t1 - s.t0), 0, 1), e = .12, v = u < e ? u * u / (2 * e) : u > 1 - e ? 1 - e - (1 - u) ** 2 / (2 * e) : u - e / 2, w = v / (1 - e); q = { x: s.a.x + (s.b.x - s.a.x) * w, y: s.a.y + (s.b.y - s.a.y) * w, z: s.a.z + (s.b.z - s.a.z) * w }; mv = u < 1 ? { s, d: s.D * w } : { s, d: s.D, done: t - s.t1 }; } return { ...q, mv, H: A.H, W: A.W, y0: q.y }; };
    place[w] = t => { const q = A.where(t); return { ...q, y: q.y + (A.a.on ? 0 : S.floor(q.x, q.z)) }; };
    if (A.a.ride) { const R = acts[A.a.ride]; A.ride = R; place[w] = t => { const q = place[A.a.ride](t); return { ...q, y: q.y + (R.H * .5) - .28 * A.h, H: A.H, W: A.W }; }; }
    // đồ cầm tay
    const mk = v => { if (!v || v == 'none') return null; const o = typeof v == 'string' ? { type: v } : v, g = makeProp(o), two = o.two ?? !ONE.includes(o.type), k = (o.scale ?? 1) * (g.S ?? .85); g.scale.setScalar(k); if (g.tick) ticks.push(g.tick); if (two && A.r.kind == 'doll') { if (o.type == 'flute') { g.position.set(.16, 1.27, .56); g.rotation.z = PI / 2 - .15; } else g.position.set(0, .56, .52); A.r.body.add(g); } else if (A.r.kind == 'doll') { g.position.y = -(g.top ?? g.grip ?? 0) * k; A.r.arms[0].userData.hand.add(g); } else { g.position.set(0, -.18, .42); g.scale.multiplyScalar(.6); A.r.head.add(g); } return { g, two, up: ['lantern', 'paper-lantern', 'candle', 'wand', 'umbrella', 'balloon', 'kite'].includes(o.type) }; };
    A.H0 = [{ t: -9, h: mk(A.a.hold) }, ...A.hold.sort((a, b) => a.t - b.t).map(x => ({ t: x.t, h: mk(x.v) }))];
  }
  const cur = (L, t) => { let i = 0; while (L[i + 1] && L[i + 1].t <= t) i++; return i; };
  const faceAt = (A, v, t, p) => { if (typeof v == 'number') return v * DEG; const m = { camera: 0, left: -75 * DEG, right: 75 * DEG, away: PI, 'left-front': -40 * DEG, 'right-front': 40 * DEG }[v]; if (m !== undefined) return m; const q = place[v]?.(t); if (!q) return 0; const a = Math.atan2(q.x - p.x, q.z - p.z); return clamp(a, -50 * DEG, 50 * DEG); };   // nhìn nhau nhưng vẫn hé mặt về máy quay
  const speaker = t => tl.lines.find(l => t > l.t0 - .1 && t < l.t1 + .25 && acts[l.who]);

  function perform(t) { // t làm tròn 12 hình/giây (stop-motion)
    const sp = speaker(t);
    for (const w in acts) {
      const A = acts[w], P = pose(), p = place[w](t), k = A.k + 1, i = cur(A.K, t), a = A.K[i], prev = A.K[i - 1], blend = sm((t - a.t) / .35), mv = A.where(t).mv, moving = mv && mv.done === undefined, fade = moving ? sm((t - mv.s.t0) / .25) * sm((mv.s.t1 - t) / .25) : 0;
      const line = A.L.find(l => t >= l.t0 && t < l.t1), talk = line ? line.env[Math.floor((t - line.t0) * 24)] ?? 0 : 0;
      if (prev && blend < 1) ACTIONS[prev.do]?.(P, t, (1 - blend) * (1 - fade)); ACTIONS[a.do]?.(P, t - a.t * (a.t > 0), blend * (1 - fade * .8));
      if (line && ['idle', 'look-left', 'look-right'].includes(a.do)) ACTIONS.talk(P, t + k, sm((t - line.t0) / .3) * sm((line.t1 - t) / .3) * (1 - fade * .7));
      if (moving) { const g = mv.s.gait, stride = (g == 'run' ? 1.15 : .72) * A.h; if (g == 'fly') ACTIONS.fly(P, t, fade); else if (g == 'swim') ACTIONS.swim(P, t, fade); else { P.walk = fade * (g == 'run' ? 1.5 : g == 'sneak' ? .7 : 1); P.phase = mv.d / stride; if (g == 'sneak') ACTIONS.sneak(P, t, fade); if (g == 'run') { P.lean += .17 * fade; P.y += Math.abs(Math.sin(P.phase * 2 * PI)) * .07 * fade; } const s = Math.sin(P.phase * 2 * PI) * .5 * P.walk; P.arm[0][0] += s; P.arm[1][0] -= s; } }
      if (A.ride && A.ride.where(t).mv?.done === undefined && A.ride.where(t).mv) P.y += Math.abs(Math.sin(A.ride.where(t).mv.d / .72 * 2 * PI)) * .05; if (A.ride) { P.sit = 1; P.arm[0] = [.9, .1, 0]; P.arm[1] = [.9, .1, 0]; }
      const hi = cur(A.H0, t); A.H0.forEach((h, j) => { if (h.h) h.h.g.visible = j == hi; }); const h = A.H0[hi].h; if (h && !['drink', 'eat', 'chop', 'dig', 'reach', 'cheer', 'wave', 'sweep', 'play', 'read', 'give', 'stir', 'point-up', 'point'].includes(a.do)) HOLD[h.two ? 'two' : h.up ? 'up' : 'one'](P, t, 1);
      // hướng thân, hướng đầu
      const fi = cur(A.F, t), fa = faceAt(A, A.F[fi].v, t, p); let yaw = fi > 0 ? (() => { const b = faceAt(A, A.F[fi - 1].v, t, p); return b + wrap(fa - b) * sm((t - A.F[fi].t) / .45); })() : fa;
      if (mv && mv.s.D > .05) { const d = Math.atan2(mv.s.b.x - mv.s.a.x, mv.s.b.z - mv.s.a.z), u = moving ? sm((t - mv.s.t0) / .4) : 1 - sm(mv.done / .5), last = cur(A.F, t) > 0 && A.F[fi].t > mv.s.t0; yaw = yaw + wrap(d - yaw) * (last && moving ? 0 : u); }
      if (yaw > .3 && !(h && !h.two) && ['point', 'reach', 'wave', 'knock', 'point-up'].includes(a.do)) P.arm.reverse();   // dùng tay phía máy quay
      if (sp && sp.who != w && P.close < .5 && !moving) { const q = place[sp.who](t), d = clamp(wrap(Math.atan2(q.x - p.x, q.z - p.z) - yaw), -.65, .65), u = sm((t - sp.t0 + .1) / .4) * sm((sp.t1 + .25 - t) / .3); P.look += d * u; P.nod += clamp((p.y + A.H - q.y - q.H) * .16, -.3, .3) * u; }
      const R = A.r.root; R.rotation.set(0, yaw, 0); R.position.set(p.x + P.dx, p.y + P.y * A.h, p.z); if (P.roll) { if (A.r.kind == 'doll') { R.rotation.set(-PI / 2 * P.roll, yaw, 0, 'YXZ'); R.position.y += .36 * A.h * P.roll; } else R.position.y -= 0; }
      A.r.mood(A.M[cur(A.M, t)].v); A.r.face(t, talk, P.close, k); A.r.apply(P, t, k); if (h && !h.two && A.r.kind == 'doll') { const H = A.r.arms[0]; H.userData.hand.quaternion.copy(H.quaternion).invert(); }
    }
    S.tick(t); ticks.forEach(f => f(t));
  }
  const yawOf = (A, t) => { const m = A.where(t).mv; return m && m.done === undefined && m.s.D > .05 ? Math.atan2(m.s.b.x - m.s.a.x, m.s.b.z - m.s.a.z) : faceAt(A, A.F[cur(A.F, t)].v, t, place[A.a.who](t)); };
  // ---- máy quay
  function camera(i, t) {
    const s = tl.shots[i], c = scene.shots[i].camera ?? {}, u = clamp((t - s.t0) / (s.t1 - s.t0), 0, 1), e = sm(u) * .6 + u * .4, size = c.size ?? 'medium', Z = SIZES[size], move = c.move ?? 'push', tight = ['medium', 'close', 'extreme'].includes(size), follow = move == 'follow';
    let on = c.on ?? 'all'; if (on == 'all') on = list.length ? list.map(a => a.who) : ['_']; on = [on].flat();
    const T = follow ? [t] : [s.t0 + .1, (s.t0 + s.t1) / 2, s.t1], B = { x0: 1e9, x1: -1e9, z: 0, y: 0, H: 0, n: 0, zn: -1e9 }; for (const w of on) for (const q of T) { let p = Array.isArray(w) ? { x: w[0], z: w[1], y: 0, H: 1.4, W: 1 } : place[w]?.(q) ?? { x: 0, z: 0, y: 0, H: 2, W: 1 }; const A = acts[w]; if (A?.r.kind == 'doll' && ['lie', 'lie-sleep', 'fall'].includes(A.K[cur(A.K, q)].do)) { const a = yawOf(A, q), d = (tight ? 1.4 : .9) * A.h; p = { ...p, x: p.x - Math.sin(a) * d, z: p.z - Math.cos(a) * d, y: p.y - .55 * A.h, H: 1.6 * A.h, W: 1.1 * A.h }; } else if (A?.r.fwd && tight) { const a = yawOf(A, q), h = Math.min(A.H, 1.3 * A.h); p = { ...p, x: p.x + Math.sin(a) * A.r.fwd * A.h, z: p.z + Math.cos(a) * A.r.fwd * A.h, y: p.y + A.H - h, H: h, W: .6 }; } else if (A?.r.kind == 'beast' && tight) p = { ...p, y: p.y - p.H * .3 }; B.x0 = Math.min(B.x0, p.x - p.W * .28); B.x1 = Math.max(B.x1, p.x + p.W * .28); B.z += p.z; B.zn = Math.max(B.zn, p.z); B.y += p.y; B.H = Math.max(B.H, p.H + p.y - Math.min(0, 0)); B.n++; }
    B.z = B.z / B.n * .5 + B.zn * .5; B.y /= B.n; const top = B.H, base = B.y, H = Math.max(.7, top - base), hs = H / 2, multi = B.x1 - B.x0 > 1;
    const fov = c.fov ?? (size == 'epic' || size == 'wide' ? 40 : size == 'extreme' || size == 'close' ? 26 : 32), tan = Math.tan(fov * DEG / 2), hv = Z[0] * (size == 'epic' || size == 'wide' ? Math.max(.85, hs) : hs), wv = B.x1 - B.x0 + Z[1] * Math.max(.6, hs), port = aspect < 1;
    let D = Math.max(hv / 2 / tan * (port ? 1.05 : .9), wv / 2 / (tan * aspect)); D *= c.dist ?? 1;
    const k = move == 'push' ? 1.1 - e * .2 : move == 'pull' ? .9 + e * .24 : 1, zoom = move == 'zoom-in' ? 1 - e * .3 : 1; D *= k;
    let az = (c.side ?? [8, -10, 14, -6][(i + (scene.seed ?? 0)) % 4]) * DEG + (c.side === undefined && on.length == 1 && acts[on[0]] && tight ? clamp(yawOf(acts[on[0]], s.t0 + .6) * .6, -.6, .6) : 0), el = (ANGLES[c.angle ?? 'eye'] + (c.tilt ?? 0)) * DEG; if (move == 'orbit-left') az += (.5 - e) * -26 * DEG; if (move == 'orbit-right') az += (.5 - e) * 26 * DEG; if (move == 'rise') el += (e - .35) * 20 * DEG; if (move == 'fall') el += (.6 - e) * 20 * DEG;
    let lx = (B.x0 + B.x1) / 2, ly = base + H * (hv / hs < 2.6 ? Z[2] : Z[2]), lz = B.z; if (port) ly -= hv * .055; if (c.angle == 'low') ly += hv * (hv > 4 ? .2 : .1); if (multi && size != 'extreme') ly = Math.min(ly, base + H * .62); lx += (c.shift?.[0] ?? 0); ly += (c.shift?.[1] ?? 0);
    if (c.angle == 'over' && c.over) { const o = place[c.over](t), d = clamp(Math.atan2(o.x - lx, o.z - lz), -52 * DEG, 52 * DEG), L = Math.hypot(o.x - lx, o.z - lz); az = d + (d > 0 ? -.17 : .17); D = Math.max(D, L + 1.7); }
    const pan = move == 'pan-left' ? (.5 - e) * .9 : move == 'pan-right' ? (e - .5) * .9 : 0, w = move == 'handheld' ? 3 : 1, sx = Math.sin(t * .7 + i) * .012 * w * D / 4 + (w > 1 ? Math.sin(t * 5.1) * .008 : 0), sy = Math.sin(t * .53 + i * 2) * .009 * w * D / 4 + (w > 1 ? Math.sin(t * 6.3) * .006 : 0);
    let x = lx + Math.sin(az) * Math.cos(el) * D + sx, y = ly + Math.sin(el) * D + sy, z = lz + Math.cos(az) * Math.cos(el) * D; const px = pan * D / 4; if (inside) x = clamp(x, -2.9, 2.9);
    y = Math.max(y, S.floor(x, z) + .3, scene.set == 'sea' ? .5 : -9); return { p: V(x + px * .35, y, z), l: V(lx + px, ly, lz), fov: fov * zoom, f: Math.hypot(x - lx, y - ly, z - Math.min(lz + .25, B.zn + .25)), roll: c.angle == 'dutch' ? 7 * DEG : 0, ap: c.blur ?? ({ epic: .35, wide: .6, full: .85, medium: 1.05, close: 1.2, extreme: 1.3 }[size]), D };
  }
  const shotAt = t => { let i = 0; while (tl.shots[i + 1] && tl.shots[i + 1].t0 <= t + 1e-4) i++; return i; };
  // kiểm tra máy quay: vật che mặt, chủ thể ra khỏi khung
  function check(i, cam) {
    const s = tl.shots[i], out = [], ray = new THREE.Raycaster(); for (const q of [.15, .85]) { const t = s.t0 + (s.t1 - s.t0) * q; perform(Math.floor(t * 12) / 12); const C = camera(i, t); cam.position.copy(C.p); cam.fov = C.fov; cam.lookAt(C.l); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); sc.updateMatrixWorld(true);
      let on = scene.shots[i].camera?.on ?? 'all'; if (on == 'all') on = list.map(a => a.who); for (const w of [on].flat()) { const A = acts[w]; if (!A) continue; const h = new THREE.Vector3(); A.r.head.getWorldPosition(h); if (A.r.kind == 'doll') h.y += .4 * A.h * (Math.abs(A.r.root.rotation.x) > .5 ? 0 : 1); const n = h.clone().project(cam); if (Math.abs(n.x) > .93 || Math.abs(n.y) > .97) out.push(`${w} ra ngoài khung hình`);
        ray.set(C.p, h.clone().sub(C.p).normalize()); ray.far = C.p.distanceTo(h) - .75 * A.h; const obs = []; sc.traverse(m => { if (m.isMesh && m.visible && !m.isInstancedMesh && m.material.isMeshStandardMaterial) { let p = m, mine = false; while (p) { if (p === A.r.root) mine = true; if (p.visible === false) mine = true; p = p.parent; } if (!mine) obs.push(m); } }); if (ray.far > .1 && ray.intersectObjects(obs, false).length) out.push(`${w} bị che mặt`); } } return [...new Set(out)];
  }
  return { perform, camera, shotAt, check, cont: S.cont };
}
