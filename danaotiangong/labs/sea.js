import './engine.js';
const L = { key: { dir: [0.5, 0.35, -0.8], col: 0xffd9a0, int: 5 } };
export default { shots: [
  { id: 'a', dur: 4, run(t, u, c) { c.set('test', { floor: false }); c.cam([-6, 8, 22], [2, 2.5, -10], 45); c.vol('sea', { y: -7, h: 9 }); c.shadow([0, 1, 0], 5); } },
  { id: 'b', dur: 4, run(t, u, c) { c.set('test', { floor: false }); c.cam([-6, 30, 60], [2, 5, -30], 40); c.vol('sea', { y: -30, h: 34, scale: 0.007, cover: 0.7, dens: 0.16 }); c.shadow([0, 1, 0], 5); } },
  { id: 'c', dur: 4, run(t, u, c) { c.set('test', { floor: false }); c.cam([0, 2, 26], [0, 3, 0], 40); c.vol('sea', { y: -8, h: 8, cover: 0.8, dens: 0.7, ambT: 0xffc9b0, ambB: 0x7a4a8a, lit: 0xffd0a0 }); c.look(L); c.shadow([0, 1, 0], 5); } },
  { id: 'd', dur: 4, run(t, u, c) { c.set('test', { floor: false }); c.cam([0, 60, 140], [0, 20, 0], 40); c.vol('sea', { y: -30, h: 40, scale: 0.005, cover: 0.62, dens: 0.14, far: 2500 }); c.shadow([0, 1, 0], 5); } },
] };
