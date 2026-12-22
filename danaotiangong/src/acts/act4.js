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
import { pitGeo } from '../sets/kit/yinhe.js';
import { peachGeo } from '../sets/kit/nature/flora.js';
import { wk, taibai, cv, mixCam, idle, blink, nieA, FACE_PARTS, bareHands, BEAT, biteAt, ORANGE, ORANGE_LIT, V, at, clamp, lerp, smooth, win } from './common.js';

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
/** 桃核：一段一段的抛物线，撞上东西就换下一段。list [{ p, v, t0, t1 }]；hold 是捏在手里的那颗 */
defineFx('a4_he', () => {
  const N = 24, m = mat({ color: 0x8a5a34, roughness: 0.45, rim: 1.8, sss: 0x5a2410 }), q = mesh(pitGeo(18, 14), m, { count: N, receive: false }), M = new THREE.Matrix4(), O = new THREE.Quaternion(), E = new THREE.Euler(), P = V(), S = V(); q.frustumCulled = false;
  return { root: q, set({ list = [], t = 0, s = 0.05, g = 5 }) { q.count = max(1, min(N, list.length)); if (!list.length) { M.makeScale(1e-5, 1e-5, 1e-5); q.setMatrixAt(0, M); }
    list.slice(0, N).forEach((o, i) => { const e = t - o.t0, on = e >= 0 && t < (o.t1 ?? 99), v = o.v || [0, 0, 0], a = arr(o.p); P.set(a[0] + v[0] * e, a[1] + v[1] * e - 0.5 * (o.v ? g : 0) * e * e, a[2] + v[2] * e); O.setFromEuler(o.rot ? E.set(...o.rot) : E.set(e * 11 + i, e * 8, i)); M.compose(P, O, S.setScalar(on ? (o.s || s) : 1e-5)); q.setMatrixAt(i, M); }); q.instanceMatrix.needsUpdate = true; } };
});
/** 4-4 手里那颗，咬得动的：bites [[x,y,z,r]…] 桃的本地坐标（半径 1），咬过的地方露出发亮的果肉。{ p, s, rot, k, bites } */
defineFx('a4_yao', () => {
  const B = [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 0, 0)), m = fx({ add: false, transparent: false, depthWrite: true, side: THREE.DoubleSide, bake: true, fog: 0, uniforms: { uB: { value: B } }, decl: 'uniform vec4 uB[4];',
    fs: `vec3 q=vPos; float cut=9.; for(int i=0;i<4;i++){ vec3 e=q-uB[i].xyz; float w=.05*sin(atan(e.y,e.x)*9.+float(i)*2.)+.04*(vnoise(q*7.)-.5); cut=min(cut,length(e)-uB[i].w*(1.+w)); } if(cut<0.) discard;
      vec3 N=normalize(vNW); bool inside=dot(N,vView)<0.; if(inside) N=-N; float nv=clamp(dot(N,vView),0.,1.), st=vnoise(vec3(q.x*8.,q.y*1.6,q.z*8.)), v=vBake.w, seam=vBake.z;
      vec3 skin=mix(vec3(.34,.022,.004),vec3(1.,.20,.028),pow(nv,1.2))*(.72+.5*st); skin*=1.-.5*seam*smoothstep(.04,.2,v); skin+=vec3(1.,.42,.12)*pow(1.-nv,3.)*.32; vec3 vw=vView; float tt=dot(q,vw), dd=dot(q-vw*tt,q-vw*tt); skin+=vec3(1.,.40,.08)*exp(-dd*3.)*.42;
      float r=length(q), fib=vnoise(vec3(q*12.))*.5+vnoise(q*vec3(30.,9.,30.))*.5; vec3 pulp=mix(vec3(1.,.36,.07),vec3(1.,.66,.26),smoothstep(.95,.45,r))*(.62+.55*fib); pulp=mix(pulp,vec3(.55,.05,.02),smoothstep(.40,.22,r)*.75);
      col=inside?pulp*1.55:mix(vec3(1.,.72,.36)*1.2,skin*1.35,smoothstep(0.,.05,cut)); a=1.;` }), q = new THREE.Mesh(peachGeo(64, 46), m), root = new THREE.Group(); q.frustumCulled = false; root.add(q);
  return { root, set({ p, s = 0.06, rot = [0, 0, 0], k = 1, bites = [] }) { root.visible = s > 1e-3; root.position.set(...arr(p)); root.rotation.set(...rot); root.scale.setScalar(max(s, 1e-4)); m.uniforms.uK.value = k; B.forEach((b, i) => (bites[i] ? b.set(...bites[i]) : b.set(0, 9, 0, 0))); } };
});
/** 从 a 抛到 b，用 T 秒 */
const toss = (a, b, T, g = 5) => [(b.x - a.x) / T, (b.y - a.y) / T + 0.5 * g * T, (b.z - a.z) / T];

/** 悟空两指指尖的正中（他没有 thumbTip 挂点，从末两节往外推） */
const gapWk = (w, s = 'R') => { const f = (n) => { const a = w.point(n + s + '2').clone(); return a.add(a.clone().sub(w.point(n + s + '1')).multiplyScalar(0.75)); }; return f('thumb').add(f('index')).multiplyScalar(0.5); };
const TAO = { bai: 0xffe8b0, qing: 0x9fe0ff, fen: 0xffa8c0 };

