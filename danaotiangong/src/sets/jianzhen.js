// 天舟舰阵（5-1 5-2 5-3 5-4）：云海之上，绝对的方阵。船头一律朝 +Z；第 0 排船在 z=0，后面的一直排到看不见；悟空在 +Z 一侧。
import * as THREE from 'three';
import { defineSet } from '../engine/registry.js';
import { mat, mesh } from '../engine/mat.js';
import { makeSky } from '../engine/sky.js';
import { V, DEG } from '../lib/util.js';
import { Kit, box, lathe, M4 } from './kit/arch/prim.js';
import { Fleet } from './kit/fleet.js';
import { shipGeo, shipMat, BEAK, SM } from './kit/ship.js';

const MOON = [-0.42, 0.34, -1];
export const LOOK = {
  key: { dir: MOON, col: 0xd4e2ff, int: 3.4 }, fill: { dir: [0.5, 0.35, 0.8], col: 0x6c86b4, int: 0.45 }, hemi: { sky: 0x6f8cb8, gnd: 0x20283a, int: 0.42 }, env: { id: 'zhen', k: 0.6 },
  fog: { col: 0x101a2e, sun: [0.46, 0.58, 0.74], dir: [-0.2, 0.1, -1], dens: 0.0019, hk: 0, hy: 0, max: 0.96 }, rim: { col: 0xcfe0ff, int: 0.8, dir: [0, 0.5, -1], p: 3 }, bg: 0x050a16,
  post: { exposure: 1.1, bloom: 0.75, bloomThr: 0.9, bloomWide: 0.6, sat: 1.0, con: 1.12, vig: 0.42, shTint: [-0.005, 0.0, 0.02] },
};
export const SEA = { y: -86, h: 46, size: 46, far: 3000, cover: 0.86, lit: 0xa8bcd8, ambT: 0x3a5278, ambB: 0x10192e, amb: 0.7 };
/** 领头船（5-1 5-2）、末尾船（5-4）停的格子；二郎神的石台 */
export const LEAD = [0, 54, 34], LAST = [0, 54, 34], REST = 35;   // REST：末尾船被抵住时前倾的角度
const leanPt = (p, a) => { const c = Math.cos(a * DEG), s = Math.sin(a * DEG); return [p[0], p[1] * c - p[2] * s, p[2] * c + p[1] * s]; };
const bk = leanPt(BEAK, REST); export const FINGER = [LAST[0] + bk[0], LAST[1] + bk[1], LAST[2] + bk[2]]; // 喙尖停住的世界坐标＝手指抵住的点
export const PIER = [FINGER[0] - 0.3, FINGER[1] - 1.72, FINGER[2] + 0.5];   // 二郎神脚下
export const DECK = [10, 62, 90];                                         // 太白坐的船尾甲板

