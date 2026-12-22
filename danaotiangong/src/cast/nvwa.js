// 女娲：由青紫星云凝成的巨人。只有剪影与光——侧脸、灵蛇髻、流成星河的长发与披帛、没入星雾的蛇尾。
// 上身雕刻见 sculpt/chars/nvwa.mjs（1.76 米高的比例，髋心在 y≈0.9）；手是巨掌本尊，挂在腕上，所以能拈石、能按天。
import * as THREE from 'three';
import { defineActor } from '../engine/registry.js';
import { fx } from '../engine/mat.js';
import { Q } from '../engine/globals.js';
import { decodeMesh } from '../lib/meshbin.js';
import { BONES } from '../lib/skeleton.js';
import { rng, clamp, smooth } from '../lib/util.js';
import { Foshou } from './foshou.js';
import { makeStars, sprinkle, NEBULA, nebulaU } from './xingchen.js';
import bytes from '../assets/mesh/nvwa.bin';

const D = Math.PI / 180, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), vec = (p) => (p.isVector3 ? p : V(...p)), HAND = 0.187;
const PAR = { hips: null, spine: 'hips', chest: 'spine', neck: 'chest', head: 'neck', clavL: 'chest', armL: 'clavL', foreL: 'armL', handL: 'foreL', clavR: 'chest', armR: 'clavR', foreR: 'armR', handR: 'foreR' };

// 星石的光：照在星云身上，像月光照着薄云
const STAR = /* glsl */`uniform vec4 uSt; uniform vec3 uStC; uniform float uS, uDark;
vec3 starLit(vec3 wp, vec3 n){ vec3 l=uSt.xyz-wp; float d=length(l)/uS; l=normalize(l+1e-6); float w=clamp(dot(n,l)*.82+.18,0.,1.); return uStC*uSt.w*w*w/(d*d*5.+.35); }`;

// —— 流带：沿一串控制点流动的许多细丝（发、披帛），丝与星共用同一条路
const NP = 12;
const PATH = /* glsl */`uniform vec3 uP[${NP}]; uniform vec4 uW; /* 起始半径, 末端半径, 飘动, 压扁 */ uniform float uS;
vec3 cat(float s){ float x=clamp(s,0.,.9999)*${NP - 1}.; int i=int(x); float f=x-float(i); vec3 b=uP[i], c=uP[min(i+1,${NP - 1})], a=i>0?uP[i-1]:b*2.-c, d=i+2<${NP}?uP[i+2]:c*2.-b; return .5*(2.*b+(c-a)*f+(2.*a-5.*b+4.*c-d)*f*f+(3.*b-a-3.*c+d)*f*f*f); }
vec3 flow(float s, vec2 o, float r1){ vec3 T=normalize(cat(min(s+.02,1.))-cat(max(s-.02,0.))+1e-6), A=normalize(cross(T,vec3(.13,.21,1.))), B=cross(A,T); float R=mix(uW.x,uW.y,pow(s,.8))*(1.+.35*sin(s*9.+r1*4.)); float t=uTime*.16; vec2 w=vec2(vnoise(vec3(s*3.2-t,r1*3.,o.x*2.)),vnoise(vec3(s*3.2-t+7.,r1*3.+4.,o.y*2.)))-.5;
  vec2 q=o*R+w*uW.z*s*1.6+vec2(sin(s*7.-t*5.+r1*1.5),cos(s*5.-t*4.+r1))*uW.z*s*.35; return cat(s)+(A*q.x+B*q.y*uW.w)*uS; }`;
