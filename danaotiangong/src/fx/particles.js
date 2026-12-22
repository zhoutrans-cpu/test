// 粒子发射器：全片几乎所有“一粒一粒”的东西都从这里出。
// 无状态：粒子的位置在顶点着色器里由（随机种子, 时间）直接算出，所以影片可以随便拖动。
// 三类外形共用同一套运动代码 MOTION：面片（一个着色程序，全部贴片特效共用）、受光小几何（碎石/花瓣，一个着色程序）。
import * as THREE from 'three';
import { U, Q } from '../engine/globals.js';
import { defineFx } from '../engine/registry.js';
import { mat } from '../engine/mat.js';
import { NOISE, FOG_PARS } from '../lib/glsl.js';
import { rng, clamp, DEG } from '../lib/util.js';

// ———————————————————————————————— 公共小工具
const memo = new Map();
/** 颜色：0xRRGGBB | [r,g,b] 线性 | THREE.Color。十六进制的会缓存，不要改返回值。 */
export function rgb(c) {
  if (c && c.isColor) return c;
  if (Array.isArray(c)) return new THREE.Color(c[0], c[1], c[2]);
  let v = memo.get(c); if (!v) memo.set(c, (v = new THREE.Color(c))); return v;
}
const _v = new THREE.Vector3();
/** 世界点：[x,y,z] | Vector3 | Object3D */
export function pt(p, out = new THREE.Vector3()) {
  if (!p) return out.set(0, 0, 0);
  if (p.isVector3) return out.copy(p);
  if (p.isObject3D) return p.getWorldPosition(out);
  return out.set(p[0], p[1], p[2]);
}
export const pair = (a) => (Array.isArray(a) ? a : [a, a]);
/** 矿物色与熔金。int 另给，这里只定色相。 */
export const PAL = { hot: 0xfff0cc, gold: 0xffc25a, amber: 0xff8a2a, cinnabar: 0xe0401c, ember: 0x9c1c08, azurite: 0x3d86c6, azurePale: 0xa8d2ec, malachite: 0x53b08a, jade: 0xbfe8cf, shell: 0xefe6d2, ink: 0x14131a, violet: 0x6a5a9a };

const NMAX = 4096;
let shared = null;
function sharedAttrs() {
  if (shared) return shared;
  const R = rng(20260), a = new Float32Array(NMAX * 4), b = new Float32Array(NMAX);
  for (let i = 0; i < a.length; i++) a[i] = R(); for (let i = 0; i < NMAX; i++) b[i] = R();
  return (shared = { rnd: new THREE.InstancedBufferAttribute(a, 4), iid: new THREE.InstancedBufferAttribute(b, 1) });
}

