// 困惑的鱼、鱼群的试戏台
import { castLab } from './cast_kit.js';
import '../src/cast/yu.js';
import '../src/cast/yuqun.js';
const D = Math.PI / 180, sea = (c) => { c.key({ dir: [0.3, 0.9, 0.1], col: 0xbfe8ff, int: 3 }); c.hemi({ sky: 0x4aa0b8, gnd: 0x0c2a38, int: 0.8 }); c.fill({ dir: [-0.5, 0.2, 0.8], col: 0x6fc0d0, int: 0.9 }); c.rim({ col: 0xbff0ff, int: 1.6 }); };
const near = (f) => (w, t, c) => { f(w, t, c); sea(c); c.orbit([0, 0.5, 0.03], 2.7, 14 * D, 3 * D, 24); };
export default castLab('yu', { stand: 'square', poses: { puzzle: near((w, t) => w.water(0.4).puzzle(t)), left: near((w, t) => w.water(0.4).puzzle(1.2)), right: near((w) => w.water(0.4).puzzle(2.7)), shrug: near((w) => w.water(0.4).puzzle(4.25)), scare: near((w) => w.mood('惊')), swim(w, t, c) { sea(c); w.swim(t * 0.8); c.orbit([0, 0.5, -0.05], 2.7, 70 * D, 8 * D, 26); } }, extra: [
  { id: 'qun', dur: 4, run(t, u, c) { c.set('caststudio'); sea(c); c.fx('yuqun', { center: [0, 3, 0], r: [4, 9], h: 3, n: 260 }); c.cam([0, 2, 13], [0, 3, 0], 45); c.fog({ dens: 0.02, col: 0x0c3a4c }); } },
  { id: 'qun2', dur: 4, run(t, u, c) { c.set('caststudio'); sea(c); c.fx('yuqun', { center: [0, 1.6, -3], r: [3, 5], h: 1.4, n: 80, size: 1.3 }); c.cam([0, 1.6, 4.4], [0, 1.6, 0], 34); } } ] });
