// 悟空·身：标准视图 + 神态 + 手形 + 分镜试戏
import { castLab, LIGHTS } from './cast_kit.js';
import '../src/cast/wukong.js';
import '../src/cast/xiaohou.js';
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

// —— 试戏：按分镜近似机位与光（真身不带披挂）
const at = (c, w, name, r, az, el, fov = 26, d = [0, 0, 0]) => { const p = w.point(name), q = [p.x + d[0], p.y + d[1], p.z + d[2]]; c.orbit(q, r / Math.tan((fov * D) / 2), az * D, el * D, fov); c.shadow(q, Math.max(r * 2, 0.4)); c.clip(0.03, 300); };
Object.assign(poses, {
  绕尾: (w, t, c) => { w.pose('neutral').tailTo([[0.25, 0.6, -0.2], [0.3, 0.75, 0.1], [0.1, 0.95, 0.25]]); at(c, w, 'hips', 0.5, 60, 8, 28); },
  s58c: (w, t, c) => { ball(w).mood('睡').tailNose(); at(c, w, 'chest', 0.45, -20, 60, 28); },
  裆: (w, t, c) => { w.pose('lotus'); at(c, w, 'hips', 0.17, 20, 10, 28); },
  尾根: (w, t, c) => { w.pose('squat'); at(c, w, 'hips', 0.14, 130, 12, 28); },
  蹲后: (w, t, c) => { w.pose('squat'); at(c, w, 'chest', 0.3, 130, 12, 28); },
  // 0-4 石粉满脸，打喷嚏
  s04: (w, t, c) => { w.pose('squat').mood('喷嚏').u('uDust', 0.85).u('uCrack', 0.35).head({ pitch: -10, yaw: -8, roll: 6 }).ears(-18); LIGHTS.day(c); at(c, w, 'eye', 0.27, 26, -2, 26, [0, -0.04, 0]); },
  // 1-1 眯眼看太阳，肩上坐着小猴
  s11: (w, t, c) => { w.pose('squat').mood('平静').expr({ squint: 0.75, smile: 0.55, brow: -0.2 }).head({ pitch: -14, yaw: 0, roll: 5 }).ears(-8); const k = c.actor('xiaohou'); k.pose?.('sit'); const p = w.point('chest'); k.at(p.x + 0.13, p.y + 0.02, p.z - 0.1); LIGHTS.day(c); c.key({ dir: [0.35, 0.5, 0.75], col: 0xffb070, int: 5 }); at(c, w, 'eye', 0.42, 34, 0, 26, [0, 0.02, 0]); },
  // 2-1 倒挂，与人脸对脸
  s21: (w, t, c) => { hang(w).mood('坏笑'); LIGHTS.hall(c); at(c, w, 'chest', 0.95, 60, -2, 28, [0, 0.12, 0]); },
  s21b: (w, t, c) => { hang(w).mood('坏笑'); LIGHTS.hall(c); at(c, w, 'eye', 0.2, 16, 0, 26, [0, 0.02, 0]); },
  // 4-3 闭一只眼，伸手去捏
  s43: (w, t, c) => { w.pose('stand').mood('坏笑').wink('R').arm('R', { space: 'head', p: [-0.1, -0.15, 2.2], pole: [1, -0.6, 0.2], fingers: [0.35, 0.9, 0.45], palm: [0.85, -0.3, 0.1], hand: 'pinch2' }).head({ pitch: 4, yaw: -4, roll: 8 }); LIGHTS.night(c); c.light(0, w.point('handR').clone().add({ x: 0, y: 0.12, z: 0.04 }), 0xffd9a0, 0.35, 1.5); at(c, w, 'eye', 0.3, 40, 0, 26, [-0.02, -0.03, 0.14]); },
  // 4-4 嚼桃：腮帮透光
  s44: (w, t, c) => { w.pose('squat').mood('平静').chew(t).u('uCheek', 1).expr({ lid: 0.18 }); LIGHTS.night(c); at(c, w, 'eye', 0.21, -34, 0, 26, [0, -0.04, 0]); },
  // 5-8 蜷成一团睡觉，尾巴盖鼻子
  s58: (w, t, c) => { ball(w).mood('睡').tailNose().u('uSoot', 0.4).u('uChest', 0.4); LIGHTS.night(c); c.light(0, w.point('chestP').clone(), 0xffa040, 0.3, 1.4); at(c, w, 'hips', 0.42, 8, 34, 28, [0.1, 0.02, 0.1]); },
  s58b: (w, t, c) => { ball(w).mood('睡').tailNose().u('uSoot', 0.4).u('uChest', 0.4); LIGHTS.night(c); c.light(0, w.point('chestP').clone(), 0xffa040, 0.3, 1.4); at(c, w, 'eye', 0.26, -38, 26, 28); },
  // 6-1 挥 A
  s61: (w, t, c) => { w.pose('stand').mood(t > 1.5 ? '大笑' : '得意').head({ pitch: -4, yaw: -10, roll: 6 }).arm('R', { p: [0.42, 0.85, 0.2], fingers: [0.1, 1, 0.1], palm: [0, 0.1, 1], hand: 'wave' }).arm('L', { space: 'head', p: [1.0, -1.5, 0.95], pole: [1, -0.7, 0.1], fingers: [0.05, 0.95, 0.3], palm: [-0.85, 0.05, -0.45], hand: 'flat' }).tail({ lift: 50, curl: 200 }).u('uSoot', 0.5); LIGHTS.day(c); at(c, w, 'eye', 0.5, 22, -6, 28, [-0.06, 0.06, 0]); },
  // 7-3 捂眼睛；看自己被照亮的手心
  s73: (w, t, c) => { w.pose('lotus').mood('用力').head({ pitch: 12, yaw: 0, roll: 0 }); for (const s of 'LR') w.arm(s, { space: 'head', p: [0.5, -0.5, 0.8], pole: [1, -0.9, 0.2], fingers: [-0.42, 0.9, 0], palm: [-0.15, -0.05, -1], hand: 'flat' }); w.u('uEye', 1).u('uCore', 1); LIGHTS.night(c); at(c, w, 'eye', 0.3, 14, 0, 26, [0, -0.04, 0.05]); },
  s73b: (w, t, c) => { w.pose('lotus').mood('愣').head({ pitch: 20, yaw: -4, roll: 4 }); for (const s of 'LR') w.arm(s, { space: 'head', p: [0.36, -1.7, 1.35], pole: [1, -0.6, 0.1], fingers: [-0.25, 0.55, 0.8], palm: [0, 0.75, -0.65], hand: 'relax' }); w.gaze(w.point('handR'), 1).u('uEye', 1).u('uCore', 0.7); LIGHTS.night(c); const a = w.point('handL'), b = w.point('handR'); c.light(0, [(a.x + b.x) / 2, a.y + 0.14, a.z + 0.02], 0xffc060, 0.16, 1.2); at(c, w, 'eye', 0.34, 26, 4, 26, [0, -0.1, 0.1]); },
  // 7-5 盘腿坐好，脚尖发抖
  s75: (w, t, c) => { w.pose('lotus').mood('憋笑').ears(12).toes({ L: 25 * Math.sin(t * 31), R: 0 }).tremble(t); LIGHTS.night(c); at(c, w, 'hips', 0.62, 20, 6, 28, [0, 0.22, 0]); },
  // 尾巴尖发抖
  尾抖: (w, t, c) => { w.pose('stand').mood('憋笑').tremble(t); at(c, w, 'hips', 0.7, 150, 8, 28, [0, 0.1, -0.1]); },
  脚: (w, t, c) => { w.pose('neutral').toes({ L: 30 }); at(c, w, 'hips', 0.22, 35, 18, 26, [0, -0.52, 0.06]); },
  灰: (w, t, c) => { w.mood('困').u('uSoot', 1); near(c, w, 'eye', 0.215, 24, 1, 24, -0.03); },
  裂: (w, t, c) => { w.mood('平静').u('uCrack', 1).u('uDust', 0.6); LIGHTS.night(c); near(c, w, 'eye', 0.215, 24, 1, 24, -0.03); },
});
/** 尾巴勾枝倒挂：整个人翻过来，枝在 y=2.6 */
function hang(w) { return w.pose('neutral').at(0, 2.35, 0).face(180).tilt([180, 0, 0]).leg('L', { p: [0.1, 0.5, 0.3], pole: [0.5, 0, 1], foot: [30, 0], air: 1 }).leg('R', { p: [0.12, 0.3, 0.02], pole: [0.6, 0, 1], foot: [40, 0], air: 1 }).arm('R', { p: [0.3, 0.7, 0.35], pole: [1, 0, -0.3], hand: 'relax' }).arm('L', { p: [0.1, 0.95, 0.15], hand: 'relax' }).tailHook([0, 2.0, -0.45]); }
/** 蜷成一团侧卧 */
function ball(w) { return w.pose('curlUp').at(0, 0, 0); }
export default castLab('wukongBare', { poses });
