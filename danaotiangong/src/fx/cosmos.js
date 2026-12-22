// 星空特效：meteor 流星, starfall 星星成串漏落, moon 月, planet 行星, galaxy 旋涡星系, godray 几何光柱。
// 全部是时间的纯函数：同样的参数与 t 得到同样的画面。
import * as THREE from 'three';
import { defineFx } from '../engine/registry.js';
import { fx } from '../engine/mat.js';
import { U } from '../engine/globals.js';
import { makeMoon, makePlanet, makeGalaxy } from '../engine/sky.js';

const v3 = (p) => (p.isVector3 ? p : new THREE.Vector3(...p));
const col = (u, c, k = 1) => { Array.isArray(c) ? u.value.setRGB(...c) : u.value.set(c); u.value.multiplyScalar(k); };

// —— 天体：参数同 sky.js 的 setBody（dir+size 无穷远，或 pos+r 世界坐标），每帧先回默认再套
for (const [name, mk] of [['moon', makeMoon], ['planet', makePlanet], ['galaxy', makeGalaxy]]) {
  defineFx(name, (stage) => { const m = mk(stage), root = new THREE.Group(); m.renderOrder = name === 'galaxy' ? -902 : -901; root.add(m); return { root, mesh: m, reset() { const d = m.userData.def; if (d) for (const k in d) d[k]?.clone ? m.u[k].value.copy(d[k]) : (m.u[k].value = d[k]); else { m.userData.def = {}; for (const k in m.u) if (k !== 'uTime' && k !== 'tM') m.userData.def[k] = m.u[k].value?.clone ? m.u[k].value.clone() : m.u[k].value; } }, set(o) { m.setBody(o); } }; });
}

/** 一束面向镜头的拖尾：aP 随机种子，头尾位置由 vert 片段算出。写 vec3 H(头) T(尾) float w(半宽,米) float k(亮度) */
function streaks(n, body, uniforms) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: n }, (_, i) => i)), 1)); g.instanceCount = n;
  const u = { ...U, ...uniforms };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, side: THREE.DoubleSide,
    vertexShader: `attribute float aP; uniform vec2 uRes; varying vec2 q; varying float vK, vS, vH; float h(float n){ return fract(sin(n*127.1+311.7)*43758.5453); } ${Object.keys(uniforms).map((k) => `uniform ${uniforms[k].value?.isVector3 || uniforms[k].value?.isColor ? 'vec3' : 'float'} ${k};`).join(' ')}
      void main(){ vec3 H=vec3(0.),T=vec3(0.,-1.,0.); float w=.1,k=1.; vS=0.; float i=aP; ${body}
        vec4 a=viewMatrix*vec4(T,1.),b=viewMatrix*vec4(H,1.); vec4 ca=projectionMatrix*a,cb=projectionMatrix*b; if(k<=0.||a.z>-.05||b.z>-.05){ gl_Position=vec4(9.,9.,9.,1.); vK=0.; q=vec2(0.); vH=1.; return; }
        /* 屏幕空间展开；头部留出光团的余量，远处不细于 0.7 像素 */
        vec2 as=vec2(uRes.x/uRes.y,1.); vec2 sa=ca.xy/ca.w*as,sb=cb.xy/cb.w*as; vec2 d=sb-sa; float L=length(d); d=L>1e-5?d/L:vec2(0.,1.); vec2 nr=vec2(-d.y,d.x); float ra=w*projectionMatrix[1][1]/cb.w; float mn=1.6/uRes.y; float kk=min(1.,ra/mn); ra=max(ra,mn); float R=ra*4.; float along=mix(-R,L+R,position.x); vec2 s=sa+d*along+nr*position.y*R; float f=clamp(along/max(L,1e-5),0.,1.); vec4 c=mix(ca,cb,f); gl_Position=vec4(s/as*c.w,c.z,c.w); q=vec2(along/ra,position.y*4.); vH=L/ra; vK=k*kk; }`,
    fragmentShader: `uniform vec3 uCol,uHot; varying vec2 q; varying float vK, vS, vH; void main(){ float x=q.x-vH; float f=clamp(q.x/max(vH,1e-3),0.,1.); float r=length(vec2(x,q.y)); float wd=mix(.25,.8,f); float tail=exp(-q.y*q.y/(wd*wd))*pow(f,1.8)*(x<0.?1.:exp(-x*x)); float hd=exp(-r*r*1.1)*1.6+.12*exp(-r*1.1); float ed=1.-smoothstep(2.6,4.,max(abs(q.y),x)); vec3 c=mix(uCol,uHot,clamp(f*f*.55+hd*.6,0.,1.))*tail+uHot*hd; float sp=vS*(exp(-abs(x)*2.6)*exp(-abs(q.y)*.6)+exp(-abs(q.y)*2.6)*exp(-abs(x)*.6))*.5; c+=uHot*sp; gl_FragColor=vec4(c*vK*ed,0.); }`,
  }));
  m.frustumCulled = false; m.renderOrder = 5; m.u = u; return m;
}

