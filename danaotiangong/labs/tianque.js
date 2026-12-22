import * as THREE from 'three';
import '../src/fx/tianque.js';
import { defineSet } from '../src/engine/registry.js';
import { makeSky, SKIES } from '../src/engine/sky.js';
defineSet('qk', (stage) => { const root = new THREE.Group(), sky = makeSky(stage, SKIES?.['天宫夜'] || {}); root.add(sky.root); return { root, look: { post: { bloom: 0.6 } } }; });
const run = (o, fov = 40) => (t, u, c) => { c.set('qk'); c.fx('tianque', { dir: [0, 0.25, -1], ...o }); c.cam([0, 0, 0], [0, 0.25, -1], fov); };
export default { shots: [
  { id: '一块', dur: 4, run: run({ size: 0.1, seam: 0.8 }) }, { id: '五色', dur: 4, run: run({ size: 0.1, seam: 1, gem: 1, reach: 9 }) },
  { id: '崩', dur: 4, run: run({ size: 0.07, open: 0.35, seam: 1, gem: 0.5, reach: 10 }) }, { id: '补1', dur: 4, run: run({ size: 0.1, fill: 0.6, star: 1, seam: 0.5, reach: 8, gem: 0 }) }, { id: '补2', dur: 4, run: run({ size: 0.085, fill: 3.2, star: 1, seam: 0.5, reach: 8 }) }, { id: '补3', dur: 4, run: run({ size: 0.06, fill: 8, star: 1, seam: 0.35, reach: 9 }) },
  { id: '远', dur: 4, run: run({ size: 0.03, seam: 0.5, reach: 5 }) } ] };
