// 四足动物雕刻的公用件（不是角色）。骨名借用人形骨架，关节放到兽身上，演出件 src/cast/quad.js 按同一套约定解算：
//   前腿 clav 肩胛 → arm 肩端 → fore 肘 → hand 腕(俗称前膝) → thumb1 球节 → thumb2 蹄尖
//   后腿 leg 髋 → shin 膝(在腹侧) → foot 飞节(俗称后膝，朝后) → toe 球节
//   颈两节：neck → fingL1 → head；耳：indexL1/indexR1（耳尖 index*2）；尾 tail1..8
import { humanoid } from '../../src/lib/skeleton.js';
import * as S from '../lib/sdf.mjs';
const { v3, sstep, clamp } = S;
export const NECK2 = 'fingL1';
/** 只写左侧与中线，右侧镜像；没写到的骨头给无害的默认 */
export function joints(o, H = 1.4) {
  const J = humanoid({ H }); for (const k in o) { J[k] = [...o[k]]; const m = k.match(/^(.*)L(\d?)$/); if (m && Math.abs(o[k][0]) > 1e-6) J[`${m[1]}R${m[2]}`] = [-o[k][0], o[k][1], o[k][2]]; }
  J.fingL2 = [...J.head]; J.fingR1 = [...J.neck]; J.fingR2 = [...J.neck]; return J;
}
/** 镜像出单独的右侧件（眼睑用） */
export const flipX = (q) => new S.SDF((g, x, y, z) => q.gen(g, g.v(`-${x}`), y, z), [[-q.bb[1][0], q.bb[0][1], q.bb[0][2]], [-q.bb[0][0], q.bb[1][1], q.bb[1][2]]]);
/**
 * 一双眼与四片眼睑。c 左眼中心, er 半径, yaw 眼朝外多少度, tilt 眼尾上挑, look 瞳孔朝外多少度(默认 yaw*.8), up/dn 睑缘张角(弧度), t 睑厚, vox
 */
export function eyes({ c, er, yaw = 30, tilt = 6, look = yaw * 0.8, up = 0.72, dn = 0.66, t = er * 0.09, vox = 0.0011, lidTris = 800, tris = 1000, bulge = 0.548 }) {
  const ry = (look * Math.PI) / 180, cs = Math.cos(ry), sn = Math.sin(ry), dir = [sn, 0, cs];
  const ball = S.union(er * 0.03, S.sphere(er), S.ellipsoid([er * 0.62, er * 0.62, er * 0.47], [0, 0, er * bulge]).rot(0, look, 0)).at(c);
  const uv = (m) => (x, y, z) => { const p = [(x * m - c[0]) / er, (y - c[1]) / er, (z - c[2]) / er], a = p[0] * cs - p[2] * sn, b = p[1], f = v3.dot(p, dir) > 0 ? 1 : 2 / Math.hypot(a, b, 1e-3); return [a * f * m, b * f]; };
  const lo = er + t * 1.3, li = er + t * 0.3, sh = S.sphere(lo).sub(S.sphere(li)), off = er * 0.07;
  const U = sh.inter(S.plane([0, -Math.cos(up), Math.sin(up)], off), t * 0.12).inter(S.plane([0, 0, -1], er * 0.95)), D = S.sphere(lo + t * 0.22).sub(S.sphere(li)).inter(S.plane([0, Math.cos(dn), Math.sin(dn)], off), t * 0.12).inter(S.plane([0, 0, -1], er * 0.4));
  const M = S.rotMat([0, yaw, tilt]), put = (s, m) => { const q = s.rot(0, yaw, tilt).at(c); return m > 0 ? q : flipX(q); };
  const edge = (m, a, up) => (x, y, z) => { const p = [x * m - c[0], y - c[1], z - c[2]], q = [0, 1, 2].map((i) => M[i] * p[0] + M[3 + i] * p[1] + M[6 + i] * p[2]); return 1 - sstep(er * 0.03, er * 0.12, Math.abs((up ? -1 : 1) * q[1] * Math.cos(a) + q[2] * Math.sin(a) - off)); };
  const P = {}; for (const [s, m] of [['L', 1], ['R', -1]]) {
    P['eye' + s] = { sdf: m > 0 ? ball : flipX(ball), voxel: vox, tris, skin: 'eye' + s, uv: uv(m) };
    P['lidU' + s] = { sdf: put(U, m), voxel: vox * 0.8, tris: lidTris, skin: 'lidU' + s, ao: false, m1: edge(m, up, true) }; P['lidD' + s] = { sdf: put(D, m), voxel: vox * 0.8, tris: lidTris * 0.8 | 0, skin: 'lidD' + s, ao: false, m1: edge(m, dn, false) };
  }
  return { parts: P, socket: S.sphere(er + t * 0.95, c).mirrorX(), er, meta: { eyeR: er, eyeYaw: yaw } };
}
const gsm = (d, w) => sstep(-w, w, d);
/**
 * 颈与头的权重：几片“扇面”从胸口排到后脑，依次把点交给 neck → fingL1 → head。planes:[[过点],[法线],过渡半宽]×3。
 * face(x,y,z) 给出脸上的细分权重（剩余归 head）；ears:[左耳关节, 半径, 起始高度]；inBody(p) 为真时不参与（前腿、胸底）
 */
