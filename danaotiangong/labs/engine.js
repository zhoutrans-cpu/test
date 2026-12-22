// 引擎自检台：材质、天空、体积云、景深、辉光各来一张。
import * as THREE from 'three';
import { defineSet } from '../src/engine/registry.js';
import { mat, mesh, fx } from '../src/engine/mat.js';
import { makeSky } from '../src/engine/sky.js';
import { V } from '../src/lib/util.js';

defineSet('test', (stage) => {
  const root = new THREE.Group();
  const sky = makeSky(stage, { top: 0x10204c, mid: 0x5f7fc0, bot: 0x202a50, nebula: { c1: 0x2a4fb0, c2: 0xb0406a, c3: 0xffd9a0 }, nebK: 0.8, sun: { dir: [0.5, 0.25, -1], col: 0xffe6b8, int: 30, size: 0.03, halo: 0.5 } });
  root.add(sky.root);
  const gold = mat({ color: 0xd9a441, metalness: 1, roughness: 0.28, surf: 's.h = yunwen(uv*vec2(24.,12.))*.006*lod(20.); s.rough=mix(.22,.45,yunwen(uv*vec2(24.,12.)));' });
  const jade = mat({ color: 0x4fae8c, roughness: 0.25, sss: 0x2f8f6a, clearcoat: 0.6, clearcoatRoughness: 0.2, surf: 's.col*=.75+.5*fbm(p*3.);' });
  const red = mat({ color: 0xb8281c, roughness: 0.7, sheen: 1, sheenColor: new THREE.Color(0xff8060), sheenRoughness: 0.4, surf: 'vec3 l=lin(uv*vec2(40.,24.)); s.h=l.x*.012; s.col*=.6+.5*l.x;' });
  [gold, jade, red].forEach((m, i) => { const s = mesh(new THREE.SphereGeometry(1, 96, 64), m); s.position.set((i - 1) * 2.4, 1, 0); root.add(s); });
  const floor = mesh(new THREE.PlaneGeometry(80, 80), mat({ color: 0xe8e4da, roughness: 0.35, surf: 'float h=huiwen(wp.xz*.8); s.col=mix(s.col,vec3(.62,.5,.3),h*.6*lodw(4.)); s.rough=mix(.35,.2,h); s.emit+=mirror(wp,n,.25)*.9;' })); floor.rotation.x = -Math.PI / 2; root.add(floor); floor.name = 'floor';
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.03, 12, 160), fx({ fs: 'col=vec3(4.,2.2,.7)*(1.+sin(vUv.x*60.+uTime*6.)); a=1.;' })); ring.position.set(0, 2.2, -2.5); root.add(ring);
  return { root, sky, floor, set(o) { floor.visible = o.floor !== false; }, look: { key: { dir: [0.5, 0.45, -0.7], col: 0xffe2b0, int: 5 }, fill: { dir: [-0.5, 0.4, 0.8], col: 0x86a8ff, int: 0.7 }, hemi: { sky: 0x9bb8ff, gnd: 0x8a7050, int: 0.5 }, env: { id: 'studio', k: 0.8 }, fog: { col: 0x7a93c8, sun: [0.8, 0.55, 0.25], dens: 0.004, hk: 0.05, hy: 0 }, rim: { col: 0xffe0b0, int: 1.2 } } };
});
export default {
  shots: [
    { id: 'mat', dur: 4, run(t, u, c) { c.set('test'); c.orbit([0, 1, 0], 9, 0.2, 0.12, 32); c.shadow([0, 1, 0], 5); c.focus([0, 1, 1], 0.4); } },
    { id: 'sun', dur: 4, run(t, u, c) { c.set('test'); c.cam([-3, 1.2, 8], [1.2, 2, -4], 40); c.rays([500, 250, -1000], 0.6); c.post({ streak: 0.3 }); c.shadow([0, 1, 0], 5); } },
    { id: 'sea', dur: 4, run(t, u, c) { c.set('test', { floor: false }); c.cam([-6, 6, 22], [2, 1.5, -10], 45); c.vol('sea', { y: -6, h: 7, holes: [[0, 1, 0, 4]] }); c.shadow([0, 1, 0], 5); } },
    { id: 'mirror', dur: 4, run(t, u, c) { c.set('test'); c.cam([0, 1.6, 9], [0, 1.1, 0], 40); c.mirror(0, 1); c.shadow([0, 1, 0], 5); } },
    { id: 'puff', dur: 4, run(t, u, c) { c.set('test', { floor: false }); c.cam([0, 2.5, 12], [0, 0.6, 0], 40); c.vol('puff', { e0: [0, -0.4, 0, 3.4], e1: [2.6, -0.6, 0.4, 2.2], e2: [-2.8, -0.5, 0.2, 2.4] }); } },
  ],
};
