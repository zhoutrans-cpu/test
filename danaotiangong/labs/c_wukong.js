// 悟空总验收台：四套行头的全身与脸、全部神态、手形，以及分镜里他的十六场戏（按原文摆、打对应的光）。
//   --lab c_wukong                       全部（很多，建议点名）
//   命名：p:全<造型>  p:背<造型>  p:脸<造型>  p:<神态>（大圣装近脸） p:手<手形>  p:s04 … p:s88（镜号）
// 官帽、金箍棒的细看在 c_wukong_gear.js，脸的考场在 c_wk_d.js。
import { castLab, LIGHTS } from './cast_kit.js';
import '../src/cast/wukong.js';
import '../src/cast/xiaohou.js';
import { MOODS } from '../src/cast/wukong.js';
import { HOME } from '../src/cast/kit.js';

const D = Math.PI / 180, LOOKS = ['bare', 'shihou', 'dasheng', 'bagua', 'lu'];
/** 对着某个挂点取景：r 半幅高（米），az 方位、el 仰角（度），d 世界偏移；只摆机位与阴影，不动光 */
const at = (c, w, name, r, az, el, fov = 26, d = [0, 0, 0]) => { const p = w.point(name), q = [p.x + d[0], p.y + d[1], p.z + d[2]]; c.orbit(q, r / Math.tan((fov * D) / 2), az * D, el * D, fov); c.shadow(q, Math.max(r * 2, 0.4)); c.clip(0.03, 400); };
/** 影棚光跟着机位转 */
const studio = (c, az) => { const a = az * D; c.key({ dir: [Math.sin(a + 1.9), 0.75, Math.cos(a + 1.9)] }); c.fill({ dir: [Math.sin(a - 0.6), 0.3, Math.cos(a - 0.6)] }); };
const poses = {};
for (const l of LOOKS) {
  poses['全' + l] = (w, t, c) => { w.look(l).pose('proud').mood('得意'); c.orbit([0, 0.92, 0], 3.7, 28 * D, 3 * D, 32); c.shadow([0, 0.9, 0], 1.4); };
  poses['背' + l] = (w, t, c) => { w.look(l).pose('neutral').tail({ lift: 5, curl: 110, side: 34 }); c.orbit([0, 0.92, 0], 3.7, 205 * D, 5 * D, 32); c.shadow([0, 0.9, 0], 1.4); studio(c, 205); };
  poses['脸' + l] = (w, t, c) => { w.look(l).mood('平静').alive(0); at(c, w, 'eye', 0.22, 26, 2, 24, [0, -0.02, 0]); studio(c, 26); };
}
for (const m of Object.keys(MOODS)) poses[m] = (w, t, c) => { w.look('dasheng').mood(m).alive(0); at(c, w, 'eye', 0.2, 22, 1, 24, [0, -0.03, 0]); studio(c, 22); };
poses.眨 = (w, t, c) => { w.mood('坏笑').wink('R').alive(0); at(c, w, 'eye', 0.2, 22, 1, 24, [0, -0.03, 0]); studio(c, 22); };
const hand = (h, az, el, x) => (w, t, c) => { w.look('shihou').arm('R', { p: [0.1, 0.12, 0.7], fingers: [0, 1, 0.1], palm: [0, 0, 1], hand: h, ...x }); at(c, w, 'handR', 0.13, az, el, 24, [0, 0.07, 0]); studio(c, az); };
Object.assign(poses, { 手pinch2: hand('pinch2', 12, 0), 手wave: hand('wave', 12, 0), 手palm: hand('palm', 12, 25, { fingers: [0, 0.1, 1], palm: [0, 1, 0] }), 手fist: hand('fist', 12, 0), 手grip: hand('grip', 40, 10), 手背: hand('wave', 190, 0) });

// ———————————————————————————————————————————— 试戏
/** 挥A 的身子：右手高举张开，左手拢在嘴边。6-1、8-7 共用，两次必须一模一样。sw 挥动幅度 -1..1 */
export const huiA = (w, sw = 0, k = 1) => w.pose('stand').head({ pitch: -5, yaw: -8, roll: 6 })
  .arm('R', { p: [0.42 + 0.16 * sw, 0.85 - 0.03 * Math.abs(sw), 0.2], fingers: [0.1 + 0.35 * sw, 1, 0.1], palm: [0, 0.1, 1], hand: 'wave' }, k)
  .arm('L', { space: 'head', p: [0.98, -1.5, 0.95], pole: [1, -0.7, 0.1], fingers: [0.05, 0.95, 0.3], palm: [-0.85, 0.05, -0.45], hand: 'flat' }, k);
