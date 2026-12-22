// 天庭文臣的装配间：太白金星、太上老君、仙官共用的布料袖子、下裳、长须链、歪帽子、拂尘。
import * as THREE from 'three';
import { mesh } from '../engine/mat.js';
import { Actor } from '../engine/actor.js';
import { INDEX } from '../lib/skeleton.js';
import * as K from './kit.js';

const lerp = (a, b, t) => a + (b - a) * t, D = Math.PI / 180;
/** 布料没有烘焙数据：补一份 bake(ao, 曲率, 镶边, 第二色)，kit.clothMat 才认得袖口和下摆的镶边。f(u,v)→[m1,m2,ao] */
export function clothBake(cloth, f) {
  const g = cloth.geo, uv = g.attributes.uv.array, n = uv.length / 2, a = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) { const [m1, m2, ao = 1] = f(uv[i * 2], uv[i * 2 + 1]); a[i * 4] = ao * 255; a[i * 4 + 1] = 140; a[i * 4 + 2] = m1 * 255; a[i * 4 + 3] = m2 * 255; }
  g.setAttribute('bake', new THREE.BufferAttribute(a, 4, true)); const [W, L] = cloth.size; for (let i = 0; i < n; i++) { uv[i * 2] *= W; uv[i * 2 + 1] *= L; } // uv 换成米，花样才不会拉长（配 clothMat 的 uv:true）
}
/**
 * 飘带类收尾，只动自己这条的几何：
 *  1 没有烘焙数据时 clothMat 会把它当成第二色，补上中性值；m1>0 整条当镶边色
 *  2 Strand 现在的三角绕序与法线相反，双面材质会整条发白光；这里把绕序翻正（若引擎以后修好了，就自动跳过）
 */
export function strandBake(s, m1 = 0) {
  const g = s.geo; if (!g) return; const n = g.attributes.position.count, a = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { a[i * 4] = 255; a[i * 4 + 1] = 140; a[i * 4 + 2] = m1 * 255; } g.setAttribute('bake', new THREE.BufferAttribute(a, 4, true));
  const x = g.index.array; if (x[1] === x[0] + 1) { for (let i = 0; i < x.length; i += 3) { const t = x[i + 1]; x[i + 1] = x[i + 2]; x[i + 2] = t; } g.index.needsUpdate = true; }
}
const V = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mix: (a, b, t) => [0, 1, 2].map((i) => lerp(a[i], b[i], t)), add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], norm: (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); } };
/**
 * 大袖：一圈布从上臂中段接到手腕外，上缘贴着手臂走，下缘自由垂坠。
 * o: { wide 袖口后垂深度(米), over 盖过手腕多少, mat, hold }
 */
