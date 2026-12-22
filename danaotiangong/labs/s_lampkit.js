// 桃灯、小世界、银枝三样零件的样片：近看是桃、远看是灯；亮时有人家，黑时只剩霜。
import '../src/sets/kit/yinhe.js';
import { defineSet } from '../src/engine/registry.js';
import * as THREE from 'three';
import { lamps, worlds } from '../src/sets/kit/lamp.js';
import { branch } from '../src/sets/kit/branch.js';
import { at } from '../src/lib/util.js';
const KINDS = ['cun', 'tian', 'dao', 'an', 'niao', 'cao'], TT = ['bai', 'qing', 'fen'];
const LOOK = { key: { dir: [0.4, 0.6, -0.7], col: 0xcfe0ff, int: 0.8 }, fill: { int: 0.1 }, hemi: { sky: 0x6f86c8, gnd: 0x20243a, int: 0.25 }, env: { k: 0.2 }, fog: { col: 0x05070f, dens: 0.004 }, rim: { int: 0.5 }, bg: 0x03050b, post: { bloom: 0.6, bloomThr: 1 } };
defineSet('lk', () => {
  const root = new THREE.Group(), T = [], W = []; for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 3.2; T.push({ p: [x, 5.6, 0], s: 0.2, tint: TT[i % 3], len: 5.4, w: 1.45 }); W.push({ p: [x, 0, 0], kind: KINDS[i], s: 1.25, seed: 1, yaw: 0, tint: TT[i % 3] }); }
  const L = lamps({ items: T, twig: true, detail: 2 }), w = worlds({ items: W, detail: 2 }), b = branch({ pts: [[-12, 7.4, -1], [-5, 6.9, 0], [1, 7.3, 0.2], [7, 6.8, -0.4], [12, 7.6, -1]], r0: 0.42, r1: 0.22, twigs: 9, seed: 3 }); root.add(L.root, w.root, b.root);
  const F = [], FW = []; for (let i = 0; i < 1200; i++) { const a = i * 2.399, r = 14 * Math.sqrt(i + 4), y = Math.sin(i * 7.1) * 90; F.push({ p: [Math.cos(a) * r, y + 60, Math.sin(a) * r - 300], s: 0.8, tint: TT[i % 3], len: 34, w: 4.5 }); FW.push({ p: [Math.cos(a) * r, y + 25, Math.sin(a) * r - 300], s: 3.8, kind: KINDS[i % 4], seed: i }); }
  const L2 = lamps({ items: F, detail: 0 }), W2 = worlds({ items: FW, detail: 0 }); root.add(L2.root, W2.root); const br = branch({ pts: [[-2, 30, 0], [0, 30.3, 0], [2, 30, 0.2]], r0: 0.3, r1: 0.22, broken: true, twigs: 2 }); root.add(br.root);
  const all = [L, w, b, L2, W2, br]; return { root, look: LOOK, reset() { all.forEach((x) => x.reset()); }, set(o) { L2.root.visible = W2.root.visible = !!o.far; for (const x of [L, w, b, br]) x.root.visible = !o.far; if (o.lit !== undefined) { w.set({ lit: o.lit, frost: 1 - o.lit }); L.set({ each: () => o.lit }); } if (o.half) w.set({ each: (i) => i % 2 }), L.set({ each: (i) => i % 2 }); } };
});
defineSet('lk0', () => ({ root: new THREE.Group(), look: LOOK, reset() {}, set() {} }));
const S = (id, run) => ({ id, dur: 4, run });
export default { shots: [
  S('all', (t, u, c) => { c.set('lk'); c.cam([0, 5, 21], [0, 3.6, 0], 24); }),
  S('half', (t, u, c) => { c.set('lk', { half: 1 }); c.cam([0, 5, 21], [0, 3.6, 0], 24); }),
  S('dark', (t, u, c) => { c.set('lk', { lit: 0 }); c.cam([0, 2.6, 10], [0, 0.1, 0], 34); }),
  S('peach', (t, u, c) => { c.set('lk'); c.cam([-1.4, 5.75, 1.5], [-1.55, 5.6, 0], 30); }),
  S('peach2', (t, u, c) => { c.set('lk'); c.cam([1.2, 6.2, 2.6], [1.2, 5.7, 0], 34); }),
  ...KINDS.map((k, i) => S(k, (t, u, c) => { const x = (i - 2.5) * 3.2; c.set('lk'); c.cam([x + 0.8, 2.0, 3.8], [x, 0.12, 0], 32); })),
  S('down', (t, u, c) => { c.set('lk'); c.cam([-8 + 0.55, 7, 0.9], [-8, 0, 0], 34); }),
  S('far', (t, u, c) => { c.set('lk', { far: 1 }); c.cam([0, 60, 260], [0, 40, -300], 40); }),
  ...[1, 2, 3, 4].map((b) => S('yao' + b, (t, u, c) => { c.set('lk0'); c.fx('yaotao', { p: [0, 0, 0], s: 0.06, rot: [0.1, 0.75, 0.08], bite: b }); c.cam([0, 0.02, 0.42], [0, 0, 0], 26); })),
  ...[[2.5, 0.75], [3, -0.4], [3, 2.6], [3.6, 0.75], [1, 0.1], [2, 0.1]].map(([b, y], i) => S('yb' + i, (t, u, c) => { c.set('lk0'); c.fx('yaotao', { p: [0, 0, 0], s: 0.06, rot: [0.1, y, 0.08], bite: b, tint: i > 3 ? 'fen' : 'home' }); c.cam([0, 0.02, 0.36], [0, 0, 0], 26); })),
  S('he', (t, u, c) => { c.set('lk0'); c.fx('taohezi', { p: [-0.024, 0, 0], s: 0.02, rot: [0.3, 0.5, 0.5], glow: 0.3 }); c.fx('taohezi', { key: 'b', p: [0.024, 0, 0], s: 0.02, rot: [0.1, 1.3, 1.2], glow: 0, wet: 1 }); c.cam([0, 0.01, 0.2], [0, 0, 0], 26); }),
  S('datao', (t, u, c) => { c.set('lk0'); c.fx('tao', { p: [0, 0, 0], s: 0.34, tint: 'bai', k: 1.1 }); c.cam([0, 0.1, 2.6], [0, 0.1, 0], 34); }),
  S('br', (t, u, c) => { c.set('lk'); c.cam([1.2, 7.8, 3.2], [0, 7.1, 0], 34); }),
  S('duan', (t, u, c) => { c.set('lk'); c.cam([3.3, 30.8, 2.2], [1.6, 30, 0], 30); }),
] };