// ———————————————————————————————— 运动（GLSL）
export const PATH_N = 24;
const MOTION = /* glsl */`
attribute vec4 rnd; attribute vec3 aTgt;
uniform float eT; uniform vec4 eLife; uniform vec4 eWin; uniform mat3 eBasis; uniform vec3 ePos; uniform vec3 eTo; uniform vec4 eShape; uniform vec4 eVel; uniform vec4 eGrav; uniform vec4 eCurl; uniform vec4 eFloor;
uniform vec4 ePull; uniform vec3 ePullP; uniform vec4 ePathM; uniform vec3 eTaper; uniform vec3 ePath[${PATH_N}]; uniform float eSeed; uniform float eTgtS;
struct Pt { float age; float L; float born; vec4 a; vec4 b; };
float gRest;
bool birth(out Pt q){
  vec4 r=fract(rnd+eSeed*vec4(.7548777,.5698403,.3247180,.6180340));
  q.L=mix(eLife.x,eLife.y,r.x); float cyc=0.;
  if(eLife.z<.5){ q.born=eWin.x+r.y*eLife.w; }
  else { cyc=floor(eT/q.L+r.y); q.born=(cyc-r.y)*q.L; }
  q.age=eT-q.born;
  vec3 u=h33(vec3(r.x*91.7+cyc*.713,r.z*73.3+3.1,cyc*1.37+r.w*51.9)); vec3 w=h33(u*57.31+vec3(cyc*.37,r.w*13.7,r.z*29.3));
  q.a=vec4(u,w.x); q.b=vec4(w.yz,r.zw);
  return q.age>=0.&&q.age<=q.L&&q.born>=eWin.x-1e-4&&q.born<=eWin.y;
}
vec3 pathAt(float u){ float x=clamp(u,0.,1.)*float(${PATH_N - 1}); int i=int(min(floor(x),float(${PATH_N - 2}))); float f=x-float(i);
  vec3 p1=ePath[i],p2=ePath[i+1],p0=ePath[max(i-1,0)],p3=ePath[min(i+2,${PATH_N - 1})];
  return .5*((2.*p1)+(p2-p0)*f+(2.*p0-5.*p1+4.*p2-p3)*f*f+(3.*p1-p0-3.*p2+p3)*f*f*f); }
/* 两层 ABC 流：无散度，像真的涡流，而且便宜 */
vec3 abc(vec3 p){ vec3 a=vec3(sin(p.z)+cos(p.y),sin(p.x)+cos(p.z),sin(p.y)+cos(p.x)); vec3 q=M3*p*2.17+a*.6+4.1; return a+.5*vec3(sin(q.z)+cos(q.y),sin(q.x)+cos(q.z),sin(q.y)+cos(q.x)); }
vec3 ball(vec3 r, float fill){ float z=r.x*2.-1., a=r.y*6.2831853, s=sqrt(max(0.,1.-z*z)); return vec3(s*cos(a),z,s*sin(a))*mix(1.,pow(r.z,.3333),fill); }
/* 带线性阻力的抛体，闭式解 */
vec3 bal(vec3 p, vec3 v, vec3 g, float k, float t){ float e=(1.-exp(-k*t))/k; return p+v*e+g*(t-e)/k; }
vec3 balv(vec3 v, vec3 g, float k, float t){ float e=exp(-k*t); return v*e+g*(1.-e)/k; }
float land(vec3 p, vec3 v, vec3 g, float k, float t, float y){ float a=0.,b=t; for(int i=0;i<11;i++){ float m=.5*(a+b); if(bal(p,v,g,k,m).y<y) b=m; else a=m; } return a; }
vec3 where(Pt q, float age){
  gRest=0.; vec3 lp=vec3(0.), rad=vec3(0.,1.,0.); float ty=eShape.x;
  if(ty<.5){}
  else if(ty<1.5){ vec3 b=ball(q.a.xyz,eShape.w); lp=b*eShape.y; rad=b/max(length(b),1e-3); }
  else if(ty<2.5){ float a=q.a.x*6.2831853; rad=vec3(cos(a),0.,sin(a)); lp=rad*eShape.y+ball(q.a.yzw,1.)*eShape.w; }
  else if(ty<3.5){ lp=(q.a.xyz-.5)*eShape.yzw; rad=normalize(lp+vec3(1e-4)); }
  else if(ty<4.5){ float a=q.a.x*6.2831853; rad=vec3(cos(a),0.,sin(a)); lp=rad*eShape.y*sqrt(q.a.y); }
  vec3 o=ePos+eBasis*lp;
  if(ty>4.5&&ty<5.5) o=mix(ePos,eTo,q.a.x)+ball(q.a.yzw,1.)*eShape.w;
  if(ePathM.x>.5&&ePathM.x<1.5) o=pathAt((q.born-ePathM.y)/max(ePathM.z-ePathM.y,1e-4))+eBasis*lp;
  float cz=mix(1.,cos(eVel.z),q.b.x), sa=q.b.y*6.2831853, sz=sqrt(max(0.,1.-cz*cz)); vec3 cd=vec3(sz*cos(sa),cz,sz*sin(sa));
  vec3 d=eBasis*mix(cd,rad,eVel.w); d/=max(length(d),1e-3);
  vec3 v=d*mix(eVel.x,eVel.y,q.b.z*q.b.z*.5+q.b.w*.5); vec3 g=eGrav.xyz; float k=eGrav.w; vec3 p;
  if(ePathM.x>1.5){ float u=age/q.L; u=ePathM.w>.5?u*u*(3.-2.*u):u; float w=u<.5?mix(eTaper.x,eTaper.y,smoothstep(0.,.5,u)):mix(eTaper.y,eTaper.z,smoothstep(.5,1.,u)); p=pathAt(u)+ball(q.a.xyz,1.)*w; }
  else {
    p=bal(o,v,g,k,age);
    if(eFloor.w>.5&&p.y<eFloor.x&&o.y>=eFloor.x){
      float t1=land(o,v,g,k,age,eFloor.x); vec3 p1=bal(o,v,g,k,t1), v1=balv(v,g,k,t1); v1=vec3(v1.x*eFloor.z,-v1.y*eFloor.y*(.6+.7*q.a.w),v1.z*eFloor.z); float a2=age-t1; p1.y=eFloor.x; p=bal(p1,v1,g,k,a2);
      if(p.y<eFloor.x){ float t2=land(p1+vec3(0.,1e-4,0.),v1,g,k,a2,eFloor.x); p=bal(p1,v1,g,k,t2); p.y=eFloor.x; gRest=max(a2-t2,1e-3); }
    }
  }
  float fly=max(age-gRest,0.);
  if(eCurl.x>0.) { vec3 c=abc(o*eCurl.y*.35+p*eCurl.y*.65+vec3(0.,-eT*eCurl.z,q.a.w*1.5)); p+=c*eCurl.x*(fly/(fly+.6)); if(eFloor.w>.5) p.y=max(p.y,eFloor.x); }
  p+=uWind.xyz*uWind.w*eCurl.w*fly*fly/(fly+.8);
  if(ePull.x>0.){ float s=clamp((ePull.w>.5?ePull.y:age/q.L)*(1.+ePull.z)-ePull.z*q.b.w,0.,1.); s=s*s*(3.-2.*s)*ePull.x; vec3 tg=ePullP; if(eTgtS>0.) tg=ePos+eBasis*(aTgt*eTgtS); vec3 dl=p-tg; float an=(1.-s)*s*3.5*(q.b.x>.5?1.:.7); dl.xz=mat2(cos(an),sin(an),-sin(an),cos(an))*dl.xz; p=tg+dl*(1.-s); }
  return p; }
`;
const motionU = () => ({
  eT: { value: 0 }, eLife: { value: new THREE.Vector4(1, 1, 0, 0) }, eWin: { value: new THREE.Vector4(0, 1e6, 0, 0) }, eBasis: { value: new THREE.Matrix3() }, ePos: { value: new THREE.Vector3() }, eTo: { value: new THREE.Vector3() },
  eShape: { value: new THREE.Vector4() }, eVel: { value: new THREE.Vector4() }, eGrav: { value: new THREE.Vector4() }, eCurl: { value: new THREE.Vector4() }, eFloor: { value: new THREE.Vector4() },
  ePull: { value: new THREE.Vector4() }, ePullP: { value: new THREE.Vector3() }, ePathM: { value: new THREE.Vector4() }, eTaper: { value: new THREE.Vector3() }, ePath: { value: Array.from({ length: PATH_N }, () => new THREE.Vector3()) }, eSeed: { value: 0 }, eTgtS: { value: 0 },
});