export function sleeve(J, H, s, o = {}) {
  const m = s === 'L' ? 1 : -1, A = J['arm' + s], E = J['fore' + s], W = J['hand' + s], d = V.norm(V.sub(W, E)), n = V.norm([d[1] * m, -d[0] * m, 0]), wide = o.wide ?? 0.24, over = o.over ?? 0.02;
  const P0 = V.mix(A, E, o.from ?? 0.2), Le = Math.hypot(...V.sub(E, P0)), Lw = Math.hypot(...V.sub(W, E)) + over, T = Le + Lw;
  const cen = (v) => { const l = v * T; return l < Le ? V.mix(P0, E, l / Le) : V.add(E, d, l - Le); };
  const at = (u, v) => { const a = u * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a), k = Math.pow(v, 1.25), g = Math.min(1, v * 7), rt = lerp(lerp(0.03, 0.038, g), 0.03, v) * H, rb = lerp(lerp(0.03, 0.038, g) * H, wide, k), rn = lerp(lerp(0.03, 0.039, g), 0.042, v) * H, z = c > 0 ? c * rt : c * rb, p = cen(v), f = 1 + 0.09 * v * Math.sin(a * 5 + 1); return [p[0] + n[0] * sn * rn * f, p[1] + n[1] * sn * rn * f - (c < 0 ? -c * wide * 0.12 * k : 0), p[2] + z]; };
  return { nu: o.nu ?? 18, nv: o.nv ?? 13, wrap: true, at, bone: (u, v) => { const l = v * T, k = Math.min(1, Math.max(0, (l - Le) / (0.07 * H) + 0.5)); return [['arm' + s, 1 - k], ['fore' + s, k]].filter((x) => x[1] > 0.001); }, pin: (u, v) => (v === 0 ? 1 : 0.16 * Math.pow(Math.max(0, Math.cos(u * Math.PI * 2)), 3)), hold: o.hold ?? [26, 2.5], gravity: 1, drag: o.drag ?? 1.6, iter: 5, bend: 0.2, pad: 0.012, skip: ['head', 'neck', 'arm' + s, 'legL', 'legR', 'shinL', 'shinR', 'fore' + (s === 'L' ? 'R' : 'L')], mat: o.mat, sub: 3 };
}
/** 下裳：从腰带里一圈垂到脚面。ring = 雕刻时量出的腰线（meta.waist） */
export function skirt(J, H, ring, o = {}) {
  const y0 = ring[0][1] + 0.012, y1 = o.hem ?? 0.035 * H, n = ring.length, at = (u, v) => { const f = u * n, i = Math.floor(f) % n, a = ring[i], b = ring[(i + 1) % n], t = f - Math.floor(f), x = lerp(a[0], b[0], t), z = lerp(a[2], b[2], t), l = Math.hypot(x, z), an = u * Math.PI * 2, r = lerp(l * 0.97, (o.flare ?? 0.135) * H, Math.pow(v, 0.85)) * (1 + (o.pleat ?? 0.1) * Math.sqrt(v) * (Math.sin(an * 9 + 0.6) * 0.7 + 0.5 * Math.sin(an * 5 + 2))); return [x / l * r, lerp(y0, y1, v), z / l * r * lerp(1, 0.86, v)]; };
  return { nu: o.nu ?? 36, nv: o.nv ?? 11, wrap: true, at, bone: (u, v) => { const x = Math.sin(u * Math.PI * 2), k = o.bind ? Math.min(1, v * 3.2) * 0.97 : 0.85 * Math.pow(v, 0.8), y = lerp(y0, y1, v), q = Math.min(1, Math.max(0, (J.shinL[1] - y) / (0.12 * H) + 0.4)), l = k * (0.5 + 0.5 * x), r = k * (0.5 - 0.5 * x); return [['hips', 1 - k], ['legL', l * (1 - q)], ['legR', r * (1 - q)], ['shinL', l * q], ['shinR', r * q]].filter((e) => e[1] > 0.001); }, hold: o.hold ?? [24, 5], gravity: 0.9, drag: 1.5, pad: 0.02, bend: 0.2, iter: 4, sub: 3, skip: ['chest', 'spine', 'armL', 'armR', 'foreL', 'foreR', 'head', 'neck'], mat: o.mat };
}
/** 把长须挂到雕好的 tail1..8 骨上（见 sculpt/chars/_elder.mjs 的 beardChain） */
export const beardStrand = (o = {}) => ({ bones: [1, 2, 3, 4, 5, 6, 7, 8].map((i) => 'tail' + i), bone: 'jaw', tail: false, skip: ['head', 'neck'], stiff: [16, 5], zeta: 0.55, gravity: 0.35, drag: 1.4, flutter: 0.5, bend: 0.97, pad: 0.05, ...o });

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
/**
 * 会歪的帽子：把 hat 几何挂在支点上，帽翅是两条带弹性的 Strand，跟着帽子转。
 * 返回 (pitch, yaw, roll 度, lift 米) => void
 */
