// 第七幕（上）　没主的灯：7-1、7-2。几乎没有音乐，每一次停顿都是台词
import * as THREE from 'three';
import { V, TAU, at, kf, win, lerp, clamp, smooth, rng, wob } from '../lib/util.js';
import { pullBack } from '../sets/lingxiao.js';
import '../sets/pantao.js';
import { defineFx } from '../engine/registry.js';
import { fx, mat, mesh } from '../engine/mat.js';
import { lamps, worlds } from '../sets/kit/lamp.js';
import { miniGeo, PART } from '../sets/kit/mini.js';
import { Mini } from '../sets/kit/minikit.js';
import { branch } from '../sets/kit/branch.js';
import '../fx/index.js';
import '../cast/wukong.js';
import '../cast/rulai.js';
import '../cast/haizi.js';
import { wk, idle, blink, cv, mixCam, bareHands } from './common.js';

/** 小村屋顶上的一缕炊烟：越往上越散、越歪。{ p 烟囱口, h 高, w 顶上的宽, k, seed } */
defineFx('a7_yan', () => {
  const m = fx({ add: false, side: THREE.DoubleSide, uniforms: { uA: { value: new THREE.Vector4() }, uW: { value: new THREE.Vector2() } }, vdecl: 'uniform vec4 uA; uniform vec2 uW; varying float vY;', decl: 'uniform vec2 uW; varying float vY;',
    vs: '{ float y=uv.y; vY=y; vec3 q=uA.xyz+vec3(uA.w*(.16*sin(y*5.-uTime*.5+uW.y)*y+.22*y*y),uA.w*y,0.); vec3 v=cameraPosition-q; vec3 sd=normalize(vec3(v.z,0.,-v.x)+vec3(1e-5,0.,0.)); p=q+sd*(uv.x-.5)*2.*uW.x*(.18+.82*y); }',
    fs: 'float x=(vUv.x-.5)*2.; float n=fbm3(vec3(x*1.6+uW.y,vY*4.-uTime*.35,uW.y)); float e=1.-x*x; a=smoothstep(.0,.8,e*(.45+n))*smoothstep(0.,.05,vY)*pow(1.-vY,1.3)*.75; col=mix(vec3(.95,.86,.70),vec3(.42,.50,.66),vY);' }), q = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 1, 30), m); q.frustumCulled = false; q.renderOrder = 7;
  return { root: q, set({ p, h = 0.5, w = 0.06, k = 1, seed = 0 }) { m.uniforms.uA.value.set(p.x, p.y, p.z, h); m.uniforms.uW.value.set(w, seed * 7.3); m.uniforms.uK.value = k; } };
});

const FLY = new THREE.CatmullRomCurve3([[0, 22, -5.5], [2, 38, -9], [22, 56, -20], [80, 78, -45], [190, 118, -90]].map((p) => V(...p)));
/** 破顶里漏出来的光：一团从洞口往上散的柔光，没有丝、不像火。{ p 洞口, h 高, w:[底宽, 顶宽], k } */
defineFx('a7_guang', () => {
  const m = fx({ side: THREE.DoubleSide, uniforms: { uA: { value: new THREE.Vector4() }, uW: { value: new THREE.Vector2() } }, vdecl: 'uniform vec4 uA; uniform vec2 uW;',
    vs: '{ float y=uv.y; vec3 q=uA.xyz+vec3(0.,uA.w*y,0.); vec3 v=cameraPosition-q; vec3 sd=normalize(vec3(v.z,0.,-v.x)+vec3(1e-5,0.,0.)); p=q+sd*(uv.x-.5)*2.*mix(uW.x,uW.y,y); }',
    fs: 'float x=(vUv.x-.5)*2.; float e=max(0.,1.-x*x); float n=vnoise(vec3(x*1.6,vUv.y*2.4-uTime*.12,uTime*.05)); a=1.; col=mix(vec3(1.,.80,.46),vec3(.58,.40,.18),vUv.y)*e*e*pow(1.-vUv.y,2.2)*(.75+.5*n);' }), q = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 1, 12), m); q.frustumCulled = false; q.renderOrder = 15;
  return { root: q, set({ p, h = 10, w = [1, 2], k = 1 }) { m.uniforms.uA.value.set(p.x, p.y, p.z, h); m.uniforms.uW.value.set(...w); m.uniforms.uK.value = k; } };
});

/** 微缩地面上某一点有多高（单位半径坐标，未转 yaw）：取最近的地面顶点 */
const GH = {}, groundY = (kind, seed, x, z) => (GH[`${kind}${seed}${x.toFixed(3)}${z.toFixed(3)}`] ??= (() => { const g = miniGeo(kind, seed, 2), P = g.attributes.position, B = g.attributes.bake; let d0 = 9, y = 0; for (let i = 0; i < P.count; i++) if (B.getY(i) < 0.5) { const d = (P.getX(i) - x) ** 2 + (P.getZ(i) - z) ** 2; if (d < d0) { d0 = d; y = P.getY(i); } } return y; })());

