// 第四幕　再吃一颗
// 全幕一条心法：观众比悟空先看懂。每一镜里光锥和底下的人家都看得见，而他看不见。
import * as THREE from 'three';
import '../cast/haizi.js';
import '../sets/pantao.js';
import '../sets/yaochi.js';
import '../cast/wukong.js';
import '../cast/taibai.js';
import '../cast/yudi.js';
import '../cast/xianguan.js';
import '../fx/index.js';
import { defineFx } from '../engine/registry.js';
import { fx, mat, mesh } from '../engine/mat.js';
import { kf, bez, hit, hash, wob } from '../lib/util.js';
import { lamps, worlds } from '../sets/kit/lamp.js';
import { pitWhole, pitMat } from '../sets/kit/peachsprout.js';
import { nieTao, padOf, wk, taibai, cv, mixCam, idle, blink, nieA, FACE_PARTS, bareHands, BEAT, biteAt, ORANGE, ORANGE_LIT, V, at, clamp, lerp, smooth, win } from './common.js';

const { max, min, sin, cos, exp, log, PI } = Math, arr = (p) => (p.isVector3 ? p.toArray() : p), add = (a, x, y, z) => V(a.x + x, a.y + y, a.z + z);
/** 停下来的动作：冲过一点再回来。t0 起，d 秒到位 */
const over = (t, t0, d, k = 0.12) => { const x = (t - t0) / d; return x <= 0 ? 0 : x < 1 ? smooth(x) * (1 + k * smooth(x)) : 1 + k * exp(-(x - 1) * 3.2) * cos((x - 1) * 3.6); };

// ———————————————————————————————————————————— 这一幕自己的小零件
/** 临时多挂几盏桃灯，各带底下的一户人家（位置在第一次取用时定死）。each(i) 在不在：0 = 摘了，光锥断、世界黑 */
defineFx('a4_deng', () => {
  const root = new THREE.Group(); let L, W;
  return { root, reset() { L?.reset(); W?.reset(); }, set({ items, each = () => 1, k = 1, cone = 1.7, breath = 0.35, detail = 2, gain = 1.5, move }) {
    if (!L) { L = lamps({ items, detail }); W = worlds({ items: items.map((o, i) => ({ p: V(...arr(o.p)).add(V(0, -o.len, 0)), s: o.w * 0.94, kind: o.kind || 'cun', seed: o.seed ?? i % 4, yaw: o.yaw ?? i * 1.7, tint: o.tint })), detail: 1 }); root.add(L.root, W.root); }
    L.set({ k, cone, breath, each, move }); W.set({ lit: k, frost: 1, gain, below: 1, each });
  } };
});
/** 那一家：4-1 里那座小村搬到近前，头顶一颗桃。on 桃还在不在；lit 光，win 窗，各走各的，光断在一帧里，窗是一扇扇黑的 */
defineFx('a4_jia', () => {
  const root = new THREE.Group(); let L, W;
  return { root, reset() { L?.reset(); W?.reset(); }, set({ p, w, s, on = 1, lit = 1, win = 1 }) {
    if (!L) { L = lamps({ items: [{ p: V(...arr(p)), s: 0.135, tint: 'bai', len: 1, w: 0.1, seed: 0.31 }], detail: 2, cone: false }); W = worlds({ items: [{ p: V(...arr(w)), s, kind: 'cun', seed: 1, yaw: 1.01, tint: 'bai' }], detail: 2 }); root.add(L.root, W.root); } // 转过来，让镜头看到的是 4-1 看过的那一面，窗都朝外
    L.set({ breath: 0.2, each: () => on, k: 1.25 }); W.set({ lit: 1, each: () => lit, win, spot: 0.75, spotR: 0.66, frost: 0.4, gain: 2.1, cold: 0.95, smoke: lit });
  } };
});
/** 4-3 挂着那颗橘红的细枝：a 根，b 蒂；捏住往下拉就弯，断了就弹。r 根部粗细 */
defineFx('a4_zhi', () => {
  const n = 18, k = 6, g = new THREE.BufferGeometry(), P = new Float32Array((n + 1) * k * 3), N = new Float32Array((n + 1) * k * 3), T = [], I = []; for (let i = 0; i <= n; i++) for (let j = 0; j < k; j++) T.push(j / k, i / n); for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * k + j, b = i * k + (j + 1) % k; I.push(a, b, a + k, b, b + k, a + k); }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); const m = mat({ color: 0x8a94a8, roughness: 0.6, rim: 2.4, emissive: 0x10141c }), q = mesh(g, m, { receive: false, cast: false }); q.frustumCulled = false;
  return { root: q, set({ a, b, sag = 0.12, r = 0.012 }) {
    const A = V(...arr(a)), B = V(...arr(b)), C = A.clone().lerp(B, 0.62).add(V(0, sag, 0)), p = V(), d = V(), X = V(), Y = V(), up = V(0.3, 0.2, 1).normalize();
    for (let i = 0; i <= n; i++) { const u = i / n, w = 1 - u; p.set(0, 0, 0).addScaledVector(A, w * w).addScaledVector(C, 2 * w * u).addScaledVector(B, u * u); d.set(0, 0, 0).addScaledVector(A, -w).addScaledVector(C, w - u).addScaledVector(B, u).normalize(); X.crossVectors(d, up).normalize(); Y.crossVectors(d, X); const R = r * (1 - 0.62 * u) * (1 + 0.25 * sin(i * 2.4)); for (let j = 0; j < k; j++) { const c = cos(j / k * 2 * PI), e = sin(j / k * 2 * PI), o = (i * k + j) * 3; for (const [h, v] of [[0, 'x'], [1, 'y'], [2, 'z']]) { N[o + h] = X[v] * c + Y[v] * e; P[o + h] = p[v] + N[o + h] * R; } } }
    g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; } };
});
/** 一道看得清的光：从桃底下一直落到人家屋顶上。窄、暖、边是软的，中间一条亮芯。p 桃，len 多长，r0 r1 上下两头的半宽 */
defineFx('a4_guang', () => {
  const g = new THREE.BufferGeometry(), P = [], N = [], T = [], I = [], n = 24; for (let j = 0; j <= n; j++) for (const x of [-1, 1]) { P.push(x, j / n, 0); N.push(0, 0, 1); T.push(x * 0.5 + 0.5, j / n); } for (let j = 0; j < n; j++) I.push(j * 2, j * 2 + 1, j * 2 + 2, j * 2 + 1, j * 2 + 3, j * 2 + 2); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I);
  const m = fx({ side: THREE.DoubleSide, uniforms: { uA: { value: new THREE.Vector4() }, uR: { value: new THREE.Vector3(0.1, 1, 1) }, uC: { value: new THREE.Color(1, 0.86, 0.58) } }, vdecl: 'uniform vec4 uA; uniform vec3 uR;', decl: 'uniform vec3 uC, uR;', vs: 'float y=position.y; vec3 a=uA.xyz-vec3(0.,uA.w*y,0.), v=cameraPosition-a; vec3 sd=normalize(vec3(v.z,0.,-v.x)+vec3(1e-4,0.,0.)); p=a+sd*position.x*mix(uR.x,uR.y,y)*1.35;',
    fs: 'float x=(vUv.x-.5)*2.7, y=vUv.y; float e=exp(-x*x*3.2)*(1.-smoothstep(.95,1.34,abs(x))); float core=exp(-x*x*13.); float n1=vnoise(vec3(x*2.2,y*5.-uTime*.10,uTime*.07)); float k=(e*.42+core*.40)*(.80+.40*n1); k*=mix(1.15,.62,smoothstep(0.,.75,y))*(1.+.9*smoothstep(.72,.985,y)); k*=1.-smoothstep(.985,1.,y); col=mix(uC,vec3(1.,.96,.86),core*.5*uR.z)*k; a=1.;' }), q = new THREE.Mesh(g, m); q.frustumCulled = false; q.renderOrder = 5;
  return { root: q, set({ p, len, r0 = 0.08, r1 = 0.9, k = 1, col = [1, 0.86, 0.58], white = 1 }) { m.uniforms.uC.value.set(...col); m.uniforms.uA.value.set(...arr(p), len); m.uniforms.uR.value.set(r0, r1, white); m.uniforms.uK.value = k; } };
});
/** 4-1 小村里那扇刚推开的窗：两扇窗板往外一荡，灯光淌出来（里头那个孩子是演员 haizi）。p 窗心，n 朝外，w h 窗的大小（米） */
defineFx('a4_chuang', () => {
  const root = new THREE.Group(), Q = (o) => new THREE.Mesh(new THREE.PlaneGeometry(1, 1), o), wood = () => fx({ add: false, transparent: false, depthWrite: true, side: THREE.DoubleSide, uniforms: { uL: { value: 0 } }, decl: 'uniform float uL;', fs: 'float g=smoothstep(.40,.46,max(abs(vUv.x-.5),abs(vUv.y-.5))); float s=.8+.4*vnoise(vec3(vUv.x*26.,vUv.y*4.,1.)); col=vec3(.20,.155,.115)*s*(1.-.45*g)*(.10+uL*vec3(1.,.82,.52)); a=1.;' });
  const paper = Q(fx({ add: false, transparent: false, depthWrite: true, uniforms: { uOn: { value: 0 } }, decl: 'uniform float uOn;', fs: 'vec2 q=(vUv-.5)*vec2(1.38,1.); float r=length(q-vec2(.18,.02)); vec3 c=vec3(1.,.80,.44)*(1.7+1.5*exp(-r*r*7.)); col=mix(vec3(.02,.022,.03),c,uOn); a=1.;' }));
  const mL = wood(), mR = wood(), L = new THREE.Group(), R = new THREE.Group(), a = Q(mL), b = Q(mR); a.position.x = 0.25; b.position.x = -0.25; a.scale.set(0.5, 1.06, 1); b.scale.set(0.5, 1.06, 1); L.position.set(-0.5, 0, 0.03); R.position.set(0.5, 0, 0.03); L.add(a); R.add(b);
  // 淌到地上的那片光
  const pool = Q(fx({ uniforms: {}, fs: 'float y=1.-vUv.y, x=abs(vUv.x-.5)*2.; float w=mix(.34,.95,y); float e=(1.-smoothstep(w*.55,w,x))*pow(1.-y,1.6)*smoothstep(0.,.06,y); col=vec3(1.,.78,.42)*e*.42; a=1.;' }));
  const box = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), wood()); box.material.uniforms.uL.value = 0.55; root.add(box); // 窗下的木槛：孩子的下半身藏在它后头
  root.add(paper, L, R, pool); for (const m of [paper, a, b, pool]) m.frustumCulled = false;
  return { root, set({ p, n, w, h, open = 0, ground = 0.11 }) {
    root.position.set(...arr(p)); root.rotation.set(0, Math.atan2(n[0], n[2]), 0); paper.scale.set(w, h, 1); L.scale.set(w, h, w); R.scale.set(w, h, w); L.position.set(-w / 2, 0, 0.004); R.position.set(w / 2, 0, 0.004);
    box.scale.set(w * 1.12, 0.046, 0.040); box.position.set(0, -h / 2 - 0.022, 0.020);
    L.rotation.y = -open * 2.2; R.rotation.y = open * 2.35; const u = paper.material.uniforms; u.uOn.value = smooth(open * 2.2); mL.uniforms.uL.value = mR.uniforms.uL.value = 0.25 + open * 0.9; pool.material.uniforms.uK.value = open; pool.position.set(0, -ground, 0.17); pool.rotation.x = -PI / 2; pool.scale.set(w * 2.6, 0.34, 1);
  } };
});
/** 桃核：一段一段的抛物线，撞上东西就换下一段。list [{ p, v, t0, t1 }]。和手里、耳后的是同一颗：暗褐、有沟、不发光（橘红只归家里那盏） */
defineFx('a4_he', () => {
  const N = 24, m = pitMat(), q = mesh(pitWhole(48, 36), m, { count: N, receive: false }), M = new THREE.Matrix4(), O = new THREE.Quaternion(), E = new THREE.Euler(), P = V(), S = V(); q.frustumCulled = false;
  return { root: q, set({ list = [], t = 0, s = 0.05, g = 5 }) { m.userData.u.uSz.value = s; q.count = max(1, min(N, list.length)); if (!list.length) { M.makeScale(1e-5, 1e-5, 1e-5); q.setMatrixAt(0, M); }
    list.slice(0, N).forEach((o, i) => { const e = t - o.t0, on = e >= 0 && t < (o.t1 ?? 99), v = o.v || [0, 0, 0], a = arr(o.p); P.set(a[0] + v[0] * e, a[1] + v[1] * e - 0.5 * (o.v ? g : 0) * e * e, a[2] + v[2] * e); O.setFromEuler(o.rot ? E.set(...o.rot) : E.set(e * 11 + i, e * 8, i)); M.compose(P, O, S.setScalar(on ? (o.s || s) : 1e-5)); q.setMatrixAt(i, M); }); q.instanceMatrix.needsUpdate = true; } };
});
/** 飞快掠过的小东西拖的影：从 a 到 b 一道软边的暗褐。引擎的运动模糊只管镜头在动，不管东西自己在动 */
defineFx('a4_ying', () => {
  const m = fx({ add: false, side: THREE.DoubleSide, uniforms: { uA: { value: V() }, uB: { value: V() }, uR: { value: 0.02 }, uC: { value: new THREE.Color(0.16, 0.095, 0.055) } }, vdecl: 'uniform vec3 uA,uB; uniform float uR;', decl: 'uniform vec3 uC;', vs: 'vec3 d=uB-uA; vec3 sd=normalize(cross(d+vec3(1e-5,0.,0.),cameraPosition-uA)); p=mix(uA,uB,position.x+.5)+sd*position.y*2.*uR;',
    fs: 'float y=(vUv.y-.5)*2., x=vUv.x; float e=(1.-smoothstep(.45,1.,abs(y)))*smoothstep(0.,.28,x)*(1.-smoothstep(.72,1.,x)); col=uC*(.55+.75*smoothstep(-.9,.8,y)); a=e*.85;' }), q = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); q.frustumCulled = false; q.renderOrder = 7;
  return { root: q, set({ a, b, r = 0.02, k = 1 }) { m.uniforms.uA.value.set(...arr(a)); m.uniforms.uB.value.set(...arr(b)); m.uniforms.uR.value = r; m.uniforms.uK.value = k; q.visible = k > 0.01; } };
});
/** 桃的摆法：缺口（本地 +z）朝 z，桃尖（本地 −y）尽量朝 tip。返回欧拉角 */
const turnTo = (z, tip) => { const Z = z.clone().normalize(), Y = tip.clone().negate(); Y.addScaledVector(Z, -Y.dot(Z)).normalize(); const X = V().crossVectors(Y, Z), e = new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); return [e.x, e.y, e.z]; };
/** 从 a 抛到 b，用 T 秒 */
const toss = (a, b, T, g = 5) => [(b.x - a.x) / T, (b.y - a.y) / T + 0.5 * g * T, (b.z - a.z) / T];

