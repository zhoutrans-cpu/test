// 巨掌试戏台
import * as THREE from 'three';
import './cast_kit.js';
import '../src/cast/foshou.js';
import '../src/fx/tianque.js';
import { defineSet } from '../src/engine/registry.js';
import { makeSky } from '../src/engine/sky.js';
import * as N from '../src/sets/kit/nature.js';
import { at, wob } from '../src/lib/util.js';

// —— 试拍用的夜空与小花果山（替身，正片用 huaguo 布景）
defineSet('fs_night', (stage) => { const root = new THREE.Group(); root.add(makeSky(stage, { top: 0x02040a, mid: 0x071222, bot: 0x02040a, midH: 0.5, nebula: { c1: 0x12305c, c2: 0x241c48, c3: 0x6f90b8, amount: 1, band: [0.7, 0.5, 0.3], dust: 1 }, nebK: 0.3, starK: 0.45, seed: 9 }).root);
  const isle = new THREE.Group(), add = (o) => (isle.add(o.root || o), o); const is = add(N.island({ r: 15, depth: 20, seed: 3 })); add(N.peaks({ seed: 4, eye: [0, 60], trees: 10, list: [{ p: [0, -1, -3], H: 17, lod: 0, tone: 0.4, style: 'needle', wide: 1.5 }, { p: [-6, -1, -4], H: 10, lod: 0, tone: 0.3, wide: 1.6 }, { p: [6.5, -1, -2], H: 8, lod: 0, tone: 0.5, style: 'dome', wide: 1.6 }] }));
  add(N.strew(N.farTreeGeo(1), N.farTreeMat(), N.onTop(is, { n: 60, seed: 4 }), { scale: [0.8, 1.9] })); const w = add(N.waterfall({ w: 1.4, h: 26, out: 2.5, freq: 1.4, dens: 0.4, seed: 2, mist: 0, spread: 1.6 })); w.root.position.set(4, 4, 11); root.add(isle);
  return { root, isle, look: { key: { dir: [-0.6, 0.55, -0.6], col: 0x7fa6ff, int: 0.7 }, fill: { dir: [0.5, 0.2, 0.8], col: 0x3a5a90, int: 0.08 }, hemi: { sky: 0x35517e, gnd: 0x05070a, int: 0.12 }, env: { id: 'studio', k: 0.05 }, fog: { col: 0x050b16, sun: [0, 0, 0], dens: 0.0012, hk: 0, hy: 0 }, rim: { col: 0x6f9be8, int: 0.7, dir: [-0.5, 0.6, -0.6], p: 3.2 }, bg: 0x010204 } }; });
const lampLight = (c, h, k, int) => { const p = h.point('lamp'); c.light(0, p, 0xff7a3c, int * k); c.rays(p, 0.14 * k, [1, 0.42, 0.16], 0.9, 1.2); };

const D = Math.PI / 180, V = (...a) => new THREE.Vector3(...a);
const studio = (c, h, ctr, r, az, el, fov = 24) => { c.orbit(ctr, r / Math.tan((fov * D) / 2), az * D, el * D, fov); c.shadow(ctr, r * 1.9); c.clip(0.05, 400); const a = az * D; c.key({ dir: [Math.sin(a + 1.15), 0.75, Math.cos(a + 1.15)], int: 4 }); c.fill({ dir: [Math.sin(a - 0.9), 0.1, Math.cos(a - 0.9)] }); c.post({ vig: 0.2, bloom: 0.2, grain: 0 }); };
const base = (c) => { c.set('caststudio').floor.visible = false; return c.actor('foshou'); };
const up = (id, pose, az, el, clay = 1, f) => ({ id, dur: 2, preroll: 0, run(t, u, c) { const h = base(c).at(0, 0, 0).clay(clay); h.pose(pose); f?.(h, c, t); studio(c, h, [0.06, 0.42, 0.06], 0.66, az, el); } });
const views = []; for (const p of ['flat', 'relax', 'hold', 'cup', 'bud', 'pinch', 'press', 'release', 'point', 'fist']) for (const [n, az, el] of [['a', 25, 8], ['b', 200, 8], ['c', 95, 10]]) views.push(up(`k:${p}:${n}`, p, az, el));
const S = [...views];
S.push({ id: 'gold', dur: 3, run(t, u, c) { const h = base(c).aim([0.1, 0.75, -0.6], [0.1, 0.5, 0.8]).at(0, 0, 0); h.pose('flat'); studio(c, h, [0.05, 0.4, -0.2], 0.6, 0, 0); c.rim({ int: 0.8 }); } });
S.push({ id: 'neb', dur: 3, run(t, u, c) { const h = base(c).aim([0.1, 1, 0], [0.4, 0, 1]).at(0, 0, 0).mode('nebula').fade(1); h.pose('hold').breathe(t); studio(c, h, [0.05, 0.4, 0], 0.62, 0, 0); } });
S.push({ id: 'neb2', dur: 3, run(t, u, c) { const h = base(c).aim([0.1, 1, 0], [-0.8, 0, -0.6]).at(0, 0, 0).mode('nebula').fade(1); h.pose('pinch').breathe(t); studio(c, h, [0.05, 0.4, 0], 0.62, 0, 0); } });
S.push({ id: 'rock', dur: 3, run(t, u, c) { const h = base(c).aim([0, 0, -1], [0, 1, 0]).rot(0, 40, 0).at(0, 0, 0).rock(1); h.pose('bud'); studio(c, h, [0, 0.1, -0.35], 0.5, 0, 6); } });
for (const [n, az] of [['a', 170], ['b', 0]]) S.push({ id: 'turn:' + n, dur: 3, run(t, u, c) { c.set('fs_night').isle.visible = false; const h = c.actor('foshou').aim([0, 0, -1], [0, 1, 0]).rot(0, az, 0).scale(60).palmAt([0, 30, 0]).rock(1).lamp(1, { r: 0.045 }); h.pose('peaks'); c.cam([0, 30, 190], [0, 44, 0], 22); lampLight(c, h, 1, 400); } });
S.push({ id: '7-7', dur: 11, run(t, u, c) { const st = c.set('fs_night'), k = at(t, 1.2, 3.4), sh = at(t, 7.8, 8) * (1 - at(t, 9.4, 9.8)); st.isle.visible = true; st.isle.position.set(0, -30, 6); st.isle.scale.setScalar(1.15);
  const h = c.actor('foshou').aim([0, 0, -1], [0, 1, 0]).rot(0, -4, 0).scale(74).palmAt([0, 22, 0]).rock(1).lamp(k, { r: 0.045, shake: sh, lift: 0.03, halo: 20 }); h.pose('peaks'); const p = h.point('lamp');
  c.cam([0, 6, 206], [0, 17, 0], 30); c.rays(p, 0.17 * k, [1, 0.42, 0.16], 0.95, 1.4); c.light(0, [0, -13, 32], 0xff7a3c, 1900 * k); c.fx('tianque', { dir: [p.x, p.y - 6, p.z - 206], size: 0.055, seam: 0.05 * k * (1 - at(t, 5.2, 7.5)), reach: 1 + 11 * at(t, 3, 5.2, 'out'), fill: 99, gem: 0, glow: 0 }); c.key({ int: 0.55 }); } });
