// 天马与天马群的试戏台
import { castLab } from './cast_kit.js';
import { SKIES } from '../src/engine/sky.js';
import '../src/cast/tianma.js';
import '../src/cast/tianmaqun.js';
import '../src/cast/pangma.js';
const D = Math.PI / 180, bright = (c) => { c.key({ dir: [0.3, 0.8, -0.4], col: 0xfff2dc, int: 3 }); c.hemi({ sky: 0xfff8ea, gnd: 0xd8c8a8, int: 0.9 }); };
export default castLab('tianma', { poses: {
  tail(w, t, c) { w.mood('木然'); c.orbit([0, 1.1, -0.5], 5.5, 205 * D, 5 * D, 26); },
  burst(w, t, c) { w.unbraid(t, 1.2, 9).mood('愣').head({ yaw: 40 }); c.orbit([0, 1.4, -2.5], 12, 125 * D, 6 * D, 30); }, face(w, t, c) { w.mood('醒'); c.orbit([0.1, 2.05, 0.95], 2.6, 50 * D, 2 * D, 28); },
  gallop(w, t, c) { w.braid(0, 7).gallop(t * 9).mood('狂喜'); c.orbit([0, 1.2, -1.4], 9.5, 78 * D, 3 * D, 28); }, trot(w, t, c) { w.braid(0, 2).trot(t * 4); c.orbit([0, 1.2, -0.4], 6.5, 88 * D, 3 * D, 28); }, walk(w, t, c) { w.walk(t * 1.4); c.orbit([0, 1.2, -0.2], 6.5, 88 * D, 3 * D, 28); },
  rear(w, t, c) { w.braid(0, 5).pose('rear').mood('狂喜').flow(0.4); c.orbit([0, 1.6, -0.6], 9, 70 * D, 4 * D, 28); }, pal(w, t, c) { w.at(0.9, 0, -0.4); c.actor('pangma').at(-0.9, 0, 0.3).look('braided').mood('不情愿'); c.orbit([0, 1, 0], 7, 15 * D, 6 * D, 26); },
}, extra: [
  { id: 'river', dur: 4, run(t, u, c) { c.set('caststudio'); c.fx('tianmaqun', { path: [[-60, 0, -14], [-20, 0, -6], [10, 0, -10], [50, 0, -30]], dist: 40 + t * 18, n: 500, len: 70, spread: [5, 0], tail: 5 }); c.cam([2, 1.8, 6], [0, 1.4, -8], 45); c.fog({ dens: 0.004 }); } },
  { id: 'top', dur: 4, run(t, u, c) { c.set('caststudio'); c.fx('tianmaqun', { path: [[-90, 6, -60], [-30, 2, -20], [30, 6, -40], [100, 24, -90]], dist: 90 + t * 18, n: 1200, len: 130, spread: [7, 2], tail: 9, wave: 2 }); c.cam([0, 26, 26], [0, 2, -30], 50); c.fog({ dens: 0.001 }); } },
  { id: 'meteor', dur: 4, run(t, u, c) { c.set('caststudio'); c.fx('tianmaqun', { path: [[-260, 190, -300], [0, 110, -320], [260, 20, -340]], dist: 200 + t * 120, n: 1300, len: 460, spread: [180, 90], tail: 60, width: 3, body: false, glow: 1.6 }); c.cam([0, 1.5, 6], [0, 60, -200], 60); c.fog({ dens: 0 }); } },
] });
