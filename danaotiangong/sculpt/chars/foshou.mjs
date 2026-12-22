// 巨掌：一只右手（手长 1 米：腕横纹在原点，中指尖在 y=1；掌心朝 +Z，五指朝 +Y，拇指在 +X）。由导演放大到几十上百米。
// 不用人形骨架：20 根手骨 + 每个关节一根“半骨”（只转一半角度，深弯时指根不塌陷），借用 skeleton.js 的骨名占位存进 .bin，
// 真正的层级与静止标架写在 meta.hand 里，浏览器端 src/cast/foshou.js 自己组骨。
// 部件：skin 皮肉（女娲与如来用） rock 山岩（五行山用，比皮肉略大一圈，从皮下顶出来）
// 另有一份 foshou_tong.mjs（如来那只青铜佛手）：同一副骨、同一个手形，只是指节的箍浅下去、指肚不鼓成球、指甲嵌平、虎口的皮不起棱。凡写着 tong 的地方只对它起作用，星云手、石手用的这一份一毫不变
// 遮罩：skin m1 = 掌侧（掌面、指腹为 1，手背为 0），m2 = 指甲。rock m1 = 石缝，m2 = 台面（长苔、站松）
import { humanoid, BONES } from '../../src/lib/skeleton.js';
import * as S from '../lib/sdf.mjs';
const { v3, sstep, clamp } = S, D = Math.PI / 180;