function makeFlow({ n, seg = 40, stars, seed, wide = 0.012, u, k = 0.2 }) {
  const r = rng(seed), pos = [], at = [], ix = []; let c = 0;
  for (let i = 0; i < n; i++) { const a = r() * 6.283, m = Math.sqrt(r()), ox = Math.cos(a) * m, oy = Math.sin(a) * m, q = r(), L = 0.55 + 0.45 * r(); for (let j = 0; j <= seg; j++) for (let k = 0; k < 2; k++) { pos.push((j / seg) * L, k * 2 - 1, L); at.push(ox, oy, q, r() * 0 + i / n); } for (let j = 0; j < seg; j++) { const b = c + j * 2; ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } c += (seg + 1) * 2; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aF', new THREE.Float32BufferAttribute(at, 4)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(ix);
  const m = fx({ add: true, side: THREE.DoubleSide, fog: 0, uniforms: { ...u, uFk: { value: k } }, vdecl: `attribute vec4 aF; varying vec4 vF; varying vec2 vS; ${PATH}`, vs: `float s=position.x; vF=aF; vS=vec2(s/position.z,position.y); vec3 c0=flow(s,aF.xy,aF.z*6.), c1=flow(s+.012,aF.xy,aF.z*6.); vec3 sd=normalize(cross(c1-c0+1e-7,cameraPosition-c0)); p=c0+sd*position.y*${wide.toFixed(4)}*uS*(.35+1.3*aF.w*aF.w)*(.4+1.6*sin(3.1416*clamp(vS.x*.9+.08,0.,1.))); n=vec3(0.,0.,1.);`,
    decl: 'varying vec4 vF; varying vec2 vS; uniform vec3 uNA, uNB, uNC; uniform vec4 uNk; uniform float uDark, uFk;', fs: `float e=1.-vS.y*vS.y; float fl=vnoise(vec3(vS.x*9.-uTime*.35,vF.z*40.,1.)); float fd=smoothstep(0.,.06,vS.x)*pow(1.-vS.x,1.3); col=mix(mix(uNA,uNB,smoothstep(.2,.8,vF.z+vS.x*.4-.2)),uNC,.10+.5*pow(fl,3.))*(.16+1.1*fl*fl)*e*fd*uNk.x*(1.-.8*uDark); a=uFk;` });
  const mesh = new THREE.Mesh(g, m); mesh.renderOrder = 10; const N = Math.round(stars * Q.crowd), sg = new THREE.BufferGeometry(), R = new Float32Array(N * 4), P0 = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const a = r() * 6.283, w = Math.sqrt(-Math.log(1 - r() * 0.98)) * 0.75; P0.set([r(), Math.cos(a) * w, Math.sin(a) * w], i * 3); R.set([r(), r(), r(), r()], i * 4); } sg.setAttribute('position', new THREE.BufferAttribute(P0, 3)); sg.setAttribute('aR', new THREE.BufferAttribute(R, 4));
  const pts = makeStars({ geo: sg, uniforms: u, order: 11, decl: `${PATH} uniform vec3 uNA, uNB, uNC;`, body: `float s=fract(position.x+uTime*.012*(.4+aR.x)); vec2 o=position.yz*(1.+.5*s); p=flow(s,o,aR.x*6.); float big=pow(aR.w,12.); size=(.0022+.012*big)*uS; k=(.5+.5*sin(uTime*(1.+2.*aR.z)+aR.y*50.))*smoothstep(0.,.05,s)*pow(1.-s,.7)*(.55+2.2*big); col=mix(mix(uNA,uNB,aR.y)*2.6,uNC*1.5,.3+.6*aR.z);` });
  const o = new THREE.Group(); o.add(mesh, pts); o.traverse((x) => { x.frustumCulled = false; }); return { root: o, pts };
}

