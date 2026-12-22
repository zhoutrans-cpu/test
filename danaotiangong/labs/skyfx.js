// cosmos 特效实验台
import './sky.js';
import '../src/fx/cosmos.js';
import { Q } from '../src/engine/globals.js';
const cam = (c) => { c.cam([-10, 1.6, 26], [1, 7, 0], 42); c.shadow([0, 2, 0], 12); };
export default {
  setup() { if (Q.name === 'draft') { Q.volScale = 0.45; Q.volSteps = 48; } Q.cube = Math.max(Q.cube, 384); },
  shots: [
    { id: 'meteor', dur: 4, run(t, u, c) { c.set('天天宫夜'); cam(c); c.fx('meteor', { from: [70, 70, -150], to: [-40, 26, -150], u: t / 3, w: 0.6, int: 5 }); c.fx('meteor', { key: 'rain', n: 30, t, center: [40, 70, -240], spread: [160, 50, 60], w: 0.5, int: 3, rate: 3 }); } },
    { id: 'starfall', dur: 8, run(t, u, c) { c.set('天寒夜'); cam(c); c.fx('starfall', { from: [16, 46, -50], t, dur: 7, fall: 60, spread: 9, n: 220, w: 0.16, int: 4 }); } },
    { id: 'godray', dur: 4, run(t, u, c) { c.set('天天宫夜'); cam(c); c.fx('godray', { from: [12, 24, -16], to: [-4, 0, 3], r0: 1.6, r1: 5, n: 10, int: 1 }); } },
    { id: 'planet', dur: 4, run(t, u, c) { c.set('天宇宙尽头'); cam(c); c.fx('planet', { dir: [0.32, 0.3, -1], size: 0.24, ring: 2.2, axis: [0.4, 1, 0.35], light: [-0.9, 0.35, 0.1], spin: 1 }); c.fx('planet', { key: 'b', dir: [-0.5, 0.42, -1], size: 0.03, style: 1, light: [-0.9, 0.35, 0.1], col: 0x3f6f8e, col2: 0x8fa88a, col3: 0xe8ecec }); c.fx('moon', { dir: [-0.28, 0.2, -1], size: 0.02, light: [-0.9, 0.35, 0.1], halo: 0.1 }); } },
  ],
};
