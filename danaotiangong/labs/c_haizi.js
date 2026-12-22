// 灯下人家的小孩：标准视图、神态、动作、窗口与光锥
import { castLab, LIGHTS } from './cast_kit.js';
import '../src/cast/haizi.js';
import { at, lerp } from '../src/lib/util.js';
const D = Math.PI / 180;
/** 桃灯从头顶照下来的一束暖白光，四周是夜 */
const cone = (c) => { c.key({ dir: [0.12, 1, 0.42], col: 0xfff0d2, int: 4.2 }); c.fill({ dir: [-0.5, 0.2, 0.9], col: 0x7f9ad8, int: 0.55 }); c.hemi({ sky: 0x9fb4e8, gnd: 0x6a5a48, int: 0.6 }); c.rim({ col: 0xfff0d2, int: 1.4, dir: [0.1, 0.9, -0.5], p: 2.6 }); c.env('studio', 0.3); };
const cu = (c, w, az = 14, el = -2, k = 1) => { const e = w.point('eye'); c.orbit([e.x, e.y - 0.02, e.z - 0.1], 1.9, az * D, el * D, 15.5 * k); c.shadow([e.x, e.y, e.z], 0.45); };
const mood = (m, f) => (w, t, c) => { w.mood(m); f?.(w, t, c); cone(c); w.gaze([0.35, 1.5, 2.2]); cu(c, w); };
export default castLab('haizi', {
  poses: {
    kun: mood('困'), pa: mood('怕'), haoqi: mood('好奇'), jingxi: mood('惊喜'), xiao: mood('笑'), ku: (w, t, c) => { w.cry(1); cone(c); w.gaze([0.2, 0.8, 2.2]); cu(c, w); },
    nv: (w, t, c) => { w.look('nv').mood('笑', 0.6); cone(c); w.gaze([0.3, 1.2, 2.2]); cu(c, w, 20); },
    up: (w, t, c) => { w.pose('haiUp').mood('惊喜', 0.8).gaze([0.3, 3, 1.4]); cone(c); cu(c, w, 24, -4, 1.15); },
    jump: (w, t, c) => { w.pose('haiJump').up(0.2).mood('笑'); cone(c); },
    hug: (w, t, c) => { w.pose('haiHug').mood('困', 0.4).floor(0); cone(c); },
    nvq: (w, t, c) => { w.look('nv'); cone(c); }, bihe: (w, t, c) => { w.expr({ lid: 1 }); cone(c); cu(c, w); },
    nvb: (w, t, c) => { w.look('nv'); cone(c); c.orbit([0, 0.56, 0], 3.2, 150 * D, 6 * D, 24); },
    bei: (w, t, c) => { cone(c); c.orbit([0, 0.56, 0], 3.2, 150 * D, 6 * D, 24); },
  },
});
