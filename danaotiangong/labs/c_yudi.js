// 玉帝试戏：3-1 端坐、4-5 珠帘特写、5-11 风掀一缕、6-5 半张脸、6-6 起身让座、6-8 空座旁
import * as THREE from 'three';
import { castLab, LIGHTS } from './cast_kit.js';
import { defineSet } from '../src/engine/registry.js';
import { mat, mesh } from '../src/engine/mat.js';
import { at, clamp } from '../src/lib/util.js';
import { DAIS as D } from '../src/cast/yudi_pose.js';
import '../src/cast/yudi.js';
defineSet('yudi_zuo', () => { const root = new THREE.Group(), st = mat({ color: 0xe6e0d2, roughness: 0.4, surf: 's.col*=.9+.14*fbm(p*3.);' }); const B = (lo, hi) => { const x = mesh(new THREE.BoxGeometry(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]), st); x.position.set((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2); root.add(x); };
  B([-1.12, -0.4, -0.8], [1.12, D.seatY, 0.4]); B([-1.1, 0, -0.85], [1.1, 2.6, -0.55]); B([-D.footHalf, -0.1, 0], [D.footHalf, D.footY, D.footZ[1]]); B([-6, -0.6, -4], [6, 0, D.edgeZ]); for (let i = 1; i <= D.steps; i++) B([-6, -i * D.rise - 0.6, -4], [6, -i * D.rise, D.edgeZ + i * D.tread]);
  return { root, look: { key: { dir: [0.3, 0.85, 0.45], col: 0xfff0d8, int: 3 }, fill: { dir: [-0.5, 0.2, 0.8], col: 0xdfe4ff, int: 0.8 }, hemi: { sky: 0xeef0ff, gnd: 0xb8a888, int: 0.7 }, env: { id: 'studio', k: 0.6 }, rim: { col: 0xfff0d0, int: 1, dir: [-0.6, 0.5, -0.7] }, bg: 0x1c2436 } }; });
const zuo = (f, dur = 3) => ({ dur, run(t, u, c) { c.set('yudi_zuo'); const w = c.actor('yudi'); w.at(0, 0, 0); f(w, t, c); } });
const face = (c, w, az, el, r, fov = 20, dy = 0) => { const e = w.point('eye'), q = [e.x, e.y - 0.03 + dy, e.z - 0.06]; c.orbit(q, r / Math.tan((fov * Math.PI) / 360), (az * Math.PI) / 180, (el * Math.PI) / 180, fov); c.shadow(q, r * 2.4); };
const dim = (c) => { c.key({ dir: [-0.8, 0.35, 0.35], col: 0xffe2b4, int: 2.6 }); c.fill({ dir: [0.6, 0.2, 0.7], col: 0x6a86c0, int: 0.35 }); c.hemi({ sky: 0x4a5a80, gnd: 0x2a241c, int: 0.35 }); c.rim({ col: 0xaac4ff, int: 1.6, dir: [0.5, 0.4, -0.7] }); c.env('studio', 0.18); };
const extra = {
  zuo: zuo((w, t, c) => { w.sit(); c.orbit([0, 0.62, 0.7], 8.4, 0, 0.05, 24); c.shadow([0, 0.5, 0.8], 3.4); }), zuoq: zuo((w, t, c) => { w.sit(); c.orbit([0, 0.62, 0.6], 8, 0.62, 0.22, 24); c.shadow([0, 0.5, 0.8], 3.4); }), jin: zuo((w, t, c) => { w.sit(); c.orbit([0, 1.2, 0.2], 3.6, 0.35, 0.02, 24); c.shadow([0, 1, 0.4], 1.8); }), shou: zuo((w, t, c) => { w.sit(); c.orbit([0.25, 0.86, 0.45], 1.9, 0.5, 0.35, 22); c.shadow([0.2, 0.8, 0.4], 0.9); }),
  zhu: zuo((w, t, c) => { w.sit().curtain({ sway: 0.5 }); face(c, w, 22, 2, 0.2); }), zhu0: zuo((w, t, c) => { w.sit().mood('命', at(t, 0.5, 1)); face(c, w, 0, 0, 0.24); }),
  yilv: zuo((w, t, c) => { w.sit().mood('怔', at(t, 0.3, 0.8)).curtain({ open: at(t, 0.2, 1.2), only: [7.5, 2.6], gust: 0.3 }); face(c, w, -8, 0, 0.2); }),
  banlian: zuo((w, t, c) => { w.sit().mood('倦').mood('悲悯', at(t, 1.2, 2.4)).eyes({ pitch: 6 }).curtain({ open: at(t, 0.1, 1.1), side: 1, sway: 0.4 }); dim(c); face(c, w, 24, -1, 0.17); }),
  banlian0: zuo((w, t, c) => { w.sit().mood('倦').eyes({ pitch: 4 }).curtain({ open: 1, side: -1 }); face(c, w, 0, 0, 0.17); }), lian: zuo((w, t, c) => { w.sit().vis(['beads'], false).mood('倦'); face(c, w, 0, 0, 0.15); }), lianq: zuo((w, t, c) => { w.sit().vis(['beads'], false).mood('倦'); face(c, w, 38, 2, 0.15); }),
  qishen: zuo((w, t, c) => { w.rise(at(t, 0.3, 2.3)); if (t > 2.6) w.aside(at(t, 2.6, 4.4)); c.orbit([-0.3, 0.8, 0.6], 9, 0.35, 0.12, 24); c.shadow([-0.3, 0.6, 0.8], 3.6); }, 5),
  kongzuo: zuo((w, t, c) => { w.aside(1).mood('松').starlight(1); LIGHTS.night(c); c.orbit([-0.5, 0.75, 0.6], 9, 0.0, 0.06, 24); c.shadow([-0.3, 0.6, 0.8], 3.6); }), kongzuoj: zuo((w, t, c) => { w.aside(1).mood('松').starlight(1); LIGHTS.night(c); face(c, w, 18, 1, 0.26); }),
};
export default castLab('yudi', { extra: Object.entries(extra).map(([k, v]) => ({ id: 'p:' + k, ...v })) });
