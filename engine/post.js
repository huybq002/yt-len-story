// Hậu kỳ: bóng tiếp xúc (SSAO), quầng sáng, xóa phông kiểu mô hình thu nhỏ, màu phim.
import { THREE, uH } from './felt.js';
const vs = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
const sh = (fs, u) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
const U = v => ({ value: v });
const dn = sh(`varying vec2 v; uniform sampler2D t; uniform vec2 px; uniform float th; void main(){ vec3 c=vec3(0.); for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)c+=min(texture2D(t,v+vec2(i,j)*px*1.3).rgb,vec3(6.)); c/=9.; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(th,th+.8,l),1.); }`, { t: U(), px: U(), th: U(.75) });
const bl = sh(`varying vec2 v; uniform sampler2D t; uniform vec2 d; void main(){ vec3 c=vec3(0.); float s=0.; for(int i=-12;i<=12;i++){ float w=exp(-float(i*i)/50.); c+=texture2D(t,v+d*float(i)).rgb*w; s+=w; } gl_FragColor=vec4(c/s,1.); }`, { t: U(), d: U() });
// bóng tiếp xúc (SSAO)
const ao = sh(`varying vec2 v; uniform sampler2D dep; uniform vec2 px,pr; uniform float nr,fr;
 float dz(vec2 u){ float z=texture2D(dep,u).x*2.-1.; return 2.*nr*fr/(fr+nr-z*(fr-nr)); }
 vec3 P(vec2 u){ float z=dz(u); return vec3((u*2.-1.)*pr*z,-z); }
 float h(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
 void main(){ vec3 p=P(v); if(-p.z>30.){ gl_FragColor=vec4(1.); return; } vec2 e=px*3.;
  vec3 r=P(v+vec2(e.x,0.))-p,l=p-P(v-vec2(e.x,0.)),u=P(v+vec2(0.,e.y))-p,d=p-P(v-vec2(0.,e.y)); vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(u.z)<abs(d.z)?u:d));
  float o=0.,a0=h(gl_FragCoord.xy)*6.283; for(int i=0;i<16;i++){ float s=(float(i)+.5)/16.,a=float(i)*2.39996+a0; float R=mix(.04,.42,s*s); vec2 q=v+vec2(cos(a),sin(a))*R/(-p.z)/pr*.5; vec3 w=P(q)-p; float D=length(w); o+=max(0.,dot(n,w)/(D+.001)-.12)*smoothstep(.75,.1,D); }
  gl_FragColor=vec4(vec3(clamp(1.-o/16.*2.3,0.,1.)),1.); }`, { dep: U(), px: U(), pr: U(), nr: U(.1), fr: U(120) });
const cmp = sh(`varying vec2 v; uniform sampler2D t,a; uniform vec2 px; void main(){ float o=0.; for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++)o+=texture2D(a,v+vec2(i,j)*px*2.).r; o/=25.; vec3 c=texelFetch(t,ivec2(gl_FragCoord.xy),0).rgb; float l=dot(c,vec3(.33));   // đọc đúng một điểm ảnh, không pha điểm cháy bên cạnh
 if(!(l>=0.&&l<9.)){ vec3 s=vec3(0.); float n=0.; for(int i=0;i<16;i++){ float a=float(i)*.785,r=i<8?4.:9.; vec3 q=texture2D(t,v+vec2(cos(a),sin(a))*px*r).rgb; float m=dot(q,vec3(.33)); if(m>=0.&&m<9.){ s+=q; n+=1.; } } c=n>0.?s/n:vec3(0.); l=dot(c,vec3(.33)); }   // xóa điểm ảnh hỏng (NaN / cháy)
 o=mix(o,1.,smoothstep(.9,1.8,l)); gl_FragColor=vec4(c*mix(vec3(.30,.16,.17),vec3(1.),o),1.); }`, { t: U(), a: U(), px: U() });
