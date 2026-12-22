// 仙官试戏：单人几样差事，加满殿站班
import { castLab, LIGHTS, talk } from './cast_kit.js';
import '../src/cast/xianguan.js';
import '../src/sets/lingxiao.js';
const D = Math.PI / 180;
const near = (c, w, p, r, az = 25, el = 3, fov = 26) => { const q = w.point(p); c.orbit([q.x, q.y, q.z], r / Math.tan(fov * D / 2), az * D, el * D, fov); c.shadow([q.x, q.y, q.z], r * 2.2); };
const hall = (id, o, cam) => ({ id, dur: 4, run(t, u, c) { c.set('caststudio'); LIGHTS.hall(c); c.fx('xianguan', typeof o === 'function' ? o(t, u) : o); cam(c); c.shadow([0, 1, 0], 7); } });
export default castLab('xianguan', { poses: {
  attend: (w, t, c) => { w.robe('jin').attend().mood('目不斜视'); near(c, w, 'chest', 0.6, 20); LIGHTS.hall(c); },
  hands: (w, t, c) => { w.attend(); near(c, w, 'handL', 0.16, 40, 10); },
  gaze: (w, t, c) => { w.robe('qing').attend().gaze(1); near(c, w, 'chest', 0.6, 40); LIGHTS.hall(c); },
  tea: (w, t, c) => { w.offerTea(1).mood('客气').expr({ open: talk(t) }); near(c, w, 'chest', 0.75, 22); },
  eat1: (w, t, c) => { w.sit().eatAir(0.21); near(c, w, 'chest', 0.6, 30); }, eat2: (w, t, c) => { w.sit().eatAir(0.45); near(c, w, 'chest', 0.6, 30); }, eat3: (w, t, c) => { w.robe('jin').sit().eatAir(0.72); near(c, w, 'hips', 0.95, 40); },
}, extra: [
  hall('rows', { look: 0 }, (c) => c.cam([0, 1.7, 9.5], [0, 1.2, 0], 34)), hall('rowsup', { look: 1 }, (c) => c.cam([0, 1.7, 9.5], [0, 1.4, 0], 34)), hall('gust', { wind: 1 }, (c) => c.cam([0, 1.7, 9.5], [0, 1.2, 0], 34)),
  hall('lo', { places: [{ p: [-0.8, 0, 0], yaw: 25 }, { p: [0, 0, 0], yaw: 25 }, { p: [0.8, 0, 0], yaw: 25 }] }, (c) => c.cam([0, 1.3, 4.6], [0, 1.05, 0], 28)), hall('loup', { look: 1, wind: 0.8, places: [{ p: [-0.8, 0, 0], yaw: 25 }, { p: [0, 0, 0], yaw: 25 }, { p: [0.8, 0, 0], yaw: 25 }] }, (c) => c.cam([0, 1.3, 4.6], [0, 1.05, 0], 28)),
  // 真殿里看一眼
  { id: 'dian', dur: 4, run(t, u, c) { const s = c.set('lingxiao'); c.fx('xianguan', { places: s.anchors.officials, look: 0 }); c.cam([0, 2.1, 15], [0, 2.6, 0], 40); } },
  { id: 'dianup', dur: 4, run(t, u, c) { const s = c.set('lingxiao'); c.fx('xianguan', { places: s.anchors.officials, look: 1 }); c.cam([1.2, 1.5, 7.5], [-4.2, 1.5, 3], 36); } },
  { id: 'dianwind', dur: 4, run(t, u, c) { const s = c.set('lingxiao'); c.fx('xianguan', { places: s.anchors.officials, wind: 1 }); c.cam([1.2, 1.5, 7.5], [-4.2, 1.5, 3], 36); } },
] });
