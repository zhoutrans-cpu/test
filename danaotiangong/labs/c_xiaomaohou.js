// 小毛猴实验台：独坐、捏星、坐在老猴怀里（8-7）
import '../src/cast/xiaohou.js';
import { castLab, LIGHTS } from './cast_kit.js';
export default castLab('xiaomaohou', { poses: {
  sit(w) { w.pose('houSit').mood('好奇'); },
  pinch(w, t, c) { const S = [-2, 2, 9]; w.pose('houSit').wink('L', 1).gaze(S, 1, { head: 0.4, chest: 0.1 }).pinch(S); const e = w.point('eye'); c.orbit([e.x, e.y - 0.05, e.z], 0.95, 0.7, 0.03, 26); LIGHTS.day(c); },
  curious(w, t, c) { w.pose('houSit').mood('好奇').head({ roll: 14 }); const e = w.point('eye'); c.orbit([e.x, e.y - 0.03, e.z], 0.7, 0.3, 0.03, 26); },
  lap(w, t, c) { const o = c.actor('xiaohou').at(0, 0, 0).age(1).pose('houCradle').mood('老').gaze([-1, 2, 6], 0.6), S = [-2, 3, 9]; const p = o.point('lap'); w.at(p.x, 0.05, p.z).pose('houSit').wink('L', 1).gaze(S, 1, { head: 0.4 }).pinch(S); c.orbit([0, 0.42, 0.1], 2.2, -0.6, 0.06, 26); c.shadow([0, 0.4, 0], 0.8); LIGHTS.night(c); },
  sleep(w) { w.pose('houCurl').mood('睡'); },
} });
