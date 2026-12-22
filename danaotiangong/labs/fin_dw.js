// 末轮小修（殿外形、断枝、帆）临时看样
import '../src/sets/index.js'; import '../src/fx/index.js';
const zhi = (c, cam, o = {}) => { const s = c.set('lingxiao', { broken: 1, flow: 1, seatLamp: 0, dark: 1, cut: 1, tree: 1, zhi: 1, ...o }); s.set({ tao: { p: [0.58, 3.98, -22.83], halo: 1.5, k: 0.9, cone: 0.5 } }, c); c.view(cam); c.light(0, [0.53, 4.06, -22.6], 0xffe2b0, 2.6, 5); c.light(2, [-1.2, 4.6, -21.0], 0xaec6ff, 1.8, 9); c.fill({ dir: [0.9, 0.1, -0.6], col: 0xb8a890, int: 0.3 }); };
export default { shots: [
  { id: 'jin', dur: 2, run: (t, u, c) => zhi(c, { p: [2.2, 3.5, -21.4], l: [0.75, 4.2, -22.9], fov: 30 }) },
  { id: 'jin2', dur: 2, run: (t, u, c) => zhi(c, { p: [1.3, 4.0, -21.9], l: [0.55, 4.12, -22.8], fov: 26 }) },
  { id: 'quan', dur: 2, run: (t, u, c) => zhi(c, { p: [-2.4, 3.4, -17], l: [4, 6.2, -25], fov: 52 }) },
] };
