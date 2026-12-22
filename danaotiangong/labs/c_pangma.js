// 小胖马的试戏台
import { castLab } from './cast_kit.js';
import '../src/cast/pangma.js';
import '../src/cast/_kittest.js';
const D = Math.PI / 180;
export default castLab('pangma', { poses: {
  sit(w, t, c) { w.pose('sit').mood('不情愿'); },
  lie(w) { w.pose('lie').mood('疲倦'); },
  lieb(w, t, c) { w.pose('lie').mood('平静'); c.orbit([0, 0.5, 0], 4, -60 * D, 14 * D, 24); }, lief(w, t, c) { w.pose('lie').mood('温柔').fat(1); c.orbit([0, 0.75, 0.1], 6.4, 40 * D, 8 * D, 24); }, sleep(w, t, c) { w.pose('sleep').mood('睡').pulse(t, 0.6, 0.6); c.orbit([0, 0.42, 0.15], 4, 40 * D, 9 * D, 24); }, sleepf(w, t, c) { w.pose('sleep').mood('睡').fat(1); c.orbit([0, 0.6, 0.15], 6.4, -35 * D, 9 * D, 24); },
  sitf(w, t, c) { w.pose('sit').mood('不情愿').fat(1); c.orbit([0, 0.8, 0], 6.4, 55 * D, 6 * D, 24); }, sits(w, t, c) { w.pose('sit').mood('不情愿'); c.orbit([0, 0.6, 0], 4, 90 * D, 4 * D, 24); },
  side(w, t, c) { w.pose('side').mood('疲倦').pulse(t, 0.7, 0.6); },
  ball(w, t, c) { w.roll(0.0).mood('惊'); },
  ball2(w, t, c) { w.roll(0.3).mood('惊'); },
  fat(w, t, c) { w.fat(1).mood('平静'); c.orbit([0, 0.9, 0], 6.5, 28 * D, 5 * D, 24); },
  cuddle(w, t, c) { w.pose('side').mood('温柔').pulse(t, 0.75, 0.6).lamp(c, 0); c.key({ dir: [-0.6, 0.6, -0.5], col: 0x6f94e0, int: 0.35 }); c.fill({ int: 0.05 }); c.hemi({ sky: 0x1c2c48, gnd: 0x06080c, int: 0.25 }); c.env('studio', 0.05); c.rim({ col: 0x7fa0e0, int: 0.7 });
    for (let i = 0; i < 3; i++) { const m = c.actor('t_mk', i); m.at(-0.62 - 0.08 * (i % 2), 0, -0.35 + i * 0.32).face(100 + i * 25).pose(i === 1 ? 'sleep' : 'perch').mood('困').floor(0); }
    c.orbit([-0.35, 0.35, 0.1], 4.2, -48 * D, 12 * D, 26); c.shadow([0, 0.3, 0], 1.6); },
  ...Object.fromEntries([['eye0', 0.3], ['eye1', 0.62], ['eye2', 0.85], ['eye3', 1]].map(([n, k]) => [n, (w, t, c) => { w.pose('lie').mood('平静').expr({ lid: k }).alive({ blink: 0 }); const e = w.point('eye'); c.orbit([e.x, e.y - 0.06, e.z], 1.5, 38 * D, 2 * D, 24); c.shadow([e.x, e.y, e.z], 0.6); }])), // 眼睑四档：睁、半睁、将合、合
  balls(w, t, c) { w.look('braided').roll(0).mood('惊'); c.orbit([0, 0.6, 0], 4, 90 * D, 4 * D, 24); }, ballq(w, t, c) { w.look('braided').roll(0).mood('惊'); c.orbit([0, 0.6, 0], 4, 140 * D, 14 * D, 24); }, ballt(w, t, c) { w.look('braided').roll(0.55).mood('惊'); c.orbit([0, 0.6, 0], 4, 90 * D, 4 * D, 24); },
  sideb(w, t, c) { w.pose('side').mood('疲倦').pulse(t, 0.5, 0.3); c.orbit([-0.1, 0.4, 0], 4, -70 * D, 14 * D, 24); }, sidec(w, t, c) { w.pose('side').mood('睡').pulse(t, 0.5, 0.3); c.orbit([-0.1, 0.4, 0.1], 4, -30 * D, 20 * D, 24); },
  rump(w, t, c) { w.look('braided').pose('sit').mood('不情愿').gaze([-3, 1.3, -2.4], 1); c.orbit([0, 0.6, 0], 4.2, -118 * D, 7 * D, 26); },
  gside(w, t, c) { w.gallop(t * 3).mood('惊'); c.orbit([0, 0.6, 0], 5, 90 * D, 3 * D, 24); }, tside(w, t, c) { w.trot(t * 1.6); c.orbit([0, 0.6, 0], 5, 90 * D, 3 * D, 24); }, wside(w, t, c) { w.walk(t * 0.7); c.orbit([0, 0.6, 0], 5, 90 * D, 3 * D, 24); },
  rolling(w, t, c) { const p = t * 0.55; w.at(0, 0, (p - 0.93) * w.rollLen()).roll(p).mood('惊'); c.orbit([0, 0.6, 0], 6, 80 * D, 4 * D, 26); },
  big(w, t, c) { w.at(-0.9, 0, 0).fat(1).mood('平静'); c.actor('pangma', 1).at(1.3, 0, 0.3).pose('sit').mood('困惑').gaze(w, 0.8); c.orbit([0, 0.8, 0], 7, 20 * D, 5 * D, 26); },
  walk(w, t) { w.walk(t * 0.6); }, trot(w, t) { w.trot(t * 1.6); }, gallop(w, t) { w.gallop(t * 3); },
  wow(w) { w.mood('惊').ears({ fwd: 1 }); }, braid(w, t, c) { w.look('braided'); c.orbit([0, 0.6, 0], 4, 200 * D, 8 * D, 24); },
} });
