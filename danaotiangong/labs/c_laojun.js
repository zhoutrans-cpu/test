// 太上老君试戏：头肩特写为主
import { castLab, LIGHTS, talk } from './cast_kit.js';
import '../src/cast/laojun.js';
const D = Math.PI / 180;
const near = (c, w, p, r, az = 25, el = 3, fov = 26) => { const q = w.point(p); c.orbit([q.x, q.y, q.z], r / Math.tan(fov * D / 2), az * D, el * D, fov); c.shadow([q.x, q.y, q.z], r * 2.2); };
/** 八卦炉口：白焰从下方和背后照上来 */
const furnace = (c, w) => { c.key({ dir: [0.3, -0.25, 0.9], col: 0xfff4e4, int: 3.4 }); c.fill({ dir: [-0.6, 0.3, 0.7], col: 0x9ac0d8, int: 0.5 }); c.hemi({ sky: 0x4a6a80, gnd: 0xfff0dc, int: 0.5 }); c.rim({ col: 0x9adce8, int: 1.6 }); };
export default castLab('laojun', { poses: {
  peer: (w, t, c) => { w.peer(1).mood('贪看').expr({ open: talk(t) }); near(c, w, 'face', 0.27, 4, -4); furnace(c, w); },
  beard5: (w, t, c) => { w.beard(0.45).mood('愣'); near(c, w, 'face', 0.36, 25); },
  beard: (w, t, c) => { w.beard(1).mood('愣'); near(c, w, 'face', 0.34, 12); furnace(c, w); },
  beards: (w, t, c) => { w.beard(1).mood('愣'); near(c, w, 'face', 0.36, 80); },
  bagua: (w, t, c) => { near(c, w, 'chest', 0.4, 165); },
  plate: (w, t, c) => { w.servePlate(1).mood('好奇'); near(c, w, 'chest', 0.7, 35); },
  fan: (w, t, c) => { w.fanning(t); near(c, w, 'chest', 0.7, 25); },
} });
