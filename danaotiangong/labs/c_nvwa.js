// 女娲试拍台
import * as THREE from 'three';
import '../src/cast/nvwa.js';
import '../src/fx/tianque.js';
import { defineSet } from '../src/engine/registry.js';
import { makeSky } from '../src/engine/sky.js';
import { at } from '../src/lib/util.js';
defineSet('nw_void', (stage) => { const root = new THREE.Group(); root.add(makeSky(stage, { top: 0x010207, mid: 0x040814, bot: 0x010205, midH: 0.5, nebula: { c1: 0x0d2140, c2: 0x1c1430, c3: 0x3d5068, amount: 1, band: [0.7, 0.5, 0.3], dust: 1 }, nebK: 0.25, starK: 0.3, seed: 5 }).root); return { root, look: { key: { dir: [-0.4, 0.5, 0.6], col: 0x9fb8ff, int: 0.6 }, hemi: { sky: 0x25406a, gnd: 0x0a0a16, int: 0.2 }, env: { id: 'studio', k: 0.1 }, fog: { col: 0x040812, sun: [0, 0, 0], dens: 0, hk: 0, hy: 0 }, rim: { col: 0x6f9be8, int: 0.5, dir: [0, 0.6, -0.8], p: 3 }, bg: 0x010204 } }; });
const view = (id, yaw, f, tgt = [0, 0.35, 0], fov = 30, dist = 6) => ({ id, dur: 4, run(t, u, c) { c.set('nw_void'); const n = c.actor('nvwa').at(0, 0, 0).face(yaw); f?.(n, c, t); c.cam([tgt[0], tgt[1], dist], tgt, fov); c.clip(0.05, 400); } });
// 0-2：石子浮在黑里 → 星云巨手托上来 → 拇指按进天幕，石心点亮 → 五色石向四面嵌开，她只剩一道剪影
const SC = 100, stone = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 3), new THREE.MeshStandardMaterial({ color: 0x8a8680, roughness: 0.95, flatShading: true }));
{ const p = stone.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i), k = 1 + 0.12 * Math.sin(v.x * 5 + 1) * Math.sin(v.y * 4.3) + 0.08 * Math.sin(v.z * 9 + v.x * 6); v.multiplyScalar(k); p.setXYZ(i, v.x, v.y * 0.86, v.z); } stone.geometry.computeVertexNormals(); }
const s02 = (t, u, c) => { c.set('nw_void'); const st = c.fx('nw_st', {}).stone, press = at(t, 2.6, 3.5, 'io'), lit = at(t, 3.45, 3.7), far = at(t, 4.4, 8), dk = at(t, 4.8, 6.4);
  const n = c.actor('nvwa').scale(SC).at(-38, -52, 0).face(78, 4, 0).torso(6, 6, 0).head(10 - 6 * press, 8, 4).wind([-1, 0.16, -0.25]).tail([-0.55, -1, -0.3], { len: 3.2 }); const S = new THREE.Vector3(12, 14, 14 - 6 * press); st.position.copy(S); st.scale.setScalar(4.2); st.rotation.set(0.3, 0.6 + t * 0.05, 0);
  n.reach('R', S.clone().add(new THREE.Vector3(-1.5, -4.5, 1.5)), { palm: [0.25, 0.82, -0.52], fingers: [0.95, -0.05, 0.3], pole: [-0.2, -1, 0.2] }); n.hand('R').pose('cup', 0.55).pose('pinch', press * 0.9).breathe(t); n.star(S, 0.05 + 1.5 * lit * (1 - 0.6 * far), 0xffe9c4).k(1, { dark: 0.92 * dk });
  const z = 30 + 60 * at(t, 0, 3.2, 'in') + 60 * at(t, 3.6, 5) + 330 * far, cx = S.x - 4 * (1 - far), cy = S.y + 1;
  if (lit > 0) c.fx('tianque', { dir: [S.x - cx, S.y - cy, S.z - z], size: 0.075, fill: Math.max(0.01, 9 * at(t, 4.6, 7.6, 'in')), star: 1, seam: 0.8 * lit, reach: 9, gem: 0.35 * (1 - far), glow: 0.12 });
  c.cam([cx, cy, z], [S.x - (z - 30) * 0.085, S.y - (z - 30) * 0.02, 0], 36); c.clip(0.5, 6000); c.light(0, [S.x + 4, S.y + 6, S.z + 8], 0xffe9c4, 60 * (0.4 + lit)); };
import { defineFx } from '../src/engine/registry.js';
defineFx('nw_st', () => { const g = new THREE.Group(); g.add(stone); return { root: g, stone, set() {} }; });
// 0-3：最后一块。按，亮（橘红）；松，灭；再按再松；拿到嘴边吹口气，歪头
const s03 = (t, u, c) => { c.set('nw_void'); const st = c.fx('nw_st', {}).stone, pr = Math.max(at(t, 0.2, 0.5) * (1 - at(t, 1.8, 1.95)), at(t, 2.3, 2.6) * (1 - at(t, 3.0, 3.15))), mo = at(t, 3.4, 4.0);
  const n = c.actor('nvwa').scale(SC).at(-38, -52, 0).face(74, 5, 0).torso(6, 8, 0).head(12 + 4 * mo, 8, 4 + 16 * at(t, 4.4, 4.9)).wind([-1, 0.16, -0.25]); const M = n.point('mouth'), S = new THREE.Vector3(14, 16, 14).lerp(M.clone().add(new THREE.Vector3(9, -1.5, 4)), mo); st.position.copy(S); st.scale.setScalar(3.4); st.rotation.set(0.3, 1.2, 0);
  n.reach('R', S.clone().add(new THREE.Vector3(-1.2, -4.2, 0.6)), { palm: [0.1, 0.86, -0.5], fingers: [0.92, -0.05, 0.38], pole: [-0.2, -1, 0.2] }); n.hand('R').pose('cup', 0.5).pose('pinch', pr * 0.9).breathe(t, 0.6); n.star(S, 0.6 * pr, 0xff7a3c); if (pr > 0) c.light(0, S.clone().add(new THREE.Vector3(3, 2, 6)), 0xff7a3c, 90 * pr);
  c.light(1, [S.x + 20, S.y + 30, S.z + 40], 0x9fb8ff, 700); c.cam([-2, 16, 78], [-6, 13, 0], 36); c.clip(0.5, 4000); };
export default { shots: [
  { id: '0-3', dur: 5, run: s03 },
  { id: '0-2', dur: 8, run: s02 },
  view('正', 0), view('半', 45), view('侧', 90), view('背', 160),
  view('托', 80, (n) => { n.head(14, 0, 0).reach('R', [0.42, 0.62, 0.1], { palm: [0, 1, 0], fingers: [1, 0, 0.2] }); n.hand('R').pose('cup', 0.6); }),
  view('脸', 70, (n) => { n.head(16, 0, 0).star([0.55, 0.62, 0.3], 1); }, [0.05, 0.72, 0], 10),
  view('脸2', 35, (n) => { n.head(16, 0, 6).star([0.55, 0.62, 0.35], 1); }, [0.05, 0.72, 0], 10),
] };
