// 特效实验台二：能量类。
import '../src/fx/index.js';
import { stageSet } from './fx_stage.js';
import { V, at, path, rng } from '../src/lib/util.js';
stageSet();
const base = (c, o = {}) => { c.set('fxstage', o); c.cam([-0.5, 0.75, 5.2], [0.25, 1.12, 0], 32); c.shadow([0, 1, 0], 4.5); };
const fly = (t) => V(-3 + t * 3.2, 1.2 + Math.sin(t * 2.2) * 0.8, 0.6 - Math.cos(t * 1.7) * 1.4);
const S3 = path([[-4, 0.3, -2], [-1.5, 1.6, 1], [1.2, 1.2, 0.8], [2.6, 2.8, -1.5], [4.5, 2.2, -4]]);
let body; // 示意用的人形点集：正式使用时取角色网格顶点
const BODY = () => { if (body) return body; const R = rng(5), a = []; const cap = (p, q, r0, r1, n) => { for (let i = 0; i < n; i++) { const u = R(), d = R.sphere(), r = r0 + (r1 - r0) * u; a.push(p[0] + (q[0] - p[0]) * u + d.x * r, p[1] + (q[1] - p[1]) * u + d.y * r, p[2] + (q[2] - p[2]) * u + d.z * r); } }; cap([0, 1.62, 0], [0, 1.66, 0], 0.11, 0.1, 380); cap([0, 1.0, 0], [0, 1.4, 0], 0.13, 0.17, 900); for (const s of [1, -1]) { cap([0.2 * s, 1.4, 0], [0.5 * s, 1.12, 0.05], 0.06, 0.05, 260); cap([0.5 * s, 1.12, 0.05], [0.42 * s, 1.42, 0.3], 0.05, 0.035, 220); cap([0.09 * s, 0.95, 0], [0.17 * s, 0.5, 0.05], 0.09, 0.065, 320); cap([0.17 * s, 0.5, 0.05], [0.2 * s, 0.06, -0.04], 0.06, 0.04, 260); } return (body = new Float32Array(a)); };
export default {
  shots: [
    { id: 'slash', dur: 0.6, run(t, u, c) { base(c); c.fx('slash', { center: [0.15, 1.15, 0.45], radius: 1.35, normal: [0.25, 0.35, 1], from: -2.5, to: 1.5, at: 0.08 }); } },
    { id: 'staff', dur: 1.2, run(t, u, c) { base(c); const p = (r) => (s) => { const a = -s * 11; return V(0.1 + Math.cos(a) * r, 1.15 + Math.sin(a) * r, 0.5 + Math.sin(a) * 0.3); }; c.fx('slash', { tip: p(1.3), root: p(0.1), width: 0.7, hold: 0.24, col: 'gold' }); } },
    { id: 'trail', dur: 2, run(t, u, c) { base(c); c.fx('trail', { path: fly, col: 'gold' }); } },
    { id: 'bolt', dur: 0.6, run(t, u, c) { base(c); c.fx('bolt', { from: [2.2, 6, -1.5], to: [1.5, 0, -0.6], at: 0.05, seed: 2 }); c.light(0, [1.5, 1.5, -0.6], 0x9cc8e8, 60 * Math.exp(-Math.max(0, t - 0.09) * 9) * (t > 0.09)); } },
    { id: 'beam', dur: 3, run(t, u, c) { base(c); c.fx('beam', { pos: [1.5, 0, -0.8], to: [1.5, 7, -0.8], width: 0.4 }); } },
    { id: 'ribbon', dur: 4, run(t, u, c) { base(c); c.fx('ribbon', { points: [[-2.4, 0.4, -0.5], [-1, 1.4, 0.9], [0.5, 1.0, 1.0], [1.4, 1.9, -0.6], [3, 1.6, -1.2]], width: 0.2, col: 'cinnabar', hot: 0xffd890 }); } },
    { id: 'rays2d', dur: 4, run(t, u, c) { base(c); c.fx('rays2d', { pos: [0, 1.6, -0.4], r: 3.2 }); } },
    { id: 'halo', dur: 6, run(t, u, c) { base(c); c.cam([-0.2, 1.35, 3.0], [0.05, 1.45, 0], 32); c.fx('halo', { pos: [0, 1.62, -0.22], r: 0.62 }); } },
    { id: 'halo2', dur: 6, run(t, u, c) { base(c); c.cam([0, 1.9, 2.6], [0, 1.9, 0], 32); c.fx('halo', { pos: [0, 1.95, -0.32], r: 0.75, open: at(t, 0, 2.5) }); } },
    { id: 'mandala2', dur: 6, run(t, u, c) { base(c, { fig: false }); c.cam([0, 5, 1.2], [0, 0, 0], 36); c.fx('mandala', { pos: [0, 0.02, 0], dir: [0, 1, 0], r: 1.5 }); } },
    { id: 'mandala', dur: 6, run(t, u, c) { base(c); c.cam([0, 3.4, 5.2], [0, 0.5, 0], 36); c.fx('mandala', { pos: [0, 0.02, 0], dir: [0, 1, 0], r: 2.6 }); } },
    { id: 'ring', dur: 4, run(t, u, c) { base(c); c.fx('ring', { pos: [1.2, 1.5, 0.5], dir: [0.5, 0.3, 1], r: 0.45 }); } },
    { id: 'gather', dur: 5, run(t, u, c) { base(c, { fig: false }); c.fx('stream', { targets: BODY(), pos: [0.2, 0, 0], conv: at(t, 0.3, 4.2, 'lin'), area: 3.2 }); } },
    { id: 'petalcu', dur: 6, run(t, u, c) { c.set('fxstage', { day: 1, fig: false }); c.cam([0, 1.5, 2.2], [0, 1.45, 0], 30); c.fx('petals', { pos: [0, 1.6, 0], area: [3, 2.6, 2.4], n: 160, floor: 0 }); } },
    { id: 'debriscu', dur: 3, run(t, u, c) { c.set('fxstage', { fig: false }); c.cam([0, 0.5, 2.6], [0, 0.35, 0], 32); c.shadow([0, 0, 0], 2.5); ['stone', 'tile', 'wood', 'jade'].forEach((k, i) => c.fx('debris', { key: k, kind: k, pos: [-0.9 + i * 0.6, 0.1, 0], n: 26, speed: [0.5, 2], seed: i, life: [9, 9] })); } },
    { id: 'stream', dur: 6, run(t, u, c) { base(c); c.fx('stream', { path: S3 }); } },
  ],
};