const col = (x, y, z) => [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; // 三根轴 → 旋转矩阵
const mul = (m, p) => [0, 1, 2].map((i) => m[i * 3] * p[0] + m[i * 3 + 1] * p[1] + m[i * 3 + 2] * p[2]);
const tmul = (m, p) => [0, 1, 2].map((i) => m[i] * p[0] + m[3 + i] * p[1] + m[6 + i] * p[2]);

/** 一根手指。自己的坐标：y 沿指、z 朝指腹、x 朝拇指一侧。L 三节长，r 粗细，curl 静止时每节的弯度（累加） */
function finger({ L, r, curl, thumb, tong }) {
  const A = tong ? 0.45 : 1; // 铜手的褶：磨了多少年，只剩一半深
  const J = [[0, 0, 0]], d = [], n = []; let a = 0; for (let i = 0; i < 3; i++) { a += curl[i] * D; d.push([0, Math.cos(a), Math.sin(a)]); n.push([0, -Math.sin(a), Math.cos(a)]); J.push(v3.add(J[i], d[i], L[i])); }
  const P = (j, t, s = 0, h = 0) => v3.add(v3.add(v3.add(J[j], d[j], t), n[j], h), [s, 0, 0]), T = thumb ? 1.12 : 1;
  let f = S.tube([P(0, -1.2 * r), P(0, 0), P(0, L[0] * 0.5), P(1, 0), P(1, L[1] * 0.5), P(2, 0), P(2, L[2] * 0.48), P(2, L[2] - r * 0.62)],
    (tong ? (thumb ? [[1.1, 1.1], [1.08, 1.08], [0.99, 0.99], [1.0, 0.95], [0.95, 0.88], [0.98, 0.8], [0.9, 0.66], [0.6, 0.46]] : [[1.02, 1], [1.02, 1.02], [0.95, 0.93], [0.96, 0.91], [0.9, 0.83], [0.87, 0.77], [0.79, 0.65], [0.54, 0.45]]) : thumb ? [[1.1, 1.1], [1.1, 1.1], [0.95, 0.95], [1.05, 0.98], [0.93, 0.86], [1.06, 0.8], [1.0, 0.68], [0.66, 0.5]] : [[1.02, 1], [1.02, 1.02], [0.92, 0.9], [0.99, 0.92], [0.86, 0.79], [0.88, 0.75], [0.84, 0.66], [0.6, 0.5]]).map((q) => [q[0] * r, q[1] * r]), { up: [0, 0, 1], seg: 56 });
  const tilt = (j) => [Math.atan2(d[j][2], d[j][1]) / D, 0, 0];
  if (!thumb) f = f.add(S.ellipsoid([0.8 * r, L[0] * 0.37, 0.62 * r], P(0, L[0] * 0.5, 0, 0.46 * r), tilt(0)), 0.35 * r);
  f = f.add(S.ellipsoid([0.74 * r * T, L[1] * 0.38, 0.56 * r], P(1, L[1] * 0.5, 0, 0.4 * r), tilt(1)), 0.35 * r)
    .add(tong ? S.ellipsoid([0.74 * r * T, L[2] * 0.47, 0.55 * r], P(2, L[2] * 0.48, 0, 0.2 * r), tilt(2)) : S.ellipsoid([0.8 * r * T, L[2] * 0.42, 0.62 * r], P(2, L[2] * 0.53, 0, 0.24 * r), tilt(2)), (tong ? 0.5 : 0.35) * r);
  // 掌侧横纹：弯曲处两道，指腹之间收一点腰
  const across = (j, t, w, h, bow = 0) => [-1, -0.6, 0, 0.6, 1].map((s) => P(j, t + bow * (1 - s * s) * r, s * w * r, h * r * (1 - 0.55 * s * s)));
  const crease = (j, t, w, amp, bow) => { f = f.stroke(across(j, t, 0.92 * T, 1.0, bow), w * r, amp * r * A, { sharp: !tong, taper: 0.3 }); };
  if (!thumb) { f = f.stroke(across(1, 0, 0.9, 1), 0.42 * r, -0.07 * r * A, { taper: 0.4 }); crease(1, -0.13 * r, 0.21, -0.125, 0.07); crease(1, 0.19 * r, 0.16, -0.075, 0.05); }
  f = f.stroke(across(2, 0, 0.9 * T, 1), 0.36 * r, -0.06 * r * A, { taper: 0.4 }); crease(2, 0, 0.2, -0.12, 0.07); if (thumb) crease(2, -0.3 * r, 0.12, -0.07, 0.05); else crease(2, 0.24 * r, 0.1, -0.05, 0.03);
  // 背侧关节：骨点略鼓，几道半月褶
  for (const [j, k] of thumb ? [[2, 1]] : [[1, 1], [2, 0.6]]) { f = f.push(P(j, 0, 0, -0.95 * r), [0.75 * r, 0.62 * r, 0.6 * r], 0.075 * r * k * A); for (const [t, w, b] of [[-0.34, 0.5, -0.16], [-0.12, 0.66, -0.07], [0.1, 0.66, 0.07], [0.32, 0.5, 0.16]]) f = f.stroke([-1, -0.5, 0, 0.5, 1].map((s) => P(j, (t + b * (1 - s * s)) * r, s * w * r, -(1 - 0.35 * s * s) * r)), 0.115 * r, -0.075 * r * k * A, { sharp: true, taper: 0.45 }); }
  // 指甲：略拱的甲片嵌在末节背面，后缘一道甲褶，两侧甲沟
  const FE = 1.40; // 铜手的指甲前缘：越过指肚一线，底下贴着肉、不留缝。从指尖、从侧面看过去，认得出是手指全靠这一道檐
  const nc = tong ? 0.6 : 0.66, c = P(2, L[2] * nc, 0, 0), hw = 0.56 * r * (thumb ? 1.28 : 1), hl = L[2] * (tong ? 0.27 : thumb ? 0.33 : 0.31), out = [[-hw, -hl * 0.55], [-hw * 0.72, -hl * 0.95], [0, -hl * 1.05], [hw * 0.72, -hl * 0.95], [hw, -hl * 0.55], ...(tong ? [[hw, hl * 0.6], [hw * 0.74, hl * 1.25], [0, hl * FE], [-hw * 0.74, hl * 1.25], [-hw, hl * 0.6]] : [[hw * 1.0, hl * 0.45], [hw * 0.68, hl * 0.95], [0, hl * 1.12], [-hw * 0.68, hl * 0.95], [-hw, hl * 0.45]])];
  const rx = tilt(2), nailE = S.ellipsoid(tong ? [0.94 * r * T, L[2] * 0.68, (thumb ? 0.72 : 0.68) * r] : [0.98 * r * T, L[2] * 0.86, 0.685 * r], P(2, L[2] * 0.5, 0, 0.015 * r), rx), plate0 = nailE.inter(S.extrude(out, 1.0 * r, { smooth: true, round: 0.05 * r }).rot(...rx).at(P(2, L[2] * nc, 0, -0.75 * r)), 0.04 * r),
    plate = tong ? plate0.sub(S.ellipsoid([0.94 * r * T, L[2] * 0.58, (thumb ? 0.48 : 0.44) * r], P(2, L[2] * 0.5, 0, 0.015 * r), rx), 0.03 * r) : plate0;
  const rimL = (k, z = -0.7) => S.spline(out.map(([x, y]) => P(2, L[2] * nc + y * k, x * k, z * r)), 24, true).map((p) => p);
  f = f.push(P(2, L[2] * nc - hl * 1.32, 0, -0.68 * r), [hw * 1.15, 0.3 * r, 0.3 * r], 0.05 * r * A).add(plate, (tong ? 0.14 : 0.02) * r); const ring = rimL(1.05); ring.push(ring[0]); f = f.stroke(ring.slice(0, 15), 0.105 * r, -0.075 * r * (tong ? 0.6 : 1), { sharp: true, taper: 0.06, snap: true }).stroke(ring.slice(13), 0.105 * r, -0.075 * r * (tong ? 0.6 : 1), { sharp: true, taper: 0.06, snap: true });
  const nail = (p) => { const q = v3.sub(p, c), y = v3.dot(q, d[2]), h = v3.dot(q, n[2]); return (1 - sstep(0.9, 1.04, Math.max(Math.abs(q[0]) / hw, tong && y > 0 ? y / (hl * FE * 1.06) : Math.abs(y) / hl))) * sstep(0.1 * r, -0.2 * r, h); };
  return { f, J, d, n, r, L, nail };
}

export default ({ fast, tong = false } = {}) => {
  // —— 五指安放：指根坐标、朝向（外展角）、绕自身轴的拧转
  const F = {
    index: { at: [0.152, 0.492, -0.004], yaw: -5.5, roll: 4, L: [0.222, 0.136, 0.104], r: 0.0475, curl: [3, 6, 4] },
    mid: { at: [0.045, 0.508, -0.016], yaw: -0.5, roll: 0, L: [0.238, 0.152, 0.108], r: 0.0485, curl: [2, 6, 4] },
    ring: { at: [-0.06, 0.486, -0.012], yaw: 4.8, roll: -4, L: [0.224, 0.146, 0.106], r: 0.0455, curl: [4, 7, 4] },
    pinky: { at: [-0.152, 0.44, 0.006], yaw: 12, roll: -10, L: [0.176, 0.108, 0.094], r: 0.0395, curl: [6, 8, 5] },
  };
  const fr = {}; for (const k in F) { const q = F[k], m = S.rotMat([0, 0, q.yaw]), R = S.rotMat([0, q.roll, 0]), g = finger({ ...q, tong }), M = col(mul(m, [R[0], R[3], R[6]]), mul(m, [0, 1, 0]), mul(m, [R[2], R[5], R[8]])); fr[k] = { ...g, M, at: q.at }; }
  { // 拇指：三节从腕掌关节算起，指腹斜对食指
    const y = v3.norm([0.6, 0.8, 0.14]), z0 = [-0.6, 0.28, 0.76], z = v3.norm(v3.add(z0, y, -v3.dot(z0, y))), x = v3.cross(y, z); fr.thumb = { ...finger({ L: [0.262, 0.172, 0.142], r: 0.053, curl: [0, -3, -6], thumb: true, tong }), M: col(x, y, z), at: [0.112, 0.082, 0.03] };
  }
  const W = (k, p) => v3.add(mul(fr[k].M, p), fr[k].at), inv = (k, p) => tmul(fr[k].M, v3.sub(p, fr[k].at));
  const fj = (k) => fr[k].J.map((p) => W(k, p));

  // —— 掌
  const mc = (k, c0, r0, r1) => { const A = fr[k].at; return S.tube([c0, v3.add(v3.mix(c0, A, 0.5), [0, 0, -0.006]), A], [r0, r0 * 0.5 + r1 * 0.5, r1]); };
  let palm = S.union(0.05, mc('index', [0.062, 0.05, -0.004], 0.056, 0.05), mc('mid', [0.02, 0.05, -0.012], 0.058, 0.052), mc('ring', [-0.028, 0.05, -0.01], 0.056, 0.049), mc('pinky', [-0.066, 0.05, 0.002], 0.05, 0.044));
  const arm = S.tube([[0, 0.09, 0.004], [0, 0, 0], [0, -0.09, -0.004], [0, -0.24, -0.006], [0, -0.42, -0.004], [0, -0.56, 0]], [[0.122, 0.07], [0.115, 0.074], [0.118, 0.08], [0.138, 0.096], [0.162, 0.118], [0.175, 0.13]], { up: [0, 0, 1], seg: 40 });
  palm = palm.add(arm, 0.06);
  const TJ = fj('thumb');
  palm = palm.add(S.ellipsoid([0.078, 0.158, 0.066], [0.128, 0.175, 0.05], [6, 0, -30]), 0.055) // 大鱼际
    .add(S.ellipsoid([0.058, 0.165, 0.055], [-0.112, 0.2, 0.034], [0, 0, 6]), 0.055) // 小鱼际
    .add(S.tube([[0.176, 0.40, 0.03], [0.05, 0.42, 0.026], [-0.07, 0.405, 0.026], [-0.158, 0.36, 0.028]], [0.04, 0.042, 0.04, 0.036]), 0.05); // 指根一道肉棱
  // 虎口：拇指与食指之间一张会弯的皮
  palm = palm.add(S.tube([v3.mix(TJ[0], TJ[1], tong ? 0.46 : 0.62), [0.2, 0.31, 0.03], [0.168, 0.41, 0.006]], tong ? [[0.038, 0.034], [0.046, 0.028], [0.046, 0.034]] : [[0.05, 0.042], [0.052, 0.03], [0.05, 0.036]], { up: [1, -0.6, 0], seg: 16 }), 0.055);
  const place = (k) => fr[k].f.rot(fr[k].M).at(fr[k].at);
  let hand = S.union(0.006, place('index'), place('mid'), place('ring'), place('pinky')).add(palm, 0.03).add(place('thumb'), 0.04);
  // 指根之间的指蹼与掌侧肉垫
  const web = (a, b, y, z, r) => S.ellipsoid([r, 0.03, 0.036], [(W(a, [0, 0.05, 0])[0] + W(b, [0, 0.05, 0])[0]) / 2, y, z]);
  hand = hand.add(S.union(0, web('index', 'mid', 0.548, 0.0, 0.026), web('mid', 'ring', 0.545, -0.004, 0.026), web('ring', 'pinky', 0.508, 0.002, 0.026)), 0.026);
  hand = hand.push([0.1, 0.505, 0.055], [0.045, 0.05, 0.05], 0.011).push([-0.008, 0.5, 0.05], [0.045, 0.05, 0.05], 0.011).push([-0.112, 0.465, 0.05], [0.042, 0.05, 0.05], 0.01);
  hand = hand.push([0.0, 0.29, 0.075], [0.11, 0.14, 0.09], -0.026); // 掌心窝
  hand = hand.push([0.152, 0.49, -0.055], [0.05, 0.05, 0.05], 0.013).push([0.045, 0.507, -0.068], [0.05, 0.05, 0.05], 0.016).push([-0.06, 0.485, -0.06], [0.048, 0.05, 0.05], 0.013).push([-0.152, 0.44, -0.04], [0.042, 0.045, 0.045], 0.012);
  for (const [x, y] of [[0.1, 0.49], [-0.006, 0.49], [-0.107, 0.455]]) hand = hand.push([x, y, -0.05], [0.034, 0.07, 0.045], -0.0075); // 掌骨头之间的凹
  // 手背：伸肌腱从腕扇开，两三根青筋
  const tend = (a, b, w, amp) => { hand = hand.stroke([a, v3.add(v3.mix(a, b, 0.5), [0, 0, -0.004]), b], w, amp, { taper: 0.35 }); };
  tend([0.03, 0.06, -0.09], [0.146, 0.45, -0.07], 0.022, 0.0045); tend([0.012, 0.05, -0.09], [0.043, 0.465, -0.08], 0.023, 0.0055); tend([-0.008, 0.05, -0.09], [-0.056, 0.445, -0.075], 0.022, 0.0048); tend([-0.03, 0.06, -0.08], [-0.142, 0.405, -0.055], 0.019, 0.004);
  hand = hand.stroke([[-0.09, 0.03, -0.07], [-0.075, 0.14, -0.08], [-0.1, 0.24, -0.075], [-0.1, 0.35, -0.07], [-0.108, 0.43, -0.06]], 0.014, 0.0028, { taper: 0.3 }).stroke([[-0.1, 0.24, -0.075], [-0.04, 0.29, -0.08], [-0.008, 0.37, -0.08], [-0.004, 0.44, -0.07]], 0.013, 0.0024, { taper: 0.3 }).stroke([[0.095, 0.1, -0.07], [0.085, 0.21, -0.08], [0.1, 0.31, -0.075], [0.1, 0.42, -0.07]], 0.013, 0.0024, { taper: 0.3 });
  // 掌纹：感情线、智慧线、生命线、浅浅的命运线；再加几道碎纹（铜手不要：远看是掌上几点脏）
  const line = (p, w, amp, o) => { hand = hand.stroke(p.map((q) => [q[0], q[1], q[2] ?? 0.09]), w, amp * (tong ? (amp < -0.0099 ? 0.7 : 0.4) : 1), { sharp: true, taper: 0.28, ...o }); };
  line([[-0.205, 0.372, 0.03], [-0.155, 0.385, 0.075], [-0.08, 0.392], [0.0, 0.412], [0.062, 0.45], [0.09, 0.492, 0.07]], 0.0155, -0.0115);
  line([[0.212, 0.392, 0.05], [0.13, 0.378], [0.05, 0.348], [-0.04, 0.31], [-0.12, 0.262]], 0.0155, -0.011);
  line([[0.21, 0.382, 0.05], [0.135, 0.36], [0.072, 0.305], [0.034, 0.225], [0.03, 0.135], [0.055, 0.045]], 0.0165, -0.0125);
  line([[-0.012, 0.09], [-0.004, 0.2], [0.012, 0.31], [0.03, 0.43]], 0.012, -0.005);
  if (!tong) for (const [a, b] of [[[0.1, 0.27], [0.16, 0.18]], [[0.075, 0.2], [0.13, 0.1]], [[-0.07, 0.24], [-0.15, 0.18]], [[-0.06, 0.17], [-0.13, 0.12]], [[-0.02, 0.36], [-0.05, 0.33]], [[0.115, 0.43], [0.15, 0.40]]]) line([a, [(a[0] + b[0]) / 2 + 0.006, (a[1] + b[1]) / 2 + 0.006], b], 0.011, -0.003);
  // 指根横纹、腕横纹
  const fc = (k, t, w, amp) => { const r = fr[k].r; hand = hand.stroke([-0.95, -0.5, 0, 0.5, 0.95].map((s) => W(k, [s * r, t - 0.006 * (1 - s * s), r * (1.35 - 0.5 * s * s)])), w, amp * (tong ? 0.5 : 1), { sharp: true, taper: 0.3 }); };
  fc('index', 0.074, 0.01, -0.0085); fc('mid', 0.066, 0.01, -0.0085); fc('mid', 0.08, 0.007, -0.0045); fc('ring', 0.07, 0.01, -0.0085); fc('ring', 0.083, 0.007, -0.0045); fc('pinky', 0.07, 0.009, -0.0075);
  line([[-0.108, 0.002, 0.03], [-0.05, -0.006, 0.08], [0.02, -0.004, 0.08], [0.1, 0.012, 0.04]], 0.0105, -0.009); line([[-0.1, -0.022, 0.03], [-0.04, -0.03, 0.08], [0.03, -0.028, 0.08], [0.095, -0.014, 0.04]], 0.008, -0.005);

  // —— 山岩：同一只手的体量，外扩一圈再按岩块错动、开裂。整块岩面是平的（每个泰森单元一张斜面），缝是黑的
  const hsh = (i, j, k, s) => { let n = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k, 1440662683) ^ Math.imul(s, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const cell = (x, y, z, s, out) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let a = 9, b = 9, ia = 0, ja = 0, ka = 0, cx = 0, cy = 0, cz = 0; for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const I = X + i, Q = Y + j, K = Z + k, px = I + hsh(I, Q, K, s) - x, py = Q + hsh(I, Q, K, s + 1) - y, pz = K + hsh(I, Q, K, s + 2) - z, d = px * px + py * py + pz * pz; if (d < a) { b = a; a = d; ia = I; ja = Q; ka = K; cx = px; cy = py; cz = pz; } else if (d < b) b = d; } out.e = Math.sqrt(b) - Math.sqrt(a); out.h = hsh(ia, ja, ka, s + 5) - 0.5; out.t = -(cx * (hsh(ia, ja, ka, s + 6) - 0.5) + cy * (hsh(ia, ja, ka, s + 7) - 0.5) + cz * (hsh(ia, ja, ka, s + 8) - 0.5)); return out; };
  // 岩理顺着山势走：手指上是竖劈的石柱（沿指），掌上是悬山的直皴（沿掌背方向，合拢后就是竖直的）
  const c1 = {}, c2 = {}, ax3 = Object.fromEntries(Object.entries(fr).map(([k, g]) => [k, g]));
  const rockD = (x, y, z) => {
    let a = x, t = y, b = z, g = 1; const tl = inv('thumb', [x, y, z]); if (tl[1] > 0.17 && Math.hypot(tl[0], tl[2]) < 0.15 && x > 0.14) { a = tl[0] + 3; t = tl[1]; b = tl[2]; } else if (y < 0.5 - Math.abs(z) * 0.3 || z < -0.13) { t = z + 7; b = y; g = 1.25; }
    const w = S.noise(x * 8, y * 8, z * 8) * 0.014, w2 = S.noise(x * 6 + 9, y * 6, z * 6) * 0.03; a += w; b -= w; const tt = t + w2; cell(a * 15, tt * 3.4, b * 15, 3, c1); cell(a * 40, tt * 10, b * 40, 11, c2);
    const e1 = sstep(0.0, 0.17, c1.e), e2 = sstep(0.0, 0.22, c2.e), ly = tt * 15 + c1.h * 5 + S.noise(x * 13, y * 13, z * 13) * 0.5, li = Math.floor(ly), lf = ly - li, bed = (hsh(li, 5, 1, 9) - 0.5) * 0.009 - 0.0035 * (1 - sstep(0, 0.1, Math.min(lf, 1 - lf)));
    return g * (0.003 + e1 * (c1.h * 0.027 + c1.t * 0.016) - (1 - e1) * 0.013 + (e2 * (c2.h * 0.008 + c2.t * 0.006) - (1 - e2) * 0.0045) * (0.4 + 0.6 * e1) + bed);
  };
  let rk = hand.sub(S.plane([0, 1, 0], -0.02), 0.09);
  // 指尖削成峰：每指顶上几块斜插的石；指节处横出石台；掌背（掌心朝上时的山底）垂下一簇倒悬的石根
  const crag = [], R0 = S.rng(7); for (const k of ['thumb', 'index', 'mid', 'ring', 'pinky']) { const g = fr[k], P = (j, t, s, h) => W(k, v3.add(v3.add(v3.add(g.J[j], g.d[j], t), g.n[j], h), [s, 0, 0])), r = g.r, tl = k === 'mid' ? 1.35 : k === 'thumb' ? 1.0 : 1.1;
    crag.push(S.tube([P(1, g.L[1] * 0.7, 0, -0.15 * r), P(2, g.L[2] * 0.6, 0, -0.2 * r), P(2, g.L[2] + r * tl, 0.12 * r, -0.3 * r)], [r * 1.0, r * 0.84, r * 0.1]), S.tube([P(2, 0, r * 0.5, 0.1 * r), P(2, g.L[2] * 0.7, r * 0.66, 0), P(2, g.L[2] + r * 0.35, r * 0.62, 0)], [r * 0.52, r * 0.4, r * 0.08]), S.tube([P(1, g.L[1] * 0.6, -r * 0.5, -0.1 * r), P(2, g.L[2] * 0.4, -r * 0.74, -0.1 * r), P(2, g.L[2] * 0.95, -r * 0.7, -0.1 * r)], [r * 0.55, r * 0.4, r * 0.08]));
    crag.push(S.tube([P(0, g.L[0] * 0.55, 0, -0.5 * r), P(1, -0.1 * r, r * 0.25 * (R0() - 0.5), -0.62 * r), P(1, r * 0.95, r * 0.5 * (R0() - 0.5), -0.95 * r)], [r * 0.7, r * 0.72, r * 0.12])); // 指节后肩一座小峰
  }
  // 掌背：一座倒悬的山根，中央最长
  crag.push(S.tube([[0.0, 0.25, 0.0], [-0.005, 0.25, -0.12], [0.012, 0.24, -0.25], [0.0, 0.235, -0.43]], [0.15, 0.125, 0.07, 0.008])); for (let i = 0; i < 9; i++) { const q = (i / 9) * 6.283 + R0(), rr = 0.075 + 0.035 * R0(), x = 0.005 + Math.cos(q) * rr * 1.1, y = 0.24 + Math.sin(q) * rr * 1.7, len = 0.1 + 0.16 * R0(), r = 0.036 + 0.022 * R0(); crag.push(S.tube([[x, y, -0.02], [x * 0.94, y + (0.24 - y) * 0.05, -0.08 - len * 0.45], [x * 0.86, y + (0.24 - y) * 0.1, -0.09 - len]], [r * 1.35, r * 0.85, r * 0.08])); }
  rk = rk.add(S.union(0.008, ...crag), 0.025).displace(rockD, 0.028); const crack = (x, y, z) => { cell; const d = rockD(x, y, z); return sstep(-0.002, -0.02, d); };

  // —— 骨：0 腕前 1 掌 2 无名掌骨 3 小指掌骨 4.. 每指三关节，各有半骨与整骨
  const names = BONES.slice(0, 40), H = [], add = (name, parent, p, m) => { H.push({ name, parent, p, m: m.map((v) => +v.toFixed(5)) }); return H.length - 1; }, I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  add('fore', -1, [0, -0.02, 0], I3); add('palm', 0, [0, 0, 0], I3); add('mcR', 1, [-0.028, 0.08, -0.01], I3); add('mcP', 1, [-0.066, 0.08, 0.0], I3); const fi = {};
  for (const k of ['thumb', 'index', 'mid', 'ring', 'pinky']) { const g = fr[k]; let par = { ring: 2, pinky: 3 }[k] ?? 1; fi[k] = []; for (let j = 0; j < 3; j++) { const m = col(mul(g.M, [1, 0, 0]), mul(g.M, g.d[j]), mul(g.M, g.n[j])), p = W(k, g.J[j]); const h = add(k + j + 'h', par, p, m), b = add(k + j, par, p, m); fi[k].push([h, b]); par = b; } H.push({ name: k + 'Tip', tip: true, parent: par, p: W(k, g.J[3]), m: H[par].m }); }
  // H 里含 tip 占位（不蒙皮），蒙皮序号就是数组下标
  const skin = (x, y, z) => {
    const p = [x, y, z], o = {}, put = (i, w) => { if (w > 0) o[names[i]] = (o[names[i]] || 0) + w; };
    // 每根手指：沿指的弧长坐标 s（负数 = 还在掌里）、离指轴的距离
    const q = {}; let best = null; for (const k of ['index', 'mid', 'ring', 'pinky']) { const l = inv(k, p), g = fr[k]; let s = 0, dd = 9; for (let j = 0; j < 3; j++) { const e = v3.sub(l, g.J[j]), t = v3.dot(e, g.d[j]), tc = clamp(t, j ? 0 : -1, j < 2 ? g.L[j] : 1), w = v3.dist(l, v3.add(g.J[j], g.d[j], tc)); if (w < dd) { dd = w; s = (j > 0 ? g.L[0] : 0) + (j > 1 ? g.L[1] : 0) + tc; } } q[k] = { s, dd: dd / g.r }; }
    let sum = 0; for (const k in q) { q[k].w = Math.exp(-(q[k].dd ** 2) * 1.6 * (1 + 3 * sstep(0.05, 0.12, q[k].s))) + 1e-9; sum += q[k].w; }
    // 拇指区：离拇指掌骨越近越跟拇指走
    const tl = inv('thumb', p), tg = fr.thumb; let ts = 0, td = 9; for (let j = 0; j < 3; j++) { const e = v3.sub(tl, tg.J[j]), t = v3.dot(e, tg.d[j]), tc = clamp(t, j ? 0 : -0.2, j < 2 ? tg.L[j] : 1), w = v3.dist(tl, v3.add(tg.J[j], tg.d[j], tc)); if (w < td) { td = w; ts = (j > 0 ? tg.L[0] : 0) + (j > 1 ? tg.L[1] : 0) + tc; } }
    const inF = Math.max(...Object.values(q).map((v) => sstep(0.0, 0.05, v.s) * sstep(2.2, 1.3, v.dd)));
    let tw = (1 - sstep(0.055, 0.15, td)) * sstep(-0.03, 0.12, ts) * (1 - inF * sstep(0.07, 0.05, 0.12 - td)); if (tong) { /* 下面那几道是硬切的，拇指一立起来虎口就撕出一道三角碎棱：这里全放宽成慢坡 */ const iw = Math.max(...Object.values(q).map((v) => sstep(-0.07, 0.09, v.s) * sstep(2.4, 1.1, v.dd))) * sstep(0.045, 0.125, td); tw = Math.max((1 - sstep(0.05, 0.16, td)) * sstep(-0.03, 0.14, ts), (1 - sstep(0.06, 0.135, td)) * sstep(0.10, 0.30, ts)) * (1 - iw); } else { if (ts > 0.26) tw = Math.max(tw, 1 - sstep(0.08, 0.1, td)); tw *= 1 - inF * (td > 0.075 ? 1 : 0.0); }
    const chain = (k, s, w) => { const g = fr[k], js = [0, g.L[0], g.L[0] + g.L[1]], hw = k === 'thumb' ? [0.07, 0.05, 0.045] : [0.055, 0.036, 0.03].map((v) => v * (k === 'pinky' ? 0.85 : 1)); let rest = w; for (let j = 2; j >= 0; j--) { const t = sstep(js[j] - hw[j], js[j] + hw[j], s), c = Math.max(0, 2 * t - 1), h = 1 - Math.abs(2 * t - 1); put(fi[k][j][1], rest * c); put(fi[k][j][0], rest * h); rest *= Math.max(0, 1 - c - h); if (rest < 1e-4) return 0; } return rest; };
    let left = 1 - tw; left += k0(chain('thumb', ts, tw)); let back = 0;
    for (const k in q) back += k0(chain(k, q[k].s, (left * q[k].w) / sum));
    const fore = 1 - sstep(-0.09, 0.05, y); put(0, back * fore); const pal = back * (1 - fore), up = sstep(0.05, 0.3, y); const wp = up * sstep(-0.075, -0.15, x), wr = up * sstep(0.0, -0.06, x) * (1 - wp); put(3, pal * wp); put(2, pal * wr); put(1, pal * (1 - wp - wr)); return o;
  };
  const k0 = (v) => v;
  const nail = (x, y, z) => { let m = 0; for (const k in fr) m = Math.max(m, fr[k].nail(inv(k, [x, y, z]))); return m; };
  // 掌侧：指看自己的腹向，掌看法线
  const volar = (x, y, z, n) => { let bk = null, bd = 9; for (const k in fr) { const l = inv(k, [x, y, z]), g = fr[k]; for (let j = 0; j < 3; j++) { const t = clamp(v3.dot(v3.sub(l, g.J[j]), g.d[j]), 0, g.L[j]), w = v3.dist(l, v3.add(g.J[j], g.d[j], t)); if (w < bd) { bd = w; bk = mul(g.M, g.n[j]); } } } const a = v3.dot(n, bk), b = n[2]; const w = sstep(0.5, 0.58, y); return sstep(-0.25, 0.35, bd < 0.07 ? a * w + b * (1 - w) * 0.6 + a * (1 - w) * 0.4 : b); };
  // 铜手的 uv.x：沿着手指走到第几节（0 指根 1 中节 2 末节 3 指尖，掌上是 -1），uv.y：绕指一圈的角度。细褶在着色器里照它画
  const along = (x, y, z) => { let bd = 9, o = [-1, 0]; for (const k in fr) { const l = inv(k, [x, y, z]), g = fr[k]; for (let j = 0; j < 3; j++) { const e = v3.sub(l, g.J[j]), t = v3.dot(e, g.d[j]), tc = clamp(t, 0, g.L[j]), w = v3.dist(l, v3.add(g.J[j], g.d[j], tc)) / g.r; if (w < bd) { bd = w; o = [j + tc / g.L[j], Math.atan2(l[0], v3.dot(e, g.n[j]))]; } } } return bd < 1.35 ? o : [-1, 0]; };
  // 三角多分给指节的褶和指尖：遮蔽、曲率是逐顶点烘的，三角一长，褶里的铜绿就顺着它淌出一个个尖角
  const fine = (x, y, z) => { if (y < 0.3) return 0; const [u] = along(x, y, z); return u > 2.42 || (u > 0 && Math.min(Math.abs(u - 1), Math.abs(u - 2)) < 0.24) ? 1 : 0; };
  const J = humanoid({ H: 1, heads: 5 });
  return { H: 1, joints: J, meta: { hand: H, fingers: fi, lengths: Object.fromEntries(Object.entries(fr).map(([k, g]) => [k, g.L])), radius: Object.fromEntries(Object.entries(fr).map(([k, g]) => [k, g.r])) }, parts: {
    skin: { sdf: hand.bounds([-0.3, -0.5, -0.2], [0.5, 1.03, 0.25]), voxel: 0.0032, tris: tong ? 31000 : 56000, nw: 0.03, ...(tong ? { dense: { at: fine, tris: 19000 } } : {}), skin, m1: volar, m2: nail, ...(tong ? { uv: along } : {}), ao: { dist: 0.1, rays: 24, self: true }, curv: 0.007 },
    rock: { sdf: rk.bounds([-0.3, -0.16, -0.46], [0.52, 1.1, 0.27]), voxel: 0.0042, tris: 46000, nw: 0.05, crease: 26, skin: (x, y, z) => skin(x, y, Math.max(z, -0.12)), m1: crack, m2: 0, ao: { dist: 0.12, rays: 24, self: true }, curv: 0.008 },
  } };
};
