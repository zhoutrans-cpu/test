// 体积实验台：云海、筋斗云、战云、五指星云柱、炉火、星际气体。前景用剪影验证尺度。
import * as THREE from 'three';
import './sky.js';
import { defineSet } from '../src/engine/registry.js';
import { mat, mesh } from '../src/engine/mat.js';
import { stormBolts } from '../src/engine/volume.js';
import { Q } from '../src/engine/globals.js';
const P = { 天宫晨: { lit: 0xffd2a0, ambT: 0x9db4dc, ambB: 0x5a4a78 }, 花果山黎明: { lit: 0xffc4b0, ambT: 0xb0c8d0, ambB: 0x6a5a86 }, 天宫夜: { lit: 0xc8d8ff, ambT: 0x3a5a90, ambB: 0x141a3a }, 寒夜: { lit: 0xd0e0f4, ambT: 0x4a6484, ambB: 0x182436 } };
export default {
  setup() { if (Q.name === 'draft') { Q.volScale = 0.45; Q.volSteps = 48; } Q.cube = Math.max(Q.cube, 384); },
  shots: [
    { id: 'sea1', dur: 4, run(t, u, c) { c.set('天天宫晨'); c.cam([-14, 5, 44], [3, 4.5, 0], 38); c.vol('sea', { ...P.天宫晨, y: -13, h: 9, size: 10, holes: [[0, 2, 0, 11]] }); c.shadow([0, 2, 0], 12); } },
    { id: 'sea2', dur: 4, run(t, u, c) { c.set('天天宫晨', { bare: true }); c.cam([0, 30, 0], [30, 14, -100], 45); c.vol('sea', { ...P.天宫晨, y: -30, h: 34, size: 34, far: 2600 }); } },
    { id: 'sea3', dur: 4, run(t, u, c) { c.set('天寒夜'); c.cam([-10, 3, 40], [3, 6.5, 0], 38); c.vol('sea', { ...P.寒夜, y: -9, h: 6, size: 9, softness: 1.4, holes: [[0, 2, 0, 10]] }); c.shadow([0, 2, 0], 12); } },
    { id: 'mist', dur: 4, run(t, u, c) { c.set('天花果山黎明'); c.cam([-10, 3, 30], [2, 4, 0], 38); c.vol('sea', { ...P.花果山黎明, y: -3, h: 3, size: 7, softness: 5, dens: 0.5, billow: 0.7 }); c.shadow([0, 2, 0], 12); } },
    { id: 'puff', dur: 4, run(t, u, c) { c.set('天天宫晨', { bare: true }); c.cam([0, 1.2, 11], [0, 0.6, 0], 36); c.vol('puff', { ...P.天宫晨, e0: [0, -0.5, 0, 2.3], e1: [2.3, -0.2, 0.7, 1.5], e2: [-2.3, -0.5, 0.6, 1.7], e3: [-0.6, 0.5, -0.5, 1.5], curl: 1, gold: 0.8, edge: [0.35, 0.2, 0.06] }); } },
    { id: 'storm', dur: 6, run(t, u, c) { c.set('天战云'); c.cam([-12, 3.5, 40], [3, 8, 0], 42); c.vol('storm', { y: 14, h: 26, size: 26, bolts: stormBolts(t, { center: [20, 22, -60], spread: [60, 4, 30], int: 30 }) }); c.vol('sea', { y: -16, h: 12, size: 14, lit: 0xb08070, ambT: 0x40303a, ambB: 0x120c14, flow: [2, 0, 1] }); c.shadow([0, 2, 0], 12); } },
    { id: 'pillars', dur: 4, run(t, u, c) { c.set('天宇宙尽头', { bare: true }); c.cam([-30, 26, 260], [2, 46, 0], 42); c.key({ dir: [0.45, 0.7, -0.6], col: 0xfff0d8, int: 5 }); c.vol('pillars', { morph: 0 }); } },
    { id: 'pillarsN', dur: 4, run(t, u, c) { c.set('天宇宙尽头', { bare: true }); c.cam([-50, 40, 70], [10, 78, -10], 48); c.key({ dir: [0.45, 0.7, -0.6], col: 0xfff0d8, int: 5 }); c.vol('pillars', { morph: 0 }); } },
    { id: 'pillars2', dur: 4, run(t, u, c) { c.set('天宇宙尽头', { bare: true }); c.cam([-30, 26, 260], [2, 46, 0], 42); c.key({ dir: [0.5, 0.75, -0.25], col: 0xfff0d8, int: 5 }); c.vol('pillars', { morph: 1 }); } },
    { id: 'fire', dur: 4, run(t, u, c) { c.set('天太初'); c.cam([1, 1.6, 9], [1.2, 1.7, 1.4], 38); c.vol('fire', { pos: [1.2, 0, 1.4], r: 1.7, h: 4.2, hollow: 1 }); c.vol('fire', { pos: [-3.4, 0, 0], r: 1, h: 3.4 }); c.light(0, [1.2, 1, 1.4], 0xff8030, 40); c.shadow([0, 2, 0], 6); } },
    { id: 'gas', dur: 4, run(t, u, c) { c.set('天天宫夜', { bare: true }); c.cam([0, 0, 0], [0.2, 0.25, -1], 50); c.vol('gas', { amount: 0.8 }); } },
    { id: 'puff2', dur: 4, run(t, u, c) { c.set('天天宫夜', { bare: true }); c.cam([1.5, 1.0, 7], [0, 0.35, 0], 36); c.key({ dir: [-0.6, 0.55, -0.4], col: 0xfff0d8, int: 5 }); c.vol('puff', { e0: [0, -0.5, 0, 1.5], e1: [1.45, -0.55, 0.2, 0.95], e2: [-1.4, -0.45, -0.1, 1.1], e3: [-2.6, -0.7, -0.1, 0.7], curl: 1, gold: 1, edge: [0.5, 0.3, 0.1] }); } },
    { id: 'face', dur: 4, run(t, u, c) { c.set('天天宫晨'); c.cam([-1.6, 1.7, 5.2], [1.3, 1.5, 0], 34); c.vol('sea', { ...P.天宫晨, y: -9, h: 8, size: 9, holes: [[0, 2, 0, 10]] }); c.shadow([0, 1, 0], 4); } },
    { id: 'fly', dur: 4, run(t, u, c) { c.set('天天宫夜', { bare: true }); c.cam([0, 2, 0], [0.3, 3, -10], 50); c.vol('gas', { amount: 1, flow: [0, 0, 40] }); c.vol('puff', { e0: [0, 0.6, -7, 1.3], e1: [1.0, 0.45, -6.6, 0.8], e2: [-1.1, 0.5, -7, 0.9], gold: 0.8, curl: 1 }); } },
    { id: 'thick', dur: 4, run(t, u, c) { c.set('天天宫晨', { bare: true }); c.cam([0, 14, 0], [40, 9, -100], 45); c.vol('sea', { ...P.天宫晨, y: -16, h: 16, size: 16, cover: 0.9, far: 1600 }); } },
    { id: 'thru', dur: 4, run(t, u, c) { c.set('天宇宙尽头', { bare: true }); c.cam([20, 40, 20 - t * 14], [18, 60, -60], 55); c.key({ dir: [0.45, 0.7, -0.6], col: 0xfff0d8, int: 5 }); c.vol('pillars', {}); } },
    { id: 'night', dur: 4, run(t, u, c) { c.set('天天宫夜'); c.cam([-10, 3, 34], [3, 6.5, 0], 38); c.vol('sea', { ...P.天宫夜, y: -9, h: 7, size: 10, cover: 0.75, holes: [[0, 2, 0, 10]] }); c.shadow([0, 2, 0], 12); } },
    { id: 'morph', dur: 4, run(t, u, c) { c.set('天宇宙尽头', { bare: true }); c.cam([-30, 26, 260], [2, 46, 0], 42); c.key({ dir: [0.45, 0.7, -0.6], col: 0xfff0d8, int: 5 }); c.vol('pillars', { morph: u }); } },
    { id: 'path', dur: 4, run(t, u, c) { c.set('天天宫晨', { bare: true }); c.cam([0, 12, 40], [6, 2, -30], 45); c.vol('sea', { ...P.天宫晨, y: -14, h: 12, size: 11, cover: 0.9, holes: [[0, 2, 30, 5, 14, -1, -90]] }); } },
  ],
};
