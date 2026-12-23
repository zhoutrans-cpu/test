// 第六幕（下）　还：6-6 至 6-9。从愤怒到狂喜，到一个安静的动作
import * as THREE from 'three';
import { V, at, kf, hit, win, lerp, clamp, smooth, wob, hash } from '../lib/util.js';
import { defineFx } from '../engine/registry.js';
import { fx, mat } from '../engine/mat.js';
import { lamps, worlds } from '../sets/kit/lamp.js';
import '../sets/lingxiao.js';
import { LX } from '../sets/kit/lx_mats.js';
import '../sets/pantao.js';
import '../sets/longgong.js';
import '../fx/index.js';
import '../cast/wukong.js';
import '../cast/yudi.js';
import '../cast/taibai.js';
import '../cast/xianguan.js';
import '../cast/longwang.js';
import '../cast/haizi.js';
import { wk, taibai, idle, blink, cv, mixCam, bareHands, FACE_PARTS } from './common.js';

// ———————————————————————————————— 本幕的小道具
/** 桃柄底下垂着的那道细光，和它落在地上的一小汪亮。{ p 光从哪儿垂下, len, w 底半宽, k, pool 地上那汪亮的半径（0 不画） } */
defineFx('a6_xian', () => {
  const root = new THREE.Group(), U = { uA: { value: new THREE.Vector4() }, uW: { value: 0.1 } }, m = fx({ side: THREE.DoubleSide, uniforms: U, vdecl: 'uniform vec4 uA; uniform float uW; varying float vY;', decl: 'varying float vY;',
    vs: '{ float y=uv.y; vY=y; vec3 q=uA.xyz-vec3(0.,uA.w*y,0.); vec3 v=cameraPosition-q; vec3 sd=normalize(vec3(v.z,0.,-v.x)+vec3(1e-5,0.,0.)); float wpp=2.*length(v)/(projectionMatrix[1][1]*max(uRes.y,1.)); float w=max(mix(.006,uW,y),wpp*2.2); p=q+sd*(uv.x-.5)*2.*w; }',
    fs: 'float x=abs(vUv.x-.5)*2.; float e=max(0.,1.-x); float mo=vnoise(vec3(vUv.x*3.,vY*60.-uTime*.25,1.)); col=vec3(1.,.90,.68)*(e*e*.55+exp(-x*x*26.)*.8)*(.75+.5*mo)*smoothstep(0.,.004,vY); a=1.;' }), g = new THREE.PlaneGeometry(1, 1, 1, 40);
  const mp = fx({ fs: 'vec2 q=vPos.xz; float d=dot(q,q); if(d>1.) discard; float e=1.-d; col=vec3(1.,.90,.68)*(e*e*.40+exp(-d*7.)*.55); a=1.;' }), q = new THREE.Mesh(g, m), pool = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), mp); q.frustumCulled = pool.frustumCulled = false; q.renderOrder = 6; pool.renderOrder = 4; root.add(q, pool);
  return { root, set({ p, len = 40, w = 0.12, k = 1, pool: r = 0 }) { m.uniforms.uA.value.set(p.x, p.y, p.z, len); m.uniforms.uW.value = w; m.uniforms.uK.value = k; pool.visible = r > 0; mp.uniforms.uK.value = k; pool.position.set(p.x, p.y - len, p.z); pool.scale.setScalar(r || 1); } };
});
/** 压在白玉里的那颗大桃灯：玉有多厚，光就糊多少。画在御座侧面的玉板上，桃身亮，断枝和两片叶子是透出来的影子。{ p 板心, yaw 朝外, w h 板的大小（米）, r 桃半径, k 亮度 } */
defineFx('a6_yu', () => {
  const uS = { value: new THREE.Vector3(1, 1, 0.1) }, m = fx({ add: false, uniforms: { uS }, decl: 'uniform vec3 uS; float seg(vec2 p,vec2 a,vec2 b){ vec2 d=b-a; return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.)); } float leaf(vec2 p,vec2 a,float g,float l){ p-=a; float c=cos(g),s=sin(g); p=vec2(c*p.x+s*p.y,-s*p.x+c*p.y); float x=clamp(p.x/l,0.,1.); return abs(p.y)-l*.24*sin(3.1416*pow(x,.8))+max(0.,abs(p.x-l*.5)-l*.5); }',
    fs: `vec2 q=(vUv-.5)*uS.xy/uS.z; q.y+=.28; q+=(vec2(vnoise(vec3(q*2.6,1.)),vnoise(vec3(q*2.6,7.)))-.5)*.10; float t=clamp(-q.y,0.,1.4); float d=length(vec2(q.x*(1.+.34*t*t),q.y*(1.-.12*t)))-1.; float body=1.-smoothstep(-.20,.12,d); float cr=exp(-pow((q.x-.10-.22*cos(q.y*1.5))*7.,2.))*smoothstep(-.9,.2,q.y)*body;
      float tw=min(seg(q,vec2(.02,.92),vec2(.10,1.24)),seg(q,vec2(.10,1.24),vec2(-.52,1.40))); float lf=min(leaf(q,vec2(.10,1.22),.12,.95),leaf(q,vec2(-.16,1.30),2.75,.80)); float sh=max(1.-smoothstep(.02,.12,tw),1.-smoothstep(-.03,.07,lf));
      float v=.82+.36*fbm3(vec3(q*1.7,3.)); float edge=smoothstep(0.,.10,vUv.x)*smoothstep(0.,.10,1.-vUv.x)*smoothstep(0.,.10,vUv.y)*smoothstep(0.,.10,1.-vUv.y); float g=exp(-max(d,0.)*1.5);
      col=(vec3(1.,.84,.55)*body*(.95+.65*exp(-dot(q,q)*1.6))*(1.-.34*cr)+vec3(1.,.72,.38)*g*.46*(1.-body))*(1.-.80*sh*(1.-body*.5))*v*edge; a=clamp(.55*sh+.75*body+.4*g,0.02,1.)*edge; col/=max(a,.02); /* 混合时还要乘一次 a */` }), q = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); q.frustumCulled = false; q.renderOrder = 3;
  return { root: q, set({ p, yaw = 0, w = 1, h = 0.3, r = 0.13, k = 1 }) { q.position.copy(p); q.rotation.y = yaw; q.scale.set(w, h, 1); uS.value.set(w, h, r); m.uniforms.uK.value = k; } };
});
/** 玉帝站直以后的下裳。雕好的衮服大摆是铺在御座台阶上的，人站到一边去，那一堆就像搭着的布；这件垂到地：前后蔽膝、两侧直褶、一道泥金底边。{ p 腰心, h 腰到地的高, sway 弧度 } */
defineFx('a6_chang', () => {
  const N = 96, M = 22, P = [], T = [], I = [], B = []; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const v = j / M, a = (i / N) * Math.PI * 2, f = Math.sin(a), fr = Math.pow(Math.max(0, Math.abs(Math.cos(a))), 6), pl = Math.abs(((i / N) * 26) % 1 - 0.5) * 2, r = lerp(0.165, 0.315, Math.pow(v, 0.72)) + (1 - fr) * 0.030 * (pl - 0.5) * Math.sqrt(v), tail = Math.pow(v, 6) * 0.05; P.push(f * (r + tail), -v, Math.cos(a) * (r * 0.80 + tail + (Math.cos(a) < 0 ? 0.10 * v * v : 0))); T.push(i / N, v); B.push(lerp(0.45, 1, lerp(pl, 1, fr)), 0.5, 0, 0); }
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); g.computeVertexNormals();
  const m = mat({ color: 0x100e14, roughness: 0.62, rim: 1.1, side: THREE.DoubleSide, surf: 'float a=uv.x, v=uv.y, fr=min(a,1.-a); float bib=1.-smoothstep(.066,.070,fr); s.col=mix(s.col,vec3(.24,.035,.022),bib); float e=max((1.-smoothstep(.004,.007,abs(fr-.068))),smoothstep(.945,.952,v)*(1.-smoothstep(.985,.99,v))); float hw=smoothstep(.72,.60,abs(fract(v*7.+.5)-.5)*2.)*bib*step(.12,v)*step(v,.9); vec2 q=vec2(fr*15.,fract(v*7.)-.5); float ring=1.-smoothstep(.03,.06,abs(length(q)-.30)); e=max(e,ring*bib*.8*step(.10,v)*step(v,.93)); s.col=mix(s.col,vec3(.62,.42,.15),e*.85); s.metal=e*.75; s.rough=mix(s.rough,.36,e); float fold=.6+.4*sin(a*163.4); s.col*=mix(.75+.35*fold,1.,bib);' }), q = new THREE.Mesh(g, m); q.castShadow = q.receiveShadow = true; q.frustumCulled = false;
  return { root: q, set({ p, h = 1.1, yaw = 0 }) { q.position.copy(p); q.rotation.y = yaw; q.scale.set(1, h, 1); } };
});
/** 家那个方向的黑：一大团没有星的地方，盖住远处的星与灯，边上化开。{ p, s:[半宽,半高], k, flat 平铺在地上（脚底下那一小团接触影，同一份着色程序） } */
defineFx('a6_hei', () => {
  const m = fx({ add: false, fs: 'vec2 q=vPos.xy; float d=length(q); float n=fbm3(vec3(q*1.6,3.))-.5; a=smoothstep(1.,.35,d+n*.55); col=vec3(.006,.008,.018);' }), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; q.renderOrder = 8;
  return { root: q, set({ p, s = [1, 1], k = 1, flat = false }) { q.position.set(...(p.isVector3 ? p.toArray() : p)); q.rotation.x = flat ? -Math.PI / 2 : 0; q.scale.set(s[0], s[1], 1); m.uniforms.uK.value = k; } };
});

/** 小世界里的一扇窗：土墙、木框、两扇糊纸的格子窗。孩子的脸就在这儿拍特写，所以用受光的材质，桃光能在窗框和他脸上落下同一道影子。{ p, yaw, s, open 0–1 两扇窗推开, frost 0–1 霜 }；shut(q, d, out) 取窗板内侧一点（q ±1 左右，d 离合页多远），手推在那儿 */
defineFx('a6_chuang', () => {
  const root = new THREE.Group(), uF = { value: 1 }, FR = 'float fr=smoothstep(.30,.95,n.y*.45+fbm3(p*vec3(7.,9.,7.))*.95)*uFrost; s.col=mix(s.col,vec3(.60,.72,.90),fr*.62); s.rough=mix(s.rough,.5,fr);', M = (color, surf, o = {}) => mat({ color, roughness: 0.9, rim: 0.3, decl: 'uniform float uFrost;' + (o.d || ''), surf: surf + FR, uniforms: { uFrost: uF, ...o.u } });
  const wall = M(0x9a8d7a, 'float a=fbm3(p*vec3(2.4,3.1,2.4)), b=vnoise(p*34.), st=smoothstep(.74,.82,vnoise(vec3(p.x*34.+p.y*16.,p.y*150.,3.)))*smoothstep(.45,.6,vnoise(p*6.)); s.col*=.66+.5*a+.10*b; s.col=mix(s.col,vec3(.50,.42,.30),st*.14); s.h=a*.012+b*.0011+st*.0002;');
  const W = (ax) => M(0x5c4a38, 'float g=vnoise(p*uAx), g2=vnoise(p*uAx*2.7+4.); s.col*=.62+.55*g+.22*g2; s.h=g*.0011+g2*.0004; s.rough=.72;', { d: 'uniform vec3 uAx;', u: { uAx: { value: new THREE.Vector3(...ax) } } }), wx = W([5, 95, 95]), wy = W([95, 5, 95]);
  const paper = M(0xe4d6b6, 'float q=fbm3(p*vec3(9.,9.,3.)+2.), k=vnoise(p*31.); s.col*=.84+.10*k+.16*q; vec2 b=min(abs(p.xy),abs(abs(p.xy)-vec2(.09,.14))); s.col*=mix(.62,1.,smoothstep(.005,.012,min(b.x,b.y)));'), inn = mat({ color: 0x070504, roughness: 1, rim: 0, side: THREE.BackSide }); paper.side = THREE.DoubleSide;
  const B = (w, h, d, x, y, z, m, g = root) => { const e = 0.005, a = w / 2 - e, b = h / 2 - e, ge = new THREE.ExtrudeGeometry(new THREE.Shape([[-a, -b], [a, -b], [a, b], [-a, b]].map((v) => new THREE.Vector2(...v))), { depth: d - 2 * e, bevelThickness: e, bevelSize: e, bevelSegments: 2 }); ge.translate(0, 0, -d / 2 + e); const o = new THREE.Mesh(ge, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const P = (a) => a.map((v) => new THREE.Vector2(...v)), sp = new THREE.Shape(P([[-3.4, -1.6], [3.4, -1.6], [3.4, 1.4], [-3.4, 1.4]])); sp.holes.push(new THREE.Path(P([[-0.4, -0.3], [-0.4, 0.3], [0.4, 0.3], [0.4, -0.3]]))); const wq = new THREE.Mesh(new THREE.ExtrudeGeometry(sp, { depth: 0.1, bevelEnabled: false }), wall); wq.position.z = -0.05; wq.castShadow = wq.receiveShadow = true; root.add(wq);
  B(0.96, 0.075, 0.17, 0, 0.335, 0.02, wx); B(1.04, 0.07, 0.26, 0, -0.335, 0.06, wx); B(0.065, 0.62, 0.15, -0.42, 0, 0.02, wy); B(0.065, 0.62, 0.15, 0.42, 0, 0.02, wy); const room = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.2, 1.5), inn); room.position.set(0, 0, -0.80); root.add(room); // 屋里：一间没点灯的黑屋
  const sh = [-1, 1].map((q) => { const g = new THREE.Group(); g.position.set(q * 0.40, 0, 0.07); root.add(g); const pp = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.56), paper); pp.position.set(-q * 0.195, 0, -0.004); pp.castShadow = true; /* 纸不接影：掠射光下影子图会在纸上刻出一圈圈细纹 */ g.add(pp); for (const y of [-0.278, 0.278]) B(0.40, 0.042, 0.03, -q * 0.195, y, 0, wx, g); for (const x of [0.012, 0.378]) B(0.036, 0.6, 0.03, -q * x, 0, 0, wy, g); for (const y of [-0.14, 0, 0.14]) B(0.36, 0.013, 0.014, -q * 0.195, y, 0.004, wx, g); for (const x of [0.105, 0.195, 0.285]) B(0.013, 0.54, 0.014, -q * x, 0, 0.004, wy, g); return g; });
  const f = { root, set({ p, yaw = 0, s = 1, open = 0, frost = 1 }) { root.position.set(p.x, p.y, p.z); root.rotation.y = yaw; root.scale.setScalar(s); sh[0].rotation.y = -open * 2.0; sh[1].rotation.y = open * 1.8; uF.value = frost; } };
  return f;
});