/** 从一套小世界几何的索引里挑三角形：keep(部位) 为真的留下 */
const pick = (g, keep) => { const I = g.index.array, B = g.attributes.bake, o = []; for (let i = 0; i < I.length; i += 3) if (keep(Math.round(B.getY(I[i])), g.attributes.position.getX(I[i]), g.attributes.position.getZ(I[i]))) o.push(I[i], I[i + 1], I[i + 2]); return o; };
/** 小世界里那只烘死的鸟单拆出来，好让它抬头、抖羽毛：转正成头朝 +x、脚在原点、头顶高约 1（与 mini.js 里 bird(m, [0, .44, .02], .3) 的摆法互逆） */
const birdGeo = () => {
  const a = miniGeo('niao', 1, 2), id = pick(a, (p) => p === PART.bird), map = new Map(), P = [], N = [], C = [], K = [], T = [], I = [], A = a.attributes, cs = Math.cos(-0.5), sn = Math.sin(-0.5), inv = (x, y, z) => [x * cs - z * sn, y, x * sn + z * cs];
  for (const i of id) { if (!map.has(i)) { map.set(i, map.size); P.push(...inv(A.position.getX(i) / 0.3, (A.position.getY(i) - 0.44) / 0.3, (A.position.getZ(i) - 0.02) / 0.3)); N.push(...inv(A.normal.getX(i), A.normal.getY(i), A.normal.getZ(i))); C.push(A.aC.getX(i), A.aC.getY(i), A.aC.getZ(i)); K.push(A.bake.getX(i), A.bake.getY(i), A.bake.getZ(i), A.bake.getW(i)); T.push(A.uv.getX(i), A.uv.getY(i)); } I.push(map.get(i)); }
  const g = new THREE.BufferGeometry(); for (const [n, q, k] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['bake', K, 4], ['uv', T, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(q, k)); g.setIndex(I); return g;
};

/** 7-2 的三站。每一站一盏灯、一户主人；越走越空：枝繁星密 → 一根细枝 → 什么都没有。 */
const ZHAN = [
  { len: 2.25, w: 1.2, kind: 'cun', s: 1.15, seed: 2, yaw: 0.5, tint: 'bai' },
  { len: 1.62, w: 0.62, kind: 'niao', s: 0.8, seed: 1, yaw: 0.2, tint: 'qing' },
  { len: 3.2, w: 0.72, kind: 'cao', s: 1.35, seed: 1, yaw: 0.3, tint: 'bai' },
];
/** 第 z 站的地面在（离灯脚 X, Z 米处）有多高：换回未转 yaw 的单位坐标去查 */
const gy = (z, X, Z) => { const x = X / z.s, y = Z / z.s, c = Math.cos(z.yaw), n = Math.sin(z.yaw); return z.s * groundY(z.kind, z.seed, c * x + n * y, -n * x + c * y); };
defineFx('a7_zhan', () => {
  const root = new THREE.Group(), O = V(0, 0, 0), R = rng(5);
  const G = ZHAN.map((z, i) => { const g = new THREE.Group(), L = lamps({ items: [{ p: O, s: 0.13, tint: z.tint, len: z.len, w: z.w, seed: 0.2 + i * 0.3 }], twig: false, detail: 2 }), W = worlds({ items: [{ p: V(0, -z.len, 0), s: z.s, kind: z.kind, seed: z.seed, yaw: z.yaw, tint: z.tint }], detail: 2 }); const cz = Math.cos(z.yaw), sz = Math.sin(z.yaw), near = (x, y) => { const X = (x * cz - y * sz) * z.s - KID[0], Y = (x * sz + y * cz) * z.s - KID[1]; return Math.abs(X) < 0.30 && Y > -0.34; }; // 换到世界朝向，看是不是挡在孩子跟前
    W.root.traverse((o) => { if (o.geometry?.attributes.bake) o.geometry.setIndex(pick(o.geometry, i ? (p) => p !== PART.bird && p !== PART.sprout : (p, x, y) => p === PART.ground || p === PART.path || !near(x, y))); }); /* 鸟和草另放会动的；孩子跟前的树挪开 */ g.add(L.root, W.root); root.add(g); return { g, L, W, B: [], X: null }; });
  // 第一站：几根枝，挂着十来盏别人家的灯；第二站：一根细枝
  const br = (i, o) => { const b = branch(o); G[i].g.add(b.root); G[i].B.push(b); return b; };
  const b0 = [br(0, { pts: [[6.5, 2.7, -3.0], [3.4, 1.45, -1.5], [1.3, 0.72, -0.4], [0.0, 0.17, 0]], r0: 0.17, r1: 0.026, seed: 3, twigs: 5, twigLen: 0.16, droop: 0.6 }), br(0, { pts: [[13, 1.6, -9], [8.5, 0.6, -8.4], [5.2, 1.0, -8], [2.4, 0.5, -7.6]], r0: 0.34, r1: 0.05, seed: 5, twigs: 9, twigLen: 0.3, droop: 0.7 }), br(0, { pts: [[-15, 5.4, -9.5], [-9.4, 3.2, -8.6], [-6.0, 2.5, -8], [-3.4, 1.4, -7.6]], r0: 0.34, r1: 0.05, seed: 8, twigs: 9, twigLen: 0.3, droop: 0.7 })];
  const it = b0.flatMap((b, j) => (j ? b.tips : b.tips.filter((p) => p.x > 0.9)).map((p) => ({ p: p.clone().add(V(0, -0.1, 0)), s: j ? 0.10 + 0.04 * R() : 0.05, tint: ['bai', 'bai', 'qing', 'bai', 'fen'][Math.floor(R() * 5)], len: (j ? 2.4 : 1.2) * (1 + R()), w: (j ? 0.26 : 0.13) + 0.08 * R(), seed: R(), k: 0.7 }))), X = lamps({ items: it, twig: true, detail: 1 }); G[0].X = X; const lai = new THREE.Group(); lai.add(b0[1].root, b0[2].root, X.root); root.add(lai); // 远处这两根枝和上面的灯单成一组：到了后两站，它就落在身后很远的地方
  br(1, { pts: [[3.4, 1.05, -0.9], [2.0, 0.66, -0.5], [0.9, 0.44, -0.2], [0.0, 0.16, 0]], r0: 0.036, r1: 0.012, seed: 4, twigs: 1, twigLen: 0.18, droop: 0.4, aura: 0.8 });
  return { root, set({ i = 0, at = O, lit = 1, cone = 1.5, k = 1, gain = 1.7, far = null }) { lai.visible = i === 0 || !!far; b0[1].root.visible = b0[2].root.visible = i < 2; if (far) lai.position.set(...far); else lai.position.set(0, 0, 0); if (i) { const q = i === 1 ? 1 : 0.42; X.set({ k: 1.3 * q, cone: 1.6 * q, breath: 0.4 }); b0[1].set({ k: q }); b0[2].set({ k: q }); } G.forEach((z, j) => { z.g.visible = i === j; }); const z = G[i]; root.position.copy(at); z.L.set({ k, cone: cone * k, breath: 0.12 }); z.W.set({ lit, gain, frost: 0, smoke: 0 }); z.B.forEach((b) => b.set({ k: 1 })); z.X?.set({ k: 1, cone: 1.2, breath: 0.4 }); } };
});

/** 石头上那只鸟。朝 +x，站高约 1（乘 scale）。{ p 脚, yaw, s, head 1 埋着头打盹 → 0 抬起来, turn 头往旁边转, puff 蓬毛 0..1, shake 抖 0..1 } */
defineFx('a7_niao', () => {
  const g = birdGeo();
  const u = { uN: { value: new THREE.Vector4() }, uTurn: { value: 0 } };
  const m = mat({ vertexColors: true, roughness: 0.78, side: THREE.DoubleSide, bake: true, uniforms: u, rim: 1.5, sss: 0x2a2018, vdecl: 'uniform vec4 uN; uniform float uTurn; vec2 r2(vec2 v,float a){ float c=cos(a),s=sin(a); return vec2(c*v.x-s*v.y,s*v.x+c*v.y); }',
    vert: 'float leg=1.-smoothstep(.20,.30,p.y+abs(p.x+.02)*.8), hw=smoothstep(.50,.76,p.y+.30*max(p.x,0.)), bd=1.-leg; float nz=vnoise(p*26.); p+=n*bd*(uN.y*(.045+.05*nz)*(1.-.6*hw)); { float a=-uN.x*1.05*hw; vec2 q=r2(p.xy-vec2(.20,.56),a); vec2 nq=r2(n.xy,a); p.xy=vec2(.20,.56)+q-vec2(.05,.09)*uN.x*hw; n.xy=nq; } { float a=uTurn*hw*hw+uN.z*sin(uTime*58.+p.y*5.)*.22*bd*(.35+hw); p.xz=r2(p.xz-vec2(.1*hw,0.),a)+vec2(.1*hw,0.); n.xz=r2(n.xz,a); } p.y+=uN.w*.012*bd;',
    decl: 'uniform vec4 uN;', surf: 'float eye=step(.93,bk.z)*step(.8,p.y); vec2 fu=uv; float ld=1.-smoothstep(.12,.45,length(fwidth(fu))); float body=step(6.5,bk.y); vec3 fe=lin(fu); s.h=fe.x*.010*ld*body*(1.-eye); s.col*=mix(1.,.70+.5*fe.x,ld*.8); s.rough=mix(.78,.12,eye); s.col=mix(s.col,vec3(.012),eye); if(eye>.5&&uN.x>.5) s.col=vec3(.20,.22,.26); s.ao=.55+.45*smoothstep(.2,.6,p.y);' });
  const q = mesh(g, m, { cast: true, receive: true, cull: false }), root = new THREE.Group(); root.add(q);
  return { root, set({ p, yaw = 0, s = 0.4, head = 0, turn = 0, puff = 0, shake = 0, breath = 0 }) { q.position.copy(p); q.rotation.y = yaw; q.scale.setScalar(s); u.uN.value.set(head, puff, shake, breath); u.uTurn.value = turn; } };
});

/** 一株刚冒头的草：两片对生的嫩叶，中间一点芯。{ p 根, yaw, s 高（米）, bend 被吹弯多少 -1..1, flut 叶子抖 0..1 } */
defineFx('a7_cao', () => {
  const m0 = new Mini(), st = (v) => [0.05 * Math.sin(v * 3.0), v, 0.03 * v * v];
  m0.grid(14, 24, (u, v) => { const a = u * TAU, w = lerp(0.036, 0.022, v) * (1 + 0.6 * Math.exp(-v * 10)), c = st(v * 0.72); return [c[0] + Math.sin(a) * w, c[1], c[2] + Math.cos(a) * w]; }, [0.55, 0.70, 0.30], 8, { r: 0.2 });
  const lf = (dir, L, w0, up, curl, rl = 0) => m0.grid(16, 24, (u, v) => { const c = st(0.70), x = (u - 0.5) * 2, w = w0 * Math.pow(Math.sin(Math.PI * Math.pow(Math.min(v, 0.999), 0.80)), 0.85), ox = v * L, y = ox * up - curl * v * v * L + Math.abs(x) * w * 0.5 + 0.012 * Math.sin(v * 16) * Math.abs(x); const cr = Math.cos(rl), sr = Math.sin(rl), nx = -Math.sign(Math.sin(dir)) * sr * 0.7, ny = sr * 0.7; /* rl 把叶面翻过来朝着镜头 */ return [c[0] + Math.sin(dir) * ox + (Math.cos(dir) * cr + nx) * x * w, c[1] + y + ny * x * w, c[2] + Math.cos(dir) * ox - Math.sin(dir) * cr * x * w]; }, (u, v) => [lerp(0.20, 0.46, v), lerp(0.42, 0.64, v), lerp(0.10, 0.15, v)], 8, { r: 0.8, flip: true });
  lf(1.25, 0.46, 0.15, 1.45, 0.72, 0.9); lf(-1.75, 0.42, 0.135, 1.7, 0.85, -0.8); lf(0.3, 0.17, 0.035, 2.6, 0.25); lf(-2.4, 0.13, 0.03, 2.9, 0.2);
  const g = m0.geo(); g.setAttribute('color', g.attributes.aC); g.deleteAttribute('aC'); const u = { uB: { value: new THREE.Vector2() } };
  const m = mat({ vertexColors: true, roughness: 0.42, side: THREE.DoubleSide, bake: true, uniforms: u, rim: 1.1, sss: 0x6f9a2c, vdecl: 'uniform vec2 uB;', vert: 'float h=max(p.y,0.); float a=uB.x*.62*h*h; p.x+=sin(a)*h; p.y-=(1.-cos(a))*h; float lf=step(.5,bk.z)*smoothstep(.03,.4,length(p.xz)); p.y+=lf*uB.y*.05*sin(uTime*31.+p.x*7.); p.x+=.012*sin(uTime*.9)*h*h;',
    surf: 'float lf=step(.5,bk.z); float md=abs(uv.x-.5); float vn=exp(-md*md*1100.)+.45*pow(max(0.,sin((uv.y*8.-md*5.)*6.2831)),10.); s.col*=1.+.55*vn*lf; s.h=-vn*.003*lf; s.emit+=s.col*.10*lf; s.ao=mix(.6,1.,smoothstep(0.,.3,p.y));' });
  const q = mesh(g, m, { cast: true, receive: true, cull: false }), root = new THREE.Group(); root.add(q);
  return { root, set({ p, yaw = 0, s = 0.36, bend = 0, flut = 0 }) { q.position.copy(p); q.rotation.y = yaw; q.scale.setScalar(s); u.uB.value.set(bend, flut); } };
});

const KID = [-0.42, 0.84]; // 村口那个孩子站在哪（离灯脚，米）
const COLD = 0xbcd2ff, WARM = 0xfff0cf;
const wu = (c) => bareHands(wk(c));
const SIT = 3.55, SKY = [-0.35, 0.80, 0.80]; // 殿里那个画面：他坐到圆窗右边去，让开如来的脸；每个画面把窗外的星空转到亮星不落在脸上
/** 某人此刻的声音有多响 0..1。如来没有口型，星尘跟着它一明一暗：快包络减慢包络，字头一亮、字缝一暗，看得出是他在说 */
const loud = (c, who) => { for (const l of c.shot.lines || []) if (l.who === who && l.env && c.t > l.at - 0.3 && c.t < l.at + l.dur + 0.5) {
  const f = (c.t - l.at) * 25, g = (sd) => { let v = 0, k = 0; for (let i = Math.floor(f - sd * 3); i <= f + sd * 3 + 1; i++) { const q = Math.exp(-((i - f) ** 2) / (2 * sd * sd)); k += q; v += q * (+l.env[i] || 0); } return v / k / 9; };
  return clamp(0.62 * g(5) + 2.6 * (g(1.5) - g(5)) * smooth(g(5) * 4)); } return 0; };
/** 坐在窗沿上：臀落实，两手撑在身侧，指头搭着沿口；小腿垂到窗外去。x 坐在哪，out 往窗外坐多少，turn 身子偏多少度 */
const sitSill = (w, W, x, { t = 0, yaw = 0, bow = 0, hand = [0.27, 0.27] } = {}) => {
  idle(w.at(x, W.y, W.z - 0.24).turn(180 + yaw).pose('sit'), t, 0.5).hips([0.006 * wob(t * 0.45), -0.93, 0]) /* idle 会把重心写回站高，坐姿的重心要写在它后面 */.lean([2 + 5 * bow, 0, 0]).spine([9 + 9 * bow, 0, 0]);
  const a = w.w.yaw, f = V(Math.sin(a), 0, Math.cos(a)), l = V(f.z, 0, -f.x), P = w.w.p;
  ['L', 'R'].forEach((h, i) => w.arm(h, { p: P.clone().addScaledVector(l, (i ? -1 : 1) * hand[i]).addScaledVector(f, -0.10).add(V(0, 0.040, 0)), space: 'world', pole: [0.5, 0.1, -1], fingers: [0.18, -0.22, 1], palm: [0, -1, -0.1], hand: 'relax' }));
  return w;
};

export default {
  // 7-1　那不是夜空，是一张脸。9 秒，三个画面
  //  0–1.6      悟空实实地坐在窗沿上，手撑着，小腿悬在窗外轻轻晃。满天的星，好像有几颗挪了挪         悬着的脚，再到他的侧脸
  //  1.6–2.5    “你找什么？”像邻居隔着墙问话。散着的星随声音一明一暗；他没有回头，脚停了，耳朵动了一下   耳朵，然后是那道弧
  //  3.2–4.9    “一盏没主的灯。”还是看着外头答。桃灯已经推出画面上缘，只剩它照在脸上的暖             嘴和侧脸，然后是星星里的眉眼
  //  5.24       切到殿里：圆窗里嵌着一张大得装不下的脸，垂着眼；他是窗沿右边、脸外星空前一个小黑点
  //  5.4–6.9    “找到了，归你。”唇上的星尘跟着每个字亮；他抬起头。镜头退到空御座后面，停住
  //  7.7–9      切到殿外：没有一扇窗亮着，只有那张脸的暗金从破顶漏出来。8.2 秒，一粒金星从破顶窜出去，往右上 → 接 7-2
  '7-1': (t, u, c) => {
    const a = c.line(0), b = c.line(1), d = c.line(2), T1 = b.end + 0.38, T2 = c.dur - 1.3, OUT = T2 + 0.55, sh = t < T1 ? 0 : t < T2 ? 1 : 2, say = loud(c, '如来');
    const s = c.set('lingxiao', { broken: 1, flow: 1, seatLamp: 0, dark: 1, cut: 1, roof: sh === 2 ? 1 : 0, lantern: 0, shards: sh === 2 ? 1 : 0, tree: sh ? 0 : 1 - at(t, 0.3, a.end), treeK: sh ? 0 : 1 - at(t, 0.3, b.at), home: sh ? 0 : 1 - at(t, 0.3, b.at), skyRot: SKY[sh],
      zhi: sh === 2 ? 0 : 1, zhiAt: sh === 1 ? { d: [SIT, 0, 0], yaw: -0.62 } : null, tao: sh === 2 ? null : { cone: sh ? 0.3 : 0.4 * (1 - at(t, 1.7, 2.9)), p: [0.58 + (sh ? SIT : 0), 3.98, -22.83] } }), A = s.anchors, W = A.sill;
    const swing = 1 - at(t, a.at + 0.05, a.at + 0.55) + 0.25 * at(t, b.end + 0.1, b.end + 0.7);
    if (sh < 2) {
      const w = sitSill(wu(c), W, W.x + (sh ? SIT : 0), { t, yaw: sh ? 10 : 0, bow: sh ? 1 : 0, hand: sh ? [0.25, 0.25] : [0.29, 0.30] }), up = at(t, d.at + 0.55, d.end + 0.1); // 两手撑着窗沿
      w.head({ pitch: sh ? 2 - 22 * up : 2, yaw: sh ? 16 * up : -20 }).eyes({ yaw: -6, pitch: 4 }).mood('平静');
      for (const h of 'LR') { const x = sh ? 0 : Math.sin(t * 3.3 + (h === 'L' ? 0 : 2.5)) * swing; w.leg(h, { p: [0.05, -0.42 + 0.05 * Math.abs(x), 0.59 + 0.15 * x], pole: [0.12, 1, 0.7], foot: [16 + 16 * x, 6], air: true }); } // 小腿垂在窗外，一前一后地晃；一听见问话就停
      w.tail(sh ? { lift: -34, curl: 40, side: 26 } : { lift: -8, curl: 95, side: 34 }).floor(W.y);
      w.ears({ L: 0, R: 14 * win(t, a.at + 0.35, a.end + 0.5, 0.14) }).expr({ blink: Math.max(blink(t, a.end + 0.12, 0.2), blink(t, b.at - 0.3, 0.2)) }).alive({ blink: 0 }); /* 眨眼只在这两下：认出那张脸的时候他得睁着眼 */ c.say(w, '悟空');
      if (sh === 0) {
        cv(c, mixCam({ p: [2.75, 2.76, -22.86], l: [0.0, 2.94, -23.02], fov: 44 }, { p: [1.74, 2.84, -22.40], l: [0.0, 3.29, -23.25], fov: 35 }, at(t, 0.1, b.at + 0.2))); // 先从窗外看见悬着的脚，再推到他答话的嘴；桃灯跟着推近从上缘出画
        c.light(0, A.tao.clone().add(V(-0.05, 0.05, 0.12)), WARM, 2.6, 5); c.light(2, [0.6, 4.2, -24.0], 0xa9c0ff, 3.4, 4.2); c.rim({ col: COLD, int: 2.6, dir: [0.4, -0.15, -1], p: 2.0 }); /* 边光压低一点：朝上的窗沿不吃它，脸旁边才没有那块白 */ c.focus(w.point('head'), 0);
      } else { const h = w.point('head').clone(); c.light(0, h.clone().add(V(-0.7, 0.30, -0.6)), 0xe6b468, 5, 1.5); c.light(2, h.add(V(0.5, 0.35, -0.55)), 0xe6b468, 2.5, 1.2); } // 如来的光给他勾一圈暗金
    }
    c.key({ int: sh === 2 ? 0.05 : 0.12 }); c.shadow(sh ? [0, 3, -21] : [0, 2.8, -22.2], sh ? 4 : 1.5); c.fill({ dir: [-0.4, 0.5, 1], col: 0x7f9ad8, int: sh === 2 ? 0.42 : 0.30 });
    if (sh === 0) { const form = kf(t, [[-1, 0.02], [a.at, 0.16, 'lin'], [b.at, 0.50, 'lin'], [T1, 0.80, 'lin']]); c.fx('rulai', { at: [-1500, 300, -880], scale: 1000, rot: [4, 60, 0], form, eyes: 0.25, k: 0.85, sky: 1, say: say * 1.2 }); }
    if (sh === 1) {
      const v = pullBack(kf(t, [[T1, 0.30], [d.end + 0.35, 0.462, 'io'], [c.dur, 0.466, 'lin']])), z = v.p[2], q = at(t, T1, d.end + 0.35); c.cam([v.p[0], v.p[1] + 1.1 * smooth((z + 9) / 12), z], v.l, v.fov); c.clip(0.3, 9000); c.rim({ col: COLD, int: 2.6, dir: [0.1, 0.5, -1], p: 2.0 });
      c.fx('motes', { pos: [0, 5, -6], area: [16, 9, 30], n: 260, colors: [0xcfdcff, 0xe8ecff, 0xcfdcff], int: 0.9 });
      c.fx('rulai', { at: [lerp(-40, -70, q), lerp(150, 175, q), -1500], scale: lerp(900, 740, q), rot: [0, 0, 2], form: lerp(0.80, 1, at(t, T1, d.end + 0.4)), eyes: 0.3 + 0.25 * at(t, d.at - 0.2, d.end), k: 0.75, say });
    }
    if (sh === 2) {
      const v = pullBack(lerp(0.915, 0.95, at(t, T2, c.dur + 0.9, 'lin'))); cv(c, v); c.clip(1, 9000); c.look({ env: { k: 0.12 } }); c.rim({ col: 0xc8b088, int: 0.55, dir: [-0.7, 0.35, -1], p: 2.0 });
      c.light(1, [0, 27.5, -5.5], 0xd9a050, 160, 26); c.fx('a7_guang', { p: V(0, 25.5, -5.5), h: 34, w: [5.2, 11], k: 0.5 });
      if (t > OUT) c.fx('trail', { path: (x) => FLY.getPoint(clamp((x - OUT) / 1.1)), width: 1.1, hold: 0.4, strands: 1, col: { hot: 0xfff6e0, mid: 0xe6c47c, edge: 0x7a6030 }, at: OUT, sparks: 0.4 }); // 一粒金星从破顶窜出去：他走了
      c.fx('rulai', { at: [-590, 285, -1500], scale: 1040, rot: [16, 10, 2], form: 1, eyes: 0.55, k: 1 });
    }
  },

  // 7-2　三次冲，三次停，三次缩手，一次比一次轻。越走越远：枝繁星密 → 一根细枝 → 只剩一道光。7.5 秒，没有一句话
  //  0–0.8      冲：一口气，星光拉成长线
  //  0.8–1.95   停。手一把拢住灯，底下的村子跟着一暗；村口的孩子抬起头。他手一缩，村子又亮了
  //  2.45–4.45  停，久一点。石头上蜷着一只鸟。手伸到一半，它抬起头，抖了抖羽毛，看着他。手慢慢收回来
  //  4.95–6.3   停得最久。地上一株刚冒头的草。两只手背在身后，根本没伸；弯腰凑近，呼出来的气把草叶吹得一晃——他赶紧屏住
  //  每次走都先往后让半步，手收在身后，从灯和枝的上头翻出去。第一站那片枝子落在身后，一站比一站小
  //  6.3–7.5    憋着气，倒着退进黑里，眼睛没离开它。镜头不动，最后只剩一道光、一株草
  '7-2': (t, u, c) => {
    const D = [[0, 0.8], [1.95, 2.45], [4.45, 4.95]], i = t < D[1][0] ? 0 : t < D[2][0] ? 1 : 2, q = clamp((t - D[i][0]) / (D[i][1] - D[i][0])), x = t - D[i][1], go = (1 - q) ** 4, spd = q < 1 ? (1 - q) ** 1.5 : 0, end = i < 2 ? D[i + 1][0] : 99, leave = i < 2 ? at(t, end - 0.36, end - 0.06, 'in') : 0, wind = i < 2 ? win(t, end - 0.54, end - 0.26, 0.16, 0.10) : 0, away = i === 2 ? at(t, 6.25, 7.4, 'io') : 0, fw = 1 - at(q, 0.45, 0.95);
    const s = c.set('pantao', { near: false, far: [0.45, 0, 0][i], mist: i ? 0 : 1, dash: 0, nebK: [0.9, 0.34, 0.05][i], starK: [1, 0.6, 0.16][i], skyRot: [0, 2.2, 4.1][i] }), Z = s.anchors.visit[i], z = ZHAN[i], G = V(Z.x, Z.y - z.len, Z.z), P3 = (a) => V(Z.x + a[0], Z.y + a[1], Z.z + a[2]);
    // —— 镜头：冲的时候跟着他一起飞，停下就一动不动
    const dir = V(0.94, 0.26, -0.2).normalize(), off = dir.clone().multiplyScalar(-[60, 46, 32][i] * go), cam = [{ p: [-0.62, -1.42, 4.3], l: [-0.12, -1.08, 0], fov: 41 }, { p: [-0.5, -0.92, 3.7], l: [-0.38, -0.60, 0], fov: 35.5 }, { p: [-0.30, -2.62, 3.5], l: [-0.26, -2.52, 0], fov: 32 }][i], cp = P3(cam.p).add(off);
    s.set({ dash: Math.max(spd, 0.7 * at(leave, 0.7, 1)) * [1, 0.7, 0.4][i], dashDir: dir, dashAt: cp }, c); c.cam(cp, P3(cam.l).add(off), cam.fov + 10 * spd); c.clip(0.05, 4000); c.post({ mblur: 0.5, radial: 0.06 * spd });
    // —— 他：从左边冲进画面，刹过一点再退回来
    const stand = [[-0.70, -1.22, -0.05], [-1.02, -1.42, -0.06], [-0.84, 0, -0.08]][i], rel = kf(q, [[0, -1.9], [0.62, 0.16, 'out'], [1, 0, 'io']]), GY = i === 2 ? G.y + gy(z, stand[0] + 0.02, stand[2]) - 0.02 : 0;
    const P = P3(stand).add(off).addScaledVector(dir, rel).add(V(-0.16 * wind - 1.1 * leave * (1 - leave) + 0.9 * leave * leave, -0.05 * wind + 0.9 * leave * (1 - leave) + 4.4 * leave * leave, -0.10 * wind - 0.9 * leave)); /* 走的时候先往后让一步，再从灯和枝的上头翻出去：别人的灯、枝、光、鸟，一样都不碰 */ if (i === 2) P.y = GY + off.y + 0.55 * (1 - at(q, 0.55, 1)) + 0.42 * away * away; P.x -= 2.5 * away; P.z -= 3.4 * away; if (i < 2) P.y += 0.025 * Math.sin(t * 2.1);
    const w = wu(c).at(P).face([P.x + 1, 0, P.z + [0.62, 0.75, 0.45][i]]).pose('stand'); if (i < 2) w.pose('float', [0.6, 0.45][i]); w.pose('fly', fw); if (i < 2) w.pose('crouchJump', 0.35 * wind).pose('leap', 0.8 * at(leave, 0, 0.12)); w.lean([38 * fw - 16 * win(q, 0.55, 1.0, 0.3), 0, 0]); w.mood('平静').mood('心疼', [0.35, 0.5, 0.45][i] * at(x, 0.1, 0.5)).mood('舍不得', i === 1 ? 0.6 * at(x, 1.0, 1.4) : 0).expr({ browIn: 0.6, brow: 0.35, squint: 0, wide: 0.25 }, 0.8);
    if (i < 2 && wind + leave > 0) w.arm('LR', { p: [0.34, -0.80, -0.36], pole: [0.8, 0, -1], fingers: [0.1, -0.9, -0.4], palm: [-0.8, 0, -0.5], hand: 'relax' }, Math.max(at(wind, 0.2, 0.9), at(leave, 0, 0.02))); // 手已经缩回来了，走的时候收在身后，别又扫到人家的灯
    const lamp = { i, at: Z, lit: 1, cone: [1.5, 1.5, 2.1][i], gain: [1.9, 1.6, 1.05][i], far: [null, [-45, -13, -88], [-178, 62, -330]][q > 0.6 ? i : 0] }; // far 来路：第一站那片枝子落在身后，一站比一站小
    if (i === 0) { // 手一把拢住，灯底下就黑；主人抬头；缩手
      const r = at(x, -0.30, 0.02, 'out') * (1 - at(x, 0.46, 0.70)), shut = at(x, -0.06, 0.12) * (1 - at(x, 0.44, 0.58)), look = at(x, 0.16, 0.34); lamp.lit = 1 - 0.9 * shut; lamp.cone = 1.5 * (1 - 0.8 * shut);
      w.arm('L', { p: Z.clone().add(V(-0.13, -0.05, 0.10)), space: 'world', pole: [1, -0.8, 0], fingers: [0.5, 0.35, 1], palm: [-1, 0, 0.1], hand: 'claw' }, r); w.gaze(Z, 1 - look); 
      const F = G.clone().add(V(KID[0], gy(z, ...KID), KID[1])), up = at(x, 0.20, 0.44), k = c.actor('haizi').scale(0.32).at(F).floor(F.y).face([F.x - 1, 0, F.z + 0.35]).pose('haiStand').pose('haiYang', up);
      k.gaze(V(F.x - 0.5, F.y + 0.05, F.z + 0.4), 1 - up).gaze(Z, up, { head: 0.55 }).mood('平静').mood('好奇', up); w.gaze(F, look, { head: 0.6 }); if (leave > 0) k.gaze(w.point('head').clone(), at(leave, 0.05, 0.4), { head: 0.7 }); /* 目送他 */ w.expr({ brow: 0.5 * look, wide: 0.35 * win(x, 0.24, 0.7, 0.12), blink: blink(x, 0.24, 0.14) });
      c.light(3, F.clone().add(V(-0.16, 0.55, 0.16)), WARM, 1.3 * lamp.lit * (1 - spd), 1.3); [[-0.22, 0.10, 0.12], [0.16, 0.14, -0.10], [0.42, 0.09, 0.16]].forEach((o, j) => c.fx('a7_yan', { key: 'yan' + j, p: G.clone().add(V(...o)), h: 0.62 + 0.14 * j, w: 0.07, seed: j, k: (1 - spd) * (0.3 + 0.7 * lamp.lit) })); // 有人在做饭
    }
    if (i === 1) { // 手伸到一半；鸟抬头，抖一下羽毛；手慢慢收回来
      const r = kf(x, [[0.10, 0], [0.58, 1, 'io'], [1.02, 0.94], [1.52, 0, 'io']]), up = at(x, 0.48, 0.78), sh = win(x, 0.92, 1.36, 0.10, 0.22), top = V(G.x + 0.0, G.y + 0.435 * z.s, G.z + 0.02);
      w.arm('L', { p: Z.clone().add(V(-0.46, -0.13, 0.03)), space: 'world', pole: [1, -1, 0], fingers: [0.85, 0.5, 0.3], palm: [0.35, -0.75, 0.55], hand: 'palm' }, r); w.gaze(Z, 1 - at(x, 0.42, 0.62)).gaze(top.clone().add(V(-0.1, 0.34, 0)), at(x, 0.42, 0.62), { head: 0.6 }); w.expr({ smile: 0.35 * at(x, 0.9, 1.5), blink: Math.max(blink(x, 0.46), blink(x, 1.5)) });
      c.fx('a7_niao', { p: top, yaw: 3.75, s: 0.46, head: 1 - up, turn: 0.15 * up - 0.45 * at(t, end - 0.40, end - 0.18), puff: 0.35 * (1 - up) + sh, shake: sh, breath: Math.sin(t * 2.6) });
    }
    if (i === 2) { // 手背在身后；呼出来的气吹得草一晃；屏住，倒着退开
      const bow = at(x, 0.10, 0.62) * (1 - at(away, 0.05, 0.6)), puff = win(x, 0.62, 0.92, 0.12, 0.16), hold = at(x, 0.90, 1.06); 
      w.hips([0, -0.42 * bow, -0.20 * bow]).lean([36 * bow, 0, 0]).spine([12 * bow, 0, 0]); if (away > 0) w.pose('float', 0.55 * at(away, 0.1, 0.6)); else w.floor(P.y);
      for (const h of 'LR') w.arm(h, { p: [-0.10, -0.66, -0.34], space: 'chest', pole: [1, 0, -0.7], fingers: [-1, -0.25, -0.1], palm: [0, 0, -1], hand: 'relax' }, at(x, -0.12, 0.30));
      const T = G.clone().add(V(0.06, gy(z, 0.06, 0.04) - 0.01, 0.04)); w.gaze(T.clone().add(V(0, 0.28, 0)), 1, { head: 0.6 }); w.expr({ pucker: 0.7 * puff, wide: 0.5 * win(x, 0.86, 1.5, 0.1, 0.3), smile: 0.2 * at(x, 0.25, 0.6) * (1 - hold), blink: blink(x, 0.40) }); if (hold) w.mood('憋笑', 0.4 * hold);
      const y = x - 0.74, sway = y > 0 ? 0.95 * Math.exp(-y * 1.7) * Math.cos(y * 7.4) * smooth(y / 0.10) + 0.25 * Math.exp(-y * 3) : 0; c.fx('a7_cao', { p: T, yaw: 0.1, s: 0.42, bend: y > 0 ? Math.abs(y) < 0.1 ? 1.2 * smooth(y / 0.1) : sway : 0, flut: y > 0 ? Math.exp(-y * 4) : 0 });
    }
    c.fx('a7_zhan', lamp);
    // —— 光
    const dim = (1 - 0.6 * spd) * (1 - away); c.fill({ int: [0.8, 0.5, 0.28][i] * (1 - 0.97 * away) }); c.key({ int: [1.2, 0.7, 0.35][i] * (1 - 0.95 * away) }); c.rim({ int: [1.5, 1.3, 1.0][i] * (1 - 0.92 * away) }); if (away > 0) c.look({ env: { k: 0.16 * (1 - 0.8 * away) } }); c.shadow([P.x, P.y + 0.6, P.z], 2.4); c.focus(away > 0.3 ? G.clone().add(V(0, 0.3, 0)) : w.point('head'), [0.12, 0.15, 0.12][i]);
    c.light(0, i === 2 ? P3([0.0, -1.6, 0.25]) : Z.clone().add(V(-0.02, -0.12, 0.28)), [0xffe8b8, 0xbfe4ff, 0xfff0d0][i], [1.5, 1.6, 2.6][i] * (1 - spd) * (i ? 1 : 0.35 + 0.65 * lamp.lit), i === 2 ? 4 : 3.4); c.light(2, w.point('head').clone().add(V(0.6, 0.15, 0.8)), 0xffe9c8, [2.6, 1.9, 1.3][i] * dim, 3); if (i === 1) c.light(1, G.clone().add(V(0.35, 1.05, -0.75)), 0xd6ecff, 6, 2.4);
  },
};
