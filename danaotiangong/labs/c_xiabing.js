// 虾兵的试戏台
import { castLab } from './cast_kit.js';
import '../src/cast/xiabing.js';
const D = Math.PI / 180;
export default castLab('xiabing', { poses: {
  guard(w, t, c) { w.guard(); c.orbit([0, 0.85, 0], 5.4, 24 * D, 4 * D, 24); }, side(w, t, c) { w.guard(); c.orbit([0, 0.85, 0], 5.4, 100 * D, 4 * D, 24); }, panic(w, t, c) { w.up(0.7).panic(t, 1, { fork: [0.6, 0.4, 0.3] }); c.orbit([0, 1.5, 0], 6, 15 * D, 2 * D, 24); }, face(w, t, c) { w.guard().mood('懵'); const e = w.point('eye'); c.orbit([e.x, e.y - 0.05, e.z], 2, 25 * D, 2 * D, 22); },
  duo(w, t, c) { w.at(-0.55, 0, 0).guard(); const b = c.actor('xiabing', 1).at(0.6, 0.55 * Math.min(1, t), 0); b.panic(t, Math.min(1, t)); w.gaze(b, 1).mood('懵'); c.orbit([0, 1, 0], 6.5, 10 * D, 3 * D, 26); },
} });
