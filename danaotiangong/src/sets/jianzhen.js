// 天舟舰阵（5-1 5-2 5-3 5-4）：云海之上，绝对的方阵。船头一律朝 +Z；第 0 排船在 z=0，后面的一直排到看不见；悟空在 +Z 一侧。
import * as THREE from 'three';
import { defineSet } from '../engine/registry.js';
import { mat, mesh } from '../engine/mat.js';
import { makeSky } from '../engine/sky.js';
import { V, DEG, lerp, smooth } from '../lib/util.js';
import { Kit, box, lathe, sweep, M4 } from './kit/arch/prim.js';
import { Fleet } from './kit/fleet.js';
import { shipGeo, shipMat, foreRig, BEAK, SM, HOOK } from './kit/ship.js';
import { gongdeng, HANG } from './kit/gongdeng.js';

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
export const PIER = [FINGER[0] - 0.36, FINGER[1] - 2.12, FINGER[2] + 0.12];   // 二郎神脚下：背对着倒下来的船，左手举过头，一根食指顶住喙尖
export const HOOK_NEAR = [0, 8.95, 14.35];                                // 贴脸看的船，灯挂到颔后颈下，让出手指和脸
export const DECK = [10, 62, 90];                                         // 太白坐的船尾甲板

defineSet('jianzhen', function* (stage) {
  const T0 = performance.now(), root = new THREE.Group();
  stage.defEnv('zhen', { top: 0x33486c, mid: 0x46587a, bot: 0x0c1220, soft: [{ dir: MOON, col: 0xe0ecff, int: 9, size: 0.4 }, { dir: [0.9, 0.5, 0.2], col: 0x9fbcf0, int: 3, size: 0.45 }, { dir: [0, 0.1, 1], col: 0xc8d4ea, int: 1.4, size: 0.5 }] });
  const sky = makeSky(stage, { top: 0x030714, mid: 0x2c4468, bot: 0x0a1222, midH: 0.13, stars: 6000, starK: 0.8, starHor: 0.15, seed: 12, sun: { dir: MOON, col: 0xe4eeff, int: 9, size: 0.03, halo: 0.9 }, nebula: { c1: 0x35588a, c2: 0x4a5488, c3: 0xdce8ff, c4: 0x6a80a8, base: 0x010207, band: [-0.5, 1, 0.5], width: 0.34, amount: 0.95, dust: 0.9, scale: 1.6, fill: 0.08, cores: [[-0.42, 0.42, -1, 1, 0.55], [0.8, 0.35, -0.6, 0.5, 0.4]] } });
  root.add(sky.root); const fleet = new Fleet({}); root.add(fleet.root);
  yield;
  // 单艘精模：领头船 / 末尾船
  const SM1 = shipMat(), g2 = new THREE.Group(), hero = mesh(shipGeo(2, { deng: false, fore: false }).build(), SM1); g2.add(hero); root.add(g2);
  yield;
  const foreA = mesh(foreRig(false).build(), SM1), foreB = mesh(foreRig(true).build(), SM1); g2.add(foreA, foreB); // 前帆两份：完好的、倒了一半的，按 wreck 换
  yield;
  // 颔下那枚铜锥能收起来（bare）：5-4 要让指头直接顶在木头上，锥子夹在中间看着像他伸手扶着一盏吊灯。锥子的顶点在网格里是连号的一段，换一份不含它的索引就行
  let bareG = null; const coneless = () => { if (bareG) return bareG; const g = hero.geometry, P = g.attributes.position, B = g.attributes.bake, X = g.index.array; let a = 0; while (a < P.count && !(Math.round(B.getY(a)) === SM.trim && Math.hypot(P.getX(a) - BEAK[0], P.getY(a) - BEAK[1], P.getZ(a) - BEAK[2]) < 0.02)) a++; let b = a; while (b < P.count && Math.round(B.getY(b)) === SM.trim) b++;
    const ix = []; for (let i = 0; i < X.length; i += 3) if (X[i] < a || X[i] >= b) ix.push(X[i], X[i + 1], X[i + 2]); bareG = new THREE.BufferGeometry(); for (const k in g.attributes) bareG.setAttribute(k, g.attributes[k]); bareG.setIndex(new THREE.BufferAttribute(P.count > 65535 ? new Uint32Array(ix) : new Uint16Array(ix), 1)); bareG.boundingSphere = g.boundingSphere?.clone() ?? null; if (!bareG.boundingSphere) bareG.computeBoundingSphere(); return bareG; }, fullG = hero.geometry;
  // 喙下的宫灯：单独一件，船怎么倒它都往下垂，晃多少由导演给
  const DR = 0.27, hd = new THREE.Group(), hdM = shipMat(), dg = mesh(gongdeng(DR).build(), hdM); dg.position.y = -HANG * DR; hd.add(dg); root.add(hd); SM1.userData.u.uLampK.value = 0.42;
  yield;
  // 太白的船尾甲板
  const kit = new Kit({ ship: SM1 }), bx = (w, h, d, x, y, z, m, b = 0.03) => kit.put('ship', box(w, h, d, b, m), M4(x, y, z));
  bx(7.4, 0.4, 7, 0, -0.2, 0, SM.deck); for (const s of [1, -1]) { bx(0.22, 0.22, 7, s * 3.6, 0.72, 0, SM.trim); for (let i = 0; i < 6; i++) bx(0.16, 0.7, 0.16, s * 3.6, 0.35, -3.3 + i * 1.3, SM.rope); }
  bx(7.4, 0.22, 0.22, 0, 0.62, -3.4, SM.trim); for (let i = 0; i < 7; i++) bx(0.12, 0.6, 0.12, -3.3 + i * 1.1, 0.3, -3.4, SM.rope);
  yield;
  // 太白坐的军鼓（深蓝漆木、铜箍、一圈描金云、蒙皮边上一圈铜钉）、两根挑着宫灯的灯杆
  const la = (p, m, x, y, z, n = 20) => kit.put('ship', lathe(p, n, { mode: m }), M4(x, y, z));
  const TH = 0.40, DZ = -0.52; {
    const pr = [[0.395, 0.0], [0.425, 0.06], [0.450, 0.13], [0.458, 0.20], [0.450, 0.27], [0.425, 0.34], [0.395, TH]], g = lathe(pr, 56, { mode: SM.drum, sharp: 80 }); for (let i = 0; i < g.count; i++) { g.u[i * 2 + 1] /= g.b[i * 4 + 3]; g.b[i * 4 + 2] = 0; } kit.put('ship', g, M4(0, 0, DZ));
    const h = lathe([[0.001, TH + 0.012], [0.20, TH + 0.012], [0.34, TH + 0.010], [0.392, TH + 0.002], [0.408, TH - 0.02]].reverse(), 56, { mode: SM.drum, sharp: 80 }); for (let i = 0; i < h.count; i++) { h.u[i * 2] = h.p[i * 3]; h.u[i * 2 + 1] = h.p[i * 3 + 2]; h.b[i * 4 + 2] = 1; } kit.put('ship', h, M4(0, 0, DZ));
    for (const [y, r] of [[0.075, 0.432], [TH - 0.075, 0.432], [0.012, 0.404]]) la([[r - 0.01, -0.016], [r + 0.012, -0.013], [r + 0.017, 0], [r + 0.012, 0.013], [r - 0.01, 0.016]], SM.trim, 0, y, DZ, 56);
    const ding = lathe([[0.012, 0], [0.011, 0.006], [0.006, 0.011], [0.001, 0.012]], 8, { mode: SM.trim }); for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; for (const y of [TH - 0.035, 0.040]) kit.put('ship', ding, new THREE.Matrix4().makeTranslation(Math.sin(a) * 0.408, y, DZ + Math.cos(a) * 0.408).multiply(new THREE.Matrix4().makeRotationY(a)).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2))); }
    for (let i = 0; i < 4; i++) { const a = 0.95 + (i / 4) * Math.PI * 2, o = V(Math.sin(a) * 0.462, 0.215, DZ + Math.cos(a) * 0.462), t = V(Math.cos(a), 0, -Math.sin(a)); kit.put('ship', lathe([[0.034, 0], [0.036, 0.012], [0.020, 0.024], [0.001, 0.026]], 14, { mode: SM.trim }), new THREE.Matrix4().makeTranslation(o.x, o.y, o.z).multiply(new THREE.Matrix4().makeRotationY(a)).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2))); kit.put('ship', sweep(Array.from({ length: 6 }, (_, k) => [Math.cos(k / 6 * Math.PI * 2) * 0.007, Math.sin(k / 6 * Math.PI * 2) * 0.007]), Array.from({ length: 19 }, (_, k) => { const b = (k / 18) * Math.PI * 2; return o.clone().addScaledVector(t, Math.sin(b) * 0.042).add(V(Math.sin(a) * 0.022, -0.042 + Math.cos(b) * 0.042, Math.cos(a) * 0.022)); }), { mode: SM.trim, up: V(Math.sin(a), 0, Math.cos(a)) })); } }
  const RG = (r, n = 10) => Array.from({ length: n }, (_, i) => [Math.cos((i / n) * Math.PI * 2) * r, Math.sin((i / n) * Math.PI * 2) * r]), LR = 0.21;
  for (const s of [1, -1]) { const X = s * 3.25, Z = -3.1; la([[0.15, 0], [0.17, 0.05], [0.12, 0.10], [0.13, 0.17], [0.07, 0.24], [0.05, 0.30], [0.045, 2.30], [0.075, 2.33], [0.045, 2.38], [0.001, 2.52]], SM.trim, X, 0, Z, 24);
    // 灯杆挑出一枝卷头的梁，灯挂在卷头下
    const L = []; for (let i = 0; i <= 26; i++) { const u = i / 26, a = -Math.PI / 2 + u * Math.PI * 1.55, r = 0.30 * (1 - 0.35 * u); L.push(V(X - s * (0.42 - Math.cos(a) * -0.0 + (u < 0.5 ? (u - 0.5) * 0.84 : Math.sin((u - 0.5) * Math.PI * 1.6) * 0.17)), 2.24 + 0.30 * Math.sin(Math.min(1, u * 1.5) * Math.PI * 0.5) - Math.max(0, u - 0.66) * 0.55, Z)); }
    kit.put('ship', sweep(RG(0.024), L, { mode: SM.trim })); const e = L[L.length - 1]; kit.put('ship', gongdeng(LR), M4(e.x, e.y - HANG * LR + 0.01, e.z)); }
  const deck = kit.done('deck'); deck.position.set(...DECK); root.add(deck);
  yield;
  // 二郎神的石台
  const pier = mesh(new THREE.BoxGeometry(16, 3, 26), mat({ color: 0x2a3038, roughness: 0.4, uniforms: { uMatte: { value: 0 } }, decl: 'uniform float uMatte;', surf: `s.rim=0.; vec2 q=abs(fract(wp.xz*.5)-.5); float e=smoothstep(.47,.5,max(q.x,q.y)); s.col*=(.7+.5*vnoise(wp*2.))*(1.-.6*e); s.h=-e*.004; s.rough=mix(.28+.3*vnoise(wp*3.),.85,uMatte); s.col*=1.-.45*uMatte;` }), { pos: [PIER[0], PIER[1] - 1.5, PIER[2] + 7] }); root.add(pier);
  let O;
  const set = {
    root, look: LOOK, sky, fleet, hero: g2, deck,
    anchors: { lead: V(LEAD[0], LEAD[1], LEAD[2]), leadBeak: V(LEAD[0], LEAD[1] + BEAK[1], LEAD[2] + BEAK[2]), finger: V(...FINGER), pier: V(...PIER), deck: V(...DECK) }, cams: {
      '5-1': { a: { p: [10, 66, -560], l: [10, 67, -620], fov: 40 }, b: { p: [0.4, 62.2, 91], l: [2.4, 64.4, 31], fov: 40 } },
      '5-2': { a: { p: [6.5, 62.6, 85], l: [0.2, 61.6, 76], fov: 38 }, top: { p: [0, 2450, 34.01], l: [0, 0, 34], up: [0, 0, -1], fov: 40 } },
      '5-3': { p: [DECK[0] + 0.3, DECK[1] + 1.15, DECK[2] + 6.4], l: [DECK[0] - 0.1, DECK[1] + 1.02, DECK[2]], fov: 25 },
      // hold 贴地仰拍：整颗龙头、断帆、人、狗、石台都在；low 只看靴子；up 落幅：脸、指尖、铜锥、一排獠牙和一只龙眼
      '5-4': { hold: { p: [PIER[0] + 2.6, PIER[1] + 0.12, PIER[2] + 5.6], l: [PIER[0] + 0.9, PIER[1] + 2.5, PIER[2] - 0.6], fov: 50 }, low: { p: [PIER[0] + 1.5, PIER[1] + 0.22, PIER[2] + 3.2], l: [PIER[0] + 0.2, PIER[1] + 0.62, PIER[2]], fov: 34 }, up: { p: [PIER[0] + 1.62, PIER[1] + 0.86, PIER[2] + 2.2], l: [PIER[0] + 0.62, PIER[1] + 2.42, PIER[2] - 0.12], fov: 41 }, side: { p: [PIER[0] + 4, PIER[1] + 0.4, PIER[2] + 3], l: [PIER[0] + 1, PIER[1] + 9, PIER[2] - 12], fov: 46 } },
    },
    reset() { fleet.reset(); O = { hero: null, heroLean: 0, heroLamp: 0.42, swing: [0, 0], heroDir: [0, 1], deck: false, pier: false, heroScale: null, wreck: null, hook: null, haze: null, disc: null, heroFill: null, heroEye: null, bare: false, pierMatte: 0 /* 石台收光 0..1：推近看脸时，地上那滩反光不许比脸还亮 */ }; },
    set(q, c) { const f = {}; for (const k in q) if (k in O) { if (q[k] !== undefined) O[k] = q[k]; } else f[k] = q[k]; if (O.deck) f.dull ??= 0.85, f.shy ??= [DECK[0], DECK[1] + 0.85, DECK[2] - 0.2, 0.42], f.lamp ??= 0.5, f.trail = Math.min(f.trail ?? 0, 5); /* 太白那一镜，后面的船是背景板：不反光、灯减半、拖痕缩短，灯落到他头边就熄 */ fleet.set(f);
      if (O.pier && c) c.light(3, [FINGER[0] - 7.2, FINGER[1] + 6.4, FINGER[2] - 3.2], 0xdce8ff, 72, 20); // 从船头左上后方打来的一盏冷白，把龙头从船帆里剪出来（占用 3 号灯，镜头里再叫 c.light(3) 就归镜头）
    },
    commit() {
      g2.visible = !!O.hero; SM1.userData.u.uLampK.value = O.heroLamp; deck.visible = O.deck; pier.visible = O.pier; pier.material.userData.u.uMatte.value = O.pierMatte;
      // 有石台的那一镜（5-4）是贴脸看的：船放大到 K 倍，绕着颔下那个尖放，所以受力点、机位、人都不用动；前帆换成倒了一半的，船身往后沉进天色里
      const K = O.heroScale ?? (O.pier ? 1.5 : 1), wr = O.wreck ?? O.pier; foreA.visible = !wr; foreB.visible = !!wr; { const G = O.bare ? coneless() : fullG; if (hero.geometry !== G) hero.geometry = G; }
      if (O.hero) { const p = O.hero === true ? LEAD : O.hero, a = O.heroLean * DEG, d = O.heroDir, l = Math.hypot(...d) || 1; g2.quaternion.setFromAxisAngle(new THREE.Vector3(d[1] / l, 0, -d[0] / l), a); g2.position.set(...BEAK).multiplyScalar(1 - K).applyQuaternion(g2.quaternion).add(V(...p)); g2.scale.setScalar(K); }
      { const z = O.haze ?? (O.pier ? 0.6 : 0), u = SM1.userData.u.uHaze.value; u.set(0.085, 0.128, 0.205, z); SM1.userData.u.uNear.value.set(0, 0, O.heroFill ?? (O.pier ? 0.42 : O.deck ? 0 : 0.35), O.heroEye ?? (O.pier ? 0.42 : 0)); }
      hd.visible = !!O.hero; if (O.hero) { g2.updateMatrix(); hd.position.set(...(O.hook || (O.pier ? HOOK_NEAR : HOOK))).applyMatrix4(g2.matrix); hd.rotation.set(O.swing[0] * DEG, 0, O.swing[1] * DEG); hdM.userData.u.uLampK.value = O.heroLamp; }
      // 月亮的圆盘只在飞到船阵上空时才露：从阵前往里看，它会被船帆切成一块锯齿状的死白斑。月色（光晕、主光）照旧
      { const D = O.disc ?? smooth((stage.camPos.y - (fleet.o.layers[1] + 1) * 27 + 10) / 30); sky.u.uSunSize.value = 0.03 * Math.max(D, 0.0001); sky.u.uHalo.value = lerp(0.35, 0.9, D); }
      fleet.commit(stage);
    },
  };
  console.log(`# 构建 jianzhen ${(performance.now() - T0).toFixed(0)} ms`); return set;
});
