// 第一幕　就这一盏：1-1、1-2、1-3。观众要在这三镜里爱上这座山和这两只猴
import * as THREE from 'three';
import { V, at, kf, hit, win, lerp, clamp, smooth, wob, hash } from '../lib/util.js';
import '../sets/huaguo.js';
import { waterfall } from '../sets/kit/nature.js';
import { defineFx } from '../engine/registry.js';
import '../fx/index.js';
import '../cast/wukong.js';
import '../cast/xiaohou.js';
import '../cast/houqun.js';
import { wk, kid, ride, nieHand, pov, cv, mixCam, camSeq, idle, blink, giggle, gapOf, FACE_PARTS } from './common.js';

const { sin, cos, exp, max, min, PI } = Math, add = (p, x, y, z) => V(p.x + x, p.y + y, p.z + z);
/** 站在山顶看后山：空气里多一层水色，远峰才退得开 */
const HAZE = { col: 0x44606c, dens: 0.0062, max: 0.6 };

/** 山顶也看得见的一道水：从肩峰的石壁上挂下来，落进平台边的水潭。{ day 0..1 天光, k 有没有水 }。布景里那条大瀑布在平台底下，人在山顶拍不着，而“瀑布声＝家”得看得见 */
defineFx('a1_pubu', () => {
  const w = waterfall({ w: 2.0, h: 9.5, out: 1.1, bow: 0.12, freq: 1.5, dens: 0.6, layers: 3, steps: [[0.42, 0.35]], seed: 5, spread: 1.35, amb: 0.5, mist: 0.6, mistSize: 2.6, segs: 30 });
  const L0 = V(0.055, 0.12, 0.17), H0 = V(0.3, 0.42, 0.5);
  return { root: w.root, set({ day = 1, k = 1, p = [-11.5, 8, -11], yaw = 40 } = {}) { w.root.position.set(...p); w.root.rotation.y = yaw * PI / 180; w.u.uAmbL.value.setRGB(L0.x * day, L0.y * day, L0.z * day); w.u.uAmbH.value.setRGB(H0.x * day, H0.y * day, H0.z * day); w.set({ alpha: k, mist: day * k }); } };
});

/** 骑稳：悟空换了大头以后，照 ride 的位置坐会把他的脸挡在怀里。这里往后、往上挪一点，两腿从他脖子两边垂到胸前 */
const sitOn = (k, x, back = 0.12, up = 0.13) => { const n = ride(k, x), y = k.w.yaw; x.at(n.x - sin(y) * back, n.y - 0.27 + up, n.z - cos(y) * back).pose({ legL: { p: [0.42, 0.30, 0.62], pole: [0.7, 0.5, 1], foot: [30, 6], air: 1 }, legR: { p: [0.42, 0.28, 0.62], pole: [0.7, 0.5, 1], foot: [30, 6], air: 1 } }); return n; };
/** 小猴的左手揪着他额顶那撮毛当缰绳。两个人的动作都写完再调用 */
const hair = (k, x, k1 = 1) => { const p = k.point('eye').clone(), f = k.dir('head', [0, 0, 1]), l = k.dir('head', [1, 0, 0]), h = k.dir('head', [0, 1, 0]); x.arm('L', { p: p.addScaledVector(f, -0.03).addScaledVector(l, 0.075).addScaledVector(h, 0.15), space: 'world', pole: [1, -0.2, -0.3], fingers: [-0.45, -0.5, 0.75], palm: [-0.2, -0.95, -0.1], hand: 'grip' }, k1); };