// DOF kiểu mô hình thu nhỏ + bloom + màu phim + hạt + tối góc
const fin = sh(`varying vec2 v; uniform sampler2D t,dep,bm; uniform vec2 px; uniform float nr,fr,foc,ap,sd,k;
 float dz(vec2 u){ float z=texture2D(dep,u).x*2.-1.; return 2.*nr*fr/(fr+nr-z*(fr-nr)); }
 float coc(float z){ if(z>34.) return 1.2; return clamp((z-foc)/z*ap*26.-sign(z-foc)*.9,-11.,13.)*step(.9,abs((z-foc)/z*ap*26.)); }
 float h(vec2 p){ vec3 q=fract(vec3(p.xyx+sd*7.13)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
 vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
 void main(){ float z0=dz(v),c0=coc(z0); vec3 a=texture2D(t,v).rgb; float w=1.; float ro=h(gl_FragCoord.xy)*1.2;
  for(int i=0;i<40;i++){ float r=sqrt((float(i)+.5)/40.),an=float(i)*2.39996+ro; vec2 o=vec2(cos(an),sin(an))*r*13.*k; vec2 p=v+o*px; float cz=coc(dz(p)); float rr=r*13.; float e=cz>0.?min(abs(cz),max(abs(c0),0.)):abs(cz); float m=smoothstep(rr-1.,rr+1.,e); a+=min(texture2D(t,p).rgb,vec3(5.))*m; w+=m; }
  vec3 c=a/w+texture2D(bm,v).rgb*.55; vec2 q=v-.5; c*=1.-dot(q,q)*.95; c=aces(c*1.02); float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,1.0); c+=vec3(.012,.008,.02)*(1.-l); c=pow(c,vec3(1./2.2)); c+=(h(gl_FragCoord.xy+91.)-.5)*.014; gl_FragColor=vec4(c,1.); }`, { t: U(), dep: U(), bm: U(), px: U(), nr: U(.1), fr: U(120), foc: U(5), ap: U(1), sd: U(0), k: U(1) });

let W, H, R, rt, rc, aoT, q, qc, qs, blurA, blurB, last;
export const newScene = () => { last = -1; };
export function setup(w, h) {
  W = w; H = h; uH.value = h; R = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); R.setSize(W, H); document.body.appendChild(R.domElement);
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; R.toneMapping = THREE.NoToneMapping; R.outputColorSpace = THREE.LinearSRGBColorSpace;
  const o = { type: THREE.HalfFloatType }; rt = new THREE.WebGLRenderTarget(W, H, { ...o, samples: 4, depthTexture: new THREE.DepthTexture(W, H, THREE.UnsignedIntType) });
  rc = new THREE.WebGLRenderTarget(W, H, o); aoT = new THREE.WebGLRenderTarget(W >> 1, H >> 1, o); blurA = new THREE.WebGLRenderTarget(W >> 2, H >> 2, o); blurB = blurA.clone();
  qc = new THREE.OrthographicCamera(); qs = new THREE.Scene(); q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), fin); q.frustumCulled = false; qs.add(q);
}
const pass = (m, to) => { q.material = m; R.setRenderTarget(to); R.render(qs, qc); };
export function draw(sc, cam, t, tq, focus, ap = .9) {
  if (tq !== last) { R.shadowMap.needsUpdate = true; last = tq; }
  const px = new THREE.Vector2(1 / W, 1 / H), short = Math.min(W, H); R.setRenderTarget(rt); R.render(sc, cam);
  const A = ao.uniforms, ty = Math.tan(cam.fov * Math.PI / 360); A.dep.value = rt.depthTexture; A.px.value = px; A.pr.value = new THREE.Vector2(ty * W / H, ty); pass(ao, aoT);
  const C = cmp.uniforms; C.t.value = rt.texture; C.a.value = aoT.texture; C.px.value = px; pass(cmp, rc);
  dn.uniforms.t.value = rc.texture; dn.uniforms.px.value = px; pass(dn, blurA);
  for (const s of [1, 2]) { bl.uniforms.t.value = blurA.texture; bl.uniforms.d.value = new THREE.Vector2(s * 4 / W, 0); pass(bl, blurB); bl.uniforms.t.value = blurB.texture; bl.uniforms.d.value = new THREE.Vector2(0, s * 4 / H); pass(bl, blurA); }
  const f = fin.uniforms; f.t.value = rc.texture; f.dep.value = rt.depthTexture; f.bm.value = blurA.texture; f.px.value = px; f.foc.value = focus; f.ap.value = ap; f.sd.value = Math.floor(t * 15 + .01) * 1.7 % 97; f.k.value = short / 1080; pass(fin, null);
  return R.domElement.toDataURL('image/jpeg', .96);
}
