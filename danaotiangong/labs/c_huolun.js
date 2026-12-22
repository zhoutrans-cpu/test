// 风火轮实验台：竖滚、躺平、5-3 整段走位（path 的 u 随时间走）
import '../src/cast/huolun.js';
import './cast_kit.js';
const D = Math.PI / 180, base = (c) => { c.set('caststudio'); c.key({ dir: [-.5, .8, .3], col: 0xfff0d8, int: 3 }); c.shadow([0, .2, 0], 1.2); };
const at = (id, u) => ({ id, dur: 3, run(t, _, c) { base(c); c.fx('huolun', { path: { from: [-3, 0, .7], feet: [0, 0, 0], u } }); c.cam([.6, 1.0, 3.4], [0, .2, 0], 30); } });
export default { shots: [
  { id: 'roll', dur: 3, run(t, u, c) { base(c); c.fx('huolun', { pos: [0, 0, 0], yaw: 90, dist: t * 1.6, r: .3 }); c.cam([.7, .55, 2.0], [0, .32, 0], 30); } },
  { id: 'metal', dur: 3, run(t, u, c) { base(c); c.fx('huolun', { pos: [0, 0, 0], yaw: 70, flame: 0, r: .3 }); c.cam([.3, .45, 1.7], [0, .3, 0], 28); } },
  { id: 'flat', dur: 4, run(t, u, c) { base(c); c.fx('huolun', { pos: [-.3, 0, 0], yaw: 0, lie: 1, r: .3, flame: 0, smoke: 1 }); c.cam([.4, .7, 2.0], [0, .22, 0], 30); } },
  at('p1', .22), at('p2', .5), at('p3', .7), at('p4', .84), at('p5', 1), { id: 'whole', dur: 6, run(t, u, c) { base(c); c.fx('huolun', { path: { from: [-3, 0, .7], feet: [0, 0, 0], u: Math.min(1, t / 4.5) } }); c.cam([.6, 1.0, 3.4], [0, .2, 0], 30); } },
] };