class Nvwa {
  constructor(stage) {
    const d = decodeMesh(bytes), J = d.joints; this.J = J; this.root = new THREE.Group(); this.fig = new THREE.Group(); this.root.add(this.fig);
    this.bones = BONES.map((n) => { const b = new THREE.Bone(); b.name = n; return b; }); this.by = Object.fromEntries(this.bones.map((b) => [b.name, b])); this.rest = {};
    BONES.forEach((n, i) => { const p = PAR[n], b = this.bones[i], q = p ? J[p] : [0, 0, 0], j = n in PAR ? J[n] : [0, 0, 0]; b.position.set(j[0] - q[0], j[1] - q[1], j[2] - q[2]); this.rest[n] = b.position.clone(); (p ? this.by[p] : this.fig).add(b); });
    this.fig.updateMatrixWorld(true); this.skel = new THREE.Skeleton(this.bones); const nb = nebulaU({ freq: 4.0 });
    this.u = { ...nb, uSt: { value: new THREE.Vector4() }, uStC: { value: new THREE.Color(0xffe9c4) }, uS: { value: 1 }, uDark: { value: 0 }, uE: { value: V(...J.foreL) }, uWr: { value: V(...J.handL) } };
    const fs = `if(vPart<.5){ vec3 e=uWr-uE, q=vec3(abs(vPos.x),vPos.yz); if(dot(q-uE,e)/dot(e,e)>.905&&q.x>uE.x) discard; } vec3 n=normalize(vNW); float fc=vPart<.5?vBake.w:0.; col=nebulaBody(vNp,n,vView,mix(vBake.y,.5,fc*.6),vBake.x,a); float nv=clamp(dot(n,vView),0.,1.); if(fc>0.) col*=1.-.55*fc*(1.-nv); vec3 edge=mix(uNA,uNC,.6)*(pow(1.-nv,3.)*.9+pow(1.-nv,8.)*1.5)*uNk.y; if(vPart<.5&&vBake.z>.3&&vBake.z<.7) { float bd=sin(atan(vPos.z+.01,vPos.y+abs(vPos.x)-1.6)*20.)*sin((abs(vPos.x)-vPos.y)*150.); col=col*.7+mix(uNA,uNC,.5)*(.03+.30*smoothstep(.52,.8,vBake.y)+.10*smoothstep(.4,.9,bd))*uNk.x; } else if(vPart<.5&&vBake.z>.7) col+=uNC*.22*pow(1.-abs(sin(atan(vPos.x,vPos.y-1.6)*34.+vnoise(vPos*30.)*2.5)),6.)*uNk.x;
      if(vPart>.5){ vec2 g=vec2(vTl.x*14.,vTl.y*92.); g.x+=.5*mod(floor(g.y),2.); vec2 f=fract(g)-vec2(.5,.0); float sc=smoothstep(.05,.0,abs(length(f*vec2(1.,.75))-.52)); col+=mix(uNA,uNC,.45)*sc*.34*(.4+pow(1.-nv,1.5))*uNk.x*(1.-vTl.y); }
      col=mix(col,edge,uDark); vec3 li=starLit(vWPos,n); col=mix(col,col*.55,fc*clamp(li.r,0.,1.)); col+=li*mix(vec3(.34,.40,.62),vec3(.92,.78,.70),fc)*mix(.5,1.,vBake.x)*(fc>.5?1.:.55+.45*vnoise(vNp*9.)); a=mix(a,.96,max(uDark,fc*clamp(li.r,0.,1.)));
      float fd=vPart>.5?1.-smoothstep(.45,1.,vTl.y+(vnoise(vNp*5.)-.5)*.35):1.; col*=fd; a*=fd;`;
    const o = { add: false, bake: true, fog: 0, uniforms: this.u, decl: `uniform vec3 uE, uWr; varying float vPart; varying vec3 vNp; varying vec2 vTl; ${NEBULA}${STAR}` };
    const mk = (tail) => { const m = fx({ ...o, bake: !tail, defines: tail ? { TAIL: 1 } : {}, vdecl: tail ? 'attribute vec2 aTl; varying float vPart; varying vec3 vNp; varying vec2 vTl;' : 'varying float vPart; varying vec3 vNp; varying vec2 vTl;', vs: tail ? 'vPart=1.; vTl=aTl; float an=aTl.x*6.2832; vNp=vec3(cos(an)*.14,aTl.y*2.6,sin(an)*.14); vBake=vec4(1.,.5,0.,0.);' : 'vPart=0.; vNp=p; vTl=vec2(0.);', fs }); return m; };
    const pair = (geo, tail, skin) => { for (const pre of [1, 0]) { const m = mk(tail), x = skin ? new THREE.SkinnedMesh(geo, m) : new THREE.Mesh(geo, m); if (pre) { m.colorWrite = false; m.depthWrite = true; } x.renderOrder = pre ? 8 : 9; x.frustumCulled = false; if (skin) { x.bind(this.skel, new THREE.Matrix4()); this.fig.add(x); } else this.root.add(x); } };
    pair(d.geos.head, false, true); pair(d.geos.body, false, true);
    // 皮肤上的星
    const wt = (g) => { const B = g.attributes.bake, P = g.attributes.position; return (i) => (P.getX(i) ** 2 > 0.16 ? 0.3 : 1) * (1 - 0.92 * B.getW(i)) * (0.4 + 2 * Math.abs(B.getY(i) - 0.5)); };
    for (const [k, n, s] of [['head', 1600, 3], ['body', 3800, 4]]) { const x = makeStars({ geo: sprinkle(d.geos[k], Math.round(n * Q.crowd), rng(s), { w: wt(d.geos[k]) }), skel: this.skel, order: 11, uniforms: this.u, attrs: 'attribute vec3 aN; attribute vec4 aB;', decl: 'uniform float uS, uDark; uniform vec3 uNA, uNB, uNC, uE, uWr;', body: `float far=step(.8,aR.x), ph=fract(aR.y+uTime*(.02+.03*aR.z)); p+=aN*(.002+far*ph*.10)+(vec3(vnoise(p*6.+uTime*.1),vnoise(p*6.+9.),vnoise(p*6.+17.))-.5)*far*ph*.2; float big=pow(aR.w,10.); size=(.0018+.008*big)*uS; k=(.55+.45*sin(uTime*(1.+3.*aR.z)+aR.y*50.))*(.5+2.*big)*mix(1.,(1.-ph)*smoothstep(0.,.1,ph),far); col=mix(mix(uNA,uNB,aR.y)*2.2,uNC*1.4,.35+.5*aR.x);
      vec3 e=uWr-uE, q=vec3(abs(position.x),position.yz); if(q.x>uE.x&&dot(q-uE,e)/dot(e,e)>.905) k=0.;` }); this.fig.add(x); }
    // 蛇尾：每帧由控制点重算的一根管
    const S = 110, A = 18, nV = (S + 1) * (A + 1); this.S = S; this.A = A; const g = (this.tg = new THREE.BufferGeometry()), tl = new Float32Array(nV * 2), ix = []; for (let i = 0; i <= S; i++) for (let j = 0; j <= A; j++) { tl.set([j / A, i / S], (i * (A + 1) + j) * 2); if (i < S && j < A) { const a = i * (A + 1) + j, b = a + A + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); } }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nV * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nV * 3), 3)); g.setAttribute('uv', new THREE.BufferAttribute(tl, 2)); g.setAttribute('aTl', new THREE.BufferAttribute(tl, 2)); g.setIndex(ix); pair(g, true, false);
    // 流带
    const fu = (w) => ({ uP: { value: Array.from({ length: NP }, () => V()) }, uW: { value: new THREE.Vector4(...w) }, uS: this.u.uS, uNA: nb.uNA, uNB: nb.uNB, uNC: nb.uNC, uNk: nb.uNk, uDark: this.u.uDark });
    this.hu = fu([0.075, 0.34, 0.30, 1]); this.su = fu([0.02, 0.13, 0.16, 1]); this.tu = fu([0.10, 0.42, 0.24, 1]);
    this.hairF = makeFlow({ n: 210, stars: 7000, seed: 11, wide: 0.006, k: 0.30, u: this.hu }); this.shawl = makeFlow({ n: 46, stars: 1500, seed: 12, wide: 0.007, k: 0.26, u: this.su }); this.mist = makeFlow({ n: 26, stars: 5200, seed: 13, wide: 0.016, k: 0.05, u: this.tu }); this.flows = [this.hairF, this.shawl, this.mist]; this.flows.forEach((f) => this.root.add(f.root));
    this.hands = { R: new Foshou(stage), L: new Foshou(stage, { flip: true }) }; this.root.add(this.hands.R.root, this.hands.L.root); this.reset();
  }
  reset() {
    this.pos = V(); this.eul = new THREE.Euler(0, 0, 0, 'YXZ'); this.sc = 1; this.R = { torso: [0, 0, 0], neck: [0, 0, 0], head: [0, 0, 0] }; this.reachT = {}; this.windV = V(-1, 0.25, -0.35); this.hl = 1.9; this.tailD = { dir: V(-0.5, -1, -0.25), len: 3.0, curl: 1 }; this.sk = 1; this.shawlK = 1; this.t = 0;
    this.u.uNk.value.set(1, 1, 1, 4.0); this.u.uSt.value.set(0, 0, 0, 0); this.u.uStC.value.set(0xffe9c4); this.u.uDark.value = 0; for (const s of ['L', 'R']) { const h = this.hands[s]; h.reset(); h.mode('nebula').pose('relax'); } return this;
  }
  // —— 摆放（世界坐标；scale 1 = 真人大小，补天那几镜请给几百上千）
  at(x, y, z) { this.pos.copy(x.isVector3 ? x : Array.isArray(x) ? V(...x) : V(x, y, z)); return this; }
  scale(s) { this.sc = s; return this; }
  /** 朝向（度）：yaw 0 面向 +Z；pitch 正 = 前俯；roll 侧倾 */
  face(yaw = 0, pitch = 0, roll = 0) { this.eul.set(pitch * D, yaw * D, roll * D, 'YXZ'); return this; }
  /** 腰背 [前俯, 左右转, 侧弯] 度 */
  torso(x = 0, y = 0, z = 0) { this.R.torso = [x, y, z]; return this; }
  /** 头 [低头, 左右转, 歪头] 度；颈分担四成 */
  head(x = 0, y = 0, z = 0) { this.R.head = [x, y, z]; return this; }
  /** 手（Foshou 实例，可直接 .pose()/.pose5()）：side 'R' | 'L' */
  hand(side = 'R') { return this.hands[side]; }
  /** 把某只手的掌心送到世界点 p。palm 掌心朝向、fingers 五指朝向（世界方向）；pole 肘往哪边拐；k 0..1 与垂手姿势混合；够不着时手停在臂长处 */
  reach(side, p, { palm = [0, 0, 1], fingers = [0, 1, 0], pole = [0, -1, -0.3], k = 1 } = {}) { this.reachT[side] = { p: vec(p).clone(), palm: vec(palm).clone(), fingers: vec(fingers).clone(), pole: vec(pole).clone(), k }; return this; }
  /** 发与披帛往哪边飘（世界方向）；len 发长（身体单位），shawl 披帛浓淡 0..1 */
  wind(dir, { len = 1.9, shawl = 1 } = {}) { this.windV.copy(vec(dir)); this.hl = len; this.shawlK = shawl; return this; }
  /** 蛇尾伸向哪边，len 长度，curl 0..2 盘曲 */
  tail(dir, { len = 3.0, curl = 1 } = {}) { this.tailD = { dir: vec(dir).clone(), len, curl }; return this; }
  /** 星石的光：pos 世界坐标，k 强度，col 光色（补天的星用默认白金；最后那块用橘红 0xff7a3c） */
  star(pos, k = 1, col = 0xffe9c4) { const p = vec(pos); this.u.uSt.value.set(p.x, p.y, p.z, k); this.u.uStC.value.set(col); this.st = [p.clone(), k, col]; return this; }
  /** 整体浓淡 0..1；dark 0..1 内里沉下去，只剩一道剪影与边光；edge 边光倍数；stars 身上星点倍数 */
  k(k = 1, { dark = 0, edge = 1, stars = 1 } = {}) { this.u.uNk.value.set(k, k * edge, stars * k, 4.0); this.sk = k * stars; this.u.uDark.value = dark; return this; }
  /** 世界坐标：'mouth' 唇前 'face' 眉心 'head' 'chest' 'hips' 或骨名 */
  point(n) { this.solve(); const u = this.J.head, h = this.by.head; const off = { mouth: [0, 1.76 - 0.2286 * 0.775 - u[1], 0.115], face: [0, 1.76 - 0.2286 * 0.45 - u[1], 0.1] }[n]; return off ? V(...off).applyMatrix4(h.matrixWorld) : this.by[n].getWorldPosition(V()); }
  solve() {
    const f = this.fig, q = new THREE.Quaternion(), E = new THREE.Euler(), set = (n, x, y, z) => this.by[n].quaternion.setFromEuler(E.set(x * D, y * D, z * D, 'YXZ')); f.position.copy(this.pos); f.quaternion.setFromEuler(this.eul); f.scale.setScalar(this.sc); f.updateMatrixWorld(true);
    // at() 指的是髋心，方便从腰往上构图
    f.position.sub(V(...this.J.hips).multiplyScalar(this.sc).applyQuaternion(f.quaternion)); const T = this.R.torso, Hd = this.R.head; set('spine', T[0] * 0.5, T[1] * 0.45, T[2] * 0.5); set('chest', T[0] * 0.5, T[1] * 0.55, T[2] * 0.5); set('neck', Hd[0] * 0.4, Hd[1] * 0.4, Hd[2] * 0.4); set('head', Hd[0] * 0.6, Hd[1] * 0.6, Hd[2] * 0.6);
    for (const s of ['L', 'R']) { const m = s === 'L' ? 1 : -1; set('clav' + s, 0, 0, 0); set('arm' + s, 6, 0, -m * 30); set('fore' + s, -14, 0, -m * 6); set('hand' + s, 0, 0, 0); } f.updateMatrixWorld(true);
    for (const s of ['L', 'R']) this.arm(s);
  }
  arm(s) {
    const h = this.hands[s], R = this.reachT[s], b = this.by, hs = HAND * this.sc, A = b['arm' + s], F = b['fore' + s], W = b['hand' + s], pa = V(), pf = V(), pw = V(); h.scale(hs);
    const restDir = (n, c) => V(...this.J[c]).sub(V(...this.J[n])).normalize(), wq = new THREE.Quaternion(), figQ = this.fig.quaternion;
    // 让骨 n（静止时指向 c）指向世界方向 dir
    const pointAt = (n, c, dir) => { const B = b[n], pq = B.parent.getWorldQuaternion(new THREE.Quaternion()), r = restDir(n, c), l = dir.clone().applyQuaternion(pq.clone().invert()); B.quaternion.setFromUnitVectors(r, l.normalize()); B.updateMatrixWorld(true); };
    if (R) {
      h.aim(R.fingers, R.palm).palmAt(R.p); const tw = h.point('wrist'); A.getWorldPosition(pa); F.getWorldPosition(pf); W.getWorldPosition(pw); if (R.k < 1) tw.lerp(pw, 1 - R.k);
      // 肩先跟过去一点，再解两段骨
      const m = s === 'L' ? 1 : -1, rl = tw.clone().sub(pa).divideScalar(this.sc).applyQuaternion(figQ.clone().invert()); b['clav' + s].quaternion.setFromEuler(new THREE.Euler(0, -m * clamp(rl.z * 0.35, -0.2, 0.35) , m * clamp(rl.y * 0.42, -0.15, 0.42), 'YXZ')); b['clav' + s].updateMatrixWorld(true); A.getWorldPosition(pa);
      const l1 = this.rest['fore' + s].length() * this.sc, l2 = this.rest['hand' + s].length() * this.sc, to = tw.clone().sub(pa), dd = Math.min(to.length(), (l1 + l2) * 0.997); to.normalize(); const c = clamp((l1 * l1 + dd * dd - l2 * l2) / (2 * l1 * dd), -1, 1), pole = R.pole.clone().addScaledVector(to, -R.pole.dot(to)); if (pole.lengthSq() < 1e-8) pole.set(0, -1, 0.01); pole.normalize();
      const e = pa.clone().addScaledVector(to, l1 * c).addScaledVector(pole, l1 * Math.sqrt(1 - c * c)), w = pa.clone().addScaledVector(to, dd); pointAt('arm' + s, 'fore' + s, e.clone().sub(pa)); pointAt('fore' + s, 'hand' + s, w.clone().sub(e)); h.at(w); h.forearm(e.clone().sub(w));
    } else { F.getWorldPosition(pf); W.getWorldPosition(pw); const dir = pw.clone().sub(pf).normalize(), fq = figQ, palm = V(s === 'L' ? -0.8 : 0.8, -0.2, -0.1).applyQuaternion(fq); h.aim(dir, palm).at(pw); h.forearm(dir.clone().negate()); }
    if (this.st) h.lamp(this.st[1], { at: this.st[0], r: 0 }).lampColor(this.st[2]); wq.identity();
  }
  commit() {
    this.solve(); const s = this.sc, u = this.u, t = U_time(); u.uS.value = s; const k = u.uNk.value; for (const h of [this.hands.L, this.hands.R]) { h.nk = clamp(k.x); h.dark?.(u.uDark.value); h.commit(); }
    const nv = V(), wd = this.windV.clone().normalize(), side = V().crossVectors(wd, V(0, 0, 1)); if (side.lengthSq() < 1e-4) side.set(0, 1, 0); side.normalize();
    // 发：从后脑往风里去，走一条缓缓摆的 S
    const hm = this.by.head.matrixWorld, y0 = this.J.head[1], P = this.hu.uP.value, a = V(0, 1.76 - 0.2286 * 0.42 - y0, -0.075).applyMatrix4(hm), b1 = V(0, 1.76 - 0.2286 * 0.62 - y0, -0.17).applyMatrix4(hm), d0 = b1.clone().sub(a).normalize(); P[0].copy(a); P[1].copy(b1); for (let i = 2; i < NP; i++) { const x = (i - 1) / (NP - 2); P[i].copy(b1).addScaledVector(d0, s * 0.35 * Math.sin(x * 1.57)).addScaledVector(wd, s * this.hl * x).addScaledVector(side, s * 0.20 * x * Math.sin(x * 5.2 - t * 0.35)).addScaledVector(V(0, -1, 0), s * 0.35 * x * (1 - x) * 1.6); }
    // 披帛：右肘绕背后到左肘再飘走
    const eR = this.by.foreR.getWorldPosition(V()), eL = this.by.foreL.getWorldPosition(V()), bk = V(0, 0.02, -0.24).applyMatrix4(this.by.chest.matrixWorld), S = this.su.uP.value; S[0].copy(eR).addScaledVector(wd, s * 0.5).addScaledVector(side, -s * 0.35); S[1].copy(eR).addScaledVector(V(0, -1, 0), s * 0.05); S[2].copy(eR).lerp(bk, 0.5).addScaledVector(V(0, 1, 0), s * 0.06); S[3].copy(bk); S[4].copy(eL).lerp(bk, 0.45).addScaledVector(V(0, 1, 0), s * 0.06); S[5].copy(eL).addScaledVector(V(0, -1, 0), s * 0.05); for (let i = 6; i < NP; i++) { const x = (i - 5) / (NP - 6); S[i].copy(eL).addScaledVector(wd, s * 1.7 * x).addScaledVector(side, s * 0.30 * Math.sin(x * 5.4 - t * 0.4)).addScaledVector(V(0, -1, 0), s * 0.45 * x); }
    this.shawl.root.visible = this.shawlK > 0; this.flows.forEach((f, i) => { f.pts.material.uniforms.uK.value = this.sk * (1 - 0.6 * u.uDark.value) * (i === 1 ? this.shawlK : 1); });
    // 尾：从髋往下，左右回环着沉进星雾
    const TD = this.tailD, dn = V(0, -1, 0).transformDirection(this.by.hips.matrixWorld), td = TD.dir.clone().normalize(), sx = V().crossVectors(td, V(0, 0, 1)); if (sx.lengthSq() < 1e-4) sx.set(1, 0, 0); sx.normalize(); const sy = V().crossVectors(sx, td), o = this.by.hips.getWorldPosition(V()), pts = [o.clone().addScaledVector(dn, s * 0.03), o.clone().addScaledVector(dn, s * 0.18)]; for (let i = 1; i < 12; i++) { const x = i / 11, w = TD.curl * s * 0.36 * smooth(clamp(x * 2.2)); pts.push(o.clone().addScaledVector(dn, s * 0.34 * (1 - Math.exp(-x * 5))).addScaledVector(td, s * TD.len * x).addScaledVector(sx, w * Math.sin(x * 9.5 - t * 0.22)).addScaledVector(sy, w * 0.7 * Math.cos(x * 9.5 - t * 0.22) - w * 0.7 * 0.0)); }
    const cv = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), Sg = this.S, An = this.A, pos = this.tg.attributes.position, nrm = this.tg.attributes.normal, X0 = V(1, 0, 0).transformDirection(this.by.hips.matrixWorld), c = V(), T = V(), B = V(), N = X0.clone(); for (let i = 0; i <= Sg; i++) { const v = i / Sg; cv.getPoint(v, c); cv.getTangent(v, T); N.addScaledVector(T, -N.dot(T)).normalize(); B.crossVectors(T, N); const g = smooth(clamp(v * 7)), r = s * (0.153 + 0.012 * Math.sin(clamp(v * 9) * 3.14)) * Math.pow(1 - v, 0.72), rx = r, rz = r * (0.745 + 0.255 * g); for (let j = 0; j <= An; j++) { const a2 = (j / An) * 6.28318, ca = Math.cos(a2), sa = Math.sin(a2), id = i * (An + 1) + j; pos.setXYZ(id, c.x + N.x * ca * rx + B.x * sa * rz, c.y + N.y * ca * rx + B.y * sa * rz, c.z + N.z * ca * rx + B.z * sa * rz); nv.copy(N).multiplyScalar(ca / rx).addScaledVector(B, sa / rz).normalize(); nrm.setXYZ(id, nv.x, nv.y, nv.z); } } pos.needsUpdate = nrm.needsUpdate = true;
    const M = this.tu.uP.value; for (let i = 0; i < NP; i++) cv.getPoint(0.06 + 0.94 * (i / (NP - 1)), M[i]);
  }
}
import { U } from '../engine/globals.js';
const U_time = () => U.uTime.value;
defineActor('nvwa', (stage) => new Nvwa(stage));
export { Nvwa };
