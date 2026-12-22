// 天兵实验台：单兵、动作墙、方阵、倒伏波、人瀑
import '../src/cast/tianbing.js';
import './cast_kit.js';
import { LIGHTS } from './cast_kit.js';
const D = Math.PI / 180;
const wall = (id, l) => ({ id, dur: 4, run(t, u, c) { c.set('caststudio'); c.fx('tianbing', { mode: 'list', list: l.map(([clip, phase, y = 0], i) => ({ pos: [(i - (l.length - 1) / 2) * 1.9, y, 0], yaw: 25, clip, phase })) }); c.orbit([0, 1.1, 0], l.length * 4.4, 0, .06, 22); c.shadow([0, 1, 0], l.length * 1.2); } });
const cold = (c) => { c.key({ dir: [-.5, .55, -.6], col: 0xd4e4ff, int: 4.5 }); c.fill({ dir: [.6, .2, .7], col: 0x4a6a9a, int: .7 }); c.hemi({ sky: 0x6a86b4, gnd: 0x141820, int: .5 }); c.rim({ col: 0xcfe2ff, int: 1.8, dir: [-.4, .4, -.8] }); };
export default { shots: [
  { id: 'one', dur: 3, run(t, u, c) { c.set('caststudio'); c.fx('tianbing', { mode: 'list', list: [{ pos: [0, 0, 0], yaw: 28 }, { pos: [1.6, 0, 0], yaw: -30 }, { pos: [-1.6, 0, 0], yaw: 180 }] }); c.orbit([0, 1.15, 0], 7.4, 0, 4 * D, 24); c.shadow([0, 1, 0], 2.4); } },
  { id: 'face', dur: 3, run(t, u, c) { c.set('caststudio'); cold(c); c.fx('tianbing', { mode: 'grid', rows: 4, cols: 5, gap: [.9, 1.1], yaw: 20 }); c.orbit([0, 1.72, 0], 2.4, -8 * D, 0, 20); c.shadow([0, 1.6, -1], 2.4); } },
  wall('acts', [['stand', 0], ['march', .1], ['march', .6], ['charge', .2], ['topple', .5], ['toppleSide', .55]]), wall('air', [['dive', 0, 1.2], ['tumble', 0, 1.2], ['tumble', .3, 1.2], ['tumble', .6, 1.2], ['topple', 1, 0]]),
  ...[['fallL', -1], ['fallR', 1]].map(([id, s]) => ({ id, dur: 3, run(t, u, c) { c.set('caststudio'); c.fx('tianbing', { mode: 'grid', rows: 2, cols: 7, gap: [1.7, 2.2], t: 1.1, topple: { t0: 0, speed: 7, dir: [s, 0], from: [-6 * s, 0] } }); c.orbit([0, 1, 0], 13, 0, 8 * D, 34); c.shadow([0, 1, 0], 7); } })),
  { id: 'army', dur: 6, run(t, u, c) { c.set('caststudio'); cold(c); c.fx('tianbing', { mode: 'grid', rows: 30, cols: 36, gap: [1.15, 1.6], yaw: 0 }); c.cam([3.4, 2.4, 7], [0, 1.3, -8], 34); c.shadow([0, 1, -6], 16); } },
  { id: 'march', dur: 6, run(t, u, c) { c.set('caststudio'); cold(c); c.fx('tianbing', { mode: 'grid', rows: 14, cols: 14, clip: 'march', dist: t * 1.5, pos: [0, 0, t * 1.5 - 2], gap: [1.2, 1.7] }); c.cam([5, 1.0, 5], [0, 1.2, -6], 34); c.shadow([0, 1, -4], 14); } },
  { id: 'wave', dur: 6, run(t, u, c) { c.set('caststudio'); cold(c); c.fx('tianbing', { mode: 'grid', rows: 26, cols: 34, gap: [1.6, 2.3], topple: { t0: 0, speed: 9, dir: [1, 0], from: [-28, 0] } }); c.cam([-6, 15, 16], [0, 0, -14], 44); c.shadow([0, 0, -12], 28); } },
  { id: 'wavez', dur: 6, run(t, u, c) { c.set('caststudio'); cold(c); c.fx('tianbing', { mode: 'grid', rows: 26, cols: 24, gap: [1.4, 2.3], topple: { t0: 0, speed: 9, dir: [0, -1] } }); c.cam([6, 4, 5], [0, 0, -14], 44); c.shadow([0, 0, -12], 28); } },
  { id: 'pour', dur: 6, run(t, u, c) { c.set('caststudio'); cold(c); c.fx('tianbing', { mode: 'pour', n: 900, pos: [0, 0, 0], top: 60, bottom: -20, r: [4, 11], speed: 22 }); c.cam([0, 3, 26], [0, 22, 0], 52); c.shadow([0, 14, 0], 30); } },
  { id: 'cleave', dur: 6, run(t, u, c) { c.set('caststudio'); cold(c); c.fx('tianbing', { mode: 'pour', n: 900, top: 60, bottom: -20, r: [4, 11], speed: 22, sil: .6, cleave: { y: 12, az: 0, k: 1 } }); c.cam([0, 5, 26], [0, 16, 0], 52); c.shadow([0, 14, 0], 30); } },
] };
