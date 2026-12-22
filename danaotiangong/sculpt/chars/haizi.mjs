// 灯下人家的小孩。五六岁，1.08 米，三头身：大脑门、圆腮、眼睛长得低而大（和小猴一样是全脸最大的东西），小翘鼻，小嘴。
// 男孩：桃子头（脑门一撮桃形的头发，尖朝下，和全片的桃呼应），后脑勺一根细辫；蓝布小袄袖子长出一截。女孩：两个小揪揪、花布袄，脸与身子共用。
// 眼睑照小猴的做法是独立球壳：睁大、闭紧都干净，壳沿正好当双眼皮。遮罩：m1 = 青头皮/睑缘线，m2 = 红润，≥.9 口腔内壁。脸蛋的皴红由材质逐像素画（meta.cy/u/cz）。
import { humanoid } from '../../src/lib/skeleton.js';
import * as S from '../lib/sdf.mjs';
import { B, faceSkin, tubeMesh as tubeM, merge, meshOf } from '../lib/mesh.mjs';
import { renshou } from './_renlian.mjs';
const { v3, sstep, clamp, lerp } = S, TAU = Math.PI * 2;
const tubeMesh = (p, r, o) => tubeM(p, r.length < 2 ? [r[0], r[0]] : r, o); // 等粗的管子只写一个半径

