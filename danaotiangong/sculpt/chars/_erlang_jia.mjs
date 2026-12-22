// 二郎神的护心甲与披膊（erlang.mjs 用它，自己不能单独构建）。
// 甲叶、杏核、护肩的圈都直接写成网格，不走“距离场 → 成网 → 减面”：硬棱上一减面，明暗就碎成一块块三角。
// 每一个面自成一片、各用各的法线，棱是两片的交线；整件甲不参加引擎的自动减面（src/cast/erlang.js 里标了）。
import * as S from '../lib/sdf.mjs';
import { sheet, tubeMesh, merge, polygonize, simplify, normals, bakeAO, bakeCurv } from '../lib/mesh.mjs';
const { v3, sstep, clamp, lerp } = S, D2 = Math.PI / 180;
const N = (m) => m.pos.length / 3, fill = (n, v) => new Float32Array(n).fill(v);
/** 给一片网格记上 m1 亮边、m2 珐琅、cv 曲率（.5 平，大则磨亮，小则藏灰）、tag 归哪一组蒙皮 */
const dress = (m, { m1 = 0, m2 = 0, cv = .5, tag = 0 } = {}) => Object.assign(m, { m1: fill(N(m), m1), m2: fill(N(m), m2), cv: typeof cv === 'number' ? fill(N(m), cv) : Float32Array.from({ length: N(m) }, (_, i) => cv(m.uv[i * 2], m.uv[i * 2 + 1])), tag });
/** 雕出来的底子：顶点法线取自距离场，减面时加重法线的份量 */
const carve = (sdf, voxel, tris, o = {}) => { const m = normals(simplify(polygonize(sdf, { voxel }), tris, { nw: .08 }), sdf, { eps: voxel * .5, crease: 40 }); dress(m, { ...o, cv: .5 }); m.cv = bakeCurv(m, sdf, voxel * 2.5); return m; };
/** 合成一件：anchor.x 的整数位记组号，蒙皮函数认它（顶点位置分不清哪片叠在哪片上面） */
const pack = (list, occ, ao) => { for (const m of list) { m.anchor = new Float32Array(m.pos); if (!m.uv) m.uv = new Float32Array(N(m) * 2); for (let i = 0; i < N(m); i++) m.anchor[i * 3 + 1] += 100 * m.tag; } const o = merge(...list); o.foldK = Float32Array.from(list.flatMap((m) => [...m.cv])); o.aoK = bakeAO(o, occ, ao).map((v, i) => (Math.round((o.anchor[i * 3 + 1] - 1.4) / 100) === 4 ? v * .62 : v)); /* 翎子收一点光：又薄又斜，迎着光会整片烧白 */ delete o.uv; return o; };
export const tagOf = (y) => Math.round((y - 1.4) / 100);
/** 一圈圈套起来的杏核：rings = [[缩放, 高, 本圈到下一圈那一带的 m1, m2, cv], …]，P(X,Y,高)→世界点。每一带单独成片，棱才是硬的 */
const kernel = (w, hh, rings, P, nu = 32) => { const out = [], pt = (s, z, a) => { const q = (a % 1) * 4, k = q < 1 ? q : q < 2 ? 2 - q : q < 3 ? q - 2 : 4 - q, y = q < 1 || q >= 3 ? 1 - k : k - 1, Y = Math.sign(y) * Math.abs(y) ** .8, X = Math.pow(Math.max(0, 1 - Math.abs(Y) ** 1.7), .9) * (q < 2 ? 1 : -1); return P(X * w * s[0], Y * hh * s[1], z); };
  for (let i = 0; i < rings.length - 1; i++) { const [a, za, m1, m2, cv] = rings[i], [b, zb] = rings[i + 1], s = (q) => (Array.isArray(q) ? q : [q, q]); for (const [u0, u1] of [[0, .5], [.5, 1]]) out.push(dress(sheet((u, v) => pt(v3.mix([...s(a), 0], [...s(b), 0], v), lerp(za, zb, v), lerp(u0, u1, u)), { nu: nu / 2, nv: 1, flip: true }), { m1, m2, cv })); } return out; };