/** 举在脸旁捏着一颗小东西：两块指腹正贴在它两侧，手在外侧、不挡脸。fingers palm 是世界方向。返回两块指腹的位置 */
const nieLian = (x, g, { fingers, palm, open = 0 }) => {
  const h = [37.8, -4, -8, 31, 25.6, 14, 24, 8].map((v, i) => lerp(v, [26, 2, 6, 18, 24, 18, 26, 6][i], open)), W = g.clone(), o = { space: 'world', pole: [0.7, -1, 0.35], fingers, palm, hand: h }; let thumb, index;
  for (let n = 0; n < 6; n++) { x.arm('R', { ...o, p: W }, 1); thumb = padOf(x, 'thumb'); index = padOf(x, 'index'); if (n < 5) W.add(g).sub(thumb.clone().add(index).multiplyScalar(0.5)); }
  x.u('uPress', 1 - open); return { thumb, index, w: W };
};
const EAR = [0.034, 0.050, 0.030]; // 4-4：核别在耳上的位置（头的右、上、前，米）
const CHEEK = [-0.055, 1.298, 0.09]; // 腮里那团光平时在哪（悟空静止姿态坐标，与 wukong.js 的 cheekP 同一处）；咽下去时顺着喉咙往下挪
const TAO = { bai: 0xffe8b0, qing: 0x9fe0ff, fen: 0xffa8c0 };

