// 悟空的脸·甲：从 wukong.mjs 抄来另起一版，只雕头。原文件说明：孙悟空的真身：脸、毛、手、脚、尾、眼。骨架与粗胎在 wukong_base.mjs（披挂同事也用它），这里只改五官关节。
// 部件：head(含颈) trunk(躯干臂腿) hand foot tail ear tuft(头顶一撮毛) brow(眉毛束) nail 眼与眼睑 齿舌 pelt*(毛区低面数，给壳层毛)
// 遮罩：m1 = 毛区(1 长毛 → 0 裸皮)；m2：毛区里 = 浅色毛，裸皮上 = 朱砂红的浓淡，≥.9 = 口腔内壁。眼睑 m1 = 睑缘墨线。
import { rough, H, HD, HC, HEADS } from './wukong_base.mjs';
import * as S from '../lib/sdf.mjs';
import { B, faceSkin, tubeMesh, merge } from '../lib/mesh.mjs';
const { v3, sstep, clamp } = S;

export default ({ fast } = {}) => {
  const R = rough(), J = R.J, u = HD, h = (x, y, z) => [HC[0] + x * u, HC[1] + y * u, HC[2] + z * u], r3 = (a, b, c) => [a * u, b * u, c * u];
  const er = 0.128 * u, EY = [0.178, -0.004, 0.254]; // 眼球半径与眼心
  for (const [s, m] of [['L', 1], ['R', -1]]) { J['eye' + s] = h(m * EY[0], EY[1], EY[2]); J['lidU' + s] = [...J['eye' + s]]; J['lidD' + s] = [...J['eye' + s]]; J['brow' + s] = h(m * 0.165, 0.165, 0.38); J['mouth' + s] = h(m * 0.155, -0.22, 0.375); }
  J.jaw = h(0, -0.17, 0.02);

  // ————————————————————————————————— 眼形：正面投影里的上下睑曲线（x 向外眼角为正，单位=眼球半径）
  const curve = (pts) => { const q = S.spline(pts, 80); return (x) => { if (x <= q[0][0]) return q[0][1]; for (let i = 1; i < q.length; i++) if (x <= q[i][0]) { const a = q[i - 1], b = q[i]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] + 1e-9); } return q[q.length - 1][1]; }; };
  const Yu = curve([[-0.82, -0.22], [-0.6, 0.16], [-0.2, 0.41], [0.25, 0.47], [0.68, 0.41], [0.93, 0.29]]), Yd = curve([[-0.82, -0.24], [-0.54, -0.38], [-0.05, -0.45], [0.38, -0.33], [0.7, -0.03], [0.93, 0.27]]);
  const D = 180 / Math.PI, lidI = er + 0.0009, lidO = er + 0.0036;
  const lid = (up) => S.custom((x, y, z) => { // 以眼心为原点的一片球壳，边缘沿睑线
    const r = Math.hypot(x, y, z) + 1e-9, xn = x / r, rho = Math.max(0.05, Math.sqrt(Math.max(0, 1 - xn * xn))), ph = Math.atan2(y, z), rr = up ? lidO : lidO + 0.0005, sh = Math.abs(r - (rr + lidI) / 2) - (rr - lidI) / 2;
    const e = Math.asin(clamp((up ? Yu(xn) : Yd(xn)) / rho, -0.98, 0.98)); let a = up ? e - ph : ph - e, b = up ? (ph < -1.6 ? ph + 6.283 : ph) - 2.7 : -(ph > 1.6 ? ph - 6.283 : ph) - 2.3; a *= rho * r; b *= rho * r;
    return -S.smin(-S.smin(sh, sh, 0), -Math.max(a, b), 0.0016);
  }, [[-lidO - 0.002, -lidO - 0.002, -lidO - 0.002], [lidO + 0.002, lidO + 0.002, lidO + 0.002]]);
  const win = S.custom((x, y, z) => { const r = Math.hypot(x, y, z) + 1e-9, xn = x / r, yn = y / r, k = Math.max(0, 1 - xn * xn); return Math.max((yn - Yu(xn) - 0.035 - 0.125 * k) * r, (Yd(xn) - 0.022 - 0.03 * k - yn) * r, 0.1 * er - z, r - er * 1.34); }, [[-er * 1.36, -er * 1.36, -er * 0.1], [er * 1.36, er * 1.36, er * 1.36]]); // 只开到眼球外一点点，不许切到鼻梁

  // ————————————————————————————————— 头：颅、面、颧、颌
  let head = S.union(0.12 * u,
    S.ellipsoid(r3(0.4, 0.43, 0.42), h(0, 0.05, -0.04)),
    S.ellipsoid(r3(0.27, 0.23, 0.23), h(0, -0.13, 0.13)),
    S.ellipsoid(r3(0.13, 0.1, 0.13), h(0.2, -0.105, 0.17)).mirrorX());
  head = head.add(S.tube([h(0.27, -0.17, -0.02), h(0.19, -0.31, 0.1), h(0, -0.37, 0.235)], [0.075 * u, 0.066 * u, 0.066 * u]).mirrorX(0.05 * u), 0.09 * u); // 下颌线收成尖下巴
  // 嘴吻：微凸，上唇两片，下巴小而翘
  head = head.add(S.union(0.05 * u, S.ellipsoid(r3(0.155, 0.08, 0.125), h(0, -0.19, 0.272)), S.ellipsoid(r3(0.072, 0.045, 0.075), h(0.06, -0.196, 0.32)).mirrorX(0.03 * u), S.ellipsoid(r3(0.078, 0.06, 0.082), h(0, -0.332, 0.272))), 0.07 * u);
  // 眼窝先掏深，再垫上眼皮的底子；眉弓高、斜飞向外上方压住眼窝；眉心不沉，平时才不凶
  head = head.sub(S.ellipsoid(r3(0.17, 0.105, 0.1), h(0.17, -0.005, 0.44), [0, 22, 8]).mirrorX(), 0.07 * u);
  head = head.add(S.tube([h(0, 0.145, 0.34), h(0.085, 0.152, 0.35), h(0.19, 0.168, 0.33), h(0.31, 0.165, 0.2)], [0.032 * u, 0.036 * u, 0.036 * u, 0.02 * u]).mirrorX(0.03 * u), 0.07 * u);
  const orb = S.sphere(lidO + 0.0006, J.eyeL).mirrorX(); head = head.add(orb, 0.03 * u);
  // 鼻：短鼻梁、小翘鼻头。鼻梁够高，两眼之间才不是一个坑
  const nose = S.union(0.03 * u, S.tube([h(0, 0.11, 0.36), h(0, 0.035, 0.362), h(0, -0.02, 0.378), h(0, -0.075, 0.415)], [0.034 * u, 0.026 * u, 0.027 * u, 0.036 * u]), S.sphere(0.04 * u, h(0, -0.088, 0.435)), S.ellipsoid(r3(0.034, 0.028, 0.036), h(0.047, -0.102, 0.393)).mirrorX(0.01 * u));
  head = head.add(nose, 0.045 * u);
  head = head.sub(S.ellipsoid(r3(0.016, 0.0105, 0.034), h(0.029, -0.124, 0.443), [-34, 14, 24]).mirrorX(), 0.007 * u);
  // 嘴：宽、嘴角上翘；唇峰、唇珠
  const W = 0.172, seamY = (x) => { const a = Math.abs(x) / W; return -0.248 + 0.036 * a ** 2.4 - 0.006 * Math.exp(-((x / 0.028) ** 2)) + 0.005 * Math.exp(-(((Math.abs(x) - 0.06) / 0.035) ** 2)); };
  const lipZ = (x, y) => { const p = head.hit(h(x, y, 0.8), [0, 0, -1]); return p ? (p[2] - HC[2]) / u : 0.35; };
  const xs = [-0.17, -0.14, -0.09, -0.04, 0, 0.04, 0.09, 0.14, 0.17];
  const lipU = S.tube(xs.map((x) => h(x, seamY(x) + 0.016, lipZ(x, seamY(x) + 0.016) - 0.012)), xs.map((x) => (0.02 - 0.012 * (Math.abs(x) / W) ** 2) * u)), lipD = S.tube(xs.map((x) => h(x * 0.93, seamY(x) - 0.022, lipZ(x * 0.93, seamY(x) - 0.022) - 0.012)), xs.map((x) => (0.024 - 0.017 * (Math.abs(x) / W) ** 2) * u));
  head = head.add(S.union(0.004 * u, lipU, lipD), 0.02 * u);
  const lipT = fast ? 0.0058 : 0.0034, cres = [], N = 28, thick = (x) => lipT * Math.sqrt(Math.max(0, 1 - Math.abs(x / W) ** 3)); for (let i = 0; i <= N; i++) { const x = -W + (2 * W * i) / N; cres.push([x * u, (seamY(x) + thick(x)) * u]); } for (let i = N - 1; i > 0; i--) { const x = -W + (2 * W * i) / N; cres.push([x * u, (seamY(x) - thick(x)) * u]); }
  head = head.sub(S.extrude(cres, 0.34 * u).at(0, HC[1], HC[2] + 0.35 * u), 0.007 * u).sub(S.ellipsoid(r3(0.135, 0.07, 0.13), h(0, -0.25, 0.23)), 0);
  head = head.stroke([h(0, -0.142, 0.45), h(0, -0.176, 0.45), h(0, -0.21, 0.44)], 0.018 * u, -0.0035 * u, { taper: 0.4 }); // 人中
  head = head.stroke2([h(0.078, -0.1, 0.4), h(0.135, -0.14, 0.37), h(0.182, -0.2, 0.31)], 0.026 * u, -0.005 * u, { taper: 0.5 }); // 笑纹
  head = head.stroke2([h(0.187, -0.18, 0.32), h(0.202, -0.21, 0.29), h(0.19, -0.245, 0.28)], 0.02 * u, -0.006 * u, { taper: 0.5 }); // 嘴角窝
  head = head.push(h(0, -0.29, 0.36), r3(0.08, 0.022, 0.06), -0.008 * u); // 颏唇沟
  head = head.stroke2([h(0.07, -0.085, 0.42), h(0.086, -0.108, 0.4), h(0.07, -0.13, 0.4)], 0.012 * u, -0.006 * u, { taper: 0.4 }); // 鼻翼沟
  head = head.stroke2([h(0.09, -0.085, 0.37), h(0.17, -0.105, 0.37), h(0.26, -0.075, 0.32)], 0.018 * u, -0.0016 * u, { taper: 0.4 }).push2(h(0.18, -0.125, 0.36), r3(0.14, 0.075, 0.1), 0.02 * u); // 卧蚕与苹果肌
  const winO = S.custom((x, y, z) => { const r = Math.hypot(x, y, z) + 1e-9, xn = x / r, yn = y / r, k = Math.max(0, 1 - xn * xn); return Math.max((yn - Yu(xn) - 0.035 - 0.125 * k) * r, (Yd(xn) + 0.1 - yn) * r, 0.1 * er - z, r - er * (1.24 + 0.45 * sstep(-0.62, -0.05, xn) * (1 - sstep(0.3, 0.85, xn))), lidO + 0.0012 - r); }, [[-er * 1.72, -er * 1.72, -er * 0.1], [er * 1.72, er * 1.72, er * 1.72]]);
  head = head.sub(winO.at(J.eyeL).mirrorX(), 0.013).sub(win.at(J.eyeL).mirrorX(), 0.0016); // 先把窗口外的皮肉缓缓削到眼皮高度，再开口，眼周才不像面具
  // 颊毛：两团火，从颧下向后上方飞
  const tuft = (pts, w, t, up = [0.55, 0.1, 0.83]) => S.tube(pts, [[w * 0.8, t], [w, t * 0.9], [w * 0.62, t * 0.6], [w * 0.05, t * 0.1]], { up, seg: 24 });
  const cheek = S.union(0.018 * u,
    tuft([h(0.27, -0.02, 0.04), h(0.36, 0.0, -0.02), h(0.43, 0.07, -0.09), h(0.46, 0.2, -0.17)], 0.075 * u, 0.045 * u),
    tuft([h(0.27, -0.09, 0.05), h(0.39, -0.1, -0.01), h(0.49, -0.03, -0.08), h(0.545, 0.12, -0.16)], 0.095 * u, 0.055 * u),
    tuft([h(0.25, -0.17, 0.06), h(0.37, -0.2, 0.0), h(0.49, -0.15, -0.07), h(0.585, -0.02, -0.15)], 0.1 * u, 0.055 * u),
    tuft([h(0.21, -0.25, 0.07), h(0.33, -0.3, 0.01), h(0.45, -0.27, -0.06), h(0.555, -0.16, -0.13)], 0.095 * u, 0.055 * u),
    tuft([h(0.16, -0.32, 0.1), h(0.25, -0.385, 0.03), h(0.36, -0.38, -0.04), h(0.46, -0.3, -0.1)], 0.08 * u, 0.05 * u),
    tuft([h(0.1, -0.36, 0.14), h(0.15, -0.44, 0.07), h(0.23, -0.465, 0.0), h(0.31, -0.42, -0.06)], 0.06 * u, 0.045 * u)).mirrorX();
  head = head.add(cheek, 0.04 * u);
  const neck = S.capsule([0, J.neck[1] - 0.04, -0.012], [0, J.head[1], 0.004], 0.05, 0.046);

  // ————————————————————————————————— 手：第二张脸。手内坐标 hp(a 沿手向指尖, z 向拇指侧, n 向掌心)，单位 kk
  const E0 = J.foreL, W0 = J.handL, dir = v3.norm(v3.sub(W0, E0)), pn = v3.norm([dir[1], -dir[0], 0]), kk = 0.06 * H, hp = (a, z, n = 0) => v3.add(v3.add(v3.add(W0, dir, a * kk), pn, n * kk), [0, 0, z * kk]);
  const toHand = (x, y, z) => { const d = v3.sub([Math.abs(x), y, z], W0); return [v3.dot(d, dir) / kk, d[2] / kk, v3.dot(d, pn) / kk]; };
  // [指根, 中节, 指尖, 半径]：食 中 无名 小；中节约在 47%
  const FG = [[hp(0.95, 0.36), hp(1.36, 0.4, 0.02), hp(1.86, 0.44, 0.17), 0.0084], [hp(0.98, 0.115), hp(1.44, 0.125, 0.02), hp(2.0, 0.135, 0.19), 0.0087], [hp(0.94, -0.13), hp(1.37, -0.155, 0.02), hp(1.88, -0.19, 0.19), 0.0083], [hp(0.84, -0.355, -0.01), hp(1.17, -0.42, 0.01), hp(1.56, -0.5, 0.14), 0.0073]];
  const TH = [hp(0.2, 0.4, 0.1), hp(0.68, 0.76, 0.2), hp(1.1, 1.0, 0.24), 0.0098];
  for (const [s, m] of [['L', 1], ['R', -1]]) { const q = (p) => [p[0] * m, p[1], p[2]]; J['index' + s + '1'] = q(FG[0][0]); J['index' + s + '2'] = q(FG[0][1]); J['fing' + s + '1'] = q(FG[1][0]); J['fing' + s + '2'] = q(FG[1][1]); J['thumb' + s + '1'] = q(TH[0]); J['thumb' + s + '2'] = q(TH[1]); }
  const finger = ([a, b, d, r]) => { const c = v3.add(v3.mix(b, d, 0.52), pn, -0.045 * kk), a0 = v3.add(a, dir, -0.12 * kk); // 指节略粗、指腹鼓、末节收圆
    return S.union(0.0035, S.capsule(a0, b, r * 1.12, r * 0.98), S.capsule(b, c, r * 0.98, r * 0.9), S.capsule(c, d, r * 0.94, r * 0.9), S.sphere(r * 1.06, v3.add(b, pn, -r * 0.1)), S.sphere(r * 0.98, v3.add(c, pn, -r * 0.05)), S.sphere(r * 0.98, v3.add(v3.mix(c, d, 0.78), pn, r * 0.14)), S.sphere(r * 0.9, v3.add(v3.mix(a, b, 0.5), pn, r * 0.3)), S.sphere(r * 0.84, v3.add(v3.mix(b, c, 0.5), pn, r * 0.28))); };
  const thumb = S.union(0.005, S.capsule(TH[0], TH[1], TH[3] * 1.25, TH[3] * 1.02), S.capsule(TH[1], TH[2], TH[3] * 1.0, TH[3] * 0.9), S.sphere(TH[3] * 1.08, TH[1]), S.sphere(TH[3] * 0.98, v3.add(v3.mix(TH[1], TH[2], 0.62), pn, 0.002)));
  let palm = S.union(0.013, S.tube([hp(-0.3, 0), hp(0.05, 0.03), hp(0.4, 0.02), hp(0.86, 0.01)], [[0.0225, 0.0195], [0.024, 0.0175], [0.034, 0.014], [0.0375, 0.0115]], { up: pn }), S.ellipsoid([0.012, 0.02, 0.013], hp(0.42, 0.34, 0.12)), S.ellipsoid([0.011, 0.022, 0.011], hp(0.42, -0.3, 0.11)));
  palm = palm.sub(S.ellipsoid([0.012, 0.02, 0.018], hp(0.56, 0.02, 0.34)), 0.014); // 掌心微凹
  for (const [a, , , r] of FG) palm = palm.add(S.sphere(r * 0.95, v3.add(a, pn, 0.002)), 0.009).add(S.sphere(r * 0.86, v3.add(v3.add(a, pn, -r * 0.42), dir, -0.004)), 0.006); // 指根肉垫与拳峰
  let handS = S.union(0.0012, ...FG.map(finger)).add(S.union(0.009, palm, thumb), 0.0065);
  const line = (pts, w, d) => { handS = handS.stroke(pts.map(([a, z]) => handS.snap(hp(a, z, 0.4))), w, d, { taper: 0.4 }); };
  line([[0.72, 0.42], [0.56, 0.18], [0.3, 0.1], [0.06, 0.12]], 0.0022, -0.0013); line([[0.7, 0.44], [0.62, 0.1], [0.44, -0.18], [0.3, -0.38]], 0.002, -0.0011); line([[0.82, 0.16], [0.7, -0.08], [0.66, -0.42]], 0.002, -0.0012); // 生命线、智慧线、感情线
  for (const f of FG) { for (const [p, q, d] of [[f[1], f[2], 0.0011], [v3.mix(f[1], f[2], 0.5), f[2], 0.0009], [v3.mix(f[0], f[1], 0.18), f[1], 0.0009]]) { const c = v3.add(p, pn, f[3] * 1.4), e = f[3] * 0.85; handS = handS.stroke([[c[0], c[1], c[2] - e], c, [c[0], c[1], c[2] + e]], 0.0014, -d, { taper: 0.3 }); } }
  const wCut = -0.42, handBox = S.plane(v3.mul(dir, -1), -(v3.dot(dir, W0) + wCut * kk)).inter(S.box([0.6, 1, 0.4], 0, [0.65, 0.6, 0]));
  const armHand = S.union(0.012, R.arm, handS);
  // 指甲
  const nail = (c, d, r) => { const t = v3.norm(v3.sub(d, c)), side = [0, 0, 1], up = v3.norm(v3.cross(side, t)); const o = v3.dot(up, pn) > 0 ? v3.mul(up, -1) : up; const x = v3.norm(v3.cross(t, o)); return S.ellipsoid([r * 0.68, r * 0.26, r * 0.8], [0, 0, 0]).rot([...x, ...o, ...t]).at(v3.add(v3.add(d, t, r * 0.12), o, r * 0.74)); };
  const nails = [...FG.map((f) => nail(v3.add(v3.mix(f[1], f[2], 0.52), pn, -0.045 * kk), f[2], f[3])), nail(TH[1], TH[2], TH[3] * 1.05)];

  // ————————————————————————————————— 脚：脚掌长、大脚趾分开像拇指，抓得住树枝和棍子
  const F0 = J.footL, fk = 1.5, ft = (x, y, z) => [F0[0] + x * fk, y * fk, F0[2] + z * fk];
  const footB = S.union(0.018, S.ellipsoid([0.0255, 0.025, 0.031], ft(0, 0.0165, -0.014)), S.tube([ft(0, 0.034, 0), ft(0.002, 0.022, 0.035), ft(0.006, 0.0135, 0.073)], [[0.0245, 0.0255], [0.03, 0.021], [0.0365, 0.0145]], { up: [0, 1, 0] }));
  const TO = [[-0.004, 0.076, -0.009, 0.11, 0.0078], [0.01, 0.077, 0.012, 0.113, 0.0078], [0.0215, 0.073, 0.03, 0.105, 0.0073], [0.03, 0.065, 0.043, 0.091, 0.0066], [-0.016, 0.034, -0.038, 0.074, 0.0098]].map(([x0, z0, x1, z1, r]) => { const a = ft(x0, 0.0125, z0), c = ft(x1, r * 0.95, z1); return { a, b: v3.add(v3.mix(a, c, 0.5), [0, 0.0065, 0]), c, r: r * fk }; });
  const foot = S.union(0.009, footB, ...TO.map(({ a, b, c, r }) => S.union(0.004, S.capsule(a, b, r * 1.05, r), S.capsule(b, c, r, r * 0.86), S.sphere(r * 1.05, b)))).inter(S.plane([0, -1, 0], -0.002), 0.005);
  const toeNails = TO.map(({ b, c, r }) => { const t = v3.norm([c[0] - b[0], (c[1] - b[1]) * 0.5, c[2] - b[2]]), x = v3.norm(v3.cross([0, 1, 0], t)), o = v3.norm(v3.cross(t, x)); return S.ellipsoid([r * 0.62, r * 0.28, r * 0.75], [0, 0, 0]).rot([...x, ...o, ...t]).at(v3.add(v3.add(c, t, r * 0.2), o, r * 0.6)); });
  const fCut = 0.1, footBox = S.plane([0, 1, 0], fCut);

  // ————————————————————————————————— 尾：根粗梢蓬
  const T = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => J['tail' + i]), tEnd = v3.add(T[7], v3.sub(T[7], T[6]), 0.9);
  const tail = S.tube([[0, T[0][1] - 0.012, -0.03], ...T, tEnd], [0.034, 0.026, 0.021, 0.0195, 0.019, 0.0195, 0.021, 0.024, 0.0235, 0.007], { seg: 90 });
  const tDir = v3.norm(v3.sub(T[1], T[0])), tCut = v3.dot(tDir, v3.add(T[0], tDir, 0.03)), tailBox = S.plane(v3.mul(tDir, -1), -tCut).inter(S.tube([...T, tEnd], [0.074, 0.056, 0.05, 0.05, 0.05, 0.05, 0.05, 0.05, 0.05], { seg: 60 })); // 只圈尾巴自己，别把后背也切走

  // ————————————————————————————————— 耳：外撇、上缘略尖的猴耳，后缀骨可转（wukong.js 里接）
  const ec = h(0.375, 0.045, -0.05), earSh = [[0, -0.105], [0.07, -0.085], [0.125, -0.01], [0.15, 0.08], [0.135, 0.15], [0.06, 0.125], [-0.02, 0.1], [-0.05, 0.02], [-0.04, -0.07]].map(([a, b]) => [a * u, b * u]);
  let earS = S.extrude(earSh, 0.045 * u, { smooth: true, round: 0.016 * u, curve: -0.4 * u });
  earS = earS.sub(S.extrude(earSh.map(([a, b]) => [a * 0.72 + 0.006 * u, b * 0.72 + 0.004 * u]), 0.05 * u, { smooth: true, round: 0.01 * u }).at(0, 0, 0.042 * u), 0.018 * u).add(S.ellipsoid(r3(0.018, 0.034, 0.02), [-0.03 * u, -0.035 * u, 0.02 * u]), 0.016 * u);
  const ear = earS.at(0.045 * u, 0, 0).rot(0, 32, 0).rot(0, 0, -14).at(ec);
  // ————————————————————————————————— 头顶那撮毛：一簇火，向后上方窜，戴冠时整件收起
  const rnd = S.rng(7), jit = (k) => (rnd() - 0.5) * 2 * k;
  const top = [[[0.0, 0.42, 0.12], [0.03, 0.57, 0.15], [0.05, 0.73, 0.05], [-0.01, 0.86, -0.14], 0.1], [[0.07, 0.42, 0.08], [0.14, 0.54, 0.06], [0.19, 0.65, -0.07], [0.17, 0.72, -0.25], 0.085], [[-0.07, 0.42, 0.08], [-0.11, 0.56, 0.08], [-0.15, 0.68, -0.03], [-0.21, 0.76, -0.2], 0.085], [[0.0, 0.42, -0.04], [0.03, 0.56, -0.1], [0.05, 0.64, -0.24], [0.0, 0.65, -0.42], 0.1], [[-0.1, 0.4, -0.06], [-0.15, 0.5, -0.12], [-0.19, 0.54, -0.25], [-0.2, 0.5, -0.4], 0.08], [[0.1, 0.4, -0.06], [0.17, 0.49, -0.13], [0.2, 0.52, -0.26], [0.17, 0.46, -0.41], 0.08]];
  // 毛束：一束 K 根压成 V 形的细毛，根部散、梢部拢，梢尖各走各的。out 是这束毛的外法线
  const hair = (pts, w, out) => { const n = 7, rid = Math.floor(rnd() * 24), fr = { ...S.frames(pts, n, { up: out }), sg: -1 }, pos = [], nrm = [], uv = [], m2 = [], idx = [], bend = jit(0.5); for (let i = 0; i <= n; i++) { const t = i / n, ww = w * Math.min(1, 0.45 + t * 1.6) * (1 - 0.92 * t ** 2.4); for (const j of [-1, 0, 1]) { const N = v3.norm(v3.add(v3.mul(fr.V[i], fr.sg), fr.U[i], j * 0.55 + bend)); pos.push(...v3.add(v3.add(fr.P[i], fr.U[i], j * ww), fr.V[i], fr.sg * (j ? 0 : ww * 0.5))); nrm.push(...N); uv.push(rid + 0.02 + (j * 0.5 + 0.5) * 0.96, t); m2.push(0); } if (i < n) for (let j = 0; j < 2; j++) { const q = i * 3 + j; idx.push(q, q + 1, q + 3, q + 1, q + 4, q + 3); } } return { pos: Float32Array.from(pos), nrm: Float32Array.from(nrm), uv: Float32Array.from(uv), m2: Float32Array.from(m2), idx: Uint32Array.from(idx) }; };
  const lockM = (pts, w, out, K = 5, wk = 0.42) => { const L = [], o = v3.norm(out), c = pts.map((q) => h(...q)), T0 = v3.norm(v3.sub(c[3], c[0])), side = v3.norm(v3.cross(T0, o)); for (let k = 0; k < K; k++) { const s = (k + 0.5) / K - 0.5 + jit(0.09), dv = jit(0.32), len = 1 - 0.34 * Math.abs(s) * 2 * rnd() - 0.16 * rnd(), tipU = jit(0.4), tipV = jit(0.4); L.push(hair(c.map((p, i) => { const q = v3.add(c[0], v3.sub(p, c[0]), i === 3 ? len : 1 - (1 - len) * 0.5 * (i / 3)), spr = [1.9, 2.0, 1.45, 0.5][i], tv = (i / 3) ** 2; return v3.add(v3.add(q, side, (s * spr + tipU * tv) * w * u), o, (dv * spr * 0.7 + tipV * tv - 0.12 * Math.abs(s) * spr) * w * u); }), w * u * (wk + 0.14 * rnd()), v3.norm(v3.add(o, side, s * 1.5)))); } return merge(...L); };
  const TL = []; for (const q of top) for (let i = 0; i < 4; i++) { const j = [jit(0.05), jit(0.02), jit(0.05)], k = 1 - 0.1 * i + jit(0.1), b = q[0]; TL.push(lockM(q.slice(0, 4).map((p, n) => [b[0] + (p[0] - b[0]) * k + j[0] * (0.7 + n * 0.5), b[1] - 0.012 + (p[1] - b[1]) * k + j[1] * n * 0.5, b[2] + (p[2] - b[2]) * k + j[2] * (0.7 + n * 0.5)]), q[4] * (0.55 + 0.15 * rnd()), [q[0][0] * 3 + j[0] * 8, 0.25, 0.9 - i * 0.55], 6)); }
  // 顶发：从发际一排排往后梳，贴着头皮，梢翘起来
  for (let row = 0; row < 4; row++) { const n = [14, 15, 14, 11][row]; for (let i = 0; i < n; i++) { const a = (((i + 0.5 + jit(0.25)) / n - 0.5) * 2) * [1.0, 1.15, 1.3, 1.35][row], e0 = [0.62, 0.92, 1.25, 1.62][row] - 0.16 * a * a, P0 = (e, li) => { const d = [Math.sin(a) * Math.cos(e * 0.55) * (0.35 + 0.65 * Math.cos(e * 0.7)), Math.sin(e), Math.cos(e) * Math.cos(a * 0.6)], m = v3.norm(d); return [m[0] * (0.4 + li), 0.05 + m[1] * (0.43 + li), -0.04 + m[2] * (0.42 + li)]; }; const lean = jit(1), st = 0.44 * (1 + jit(0.35)), d0 = v3.norm(v3.sub(P0(e0, 0.1), P0(e0, 0))); TL.push(lockM([P0(e0 - 0.1, -0.012), P0(e0 + st * 0.4, 0.026), P0(e0 + st * 0.95, 0.04), P0(e0 + st * 1.4, 0.04 + 0.08 * rnd())].map((p, n) => [p[0] + lean * n * 0.03, p[1], p[2]]), 0.03 + 0.012 * rnd(), d0, 3, 0.55)); } }
  for (const [x, l, sx] of [[0.03, 0.2, 0.06], [-0.05, 0.16, -0.05], [0.1, 0.14, 0.07]]) TL.push(lockM([[x, 0.42, 0.13], [x + sx * 0.4, 0.4 + l * 0.35, 0.2], [x + sx, 0.4 + l * 0.35, 0.28], [x + sx * 1.8, 0.4 - l * 0.1, 0.36]], 0.03, [0, 0.5, 1], 5)); // 额前几根不服帖的
  // 颊毛：沿脸边一圈长出来，先往外，再往后上方卷，像两团火
  const edge = [[0.325, 0.09, 0.05], [0.335, -0.03, 0.08], [0.3, -0.16, 0.1], [0.235, -0.27, 0.115], [0.16, -0.355, 0.13], [0.085, -0.41, 0.15]], ML = [];
  for (const m of [1, -1]) for (let row = 0; row < 3; row++) { const n = [9, 9, 8][row]; for (let i = 0; i < n; i++) { const t = clamp((i + 0.35 + row * 0.3 + jit(0.2)) / n, 0, 1), q = S.spline(edge, 40)[Math.round(t * 39)], a = [0.12, 0.02, -0.22, -0.5, -0.75, -0.95][Math.min(5, Math.round(t * 5))] + jit(0.1), ox = Math.cos(a), oy = Math.sin(a), L = [0.16, 0.3, 0.39][row] * (0.62 + 0.75 * Math.sin(Math.PI * clamp(0.12 + t * 0.8))) * (1 + jit(0.16)) * (1 - 0.45 * sstep(0.6, 1, t)), up = (0.75 - 0.1 * row) * (1 - 0.55 * sstep(0.45, 1, t)), b = [q[0] + ox * row * 0.035, q[1] + oy * row * 0.03, q[2] - row * 0.055];
    ML.push(lockM([[b[0] - ox * 0.03, b[1] - oy * 0.03, b[2]], [b[0] + ox * L * 0.42, b[1] + oy * L * 0.42 - 0.01, b[2] - L * 0.12], [b[0] + ox * L * 0.82, b[1] + oy * L * 0.6 + up * L * 0.3, b[2] - L * 0.4], [b[0] + ox * L * 1.0, b[1] + oy * L * 0.45 + up * L * 1.05, b[2] - L * 0.72]].map((p) => [p[0] * m, p[1], p[2]]), 0.036 + 0.012 * rnd(), [m * 0.6, 0.15, 0.8], 5)); } }
  // 眉：几片短剑一样的毛，斜飞入鬓，跟眉骨走
  const BL = { L: [], R: [] }, BN = 18; for (const [k, m] of [['L', 1], ['R', -1]]) for (let i = 0; i < BN; i++) { const t = i / (BN - 1), x = 0.055 + 0.215 * t, y = 0.152 + 0.062 * t - 0.03 * t * t + (((i * 7) % 3) - 1) * 0.013 * (1 - 0.8 * t), l = Math.min((0.115 + 0.075 * t * t) * (1 + jit(0.12)), 0.352 - x), a = 0.36 - 0.24 * t + jit(0.05), at = (d, li) => { const X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d, p = head.hit(h(X, Y, 0.8), [0, 0, -1]), z = p ? (p[2] - HC[2]) / u : 0.1; return [m * X, Y, z + li]; }; BL[k].push(lockM([at(-0.01, -0.006), at(l * 0.35, 0.005), at(l * 0.7, 0.008), at(l, 0.01 + 0.014 * t)], 0.0165 - 0.006 * t, [m * 0.3, 0, 1], 3, 0.55)); }

  // ————————————————————————————————— 齿与舌：上排带两颗小虎牙
  const archP = [[-0.112, 0.19], [-0.092, 0.272], [-0.05, 0.32], [0, 0.335], [0.05, 0.32], [0.092, 0.272], [0.112, 0.19]], archD = archP.map((p) => [p[0] * 0.92, p[1] - 0.034]), archAt = (t, A) => { const q = S.spline(A, 60), i = clamp(Math.round(t * 60), 0, 60); return q[Math.min(i, q.length - 1)]; };
  const tooth = (t, y, w, hh, up, pt = 0) => { const A = up ? archP : archD, p = archAt(t, A), q = archAt(t + 0.02, A), a = Math.atan2(-(q[1] - p[1]), q[0] - p[0]) * D; return S.ellipsoid(r3(w, hh, 0.014), [0, 0, 0]).inter(S.plane([0, up ? -1 : 1, 0], hh * (pt ? 0.95 : 0.55) * u), 0.003 * u).rot(0, a, 0).at(h(p[0], y, p[1])); };
  const TU = [], TD = []; for (let i = 0; i < 12; i++) { const t = 0.045 + (i * 0.91) / 11, c = Math.abs(i - 5.5), can = c === 2.5; TU.push(tooth(t, can ? -0.238 : -0.228, can ? 0.0145 : 0.0172 - c * 0.0006, can ? 0.04 : 0.028 - c * 0.001, true, can)); TD.push(tooth(t, -0.306, 0.0145, 0.021, false)); }
  const gum = (y, A = archP) => S.tube(A.map((p) => h(p[0] * 0.97, y, p[1] - 0.008)), [[0.013 * u, 0.02 * u]], { up: [0, 1, 0] });
  const teethU = S.union(0.0006, ...TU), teethD = S.union(0.0006, ...TD), tongue = S.union(0.004, S.tube([h(0, -0.321, 0.1), h(0, -0.294, 0.2), h(0, -0.304, 0.3)], [[0.07 * u, 0.03 * u], [0.075 * u, 0.022 * u], [0.045 * u, 0.012 * u]]), gum(-0.326, archD), gum(-0.204).inter(S.plane([0, -1, 0], 1), 0));

  // ————————————————————————————————— 遮罩
  const heart = (x, y) => { const a = Math.abs(x), lobe = Math.hypot((a - 0.168) / 0.182, (y - 0.052) / 0.162) - 1, low = Math.hypot(a / 0.24, (y + 0.17) / 0.222) - 1; return S.smin(lobe, low, 0.35); }; // 桃心：两瓣在眉上，尖在颏
  const cav = [0.135, 0.07, 0.13], mouthIn = (X, Y, Z) => Math.hypot(X / cav[0], (Y + 0.25) / cav[1], (Z - 0.23) / cav[2]) < 1.12 || (Math.abs(X) < W * 1.01 && Math.abs(Y - seamY(X)) < thick(X) * 0.9 && Z > 0.1 && Z < lipZ0(X) - 0.022);
  const lipTab = []; for (let i = 0; i <= 20; i++) lipTab.push(lipZ(i * W / 20, seamY(i * W / 20) + 0.012)); const lipZ0 = (X) => lipTab[clamp(Math.round((Math.abs(X) / W) * 20), 0, 20)];
  const HL = (x, y, z) => [x / u, (y - HC[1]) / u, (z - HC[2]) / u];
  const headM1 = (x, y, z) => { const [X, Y, Z] = HL(x, y, z); if (mouthIn(X, Y, Z)) return 0; const f = heart(X, Y), a = sstep(-0.05, 0.07, f), g = sstep(0.0, 0.14, Z); return Math.max((1 - g) * (1 - 0.5 * sstep(0.02, 0.25, Y)), a * (0.16 + 0.84 * sstep(0.0, 0.42, f)) * (1 - 0.5 * sstep(0.12, 0.3, Y))); }; // 脸边的毛短，往外渐长
  const G = (X, Y, a, b, rx, ry) => Math.exp(-(((Math.abs(X) - a) / rx) ** 2) - ((Y - b) / ry) ** 2);
  const headM2 = (x, y, z) => { const [X, Y, Z] = HL(x, y, z); if (mouthIn(X, Y, Z)) return 1; const f = heart(X, Y); if (f < 0.05 && Z > 0.05) { const lip = Math.exp(-(((Y - seamY(X)) / 0.026) ** 2)) * (1 - sstep(W * 0.8, W * 1.05, Math.abs(X))); return clamp(0.36 + 0.24 * G(X, Y, 0.225, -0.12, 0.08, 0.06) + 0.32 * G(X, Y, 0, -0.095, 0.05, 0.04) + 0.45 * lip + 0.42 * G(X, Y, 0.18, 0.04, 0.17, 0.09) - 0.26 * G(X, Y, 0.05, -0.18, 0.12, 0.05) - 0.2 * G(X, Y, 0, -0.35, 0.09, 0.05) + 0.14 * S.noise(x * 60, y * 60, z * 60), 0.04, 0.84); } return (1 - sstep(0.05, 0.45, f)) * sstep(0.0, 0.2, Z) * 0.85; };
  const handM1 = (x, y, z, n) => { const [a, , ] = toHand(x, y, z), tq = seg([Math.abs(x), y, z], TH[0], TH[2]), pal = v3.dot([x < 0 ? -n[0] : n[0], n[1], n[2]], pn); return Math.min(1 - 0.35 * sstep(-0.5, 0.0, a), 1 - sstep(-0.32, 0.05, a) * sstep(-0.55, 0.15, pal), 1 - sstep(0.5, 0.92, a), Math.max(sstep(0.016, 0.026, tq[1]), 1 - sstep(-0.004, 0.022, tq[0]))); };
  const handM2 = (x, y, z, n) => { const [a, zz] = toHand(x, y, z), pal = v3.dot([x < 0 ? -n[0] : n[0], n[1], n[2]], pn); let tip = 0; for (const f of [...FG, TH]) tip = Math.max(tip, 1 - sstep(0.008, 0.024, v3.dist([Math.abs(x), y, z], f[2])), 0.6 * (1 - sstep(0.006, 0.013, v3.dist([Math.abs(x), y, z], f[1])))); return clamp(0.1 + 0.5 * tip + 0.25 * sstep(0.3, 0.9, pal) * (1 - sstep(0.08, 0.3, Math.hypot(a - 0.56, zz - 0.02)) * 0.4), 0, 0.8); };
  const footM1 = (x, y, z) => Math.min(1 - sstep(0.045, 0.085, z - F0[2] + (0.05 - y) * 0.6), sstep(0.006, 0.02, y)), footM2 = (x, y, z) => { let tip = 0; for (const t of TO) tip = Math.max(tip, 1 - sstep(0.008, 0.024, v3.dist([Math.abs(x), y, z], t.c))); return y < 0.006 ? 0.35 : 0.12 + 0.4 * tip; };
  const bodyM2 = (x, y, z, n) => { const ax = Math.abs(x), belly = sstep(0.1, 0.75, n[2]) * (1 - sstep(0.055, 0.105, ax)) * sstep(0.6, 0.68, y), thigh = 0.6 * sstep(0.2, 0.8, -n[0] * Math.sign(x)) * sstep(0.35, 0.5, y) * (1 - sstep(0.6, 0.68, y)); let arm = 0; if (ax > 0.24) arm = 0.55 * sstep(0.2, 0.8, v3.dot([x < 0 ? -n[0] : n[0], n[1], n[2]], pn)); return z < -0.05 ? 0 : clamp(Math.max(belly, thigh, arm)); };

  // ————————————————————————————————— 蒙皮。切口处（颈、腕、踝、尾根）两边用同一条解析函数，绝不裂缝
  const face = faceSkin(J, { mouth: { y: HC[1] - 0.248 * u, z: HC[2] + 0.42 * u, w: W * u }, gap: (x) => HC[1] + seamY(x / u) * u, back: HC[2] + 0.02 * u, soft: 0.11 * u, low: HC[1] - 0.52 * u, cornerR: [0.11 * u, 0.1 * u, 0.12 * u], browR: [0.17 * u, 0.1 * u, 0.2 * u], brow: 0.85 });
  const neckW = (x, y, z) => { const b = sstep(1.172, 1.27, y + Math.max(0, z) * 0.35), a = sstep(1.105, 1.165, y); return { head: b, neck: (1 - b) * a, chest: (1 - b) * (1 - a) }; };
  const headSkin = (x, y, z) => { const w = neckW(x, y, z), o = face(x, y, z); let s = 0; for (const b in o) s += o[b]; const r = { neck: w.neck, chest: w.chest, head: w.head * (1 - s) }; for (const b in o) r[b] = o[b] * w.head; return r; };
  const seg = (p, a, b) => { const d = v3.sub(b, a), l = v3.len(d), t = v3.dot(v3.sub(p, a), d) / l; return [t, v3.dist(p, v3.add(a, d, clamp(t / l)))]; };
  const wristW = (a) => sstep(-0.62, 0.12, a);
  const handSkin = (x, y, z) => { const s = x > 0 ? 'L' : 'R', p = [Math.abs(x), y, z], [a] = toHand(x, y, z), wh = wristW(a); let best = null; [...FG, TH].forEach((f, i) => { const d1 = seg(p, f[0], f[1]), d2 = seg(p, f[1], f[2]), d = Math.min(d1[1], d2[1]) / f[3]; if (!best || d < best.d) best = { d, i, d1, d2, r: f[3] }; });
    const { i, d1, d2, r, d } = best, th = i === 4, nm = th ? 'thumb' : i === 0 ? 'index' : 'fing', near = th ? 1 - sstep(1.3, 2.6, d) : 1 - sstep(1.45, 2.4, d), w1 = near * (th ? sstep(-0.006, 0.026, d1[0]) : sstep(-r * 1.0, r * 1.25, d1[0])), w2 = sstep(-r * 0.95, r * 0.95, d2[0]) * w1;
    return { ['fore' + s]: 1 - wh, ['hand' + s]: wh * (1 - w1), [nm + s + '1']: wh * (w1 - w2), [nm + s + '2']: wh * w2 }; };
  const ankleW = (y) => sstep(0.118, 0.062, y), footSkin = (x, y, z) => { const s = x > 0 ? 'L' : 'R', w = ankleW(y), t = sstep(J.toeL[2] - 0.02, J.toeL[2] + 0.018, z); return { ['shin' + s]: 1 - w, ['foot' + s]: w * (1 - t), ['toe' + s]: w * t }; };
  const tLen = [0]; for (let i = 1; i < 8; i++) tLen.push(tLen[i - 1] + v3.dist(T[i], T[i - 1])); const tailParam = (p) => { let b = [1e9, 0]; for (let i = 0; i < 8; i++) { const q = i < 7 ? T[i + 1] : tEnd, [t, d] = seg(p, T[i], q); if (d < b[0]) b = [d, tLen[i] + t]; } return b[1]; };
  const tailSkin = (x, y, z) => { const s = tailParam([x, y, z]), o = {}; let left = 1; for (let i = 7; i >= 0; i--) { const w = left * sstep(-0.045, 0.045, s - tLen[i]); o['tail' + (i + 1)] = w; left -= w; } o.hips = left; const g = 1 - sstep(0.03, 0.062, Math.hypot(Math.abs(x), seg([0, y, z], [0, T[0][1] - 0.012, -0.03], T[1])[1])); if (s < tLen[1]) { for (const k in o) o[k] *= g; const q = (1 - g) * sstep(0.72, 0.92, y); o.hips += 1 - g - q; o.spine = q; } return o; };
  const trunkOver = (x, y, z) => {
    const ax = Math.abs(x); if (ax > 0.3) { const s = x > 0 ? 'L' : 'R', [a] = toHand(x, y, z), g = sstep(-1.5, -0.8, a), w = wristW(a); return { ['fore' + s]: g * (1 - w), ['hand' + s]: g * w }; }
    if (y > 1.1 && ax < 0.12) { const w = neckW(x, y, z), g = sstep(1.1, 1.165, y) * (1 - sstep(0.075, 0.12, ax)); return { head: g * w.head, neck: g * w.neck, chest: g * w.chest }; }
    if (y < 0.2) { const s = x > 0 ? 'L' : 'R', w = ankleW(y), g = sstep(0.2, 0.13, y); return { ['shin' + s]: g * (1 - w), ['foot' + s]: g * w }; }
{ const d = Math.hypot(ax, seg([0, y, z], [0, T[0][1] - 0.012, -0.03], T[2])[1]), f = z < -0.02 && y > 0.58 ? (1 - sstep(0.078, 0.12, d)) * sstep(-0.02, -0.045, z) : 0; if (f > 0.002) { const o = tailSkin(x, y, z); for (const k in o) o[k] *= f; return o; } } return null; };

  // ————————————————————————————————— 组装
  const neckHead = S.union(0.02, head, neck), whole = S.union(0.03, neckHead, R.torso, R.leg.mirrorX(0.01)).add(armHand.mirrorX(), 0.035).add(foot.mirrorX(), 0.014).add(tail, 0.03);
  const cutY = J.neck[1] + 0.012, headBox = S.plane([0, -1, 0], -cutY);
  const parts = {}, only = process.env.ONLY?.split(',');
  const eyeBox = (x, y, z) => { const [X, Y, Z] = HL(x, y, z); return Z > 0.12 && Math.abs(X) < 0.34 && Y > -0.44 && Y < 0.2 ? 1 : 0; };
  parts.head = { sdf: S.union(0.03, neckHead, R.torso).inter(headBox), voxel: 0.0012, tris: 17800, dense: [{ at: eyeBox, tris: 12200 }], m1: headM1, m2: headM2, skin: headSkin };
  parts.trunk = { sdf: whole.sub(headBox).sub(handBox.mirrorX()).sub(footBox).sub(tailBox), voxel: 0.0026, tris: 6000, m1: 1, m2: bodyM2, skin: { bones: [...B.torso, ...B.arms, ...B.legs], k: 2.6, over: trunkOver } };
  parts.hand = { sdf: armHand.inter(handBox).mirrorX(), voxel: 0.0009, tris: 11500, m1: handM1, m2: handM2, skin: handSkin };
  parts.foot = { sdf: S.union(0.014, S.union(0.03, R.torso, R.leg), foot).inter(footBox).mirrorX(), voxel: 0.0014, tris: 3400, m1: footM1, m2: footM2, skin: footSkin };
  parts.tail = { sdf: S.union(0.03, S.union(0.03, R.torso), tail).inter(tailBox), voxel: 0.0024, tris: 1800, m1: 1, m2: (x, y, z) => 0.35 * sstep(0.5, 0.9, tailParam([x, y, z])), skin: tailSkin };
  parts.ear = { sdf: ear.mirrorX(), voxel: 0.0011, tris: 1800, m1: (x, y, z, n) => { const X = Math.abs(x) / u; return n[2] > 0.1 ? 0.0 : 0.55 * (1 - sstep(0.46, 0.52, X)); }, m2: (x, y, z) => 0.2 + 0.4 * sstep(0.4, 0.5, Math.abs(x) / u), skin: 'head' };
  parts.tuft = { mesh: merge(...TL), m1: 1, skin: 'head' };
  parts.lockM = { mesh: merge(...ML), m1: 1, skin: (x, y, z) => { const w = neckW(x, y, z); return { head: Math.max(w.head, 0.75), neck: Math.min(0.25, w.neck) }; } };
  for (const k of 'LR') parts['brow' + k] = { mesh: merge(...BL[k]), skin: () => ({ ['brow' + k]: 0.88, head: 0.12 }), ao: false };
  parts.nail = { sdf: S.union(0, ...nails, ...toeNails).mirrorX(), voxel: 0.0006, tris: 1100, skin: (x, y, z) => (y < 0.1 && Math.abs(x) < 0.3 ? footSkin(x, y, z) : handSkin(x, y, z)), ao: false };
  const eye = S.union(0.003, S.sphere(er), S.ellipsoid([er * 0.6, er * 0.6, er * 0.47], [0, 0, er * 0.548]));
  const eyeUv = (c) => (x, y, z) => { const a = (x - c[0]) / er, b = (y - c[1]) / er, f = z > c[2] ? 1 : 2 / Math.hypot(a, b, 1e-3); return [a * f, b * f]; };
  const lash = (up) => (x, y, z) => { const q = [Math.abs(x) - J.eyeL[0], y - J.eyeL[1], z - J.eyeL[2]], r = Math.hypot(...q), xn = q[0] / r, yn = q[1] / r; return up ? 1 - sstep(0.03, 0.075 + 0.05 * sstep(0.2, 0.9, xn), yn - Yu(xn)) : (1 - sstep(0.02, 0.05, Yd(xn) - yn)) * 0.8 * sstep(-0.3, 0.6, xn); };
  for (const s of 'LR') {
    const place = (q) => (s === 'L' ? q.at(J.eyeL) : q.at(J.eyeL).mirrorX().inter(S.plane([1, 0, 0], 0)));
    parts['eye' + s] = { sdf: eye.at(J['eye' + s]), voxel: 0.0013, tris: 800, skin: 'eye' + s, uv: eyeUv(J['eye' + s]) };
    for (const k of 'UD') parts[`lid${k}${s}`] = { sdf: place(lid(k === 'U')), voxel: 0.0008, tris: k === 'U' ? 900 : 700, m1: lash(k === 'U'), m2: 0.6, skin: `lid${k}${s}`, ao: false };
  }
  parts.teethU = { sdf: teethU, voxel: 0.0008, tris: 1000, skin: 'head' }; parts.teethD = { sdf: teethD, voxel: 0.0008, tris: 700, skin: 'jaw' }; parts.tongue = { sdf: tongue, voxel: 0.0014, tris: 500, skin: 'jaw' };
  // 毛区低面数：与真身同一个场，只是粗
  parts.p_head = { sdf: S.union(0.03, neckHead, R.torso).inter(headBox), voxel: 0.0042, tris: 4600, m1: headM1, m2: headM2, skin: headSkin };
  parts.p_trunk = { sdf: whole.sub(headBox).sub(handBox.mirrorX()).sub(footBox).sub(tailBox), voxel: 0.0062, tris: 5000, m1: 1, m2: bodyM2, skin: { from: 'trunk' } };
  parts.p_hand = { sdf: armHand.inter(handBox).mirrorX(), voxel: 0.003, tris: 1500, m1: handM1, m2: handM2, skin: handSkin };
  // 遮蔽只对“看得见它的邻居”算：整身一起算要慢五倍
  const occB = S.union(0.03, R.torso, R.head, R.leg.mirrorX(0.01), R.arm.mirrorX(), tail), occH = S.union(0, neckHead, ear.mirrorX(), R.torso), occHand = armHand.mirrorX();
  for (const [k, occ] of Object.entries({ head: occH, lockM: occH, ear: occH, tuft: occH, eyeL: occH, eyeR: occH, teethU: occH, teethD: occH, tongue: occH, trunk: occB, tail: occB, p_head: occB, p_trunk: occB, hand: occHand, p_hand: occHand, foot: S.union(0, R.leg, foot).mirrorX() })) parts[k].ao = { rays: k[1] === '_' ? 8 : 16, occluder: occ };
  if (only) for (const k in parts) if (!only.some((o) => k.startsWith(o))) delete parts[k];
  const mir = (f) => f.slice(0, 3).map((p) => p.map((v) => +v.toFixed(5)));
  // 参赛版只出头：身体沿用 wukong.bin。颈部切口（headBox、neckHead、headSkin 的颈部权重）与身体共用，别动，否则脖子会裂
  { const HEADONLY = ['head', 'ear', 'eyeL', 'eyeR', 'lidUL', 'lidUR', 'lidDL', 'lidDR', 'teethU', 'teethD', 'tongue', 'browL', 'browR', 'lockM', 'tuft', 'p_head']; for (const k in parts) if (!HEADONLY.includes(k)) delete parts[k]; }
  return { H, joints: J, meta: { eyeR: er, heads: HEADS, HD, HC, FG: FG.map(mir), TH: mir(TH), ear: ec.map((v) => +v.toFixed(5)), cheek: h(0.2, -0.2, 0.3) }, parts };
};
