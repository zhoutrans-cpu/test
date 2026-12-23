// 花果山：宇宙最边上一座悬浮的小青山，全片的“家”。
// 坐标：原点 = 山顶平台中心，y=0 地面；小太阳在 [16,44,-58]；碎石壳在 [-2.4,0,.6]；瀑布从左后方的峰腰出来，一直落到山底以下，碎成亮珠。
// 全貌请从左侧看（相机在 -x 一侧，看向 +x）：小太阳在画左上，山在画右下，瀑布正对镜头。
import * as THREE from 'three';
import { defineSet, defineFx } from '../engine/registry.js';
import { makeSky, SKIES } from '../engine/sky.js';
import { U } from '../engine/globals.js';
import { V, clamp, lerp, smooth, rng, noise3, TAU } from '../lib/util.js';
import { mesh } from '../engine/mat.js';
import * as N from './kit/nature.js';
import { luanG, luanGeoG, fengGeo, qlMat } from './kit/qinglv.js';
import { geoOf, merge, M4, bakeCurv, bakeAO } from './kit/nature/core.js';
import { lamps } from './kit/lamp.js';
import { HG, weather, weatherAll } from './kit/hg_state.js';
import { grove, groveG } from './kit/hg_tree.js';
import { littleSun, airBubble, twig, beads, iceFall, stoneEgg, starRain, dust, glint, bamboo, dustRing, silverTwig, miniIsle } from './kit/hg_parts.js';

export const SUN = V(16, 44, -58);
const FP = V(-16, 1.4, -11.5), FD = V(-0.62, 0, 0.78).normalize(), FY = Math.atan2(FD.x, FD.z); // 瀑布口、冲出的方向
const ROCK = { jin: 0xd9a443, zhe: 0x7d4c36, gold: 0.75 }; // 这个金色只有花果山用：借它让材质缓存与别的布景分开

// ———————————————————————————————————— 捏A：转肩后的主观。小太阳落在画面正中略偏上，两根手指从左右夹住它
/** gap 两根手指之间那一点（世界坐标），target 要捏的那盏灯。返回机位 { p, l, fov }：目标正好落在 gap 里、画面正中略偏上。
 *  第一幕、第四幕、尾声三次都从这里取，构图与焦段才会重合。近裁剪面请设 .19（把自己的脸裁掉） */
export function nieA(gap, target) {
  const e = V(...(gap.isVector3 ? gap.toArray() : gap)), T = V(...(target.isVector3 ? target.toArray() : target)), d = T.clone().sub(e).normalize(), r = V().crossVectors(d, V(0, 1, 0)).normalize(), u = V().crossVectors(r, d);
  return { p: e.clone().addScaledVector(d, -0.30).toArray(), l: e.clone().addScaledVector(d, 40).addScaledVector(u, -1.2).toArray(), fov: 16 };
}

const LOOKS = {
  day: { key: { dir: SUN.toArray(), col: 0xffcb98, int: 6.4 }, fill: { dir: [-0.7, 0.25, 0.6], col: 0x7fb4d0, int: 0.85 }, hemi: { sky: 0x78b0b8, gnd: 0x4a3656, int: 1.15 }, env: { id: 'studio', k: 0.22 }, fog: { col: 0x0c2026, sun: [0.55, 0.2, 0.07], dens: 0.0022, hk: 0, hy: 0, max: 0.8 }, rim: { col: 0xffb27e, int: 0.85, dir: [0.25, 0.5, -1], p: 3 }, bg: 0x000000, post: { exposure: 1.22, bloom: 0.5, sat: 1.12, con: 1.05, vig: 0.26 } },
  dusk: { key: { dir: SUN.toArray(), col: 0xff9a66, int: 3.4 }, fill: { dir: [-0.7, 0.25, 0.6], col: 0x5a78b8, int: 0.4 }, hemi: { sky: 0x4a6a90, gnd: 0x2c2440, int: 0.5 }, env: { id: 'studio', k: 0.14 }, fog: { col: 0x0a1420, sun: [0.42, 0.13, 0.05], dens: 0.0022, hk: 0, hy: 0, max: 0.8 }, rim: { col: 0xff9868, int: 0.8, dir: [0.25, 0.5, -1], p: 3 }, bg: 0x000000, post: { exposure: 1.04, bloom: 0.55 } },
  night: { key: { dir: [0.35, 0.7, -0.6], col: 0x8fb0e0, int: 0.16 }, fill: { dir: [-0.7, 0.2, 0.5], col: 0x6f8fd0, int: 0.05 }, hemi: { sky: 0x5f7fb0, gnd: 0x1c2030, int: 0.055 }, env: { id: 'studio', k: 0.012 }, fog: { col: 0x02040a, sun: [0, 0, 0], dens: 0.006, hk: 0, hy: 0, max: 0.9 }, rim: { col: 0x9fc0f0, int: 0.16, dir: [0.2, 0.6, -1], p: 2.6 }, bg: 0x000000, post: { exposure: 1.1, bloom: 0.4, sat: 1.0, lift: [0.002, 0.003, 0.006], grain: 0.034, vig: 0.3 } },
  stars: { key: { dir: [0.2, 0.7, -0.65], col: 0xa8c4f4, int: 0.75 }, fill: { dir: [-0.7, 0.3, 0.5], col: 0x7f9ad8, int: 0.16 }, hemi: { sky: 0x6f8fd0, gnd: 0x2a2840, int: 0.22 }, env: { id: 'studio', k: 0.05 }, fog: { col: 0x060a18, sun: [0.03, 0.03, 0.05], dens: 0.003, hk: 0, hy: 0, max: 0.8 }, rim: { col: 0xa8c4ff, int: 0.5, dir: [0.2, 0.6, -1], p: 2.8 }, bg: 0x000000, post: { exposure: 1.08, bloom: 0.55 } },
};
LOOKS.frost = { ...LOOKS.night, hemi: { sky: 0x6f94c4, gnd: 0x1c2434, int: 0.075 }, key: { dir: [-0.3, 0.75, -0.55], col: 0x9cc0f0, int: 0.2 }, rim: { col: 0xa8d0ff, int: 0.2, dir: [0.2, 0.6, -1], p: 2.6 } };
/** 五行山的灯：全黑里唯一的橘红，从指缝里漏下来 */
LOOKS.lamp = { key: { dir: SUN.toArray(), col: 0xffb078, int: 4.2 }, fill: { dir: [-0.7, 0.25, 0.6], col: 0x5a80b8, int: 0.22 }, hemi: { sky: 0x4a6f98, gnd: 0x241c34, int: 0.26 }, env: { id: 'studio', k: 0.07 }, fog: { col: 0x050b14, sun: [0.32, 0.1, 0.035], dens: 0.0022, hk: 0, hy: 0, max: 0.8 }, rim: { col: 0xff9a66, int: 0.6, dir: [0.25, 0.5, -1], p: 3 }, bg: 0x000000, post: { exposure: 1.06, bloom: 0.6, sat: 1.1, con: 1.07 } };

