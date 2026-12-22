// 小猴实验台：标准视图 + 分镜要他演的神态与姿势
import '../src/cast/xiaohou.js';
import { castLab, LIGHTS } from './cast_kit.js';
const near = (c, w, az = 0.4, r = 0.95, dy = -0.03, fov = 28) => { const e = w.point('eye'); c.orbit([e.x, e.y + dy, e.z - 0.08], r, az, 0.04, fov); c.shadow([e.x, e.y - 0.1, e.z], 0.6); };
export default castLab('xiaohou', { poses: {
  pinch(w, t, c) { w.pose('houPinch').wink('L', 1).gaze([-0.5, 1.7, 5], 1, { head: 0.3, chest: 0 }).expr({ brow: 0.35, smile: 0.25 }); LIGHTS.day(c); },
  scared(w, t, c) { w.pose('houStand').mood('怕').gaze([0.8, 1.2, 1]); near(c, w); LIGHTS.night(c); },
  hope(w, t, c) { w.pose('houLookup').mood('盼').gaze([0.4, 3, 2.4]); near(c, w); },
  curious(w, t, c) { w.pose('houSit').mood('好奇').head({ roll: 16 }).gaze([0.6, 0.9, 2]); near(c, w, 0.25); },
  calm(w, t, c) { w.pose('houSit').mood('安心').gaze([-0.6, 0.9, 2]); near(c, w, 0.25); LIGHTS.day(c); },
  hold(w, t, c) { w.pose('houSit').mood('憋着不说').eyes({ pitch: 12, yaw: -8 }).head({ pitch: 8 }); near(c, w, 0.3); },
  sleep(w, t, c) { w.pose('houSit').mood('睡').head({ pitch: 14, roll: 8 }); near(c, w, 0.3); },
  laugh(w, t, c) { w.pose('houStand').expr({ smile: 1, open: 0.7, squint: 0.35, brow: 0.4 }); near(c, w, 0.3); },
  frost(w, t, c) { w.pose('houHug').blanket().mood('冷').u('uFrost', 0.42).shiver(1).gaze([0.5, 3, 2]); LIGHTS.night(c); },
  pinch2(w, t, c) { const S = [-2, 2.2, 9]; w.pose('houPinch').wink('L', 1).gaze(S, 1, { head: 0.3, chest: 0 }).pinch(S); near(c, w, 0.5, 1.2, -0.08, 34); LIGHTS.day(c); },
  pov(w, t, c) { const S = [-2, 2.2, 9]; w.pose('houPinch').wink('L', 1).gaze(S, 1, { head: 0.3, chest: 0 }).pinch(S); w.hide('fur', 'tuft', 'eyeR', 'lidUR', 'lidDR'); w.show('fur'); const e = w.point('eyeR'), d = w.dir('head'); c.cam([e.x + d.x * 0.03, e.y + 0.0, e.z + 0.03], S, 40); c.clip(0.06, 400); c.shadow([e.x, e.y, e.z + 0.2], 0.4); LIGHTS.day(c); },
  hands(w, t, c) { w.pose('houSit'); const h = w.point('handL'); c.orbit([h.x - 0.03, h.y, h.z], 0.6, 0.5, 0.3, 30); c.shadow([h.x, h.y, h.z], 0.4); },
  sit(w) { w.pose('houSit'); }, squat(w) { w.pose('houSquat'); }, grope(w) { w.pose('houGrope'); }, base(w) { w.pose('houBase'); }, lookup(w) { w.pose('houLookup'); }, cover(w) { w.pose('houCover').blanket(); }, curl(w) { w.pose('houCurl').mood('睡'); }, walk(w, t) { w.walk(0.25); },
  old(w, t, c) { w.age(1).pose('houSit').mood('老'); }, oldface(w, t, c) { w.age(1).pose('houSit').mood('老'); near(c, w, 0.35); LIGHTS.day(c); }, old5(w, t, c) { w.age(0.5).pose('houSit').mood('安心'); near(c, w, 0.35); },
} });

