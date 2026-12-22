// 天庭全貌实验台：2-4
import * as THREE from 'three';
import { SHOTS } from '../src/script.js';
import '../src/fx/index.js';
import { BOTTOM } from '../src/sets/tianting.js';
import { at, kf, V, clamp, lerp, smooth, wob2, hit, ease } from '../src/lib/util.js';
import '../src/cast/wukong_gear.js';
import { Q } from '../src/engine/globals.js';
const S = (id) => { const s = SHOTS.find((s) => s.id === id); return { id, dur: s.dur, lines: s.lines }; };
export const SEA = { y: -640, h: 170, size: 190, far: 9000, cover: 0.78, lit: 0xffefd2, ambT: 0xb9d2f0, ambB: 0xd8bf9a, amb: 1.35, flow: [6, 0, 2] };
export default {
  setup() { if (Q.name === 'draft') { Q.volScale = 0.45; Q.volSteps = 48; } },
  shots: [
    { ...S('2-4'), run(t, u, c) {
      const BR = 3.0, HIT = 4.7;
      if (t < BR) { // 太空段：贴着棒身仰追尖头
        const y = kf(t, [[-1, -260], [0, -60, 'lin'], [3, 1500, 'in']]), tip = y + 22 + 6 * at(t, 0, 3), a = 0.6 + t * 0.5;
        c.set('tianting', { mode: 'space', tip, y, rod: 0, warp: 1 + 70 * at(t, 0.8, 2.6, 'in') });
        c.fx('ruyi', { from: [0, y - 120, 0], to: [0, tip, 0], thick: 0.84 / 0.045, flow: 1, gold: 0.8, hot: 0.1 });
        c.cam([Math.sin(a) * 3.1, y, Math.cos(a) * 3.1], [0, y + 14, 0], 52); c.clip(0.1, 4000);
        c.vol('gas', { near: 4, far: 150, size: 40, amount: 1.3 * at(t, 0.7, 1.2) * (1 - at(t, 2.3, 2.9) * 0.3), c1: 0x4fb0cc, c2: 0xb070d8, flow: [0, -60, 0] });
        c.post({ radial: 0.012 * at(t, 0.6, 2.8), radialC: [0.5, 0.62], mblur: 0 }); c.fade(at(t, 2.55, 2.98, 'in'), [1, 0.96, 0.88]); c.shake(0.05);
      } else {
        const tau = t - HIT, st = c.set('tianting', { mode: 'city', tip: kf(t, [[BR, -520], [HIT, BOTTOM[1], 'in']]), tap: tau, tapAmp: 9 });
        c.cam(kf(t, [[BR, [70, -455, 640], 'out'], [3.9, [130, -190, 1500], 'out'], [HIT + 0.2, [160, -60, 1800]], [6.6, [260, 350, 2060]]]), kf(t, [[BR, [0, -160, 0]], [HIT, [0, 20, 0]], [6.6, [0, 46, 0]]]), kf(t, [[BR, 56], [HIT, 41], [6.6, 37.5]])); c.clip(5, 12000); c.vol('sea', SEA); c.fade(1 - at(t, BR, BR + 0.7, 'out'), [1, 0.96, 0.88]);
        c.shake(2.2 * hit(t, HIT, 4)); c.hand(0.6, 0.3);
      }
    } },
    { id: 'near', dur: 4, run(t, u, c) { c.set('tianting', { tip: BOTTOM[1] }); c.cam([240, 420, 760], [0, 350, 0], 34); c.clip(5, 12000); c.vol('sea', SEA); } },
    { id: 'under', dur: 4, run(t, u, c) { c.set('tianting', { tip: BOTTOM[1] }); c.cam([200, -260, 900], [0, -60, 0], 40); c.clip(5, 12000); c.vol('sea', SEA); } },
  ],
};
