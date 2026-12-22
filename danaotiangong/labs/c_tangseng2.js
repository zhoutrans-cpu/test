// 唐僧试戏台
import { castLab, LIGHTS, talk } from './cast_kit.js';
import '../src/cast/tangseng2.js';
const face = (n, o = {}) => (w, t, c) => { w.mood(n).alive(0).head(o.head || {}); if (o.gaze) w.gaze(o.gaze); near(c, w, o.az ?? 0.3, o.r ?? 1.0, -0.012, 24); if (o.night) night(c, w); };
const near = (c, w, az = 0.4, r = 1.7, dy = -0.08, fov = 26) => { const e = w.point('eye'); c.orbit([e.x, e.y + dy, e.z - 0.06], r, az, 0.03, fov); c.shadow([e.x, e.y - 0.2, e.z], 0.8); };
const night = (c, w) => { c.key({ dir: [-0.6, 0.6, -0.5], col: 0x7fa4ff, int: 0.9 }); c.fill({ dir: [0.6, 0.2, 0.7], col: 0x3a5a8a, int: 0.2 }); c.hemi({ sky: 0x2a4470, gnd: 0x101218, int: 0.3 }); c.rim({ col: 0x9cc4ff, int: 1.3, dir: [-0.5, 0.5, -0.7] }); c.env('studio', 0.12); w.lamp(c, 0, 1.7); };
const M = {}; for (const n of ['平静', '好奇', '吃惊', '温和', '笑', '慌', '哈欠', '烫', '歉意', '愣']) { M['m' + n] = face(n); M['n' + n] = face(n, { night: 1 }); M['e' + n] = face(n, { r: 0.42, az: 0.35 }); }
export default castLab('tangseng2', { poses: { ...M,
  hat(w, t, c) { w.hat('wear').gaze([1, 1.5, 3]); near(c, w, 0.5, 2.6, -0.25); }, night(w, t, c) { w.hat('wear').lantern({ swing: 0.5 }); near(c, w, 0.7, 3, -0.4); night(c, w); },
  touch(w, t, c) { w.hat('wear').touch([0.15, 1.35, 0.62], { n: [0, 0, -1] }).mood('好奇').gaze([0.15, 1.4, 0.7]); c.orbit([0, 1.0, 0.2], 4.4, 1.2, 0.03, 26); night(c, w); }, scald(w, t, c) { w.hat('wear').scald(0.47, [0.15, 1.35, 0.62]); near(c, w, 1.0, 2.4, -0.2); }, blow(w, t, c) { w.hat('wear').scald(1, [0.15, 1.35, 0.62]); near(c, w, 0.8, 2.0, -0.12); },
  squat(w, t, c) { w.hat('wear').pose('sengSquat').lantern({ at: [-0.34, 0, 0.62], yaw: 200 }).mood('问').floor(0).gaze([0.3, 0.9, 3]); c.orbit([0, 0.62, 0.2], 3.6, 0.9, 0.05, 26); night(c, w); }, set(w, t, c) { w.hat('wear').pose('sengSet').floor(0); c.orbit([0, 0.62, 0.2], 3.6, 0.9, 0.05, 26); },
  walk(w, t, c) { w.hat('wear').stroll(t * 0.8).floor(0); c.orbit([0, 0.92, 0], 5, 1.3, 0.03, 24); night(c, w); }, peer(w, t, c) { w.pose('sengPeer').lantern({ lit: 0.6, flick: 0.7, swing: 0.1 }).mood('呆').gaze(w.lampAt()); near(c, w, 0.9, 2.2, -0.12); night(c, w); }, out(w, t, c) { w.pose('sengPeer').lantern({ lit: 0, smoke: 0.4, swing: 0.1 }).mood('歉意').gaze(w.lampAt()); near(c, w, 0.9, 2.2, -0.08); },
  oops(w, t, c) { w.hat('wear').oops(1).floor(0).gaze([0.2, 0.1, 0.6]); c.orbit([0, 0.86, 0], 4.8, 0.7, -0.1, 24); }, talk(w, t, c) { w.mood('问').expr({ open: talk(t) * 0.6 }).gaze([1, 1.5, 3]); near(c, w, 0.35, 1.4, -0.06); }, back(w, t, c) { w.stroll(t * 0.8).floor(0); c.orbit([0, 0.95, 0], 4.8, 2.6, 0.06, 24); },
} });
