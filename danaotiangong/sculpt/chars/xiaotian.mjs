// 哮天犬：细犬。深胸、收腹、长颈、窄长的头，一双立耳。站着雕，坐相由姿态给。
// 遮罩：m1 毛区（鼻头、唇、耳内为 0）；m2 裸皮 / ≥.9 口腔
import * as S from '../lib/sdf.mjs';
import { B } from '../lib/mesh.mjs';
import { joints, eyes, neckSkin, beastFace } from './_quad.mjs';
const { v3, sstep, clamp } = S;
export default ({ fast } = {}) => {
  const u = 0.23, C = [0, 1.03, 0.42], pit = 14 * Math.PI / 180, cp = Math.cos(pit), sp = Math.sin(pit), h = (x, y, z) => [x * u, C[1] + (y * cp - z * sp) * u, C[2] + (z * cp + y * sp) * u], r3 = (a, b, c) => [a * u, b * u, c * u], inv = (x, y, z) => { const a = (y - C[1]) / u, b = (z - C[2]) / u; return [x / u, a * cp + b * sp, b * cp - a * sp]; };
  const E = h(0.122, 0.05, 0.2), er = 0.07 * u;
  const J = joints({
    hips: [0, 0.68, -0.3], spine: [0, 0.69, -0.1], chest: [0, 0.67, 0.12], neck: [0, 0.78, 0.23], fingL1: [0, 0.9, 0.3], head: h(0, -0.02, -0.18), jaw: h(0, -0.1, 0.08), eyeL: E, lidUL: E, lidDL: E, browL: h(0.13, 0.15, 0.22), mouthL: h(0.12, -0.12, 0.42), indexL1: h(0.17, 0.2, -0.08), indexL2: h(0.22, 0.6, -0.12),
    clavL: [0.06, 0.76, 0.12], armL: [0.08, 0.56, 0.21], foreL: [0.085, 0.43, 0.1], handL: [0.085, 0.17, 0.135], thumbL1: [0.085, 0.055, 0.15], thumbL2: [0.085, 0.01, 0.2],
    legL: [0.075, 0.63, -0.32], shinL: [0.1, 0.42, -0.22], footL: [0.09, 0.2, -0.43], toeL: [0.09, 0.052, -0.385],
  }, 1.25);
  for (let i = 0; i < 8; i++) { const t = i / 7; J['tail' + (i + 1)] = [0, 0.67 - 0.42 * t + 0.1 * t ** 4, -0.42 - 0.16 * t - 0.08 * t * t]; }
  let body = S.union(0.09, S.ellipsoid([0.105, 0.185, 0.19], [0, 0.62, 0.1]), S.ellipsoid([0.1, 0.13, 0.2], [0, 0.655, -0.1]), S.ellipsoid([0.105, 0.115, 0.15], [0, 0.66, -0.3]), S.ellipsoid([0.05, 0.05, 0.16], [0, 0.755, 0.08]));
  body = body.add(S.ellipsoid([0.055, 0.12, 0.08], [0.06, 0.62, 0.2], [20, 0, 0]).mirrorX(0.03), 0.05).push([0, 0.5, -0.2], [0.14, 0.09, 0.14], -0.03).push2([0.1, 0.62, -0.18], [0.05, 0.1, 0.07], -0.012).stroke2([[0.09, 0.7, 0.04], [0.1, 0.6, 0.0], [0.085, 0.5, 0.02]], 0.025, -0.006);
  const poll = h(0, 0, -0.2); body = body.add(S.tube([[0, 0.68, 0.14], [0, 0.78, 0.215], [0, 0.9, 0.29], poll], [[0.092, 0.135], [0.064, 0.096], [0.05, 0.07], [0.048, 0.062]], { up: [0, 0.4, 0.9], seg: 36 }), 0.06);
  const L = (p, r) => S.tube(p, r, { seg: 60 }), toes = (x, z) => S.union(0.006, ...[-0.024, -0.008, 0.008, 0.024].map((d, i) => S.capsule([x + d * 0.8, 0.034, z], [x + d, 0.017, z + (i % 3 ? 0.058 : 0.046)], 0.014, 0.0125)), S.ellipsoid([0.03, 0.022, 0.035], [x, 0.03, z]));
  const fore = L([[0.065, 0.64, 0.17], [0.082, 0.55, 0.19], [0.085, 0.45, 0.115], [0.085, 0.36, 0.118], [0.085, 0.26, 0.13], [0.085, 0.175, 0.137], [0.085, 0.1, 0.143], [0.085, 0.045, 0.152]], [0.07, 0.06, 0.044, 0.034, 0.0255, 0.0265, 0.0225, 0.025]), hind = L([[0.055, 0.64, -0.31], [0.085, 0.53, -0.29], [0.1, 0.43, -0.255], [0.097, 0.33, -0.33], [0.092, 0.235, -0.41], [0.09, 0.19, -0.425], [0.09, 0.12, -0.405], [0.09, 0.045, -0.383]], [0.09, 0.085, 0.062, 0.036, 0.021, 0.025, 0.0215, 0.024]);
  const legs = S.union(0.015, fore, hind, toes(0.085, 0.155), toes(0.09, -0.378)).inter(S.plane([0, -1, 0], -0.004), 0.004).mirrorX(0.01);
  const tail = S.tube([1, 2, 3, 4, 5, 6, 7, 8].map((i) => J['tail' + i]), [0.028, 0.021, 0.017, 0.0145, 0.013, 0.011, 0.009, 0.005], { seg: 50 });
  // —— 头：平额、窄吻、薄唇
  let head = S.union(0.05 * u, S.ellipsoid(r3(0.185, 0.19, 0.27), h(0, 0.045, -0.02)), S.ellipsoid(r3(0.12, 0.13, 0.17), h(0.085, -0.045, 0.02)).mirrorX(0.03 * u), S.tube([h(0, 0.02, 0.12), h(0, -0.02, 0.38), h(0, -0.04, 0.66), h(0, -0.045, 0.8)], [[0.145 * u, 0.15 * u], [0.095 * u, 0.1 * u], [0.075 * u, 0.078 * u], [0.06 * u, 0.062 * u]], { up: [0, 0.4, 0.9] }), S.tube([h(0, -0.11, 0.12), h(0, -0.125, 0.45), h(0, -0.125, 0.7)], [[0.1 * u, 0.06 * u], [0.066 * u, 0.045 * u], [0.05 * u, 0.034 * u]], { up: [0, 0.4, 0.9] }));
  head = head.add(S.tube([h(0.06, 0.12, 0.24), h(0.125, 0.135, 0.19), h(0.175, 0.08, 0.08)], [0.018 * u, 0.026 * u, 0.018 * u]).mirrorX(), 0.05 * u).push(h(0, 0.14, 0.2), r3(0.04, 0.08, 0.16), -0.015 * u).push2(h(0.13, -0.01, 0.3), r3(0.05, 0.05, 0.12), -0.012 * u);
  const nose = S.ellipsoid(r3(0.06, 0.052, 0.05), h(0, 0.0, 0.855)); head = head.add(nose, 0.012 * u).sub(S.ellipsoid(r3(0.014, 0.018, 0.03), h(0.032, -0.005, 0.9), [0, 25, 0]).mirrorX(), 0.006 * u).stroke([h(0, -0.02, 0.91), h(0, -0.075, 0.88)], 0.012 * u, -0.006 * u);
  const gapY = (z) => -0.088 - 0.03 * clamp((0.75 - z) / 0.4) ** 1.5, lip = fast ? 0.011 : 0.0065, pts = [0.36, 0.5, 0.65, 0.8, 0.95];
  head = head.sub(S.extrude([...pts.map((z, i) => [z, gapY(z) + lip * (i ? 1 : 0.3)]), ...pts.slice().reverse().map((z, i) => [z, gapY(z) - lip * (i < 4 ? 1 : 0.3)])].map(([a, b]) => [-a * u, b * u]), 0.5 * u).rot(0, 90, 0).rot(14, 0, 0).at(C), 0.006 * u);
  const ey = eyes({ c: E, er, yaw: 38, tilt: 16, look: 24, up: 0.5, dn: 0.42, vox: 0.0006, t: er * 0.12, tris: 700, lidTris: 600 }); head = head.sub(ey.socket, 0.006 * u);
  const es = [[0, -0.05], [0.085, 0.02], [0.105, 0.14], [0.07, 0.34], [0.01, 0.52], [-0.02, 0.5], [-0.075, 0.3], [-0.1, 0.12], [-0.08, 0.02]].map((p) => p.map((q) => q * u));
  const ear = S.extrude(es, 0.04 * u, { smooth: true, round: 0.01 * u, curve: -0.13 * u }).sub(S.extrude(es.map(([a, b]) => [a * 0.7, 0.02 * u + b * 0.82]), 0.04 * u, { smooth: true, round: 0.006 * u, curve: -0.13 * u }).at(0, 0, 0.03 * u), 0.008 * u);
  head = head.add(ear.rot(-10, 26, -10).at(h(0.125, 0.19, -0.07)).mirrorX(), 0.025 * u);
  const all = body.add(legs, 0.035).add(tail, 0.03).add(head, 0.03);
  const inM = (X, Y, Z) => Z > 0.36 && Z < 0.93 && Math.abs(X) < 0.12 && Math.abs(Y - gapY(Z)) < lip * 1.8;
  const m1 = (x, y, z, n) => { const [X, Y, Z] = inv(x, y, z); if (Y > -0.4 && Z > 0.3) { if (inM(X, Y, Z)) return 0; return 1 - Math.max(sstep(0.83, 0.86, Z + Y * 0.2) * sstep(-0.075, -0.06, Y), 0.8 * (1 - sstep(0.014, 0.035, Math.abs(Y - gapY(Z))))); } if (Y > 0.3 && Math.abs(X) > 0.04) return 1 - 0.75 * sstep(0.15, 0.6, n[2]); return 1; };
  const m2 = (x, y, z, n) => { const [X, Y, Z] = inv(x, y, z); return Y > -0.4 && inM(X, Y, Z) && Math.abs(n[0]) < 0.8 ? 1 : 0; };
  const co = h(0.1, -0.13, 0.37), face = beastFace({ gap: (ax, z) => { const Z = clamp((z - C[2]) / u / cp - 0.04, 0, 0.95); return h(0, gapY(Z), Z)[1]; }, corner: co, front: h(0, -0.09, 0.88)[2], size: 0.2 * u, brow: [J.browL, r3(0.09, 0.08, 0.12)] });
  const over = neckSkin([[[0, 0.79, 0.21], [0, 0.8, 0.6], 0.06], [[0, 0.9, 0.3], [0, 0.8, 0.6], 0.045], [h(0, 0, -0.16), [0, 0.45, 0.9], 0.03]], { face, skip: (x, y, z) => y < 0.62 || z < 0.05, ear: (ax, y, z) => { const [X, Y, Z] = inv(ax, y, z); return sstep(0.19, 0.27, Y) * sstep(0.03, 0.07, X) * (Z < 0.1 ? 1 : 0); } });
  const heat = { bones: ['hips', 'spine', 'chest', 'neck', 'clavL', 'clavR', 'armL', 'armR', 'foreL', 'foreR', 'handL', 'handR', 'thumbL1', 'thumbR1', ...B.legs, ...B.tail], k: 1.2, over };
  const ncen = [0, 0.845, 0.262], coll = S.torus(0.0675, 0.0085).scale([0.92, 1, 1.22]).rot(33, 0, 0).at(ncen).add(S.torus(0.014, 0.0035, [0, 0, 0], [90, 0, 0]).at(0, 0.79, 0.332)).add(S.ellipsoid([0.013, 0.017, 0.009], [0, 0.763, 0.339]), 0.002);
  return { H: 1.25, joints: J, meta: { ...ey.meta, headH: u * 0.8 }, parts: {
    body: { sdf: all, voxel: 0.0027, tris: 9000, dense: { at: (x, y, z) => { const [X, Y, Z] = inv(x, y, z); return Y > -0.35 && Z > -0.3 ? 1 : 0; }, tris: 7000 }, m1, m2, skin: heat },
    collar: { sdf: coll, voxel: 0.0016, tris: 1800, m2: (x, y) => (y < 0.774 ? 1 : 0), skin: (x, y, z) => ({ neck: 0.5, fingL1: 0.5 }) }, ...ey.parts,
  } };
};