/** 灯河：从凌霄殿的破顶涌出来，往上拐两道弯，越走越朝镜头这边来。HE(u) 河心第 u 段（0 洞口，1 天边）；{ head 0–1 流到哪儿了, k }。洞口那一段最密最亮，像从泉眼里顶出来 */
const HE = (u) => V(42 * Math.sin(u * 5.9) * smooth(u / 0.30) * (0.75 + 0.5 * u), 28 + 100 * u, -5.5 + 62 * u * u);
defineFx('a6_he', () => {
  const n = 3000, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const S = new Float32Array(n * 4); for (let i = 0; i < n; i++) S.set([hash(i * 1.71), hash(i * 3.37), hash(i * 5.93), hash(i * 8.11)], i * 4); g.setAttribute('aS', new THREE.InstancedBufferAttribute(S, 4)); g.instanceCount = n;
  const m = fx({ uniforms: { uH: { value: 0 } }, vdecl: 'attribute vec4 aS; uniform float uH; varying vec3 vC;', decl: 'varying vec3 vC;', vs: `{ float s=max(uH-.02,0.)*pow(aS.x,1.12), age=uH-s; vec3 b=vec3(42.*sin(s*5.9)*smoothstep(0.,.30,s)*(.75+.5*s),28.+100.*s,-5.5+62.*s*s); float a=aS.y*6.2832+s*9.+uTime*.6, r=(2.6+12.*smoothstep(0.,.5,s)+5.*age)*pow(aS.z,.72); b+=vec3(cos(a)*r,sin(a*1.3+2.)*r*.55,sin(a)*r);
      vec3 z=normalize(cameraPosition-b), x=normalize(cross(vec3(0.,1.,0.),z)), y=cross(z,x); float big=aS.w>.93?1.9:1., sz=(.46+.62*aS.w*aS.w)*big*(1.+.5*s); p=b+(x*position.x+y*position.y)*sz*2.1; float c=fract(aS.w*7.13); vC=(c<.62?vec3(1.,.88,.64):c<.82?vec3(1.,.70,.66):vec3(.70,.86,1.))*(.22+.60*aS.y*aS.y+.35*step(.93,aS.w))*(1.+.7*smoothstep(.30,0.,s))*smoothstep(-.005,.02,s)*smoothstep(0.,.02,age+.012); }`,
    fs: 'float d=length(vUv-.5)*2.; if(d>1.) discard; col=vC*(smoothstep(.42,.24,d)*1.6+pow(1.-d,2.5)*.42); a=1.;' }), q = new THREE.Mesh(g, m); q.frustumCulled = false; q.renderOrder = 6;
  return { root: q, set({ head = 1, k = 1 }) { m.uniforms.uH.value = head; m.uniforms.uK.value = k; } };
});
/** 殿外大远景的补妆：外墙那几条通长的灯屏蒙上一层格心，上暗下亮，像真有窗棂；破口一圈白玉断碴，内侧被殿里的光照透；洞口往上一团暖雾。{ k 破口的光 } */
defineFx('a6_wai', () => {
  const root = new THREE.Group(), Z = 26, X = 14.5, ge = fx({ add: false, side: THREE.DoubleSide, uniforms: { uS: { value: new THREE.Vector2(1, 1) } }, decl: 'uniform vec2 uS;', fs: `vec2 q=(vUv-.5)*uS; float h=vUv.y; vec2 c=vec2(q.x/1.0,q.y/1.0); vec2 d1=abs(fract(vec2(c.x+c.y*.577,c.x-c.y*.577)*1.0)-.5); float lt=min(min(d1.x,d1.y),abs(fract(c.x+.5)-.5)); float w=.13; float bar=1.-smoothstep(w,w+.06,lt);
      float rail=step(abs(fract(h*3.)-.5)*2.,.0)+smoothstep(.40,.42,abs(fract(q.x/2.2+.5)-.5)); float ban=step(h,.24)+step(abs(h-.62),.018)+step(.94,h); float solid=clamp(max(max(bar*.72,rail),ban),0.,1.);
      float dim=mix(.30,.78,smoothstep(.20,1.,h)); a=max(solid*.94,dim); col=vec3(.012,.012,.022);` });
  const pane = (w, h, x, y, z, ry) => { const m = ge.clone(); m.uniforms = { ...ge.uniforms, uS: { value: new THREE.Vector2(w, h) } }; const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.position.set(x, y, z); q.rotation.y = ry; q.renderOrder = 4; root.add(q); }; pane(2 * X + 2.4, 13, 0, 6.6, Z + 1.32, 0); pane(48, 13, X + 1.34, 6.6, Z - 24, Math.PI / 2);
  // 断碴：一圈三棱的白玉片，朝外翻着，长短不齐
  const n = 19, P = [], N = [], B = [], I = []; const A = V(), T = V(), O = V(); for (let i = 0; i < n; i++) { const a = ((i + 0.6 * (hash(i * 1.3) - 0.5)) / n) * Math.PI * 2, R = 6.2 + 1.0 * hash(i * 2.7), y = 26.8 + 5.4 * Math.sqrt(Math.max(0, 1 - (R / 8.3) ** 2)) - 0.5, h = 1.2 + 3.0 * hash(i * 3.9) ** 1.4, w = 0.75 + 0.75 * hash(i * 5.1), out = 0.25 + 0.7 * hash(i * 6.7), tw = (hash(i * 8.3) - 0.5) * 0.9; O.set(Math.cos(a), 0, Math.sin(a)); T.set(-O.z, 0, O.x); const b = [[-w, 0, 0.28], [w, 0, 0.28], [w * 0.8, 0, -0.28], [-w * 0.8, 0, -0.28], [tw * w, h, out * h]].map(([u, v, o]) => A.set(0, 0, 0).addScaledVector(O, R + o).addScaledVector(T, u).add(V(0, y + v, -5.5)).toArray()); for (const [p, q, r, inn] of [[1, 0, 4, 0], [2, 1, 4, 0], [3, 2, 4, 1], [0, 3, 4, 0]]) { const s = P.length / 3, c = new THREE.Vector3(...b[q]).sub(new THREE.Vector3(...b[p])).cross(new THREE.Vector3(...b[r]).sub(new THREE.Vector3(...b[p]))).normalize(); for (const k of [p, q, r]) { P.push(...b[k]); N.push(c.x, c.y, c.z); B.push(inn, k === 4 ? 1 : 0); } I.push(s, s + 1, s + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(B, 2)); g.setIndex(I);
  const yu = mat({ color: 0xc4ccd8, roughness: 0.4, rim: 1.4, side: THREE.DoubleSide, surf: 's.emit+=vec3(1.,.84,.58)*(uv.x*(.80-.35*uv.y)+.05+.10*(1.-uv.y))+vec3(.30,.36,.46)*(1.-uv.x)*.34;' }), e = new THREE.Mesh(g, yu); e.frustumCulled = false; root.add(e);
  // 三层玉台边上的栏杆：一根根小望柱，柱头一点微光。有了它，台子才有几十米宽
  const L = []; for (const [w, d, y] of [[44, 66, -0.1], [52, 74, -3.1], [62, 84, -6.5]]) { const hw = w / 2 - 0.5, hd = d / 2 - 0.5, nx = Math.round(w / 2.6), nz = Math.round(d / 2.6); for (let i = 0; i <= nx; i++) L.push([-hw + (2 * hw * i) / nx, y, 2 + hd]); for (let i = 1; i <= nz; i++) L.push([hw, y, 2 + hd - (2 * hd * i) / nz]); }
  const zg = new THREE.BoxGeometry(0.42, 1.5, 0.42).translate(0, 0.75, 0), zm = mat({ color: 0x6f7c96, roughness: 0.6, rim: 1, rest: true, surf: 's.emit+=vec3(1.,.84,.56)*smoothstep(1.05,1.35,p.y)*5.;' }), zi = new THREE.InstancedMesh(zg, zm, L.length), M = new THREE.Matrix4(); L.forEach((o, i) => zi.setMatrixAt(i, M.makeTranslation(...o))); zi.frustumCulled = false; root.add(zi);
  const lan = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mat({ color: 0x5f6c88, roughness: 0.6, rim: 1 })); for (const [w, d, y] of [[44, 66, -0.1], [52, 74, -3.1], [62, 84, -6.5]]) { const a = lan.clone(), b = lan.clone(); a.scale.set(w - 1, 0.16, 0.16); a.position.set(0, y + 0.95, 2 + d / 2 - 0.5); b.scale.set(0.16, 0.16, d - 1); b.position.set(w / 2 - 0.5, y + 0.95, 2); root.add(a, b); }
  const gl = fx({ vdecl: '', vs: '{ vec3 b=vec3(0.,33.,-5.5), z=normalize(cameraPosition-b), x=normalize(cross(vec3(0.,1.,0.),z)), y=cross(z,x); p=b+x*position.x*19.+y*position.y*15.; }', fs: 'vec2 q=(vUv-.5)*2.; q.y+=.25; float d=length(q*vec2(1.,q.y>0.?.75:1.35)); if(d>1.) discard; col=vec3(1.,.82,.52)*(pow(1.-d,2.4)*.42+exp(-d*d*38.)*.55); a=1.;' }), h = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), gl); h.frustumCulled = false; h.renderOrder = 5; root.add(h);
  return { root, set({ k = 1 }) { gl.uniforms.uK.value = k; } };
});
/** 断枝底下留着的一小段果柄：4-3 摘桃时折断的那一处。桃自己的柄太短，藏在叶子里，挂回去时看不出挂在哪儿；接上这一截，枝、柄、桃才连得成一条线。p 下端（碰桃柄的那一点） */
defineFx('a6_bing', () => {
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, 0], [0.002, 0.02, 0], [-0.006, 0.045, 0.003], [-0.022, 0.075, 0.008], [-0.050, 0.115, 0.018]].map((v) => V(...v))), 14, 1, 8), P = g.attributes.position, N = g.attributes.normal, vv = g.attributes.uv.array; // 先按半径 1 做，再收成两头粗、中间细；上头往背着镜头的一侧弯，扎进枝身里
  for (let i = 0; i < P.count; i++) { const v = vv[i * 2], r = 0.0068 + 0.0042 * Math.exp(-v * 9) + 0.010 * v ** 5, x = P.getX(i) - N.getX(i), y = P.getY(i) - N.getY(i), z = P.getZ(i) - N.getZ(i); P.setXYZ(i, x + N.getX(i) * r, y + N.getY(i) * r, z + N.getZ(i) * r); }
  const q = new THREE.Mesh(g, mat({ color: 0x5a4230, roughness: 0.6, rim: 1 })); q.castShadow = false; return { root: q, set({ p }) { q.position.copy(p); } };
});
/** 一颗灯和它底下的一个小世界（近看用）。{ p 灯的位置, i 0 田野 / 1 海岸, lit 0–1 灯坐稳、世界亮起来, drop 米 灯还差多少落稳 } */
defineFx('a6_jie', () => {
  const root = new THREE.Group(), N = ['tian', 'dao'].map((kind, i) => { const g = new THREE.Group(), l = lamps({ items: [{ p: V(0, 0, 0), s: 0.15, tint: ['bai', 'fen'][i], len: 2.7, w: 1.15, seed: 0.3 + i * 0.3 }], detail: 2 }), w = worlds({ items: [{ p: V(0, -2.7, 0), s: 1.1, kind, seed: 1 + i, yaw: 0.5, tint: ['bai', 'fen'][i] }], detail: 2 }); g.add(l.root || l, w.root || w); root.add(g); return { g, l, w }; });
  return { root, reset() { for (const n of N) n.g.visible = false; }, set({ p, i = 0, lit = 0, drop = 0 }) { N.forEach((n, j) => { n.g.visible = i === j; }); const n = N[i]; n.g.position.set(p.x, p.y, p.z); n.l.root.position.y = drop; n.l.set({ breath: 0.2, cone: 1.6, each: () => 0.35 + 0.65 * lit, drop: () => lit }); n.w.set({ frost: 1, gain: 1.6, each: () => lit }); } };
});

