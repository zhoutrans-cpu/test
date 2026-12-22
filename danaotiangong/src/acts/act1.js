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

export default {
  '1-1': (t, u, c) => {
    const s = c.set('huaguo', {}), A = s.anchors, L0 = c.line(0), L1 = c.line(1), cut1 = 1.45, cut2 = 2.5, cut3 = L0.end + 0.10;
    if (t < cut1) {
      const q = at(t, -0.2, 2.4, 'out'); cv(c, mixCam({ p: [-98, -4, 47], l: [0, -6, -25], fov: 46 }, { p: [-62, 3, 34], l: [-7, -4, -18], fov: 45 }, q)); c.clip(2, 1500); c.shadow([2, -25, -5], 62); c.key({ dir: s.FAR_KEY, int: 8.5 }); c.post({ exposure: 1.5 });
      return;
    }
    c.fog(HAZE); const D = A.duo, sub = t < cut3 && t >= cut2, front = t >= cut3, EL = front ? V(D.x + 6.7, 9.5, D.z + 13.5) : A.sun, T3 = cut3;
    const k = wk(c).at(D).face(EL).pose('stand').floor(D.y), x = kid(c); c.fx('a1_pubu', {});
    c.fx('houqun', { list: [[-7.6, -5.4, 20, 'splash'], [-8.3, -4.5, 160, 'splash'], [-6.9, -6.3, 290, 'squat'], [-7.9, -6.6, 40, 'splash'], [-5.6, -5.8, 220, 'cheer']].map(([X, Z, yaw, clip]) => ({ pos: [X, s.height(X, Z), Z], yaw, clip })) });
    if (!front) {
      k.gaze(EL, 1, { head: 0.8 }); const n = sitOn(k, x); x.gaze(EL); const e0 = x.point('eye').clone(), kUp = at(t, 1.5, 2.1), G = nieHand(x, A.sun, { k: kUp, nip: 0 }); x.wink('L', at(t, 1.62, 1.78)); hair(k, x);
      if (sub) { k.root.visible = false; pov(c, x, A.sun, G); c.focus(G, 0.1); c.shadow([n.x, n.y + 0.2, n.z], 0.9); c.hand(0.0015); }
      else { const q = at(t, cut1 - 0.2, cut2 + 0.1, 'inOut'), m = e0.clone().lerp(G, 0.35); c.orbit([m.x, m.y - lerp(0.16, 0.05, q), m.z], lerp(1.9, 1.35, q), lerp(-2.35, -1.6, q), lerp(-0.05, -0.08, q), lerp(30, 26, q)); c.clip(0.06, 900); c.focus(x.point('eye'), 0.45); c.shadow([n.x, n.y - 0.3, n.z], 2.2); }
    } else {
      const show = at(t, T3 + 0.08, T3 + 0.42), open = at(t, T3 + 0.40, T3 + 0.56, 'back'), back = at(t, L1.at + 0.45, L1.at + 1.0), one = at(t, L1.at + 1.98, L1.at + 2.22, 'back'), pt = kf(t, [[L1.at - 0.22, 0], [L1.at - 0.05, -0.12, 'out'], [L1.at + 0.22, 1.08, 'out'], [L1.at + 0.42, 1]]), look = at(t, L1.at + 2.05, L1.at + 2.55);
      // 悟空：眯着眼看灯 → 斗鸡眼看小猴递到鼻尖前的空手指 → 抬头，伸手一指 → 指头竖起来，“一盏”
      k.spine([-5 * max(0, pt), 3, 0]).hips([0.02, 0, 0]).mood('平静').expr({ squint: 0.35, smile: 0.35, brow: 0.35 }).mood('得意', 0.9 * at(t, L1.at + 1.7, L1.at + 2.1)); idle(k, t, 0.8, 2);
      k.gaze(EL, 1, { head: 0.8 });
      const n = sitOn(k, x), kf0 = k.dir('head', [0, 0, 1]), fe = k.point('eye').clone();
      const near = fe.clone().addScaledVector(kf0, 0.24).add(V(0, 0.05, 0)); k.gaze(near, at(t, T3 + 0.30, T3 + 0.45) * (1 - at(t, L1.at - 0.32, L1.at - 0.1)), { head: 0.15 });
      k.arm('R', { p: [0.30, 0.36, 0.78], pole: [1, -0.6, 0], fingers: [0, 0.55, 0.85], palm: [-0.5, -0.8, 0.2], hand: 'point' }, clamp(pt, 0, 1)).arm('R', { p: [0.30, 0.16, 0.56], pole: [1, -0.8, 0], fingers: [0, 1, 0.12], palm: [-0.2, 0, 1], hand: 'point' }, one);
      // 小猴：先看自己的指头，再把空手指递给他看；他一指灯，跟着看灯；“就这一盏”的时候不看灯了，看他
      x.mood('好奇').gaze(EL, at(t, L1.at + 0.1, L1.at + 0.4)); 
      const lean = at(t, L1.at + 2.05, L1.at + 2.9); x.spine([14 + 24 * show * (1 - back) + 10 * lean, 0, -20 * lean]).lean([6 + 10 * show * (1 - back) + 2 * lean, 0, -12 * lean]).head({ roll: -6 * lean });
      const G = nieHand(x, EL, { k: 1, nip: 1 }), W0 = G.clone();
      x.gaze(gapOf(x), 1 - at(t, L1.at + 0.1, L1.at + 0.4)); x.gaze(k.point('eye').clone().addScaledVector(kf0, 0.16).addScaledVector(k.dir('head', [1, 0, 0]), 0.06), look, { head: 0.8 }); x.mood('安心', at(t, L1.at + 2.6, L1.at + 3.1));
      const hs = show * (1 - back), hb = k.point('eye').clone().addScaledVector(k.dir('head', [0, 1, 0]), 0.15).addScaledVector(k.dir('head', [1, 0, 0]), -0.08).addScaledVector(kf0, 0.0);
      x.hand('R', 'palm', open).arm('R', { p: x.point('handR').clone().lerp(near.clone().addScaledVector(k.dir('head', [1, 0, 0]), -0.05).add(V(0, -0.02, 0)), show).lerp(hb, back), space: 'world', pole: [1, -0.4, 0.2], fingers: [-0.55, 0.35, 0.75], palm: [-0.2, 0.3, -0.9] }, show).arm('R', { fingers: [-0.45, -0.5, 0.75], palm: [-0.2, -0.95, -0.1], hand: 'relax' }, back);
      hair(k, x);
      c.key({ dir: [-0.15, 0.72, 0.8], int: 5.2 });
      const q = at(t, cut3, 8.4, 'io'); cv(c, { p: [n.x + lerp(1.62, 1.22, q), n.y + 0.14, n.z + lerp(0.88, 0.66, q)], l: [n.x - lerp(0.16, 0.10, q), n.y + lerp(0.29, 0.27, q), n.z - 0.08], fov: 28.5 }); c.clip(0.06, 900); c.focus(k.point('eye'), 0.35); c.shadow([n.x, n.y, n.z], 1.4);
    }
    c.say(x, '小猴'); c.say(k, '悟空');
  },
  '1-2': (t, u, c) => { c.set('huaguo', {}); },
  '1-3': (t, u, c) => { c.set('huaguo', {}); },
};
