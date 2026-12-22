// 凌霄殿：白金与象牙白，正对称。原点 = 御座正前方那块地砖；-z 深处是御座与圆窗，+z 是殿门。单位米。
import * as THREE from 'three';
import { defineSet } from '../engine/registry.js';
import { mesh, fx } from '../engine/mat.js';
import { makeSky } from '../engine/sky.js';
import { Kit } from './kit/arch.js';
import { at, clamp, smooth, lerp, hash, rng, wob, TAU } from '../lib/util.js';
import { D, LX, lxMats } from './kit/lx_mats.js';
import { dais, throne, floor, tileGeo, tileBits, columns, columnTops, shell, moon, shards, daisFront, farTree } from './kit/lx_hall.js';
import { exterior } from './kit/lx_wai.js';
import { lamps, worlds } from './kit/lamp.js';
import { snag } from './kit/branch.js';
import { tinyKid } from './kit/yinhe.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
/** 复用机位：正面正对称，视平线略低于御座。3-1、3-4、5-11、6-8 用同一份 */
export const DIAN_A = { p: [0, 2.15, 20], l: [0, 5.75, -22], fov: 30.5 };
export const HALL = D;
/** 挥A：相对“站定的人”的偏移（人面朝 +z、脚底为原点）。50mm 感，正面中近景，略低于眼，微微偏向他举起的右手一侧 */
export const HUI_A = { p: [-0.62, 1.02, 4.35], l: [-0.10, 1.22, 0], fov: 19 };
/** 把挥A套到任意站位：pos 脚底，yaw 人的朝向（弧度，0 = 朝 +z） */
export const huiA = (pos, yaw = 0, k = HUI_A) => { const s = Math.sin(yaw), c = Math.cos(yaw), R = ([x, y, z]) => [pos[0] + x * c + z * s, pos[1] + y, pos[2] - x * s + z * c]; return { p: R(k.p), l: R(k.l), fov: k.fov }; };
/**
 * 被顶飞的地砖：t0 顶开，飞起、落地、像铜钱一样滴溜溜转，越转越急越低，tEnd 停住。返回 set 的 tile 参数。
 * to 落点 [x,z]；up 飞多高（主片封顶八九十公分：再高就擦着玉帝的衣摆过了）
 * 砖一顶开就裂成三片：sh[0] 最大的一片落在 to，滴溜溜转到 tEnd（声音对着它）；另外两片往左右翻出去，3-1 落在地上不动，使大劲的那次（up > 2，5-11）直接飞出画外
 */
export function tileToss(t, t0, tEnd, { to = [1.9, 2.3], up = 1.7, air = 0.75 } = {}) {
  if (t < t0) return { up: 0 }; const x = t - t0, k = clamp(x / air), w = clamp((x - air) / Math.max(0.1, tEnd - t0 - air)), hard = up > 2, h = Math.min(up, 0.86), out3 = (v) => 1 - (1 - v) ** 1.5; // 横着走得先快后慢：趁还没升高就让开正中
  const main = k < 1 ? { k: out3(k), x: to[0] * out3(k), z: to[1] * k, y: 4 * h * k * (1 - k), ax: 0.6, tilt: 0.5 * Math.sin(k * Math.PI * 0.5) + k * Math.PI * 2, yaw: 0 } : { k: 1, x: to[0], z: to[1], y: 0, ax: 0.6 + 34 * (1 - Math.pow(1 - w, 0.45)), tilt: 0.5 * Math.pow(1 - w, 0.75), yaw: 2.2 * w };
  const fling = (p, T, H, turn, ax, yaw) => { const v = clamp(x / T), s = clamp((x - T) / 0.32), e = out3(v); return { k: e, x: p[0] * (e + 0.10 * (1 - (1 - s) ** 2)), z: p[1] * (e + 0.10 * (1 - (1 - s) ** 2)), y: 4 * H * v * (1 - v) + (s > 0 ? 0.16 * 4 * s * (1 - s) : 0), ax, tilt: v < 1 ? turn * Math.PI * 2 * v : 0.35 * Math.sin(s * Math.PI) * (1 - s), yaw: yaw * (e + 0.3 * s), out: hard && v >= 1 }; };
  const sh = hard ? [main, fling([11.5, 7.5], 0.80, 3.1, 2, 1.1, 1.5), fling([-12, 6.0], 0.86, 3.3, -2, 2.2, -2)] : [main, fling([1.95, 0.75], 0.62, 1.05, 1, 1.2, 1.1), fling([1.35, -2.1], 0.70, 0.80, -1, 2.5, -1.6)];
  return { up: 1, sh, crumb: x, force: hard ? 1.7 : 1 };
}