// ———————————————————————————————— 本幕公用
/** 灯还回来时推开窗的那个孩子。y 秒。part 0：窗一推，光落在脸上（刚哭过，鼻头还红着）；part 1：同一扇窗，更近，看明白了，笑 */
const chuang = (c, H, y, part) => {
  const Q = H.heroWorld.clone().add(V(3.2, 6, 7)), yaw = 0.25, w3 = (x, h, z) => V(x, h, z).applyAxisAngle(V(0, 1, 0), yaw).add(Q), op = part ? 1 : at(y, 0.07, 0.44, 'io'), lit = part ? 1 : at(y, 0.06, 0.32), up = part ? 1 : at(y, 0.24, 0.56), z = part ? y : 0;
  c.fx('a6_chuang', { p: Q, yaw, open: op, frost: part ? 0 : 1 - at(y, 0.1, 0.7) });
  // —— 孩子：踮着脚，手从窗板滑到窗沿上
  const S = 0.92, w = c.actor('haizi').look('zhu').scale(S).at(w3(0.0, -0.85 + 0.035 * up + 0.012 * at(z, 0.1, 0.7), lerp(-0.40, -0.17, up))).turn(yaw * 57.3), m = part ? 1 : at(y, 0.36, 0.54, 'io');
  w.pose('haiChuang').pose('haiTui', 1 - m); for (const q of [-1, 1]) { const a = op * (q < 0 ? 2.0 : 1.8), h = w3(q * (0.40 - 0.20 * Math.cos(a) - 0.05 * Math.sin(a)), -0.12, 0.07 + 0.20 * Math.sin(a) - 0.17 * Math.max(0.3, Math.cos(a))), e = w3(q * 0.17, -0.30 + 0.024 * S, 0.085); w.arm(q > 0 ? 'L' : 'R', { p: h.lerp(e, m), space: 'world' }); }
  const sky = w3(-0.55, 2.6, 2.6); w.gaze(w3(0, -0.5, 1.5)).gaze(sky, up, { head: 0.55 }).cry(1 - 0.35 * at(z, 0.2, 1.1)).awe(part ? lerp(0.42, 1, at(z, -0.1, 0.62, 'lin')) : 0.42 * at(y, 0.34, 0.8) + 0.08 * at(y, 0.78, 1.15)).expr({ smile: 0.8, open: 0.44, pucker: 0.05, squint: 0.3, wide: 0.55, brow: 0.7, browIn: 0.1 }, at(z, 0.56, 0.90)).head({ roll: -4 * at(z, 0.3, 1.1) });
  w.u('uCry', 1 - 0.3 * at(z, 0.5, 1.2)); w.expr({ blink: false }).expr({ blink: part ? blink(y, 0.12) : blink(y, 0.66, 0.16) });
  // —— 光：桃灯从头顶偏前照下来，暖白；没照到的地方是夜的蓝。近处几盏灯正往枝头飞，光在他脸上一明一明
  c.key({ dir: w3(-0.52, 0.86, 0.66).sub(Q).toArray(), col: 0xfff0cf, int: 0.25 + 4.5 * lit, shadow: 1, soft: 1.4 }); c.fill({ dir: w3(0.7, 0.1, 0.9).sub(Q).toArray(), col: 0x86a0dc, int: 0.5 + 0.1 * lit }); c.hemi({ sky: 0x93a9dc, gnd: 0xc8b08c, int: 0.35 + 0.5 * lit }); c.rim({ col: 0xfff0cf, int: 0.5 + 0.5 * lit, dir: w3(0.5, 0.8, -0.4).sub(Q).toArray(), p: 2.6 }); c.env('studio', 0.22);
  c.light(0, w3(lerp(0.9, -0.9, (y * 0.75 + 0.2) % 1), 0.75, 0.95), 0xfff0cf, 0.55 * lit * win((y * 0.75 + 0.2) % 1, 0.02, 0.98, 0.3), 3); c.light(1, w3(0.05, -0.28, 0.55), 0xfff0cf, 0.16 * lit, 2); /* 窗沿反上来的一点光：仰着头，眼白下半不发灰 */ c.shadow(Q.clone().add(V(0, 0.05, 0.1)), 0.75);
  c.fx('a6_xian', { key: 'chuang', p: Q.clone().add(V(-0.3, 4, 0.6)), len: 5.4, w: 1.6, k: 0.025 * lit });
  // —— 机位：方向不变，比原来近。第二次脸占画面高的一半
  const F = w3(-0.01, 0.035, 0), d = part ? lerp(1.16, 1.04, at(y, 0, 1.15, 'lin')) : lerp(1.75, 1.42, at(y, 0, 1.24, 'lin')), dir = V(lerp(-0.35, -0.28, part || at(y, 0, 1.24, 'lin')), -0.11, 2.45).normalize(); cv(c, { p: F.clone().addScaledVector(dir, d).toArray(), l: F.clone().add(V(0, part ? 0.0 : -0.005, 0)).toArray(), fov: 32 }); c.focus(w.point('eye'), 0.35);
};
/** 悟空：第六幕大多在白金或星光下，露在外面的手和尾巴都要在 */
const wu = (c, id) => bareHands(wk(c, id));
/** 让开以后站直的玉帝：雕好的大摆换成垂到地的直筒下裳。dx dz 站位微调（米） */
// 镜内硬切的头一格不糊：两头机位离得近时，后期认不出那是换机位，会把上一个景拖进来
const qie = (t, c, ...cuts) => { if (cuts.some((x) => t >= x - 1e-4 && t < x + 0.045)) c.post({ mblur: 0 }); };
const zhan = (c, s, dx = 0, dz = 0) => { const q = s.anchors.throne, y = c.actor('yudi').at(q.x + dx, q.y, q.z + dz).aside(1); for (const o of y.strands.robe.group.children) if (o.name === 'skirt' || o.name === 'bib') o.visible = false; return y; };
const chang = (c, y, gy) => { const h = y.point('hips'); c.fx('a6_chang', { p: V(h.x, h.y + 0.10, h.z), h: h.y + 0.10 - gy - 0.004 }); return y; };
const yudi = (c, s) => { const q = s.anchors.throne; return c.actor('yudi').at(q.x, q.y, q.z); };
/** 夜里的殿：冷星光从窗外来 */
const COLD = 0xbcd2ff, WARM = 0xfff0cf;

// 殿里那盘暖色的底子（和专项同事定的一致）
const DUSKY = { hemi: { int: 0.95 }, key: { int: 1.1, shadow: 0.7 }, fill: { int: 0.2 }, env: { k: 0.4 }, post: { exposure: 1.05, con: 1.16 } };
/** 镜头前面的一点（镜头坐标 x y，远近 d） */
const camPt = (c, x, y, d) => { const { camPos: p, camLook: l } = c.stage, f = l.clone().sub(p).normalize(), r = f.clone().cross(V(0, 1, 0)).normalize(), u = r.clone().cross(f); return p.clone().addScaledVector(f, d).addScaledVector(r, x).addScaledVector(u, y); };
/** 东海：x = 金线到来后的秒数，D 一共给几秒。近景：金线从龙王身后正中落下 → 扎进冰环 → 他松手；硬切全景：海从四面聚拢，圆了 */
function dongHai(x, c, D) {
  const cut = 1.16, far = x >= cut, dive = at(x, -0.1, 0.60, 'lin'), hitS = 0.60, heal = at(x, hitS, D - 0.12, 'io'), thick = at(x, hitS + 0.08, 1.5, 'io'), top = lerp(420, 0, dive);
  const lw = c.actor('longwang').at(0, 6.45, 151.95).face(lerp(24, 74, at(x, 0.05, 0.62))).huddle(1 - at(x, 0.62, 1.05)).mood(x < 0.6 ? '护着' : '松快').gaze([0, 60, 0]), sc = lw.point('scoop');
  c.set('longgong', { heal: x < hitS ? 0.001 : Math.max(heal, 0.001), pillar: thick, perch: !far, wave: 1.2, near: true, nearGo: 0, heroes: [[sc.x, sc.y + 2.2 * at(x, 0.68, 1.6, 'in'), sc.z - 11 * at(x, 0.8, 1.6, 'in'), 0.2]],
    lance: thick < 0.98 ? { a: [0, 900, 0], b: [0, x < hitS ? top : -240 * at(x, hitS, hitS + 0.2, 'out'), 0], w: lerp(0.8, 2.1, thick), k: 1.8 * (1 - 0.6 * thick), halo: 7, fade: [0.7, 0.12], tip: 2.5, speed: 6 } : null });
  if (!far) c.cam([1.1, kf(x, [[0, 7.5], [hitS, 8.0], [cut, 8.35, 'lin']]), kf(x, [[0, 155.9], [cut, 157.0, 'lin']])], [0.12, lerp(7.62, 8.0, at(x, 0.55, 1.1)), 152], kf(x, [[0, 29], [cut, 28, 'lin']]));
  else { const e = at(x, cut, D, 'lin'), az = lerp(1.24, 1.38, e), r = lerp(352, 336, e); c.cam([Math.sin(az) * r, lerp(86, 70, e), Math.cos(az) * r], [0, 0, 0], 38); }
  c.clip(0.1, 6000); c.shake(0.35 * (x > hitS ? Math.exp(-(x - hitS) * 5) : 0) * (far ? 3 : 0.5));
  const b = Math.max(thick, x > hitS ? Math.exp(-(x - hitS) * 3) : 0); c.key({ dir: [-0.55, 0.62, -0.38], int: lerp(2.6, 5.2, at(x, 0.6, 1.6)) }).rim({ col: 0xbfeef8, int: 1.2, p: 2.6 }).shadow([0, 8, 152], 4); c.light(1, [2.2, 9, 154.5], 0xa8d4e8, 14).light(0, [0, 40, 100], 0xffdf9a, 900 * b); if (x > hitS) c.flash(0.05 * Math.exp(-(x - hitS) * 11), [1, 0.93, 0.75]);
}

