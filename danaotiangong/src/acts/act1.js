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

export default {
  '1-1': (t, u, c) => {
    const s = c.set('huaguo', {}), A = s.anchors, L0 = c.line(0), L1 = c.line(1), cut1 = 1.45, cut2 = 2.5, cut3 = L0.end + 0.10;
    if (t < cut1) {
      const q = at(t, -0.2, 2.4, 'out'); cv(c, mixCam({ p: [-98, -4, 47], l: [0, -6, -25], fov: 46 }, { p: [-62, 3, 34], l: [-7, -4, -18], fov: 45 }, q)); c.clip(2, 1500); c.shadow([2, -25, -5], 62); c.key({ dir: s.FAR_KEY, int: 8.5 }); c.post({ exposure: 1.5 });
      return;
    }
    c.fog(HAZE); const D = A.duo, sub = t < cut3 && t >= cut2, front = t >= cut3, EL = front ? [D.x + 6.7, 11, D.z + 13.5] : A.sun;
    const k = wk(c).at(D).face(EL).pose('stand').floor(D.y), x = kid(c), n = ride(k, x), e0 = x.point('eye').clone();
    c.fx('a1_pubu', {});
    x.gaze(EL); k.gaze(EL, 1, { head: 0.8 });
    if (!front) { const kUp = at(t, 1.55, 2.15), G = nieHand(x, A.sun, { k: kUp, nip: 0 }); x.wink('L', at(t, 1.5, 1.7));
      if (sub) { k.root.visible = false; pov(c, x, A.sun, G); c.focus(G, 0.1); c.shadow([n.x, n.y + 0.2, n.z], 0.9); c.hand(0.0015); }
      else { const q = at(t, cut1 - 0.2, cut2 + 0.1, 'inOut'); c.orbit([e0.x, e0.y - 0.16, e0.z], lerp(1.9, 1.15, q), lerp(-2.2, -0.5, q), lerp(-0.03, 0.10, q), lerp(30, 24, q)); c.clip(0.06, 900); c.focus(x.point('eye'), 0.45); c.shadow([n.x, n.y - 0.3, n.z], 2.2); }
    } else {
      c.key({ dir: [-0.15, 0.72, 0.8], int: 5.2 });
      const q = at(t, cut3, 8.4, 'io'); cv(c, { p: [n.x + 1.75, n.y + 0.06, n.z + 0.95], l: [n.x - 0.2, n.y + 0.2, n.z - 0.10], fov: 29 }); c.clip(0.06, 900); c.focus(k.point('eye'), 0.35); c.shadow([n.x, n.y - 0.2, n.z], 1.6);
    }
    c.say(x, '小猴'); c.say(k, '悟空');
  },
  '1-2': (t, u, c) => { c.set('huaguo', {}); },
  '1-3': (t, u, c) => { c.set('huaguo', {}); },
};
