// 演出系统实验台：姿态陈列（p:<名>）、步态、连续动作、柔体。
import * as THREE from 'three';
import { defineSet } from '../src/engine/registry.js';
import { mat, mesh } from '../src/engine/mat.js';
import { POSES } from '../src/cast/poses.js';
import '../src/cast/mannequin.js';
import { at, V, hash } from '../src/lib/util.js';

defineSet('rigStage', () => {
  const root = new THREE.Group();
  const f = mesh(new THREE.CircleGeometry(40, 64), mat({ color: 0x3a4052, roughness: 0.6, rim: 0, surf: 'float g=huiwen(wp.xz*2.)*lodw(9.); s.col*=.8+.35*fbm3(wp*1.3); s.col=mix(s.col,vec3(.16,.11,.05),g*.5); vec2 q=abs(fract(wp.xz)-.5); s.col*=1.-.35*smoothstep(.49,.497,max(q.x,q.y))*lodw(30.);' }), { cast: false }); f.rotation.x = -Math.PI / 2; root.add(f);
  const block = mesh(new THREE.BoxGeometry(0.62, 1, 0.5), mat({ color: 0x4a4f63, roughness: 0.7 })); root.add(block);
  return { root, set(o) { block.visible = !!o.seat; if (o.seat) { block.scale.y = o.seat; block.position.set(0, o.seat / 2, o.seatZ ?? -0.2); } }, look: { key: { dir: [-0.55, 0.62, 0.3], col: 0xffe8c8, int: 4.6 }, fill: { dir: [-0.7, 0.2, 0.4], col: 0x7c9cff, int: 0.55 }, hemi: { sky: 0x8aa4e8, gnd: 0x5a4636, int: 0.6 }, env: { id: 'studio', k: 0.55 }, fog: { col: 0x141c2e, sun: [0.05, 0.03, 0.01], dens: 0.01, hk: 0, hy: 0 }, rim: { col: 0xffd9a0, int: 1.5, dir: [-0.5, 0.5, -0.8], p: 2.6 }, bg: 0x0c1220 } };
});
const STAFFED = new Set(Object.keys(POSES).filter((k) => POSES[k].aim)), names = Object.keys(POSES).filter((k) => k !== 'neutral');
const seat = { throne: 0.27, sit: 0.27 };
const cam = (c, az = 0.6, cy = 0.72, r = 5.2) => { c.orbit([0, cy, 0], r, az, 0.1, 24); c.shadow([0, 0.7, 0], 2); c.post({ vignette: 0.2 }); };
const poseShot = (n, az) => ({ id: 'p:' + n + (az !== undefined ? '/' + az : ''), dur: 4, run(t, u, c) {
  c.set('rigStage', { seat: seat[n] }); const w = c.actor('mannequin').at(0, 0, 0).face(0).pose(n).floor(0); if (STAFFED.has(n)) w.hold('staff', 'R'); cam(c, az ?? 0.6);
} });
/** 陈列：一屏摆多个姿态，省截图 */
const wall = (id, list, az = 0.6) => ({ id, dur: 4, run(t, u, c) {
  c.set('rigStage'); const n = list.length, gap = 1.5; list.forEach((p, i) => { const w = c.actor('mannequin', i).at((i - (n - 1) / 2) * gap * Math.cos(az), 0, -(i - (n - 1) / 2) * gap * Math.sin(az)).pose(p).floor(0); if (STAFFED.has(p)) w.hold('staff', 'R'); });
  c.orbit([0, 0.86, 0], 10.4, az, 0.13, 16); c.shadow([0, 0.7, 0], 5);
} });
const walls = []; for (let i = 0; i < names.length; i += 4) walls.push(wall('w' + i / 4, names.slice(i, i + 4)), wall('v' + i / 4, names.slice(i, i + 4), -0.5));

