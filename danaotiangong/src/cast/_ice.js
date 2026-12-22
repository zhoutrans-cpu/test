// 天马系的光：冰蓝白的皮（iceMat）、发光绒毛（iceFur）、流动的光鬃与光尾（LightHair）。全系共用，颜色都走 uniform；一律冷色，不许有暖橙。
import * as THREE from 'three';
import { mat, fx } from '../engine/mat.js';
import { fur } from '../engine/fur.js';
import { U } from '../engine/globals.js';
import { hash, clamp } from '../lib/util.js';
import { INDEX } from '../lib/skeleton.js';

const C = (c) => ({ value: new THREE.Color(c) }), F = (x) => ({ value: x });
// 光从身体里透出来：正对镜头的厚处最亮，外缘再描一道菲涅尔；中间有缓缓流动的光脉
const INNER = /* glsl */`
uniform float uGlow; uniform vec3 uVein; uniform vec3 uIce, uDeep; uniform vec4 uCoreP;
vec3 inner(vec3 p, vec3 wp, vec3 n, float thick){
  vec3 V=normalize(cameraPosition-wp); float nv=clamp(dot(n,V),0.,1.); vec3 q=p*uVein.x; q.z+=uTime*.55; q.y-=uTime*.12;
  float a=vnoise(q); vec3 q2=vec3(p.xy*uVein.x*2.4,p.z*uVein.x*.7+uTime*.8)+a*1.3; float b=vnoise(q2)*.65+vnoise(q2*2.3+4.)*.35; float vein=smoothstep(.5,.78,b)*uVein.y;
  vec3 cd=(p-uCoreP.xyz)/uCoreP.w; float ck=mix(.16,2.3,exp(-dot(cd,cd))); float core=pow(max(nv,1e-3),1.5)*(.85+.18*a)*ck; vein*=ck; float fres=pow(max(1.-nv,0.),2.6);
  return uGlow*1.25*(uIce*(core*.62*thick+vein*thick)+mix(uDeep,uIce,.45)*fres*uVein.z+uDeep*.2); }
`;
/**
 * 冰身：马群共用的“冰里冻着星光”。p 静止姿态局部坐标，vl 片元→镜头的方向（马的局部坐标系），nv=dot(法线,视线)，id 每匹随机数，ao，k 细节量 0..1（远处收掉星点免得闪）。
 * 返回 rgb 自发光、a 不透明度：中间透、外缘亮；两层视差让光脉和星点沉在皮下面，不贴在皮上。
 */
