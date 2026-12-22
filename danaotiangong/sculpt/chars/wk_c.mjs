// 悟空的脸·丙「画出来的英雄」：先定三个大形（桃心脸、两团火焰颊毛、一双上挑的大金眼），每条轮廓都当一笔来勾。只雕头，身体沿用 wukong.bin。
// 部件名与 wukong.mjs 一致：head(含颈) ear eyeL/R lid** teethU/D tongue browL/R lockM(颊毛细丝) tuft(头顶那撮毛，戴冠时收起) p_head(壳层毛的低面底)
// 遮罩：m1 = 毛区(1 长毛 → 0 裸皮)；m2：毛区里 = 浅色毛（火苗越到梢越亮），裸皮上只用 ≥.9 = 口腔内壁（红、桃、奶白三档在 cast/wk_c.js 里逐像素画）。眼睑 m1 = 眼线。
// 颈部切口（headBox、neckHead、neckW）与身体共用，别动，否则脖子会裂。
import { rough, H, HD, HC, HEADS } from './wukong_base.mjs';
import * as S from '../lib/sdf.mjs';
import { tubeMesh, meshOf, merge, sheet } from '../lib/mesh.mjs';
const { v3, sstep, clamp } = S;

/** 桃心边界（头单位）：<0 在脸上，>0 在毛里。cast/wk_c.js 的着色器里有一份同样的式子，改这里要一起改 */
export const heart = (x, y) => {
  const a = Math.abs(x), t = Math.min(a / 0.18, 1), top = 0.105 + 0.115 * (1 - (1 - t) ** 1.7) - 3.4 * Math.max(0, a - 0.18) ** 2;
  const s = clamp((-0.03 - y) / 0.4), w = 0.338 * (1 - 0.8 * s ** 1.75) - 1.1 * Math.max(0, y + 0.03) ** 2, p = a - w, q = y - top, h = Math.max(0.09 - Math.abs(p - q), 0) / 0.09; return Math.max(Math.max(p, q) + h * h * 0.0225, -0.43 - y);
};