// —— 上千盏灯：先撒点，再按殿A的取景筛一遍：中央给圆窗和御座让出一个拱，两侧垂得低，聚成一条倒悬的光河
function layout(n = 1240) {
  const R = rng(1204), out = [], tan = Math.tan((DIAN_A.fov * Math.PI) / 360), cam = DIAN_A.p, pit = Math.atan2(DIAN_A.l[1] - cam[1], cam[2] - DIAN_A.l[2]);
  for (let g = 0; out.length < n && g < 90000; g++) {
    const st = Math.floor(R() * 15) - 7, z = lerp(-20.8, 17, R()), x = st * 1.02 + Math.sin(z * 0.33 + st * 1.9) * 0.42 + (R() - 0.5) * 0.8, ax = Math.abs(x); if (ax > 7.75) continue;
    // 河床：离殿门近的低，越往圆窗越高；两侧低、中间拱起；再叠一道长浪
    const lo = 5.9 + 5.6 * smooth((10 - z) / 27) + 2.2 * (1 - (ax / 7.7) ** 2) + 0.9 * Math.sin(z * 0.5 + 1.0) - 1.7 * smooth((ax - 5.5) / 2.2), y = lo + Math.pow(R(), 2.1) * 6.5; if (y > 18.2) continue;
    const d = cam[2] - z; if (d > 6) { const sy = Math.tan(Math.atan2(y - cam[1], d) - pit) / tan, sx = x / d / tan / 2.2; if (sy < 0.80 - 1.35 * sx * sx - 6 * sx ** 4) continue; }
    let ok = true; for (let i = 0; i < out.length; i++) { const p = out[i].p; if ((p[0] - x) ** 2 + (p[1] - y) ** 2 + (p[2] - z) ** 2 < 0.42) { ok = false; break; } } if (!ok) continue;
    const c = R(); out.push({ p: [x, y, z], s: 0.15 + 0.14 * Math.pow(R(), 2), tint: c < 0.66 ? 0xfff3dc : c < 0.85 ? 0xdceeee : 0xffe3dc, k: 2.1, len: 0, w: 0 });
  }
  return out;
}

/** 7-1 的后退：离窗的距离按指数拉开，看上去是匀速、极慢的后退。k 0..1；先穿过整条中轴，从殿门退出去，再升起来 */
export function pullBack(k) { const d0 = 4.2, d = d0 * Math.pow(230 / d0, clamp(k)), z = -22.1 + d, y = 3.55 + 4.7 * smooth((z + 17.9) / 15) + 2.2 * smooth(z / 24) + 40 * smooth((z - 27) / 190), o = smooth((z - 30) / 130), pit = 0.02 + 0.07 * smooth((z + 17) / 14) - 0.03 * o; return { p: [0, y, z], l: [-17 * o, y - 100 * pit, z - 100], fov: 40 }; }

