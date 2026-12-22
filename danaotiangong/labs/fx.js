// 特效实验台一：粒子类。布景是一块夜色里的石台，逆光，有主体可以对照大小。
import '../src/fx/index.js';
import { stageSet } from './fx_stage.js';
stageSet();
const base = (c, o = {}) => { c.set('fxstage', o); c.cam([-0.5, 0.75, 5.2], [0.25, 1.12, 0], 32); c.shadow([0, 1, 0], 4.5); };
export default {
  shots: [
    { id: 'sparks', dur: 1.2, run(t, u, c) { base(c); c.fx('sparks', { pos: [0.55, 1.25, 0.6], dir: [1, 0.7, 0.4], floor: 0, at: 0.05 }); c.light(0, [0.6, 1.3, 0.8], 0xffa040, 40 * Math.exp(-Math.max(0, t - 0.05) * 7) * (t > 0.05)); } },
    { id: 'embers', dur: 4, run(t, u, c) { base(c); c.fx('embers', { pos: [0, 0.1, 0.5], area: 2.2 }); c.fx('motes', { pos: [0, 2, 0] }); } },
    { id: 'smoke', dur: 4, run(t, u, c) { base(c); c.fx('smoke', { pos: [1.6, 0.1, -0.2] }); } },
    { id: 'dust', dur: 2.4, run(t, u, c) { base(c); c.fx('dust', { pos: [0, 0.12, 0.3], at: 0.1 }); c.fx('debris', { pos: [0, 0.2, 0.6], at: 0.1 }); } },
    { id: 'petals', dur: 6, run(t, u, c) { base(c, { day: 1 }); c.fx('petals', { pos: [0, 2.6, 0], floor: 0 }); } },
    { id: 'leaves', dur: 6, run(t, u, c) { base(c, { day: 1 }); c.fx('leaves', { pos: [0, 2.6, 0], floor: 0 }); } },
    { id: 'snow', dur: 6, run(t, u, c) { base(c); c.fx('snow', { pos: [0, 4, 0] }); } },
    { id: 'bubbles', dur: 6, run(t, u, c) { base(c, { sea: 1 }); c.fx('bubbles', { pos: [1.4, 0.05, 0.4] }); c.fx('bubbles', { key: 'b', pos: [-1.9, 0.05, -0.8], seed: 3 }); } },
    { id: 'splash', dur: 1.6, run(t, u, c) { base(c); c.fx('splash', { pos: [1.3, 0.05, 0.6], at: 0.1, size: 1.2 }); } },
    { id: 'swarm', dur: 6, run(t, u, c) { base(c); c.fx('swarm', { pos: [0, 1.4, 0.2] }); } },
  ],
};