/** 护心甲。body 光面的甲壳（带领口、袖窿、下沿的开口）；solid 没开口的整甲，用来量甲面高度；neck 领口椭球 {c,r}、hole 袖窿 {a,d,r0,r1}、low(x) 下沿高度：三道卷边沿着开口的真实边线走 */
export function cuirassMesh({ body, solid, neck, hole, low, fast, occ, buckle }) {
  const L = [carve(body, fast ? .0032 : .0021, 2950)], bead = (pts, seg, r = .0072) => L.push(dress(tubeMesh([...pts, pts[0]], [[r, r], [r, r]], { seg, rad: 6, caps: false }), { m1: 1, cv: .62 }));
  // 从甲壳里头往外找，第一次露出来的地方就是开口的边
  const exit = (fn, a, b) => { let k = a; while (k < b && solid.d(fn(k)) < 0) k += (b - a) / 60; let lo = k - (b - a) / 60, hi = k; for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; solid.d(fn(m)) < 0 ? (lo = m) : (hi = m); } return fn(lo); };
  bead(Array.from({ length: 30 }, (_, i) => { const a = i / 30 * 2 * Math.PI; return exit((f) => v3.add(neck.c, [neck.r[0] * Math.sin(f) * Math.sin(a), -neck.r[1] * Math.cos(f), neck.r[2] * Math.sin(f) * Math.cos(a)]), .05, 2.4); }), 44);
  { const { a: o, d, r0, r1, len } = hole, e1 = [0, 0, 1], e2 = v3.norm(v3.cross(d, e1)), pts = Array.from({ length: 28 }, (_, i) => { const b = i / 28 * 2 * Math.PI, q = v3.add(v3.mul(e1, Math.cos(b)), e2, Math.sin(b)); return exit((f) => (f < Math.PI / 2 ? v3.add(v3.add(o, d, -r0 * Math.cos(f)), q, r0 * Math.sin(f)) : v3.add(v3.add(o, d, (f - Math.PI / 2) * len), q, lerp(r0, r1, f - Math.PI / 2))), .05, 2.5); }); bead(pts, 36); bead(pts.map(([x, y, z]) => [-x, y, z]), 36); }
  bead(Array.from({ length: 48 }, (_, i) => { const a = i / 48 * 2 * Math.PI, n = [Math.sin(a), 0, Math.cos(a)]; let x = .15 * n[0], q; for (let k = 0; k < 8; k++) { const y = low(x); q = solid.hit([n[0] * .5, y, n[2] * .5], [-n[0], 0, -n[2]]); x = q[0]; } return [q[0], low(q[0]) + .004, q[2]]; }), 60, .008);
  const memo = new Map(), F = (x, y) => { const k = x.toFixed(4) + y.toFixed(4); let q = memo.get(k); if (q === undefined) { const e = .0015, z = (a, b) => solid.hit([a, b, .5], [0, 0, -1])[2], z0 = z(x, y); q = { z: z0, n: v3.norm([-(z(x + e, y) - z(x - e, y)) / (2 * e), -(z(x, y + e) - z(x, y - e)) / (2 * e), 1]) }; memo.set(k, q); } return q; };
  // 人字甲叶：左右各半，在中线上对接成一道脊。一片 = 斜面（自上而下慢慢翘起）+ 底口的圆倒角（亮边）+ 翻回去的底沿。往两肋渐渐伏平，融进甲壳
  const GAP = .056, TOP = 1.452, W = (y) => lerp(.112, .142, sstep(1.26, 1.5, y)), lift = .0085;
  const at = (m, s, c, o) => { const w = W(c + .04), x = s * w, y = c + .5 * x, q = F(x, y), f = 1 - sstep(.72, 1, s); return v3.add([m * x, y, q.z], [m * q.n[0], q.n[1], q.n[2]], o * f - .0022 * (1 - f)); };
  // 顶上一片的上缘、每片靠肋的外端都贴着甲壳没进去：那里的法线渐渐换成甲壳自己的，反光才接得上，看不出一圈豁口
  const melt = (g, k) => { for (let i = 0; i < N(g); i++) { const s = g.uv[i * 2], v = g.uv[i * 2 + 1], w = Math.max(sstep(.5, .9, s), k ? 0 : 1 - sstep(.3, .95, v)); if (w <= 0) continue; const x = g.pos[i * 3], n = F(Math.abs(x), g.pos[i * 3 + 1]).n, q = v3.norm(v3.mix([g.nrm[i * 3], g.nrm[i * 3 + 1], g.nrm[i * 3 + 2]], [x < 0 ? -n[0] : n[0], n[1], n[2]], w)); g.nrm.set(q, i * 3); } return g; };
  for (let k = 0; k < 4; k++) for (const m of [1, -1]) { const c1 = TOP - GAP * k, c0 = c1 + (k ? GAP + .006 : .05), fl = m < 0, so = (v) => (k ? .001 : -.001) + lift * v ** 1.2;
    L.push(dress(melt(sheet((s, v) => at(m, s, lerp(c0, c1 + .0045, v), so(v)), { nu: 12, nv: 3, flip: !fl }), k), { cv: (u, v) => (k ? .3 + .2 * sstep(0, .5, v) : .5) }));
    L.push(dress(sheet((s, v) => { const a = v * 100 * D2; return at(m, s, c1 + .0045 - .0045 * Math.sin(a), lift - .0034 * (1 - Math.cos(a))); }, { nu: 12, nv: 3, flip: !fl }), { m1: 1, cv: .6 }));
    L.push(dress(sheet((s, v) => at(m, s, c1 + .001 * v, lerp(lift - .004, -.002, v)), { nu: 12, nv: 1, flip: !fl }), { cv: .25 })); }
  // 中线的脊：一条细亮棱从领口压到最下一片，甲叶左右两半的接缝藏在它底下
  for (const [y0, y1, o, R] of [[1.222, 1.386, .0072, [.0036, .0042, .0036]], [1.575, 1.64, .0012, [.0034, .0026, .0008]]]) L.push(dress(tubeMesh([0, 1, 2, 3, 4].map((i) => { const y = lerp(y0, y1, i / 4); return [0, y, F(0, y).z + o]; }), R.map((x) => [x, x * .8]), { seg: 10, rad: 6, up: [1, 0, 0] }), { m1: 1, cv: .6 }));
  // 胸口一枚竖杏核（与额上那只眼同一母题）：斜裙、平沿、沉下去的石青、正中一粒带脊的银仁
  const cy = 1.482, zc = (y) => F(0, clamp(y, 1.38, 1.58)).z, K = (X, Y, o) => { const y = cy + Y, b = zc(y); return [X, y, o < -.5 ? F(X, y).z - .003 : b + o]; }; // 高写 -1 = 落到甲面上
  L.push(...kernel(.047, .102, [[1.06, -1, 0, 0, .4], [[1, .995], .0125, 1, 0, .6], [.965, .0155, 1, 0, .6], [[.77, .84], .0155, 0, 0, .3], [[.735, .81], .0105, 0, 1, .5], [[.335, .4], .0095, 0, 0, .3], [[.31, .37], .012, 1, 0, .7], [[.02, .3], .0225, 1, 0, .6], [0, .0225, 0, 0, .5]], K));
  // 带扣：横着的杏核，叠在腰带正中
  if (buckle) { const [by, bz] = buckle; L.push(...kernel(.03, .058, [[1.05, -.006, 0, 0, .4], [1, .006, 1, 0, .6], [.93, .0095, 1, 0, .6], [[.7, .8], .0095, 0, 0, .3], [[.66, .77], .0045, 0, 1, .5], [[.34, .42], .004, 0, 0, .3], [[.3, .38], .007, 1, 0, .7], [[.02, .3], .0155, 1, 0, .6], [0, .0155, 0, 0, .5]], (X, Y, o) => [Y, by - X, bz + o - 2.2 * Y * Y], 24).map((m) => { m.tag = 1; return m; })); }
  return pack(L, occ, { dist: .1, rays: fast ? 10 : 18, bias: .003 });
}

