// 小猴：花果山的小猴。身高 0.85 米，3.6 头身，手长脚长，桃心脸，招风耳。
// 遮罩：m1 = 毛区(1 长毛 → 0 裸皮)；m2：毛区里 = 浅色毛(脸周、胸腹)，裸皮上 = 红润程度(颊、鼻、唇)，≥0.9 = 口腔内壁。
// 眼睑部件：m1 = 睑缘深色线。闭眼：lidU 绕 X +62°，lidD −18°；张嘴：jaw 绕 X 0..26°。
import { humanoid } from '../../src/lib/skeleton.js';
import * as S from '../lib/sdf.mjs';
import * as M from '../lib/mesh.mjs';
const { B, faceSkin } = M;
const { v3, sstep, clamp } = S;

/** 同一套雕刻参数化出三种猴：小猴（默认）、小毛猴（xiaomaohou.mjs，头更大、四肢更短更圆）、群猴低模（xiaohou_lo.mjs）。fat 四肢躯干粗细倍率 */
export const make = (opt = {}) => ({ fast } = {}) => {
  const { H = 0.85, heads = 3.3, leg: legK = 0.37, armK = 0.455, fat = 1, tailLen = 0.95, earK = 1.1, tris = 1, lo = false } = opt;
  const u = (H / heads) * 1.09, cy = H - u * 0.505, q = H / 0.85; // u：头的造型尺度（含绒毛，比骨架头高略大，脖子才不会显长）；q：身体的米制尺寸换算
  const J = humanoid({ H, heads, leg: legK, shoulder: 0.094 * Math.sqrt(fat), hip: 0.062 * Math.sqrt(fat), arm: armK, armDeg: 50, tail: true, tailLen });
  const yb = H * legK, yk = (H - (H / heads) * 1.16 - yb) / 0.249, Yb = (y) => yb + (y - 0.327) * yk, w0 = q * fat; // 躯干各处的高度按胯与颈重新对位
  const h = (x, y, z) => [x * u, cy + y * u, z * u], r3 = (a, b, c) => [a * u, b * u, c * u]; // 头部局部坐标：以头高为 1，原点在头心
  const er = 0.142 * u; // 眼球半径
  for (const [s, m] of [['L', 1], ['R', -1]]) { J['eye' + s] = h(m * 0.178, -0.005, 0.212); J['lidU' + s] = [...J['eye' + s]]; J['lidD' + s] = [...J['eye' + s]]; J['brow' + s] = h(m * 0.17, 0.165, 0.37); J['mouth' + s] = h(m * 0.135, -0.285, 0.36); }
  J.jaw = h(0, -0.2, 0.03);

  // —— 头：颅、脸、嘴吻
  const seamY = (x) => -0.292 + 0.02 * Math.min(1.2, (x / 0.13) ** 2); // 嘴缝高度（头单位），嘴角微翘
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
  const lipT = lo ? 0.004 : fast ? 0.008 : 0.0042, W = 0.132, crescent = []; for (let i = 0; i <= 16; i++) { const x = -W + (2 * W * i) / 16; crescent.push([x * u, (seamY(x) + lipT * Math.sqrt(Math.max(0, 1 - (x / W) ** 4))) * u]); } for (let i = 15; i > 0; i--) { const x = -W + (2 * W * i) / 16; crescent.push([x * u, (seamY(x) - lipT * Math.sqrt(Math.max(0, 1 - (x / W) ** 4))) * u]); }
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
  const earR = [0, 62, -10], earC = h(0.44, 0.03, -0.03);
  const earShape = [[0, -0.135], [0.09, -0.12], [0.165, -0.03], [0.175, 0.07], [0.1, 0.15], [0, 0.155], [-0.075, 0.09], [-0.085, -0.05]].map(([a, b]) => [a * u * earK, b * u * earK]);
  let ear = S.extrude(earShape, 0.05 * u, { smooth: true, round: 0.018 * u, curve: -0.5 * u });
  ear = ear.sub(S.extrude(earShape.map(([a, b]) => [a * 0.74 + 0.005 * u, b * 0.76]), 0.05 * u, { smooth: true, round: 0.01 * u }).at(0, 0, 0.042 * u), 0.02 * u);
  ear = ear.sub(S.ellipsoid(r3(0.05, 0.07, 0.026), [-0.01 * u, -0.015 * u, 0.022 * u]), 0.02 * u).add(S.ellipsoid(r3(0.022, 0.035, 0.022), [-0.055 * u, -0.045 * u, 0.022 * u]), 0.02 * u);
  const earAt = ear.at(0.07 * u, 0, 0).rot(0, 90 - earR[1], 0).rot(0, 0, earR[2]).at(earC); head = head.add(earAt.mirrorX(), 0.035 * u);

  // —— 躯干
  const V = (x, y, z) => [x * w0, Yb(y), z * w0], torso = S.union(0.045 * q,
    S.ellipsoid([0.066 * w0, 0.078 * yk, 0.064 * w0], V(0, 0.5, -0.014), [-12, 0, 0]), // 胸廓窄，背微驼
    S.ellipsoid([0.089 * w0, 0.082 * yk, 0.088 * w0], V(0, 0.398, 0.016)), // 圆肚子
    S.ellipsoid([0.088 * w0, 0.058 * yk, 0.08 * w0], V(0, 0.345, -0.012)), // 屁股沉
    S.capsule(V(0, 0.53, -0.018), V(0, 0.64, 0.0), 0.052 * q, 0.056 * q), S.ellipsoid([0.07 * w0, 0.04 * yk, 0.058 * w0], V(0, 0.568, 0.002)))
    .add(S.union(0.016 * q, tuft(V(0, 0.57, 0.045), V(0, 0.535, 0.069), V(0, 0.485, 0.068), 0.04 * q, 0.022 * q), tuft(V(0.034, 0.572, 0.033), V(0.046, 0.543, 0.053), V(0.05, 0.505, 0.055), 0.032 * q, 0.02 * q).mirrorX()), 0.024 * q); // 胸前一丛蓬毛，只要剪影，细毛交给壳层
  // —— 臂：上臂细、前臂毛厚，肘有骨点
  const A = J.armL, E = J.foreL, W0 = J.handL, dir = v3.norm(v3.sub(W0, E)), pn = v3.norm([dir[1], -dir[0], 0]); // pn：掌心方向（朝大腿）
  const along = (a, b, t, off = [0, 0, 0]) => v3.add(v3.mix(a, b, t), off);
  const arm = S.tube([v3.add(A, [-0.02 * q, 0.0, 0]), along(A, E, 0.35), along(A, E, 0.75), E, along(E, W0, 0.35), along(E, W0, 0.7), along(E, W0, 0.9), along(E, W0, 1.02)], [0.03, 0.03, 0.025, 0.025, 0.0275, 0.0245, 0.0185, 0.0135].map((r) => r * w0), { seg: lo ? 16 : 48 }); // 前臂毛厚、收在腕上
  // —— 手：孩子的手。手指短而有肉，从根到梢一路收细；两道指节处浅浅勒进去一圈，指肚再鼓一点；掌根、拇指根、指根下各一块软垫，掌心凹进去
  // 坐标 hp(a, z, n)：a 从腕往指尖，z 往拇指那边，n 往掌心
  const kk = 0.06 * H, hp = (a, z, n = 0) => v3.add(v3.add(v3.add(W0, dir, a * kk), pn, n * kk), [0, 0, z * kk]), up = v3.mul(pn, -1);
  const pad = (r, a, z, n) => S.sphere(r * q, hp(a, z, n));
  // [根 z, 梢 z, 长, 根半径, 根往手背让多少（掌骨是拱的）, 自然屈多少]。中指无名指小指共用一根骨，靠各自屈得不一样多、扇得开，从侧面看才分得出是三根
  const FING = [[0.4, 0.62, 0.84, 0.0079, 0, 0.15], [0.13, 0.19, 0.93, 0.0081, 0.02, 0.13], [-0.14, -0.31, 0.85, 0.0077, 0.0, 0.2], [-0.4, -0.72, 0.66, 0.0068, -0.03, 0.26]];
  const FINGN = opt.fingN || [[0.4, 0.62, 0.84, 0.0077, 0, 0.15], [0.13, 0.2, 0.93, 0.0081, 0.02, 0.26], [-0.14, -0.42, 0.87, 0.0077, 0.0, 0.16], [-0.4, -0.95, 0.70, 0.0068, -0.03, 0.02]]; // 特写手：扇得更开、屈得参差，捏的时候五根都露得出来。食指的中线与普通手一致：导演按指腹的位置解捏的手势（act1.js 的 kidNie），别挪
  const fp = ([z0, z1, len, r0, up0, cv], t) => hp(0.86 + (len + 0.06) * t, z0 + (z1 - z0) * Math.pow(t, 1.1), -up0 + cv * t * t), bump = (x, w) => Math.exp(-(x * x) / (w * w));
  const taper = (t) => 1.13 - 0.34 * t + 0.035 * bump(t - 0.33, 0.12) - 0.045 * bump(t - 0.54, 0.055) + 0.035 * bump(t - 0.67, 0.07) - 0.04 * bump(t - 0.785, 0.04) + 0.035 * bump(t - 0.9, 0.06) - 0.1 * bump(t - 1, 0.05); // 梢上收到根部的七成
  const TH = [hp(0.2, 0.36, 0.06), hp(0.48, 0.62, 0.1), hp(0.74, 0.81, 0.13), hp(1.0, 0.94, 0.14)], thr = [0.0112, 0.0098, 0.0085, 0.0066], thBack = v3.add([0, 0, 0.75], up, 0.8);
  /** 一只手。FG 五指里后四根的参数；fine 特写用：指节褶、掌纹、指根的小窝、甲沟都刻出来，另给一副整片的指甲 */
  const mkHand = (FG, fine) => {
    const palm = S.union(0.012 * q, S.tube([hp(-0.12, 0.04), hp(0.3, 0.07), hp(0.62, 0.04), hp(0.9, 0.01)], [[0.0135, 0.012], [0.0205, 0.0118], [0.0245, 0.0105], [0.0248, 0.0086]].map((r) => r.map((x) => x * q)), { up: pn }), S.capsule(hp(0.16, 0.24, 0.08), hp(0.46, 0.42, 0.1), 0.0112 * q, 0.0098 * q), S.capsule(hp(0.18, -0.2, 0.08), hp(0.55, -0.31, 0.07), 0.0094 * q, 0.0088 * q));
    const finger = (F1) => { const r = F1[3] * q, n = 16, pts = [], rs = []; for (let i = 0; i <= n; i++) { const t = i / n; pts.push(fp(F1, t)); rs.push([r * taper(t), r * taper(t) * (1 - 0.1 * sstep(0.7, 1, t))]); } return S.union(0.005 * q, S.tube(pts, rs, { seg: 40, up: pn }), S.sphere(r * 0.64, v3.add(fp(F1, 0.9), pn, r * 0.24))); }; // 指腹：梢上往掌心那边多一点肉
    const thP = S.spline(TH, 16), thR = (t) => { const x = t * 3, i = Math.min(2, Math.floor(x)); return (thr[i] + (thr[i + 1] - thr[i]) * (x - i) - 0.0005 * bump(t - 0.62, 0.05) + 0.0007 * bump(t - 0.86, 0.09)) * q; };
    const thumb = S.union(0.005 * q, S.tube(thP, thP.map((_, i) => thR(i / 16)), { seg: 40 }), S.sphere(0.0058 * q, v3.add(hp(0.93, 0.905, 0.14), pn, 0.0016 * q)));
    const pads = S.union(0.004 * q, ...FG.map(([z0], i) => pad([0.0062, 0.0064, 0.0062, 0.0056][i], 0.79, z0 * 0.93, 0.115)));
    let hand = S.union(0.0022 * q, ...FG.map(finger)).add(S.union(0.007 * q, palm, thumb), 0.0055 * q).sub(S.ellipsoid([0.0165 * q, 0.012 * q, 0.0145 * q], hp(0.5, 0.05, 0.42)), 0.011 * q).add(pads, 0.0045 * q);
    if (!fine) return { hand };
    // 绕着手指的一小段弧（贴着皮，角度从掌心那面量起），褶子和甲沟都用它
    const ring = (P, dv, r, f0, f1, side = pn, n = 6) => { const s1 = v3.norm(v3.add(side, dv, -v3.dot(side, dv))), s2 = v3.cross(dv, s1), o = []; for (let i = 0; i <= n; i++) { const a = ((f0 + (f1 - f0) * i / n) * Math.PI) / 180; o.push(v3.add(v3.add(P, s1, Math.cos(a) * r), s2, Math.sin(a) * r)); } return o; };
    const tan = (f, t) => v3.norm(v3.sub(f(Math.min(1, t + 0.02)), f(Math.max(0, t - 0.02))));
    const crease = (f, t, r, k = 1) => { hand = hand.stroke(ring(f(t), tan(f, t), r, -72, 72), 0.0013 * q * k, -0.00042 * q * k, { taper: 0.5 }); }, wrinkle = (f, t, r, back) => { for (const [d, k] of [[-0.03, 0.75], [0.004, 1], [0.036, 0.7]]) hand = hand.stroke(ring(f(t + d), tan(f, t + d), r, -40 * k, 40 * k, back), 0.0012 * q, -0.0002 * q * k, { taper: 0.45 }); };
    for (const F1 of FG) { const f = (t) => fp(F1, t), r = F1[3] * q; crease(f, 0.15, r, 0.9); crease(f, 0.54, r, 1); crease(f, 0.785, r * 0.9, 0.85); wrinkle(f, 0.54, r, up); hand = hand.push(v3.add(hp(0.84, F1[0] * 0.98), up, 0.0095 * q), [0.0048 * q, 0.0048 * q, 0.0048 * q], -0.0006 * q); } // 指根上的小窝：孩子手背胖
    { const f = (t) => thP[Math.round(t * 16)]; crease(f, 0.625, 0.0088 * q, 1); wrinkle((t) => S.spline(TH, 100)[Math.round(clamp(t) * 100)], 0.62, 0.0088 * q, thBack); }
    const line = (pts, k = 1) => { hand = hand.stroke(pts.map(([a, z]) => hp(a, z, 0.2)), 0.0013 * q, -0.00042 * q * k, { taper: 0.5 }); }; line([[0.72, 0.36], [0.55, 0.22], [0.34, 0.12], [0.12, 0.1]], 1.1); line([[0.68, 0.4], [0.62, 0.1], [0.5, -0.2]], 0.8); line([[0.76, 0.12], [0.68, -0.12], [0.7, -0.4]], 0.8);
    // 指甲：一整片圆头圆脑的小盾，比皮肤高出一根头发丝，四周一道浅浅的甲沟，根上的肉微微拥起来
    const plates = [], nail1 = (c0, d0, back, wd, len) => { const nn = v3.norm(v3.add(back, d0, -v3.dot(back, d0))), sd = v3.norm(v3.cross(d0, nn)), ell = (k, a) => { const c = Math.cos(a), s = Math.sin(a); return [wd * k * Math.sign(c) * Math.pow(Math.abs(c), 0.86), len * k * Math.sign(s) * Math.pow(Math.abs(s), 0.86)]; }, at = ([x, y]) => v3.add(v3.add(v3.add(c0, sd, x), d0, y), nn, wd * (0.98 - 0.42 * (x / wd) ** 2)), loop = []; for (let i = 0; i <= 20; i++) loop.push(at(ell(1.1, (i / 20) * Math.PI * 2 + 1.5)));
      const base = hand; hand = hand.stroke([-0.9, -0.45, 0, 0.45, 0.9].map((a) => at(ell(1.38, a - Math.PI / 2))), 0.0016 * q, 0.00035 * q, { taper: 0.5 }).stroke(loop, 0.00085 * q, -0.00055 * q, { taper: 0, seg: 48 });
      const o = []; for (let i = 0; i < 28; i++) o.push(ell(1, (i / 28) * Math.PI * 2)); const m = [sd[0], d0[0], nn[0], sd[1], d0[1], nn[1], sd[2], d0[2], nn[2]]; plates.push(base.round(0.0004 * q).inter(S.extrude(o, wd * 2, { smooth: true }).rot(m).at(v3.add(c0, nn, wd * 1.05)), 0.0004 * q)); };
    for (const F1 of FG) { const d0 = tan((t) => fp(F1, t), 0.97), r = F1[3] * q * 0.76; nail1(fp(F1, 0.955), d0, up, r * 0.7, r * 0.9); }
    nail1(v3.mix(TH[2], TH[3], 0.9), v3.norm(v3.sub(TH[3], TH[2])), v3.norm(thBack), 0.0068 * q * 0.74, 0.0068 * q * 0.92);
    return { hand, plates: S.union(0, ...plates) };
  };
  const { hand } = mkHand(FING);
  // —— 腿与脚：大腿有肉、小腿细、脚掌长、大脚趾分开像拇指
  const L = J.legL, K = J.shinL, F = J.footL;
  const leg = S.tube([v3.add(L, [-0.004 * q, 0.012 * q, -0.006 * q]), along(L, K, 0.4, [0.002 * q, 0, 0.002 * q]), along(L, K, 0.85, [0, 0, 0.006 * q]), along(K, F, 0.12, [0, 0, 0.004 * q]), along(K, F, 0.45, [0, 0, -0.006 * q]), along(K, F, 0.78), along(K, F, 0.97)], [0.056, 0.052, 0.036, 0.0315, 0.0325, 0.027, 0.0185].map((r) => r * w0), { seg: lo ? 14 : 40 });
  const fq = q * 1.12, ft = (x, y, z) => [F[0] + x * fq, y * fq, F[2] + z * fq]; // 脚比人的大一圈，像手
  const footB = S.union(0.012 * fq, S.ellipsoid([0.017 * fq, 0.016 * fq, 0.02 * fq], ft(0, 0.0165, -0.014)), S.tube([ft(0, 0.03, 0), ft(0.002, 0.02, 0.035), ft(0.006, 0.0135, 0.075)], [[0.0165, 0.017], [0.0205, 0.0145], [0.025, 0.01]].map((r) => r.map((x) => x * fq)), { up: [0, 1, 0] }));
  const toe = (x0, z0, x1, z1, r) => { const a = ft(x0, 0.0125, z0), c = ft(x1, r * 0.95, z1), b = v3.add(v3.mix(a, c, 0.55), [0, 0.005 * fq, 0]); return S.union(0.003 * fq, S.capsule(a, b, r * 1.05 * fq, r * fq), S.capsule(b, c, r * fq, r * 0.88 * fq)); };
  const TOES = [[-0.004, 0.078, -0.008, 0.112, 0.0076], [0.01, 0.079, 0.012, 0.114, 0.0076], [0.021, 0.074, 0.028, 0.105, 0.0071], [0.029, 0.066, 0.04, 0.091, 0.0062], [-0.014, 0.038, -0.034, 0.072, 0.0092]];
  const foot = S.union(0.006 * fq, footB, ...TOES.map((t) => toe(...t))).inter(S.plane([0, -1, 0], -0.0015 * q), 0.004 * q);
  // —— 尾
  const tail = S.tube([V(0, 0.352, -0.035), ...[1, 2, 3, 4, 5, 6, 7, 8].map((i) => J['tail' + i])], [0.024, 0.02, 0.0165, 0.015, 0.0145, 0.0145, 0.015, 0.0155, 0.01].map((r) => r * w0), { seg: lo ? 14 : 64 });

  const heart = (x, y) => { const ax = Math.abs(x); const lobe = Math.hypot((ax - 0.155) / 0.19, (y - 0.06) / 0.17) - 1, low = Math.hypot(ax / 0.27, (y + 0.17) / 0.255) - 1; return S.smin(lobe, low, 0.35); };
  // —— 毛簇起伏：顺着毛流拉长的噪声，让剪影不光滑；裸皮处归零
  const body = S.union(0.02 * q, head, S.union(0.035 * q, torso, arm.mirrorX(), leg.mirrorX()), tail).add(S.union(0.012 * q, hand, foot).mirrorX(), 0.01 * q);

  // —— 眼：眼球带角膜小凸；uv = 朝前方向的正切投影，画虹膜用
  const eye = S.union(0.004, S.sphere(er), S.ellipsoid([er * 0.62, er * 0.62, er * 0.47], [0, 0, er * 0.548]));
  const eyeUv = (c) => (x, y, z) => { const a = (x - c[0]) / er, b = (y - c[1]) / er, f = z > c[2] ? 1 : 2 / Math.hypot(a, b, 1e-3); return [a * f, b * f]; }; // 前半球为正交投影，后半球推到半径 2 以外
  const tilt = 7, lidO = er + 0.011 * u, lidI = er + 0.0032 * u;
  const lidShell = S.sphere(lidO).sub(S.sphere(lidI));
  // 切口朝外眼角斜下去：睁着时眼尾温柔地垂一点，闭上时外眼角不露白（眼睑绕头的 X 轴转，而眼眶朝外偏 14°，外侧要多留一截）
  const nU = v3.norm([-0.2, -Math.cos(0.72), Math.sin(0.72)]), nD = v3.norm([-0.16, Math.cos(0.66), Math.sin(0.66)]), hU = er * 0.05, hD = er * 0.05;
  const lidU = lidShell.inter(S.plane(nU, hU), 0.0012 * q).inter(S.plane([0, 0, -1], er * 0.9)), lidD = S.sphere(lidO + 0.0022 * u).sub(S.sphere(lidI)).inter(S.plane(nD, hD), 0.0012 * q).inter(S.plane([0, 0, -1], er * 0.35));
  const side = (s, m) => { const e = s.rot(0, 14, tilt).at(eyeL); return m > 0 ? e : new S.SDF((g, x, y, z) => e.gen(g, g.v(`-${x}`), y, z), [[-e.bb[1][0], e.bb[0][1], e.bb[0][2]], [-e.bb[0][0], e.bb[1][1], e.bb[1][2]]]); };

  const lidM = S.rotMat([0, 14, tilt]), edge = (m, n, hh) => (x, y, z) => { const p = [x * m - eyeL[0], y - eyeL[1], z - eyeL[2]], e = [0, 1, 2].map((i) => lidM[i] * p[0] + lidM[3 + i] * p[1] + lidM[6 + i] * p[2]); return 1 - sstep(0.002 * q, 0.0052 * q, hh - v3.dot(e, n)); }; // 睑缘一线深色

  // —— 齿与舌
  const arch = (y, r) => S.tube([h(-0.092, y, 0.235), h(-0.068, y, 0.3), h(0, y, 0.336), h(0.068, y, 0.3), h(0.092, y, 0.235)], [[r * u, r * 1.6 * u]], { up: [0, 1, 0] });
  const teethU = arch(-0.262, 0.014), teethD = arch(-0.33, 0.012), tongue = S.tube([h(0, -0.335, 0.12), h(0, -0.318, 0.21), h(0, -0.326, 0.31)], [[0.06 * u, 0.03 * u], [0.065 * u, 0.022 * u], [0.04 * u, 0.012 * u]]);

  // —— 遮罩
  const cav = [0.12, 0.06, 0.13], mouthIn = (X, Y, Z) => Math.hypot(X / cav[0], (Y + 0.29) / cav[1], (Z - 0.225) / cav[2]) < 1.15 || (Math.abs(X) < W * 1.02 && Math.abs(Y - seamY(X)) < 0.009 && Z > 0.1 && Z < 0.412 - X * X * 4.4); // 口腔内壁：m1=0 且 m2=1，材质据此染成暗红
  // 脸上那颗“桃心”的边界由材质按 meta.cy/u 逐像素再算一遍（bodyMat 的 heart 选项），网格上只留个宽松的底，边缘才不会露三角
  const m1 = (x, y, z, n) => {
    const X = x / u, Y = (y - cy) / u, Z = z / u; let f = 1; if (mouthIn(X, Y, Z)) return 0;
    if (y > cy - 0.5 * u) f = Math.min(f, 1 - (1 - (lo ? sstep(-0.12, 0.12, heart(X, Y)) : sstep(-0.34, -0.14, heart(X, Y)))) * sstep(0.1, 0.2, Z));
    if (Math.abs(X) > 0.4 && Y > -0.2 && Y < 0.26 && n[2] > -0.1) f = Math.min(f, sstep(0.1, -0.2, n[2]) + (1 - sstep(0.43, 0.47, Math.abs(X))));
    const ax = [Math.abs(x), y, z], a = v3.dot(v3.sub(ax, W0), dir) / kk; if (Math.abs(x) > W0[0] - 0.02 * q) { const pal = v3.dot([x < 0 ? -n[0] : n[0], n[1], n[2]], pn); f = Math.min(f, 1 - sstep(-0.6, 0.4, a) * sstep(-0.5, 0.5, pal), 1 - sstep(-0.2, 0.9, a)); } // 腕上两三厘米里慢慢稀下去，掌心那面先稀；一刀切就成了手套口
    if (y < 0.045 * q) f = Math.min(f, 1 - sstep(0.03 * q, 0.06 * q, z - F[2]), sstep(0.004 * q, 0.012 * q, y));
    return clamp(f);
  };
  // 手上的红润：指腹、指节背面、掌根的软垫。孩子的手就红在这几处
  const G2 = (p, c, r) => Math.exp(-((p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2) / (r * r)), mkHot = (FG) => [...FG.flatMap((F1) => [[fp(F1, 1), 0.0085, 0.5], [v3.add(fp(F1, 0.46), pn, -F1[3] * q), 0.0055, 0.3], [v3.add(fp(F1, 0.02), pn, -0.007 * q), 0.0075, 0.3]]), [TH[3], 0.009, 0.5], [hp(0.36, 0.36, 0.26), 0.014, 0.32], [hp(0.36, -0.28, 0.24), 0.012, 0.3], [hp(0.79, 0, 0.26), 0.012, 0.25]], HOT = mkHot(FING), HOTN = mkHot(FINGN);
  const handRed = (p, L = HOT) => { let v = 0; for (const [c, r, k] of L) v += k * G2(p, c, r * q); return Math.min(0.62, v); };
  const m2 = (x, y, z, n) => { if (Math.abs(x) > W0[0] + 0.12 * kk && y < W0[1] + 0.02 * q) return handRed([Math.abs(x), y, z]); const X = x / u, Y = (y - cy) / u, Z = z / u; if (y > cy - 0.5 * u && mouthIn(X, Y, Z)) return 1; if (y > cy - 0.5 * u) { const hh = heart(X, Y), g = (a, b, r) => Math.exp(-((Math.abs(X) - a) ** 2 + (Y - b) ** 2) / (r * r)); const pale = 0.82 * Math.max(1 - sstep(0.05, 0.5, hh), 0) * sstep(-0.1, 0.2, Z), kk2 = sstep(-0.16, 0.02, hh); if (hh < 0.02 && Z > 0.1) return pale * kk2 + (1 - kk2) * Math.min(0.8, 0.55 * g(0.23, -0.15, 0.1) + 0.6 * g(0, -0.11, 0.07) + 0.75 * g(0, -0.3, 0.05) + 0.6 * g(0.09, -0.285, 0.05) + 0.35 * g(0.16, 0.17, 0.08)); return pale; } if (z < -0.05 * q) return 0; const belly = sstep(0.0, 0.7, n[2]) * (1 - sstep(0.04 * w0, 0.085 * w0, Math.abs(x))) * sstep(Yb(0.35), Yb(0.4), y); return clamp(belly); };

  // —— 蒙皮：身体热扩散，脸上用 faceSkin；头部以上只认 head
  const face = faceSkin(J, { mouth: { y: cy - 0.292 * u, z: 0.42 * u, w: W * u }, gap: (x) => cy + seamY(x / u) * u, back: 0.02 * u, soft: 0.1 * u, low: cy - 0.52 * u });
  const headW = (y, z) => sstep(cy - 0.6 * u, cy - 0.4 * u, y + Math.max(0, z) * 0.35);
  const over = (x, y, z) => { const k = headW(y, z); if ((Math.abs(x) > 0.16 * q && y < cy - 0.35 * u) || z < -0.56 * u) return null; /* 脑后那条是尾巴，归尾骨 */ if (k <= 0) return null; const o = face(x, y, z); let s = 0; for (const b in o) s += o[b]; o.head = 1 - s; for (const b in o) o[b] *= k; return o; };
  // 嘴角单独多给三角：那里两片唇叠成一道细缝，网格一粗就冒出又长又歪的三角，落霜或迎光时是嘴角上一粒白牙
  const cornerBox = (x, y, z) => { const X = Math.abs(x) / u; return X > 0.085 && X < 0.185 && Math.abs((y - cy) / u - seamY(X)) < 0.045 && z > 0.12 * u ? 1 : 0; };
  const faceBox = (x, y, z) => (y > cy - 0.46 * u && y < cy + 0.3 * u && z > 0.03 * u && Math.abs(x) < 0.34 * u ? 1 : 0), earBox = (x, y, z) => ((Math.abs(x) > 0.42 * u && y > cy - 0.2 * u) || y > cy + 0.46 * u ? 1 : 0), handBox = (x, y, z) => (Math.abs(x) > W0[0] - 0.01 * q || (y < 0.05 * q && z > -0.03 * q) ? 1 : 0);

  // 特写手的蒙皮：食指只认食指骨，后三根认共用的那根（中指掺一点食指）。热扩散会让中指跟着食指一起弯，捏的时候三根叠成一团
  const fineSkin = (x, y, z) => { const m = x < 0 ? 'R' : 'L', p = [Math.abs(x), y, z], a = v3.dot(v3.sub(p, W0), dir) / kk; if (a < 0.55) return null; let bi = 0, bd = 1e9, tAt = 0; FINGN.forEach((F1, i) => { for (let t = 0; t <= 1.001; t += 0.05) { const d = v3.dist(p, fp(F1, t)); if (d < bd) { bd = d; bi = i; tAt = t; } } }); let td = 1e9; for (const T of S.spline(TH, 12)) td = Math.min(td, v3.dist(p, T)); if (td < bd * 0.95) return null;
    const k0 = sstep(0.58, 0.82, a) * sstep(0.95, 1.4, td / bd), k1 = sstep(0.8, 1.14, a) * (1 - 0.92 * sstep(1.1, 1.38, bd / (FINGN[bi][3] * q))) /* 指蹼跟着手掌走，不跟手指 */, k2 = sstep(1.24, 1.52, a), o = { ['hand' + m]: (1 - k1) * k0 }, put = (b, w) => { o[b + m + '1'] = (o[b + m + '1'] || 0) + w * k0 * k1 * (1 - k2); o[b + m + '2'] = (o[b + m + '2'] || 0) + w * k0 * k1 * k2; }; const near = (i) => { let d = 1e9; for (let t = 0; t <= 0.6; t += 0.05) d = Math.min(d, v3.dist(p, fp(FINGN[i], t))); return d; }; const gi = 1 - sstep(-0.0045 * q, 0.0045 * q, near(0) - near(1)) /* 食指中指之间的蹼：两边各让一半，不然一屈就翻出一片皮 */, wi = bi === 0 ? Math.max(gi, sstep(0.3, 0.6, tAt)) : bi === 1 ? 0.2 + 0.8 * gi * (1 - sstep(0.3, 0.6, tAt)) : 0; put('index', wi); put('fing', 1 - wi); return o; };
  // —— 指甲：每个指尖背面一片小盾，贴着肉长
  const nail = (a, b, back, r) => { const d = v3.norm(v3.sub(b, a)), n = v3.norm(v3.add(back, d, -v3.dot(back, d))), c = v3.add(v3.add(b, n, r * 0.62), d, r * 0.12); return S.tube([v3.add(c, d, -r * 0.7), v3.add(c, d, r * 0.75)], [[r * 0.62, r * 0.3], [r * 0.55, r * 0.22]], { up: n }); };
  // 手指甲：把指肚略微吹大一圈，只留背面一小片圆头圆脑的，这样甲面跟着手指弯，贴着肉、不出指尖
  const shield = (skin, tip, d, back, r, w = 0.6) => { const n = v3.norm(v3.add(back, d, -v3.dot(back, d))), at = (k) => v3.add(v3.add(tip, d, r * k), n, r * 0.95); return skin.round(0.0004 * q).inter(S.tube([at(-1.35), at(-1.05), at(-0.45), at(0.0), at(0.24)], [[w * 0.5, 0.75], [w * 0.92, 0.75], [w, 0.75], [w * 0.86, 0.75], [w * 0.45, 0.75]].map(([x, t]) => [x * r, t * r]), { up: n, seg: 14 }), 0.0005 * q); };
  const fnail = (F1) => { const a = fp(F1, 0.86), b = fp(F1, 1), r = F1[3] * q * 0.76; return shield(hand, b, v3.norm(v3.sub(b, a)), up, r); };
  const nails = S.union(0, ...FING.map(fnail), shield(hand, TH[3], v3.norm(v3.sub(TH[3], TH[2])), v3.norm(thBack), 0.0069 * q, 0.64), ...TOES.map(([x0, z0, x1, z1, r]) => { const c = ft(x1, r * 0.95, z1); return nail(v3.add(v3.mix(ft(x0, 0.0125, z0), c, 0.55), [0, 0.005 * fq, 0]), c, [0, 1, 0], r * 0.88 * fq); })).mirrorX();
  // —— 特写手（只有左手，右手在浏览器里镜像）：腕子往上一截到指尖，单独一张细网格，镜头点名时换上（hou.js 的 coat）
  const fineHand = lo ? null : () => { const { hand: h1, plates } = mkHand(FINGN, true), whole = arm.add(h1, 0.01 * q), cut = v3.add(W0, dir, -0.42 * kk), n = v3.mul(dir, -1); return { sdf: whole.inter(S.plane(n, v3.dot(n, cut)), 0.0004 * q), whole, plates }; };

  // —— 毛皮：只含毛区的低面数一层，给壳层毛用。m1 = 毛长（头顶、颊、胸、尾梢长，四肢短，靠近裸皮渐短），m2 同身体
  const furLen = (x, y, z, n) => { const f = m1(x, y, z, n); if (f < 0.06) return 0; const X = Math.abs(x) / u, Y = (y - cy) / u, Z = z / u; let l = 0.62; if (Y > -0.55 && Z > -0.56 && X < 0.6) l = X > 0.4 && Y > -0.2 && Y < 0.28 && Z < 0.12 ? 0.42 : 0.5 + 0.4 * sstep(0.1, 0.5, Y) + 0.42 * sstep(0.2, 0.42, X) * sstep(0.05, -0.2, Y) + 0.12 * sstep(0, -0.3, Z); else if (z < -0.1 * q) l = 0.72; else if (Math.abs(x) < 0.09 * w0 && y > Yb(0.34)) l = 0.72 + 0.28 * sstep(Yb(0.46), Yb(0.55), y) * sstep(0, 0.5, n[2]); else if (y < 0.05 * q) l = 0.35; if (Math.abs(x) > W0[0] - 1.4 * kk && y > 0.2 * q) l *= 1 - 0.72 * sstep(-1.15, 0.3, v3.dot(v3.sub([Math.abs(x), y, z], W0), dir) / kk); /* 毛也一路短下去 */ return clamp(l * sstep(0.02, 0.75, f)); };
  if (lo) return { H, joints: J, meta: { eyeR: er, heads, u, cy }, body, eye, side, lidU, lidD, m1, m2, over, faceBox, earBox, handBox, furLen, q };
  const pelt = () => { const m = M.simplify(M.polygonize(body, { voxel: 0.0026 * q * (fast ? 1.4 : 1) }), Math.round((opt.peltTris || 11000) * 1.08), { dense: [{ at: (x, y, z) => (y > cy - 0.5 * u && z > -0.56 * u && Math.abs(x) < 0.6 * u ? 1 : 0), tris: Math.round((opt.peltTris || 11000) * 0.2) }, { at: (x, y, z) => { const X = x / u, Y = (y - cy) / u; return z > 0.06 * u && Y > -0.5 && Y < 0.4 && Math.abs(heart(X, Y)) < 0.2 ? 1 : 0; }, tris: Math.round((opt.peltTris || 11000) * 0.16) }, { at: (x) => (Math.abs(x) > W0[0] - 1.1 * kk ? 1 : 0), tris: Math.round((opt.peltTris || 11000) * 0.13) }] }), o = M.normals(m, body, { eps: 0.0014 * q, crease: 180 }), P = o.pos, keep = []; const ok = new Uint8Array(P.length / 3).map((_, i) => (m1(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], [o.nrm[i * 3], o.nrm[i * 3 + 1], o.nrm[i * 3 + 2]]) > 0.05 ? 1 : 0)); for (let t = 0; t < o.idx.length; t += 3) if (ok[o.idx[t]] || ok[o.idx[t + 1]] || ok[o.idx[t + 2]]) keep.push(o.idx[t], o.idx[t + 1], o.idx[t + 2]); return { ...o, idx: Uint32Array.from(keep) }; };
  // —— 长毛的根：眉、颊、头顶、下巴、耳缘、胸口各撒一些点，存进 meta.roots，浏览器端据此长出细毛束（[组, 骨, x,y,z, nx,ny,nz, 组内 0..1]）
  const roots = [], root = (g, bone, from, dir, t) => { const o = [from[0] * u, cy + from[1] * u, from[2] * u], p = body.hit(o, v3.norm(dir), 2 * u); if (!p) return; const n = body.normal(p); roots.push([g, bone, ...p, ...n, t].map((v) => (typeof v === 'number' ? +v.toFixed(4) : v))); };
  const hs = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  for (const [s, m] of [['L', 1], ['R', -1]]) {
    for (let i = 0; i < 40; i++) { const t = (i + hs(i, 1) * 0.6) / 40, x = 0.055 + 0.25 * t, y = 0.135 + 0.075 * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.72) + (hs(i, 2) - 0.5) * 0.036; root('brow', 'brow' + s, [m * x, y, 0.9], [0, 0, -1], t); }
    for (let i = 0; i < 70; i++) { const t = hs(i, 3), y = 0.02 - 0.36 * t; root('cheek', 'head', [m * 0.9, y, 0.02 - 0.2 * hs(i, 4) + 0.03 * t], [-m, 0, 0], t); }
    for (let i = 0; i < 30; i++) { const t = hs(i, 5); root('ear', 'head', [m * (0.47 + 0.17 * Math.sin(t * 2.6)) * 1.0, -0.1 + 0.27 * t, -0.9], [0, 0, 1], t); }
  }
  for (let i = 0; i < 90; i++) { const a = hs(i, 6) * 6.283, r = 0.15 * Math.sqrt(hs(i, 7)); root('crown', 'head', [Math.cos(a) * r, 1.2, 0.03 + Math.sin(a) * r * 1.3], [0, -1, 0], hs(i, 8)); }
  for (let i = 0; i < 340; i++) { const x = (hs(i, 9) - 0.5) * 0.42, t = hs(i, 10); root('beard', 'jaw', [x, -0.95, 0.34 - 0.2 * t - x * x * 1.6], [0, 1, 0], t); }
  for (let i = 0; i < 70; i++) { const x = (hs(i, 11) - 0.5) * 0.4, t = hs(i, 12); const p = body.hit([x * w0 * 0.24, Yb(0.575) - 0.05 * yk * t, 0.4 * q], [0, 0, -1], 1); if (p) { const n = body.normal(p); roots.push(['chest', 'chest', ...p, ...n, t].map((v) => (typeof v === 'number' ? +v.toFixed(4) : v))); } }
  // 睫毛根：沿上眼睑切口走一圈，跟着眼睑骨走
  { const lu = v3.sub([1, 0, 0], v3.mul(nU, nU[0])), ax = v3.norm(lu), az = v3.cross(ax, nU), R0 = lidO * 0.99, h0 = hU, rr = Math.sqrt(R0 * R0 - h0 * h0), sz = az[2] > 0 ? 1 : -1; for (let i = 0; i < 22; i++) { const a = -0.1 + 1.5 * ((i + 0.4 * hs(i, 13)) / 21), c0 = v3.add(v3.add(v3.mul(ax, Math.sin(a) * rr), az, Math.cos(a) * rr * sz), nU, h0), L = S.rotMat([0, 14, tilt]), w = [0, 1, 2].map((r) => L[r * 3] * c0[0] + L[r * 3 + 1] * c0[1] + L[r * 3 + 2] * c0[2]), n = v3.norm(w); for (const [s, m] of [['L', 1], ['R', -1]]) roots.push(['lash', 'lidU' + s, eyeL[0] * m + w[0] * m, eyeL[1] + w[1], eyeL[2] + w[2], n[0] * m, n[1], n[2], i / 21].map((v) => (typeof v === 'number' ? +v.toFixed(5) : v))); } }
  const edgeD = (m) => { const f = edge(m, nD, hD); return (x, y, z) => 0.3 * f(x, y, z); };
  const T3 = (n) => Math.round(n * tris);
  const fineParts = () => { const { sdf, whole, plates } = fineHand(); return { handN: { sdf, voxel: 0.00052 * q, tris: 15000, crease: 180, ao: { occluder: whole, dist: 0.02 * q }, occlude: false, m1, m2: (x, y, z) => handRed([Math.abs(x), y, z], HOTN), skin: { from: 'body', over: fineSkin } }, jiaN: { sdf: plates, voxel: 0.0004 * q, tris: 2600, crease: 60, ao: false, occlude: false, skin: { from: 'body', over: fineSkin } } }; };
  return {
    H, joints: J, meta: { eyeR: er, heads, u, cy, roots },
    parts: {
      body: { sdf: body, voxel: 0.0013 * q, tris: T3(34400), dense: [{ at: (x, y, z) => (cornerBox(x, y, z) ? 0 : faceBox(x, y, z)), tris: T3(8600) }, { at: cornerBox, tris: T3(1800) },  { at: earBox, tris: T3(3000) }, { at: handBox, tris: T3(11000) }], m1, m2, skin: { bones: B.all, over } },
      pelt: { mesh: pelt, m1: furLen, m2, skin: { from: 'body' } },
      nails: { sdf: nails, voxel: 0.0007 * q, tris: T3(1400), skin: { from: 'body' }, occlude: false, ao: false },
      ...fineParts(),
      eyeL: { sdf: eye.at(eyeL), voxel: 0.0011 * u / 0.28, tris: 1100, skin: 'eyeL', uv: eyeUv(J.eyeL) },
      eyeR: { sdf: eye.at(J.eyeR), voxel: 0.0011 * u / 0.28, tris: 1100, skin: 'eyeR', uv: eyeUv(J.eyeR) },
      lidUL: { sdf: side(lidU, 1), voxel: 0.0008 * u / 0.28, tris: 900, skin: 'lidUL', ao: false, m1: edge(1, nU, hU) }, lidUR: { sdf: side(lidU, -1), voxel: 0.0008 * u / 0.28, tris: 900, skin: 'lidUR', ao: false, m1: edge(-1, nU, hU) },
      lidDL: { sdf: side(lidD, 1), voxel: 0.0008 * u / 0.28, tris: 700, skin: 'lidDL', ao: false, m1: edgeD(1) }, lidDR: { sdf: side(lidD, -1), voxel: 0.0008 * u / 0.28, tris: 700, skin: 'lidDR', ao: false, m1: edgeD(-1) },
      teethU: { sdf: teethU, voxel: 0.001 * q, tris: 400, skin: 'head' }, teethD: { sdf: teethD, voxel: 0.001 * q, tris: 300, skin: 'jaw' }, tongue: { sdf: tongue, voxel: 0.0012 * q, tris: 400, skin: 'jaw' },
    },
  };
};
export default make();
