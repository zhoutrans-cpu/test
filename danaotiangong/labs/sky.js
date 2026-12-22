// 天空实验台：每个预设一张，前景摆柱子与人偶高度的剪影看尺度；另有月、行星、星系近看。
import * as THREE from 'three';
import { defineSet } from '../src/engine/registry.js';
import { mat, mesh } from '../src/engine/mat.js';
import { makeSky, SKIES, makePlanet, makeGalaxy, makeMoon } from '../src/engine/sky.js';
import { Q } from '../src/engine/globals.js';

/** 前景剪影：带翘檐的双柱、一段平台、一个 1.7 米的人偶 */
export function silhouettes(o = {}) {
  const g = new THREE.Group(), m = mat({ color: 0x3a2e2c, roughness: 0.55, ...o }), add = (geo, x, y, z, ry = 0) => { const k = mesh(geo, m); k.position.set(x, y, z); k.rotation.y = ry; g.add(k); return k; };
  add(new THREE.BoxGeometry(16, 0.5, 7), 0, -0.25, 0); add(new THREE.BoxGeometry(18, 0.6, 9), 0, -0.8, 0);
  for (const x of [-6, 6]) { add(new THREE.CylinderGeometry(0.36, 0.42, 8, 24), x, 4, -1.5); add(new THREE.CylinderGeometry(0.62, 0.7, 0.5, 24), x, 0.25, -1.5); add(new THREE.BoxGeometry(1.5, 0.4, 1.5), x, 8.1, -1.5); }
  add(new THREE.BoxGeometry(14.5, 0.55, 0.7), 0, 8.5, -1.5);
  const roof = new THREE.ExtrudeGeometry(new THREE.Shape([[-9.5, 1.1], [-8, 0.35], [0, 0], [8, 0.35], [9.5, 1.1], [7, 1.25], [4, 2.0], [-4, 2.0], [-7, 1.25]].map((p) => new THREE.Vector2(...p))), { depth: 3, bevelEnabled: false }); add(roof, 0, 8.8, -3);
  const man = new THREE.Group(); man.add(mesh(new THREE.SphereGeometry(0.13, 20, 16), m, { pos: [0, 1.62, 0] }), mesh(new THREE.CylinderGeometry(0.13, 0.36, 1.0, 20), m, { pos: [0, 0.98, 0] }), mesh(new THREE.CylinderGeometry(0.36, 0.3, 0.5, 20), m, { pos: [0, 0.25, 0] }), mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.3, 8), m, { pos: [0.34, 1.15, 0.1] })); man.position.set(1.2, 0, 1.4); g.add(man); g.man = man;
  return g;
}
const L = {
  太初: { key: { dir: [0.1, 0.1, -1], col: 0xffa050, int: 2 }, rim: { col: 0xff9040, int: 1 } },
  天宫晨: { key: { dir: [0.45, 0.2, -1], col: 0xffd090, int: 5 }, rim: { col: 0xffd8a0, int: 1 } },
  天宫夜: { key: { dir: [0.55, 0.6, -0.8], col: 0xbfd0ff, int: 2 }, rim: { col: 0xffd8a0, int: 0.8 } },
  花果山黎明: { key: { dir: [-0.5, 0.2, -1], col: 0xffc0a0, int: 4 }, rim: { col: 0xffd0c0, int: 0.8 } },
  战云: { key: { dir: [0.35, 0.3, -1], col: 0xff9a6a, int: 2.6 }, rim: { col: 0xff6030, int: 1 } },
  宇宙尽头: { key: { dir: [0.3, 0.4, -1], col: 0xa0c0ff, int: 1.5 }, rim: { col: 0x90b8ff, int: 0.8 } },
  寒夜: { key: { dir: [0.28, 0.5, -1], col: 0xc8dcf4, int: 2.4 }, rim: { col: 0xc8dcf4, int: 1 } },
};
for (const k in SKIES) defineSet('天' + k, (stage) => { const root = new THREE.Group(), sky = makeSky(stage, { ...SKIES[k] }), g = silhouettes(); root.add(sky.root, g); return { root, sky, g, set(o) { g.visible = !o.bare; }, look: { env: { id: 'studio', k: 0.12 }, hemi: { int: 0.12 }, fill: { int: 0.1 }, ...L[k] } }; });
defineSet('天体', (stage) => {
  const root = new THREE.Group(), sky = makeSky(stage, { ...SKIES['宇宙尽头'], galaxy: null });
  const moon = makeMoon(stage), gas = makePlanet(stage), rock = makePlanet(stage), gal = makeGalaxy(stage); root.add(sky.root, moon, gas, rock, gal); return { root, sky, moon, gas, rock, gal };
});
const A = Object.keys(SKIES).map((k) => ({ id: k, dur: 4, run(t, u, c) { c.set('天' + k); c.cam([-3.4, 1.3, 15.5], [0.6, 4.6, 0], 42); c.shadow([0, 2, 0], 12); } }));
const B = Object.keys(SKIES).map((k) => ({ id: '空' + k, dur: 4, run(t, u, c) { c.set('天' + k, { bare: true }); c.cam([0, 0, 0], [0, 0.3, -1], 46); } }));
export default {
  setup() { Q.cube = Math.max(Q.cube, 512); },
  shots: [...A, ...B,
    { id: '天体', dur: 4, run(t, u, c) { const s = c.set('天体'); c.cam([0, 0, 0], [0, 0, -1], 40); s.moon.setBody({ dir: [-0.62, 0.1, -1], size: 0.16, light: [-0.7, 0.4, 0.35] }); s.gas.setBody({ dir: [0.08, -0.03, -1], size: 0.11, ring: 2.3, axis: [0.35, 1, 0.42], light: [-0.8, 0.45, 0.5] }); s.rock.setBody({ dir: [0.42, 0.24, -1], size: 0.03, style: 1, col: 0x3f6f8e, col2: 0x8fa88a, col3: 0xe8ecec, light: [-0.8, 0.3, 0.3] }); s.gal.setBody({ dir: [0.62, -0.1, -1], size: 0.22 }); } },
  ],
};
