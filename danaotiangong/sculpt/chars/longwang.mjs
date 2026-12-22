// 东海龙王：2.1 米，人身龙首，微胖，极要体面。龙首是正经的龙：长吻、阔鼻、鹿角、虬眉、颌鬣；眼睛是无奈的老人的眼睛，嘴角永远挂着笑。
// 袍子底下没有腿：长身子是浏览器端沿样条生成的（见 src/cast/longwang.js），接缝藏在袍摆里。
// 遮罩（配 longwang.js 的 longMat）：m1 鳞（0 光皮 1 鳞甲），m2 肚皮/吻底的象牙色，≥.9 口腔内壁。
import { humanoid } from '../../src/lib/skeleton.js';
import * as S from '../lib/sdf.mjs';
import { B, sheet, tubeMesh, merge, meshOf, scatter } from '../lib/mesh.mjs';
import { locks } from './_parts.mjs';
import { renshou } from './_renlian.mjs';
const { v3, sstep, clamp, lerp } = S, D = Math.PI / 180;

export default ({ fast } = {}) => {
  const H = 2.1, u = 0.44, J = humanoid({ H, heads: 4.8, shoulder: 0.118, arm: 0.34, hip: 0.05 }), cy = 1.865, cz = 0.03;
  const h = (x, y, z) => [x * u, cy + y * u, cz + z * u], r3 = (a, b, c) => [a * u, b * u, c * u], rn = S.rng(5);
  J.head = [0, cy - 0.3 * u, -0.02]; J.neck = [0, 1.6, -0.045];
  // —— 眼：在头两侧偏前，朝外 24 度，大而圆，上睑耷拉
  const er = 0.088 * u, yaw = 24, E = h(0.198, 0.125, 0.232), eyeDir = [Math.sin(yaw * D), 0.03, Math.cos(yaw * D)];
  for (const [s, m] of [['L', 1], ['R', -1]]) { J['eye' + s] = [m * E[0], E[1], E[2]]; J['lidU' + s] = [...J['eye' + s]]; J['lidD' + s] = [...J['eye' + s]]; J['brow' + s] = h(m * 0.17, 0.25, 0.27); J['mouth' + s] = h(m * 0.225, -0.12, 0.25); }
  J.jaw = h(0, -0.1, 0.02);
  // —— 嘴缝：前端平，往后先沉再翘，嘴角高高扬起（保持微笑）
  const zc = 0.2, zf = 0.8, seam = (X, Z) => { const k = clamp((zf - Z) / (zf - zc)); return -0.205 + 0.02 * Math.cos(X * 14) * (1 - k) - 0.028 * Math.sin(k * Math.PI) + 0.115 * Math.pow(k, 3.2); };
  // —— 颅、吻、下颌
  let skull = S.union(0.12 * u, S.ellipsoid(r3(0.285, 0.265, 0.33), h(0, 0.12, -0.04)), S.tube([h(0, 0.03, 0.05), h(0, 0.0, 0.28), h(0, -0.045, 0.5), h(0, -0.055, 0.66)], [[0.25 * u, 0.2 * u], [0.198 * u, 0.162 * u], [0.165 * u, 0.125 * u], [0.178 * u, 0.115 * u]], { up: [0, 1, 0] }));
  skull = skull.add(S.ellipsoid(r3(0.125, 0.09, 0.15), h(0.17, -0.02, 0.17)).mirrorX(), 0.08 * u); // 颧
  skull = skull.add(S.union(0.05 * u, S.ellipsoid(r3(0.088, 0.075, 0.085), h(0.082, 0.045, 0.69)).mirrorX(), S.ellipsoid(r3(0.07, 0.06, 0.09), h(0, 0.045, 0.64))), 0.05 * u); // 蒜头鼻
  skull = skull.add(S.tube([h(0.045, -0.018, 0.76), h(0.115, -0.03, 0.745), h(0.16, 0.0, 0.69), h(0.155, 0.055, 0.63)], [0.026 * u, 0.032 * u, 0.034 * u, 0.02 * u]).mirrorX(), 0.03 * u); // 鼻翼卷
  skull = skull.sub(S.ellipsoid(r3(0.044, 0.028, 0.055), h(0.098, 0.022, 0.76), [-24, 22, 24]).mirrorX(), 0.014 * u);
  skull = skull.add(S.tube([h(0, 0.27, 0.16), h(0, 0.16, 0.34), h(0, 0.105, 0.48), h(0, 0.1, 0.6)], [0.055 * u, 0.045 * u, 0.036 * u, 0.03 * u]), 0.06 * u); for (const [z, y] of [[0.36, 0.158], [0.43, 0.132], [0.5, 0.118], [0.565, 0.112]]) skull = skull.stroke([h(-0.095, y - 0.055, z - 0.02), h(0, y + 0.014, z), h(0.095, y - 0.055, z - 0.02)], 0.017 * u, 0.009 * u, { taper: 0.3 }); // 鼻梁褶
  skull = skull.add(S.tube([h(0.045, 0.235, 0.32), h(0.13, 0.285, 0.31), h(0.225, 0.265, 0.235), h(0.29, 0.18, 0.13)], [0.045 * u, 0.056 * u, 0.05 * u, 0.03 * u]).mirrorX(0.02 * u), 0.06 * u); // 眉骨：里高外低，天生一副为难相
  skull = skull.add(S.sphere(er + 0.017 * u, E).mirrorX(), 0.035 * u);
  skull = skull.add(S.tube([h(0.03, -0.165, 0.765), h(0.13, -0.165, 0.72), h(0.185, -0.17, 0.58), h(0.19, -0.165, 0.42), h(0.215, -0.115, 0.27)], [0.036 * u, 0.04 * u, 0.034 * u, 0.028 * u, 0.018 * u]).mirrorX(0.02 * u), 0.03 * u); // 上唇
  let jaw = S.union(0.08 * u, S.tube([h(0, -0.2, 0.02), h(0, -0.27, 0.25), h(0, -0.29, 0.5), h(0, -0.275, 0.66)], [[0.21 * u, 0.13 * u], [0.185 * u, 0.09 * u], [0.142 * u, 0.066 * u], [0.12 * u, 0.055 * u]], { up: [0, 1, 0] }), S.ellipsoid(r3(0.1, 0.06, 0.08), h(0, -0.29, 0.66)));
  jaw = jaw.add(S.tube([h(0, -0.25, 0.735), h(0.095, -0.245, 0.69), h(0.15, -0.245, 0.55), h(0.17, -0.225, 0.4), h(0.2, -0.15, 0.27)], [0.027 * u, 0.028 * u, 0.026 * u, 0.024 * u, 0.012 * u]).mirrorX(0.02 * u), 0.03 * u);
  let head = skull.add(jaw, 0.03 * u);
  // 颈：粗，藏进圆领；喉下一道道横褶
  head = head.add(S.tube([[0, 1.53, -0.035], [0, 1.6, -0.05], h(0, -0.3, -0.12), h(0, -0.08, -0.12)], [0.095, 0.114, 0.118, 0.12]), 0.07 * u); for (let i = 0; i < 6; i++) { const y = 1.55 + i * 0.03; head = head.stroke([[-0.09, y + 0.02, 0.02], [0, y, 0.075], [0.09, y + 0.02, 0.02]], 0.009, -0.004, { taper: 0.3 }); }
  // 皱：眼袋、鱼尾、法令
  head = head.stroke2([h(0.12, 0.05, 0.335), h(0.2, 0.028, 0.315), h(0.27, 0.06, 0.22)], 0.018 * u, -0.011 * u, { taper: 0.4 }).stroke2([h(0.13, 0.015, 0.35), h(0.21, -0.012, 0.31), h(0.275, 0.02, 0.2)], 0.018 * u, -0.007 * u, { taper: 0.5 }).stroke2([h(0.16, -0.0, 0.52), h(0.185, -0.055, 0.42), h(0.225, -0.075, 0.3), h(0.265, -0.045, 0.22)], 0.02 * u, -0.012 * u, { taper: 0.4 });
  for (const [a, b] of [[0.14, 0.17], [0.11, 0.105], [0.08, 0.045]]) head = head.stroke2([h(0.285, a, 0.18), h(0.32, b, 0.09)], 0.011 * u, -0.007 * u, { taper: 0.5 });
  // —— 开嘴缝与口腔
  const inM = (X, Z) => Z > zc - 0.01 && X < 0.32, gap = fast ? 0.0085 : 0.0055, slit = S.custom((x, y, z) => { const X = Math.abs(x) / u, Y = (y - cy) / u, Z = (z - cz) / u, k = sstep(zc, zc + 0.1, Z); return Math.max(Math.abs(Y - seam(X, Z)) - gap * Math.sqrt(Math.max(0, k)), zc - Z) * u * 0.8; }, [h(-0.4, -0.4, 0.15), h(0.4, 0.05, 0.95)]);
  const cavC = [0, -0.2, 0.46], cavR = [0.125, 0.06, 0.23]; head = head.sub(slit, 0.003 * u).sub(S.ellipsoid(r3(...cavR), h(...cavC)), 0).sub(S.tube([h(0.15, -0.222, 0.44), h(0.147, -0.222, 0.56), h(0.142, -0.222, 0.67)], 0.02 * u).mirrorX(), 0).sub(S.tube([h(-0.06, -0.2, 0.745), h(0, -0.2, 0.768), h(0.06, -0.2, 0.745)], 0.014 * u), 0); // 后两刀：口腔与唇缝之间会剩薄片，一并挖掉
  // —— 眼口：杏仁形，顺着眼轴开
  const lc = (x, y, z) => { const p = [Math.abs(x) - E[0], y - E[1], z - E[2]], c = Math.cos(yaw * D), s = Math.sin(yaw * D); return [(p[0] * c - p[2] * s) / er, p[1] / er, (p[0] * s + p[2] * c) / er]; };
  const wi = 0.95, wo = 0.95, up = (X) => 0.02 + 0.4 * Math.pow(Math.max(0, 1 - Math.abs((X + 0.12) / (X < -0.12 ? wi - 0.12 : wo + 0.12)) ** 2.2), 0.8) - 0.13 * X, lo = (X) => 0.0 - 0.5 * Math.pow(Math.max(0, 1 - Math.abs(X / 0.95) ** 2.3), 0.85) - 0.13 * X, loop = [];
  for (let i = 0; i <= 18; i++) { const X = -wi + ((wi + wo) * i) / 18; loop.push([X * er, up(X) * er]); } for (let i = 17; i > 0; i--) { const X = -wi + ((wi + wo) * i) / 18; loop.push([X * er, lo(X) * er]); }
  const hole = S.extrude(loop, er * 1.7).at(0, 0, er * 1.1).rot(0, yaw, 0).at(E); head = head.stroke2([-0.7, -0.35, 0, 0.35, 0.7].map((X) => { const Y = up(X) + 0.34, R = er + 0.017 * u, x = X * er, y = Y * er, z = Math.sqrt(Math.max(1e-6, R * R - x * x - y * y)), c = Math.cos(yaw * D), s = Math.sin(yaw * D); return [E[0] + x * c + z * s, E[1] + y, E[2] - x * s + z * c]; }), 0.012 * u, -0.007 * u, { taper: 0.3, snap: false });
  head = head.sub(hole.mirrorX(), 0.003 * u).sub(S.sphere(er + 0.001 * u, E).inter(S.plane(v3.mul(eyeDir, -1), -(v3.dot(eyeDir, E) + er * 0.25))).mirrorX(), 0);
  const eyeS = S.union(0.004, S.sphere(er), S.ellipsoid([er * 0.56, er * 0.56, er * 0.45], [0, 0, er * 0.57])).inter(S.plane([0, 0, -1], er * 0.12)), eyeUv = (m) => (x, y, z) => { const q = lc(x, y, z), f = q[2] > 0 ? 1 : 2 / Math.hypot(q[0], q[1], 1e-3); return [m * q[0] * f, q[1] * f]; };
  // —— 蒙皮
  const deg = 180 / Math.PI, skin = (x, y, z) => {
    const X = Math.abs(x) / u, Y = (y - cy) / u, Z = (z - cz) / u, sd = x > 0 ? 'L' : 'R', o = {}; let k = 1 - sstep(-0.62, -0.36, Y + Math.max(0, Z) * 0.9); // 颈
    if (k > 0) { const q = sstep(1.5, 1.6, y); o.neck = k * q; o.chest = k * (1 - q); } let rest = 1 - k; const put = (b, w) => { w *= rest; if (w > 0.002) { o[b] = (o[b] || 0) + w; rest -= w; } };
    const below = Z > zc ? sstep(0.004, -0.004, Y - seam(X, Z)) : 0, jw = Z > zc ? below : sstep(-0.05, -0.24, Y) * sstep(-0.14, 0.12, Z); const corner = Math.exp(-((X - 0.225) ** 2 + (Y + 0.12) ** 2 + (Z - 0.25) ** 2) / 0.0058); put('mouth' + sd, 0.75 * corner); put('jaw', jw);
    const e = lc(x, y, z), R = Math.hypot(...e); if (e[2] > 0.05 && R < 1.8 && Math.abs(e[0]) < 1.4) { const xx = clamp(e[0], -wi, wo), a = Math.atan2(e[1], e[2]) * deg, tu = Math.asin(clamp(up(xx), -0.9, 0.9)) * deg, tl = Math.asin(clamp(lo(xx), -0.9, 0.9)) * deg, kk = clamp((up(xx) - lo(xx)) / 0.9) * sstep(1.8, 1.35, R); if (a > (tu + tl) / 2) put('lidU' + sd, kk * (1 - sstep(tu + 3, tu + 36, a))); else put('lidD' + sd, kk * (1 - sstep(tl - 3, tl - 28, a))); }
    put('brow' + sd, 0.8 * Math.exp(-(((X - 0.17) / 0.11) ** 2 + ((Y - 0.27) / 0.06) ** 2 + ((Z - 0.27) / 0.13) ** 2))); o.head = (o.head || 0) + rest; return o; };
  const cav = (x, y, z) => { const X = Math.abs(x) / u, Y = (y - cy) / u, Z = (z - cz) / u; return (Math.hypot((X - 0) / cavR[0], (Y - cavC[1]) / cavR[1], (Z - cavC[2]) / cavR[2]) < 1.05) || (Z > zc && Math.abs(Y - seam(X, Z)) < gap * 1.15 && Math.hypot(X, 0) < 0.17 && Z < 0.7); };
  const mCream = (x, y, z) => { if (cav(x, y, z)) return 1; const X = Math.abs(x) / u, Y = (y - cy) / u, Z = (z - cz) / u; if (y < 1.62 || Z < 0.0) return z > 0.02 - 0.06 * sstep(1.75, 1.5, y) ? 0.8 * sstep(0.105, 0.075, Math.abs(x)) : 0; return 0.8 * Math.max(0.42 * sstep(0.6, 0.8, Z) * sstep(0.12, 0.0, Y), sstep(0.0, -0.03, Y - seam(X, Z) + 0.03 * (Z < zc ? 1 : 0)), 0.55 * sstep(-0.13, -0.17, Y) * sstep(0.35, 0.5, Z)); };
  const mScale = (x, y, z) => { const X = Math.abs(x) / u, Y = (y - cy) / u, Z = (z - cz) / u; if (Z < 0.02) return 1; const e = Math.hypot(...lc(x, y, z)); return sstep(1.35, 1.9, e) * (1 - sstep(0.38, 0.55, Z)) * sstep(-0.14, -0.06, Y) * 0.95; };
  const nBlush = (x, y, z) => 0;
  // —— 齿舌：上颌两颗獠牙压在下唇外，其余一排短齿
  const tooth = (p, L, r, dir = -1, lean = 0) => S.tube([p, v3.add(p, [0.1 * L * lean, dir * L * 0.6, 0.1 * L]), v3.add(p, [0.05 * L * lean, dir * L, 0.02 * L])], [r, r * 0.72, r * 0.08]), rowU = [], rowD = [];
  for (const [x, z] of [[0.03, 0.715], [0.075, 0.7], [0.15, 0.56], [0.155, 0.49], [0.16, 0.42]]) rowU.push(tooth(h(x, seam(x, z) + 0.022, z - 0.02), 0.045 * u, 0.013 * u)); for (const [x, z] of [[0.025, 0.69], [0.07, 0.675], [0.115, 0.6], [0.13, 0.52], [0.14, 0.44]]) rowD.push(tooth(h(x, seam(x, z) - 0.022, z - 0.02), 0.035 * u, 0.012 * u, 1));
  const fang = tooth(h(0.142, seam(0.14, 0.66) + 0.035, 0.68), 0.12 * u, 0.021 * u, -1, 0.6), teethU = S.union(0, ...rowU, fang).mirrorX(), teethD = S.union(0, ...rowD).mirrorX(), tongue = S.tube([h(0, -0.235, 0.3), h(0, -0.228, 0.45), h(0, -0.226, 0.6)], [[0.07 * u, 0.02 * u], [0.075 * u, 0.018 * u], [0.04 * u, 0.012 * u]], { up: [0, 1, 0] });

  // —— 角：鹿角，根部一圈瘤，三个叉
  const ant = S.union(0.012 * u, S.tube([h(0.125, 0.33, -0.02), h(0.165, 0.5, -0.1), h(0.225, 0.68, -0.24), h(0.25, 0.86, -0.32), h(0.225, 1.04, -0.3)], [0.045 * u, 0.036 * u, 0.031 * u, 0.024 * u, 0.007 * u]), S.tube([h(0.18, 0.55, -0.13), h(0.21, 0.66, 0.0), h(0.2, 0.77, 0.045)], [0.03 * u, 0.021 * u, 0.006 * u]), S.tube([h(0.24, 0.77, -0.29), h(0.33, 0.87, -0.38), h(0.36, 0.99, -0.36)], [0.025 * u, 0.018 * u, 0.006 * u]), S.torus(0.045 * u, 0.017 * u, h(0.133, 0.365, -0.035), [-16, 0, -14]));
  const antlers = ant.displace((x, y, z) => 0.0035 * u * Math.sin(Math.atan2(x, z) * 9 + y * 60) + 0.004 * u * S.noise(x * 60, y * 25, z * 60), 0.008 * u).mirrorX();
  // —— 耳：鱼鳍一样的扇耳，五根骨
  const earF = (m) => sheet((a, b) => { const th = lerp(-38, 62, a) * D, rib = 0.5 + 0.5 * Math.cos(a * Math.PI * 8), L = (0.21 + 0.13 * Math.sin(a * Math.PI) + 0.035 * rib) * b, w = 0.03 * Math.sin(a * Math.PI * 8) * b * 0.35; return h(m * (0.285 + Math.cos(th * 0.4) * L * 0.62 + 0.0), 0.08 + Math.sin(th) * L * 1.0 + 0.03, -0.09 - L * 0.62 + w); }, { nu: 28, nv: 5, thick: 0.006, flip: m > 0 });
  const ears = merge(earF(1), earF(-1));
  // —— 鬣：从颊到颈后，一层层火焰形的须束；眉、颏须单列
  const MN = []; for (const m of [1, -1]) for (let r = 0; r < 3; r++) for (let i = 0; i < 11; i++) { const q = i / 10, a = lerp(-28, 88, q) * D, sx = Math.cos(a), sy = Math.sin(a), R0 = 0.235 - 0.02 * r, z0 = 0.03 - 0.085 * r - 0.05 * Math.abs(q - 0.4), L = (0.24 + 0.16 * Math.sin(q * Math.PI) + 0.1 * rn()) * (1 - 0.08 * r) * (q > 0.85 ? 0.75 : 1), root = h(m * (R0 * sx + 0.02), 0.04 - 0.24 * sstep(0.35, 0, q) + (0.27 * sy) * (q > 0.3 ? 1 : 0.6), z0), c = 0.09 * Math.sin(i * 1.9 + r); MN.push({ pts: [root, v3.add(root, [m * 0.36 * L * u * sx, (0.3 * sy + 0.05) * L * u, -0.42 * L * u]), v3.add(root, [m * (0.62 * sx + c * 0.6) * L * u, (0.58 * sy - 0.02) * L * u, -0.95 * L * u]), v3.add(root, [m * (0.5 * sx + c) * L * u, (0.95 * sy + 0.16) * L * u, -1.45 * L * u])], w: 0.036 * u, t: 0.016 * u, prof: [0.6, 1, 0.8, 0.45, 0.03], seg: 8, rad: 5, up: [m * 0.5, 0.5, 0.4], roll: (rn() - 0.5) * 40 }); }
  for (let i = 0; i < 15; i++) for (const k of [-1, 0, 1]) { const q = i / 14, y = lerp(0.36, -0.52, q), z = -0.3 - 0.075 * Math.sin(q * 3) - (k ? -0.03 : 0) + 0.1 * q * q, root = h(k * 0.075, y, z), L = 0.3 + 0.1 * Math.sin(q * 3) + 0.05 * rn(), dn = 0.32 - 0.75 * q; MN.push({ pts: [root, v3.add(root, r3(k * 0.06 * L, dn * L * 0.5, -0.5 * L)), v3.add(root, r3(k * 0.2 * L, (dn - 0.2) * L, -0.95 * L)), v3.add(root, r3(k * 0.22 * L, (dn + 0.1) * L * 1.2, -1.35 * L))], w: 0.04 * u, t: 0.018 * u, prof: [0.6, 1, 0.8, 0.45, 0.03], seg: 7, rad: 5, up: [1, 0.3, 0], roll: (rn() - 0.5) * 50 }); } // 颈后一道鬣
  const BW = []; for (const m of [1, -1]) for (let i = 0; i < 9; i++) { const q = i / 8, a = h(m * (0.05 + 0.2 * q), 0.262 + 0.03 * Math.sin(q * 3) - 0.045 * q * q, 0.355 - 0.12 * q * q), L = 0.12 + 0.17 * q; BW.push({ pts: [a, v3.add(a, r3(m * (0.05 + 0.03 * q), 0.055, 0.02)), v3.add(a, r3(m * (0.09 + 0.55 * L), 0.075 - 0.05 * q, -0.03 - 0.1 * q)), v3.add(a, r3(m * (0.1 + 0.85 * L), 0.045 - 0.2 * L * q, -0.08 - 0.3 * q))], w: 0.021 * u, t: 0.012 * u, prof: [0.6, 1, 0.8, 0.5, 0.04], seg: 7, rad: 5 }); }
  const bC = [h(0, -0.33, 0.62), h(0, -0.42, 0.63), h(0, -0.53, 0.63), h(0, -0.65, 0.615), h(0, -0.77, 0.595), h(0, -0.89, 0.575), h(0, -1.01, 0.56), h(0, -1.12, 0.55)]; bC.forEach((p, i) => (J['tail' + (i + 1)] = p));
  const bs = S.spline(bC, 40), BD = []; for (let i = 0; i < 39; i++) { const a = (i / 38 - 0.5) * 2, lay = i % 3, len = (1 - 0.42 * a * a) * (0.82 + 0.2 * rn()), root = h(a * 0.092, -0.315 + 0.02 * a * a, 0.66 - 0.05 * lay - 0.06 * a * a), pts = [root]; for (const t of [0.2, 0.45, 0.7, 1]) { const c = bs[Math.round(clamp(t * len) * 40)], w = 0.085 * Math.sin(Math.PI * Math.min(1, 0.25 + t * 0.62)) * (1 - 0.5 * t * t); pts.push([a * w * 2 * u + Math.sin(t * 6 + i) * 0.008 * u, c[1], c[2] + (0.03 - 0.03 * lay) * u]); } BD.push({ pts, w: (0.02 + 0.01 * rn()) * u, t: 0.01 * u, seg: 9, rad: 4 }); }
  const beardSkin = (x, y) => { let k = 0; for (let i = 0; i < 8; i++) if (y < bC[i][1]) k = i; const n = Math.min(7, k + 1), t = clamp((bC[k][1] - y) / Math.max(1e-6, bC[k][1] - bC[n][1] || 1)), top = sstep(bC[1][1], bC[0][1], y), o = {}; o['tail' + (k + 1)] = (0.5 + 0.5 * (1 - t)) * (1 - top); const m = 'tail' + (n + 1); o[m] = (o[m] || 0) + 0.5 * t * (1 - top); o.jaw = top; return o; };

  // —— 珠冠：一圈金箍，五片云头，每片托一颗珠；正中一颗大的。小了一号，端端正正顶在两角之间
  const kc = [0, 0.4, 0.05], cr0 = 0.125, cA = (a, y, r = cr0) => h(kc[0] + Math.sin(a) * r, kc[1] + y, kc[2] + Math.cos(a) * r * 1.0), ringY = (y, r, t) => S.torus(r * u, t * u).at(h(kc[0], kc[1] + y, kc[2]));
  const leaf = (s) => S.extrude([[0, 0.15], [0.03, 0.105], [0.062, 0.095], [0.05, 0.05], [0.07, 0.0], [-0.07, 0.0], [-0.05, 0.05], [-0.062, 0.095], [-0.03, 0.105]].map(([a, b]) => [a * u * s, b * u * s]), 0.012 * u, { smooth: true, round: 0.004 * u, dome: 0.006 * u }), leaves = [0, 72, 144, 216, 288].map((a) => leaf(a ? 0.95 : 1.35).rot(-9, 0, 0).rot(0, a, 0).at(cA(a * D, 0.03)));
  const crown = S.union(0.004 * u, ringY(0, cr0, 0.014), ringY(0.036, cr0 * 1.0, 0.009), S.lathe([[cr0 - 0.008, -0.005], [cr0 + 0.006, -0.005], [cr0 + 0.006, 0.04], [cr0 - 0.008, 0.04]].map((p) => p.map((v) => v * u)), { round: 0.002 }).at(h(...kc)), ...leaves, S.lathe([[0, 0.05], [0.09, 0.05], [0.075, 0.13], [0.03, 0.18], [0, 0.185]].map((p) => p.map((v) => v * u)), { smooth: true }).at(h(kc[0], kc[1] - 0.02, kc[2])));
  const pearls = merge([[0, 0.1, 0.031, 0.02], [72, 0.075, 0.021, 0.012], [144, 0.075, 0.021, 0.012], [216, 0.075, 0.021, 0.012], [288, 0.075, 0.021, 0.012]].map(([a, y, r, o]) => meshOf(S.sphere(r * u, cA(a * D, 0.03 + y, cr0 + o)), { voxel: 0.0022, tris: 160 })), meshOf(S.sphere(0.055 * u, h(kc[0], kc[1] + 0.2, kc[2])), { voxel: 0.0028, tris: 500 }), scatter(meshOf(S.sphere(0.0105 * u), { voxel: 0.0012, tris: 48 }), Array.from({ length: 22 }, (_, i) => ({ p: cA((i / 22) * 6.2832, 0.018, cr0 + 0.012), n: [0, 0, 1] }))));

  // —— 袍：圆领，肚子把蟒撑圆；肩袖到上臂中段，再往外是浏览器里的布
  const wy = 1.06, A = J.armL, Ef = J.foreL, dA = v3.norm(v3.sub(Ef, A)), arm = S.tube([[0, 1.56, -0.04], [0.13, 1.55, -0.035], A, v3.mix(A, Ef, 0.3), v3.mix(A, Ef, 0.7)], [0.09, 0.103, 0.104, 0.095, 0.088]).inter(S.plane(dA, v3.dot(dA, v3.mix(A, Ef, 0.45))), 0.004);
  let robe = S.union(0.09, S.ellipsoid([0.225, 0.24, 0.17], [0, 1.4, -0.03]), S.ellipsoid([0.238, 0.235, 0.215], [0, 1.18, 0.025]), S.cylinder(1, 0.16, 0.02).scale([0.225, 1, 0.195]).at(0, wy - 0.02, 0.0), S.capsule([0, 1.48, -0.055], [0, 1.6, -0.055], 0.158, 0.14), arm.mirrorX(0.05)).inter(S.plane([0, -1, 0], -(wy - 0.07))).inter(S.plane([0, 1, 0.14], 1.625), 0.004);
  robe = robe.sub(S.capsule(v3.mix(A, Ef, 0.2), v3.mix(A, Ef, 0.9), 0.08, 0.08).mirrorX(), 0.004).sub(S.capsule([0, 1.61, -0.045], [0, 1.9, -0.03], 0.118, 0.16), 0.008);
  for (const [a, b, c, w, k] of [[[0.25, 1.52, 0.07], [0.2, 1.42, 0.13], [0.15, 1.33, 0.17], 0.03, 0.012], [[0.24, 1.44, 0.07], [0.22, 1.33, 0.13], [0.19, 1.22, 0.16], 0.026, 0.011], [[0.23, 1.37, 0.03], [0.24, 1.25, 0.08], [0.235, 1.14, 0.1], 0.022, 0.009], [[0.29, 1.6, 0.03], [0.32, 1.52, 0.05], [0.33, 1.44, 0.03], 0.02, 0.005], [[0.2, 1.06, 0.12], [0.12, 1.035, 0.2], [0, 1.03, 0.22], 0.016, 0.008], [[0.23, 1.5, -0.12], [0.17, 1.38, -0.17], [0.11, 1.26, -0.18], 0.028, 0.007]]) robe = robe.stroke2([a, b, c], w, -k, { sharp: true });
  { const c = robe.compile(), bb = robe.bb; c.all(); robe = S.custom((x, y, z) => 0.7 * c.f(x, y, z), bb); } // 几个椭球揉在一起，距离偏大，粗筛会漏块（后背破洞）；整体打个折就补上了
  const nk = (y, r, rz = r) => Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * 6.28318; return [Math.sin(a) * r, y - 0.02 * Math.cos(a), Math.cos(a) * rz - 0.045]; }), collar = S.tube(nk(1.618, 0.171, 0.166), [[0.013, 0.026]], { closed: true, seg: 72, up: [0, 1, 0] }), inner = S.tube(nk(1.64, 0.152, 0.148), [[0.008, 0.017]], { closed: true, seg: 72, up: [0, 1, 0] });
  // 玉带：松松地挂在肚子下沿
  const bl = (y, k, dy = 0) => Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * 6.28318; return [Math.sin(a) * 0.243 * k, y - 0.03 * Math.cos(a) + dy, Math.cos(a) * 0.222 * k + 0.012]; }), by = 1.052, belt = S.tube(bl(by, 1.02), [[0.008, 0.032]], { closed: true, seg: 110, up: [0, 1, 0] }), bEdge = S.union(0, S.tube(bl(by, 1.035, 0.033), 0.0045, { closed: true, seg: 110 }), S.tube(bl(by, 1.035, -0.033), 0.0045, { closed: true, seg: 110 }));
  const plaque = meshOf(S.box([0.062, 0.044, 0.014], 0.006).sub(S.torus(0.013, 0.0022, [0, 0, 0.008], [90, 0, 0]), 0.001), { voxel: 0.0018, tris: 130 }), plaques = scatter(plaque, [0, 34, -34, 66, -66, 98, -98].map((d) => { const a = d * D; return { p: [Math.sin(a) * 0.243 * 1.065, by - 0.03 * Math.cos(a), Math.cos(a) * 0.222 * 1.07 + 0.012], n: v3.norm([Math.sin(a) / 0.243, 0, Math.cos(a) / 0.222]) }; }));
  const waist = bl(by - 0.012, 0.965);

  // —— 爪：胖手，四指带钩爪
  const dF = v3.norm(v3.sub(J.handL, J.foreL)), pn = v3.norm([dF[1], -dF[0], 0]), kk = 0.06 * H, RH = renshou({ W0: J.handL, dir: dF, pn, kk, fat: 1.32, fine: 0 }), claws = S.union(0, ...RH.nails.map(([c, r]) => S.tube([v3.add(v3.add(c, dF, -r * 0.7), pn, r * 0.2), v3.add(v3.add(c, dF, r * 0.7), pn, r * 0.1), v3.add(v3.add(c, dF, r * 2.1), pn, r * 0.75), v3.add(v3.add(c, dF, r * 2.7), pn, r * 1.5)], [r * 0.72, r * 0.62, r * 0.34, r * 0.04]))), tc = S.tube([RH.p3(1.12, 0.92, 0.12), RH.p3(1.28, 1.0, 0.12), RH.p3(1.46, 1.04, 0.24)], [0.1 * kk, 0.08 * kk, 0.008 * kk]);
  const wrist = S.tube([v3.mix(J.foreL, J.handL, 0.35), v3.mix(J.foreL, J.handL, 0.75), J.handL], [0.05, 0.043, 0.036]), hands = RH.hand.add(wrist, 0.03).mirrorX(), hUv = (x, y, z) => { const p = v3.sub([Math.abs(x), y, z], J.handL), a = v3.dot(p, dF), n = v3.dot(p, pn); return [Math.atan2(z, -n + 1e-5) * 0.042, a]; };
  const hM2 = (x, y, z) => { const p = v3.sub([Math.abs(x), y, z], J.handL); return 0.75 * sstep(-0.002, 0.012, v3.dot(p, pn)); }, hM1 = (x, y, z) => { const p = v3.sub([Math.abs(x), y, z], J.handL), a = v3.dot(p, dF) / kk; return (1 - 0.6 * sstep(0.95, 1.2, a)) * (1 - sstep(-0.01, 0.006, v3.dot(p, pn))); };

  const headUv = (x, y, z) => { const c = cy - 0.02 * u; return [Math.atan2(x, y - c + 1e-5) * 0.14, z - (y - cy) * 0.35]; };
  const parts = {
    body: { sdf: head, voxel: 0.0024, tris: 11500, dense: [{ at: (x, y, z) => (Math.hypot(...lc(x, y, z)) < 1.7 || (z > cz + zc * u && Math.abs((y - cy) / u - seam(Math.abs(x) / u, (z - cz) / u)) < 0.045) ? 1 : 0), tris: 7600 }], m1: mScale, m2: mCream, uv: headUv, skin },
    eyeL: { sdf: eyeS.rot(0, yaw, 0).at(J.eyeL), voxel: er / 17, tris: 700, skin: 'eyeL', uv: eyeUv(1) }, eyeR: { sdf: eyeS.rot(0, -yaw, 0).at(J.eyeR), voxel: er / 17, tris: 700, skin: 'eyeR', uv: eyeUv(-1) },
    teethU: { sdf: teethU, voxel: 0.0016, tris: 900, skin: 'head' }, teethD: { sdf: teethD, voxel: 0.0016, tris: 500, skin: 'jaw' }, tongue: { sdf: tongue, voxel: 0.003, tris: 240, skin: 'jaw' },
    antlers: { sdf: antlers, voxel: 0.0022, tris: 2200, skin: 'head' }, ears: { mesh: ears, skin: 'head' }, mane: { mesh: locks(MN), skin: (x, y) => { const k = sstep(cy - 0.5 * u, cy - 0.25 * u, y); return { head: k, neck: 1 - k }; }, ao: { dist: 0.08 } }, brows: { mesh: locks(BW), skin: (x) => ({ ['brow' + (x > 0 ? 'L' : 'R')]: 1 }) }, beard: { mesh: locks(BD), skin: beardSkin, ao: { dist: 0.05 } },
    crown: { sdf: crown, voxel: 0.0016, tris: 2400, skin: 'head', occlude: false, ao: { dist: 0.05 } }, pearls: { mesh: pearls, skin: 'head', occlude: false },
    robe: { sdf: robe, voxel: 0.0032, tris: 4200, eps: 0.002, skin: { bones: [...B.torso.slice(0, 4), ...B.arms.slice(0, 4)], over: (x, y) => (y < wy ? { hips: 1 } : null) } }, collar: { sdf: collar, voxel: 0.0026, tris: 900, skin: { from: 'robe' } }, inner: { sdf: inner, voxel: 0.0026, tris: 700, skin: { from: 'robe' } },
    belt: { sdf: belt, voxel: 0.0026, tris: 1100, skin: { from: 'robe' } }, beltGold: { sdf: bEdge, voxel: 0.0022, tris: 900, skin: { from: 'robe' } }, plaques: { mesh: plaques, skin: { from: 'robe' } },
    hands: { sdf: hands, voxel: 0.0017, tris: 4400, m1: hM1, m2: hM2, uv: hUv, skin: { bones: [...B.arms, ...B.hands] } }, claws: { sdf: S.union(0, claws, tc).mirrorX(), voxel: 0.0013, tris: 1000, skin: { from: 'hands' } },
  };
  return { H, joints: J, meta: { u, cy, cz, eyeR: er, headH: u, waist, by, crownC: h(...kc), whisk: h(0.155, -0.045, 0.7) }, parts };
};
