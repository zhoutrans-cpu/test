// 特效实验台三：火、熔金、打击类。
import * as THREE from 'three';
import '../src/fx/index.js';
import { stageSet } from './fx_stage.js';
import { V, at } from '../src/lib/util.js';
stageSet();
const base = (c, o = {}) => { const e = c.set('fxstage', o); c.cam([-0.5, 0.75, 5.2], [0.25, 1.12, 0], 32); c.shadow([0, 1, 0], 4.5); return e; };
export default {
  shots: [
    { id: 'fire', dur: 3, run(t, u, c) { base(c); c.fx('fire', { pos: [1.25, 0.9, 0.3], size: 0.8 }); c.fx('fire', { key: 'b', shape: 'bowl', pos: [-1.6, 0.05, -0.4], size: [0.5, 1.1], seed: 2, smoke: 1 }); c.light(0, [1.25, 1.3, 0.5], 0xff8a30, 9 + 2 * Math.sin(t * 17)); c.light(1, [-1.6, 0.6, -0.1], 0xff7a20, 9 + 2 * Math.sin(t * 13)); } },
    { id: 'torch', dur: 2, run(t, u, c) { base(c); c.cam([1.25, 1.35, 1.9], [1.25, 1.35, 0.3], 32); c.fx('fire', { pos: [1.0, 0.95, 0.3], size: 0.8 }); c.fx('fire', { key: 'b', shape: 'bowl', pos: [1.7, 0.95, 0.2], size: [0.3, 0.75], seed: 3 }); } },
    { id: 'firewall', dur: 3, run(t, u, c) { base(c); c.fx('fire', { shape: 'wall', pos: [0, 0, -0.9], along: [1, 0, 0], size: [2.6, 1.7, 1.5], embers: 3 }); c.light(0, [0, 0.8, -0.6], 0xff7a20, 26); } },
    { id: 'wheel', dur: 3, run(t, u, c) { base(c); c.cam([-0.3, 0.7, 3], [0.4, 0.7, 0], 32); c.fx('wheel', { pos: [1.0, 0.7, 0.4], dir: [0.5, 0.05, 1], r: 0.42 }); c.light(0, [1, 0.7, 0.9], 0xff7a20, 6); } },
    { id: 'aura', dur: 3, run(t, u, c) { const e = base(c); c.cam([-0.3, 1.0, 4], [0.1, 1.1, 0], 32); c.fx('aura', { pos: [0, 0, 0], h: 1.75, target: e.fig }); } },
    { id: 'molten', dur: 4, run(t, u, c) { base(c); c.cam([-0.5, 1.6, 4.6], [0.4, 0.5, 0], 34); c.fx('molten', { pos: [1.2, 0, 0.7], r: 1.3, pour: [[2.6, 2.2, 0], [2.0, 2.15, 0.2], [1.6, 1.6, 0.45], [1.45, 0.8, 0.55], [1.4, 0, 0.6]] }); c.light(0, [1.2, 0.6, 0.8], 0xff7020, 12); } },
    { id: 'gold', dur: 4, run(t, u, c) { base(c); c.cam([0.2, 1.3, 3.4], [0.9, 0.1, 0.5], 34); c.fx('molten', { pos: [1.0, 0, 0.6], r: 1.4, gold: 1, crust: 0, heat: 0.8 }); c.light(0, [1.2, 0.6, 0.8], 0xffa040, 7); } },
    { id: 'crackle', dur: 2.4, run(t, u, c) { base(c); c.cam([1.6, 1.3, 1.2], [3.1, 1.5, -3.5], 30); c.fx('crackle', { pos: [3.17, 1.6, -3.45], dir: [-0.37, 0, 0.93], r: 0.85, bend: 0.36, p: at(t, 0.1, 1.6, 'out') }); c.fx('crackle', { key: 'g', pos: [1.6, 0, -1.6], dir: [0, 1, 0], r: 1.1, seed: 2, p: at(t, 0.1, 1.6, 'out') }); } },
    { id: 'crackfloor', dur: 2.4, run(t, u, c) { base(c); c.cam([1.6, 1.5, 1.6], [1.2, 0, -0.4], 36); c.fx('crackle', { pos: [1.2, 0, -0.3], dir: [0, 1, 0], r: 1.1, seed: 2, p: at(t, 0.1, 1.6, 'out') }); } },
    { id: 'shock', dur: 1.4, run(t, u, c) { base(c); c.fx('shock', { pos: [0, 0.6, 0.4], r: 2.4, ground: 0, at: 0.1 }); c.light(0, [0, 0.8, 0.9], 0xffb060, 60 * Math.exp(-Math.max(0, t - 0.1) * 8) * (t >= 0.1)); } },
    { id: 'impact', dur: 0.9, run(t, u, c) { base(c); c.fx('impact', { pos: [0.4, 1.25, 0.45], dir: [0.8, 0.4, 0.6], at: 0.1, light: 0, floor: 0 }); } },
    { id: 'clones', dur: 1.6, run(t, u, c) { base(c); c.fx('clones', { pos: [1.4, 0, 0.3], at: 0.1, light: 0 }); c.fx('clones', { key: 2, pos: [-1.5, 0, -0.5], at: 0.22, seed: 4 }); } },
    { id: 'needle', dur: 3, run(t, u, c) { base(c); c.fx('needle', { pos: [1.4, 0.02, 0], at: 0.3, len: 6, width: 0.22 }); } },
  ],
};
