// 火与熔金：体积火焰（面片里做短距离光线步进，转着看都立体）、风火轮、气焰、熔液、裂纹光。
import * as THREE from 'three';
import { defineFx } from '../engine/registry.js';
import { mat, mesh, fx } from '../engine/mat.js';
import { clamp, smooth, TAU, V } from '../lib/util.js';
import { HASH } from '../lib/glsl.js';
import { Emitter, combo, rgb, pt, pair, basisY, samplePath, PATH_N } from './particles.js';
import { glowMat, setC, cols, getDisc } from './energy.js';

// ———————————————————————————————— 体积火焰
/** 可平铺的三维噪声：r 细（4/8/16 格分形），g 粗（3/6 格）。火焰步进里一次取样顶三层噪声，省得每步现算 */
let n3 = null;
export function noise3D(renderer, size = 48) {
  if (n3) return n3; const rt = new THREE.WebGL3DRenderTarget(size, size, size, { type: THREE.UnsignedByteType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false }); rt.texture.wrapS = rt.texture.wrapT = rt.texture.wrapR = THREE.RepeatWrapping;
  const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { z: { value: 0 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `varying vec2 vUv; uniform float z; ${HASH}
    float G(vec3 p,float n){ p*=n; vec3 b=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.); float r[8]; for(int i=0;i<8;i++){ vec3 g=vec3(float(i&1),float((i>>1)&1),float((i>>2)&1)); vec3 v=h33(mod(b+g,n)+n*3.7+11.)*2.-1.; r[i]=dot(v,f-g); } return mix(mix(mix(r[0],r[1],u.x),mix(r[2],r[3],u.x),u.y),mix(mix(r[4],r[5],u.x),mix(r[6],r[7],u.x),u.y),u.z); }
    void main(){ vec3 p=vec3(vUv,z); gl_FragColor=vec4(clamp(.5+G(p,4.)*.85+G(p,8.)*.45+G(p,16.)*.24,0.,1.),clamp(.5+G(p,3.)*1.0+G(p,6.)*.35,0.,1.),0.,1.); }` });
  const s = new THREE.Scene(), cam = new THREE.Camera(), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); const q = new THREE.Mesh(g, m); q.frustumCulled = false; s.add(q); const old = renderer.getRenderTarget();
  for (let i = 0; i < size; i++) { m.uniforms.z.value = (i + 0.5) / size; renderer.setRenderTarget(rt, i); renderer.render(s, cam); } renderer.setRenderTarget(old); m.dispose(); g.dispose(); return (n3 = rt.texture);
}
const SHAPE = { torch: 0, wheel: 1, aura: 2, wall: 3, bowl: 4 };
const BOX = [[[-0.42, -0.05, -0.42], [0.42, 1.12, 0.42]], [[-1.75, -1.75, -0.3], [1.75, 1.75, 0.3]], [[-0.62, -0.03, -0.5], [0.62, 1.62, 0.5]], [[-1.05, -0.05, -0.3], [1.05, 1.15, 0.3]], [[-0.95, -0.12, -0.95], [0.95, 1.15, 0.95]]];
const DENS = [30, 16, 20, 22, 20];
const fireMat = () => glowMat({
  uniforms: { fSh: { value: 0 }, fPos: { value: new THREE.Vector3() }, fB: { value: new THREE.Matrix3() }, fS: { value: new THREE.Vector3(1, 1, 1) }, fLo: { value: new THREE.Vector3() }, fHi: { value: new THREE.Vector3() }, fT: { value: 0 }, fN: { value: new THREE.Vector4(1, 1, 0, 0) }, fC0: { value: new THREE.Vector3() }, fC1: { value: new THREE.Vector3() }, fC2: { value: new THREE.Vector3() }, fCov: { value: 0.3 }, fDen: { value: 26 }, fLift: { value: 0 }, tN3: { value: null } },
  vdecl: 'uniform vec3 fPos,fS,fLo,fHi; uniform mat3 fB; uniform float fLift;',
  // 面片放在火焰中心、朝向相机：深度测试用中心平面，火焰与角色、火盆的遮挡关系才自然
  vs: `vec3 cc=fPos+fB*((fLo+fHi)*.5*fS); float R=length((fHi-fLo)*.5*fS); vec3 f=cameraPosition-cc; float dl=max(length(f),1e-3); f/=dl; vec3 rx=normalize(cross(vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]),f)); vec3 uy=cross(f,rx); float g=dl>R*1.05?1./sqrt(1.-R*R/(dl*dl)):3.; w=cc+f*fLift+(rx*position.x+uy*position.y)*R*min(g,3.);`,
  decl: /* glsl */`uniform vec3 fPos,fS,fLo,fHi,fC0,fC1,fC2; uniform mat3 fB; uniform float fSh,fT,fCov,fDen; uniform highp sampler3D tN3; uniform vec4 fN; /* 细密度, 噪声强度, 旋速, 种子 */
float N2(vec3 p){ return textureLod(tN3,p*.25,0.).r; }  /* p 以“格”为单位 */
float NL(vec3 p){ return textureLod(tN3,p*.3333,0.).g; }
/* 返回火势 F：>0 才有火，越大越热。写法都是：噪声火舌 - 离开燃料的惩罚；横向频率高、纵向低并向上流，才有“舌”而不是“团” */
float field(vec3 q){ float t=fT, sd=fN.w, y=q.y, fr=fN.x;
  if(fSh<.5){ /* 火把：下粗上尖，火舌分叉脱落 */
    vec2 sw=(vec2(NL(vec3(t*.7,y*1.1-t*1.5,sd)),NL(vec3(sd+1.7,y*1.1-t*1.5,t*.7)))-.5)*.62*smoothstep(0.,.9,y)*fN.y; vec2 c=q.xz-sw; float w=.06+.20*pow(max(y,0.),.4)*(1.-smoothstep(.1,1.05,y)*.8); float r=length(c)/w; float n=N2(vec3(c.x*5.,y*1.7-t*2.5+sd,c.y*5.)*fr); float n2=N2(vec3(c.x*11.,y*3.6-t*4.1+sd,c.y*11.)*fr+n*.7);
    return (n-.5)*(1.2+1.1*y)+(n2-.5)*(.5+.6*y)+.44-r*r*.46-y*.55-smoothstep(.62,1.1,y)*.9-smoothstep(.02,-.04,y)*2.; }
  if(fSh<1.5){ /* 风火轮：火从轮缘被离心甩出，向后拖成弯钩 */
    float r=length(q.xy), h=r-1.; float an=t*fN.z-h*2.6; float c=cos(an), s=sin(an); vec2 p=mat2(c,s,-s,c)*q.xy; float n=N2(vec3(p*2.6*fr,q.z*3.+t*.9+sd)); float n2=N2(vec3(p*5.7*fr,q.z*6.+t*1.5)+n*.6); float nl=NL(vec3(p*1.3,t*.5+sd)); float H=.16+.80*nl*nl; float zz=q.z/(.115+.09*n);
    return (n-.5)*1.9+(n2-.5)*.9+.46-max(h,0.)/H*.62-smoothstep(-.02,-.16,h)*1.5-zz*zz*.42; }
  if(fSh<2.5){ /* 气焰：贴着身形的一层壳，火舌往上窜，头顶收尖 */
    float yb=clamp(y,0.,1.); float rb=mix(.13,.195,smoothstep(.0,.72,yb))*(1.-smoothstep(.8,1.02,yb)*.45); vec2 e=q.xz/vec2(1.12,.85); float top=max(y-.95,0.); float D=length(vec3(e,top*.30))-rb; vec3 fl=vec3(q.x,y,q.z); float nl=NL(vec3(q.x*1.9,y*.55-t*.95,q.z*1.9+sd)); float n=N2(vec3(q.x*4.6,y*1.25-t*1.9+sd,q.z*4.6)*fr+nl*.6); float n2=N2(vec3(q.x*11.,y*2.7-t*3.6,q.z*11.)*fr+n*.6); float W=.03+.22*nl*nl*(.22+1.2*yb);
    return (n-.5)*2.1+(n2-.5)*1.05+.20-max(D,0.)/W*.42-max(D-.10,0.)*5.-smoothstep(0.,-.09,D)*.9-top*1.25-smoothstep(1.05,1.58,y)*1.1-smoothstep(.16,-.02,y)*.9; }
  if(fSh<3.5){ /* 火墙：沿 x 一排 */
    float e=smoothstep(.70,1.0,abs(q.x)); float sc=fS.x/max(fS.y,.01); float nl=NL(vec3(q.x*1.25*sc+sd,y*.5-t*.7,t*.25)); float n=N2(vec3(q.x*2.9*sc+nl,y*1.35-t*2.1+sd,q.z*3.)*fr); float n2=N2(vec3(q.x*6.5*sc,y*2.9-t*3.7,q.z*6.)*fr+n*.7); float zz=q.z/(.20*(1.1-.75*y));
    return (n-.5)*(1.3+1.2*y)+(n2-.5)*(.6+.6*y)+.50-y/(.22+1.15*nl*nl)*.56-smoothstep(.6,1.12,y)*1.1-zz*zz*.4-e*1.2-smoothstep(.10,-.02,y)*1.3; }
  /* 炉口/火盆：圆面上一片火 */
  { vec2 pin=q.xz*(1.+.8*y); float rr=length(pin); float nl=NL(vec3(q.x*1.7,y*.5-t*.75+sd,q.z*1.7)); float n=N2(vec3(q.x*3.4,y*1.35-t*2.1+sd,q.z*3.4)*fr+nl*.5); float n2=N2(vec3(q.x*6.4,y*3.3-t*3.9,q.z*6.4)*fr+n*.7); return (n-.5)*(1.3+1.2*y)+(n2-.5)*(.6+.6*y)+.50-y/(.24+1.1*nl*nl)*.55-smoothstep(.6,1.12,y)*1.1-rr*rr*.75-smoothstep(.10,-.02,y)*1.3; } }`,
  fs: /* glsl */`
  vec3 rd=normalize(vWPos-cameraPosition); vec3 o=(cameraPosition-fPos)*fB/fS, d=rd*fB/fS; vec3 inv=1./(d+vec3(1e-6)*(step(vec3(0.),d)*2.-1.)); vec3 a=(fLo-o)*inv, b=(fHi-o)*inv; vec3 mn=min(a,b), mx=max(a,b); float t0=max(max(mn.x,mn.y),max(mn.z,0.)), t1=min(min(mx.x,mx.y),mx.z);
  if(t1<=t0) discard; float L=length(d); float st=(t1-t0)/22.; float ds=st*L; float x=t0+st*(.4+.2*h21(gl_FragCoord.xy)); float tr=1.; vec3 q=o+d*x, dq=d*st;
  for(int i=0;i<22;i++){ float F=field(q); if(F>0.){ float e=1.-exp(-smoothstep(0.,.16,F)*(.35+F)*ds*fDen); float h=clamp(F*1.5,0.,1.); vec3 c=mix(fC2*.5,fC1,smoothstep(.05,.42,h)); c=mix(c,fC0,smoothstep(.45,1.,h)); col+=c*e*tr*(.35+1.5*h); tr*=1.-e*.72; } q+=dq; }
  cov=(1.-tr)*fCov;`,
});
export class Fire {
  constructor(order = 10) { this.mat = fireMat(); this.u = this.mat.uniforms; this.root = new THREE.Mesh(getDisc(), this.mat); this.root.frustumCulled = false; this.root.renderOrder = order; }
  /** shape torch|bowl|wall|wheel|aura；size 数字或 [宽,高,厚]；dir 火苗方向（wheel 为轮轴） */
  set(o, c) {
    const u = this.u, sh = SHAPE[o.shape || 'torch']; u.tN3.value ??= noise3D(c.stage.r); u.fDen.value = o.dens ?? DENS[sh]; const S = Array.isArray(o.size) ? o.size : null, z = S ? null : o.size ?? 1, col = cols(o, 'fire'), I = o.int ?? 1.25; u.fSh.value = sh; pt(o.pos, u.fPos.value); u.fS.value.set(S ? S[0] : z, S ? S[1] : z, S ? S[2] ?? S[0] : z);
    if (sh === 1) { const n = pt(o.dir || [1, 0, 0], V()).normalize(), x = V(0, 1, 0).cross(n); if (x.lengthSq() < 1e-4) x.set(1, 0, 0); x.normalize(); const y = V().crossVectors(n, x); u.fB.value.set(x.x, y.x, n.x, x.y, y.y, n.y, x.z, y.z, n.z); }
    else { basisY(o.dir || [0, 1, 0], u.fB.value); if (sh === 3 && o.along) { const y = pt(o.dir || [0, 1, 0], V()).normalize(), x = pt(o.along, V()).normalize(), n = V().crossVectors(x, y).normalize(); u.fB.value.set(x.x, y.x, n.x, x.y, y.y, n.y, x.z, y.z, n.z); } }
    u.fLo.value.set(...BOX[sh][0]); u.fHi.value.set(...BOX[sh][1]); u.fT.value = (o.t === undefined ? c.T : o.t) * (o.speed ?? 1) + (o.seed || 0) * 3.7; u.fN.value.set(o.freq ?? 1, o.sway ?? 1, o.spin ?? 7, ((o.seed || 0) * 7.31) % 50); setC(u.fC0, col.hot, I * 2.1); setC(u.fC1, col.mid, I); setC(u.fC2, col.edge, I); u.fCov.value = o.cov ?? 0.45; u.fLift.value = o.lift ?? 0; u.uK.value = o.k ?? 1; if (o.order !== undefined) this.root.renderOrder = o.order; this.root.visible = u.uK.value > 0.0005; return this;
  }
}
defineFx('fire', (stage) => {
  const F = new Fire(), E = new Emitter(stage, { n: 26, shape: 'disc', life: [0.8, 2.4], speed: [0.5, 1.6], cone: 16, grav: -0.5, drag: 0.6, curl: 0.18, curlF: 2, curlS: 0.8, wind: 0.2, sprite: 'spark', stretch: 0.02, size: [0.003, 0.009], colors: [0xffd890, 0xff8a2a, 0xb02408], int: 9, fade: [0.05, 0.5], twinkle: 0.6 });
  const S = new Emitter(stage, { n: 14, shape: 'disc', life: [1.4, 3], speed: [0.5, 1], cone: 12, grav: -0.3, drag: 0.4, curl: 0.2, wind: 0.3, sprite: 'smoke', add: 0, lit: 0.8, colors: [0x4a4440, 0x3a3836, 0x2c2c30], grow: [0.4, 1, 2], fade: [0.25, 0.6], spin: 0.4, order: 8, noise: [1.7, 0.5, 0.4] });
  return combo({ S, F, E }, (o, c) => { const S0 = pair(o.size ?? 1), w = S0[0], h = S0[1] ?? w, wide = (o.shape === 'wall' ? 0.9 : o.shape === 'bowl' ? 0.6 : 0.12) * w, k = o.k ?? 1, P = pt(o.pos); F.set(o, c); const cl = cols(o, 'fire');
    E.set({ pos: [P.x, P.y + h * 0.3, P.z], dir: o.dir, area: wide, k: k * (o.embers ?? 1), n: Math.round(26 * (o.embers ?? 1)), speed: [0.5 * h ** 0.5, 1.8 * h ** 0.5], size: [0.003 * h ** 0.4, 0.009 * h ** 0.4], colors: [cl.hot, cl.mid, cl.edge], seed: o.seed || 0, t: o.t }, c);
    S.set({ pos: [P.x, P.y + h * 0.85, P.z], area: wide * 0.8, k: 0.35 * k * (o.smoke ?? 0), size: [0.16 * w + 0.05 * h, 0.4 * w + 0.1 * h], seed: o.seed || 0, t: o.t }, c); });
});

