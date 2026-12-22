// 天舟的船首：一颗木雕包铜的龙头，昂首张口；颔下一枚铜錾的尖锥，是整艘船最靠前、最低的一点——5-4 里二郎神的指头就顶在它上面。
// 大体积用隐式曲面塑（圆的、有肉的），角、鬃、齿、须、唇边的铜线另外用硬边的零件拼上去：只有软的会像一团化了的蜡，只有硬的会像积木。
// 局部坐标：原点在颅心，+Z 向前，已经是昂着头的姿势；1 单位＝船上 1.1 米。
import * as THREE from 'three';
import { V, clamp, lerp, TAU } from '../../lib/util.js';
import { Geo, lathe, sweep, grid, nets, M4, M4b, memo, smin, smax, sdCap, sdEll } from './arch/prim.js';

/** 颔下铜锥的尖（本单位）与它的朝向：船被抵住（前倾 35 度）时这个方向正好朝下 */
export const TIP = [0, -0.5455, 1.8182], TDIR = [0, -0.8192, 0.5736];

const chain = (x, y, z, P, r0, r1, k = 0.05) => { let d = 9; const n = P.length - 1; for (let i = 0; i < n; i++) d = smin(d, sdCap(x, y, z, P[i], P[i + 1], lerp(r0, r1, i / n), lerp(r0, r1, (i + 1) / n)), k); return d; };
function f(X, y, z) {
  const x = Math.abs(X);
  let d = sdEll(x, y, z, [0, 0.04, -0.18], [0.50, 0.46, 0.62]);                                                      // 颅
  d = smin(d, sdCap(x * 1.08, y, z, [0, 0.10, 0.25], [0, 0.17, 1.32], 0.40, 0.255), 0.16);                             // 上吻
  d = smin(d, sdEll(x, y, z, [0, 0.27, 1.50], [0.30, 0.19, 0.24]), 0.08);                                              // 鼻头
  d = smin(d, sdEll(x, y, z, [0.17, 0.37, 1.48], [0.135, 0.12, 0.15]), 0.05); d = smax(d, -sdEll(x, y, z, [0.205, 0.375, 1.64], [0.062, 0.05, 0.11]), 0.03); // 鼻翼、鼻孔
  for (let i = 0; i < 4; i++) d = smin(d, sdCap(x, y, z, [0, 0.455 - 0.012 * i, 0.55 + 0.21 * i], [0.17 - 0.02 * i, 0.40 - 0.012 * i, 0.49 + 0.21 * i], 0.05, 0.03), 0.03); // 鼻梁上一道道皱
  d = smax(d, -sdEll(x, y + (z - 0.9) * -0.13, z, [0, -0.17, 1.08], [0.30, 0.115, 0.86]), 0.05);                        // 口腔
  let j = chain(x, y, z, [[0, -0.24, -0.05], [0, -0.40, 0.55], [0, -0.42, 1.05], [0, -0.34, 1.48]], 0.30, 0.145, 0.10); // 下颌
  j = smax(j, -sdEll(x, y + (z - 0.9) * -0.06, z, [0, -0.20, 1.02], [0.20, 0.13, 0.62]), 0.04);
  d = smin(d, j, 0.06);
  d = smin(d, sdEll(x, y, z, [0.35, -0.06, 0.08], [0.22, 0.32, 0.38]), 0.10);                                            // 咬肌
  d = smin(d, chain(x, y, z, [[0.24, 0.02, 1.22], [0.36, -0.02, 0.75], [0.44, -0.12, 0.32]], 0.055, 0.09), 0.05);         // 颊棱
  d = smax(d, -sdEll(x, y, z, [0.36, 0.285, 0.50], [0.15, 0.125, 0.18]), 0.05);                                          // 眼窝
  d = smin(d, chain(x, y, z, [[0.13, 0.43, 0.80], [0.33, 0.49, 0.56], [0.50, 0.50, 0.24], [0.62, 0.60, -0.10]], 0.075, 0.03), 0.05); // 眉
  d = smin(d, sdCap(x, y, z, [0.46, 0.22, -0.20], [0.86, 0.40, -0.55], 0.12, 0.02), 0.06);                                // 耳
  d = smin(d, chain(x, y, z, [[0, 0, -0.40], [0, -0.36, -0.72], [0, -0.95, -1.12]], 0.46, 0.54, 0.2), 0.18);                 // 后颈（插进船首的颈里）
  return d;
}
const snap = (p, off = 0) => { const q = p.clone(), e = 0.004; for (let k = 0; k < 6; k++) { const d = f(q.x, q.y, q.z), g = V(f(q.x + e, q.y, q.z) - f(q.x - e, q.y, q.z), f(q.x, q.y + e, q.z) - f(q.x, q.y - e, q.z), f(q.x, q.y, q.z + e) - f(q.x, q.y, q.z - e)); if (g.lengthSq() < 1e-12) break; q.addScaledVector(g.normalize(), off - d); } return q; };
const ring = (r, n, ry = r) => Array.from({ length: n }, (_, i) => [Math.cos((i / n) * TAU) * r, Math.sin((i / n) * TAU) * ry]);
const curve = (P, n) => new THREE.CatmullRomCurve3(P.map((p) => V(...p))).getPoints(n);

