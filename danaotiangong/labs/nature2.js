// 山水成片构图：花果山、崖顶松、水帘洞、蟠桃园、桃子特写、五行山、海底。各幕搭景可以直接从这里抄。
import * as THREE from 'three';
import { defineSet } from '../src/engine/registry.js';
import { makeSky } from '../src/engine/sky.js';
import * as N from '../src/sets/kit/nature.js';
import { V } from '../src/lib/util.js';
const time = (n, f) => { const t = performance.now(), r = f(); console.log(`# 构建 ${n} ${(performance.now() - t).toFixed(0)}ms`); return r; };
const PI = Math.PI;

// —— 花果山大远景
defineSet('hgs', (stage) => time('花果山', () => {
  const root = new THREE.Group(), S = [-0.62, 0.17, -1], add = (o) => (root.add(o.root || o), o);
  const sky = add(makeSky(stage, { top: 0x050b26, mid: 0x3b6cae, bot: 0x20385e, midH: 0.24, nebula: { c1: 0x24489c, c2: 0x9a4468, c3: 0xffd2a0, band: [0.75, 0.55, 0.35], width: 0.5, amount: 1.4 }, nebK: 1.7, sun: { dir: S, col: 0xffdcaa, int: 26, size: 0.022, halo: 0.22 } }));
  const fh = N.foothill({ c: [10, -10], r: 170, h: 30, seed: 4 }); add(N.terrain({ height: fh, area: { c: [10, -10], r: 200 }, seg: 200, scale: 0.3, top: 46, k: (x, y) => Math.max(0, y / 34) }));
  add(N.strew(N.farTreeGeo(2, { lite: true }), N.farTreeMat(), N.scatter({ height: fh, area: { c: [10, 30], r: 165 }, n: 800, y: [3, 60], slope: [0, 0.4], clump: 0.8, clumpSize: 30, seed: 4 }), { cast: false, scale: [3.5, 8], sink: 0.05, tilt: 0.3 }));
  const pk = add(N.peaks({ seed: 3, eye: [0, 330], trees: 64, list: [{ p: [34, -4, -14], H: 205, wide: 1.1, lod: 0, style: 'needle', tone: 0.45, yaw: 1 }, { p: [66, -4, -30], H: 150, lod: 0, tone: 0.3, style: 'pillar' }, { p: [4, -4, -4], H: 138, lod: 0, tone: 0.35, style: 'pillar', yaw: 2 }, { p: [92, -4, 6], H: 96, lod: 0, tone: 0.65, style: 'dome' }, { p: [-24, -4, 12], H: 84, lod: 0, tone: 0.2, style: 'dome' }, { p: [-118, -6, 60], H: 112, lod: 0, tone: 0.5, style: 'needle' }, { p: [-146, -6, 44], H: 78, lod: 0, tone: 0.1 }, { p: [-98, -6, 84], H: 58, lod: 0, tone: 0.9, style: 'dome' }], forest: { n: 52, r0: 130, r1: 660, a0: -PI * 1.02, a1: 0.02, H: [50, 170], y: -6, clear: [[0, 60, 90]] } }));
  add(N.strew(N.farTreeGeo(1, { lite: true }), N.farTreeMat(), pk.sites, { scale: [3, 8], sink: 0.05, tilt: 0.3, cast: false }));
  add(N.ranges({ layers: 5, r: [800, 2600], H: [150, 460], seed: 2 }));
  add(N.mistPuffs({ at: [[-150, 14, 30, 1], [-60, 10, 60, 0.8], [130, 12, 30, 1], [180, 14, -40, 1.3], [-210, 12, -40, 1.4], [20, 60, 26, 0.45], [70, 70, 0, 0.6], [-20, 46, 24, 0.5], [90, 40, 24, 0.6], [-120, 40, 70, 0.6], [-60, 20, -120, 1.8], [120, 24, -160, 1.9], [260, 20, -200, 2], [-260, 20, -220, 2], [0, 30, -300, 2.4], [300, 20, 60, 1.2], [-300, 16, 60, 1.4]], size: 110, flat: 0.28, k: 0.42, col: 0xe8eef8, amb: 0.4 }));
  add(N.ocean({ sky, amp: 0.7, freq: 0.09, shore: (x, z) => Math.min(-fh(x, z) * 3, ...pk.list.map((o) => Math.hypot(x - o.p[0], z - o.p[2]) - o.H * 0.24)), shoreArea: { c: [0, -150], size: 1100 }, reach: 26 }));
  const fg = add(N.cliff({ r: [7, 5], drop: 46, seed: 5, buttress: 7 })); fg.root.position.set(-17, 25.5, 292); const fp = add(N.pine({ H: 9, seed: 7, lean: [0.2, 0], side: 0.1, reach: 0.9 })); fp.root.position.set(-18, 25.5 + fg.height(-1, 0), 292);
  const f = add(N.waterfall({ w: 9, h: 92, out: 7, freq: 0.5, dens: 0.4, steps: [[0.42, 5]], seed: 2, mistSize: 26 })); f.root.position.set(20, 104, 12);
  return { root, sky, S, look: { key: { dir: [-0.85, 0.4, 0.02], col: 0xffc88e, int: 8 }, fill: { dir: [0.5, 0.4, 0.8], col: 0x7fa6ff, int: 0.6 }, hemi: { sky: 0x7fb0ff, gnd: 0x4a4636, int: 0.5 }, env: { id: 'studio', k: 0.35 }, fog: { col: 0x4f80ba, sun: [1.3, 0.7, 0.3], dens: 0.0009, hk: 0.012, hy: 0 }, rim: { col: 0xffd9a0, int: 1 } } };
}));