/** 6-6 掷棒。脸朝画面右，右手一侧朝镜头：握棍的手始终在胯边、胯后，棍拖在身后，从没到过镜头与脸之间。先咬牙抬眼，再蓄三次力，一次比一次低、棍一次比一次长、粗、亮；第三次停在最低点两格，蹬地拧腰，手从背后外侧翻到头顶，棍跟着立起来，脱手，两脚离地 */
const SWING = 0.27; // 从最低点到脱手：八格，看得清力是怎么从脚底上来的
const PITCH = (cD, thr) => { const a = cD + 0.28, d = thr - SWING - a; const k = (v) => [[cD, v[0]], [a, v[0]], [a + 0.17 * d, v[1], 'out'], [a + 0.30 * d, v[2], 'io'], [a + 0.50 * d, v[3], 'out'], [a + 0.64 * d, v[4], 'io'], [a + 0.91 * d, v[5], 'out'], [a + d, v[5]], [thr, v[6], 'in']]; return { body: k([0.04, 0.34, 0.08, 0.66, 0.20, 1, 2]), be: k([140, 163, 143, 180, 146, 191, 92]) }; };
function pitchUp(c, w, { t, F, cD, thr }) {
  const K = PITCH(cD, thr), b = kf(t, K.body), back = Math.min(1, b), fly = clamp(b - 1), fol = at(t, thr, thr + 0.22, 'out'), a = cD + 0.28, d = thr - SWING - a, n = (x) => at(t, a + (x - 0.10) * d, a + x * d), grow = 0.28 * n(0.17) + 0.34 * n(0.50) + 0.38 * n(0.91);
  const YAW = 86, W0 = V(F.x + 0.35, F.y, F.z + 0.5), ju = (t - thr + 0.04) / 0.44, hop = ju > 0 && ju < 1 ? 0.26 * 4 * ju * (1 - ju) : 0, land = win(t, thr + 0.38, thr + 0.65, 0.12);
  w.at(W0).turn(YAW).up(hop).floor(W0.y);
  // 下盘：前后开立，越蓄越低，重心往后腿坐；甩出时前腿顶住、后脚蹬直踮起
  w.pose({ base: 'stand', hips: [0, lerp(lerp(-0.10, -0.46, back), -0.02, fly) - 0.16 * land, lerp(lerp(0, -0.30, back), 0.16, fly)], lean: [lerp(lerp(2, 18, back), -8, fly) + 8 * fol, lerp(lerp(0, -30, back), 10, fly), 0], spine: [lerp(lerp(2, 12, back), -14, fly) + 10 * fol, lerp(lerp(0, -32, back), 8, fly), 0], head: [lerp(-4, -12, back), lerp(lerp(0, 52, back), -8, fly), 0], legL: { p: [0.10, 0.10 * hop / 0.26, 0.42 - 0.10 * hop / 0.26], foot: [30 * hop / 0.26, 8], air: hop / 0.26 }, legR: { p: [0.18, 0, -0.42], foot: [lerp(4, 40, fly) + 14 * hop / 0.26, 34], air: hop / 0.26 }, tail: { lift: lerp(20, 60, back), curl: 60, side: 20 } });
  // 右臂在身体右侧的竖直面里走：α 从胯边垂着往后送到胯后；甩的时候从背后外侧翻上去，到头顶。棍 β 拖在手后面，手到头顶时正好立直
  const al = lerp(lerp(-96, -140, back), -262, fly) - 34 * fol, r = Math.PI / 180, yw = YAW * r, fw = V(Math.sin(yw), 0, Math.cos(yw)), rt = V(-Math.cos(yw), 0, Math.sin(yw));
  w.arm('R', { p: [lerp(0.26, 0.34, back) + 0.16 * Math.sin(Math.PI * fly), 0.88 * Math.sin(al * r), 0.88 * Math.cos(al * r)], space: 'root', pole: [1, 0.1, -0.5], hand: fol > 0 ? 'open' : 'grip' });
  w.arm('L', { p: [lerp(0.30, 0.16, back), lerp(lerp(-0.45, 0.10, back), -0.42, fly), lerp(lerp(0.42, 0.82, back), -0.20, fly)], space: 'root', pole: [1, -0.5, 0], fingers: [0.1, 0.5, 0.8], hand: back > 0.3 && fly < 0.4 ? 'flat' : 'fist' });
  // 脸：咬牙，抬眼看穹顶
  const up = at(t, cD + 0.05, cD + 0.22, 'out'); w.gaze(V(F.x + 3, F.y + 1.3, F.z + 2), 1 - up).gaze(V(F.x + 5.5, 14.5, F.z + 1.2), up, { head: 0.35 }); /* 看头顶那块天花，但别取正头顶：正上方没有左右，脸会拧到身后去 */ w.mood('用力', 0.55 + 0.45 * back).expr({ squint: 0.35, smile: -0.55, brow: -0.4, blink: 0 }); w.u('uChest', 0.35);
  if (t < thr) { const be = kf(t, K.be) * r, dir = fw.clone().multiplyScalar(Math.cos(be)).add(V(0, Math.sin(be), 0)).addScaledVector(rt, 0.10 * back * (1 - fly)).normalize(), len = lerp(1.7, 3.3, grow); w.hold('staff', 'R', { aimW: dir, grip: lerp(lerp(0.30, 0.24, grow), 0.09, at(fly, 0.1, 0.9)), two: false, len, thick: lerp(1.1, 3.1, grow), flow: 0.4 + 0.6 * grow, gold: grow }); }
  // 脚下的玉砖：蓄一次裂一圈
  c.fx('crackle', { pos: [W0.x, W0.y + 0.012, W0.z], dir: [0, 1, 0], r: 2.6, p: 0.34 * n(0.17) + 0.28 * n(0.50) + 0.38 * n(0.91), rays: 9, density: 4, int: 0.6 + 0.9 * grow + 2.4 * hit(t, thr, 6) });
  const th = [0.17, 0.50, 0.91].map((x) => a + x * d); c.shake(0.05 * hit(t, th[0], 9) + 0.12 * hit(t, th[1], 8) + 0.24 * hit(t, th[2], 7) + 0.10 * hit(t, thr, 10));
}