/** 披膊：肩头一只圆盖，下面两圈喇叭口的臂甲一片套一片，后面三枚翎贴着肩头往后掠。只出左侧，右侧镜像。
 *  每一件都是硬的，按件分给锁骨与上臂（组号 1..4），抬臂时一节一节错开转，不会被扯成碎片；圈口里有一层沉进去的衬，从腋下仰看也没有洞 */
export function pauldronMesh({ A, dU, pn, fast, occ }) {
  const e1 = [0, 0, 1], up = v3.mul(pn, -1), P = (t, r, a, kz = 1.07) => v3.add(v3.add(v3.add(A, dU, t), up, Math.cos(a) * r), e1, Math.sin(a) * r * kz), L = [];
  // 圆盖：半只扁球，靠颈的一面收平（埋在甲壳里），正中与两旁五道放射的棱
  let cap = S.ellipsoid([.094, .087, .1], v3.add(A, dU, -.005)).inter(S.plane(dU, v3.dot(v3.add(A, dU, .026), dU)), .004).inter(S.plane(v3.norm([-1, .45, 0]), (-(A[0] - .088) + .45 * A[1]) / Math.hypot(1, .45)), .012);
  for (const a of [-52, -26, 0, 26, 52]) cap = cap.stroke([-.052, -.012, .024].map((t) => P(t - .005, .09, a * D2)), .009, a ? .003 : .006, { taper: .5 });
  const rosette = S.union(.002, S.ellipsoid([.028, .028, .012]), S.torus(.03, .0055, [0, 0, 0], [90, 0, 0])).rot(0, 90, 0).rot(0, 0, 40).at(v3.add(A, [.058, .062, .002]));
  L.push(carve(cap, fast ? .003 : .002, 760, { tag: 1 }), carve(rosette, .0018, 220, { tag: 1 }));
  // 环：在棱的位置多给两个顶点，其余地方省着用
  const AN = []; for (let i = 0; i < 28; i++) AN.push(i / 28 * Math.PI * 2); const angs = AN, rib = (a) => { const d = a > Math.PI ? a - 2 * Math.PI : a; let q = 0; for (const c of [-51.4, -25.7, 0, 25.7, 51.4]) q = Math.max(q, 1 - Math.abs(d / D2 - c) / 9); return Math.max(0, q); };
  const ring = (prof, o, ribs = 0) => dress(sheet((u, v) => { const i = Math.round(u * 28) % 28, a = angs[i], j = v * (prof.length - 1), n = Math.min(prof.length - 2, Math.floor(j)), f = j - n, t = lerp(prof[n][0], prof[n + 1][0], f), r = lerp(prof[n][1], prof[n + 1][1], f); return P(t, r + ribs * rib(a), a); }, { nu: 28, nv: prof.length - 1, closeU: true }), o);
  const bell = (t0, t1, r0, r1, tag) => { L.push(ring([[t0, r0], [lerp(t0, t1, .55), lerp(r0, r1, .75)], [t1, r1]], { tag, cv: (u, v) => .28 + .22 * sstep(0, .7, v) }, .0035));
    L.push(ring([[t1, r1], [t1 + .001, r1 + .0045], [t1 + .0055, r1 + .0052], [t1 + .0085, r1 + .0012], [t1 + .0065, r1 - .003]], { tag, m1: 1, cv: .6 }));
    L.push(ring([[t1 + .0065, r1 - .003], [t1 - .009, r1 - .006], [t1 - .012, .052]], { tag, m2: 1, cv: .4 })); };
  L.push(ring([[.021, .0835], [.0215, .0885], [.026, .0895], [.0295, .086], [.028, .08], [.02, .069]], { tag: 1, m1: 1, cv: .6 }));
  bell(-.004, .073, .071, .0845, 2); bell(.044, .128, .066, .0795, 3);
  // 翎：肩头后侧三枚柳叶刃，根在圆钉底下，贴着肩往后掠、梢头微微上扬；正面仰看时躲在圆盖后面，侧面看是三道往后的刃
  for (const [len, el, w, o] of [[.2, 22, .021, 0], [.178, 6, .02, 1], [.142, -10, .018, 2]]) { const root = v3.add(A, [.05 + .006 * o, .072 - .016 * o, -.016]), pts = []; for (let i = 0; i <= 5; i++) { const t = i / 5, b = (el + 16 * t * t) * D2, r = len * t; pts.push(v3.add(root, [.03 * t - .016 * t * t, Math.sin(b) * r, -Math.cos(b) * r])); }
    L.push(dress(tubeMesh(pts, [[w * .5, .004], [w * .95, .0052], [w, .005], [w * .82, .004], [w * .5, .0028], [.0008, .0006]], { seg: 9, rad: 8, up: [1, .35, 0] }), { tag: 4, cv: .55 })); }
  const one = pack(L, occ, { dist: .09, rays: fast ? 10 : 18, bias: .003 }), flip = { ...one, pos: one.pos.slice(), nrm: one.nrm.slice(), anchor: one.anchor.slice(), idx: one.idx.slice() };
  for (let i = 0; i < N(one); i++) { flip.pos[i * 3] *= -1; flip.nrm[i * 3] *= -1; flip.anchor[i * 3] *= -1; } for (let t = 0; t < flip.idx.length; t += 3) { const b = flip.idx[t + 1]; flip.idx[t + 1] = flip.idx[t + 2]; flip.idx[t + 2] = b; }
  const o = merge(one, flip); o.foldK = Float32Array.from([...one.foldK, ...one.foldK]); o.aoK = Float32Array.from([...one.aoK, ...one.aoK]); return o;
}
/** 披膊各件的归属：1 圆盖 2、3 两圈臂甲 4 翎 */
export const PAUL = { 1: [.55, .45], 2: [.22, .78], 3: [0, 1], 4: [.75, .25] };