// —— 崖顶：一棵松、一块石
defineSet('ya', (stage) => time('崖顶松', () => {
  const root = new THREE.Group(), S = [0.55, 0.16, -1], add = (o) => (root.add(o.root || o), o);
  const sky = add(makeSky(stage, { top: 0x070d2c, mid: 0x6a7fb8, bot: 0x4a4a78, midH: 0.3, nebula: { c1: 0x2a4a9c, c2: 0xb0507a, c3: 0xffd0a0, band: [-0.6, 0.6, 0.3], width: 0.5, amount: 1.4 }, nebK: 1.4, sun: { dir: S, col: 0xffd49a, int: 24, size: 0.03, halo: 0.3 } }));
  const cl = add(N.cliff({ r: [9, 7], drop: 40, seed: 6, relief: 0.35, detail: 1.2 })), h = cl.height;
  const p = add(N.pine({ H: 7.5, seed: 2, lean: [0.12, 0.02], side: 0.1, reach: 0.8 })); p.root.position.set(-4.6, h(-4.6, -1.2) - 0.1, -1.2);
  const r1 = add(N.rock({ size: 1.15, seed: 4, n: 4 })); r1.root.position.set(-2.4, h(-2.4, -0.4) - 0.2, -0.6); const r2 = add(N.taihu({ H: 2.6, seed: 5 })); r2.root.position.set(-6.6, h(-6.6, 0.4) - 0.1, 0.8);
  const on = (o) => N.onTop(cl, { inset: 0.94, avoid: [[1.5, 1, 1.6]], ...o });
  add(N.grass({ points: on({ n: 7000, clump: 0.6, clumpSize: 1.7, seed: 2 }), h: [0.1, 0.36] })); add(N.ferns({ points: on({ n: 26, seed: 3, clump: 0.6, clumpSize: 2, avoid: [[1, 1, 3]] }), size: [0.3, 0.6] })); add(N.pebbles({ points: on({ n: 120, seed: 5 }), size: [0.04, 0.16] })); add(N.shrubs({ points: on({ n: 9, seed: 9, avoid: [[1, 1, 3.4]] }), size: [0.3, 0.6] }));
  const pk = add(N.peaks({ seed: 8, eye: [0, 20], trees: 20, lod: [60, 260], forest: { n: 44, r0: 70, r1: 620, a0: -PI * 0.95, a1: -0.05 * PI, H: [60, 150], y: -90, clear: [[60, -110, 45]] } })); add(N.strew(N.farTreeGeo(1), N.farTreeMat(), pk.sites, { scale: [2.5, 7], sink: 0.05, cast: false }));
  add(N.ranges({ layers: 5, r: [700, 2400], H: [150, 420], y: -90, seed: 4, near: 0x2a5076, far: 0x8a9ac8, mist: 0xc0b0c8 }));
  return { root, sky, S, cl, look: { key: { dir: [0.62, 0.36, -0.55], col: 0xffcf98, int: 6 }, fill: { dir: [-0.5, 0.4, 0.8], col: 0x7fa0ff, int: 0.8 }, hemi: { sky: 0x9ab8ff, gnd: 0x5a5040, int: 0.55 }, env: { id: 'studio', k: 0.4 }, fog: { col: 0x7f90c4, sun: [1.2, 0.62, 0.28], dens: 0.0012, hk: 0.004, hy: -40 }, rim: { col: 0xffdca8, int: 1.1 } } };
}));

