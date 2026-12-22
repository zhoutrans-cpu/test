// 第一幕　就这一盏：1-1、1-2、1-3。观众要在这三镜里爱上这座山和这两只猴
import * as THREE from 'three';
import { V, at, kf, hit, win, lerp, clamp, smooth, wob, hash } from '../lib/util.js';
import '../sets/huaguo.js';
import { waterfall } from '../sets/kit/nature.js';
import { defineFx } from '../engine/registry.js';
import { U } from '../engine/globals.js';
import { INDEX } from '../lib/skeleton.js';
import { mat, mesh, fx as fxMat } from '../engine/mat.js';
import { littleSun } from '../sets/kit/hg_parts.js';
import '../fx/index.js';
import '../cast/wukong.js';
import '../cast/xiaohou.js';
import '../cast/houqun.js';
import { wk, kid, ride, nieHand, nieA, cv, mixCam, idle, giggle, gapOf, night, FACE_PARTS } from './common.js';

const { sin, cos, exp, max, min, PI } = Math, add = (p, x, y, z) => V(p.x + x, p.y + y, p.z + z);
/** 站在山顶看后山：空气里多一层水色，远峰才退得开 */
const HAZE = { col: 0x44606c, dens: 0.0062, max: 0.6 };

/** 山顶也看得见的一道水：从肩峰的石壁上挂下来，落进平台边的水潭。{ day 0..1 天光, k 有没有水 }。布景里那条大瀑布在平台底下，人在山顶拍不着，而“瀑布声＝家”得看得见 */
defineFx('a1_pubu', () => {
  const w = waterfall({ w: 2.0, h: 9.5, out: 1.1, bow: 0.12, freq: 1.5, dens: 0.6, layers: 3, steps: [[0.42, 0.35]], seed: 5, spread: 1.35, amb: 0.5, mist: 0.6, mistSize: 2.6, segs: 30 });
  const L0 = V(0.055, 0.12, 0.17), H0 = V(0.3, 0.42, 0.5);
  return { root: w.root, set({ day = 1, k = 1, p = [-11.5, 8, -11], yaw = 40 } = {}) { w.root.position.set(...p); w.root.rotation.y = yaw * PI / 180; w.u.uAmbL.value.setRGB(L0.x * day, L0.y * day, L0.z * day); w.u.uAmbH.value.setRGB(H0.x * day, H0.y * day, H0.z * day); w.set({ alpha: k, mist: day * k }); } };
});

/** 家里那颗太阳：实心的橘红芯，外面才是火舌和晕（和片头页、0-4 是同一颗），中心不许过曝成白。画面里只此一处橘红。c.fx('a1_ri', { p, r, k }) */
defineFx('a1_ri', () => {
  const root = new THREE.Group(), sun = littleSun(), core = mesh(new THREE.SphereGeometry(1, 28, 20), fxMat({ add: false, transparent: false, depthWrite: true, fog: 0, fs: 'float nv=clamp(dot(normalize(vNW),vView),0.,1.); float n=fbm3(vPos*1.7+vec3(0.,-uTime*.12,0.)); col=mix(vec3(.90,.070,.010),vec3(1.,.19,.036),nv*.8+n*.5)*mix(.55,1.05,nv*nv);' }), { cast: false, receive: false, cull: false }); root.add(sun.root, core);
  return { root, set({ p, r = 1.6, k = 1, t = 0, fire = 0.5 } = {}) { const q = p.isVector3 ? p : V(...p); core.position.copy(q); core.scale.setScalar(r * 0.92); core.visible = k > 0.02; core.material.uniforms.uK.value = k; sun.set({ p: q, r, k: fire * k, t }); } };
});
/** 白天的天：石青，太阳跟前晕开一圈杏粉（总导演定的颜色，与 0-3、0-4 同一份）：花果山第一眼要像乐园，太阳仍是全天最浓的那一点。写在 c.set('huaguo', { orb: false }) 之后，每帧都写（布景自己每帧会还原）。air 天的亮度 */
const daySky = (c, s, sunAt, { air = 1, r = 1.6, k = 1, fire = 0.22 } = {}) => { const a = s.sky.u; a.uAirW.value = 1.15; a.uAirS.value = 1.1; a.uAirT.value.setRGB(0.042, 0.175, 0.290); a.uAir.value = 2.1 * air; c.fx('a1_ri', { p: sunAt, r, k, fire, t: c.t }); };

/** 只投影、不现身的一小片圆：捏太阳那一格，主光从背后擦着虎口漏进来，在拇指根上拉出一道白边；替它挡一挡，透光照旧（透光不认影子）。{ at 圆心, dir 朝光, r 半径 } */
defineFx('a1_dang', () => {
  const o = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide })); o.castShadow = true; o.frustumCulled = false; o.userData.lod = false; o.userData.keep = true;
  return { root: o, set({ at: p, dir, r = 0.06 }) { o.position.copy(p); o.scale.setScalar(r); o.quaternion.setFromUnitVectors(V(0, 0, 1), dir); } };
});

/** 石桥底下垂着的几根藤。c.fx('a1_teng', { list: [{ a 上端, b 下端 }] })；猴子抓着下端荡 */
defineFx('a1_teng', () => {
  const g = new THREE.CylinderGeometry(1, 0.7, 1, 6, 6), o = mesh(g, mat({ color: 0x4d6a34, roughness: 0.9, rim: 0.6 }), { count: 6, receive: false, cull: false }), M = new THREE.Matrix4(), q = new THREE.Quaternion(), UPv = V(0, 1, 0), d = V(), m = V(), sc = V(); o.frustumCulled = false; o.userData.cull = false; o.userData.lod = false;
  return { root: o, set({ list = [], r = 0.11 } = {}) { o.count = list.length; list.forEach(({ a, b }, i) => { d.copy(a).sub(b); const L = d.length(); o.setMatrixAt(i, M.compose(m.copy(a).lerp(b, 0.5), q.setFromUnitVectors(UPv, d.normalize()), sc.set(r, L, r))); }); o.instanceMatrix.needsUpdate = true; } };
});

/**
 * 小猴的捏（主观镜头专用）：拇指腹在下、食指腹在上，光正好落在两块指腹连线的中点，手从右下方进——和 4-3 的 nieTao 是同一个手势，只是手小。
 * G 缝的位置（世界），d 镜头看出去的方向，D 两块指腹相距几米（.026 露出整颗太阳，.002 捏空），slip 整只手离开那儿多少（进出画用），k 抬手进度。写在 pose / gaze 之后。
 */
const KD = [[0.002, 29.8, 12.8, -2, 53.1, 41.7], [0.008, 21.1, 12.9, 0, 53.1, 34], [0.014, 13.1, 4.9, 9.1, 47, 35.7], [0.020, 5.1, -3.1, 18.8, 44.8, 36.5], [0.028, -2.9, -11.1, 18.8, 48.5, 34.5], [0.036, -10.9, -19.1, 18.8, 54.9, 34.9]]; // 指腹相距 → 五个关节各弯几度（数值求解得来）
const PADK = { T: [0.95, 0.915, 0.14, 0.0063], I: [1.67, 0.5959, 0.1215, 0.0050] }; // 指腹正中，手的局部坐标 [往指尖, 往拇指, 往掌心]（单位 5.1 厘米）与离面多少米；与 sculpt/chars/xiaohou.mjs 的指形对得上
export const kidNie = (x, G, d, { D = 0.026, roll = 0.20, swing = 0.62, slip = null, k = 1 } = {}) => {
  const J = x.J, W0 = V(...J.handR), hd = W0.clone().sub(V(...J.foreR)).normalize(), pn = V(-hd.y, hd.x, 0); if (pn.x < 0) pn.negate();
  const o3 = [0, 0, 0], pad = ([a, z, n, q], b) => { x.skin(o3, INDEX[b], W0.clone().addScaledVector(hd, a * 0.051).addScaledVector(pn, n * 0.051 + q).add(V(0, 0, z * 0.051)).toArray()); return x.toWorldV(o3); };
  const i = max(0, min(4, KD.findIndex((q) => q[0] > D) - 1)), a = KD[i], b = KD[i + 1], q = clamp((D - a[0]) / (b[0] - a[0])), H = [...a.slice(1).map((v, j) => lerp(v, b[j + 1], q)), -24, 6, 20];
  const r = V().crossVectors(d, V(0, 1, 0)).normalize(), u = V().crossVectors(r, d), e1 = V(0.5122, 0.5922, -0.622).normalize(), r0 = V(0.0518, 0.0271, 0.0355), e2 = r0.clone().addScaledVector(e1, -r0.dot(e1)).normalize(), e3 = V().crossVectors(e1, e2);
  const f1 = u.clone().applyAxisAngle(d, roll), f2 = r.clone().negate().applyAxisAngle(d, roll).applyAxisAngle(f1, swing), f3 = V().crossVectors(f1, f2), map = (v) => V().addScaledVector(f1, v.dot(e1)).addScaledVector(f2, v.dot(e2)).addScaledVector(f3, v.dot(e3));
  const W = G.clone(), o = { space: 'world', pole: [0.6, -1, -0.1], fingers: loc(x, map(V(1, 0, 0)), 'R'), palm: loc(x, map(V(0, 1, 0)), 'R') }, m = V(); x.hand('R', H, 1);
  for (let n = 0; n < 7; n++) { x.arm('R', { ...o, p: W }, 1); x.resolve(); m.copy(pad(PADK.T, 'thumbR2')).add(pad(PADK.I, 'indexR2')).multiplyScalar(0.5); if (n < 6) W.add(G).sub(m); }
  if (slip) W.add(slip); if (slip || k < 1) x.arm('R', { ...o, p: W }, k); return m.distanceTo(G);
};
/** 捏A 的缝放在哪：小猴右肩前头两拃，正好伸直了又没绷紧 */
const nieAt = (x, target, f = 0.21, a = 0.09, h = 0.10) => { const sh = x.point('armR').clone(), d = target.clone().sub(sh).normalize(), r = V().crossVectors(d, V(0, 1, 0)).normalize(); return { G: sh.addScaledVector(d, f).addScaledVector(r, a).addScaledVector(V().crossVectors(r, d), h), d }; };

