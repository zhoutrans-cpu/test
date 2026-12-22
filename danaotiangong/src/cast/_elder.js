// 天庭文臣的装配间：太白金星、太上老君、仙官共用的布料袖子、下裳、长须链、歪帽子、拂尘。
import * as THREE from 'three';
import { mesh } from '../engine/mat.js';
import { Actor } from '../engine/actor.js';
import { INDEX, BONES } from '../lib/skeleton.js';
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
/** 只留下 keep(顶点序号) 为真的三角（共用原来的顶点）：被外袍整个罩住的里层手臂，一弯肘就会从布里扎出来，干脆不画 */
export function pickTris(g, keep, any = false) { const o = new THREE.BufferGeometry(), I = g.index.array, R = []; for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); for (let i = 0; i < I.length; i += 3) if (any ? keep(I[i]) || keep(I[i + 1]) || keep(I[i + 2]) : keep(I[i]) && keep(I[i + 1]) && keep(I[i + 2])) R.push(I[i], I[i + 1], I[i + 2]); o.setIndex(new THREE.BufferAttribute(new I.constructor(R), 1)); o.computeBoundingSphere(); return o; }
/** 里层中衣：小臂上半截和上臂裁掉，剩下袖口里露出的一小截改用镶边色（m1=1）。本来是一截惨白的亚麻，背手时像光着小臂 */
export function innerCuff(g, J, len = 0.42) {
  const P = g.attributes.position, n = P.count, W = J.handL, E = J.foreL, d = V.sub(W, E), L = Math.hypot(...d), dn = V.norm(d), b0 = g.attributes.bake, B = new Uint8Array(n * 4), arm = new Uint8Array(n);
  for (let i = 0; i < n; i++) { const p = [Math.abs(P.getX(i)), P.getY(i), P.getZ(i)], q = V.sub(p, W), l = q[0] * dn[0] + q[1] * dn[1] + q[2] * dn[2]; arm[i] = p[0] < J.armL[0] * 0.8 ? 0 : l > -L * len ? 1 : 2; B[i * 4] = b0.getX(i) * 255; B[i * 4 + 1] = b0.getY(i) * 255; B[i * 4 + 2] = arm[i] ? 255 : b0.getZ(i) * 255; B[i * 4 + 3] = b0.getW(i) * 255; }
  const o = pickTris(g, (i) => arm[i] < 2); o.setAttribute('bake', new THREE.BufferAttribute(B, 4, true)); return o;
}
/** 圆脊尖谷的褶：-1 谷 .. 1 脊。正弦波纹像波纹管，布的褶是鼓的地方宽、折进去的地方窄 */
const ruck = (x) => Math.pow(Math.abs(Math.sin(x * 0.5)), 0.62) * 2 - 1;
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const SEAM = 0.16; // 袖子从上臂的几成处接出来：腋下刚分开、袍袖刚成一个筒的地方（再往里绕不成圈）
/**
 * 袍子在接缝处断开：接缝以外那半截短袖筒不画（它本来露在袖子外面，像短袖外头又套了一截），
 * 接缝前后几厘米把云纹收掉（记在 bake.z 的 0–0.35 段，clothMat 的 thick 认得）。返回新几何，原来的不动
 */