// ———————————————————————————————— 面片着色器
const SPR = { glow: 0, spark: 1, smoke: 2, flake: 3, bubble: 4, drop: 5, star: 6, bokeh: 7 };
let quadGeo = null;
const spriteMat = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
  uniforms: {
    ...U, ...motionU(), eSize: { value: new THREE.Vector4() }, eGrow: { value: new THREE.Vector4() }, eCol: { value: [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()] }, eFade: { value: new THREE.Vector4() }, eSpr: { value: 0 }, eAdd: { value: 1 }, eLit: { value: 0 }, eK: { value: 1 }, eTw: { value: 0 }, eSpin: { value: 0 }, eSoft: { value: new THREE.Vector4() }, eNz: { value: new THREE.Vector4(1, 0.5, 0.3, 1) }, eHot: { value: new THREE.Vector4() }, eAmb: { value: new THREE.Vector3() }, eAmbG: { value: new THREE.Vector3() },
    ePL: { value: Array.from({ length: 4 }, () => new THREE.Vector4()) }, ePLc: { value: Array.from({ length: 4 }, () => new THREE.Vector3()) },
  },
  vertexShader: /* glsl */`
uniform float uTime; uniform vec4 uWind; uniform vec2 uRes; ${NOISE} ${MOTION}
uniform vec4 eSize, eGrow, eFade, eSoft; uniform vec3 eCol[3]; uniform float eK, eTw, eSpin, eSpr, eLit; uniform vec4 ePL[4]; uniform vec3 ePLc[4];
varying vec2 vQ; varying vec4 vC; varying vec4 vS; varying vec3 vWPos; varying vec3 vPL; varying vec2 vR;
void main(){
  Pt q; bool on=birth(q); gl_Position=vec4(2.,2.,2.,1.); vQ=vec2(0.); vC=vec4(0.); vS=vec4(0.); vWPos=vec3(0.); vPL=vec3(0.); vR=vec2(1.,0.);
  if(on){
    float u=q.age/q.L; vec3 p=where(q,q.age); float rest=gRest;
    float sz=mix(eSize.x,eSize.y,q.b.w*q.b.w)*(u<eGrow.w?mix(eGrow.x,eGrow.y,sqrt(u/eGrow.w)):mix(eGrow.y,eGrow.z,(u-eGrow.w)/(1.-eGrow.w)));
    vec4 hv=viewMatrix*vec4(p,1.); float px=2.*max(-hv.z,.01)/(projectionMatrix[1][1]*uRes.y); float mn=px*eSize.z; float dim=1.;
    vec3 c=hv.xyz; vec2 cr=position.xy; vec3 off;
    if(eSize.w>0.){
      vec3 b=where(q,max(q.age-eSize.w,0.)); vec4 tv=viewMatrix*vec4(b,1.); vec3 ax=hv.xyz-tv.xyz; float ln=length(ax); vec3 sd=cross(ax,hv.xyz); float sl=length(sd); sd=sl>1e-7?sd/sl:vec3(1.,0.,0.); ax=ln>1e-6?ax/ln:vec3(0.,1.,0.); if(sl<=1e-7) ax=vec3(0.,1.,0.);
      float s2=max(sz,mn); dim=sz/s2; c=mix(tv.xyz,hv.xyz,cr.y*.5+.5); off=sd*cr.x*s2+ax*cr.y*s2; vS.w=ln/s2;
    } else { float s2=max(sz,mn); dim=max(sz*sz/(s2*s2),.12); float an=(eSpin!=0.?(q.b.z-.5)*2.*eSpin*q.age+q.a.w*6.2831853:0.); float cs=cos(an), sn=sin(an); vR=vec2(cs,sn); vec2 r=mat2(cs,sn,-sn,cs)*cr; off=vec3(r*s2,0.); }
    vec3 vp=c+off; vec4 w=vec4(transpose(mat3(viewMatrix))*(vp-viewMatrix[3].xyz),1.); vWPos=w.xyz; vQ=cr;
    vec3 col=u<.5?mix(eCol[0],eCol[1],smoothstep(0.,.5,u)):mix(eCol[1],eCol[2],smoothstep(.5,1.,u));
    float al=smoothstep(0.,max(eFade.x,1e-4),u)*(1.-smoothstep(1.-max(eFade.y,1e-4),1.,u));
    if(eTw>0.){ float f=vnoise2(vec2(eT*(5.+9.*q.b.z)+q.a.x*77.,q.a.y*91.)); al*=mix(1.,f*f*2.2,eTw); }
    if(rest>0.&&eSpr>.5&&eSpr<1.5) al*=.6;
    
    float nr=max(sz*1.4,eSoft.z); al*=smoothstep(nr*.35,nr*1.3,-hv.z);
    vC=vec4(col,al*dim*eK*mix(1.,.55+.9*q.a.w,eFade.z)); vS.xyz=vec3(u,q.a.w*37.+q.b.z*11.,q.age);
    if(eLit>0.){ for(int i=0;i<4;i++){ vec3 d=ePL[i].xyz-p; float r2=dot(d,d); vPL+=ePLc[i]*ePL[i].w/(r2+sz*sz+.2); } }
    gl_Position=projectionMatrix*vec4(vp,1.);
  }
}`,
  fragmentShader: /* glsl */`
uniform float uTime; uniform vec3 uKeyDir, uKeyCol; uniform float eSpr, eAdd, eLit; uniform vec4 eNz, eHot, eFade, eSoft; uniform vec3 eAmb, eAmbG;
varying vec2 vQ; varying vec4 vC; varying vec4 vS; varying vec3 vWPos; varying vec3 vPL; varying vec2 vR; ${NOISE} ${FOG_PARS}
void main(){
  float r2=dot(vQ,vQ), r=sqrt(r2), a=0.; vec3 col=vC.rgb, em=vec3(0.); vec3 V=normalize(cameraPosition-vWPos); float ad=eAdd;
  if(eSpr<.5){ a=exp(-r2*9.)*1.15+exp(-r2*2.6)*.16*(1.-r); a*=smoothstep(1.,.7,r); }
  else if(eSpr<1.5){ /* 火星：头亮尾尖，芯子发白 */
    float h=clamp(vQ.y*.5+.5,0.,1.); float w=mix(.25,1.,h); float d=abs(vQ.x)/w; a=(1.-smoothstep(.25,1.,d))*pow(h,1.4)*smoothstep(1.,.86,h); col*=1.+2.2*pow(h,4.)*(1.-smoothstep(0.,.6,d)); }
  else if(eSpr<2.5){ /* 烟：球形法线 + 噪声侵蚀 + 向光采样自遮蔽 */
    if(r2<1.){
      float z=sqrt(1.-r2); vec2 rq=mat2(vR.x,vR.y,-vR.y,vR.x)*vQ; vec3 np=vec3(rq,z*.7)*eNz.x+vec3(vS.y,vS.y*.37,vS.z*eNz.z+vS.y);
      vec3 cx=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), cy=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
      vec3 cz=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]); vec3 Lv=vec3(dot(uKeyDir,cx),dot(uKeyDir,cy),dot(uKeyDir,cz)); vec2 lr=mat2(vR.x,vR.y,-vR.y,vR.x)*Lv.xy;
      float n=fbm3(np), n2=fbm3(np+vec3(lr,Lv.z*.7)*.42*max(eNz.x*.6,.5)); float body=1.-r2; float ero=eNz.y+vS.x*.22;
      float d=smoothstep(ero-.04,ero+.24,n*.95+body*.55-.2)*smoothstep(0.,.3,body); a=d;
      vec3 N=normalize(vQ.x*cx+vQ.y*cy+(z+.25)*cz); float nl=dot(N,uKeyDir); float sh=clamp(.6+(n-n2)*4.6,0.08,1.7); float wrap=clamp(nl*.55+.5,0.,1.); float fs=pow(max(dot(-V,uKeyDir),0.),5.);
      vec3 L=mix(eAmbG,eAmb,N.y*.5+.5)*(.55+.45*sh)+uKeyCol*((wrap*wrap*.75+.2)*sh+fs*(1.-d*.7)*1.8)+vPL*(.45+.35*sh);
      col=mix(col,col*L,eLit); float ht=eHot.w>0.?exp(-vS.z*eHot.w)*smoothstep(.36,.72,n+body*.12):0.; em=eHot.rgb*ht*ht*mix(vec3(1.),vec3(1.,.4,.12),smoothstep(.75,.2,ht)); } }
  else if(eSpr<3.5){ a=smoothstep(1.,.25,r); col=mix(col,col*(eAmb+uKeyCol*(.35+.9*pow(max(dot(-V,uKeyDir),0.),3.))+vPL),eLit); }
  else if(eSpr<4.5){ float rim=smoothstep(.62,.95,r)*smoothstep(1.,.95,r); vec2 h=vQ-vec2(-.38,.42); float s=exp(-dot(h,h)*38.); vec2 h2=vQ-vec2(.34,-.4); a=rim*.75+s*1.6+exp(-dot(h2,h2)*22.)*.35+.05*step(r,.95); col*=.6+rim*vec3(.8,1.,1.)*(.55+.45*vQ.y)+s*1.5; }
  else if(eSpr<5.5){ /* 水珠：椭圆，边缘亮、中间透，一点高光 */ float e=r2; a=smoothstep(1.,.55,e)*(.28+.72*smoothstep(.15,.8,e)*(.5+.5*vQ.y)); vec2 h=vQ-vec2(-.3,.35); float g=exp(-dot(h,h)*14.); a+=g*.9*smoothstep(1.,.7,e); col=mix(col,col*(eAmb*1.4+uKeyCol*(.22+1.3*g+1.6*pow(max(dot(-V,uKeyDir),0.),4.))+vPL),eLit); }
  else if(eSpr<6.5){ vec2 q=abs(vQ); float s=max(0.,1.-q.x*14.*(.3+q.y))*pow(max(1.-q.y,0.),2.)+max(0.,1.-q.y*14.*(.3+q.x))*pow(max(1.-q.x,0.),2.); a=exp(-r2*40.)*1.4+s*.55+exp(-r2*5.)*.12*(1.-min(r,1.)); a*=smoothstep(1.,.8,r); }
  else { a=smoothstep(1.,.86,r)*(.55+.45*smoothstep(.55,.95,r)); }
  if(eSoft.y>0.){ float gy=smoothstep(0.,eSoft.y,vWPos.y-eSoft.x); a*=gy; em*=gy; } /* 贴地处逐像素淡掉，不留切地的直边 */
  a=clamp(a*vC.a,0.,eSpr>1.5&&eSpr<2.5?1.:4.); if(a<.0015&&dot(em,em)<1e-6) discard;
  vec3 f0=applyFog(vec3(0.),vWPos), f1=applyFog(vec3(1.),vWPos); vec3 tr=clamp(f1-f0,0.,1.);
  float cov=min(a,1.)*(1.-ad); gl_FragColor=vec4(max(col*tr*a+f0*cov+em*tr*min(a,1.),0.),cov);
}`,
});