// 7-4：掌心一个小黑点
S.push({ id: '7-4', dur: 5, run(t, u, c) { c.set('fs_night').isle.visible = false; const h = c.actor('foshou').aim([-0.35, 0.05, -1], [0, 1, 0.12]).scale(60).palmAt([0, 0, 0]).fade(1); h.pose('hold').breathe(t); c.cam([14, 26, 74], [2, 9, -14], 40); c.key({ dir: [-0.5, 0.65, -0.55], col: 0xffc27a, int: 2.4 }); c.fill({ dir: [0.6, 0.2, 0.7], col: 0x4a6aa0, int: 0.25 }); c.rim({ col: 0xffb870, int: 0.8 }); c.shadow([0, 10, -14], 60); } });
// 7-6：五指合拢，指节化成山岩
S.push({ id: '7-6', dur: 4, run(t, u, c) { c.set('fs_night').isle.visible = false; const h = c.actor('foshou').aim([0, 0, -1], [0, 1, 0]).rot(0, -14, 0).scale(60).palmAt([0, 8, 0]).fade(1).rock(at(t, 1, 3.6), { heat: 0.25 * at(t, 3, 4) }).lamp(0.35 + 0.65 * at(t, 2.5, 4), { r: 0.012 + 0.03 * at(t, 2.5, 4), haze: 0.3 }); h.pose('hold').pose('cup', at(t, 0, 1.8)).pose('peaks', at(t, 1.4, 3.6)); c.cam([0, 22, 150], [0, 20, 0], 30); c.key({ dir: [-0.6, 0.6, 0.4], col: 0xffc890, int: 1.2 }); c.shadow([0, 10, 0], 60); } });
S.push({ id: 'zoom', dur: 3, run(t, u, c) { c.set('fs_night').isle.visible = false; const h = c.actor('foshou').aim([0, 0, -1], [0, 1, 0]).scale(60).palmAt([0, 30, 0]).rock(1).lamp(1, { r: 0.045 }); h.pose('peaks'); c.cam([-10, 38, 100], [-8, 42, 0], 26); lampLight(c, h, 1, 0); } });
// 0-1：正中一道窄缝，左右各两三道黑影
S.push({ id: '0-1', dur: 7, run(t, u, c) { c.set('fs_night').isle.visible = false; const sh = at(t, 3.5, 3.7) * (1 - at(t, 4.9, 5.3)), k = (1 - at(t, 5.5, 6.2) * 0.9) * 0.62; const h = c.actor('foshou').aim([0, 0, -1], [0, 1, 0]).rot(0, 178, 0).scale(60).palmAt([0, 30, 0]).rock(1).lamp(k, { r: 0.045, shake: sh, lift: 0.0, halo: 11, haze: 0.1 }); h.pose('peaks').pose5({ fan: 0.68, yaw: [4, 4, 0, 6, -10] });
  const z = at(t, 0, 7), m = h.point('mid1').lerp(h.point('index1'), 0.5), p = h.point('lamp'); const g = h.point('mid2').lerp(h.point('index2'), 0.5), d = g.clone().sub(p).setY(0).normalize(); c.cam([p.x + d.x * 62 - 8 * z * d.x, p.y - 3, p.z + d.z * (62 - 8 * z)], [p.x, p.y + 1, p.z], 14.5); lampLight(c, h, k * 0.35, 0); c.key({ int: 0.06 }); c.rim({ int: 0.35 }); c.hemi({ int: 0.05 }); c.post({ bloom: 0.25, grain: 0.06 }); } });
export default { shots: S };