// —— 水帘洞内向外
defineSet('dong', (stage) => time('水帘洞', () => {
  const root = new THREE.Group(), S = [0.25, 0.3, 1], add = (o) => (root.add(o.root || o), o);
  const sky = add(makeSky(stage, { top: 0x1a3a7c, mid: 0xa8c4e0, bot: 0x5a7fa8, midH: 0.35, nebula: { c1: 0x2a5ab0, c2: 0xb06a8a, c3: 0xffe0b0, amount: 1 }, nebK: 0.8, sun: { dir: S, col: 0xffe6c0, int: 14, size: 0.03, halo: 0.5 } }));
  const cv = add(N.cave({ r: 6, len: 20, seed: 3, pool: 0.5 })), h = cv.height;
  const f = add(N.waterfall({ w: 15, h: 13, out: 0.9, bow: 0.02, freq: 1.1, dens: 0.16, layers: 2, spread: 1.02, seed: 3, amb: 0.8, mistSize: 3 })); f.root.position.set(0, 12.4, 0.8);
  add(N.water({ size: 44, y: 0, sky, amp: 0.018, freq: 1.5, deep: 0x06222c, shal: 0x2f7a80, foam: 0.5, shore: (x, z) => Math.min(-h(x, z) * 5, Math.abs(z - 1.6) * 0.8), shoreArea: { c: [0, -6], size: 24 }, reach: 1.2, refl: 0.6 }));
  const pk = add(N.peaks({ seed: 21, eye: [0, 0], trees: 16, details: [2, 1, 0], forest: { n: 26, r0: 70, r1: 460, a0: 0.12 * PI, a1: 0.88 * PI, H: [50, 130], y: -40, clear: [[0, 60, 50]] } })); add(N.strew(N.farTreeGeo(1), N.farTreeMat(), pk.sites, { scale: [3, 7], cast: false }));
  add(N.vines({ from: Array.from({ length: 22 }, (_, i) => [Math.cos((i + 0.5) / 22 * PI) * 5.6, 5.0 + Math.sin((i + 0.5) / 22 * PI) * 4.6, -0.6 - (i % 3) * 0.5]), len: [0.6, 3.4], leaf: 0.16 }));
  add(N.ferns({ points: N.scatter({ height: h, area: { c: [0, -3], r: 6, r0: 3 }, n: 24, seed: 4 }), size: [0.4, 0.9] })); add(N.pebbles({ points: N.scatter({ height: h, area: { c: [0, -6], r: 7 }, n: 200, y: [-0.2, 1], seed: 6 }), size: [0.05, 0.3], round: 1, look: { wet: 1 } }));
  return { root, sky, S, f, look: { key: { dir: [0.25, 0.42, 1], col: 0xffe2b8, int: 4.6 }, fill: { dir: [-0.3, 0.2, 1], col: 0x7fc8ff, int: 0.5 }, hemi: { sky: 0x5a98c8, gnd: 0x1a2a2a, int: 0.25 }, env: { id: 'studio', k: 0.25 }, fog: { col: 0x7fb0d8, sun: [0.9, 0.7, 0.45], dens: 0.0012, hk: 0, hy: 0 }, rim: { col: 0xbfe6ff, int: 1.2 } } };
}));