defineSet('huaguo', function* (stage) {
  const E0 = {}, t0 = performance.now(), root = new THREE.Group(), NEARS = [], FARS = [], add = (o, w = true, lod = 0) => { const x = o.root || o; if (w) weatherAll(x); root.add(x); if (lod) (lod > 0 ? NEARS : FARS).push(x); return o; }, R = rng(77);

  yield;
  // —— 天
  const air = add(airBubble(), false), sun = add(littleSun(), false), tw = add(twig(SUN), false); let stars = null;

  yield;
  // —— 山顶平台：略有起伏，朝太阳的那边高起一道石埂
  const lift = (x, z) => 0.55 * smooth((Math.hypot(x - 6.5, z + 6) < 9 ? 1 - Math.hypot(x - 6.5, z + 6) / 9 : 0)) + 0.5 * Math.max(0, 1 - Math.hypot(x + 7, z + 5) / 4.5) - 0.28 * Math.max(0, 1 - Math.hypot(x, z) / 5) + 0.1;
  const top = N.cliff({ r: [11, 10], drop: 45, seed: 6, relief: 0.32, cut: 0.34, buttress: 10, detail: 0.8, lift, look: { ...ROCK, moss: 1 }, scale: 0.42 }), H = top.height; weather(cloneInto(top.root), 1); add(top, false);
  const h0 = H(0, 0), height = (x, z) => H(x, z) - h0; top.root.position.y = -h0;

  yield;
  // —— 群峰。山顶平台是主山的肩；背后几座尖峰一层层退进雾里，前面的小峰低下去，把平台的直壁全挡住
  const QL = { gold: 0.55 }, geoAt = (o, x, y, z, ry = 0) => { o.root.position.set(x, y, z); o.root.rotation.y = ry; o.root.updateMatrixWorld(true); return o; };
  const pk = function* (p, H, R, seed, o = {}, tall = 0) { return geoAt(add(yield* luanG({ H, R, seed, ...o, look: { ...QL, scale: 0.17, ...o.look } }), true, tall ? 0 : -1), p[0], -46, p[1], seed); };
  yield;
  const body = yield* pk([1.5, -1.5], 82, 25, 31, { n: 17, wide: 1.18, low: 0.2, cut: 46, hmax: 37, detail: 1.25, sharp: 0.9, tone: 0.42 });
  yield;
  const peaks = []; for (const f of [ // 一座一座来，每座之间歇一下
    () => pk([-31, -40], 76, 15, 5, { n: 11, tone: 0.55, detail: 1.15, low: 0.3 }, 1), () => pk([24, -41], 60, 13, 3, { n: 9, tone: 0.35, low: 0.3 }, 1), () => pk([-15.5, -17.5], 58, 9.5, 8, { n: 6, tone: 0.45, wide: 1.1, face: 3.6 }, 1), () => pk([42, -22], 47, 11, 14, { n: 7, tone: 0.6 }), () => pk([-3, -56], 55, 12, 17, { n: 8, tone: 0.7 }, 1),
    () => pk([-22, 10], 33, 8.5, 12, { n: 8, tone: 0.3, low: 0.3 }), () => pk([13, 22], 30, 8, 26, { n: 8, tone: 0.5, low: 0.3 }), () => pk([33, 4], 35, 8.5, 41, { n: 7, tone: 0.4 }), () => pk([-8, 24], 20, 6.5, 21, { n: 6, tone: 0.6 }), () => pk([-42, -18], 40, 9.5, 23, { n: 7, tone: 0.45 }),
  ]) { peaks.push(yield* f()); }
  yield;
  // 平台四周的肩峰：参差地高出地面一点，从外面看，家就窝在一圈石笋中间，不再是一张平桌子
  const ring = add({ root: mesh(merge([[0.15, 13.2, 5.6, 4.4], [0.62, 14.2, 1.6, 5.0], [1.02, 13.0, -0.6, 4.2], [1.42, 14.6, 0.9, 4.6], [1.86, 13.4, -1.2, 4.0], [2.25, 14.2, 1.4, 4.4], [2.72, 13.2, 0.2, 3.8], [-0.35, 14.4, 8.5, 5.0], [-0.8, 14.6, 5.2, 4.6], [-1.3, 13.6, 2.6, 4.0], [-1.85, 14.2, 3.6, 4.2], [0.36, 17.5, -3.0, 5.4], [1.24, 17.4, -4.5, 5.6], [2.05, 17.6, -3.6, 5.4], [2.95, 16.6, -5, 5]].map(([a, d, y, R], i) => { const H = 19 + (i * 7) % 6; return { geo: fengGeo({ H, R, seed: 300 + i * 13, cols: 26, rows: 24, facets: 6, tone: (i * 0.37) % 1, k: [0.3, 1], sharp: 0.95 }), m: M4([Math.cos(a) * d, y - H, Math.sin(a) * d]) }; })), qlMat({ ...QL, scale: 0.3 })) }, true, 0); ring.geo = ring.root.geometry; bakeCurv(ring.geo, 1.7, 2); bakeAO(ring.geo, { res: 40, k: 0.9 }); ring.root.updateMatrixWorld(true);
  yield;
  // 山脚：一片起伏的坡地，底下垂着石根
  yield;
  const base = add(N.island({ r: [47, 37], depth: 30, seed: 4, relief: 2.2, cut: 0.42, spikes: 0, look: { ...ROCK, moss: 1 }, scale: 0.3, detail: 0.8 }), true, -1); base.root.position.set(-1, -44, -12); base.root.material = weather(cloneMat(qlMat({ ...QL, scale: 0.24 })));
  yield;
  const roots = add(yield* luanG({ H: 54, R: 30, seed: 51, n: 16, wide: 1.32, inv: true, low: 0.2, sharp: 1.0, foot: 0.15, look: { gold: 0.2, scale: 0.17, moss: 0 } }), true, -1); roots.root.position.set(-2, -50, -12);
  yield;
  // 更远处还飘着几座小山，淡进天色里：山外有山
  const isles = []; for (const [x, y, z, H, R, sd] of [[-92, -18, -120, 30, 9, 61], [78, -6, -150, 40, 11, 63], [-150, 6, -230, 56, 15, 67], [128, -30, -90, 26, 9, 69]]) { const g = merge([{ geo: yield* luanGeoG({ H, R, seed: sd, n: 7, detail: 0.7, ao: 26, foot: 0.12 }) }, { geo: yield* luanGeoG({ H: H * 0.75, R: R * 1.15, seed: sd + 1, n: 5, detail: 0.6, ao: 26, foot: 0.05, inv: true }) }]), o = mesh(g, qlMat({ ...QL, scale: 0.31 }), { cast: false, receive: false }); o.position.set(x, y, z); add(o, false, 0); isles.push(o); yield; }

  yield;
  // —— 石头：完整的石卵 / 裂开后的碎石壳
  const EP = V(-2.4, height(-2.4, 0.6) - 0.1, 0.6), egg = add(stoneEgg({ back: [-0.9, 0.1], detail: 21 }), false); egg.root.position.copy(EP);
  // 剩下那半边石壳立了许多年：口沿上长出一丛丛短草和蕨，再老一些就垂下藤来。只在石片早已落定（burst 很大）时出现，跟着石壳走
  const lipG = new THREE.Group(), lipOld = new THREE.Group(); { const rl = rng(41), up = egg.lip.filter((q) => q.p.y > 0.42), pick = (n, f = () => true) => { const o = []; for (let i = 0; i < n * 12 && o.length < n; i++) { const q = up[Math.floor(rl() * up.length)]; if (f(q)) o.push(q); } return o; }, on = (q, d) => ({ p: q.p.clone().addScaledVector(q.t, d).addScaledVector(q.n, (rl() - 0.6) * 0.12), n: V(0, 1, 0).lerp(q.t, 0.45).normalize(), k: rl() });
    lipG.add(N.grass({ points: pick(70).map((q) => on(q, -0.02)), h: [0.05, 0.17], blades: 7, seg: 3, wide: 0.10, seed: 6, color: { a: 0x0b2f28, b: 0x2a6a48, c: 0x86a052, sss: 0x2a5a24 } }).root); lipG.add(N.ferns({ points: pick(6, (q) => q.p.y > 0.7).map((q) => on(q, -0.03)), size: [0.10, 0.2], seed: 4, color: { a: 0x12331d, b: 0x35784a, c: 0x86b04c } }).root);
    lipOld.add(N.vines({ from: pick(15, (q) => q.p.y > 0.8).map((q) => q.p.clone().addScaledVector(q.n, (rl() < 0.5 ? -1 : 1) * 0.05)), len: [0.22, 0.85], leaf: 0.075, dens: 1.7, sway: 0.02, seed: 12, curve: 0.2, stem: 0.17, color: { a: 0x123824, b: 0x2f7048, c: 0x86a448 } }).root); for (const q of [lipG, lipOld]) { weatherAll(q); egg.root.add(q); } }
  const onH = (o) => N.scatter({ height, area: { c: [0, 0], r: 10.2 }, slope: [0, 0.35], ...o }), clear = [[-2.4, 0.6, 1.5]];
  add(N.pebbles({ points: onH({ n: 90, seed: 5, avoid: [[1.2, 1, 2]] }), size: [0.05, 0.2], look: { ...ROCK, scale: 1.4 }, cast: false }), true, 1);
  yield;
  for (const [x, z, s, q] of [[-8.2, -3.2, 1.1, 4], [6.8, 5.2, 0.9, 7], [8.6, -2.4, 1.2, 2], [-6.4, 5.6, 0.7, 9], [3.6, -8.2, 0.8, 11]]) { const o = add(N.rock({ size: s, seed: q, detail: 12, look: { ...ROCK, moss: 1 } })); o.root.position.set(x, height(x, z) - 0.15, z); }

  yield;
  // —— 草、灌木、蕨、垂藤
  const G = { a: 0x0b2f28, b: 0x1f6a4c, c: 0x6fa050, sss: 0x1f4a24 };
  add(N.grass({ points: onH({ n: 2300, clump: 0.62, clumpSize: 1.9, seed: 2, avoid: [[-2.4, 0.6, 1.1], [0.6, 1, 0.9]] }), h: [0.1, 0.34], blades: 4, seg: 2, color: G }), true, 1);
  yield;
  add(N.ferns({ points: onH({ n: 26, seed: 3, clump: 0.6, clumpSize: 2.4, avoid: [[0, 0.5, 3.6]] }), size: [0.3, 0.6], color: { a: 0x12331d, b: 0x35784a, c: 0x86b04c } }), true, 1);
  add(N.shrubs({ points: onH({ n: 12, seed: 9, avoid: [[0, 1, 4.6]] }), size: [0.3, 0.65], color: { a: 0x0f2c1b, b: 0x2c6c4a, c: 0x7f9c42 } }), true, 1);
  const rimV = []; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU + R() * 0.1, d = top.edge(a) * 0.99; rimV.push([Math.cos(a) * d, height(Math.cos(a) * d * 0.96, Math.sin(a) * d * 0.96) - 0.3, Math.sin(a) * d]); }
  for (let i = 0; i < 44; i++) { const a = i / 44 * TAU + R() * 0.1, d = base.edge(a) * 0.985; rimV.push([-1 + Math.cos(a) * d, -44 + base.height(Math.cos(a) * d * 0.95, Math.sin(a) * d * 0.95) - 0.5, -12 + Math.sin(a) * d]); }
  yield;
  add(N.vines({ from: rimV, len: [1.5, 9], leaf: 0.42, dens: 0.8, sway: 0.08, seed: 5, color: { a: 0x123824, b: 0x2f7048, c: 0x86a448 } }), true, -1);

  yield;
  // —— 远看的小松：山脚、台地、峰顶石台
  const pine = []; { const f = N.farTreeGeo(1, { lite: true }), TL = [], S = N.onTop(base, { n: 110, seed: 3, clump: 0.5, clumpSize: 9 }).map((q) => ({ ...q, p: q.p.clone().add(base.root.position) }));
    [body, ring, ...peaks].forEach((o, i) => (i >= 2 && i <= 4 || i === 6 ? TL : S).push(...N.scatterOn(o.geo, i ? 170 : 420, { seed: i + 3, up: [0.36, 1], y: [4, 200], m: o.root.matrixWorld }))); isles.forEach((o, i) => { o.updateMatrixWorld(true); S.push(...N.scatterOn(o.geometry, 40, { seed: i + 90, up: [0.4, 1], y: [2, 200], m: o.matrixWorld })); }); const Q = N.strew(f, N.farTreeMat(), S, { scale: [0.8, 3.0], sink: 0.05, tilt: 0.3 }); pine.push(Q, N.strew(f, N.farTreeMat(), TL, { scale: [0.9, 2.6], sink: 0.05, tilt: 0.3 })); }
  yield;
  pine[0].material = weather(cloneMat(N.farTreeMat())); root.add(pine[0]); FARS.push(pine[0]); pine[1].material = pine[0].material; pine[1].castShadow = false; root.add(pine[1]); // 站在山顶也看得见的那几座峰，松树一直在

  yield;
  // —— 桃林：山顶几棵近的，山腰粉云，山脚散着。born 是哪一年长出来
  const on = (x, z) => V(x, height(x, z) - 0.05, z), near = [{ p: on(6.4, -4.6), H: 4.6, S: 3.6, seed: 5, lean: [-0.32, 0.12] }, { p: on(-7.4, -4.4), H: 4.0, S: 3.2, seed: 8, lean: [0.3, 0.1] }, { p: on(7.6, 3.6), H: 3.6, S: 2.9, seed: 12, lean: [-0.3, 0] }, { p: on(-6.6, 6.0), H: 3.4, S: 2.8, seed: 15, lean: [0.2, -0.1], born: 0.45 }, { p: on(1.4, -8.4), H: 3.2, S: 2.6, seed: 19, born: 0.5 }, { p: on(-3.6, -7.6), H: 3.0, S: 2.5, seed: 23, born: 0.62 }, { p: on(3.8, -6.4), H: 2.6, S: 2.2, seed: 27, born: 0.72 }];
  const mid = [], put = (p, H, born = 0) => { if (mid.every((o) => o.p.distanceTo(p) > 4.6)) mid.push({ p, H: H * 1.25, S: H * 1.15, seed: mid.length * 3 + 40, det: 0.5, born }); };
  { const rq = rng(9), L = []; for (const [o, n, lo, hi] of [[body, 120, 12, 42], [ring, 30, 5, 22], [peaks[5], 24, 4, 24], [peaks[6], 24, 4, 24], [peaks[8], 12, 3, 14], [peaks[7], 16, 6, 26], [peaks[2], 14, 8, 40]]) L.push(...N.scatterOn(o.geo, n, { seed: n + lo, up: [0.40, 1], y: [lo, hi], m: o.root.matrixWorld }).filter((q) => q.p.z > -12).slice(0, Math.ceil(n / 3))); for (const q of L) put(q.p.add(V(0, -0.2, 0)), 4.2 + rq() * 2.2, rq() < 0.3 ? 0.45 + rq() * 0.2 : 0); }
  base.at = (x, z) => V(-1 + x, -44 + base.height(x, z), -12 + z); for (const [x, z, h, b] of [[-26, 22, 6.6, 0], [-16, 30, 6, 0], [-4, 33, 6.4, 0], [9, 31, 5.4, 0.45], [20, 29, 6, 0], [31, 20, 6, 0], [38, 6, 5.4, 0.5], [-37, 12, 5, 0.55], [-11, 26, 5, 0.6], [4, 27, 6, 0]]) put(base.at(x, z), h, b);
  const gN = add(yield* groveG(near, { fs: 0.17, dens: 0.55 }), false), gM = add(yield* groveG(mid, { fs: 0.125, dens: 0.62 }), false, -1);

  yield;
  // —— 瀑布：峰腰出水，在山脚石沿上撞一下，再往太空里落
  const FH = 74, ST = [[0.15, 0.6], [0.575, 4.6]], fg = new THREE.Group(); fg.position.copy(FP); fg.rotation.y = FY; root.add(fg);
  yield;
  const wf = N.waterfall({ w: 4.2, h: FH, out: 4.4, bow: 0.1, freq: 1.25, dens: 0.62, layers: 3, steps: ST, seed: 3, spread: 1.7, amb: 0.5, mist: 0 }); fg.add(wf.root);
  const wm = wf.sheet.material; wm.fragmentShader = wm.fragmentShader.replace('a = clamp(a, 0., 1.) ;', 'a *= 1. - smoothstep(.55, 1., vUv.y + (cl - .5) * .5 + (st - .5) * .3); a *= smoothstep(uGate - .05, uGate, 1. - vUv.y + (cl - .5) * .06); a = clamp(a, 0., 1.);').replace('uniform float uDn', 'uniform float uGate; uniform float uDn'); wm.uniforms.uGate = { value: 0 };
  const lipR = N.rock({ size: 1.5, seed: 21, n: 3, look: { ...ROCK, moss: 1, wet: 0.5 } }); lipR.root.position.set(-2.6, -0.5, -0.4); fg.add(weatherAll(lipR.root)); const lipL = N.rock({ size: 1.3, seed: 25, n: 3, look: { ...ROCK, moss: 1, wet: 0.5 } }); lipL.root.position.set(2.6, -0.4, -0.5); fg.add(weatherAll(lipL.root));
  yield;
  const ice = iceFall({ w: 5, h: 64, out: 3.6, steps: ST, spread: 1.5 }); fg.add(ice.root);
  const mk = (at, size, k, col = 0xdfeaf0) => { const q = N.mistPuffs({ at, size, flat: 0.5, k, col, amb: 0.35, ambCol: 0x8fb4c8 }); q.k0 = k; return q; };
  const mistF = mk([[0, -1.5, 3.4, 0.42], [0.4, -9, 5, 0.6], [0, -42, 7, 1.3], [1, -45, 10, 1.1]], 7, 0.3); fg.add(mistF.root); // 出水口的水雾，从山顶也看得见
  const mistW = add(mk([[-27, 3, -31, 0.9], [13, 0, -33, 1.0], [35, -2, -27, 0.9], [-2, -3, -42, 1.2], [-34, -14, -20, 1.5], [30, -16, -8, 1.3], [-20, -17, 12, 1.2], [15, -18, 17, 1.2], [-1, -24, 25, 1.4], [-38, -34, 6, 1.9], [46, -34, -6, 1.8], [24, -36, 26, 1.7], [-12, -38, 34, 1.9], [-50, -26, -14, 1.6], [6, -8, 13, 0.8]], 15, 0.42), false); // 峰腰的云：近处几团在山顶也看得见，把后面的尖峰一层层推远
  const e0 = V(0, -FH * 0.66, 10.6), fw = (v) => v.applyAxisAngle(V(0, 1, 0), FY).add(FP), bd = add(beads([fw(e0.clone()), fw(V(0, -58, 11.6)), fw(V(-0.6, -67, 13.2)), fw(V(-3, -75, 16.5)), fw(V(-8, -80, 22)), fw(V(-16, -81.5, 28)), fw(V(-27, -78, 33)), fw(V(-40, -70, 36))], { n: 1500 }), false);

  yield;
  // —— 石桥：一道长拱，横在左边两座小峰之间，桥下是云
  const bridge = (a, b, rise, w) => { const P = [], X = [], B = [], n = 26, D = b.clone().sub(a), side = V(-D.z, 0, D.x).normalize(); for (let i = 0; i <= n; i++) { const u = i / n, arc = 4 * u * (1 - u), c = a.clone().addScaledVector(D, u), up = c.y + rise * arc, dn = c.y - 2.4 + (rise + 1.7) * Math.pow(arc, 0.6), ww = w * (1.25 - 0.35 * arc); for (const [s, y] of [[-1, up + 0.5], [-0.82, up + 0.5], [-0.8, up], [0.8, up], [0.82, up + 0.5], [1, up + 0.5], [0.9, dn], [-0.9, dn]]) { const j = 0.18 * (N.hash(i * 7.1 + s * 3) - 0.5); P.push(c.x + side.x * s * ww, y + j, c.z + side.z * s * ww); B.push(1, 0.5, 0.05, 0.4); } } for (let i = 0; i < n; i++) for (let k = 0; k < 8; k++) { const p = i * 8 + k, q = i * 8 + (k + 1) % 8; X.push(p, p + 8, q, q, p + 8, q + 8); } return geoOf(P, X, { bake: B }).toNonIndexed(); };
  { const A = V(-39.5, -18.5, -15), B = V(-23.5, -20.5, 7.5), g = bridge(A, B, 4.6, 1.5); g.computeVertexNormals(); add(mesh(g, qlMat({ gold: 0.3, scale: 0.7, moss: 0.6, zhe: 0x7d776a })), true, -1); E0.bridge = [A, B]; }

  yield;
  // —— 山边飘着的小石头：悬浮感
  { const P = []; for (let i = 0; i < 46; i++) { const a = R() * TAU, d = 24 + R() * 16; P.push({ p: V(4 + Math.cos(a) * d, -48 - R() * 34, -2 + Math.sin(a) * d * 0.85), n: V(0, 1, 0), k: R() }); } add(N.strew(N.rockGeo({ seed: 6, detail: 4, flat: 1.1 }), N.rockMat({ ...ROCK, scale: 1.1, inst: true }), P, { scale: [0.25, 1.5], tilt: 2, seed: 8 }), true, -1); }

  yield;
  // —— 花瓣、雪、落叶、流星、微尘
  const pt = add(N.petals({ n: 240, box: [22, 9, 20], size: 0.075, fall: 0.35, drift: [0.45, 0.15] }), false), rain = add(starRain(), false), mote = add(dust(), false), wish = add(glint(), false);

  yield;
  // —— 更远的黑里：当年乱吐的桃核
  const SD = [], ra = rng(5); for (let i = 0; i < 26; i++) { const a = -Math.PI / 2 + (ra() - 0.5) * 2.6, d = 190 + ra() ** 1.4 * 620; SD.push({ p: [Math.cos(a) * d, lerp(-50, 190, ra()) * d / 420, Math.sin(a) * d], s: 1.1 + ra() * 1.0, tint: ['bai', 'qing', 'fen'][i % 3], len: 26 + ra() * 14, w: 5 + ra() * 3 }); }
  const L = lamps({ items: SD, twig: false, cone: true, detail: 0 }); add(L, false); const order = SD.map((_, i) => i).sort((a, b) => N.hash(a * 3.7) - N.hash(b * 3.7)), rank = []; order.forEach((x, i) => (rank[x] = i / SD.length));

  yield;
  // —— 点位
  const seat = EP.clone().add(egg.seat), foot = (x, z) => V(x, height(x, z), z), rider = V(0.4, height(0.35, 0.4) + 1.72, 0.2), n1 = nieA(rider, SUN), n2 = nieA(V(seat.x + 0.2, seat.y + 0.66, seat.z - 0.25), SUN);
  const anchors = { sun: SUN, center: foot(0, 0), stone: EP, seat, fall: FP, fallDir: FD, fallBase: FP.clone().add(V(0, -42, 0)).addScaledVector(FD, 5), pool: foot(-8.6, -6.2), duo: foot(0.35, 0.4), rider, tower: foot(1.6, -1.6), group: foot(-0.6, 1.4), hand: V(16, 14, -58), behind: V(16, -6, -40), wish: V(10.2, 46.5, -58), islandC: V(2, -34, -2), trees: near.map((o) => o.p), crowd: [[-4.2, 3.2], [-5.2, 0.4], [2.8, 2.6], [4.6, 0.6], [-0.4, 4.4], [3.4, -3.4], [-4.6, -2.8], [5.4, -1.8]].map((q) => foot(...q)) };
  const cams = {
    '捏A': n1, '捏A坐': n2,
    '全貌': { p: [-134, -2, 60], l: [7, -13, -27], fov: 52 },
    '0-3': { a: { p: [-104, 16, 58], l: [-10, 6, -14], fov: 40 }, b: { p: [-4.9, height(-4.9, 5.6) + 0.5, 5.6], l: [0.9, 4.9, -8], fov: 46 } },
    '1-2': { p: [0.75, height(0.75, 5.9) + 1.0, 5.9], l: [-3.4, 1.85, -9], fov: 36 },
    '1-3': { p: [-2.2, height(-2.2, 4.9) + 0.55, 4.9], l: [0.75, 3.95, -1.4], fov: 54 },
    '8-1': { p: [-1.05, height(-1.05, 3.7) + 0.95, 3.7], l: [0.9, 3.3, -9], fov: 44 },
  };
  let st;
  const S0 = { mode: 'day', sun: null, sunAt: null, sunR: 1.6, sweep: 0, frost: 0, thaw: 0, lamp: 0, years: 0.45, season: null, stars: 0, seeds: 0, seedAt: null, laugh: 0, crack: 0, burst: 99, heart: 0, pop: -1, eggUp: 0, rain: 0, rainT: 0, petals: 1, petalNear: 0, dust: 1, mist: 1, air: 1, key: true, orb: true, twig: 1, moteAt: null, wish: 0, wishAt: null, cast: true, bloom: 1, grove: true }; // cast false：近景里山石树木不投影子（照不进画面，省一成多的面）；bloom 0..1：近处桃树少画几朵、每朵放大（虚在背景里看不出）；grove false：整片桃树不画（背后挂了夜幕、树反正出不来的特写用，省二三十万三角）
  const E = {
    root, height, anchors, egg, bridge: E0.bridge, cams, sky: air, SUN, nieA,
    look: LOOKS.day, LOOKS,
    /** 从外面看全貌时的主光方向（作弊：比真太阳更靠左、更靠前，受光面才朝着镜头） */
    FAR_KEY: [-0.42, 0.72, -0.55],
    reset() { st = { ...S0 }; HG.uHgF.value.set(0, 0, 0, 0); HG.uHgL.value.set(0.95, 0.2, 0, 0.45); },
    set(o = {}, c) {
      Object.assign(st, o); const m = st.mode, t = c?.t ?? 0; if (m !== 'day') c?.look(LOOKS[m] || LOOKS.day);
      const at = st.sunAt ? V(...(st.sunAt.isVector3 ? st.sunAt.toArray() : st.sunAt)) : SUN.clone(), frost = m === 'frost' && !('frost' in o) ? 1 : st.frost, lampK = m === 'lamp' && !('lamp' in o) ? 1 : st.lamp, sk = st.sun ?? ({ day: 1, dusk: 0.8, night: 0, frost: 0, lamp: 0, stars: 0.75 }[m] ?? 1), k = Math.max(sk, lampK);
      E.sunPos = at; E.k = k;
      // 太阳、昼的气泡、银丝枝
      sun.set({ p: at, r: st.sunR, k: st.orb ? k : 0, laugh: st.laugh, t }); air.u.uSp.value.copy(at); air.u.uAir.value = k * st.air * (m === 'day' ? 1.55 : m === 'lamp' ? 0.62 : m === 'stars' ? 0.16 : 1); air.u.uAirW.value = m === 'day' ? 1.6 : 1; air.u.uAirS.value = 1; air.u.uAirT.value.setRGB(...(m === 'day' ? [0.036, 0.18, 0.225] : [0.018, 0.088, 0.125])); air.root.visible = air.u.uAir.value > 0.001; tw.root.visible = st.twig > 0; tw.u.uTk.value = st.twig * (0.35 + 0.65 * sk); 
      if (c && st.key && k > 0.001 && m !== 'night' && m !== 'frost') { const d = at.clone(); d.y = Math.max(d.y, 4); const q = (m === 'stars' ? LOOKS.stars : LOOKS[m]).key.int; c.key({ dir: d, int: m === 'stars' ? q : q * k }); }
      // 天时
      const y = st.years; let bl = 0.95, lf = 0.22, au = 0, sn = 0;
      if (st.season !== null) { const s = ((st.season % 4) + 4) % 4, w = (a) => { const d = Math.min(Math.abs(s - a), 4 - Math.abs(s - a)); return smooth(clamp(1.25 - d * 1.25)); }; bl = w(0.15) * 1.0; lf = clamp(w(1.1) + w(1.9) + 0.25 * w(0)); au = smooth((s - 1.5) / 0.6) * (s < 3.2 ? 1 : 0); sn = w(3); lf *= 1 - sn; }
      const th = st.thaw, fr = th > 0 ? 1 : frost; if (fr > 0) { bl = th > 0 ? 0.1 : bl; lf = th > 0 ? 0.62 : lf; }
      HG.uHgF.value.set(fr, th > 0 ? th * 118 : 0, sn, 0); HG.uHgL.value.set(bl, lf, au, y); HG.uHgC.value.copy(st.thawFrom ? V(...st.thawFrom) : V(5, 5, -9));
       pt.root.visible = st.petals > 0 && fr < 0.5 && bl > 0.3; pt.root.position.set(0, -0.3, -1); pt.near(st.petalNear);
      // 瀑布：冻住时没有水；化冻时冰先从上往下崩，水跟着落下来
      const br = th > 0 ? clamp((th - 0.16) / 0.34) : 0, water = th > 0 ? smooth((th - 0.2) / 0.4) : 1 - fr; wf.sheet.visible = water > 0.01; wf.u.uAlp.value = th > 0 ? 1 : water; wm.uniforms.uGate.value = th > 0 ? 1.05 - water * 1.12 : -0.1; ice.root.visible = fr > 0.01 && br < 1; ice.u.uBrk.value = br;
      const amb = { day: 1, dusk: 0.7, night: 0.05, frost: 0.05, lamp: 0.22, stars: 0.3 }[m] ?? 1; const aL = wf.u.uAmbL.value, aH = wf.u.uAmbH.value; aL.setRGB(0.055, 0.12, 0.17).multiplyScalar(amb * 1.2); aH.setRGB(0.3, 0.42, 0.5).multiplyScalar(amb * 1.1);
      for (const q of [mistF, mistW]) { const kk = q === mistF ? water : 0.3 + 0.7 * water; q.set({ k: q.k0 * st.mist * kk }); q.u.uAmb.value.setRGB(0.10, 0.19, 0.24).multiplyScalar(amb * 1.25); q.root.visible = kk * st.mist > 0.01; }
      bd.root.visible = water > 0.05; bd.u.uBk.value = water;
      egg.root.position.copy(EP); egg.root.position.y += st.eggUp; egg.set({ crack: st.crack, burst: st.burst, heart: st.heart, pop: st.pop }); lipG.visible = st.burst > 50; lipOld.visible = lipG.visible && y > 0.6; rain.set({ t: st.rainT, k: st.rain }); wish.set({ p: st.wishAt || anchors.wish, r: 0.42, k: st.wish });
      const dk = { day: [0.9, 0.5, 0.26], dusk: [0.6, 0.3, 0.15], night: [0.05, 0.065, 0.09], frost: [0.05, 0.075, 0.1], lamp: [0.42, 0.18, 0.07], stars: [0.14, 0.17, 0.24] }[m]; mote.set({ c: st.moteAt || [0, 1.8, 1], col: dk.map((x) => x * st.dust * (m === 'day' ? k : 1)) });
      L.root.visible = st.seeds > 0; if (st.seeds > 0) L.set({ k: 1, cone: 0.9, breath: 0.35, each: (i) => smooth((st.seeds * 1.12 - rank[i]) / 0.05) });
      // 五百年后的满天星：第一次用到才烘
      if (st.stars > 0) { if (!stars) { stars = makeSky(stage, { ...SKIES['天宫夜'], top: 0x03060f, mid: 0x0a1730, bot: 0x03050c, seed: 12, stars: 24000, nebula: { ...SKIES['天宫夜'].nebula, c4: 0x8a7a9a, c3: 0xe8d8c0, band: [0.62, 0.7, 0.42], width: 0.2, amount: 1.05, cores: [[0.55, 0.42, -0.8, 0.7, 0.4], [-0.6, 0.55, -0.7, 0.5, 0.4]] } }); stars.root.renderOrder = -1000; root.add(stars.root); } stars.root.visible = true; const g1 = Math.min(1, st.stars); stars.u.uStarK.value = 1.25 * st.stars; stars.u.uNebK.value = 0.8 * g1; stars.u.uGain.value = g1; } else if (stars) stars.root.visible = false;
      // 黑影像盖子一样从左扫到右：交界面立在相机的左右方向上，略斜
      if (c && st.sweep > 0) { const cp = st.sweepFrom ? V(...st.sweepFrom) : V(-46, 0, -20), ce = st.sweepTo ? V(...st.sweepTo) : V(46, 0, -4), n = ce.clone().sub(cp); const l = n.length(); n.normalize(); n.y = -0.22; n.normalize(); U.uLid.value.set(n.x, n.y, n.z, n.dot(cp.clone().lerp(ce, st.sweep))); U.uLidK.value.set(1, 1.6 + l * 0.012, 0.0, 0.18); }
      return E;
    },
  };
  /** 人在山顶时，山腰以下看不见，不画；从外面看时，草叶石子看不见，也不画 */
  E.commit = () => { if (stage.sh.r > 20) { stage.sh.nb = 4.5; stage.sh.bias = -0.0015; } const d = stage.camPos.distanceTo(V(0, 2, 0)), near = st.near ?? (d < 24), far = near ? 0 : 1; for (const o of NEARS) o.visible = !far; for (const o of FARS) o.visible = !near; for (const o of NOCAST) o.castShadow = !far && st.cast; if (E0.off !== !st.cast) { E0.off = !st.cast; if (E0.off) { E0.cs = []; root.traverse((o) => { if (o.castShadow) { E0.cs.push(o); o.castShadow = false; } }); } else for (const o of E0.cs || []) o.castShadow = true; } gN.sync(far, st.bloom); gM.sync(far ? smooth((d - 60) / 60) : 0); mote.root.visible &&= near; gN.root.visible = gM.root.visible = st.grove; if (st.grove) gM.root.visible = !near; };
  const NOCAST = [gN.root.children[1], lipR.root, lipL.root]; pine[0].castShadow = false;
  E.reset(); console.log(`# 构建 花果山 ${(performance.now() - t0).toFixed(0)}ms`); return E;
});
/** 山顶那块石头要单独一份材质（带草皮） */
function cloneInto(m) { m.material = cloneMat(m.material); return m.material; }
/** 材质按参数全局缓存；花果山要罩天时，得另起一份同样的 */
function cloneMat(m) { const q = m.clone(); q.onBeforeCompile = m.onBeforeCompile; q.customProgramCacheKey = m.customProgramCacheKey; q.userData = { u: m.userData.u, depth: m.userData.depth }; return q; }