// ———————————————————————————————— 发射器
const TYPE = { point: 0, sphere: 1, ball: 1, ring: 2, box: 3, disc: 4, cone: 4, line: 5 };
export const EMIT0 = {
  // 哪里
  pos: [0, 0, 0], dir: [0, 1, 0], shape: 'point', area: 0.1, to: null, tube: 0,
  // 何时。burst：在 at 秒起的 over 秒内一次喷完；否则持续循环（at 省略=早就开始了，until 停止产生）
  burst: false, at: undefined, over: 0, until: 1e6, t: undefined,
  n: 100, life: [1, 2], seed: 0,
  // 怎么动
  speed: [0, 0], cone: 180, radial: 0, grav: 0, drag: 0.05, curl: 0, curlF: 1, curlS: 0.3, wind: 0, floor: null, bounce: 0.35, fric: 0.6,
  pull: 0, pullTo: null, conv: undefined, delay: 0.4, targets: null, targetScale: 1,
  from: null, flow: null, taper: [0.1, 0.1, 0.1], easeFlow: false,
  // 长什么样
  sprite: 'glow', size: [0.02, 0.05], grow: [1, 1, 0.6], growAt: 0.3, stretch: 0, minPx: 0.8, colors: [0xfff0cc, 0xffb347, 0xc8321e], int: 1, k: 1, vary: 0.6, fade: [0.05, 0.4],
  add: 1, lit: 0, twinkle: 0, spin: 0, soft: 0, softY: undefined, nearFade: 0.05, noise: [1.6, 0.45, 0.25], hot: null, order: 10,
};
const _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _m = new THREE.Matrix4();
export function basisY(dir, out) {
  pt(dir, _y); if (_y.lengthSq() < 1e-10) _y.set(0, 1, 0); _y.normalize();
  _x.set(1, 0, 0); if (Math.abs(_y.x) > 0.9) _x.set(0, 0, 1); _z.crossVectors(_x, _y).normalize(); _x.crossVectors(_y, _z);
  return out.set(_x.x, _y.x, _z.x, _x.y, _y.y, _z.y, _x.z, _y.z, _z.z);
}
/** 把一组控制点或函数采样成 N 个点，写进 uniform 数组 */
export function samplePath(src, out, n = out.length) {
  if (typeof src === 'function') { for (let i = 0; i < n; i++) pt(src(i / (n - 1)), out[i]); return; }
  const m = src.length; // 均匀 Catmull-Rom，不分配大对象
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * (m - 1), j = Math.min(m - 2, Math.floor(x)), f = x - j, g = (k) => pt(src[clamp(k, 0, m - 1)], new THREE.Vector3()), a = g(j - 1), b = g(j), c = g(j + 1), d = g(j + 2);
    for (const q of ['x', 'y', 'z']) out[i][q] = 0.5 * (2 * b[q] + (c[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f * f + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * f * f * f);
  }
}
/** 飘落类：pos 指“画面里看到的那团”的中心。按半寿命的下落与风漂反推出生区，免得花瓣全跑到画外 */
function centered(p) {
  const T = (pair(p.life)[0] + pair(p.life)[1]) * 0.25, w = U.uWind.value, d = Math.max(p.drag, 0.05), sp = (pair(p.speed)[0] + pair(p.speed)[1]) * 0.5, P = pt(p.pos), dr = p.wind * w.w * T * T / (T + 0.8);
  let fall = (typeof p.grav === 'number' ? p.grav : -p.grav[1]) * (T - (1 - Math.exp(-d * T)) / d) / d + (p.dir[1] < -0.5 ? sp * (1 - Math.exp(-d * T)) / d : 0); return [P.x - w.x * dr, P.y + Math.max(0, fall) - w.y * dr, P.z - w.z * dr];
}
/** 运动部分的参数 → uniform（面片与小几何共用） */
function setMotion(u, p, c) {
  const T0 = c ? c.T - c.t : 0, t = p.t ?? (c ? c.t : 0);
  const life = pair(p.life);
  // 爆发型用镜头时间；持续型用影片绝对时间，切镜头时粒子场是连续的
  if (p.burst) { u.eT.value = t; u.eWin.value.set(p.at ?? 0, 1e6, 0, 0); u.eLife.value.set(life[0], life[1], 0, p.over); }
  else { u.eT.value = t + T0; u.eWin.value.set(p.at === undefined ? -1e6 : p.at + T0, p.until + T0, 0, 0); u.eLife.value.set(life[0], life[1], 1, 0); }
  u.eSeed.value = (p.seed * 0.61803) % 1 + p.seed * 0.0137;
  pt(p.center ? centered(p) : p.pos, u.ePos.value); if (p.to) pt(p.to, u.eTo.value); basisY(p.dir, u.eBasis.value);
  const A = p.area, ty = TYPE[p.shape] ?? 0;
  if (Array.isArray(A)) u.eShape.value.set(ty, A[0], A[1], A[2]); else u.eShape.value.set(ty, A, A, ty === 1 ? (p.shape === 'sphere' ? 0 : 1) : ty === 3 ? A : p.tube);
  const sp = pair(p.speed); u.eVel.value.set(sp[0], sp[1], p.cone * DEG, p.radial);
  const g = p.grav; if (typeof g === 'number') u.eGrav.value.set(0, -g, 0, Math.max(p.drag, 0.05)); else u.eGrav.value.set(g[0], g[1], g[2], Math.max(p.drag, 0.05));
  u.eCurl.value.set(p.curl, p.curlF, p.curlS, p.wind);
  u.eFloor.value.set(p.floor ?? 0, p.bounce, p.fric, p.floor === null || p.floor === undefined ? 0 : 1);
  const pull = p.targets ? 1 : p.pullTo ? p.pull || 1 : 0;
  u.ePull.value.set(pull, clamp(p.conv ?? 0), p.delay, p.conv === undefined ? 0 : 1); if (p.pullTo) pt(p.pullTo, u.ePullP.value); u.eTgtS.value = p.targets ? p.targetScale : 0;
  u.ePathM.value.set(0, 0, 1, p.easeFlow ? 1 : 0);
  if (p.flow) { u.ePathM.value.x = 2; samplePath(p.flow, u.ePath.value); const w = p.taper; u.eTaper.value.set(w[0], w[1], w[2]); }
  else if (p.from) { // 喷口在移动：按出生时刻回查喷口位置
    const t1 = t, t0 = Math.max(t - life[1], p.burst ? (p.at ?? 0) : -1e6), off = p.burst ? 0 : T0; u.ePathM.value.set(1, t0 + off, Math.max(t1, t0 + 1e-3) + off, 0);
    samplePath((s) => p.from(t0 + (t1 - t0) * s), u.ePath.value);
  }
}

export class Emitter {
  /** preset 覆盖 EMIT0；之后每帧 set(o, c) 的 o 再覆盖 preset */
  constructor(stage, preset = {}) {
    this.stage = stage; this.preset = { ...EMIT0, ...preset };
    if (!quadGeo) { quadGeo = new THREE.PlaneGeometry(2, 2); }
    const s = sharedAttrs(), g = (this.geo = new THREE.InstancedBufferGeometry()); g.index = quadGeo.index; g.setAttribute('position', quadGeo.attributes.position); g.setAttribute('rnd', s.rnd); g.instanceCount = 0;
    this.zeroTgt = null; this.tgtSrc = null;
    this.mat = spriteMat(); this.u = this.mat.uniforms; this.root = this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.matrixAutoUpdate = false;
    this.p = this.preset; this.c = null;
  }
  set(o = {}, c = this.c) {
    this.c = c; const p = (this.p = { ...this.preset, ...o }), u = this.u;
    setMotion(u, p, c);
    if (p.targets && this.tgtSrc !== p.targets) { // 目标点集：Float32Array(xyz…) 或 [[x,y,z]…]；只在换点集时重建
      const src = p.targets, m = src.length / (src.BYTES_PER_ELEMENT ? 3 : 1), a = new Float32Array(NMAX * 3);
      for (let i = 0; i < NMAX; i++) { const j = Math.floor(((i * 0.6180339887) % 1) * m); /* 打散取样：粒子数少于点数时也能铺满全形 */ if (src.BYTES_PER_ELEMENT) a.set([src[j * 3], src[j * 3 + 1], src[j * 3 + 2]], i * 3); else { const q = pt(src[j], _v); a.set([q.x, q.y, q.z], i * 3); } }
      this.geo.setAttribute('aTgt', new THREE.InstancedBufferAttribute(a, 3)); this.tgtSrc = src;
    }
    const n = p.n * (p.exact ? 1 : Math.max(0.5, Q.crowd)); this.geo.instanceCount = Math.min(NMAX, Math.round(n));
    const sz = pair(p.size), gr = p.grow; u.eSize.value.set(sz[0], sz[1], p.minPx, p.stretch); u.eGrow.value.set(gr[0], gr[1], gr[2], clamp(p.growAt, 0.02, 0.98));
    const cs = p.colors; for (let i = 0; i < 3; i++) { const q = rgb(cs[Math.min(i, cs.length - 1)]), I = p.int; u.eCol.value[i].set(q.r * I, q.g * I, q.b * I); }
    u.eFade.value.set(p.fade[0], p.fade[1], p.vary, 0); u.eSpr.value = SPR[p.sprite] ?? 0; u.eAdd.value = p.add; u.eLit.value = p.lit; u.eK.value = p.k; u.eTw.value = p.twinkle; u.eSpin.value = p.spin;
    u.eSoft.value.set(p.softY ?? p.floor ?? u.ePos.value.y - 0.12, p.soft, p.nearFade, 0); u.eNz.value.set(p.noise[0], p.noise[1], p.noise[2], 0);
    if (p.hot) { const h = rgb(p.hot.col ?? 0xffa040), I = p.hot.int ?? 6; u.eHot.value.set(h.r * I, h.g * I, h.b * I, p.hot.decay ?? 3); } else u.eHot.value.set(0, 0, 0, 0);
    this.mesh.renderOrder = p.order; this.root.visible = p.k > 0.0005 && this.geo.instanceCount > 0;
    return this;
  }
  /** 渲染前：取本帧最终的环境光与点光源，让烟尘与场景的光一致 */
  commit() {
    if (!this.p.lit) return; const s = this.stage, u = this.u, h = s.hemi, f = s.fill, e = s.scene.environmentIntensity * 0.45;
    u.eAmb.value.set(h.color.r * h.intensity + f.color.r * f.intensity * 0.25 + e, h.color.g * h.intensity + f.color.g * f.intensity * 0.25 + e, h.color.b * h.intensity + f.color.b * f.intensity * 0.25 + e).multiplyScalar(0.33);
    u.eAmbG.value.set(h.groundColor.r * h.intensity + e * 0.4, h.groundColor.g * h.intensity + e * 0.4, h.groundColor.b * h.intensity + e * 0.4).multiplyScalar(0.33);
    s.pts.forEach((p, i) => { u.ePL.value[i].set(p.position.x, p.position.y, p.position.z, p.intensity * 0.2); u.ePLc.value[i].set(p.color.r, p.color.g, p.color.b); });
  }
}

// ———————————————————————————————— 受光小几何（碎石、瓦片、花瓣、叶）
const CH_V = NOISE + MOTION + /* glsl */`
uniform vec4 cS; uniform vec4 cR; varying float vCu;
mat3 rot(vec3 a, float t){ float c=cos(t),s=sin(t),d=1.-c; return mat3(c+a.x*a.x*d,a.x*a.y*d+a.z*s,a.x*a.z*d-a.y*s,a.x*a.y*d-a.z*s,c+a.y*a.y*d,a.y*a.z*d+a.x*s,a.x*a.z*d+a.y*s,a.y*a.z*d-a.x*s,c+a.z*a.z*d); }`;
const CH_VERT = /* glsl */`
  Pt q; bool on=birth(q); vCu=on?q.age/q.L:1.;
  if(!on) p=vec3(0.,-9999.,0.);
  else {
    vec3 w=where(q,q.age); float rest=gRest, fly=q.age-rest; float u=q.age/q.L; float s=mix(cS.x,cS.y,q.b.w*q.b.w)*smoothstep(0.,max(cS.z,1e-4),u)*(1.-smoothstep(1.-max(cS.w,1e-4),1.,u));
    vec3 ax=normalize(ball(vec3(q.b.x,q.b.y,1.),0.)+vec3(1e-3)); float an=q.a.w*6.283+fly*mix(cR.x,cR.y,q.b.z)*(q.b.x>.5?1.:-1.);
    mat3 R=rot(ax,an); if(cR.z>0.){ /* 花瓣：边落边荡，翻转忽快忽慢 */ float f=sin(fly*2.3+q.a.w*20.)*.8+sin(fly*1.1+q.a.x*9.); R=rot(ax,an+f); w+=vec3(cos(fly*1.7+q.a.w*20.),0.,sin(fly*1.3+q.a.x*17.))*cR.z*(fly/(fly+.8)); }
    if(rest>0.&&cR.w>0.){ float yw=q.a.w*6.283; mat3 F=mat3(cos(yw),0.,-sin(yw), sin(yw)*.12,1.,cos(yw)*.12, sin(yw),0.,cos(yw)); float k=smoothstep(0.,.12,rest)*cR.w; R=mat3(mix(R[0],F[0],k),mix(R[1],F[1],k),mix(R[2],F[2],k)); w.y+=.004; }
    vec3 st=vec3(1.,mix(.75,1.3,q.b.x),mix(.7,1.2,q.a.w)); p=w+R*(p*s*st); vec3 nn=R*(n/st); n=nn/max(length(nn),1e-4);
  }`;
const chunkGeos = {};
/** 一小块碎石：二十面体细分后按噪声削成多面，低模但棱角分明 */
function rockGeo(seed, flat = [1, 0.75, 0.85]) {
  const g = new THREE.IcosahedronGeometry(1, 1), P = g.attributes.position, R = rng(seed), pl = Array.from({ length: 9 }, () => ({ n: R.sphere(), d: R.range(0.55, 0.92) })), v = new THREE.Vector3();
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); for (const q of pl) { const d = v.dot(q.n) - q.d; if (d > 0) v.addScaledVector(q.n, -d); } P.setXYZ(i, v.x * flat[0], v.y * flat[1], v.z * flat[2]); }
  g.computeVertexNormals(); return g;
}
/** 弯曲薄片：花瓣/叶/瓦。w(v) 宽度曲线，bend 纵弯，cup 横弯，thick 厚度(瓦) */
function leafGeo({ nu = 4, nv = 6, w, len = 1, bend = 0.4, cup = 0.3, notch = 0 }) {
  const g = new THREE.PlaneGeometry(1, 1, nu, nv), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i) * 2, v = P.getY(i) + 0.5, W = w(v); let y = (v - 0.5) * len; if (notch) y -= notch * Math.exp(-x * x * 9) * v ** 6; P.setXYZ(i, x * W, (cup * x * x * W + bend * (v - 0.45) ** 2 * 1.6), y); }
  g.computeVertexNormals(); return g;
}
function chunkGeo(kind) {
  if (chunkGeos[kind]) return chunkGeos[kind];
  let g;
  if (kind === 'stone') g = rockGeo(3); else if (kind === 'wood') g = rockGeo(9, [0.16, 0.13, 1.1]); else if (kind === 'jade') g = rockGeo(21, [0.9, 0.35, 0.7]);
  else if (kind === 'tile') { const a = 0.9; g = new THREE.CylinderGeometry(1, 0.94, 1.3, 7, 1, true, 0, a * 2); g = new THREE.CylinderGeometry(1, 1, 1.1, 8, 1, false, 0, 1.9).translate(-0.62, 0, -0.45); const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), r = Math.hypot(x + 0.62, z + 0.45); if (r < 0.2) { P.setX(i, -0.62 + 0.55); P.setZ(i, -0.45 + 0.6); } } g = g.toNonIndexed(); g.computeVertexNormals(); }
  else if (kind === 'petal') g = leafGeo({ w: (v) => 0.42 * Math.sin(Math.PI * Math.min(1, 0.08 + v ** 0.75 * 0.86)) ** 0.7, len: 1.1, bend: 0.3, cup: 0.3, notch: 0.14 });
  else g = leafGeo({ nv: 8, w: (v) => 0.26 * Math.sin(Math.PI * clamp(v * 0.98 + 0.01)) ** 1.2, len: 1.6, bend: 0.32, cup: 0.55 });
  const s = sharedAttrs(); g.setAttribute('rnd', s.rnd); g.setAttribute('iid', s.iid); return (chunkGeos[kind] = g);
}
const LEAFY = { petal: 1, leaf: 1 };
export class Chunks {
  constructor(stage, kind = 'stone', preset = {}) {
    this.kind = kind; const leafy = LEAFY[kind];
    this.preset = { ...EMIT0, size: [0.03, 0.14], spin: [2, 9], colors: [0x8d8274, 0x5d5650], rough: 0.85, metal: 0, sss: 0, glow: 0, fade: [0.0, 0.12], flutter: 0, flat: 0, n: 60, ...preset };
    this.v = { ...motionU(), cS: { value: new THREE.Vector4() }, cR: { value: new THREE.Vector4() }, cA: { value: new THREE.Color() }, cB: { value: new THREE.Color() }, cM: { value: new THREE.Vector4() }, cG: { value: new THREE.Color() } };
    // 同一段 GLSL → 全部碎块共用一个着色程序，颜色与质感走 uniform
    this.mat = mat({
      side: THREE.DoubleSide, roughness: 0.8, iid: true, uniforms: this.v, vdecl: CH_V.replace(NOISE, ''), vert: CH_VERT, decl: 'uniform vec3 cA,cB,cG; uniform vec4 cM; varying float vCu;',
      surf: `float n1=fbm3(p*2.4+id*31.); float leaf=cM.z; vec3 base=mix(cA,cB,clamp(h11(id*91.3)*.8+(n1-.5)*1.1*(1.-leaf),0.,1.)); 
        base*=mix(.75+.5*vnoise(p*9.+id*13.),1.,leaf); float ve=leaf*(exp(-abs(p.x)*26.)*.35+.12*vnoise(vec3(p.x*30.-abs(p.x)*8.,p.z*5.,id*9.))); base*=1.-ve; base=mix(base,base*vec3(1.35,1.3,1.25),leaf*smoothstep(.1,-.5,p.z)*.6);
        s.col=base; s.rough=cM.x; s.metal=cM.y; s.emit+=cG*(exp(-vCu*cM.w)*smoothstep(.45,.75,n1)); s.emit+=base*uKeyCol*.20*leaf; /* 薄片透光 */`,
    });
    this.mesh = new THREE.InstancedMesh(chunkGeo(kind), this.mat, NMAX >> 2); const I = new THREE.Matrix4(); for (let i = 0; i < NMAX >> 2; i++) this.mesh.setMatrixAt(i, I);
    this.mesh.customDepthMaterial = this.mat.userData.depth; this.mesh.castShadow = !leafy; this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; this.root = this.mesh;
  }
  set(o = {}, c) {
    const p = (this.p = { ...this.preset, ...o }), v = this.v; setMotion(v, p, c);
    const s = pair(p.size), sp = pair(p.spin); v.cS.value.set(s[0], s[1], p.fade[0], p.fade[1]); v.cR.value.set(sp[0], sp[1], p.flutter, p.flat);
    v.cA.value.copy(rgb(p.colors[0])); v.cB.value.copy(rgb(p.colors[p.colors.length - 1])); v.cM.value.set(p.rough, p.metal, LEAFY[this.kind] ? 1 : 0, p.glowDecay ?? 4); const g = rgb(p.glowCol ?? 0xff7a20); v.cG.value.setRGB(g.r * p.glow, g.g * p.glow, g.b * p.glow);
    this.mat.userData.u.uSss.value.copy(rgb(p.sss)); this.mesh.count = Math.min(NMAX >> 2, Math.round(p.n * Math.max(0.6, Q.crowd))); this.root.visible = p.k > 0.0005 && this.mesh.count > 0; return this;
  }
  commit() {}
}