// ———————————————————————————————— 风火轮
let wheelGeo;
function getWheel() { // 轮圈 + 八根弯辐 + 毂，合成一个几何
  if (wheelGeo) return wheelGeo; const P = [], N = [], I = [], UVs = []; const push = (g) => { const b = P.length / 3, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); UVs.push(u.getX(i), u.getY(i)); } for (let i = 0; i < g.index.count; i++) I.push(g.index.getX(i) + b); };
  push(new THREE.TorusGeometry(1, 0.075, 14, 96)); push(new THREE.TorusGeometry(0.86, 0.03, 10, 80)); push(new THREE.TorusGeometry(0.2, 0.05, 12, 40)); push(new THREE.SphereGeometry(0.13, 20, 14));
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, q = [0, 1, 2, 3, 4].map((j) => { const u = j / 4, r = 0.18 + u * 0.72, b = a + Math.sin(u * Math.PI) * 0.34; return V(Math.cos(b) * r, Math.sin(b) * r, 0); }); push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q), 14, 0.034, 8)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UVs, 2)); g.setIndex(I); return (wheelGeo = g);
}
defineFx('wheel', (stage) => {
  const F = new Fire(11), m = mat({ color: 0xc98a34, metalness: 1, roughness: 0.32, uniforms: { gK: { value: 1 } }, decl: 'uniform float gK;', surf: 'float r=length(p.xy); float nn=vnoise(p*7.); s.rough=.25+.3*nn; s.emit+=vec3(3.2,.85,.10)*gK*(smoothstep(.72,1.05,r)*(.25+.9*nn*nn)+.05); s.col*=.6+.6*nn;' }), M = mesh(getWheel(), m); M.frustumCulled = false;
  const E = new Emitter(stage, { n: 90, shape: 'ring', life: [0.35, 1.1], speed: [0.4, 1.8], cone: 90, radial: 0.8, grav: -0.8, drag: 1, curl: 0.12, curlF: 2, sprite: 'spark', stretch: 0.03, size: [0.003, 0.010], colors: [0xffe0a0, 0xff8a2a, 0xb02408], int: 10, fade: [0.02, 0.5], twinkle: 0.5 }); const Z = V(0, 0, 1);
  return combo({ M: { root: M }, F, E }, (o, c) => { const T = o.t === undefined ? c.T : o.t, r = o.r ?? 0.3, sp = o.spin ?? 7, d = pt(o.dir || [1, 0, 0], V()).normalize(), k = o.k ?? 1; pt(o.pos, M.position); const x = V(0, 1, 0).cross(d); if (x.lengthSq() < 1e-4) x.set(1, 0, 0); x.normalize(); M.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, V().crossVectors(d, x), d)); M.rotateOnAxis(Z, -T * sp); M.scale.setScalar(r); m.userData.u.gK.value = k;
    F.set({ ...o, shape: 'wheel', size: r * 0.98, dir: d, spin: sp, int: o.int ?? 1.25, cov: 0.35, k }, c); E.set({ pos: M.position, dir: d, area: r, tube: r * 0.08, k: k * (o.embers ?? 1), size: [0.008 * r, 0.03 * r], speed: [1 * r, 5 * r], from: o.from, seed: o.seed || 0, t: o.t }, c); });
});