export const ICE_BODY = /* glsl */`
float iceStar(vec3 q, float t){ vec3 c=floor(q), f=fract(q)-.5, h=h33(c); float d=length(f-(h-.5)*.62); return (smoothstep(.13,.0,d)+.35*smoothstep(.34,.0,d))*step(.70,h.x)*(.35+.65*sin(t*(1.5+3.*h.y)+h.z*40.)*sin(t*(1.5+3.*h.y)+h.z*40.)); }
vec4 iceBody(vec3 p, vec3 vl, float nv, float id, float ao, float k){
  vec3 q1=p-vl*.08, q2=p-vl*.20; float a1=vnoise(vec3(q1.xy*3.2,q1.z*1.7+uTime*.55)+id*17.), b1=vnoise(vec3(q2.xy*4.6,q2.z*2.1+uTime*1.1)+a1*2.4+id*9.), b2=vnoise(vec3(q1.xy*10.,q1.z*4.+uTime*1.6)+b1*2.);
  float vein=pow(max(1.-abs(b1*2.-1.),0.),7.)*smoothstep(.22,.62,a1)+.5*pow(max(1.-abs(b2*2.-1.),0.),9.)*smoothstep(.4,.7,a1); float st=(iceStar(q2*15.+id*31.,uTime)+iceStar(q1*24.+id*57.,uTime*1.3)*.7)*k;
  vec3 cd=(p-vec3(0.,1.22,.1))/.55; float core=exp(-dot(cd,cd)), fr=pow(max(1.-nv,0.),2.6), edge=pow(max(1.-nv,0.),7.); vec3 ice=vec3(.56,.84,1.), dp=vec3(.012,.060,.20);
  vec3 c=dp*(.5+1.1*a1)+vec3(.05,.30,.80)*smoothstep(.40,.85,a1)*.75+ice*vein*(.55+.9*core)+vec3(.86,.96,1.)*st*2.6+ice*core*.16*nv+vec3(.42,.76,1.)*fr*1.05+vec3(.85,.97,1.)*edge*1.6;
  return vec4(c*mix(.5,1.,ao), clamp(.46+.54*fr+.35*vein+st*.8+core*.14,0.,1.)); }
`;
/** 骨骼动画过的网格不知道自己局部坐标里的视线：拿屏幕导数把世界视线换回静止姿态坐标 */
const LOCAL_VIEW = /* glsl */`
vec3 localView(vec3 p, vec3 wp, vec3 n, vec3 v){ vec3 a=dFdx(wp), b=dFdy(wp), a1=dFdx(p), b1=dFdy(p), bc=cross(b,n), ca=cross(n,a), c1=cross(a1,b1); float det=dot(a,bc); if(abs(det)<1e-14) return v; c1/=max(length(c1),1e-9); return (a1*dot(bc,v)+b1*dot(ca,v))/det+c1*sign(det)*dot(n,v); }
`;
/** 冰蓝白的皮。color 皮色，ice 亮处，deep 深处；bare 裸皮（鼻唇耳内）。m1 毛区 m2 裸皮红润(这里是藕灰紫)；alpha<1 则半透明 */
export const iceMat = (o = {}) => mat({ // body: true 时用冰身（ICE_BODY：视差光脉 + 星点 + 亮边），与马群一模一样
  color: o.color ?? 0xa9cdf2, roughness: o.rough ?? 0.55, bake: true, sss: 0x4a86c8, rim: o.rim ?? 0.8, transparent: o.alpha !== undefined, depthWrite: o.depthWrite ?? true,
  uniforms: { uGlow: F(o.glow ?? 0.6), uVein: { value: new THREE.Vector3(...(o.vein || [7, 0.5]), o.fres ?? 0.55) }, uIce: C(o.ice ?? 0xbfe4ff), uDeep: C(o.deep ?? 0x2f6fd0), uCoreP: { value: new THREE.Vector4(...(o.core || [0, 0.6, 0, 0.6])) }, uBare: C(o.bare ?? 0x8f9ac8), uAlpha: F(o.alpha ?? 1), uThick: F(o.thick ?? 1), uShow: F(1), ...(o.body ? { uInk: F(0) } : {}) },
  decl: `uniform vec3 uBare; uniform float uAlpha, uThick, uShow;${INNER}${o.body ? 'uniform float uInk;' + ICE_BODY + LOCAL_VIEW : ''}`,
  surf: `if(uShow<.999&&vnoise(p*60.)>uShow*1.02) discard; float bare=0.; vec3 c=s.col*(.8+.3*vnoise(p*26.)); vec3 sk=uBare*(.85+.25*vnoise(p*80.)); sk=mix(sk,uBare*vec3(1.05,.85,1.1),bk.w*.6); sk=mix(sk,vec3(.05,.05,.13),smoothstep(.85,.95,bk.w)); float fk=smoothstep(.12,.4,bk.z); c=mix(sk,c,fk); bare=1.-fk;
    c*=mix(vec3(.3,.42,.66),vec3(1.),smoothstep(0.,.85,bk.x))*mix(.8,1.1,smoothstep(.3,.65,bk.y)); s.col=c; s.rough=mix(s.rough,.4,bare); s.h=vnoise(p*600.)*.00008;
    ${o.body ? 'vec3 vw=normalize(cameraPosition-wp); vec4 ib=iceBody(p,localView(p,wp,n,vw),clamp(dot(n,vw),0.,1.),.37,bk.x,1.); s.col=mix(s.col*.22,s.col*.6,bare); s.rough=.17+.1*vnoise(p*9.); vec3 e=ib.rgb*(.35+.8*uGlow);' : 'vec3 e=inner(p,wp,n,mix(uThick,.18,bare))*mix(.45,1.,bk.x);'} s.emit+=e*(1.-smoothstep(.85,.95,bk.w)*bare); s.sss*=.5+uGlow;
    if(uAlpha<.999){ float nv=clamp(dot(n,normalize(cameraPosition-wp)),0.,1.); s.a=${o.body ? 'clamp(ib.a+(uAlpha-.42)*.8+.25*bare,0.,1.)' : 'clamp(uAlpha+(1.-uAlpha)*pow(1.-nv,1.6)+dot(e,vec3(.12)),0.,1.)'}; }${o.body ? `
    if(uInk>.001){ float nq=clamp(dot(n,vw),0.,1.), ed=smoothstep(.46,.92,1.-nq), ik=uInk*(1.-bare); s.col=mix(s.col,vec3(.075,.25,.54)*mix(.45,1.,bk.x),ik); s.emit=mix(s.emit,ib.rgb*.34*(.4+.6*uGlow)+vec3(.010,.055,.15)+vec3(.60,.88,1.)*ed*ed*.85,ik); s.a=mix(s.a,clamp(.92+.08*ed,0.,1.),uInk); s.rough=mix(s.rough,.42,ik); } /* 与马群的 uInk 同一套：亮背景前的深冰蓝，w.u('uInk', k) */` : ''}`,
});
/** 给 iceMat 的几何长发光绒毛；gm 对应的 iceMat 实例，亮度跟着它走。after：各家自己最后再改 s 的语句 */
export const iceFur = (geo, gm, o = {}) => {
  const u = gm.userData.u; return fur(geo, { color: gm.color.getHex(), tip: o.tip ?? 0xf2faff, length: 0.016, density: 300, sss: 0x3a78c0, rim: 1.1, dark: 0.45, clump: 0.12, comb: 'vec3(0.,-.55,-1.)', mask: 'bk.z', ...o, uniforms: { ...o.uniforms, uGlow: u.uGlow, uVein: u.uVein, uIce: u.uIce, uDeep: u.uDeep, uCoreP: u.uCoreP }, frag: INNER, stateGLSL: 's.emit+=inner(p,wp,normalize(vFn),.9)*(.35+.9*h)*smoothstep(.1,.6,bk.z); s.col*=mix(vec3(.45,.6,.85),vec3(1.),smoothstep(0.,.8,bk.x));' + (o.after || '') });
};
/**
 * 光发：一束束会流动的光。每束是一条面朝镜头的带子，根钉在骨头上，形状是“从根长出 → 顺气流弯过去”的二次曲线加行波，全在顶点着色器里算，无状态。
 * locks: [{ bone, p:[静止姿态模型坐标], dir:[…], len, w, k:顺气流程度 0..1 }]
 * 每帧 set：flow 气流方向与强度（世界向量，长度=强度）、len 总长倍率、amp 摆幅、k 亮度
 */
