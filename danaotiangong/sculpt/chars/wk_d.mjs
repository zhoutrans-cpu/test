// 悟空的头·定稿：乙的骨相（桃心裸脸、朝天短鼻、逆风的金鬃），丙的眉眼与嘴。只雕头，身体沿用 wukong.bin。骨架与粗胎在 wukong_base.mjs。
// 部件：head(含颈) ear eye* lid* teethU/D tongue brow* lockM(颊毛与后颈的鬃，戴冠也在) tuft(头顶的鬃，戴冠收起) p_head / p_tuft(壳层毛的低面数底)
// 眼皮与眉每帧由 cast/wk_d.js 按神态重新摆顶点，算式在 cast/wk_d_lids.js（这里拿它造静止网格）；所以 lid 四根骨头空了出来，挪去管腮帮与上下唇正中：
//   lidUL/R = 左右腮帮，lidDL = 上唇正中，lidDR = 下唇正中（跟着下颌）
// 遮罩：head/ear/p_head 的 m1 = 毛区(0 裸皮 → 1 长毛)，m2 = 口腔内壁(1)；脸上的颜色由 cast/wk_d.js 按位置逐像素画。眼皮 m1 = 睫毛线。
// 毛束(brow* lockM tuft)：bake = (遮蔽, 每根随机数, 切向八面体编码 x, y)；uv.x 整数部分是编号、小数部分横跨毛片，uv.y 从根到梢。
import { rough, HD, HC, HEADS, H } from './wukong_base.mjs';
import * as S from '../lib/sdf.mjs';
import * as Lid from '../../src/cast/wk_d_lids.js';
const { v3, sstep, clamp } = S, smax = (a, b, k) => -S.smin(-a, -b, k);