/** 最安全的那个黑：1-2 与 8-8 用同一套站位和机位。big / small 是 [x, z]（脚下地面自己取高），yaw 是朝向（度，0 朝镜头 +z，正往画右）。机位彻底固定 */
/** 把世界方向换成手指朝向 / 掌心朝向要的那套坐标（跟着胸口走，左右手镜像） */
const loc = (w, v, side) => { const m = side === 'L' ? 1 : -1; return [m * v.dot(w.dir('chest', [1, 0, 0])), v.dot(w.dir('chest', [0, 1, 0])), v.dot(w.dir('chest', [0, 0, 1]))]; };
/** 一只手捂住嘴：wrist 停在嘴前一掌远，手指斜着横过去 */
const hush = (w, side, q, off = 0) => { if (q <= 0) return; const f = w.dir('head', [0, 0, 1]), l = w.dir('head', [side === 'L' ? -1 : 1, 0, 0]), h = w.dir('head', [0, 1, 0]), fin = l.clone().multiplyScalar(0.80).addScaledVector(h, 0.55).addScaledVector(f, 0.10), mouth = w.point('eye').clone().addScaledVector(h, -0.085).addScaledVector(f, 0.075 + off); w.arm(side, { p: mouth.addScaledVector(fin, -0.095), space: 'world', pole: [1, -0.9, 0.1], fingers: loc(w, fin, side), palm: loc(w, f.clone().negate(), side), hand: 'relax' }, q); };
export const DARK = {
  cam: { p: [2.03, 1.05, 4.4], l: [0.985, 0.77, 1.18], fov: 25.5 }, // 看向画深处偏左 18 度：瀑布、石卵在左，桃树在右
  big: [0.68, 1.39], bigYaw: 36, small0: [2.04, 0.95], small: [1.263, 1.179], seat: [1.06, 1.10], smallYaw: -50,
  right: [0.951, 0, -0.309], deep: [-0.309, 0, -0.951], // 画面右、画面深处（世界坐标，好在两人之间摆尾巴、摆光）
};