defineSet('jianzhen', (stage) => {
  const T0 = performance.now(), root = new THREE.Group();
  stage.defEnv('zhen', { top: 0x33486c, mid: 0x46587a, bot: 0x0c1220, soft: [{ dir: MOON, col: 0xe0ecff, int: 9, size: 0.4 }, { dir: [0.9, 0.5, 0.2], col: 0x9fbcf0, int: 3, size: 0.45 }, { dir: [0, 0.1, 1], col: 0xc8d4ea, int: 1.4, size: 0.5 }] });
  const sky = makeSky(stage, { top: 0x030714, mid: 0x2c4468, bot: 0x0a1222, midH: 0.13, stars: 6000, starK: 0.8, starHor: 0.15, seed: 12, sun: { dir: MOON, col: 0xe4eeff, int: 9, size: 0.03, halo: 0.9 }, nebula: { c1: 0x35588a, c2: 0x4a5488, c3: 0xdce8ff, c4: 0x6a80a8, base: 0x010207, band: [-0.5, 1, 0.5], width: 0.34, amount: 0.95, dust: 0.9, scale: 1.6, fill: 0.08, cores: [[-0.42, 0.42, -1, 1, 0.55], [0.8, 0.35, -0.6, 0.5, 0.4]] } });
  root.add(sky.root); const fleet = new Fleet({}); root.add(fleet.root);
  // 单艘精模：领头船 / 末尾船
  const SM1 = shipMat(), g2 = new THREE.Group(), hero = mesh(shipGeo(2).build(), SM1); g2.add(hero); root.add(g2); SM1.userData.u.uLampK.value = 0.42;
  // 太白的船尾甲板
  const kit = new Kit({ ship: SM1 }), bx = (w, h, d, x, y, z, m, b = 0.03) => kit.put('ship', box(w, h, d, b, m), M4(x, y, z));
  bx(7.4, 0.4, 7, 0, -0.2, 0, SM.deck); for (const s of [1, -1]) { bx(0.22, 0.22, 7, s * 3.6, 0.72, 0, SM.trim); for (let i = 0; i < 6; i++) bx(0.16, 0.7, 0.16, s * 3.6, 0.35, -3.3 + i * 1.3, SM.rope); }
  bx(7.4, 0.22, 0.22, 0, 0.62, -3.4, SM.trim); for (let i = 0; i < 7; i++) bx(0.12, 0.6, 0.12, -3.3 + i * 1.1, 0.3, -3.4, SM.rope);
  // 风火轮搁浅的木墩、两盏船尾灯、一根斜挑的旗杆
  const la = (p, m, x, y, z, n = 20) => kit.put('ship', lathe(p, n, { mode: m }), M4(x, y, z));
  la([[0.27, 0], [0.30, 0.05], [0.24, 0.1], [0.22, 0.2], [0.24, 0.29], [0.30, 0.34], [0.31, 0.4], [0.001, 0.4]], SM.deck, 0, 0, -0.78, 28); la([[0.24, 0.12], [0.265, 0.14], [0.24, 0.16]], SM.trim, 0, 0, -0.78, 28);
  for (const s of [1, -1]) { la([[0.14, 0], [0.16, 0.1], [0.07, 0.2], [0.055, 1.9], [0.1, 1.96], [0.001, 2.0]], SM.trim, s * 3.3, 0, -3.2); la([[0.001, 1.98], [0.2, 2.02], [0.24, 2.2], [0.24, 2.42], [0.18, 2.56], [0.001, 2.6]], SM.lamp, s * 3.3, 0, -3.2); la([[0.34, 2.56], [0.12, 2.72], [0.03, 2.95], [0.001, 3.1]], SM.trim, s * 3.3, 0, -3.2); }
  const deck = kit.done('deck'); deck.position.set(...DECK); root.add(deck);
  // 二郎神的石台
  const pier = mesh(new THREE.BoxGeometry(16, 3, 26), mat({ color: 0x2a3038, roughness: 0.4, surf: `s.rim=0.; vec2 q=abs(fract(wp.xz*.5)-.5); float e=smoothstep(.47,.5,max(q.x,q.y)); s.col*=(.7+.5*vnoise(wp*2.))*(1.-.6*e); s.h=-e*.004; s.rough=.28+.3*vnoise(wp*3.);` }), { pos: [PIER[0], PIER[1] - 1.5, PIER[2] + 7] }); root.add(pier);
  let O;
  const set = {
    root, look: LOOK, sky, fleet, hero: g2, deck,
    anchors: { lead: V(LEAD[0], LEAD[1], LEAD[2]), leadBeak: V(LEAD[0], LEAD[1] + BEAK[1], LEAD[2] + BEAK[2]), finger: V(...FINGER), pier: V(...PIER), deck: V(...DECK) }, cams: {
      '5-1': { a: { p: [10, 66, -560], l: [10, 67, -620], fov: 40 }, b: { p: [0.4, 62.2, 91], l: [2.4, 64.4, 31], fov: 40 } },
      '5-2': { a: { p: [6.5, 62.6, 85], l: [0.2, 61.6, 76], fov: 38 }, top: { p: [0, 2450, 34.01], l: [0, 0, 34], up: [0, 0, -1], fov: 40 } },
      '5-3': { p: [DECK[0] + 0.3, DECK[1] + 1.15, DECK[2] + 6.4], l: [DECK[0] - 0.1, DECK[1] + 1.02, DECK[2]], fov: 25 },
      '5-4': { hold: { p: [FINGER[0] + 0.5, FINGER[1] - 0.1, FINGER[2] + 0.95], l: [...FINGER], fov: 27 }, low: { p: [PIER[0] + 1.5, PIER[1] + 0.22, PIER[2] + 3.2], l: [PIER[0] + 0.2, PIER[1] + 0.25, PIER[2]], fov: 34 }, up: { p: [PIER[0] + 1.5, PIER[1] + 0.22, PIER[2] + 3.2], l: [PIER[0] - 0.1, PIER[1] + 1.55, PIER[2]], fov: 34 } },
    },
    reset() { fleet.reset(); O = { hero: null, heroLean: 0, heroLamp: 0.42, heroDir: [0, 1], deck: false, pier: false }; },
    set(q, c) { const { hero, heroLean, heroLamp, heroDir, deck, pier, ...f } = q; for (const [k, v] of Object.entries({ hero, heroLean, heroLamp, heroDir, deck, pier })) if (v !== undefined) O[k] = v; fleet.set(f); },
    commit() {
      g2.visible = !!O.hero; SM1.userData.u.uLampK.value = O.heroLamp; deck.visible = O.deck; pier.visible = O.pier;
      if (O.hero) { const p = O.hero === true ? LEAD : O.hero, a = O.heroLean * DEG, d = O.heroDir, l = Math.hypot(...d) || 1; g2.position.set(...p); g2.quaternion.setFromAxisAngle(new THREE.Vector3(d[1] / l, 0, -d[0] / l), a); }
      fleet.commit(stage);
    },
  };
  console.log(`# 构建 jianzhen ${(performance.now() - T0).toFixed(0)} ms`); return set;
});
