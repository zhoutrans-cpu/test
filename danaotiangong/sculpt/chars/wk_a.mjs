// 悟空的脸·甲“小猴长大了”：从小猴那颗头长出来的少年英雄。只雕头，身体沿用 wukong.bin；骨架与粗胎在 wukong_base.mjs。
// 部件：head(含颈) ear 眼与眼睑 齿舌 brow(眉) lockM(颊毛的毛尖) tuft(头顶一撮，戴冠时收起) p_head(给壳层毛的粗面)
// 遮罩：m1 = 毛区(1 长毛 → 0 裸皮)；m2：毛区里 = 浅色毛，裸皮上 = 朱砂的浓淡，≥.9 = 口腔内壁。眼睑 m1 = 眼线。
// 单位：u = 头高，h(x,y,z) 以头心为原点。颈部切口、颈部权重与身体共用，别动，否则脖子会裂。
import { rough, H, HD, HC, HEADS } from './wukong_base.mjs';
import * as S from '../lib/sdf.mjs';
import { tubeMesh, merge } from '../lib/mesh.mjs';
const { v3, sstep, clamp } = S;

export default ({ fast } = {}) => {
  const R = rough(), J = R.J, u = HD, h = (x, y, z) => [HC[0] + x * u, HC[1] + y * u, HC[2] + z * u], r3 = (a, b, c) => [a * u, b * u, c * u];
  const er = 0.173 * u, EY = [0.19, -0.045, 0.186]; // 眼球是旧版的 1.35 倍，埋得深，只露一片弧面
  for (const [s, m] of [['L', 1], ['R', -1]]) { J['eye' + s] = h(m * EY[0], EY[1], EY[2]); J['lidU' + s] = [...J['eye' + s]]; J['lidD' + s] = [...J['eye' + s]]; J['brow' + s] = h(m * 0.17, 0.14, 0.36); J['mouth' + s] = h(m * 0.158, -0.24, 0.345); }
  J.jaw = h(0, -0.19, 0.02);

  // ————————————————————————————————— 眼形：正面投影里的上下睑曲线（x 向外眼角为正，单位 = 眼球半径）。上睑平直压住虹膜，外眼角高出内眼角约 14 度
  const curve = (pts) => { const q = S.spline(pts, 80); return (x) => { if (x <= q[0][0]) return q[0][1]; for (let i = 1; i < q.length; i++) if (x <= q[i][0]) { const a = q[i - 1], b = q[i]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] + 1e-9); } return q[q.length - 1][1]; }; };
  const XI = -0.76, XO = 0.83;
  const Yu = curve([[XI, -0.2], [-0.6, 0.15], [-0.3, 0.41], [0.08, 0.55], [0.48, 0.55], [XO, 0.34]]), Yd = curve([[XI, -0.22], [-0.55, -0.43], [-0.12, -0.53], [0.3, -0.45], [0.66, -0.13], [XO, 0.31]]);
  const lidI = er + 0.0009, lidO = er + 0.0038;
  const lid = (up) => S.custom((x, y, z) => { // 以眼心为原点的一片球壳，边缘沿睑线
    const r = Math.hypot(x, y, z) + 1e-9, xn = x / r, rho = Math.max(0.05, Math.sqrt(Math.max(0, 1 - xn * xn))), ph = Math.atan2(y, z), rr = (up ? lidO + 0.0006 : lidO) - 0.0014 * sstep(0.45, 0.85, xn), sh = Math.abs(r - (rr + lidI) / 2) - (rr - lidI) / 2;
    const e = Math.asin(clamp((up ? Yu(xn) : Yd(xn)) / rho, -0.98, 0.98)); let a = up ? e - ph : ph - e, b = up ? (ph < -1.6 ? ph + 6.283 : ph) - e - 1.45 : e - (ph > 1.6 ? ph - 6.283 : ph) - 0.6; a *= rho * r; b *= rho * r; // 壳只留够开合用的一截，颧肉顶上来时才不会从皮里戳出来
    return -S.smin(-sh, -Math.max(a, b, (Math.abs(xn) - 0.94) * r), 0.0018);
  }, [[-lidO - 0.002, -lidO - 0.002, -lidO - 0.002], [lidO + 0.002, lidO + 0.002, lidO + 0.002]]);
  // 开窗：上面多让一道，露出一条眼皮；winO 先把窗外的皮肉缓缓削到眼皮高度，眼周才不像面具
  const upM = (xn) => 0.03 + 0.12 * Math.max(0, 1 - xn * xn), win = S.custom((x, y, z) => { const r = Math.hypot(x, y, z) + 1e-9, xn = x / r, yn = y / r, k = Math.max(0, 1 - xn * xn); return Math.max((yn - Yu(xn) - upM(xn)) * r, (Yd(xn) - 0.02 - 0.035 * k - yn) * r, 0.05 * er - z, r - er * 1.3, (XI - 0.07 - xn) * r, (xn - XO - 0.03) * r); }, [[-er * 1.32, -er * 1.32, -er * 0.1], [er * 1.32, er * 1.32, er * 1.32]]);
  const winO = S.custom((x, y, z) => { const r = Math.hypot(x, y, z) + 1e-9, xn = x / r, yn = y / r; return Math.max((yn - Yu(xn) - upM(xn)) * r, (Yd(xn) + 0.06 - yn) * r, 0.05 * er - z, (XI - 0.05 - xn) * r, (xn - XO - 0.01) * r, r - er * (1.16 + 0.3 * sstep(-0.62, -0.05, xn) * (1 - sstep(0.3, 0.85, xn))), lidO + 0.0012 - r); }, [[-er * 1.5, -er * 1.5, -er * 0.1], [er * 1.5, er * 1.5, er * 1.5]]);

  // ————————————————————————————————— 头：颅、面、颧、颌一气呵成
  let head = S.union(0.12 * u,
    S.ellipsoid(r3(0.4, 0.43, 0.42), h(0, 0.05, -0.04)),
    S.ellipsoid(r3(0.28, 0.27, 0.245), h(0, -0.12, 0.1)),
    S.ellipsoid(r3(0.12, 0.085, 0.12), h(0.212, -0.115, 0.17)).mirrorX());
  head = head.add(S.tube([h(0.262, -0.17, -0.02), h(0.178, -0.315, 0.1), h(0, -0.385, 0.225)], [0.07 * u, 0.06 * u, 0.06 * u]).mirrorX(0.05 * u), 0.09 * u);
  // 嘴吻：上唇一整块圆润的“馒头”，下巴小而结实
  head = head.add(S.union(0.05 * u, S.ellipsoid(r3(0.158, 0.102, 0.148), h(0, -0.212, 0.278)), S.ellipsoid(r3(0.082, 0.068, 0.094), h(0.062, -0.228, 0.328)).mirrorX(0.03 * u), S.ellipsoid(r3(0.086, 0.066, 0.092), h(0, -0.362, 0.262))), 0.07 * u);
  // 眉弓：斜飞，外高内低一点点；眼窝先压下去，再垫上眼皮的底子
  head = head.add(S.tube([h(0, 0.105, 0.33), h(0.09, 0.125, 0.338), h(0.2, 0.15, 0.31), h(0.31, 0.145, 0.195)], [0.03 * u, 0.036 * u, 0.036 * u, 0.02 * u]).mirrorX(0.03 * u), 0.08 * u);
  head = head.push2(h(0.17, -0.03, 0.36), r3(0.19, 0.16, 0.2), -0.03 * u);
  head = head.add(S.sphere(lidO + 0.0006, J.eyeL).mirrorX(), 0.035 * u);
  // 鼻：几乎没有鼻梁，鼻头短扁微翘，鼻孔朝前
  const nose = S.union(0.03 * u, S.tube([h(0, 0.06, 0.33), h(0, -0.03, 0.348), h(0, -0.09, 0.378), h(0, -0.13, 0.425)], [0.028 * u, 0.026 * u, 0.028 * u, 0.034 * u]), S.ellipsoid(r3(0.034, 0.025, 0.032), h(0.036, -0.142, 0.418)).mirrorX(0.01 * u));
  head = head.add(nose, 0.04 * u).sub(S.ellipsoid(r3(0.0145, 0.0095, 0.03), h(0.0265, -0.151, 0.452), [-20, 18, 25]).mirrorX(), 0.008 * u);
  // 嘴：没有唇线，只有一道又长又薄、两端上翘的弧
  const W = 0.168, seamY = (x) => { const a = Math.abs(x) / W; return -0.274 + 0.036 * a ** 2.2 - 0.004 * Math.exp(-((x / 0.03) ** 2)); };
  const lipT = fast ? 0.0062 : 0.0034, cres = [], N = 28, thick = (x) => lipT * Math.sqrt(Math.max(0, 1 - Math.abs(x / W) ** 3)); for (let i = 0; i <= N; i++) { const x = -W + (2 * W * i) / N; cres.push([x * u, (seamY(x) + thick(x)) * u]); } for (let i = N - 1; i > 0; i--) { const x = -W + (2 * W * i) / N; cres.push([x * u, (seamY(x) - thick(x)) * u]); }
  const lipZ = (x, y) => { const p = head.hit(h(x, y, 0.8), [0, 0, -1]); return p ? (p[2] - HC[2]) / u : 0.35; }, lipTab = []; for (let i = 0; i <= 20; i++) lipTab.push(lipZ((i * W) / 20, seamY((i * W) / 20)));
  const cav = [0.122, 0.062, 0.125], cavC = [-0.28, 0.23];
  head = head.sub(S.extrude(cres, 0.3 * u).at(0, HC[1], HC[2] + 0.42 * u), 0.011 * u).sub(S.ellipsoid(r3(...cav), h(0, ...cavC)), 0);
  head = head.stroke([h(0, -0.175, 0.46), h(0, -0.215, 0.47), h(0, -0.262, 0.46)], 0.022 * u, -0.004 * u, { taper: 0.4 }); // 人中
  head = head.stroke2([h(0.08, -0.15, 0.41), h(0.145, -0.185, 0.37), h(0.188, -0.232, 0.31)], 0.026 * u, -0.004 * u, { taper: 0.5 }); // 笑纹
  head = head.push2(h(0.178, -0.24, 0.315), r3(0.032, 0.034, 0.05), -0.008 * u); // 嘴角的小涡
  head = head.push(h(0, -0.318, 0.385), r3(0.09, 0.026, 0.07), -0.007 * u); // 颏唇沟
  head = head.push2(h(0.208, -0.155, 0.32), r3(0.13, 0.085, 0.13), 0.022 * u); // 苹果肌
  head = head.sub(winO.at(J.eyeL).mirrorX(), 0.013).sub(win.at(J.eyeL).mirrorX(), 0.0016);
  const bare = head; // 没有颊毛的脸，眉和眼线贴它

  // ————————————————————————————————— 颊毛：两团火。大形雕出来，壳层绒毛长在上面，lockM 再接上散开的毛尖
  const FL = [ // 四个控制点（右手坐标，+x 一侧）、半宽。根扎在耳前到下颌的后缘，脸在前、毛在后，下颌露出来脸才瘦；梢尖扇开、长短相间，剪影才像火而不是围脖
    [[0.31, 0.02, -0.12], [0.43, 0.06, -0.21], [0.535, 0.2, -0.29], [0.6, 0.44, -0.4], 0.1],
    [[0.33, -0.07, -0.03], [0.48, -0.07, -0.11], [0.64, 0.06, -0.2], [0.725, 0.33, -0.32], 0.132],
    [[0.31, -0.155, 0.0], [0.455, -0.185, -0.06], [0.63, -0.1, -0.14], [0.77, 0.12, -0.25], 0.128],
    [[0.26, -0.235, 0.03], [0.38, -0.285, -0.02], [0.545, -0.24, -0.09], [0.69, -0.07, -0.18], 0.106],
    [[0.19, -0.3, 0.05], [0.28, -0.355, 0.01], [0.4, -0.35, -0.04], [0.525, -0.235, -0.12], 0.072],
    // 前面一层短的，压在脸边上
    [[0.32, -0.1, 0.08], [0.4, -0.12, 0.04], [0.49, -0.065, -0.015], [0.55, 0.075, -0.09], 0.056],
    [[0.275, -0.195, 0.09], [0.35, -0.235, 0.055], [0.455, -0.205, 0.0], [0.54, -0.08, -0.07], 0.052]];
  const cheek = S.union(0.02 * u, ...FL.map((q) => { const w = q[4] * u; return S.tube(q.slice(0, 4).map((p) => h(...p)), [[w * 0.8, w * 0.6], [w, w * 0.6], [w * 0.62, w * 0.42], [w * 0.03, w * 0.04]], { up: [0.45, 0.1, 0.9], seg: 26 }); })).mirrorX();
  head = head.add(cheek, 0.022 * u);
  const neck = S.capsule([0, J.neck[1] - 0.04, -0.012], [0, J.head[1], 0.004], 0.05, 0.046);

  // ————————————————————————————————— 耳：小猴的招风耳长大了，上缘带一点尖
  const ec = h(0.385, 0.05, -0.01), earSh = [[0, -0.115], [0.075, -0.1], [0.135, -0.025], [0.155, 0.07], [0.12, 0.15], [0.045, 0.135], [-0.045, 0.085], [-0.065, 0], [-0.05, -0.08]].map(([a, b]) => [a * u, b * u]);
  let earS = S.extrude(earSh, 0.045 * u, { smooth: true, round: 0.016 * u, curve: -0.45 * u });
  earS = earS.sub(S.extrude(earSh.map(([a, b]) => [a * 0.73 + 0.005 * u, b * 0.74 + 0.003 * u]), 0.05 * u, { smooth: true, round: 0.01 * u }).at(0, 0, 0.041 * u), 0.018 * u).add(S.ellipsoid(r3(0.02, 0.034, 0.02), [-0.042 * u, -0.036 * u, 0.02 * u]), 0.016 * u);
  const ear = earS.at(0.055 * u, 0, 0).scale(1.12).rot(0, 30, 0).rot(0, 0, -6).at(ec);

  // ————————————————————————————————— 毛束。一束 = 一条弯曲的芯 + K 片细毛，根部饱满、梢部各走各的；法线按整束的体积给，光照才是一团而不是一片片
  const rnd = S.rng(7), jit = (k) => (rnd() - 0.5) * 2 * k;
  const ribbon = (P, Nn, w, id) => { const n = P.length - 1, pos = [], nrm = [], uv = [], idx = []; for (let i = 0; i <= n; i++) { const t = i / n, T = v3.norm(v3.sub(P[Math.min(n, i + 1)], P[Math.max(0, i - 1)])), sd = v3.norm(v3.cross(Nn[i], T)), ww = w * (0.7 + 0.9 * t) * Math.pow(Math.max(0, 1 - t), 0.7) * 1.2; for (const j of [-1, 1]) { pos.push(...v3.add(P[i], sd, j * ww)); nrm.push(...v3.norm(v3.add(Nn[i], sd, j * 0.35))); uv.push(id + 0.5 + j * 0.48, t); } if (i < n) { const q = i * 2; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } } return { pos: Float32Array.from(pos), nrm: Float32Array.from(nrm), uv: Float32Array.from(uv), idx: Uint32Array.from(idx) }; };
  const clump = (pts, w, out, { K = 9, seg = 6, thick: th = 0.55, fan = 0.5, core = 0, wk = 0.24 } = {}) => {
    const c = pts.map((q) => h(...q)), L = [], fr = (t) => { const F = Cv, i = clamp(t, 0, 1) * 60, a = Math.min(59, Math.floor(i)), p = v3.mix(F[a], F[a + 1], i - a), T = v3.norm(v3.sub(F[Math.min(60, a + 2)], F[Math.max(0, a - 1)])), O = v3.norm(v3.add(out, T, -v3.dot(out, T))); return [p, T, O, v3.cross(O, T)]; }, Cv = S.spline(c, 60), W0 = w * u;
    if (core) { const r = [0.6, 0.82, 0.5, 0.06]; L.push(tubeMesh(S.spline(c, 6).slice(0, 6), r.map((q) => [W0 * q * core, W0 * q * th * core]), { up: out, seg: 7, rad: 7, caps: false })); }
    for (let k = 0; k < K; k++) {
      const a = ((k + 0.5 + jit(0.3)) / K) * Math.PI * 2, r = 0.45 + 0.55 * Math.sqrt(rnd()), len = 1 - 0.3 * rnd() * r + 0.06 * rnd(), dx = jit(fan), dy = jit(fan * 0.7), P = [], Nn = [];
      for (let i = 0; i <= seg; i++) { const t = (i / seg) * len, [p, T, O, B] = fr(t), pr = t < 0.35 ? 0.45 + 0.55 * sstep(0, 0.35, t) : 1 - 0.78 * sstep(0.35, 1, t), ox = Math.cos(a) * r * pr + dx * t * t, oy = (Math.sin(a) * r * pr + dy * t * t) * th; P.push(v3.add(v3.add(p, B, ox * W0), O, oy * W0)); Nn.push(v3.norm(v3.add(v3.add(v3.mul(B, Math.cos(a) * r), O, 0.55 + Math.sin(a) * r), T, -0.15))); }
      L.push(ribbon(P, Nn, W0 * wk * (0.8 + 0.4 * rnd()), Math.floor(rnd() * 24)));
    } return merge(...L);
  };
  // 颊毛的毛尖：每条火舌接三小束，长短错开
  const ML = []; for (const m of [1, -1]) for (const [fi, q] of FL.entries()) { const p = q.slice(0, 4), w = q[4], C = S.spline(p, 30), at = (t) => { const i = Math.min(29.999, Math.max(0, t) * 30), a = Math.floor(i), b = v3.mix(C[a], C[a + 1], i - a); return t <= 1 ? b : v3.add(C[30], v3.sub(C[30], C[27]), (t - 1) * 10); };
    for (let k = 0, nk = fi > 4 ? 2 : 4; k < nk; k++) { const s = (k / (nk - 1)) * 2 - 1, t0 = 0.3 + 0.1 * rnd(), t1 = 1.1 - 0.24 * Math.abs(s) + jit(0.08), pp = [0, 0.35, 0.7, 1].map((f, i) => { const t = t0 + (t1 - t0) * f, b = at(t), T = v3.norm(v3.sub(at(t + 0.03), at(t - 0.03))), B = v3.norm(v3.cross([0.55, 0.1, 0.83], T)), e = (1 - 0.72 * sstep(0.3, 1, t)) * w * 0.62; return v3.add(v3.add(b, B, s * e + jit(0.012) * i), [0.3, 0.1, 0.9], (0.32 - 0.2 * f) * w * (k % 2 ? 1 : 0.4)); }).map((v) => [v[0] * m, v[1], v[2]]);
      ML.push(clump(pp, w * 0.42, v3.norm([m * 0.55, 0.1, 0.83]), { K: fi >= 5 ? 7 : 12, seg: 5, fan: 0.75, wk: 0.16 })); } }
  // 头顶一撮：不服帖，往后上方窜，像没烧完的火
  const TP = [
    [[0.0, 0.43, 0.09], [0.02, 0.6, 0.15], [0.07, 0.76, 0.08], [0.03, 0.93, -0.1], 0.1], [[0.055, 0.43, 0.05], [0.12, 0.57, 0.06], [0.2, 0.69, -0.04], [0.2, 0.8, -0.22], 0.08], [[-0.055, 0.43, 0.06], [-0.09, 0.59, 0.09], [-0.15, 0.72, 0.01], [-0.23, 0.79, -0.15], 0.082],
    [[0.01, 0.44, -0.04], [0.04, 0.62, -0.06], [0.04, 0.73, -0.2], [-0.02, 0.77, -0.4], 0.09], [[-0.07, 0.43, -0.08], [-0.12, 0.56, -0.13], [-0.16, 0.62, -0.27], [-0.17, 0.59, -0.45], 0.075], [[0.08, 0.42, -0.1], [0.14, 0.53, -0.16], [0.17, 0.57, -0.31], [0.13, 0.52, -0.48], 0.072],
    [[0.03, 0.42, 0.14], [0.06, 0.5, 0.21], [0.12, 0.54, 0.24], [0.2, 0.53, 0.26], 0.04]];
  const TL = []; for (const q of TP) TL.push(clump(q.slice(0, 4), q[4], v3.norm([q[0][0] * 4, 0.3, 0.9]), { K: q[4] < 0.05 ? 9 : 24, seg: 6, core: 0.75, thick: 0.75, fan: 0.75, wk: 0.125 }));
  // 顶发：从发际一排排往后梳，贴着头皮起，越靠中线翘得越高，汇进那撮毛里。戴冠时一并收起
  const SP = (a, e, l) => { const d = Math.PI / 180, sa = Math.sin(a * d), ca = Math.cos(a * d); return [(0.4 + l) * sa, 0.05 + (0.43 + l) * ca * Math.sin(e * d), -0.04 + (0.42 + l) * ca * Math.cos(e * d)]; };
  const hair0 = (a) => 27 + 19 * (Math.abs(a) / 48) ** 1.3; // 发际线：正中垂下一个尖，正好接住桃心的美人尖
  for (const [de, n, amax, len] of [[0, 11, 50, 50], [13, 11, 52, 52], [30, 10, 52, 50], [52, 8, 50, 46], [78, 6, 48, 44], [102, 5, 44, 40]]) for (let i = 0; i < n; i++) { const a = ((i + 0.5 + jit(0.25)) / n - 0.5) * 2 * amax, c = 1 - Math.abs(a) / 62, e = hair0(a) + de + jit(4), L = len * (1 + jit(0.18)), da = jit(6) + a * 0.12, up = de < 40 ? 1.25 : 1; TL.push(clump([SP(a, e, -0.03), SP(a + da * 0.3, e + L * 0.33, de < 5 ? 0.004 : 0.016), SP(a + da * 0.7, e + L * 0.68, 0.02 + 0.055 * c * up), SP(a + da, e + L * 0.95, 0.045 + 0.13 * c * up + jit(0.02))], 0.05 + 0.012 * rnd(), v3.norm(v3.sub(SP(a, e + 20, 0.1), SP(a, e + 20, 0))), { K: 11, seg: 5, thick: 0.55, fan: 0.9, wk: 0.17 })); }

  // ————————————————————————————————— 眉：两笔带笔锋的火苗。底下一笔实的，上面铺顺着笔势的毛
  const BC = [[0.055, 0.108], [0.115, 0.14], [0.19, 0.167], [0.262, 0.178], [0.33, 0.19]], BQ = S.spline(BC, 60), onSkin = (X, Y, li) => { const p = bare.hit(h(X, Y, 0.8), [0, 0, -1]), z = p ? (p[2] - HC[2]) / u : 0.1; return [X, Y, z + li]; };
  const bw = (t) => 0.03 * Math.pow(Math.max(0, 1 - t), 0.62) * (0.38 + 0.62 * sstep(0, 0.24, t)) + 0.0015, BL = { L: [], R: [] };
  for (const [k, m] of [['L', 1], ['R', -1]]) {
    const mm = (p) => [p[0] * m, p[1], p[2]], base = [0, 0.12, 0.25, 0.4, 0.55, 0.7, 0.85, 1].map((t) => [t, ...BQ[Math.round(t * 60)]]);
    BL[k].push(tubeMesh(base.map(([, x, y]) => h(...mm(onSkin(x, y, 0.001)))), base.map(([t]) => [bw(t) * 0.8 * u, 0.008 * u * (1 - 0.6 * t)]), { up: [m * 0.25, 0, 1], seg: 14, rad: 8 }));
    for (let i = 0; i < 56; i++) { const t = Math.pow(i / 55, 0.95) * 0.95 - 0.03 * (i < 6 ? 1 : 0), qi = Math.max(0, Math.round(t * 60)), q = BQ[qi], q2 = BQ[Math.min(60, qi + 3)], a0 = Math.atan2(q2[1] - q[1], q2[0] - q[0]), s = ((i * 7) % 5) / 2 - 1 + jit(0.15), a = a0 + 0.12 + 0.34 * s * (1 - 0.7 * t) + 0.12 * (1 - t), l = (0.06 + 0.04 * rnd()) * (1 - 0.35 * t), x = q[0] - Math.sin(a0) * s * bw(t) * 0.7, y = q[1] + Math.cos(a0) * s * bw(t) * 0.7, P = [0, 1, 2, 3].map((j) => { const d = (l * j) / 3, b = a - 0.18 * (j / 3) * s + 0.1 * (j / 3) ** 2; return h(...mm(onSkin(x + Math.cos(b) * d, y + Math.sin(b) * d, 0.013 + 0.004 * j * (1 - t)))); }); BL[k].push(ribbon(P, P.map(() => v3.norm([m * (0.2 + 0.4 * t), 0.1 + s * 0.3, 1])), 0.0075 * u * (1 - 0.3 * t), Math.floor(rnd() * 24))); }
  }

  // ————————————————————————————————— 眼线：上睑缘一道由细到粗的墨，出了外眼角甩一条小尾巴
  const onLid = (xn, dy, rad) => { const y = Yu(xn) + dy, z = Math.sqrt(Math.max(0.02, 1 - xn * xn - y * y)), l = Math.hypot(xn, y, z); return v3.add(J.eyeL, v3.mul([xn / l, y / l, z / l], rad)); };
  const LX = [-0.78, -0.6, -0.35, -0.05, 0.25, 0.5, 0.7, 0.85], outer = onLid(XO, 0.0, lidO), tail = [[0.016, 0.01], [0.036, 0.027], [0.054, 0.048]].map(([a, b]) => bare.snap(v3.add(outer, [a * u, b * u, -a * 1.1 * u]), -0.0004));
  const liner = S.tube([...LX.map((x) => onLid(x, 0.008, lidO + 0.0004)), ...tail], [0.0008, 0.0010, 0.0013, 0.0016, 0.0018, 0.0019, 0.0018, 0.0016, 0.0013, 0.0010, 0.0004], { seg: 44 }).at(v3.mul(J.eyeL, -1));

  // ————————————————————————————————— 齿与舌：上排整齐，左边一颗小虎牙
  const D = 180 / Math.PI, archP = [[-0.112, 0.18], [-0.098, 0.262], [-0.056, 0.325], [0, 0.345], [0.056, 0.325], [0.098, 0.262], [0.112, 0.18]], archD = archP.map((p) => [p[0] * 0.92, p[1] - 0.03]), archAt = (t, A) => { const q = S.spline(A, 60); return q[clamp(Math.round(t * 60), 0, 60)]; };
  const tooth = (t, y, w, hh, up, pt = 0) => { const A = up ? archP : archD, p = archAt(t, A), q = archAt(t + 0.02, A), a = Math.atan2(-(q[1] - p[1]), q[0] - p[0]) * D; return S.ellipsoid(r3(w, hh, 0.015), [0, 0, 0]).inter(S.plane([0, up ? -1 : 1, 0], hh * (pt ? 0.95 : 0.6) * u), 0.004 * u).rot(0, a, 0).at(h(p[0], y, p[1])); };
  const TU = [], TD = [], NT = 10; for (let i = 0; i < NT; i++) { const t = 0.07 + (i * 0.86) / (NT - 1), c = Math.abs(i - (NT - 1) / 2), p = archAt(t, archP), lift = 0.75 * (seamY(p[0]) - seamY(0));
    if (i === 7) TU.push(S.tube([h(p[0], -0.255 + lift, p[1]), h(p[0], -0.29 + lift, p[1] + 0.004), h(p[0] * 1.02, -0.328 + lift, p[1] + 0.002)], [[0.0175 * u, 0.0145 * u], [0.0145 * u, 0.0135 * u], [0.003 * u, 0.004 * u]]));
    else TU.push(tooth(t, -0.278 + lift, 0.0205 - c * 0.0008, 0.042 - c * 0.0025, true)); TD.push(tooth(t, -0.345 + lift * 0.5, 0.0185, 0.02, false)); } // 虎牙只有一颗，在他自己的左边
  const gum = (y, A) => S.tube(A.map((p) => h(p[0] * 0.97, y, p[1] - 0.008)), [[0.013 * u, 0.02 * u]], { up: [0, 1, 0] });
  const teethU = S.union(0.0016, ...TU), teethD = S.union(0.0014, ...TD), tongue = S.union(0.004, S.tube([h(0, -0.345, 0.1), h(0, -0.312, 0.19), h(0, -0.322, 0.295)], [[0.07 * u, 0.034 * u], [0.078 * u, 0.028 * u], [0.05 * u, 0.016 * u]]), gum(-0.352, archD));

  // ————————————————————————————————— 遮罩。桃心：两瓣在眉上，中间一个美人尖，尖在颏
  const HO = [[0, 0.112], [0.045, 0.135], [0.1, 0.192], [0.185, 0.222], [0.272, 0.2], [0.335, 0.125], [0.35, 0.02], [0.33, -0.09], [0.278, -0.195], [0.2, -0.3], [0.11, -0.39], [0, -0.44]], HP = S.spline(HO, 44);
  const heart = (x, y) => { x = Math.abs(x); let d = 1e9, inn = false; for (let i = 0; i < HP.length - 1; i++) { const [ax, ay] = HP[i], [bx, by] = HP[i + 1], ex = bx - ax, ey = by - ay, t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey)); d = Math.min(d, Math.hypot(x - ax - ex * t, y - ay - ey * t)); if (ay > y !== by > y && x < ax + ((y - ay) / (by - ay)) * ex) inn = !inn; } return inn ? -d : d; }; // 到桃心边线的距离，里负外正
  const lipZ0 = (X) => lipTab[clamp(Math.round((Math.abs(X) / W) * 20), 0, 20)];
  const mouthIn = (X, Y, Z) => Math.hypot(X / cav[0], (Y - cavC[0]) / cav[1], (Z - cavC[1]) / cav[2]) < 1.12 || (Math.abs(X) < W * 1.01 && Math.abs(Y - seamY(X)) < thick(X) * 1.5 + 0.004 && Z > 0.1 && Z < lipZ0(X) - 0.028);
  const HL = (x, y, z) => [x / u, (y - HC[1]) / u, (z - HC[2]) / u];
  const edgeF = (X, Y, Z) => heart(X, Y) + 0.012 * S.noise(X * 34, Y * 34, Z * 34) + 0.35 * (1 - sstep(0.02, 0.16, Z)); // 越往侧后越算毛区
  const headM1 = (x, y, z) => { const [X, Y, Z] = HL(x, y, z); if (mouthIn(X, Y, Z)) return 0; const f = edgeF(X, Y, Z); return clamp((0.5 * sstep(-0.03, 0.09, f) + 0.5 * sstep(0.03, 0.19, f)) * (1 - 0.45 * sstep(0.16, 0.32, Y))); }; // 脸边是短绒，往外渐长；头顶短，冠才戴得住
  const G = (X, Y, a, b, rx, ry) => Math.exp(-(((Math.abs(X) - a) / rx) ** 2) - ((Y - b) / ry) ** 2);
  const neckPale = (x, y, z, n) => sstep(0.1, 0.75, n[2]) * (1 - sstep(0.055, 0.105, Math.abs(x)));
  const headM2 = (x, y, z, n) => { const [X, Y, Z] = HL(x, y, z); if (mouthIn(X, Y, Z)) return 1; const f = edgeF(X, Y, Z);
    const red = 1.0 * Math.max(G(X, Y, 0.21, 0.03, 0.2, 0.19) ** 0.7, G(X, Y, 0.25, -0.13, 0.13, 0.16) ** 0.8), mid = 0.72 * Math.exp(-((X / 0.055) ** 2)) * (1 - 0.6 * sstep(0.02, 0.12, Y)) + 0.85 * G(X, Y, 0, -0.225, 0.15, 0.08) + 0.4 * G(X, Y, 0, -0.4, 0.1, 0.07);
    const sk = clamp(0.1 + red * (1 - clamp(mid, 0, 0.92)) + 0.25 * G(X, Y, 0, -0.135, 0.05, 0.03) + 0.14 * G(X, Y, 0.17, -0.24, 0.04, 0.03) + 0.05 * S.noise(X * 16, Y * 16, Z * 16), 0.04, 0.8);
    const fu = 0.72 * (1 - sstep(0.06, 0.34, f)) * sstep(-0.1, 0.12, Z), a = sstep(0.0, 0.07, f); let v = sk * (1 - a) + Math.min(0.78, fu) * a; const nk = 1 - sstep(-0.6, -0.48, Y); return v * (1 - nk) + neckPale(x, y, z, n) * nk; };

  // ————————————————————————————————— 蒙皮。颈部切口两边用同一条解析函数，绝不裂缝
  const bump = (X, Y, Z, c, r) => { const d = Math.hypot((X - c[0]) / r[0], (Y - c[1]) / r[1], (Z - c[2]) / r[2]); return d >= 1 ? 0 : (1 - d * d) ** 2; };
  const browY = (ax) => { if (ax <= BQ[0][0]) return BQ[0][1]; for (let i = 1; i < BQ.length; i++) if (ax <= BQ[i][0]) return BQ[i][1]; return BQ[60][1]; };
  const face = (x, y, z) => { // 眉、嘴角连着颧、下颌；剩下的归头
    const [X, Y, Z] = HL(x, y, z), ax = Math.abs(X), o = {}; if (Z < 0) return o;
    const dy = Y - seamY(ax), S0 = 0.1, out = sstep(W * 0.93, W + S0, ax), wd = 0.0014 + S0 * 1.1 * out;
    let j = 1 - sstep(-wd, wd, dy + wd * 0.2); j *= sstep(0.02, 0.2, Z) * (1 - sstep(W * 1.45, W * 2.6, ax)) * sstep(-0.54, -0.44, Y); j *= 1 - 0.8 * clamp(ax / (W * 1.06)) ** 2.4 * (1 - sstep(0.03, 0.15, -dy)); // 下唇越靠嘴角越不动，张嘴才是圆的
    const mo = clamp(0.62 * bump(ax, Y, Z, [0.168, -0.236, 0.33], [0.11, 0.095, 0.16]) + 0.4 * bump(ax, Y, Z, [0.215, -0.16, 0.3], [0.13, 0.085, 0.18])) * (1 - 0.7 * j);
    const d = Y - browY(ax), b = 0.94 * sstep(-0.085, -0.03, d) * (1 - sstep(0.05, 0.17, d)) * (1 - sstep(0.3, 0.4, ax)) * sstep(0.05, 0.15, Z), sd = sstep(-0.045, 0.045, X);
    const f = Math.max(0, 1 - mo - b); o[X > 0 ? 'mouthL' : 'mouthR'] = mo; o.browL = b * sd; o.browR = b * (1 - sd); o.jaw = j * f; for (const k in o) if (o[k] < 0.003) delete o[k]; return o;
  };
  const neckW = (x, y, z) => { const b = sstep(1.172, 1.27, y + Math.max(0, z) * 0.35), a = sstep(1.105, 1.165, y); return { head: b, neck: (1 - b) * a, chest: (1 - b) * (1 - a) }; };
  const headSkin = (x, y, z) => { const w = neckW(x, y, z), o = face(x, y, z); let s = 0; for (const b in o) s += o[b]; const r = { neck: w.neck, chest: w.chest, head: w.head * (1 - s) }; for (const b in o) r[b] = o[b] * w.head; return r; };
  const browSkin = (k) => (x, y, z) => { const o = face(x, y, z), b = clamp((o['brow' + k] || 0) * 1.04); return { ['brow' + k]: b, head: 1 - b }; }; // 与眉下的皮同一份权重，怎么挑都不会陷进肉里

  // ————————————————————————————————— 组装
  const neckHead = S.union(0.02, head, neck), solid = S.union(0.03, neckHead, R.torso), cutY = J.neck[1] + 0.012, headBox = S.plane([0, -1, 0], -cutY);
  const parts = {}, only = process.env.ONLY?.split(',');
  const eyeBox = (x, y, z) => { const [X, Y, Z] = HL(x, y, z); return Z > 0.1 && Math.abs(X) < 0.36 && Y > -0.46 && Y < 0.24 ? 1 : 0; };
  parts.head = { sdf: solid.inter(headBox), voxel: 0.0012, tris: 18000, dense: [{ at: eyeBox, tris: 12500 }], m1: headM1, m2: headM2, skin: headSkin };
  parts.ear = { sdf: ear.mirrorX(), voxel: 0.0011, tris: 1900, m1: (x, y, z, n) => (n[2] > 0.1 ? 0.0 : 0.6 * (1 - sstep(0.5, 0.56, Math.abs(x) / u))), m2: (x) => 0.12 + 0.4 * sstep(0.44, 0.54, Math.abs(x) / u), skin: 'head' };
  parts.tuft = { mesh: merge(...TL), m1: 1, skin: 'head' };
  parts.lockM = { mesh: merge(...ML), m1: 1, skin: (x, y, z) => { const w = neckW(x, y, z); return { head: Math.max(w.head, 0.75), neck: Math.min(0.25, w.neck) }; } };
  for (const k of 'LR') parts['brow' + k] = { mesh: merge(...BL[k]), skin: browSkin(k), ao: false };
  const eye = S.union(0.003, S.sphere(er), S.ellipsoid([er * 0.6, er * 0.6, er * 0.46], [0, 0, er * 0.552]));
  const eyeUv = (c, sh) => (x, y, z) => { const a = (x - c[0]) / er + sh, b = (y - c[1]) / er, f = z > c[2] ? 1 : 2 / Math.hypot(a, b, 1e-3); return [a * f, b * f]; };
  const inkU = (x, y, z) => { const q = [Math.abs(x) - J.eyeL[0], y - J.eyeL[1], z - J.eyeL[2]], r = Math.hypot(...q), xn = q[0] / r, yn = q[1] / r; return xn > XO - 0.03 && yn < Yu(XO) + 0.3 ? 1 : 1 - sstep(0.03 + 0.03 * sstep(-0.4, 0.8, xn), 0.06 + 0.05 * sstep(-0.4, 0.8, xn), yn - Yu(xn)); };
  const inkD = (x, y, z) => { const q = [Math.abs(x) - J.eyeL[0], y - J.eyeL[1], z - J.eyeL[2]], r = Math.hypot(...q), xn = q[0] / r, yn = q[1] / r; return (1 - sstep(0.015, 0.05, Yd(xn) - yn)) * (0.35 + 0.5 * sstep(0.1, 0.75, xn)); };
  for (const s of 'LR') {
    const m = s === 'L' ? 1 : -1, place = (q) => (s === 'L' ? q.at(J.eyeL) : q.at(J.eyeL).mirrorX().inter(S.plane([1, 0, 0], 0)));
    parts['eye' + s] = { sdf: eye.at(J['eye' + s]), voxel: 0.0016, tris: 900, skin: 'eye' + s, uv: eyeUv(J['eye' + s], m * 0.01) }; // 瞳仁往里收一点点，两眼才落在同一处
    const bone = `lidU${s}`, skinU = (x) => { const w = sstep(0.72, 0.98, (Math.abs(x) - J.eyeL[0]) / er); return { [bone]: 1 - w, head: w }; };
    parts['lidU' + s] = { sdf: place(S.union(0.0008, lid(true), liner)), voxel: 0.0008, tris: 1300, m1: inkU, skin: skinU, ao: false };
    parts['lidD' + s] = { sdf: place(lid(false)), voxel: 0.0008, tris: 800, m1: inkD, skin: `lidD${s}`, ao: false };
  }
  parts.teethU = { sdf: teethU, voxel: 0.0008, tris: 1000, skin: 'head' }; parts.teethD = { sdf: teethD, voxel: 0.0008, tris: 700, skin: 'jaw' }; parts.tongue = { sdf: tongue, voxel: 0.0014, tris: 600, skin: 'jaw' };
  parts.p_head = { sdf: solid.inter(headBox), voxel: 0.0032, tris: 7000, m1: headM1, m2: headM2, skin: headSkin }; // 与真身同一个场，只是粗
  const occH = S.union(0, neckHead, ear.mirrorX(), R.torso); for (const k of ['teethU', 'teethD', 'tongue']) parts[k].ao = { rays: 12, self: true, dist: 0.02 }; // 齿舌按闭嘴算遮蔽会全黑，只让它们自己遮自己
  for (const k of ['head', 'lockM', 'ear', 'tuft', 'eyeL', 'eyeR', 'p_head']) parts[k].ao = { rays: k[1] === '_' ? 8 : 16, occluder: occH };
  if (only) for (const k in parts) if (!only.some((o) => k.startsWith(o))) delete parts[k];
  return { H, joints: J, meta: { eyeR: er, heads: HEADS, HD, HC, ear: ec.map((v) => +v.toFixed(5)), cheek: h(0.2, -0.2, 0.3) }, parts };
};