export default ({ fast } = {}) => {
  const R = rough(), J = R.J, u = HD, h = (x, y, z) => [HC[0] + x * u, HC[1] + y * u, HC[2] + z * u], r3 = (a, b, c) => [a * u, b * u, c * u], HL = (x, y, z) => [x / u, (y - HC[1]) / u, (z - HC[2]) / u];
  const er = 0.171 * u, EY = [0.184, -0.052, 0.196]; // 眼球半径、眼心。眼心压低一点，冠箍下面才有眉毛的戏
  const W = 0.168, seamY = (x) => { const a = Math.min(1.2, Math.abs(x) / W); return -0.294 + 0.038 * a ** 2.3 - 0.004 * Math.exp(-((x / 0.03) ** 2)); }; // 嘴缝：一道又长又薄、两头上翘的弧
  for (const [s, m] of [['L', 1], ['R', -1]]) { J['eye' + s] = h(m * EY[0], EY[1], EY[2]); J['brow' + s] = h(m * 0.17, 0.12, 0.35); J['mouth' + s] = h(m * 0.158, -0.262, 0.35); J['lidU' + s] = h(m * 0.2, -0.26, 0.2); }
  J.lidDL = h(0, -0.262, 0.4); J.lidDR = h(0, -0.325, 0.39); J.jaw = h(0, -0.19, 0.03);

  // ————————————————————————————————— 头：颅（与头冠共用，不许动）、面、颧、颌
  let head = S.union(0.1 * u,
    S.ellipsoid(r3(0.4, 0.43, 0.42), h(0, 0.05, -0.04)),
    S.ellipsoid(r3(0.335, 0.25, 0.24), h(0, -0.09, 0.1)),
    S.ellipsoid(r3(0.125, 0.085, 0.11), h(0.235, -0.14, 0.2)).mirrorX());
  head = head.add(S.tube([h(0.27, -0.17, -0.02), h(0.185, -0.31, 0.1), h(0, -0.375, 0.225)], [0.075 * u, 0.06 * u, 0.056 * u]).mirrorX(0.05 * u), 0.09 * u);
  // 吻：一整块饱满柔软的上唇，两团软垫；下唇薄；下巴小而结实
  head = head.add(S.union(0.055 * u, S.ellipsoid(r3(0.172, 0.11, 0.15), h(0, -0.25, 0.268)), S.ellipsoid(r3(0.075, 0.055, 0.07), h(0.055, -0.24, 0.352)).mirrorX(0.03 * u), S.ellipsoid(r3(0.07, 0.05, 0.066), h(0, -0.385, 0.272))), 0.07 * u);
  // 眉弓：斜飞向外上，压住眼窝
  head = head.add(S.tube([h(0, 0.075, 0.332), h(0.085, 0.09, 0.348), h(0.2, 0.128, 0.324), h(0.31, 0.145, 0.2)], [0.03 * u, 0.036 * u, 0.038 * u, 0.024 * u]).mirrorX(0.03 * u), 0.07 * u);
  head = head.add(S.sphere(er * 1.045, J.eyeL).mirrorX(), 0.035 * u);
  // 鼻：几乎没有鼻梁，短、扁、鼻尖朝天
  const nose = S.union(0.026 * u, S.tube([h(0, 0.05, 0.325), h(0, -0.045, 0.335), h(0, -0.115, 0.372), h(0, -0.148, 0.41)], [0.024 * u, 0.02 * u, 0.025 * u, 0.033 * u]), S.ellipsoid(r3(0.03, 0.025, 0.03), h(0.039, -0.16, 0.395)).mirrorX(0.01 * u));
  head = head.sub(S.ellipsoid(r3(0.03, 0.055, 0.045), h(0.082, -0.05, 0.385), [0, 20, 0]).mirrorX(), 0.04 * u); // 内眼角两侧削下去，鼻梁才窄
  head = head.add(nose, 0.072 * u).sub(S.ellipsoid(r3(0.0155, 0.0115, 0.034), h(0.0255, -0.168, 0.438), [-14, 14, 26]).mirrorX(), 0.007 * u);
  head = head.push2(h(0.2, -0.155, 0.33), r3(0.11, 0.06, 0.1), 0.014 * u); // 苹果肌
  head = head.push2(h(0.1, -0.2, 0.345), r3(0.05, 0.05, 0.08), 0.007 * u); // 鼻翼旁那道沟垫起来一半：侧光一扫就是一条黑线，人显老
  head = head.push(h(0, -0.35, 0.36), r3(0.08, 0.02, 0.06), -0.007 * u); // 颏唇沟
  // 嘴缝与口腔。缝口细、往里渐宽：外面看只是一道墨线，里头上下唇彻底断开，张嘴才不会拉出一层膜
  const TILT = 0.17, LZ = 0.42, lipT = fast ? 0.0062 : 0.0043, thick = (x) => lipT * Math.sqrt(Math.max(0, 1 - Math.abs(x / W) ** 14)) /* 嘴角处也要够宽：窄过体素就会连着丝，一笑拉成一根根白线 */, cav = [0.128, 0.078, 0.142], CV = [0, -0.286, 0.238]; // TILT：每往里 1，缝往上 0.17
  head = head.stroke([h(0, -0.185, 0.45), h(0, -0.228, 0.45), h(0, -0.27, 0.44)], 0.018 * u, -0.003 * u, { taper: 0.4 }); // 人中
  const lipTab = []; for (let i = 0; i <= 20; i++) { const x = (i * W) / 20, p = head.hit(h(x, seamY(x) + 0.012, 0.8), [0, 0, -1]); lipTab.push(p ? (p[2] - HC[2]) / u : 0.35); } const lipZ0 = (X) => lipTab[clamp(Math.round((Math.abs(X) / W) * 20), 0, 20)];
  const slit = S.custom((x, y, z) => { const [X, Y, Z] = HL(x, y, z), a = Math.abs(X), dp = clamp(lipZ0(X) - 0.014 - Z, 0, 0.09), t = thick(X) + 0.13 * dp * (1 - sstep(W * 0.8, W, a)); return Math.max((Math.abs(Y - seamY(X) - (LZ - Z) * TILT) - t) * 0.95, a - W, 0.2 - Z, (lipZ0(X) - 0.2 + 0.15 * sstep(W * 0.72, W, a) - Z) * 0.5) * u; } /* 越近嘴角缝越浅：里头的壁薄，咧嘴时会从腮上顶出来 */, [h(-W, -0.42, 0.18), h(W, -0.16, 0.56)]);
  const headSolid = head;
  head = head.sub(slit, 0.008 * u).sub(S.ellipsoid(r3(...cav), h(...CV)).inter(headSolid.round(-0.022 * u), 0.004 * u), 0);
  head = head.push2(h(0.196, -0.238, 0.29), r3(0.026, 0.034, 0.05), -0.003 * u); // 嘴角的小涡
  // 眼窝：眼这么大，内眼角朝鼻梁与嘴吻那一侧会埋进肉里。绕着眼裂削一圈漏斗，眼皮才接得上皮，鼻梁两侧也有了该有的坡
  const CYw = Math.cos((Lid.YAW * Math.PI) / 180), SYw = Math.sin((Lid.YAW * Math.PI) / 180), fun = S.custom((x, y, z) => { const r = Math.hypot(x, y, z) + 1e-9, X = (CYw * x - SYw * z) / r, Y = y / r, Z = SYw * x + CYw * z; const o = Math.min(0.3, Math.max(0, Y - Lid.RIMU(X), Lid.RIMD(X) - Y, Lid.A0 - X, X - Lid.A1)); const nz = (0.03 + 0.016 * sstep(-0.04, -0.1, y / u) - (x / u + EY[0])) * u; /* 鼻梁与鼻翼留着，漏斗只到它的侧壁 */ return smax(smax(smax(((1.1 + 4 * o + 45 * o * o) * er - r) / (2.5 + 60 * o) /* 坡很陡，除以坡度才像个距离，不然网格那边会漏掉几块 */, nz * 0.6, 0.022 * u), (r - 1.62 * er) * 0.6, 0.045 * u), -Z * 0.6, 0.01 * u); }, [[-2.2 * er, -2.2 * er, 0], [2.2 * er, 2.2 * er, 2.2 * er]]);
  head = head.sub(fun.at(J.eyeL).mirrorX(), 0.012 * u);
  head = head.add(S.tube([h(0.066, -0.112, 0.322), h(0.082, -0.146, 0.346), h(0.106, -0.178, 0.360), h(0.14, -0.198, 0.336), h(0.18, -0.195, 0.300)], [0.018 * u, 0.028 * u, 0.031 * u, 0.027 * u, 0.018 * u]).mirrorX(), 0.042 * u).sub(slit, 0.008 * u); // 漏斗在鼻翼旁切出一道陡坎（一厘米宽里掉下去两厘米），低头侧光时是一条黑线，人显老。沿坎脚垫一条软肉，坎变成坡
  const headBare = head; // 毛根、眉、眼眶都从这一层上量

  // ————————————————————————————————— 眼眶。先在没开口的皮上量出眼皮要接到哪儿，再开口
  const outR = (x, y) => { const d = Lid.dir(x, y); for (let r = 1.0; r < 1.9; r += 0.004) if (headBare.d(v3.add(J.eyeL, d, r * er)) > 0) return r; return 1.9; }, cols = Array.from({ length: Lid.NU + 1 }, (_, i) => Lid.colA(i)), rim = { u: cols.map((a) => outR(a, Lid.RIMU(a))), d: cols.map((a) => outR(a, Lid.RIMD(a))) };
  const win = S.custom((x, y, z) => { const r = Math.hypot(x, y, z) + 1e-9, X = (CYw * x - SYw * z) / r, Y = y / r, Z = SYw * x + CYw * z; return 0.4 * Math.max((Y - Lid.RIMU(X)) * r, (Lid.RIMD(X) - Y) * r, (Lid.A0 - X) * r, (X - Lid.A1) * r, 0.1 * er - Z, r - 1.32 * er, (0.034 - (x / u + EY[0])) * u); }, [[-2 * er, -2 * er, -0.4 * er], [2 * er, 2 * er, 2 * er]]);
  head = head.sub(win.at(J.eyeL).mirrorX(), 0.0004);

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
  // 冠底下的鬃：箍与小冠之间不能是光头。从箍里侧长出来往上往后翻，从金梁之间、小冠后面冒出去；两鬓各三撮压在箍外面
  const Bk = bag(), skR = (y) => Math.sqrt(Math.max(0, 1 - ((y - 0.05) / 0.43) ** 2)), RING = (az, y, r) => [Math.sin(az) * (0.4 * skR(y) + r), y, -0.04 + Math.cos(az) * (0.42 * skR(y) + r)], KT = [];
  for (const az of [0.42, 0.72, 1.15, 1.5, 1.85, 2.2, 2.85]) for (const m of [1, -1]) { const s = Math.sin(az) * m, c = Math.cos(az), y0 = 0.27 + 0.02 * jit(1), p = RING(az * m, y0, -0.02), bk = 1 - 0.4 * Math.max(0, c), k = 1 + 0.18 * jit(1); const a = [p[0] + s * 0.05, y0 + 0.085 * k, p[2] + c * 0.05 - 0.01], b = [a[0] + s * 0.05 + 0.015, a[1] + 0.1 * k, a[2] + c * 0.03 - 0.07 * bk], e = [b[0] + s * 0.03 + 0.03, b[1] + 0.05 * k, b[2] - 0.13 * bk * k]; if (c > 0.3) { a[1] = y0 + 0.05; a[2] -= 0.04; b[0] = a[0] * 0.95; b[1] = a[1] + 0.055 * k; b[2] = a[2] - 0.11; e[0] = b[0] * 0.9; e[1] = b[1] + 0.03; e[2] = b[2] - 0.15; } /* 额前那几撮贴着颅顶往后倒，竖起来会像从箍里伸出来的爪子 */ KT.push([[p, a, b, e], c > 0.3 ? 0.06 : 0.05, 5]); }
  KT.push([[RING(Math.PI, 0.27, -0.02), [0, 0.35, -0.42], [0.02, 0.42, -0.53], [0.04, 0.41, -0.68]], 0.055, 5]);
  for (const az of [1.72, 1.95, 2.25]) for (const m of [1, -1]) { const s = Math.sin(az) * m, c = Math.cos(az), p = RING(az * m, 0.25, -0.01), a = RING(az * m, 0.275, 0.075), b = [a[0] + s * 0.07, 0.2 + 0.03 * jit(1), a[2] + c * 0.03 - 0.08], e = [b[0] + s * 0.035, 0.12, b[2] - 0.13]; KT.push([[p, a, b, e], 0.045, 5]); }
  for (const f of KT) flame(Bk, f, { nR: 6, seg: 5, w: 0.009, wild: 1.3, ao: 0.5 });
  const Bm = bag(), Bt = bag(), Bb = { L: bag(), R: bag() };
  for (const f of FL) for (const m of [1, -1]) flame(Bm, f, { m, nR: f[3] === 2 ? 5 : 6, w: f[3] === 2 ? 0.0115 : 0.009 });
  for (const f of TF) flame(Bt, f, { nR: f[1] < 0.03 ? 5 : 8, w: f[1] < 0.03 ? 0.0055 : 0.0085, wild: 1.1 });
  // 眉：先铺一笔整的（毛笔的形），再沿着它长毛，上沿与眉梢出锋。骨线与宽窄在 wk_d_lids.js
  const bz = (X, Y) => { const p = headBare.hit(h(X, Y, 0.8), [0, 0, -1]); return p ? [p, headBare.normal(p)] : [h(X, Y, 0.1), [0, 0, 1]]; }, GZ = { x0: 0, x1: 0.42, y0: 0.0, y1: 0.32, nx: 21, ny: 16, z: [] }; for (let j = 0; j <= GZ.ny; j++) for (let i = 0; i <= GZ.nx; i++) { const p = bz(GZ.x0 + ((GZ.x1 - GZ.x0) * i) / GZ.nx, GZ.y0 + ((GZ.y1 - GZ.y0) * j) / GZ.ny)[0]; GZ.z.push(+((p[2] - HC[2]) / u).toFixed(4)); }
  const M = (p, m) => [p[0] * m, p[1], p[2]];
  for (const [k, m] of [['L', 1], ['R', -1]]) {
    const B = Bb[k], NS = 22, NW = 4, b0 = B.pos.length / 3; for (let i = 0; i <= NS; i++) { const t = i / NS, [cx, cy] = Lid.browC(t), [ax, ay] = Lid.browC(Math.max(0, t - 0.02)), [bx, by] = Lid.browC(Math.min(1, t + 0.02)), l = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / l, ny = (bx - ax) / l, w = Lid.browW(t) * 0.5 * (0.35 + 0.65 * sstep(0.02, 0.3, t)); /* 底下只垫细细一笔，外形交给毛去长 */ for (let j = 0; j <= NW; j++) { const s = (j / NW) * 2 - 1, [p, n] = bz(cx + nx * w * s, cy + ny * w * s), T = v3.norm([(bx - ax) * m, by - ay, 0]), q = oct(T); B.pos.push(...M(v3.add(p, n, (0.0012 + 0.005 * Math.sqrt(Math.max(0, 1 - s * s)) * Math.min(1, w / 0.014)) * u), m)); B.nrm.push(...v3.norm(v3.add(M(n, m), [nx * m, ny, 0], s * 0.8))); B.uv.push(0.5, 0.25 + 0.2 * t); B.m1.push(q[0]); B.m2.push(q[1]); B.aoK.push(0.9); B.foldK.push(0.5); if (i && j) { const a = b0 + i * (NW + 1) + j, d = a - NW - 1; m > 0 ? B.idx.push(d - 1, a - 1, d, d, a - 1, a) : B.idx.push(d - 1, d, a - 1, d, a, a - 1); } } }
    for (let i = 0; i < 150; i++) { const t0 = (i / 150) ** 0.92 * 0.86, off = jit(1.08), L = 0.2 - 0.05 * t0 + jit(0.05), pts = [], O = []; for (let j = 0; j <= 4; j++) { const q = j / 4, t = Math.min(1.1, t0 + L * q), c = Lid.browC(Math.min(1, t)), ex = Math.max(0, t - 1), wd = Lid.browW(Math.min(0.97, t)), y = c[1] + ex * 0.3 + off * wd * (1 - 0.35 * q) + 0.012 * q * q * (off > 0 ? 1 : 0.2) + 0.024 * q * (1 - 0.6 * q) * Math.max(0, 1 - t0 / 0.2), [p, n] = bz(c[0] + ex * 0.29, y); pts.push(M(v3.add(p, n, (0.004 + 0.0105 * Math.sin(Math.min(1, q * 1.3) * 1.9) * (1 - Math.abs(off) * 0.5)) * u), m)); O.push(M(n, m)); } blade(B, pts, (j) => O[j], 0.0036 * u * (0.65 + 0.7 * rnd()), { ao: 0.85 }); }
  }

  // ————————————————————————————————— 耳：外撇、上缘略尖的猴耳，后缀骨可转（wukong.js 里接）
  const ec = h(0.375, 0.045, -0.05), earSh = [[0, -0.105], [0.07, -0.085], [0.125, -0.01], [0.15, 0.08], [0.135, 0.15], [0.06, 0.125], [-0.02, 0.1], [-0.05, 0.02], [-0.04, -0.07]].map(([a, b]) => [a * u * 1.18, b * u * 1.18]);
  let earS = S.extrude(earSh, 0.045 * u, { smooth: true, round: 0.016 * u, curve: -0.4 * u });
  earS = earS.sub(S.extrude(earSh.map(([a, b]) => [a * 0.72 + 0.006 * u, b * 0.72 + 0.004 * u]), 0.05 * u, { smooth: true, round: 0.01 * u }).at(0, 0, 0.042 * u), 0.018 * u).add(S.ellipsoid(r3(0.018, 0.034, 0.02), [-0.03 * u, -0.035 * u, 0.02 * u]), 0.016 * u);
  const ear = earS.at(0.045 * u, 0, 0).rot(0, 32, 0).rot(0, 0, -14).at(ec);

  // ————————————————————————————————— 齿与舌：上排整整齐齐，他左边露一颗小虎牙
  const D = 180 / Math.PI, archP = [[-0.12, 0.2], [-0.103, 0.283], [-0.058, 0.33], [0, 0.344], [0.058, 0.33], [0.103, 0.283], [0.12, 0.2]], archD = archP.map((p) => [p[0] * 0.88, p[1] - 0.036]), arc = (A) => { const q = S.spline(A, 120), l = [0]; for (let i = 1; i < q.length; i++) l.push(l[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); const T = l[l.length - 1]; return { T, at: (s) => { const v = clamp(s, 0, T); let i = 1; while (i < l.length - 1 && l[i] < v) i++; const k = (v - l[i - 1]) / (l[i] - l[i - 1] + 1e-9), a = q[i - 1], b = q[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.atan2(-(b[1] - a[1]), b[0] - a[0]) * D]; } }; };
  const AU = arc(archP), AD = arc(archD), tooth = (A, s, w, y0, y1, dz) => { const [x, z, a] = A.at(s); return S.box([w * u, Math.abs(y1 - y0) * u, 0.022 * u], 0.0052 * u).rot(0, a, 0).at(h(x, (y0 + y1) / 2, z + dz)); };
  const TU = [], TD = [], WU = [0.033, 0.034, 0.035, 0.037, 0.043, 0.043, 0.037, 0.035, 0.034, 0.033]; { let s = AU.T / 2 - WU.reduce((a, b) => a + b) / 2; WU.forEach((w, i) => { const c = Math.abs(i - 4.5), can = i === 7; TU.push(tooth(AU, s + w / 2, w - 0.0012, -0.236, -0.303 + c * c * 0.0014 - (can ? 0.002 : 0), can ? 0.004 : 0)); if (can) { const [x, z] = AU.at(s + w / 2); TU.push(S.cone(0.0155 * u, 0.0045 * u, 0.03 * u, 0.0035 * u).rot(180, 0, 0).at(h(x, -0.3045, z + 0.004))); } s += w; }); s = AD.T / 2 - 0.03 * 5; for (let i = 0; i < 10; i++, s += 0.03) TD.push(tooth(AD, s + 0.015, 0.0288, -0.378, -0.33 - 0.0012 * Math.abs(i - 4.5), 0)); }
  const gum = (y, A = archP) => S.tube(A.map((p) => h(p[0] * 0.97, y, p[1] - 0.008)), [[0.013 * u, 0.02 * u]], { up: [0, 1, 0] });
  const teethU = S.union(0.0007, ...TU), teethD = S.union(0.0007, ...TD), tongue = S.union(0.004, S.tube([h(0, -0.36, 0.1), h(0, -0.338, 0.2), h(0, -0.35, 0.3)], [[0.075 * u, 0.034 * u], [0.082 * u, 0.028 * u], [0.055 * u, 0.017 * u]]), gum(-0.376, archD));

  // ————————————————————————————————— 遮罩
  const mouthIn = (X, Y, Z) => Math.hypot(X / cav[0], (Y - CV[1]) / cav[1], (Z - CV[2]) / cav[2]) < 1.1 || (Math.abs(X) < W * 1.004 && Math.abs(Y - seamY(X) - (LZ - Z) * TILT) < 0.014 && Z > 0.1 && Z < lipZ0(X) - 0.024);
  const mouthM = (x, y, z) => { const q = HL(x, y, z); return mouthIn(...q) && headSolid.d([x, y, z]) < -(Math.abs(q[0]) > W * 0.75 ? 0.0095 : 0.013) * u ? 1 : 0; }; // 只认真正陷在皮里的，不然颏唇沟会被当成口腔涂黑
  /** 桃心：两瓣在眉上，当中一个美人尖，下面收到颏。与 cast/wk_d.js 里的 GLSL 同一个式子 */
  const heart = (x, y) => { const a = Math.abs(x), lobe = Math.hypot((a - 0.165) / 0.178, (y - 0.035) / 0.18) - 1, low = Math.hypot(a / 0.262, (y + 0.17) / 0.248) - 1; return S.smin(lobe, low, 0.35); };
  const headM1 = (x, y, z) => { const [X, Y, Z] = HL(x, y, z); if (mouthM(x, y, z)) return 0; const f = heart(X, Y), g = sstep(0.0, 0.14, Z); return Math.max(1 - g, 0.28 * sstep(-0.24, -0.12, f) + 0.72 * sstep(-0.04, 0.5, f)) * (1 - 0.45 * sstep(0.4, 0.55, Math.abs(X))) * (Z > 0.1 ? sstep(0.178, 0.225, Math.hypot(Math.abs(X) - EY[0], Y - EY[1])) : 1); }; // 眼眶边上不许长毛：眼皮要在那里活动
  const headM2 = mouthM;

  // ————————————————————————————————— 蒙皮。颈部切口与身体用同一条解析函数，绝不裂缝
  const bump = (X, Y, Z, c, r) => { const d = Math.hypot((X - c[0]) / r[0], (Y - c[1]) / r[1], (Z - c[2]) / r[2]); return d >= 1 ? 0 : (1 - d * d) ** 2; };
  /** 脸：嘴角骨带着嘴角与苹果肌；下颌在嘴缝处一刀切开，嘴角外逐渐变软；上下唇正中各有自己的骨头，撅、抿、撇、龇牙全靠它们 */
  const face = (x, y, z) => {
    const [X, Y, Z] = HL(x, y, z), ax = Math.abs(X), s = x > 0 ? 'L' : 'R', o = {}; if (Z < 0.02) return o;
    const dy = Y - seamY(Math.min(ax, W * 1.15)) - (LZ - Z) * TILT, out = sstep(W * 0.93, W + 0.1, ax), deep = sstep(0.06, 0.12, lipZ0(Math.min(ax, W)) - Z), wd = 0.0014 + 0.1 * out + 0.06 * deep * (1 - out);
    let j = 1 - sstep(-wd, wd, dy + wd * 0.2); j *= sstep(0.04, 0.2, Z) * (1 - sstep(W * 1.5, W * 2.5, ax)) * sstep(-0.52, -0.44, Y); j *= 1 - 0.74 * sstep(W * 0.62, W * 1.04, ax) * (1 - sstep(0.02, 0.13, -dy));
    const de = Math.hypot(ax - EY[0], Y - EY[1]), ez = sstep(0.115, 0.205, de) /* 眼眶边上少拽，眼皮才跟得住 */, mm = 0.8 * bump(ax, Y, Z, [0.168, -0.262, 0.32], [0.14, 0.15, 0.2]) * (0.1 + 0.9 * ez) + 0.36 * bump(ax, Y, Z, [0.215, -0.15, 0.27], [0.12, 0.085, 0.16]) * ez;
    const lu = 0.9 * Math.exp(-((ax / 0.085) ** 2)) * (dy > 0 ? Math.exp(-((dy / 0.05) ** 2)) : 0) * sstep(0.12, 0.28, Z), ld = 0.9 * Math.exp(-((ax / 0.085) ** 2)) * (dy <= 0 ? Math.exp(-((dy / 0.045) ** 2)) : 0) * sstep(0.12, 0.28, Z), pf = 0.75 * bump(ax, Y, Z, [0.235, -0.245, 0.17], [0.11, 0.12, 0.17]) * ez;
    const b = 0.45 * bump(ax, Y, Z, [0.16, 0.12, 0.3], [0.2, 0.1, 0.18]) * sstep(0.05, 0.1, Y - 0.1 * (ax - 0.15)), m = Math.min(0.85, mm); let f = Math.max(0, 1 - m - b);
    o['mouth' + s] = m; o['brow' + s] = b; o.lidDL = lu * f; o.lidDR = ld * f; f -= (lu + ld) * f; o['lidU' + s] = pf * f; f -= pf * f; o.jaw = j * f; for (const k in o) if (o[k] < 0.003) delete o[k]; return o;
  };
  const neckW = (x, y, z) => { const b = sstep(1.172, 1.27, y + Math.max(0, z) * 0.35), a = sstep(1.105, 1.165, y); return { head: b, neck: (1 - b) * a, chest: (1 - b) * (1 - a) }; };
  const headSkin = (x, y, z) => { const w = neckW(x, y, z), o = face(x, y, z); let s = 0; for (const b in o) s += o[b]; const r = { neck: w.neck, chest: w.chest, head: w.head * (1 - s) }; for (const b in o) r[b] = o[b] * w.head; const e = Object.entries(r).sort((a, b) => b[1] - a[1]).slice(0, 4); return Object.fromEntries(e); };

  // ————————————————————————————————— 组装
  const neckHead = S.union(0.02, head, neck), cutY = J.neck[1] + 0.012, headBox = S.plane([0, -1, 0], -cutY), whole = S.union(0.03, neckHead, R.torso).inter(headBox);
  const parts = {}, faceBox = (x, y, z) => { const [X, Y, Z] = HL(x, y, z); return Z > 0.12 && Math.abs(X) < 0.37 && Y > -0.46 && Y < 0.18 ? 1 : 0; };
  parts.head = { sdf: whole, voxel: 0.0012, tris: 24000, dense: [{ at: faceBox, tris: 14500 }, { at: (x, y, z) => { const [X, Y, Z] = HL(x, y, z); return Z > 0.2 && Math.abs(X) < 0.24 && Math.abs(Y - seamY(X)) < 0.05 ? 1 : 0; }, tris: 5000 }], m1: headM1, m2: headM2, skin: headSkin };
  parts.ear = { sdf: ear.mirrorX(), voxel: 0.0011, tris: 1800, m1: (x, y, z, n) => { const X = Math.abs(x) / u; return n[2] > 0.1 ? 0.0 : 0.55 * (1 - sstep(0.46, 0.52, X)); }, m2: (x, y, z) => 0.25 + 0.4 * (1 - sstep(0.03, 0.1, Math.hypot(Math.abs(x) / u - 0.45, (y - HC[1]) / u - 0.06))), skin: 'head' };
  parts.tuft = { mesh: seal(Bt), skin: 'head' };
  parts.p_tuft = { sdf: S.union(0.05 * u, ...TF.slice(0, 11).map((f) => core(f, 0, 1.05)), S.ellipsoid(r3(0.34, 0.36, 0.35), h(0, 0.05, -0.04))).inter(S.plane([0, -1, 0], -(HC[1] + 0.2 * u))), voxel: 0.004, tris: 2200, m1: (x, y, z) => sstep(0.24, 0.36, (y - HC[1]) / u - 0.35 * (z / u) + 0.06) * 0.7, m2: 0, skin: 'head' };
  parts.kmao = { mesh: seal(Bk), skin: 'head' }; // 只在戴冠时出来，见 cast/wk_d.js
  parts.lockM = { mesh: seal(Bm), skin: (x, y, z) => { const w = neckW(x, y, z), k = Math.max(w.head, 0.75); return { head: k, neck: 1 - k }; } };
  for (const k of 'LR') parts['brow' + k] = { mesh: seal(Bb[k]), skin: 'head' };
  const eye = S.union(0.003, S.sphere(er), S.ellipsoid([er * 0.62, er * 0.62, er * 0.47], [0, 0, er * 0.548]));
  const eyeUv = (c) => (x, y, z) => { const a = (x - c[0]) / er, b = (y - c[1]) / er, f = z > c[2] ? 1 : 2 / Math.hypot(a, b, 1e-3); return [a * f, b * f]; };
  // 眼皮：静止网格只为定下拓扑、行列号与蒙皮（贴眼眶的一圈跟着皮走，睑缘只跟头）；形状每帧由 cast/wk_d.js 重摆
  for (const s of 'LR') {
    const m = s === 'L' ? 1 : -1, C = J['eye' + s]; parts['eye' + s] = { sdf: eye.at(C), voxel: 0.0015, tris: 1100, skin: 'eye' + s, uv: eyeUv(C) };
    for (const up of [true, false]) { const n = up ? Lid.RU : Lid.RD, cn = Lid.NU + 1, pos = new Float32Array(cn * n * 3), uv = new Float32Array(cn * n * 2), aoK = new Float32Array(cn * n), m1 = new Float32Array(cn * n), nrm = new Float32Array(cn * n * 3), idx = [], key = new Map(), row = up ? Lid.ROWU : Lid.ROWD;
      Lid.sheet(up, rim, Lid.LID0(), (i, j, x, y, z) => { const v = j * cn + i; pos.set([C[0] + x * er * m, C[1] + y * er, C[2] + z * er], v * 3); uv.set([i, j], v * 2); aoK[v] = row.ao[j]; m1[v] = row.ink[j]; nrm.set(v3.norm([x * m, y, z]), v * 3); key.set(pos[v * 3] + ',' + pos[v * 3 + 1] + ',' + pos[v * 3 + 2], [i, j]); });
      for (let j = 0; j < n - 1; j++) for (let i = 0; i < Lid.NU; i++) { const a = j * cn + i, b = a + 1, c = a + cn, d = c + 1; (up === m > 0) ? idx.push(a, b, c, b, d, c) : idx.push(a, c, b, b, c, d); }
      const sk = (x, y, z) => { const [i, j] = key.get(x + ',' + y + ',' + z), a = Lid.colA(i), r = (up ? rim.u : rim.d)[i], d = Lid.dir(a, (up ? Lid.RIMU : Lid.RIMD)(a)), k = up ? sstep(8, 15, j) : sstep(3, 10, j), o = headSkin(C[0] + d[0] * r * er * m, C[1] + d[1] * r * er, C[2] + d[2] * r * er), q = {}; for (const b in o) q[b] = o[b] * k; q.head = (q.head || 0) + 1 - k; return q; };
      parts[`lid${up ? 'U' : 'D'}${s}`] = { mesh: { pos, uv, aoK, m1, nrm, idx: Uint32Array.from(idx) }, skin: sk, m2: 0 }; }
  }
  parts.teethU = { sdf: teethU, voxel: 0.0007, tris: 1700, skin: 'head', ao: false }; parts.teethD = { sdf: teethD, voxel: 0.0008, tris: 700, skin: 'jaw', ao: false }; parts.tongue = { sdf: tongue, voxel: 0.0014, tris: 600, skin: 'jaw', ao: false };
  parts.p_head = { sdf: whole, voxel: 0.0042, tris: 4800, m1: headM1, m2: headM2, skin: headSkin };
  const occH = S.union(0, neckHead, ear.mirrorX(), R.torso);
  for (const k of ['head', 'ear', 'eyeL', 'eyeR', 'p_head', 'p_tuft']) parts[k].ao = { rays: k[1] === '_' ? 8 : 16, occluder: occH }; parts.head.ao.occluder = occH.sub(S.sphere(er * 1.4, J.eyeL).mirrorX(), 0.01 * u); // 算脸皮的遮蔽时把眼窝那一球挖空：眼皮底下的皮会烘成纯黑，内眼角露出一丁点就是个黑疙瘩（眼眶的暗由眼皮自己画）
  const only = process.env.ONLY?.split(','); if (only) for (const k in parts) if (!only.some((o) => k.startsWith(o))) delete parts[k];
  const rimN = (Y, r) => cols.flatMap((a, i) => { const d = Lid.dir(a, Y(a)); return headBare.normal(v3.add(J.eyeL, d, r[i] * er), 0.006 * u).map((v) => +v.toFixed(3)); });
  const n4 = (a) => Array.from(a, (v) => +v.toFixed(4)); return { H, joints: J, meta: { eyeR: er, heads: HEADS, HD, HC, ear: ec.map((v) => +v.toFixed(5)), cheek: h(0.2, -0.2, 0.3), lip: lipTab.map((v) => +v.toFixed(4)), rimU: n4(rim.u), rimD: n4(rim.d), rimNU: rimN(Lid.RIMU, rim.u), rimND: rimN(Lid.RIMD, rim.d), browZ: GZ }, parts };
};