// ———————————————————————————————— 气焰
const shellMat = () => fx({
  side: THREE.FrontSide, uniforms: { aC0: { value: new THREE.Vector3() }, aC1: { value: new THREE.Vector3() }, aW: { value: 0.02 }, aT: { value: 0 } }, vdecl: 'uniform float aW;', vs: 'p+=n*aW;', decl: 'uniform vec3 aC0,aC1; uniform float aT;',
  fs: 'float f=max(1.-abs(dot(normalize(vNW),vView)),0.); float n=vnoise(vec3(vWPos.xz*7.,vWPos.y*3.6-aT*3.1).xzy)*.65+vnoise(vec3(vWPos.xz*17.,vWPos.y*8.-aT*6.).xzy)*.35; float e=pow(f,3.); float k=smoothstep(.62-e*.75,1.05-e*.5,n+e*.35); col=mix(aC1,aC0,clamp(k*e*1.6,0.,1.))*(e*.5+k*e*1.1); a=1.;',
});
defineFx('aura', (stage) => {
  const F = new Fire(9), root = new THREE.Group(), shells = new Map(); let live = [];
  const E = new Emitter(stage, { n: 80, shape: 'ring', life: [0.7, 2], speed: [0.5, 1.8], cone: 14, grav: -1, drag: 0.7, curl: 0.22, curlF: 1.6, curlS: 0.8, sprite: 'spark', stretch: 0.025, size: [0.003, 0.011], int: 8, fade: [0.05, 0.5], twinkle: 0.5 });
  // 给定 target（角色 root 或网格）时，复制它的可见网格做一层贴身的菲涅尔光壳；几何与骨架共用，不额外占内存
  const shellFor = (src) => { let L = shells.get(src); if (L) return L; const m = shellMat(), list = []; src.traverse((q) => { if (!q.isMesh || q.isInstancedMesh || q.material?.transparent || q.userData.noAura) return; let s; if (q.isSkinnedMesh) { s = new THREE.SkinnedMesh(q.geometry, m); s.bindMode = q.bindMode; s.skeleton = q.skeleton; s.bindMatrix.copy(q.bindMatrix); s.bindMatrixInverse.copy(q.bindMatrixInverse); s.boundingSphere = q.boundingSphere || new THREE.Sphere(new THREE.Vector3(), 1e3); } else s = new THREE.Mesh(q.geometry, m); s.matrixAutoUpdate = false; s.matrixWorldAutoUpdate = false; s.updateMatrixWorld = () => {}; s.frustumCulled = false; s.renderOrder = 9; s.onBeforeRender = () => { s.matrixWorld.copy(q.matrixWorld); if (q.isSkinnedMesh) s.bindMatrixInverse.copy(q.bindMatrixInverse); }; s.userData.src = q; list.push(s); }); L = { m, list }; for (const s of list) root.add(s); shells.set(src, L); return L; };
  const C = combo({ F, E, X: { root } }, (o, c) => {
    const k = o.k ?? 1, h = o.h ?? 1.6, w = o.w ?? h, col = cols(o, 'aura'); const p = pt(o.pos, V()); F.set({ ...o, pos: p, shape: 'aura', size: [w, h, w], dir: o.dir || [0, 1, 0], ...col, int: o.int ?? 0.85, cov: o.cov ?? 0.12, k: k * (o.flame ?? 1) }, c);
    E.set({ pos: p, area: 0.26 * w, tube: 0.12 * w, k: k * (o.embers ?? 1), colors: [col.hot, col.mid, col.edge], seed: o.seed || 0, t: o.t }, c);
    for (const L of shells.values()) for (const s of L.list) s.visible = false; live = [];
    if (o.target) { const L = shellFor(o.target.root || o.target), u = L.m.uniforms; setC(u.aC0, col.hot, 2.6 * (o.shell ?? 1)); setC(u.aC1, col.mid, 1.5 * (o.shell ?? 1)); u.aT.value = o.t === undefined ? c.T : o.t; u.aW.value = o.inflate ?? 0.012; u.uK.value = k; live = L.list; root.visible = true; }
  });
  const cm = C.commit; C.commit = (t, c) => { cm(t, c); for (const s of live) { let q = s.userData.src, v = true; while (q) { if (!q.visible) { v = false; break; } q = q.parent; } s.visible = v; } }; return C;
});