/** 把若干部件组成一个特效实体。parts: {名: Emitter|Chunks|{root,set,commit}} ; fn(o, c, parts) 每帧写参数。 */
export function combo(parts, fn) {
  const root = new THREE.Group(); for (const k in parts) root.add(parts[k].root);
  return { root, parts, set(o, c) { fn(o, c, parts); }, commit(t, c) { for (const k in parts) if (parts[k].root.visible) parts[k].commit?.(t, c); } };
}
/** 用一个预设直接登记成特效 */
export function definePreset(name, preset, tweak) {
  defineFx(name, (stage) => { const e = new Emitter(stage, preset); return { root: e.root, e, set(o, c) { e.set(tweak ? tweak(o, c, e) : o, c); }, commit: () => e.commit() }; });
}
/** 多种小几何按 kind 懒建 */
export function defineChunks(name, kinds, preset) {
  defineFx(name, (stage) => {
    const root = new THREE.Group(), m = {}; let cur = null;
    return { root, set(o, c) { const k = o.kind || kinds[0]; if (!m[k]) { m[k] = new Chunks(stage, k, { ...preset, ...(preset[k] || {}) }); root.add(m[k].root); } for (const q in m) m[q].root.visible = false; cur = m[k]; cur.set(o, c); } };
  });
}