export function neckSkin(planes, { face, ear, skip } = {}) {
  const P = planes.map(([p, n, w]) => ({ p, n: v3.norm(n), w }));
  return (x, y, z) => {
    if (skip && skip(x, y, z)) return null; const q = [0, y, z], s = P.map((a) => gsm(v3.dot(v3.sub(q, a.p), a.n), a.w)); if (s[0] <= 0.003) return null;
    const hd = s[0] * s[1] * s[2], o = { neck: s[0] * (1 - s[1]), [NECK2]: s[0] * s[1] * (1 - s[2]) }; let left = 1;
    if (ear && hd > 0.5) { const b = x > 0 ? 'indexL1' : 'indexR1', k = ear(Math.abs(x), y, z); if (k > 0) { o[b] = k * hd; left -= k; } }
    if (face && hd > 0.3) { const f = face(x, y, z); let t = 0; for (const b in f) t += f[b]; const k = t > 1 ? 1 / t : 1; for (const b in f) o[b] = (o[b] || 0) + f[b] * k * left * hd; left *= 1 - Math.min(1, t); }
    o.head = left * hd; return o;
  };
}
/** 兽脸：下颌、嘴角、眉。gap(ax,z)→嘴缝高度；corner 嘴角 [x,y,z]；front 嘴最前 z；brow:[中心,半径] */
export function beastFace({ gap, corner, front, brow, size, throat }) {
  const len = front - corner[2]; return (x, y, z) => {
    const o = {}, ax = Math.abs(x), s = x > 0 ? 'L' : 'R', behind = sstep(corner[2] + len * 0.12, corner[2] - size * 0.35, z), wd = 0.0006 + behind * size * 0.28, d = y - gap(ax, z);
    let j = 1 - sstep(-wd, wd, d + wd * 0.2); j *= sstep(corner[2] - size * 0.75, corner[2] - size * 0.05, z); if (throat) j *= 1 - 0.8 * sstep(throat, throat - size * 0.5, y); if (j > 0.003) o.jaw = j;
    const c = Math.max(0, 1 - ((ax - corner[0]) ** 2 + (y - corner[1]) ** 2 + (z - corner[2]) ** 2) / (size * 0.42) ** 2); if (c > 0) { const k = c * c * 0.85; o.jaw = (o.jaw || 0) * (1 - k * 0.75); o['mouth' + s] = k * (1 - (o.jaw || 0) * 0.3); }
    if (brow) { const [b, r] = brow, e = Math.max(0, 1 - ((ax - b[0]) / r[0]) ** 2 - ((y - b[1]) / r[1]) ** 2 - ((z - b[2]) / r[2]) ** 2); if (e > 0) o['brow' + s] = e * e; }
    return o;
  };
}
/** 一簇毛：扁而尖的弧形泥条 */
export const lock = (pts, w, t, o = {}) => S.tube(pts, pts.map((_, i) => { const u = i / (pts.length - 1), k = Math.pow(Math.max(0, 1 - u ** 2.2), 0.7) * (0.75 + 0.25 * Math.min(1, u * 4)); return [Math.max(0.0006, w * k), Math.max(0.0005, t * (0.35 + 0.65 * k) * (u > 0.98 ? 0.2 : 1))]; }), { seg: 26, ...o });

