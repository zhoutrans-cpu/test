// 南天门（镜 3-2）：门洞里往外看。两根望不到顶的玉柱夹着画面，金箍棒横搁在莲座上当秋千；
// 身后一对对巨柱退进光里，尽头是层层白色宫阙。背景只有浅灰青与白，把最深的颜色留给两个人。
// 坐标：两人在 z=0 平面，地面 y=0，镜头在 +z；柱心 x=±4.6。
import * as THREE from 'three';
import { defineSet } from '../engine/registry.js';
import { mat, mesh } from '../engine/mat.js';
import { makeSky } from '../engine/sky.js';
import { Kit, Geo, box, M4, M4e, gateLeaf, stairs, plinth, rectPts } from './kit/arch.js';
import { baiyu, giantColumn, farPalaces, lightDisc } from './kit/baiyu.js';

export const LOOK = {
  // 逆光：天光从门洞外灌进来，门内的柱子与门扇落在淡青的荫里，人被一圈白光剪出来
  key: { dir: [-0.38, 0.62, -0.72], col: 0xfff2da, int: 5.6, shadow: 0.9 }, fill: { dir: [-0.5, 0.35, 0.8], col: 0xdceaf4, int: 0.9 },
  hemi: { sky: 0xb9d6e8, gnd: 0xf0e6d0, int: 0.62 }, env: { id: 'baiyu', k: 0.4 },
  fog: { col: 0x98cbe0, sun: [0.85, 0.74, 0.52], dens: 0.0042, hk: 0.0, hy: 0, max: 0.93, dir: [0, 0.2, -1] },
  rim: { col: 0xfff6e2, int: 2.2, dir: [-0.15, 0.5, -1], p: 2.6 }, bg: 0xc4d0d4,
  post: { exposure: 1.06, bloom: 0.4, bloomThr: 1.7, bloomWide: 0.75, sat: 1.28, con: 1.2, power: 1.1, vig: 0.2, ca: 0.15, grain: 0.02 },
};
export const ENV_BAIYU = { top: 0xd8e6ee, mid: 0xf2ece0, bot: 0xb7b0a0, soft: [{ dir: [-0.6, 0.7, 0.3], col: 0xfff4e0, int: 7, size: 0.4 }, { dir: [0.8, 0.3, 0.3], col: 0xcfe4f2, int: 3, size: 0.45 }, { dir: [0, 0.25, -1], col: 0xffffff, int: 5, size: 0.35 }] };

defineSet('nantianmen', (stage) => {
  const t0 = performance.now(), root = new THREE.Group(), M = baiyu(), k = new Kit(M), LEDGE = 0.92;
  if (!stage.envDefs.baiyu) stage.defEnv('baiyu', ENV_BAIYU);
  const sky = makeSky(stage, { top: 0x3f8fbc, mid: 0xfaf2dc, bot: 0xd8e2e2, midH: 0.07, gain: 1.05, stars: 0 }); root.add(sky.root);
  // 大圆光：在最深处的宫阙背后
  const disc = lightDisc({ pos: [0, 78, -520], r: 44, k: 4.2, ext: 4, halo: 0xf2e6c8 }); root.add(disc);

  // 门洞里的两根主柱，与向深处退去的一对对柱子（越远越稀，间距递增）
  for (const s of [1, -1]) { giantColumn(k, s * 4.6, 0, { R: 1.5, H: 46, ledge: LEDGE, fine: true }); [[-13, 5.9], [-24, 6.4], [-44, 8.0], [-74, 11.4]].forEach(([z, x]) => giantColumn(k, s * x, z, { R: 1.5, H: 46, ledge: LEDGE, fine: false })); }
  root.add(k.done('zhu'));

  // 两扇大开的门：乳白门板，白金门钉，一排排钉子把视线领进去
  const leaves = []; for (const s of [1, -1]) { const q = new Kit(M); gateLeaf(3.4, 22, 2)(q); const g = q.done('men'); g.position.set(s * 3.25, 0.05, -1.75); root.add(g); leaves.push([g, s]); }

  // 地面：一条玉石御道，两侧隐进云里
  const f = new Kit(M); f.put('jadeFloor', (() => { const g = new Geo(), v = (x, z) => g.v(x, 0, z, 0, 1, 0, x, z, 1, 1, 20, 20), a = v(-26, 3.2), b = v(26, 3.2), c = v(26, -100), d = v(-26, -100); g.q(a, b, c, d); return g; })());
  f.put('gold', box(32, 0.05, 0.1, 0.01), M4(0, 0.0, 3.1)); f.put('jade', box(32, 0.5, 0.5, 0.08, 4), M4(0, -0.27, 3.25));
  root.add(f.done('di'));

  // 层层天宫：中轴对称，越远越高，浮在云上
  const P = []; const add = (x, y, z, s, n, w = 1) => { P.push({ p: [x, y, z], s, n, w }); if (x) P.push({ p: [-x, y, z], s, n, w }); };
  add(0, 22, -330, 1.55, 5, 1.1); add(27, 14, -300, 0.95, 3); add(52, 6, -270, 1.0, 3); add(16, 8, -230, 0.5, 2); add(38, 2, -210, 0.62, 2); add(64, 24, -400, 1.5, 4); add(34, 40, -430, 1.1, 3);
  const far = farPalaces(P); root.add(far);

  root.updateMatrixWorld(true);
  const anchors = { seat: [-0.42, LEDGE + 0.05, 0], staffA: [-2.75, LEDGE + 0.045, 0], staffB: [2.75, LEDGE + 0.045, 0], staffLen: 5.5, taibai: [0.62, 0, 0.12], floor: 0, hatRest: [-0.42, LEDGE + 1.0, 0.04], columnL: [-4.6, 0, 0], columnR: [4.6, 0, 0], glow: [0, 60, -470] };
  const cams = { '3-2': { p: [0, 1.12, 8.4], l: [0, 1.36, 0], fov: 23.5 } };
  console.log(`# 构建 nantianmen ${(performance.now() - t0).toFixed(0)} ms`);
  let S;
  return {
    root, look: LOOK, anchors, cams, sky,
    reset() { S = { open: 1, cloud: 1, glow: 1 }; },
    set(o = {}, c) { Object.assign(S, o); for (const [g, s] of leaves) g.rotation.y = s > 0 ? Math.PI / 2 - 0.0 + 0.16 * 1 + (1 - S.open) * 1.41 : Math.PI / 2 - 0.16 - (1 - S.open) * 1.41; disc.material.uniforms.uK.value = S.glow;
      if (c && S.cloud > 0) { // 云海在脚下流：先远后近两层
        c.vol('sea', { y: -16, h: 30, size: 30, cover: 0.7, softness: 1.4, flow: [2, 0, 0.4], far: 1100, lit: 0xfff6e4, ambT: 0xd6e6f0, ambB: 0x93abbc, amb: 0.8, holes: [[0, 12, 0, 26, 0, 14, -118]] });
        c.vol('sea', { y: -0.62, h: 0.95, size: 2.4, softness: 1.25, dens: 1.3 * S.cloud, billow: 0.95, cover: 0.7, flow: [0.5, 0, 0.12], far: 120, lit: 0xfff8ea, ambT: 0xeaf4fa, ambB: 0xa8c8da, amb: 1.15, holes: [[-0.1, 1.0, 0.2, 1.25], [0, 0.9, 8.4, 1.6]] });
      } },
  };
});