// ———————————————————————————————— 现成的粒子特效
defineFx('emitter', (stage) => { const e = new Emitter(stage); return { root: e.root, set(o, c) { e.set(o, c); }, commit: () => e.commit() }; });

definePreset('sparks', { burst: true, at: 0, n: 260, life: [0.25, 1.1], speed: [1.5, 12], cone: 75, grav: 9, drag: 1.6, curl: 0.05, curlF: 2, floor: null, bounce: 0.45, fric: 0.7, sprite: 'spark', size: [0.004, 0.013], grow: [1, 0.9, 0.35], stretch: 0.03, colors: [0xfff2d0, 0xffb040, 0xd8380c], int: 14, fade: [0.01, 0.5], twinkle: 0.35, minPx: 0.75 });
definePreset('embers', { n: 130, shape: 'disc', area: 1.5, life: [2.2, 5], speed: [0.5, 1.6], cone: 22, grav: -0.25, drag: 0.5, curl: 0.42, curlF: 1.1, curlS: 0.5, wind: 0.25, sprite: 'spark', stretch: 0.022, size: [0.006, 0.017], grow: [0.7, 1, 0.3], colors: [0xffd890, 0xff8a2a, 0xb02408], int: 9, fade: [0.06, 0.5], twinkle: 0.7 });
definePreset('motes', { n: 220, shape: 'box', area: [10, 5, 10], life: [5, 11], speed: [0.01, 0.06], curl: 0.35, curlF: 0.5, curlS: 0.06, wind: 0.05, sprite: 'glow', size: [0.008, 0.03], colors: [0xffe6b8, 0xffdca0, 0xffe6b8], int: 1.2, fade: [0.25, 0.3], twinkle: 0.25, grow: [1, 1, 1], nearFade: 0.6 });
definePreset('swarm', { n: 90, shape: 'ball', area: 2, life: [3, 7], speed: [0.05, 0.25], curl: 0.9, curlF: 0.7, curlS: 0.22, sprite: 'glow', size: [0.025, 0.07], colors: [0xe8f0c0, 0xffd27a, 0xffb850], int: 5, fade: [0.2, 0.3], twinkle: 0.65, grow: [0.8, 1, 0.8] });
definePreset('snow', { center: true, n: 2200, shape: 'box', area: [18, 9, 18], life: [6, 12], speed: [0.5, 1.1], dir: [0, -1, 0], cone: 18, curl: 0.45, curlF: 0.45, curlS: 0.12, wind: 0.5, sprite: 'flake', size: [0.014, 0.036], colors: [0xf2f5fa], int: 2, add: 0, lit: 0.85, fade: [0.12, 0.12], grow: [1, 1, 1], stretch: 0.016, nearFade: 0.5, order: 9 });
definePreset('bubbles', { n: 90, shape: 'disc', area: 0.6, life: [2.5, 6], speed: [0.5, 1.3], cone: 14, grav: -0.35, drag: 0.7, curl: 0.16, curlF: 1.6, curlS: 0.6, sprite: 'bubble', size: [0.012, 0.075], grow: [0.4, 0.9, 1.25], colors: [0x9ed8dc, 0xb8e6e0, 0xcdf0ea], int: 0.9, add: 0.75, fade: [0.05, 0.12] });
definePreset('dust', { burst: true, at: 0, over: 0.12, n: 70, shape: 'ring', area: 0.4, tube: 0.12, life: [1.1, 3], speed: [1.5, 6.5], cone: 20, radial: 0.88, grav: -0.12, drag: 2.6, curl: 0.22, curlF: 0.9, curlS: 0.3, sprite: 'smoke', size: [0.35, 0.8], grow: [0.3, 1, 1.7], growAt: 0.35, colors: [0xccc6bc, 0xbdb8b2, 0xa9a8a8], int: 1.15, k: 0.62, add: 0, lit: 1, fade: [0.04, 0.8], spin: 0.35, soft: 0.35, noise: [1.7, 0.5, 0.35], order: 6 });
definePreset('smoke', { n: 46, shape: 'disc', area: 0.35, life: [2.4, 5], speed: [0.5, 1.3], cone: 18, grav: -0.18, drag: 0.5, curl: 0.3, curlF: 0.7, curlS: 0.25, wind: 0.3, sprite: 'smoke', size: [0.5, 1.05], grow: [0.35, 1, 2], growAt: 0.4, colors: [0x8f8a86, 0x86837f, 0x7c7c80], int: 1, k: 0.7, add: 0, lit: 1, fade: [0.12, 0.6], spin: 0.25, noise: [1.7, 0.46, 0.3], order: 7 });
defineChunks('debris', ['stone', 'tile', 'wood', 'jade'], {
  burst: true, at: 0, n: 70, life: [2.4, 4.5], speed: [2, 9], cone: 62, grav: 9.8, drag: 0.15, floor: 0, bounce: 0.32, fric: 0.55, shape: 'ball', area: 0.3, size: [0.025, 0.17], spin: [3, 14],
  stone: { colors: [0x9a8d7c, 0x5a5148], rough: 0.9 }, tile: { colors: [0x2f6f62, 0x1f4f5a], rough: 0.35, size: [0.05, 0.13] }, wood: { colors: [0x7a3a22, 0x3c2016], rough: 0.8, size: [0.06, 0.22] }, jade: { colors: [0xbfd8c4, 0x6fa58c], rough: 0.25, sss: 0x2f6f52 },
});
defineChunks('petals', ['petal'], { center: true, n: 420, shape: 'box', area: [9, 5, 8], life: [6, 11], speed: [0.1, 0.4], dir: [0, -1, 0], cone: 50, grav: 0.55, drag: 1.1, curl: 0.55, curlF: 0.5, curlS: 0.15, wind: 0.35, size: [0.045, 0.08], spin: [0.8, 3.2], flutter: 0.16, flat: 1, colors: [0xffd0cc, 0xf08a94], rough: 0.62, sss: 0xff8a90, fade: [0.03, 0.04] });
defineChunks('leaves', ['leaf'], { center: true, n: 200, shape: 'box', area: [9, 5, 8], life: [5, 9], speed: [0.1, 0.5], dir: [0, -1, 0], cone: 50, grav: 0.9, drag: 1.0, curl: 0.6, curlF: 0.45, curlS: 0.18, wind: 0.5, size: [0.06, 0.1], spin: [1, 4], flutter: 0.2, flat: 1, colors: [0x7fa04e, 0xd09a34], rough: 0.55, sss: 0x7a9a20, fade: [0.03, 0.04] });

