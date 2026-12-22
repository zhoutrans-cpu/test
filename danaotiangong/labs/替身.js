// 替身：南天门、天马监、瑶池三个实验台共用。真角色到位后，把名字换掉即可。
import * as THREE from 'three';
import { defineActor } from '../src/engine/registry.js';
import { mat, mesh } from '../src/engine/mat.js';
import { makeMannequin } from '../src/cast/mannequin.js';
import { nets } from '../src/sets/kit/arch.js';
import { smin, sdCap, sdEll } from '../src/sets/kit/arch/prim.js';
defineActor('替悟空', (st) => makeMannequin(st, { H: 1.5, heads: 5.2, color: 0x9c6a30, face: 0xb03a24 }));
defineActor('替太白', (st) => makeMannequin(st, { H: 1.7, heads: 6.6, tail: false, plumes: false, color: 0xe6e8ea, face: 0xf0d8c0, joint: 0xd8d2c2 }));
/** 小胖马的团子替身：r≈.62，圆心在 [0,.62,0] */
defineActor('替胖马', () => {
  const f = (x, y, z) => { const a = Math.abs(z); let d = sdEll(x, y, z, [-0.05, 0.6, 0], [0.56, 0.5, 0.46]); d = smin(d, sdEll(x, y, z, [0.42, 0.95, 0], [0.27, 0.27, 0.25]), 0.15); d = smin(d, sdEll(x, y, z, [0.66, 0.85, 0], [0.16, 0.14, 0.15]), 0.08); for (const X of [0.24, -0.34]) d = smin(d, sdCap(x, y, a, [X, 0.4, 0.22], [X + 0.04, 0.09, 0.25], 0.13, 0.095), 0.05); d = smin(d, sdCap(x, y, a, [0.36, 1.14, 0.14], [0.33, 1.27, 0.18], 0.05, 0.02), 0.03); d = smin(d, sdCap(x, y, z, [-0.55, 0.75, 0], [-0.82, 0.42, 0], 0.09, 0.05), 0.06); return d; };
  const g = nets(f, [-0.95, -0.05, -0.55], [0.9, 1.35, 0.55], 0.05).build(), root = new THREE.Group(), i = new THREE.Group(); root.add(i);
  i.add(mesh(g, mat({ color: 0xa8d4ec, roughness: 0.35, sss: 0x7fc0e4, rim: 1.5, surf: 'float nv=clamp(dot(n,normalize(cameraPosition-wp)),0.,1.); s.emit+=vec3(.25,.55,.8)*(.12+.8*pow(1.-nv,2.5));' })));
  i.children[0].position.y = -0.62;
  return { root, set(p, roll = 0) { root.position.set(p[0], p[1] + 0.62, p[2]); i.rotation.z = roll; } };
});