/** 猴塔用的竹竿。set({ from 根, dir 方向, len 长, r 粗, bend 弯向(长度=弯度 0..1), sway, cut:[0,1] 只留这一段 }) */
defineFx('huaguo_gan', () => bamboo());
/** 前景虚焦用的一枝桃花：枝从原点向 +x 探出去约 1.3 米。摆位直接改返回值的 root */
defineFx('huaguo_zhi', () => { const g = grove([{ p: [0, 0, 0], H: 1.1, S: 0.95, seed: 33, lean: [2.6, 0.2], low: 0.5, boughs: 4, strands: 1, fs: 0.05 }], { dens: 0.55 }); g.root.traverse((o) => { o.castShadow = false; }); return { root: g.root, set() { g.sync(0); } }; });

/** 一粒光点（星、灯笼、远处的流星）。set({ p, r 半径米, k, col }) */
defineFx('huaguo_dian', () => glint());
/** 石猴的喷嚏：石粉喷成一个逆光的金环。root 自己摆位、lookAt 喷的方向。set({ t 喷出后的秒数, r 环半径, k }) */
defineFx('huaguo_huan', () => dustRing());
/** 远处一根银白的枝。set({ pts, k })，返回值 .at(u) 取枝上的点 */
defineFx('huaguo_yinzhi', () => silverTwig());
/** 小号花果山（一次绘制 + 瀑布 + 小太阳，≤3 万三角）：给银河树下、云端回望用。原点=山顶，尺寸与真山相同，自己缩放 root。
 *  set({ sun 0..1 小太阳, lamp 0..1 五指拢着的灯(只给山体染光，手另摆), green 0..1 绿不绿(0=枯冻), dark 0..1 只剩极淡轮廓 }) */
defineFx('huaguo_mini', () => miniIsle());