export default {
  '1-1': (t, u, c) => {
    const s = c.set('huaguo', {}), A = s.anchors, L0 = c.line(0), L1 = c.line(1), cut1 = 1.45, cut2 = 2.5, cut3 = L0.end + 0.10, NIPT = 3.12;
    if (t < cut1) {
      const q = at(t, -0.2, 2.4, 'out'); cv(c, mixCam({ p: [-98, -4, 47], l: [0, -6, -25], fov: 46 }, { p: [-62, 3, 34], l: [-7, -4, -18], fov: 45 }, q)); c.clip(2, 1500); c.shadow([2, -25, -5], 62); c.key({ dir: s.FAR_KEY, int: 8.5 }); c.post({ exposure: 1.5 });
      return;
    }
    c.fog(HAZE); const D = A.duo, sub = t < cut3 && t >= cut2, front = t >= cut3, EL = front ? V(D.x + 6.7, 9.5, D.z + 13.5) : A.sun, T3 = cut3;
    const k = wk(c).at(D).face(EL).pose('stand').floor(D.y), x = kid(c); c.fx('a1_pubu', {});
    c.fx('houqun', { list: [[-7.6, -5.4, 20, 'splash'], [-8.3, -4.5, 160, 'splash'], [-6.9, -6.3, 290, 'squat'], [-7.9, -6.6, 40, 'splash'], [-5.6, -5.8, 220, 'cheer']].map(([X, Z, yaw, clip]) => ({ pos: [X, s.height(X, Z), Z], yaw, clip })) });
    if (!front) {
      k.gaze(EL, 1, { head: 0.8 }); const n = sitOn(k, x); x.gaze(EL); const e0 = x.point('eye').clone(), kUp = at(t, 1.5, 2.1), shut = at(t, NIPT - 0.05, NIPT + 0.07) * (1 - at(t, L0.at + 0.12, L0.at + 0.5)), G = nieHand(x, A.sun, { k: kUp, nip: 0.12 * at(t, 2.75, 2.95) * (1 - shut) + shut }); x.wink('L', at(t, 1.62, 1.78)); hair(k, x);
      if (sub) {
        // 缝和光的连线钉死不动，动的只是手：从右下探上来 → 屏住 → 捏 → 空的 → 松开看看
        const d = A.sun.clone().sub(G).normalize(), r = V().crossVectors(d, V(0, 1, 0)).normalize(), v = V().crossVectors(r, d), come = 1 - at(t, cut2 - 0.02, 2.88, 'out3'), hold = at(t, 2.78, 2.92) * (1 - at(t, NIPT + 0.1, NIPT + 0.3)), slack = at(t, L0.at + 0.2, L0.at + 0.62);
        x.arm('R', { p: x.point('handR').clone().addScaledVector(r, -0.0030 + 0.030 * come + 0.0012 * (1 - hold) * wob(t * 2.1, 3) + 0.004 * slack).addScaledVector(v, 0.0062 - 0.056 * come + 0.0012 * (1 - hold) * wob(t * 1.8, 5) - 0.014 * slack + 0.002 * hit(t, NIPT, 9)), space: 'world', pole: [0.5, -1, 0] }, 1);
        k.root.visible = false; pov(c, x, A.sun, G); c.focus(G, 0.1); c.shadow([n.x, n.y + 0.2, n.z], 0.9); c.hand(0.0015); s.set({ air: 0.42, sunR: 1.75 }, c); c.post({ exposure: 0.84, vig: 0.40, con: 1.1, sat: 1.25 }); c.fill({ int: 0.5 }); c.hemi({ int: 0.7 }); c.fog({ dens: 0.003 }); }
      else { const q = at(t, cut1 - 0.2, cut2 + 0.1, 'inOut'), m = e0.clone().lerp(G, 0.35); c.orbit([m.x, m.y - lerp(0.16, 0.05, q), m.z], lerp(1.9, 1.35, q), lerp(-2.35, -1.6, q), lerp(-0.05, -0.08, q), lerp(30, 26, q)); c.clip(0.06, 900); c.focus(x.point('eye'), 0.45); c.shadow([n.x, n.y - 0.3, n.z], 2.2); }
    } else {
      const show = at(t, T3 + 0.08, T3 + 0.42), open = at(t, T3 + 0.40, T3 + 0.56, 'back'), back = at(t, L1.at + 0.45, L1.at + 1.0), one = at(t, L1.at + 1.98, L1.at + 2.22, 'back'), pt = kf(t, [[L1.at - 0.22, 0], [L1.at - 0.05, -0.12, 'out'], [L1.at + 0.22, 1.08, 'out'], [L1.at + 0.42, 1]]), look = at(t, L1.at + 2.05, L1.at + 2.55);
      // 悟空：眯着眼看灯 → 斗鸡眼看小猴递到鼻尖前的空手指 → 抬头，伸手一指 → 指头竖起来，“一盏”
      k.spine([-5 * max(0, pt), 3, 0]).hips([0.02, 0, 0]).mood('平静').expr({ squint: 0.35, smile: 0.35, brow: 0.35 }).mood('得意', 0.9 * at(t, L1.at + 1.7, L1.at + 2.1)); idle(k, t, 0.8, 2);
      k.gaze(EL, 1, { head: 0.8 });
      const n = sitOn(k, x), kf0 = k.dir('head', [0, 0, 1]), fe = k.point('eye').clone();
      const near = fe.clone().addScaledVector(kf0, 0.5).addScaledVector(k.dir('head', [1, 0, 0]), -0.42).add(V(0, 0.10, 0)); k.gaze(near, at(t, T3 + 0.30, T3 + 0.45) * (1 - at(t, L1.at - 0.32, L1.at - 0.1)), { head: 0.15 });
      k.arm('R', { p: [0.30, 0.36, 0.78], pole: [1, -0.6, 0], fingers: [0, 0.55, 0.85], palm: [-0.5, -0.8, 0.2], hand: 'point' }, clamp(pt, 0, 1)).arm('R', { p: [0.30, 0.16, 0.56], pole: [1, -0.8, 0], fingers: [0, 1, 0.12], palm: [-0.2, 0, 1], hand: 'point' }, one);
      // 小猴：先看自己的指头，再把空手指递给他看；他一指灯，跟着看灯；“就这一盏”的时候不看灯了，看他
      x.mood('好奇').gaze(EL, at(t, L1.at + 0.1, L1.at + 0.4)); 
      const lean = at(t, L1.at + 2.05, L1.at + 2.9); x.spine([14 + 10 * lean, 0, -20 * lean]).lean([6 + 2 * lean, 0, -12 * lean]).head({ roll: -6 * lean });
      const G = nieHand(x, EL, { k: 1, nip: 1 }), W0 = G.clone();
      x.gaze(gapOf(x).add(V(0, 0.05, 0)), 1 - at(t, L1.at - 0.35, L1.at - 0.12), { head: 0.6 }); x.gaze(add(k.point('eye'), 0.25, 0.05, 0.45), at(t, L1.at - 0.35, L1.at - 0.12) * (1 - at(t, L1.at + 0.12, L1.at + 0.4)), { head: 0.7 }); x.gaze(k.point('eye').clone().addScaledVector(kf0, 0.16).addScaledVector(k.dir('head', [1, 0, 0]), 0.06), look, { head: 0.8 }); x.mood('安心', at(t, L1.at + 2.6, L1.at + 3.1));
      const hb = k.point('eye').clone().addScaledVector(k.dir('head', [0, 1, 0]), 0.15).addScaledVector(k.dir('head', [1, 0, 0]), -0.08).addScaledVector(kf0, 0.0);
x.hand('R', 'palm', open).arm('R', { p: [0.30, 0.02, 0.62], pole: [0.8, -1, 0], fingers: [0.1, 0.35, 0.9], palm: [-0.35, 0.9, -0.3] }, show).arm('R', { p: hb, space: 'world', pole: [1, -0.4, 0.2], fingers: [-0.45, -0.5, 0.75], palm: [-0.2, -0.95, -0.1], hand: 'relax' }, back);
      hair(k, x);
      c.key({ dir: [-0.05, 0.62, 0.85], int: 5.2 }); c.light(0, x.point('eye').clone().addScaledVector(V(1.1, 0.1, 0.9).normalize(), 0.55).add(V(0, -0.12, 0)), 0xffd0a0, 0.55 * look, 1.6);
      const q = at(t, cut3, 8.4, 'io'); cv(c, { p: [n.x + lerp(1.62, 1.22, q), n.y + 0.14, n.z + lerp(0.88, 0.66, q)], l: [n.x - lerp(0.16, 0.10, q), n.y + lerp(0.29, 0.315, q), n.z - 0.08], fov: 28.5 }); c.clip(0.06, 900); c.focus(k.point('eye'), 0.35); c.shadow([n.x, n.y, n.z], 1.4);
    }
    c.say(x, '小猴'); c.say(k, '悟空');
  },
  '1-2': (t, u, c) => {
    const DAY = 1.55, day = t < DAY, SUNP = [3.2, lerp(13.5, 4.5, at(t, -0.6, 1.5, 'lin')), -46], s = day ? c.set('huaguo', { mode: 'dusk', sun: 1 - 0.4 * at(t, 0, 1.5), sunAt: SUNP, sweep: at(t, 0.20, 1.42, 'lin'), sweepFrom: [-14, 0, -5], sweepTo: [5.4, 0, -1.2] }) : c.set('huaguo', { mode: 'night', moteAt: [1.1, 1.0, 2.8] });
    const [Q0, Q1, Q2, Q3, Q4] = [0, 1, 2, 3, 4].map((i) => c.line(i)), R = V(...DARK.right), Z = V(...DARK.deep), on = (p, h = 0) => V(p[0], s.height(p[0], p[1]) + h, p[1]), gnd = (v, h = 0) => V(v.x, s.height(v.x, v.z) + h, v.z);
    const STEP3 = Q2.end + 0.08, TREAD = STEP3 + 0.24, YANK = TREAD + 0.14, FIND = 7.18, HUG = 7.42, PU = Q4.end + 0.46;
    cv(c, DARK.cam); c.clip(0.1, 900);
    if (day) { c.fx('a1_pubu', { day: 0.8 }); c.fx('houqun', { list: [[-7.6, -5.4, 20, 'splash'], [-8.3, -4.5, 160, 'splash'], [-6.9, -6.3, 290, 'squat'], [-4.6, -3.2, 60, 'cheer'], [-2.2, -4.2, 300, 'sit'], [-0.6, -5.6, 200, 'sit2'], [2.0, -3.4, 250, 'scratch']].map(([X, Y, yaw, clip]) => ({ pos: [X, s.height(X, Y), Y], yaw, clip })) }); }
    const B = on(DARK.big), k = wk(c).at(B).face(DARK.bigYaw).pose('houSit').floor(B.y);
    // —— 小猴：看着太阳落下去 → 一黑，缩成一团转过来 → 蹭一步、蹭一步、第三步踩着尾巴 → 低头、弯腰、摸、抱
    const mv = [[Q0.at + 0.62, Q0.at + 0.95], [Q1.end + 0.10, Q1.end + 0.44], [STEP3, TREAD]], adv = (at(t, ...mv[0]) + at(t, ...mv[1])) * 0.33 + at(t, ...mv[2]) * 0.34, going = max(...mv.map(([a, b]) => win(t, a - 0.05, b + 0.08, 0.1)));
    const A0 = on(DARK.small0), A1 = on(DARK.small), hug = at(t, HUG - 0.04, HUG + 0.36), P = gnd(A0.clone().lerp(A1, adv).lerp(on(DARK.seat), hug)), turn = at(t, 1.0, 1.5), x = kid(c).at(P).face(lerp(150, DARK.smallYaw, turn)).pose('houStand').floor(P.y); x.gait('walk', A0.distanceTo(A1) * adv, { arms: 0 }, going);
    const fear = at(t, 1.15, 1.5) * (1 - at(t, HUG, HUG + 0.4)), blind = at(t, Q1.end + 0.25, Q1.end + 0.65) * (1 - at(t, STEP3, STEP3 + 0.2)), jolt = hit(t, YANK, 5) * at(t, YANK, YANK + 0.05), down = at(t, 6.45, 6.8), grope = at(t, 6.72, 7.1) * (1 - at(t, HUG, HUG + 0.42));
    // 尾巴尖抖：和灯抖、星抖是同一个抖法。抖两回，第二回更憋不住
    const G1 = 7.62, G2 = Q4.at + 0.66, gg = t < G2 ? giggle(t, G1) : giggle(t, G2), ge = t < G2 ? giggle.env(t, G1) : giggle.env(t, G2), still = at(t, Q4.end + 0.02, Q4.end + 0.10) * (1 - at(t, PU - 0.01, PU + 0.02)), puff = hit(t, PU, 5) * at(t, PU, PU + 0.05);
    x.mood('盼').mood('怕', fear).hips([0.05, -0.13 - 0.10 * fear * (1 - blind), -0.05]).arm('LR', { p: [-0.02, -0.42, 0.46], pole: [1, -0.6, 0], fingers: [-0.3, 0.7, 0.4], palm: [-0.4, 0, -0.9], hand: 'fist' }, fear * (1 - blind));
    x.arm('L', { p: [0.10, 0.02 + 0.10 * sin(t * 7), 0.90], pole: [1, -0.6, 0], fingers: [0, 0.2, 1], palm: [0, -1, 0.2], hand: 'palm' }, blind).arm('R', { p: [0.16, 0.10 + 0.10 * sin(t * 7 + 2.2), 0.82], pole: [1, -0.6, 0], fingers: [0, 0.2, 1], palm: [0, -1, 0.2], hand: 'palm' }, blind);
    // “在哪儿？”：左右转头找，偏偏不往下看
    const eyeK = k.point('eye').clone(), eyeX = x.point('eye').clone(), sees = 1 - at(t, Q2.at - 0.12, Q2.at + 0.02) * (1 - at(t, Q2.end + 0.06, Q2.end + 0.22)), scan = kf(t, [[Q2.at - 0.12, 0], [Q2.at + 0.12, -62], [Q2.at + 0.30, -58], [Q2.at + 0.52, 30], [Q2.end + 0.06, 22], [Q2.end + 0.26, 0]]);
    x.gaze(V(...SUNP), 1 - at(t, 1.0, 1.2)); x.gaze(eyeK.clone().addScaledVector(R, -0.1), at(t, 1.25, 1.6) * sees).head({ yaw: scan, pitch: -6 * fear + 8 * sin(max(0, t - Q0.at) * 2) * 0 });
    // 踩空、低头看脚、抬一只脚看看
    x.lean([-16 * jolt, 0, 10 * jolt], jolt ? 1 : 0).arm('LR', { p: [0.75, 0.35 + 0.25 * sin(t * 26), 0.15], pole: [0.6, 0, -1], hand: 'palm' }, win(t, YANK + 0.02, YANK + 0.55, 0.06, 0.25));
    const feet = P.clone().addScaledVector(R, -0.05); x.gaze(feet.clone().addScaledVector(R, -0.28), down * (1 - at(t, HUG + 0.1, HUG + 0.45)));
    x.pose('houGrope', grope).pose('houSit', hug).leg('L', { p: [0.16, 0.20, 0.20], pole: [0.7, 0.2, 1], foot: [-10, 20], air: 1 }, win(t, 6.40, 6.78, 0.12, 0.14));
    // 尾巴：平常摊在地上，尖儿伸到小猴脚底下 → “嗖”地抽走，卷在半空 → 又忍不住落回他手边 → 被整个抱住
    const side = B.clone().addScaledVector(R, 0.22).addScaledVector(Z, 0.20), foot = gnd(A1.clone().addScaledVector(R, -0.02).addScaledVector(Z, -0.03), 0.035), lay = [gnd(side, 0.05), gnd(side.clone().lerp(foot, 0.5).addScaledVector(Z, -0.02), 0.035), foot, gnd(foot.clone().addScaledVector(R, 0.16), 0.03)];
    const up = [side.clone().add(V(0, 0.10, 0)), side.clone().addScaledVector(R, 0.14).add(V(0, 0.34, 0)), side.clone().addScaledVector(R, 0.10).add(V(0, 0.62, 0)), side.clone().addScaledVector(R, -0.06).add(V(0, 0.74, 0))];
    const tease = gnd(A1.clone().addScaledVector(R, -0.24), 0.04), bait = [gnd(side, 0.05), gnd(side.clone().lerp(tease, 0.6).addScaledVector(Z, -0.05), 0.04), tease, tease.clone().addScaledVector(R, 0.04).add(V(0, 0.12 + 0.04 * sin(t * 9), 0))];
    const chest = x.point('chest').clone(), fx1 = x.dir('chest', [0, 0, 1]), tipP = chest.clone().addScaledVector(fx1, 0.15).add(V(0, 0.15, 0)).addScaledVector(R, 0.05 * gg).addScaledVector(Z, 0.03 * gg), held = [gnd(side.clone().addScaledVector(R, -0.10).addScaledVector(Z, 0.05), 0.10), side.clone().lerp(chest, 0.66).add(V(0, -0.08, 0)), chest.clone().addScaledVector(fx1, 0.125).add(V(0, -0.09, 0)), chest.clone().addScaledVector(fx1, 0.125).add(V(0, 0.03, 0)).addScaledVector(R, 0.012 * gg), tipP];
    const mix = (a, b, q) => a.map((v, i) => v.clone().lerp(b[i], q)); let tp = lay; const kY = at(t, YANK, YANK + 0.13, 'out'), kB = at(t, 6.35, 6.95), kH = at(t, FIND, HUG + 0.36); tp = mix(tp, up, kY); tp = mix(tp, bait, kB); if (kH > 0) tp = mix([...tp.slice(0, 3), tp[2].clone().lerp(tp[3], 0.5), tp[3]], held, kH); k.tailTo(tp);
    // —— 抱住：两臂环着尾巴，脸贴上去；尾巴一抖，他也跟着抖
    x.arm('L', { space: 'mid', p: [0.04, -0.10, 0.44], pole: [1, -0.6, 0], fingers: [-0.9, 0.3, 0.2], palm: [0, 0, -1], hand: 'grip' }, hug).arm('R', { space: 'mid', p: [0.03, -0.30, 0.42], pole: [1, -0.6, 0], fingers: [-0.9, 0.3, 0.2], palm: [0, 0, -1], hand: 'grip' }, hug);
    x.gaze(add(tp[tp.length - 1], 0, 0.02, 0), win(t, HUG + 0.3, Q4.at + 0.55, 0.2, 0.15), { head: 0.45 }).gaze(eyeK, at(t, Q4.at + 0.66, Q4.at + 0.86)); x.head({ roll: 9 * at(t, Q4.at + 0.7, Q4.at + 1.0) + 2.2 * gg * hug, yaw: 2.5 * gg * hug }).spine([0, 7 * gg * hug, 5 * gg * hug], 0.5 * hug * min(1, ge * 3)); x.mood('好奇', hug);
    // —— 悟空：慢慢转过脸 → “在。” → 被踩得一激灵 → 装没事 → 捂嘴憋着，肩膀直抖 → 噗
    const cov = at(t, 7.5, 7.95), ouch = hit(t, TREAD, 6) * at(t, TREAD, TREAD + 0.05);
    k.gaze(V(...SUNP), 0.5 * (1 - at(t, 1.2, 1.8)), { chest: 0 }); k.gaze(eyeX, at(t, 2.35, 2.85)); k.mood('平静').mood('愣', win(t, TREAD, TREAD + 0.35, 0.05, 0.2)).mood('憋笑', at(t, 6.9, 7.5));
    k.ears(-6 + 30 * ouch).lean([6 + 5 * at(t, Q3.at - 0.1, Q3.at + 0.4) - 12 * ouch + 16 * puff, 0, -3 * at(t, 2.4, 3.0)]).spine([22 - 10 * ouch + 10 * cov + 12 * puff, 0, 3 * gg * cov]).head({ pitch: 9 * cov + 14 * puff - 8 * ouch });
    k.hips([0.008 * gg * cov, -0.84 + 0.03 * ouch + 0.012 * Math.abs(gg) * cov, -0.22]); k.arm('L', { p: k.point('kneeL').clone().add(V(0, 0.05, 0)), space: 'world', pole: [1, -0.2, -0.3], fingers: [-0.35, -0.5, 0.8], palm: [0, -0.9, -0.4], hand: 'relax' }, at(t, 6.3, 6.9)); hush(k, 'R', cov * (1 - 0.8 * puff));
    if (still < 0.5) for (const [w, i] of [[k, 1], [x, 4]]) w.head({ yaw: 1.2 * wob(t * 0.5, i), pitch: 0.9 * wob(t * 0.42, i + 3), roll: 1.0 * wob(t * 0.36, i + 6) }); else { k.alive(0); x.alive(0); } // 坐着的人不能用 idle()：它会把重心抬回站姿
    // 尾巴抽走时带起一小撮沙；他憋不住那一下，也喷起一点
    c.fx('dust', { key: 'a', pos: gnd(A1, 0.05), at: YANK, n: 26, area: 0.10, speed: [0.5, 1.9], size: [0.08, 0.20], colors: [0x5a5f66, 0x4a5058, 0x3a4048], k: 0.55 });
    c.say(x, '小猴'); c.say(k, '悟空');
    if (day) c.shadow([1, 1, 0], 9); else {
      c.shadow([1, 0.8, 1.2], 2.2); c.fade(0.88 * (1 - at(t, DAY, 2.25))); c.rim({ col: 0x9fc0f0, int: 0.5, dir: [-0.55, 0.7, -0.7], p: 2.2 }); c.key({ dir: [-0.75, 0.55, -0.6], int: 0.3 });
      c.light(1, B.clone().addScaledVector(Z, 1.15).addScaledVector(R, 0.05).add(V(0, 1.45, 0)), 0x9fc4ff, 8, 7); c.light(2, A1.clone().addScaledVector(Z, 0.95).addScaledVector(R, 0.35).add(V(0, 1.15, 0)), 0x9fc4ff, 4.5, 5); c.light(0, [1.32, B.y + 0.62, 1.62], 0x9fc4ff, 0.20, 2.5);
    }
    c.focus(V(1.05, 0.9, 1.2), 0.10); if (!day) c.post({ exposure: 1.7 }); if (!day) { c.post({ exposure: 4 }); if (t % 0.1 < 0.03 ) cv(c, { p: [1.7, 1.6, 2.6], l: [0.95, 0.35, 1.2], fov: 30 }); } /*CU*/
  },
  '1-3': (t, u, c) => { c.set('huaguo', {}); },
};
