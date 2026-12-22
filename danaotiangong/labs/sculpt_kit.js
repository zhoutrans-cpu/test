// 雕刻预览的公用件：把 .bin 装成带骨骼的角色（不依赖正片的 Actor），陶土/遮罩材质，多角度机位。
import * as THREE from 'three';
import { defineSet } from '../src/engine/registry.js';
import { mat, mesh } from '../src/engine/mat.js';
import { decodeMesh } from '../src/lib/meshbin.js';
import { BONES, PARENT, HIER, tips } from '../src/lib/skeleton.js';

const D = Math.PI / 180;
/** 建一个可摆姿势的骨架与蒙皮网格。matOf(部件名) → 材质 或 null（跳过） */
export function rig(bytes, matOf) {
  const data = decodeMesh(bytes), J = data.joints, root = new THREE.Group(), bone = {}, list = BONES.map((b) => { const x = (bone[b] = new THREE.Bone()); x.name = b; return x; });
  for (const b of BONES) { const p = PARENT[b], q = J[b] || J[p] || [0, 0, 0], o = p ? J[p] || [0, 0, 0] : [0, 0, 0]; bone[b].userData.rest = new THREE.Vector3(q[0] - o[0], q[1] - o[1], q[2] - o[2]); (p ? bone[p] : root).add(bone[b]); bone[b].position.copy(bone[b].userData.rest); }
  root.updateMatrixWorld(true); const skel = new THREE.Skeleton(list), parts = {};
  for (const [n, g] of Object.entries(data.geos)) { const m = matOf(n, g); if (!m) continue; const s = new THREE.SkinnedMesh(g, m); s.castShadow = s.receiveShadow = true; s.frustumCulled = false; s.bind(skel, new THREE.Matrix4()); if (m.userData.depth) s.customDepthMaterial = m.userData.depth; root.add(s); parts[n] = s; }
  return { root, bone, parts, data, reset() { for (const b of BONES) { bone[b].position.copy(bone[b].userData.rest); bone[b].rotation.set(0, 0, 0); bone[b].scale.set(1, 1, 1); } }, /** { 骨名:[绕x,绕y,绕z 度, dx,dy,dz 米(可省)] }，相对静止姿态 */ pose(p) { for (const k in p) if (bone[k]) { const v = p[k]; bone[k].rotation.set(v[0] * D, v[1] * D, v[2] * D); if (v.length > 3) bone[k].position.x += v[3], bone[k].position.y += v[4], bone[k].position.z += v[5]; } } };
}
const CLAY = { color: 0xb9a190, roughness: 0.62, bake: true, side: THREE.DoubleSide, rim: 1 };
const MODES = {
  clay: { ...CLAY, surf: 's.col *= mix(.55,1.,bk.x)*mix(.8,1.22,smoothstep(.25,.75,bk.y)); s.rough=.55;' },
  normal: { color: 0x000000, roughness: 1, bake: true, rim: 0, surf: 's.emit = n*.5+.5;' },
  ao: { color: 0x000000, roughness: 1, bake: true, rim: 0, surf: 's.emit = vec3(bk.x)*.7;' }, curv: { color: 0x000000, roughness: 1, bake: true, rim: 0, surf: 's.emit = vec3(bk.y)*.7;' },
  m1: { ...CLAY, surf: 's.col = mix(vec3(.05,.12,.5),vec3(.9,.35,.05),bk.z);' }, m2: { ...CLAY, surf: 's.col = mix(vec3(.05,.12,.5),vec3(.9,.35,.05),bk.w);' },
  bones: { ...CLAY, vdecl: 'varying vec3 vBn;', vert: 'vec3 cc=vec3(0.); for(int i=0;i<4;i++){ float b=skinIndex[i]; cc+=skinWeight[i]*(.5+.5*cos(6.2831*(vec3(0.,.33,.67)+b*.381966))); } vBn=cc;', decl: 'varying vec3 vBn;', surf: 's.col = vBn*vBn;' },
};
export const STUDIO = { key: { dir: [0.75, 0.75, 0.25], col: 0xffe8cc, int: 4.2 }, fill: { dir: [-0.8, 0.1, 0.6], col: 0x7f9cff, int: 0.55 }, hemi: { sky: 0xa8b8d8, gnd: 0x4a3c34, int: 0.4 }, env: { id: 'studio', k: 0.35 }, rim: { col: 0xcfe0ff, int: 1.6, dir: [-0.6, 0.5, -0.7], p: 2.6 }, bg: 0x15171d };