/** 骑稳：悟空换了大头以后，照 ride 的位置坐会把他的脸挡在怀里。这里往后、往上挪一点，两腿从他脖子两边垂到胸前 */
const sitOn = (k, x, back = 0.12, up = 0.13) => { const n = ride(k, x), y = k.w.yaw; x.at(n.x - sin(y) * back, n.y - 0.27 + up, n.z - cos(y) * back).pose({ legL: { p: [0.42, 0.30, 0.62], pole: [0.7, 0.5, 1], foot: [30, 6], air: 1 }, legR: { p: [0.42, 0.28, 0.62], pole: [0.7, 0.5, 1], foot: [30, 6], air: 1 } }); return n; };
/** 小猴扶着他的脑门：手背朝外，指头顺着额头搭下来，胳膊肘垂在他头两边。side 'L' | 'R'，down 手往眉毛那边滑多少（趴下来时用）。两个人的动作都写完再调用 */
const brow = (k, x, side, q = 1, down = 0) => { if (q <= 0) return; const m = side === 'L' ? 1 : -1, p = k.point('eye').clone(), f = k.dir('head', [0, 0, 1]), l = k.dir('head', [m, 0, 0]), h = k.dir('head', [0, 1, 0]), fin = h.clone().multiplyScalar(-0.72).addScaledVector(f, 0.62).addScaledVector(l, -0.30), pal = h.clone().multiplyScalar(-0.70).addScaledVector(f, -0.70);
  x.arm(side, { p: p.addScaledVector(f, 0.005).addScaledVector(l, 0.075).addScaledVector(h, 0.165 - down), space: 'world', pole: loc(x, l.clone().multiplyScalar(0.45).addScaledVector(f, -0.15).add(V(0, -1, 0)), side), fingers: loc(x, fin, side), palm: loc(x, pal, side), hand: 'relax' }, q); };

/** 最安全的那个黑：1-2 与 8-8 用同一套站位和机位。big / small 是 [x, z]（脚下地面自己取高），yaw 是朝向（度，0 朝镜头 +z，正往画右）。机位彻底固定 */
/** 把世界方向换成手指朝向 / 掌心朝向要的那套坐标（跟着胸口走，左右手镜像） */
const loc = (w, v, side) => { const m = side === 'L' ? 1 : -1; return [m * v.dot(w.dir('chest', [1, 0, 0])), v.dot(w.dir('chest', [0, 1, 0])), v.dot(w.dir('chest', [0, 0, 1]))]; };
/** 一只手捂住嘴：wrist 停在嘴前一掌远，手指斜着横过去 */
const hush = (w, side, q, off = 0) => { if (q <= 0) return; const f = w.dir('head', [0, 0, 1]), l = w.dir('head', [side === 'L' ? -1 : 1, 0, 0]), h = w.dir('head', [0, 1, 0]), fin = l.clone().multiplyScalar(0.80).addScaledVector(h, 0.55).addScaledVector(f, 0.10), mouth = w.point('eye').clone().addScaledVector(h, -0.085).addScaledVector(f, 0.075 + off); w.arm(side, { p: mouth.addScaledVector(fin, -0.095), space: 'world', pole: [1, -0.9, 0.1], fingers: loc(w, fin, side), palm: loc(w, f.clone().negate(), side), hand: 'relax' }, q); };
export const DARK = {
  cam: { p: [2.03, 1.05, 4.4], l: [1.0, 0.70, 1.18], fov: 21.5 }, // 看向画深处偏左 18 度：瀑布、石卵在左，桃树在右
  big: [0.68, 1.39], bigYaw: 36, small0: [1.95, 0.98], small: [1.263, 1.179], seat: [1.12, 1.08], seatYaw: -14, smallYaw: -50,
  right: [0.951, 0, -0.309], deep: [-0.309, 0, -0.951], // 画面右、画面深处（世界坐标，好在两人之间摆尾巴、摆光）
};

const GAN = new THREE.Group(); GAN.userData.len = 5.4; // 1-3 那根竹竿的替身：竿子自己会弯，画在 fx 里；手照着它真握上去