/** 麻花辫：沿 path(t)→[x,y,z] 编三股，w(t) 半宽，turns 扭数。股与股之间留沟 */
export function braid(path, w, turns = 5, seg = 90) {
  const st = (k) => { const P = [], R = []; for (let i = 0; i <= seg; i++) { const t = i / seg, p = path(t), q = path(Math.min(1, t + 0.01)), T = v3.norm(v3.sub(t < 1 ? q : p, t < 1 ? p : path(0.99))), n = v3.norm(v3.cross([1, 0, 0], T)), a = (t * turns + k / 3) * 2 * Math.PI, W = w(t); P.push([p[0] + Math.sin(a) * W * 0.62, p[1] + n[1] * Math.sin(2 * a) * W * 0.36, p[2] + n[2] * Math.sin(2 * a) * W * 0.36]); R.push(W * 0.47); } return S.tube(P, R, { seg: seg * 2 }); };
  return S.union(0.0015, st(0), st(1), st(2));
}
/** 蝴蝶结：两只圆环耳、两条燕尾、中间一个结。宽 2s，朝 +Z，原点在结心 */
export const bow = (s) => { const loop = S.tube([[0.04 * s, 0, 0], [0.45 * s, 0.34 * s, 0.1 * s], [0.98 * s, 0.3 * s, 0.03 * s], [0.95 * s, -0.12 * s, 0], [0.45 * s, -0.12 * s, 0.05 * s], [0.04 * s, 0, 0.02 * s]], [[0.13 * s, 0.03 * s], [0.24 * s, 0.032 * s], [0.27 * s, 0.032 * s], [0.25 * s, 0.032 * s], [0.18 * s, 0.032 * s], [0.12 * s, 0.03 * s]], { up: [0, 0, 1], seg: 48 }), tail = S.tube([[0.03 * s, -0.05 * s, 0.03 * s], [0.25 * s, -0.5 * s, 0.1 * s], [0.4 * s, -1.05 * s, 0.02 * s]], [[0.08 * s, 0.028 * s], [0.16 * s, 0.028 * s], [0.2 * s, 0.026 * s]], { up: [0, 0, 1] }); return S.union(0.02 * s, loop, tail).mirrorX().add(S.ellipsoid([0.16 * s, 0.17 * s, 0.13 * s], [0, 0, 0.05 * s]), 0.02 * s); };
/** 尾巴部件按长度分给 tail1..8 */
export const tailSkin = (J) => { const P = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => J['tail' + i]); return (x, y, z) => { let b = 0, bd = 1e9, bt = 0; for (let i = 0; i < 7; i++) { const d = v3.sub(P[i + 1], P[i]), t = clamp(v3.dot(v3.sub([x, y, z], P[i]), d) / v3.dot(d, d)), q = v3.dist([x, y, z], v3.add(P[i], d, t)); if (q < bd) { bd = q; b = i; bt = t; } } const k = 0.5 * sstep(0.5, 1, bt), l = 0.5 * (1 - sstep(0, 0.5, bt)), o = { ['tail' + (b + 1)]: 1 - k - (b ? l : 0) }; o['tail' + (b + 2)] = k; if (b) o['tail' + b] = l; return o; }; };

/** 一大簇毛：几股细毛并排、长短错落，股与股之间自然有沟 */
export const clump = (pts, w, t, { n = 4, up, k = 0.004, seed = 1 } = {}) => {
  const fr = S.frames(pts, 24, { up }), L = []; for (let i = 0; i < n; i++) { const q = n > 1 ? (i / (n - 1)) * 2 - 1 : 0, r = Math.sin(seed * 12.9 + i * 78.2) * 0.5, m = Math.max(8, Math.round(24 * (1 - 0.16 * Math.abs(q) - 0.14 * Math.abs(r)))), P = []; for (let j = 0; j <= m; j++) { const u = j / 24, f = 1 - 0.25 * u + 0.3 * r * u * u; P.push(v3.add(v3.add(fr.P[j], fr.U[j], q * w * 0.68 * f), fr.V[j], (Math.cos(q * 1.3) - 0.6) * t * 0.5 + r * t * 0.35)); } L.push(lock(P, (w / n) * 1.55, t * 0.8, { up })); }
  return S.union(k, ...L);
};
