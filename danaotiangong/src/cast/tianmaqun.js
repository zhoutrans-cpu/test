// 天马群：几百到上千匹沿导演给的路径奔涌，近看是马，远看是一条光的河。
// 全在显卡上算：奔跑动作烘成骨骼矩阵贴图，路径烘成一张小贴图；每匹马只记“落后多少米、偏左右多少、高低多少”，身子随路径弯，光尾就顺着走过的路拖出去。每帧只改几个 uniform。
import * as THREE from 'three';
import { defineFx } from '../engine/registry.js';
import { decodeMesh } from '../lib/meshbin.js';
import { fx } from '../engine/mat.js';
import { Q, U } from '../engine/globals.js';
import { hash } from '../lib/util.js';
import bytes from '../assets/mesh/tianma_lo.bin';
import { Quad } from './quad.js';
import { lite } from '../engine/passes.js';
import { ICE_BODY } from './_ice.js';

const PN = 192, MAX = 1400, FR = 20;
const COMMON = /* glsl */`
uniform highp sampler2D uPath; uniform vec4 uRun; uniform vec4 uSp; attribute vec4 iS;
/* uRun: x 队首走过的米数 y 路径长 z 整群拉开多长 w 马的大小；uSp: x 左右散开 y 上下散开 z 尾长 w 起伏 */
vec3 pathAt(float s){ float f=s/uRun.y*${PN - 1}.; float a=clamp(floor(f),0.,${PN - 2}.); vec3 p=texelFetch(uPath,ivec2(int(a),0),0).xyz, q=texelFetch(uPath,ivec2(int(a)+1,0),0).xyz; return p+(q-p)*(f-a); }
float slot(){ return uRun.x-iS.x*uRun.z; }
void frameAt(float s, out vec3 o, out vec3 T, out vec3 X, out vec3 Y){ o=pathAt(s); vec3 b=pathAt(s+1.2), a=pathAt(s-1.2); T=normalize(b-a+vec3(0.,0.,1e-5)); X=cross(vec3(0.,1.,0.),T); X/=max(length(X),1e-3); Y=cross(T,X); }
vec2 drift(float s){ return vec2(iS.y+.16*sin(s*.05+iS.w*40.)+.05*sin(s*.17+iS.w*90.), iS.z+uSp.w*.25*sin(s*.06+iS.w*70.)); }
`;
defineFx('tianmaqun', (stage) => {
  const d = decodeMesh(bytes), w = new Quad(stage, { joints: d.joints, height: 2.35, geos: {}, breath: 0 }), nb = w.n, LL = w.LL, STR = 5.2 * LL;
  // 奔跑一个周期 → 贴图：每根骨 3 个像素
  const data = new Float32Array(FR * nb * 12), t0 = U.uTime.value; U.uTime.value = 0; for (let f = 0; f < FR; f++) { w.reset(); w.alive(0); w.gallop(0, { phase: f / FR }); w.commit(); const e = new THREE.Matrix4(); for (let i = 0; i < nb; i++) { e.fromArray(w.bm, i * 16).premultiply(w.root.matrix); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) data[(f * nb + i) * 12 + r * 4 + c] = e.elements[c * 4 + r]; } } U.uTime.value = t0;
  const bones = new THREE.DataTexture(data, nb * 3, FR, THREE.RGBAFormat, THREE.FloatType); bones.needsUpdate = true; w.tex.dispose();
  const pd = new Float32Array(PN * 4), ptex = new THREE.DataTexture(pd, PN, 1, THREE.RGBAFormat, THREE.FloatType);
  const S = new Float32Array(MAX * 4); for (let i = 0; i < MAX; i++) { const a = hash(i + 0.7) * 2 - 1; S.set([Math.pow(hash(i * 1.7 + 0.1), 0.85), Math.sign(a) * Math.pow(Math.abs(a), 0.8), hash(i * 2.3 + 3) * 2 - 1, hash(i * 5.1 + 0.9)], i * 4); } const iS = new THREE.InstancedBufferAttribute(S, 4);
  const u = { uPath: { value: ptex }, uBones: { value: bones }, uRun: { value: new THREE.Vector4(0, 10, 40, 1) }, uSp: { value: new THREE.Vector4(5, 0, 6, 0) }, uG: { value: 1 }, uW: { value: 1 }, uFade: { value: new THREE.Vector2(0, 0) } };
  // 马身
  const g = new THREE.InstancedBufferGeometry(); g.setIndex(d.geos.body.index); for (const k of ['position', 'normal', 'bake']) g.setAttribute(k, d.geos.body.attributes[k]); g.setAttribute('bi', d.geos.body.attributes.skinIndex); g.setAttribute('bw', d.geos.body.attributes.skinWeight); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); g.setAttribute('iS', iS);
  const horse = new THREE.Mesh(g, fx({ add: false, transparent: true, depthWrite: true, bake: true, uniforms: u, vdecl: COMMON + /* glsl */`uniform highp sampler2D uBones; attribute vec4 bi, bw; varying vec3 vVL;
mat4 bM(int b, int row){ int x=b*3; return transpose(mat4(texelFetch(uBones,ivec2(x,row),0),texelFetch(uBones,ivec2(x+1,row),0),texelFetch(uBones,ivec2(x+2,row),0),vec4(0.,0.,0.,1.))); }`,
    vs: `float sl=slot(), sz=uRun.w*(.9+.2*iS.w), ph=fract((uRun.x*(.94+.12*fract(iS.w*7.)))/(${STR.toFixed(3)}*uRun.w)+iS.w*13.)*${FR}.; int f0=int(min(floor(ph),${FR - 1}.)); mat4 B=bM(int(bi.x),f0)*bw.x+bM(int(bi.y),f0)*bw.y+bM(int(bi.z),f0)*bw.z+bM(int(bi.w),f0)*bw.w;
      p=(B*vec4(p,1.)).xyz*sz; n=mat3(B)*n; vec3 o,T,X,Y; frameAt(sl+p.z,o,T,X,Y); vec2 dr=drift(sl)*uSp.xy; p=o+X*(dr.x+p.x)+Y*(dr.y+p.y); n=normalize(X*n.x+Y*n.y+T*n.z+1e-5); { vec3 v0=normalize(cameraPosition-p); vVL=vec3(dot(v0,X),dot(v0,Y),dot(v0,T)); } vId=iS.w;`,
    decl: 'varying vec3 vVL; uniform float uG;' + ICE_BODY, fs: `float nv=clamp(dot(normalize(vNW),vView),0.,1.); vec4 ib=iceBody(vPos,vVL,nv,vId,vBake.x,smoothstep(60.,14.,distance(cameraPosition,vWPos))); float sp=pow(max(dot(reflect(-vView,normalize(vNW)),normalize(vec3(.35,.85,.4))),0.),28.); col=(ib.rgb+vec3(.8,.93,1.)*sp*1.3)*uG; a=clamp(ib.a+sp,0.,1.);` }));
  // 光鬃光尾：每匹 7 条带子沿走过的路拖出去
  const RB = 7, ribbon = (SEG) => { const tg = new THREE.InstancedBufferGeometry(), tp = [], ti = []; for (let r = 0; r < RB; r++) for (let s = 0; s <= SEG; s++) for (let e = 0; e < 2; e++) { tp.push(e * 2 - 1, s / SEG, r); const v = tp.length / 3 - 1; if (s < SEG && !e) ti.push(v, v + 1, v + 2, v + 1, v + 3, v + 2); }
  tg.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3)); tg.setAttribute('normal', new THREE.Float32BufferAttribute(tp.map(() => 1), 3)); tg.setAttribute('uv', new THREE.Float32BufferAttribute(tp.flatMap((_, i) => (i % 3 === 0 ? [tp[i], tp[i + 1]] : [])), 2)); tg.setIndex(ti); tg.setAttribute('iS', iS); return tg; }, tg = ribbon(18); tg.userData.mirror = ribbon(6); g.userData.mirror = lite(g, 0.4); // 倒影里的马与光尾用更省的网格
  const trail = new THREE.Mesh(tg, fx({ add: true, side: THREE.DoubleSide, uniforms: u, vdecl: COMMON + `uniform float uW; varying float vR;
vec3 tr(float sl, float s, float r, float sz){ float mane=step(4.5,r); float L=mix(uSp.z*(.7+.6*fract(iS.w*31.+r*.37)),1.5*sz,mane); float back=mix(-.78,.62-(r-5.)*.42,mane)*sz-s*L; vec3 o,T,X,Y; frameAt(sl+back,o,T,X,Y); vec2 dr=drift(sl)*uSp.xy; float a=r*2.4+iS.w*30., gp=sin(uRun.x/uRun.w*1.3+iS.w*80.)*.12*sz; float wv=s*(.25+.05*L)*mix(1.,.35,mane); vec2 h=vec2(cos(a),sin(a))*(.05*sz+wv*.6)+vec2(sin(s*7.-uTime*6.+a),cos(s*6.-uTime*5.+a*1.7))*wv*.45; h.y+=mix(1.42,1.85-(r-5.)*.18,mane)*sz+gp*(1.-s); return o+X*(dr.x+h.x)+Y*(dr.y+h.y); }`,
    vs: `float sl=slot(), sz=uRun.w*(.9+.2*iS.w), s=uv.y, r=position.z; vR=r; p=tr(sl,s,r,sz); vec3 q1=tr(sl,min(s+.03,1.),r,sz), q0=tr(sl,max(s-.03,0.),r,sz), T2=normalize(q1-q0+1e-5), V2=cameraPosition-p; float dl=length(V2); vec3 S2=cross(T2,V2/max(dl,1e-3)); S2/=max(length(S2),.2); float wd=uW*sz*mix(.13,.09,step(4.5,r))*(.4+.6*smoothstep(0.,.15,s))*pow(max(1.-s,0.),.4); wd=max(wd,dl*.0012); p+=S2*uv.x*wd; vId=iS.w;`,
    decl: 'uniform float uG; varying float vR;', fs: `float x=abs(vUv.x), s=vUv.y; float st=vnoise2(vec2(vUv.x*2.5+vR*9.+vId*30.,s*5.-uTime*2.)); a=(1.-smoothstep(.1,1.,x))*pow(max(1.-s,0.),1.6)*(.4+.8*st); col=mix(vec3(.1,.34,1.),vec3(.7,.9,1.),pow(max(1.-x,0.),2.)*(1.-s*.75))*uG*mix(.42,.95,step(4.5,vR));` })); trail.renderOrder = 4;
  for (const m of [horse, trail]) { m.frustumCulled = false; m.castShadow = false; } const root = new THREE.Group(); root.add(horse, trail); let key = '';
  const setPath = (P) => { const pts = typeof P === 'function' ? Array.from({ length: 33 }, (_, i) => P(i / 32)) : P, k = pts.map((p) => (p.isVector3 ? `${p.x.toFixed(2)},${p.y.toFixed(2)},${p.z.toFixed(2)}` : p.join())).join(';'); if (k === key) return; key = k; const c = new THREE.CatmullRomCurve3(pts.map((p) => (p.isVector3 ? p.clone() : new THREE.Vector3(...p))), false, 'centripetal'); c.arcLengthDivisions = 300; u.uRun.value.y = Math.max(0.1, c.getLength()); for (let i = 0; i < PN; i++) { const p = c.getPointAt(i / (PN - 1)); pd.set([p.x, p.y, p.z, 1], i * 4); } ptex.needsUpdate = true; };
  const DEF = { path: [[-40, 0, 0], [40, 0, 0]], n: 600, len: 60, spread: [5, 0], tail: 6, scale: 1, body: true, glow: 1, width: 1, wave: 0, dist: 0 };
  let o = { ...DEF };
  return { root, u, stride: STR, get length() { return u.uRun.value.y; }, reset() { o = { ...DEF }; },
    /**
     * { path:[世界点…] 或 u=>点, dist 队首沿路径走过的米数（可超过全长，两端按切线直着延伸）, 或 u 0..1（=dist/全长）, n 匹数, len 整群前后拉开多长(米), spread:[左右半宽, 上下半宽](米；贴地跑写 0),
     *   tail 光尾长(米), width 光尾粗细倍率, scale 马的大小, wave 上下起伏(米), body:false 只要光尾（远看的流星雨）, glow 亮度 }
     */
    set(p) { Object.assign(o, p); }, commit() {
      setPath(o.path); const r = u.uRun.value, n = Math.min(MAX, Math.max(1, Math.round(o.n * Q.crowd))); r.x = o.u !== undefined ? o.u * r.y : o.dist; r.z = o.len; r.w = o.scale; u.uSp.value.set(o.spread[0], o.spread[1], o.tail, o.wave); u.uG.value = o.glow; u.uW.value = o.width; g.instanceCount = n; tg.instanceCount = n; horse.visible = !!o.body;
    } };
});
