// Động tác: mỗi hàm chỉnh tư thế P theo thời gian t; k = độ mạnh 0..1 (vào/ra mượt).
export const pose = () => ({ arm: [[.05, .4, 0], [.05, .4, 0]], elbow: [0, 0], look: 0, nod: 0, headTilt: 0, lean: 0, twist: 0, tilt: 0, squash: 0, walk: 0, phase: 0, sit: 0, floor: 0, kneel: 0, lie: 0, eat: 0, air: 0, flap: 0, joy: 0, y: 0, roll: 0, close: 0, dx: 0, hug: 0 });
const L = (a, b, k) => a + (b - a) * k, s = Math.sin, abs = Math.abs;
const A = (P, i, x, z, k, y = 0) => { const a = P.arm[i]; a[0] = L(a[0], x, k); a[1] = L(a[1], z, k); a[2] = L(a[2], y, k); };
const both = (P, x, z, k) => { A(P, 0, x, z, k); A(P, 1, x, z, k); };
export const ACTIONS = {
  idle: () => {},
  cradle: (P, t, k) => { A(P, 0, 1.15, -.5, k); A(P, 1, .95, -.35, k); P.tilt += s(t * 1.5) * .045 * k; P.nod += .04 * k; P.headTilt += .1 * k; }, 'belly': (P, t, k) => { A(P, 0, .72, -.35, k); A(P, 1, .6, -.3, k); P.nod += .1 * k; P.tilt += s(t * 1.3) * .02 * k; },
  comfort: (P, t, k) => { A(P, 1, .9, .95, k); P.headTilt += .12 * k; P.lean += .06 * k; }, 'hand-heart': (P, t, k) => { A(P, 0, 1.0, -.62, k); P.nod += .12 * k; P.headTilt += .08 * k; }, refuse: (P, t, k) => { both(P, 1.25, .3 + s(t * 6) * .12, k); P.look += s(t * 6) * .3 * k; P.lean -= .06 * k; },
  shield: (P, t, k) => { A(P, 0, 2.15, -.25, k); A(P, 1, 1.0, .5, k); P.lean -= .2 * k; P.squash += .05 * k; P.headTilt -= .1 * k; }, bless: (P, t, k) => { both(P, .7 + s(t * 1.5) * .06, 1.35, k); P.y += s(t * 1.6) * .05 * k; P.flap = .15 * k; }, exhale: (P, t, k) => { const q = Math.max(0, s(Math.min(t * 1.6, 3.14))); P.squash += (.05 - q * .09) * k; P.nod += (.28 - q * .4) * k; both(P, .1, .15, k); },
  talk: (P, t, k) => { A(P, 0, .55 + s(t * 4.1) * .3, .45 + s(t * 2.7) * .15, k); A(P, 1, .45 + s(t * 3.3 + 1) * .28, .42, k); P.headTilt += s(t * 2.9) * .05 * k; P.nod += s(t * 5.2) * .035 * k; },
  wave: (P, t, k) => { A(P, 0, .2, 2.35 + s(t * 11) * .3, k); P.headTilt += .08 * k; },
  point: (P, t, k) => { A(P, 0, 1.5, .12, k); P.lean += .05 * k; }, 'point-up': (P, t, k) => { A(P, 0, 2.6, .25, k); P.nod -= .3 * k; },
  think: (P, t, k) => { A(P, 0, 1.95, -.42, k); A(P, 1, .9, -.5, k); P.headTilt += .13 * k; P.nod -= .08 * k; },
  pray: (P, t, k) => { both(P, 1.25, -.5, k); P.nod += .2 * k; }, bow: (P, t, k) => { P.lean += .5 * k; P.nod += .25 * k; both(P, .5, -.1, k); },
  hold: (P, t, k) => both(P, 1.12, -.12, k), carry: (P, t, k) => both(P, 1.0, -.3, k), give: (P, t, k) => { both(P, 1.45, -.02, k); P.lean += .12 * k; },
  cheer: (P, t, k) => { both(P, .2, 2.55 + s(t * 12) * .2, k); P.y += abs(s(t * 7)) * .16 * k; P.joy = k; P.nod -= .12 * k; },
  jump: (P, t, k) => { const q = abs(s(t * 5)); P.y += q * .42 * k; P.air = Math.max(P.air, q * k); P.squash += (1 - q) * .09 * k; both(P, .2, 1.5 * q + .5, k); P.joy = k; },
  dance: (P, t, k) => { both(P, .8 + s(t * 6) * .6, 1.1 + s(t * 6 + 1.5) * .5, k); P.tilt += s(t * 6) * .13 * k; P.twist += s(t * 3) * .4 * k; P.y += abs(s(t * 6)) * .08 * k; P.joy = k; },
  clap: (P, t, k) => { both(P, 1.35, -.33 + s(t * 14) * .2, k); P.joy = k; },
  cry: (P, t, k) => { both(P, 2.05, -.5 + s(t * 7) * .06, k); P.nod += .24 * k; P.y += s(t * 13) * .008 * k; P.close = Math.max(P.close, k); },
  sad: (P, t, k) => { P.nod += .32 * k; P.lean += .07 * k; both(P, .08, .1, k); }, shiver: (P, t, k) => { both(P, 1.05, -.45, k); P.dx += s(t * 38) * .013 * k; P.nod += .1 * k; P.squash += .02 * k; },
  nod: (P, t, k) => { P.nod += (.12 + s(t * 7) * .16) * k; }, shake: (P, t, k) => { P.look += s(t * 7.5) * .38 * k; },
  sit: (P, t, k) => { P.sit = Math.max(P.sit, k); P.floor += k; both(P, .55, .05, k * .8); }, kneel: (P, t, k) => { P.kneel += k; }, 'sit-chair': (P, t, k) => { P.sit = k; P.y += .12 * k; both(P, .55, .05, k * .8); },
  sleep: (P, t, k) => { P.close = Math.max(P.close, k); P.nod += (.3 + s(t * 1.6) * .04) * k; P.squash += s(t * 1.6) * .012 * k; P.lie = k; both(P, .1, .12, k); },
  lie: (P, t, k) => { P.roll = k; P.lie = k; both(P, .1, .12, k); }, 'lie-sleep': (P, t, k) => { P.roll = k; P.lie = k; P.close = Math.max(P.close, k); P.squash += s(t * 1.6) * .014 * k; both(P, .7, -.3, k); },
  'look-up': (P, t, k) => { P.nod -= .42 * k; }, 'look-down': (P, t, k) => { P.nod += .38 * k; }, 'look-around': (P, t, k) => { P.look += s(t * 1.9) * .75 * k; }, 'look-left': (P, t, k) => { P.look -= .7 * k; }, 'look-right': (P, t, k) => { P.look += .7 * k; },
  knock: (P, t, k) => { const q = Math.max(0, s(t * 9)) * (t % 1.9 < 1.05 ? 1 : 0); A(P, 0, 1.62 + q * .28, .08, k); P.lean += .05 * k; },
  eat: (P, t, k) => { const q = .5 + .5 * s(t * 4); A(P, 0, 1.3 + q * .7, -.35, k); A(P, 1, 1.1, -.3, k); P.nod += .1 * q * k; P.eat = k * (.75 + .25 * s(t * 6)); }, drink: (P, t, k) => { both(P, 1.95, -.3, k); P.nod -= .15 * k; P.eat = k; },
  surprised: (P, t, k) => { both(P, .75, 1.25, k); P.lean -= .13 * k; P.y += Math.exp(-(((t % 9) * 5 - 1) ** 2)) * .16 * k; P.nod -= .1 * k; }, scared: (P, t, k) => { both(P, 1.6, -.35, k); P.lean -= .14 * k; P.dx += s(t * 34) * .011 * k; P.squash += .04 * k; },
  angry: (P, t, k) => { both(P, -.15, .75, k); P.lean += .1 * k; P.dx += s(t * 26) * .006 * k; }, 'hands-hips': (P, t, k) => { both(P, -.1, .85, k); },
  shrug: (P, t, k) => { both(P, .75, .95, k); P.headTilt += .17 * k; P.squash -= .015 * k; }, stretch: (P, t, k) => { both(P, .1, 2.75, k); P.lean -= .1 * k; P.squash -= .035 * k; P.nod -= .15 * k; },
  hug: (P, t, k) => { both(P, .05, .4, k); P.hug = Math.max(P.hug, k); }, push: (P, t, k) => { both(P, 1.5, 0, k); P.lean += (.28 + s(t * 5) * .04) * k; }, pull: (P, t, k) => { both(P, 1.35, -.05, k); P.lean -= (.24 + s(t * 5) * .05) * k; },
  reach: (P, t, k) => { A(P, 0, 2.3, .15, k); P.nod -= .22 * k; }, pour: (P, t, k) => { A(P, 0, 1.85, .12, k); P.lean -= .04 * k; P.nod += .12 * k; P.elbow[0] = L(P.elbow[0], .15, k); }, saw: (P, t, k) => { const q = s(t * 8); A(P, 0, 1.05 + q * .28, .06, k); A(P, 1, .95, -.12, k); P.elbow[0] = L(P.elbow[0], .55 - q * .4, k); P.lean += .2 * k; P.nod += .16 * k; }, plane: (P, t, k) => { const q = s(t * 6); A(P, 0, 1.08 + q * .32, .0, k); A(P, 1, 1.02 + q * .3, -.2, k); P.elbow[0] = L(P.elbow[0], .5 - q * .4, k); P.lean += (.2 + q * .09) * k; P.nod += .16 * k; },
  hammer: (P, t, k) => { const q = Math.pow(Math.max(0, s(t * 7.5)), .6); A(P, 0, 1.05 + q * .8, .08, k); A(P, 1, .9, -.2, k); P.elbow[0] = L(P.elbow[0], .3 + q * .35, k); P.lean += (.18 - q * .06) * k; P.nod += .18 * k; }, wipe: (P, t, k) => { A(P, 0, 2.3, -.5 + s(t * 5) * .14, k); P.elbow[0] = L(P.elbow[0], .9, k); P.headTilt += .12 * k; P.nod += .08 * k; },
  scoop: (P, t, k) => { A(P, 0, .6, .12, k); A(P, 1, .45, -.1, k); P.lean += .55 * k; P.nod += .1 * k; }, untie: (P, t, k) => { P.kneel += k; A(P, 0, .72 + s(t * 6) * .07, -.22, k); A(P, 1, .72 - s(t * 6) * .07, -.22, k); P.lean += .12 * k; P.nod += .1 * k; },
  dig: (P, t, k) => { const q = s(t * 5); both(P, 1.0 + q * .5, -.1, k); P.lean += (.2 + q * .16) * k; }, chop: (P, t, k) => { const q = Math.pow(.5 + .5 * s(t * 5), 2); both(P, .8 + q * 1.9, -.12, k); P.lean += (.22 - q * .3) * k; }, stir: (P, t, k) => { A(P, 0, 1.1 + s(t * 4) * .14, -.15 + Math.cos(t * 4) * .2, k); P.nod += .22 * k; }, sweep: (P, t, k) => { both(P, .85 + s(t * 4) * .3, -.1 + s(t * 4) * .15, k); P.twist += s(t * 4) * .22 * k; },
  read: (P, t, k) => { both(P, 1.2, -.12, k); P.nod += .3 * k; P.look += s(t * 1.5) * .09 * k; }, play: (P, t, k) => { both(P, 1.75, -.32 + s(t * 8) * .05, k); P.tilt += s(t * 2.4) * .06 * k; }, sing: (P, t, k) => { both(P, .7, .75 + s(t * 2) * .15, k); P.nod -= .15 * k; P.tilt += s(t * 2.4) * .05 * k; },
  fly: (P, t, k) => { both(P, .3, 1.35 + s(t * 6) * .45, k); P.flap = k; P.y += s(t * 1.8) * .08 * k; P.air = Math.max(P.air, k); }, swim: (P, t, k) => { both(P, 1 + s(t * 4) * .8, .6 + Math.cos(t * 4) * .4, k); P.lean += .35 * k; P.y += s(t * 2) * .07 * k; P.walk = Math.max(P.walk, .7 * k); P.phase += t * .8; }, sneak: (P, t, k) => { both(P, 1.3, .15, k); P.lean += .2 * k; P.squash += .06 * k; }, hide: (P, t, k) => { both(P, 1.9, -.4, k); P.squash += .13 * k; P.y -= .1 * k; P.nod += .15 * k; }, fall: (P, t, k) => { P.roll = k; both(P, .3, 1.5, k); }, spin: (P, t, k) => { P.twist += t * 5 * (k > .5 ? 1 : 0); both(P, .2, 1.4, k); P.joy = k; },
};
// khuỷu tay gập theo động tác [phải, trái]: 0 = duỗi, 1 = gập hết
const ELBOW = { cradle: [.9, .8], pray: [1, 1], hold: [.75, .75], carry: [.85, .85], 'hand-heart': [.4, 0], think: [1, .8], talk: [.6, .45], clap: [.8, .8], eat: [.9, .7], drink: [.9, .9], read: [.75, .75], play: [.85, .85], hug: [0, 0], belly: [.8, .8], cry: [1, 1], shiver: [1, 1], scared: [.8, .8], hide: [.7, .7], stir: [.7, 0], comfort: [0, .3], sit: [.5, .5], 'hands-hips': [.9, .9], shrug: [.6, .6], bless: [.2, .2] };
for (const [n, e] of Object.entries(ELBOW)) { const f = ACTIONS[n]; ACTIONS[n] = (P, t, k) => { f(P, t, k); P.elbow = P.elbow.map((v, i) => L(v, e[i], k)); }; }
// tay cầm đồ thì giữ tư thế nền này
export const HOLD = { two: ACTIONS.hold, one: (P, t, k) => { A(P, 0, .85, .25, k); P.elbow[0] = L(P.elbow[0], .5, k); }, up: (P, t, k) => A(P, 0, 1.5, .4, k) };

// Hai búp bê đứng kề nhau; không kéo diễn viên ở xa tới gần hoặc chồng thân.
export function hugSpacing(a, b, min, weight) {
  const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
  if (!Number.isFinite(d) || d > min + .45 || weight <= 0) return null;
  const gap = Math.max(0, min - d) * Math.min(1, weight) / 2;
  return { x: (d > .001 ? dx / d : 1) * gap, z: (d > .001 ? dz / d : 0) * gap };
}