export default {
  // 6-6　让让，你坐在人家灯上了。10.2 秒（台词 0.9–3.9）
  //  0–2.5      两人近景，边推边往左移：玉帝整张脸在左三分之一线上，悟空在右                他的眼睛
  //  2.5–3.6    特写：悟空蹲着指座底。半透明的白玉里压着一颗带断枝的大桃灯，一明一暗，从下照着他   灯
  //  3.6–4.6    回到两人：话说完，玉帝眼睛往自己座下落了一落
  //  4.6–5.9    玉帝起身：手按扶手、上身前倾，停 0.3 秒，撑起来；珠帘前后荡                  玉帝
  //  5.9–6.9    仙官身后：两步让开，座下的光一下子没了遮挡，照亮半座殿                       空出来的御座
  //  6.9–8.8    悟空咬牙抬眼；蓄三次力，一次比一次低、棍一次比一次长粗；最低点停两格，甩出去      棍
  //  8.8–9.2    急仰，追着棍子上去；9.2 撞破穹顶，碎块悬着，上千盏灯一齐晃，悬停到底
  '6-6': (t, u, c) => {
    // 时间全挂在台词上：特写从“你坐在”的“在”开始，到“灯上了”的尾巴收；镜头若给得更长，先分给悬停
    const L = c.line(0), l1 = L.end - L.at, se0 = L.at + 0.54 * l1, se1 = L.at + 0.905 * l1, rc = L.end + 0.70, rise0 = rc - 0.12, push = rise0 + 0.72, side0 = push + 0.66, sideD = 1.0, cC = side0 + 0.03, cD = side0 + sideD - 0.02, thr = cD + 1.82, cE = thr + 0.17, hitT = thr + 0.56; // cE：棍脱手、两脚离地都看见了，镜头才甩上去
    const sh = t < se0 ? 0 : t < se1 ? 1 : t < rc ? 0 : t < cC ? 2 : t < cD ? 3 : t < cE ? 4 : 5, near = sh < 2;
    // 起身：手按住扶手、上身前倾，停住 0.3 秒，再撑起来
    const rise = kf(t, [[rise0, 0], [rise0 + 0.40, 0.13, 'io'], [push, 0.15], [push + 0.72, 1, 'io']]), step = (a, d) => at(t, side0 + a, side0 + a + d, 'io');
    // 让开：重心先往左脚一沉，右脚迈，身子跟过去，左脚收；两步。袍摆慢半拍
    const bx = kf(t, [[side0 - 0.10, 0], [side0 + 0.06, -0.035, 'io'], [side0 + 0.42, 0.50, 'io'], [side0 + 0.56, 0.52], [side0 + 0.96, 1.015, 'io'], [side0 + 1.2, 1, 'io']]), fR = 0.54 * step(0.06, 0.30) + 0.46 * step(0.54, 0.32), fL = 0.50 * step(0.26, 0.30) + 0.50 * step(0.74, 0.30), lift = (a, d) => win(t, side0 + a, side0 + a + d, d * 0.5) * 0.05, bare = at(t, side0 + 0.10, side0 + 0.62);
    // 座下那盏灯一明一暗；坐着的人一走开，就再不暗了
    const beat = 0.5 + 0.5 * Math.cos((t - se0 - 0.16) * Math.PI * 2 / 0.92), lampK = lerp(0.62 + 0.55 * beat, 1.05, bare);
    const s = c.set('lingxiao', { broken: at(t, hitT, hitT + 1.9, 'lin'), sway: 0.9 * hit(t, hitT, 0.35) * at(t, hitT, hitT + 0.2), cut: 1, seatLamp: 1.6 * lampK + 0.9 * bare }), A = s.anchors, q = s.cams['6-6']; c.look(DUSKY); c.mirror(0, 1);
    // —— 玉帝
    const y = yudi(c, s).rise(rise); if (sh === 2) { const fw = at(t, rise0, rise0 + 0.40, 'io') * (1 - at(t, push + 0.18, push + 0.7, 'io')), hd = at(t, rise0 - 0.3, rise0 + 0.05) * (1 - at(t, push + 0.25, push + 0.55, 'io')); if (fw > 0) y.lean([-3 + 31 * fw + 18 * Math.sin(Math.PI * rise) * (1 - fw), 0, 0]).head({ pitch: -9 * fw }); /* 左手按扶手，右手撑膝：两手都够扶手，袖子会摊成一块板 */ { const LL = y.LL, z1 = 0.62 / LL, q = (a) => at(t, push + a, push + a + 0.24, 'io'), up = (a) => win(t, push + a, push + a + 0.24, 0.12) * 0.05 / LL; y.leg('L', { p: [0.1, up(0.20), lerp(0.42, z1 + 0.03, q(0.20))], air: 1 }).leg('R', { p: [0.1, up(0.40), lerp(0.42, z1 - 0.03, q(0.40))], air: 1 }); } /* 撑起来时两脚先钉在脚踏上，人起来了才左右各跟半步：不贴地滑 */ y.arm('L', { p: A.throne.clone().add(V(0.84, 1.15, 0.28)), space: 'world', pole: [0.35, -0.6, -1], fingers: [0.05, -0.25, 1], palm: [0, -1, -0.3], hand: 'flat' }, hd); }
    if (sh >= 3) { const k0 = clamp(bx), LL = y.LL; y.aside(k0); y.hips([(-1.3 * bx) / LL, -0.02 - 0.055 * (win(t, side0, side0 + 0.36, 0.15) + win(t, side0 + 0.5, side0 + 0.9, 0.15)), 0.62 / LL - 0.12 * bx]); const z = 0.62 / LL - 0.12 * k0; y.leg('L', { p: [0.1 - (1.3 * fL) / LL, (lift(0.26, 0.30) + lift(0.74, 0.30)) / LL, z + 0.03], air: 1 }).leg('R', { p: [0.1 + (1.3 * fR) / LL, (lift(0.06, 0.30) + lift(0.54, 0.32)) / LL, z - 0.03], air: 1 }); y.lean([-1 + 3 * win(t, side0, side0 + 0.9, 0.3), 0, 6.5 * win(t, side0 - 0.05, side0 + 0.38, 0.18) - 4 * win(t, side0 + 0.66, side0 + 1.05, 0.16)]); y.aside_ = clamp(kf(t, [[side0 + 0.10, 0], [side0 + 0.52, 0.42, 'io'], [side0 + 0.70, 0.55], [side0 + 1.12, 1.0, 'io']])); }
    else if (sh === 2) y.rise_ = clamp(kf(t, [[rise0 + 0.1, 0], [rise0 + 0.5, 0.10, 'io'], [push + 0.08, 0.13], [push + 0.82, 1, 'io']]));
    if (sh === 2 || sh === 3) y.shou(0.6); // 铺开的袍摆本来一直到 x 1.7，悟空的靴子会插在布里
    y.curtain({ calm: sh === 2 || sh === 3 ? 0.35 : 1, sway: 0.10 + 0.45 * win(t, rise0, side0 + 1.2, 0.3) });
    const seen = at(t, L.end - 0.05, L.end + 0.35); if (near) y.head({ pitch: 9 * seen }).expr({ lid: 0.22 }, seen); // 听完，眼睛往自己座下落了一落
    // —— 仙官：等陛下的脚落了地才反应过来
    if (sh === 3 || sh === 5) c.fx('xianguan', { places: A.officials, look: at(t, side0 + 0.36, side0 + 0.8), stagger: 0.5 });
    // 座下压着的灯：一颗大桃，柄上一截断枝（和 6-7 领头的是同一颗）
    if (sh === 1) c.fx('a6_yu', { p: A.throne.clone().add(V(1.026, 0.258, -0.08)), yaw: Math.PI / 2, w: 0.84, h: 0.32, r: 0.100, k: 0.55 + 0.95 * beat });
    // —— 悟空
    const F = A.front, w = wu(c);
    if (sh < 4) {
      const bow = win(t, se0 - 0.45, se1 + 0.42, 0.5), look = at(t, 0.5, 0.95) * (1 - win(t, se0 - 0.5, se1 + 0.25, 0.3));
      w.at(F.x, F.y, F.z).turn(258); idle(w, t, 0.4); if (sh === 1) { w.at(1.56, F.y, -7.16).face([1.22, 0, -8.3]).pose('squat').arm('R', { p: V(1.06, F.y + 0.44, -7.66), space: 'world', pole: [1, -0.6, 0], fingers: [-0.2, -0.5, 0.8], palm: [0, -1, -0.2], hand: 'point' }); } else w.lean([26 * bow, 0, 0]).hips([0, -0.10 * bow, -0.10 * bow]); w.gaze(A.seatLamp, 1 - at(t, 0.5, 0.95)).gaze(A.seatLamp, bow).gaze(y.point('head'), look); w.head({ roll: 7 * win(t, 0.7, L.end, 0.3) }); w.mood('平静').expr({ smile: 0.4 * win(t, 0.6, L.end, 0.25), brow: 0.25, squint: 0.3 * at(t, L.end, L.end + 0.4), blink: Math.max(blink(t, 0.55), blink(t, L.end + 0.1, 0.22)) }); c.say(w, '悟空');
      if (sh >= 2) { w.at(F.x + 1.15, F.y, F.z - 0.82); if (sh === 2) w.turn(18); } // 人家要起身，他往后让开半步；这一侧的袍摆也收进来一截（见上面 y.shou），两只靴子才踩在砖上
      if (sh === 3) w.face([A.seatLamp.x, 0, A.seatLamp.z]);
      if (sh === 2) for (const f of 'LR') { const a = w.point('foot' + f).clone().lerp(w.point('toe' + f), 0.55); a.y = F.y + 0.012; c.fx('a6_hei', { key: 'jiao' + f, p: a, s: [0.28, 0.23], k: 0.8, flat: true }); } // 殿里四面都亮，靴子底下没有影子就像浮着
    } else pitchUp(c, w, { t, F, cD, thr });
    // —— 棍出手以后
    if (t >= thr) { const P = clamp((t - thr) / (hitT - thr)), a = V(F.x + 0.20, F.y + 1.75, F.z + 0.72), b = V(0, 27, -5.5), d = b.clone().sub(a).normalize(), len = lerp(3.3, 8, P), m = a.clone().lerp(b, P ** 1.25); if (t > hitT) m.addScaledVector(d, (t - hitT) * 70); if (t < hitT + 1.2) c.fx('ruyi', { from: m, to: m.clone().addScaledVector(d, len), thick: lerp(3.1, 6, P), flow: 1, gold: 1 }); }
    // —— 镜头
    if (sh === 0) { cv(c, mixCam({ p: [-1.20, 2.86, -5.52], l: [0.58, 3.42, -7.33], fov: 25 }, { p: [-1.35, 2.92, -5.45], l: [0.42, 3.40, -7.55], fov: 24 }, at(t, 0, rc, 'lin'))); c.focus(w.point('eye'), 0.4); }
    else if (sh === 1) { cv(c, mixCam({ p: [2.72, 2.44, -8.95], l: [1.22, 2.465, -7.62], fov: 26 }, { p: [2.62, 2.42, -9.02], l: [1.20, 2.445, -7.66], fov: 23.5 }, at(t, se0, se1, 'lin'))); c.focus(w.point('eye'), 0.35); }
    else if (sh === 2) { cv(c, mixCam({ p: [-2.55, 2.72, -4.05], l: [0.24, 3.04, -7.7], fov: 27.5 }, { p: [-2.65, 2.55, -3.85], l: [0.10, 3.55, -7.6], fov: 30 }, at(t, push, side0, 'io'))); c.focus(y.point('head'), 0.25); }
    else if (sh === 3) { cv(c, mixCam({ p: [1.5, 2.15, 12.6], l: [-0.30, 3.06, -8], fov: 16.6 }, { p: [1.4, 2.15, 12.2], l: [-0.30, 3.06, -8], fov: 16.2 }, at(t, cC, cD, 'lin'))); c.focus(y.point('head'), 0.35); }
    else if (sh === 4) { const K0 = { p: [3.45, 3.02, -4.05], l: [1.28, 3.16, -6.62], fov: 21 }, kk = at(t, thr - 0.14, cE, 'io'); cv(c, mixCam(K0, { p: [3.62, 2.28, -3.52], l: [0.92, 2.96 + 0.26 * kk, -6.60], fov: 32.5 + 3 * kk }, at(t, cD + 0.26, thr - 0.38, 'io'))); c.focus(w.point('eye'), 0.5); }
    else if (t < hitT + 0.15) cv(c, mixCam({ p: [3.62, 2.28, -3.52], l: [0.92, 3.22, -6.60], fov: 35.5 }, q.d, at(t, cE - 0.02, hitT - 0.02, 'io')));
    else c.view(q.d, q.e, at(t, hitT + 0.15, c.dur + 1.5, 'io'));
    c.shake(0.5 * hit(t, hitT, 3.2)); c.bang(hitT, 0.12, 7); if (t > hitT) c.flash(0.16 * Math.exp(-(t - hitT) * 12), [1, 0.95, 0.82]); c.post({ radial: 0.09 * win(t, cE + 0.03, hitT + 0.05, 0.12) });
    // —— 光：座下那盏灯从下往上；掷棒时殿里先暗一口气，人只剩剪影
    c.shadow([0.3, 3.2, sh === 3 ? -4 : -7], sh === 3 ? 9 : 4); c.light(0, [0.42, 2.25, -6.95], 0xfff0cf, near ? 3.2 * lampK : 1.6 + 2.2 * bare, 5); c.light(1, [0, 3.0, -7.2], 0xfff0cf, sh === 3 ? 26 * bare : 0, 16);
    if (sh === 1) { c.key({ dir: [-0.30, -0.42, -0.85], col: 0xffe6b8, int: 0.9 + 2.6 * beat, shadow: 0 }); c.hemi({ int: 0.16 }); c.fill({ int: 0.05 }); c.look({ env: { k: 0.10 } }); c.post({ exposure: 0.9, con: 1.2 }); /* 主光就是那盏灯：从座里往外往上，玉板自己吃不到，桃影才透得出来 */ c.rim({ col: 0xfff0d2, int: 0.8 }); c.shadow([1.4, 2.5, -7.4], 1.6); s.set({ seatLamp: 0.10 + 0.12 * beat }, c); c.light(0, [1.42, 2.22, -7.86], 0xffeac2, 0.12, 3.2); c.light(3, [0, 0, 0], 0, 0, 1); }
    if (sh === 4) { const d = at(t, cD + 0.35, thr - 0.2); c.post({ exposure: lerp(1.0, 0.86, d), con: lerp(1.16, 1.34, d) }); c.fill({ int: lerp(0.35, 0.04, d) }); c.hemi({ int: lerp(0.95, 0.10, d) }); c.key({ int: lerp(1.1, 0.0, d) }); c.look({ env: { k: lerp(0.4, 0.06, d) } }); c.rim({ col: 0xfff0d2, int: 1.6 * d, dir: [-0.5, 0.4, -1], p: 2.6 }); c.light(0, [0.42, 2.25, -6.95], 0xfff0cf, lerp(1.8, 0.3, d), 5); s.set({ seatLamp: lerp(2.4, 3.6, d) }, c); const e = w.point('eye'); c.light(1, [e.x + 0.95, e.y + 0.05, e.z + 0.75], 0xffe6bd, 2.4 * d, 2.2); /* 身子留给剪影，脸前给一口暖光：咬着的牙、抬着的眼要看得见 */ }
    qie(t, c, se0, se1, rc, cC, cD);
  },

  // 6-7　都回家去。9.8 秒，一口气
  //  0–2.0      仰看悟空：灯从他身后、头顶挤过去，他对它们说“都回家去。”                      他的脸
  //  2.0–2.5    混在灯里往洞口冲
  //  2.5–4.0    殿外大远景：小小的凌霄殿在底下，灯河从破顶涌出，拐两道弯往上；最大那盏领头，金线在最前   灯河
  //  4.0–4.9    第一盏到家的就是 4-1 那一家：灯坐上枝头，光顺着往下，村子亮了
  //  4.9–6.1    窗推开，孩子仰头                                                               他的脸
  //  6.1–6.4    又一处梯田亮了，金线从头顶掠过
  //  6.4–8.65   东海：金线扎进冰环，龙王松手；硬切全景，海聚拢，圆了
  //  8.65–9.8   又是那扇窗，近得只剩一张脸：由愣到笑                                            他的眼睛
  '6-7': (t, u, c) => {
    const L = c.line(0), ex = c.dur - 9.8, cB = Math.max(1.7, L.end + 0.05), cC = cB + 0.5, vil = 4.0 + 0.5 * ex, w1 = vil + 0.9, w2 = w1 + 1.24, sea = w2 + 0.28, hui = c.dur - 1.15; // hui：海圆了、水声合上以后，回到那扇窗
    if (t < cC) {
      const s = c.set('lingxiao', { broken: 1, flow: lerp(0.06, 0.62, at(t, -0.4, 4.2, 'lin')), big: at(t, -0.3, 2.9, 'lin'), roof: 0, shards: t < cB ? 1 : 0, lantern: 1.1, dark: 0.55 * at(t, 1.6, 3), seatLamp: 1 - at(t, -0.2, 0.3), cut: 1, tree: 0.4, lampK: 1.4 }), A = s.anchors, q = s.cams['6-7'], F = A.front; c.look(DUSKY); c.clip(0.1, 5000);
      if (t < cB) {
        const w = wu(c).at(F.x + 0.35, F.y, F.z + 0.55).turn(14).he('ear', 1, [0.028, -0.040, -0.030]); /* 从这边看，桃核悬在眼角外头，像脸上掉下来的零件：往耳窝里收，让耳朵边和鬓毛压住它半颗 */ idle(w, t, 0.5); w.gaze([lerp(-2.5, 1.9, at(t, 0, 0.7)), 7.2, 0.2]).mood('平静').expr({ smile: lerp(0.15, 0.6, at(t, L.at, L.end)), browIn: 0.4, blink: blink(t, 0.45) }); c.say(w, '悟空');
        w.arm('R', { p: [0.28, 0.30, 0.42], space: 'chest', pole: [1, -0.6, 0], fingers: [0.2, 1, 0.3], palm: [0.1, 0.3, 1], hand: 'open' }, at(t, L.at - 0.3, L.at + 0.25)); chang(c, zhan(c, s, 0.75, 0.45).arm('LR', { p: [0.16, -0.92, 0.10], pole: [1, -0.2, -0.6], fingers: [0, -1, 0.1], palm: [-1, 0, 0], hand: 'relax' }).curtain({ calm: 1, sway: 0.2 }).head({ pitch: -7 * at(t, 0.5, 1.4, 'io') }), A.throne.y); /* 站着，头比悟空的肩高出一截，也在抬头看灯走 */
        cv(c, mixCam({ p: [2.05, 2.85, -4.55], l: [1.16, 3.46, -6.55], fov: 34 }, { p: [1.98, 2.80, -4.65], l: [1.14, 3.56, -6.55], fov: 34 }, at(t, 0, cB, 'lin'))); c.focus(w.point('eye'), 0.5); c.shadow([F.x, 3.2, F.z], 3);
        // 灯河从身边挤过去：几盏近的，照着他的脸一明一暗
        for (let i = 0; i < 4; i++) { const x = (t + 0.5) * 0.85 + i * 0.27, k = x % 1, a = i * 1.7 + Math.floor(x) * 2.1; c.fx('tao', { key: 'jin' + i, p: V(1.35 + Math.cos(a) * (0.95 - 0.2 * k) + 0.12 * Math.sin(k * 9 + i), 1.9 + k * 4.6, -7.3 + Math.sin(a) * 0.55 - 0.5 * k), s: 0.12 + 0.04 * hash(i), tint: ['bai', 'fen', 'qing', 'bai'][i], k: win(k, 0.02, 0.98, 0.1), halo: 1.1 }); }
        c.light(0, V(1.7, 3.0 + 1.4 * ((t * 0.85 + 0.42) % 1), -5.6), WARM, 1.7, 5); c.light(1, [0.2, 4.4, -7.6], 0xffe9c4, 3.5, 6);
      } else { // 混在灯里往洞口冲
        const k = at(t, cB, cC + 0.1, 'in'); c.cam([lerp(1.2, 0.5, k), lerp(9, 21.5, k), lerp(-2.6, -4.6, k)], [0, 60, -8], lerp(62, 74, k)); c.light(0, [0, 25, -5.5], 0xffe9c4, 40, 30); c.post({ radial: 0.10 * k }); c.focus([0, 30, -6], 0.3);
      }
    } else if (t < vil) { // 殿外，远远的：小小的凌霄殿在底下，灯从破顶里涌出来，拐两道弯，成了一条往上走的河
      const x = (t - cC) / (vil - cC), hd = lerp(0.10, 0.97, 1 - (1 - x) ** 1.35); c.set('lingxiao', { broken: 1, flow: 1, home: 0, roof: 1, shards: 0, lantern: 1.0, dark: 1, seatLamp: 0, cut: 1, tree: 0.22, treeK: 0.12 }); LX.uCrk.value = 7; /* 远看，满顶的裂纹会糊成一团草：只留破口边上那几道 */ c.clip(1, 6000); c.fx('a6_wai', { k: 0.6 + 0.4 * at(x, 0, 0.2) });
      cv(c, mixCam({ p: [44, 47, 214], l: [5, 60, -8], fov: 40 }, { p: [40, 52, 226], l: [2, 68, -8], fov: 41 }, x)); c.fx('a6_he', { head: hd, k: 1 });
      const P = HE(hd), Q = HE(Math.min(1.12, hd + 0.16 * at(x, 0.02, 0.35))); c.fx('tao', { key: 'yin', p: P, s: 4.4, tint: 'bai', k: 4.5, halo: 2.6 }); c.fx('lidian', { key: 'yin', p: P, col: 0xffe9bc, k: 0.9, px: 26, top: true });
      c.fx('beam', { key: 'yinx', pos: P, to: Q, width: 0.8, int: 4, k: 1, end0: 0.3, end1: 0.02, col: { hot: 0xfff4da, mid: 0xffdc90, edge: 0xb08a3a } });
      c.light(0, [0, 38, 0], 0xffe2b4, 700, 46); c.light(1, [30, 60, -60], 0xa9c4ff, 500, 160); c.key({ int: 0.03 }); c.hemi({ int: 0.05 }); c.fill({ int: 0.02 }); c.rim({ col: 0xa9c4ff, int: 0.34, dir: [0.3, 0.2, -1], p: 2.6 }); /* 殿身沉进暗处，只剩窗格的暖和檐口的冷边 */
    } else if (t < sea) {
      const x = t - vil, lit = at(x, 0.10, 0.24), sit = at(x, -0.12, 0.10, 'in');
      const s = c.set('pantao', { missing: true, near: true, far: 0.85, wood: t < w1 ? 0.45 : 1, wave: at(t, vil - 0.6, sea, 'lin'), nearLit: 0.9, heroLit: t < w1 ? lit : 1, heroW: t < w1 ? 0 : 1, heroSpot: t < w1 ? 1 : 0, gone: null }), H = s.anchors, ld = H.hero, W = H.heroWorld; c.clip(0.05, 6000);
      if (t < w1) { // 第一盏回家的，就是 4-1 那一家：灯坐上枝头一沉，光顺着往下，还是那个角度，看见那几间屋、那根晾衣绳
        const k = at(x, 0.20, 0.66, 'io'), kl = at(x, 0.16, 0.60, 'io'), e = at(x, 0.6, 1.0, 'lin'), o = (p, a, b, d) => p.clone().add(V(a, b, d)), bz = (a, b, d, q) => { const i = 1 - q; return a.clone().multiplyScalar(i * i).addScaledVector(b, 2 * i * q).addScaledVector(d, q * q); };
        c.cam(bz(o(ld, 0.50, 0.42, 1.30), o(ld, 2.4, -4.8, 3.6), o(W, 2.55, 1.62, 2.05), k).add(V(-0.12 * e, -0.07 * e, -0.10 * e)), bz(o(ld, -0.03, -0.12 - 0.05 * hit(x, 0.10, 9) * Math.cos((x - 0.1) * 26), 0), o(ld, 0.1, -9.2, 0.2), o(W, 0.06, 0.25, 0.12), kl), lerp(34, 26, k));
        c.fx('tao', { key: 'yin', p: ld.clone().add(V(0, 0.42 * (1 - sit) - 0.02 * hit(x, 0.10, 9) * Math.sin((x - 0.1) * 26), 0)).add(V(0.018, 0.012, 0.05).multiplyScalar(at(x, 0.02, 0.10))), s: 0.182, tint: 'bai', k: 1.1 + 0.5 * lit, halo: 1.2 + 0.5 * lit }); /* 比枝上原来那颗略大一圈，把它整个包住：坐稳那一刻只会更亮，不会闪暗 */
        c.fx('a6_xian', { key: 'di', p: ld.clone().add(V(0, -0.12, 0)), len: 12.4, w: 0.95, k: 0.42 * at(x, 0.12, 0.4), pool: 1.05 });
      } else if (t < w2) chuang(c, H, t - w1, 0); // 有人推开窗
      else { const y = t - w2, h = W.clone().add(V(14, 9, 16)), sit2 = at(y, -0.08, 0.10, 'in'); c.fx('a6_jie', { p: h, i: 0, lit: at(y, 0.04, 0.18), drop: 0.25 * (1 - sit2) }); cv(c, { p: h.clone().add(V(1.3, -0.75, 4.6)).toArray(), l: h.clone().add(V(0.35, -1.45, 0)).toArray(), fov: 42 }); }
      if (t > sea - 0.24) c.fx('beam', { pos: camPt(c, -7, 2.2, 12), to: camPt(c, 7, 1.4, 8), width: 0.14, col: { hot: 0xfff2d4, mid: 0xffd98a, edge: 0xb08a3a }, grow: at(t, sea - 0.24, sea - 0.04, 'lin') });
    } else if (t < hui) dongHai(t - sea, c, hui - sea);
    else { const s = c.set('pantao', { missing: true, near: true, far: 0.85, wave: 1, nearLit: 0.9, heroLit: 1, gone: null }); c.clip(0.05, 6000); chuang(c, s.anchors, t - hui, 1); }
    qie(t, c, cB, cC, vil, w1, w2, sea, sea + 1.16, hui);
  },

  // 6-8　殿A 第四次。7.5 秒，殿A 机位一毫米不动，中间插一个近景
  //  0–1.7      灯一层层灭：殿门、中殿、御座。第二层一灭，左边前排那一位先偷看了眼脚下          画面从四边往中间暗下来
  //  1.2–4.3    最后一盏大灯从圆窗外飘过去，仙官的影子像钟的指针扫过中道；太白：“陛下，天黑了。”   地上的影子
  //  2.3–4.3    三成仙官动了：抬脚看影子的、抬头的、左右互看的、往旁边靠的                     挪步的那一位
  //  4.4–6.4    玉帝近景，和 3-1 同一个构图，只是他站着、殿黑了：“朕让它黑的。”头微微抬起        珠帘后的眼睛
  //  6.4–7.5    切回殿A 收黑：几块笏板慢慢放低，右边那点白金光往窗边走去                        全画面唯一的暖光
  '6-8': (t, u, c) => {
    const a = c.line(0), b = c.line(1), G = [0.15, 0.8, 1.45], e = a.at + 0.98, C1 = b.at - 0.30, C2 = b.end + 0.36, close = t >= C1 && t < C2, far = at(t, C1 - 0.72, C1 - 0.04); // e：仙官们发现影子的时刻；C1–C2 切近
    // 三层依次灭：殿门、中殿、御座；最后一档留给影子消失的那一刻
    const dark = 0.05 + 0.25 * at(t, G[0], G[0] + 0.28) + 0.16 * at(t, G[1], G[1] + 0.28) + 0.16 * at(t, G[2], G[2] + 0.3) + 0.38 * far, na = smooth(dark / 0.55);
    const s = c.set('lingxiao', { broken: 1, flow: lerp(0.74, 1, at(t, -0.6, 2.4, 'out')), seatLamp: 0, dark, cut: 1, tree: 1, zhi: 1 }), A = s.anchors; c.view(s.cams['殿A']); c.mirror(0, 1); c.shadow([0, 2, 0], 16);
    // 从窗外飘过去的最后一盏：它就是此刻的太阳。它往右走，影子就像钟的指针一样扫过中道
    const sw = at(t, 0.6, C1 - 0.05, 'lin'), glow = at(t, G[2] - 0.2, G[2] + 0.45) * (1 - far);
    c.fx('tao', { p: V(lerp(-24, 20, sw), lerp(19, 14, sw), -68), s: 1.0, tint: 'bai', k: 0.95 * at(t, 0.2, 1.0) * (1 - 0.92 * far), halo: 1.2 });
    c.key({ dir: [lerp(-1.3, -0.42, sw), lerp(0.46, 0.40, sw), -0.72], col: 0xffecd2, int: lerp(1.5, 0.08, na) + 4.6 * glow, shadow: lerp(0.4, 1, na), soft: 1.6 }); c.fill({ dir: [0, 0.4, 1], col: 0xa9bdf0, int: lerp(0.4, 0.34, na) * (1 - 0.5 * far) }); c.hemi({ int: lerp(1.6, 0.13, na) }); c.rim({ col: 0xa9c4ff, int: lerp(0.4, 1.7, na) + 1.8 * far, dir: [0, lerp(0.35, -0.14, na), -1], p: 2.2 }); // 压低方向：只勾人，不把地砖刷白
    // 仙官：只动三成人，一人一个时刻。第二层灯一灭，左边前排那一位先偷偷瞟了眼脚下，又站好；等影子扫过来，他索性跨出队来抬脚横挪，看影子跟不跟着。旁边的抬头看顶、左右互看、往人身边靠；陛下说完，几块笏板慢慢放低
    const O = A.officials, ix = (side, row, col) => O.findIndex((o) => o.side === side && o.row === row && o.col === col), who = ix(-1, 0, 6), kao = ix(1, 0, 5), kan = ix(1, 0, 6), bei = ix(-1, 0, 4), hb = (x, i, d0, d1) => at(t, x, x + d0) * (1 - at(t, x + d1, x + d1 + 0.45));
    c.fx('xianguan', { places: O.map((o, i) => {
      const h = hash(i * 4.37 + 0.6), g = hash(i * 9.13 + 2), low = h > 0.62 || o.row === 0 && g > 0.45 ? at(t, b.end + 0.12 + 0.55 * g, b.end + 0.95 + 0.55 * g, 'io') : 0;
      if (i === who) return { ...o, low, p: V(o.p.x + 0.6 * at(t, e - 0.9, e - 0.45), 0, o.p.z + kf(t, [[e - 0.05, 0], [e + 0.2, 0.5, 'io'], [e + 0.5, 0.5], [e + 0.75, 0, 'io']])), ry: o.ry - 0.5 * at(t, e - 0.9, e - 0.45), clip: 'foot', phase: kf(t, [[G[1] + 0.12, 0], [G[1] + 0.36, 0.21, 'io'], [G[1] + 0.72, 0.21], [G[1] + 0.98, 0, 'io'], [e - 0.75, 0], [e - 0.35, 0.25, 'lin'], [e + 1.05, 0.95, 'lin'], [e + 1.15, 1, 'lin']]) };
      if (i === kan) return { ...o, low, ry: o.ry + 0.55 * hb(e - 0.35, i, 0.35, 1.5), clip: 'zuo', phase: hb(e - 0.35, i, 0.3, 1.5) };
      if (i === kao) return { ...o, low, p: V(o.p.x, 0, o.p.z + 0.62 * at(t, e - 0.05, e + 0.5, 'io')), ry: o.ry - 0.35 * at(t, e - 0.05, e + 0.4), clip: 'you', phase: at(t, e - 0.15, e + 0.15) * (1 - 0.6 * at(t, e + 1.1, e + 1.5)) }; // 往旁边那位身上靠过去
      if (i === bei) return { ...o, low, clip: 'up', phase: hb(e - 0.55, i, 0.4, 1.9) };
      const x = e - 0.6 + 1.1 * g, k = hb(x, i, 0.35, 0.9 + 0.7 * h); if (h < 0.10) return { ...o, low, clip: 'up', phase: k }; if (h < 0.18) return { ...o, low, clip: 'nod', phase: k }; if (h < 0.24) return { ...o, low, clip: g < 0.5 ? 'zuo' : 'you', phase: k }; return { ...o, low, clip: 'fwd', phase: 0 };
    }) });
    // 太白：看顶，看陛下，拱手
    const m = taibai(c).at(A.taibai.x, A.taibai.y, A.taibai.z).turn(lerp(20, 150, at(t, a.at - 0.75, a.at - 0.05))).head({ pitch: -20 * win(t, 0.3, a.at - 0.2, 0.4) }); m.report?.(0.35, { k: at(t, a.at - 0.35, a.at + 0.15) }); m.head({ pitch: -16 * at(t, a.at - 0.4, a.at) }); c.say(m, '太白金星');
    // 玉帝：离开御座半个身位，站直，下裳垂到地；近景里他听完愣了愣，抬起头，看着黑下来的顶，说出那句话
    const lift = at(t, b.at - 0.24, b.at + 0.52, 'io'), y = zhan(c, s).starlight(close ? 0 : at(t, a.at, a.end + 0.8)).curtain(close ? { calm: 0.6, sway: 0.06, side: 0, open: 0.07 + 0.12 * lift - 0.03 * at(t, b.end, b.end + 0.3) } : { calm: 1, sway: 0.12 * (1 - at(t, 3.2, 4.2)) }); /* 近景：头一抬，珠帘从正中向两边荡开，两只眼睛露出来 */ y.mood('端坐').mood('怔', 0.7 * (1 - at(t, b.at + 0.1, b.at + 0.6))).mood('松', at(t, b.at + 0.2, b.at + 0.9)); chang(c, y, A.throne.y); y.head({ pitch: close ? lerp(-1, -11, lift) + 2.5 * at(t, b.end, b.end + 0.3) : -2 }).expr({ blink: blink(t, b.at - 0.12) }); if (close) y.gaze(V(-1.35, 9, 4), 0.6 * lift, { head: 0 }); c.say(y, '玉帝', 0.34);
    // 悟空：右边那一点白金光。他说完那句以后，抱着光往窗边走
    const go = at(t, b.end + 0.06, c.dur + 2.4, 'in'), W0 = A.wukong68, W1 = V(0.9, W0.y, -19.8), W = W0.clone().lerp(W1, go), w = wu(c).at(W.x, W.y, W.z).face(lerp(-30, 170, at(t, b.end - 0.45, b.end + 0.1))); if (go > 0) w.walk(W0.distanceTo(W)); else idle(w, t, 0.6);
    w.arm('LR', { p: [-0.10, -0.42, 0.40], pole: [1, -0.6, -0.1], fingers: [-0.7, 0.35, 0.3], palm: [-0.2, 0.2, -1], hand: 'relax' }).head({ pitch: 16 }).u('uChest', 0.8);
    const h = w.point('chestP').clone(); c.light(0, h.clone().add(V(0, 0.05, 0.28)), 0xfff0d0, 1.9, 5); c.fx('tao', { key: 'huai', p: h.add(V(0, -0.02, 0.10)), s: 0.05, tint: 'bai', k: 0.9, halo: 1.6 });
    // 玉帝背后的星光：冕旒、肩、袖口各勾一道冷白边；全黑以后轮廓还在
    c.light(1, [-2.3, 4.6, -8.9], 0xb9d0ff, 18 * at(t, 1.2, 2.4), 5); c.light(2, [A.taibai.x - 0.6, 3.2, A.taibai.z - 1.8], 0x9fbcff, 2.6 * at(t, 1.4, 2.6), 5);
    c.fx('motes', { pos: [0, 4, 2], area: [15, 8, 22], n: 260, colors: [0xcfdcff, 0xe8ecff, 0xcfdcff], int: 0.9, k: at(t, 1.5, 4) }); c.post({ exposure: lerp(1.0, 1.12, far) });
    if (close) { // 和 3-1 一样的正面珠帘近景，只是他站着，殿是黑的
      const k = at(t, C1, C2, 'lin'); cv(c, mixCam({ p: [-1.18, 3.62, -2.0], l: [-1.30, 3.745, -7.6], fov: 5.2 }, { p: [-1.18, 3.60, -2.2], l: [-1.30, 3.765, -7.6], fov: 4.5 }, k)); c.clip(0.2, 400); c.focus(y.point('eye'), 0.4); c.shadow([-1.3, 3.4, -7.5], 2.2);
      const ey = y.point('eye').clone(); y.jian().hide('teethU', 'teethD').u('uThru', 0.2).u('uDim', 0.62); // 珠子压暗一半多，让位给眼睛
      c.key({ dir: [-0.80, 0.22, 0.62], col: 0xb4c8f6, int: 0.62, shadow: 0.55, soft: 1.6 }); c.fill({ dir: [0.2, -0.1, 1], col: 0x7f9ade, int: 0.30 }); c.hemi({ int: 0.08 }); c.rim({ col: 0xc4d6ff, int: 1.2, dir: [-0.3, 0.5, -1], p: 2.4 });
      c.light(1, [ey.x - 0.14, ey.y + 0.17, ey.z + 0.55], 0xd6e2ff, 0.13 + 0.30 * lift, 0.95); /* 一道窄光正好照进眼睛：抬头时亮起来 */ c.light(2, [ey.x - 0.78, ey.y + 0.22, ey.z - 0.02], 0xb9ccff, 1.9, 1.7); c.light(0, [ey.x + 0.85, ey.y + 0.10, ey.z - 0.10], 0x8fa8e0, 1.0, 1.6); // 从侧面扫过肩头，衣褶和绣纹才出来 c.post({ exposure: 1.1, con: 1.12 });
    }
    qie(t, c, C1, C2);
  },

  // 6-9　把桃挂回去。10.2 秒
  //  0–1.6      从怀里捧出桃，往家那边递了递；末了眼睛落下去：桃底下垂着一道细光                 他的脸
  //  1.6–3.35   顺着光往下：镜头始终正着，黑岛从一个点迎上来，孩子追着光跑两步，仰头               那个孩子
  //  3.35–6.8   回到脸，三拍：“这颗底下，也有个小的。”眉头抬起来 → 5.0 往家那边看一眼 → 5.8 看回桃，呼一口气
  //  6.7–8.5    桃柄碰上断枝：嗒（hang 7.39）。枝一沉，手指松开，同一刻胸口最后那点余辉灭掉（7.50–7.88）；低头看一眼，再抬眼看桃    枝头的桃
  //  8.5–9.4    岛亮了，孩子蹦起来挥手                                                          那个孩子
  //  9.4–10.2   大背影，站在两根枝之间的空处，挂回去的桃给他右肩勾了一道边
  '6-9': (t, u, c) => {
    const L = c.line(0), pov = 1.6, face = L.at - 0.55, up = L.end + 0.06, hang = L.end + 0.72, rel = hang + 0.10, die = hang + 0.11, isle = hang + 1.14, wide = isle + 0.84, glance = L.at + 1.10, ret = L.at + 1.90; // rel 手指松开；die 胸口那点余辉开始灭，和手离开桃是同一下：灯还出去了；glance 眼睛离开孩子，往自家那边看；ret 看回桃：决定了
    const near = t < pov ? 0 : t < face ? 1 : t < up ? 2 : t < isle ? 3 : t < wide ? 4 : 5, lit = at(t, isle + 0.02, isle + 0.55), off = kf(t, [[rel, 0], [hang + 0.32, 0.17, 'io'], [hang + 0.58, 0.20], [hang + 1.10, 1, 'io']]), gone = 1 - kf(t, [[die, 1], [die + 0.13, 0.42, 'io'], [die + 0.20, 0.52, 'io'], [die + 0.38, 0, 'io']]); // 手离了桃，还空托在底下舍不得收，静半拍，才慢慢垂下来；胸口像被抽走了油，晃一下，灭
    const s = c.set('lingxiao', { broken: 1, flow: 1, seatLamp: 0, dark: 1, cut: 1, tree: 1, zhi: 1 }), A = s.anchors, W = A.sill, q = s.cams['6-9'], T = A.tao.clone().add(V(0, -0.045, 0)), K = A.kid; // T 桃心：比布景给的点低四厘米半，让出一截果柄
    // —— 桃走的路：怀里 → 往家那边递 → 收回来一点（看见光了）→ 断枝；挂上去先过一点，再往下一坐
    //    断枝：没挂东西时比平常高一指；桃柄一碰上（嗒），分量压上去，往下一沉，弹两下停稳。桃跟着它走，底下再晃两晃
    const dz = (q) => { const x = q - hang; return x < 0 ? 0.014 : Math.exp(-5.5 * x) * (0.014 * Math.cos(15 * x) - 0.062 * smooth(x / 0.06) * Math.sin(15 * x)); }, dip = V(0, dz(t), 0), up0 = T.y + 0.014;
    const H = V(0.02, 3.30, -22.62), P = kf(t, [[-0.4, V(0.0, 3.30, -22.36)], [0.35, H, 'out'], [0.95, V(0.17, 3.27, -22.74), 'io'], [1.3, V(0.17, 3.27, -22.74)], [1.75, V(0.05, 3.30, -22.64), 'io'], [up - 0.1, V(0.03, 3.30, -22.63)], [hang - 0.24, V(T.x - 0.01, up0 - 0.075, T.z + 0.02), 'io'], [hang - 0.13, V(T.x, up0 - 0.065, T.z), 'lin'], [hang, V(T.x, up0, T.z), 'io']]); if (t >= hang) P.copy(T).add(dip); const sw = t < rel ? 0 : 0.10 * Math.sin((t - rel) * 9) * Math.exp(-(t - rel) * 2.6);
    s.set({ zhiAt: { d: dip.toArray() }, tao: { p: P, swing: [0.6 * sw, sw], halo: 1.5, k: 0.85 + 0.4 * hit(t, hang, 1.6), cone: near === 3 ? 0.55 * at(t, hang + 0.04, hang + 0.6) : 0.9 * lit }, isle: lit }, c); if (near !== 1 && near !== 4) c.fx('a6_bing', { p: V(T.x, T.y + 0.112 + dip.y, T.z) }); s.outside.children[5].visible = false; // 布景里的小影子换成会走路的那个
    // —— 孩子跟着光走：光落稳了，在沙滩上往右挪一步，他小跑两步追上，站进光里，仰头
    const wq = at(t, pov + 0.98, pov + 1.42), foot = V(lerp(0.10, 0.95, at(t, pov + 0.86, pov + 1.30)), K.y, -21.56), kidP = V(lerp(-0.34, 0.90, wq), K.y, lerp(-21.28, -21.52, wq)), j = (x0, d, h) => { const e = (t - x0) / d; return e > 0 && e < 1 ? 4 * h * e * (1 - e) : 0; }, jt = isle + 0.16;
    if (near === 1 || near === 4) {
      const k = c.actor('haizi').scale(0.46).floor(K.y), sq = win(t, jt - 0.12, jt + 0.02, 0.06) + win(t, jt + 0.29, jt + 0.37, 0.04), up1 = at(t, jt - 0.05, jt + 0.12);
      if (near === 1) { s.root.children[0].visible = false; /* 顺着光往下看，殿早在头顶上了 */ k.at(kidP).turn(lerp(1.25, 0.22, at(t, pov + 1.34, pov + 1.6)) * 57.3).pose('haiYang'); const run = kidP.x + 0.34; if (wq > 0 && wq < 1) k.walk(run, { k: win(t, pov + 0.96, pov + 1.46, 0.14) }); k.gaze(V(foot.x + 0.25, K.y + 5, -20.2)).mood('好奇'); }
      else { // 岛亮了：先一缩，再蹦起来，手举得比头高；落下又补一小跳，然后仰着头挥手
        const hi = j(jt, 0.30, 0.17) + j(jt + 0.33, 0.26, 0.10); k.at(0.86, K.y, -21.56).turn(20).up(hi).pose('haiYang').pose('haiDun', 0.75 * Math.min(1, sq)).pose('haiTiao', smooth(hi / 0.10)).squash(-0.10 * sq).wave(t, up1); // 腿只在离地时蜷，落地要站直，不然像跪着
        k.gaze(V(0.2, K.y + 9, -14)).mood('好奇').awe(at(t, isle - 0.1, isle + 0.2)).mood('笑', at(t, jt + 0.05, jt + 0.35)); }
      const kl = near === 1 ? 0.25 + 0.75 * smooth(1 - Math.abs(kidP.x - foot.x) * 1.6) : lit; c.key({ dir: [near === 1 ? 0.30 : -0.42, 1.2, 0.72], col: 0xfff0cf, int: near === 1 ? 1.5 * kl : 0.5 + 3.4 * lit, shadow: 1, soft: 1.3 }); c.shadow([near === 1 ? kidP.x : 0.86, K.y + 0.4, -21.55], near === 1 ? 1.6 : 3.2); // 有影子，他才立得住
      c.light(3, V(near === 1 ? foot.x : 0.80, K.y + 1.1, near === 1 ? foot.z + 0.34 : -20.85), 0xfff0cf, near === 1 ? 0.9 * kl : 0.4 + 2.2 * lit, 2.6); if (near === 4 || t > pov + 0.95) c.focus(k.point('eye'), 0.22);
    }
    if (near !== 4 && near !== 5) { if (near === 1) c.fx('a6_xian', { p: V(foot.x, 6, foot.z), len: 6 - K.y - 0.02, w: 0.085, k: 0.85, pool: 0.34 }); else if (near !== 3) c.fx('a6_xian', { p: V(P.x, P.y - 0.08, P.z), len: 46, w: 0.10, k: at(t, 0.7, 1.25) * 0.75 }); }
    if (near === 4) c.fx('a6_xian', { key: 'zhu', p: V(0.95, K.y + 9, -21.62), len: 9, w: 1.3, k: 0.13 * lit }); // 挂稳了，细光落成一整片
    // —— 悟空
    if (near !== 4 && near !== 1) {
      const yu = lerp(1, 0.3, at(t, up + 0.05, hang - 0.10, 'io')) * (1 - gone), reach = at(t, up - 0.05, hang - 0.26), back = at(t, hang + 0.06, hang + 0.42), w = wu(c).at(W.x + (near === 5 ? -0.30 : 0.12 * reach), W.y, W.z - 0.10 * reach).turn(180 - 44 * reach).pose('stand'); idle(w, t, 0.5);
      w.mood('平静').expr({ brow: 0.45, browIn: 0.55, squint: 0.28 }, 0.8).mood('舍不得', at(t, face - 0.1, L.at + 0.35)).expr({ smile: kf(t, [[L.at + 0.3, -0.72], [glance - 0.05, -0.72], [glance + 0.2, -0.60, 'io'], [L.end - 0.06, -0.62], [L.end + 0.16, -1.0, 'io']]) }, at(t, face, L.at + 0.35)); if (near === 2) w.hide('teethU', 'teethD'); // 说话时嘴角只轻轻压着，话说完闭上口才压回去 // 说着说着眉头就抬起来了：他也有个小的，在家里
      // 挂桃用离镜头远的那只手（左手），别让胳膊挡住脸
      const hp = t < rel ? P : T.clone().setY(T.y + dz(rel) - 0.05 * at(t, rel, rel + 0.22, 'out')), cup = (sx) => ({ p: hp.clone().add(V(sx, -0.075, 0.03)), space: 'world', pole: [1, -1, 0], fingers: [-0.55, 0.12, 0.8], palm: [-0.35, 0.92, 0.1], hand: 'relax' }), hug = win(t, ret + 0.18, ret + 0.72, 0.2); // 手指收紧一下，再松开
      w.arm('R', cup(0.075), 1 - at(t, up - 0.05, up + 0.35)).arm('L', cup(lerp(-0.075, -0.05, reach)), 1 - off).hand('LR', 'fist', 0.34 * hug); if (t > rel - 0.03) w.hand('L', 'palm', 0.85 * at(t, rel - 0.03, rel + 0.12, 'out') * (1 - at(t, hang + 0.7, hang + 1.1))); w.lean([5 * at(t, 0.4, 0.95) * (1 - at(t, 1.3, 1.8)), 0, 0]);
      if (reach > 0) w.hips([0, 0.03 * reach, 0.07 * reach]).lean([9 * reach * (1 - back), 0, 0]);
      // 先看家，再被那道光拽下去；说到一半又往家那边看了一眼，看回桃；挂好以后，再往家那边看
      const home = V(2.6, 1.6, -27.5), down = V(P.x + 0.1, 0.5, P.z - 0.25), hv = V(4.2, 2.35, -27.5); w.gaze(home, at(t, 0.15, 0.55)).gaze(down, at(t, 1.22, 1.55), { head: 0.48 }); if (near >= 2) w.gaze(hv, at(t, glance, glance + 0.22) * (1 - at(t, ret - 0.06, ret + 0.18)), { head: 0.55 }).gaze(P.clone().add(V(0, 0.02, 0)), at(t, ret - 0.06, ret + 0.18), { head: 0.42 }); if (t > up - 0.1) w.gaze(T, at(t, up - 0.1, up + 0.35)).gaze(w.point('chestP').clone().addScaledVector(w.dir('chest', [0, 0, 1]), 0.10).add(V(0, -0.10, 0)), at(t, rel + 0.16, rel + 0.36) * (1 - at(t, rel + 0.56, rel + 0.80)), { head: 0.32 }) /* 低头看一眼暗下去的胸口，再抬眼看桃 */.gaze(V(9, 0.5, -32), at(t, wide + 0.2, wide + 0.9));
      w.expr({ blink: Math.max(blink(t, 1.22), blink(t, L.at - 0.25, 0.2), blink(t, glance - 0.04, 0.16), blink(t, ret - 0.08, 0.18)) }).u('uChest', near === 2 ? 0.45 : near === 3 ? 1.2 * yu : 1 - gone); c.say(w, '悟空', 0.36); w.relief?.(t - ret - 0.05, 0.24 * (1 - reach)); // 决定还了：吸一口气，肩落下来
      if (near === 3) { // 胸口那点余辉：桃一离怀就跟着暗下去，举到枝头时只剩三成，手一松，灭。光只许有一个来源
        const k = 0.8 * yu, q = w.point('chestP').clone(), f = w.dir('chest', [0, 0, 1]); c.fx('lidian', { key: 'xin', p: q.clone().addScaledVector(f, 0.05).add(V(0, 0.035, 0)), col: 0xffdf9e, k: 0.85 * k * at(t, up + 0.20, up + 0.36), px: 34, top: true }); /* 刚切过来他还侧着身，光晕会悬在胸前半空，像颗脱开的小白球：等他转正、贴回护心镜上才浮出来；胸甲上的光照旧 */ c.light(1, q.clone().addScaledVector(f, 0.20).add(V(0, 0.06, 0)), 0xffdca4, 1.25 * k, 0.9); }
      if (near < 5) c.shadow([W.x, W.y + 0.9, W.z], 2.2); if (near < 3) c.focus(w.point('eye'), 0.45);
    }
    // —— 镜头
    if (near === 0) cv(c, mixCam({ p: [1.42, 3.36, -24.05], l: [0.10, 3.58, -22.36], fov: 25 }, { p: [1.36, 3.38, -23.98], l: [0.12, 3.56, -22.40], fov: 24 }, at(t, 0, pov, 'lin')));
    else if (near === 1) { // 光从上沿垂直落到画面正中，黑岛从一个点迎上来：镜头始终正着，跟着光柱走，一点不横滚
      const n = at(t, pov - 0.22, pov + 1.02, 'io'), hh = 1.55 * Math.pow(44 / 1.55, 1 - n), d = lerp(1.6, 2.45, n), y = K.y + hh, x = foot.x - 0.28 * at(t, pov + 0.8, face); c.cam([x, y, foot.z + d], [x, K.y + lerp(-6, 0.36, at(n, 0.2, 1)), foot.z], lerp(46, 28, n)); }
    else if (near === 2) cv(c, mixCam({ p: [0.80, 3.33, -23.62], l: [0.09, 3.60, -22.34], fov: 20 }, { p: [0.72, 3.35, -23.50], l: [0.08, 3.62, -22.34], fov: 18.5 }, at(t, face, up, 'lin')));
    else if (near === 3) cv(c, mixCam(mixCam({ p: [2.52, 3.30, -23.45], l: [0.38, 3.64, -22.64], fov: 30 }, { p: [2.72, 3.42, -23.34], l: [0.42, 3.78, -22.68], fov: 32.5 }, at(t, up + 0.02, hang - 0.06, 'io')), { p: [2.66, 3.43, -23.32], l: [0.42, 3.78, -22.68], fov: 32 }, at(t, hang, isle, 'lin'))); // 跟着桃往上抬、往后让：断枝从右上伸进来，枝、柄、桃、手都在画里
    else if (near === 4) cv(c, { p: [1.75, K.y + 1.25, K.z + 2.6], l: [0.55, K.y + 0.55, K.z - 0.3], fov: 34 });
    else { cv(c, mixCam({ p: [-2.35, 3.45, -15.9], l: [0.45, 4.05, -23], fov: 32 }, { p: [-2.45, 3.45, -15.1], l: [0.45, 4.25, -23], fov: 33.5 }, at(t, wide - 0.4, c.dur + 0.6, 'out'))); c.fx('a6_hei', { p: [30, -14, -90], s: [34, 24], k: 0.94 }); c.fx('a6_hei', { key: 'shen', p: [9.6, 1.5, -58], s: [10, 13], k: 0.84 }); c.fx('a6_hei', { key: 'ren', p: [5.2, 2.9, -40], s: [6.4, 7.5], k: 0.88 }); /* 他身后让出一块干净的夜，剪影才立得住 */ }
    // —— 光：桃是唯一的暖光，星光从背后勾边；挂桃那几下，冷边减半、只打一侧，脸和胳膊全交给桃
    c.light(0, P.clone().add(near === 2 ? V(0.02, 0.12, -0.10) : near === 3 ? V(0.10, -0.05, -0.26) : near === 5 ? V(-0.05, 0.08, 0.62) : V(0, 0.2, -0.10)), WARM, near >= 5 ? 5.5 : near === 3 ? 2.6 : near === 0 ? 1.7 : 1.25, near === 3 ? 6 : 5); c.light(2, near === 3 ? [-1.2, 4.6, -21.0] : [0.4, 5.6, -24.6], 0xaec6ff, near === 3 ? 1.8 : near >= 5 ? 9 : 0, 9); c.rim({ col: near === 5 ? 0xffe6c0 : COLD, int: near < 3 ? 1.6 : near === 3 ? 1.3 : near === 5 ? 3.6 : 3.2, dir: near === 3 ? [-1, 0.3, 0.5] : near < 4 ? [-0.3, 0.5, 1] : near === 5 ? [0.85, 0.45, -0.5] : [0.1, 0.5, -1], p: near === 3 ? 3.2 : 2.2 }); c.fill({ dir: near === 3 ? [0.9, 0.1, -0.6] : [-0.4, 0.5, 1], col: near === 3 ? 0xb8a890 : 0x7f9ad8, int: near === 3 ? 0.30 : 0.38 });
    qie(t, c, pov, face, up, isle, wide);
  },
};
