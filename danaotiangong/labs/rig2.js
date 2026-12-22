// 演出系统实验台之二：群众、毛发、柔体、手与道具特写。
import * as THREE from 'three';
import lab from './rig.js';
import { defineFx, defineActor } from '../src/engine/registry.js';
import { mat, mesh } from '../src/engine/mat.js';
import { Crowd } from '../src/engine/crowd.js';
import { fur } from '../src/engine/fur.js';
import { Actor } from '../src/engine/actor.js';
import { mannequinGeo, mannequinMats, makeMannequin } from '../src/cast/mannequin.js';
import { at, V } from '../src/lib/util.js';

defineFx('monkeys', (stage) => {
  const g = mannequinGeo({ H: 1.0, heads: 3.9, arm: 0.42, lod: 0.3 }); delete g.geos.eye;
  return new Crowd(stage, { ...g, height: g.H, max: 520, clips: ['idle', 'cheer', 'jump', 'squat', 'wave', 'run', 'walk', 'bow'], mats: { wood: { color: 0xa8682e, roughness: 0.8, surf: 's.col=mix(s.col,vec3(.8,.55,.36),bk.z); s.col*=.7+.5*vnoise(p*40.);' }, joint: { color: 0x7a2a1a, roughness: 0.6 } } });
});
defineActor('furry', (stage) => {
  const g = mannequinGeo({ H: 1.35 }), M = mannequinMats({ color: 0x4a2810, joint: 0x5a3418 }); M.eye.userData.u.uEyeY.value = g.joints.eyeL[1]; M.wood = mat({ color: 0x4a2810, bake: true, roughness: 0.9, surf: 's.col=mix(s.col,vec3(.72,.42,.28),bk.z);' });
  const f = fur(g.geos.wood, { mask: '1.-bk.z', length: 0.026, layers: 18, comb: 'vec3(0.,-1.,-.35)', color: 0x8a4a1c, tip: 0xe8b060 });
  return new Actor(stage, { ...g, height: g.H, headH: g.headH, mats: M, geos: { ...g.geos, fur: f } });
});
const S = lab.shots[0]; void S;
export default { shots: [
  { id: 'crowd', dur: 4, run(t, u, c) { c.set('rigStage'); c.fx('monkeys').each(500, (i, o, r) => { const row = Math.floor(i / 25), col = i % 25; o.pos = [(col - 12 + r(1) * 0.7) * 1.15, 0, -row * 1.15 - r(2) * 0.6]; o.yaw = (r(3) - 0.5) * 40; o.scale = 0.85 + r(4) * 0.35; o.clip = ['cheer', 'jump', 'wave', 'squat', 'cheer'][Math.floor(r(5) * 5)]; o.phase = r(6); o.rate = 0.85 + r(7) * 0.3; o.tint = [0xffffff, 0xd8b890, 0xb08a68][Math.floor(r(8) * 3)]; }); c.cam([0, 2.1, 8], [0, 0.9, -4], 32); c.shadow([0, 0, -6], 14); } },
  { id: 'crowdNear', dur: 4, run(t, u, c) { c.set('rigStage'); c.fx('monkeys').each(24, (i, o, r) => { const d = t * 1.6; o.pos = [(i % 6 - 2.5) * 0.9, 0, -Math.floor(i / 6) * 1 + d]; o.clip = 'run'; o.dist = d; o.phase = r(1); }); c.cam([2.4, 1.1, 4 + t * 1.6], [0, 0.55, t * 1.6 - 1], 34); c.shadow([0, 0, t * 1.6], 4); } },
  { id: 'fur', dur: 4, run(t, u, c) { c.set('rigStage'); c.actor('furry').pose('squat').gaze([1, 1.2, 3]); c.orbit([0, 0.62, 0], 3.2, 0.5, 0.08, 26); c.shadow([0, 0.6, 0], 1.2); } },
  { id: 'furBack', dur: 4, run(t, u, c) { c.set('rigStage'); c.key({ dir: [0.4, 0.5, -0.9], col: 0xffd8a0, int: 6 }); c.actor('furry').pose('relaxed').gaze([2, 1.4, 2]); c.orbit([0, 1.05, 0], 1.9, 0.4, 0.05, 26); c.shadow([0, 0.8, 0], 1.2); } },
  { id: 'furClose', dur: 4, run(t, u, c) { c.set('rigStage'); c.key({ dir: [-0.7, 0.5, -0.5], col: 0xffd8a0, int: 6 }); const w = c.actor('furry').pose('relaxed').gaze([0.4, 1.3, 2]); c.cam([0.35, 1.3, 1.5], [0, 1.12, 0], 24); c.shadow([0, 1, 0], 0.8); void w; } },
  { id: 'furFar', dur: 4, run(t, u, c) { c.set('rigStage'); c.actor('furry').pose('proud'); c.orbit([0, 0.8, 0], 11, 0.5, 0.05, 26); c.shadow([0, 0.8, 0], 2); } },
  { id: 'hand', dur: 4, run(t, u, c) { c.set('rigStage'); const w = c.actor('mannequin').pose('ready').hold('staff', 'R'); c.cam(w.point('handL').add(V(-0.35, 0.25, 0.7)), w.point('handL').lerp(w.point('handR'), 0.35), 30); c.shadow([0, 0.8, 0], 1); } },
  { id: 'hands', dur: 4, run(t, u, c) { c.set('rigStage'); ['flat', 'fist', 'grip', 'point', 'claw', 'pinch', 'palm', 'relax'].forEach((h, i) => { c.actor('mannequinBare', i).at((i - 3.5) * 0.36, 0, 0).pose({ base: 'neutral', armR: { p: [-0.3, 0.12, 0.75], fingers: [0, 1, 0.05], palm: [0, 0, 1], hand: h }, armL: { p: [0.3, -0.9, -0.3] } }); }); c.cam([0, 1.12, 3], [0, 1.12, 0.4], 24); c.shadow([0, 1, 0], 1.7); } },
  { id: 'face', dur: 4, run(t, u, c) { c.set('rigStage'); [{}, { brow: -1, squint: 0.6, smile: -0.6 }, { brow: 0.6, smile: 1, open: 0.5 }, { brow: 1, wide: 1, open: 1 }, { lid: 1, smile: 0.4 }].forEach((e, i) => c.actor('mannequinBare', i).at((i - 2) * 0.42, 0, 0).alive(0).pose('neutral').expr(e).gaze([0, 1.3, 3])); c.cam([0, 1.24, 3.4], [0, 1.2, 0], 13); c.shadow([0, 1.2, 0], 1.3); } },
  { id: 'clasp', dur: 4, run(t, u, c) { c.set('rigStage'); c.actor('mannequin', 1).at(-0.7, 0, 0).pose('salute'); c.actor('mannequin', 2).at(0, 0, 0).pose('pray'); c.actor('mannequin', 3).at(0.7, 0, 0).pose('lookout'); c.cam([0.9, 1.15, 3], [0, 1, 0], 24); c.shadow([0, 1, 0], 1.7); } },
  { id: 'giant', dur: 4, run(t, u, c) { c.set('rigStage'); [[0.12, 0.35], [1.6, 1], [3.4, 3], [6, 9]].forEach(([len, thick], i) => { const w = c.actor('mannequin', i).at((i - 1.5) * 1.5, 0, 0); if (i === 0) w.pose('stand').arm('R', { p: [0.1, 0.05, 0.6], hand: 'pinch' }).gaze(w.point('handR')).hold('staff', 'R', { len, thick, open: 1, aim: [0, 1, 0], grip: 0.3 }); else if (i === 1) w.pose('lean_staff').hold('staff', 'R', { len, thick }); else if (i === 2) w.pose('chop').hold('staff', 'R', { len, thick, grip: 0.1, two: 0.03 }).floor(0); else w.pose('lift').hold('staff', 'R', { len, thick, mode: 'free', pos: [3.0, 0, 0.35], dir: [0, 1, 0] }).gaze([3, 6, 0.4]); }); c.cam([-1, 1.6, 9], [0.4, 1.3, 0], 32); c.shadow([0, 1, 0], 4); } },
  { id: 'modes', dur: 4, run(t, u, c) { c.set('rigStage'); const p = (i) => c.actor('mannequin', i).at((i - 1.5) * 1.7, 0, 0);
    p(0).pose('relaxed').face(150).hold('staff', 'R', { mode: 'back' }); p(1).up(0.5).hover(t); p(2).up(0.7).swim(t * 0.8).turn(70); p(3).pose('lean_staff').hold('staff', 'R').drop(); c.cam([0, 1.5, 8], [0, 1, 0], 30); c.shadow([0, 1, 0], 4); } },
  { id: 'cape', dur: 4, run(t, u, c) { c.set('rigStage'); c.wind(1, 0.15, -0.5, 2.6); c.actor('mannequin').pose('proud').floor(0); c.orbit([0, 0.8, 0], 5, 2.6, 0.12, 24); c.shadow([0, 0.8, 0], 1.6); } },
] };
