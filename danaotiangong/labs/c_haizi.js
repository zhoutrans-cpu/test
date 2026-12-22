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
    up: (w, t, c) => { w.pose('haiYang').mood('惊喜', 0.8).gaze([0.3, 3, 1.4]); cone(c); cu(c, w, 24, -4, 1.15); },
    jump: (w, t, c) => { w.pose('haiTiao').up(0.2).mood('笑'); cone(c); },
    hug: (w, t, c) => { w.pose('haiBao').mood('困', 0.4).floor(0); cone(c); },
    chuang: (w, t, c) => { w.at(0, 0, 0).pose('haiChuang').awe(at(t, 0.8, 2.6)).sill([0.13, 0.66, 0.29], [-0.13, 0.66, 0.29]).gaze([0.4, 2.4, 2.4], at(t, 0.4, 1.4)); cone(c); c.orbit([0, 0.82, 0.1], 2, 18 * D, -4 * D, 24); },
    tui: (w, t, c) => { w.pose('haiTui').mood('好奇').gaze([0.4, 1.8, 2.4]); cone(c); c.orbit([0, 0.7, 0.1], 2.4, 30 * D, 0, 30); },
    rou: (w, t, c) => { w.mood('困').rub(t); cone(c); cu(c, w, 14, -2, 1.5); },
    hui: (w, t, c) => { w.mood('笑').wave(t); cone(c); },
    awe0: (w, t, c) => { w.cry(1).awe(0.25).gaze([0.35, 1.5, 2.2]); cone(c); cu(c, w); }, awe1: (w, t, c) => { w.cry(1).awe(0.6).gaze([0.35, 1.5, 2.2]); cone(c); cu(c, w); }, awe2: (w, t, c) => { w.cry(1).awe(1).gaze([0.35, 1.5, 2.2]); cone(c); cu(c, w); },
    lo: (w, t, c) => { w.far(); cone(c); }, lonv: (w, t, c) => { w.look('nv').far(); cone(c); }, yuan: (w, t, c) => { cone(c); c.orbit([0, 0.56, 0], 26, 20 * D, 6 * D, 24); },
    shou: (w, t, c) => { w.pose('haiChuang').sill([0.13, 0.66, 0.29], [-0.13, 0.66, 0.29]); cone(c); c.orbit([0.1, 0.68, 0.25], 1.0, 50 * D, 20 * D, 24); },
    zheng: (w, t, c) => { c.orbit([0, 0.56, 0], 2.7, 24 * D, 3 * D, 25); }, nvz: (w, t, c) => { w.look('nv').mood('笑', 0.4); c.orbit([0, 0.56, 0], 2.7, 24 * D, 3 * D, 25); }, jin: (w, t, c) => { w.gaze([0.4, 1.5, 2.2]); cone(c); cu(c, w, 24, -3, 0.72); },
    yi: (w, t, c) => { w.pose('haiYang'); cone(c); c.orbit([0, 0.5, 0.05], 1.5, 16 * D, 8 * D, 26); }, yinv: (w, t, c) => { w.look('nv').pose('haiYang'); cone(c); c.orbit([0, 0.5, 0.05], 1.5, -16 * D, 8 * D, 26); },
    nvq: (w, t, c) => { w.look('nv'); cone(c); }, bihe: (w, t, c) => { w.expr({ lid: 1 }); cone(c); cu(c, w); },
    nvb: (w, t, c) => { w.look('nv'); cone(c); c.orbit([0, 0.56, 0], 3.2, 150 * D, 6 * D, 24); },
    bei: (w, t, c) => { cone(c); c.orbit([0, 0.56, 0], 3.2, 150 * D, 6 * D, 24); },
  },
});
