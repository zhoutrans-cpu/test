// 悟空的脸·乙「金丝猴的王」：只雕头，身体沿用 wukong.bin。骨架与粗胎在 wukong_base.mjs。
// 部件：head(含颈) ear eye* lid* teethU/D tongue brow* lockM(颊毛与后颈的鬃，戴冠也在) tuft(头顶的鬃，戴冠收起) p_head(壳层毛的低面数底)
// 遮罩：head/ear/p_head 的 m1 = 毛区(0 裸皮 → 1 长毛)，m2 = 口腔内壁(1)；脸上的颜色由 cast/wk_b.js 按位置逐像素画。
// 毛束(brow* lockM tuft)：bake = (遮蔽, 每根随机数, 切向八面体编码 x, y)；uv.x 整数部分是编号、小数部分横跨毛片，uv.y 从根到梢。眼睑 uv = (眼宽方向, 离睑缘多远)，都以眼球半径为 1。
import { rough, HD, HC, HEADS, H } from './wukong_base.mjs';
import * as S from '../lib/sdf.mjs';
import { faceSkin } from '../lib/mesh.mjs';
const { v3, sstep, clamp } = S;

export default ({ fast } = {}) => {
  const R = rough(), J = R.J, u = HD, h = (x, y, z) => [HC[0] + x * u, HC[1] + y * u, HC[2] + z * u], r3 = (a, b, c) => [a * u, b * u, c * u];
  const er = 0.173 * u, EY = [0.182, -0.045, 0.2], YAW = 8; // 眼球半径、眼心、眼眶朝外偏的角度
  const W = 0.182, seamY = (x) => { const a = Math.abs(x) / W; return -0.298 + 0.052 * a ** 2.2 - 0.004 * Math.exp(-((x / 0.03) ** 2)); }; // 嘴缝：一道又长又薄、两头上翘的弧
  for (const [s, m] of [['L', 1], ['R', -1]]) { J['eye' + s] = h(m * EY[0], EY[1], EY[2]); J['lidU' + s] = [...J['eye' + s]]; J['lidD' + s] = [...J['eye' + s]]; J['brow' + s] = h(m * 0.18, 0.125, 0.36); J['mouth' + s] = h(m * 0.17, -0.25, 0.36); }
  J.jaw = h(0, -0.2, 0.02);

  // ————————————————————————————————— 眼形：眼眶坐标里的上下睑曲线（x 向外眼角为正，单位=眼球半径）。上睑平直压住虹膜，外眼角上挑
  const curve = (pts) => { const q = S.spline(pts, 80); return (x) => { if (x <= q[0][0]) return q[0][1]; for (let i = 1; i < q.length; i++) if (x <= q[i][0]) { const a = q[i - 1], b = q[i]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] + 1e-9); } return q[q.length - 1][1]; }; };
  const Yu = curve([[-0.77, -0.13], [-0.63, 0.12], [-0.38, 0.33], [0.0, 0.43], [0.42, 0.45], [0.7, 0.38], [0.82, 0.3]]), Yd = curve([[-0.77, -0.15], [-0.6, -0.35], [-0.2, -0.51], [0.22, -0.48], [0.55, -0.24], [0.74, 0.07], [0.82, 0.28]]);
  const D = 180 / Math.PI, lidI = er + 0.0009, lidO = er + 0.0036;
  const shut = (x) => Math.max(0, -0.75 - x) * 1.6 + Math.max(0, x - 0.8) * 1.6; // 眼角以外上下睑交叠，不留缝
  const lid = (up) => S.custom((x, y, z) => { // 以眼心为原点的一片球壳，边缘沿睑线，缘口略厚
    const r = Math.hypot(x, y, z) + 1e-9, xn = x / r, rho = Math.max(0.05, Math.sqrt(Math.max(0, 1 - xn * xn))), ph = Math.atan2(y, z);
    const e = Math.asin(clamp((up ? Yu(xn) - shut(xn) : Yd(xn) + shut(xn)) / rho, -0.98, 0.98)); let a = up ? e - ph : ph - e, b = up ? (ph < -1.6 ? ph + 6.283 : ph) - 2.7 : -(ph > 1.6 ? ph - 6.283 : ph) - 2.3; a *= rho * r; b *= rho * r;
    const rr = (up ? lidO : lidO + 0.0005) + (up ? 0.0009 : 0.0004) * (1 - sstep(0.001, 0.0045, -a)), sh = Math.abs(r - (rr + lidI) / 2) - (rr - lidI) / 2;
    return -S.smin(-sh, -Math.max(a, b), 0.0014);
  }, [[-lidO - 0.002, -lidO - 0.002, -lidO - 0.002], [lidO + 0.002, lidO + 0.002, lidO + 0.002]]);
  // 眼窗：皮上开的口，比眼裂宽一圈，露出来的那圈就是双眼皮
  const winF = (up, dn, r0) => (x, y, z) => { const r = Math.hypot(x, y, z) + 1e-9, xn = x / r, yn = y / r, k = Math.max(0, 1 - xn * xn), o = 1 - sstep(0.62, 0.9, xn), v = Math.max(0, xn - 0.8) * 1.6; return Math.max((yn - Yu(xn) - (up + 0.12 * k) * o + v) * r, (Yd(xn) - (dn + 0.05 * k) * o + v - yn) * r, 0.08 * er - z, r - r0 * (1 - 0.1 * (1 - sstep(-0.75, -0.3, xn)))); };
  const bx = (k) => [[-er * k, -er * k, -er * 0.1], [er * k, er * k, er * k]], win = S.custom(winF(0.05, -0.02, er * 1.32), bx(1.34));
  const eyePlace = (s) => s.rot(0, YAW, 0).at(J.eyeL);

  // ————————————————————————————————— 头：颅（与头冠共用，不许动）、面、颧、颌
  let head = S.union(0.1 * u,
    S.ellipsoid(r3(0.4, 0.43, 0.42), h(0, 0.05, -0.04)),
    S.ellipsoid(r3(0.335, 0.25, 0.24), h(0, -0.09, 0.1)),
    S.ellipsoid(r3(0.125, 0.085, 0.11), h(0.235, -0.14, 0.2)).mirrorX());
  head = head.add(S.tube([h(0.27, -0.17, -0.02), h(0.185, -0.31, 0.1), h(0, -0.375, 0.225)], [0.075 * u, 0.06 * u, 0.056 * u]).mirrorX(0.05 * u), 0.09 * u);
  // 吻部：一整块饱满的上唇，两团软垫，下巴小而结实
  head = head.add(S.union(0.055 * u, S.ellipsoid(r3(0.15, 0.088, 0.14), h(0, -0.25, 0.28)), S.ellipsoid(r3(0.082, 0.064, 0.082), h(0.058, -0.243, 0.355)).mirrorX(0.03 * u), S.ellipsoid(r3(0.078, 0.054, 0.08), h(0, -0.37, 0.29))), 0.07 * u);
  // 眉弓：斜飞向外上，压住眼窝
  head = head.add(S.tube([h(0, 0.085, 0.335), h(0.085, 0.1, 0.35), h(0.2, 0.14, 0.325), h(0.31, 0.15, 0.2)], [0.03 * u, 0.036 * u, 0.038 * u, 0.024 * u]).mirrorX(0.03 * u), 0.07 * u);
  head = head.add(S.sphere(lidO + 0.0007, J.eyeL).mirrorX(), 0.035 * u);
  // 鼻：几乎没有鼻梁，短、扁、鼻尖朝天
  const nose = S.union(0.026 * u, S.tube([h(0, 0.05, 0.325), h(0, -0.045, 0.335), h(0, -0.115, 0.372), h(0, -0.148, 0.41)], [0.024 * u, 0.02 * u, 0.025 * u, 0.033 * u]), S.ellipsoid(r3(0.03, 0.025, 0.03), h(0.039, -0.16, 0.395)).mirrorX(0.01 * u));
  head = head.sub(S.ellipsoid(r3(0.03, 0.055, 0.045), h(0.082, -0.05, 0.385), [0, 20, 0]).mirrorX(), 0.04 * u); // 内眼角两侧削下去，鼻梁才窄
  head = head.add(nose, 0.045 * u).sub(S.ellipsoid(r3(0.0155, 0.0115, 0.034), h(0.0255, -0.168, 0.438), [-14, 14, 26]).mirrorX(), 0.007 * u);
  const lipZ = (x, y) => { const p = head.hit(h(x, y, 0.8), [0, 0, -1]); return p ? (p[2] - HC[2]) / u : 0.35; };
  head = head.push2(h(0.19, -0.165, 0.33), r3(0.1, 0.06, 0.09), 0.014 * u); // 苹果肌
  head = head.push(h(0, -0.335, 0.36), r3(0.1, 0.022, 0.06), -0.008 * u); // 颏唇沟
  // 嘴缝与口腔
  const lipT = fast ? 0.0058 : 0.0032, cres = [], N = 28, thick = (x) => lipT * Math.sqrt(Math.max(0, 1 - Math.abs(x / W) ** 3)); for (let i = 0; i <= N; i++) { const x = -W + (2 * W * i) / N; cres.push([x * u, (seamY(x) + thick(x)) * u]); } for (let i = N - 1; i > 0; i--) { const x = -W + (2 * W * i) / N; cres.push([x * u, (seamY(x) - thick(x)) * u]); }
  const CV = { c: [0, -0.29, 0.235], r: [0.122, 0.066, 0.15] };
  head = head.sub(S.extrude(cres, 0.34 * u).at(0, HC[1], HC[2] + 0.35 * u), 0.007 * u).sub(S.ellipsoid(r3(...CV.r), h(...CV.c)), 0);
  head = head.stroke([h(0, -0.19, 0.42), h(0, -0.23, 0.42), h(0, -0.272, 0.42)], 0.016 * u, -0.003 * u, { taper: 0.5 }); // 人中
  head = head.stroke2([h(0.082, -0.165, 0.38), h(0.15, -0.195, 0.37), h(0.2, -0.24, 0.31)], 0.03 * u, -0.0025 * u, { taper: 0.5 }); // 笑纹
  head = head.stroke2([h(0.19, -0.215, 0.32), h(0.206, -0.24, 0.29), h(0.198, -0.272, 0.28)], 0.02 * u, -0.007 * u, { taper: 0.5 }); // 嘴角小涡
  head = head.sub(eyePlace(win).mirrorX(), 0.0022);
  const headBare = head; // 毛根从这一层上找

  // ————————————————————————————————— 毛的大形：每一束“火苗”= 根、两个弯、梢。同一份数据既长出 SDF 里的体积，也长出毛束
  // [四点, 半宽, 束数, 层]，左边一份，右边镜像后略有不同
  const FL = [
    [[[0.3, 0.1, 0.05], [0.4, 0.1, -0.03], [0.475, 0.18, -0.13], [0.5, 0.33, -0.26]], 0.062, 8, 0],
    [[[0.315, 0.0, 0.07], [0.44, 0.0, -0.01], [0.555, 0.09, -0.11], [0.61, 0.27, -0.25]], 0.075, 9, 0],
    [[[0.3, -0.1, 0.09], [0.45, -0.14, 0.01], [0.6, -0.05, -0.1], [0.69, 0.14, -0.24]], 0.085, 10, 0],
    [[[0.27, -0.19, 0.1], [0.42, -0.26, 0.02], [0.585, -0.2, -0.08], [0.69, -0.02, -0.21]], 0.085, 10, 0],
    [[[0.215, -0.265, 0.07], [0.35, -0.365, 0.03], [0.5, -0.335, -0.07], [0.61, -0.19, -0.19]], 0.078, 9, 0],
    [[[0.15, -0.325, 0.07], [0.255, -0.44, 0.05], [0.37, -0.445, -0.03], [0.48, -0.35, -0.13]], 0.066, 8, 0],
    [[[0.08, -0.365, 0.08], [0.14, -0.47, 0.07], [0.22, -0.495, 0.0], [0.31, -0.45, -0.08]], 0.055, 7, 0],
    [[[0.33, 0.04, -0.09], [0.46, 0.06, -0.18], [0.55, 0.16, -0.29], [0.56, 0.32, -0.42]], 0.075, 7, 1],
    [[[0.34, -0.08, -0.08], [0.5, -0.09, -0.17], [0.62, 0.0, -0.28], [0.65, 0.16, -0.42]], 0.085, 8, 1],
    [[[0.31, -0.19, -0.07], [0.46, -0.24, -0.15], [0.6, -0.17, -0.26], [0.66, 0.0, -0.4]], 0.085, 8, 1],
    [[[0.25, -0.28, -0.06], [0.38, -0.37, -0.13], [0.51, -0.33, -0.23], [0.58, -0.19, -0.36]], 0.075, 7, 1],
    [[[0.3, 0.02, -0.26], [0.41, 0.0, -0.36], [0.46, 0.06, -0.48], [0.44, 0.17, -0.6]], 0.075, 6, 2],
    [[[0.27, -0.12, -0.25], [0.37, -0.19, -0.35], [0.43, -0.16, -0.47], [0.43, -0.04, -0.6]], 0.075, 6, 2],
    [[[0.17, -0.22, -0.26], [0.23, -0.32, -0.35], [0.28, -0.32, -0.46], [0.29, -0.23, -0.58]], 0.065, 5, 2],
    [[[0.13, 0.0, -0.4], [0.17, -0.06, -0.51], [0.2, -0.05, -0.61], [0.19, 0.06, -0.72]], 0.075, 6, 2],
    [[[0.02, -0.11, -0.4], [0.03, -0.2, -0.49], [0.05, -0.21, -0.6], [0.05, -0.12, -0.71]], 0.07, 6, 2],
  ];
  const TF = [ // 头顶的鬃：当中一撮不服帖的火，两边压下去往后披
    [[[0.0, 0.43, 0.16], [0.02, 0.59, 0.22], [0.06, 0.77, 0.12], [0.0, 0.92, -0.1]], 0.08, 11],
    [[[0.08, 0.43, 0.1], [0.15, 0.56, 0.13], [0.23, 0.69, 0.01], [0.22, 0.8, -0.2]], 0.072, 9],
    [[[-0.08, 0.43, 0.1], [-0.13, 0.57, 0.13], [-0.18, 0.71, 0.03], [-0.27, 0.82, -0.14]], 0.072, 9],
    [[[0.0, 0.45, -0.03], [0.03, 0.59, -0.06], [0.06, 0.7, -0.2], [0.03, 0.74, -0.42]], 0.085, 9],
    [[[0.14, 0.41, -0.03], [0.22, 0.51, -0.06], [0.29, 0.57, -0.2], [0.3, 0.57, -0.4]], 0.075, 8], [[[-0.14, 0.41, -0.03], [-0.22, 0.52, -0.06], [-0.28, 0.59, -0.2], [-0.32, 0.6, -0.38]], 0.075, 8],
    [[[0.0, 0.43, -0.2], [0.0, 0.54, -0.28], [0.0, 0.56, -0.45], [-0.04, 0.51, -0.63]], 0.08, 8],
    [[[0.14, 0.37, -0.22], [0.2, 0.45, -0.31], [0.23, 0.45, -0.47], [0.23, 0.37, -0.62]], 0.075, 7], [[[-0.14, 0.37, -0.22], [-0.2, 0.45, -0.31], [-0.23, 0.46, -0.47], [-0.25, 0.39, -0.61]], 0.075, 7],
    [[[0.24, 0.3, -0.04], [0.33, 0.36, -0.1], [0.39, 0.38, -0.23], [0.41, 0.35, -0.4]], 0.068, 7], [[[-0.24, 0.3, -0.04], [-0.33, 0.36, -0.1], [-0.39, 0.39, -0.23], [-0.42, 0.37, -0.39]], 0.068, 7],
    [[[0.05, 0.42, 0.24], [0.1, 0.49, 0.33], [0.17, 0.5, 0.39], [0.23, 0.45, 0.4]], 0.024, 3], [[[0.0, 0.42, 0.25], [-0.03, 0.5, 0.35], [-0.07, 0.54, 0.4], [-0.13, 0.52, 0.42]], 0.018, 2], // 额前不服帖的两根
  ];
  const core = (f, k, w) => { const p = S.spline(f[0], 12).slice(0, 9).map((q) => h(...q)); return S.tube(p, [f[1] * u * 0.42 * w, f[1] * u * 0.62 * w, f[1] * u * 0.55 * w, f[1] * u * 0.32 * w, f[1] * u * 0.08 * w], { seg: 14 }); };
  const mane = S.union(0.03 * u, ...FL.map((f) => core(f, 0, f[3] === 2 ? 0.8 : 1))).mirrorX(0.01 * u);
  head = head.add(mane, 0.045 * u);
  const neck = S.capsule([0, J.neck[1] - 0.04, -0.012], [0, J.head[1], 0.004], 0.05, 0.046);

  // ————————————————————————————————— 毛束：火苗 → 小绺 → 毛片，三级都往梢上收拢，所以远看是火、近看是毛
  const rnd = S.rng(11), jit = (k) => (rnd() - 0.5) * 2 * k, oct = (n) => { const s = Math.abs(n[0]) + Math.abs(n[1]) + Math.abs(n[2]) + 1e-9; let x = n[0] / s, y = n[1] / s; if (n[2] < 0) { const a = (1 - Math.abs(y)) * (x < 0 ? -1 : 1), b = (1 - Math.abs(x)) * (y < 0 ? -1 : 1); x = a; y = b; } return [x * 0.5 + 0.5, y * 0.5 + 0.5]; };
  const bag = () => ({ pos: [], nrm: [], uv: [], m1: [], m2: [], aoK: [], foldK: [], idx: [], id: 0 }), seal = (b) => { const o = {}; for (const k of ['pos', 'nrm', 'uv', 'm1', 'm2', 'aoK', 'foldK']) o[k] = Float32Array.from(b[k]); o.idx = Uint32Array.from(b.idx); return o; };
  /** 一片毛：pts 中线，nrmAt(i) 朝外的法线，w 半宽，ao0 根部遮蔽，depth 埋在毛堆里多深 */
  const blade = (B, pts, nrmAt, w, { ao = 0.35, dp = 0, prof } = {}) => {
    const n = pts.length - 1, b0 = B.pos.length / 3, id = (B.id = (B.id + 7) % 61), rv = rnd(); for (let i = 0; i <= n; i++) {
      const t = i / n, T = v3.norm(v3.sub(pts[Math.min(n, i + 1)], pts[Math.max(0, i - 1)])), O = nrmAt(i), s = v3.norm(v3.cross(T, O)), ww = w * (prof ? prof(t) : (0.55 + 0.45 * Math.min(1, t * 3)) * (1 - t ** 2.2) + 0.02), q = oct(T);
      for (const e of [-1, 1]) { B.pos.push(...v3.add(pts[i], s, e * ww)); B.nrm.push(...v3.norm(v3.add(O, s, e * 0.45))); B.uv.push(id + 0.03 + (e * 0.5 + 0.5) * 0.94, t); B.m1.push(q[0]); B.m2.push(q[1]); B.aoK.push((ao + (1 - ao) * sstep(0, 0.6, t)) * (1 - dp)); B.foldK.push(rv); }
      if (i) { const a = b0 + i * 2; B.idx.push(a - 2, a - 1, a, a - 1, a + 1, a); }
    } };
  const HCm = h(0, -0.02, -0.08);
  /** 一束火苗：nL 绺，每绺 nR 片 */
  const flame = (B, f, { nL = f[2], nR = 6, seg = 6, w = 0.0105, m = 1, wild = 1, ao = 0.35 } = {}) => {
    const c = f[0].map((p, i) => h((p[0] + jit(0.012) * i * wild * 0.6) * m, p[1] + jit(0.012) * i * wild * 0.6, p[2])), fr = S.frames(c, seg, { up: [0.3 * m, 0.2, 1] }), hw = f[1] * u, at = (i, a, b) => v3.add(v3.add(fr.P[i], fr.U[i], a), fr.V[i], b);
    for (let l = 0; l < nL; l++) {
      const an = (l / nL) * 6.283 * (nL > 4 ? 2.4 : 1) + jit(0.4), rl = Math.sqrt((l + 0.6) / nL) * 0.95, la = Math.cos(an) * rl, lb = Math.sin(an) * rl * 0.85, len = 1 - 0.3 * rnd() - 0.12 * rl, ta = jit(0.42) * wild, tb = jit(0.3) * wild, core2 = 1 - rl;
      for (let r = 0; r < nR; r++) {
        const a2 = (r / nR) * 6.283 + jit(0.5), rr = 0.42 * Math.sqrt(rnd()), da = Math.cos(a2) * rr, db = Math.sin(a2) * rr, L = len * (1 - 0.22 * rnd()), sa = jit(0.16) * wild, sb = jit(0.12) * wild, st = rnd() < 0.12 ? 1.9 : 1, pts = [], O = [];
        for (let i = 0; i <= seg; i++) { const t = i / seg, s = t * L * seg, k = Math.min(seg - 1, Math.floor(s)), q = s - k, env = (0.72 + 0.5 * Math.sin(Math.min(1, t * 1.25) * Math.PI) * 0.9) * (1 - 0.9 * t ** 1.7), env2 = (0.9 + 0.5 * Math.sin(Math.min(1, t * 1.4) * Math.PI)) * (1 - 0.86 * t ** 1.5), a = (la * env + da * env2 + (ta + sa * st) * t * t) * hw, b = (lb * env + db * env2 + (tb + sb * st) * t * t) * hw; const p0 = at(k, a, b), p1 = at(k + 1, a, b), p = v3.mix(p0, p1, q); pts.push(p); const cc = v3.mix(fr.P[k], fr.P[k + 1], q); O.push(v3.norm(v3.add(v3.mul(v3.norm(v3.sub(p, cc)), 1), v3.norm(v3.sub(p, HCm)), 0.8))); }
        blade(B, pts, (i) => O[i], w * u * (0.75 + 0.5 * rnd()), { ao, dp: 0.45 * core2 ** 1.5 });
      }
    } };
  const Bm = bag(), Bt = bag(), Bb = { L: bag(), R: bag() };
  for (const f of FL) for (const m of [1, -1]) flame(Bm, f, { m, nR: f[3] === 2 ? 5 : 6, w: f[3] === 2 ? 0.013 : 0.0108 });
  // 脸边一圈短毛：压住裸皮与长毛的交界
  const edge = [[0.27, 0.2, 0.2], [0.325, 0.1, 0.13], [0.335, -0.02, 0.13], [0.305, -0.14, 0.15], [0.245, -0.24, 0.17], [0.17, -0.33, 0.19], [0.085, -0.395, 0.22]], edgeA = [0.75, 0.3, -0.1, -0.35, -0.6, -0.85, -1.15], onHead = (x, y, z, li = 0) => { const o = h(0, -0.05, 0.02), p = headBare.hit(v3.add(o, v3.norm(v3.sub(h(x, y, z), o)), 0.9 * u), v3.norm(v3.sub(o, h(x, y, z)))); return p ? v3.mul(v3.sub(v3.add(p, headBare.normal(p), li * u), HC), 1 / u) : [x, y, z]; };
  for (const m of [1, -1]) for (let row = 0; row < 3; row++) for (let i = 0; i < 15; i++) { const t = clamp((i + 0.5 + jit(0.35)) / 15), e = S.spline(edge, 40)[Math.round(t * 40)] || edge[6], ang = S.lerp(edgeA[Math.min(5, Math.floor(t * 6))], edgeA[Math.min(6, Math.floor(t * 6) + 1)], (t * 6) % 1) + jit(0.14), ox = Math.cos(ang), oy = Math.sin(ang), L = [0.085, 0.13, 0.19][row] * (1 + jit(0.2)) * (0.75 + 0.5 * Math.sin(Math.PI * t)), z0 = e[2] - row * 0.05, k0 = 1 + row * 0.02; const r0 = onHead(e[0] * k0, e[1] * k0, z0, -0.006), r1 = onHead(e[0] + ox * L * 0.4, e[1] + oy * L * 0.4, z0 - L * 0.25, 0.022 + 0.012 * row); const rl = (a, b) => [r1[0] + ox * L * a, r1[1] + oy * L * a + b * L, r1[2] - L * b * 1.0 - 0.1 * L]; flame(Bm, [[r0, r1, rl(0.35, 0.14), rl(0.62, 0.42)], 0.02 + 0.006 * row, 3], { m, nR: 4, seg: 4, w: 0.0072, ao: 0.6 }); }
  for (const f of TF) flame(Bt, f, { nR: 6, w: 0.0108, wild: 1.1 });
  // 发际往后梳的几排，贴着颅顶，梢微翘
  for (let row = 0; row < 5; row++) { const n = [11, 12, 12, 10, 8][row]; for (let i = 0; i < n; i++) { const a = ((i + 0.5 + jit(0.25)) / n - 0.5) * 2 * [0.95, 1.15, 1.3, 1.4, 1.4][row], e0 = [0.66, 0.92, 1.2, 1.55, 1.95][row] - 0.14 * a * a, P0 = (e, li) => { const d = v3.norm([Math.sin(a) * Math.cos(e * 0.55) * (0.35 + 0.65 * Math.cos(e * 0.7)), Math.sin(e), Math.cos(e) * Math.cos(a * 0.6)]); return [d[0] * (0.4 + li), 0.05 + d[1] * (0.43 + li), -0.04 + d[2] * (0.42 + li)]; }, st = 0.42 * (1 + jit(0.25)), le = jit(0.05); flame(Bt, [[P0(e0 - 0.08, -0.01), P0(e0 + st * 0.4, 0.03), P0(e0 + st * 0.95, 0.05), P0(e0 + st * 1.4, 0.06 + 0.07 * rnd())].map((p, k) => [p[0] + le * k, p[1], p[2]]), 0.036, 4], { nR: 5, seg: 5, w: 0.0095, wild: 0.7, ao: 0.45 }); } }
  // 眉：两笔火苗，贴着眉弓从粗到细斜飞出去
  const bz = (X, Y) => { const p = headBare.hit(h(X, Y, 0.8), [0, 0, -1]); return p ? [p, headBare.normal(p)] : [h(X, Y, 0.1), [0, 0, 1]]; };
  const browC = (t) => [0.062 + 0.25 * t, 0.088 + 0.1 * t - 0.035 * t * t], browW = (t) => 0.03 * (1 - t) ** 0.6 * Math.min(1, 0.55 + t * 3) + 0.003;
  for (const [k, m] of [['L', 1], ['R', -1]]) for (let i = 0; i < 90; i++) { const t0 = (i / 90) ** 1.15 * 0.8, off = jit(1), L = 0.42 - 0.12 * t0 + jit(0.07), pts = [], O = []; for (let j = 0; j <= 4; j++) { const q = j / 4, t = Math.min(1.12, t0 + L * q), c = browC(t), wd = browW(Math.min(1, t)), y = c[1] + off * wd * (1 - 0.55 * q) + 0.012 * q * q * (1 - t0), [p, n] = bz(c[0], y); pts.push(v3.add([p[0] * m, p[1], p[2]], [n[0] * m, n[1], n[2]], (0.0015 + 0.0115 * Math.sin(Math.min(1, q * 1.3) * 1.9) * (1 - Math.abs(off) * 0.5)) * u)); O.push([n[0] * m, n[1], n[2]]); } blade(Bb[k], pts, (j) => O[j], 0.0062 * u * (0.7 + 0.5 * rnd()), { ao: 0.6 }); }

  // ————————————————————————————————— 耳：外撇、上缘略尖的猴耳，后缀骨可转（wukong.js 里接）
  const ec = h(0.375, 0.045, -0.05), earSh = [[0, -0.105], [0.07, -0.085], [0.125, -0.01], [0.15, 0.08], [0.135, 0.15], [0.06, 0.125], [-0.02, 0.1], [-0.05, 0.02], [-0.04, -0.07]].map(([a, b]) => [a * u, b * u]);
  let earS = S.extrude(earSh, 0.045 * u, { smooth: true, round: 0.016 * u, curve: -0.4 * u });
  earS = earS.sub(S.extrude(earSh.map(([a, b]) => [a * 0.72 + 0.006 * u, b * 0.72 + 0.004 * u]), 0.05 * u, { smooth: true, round: 0.01 * u }).at(0, 0, 0.042 * u), 0.018 * u).add(S.ellipsoid(r3(0.018, 0.034, 0.02), [-0.03 * u, -0.035 * u, 0.02 * u]), 0.016 * u);
  const ear = earS.at(0.045 * u, 0, 0).rot(0, 32, 0).rot(0, 0, -14).at(ec);

  // ————————————————————————————————— 齿与舌：上排带两颗小虎牙
  const archP = [[-0.1, 0.2], [-0.086, 0.285], [-0.048, 0.34], [0, 0.356], [0.048, 0.34], [0.086, 0.285], [0.1, 0.2]], archD = archP.map((p) => [p[0] * 0.92, p[1] - 0.03]), archAt = (t, A) => { const q = S.spline(A, 60), i = clamp(Math.round(t * 60), 0, 60); return q[Math.min(i, q.length - 1)]; };
  const tooth = (t, y, w, hh, up, pt = 0) => { const A = up ? archP : archD, p = archAt(t, A), q = archAt(t + 0.02, A), a = Math.atan2(-(q[1] - p[1]), q[0] - p[0]) * D; return S.ellipsoid(r3(w, hh, 0.014), [0, 0, 0]).inter(S.plane([0, up ? -1 : 1, 0], hh * (pt ? 0.95 : 0.6) * u), 0.004 * u).rot(0, a, 0).at(h(p[0], y, p[1])); };
  const TU = [], TD = []; for (let i = 0; i < 10; i++) { const t = 0.06 + (i * 0.88) / 9, c = Math.abs(i - 4.5), can = c === 2.5; TU.push(tooth(t, can ? -0.283 : -0.272, can ? 0.0145 : 0.018 - c * 0.001, can ? 0.038 : 0.031 - c * 0.001, true, can)); TD.push(tooth(t, -0.352, 0.0155, 0.022, false)); }
  const gum = (y, A = archP) => S.tube(A.map((p) => h(p[0] * 0.97, y, p[1] - 0.008)), [[0.013 * u, 0.02 * u]], { up: [0, 1, 0] });
  const teethU = S.union(0.0006, ...TU), teethD = S.union(0.0006, ...TD), tongue = S.union(0.004, S.tube([h(0, -0.36, 0.1), h(0, -0.332, 0.2), h(0, -0.34, 0.315)], [[0.062 * u, 0.034 * u], [0.068 * u, 0.026 * u], [0.046 * u, 0.014 * u]]), gum(-0.372, archD), gum(-0.245));

  // ————————————————————————————————— 遮罩
  const HL = (x, y, z) => [x / u, (y - HC[1]) / u, (z - HC[2]) / u];
  const lipTab = []; for (let i = 0; i <= 20; i++) lipTab.push(lipZ((i * W) / 20, seamY((i * W) / 20) + 0.012)); const lipZ0 = (X) => lipTab[clamp(Math.round((Math.abs(X) / W) * 20), 0, 20)];
  const mouthIn = (X, Y, Z) => Math.hypot(X / CV.r[0], (Y - CV.c[1]) / CV.r[1], (Z - CV.c[2]) / CV.r[2]) < 1.08 || (Math.abs(X) < W * 1.01 && Math.abs(Y - seamY(X)) < thick(X) * 0.9 && Z > 0.1 && Z < lipZ0(X) - 0.02);
  /** 桃心：两瓣在眉上，当中一个美人尖，下面收到颏。与 cast/wk_b.js 里的 GLSL 同一个式子 */
  const heart = (x, y) => { const a = Math.abs(x), lobe = Math.hypot((a - 0.165) / 0.178, (y - 0.03) / 0.178) - 1, low = Math.hypot(a / 0.262, (y + 0.17) / 0.248) - 1; return S.smin(lobe, low, 0.35); };
  const headM1 = (x, y, z) => { const [X, Y, Z] = HL(x, y, z); if (mouthIn(X, Y, Z)) return 0; const f = heart(X, Y), g = sstep(0.0, 0.14, Z); return Math.max(1 - g, sstep(-0.04, 0.5, f)); };
  const headM2 = (x, y, z) => (mouthIn(...HL(x, y, z)) ? 1 : 0);

  // ————————————————————————————————— 蒙皮。颈部切口与身体用同一条解析函数，绝不裂缝
  const face = faceSkin(J, { mouth: { y: HC[1] - 0.298 * u, z: HC[2] + 0.42 * u, w: W * u }, gap: (x) => HC[1] + seamY(x / u) * u, back: HC[2] + 0.02 * u, soft: 0.1 * u, low: HC[1] - 0.54 * u, cornerR: [0.12 * u, 0.1 * u, 0.13 * u], browR: [0.18 * u, 0.09 * u, 0.2 * u], brow: 0.85 });
  const neckW = (x, y, z) => { const b = sstep(1.172, 1.27, y + Math.max(0, z) * 0.35), a = sstep(1.105, 1.165, y); return { head: b, neck: (1 - b) * a, chest: (1 - b) * (1 - a) }; };
  // 上唇当中也跟着嘴角走一点：笑起来唇提上去才露得出牙；上下唇同一份权重，闭嘴时不会被拉开。颧上那团肉也跟着嘴角往上顶
  const lift = (x, y, z) => { const [X, Y, Z] = HL(x, y, z); if (Z < 0.12) return 0; const lip = 0.34 * Math.exp(-(((Y - seamY(X)) / 0.07) ** 2)) * (1 - sstep(0.1, 0.2, Math.abs(X))) , ck = 0.3 * Math.exp(-(((Math.abs(X) - 0.2) / 0.09) ** 2) - ((Y + 0.17) / 0.05) ** 2); return Math.min(0.5, lip + ck); };
  const headSkin = (x, y, z) => { const w = neckW(x, y, z), o = face(x, y, z), k = lift(x, y, z), r = {}; let s = 0; if (k > 0.004) { for (const b in o) o[b] *= 1 - k; const l = sstep(-0.05 * u, 0.05 * u, x); o.mouthL = (o.mouthL || 0) + k * l; o.mouthR = (o.mouthR || 0) + k * (1 - l); } for (const b in o) s += o[b]; r.neck = w.neck; r.chest = w.chest; r.head = w.head * (1 - s); for (const b in o) if (o[b] > 0.003) r[b] = o[b] * w.head; return r; };

  // ————————————————————————————————— 组装
  const neckHead = S.union(0.02, head, neck), cutY = J.neck[1] + 0.012, headBox = S.plane([0, -1, 0], -cutY), whole = S.union(0.03, neckHead, R.torso).inter(headBox);
  const parts = {}, faceBox = (x, y, z) => { const [X, Y, Z] = HL(x, y, z); return Z > 0.12 && Math.abs(X) < 0.37 && Y > -0.46 && Y < 0.18 ? 1 : 0; };
  parts.head = { sdf: whole, voxel: 0.0012, tris: 27000, dense: [{ at: faceBox, tris: 15500 }], m1: headM1, m2: headM2, skin: headSkin };
  parts.ear = { sdf: ear.mirrorX(), voxel: 0.0011, tris: 1800, m1: (x, y, z, n) => { const X = Math.abs(x) / u; return n[2] > 0.1 ? 0.0 : 0.55 * (1 - sstep(0.46, 0.52, X)); }, m2: 0, skin: 'head' };
  parts.tuft = { mesh: seal(Bt), skin: 'head' };
  parts.lockM = { mesh: seal(Bm), skin: (x, y, z) => { const w = neckW(x, y, z), k = Math.max(w.head, 0.75); return { head: k, neck: 1 - k }; } };
  for (const k of 'LR') parts['brow' + k] = { mesh: seal(Bb[k]), skin: () => ({ ['brow' + k]: 0.86, head: 0.14 }) };
  const eye = S.union(0.003, S.sphere(er), S.ellipsoid([er * 0.62, er * 0.62, er * 0.47], [0, 0, er * 0.548]));
  const eyeUv = (c) => (x, y, z) => { const a = (x - c[0]) / er, b = (y - c[1]) / er, f = z > c[2] ? 1 : 2 / Math.hypot(a, b, 1e-3); return [a * f, b * f]; };
  const cy0 = Math.cos(YAW / D), sy0 = Math.sin(YAW / D), lidUv = (up) => (x, y, z) => { const a = Math.abs(x) - J.eyeL[0], b = y - J.eyeL[1], c = z - J.eyeL[2], lx = a * cy0 - c * sy0, lz = a * sy0 + c * cy0, r = Math.hypot(a, b, c), xn = lx / r, yn = b / r; return [xn, lz < 0 ? 3 : up ? yn - Yu(xn) : Yd(xn) - yn]; };
  for (const s of 'LR') {
    const place = (q) => (s === 'L' ? eyePlace(q) : eyePlace(q).mirrorX().inter(S.plane([1, 0, 0], 0)));
    parts['eye' + s] = { sdf: eye.at(J['eye' + s]), voxel: 0.0015, tris: 1100, skin: 'eye' + s, uv: eyeUv(J['eye' + s]) };
    for (const k of 'UD') parts[`lid${k}${s}`] = { sdf: place(lid(k === 'U')), voxel: 0.0009, tris: k === 'U' ? 1500 : 1000, skin: `lid${k}${s}`, ao: false, uv: lidUv(k === 'U') };
  }
  parts.teethU = { sdf: teethU, voxel: 0.0008, tris: 1000, skin: (x, y, z) => ({ head: 0.72, mouthL: 0.14, mouthR: 0.14 }) }; parts.teethD = { sdf: teethD, voxel: 0.0008, tris: 700, skin: 'jaw' }; parts.tongue = { sdf: tongue, voxel: 0.0014, tris: 600, skin: 'jaw' };
  parts.p_head = { sdf: whole, voxel: 0.0042, tris: 4800, m1: headM1, m2: headM2, skin: headSkin };
  const occH = S.union(0, neckHead, ear.mirrorX(), R.torso);
  for (const k of ['head', 'ear', 'eyeL', 'eyeR', 'teethU', 'teethD', 'tongue', 'p_head']) parts[k].ao = { rays: k[1] === '_' ? 8 : 16, occluder: occH };
  const only = process.env.ONLY?.split(','); if (only) for (const k in parts) if (!only.some((o) => k.startsWith(o))) delete parts[k];
  return { H, joints: J, meta: { eyeR: er, heads: HEADS, HD, HC, ear: ec.map((v) => +v.toFixed(5)), cheek: h(0.2, -0.2, 0.3) }, parts };
};