export default {
  // ———————————————————————————————————————————————————————————————— 4-1　桃亮着，底下有一户人家（12 秒）
  // 秒　　　　　谁在做什么　　　　　　　　　　　　　　　　　　　　　　　　　　　观众看哪里
  // 0–0.75　　 一颗玉桃，满屏，在呼吸，微尘从它底下往下落　　　　　　　　　　　桃芯
  // 0.75–1.8　 镜头顺着它的光往下滑，眼睛先到：光的尽头有一点屋顶　　　　　　　光柱
  // 1.8–2.75　 停在高处看全：光柱落下来，照出一圈亮的村子，圈外是黑的。1.95 一扇窗推开，2.2 小人影探出头，顺着光往上看　　那一圈光，然后那扇窗
  // 2.75–3.48　跟着孩子的目光往上升，从枝前头升到两个人跟前　　　　　　　　　　两个人
  // 话1　　　　悟空眼睛从这盏跳到那盏，“这么多灯。”棍子拄着，脚跟踮起来　　　悟空的眼睛
  // 话2　　　　太白顺着他的目光看，看的也是桃，温和地纠正。悟空鼻子先凑过去　太白，然后悟空
  // 话3　　　　“谁家的？”问得随便：眼睛没离开桃，手指已经在够了　　　　　　悟空的手
  // 话4　　　　太白袖子一拂。悟空听到前半句就咧嘴了　　　　　　　　　　　　　太白，然后整棵银河
  // 话4过半–完　一口气拉开，每秒放大倍数相同，人小如芥子，光锥像月光下的雨　　全景
  '4-1': (t, u, c) => {
    const [l1, l2, l3, l4] = [0, 1, 2, 3].map((i) => c.line(i)), T = { slide: 0.75, vil: 1.8, up: 2.72, duo: l1.at - 0.02, out: min(l4.at + l4.dur * 0.52, c.dur - 1.75), end: c.dur - 0.12 };
    // 两个人说话的时候，身后整棵树退到一片深蓝里去：压枝干和雾，留几粒灯；拉开的一刻才全数还回来
    const kUp = at(t, T.up, T.duo, 'io'), kOut = at(t, T.out, T.end, 'io'), open = at(t, T.out, T.out + 1.5), duo = kUp * (1 - open), s = c.set('pantao', { far: lerp(lerp(0.42, 0.24, kUp), 1.05, open), wood: lerp(lerp(0.7, 0.16, kUp), 1, open), nebK: lerp(1, 0.22, duo), starK: lerp(1, 0.6, duo), nearLit: lerp(1, 0.42, duo), cone: lerp(1.5, 1, kUp) + 0.9 * kOut, mist: lerp(1, 0.65, kOut), land: open, heroW: 0, heroSpot: 1, heroLit: 1 }), K = s.cams['4-1'], A = s.anchors, H = A.hero, W = A.heroWorld, S = A.platform;
    // —— 镜头：桃 → 顺光滑下 → 高处看村 → 升到两人 → 拉开
    const p0 = add(H, 0.44 - 0.05 * at(t, -0.5, T.slide, 'lin'), 0.40, 1.16), l0 = add(H, -0.03, -0.14, 0), pV = add(W, 2.55, 1.62, 2.05), lV = add(W, 0.06, 0.25, 0.12), pD = add(S, 1.05, 1.62, 3.45), lD = add(S, 0.42, 1.22, 0), pO = V(...K.d.p), lO = V(...K.d.l);
    let P, L, F;
    if (t < T.up) { const k = at(t, T.slide, T.vil, 'io'), kl = at(t, T.slide - 0.08, T.vil - 0.12, 'io'), d = at(t, T.vil - 0.1, T.up + 0.3, 'lin'); P = bez(p0, add(H, 2.4, -4.8, 3.6), pV, k).add(V(-0.16 * d, -0.09 * d, -0.13 * d)); L = bez(l0, add(H, 0.1, -9.2, 0.2), lV, kl); F = lerp(32, 26, k); }
    else if (t < T.out) { const d = at(t, T.duo, T.out, 'lin'), g = at(T.up, T.vil - 0.1, T.up + 0.3, 'lin'); P = bez(add(pV, -0.16 * g, -0.09 * g, -0.13 * g), add(S, 1.6, -5.0, 10.5), pD, kUp).add(V(0.10 * d, 0.02 * d, 0.10 * d)); L = bez(lV, add(W, 2.2, 8.0, -0.5), lD, at(t, T.up, T.duo - 0.12, 'io')); F = lerp(26, 30, kUp); }
    else { const R = 13.5, w = (exp(kOut * log(R)) - 1) / (R - 1), p1 = add(pD, 0.1, 0.02, 0.1); P = p1.lerp(pO, w); L = lD.clone().lerp(lO, w * (0.4 + 0.6 * kOut)); F = lerp(30, K.d.fov, kOut); }
    c.cam(P, L, F); c.hand(0.006 * (1 - kOut)); c.clip(0.08, 4000);

    if (t < T.duo + 0.2) c.fx('a4_guang', { p: add(H, 0, -0.12, 0), len: 12.5 - 0.02, r0: 0.09, r1: 0.92, k: lerp(0.55, 0.62, at(t, T.slide, T.vil)) * (1 + 0.05 * sin(t * 1.7)) });
    // —— 小村的窗
    if (t < T.duo) { const o = over(t, T.vil + 0.15, 0.34, 0.16); c.fx('a4_chuang', { p: add(W, -0.099, 0.185, 0.505), n: [0.92, 0, 0.39], w: 0.108, h: 0.079, open: o });
      // 窗里的孩子：从窗沿底下冒出来，扒着窗沿，仰头。人只有一拃高，眼睛睁多大都读不出，靠的是头往上一抬
      const who = at(t, T.vil + 0.32, T.vil + 0.58, 'out'), look = at(t, T.vil + 0.62, T.vil + 0.84), yw = Math.atan2(0.92, 0.39), wp = (x, y, z) => V(x, y, z).applyAxisAngle(V(0, 1, 0), yw).add(add(W, -0.099, 0.185, 0.505)); if (who > 0) { const k = c.actor('haizi').scale(0.12).at(wp(0.006, lerp(-0.170, -0.112, who), 0.016)).turn(yw * 57.3).pose('haiChuang').mood('好奇').gaze(wp(0.1, 0.05, 1)).gaze(wp(0.3, 1.4, 0.9), look).head({ pitch: -10 * look }); k.sill(wp(0.028, -0.038, 0.032), wp(-0.018, -0.038, 0.032)); c.light(3, wp(0.10, 0.16, 0.24), 0xfff0cf, 0.20 * who, 0.8); } }
    if (t < T.vil + 0.4) c.fx('motes', { pos: [H.x, H.y - 5, H.z], area: [0.9, 11, 0.9], n: 260, int: 1.1 * at(t, 0.3, 0.8) * (1 - at(t, T.vil - 0.2, T.vil + 0.3)) }); // 光里往下落的微尘：下滑那一秒靠它看得出速度
    // —— 他们跟前一颗大的，作两个人的主光；身后只再留三颗，虚成光斑
    const near = add(S, 1.52, 1.66, 0.64), poke = l3.at + 0.12, rock = (i, q) => { if (i === 0 && t > poke) { const e = exp(-(t - poke) * 1.1) * sin((t - poke) * 5.2); q.x += 0.05 * e; q.y += 0.012 * e * e; } }; c.fx('a4_deng', { key: '41', move: rock, items: [{ p: near, s: 0.125, tint: 'bai', len: 11, w: 1.15, kind: 'cun', seed: 2, k: 2.6 }, { p: add(S, 4.6, 3.3, -9.5), s: 0.19, tint: 'qing', len: 5.6, w: 0.8, kind: 'tian', seed: 1 }, { p: add(S, -4.9, 4.0, -11), s: 0.2, tint: 'fen', len: 6.4, w: 0.9, kind: 'cun', seed: 3 }, { p: add(S, -0.9, 4.5, -13), s: 0.22, tint: 'bai', len: 7.6, w: 1.0, kind: 'cun', seed: 2 }] });

    // —— 戏
    const x = wk(c).at(A.wukong).face(34).pose('lean_staff').pose({ armR: { p: [0.56, 0.0, 0.46], pole: [0.9, -1, 0], hand: 'grip' }, aim: [-0.05, 1, -0.06], plant: 1 }).hold('staff', 'R', {}).floor(A.wukong.y), b = taibai(c).at(A.taibai).face(38).pose('stand').floor(A.taibai.y);
    idle(x, t); idle(b, t, 0.7, 5); b.back(0.9);
    const far1 = add(S, 6, 5.2, 6), far2 = add(S, 9, 3.6, 2), up = add(S, 2.6, 5.5, 4);
    x.gaze(up).gaze(far1, at(t, l1.at - 0.1, l1.at + 0.2)).gaze(far2, at(t, l1.at + 0.55, l1.at + 0.85)).gaze(b, 0.85 * win(t, l2.at + 0.45, l3.at - 0.12, 0.22), { head: 0.65 }).gaze(near, at(t, l3.at - 0.25, l3.at + 0.02));
    x.mood('馋', 0.8).mood('愣', win(t, T.duo - 0.8, l1.end, 0.3));
    // “谁家的”问完，手停在半空听回话：眼珠转过去，笑收一半。一听没有主人，眉一挑，眼珠慢慢转回桃上，五指张开又合拢。停、听、想要，三样都要在拉远以前看清
    const w0 = l4.at + 1.06, hear = at(t, l4.at - 0.02, l4.at + 0.26) * (1 - at(t, w0 + 0.10, w0 + 0.42)), want = at(t, w0, w0 + 0.3), spread = win(t, w0 + 0.32, w0 + 0.86, 0.22, 0.22), nab = at(t, w0 + 0.68, w0 + 0.96, 'io') * (1 - 0.6 * at(t, w0 + 1.02, w0 + 1.30));
    x.gaze(b, 0.96 * at(t, l4.at, l4.at + 0.18) * (1 - at(t, w0 + 0.12, w0 + 0.62, 'io')), { head: lerp(0.30, 0.52, at(t, l4.at + 0.1, l4.at + 0.5)), chest: 0 }).mood('平静', 0.8 * hear).expr({ smile: 0.42, open: 0.02 }, 0.9 * hear).mood('坏笑', 0.9 * at(t, w0 + 0.16, w0 + 0.5)).side('L', { brow: 1.5 }, want * (1 - at(t, w0 + 0.3, w0 + 0.55)));
    const reach = over(t, l3.at - 0.12, 0.42, 0.06); x.arm('L', { space: 'world', p: near.clone().add(V(-0.10, -0.17, 0.03)).add(V(-0.085, -0.075, 0.03).multiplyScalar(at(t, l4.at + 0.02, l4.at + 0.4) - 1.12 * at(t, w0 + 0.40, w0 + 0.9, 'io'))), pole: [1, -0.7, 0], fingers: [0.2, 0.9, 0.3], palm: [-0.7, 0.1, 0.6], hand: 'claw' }, reach).hand('L', 'relax', 0.75 * hear * reach).hand('L', 'palm', spread).hand('L', 'grip', 0.62 * nab); x.hips([0.02, 0.05 * reach, 0.05 * reach], reach);
    b.gaze(up).gaze(x, at(t, l2.at - 0.3, l2.at) * (1 - at(t, l3.at, l3.at + 0.3)) * 0.9, { head: 0.7 }).gaze(near, at(t, l3.at + 0.25, l3.at + 0.6)).mood('体面');
    b.alive({ blink: 0 }).expr({ blink: max(blink(t, l2.at - 0.22), blink(t, l3.at + 0.34), blink(t, l4.at + 0.5)) }, 0); // 只在转眼珠的当口眨，说话时两眼都睁着，看得出在看谁
    const sw = win(t, l4.at - 0.05, l4.at + 1.3, 0.35); b.arm('R', { p: [0.42, -0.18, 0.62], pole: [1, -0.6, 0], fingers: [0.5, 0.25, 0.8], palm: [0.1, 1, 0.1], hand: 'palm' }, sw);
    c.say(x, '悟空'); c.say(b, '太白金星');

    // —— 光：跟前那颗桃是主光，照亮悟空半边脸；身后一道冷光给太白的帽子和肩勾边
    c.light(0, near.clone().add(V(0.02, -0.06, 0.26)), 0xffeec8, 2.9 * duo, 4.5); c.light(1, add(S, 0.7, 1.75, 2.1), 0xffe9d0, 0.95 * duo, 5); c.light(2, add(A.taibai, -0.75, 2.05, -0.85), 0xa9c8ff, 4.6 * duo, 4); c.key({ int: lerp(1.45, 1.9, kUp * kOut) - 0.35 * duo }); c.hemi({ int: lerp(0.32, 0.2, duo) });
    if (t < T.up + 0.3) { c.focus(lerp(1.16, 3.6, at(t, T.slide + 0.3, T.vil)), kf(t, [[0, 0.7], [T.slide + 0.2, 0.22], [T.vil, 0.85]])); c.shadow(W, 4); } else { c.focus(x.point('head'), 0.5 * (1 - kOut)); c.shadow(S, 4 + 6 * kOut); }
    c.rim({ int: 1.5 }); c.post({ vig: 0.4, exposure: lerp(1.06, 1.0, kOut), con: lerp(1.10, 1.16, kOut), mblur: 0.5 });
  },

  // ———————————————————————————————————————————————————————————————— 4-2　停不下来（8.8 秒；开吃的节奏从 dur−3.81 秒起）
  // 秒　　　　　谁在做什么　　　　　　　　　　　　　　　　　　　　　　　　　　　观众看哪里
  // 0–0.30　　　半空里接上一镜，落在最高枝上，脚下一沉　　　　　　　　　　　　悟空
  // 话起–0.74　 直奔最亮的那颗，不看别的：手伸过去，一拽，枝子一弹，底下那道光断了　那颗桃
  // 0.8–1.9　　 捧在脸前“这颗最亮”，塞进怀里，拍两下，胸口透光。“给小的当灯。”　　胸口
  // 2.45–3.2　　转身就走，两步。慢下来，停。眼睛先回去，头再回去。全剧的岔路口　　他的眼睛
  // 4.0–4.6　　 咽口水。眼睛还在看满树的桃，手自己伸出去，摘了一颗　　　　　　　　那只手
  // 一　B0–B1.5　胸像：桃举到脸侧，咔嚓，腮帮子透青光；“噗”，核弹在太白帽子上，叮　　腮帮子
  // 二　B1.7–B5　跳。落稳停一口气。左下前景先有一座亮着窗的小村（就是 4-1 那一家）。他背着身，手往后一够：
  // 　　B3.5　　 桃离枝的同一帧，光断，窗一扇扇全黑，叮。停 0.4 秒。他没看见，咔嚓　　　那座村
  // 三　B5–完　　一串核吐出去，蹬枝一跃，四肢张开；核在枝上叮叮叮。落稳，又是胸像：咔嚓，噗　腮帮子
  '4-2': (t, u, c) => {
    const l = c.line(0), T0 = c.dur - 8 * BEAT, B = (b) => T0 + b * BEAT, turn = min(l.end - 0.55, T0 - 1.9), stop = turn + 0.76, swal = T0 - 0.98, dark = B(3.5);
    const s = c.set('pantao', { mist: 0.3, far: lerp(0.52, 0.36, at(t, stop, T0)), wood: 0.36, nebK: 0.6, wide: 0.7, nearLit: lerp(1, 0.14, win(t, B(1.55), B(5.7), 0.3, 0.35)), eaten: at(t, T0 - 0.2, c.dur + 0.15, 'lin'), gone: [at(t, 0.72, 0.76), t >= B(6.55) ? 1 : 0, 0, 0, 0, 0, 0, 0] }), A = s.anchors, up = s.tree.up1;
    // —— 落脚点：最高枝从左往右越来越细
    const F0 = up.at(0.625), Fa = up.at(0.665), F1 = up.at(0.80), F2 = up.at(0.925), G0 = V(5.2, 3.2, 0.6), J = [[-0.42, 0.30, G0, F0, 1.6], [B(1.72), B(2.55), Fa, F1, 0.5], [B(5.25), B(6.2), F1, F2, 0.7]];
    const pos = (q) => { let p = null; for (const [a, b, X, Y, h] of J) if (q >= a) { const k = clamp((q - a) / (b - a)); p = X.clone().lerp(Y, k); p.y += 4 * h * k * (1 - k); if (k >= 1) p = Y.clone(); } p = p || G0.clone(); if (q < J[1][0] && q > 0.3) p = F0.clone().lerp(Fa, at(q, turn, stop, 'io')); return p; };
    const P = pos(t); let j = -1; J.forEach((x, i) => { if (t >= x[0]) j = i; }); const fly = j >= 0 ? clamp((t - J[j][0]) / (J[j][1] - J[j][0])) : 0, air = win(fly, 0, 1, 0.22, 0.25), landT = j >= 0 ? J[j][1] : -9, sink = t > landT ? hit(t, landT, 6) * smooth((t - landT) / 0.05) : 0;
    // —— 要摘的桃：0 是最亮那颗；1 在他跟前；2 就是那一家头顶的；3 在下一个落脚点
    const TN = ['bai', 'qing', 'bai', 'fen'], tk = [0.74, B(-0.62), dark, B(6.55)], Pk = [A.best, add(Fa, 0.56, 1.14, 0.40), add(F1, -0.66, 1.10, 0.60), add(F2, 0.42, 1.20, 0.42)], bite = [0, B(0), B(4.5), B(7)], spit = [0, B(1), B(5), B(7.62)];
    // 挂在他身后的几盏（回头看的“满树的桃”），一律躲开太白的头和身子；第三颗也在里头
    c.fx('a4_deng', { key: '42', items: [{ p: Pk[1], s: 0.115, tint: 'qing', len: 1.75, w: 0.36, kind: 'cun', seed: 1 }, { p: Pk[3], s: 0.115, tint: 'fen', len: 1.9, w: 0.40, kind: 'an', seed: 2 }, { p: add(Fa, -0.75, 1.95, -2.6), s: 0.14, tint: 'fen', len: 4.6, w: 0.7, kind: 'dao', seed: 1 }, { p: add(Fa, -3.3, 1.9, -2.2), s: 0.14, tint: 'qing', len: 4.6, w: 0.7, kind: 'cun', seed: 2 }, { p: add(F1, 1.0, 1.9, -2.6), s: 0.13, tint: 'qing', len: 5, w: 0.7, kind: 'cun', seed: 3 }], each: (i) => (i < 2 ? (t < tk[i * 2 + 1] ? 1 : 0) : 1 - at(t, [0, 0, B(2.2), B(4.2), B(5.6)][i], [0, 0, B(2.2), B(4.2), B(5.6)][i] + 0.06)) });

    // —— 那一家：4-1 里那座小村，头顶一颗白桃。它就在桃的正下方，隔着一截黑，比他脚下的枝子还低一人多：桃在天上，人家在底下。
    // 桃离枝的同一帧光断，窗一扇扇黑，6.9 秒前黑透；镜头和焦点都不动，黑着停到 7.3 秒
    const KV = [[0.22, 1.05, 4.75], [-0.40, -0.18, 0], 43];
    if (t > J[1][0] - 0.3 && t < B(6)) { const on = t < dark ? 1 : 0, p2 = Pk[2], V0 = V(p2.x - 0.12, F1.y - 1.36, p2.z + 0.1); c.fx('a4_jia', { p: p2, w: V0, s: 0.92, on, lit: t < dark ? 1 : 0.34 * (1 - at(t, dark, dark + 0.26)), win: t < dark ? 1 : 0.75 * (1 - at(t, dark + 0.01, dark + 0.235, 'lin')) }); if (on) c.fx('a4_guang', { key: 'jia', p: add(p2, 0, -0.10, 0), len: p2.y - 0.10 - V0.y - 0.02, r0: 0.055, r1: 0.48, k: 0.66 }); }

    // —— 身体
    const x = wk(c).at(P), yF = 8, yW = 62, yaw = kf(t, [[0, 34], [0.35, yF], [turn - 0.05, yF], [stop, yW, 'io'], [B(1), yW], [B(1.7), 78, 'io'], [B(2.6), 74], [B(4.7), 70], [B(5.3), 88, 'io'], [B(5.68), 85], [B(6.24), 48, 'io'], [c.dur, 42]]); x.face(yaw).pose('stand').floor(P.y);
    const step = (t > turn && t < stop + 0.05) ? F0.distanceTo(Fa) * at(t, turn, stop) : 0; if (t > turn - 0.05 && t < stop + 0.2) x.walk(step, { stride: 1.25, bounce: 0.03 }, win(t, turn - 0.02, stop + 0.18, 0.12, 0.2));
    if (j >= 0) x.pose('leap', j === 2 ? 0 : air);
    for (let i = 1; i < 3; i++) x.pose('crouchJump', 0.9 * win(t, J[i][0] - 0.2, J[i][0] + 0.03, 0.15, 0.05)); x.pose('squat', 0.75 * sink);
    // 蹬枝那一跃：侧面，四肢全张开，一张剪影
    if (j === 2) { const w2 = win(fly, 0, 1, 0.2, 0.22), o2 = w2 * (0.85 + 0.15 * sin(fly * PI)); x.lean([14 - 22 * fly, 0, 0]).arm('L', { p: [0.55, 0.50, 0.62], pole: [1, 0, -0.4], hand: 'palm' }, o2).arm('R', { p: [0.62, 0.34, -0.66], pole: [1, 0.2, 0.4], hand: 'palm' }, o2).leg('L', { p: [0.10, 0.36, 0.66], pole: [0.3, 0.3, 1], foot: [-10, 0], air: 1 }, w2).leg('R', { p: [0.10, 0.30, -0.70], pole: [0.3, -0.2, 1], foot: [50, 0], air: 1 }, w2).tail({ lift: 30, curl: 40 }, w2); }
    // 开吃以后身子一直松着：膝盖半弯，跟着拍子颠
    const calm = win(t, J[1][1] + 0.05, B(4.4), 0.1, 0.15), watch = win(t, J[1][1] - 0.05, B(5.05), 0.12, 0.10), jig = at(t, B(0.3), B(0.9)) * (1 - 0.7 * calm), bt = ((t - T0) / BEAT) % 1, grd = 1 - air; x.pose('squat', 0.26 * jig * grd).hips([0.03 * sin(PI * (t - T0) / BEAT), -0.035 * (1 - bt) * (1 - bt), 0], jig * grd); for (const [k, q] of [['L', 0], ['R', 1.3]]) x.arm(k, { p: [0.40, -0.40 + 0.05 * sin(PI * (t - T0) / BEAT + q), 0.30], pole: [1, -0.2, -0.5], hand: 'relax' }, 0.85 * at(t, B(0.3), B(0.9)) * grd);
    idle(x, t, 0.8);
    // 停：前脚已经迈出去，身子却往回坐
    const halt = over(t, stop - 0.1, 0.4, 0.2) * (1 - at(t, B(1), B(1.3))); x.hips([0, -0.02, -0.07], halt * 0.8).spine([2, -16, 0], halt * 0.7);

    // —— 揣桃
    const cam0 = V(-0.3, 0, 1).normalize(), reach0 = win(t, 0.34, 1.52, 0.32, 0.16), pull = at(t, 0.74, 0.98), tuck = at(t, 1.12, 1.36), hold = Pk[0].clone().lerp(x.point('mouth').add(V(0.10, -0.06, 0.24)), pull).lerp(x.point('chestP').add(V(0, 0.02, 0.02)), tuck);
    if (t < 1.6) { x.arm('L', { space: 'world', p: hold.clone().add(V(0.03, -0.07, 0)), grip: true, pole: [1, -0.6, 0], hand: 'claw' }, reach0); }
    const pat = win(t, 1.36, 1.86, 0.1, 0.16), pt = 0.5 + 0.5 * cos(clamp((t - 1.40) / 0.21, 0, 2) * 2 * PI); x.arm('R', { p: [-0.10, -0.42, 0.30 + 0.12 * pt], pole: [1, -0.3, -0.1], fingers: [-0.9, 0.25, 0.2], palm: [-0.1, 0, -1], hand: 'flat' }, pat);
    if (t > 0.70 && t < 1.40) c.fx('tao', { key: 'big', p: t < 0.74 ? Pk[0] : hold, s: lerp(0.17, 0.09, at(t, 0.8, 1.3)), tint: 'bai', k: 1.4 * (1 - at(t, 1.30, 1.40)) });

    // —— 眼神与脸（先定头，手才知道嘴在哪儿）
    const tree = add(Fa, -2.6, 1.7, 1.2), ahead = add(P, 6, 0.6, 1.6), far3 = add(F2, 2.5, 1.5, 1.2), camP = add(P, -0.5, 1.35, 3); x.gaze(Pk[0], 1 - at(t, 1.02, 1.25)).gaze(hold, win(t, 0.80, 1.45, 0.15), { head: 0.45 }).gaze(ahead, at(t, turn - 0.05, turn + 0.2) * (1 - at(t, stop - 0.05, stop + 0.1))).gaze(tree, at(t, stop + 0.02, stop + 0.32) * (1 - at(t, B(-0.30), B(-0.05))), { head: 0.9, chest: 0.3 });
    x.gaze(camP, 0.75 * win(t, B(-0.25), B(1.2), 0.2, 0.15), { head: 0.8 }).gaze(Pk[2], win(t, B(1.45), B(2.0), 0.1), { head: 0.5 }).gaze(far3, win(t, B(2.1), B(4.3), 0.2)).gaze(camP, 0.55 * win(t, B(4.2), B(5.1), 0.12), { head: 0.8 }).gaze(far3, win(t, B(5), B(6.0), 0.12)).gaze(Pk[3], win(t, B(5.9), B(6.7), 0.12), { head: 0.6 }).gaze(camP, 0.8 * at(t, B(6.6), B(6.9)) * (1 - 0.6 * at(t, B(7.25), B(7.75))), { head: 0.8 }).gaze(add(P, 5, 0.2, 2.6), 0.45 * at(t, B(7.25), B(7.75)), { head: 0.55 });
    x.mood('得意').mood('馋', win(t, stop + 0.1, T0 - 0.1, 0.25)).mood('坏笑', at(t, B(-0.4), B(0)) * (1 - 0.6 * at(t, B(5), B(5.6)))).mood('得意', at(t, B(6.3), B(6.8))); if (t > stop - 0.2 && t < T0) x.expr({ blink: false }, 0);

    // —— 三次：手伸过去、摘、举到脸侧、咬、塞进去、噗
    let cheek = 0, mum = 0, bulge = 0 /* 腮帮鼓到“噗”出去才瘪 */, side = 0, gul = 0, tint = 'bai'; const fw = x.dir('head', [0, 0, 1]).clone().setY(0).normalize(), rt = V(-fw.z, 0, fw.x), m = x.point('mouth').clone(), open = max(...[1, 2, 3].map((i) => win(t, bite[i] - 0.15, bite[i] + 0.17, 0.11, 0.05)));
    for (const i of [1, 2, 3]) { const g = tk[i], b = bite[i], a = [0, g - 0.34, g - 0.30, g - 0.22][i], last = i === 3, k = win(t, a, b + (last ? 0.9 : 0.48), i === 2 ? 0.26 : 0.2, 0.2), aw = last ? at(t, b + 0.05, b + 0.20, 'io') : 0; if (k > 0) {
      const toM = at(t, g + (i === 2 ? 0.05 : 0.02), b - 0.05, 'io'), bk = at(t, b - 0.13, b - 0.01, 'io'), camL = V(-1, 0, 0.15), sideP = m.clone().addScaledVector(fw, lerp(0.075, 0.050, bk)).addScaledVector(camL, lerp(0.170, 0.088, bk) + 0.060 * aw).add(V(0, lerp(-0.045, -0.026, bk) - 0.058 * aw, 0)), r = lerp(i === 2 ? 0.135 : 0.115, 0.074, toM), inn = last ? 0 : at(t, b + 0.19, b + 0.31), q = Pk[i].clone().lerp(sideP, toM).add(V(0, 0.10 * sin(PI * toM), 0)).lerp(m, 0.5 * inn), qp = q.clone().lerp(m, inn * inn) /* 剩下那一小口是送进嘴里没的，不落在下巴上 */, tug = i === 2 ? 0.05 * hit(t, g, 9) * at(t, g, g + 0.03) : 0; q.y -= tug; qp.y -= tug;
      x.arm('R', { space: 'world', p: q.clone().add(V(0, -r * 0.86, 0)).addScaledVector(rt, 0.015), grip: true, pole: [1, -0.7, 0], fingers: toM > 0.4 ? [0.55, 0.30, 0.62] : [0.2, 0.75, 0.3], palm: toM > 0.4 ? [-0.20, 0.95, -0.25] : [0, 0.9, 0.2], hand: [30, 18, 26, 18, 52, 16, 50, 8] }, k);
      if (t >= g && (last || t < b + 0.31)) { const zD = m.clone().sub(q).normalize().addScaledVector(cam0, lerp(lerp(1.7, 0.85, bk), 1.5, aw)).add(V(0, 0.25 * aw, 0)).normalize() /* 末一口停在嘴角外侧，缺口转向镜头：一弯清楚的牙印 */, y = c.fx('yaotao', { p: qp, s: r * (1 - 0.9 * inn), rot: turnTo(zD, V(-0.45, -0.85, 0.1)), tint: TN[i], bite: at(t, b - 0.02, b + 0.08, 'lin'), k: 0.80, halo: 0.45, juice: 0.6 }), lip = y.lip(); if (t > b - 0.02) c.fx('emitter', { key: 'zhi', pos: lip, dir: [-0.2, 0.6, 1], at: b, burst: true, n: 3, speed: [0.3, 0.7], cone: 45, life: [0.25, 0.42], grav: 3.4, sprite: 'drop', size: [0.003, 0.005], stretch: 0.02, colors: [TAO[TN[i]]], int: 1.3 }); }
    } if (t >= b) { const e = spit[i]; cheek = at(t, b + 0.06, b + 0.18, 'out') * (1 - at(t, e + 0.12, e + 0.32)); tint = TN[i]; mum = at(t, b + 0.10, b + 0.17) * (1 - at(t, e - 0.08, e - 0.02)); bulge = at(t, b + 0.10, b + 0.17) * (1 - at(t, e + 0.03, e + 0.14)); side = at(t, lerp(b, e, 0.50), lerp(b, e, 0.78), 'io'); gul = at(t, e, e + 0.26, 'io'); } }
    // 含着一盏灯：嘴闭着，先鼓左腮，嚼，挪到右腮，再顺着脖子下去灭掉。光只透腮帮那一小团，口鼻都得看得见
    x.mood('平静', 0.85 * mum).expr({ open: 1, pucker: 0, smile: 0.4 }, open);
    x.u('uChest', 1.1 * at(t, 1.22, 1.42) * (1 + 0.5 * hit(t, 1.50, 7) + 0.5 * hit(t, 1.71, 7))); x.u('uCheek', -0.72 * cheek).u('uCheekC', new THREE.Color(TAO[tint]).toArray().map((v, i, a) => v * (v / max(...a)) ** 1.6 * (tint === 'qing' ? [0.10, 1.6, 0.88][i] : 1))).u('uCheekP', [lerp(lerp(-CHEEK[0], CHEEK[0], side) * 1.24, 0, gul), lerp(CHEEK[1], 1.06, gul), lerp(0.088, 0.06, gul)]);
    const puffs = [spit[1], spit[2], spit[2] + 0.10, spit[2] + 0.20, spit[3]], sk = max(...puffs.map((a) => win(t, a - 0.09, a + 0.08, 0.06, 0.06))); if (mum > 0.01) { const cw = 0.5 - 0.5 * cos((t - bite.findLast((q) => t >= q) - 0.10) * 2 * PI / 0.155); x.expr({ open: 0.045 * cw, pucker: 0.10, smile: 0.30 - 0.10 * cw }, mum); } if (bulge > 0.01) x.expr({ puffL: (1 - side) * 1.8 * bulge, puffR: side * 2.7 * bulge }, 1); /* 左腮正好在轮廓上，鼓过 2 会顶出一个尖；右腮朝着镜头，得鼓足了才看得见 */ x.expr({ pucker: 1, open: 0.12 }, sk); if (sk || open) x.head({ pitch: -7 * sk + 5 * open });
    x.ears(-14 * at(t, stop, stop + 0.2) + 12 * hit(t, stop + 0.05, 5) * at(t, stop, stop + 0.06)); c.say(x, '悟空'); x.gulp(t - swal, 1.2);

    // —— 太白：远远站在枝子靠根的那头
    const TB = up.at(0.565), b = taibai(c, '4-2').at(TB).face([F1.x, 0, F1.z + 2]).pose('stand').floor(TB.y), ding = B(1.5); idle(b, t, 0.7, 4); b.back(1 - at(t, ding + 0.15, ding + 0.45)).gaze(x, 0.9).mood('体面').hat(0.42 * over(t, ding, 0.12, 0.6)); b.fixHat(win(t, ding + 0.22, ding + 1.6, 0.3)).mood('装没看见', at(t, ding + 0.3, ding + 0.6)); if (t > ding) b.head({ pitch: 9 * hit(t, ding, 7), roll: 5 * hit(t, ding, 6) });

    // —— 桃核：第一颗打在帽子上；第二回吐一串，他从上头跃过去，核在枝背上叮、叮、叮；末一颗朝着镜头边上去
    const mth = (q) => V(...arr(pos(q))).add(V(0.22, 1.22, 0.16)), hatP = b.point('crown').add(V(0, 0.06, 0)), on = (k) => add(up.at(k), 0, 0.03, 0.10), hits = [[spit[1], ding, hatP], [ding, B(2.75), add(TB, 0.7, 0.05, 0.25)], [spit[2], B(5.5), on(0.830)], [spit[2] + 0.10, B(6), on(0.862)], [spit[2] + 0.20, B(6.5), on(0.892)]];
    const pits = []; hits.forEach(([a, e, q], i) => { const from = i === 1 ? hatP : i === 0 ? mth(a).add(V(-0.02, 0.02, 0.14)) : mth(a); pits.push({ p: from, v: toss(from, q, e - a), t0: a, t1: e, s: i < 2 ? 0.036 : 0.05 }); if (i !== 0) pits.push({ p: q, v: [0.9 - 1.7 * hash(i), 2.0 + hash(i + 3), 1.5 + 0.8 * hash(i + 9)], t0: e, t1: e + 1.2 }); });
    // 末一颗：从噘着的嘴里横着射出去，暗褐一粒，一晃就没
    { const e = t - spit[3], f3 = m.clone().addScaledVector(fw, 0.05), v3 = fw.clone().multiplyScalar(3.0).add(V(0.35, 0.75, 0.35)); if (e >= 0) { const p3 = f3.clone().addScaledVector(v3, e); pits.push({ p: p3, rot: [0.5 + e * 9, 0.8, 1.1 + e * 14], t0: spit[3], t1: 99, s: 0.024 }); c.fx('a4_ying', { a: p3.clone().addScaledVector(v3, -min(e, 0.026)), b: p3.clone().addScaledVector(v3, 0.004), r: 0.017, k: at(e, 0.004, 0.03) }); } }
    c.fx('a4_he', { t, list: pits });
    hits.forEach(([, e, q], i) => { if (t > e - 0.02 && t < e + 0.35) c.fx('lidian', { key: 'd' + i, p: q, col: 0xfff0c8, px: 26, k: 1.6 * hit(t, e, 12) * at(t, e - 0.02, e) }); });

    // —— 跟拍：吃的时候推到胸像，跳的时候放开；黑掉那一下，镜头站住
    const Q = V(); for (let i = -5; i <= 5; i++) Q.add(pos(t + i * 0.036 + 0.03)); Q.multiplyScalar(1 / 11);
    const K = [[0, [-1.3, 0.95, 3.5], [0.3, 0.95, 0], 36], [1.05, [-0.30, 1.22, 2.35], [0.46, 1.12, 0], 33], [turn, [-0.28, 1.22, 2.3], [0.44, 1.12, 0], 33], [stop + 0.1, [-0.35, 1.32, 2.15], [0.18, 1.18, 0], 33], [B(-0.75), [-0.30, 1.32, 1.85], [0.12, 1.24, 0], 33], [B(-0.1), [-0.24, 1.32, 1.50], [0.06, 1.27, 0], 33], [B(0.8), [-0.24, 1.32, 1.44], [0.05, 1.27, 0], 33], [B(1.42), [-1.0, 1.22, 3.1], [-0.62, 1.0, 0], 36], [B(1.75), [-1.0, 1.2, 3.2], [-0.50, 0.92, 0], 36], [B(2.65), ...KV], [B(4.85), ...KV], [B(5.62), [-0.05, 0.98, 3.6], [0.08, 0.82, 0], 39], [B(6.0), [0.0, 1.0, 3.0], [0.16, 0.95, 0], 37], [B(6.6), [-0.10, 1.32, 1.62], [0.10, 1.25, 0], 33], [c.dur, [-0.12, 1.32, 1.38], [0.07, 1.27, 0], 33]], pick = (n) => kf(t, K.map((k) => [k[0], k[n]]));
    c.cam(add(Q, ...pick(1)), add(Q, ...pick(2)), pick(3)); c.hand(0.014 * (1 - 0.8 * watch), 1.1); c.clip(0.1, 4000); c.shake(0.02 * hit(t, 0.30, 8) + 0.012 * hit(t, J[1][1], 8) + 0.012 * hit(t, J[2][1], 8));
    // —— 光
    const src = t < 1.36 ? hold : cheek > 0.02 || t > B(-0.5) ? m.clone().addScaledVector(fw, 0.22).addScaledVector(rt, 0.12) : x.point('chestP'); c.light(0, add(src, 0.02, 0.02, 0.16), t < 1.36 ? 0xffeec8 : TAO[tint], t < 1.36 ? 0.55 * reach0 : 0.14 + 0.03 * cheek, 3); c.light(1, x.point('face').add(V(-0.5, 0.35, 1.1)), 0xffeed8, 1.35, 4); c.light(2, add(TB, -0.6, 2.0, -0.8), 0xa9c8ff, 3, 4);
    c.key({ int: 1.7 }); c.fill({ int: 0.45 }); c.rim({ int: 2 }); c.post({ mblur: 0.55, exposure: lerp(1.04, 0.97, at(t, dark, dark + 0.05)) }); c.focus(watch > 0.5 ? add(Pk[2], 0.1, -1.3, 0.4) : x.point('head'), 0.42 * (1 - 0.72 * watch)); c.shadow(add(P, 0, 0.8, 0), 3);
  },

  // ———————————————————————————————————————————————————————————————— 4-3　够到了（7.7 秒；捏A，和 1-1 叠得上）
  // 秒　　　　　谁在做什么　　　　　　　　　　　　　　　　　　　　　　　　　　　观众看哪里
  // 0–0.45　　　画外的枝上倒着荡下来，刹住，尾巴吊着还在晃。脸被底下的橘红照亮　他的脸
  // 话1前半　　 “再吃一颗，”眼睛盯着，脖子伸过去；1.3 闭起一只眼，手举到眼前　那只闭上的眼
  // 1.6　　　　 切主观：“就回家。”三个字落在那粒橘红上。黑云半遮着　　　　　　橘红的光
  // 2.4–3.5　　 手从右下进来，停在光两边。光刚好嵌在指缝里　　　　　　　　　　两根手指
  // 3.6–4.0　　 手指先空捏一下，逗它　　　　　　　　　　　　　　　　　　　　　指尖
  // 4.15–4.95　 屏住。慢慢合拢，指腹陷进桃皮
  // 4.97–5.2　　往下拽，手腕拧过去二十五度，枝子跟着弯下来，还不肯松　　　　　　弯着的枝子
  // 5.2　　　　 断。枝子弹回去抖三下，手往后一退；整幅暗小半档；右下角极远处一粒绿光灭了，没有人提（留给第二遍看的人）
  // 6.0　　　　 “够到了。”两指捏着它，得意地晃一晃　　　　　　　　　　　　　　那颗桃
  '4-3': (t, u, c) => {
    const l1 = c.line(0), l2 = c.line(1), Tc = l1.at + l1.dur * 0.54, grab = 4.96, pick = 5.2, pk = at(t, grab, grab + 0.10), off = at(t, pick, pick + 0.05), dim = at(t, pick, pick + 0.12), ext = t < Tc;
    const s = c.set('pantao', { far: ext ? 0.8 : 0.5, nearLit: 0.55, orangeCone: 0.35, orange: 1, breath: 0.35 }), O = s.anchors.orange, d = V().subVectors(O, s.anchors.eye).normalize(), E = O.clone().addScaledVector(d, -2.15), r = V().crossVectors(d, V(0, 1, 0)).normalize(), v = V().crossVectors(r, d);
    const x = wk(c), blob = (list, k = 1) => c.vol('puff', { ...list, dens: 1.9 * k, curl: 0.7, lit: [0.10, 0.12, 0.2], ambT: [0.02, 0.028, 0.05], ambB: [0.012, 0.014, 0.024], amb: 0.7, edge: [0.05, 0.06, 0.10] });
    x.u('uJia', 1); // 大拇指离镜头不到一尺：甲沟收成一圈暗缝，不挑白边
    if (ext) {
      // —— 倒挂：身子是个摆，落到底冲过一点，再慢慢停
      const drop = at(t, -0.25, 0.22, 'out'), e = t - 0.22, sw = e > 0 ? exp(-e * 2.6) : 1, bob = 0.10 * sw * sin(max(e, 0) * 9), swing = 9 * exp(-max(t, 0) * 1.5) * cos(t * 4.4) + 1.2 * sin(t * 1.3), yaw = Math.atan2(d.x, d.z) * 180 / PI;
      const root = E.clone().add(V(0, 1.40 + 1.5 * (1 - drop) + bob, 0)); x.at(root).face([root.x - d.x, root.y, root.z - d.z]).tilt([180, 0, swing]).pose('neutral').leg('L', { p: [0.1, 0.5, 0.3], pole: [0.5, 0, 1], foot: [30, 0], air: 1 }).leg('R', { p: [0.12, 0.3, 0.02], pole: [0.6, 0, 1], foot: [40, 0], air: 1 }).tailHook([root.x - 0.3 * d.x, root.y - 0.30, root.z - 0.3 * d.z]); void yaw;
      x.arm('L', { p: [0.16, 0.62, 0.22], pole: [1, 0.2, 0], hand: 'relax' }).arm('R', { p: [0.34, 0.60, 0.26], pole: [1, 0.2, -0.3], hand: 'relax' }); const up = at(t, 0.95, 1.35, 'io'); x.arm('R', { space: 'world', p: x.point('eyeR').clone().addScaledVector(d, 0.34).addScaledVector(r, -0.12).add(V(0, -0.10, 0)), pole: [1, 0, 0], fingers: [-0.2, -0.35, -0.8], palm: [-0.8, 0.3, 0], hand: 'pinch2' }, up);
      x.gaze(O, { head: 0.8 }).mood('馋').mood('坏笑', at(t, 0.5, 0.9)).wink('L', at(t, 1.12, 1.26)).ears(-14).head({ roll: 4 * sin(t * 2.2), pitch: -5 * at(t, 0.6, 1.2) }).spine([-8 * at(t, 0.5, 1.2), 0, 0]); idle(x, t, 0.6); c.say(x, '悟空');
      const f = E.clone().add(V(0, 0.06, 0)), C = E.clone().addScaledVector(d, 1.55).addScaledVector(r, 0.55).add(V(0, 0.55, 0)); x.u('uChest', 0.35); c.cam(C.addScaledVector(d, -0.08 * t), f, 27); c.hand(0.010); c.clip(0.1, 4000);
      blob({ e0: [E.x - 1.7, E.y + 1.5, E.z + 1.6, 1.3], e1: [E.x + 1.9, E.y + 1.9, E.z + 1.2, 1.2], e2: [E.x + 2.6, E.y - 0.9, E.z + 1.9, 1.1], e3: [E.x - 2.4, E.y - 1.2, E.z + 2.2, 1.2] });
      c.light(0, E.clone().addScaledVector(d, 0.75).add(V(0, -0.22, 0)), ORANGE_LIT, 1.3, 4); c.light(1, E.clone().addScaledVector(d, 0.5).addScaledVector(r, -0.7).add(V(0, 0.35, 0)), 0xdfe6ff, 0.7, 3); c.key({ int: 0.9 }); c.fill({ int: 0.18 }); c.rim({ int: 2.2 }); c.focus(x.point('eyeR'), 0.35); c.shadow(E, 1.6); c.post({ exposure: 1.06, vig: 0.44 }); return;
    }
    // —— 捏A。相机只认“缝”和“光”两个点，不跟手
    const m0 = E.clone().addScaledVector(d, 0.6).add(V(0.007, 0.024, 0)), flat = V(d.x, 0, d.z).normalize(), K = nieA(m0.add(V(flat.z, 0, -flat.x).multiplyScalar(0.007)), O), KP = V(...K.p), m = O.clone().sub(KP).setLength(0.30).add(KP); // m：眼睛到光的连线上、两指该在的地方
    x.scale(0.76).at(E.x, E.y - 1.03, E.z).face(O).pose({ base: 'stand' }).alive(0.3); const e = x.point('eyeR'); x.at(E.x * 2 - e.x + 0.17 * d.x, E.y - 1.03 + E.y - e.y + 0.17 * d.y, E.z * 2 - e.z + 0.17 * d.z); // 人往前挪一截，手才够得着那颗桃（脸藏着，镜头不跟人）。人缩到 0.76：指头在画面里才和 1-1 那只小手一般粗，光夹得进去
    const kIn = over(t, 2.4, 1.0, 0.05), tease = win(t, 3.58, 3.98, 0.16, 0.18), shut = max(0.62 * tease, 0.30 * at(t, 4.15, 4.6, 'io') + 0.70 * at(t, 4.6, 4.97, 'io')), still = 1 - at(t, 4.1, 4.4) * (1 - at(t, pick + 0.7, pick + 1.0)), pull = at(t, grab + 0.02, pick, 'in'), back = over(t, pick, 0.24, 0.35), e5 = t - pick, tw = 0.436 * pull * (1 - 0.30 * at(t, l2.at - 0.3, l2.at + 0.1)) + 0.16 * win(t, l2.at, l2.at + 1.3, 0.2, 0.5) * sin((t - l2.at) * 15);
    const drift = V().addScaledVector(r, 0.0022 * wob(t * 0.9, 1) * still + 0.0035 * pull + 0.0065 * back * (1 - 0.45 * at(t, pick + 0.35, l2.at + 0.1, 'io'))).addScaledVector(v, 0.0022 * wob(t * 0.8, 2) * still - 0.0048 * pull + 0.0035 * back), g = m.clone().add(drift);
    // 两块指腹真贴在桃上（common.js 的 nieTao）；桃在手里多大，按远近折回来的
    const R0 = 0.056 * g.distanceTo(KP) / O.distanceTo(KP), N = nieTao(x, g, d, { r: R0, open: 1 - shut, roll: tw, slip: V().addScaledVector(r, 0.08 * (1 - kIn)).addScaledVector(v, -0.16 * (1 - kIn)) });
    // 还连着枝子时叶子朝左，藏在食指外侧；断开的一刻整颗在指间转过去六十来度，蒂和叶落到两指左边的空处，不从指腹里穿出来
    const freed = at(t, pick - 0.01, pick + 0.16, 'io'), spun = (z, y, lean) => { const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), lean) /* 桃尖往后藏一点，不从指头边上露出一角 */.multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), z)).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), y))); return [e.x, e.y, e.z]; };
    // 摘下来以后换成手里的一颗：离眼睛近了十倍，大小按远近折回去，画面上看不出换过
    const held = t >= grab, far10 = O.distanceTo(KP) / g.distanceTo(KP), gO = g.clone().sub(KP).multiplyScalar(far10).add(KP), stem = add(O, 0, 0.066, 0); // gO：手里那颗按视线投回枝子那么远
    s.set(held ? { orange: 0, pick: 1, pickTo: add(O, 0, -900, 0) } : { orange: 1 }); if (held) c.fx('tao', { key: 'o', p: g, s: R0, tint: 'home', k: 1.75, halo: 0, rot: spun(-tw + 1.5 * freed, -1.3 * (1 - freed), 0.42 * freed), stem: 2 - at(t, pick, pick + 0.14), dent: [{ at: N.thumb }, { at: N.index }] });
    if (held && off < 1) c.fx('a4_guang', { p: add(gO, 0, -0.05, 0), len: 60, r0: 0.030, r1: 1.0, k: 0.045 * (1 - off), col: [1, 0.27, 0.07], white: 0 });
    // 枝子：拽着就弯，断了弹回去，抖三下
    const tipR = stem.clone().add(V(-0.012, 0.045, 0)), tip = !held ? stem : e5 < 0 ? gO.clone().add(V(0, 0.062, 0)).addScaledVector(r, 0.012 * pull) : tipR.clone().lerp(add(gO, 0, 0.062, 0), exp(-e5 * 60)).add(V().addScaledVector(v, 0.115 * exp(-e5 * 4.2) * sin(e5 * 2 * PI * 4.4)).addScaledVector(r, -0.03 * exp(-e5 * 4.2) * sin(e5 * 2 * PI * 4.4)));
    c.fx('a4_zhi', { a: O.clone().addScaledVector(r, -0.62).addScaledVector(v, 0.36).addScaledVector(d, 0.05), b: tip, sag: 0.13 - 0.07 * pull * (1 - off), r: 0.019 });
    c.fx('lidian', { key: 'g', p: g.clone().sub(KP).multiplyScalar(6).add(KP), col: ORANGE, px: 200, k: 0.26 * pk }); // 光晕摆在手的后头，手指才不会被它切开
    x.hide(...FACE_PARTS.filter((k) => x.parts?.[k] || x.strands?.[k])); cv(c, K); c.clip(0.19, 4000); c.hand(0.0016 * still);
    if (t < l2.at + 0.02 || t > l2.at) c.say(x, '悟空');
    blob({ e0: [O.x + 1.6, O.y + 1.9, O.z - 2.2, 2.4], e1: [O.x - 2.4, O.y + 1.5, O.z - 2.6, 1.9], e2: [...arr(O.clone().addScaledVector(d, 2.4).addScaledVector(r, 1.95).addScaledVector(v, -0.42)), 1.0], e3: [O.x - 1.0, O.y - 2.2, O.z - 3.4, 1.8] });
    c.light(0, O, ORANGE, 2.2 * (1 - off), 6); c.light(1, [O.x, O.y + 0.3, O.z - 0.9], ORANGE, 1.4 * (1 - off), 5); c.light(2, g.clone().lerp(O, 0.03), ORANGE, 0.10 * pk, 1.2); // 枝边那盏留在枝边，断了才灭；手里另有一盏
    // 极远处那粒绿光（东海）：在桃的右下方，正好落在虎口框出来的那块干净的黑里，从切过来就一直在。断枝以后 0.12 秒它才灭，画面别处正热闹，谁也不提
    { const kd = V(...K.l).sub(KP).normalize(), kr = V().crossVectors(kd, V(0, 1, 0)).normalize(), ku = V().crossVectors(kr, kd), D = 1500, h = Math.tan(8 * PI / 180) * D; c.fx('lidian', { p: KP.clone().addScaledVector(kd, D).addScaledVector(kr, h * 2.2 * 0.335).addScaledVector(ku, -h * 0.30), col: 0x8fe8a8, px: 22, k: (1 + 0.12 * sin(t * 2.6)) * (1 - at(t, pick + 0.12, pick + 0.30)) }); }
    c.post({ exposure: lerp(1.08, 0.78, dim), vig: lerp(0.42, 0.52, dim) }); c.shadow([E.x, E.y - 0.1, E.z - 0.3], 1.2); c.focus(g, 0.3); c.key({ int: 0.9 }); c.fill({ int: 0.12 }); c.rim({ int: 1.6 }); c.hemi({ int: 0.16 });
  },

  // ———————————————————————————————————————————————————————————————— 4-4　怪了（9.9 秒）三张脸：得意、愣、得意
  // 秒　　　　　谁在做什么　　　　　　　　　　　　　　　　　　　　　　　　　　　观众看哪里
  // 0–0.3　　　 坐在枝边，腿荡着，张嘴咬下第一口：缺一口。汁溅出来　　　　　　嘴，然后桃上的牙印
  // 1.18　　　　第二口，剩一半，核露出来。眯着眼嚼，头跟着一点一点，腿荡得欢　　享受的脸
  // 2.52　　　　嚼着嚼着，停了。腿、尾巴、腮帮子同一刻定住。嘴合上，眼睛睁圆　　眼睛（全片最要紧的半秒之一）
  // 话 3.0　　　“怪了。”低头看手里的桃，“这颗，有股家里的味道。”目光离开桃，慢慢滑向右下，家的方向　他的眼睛
  // 话完 +0.4　 空着。差一点就想起来了　　　　　　　　　　　　　　　　　　　　　他的眼睛
  // 6.62　　　　眨眼，耸肩，笑回来了。7.0、7.36 对着镜头连咬两大口：只剩一条，只剩核。嘬一下手指，咕咚，光顺着喉咙暗下去　桃
  // 7.98–8.88　 正要扔，停住，把核举到脸旁看看　　　　　　　　　　　　　　　　核
  // 9.2　　　　 从后头别到耳朵后面
  '4-4': (t, u, c) => {
    const L = c.line(0), E = L.end, s = c.set('pantao', { orange: 0, eaten: 1, mist: 0.3, far: 0.42, wood: 0.4 }), P = s.anchors.seat;
    const stopT = 2.52, wake = E + 0.31, b1 = 0.24, b2 = 1.18, b3 = E + 0.69, b4 = b3 + 0.38, suck = b4 + 0.30, gulp = b4 + 0.34, show0 = b4 + 0.60, show1 = show0 + 0.22, ear = c.dur - 0.68, tuck0 = ear - 0.34;
    const live = 1 - at(t, stopT - 0.10, stopT, 'out'), again = at(t, wake + 0.2, wake + 0.6), still = 1 - max(live, again), legs = live + 0.75 * again, doubt = at(t, stopT - 0.04, stopT + 0.16) * (1 - at(t, wake, wake + 0.16));
    const ph = min(t, stopT) * 5.0 + max(0, t - wake - 0.2) * 5.4, x = wk(c).at(P).face([P.x + 6, 0, P.z + 7.5]).pose('sit').floor(P.y - 5);
    x.leg('L', { p: [0.04, 0.42, 0.42 + 0.10 * legs * sin(ph)], air: 1, foot: [18 + 14 * legs * sin(ph - 0.5), 0] }).leg('R', { p: [0.06, 0.42, 0.42 - 0.10 * legs * sin(ph)], air: 1, foot: [18 - 14 * legs * sin(ph - 0.5), 0] });
    x.hips([0, 0, 0]).spine([2, 0, 2.5 * legs * sin(ph)]).tail({ lift: 8, curl: 60, side: 26 * sin(ph * 0.8), wave: legs }); idle(x, t, 0.7 * (1 - still)); x.alive(1 - 0.85 * still);
    // —— 机位先定：他要对着它咬
    const k = at(t, 0.1, 2.5, 'io'), k2 = at(t, stopT, wake, 'lin'), k3 = at(t, show0 - 0.25, show1 + 0.12, 'io'), k4 = at(t, tuck0 - 0.1, c.dur, 'io'), o = V(1.35, 0.20, 3.0).normalize(), camR = V(o.z, 0, -o.x).normalize();
    const l = add(P, 0.045, 1.11, 0.05).lerp(add(P, 0.055, 1.262, 0.06), k).addScaledVector(camR, -0.035 * k3 * (1 - k4)).add(V(0, 0.015 * k3, 0)), dist = lerp(lerp(3.25, 2.42, k) - 0.22 * k2, 1.92, k3) + 0.22 * k4, C = l.clone().addScaledVector(o, dist);

    // —— 桃在哪儿：平时托在下巴外侧，光从那儿照上来；咬的时候送到嘴角。这里先按“头还没转”估一个位置给眼睛看，手等脸摆定了再去够
    const m0 = x.point('mouth').clone(), fw0 = x.dir('head', [0, 0, 1]).clone().setY(0).normalize(), rt0 = V(-fw0.z, 0, fw0.x), offOf = (m, fw, rt) => (a, b, h) => m.clone().addScaledVector(fw, a).addScaledVector(rt, b).add(V(0, h, 0)), off0 = offOf(m0, fw0, rt0), toB = (b, w) => win(t, b - 0.22, b + w, 0.18, 0.18);
    const kB = max(toB(b1, 0.26), toB(b2, 0.26), at(t, b3 - 0.24, b3 - 0.05)), look = win(t, L.at + 0.5, L.at + 1.7, 0.3, 0.5), Hr = off0(0.125, 0.170, -0.100 + 0.03 * look), hdp = Hr.clone().lerp(off0(0.050, 0.070, -0.026), kB).lerp(off0(0.13, 0.225, 0.035), at(t, b4 + 0.1, show0));
    // —— 脸：先是享受；愣的那一下，眼睛睁圆、嘴合上、一条眉高一条眉低，别的什么都不动
    const cud = max(win(t, b1 + 0.10, stopT - 0.02, 0.1, 0.05), win(t, b3 + 0.06, gulp, 0.06, 0.12)), tp = t < stopT ? t - 0.28 * max(0, t - 1.9) ** 2 : t; if (cud > 0.01) x.chew(tp * 1.15, cud);
    const fw = fw0, rt = rt0, jaw = max(...[b1, b2, b3, b4].map((b) => win(t, b - 0.17, b + 0.05, 0.12, 0.06))), F = x.point('face').clone(), home = F.clone().addScaledVector(fw, 2.6).addScaledVector(rt, -1.5).add(V(0, -1.9, 0)), sky = F.clone().addScaledVector(fw, 3).addScaledVector(rt, 0.2).add(V(0, 0.55, 0)), hd = hdp;
    x.gaze(hd, 0.75 * at(t, -0.2, 0) * (1 - at(t, 0.4, 0.7))).gaze(sky, 0.7 * at(t, 0.5, 0.8) * (1 - at(t, stopT - 0.1, stopT + 0.1))).gaze(F.clone().addScaledVector(o, 3), 0.8 * at(t, stopT - 0.05, stopT + 0.14), { head: 0.5 }).gaze(hd, at(t, L.at + 0.62, L.at + 0.95), { head: 0.5 }).gaze(home, at(t, L.at + 1.55, L.at + 2.75, 'io') * (1 - at(t, wake, wake + 0.2)), { head: 0.42 }).gaze(C, at(t, wake + 0.12, wake + 0.36), { head: 0.8 }).gaze(hd, at(t, show0 + 0.02, show0 + 0.2) * (1 - at(t, tuck0 - 0.02, tuck0 + 0.18)), { head: 0.35 });
    const joy = win(t, b1 + 0.2, stopT - 0.12, 0.25, 0.14); x.mood('得意').mood('馋', win(t, b1 + 0.1, 2.3, 0.2, 0.3)).mood('怔', doubt).expr({ lid: 0, squint: 0, open: 0, pucker: 0, wide: 1.35, brow: 1.0, smile: -0.35 }, doubt).mood('得意', at(t, wake + 0.12, wake + 0.36)).mood('笑眼', 0.5 * at(t, wake + 0.2, wake + 0.5)).mood('大笑', 0.25 * win(t, wake + 0.2, b3 - 0.1, 0.12)); if (joy > 0.02) x.crescent(0.72 * joy);
    x.expr({ open: 0.95, pucker: 0, smile: 0.3 }, jaw);
    if (t > stopT - 0.3 && t < wake) x.expr({ blink: false }, 0); { const bl = win(t, wake, wake + 0.17, 0.07); if (bl > 0.01) x.expr({ blink: bl }, 0); }
    x.head({ pitch: 4 * jaw + 2.4 * live * sin(t * 13 * 1.15 * 0.5) * cud, roll: (-3 + 3 * sin(ph * 0.5)) * live - 5 * doubt * at(t, L.at + 0.5, L.at + 1.4) });
    x.ears({ L: 14 * hit(t, stopT, 5) * at(t, stopT - 0.02, stopT + 0.05) - 6 * doubt, R: 22 * hit(t, stopT + 0.05, 5) * at(t, stopT, stopT + 0.08) - 14 * doubt });
    // 耸肩：肩先起，头往里一缩，嘴角跟着翘；左手一摊，想不起来就算了
    const sh = win(t, wake + 0.02, wake + 0.5, 0.16, 0.22); x.hips([0, 0.02 * sh, 0]).head({ pitch: -4 * sh, roll: 8 * sh }); x.arm('L', { p: [0.36, -0.42, 0.36], pole: [1, 0, -0.3], fingers: [0.8, 0.3, 0.4], palm: [0, 1, 0.2], hand: 'palm' }, 0.9 * sh);
    // 嘬手指，咽，光顺着喉咙往下暗
    if (still > 0) { const e = at(t, stopT, stopT + 0.35) * (1 - at(t, wake, wake + 0.25)), q = (a, b) => a.map((v, i) => lerp(v, b[i], e)); x.u('uScl', q([0.624, 0.423, 0.246], [0.62, 0.64, 0.55])).u('uSclR', q([0.8, 0.42, 0.32], [0.90, 0.80, 0.70])).u('uCar', 0.85 * e); } // 愣住想家的时候眼白不跟着桃光发红：把照上去的橘光在眼白的底色里抵掉七成，虹膜和高光不动
    { const pu = win(t, b4 + 0.14, suck + 0.14, 0.08, 0.08); x.expr({ pucker: 1.3, open: 0.07, smile: -0.1 }, pu); } const see = win(t, show0 + 0.05, tuck0, 0.12, 0.2); x.mood('疑惑', 0.35 * see).head({ roll: -5 * see, yaw: -8 * at(t, tuck0, ear) }); { const yum = at(t, 8.96, 9.20), lk = win(t, 9.30, 9.72, 0.12, 0.12); x.mood('平静', yum).mood('释然', 0.13 * yum).expr({ smile: 0.36, wide: 0, open: 0.20, lick: 1, lickX: 1 }, lk).side('L', { smile: 0.50 }, yum * (1 - lk)).expr({ smile: 0.38, open: 0 }, yum * (1 - lk)).expr({ lid: 0, brow: 0.9, browIn: -0.9 }, yum).crescent(0.30 * yum * (1 - win(t, 9.32, 9.72, 0.10, 0.12))); if (lk > 0.01) x.expr({ blink: win(t, 9.32, 9.72, 0.12, 0.13) }, 0); } // 真好吃：眉放平，眼弯着，舔的那一下眼睛都眯上了，舌头在嘴角舔一下，嘴抿到一边。坏笑留给别处
    c.say(x, '悟空'); x.gulp(t - gulp, 1);
    const dn = at(t, gulp + 0.08, gulp + 0.55, 'io'), glow = max(cud * (t < stopT ? 0.75 : 1.25), t > b3 ? at(t, b3 + 0.05, b3 + 0.2) * 1.25 * (1 - at(t, gulp + 0.25, gulp + 0.62)) : 0, 0.55 * doubt); x.u('uCheek', glow).u('uCheekC', ORANGE).u('uChest', 0.4); if (dn > 0) x.u('uCheekP', [lerp(CHEEK[0], 0, min(1, dn * 2)), lerp(CHEEK[1], 1.05, dn), lerp(CHEEK[2], 0.06, dn)]);
    // —— 手。前两口右手从底下托着；第三口咬掉大半，剩一小条，换成拇指食指真捏着（和 4-3 摘它的是同一双手、同一种捏法），一直捏到别上耳朵：核从头到尾是同一颗，没有悬空的一格
    x.he(false); const m = x.point('mouth').clone(), hF = x.dir('head', [0, 0, 1]).clone(), hU = x.dir('head', [0, 1, 0]).clone(), hR = x.dir('head', [-1, 0, 0]).clone(), f1 = hF.clone().setY(0).normalize(), r1 = V(-f1.z, 0, f1.x), off = offOf(m, f1, r1), earP = x.point('earR').clone(), seat = earP.clone().addScaledVector(hR, EAR[0]).addScaledVector(hU, EAR[1]).addScaledVector(hF, EAR[2]);
    const knee = x.point('shinR').clone().add(V(0, 0.075, 0)), pf = at(t, b3 + 0.12, b4 - 0.06, 'io'), SP = 0.0364, G = Hr.clone().lerp(off(0.050, 0.070, -0.026), kB), sip = win(t, suck - 0.15, suck + 0.15, 0.12, 0.12), tuckK = at(t, tuck0, ear, 'io');
    G.lerp(off(0.085, 0.120, -0.050), at(t, b4 + 0.05, b4 + 0.18, 'io')).lerp(off(0.13, 0.225, 0.035), at(t, suck + 0.05, show1 + 0.04, 'io')).lerp(earP.clone().addScaledVector(r1, 0.11).addScaledVector(f1, 0.07).add(V(0, 0.03, 0)), at(t, tuck0, tuck0 + 0.2, 'io')).lerp(seat, at(t, tuck0 + 0.16, ear, 'io')).lerp(knee, at(t, ear + 0.04, ear + 0.66, 'io')); { const q = sin(PI * at(t, ear + 0.04, ear + 0.66, 'io')); G.addScaledVector(rt0, 0.17 * q).addScaledVector(fw0, 0.13 * q); } // 收手绕着肩头外侧走，不从肩甲里穿
    const cradle = { space: 'world', p: G.clone().add(V(0, -0.056, 0)).addScaledVector(r1, 0.018), grip: true, pole: [1, -0.9, 0.1], fingers: [0.55, 0.30, 0.62], palm: [-0.20, 0.95, -0.25], hand: [30, 18, 26, 18, 52, 16, 50, 8] };
    let N = null; x.arm('R', cradle, 1); x.arm('L', { p: [0.24, -0.66, 0.26], pole: [1, 0, -0.4], hand: 'relax' });
    if (pf > 0) { const wc = x.point('handR').clone(), op = at(t, ear, ear + 0.18, 'io'), nip = (g) => nieLian(x, g, { fingers: camR.clone().multiplyScalar(0.28 + 0.35 * sip).addScaledVector(o, -0.12).add(V(0, 0.92, 0)).toArray(), palm: o.clone().addScaledVector(camR, 0.25).toArray(), open: op }); N = nip(G);
      if (sip > 0) { const lip = off(0.014, 0.026, -0.008), g1 = lip.sub(N.thumb).add(G); G.lerp(g1, sip); N = nip(G); } // 拇指尖碰一下嘴角，把汁嘬掉；核在外侧，嘴露着
      if (pf < 1) { x.arm('R', { pole: cradle.pole, fingers: cradle.fingers, palm: cradle.palm, hand: cradle.hand }, 1 - pf); x.pin.armR = { p: wc.lerp(N.w, pf), k: 1 }; x.dirty = true; x.u('uPress', pf); } }
    // 桃：前两口之间转过来，桃沟、桃尖和那个弧形的缺口一起朝镜头；咬的时候缺口朝着嘴，也侧着给镜头看（与视线差五十度上下），牙印的厚度才看得见
    const bite = kf(t, [[b1 - 0.02, 0], [b1 + 0.09, 1, 'lin'], [b2 - 0.02, 1], [b2 + 0.10, 2, 'lin'], [b3 - 0.02, 2], [b3 + 0.11, 3, 'lin'], [b4 - 0.02, 3], [b4 + 0.13, 4, 'lin']]);
    const toM = m.clone().sub(G).normalize(), turn = max(1 - at(t, b1 - 0.24, b1 - 0.06), win(t, b1 + 0.13, b2 - 0.05, 0.16, 0.16)), zD = toM.clone().multiplyScalar(lerp(0.8, 1.25, kB)).addScaledVector(o, 0.72).add(V(0, 0.12, 0)).normalize().lerp(o.clone().multiplyScalar(0.75).addScaledVector(camR, 0.48).add(V(0, 0.20, 0)).normalize(), turn).normalize(), rotY = turnTo(zD, camR.clone().multiplyScalar(lerp(-0.72, -0.40, turn)).add(V(0, lerp(-0.62, -0.92, turn), 0)));
    if (bite < 3.99) { const y = c.fx('yaotao', { p: G, s: 0.070, rot: rotY, tint: 'home', bite, k: 1.12, halo: 0.6, juice: 1 }); const lip = y.lip(); [b1, b2, b3, b4].forEach((b, i) => { if (t > b - 0.02 && t < b + 0.7) c.fx('emitter', { key: 'zhi' + i, pos: lip, dir: [o.x + 0.2, 0.5, o.z], at: b, burst: true, n: 18, speed: [0.25, 0.8], cone: 55, life: [0.25, 0.55], grav: 3.2, sprite: 'drop', size: [0.0025, 0.0055], stretch: 0.02, colors: [ORANGE_LIT, ORANGE], int: 1.5 }); }); }
    // 核：第三口露出来，就一直是它。沟底还剩一点余光，对着镜头停住时给一盏侧前的小灯把沟纹打出来；别上耳朵，露半颗在外头
    const PIT = G.clone(); if (t > b3 + 0.05) {
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotY)).multiply(new THREE.Quaternion(1, 0, 0, 0)), basis = (X, up) => { X.normalize(); const Y = up.clone().addScaledVector(X, -up.dot(X)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, V().crossVectors(X, Y))); };
      if (N) q.slerp(basis(N.index.clone().sub(N.thumb), camR.clone().multiplyScalar(-0.45).add(V(0, 1, 0))), at(t, b4 + 0.10, b4 + 0.34, 'io'));
      q.slerp(basis(hR.clone().multiplyScalar(0.5).add(hF), hU.clone().multiplyScalar(0.8).addScaledVector(hR, 0.55)), at(t, tuck0 + 0.1, ear, 'io')); if (t >= ear) PIT.copy(seat);
      const e = new THREE.Euler().setFromQuaternion(q); c.fx('taohezi', { p: PIT, s: SP * 1.012, rot: [e.x, e.y, e.z], glow: lerp(0.5, 1.5, at(t, b3 + 0.1, b4 + 0.3)) + 2.6 * tuckK, wet: lerp(1, 0.35, at(t, show0, show1)) });
      c.light(2, PIT.clone().addScaledVector(o, 0.24).addScaledVector(camR, -0.20).add(V(0, 0.16, 0)), 0xfff0dc, lerp(0.30, 0.34, tuckK) * at(t, b4, b4 + 0.2), 0.9); }
    // —— 太白：远远的一团云上，跟帽子过不去
    c.cam(C, l, 16); c.hand(0.003); c.clip(0.1, 4000);
    const TB = V(P.x - 6.45, P.y - 1.15, P.z - 8.7), b = taibai(c).at(TB).face(50).pose('stand').floor(TB.y); idle(b, t, 0.8, 3); b.hat(0.55 - 0.4 * at(t, 1.0, 1.7) + 0.55 * hit(t, 2.0, 3) + 0.3 * hit(t, 4.6, 2)).fixHat(max(win(t, 0.3, 1.9, 0.3), win(t, 2.4, 4.4, 0.4), win(t, 4.9, 7, 0.4))); c.vol('puff', { e0: [TB.x, TB.y - 0.5, TB.z, 0.85], e1: [TB.x + 0.9, TB.y - 0.45, TB.z + 0.2, 0.55], e2: [TB.x - 0.9, TB.y - 0.5, TB.z, 0.6], lit: [0.7, 0.78, 1], ambT: [0.16, 0.2, 0.32], ambB: [0.05, 0.06, 0.1] });
    // —— 光：橘红从下往上照脸、照手指，冷光在身后勾边。吃完了，脸就暗回去
    const lit = lerp(1, 0.5, at(t, b2, b2 + 0.1)) + 0.25 * doubt, gone = at(t, b4, gulp + 0.4); c.light(0, G.clone().addScaledVector(toM, 0.05).addScaledVector(fw, 0.06).add(V(0, 0.05, 0)), ORANGE_LIT, lerp(0.17, 0.10, kB) * lit * (1 - gone), 2.2); c.light(1, F.clone().addScaledVector(fw, 0.9).addScaledVector(rt, -0.7).add(V(0, 0.35, 0)), 0xfff0e0, 0.8, 3);
    c.light(3, G.clone().addScaledVector(o, 0.155).addScaledVector(camR, 0.03).add(V(0, -0.02, 0)), ORANGE_LIT, 0.13 * (1 - gone), 0.5); // 贴着桃的一盏小的：指头里侧和掌心是被它透亮的
    c.key({ dir: [-0.8, 0.5, -0.45], int: 2 }); c.rim({ col: 0xbcd0ff, int: 1.5, dir: [-0.6, 0.5, -0.8] }); c.fill({ int: 0.4 }); c.shadow([P.x, P.y + 0.8, P.z], 1.6); c.focus(k3 > 0.5 && t < ear ? PIT : x.point('eyeR'), 0.55); c.post({ con: 1.14, vig: 0.48, mblur: 0.3 });
  },

  // ———————————————————————————————————————————————————————————————— 4-5　瑶池（8.5 秒）
  // 秒　　　　　谁在做什么　　　　　　　　　　　　　　　　　　　　　　　　　　　观众看哪里
  // 0–4.3　　　 几十双筷子同起同落，夹起空气，送进嘴，认真地嚼。镜头匀速直推　　长桌尽头的圆光
  // 0–4.0　　　 满桌只有太白一个人在赶路：扶着帽子，贴着席后碎步往前赶　　　　　太白
  // 话1　　　　 “陛下，桃都没了。”人还没到，话先到
  // 话2　　　　 “朕让他吃的。”玉帝一动不动，珠帘只轻轻一荡　　　　　　　　　　玉帝
  // 话3起 +0.12 “您那颗”一出口，几十双筷子停在半空。只剩镜头还在走　　　　　　筷子，然后太白
  // 话3完–话4　 一秒半，什么都不动，镜头走到珠帘前站住　　　　　　　　　　　　珠帘
  // 话4　　　　 “发兵。”珠子这才轻轻一碰　　　　　　　　　　　　　　　　　　　珠帘后头
  '4-5': (t, u, c) => {
    const l1 = c.line(0), l3 = c.line(2), last = c.line(3).at, f = l3.at + 0.12, te = min(t, f), near = t < 1.6, eat = (te / f) * 1.41;
    const REAL = [[3, 'jin']], PH = [[0, 0.03], [0.12, 0.2], [0.24, 0.27], [0.52, 0.44], [0.64, 0.56], [0.86, 0.8], [1, 1.03]];
    const s = c.set('yaochi', { eat, hide: near ? REAL.map((q) => q[0]) : [], chew: 1 - at(t, f - 0.1, f) }), A = s.anchors, a = s.cams['4-5'].a, b = s.cams['4-5'].c;
    // —— 镜头：一条直线匀速走到底，筷子停了它也不停；最后三秒抬到珠帘的高度
    const k = at(t, 0, last - 0.1, 'lin'), z = lerp(a.p[2], b.p[2], k), e = at(t, last - 2.4, last - 0.1), e2 = at(t, last - 3.6, last - 0.1);
    c.cam([0, lerp(a.p[1], b.p[1], e), z], [0, lerp(lerp(a.l[1], 1.8, k), b.l[1], e), max(z - 12, b.l[2])], lerp(a.fov, b.fov, e2)); c.clip(0.05, 900);
    if (near) REAL.forEach(([i, robe], n) => { const q = A.seats[i], p = ((eat % 1) + 1) % 1; c.actor('xianguan', n).at(q.p[0] + q.side * 0.08, 0, q.p[2]).face(q.yaw).robe(robe).tint(0x10161a, 0.58).sit().eatAir(kf(p, PH.map(([m, v]) => [m, v, 'lin']))); });
    // —— 玉帝
    const y = c.actor('yudi').at(...A.yudi).sit().mood('端坐').curtain({ sway: 0.35 * (1 - at(t, f - 0.4, f + 0.3)) + 0.30 * at(t, last + 0.05, last + 0.2) * (1 - at(t, last + 0.5, c.dur)) }); c.say(y, '玉帝');
    // —— 太白：还踩着上一镜那团云，贴着席后往前赶。满桌慢得像水里的花，只有他是急的
    const arr1 = l3.at - 0.2, zB = A.taibai[2], zc = (q) => lerp(a.p[2], b.p[2], clamp(q / (last - 0.1))) - 4.9, tl = l1.end - 0.15, zt = t < tl ? zc(t) : lerp(zc(tl) + (zc(tl + 0.01) - zc(tl)) * 100 * (min(t, arr1) - tl), zB, at(t, tl, arr1, 'io')), go = clamp((zt - zc(0)) / (zB - zc(0))), here = at(t, arr1 - 0.55, arr1 + 0.05), xT = lerp(-2.62, A.taibai[0], smooth((go - 0.8) / 0.2)), yT = 0.66 * (1 - at(t, arr1 - 0.45, arr1 + 0.05)) + 0.02 * sin(t * 5) * (1 - here);
    const w = taibai(c, '4-4').at(xT, yT, zt).face(lerp(166, 150, here)).pose('stand').floor(yT); w.lean([15 * (1 - here), 0, 0]).back(0.9 * (1 - here)).fixHat(0.95 * (1 - at(t, arr1 - 0.9, arr1 - 0.4))).hat(0.22 * (1 - here)).report(0.55 * here); idle(w, t, 0.5 * (1 - at(t, f, f + 0.2)), 2);
    if (here < 0.98) c.vol('puff', { e0: [xT, yT - 0.20, zt, 0.50], e1: [xT + 0.15, yT - 0.18, zt + 0.7, 0.36], e2: [xT - 0.1, yT - 0.16, zt + 1.25, 0.24], dens: 1.6 * (1 - here), lit: [1.5, 1.46, 1.34], ambT: [1.0, 1.04, 1.06], ambB: [0.72, 0.77, 0.80] });
    w.gaze(y, 0.6 * here).gaze([0.2, 0.7, zt - 0.4], win(t, l1.at - 0.3, l1.end + 0.3, 0.3), { head: 0.9, chest: 0.4 }).mood('心虚').head({ pitch: 9 * at(t, l3.end + 0.05, l3.end + 0.35), yaw: 0 }); c.say(w, '太白金星');
    // —— 光：主光与圆光都在正背后；只在落幅时给珠帘补一盏暖白的小灯
    c.shadow([0, 1, z - 4], 7); c.focus(max(1.4, lerp(3.2, z - A.beads[2], min(1, e2 * 4))), lerp(0.09, 0.4, e), 0.7);
    c.light(0, [0.7, A.beads[1] + 0.5, A.beads[2] + 1.6], 0xfff2dc, 2.2 * e, 7); c.fog({ dens: lerp(0.0165, 0.007, e) }); c.post({ con: lerp(1.2, 1.32, e), bloom: lerp(0.42, 0.3, e) });
    c.fx('motes', { pos: [0, 1.7, z - 4], area: [6, 2.4, 8], n: 160, int: 0.6 });
  },
};
