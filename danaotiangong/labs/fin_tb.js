// 近景天兵实验台：五个动作、正脸
import '../src/cast/tianbing.js';
import './cast_kit.js';
const wall = (id, l) => ({ id, dur: 4, run(t, u, c) { c.set('caststudio'); c.fx('tianbing_jin', { list: l.map(([clip, phase, yaw = 20], i) => ({ pos: [(i - (l.length - 1) / 2) * 1.9, 1.2, 0], yaw, clip, phase })) }); c.orbit([0, 1.2, 0], l.length * 4.2, 0, .02, 24); c.shadow([0, 1, 0], l.length * 1.2); } });
export default { shots: [
  wall('a', [['dun', 0], ['dunYa', 1], ['ci', 0], ['ci', 1], ['gong', 1, 10]]), wall('b', [['gong', .3, 60], ['gong', 1, 75], ['pu', 0], ['pu', .5, -30], ['ci', 1, 80]]),
  { id: 'face', dur: 2, run(t, u, c) { c.set('caststudio'); c.fx('tianbing_jin', { list: [{ pos: [-.6, 1, 0], yaw: 14, clip: 'dun' }, { pos: [.6, 1, 0], yaw: -24, clip: 'gong', phase: 1 }] }); c.orbit([0, 1.55, 0], 4.2, 0, 0, 22); c.shadow([0, 1.4, 0], 2); } },
] };