/** 由关节算出常用取景框：name → { c 中心, r 半高, az 方位角°, el 仰角° } */
export function frameOf(J, H) {
  const hd = (J.browL[1] - J.jaw[1]) * 4, f = [0, (J.browL[1] + J.mouthL[1]) / 2 + hd * 0.02, J.eyeL[2] * 0.5], b = [0, H * 0.5, 0], h = J.handL, t = J.footL;
  return { front: { c: b, r: H * 0.56, az: 0, el: 4 }, q: { c: b, r: H * 0.56, az: 38, el: 8 }, side: { c: b, r: H * 0.56, az: 90, el: 4 }, q2: { c: b, r: H * 0.56, az: -145, el: 12 }, back: { c: b, r: H * 0.56, az: 180, el: 6 }, top: { c: b, r: H * 0.56, az: 20, el: 60 },
    face: { c: f, r: hd * 0.68, az: 0, el: 0 }, faceq: { c: f, r: hd * 0.68, az: 38, el: 6 }, faces: { c: f, r: hd * 0.68, az: 90, el: 0 }, faceu: { c: f, r: hd * 0.68, az: 25, el: -28 }, faced: { c: f, r: hd * 0.68, az: 25, el: 35 }, faceb: { c: f, r: hd * 0.75, az: 150, el: 12 }, eye: { c: J.eyeL, r: hd * 0.22, az: 12, el: 0 }, mouth: { c: [0, J.mouthL[1], J.mouthL[2]], r: hd * 0.26, az: 20, el: 0 },
    handl: { c: [h[0] + H * 0.03, h[1] - H * 0.035, h[2]], r: H * 0.1, az: 60, el: 5 }, hando: { c: [h[0] + H * 0.03, h[1] - H * 0.035, h[2]], r: H * 0.1, az: 10, el: 10 }, handi: { c: [h[0] + H * 0.03, h[1] - H * 0.035, h[2]], r: H * 0.1, az: -100, el: -20 }, foot: { c: [t[0], H * 0.04, t[2] + H * 0.04], r: H * 0.1, az: 40, el: 22 }, chest: { c: [0, J.chest[1], 0], r: H * 0.22, az: 25, el: 4 } };
}
/** 用 frameOf 的框取景（抵消引擎对竖画幅的视野保底） */
export function shootFrame(c, f, fov = 22) { const A = c.stage.aspect, th = Math.tan((fov * D) / 2), want = A < 1 && f.r ? 1 : 1; const vis = A < 2.1 ? Math.min(th, (th * A) / 1.584) : th; const d = (f.r * want) / th; c.orbit(f.c, d, f.az * D, f.el * D, (Math.atan(vis) * 2) / D); c.clip(d * 0.1, d * 20); c.shadow(f.c, Math.max(f.r * 1.9, 0.15)); }
export function parsePose(s) { const o = {}; for (const q of (s || '').split(',').filter(Boolean)) { const [b, v] = q.split(':'), a = v.split('/').map(Number); o[b] = [0, 1, 2, 3, 4, 5].map((i) => a[i] || 0); } return o; }

export function preview(bytes, { views, part, hide, mode, at, pose }) {
  const P = parsePose(pose);
  defineSet('pv', () => { const m = mat(MODES[mode] || MODES.clay), r = rig(bytes, (n) => ((part && !part.includes(n)) || hide?.includes(n) ? null : m)); const fl = mesh(new THREE.CircleGeometry(6, 48), mat({ color: 0x2a2c33, roughness: 0.9 }), { cast: false }); fl.rotation.x = -Math.PI / 2; if (!part && !/normal|ao|curv/.test(mode)) r.root.add(fl); return { root: r.root, rig: r, reset: () => r.reset(), look: STUDIO }; });
  return { shots: views.map((id) => ({ id, dur: 1, preroll: 0, run(t, u, c) { const e = c.set('pv'), J = e.rig.data.joints, H = e.rig.data.meta.H || 1.5; e.rig.pose(P); const F = frameOf(J, H), f = { ...(F[id] || F.front) }; if (at) { f.c = at.slice(0, 3); f.r = at[3]; } shootFrame(c, f); const az = f.az * D, kd = [Math.sin(az + 1.15), 0.75, Math.cos(az + 1.15)]; c.key({ dir: kd }); c.fill({ dir: [Math.sin(az - 0.9), 0.1, Math.cos(az - 0.9)] }); c.post({ grain: 0, vig: 0, bloom: 0.15 }); } })) };
}
export { HIER, tips };
