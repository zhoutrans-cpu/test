// 特效实验台四：和会动的角色一起看——兵器跟踪刀光、命中、气焰、分身。
import '../src/fx/index.js';
import '../src/cast/mannequin.js';
import { stageSet } from './fx_stage.js';
import { V, at, hit } from '../src/lib/util.js';
stageSet();
const base = (c, o = {}) => { c.set('fxstage', { fig: false, ...o }); c.shadow([0, 0.8, 0], 3); };
export default {
  shots: [
    { id: 'chop', dur: 1.6, run(t, u, c) { base(c); const w = c.actor('mannequin').at(0, 0, 0).face(0).act('chop', t).hold('staff', 'R').floor(0); c.orbit([0, 0.85, 0.2], 5.2, 1.0, 0.06, 28); c.fx('slash', { track: w }); } },
    { id: 'sweep', dur: 1.6, run(t, u, c) { base(c); const w = c.actor('mannequin').at(0, 0, 0).face(0).act('sweep', t).hold('staff', 'R').floor(0); c.orbit([0, 0.85, 0.2], 5.2, 0.7, 0.2, 28); c.fx('slash', { track: w, both: true }); } },
    { id: 'aura', dur: 3, run(t, u, c) { base(c); const w = c.actor('mannequin').at(0, 0, 0).face(0.4).pose('ready').hold('staff', 'R').floor(0); c.orbit([0, 0.95, 0], 4.2, 0.2, 0.03, 30); c.fx('aura', { target: w, pos: [0, 0, 0], h: 1.35, w: 1.7 }); c.fx('shock', { pos: [0, 0.1, 0], at: 0.5, r: 2.4, ground: 0, air: false }); c.light(0, [0, 0.5, -0.8], 0xffa040, 9); } },
    { id: 'halo', dur: 6, run(t, u, c) { base(c); const w = c.actor('mannequin').at(0, 0, 0).face(0).pose('pray').floor(0); const p = w.point('head'); c.cam([0.25, 0.75, 3.3], [0, 1.0, 0], 30); c.fx('halo', { pos: V(p.x, p.y + 0.06, p.z - 0.2), dir: [0, 0, 1], r: 0.52 }); c.fx('rays2d', { pos: V(p.x, p.y, p.z - 0.4), r: 2.4, k: 0.22, int: 0.8 }); c.fx('motes', { pos: [0, 1.2, 0] }); } },
    { id: 'fly', dur: 2, run(t, u, c) { base(c); const x = -2.2 + 2.4 * t, w = c.actor('mannequin').at(x, 0.9 + 0.3 * Math.sin(t * 2), 0.4 * Math.sin(t * 1.7)).face([6, 1, 0]).pose('leap'); c.cam([0.2, 0.9, 5.4], [0.1, 1.3, 0], 32); c.fx('trail', { track: w.point('hips'), width: 0.3, head: 0, hold: 0.7 }); for (const s of ['L', 'R']) c.fx('wheel', { key: s, pos: w.point('foot' + s), dir: [0.15, 0, 1], r: 0.2 }); } },
    { id: 'hit', dur: 1.4, run(t, u, c) { base(c); const w = c.actor('mannequin').at(-0.85, 0, 0).face([3, 0, 0.6]).act('chop', t).hold('staff', 'R').floor(0); const h = 0.66; c.orbit([0.1, 0.8, 0.2], 5, 0.1, 0.05, 30); c.fx('slash', { track: w }); c.fx('impact', { pos: [0.75, 0.2, 0.3], dir: [0.4, 1, 0.4], at: h, light: 0, floor: 0 }); c.fx('shock', { pos: [0.75, 0.1, 0.3], at: h, r: 2.2, ground: 0, air: false }); c.fx('debris', { pos: [0.75, 0.05, 0.3], at: h, n: 50, speed: [1.5, 6] }); c.fx('crackle', { pos: [0.75, 0, 0.3], dir: [0, 1, 0], r: 1.0, p: at(t, h, h + 0.35, 'out'), k: 1 - at(t, h + 0.4, 1.4) }); c.shake(0.12 * hit(t, h, 9)); } },
  ],
};
