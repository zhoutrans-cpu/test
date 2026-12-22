// 龙王试戏：2-1 端坐问话、2-3 失重翻身勾珊瑚按冠、6-2 盘成一团护水、6-7 松开、8-4 水面挥爪
import * as THREE from 'three';
import { castLab, LIGHTS, talk } from './cast_kit.js';
import { mat, mesh } from '../src/engine/mat.js';
import { defineFx, defineSet } from '../src/engine/registry.js';
import { at, clamp, lerp } from '../src/lib/util.js';
import '../src/cast/longwang.js';
defineSet('lw_jing', () => { const root = new THREE.Group(), coral = mesh(new THREE.TorusKnotGeometry(0.001, 0.001, 8, 4), mat({ color: 0xb0486a })); root.add(coral); const cm = mat({ color: 0xb04a6a, roughness: 0.6, sss: 0x401020 }); const st = (a, b, r) => { const v = new THREE.Vector3().subVectors(b, a), m = mesh(new THREE.CylinderGeometry(r * 0.6, r, v.length(), 9), cm); m.position.copy(a).addScaledVector(v, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); root.add(m); }; const P = (x, y, z) => new THREE.Vector3(x, y, z); st(P(1.7, -1, -1.2), P(1.72, 0.9, -1.2), 0.1); st(P(1.72, 0.5, -1.2), P(2.2, 1.2, -1.1), 0.07); st(P(1.72, 0.7, -1.2), P(1.3, 1.4, -1.3), 0.06);
  const water = mesh(new THREE.SphereGeometry(0.13, 32, 20), new THREE.MeshPhysicalMaterial({ color: 0x7fd8e8, transparent: true, opacity: 0.62, roughness: 0.05, emissive: 0x1a6a80, emissiveIntensity: 0.9 })); root.add(water);
  return { root, water, coral: P(1.72, 0.55, -1.2), look: { key: { dir: [-0.3, 0.9, 0.25], col: 0xbfeef0, int: 3 }, fill: { dir: [0.6, 0.2, 0.7], col: 0x4a9aa8, int: 0.8 }, hemi: { sky: 0x5fb4c0, gnd: 0x16323a, int: 0.8 }, env: { id: 'studio', k: 0.45 }, rim: { col: 0xa8f0f4, int: 1.8, dir: [0.4, 0.6, -0.7] }, fog: { col: 0x0c3a48, sun: [0.1, 0.2, 0.2], dens: 0.03, hk: 0, hy: 0 }, bg: 0x06222c } }; });
const S = (f, dur = 3) => ({ dur, run(t, u, c) { const s = c.set('lw_jing'); s.water.visible = false; const w = c.actor('longwang'); w.at(0, 0, 0); f(w, t, c, s); } });
const face = (c, w, az, el, r, fov = 20) => { const e = w.point('eye'), f = w.dir('head'), q = [e.x + f.x * 0.06, e.y - 0.04, e.z + f.z * 0.06]; c.orbit(q, r / Math.tan((fov * Math.PI) / 360), (az * Math.PI) / 180, (el * Math.PI) / 180, fov); c.shadow(q, r * 2.4); };
const extra = {
  quan: S((w, t, c) => { w.coil(); c.orbit([0, 1.1, -1.2], 8.6, 0.45, 0.16, 28); c.shadow([0, 1, -1.6], 4.4); }), wen: S((w, t, c) => { w.coil().mood('端着').talk?.(talk(t)); c.orbit([0, 1.6, 0.1], 3.2, 0.7, 0.02, 24); c.shadow([0, 1.4, 0], 2); }), lian: S((w, t, c) => { face(c, w, 0, 0, 0.3); }), lianq: S((w, t, c) => { face(c, w, 40, 3, 0.3); }), lians: S((w, t, c) => { w.expr({ open: 0.5 }); face(c, w, 82, 0, 0.32); }),
  fanshen: S((w, t, c, s) => { const e = at(t, 0.2, 3.6); w.at(0, 0.7, 0).floaty(t).flip([0, 0, lerp(8, -34, e)]).hook(s.coral, { t, slip: at(t, 3, 4.4) * 0.6 }).mood('强撑'); const k = at(t, 1.3, 2.1); w.crown({ tilt: 24 * (1 - k), lift: 0.2 * (1 - k) * at(t, 0.2, 1.2), x: 0.08 * (1 - k) }).press(k); c.orbit([0.5, 1.5, -0.3], 6.6, 0.12, 0.04, 28); c.shadow([0.4, 1.4, -0.5], 3.2); }, 5),
  anguan: S((w, t, c) => { w.at(0, 0.6, 0).floaty(t).drift(t).mood('强撑').crown({ tilt: 7 }).press(1); c.orbit([0, 2.35, 0.1], 3.6, 0.35, 0.03, 24); c.shadow([0, 2.2, 0], 1.8); }),
  tuan: S((w, t, c, s) => { w.huddle(1).mood('护着'); s.water.visible = true; s.water.position.copy(w.point('scoop')); c.orbit([0, 1.15, 0.1], 5.6, 0.3, 0.05, 26); c.shadow([0, 0.9, 0], 2); }), song: S((w, t, c, s) => { w.huddle(0.45).mood('松快'); s.water.visible = true; s.water.position.copy(w.point('scoop')); c.orbit([0, 0.9, 0], 6.4, 0.35, 0.22, 26); c.shadow([0, 0.8, 0], 3); }),
  bai: S((w, t, c) => { w.proper(); c.orbit([0, 1.1, 0], 6.4, 0.25, 0.04, 24); c.shadow([0, 0.9, 0], 2); }), piao: S((w, t, c) => { w.at(0, 1, 0).floaty(t).drift(t).flip([10, 0, -20]).mood('强撑'); c.orbit([0, 1.6, -1], 8.4, 0.9, 0.05, 28); c.shadow([0, 1.4, -1], 4); }),
  huizhua: S((w, t, c) => { w.mood('松快').press(1).wave(t).trail(); c.orbit([0, 1.5, 0], 5, 0.2, 0.02, 26); c.shadow([0, 1.2, 0], 2); }), qing: S((w, t, c) => { w.offer(1).coil(); c.orbit([0, 1.35, 0], 4.2, -0.5, 0.03, 26); c.shadow([0, 1.2, 0], 2); }),
};
export default castLab('longwang', { extra: Object.entries(extra).map(([k, v]) => ({ id: 'p:' + k, ...v })) });