export function openRobe(g, J, H) {
  const P = g.attributes.position, n = P.count, b0 = g.attributes.bake, B = new Uint8Array(n * 4), far = new Uint8Array(n);
  for (let i = 0; i < n; i++) { const p = [Math.abs(P.getX(i)), P.getY(i), P.getZ(i)], A = J.armL, E = J.foreL, d = V.sub(E, A), L = Math.hypot(...d), q = V.sub(p, A), l = (q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / L, r = Math.hypot(...[0, 1, 2].map((k) => q[k] - d[k] / L * l)), near = 1 - ss(0.05 * H, 0.075 * H, r), k = ss(L * SEAM - 0.085, L * SEAM - 0.02, l) * near;
    far[i] = l > L * SEAM + 0.012 && near > 0.3 ? 1 : 0; B[i * 4] = b0.getX(i) * 255; B[i * 4 + 1] = b0.getY(i) * 255; B[i * 4 + 2] = Math.max(b0.getZ(i), 0.34 * k) * 255; B[i * 4 + 3] = b0.getW(i) * 255; }
  const o = pickTris(g, (i) => !far[i], true); o.setAttribute('bake', new THREE.BufferAttribute(B, 4, true)); return o;
}
/** 从手臂轴线上一点往外打一条线，落在袍面的哪儿：返回 { r 距离, w 那一点的骨权重 } */
function robeHit(g, o, dir) {
  const P = g.attributes.position.array, I = g.index.array, si = g.attributes.skinIndex, sw = g.attributes.skinWeight; let best = null, r = 0.1; // 要最近的一层：再远就打到身子那一侧去了
  for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, e1 = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], e2 = [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]], h = [dir[1] * e2[2] - dir[2] * e2[1], dir[2] * e2[0] - dir[0] * e2[2], dir[0] * e2[1] - dir[1] * e2[0]], det = e1[0] * h[0] + e1[1] * h[1] + e1[2] * h[2]; if (Math.abs(det) < 1e-12) continue;
    const s = [o[0] - P[a], o[1] - P[a + 1], o[2] - P[a + 2]], u = (s[0] * h[0] + s[1] * h[1] + s[2] * h[2]) / det; if (u < -1e-4 || u > 1.0001) continue; const q = [s[1] * e1[2] - s[2] * e1[1], s[2] * e1[0] - s[0] * e1[2], s[0] * e1[1] - s[1] * e1[0]], v = (dir[0] * q[0] + dir[1] * q[1] + dir[2] * q[2]) / det; if (v < -1e-4 || u + v > 1.0001) continue; const t = (e2[0] * q[0] + e2[1] * q[1] + e2[2] * q[2]) / det; if (t > 0.03 && t < r) { r = t; best = [[I[i], 1 - u - v], [I[i + 1], u], [I[i + 2], v]]; } }
  if (!best) return null; const W = {}; for (const [i, k] of best) for (let q = 0; q < 4; q++) { const w = sw.getComponent(i, q) * k; if (w > 0) { const b = BONES[si.getComponent(i, q)]; W[b] = (W[b] || 0) + w; } } const bk = g.attributes.bake, mixB = (k) => best.reduce((a, [i, q]) => a + bk.getComponent(i, k) * q, 0); return { r, w: Object.entries(W).filter((x) => x[1] > 0.02), ao: mixB(0), cv: mixB(1) };
}
/**
 * 厚绸大袖（太白、仙官近景用）。与 sleeve 的分别：
 *  头一圈就长在袍面上（位置、骨权重都取自袍子），接缝处两块布是同一张面，看不出断口；
 *  上臂是三道斜着绕下来的长褶（肩后往肘前拉），肘弯里侧挤着几道堆褶，小臂往下是顺着垂的长褶；
 *  碰撞垫得厚，布离开手臂将近两厘米，才像厚料子不像雨衣。
 * o: { robe 袍子几何（不给就按老法子从袍子里头长出来）, wide, over, from, mat, hold, tuck 褶深浅 1 }
 */