/**
 * meteor 单颗：{ from, to, u: 0..1 进度, len 拖尾占全程比例 .25, w 半宽(米), int, col 尾色, hot 头色 }
 * meteor 流星雨：{ n: 数量(≤48), t: 秒, center, spread, dir: 坠落方向, dist: 每颗划过的距离, rate: 每颗的周期(秒), life: 划过用时, seed, … }
 */
defineFx('meteor', () => {
  const root = new THREE.Group(), u = { uFrom: { value: new THREE.Vector3() }, uTo: { value: new THREE.Vector3() }, uDirM: { value: new THREE.Vector3() }, uSpr: { value: new THREE.Vector3() }, uT: { value: 0 }, uLen: { value: 0.25 }, uW: { value: 1 }, uInt: { value: 1 }, uN: { value: 0 }, uRate: { value: 4 }, uLife: { value: 1 }, uDist: { value: 100 }, uSeed: { value: 0 }, uCol: { value: new THREE.Color() }, uHot: { value: new THREE.Color() } };
  const m = streaks(48, `if(uN<.5){ if(i>.5) k=0.; else { float a=clamp(uT,0.,1.); H=mix(uFrom,uTo,a); T=mix(uFrom,uTo,max(a-uLen*smoothstep(0.,.25,a),0.)-1e-4); w=uW; k=uInt*smoothstep(0.,.08,a)*(1.-smoothstep(.72,1.,a)); } }
    else { if(i>=uN) k=0.; else { float r=uRate*(.7+.6*h(i+uSeed)); float x=uT/r+h(i*3.1+uSeed+.5); float c=floor(x); float f=(x-c)*r/(uLife*(.7+.6*h(i+9.+uSeed))); float s=i*7.3+c*13.7+uSeed; if(f>1.) k=0.; else { vec3 P=uFrom+(vec3(h(s),h(s+1.),h(s+2.))*2.-1.)*uSpr; float D=uDist*(.5+h(s+3.)); H=P+uDirM*D*f; T=P+uDirM*D*max(f-uLen,-.001); float z=pow(h(s+4.),3.); w=uW*(.35+z); k=uInt*(.25+z*1.6)*smoothstep(0.,.15,f)*(1.-smoothstep(.6,1.,f)); } } }`, u);
  root.add(m);
  return { root, set(o) { const c = v3(o.from || o.center || [0, 60, -200]); u.uFrom.value.copy(c); u.uTo.value.copy(v3(o.to || [c.x - 80, c.y - 40, c.z])); u.uDirM.value.copy(v3(o.dir || [-0.8, -0.45, 0.1])).normalize(); u.uSpr.value.copy(v3(o.spread || [160, 40, 60])); u.uN.value = o.n || 0; u.uT.value = o.n ? (o.t ?? 0) + 100 : (o.u ?? 0.5); u.uLen.value = o.len ?? (o.n ? 0.5 : 0.25); u.uW.value = o.w ?? 0.5; u.uInt.value = o.int ?? 4; u.uRate.value = o.rate ?? 5; u.uLife.value = o.life ?? 0.9; u.uDist.value = o.dist ?? 90; u.uSeed.value = o.seed ?? 0; col(u.uCol, o.col ?? 0x5f9fd8); col(u.uHot, o.hot ?? 0xfff2dc); } };
});

/**
 * starfall：星星从高空一点成串漏落、拖着短尾，落到半途一颗颗熄灭。
 * { from: 漏口, t: 秒, dur: 漏多久, n: 颗数(≤260), life: 每颗下落秒数, fall: 下落总距离, spread: 散开半径, sway: 飘摆, dir: 倾斜(附加水平速度), w 半宽(米), int, col, hot, seed }
 */