// —— 蟠桃园神树
defineSet('pty', (stage) => time('蟠桃园', () => {
  const root = new THREE.Group(), S = [-0.45, 0.42, -1], add = (o) => (root.add(o.root || o), o);
  const sky = add(makeSky(stage, { top: 0x0c0f3a, mid: 0x7a6ab0, bot: 0x5a4a80, midH: 0.45, nebula: { c1: 0x3a4ab0, c2: 0xc05a8a, c3: 0xffd8a8, band: [0.4, 0.4, 0.8], width: 0.7, amount: 1.6 }, nebK: 1.3, sun: { dir: S, col: 0xffdcaa, int: 22, size: 0.035, halo: 0.4 } }));
  const h = (x, z) => (N.fbm3(x * 0.08, 2, z * 0.08, 4) - 0.5) * 2.4 * Math.min(1, Math.hypot(x, z) / 14) + 0.2; add(N.terrain({ height: h, area: { c: [0, 0], r: 60 }, seg: 160, scale: 0.5, top: 3, k: () => 0.6 }));
  const tr = add(N.peachTree({ H: 17, spread: 14, seed: 5, strands: 5, divine: true, fruit: 14, flower: 0.3, fruitSize: 0.42, bloom: 1.25 }));
  [[-26, -20, 7, 1], [24, -26, 8, 2], [34, -8, 6, 3], [-34, -4, 6, 4], [6, -40, 9, 6]].forEach(([x, z, H, s]) => { const q = add(N.peachTree({ H, seed: s, detail: 0.7, bloom: 0.9, flower: 0.2 })); q.root.position.set(x, h(x, z), z); });
  add(N.grass({ points: N.scatter({ height: h, area: { c: [0, 8], r: 22, r0: 2.5 }, n: 5000, clump: 0.6, clumpSize: 4 }), h: [0.15, 0.5], color: { b: 0x3a8a5c, c: 0xb8b060 } }));
  add(N.petals({ n: 420, box: [30, 14, 26], size: 0.16 })); add(N.mistPuffs({ n: 26, area: [34, 26], size: 13, rise: 0, k: 0.16, flat: 0.32, col: 0xffe0ea })).root.position.y = 1.2;
  return { root, sky, S, tr, look: { key: { dir: [-0.5, 0.62, -0.6], col: 0xffdcae, int: 6 }, fill: { dir: [0.5, 0.2, 0.8], col: 0x9a90ff, int: 0.8 }, hemi: { sky: 0xc0a8ff, gnd: 0x6a5a50, int: 0.6 }, env: { id: 'studio', k: 0.4 }, fog: { col: 0x8a7ab8, sun: [1.1, 0.6, 0.4], dens: 0.006, hk: 0.08, hy: 0 }, rim: { col: 0xffd8c0, int: 1 } } };
}));
// —— 桃子特写
defineSet('tao', (stage) => time('桃', () => {
  const root = new THREE.Group(), add = (o) => (root.add(o.root || o), o); add(makeSky(stage, { top: 0x0c0f3a, mid: 0x6a5aa0, bot: 0x3a2a50, midH: 0.45, nebula: { c1: 0x3a4ab0, c2: 0xc05a8a, c3: 0xffd8a8, amount: 1.5 }, nebK: 1 }));
  const p = add(N.peach({ size: 0.5, dew: 34, leaves: 4 })); const bg = add(N.peachTree({ H: 6, spread: 5, seed: 9, bloom: 1.3, flower: 0.16, detail: 1 })); bg.root.position.set(1.6, -3.4, -6);
  const br = add(N.peachTree({ H: 2.4, spread: 1.8, seed: 12, bloom: 1.2, flower: 0.14, detail: 1.3 })); br.root.position.set(-0.6, 2.6, -0.8); br.root.rotation.set(PI, 0.6, 0.2);
  add(N.petals({ n: 60, box: [5, 4, 4], size: 0.07 })).root.position.y = -2;
  return { root, p, reset: p.reset, set: p.set, commit: p.commit, look: { key: { dir: [-0.75, 0.5, -0.4], col: 0xffdcae, int: 6 }, fill: { dir: [0.7, 0.2, 0.7], col: 0xa090ff, int: 0.9 }, hemi: { sky: 0xc0a8ff, gnd: 0x6a4a50, int: 0.5 }, env: { id: 'studio', k: 0.5 }, fog: { col: 0x8a7ab8, sun: [1.1, 0.6, 0.4], dens: 0.01, hk: 0, hy: 0 }, rim: { col: 0xffd8c0, int: 1 } } };
}));
// —— 五行山
defineSet('wxs', (stage) => time('五行山', () => {
  const root = new THREE.Group(), S = [0.32, 0.34, -1], add = (o) => (root.add(o.root || o), o);
  add(makeSky(stage, { top: 0x03050d, mid: 0x223650, bot: 0x0a0f18, midH: 0.3, nebula: { c1: 0x1a3a70, c2: 0x3a3a60, c3: 0xa0c0e0, amount: 1.1, band: [0.5, 0.6, 0.4] }, nebK: 1, sun: { dir: S, col: 0xcfe4ff, int: 12, size: 0.03, halo: 0.5 } }));
  const f = add(N.fivePeaks({ H: 240 })); const fh = N.foothill({ c: [0, 60], r: 460, h: 14, seed: 7, sea: -10 }); add(N.terrain({ height: fh, area: { c: [0, 60], r: 520 }, seg: 160, scale: 0.12, look: { pig: 0.3, snow: 0.35, moss: 0, zhe: 0x3a3230, lv: 0x35645a } }));
  add(N.strew(N.rockGeo({ seed: 3, detail: 5 }), N.rockMat({ scale: 1, inst: true, pig: 0.4, snow: 0.6, moss: 0, zhe: 0x3a3230, gold: 0 }), N.scatter({ height: fh, area: { c: [0, 200], r: 260 }, n: 200, seed: 3, clump: 0.7, clumpSize: 60 }), { scale: [1, 13], sink: -0.2, tilt: 0.6 }));
  add(N.ranges({ layers: 4, r: [800, 2200], H: [110, 330], seed: 5, near: 0x16283a, far: 0x3a5270, mist: 0x4a6484, gold: 0.1 }));
  add(N.mistPuffs({ at: [[-190, 26, 60, 1.2], [-60, 18, 110, 0.9], [90, 22, 90, 1], [210, 26, 40, 1.3], [0, 60, 40, 0.7], [-120, 90, 20, 0.5], [130, 80, 10, 0.5], [-360, 30, -60, 2], [360, 30, -60, 2], [0, 30, -180, 2.4]], size: 130, flat: 0.26, k: 0.4, col: 0xb8c8e0, amb: 0.35 }));
  return { root, f, S, look: { key: { dir: [0.85, 0.42, 0.0], col: 0xc8dcff, int: 6 }, fill: { dir: [-0.6, 0.2, 0.6], col: 0x5a78b0, int: 0.45 }, hemi: { sky: 0x6a8cc0, gnd: 0x1c2028, int: 0.4 }, env: { id: 'studio', k: 0.2 }, fog: { col: 0x39516e, sun: [0.3, 0.4, 0.55], dens: 0.0009, hk: 0.012, hy: 0 }, rim: { col: 0xcfe4ff, int: 0.8 } } };
}));
// —— 海底
defineSet('hd', (stage) => time('海底', () => { const root = new THREE.Group(); root.add(makeSky(stage, { top: 0x3aa8c0, mid: 0x0d4a66, bot: 0x04202c, midH: 0.6, stars: 0 }).root); const s = N.seabed({ seed: 2, clear: 3, shaftK: 0.55 }); root.add(s.root); root.add(N.mistPuffs({ n: 14, area: [20, 14], size: 10, rise: 0, k: 0.1, col: 0x6fd0e0, ambCol: 0x3a90a8 }).root); return { root, look: { key: { dir: [0.25, 1, -0.2], col: 0xaef0ff, int: 2.6 }, fill: { dir: [0, 0.4, 1], col: 0x2a8a9a, int: 0.5 }, hemi: { sky: 0x5ac8e0, gnd: 0x0a2a30, int: 0.8 }, env: { id: 'studio', k: 0.2 }, fog: { col: 0x0c4a60, sun: [0.1, 0.3, 0.3], dens: 0.03, hk: 0, hy: 0 }, rim: { col: 0x9ff0ff, int: 0.8 } } }; }));

