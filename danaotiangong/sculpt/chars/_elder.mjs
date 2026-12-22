// 天庭文臣的公用底子：太白金星、太上老君、仙官都从这副“清瘦老书生”改出来。不是角色，不能单独构建。
// elder(P) 给出关节、头部坐标系，以及造头、眼、眼睑、齿舌、手、靴、须的函数；每个角色只写自己的脸型参数与衣冠。
// 遮罩（配 kit.skinMat）：m1 = 发根、鬓角；m2 = 红润（颊、鼻头、唇、耳），≥0.9 = 口腔内壁。
import { humanoid } from '../../src/lib/skeleton.js';
import * as S from '../lib/sdf.mjs';
import { faceSkin, sheet, merge } from '../lib/mesh.mjs';
const { v3, sstep, clamp } = S;

export function elder(P) {
  const { H = 1.7, heads = 5.4, fast = false } = P, J = humanoid({ H, heads, leg: 0.47, shoulder: P.shoulder ?? 0.1, hip: 0.052, arm: 0.385, armDeg: P.armDeg ?? 50, stance: 1.25 });
  const u = (H / heads) * (P.headScale ?? 1), drop = P.drop ?? 0, cy = H - u * 0.5 - drop, cz = P.headZ ?? 0.03; J.head[1] -= drop; // drop：整颗头往下坐几厘米，脖子就短了；肩、手、衣裳都不动
  const h = (x, y, z) => [x * u, cy + y * u, cz + z * u], r3 = (a, b, c) => [a * u, b * u, c * u], loc = (x, y, z) => [x / u, (y - cy) / u, (z - cz) / u];
  J.head[2] += cz * 0.8; J.neck[2] += cz * 0.25; // 老人的脖子微微前探
  const E = { x: 0.13, y: 0.02, z: 0.235, r: 0.092, yaw: 12, tilt: 4, up: 0.66, low: 0.6, ...P.eye }, er = E.r * u;
  for (const [s, m] of [['L', 1], ['R', -1]]) { J['eye' + s] = h(m * E.x, E.y, E.z); J['lidU' + s] = [...J['eye' + s]]; J['lidD' + s] = [...J['eye' + s]]; J['brow' + s] = h(m * (E.x + 0.015), E.y + 0.155, 0.33); J['mouth' + s] = h(m * (P.mouth?.w ?? 0.1) * 0.95, P.mouth?.y ?? -0.265, 0.3); }
  J.jaw = h(0, -0.16, 0.0);
  const M = { y: -0.265, w: 0.1, curve: 0.03, z: 0.34, ...P.mouth }, seamY = (x) => M.y + M.curve * Math.min(1, (x / M.w) ** 2);
  const F = { w: 0.262, jawW: 0.12, chinY: -0.4, chinZ: 0.15, cheek: 0.028, hollow: 0.02, age: 1, ...P.face }, No = { top: 0.05, z0: 0.3, tipY: -0.125, tipZ: 0.425, r: 0.05, ala: 0.036, bridge: 0.034, hump: 0, ...P.nose };

  function head() {
    let s = S.union(0.1 * u,
      S.ellipsoid(r3(0.335, 0.345, 0.385), h(0, 0.13, -0.055)),
      S.ellipsoid(r3(F.w, 0.31, 0.27), h(0, -0.1, 0.05)),
      S.ellipsoid(r3(F.jawW, 0.1, 0.12), h(0, F.chinY + 0.055, F.chinZ)));
    s = s.add(S.tube([h(F.w * 0.93, -0.1, -0.04), h(F.w * 0.86, F.jawY ?? -0.27, 0.02), h(F.jawW * 0.85, F.chinY + 0.05, F.chinZ - 0.02)], [0.05 * u, (F.jaw ?? 0.05) * u, 0.05 * u]).mirrorX(), 0.09 * u);
    // 眉骨、眼窝、颧、颊下凹、太阳穴
    s = s.add(S.tube([h(0, E.y + 0.1, 0.3), h(0.08, E.y + 0.13, 0.3), h(0.18, E.y + 0.135, 0.25), h(0.26, E.y + 0.07, 0.14)], [0.03 * u, 0.036 * u, 0.036 * u, 0.025 * u]).mirrorX(0.03 * u), 0.07 * u);
    s = s.push2(h(E.x, E.y - 0.005, 0.33), r3(0.13, 0.12, 0.16), -(F.socket ?? 0.028) * u);
    s = s.push2(h(E.x + 0.045, -0.115, 0.27), r3(0.115, 0.085, 0.12), F.cheek * u).push2(h(0.2, -0.27, 0.17), r3(0.1, 0.12, 0.13), -F.hollow * u).push2(h(0.27, 0.12, 0.12), r3(0.1, 0.13, 0.13), -0.018 * u);
    s = s.add(S.ellipsoid(r3(0.085, 0.05, 0.07), h(0, M.y - 0.005, M.z - 0.075)), 0.06 * u); // 嘴部鼓起
    // 鼻
    const nose = S.union(0.022 * u, S.tube([h(0, No.top, No.z0), h(0, (No.top + No.tipY) * 0.5, (No.z0 + No.tipZ) * 0.5 + No.hump), h(0, No.tipY, No.tipZ - No.r * 0.4)], [No.bridge * u, No.bridge * 1.02 * u, No.r * 0.9 * u]), S.sphere(No.r * u, h(0, No.tipY, No.tipZ)), S.ellipsoid(r3(No.ala, No.ala * 0.82, No.ala * 1.15), h(No.r * 0.95 + 0.005, No.tipY - 0.006, No.tipZ - 0.04)).mirrorX(0.004 * u));
    s = s.add(nose, 0.035 * u).sub(S.ellipsoid(r3(0.015, 0.012, 0.03), h(No.r * 0.62, No.tipY - No.r * 0.78, No.tipZ - 0.01), [-60, 10, 20]).mirrorX(), 0.008 * u);
    // 上下唇，再切嘴缝、挖口腔
    const lipZ = M.z;
    s = s.add(S.tube([h(-M.w * 0.92, seamY(M.w) - 0.004, lipZ - 0.05), h(-M.w * 0.45, seamY(0) - 0.026, lipZ - 0.012), h(0, seamY(0) - 0.031, lipZ - 0.004), h(M.w * 0.45, seamY(0) - 0.026, lipZ - 0.012), h(M.w * 0.92, seamY(M.w) - 0.004, lipZ - 0.05)], [0.01 * u, 0.021 * u, 0.025 * u, 0.021 * u, 0.01 * u]), 0.02 * u);
    s = s.add(S.tube([h(-M.w * 0.95, seamY(M.w) + 0.004, lipZ - 0.05), h(-M.w * 0.4, seamY(0) + 0.022, lipZ - 0.006), h(0, seamY(0) + 0.017, lipZ), h(M.w * 0.4, seamY(0) + 0.022, lipZ - 0.006), h(M.w * 0.95, seamY(M.w) + 0.004, lipZ - 0.05)], [0.008 * u, 0.016 * u, 0.017 * u, 0.016 * u, 0.008 * u]), 0.02 * u);
    const lt = fast ? 0.0075 : 0.0042, cr = []; for (let i = 0; i <= 16; i++) { const x = -M.w + (2 * M.w * i) / 16; cr.push([x * u, (seamY(x) + lt * Math.sqrt(Math.max(0, 1 - (x / M.w) ** 4))) * u]); } for (let i = 15; i > 0; i--) { const x = -M.w + (2 * M.w * i) / 16; cr.push([x * u, (seamY(x) - lt * Math.sqrt(Math.max(0, 1 - (x / M.w) ** 4))) * u]); }
    s = s.sub(S.extrude(cr, 0.3 * u).at(0, cy, cz + 0.33 * u), 0.006 * u).sub(S.ellipsoid(r3(M.w * 0.85, 0.05, 0.11), h(0, M.y, lipZ - 0.16)), 0);
    // 皱纹：老人才有
    if (F.age) {
      const a = F.age;
      s = s.stroke2([h(No.r + 0.03, No.tipY + 0.015, 0.36), h(M.w + 0.035, -0.2, 0.32), h(M.w + 0.055, M.y - 0.02, 0.26), h(M.w + 0.03, M.y - 0.09, 0.24)], 0.024 * u, -0.012 * u * a, { sharp: true, taper: 0.3 }); // 法令
      s = s.stroke2([h(E.x - 0.09, E.y - 0.075, 0.33), h(E.x, E.y - 0.125, 0.33), h(E.x + 0.1, E.y - 0.075, 0.25)], 0.016 * u, -0.007 * u * a, { sharp: true }); // 眼袋
      for (const [y0, y1, w] of [[0.035, 0.075, 0.011], [0.0, 0.0, 0.012], [-0.035, -0.07, 0.011]]) s = s.stroke2([h(E.x + 0.115, E.y + y0 * 0.7, 0.2), h(E.x + 0.165, E.y + (y0 + y1) / 2, 0.12), h(E.x + 0.195, E.y + y1 * 1.2, 0.05)], w * u, -0.006 * u * a, { sharp: true, taper: 0.5 }); // 鱼尾
      for (const [y, x, b] of [[0.225, 0.17, 0.01], [0.27, 0.19, 0.006], [0.315, 0.17, 0.004]]) s = s.stroke([h(-x, y - 0.012, 0.3), h(-x * 0.4, y + b, 0.35), h(x * 0.4, y + b, 0.35), h(x, y - 0.012, 0.3)], 0.014 * u, -0.0055 * u * a, { sharp: true }); // 抬头纹
      s = s.stroke2([h(0.03, E.y + 0.055, 0.35), h(0.026, E.y + 0.1, 0.35), h(0.034, E.y + 0.14, 0.34)], 0.012 * u, -0.005 * u * a, { sharp: true }); // 川字
    }
    s = s.stroke([h(0, No.tipY - 0.055, 0.4), h(0, seamY(0) + 0.035, 0.4)], 0.02 * u, -0.004 * u, { taper: 0.3 });
    // 耳：长耳垂
    const eh = P.ear?.h ?? 1, shape = [[0.0, -0.13], [0.03, -0.155], [0.055, -0.125], [0.052, -0.05], [0.085, 0.02], [0.088, 0.09], [0.04, 0.135], [-0.025, 0.12], [-0.045, 0.05], [-0.035, -0.05]].map(([a, b]) => [a * u, b * u * eh]);
    let ear = S.extrude(shape, 0.036 * u, { smooth: true, round: 0.014 * u, curve: -0.25 * u });
    ear = ear.sub(S.extrude(shape.map(([a, b]) => [a * 0.66 + 0.01 * u, b * 0.6 + 0.018 * u]), 0.03 * u, { smooth: true, round: 0.01 * u }).at(0, 0, 0.03 * u), 0.014 * u).add(S.tube([[0.028 * u, 0.075 * u, 0.008 * u], [0.042 * u, 0.02 * u, 0.009 * u], [0.018 * u, -0.035 * u, 0.008 * u]], [0.008 * u, 0.01 * u, 0.007 * u]), 0.012 * u).add(S.ellipsoid(r3(0.028, 0.034, 0.02), [0.026 * u, -0.128 * u * eh, 0]), 0.02 * u).sub(S.ellipsoid(r3(0.016, 0.024, 0.02), [-0.004 * u, 0.0, 0.014 * u]), 0.012 * u);
    s = s.add(ear.at(0.03 * u, 0, 0).rot(0, 90 - (P.ear?.out ?? 34), 0).rot(0, 0, -6).at(h((P.ear?.x ?? 0.3), P.ear?.y ?? -0.02, -0.03)).mirrorX(), 0.014 * u);
    // 脖子：两条胸锁乳突筋和喉结
    const n0 = h(0, -0.3, -0.06), n1 = [0, J.neck[1] - (P.neckDown ?? 0.05) * H, J.neck[2] - 0.005 * H], nr = P.neckR ?? 0.033;
    let neck = S.tube([n0, v3.mix(n0, n1, 0.5), n1], [nr * H * 1.05, nr * H, nr * H * 1.25]);
    if (F.age) neck = neck.add(S.tube([h(0.17, -0.2, -0.07), v3.add(v3.mix(n0, n1, 0.55), [0.022 * H, 0, 0.012 * H]), v3.add(n1, [0.008 * H, 0.01 * H, 0.03 * H])], [0.008 * H, 0.0075 * H, 0.006 * H]).mirrorX(), 0.014 * H).add(S.ellipsoid([0.009 * H, 0.012 * H, 0.009 * H], v3.add(v3.mix(n0, n1, 0.45), [0, 0, nr * H * 0.95])), 0.012 * H);
    s = s.add(neck, 0.05 * u);
    s = s.sub(S.sphere(er + 0.0085 * u, J.eyeL).mirrorX(), 0.006 * u);
    return s;
  }
  // —— 眼与眼睑（做法同小猴样板）
  const eye = S.union(0.004, S.sphere(er), S.ellipsoid([er * 0.62, er * 0.62, er * 0.47], [0, 0, er * 0.548]));
  const eyeUv = (c) => (x, y, z) => { const a = (x - c[0]) / er, b = (y - c[1]) / er, f = z > c[2] ? 1 : 2 / Math.hypot(a, b, 1e-3); return [a * f, b * f]; };
  const lidO = er + (E.lidT ?? 0.0125) * u, lidI = er + 0.003 * u, shell = S.sphere(lidO).sub(S.sphere(lidI)), k = er * 0.07;
  const lidU = shell.inter(S.plane([0, -Math.cos(E.up), Math.sin(E.up)], k), 0.0012).inter(S.plane([0, 0, -1], er * 0.9)), lidD = S.sphere(lidO + 0.002 * u).sub(S.sphere(lidI)).inter(S.plane([0, Math.cos(E.low), Math.sin(E.low)], k), 0.0012).inter(S.plane([0, 0, -1], er * 0.35));
  const side = (s, m) => { const q = s.rot(0, E.yaw, E.tilt).at(J.eyeL); return m > 0 ? q : new S.SDF((g, x, y, z) => q.gen(g, g.v(`-${x}`), y, z), [[-q.bb[1][0], q.bb[0][1], q.bb[0][2]], [-q.bb[0][0], q.bb[1][1], q.bb[1][2]]]); };
  const lm = S.rotMat([0, E.yaw, E.tilt]), edge = (m, a, sg) => (x, y, z) => { const p = [x * m - J.eyeL[0], y - J.eyeL[1], z - J.eyeL[2]], q = [0, 1, 2].map((i) => lm[i] * p[0] + lm[3 + i] * p[1] + lm[6 + i] * p[2]); return (1 - sstep(0.0004, 0.0024, Math.abs(sg * q[1] * Math.cos(a) - q[2] * Math.sin(a) + k))) * (P.lash ?? 0.55); };
  const lv = 0.0009, eyes = {
    eyeL: { sdf: eye.at(J.eyeL), voxel: 0.0012, tris: 420, skin: 'eyeL', uv: eyeUv(J.eyeL) }, eyeR: { sdf: eye.at(J.eyeR), voxel: 0.0012, tris: 420, skin: 'eyeR', uv: eyeUv(J.eyeR) },
    lidUL: { sdf: side(lidU, 1), voxel: lv, tris: 320, skin: 'lidUL', ao: false, m1: edge(1, E.up, 1) }, lidUR: { sdf: side(lidU, -1), voxel: lv, tris: 320, skin: 'lidUR', ao: false, m1: edge(-1, E.up, 1) },
    lidDL: { sdf: side(lidD, 1), voxel: lv, tris: 240, skin: 'lidDL', ao: false }, lidDR: { sdf: side(lidD, -1), voxel: lv, tris: 240, skin: 'lidDR', ao: false },
  };
  // —— 齿、舌
  const arch = (y, r) => S.tube([h(-M.w * 0.72, y, M.z - 0.17), h(-M.w * 0.5, y, M.z - 0.075), h(0, y, M.z - 0.05), h(M.w * 0.5, y, M.z - 0.075), h(M.w * 0.72, y, M.z - 0.17)], [[r * u, r * 1.6 * u]], { up: [0, 1, 0] });
  const mouth = { teethU: { sdf: arch(M.y + 0.024, 0.011), voxel: 0.0012, tris: 160, skin: 'head' }, teethD: { sdf: arch(M.y - 0.032, 0.01), voxel: 0.0012, tris: 140, skin: 'jaw' }, tongue: { sdf: S.tube([h(0, M.y - 0.04, M.z - 0.24), h(0, M.y - 0.027, M.z - 0.14), h(0, M.y - 0.034, M.z - 0.075)], [[0.05 * u, 0.024 * u], [0.05 * u, 0.018 * u], [0.03 * u, 0.01 * u]]), voxel: 0.0014, tris: 120, skin: 'jaw' } };
  // —— 脸的遮罩与蒙皮
  const mouthIn = (X, Y, Z) => Math.hypot(X / (M.w * 0.85), (Y - M.y) / 0.05, (Z - (M.z - 0.16)) / 0.11) < 1.13 || (Math.abs(X) < M.w * 1.02 && Math.abs(Y - seamY(X)) < 0.0075 && Z > 0.1 && Z < M.z - 0.012 - X * X * 3);
  const g2 = (X, Y, a, b, r) => Math.exp(-((Math.abs(X) - a) ** 2 + (Y - b) ** 2) / (r * r));
  const m2 = (x, y, z) => { const [X, Y, Z] = loc(x, y, z); if (mouthIn(X, Y, Z)) return 1; if (Y < -0.55) return 0; const f = Z > 0.05 ? 1 : 0, lip = f * (Math.abs(X) < M.w ? 1 : 0) * (1 - sstep(0.012, 0.045, Math.abs(Y - seamY(X)))); return Math.min(0.82, (P.flush ?? 1) * (f * (0.6 * g2(X, Y, E.x + 0.06, -0.12, 0.085) + 0.75 * g2(X, Y, 0, No.tipY, No.r * 1.3) + 0.28 * g2(X, Y, E.x, E.y - 0.08, 0.07)) + (Math.abs(X) > 0.31 ? 0.5 * sstep(0.31, 0.38, Math.abs(X)) : 0)) + 0.75 * lip); };
  const hairline = P.hairline ?? ((X, Y, Z) => Math.max(sstep(0.3, 0.36, Y + Math.max(0, -Z) * 0.2), sstep(-0.02, -0.14, Z) * sstep(-0.3, -0.18, Y), sstep(0.285, 0.31, Math.abs(X)) * sstep(0.02, 0.1, Y) * sstep(0.13, 0.05, Z)));
  const m1 = (x, y, z) => { const [X, Y, Z] = loc(x, y, z); if (Math.abs(X) > 0.325 && Y < 0.12) return 0; return clamp(hairline(X, Y, Z)); };
  const face = faceSkin(J, { mouth: { y: cy + M.y * u, z: cz + M.z * u, w: M.w * u }, gap: (x) => cy + seamY(x / u) * u, back: cz + 0.02 * u, soft: 0.09 * u, low: cy - 0.52 * u, cornerR: 0.1 * u, browR: r3(0.13, 0.1, 0.16) });
  const skin = (x, y, z) => { const o = face(x, y, z); let s = 0; for (const b in o) s += o[b]; const yy = y + Math.max(0, z - cz) * 0.3, a = sstep(cy - 0.62 * u, cy - 0.42 * u, yy), c = sstep(J.neck[1] - 0.045 * H, J.neck[1] + 0.02 * H, y); o.head = Math.max(0, 1 - s); for (const b in o) o[b] *= a; o.neck = (1 - a) * c; o.chest = (1 - a) * (1 - c); return o; };
  const faceBox = (x, y, z) => { const [X, Y, Z] = loc(x, y, z); return Y > -0.44 && Y < (P.faceTop ?? 0.24) && Z > 0.03 && Math.abs(X) < 0.27 ? 1 : 0; }, earBox = (x, y, z) => { const [X, Y] = loc(x, y, z); return Math.abs(X) > 0.29 && Y > -0.24 ? 1 : 0; };
  const neckBox = (x, y, z) => { const [X, Y, Z] = loc(x, y, z); return Math.abs(X) < 0.3 && (Y <= -0.44 || (Y < -0.1 && Z < 0.03)) ? 1 : 0; };
  const headPart = (s, o = {}) => ({ sdf: s, voxel: 0.0013, tris: P.headTris ?? 8500, dense: P.dense ?? [{ at: faceBox, tris: P.faceTris ?? 5400 }, { at: earBox, tris: 800 }, { at: neckBox, tris: 1100 }], m1, m2, skin, ...o });

  // —— 手：骨节分明的文人手，指甲压平
  const W0 = J.handL, dir = v3.norm(v3.sub(W0, J.foreL)), pn = v3.norm([dir[1], -dir[0], 0]), kk = 0.06 * H, hp = (a, z, n = 0) => v3.add(v3.add(v3.add(W0, dir, a * kk), pn, n * kk), [0, 0, z * kk]);
  function hand() {
    const q = H * (P.fingerR ?? 0.0049), palm = S.union(0.012, S.tube([hp(-0.45, 0.02), hp(-0.05, 0.04), hp(0.4, 0.07), hp(0.92, 0.02)], [[0.0125 * H, 0.0105 * H], [0.0118 * H, 0.0092 * H], [0.0178 * H, 0.009 * H], [0.021 * H, 0.0072 * H]], { up: pn }), S.capsule(hp(0.2, 0.26, 0.06), hp(0.5, 0.42, 0.08), 0.0088 * H, 0.0072 * H));
    const finger = (z0, z1, len, r) => { const p = (t, n) => hp(0.94 + len * t, z0 + (z1 - z0) * t, n), a = p(0, 0), b = p(0.42, 0.03), c = p(0.74, 0.09), d = p(1, 0.19); return S.union(0.004, S.capsule(a, b, r * 1.02, r * 0.88), S.capsule(b, c, r * 0.92, r * 0.8), S.capsule(c, d, r * 0.84, r * 0.68), S.sphere(r * 1.08, b), S.sphere(r * 0.97, c), S.sphere(r * 1.18, p(-0.03, -0.05))).push(v3.add(p(0.97, 0.19), pn, -r * 0.9), [r * 1.1, r * 1.1, r * 1.1], -r * 0.22); };
    const f = [finger(0.42, 0.47, 0.96, q * 1.06), finger(0.14, 0.16, 1.08, q * 1.09), finger(-0.13, -0.15, 1.0, q * 1.04), finger(-0.38, -0.44, 0.8, q * 0.95)];
    const thumb = S.union(0.005, S.capsule(hp(0.25, 0.4, 0.05), hp(0.72, 0.78, 0.12), 0.0074 * H, 0.0056 * H), S.capsule(hp(0.72, 0.78, 0.12), hp(1.08, 0.97, 0.12), 0.0056 * H, 0.0044 * H));
    let s = S.union(0.0012, ...f).add(S.union(0.007, palm, thumb), 0.006).sub(S.ellipsoid([0.0135 * H, 0.009 * H, 0.0115 * H], hp(0.62, 0.08, 0.42)), 0.01);
    for (const z of [0.3, 0.0, -0.26]) s = s.stroke([hp(0.35, z * 0.6, -0.12), hp(0.88, z, -0.1)], 0.0035, 0.0012); // 手背的筋
    return s;
  }
  const handPart = () => ({ sdf: hand().mirrorX(), voxel: 0.0016, tris: P.handTris ?? 2700, m2: (x, y, z) => { const a = v3.dot(v3.sub([Math.abs(x), y, z], W0), dir) / kk; return 0.4 * sstep(1.55, 1.95, a) + 0.18 * Math.exp(-(((a - 0.95) / 0.12) ** 2)) + 0.16 * Math.exp(-(((a - 1.36) / 0.1) ** 2)); }, skin: { bones: ['foreL', 'foreR', 'handL', 'handR', 'thumbL1', 'thumbL2', 'thumbR1', 'thumbR2', 'indexL1', 'indexL2', 'indexR1', 'indexR2', 'fingL1', 'fingL2', 'fingR1', 'fingR2'], k: 0.6 } });

  /** 厚底官靴。m1 = 靴底（白） */
  function boots() {
    const f = J.footL, sh = v3.mix(J.shinL, f, 0.42), ft = (x, y, z) => [f[0] + x * H, y * H, f[2] + z * H];
    const leg = S.tube([sh, v3.mix(sh, f, 0.5), v3.add(f, [0, 0.01 * H, 0])], [0.036 * H, 0.032 * H, 0.03 * H]);
    const up = S.union(0.02 * H, S.tube([ft(0, 0.04, -0.012), ft(0.002, 0.036, 0.04), ft(0.004, 0.037, 0.085)], [[0.026 * H, 0.027 * H], [0.025 * H, 0.021 * H], [0.024 * H, 0.016 * H]], { up: [0, 1, 0] }), S.sphere(0.013 * H, ft(0.004, 0.052, 0.1))).add(leg, 0.02 * H);
    const sole = S.extrude([[-0.022, -0.036], [0.022, -0.036], [0.027, 0.03], [0.029, 0.085], [0.016, 0.112], [-0.01, 0.112], [-0.024, 0.085], [-0.024, 0.03]].map(([a, b]) => [a * H, b * H]), 0.022 * H, { smooth: true, round: 0.004 }).rot(90, 0, 0).at(f[0] + 0.002 * H, 0.0125 * H, f[2] + 0.007 * H); // 挤出面朝下躺平
    return up.inter(S.plane([0, -1, 0], -0.018 * H), 0.004).add(sole.scale(1), 0.003).mirrorX();
  }

  /**
   * 长须链：把 tail1..8 骨排在胡须中线上，演出时由 Strand 带动。pts 为静止折线（模型坐标）。
   * 返回 skin 函数：上缘跟下颌，往下按弧长逐节过渡。
   */
  function beardChain(pts, jawTop) {
    const c = S.spline(pts, 200), L = [0]; for (let i = 1; i < c.length; i++) L.push(L[i - 1] + v3.dist(c[i], c[i - 1])); const T = L.at(-1), at = (l) => { let i = 1; while (i < c.length - 1 && L[i] < l) i++; return v3.mix(c[i - 1], c[i], clamp((l - L[i - 1]) / (L[i] - L[i - 1] || 1e-9))); };
    for (let i = 0; i < 8; i++) J['tail' + (i + 1)] = at((T * i) / 8);
    return (x, y, z) => { let b = 1e9, l = 0; for (let i = 0; i < c.length; i += 2) { const d = (c[i][0] - x) ** 2 * 0.15 + (c[i][1] - y) ** 2 + (c[i][2] - z) ** 2 * 0.6; if (d < b) { b = d; l = L[i]; } } const s = (l / T) * 8 - 0.5, i = Math.floor(s), f = sstep(0, 1, s - i), o = {}, put = (n, w) => { const q = 'tail' + clamp(n + 1, 1, 8); o[q] = (o[q] || 0) + w; }; put(i, 1 - f); put(i + 1, f); const j = sstep(jawTop - 0.05, jawTop + 0.005, y); for (const q in o) o[q] *= 1 - j; o.jaw = j; return o; };
  }
  // —— 衣冠底子（三人共用版型，花样由各自再加）
  const yN = J.neck[1], yB = H * (P.beltY ?? 0.565), yS = J.armL[1];
  /** 上身袍：溜肩、含胸、束腰，袖笼到上臂中段（往下接布料袖子）。o.collar 'round'|'cross' */
  function robe(o = {}) {
    const A = J.armL, E1 = J.foreL, mid = v3.mix(A, E1, o.stub ?? 0.3), w = o.w ?? 1;
    const base = S.union(0.07, S.ellipsoid([0.073 * H * w, 0.1 * H, 0.058 * H], [0, yN - 0.09 * H, 0.0], [-9, 0, 0]), S.ellipsoid([0.068 * H * w, 0.07 * H, 0.054 * H], [0, yB + 0.03 * H, 0.004]), S.tube([[0, yN - 0.004 * H, -0.005 * H], [0.055 * H, yN - 0.022 * H, -0.006 * H], v3.add(A, [-0.004 * H, 0.0, 0])], [0.03 * H, 0.031 * H, 0.034 * H]).mirrorX(0.03))
      .add(S.tube([v3.add(A, [-0.01 * H, 0, 0]), v3.mix(A, E1, 0.2), mid], [0.032 * H, 0.0345 * H, 0.0375 * H]).mirrorX(), 0.04);
    let s = base.inter(S.box([1.2, yN + 0.02 * H - (yB - 0.02 * H), 0.8], 0.004, [0, (yN + 0.02 * H + yB - 0.02 * H) / 2, 0]), 0.004);
    s = s.sub(S.tube([v3.add(J.neck, [0, (o.neckLow ?? -0.02) * H, 0]), v3.add(J.neck, [0, 0.06 * H, 0.004])], [0.036 * H, 0.05 * H]), 0.006);
    for (const [i, wd] of [[0, 0.03], [1, 0.024], [2, 0.03]]) s = s.stroke2([[0.076 * H, yS - 0.035 * H - i * 0.022 * H, 0.02 * H], [0.045 * H, yS - 0.075 * H - i * 0.03 * H, 0.05 * H], [0.012 * H, yS - 0.095 * H - i * 0.035 * H, 0.055 * H]], wd, -0.0075, { sharp: true }).stroke2([[0.076 * H, yS - 0.03 * H - i * 0.024 * H, -0.02 * H], [0.04 * H, yS - 0.08 * H - i * 0.028 * H, -0.055 * H]], wd, -0.006, { sharp: true });
    s = s.displace((x, y, z) => { const a = Math.atan2(x, z); return 0.0042 * sstep(yB + 0.075 * H, yB + 0.005 * H, y) * (Math.sin(a * 15 + 2.2 * S.noise(x * 8, y * 6, z * 8)) + 0.4 * Math.sin(a * 27 + 1)) * (1 - 0.0); }, 0.007);
    return s;
  }
  /** 圆领：绕颈一圈的软边；r 半径，drop 前低多少 */
  const neckRing = (rx, rz, y, drop, t, zc = 0.002) => S.tube(Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return [Math.sin(a) * rx, y - drop * (0.5 + 0.5 * Math.cos(a)), J.neck[2] + zc + Math.cos(a) * rz]; }), [t], { closed: true, seg: 80, up: [0, 1, 0] });
  /** 腰线一圈的真实半径，给腰带和下裳布料用 */
  const waist = (s, y, lift = 0) => Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2, p = s.hit([Math.sin(a) * 0.5, y, Math.cos(a) * 0.5], [-Math.sin(a), 0, -Math.cos(a)]) || [0, y, 0], l = Math.hypot(p[0], p[2]) || 1; return [p[0] * (1 + lift / l), y, p[2] * (1 + lift / l)]; });
  /** 补子：胸前背后各一方绣片，贴着袍面。m1 = 边框 */
  const badge = (s, yc, half = 0.052 * H, lift = 0.006) => { const f = (sg) => sheet((a, b) => { const x = (a - 0.5) * 2 * half * sg, y = yc - (0.5 - b) * 2 * half, p = s.hit([x, y, 0.4 * sg], [0, 0, -sg]) || [x, y, 0.05 * sg]; return v3.add(p, s.normal(p), lift); }, { nu: 10, nv: 10, thick: 0.002 }); return merge([f(1), f(-1)]); };
  const badgeM1 = (yc, half = 0.052 * H) => (x, y) => (Math.max(Math.abs(x), Math.abs(y - yc)) > half * 0.8 ? 1 : 0);
  /** 交领：左衽压右衽，两条镶边沿领口贴着袍面走。sg=1 是在外面的那条（从他左肩斜到右腰）。返回曲面函数 (u 沿长 0..1, v 横 0..1) */
  const lapel = (s, sg, lift, w = 1) => {
    const zN = J.neck[2], hz = (x, y) => (s.hit([x * sg, y, 0.4], [0, 0, -1]) || [0, 0, 0.05 * H])[2] + lift, F3 = (x, y) => [x * sg, y, hz(x, y)];
    const A = S.spline([[0, yN + 0.024 * H, zN - 0.037 * H], [0.024 * H * sg, yN + 0.022 * H, zN - 0.024 * H], [0.034 * H * sg, yN + 0.014 * H, zN + 0.004 * H], F3(0.027 * H, yN - 0.012 * H), F3(0.008 * H, yN - 0.052 * H), F3(-0.022 * H, yN - 0.1 * H), F3(-0.05 * H, yB + 0.022 * H)], 60);
    const Bb = S.spline([[0, yN - 0.002 * H, zN - 0.05 * H], [0.034 * H * sg, yN - 0.002 * H, zN - 0.036 * H], [0.05 * H * sg, yN - 0.006 * H, zN + 0.004 * H], F3(0.05 * H, yN - 0.028 * H), F3(0.031 * H, yN - 0.066 * H), F3(0.003 * H, yN - 0.114 * H), F3(-0.026 * H, yB + 0.006 * H)], 60);
    const pick = (C, u) => { const f = clamp(u) * (C.length - 1), i = Math.min(C.length - 2, Math.floor(f)); return v3.mix(C[i], C[i + 1], f - i); };
    return (u, v) => { const a = pick(A, u), b = pick(Bb, u), t = 0.5 + (v - 0.5) * w, p = v3.mix(a, b, t), f = sstep(0.12, 0.32, u); return [p[0], p[1], p[2] + f * 0.0035 * Math.sin(Math.PI * clamp(v))]; };
  };
  return { H, J, lapel, badge, badgeM1, robe, neckRing, waist, yN, yB, yS, u, cy, cz, h, r3, loc, neckBox, er, E, M, F, No, seamY, head, headPart, eyes, mouth, handPart, W0, dir, pn, kk, hp, boots, beardChain, meta: { eyeR: er, headH: u, cy, cz, heads, ...(drop ? { drop } : {}) } };
}
/** 乌纱帽（无翅）。返回 { hat, pipe 金线, jade 帽正, wing 翅根, pivot } */
export function wusha(e) {
  const { h, u, r3 } = e, by = (z) => 0.285 + (z - 0.3) * 0.26, cutN = v3.norm([0, -1, 0.26]);
  const cap = S.union(0.03 * u, S.ellipsoid(r3(0.365, 0.27, 0.42), h(0, 0.3, -0.05)), S.extrude([[-0.27, -0.2], [-0.285, 0.1], [-0.27, 0.27], [-0.215, 0.35], [-0.12, 0.375], [0, 0.35], [0.12, 0.375], [0.215, 0.35], [0.27, 0.27], [0.285, 0.1], [0.27, -0.2]].map(([a, b]) => [a * u, b * u]), 0.36 * u, { smooth: true, round: 0.05 * u, curve: 0.55 * u }).rot(-7, 0, 0).at(h(0, 0.42, -0.17)));
  const solid = cap.inter(S.plane(cutN, v3.dot(cutN, h(0, by(0.3), 0.3))), 0.003), band = S.tube(Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * Math.PI * 2, z = -0.05 + Math.cos(a) * 0.4; return h(Math.sin(a) * 0.35, by(z) + 0.012, z); }), [[0.013 * u, 0.03 * u]], { closed: true, seg: 100, up: [0, 1, 0] }), hat = solid.shell(0.02 * u).add(band, 0.004);
  const pipe = S.tube(Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * Math.PI * 2, z = -0.05 + Math.cos(a) * 0.412; return h(Math.sin(a) * 0.367, by(z) + 0.042, z * 1.012); }), [0.0085 * u], { closed: true, seg: 100 });
  const jade = S.box([0.05 * u, 0.056 * u, 0.02 * u], 0.007 * u, [0, 0, 0]).add(S.sphere(0.019 * u, [0, 0, 0.008 * u]), 0.004).rot(-14, 0, 0).at(h(0, 0.385, 0.352));
  return { hat, solid: solid.add(band, 0.004), pipe, jade, wing: h(0.2, 0.42, -0.36), pivot: h(0, 0.25, -0.05) };
}
/** 一缕须发：扁而尖的弯条。w 宽 t 厚（根部），a→b→c 折线 */
export const lock = (pts, w, t, o = {}) => S.tube(pts, [[w * 0.55, t * 0.7], [w, t], [w * 0.8, t * 0.85], [w * 0.42, t * 0.5], [w * 0.06, t * 0.12]], { seg: 28, ...o });
/** 顺着 y 方向拉长的发丝沟（给 displace 用） */
export const strands = (amp = 0.0011, f = 210) => (x, y, z) => amp * (S.noise(x * f, y * 9, z * f) * 0.7 + S.noise(x * f * 0.4 + 5, y * 5, z * f * 0.4) * 0.8);
/** 眉这类横着走的毛：沟沿 x 方向 */
export const strandsX = (amp = 0.0008, f = 330) => (x, y, z) => amp * (S.noise(x * 26, y * f, z * f * 0.6) * 0.8 + S.noise(x * 16 + 5, y * f * 0.4, z * f * 0.3) * 0.7);
export { S, v3, sstep, clamp };
