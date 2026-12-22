// 困惑的胖鱼：一只圆鼓鼓的身子，厚嘴唇往下撇，两只圆眼一高一低地看人。面朝 +Z，长约 .62 米，中心在 [0,.5,0]。
// 骨：hips 身后段 → tail1..4 尾柄与尾鳍；chest/head 前身；armL/R 胸鳍，legL/R 腹鳍，clavL 背鳍
// 遮罩：m1 鳞区（1 鳞，0 脸与唇的光皮）；m2 肚皮浅色 / ≥.9 口腔
import { humanoid } from '../../src/lib/skeleton.js';
import * as S from '../lib/sdf.mjs';
import { eyes, beastFace } from './_quad.mjs';
import { sheet, merge } from '../lib/mesh.mjs';
const { v3, sstep, clamp } = S;
export default ({ fast } = {}) => {
  const y0 = 0.5, P = (x, y, z) => [x, y0 + y, z], J = humanoid({ H: 0.7 }), er = 0.052, E = P(0.1, 0.075, 0.148);
  const set = { hips: P(0, 0, -0.08), spine: P(0, 0, -0.02), chest: P(0, 0, 0.03), neck: P(0, 0, 0.05), head: P(0, 0, 0.07), jaw: P(0, -0.05, 0.1), clavL: P(0, 0.17, -0.02), clavR: P(0, 0.17, -0.02), armL: P(0.135, -0.05, 0.02), armR: P(-0.135, -0.05, 0.02), legL: P(0.05, -0.17, -0.02), legR: P(-0.05, -0.17, -0.02) };
  for (const [k, q] of [['eye', E], ['lidU', E], ['lidD', E], ['brow', P(0.095, 0.145, 0.165)], ['mouth', P(0.062, -0.075, 0.235)]]) { set[k + 'L'] = q; set[k + 'R'] = [-q[0], q[1], q[2]]; }
  for (let i = 0; i < 8; i++) set['tail' + (i + 1)] = P(0, 0.005, -0.15 - 0.055 * i); Object.assign(J, set);
  let b = S.union(0.09, S.ellipsoid([0.155, 0.185, 0.2], P(0, 0, 0.03)), S.ellipsoid([0.1, 0.125, 0.16], P(0, 0.005, -0.12)), S.tube([P(0, 0.005, -0.18), P(0, 0.008, -0.28), P(0, 0.008, -0.32)], [[0.045, 0.07], [0.02, 0.045], [0.014, 0.05]], { up: [1, 0, 0].map((_, i) => [0, 1, 0][i]) }));
  b = b.add(S.ellipsoid([0.075, 0.06, 0.07], P(0.075, -0.045, 0.14)).mirrorX(0.03), 0.05); // 腮帮子
  b = b.add(S.ellipsoid([0.105, 0.05, 0.05], P(0, 0.135, 0.12)), 0.06).stroke2([P(0.13, 0.11, 0.045), P(0.165, 0.0, 0.03), P(0.13, -0.11, 0.05)], 0.02, -0.009, { sharp: true }).push2([0.17, y0, 0.055], [0.05, 0.12, 0.03], 0.008);
  // 厚嘴唇：上下两片肉圈，嘴角往下撇
  const lipP = (s) => [-1, -0.7, -0.35, 0, 0.35, 0.7, 1].map((t) => P(t * 0.064, -0.052 - 0.032 * t * t + s * 0.013 * (1 - t * t), 0.238 - 0.032 * t * t + 0.005 * s)), rr = (a) => [0.55, 0.85, 1, 1.05, 1, 0.85, 0.55].map((k) => a * k);
  b = b.add(S.ellipsoid([0.08, 0.055, 0.06], P(0, -0.055, 0.175)), 0.04).add(S.tube(lipP(1.05), rr(0.0175), { seg: 40 }), 0.014).add(S.tube(lipP(-1.15), rr(0.0185), { seg: 40 }), 0.014);
  const gap = (x) => -0.053 - 0.032 * Math.min(1, Math.abs(x) / 0.064) ** 2, sl = []; const W = 0.06, lw = fast ? 0.0035 : 0.0024; for (let i = 0; i <= 16; i++) { const x = -W + (2 * W * i) / 16; sl.push([x, gap(x) + lw * Math.sqrt(Math.max(0, 1 - (x / W) ** 4))]); } for (let i = 15; i > 0; i--) { const x = -W + (2 * W * i) / 16; sl.push([x, gap(x) - lw * Math.sqrt(Math.max(0, 1 - (x / W) ** 4))]); }
  b = b.sub(S.extrude(sl, 0.08).at(0, y0, 0.25), 0.003).sub(S.ellipsoid([0.04, 0.016, 0.03], P(0, -0.062, 0.2)), 0.003);
  b = b.sub(S.ellipsoid([0.007, 0.006, 0.012], P(0.024, 0.02, 0.232), [0, 20, 0]).mirrorX(), 0.004); // 鼻孔
  b = b.add(S.tube([P(0.038, 0.158, 0.168), P(0.092, 0.143, 0.17), P(0.146, 0.1, 0.135)], [0.0125, 0.0155, 0.009]).mirrorX(), 0.016); // 眉肉
  const ey = eyes({ c: E, er, yaw: 34, tilt: 0, look: 22, up: 0.98, dn: 0.95, vox: 0.0012, t: er * 0.12, bulge: 0.4 }); b = b.add(S.sphere(er * 1.12, v3.add(E, [-0.006, 0, -0.012])).mirrorX(), 0.012).sub(ey.socket, 0.004);
  // 鳍：放射状鳍条的薄片
  const fan = (o, a0, a1, len, dir, side, ray = 9, o2) => sheet((u, v) => { const a = a0 + (a1 - a0) * u, l = len(u) * (0.93 + 0.07 * Math.cos(u * ray * 2 * Math.PI)), r = v * l, f = dir(a), q = o2 ? v3.mix(o, o2, u) : o, wv = 0.004 * Math.sin(u * ray * 2 * Math.PI) * (0.3 + v) + 0.02 * v * v * Math.sin(u * 5 + 1); return [q[0] + f[0] * r + side[0] * wv, q[1] + f[1] * r + side[1] * wv, q[2] + f[2] * r + side[2] * wv]; }, { nu: 64, nv: 12, thick: 0.0022 });
  const yz = (a) => [0, Math.sin(a), Math.cos(a)], tailF = fan(P(0, 0.05, -0.31), 1.95, 4.33, (u) => 0.2 * (0.72 + 0.55 * Math.abs(u - 0.5) * 2), yz, [1, 0, 0], 11, P(0, -0.035, -0.31)), dors = fan(P(0, 0.17, 0.05), 1.75, 2.75, (u) => 0.125 - 0.06 * u + 0.02 * Math.sin(u * 3), yz, [1, 0, 0], 10, P(0, 0.115, -0.15)), anal = fan(P(0, -0.12, -0.12), 3.9, 4.6, () => 0.075, yz, [1, 0, 0], 5, P(0, -0.09, -0.19));
  const pd = (m) => (a) => v3.norm([m * 0.85, Math.sin(a) * 0.9, -Math.abs(Math.cos(a)) * 0.9 - 0.2]), pec = (m) => fan(P(m * 0.135, -0.035, 0.03), 0.55, -1.25, (u) => 0.13 * (0.75 + 0.35 * Math.sin(u * 3)), pd(m), [0, 0.6, 0.6], 6, P(m * 0.13, -0.075, 0.015)), pel = (m) => fan(P(m * 0.04, -0.165, 0.03), -0.4, 0.8, () => 0.075, (a) => v3.norm([m * (0.5 + 0.3 * a), -0.8, -0.6 * a - 0.3]), [0, 0, 1], 4, P(m * 0.045, -0.16, -0.02));
  const bodySkin = (x, y, z) => { const o = {}; let k; if (z > -0.02) { const f = { jaw: 0 }; const hd = sstep(-0.02, 0.08, z); const ff = face(x, y, z); let t = 0; for (const q in ff) { o[q] = ff[q] * hd; t += o[q]; } o.head = hd * (1 - Math.min(1, t)); o.hips = 1 - hd; return o; } const s = clamp((-0.1 - z) / 0.055, 0, 5), i = Math.floor(s), f = s - i; if (z > -0.1) return { hips: 1 }; o[i ? 'tail' + i : 'hips'] = 1 - f; o['tail' + (i + 1)] = f; return o; };
  const face = beastFace({ gap: (ax) => y0 + gap(ax), corner: P(0.06, -0.082, 0.205), front: 0.25, size: 0.11, throat: y0 - 0.12, brow: [P(0.095, 0.13, 0.165), [0.07, 0.045, 0.06]] });
  const mIn = (x, y, z) => z > 0.17 && Math.abs(x) < W && Math.abs(y - y0 - gap(x)) < lw * 2.2 && z < 0.236 - 5 * x * x;
  const tailSkin = (x, y, z) => { const s = clamp((-0.26 - z) / 0.055, 0, 5.9), i = Math.floor(s), f = s - i; return { ['tail' + (2 + i)]: 1 - f, ['tail' + (3 + i)]: f }; };
  return { H: 0.7, joints: J, meta: { ...ey.meta, len: 0.62, cen: y0 }, parts: {
    body: { sdf: b, voxel: 0.0022, tris: 9000, dense: { at: (x, y, z) => (z > 0.09 ? 1 : 0), tris: 7000 }, m1: (x, y, z) => 1 - Math.max(sstep(0.075, 0.12, z + 0.35 * Math.max(0, y0 + 0.02 - y)), 0), m2: (x, y, z, n) => (mIn(x, y, z) ? 1 : 0.8 * sstep(0.25, -0.6, n[1] + (y - y0) * 3)), skin: bodySkin },
    tail: { mesh: tailF, skin: tailSkin, ao: false }, dorsal: { mesh: merge([dors]), skin: 'clavL', ao: false }, anal: { mesh: anal, skin: 'tail1', ao: false }, pecL: { mesh: pec(1), skin: 'armL', ao: false }, pecR: { mesh: pec(-1), skin: 'armR', ao: false }, pelL: { mesh: pel(1), skin: 'legL', ao: false }, pelR: { mesh: pel(-1), skin: 'legR', ao: false }, ...ey.parts,
  } };
};
