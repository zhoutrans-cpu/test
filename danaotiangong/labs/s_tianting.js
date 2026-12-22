// 天庭全貌实验台：2-4
import { SHOTS } from '../src/script.js';
import '../src/fx/index.js';
import { BOTTOM } from '../src/sets/tianting.js';
import { at, kf, hit } from '../src/lib/util.js';
import '../src/cast/wukong_gear.js';
import { Q } from '../src/engine/globals.js';
const S = (id) => { const s = SHOTS.find((s) => s.id === id); return { id, dur: s.dur, lines: s.lines }; };
export const SEA = { y: -640, h: 170, size: 190, far: 9000, cover: 0.78, lit: [1.15, 1.06, 0.92], ambT: 0x9cc6ee, ambB: 0x5a92cc, amb: 0.95, flow: [6, 0, 2] };
/** 镜头近处的云团 */
const NEAR = { flat: 0.55, billow: 1.15, softness: 1.3, curl: 0, lit: [1.15, 1.06, 0.92], ambT: 0x9cc6ee, ambB: 0x6fa4d8, amb: 1.0 };
export default {
  setup() { if (Q.name === 'draft') { Q.volScale = 0.45; Q.volSteps = 48; } },
  shots: [
    { ...S('2-4'), run(t, u, c) {
      const BR = 3.0, HIT = 4.4;
      if (t < BR) { // 太空段：贴着棒身仰追尖头
        const y = kf(t, [[-1, -260], [0, -60, 'lin'], [3, 1500, 'in']]), tip = y + 22 + 6 * at(t, 0, 3), a = 0.6 + t * 0.5;
        c.set('tianting', { mode: 'space', tip, y, rod: 0, warp: 1 + 70 * at(t, 0.8, 2.6, 'in') });
        c.fx('ruyi', { from: [0, y - 120, 0], to: [0, tip, 0], thick: 0.84 / 0.045, flow: 1, gold: 0.8, hot: 0.1 });
        c.cam([Math.sin(a) * 3.1, y, Math.cos(a) * 3.1], [0, y + 14, 0], 52); c.clip(0.1, 4000);
        c.vol('gas', { near: 4, far: 150, size: 40, amount: 1.3 * at(t, 0.7, 1.2) * (1 - at(t, 2.3, 2.9) * 0.3), c1: 0x4fb0cc, c2: 0xb070d8, flow: [0, -60, 0] });
        c.post({ radial: 0.012 * at(t, 0.6, 2.8), radialC: [0.5, 0.62], mblur: 0 }); c.fade(at(t, 2.55, 2.98, 'in'), [1, 0.96, 0.88]); c.shake(0.05);
      } else {
        const tau = t - HIT; c.set('tianting', { mode: 'city', tip: kf(t, [[BR, -520], [HIT, BOTTOM[1], 'in']]), tap: tau, tapAmp: 9, cranes: { c: [20, 268, 1470], dir: [-1, -0.35], s: 2.2, spread: 46, speed: 9 } });
        c.cam(kf(t, [[BR, [70, -455, 640], 'out'], [3.85, [110, -262, 1040], 'out'], [HIT + 0.45, [120, -236, 1100]], [6.0, [225, 285, 1600], 'io'], [7, [240, 312, 1625]]]), kf(t, [[BR, [0, -160, 0]], [3.9, [0, -130, 0]], [HIT + 0.45, [0, -120, 0]], [6.0, [0, 58, 0], 'io'], [7, [0, 66, 0]]]), kf(t, [[BR, 56], [HIT, 46], [6.0, 43]])); c.clip(5, 14000); c.shadow([0, 60, 0], 1250); c.vol('sea', SEA);
        // 近处的云：冲出来时从两侧掠过，升高以后从画面下角慢慢移进来
        const late = t > 5, d = (t - 5) * 18; c.vol('puff', { ...NEAR, ...(late ? { e0: [-300 + d, 70, 1230, 84], e1: [-400 + d, 100, 1180, 66], e2: [470 + d, 40, 1220, 80], e3: [590 + d, 70, 1160, 64] } : { e0: [215, -372, 820, 58], e1: [-70, -330, 880, 52], e2: [262, -330, 930, 50], e3: [-60, -400, 760, 46] }) });
        c.fade(1 - at(t, BR, BR + 0.7, 'out'), [1, 0.96, 0.88]);
        c.shake(2.2 * hit(t, HIT, 4)); c.hand(0.6, 0.3);
      }
    } },
    { id: 'near', dur: 4, run(t, u, c) { c.set('tianting', { tip: BOTTOM[1] }); c.cam([240, 420, 760], [0, 350, 0], 34); c.clip(5, 14000); c.shadow([0, 60, 0], 1250); c.vol('sea', SEA); } },
    { id: 'under', dur: 4, run(t, u, c) { c.set('tianting', { tip: BOTTOM[1] }); c.cam([200, -260, 900], [0, -60, 0], 40); c.clip(5, 14000); c.shadow([0, 60, 0], 1250); c.vol('sea', SEA); } },
  ],
};
