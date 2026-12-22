import '../src/fx/title.js';
import './engine.js';
const run = (burn, heat, o = {}) => (t, u, c) => { c.fx('title', { burn, heat, ...o }); c.look({ key: { dir: [-0.5, 0.7, 0.6], col: 0xffe0b0, int: 4 }, fill: { dir: [1, 0.1, 0.4], col: 0x4a78ff, int: 1.4 }, env: { id: 'studio', k: 0.9 }, rim: { col: 0xffd9a0, int: 2 }, post: { bloom: 0.7, exposure: 1.1 } }); c.cam([0.7, -0.25, 6.2], [0, 0, 0], 26); c.shadow([0, 0, 0], 2.6); };
export default { shots: [ { id: 'a', dur: 4, run: run(0.35, 1) }, { id: 'b', dur: 4, run: run(0.7, 0.7) }, { id: 'c', dur: 4, run: run(1, 0) }, { id: 'd', dur: 4, run(t, u, c) { run(1, 0.1)(t, u, c); c.cam([-2.2, -0.9, 2.4], [-0.6, 0.1, 0], 34); } } ] };
