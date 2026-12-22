// 悟空·装 的实验台：披挂穿在真身上看造型、合身与试戏。
import { castLab, LIGHTS } from './cast_kit.js';
import '../src/cast/wukong.js';

const head = (c, w, az = 20, el = 2, k = 1, y = 0) => { const p = w.point('eye'); c.orbit([p.x, p.y + 0.06 + y, p.z - 0.05], 0.75 * k, az * Math.PI / 180, el * Math.PI / 180, 24); c.shadow([p.x, p.y, p.z], 0.5); };
const staffShot = (id, len, thick, cam, o = {}) => ({ id, dur: 3, run(t, u, c) { c.set('caststudio'); const f = c.fx('ruyi', { from: [0, 0, 0], to: [0, len, 0], thick, ...o }); cam(c, t); c.post({ bloom: 0.5 }); return f; } });
export default castLab('wukong', { look: 'dasheng',
  poses: {
    hatfront: (w, t, c) => { w.pose('neutral').hat({ on: 1 }); head(c, w, 12, 3, 1.75, 0.05); },
    hatside: (w, t, c) => { w.pose('neutral').hat({ on: 1, turn: 25 }); head(c, w, 60, 6, 1.75, 0.05); },
    hatlift: (w, t, c) => { w.pose('neutral').hat({ on: 1, lift: 1 }); head(c, w, -10, 2, 1.35, -0.05); },
    crown: (w, t, c) => { w.pose('neutral'); head(c, w, 25, 4, 0.8, 0.06); },
    crownback: (w, t, c) => { w.pose('neutral'); head(c, w, 150, 14, 1.3, 0.1); },
    plume: (w, t, c) => { w.pose('neutral'); c.orbit([0, 1.35, -0.3], 4.2, 1.1, 0.06, 24); },
    shihou: (w) => { w.look('shihou'); },
    lu: (w) => { w.look('lu'); },
    luback: (w, t, c) => { w.look('lu'); c.orbit([0, 0.75, 0], 3.6, 2.6, 0.1, 26); },
    bagua: (w, t, c) => { w.look('bagua').u('uSoot', 0.6); },
    chest: (w, t, c) => { w.pose('neutral'); c.orbit([0, 1.02, 0.02], 1.25, 0.45, 0.06, 26); c.shadow([0, 1, 0], 0.5); },
    chestback: (w, t, c) => { w.pose('neutral'); c.orbit([0, 1.02, 0.02], 1.4, 2.7, 0.12, 26); c.shadow([0, 1, 0], 0.5); },
    waist: (w, t, c) => { w.pose('neutral'); c.orbit([0, 0.72, 0.02], 1.15, 0.3, 0.02, 26); c.shadow([0, 0.7, 0], 0.5); },
    boots: (w, t, c) => { w.pose('neutral'); c.orbit([0, 0.16, 0.04], 1.0, 0.75, 0.2, 26); c.shadow([0, 0.2, 0], 0.5); },
    // —— 试戏（机位、光按分镜近似）
    s32: (w, t, c) => { w.at(0, 0.7, 0).pose('throne').hat({ on: 1, turn: t > 1 ? 0 : 20, lift: 1 }).hold('staff', 'R', { mode: 'free', pos: [-0.95, 0.98, -0.02], dir: [1, 0, 0] }); LIGHTS.hall(c); c.cam([0, 1.75, 4.2], [0, 1.75, 0], 30); c.shadow([0, 1.6, 0], 1.6); },
    s33: (w, t, c) => { w.pose('scratch').he('ear').run(t * 3); LIGHTS.hall(c); },
    s51: (w, t, c) => { w.pose('shoulder').hold('staff', 'R').u('uChest', 1); LIGHTS.night(c); c.orbit([0, 0.9, 0], 3.2, 2.62, 0.1, 30); },
    s52: (w, t, c) => { w.pose('squat').hold('staff', 'R', { mode: 'free', pos: [-3, -0.02, 0], dir: [1, 0, 0], len: 6 }); LIGHTS.night(c); c.orbit([0, 0.5, 0], 3, 0.6, 0.5, 30); },
    s52b: (w, t, c) => { w.pose('thrust').hold('staff', 'R', { len: 5 }); LIGHTS.night(c); },
    s510: (w, t, c) => { w.look('bagua').at(0, 20, 0).tilt([-90, 0, 0]).run(60 + t * 9).u('uSoot', 0.5); LIGHTS.night(c); c.fx('ruyi', { from: [0, -80, 5], to: [0, 120, 5], thick: 222 }); c.cam([-1.3, 17.2, -2.6], [0.1, 20.9, 0.1], 44); c.shadow([0, 20, 0], 3); },
    s61: (w, t, c) => { w.look('bagua').pose('lift').arm('R', { p: [0.42, 0.85, 0.2], fingers: [0.1, 1, 0.1], palm: [0, 0.1, 1], hand: 'wave' }).arm('L', { space: 'head', p: [0.42, -0.42, 1.05], pole: [1, -0.6, 0.2], fingers: [-0.35, 0.75, -0.1], palm: [-0.8, 0, -0.5], hand: 'flat' }).mood('大笑').he('ear').u('uSoot', 0.4); LIGHTS.hall(c); c.orbit([0, 1.2, 0], 3.1, -0.1, 0.02, 24); },
    s75: (w, t, c) => { w.look('bagua').pose('lotus').he('palmR').u('uSoot', 0.4); LIGHTS.night(c); c.orbit([0, 0.55, 0], 2.7, 0.2, 0.06, 30); },
    s75b: (w, t, c) => { w.look('bagua').pose('lotus').he('ear').u('uSoot', 0.4); LIGHTS.night(c); c.orbit([0, 0.4, 0], 2.7, 1.2, 0.3, 30); },
    s87: (w, t, c) => { w.look('lu').pose('stand').arm('R', { p: [0.42, 0.85, 0.2], fingers: [0.1, 1, 0.1], palm: [0, 0.1, 1], hand: 'wave' }).arm('L', { space: 'head', p: [0.42, -0.42, 1.05], pole: [1, -0.6, 0.2], fingers: [-0.35, 0.75, -0.1], palm: [-0.8, 0, -0.5], hand: 'flat' }).mood('得意'); LIGHTS.night(c); c.orbit([0, 1.0, 0], 3.4, -0.1, 0.02, 28); },
    ear: (w, t, c) => { w.pose('neutral').he('ear'); head(c, w, -115, 6, 0.75, -0.04); },
    palm: (w, t, c) => { w.pose('neutral').he('palmR').arm('R', { p: [0.05, -0.2, 0.7], fingers: [0, 0.1, 1], palm: [0, 1, 0], hand: 'palm' }); const p = w.point('handR'); c.orbit([p.x, p.y, p.z + 0.04], 0.8, -0.5, 0.6, 26); c.shadow([p.x, p.y, p.z], 0.3); },
    mao: (w, t, c) => { w.hide('hupi'); c.fx('guanmao', { pos: [0.75, 0.9, 0.2], rot: [0, 20, 0] }); },
    shoulder: (w) => { w.pose('shoulder').hold('staff', 'R'); },
  },
  extra: [
    staffShot('st_cap', 1.9, 1, (c) => c.cam([0.32, 1.95, 0.42], [0, 1.8, 0], 26)),
    staffShot('st_full', 1.9, 1, (c) => c.cam([1.2, 1.2, 3.4], [0, 0.95, 0], 34)),
    staffShot('st_needle', 0.06, 0.03, (c) => { c.cam([0.05, 0.06, 0.12], [0, 0.03, 0], 30); c.clip(0.005, 100); }),
    staffShot('st_mid', 8, 14, (c) => c.cam([3, 1.5, 6], [0, 3.4, 0], 40)),
    staffShot('st_huge', 120, 222, (c) => c.cam([9, 2, 16], [0, 9, 0], 40)),
    staffShot('st_wall', 200, 444, (c) => c.cam([3, 60, 16], [0, 63, 5], 40)),
    staffShot('st_hot', 1.9, 1, (c) => c.cam([0.5, 1.7, 0.9], [0, 1.6, 0], 34), { hot: 1 }),
  ],
});