export default {
  // ———————————————————————————————————————————————————————————————— 4-1　桃亮着，底下有一户人家（10.5 秒）
  // 秒　　　　　谁在做什么　　　　　　　　　　　　　　　　　　　　　　　　　　　观众看哪里
  // 0–0.8　　　一颗玉桃，满屏，在呼吸，微尘从它底下往下落　　　　　　　　　　　桃芯
  // 0.8–2.0　　镜头顺着它的光往下滑，眼睛先到：光的尽头有一点屋顶　　　　　　　光锥收拢处
  // 2.0–3.1　　小村。停足一秒：2.15 一扇窗推开，2.45 小人影探出头往上看　　　　那扇窗
  // 3.1–3.95　 往上往后退，从枝底下升上来，两个近景剪影　　　　　　　　　　　两个人
  // 话1　　　　悟空眼睛从这盏跳到那盏，“这么多灯。”棍子拄着，脚跟踮起来　　　悟空的眼睛
  // 话2　　　　太白顺着他的目光看，看的也是桃，温和地纠正。悟空鼻子先凑过去　太白，然后悟空
  // 话3　　　　“谁家的？”问得随便：眼睛没离开桃，手指已经在够了　　　　　　悟空的手
  // 话4　　　　太白袖子一拂。悟空听到前半句就咧嘴了　　　　　　　　　　　　　太白，然后整棵银河
  // 话4过半–完　一口气拉开，每秒放大倍数相同，人小如芥子，光锥像月光下的雨　　全景
  '4-1': (t, u, c) => {
    const [l1, l2, l3, l4] = [0, 1, 2, 3].map((i) => c.line(i)), T = { slide: 0.8, vil: 2.05, up: 3.02, duo: l1.at - 0.02, out: min(l4.at + l4.dur * 0.52, c.dur - 1.75), end: c.dur - 0.12 };
    const kUp = at(t, T.up, T.duo, 'io'), kOut = at(t, T.out, T.end, 'io'), s = c.set('pantao', { far: lerp(0.42, 0.8, at(t, T.up, T.duo)) + 0.25 * kOut, cone: 1 + 0.9 * kOut, mist: 1 - 0.35 * kOut }), K = s.cams['4-1'], A = s.anchors, H = A.hero, W = A.heroWorld, S = A.platform;
    // —— 镜头：桃 → 顺光滑下 → 窗 → 升到两人 → 拉开
    const p0 = add(H, 0.44 - 0.05 * at(t, -0.5, T.slide, 'lin'), 0.40, 1.16), l0 = add(H, -0.03, -0.14, 0), pV = add(W, 1.42, 0.74, 1.50), lV = add(W, 0.10, 0.20, 0.38), pD = add(S, 1.05, 1.62, 3.45), lD = add(S, 0.42, 1.22, 0), pO = V(...K.d.p), lO = V(...K.d.l);
    let P, L, F;
    if (t < T.up) { const k = at(t, T.slide, T.vil, 'io'), kl = at(t, T.slide - 0.08, T.vil - 0.12, 'io'), d = 0.06 * at(t, T.vil, T.up, 'lin'); P = bez(p0, add(H, 1.5, -4.5, 3.4), pV, k).add(V(-d, -d * 0.4, -d)); L = bez(l0, add(H, 0.1, -9.2, 0.2), lV, kl); F = lerp(32, 25, k); }
    else if (t < T.out) { const d = at(t, T.duo, T.out, 'lin'); P = bez(add(pV, -0.06, -0.024, -0.06), add(W, 3.4, 8.5, 6.4), pD, kUp).add(V(0.10 * d, 0.02 * d, 0.10 * d)); L = bez(lV, add(W, 1.6, 6.5, -1.5), lD, at(t, T.up, T.duo, 'io')); F = lerp(25, 30, kUp); }
    else { const R = 13.5, w = (exp(kOut * log(R)) - 1) / (R - 1), p1 = add(pD, 0.1, 0.02, 0.1); P = p1.lerp(pO, w); L = lD.clone().lerp(lO, w * (0.4 + 0.6 * kOut)); F = lerp(30, K.d.fov, kOut); }
    c.cam(P, L, F); c.hand(0.008 * (1 - kOut)); c.clip(0.08, 4000);

    // —— 小村的窗
    if (t < T.duo) { const o = over(t, T.vil + 0.10, 0.34, 0.16); c.fx('a4_chuang', { p: add(W, -0.099, 0.185, 0.505), n: [0.92, 0, 0.39], w: 0.108, h: 0.079, open: o });
      // 窗里的孩子：从窗沿底下冒出来，扒着窗沿，仰头。人只有一拃高，眼睛睁多大都读不出，靠的是头往上一抬
      const who = at(t, T.vil + 0.36, T.vil + 0.66, 'out'), look = at(t, T.vil + 0.7, T.vil + 0.95), yw = Math.atan2(0.92, 0.39), wp = (x, y, z) => V(x, y, z).applyAxisAngle(V(0, 1, 0), yw).add(add(W, -0.099, 0.185, 0.505)); if (who > 0) { const k = c.actor('haizi').scale(0.12).at(wp(0.006, lerp(-0.170, -0.116, who), 0.014)).turn(yw * 57.3).pose('haiChuang').mood('好奇').gaze(wp(0.1, 0.05, 1)).gaze(wp(0.3, 1.4, 0.9), look).head({ pitch: -10 * look }); k.sill(wp(0.028, -0.038, 0.032), wp(-0.018, -0.038, 0.032)); c.light(3, wp(0.10, 0.16, 0.24), 0xfff0cf, 0.16 * who, 0.8); } }
    if (t < T.vil + 0.4) c.fx('motes', { pos: [H.x, H.y - 5, H.z], area: [1.5, 11, 1.5], n: 260, int: 1.1 * at(t, 0.3, 0.8) * (1 - at(t, T.vil - 0.2, T.vil + 0.3)) }); // 光里往下落的微尘：下滑那一秒靠它看得出速度
    // —— 他们头顶、身后再挂几盏，灯和灯底下的人家同在一幅里
    const near = add(S, 1.52, 1.66, 0.64), poke = l3.at + 0.12, rock = (i, q) => { if (i === 0 && t > poke) { const e = exp(-(t - poke) * 1.1) * sin((t - poke) * 5.2); q.x += 0.05 * e; q.y += 0.012 * e * e; } }; c.fx('a4_deng', { key: '41', move: rock, items: [{ p: near, s: 0.115, tint: 'bai', len: 11, w: 1.15, kind: 'cun', seed: 2, k: 1.9 }, { p: add(S, 3.9, 3.0, -8.5), s: 0.19, tint: 'qing', len: 5.6, w: 1.0, kind: 'tian', seed: 1 }, { p: add(S, -4.6, 3.6, -11), s: 0.2, tint: 'fen', len: 6.4, w: 1.15, kind: 'cun', seed: 3 }, { p: add(S, 8.6, 4.6, -14), s: 0.24, tint: 'bai', len: 8.4, w: 1.45, kind: 'an', seed: 1 }, { p: add(S, -0.9, 4.4, -13), s: 0.22, tint: 'bai', len: 7.6, w: 1.3, kind: 'cun', seed: 2 }] });

    // —— 戏
    const x = wk(c).at(A.wukong).face(34).pose('lean_staff').pose({ armR: { p: [0.56, 0.0, 0.46], pole: [0.9, -1, 0], hand: 'grip' }, aim: [-0.05, 1, -0.06], plant: 1 }).hold('staff', 'R', {}).floor(A.wukong.y), b = taibai(c).at(A.taibai).face(38).pose('stand').floor(A.taibai.y);
    idle(x, t); idle(b, t, 0.7, 5); b.back(0.9);
    const far1 = add(S, 6, 5.2, 6), far2 = add(S, 9, 3.6, 2), up = add(S, 2.6, 5.5, 4);
    x.gaze(up).gaze(far1, at(t, l1.at - 0.1, l1.at + 0.2)).gaze(far2, at(t, l1.at + 0.55, l1.at + 0.85)).gaze(b, 0.85 * win(t, l2.at + 0.45, l3.at - 0.12, 0.22), { head: 0.65 }).gaze(near, at(t, l3.at - 0.25, l3.at + 0.02));
    x.mood('馋', 0.8).mood('愣', win(t, T.duo - 0.8, l1.end, 0.3)).mood('坏笑', at(t, l4.at + 0.6, l4.at + 1.1));
    const reach = over(t, l3.at - 0.12, 0.42, 0.06); x.arm('L', { space: 'world', p: near.clone().add(V(-0.10, -0.17, 0.03)), pole: [1, -0.7, 0], fingers: [0.2, 0.9, 0.3], palm: [-0.7, 0.1, 0.6], hand: 'claw' }, reach); x.hips([0.02, 0.05 * reach, 0.05 * reach], reach);
    b.gaze(up).gaze(x, at(t, l2.at - 0.3, l2.at) * (1 - at(t, l3.at, l3.at + 0.3)) * 0.9, { head: 0.7 }).gaze(near, at(t, l3.at + 0.25, l3.at + 0.6)).mood('体面');
    const sw = win(t, l4.at - 0.05, l4.at + 1.3, 0.35); b.arm('R', { p: [0.42, -0.18, 0.62], pole: [1, -0.6, 0], fingers: [0.5, 0.25, 0.8], palm: [0.1, 1, 0.1], hand: 'palm' }, sw);
    c.say(x, '悟空'); c.say(b, '太白金星');

    // —— 光：身后的银河勾边，近处那盏桃照脸
    const duo = kUp * (1 - kOut); c.light(0, near.clone().add(V(0.05, -0.06, 0.30)), 0xffeec8, 1.9 * duo, 4.5); c.light(1, add(S, 0.9, 1.75, 1.7), 0xffe9c8, 1.5 * duo, 5); c.key({ int: lerp(1.45, 1.9, duo) });
    if (t < T.up + 0.3) { c.focus(lerp(1.16, 2.45, at(t, T.slide + 0.3, T.vil)), kf(t, [[0, 0.7], [T.slide + 0.2, 0.22], [T.vil, 0.3]])); c.shadow(W, 4); } else { c.focus(x.point('head'), 0.5 * (1 - kOut)); c.shadow(S, 4 + 6 * kOut); }
    c.rim({ int: 1.5 }); c.post({ vig: 0.4, exposure: lerp(1.06, 1.0, kOut), con: lerp(1.06, 1.16, kOut), mblur: 0.4 });
  },

  // ———————————————————————————————————————————————————————————————— 4-2　一口气的杂技（7 秒；开吃的节奏从 dur−3.81 秒起）
  // 秒（按现在的 7 秒）　谁在做什么　　　　　　　　　　　　　　　　　　　　　　观众看哪里
  // 0–0.30　　　半空里接上一镜，落在最高枝上，脚下一沉　　　　　　　　　　　　悟空
  // 话起–0.74　 直奔最亮的那颗，不看别的：手伸过去，一拽，枝子一弹，底下那道光断了　那颗桃
  // 0.8–1.35　　捧在脸前“这颗最亮”，满脸白金光；塞进怀里　　　　　　　　　　　他的脸
  // 1.45 1.66　 拍两下，胸口透光。“给小的当灯。”转身就走，两步　　　　　　　　胸口
  // 2.3–3.0　　 慢下来，停。眼睛先回去，头再回去。咽口水。全剧的岔路口　　　　他的眼睛
  // 2.95–3.19　 眼睛还在看满树的桃，手自己伸出去，摘了一颗（2-3 那只不看东西就伸出去的手）　那只手
  // T0 起　　　 咔嚓，噗，叮……三跳八拍，腮帮子换三种光；核弹在太白帽子、枝、云上　腮帮子
  // 同时　　　　右后方那一整枝，光锥一道道断　　　　　　　　　　　　　　　　　（没人看见）
  '4-2': (t, u, c) => {
    const l = c.line(0), T0 = c.dur - 8 * BEAT, B = (b) => T0 + b * BEAT, turn = min(l.end - 0.75, T0 - 1.35), stop = min(l.end - 0.1, T0 - 0.78), swal = T0 - 0.42;
    const s = c.set('pantao', { mist: 0.35, far: 0.75, wide: 0.7, eaten: at(t, T0 - 0.2, c.dur + 0.15, 'lin'), gone: [at(t, 0.72, 0.76), at(t, B(4) - 0.2, B(4) - 0.17), 0, 0, 0, 0, 0, 0] }), A = s.anchors, up = s.tree.up1;
    // —— 落脚点：最高枝从左往右越来越细
    const F0 = up.at(0.625), Fa = up.at(0.665), F1 = up.at(0.80), F2 = up.at(0.925), F3 = A.onHome(22.3), Fx = A.onHome(28), G0 = V(5.2, 3.2, 0.6);
    const J = [[-0.42, 0.30, G0, F0, 1.6], [B(1.35), B(2.2), Fa, F1, 0.75], [B(3.15), B(4.0), F1, F2, 0.8], [B(5.15), B(6.55), F2, F3, 1.0], [B(7.45), B(8.6), F3, Fx, 1.5]];
    const pos = (q) => { let p = null; for (const [a, b, X, Y, h] of J) if (q >= a) { const k = clamp((q - a) / (b - a)); p = X.clone().lerp(Y, k); p.y += 4 * h * k * (1 - k); if (k >= 1) p = Y.clone(); } p = p || G0.clone(); const w = at(q, turn, stop, 'io'); if (q < J[1][0] && q > 0.3) p = F0.clone().lerp(Fa, w); return p; };
    const P = pos(t); let j = -1; J.forEach((x, i) => { if (t >= x[0]) j = i; }); const fly = j >= 0 ? clamp((t - J[j][0]) / (J[j][1] - J[j][0])) : 0, air = win(fly, 0, 1, 0.3, 0.3), landT = j >= 0 ? J[j][1] : -9, sink = t > landT ? hit(t, landT, 6) * smooth((t - landT) / 0.05) : 0;
    // —— 要摘的桃：0 是最亮那颗（布景自己的），1、2、3、4 是顺手的
    const TN = ['bai', 'qing', 'fen', 'bai', 'qing'], tk = [0.74, B(-0.18), B(1.78), B(3.55), B(3.82)], Pk = [A.best, add(Fa, 0.58, 1.14, 0.40), add(V(...arr(pos(tk[2]))), 0.42, 1.22, 0.5), add(V(...arr(pos(tk[3]))), 0.45, 1.25, 0.45), A.hops[1].peach], bite = [0, B(0), B(2), B(4), B(4.5)];
    c.fx('a4_deng', { key: '42', items: [...[1, 2, 3].map((i) => ({ p: Pk[i], s: 0.115, tint: TN[i], len: [0, 1.75, 1.95, 1.95][i], w: [0, 0.4, 0.44, 0.44][i], kind: ['', 'cun', 'an', 'cun'][i], seed: i })), { p: add(Fa, -2.0, 1.35, 1.0), s: 0.12, tint: 'bai', len: 4.6, w: 0.85, kind: 'cun', seed: 2 }, { p: add(Fa, -2.7, 1.8, 0.1), s: 0.13, tint: 'fen', len: 5.2, w: 0.9, kind: 'dao', seed: 1 }, { p: add(Fa, -1.5, 2.0, -1.2), s: 0.13, tint: 'qing', len: 4.6, w: 0.8, kind: 'tian', seed: 1 }, { p: add(F1, 1.7, 1.7, -1.4), s: 0.12, tint: 'qing', len: 5, w: 0.85, kind: 'cun', seed: 3 }], each: (i) => (i < 3 ? 1 - at(t, tk[i + 1] - 0.02, tk[i + 1] + 0.02) : 1) });

    // —— 身体
    const x = wk(c).at(P), yF = 8, yW = 66, yaw = kf(t, [[0, 34], [0.35, yF], [turn - 0.05, yF], [stop, yW, 'io'], [T0, yW], [B(0.8), 26, 'io'], [B(1.3), 52], [B(2.2), 30], [B(3), 34], [B(3.5), 54], [B(4.5), 18], [B(5.2), 40], [B(6.6), 14], [B(7.3), 62]]); x.face(yaw).pose('stand').floor(P.y);
    const step = (t > turn && t < stop + 0.05) ? F0.distanceTo(Fa) * at(t, turn, stop) : 0; if (t > turn - 0.05 && t < stop + 0.2) x.walk(step, { stride: 1.25, bounce: 0.03 }, win(t, turn - 0.02, stop + 0.18, 0.12, 0.2));
    if (j >= 0) x.pose(['leap', 'leap', 'leap~', 'tuck', 'leap'][j], air).pose('crouchJump', j > 0 ? win(t, J[j][0] - 0.16, J[j][0] + 0.02, 0.12, 0.04) : 0);
    for (let i = 1; i < 5; i++) x.pose('crouchJump', 0.9 * win(t, J[i][0] - 0.2, J[i][0] + 0.03, 0.15, 0.05)); x.pose('squat', 0.75 * sink);
    // 开吃以后身子一直松着：膝盖半弯，跟着拍子颠；两手架开，随时要够下一颗
    const jig = at(t, B(0.3), B(0.9)), bt = ((t - T0) / BEAT) % 1; x.pose('squat', 0.30 * jig * (1 - air)).hips([0.03 * sin(PI * (t - T0) / BEAT), -0.035 * (1 - bt) * (1 - bt), 0], jig * (1 - air)); for (const [k, q] of [['L', 0], ['R', 1.3]]) x.arm(k, { p: [0.40, -0.40 + 0.05 * sin(PI * (t - T0) / BEAT + q), 0.30], pole: [1, -0.2, -0.5], hand: 'relax' }, 0.85 * jig * (1 - 0.6 * air));
    if (j === 3) x.flip([360 * at(fly, 0.12, 0.86, 'io'), 0, 0]);
    idle(x, t, 0.8);
    // 停：前脚已经迈出去，身子却往回坐
    const halt = over(t, stop - 0.1, 0.4, 0.2) * (1 - at(t, B(1), B(1.3))); x.hips([0, -0.02, -0.09], halt * 0.8).spine([2, -16, 0], halt * 0.7);

    // —— 手和嘴
    const reach0 = win(t, 0.34, 1.28, 0.32, 0.2), pull = at(t, 0.74, 0.98), tuck = at(t, 1.12, 1.36), hold = Pk[0].clone().lerp(x.point('mouth').add(V(0.10, -0.06, 0.24)), pull).lerp(x.point('chestP').add(V(0, 0.02, 0.02)), tuck);
    if (t < 1.6) { x.arm('L', { space: 'world', p: hold.clone().add(V(0.03, -0.07, 0)), grip: true, pole: [1, -0.6, 0], hand: 'claw' }, reach0); }
    const pat = win(t, 1.36, 1.86, 0.1, 0.16) , pt = 0.5 + 0.5 * cos(clamp((t - 1.40) / 0.21, 0, 2) * 2 * PI); x.arm('R', { p: [-0.10, -0.42, 0.30 + 0.12 * pt], pole: [1, -0.3, -0.1], fingers: [-0.9, 0.25, 0.2], palm: [-0.1, 0, -1], hand: 'flat' }, pat);
    const eats = [[1, 'L', T0 - 0.36, tk[1], bite[1]], [2, 'L', tk[2] - 0.26, tk[2], bite[2]], [3, 'L', tk[3] - 0.26, tk[3], bite[3]], [4, 'R', tk[4] - 0.24, tk[4], bite[4]]];
    let cheek = 0, tint = 'bai', got = null;
    for (const [i, side, a, g, b] of eats) {
      const k = win(t, a, b + 0.24, 0.24, 0.2), toM = at(t, g + 0.02, b, 'io'), m = x.point('mouth').add(V(i === 4 ? -0.02 : 0.085, -0.055, 0.03)), q = Pk[i].clone().lerp(m, toM); if (k > 0) x.arm(side, { space: 'world', p: q, grip: true, pole: [1, -0.5, 0], hand: 'claw' }, k);
      if (t >= g && t < b + 0.06) { const z = x.point('palm' + side); c.fx('tao', { key: 'e' + i, p: z.lerp(m, 0.5 * toM), s: lerp(0.115, 0.058, toM) * (1 - 0.9 * at(t, b, b + 0.06)), tint: TN[i], k: 1.25 }); got = TN[i]; }
      const nx = i < 4 ? bite[i + 1] : 99, sp = [0, B(1), B(3), B(5), B(5)][i]; if (t >= b) { cheek = at(t, b, b + 0.05, 'out') * (i < 3 ? 1 - 0.75 * at(t, sp + 0.05, sp + 0.3) : 1 - at(t, B(6.3), B(6.8))); tint = TN[i]; } void nx;
    }
    if (t > 0.70 && t < 1.40) c.fx('tao', { key: 'big', p: t < 0.74 ? Pk[0] : hold, s: lerp(0.17, 0.09, at(t, 0.8, 1.3)), tint: 'bai', k: 1.4 * (1 - at(t, 1.30, 1.40)) });
    x.u('uChest', 1.1 * at(t, 1.22, 1.42) * (1 + 0.5 * hit(t, 1.50, 7) + 0.5 * hit(t, 1.71, 7))); x.u('uCheek', 1.5 * cheek).u('uCheekC', TAO[tint]);

    // —— 眼神与脸
    const tree = add(Fa, -2.0, 1.5, 1.0), ahead = add(P, 6, 0.6, 1.6); x.gaze(Pk[0], 1 - at(t, 1.02, 1.25)).gaze(hold, win(t, 0.80, 1.45, 0.15)).gaze(ahead, at(t, turn - 0.05, turn + 0.2) * (1 - at(t, stop - 0.05, stop + 0.1))).gaze(tree, at(t, stop + 0.02, stop + 0.30) * (1 - at(t, B(0.55), B(0.9))), { head: 0.95, chest: 0.3 });
    for (const i of [2, 3, 4]) x.gaze(Pk[i], win(t, tk[i] - 0.42, bite[i], 0.15)); x.gaze(add(P, 5, 0.2, 2), at(t, B(6.2), B(6.8)));
    x.mood('得意').mood('馋', win(t, stop + 0.1, T0 + 0.1, 0.25)).mood('坏笑', at(t, B(0.6), B(1))).mood('得意', at(t, B(5.6), B(6.4)));
    const sw = win(t, swal - 0.12, swal + 0.16, 0.12, 0.14); x.head({ pitch: 9 * sin(clamp((t - swal + 0.12) / 0.28) * PI) }).expr({ pucker: 0.6, open: 0, blink: 0.12 }, sw).expr({ blink: false }, win(t, stop - 0.2, T0, 0.05)); // 咽口水：下巴一收，再抬起来
    const spit = [B(1), B(3), B(5), B(5) + 0.10, B(5) + 0.20, B(5) + 0.30], sk = max(...spit.map((a) => win(t, a - 0.07, a + 0.09, 0.05, 0.07))); x.chew(t, cheek > 0.3 ? 1 - sk : 0).expr({ pucker: 1, open: 0.12 }, sk); if (sk) x.head({ pitch: -7 * sk });
    x.ears(-14 * at(t, stop, stop + 0.2)); c.say(x, '悟空');

    // —— 太白：远远站在枝子靠根的那头
    const TB = up.at(0.565), b = taibai(c, '4-2').at(TB).face([P.x, 0, P.z + 2]).pose('stand').floor(TB.y), ding = B(1.5); idle(b, t, 0.7, 4); b.back(1 - at(t, ding + 0.15, ding + 0.45)).gaze(x, 0.9).mood('体面').hat(0.42 * over(t, ding, 0.12, 0.6)); b.fixHat(win(t, ding + 0.22, ding + 1.6, 0.3)).mood('装没看见', at(t, ding + 0.3, ding + 0.6)); if (t > ding) b.head({ pitch: 9 * hit(t, ding, 7), roll: 5 * hit(t, ding, 6) });

    // —— 桃核：每一段都踩着“叮”落下，弹开，掉进脚下的黑
    const mth = (q) => V(...arr(pos(q))).add(V(0.22, 1.22, 0.16)), hatP = b.point('crown').add(V(0, 0.06, 0)), lim = up.at(0.86), hits = [[B(1), B(1.5), hatP], [B(1.5), B(2.75), add(TB, 0.7, 0.05, 0.25)], [B(3), B(3.5), add(lim, 0, 0.02, 0.1)], [B(5), B(5.5), add(up.at(0.985), 0, 0.02, 0.05)], [B(5) + 0.10, B(6), add(A.onHome(20.4), 0, 0.1, 0.35)], [B(5) + 0.20, B(6.5), add(A.onHome(23.9), 0, 0.1, 0.5)], [B(5) + 0.30, B(7), add(A.onHome(21.6), 0, 0.1, 0.6)]];
    const pits = []; hits.forEach(([a, e, q], i) => { const from = i === 1 ? hatP : mth(a); pits.push({ p: from, v: toss(from, q, e - a), t0: a, t1: e }); if (i !== 0) pits.push({ p: q, v: [0.9 - 1.7 * hash(i), 2.0 + hash(i + 3), 1.5 + 0.8 * hash(i + 9)], t0: e, t1: e + 1.6 }); });
    c.fx('a4_he', { t, list: pits });
    hits.forEach(([, e, q], i) => { if (t > e - 0.02 && t < e + 0.35) c.fx('lidian', { key: 'd' + i, p: q, col: 0xfff0c8, px: 26, k: 1.6 * hit(t, e, 12) * at(t, e - 0.02, e) }); });

    // —— 跟拍：跟的是抹平过的位置；停的时候慢慢凑近，开吃以后一下放开
    const Q = V(); for (let i = -5; i <= 5; i++) Q.add(pos(t + i * 0.036 + 0.03)); Q.multiplyScalar(1 / 11);
    const o = kf(t, [[0, [-1.3, 0.95, 3.5]], [1.2, [-0.45, 1.22, 2.35], 'io'], [turn, [-0.40, 1.22, 2.3]], [stop + 0.1, [-0.35, 1.32, 2.2], 'io'], [T0 - 0.1, [-0.30, 1.30, 1.9], 'lin'], [B(1), [-0.9, 1.1, 3.4], 'io'], [B(1.7), [-1.0, 1.02, 4.0]], [B(3), [-0.8, 1.1, 3.6]], [B(5), [-0.9, 1.2, 3.5]], [B(6.4), [-1.2, 0.95, 3.6]], [c.dur, [-1.4, 0.9, 3.2]]]);
    const a2 = kf(t, [[0, [0.3, 0.95, 0]], [1.2, [0.22, 1.12, 0], 'io'], [stop + 0.1, [0.20, 1.18, 0], 'io'], [T0 - 0.1, [0.16, 1.2, 0]], [B(1), [-0.55, 0.88, 0], 'io'], [B(1.7), [-0.35, 0.80, 0]], [B(2.6), [0.45, 0.82, 0], 'io'], [B(5), [0.6, 0.85, 0]], [c.dur, [0.7, 0.9, 0]]]);
    c.cam(add(Q, ...o), add(Q, ...a2), kf(t, [[0, 36], [1.2, 33], [T0, 33], [B(1.2), 37], [B(2.4), 38]])); c.hand(0.018, 1.1); c.clip(0.1, 4000); c.shake(0.02 * hit(t, 0.30, 8) + 0.03 * hit(t, J[3][1], 8));
    // —— 光
    const src = t < 1.36 ? hold : got && t < T0 + 9 ? x.point('mouth').add(V(0.1, 0.05, 0.3)) : x.point('chestP'); c.light(0, add(src, 0.05, 0.06, 0.32), t < 1.36 ? 0xffeec8 : TAO[tint], t < 1.36 ? 0.55 * reach0 : 0.18 + 0.5 * cheek, 3); c.light(1, x.point('face').add(V(-0.5, 0.35, 1.1)), 0xffeed8, 1.5, 4);
    c.key({ int: 1.9 }); c.fill({ int: 0.55 }); c.rim({ int: 2 }); c.post({ mblur: 0.45, exposure: 1.02 }); c.focus(x.point('head'), 0.42); c.shadow(add(P, 0, 0.8, 0), 3);
  },

  // ———————————————————————————————————————————————————————————————— 4-3　够到了（8 秒；捏A，和 1-1 叠得上）
  // 秒　　　　　谁在做什么　　　　　　　　　　　　　　　　　　　　　　　　　　　观众看哪里
  // 0–0.45　　　画外的枝上倒着荡下来，刹住，尾巴吊着还在晃。脸被底下的橘红照亮　他的脸
  // 话1前半　　 “再吃一颗，”眼睛盯着，脖子伸过去；1.3 闭起一只眼，手举到眼前　那只闭上的眼
  // 1.6　　　　 切主观：“就回家。”三个字落在那粒橘红上。黑云半遮着　　　　　　橘红的光
  // 2.4–3.5　　 手从右下进来，停在光两边。光刚好嵌在指缝里　　　　　　　　　　两根手指
  // 3.7–4.1　　 手指先空捏一下，逗它　　　　　　　　　　　　　　　　　　　　　指尖
  // 4.1–4.95　　屏住。慢慢合拢
  // 5.0　　　　 捏住，一拧。整幅暗小半档；右下角极远处一粒绿光灭了，没有人提　指尖（绿光留给第二遍看的人）
  // 6.0　　　　 “够到了。”两指捏着它，得意地晃一晃　　　　　　　　　　　　　　那颗桃
  '4-3': (t, u, c) => {
    const l1 = c.line(0), l2 = c.line(1), Tc = l1.at + l1.dur * 0.54, pick = 5.0, pk = at(t, pick, pick + 0.10), dim = at(t, pick, pick + 0.14), ext = t < Tc;
    const s = c.set('pantao', { far: ext ? 0.8 : 0.5, nearLit: 0.55, orangeCone: 0.35 * (1 - pk), orange: 1, breath: 0.35 }), O = s.anchors.orange, d = V().subVectors(O, s.anchors.eye).normalize(), E = O.clone().addScaledVector(d, -2.15), r = V().crossVectors(d, V(0, 1, 0)).normalize(), v = V().crossVectors(r, d);
    const x = wk(c), blob = (list, k = 1) => c.vol('puff', { ...list, dens: 1.9 * k, curl: 0.7, lit: [0.10, 0.12, 0.2], ambT: [0.02, 0.028, 0.05], ambB: [0.012, 0.014, 0.024], amb: 0.7, edge: [0.05, 0.06, 0.10] });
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
    x.scale(0.76).at(E.x, E.y - 1.03, E.z).face(O).pose({ base: 'stand' }).alive(0.3); const e = x.point('eyeR'); x.at(E.x * 2 - e.x, E.y - 1.03 + E.y - e.y, E.z * 2 - e.z); // 人缩到 0.76：指头在画面里才和 1-1 那只小手一般粗，光夹得进去
    const kIn = over(t, 2.4, 1.0, 0.05), tease = win(t, 3.62, 4.02, 0.16, 0.18), shut = max(0.62 * tease, 0.30 * at(t, 4.15, 4.6, 'io') + 0.70 * at(t, 4.6, 4.97, 'io')), still = 1 - at(t, 4.1, 4.4) * (1 - at(t, pick + 0.6, pick + 0.9)), tw = 0.62 * over(t, pick + 0.02, 0.32, 0.14) * (1 - 0.55 * at(t, l2.at - 0.3, l2.at + 0.1)) + 0.16 * win(t, l2.at, l2.at + 1.3, 0.2, 0.5) * sin((t - l2.at) * 15);
    const drift = V().addScaledVector(r, (0.0022 * wob(t * 0.9, 1) + 0.004 * at(t, pick + 0.35, pick + 0.9)) * still).addScaledVector(v, (0.0022 * wob(t * 0.8, 2) - 0.003 * at(t, pick + 0.35, pick + 0.9)) * still), g = m.clone().add(drift), TW = 0.85;
    const rot = (a) => V(...a).applyAxisAngle(d, TW + tw).toArray(), A = [13, 11, 7, -2, 36, -16, 10, 12], Z = [23, 20, 14, 16, 46, -14, 12, 12], sq = shut, H = A.map((a, i) => lerp(a, Z[i], sq)), arm = (p) => ({ space: 'world', p, pole: [0.9, -0.8, 0], fingers: rot([-0.3, 0.72, 0.62]), palm: rot([-0.6, -0.25, 0.75]) }), W = g.clone(), off = V().addScaledVector(r, 0.0101 + 0.0012 * sq).addScaledVector(v, 0.014 + 0.014 * sq).applyAxisAngle(d, tw).addScaledVector(r, -0.0202 * Math.sqrt(clamp(tw / 0.62))); // off：外推的指尖和真正夹东西的指腹差这么多，量画面量出来的
    x.hand('R', H, 1); for (let i = 0; i < 5; i++) { x.arm('R', arm(W), 1); W.add(g).add(off).sub(gapWk(x)); } W.addScaledVector(r, 0.08 * (1 - kIn)).addScaledVector(v, -0.16 * (1 - kIn)); x.arm('R', arm(W), 1);
    // 摘下来以后换成手里的一颗：离眼睛近了十倍，大小按远近折回去，画面上看不出换过
    s.set(pk > 0.5 ? { orange: 0, pick: 1, pickTo: add(O, 0, -900, 0) } : { orange: 1 }); if (pk > 0.5) c.fx('tao', { key: 'o', p: g, s: 0.056 * g.distanceTo(KP) / O.distanceTo(KP), tint: 'home', k: 1.75, halo: 0, rot: [0, 0, -tw] });
    c.fx('lidian', { key: 'g', p: g.clone().sub(KP).multiplyScalar(6).add(KP), col: ORANGE, px: 200, k: 0.26 * pk }); // 光晕摆在手的后头，手指才不会被它切开
    x.hide(...FACE_PARTS.filter((k) => x.parts?.[k] || x.strands?.[k])); cv(c, K); c.clip(0.19, 4000); c.hand(0.0016 * still);
    if (t < l2.at + 0.02 || t > l2.at) c.say(x, '悟空');
    blob({ e0: [O.x + 1.6, O.y + 1.9, O.z - 2.2, 2.4], e1: [O.x - 2.4, O.y + 1.5, O.z - 2.6, 1.9], e2: [O.x + 3.4, O.y - 0.6, O.z - 1.6, 1.5], e3: [O.x - 1.0, O.y - 2.2, O.z - 3.4, 1.8] });
    c.light(0, O.clone().lerp(g, 0.92 * pk), ORANGE, lerp(2.2, 0.10, pk), lerp(6, 1.2, pk)); c.light(1, [O.x, O.y + 0.3, O.z - 0.9], ORANGE, 1.4 * (1 - pk), 5);
    // 右下角极远处那粒绿光（东海）。它灭的时候，画面别处正热闹
    c.fx('lidian', { p: V(...K.p).addScaledVector(d, 1500).addScaledVector(r, 416).addScaledVector(v, -168), col: 0x8fe8a8, px: 22, k: 1 - at(t, pick + 0.06, pick + 0.30) });
    c.post({ exposure: lerp(1.08, 0.78, dim), vig: lerp(0.42, 0.52, dim) }); c.shadow([E.x, E.y - 0.1, E.z - 0.3], 1.2); c.focus(g, 0.3); c.key({ int: 0.9 }); c.fill({ int: 0.12 }); c.rim({ int: 1.6 }); c.hemi({ int: 0.16 });
  },

  // ———————————————————————————————————————————————————————————————— 4-4　怪了（8 秒）
  // 秒　　　　　谁在做什么　　　　　　　　　　　　　　　　　　　　　　　　　　　观众看哪里
  // 0–0.3　　　 坐在枝边，腿荡着，张嘴咬下第一口。汁光溅了一脸　　　　　　　　嘴
  // 0.4–2.2　　 眯着眼嚼，头跟着一点一点，腿荡得欢。身后虚焦里太白在扶帽子　　享受的脸
  // 2.2–2.9　　 嚼得慢了。腿停了。耳朵先动（瀑布声）　　　　　　　　　　　　　耳朵
  // 话 3.0　　　“怪了。”看手里的桃。“这颗，有股家里的味道。”眼睛慢慢滑到右下　他的眼睛
  // 话完 +0.4　 差一点就想起来了。笑收住，眼神停在那儿，什么都不动　　　　　　他的眼睛
  // 之后　　　　肩一耸，高兴了，一口吃完；鼓着腮要吐核，停住，拿到眼前看看，顺手别到耳朵后头　核
  '4-4': (t, u, c) => {
    const L = c.line(0), E = L.end, q = (c.dur - E) / 2.34, R = (a) => E + a * q, s = c.set('pantao', { orange: 0, eaten: 1, mist: 0.4, far: 0.45 }), P = s.anchors.seat;
    const slow = at(t, 2.05, 2.75), stopT = 2.6, legs = (1 - at(t, 2.0, stopT)) + 0.8 * at(t, R(0.5), R(0.9)), near = win(t, 2.45, R(0.32), 0.4, 0.14), b1 = 0.24, b2 = 1.18, b3 = R(0.54), pitOut = R(1.20), ear = R(1.78);
    const ph = min(t, stopT) * 5.2 - 0.9 * max(0, min(t, stopT) - 2.0) ** 2 * 5.2 + max(0, t - R(0.5)) * 6, x = wk(c).at(P).face([P.x + 6, 0, P.z + 7.5]).pose('sit').floor(P.y - 5);
    x.leg('L', { p: [0.04, 0.42, 0.42 + 0.10 * legs * sin(ph)], air: 1, foot: [18 + 14 * legs * sin(ph - 0.5), 0] }).leg('R', { p: [0.06, 0.42, 0.42 - 0.10 * legs * sin(ph)], air: 1, foot: [18 - 14 * legs * sin(ph - 0.5), 0] });
    x.hips([0, 0, 0]).spine([2, 0, 2.5 * legs * sin(ph)]); idle(x, t, 0.7);
    // —— 手：右手攥着桃。咬的时候送到嘴边，平时停在下巴外侧，光从那儿照上来
    const m = x.point('mouth').clone(), fw = x.dir('head', [0, 0, 1]).clone().setY(0).normalize(), rt = V(-fw.z, 0, fw.x), up = (b, w = 0.16) => win(t, b - 0.24, b + w, 0.20, 0.16), rest = m.clone().addScaledVector(fw, 0.15).addScaledVector(rt, 0.115).add(V(0, -0.125, 0)), atM = m.clone().addScaledVector(fw, 0.058).addScaledVector(rt, 0.012).add(V(0, -0.012, 0));
    const kB = max(up(b1, 0.12), up(b2, 0.12), up(b3, 0.04)), look = win(t, L.at + 0.45, L.at + 1.15, 0.25) * 0.5, eaten = t > b3 + 0.02, pit = at(t, pitOut - 0.2, pitOut, 'io'), show = m.clone().addScaledVector(fw, 0.23).addScaledVector(rt, 0.20).add(V(0, -0.035, 0)), earP = x.point('earR').clone();
    const H = rest.clone().lerp(atM, kB).add(V(0, 0.045 * look, 0)); if (eaten) { H.lerp(add(P, 0.1, 0.5, 0.4), at(t, b3 + 0.05, b3 + 0.35) * (1 - at(t, pitOut - 0.36, pitOut - 0.1))).lerp(atM, win(t, pitOut - 0.36, pitOut + 0.12, 0.26, 0.18)).lerp(show, at(t, pitOut, pitOut + 0.22 * q, 'io') * (1 - at(t, ear - 0.24 * q, ear - 0.02, 'io'))).lerp(earP.clone().addScaledVector(rt, 0.05), at(t, ear - 0.24 * q, ear, 'io')).lerp(add(P, 0, 0.62, 0).addScaledVector(rt, 0.26).addScaledVector(fw, 0.12), at(t, ear + 0.12 * q, ear + 0.5 * q, 'io')); }
    const pinch = eaten ? at(t, pitOut - 0.4, pitOut - 0.2) : 0; x.hand('R', pinch > 0.5 ? 'pinch' : 'grip', 1); x.arm('R', { space: 'world', p: pinch > 0.5 ? H : H.clone().add(V(0, -0.052, 0)), grip: true, pole: [1, -0.9, 0.1], fingers: pinch > 0.5 ? [0.3, 0.9, 0.1] : [0.62, 0.30, 0.55], palm: pinch > 0.5 ? [0.5, 0, -0.8] : [-0.12, 0.95, -0.30], hand: pinch > 0.5 ? 'pinch' : [30, 18, 26, 18, 52, 16, 50, 8] }, 1); x.arm('L', { p: [0.24, -0.66, 0.26], pole: [1, 0, -0.4], hand: 'relax' });
    if (!eaten) { const dir = m.clone().sub(H); dir.y *= 0.4; c.fx('a4_yao', { p: H, s: 0.062, rot: [0.15 + 0.1 * (1 - kB), Math.atan2(fw.x, fw.z) + PI * kB - 0.35 * (1 - kB), 0.1], k: 0.62, bites: [t > b1 && [0.05, 0.35, 0.98, 0.62], t > b2 && [-0.52, 0.05, 0.86, 0.55]].filter(Boolean) }); }
    // —— 脸
    const cud = max(win(t, b1 + 0.08, 2.75, 0.1, 0.4), win(t, b3 + 0.08, R(1.04), 0.08, 0.1)), tp = min(t, 2.05) + (t > 2.05 ? 0.45 * (min(t, 2.9) - 2.05) : 0) + max(0, t - b3); if (cud > 0.01) x.chew(tp * 1.15, cud);
    const bite = max(...[b1, b2, b3].map((b) => win(t, b - 0.16, b + 0.03, 0.12, 0.05))); x.expr({ open: 0.85, pucker: 0 }, bite).expr({ smile: -1.8 }, 0.9 * near * (1 - bite)); x.head({ pitch: 5 * bite + 2.2 * (1 - slow) * sin(t * 13 * 1.15 * 0.5) * cud, roll: -3 + 3 * (1 - slow) * sin(ph * 0.5) - 6 * near });
    x.mood('得意').mood('馋', win(t, b1 + 0.1, 2.2, 0.2, 0.4)).mood('疑惑', 0.9 * near).mood('愣', 0.7 * win(t, E - 0.25, R(0.30), 0.3, 0.12)).side?.('R', { brow: 0.35 }, near * (1 - at(t, L.end - 0.2, L.end + 0.1)));
    const joy = win(t, b1 + 0.2, 1.9, 0.25, 0.4) * (0.75 + 0.25 * sin(t * 4)); x.expr({ blink: 0.62 * joy }, joy > 0.02 ? 1 : 0);
    const F = x.point('face').clone(), far = F.clone().addScaledVector(fw, 3).addScaledVector(rt, -0.4).add(V(0, -1.7, 0)); x.gaze(H, 0.75 * at(t, -0.2, 0) * (1 - at(t, 0.4, 0.7))).gaze(add(F, 3, 0.5, 3.4), 0.7 * at(t, 0.5, 0.8)).gaze(H, win(t, L.at - 0.05, L.at + 1.25, 0.22, 0.4)).gaze(far, at(t, L.at + 1.15, L.at + 1.9, 'io') * (1 - at(t, R(0.28), R(0.45))), { head: 0.45 }).gaze(add(F, 3, 0.4, 3.4), at(t, R(0.32), R(0.5))).gaze(H, at(t, pitOut, pitOut + 0.12) * (1 - at(t, ear - 0.25 * q, ear - 0.05)));
    const ft = 2.32, tw = hit(t, ft, 7) + 0.8 * hit(t, ft + 0.22, 8); x.ears({ L: -10 * near + 12 * tw, R: -22 * near + 26 * tw });
    // 耸肩：肩先起，头往里一缩，嘴角跟着翘
    const sh = win(t, R(0.27), R(0.72), 0.14 * q, 0.2 * q); x.hips([0, 0.018 * sh, 0]).head({ pitch: -4 * sh, roll: 7 * sh }).mood('得意', at(t, R(0.27), R(0.42))); x.arm('L', { p: [0.36, -0.42, 0.36], pole: [1, 0, -0.3], fingers: [0.8, 0.3, 0.4], palm: [0, 1, 0.2], hand: 'palm' }, 0.9 * sh);
    const spit = win(t, R(0.98), pitOut - 0.05, 0.1, 0.08); x.expr({ blink: false }, t > R(0.9) ? 1 : 0).expr({ pucker: 1, open: 0.05 }, spit).head({ pitch: -6 * spit }).mood('愣', 0.4 * win(t, pitOut - 0.16, ear - 0.2, 0.1)).mood('平静', at(t, ear - 0.35 * q, ear)).mood('得意', at(t, ear - 0.1, ear + 0.15)); x.head({ yaw: -9 * at(t, ear - 0.25 * q, ear), roll: 5 * at(t, ear - 0.25 * q, ear) });
    const lit = eaten ? 0.55 * (1 - at(t, b3 + 0.2, R(1.2))) : 1; x.u('uCheek', 0.7 * cud * lit).u('uCheekC', ORANGE).u('uChest', 0.4); x.he(t > ear - 0.01 ? 'ear' : false); if (t > pitOut - 0.03 && t <= ear - 0.01) c.fx('a4_he', { key: 'p', t: 0, list: [{ p: gapWk(x), t0: 0, s: 0.025, rot: [0.4, 0.6, 0.5] }] }); c.say(x, '悟空');
    // —— 太白：远远的一团云上，跟帽子过不去
    const k = at(t, 0.1, 2.6, 'io'), k2 = at(t, 2.6, c.dur, 'lin'), l = add(P, 0.05, 1.04, 0.05).lerp(add(P, 0.075, 1.285, 0.07), k), o = V(1.35, 0.22, 3.0).setLength(lerp(3.9, 2.45, k) - 0.25 * k2), C = l.clone().add(o); c.cam(C, l, 16); c.hand(0.004); c.clip(0.1, 4000);
    const T = V(P.x - 6.45, P.y - 1.15, P.z - 8.7), b = taibai(c).at(T).face(50).pose('stand').floor(T.y); idle(b, t, 0.8, 3); b.hat(0.55 - 0.4 * at(t, 1.0, 1.7) + 0.55 * hit(t, 2.0, 3) + 0.3 * hit(t, 4.6, 2)).fixHat(max(win(t, 0.3, 1.9, 0.3), win(t, 2.4, 4.4, 0.4), win(t, 4.9, 7, 0.4))); c.vol('puff', { e0: [T.x, T.y - 0.5, T.z, 0.85], e1: [T.x + 0.9, T.y - 0.45, T.z + 0.2, 0.55], e2: [T.x - 0.9, T.y - 0.5, T.z, 0.6], lit: [0.7, 0.78, 1], ambT: [0.16, 0.2, 0.32], ambB: [0.05, 0.06, 0.1] });
    // —— 光：橘红从下往上照脸，冷光在身后勾边。吃完了，脸就暗回去
    c.light(0, H.clone().addScaledVector(fw, 0.10).add(V(0, 0.03, 0)), ORANGE_LIT, 0.16 * lit, 2.2); c.light(1, F.clone().addScaledVector(fw, 0.9).addScaledVector(rt, -0.7).add(V(0, 0.35, 0)), 0xfff0e0, 0.8, 3);
    c.key({ dir: [-0.8, 0.5, -0.45], int: 2 }); c.rim({ col: 0xbcd0ff, int: 1.5, dir: [-0.6, 0.5, -0.8] }); c.fill({ int: 0.4 }); c.shadow([P.x, P.y + 0.8, P.z], 1.6); c.focus(x.point('eyeR'), 0.6); c.post({ con: 1.14, vig: 0.48 });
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
    if (near) REAL.forEach(([i, robe], n) => { const q = A.seats[i], p = ((eat % 1) + 1) % 1; c.actor('xianguan', n).at(q.p[0] + q.side * 0.08, 0, q.p[2]).face(q.yaw).robe(robe).sit().eatAir(kf(p, PH.map(([m, v]) => [m, v, 'lin']))); });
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
