// Vật liệu "len chọc": lõi gồ ghề + sợi len thật mọc trên bề mặt.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { THREE, mergeGeometries };
export const PI = Math.PI;

let seed = 7;
export const reseed = s => { seed = s; };
export const rnd = (a = 0, b = 1) => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return a + (b - a) * ((t ^ t >>> 14) >>> 0) / 4294967296; };
Math.random = () => rnd();               // mọi worker render ra cùng một hình
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const lumpN = p => Math.sin(p.x * 7.1 + p.y * 3.3) * Math.sin(p.y * 6.3 + p.z * 4.7) * .6 + Math.sin(p.z * 13.1 + p.x * 11.7) * Math.sin(p.y * 14.9) * .4;

// ---------- texture sợi ----------
function fiberTex(bump, soft) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.fillStyle = bump ? '#777' : '#d4d4d4'; g.fillRect(0, 0, 512, 512);
  reseed(11);
  for (let i = 0; i < 5200; i++) {
    const x = rnd(0, 512), y = rnd(0, 512), a = rnd(0, 6.28), l = rnd(12, 46), k = rnd(-.9, .9), v = rnd() < .5 ? soft ? rnd(165, 200) : rnd(110, 175) : rnd(215, 255);
    g.strokeStyle = `rgba(${v},${v},${v},${(bump ? .5 : .22) * (soft ? .5 : 1)})`; g.lineWidth = rnd(.7, soft ? 1.3 : 1.9);
    for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) {
      if (x + ox < -50 || x + ox > 562 || y + oy < -50 || y + oy > 562) continue;
      g.beginPath(); g.moveTo(x + ox, y + oy);
      g.quadraticCurveTo(x + ox + Math.cos(a) * l * .5, y + oy + Math.sin(a) * l * .5, x + ox + Math.cos(a + k) * l, y + oy + Math.sin(a + k) * l); g.stroke();
    }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  if (!bump) t.colorSpace = THREE.SRGBColorSpace; return t;
}
export const texA = fiberTex(false), texB = fiberTex(true), sofA = fiberTex(false, 1), sofB = fiberTex(true, 1);   // sof*: da mặt mịn
export const uRim = { value: new THREE.Color(.5, .6, .9) }, uH = { value: 1920 };   // uH: chiều cao khung hình (điểm ảnh)
const cache = {};
function rimmed(m, fz) {
  m.onBeforeCompile = s => {
    s.uniforms.uRim = uRim; s.uniforms.uH = uH;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uRim;')
      .replace('#include <opaque_fragment>', `float rf=pow(1.-saturate(dot(normalize(vViewPosition),normal)),2.6);
       outgoingLight+=(diffuseColor.rgb*.8+.06)*rf*uRim;
       if(!(dot(outgoingLight,vec3(1.))<24.)) outgoingLight=diffuseColor.rgb*.4;   // điểm cháy vô hạn / NaN: chặn ngay ở đây, để lọt thì xóa phông thổi thành cụm đốm trắng\n#include <opaque_fragment>`);
    if (!fz) return;
    // Sợi len luôn quay mặt về máy quay và không bao giờ mảnh hơn ~1.5 điểm ảnh: sợi ở xa thì to ra nhưng nhạt đi (vFade), nên không nhấp nháy thành nhiễu
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 dir; attribute vec2 hw; uniform float uH; varying float vFade;')
      .replace('#include <project_vertex>', `vec4 mvPosition=modelViewMatrix*vec4(transformed,1.); vec3 wd=normalize(mat3(modelViewMatrix)*dir);
       vec3 sd=cross(wd,normalize(mvPosition.xyz)); sd/=max(length(sd),.15); float sc=length(modelViewMatrix[0].xyz),px=-2.*mvPosition.z/(projectionMatrix[1][1]*uH),w0=max(abs(hw.x)*sc,1e-6),w1=max(w0,px*.75);
       vFade=w0/w1; vColor.rgb*=mix(.9,hw.y,vFade); vFade*=mix(1.,.3,smoothstep(.25,.75,abs(dot(normalize(mat3(modelViewMatrix)*normal),normalize(mvPosition.xyz)))));   // mặt trước chỉ lờ mờ, viền dáng mới bông
       mvPosition.xyz+=sd*w1*sign(hw.x); gl_Position=projectionMatrix*mvPosition;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFade;').replace('*rf*uRim;', '*rf*uRim*.35; diffuseColor.a=min(.8,vFade);')
      .replace('#include <normal_fragment_begin>', 'float faceDirection=1.; vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;');
  }; m.customProgramCacheKey = () => 'felt' + !!fz; return m;
}
export function mat(color, o = {}) {
  const k = color + JSON.stringify(o);
  return cache[k] ??= rimmed(new THREE.MeshStandardMaterial({ color, map: o.soft ? sofA : texA, bumpMap: o.soft ? sofB : texB, bumpScale: (o.bump ?? 1.7) * .65, roughness: 1, side: o.side ?? THREE.FrontSide, vertexColors: !!o.vc }));
}
const fuzzMat = rimmed(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, alphaToCoverage: true }), true);

function fuzz(mesh, color, n, len, wid, vc) {
  const S = new MeshSurfaceSampler(mesh).build(), p = V(), nn = V(), cc = new THREE.Color(), base = new THREE.Color(color);
  const pos = [], nor = [], col = [], dir = [], hw = [], idx = [], t = V(), b = V(), d = V(), q = V();
  for (let i = 0; i < n; i++) {
    S.sample(p, nn, cc); nn.normalize();
    // len chải: các sợi gần nhau ngả cùng một hướng (trường hướng mượt + lệch chút ít), không đâm loạn như vết xước
    t.set(Math.sin(p.y * 5.1 + p.z * 3.7) + rnd(-.55, .55), -1.1 + rnd(-.55, .55), Math.sin(p.x * 4.3 - p.y * 2.9) + rnd(-.55, .55)); t.addScaledVector(nn, -t.dot(nn)); if (t.lengthSq() < 1e-4) t.set(nn.y, -nn.x, .01); t.normalize(); b.crossVectors(nn, t);
    const L = len * rnd(.55, 1.15), lean = rnd(.8, 2), w = wid * rnd(.8, 1.3), v = rnd(.84, .97), o = pos.length / 3;
    const c = vc ? cc : base;
    const cu = rnd(-.9, .9), LL = L;
    for (let k = 0; k < 4; k++) {
      const u = k / 3; q.copy(p).addScaledVector(nn, LL * (u * .95 - .42 * u * u)).addScaledVector(t, LL * lean * (u * .35 + u * u * .4)).addScaledVector(b, LL * cu * u * u * .8);
      for (const s of k == 3 ? [0] : [-1, 1]) {
        pos.push(q.x, q.y, q.z); nor.push(nn.x, nn.y, nn.z); col.push(c.r, c.g, c.b); hw.push(s ? w * s * (1 - u * .55) : 1e-7, v * (.86 + .2 * u));
        dir.push(nn.x * (.95 - .84 * u) + t.x * lean * (.35 + .8 * u) + b.x * cu * 1.6 * u, nn.y * (.95 - .84 * u) + t.y * lean * (.35 + .8 * u) + b.y * cu * 1.6 * u, nn.z * (.95 - .84 * u) + t.z * lean * (.35 + .8 * u) + b.z * cu * 1.6 * u);
      }
    }
    idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4, o + 3, o + 5, o + 4, o + 4, o + 5, o + 6);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  g.setAttribute('dir', new THREE.Float32BufferAttribute(dir, 3)); g.setAttribute('hw', new THREE.Float32BufferAttribute(hw, 2));
  const m = new THREE.Mesh(g, fuzzMat); m.receiveShadow = true; return m;
}
export function felt(geo, color, o = {}) {
  const lump = o.lump ?? .012, P = geo.attributes.position, N = geo.attributes.normal, v = V(), n = V();
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i); n.fromBufferAttribute(N, i); const k = lumpN(v.clone().multiplyScalar(o.lf ?? 1.3)) * lump;
    P.setXYZ(i, v.x + n.x * k, v.y + n.y * k, v.z + n.z * k);
  }
  geo.computeBoundingBox(); const s = geo.boundingBox.getSize(V()), r = o.rep ?? [Math.max(s.x, s.z) * 3.2, s.y * 1.4];
  const U = geo.attributes.uv; if (U) for (let i = 0; i < U.count; i++) U.setXY(i, U.getX(i) * r[0], U.getY(i) * r[1]);
  const m = new THREE.Mesh(geo, mat(color, { side: o.side, vc: o.vc, bump: o.bump, soft: o.soft })); m.castShadow = m.receiveShadow = true;
  if (o.fuzz !== 0 && !o.soft) m.add(fuzz(m, color, (o.fuzz ?? 1500) * 3.3, (o.len ?? .035) * .55, (o.wid ?? .0022) * .7, o.vc));   // da mặt (soft) không mọc sợi: lông ngắn 1-2 điểm ảnh chỉ thành hạt lấm tấm, vân len là đủ
  return m;
}
export const at = (m, x, y, z, rx = 0, ry = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); return m; };
export const G = (...c) => { const g = new THREE.Group(); c.forEach(x => x && g.add(x)); return g; };
export const ball = (r, c, o = {}) => felt(new THREE.SphereGeometry(r, 36, 26).scale(...(o.s ?? [1, 1, 1])), c, o);
export const box = (w, h, d, c, o = {}) => felt(new RoundedBoxGeometry(w, h, d, 4, Math.min(w, h, d) * (o.r ?? .25)), c, { rep: [Math.max(w, d) * .9, h * .9], ...o });
const prof = pts => { const q = new THREE.SplineCurve(pts.map(p => new THREE.Vector2(...p))).getPoints(26); q.forEach(v => { v.x = Math.max(0, v.x); }); return pts[0][1] > pts[pts.length - 1][1] ? q.reverse() : q; };   // luôn đi từ dưới lên để mặt ngoài quay ra
export const lathe = (pts, c, o = {}) => { const g = new THREE.LatheGeometry(prof(pts), o.bend ? 66 : 44, o.ps ?? 0, o.pl ?? 6.2832); if (o.bend) { o.bend(g); g.computeVertexNormals(); } return felt(g, c, o); };
export const cap = (r, l, c, o = {}) => felt(new THREE.CapsuleGeometry(r, l, 8, 22, 6), c, { rep: [r * 7, (l + 2 * r) * 2.2], ...o });
export const tube = (pts, r, c, o = {}) => felt(mergeGeometries([new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), 28, r, 9), ...[pts[0], pts[pts.length - 1]].map(p => new THREE.SphereGeometry(r, 9, 7).translate(...p))]), c, { lump: 0, rep: [pts.length * 1.2, .5], fuzz: 200, ...o });
// cụm xoăn: nhiều viên len nhỏ gộp lại
export function curls(list, c, o = {}) {
  return felt(mergeGeometries(list.map(([x, y, z, r]) => new THREE.SphereGeometry(r, 12, 9).rotateX(rnd(0, 6)).rotateY(rnd(0, 6)).scale(1, rnd(.8, 1.1), 1).translate(x, y, z))), c, { rep: [1.1, .7], fuzz: 3000, len: .04, lump: .01, ...o });
}
// lọn len xoắn: mỗi viên là một cuộn sợi nhỏ, bên dưới có lớp lót tối
export function coils(list, c, o = {}) {
  const L = [], n = V(), T = V(), B = V(), ce = o.c ?? [0, 0, 0];
  for (const [x, y, z, r] of list) {
    n.set(x - ce[0], y - ce[1], z - ce[2]).normalize(); T.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).cross(n).normalize(); B.crossVectors(n, T);
    const pts = [], turns = rnd(1.7, 2.4), a0 = rnd(0, 6.28), R = r * rnd(.66, .86), h = r * rnd(.35, .7);
    for (let i = 0; i <= 13; i++) { const u = i / 13, a = a0 + u * turns * 6.2832, q = R * (1 - u * .62); pts.push(V(x, y, z).addScaledVector(T, Math.cos(a) * q).addScaledVector(B, Math.sin(a) * q).addScaledVector(n, u * h)); }
    const tr = r * (o.th ?? .25); L.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, tr, 6)); for (const e of [pts[0], pts[13]]) L.push(new THREE.SphereGeometry(tr * 1.02, 6, 5).translate(e.x, e.y, e.z));
  }
  const d = new THREE.Color(c).multiplyScalar(.6).getStyle(), g = G(felt(mergeGeometries(L), c, { rep: [2.2, .35], lump: 0, fuzz: 4200, len: .034, bump: 1.4, ...o }));
  g.add(felt(mergeGeometries(list.map(([x, y, z, r]) => new THREE.SphereGeometry(r * 1.05, 9, 7).translate(x - (x - ce[0]) * .05, y - (y - ce[1]) * .05, z - (z - ce[2]) * .05))), d, { fuzz: 0, rep: [1, .7] })); return g;
}
// đường thêu ziczac
export function stitch(r, y, c, n = 30) { const L = []; for (let i = 0; i < n; i++) { const a = i / n * 6.2832; L.push(new THREE.CapsuleGeometry(.0085, .06, 3, 6).rotateZ(i % 2 ? .75 : -.75).translate(0, y, r).rotateY(a)); } return felt(mergeGeometries(L), c, { fuzz: 200, len: .012, lump: 0, rep: [.3, .3] }); }
export const shiny = new THREE.MeshStandardMaterial({ color: '#0b0705', roughness: .12 });
export const glowMat = (c, i = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i) });
let gtx;
export function glow(c, size, op = 1) {
  if (!gtx) { const n = 256, d = new Float32Array(n * n * 4); for (let i = 0; i < n * n; i++) { const x = (i % n + .5) / n * 2 - 1, y = ((i / n | 0) + .5) / n * 2 - 1, r = Math.min(1, Math.hypot(x, y)), v = Math.pow(1 - r, 2.6) * .55 + Math.exp(-r * r * 60) * .5 * (1 - r); d.set([v, v, v, 1], i * 4); } gtx = new THREE.DataTexture(d, n, n, THREE.RGBAFormat, THREE.FloatType); gtx.minFilter = gtx.magFilter = THREE.LinearFilter; gtx.needsUpdate = true; }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: gtx, fog: false, color: c, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: op })); s.scale.setScalar(size); return s;
}

// gán màu cho từng đỉnh (để gộp nhiều mảnh khác màu vào một lưới)
export function vcol(g, c) { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }
export const cone = (r, h, c, o = {}) => felt(new THREE.ConeGeometry(r, h, 28, 6), c, { rep: [r * 5, h * 1.6], ...o });
export const ring = (R, r, c, o = {}) => felt(new THREE.TorusGeometry(R, r, 10, 40), c, { rep: [R * 14, .5], fuzz: 500, ...o });
