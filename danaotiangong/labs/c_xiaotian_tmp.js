// 哮天犬的试戏台
import { castLab } from './cast_kit.js';
import '../src/cast/xiaotian_tmp.js';
const D = Math.PI / 180, S = (f) => (w, t, c) => { w.pose('sit').mood('冷').coldEye(0.6); f(w, t, c); };
export default castLab('xiaotian', { poses: {
  sit: S((w, t, c) => c.orbit([0, 0.6, 0], 4, 28 * D, 5 * D, 22)), sitside: S((w, t, c) => c.orbit([0, 0.6, 0], 4, 90 * D, 4 * D, 22)), sitback: S((w, t, c) => c.orbit([0, 0.6, 0], 4, 150 * D, 8 * D, 22)), look: S((w, t, c) => { w.lookSide(Math.sin(t * 0.9)); c.orbit([0, 0.75, 0], 2.6, 10 * D, 2 * D, 24); }),
  close: S((w, t, c) => { w.lookSide(0.35); const e = w.point('eye'); c.orbit([e.x, e.y, e.z], 1.5, 40 * D, 3 * D, 20); c.key({ dir: [-0.7, 0.5, -0.4], col: 0x9cc0ff, int: 4 }); c.hemi({ sky: 0x3a5a90, gnd: 0x141820, int: 0.4 }); c.fill({ int: 0.4 }); }), lie(w, t, c) { w.pose('lie').mood('松'); c.orbit([0, 0.3, 0], 4, 50 * D, 8 * D, 22); }, trot(w, t, c) { w.trot(t * 2); c.orbit([0, 0.6, 0], 4.2, 90 * D, 4 * D, 22); },
} });