/** 尾巴勾枝倒挂：整个人翻过来，枝在 y=2.0 */
export const hang = (w) => w.pose('neutral').at(0, 2.35, 0).face(180).tilt([180, 0, 0]).leg('L', { p: [0.1, 0.5, 0.3], pole: [0.5, 0, 1], foot: [30, 0], air: 1 }).leg('R', { p: [0.12, 0.3, 0.02], pole: [0.6, 0, 1], foot: [40, 0], air: 1 }).arm('R', { p: [0.3, 0.7, 0.35], pole: [1, 0, -0.3], hand: 'relax' }).arm('L', { p: [0.1, 0.95, 0.15], hand: 'relax' }).tailHook([0, 2.0, -0.45]);
/** 捂眼：k 0..1 */
export const wuyan = (w, k = 1) => { for (const s of 'LR') w.arm(s, { space: 'head', p: [0.42, -0.52, 1.02], pole: [1, -0.9, 0.2], fingers: [-0.34, 0.94, 0], palm: [-0.1, -0.05, -1], hand: 'flat' }, k); return w; };
/** 捧着看：两手在胸前拢成碗 */
export const peng = (w, k = 1, y = 0, z = 0) => { for (const s of 'LR') w.arm(s, { space: 'mid', p: [0.17, -0.02 + y, 0.5 + z], pole: [1, -0.7, 0], fingers: [-0.35, 0.2, 0.9], palm: [-0.42, 0.9, -0.2], hand: 'palm' }, k); return w; };
Object.assign(poses, {
  // 0-4 石粉满脸，打喷嚏（晨光）
  s04: (w, t, c) => { w.look('shihou').pose('squat').mood('喷嚏').u('uDust', 0.8).u('uCrack', 0.3).head({ pitch: -10, yaw: -8, roll: 6 }).ears(-18); LIGHTS.day(c); at(c, w, 'eye', 0.27, 26, -2, 26, [0, -0.04, 0]); },
  // 0-4 抬手挡光，从指缝里看太阳
  s04b: (w, t, c) => { w.look('shihou').pose('squat').mood('愣').expr({ squint: 0.4, open: 0.08 }).u('uDust', 0.6).head({ pitch: -8, roll: 5 }).arm('R', { space: 'head', p: [-0.2, -0.35, 1.7], pole: [1, -0.6, 0.2], fingers: [-0.15, 1, 0.1], palm: [0, -0.1, 1], hand: 'wave' }); LIGHTS.day(c); c.key({ dir: [0.1, 0.45, 0.85], col: 0xffb070, int: 5 }); at(c, w, 'eye', 0.32, 34, 0, 26, [0, -0.04, 0.06]); },
  // 1-1 肩上坐小猴，眯眼看太阳
  s11: (w, t, c) => { const k = c.actor('xiaohou'); w.look('shihou').pose('squat').mood('平静').expr({ squint: 0.3, smile: 0.8, brow: 0.6 }).crescent(0.5).head({ pitch: -12, yaw: 0, roll: 5 }).ears(-8); const p = w.point('chest'); k.pose('sit').mood('盼').at(p.x + 0.14, p.y + 0.1, p.z - 0.04).head({ pitch: -10 }); LIGHTS.day(c); c.key({ dir: [0.35, 0.5, 0.75], col: 0xffb070, int: 5 }); at(c, w, 'eye', 0.42, 34, 0, 26, [0, 0.02, 0]); },
  // 2-1 倒挂，与人脸对脸
  s21: (w, t, c) => { hang(w.look('shihou')).mood('坏笑'); LIGHTS.hall(c); at(c, w, 'chest', 0.95, 60, -2, 28, [0, 0.12, 0]); },
  s21b: (w, t, c) => { hang(w.look('shihou')).mood('坏笑'); LIGHTS.hall(c); at(c, w, 'eye', 0.22, 16, 0, 26, [0, 0.02, 0]); },
  // 3-2 横棍坐着晃腿，官帽一扣到肩，扒开露一只眼
  s32: (w, t, c) => { const s = Math.sin(t * 3); w.at(0, 0.7, 0).pose('throne').mood('愣').leg('L', { p: [0.08, 0.32, 0.42 + 0.1 * s], foot: [20, 0], air: 1 }).leg('R', { p: [0.08, 0.32, 0.42 - 0.1 * s], foot: [20, 0], air: 1 }).arm('L', { p: [0.55, -0.62, 0.05], fingers: [0.2, -0.1, 1], palm: [0, -1, 0], hand: 'grip' }).hat({ on: 1, turn: 0, lift: 1 }).hold('staff', 'R', { mode: 'free', pos: [-0.95, 0.98, -0.02], dir: [1, 0, 0] }); LIGHTS.hall(c); c.cam([0, 1.5, 4.2], [0, 1.5, 0], 30); c.shadow([0, 1.6, 0], 1.6); },
  s32b: (w, t, c) => { w.pose('neutral').mood('愣').hat({ on: 1, lift: 1 }); LIGHTS.hall(c); at(c, w, 'eye', 0.34, -6, 1, 26, [0, 0.03, 0]); },
  // 4-3 闭一只眼伸手去捏（夜，树枝上，手边一粒小暖光）
  s43: (w, t, c) => { w.pose('stand').mood('坏笑').wink('R').arm('R', { space: 'head', p: [-0.1, -0.15, 2.2], pole: [1, -0.6, 0.2], fingers: [0.35, 0.9, 0.45], palm: [0.85, -0.3, 0.1], hand: 'pinch2' }).head({ pitch: 4, yaw: -4, roll: 8 }).u('uChest', 0.6); LIGHTS.night(c); c.light(0, w.point('handR').clone().add({ x: 0, y: 0.12, z: 0.04 }), HOME, 0.3, 1.5); at(c, w, 'eye', 0.32, 40, 0, 26, [-0.02, -0.03, 0.14]); },
  // 4-4 咬桃咀嚼：腮帮透出橘红光
  s44: (w, t, c) => { w.pose('throne').at(0, 0.5, 0).mood('平静').chew(t).u('uCheek', 1).u('uChest', 0.8).expr({ lid: 0.12 }).arm('R', { space: 'head', p: [0.62, -1.5, 1.25], pole: [1, -0.8, 0.1], fingers: [-0.5, 0.5, 0.6], palm: [-0.4, 0.8, -0.3], hand: 'claw' }).arm('L', { p: [0.2, -0.75, 0.35], hand: 'relax' }); LIGHTS.night(c); c.light(0, w.point('mouth').clone().add({ x: -0.06, y: -0.06, z: 0.16 }), HOME, 0.16, 1); at(c, w, 'eye', 0.26, -30, 0, 26, [0, -0.06, 0]); },
  // 5-1 扛棍背影
  s51: (w, t, c) => { w.pose('shoulder').tail({ lift: -5, curl: 120, side: -34 }).hold('staff', 'R').u('uChest', 1); LIGHTS.night(c); const p = w.point('chest'); c.light(0, [p.x, p.y, p.z + 0.4], 0xfff0d0, 0.8, 3); c.orbit([0, 0.95, 0], 3.3, 150 * D, 5 * D, 32); c.shadow([0, 0.9, 0], 1.4); },
  // 5-8 炉中蜷睡：怀里的桃、毛上的灰、尾巴盖鼻子
  s58: (w, t, c) => { w.look('bagua').pose('curlUp').mood('睡').tailNose().u('uSoot', 0.35).u('uChest', 0.4); LIGHTS.night(c); c.light(0, w.point('chestP').clone(), 0xfff0d0, 0.25, 1.4); at(c, w, 'eye', 0.42, -82, 34, 28, [-0.06, -0.04, 0.12]); },
  s58b: (w, t, c) => { w.look('bagua').pose('curlUp').mood('睡').tailNose().u('uSoot', 0.35).u('uCrack', 0.8); LIGHTS.night(c); at(c, w, 'eye', 0.24, -76, 40, 28); },
  // 5-10 踩着擎天柱往上跑
  s510: (w, t, c) => { w.look('bagua').at(0, 20, 0).tilt([-90, 0, 0]).run(60 + t * 9).mood('用力').u('uSoot', 0.4); LIGHTS.night(c); c.key({ dir: [-0.8, 0.3, -0.7], int: 4 }); c.fx('ruyi', { from: [0, -80, 5], to: [0, 120, 5], thick: 222 }); c.light(0, [0.9, 21.6, -1.2], 0xfff0d0, 5, 0); c.cam([-1.7, 18.4, -1.5], [0.02, 20.4, 0.2], 40); c.shadow([0, 20, 0], 3); },
  // 6-1 挥A：正面中近景
  s61: (w, t, c) => { huiA(w.look('bagua'), Math.sin(t * 6) * (t < 2 ? 1 : 0)).mood(t > 1.5 ? '大笑' : '得意').he('ear').tail({ lift: 50, curl: 200 }).u('uSoot', 0.35).u('uEye', 0.12).u('uCore', 0.3).u('uChest', 0.8); LIGHTS.hall(c); c.cam([0, 1.42, 3.3], [-0.06, 1.42, 0], 20); c.shadow([0, 1.3, 0], 1); },
  // 6-3 停在半空的手，两指自己合了一下
  s63: (w, t, c) => { huiA(w.look('bagua')).mood('愣').arm('R', { p: [0.42, 0.85, 0.2], fingers: [0.1, 1, 0.1], palm: [0.75, 0.1, 0.65], hand: t > 1.5 ? 'pinchShut' : [8, 14, 6, 16, 26, 18, 24, 10] }).u('uSoot', 0.35); LIGHTS.hall(c); at(c, w, 'handR', 0.17, 14, 0, 14, [0, 0.03, 0]); },
  // 6-5 抬头看殿顶的灯，断枝
  s65: (w, t, c) => { w.look('bagua').pose('neutral').mood('心疼').head({ pitch: -16, yaw: 14 }).he('ear').u('uSoot', 0.35).u('uEye', 0.12).u('uCore', 0.3).u('uChest', 0.6); LIGHTS.hall(c); c.key({ dir: [-0.3, 0.85, 0.4], col: 0xfff2dc, int: 2.6 }); c.hemi({ sky: 0xfff8ea, gnd: 0x8a7a68, int: 0.5 }); at(c, w, 'eye', 0.24, 38, -8, 26, [0, -0.03, 0]); },
  // 6-9 双手捧桃，光把脸照得雪亮
  s69: (w, t, c) => { peng(w.look('bagua').pose('neutral')).mood('心疼').head({ pitch: 14, yaw: -4 }).he('ear').u('uSoot', 0.3).u('uEye', 0.1).u('uCore', 0.3); const a = w.point('palmL'), b = w.point('palmR'), q = [(a.x + b.x) / 2, (a.y + b.y) / 2 + 0.05, (a.z + b.z) / 2]; w.gaze(q, 0.8); LIGHTS.night(c); c.light(0, [q[0], q[1] + 0.05, q[2] + 0.03], 0xfff0d0, 0.3, 2.5); at(c, w, 'eye', 0.36, 12, 3, 26, [0, -0.13, 0.12]); },
  // 7-3 捂眼睛；看自己被照亮的手心
  s73: (w, t, c) => { wuyan(w.look('bagua').pose('lotus').mood('用力').head({ pitch: 12 })).he('ear').u('uSoot', 0.3).u('uEye', 1).u('uCore', 1); LIGHTS.night(c); at(c, w, 'eye', 0.3, 14, 0, 26, [0, -0.04, 0.05]); },
  s73b: (w, t, c) => { w.look('bagua').pose('lotus').mood('愣').expr({ open: 0.02, smile: 0.3 }).head({ pitch: 20, yaw: -4, roll: 4 }).he('ear').u('uSoot', 0.3); for (const s of 'LR') w.arm(s, { space: 'head', p: [0.36, -1.7, 1.35], pole: [1, -0.6, 0.1], fingers: [-0.25, 0.55, 0.8], palm: [0, 0.75, -0.65], hand: 'relax' }); w.gaze(w.point('handR'), 1).u('uEye', 0.5).u('uCore', 1); LIGHTS.night(c); const a = w.point('handL'), b = w.point('handR'); c.light(0, [(a.x + b.x) / 2, a.y + 0.14, a.z + 0.04], HOME, 0.2, 1.2); at(c, w, 'eye', 0.36, 26, 4, 26, [0, -0.11, 0.1]); },
  // 7-5 盘腿坐好，脚尖发抖，尾巴发抖
  s75: (w, t, c) => { w.look('bagua').pose('lotus').mood('憋笑').ears(12).toes({ L: 25 * Math.sin(t * 31) }).tremble(t).he('ear').u('uSoot', 0.3).u('uEye', 0.4).u('uCore', 1); LIGHTS.night(c); at(c, w, 'hips', 0.68, 6, 4, 30, [0, 0.36, 0]); },
  // 7-5 桃核摊在掌心
  s75b: (w, t, c) => { w.look('bagua').pose('lotus').mood('心疼').head({ pitch: 18, yaw: -10 }).he('palmR').arm('R', { space: 'mid', p: [0.02, -0.12, 0.55], pole: [1, -0.6, 0], fingers: [0.1, 0.15, 1], palm: [0, 1, 0], hand: 'palm' }).u('uSoot', 0.3).u('uEye', 0.4).u('uCore', 1); w.gaze(w.point('palmR'), 1); LIGHTS.night(c); const p = w.point('palmR'); c.light(0, [p.x, p.y + 0.13, p.z + 0.05], HOME, 0.18, 1.2); at(c, w, 'eye', 0.42, 24, 6, 26, [0, -0.2, 0.12]); },
  // 7-6 趴在指尖边往下看
  s76: (w, t, c) => { w.look('bagua').at(0, 0.6, 0).pose('prone').mood('心疼').head({ pitch: 4, yaw: 4 }).alive(0).u('uEye', 0.6).u('uCore', 1).u('uSoot', 0.3); LIGHTS.night(c); c.key({ dir: [0.5, -0.1, 0.85], int: 1.2 }); at(c, w, 'eye', 0.3, 24, -26, 28); },
  // 8-7 布衣挥A：机位与 6-1 重合
  s87: (w, t, c) => { huiA(w.look('lu')).mood('笑眼').expr({ smile: 1 }).crescent(0.75).u('uEye', 0.12).tail({ lift: 50, curl: 200 }); LIGHTS.night(c); c.key({ dir: [0.35, 0.45, 0.8], int: 2.2 }); c.light(0, [-0.9, 0.9, 1.6], HOME, 0.9, 6); c.cam([0, 1.42, 3.3], [-0.06, 1.42, 0], 20); c.shadow([0, 1.3, 0], 1); },
  // 8-8 黑里睁开两只弯弯的眼睛
  s88: (w, t, c) => { w.look('lu').mood('笑眼').alive(0).u('uEye', 1).u('uCore', 1); LIGHTS.night(c); c.key({ int: 0.25 }); c.fill({ int: 0.1 }); c.hemi({ int: 0.12 }); c.rim({ int: 0.7 }); const p = w.point('eye'); c.light(0, [p.x, p.y - 0.05, p.z + 0.22], HOME, 0.12, 1.4); at(c, w, 'eye', 0.24, 20, 2, 26, [0, -0.02, 0]); },
  // —— 状态量
  石粉: (w, t, c) => { w.look('shihou').mood('愣').u('uDust', 0.9); at(c, w, 'chest', 0.42, 24, 2, 26, [0, 0.12, 0]); studio(c, 24); },
  裂纹: (w, t, c) => { w.look('bagua').mood('困').u('uCrack', 1).u('uSoot', 0.3); LIGHTS.night(c); at(c, w, 'chest', 0.42, 24, 2, 26, [0, 0.12, 0]); },
  火眼: (w, t, c) => { w.look('bagua').mood('怒').u('uEye', 1).u('uCore', 0.45).u('uSoot', 0.7); LIGHTS.night(c); at(c, w, 'eye', 0.2, 18, 0, 24, [0, -0.03, 0]); },
  怀桃: (w, t, c) => { w.look('dasheng').pose('neutral').mood('得意').u('uChest', 1); LIGHTS.night(c); at(c, w, 'chest', 0.5, 20, 2, 26, [0, 0.1, 0]); },
});
export default castLab('wukong', { look: 'dasheng', poses });