defineSet('lingxiao', function* (stage) {
  const T0 = performance.now(), root = new THREE.Group(); root.name = 'lingxiao'; const mats = lxMats(), hall = new THREE.Group(); root.add(hall);
  stage.defEnv('lingxiao', { top: 0xd9d2c4, mid: 0xb8b0a2, bot: 0x6a6258, soft: [{ dir: [0.9, 0.25, 0.1], col: 0xfff6e6, int: 3.2, size: 0.5 }, { dir: [-0.9, 0.25, 0.1], col: 0xfff6e6, int: 3.2, size: 0.5 }, { dir: [0, 1, 0.1], col: 0xffffff, int: 3.5, size: 0.4 }, { dir: [0, 0.2, -1], col: 0x10162c, int: 1, size: 0.5 }] });
  stage.defEnv('lingxiaoNight', { top: 0x1a2038, mid: 0x141a30, bot: 0x0a0a10, soft: [{ dir: [0, 0.2, -1], col: 0x9fb8ff, int: 1.6, size: 0.35 }] });
  yield;
  const k = new Kit(mats); floor(k); dais(k); throne(k); shell(k); moon(k); yield; hall.add(k.done('lx')); yield; const drg = columns(hall);
  yield;
  const tile = tileGeo(), bits = tileBits(); hall.add(tile, bits.root);
  const items = layout();
  yield;
  // 近看得见断枝的（河面最低的那一批）用中模，其余用远模：三角省下八成
  const low = new Set(items.map((o, i) => [o.p[1] - 0.12 * Math.abs(o.p[2] + 3), i]).sort((a, b) => a[0] - b[0]).slice(0, 64).map((o) => o[1])), rest = items.map((_, i) => i).filter((i) => !low.has(i)), G = [[...low], rest.filter((i) => i % 2), rest.filter((i) => !(i % 2))];
  const Ls = G.map((ids, j) => lamps({ items: ids.map((i) => items[i]), twig: true, cone: false, detail: j ? 0 : 1 })); for (const l of Ls) hall.add(l.root);
  yield;
  // 6-5 的灯柄近景：左前柱旁那一小簇换成特写模（near:1 才显示，平时不占面）
  const NEAR = V(-5.95, 7.35, 4.6), EYE = V(-4.17, 6.58, 2.28), AIM = V(-5.72, 7.55, 4.5).sub(EYE).normalize(), eyeTo = V(0, 0, 0);
  // 只挑镜头前的：同在一簇里的，加上镜头看得见、占画面超过两成高的那些。每颗都把桃沟转过来、歪一点，颜色换成真桃的淡色（白里透粉、青里透红），不再是一个个玻璃球
  const hero = items.map((_, i) => i).filter((i) => { eyeTo.set(...items[i].p).sub(EYE); const d = eyeTo.length(), a = Math.acos(eyeTo.dot(AIM) / d); return a < 0.47 && items[i].s / d > 0.0195; }), isHero = new Set(hero);
  const HT = { 0xfff3dc: [0xffe8bc, 0xffe2c0, 0xfff0cc], 0xdceeee: [0xfff0c4, 0xf6ecc4], 0xffe3dc: [0xffd0cc, 0xffd8d2] }, Lh = lamps({ items: hero.map((i, j) => { const o = items[i], q = HT[o.tint]; return { ...o, tint: q[j % q.length], k: 1.42, face: EYE.toArray(), turn: (j % 2 ? 1 : -1) * (0.34 + 0.38 * hash(i * 1.3)), tilt: [(hash(i * 2.1) - 0.5) * 0.36, (hash(i * 3.7) - 0.5) * 0.36] }; }), twig: true, cone: false, detail: 2, lod: false }); Lh.mats.body.uniforms.uMu.value = 1; hall.add(Lh.root); Ls.push(Lh); G.push(hero);
  yield;
  // 座底下那盏最大的灯：平时垫在白玉里，6-7 里走在最前
  const big = lamps({ items: [{ p: [0, D.ht + 0.12, D.zt - 0.1], s: 0.46, tint: 'bai' }], twig: true, cone: false, detail: 2 }); hall.add(big.root);
  yield;
  const wai = exterior(), ext = wai.root; ext.visible = false; root.add(ext); // 外形
  yield;
  // 倒影那一遍不画盘龙、近景灯和一半远灯：只挂在 1 号图层，主相机看得见，镜像相机看不见
  stage.camera.layers.enable(1);
  const S = shards(); hall.add(S.m); S.m.visible = false;
  yield;
  // 窗外（可替换层）：先用星云与银河顶着，银河树工种的树好了以后挂到 e.outside 里，把 sky 关掉即可
  const outside = new THREE.Group(); outside.name = 'outside'; root.add(outside);
  yield;
  const sky = makeSky(stage, { top: 0x04060f, mid: 0x0b1430, bot: 0x04050b, gain: 0.8, stars: 9000, starK: 1.25, seed: 9, nebula: { seed: 21, c1: 0x24406e, c2: 0x3c4a78, c3: 0xe8e4dc, c4: 0x232c46, base: 0x03050c, band: [0.34, 1, 0.28], width: 0.3, dust: 0.75, scale: 1.7, cores: [[-0.12, 0.2, -1, 1.1, 0.34], [0.3, 0.05, -1, 0.5, 0.3], [0.12, 1, -0.25, 1.1, 0.7]] }, nebK: 0.5 }); outside.add(sky.root); const tree = farTree(); outside.add(tree.root);
  for (const o of [...drg, Ls[0].root, Ls[2].root, Lh.root, big.root, tree.root]) o.traverse((x) => x.layers.set(1));
  yield;
  // 6-9 窗边：从窗外伸进来的断枝、他还回去的那颗桃、桃光尽头的小岛
  //   从右上方画外的大枝上折下来的一截：粗端一直伸出圆窗、伸出画外，细端撕开参差的木茬。桃柄挂在梢头往里两拃的地方（branchTip），茬口再往前探 0.24 米
  const zhi = snag({ pts: [[12.6, 15.4, -33.4], [10.4, 11.7, -30.9], [8.1, 8.9, -28.4], [6.0, 7.75, -26.9], [4.45, 6.25, -25.5], [2.95, 5.62, -24.55], [2.05, 4.86, -23.85], [1.30, 4.62, -23.32], [0.60, 4.18, -22.84], [0.37, 4.13, -22.70]], radii: [0.50, 0.42, 0.33, 0.25, 0.195, 0.145, 0.115, 0.088, 0.062, 0.054], seed: 7, tao: [0.58, 3.98, -22.83],
    forks: [{ u: 0.60, d: [-0.75, 0.50, 0.2], len: 2.3, r0: 0.070, bend: 0.35 }, { u: 0.745, d: [-0.10, -0.75, -0.45], len: 1.25, r0: 0.050, bend: 0.35 }, { u: 0.875, d: [-0.62, 0.62, 0.15], len: 0.85, r0: 0.036, bend: 0.30 }, { u: 0.945, d: [-0.25, 0.9, 0.2], len: 0.20, r0: 0.030, snap: true }, { u: 0.977, d: [-0.50, 0.25, 0.85], len: 0.17, r0: 0.018, snap: true }, { u: 0.970, d: [-0.55, -0.30, -0.80], len: 0.30, r0: 0.014, bend: 0.45 }] }); outside.add(zhi.root); // 末两根是给 6-9 近景的：从底下仰看时枝身两侧各露一根，才不像一条光溜溜的管子
  const TAO = [0.0, 3.36, -22.80], tao = lamps({ items: [{ p: TAO, s: 0.085, tint: 0xffe6bc, len: 46, w: 3.6 }], twig: false, cone: true, detail: 2 }); outside.add(tao.root);
  const isle = worlds({ items: [{ p: [TAO[0], TAO[1] - 46.4, TAO[2]], kind: 'dao', s: 3.5, seed: 1, yaw: -0.35, tint: 'bai' }], detail: 1 }), kid = tinyKid(); kid.root.position.set(TAO[0] + 0.98, TAO[1] - 46.30, TAO[2] + 1.18); kid.root.scale.setScalar(0.46); outside.add(isle.root, kid.root);
  for (const x of [zhi, tao, isle]) { const f = { value: new THREE.Vector4(0, 0, 0, 1) }; x.root.traverse((q) => { if (q.material?.uniforms?.uFogK) q.material.uniforms.uFogK = f; else if (q.material?.userData?.u) q.material.userData.u.uFogK = f; }); }
  const order = items.map((o, i) => ({ i, d: Math.hypot(o.p[0], o.p[2] - D.dz) + (D.hc - o.p[1]) * 0.6 + hash(i) * 3 })).sort((a, b) => a.d - b.d); const rank = new Float32Array(items.length); order.forEach((o, j) => (rank[o.i] = j / items.length));

  const st = {}, def = { lamps: 1, flow: 0, sway: 0, seatLamp: 1, tile: 0, broken: 0, dark: 0, wind: 0, glow: 1, lampK: 1, halo: 1, big: 0, roof: 0, lantern: 0, tree: 0.7, cut: 0, treeK: 1, cone: 0.6, zhi: 0, tao: null, isle: -1, home: 1, near: 0, zhiAt: null, shards: 1, skyRot: 0 }; // zhiAt { d:[x,y,z] 挪多远, yaw 绕梢头转多少弧度 }；shards 0 = 不要悬着的碎片；skyRot 转动窗外的星空
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), P = V(0, 0, 0), sc = V(1, 1, 1);
  const apply = (c) => {
    const t = c.T, br = clamp(st.broken), n = clamp(st.dark);
    LX.uCrk.value = br > 0.001 ? 34 * (1 - (1 - clamp(br * 1.25)) ** 2) : 0; LX.uHole.value = br > 0.001 ? 5.6 * smooth(br / 0.22) : 0; LX.uNight.value = n; LX.uSeat.value = st.seatLamp; LX.uGlow.value = st.glow; LX.uLant.value = st.lantern; ext.visible = st.roof > 0; wai.set({ gold: 1 - clamp(st.lantern) }); tree.set({ lit: st.tree, cut: st.cut, k: st.treeK, cone: st.cone });
    // 灯：摇、随风、熄走
    const keep = clamp(st.lamps), fl = clamp(st.flow), sway = st.sway, wd = st.wind;
    const gone = fl >= 1 ? st.home : 1; Ls.forEach((L, g) => { L.root.visible = gone > 0.004 && (L !== Lh || st.near > 0); if (!L.root.visible) return; L.set({ k: st.lampK * gone, breath: L === Lh ? 0.12 : 0.35, halo: L === Lh ? st.halo * 0.55 : st.halo, each: st.near > 0 && L !== Lh ? (j) => (isHero.has(G[g][j]) ? -1 : 1) : null, move: (j, o) => { const i = G[g][j];
      const p = items[i].p, h = i * 0.618, r = rank[i];
      o.y += Math.sin(t * 0.55 + h * 9) * 0.07; o.x += Math.sin(t * 0.43 + h * 5) * 0.04;
      if (sway) { const a = Math.sin(t * 5.2 - r * 2.5) * sway; o.x += a * 0.55; o.y += Math.abs(a) * 0.12; o.z += Math.cos(t * 4.4 - r * 3) * sway * 0.35; }
      if (wd) { o.x += wd * (0.9 + 0.5 * Math.sin(t * 6 + p[2] * 0.6 + h)); o.y += wd * 0.25 * Math.sin(t * 7 + h * 11); }
      if (br > 0) { const dx = o.x, dz = o.z - D.dz, d = Math.hypot(dx, dz) + 1e-3, push = 8.2 * Math.exp(-d * d / 60) * smooth(br / 0.35) * smooth((p[1] - 7) / 5); o.x += (dx / d) * push * 0.72; o.z += (dz / d) * push; o.y -= push * 0.12; }
      const go = Math.max(fl > 0 ? clamp(fl * 2.1 - r * 1.1) : 0, keep < 1 ? clamp((1 - keep) * 1.12 - r) * 6 : 0); if (go > 0) stream(o, i, go, t);
    } }); });
    big.root.visible = st.big > 0; if (st.big > 0) big.set({ k: 0.9, breath: 0, halo: 1, move: (i, o) => { bigPath(o, st.big, t); } });
    zhi.root.visible = st.zhi > 0; if (zhi.root.visible) { zhi.set({ k: st.zhi }); const z = st.zhiAt, g = zhi.root, B = [0.60, 4.18, -22.84]; g.rotation.y = z?.yaw ?? 0; g.position.set(...(z ? B : [0, 0, 0])); if (z) { const cy = Math.cos(g.rotation.y), sy = Math.sin(g.rotation.y); g.position.x += (z.d?.[0] ?? 0) - (cy * B[0] + sy * B[2]); g.position.y += (z.d?.[1] ?? 0) - B[1]; g.position.z += (z.d?.[2] ?? 0) - (-sy * B[0] + cy * B[2]); } } sky.u.uRot.value = st.skyRot;
    tao.root.visible = !!st.tao; tao.root.rotation.set(0, 0, 0); tao.root.position.set(0, 0, 0); if (st.tao) { const q = st.tao, p = q.p; if (q.swing && p?.isVector3) { const g = tao.root, B = V(p.x, p.y + 0.12, p.z); g.rotation.set(q.swing[0], 0, q.swing[1]); g.position.copy(B).sub(B.clone().applyEuler(g.rotation)); } /* swing：绕着柄头前后、左右摆几弧度 */ tao.set({ k: q.k ?? 1, cone: q.cone ?? 1, breath: 0, halo: q.halo ?? 1, move: (i, o) => { if (p) p.isVector3 ? o.copy(p) : o.set(...p); } }); }
    isle.root.visible = kid.root.visible = st.isle >= 0; if (isle.root.visible) kid.set({ lit: 0.22 + 0.78 * st.isle, up: st.isle }), isle.set({ lit: st.isle, frost: 1 - st.isle, smoke: st.isle });
    // 碎片：从洞口炸开，随即悬住，慢慢转
    S.m.visible = br > 0.02 && st.shards > 0; if (S.m.visible) { const e = 1 - (1 - clamp((br - 0.03) / 0.8)) ** 3; S.list.forEach((o, i) => { const e2 = clamp(e * (1.12 - o.d)), r = lerp(o.r0, o.r1, e2), a = o.a + e2 * 0.25 + t * 0.008; P.set(Math.cos(a) * r, lerp(o.y0, o.y1, e2) + Math.sin(t * 0.4 + o.sd) * 0.09, D.dz + Math.sin(a) * r); q4.setFromAxisAngle(o.ax, o.w0 + o.w * e2 + t * 0.07 * Math.sign(o.w)); sc.set(...o.s).multiplyScalar(smooth(br / 0.06)); S.m.setMatrixAt(i, m4.compose(P, q4, sc)); }); S.m.instanceMatrix.needsUpdate = true; }
    // 地砖
    const q = typeof st.tile === 'object' ? st.tile : { up: st.tile }; bits.root.visible = !!q.sh; tile.visible = !q.sh; if (q.sh) bits.set(q); else tile.position.set(q.x ?? 0, (q.up ?? 0) + (q.up || q.x || q.z ? 0.16 : 0), q.z ?? 0); // 还没顶开时是完整的一块，只抬起一线；顶开了换成碎片
    // 座灯照亮台阶与人的下半身（占用 3 号点光）
    if (st.seatLamp > 0) c.light(3, [0, D.ht + 0.5, D.zt + 1.5], 0xffeccb, 9 * st.seatLamp, 9);
    // 光：白昼 → 夜
    if (n > 0) night(c, n);
  };
  const hole = V(0, D.hc + D.dh, D.dz);
  yield;
  // 出了破洞之后各回各家：大半奔向远处银河树上的枝头，其余散进整片夜空
  const home = items.map((_, i) => { const h = hash(i * 5.3), q = tree.items[Math.floor(hash(i * 2.9) * tree.items.length)].p; return h < 0.55 ? V(...q) : V((hash(i * 7.7) - 0.5) * 620, -90 + hash(i * 4.1) * 330, -120 - hash(i * 9.1) * 320); });
  const B1 = V(), RV = new THREE.CatmullRomCurve3([V(0, hole.y - 4, D.dz), V(0, hole.y + 9, D.dz - 1), V(5, hole.y + 26, D.dz - 8), V(9, hole.y + 42, -34), V(-4, hole.y + 58, -86), V(-34, hole.y + 62, -160), V(-60, hole.y + 70, -240)], false, 'centripetal'); RV.arcLengthDivisions = 120;
  const RP = Array.from({ length: 121 }, (_, i) => RV.getPointAt(i / 120)), river = (u, o) => { const f = clamp(u) * 120, a = Math.min(119, Math.floor(f)); return o.copy(RP[a]).lerp(RP[a + 1], f - a); };
  /** go 0→1：先浮起、旋着汇向破洞（前 34%），再顺着一条倒流的江涌上去，越走越散，各回各的枝头 */
  function stream(o, i, go, t) {
    const a0 = hash(i * 1.7) * TAU, a = smooth(go / 0.34), b = clamp((go - 0.24) / 0.76), tw = a0 + go * 7, rr = 0.7 + 2.6 * hash(i * 3.1);
    o.x = lerp(o.x, hole.x + Math.cos(tw) * rr, a); o.z = lerp(o.z, hole.z + Math.sin(tw) * rr, a); o.y = lerp(o.y, hole.y - 7 + 3 * hash(i * 6.1), a * a);
    if (b > 0) { const e = Math.pow(b, 1.25), w = (0.5 + 3.2 * Math.pow(hash(i * 8.3), 1.6)) * (1 + 3.4 * e), h = smooth((b - 0.42) / 0.58); river(e, B1); B1.x += Math.cos(tw + b * 5) * w; B1.y += Math.sin(tw * 1.3 + b * 5) * w * 0.55; B1.z += Math.sin(tw + b * 5) * w; o.lerp(B1, smooth(b / 0.12)).lerp(home[i], h * h); }
  }
  /** 最大那盏：从座下升起，走在灯河最前头 */
  function bigPath(o, k) { const a = smooth(k / 0.30), b = clamp((k - 0.22) / 0.78); o.x = lerp(o.x, hole.x, a); o.y = lerp(o.y, hole.y - 5, a * a); o.z = lerp(o.z, hole.z, a) + 2.2 * Math.sin(a * Math.PI); if (b > 0) { river(Math.pow(b, 0.9), B1); o.lerp(B1, smooth(b / 0.12)); } }
  const DAY = { key: { dir: [0.12, 1, 0.42], col: 0xfff3e0, int: 1.7, shadow: 0.38, soft: 5 }, fill: { dir: [0, 0.3, 1], col: 0xfff2e2, int: 0.45 }, hemi: { sky: 0xffffff, gnd: 0xf0e6d6, int: 1.7 }, env: { id: 'lingxiao', k: 0.55 }, fog: { col: 0xf2ece2, sun: [0, 0, 0], dens: 0.0042, hk: 0, hy: 0, max: 0.4 }, rim: { col: 0xffffff, int: 0.35, dir: [0, 0.5, -1], p: 3 }, bg: 0x04060c, post: { exposure: 1.18, bloom: 0.34, bloomThr: 1.2, bloomWide: 0.6, sat: 1.1, con: 1.12, vig: 0.28, bloomTint: [1, 0.98, 0.95] } };
  yield;
  // 天黑：先是顶上的散光没了，剩窗外星光斜斜打进来，仙官第一次有了影子；再后来连影子也没了
  const NIGHT = { key: { dir: [0.0, 0.42, -1], col: 0xa8c0ff, int: 0.10, shadow: 1, soft: 2.2 }, fill: { col: 0x5a78c8, int: 0.03 }, hemi: { sky: 0x4a62a8, gnd: 0x1a1c2c, int: 0.10 }, fog: { col: 0x070b18, dens: 0.006, max: 0.6 }, rim: { col: 0xa9c4ff, int: 0.9, dir: [0, 0.35, -1], p: 2.6 }, post: { exposure: 1.0, bloom: 0.55, sat: 1.05 } };
  function night(c, n) { const a = smooth(n / 0.55), b = smooth((n - 0.55) / 0.45); c.look({ ...NIGHT, key: { ...NIGHT.key, int: lerp(1.9, 0.12, b), shadow: lerp(0.4, 1, a) }, env: { id: n > 0.5 ? 'lingxiaoNight' : 'lingxiao', k: n > 0.5 ? 0.5 : 0.55 * (1 - a) } }, a); }

  const officials = []; for (const s of [-1, 1]) for (let r = 0; r < 4; r++) for (let j = 0; j < 8; j++) officials.push({ p: V(s * (3.35 + r * 1.12), 0, -0.6 + j * 1.72), ry: s < 0 ? Math.PI / 2 : -Math.PI / 2, side: s, row: r, col: j });
  officials[39].fat = 1; officials[39].tilt = 0.34; // 右列前排最靠近镜头的那一位，永远慢半拍（3-1、3-4、5-11）：胖一点、帽子歪着，满殿就他一个，好认
  const nose = V(0, D.ht + 1.42, D.zt + 0.30);
  const anchors = {
    officials, throne: V(0, D.ht, D.zt), seat: V(0, D.ht + 0.55, D.zt), aside: V(-1.3, D.ht, D.zt + 0.6), seatLamp: V(LX.uHeart.value.x, LX.uHeart.value.y, LX.uHeart.value.z), nose, crown: V(0, D.ht + 1.95, D.zt),
    taibai: V(-2.55, 0, -1.75), hole: V(0, 0, 0), wukong: V(1.55, 0, 0.4), wukongLow: V(-0.9, 0, 0.9), front: V(1.02, D.ht, daisFront - 0.2), window: V(0.0, D.ht, D.zw + 1.35), sill: V(0, D.ht + 0.46, D.zw - 0.1), moon: V(0, D.wy, D.zw), moonR: D.wr,
    dome: hole, columnTops: columnTops(), branchTip: V(0.60, 4.18, -22.84), tao: V(0.58, 3.98, -22.83), hold: V(...TAO), isle: V(TAO[0], TAO[1] - 46.4, TAO[2]), kid: V(TAO[0] + 0.98, TAO[1] - 46.30, TAO[2] + 1.18), door: V(0, 0, D.zf), lamps: items,
  };
  yield;
  // 5-11 的金柱：从洞里斜冲上来，柱端停在玉帝鼻尖前一寸；悟空坐在柱端右侧，头正好与玉帝并排
  { const a = V(0, -1.2, 1.2), b = nose.clone().add(V(0, -0.33, 0.12)), d = b.clone().sub(V(0, 0, 0)).normalize(); a.set(0, 0, 0).addScaledVector(d, -2.2); anchors.pillar = { a, b, r: 0.24, dir: d, sit: V(0.50, 0, 0).add(b.clone().addScaledVector(d, -1.5)).add(V(0, -0.1, 0)) }; }
  anchors.taibaiBack = V(-0.42, D.ht, -17.0); anchors.wukong68 = V(3.0, D.ht, -7.6);
  const W = anchors.sill, hui = huiA([W.x, W.y, W.z], Math.PI);
  const cams = { 殿A: DIAN_A, 殿A推: { ...DIAN_A, p: [0, 2.2, 18.9], l: [0, 5.35, -22] }, 挥A: hui,
    '6-3': { a: { p: [-0.05, 3.42, -12.9], l: [0.16, 3.36, -20], fov: 11.5 } },
    '6-5': { a: { p: [-0.62, 1.0, 3.2], l: [0.5, 4.9, -6], fov: 40 }, deng: { p: [-4.1, 6.55, 2.2], l: [-5.95, 7.40, 4.5], fov: 25 }, deng2: { p: [-4.25, 6.62, 2.35], l: [-5.95, 7.44, 4.5], fov: 24 }, b: { p: [-0.62, 1.1, 3.1], l: [0.35, 3.3, -8], fov: 31 }, c: { p: [0.06, 2.35, -2.9], l: [0, 3.42, -8], fov: 17 } },
    '6-6': { a: { p: [-2.75, 2.75, -4.35], l: [0.42, 3.05, -7.55], fov: 30 }, b: { p: [-3.5, 3.0, -3.5], l: [0.12, 3.22, -7.6], fov: 31 }, c: { p: [2.6, 2.3, -4.6], l: [0.4, 3.6, -6.6], fov: 40 }, d: { p: [2.0, 2.4, -2.2], l: [0.15, 27, -5.7], fov: 58 }, e: { p: [1.5, 6.4, -3.2], l: [0.1, 27, -5.6], fov: 58 } },
    '6-7': { p: [[0, [1.6, 2.6, 3.2]], [1.1, [3.8, 9, 0.6]], [2.0, [4.2, 23.5, -2.0]], [2.8, [9, 35, 14]], [4.0, [11, 42, 42]], [8.5, [13, 48, 66]]], l: [[0, [0, 24, -6.0]], [1.1, [0, 32, -6]], [2.0, [0, 52, -14]], [2.8, [1, 50, -30]], [4.0, [1, 47, -60]], [8.5, [-6, 52, -120]]], fov: 54 },
    '6-9': { a: { p: [-0.66, 3.66, -23.95], l: [0.08, 3.62, -22.5], fov: 30 }, a2: { p: [-0.52, 3.68, -23.75], l: [0.06, 3.60, -22.5], fov: 29 }, b: { p: [0.0, 4.42, -23.0], l: [0, -43, -23.9], fov: 38 }, b2: { p: [1.9, -40.3, -17.6], l: [0.35, -42.55, -22.1], fov: 40 }, c: { p: [-0.5, 3.7, -18.7], l: [0.35, 3.85, -26], fov: 34 }, d: { p: [-0.7, 3.5, -14.8], l: [0.5, 6.7, -30], fov: 46 } },
    '7-1': { a: pullBack(0), b: pullBack(1) },
  };
  console.log(`# 构建 lingxiao ${(performance.now() - T0).toFixed(0)} ms`);
  /** 姿态、机位都定了以后：小孩的影子落到沙滩上；快要撞上镜头的碎片让开 */
  const cq = V(0, 0, 0), kq = V(0, 0, 0);
  function commit(t, c) {
    if (isle.root.visible) isle.cast([...c.pool.used].filter((e) => e.kind === 'actor' && /haizi/.test(e.id)));
    // 6-7 镜头从破洞里拔出去，要穿过外檐的重檐：人还在屋顶夹层里时先不画外壳，不然有几十毫秒满屏是瓦背的黑
    if (ext.visible) { const p = stage.camPos; if (p.y > 13 && p.y < 31 && Math.abs(p.x) < 14 && p.z > -26 && p.z < 16) ext.visible = false; }
    if (S.m.visible) { const cam = stage.camPos; let hit = false; for (let i = 0; i < S.list.length; i++) { S.m.getMatrixAt(i, m4); cq.setFromMatrixPosition(m4); const big = Math.max(...S.list[i].s) * 0.75, d = cq.distanceTo(cam) - big, k = smooth((d - 0.9) / 2.6); if (k >= 1) continue; m4.scale(kq.setScalar(Math.max(k, 1e-4))); S.m.setMatrixAt(i, m4); hit = true; } if (hit) S.m.instanceMatrix.needsUpdate = true; }
  }
  return { commit, root, look: DAY, NIGHT, anchors, cams, outside, sky, tree, NEAR, lampsKit: Ls, S, stage, reset() { Object.assign(st, def); outside.visible = true; hall.visible = true; }, set(o, c) { Object.assign(st, o); apply(c); } };
});