export default ({ fast } = {}) => {
  const R = rough(), J = R.J, u = HD, h = (x, y, z) => [HC[0] + x * u, HC[1] + y * u, HC[2] + z * u], r3 = (a, b, c) => [a * u, b * u, c * u], HL = (x, y, z) => [x / u, (y - HC[1]) / u, (z - HC[2]) / u];
  const er = 0.174 * u, EY = [0.168, -0.05, 0.178]; // 眼球是现行版的 1.36 倍；眼心压低，好给冠箍下面留出眉毛的戏
  for (const [s, m] of [['L', 1], ['R', -1]]) { J['eye' + s] = h(m * EY[0], EY[1], EY[2]); J['lidU' + s] = [...J['eye' + s]]; J['lidD' + s] = [...J['eye' + s]]; J['brow' + s] = h(m * 0.15, 0.115, 0.35); J['mouth' + s] = h(m * 0.155, -0.262, 0.35); }
  J.jaw = h(0, -0.19, 0.03);

  // ————————————————————————————————— 眼形：正面投影里的上下睑曲线（x 向外眼角为正，单位=眼球半径）。上睑近乎一条斜挑的直线，下睑一弯浅弧
  const YAW = 9, curve = (pts) => { const q = S.spline(pts, 90); return (x) => { if (x <= q[0][0]) return q[0][1]; for (let i = 1; i < q.length; i++) if (x <= q[i][0]) { const a = q[i - 1], b = q[i]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] + 1e-9); } return q[q.length - 1][1]; }; };
  const X0 = -0.74, X1 = 0.8, Yu = curve([[X0, -0.26], [-0.61, 0.06], [-0.37, 0.29], [-0.05, 0.4], [0.32, 0.47], [0.6, 0.42], [X1, 0.24]]), Yd = curve([[X0, -0.29], [-0.56, -0.43], [-0.22, -0.53], [0.15, -0.5], [0.5, -0.29], [X1, 0.2]]);
  const lidI = er + 0.0008, lidO = er + 0.0032;
  const RY = S.rotMat([0, YAW, 0]), rotY = (p) => [RY[0] * p[0] + RY[1] * p[1] + RY[2] * p[2], RY[3] * p[0] + RY[4] * p[1] + RY[5] * p[2], RY[6] * p[0] + RY[7] * p[1] + RY[8] * p[2]], eP = (xn, yn, r) => v3.add(rotY(v3.mul([xn, yn, Math.sqrt(Math.max(0.02, 1 - xn * xn - yn * yn))], r)), J.eyeL);
  /** 眼睑：参数化的一片球壳，边缘沿睑线，缘口往里卷出厚度。比体素雕的干净，合眼时也不破 */
  const lidSheet = (up) => sheet((a, b) => {
    const xn = -0.955 + 1.91 * a, rho = Math.sqrt(1 - xn * xn), e = Math.asin(clamp((up ? Yu(xn) : Yd(xn)) / rho, -0.97, 0.97)), k = b * 11, t = k < 3 ? 0 : (k - 3) / 8, sg = up ? 1 : -1, th = up ? lidO - er : (lidO - er) * 0.58;
    const rr = er + th * [0.12, 0.62, 0.93, 1][Math.min(3, Math.floor(k + 1e-6))], ph = e + sg * ([0.012, 0, 0.008, 0.03][Math.min(3, Math.floor(k + 1e-6))] + t * (up ? 2.1 : 1.75)); return v3.add(rotY([xn * rr, Math.sin(ph) * rho * rr, Math.cos(ph) * rho * rr]), J.eyeL);
  }, { nu: 34, nv: 11, flip: !up });
  /** 眼裂开口：上缘多让出一条眼皮，形成双眼皮的折线 */
  const win = (gu, gd, zr, k0 = 0) => S.custom((x, y, z) => { const r = Math.hypot(x, y, z) + 1e-9, xn = x / r, yn = y / r, k = Math.max(0, 1 - ((xn - 0.03) / 0.8) ** 2); return Math.max((yn - Yu(xn) - 0.02 - gu * k) * r, (Yd(xn) - 0.012 - gd * k - yn) * r, (Math.abs(xn - 0.03) - 0.79) * r, 0.1 * er - z, r - zr, k0 ? k0 - r : -1); }, [[-zr, -zr, 0], [zr, zr, zr]]).rot(0, YAW, 0).at(J.eyeL).mirrorX();

  // ————————————————————————————————— 头：颅顶照旧（要戴冠），眉弓以下是一整块往下巴收的桃心
  let head = S.union(0.11 * u, S.ellipsoid(r3(0.4, 0.43, 0.42), h(0, 0.05, -0.04)), S.ellipsoid(r3(0.285, 0.24, 0.235), h(0, -0.11, 0.1)));
  head = head.add(S.ellipsoid(r3(0.115, 0.075, 0.125), h(0.215, -0.115, 0.155), [0, 0, 18]).mirrorX(), 0.1 * u); // 颧
  head = head.add(S.tube([h(0.265, -0.17, 0.0), h(0.185, -0.31, 0.115), h(0, -0.385, 0.235)], [0.062 * u, 0.056 * u, 0.058 * u]).mirrorX(0.05 * u), 0.09 * u); // 下颌线收成小下巴
  // 吻：一整块饱满柔软的上唇；下唇薄；下巴小而结实
  head = head.add(S.union(0.06 * u, S.ellipsoid(r3(0.188, 0.13, 0.157), h(0, -0.252, 0.262)), S.ellipsoid(r3(0.068, 0.05, 0.062), h(0, -0.39, 0.268))), 0.07 * u);
  // 眉弓：高、斜飞；眼窝顺着它往里收
  head = head.sub(S.ellipsoid(r3(0.15, 0.1, 0.09), h(0.17, -0.02, 0.462), [0, 24, 10]).mirrorX(), 0.06 * u);
  head = head.add(S.tube([h(0, 0.06, 0.328), h(0.08, 0.075, 0.34), h(0.18, 0.115, 0.315), h(0.29, 0.14, 0.205)], [0.026 * u, 0.034 * u, 0.034 * u, 0.02 * u]).mirrorX(0.03 * u), 0.07 * u);
  head = head.add(S.sphere(lidO + 0.0006, J.eyeL).mirrorX(), 0.03 * u);
  // 鼻：几乎没有鼻梁，一枚短扁微翘的鼻头，鼻孔朝前
  const nose = S.union(0.028 * u, S.tube([h(0, 0.05, 0.32), h(0, -0.04, 0.326), h(0, -0.11, 0.366)], [0.04 * u, 0.034 * u, 0.034 * u]), S.ellipsoid(r3(0.05, 0.033, 0.034), h(0, -0.128, 0.392)), S.ellipsoid(r3(0.029, 0.025, 0.03), h(0.044, -0.139, 0.372)).mirrorX(0.01 * u));
  head = head.add(nose, 0.04 * u);
  head = head.sub(S.ellipsoid(r3(0.0165, 0.0105, 0.03), h(0.028, -0.1575, 0.412), [-28, 16, 28]).mirrorX(), 0.006 * u);
  // 嘴：没有嘴唇的轮廓，只有一道又长又薄的弧，两端上翘收进小涡
  const W = 0.164, seamY = (x) => { const a = Math.min(1.2, Math.abs(x) / W); return -0.29 + 0.036 * a ** 2.4 - 0.004 * Math.exp(-((x / 0.03) ** 2)); };
  const TILT = 0.17, LZ = 0.42; // 每往里 1，缝往上 0.17
  const lipT = fast ? 0.0062 : 0.0034, thick = (x) => lipT * Math.sqrt(Math.max(0, 1 - Math.abs(x / W) ** 3)), cav = [0.142, 0.078, 0.142], CV = [0, -0.283, 0.238];
  head = head.stroke([h(0, -0.18, 0.45), h(0, -0.225, 0.45), h(0, -0.268, 0.44)], 0.02 * u, -0.0032 * u, { taper: 0.4 }); // 人中
  const lipTab = []; for (let i = 0; i <= 20; i++) { const x = (i * W) / 20, p = head.hit(h(x, seamY(x) + 0.012, 0.8), [0, 0, -1]); lipTab.push(p ? (p[2] - HC[2]) / u : 0.35); } const lipZ0 = (X) => lipTab[clamp(Math.round((Math.abs(X) / W) * 20), 0, 20)];
  // 缝口细、往里渐宽：外面看只是一道墨线，里头上下唇彻底断开，张嘴才不会拉出一层膜
  const slit = S.custom((x, y, z) => { const [X, Y, Z] = HL(x, y, z), a = Math.abs(X), dp = clamp(lipZ0(X) - 0.014 - Z, 0, 0.09), t = thick(X) + 0.13 * dp * (1 - sstep(W * 0.8, W, a)); return Math.max((Math.abs(Y - seamY(X) - (LZ - Z) * TILT) - t) * 0.95, a - W, 0.2 - Z) * u; }, [h(-W, -0.42, 0.18), h(W, -0.16, 0.56)]);
  head = head.sub(slit, 0.008 * u).sub(S.ellipsoid(r3(...cav), h(...CV)), 0);
  head = head.push2(h(0.192, -0.236, 0.29), r3(0.026, 0.034, 0.05), -0.0032 * u); // 嘴角的小涡
  head = head.push(h(0, -0.347, 0.36), r3(0.08, 0.02, 0.06), -0.007 * u); // 颏唇沟
  head = head.push2(h(0.2, -0.135, 0.33), r3(0.11, 0.06, 0.1), 0.014 * u).push2(h(0.235, -0.24, 0.17), r3(0.09, 0.1, 0.12), -0.004 * u); // 苹果肌鼓、颊下微陷：少年的瘦
  head = head.sub(win(0.2, -0.02, er + 0.05 * u, lidO + 0.0015), 0.012).sub(win(0.085, 0.012, er + 0.06 * u), 0.0014); // 先把开口外的皮肉缓缓削到眼皮高度，再开口，眼周才不像面具
  const face0 = head; // 不带颊毛的脸，给眉毛贴面、给量尺寸用

  // ————————————————————————————————— 颊毛：两团火。大中小三级火舌，同一股风往后往上走，根厚梢尖
  const flame = (p, w, t, up) => ({ p: p.map((q) => h(...q)), r: [[w * 0.8 * u, t * u], [w * u, t * 0.95 * u], [w * 0.8 * u, t * 0.72 * u], [w * 0.42 * u, t * 0.42 * u], [w * 0.03 * u, t * 0.06 * u]], up });
  const side = [0.45, 0.12, 0.88], FL = [
    flame([[0.27, -0.13, -0.01], [0.41, -0.195, -0.01], [0.57, -0.175, -0.07], [0.71, -0.085, -0.13], [0.82, 0.06, -0.2]], 0.075, 0.056, side), // 主火舌
    flame([[0.31, -0.01, -0.01], [0.42, -0.04, -0.03], [0.53, 0.015, -0.1], [0.605, 0.13, -0.18], [0.64, 0.29, -0.26]], 0.068, 0.052, side),
    flame([[0.2, -0.27, 0.035], [0.3, -0.35, 0.04], [0.45, -0.37, -0.02], [0.585, -0.31, -0.08], [0.695, -0.19, -0.14]], 0.068, 0.052, side),
    flame([[0.12, -0.365, 0.06], [0.16, -0.445, 0.08], [0.27, -0.485, 0.03], [0.385, -0.465, -0.02], [0.49, -0.385, -0.08]], 0.05, 0.042, side),
    flame([[0.29, -0.07, -0.08], [0.42, -0.12, -0.13], [0.56, -0.09, -0.2], [0.67, 0.02, -0.27], [0.735, 0.17, -0.35]], 0.075, 0.05, side), // 后排
    flame([[0.24, -0.2, -0.05], [0.38, -0.275, -0.1], [0.53, -0.27, -0.16], [0.665, -0.18, -0.22], [0.76, -0.04, -0.29]], 0.075, 0.05, side)];
  const tubeOf = (f) => S.tube(f.p, f.r, { up: f.up, seg: 30 }), cheek = S.union(0.012 * u, ...FL.map(tubeOf)).mirrorX();
  head = head.add(cheek, 0.045 * u);
  const neck = S.capsule([0, J.neck[1] - 0.04, -0.012], [0, J.head[1], 0.004], 0.05, 0.046);

  // ————————————————————————————————— 耳：小而尖，外撇，从火焰根上探出来
  const ec = h(0.378, 0.035, -0.045), earSh = [[0, -0.09], [0.06, -0.075], [0.115, -0.01], [0.138, 0.075], [0.128, 0.14], [0.065, 0.13], [-0.01, 0.095], [-0.045, 0.02], [-0.035, -0.06]].map(([a, b]) => [a * u, b * u]);
  let earS = S.extrude(earSh, 0.042 * u, { smooth: true, round: 0.015 * u, curve: -0.4 * u });
  earS = earS.sub(S.extrude(earSh.map(([a, b]) => [a * 0.72 + 0.006 * u, b * 0.72 + 0.004 * u]), 0.05 * u, { smooth: true, round: 0.01 * u }).at(0, 0, 0.04 * u), 0.018 * u).add(S.ellipsoid(r3(0.018, 0.034, 0.02), [-0.03 * u, -0.035 * u, 0.02 * u]), 0.016 * u);
  const ear = earS.at(0.045 * u, 0, 0).rot(0, 34, 0).rot(0, 0, -10).at(ec);

  // ————————————————————————————————— 毛丝：顺着火舌表面走的细长毛片，根宽梢尖。uv.x 整数部分 = 每丝随机数，uv.y 沿长度
  const rnd = S.rng(11), jit = (k) => (rnd() - 0.5) * 2 * k;
  const strand = (pts, nor, w, n = 6) => { const q = S.spline(pts, n), pos = [], nrm = [], uv = [], idx = [], id = Math.floor(rnd() * 24); for (let i = 0; i <= n; i++) { const t = i / n, T = v3.norm(v3.sub(q[Math.min(n, i + 1)], q[Math.max(0, i - 1)])), sd = v3.norm(v3.cross(T, nor)), ww = w * Math.min(1, 0.55 + t * 2) * (1 - t) ** 0.7; for (const j of [-1, 1]) { pos.push(...v3.add(q[i], sd, j * ww)); nrm.push(...v3.norm(v3.add(nor, sd, j * 0.5))); uv.push(id + 0.5 + j * 0.4, t); } if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } return { pos: Float32Array.from(pos), nrm: Float32Array.from(nrm), uv: Float32Array.from(uv), idx: Uint32Array.from(idx) }; };
  /** 在一条火舌上撒 n 根毛丝：贴着椭圆截面，越往梢越散开一点 */
  const comb = (f, n, w, { m = 1, lift = 0.004, spread = 0.02, front = 0 } = {}) => { const out = [], K = 40, fr = S.frames(f.p, K, { up: f.up }), rr = S.spline(f.r, K); for (let k = 0; k < n; k++) { const a = front ? jit(front) + Math.PI / 2 : rnd() * Math.PI * 2, t0 = 0.02 + 0.55 * rnd() ** 1.2, t1 = Math.min(1, t0 + 0.4 + 0.3 * rnd()), ov = 0.035 * u * rnd(), li = lift * (0.4 + 0.8 * rnd()), dx = jit(spread), dy = jit(spread), pts = [], c = Math.cos(a), s = Math.sin(a) * (front ? 1 : 1); let nn = null; for (let i = 0; i < 5; i++) { const v = i / 4, x = Math.round((t0 + (t1 - t0) * v) * K), g = 1.0 - (i === 0 ? 0.12 : 0); let p = v3.add(v3.add(fr.P[x], fr.U[x], c * rr[x][0] * g + (li * c * Math.min(1, v * 3) + dx * v * v) * u), fr.V[x], s * rr[x][1] * g + (li * s * Math.min(1, v * 3) + dy * v * v) * u); if (i === 4) p = v3.add(p, fr.T[x], ov); pts.push([p[0] * m, p[1], p[2]]); if (i === 2) { const q = v3.norm(v3.add(v3.mul(fr.U[x], c / rr[x][0]), fr.V[x], s / rr[x][1])); nn = [q[0] * m, q[1], q[2]]; } } out.push(strand(pts, nn, w * (0.7 + 0.6 * rnd()))); } return out; };
  const ML = []; for (const m of [1, -1]) FL.forEach((f, i) => ML.push(...comb(f, i < 4 ? 46 : 30, 0.0018, { m, lift: 0.03, spread: 0.035 })));

  // ————————————————————————————————— 头顶那撮不服帖的毛：一大两中几小，一把往后上方窜的火
  const upT = [0.2, 0.3, 0.93], TT = [
    flame([[0.0, 0.39, 0.1], [0.02, 0.54, 0.13], [0.055, 0.69, 0.08], [0.06, 0.83, -0.04], [0.0, 0.95, -0.22]], 0.135, 0.095, upT), // 当中一大舌
    flame([[-0.06, 0.39, 0.08], [-0.1, 0.52, 0.11], [-0.15, 0.63, 0.06], [-0.2, 0.73, -0.03], [-0.3, 0.8, -0.12]], 0.09, 0.07, upT),
    flame([[0.07, 0.39, 0.06], [0.13, 0.5, 0.08], [0.18, 0.61, 0.02], [0.21, 0.7, -0.09], [0.2, 0.785, -0.24]], 0.09, 0.07, upT),
    flame([[0.0, 0.4, 0.0], [-0.01, 0.54, -0.03], [-0.03, 0.66, -0.12], [-0.04, 0.75, -0.25], [0.03, 0.81, -0.42]], 0.125, 0.09, upT),
    flame([[0.07, 0.38, 0.15], [0.115, 0.47, 0.225], [0.175, 0.525, 0.245], [0.24, 0.545, 0.21], [0.3, 0.525, 0.14]], 0.042, 0.034, upT), // 前面一小绺偏要往旁边翘
    flame([[0.0, 0.39, -0.1], [-0.01, 0.5, -0.16], [0.0, 0.58, -0.27], [0.02, 0.61, -0.4], [0.06, 0.6, -0.55]], 0.13, 0.08, upT)];
  const upSdf = S.union(0.03 * u, S.ellipsoid(r3(0.18, 0.1, 0.23), h(0, 0.395, 0.0)), ...TT.map((f) => S.tube(f.p, f.r, { up: f.up, seg: 26 }))), core = meshOf(upSdf, { voxel: fast ? 0.003 : 0.0022, tris: 4000, crease: 180 });
  { const n = core.pos.length / 3; core.uv = new Float32Array(n * 2); core.m1 = new Float32Array(n).fill(1); for (let i = 0; i < n; i++) { const [X, Y, Z] = HL(core.pos[i * 3], core.pos[i * 3 + 1], core.pos[i * 3 + 2]); core.uv[i * 2] = (Math.atan2(X, Z + 0.1) / Math.PI) * 4 + 4; core.uv[i * 2 + 1] = clamp((Math.hypot(X, Y - 0.38, Z * 0.8) - 0.12) / 0.5); } }
  const TL = [core]; TT.forEach((f, i) => TL.push(...comb(f, i < 4 ? 54 : 26, 0.0019, { lift: 0.035, spread: 0.05 })));
  // 根部一圈长毛从头皮上拢过去，把毛束和颅顶接成一片
  for (let k = 0; k < 90; k++) { const a = (k / 90) * Math.PI * 2 + jit(0.05), R0 = 0.215 + 0.05 * rnd(), sk = (rx, rz, li) => { const q = Math.max(0, 1 - (rx / 0.4) ** 2 - ((rz + 0.04) / 0.42) ** 2); return [rx, 0.05 + 0.43 * Math.sqrt(q) + li, rz]; }, c = Math.cos(a), sn = Math.sin(a), R1 = 0.125 + 0.03 * rnd(), top = 0.13 + 0.1 * rnd(); TL.push(strand([h(...sk(c * R0, -0.02 + sn * R0 * 1.15, 0.004)), h(...sk(c * (R0 + R1) * 0.5, -0.02 + sn * (R0 + R1) * 0.55, 0.045)), h(c * R1, 0.45 + top * 0.6, -0.03 + sn * R1), h(c * R1 * 0.9, 0.46 + top * 1.5, -0.075 + sn * R1 * 0.95)], v3.norm([c, 0.5, sn]), 0.0024, 5)); }

  // ————————————————————————————————— 眉：两笔带笔锋的火苗。起笔方顿、行笔饱满、收笔出锋上挑，上沿另有一缕小火舌
  const onF = (x, y, li) => { const p = face0.hit(h(x, y, 0.8), [0, 0, -1]); return h(x, y, (p ? (p[2] - HC[2]) / u : 0.2) + li); };
  const stroke = (pts, r) => { const P = pts.map(([x, y, li = 0.002]) => onF(x, y, li)), n = face0.normal(face0.snap(P[Math.floor(P.length / 2)])); return tubeMesh(P, r.map(([a, b]) => [a * u, b * u]), { up: n, seg: 18, rad: 8 }); };
  const BL = [stroke([[0.046, 0.106], [0.095, 0.127], [0.165, 0.147], [0.25, 0.17], [0.34, 0.222, 0.012]], [[0.01, 0.007], [0.025, 0.012], [0.027, 0.013], [0.017, 0.01], [0.001, 0.001]]), stroke([[0.085, 0.134], [0.125, 0.16], [0.18, 0.182, 0.004], [0.24, 0.214, 0.01]], [[0.01, 0.007], [0.016, 0.011], [0.012, 0.008], [0.001, 0.001]]), stroke([[0.05, 0.112], [0.064, 0.138], [0.092, 0.166, 0.004]], [[0.006, 0.005], [0.011, 0.008], [0.001, 0.001]])];
  const mirror = (m) => { const o = { ...m, pos: m.pos.slice(), nrm: m.nrm.slice(), idx: m.idx.slice() }; for (let i = 0; i < o.pos.length; i += 3) { o.pos[i] *= -1; o.nrm[i] *= -1; } for (let i = 0; i < o.idx.length; i += 3) { const a = o.idx[i]; o.idx[i] = o.idx[i + 1]; o.idx[i + 1] = a; } return o; };
  { const main = [[0.036, 0.104], [0.095, 0.127], [0.165, 0.147], [0.25, 0.17], [0.335, 0.216]]; for (let k = 0; k < 26; k++) { const t = 0.1 + rnd() * 0.62, q = S.spline(main, 40), at = (v) => q[Math.min(40, Math.round(v * 40))], [x0, y0] = at(t), [x1, y1] = at(Math.min(1, t + 0.3)), o = jit(0.022) * (1 - t * 0.6), n = face0.normal(face0.snap(onF(x0, y0, 0))); BL.push(strand([onF(x0, y0 + o, 0.006), onF((x0 + x1) / 2, (y0 + y1) / 2 + o * 1.3 + 0.004, 0.013), onF(x1, y1 + o * 0.8 + 0.012, 0.01)], n, 0.0013, 5)); } }
  for (let k = 0; k < 9; k++) { const t = k / 8, x = 0.052 + 0.14 * t, y = 0.112 + 0.052 * t + jit(0.006), n = [0, 0.1, 1], l = 0.05 + 0.02 * rnd(), a = 1.05 - 0.55 * t + jit(0.1); BL.push(strand([onF(x, y - 0.012, 0.004), onF(x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.5, 0.013), onF(x + Math.cos(a - 0.35) * l, y + Math.sin(a - 0.35) * l, 0.01)], n, 0.0019, 5)); }
  const browL = merge(...BL);

  // ————————————————————————————————— 齿与舌：上排整齐，他左边露一颗小虎牙
  const D = 180 / Math.PI, archP = [[-0.12, 0.2], [-0.102, 0.283], [-0.057, 0.328], [0, 0.342], [0.057, 0.328], [0.102, 0.283], [0.12, 0.2]], archD = archP.map((p) => [p[0] * 0.9, p[1] - 0.034]), archAt = (t, A) => { const q = S.spline(A, 60), i = clamp(Math.round(t * 60), 0, 60); return q[Math.min(i, q.length - 1)]; };
  const tooth = (t, y, w, hh, up, pt = 0) => { const A = up ? archP : archD, p = archAt(t, A), q = archAt(t + 0.02, A), a = Math.atan2(-(q[1] - p[1]), q[0] - p[0]) * D; return S.ellipsoid(r3(w, hh, 0.013), [0, 0, 0]).inter(S.plane([0, up ? -1 : 1, 0], hh * (pt ? 0.97 : 0.6) * u), 0.003 * u).rot(0, a, 0).at(h(p[0], y, p[1])); };
  const TU = [], TD = []; for (let i = 0; i < 12; i++) { const t = 0.045 + (i * 0.91) / 11, c = Math.abs(i - 5.5), can = i === 8; if (i > 0 && i < 11) TU.push(tooth(t, can ? -0.287 : -0.281 + 0.0014 * c * c, can ? 0.0185 : 0.0178 + c * 0.0016, can ? 0.036 : 0.034 - c * 0.0012, true, can)); if (i > 0 && i < 11) TD.push(tooth(t, -0.355, 0.0145, 0.02, false)); }
  const gum = (y, A = archP) => S.tube(A.map((p) => h(p[0] * 0.97, y, p[1] - 0.008)), [[0.013 * u, 0.02 * u]], { up: [0, 1, 0] });
  const teethU = S.union(0.0016, ...TU), teethD = S.union(0.0006, ...TD), tongue = S.union(0.004, S.tube([h(0, -0.36, 0.1), h(0, -0.338, 0.2), h(0, -0.348, 0.3)], [[0.075 * u, 0.034 * u], [0.082 * u, 0.028 * u], [0.055 * u, 0.017 * u]]), gum(-0.362, archD));

  // ————————————————————————————————— 遮罩
  const mouthIn = (X, Y, Z) => Math.hypot(X / cav[0], (Y - CV[1]) / cav[1], (Z - CV[2]) / cav[2]) < 1.1 || (Math.abs(X) < W * 1.01 && Math.abs(Y - seamY(X) - (LZ - Z) * TILT) < 0.014 && Z > 0.1 && Z < lipZ0(X) - 0.024);
  const headM1 = (x, y, z) => { const [X, Y, Z] = HL(x, y, z); if (mouthIn(X, Y, Z)) return 0; const f = heart(X, Y), g = sstep(-0.08, 0.2, Z), a = sstep(-0.02, 0.05, f) * (0.14 + 0.86 * sstep(0.0, 0.19, f)); return Math.max((1 - g) * (1 - 0.35 * sstep(0.02, 0.25, Y)), a * (1 - 0.35 * sstep(0.06, 0.25, Y))) * (1 - 0.35 * sstep(0.5, 0.75, Math.hypot(X, Y + 0.1))); }; // 脸边的绒短，往外渐长；颅顶短，冠才不穿毛；火舌梢上收短，尖才利落
  const headM2 = (x, y, z) => { const [X, Y, Z] = HL(x, y, z); if (mouthIn(X, Y, Z)) return 1; const f = heart(X, Y), tip = sstep(0.5, 0.8, Math.hypot(X, (Y + 0.12) * 0.9)); return clamp(Math.max(0.6 * (1 - sstep(0.0, 0.14, f)) * sstep(0.02, 0.18, Z), 0.8 * tip)); };

  // ————————————————————————————————— 蒙皮
  const bump = (X, Y, Z, c, r) => { const d = Math.hypot((X - c[0]) / r[0], (Y - c[1]) / r[1], (Z - c[2]) / r[2]); return d >= 1 ? 0 : (1 - d * d) ** 2; };
  /** 脸：嘴角骨除了嘴角还带着整片上唇与苹果肌，笑起来嘴、颊、下眼睑一起走；下颌在嘴缝处一刀切开，嘴角外逐渐变软 */
  const face = (x, y, z) => {
    const [X, Y, Z] = HL(x, y, z), ax = Math.abs(X), s = x > 0 ? 'L' : 'R', o = {}; if (Z < 0.02) return o;
    const dy = Y - seamY(Math.min(ax, W * 1.15)) - (LZ - Z) * TILT, out = sstep(W * 0.93, W + 0.1, ax), deep = sstep(0.06, 0.12, lipZ0(Math.min(ax, W)) - Z), wd = 0.0014 + 0.1 * out + 0.06 * deep * (1 - out);
    let j = 1 - sstep(-wd, wd, dy + wd * 0.2); j *= sstep(0.04, 0.2, Z) * (1 - sstep(W * 1.5, W * 2.5, ax)) * sstep(-0.52, -0.44, Y); j *= 1 - 0.74 * sstep(W * 0.35, W * 1.04, ax) * (1 - sstep(0.02, 0.13, -dy));
    const de = Math.hypot(ax - EY[0], Y - EY[1]), mm = 0.76 * bump(ax, Y, Z, [0.165, -0.262, 0.32], [0.15, 0.16, 0.2]) * (0.2 + 0.8 * sstep(0.12, 0.215, de)) /* 眼眶边上别拽，否则下睑外缘豁开 */ + 0.34 * bump(ax, Y, Z, [0.215, -0.135, 0.27], [0.12, 0.075, 0.16]) * sstep(0.12, 0.215, de), mid = 0.28 * (1 - sstep(0.03, 0.15, ax)) * bump(ax, Y, Z, [0, -0.28, 0.36], [0.3, 0.13, 0.2]) * (1 - 0.6 * j);
    const b = 0.9 * bump(ax, Y, Z, [0.16, 0.11, 0.3], [0.19, 0.085, 0.18]) * sstep(0.04, 0.075, Y - 0.1 * (ax - 0.15)), m = Math.min(0.8, mm), f = Math.max(0, 1 - m - b - mid);
    o['mouth' + s] = m; if (mid > 0.003) { const k = sstep(-0.05, 0.05, X); o.mouthL = (o.mouthL || 0) + mid * k; o.mouthR = (o.mouthR || 0) + mid * (1 - k); } o['brow' + s] = b; o.jaw = j * f; for (const k in o) if (o[k] < 0.003) delete o[k]; return o;
  };
  const neckW = (x, y, z) => { const b = sstep(1.172, 1.27, y + Math.max(0, z) * 0.35), a = sstep(1.105, 1.165, y); return { head: b, neck: (1 - b) * a, chest: (1 - b) * (1 - a) }; };
  const headSkin = (x, y, z) => { const w = neckW(x, y, z), o = face(x, y, z); let s = 0; for (const b in o) s += o[b]; const r = { neck: w.neck, chest: w.chest, head: w.head * (1 - s) }; for (const b in o) r[b] = o[b] * w.head; const e = Object.entries(r).sort((a, b) => b[1] - a[1]).slice(0, 4); return Object.fromEntries(e); };

  // ————————————————————————————————— 组装
  const neckHead = S.union(0.02, head, neck), cutY = J.neck[1] + 0.012, headBox = S.plane([0, -1, 0], -cutY), full = S.union(0.03, neckHead, R.torso).inter(headBox), parts = {};
  const eyeBox = (x, y, z) => { const [X, Y, Z] = HL(x, y, z); return Z > 0.12 && Math.abs(X) < 0.34 && Y > -0.45 && Y < 0.16 ? 1 : 0; };
  parts.head = { sdf: full, voxel: 0.0012, tris: 15000, dense: [{ at: eyeBox, tris: 10500 }], m1: headM1, m2: headM2, skin: headSkin };
  parts.ear = { sdf: ear.mirrorX(), voxel: 0.0011, tris: 1600, m1: (x, y, z, n) => { const X = Math.abs(x) / u; return n[2] > 0.1 ? 0.0 : 0.55 * (1 - sstep(0.46, 0.52, X)); }, m2: (x, y, z) => 0.2 + 0.4 * sstep(0.4, 0.5, Math.abs(x) / u), skin: 'head' };
  parts.tuft = { mesh: merge(...TL), // m1 = 1 的是毛束的芯（长壳层毛），0 是毛丝
    skin: 'head' };
  parts.lockM = { mesh: merge(...ML), m1: 1, skin: (x, y, z) => { const w = neckW(x, y, z); return { head: Math.max(w.head, 0.75), neck: Math.min(0.25, w.neck) }; } };
  for (const k of 'LR') parts['brow' + k] = { mesh: k === 'L' ? browL : mirror(browL), skin: () => ({ ['brow' + k]: 0.9, head: 0.1 }), ao: false };
  const eye = S.union(0.003, S.sphere(er), S.ellipsoid([er * 0.62, er * 0.62, er * 0.47], [0, 0, er * 0.548]));
  const eyeUv = (c, m) => (x, y, z) => { const a = (x - c[0]) / er - m * 0.12, b = (y - c[1]) / er + 0.03, f = z > c[2] ? 1 : 2 / Math.hypot(a, b, 1e-3); return [a * f, b * f]; };
  // 眼睑连着眼线：一道由细到粗、过了外眼角再出锋上挑的墨
  const paint = (m, k) => { m.m1 = new Float32Array(m.pos.length / 3).fill(k); return m; };
  const lashU = tubeMesh([...[X0 + 0.02, -0.6, -0.36, -0.05, 0.32, 0.56].map((x) => eP(x, Yu(x) + 0.018, lidO + 0.0002)), eP(0.7, Yu(0.7) + 0.02, lidO + 0.0003), v3.add(eP(0.79, 0.3, lidO), [er * 0.015, er * 0.0, 0]), v3.add(eP(0.8, 0.3, lidO), [er * 0.1, er * 0.09, -er * 0.09])], [[0.0007, 0.0005], [0.0013, 0.0007], [0.002, 0.0008], [0.0026, 0.0009], [0.0031, 0.001], [0.0034, 0.0011], [0.003, 0.0011], [0.0018, 0.0009], [0.0002, 0.0002]], { up: [0.1, 0, 1], seg: 34, rad: 8 });
  const LM = { U: merge(paint(lidSheet(true), 0), paint(lashU, 1)), D: paint(lidSheet(false), 0) };
  for (const s of 'LR') {
    parts['eye' + s] = { sdf: eye.at(J['eye' + s]), voxel: 0.0016, tris: 900, skin: 'eye' + s, uv: eyeUv(J['eye' + s], s === 'L' ? 1 : -1) };
    for (const k of 'UD') parts[`lid${k}${s}`] = { mesh: s === 'L' ? LM[k] : mirror(LM[k]), m2: k === 'U' ? 0.8 : 0.2, skin: `lid${k}${s}`, ao: false };
  }
  parts.teethU = { sdf: teethU, voxel: 0.0007, tris: 1500, skin: 'head' }; parts.teethD = { sdf: teethD, voxel: 0.0008, tris: 600, skin: 'jaw' }; parts.tongue = { sdf: tongue, voxel: 0.0014, tris: 500, skin: 'jaw' };
  parts.p_head = { sdf: full.round(-0.0002), voxel: 0.0034, tris: 7000, m1: headM1, m2: headM2, skin: headSkin }; // 毛区低面底：与真身同一个场，只是粗
  const occH = S.union(0, neckHead, ear.mirrorX(), R.torso); for (const k of ['head', 'lockM', 'ear', 'tuft', 'eyeL', 'eyeR', 'p_head']) parts[k].ao = { rays: k[1] === '_' ? 8 : 16, occluder: occH };
  for (const k of ['teethU', 'teethD']) parts[k].ao = false; parts.tongue.ao = false;
  const only = process.env.ONLY?.split(','); if (only) for (const k in parts) if (!only.some((o) => k.startsWith(o))) delete parts[k];
  return { H, joints: J, meta: { eyeR: er, heads: HEADS, HD, HC, ear: ec.map((v) => +v.toFixed(5)), cheek: h(0.2, -0.2, 0.3) }, parts };
};