// —— 仙岛群
defineSet('xd', (stage) => time('仙岛', () => {
  const root = new THREE.Group(), S = [-0.5, 0.28, -1], add = (o) => (root.add(o.root || o), o); const sky = add(makeSky(stage, { top: 0x060a28, mid: 0x4a5aa8, bot: 0x2a2a60, midH: 0.35, nebula: { c1: 0x2a4aa8, c2: 0xb04a80, c3: 0xffd2a0, band: [0.5, 0.7, 0.3], width: 0.55, amount: 1.7 }, nebK: 1.6, sun: { dir: S, col: 0xffd8a0, int: 24, size: 0.03, halo: 0.35 } }));
  const isle = (p, r, seed, sc, f) => { const g = new THREE.Group(); g.position.set(...p); g.scale.setScalar(sc); const i = N.island({ r, depth: r * 1.7, seed }); g.add(i.root); f?.(g, i); root.add(g); return i; };
  const deco = (g, i, r, seed, n = 14) => { const at2 = (o) => N.onTop(i, o); g.add(N.shrubs({ points: at2({ n, seed }), size: [0.4, 1.1] }).root, N.grass({ points: at2({ n: 1800, seed: seed + 1, clump: 0.6, clumpSize: 3 }), h: [0.2, 0.5] }).root); g.add(N.vines({ from: Array.from({ length: 20 }, (_, k) => { const a = k / 20 * 6.28 + 0.1, d = i.edge(a) * 0.98; return [Math.cos(a) * d, i.height(Math.cos(a) * d * 0.95, Math.sin(a) * d * 0.95) - 0.3, Math.sin(a) * d]; }), len: [1, 5], leaf: 0.3 }).root); };
  isle([0, 0, 0], 13, 3, 1, (g, i) => { const p = N.pine({ H: 11, seed: 5, side: 0.2, reach: 0.7 }); p.root.position.set(-3, i.height(-3, 0) - 0.2, 0); g.add(p.root); const k = N.peak({ H: 17, R: 3.4, seed: 8, style: 'needle', detail: 3 }); k.root.position.set(5, -0.6, -4); g.add(k.root); const w = N.waterfall({ w: 2.4, h: 26, out: 2.4, freq: 1.6, dens: 0.35, seed: 4, mist: 0, spread: 1.6 }); const e = i.edge(1.15); w.root.position.set(Math.cos(1.15) * e * 0.97, i.height(Math.cos(1.15) * e * 0.9, Math.sin(1.15) * e * 0.9) + 0.05, Math.sin(1.15) * e * 0.97); w.root.rotation.y = Math.PI / 2 - 1.15; g.add(w.root); deco(g, i, 12, 3); });
  isle([34, 9, -26], 10, 7, 1.1, (g, i) => { const p = N.peachTree({ H: 9, spread: 6.5, seed: 3, strands: 3 }); p.root.position.y = i.height(0, 0); g.add(p.root); deco(g, i, 9, 7); }); isle([-40, 14, -44], 12, 11, 1.4, (g, i) => { const k = N.peak({ H: 30, R: 5, seed: 12, detail: 2 }); k.root.position.y = -1; g.add(k.root); deco(g, i, 11, 5); }); isle([-14, -13, -60], 9, 13, 1.6, (g, i) => deco(g, i, 8, 9)); isle([80, 26, -130], 12, 15, 2, null); isle([-110, 34, -170], 12, 17, 2.4, null);
  return { root, sky, S, look: { key: { dir: [-0.75, 0.5, -0.25], col: 0xffd4a0, int: 6 }, fill: { dir: [0.5, 0.2, 0.8], col: 0x8a9aff, int: 0.8 }, hemi: { sky: 0x9ab0ff, gnd: 0x5a4a60, int: 0.55 }, env: { id: 'studio', k: 0.4 }, fog: { col: 0x5a64a8, sun: [1.1, 0.6, 0.35], dens: 0.0022, hk: 0, hy: 0 }, rim: { col: 0xffd8b0, int: 1.1 } } };
}));
// —— 星海：静水映着银河
defineSet('yh', (stage) => time('星海', () => {
  const root = new THREE.Group(), S = [0.1, 0.12, -1], add = (o) => (root.add(o.root || o), o); const sky = add(makeSky(stage, { top: 0x04061a, mid: 0x2a3a80, bot: 0x101838, midH: 0.3, nebula: { c1: 0x2a4ac0, c2: 0xc04a88, c3: 0xffd8a8, band: [0.8, 0.5, 0.1], width: 0.4, amount: 2 }, nebK: 2, starK: 1.5, sun: { dir: S, col: 0xffd8a8, int: 18, size: 0.018, halo: 0.3 } }));
  add(N.ocean({ sky, amp: 0.22, freq: 0.2, foam: 0.2, deep: 0x050c2c, shal: 0x2a5a9a, refl: 1.3 })); const pk = add(N.peaks({ seed: 5, eye: [0, 60], trees: 30, forest: { n: 16, r0: 60, r1: 400, a0: -PI * 0.98, a1: -0.02 * PI, H: [18, 70], clear: [[0, -120, 70]] } })); add(N.strew(N.farTreeGeo(1), N.farTreeMat(), pk.sites, { scale: [1.5, 4], cast: false }));
  return { root, sky, S, look: { key: { dir: [0.1, 0.14, -1], col: 0xffd4a8, int: 4 }, fill: { dir: [-0.5, 0.3, 0.8], col: 0x7f90ff, int: 0.6 }, hemi: { sky: 0x7f98ff, gnd: 0x3a3a60, int: 0.5 }, env: { id: 'studio', k: 0.3 }, fog: { col: 0x3a4a98, sun: [0.05, 0.03, 0.03], dens: 0.0005, hk: 0.02, hy: 0 }, rim: { col: 0xffd0a0, int: 1.2 } } };
}));
// —— 荷塘
defineSet('ht', (stage) => time('荷塘', () => {
  const root = new THREE.Group(), S = [0.4, 0.2, -1], add = (o) => (root.add(o.root || o), o); const sky = add(makeSky(stage, { top: 0x0a1030, mid: 0x7a8ac8, bot: 0x4a4a78, midH: 0.35, nebula: { c1: 0x2a4a9c, c2: 0xb0507a, c3: 0xffd0a0, amount: 1.5 }, nebK: 1.3, sun: { dir: S, col: 0xffd49a, int: 24, size: 0.03, halo: 0.35 } }));
  add(N.water({ size: 300, sky, amp: 0.02, freq: 1.1 })); add(N.lotus({ area: { c: [0, 0], r: 9 }, n: 120, flowers: 16, avoid: [[0.5, 5, 1.2]] })); const r = add(N.rock({ size: 1.6, seed: 8 })); r.root.position.set(-4, -0.3, -2); add(N.ranges({ layers: 4, r: [120, 400], H: [20, 60], y: -2, seed: 9, near: 0x2a5076, far: 0x8a9ac8, mist: 0xc0b0c8 })); add(N.mistPuffs({ n: 16, area: [30, 20], size: 14, rise: 0, flat: 0.25, k: 0.25 })).root.position.set(0, 0.8, -14);
  return { root, sky, S, look: { key: { dir: [0.55, 0.5, -0.6], col: 0xffd4a4, int: 5.5 }, fill: { dir: [-0.5, 0.3, 0.8], col: 0x8fa8ff, int: 0.8 }, hemi: { sky: 0xa8c0ff, gnd: 0x4a5040, int: 0.6 }, env: { id: 'studio', k: 0.4 }, fog: { col: 0x7f90c4, sun: [1.2, 0.62, 0.28], dens: 0.004, hk: 0, hy: 0 }, rim: { col: 0xffe0b0, int: 1 } } };
}));
// —— 水帘洞外：崖壁留缺口，瀑布挂在洞口前
defineSet('lian', (stage) => time('水帘', () => {
  const root = new THREE.Group(), add = (o) => (root.add(o.root || o), o); const sky = add(makeSky(stage, { top: 0x0c1a48, mid: 0x6d8fc4, bot: 0x33507a, nebula: { c1: 0x24489c, c2: 0x9a4468, c3: 0xffd2a0 } }));
  add(N.cliffWall({ w: 60, h: 30, d: 8, seed: 4, rows: 3, gap: [-2, 2], gapY: [0, 9], curve: 7 })); add(N.cave({ r: 6.5, len: 16, tall: 1.2, seed: 3, look: { wet: 0.5 } })).root.position.set(0, -0.3, -1); add(N.waterfall({ w: 9, h: 21, out: 2.4, freq: 1, dens: 0.4, steps: [[0.3, 0.7]], seed: 6, spread: 1.25 })).root.position.set(0, 21.5, 2.6);
  add(N.water({ size: 90, sky, amp: 0.06, freq: 0.7, foam: 0.9, shore: (x, z) => Math.min(z - 3 - 7 * (x / 30) ** 2, Math.hypot(x, z - 7) - 3.5), shoreArea: { c: [0, 15], size: 60 }, reach: 3 }));
  for (const [x, z, k, s] of [[-8, 9, 1.8, 2], [7.5, 8, 1.5, 3], [11, 12, 2.2, 5]]) { const r = add(N.rock({ size: k, seed: s, look: { wet: 0.5 } })); r.root.position.set(x, -0.5, z); } const p = add(N.pine({ H: 7, seed: 4, side: 0, reach: 0.8, lean: [0.3, 0.1] })); p.root.position.set(-11, 0.2, 8);
  add(N.vines({ from: Array.from({ length: 26 }, (_, i) => [-26 + i * 2.1, 17 + (i * 7 % 5), 6 + 7 * ((-26 + i * 2.1) / 30) ** 2 - 1]), len: [2, 6], leaf: 0.3 }));
  return { root, look: { key: { dir: [-0.6, 0.65, 0.35], col: 0xffdcb0, int: 5 }, fill: { dir: [0.6, 0.3, 0.7], col: 0x7fa6ff, int: 0.5 }, hemi: { sky: 0x8fb8ff, gnd: 0x4a4a3a, int: 0.45 }, env: { id: 'studio', k: 0.35 }, fog: { col: 0x6a94c4, sun: [0.4, 0.25, 0.1], dens: 0.004, hk: 0, hy: 0 }, rim: { col: 0xffe0b0, int: 0.7 } } };
}));
const sun = (S, k = 3000) => V(...S).normalize().multiplyScalar(k);
import '../src/cast/mannequin.js';
export default { shots: [
  { id: 'xd', dur: 6, run(t, u, c) { const s = c.set('xd'); c.cam([10, 5, 46], [3, 3, 0], 44); c.shadow([0, 2, 0], 24); c.rays(sun(s.S), 0.4); c.vol('sea', { y: -58, h: 30, scale: 0.012, cover: 0.62, dens: 0.09, far: 1500, ambT: 0xb8b8f0, ambB: 0x5a4a88 }); } },
  { id: 'lian', dur: 6, run(t, u, c) { c.set('lian'); c.cam([5, 2.6, 34], [0, 10.5, 0], 42); c.shadow([0, 10, 4], 26); c.mirror(0, 1); } },
  { id: 'yh', dur: 6, run(t, u, c) { const s = c.set('yh'); c.cam([0, 5, 60], [0, 10, 0], 42); c.shadow([0, 10, -20], 90); c.rays(sun(s.S), 0.3); c.mirror(0, 1); } },
  { id: 'ht', dur: 6, run(t, u, c) { const s = c.set('ht'); c.cam([0.5, 0.75, 6], [0, 0.8, 0], 40); c.shadow([0, 0, 1], 7); c.mirror(0, 1); c.focus([0, 0.6, 2.6], 0.5); c.rays(sun(s.S), 0.4); } },
  { id: 'hgs', dur: 6, run(t, u, c) { const s = c.set('hgs'); c.cam([8 - 8 * u, 27 + 3 * u, 322 - 10 * u], [-2, 72, 0], 45); c.shadow([0, 60, 40], 240); c.post({ con: 1.14, sat: 1.18 }); c.rays(sun(s.S), 0.35); } },
  { id: 'ya', dur: 6, run(t, u, c) { const s = c.set('ya'); c.cam([7 - u, 2.3, 11.5], [0.5, 2.3, -1], 40); c.shadow([0, 2, 0], 11); c.focus([-1, 1, 0], 0.3); const m = c.actor('mannequin'); m.at(1.5, s.cl.height(1.5, 0.6), 0.6).face([6, 1, -8]); c.rays(sun(s.S), 0.4); c.vol('sea', { y: -72, h: 50, scale: 0.006, cover: 0.62, dens: 0.05, far: 2500, ambT: 0xb8b8e8, ambB: 0x6a5a88 }); } },
  { id: 'dong', dur: 6, run(t, u, c) { const s = c.set('dong'); c.cam([-1.2 + u * 0.6, 1.7, -13], [0.4, 4.0, 0], 52); c.shadow([0, 3, -4], 14); c.rays(sun(s.S), 0.28); c.light(0, [0, 3, -1.5], 0xa0dcff, 10); c.mirror(0, 1); c.post({ con: 1.16, shTint: [-0.02, 0.01, 0.035], hiTint: [0.02, 0.01, -0.02] }); } },
  { id: 'pty', dur: 6, run(t, u, c) { const s = c.set('pty'); c.cam([7.5 - u, 1.3, 17], [0.5, 8.2, 0], 50); c.shadow([0, 7, 0], 20); c.rays(sun(s.S), 0.45); } },
  { id: 'tao', dur: 6, run(t, u, c) { c.set('tao', { glow: 0 }); c.cam([0.4, 0.05, 2.5], [0.12, 0.1, 0], 34); c.shadow([0, 0, 0], 1.6); c.focus([0, 0, 0.4], 0.8); } },
  { id: 'tao2', dur: 6, run(t, u, c) { c.set('tao', { glow: 0.95 }); c.cam([0.4, 0.05, 2.5], [0.12, 0.1, 0], 34); c.shadow([0, 0, 0], 1.6); c.focus([0, 0, 0.4], 0.8); c.key({ dir: [-0.75, 0.5, -0.4], int: 1.2 }); c.hemi({ int: 0.15 }); c.fill({ int: 0.25 }); c.light(0, [0, 0, 0.9], 0xff8a40, 1.2); } },
  { id: 'wxs', dur: 6, run(t, u, c) { const s = c.set('wxs'); c.cam([90 - u * 10, 20, 520], [-6, 118, 0], 36); c.shadow([0, 100, 0], 330); } },
  { id: 'hd', dur: 6, run(t, u, c) { c.set('hd'); c.cam([-5, 1.1, 8], [1, 2.3, -4], 46); c.shadow([0, 0, 0], 16); } },
] };
