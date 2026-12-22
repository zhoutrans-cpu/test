// 成年马的造型（天马、白马共用一副骨肉，用参数拉开差别）。肩高 1.6 米上下，面朝 +Z。
// o: { leg 腿长倍率, slim 躯干厚薄, neck 颈的昂起(1 高昂 0 平), stylish 0..1 概括程度, fast }
// 遮罩：m1 毛区(鼻唇蹄耳内为 0)；m2 裸皮红润 / ≥.9 口腔。
import * as S from '../lib/sdf.mjs';
import { B } from '../lib/mesh.mjs';
import { joints, eyes, neckSkin, beastFace, lock, braid, bow, tailSkin } from './_quad.mjs';
const { v3, sstep, clamp } = S;
export default function horse(o = {}) {
  const { leg = 1, slim = 1, neck: nk = 1, fast, big = 1 } = o, LY = (y) => (y < 0.86 ? y * leg : y - 0.86 + 0.86 * leg), up = 0.86 * (leg - 1), Y = (p) => [p[0], LY(p[1]), p[2]];
  const u = 0.655 * big, pit = (34 - 4 * nk) * Math.PI / 180, cp = Math.cos(pit), sp = Math.sin(pit), C = [0, 1.98 + up + 0.1 * (nk - 1), 0.98 - 0.14 * nk]; // 头：局部 z 沿鼻梁往前下，原点在两眼之间
  const h = (x, y, z) => [x * u, C[1] + (y * cp - z * sp) * u, C[2] + (z * cp + y * sp) * u], r3 = (a, b, c) => [a * u, b * u, c * u], inv = (x, y, z) => { const a = (y - C[1]) / u, b = (z - C[2]) / u; return [x / u, a * cp + b * sp, b * cp - a * sp]; };
  const E = h(0.138, 0.03, 0.055), er = 0.071 * u, poll = h(0, 0.02, -0.2);
  const N0 = Y([0, 1.4, 0.44]), N1 = [0, (N0[1] + poll[1]) / 2 + 0.05, (N0[2] + poll[2]) / 2 + 0.0 - 0.03 * nk];
  const J = joints({
    hips: Y([0, 1.26, -0.52]), spine: Y([0, 1.3, -0.12]), chest: Y([0, 1.28, 0.3]), neck: N0, fingL1: N1, head: poll, jaw: h(0, -0.1, -0.02), eyeL: E, lidUL: E, lidDL: E, browL: h(0.16, 0.13, 0.08), mouthL: h(0.105, -0.17, 0.72), indexL1: h(0.105, 0.17, -0.14), indexL2: h(0.13, 0.42, -0.2),
    clavL: Y([0.13, 1.42, 0.26]), armL: Y([0.18, 1.02, 0.46]), foreL: Y([0.175, 0.86, 0.3]), handL: Y([0.165, 0.46, 0.36]), thumbL1: Y([0.165, 0.18, 0.345]), thumbL2: Y([0.165, 0.02, 0.44]),
    legL: Y([0.15, 1.2, -0.56]), shinL: Y([0.2, 0.9, -0.42]), footL: Y([0.175, 0.54, -0.76]), toeL: Y([0.17, 0.18, -0.7]),
  }, 2.2);
  for (let i = 0; i < 8; i++) { const t = i / 7; J['tail' + (i + 1)] = Y([0, 1.4 - 0.05 * t - 0.95 * Math.pow(t, 1.35), -0.82 - 0.22 * Math.sin(Math.min(1, t * 1.7) * 1.7)]); }
  const w = slim, e = (r, p, q) => S.ellipsoid([r[0] * w, r[1], r[2]], Y(p), q);
  // —— 躯干：深胸、收腹、圆臀；鬐甲略高，背腰一道柔和的下弧
  let body = S.union(0.14, e([0.25, 0.31, 0.34], [0, 1.16, 0.3]), e([0.27, 0.27, 0.42], [0, 1.18, -0.1]), e([0.27, 0.29, 0.31], [0, 1.24, -0.54]), S.ellipsoid([0.1 * w, 0.11, 0.34], Y([0, 1.41, 0.2]), [14, 0, 0]));
  body = body.add(e([0.17, 0.2, 0.16], [0.09, 1.06, 0.5]).mirrorX(0.05), 0.09); // 胸前两块肌肉
  body = body.push([0, LY(1.44), -0.12], [0.2, 0.1, 0.36], -0.012).push([0, LY(1.2), -0.88], [0.04, 0.24, 0.12], -0.03).push2([0.27 * w, LY(0.94), -0.3], [0.1, 0.12, 0.16], -0.04); // 背弧、臀沟、膁窝
  // —— 颈：侧扁，上缘拱起
  const neck = S.tube([Y([0, 1.2, 0.3]), Y([0, 1.4, 0.45]), N1, v3.add(v3.mix(N1, poll, 0.65), [0, 0.035, 0]), poll], [[0.2 * w, 0.34], [0.155 * w, 0.27], [0.112, 0.2], [0.095, 0.165], [0.08, 0.13]], { up: [1, 0, 0].map((x, i) => [0, 0.4, 0.9][i]), seg: 40 });
  body = body.add(neck, 0.1).stroke2([Y([0.12, 1.42, 0.52]), v3.add(N1, [0.1, -0.08, 0.05]), h(0.1, -0.2, -0.16)], 0.03, -0.008);
  // —— 腿：上臂与大腿有肉，管骨细直，关节有骨点
  const L = (p, r) => S.tube(p.map(Y), r, { seg: 64 });
  const fore = L([[0.15, 1.16, 0.36], [0.175, 0.98, 0.37], [0.17, 0.8, 0.335], [0.165, 0.6, 0.35], [0.165, 0.475, 0.362], [0.165, 0.4, 0.352], [0.165, 0.3, 0.346], [0.165, 0.2, 0.343], [0.165, 0.14, 0.368], [0.165, 0.09, 0.396]], [0.14, 0.115, 0.082, 0.056, 0.054, 0.041, 0.035, 0.044, 0.037, 0.05]);
  const hind = L([[0.12, 1.2, -0.55], [0.17, 1.0, -0.5], [0.185, 0.84, -0.54], [0.18, 0.68, -0.67], [0.175, 0.565, -0.755], [0.173, 0.47, -0.752], [0.17, 0.32, -0.722], [0.17, 0.2, -0.702], [0.17, 0.14, -0.678], [0.17, 0.09, -0.65]], [0.2, 0.185, 0.128, 0.07, 0.058, 0.046, 0.038, 0.047, 0.04, 0.052]).add(S.ellipsoid([0.03, 0.05, 0.035], Y([0.174, 0.6, -0.8])), 0.03);
  const fet = (z) => lock([Y([0.166, 0.23, z - 0.01]), Y([0.166, 0.15, z - 0.045]), Y([0.166, 0.1, z - 0.035])], 0.04, 0.03);
  const legs = S.union(0.03, fore, hind, fet(0.345), fet(-0.7)).inter(S.plane([0, -1, 0], -LY(0.07)), 0.008).mirrorX(0.02);
  const hoof = (x, z) => S.lathe([[0.068, 0], [0.07, 0.01], [0.053, 0.095], [0.04, 0.1]], { round: 0.005 }).warp((p) => { p[2] -= (0.1 - p[1]) * 0.35; return p; }, 0.05).at(x, 0, z);
  const hooves = S.union(0, hoof(0.165, 0.395), hoof(0.17, -0.652)).mirrorX();
  // —— 头：宽额、大颊、细鼻梁、方鼻头
  let head = S.union(0.05 * u,
    S.ellipsoid(r3(0.17, 0.165, 0.22), h(0, 0.02, -0.05)), S.ellipsoid(r3(0.105, 0.2, 0.2), h(0.065, -0.15, -0.03)).mirrorX(0.04 * u),
    S.tube([h(0, -0.02, 0.05), h(0, -0.045, 0.3), h(0, -0.075, 0.55), h(0, -0.1, 0.72)], [[0.155 * u, 0.17 * u], [0.118 * u, 0.135 * u], [0.1 * u, 0.112 * u], [0.108 * u, 0.112 * u]], { up: [0, 0.6, 0.8] }), S.ellipsoid(r3(0.08, 0.108, 0.105), h(0.05, -0.085, 0.72)).mirrorX(0.03 * u), S.ellipsoid(r3(0.084, 0.07, 0.135), h(0, -0.195, 0.64)), S.tube([h(0, -0.17, 0.25), h(0, -0.18, 0.6)], [0.1 * u, 0.07 * u]));
  head = head.push2(h(0.13, -0.05, 0.3), r3(0.05, 0.045, 0.2), 0.012 * u).add(S.tube([h(0.095, 0.115, 0.12), h(0.155, 0.115, 0.06), h(0.17, 0.06, -0.04)], [0.014 * u, 0.026 * u, 0.018 * u]).mirrorX(), 0.04 * u);
  const nos = h(0.09, -0.06, 0.79); head = head.add(S.torus(0.032 * u, 0.012 * u).rot(75, 32, 0).at(nos).mirrorX(), 0.03 * u).sub(S.ellipsoid(r3(0.018, 0.034, 0.05), nos, [-30, 30, 15]).mirrorX(), 0.012 * u);
  const gapY = (z) => -0.165 - 0.02 * clamp((0.75 - z) / 0.3) ** 2, lip = fast ? 0.007 : 0.0042;
  head = head.sub(S.extrude([[0.5, gapY(0.5) + lip * 0.4], [0.6, gapY(0.6) + lip], [0.72, gapY(0.72) + lip], [0.9, gapY(0.9) + lip], [0.9, gapY(0.9) - lip], [0.72, gapY(0.72) - lip], [0.6, gapY(0.6) - lip], [0.5, gapY(0.5) - lip * 0.4]].map(([a, b]) => [-a * u, b * u]), 0.5 * u).rot(0, 90, 0).rot(pit * 180 / Math.PI, 0, 0).at(C), 0.008 * u);
  const ey = eyes({ c: E, er, yaw: 58, tilt: 4, look: 52, up: 0.66, dn: 0.62, vox: 0.0009, t: er * 0.1 }); head = head.sub(ey.socket, 0.006 * u);
  const es = [[0, -0.02], [0.04, 0.03], [0.052, 0.1], [0.036, 0.19], [0, 0.27], [-0.036, 0.19], [-0.052, 0.1], [-0.04, 0.03]].map((p) => p.map((q) => q * u));
  const ear = S.extrude(es, 0.03 * u, { smooth: true, round: 0.008 * u, curve: -0.07 * u }).sub(S.extrude(es.map(([a, b]) => [a * 0.7, 0.02 * u + b * 0.8]), 0.03 * u, { smooth: true, round: 0.005 * u, curve: -0.07 * u }).at(0, 0, 0.016 * u), 0.008 * u);
  head = head.add(ear.rot(-18, 30, -10).at(h(0.1, 0.16, -0.15)).mirrorX(), 0.018 * u);
  const all = body.add(legs, 0.05).add(head, 0.05);
  // —— 遮罩与蒙皮
  const mIn = (X, Yy, Z) => Math.abs(X) < 0.13 && Z > 0.5 && Math.abs(Yy - gapY(Z)) < lip * 1.7;
  const m1 = (x, y, z, n) => { const [X, Yy, Z] = inv(x, y, z); if (Yy > -0.4 && Math.abs(X) < 0.25 && Z > 0.4 && Yy < 0.2) { if (mIn(X, Yy, Z) && Math.abs(n[0]) < 0.75) return 0; return 1 - sstep(0.62, 0.76, Z - Yy * 0.3); } if (Math.abs(X) > 0.05 && Yy > 0.24 && Math.abs(X) < 0.3) return 1 - 0.8 * sstep(0.2, 0.6, n[2]); return 1; };
  const m2 = (x, y, z, n) => { const [X, Yy, Z] = inv(x, y, z); if (Yy > -0.4 && Math.abs(X) < 0.25 && Z > 0.45) return mIn(X, Yy, Z) && Math.abs(n[0]) < 0.75 ? 1 : 0.5 * sstep(0.62, 0.8, Z); return 0; };
  const co = h(0.095, -0.18, 0.56), face = beastFace({ gap: (ax, z) => { const Z = clamp((z - C[2]) / u / cp + 0.12, 0, 0.9); return h(0, gapY(Z), Z)[1]; }, corner: co, front: h(0, -0.15, 0.85)[2], size: 0.2 * u, brow: [J.browL, r3(0.09, 0.07, 0.12)] });
  const na = v3.norm(v3.sub(poll, N0)), over = neckSkin([[Y([0, 1.42, 0.36]), [0, 0.45, 0.9], 0.12], [N1, na, 0.13], [h(0, 0, -0.17), [0, cp * 0.2 - sp * 0.98, 0.98 * cp + 0.2 * sp], 0.07]], { face, skip: (x, y, z) => y < LY(1.02) || z < 0.16, ear: (ax, y, z) => { const [X, Yy, Z] = inv(ax, y, z); return sstep(0.17, 0.215, Yy) * sstep(0.03, 0.06, X) * (Z < 0.05 ? 1 : 0); } });
  const heat = { bones: ['hips', 'spine', 'chest', 'neck', 'clavL', 'clavR', 'armL', 'armR', 'foreL', 'foreR', 'handL', 'handR', 'thumbL1', 'thumbR1', ...B.legs], k: 1.1, over };
  const tp = S.spline([1, 2, 3, 4, 5, 6, 7, 8].map((i) => J['tail' + i]), 60), tw = (t) => tp[Math.round(clamp(t) * 59)], bAt = tw(0.72);
  const crest = (t) => { const a = Y([0, 1.56, 0.2]), b = v3.add(N1, [0, 0.13, -0.12]), c = h(0, 0.2, -0.24); return v3.add(v3.mix(v3.mix(a, b, t), v3.mix(b, c, t), t), [0, 0, 0]); };
  return { J, u, h, inv, E, ey, all, hooves, m1, m2, heat, tw, bAt, crest, up, LY, Y, C, poll, N0, N1,
    parts: (q) => ({
      body: { sdf: all, voxel: 0.0042, tris: q.tris, dense: { at: (x, y, z) => { const [X, Yy, Z] = inv(x, y, z); return Math.abs(X) < 0.3 && Z > -0.3 && Yy > -0.4 && y > LY(1.3) ? 1 : 0; }, tris: q.face }, m1, m2, skin: heat },
      hooves: { sdf: hooves, voxel: 0.003, tris: 1400, skin: (x, y, z) => ({ [z > 0 ? (x > 0 ? 'thumbL1' : 'thumbR1') : x > 0 ? 'toeL' : 'toeR']: 1 }) },
      ...ey.parts, ...(q.braid ? { braid: { sdf: braid(tw, (t) => 0.062 * (1 - 0.5 * t) * (0.6 + 0.4 * Math.min(1, t * 5)), 5.5, 120).add(lock([tw(0.78), tw(0.9), v3.add(tw(1), [0, -0.1, 0.02])], 0.05, 0.05), 0.006), voxel: 0.003, tris: 4200, skin: tailSkin(J) }, bow: { sdf: bow(0.15).rot(6, 180, 0).at(bAt[0], bAt[1], bAt[2] - 0.045), voxel: 0.0024, tris: 2200, skin: 'tail6' } } : {}),
    }) };
}
