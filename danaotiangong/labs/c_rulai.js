// 如来试拍台：脸如何从星空里认出来；与掌同框
import * as THREE from 'three';
import '../src/cast/rulai.js';
import '../src/cast/foshou.js';
import { defineSet } from '../src/engine/registry.js';
import { makeSky } from '../src/engine/sky.js';
import { at } from '../src/lib/util.js';
defineSet('rl_night', (stage) => { const root = new THREE.Group(); root.add(makeSky(stage, { top: 0x010207, mid: 0x050b18, bot: 0x010205, midH: 0.5, nebula: { c1: 0x0d2140, c2: 0x1c1430, c3: 0x3d5068, amount: 1, band: [0.7, 0.5, 0.3], dust: 1 }, nebK: 0.35, starK: 0.35, seed: 5 }).root); return { root, look: { key: { dir: [-0.4, 0.5, 0.6], col: 0xffc890, int: 0.6 }, fill: { dir: [0.5, 0.2, -0.8], col: 0x4a6aa0, int: 0.1 }, hemi: { sky: 0x25406a, gnd: 0x1a0f06, int: 0.12 }, env: { id: 'studio', k: 0.12 }, fog: { col: 0x040812, sun: [0, 0, 0], dens: 0, hk: 0, hy: 0 }, rim: { col: 0xd9a05a, int: 0.7, dir: [0, 0.6, -0.8], p: 3 }, bg: 0x010204 } }; });
const view = (id, o, rot = [0, 0, 0], fov = 24, tgt = [0, 0, 0]) => ({ id, dur: 4, run(t, u, c) { c.set('rl_night'); c.fx('rulai', { at: [0, 0, 0], scale: 100, rot, ...o }); c.cam([tgt[0], tgt[1], 330], tgt, fov); c.clip(1, 5000); } });
export default { shots: [
  view('正', {}, [6, 0, 0]), view('侧半', {}, [6, 35, 0]), view('侧', {}, [4, 80, 0]), view('仰', {}, [-18, 20, 0]),
  view('散', { form: 0 }), view('半', { form: 0.55 }), view('将成', { form: 0.8 }), view('近', { form: 1 }, [8, -10, 0], 9, [4, -4, 0]), view('微开', { form: 1, eyes: 1 }, [8, -10, 0], 9, [4, -4, 0]),
  { id: '7-1', dur: 7, run(t, u, c) { c.set('rl_night'); const f = at(t, 0, 5.5); c.fx('rulai', { at: [70, 40, -420], scale: 330, rot: [10, -14, 2], form: 0.2 + 0.8 * f, eyes: 0.3 + 0.3 * at(t, 5, 6) }); c.cam([-10, 6, 60 + 60 * u], [10, 14, 0], 38); c.clip(1, 5000); } },
  { id: '7-4', dur: 11, run(t, u, c) { c.set('rl_night'); c.fx('rulai', { at: [120, 95, -330], scale: 230, rot: [16, -26, 3] }); const h = c.actor('foshou').aim([-0.25, 0.05, -1], [0.1, 1, 0.1]).scale(120).palmAt([-62, -34, 0]).fade(1); h.pose('hold').breathe(t); c.cam([-8, 24, 190], [6, 22, 0], 40); c.clip(1, 5000); c.key({ dir: [0.5, 0.5, -0.4], int: 1.2 }); c.shadow([-62, -30, 0], 130); } },
] };