export function silkSleeve(J, H, s, o = {}) {
  const m = s === 'L' ? 1 : -1, A = J['arm' + s], E = J['fore' + s], W = J['hand' + s], d = V.norm(V.sub(W, E)), d0 = V.norm(V.sub(E, A)), n = V.norm([d[1] * m, -d[0] * m, 0]), n0 = V.norm([d0[1] * m, -d0[0] * m, 0]), wide = o.wide ?? 0.25, over = o.over ?? 0.045, tk = o.tuck ?? 1, nv = o.nv ?? 20, sd = m > 0 ? 0 : 1.7, turn = -m; // turn：左右两只袖子都让布的正面朝外，袖口里头才分得出是里子
  const P0 = V.mix(A, E, o.from ?? (o.robe ? SEAM - 0.012 : 0.1)), Le = Math.hypot(...V.sub(E, P0)), Lw = Math.hypot(...V.sub(W, E)) + over, T = Le + Lw, row = T / (nv - 1);
  const cen = (l) => (l < Le ? V.mix(P0, E, l / Le) : V.add(E, d, l - Le)), hits = {}, hit = (u, j) => (hits[u.toFixed(4) + '|' + j] ??= (() => { const a = u * Math.PI * 2 * turn, p = V.mix(P0, E, j * row / Le), q = [0, 1, 2].map((k) => n0[k] * Math.sin(a) + (k === 2 ? Math.cos(a) : 0)); return robeHit(o.robe, p, q) || { r: 0.04 * H, w: [['arm' + s, 1]] }; })());
  /** 褶：-1 谷 .. 1 脊。a=0 是手臂朝前的一线（弯肘时的里侧）。不进布料模拟（弹簧会把它抹平），每帧模拟完再沿法线压上去，见 creased */
  const crease = (u, v) => { const l = v * T, a = u * Math.PI * 2 * turn, x = l / Le;
    const e1 = ss(row * 0.5, row * 3.2, l) * (1 - ss(Le - 0.01, Le + 0.10, l)) * (0.72 + 0.28 * ss(0.3, 0.8, x)), p1 = a * 3 * m + l * Math.PI * 2 / 0.19 + 0.7 * Math.sin(a + sd) + 0.5 * Math.sin(l * 23 + sd) + sd * 1.3, q1 = ruck(p1) * (0.72 + 0.28 * Math.sin(a * 2 * m + l * 9 + sd)) - 0.1;
    const e2 = Math.exp(-(((l - Le + 0.02) / 0.06) ** 2)) * Math.pow(0.5 + 0.5 * Math.cos(a - 0.35 * m), 1.6), q2 = ruck((l + 0.016 * Math.sin(a * 2 + sd)) * Math.PI * 2 / 0.062 + sd);
    const lo = ss(Le * 1.02, T * 0.88, l) * (0.55 - 0.45 * Math.cos(a)), w = ruck(a * 7 + 1.3 * Math.sin(a * 2 + sd) + sd + v * 2.2);
    return Math.max(-1, Math.min(1, e1 * (1 - 0.75 * e2) * q1 + e2 * q2 * 0.8 + lo * w)); };
  const at = (u, v) => { const l = v * T, j = Math.round(v * (nv - 1)), a = u * Math.PI * 2 * turn, c = Math.cos(a), sn = Math.sin(a), k = Math.pow(ss(Le * 0.8, T, l), 0.95), p = cen(l), nn = V.norm(V.mix(n0, n, ss(Le - 0.05, Le + 0.05, l)));
    if (o.robe && j < 3) { const h = hit(u, j).r + [-0.0035, 0.0012, 0.002][j], q = [0, 1, 2].map((i) => n0[i] * sn + (i === 2 ? c : 0)); return V.add(p, q, h); } // 头一圈埋在袍面底下三毫米，第二圈起贴着袍面浮出来
    const g = o.robe ? ss(row * 2, row * 5, l) : ss(0, row * 2.2, l), r0 = o.robe ? hit(u, 2).r : 0.03 * H, up = lerp(r0, 0.0408 * H, g), rt = lerp(up, 0.032 * H, k), rb = lerp(up, wide, k), rn = lerp(up, 0.044 * H, k), z = c > 0 ? c * rt : c * rb; return [p[0] + nn[0] * sn * rn, p[1] + nn[1] * sn * rn - (c < 0 ? -c * wide * 0.12 * k : 0), p[2] + z]; };
  const bone = (u, v) => { const j = Math.round(v * (nv - 1)), l = v * T, k = Math.min(1, Math.max(0, (l - Le) / (0.09 * H) + 0.5)); if (o.robe && j < 9) { const f = 1 - ss(2, 9, j), W = Object.fromEntries(hit(u, Math.min(j, 2)).w.map(([b, w]) => [b, w * f])); W['arm' + s] = (W['arm' + s] || 0) + 1 - f; return Object.entries(W); } return [['arm' + s, 1 - k], ['fore' + s, k]].filter((x) => x[1] > 0.001); };
  return { nu: o.nu ?? 20, nv, wrap: true, at, crease, tuck: tk * 0.0205, root: o.robe && ((u, v) => { const a = u * Math.PI * 2 * turn, h = robeHit(o.robe, V.mix(P0, E, Math.min(v * T, row * 2) / Le), [0, 1, 2].map((k) => n0[k] * Math.sin(a) + (k === 2 ? Math.cos(a) : 0))); return h && [h.ao, h.cv]; }), Le, T, row, bone, pin: (u, v) => (v * (nv - 1) < 2.5 ? 1 : 0.16 * Math.pow(Math.max(0, Math.cos(u * Math.PI * 2)), 3)), hold: o.hold ?? [34, 4], gravity: 1, drag: o.drag ?? 1.4, carry: 0.8, iter: 5, bend: 0.22, pad: o.pad ?? 0.015, skip: ['head', 'neck', 'legL', 'legR', 'shinL', 'shinR', 'fore' + (s === 'L' ? 'R' : 'L')], mat: o.mat, sub: 3 };
}
/** 配 silkSleeve：把褶的明暗烙进布里（谷暗脊亮），袖口镶边；袖根的明暗照抄袍面上那一点、云纹渐隐，接缝两边看着就是同一块布 */
export function silkBake(cloth, edge = 0.92) { const uv = cloth.geo.attributes.uv.array.slice(), D0 = cloth.d, f = D0.crease; clothBake(cloth, (u, v) => [v > edge ? 1 : 0.34 * (1 - ss(D0.row * 1.2, D0.row * 3.6, v * D0.T)), 0, 1]); const b = cloth.geo.attributes.bake.array; for (let i = 0; i < uv.length / 2; i++) { const q = f(uv[i * 2], uv[i * 2 + 1]), k = D0.root ? 1 - ss(D0.row * 0.8, D0.row * 3.4, uv[i * 2 + 1] * D0.T) : 0, h = k > 0 ? D0.root(uv[i * 2], uv[i * 2 + 1]) : null; b[i * 4] = 255 * lerp(Math.min(1, 0.74 + 0.42 * q), h ? h[0] : 0.8, k); b[i * 4 + 1] = 255 * lerp(0.53 + 0.36 * Math.min(0.4, q), h ? h[1] : 0.53, k); } creased(cloth, uv); }
/** 模拟完的布面再压上一层褶：位置沿法线推，法线照新位置重算。另管两件事，都是为了抬手那半秒不碎：牵绳和贴身 */
function creased(c, uv) {
  const { MU, MV, nu, nv } = c, n = MU * MV, h = new Float32Array(n), s0 = c.skin, P = c.geo.attributes.position.array, N = c.geo.attributes.normal.array, D0 = c.d; for (let i = 0; i < n; i++) h[i] = D0.crease(uv[i * 2], uv[i * 2 + 1]) * D0.tuck;
  // 每个布点离手臂轴线本来有多远：贴臂的那一圈几乎不许离队，垂着的下摆才有晃的余地
  const free = new Float32Array(nu * nv); { const s = c.d.name?.endsWith('L') || c.pts[nu * nv - 1][0] > 0 ? 'L' : 'R', J = c.a.J, A = J['arm' + s], E = J['fore' + s], W = J['hand' + s], seg = (p, a, b) => { const e = V.sub(b, a), q = V.sub(p, a), t = Math.min(1.3, Math.max(0, (q[0] * e[0] + q[1] * e[1] + q[2] * e[2]) / (e[0] ** 2 + e[1] ** 2 + e[2] ** 2))); return Math.hypot(...[0, 1, 2].map((k) => q[k] - e[k] * t)); }; for (let k = 0; k < nu * nv; k++) { const r = Math.min(seg(c.pts[k], A, E), seg(c.pts[k], E, W)); free[k] = 0.012 + 1.25 * Math.max(0, r - 0.05 * c.a.H); } }
  let quick = 0, last = null; const sim0 = c.simStep, reset0 = c.simReset; c.simReset = function () { quick = 0; last = null; reset0.call(this); };
  const tidy = (dt) => { const { x, g, root } = c, sc = c.sc ?? 1, e = (nv - 1) * nu * 3; // 袖口这一帧比身子快多少
    let sp = 0; if (last && dt > 0) sp = Math.hypot(g[e] - root[0] - last[0], g[e + 1] - root[1] - last[1], g[e + 2] - root[2] - last[2]) / dt / sc; last = [g[e] - root[0], g[e + 1] - root[1], g[e + 2] - root[2]]; quick = Math.max(ss(1.1, 2.6, sp), quick - dt / 0.4); const f = ss(0, 1, quick) * 0.92;
    for (let j = 3; j < nv; j++) {
      let a = 0, b = 0, d = 0; for (const i of [nu - 1, 0, 1]) { const k = (j * nu + i) * 3; a += (g[k] - x[k]) / 3; b += (g[k + 1] - x[k + 1]) / 3; d += (g[k + 2] - x[k + 2]) / 3; } const l = Math.hypot(a, b, d), m = (0.03 + 0.03 * j / nv) * sc, q = l > m ? 1 - m / l : 0; // 牵绳：贴着胳膊上沿的那一线离开太远，整圈平移跟上
      for (let i = 0; i < nu; i++) { const o = j * nu + i, k = o * 3; if (q) { x[k] += a * q; x[k + 1] += b * q; x[k + 2] += d * q; } const X = x[k] - g[k], Y = x[k + 1] - g[k + 1], Z = x[k + 2] - g[k + 2], r = Math.hypot(X, Y, Z), lim = free[o] * sc, z = Math.min(1, lim / (r || 1)) * (1 - f); if (z < 0.999) { x[k] = g[k] + X * z; x[k + 1] = g[k + 1] + Y * z; x[k + 2] = g[k + 2] + Z * z; } } } };
  c.simStep = function (dt) { sim0.call(this, dt); if (this.on) { tidy(dt); this.skin(); } };
  c.skin = function () {
    s0.call(this); const sc = this.sc ?? 1; for (let i = 0; i < n; i++) { const k = i * 3, a = h[i] * sc; P[k] += N[k] * a; P[k + 1] += N[k + 1] * a; P[k + 2] += N[k + 2] * a; }
    for (let j = 0; j < MV; j++) for (let i = 0; i < MU; i++) { const l = (j * MU + (i > 0 ? i - 1 : MU - 2)) * 3, r = (j * MU + (i < MU - 1 ? i + 1 : 1)) * 3, u = (Math.max(0, j - 1) * MU + i) * 3, w = (Math.min(MV - 1, j + 1) * MU + i) * 3, ax = P[r] - P[l], ay = P[r + 1] - P[l + 1], az = P[r + 2] - P[l + 2], bx = P[w] - P[u], by = P[w + 1] - P[u + 1], bz = P[w + 2] - P[u + 2]; const nx = by * az - bz * ay, ny = bz * ax - bx * az, nz = bx * ay - by * ax, q = 1 / (Math.hypot(nx, ny, nz) || 1), k = (j * MU + i) * 3; N[k] = nx * q; N[k + 1] = ny * q; N[k + 2] = nz * q; }
  };
}
/**
 * 下摆跟着两条腿走：每步模拟完做两件事。
 *  1 牵绳：整圈布的中心落后（被风和惯性甩开）超过几厘米就平移跟上，走得再快袍子也不会和腿脱开；
 *  2 包腿：把小腿、靴筒、靴子看成一串球，每一圈布都撑到能把够得着的球全围住（取支撑面，撑出来是圆鼓鼓的一圈，不会顶出个尖）。
 * 鞋尖留在外头。坐下、蹲下时小腿不是竖着的，这套撑法不成立，自动退出。
 */