export function wearHat(w, parts, pivot, wings = []) {
  const g = new THREE.Group(); for (const [geo, m] of parts) { const x = mesh(geo, m); x.position.set(-pivot[0], -pivot[1], -pivot[2]); g.add(x); } w.attach('head', g); g.position.set(...pivot); w.hatGroup = g;
  for (const n of wings) { const s = w.strands[n]; s.pts0 = s.pts.map((p) => [...p]); s.side0 = s.d.sideDir; }
  return (p = 0, y = 0, r = 0, dy = 0, dx = 0) => {
    g.rotation.set(p * D, y * D, r * D); g.position.set(pivot[0] + dx, pivot[1] + dy, pivot[2]); g.updateMatrix(); const M = g.matrix, v = new THREE.Vector3();
    for (const n of wings) { const s = w.strands[n]; s.pts = s.pts0.map((q) => { v.set(q[0] - pivot[0], q[1] - pivot[1], q[2] - pivot[2]).applyMatrix4(M); return [v.x, v.y, v.z]; }); v.set(...s.side0).transformDirection(M); s.d.sideDir = [v.x, v.y, v.z]; }
  };
}
/** 拂尘：柄是道具，白尾是跟着柄头走的几条 Strand。道具没拿在手里时自动隐藏 */
export function makeWhisk(w, mats, { len = 0.62, tail = 0.52 } = {}) {
  const g = new THREE.Group(), L = (p, n = 16) => new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), n);
  g.add(mesh(L([[0, 0], [0.007, 0.004], [0.0085, 0.02], [0.0062, 0.03], [0.0072, 0.045], [0.0068, 0.2], [0.0075, 0.35], [0.0066, 0.43]]).translate(0, -len / 2, 0), mats.wood), mesh(L([[0.007, 0.42], [0.011, 0.428], [0.0115, 0.44], [0.0085, 0.452], [0.0095, 0.475], [0.0165, 0.492], [0.019, 0.51], [0.0145, 0.532], [0.011, 0.55], [0, 0.55]]).translate(0, -len / 2, 0), mats.gold)); g.userData.len = len; w.addProp('fuchen', g);
  const names = [], tip = len * (0.55 / 0.62) - len / 2; const spec = [[0, 0, 0.017, 1], [0.008, 0.003, 0.0125, 0.95], [-0.008, 0.002, 0.0125, 0.97], [0.002, 0.008, 0.012, 0.9], [-0.002, -0.008, 0.012, 0.92]];
  spec.forEach(([x, z, r, k], i) => {
    const n = 'whisk' + i; names.push(n); const s = w.addStrand(n, { bone: 'handR', from: [0, 0, 0], dir: [0, -1, 0], len: tail * k, n: 11, r: (u) => r * Math.pow(Math.sin(Math.PI * Math.min(1, 0.16 + 0.84 * u)), 0.55) * (1 - 0.35 * u), kind: 'tube', sides: 9, stiff: [5, 0.5], zeta: 0.6, gravity: 1, drag: 1.6, flutter: 0.25, bend: 0.93, pad: 0.018, skip: ['handR', 'head'], mat: mats.hair, sideDir: [1, 0, 0] });
    strandBake(s);
    s.follow = function () { // 目标折线：先顺着柄头冲出一点，再自然垂下
      const p = w.props.fuchen, a = w; this.ks = 1; const root = a.root.matrixWorld; _m.multiplyMatrices(root, p.matrix); const e = _m.elements, sc = a.w.sc, up = [e[4], e[5], e[6]], X = [e[0], e[1], e[2]], Z = [e[8], e[9], e[10]], nl = (v) => { const l = Math.hypot(...v) || 1; return v.map((q) => q / l); }, U = nl(up), Xn = nl(X), Zn = nl(Z); let c = [0, 1, 2].map((q) => e[12 + q] + (U[q] * tip + Xn[q] * x + Zn[q] * z) * sc); let dir = V.norm(V.add(V.add(U, Xn, x * 14), Zn, z * 14)); const g = this.g;
      for (let j = 0; j < this.n; j++) { g[j * 3] = c[0]; g[j * 3 + 1] = c[1]; g[j * 3 + 2] = c[2]; dir = V.norm([dir[0] * 0.8, dir[1] * 0.8 - 0.42, dir[2] * 0.8]); if (this.seg[j]) c = V.add(c, dir, this.seg[j] * sc); }
      this.root[0] = root.elements[12]; this.root[1] = root.elements[13]; this.root[2] = root.elements[14]; this.sc = sc; };
  });
  const c0 = w.commit; w.commit = function (...a) { const v = w.props.fuchen.visible; for (const n of names) w.strands[n].show(v); return c0.apply(w, a); };
  return names;
}
/** 手里的小物件（不走 hold）：贴在掌心或指尖，随手骨刚性运动。返回组，默认隐藏。o: { s 哪只手, a 沿手指方向(掌长), z 朝拇指侧, n 离掌面, up/out 世界轴在静止姿态下的朝向 } */
export function handItem(w, obj, s, { a = 0.8, z = 0, n = 0.2, y, x } = {}) {
  const J = w.J, m = s === 'L' ? 1 : -1, W = J['hand' + s], d = V.norm(V.sub(W, J['fore' + s])), pn = V.norm([d[1] * m, -d[0] * m, 0]), kk = 0.06 * w.H, comb = (q) => V.norm([0, 1, 2].map((i) => d[i] * q[0] + (i === 2 ? q[1] : 0) + pn[i] * q[2]));
  const Y = comb(y || [1, 0, 0]), X0 = comb(x || [0, 1, 0]), Z = V.norm([X0[1] * Y[2] - X0[2] * Y[1], X0[2] * Y[0] - X0[0] * Y[2], X0[0] * Y[1] - X0[1] * Y[0]]), X = [Y[1] * Z[2] - Y[2] * Z[1], Y[2] * Z[0] - Y[0] * Z[2], Y[0] * Z[1] - Y[1] * Z[0]];
  const g = new THREE.Group(), p = [0, 1, 2].map((i) => W[i] + (d[i] * a + (i === 2 ? z : 0) + pn[i] * n) * kk); g.matrixAutoUpdate = false; g.matrix.set(X[0], Y[0], Z[0], p[0], X[1], Y[1], Z[1], p[1], X[2], Y[2], Z[2], p[2], 0, 0, 0, 1); g.add(obj); w.attach('hand' + s, g); g.visible = false; (w.items ??= []).push(g); return g;
}
/** 老人共用的几下做派，挂到演员身上；返回站定底子 base(k) */
export function elderMoves(w) {
  /** 站定：含胸，两脚收拢。所有动作的底子 */
  const base = (k = 1) => w.pose({ hips: [0, -0.015, 0], lean: [1, 0, 0], spine: [9, 0, 0], head: [-5, 0, 0], legL: { p: [-0.01, 0, 0.02], foot: [0, 12] }, legR: { p: [-0.01, 0, -0.03], foot: [0, 14] } }, k);
  /** 躬身奏事：两手在胸前拢袖作揖。k 躬得多深（0 直身拱手 1 深躬）；o.k 融入 */
  w.report = (k = 1, o = {}) => { const q = o.k ?? 1; base(q); return w.pose({ lean: [4 + 24 * k, 0, 0], spine: [10 + 16 * k, 0, 0], head: [-8 - 14 * k, 0, 0], hips: [0, -0.02, -0.1 * k] }, q).arm('R', { p: [0.1, -0.02, 0.52], space: 'mid', pole: [1, -0.4, 0], fingers: [-0.62, 0.3, 0.72], palm: [-0.7, -0.1, -0.6], hand: 'fist' }, q).arm('L', { p: [0.12, -0.02, 0.6], space: 'mid', pole: [1, -0.4, 0], fingers: [-0.76, 0.6, 0.1], palm: [-0.1, -0.1, -1], hand: 'flat' }, q); };
  /** 双手向前托着东西（官帽、奏折）：掌心朝上 */
  w.offer = (k = 1) => { base(k); return w.pose({ lean: [8, 0, 0], spine: [8, 0, 0], head: [-10, 0, 0] }, k).arm('LR', { p: [0.13, 0.04, 0.72], space: 'mid', pole: [0.6, -1, 0], fingers: [-0.15, 0.12, 1], palm: [-0.15, 1, 0], hand: 'palm' }, k); };
  /** 两手背在身后 */
  w.back = (k = 1) => w.arm('R', { p: [-0.12, -0.72, -0.38], pole: [1, -0.1, -0.5], fingers: [-0.9, -0.2, 0], palm: [0, 0, -1], hand: 'relax' }, k).arm('L', { p: [-0.02, -0.66, -0.44], pole: [1, -0.1, -0.5], fingers: [-0.9, -0.2, 0], palm: [0, 0, -1], hand: 'relax' }, k);
  /** 背着手踱步。dist 走过的米数 */
  w.stroll = (dist, o = {}) => { w.walk(dist, { stride: 0.95, lift: 0.07, sway: 0.035, arms: 0, lean: 3, spine: 9, head: -6, twist: 4, ...o }); return w.back(1); };
  /** 说不下去：头一点点低下去，手垂着，肩塌下来 */
  w.hang = (k = 1) => { base(1); return w.pose({ lean: [2 + 3 * k, 0, 0], spine: [9 + 12 * k, 0, 0], head: [-4 + 23 * k, 5 * k, -5 * k], clavL: [-3 * k, 3 * k], clavR: [-3 * k, 3 * k] }).mood('难过', k).eyes({ pitch: 12 * k }); };
  /** 坐席 k；座面高 0.45 米左右 */
  w.sit = (k = 1) => w.pose({ hips: [0, -0.5, -0.05], lean: [3, 0, 0], spine: [4, 0, 0], head: [2, 0, 0], legL: { p: [0.03, 0, 0.42], pole: [0.25, 0.3, 1], foot: [0, 10] }, legR: { p: [0.03, 0, 0.42], pole: [0.25, 0.3, 1], foot: [0, 10] } }, k).arm('L', { p: [0.02, -0.42, 0.42], pole: [1, -0.4, -0.2], fingers: [-0.4, -0.15, 0.9], palm: [0, -1, 0], hand: 'relax' }, k);
  return base;
}
/** 双手托盘：w.carry(道具名或 Object3D, {up,fwd}) 把东西平放在两只手掌之间（hand:'L'|'R' 则只放一只手上），跟着手走；w.trayPoint() 取托着的世界坐标 */
export function carry(w) {
  let job = null; const a = new THREE.Vector3(), b = new THREE.Vector3(), mid = () => { w.resolve(); const g = (s, o) => { const p = w.pos[INDEX['hand' + s]], q = w.rot[INDEX['hand' + s]], c = w.R['arm' + s].grip; o.set(c[0], c[1], c[2]).applyQuaternion(_q.set(...q)); return o.add(new THREE.Vector3(...p)); }; const h = job?.hand; return h ? g(h, a) : g('L', a).add(g('R', b)).multiplyScalar(0.5); };
  w.carry = (name, o = {}) => { const ob = typeof name === 'string' ? w.props[name] : name; if (!ob) return w; if (ob.parent !== w.root) { ob.matrixAutoUpdate = false; w.root.add(ob); } job = { ob, ...o }; return w; };
  w.trayPoint = (up = 0) => { const p = mid().clone(); p.y += up; return p.applyMatrix4(w.root.matrixWorld); };
  const c0 = w.commit; w.commit = function (...x) { const r = c0.apply(w, x); if (job) { const p = mid(), f = job.fwd ?? 0.02; job.ob.visible = true; job.ob.matrix.compose(_v.set(p.x, p.y + (job.up ?? 0.02), p.z + f), _q.setFromEuler(_e.set((job.pitch ?? 0) * D, (job.yaw ?? 0) * D, (job.roll ?? 0) * D)), _s.setScalar(job.scale ?? 1)); job.ob.matrixWorldNeedsUpdate = true; } return r; };
  const r0 = w.reset; w.reset = function () { if (job) job.ob.visible = false; job = null; return r0.call(w); };
}
/** 帽翅：根部细、外段一片长圆。from 根点，to 方向 */
export const wing = (J, m, root, len, o = {}) => { const x = m, p = [x * root[0], root[1], root[2]]; return { bone: 'head', pts: [p, [p[0] + x * len * 0.3, p[1] + (o.up ?? 0.02) * 0.6, p[2] - 0.004], [p[0] + x * len * 0.68, p[1] + (o.up ?? 0.02), p[2] + (o.fwd ?? 0) * 0.5], [p[0] + x * len, p[1] + (o.up ?? 0.02) - (o.droop ?? 0.015), p[2] + (o.fwd ?? 0)]], n: 7, kind: 'ribbon', width: o.width, r: 0.002, stiff: o.stiff ?? [46, 24], zeta: 0.14, gravity: 0.35, drag: 0.7, flutter: 0.2, collide: false, bend: 0.99, sideDir: [0, 1, 0], mat: o.mat }; };
export { K, INDEX, Actor, THREE };