// ———————————————————————————————— 熔液
/** 熔金/熔岩材质，布景可直接拿去用。flow [x,z] 流速，scale 结构尺度，crust 0 全液态 ..1 结壳，heat 亮度，gold 1 熔金 / 0 岩浆 */
export function moltenMat({ flow = [0.1, 0.25], scale = 1, crust = 0.5, heat = 1, gold = 0, edge = 0, path = 0 } = {}) {
  const u = { mF: { value: new THREE.Vector4(flow[0], flow[1], scale, crust) }, mH: { value: new THREE.Vector4(heat, gold, edge, path) }, mP: { value: Array.from({ length: PATH_N }, () => new THREE.Vector3()) }, mR: { value: new THREE.Vector2(0.1, 0.1) }, mT: { value: 0 }, mG: { value: 1 } };
  const m = mat({
    color: 0x1a0f0a, roughness: 0.7, uniforms: u, side: THREE.DoubleSide,
    vdecl: `uniform vec4 mF,mH; uniform vec3 mP[${PATH_N}]; uniform vec2 mR; uniform float mT; vec3 mAt(float x){ x=clamp(x,0.,1.)*float(${PATH_N - 1}); int i=int(min(floor(x),float(${PATH_N - 2}))); return mix(mP[i],mP[i+1],x-float(i)); }`,
    vert: 'if(mH.w>.5){ float y=uv.y; vec3 c=mAt(y), T=normalize(mAt(y+.03)-mAt(y-.03)+vec3(1e-5)); vec3 X=normalize(cross(vec3(.12,.05,1.),T)); vec3 Y=cross(T,X); float a=uv.x*6.2831853; float r=mix(mR.x,mR.y,y)*(1.+.28*(vnoise(vec3(cos(a)*1.3,sin(a)*1.3,y*9.-mT*3.4))-.5)*2.*y); n=X*cos(a)+Y*sin(a); p=c+n*r; } else { { float er=length(p.xy); p.z+=.018*(vnoise(vec3(p.xy*2.2*mF.z,mT*.35))-.2)*(1.-smoothstep(.45,.85,er))+.02*(1.-smoothstep(.5,.95,er)); } }',
    decl: 'uniform vec4 mF,mH; uniform float mT,mG;',
    surf: /* glsl */`
      vec2 g=mH.w>.5?vec2(uv.x*6.,uv.y*5.-mT*2.4):p.xy*mF.z-mF.xy*mT*mF.z; float sw=vnoise(vec3(g*.9,mT*.06)); vec2 w=g+vec2(sw,vnoise(vec3(g.yx*.9+7.,mT*.06)))*1.1; float f=fbm3(vec3(w*1.6,mT*.11)); vec3 pl=worley2(w*1.35); float gap=pl.y-pl.x; float thin=mF.w;
      float cr=smoothstep(.02,.32*thin+.05,gap+ (f-.5)*.35)*smoothstep(.08,.4,thin)*smoothstep(.25,.62,pl.z*.55+f*.55+thin*.35-.12); float T=clamp(1.-cr*.93+(f-.55)*.55*(1.-cr),0.,1.); float liq=1.-smoothstep(.08,.4,thin); T=mix(T,.12+.78*smoothstep(.34,.68,f+(sw-.5)*.25),liq); float vein=pow(clamp(1.-abs(f*2.-1.)*1.6,0.,1.),5.);
      vec3 lava=mix(vec3(.055,.004,.001),vec3(1.1,.10,.008),smoothstep(.16,.6,T)); lava=mix(lava,vec3(3.6,1.05,.14),smoothstep(.5,.85,T)); lava=mix(lava,vec3(6.5,3.6,1.1),smoothstep(.82,1.05,T+vein*.18));
      vec3 au=mix(vec3(.10,.016,.002),vec3(.95,.28,.036),smoothstep(.12,.62,T)); au=mix(au,vec3(3.4,1.5,.32),smoothstep(.66,1.05,T*.8+vein*.42)); s.emit+=mix(lava,au,mH.y)*mH.x*mG; s.col=mix(vec3(.022,.017,.016),vec3(.8,.42,.12),mH.y*(1.-cr)); s.metal=mH.y*(1.-cr); s.rough=mix(.22,.9,cr); s.h=(cr*.05+cr*fbm3(vec3(g*7.,1.))*.018+f*.03)/max(mF.z,.2); s.rim=.3;
      if(mH.z>0.){ float r=length(uv*2.-1.); float e=r+(fbm3(vec3(uv*3.2,2.))-.5)*.5; if(e>mH.z*.86) discard; float b=smoothstep(mH.z*.86-.16,mH.z*.86,e); s.emit*=mix(1.,.28,b); s.h+=(1.-b)*.02; }`,
  });
  m.userData.molten = u; return m;
}
defineFx('molten', (stage) => { // 一摊熔液（可带一股浇下来的液流）
  const A = moltenMat({ edge: 1 }), B = moltenMat({ path: 1, crust: 0 }), pool = mesh(new THREE.PlaneGeometry(2, 2, 48, 48), A, { cast: false }), g = new THREE.PlaneGeometry(1, 1, 20, 64), pour = mesh(g, B, { cast: false }); pool.frustumCulled = pour.frustumCulled = false;
  const E = new Emitter(stage, { n: 60, shape: 'disc', life: [0.8, 2.4], speed: [0.5, 2.2], cone: 25, grav: 0.6, drag: 0.8, curl: 0.15, sprite: 'spark', stretch: 0.025, size: [0.003, 0.010], colors: [0xffe0a0, 0xff8a2a, 0xb02408], int: 10, fade: [0.03, 0.5], twinkle: 0.4 });
  const H = new Emitter(stage, { n: 16, shape: 'disc', life: [1.5, 3.5], speed: [0.2, 0.6], cone: 20, grav: -0.3, sprite: 'smoke', add: 0.9, lit: 0, colors: [0xff8a3a, 0xb0401a, 0x401008], int: 0.10, grow: [0.5, 1, 1.8], fade: [0.3, 0.6], spin: 0.3, noise: [1.6, 0.42, 0.3] });
  return combo({ pool: { root: pool }, pour: { root: pour }, E, H }, (o, c) => { const T = o.t === undefined ? c.T : o.t, r = o.r ?? 1.5, a = A.userData.molten, b = B.userData.molten, k = o.k ?? 1; pool.position.copy(pt(o.pos)); pool.position.y += 0.012; pool.rotation.set(-Math.PI / 2, 0, 0); pool.scale.set(r, r, 1); pool.visible = o.pool !== false;
    const f = o.flow || [0.05, 0.12]; a.mF.value.set(f[0] / r, f[1] / r, (o.scale ?? 1.6) * r, o.crust ?? 0.5); a.mH.value.set(o.heat ?? 1, o.gold ?? 0, clamp(o.spread ?? 1) * 1.0 + 1e-3, 0); a.mT.value = T; a.mG.value = k;
    pour.visible = !!o.pour; if (o.pour) { samplePath(o.pour, b.mP.value); b.mF.value.set(0, 0, 1, 0); b.mH.value.set((o.heat ?? 1) * 1.1, o.gold ?? 0, 0, 1); b.mT.value = T; const w = pair(o.pourR ?? 0.08); b.mR.value.set(w[0], w[1]); b.mG.value = k; }
    E.set({ pos: o.pour ? b.mP.value[PATH_N - 1] : o.pos, area: o.pour ? 0.12 : r * 0.7, speed: o.pour ? [0.8, 3] : [0.3, 1.4], cone: o.pour ? 60 : 20, grav: o.pour ? 6 : 0.4, k: k * (o.sparks ?? 1), t: o.t }, c); H.set({ pos: o.pos, area: r * 0.7, size: [0.3 * r, 0.6 * r], k: k * (o.haze ?? 1), t: o.t }, c); });
});

