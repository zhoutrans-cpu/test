// 小猴：花果山的小猴。身高 0.85 米，3.6 头身，手长脚长，桃心脸，招风耳。
// 遮罩：m1 = 毛区(1 长毛 → 0 裸皮)；m2：毛区里 = 浅色毛(脸周、胸腹)，裸皮上 = 红润程度(颊、鼻、唇)，≥0.9 = 口腔内壁。
// 眼睑部件：m1 = 睑缘深色线。闭眼：lidU 绕 X +62°，lidD −18°；张嘴：jaw 绕 X 0..26°。
import { humanoid } from '../../src/lib/skeleton.js';
import * as S from '../lib/sdf.mjs';
import { B, faceSkin } from '../lib/mesh.mjs';
const { v3, sstep, clamp } = S;

export default ({ fast } = {}) => {
  const H = 0.85, heads = 3.6, u = (H / heads) * 1.09, cy = H - u * 0.505; // u：头的造型尺度（含绒毛，比骨架头高略大，脖子才不会显长）
  const J = humanoid({ H, heads, leg: 0.385, shoulder: 0.1, hip: 0.06, arm: 0.475, armDeg: 50, tail: true, tailLen: 0.95 });
  const h = (x, y, z) => [x * u, cy + y * u, z * u], r3 = (a, b, c) => [a * u, b * u, c * u]; // 头部局部坐标：以头高为 1，原点在头心
  const er = 0.142 * u; // 眼球半径
  for (const [s, m] of [['L', 1], ['R', -1]]) { J['eye' + s] = h(m * 0.178, -0.005, 0.212); J['lidU' + s] = [...J['eye' + s]]; J['lidD' + s] = [...J['eye' + s]]; J['brow' + s] = h(m * 0.17, 0.165, 0.37); J['mouth' + s] = h(m * 0.135, -0.285, 0.36); }
  J.jaw = h(0, -0.2, 0.03);

  // —— 头：颅、脸、嘴吻
  const seamY = (x) => -0.292 + 0.10 * Math.min(1, (x / 0.15) ** 2) * 0.42; // 嘴缝高度（头单位），嘴角微翘
  let head = S.union(0.1 * u,
    S.ellipsoid(r3(0.405, 0.385, 0.41), h(0, 0.105, -0.075)),
    S.ellipsoid(r3(0.335, 0.27, 0.27), h(0, -0.10, 0.07)),
    S.ellipsoid(r3(0.17, 0.15, 0.17), h(0.185, -0.17, 0.12)).mirrorX());
  // 嘴吻：上唇一大块圆润的“馒头”，下巴小
  const muzzle = S.union(0.05 * u, S.ellipsoid(r3(0.175, 0.115, 0.15), h(0, -0.205, 0.285)), S.ellipsoid(r3(0.09, 0.075, 0.1), h(0.065, -0.225, 0.335)).mirrorX(0.03 * u), S.ellipsoid(r3(0.12, 0.075, 0.12), h(0, -0.345, 0.25)));
  head = head.add(muzzle, 0.075 * u);
  // 眉骨、额、颧
  head = head.add(S.tube([h(0, 0.115, 0.31), h(0.09, 0.165, 0.315), h(0.2, 0.185, 0.27), h(0.3, 0.13, 0.17)], [0.035 * u, 0.045 * u, 0.045 * u, 0.03 * u]).mirrorX(0.03 * u), 0.09 * u);
  head = head.push2(h(0.235, -0.13, 0.31), r3(0.14, 0.1, 0.14), 0.02 * u).push2(h(0.17, -0.02, 0.36), r3(0.19, 0.17, 0.2), -0.03 * u);
  // 鼻：短鼻梁、小鼻头、两个朝前的鼻孔
  const nose = S.union(0.03 * u, S.tube([h(0, 0.06, 0.315), h(0, -0.03, 0.345), h(0, -0.105, 0.415)], [0.028 * u, 0.026 * u, 0.034 * u]), S.ellipsoid(r3(0.032, 0.024, 0.03), h(0.036, -0.118, 0.405)).mirrorX(0.01 * u));
  head = head.add(nose, 0.04 * u).sub(S.ellipsoid(r3(0.0135, 0.0095, 0.03), h(0.026, -0.128, 0.437), [-20, 18, 25]).mirrorX(), 0.008 * u);
  // 嘴缝 + 口腔
  const lipT = fast ? 0.008 : 0.0046, W = 0.158, crescent = []; for (let i = 0; i <= 16; i++) { const x = -W + (2 * W * i) / 16; crescent.push([x * u, (seamY(x) + lipT * Math.sqrt(Math.max(0, 1 - (x / W) ** 4))) * u]); } for (let i = 15; i > 0; i--) { const x = -W + (2 * W * i) / 16; crescent.push([x * u, (seamY(x) - lipT * Math.sqrt(Math.max(0, 1 - (x / W) ** 4))) * u]); }
  head = head.sub(S.extrude(crescent, 0.36 * u).at(0, cy, 0.36 * u), 0.009 * u).sub(S.ellipsoid(r3(0.12, 0.06, 0.13), h(0, -0.29, 0.225)), 0);
  head = head.stroke([h(0, -0.15, 0.45), h(0, -0.2, 0.47), h(0, -0.265, 0.46)], 0.024 * u, -0.0045 * u, { taper: 0.4 }); // 人中
  // 眼窝：比眼睑外径略大的球窝，眼睑从里面滑出来
  const eyeL = J.eyeL, eyeAt = (s) => s.at(eyeL);
  head = head.sub(S.sphere(er + 0.0082 * u, eyeL).mirrorX(), 0.006 * u); // 比眼睑外径略小：眼睑从脸皮里“长”出来，不留黑缝
  // 颊毛与头顶一撮毛（剪影）
  const tuft = (a, b, c, w, t) => S.tube([a, b, c], [[w, t], [w * 0.72, t * 0.8], [w * 0.12, t * 0.2]]);
  head = head.add(S.union(0.02 * u, tuft(h(0.27, 0.0, -0.01), h(0.375, -0.11, -0.035), h(0.44, -0.235, -0.075), 0.11 * u, 0.075 * u), tuft(h(0.24, -0.1, 0.03), h(0.33, -0.235, 0.005), h(0.352, -0.365, -0.03), 0.105 * u, 0.075 * u), tuft(h(0.18, -0.2, 0.05), h(0.235, -0.325, 0.03), h(0.232, -0.44, 0.0), 0.085 * u, 0.07 * u), tuft(h(0.3, -0.06, -0.1), h(0.38, -0.22, -0.12), h(0.385, -0.35, -0.16), 0.09 * u, 0.07 * u)).mirrorX(), 0.05 * u);
  head = head.add(S.union(0.012 * u, tuft(h(0, 0.41, 0.09), h(0.01, 0.53, 0.1), h(-0.02, 0.625, 0.02), 0.075 * u, 0.055 * u), tuft(h(0.04, 0.42, 0.03), h(0.085, 0.5, 0.03), h(0.135, 0.545, -0.045), 0.06 * u, 0.05 * u), tuft(h(-0.04, 0.42, 0.03), h(-0.075, 0.51, 0.03), h(-0.14, 0.565, -0.02), 0.055 * u, 0.045 * u), tuft(h(0, 0.42, -0.02), h(0.01, 0.51, -0.05), h(0.03, 0.55, -0.15), 0.065 * u, 0.045 * u)), 0.05 * u);

  // —— 招风耳：耳廓盘 + 外缘卷边 + 耳窝
  const earR = [0, 62, -10], earC = h(0.445, 0.03, -0.03);
  const earShape = [[0, -0.135], [0.09, -0.12], [0.165, -0.03], [0.175, 0.07], [0.1, 0.15], [0, 0.155], [-0.075, 0.09], [-0.085, -0.05]].map(([a, b]) => [a * u, b * u]);
  let ear = S.extrude(earShape, 0.05 * u, { smooth: true, round: 0.018 * u, curve: -0.5 * u });
  ear = ear.sub(S.extrude(earShape.map(([a, b]) => [a * 0.74 + 0.005 * u, b * 0.76]), 0.05 * u, { smooth: true, round: 0.01 * u }).at(0, 0, 0.042 * u), 0.02 * u);
  ear = ear.sub(S.ellipsoid(r3(0.05, 0.07, 0.026), [-0.01 * u, -0.015 * u, 0.022 * u]), 0.02 * u).add(S.ellipsoid(r3(0.022, 0.035, 0.022), [-0.055 * u, -0.045 * u, 0.022 * u]), 0.02 * u);
  const earAt = ear.at(0.07 * u, 0, 0).rot(0, 90 - earR[1], 0).rot(0, 0, earR[2]).at(earC); head = head.add(earAt.mirrorX(), 0.035 * u);

  // —— 躯干
  const torso = S.union(0.045,
    S.ellipsoid([0.07, 0.08, 0.066], [0, 0.5, -0.012], [-10, 0, 0]), // 胸廓，背微驼
    S.ellipsoid([0.084, 0.08, 0.082], [0, 0.402, 0.016]), // 圆肚子
    S.ellipsoid([0.078, 0.056, 0.07], [0, 0.345, -0.008]),
    S.capsule([0, 0.53, -0.018], [0, 0.64, 0.0], 0.05, 0.05), S.ellipsoid([0.074, 0.04, 0.06], [0, 0.568, 0.004]))
    .add(S.union(0.012, tuft([0, 0.57, 0.045], [0, 0.535, 0.071], [0, 0.492, 0.07], 0.034, 0.022), S.union(0.01, tuft([0.03, 0.572, 0.035], [0.038, 0.543, 0.057], [0.041, 0.508, 0.059], 0.028, 0.02), tuft([0.058, 0.572, 0.015], [0.073, 0.548, 0.03], [0.081, 0.52, 0.034], 0.024, 0.018)).mirrorX()), 0.018); // 胸前毛领，三层尖
  // —— 臂：上臂细、前臂毛厚，肘有骨点
  const A = J.armL, E = J.foreL, W0 = J.handL, dir = v3.norm(v3.sub(W0, E)), pn = v3.norm([dir[1], -dir[0], 0]); // pn：掌心方向（朝大腿）
  const along = (a, b, t, off = [0, 0, 0]) => v3.add(v3.mix(a, b, t), off);
  const arm = S.tube([v3.add(A, [-0.02, 0.0, 0]), along(A, E, 0.35), along(A, E, 0.75), E, along(E, W0, 0.35), along(E, W0, 0.7), along(E, W0, 0.9), along(E, W0, 1.02)], [0.033, 0.033, 0.0265, 0.0265, 0.0305, 0.028, 0.0215, 0.0135], { seg: 48 }); // 前臂毛厚、收在腕上
  // —— 手：手掌 + 四指 + 拇指，掌心微凹，指节分明，末节微屈
  const kk = 0.06 * H, hp = (a, z, n = 0) => v3.add(v3.add(v3.add(W0, dir, a * kk), pn, n * kk), [0, 0, z * kk]);
  const palm = S.union(0.012, S.tube([hp(-0.1, 0.05), hp(0.35, 0.08), hp(0.88, 0.02)], [[0.0135, 0.012], [0.0215, 0.0115], [0.0255, 0.009]], { up: pn }), S.capsule(hp(0.2, 0.28, 0.06), hp(0.5, 0.45, 0.08), 0.0105, 0.009));
  const finger = (z0, z1, len, r) => { const p = (t, n) => hp(0.92 + len * t, z0 + (z1 - z0) * t, n), a = p(0, 0), b = p(0.42, 0.03), c = p(0.74, 0.09), d = p(1, 0.2); return S.union(0.004, S.capsule(a, b, r * 1.08, r * 0.92), S.capsule(b, c, r * 0.96, r * 0.86), S.capsule(c, d, r * 0.9, r * 0.8), S.sphere(r * 1.03, b), S.sphere(r * 0.95, c)); };
  const fingers = [finger(0.41, 0.56, 0.95, 0.0067), finger(0.13, 0.17, 1.06, 0.0069), finger(-0.14, -0.2, 0.98, 0.0066), finger(-0.39, -0.56, 0.77, 0.0058)];
  const thumb = S.union(0.005, S.capsule(hp(0.25, 0.42, 0.05), hp(0.72, 0.8, 0.12), 0.0095, 0.0076), S.capsule(hp(0.72, 0.8, 0.12), hp(1.08, 0.98, 0.12), 0.0078, 0.0062));
  const hand = S.union(0.0012, ...fingers).add(S.union(0.007, palm, thumb), 0.006).sub(S.ellipsoid([0.02, 0.013, 0.016], hp(0.62, 0.08, 0.42)), 0.01);
  // —— 腿与脚：大腿有肉、小腿细、脚掌长、大脚趾分开像拇指
  const L = J.legL, K = J.shinL, F = J.footL;
  const leg = S.tube([v3.add(L, [-0.006, 0.012, -0.004]), along(L, K, 0.4, [0, 0, 0.004]), along(L, K, 0.85, [0, 0, 0.006]), along(K, F, 0.12, [0, 0, 0.004]), along(K, F, 0.45, [0, 0, -0.005]), along(K, F, 0.78), along(K, F, 0.97)], [0.049, 0.045, 0.032, 0.0295, 0.0305, 0.026, 0.017], { seg: 40 });
  const ft = (x, y, z) => [F[0] + x, y, F[2] + z];
  const footB = S.union(0.012, S.ellipsoid([0.017, 0.016, 0.02], ft(0, 0.0165, -0.014)), S.tube([ft(0, 0.03, 0), ft(0.002, 0.02, 0.035), ft(0.006, 0.0135, 0.075)], [[0.0165, 0.017], [0.0205, 0.0145], [0.025, 0.01]], { up: [0, 1, 0] }));
  const toe = (x0, z0, x1, z1, r) => { const a = ft(x0, 0.0125, z0), c = ft(x1, r * 0.95, z1), b = v3.add(v3.mix(a, c, 0.55), [0, 0.005, 0]); return S.union(0.003, S.capsule(a, b, r * 1.05, r), S.capsule(b, c, r, r * 0.88)); };
  const foot = S.union(0.006, footB, toe(-0.004, 0.078, -0.008, 0.112, 0.0076), toe(0.01, 0.079, 0.012, 0.114, 0.0076), toe(0.021, 0.074, 0.028, 0.105, 0.0071), toe(0.029, 0.066, 0.04, 0.091, 0.0062), toe(-0.014, 0.038, -0.034, 0.072, 0.0092)).inter(S.plane([0, -1, 0], -0.0015), 0.004);
  // —— 尾
  const tail = S.tube([[0, 0.352, -0.035], ...[1, 2, 3, 4, 5, 6, 7, 8].map((i) => J['tail' + i])], [0.024, 0.021, 0.0175, 0.016, 0.0155, 0.0155, 0.016, 0.0165, 0.011], { seg: 64 });

  const heart = (x, y) => { const ax = Math.abs(x); const lobe = Math.hypot((ax - 0.155) / 0.19, (y - 0.06) / 0.17) - 1, low = Math.hypot(ax / 0.27, (y + 0.17) / 0.255) - 1; return S.smin(lobe, low, 0.35); };
  // —— 毛簇起伏：顺着毛流拉长的噪声，让剪影不光滑；裸皮处归零
  const body = S.union(0.02, head, S.union(0.035, torso, arm.mirrorX(), leg.mirrorX()), tail).add(S.union(0.012, hand, foot).mirrorX(), 0.01);

  // —— 眼：眼球带角膜小凸；uv = 朝前方向的正切投影，画虹膜用
  const eye = S.union(0.004, S.sphere(er), S.ellipsoid([er * 0.62, er * 0.62, er * 0.47], [0, 0, er * 0.548]));
  const eyeUv = (c) => (x, y, z) => { const a = (x - c[0]) / er, b = (y - c[1]) / er, f = z > c[2] ? 1 : 2 / Math.hypot(a, b, 1e-3); return [a * f, b * f]; }; // 前半球为正交投影，后半球推到半径 2 以外
  const tilt = 7, lidO = er + 0.011 * u, lidI = er + 0.0032 * u;
  const lidShell = S.sphere(lidO).sub(S.sphere(lidI));
  const lidU = lidShell.inter(S.plane([0, -Math.cos(0.72), Math.sin(0.72)], er * 0.07), 0.0012).inter(S.plane([0, 0, -1], er * 0.9)), lidD = S.sphere(lidO + 0.0022 * u).sub(S.sphere(lidI)).inter(S.plane([0, Math.cos(0.66), Math.sin(0.66)], er * 0.07), 0.0012).inter(S.plane([0, 0, -1], er * 0.35));
  const side = (s, m) => { const q = s.rot(0, 14, tilt).at(eyeL); return m > 0 ? q : new S.SDF((g, x, y, z) => q.gen(g, g.v(`-${x}`), y, z), [[-q.bb[1][0], q.bb[0][1], q.bb[0][2]], [-q.bb[0][0], q.bb[1][1], q.bb[1][2]]]); };

  const lidM = S.rotMat([0, 14, tilt]), edge = (m, a) => (x, y, z) => { const p = [x * m - eyeL[0], y - eyeL[1], z - eyeL[2]], q = [0, 1, 2].map((i) => lidM[i] * p[0] + lidM[3 + i] * p[1] + lidM[6 + i] * p[2]); return 1 - sstep(0.0004, 0.0022, Math.abs(q[1] * Math.cos(a) - q[2] * Math.sin(a) + Math.sign(a) * er * 0.07)); };

  // —— 齿与舌
  const arch = (y, r) => S.tube([h(-0.092, y, 0.235), h(-0.068, y, 0.3), h(0, y, 0.336), h(0.068, y, 0.3), h(0.092, y, 0.235)], [[r * u, r * 1.6 * u]], { up: [0, 1, 0] });
  const teethU = arch(-0.262, 0.014), teethD = arch(-0.33, 0.012), tongue = S.tube([h(0, -0.335, 0.12), h(0, -0.318, 0.21), h(0, -0.326, 0.31)], [[0.06 * u, 0.03 * u], [0.065 * u, 0.022 * u], [0.04 * u, 0.012 * u]]);

  // —— 遮罩
  const cav = [0.12, 0.06, 0.13], mouthIn = (X, Y, Z) => Math.hypot(X / cav[0], (Y + 0.29) / cav[1], (Z - 0.225) / cav[2]) < 1.15 || (Math.abs(X) < W * 1.02 && Math.abs(Y - seamY(X)) < 0.009 && Z > 0.1 && Z < 0.412 - X * X * 4.4); // 口腔内壁：m1=0 且 m2=1，材质据此染成暗红
  const inEar = earAt, m1 = (x, y, z, n) => {
    const X = x / u, Y = (y - cy) / u, Z = z / u; let f = 1; if (mouthIn(X, Y, Z)) return 0;
    if (y > cy - 0.5 * u) f = Math.min(f, 1 - (1 - sstep(-0.12, 0.12, heart(X, Y))) * sstep(0.1, 0.2, Z));
    if (Math.abs(X) > 0.4 && Y > -0.2 && Y < 0.26 && n[2] > -0.1) f = Math.min(f, sstep(0.1, -0.2, n[2]) + (1 - sstep(0.43, 0.47, Math.abs(X))));
    const ax = [Math.abs(x), y, z], a = v3.dot(v3.sub(ax, W0), dir) / kk; if (Math.abs(x) > 0.25) { const pal = v3.dot([x < 0 ? -n[0] : n[0], n[1], n[2]], pn); f = Math.min(f, 1 - sstep(-0.1, 0.35, a) * sstep(-0.5, 0.3, pal), 1 - sstep(0.75, 1.0, a)); }
    if (y < 0.045) f = Math.min(f, 1 - sstep(0.03, 0.06, z - F[2]), sstep(0.004, 0.012, y));
    return clamp(f);
  };
  const m2 = (x, y, z, n) => { const X = x / u, Y = (y - cy) / u, Z = z / u; if (y > cy - 0.5 * u && mouthIn(X, Y, Z)) return 1; if (y > cy - 0.5 * u) { const hh = heart(X, Y), g = (a, b, r) => Math.exp(-((Math.abs(X) - a) ** 2 + (Y - b) ** 2) / (r * r)); if (hh < 0 && Z > 0.1) return Math.min(0.8, 0.55 * g(0.23, -0.15, 0.1) + 0.6 * g(0, -0.11, 0.07) + 0.75 * g(0, -0.3, 0.05) + 0.6 * g(0.09, -0.285, 0.05) + 0.35 * g(0.16, 0.17, 0.08)); return Math.max(1 - sstep(0.05, 0.5, hh), 0) * sstep(-0.1, 0.2, Z); } if (z < -0.05) return 0; const belly = sstep(0.0, 0.7, n[2]) * (1 - sstep(0.04, 0.08, Math.abs(x))) * sstep(0.3, 0.36, y); return clamp(belly); };

  // —— 蒙皮：身体热扩散，脸上用 faceSkin；头部以上只认 head
  const face = faceSkin(J, { mouth: { y: cy - 0.292 * u, z: 0.42 * u, w: W * u }, gap: (x) => cy + seamY(x / u) * u, back: 0.02 * u, soft: 0.1 * u, low: cy - 0.52 * u });
  const headW = (y, z) => sstep(cy - 0.6 * u, cy - 0.4 * u, y + Math.max(0, z) * 0.35);
  const over = (x, y, z) => { const k = headW(y, z); if (Math.abs(x) > 0.16 && y < cy - 0.35 * u) return null; if (k <= 0) return null; const o = face(x, y, z); let s = 0; for (const b in o) s += o[b]; o.head = 1 - s; for (const b in o) o[b] *= k; return o; };
  const faceBox = (x, y, z) => (y > cy - 0.46 * u && y < cy + 0.3 * u && z > 0.03 * u && Math.abs(x) < 0.34 * u ? 1 : 0), earBox = (x, y, z) => ((Math.abs(x) > 0.42 * u && y > cy - 0.2 * u) || y > cy + 0.46 * u ? 1 : 0), handBox = (x, y, z) => (Math.abs(x) > W0[0] - 0.01 || (y < 0.05 && z > -0.03) ? 1 : 0);

  return {
    H, joints: J, meta: { eyeR: er, heads },
    parts: {
      body: { sdf: body, voxel: 0.0013, tris: 26000, dense: [{ at: faceBox, tris: 8000 }, { at: earBox, tris: 3400 }, { at: handBox, tris: 7500 }], m1, m2, skin: { bones: B.all, over } },
      eyeL: { sdf: eye.at(eyeL), voxel: 0.0011, tris: 1100, skin: 'eyeL', uv: eyeUv(J.eyeL) },
      eyeR: { sdf: eye.at(J.eyeR), voxel: 0.0011, tris: 1100, skin: 'eyeR', uv: eyeUv(J.eyeR) },
      lidUL: { sdf: side(lidU, 1), voxel: 0.0008, tris: 700, skin: 'lidUL' , ao: false }, lidUR: { sdf: side(lidU, -1), voxel: 0.0008, tris: 700, skin: 'lidUR' , ao: false },
      lidDL: { sdf: side(lidD, 1), voxel: 0.0008, tris: 600, skin: 'lidDL' , ao: false }, lidDR: { sdf: side(lidD, -1), voxel: 0.0008, tris: 600, skin: 'lidDR' , ao: false },
      teethU: { sdf: teethU, voxel: 0.001, tris: 500, skin: 'head' }, teethD: { sdf: teethD, voxel: 0.001, tris: 400, skin: 'jaw' }, tongue: { sdf: tongue, voxel: 0.0012, tris: 400, skin: 'jaw' },
    },
  };
};