export default {
  // ———————————————————————————————— 1-1 够不到
  // 0.0–1.1   满屏一座小山，水往下挂，石桥底下三只猴在藤上荡，桥上有的跑有的跳   看：太阳那么小，山这么热闹，想住进去
  // 1.1–2.1   小猴骑在悟空肩上，抬手，闭上左眼           看：他有多认真；悟空一动不动，怕晃着他
  // 2.1–4.12  主观（捏A）：小手从右下探上来 → 2.45 停住，那颗太阳整个儿嵌在拇指和食指中间，屏住 0.7 秒 → 3.20 捏空，光从指头后面溢出来 → 3.55 松开，太阳还在那儿。“够不到。”说这句像汇报，不沮丧
  // 4.12–4.8  正面双人：低头看看自己空空的手，摊给悟空看   看：小猴的眼睛
  // 4.8–6.65  “那是灯。咱们山上，”悟空抬手一指          看：那根手指；小猴跟着看过去
  // 6.73–7.46 “就这一盏。”手指竖一下，一；顺势收回来，接住那只荡着的脚丫，又攥稳了：推到底时画面左下角是干净的     看：悟空像在介绍传家宝
  // 6.9–8.4   小猴不看灯了，歪过身子看他，看住             看：小猴的脸。整部片子欠的那句话，从这一眼开始
  '1-1': (t, u, c) => {
    const s = c.set('huaguo', { orb: false, ...(t >= 1.1 ? { cast: false, bloom: 0.6 } : {}) }), A = s.anchors, L0 = c.line(0), L1 = c.line(1), cut1 = 1.1, cut2 = 2.1, cut3 = L0.end + 0.10, NIPT = L0.at - 0.20;
    if (t < cut1) {
      const q = at(t, -0.2, 1.9, 'out'); cv(c, mixCam({ p: [-98, -4, 47], l: [0, -6, -25], fov: 46 }, { p: [-62, 3, 34], l: [-7, -1.5, -18], fov: 45 }, q)); c.clip(2, 1500); c.shadow([2, -25, -5], 62); c.key({ dir: s.FAR_KEY, int: 8.5 }); c.post({ exposure: 1.4 }); daySky(c, s, A.sun, { r: 2.2, air: 1.1 });
      // 山上有活物：桥底下三根藤，三只荡得正欢；桥上一只跑、两只蹦。真尺寸在这么远只剩一个点，放大到看得清手脚
      const [b0, b1] = s.bridge, bd = b1.clone().sub(b0), SC = 4.4, flat = V(bd.x, 0, bd.z).normalize(), YC = Math.atan2(-80 + 31, 40 + 4) * 180 / PI, under = (k) => { const v = b0.clone().addScaledVector(bd, k), a = 4 * k * (1 - k); v.y += -2.2 + 6.3 * a ** 0.6; return v; }, over = (k) => { const v = b0.clone().addScaledVector(bd, k); v.y += 4.6 * 4 * k * (1 - k); return v; }, vines = [], list = [];
      for (const [k, L, amp, w, ph, clip] of [[0.29, 3.0, 30, 2.7, 0.4, 'hang'], [0.50, 5.0, 36, 2.35, 2.2, 'hang1'], [0.71, 2.8, 28, 2.8, 4.2, 'hang']]) { const a = under(k), th = amp * sin(t * w + ph) * PI / 180, p = a.clone().addScaledVector(flat, L * sin(th)).add(V(0, -L * cos(th), 0)); vines.push({ a, b: p.clone().addScaledVector(flat, 0.25 * sin(th)).add(V(0, -0.3, 0)) }); list.push({ pos: p, yaw: YC, tilt: [0, -th * 180 / PI], clip, scale: SC, phase: ph, rate: 0.7 }); }
      { const g = 0.18 + 0.16 * (t + 0.3); list.push({ pos: over(g), yaw: Math.atan2(bd.x, bd.z) * 180 / PI, clip: 'run', dist: g * bd.length(), scale: SC }); } for (const [k, clip, ph] of [[0.62, 'cheer', 0.2], [0.80, 'jump', 0.6]]) list.push({ pos: over(k), yaw: YC, clip, phase: ph, scale: SC });
      for (const [X, Z, yaw, ph] of [[-13.4, -5.6, 130, 0.1], [-11.4, -4.2, -60, 0.55]]) list.push({ pos: [X, s.height(X, Z), Z], yaw, clip: 'splash', phase: ph, scale: SC });
      c.fx('a1_teng', { list: vines, r: 0.17 }); c.fx('houqun', { list });
      return;
    }
    c.fog(HAZE); const D = A.duo, sub = t < cut3 && t >= cut2, front = t >= cut3, EL = front ? V(D.x + 6.7, 9.5, D.z + 13.5) : A.sun, T3 = cut3; daySky(c, s, A.sun, sub ? { r: 1.75, air: 0.8 } : {});
    const k = wk(c).at(D).face(EL).pose('stand').floor(D.y), x = kid(c); c.fx('a1_pubu', {});
    if (!sub) c.fx('houqun', { list: [[-7.6, -5.4, 20, 'splash'], [-8.3, -4.5, 160, 'splash'], [-6.9, -6.3, 290, 'squat'], [-7.9, -6.6, 40, 'splash'], [-5.6, -5.8, 220, 'cheer']].map(([X, Z, yaw, clip]) => ({ pos: [X, s.height(X, Z), Z], yaw, clip })) });
    if (!front) {
      k.gaze(EL, 1, { head: 0.8 }); const n = sitOn(k, x); x.gaze(EL); const e0 = x.point('eye').clone(), kUp = at(t, 1.14, 1.72), hold = at(t, 2.40, 2.52) * (1 - at(t, NIPT + 0.06, NIPT + 0.2)), { G, d } = sub ? nieAt(x, A.sun) : nieAt(x, A.sun, 0.29, 0.06, 0.13); x.wink('L', at(t, 1.30, 1.46));
      if (sub) {
        x.scale(0.86); Object.assign(G, nieAt(x, A.sun, 0.20, 0.09, 0.10).G); // 手在画面里小一圈，五根指头才装得下；镜头只认缝和光，不受影响
        // 缝和光的连线钉死不动，动的只是手：从右下探上来 → 屏住 → 捏 → 空的 → 松开看看，手沉下去一点
        const r = V().crossVectors(d, V(0, 1, 0)).normalize(), v = V().crossVectors(r, d), come = 1 - at(t, cut2 - 0.10, 2.48, 'out3'), shut = at(t, NIPT - 0.13, NIPT, 'in'), open = at(t, NIPT + 0.32, NIPT + 0.60, 'io'), slack = at(t, NIPT + 0.36, NIPT + 0.74, 'io'), wb = 1 - 0.9 * hold;
        kidNie(x, G, d, { D: lerp(lerp(0.031 + 0.005 * come, 0.002, shut), 0.032, open), slip: V().addScaledVector(r, 0.055 * come + 0.0010 * wb * wob(t * 2.1, 3) + 0.0140 * slack + 0.0048 * (1 - shut * (1 - open))).addScaledVector(v, -0.085 * come + 0.0010 * wb * wob(t * 1.8, 5) - 0.012 * slack + 0.0016 * hit(t, NIPT, 9) * at(t, NIPT - 0.03, NIPT)) });
        const cl = shut * (1 - open), K = nieA(G, A.sun); c.fx('lidian', { key: 'yi', p: V(...K.p).lerp(A.sun, 0.4), col: 0xff7a3c, px: 230, k: 0.30 * cl + 0.25 * hit(t, NIPT, 6) * cl }); // 捏空的那一下，光从两根指头后面溢出来
        k.root.visible = false; x.hide(...FACE_PARTS.filter((q) => x.parts?.[q])); x.coat('R').hide('fur'); cv(c, K); c.clip(0.21, 3000); c.focus(G, 0.1); c.shadow([n.x, n.y + 0.2, n.z], 0.9); c.hand(0.0015); c.post({ exposure: 0.84, vig: 0.40, con: 1.1, sat: 1.16 }); c.fill({ int: 1.1 }); c.hemi({ int: 0.8 }); s.sky.u.uAirS.value = 0.5; s.sky.u.uAirW.value = 0.26; s.sky.u.uAirT.value.setRGB(0.095, 0.165, 0.215); for (const n of Object.keys(x.strands ?? {})) x.hide(n); c.key({ int: 2.3 }); x.tint(0x8a7360, 0.3); c.fog({ dens: 0.003 }); 
        // 主光擦着虎口漏进来，拇指根和食指根各亮一道白边：各挡一小片，手背透出来的红不受影响（6-3 的闪回借的就是这一格，一起干净）
        const Lk = c.film.stage.keyDir.clone().normalize(), t2 = x.point('thumbR2').clone(), i1 = x.point('indexR1').clone(); c.fx('a1_dang', { key: 'a', at: t2.addScaledVector(Lk, 0.05), dir: Lk, r: 0.014 }); c.fx('a1_dang', { key: 'b', at: i1.addScaledVector(v, 0.019).addScaledVector(Lk, 0.05), dir: Lk, r: 0.012 }); }
      else { if (kUp > 0) nieHand(x, A.sun, { k: kUp, nip: 0.1, fwd: 0.29, out: 0.07 }); brow(k, x, 'L'); const q = at(t, cut1 - 0.2, cut2 + 0.1, 'inOut'), m = e0.clone().lerp(G, 0.35); c.orbit([m.x, m.y - lerp(0.16, 0.05, q), m.z], lerp(1.75, 1.25, q), lerp(-2.42, -2.12, q), lerp(-0.05, -0.02, q), lerp(29, 25, q)); c.clip(0.06, 900); c.focus(x.point('eye'), 0.45); c.shadow([n.x, n.y - 0.3, n.z], 2.2); }
    } else {
      const show = at(t, T3 + 0.08, T3 + 0.42), open = at(t, T3 + 0.40, T3 + 0.56, 'back'), back = at(t, L1.at + 0.34, L1.at + 1.06, 'inOut'), one = at(t, L1.at + 1.93, L1.at + 2.16, 'io'), take = at(t, L1.at + 2.02, L1.at + 2.54, 'inOut'), pt = kf(t, [[L1.at - 0.22, 0], [L1.at - 0.05, -0.12, 'out'], [L1.at + 0.32, 1.06, 'io'], [L1.at + 0.52, 1]]), look = at(t, L1.at + 2.05, L1.at + 2.55);
      // 悟空：眯着眼看灯 → 眼珠往上翻，看小猴摊开的空手 → 抬头，伸手一指 → 指头竖一下，“一盏”，手就回去把脚丫攥住
      k.spine([-5 * max(0, pt), 3, 0]).hips([0.02, 0, 0]).mood('平静').expr({ squint: 0.35, smile: 0.35, brow: 0.35 }).mood('得意', 0.9 * at(t, L1.at + 1.7, L1.at + 2.1)); idle(k, t, 0.8, 2);
      k.gaze(EL, 1, { head: 0.8 });
      const n = sitOn(k, x), kf0 = k.dir('head', [0, 0, 1]), fe = k.point('eye').clone();
      const near = fe.clone().addScaledVector(kf0, 0.5).addScaledVector(k.dir('head', [1, 0, 0]), -0.42).add(V(0, 0.10, 0)); k.gaze(near, at(t, T3 + 0.30, T3 + 0.45) * (1 - at(t, L1.at - 0.32, L1.at - 0.1)), { head: 0.15 });
      // 小猴的两条腿：被攥着的脚踝停在他锁骨外侧，脚尖往下耷拉；右手一松开去指灯，那只脚自己荡下去晃两下，手回来再把它接住
      const off = at(t, L1.at - 0.16, L1.at + 0.14, 'io') * (1 - at(t, L1.at + 2.38, L1.at + 2.66, 'io')), tau = max(0, t - L1.at + 0.02), sway = 0.13 * exp(-2.3 * tau) * sin(tau * 8.6);
      for (const S of ['L', 'R']) { const o = S === 'R' ? off : 0; x.leg(S, { p: [0.50 - 0.06 * o, 0.27 - 0.13 * o, 0.62 - 0.16 * o + sway * o], pole: [0.7, 0.5, 1], foot: [58 + 8 * o - 60 * sway * o, 6], air: 1 }); }
      k.arm('R', { p: [0.30, 0.36, 0.78], pole: [1, -0.6, 0], fingers: [0, 0.55, 0.85], palm: [-0.5, -0.8, 0.2], hand: 'point' }, 1).arm('R', { p: [0.30, 0.16, 0.56], pole: [1, -0.8, 0], fingers: [0, 1, 0.12], palm: [-0.2, 0, 1], hand: 'point' }, one);
      // 两手一边一只攥住他的脚脖子，怕他掉下去：手从外前方握上来，手背朝外，四指从里侧绕到后头
      for (const S of ['L', 'R']) { const q = S === 'L' ? 1 : max(1 - clamp(pt, 0, 1), take); if (q <= 0) continue; const m = S === 'L' ? 1 : -1, an = x.point('foot' + S).clone(), ax = x.point('shin' + S).clone().sub(an).normalize(), out = k.dir('chest', [m, 0, 0]), fw = k.dir('chest', [0, 0, 1]), pal = fw.clone().multiplyScalar(-1).addScaledVector(out, S === 'L' ? -0.8 : -0.35); pal.addScaledVector(ax, -pal.dot(ax)).normalize(); const fin = V().crossVectors(ax, pal).multiplyScalar(m).normalize(); if (fin.dot(out) > 0) fin.negate(); fin.addScaledVector(ax, 0.30).normalize();
        const over = S === 'L' ? 1 : 0; /* 左手正对镜头：掌心往外、往里各挪一点，四指横过小腿正面才绕到里侧，看得出是握住，不是指尖戳在毛上 */
        k.arm(S, { p: an.addScaledVector(ax, 0.030 + 0.012 * over).addScaledVector(pal, -0.010 * over).addScaledVector(out, -0.010 * over), grip: true, space: 'world', pole: [S === 'L' ? 0.75 : 0.45, -1, 0.1], fingers: loc(k, fin, S), palm: loc(k, pal, S) }, q).hand(S, S === 'L' ? [40, 30, 50, 42, 62, 52, 70, 0] : [40, 30, 44, 38, 50, 50, 58, 1], S === 'L' ? 1 : max(1 - clamp(pt, 0, 1), at(t, L1.at + 2.34, L1.at + 2.58))); }
      k.parts.hand?.material.userData.u.uTint?.value.set(0.80, 0.33, 0.18, 0.5); // 手和脸得是一个人的肉色
      // 小猴：先看自己的指头，再把空手摊给他看；他一指灯，跟着看灯；“就这一盏”的时候不看灯了，看他
      x.mood('好奇').gaze(EL, at(t, L1.at + 0.1, L1.at + 0.4));
      const lean = at(t, L1.at + 2.05, L1.at + 2.9); x.spine([14 + 10 * lean, 0, -20 * lean]).lean([6 + 2 * lean, 0, -12 * lean]).head({ roll: -6 * lean });
      nieHand(x, EL, { k: 1, nip: 1 });
      x.gaze(gapOf(x).add(V(0, 0.05, 0)), 1 - at(t, L1.at - 0.35, L1.at - 0.12), { head: 0.6 }); x.gaze(add(k.point('eye'), 0.25, 0.05, 0.45), at(t, L1.at - 0.35, L1.at - 0.12) * (1 - at(t, L1.at + 0.12, L1.at + 0.4)), { head: 0.7 }); x.gaze(k.point('eye').clone().addScaledVector(kf0, 0.16).addScaledVector(k.dir('head', [1, 0, 0]), 0.06), look, { head: 0.8 }); x.mood('安心', at(t, L1.at + 2.6, L1.at + 3.1));
      x.hand('R', 'palm', open).arm('R', { p: [0.30, 0.02, 0.62], pole: [0.8, -1, 0], fingers: [0.1, 0.35, 0.9], palm: [-0.35, 0.9, -0.3] }, show); // 看完了，手收回来，两只一起扶着他的脑门
      brow(k, x, 'R', back, 0.015 * lean); brow(k, x, 'L', 1, 0.015 * lean);
      c.key({ dir: [-0.05, 0.62, 0.85], int: 5.2 }); c.light(0, x.point('eye').clone().addScaledVector(V(1.1, 0.1, 0.9).normalize(), 0.55).add(V(0, -0.12, 0)), 0xffd0a0, 0.55 * look, 1.6);
      const q = at(t, cut3, 8.4, 'io'); cv(c, { p: [n.x + lerp(1.62, 1.22, q), n.y + 0.14, n.z + lerp(0.88, 0.66, q)], l: [n.x - lerp(0.16, 0.10, q), n.y + lerp(0.29, 0.315, q), n.z - 0.08], fov: 28.5 }); c.clip(0.06, 900); c.focus(k.point('eye'), 0.35); c.shadow([n.x, n.y, n.z], 1.4);
    }
    c.say(x, '小猴'); c.say(k, '悟空');
  },
  // ———————————————————————————————— 1-2 在哪儿
  // 0.0–1.5   天暗下来，黑影从左往右盖：瀑布、桃树、猴子，一样一样没了   看：左边先没的水
  // 1.55–2.3  黑里慢慢认出两道边：一大一小               看：小的那双眼睛
  // 2.0–3.6   “大王，你还在吗？”说着蹭过来一步（2.62）     看：缩成一团的小猴
  // 3.9       “在。”大的转过脸来；小的又蹭一步（4.26）      看：两人中间那段空地，越来越窄
  // 4.8–5.34  “在哪儿？”两手往前伸，左看，右看，就是不看脚下  看：他找错的方向
  // 5.36–5.8  第三步踩着尾巴（5.67）；5.81 “嗖”，尾巴抽走，带起一撮沙，小猴晃了两晃
  // 6.0–7.45  “你踩着我尾巴呢。”一本正经。小猴弯腰，摸      看：那条又自己溜回来的尾巴
  // 7.4–8.1   摸着了，一屁股坐下，整个抱住                看：怀里那撮毛尖
  // 8.1–9.62  “它在抖。你在笑。”光慢慢抬上来：大的埋着头捂着嘴、闭着眼   看：先看尾巴，再抬头看他
  // 9.1–9.8   肩膀抖两下，转过来看小猴                 看：他的侧脸
  // 9.62–10.08 憋住了；手从嘴上拿下来，眼睛弯着，腮鼓着   看：那张快兜不住的脸
  // 10.08     噗
  '1-2': (t, u, c) => {
    const DAY = 1.55, day = t < DAY, SUNP = [3.2, lerp(13.5, 4.5, at(t, -0.6, 1.5, 'lin')), -46], s = day ? c.set('huaguo', { mode: 'dusk', sun: 1 - 0.4 * at(t, 0, 1.5), sunAt: SUNP, sweep: at(t, 0.16, 1.40, 'lin'), sweepFrom: [-19, 0, -9], sweepTo: [5.4, 0, -1.2], orb: false }) : c.set('huaguo', { mode: 'night', petals: 0, cast: false, moteAt: [1.1, 1.0, 2.8] });
    if (day) { daySky(c, s, SUNP, { r: 2.4, k: 1 - 0.8 * at(t, 0.9, 1.4), air: 0.8 }); U.uLidK.value.z = 0.17; const sh = at(t, 0.1, 1.3); c.hemi({ sky: 0x5f8fd8, gnd: 0x2a3f66, int: 1.9 + 1.5 * sh }); c.fill({ dir: [0.3, 0.35, 1], col: 0x5a86d0, int: 3.0 + 1.4 * sh }); } // 盖过去的地方不是死黑：山还认得出石头
    const [Q0, Q1, Q2, Q3, Q4] = [0, 1, 2, 3, 4].map((i) => c.line(i)), R = V(...DARK.right), Z = V(...DARK.deep), on = (p, h = 0) => V(p[0], s.height(p[0], p[1]) + h, p[1]), gnd = (v, h = 0) => V(v.x, s.height(v.x, v.z) + h, v.z);
    const STEP3 = Q2.end + 0.02, TREAD = STEP3 + 0.31, YANK = TREAD + 0.14, FIND = 7.18, HUG = 7.42, PU = Q4.end + 0.46;
    // 有光的时候站远一点，把家全看一眼；黑下来的那一刻悄悄换到近处（没有光，看不见接缝），以后再也不动
    cv(c, day ? mixCam({ p: [2.75, 1.28, 6.5], l: [0.20, 1.50, 0], fov: 36 }, { p: [2.62, 1.22, 6.1], l: [0.28, 1.40, 0], fov: 35 }, at(t, -0.5, 1.55, 'io')) : DARK.cam); c.clip(0.1, 900);
    if (day) { c.fx('a1_pubu', { day: 0.8 }); c.fx('houqun', { list: [[-7.6, -5.4, 20, 'splash'], [-8.3, -4.5, 160, 'splash'], [-6.9, -6.3, 290, 'squat'], [-4.6, -3.2, 60, 'cheer'], [-2.2, -4.2, 300, 'sit'], [-0.6, -5.6, 200, 'sit2'], [2.0, -3.4, 250, 'scratch']].map(([X, Y, yaw, clip]) => ({ pos: [X, s.height(X, Y), Y], yaw, clip })) }); }
    const B = on(DARK.big), k = wk(c).at(B).face(DARK.bigYaw).pose('houSit').floor(B.y);
    // —— 小猴：看着太阳落下去 → 一黑，缩成一团转过来 → 蹭一步、蹭一步、第三步踩着尾巴 → 低头、弯腰、摸、抱
    const mv = [[Q0.at + 0.62, Q0.at + 0.95], [Q1.end + 0.10, Q1.end + 0.44], [STEP3, TREAD]], adv = (at(t, ...mv[0]) + at(t, ...mv[1])) * 0.33 + at(t, ...mv[2]) * 0.34, going = max(...mv.map(([a, b]) => win(t, a - 0.05, b + 0.08, 0.1)));
    const A0 = on(DARK.small0), A1 = on(DARK.small), hug = at(t, HUG - 0.04, HUG + 0.36), P = gnd(A0.clone().lerp(A1, adv).lerp(on(DARK.seat), hug)), turn = at(t, 1.0, 1.5), x = kid(c).at(P).face(lerp(lerp(150, DARK.smallYaw, turn), DARK.seatYaw, hug)).pose('houStand').floor(P.y); x.gait('walk', A0.distanceTo(A1) * adv, { arms: 0 }, going);
    const fear = at(t, 1.15, 1.5) * (1 - at(t, HUG, HUG + 0.4)), blind = at(t, Q1.end + 0.25, Q1.end + 0.65) * (1 - at(t, STEP3, STEP3 + 0.2)), jolt = hit(t, YANK, 5) * at(t, YANK, YANK + 0.05), down = at(t, 6.45, 6.8), grope = at(t, 6.72, 7.1) * (1 - at(t, HUG, HUG + 0.42));
    // 尾巴尖抖：和灯抖、星抖是同一个抖法。抖两回，第二回更憋不住
    const G1 = 7.62, G2 = Q4.at + 0.66, gg = t < G2 ? giggle(t, G1) : giggle(t, G2), ge = t < G2 ? giggle.env(t, G1) : giggle.env(t, G2), still = at(t, Q4.end + 0.02, Q4.end + 0.10) * (1 - at(t, PU - 0.01, PU + 0.02)), puff = hit(t, PU, 5) * at(t, PU, PU + 0.05);
    x.mood('盼').mood('怕', fear).hips([0.05, -0.13 - 0.10 * fear * (1 - blind), -0.05]).arm('LR', { p: [-0.02, -0.42, 0.46], pole: [1, -0.6, 0], fingers: [-0.3, 0.7, 0.4], palm: [-0.4, 0, -0.9], hand: 'fist' }, fear * (1 - blind));
    x.arm('L', { p: [0.10, 0.02 + 0.10 * sin(t * 7), 0.90], pole: [1, -0.6, 0], fingers: [0, 0.2, 1], palm: [0, -1, 0.2], hand: 'palm' }, blind).arm('R', { p: [0.16, 0.10 + 0.10 * sin(t * 7 + 2.2), 0.82], pole: [1, -0.6, 0], fingers: [0, 0.2, 1], palm: [0, -1, 0.2], hand: 'palm' }, blind);
    // “在哪儿？”：左右转头找，偏偏不往下看
    const eyeK = k.point('eye').clone(), eyeX = x.point('eye').clone(), sees = 1 - at(t, Q2.at - 0.12, Q2.at + 0.02) * (1 - at(t, Q2.end + 0.06, Q2.end + 0.22)), scan = kf(t, [[Q2.at - 0.12, 0], [Q2.at + 0.12, -62], [Q2.at + 0.30, -58], [Q2.at + 0.52, 30], [Q2.end + 0.06, 22], [Q2.end + 0.26, 0]]);
    x.gaze(V(...SUNP), 1 - at(t, 1.0, 1.2)); x.gaze(eyeK.clone().addScaledVector(R, -0.1), at(t, 1.25, 1.6) * sees).head({ yaw: scan, pitch: -6 * fear });
    // 踩空、低头看脚、抬一只脚看看
    x.lean([-16 * jolt, 0, 10 * jolt], jolt ? 1 : 0).arm('LR', { p: [0.75, 0.30 + 0.16 * sin((t - YANK) * 17), 0.18], pole: [0.6, 0, -1], hand: 'palm' }, win(t, YANK, YANK + 0.60, 0.22, 0.30));
    const feet = P.clone().addScaledVector(R, -0.05); x.gaze(feet.clone().addScaledVector(R, -0.28), down * (1 - at(t, HUG + 0.1, HUG + 0.45)));
    x.pose('houGrope', grope).pose('houSit', hug).leg('L', { p: [0.16, 0.20, 0.20], pole: [0.7, 0.2, 1], foot: [-10, 20], air: 1 }, win(t, 6.40, 6.78, 0.12, 0.14));
    // 尾巴：平常摊在地上，尖儿伸到小猴脚底下 → “嗖”地抽走，卷在半空 → 又忍不住落回他手边 → 被整个抱住
    const side = B.clone().addScaledVector(R, 0.22).addScaledVector(Z, 0.20), foot = gnd(A1.clone().addScaledVector(R, -0.02).addScaledVector(Z, -0.03), 0.035), lay = [gnd(side, 0.05), gnd(side.clone().lerp(foot, 0.5).addScaledVector(Z, -0.02), 0.035), foot, gnd(foot.clone().addScaledVector(R, 0.16), 0.03)];
    const up = [side.clone().add(V(0, 0.10, 0)), side.clone().addScaledVector(R, 0.14).add(V(0, 0.34, 0)), side.clone().addScaledVector(R, 0.10).add(V(0, 0.62, 0)), side.clone().addScaledVector(R, -0.06).add(V(0, 0.74, 0))];
    const tease = gnd(A1.clone().addScaledVector(R, -0.24), 0.04), bait = [gnd(side, 0.05), gnd(side.clone().lerp(tease, 0.6).addScaledVector(Z, -0.05), 0.04), tease, tease.clone().addScaledVector(R, 0.04).add(V(0, 0.12 + 0.04 * sin(t * 9), 0))];
    const chest = x.point('chest').clone(), fx1 = x.dir('chest', [0, 0, 1]), hp = k.point('hips').clone(), hq = (r, y, f) => hp.clone().addScaledVector(R, r).addScaledVector(Z, -f).add(V(0, y, 0)), held = [hq(0.14, -0.10, -0.03), hq(0.31, -0.15, 0.06), hq(0.47, -0.12, 0.13), hq(0.63 + 0.02 * gg, -0.02, 0.17), hq(0.70 + 0.075 * gg, 0.15 + 0.02 * Math.abs(gg), 0.15)]; // 尾巴一共 0.87 米：贴着地过来，从两臂中间穿过去，尖儿翘在他胳膊肘外头，衬着暗处：它一抖，谁都看得见
    const mix = (a, b, q) => a.map((v, i) => v.clone().lerp(b[i], q)); let tp = lay; const kY = at(t, YANK, YANK + 0.13, 'out'), kB = at(t, 6.35, 6.95), kH = at(t, FIND, HUG + 0.36); tp = mix(tp, up, kY); tp = mix(tp, bait, kB); if (kH > 0) tp = mix([...tp.slice(0, 3), tp[2].clone().lerp(tp[3], 0.5), tp[3]], held, kH); k.tailTo(tp);
    // —— 抱住：两臂环着尾巴，脸贴上去；尾巴一抖，他也跟着抖
    x.arm('L', { space: 'mid', p: [0.04, -0.10, 0.44], pole: [1, -0.6, 0], fingers: [-0.9, 0.3, 0.2], palm: [0, 0, -1], hand: 'grip' }, hug).arm('R', { space: 'mid', p: [0.03, -0.30, 0.42], pole: [1, -0.6, 0], fingers: [-0.9, 0.3, 0.2], palm: [0, 0, -1], hand: 'grip' }, hug);
    x.gaze(add(tp[tp.length - 1], 0, 0.02, 0), win(t, HUG + 0.3, Q4.at + 0.70, 0.25, 0.25), { head: 0.45 }).gaze(eyeK, at(t, Q4.at + 0.58, Q4.at + 1.04)); x.head({ roll: 9 * at(t, Q4.at + 0.7, Q4.at + 1.0) + 2.2 * gg * hug, yaw: 2.5 * gg * hug }).spine([0, 7 * gg * hug, 5 * gg * hug], 0.5 * hug * min(1, ge * 3)); x.mood('好奇', hug).mood('偷笑', at(t, PU + 0.12, PU + 0.3));
    // —— 悟空：慢慢转过脸 → “在。” → 被踩得一激灵 → 装没事 → 捂嘴憋着，肩膀直抖 → 噗
    const TURN = Q4.at + 1.38, OFF = PU - 0.20, off = at(t, OFF, PU - 0.02), shr = hit(t, TURN - 0.36, 9) * at(t, TURN - 0.40, TURN - 0.36) + hit(t, TURN - 0.17, 9) * at(t, TURN - 0.21, TURN - 0.17), cov = at(t, 7.5, 7.95), ouch = hit(t, TREAD, 6) * at(t, TREAD, TREAD + 0.05);
    k.gaze(V(...SUNP), 0.5 * (1 - at(t, 1.2, 1.8)), { chest: 0 }); k.gaze(eyeX, at(t, 2.35, 2.85)); k.gaze(B.clone().addScaledVector(Z, -1.1).addScaledVector(R, -0.55).add(V(0, 0.30, 0)), at(t, 7.35, 7.9) * (1 - at(t, TURN, TURN + 0.32))).gaze(eyeK.clone().addScaledVector(R, 0.9).addScaledVector(Z, -0.62).add(V(0, -0.20, 0)), at(t, TURN, TURN + 0.32)); // 停在侧脸：脸朝小猴，不正对镜头
    // 埋着头不敢看他；被说中了，肩膀抖两下，才转过去看
    k.mood('平静').mood('愣', win(t, TREAD, TREAD + 0.35, 0.05, 0.2)).mood('憋笑', at(t, 6.9, 7.5)).mood('笑眼', at(t, PU - 0.10, PU + 0.06)).expr({ open: 0.5, smile: 1.0, pucker: 0, brow: 1.1 }, at(t, PU - 0.01, PU + 0.09)).expr({ pucker: 0.95 }, off * (1 - at(t, PU - 0.01, PU + 0.05)))
      .expr({ blink: at(t, 1.6, 1.9) * (1 - at(t, OFF - 0.06, OFF + 0.10)) }); if (cov > 0) { const ha = at(t, PU - 0.06, PU + 0.06); k.X.innerUp = lerp(16 * cov, 7, ha); k.crescent(lerp(lerp(1, 0.80, off), 1, ha)); if (ha > 0) k.wink('L', 0.9 * ha).wink('R', 0.9 * ha); } /* 噗出来那一下两只眼笑没了：留着缝，就成了从眼角斜着瞟人 */ // 黑里一直闭着眼；手拿开的时候眼睛才弯弯地睁开
    k.ears(-6 + 30 * ouch).lean([6 + 5 * at(t, Q3.at - 0.1, Q3.at + 0.4) - 12 * ouch + 9 * puff, 0, -3 * at(t, 2.4, 3.0)]).spine([22 - 10 * ouch + 10 * cov + 4 * puff + 7 * shr, 0, 3 * gg * cov]).head({ pitch: 9 * cov * (1 - off) + 2 * puff - 8 * ouch + 5 * shr - 11 * at(t, PU, PU + 0.2), roll: -5 * at(t, PU, PU + 0.25) });
    k.hips([0.008 * gg * cov, -0.84 + 0.03 * ouch + 0.012 * Math.abs(gg) * cov + 0.026 * shr, -0.22]); k.arm('L', { p: gnd(on(DARK.seat).addScaledVector(Z, 0.20).addScaledVector(R, 0.02), 0.07), space: 'world', pole: [0.8, 0.1, -0.6], fingers: [0.5, -0.5, -0.3], palm: [0, -0.95, 0.2], hand: 'relax' }, at(t, 7.1, 7.7)); hush(k, 'R', cov * (1 - off * 0.55 - 0.45 * at(t, PU, PU + 0.14)), 0.02);
    if (still < 0.5) for (const [w, i] of [[k, 1], [x, 4]]) w.head({ yaw: 1.2 * wob(t * 0.5, i), pitch: 0.9 * wob(t * 0.42, i + 3), roll: 1.0 * wob(t * 0.36, i + 6) }); else { k.alive(0); x.alive(0); } // 坐着的人不能用 idle()：它会把重心抬回站姿
    // 尾巴抽走时带起一小撮沙；他憋不住那一下，也喷起一点
    c.fx('dust', { key: 'a', pos: gnd(A1, 0.05), at: YANK, n: 26, area: 0.10, speed: [0.5, 1.9], size: [0.08, 0.20], colors: [0x5a5f66, 0x4a5058, 0x3a4048], k: 0.55 });
    c.say(x, '小猴'); c.say(k, '悟空');
    if (day) c.shadow([1, 1, 0], 9); else {
      // 黑里只剩两道冷边、地上一层微光、小猴眼里两粒亮；“你在笑”起，托脸的光一秒里抬上来，观众和小猴一起看见他憋成什么样
      const lit = at(t, Q4.at, Q4.at + 1.0, 'io'); night(c, { at: [k, x], deep: DARK.deep, right: DARK.right, lv: lerp(0.85, 1.15, lit), hero: lerp(0.7, 0.08, lit) }); c.shadow([1, 0.8, 1.2], 2.2); k.faceLight(lit, 0.05 * lit); k.tint(0x2c4a80, 0.88 * (1 - at(t, Q4.at, Q4.at + 0.7, 'io'))); if (lit < 0.02) k.hide('eyeL', 'eyeR'); x.tint(0x4a6494, 0.80 * (1 - lit)); c.rim({ col: 0xa8c8ff, int: lerp(1.5, 0.5, lit), dir: [-0.55, 0.7, -0.7], p: 2.6 });
      for (const S of ['L', 'R']) { const e = x.point('eye' + S).clone(), cd = V(...DARK.cam.p).sub(e).normalize(); c.fx('lidian', { key: 'yan' + S, p: e.addScaledVector(cd, 0.036).add(V(0, 0.010, 0)), col: 0xcfe2ff, px: 11, k: 1.8 * (1 - 0.8 * lit) * at(t, 1.75, 2.2) * (1 - clamp((x.shut ?? 0) * 1.4)) * clamp(x.dir('head', [0, 0, 1]).dot(cd) * 3 + 0.6) }); }
      // 怀里那撮毛尖从背后单给一点米金的光：和托脸光一起亮起来，抖起来才看得见（黑的时候几乎没有，只剩毛边）
      // 8.1 以前这盏灯先给小猴用：贴在他背后高处的一点冷光，后脑、肩、背、怀里那撮毛的外沿各勾一道短毛边
      if (t >= Q4.at) c.light(3, tp[tp.length - 1].clone().addScaledVector(Z, -0.26).addScaledVector(R, 0.16).add(V(0, 0.02, 0)), 0xffe0b0, 0.50 * at(t, Q4.at, Q4.at + 0.25), 0.6);
      else c.light(3, x.point('chest').clone().addScaledVector(Z, 0.50).addScaledVector(R, 0.16).add(V(0, 0.62, 0)), 0xa8c8ff, 2.6 * (1 - at(t, Q4.at - 0.22, Q4.at)), 1.6);
      c.light(0, [1.28, B.y + lerp(0.34, 0.80, lit), 2.35], 0xe6dcd2, 1.7 * lit, 3.4); // 托脸的光只有这一盏：8.1 以前一点没有，然后从地上慢慢抬起来，两张脸一起亮 c.fade(0.88 * (1 - at(t, DAY, 2.25)));
    }
    c.focus(V(1.05, 0.9, 1.2), 0.10);
  },
  // ———————————————————————————————— 1-3 缺根杆子
  // 0.0–1.9   最底下的小猴，肩头坐着一位，脚丫蹬着他腮帮，还仰着头问“灯为什么老要走？”  看：那只睁不开的眼
  // 1.9–2.95  切到塔半腰停半秒（到 2.42）再往上爬：挠痒的、打哈欠的、手搭凉棚的，三张脸都朝外     看：每只都在使劲，每只都没在使劲
  // 2.95–5.28 “等着，给你摘一盏不走的。”先低头许愿，再两手一前一后往外送竹竿   看：他的脸；越弯越厉害、越来越抖的竿子头
  // 5.34      竹竿断。半拍的静
  // 5.6–5.8   满塔一起往下看                          看：十几双圆眼睛
  // 5.8–6.42  左（5.94）、右（6.22）、左（6.45）            看：塔尖上那位
  // 6.42–7.03 塌；机位跟着倒地
  //           从断到塌，半截竹竿一直攥在右手里；他坐进猴堆（7.03），尘土盖过来，身子陷下去
  // 7.22–8.41 尘土里顶出同一条胳膊，举着同一截竹竿，整条衬在天上，“就是缺根杆子。”7.82 点一点   看：竿子头；上面的太阳不着急
  // 8.62      小猴从猴堆里冒出个头；8.90 竖起一只小手，配乐的句号落在这只手上
  '1-3': (t, u, c) => {
    const [Q0, Q1, Q2] = [0, 1, 2].map((i) => c.line(i)), F = V(-0.53, 0, 0.848), R = V(0.848, 0, 0.53), UP = V(0, 1, 0), mk = (o, f, r, h) => o.clone().addScaledVector(F, f).addScaledVector(R, r).addScaledVector(UP, h); // F 朝镜头，R 画面右
    const ASK = 1.92, SNAP = 5.34, WIDE = 5.60, FALL = 6.42, SPEED = 1.5, LAND = FALL + 0.92 / SPEED, NOD = Q2.at + 0.37, ask = t < ASK, wide = t >= WIDE, fall = max(0, t - FALL) * SPEED, heap = fall > 0.92, broke = t >= SNAP;
    const X0 = 1.0, Z0 = -0.2, s0 = c.set('huaguo', { orb: false }), B = V(X0, s0.height(X0, Z0), Z0);
    // 塔顶那一段的机位先算出来：太阳钉在它右上角，竹竿照着太阳伸——人、竿、灯在一条线上
    const TOPA = { p: mk(B, 1.80, -0.62, 3.42), l: mk(B, 0, 0.36, 4.04), fov: 42 }, TOPB = { p: mk(B, 1.62, -0.62, 3.42), l: mk(B, 0, 0.44, 4.00), fov: 43 }, ray = (m, x, y) => { const f = m.l.clone().sub(m.p).normalize(), r = V().crossVectors(f, UP).normalize(), v = V().crossVectors(r, f), k = Math.tan(m.fov * PI / 360); return f.addScaledVector(r, x * k * 2.2).addScaledVector(v, y * k).normalize(); };
    const SUN = wide ? mk(V(), -0.80, 0.16, 0.43).multiplyScalar(76).add(V(X0, 0, Z0)) : TOPB.p.clone().addScaledVector(ray(TOPB, 0.60, 0.66), 76), s = c.set('huaguo', { sunAt: SUN.toArray(), orb: false, ...(!ask && !wide ? { cast: false, bloom: 0.7 } : {}), petals: !ask && t < 2.7 ? 0 : 1 /* 停在塔半腰那半秒不飘花瓣：正好有一片从镜头前糊过去 */ }); c.fog(HAZE); daySky(c, s, SUN, { r: 2.5 });
    const sw = 0.40 * sin(t * 1.7) * (1 - at(t, 5.3, 5.5)) + kf(t, [[5.72, 0], [5.94, -1.0, 'io'], [6.22, 1.05, 'io'], [6.45, -1.4, 'in2']]), gasp = at(t, WIDE + 0.02, WIDE + 0.14);
    // 塔身上有戏的三位，一层一个：挠痒的、打哈欠的、手搭凉棚的，脸都朝外
    if (!ask && !wide) c.light(0, mk(B, 1.25, 0.55, 4.05), 0xffe2c0, 0.9 * at(t, 2.6, 3.0), 3.2); // 脸朝着暗的这一边，托一点光
    const JOB = { 4: 'stackItch', 7: 'stackYawn', 10: 'stackGaze' }, DUR = { stackYawn: 3.4, stackItch: 1.5, stackGaze: 4 };
    const q = c.fx('houqun', { mode: 'tower', pos: B.toArray(), yaw: -32, t, k: 0.6, lean: sw, fall, each: (i, m, o) => {
      if (ask ? m.L > 0 || i === 2 : !wide && (i === 0 || i === 3)) { o.scale = 1e-4; return; } // 画外的、被身子挡死的不画
      if (fall > 0) { if (o.clip !== m.pose) o.clip = m.L ? 'stackDown' : 'base'; return; }
      if (JOB[i]) { o.clip = JOB[i]; o.rate = 0; o.phase = i === 7 ? 0.5 + (t - 2.2) / 3.4 : 0.3 + t / DUR[o.clip]; } // 哈欠掐在镜头路过的那一刻打
      const S3 = ask || wide ? null : { 4: [0.24, -0.33], 7: [0.32, 0.17], 10: [0.27, -0.15] }[i] || (m.L && m.L < 5 ? [min(m.z, -0.06), m.x * 1.3] : null); if (S3) { o.pos = V(...o.pos).addScaledVector(F, S3[0] - m.z).addScaledVector(R, S3[1] - m.x).toArray(); if (JOB[i]) o.yaw = { 4: -20, 7: -34, 10: -18 }[i]; } else if (m.L) o.yaw = -32 + m.yaw * 0.35; /* 半腰那一眼：三位一左一右错开站，谁的腿也不挡谁的脸 */ if (m.L && gasp > 0) { o.clip2 = 'stackDown'; o.mix = gasp; } } });
    // —— 最底下那位：脸上蹬着一只脚，还仰着头问
    const x = kid(c).at(q.base).turn(q.baseYaw).floor(B.y).pose('houBase').mood('盼'), xe = x.point('eye').clone();
    if (!heap) x.gaze(mk(xe, 0.8, -0.15, 0.75), 1, { head: 0.55 }).head({ roll: -12 }).wink('L', 0.96).expr({ smile: -0.2 }); // 左脸被脚丫蹬扁：头歪着，一只眼睁不开，还是要问
    // —— 塔尖：悟空踮着脚，把竹竿一把一把往太阳那边送
    const LEN = 5.4, STUB = 0.28, RISE = 0.60, T = q.top.clone(), k = wk(c).at(T).floor(T.y).face(mk(T, wide ? 1 : 0.85, wide ? 0.25 : 1, 0)).pose('stand').tilt(q.topTilt[0] * (wide ? 0.4 : 1), 0, q.topTilt[1]);
    // 竿头先够到离太阳一两个直径的地方（4.2），停一口气，自己的分量压上来，越弯越低（4.4–5.3），断
    const feed = at(t, 2.2, 4.15, 'inOut'), droop = at(t, 4.35, 5.32, 'in'), trem = at(t, 3.6, 5.3) ** 2, tail = lerp(1.9, 0.42, feed), h0 = mk(T, 0.13, 0.16, 0.80), dS = (() => { const r = ray(TOPB, 0.47, 0.44); let D = 4.5; for (let n = 0; n < 5; n++) D += LEN - 0.42 - TOPB.p.clone().addScaledVector(r, D).distanceTo(h0); return TOPB.p.clone().addScaledVector(r, D).sub(h0).normalize(); })(), h1 = h0.clone().addScaledVector(dS, 0.36), from = h0.clone().addScaledVector(dS, -tail);
    for (const n of ['hand', 'f_hand']) k.parts?.[n]?.material?.userData?.u?.uTint?.value.set(0.30, 0.17, 0.09, n === 'hand' ? 0.42 : 0);
    k.lean([10, 0, 0]).hips([0, 0.03, 0.05]).leg('LR', { foot: [32, 6] }).mood('得意', broke ? 0 : 1);
    if (!wide) { // 说“等着”的时候脸朝底下那只小的（也就朝着镜头），说完才抬头看灯
      k.gaze(mk(T, 1.5, 0.25, 0.55)).gaze(mk(T, 0.55, 1.7, 2.0), at(t, Q1.at + 1.35, Q1.at + 1.75), { head: 0.6, chest: 0.05 }); if (broke) k.gaze(mk(h1, 0.45, 0.55, 0.15)).mood('愣');
      k.hold(GAN, 'R', { mode: 'free', pos: from, dir: dS, len: LEN, grip: tail / LEN, two: (tail + 0.36) / LEN }); // 两手一前一后，真握着
      const live = broke ? 0 : 1, bend = UP.clone().multiplyScalar(live * (-(0.04 + 0.05 * feed + 0.50 * droop) + (0.008 + 0.05 * trem) * sin(t * 27))).addScaledVector(R, live * 0.02 * trem * sin(t * 21));
      c.fx('huaguo_gan', { from, dir: dS, len: LEN, r: 0.030, bend, sway: 0, cut: [(tail - 0.42) / LEN, broke ? STUB : 1] }); // 还没送出去的那截藏在胯后，不从身前斜穿过去
    } else if (!heap) { // 断剩的半截一直攥在右手里：塔晃它也晃，人掉下去它跟着掉
      k.mood('愣').gaze(mk(B, 1.6, 0, 0), at(t, WIDE + 0.02, WIDE + 0.14));
    }
    if (broke && t < 6.6) { const f = t - SNAP, p = from.clone().addScaledVector(dS, 0.6 * f).add(V(0, 0.5 * f - 4.9 * f * f, 0)); c.fx('huaguo_gan', { key: 'tip', from: p, dir: dS.clone().add(V(0, -1.3 * f, 0)), len: LEN, r: 0.030, bend: UP.clone().multiplyScalar(-0.54 * exp(-f * 9) * cos(f * 40)), cut: [STUB, 1] }); }
    if (wide) {
      const e = clamp(fall / 0.92) ** 1.6, sink = at(t, LAND, LAND + 0.18, 'out'), gone = t > LAND + 0.18, up = at(t, LAND + 0.19, LAND + 0.46, 'back'), nod = hit(t, NOD, 7) * at(t, NOD - 0.08, NOD) + 0.8 * hit(t, NOD + 0.27, 6) * at(t, NOD + 0.19, NOD + 0.27);
      const dH = UP.clone().addScaledVector(R, 0.34 + 0.40 * nod).addScaledVector(F, -0.12 - 0.2 * nod).normalize(); // 最后朝哪儿：往太阳那边斜
      { // 一屁股坐进猴堆里，还愣着，接着往下陷；尘土盖过来。从头到尾是同一条胳膊、同一截竿：陷下去以后只藏掉身子，胳膊再从尘土里顶上来
        const open = at(t, WIDE, WIDE + 0.12), fl = sin(t * 13) * at(t, 5.72, 5.9) * (1 - e);
        const P = T.clone().lerp(mk(q.heap, -0.05, 0.20, -0.56 - 0.38 * sink + RISE * up - 0.05 * nod), e); k.at(P).arm('R', { p: [0.88, 0.02 + 0.10 * fl, 0.12], pole: [0.6, -0.6, -0.3] }).arm('L', { p: [0.84, 0.30 - 0.22 * fl, 0.10], pole: [0.6, -0.5, -0.5], hand: 'palm' }, open).pose('houSit', 0.7 * e);
        k.arm('R', { p: mk(P, 0.10, -0.40, 0.96), space: 'world', pole: [1, -0.6, 0.2] }, at(e, 0, 0.6, 'io')); // 人往下掉，手往上举
        const dW = UP.clone().multiplyScalar(0.42 - 0.28 * sw).addScaledVector(R, -0.85).lerp(dH, e).normalize(); // 塔往哪边歪，他就拿竿子往哪边找平衡
        if (gone) { const S = mk(q.heap, 0.05, 0.10, lerp(-0.75, -0.16, up) - 0.05 * nod); k.arm('R', { p: [0.05, 1, 0] }).arm('L', { p: [0.05, -1, 0] }); k.at(P.add(S).sub(k.point('armR'))); k.arm('R', { p: S.clone().addScaledVector(UP, 0.84).addScaledVector(R, -0.34 + 0.10 * nod), space: 'world', pole: [1, -0.4, 0.1], fingers: [-1, 0.2, 0], palm: [0, 0, -1] }); } // 肩膀埋在猴堆里头（露出来就是一个尖头断口）；胳膊往左斜、竹竿往右斜，手背朝镜头，才看得出是一只手攥着竿
        k.floor(T.y - 40).hold(GAN, 'R', { aimW: dW, len: LEN, grip: 0.24 / LEN });
        if (gone) k.hide(...Object.keys(k.parts), ...Object.keys(k.strands)).show('uarm', 'farm', 'f_uarm', 'f_farm', 'hand', 'f_hand', 'nail'); // 只剩一条胳膊
      }
      k.resolve?.();
      const b0 = k.tip(0).clone(), d0 = k.tip(1).clone().sub(b0).normalize(); c.fx('huaguo_gan', { from: b0, dir: d0, len: LEN, r: 0.030, cut: [0, STUB] });
    }
    if (heap) x.at(mk(B, 0.42, 0.74, -0.62 + 0.62 * at(t, 8.48, 8.82, 'back'))).pose('houSit').mood('好奇').gaze(mk(B, 2.0, 0.55, 1.15), 1).head({ roll: 10 }).arm('R', { p: [0.10, 0.92, 0.12], pole: [1, -0.3, 0.2], fingers: [0, 1, 0.1], palm: [0, 0, 1], hand: 'palm' }, at(t, 8.76, 8.94, 'back')); // 最后他才从土里冒出个头，竖起一只手
    c.fx('dust', { key: 'e', pos: mk(B, 0.55, 0.05, 0.1), at: LAND - 0.30, n: 46, area: 0.5, speed: [0.4, 1.8], size: [0.35, 0.8], colors: [0xb09a7a, 0x9a8a72, 0x8a8074], k: 0.7 });
    c.fx('dust', { key: 'd', pos: mk(B, 0.2, 0, 0.1), at: LAND - 0.08, n: 60, area: 0.9, speed: [0.6, 2.4], size: [0.35, 0.8], colors: [0xb09a7a, 0x9a8a72, 0x8a8074], k: 0.6 });
    if (ask) {
      x.arm('L', { p: [0.34, -0.86, 0.10], pole: [1, -0.2, -0.4], hand: 'relax' }); // 这只手垂着，让出肩头那位的脚丫
      c.fx('houqun', { list: [{ pos: mk(xe, -0.18, 0.325, -0.17), yaw: -104, tint: 0xd2b496, clip: 'dengLian', scale: 0.80, phase: t / 1.6 }] });
      k.root.visible = false; const w = 0.01 * sin(t * 9); cv(c, { p: mk(xe, 1.42, -0.06 + w, 0.06), l: mk(xe, 0, 0.10 + w, 0.05), fov: 30 });
    } else if (!wide) {
      if (t < 2.4) k.hide(...['f_head', 'f_trunk', 'f_tuft', 'f_tail', 'f_hand'].filter((n) => k.parts?.[n] || k.strands?.[n])); // 他还在画外：毛先不画，身子留着投影
      const z = at(t, 3.0, 5.3, 'io'), up = kf(t, [[ASK, 0], [2.42, 0.03, 'lin'], [3.02, 1, 'io']]); // 先在半腰停半秒，看清那三位都在干什么，再一口气爬到顶
      cv(c, mixCam({ p: mk(B, 3.0, -0.25, 1.45), l: mk(B, 0, 0.30, 1.49), fov: 31 }, mixCam(TOPA, TOPB, z), up));
    } else {
      const dn = at(t, FALL, LAND, 'in2'), pu = at(t, LAND + 0.2, 9.3, 'io'); const bk = at(t, 5.74, 6.12, 'inOut'), p = mk(B, lerp(lerp(lerp(3.8, 5.4, bk), 2.9, dn), 2.35, pu), lerp(lerp(-0.5, 1.45, dn), 1.1, pu), 0); p.y = s.height(p.x, p.z) + lerp(lerp(1.9, 0.95, bk), 0.24, dn); cv(c, { p, l: mk(B, 0, 0.45 + 0.35 * sw * (1 - dn), lerp(lerp(3.26, 2.66, bk), 1.06 + 0.16 * pu, dn)), fov: 50, roll: 0.05 * sw * (1 - dn) - 0.22 * win(t, LAND - 0.25, LAND + 0.7, 0.22, 0.6) }); c.shake(0.22 * hit(t, LAND, 5) * (t > LAND));
    }
    c.clip(0.06, 900); c.shadow([B.x, 2.2, B.z], 4.5); c.focus(ask ? x.point('eye') : wide ? mk(B, 0.4, 0, 1) : k.point('eye'), ask ? 0.8 : 0.15); c.hand(0.01);
    c.say(x, '小猴'); c.say(k, '悟空');

  },
};
