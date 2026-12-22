// 悟空·身：标准视图 + 神态 + 手形 + 分镜试戏
import { castLab, LIGHTS } from './cast_kit.js';
import '../src/cast/wukong.js';
const D = Math.PI / 180;
/** 对着某个部位取景：az 方位角、el 仰角都以角色朝向为准 */
const near = (c, w, name, r, az = 20, el = 2, fov = 24, dy = 0) => { const p = w.point(name), q = [p.x, p.y + dy, p.z]; c.orbit(q, r / Math.tan((fov * D) / 2), az * D, el * D, fov); c.shadow(q, Math.max(r * 2, 0.22)); c.clip(0.03, 300); const a = az * D; c.key({ dir: [Math.sin(a + 1.9), 0.75, Math.cos(a + 1.9)] }); c.fill({ dir: [Math.sin(a - 0.6), 0.3, Math.cos(a - 0.6)] }); };
const mood = (n, f) => (w, t, c) => { w.mood(n).alive(0); f?.(w, t, c); near(c, w, 'eye', 0.215, 24, 1, 24, -0.03); };
const hand = (h, az, el, x) => (w, t, c) => { w.arm('R', { p: [0.1, 0.12, 0.7], fingers: [0, 1, 0.1], palm: [0, 0, 1], hand: h, ...x }); near(c, w, 'handR', 0.13, az, el, 24, 0.07); };
const poses = {
  平静: mood('平静'), 得意: mood('得意'), 坏笑: mood('坏笑'), 大笑: mood('大笑'), 憋笑: mood('憋笑'), 愣: mood('愣'), 疑惑: mood('疑惑'), 馋: mood('馋'), 心疼: mood('心疼'), 强笑: mood('强笑'), 怒: mood('怒'), 困: mood('困'), 睡: mood('睡'), 眨: mood('坏笑', (w) => w.wink('R')),
  pinch2: hand('pinch2', 12, 0), wave: hand('wave', 12, 0), palm: hand('palm', 12, 25, { fingers: [0, 0.1, 1], palm: [0, 1, 0] }), fist: hand('fist', 12, 0), grip: hand('grip', 40, 10), relax: hand('relax', 12, 0), back: hand('wave', 190, 0),
};
poses.特写 = (w, t, c) => { w.mood('坏笑').alive(0); near(c, w, 'eye', 0.115, 18, -2, 24, -0.035); };
poses.特写2 = (w, t, c) => { w.mood('心疼').alive(0).gaze([-2, 0.6, 4]); near(c, w, 'eye', 0.13, 40, 2, 24, -0.03); };
export default castLab('wukongBare', { poses });