defineFx('starfall', () => {
  const root = new THREE.Group(), u = { uFrom: { value: new THREE.Vector3() }, uDirM: { value: new THREE.Vector3() }, uT: { value: 0 }, uDur: { value: 6 }, uN: { value: 160 }, uLife: { value: 3 }, uFall: { value: 60 }, uSpr: { value: 6 }, uSway: { value: 1 }, uW: { value: 0.2 }, uInt: { value: 3 }, uSeed: { value: 0 }, uCol: { value: new THREE.Color() }, uHot: { value: new THREE.Color() } };
  const m = streaks(260, `if(i>=uN) k=0.; else { float t0=uDur*(i+h(i+uSeed)*3.)/uN; float g=floor(i/9.); float lf=uLife*(.75+.5*h(i*2.3+uSeed)); float f=(uT-t0)/lf; if(f<=0.||f>=1.) k=0.; else {
      float an=h(g*5.1+uSeed)*6.283+(h(i+4.)-.5)*1.3; float rr=uSpr*sqrt(h(g*3.7+1.+uSeed)*.7+h(i*1.9)*.3); vec3 out_=vec3(cos(an),0.,sin(an))*rr; vec3 tn=vec3(-out_.z,0.,out_.x); float z=pow(h(i*7.7+uSeed),4.); float fa=uFall*(.55+.6*h(i*1.3+uSeed));
      #define AT(x) (uFrom+out_*(1.-exp(-(x)*2.6))+uDirM*uFall*(x)+vec3(0.,-fa*((x)*.35+(x)*(x)*.65),0.)+tn*sin((x)*5.+g)*.12*uSway)
      H=AT(f); T=AT(max(f-.07-.07*z,0.)-1e-4); w=uW*(.4+1.1*z); float die=.55+.4*h(i*9.1); float tw=.7+.3*sin(uT*(17.+9.*h(i))+i*4.); k=uInt*(.75+z*1.8)*smoothstep(0.,.05,f)*(1.-smoothstep(die-.1,die,f))*tw; float dq=(f-die+.05)*28.; k+=uInt*.9*exp(-dq*dq); vS=.3+z; } }`, u);
  root.add(m);
  return { root, set(o) { u.uFrom.value.copy(v3(o.from || [0, 60, -60])); u.uDirM.value.copy(v3(o.dir || [0, 0, 0])); u.uT.value = o.t ?? 0; u.uDur.value = o.dur ?? 6; u.uN.value = Math.min(260, o.n ?? 160); u.uLife.value = o.life ?? 3; u.uFall.value = o.fall ?? 60; u.uSpr.value = o.spread ?? 6; u.uSway.value = o.sway ?? 1; u.uW.value = o.w ?? 0.14; u.uInt.value = o.int ?? 3; u.uSeed.value = o.seed ?? 0; col(u.uCol, o.col ?? 0xffb050); col(u.uHot, o.hot ?? 0xfff0d0); } };
});

/**
 * godray 几何光柱：从 from 指向 to 的一组锥形光束，适合云隙、窗格、藻井。
 * { from, to, r0 起点半径, r1 终点半径, n: 束数(≤12), fan: 束的散布(占半径比例), int, col, dust: 光里浮尘与条纹 0..1, seed }
 */
defineFx('godray', () => {
  const root = new THREE.Group(), N = 12, g0 = new THREE.CylinderGeometry(1, 1, 1, 40, 12, true); g0.translate(0, 0.5, 0);
  const u = { uCol: { value: new THREE.Color() }, uR: { value: new THREE.Vector4(1, 3, 20, 0.6) }, uDustK: { value: 0.6 }, uSeed: { value: 0 } };
  const g = new THREE.InstancedBufferGeometry().copy(g0); g.setAttribute('iid', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: N }, (_, i) => i)), 1));
  const hd = 'float hs(float n){ return fract(sin(n*127.1+311.7)*43758.5453); }';
  const m = new THREE.Mesh(g, fx({ iid: true, side: THREE.DoubleSide, uniforms: u, vdecl: `uniform vec4 uR; uniform float uSeed; ${hd}`, decl: `uniform vec3 uCol; uniform vec4 uR; uniform float uDustK,uSeed; ${hd}`,
    vs: `float s=id*3.7+uSeed; float an=hs(s)*6.283,rr=sqrt(hs(s+1.))*uR.w; float th=id<.5?1.-uR.w*.45:mix(.12,.42,hs(s+2.)); vec2 c=vec2(cos(an),sin(an))*rr*(id<.5?0.:1.); float R=mix(uR.x,uR.y,p.y); p=vec3((c.x+p.x*th)*R,p.y*uR.z,(c.y+p.z*th)*R);`,
    fs: `float y=vPos.y; float nv=abs(dot(normalize(vNW),vView)); float s=vId*3.7+uSeed; float sh=pow(nv,2.4); float br=.45+.55*sin(uTime*(.25+.3*hs(s+5.))+s*9.); a=1.; float d=vnoise(vWPos*.9+vec3(0.,uTime*.12,uTime*.05))*.6+vnoise(vWPos*2.7-vec3(uTime*.08,0.,0.))*.4; float mo=pow(vnoise(vWPos*9.+vec3(uTime*.25,uTime*.13,0.)),9.)*6.; col=uCol*sh*(vId<.5?.55:.8*br)*smoothstep(0.,.06,y)*pow(1.-y,1.3)*(mix(1.,d*1.7,uDustK)+mo*uDustK); col*=smoothstep(.5,3.,length(cameraPosition-vWPos));` }));
  m.frustumCulled = false; m.renderOrder = 6; root.add(m); const Y = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3();
  return { root, set(o) { const a = v3(o.from || [0, 20, 0]), b = v3(o.to || [0, 0, 0]); d.copy(b).sub(a); const L = d.length() || 1; m.position.copy(a); m.quaternion.setFromUnitVectors(Y, d.divideScalar(L)); u.uR.value.set(o.r0 ?? 1, o.r1 ?? 3, L, o.fan ?? 0.6); g.instanceCount = Math.max(1, Math.min(N, o.n ?? 7)); u.uDustK.value = o.dust ?? 0.6; u.uSeed.value = o.seed ?? 0; col(u.uCol, o.col ?? 0xffe0a8, (o.int ?? 1) * 0.6); } };
});