export function wrapLegs(w) {
  const c = w.cloths.skirt, { nu, nv } = c, H = w.H, B = []; for (const s of 'LR') { const G = w.J['shin' + s], F = w.J['foot' + s]; for (let i = 0; i <= 5; i++) { const t = i / 5; B.push({ i: INDEX['shin' + s], p: [lerp(G[0], F[0], t), lerp(G[1], F[1] * 1.1, t), lerp(G[2], F[2], t)], r: (0.036 + 0.008 * t) * H }); } for (const [z, y, r] of [[-0.024, 0.6, 0.032], [0.012, 0.75, 0.034], [0.042, 0.62, 0.028]]) B.push({ i: INDEX['foot' + s], p: [F[0], F[1] * y, F[2] + z * H], r: r * H }); }
  const X = B.map(() => [0, 0, 0]), T1 = [0, 0, 0], q = new THREE.Vector3(), sim0 = c.simStep, need = new Float32Array(nu), dx = new Float32Array(nu), dz = new Float32Array(nu), rad = new Float32Array(nu);
  c.simStep = function (dt) {
    sim0.call(this, dt); if (!this.on) return; const M = w.root.matrixWorld, sc = this.sc ?? 1, { x, g } = this, hip = w.pos[INDEX.hips][1], leg = Math.min(...[...'LR'].map((s) => (hip - w.pos[INDEX['shin' + s]][1]) / (w.J.hips[1] - w.J['shin' + s][1]))), k0 = ss(0.62, 0.85, leg); if (k0 <= 0) return; // leg：大腿还竖着几成
    B.forEach((b, i) => { w.skin(T1, b.i, b.p); q.set(T1[0], T1[1], T1[2]).applyMatrix4(M); X[i][0] = q.x; X[i][1] = q.y; X[i][2] = q.z; });
    for (let j = 1; j < nv; j++) { const v = j / (nv - 1); let a = 0, b = 0, cx = 0, cy = 0, cz = 0; for (let i = 0; i < nu; i++) { const k = (j * nu + i) * 3; a += g[k] - x[k]; b += g[k + 2] - x[k + 2]; cx += x[k]; cy += x[k + 1]; cz += x[k + 2]; } a /= nu; b /= nu; cx /= nu; cy /= nu; cz /= nu;
      const l = Math.hypot(a, b), m = (0.012 + 0.06 * v) * sc, z = l > m ? (1 - m / l) * k0 : 0; if (z) { for (let i = 0; i < nu; i++) { const k = (j * nu + i) * 3; x[k] += a * z; x[k + 2] += b * z; } cx += a * z; cz += b * z; }
      for (let i = 0; i < nu; i++) { const k = (j * nu + i) * 3, X0 = x[k] - cx, Z0 = x[k + 2] - cz, r = Math.hypot(X0, Z0) || 1e-6; dx[i] = X0 / r; dz[i] = Z0 / r; rad[i] = r; let s = 0; for (let e = 0; e < B.length; e++) { const p = X[e], R = (B[e].r + 0.012) * sc, up = p[1] - x[k + 1], rr = up >= 0 ? (up < 0.16 * sc ? R : R * (1 - ss(0.16 * sc, 0.4 * sc, up))) : up > -R ? Math.sqrt(R * R - up * up) : 0; if (rr <= 0) continue; const f = up > 0.16 * sc ? 1 - ss(0.16 * sc, 0.4 * sc, up) : 1, h = ((p[0] - cx) * dx[i] + (p[2] - cz) * dz[i]) * f + rr; if (h > s) s = h; } need[i] = Math.max(0, s - r); }
      for (let i = 0; i < nu; i++) { const e = Math.max(need[i], 0.5 * (need[i] + 0.5 * (need[(i + 1) % nu] + need[(i + nu - 1) % nu]))) * k0; if (e > 0) { const k = (j * nu + i) * 3; x[k] += dx[i] * e; x[k + 2] += dz[i] * e; } } }
    this.skin(); };
}
/** 下摆认得脚：给两只靴子各加一根碰撞胶囊，走起来脚后跟顶着布，不会从袍子后面戳出来 */
export function feetIn(w, r = 0.034) { for (const s of 'LR') { const f = w.J['foot' + s], y = f[1] * 0.55, c = { i: INDEX['foot' + s], a: [f[0], y, f[2] - 0.022 * w.H], b: [f[0] + Math.sign(f[0]) * 0.004 * w.H, y * 1.3, f[2] + 0.1 * w.H], ra: r * w.H, rb: r * 0.86 * w.H, A: [0, 0, 0], B: [0, 0, 0] }; w.caps.push(c); w.cloths.skirt.caps.push(c);
  const g = w.J['shin' + s], b = { i: INDEX['shin' + s], a: [lerp(g[0], f[0], 0.3), lerp(g[1], f[1], 0.38), 0.006 * w.H], b: [f[0], f[1] * 1.15, 0.004 * w.H], ra: 0.037 * w.H, rb: 0.035 * w.H, A: [0, 0, 0], B: [0, 0, 0] }; w.caps.push(b); w.cloths.skirt.caps.push(b); } } // 靴筒比小腿粗一圈，给下裳加一只套子；登记进 w.caps 才会逐帧跟着腿走，别的布名单早取好了，不会白算
/** 下裳：从腰带里一圈垂到脚面。ring = 雕刻时量出的腰线（meta.waist） */
export function skirt(J, H, ring, o = {}) {
  const y0 = ring[0][1] + 0.012, y1 = o.hem ?? 0.035 * H, n = ring.length, at = (u, v) => { const f = u * n, i = Math.floor(f) % n, a = ring[i], b = ring[(i + 1) % n], t = f - Math.floor(f), x = lerp(a[0], b[0], t), z = lerp(a[2], b[2], t), l = Math.hypot(x, z), an = u * Math.PI * 2, r = lerp(l * 0.97, (o.flare ?? 0.135) * H * (1 + (o.back ?? 0) * Math.max(0, -Math.cos(an))), Math.pow(v, 0.85)) * (1 + (o.pleat ?? 0.1) * Math.sqrt(v) * (Math.sin(an * 9 + 0.6) * 0.7 + 0.5 * Math.sin(an * 5 + 2))); return [x / l * r, lerp(y0, y1, v), z / l * r * lerp(1, 0.86, v)]; };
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