export class LightHair {
  constructor(actor, { locks, bones, seg = 20, ice = 0xd6eeff, deep = 0x3f86e8, int = 1.5, order = 3, add = false, name = 'lh' }) {
    this.a = actor; this.bones = bones.map((b) => INDEX[b]); this.rest = this.bones.map((i) => actor.rest[i]); const n = locks.length, V = n * (seg + 1) * 2, pos = new Float32Array(V * 3), nor = new Float32Array(V * 3), uv = new Float32Array(V * 2), bk = new Float32Array(V * 4), idx = [];
    let v = 0; locks.forEach((l, i) => { const b = bones.indexOf(l.bone), r = hash(i * 3.17 + 0.5), dl = Math.hypot(...l.dir) || 1; for (let s = 0; s <= seg; s++) for (let e = 0; e < 2; e++) { pos.set(l.p, v * 3); nor.set(l.dir.map((x) => x / dl), v * 3); uv.set([e * 2 - 1, s / seg], v * 2); bk.set([l.len, l.w, b + (l.k ?? 0.7) * 0.9, r], v * 4); if (s < seg && e === 0) idx.push(v, v + 1, v + 2, v + 1, v + 3, v + 2); v++; } });
    const g = this.geo = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('bake', new THREE.BufferAttribute(bk, 4)); g.setIndex(idx);
    this.u = { uB: { value: Array.from({ length: 4 }, () => new THREE.Matrix4()) }, uFlow: { value: new THREE.Vector3(0, -0.2, -1) }, uLh: { value: new THREE.Vector4(1, 1, 1, int) }, uIce: C(ice), uDeep: C(deep), uGlow: F(1), uPh: F(hash(actor.seed) * 9) };
    const m = fx({ add, fog: 1, side: THREE.DoubleSide, bake: true, uniforms: this.u, vdecl: `uniform mat4 uB[4]; uniform vec3 uFlow; uniform vec4 uLh; uniform float uPh;
vec3 lhP(vec3 r, vec3 d, vec3 f, float L, float s, float id, float k, float fl){ float q=k*clamp(.25+fl,0.,1.); vec3 e=normalize(mix(d,f,q)+1e-4); vec3 c=r+d*L*.36; vec3 z=r+e*L; vec3 p=mix(mix(r,c,s),mix(c,z,s),s);
  vec3 sd=normalize(cross(e,vec3(.31,.9,.17))+1e-4), up=cross(sd,e); float t=uTime*(1.6+2.6*fl)+uPh, w=uLh.y*L*s*(.05+.075*s); float ph=id*41.; p+=sd*w*sin(s*(5.+3.*id)-t*1.7+ph)+up*w*sin(s*(4.+4.*id)-t*1.3+ph*1.7); return p; }`,
      vs: `int bi=int(floor(vBake.z)); mat4 B=uB[bi]; float sc=length(B[0].xyz); vec3 r=(B*vec4(position,1.)).xyz, d=normalize(mat3(B)*normal), f=uFlow; float fl=clamp(length(f),0.,1.); f=normalize(f+1e-5); id=vBake.w; float k=fract(vBake.z)/.9, s=uv.y, L=vBake.x*uLh.x*sc*(.75+.5*id);
      p=lhP(r,d,f,L,s,id,k,fl); vec3 p2=lhP(r,d,f,L,min(s+.04,1.),id,k,fl), p1=lhP(r,d,f,L,max(s-.04,0.),id,k,fl); vec3 T=normalize(p2-p1+1e-6), vv=normalize(cameraPosition-p); vec3 S=cross(T,vv); S/=max(length(S),.25);
      float ww=vBake.y*sc*uLh.z*pow(max(1.-s,0.),.55)*(.35+.65*smoothstep(0.,.22,s)); p+=S*uv.x*ww; n=vv;`,
      decl: 'uniform vec3 uIce, uDeep; uniform vec4 uLh; uniform float uGlow;',
      fs: `float x=abs(vUv.x), s=vUv.y; float st=vnoise2(vec2(vUv.x*3.2+vBake.w*30.,s*2.4-uTime*.9+vBake.w*9.)); float e=1.-smoothstep(.25+.5*st,1.,x); a=e*smoothstep(0.,.08,s)*pow(max(1.-s,0.),.7)*(.35+.75*st)*mix(1.,.08,smoothstep(.14,.3,vBake.y));
      float hot=pow(max(1.-x,0.),2.)*(1.-s*.7)*(.5+.8*st); col=mix(uDeep,uIce,clamp(.25+hot*1.1,0.,1.))*(.55+hot*uLh.w)*(.25+.9*uGlow);` });
    const x = this.mesh = new THREE.Mesh(g, m); x.frustumCulled = false; x.matrixAutoUpdate = false; x.matrixWorldAutoUpdate = false; x.castShadow = false; x.renderOrder = order; x.name = name; this.reset(); actor.track(m); actor.root.add(x);
    this.flow = new THREE.Vector3();
  }
  reset() { this.u.uLh.value.set(1, 1, 1, this.u.uLh.value.w); this.on = true; }
  show(v) { this.mesh.visible = v; return this; }
  /** 渲染前：把骨骼世界矩阵写进 uniform。气流 flow 为世界向量 */
  commit(flow) { const a = this.a, M = a.root.matrixWorld; this.bones.forEach((i, j) => { this.u.uB.value[j].fromArray(a.bm, i * 16).premultiply(M); }); if (flow) this.u.uFlow.value.copy(flow); }
}
/** 双遍半透明：先只写深度，再画颜色，自己不会透出自己的另一条腿 */
export const depthTwin = (geo) => { const m = new THREE.MeshBasicMaterial({ colorWrite: false }); const x = new THREE.SkinnedMesh(geo, m); x.castShadow = false; x.receiveShadow = false; x.renderOrder = 1; return x; };
export { clamp, U };
