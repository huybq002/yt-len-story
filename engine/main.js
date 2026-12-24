import { THREE, reseed } from './felt.js';
import * as post from './post.js';
import { build, SIZES, ANGLES, MOVES } from './stage.js';
import { SETS, TIMES, WEATHER } from './sets.js'; import { PROPS } from './props.js'; import { ACTIONS } from './actions.js'; import { ACTOR_TYPES } from './cast.js';
let W, H, sc, cam, st, last;
window.setup = (w, h) => { W = w; H = h; post.setup(w, h); cam = new THREE.PerspectiveCamera(35, w / h, .1, 200); };
window.load = (film, id, tl) => {
  sc?.traverse(o => { if (o.isMesh || o.isInstancedMesh) o.geometry.dispose(); o.shadow?.map?.dispose(); }); sc = new THREE.Scene(); post.newScene(); last = null;
  const s = film.scenes.find(s => s.id == id); st = build(sc, film, s, tl, W / H);
};
window.frame = t => {
  const q = t; if (q !== last) { st.perform(q); last = q; }   // nhân vật đổi dáng ở MỌI khung: chốt 12 dáng/giây trong khi máy trượt đều thì hình giật
  const c = st.camera(st.shotAt(t), t); st.cont(t, c.p);
  cam.position.copy(c.p); cam.fov = c.fov; cam.up.set(Math.sin(c.roll), Math.cos(c.roll), 0); cam.lookAt(c.l); cam.updateProjectionMatrix(); return post.draw(sc, cam, t, q, c.f, c.ap);
};
window.check = i => { const r = st.check(i, cam); last = null; return r; };
window.smooth = fps => { const r = st.smooth(fps); last = null; return r; };
window.catalog = { sets: Object.keys(SETS), times: Object.keys(TIMES), weather: Object.keys(WEATHER), props: Object.keys(PROPS), actions: Object.keys(ACTIONS), actors: [...new Set(ACTOR_TYPES)], sizes: Object.keys(SIZES), angles: Object.keys(ANGLES), moves: MOVES };
window.ready = true;