export const make = ({ fast = false } = {}) => {
  const H = 1.08, heads = 3.36, u = 0.36, /* 头比骨架的头高大一圈，下巴才陷得进领口，不露长脖子 */ cy = H - u * 0.5 - 0.014, cz = 0.014;
  const J = humanoid({ H, heads, leg: 0.355, shoulder: 0.088, hip: 0.058, arm: 0.385, armDeg: 48, stance: 1.1 });
  const h = (x, y, z) => [x * u, cy + y * u, cz + z * u], r3 = (a, b, c) => [a * u, b * u, c * u], loc = (x, y, z) => [x / u, (y - cy) / u, (z - cz) / u];
  const E = { x: 0.172, y: -0.055, z: 0.205, r: 0.124, yaw: 13, tilt: 5 }, er = E.r * u, M = { y: -0.292, w: 0.088, z: 0.352, curve: 0.012 };
  for (const [s, m] of [['L', 1], ['R', -1]]) { J['eye' + s] = h(m * E.x, E.y, E.z); J['lidU' + s] = [...J['eye' + s]]; J['lidD' + s] = [...J['eye' + s]]; J['brow' + s] = h(m * 0.175, 0.115, 0.345); J['mouth' + s] = h(m * M.w, M.y + M.curve, M.z - 0.03); }
  J.jaw = h(0, -0.17, 0.0);
  const eyeL = J.eyeL;

  // —— 头：大脑门、圆腮、短下巴
  let s = S.union(0.1 * u, S.ellipsoid(r3(0.412, 0.392, 0.43), h(0, 0.108, -0.05)), S.ellipsoid(r3(0.345, 0.3, 0.295), h(0, -0.115, 0.06)), S.ellipsoid(r3(0.165, 0.14, 0.155), h(0.17, -0.2, 0.14)).mirrorX(0.03 * u));
  s = s.add(S.ellipsoid(r3(0.105, 0.06, 0.085), h(0, -0.368, 0.2)), 0.12 * u).add(S.ellipsoid(r3(0.045, 0.032, 0.035), h(0, -0.385, 0.268)), 0.06 * u); // 小下巴，前面一点点肉
  s = s.push2(h(E.x, E.y + 0.01, 0.34), r3(0.17, 0.15, 0.18), -0.034 * u).push2(h(0.31, 0.03, 0.17), r3(0.09, 0.12, 0.13), -0.012 * u);
  s = s.add(S.ellipsoid(r3(0.1, 0.062, 0.05), h(0, M.y + 0.004, M.z - 0.058)), 0.09 * u); // 嘴部微微鼓起
  // 鼻：几乎没有鼻梁，一颗小翘鼻头
  const nose = S.union(0.018 * u, S.tube([h(0, 0.0, 0.318), h(0, -0.08, 0.342), h(0, -0.142, 0.372)], [0.024 * u, 0.022 * u, 0.028 * u]), S.sphere(0.0318 * u, h(0, -0.153, 0.381)), S.ellipsoid(r3(0.02, 0.016, 0.024), h(0.03, -0.162, 0.364)).mirrorX());
  s = s.add(nose, 0.032 * u).sub(S.ellipsoid(r3(0.0095, 0.0068, 0.02), h(0.0185, -0.179, 0.389), [-30, 12, 26]).mirrorX(), 0.006 * u);
  // 唇
  const W = M.w, seam = (x) => { const k = Math.min(1.25, Math.abs(x) / W); return M.y + M.curve * k * k - 0.0045 * Math.exp(-((x / (W * 0.2)) ** 2)); }, zl = (x, d = 0) => M.z + d - (x / W) ** 2 * 0.032;
  const lip = (pts, r) => S.tube(pts.map((q) => h(...q)), r.map((x) => x * u)).mirrorX(0.006 * u);
  s = s.add(lip([[0, seam(0) + 0.0125, zl(0, 0.004)], [W * 0.32, seam(W * 0.32) + 0.0155, zl(W * 0.32, 0.002)], [W * 0.7, seam(W * 0.7) + 0.009, zl(W * 0.7, -0.004)], [W, seam(W) + 0.002, zl(W, -0.012)]], [0.0135, 0.0145, 0.0105, 0.005]), 0.012 * u);
  s = s.add(lip([[0, seam(0) - 0.0155, zl(0, -0.007)], [W * 0.36, seam(W * 0.36) - 0.0145, zl(W * 0.36, -0.006)], [W * 0.72, seam(W * 0.72) - 0.009, zl(W * 0.72, -0.01)], [W * 0.98, seam(W) - 0.002, zl(W, -0.013)]], [0.0175, 0.0168, 0.0115, 0.005]), 0.013 * u);
  s = s.push(h(0, M.y - 0.052, M.z - 0.012), r3(0.055, 0.02, 0.04), -0.008 * u).stroke([h(0, -0.215, 0.42), h(0, M.y + 0.034, 0.42)], 0.014 * u, -0.0042 * u, { taper: 0.4 }).push2(h(W * 1.16, M.y + M.curve, M.z - 0.05), r3(0.028, 0.03, 0.05), -0.006 * u);
  const g = (fast ? 0.0066 : 0.0036), cr = []; for (let i = 0; i <= 40; i++) { const k = i <= 20 ? i : 40 - i, x = -W * 0.97 + (2 * W * 0.97 * k) / 20, sg = i <= 20 ? 1 : -1; if (i === 40) break; cr.push([x * u, (seam(x) + sg * g * Math.sqrt(Math.max(0.02, 1 - (x / W) ** 6))) * u]); }
  const cav = [W * 0.92, 0.056, 0.085], cavC = [0, M.y - 0.004, M.z - 0.104];
  s = s.sub(S.extrude(cr, 0.18 * u).at(0, cy, cz + (M.z - 0.01) * u), 0.005 * u).sub(S.ellipsoid(r3(...cav), h(...cavC)), 0);
  // 招风耳：剃了头的孩子，两只耳朵就是剪影
  { const k = 1.16, pts = [[-0.02, -0.1], [0.03, -0.1], [0.062, -0.04], [0.092, 0.04], [0.078, 0.105], [0.02, 0.125], [-0.035, 0.085], [-0.045, 0.0]].map(([a, b]) => [a * u * k, b * u * k]);
    let ear = S.extrude(pts, 0.034 * u * k, { smooth: true, round: 0.013 * u * k, curve: -0.3 * u }); ear = ear.sub(S.extrude(pts.map(([a, b]) => [a * 0.7 + 0.004 * u, b * 0.72 + 0.012 * u]), 0.03 * u, { smooth: true, round: 0.008 * u }).at(0, 0, 0.026 * u * k), 0.013 * u).add(S.tube([[0.012 * u, 0.07 * u, 0.006 * u], [0.038 * u, 0.0, 0.008 * u], [0.012 * u, -0.06 * u, 0.008 * u]], [0.008 * u, 0.012 * u, 0.009 * u]), 0.01 * u);
    s = s.add(ear.rot(0, 90 - 42, 0).rot(-8, 0, -5).at(h(0.383, -0.055, -0.045)).mirrorX(), 0.018 * u); }
  const skull = s; // 头发、眉毛贴着它长
  const n0 = h(0, -0.28, -0.06), n1 = [0, J.neck[1] - 0.022, -0.012], neck = S.tube([n0, v3.mix(n0, n1, 0.5), n1], [0.048, 0.045, 0.043]);
  s = s.add(neck, 0.045 * u).sub(S.sphere(er + 0.0062 * u, eyeL).mirrorX(), 0.007 * u);
  const head = s;

  // —— 眼与眼睑
  const eye = S.union(0.004, S.sphere(er), S.ellipsoid([er * 0.62, er * 0.62, er * 0.47], [0, 0, er * 0.548])).inter(S.plane([0, 0, -1], er * 0.2));
  const eyeUv = (c) => (x, y, z) => { const a = (x - c[0]) / er, b = (y - c[1]) / er, f = z > c[2] ? 1 : 2 / Math.hypot(a, b, 1e-3); return [a * f, b * f]; };
  const lidO = er + 0.0118 * u, lidI = er + 0.0026 * u, shell = S.sphere(lidO).sub(S.sphere(lidI)), nU = v3.norm([-0.16, -Math.cos(0.68), Math.sin(0.68)]), nD = v3.norm([-0.1, Math.cos(0.62), Math.sin(0.62)]), hU = er * 0.05, hD = er * 0.04;
  const lidU = shell.inter(S.plane(nU, hU), 0.0016).inter(S.plane([0, 0, -1], er * 0.9)), lidD = S.sphere(lidO + 0.0018 * u).sub(S.sphere(lidI)).inter(S.plane(nD, hD), 0.0016).inter(S.plane([0, 0, -1], er * 0.35));
  const side = (q0, m) => { const q = q0.rot(0, E.yaw, E.tilt).at(eyeL); return m > 0 ? q : new S.SDF((G, x, y, z) => q.gen(G, G.v(`-${x}`), y, z), [[-q.bb[1][0], q.bb[0][1], q.bb[0][2]], [-q.bb[0][0], q.bb[1][1], q.bb[1][2]]]); };
  const lm = S.rotMat([0, E.yaw, E.tilt]), toLid = (p, m) => { const q = [p[0] * m - eyeL[0], p[1] - eyeL[1], p[2] - eyeL[2]]; return [0, 1, 2].map((i) => lm[i] * q[0] + lm[3 + i] * q[1] + lm[6 + i] * q[2]); }, fromLid = (c, m) => { const w = [0, 1, 2].map((r) => lm[r * 3] * c[0] + lm[r * 3 + 1] * c[1] + lm[r * 3 + 2] * c[2]); return [m * (eyeL[0] + w[0]), eyeL[1] + w[1], eyeL[2] + w[2]]; };
  const edge = (m, n, hh, k) => (x, y, z) => k * (1 - sstep(0.001, 0.0034, hh - v3.dot(toLid([x, y, z], m), n)));
  const lidTint = (m) => (x, y, z) => 0.2 + 0.3 * (1 - sstep(0.002, 0.03, hU - v3.dot(toLid([x, y, z], m), nU))); // 合眼时上眼皮透一点粉，不像蛋壳
  // 睫毛：睑缘一道细线，外侧几根长的往上翘
  const ax = v3.norm(v3.sub([1, 0, 0], v3.mul(nU, nU[0]))), az0 = v3.cross(ax, nU), az = az0[2] > 0 ? az0 : v3.mul(az0, -1), lidE = (a, R, d = 0) => { const rr = Math.sqrt(R * R - hU * hU); return v3.add(v3.add(v3.mul(ax, Math.sin(a) * rr), az, Math.cos(a) * rr), nU, hU + d); };
  const lashOne = (m) => { const ps = [], ln = []; for (let i = 0; i <= 14; i++) ln.push(fromLid(lidE(lerp(-1.1, 1.32, i / 14), lidO * 0.992, -0.0002), m)); ps.push(tubeMesh(ln, [0.0008, 0.0014, 0.0019, 0.0021, 0.0011], { seg: 14, rad: 4 }));
    for (let i = 0; i < 6; i++) { const k = i / 5, a = lerp(0.3, 1.2, k), L = u * (0.008 + 0.012 * Math.pow(k, 1.3)) * (0.85 + 0.3 * Math.abs(Math.sin(i * 5.3))), p = lidE(a, lidO * 0.99), o = v3.norm([p[0] * (0.7 + 0.8 * k), 0, p[2]]), q = v3.add(v3.add(p, o, L * 0.62), [0, 1, 0], -L * 0.1), e = v3.add(v3.add(p, o, L * 0.95), [0, 1, 0], L * 0.42); ps.push(tubeMesh([p, q, e].map((w) => fromLid(w, m)), [0.00115, 0.0009, 0.0001], { seg: 4, rad: 3, caps: false })); } return merge(ps); };
  // —— 眉：短、淡、毛茸茸，一束束贴着眉骨
  const browC = S.spline([[0.09, 0.103, 0], [0.142, 0.128, 0], [0.2, 0.127, 0], [0.252, 0.095, 0]], 24), bw = S.spline([[0.013], [0.0185], [0.016], [0.006]], 24);
  const onSk = (X, Y, up) => { const p = skull.hit(h(X, Y, 0.7), [0, 0, -1]); return p ? [p[0], p[1], p[2] + up * u] : h(X, Y, 0.3); };
  const browM = () => { const ps = []; for (const m of [1, -1]) { const fl = (p) => [m * p[0], p[1], p[2]], pts = [], ro = [], N = 12; for (let i = 0; i <= N; i++) { const j = Math.min(23, Math.round(i / N * 23)), k = i / N, w = (0.003 + 0.0135 * Math.pow(Math.sin(Math.PI * Math.pow(k, 0.62)), 0.8)) * (1 - 0.35 * k); pts.push(fl(onSk(browC[j][0], browC[j][1], 0.0004))); ro.push([w * u, 0.0042 * u]); } ps.push(tubeMesh(pts, ro, { seg: 14, rad: 5, up: [0, 0.35, 1] }));
    } return merge(ps); };

  // —— 桃子头：脑门顶上一片桃形的头发，两瓣在上、尖落在额心；头发从瓣根往尖上梳
  const nz = S.noise, el = 38 * Math.PI / 180, outl = S.spline([[0, -0.262], [0.045, -0.218], [0.135, -0.15], [0.218, -0.045], [0.232, 0.07], [0.175, 0.152], [0.085, 0.176], [0, 0.138]], 48);
  // 桃形轮廓的极坐标半径：中间厚、边上贴着头皮薄下去，不像扣了块瓦
  const pc = -0.04, Rt = outl.map(([a, b]) => [Math.atan2(a, -(b - pc)), Math.hypot(a, b - pc)]), peachR = (a) => { a = Math.abs(a); let i = 1; while (i < Rt.length - 1 && Rt[i][0] < a) i++; const [a0, r0] = Rt[i - 1], [a1, r1] = Rt[i]; return lerp(r0, r1, clamp((a - a0) / (a1 - a0 || 1e-6))); };
  const flatP = (x, y, z) => { const Y = (y - cy) / u - 0.12, Z = (z - cz) / u + 0.02; return [x / u, Y * Math.cos(el) - Z * Math.sin(el), Y * Math.sin(el) + Z * Math.cos(el)]; };
  const thick = (x, y, z) => { const [X, T, D] = flatP(x, y, z); if (D < 0) return -0.03 * u; const q = Math.hypot(X, T - pc) / peachR(Math.atan2(X, -(T - pc))); if (q > 1.12) return -0.03 * u; const a = Math.atan2(X, T + 0.42), k = q < 1 ? Math.sqrt(1 - q * q * q) : -(q - 1) * 4; return u * (0.052 * k + (q < 1 ? k : 0) * (0.0062 * Math.sin(a * 40 + 2.2 * nz(X * 7, T * 3.4, 3)) + 0.0032 * Math.sin(a * 93 + 4 * nz(X * 11, T * 4, 9)) + 0.006 * (nz(X * 6 + 3, T * 2, 1) - 0.5))); };
  const tao = skull.displace(thick, 0.066 * u).inter(S.plane([0, 0, -1], -cz), 0).sub(skull.round(-0.012 * u), 0);
  // 后脑勺一小片圆发，辫子从这里长出来
  const TB = h(0, 0.06, -0.47), coin = skull.round(0.018 * u).inter(S.sphere(0.09 * u, h(0, 0.07, -0.465)), 0.014 * u).sub(skull.round(-0.01 * u), 0);
  const tuft = (pts, w, t = 0.3) => tubeMesh(pts, [[w * 0.5 * u, w * t * u], [w * u, w * t * u], [w * 0.75 * u, w * t * 0.8 * u], [0.001 * u, 0.001 * u]], { seg: 7, rad: 5, up: [0, 0.35, 1] });
  const onHead = (x, y, lift) => { const p = skull.hit(h(x, y, 1.1), [0, 0, -1], 2) || h(x, y, 0.3); return [p[0], p[1], p[2] + lift * u]; };
  // 尖上几缕散的，额前那根最不听话
  const wisps = [[0.0, -0.012, 0.034], [0.03, 0.028, 0.028], [-0.034, -0.05, 0.028]].map(([x, dx, w]) => tuft([onHead(x * 0.9, 0.27, 0.02), onHead(x, 0.2, 0.034), onHead(x + (dx - x) * 0.6, 0.135, 0.03), onHead(dx, 0.075 + Math.abs(x) * 0.7, 0.016)], w));
  const cow = [[0.012, 1], [-0.014, -0.8]].map(([x, d]) => tuft([h(x, 0.46, 0.13), h(x + 0.012 * d, 0.535, 0.125), h(x + 0.06 * d, 0.585, 0.1), h(x + 0.125 * d, 0.585, 0.06)], 0.036, 0.3)); // 瓣根翘起两片，像桃子带的两片叶
  // 细辫：三股
  const bp = [TB, h(0, -0.02, -0.545), h(0, -0.18, -0.545), h(0, -0.38, -0.5), h(0, -0.56, -0.47), h(0, -0.74, -0.46)], bc = S.spline(bp, 160); { const L = [0]; for (let i = 1; i < 160; i++) L.push(L[i - 1] + v3.dist(bc[i], bc[i - 1])); for (let i = 0; i < 8; i++) { const l = L[159] * i / 8; let j = 1; while (j < 159 && L[j] < l) j++; J['tail' + (i + 1)] = v3.mix(bc[j - 1], bc[j], clamp((l - L[j - 1]) / (L[j] - L[j - 1]))); } }
  const bAt = (t) => { const f = clamp(t) * 159, i = Math.min(158, Math.floor(f)); return v3.mix(bc[i], bc[i + 1], f - i); }, bT = (t) => v3.norm(v3.sub(bAt(Math.min(1, t + 0.02)), bAt(Math.max(0, t - 0.02))));
  const strand3 = [0, 1, 2].map((q) => { const N = 26, pts = [], ro = []; for (let i = 0; i <= N; i++) { const t = 0.86 * i / N, c = bAt(t), d = bT(t), n = v3.cross([1, 0, 0], d), ph = t * 26 + q * TAU / 3, rr = 0.0125 * (1 - 0.35 * t); pts.push(v3.add(v3.add(c, [1, 0, 0], Math.sin(ph) * rr * 0.72), n, Math.sin(ph * 2) * rr * 0.36)); ro.push(rr * 0.62); } return tubeMesh(pts, ro, { seg: N, rad: 4 }); });
  const tie = S.tube([bAt(0.85), bAt(0.9)], [0.0085, 0.0085]).add(S.torus(0.008, 0.0028, bAt(0.875)), 0.001), tail = [-1, 0, 1].map((k) => tubeMesh([bAt(0.88), v3.add(bAt(0.94), [k * 0.004, 0, 0]), v3.add(bAt(1), [k * 0.009, -0.004 * Math.abs(k), 0.003 * k])], [0.0062, 0.0075, 0.0006], { seg: 5, rad: 5 }));
  const chain = (x, y, z) => { let b = 1e9, i0 = 0; for (let i = 0; i < 160; i += 2) { const d = (bc[i][0] - x) ** 2 * 0.2 + (bc[i][1] - y) ** 2 + (bc[i][2] - z) ** 2; if (d < b) { b = d; i0 = i; } } const q = (i0 / 159) * 8 - 0.5, i = Math.floor(q), f = sstep(0, 1, q - i), o = {}, put = (n, w) => { const k = 'tail' + clamp(n + 1, 1, 8); o[k] = (o[k] || 0) + w; }; put(i, 1 - f); put(i + 1, f); return o; };

  // —— 女孩的头发：中分的一层，两个小揪揪扎着红头绳，齐眉的薄刘海
  const line = S.custom((x, y, z) => { const X = Math.abs(x) / u, Y = (y - cy) / u, Z = (z - cz) / u, l = Z > 0.02 ? 0.24 - 0.2 * sstep(0.2, 0.38, X) - 0.05 * sstep(0.36, 0.42, X) : lerp(-0.3, -0.03, sstep(-0.16, 0.02, Z)); return (l - Y) * 0.5 * u; }, [[-1, 0, -1], [1, 2, 1]]);
  const bunC = [0.27, 0.43, -0.03], bd = v3.norm([0.62, 0.72, 0.02]), bh = (x, y, z) => h(bunC[0] + x, bunC[1] + y, bunC[2] + z), pull = (x, y, z) => { const X = Math.abs(x) / u, Y = (y - cy) / u, Z = (z - cz) / u, a = Math.atan2(Z - bunC[2], Math.hypot(X - bunC[0], (Y - bunC[1]) * 1.0) * Math.sign(bunC[0] - X + 0.35 * (Y - 0.3) + 1e-4)); return u * (0.0055 * Math.sin(a * 23 + 2 * nz(X * 8, Y * 8, Z * 8)) + 0.003 * Math.sin(a * 51)); };
  const cap = skull.round(0.03 * u).displace(pull, 0.01 * u).inter(line, 0.018 * u).sub(skull.round(-0.01 * u), 0).stroke([h(0, 0.36, 0.38), h(0, 0.53, 0.12), h(0, 0.5, -0.2), h(0, 0.25, -0.5)], 0.014 * u, -0.016 * u, { taper: 0.15 });
  const bun = S.ellipsoid(r3(0.105, 0.1, 0.105)).displace((x, y, z) => { const a = Math.atan2(z, x), r = Math.hypot(x, z) / (0.1 * u); return u * (0.009 * Math.sin(a * 3 + r * 4.4 + (y / u) * 15) + 0.0028 * Math.sin(a * 17 + y / u * 60)); }, 0.014 * u).rot(0, 0, -40).at(bh(0.055, 0.065, 0));
  const hairN = cap.add(bun.mirrorX(), 0.012 * u);
  const spr = [1, -1].flatMap((m) => [[0.35, 0.1, 0.05], [-0.1, 0.25, 0.3], [0.1, 0.2, -0.35]].map(([a, b, c]) => { const p = bh(0.1, 0.12, 0); p[0] *= m; const q = v3.norm([m * (bd[0] + a), bd[1] + b, c]); return tuft([v3.add(p, q, -0.02 * u), v3.add(p, q, 0.05 * u), v3.add(v3.add(p, q, 0.09 * u), [0, 1, 0], -0.01 * u), v3.add(v3.add(p, q, 0.12 * u), [0, 1, 0], -0.03 * u)], 0.028, 0.5); }));
  const bang = [-0.2, -0.145, -0.09, -0.035, 0.02, 0.075, 0.13, 0.185, 0.24].map((x, i) => { const y = 0.165 - 0.75 * x * x + 0.012 * Math.sin(i * 2.7); return tuft([onHead(x * 0.6, 0.4, 0.02), onHead(x * 0.8, 0.32, 0.034), onHead(x * 0.95, y + 0.075, 0.036), onHead(x + 0.01 * Math.sin(i * 4), y, 0.022)], 0.038, 0.24); });
  const sideL = [1, -1].flatMap((m) => [tuft([h(m * 0.37, 0.12, 0.12), h(m * 0.402, 0.0, 0.11), h(m * 0.4, -0.13, 0.1), h(m * 0.375, -0.26, 0.12)], 0.034)]);
  const ringB = (c, d, r, k) => { const y = v3.norm(d), x = v3.norm(v3.cross(y, [0, 0, 1])), z = v3.cross(x, y); return S.tube(Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * TAU; return v3.add(v3.add(c, x, Math.cos(a) * r), z, Math.sin(a) * r); }), [[k, k * 1.5]], { closed: true, seg: 28, up: d }); };
  const knot = S.union(0.002, ringB(bh(0.0, 0.0, 0), bd, 0.058 * u, 0.012 * u), S.ellipsoid(r3(0.03, 0.018, 0.012), bh(0.035, -0.02, 0.07), [0, 0, 30]), S.ellipsoid(r3(0.03, 0.018, 0.012), bh(-0.03, 0.02, 0.07), [0, 0, -40]), S.sphere(0.013 * u, bh(0, 0, 0.068))).mirrorX();

  // —— 身
  const A = J.armL, El = J.foreL, W0 = J.handL, dF = v3.norm(v3.sub(W0, El)), pn = v3.norm([dF[1], -dF[0], 0]), al = (a, b, t, o = [0, 0, 0]) => v3.add(v3.mix(a, b, t), o), kk = 0.06 * H;
  const dy = J.neck[1] - 0.662; // 下面的高度按颈根 0.662 米写，整段上移
  const T = S.union(0.05, S.ellipsoid([0.08, 0.092, 0.07], [0, 0.58 + dy, -0.004]), S.ellipsoid([0.101, 0.115, 0.102], [0, 0.465 + dy * 0.5, 0.012]), S.ellipsoid([0.1, 0.075, 0.088], [0, 0.4, -0.004]));
  const slv = [v3.add(A, [-0.045, 0.006, 0]), al(A, El, 0.12), al(A, El, 0.55), al(A, El, 0.95), al(El, W0, 0.3), al(El, W0, 0.75), al(El, W0, 1.08), al(El, W0, 1.28), al(El, W0, 1.42)];
  const fold = (x, y, z) => { const X = Math.abs(x); let d = 0.0022 * (nz(x * 17, y * 17, z * 17) - 0.5) * 2; if (X > 0.1) { const q = [X, y, z], t = v3.dot(v3.sub(q, El), dF), e = Math.exp(-((t / 0.05) ** 2)), c = Math.exp(-(((t - 0.17) / 0.055) ** 2)); d += 0.0042 * e * Math.sin(t * 170 + z * 40) + 0.0046 * c * Math.sin(t * 210 + 14 * z + 2 * nz(z * 30, y * 30, 5)); } else { const a = Math.atan2(z, x); d += 0.0035 * sstep(0.46, 0.33, y) * Math.sin(a * 9 + 2.5 * nz(x * 9, y * 9, z * 9)) + 0.0022 * Math.exp(-(((y - 0.53) / 0.05) ** 2)) * Math.sin(y * 150 + 9 * X + 3 * nz(x * 14, 2, z * 14)); } return d; };
  const bodyC = S.union(0.03, T.round(0.014), S.cone(0.15, 0.106, 0.17, 0.012, [0, 0.39, 0]).scale([1, 1, 0.94]));
  const torso = bodyC.add(S.capsule([0, 0.625 + dy, -0.004], [0, 0.65 + dy, -0.004], 0.07, 0.062), 0.03);
  let coat = torso.inter(S.plane([0, -1, 0], -0.318), 0.006).add(S.tube(slv, [0.044, 0.053, 0.053, 0.049, 0.049, 0.05, 0.051, 0.052, 0.051], { seg: 40 }).mirrorX(), 0.036).displace(fold, 0.008);
  // 下摆只裁身子：袖子垂得比下摆还低，一刀裁会把袖口削掉半边
  coat = coat.inter(S.plane([0, 1, 0], 0.668 + dy), 0.004).sub(S.cone(0.142, 0.122, 0.07, 0, [0, 0.335, 0]).scale([1, 1, 0.92]), 0.004).sub(S.tube([al(El, W0, 0.95), al(El, W0, 1.25), al(El, W0, 1.6)], [0.03, 0.04, 0.045]).mirrorX(), 0.004).sub(S.capsule([0, 0.62 + dy, -0.006], [0, 0.72 + dy, -0.004], 0.046, 0.05), 0.004);
  const shellT = torso.displace(fold, 0.008); // 不带袖子的身子：量下摆时射线不会先撞上袖口
  const hem = (y, r) => Array.from({ length: 36 }, (_, i) => { const a = (i / 36) * TAU, p = shellT.hit([Math.sin(a) * 0.4, y, Math.cos(a) * 0.4], [-Math.sin(a), 0, -Math.cos(a)]) || [Math.sin(a) * 0.14, y, Math.cos(a) * 0.13]; return v3.add(p, [Math.sin(a), 0, Math.cos(a)], r); });
  // 立领：微微敞着，露出里头的白衬领
  const colR = (y, r, k, w) => S.tube(Array.from({ length: 22 }, (_, i) => { const a = (0.045 + 0.91 * i / 21) * TAU; return [Math.sin(a) * r, y - 0.012 * Math.cos(a), Math.cos(a) * r * 0.98 - 0.005]; }), [[k, w]], { seg: 44, up: [0, 1, 0] }), collar = colR(0.672 + dy, 0.0618, 0.0042, 0.0165), inner = colR(0.684 + dy, 0.0528, 0.0028, 0.0155);
  // 滚边：下摆、袖口、领口、前襟，一圈深色细布条
  const cuffR = (m) => { const y = dF, x = v3.norm(v3.cross(y, [0, 0, 1])), z = v3.cross(x, y), c = al(El, W0, 1.44); return Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * TAU, q = v3.add(c, v3.add(v3.mul(x, Math.cos(a)), z, Math.sin(a)), 0.0495); return [m * q[0], q[1], q[2]]; }); };
  const front = (x0, x1, y0, y1, n = 16, bow = 0) => Array.from({ length: n + 1 }, (_, i) => { const k = i / n, x = lerp(x0, x1, k) + bow * Math.sin(k * Math.PI), y = lerp(y0, y1, k), p = coat.hit([x, y, 0.4], [0, 0, -1]) || [x, y, 0.1]; return [p[0], p[1], p[2] + 0.0022]; });
  const ringT = (P, r) => tubeMesh([...P, P[0], P[1]].slice(0, P.length + 1), [[r * 0.62, r * 1.5]], { seg: P.length, rad: 4, up: [0, 1, 0], caps: false });
  const trimC = [ringT(hem(0.33, 0.0006), 0.0052), tubeMesh(cuffR(1).concat([cuffR(1)[0]]), [[0.003, 0.0085]], { seg: 18, rad: 4, up: dF, caps: false }), tubeMesh(cuffR(-1).concat([cuffR(-1)[0]]), [[0.003, 0.0085]], { seg: 18, rad: 4, up: [-dF[0], dF[1], dF[2]], caps: false }), tubeMesh(Array.from({ length: 23 }, (_, i) => { const a = (0.045 + 0.91 * i / 22) * TAU; return [Math.sin(a) * 0.0622, 0.6885 + dy - 0.012 * Math.cos(a), Math.cos(a) * 0.062 - 0.005]; }), [[0.0036, 0.0036]], { seg: 22, rad: 5 })];
  const fNan = front(0.004, 0.004, 0.652 + dy, 0.332), fNv = [...front(0.012, 0.085, 0.648 + dy, 0.585 + dy, 8), ...front(0.09, 0.104, 0.572 + dy, 0.45, 8).slice(1)];
  const strip = (P, w) => meshOf(S.tube(P, [[w, 0.0026]], { seg: P.length * 2, up: [0, 0, 1] }), { voxel: 0.0016, tris: 190 }); // 这条走雕刻：管子网格在领口下会翻面，露出一截发白的反面
  const trimNan = merge([...trimC, strip(fNan, 0.0055)]), trimNv = merge([...trimC, strip(fNv, 0.0055)]);
  // 盘扣：一颗布疙瘩，两边各一条盘起来的布带
  const pan = (x, y, dx = 0.03, tilt = 0) => { const p0 = coat.hit([x, y, 0.4], [0, 0, -1]) || [x, y, 0.1], on = (a, b) => { const p = coat.hit([x + a, y + b, 0.4], [0, 0, -1]) || p0; return [p[0], p[1], p[2] + 0.0062]; }; const loop = (m) => tubeMesh([on(m * 0.005, 0.0016), on(m * dx * 0.62, 0.0022 + tilt * m * 0.6), on(m * dx, 0.0052 + tilt * m), on(m * dx * 1.16, tilt * m), on(m * dx, -0.0048 + tilt * m), on(m * dx * 0.62, -0.0024 + tilt * m * 0.6), on(m * 0.005, -0.0018)], [0.0026], { seg: 11, rad: 3 }); const b = v3.add(on(0, 0), [0, 0, 1], 0.003); return [loop(1), loop(-1), tubeMesh([v3.add(b, [0, 0.0066, 0]), v3.add(b, [0, 0.004, 0]), b, v3.add(b, [0, -0.004, 0]), v3.add(b, [0, -0.0066, 0])], [0.0008, 0.0062, 0.0082, 0.0062, 0.0008], { seg: 6, rad: 7, up: [0, 0, 1] })]; };
  const kouNan = merge([0.65, 0.565, 0.475, 0.388].flatMap((y) => pan(0.004, y))), kouNv = merge([...pan(0.05, 0.617 + dy, 0.022, -0.006), ...pan(0.094, 0.55 + dy, 0.018, -0.004), ...pan(0.101, 0.48, 0.018)]);
  // 补丁：贴着衣面的一小块布，四周粗针脚
  const patch = (base, c, n, w, hh, rot) => { const f = v3.norm(n), x = v3.norm(v3.sub(v3.cross([0, 1, 0], f), [0, 0, 0])), y = v3.cross(f, x), ca = Math.cos(rot), sa = Math.sin(rot), X = v3.add(v3.mul(x, ca), y, sa), Y = v3.add(v3.mul(y, ca), x, -sa);
    const m = [X[0], Y[0], f[0], X[1], Y[1], f[1], X[2], Y[2], f[2]], sd = base.round(0.0044).inter(S.box([w, hh, 0.09], 0.006).rot(m).at(c), 0.0012).sub(base.round(-0.002), 0), st = []; const N = Math.round((w + hh) * 2 / 0.0135);
    for (let i = 0; i < N; i++) { const t = (i / N) * 2 * (w + hh), ww = w / 2 - 0.004, h2 = hh / 2 - 0.004; let px, py, tx, ty; if (t < w) { px = -w / 2 + t; py = -h2; tx = 0; ty = 1; } else if (t < w + hh) { px = ww; py = -hh / 2 + t - w; tx = 1; ty = 0; } else if (t < 2 * w + hh) { px = w / 2 - (t - w - hh); py = h2; tx = 0; ty = 1; } else { px = -ww; py = hh / 2 - (t - 2 * w - hh); tx = 1; ty = 0; } px = clamp(px, -ww, ww); py = clamp(py, -h2, h2);
      const at = (q) => { const o = v3.add(v3.add(v3.add(c, X, px + tx * q), Y, py + ty * q), f, 0.08), p = base.hit(o, v3.mul(f, -1), 0.3); return p && v3.add(p, f, 0.0052); }, j = 0.0045 + 0.0012 * Math.sin(i * 7), a = at(-j), b = at(0), e = at(j); if (a && b && e) st.push(tubeMesh([v3.add(a, f, -0.0016), b, v3.add(e, f, -0.0016)], [0.0011], { seg: 2, rad: 3, caps: false })); } return { sd, st: merge(st) }; };
  const p1 = patch(coat, [0.066, 0.405, 0.11], [0.45, 0, 1], 0.06, 0.054, 0.12), elR = [-El[0], El[1], El[2]], p2 = patch(coat, v3.add(elR, [-0.02, 0.02, 0.045]), [-0.45, 0.42, 1], 0.05, 0.062, -0.3);

  const Hd = renshou({ W0, dir: dF, pn, kk, fat: 1.28 }), hands = Hd.hand.add(S.tube([al(El, W0, 0.72), al(El, W0, 1.02)], [0.026, 0.023]), 0.012);
  const L = J.legL, Kn = J.shinL, Ft = J.footL;
  const pants = S.tube([al(L, Kn, 0.06), al(L, Kn, 0.4), al(L, Kn, 0.85), al(Kn, Ft, 0.2), al(Kn, Ft, 0.55), al(Kn, Ft, 0.78), al(Kn, Ft, 0.9)], [0.05, 0.062, 0.058, 0.056, 0.055, 0.047, 0.034], { seg: 30 }).displace((x, y, z) => { const a = Math.atan2(z, Math.abs(x) - L[0]); return 0.004 * sstep(0.24, 0.1, y) * Math.sin(a * 8 + 2 * nz(x * 20, y * 20, z * 20)) + 0.0036 * sstep(0.32, 0.2, y) * Math.sin(y * 105 + Math.sin(a * 2) * 2.4); }, 0.008).mirrorX(0.02).add(S.ellipsoid([0.094, 0.055, 0.08], [0, 0.365, 0]), 0.03);
  const p3 = patch(pants, v3.add(J.shinR, [-0.004, 0.0, 0.06]), [-0.15, 0, 1], 0.052, 0.046, 0.2);
  const ft = (x, y, z) => [Ft[0] + x, y, Ft[2] + z], shoe = S.union(0.018, S.tube([ft(0, 0.034, -0.022), ft(0.001, 0.034, 0.03), ft(0.004, 0.032, 0.083)], [[0.031, 0.03], [0.032, 0.026], [0.034, 0.022]], { up: [0, 1, 0] }), S.tube([ft(0, 0.03, -0.012), ft(0, 0.066, -0.012)], [0.032, 0.029])).inter(S.plane([0, 1, 0], 0.066), 0.004).inter(S.plane([0, -1, 0], -0.012), 0.002);
  const soleS = S.extrude([[-0.026, -0.055], [0, -0.061], [0.026, -0.055], [0.032, 0.0], [0.038, 0.07], [0.022, 0.111], [-0.004, 0.115], [-0.026, 0.09], [-0.032, 0.0]].map(([a, b]) => [a, b]), 0.014, { smooth: true, round: 0.003 }).rot(90, 0, 0).at(Ft[0], 0.0085, Ft[2]);

  // —— 蒙皮
  const face = faceSkin(J, { mouth: { y: cy + M.y * u, z: cz + M.z * u, w: W * u }, gap: (x) => cy + seam(x / u) * u, back: cz + 0.0 * u, soft: 0.085 * u, low: cy - 0.56 * u, browR: r3(0.13, 0.075, 0.14), cornerR: 0.095 * u });
  const headSkin = (x, y, z) => { const o = face(x, y, z); let q = 0; for (const b in o) q += o[b]; const yy = y + Math.max(0, z - cz) * 0.3, a = sstep(cy - 0.64 * u, cy - 0.46 * u, yy), c = sstep(J.neck[1] - 0.05, J.neck[1] + 0.03, y); o.head = Math.max(0, 1 - q); for (const b in o) o[b] *= a; o.neck = (1 - a) * c; o.chest = (1 - a) * (1 - c); return o; };
  const browSkin = (x, y, z) => { const o = face(x, y, z); let q = 0; for (const b in o) q += o[b]; for (const b in o) if (!b.startsWith('brow')) { q -= o[b]; delete o[b]; } const B0 = x > 0 ? 'browL' : 'browR', k = Math.max(0.72, o[B0] || 0); return { [B0]: k, head: 1 - k }; }; // 眉毛整条一起走，抬眉时不折成尖角
  const cuffOver = (x, y, z) => { const p = [Math.abs(x), y, z]; if (p[0] < El[0]) return null; const t = v3.dot(v3.sub(p, W0), dF), k = sstep(-0.03, 0.045, t) * 0.6, sd = x > 0 ? 'L' : 'R'; return t < -0.05 ? null : { ['hand' + sd]: k, ['fore' + sd]: 1 - k }; };
  // 下摆不跟腿走得太死：站着是一口小钟，抬腿时前片跟一半
  const hipW = (x, y, z) => { if (Math.abs(x) > 0.17 || y > 0.42) return null; const k = 0.45 * sstep(0.42, 0.31, y), q = sstep(-0.05, 0.05, x); return { hips: 1 - k, legL: k * q, legR: k * (1 - q) }; };
  // 小袄自己配权重：默认按骨头远近分，胸口正中会分到两条胳膊各三成，手一垂前襟就拧成麻花
  const Ya = J.spine[1], Yb = J.chest[1], coatSkin = (x, y, z) => {
    const c = cuffOver(x, y, z); if (c && Math.abs(x) > 0.17) return c; const hw = hipW(x, y, z); if (hw) return hw;
    const p = [Math.abs(x), y, z], sd = x > 0 ? 'L' : 'R', AB = v3.sub(El, A), len = v3.dist(El, A), dA = v3.mul(AB, 1 / len), t = v3.dot(v3.sub(p, A), dA), tf = v3.dot(v3.sub(p, El), dF), near = v3.add(A, dA, clamp(t, 0, len)), dArm = tf > 0 ? -0.05 : v3.dist(p, near) - 0.05, dBody = p[0] - 0.097;
    const arm = tf > 0 ? 1 : sstep(-0.028, 0.034, dBody - dArm) * sstep(-0.035, 0.05, t), fo = arm * sstep(-0.035, 0.035, tf), rest = 1 - arm, clav = rest * 0.55 * sstep(0.035, 0.09, p[0]) * sstep(0.55 + dy, 0.625 + dy, y), b = rest - clav, up = sstep(Yb - 0.045, Yb + 0.045, y), mid = sstep(Ya - 0.05, Ya + 0.05, y);
    return { hips: b * (1 - mid), spine: b * mid * (1 - up), chest: b * mid * up, ['clav' + sd]: clav, ['arm' + sd]: arm - fo, ['fore' + sd]: fo };
  };

  // —— 遮罩
  const mouthIn = (X, Y, Z) => Math.hypot((X - cavC[0]) / cav[0], (Y - cavC[1]) / cav[1], (Z - cavC[2]) / cav[2]) < 1.05 || (Math.abs(X) < W && Math.abs(Y - seam(X)) < g * 1.25 && Z > 0.1 && Z < zl(X, -0.008));
  // 青头皮：发际线绕额头、鬓角、耳后一圈，剃得短短的
  const scalp = (X, Y, Z) => { const ax = Math.abs(X), l = Z > 0.05 ? 0.245 - 0.17 * sstep(0.2, 0.36, ax) : lerp(-0.2, 0.06, sstep(-0.3, 0.05, Z)); return sstep(l - 0.035, l + 0.09, Y) * (ax > 0.385 && Y < 0.14 && Z > -0.16 ? 0 : 1); };
  const m1 = (x, y, z) => { const [X, Y, Z] = loc(x, y, z); if (Y < -0.34) return 0; return 0.4 * scalp(X, Y, Z); };
  const G2 = (X, Y, a, b, r) => Math.exp(-((Math.abs(X) - a) ** 2 + (Y - b) ** 2) / (r * r));
  const m2 = (x, y, z) => { const [X, Y, Z] = loc(x, y, z), ax = Math.abs(X); if (ax > 0.37) return 0.42 * sstep(0.37, 0.43, ax); if (Z < 0.1) return 0; if (mouthIn(X, Y, Z)) return 1; const sy = seam(X), top = sy + 0.029 * (1 - 0.72 * (ax / W) ** 2), bot = sy - 0.035 * (1 - 0.6 * (ax / W) ** 2); let f = 0; if (ax < W * 1.03) f = 0.66 * sstep(top + 0.006, top - 0.005, Y) * sstep(bot - 0.007, bot + 0.004, Y) * sstep(W * 1.03, W * 0.88, ax); return Math.min(0.82, Math.max(f, 0.3 * G2(X, Y, 0, -0.16, 0.045))); };
  const earBox = (x, y, z) => { const [X, Y] = loc(x, y, z); return Math.abs(X) > 0.36 && Y > -0.24 && Y < 0.12 ? 1 : 0; };
  const faceBox = (x, y, z) => { const [X, Y, Z] = loc(x, y, z); return Z > 0.08 && Math.abs(X) < 0.32 && Y > -0.42 && Y < 0.16 ? 1 : 0; }, mouthBox = (x, y, z) => { const [X, Y, Z] = loc(x, y, z); return Z > 0.08 && ((Math.abs(X) < W * 1.15 && Math.abs(Y - M.y) < 0.055) || (Math.abs(X) < 0.06 && Y < -0.1 && Y > -0.21)) ? 1 : 0; };
  // 齿舌
  const arch = (y, r, d) => S.tube([-0.72, -0.4, 0, 0.4, 0.72].map((k) => h(W * k, y + M.curve * 1.6 * k * k, M.z - 0.028 - 0.115 * k * k + d)), [[r * u, r * 1.9 * u]], { up: [0, 1, 0] });
  const teethU = arch(M.y + 0.0265, 0.0085, -0.018), teethD = arch(M.y - 0.033, 0.007, -0.02), tongue = S.ellipsoid(r3(W * 0.56, 0.018, 0.066), h(0, M.y - 0.04, M.z - 0.09));
  const eyeLo = (c) => ({ sdf: eye.at(c).inter(S.plane([0, 0, -1], -c[2] - er * 0.2), 0), voxel: 0.003, tris: 70, uv: eyeUv(c), ao: false });
  // 减面档：远景里只剩几十个像素高，眉、睫毛、扣子、针脚都不要；嘴缝靠 m2 的红
  const loHead = S.union(0.004, skull, neck, S.union(0, S.tube([al(El, W0, 0.9), al(El, W0, 1.6)], [0.026, 0.03])).mirrorX());
  const v = fast ? 1 : 0.8, handSkin = { bones: ['foreL', 'foreR', ...B.hands, 'handL', 'handR'], k: 0.6 };
  return { H, J, u, cy, cz, er, heads, h, S, coat, pants, head, skull, tao, hands, shoe, soleS, hairN, eye, eyeUv, side, lidU, m1, m2, headSkin, coatSkin, handSkin, hipW, bAt, chain, TAU,
    parts: {
      head: { sdf: head, voxel: fast ? 0.0015 : 0.00115, tris: 6700, dense: [{ at: faceBox, tris: 3000 }, { at: mouthBox, tris: 1300 }, { at: earBox, tris: 800 }], m1, m2, skin: headSkin },
      eyeL: { sdf: eye.at(J.eyeL), voxel: er / 17 * v, tris: 560, skin: 'eyeL', uv: eyeUv(J.eyeL) }, eyeR: { sdf: eye.at(J.eyeR), voxel: er / 17 * v, tris: 560, skin: 'eyeR', uv: eyeUv(J.eyeR) },
      lidUL: { sdf: side(lidU, 1), voxel: 0.0011, tris: 400, skin: 'lidUL', ao: false, m1: edge(1, nU, hU, 0.75), m2: lidTint(1) }, lidUR: { sdf: side(lidU, -1), voxel: 0.0011, tris: 400, skin: 'lidUR', ao: false, m1: edge(-1, nU, hU, 0.75), m2: lidTint(-1) },
      lidDL: { sdf: side(lidD, 1), voxel: 0.0011, tris: 200, skin: 'lidDL', ao: false, m2: edge(1, nD, hD, 0.2) }, lidDR: { sdf: side(lidD, -1), voxel: 0.0011, tris: 260, skin: 'lidDR', ao: false, m2: edge(-1, nD, hD, 0.2) },
      lash: { mesh: merge(lashOne(1), lashOne(-1)), skin: (x) => ({ ['lidU' + (x > 0 ? 'L' : 'R')]: 1 }), ao: false, occlude: false }, brows: { mesh: browM(), skin: browSkin, ao: false, occlude: false },
      teethU: { sdf: teethU, voxel: 0.0016, tris: 160, skin: 'head', ao: false }, teethD: { sdf: teethD, voxel: 0.0016, tris: 100, skin: 'jaw', ao: false }, tongue: { sdf: tongue, voxel: 0.002, tris: 90, skin: 'jaw' },
      hair: { sdf: S.union(0, tao, coin), voxel: 0.0015, tris: 1900, skin: 'head' }, wisps: { mesh: merge([...wisps, ...cow]), skin: 'head', ao: { dist: 0.02 } }, braid: { mesh: merge([...strand3, ...tail]), skin: chain, ao: { dist: 0.02, self: false } }, tie: { sdf: tie, voxel: 0.0012, tris: 160, skin: 'tail8', ao: false },
      hairN: { sdf: hairN, voxel: 0.0019, tris: 3000, skin: 'head', occlude: false }, locksN: { mesh: merge([...spr, ...bang, ...sideL]), skin: 'head', ao: { dist: 0.02 } }, knot: { sdf: knot, voxel: 0.0014, tris: 640, skin: 'head', occlude: false, ao: false },
      coat: { sdf: coat, voxel: 0.0022, tris: 4100, skin: coatSkin },
      trimA: { mesh: trimNan, skin: { from: 'coat' }, ao: { dist: 0.03 } }, trimB: { mesh: trimNv, skin: { from: 'coat' }, ao: { dist: 0.03 } }, collar: { sdf: collar, voxel: 0.0018, tris: 360, skin: (x, y) => ({ chest: 0.75, neck: 0.25 }) }, inner: { sdf: inner, voxel: 0.0018, tris: 220, skin: (x, y) => ({ chest: 0.6, neck: 0.4 }) },
      kouA: { mesh: kouNan, skin: { from: 'coat' }, ao: { dist: 0.02 } }, kouB: { mesh: kouNv, skin: { from: 'coat' }, ao: { dist: 0.02 } },
      buA: { sdf: S.union(0, p1.sd, p2.sd), voxel: 0.0016, tris: 420, skin: { from: 'coat' }, occlude: false }, buB: { sdf: p3.sd, voxel: 0.0016, tris: 200, skin: { from: 'pants' }, occlude: false },
      hands: { sdf: hands.mirrorX(), voxel: 0.00125, tris: 2100, skin: handSkin, m2: (x, y, z) => { const p = [Math.abs(x), y, z]; let k = 0.22 * sstep(0.03, 0.09, v3.dot(v3.sub(p, W0), dF)); for (const [c, r] of Hd.nails) k = Math.max(k, 0.5 * (1 - sstep(r * 0.8, r * 2.4, v3.dist(p, c)))); return k; } },
      pants: { sdf: pants, voxel: 0.0026, tris: 1200, skin: { bones: ['hips', ...B.legs] } }, stitch: { mesh: merge([p1.st, p2.st]), skin: { from: 'coat' }, ao: false }, stitchB: { mesh: p3.st, skin: { from: 'pants' }, ao: false },
      loHead: { sdf: loHead, voxel: 0.003, tris: 900, dense: [{ at: faceBox, tris: 330 }], occlude: false, m1, m2: (x, y, z) => Math.min(0.8, m2(x, y, z)), skin: (x, y, z) => (Math.abs(x) > El[0] * 0.8 && y < J.neck[1] - 0.06 ? { ['hand' + (x > 0 ? 'L' : 'R')]: 1 } : y > J.neck[1] + 0.03 ? { head: 1 } : { neck: 1 }) },
      loEyeL: { ...eyeLo(J.eyeL), skin: 'eyeL', occlude: false }, loEyeR: { ...eyeLo(J.eyeR), skin: 'eyeR', occlude: false },
      loHair: { sdf: S.union(0.004, tao, coin, S.tube([bAt(0), bAt(0.3), bAt(0.7), bAt(1)], [0.013, 0.012, 0.009, 0.003])), voxel: 0.0034, tris: 260, skin: 'head', occlude: false }, loHairN: { sdf: hairN, voxel: 0.004, tris: 380, skin: 'head', occlude: false },
      loCoat: { sdf: S.union(0.003, coat, collar), voxel: 0.0044, tris: 520, skin: { from: 'coat' }, occlude: false }, loPants: { sdf: S.union(0.004, pants, shoe.mirrorX()), voxel: 0.0044, tris: 320, skin: { bones: ['hips', ...B.legs] }, occlude: false },
      shoes: { sdf: shoe.mirrorX(), voxel: 0.0022, tris: 640, skin: (x, y, z) => { const sd = x > 0 ? 'L' : 'R', k = sstep(J.toeL[2] - 0.02, J.toeL[2] + 0.012, z); return { ['foot' + sd]: 1 - k, ['toe' + sd]: k }; } }, soles: { sdf: soleS.mirrorX(), voxel: 0.002, tris: 260, skin: (x, y, z) => { const sd = x > 0 ? 'L' : 'R', k = sstep(J.toeL[2] - 0.02, J.toeL[2] + 0.012, z); return { ['foot' + sd]: 1 - k, ['toe' + sd]: k }; } },
    } };
};
export default (o = {}) => { const k = make(o); k.parts = Object.fromEntries([...Object.entries(k.parts)].sort((a, b) => (a[0] === 'pants' ? -1 : 0) - (b[0] === 'pants' ? -1 : 0))); return { H: k.H, joints: k.J, meta: { eyeR: k.er, heads: k.heads, u: k.u, cy: k.cy, cz: k.cz }, parts: k.parts }; };