const fix = [['thrust', 'shoulder', 'leap', 'tuck'], ['dive', 'float', 'kick', 'scratch'], ['lookout', 'laugh', 'reach', 'push'], ['pray', 'salute', 'sleep', 'prone']].flatMap((l, i) => [wall('fw' + i, l), wall('fv' + i, l, -0.5)]);
// —— 连续动作。机位固定在侧面，看脚有没有打滑、弧线顺不顺
const side = (c, x = 0, r = 7, fov = 24, y = 0.85) => { c.orbit([0, y, x], r, 1.25, 0.08, fov); c.shadow([0, 0.8, x], 2.6); };
const gait = (id, g, v, o = {}) => ({ id, dur: 1.2, run(t, u, c) { c.set('rigStage'); const d = v * t; c.actor('mannequin').at(0, 0, d - v * 0.6).gait(g, d, o).floor(0); side(c, 0, 7, 26); } });
const act = (id, name, dur, o = {}) => ({ id, dur, run(t, u, c) { c.set('rigStage'); const w = c.actor('mannequin').act(name, t, o); if (o.staff !== false) w.hold('staff', 'R'); w.floor(0); side(c, 0, 8, o.fov || 28, o.y || 1); } });
/** 定时连拍：同一动作的 n 个时刻并排站在一张图里，看弧线与重心 */
const strip = (id, dur, n, gap, fn, { bare, y = 0.9, fov = 15 } = {}) => ({ id, dur: 2, run(t, u, c) { c.set('rigStage'); for (let i = 0; i < n; i++) { const w = c.actor(bare ? 'mannequinBare' : 'mannequin', i), x = (i - (n - 1) / 2) * gap; fn(w, dur * (i / n) + (t - 1) , -x); w.floor(0); } c.orbit([0, y, 0], 12, Math.PI / 2 - 0.12, 0.06, fov); c.shadow([0, 0.8, 0], 5); } });
const gs = (g, v, d) => strip('s:' + g, d, 8, 0.98, (w, t, z) => w.at(0, 0, z).gait(g, v * t), { bare: true, y: 0.74, fov: 13 });
const as = (name, d, n = 8, gap = 1.15, y = 0.9, fov = 15, staff = true) => strip('s:' + name, d, n, gap, (w, t, z) => { w.at(0, 0, z).act(name, t); if (staff) w.hold('staff', 'R'); }, { y, fov });
const strips = [gs('walk', 1.05, 0.85), gs('swagger', 1, 0.95), gs('run', 3.6, 0.51), gs('sprint', 6, 0.38), gs('prowl', 1.1, 0.92), gs('sneak', 0.5, 1.2), gs('march', 0.9, 0.88), as('chop', 1.6), as('sweep', 1.6), as('thrust', 1.4), as('uppercut', 1.5), as('leapChop', 1.9, 9, 1.1, 1.2, 18), as('jump', 1.9, 9, 1.05, 1.1, 17, false), as('flip', 1.8, 9, 1.05, 1.15, 18, false)];
const motion = [
  ...strips,
  gait('walk', 'walk', 1.05), gait('swagger', 'swagger', 0.95), gait('run', 'run', 3.6), gait('sprint', 'sprint', 6), gait('prowl', 'prowl', 1.1), gait('sneak', 'sneak', 0.5), gait('march', 'march', 0.9),
  act('chop', 'chop', 1.7), act('sweep', 'sweep', 1.8), act('thrust', 'thrust', 1.5), act('uppercut', 'uppercut', 1.7), act('leapChop', 'leapChop', 2.2, { y: 1.25, fov: 34 }), act('flip', 'flip', 1.9, { staff: false, y: 1.35, fov: 36 }), act('jump', 'jump', 2, { staff: false, y: 1.2, fov: 34 }),
  { id: 'spin', dur: 1.2, run(t, u, c) { c.set('rigStage'); c.actor('mannequin').pose('spin').hold('staff', 'R', { spin: t * 1.6, grip: 0.5 }).floor(0); cam(c, 0.4, 0.8, 5); } },
  { id: 'cloud', dur: 4, run(t, u, c) { c.set('rigStage'); c.wind(0, 0.1, -1, 3); const w = c.actor('mannequin').pose('cloud').pose('surf', at(t, 1.4, 2.2)).hover(t, 1).up(0.6); w.hold('staff', 'R', { aim: [0.3, 0.2, -1], grip: 0.4 }); side(c, 0, 7, 26, 1.4); } },
  { id: 'gaze', dur: 3, run(t, u, c) { c.set('rigStage'); const p = [Math.sin(t * 1.6) * 2, 1.4 + Math.cos(t * 2.1) * 0.8, 2]; c.actor('mannequin').pose('relaxed').gaze([0.5, 1, 4]).gaze(p, at(t, 0.3, 1)); cam(c, 0.2, 1.15, 2.4); } },
  { id: 'stop', dur: 3, run(t, u, c) { c.set('rigStage'); const k = at(t, 0, 2.2); c.actor('mannequin').go([0, 0, -1.4], [0, 0, 0.6], k).pose('proud', at(t, 1.9, 2.5, 'back')).floor(0); side(c, 0, 7, 26); } },
];

export default { shots: [
  ...motion,
  ...fix,
  ...walls, ...names.flatMap((n) => [poseShot(n), poseShot(n, -0.7), poseShot(n, 1.6)]),
] };