defineFx('splash', (stage) => { // 水花：竖起的水珠冠 + 一层水雾
  const S = combo({
    crown: new Emitter(stage, { burst: true, over: 0.05, shape: 'ring', area: 0.35, tube: 0.08, n: 460, life: [0.5, 1.3], speed: [2.2, 6.2], cone: 16, radial: 0.3, grav: 9.8, drag: 0.5, sprite: 'drop', stretch: 0.017, size: [0.004, 0.017], grow: [1, 1, 0.7], colors: [0xe6f4f4, 0xcfe8ea, 0xb8dce0], int: 1.35, add: 0.25, lit: 0.85, fade: [0.01, 0.25], vary: 0.4 }),
    sheet: new Emitter(stage, { burst: true, over: 0.06, shape: 'ring', n: 150, life: [0.35, 0.95], cone: 12, radial: 0.24, grav: 9.8, drag: 0.6, sprite: 'smoke', stretch: 0.075, grow: [0.7, 1, 1.25], colors: [0xf2fafc], int: 1.9, add: 0.15, lit: 0.9, fade: [0.02, 0.75], noise: [2.4, 0.55, 1.2], order: 8 }),
    drops: new Emitter(stage, { burst: true, over: 0.09, shape: 'disc', area: 0.3, n: 120, life: [0.6, 1.5], speed: [1.6, 7.4], cone: 24, radial: 0.12, grav: 9.8, drag: 0.35, sprite: 'drop', stretch: 0.012, grow: [1, 1, 0.8], colors: [0xf0fafa], int: 1.5, add: 0.2, lit: 0.85, fade: [0.01, 0.2] }),
    mist: new Emitter(stage, { burst: true, over: 0.1, shape: 'disc', area: 0.4, n: 36, life: [0.8, 2], speed: [0.8, 3.4], cone: 40, radial: 0.35, grav: 1.4, drag: 2.2, sprite: 'smoke', size: [0.25, 0.6], grow: [0.35, 1, 1.6], colors: [0xeef8fb], int: 1.5, add: 0, lit: 1, fade: [0.05, 0.8], spin: 0.3, noise: [2.1, 0.5, 0.4], order: 7 }),
  }, (o, c, P) => { const { size = 1, k = 1, at = 0, pos, col } = o, a = { at, pos, seed: o.seed || 0, t: o.t }; const cs = col ? { colors: [col] } : {};
    P.crown.set({ ...a, ...cs, k: 0.8 * k, area: 0.35 * size, tube: 0.08 * size, speed: [2.2 * size ** 0.5, 6.2 * size ** 0.5], size: [0.003 * size ** 0.6, 0.011 * size ** 0.6], floor: o.floor === undefined ? null : o.floor, bounce: 0 }, c);
    P.sheet.set({ ...a, ...cs, k: 0.8 * k, area: 0.34 * size, tube: 0.05 * size, speed: [2.2 * size ** 0.5, 5.4 * size ** 0.5], size: [0.05 * size, 0.12 * size], softY: pt(pos).y - 0.05, soft: 0.1 * size }, c);
    P.drops.set({ ...a, ...cs, k, area: 0.3 * size, seed: a.seed + 3, speed: [1.6 * size ** 0.5, 7.4 * size ** 0.5], size: [0.007 * size ** 0.6, 0.022 * size ** 0.6], floor: o.floor === undefined ? null : o.floor, bounce: 0 }, c);
    P.mist.set({ ...a, ...cs, k: 0.28 * k, area: 0.4 * size, speed: [0.8 * size ** 0.5, 3.4 * size ** 0.5], size: [0.25 * size, 0.6 * size], softY: pt(pos).y - 0.05, soft: 0.2 * size }, c); });
  return S;
});
