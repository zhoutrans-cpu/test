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
  const er = 0.173 * u, EY = [0.182, -0.045, 0.2], YAW = 4; // 眼球半径、眼心、眼眶朝外偏的角度
  const W = 0.182, seamY = (x) => { const a = Math.abs(x) / W; return -0.298 + 0.04 * a ** 2.2 - 0.004 * Math.exp(-((x / 0.03) ** 2)); }; // 嘴缝：一道又长又薄、两头上翘的弧
  for (const [s, m] of [['L', 1], ['R', -1]]) { J['eye' + s] = h(m * EY[0], EY[1], EY[2]); J['lidU' + s] = [...J['eye' + s]]; J['lidD' + s] = [...J['eye' + s]]; J['brow' + s] = h(m * 0.18, 0.125, 0.36); J['mouth' + s] = h(m * 0.17, -0.25, 0.36); }
  J.jaw = h(0, -0.2, 0.02);

  // ————————————————————————————————— 眼形：眼眶坐标里的上下睑曲线（x 向外眼角为正，单位=眼球半径）。上睑平直压住虹膜，外眼角上挑
  const curve = (pts) => { const q = S.spline(pts, 80); return (x) => { if (x <= q[0][0]) return q[0][1]; for (let i = 1; i < q.length; i++) if (x <= q[i][0]) { const a = q[i - 1], b = q[i]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] + 1e-9); } return q[q.length - 1][1]; }; };
  const Yu = curve([[-0.77, -0.13], [-0.63, 0.12], [-0.38, 0.35], [0.0, 0.465], [0.4, 0.48], [0.64, 0.4], [0.75, 0.3]]), Yd = curve([[-0.77, -0.15], [-0.6, -0.35], [-0.2, -0.51], [0.22, -0.48], [0.52, -0.23], [0.68, 0.07], [0.75, 0.28]]);
  const D = 180 / Math.PI, lidI = er + 0.0009, lidO = er + 0.0036;
  const shut = (x) => Math.max(0, -0.75 - x) * 1.6 + Math.max(0, x - 0.76) * 1.6; // 眼角以外上下睑交叠，不留缝
  const lid = (up) => S.custom((x, y, z) => { // 以眼心为原点的一片球壳，边缘沿睑线，缘口略厚
    const r = Math.hypot(x, y, z) + 1e-9, xn = x / r, rho = Math.max(0.05, Math.sqrt(Math.max(0, 1 - xn * xn))), ph = Math.atan2(y, z);
    const e = Math.asin(clamp((up ? Yu(xn) - shut(xn) : Yd(xn) + shut(xn)) / rho, -0.98, 0.98)); let a = up ? e - ph : ph - e, b = up ? (ph < -1.6 ? ph + 6.283 : ph) - 2.7 : -(ph > 1.6 ? ph - 6.283 : ph) - 2.3; a *= rho * r; b *= rho * r;
    const rr = (up ? lidO + 0.0003 : lidO - 0.0003) + (up ? 0.001 : 0.0002) * (1 - sstep(0.001, 0.0045, -a)) - 0.0028 * sstep(0.64, 0.76, xn) - (up ? 0 : 0.0005 * sstep(0.004, 0.016, -a)), dp = up ? 0 : 0.0019 * sstep(0.014, 0.04, -a), sh = Math.abs(r + dp - (rr + lidI) / 2) - (rr - lidI) / 2; // dp：下睑藏在颧后面的那截往里收，笑起来脸颊顶上来也不会从皮里透出来
   
    return -S.smin(-sh, -Math.max(a, b), 0.0014);
  }, [[-lidO - 0.002, -lidO - 0.002, -lidO - 0.002], [lidO + 0.002, lidO + 0.002, lidO + 0.002]]);
  // 眼窗：皮上开的口，比眼裂宽一圈，露出来的那圈就是双眼皮
  const winF = (up, dn, r0) => (x, y, z) => { const r = Math.hypot(x, y, z) + 1e-9, xn = x / r, yn = y / r, k = Math.max(0, 1 - xn * xn), o = (1 - sstep(0.5, 0.79, xn)) * sstep(-0.86, -0.6, xn), v = Math.max(0, xn - 0.72) * 2 + Math.max(0, -0.73 - xn) * 1.6; return Math.max((yn - Yu(xn) - (up + 0.12 * k) * o + v) * r, (Yd(xn) - (dn + 0.05 * k) * o + v - yn) * r, 0.08 * er - z, r - r0 * (1 - 0.1 * (1 - sstep(-0.75, -0.3, xn)))); };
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
  head = head.sub(S.extrude(cres, 0.34 * u).at(0, HC[1], HC[2] + 0.35 * u).sub(S.ellipsoid(r3(0.066, 0.08, 0.185), h(0.192, -0.25, 0.09)).mirrorX()), 0.007 * u).sub(S.ellipsoid(r3(...CV.r), h(...CV.c)), 0);
  head = head.stroke([h(0, -0.19, 0.42), h(0, -0.23, 0.42), h(0, -0.272, 0.42)], 0.016 * u, -0.003 * u, { taper: 0.5 }); // 人中
  head = head.stroke2([h(0.082, -0.165, 0.38), h(0.15, -0.195, 0.37), h(0.2, -0.24, 0.31)], 0.03 * u, -0.0025 * u, { taper: 0.5 }); // 笑纹
  head = head.stroke2([h(0.19, -0.215, 0.32), h(0.206, -0.24, 0.29), h(0.198, -0.272, 0.28)], 0.02 * u, -0.007 * u, { taper: 0.5 }); // 嘴角小涡
  head = head.sub(eyePlace(win).mirrorX(), 0.0022);
  const headBare = head; // 毛根从这一层上找

  // ————————————————————————————————— 毛的大形：每一束“火苗”= 根、两个弯、梢。同一份数据既长出 SDF 里的体积，也长出毛束
  // [四点, 半宽, 束数, 层]，左边一份，右边镜像后略有不同
  const FL = [
    [[[0.32, 0.14, -0.06], [0.41, 0.13, -0.15], [0.5, 0.24, -0.22], [0.54, 0.44, -0.3]], 0.062, 7, 0],
    [[[0.315, -0.01, 0.07], [0.45, -0.05, 0.01], [0.6, 0.05, -0.07], [0.68, 0.32, -0.19]], 0.085, 9, 0],
    [[[0.3, -0.09, 0.09], [0.48, -0.15, 0.02], [0.67, -0.04, -0.07], [0.78, 0.23, -0.2]], 0.095, 11, 0],
    [[[0.27, -0.18, 0.09], [0.43, -0.27, 0.03], [0.63, -0.21, -0.06], [0.75, 0.03, -0.18]], 0.088, 10, 0],
    [[[0.215, -0.265, 0.07], [0.35, -0.38, 0.02], [0.53, -0.35, -0.06], [0.66, -0.15, -0.17]], 0.078, 9, 0],
    [[[0.15, -0.325, 0.07], [0.25, -0.45, 0.02], [0.38, -0.46, -0.05], [0.51, -0.32, -0.14]], 0.062, 7, 0],
    [[[0.08, -0.365, 0.08], [0.13, -0.465, 0.04], [0.21, -0.49, -0.02], [0.32, -0.43, -0.09]], 0.048, 6, 0],
    [[[0.32, -0.03, 0.0], [0.42, 0.02, -0.07], [0.5, 0.13, -0.14], [0.51, 0.29, -0.24]], 0.045, 5, 0],
    [[[0.3, -0.14, 0.03], [0.44, -0.18, -0.03], [0.58, -0.1, -0.11], [0.63, 0.09, -0.21]], 0.05, 5, 0],
    [[[0.24, -0.23, 0.02], [0.36, -0.31, -0.04], [0.5, -0.27, -0.12], [0.57, -0.1, -0.2]], 0.05, 5, 0],
    [[[0.33, 0.04, -0.09], [0.46, 0.06, -0.18], [0.57, 0.19, -0.27], [0.58, 0.4, -0.38]], 0.075, 7, 1],
    [[[0.34, -0.08, -0.08], [0.51, -0.09, -0.16], [0.65, 0.03, -0.26], [0.69, 0.24, -0.38]], 0.088, 8, 1],
    [[[0.31, -0.19, -0.07], [0.47, -0.25, -0.14], [0.62, -0.17, -0.24], [0.69, 0.04, -0.37]], 0.085, 8, 1],
    [[[0.25, -0.28, -0.06], [0.38, -0.38, -0.12], [0.52, -0.34, -0.21], [0.6, -0.17, -0.33]], 0.075, 7, 1],
    [[[0.3, 0.02, -0.26], [0.41, 0.0, -0.36], [0.47, 0.08, -0.47], [0.45, 0.23, -0.58]], 0.075, 6, 2],
    [[[0.27, -0.12, -0.25], [0.37, -0.19, -0.35], [0.44, -0.15, -0.47], [0.45, 0.01, -0.59]], 0.075, 6, 2],
    // 后脑：一层压一层顺着颅骨往下披，梢子往外撇
    [[[0.05, 0.17, -0.36], [0.07, 0.05, -0.5], [0.09, -0.08, -0.56], [0.1, -0.17, -0.69]], 0.1, 8, 2],
    [[[0.2, 0.14, -0.3], [0.27, 0.02, -0.42], [0.32, -0.08, -0.5], [0.37, -0.12, -0.64]], 0.095, 7, 2],
    [[[0.09, -0.03, -0.38], [0.13, -0.17, -0.48], [0.17, -0.28, -0.53], [0.2, -0.35, -0.65]], 0.1, 8, 2],
    [[[0.23, -0.08, -0.29], [0.3, -0.22, -0.37], [0.36, -0.3, -0.44], [0.43, -0.31, -0.57]], 0.09, 7, 2],
    [[[0.05, -0.19, -0.33], [0.07, -0.32, -0.4], [0.09, -0.41, -0.42], [0.12, -0.47, -0.51]], 0.08, 7, 2],
    [[[0.17, -0.22, -0.26], [0.23, -0.34, -0.31], [0.28, -0.41, -0.36], [0.34, -0.43, -0.47]], 0.075, 6, 2],
  ];
  const TF = [ // 头顶的鬃：当中一撮不服帖的火，两边压下去往后披。根都埋在颅顶里面，长出来才不是一根根插上去的
    [[[0.0, 0.32, 0.12], [0.01, 0.56, 0.17], [0.05, 0.77, 0.05], [-0.02, 0.92, -0.18]], 0.105, 14],
    [[[0.1, 0.3, 0.1], [0.16, 0.5, 0.13], [0.23, 0.63, -0.02], [0.21, 0.73, -0.26]], 0.092, 11],
    [[[-0.1, 0.3, 0.1], [-0.14, 0.52, 0.12], [-0.2, 0.67, -0.02], [-0.26, 0.75, -0.23]], 0.092, 11],
    [[[0.0, 0.3, -0.08], [0.02, 0.55, -0.1], [0.04, 0.67, -0.27], [0.0, 0.7, -0.5]], 0.105, 11],
    [[[0.19, 0.24, 0.05], [0.27, 0.4, 0.05], [0.33, 0.49, -0.1], [0.36, 0.54, -0.32]], 0.085, 9], [[[-0.19, 0.24, 0.05], [-0.27, 0.41, 0.05], [-0.33, 0.51, -0.1], [-0.38, 0.57, -0.3]], 0.085, 9],
    [[[0.14, 0.26, -0.15], [0.21, 0.45, -0.2], [0.26, 0.51, -0.36], [0.27, 0.48, -0.56]], 0.092, 8], [[[-0.14, 0.26, -0.15], [-0.21, 0.45, -0.2], [-0.26, 0.52, -0.36], [-0.29, 0.5, -0.54]], 0.092, 8],
    [[[0.0, 0.27, -0.24], [0.0, 0.46, -0.34], [0.0, 0.47, -0.5], [-0.03, 0.42, -0.66]], 0.095, 8],
    [[[0.22, 0.15, -0.2], [0.31, 0.29, -0.28], [0.35, 0.32, -0.43], [0.36, 0.28, -0.59]], 0.085, 7], [[[-0.22, 0.15, -0.2], [-0.31, 0.29, -0.28], [-0.35, 0.33, -0.43], [-0.38, 0.3, -0.58]], 0.085, 7],
    [[[0.03, 0.36, 0.18], [0.07, 0.49, 0.27], [0.12, 0.54, 0.35], [0.19, 0.51, 0.4]], 0.02, 3], // 额前不服帖的一根
  ];
  for (const f of TF) f[0] = f[0].map((p, i) => [p[0] + [0, 0.012, 0.045, 0.1][i], p[1], p[2]]); // 头顶整撮朝一边歪：同一股风
  const core = (f, k, w) => { const p = S.spline(f[0], 12).slice(0, 8).map((q) => h(...q)); return S.tube(p, [f[1] * u * 0.42 * w, f[1] * u * 0.62 * w, f[1] * u * 0.55 * w, f[1] * u * 0.32 * w, f[1] * u * 0.08 * w], { seg: 14 }); };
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
  const flame = (B, f, { nL = f[2], nR = 6, seg = 6, w = 0.0105, m = 1, wild = 1, ao = 0.55 } = {}) => {
    const c = f[0].map((p, i) => h((p[0] + jit(0.012) * i * wild * 0.6) * m, p[1] + jit(0.012) * i * wild * 0.6, p[2])), fr = S.frames(c, seg, { up: [0.3 * m, 0.2, 1] }), hw = f[1] * u, at = (i, a, b) => v3.add(v3.add(fr.P[i], fr.U[i], a), fr.V[i], b);
    for (let l = 0; l < nL; l++) {
      const an = (l / nL) * 6.283 * (nL > 4 ? 2.4 : 1) + jit(0.4), rl = Math.sqrt((l + 0.6) / nL) * 0.95, la = Math.cos(an) * rl, lb = Math.sin(an) * rl * 0.85, len = 1 - 0.3 * rnd() - 0.12 * rl, ta = jit(0.42) * wild, tb = jit(0.3) * wild, core2 = 1 - rl;
      for (let r = 0; r < nR; r++) {
        const a2 = (r / nR) * 6.283 + jit(0.5), rr = 0.42 * Math.sqrt(rnd()), da = Math.cos(a2) * rr, db = Math.sin(a2) * rr, L = len * (1 - 0.22 * rnd()), sa = jit(0.16) * wild, sb = jit(0.12) * wild, st = rnd() < 0.12 ? 1.9 : 1, pts = [], O = [];
        for (let i = 0; i <= seg; i++) { const t = i / seg, s = t * L * seg, k = Math.min(seg - 1, Math.floor(s)), q = s - k, env = (0.72 + 0.5 * Math.sin(Math.min(1, t * 1.25) * Math.PI) * 0.9) * (1 - 0.9 * t ** 1.7), env2 = (0.9 + 0.5 * Math.sin(Math.min(1, t * 1.4) * Math.PI)) * (1 - 0.86 * t ** 1.5), a = (la * env + da * env2 + (ta + sa * st) * t * t) * hw, b = (lb * env + db * env2 + (tb + sb * st) * t * t) * hw; const p0 = at(k, a, b), p1 = at(k + 1, a, b), p = v3.mix(p0, p1, q); pts.push(p); const cc = v3.mix(fr.P[k], fr.P[k + 1], q); O.push(v3.norm(v3.add(v3.mul(v3.norm(v3.sub(p, cc)), 1), v3.norm(v3.sub(p, HCm)), 0.8))); }
        blade(B, pts, (i) => O[i], w * u * (0.75 + 0.5 * rnd()), { ao, dp: 0.3 * core2 ** 1.5 });
      }
    } };
  const Bm = bag(), Bt = bag(), Bb = { L: bag(), R: bag() };
  for (const f of FL) for (const m of [1, -1]) flame(Bm, f, { m, nR: f[3] === 2 ? 5 : 6, w: f[3] === 2 ? 0.0115 : 0.009 });
  for (const f of TF) flame(Bt, f, { nR: f[1] < 0.03 ? 5 : 8, w: f[1] < 0.03 ? 0.0055 : 0.0085, wild: 1.1 });
  // 眉：两笔火苗，贴着眉弓从粗到细斜飞出去
  const bz = (X, Y) => { const p = headBare.hit(h(X, Y, 0.8), [0, 0, -1]); return p ? [p, headBare.normal(p)] : [h(X, Y, 0.1), [0, 0, 1]]; };
  const browC = (t) => [0.062 + 0.25 * t, 0.1 + 0.09 * t - 0.035 * t * t], browW = (t) => 0.0245 * (1 - t) ** 0.6 * Math.min(1, 0.3 + t * 3.4) + 0.002;
  for (const [k, m] of [['L', 1], ['R', -1]]) for (let i = 0; i < 150; i++) { const t0 = (i / 150) ** 1.15 * 0.8, off = jit(1), L = 0.42 - 0.12 * t0 + jit(0.07), pts = [], O = []; for (let j = 0; j <= 4; j++) { const q = j / 4, t = Math.min(1.12, t0 + L * q), c = browC(t), wd = browW(Math.min(1, t)), y = c[1] + off * wd * (1 - 0.55 * q) + 0.012 * q * q * (1 - t0) + 0.03 * q * (1 - 0.6 * q) * Math.max(0, 1 - t0 / 0.22), [p, n] = bz(c[0], y); pts.push(v3.add([p[0] * m, p[1], p[2]], [n[0] * m, n[1], n[2]], (0.0015 + 0.0115 * Math.sin(Math.min(1, q * 1.3) * 1.9) * (1 - Math.abs(off) * 0.5)) * u)); O.push([n[0] * m, n[1], n[2]]); } blade(Bb[k], pts, (j) => O[j], 0.0042 * u * (0.7 + 0.6 * rnd()), { ao: 0.6 }); }

  // ————————————————————————————————— 耳：外撇、上缘略尖的猴耳，后缀骨可转（wukong.js 里接）
  const ec = h(0.375, 0.045, -0.05), earSh = [[0, -0.105], [0.07, -0.085], [0.125, -0.01], [0.15, 0.08], [0.135, 0.15], [0.06, 0.125], [-0.02, 0.1], [-0.05, 0.02], [-0.04, -0.07]].map(([a, b]) => [a * u * 1.18, b * u * 1.18]);
  let earS = S.extrude(earSh, 0.045 * u, { smooth: true, round: 0.016 * u, curve: -0.4 * u });
  earS = earS.sub(S.extrude(earSh.map(([a, b]) => [a * 0.72 + 0.006 * u, b * 0.72 + 0.004 * u]), 0.05 * u, { smooth: true, round: 0.01 * u }).at(0, 0, 0.042 * u), 0.018 * u).add(S.ellipsoid(r3(0.018, 0.034, 0.02), [-0.03 * u, -0.035 * u, 0.02 * u]), 0.016 * u);
  const ear = earS.at(0.045 * u, 0, 0).rot(0, 32, 0).rot(0, 0, -14).at(ec);

  // ————————————————————————————————— 齿与舌：上排带两颗小虎牙
  const archP = [[-0.112, 0.2], [-0.101, 0.278], [-0.058, 0.342], [0, 0.36], [0.058, 0.342], [0.101, 0.278], [0.112, 0.2]], archD = archP.map((p) => [p[0] * 0.82, p[1] - 0.034]), archAt = (t, A) => { const q = S.spline(A, 60), i = clamp(Math.round(t * 60), 0, 60); return q[Math.min(i, q.length - 1)]; };
  const tooth = (t, y, w, hh, up, pt = 0) => { const A = up ? archP : archD, p = archAt(t, A), q = archAt(t + 0.02, A), a = Math.atan2(-(q[1] - p[1]), q[0] - p[0]) * D; return S.ellipsoid(r3(w, hh, 0.014), [0, 0, 0]).inter(S.plane([0, up ? -1 : 1, 0], hh * (pt ? 0.92 : 0.62) * u), 0.004 * u).rot(0, a, 0).at(h(p[0], y, p[1])); };
  const TU = [], TD = []; for (let i = 0; i < 12; i++) { const t = 0.08 + (i * 0.84) / 11, c = Math.abs(i - 5.5), can = c === 2.5; TU.push(tooth(t, can ? -0.276 : -0.274, can ? 0.0185 : 0.0225 - c * 0.0008, can ? 0.0305 : 0.0345 - c * 0.0008, true, can)); if (i > 1 && i < 10) TD.push(tooth(t, -0.362, 0.021, 0.021, false)); }
  const row = (A, y, hh) => S.tube(A.slice(1, -1).map((p) => h(p[0], y, p[1] - 0.004)), [[0.01 * u, hh * u]], { up: [0, 1, 0] }); // 牙床一整条垫在牙后面，牙缝才不是一个个黑洞
  const gum = (y, A = archP) => S.tube(A.map((p) => h(p[0] * 0.97, y, p[1] - 0.008)), [[0.013 * u, 0.02 * u]], { up: [0, 1, 0] });
  const teethU = S.union(0.0012, row(archP, -0.262, 0.027), ...TU), teethD = S.union(0.0012, row(archD.slice(1, -1), -0.368, 0.02), ...TD), tongue = S.union(0.004, S.tube([h(0, -0.36, 0.1), h(0, -0.324, 0.2), h(0, -0.336, 0.315)], [[0.062 * u, 0.034 * u], [0.068 * u, 0.026 * u], [0.046 * u, 0.014 * u]]), gum(-0.372, archD));

  // ————————————————————————————————— 遮罩
  const HL = (x, y, z) => [x / u, (y - HC[1]) / u, (z - HC[2]) / u];
  const lipTab = []; for (let i = 0; i <= 20; i++) lipTab.push(lipZ((i * W) / 20, seamY((i * W) / 20) + 0.012)); const lipZ0 = (X) => lipTab[clamp(Math.round((Math.abs(X) / W) * 20), 0, 20)];
  const mouthIn = (X, Y, Z) => Math.hypot(X / CV.r[0], (Y - CV.c[1]) / CV.r[1], (Z - CV.c[2]) / CV.r[2]) < 1.08 && (Y > -0.318 || Z < 0.29) || (Math.abs(X) < W * 1.01 && Math.abs(Y - seamY(X)) < thick(X) * 0.9 && Z > 0.1 && Z < lipZ0(X) - 0.02);
  /** 桃心：两瓣在眉上，当中一个美人尖，下面收到颏。与 cast/wk_b.js 里的 GLSL 同一个式子 */
  const heart = (x, y) => { const a = Math.abs(x), lobe = Math.hypot((a - 0.165) / 0.178, (y - 0.03) / 0.178) - 1, low = Math.hypot(a / 0.262, (y + 0.17) / 0.248) - 1; return S.smin(lobe, low, 0.35); };
  const headM1 = (x, y, z) => { const [X, Y, Z] = HL(x, y, z); if (mouthIn(X, Y, Z)) return 0; const f = heart(X, Y), g = sstep(0.0, 0.14, Z); return Math.max(1 - g, 0.28 * sstep(-0.24, -0.12, f) + 0.72 * sstep(-0.04, 0.5, f)) * (1 - 0.45 * sstep(0.4, 0.55, Math.abs(X))); };
  const headM2 = (x, y, z) => { const [X, Y, Z] = HL(x, y, z); return mouthIn(X, Y, Z) ? 1 - sstep(0.112, 0.145, Math.abs(X)) : 0; }; // 嘴角那个浅窝仍是皮色，张大时不露黑茬

  // ————————————————————————————————— 蒙皮。颈部切口与身体用同一条解析函数，绝不裂缝
  const face = faceSkin(J, { mouth: { y: HC[1] - 0.298 * u, z: HC[2] + 0.42 * u, w: W * u }, gap: (x) => HC[1] + seamY(x / u) * u, back: HC[2] + 0.02 * u, soft: 0.1 * u, low: HC[1] - 0.54 * u, cornerR: [0.12 * u, 0.1 * u, 0.13 * u], browR: [0.18 * u, 0.09 * u, 0.2 * u], brow: 0.85 });
  const neckW = (x, y, z) => { const b = sstep(1.172, 1.27, y + Math.max(0, z) * 0.35), a = sstep(1.105, 1.165, y); return { head: b, neck: (1 - b) * a, chest: (1 - b) * (1 - a) }; };
  // 上唇当中也跟着嘴角走一点：笑起来唇提上去才露得出牙；上下唇同一份权重，闭嘴时不会被拉开。颧上那团肉也跟着嘴角往上顶
  const lift = (x, y, z) => { const [X, Y, Z] = HL(x, y, z); if (Z < 0.12) return 0; const lip = 0.32 * Math.exp(-(((Y - seamY(X)) / 0.07) ** 2)) * (1 - sstep(0.1, 0.2, Math.abs(X))) , ck = 0.2 * Math.exp(-(((Math.abs(X) - 0.2) / 0.095) ** 2) - ((Y + 0.19) / 0.04) ** 2); return Math.min(0.5, lip + ck); };
  // 下巴整块跟着颌骨走，往腮帮慢慢松开：张大嘴时颏的两侧才不会折出棱
  const chinW = (x, y, z) => { const [X, Y, Z] = HL(x, y, z); return sstep(0.03, 0.11, seamY(X) - Y) * (1 - sstep(0.15, 0.4, Math.abs(X))) * sstep(0.06, 0.24, Z) * sstep(-0.56, -0.45, Y); };
  const headSkin = (x, y, z) => { const w = neckW(x, y, z), o = face(x, y, z), k = lift(x, y, z), r = {}; let s = 0; { const q = chinW(x, y, z), j0 = o.jaw || 0; if (q > j0) o.jaw = Math.min(q, 1 - (o.mouthL || 0) - (o.mouthR || 0)); else if (seamY(x / u) - (y - HC[1]) / u > 0.05) o.jaw = j0 + (q - j0) * sstep(0.05, 0.13, seamY(x / u) - (y - HC[1]) / u); } if (k > 0.004) { for (const b in o) o[b] *= 1 - k; const l = sstep(-0.05 * u, 0.05 * u, x); o.mouthL = (o.mouthL || 0) + k * l; o.mouthR = (o.mouthR || 0) + k * (1 - l); } for (const b in o) s += o[b]; r.neck = w.neck; r.chest = w.chest; r.head = w.head * (1 - s); for (const b in o) if (o[b] > 0.003) r[b] = o[b] * w.head; return r; };

  // ————————————————————————————————— 组装
  const neckHead = S.union(0.02, head, neck), cutY = J.neck[1] + 0.012, headBox = S.plane([0, -1, 0], -cutY), whole = S.union(0.03, neckHead, R.torso).inter(headBox);
  const parts = {}, faceBox = (x, y, z) => { const [X, Y, Z] = HL(x, y, z); return Z > 0.12 && Math.abs(X) < 0.37 && Y > -0.46 && Y < 0.18 ? 1 : 0; };
  parts.head = { sdf: whole, voxel: 0.0012, tris: 27000, dense: [{ at: faceBox, tris: 15500 }, { at: (x, y, z) => { const [X, Y, Z] = HL(x, y, z); return Z > 0.2 && Math.abs(X) < 0.24 && Math.abs(Y - seamY(X)) < 0.05 ? 1 : 0; }, tris: 4500 }], m1: headM1, m2: headM2, skin: headSkin };
  parts.ear = { sdf: ear.mirrorX(), voxel: 0.0011, tris: 1800, m1: (x, y, z, n) => { const X = Math.abs(x) / u; return n[2] > 0.1 ? 0.0 : 0.55 * (1 - sstep(0.46, 0.52, X)); }, m2: (x, y, z) => 0.25 + 0.4 * (1 - sstep(0.03, 0.1, Math.hypot(Math.abs(x) / u - 0.45, (y - HC[1]) / u - 0.06))), skin: 'head' };
  parts.tuft = { mesh: seal(Bt), skin: 'head' };
  parts.p_tuft = { sdf: S.union(0.05 * u, ...TF.slice(0, 11).map((f) => core(f, 0, 1.05)), S.ellipsoid(r3(0.34, 0.36, 0.35), h(0, 0.05, -0.04))).inter(S.plane([0, -1, 0], -(HC[1] + 0.2 * u))), voxel: 0.004, tris: 2200, m1: (x, y, z) => sstep(0.24, 0.36, (y - HC[1]) / u - 0.35 * (z / u) + 0.06) * 0.7, m2: 0, skin: 'head' };
  parts.lockM = { mesh: seal(Bm), skin: (x, y, z) => { const w = neckW(x, y, z), k = Math.max(w.head, 0.75); return { head: k, neck: 1 - k }; } };
  for (const k of 'LR') parts['brow' + k] = { mesh: seal(Bb[k]), skin: () => ({ ['brow' + k]: 0.86, head: 0.14 }) };
  const eye = S.union(0.003, S.sphere(er), S.ellipsoid([er * 0.62, er * 0.62, er * 0.47], [0, 0, er * 0.548]));
  const eyeUv = (c) => (x, y, z) => { const a = (x - c[0]) / er, b = (y - c[1]) / er, f = z > c[2] ? 1 : 2 / Math.hypot(a, b, 1e-3); return [a * f, b * f]; };
  const cy0 = Math.cos(YAW / D), sy0 = Math.sin(YAW / D), lidUv = (up) => (x, y, z) => { const a = Math.abs(x) - J.eyeL[0], b = y - J.eyeL[1], c = z - J.eyeL[2], lx = a * cy0 - c * sy0, lz = a * sy0 + c * cy0, r = Math.hypot(a, b, c), xn = lx / r, yn = b / r; const rho = Math.max(0.05, Math.sqrt(Math.max(0, 1 - xn * xn))), ph = Math.atan2(b, lz), e = Math.asin(clamp((up ? Yu(xn) : Yd(xn)) / rho, -0.98, 0.98)); return [xn, (up ? (ph < -1.6 ? ph + 6.283 : ph) - e : e - (ph > 1.6 ? ph - 6.283 : ph)) * rho]; };
  for (const s of 'LR') {
    const place = (q) => (s === 'L' ? eyePlace(q) : eyePlace(q).mirrorX().inter(S.plane([1, 0, 0], 0)));
    parts['eye' + s] = { sdf: eye.at(J['eye' + s]), voxel: 0.0015, tris: 1100, skin: 'eye' + s, uv: eyeUv(J['eye' + s]) };
    for (const k of 'UD') parts[`lid${k}${s}`] = { sdf: place(lid(k === 'U')), voxel: 0.0009, tris: k === 'U' ? 1500 : 1000, skin: `lid${k}${s}`, ao: false, uv: lidUv(k === 'U') };
  }
  parts.teethU = { sdf: teethU, voxel: 0.0008, tris: 1000, skin: (x) => { const X = x / u, k = 0.06 + 0.24 * sstep(0.03, 0.12, Math.abs(X)), l = sstep(-0.06, 0.06, X); return { head: 1 - k, mouthL: k * l, mouthR: k * (1 - l) }; } }; parts.teethD = { sdf: teethD, voxel: 0.0008, tris: 700, skin: 'jaw' }; parts.tongue = { sdf: tongue, voxel: 0.0014, tris: 600, skin: 'jaw' };
  parts.p_head = { sdf: whole, voxel: 0.0042, tris: 4800, m1: headM1, m2: headM2, skin: headSkin };
  const occH = S.union(0, neckHead, ear.mirrorX(), R.torso);
  for (const k of ['head', 'ear', 'eyeL', 'eyeR', 'teethU', 'teethD', 'tongue', 'p_head', 'p_tuft']) parts[k].ao = { rays: k[1] === '_' ? 8 : 16, occluder: occH };
  const only = process.env.ONLY?.split(','); if (only) for (const k in parts) if (!only.some((o) => k.startsWith(o))) delete parts[k];
  return { H, joints: J, meta: { eyeR: er, heads: HEADS, HD, HC, ear: ec.map((v) => +v.toFixed(5)), cheek: h(0.2, -0.2, 0.3) }, parts };
};