/** fine 2 特写 / 1 方阵近处 / 0 方阵远处；m 纹样编号 { head, trim, tooth, eye } */
export function longshou(fine, m) {
  const G = new Geo();
  if (!fine) { // 远处：几条折线，只管剪影——吻、下颌、角、鬃
    G.add(sweep([[0.42, 0], [0, 0.42], [-0.42, 0], [0, -0.40]], [V(0, 0.0, -0.8), V(0, 0.08, 0.2), V(0, 0.2, 1.3), V(0, 0.26, 1.72)], { mode: m.head, scale: (k) => 1.15 - 0.62 * k })); G.add(sweep([[0.26, 0], [0, 0.1], [-0.26, 0], [0, -0.2]], [V(0, -0.28, 0.1), V(0, -0.42, 1.0), V(...TIP)], { mode: m.head, scale: (k) => 1.1 - 0.95 * k }));
    for (const s of [1, -1]) G.add(sweep([[0.09, 0], [0, 0.09], [-0.09, 0]], [V(s * 0.2, 0.4, -0.2), V(s * 0.42, 1.0, -0.9), V(s * 0.3, 1.45, -1.5)], { mode: m.trim, scale: (k) => 1 - 0.8 * k })); return G;
  }
  const hi = fine > 1;
  G.add(memo('long|' + fine, () => nets(f, [-1.02, -1.55, -1.75], [1.02, 0.86, 1.86], hi ? 0.05 : 0.125, { mode: m.head, aoR: hi ? 0.16 : 0, uvf: (x, y, z) => [z, y] }), true));
  // 角：两杈的鹿角，后掠
  for (const s of [1, -1]) {
    const H = [[0.22, 0.38, -0.22], [0.31, 0.68, -0.52], [0.44, 0.98, -0.98], [0.40, 1.32, -1.42], [0.30, 1.60, -1.62]].map((p) => [p[0] * s, p[1], p[2]]), n = hi ? 22 : 4, sd = hi ? 10 : 4;
    G.add(sweep(ring(0.105, sd), curve(H, n), { mode: m.trim, scale: (k) => (1 - 0.86 * k) * (hi ? 1 + 0.10 * Math.sin(k * 46) * (1 - k) : 1) }));
    G.add(sweep(ring(0.07, sd), curve([[0.36 * s, 0.80, -0.70], [0.56 * s, 1.02, -0.72], [0.66 * s, 1.30, -0.86]], hi ? 10 : 2), { mode: m.trim, scale: (k) => 1 - 0.9 * k })); if (hi) G.add(sweep(ring(0.055, 8), curve([[0.42 * s, 1.18, -1.22], [0.58 * s, 1.30, -1.40], [0.62 * s, 1.46, -1.66]], 8), { mode: m.trim, scale: (k) => 1 - 0.9 * k }));
  }
  // 鬃与须：一绺绺火焰形的刃片。根埋进皮肉里、两头都收尖——方头的断口从底下仰看就是一截没接上的零件。bake.z 0 漆 1 铜，bake.w 从根到梢 0..1（着色用）
  const lock = (P, w, cu = 0) => { const L = curve(P, hi ? 18 : 4), g = sweep(hi ? [[-0.5, 0], [-0.24, 0.085], [0, 0.17], [0.24, 0.085], [0.5, 0], [0.24, -0.085], [0, -0.17], [-0.24, -0.085]] : [[-0.5, 0], [0, 0.16], [0.5, 0]], L, { mode: hi ? m.mane ?? m.head : cu ? m.trim : m.head, up: V(Math.sign(P[1][0] || 1) * 0.85, 0.5, 0.1).normalize(), caps: false, hs: [cu, 0], scale: (k) => w * Math.max(0.012, (0.42 + 0.58 * Math.sin(Math.min(1, k / 0.42) * Math.PI / 2)) * (1 - Math.pow(k, 2.1))) }); let l = 0; for (let i = 0; i < g.count; i++) l = Math.max(l, g.u[i * 2 + 1]); if (hi) for (let i = 0; i < g.count; i++) g.b[i * 4 + 3] = g.u[i * 2 + 1] / l; G.add(g); };
  const root = (x, y, z, d = 0.07) => { const q = snap(V(x, y, z), -d); return [q.x, q.y, q.z]; };
  // 颊后的鬃：十绺，长短错开，先贴着头往后走，再往外甩，梢头往上挑
  const NL = hi ? 10 : 3; for (const s of [1, -1]) for (let i = 0; i < NL; i++) { const u = i / (NL - 1), y0 = lerp(0.46, -0.66, u), x0 = 0.42 + 0.10 * Math.sin(u * Math.PI), len = 1.0 + 0.32 * Math.sin(i * 2.4 + 0.6), z0 = -0.02 - 0.16 * ((i * 3) % 4) / 3 - 0.12 * Math.sin(u * Math.PI), r = root(s * x0, y0, z0, 0.09), fl = 0.05 + 0.10 * Math.sin(i * 1.9);
    lock([r, [r[0] + s * 0.17, y0 + 0.02, z0 - 0.26 * len], [r[0] + s * 0.31, y0 - 0.02 + fl, z0 - 0.62 * len], [r[0] + s * (0.37 + 0.05 * Math.sin(i)), y0 + 0.10 + fl, z0 - 0.96 * len], [r[0] + s * (0.36 + 0.07 * Math.sin(i * 1.3)), y0 + 0.36 + fl - 0.12 * u, z0 - 1.26 * len]], 0.27 - 0.03 * (i % 3), i % 2 ? 0 : 1); }
  if (!hi) { // 方阵近处：眼、獠牙、鼻梁上的铜线各给一点，十几米外看得出是龙不是蜥蜴
    for (const s of [1, -1]) { const Y = V(s * 0.80, 0.02, 0.60).normalize(), X = V(0, 1, 0).cross(Y).normalize(), Z0 = X.clone().cross(Y); G.add(lathe([[0.001, -0.10], [0.10, -0.03], [0.128, 0.03], [0.085, 0.095], [0.001, 0.125]], 10, { mode: m.eye, sharp: 90 }), M4b(V(s * 0.36, 0.285, 0.52), X, Y, Z0)); for (const [x, y, z, L, up] of [[0.17, -0.02, 1.50, 0.32, -1], [0.22, -0.05, 1.10, 0.18, -1], [0.24, -0.08, 0.80, 0.16, -1], [0.14, -0.27, 1.30, 0.24, 1], [0.17, -0.29, 0.95, 0.15, 1]]) G.add(sweep(ring(0.05, 3), [V(s * x, y, z), V(s * x, y + up * L, z - 0.03)], { mode: m.tooth, up: V(0, 0, 1), caps: false, scale: (k) => 1 - 0.92 * k }));
      G.add(sweep(ring(0.05, 3), curve([[s * 0.10, 0.52, 1.0], [s * 0.34, 0.60, 0.55], [s * 0.56, 0.60, 0.16], [s * 0.70, 0.70, -0.16]], 5), { mode: m.trim, caps: false, scale: (k) => 1 - 0.75 * k })); G.add(sweep(ring(0.036, 3), curve([[s * 0.24, 0.20, 1.50], [s * 0.60, 0.12, 1.45], [s * 1.0, 0.02, 0.95], [s * 1.5, 0.24, 0.2]], 7), { mode: m.trim, caps: false, scale: (k) => 1.1 - k })); }
    return G; }
  // 颔下短须：每侧五绺，从颌骨里长出来，先贴着往后走，再往下坠、往外翻，梢头打个弯
  for (const s of [1, -1]) for (let i = 0; i < 5; i++) { const far = s < 0 ? 0.58 : 1, z0 = 1.12 - 0.235 * i - (1 - far) * 0.5, r = root(s * (0.13 + 0.045 * i), -0.62 - 0.02 * i, z0, 0.06), k = (0.86 + 0.26 * Math.sin(i * 2.3 + 1)) * far, /* 右舷那侧往后收、收短：正片都从左舷下方仰拍，长了会从下巴底下露出几截断头 */ o = (x, y, z) => [r[0] + s * x * k, r[1] + y * k, z0 + z * k]; lock([r, o(0.05, -0.10, -0.13), o(0.13, -0.24, -0.32), o(0.20, -0.29 + 0.03 * (i % 2), -0.55), o(0.31, -0.20, -0.74), o(0.38, -0.06, -0.80)], 0.150 + 0.012 * i, i % 2); }
  // 眼
  // 珠子的轴朝外偏前，uv.y 从后极量到前极：着色器在前极上画竖瞳
  const eye = lathe([[0.001, -0.118], [0.045, -0.108], [0.083, -0.083], [0.108, -0.045], [0.118, 0], [0.108, 0.045], [0.083, 0.083], [0.045, 0.108], [0.001, 0.118]], 28, { mode: m.eye, sharp: 90 }); for (const s of [1, -1]) { const Y = V(s * 0.80, 0.02, 0.60).normalize(), X = V(0, 1, 0).cross(Y).normalize(); G.add(eye, M4b(V(s * 0.345, 0.285, 0.52), X, Y, X.clone().cross(Y))); G.add(sweep(ring(0.018, 6), Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * TAU; return snap(V(s * 0.345, 0.285, 0.52).addScaledVector(Y, 0.10).addScaledVector(X, Math.cos(a) * 0.135).addScaledVector(X.clone().cross(Y), Math.sin(a) * 0.115), 0.004); }), { mode: m.trim, caps: false })); }
  // 齿：上排往下、下排往上，前头一对大獠牙
  // 牙根往肉里找：从口腔里往上（下）探，探到牙床再往里埋一点，牙尖的位置不变。否则从底下仰看，牙是一排悬空的平头管子
  const tooth = (p, L, r, up, lean = 0) => { const y0 = p[1]; for (let k = 0; k < 16 && f(p[0], p[1], p[2]) > -0.022; k++) { p[1] -= up * 0.011; p[0] *= 0.982; } L += Math.abs(p[1] - y0); G.add(sweep(ring(1, 8), curve([p, [p[0] + lean * 0.5, p[1] + up * L * 0.5, p[2] + 0.07 * L], [p[0] + lean, p[1] + up * L, p[2] - 0.12 * L]], 8), { mode: m.tooth, up: V(0, 0, 1), scale: (k) => r * (1 - 0.96 * k ** 1.35) * (k < 0.1 ? 0.3 : 1) })); };
  for (const s of [1, -1]) { for (let i = 0; i < 7; i++) { const z = 1.50 - i * 0.145, a = 0.215 + 0.012 * i; tooth([s * (i ? a + 0.012 : 0.185), (i ? -0.005 : 0.03) - 0.018 * i, z], i === 0 ? 0.40 : i === 3 ? 0.24 : 0.185 - 0.006 * i, i === 0 ? 0.056 : 0.040, -1, s * (i === 0 ? 0.05 : 0.02)); } for (let i = 0; i < 6; i++) { const z = 1.44 - i * 0.15; tooth([s * (0.115 + 0.014 * i), -0.305 - 0.012 * i, z], i === 1 ? 0.30 : 0.155, i === 1 ? 0.048 : 0.036, 1, s * (i === 1 ? 0.05 : 0.02)); } }
  for (const x of [-0.06, 0.06]) tooth([x, -0.02, 1.60], 0.10, 0.032, -1);
  // 舌
  G.add(sweep([[-0.13, 0], [-0.06, 0.028], [0, 0.012], [0.06, 0.028], [0.13, 0], [0, -0.05]], curve([[0, -0.27, 0.45], [0, -0.25, 0.95], [0, -0.20, 1.32], [0, -0.10, 1.52]], 12), { mode: m.tongue ?? m.trim, scale: (k) => 1 - 0.6 * k * k }));
  // 唇边、下颌边、眉棱：沿着曲面走的铜线，轮廓光全靠它们接
  const trimLine = (P, r, n = 26) => { for (const s of [1, -1]) G.add(sweep(ring(r, 6), curve(P, n).map((p) => snap(V(p.x * s, p.y, p.z), r * 0.45)), { mode: m.trim, scale: (k) => Math.max(0.05, Math.sin(clamp(k) * Math.PI)) ** 0.5 })); };
  trimLine([[0.17, 0.06, 1.60], [0.24, 0.02, 1.48], [0.30, -0.01, 1.30], [0.36, -0.06, 0.80], [0.48, -0.10, 0.36]], 0.030); trimLine([[0.05, -0.27, 1.62], [0.17, -0.30, 1.44], [0.26, -0.34, 1.0], [0.36, -0.36, 0.55], [0.46, -0.30, 0.15]], 0.028); trimLine([[0.13, 0.50, 0.80], [0.34, 0.57, 0.54], [0.52, 0.57, 0.22], [0.64, 0.64, -0.10]], 0.026); trimLine([[0.03, 0.47, 1.60], [0.05, 0.50, 1.20], [0.06, 0.52, 0.80], [0.07, 0.55, 0.20]], 0.022);
  // 须：两根长铜须，从鼻侧往后外甩开（不回卷：从底下仰看，回卷的须会叠成一个像吊环的圈）
  for (const s of [1, -1]) { G.add(sweep(ring(0.036, 7), curve([[s * 0.24, 0.20, 1.50], [s * 0.50, 0.15, 1.52], [s * 0.82, 0.02, 1.22], [s * 1.06, 0.04, 0.80], [s * 1.34, 0.20, 0.42], [s * 1.70, 0.18, 0.12], [s * 2.02, 0.34, -0.10]], 40), { mode: m.trim, scale: (k) => 1.1 * Math.max(0.03, 1 - k) ** 0.85 })); }
  // 颔下的铜锥：莲瓣座、圈口、尖
  const d = V(...TDIR), t = V(...TIP), x = V(1, 0, 0), z = x.clone().cross(d.clone().negate()).normalize(), B = M4b(t, x, d.clone().negate(), z);
  // 尖：八道棱的錾子头，底下收成一粒圆珠（指尖就顶着它）；往上是联珠圈、仰莲瓣，嵌进颔骨
  G.add(lathe([[0.001, 0], [0.007, 0.0008], [0.013, 0.003], [0.0185, 0.0075], [0.0225, 0.0135], [0.025, 0.022], [0.0235, 0.029], [0.021, 0.034], [0.019, 0.038]], 40, { mode: m.trim, sharp: 60 }), B);
  G.add(grid(64, 9, (u, v) => { const a = u * TAU, k = Math.abs(((u * 8) % 1) - 0.5) * 2, R = 0.022 + 0.066 * v ** 1.35, r = R * (1 + (0.16 * k - 0.05) * Math.sin(Math.min(1, v * 1.3) * Math.PI) ** 0.6); return { p: V(Math.cos(a) * r, 0.036 + 0.104 * v, Math.sin(a) * r), u: [u, v], ao: 0.55 + 0.45 * k }; }, { mode: m.trim, flip: false }), B);
  G.add(lathe([[0.080, 0.136], [0.094, 0.140], [0.098, 0.148], [0.092, 0.156], [0.080, 0.160], [0.084, 0.196], [0.098, 0.202], [0.102, 0.210], [0.096, 0.218], [0.104, 0.30], [0.118, 0.42]], 40, { mode: m.trim, sharp: 55 }), B); { const bd = lathe([[0.001, -0.017], [0.012, -0.012], [0.017, 0], [0.012, 0.012], [0.001, 0.017]], 8, { mode: m.trim, sharp: 90 }); for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; G.add(bd, B.clone().multiply(M4(Math.cos(a) * 0.088, 0.178, Math.sin(a) * 0.088))); } }
  for (let L = 0; L < 2; L++) for (let i = 0; i < 9; i++) { const a = ((i + L * 0.5) / 9) * TAU; G.add(grid(6, 7, (u, v) => { const q = (u * 2 - 1) * Math.sqrt(Math.max(0, 1 - v ** 2.6)) * 0.046, R = 0.100 + (0.062 - 0.016 * L) * v ** 1.4 - q * q * 5 + 0.006 * Math.cos((u - 0.5) * 6); return { p: V(q, 0.212 + (0.105 + 0.035 * L) * v, R), u: [u, v], ao: 0.7 + 0.3 * v }; }, { mode: m.trim }), B.clone().multiply(M4(0, 0, 0, a))); }
  return G;
}
