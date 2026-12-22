// 末轮小修的临时台子：站班仙官的头，近看
import { castLab, LIGHTS } from './cast_kit.js';
import '../src/cast/xianguan.js';
import '../src/sets/lingxiao.js';
const D = Math.PI / 180;
const one = (id, o, az, el = 0, r = 0.27, y = 1.62) => ({ id, dur: 4, run(t, u, c) { c.set('caststudio'); LIGHTS.hall(c); c.fx('xianguan', { places: [{ p: [0, 0, 0], yaw: 0, robe: 0 }], sway: 0, stagger: 0, ...o }); const f = 20; c.orbit([0, y, 0], r / Math.tan(f * D / 2), az * D, el * D, f); c.shadow([0, y, 0], 0.7); } });
export default castLab('xianguan', { poses: {}, extra: [
  one('f0', {}, 20), one('s0', {}, 80), one('b0', {}, 150), one('u0', { look: 1 }, 20), one('u1', { look: 1 }, 65), one('u2', { look: 1 }, 150),
  one('n0', { off: () => [1, 1] }, 20), one('n1', { off: () => [1, 1] }, 80), one('n2', { off: () => [1, 1] }, 150), one('w0', { look: 1 }, 20, 0, 0.55, 1.5), one('w1', { look: 0.5 }, 20, 0, 0.55, 1.5), one('t0', { places: [{ p: [0, 0, 0], yaw: 0, tilt: 0.34, fat: 1 }], look: 1 }, -20, 0, 0.55, 1.5),
] });
