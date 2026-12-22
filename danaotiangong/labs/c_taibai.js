// 太白金星试戏：标准视图 + 分镜里他要演的那几下
import { castLab, LIGHTS, talk } from './cast_kit.js';
import '../src/cast/taibai.js';
const D = Math.PI / 180;
/** 中近景机位：看某个点，半高 r 米 */
const near = (c, w, p, r, az = 25, el = 3, fov = 26) => { const q = w.point(p); c.orbit([q.x, q.y, q.z], r / Math.tan(fov * D / 2), az * D, el * D, fov); c.shadow([q.x, q.y, q.z], r * 2.2); };
export default castLab('taibai', { prep: (w) => w.mood('体面'), poses: {
  // 3-1、3-4、5-11：躬身奏事
  report: (w, t, c) => { w.report(1).expr({ open: talk(t) }); near(c, w, 'chest', 0.75, 50); LIGHTS.hall(c); },
  // 3-2：双手托官帽
  offer: (w, t, c) => { w.offer(1); near(c, w, 'chest', 0.75, 40); },
  // 3-3：背着手跟着走
  stroll: (w, t, c) => { w.stroll(t * 0.9); near(c, w, 'chest', 0.95, 60, 6); },
  strollb: (w, t, c) => { w.stroll(t * 0.9); near(c, w, 'chest', 0.95, 150, 10); },
  // 3-3：侧面看下摆，脚后跟不许戳出来
  side: (w, t, c) => { w.at(0, 0, t * 0.62).stroll(t * 0.62).floor(0); const z = t * 0.62; c.orbit([0, 0.62, z], 4.2, 90 * D, 2 * D, 22); c.shadow([0, 0.6, z], 1.4); LIGHTS.hall(c); },
  // 3-1：正片同款近景
  cradle: (w, t, c) => { w.cradle(1); near(c, w, 'chest', 0.4, 8, 0); LIGHTS.hall(c); },
  // 4-4：扶帽子
  fixhat: (w, t, c) => { w.hat(0.5).fixHat(1); near(c, w, 'head', 0.45, 20); },
  // 5-3：捧簿子写字
  write: (w, t, c) => { w.write(t).expr({ open: talk(t) * 0.6 }); near(c, w, 'chest', 0.62, 8); },
  // 6-3：说不下去
  sad: (w, t, c) => { w.hat(1).hang(1); near(c, w, 'head', 0.42, 18, 0); LIGHTS.night(c); },
  // 4-5：赴宴坐着
  sit: (w, t, c) => { w.sit(); near(c, w, 'hips', 0.95, 40); },
  // 3-4：马刚过去
  after: (w, t, c) => { w.hat(-0.9).cradle(1).mood('装没看见'); near(c, w, 'chest', 0.55, -20); LIGHTS.hall(c); },
} });