// ———————————————————————————————— 裂纹光
/** 供 mat 的 decl 使用：s.emit += crackle(p*密度, 进度0..1, 距离起点) */
export const CRACKLE = /* glsl */`
vec2 crackle(vec3 p, float k, float dist){ vec3 q=p+(vec3(vnoise(p*1.7),vnoise(p*1.7+9.),vnoise(p*1.7+17.))-.5)*.9; vec3 w=worley(q); float e=w.y-w.x; vec3 w2=worley(q*2.7+5.); float e2=w2.y-w2.x; float fr=k*1.25-dist-(vnoise(p*2.3+3.)-.5)*.35; float g=smoothstep(0.,.12,fr); float wd=.05*smoothstep(0.,.5,fr)+.012; float a=(1.-smoothstep(wd*.4,wd,e))*g; float b=(1.-smoothstep(.02,.05,e2))*smoothstep(.12,.35,fr)*step(.45,vnoise(p*1.9+21.))*.55; return vec2(max(a,b),exp(-e*9.)*g*.5+exp(-abs(fr)*16.)*.35*step(0.,fr+.1)*(1.-smoothstep(.0,.2,e))); }`;
defineFx('crackle', () => {
  const u = { cK: { value: 0 }, cC0: { value: new THREE.Vector3() }, cC1: { value: new THREE.Vector3() }, cC2: { value: new THREE.Vector3() }, cT: { value: 0 }, cN: { value: new THREE.Vector4(4, 0, 0, 0) }, cBend: { value: new THREE.Vector4() } };
  const m = glowMat({ uniforms: u, vdecl: 'uniform vec4 cBend;', vs: 'vec3 lp=position; if(cBend.x>0.){ vec2 q=lp.xy*cBend.y; float R=cBend.x; if(cBend.z<.5) lp=vec3(sin(q.x/R)*R,q.y,cos(q.x/R)*R-R); else { float l=length(q); float a=l/R; lp=vec3(l>1e-5?q/l*sin(a)*R:q,cos(a)*R-R); } lp/=vec3(cBend.y); } w=(modelMatrix*vec4(lp,1.)).xyz; w+=normalize(cameraPosition-w)*.006;',
    decl: 'uniform float cK,cT; uniform vec3 cC0,cC1,cC2; uniform vec4 cN; float kn(vec2 x){ vec2 i=floor(x),f=fract(x); return f.x>f.y?h21(i)+(h21(i+vec2(1,0))-h21(i))*f.x+(h21(i+1.)-h21(i+vec2(1,0)))*f.y:h21(i)+(h21(i+1.)-h21(i+vec2(0,1)))*f.x+(h21(i+vec2(0,1))-h21(i))*f.y; }', fs: /* glsl */`
    vec2 q=vUv*2.-1.; float r=length(q); vec2 sd=vec2(cN.y*3.1,cN.y*7.7); vec2 d1=vec2(kn(q*4.+sd),kn(q*4.+sd+11.))-.5, d2=vec2(kn(q*13.+sd),kn(q*13.+sd+5.))-.5; vec2 p=q+d1*.26+d2*.075; /* 折线噪声：裂纹要有棱角，不能像闪电 */ float a=atan(p.y,p.x+1e-6), rr=length(p);
    /* 主裂：几道从中心劈出去的锯齿线，越往外越细；次裂：只在主裂附近生的几缕分叉；细纹：极少 */
    float n=cN.z; float i=floor(a/6.2831853*n+.5); float ph=(h11(mod(i,n)+cN.y)-.5)*.8; float da=abs(a-(i+ph)*6.2831853/n); float mainL=.42+.58*h11(mod(i,n)*3.7+cN.y); float dm=da*rr; float fr=cK*1.12-r-(vnoise2(q*6.+sd)-.5)*.16; float gm=smoothstep(0.,.05,fr)*smoothstep(mainL,mainL*.9,rr); float wd=.016*pow(max(1.-rr/mainL,0.),.8)*smoothstep(0.,.5,fr)+.0016;
    vec3 w=worley2(p*cN.x*.8+sd); float e=(w.y-w.x)/(cN.x*.8); float near=exp(-dm/.10)*step(rr,mainL); float on=smoothstep(.50,.58,vnoise2(p*3.6+sd+3.)*.62+near*.30+.16*(1.-r)-.02); float gs=smoothstep(.04,.16,fr)*on; float ws=.0042*smoothstep(0.,.45,fr)*(1.-r*.6)+.0008; vec3 w3=worley2(p*cN.x*2.2+sd+9.); float e3=(w3.y-w3.x)/(cN.x*2.2); float gt=smoothstep(.12,.3,fr)*smoothstep(.62,.70,vnoise2(p*5.+sd+13.)*.7+near*.25+.12*(1.-r));
    float px=max(fwidth(r),1e-5); float L1=(1.-smoothstep(wd-px,wd+px,dm))*gm, L2=(1.-smoothstep(ws-px,ws+px,e*.5))*gs, L3=(1.-smoothstep(.0008-px,.0008+px,e3*.5))*gt*.5; float L=max(L1,max(L2*.85,L3)); float gl=exp(-dm/.022)*gm*.30*(1.-rr/mainL*.6)+exp(-e*.5/.012)*gs*.16; float tip=exp(-fr*fr*260.)*max(exp(-dm/.010)*step(rr,mainL),exp(-e*.5/.01)*on); float pl=.72+.28*vnoise2(vec2(r*7.-cT*2.2,a*1.3+cN.y)); float fd=smoothstep(1.,.8,r);
    col=(mix(cC1,cC0,clamp(1.1-r,0.,1.))*L*pl*1.4+cC1*gl*pl+cC1*tip*.35+cC2*gl*gl*.6)*fd; cov=clamp(exp(-dm/.03)*gm*.55+exp(-e*.5/.012)*gs*.4,0.,.75)*fd*cN.w;` });
  m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; const M = new THREE.Mesh(new THREE.PlaneGeometry(2, 2, 32, 32), m); M.frustumCulled = false; M.renderOrder = 6; const q = new THREE.Quaternion(), Z = V(0, 0, 1), X = V(), Y = V(), N = V(), mt = new THREE.Matrix4();
  return { root: M, set(o, c) { const col = cols(o), I = o.int ?? 3.6, r = o.r ?? 0.6; pt(o.pos, M.position); pt(o.dir || [0, 0, 1], N).normalize(); Y.set(0, 1, 0); if (Math.abs(N.y) > 0.95) Y.set(0, 0, -1); X.crossVectors(Y, N).normalize(); Y.crossVectors(N, X); M.quaternion.setFromRotationMatrix(mt.makeBasis(X, Y, N)); if (o.spin) M.quaternion.multiply(q.setFromAxisAngle(Z, o.spin)); M.scale.setScalar(r); u.cK.value = clamp(o.p ?? 1); setC(u.cC0, col.hot, I); setC(u.cC1, col.mid, I * 0.75); setC(u.cC2, col.edge, I); u.cT.value = o.t === undefined ? c.T : o.t; u.cN.value.set(o.density ?? 5, (o.seed || 0) * 1.7 + 1, o.rays ?? 7, o.scorch ?? 1); u.cBend.value.set(o.bend || 0, r, o.ball ? 1 : 0, 0); m.uniforms.uK.value = o.k ?? 1; M.visible = u.cK.value > 0.001; } };
});
