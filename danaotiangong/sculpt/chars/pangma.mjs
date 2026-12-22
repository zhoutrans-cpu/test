// 小胖马：一颗会发光的糯米团子长了四条小短腿。圆身、短颈、大头、厚嘴筒，半耷拉的眼皮，一脸不情愿。
// 遮罩：m1 = 毛区（1 毛 → 0 裸皮：鼻头、唇、蹄、耳内）；m2 = 毛区里的鬃毛程度（0 身毛 1 鬃），裸皮上的红润（这里是藕粉灰），≥.9 口腔。
import * as S from '../lib/sdf.mjs';
import { B } from '../lib/mesh.mjs';
import { joints, eyes, neckSkin, beastFace, lock, clump, braid, bow, tailSkin, flipX } from './_quad.mjs';
const { v3, sstep, clamp } = S;
/** 全套零件。卧、坐两身（pangma_zi.mjs）从这里取同一颗头、同一副躯干，只把腿重新塑过 */
export function forge({ fast } = {}) {
  const H = 1.24, u = 0.445, C = [0, 0.985, 0.5]; // u 头的造型尺度，C 头心
  const pit = 8 * Math.PI / 180, cp = Math.cos(pit), sp = Math.sin(pit), h = (x, y, z) => [x * u, C[1] + (y * cp - z * sp) * u, C[2] + (z * cp + y * sp) * u], r3 = (a, b, c) => [a * u, b * u, c * u];
  const inv = (x, y, z) => { const Y = (y - C[1]) / u, Z = (z - C[2]) / u; return [x / u, Y * cp + Z * sp, Z * cp - Y * sp]; };
  const E = h(0.285, 0.055, 0.2), er = 0.152 * u;
  const J = joints({
    hips: [0, 0.56, -0.26], spine: [0, 0.58, -0.06], chest: [0, 0.6, 0.15], neck: [0, 0.72, 0.28], fingL1: [0, 0.83, 0.35], head: h(0, 0.02, -0.14), jaw: h(0, -0.16, 0.12),
    eyeL: E, lidUL: E, lidDL: E, browL: h(0.27, 0.24, 0.33), mouthL: h(0.2, -0.3, 0.56), indexL1: h(0.27, 0.36, -0.06), indexL2: h(0.4, 0.62, -0.1),
    clavL: [0.13, 0.7, 0.2], armL: [0.19, 0.42, 0.25], foreL: [0.2, 0.3, 0.19], handL: [0.205, 0.185, 0.215], thumbL1: [0.205, 0.09, 0.21], thumbL2: [0.205, 0.02, 0.25],
    legL: [0.18, 0.46, -0.26], shinL: [0.21, 0.33, -0.19], footL: [0.21, 0.2, -0.3], toeL: [0.21, 0.09, -0.28],
  }, H);
  for (let i = 0; i < 8; i++) { const t = i / 7; J['tail' + (i + 1)] = [0, 0.7 - 0.06 * t - 0.4 * t * t, -0.56 - 0.26 * Math.sin(t * 2.2)]; }
  // —— 身子：前后略收的一颗蛋，肚子往下坠；胸口鼓、屁股圆而有一道浅沟
  let body = S.union(0.12, S.ellipsoid([0.44, 0.395, 0.45], [0, 0.55, -0.08]), S.ellipsoid([0.33, 0.33, 0.27], [0, 0.59, 0.19]), S.ellipsoid([0.375, 0.35, 0.3], [0, 0.57, -0.31]), S.ellipsoid([0.33, 0.2, 0.32], [0, 0.37, -0.07]));
  body = body.push([0, 0.56, -0.68], [0.06, 0.26, 0.14], -0.035).push([0, 0.95, -0.12], [0.1, 0.1, 0.4], -0.012);
  const neck = S.tube([[0, 0.62, 0.18], [0, 0.78, 0.31], h(0, -0.02, -0.16)], [0.26, 0.22, 0.19]);
  body = body.add(neck, 0.1);
  // —— 腿：藕节一样，球节一圈绒毛盖住小蹄
  const leg = (a, b, c, d, r) => S.tube([a, b, c, [c[0], c[1] * 0.55 + d[1] * 0.45, (c[2] + d[2]) / 2], [d[0], 0.075, d[2] + 0.012]], r, { seg: 40 });
  const front = leg([0.18, 0.46, 0.21], J.foreL, J.handL, J.thumbL1, [0.13, 0.11, 0.09, 0.084, 0.1]), hind = leg([0.18, 0.46, -0.29], [0.21, 0.33, -0.26], J.footL, J.toeL, [0.16, 0.135, 0.095, 0.086, 0.102]);
  const cuff = (x, z) => { const a = []; for (let i = 0; i < 9; i++) { const t = (i / 9) * 2 * Math.PI + 0.35, c = Math.cos(t), s = Math.sin(t), l = 0.75 + 0.35 * ((i * 37) % 10) / 10; a.push(lock([[x + s * 0.06, 0.165, z + c * 0.06], [x + s * 0.1, 0.12, z + c * 0.1], [x + s * 0.12, 0.118 - 0.045 * l, z + c * 0.122]], 0.042, 0.026, { seg: 14, up: [s, 0, c] })); } return S.union(0.014, ...a); };
  const hoof = (x, z) => S.lathe([[0.112, 0], [0.116, 0.012], [0.09, 0.1], [0.05, 0.108]], { round: 0.006 }).at(x, 0, z).sub(S.box([0.012, 0.09, 0.05], 0.004, [x, 0.03, z + 0.118]), 0.01);
  const legs = S.union(0.02, front, hind, S.union(0.02, cuff(J.thumbL1[0], J.thumbL1[2] + 0.012), cuff(J.toeL[0], J.toeL[2] + 0.012))).inter(S.plane([0, -1, 0], -0.06), 0.01).mirrorX();
  const hooves = S.union(0, hoof(J.thumbL1[0], J.thumbL1[2] + 0.018), hoof(J.toeL[0], J.toeL[2] + 0.018)).mirrorX();
  // —— 头：圆脑门、鼓腮、又短又厚的嘴筒
  let head = S.union(0.12 * u, S.ellipsoid(r3(0.4, 0.4, 0.42), h(0, 0.08, -0.06)), S.ellipsoid(r3(0.25, 0.29, 0.31), h(0.21, -0.13, 0.05)).mirrorX(0.06 * u));
  const muz = S.union(0.09 * u, S.tube([h(0, 0.0, 0.2), h(0, -0.055, 0.42), h(0, -0.12, 0.62)], [[0.245 * u, 0.25 * u], [0.2 * u, 0.195 * u], [0.235 * u, 0.19 * u]]), S.ellipsoid(r3(0.165, 0.165, 0.17), h(0.115, -0.115, 0.67)).mirrorX(0.05 * u), S.ellipsoid(r3(0.165, 0.1, 0.17), h(0, -0.315, 0.53)));
  head = head.add(muz, 0.11 * u);
  head = head.push2(h(0.31, -0.1, 0.33), r3(0.17, 0.13, 0.17), 0.035 * u).push2(h(0.3, 0.07, 0.35), r3(0.18, 0.16, 0.16), -0.03 * u); // 腮、眼窝
  // 眉脊一路绕到外眼角，再围一圈浅浅的眼窝边：合眼时眼皮从这圈毛底下鼓出来，而不是一颗球搁在毛外面
  head = head.add(S.tube([h(0.1, 0.235, 0.33), h(0.24, 0.27, 0.3), h(0.375, 0.205, 0.195), h(0.43, 0.1, 0.075)], [0.03 * u, 0.045 * u, 0.036 * u, 0.016 * u]).mirrorX(), 0.075 * u);
  { const a = 34 * Math.PI / 180, q = 0.008 * u; head = head.add(S.torus(0.168 * u, 0.02 * u).rot(90, 34, 0).at(E[0] + Math.sin(a) * q, E[1], E[2] + Math.cos(a) * q).mirrorX(), 0.05 * u); }
  // 鼻孔：大而圆，外缘一圈软边
  const nos = h(0.138, -0.075, 0.825); head = head.add(S.torus(0.058 * u, 0.022 * u).rot(70, 24, 0).scale([1, 1.1, 1]).at(nos).mirrorX(), 0.04 * u).sub(S.ellipsoid(r3(0.042, 0.056, 0.08), nos, [-8, 24, 18]).mirrorX(), 0.018 * u);
  // 嘴缝：嘴角往下撇的一条弯线，从正面绕到两侧
  const gapY = (ax) => -0.262 - 0.1 * Math.min(1, ax / 0.24) ** 2, lip = fast ? 0.011 : 0.0075, W = 0.235, cres = []; for (let i = 0; i <= 20; i++) { const x = -W + (2 * W * i) / 20; cres.push([x * u, (gapY(Math.abs(x)) + lip * Math.sqrt(Math.max(0, 1 - (x / W) ** 4))) * u]); } for (let i = 19; i > 0; i--) { const x = -W + (2 * W * i) / 20; cres.push([x * u, (gapY(Math.abs(x)) - lip * Math.sqrt(Math.max(0, 1 - (x / W) ** 4))) * u]); }
  const hr = (s) => s.rot(8, 0, 0).at(C);
  head = head.sub(hr(S.extrude(cres, 0.5 * u).at(0, 0, 0.87 * u)), 0.02 * u).sub(hr(S.ellipsoid(r3(0.12, 0.045, 0.15), r3(0, -0.29, 0.56))), 0.01 * u);
  head = head.stroke([h(0, -0.06, 0.87), h(0, -0.16, 0.87), h(0, -0.25, 0.83)], 0.03 * u, -0.008 * u, { taper: 0.4 });
  const ey = eyes({ c: E, er, yaw: 34, tilt: 4, look: 24, up: 0.62, dn: 0.62, vox: 0.0014 }); head = head.sub(ey.socket, 0.01 * u);
  // 眼皮比公用的薄一半、贴得近（公用的那副鼓在毛外面，一合眼就是一颗光球）；上眼皮压在下眼皮外头，边上一道深色的合眼线，外眼角长几根翘翘的睫毛（只长外眼角：正中长了，半睁时会把瞳仁割成碎块）
  { const yaw = 34, tilt = 4, up = 0.62, dn = 0.62, off = er * 0.07, M = S.rotMat([0, yaw, tilt]), sh = (o, i) => S.sphere(er * o).sub(S.sphere(er * i)), put = (q, m) => { const r = q.rot(0, yaw, tilt).at(E); return m > 0 ? r : flipX(r); };
    const V = (az, el, r) => [Math.sin(az) * Math.cos(el) * r, Math.sin(el) * r, Math.cos(az) * Math.cos(el) * r], lash = [];
    for (const [az, l] of [[0.5, 0.2], [0.74, 0.28], [0.98, 0.33]]) { const e = Math.atan(Math.tan(up) * Math.cos(az)) - 0.05, az2 = az + 0.1; lash.push(S.tube([V(az, e + 0.05, er * 1.075), V(az2, e - 0.1, er * (1.1 + l * 0.42)), V(az2 + 0.06, e - 0.09, er * (1.1 + l * 0.8)), V(az2 + 0.1, e + 0.03, er * (1.1 + l * 1.15))], [0.05, 0.056, 0.044, 0.02].map((r) => r * er), { seg: 14 })); }
    const U0 = sh(1.106, 1.066).inter(S.plane([0, -Math.cos(up), Math.sin(up)], off), er * 0.012).inter(S.plane([0, 0, -1], er * 0.95)), U = U0.add(S.union(0, ...lash), er * 0.012), D = sh(1.06, 1.022).inter(S.plane([0, Math.cos(dn), Math.sin(dn)], off), er * 0.01).inter(S.plane([0, 0, -1], er * 0.4));
    const m = (sg, a, top) => (x, y, z) => { const p = [x * sg - E[0], y - E[1], z - E[2]], q = [0, 1, 2].map((i) => M[i] * p[0] + M[3 + i] * p[1] + M[6 + i] * p[2]), r = Math.hypot(...q) / er; return Math.max(top ? sstep(1.116, 1.14, r) : 0, 1 - sstep(er * (top ? 0.055 : 0.015), er * (top ? 0.15 : 0.075), Math.abs((top ? -1 : 1) * q[1] * Math.cos(a) + q[2] * Math.sin(a) - off))); };
    for (const [s, g] of [['L', 1], ['R', -1]]) { Object.assign(ey.parts['lidU' + s], { sdf: put(U, g), voxel: 0.0009, tris: 3400, m1: m(g, up, true) }); Object.assign(ey.parts['lidD' + s], { sdf: put(D, g), voxel: 0.0009, tris: 700, m1: m(g, dn, false) }); }
    // 眼皮上的短绒单独出一张不带睫毛的底：借用带睫毛的那张，睫毛根的“不长毛”会摊到旁边的大三角上，秃出一块
    const at0 = (x, y, z) => { const g = x > 0 ? 1 : -1, p = [Math.abs(x) - E[0], y - E[1], z - E[2]], v = M[1] * p[0] + M[4] * p[1] + M[7] * p[2]; return [g, v > 0]; }; ey.parts.lidPelt = { sdf: S.union(0, put(U0, 1), put(U0, -1), put(D, 1), put(D, -1)), voxel: 0.0011, tris: 4200, ao: false, occlude: false, m1: (x, y, z) => { const [g, t] = at0(x, y, z), p = [x * g - E[0], y - E[1], z - E[2]], q = [0, 1, 2].map((i) => M[i] * p[0] + M[3 + i] * p[1] + M[6 + i] * p[2]), a = t ? up : dn, k = Math.abs((t ? -1 : 1) * q[1] * Math.cos(a) + q[2] * Math.sin(a) - off); return (t ? 0.42 : 0.24) * sstep(er * (t ? 0.07 : 0.03), er * (t ? 0.2 : 0.12), k); }, skin: (x, y, z) => { const [g, t] = at0(x, y, z); return { ['lid' + (t ? 'U' : 'D') + (g > 0 ? 'L' : 'R')]: 1 }; } }; }
  // —— 耳：短短圆圆的两片叶
  const es = [[0, -0.03], [0.075, 0.02], [0.112, 0.12], [0.098, 0.23], [0.04, 0.33], [0, 0.365], [-0.04, 0.33], [-0.098, 0.23], [-0.112, 0.12], [-0.075, 0.02]].map((p) => p.map((q) => q * u * 1.12));
  let ear = S.extrude(es, 0.06 * u, { smooth: true, round: 0.02 * u, curve: -0.24 * u }).sub(S.extrude(es.map(([a, b]) => [a * 0.68, 0.03 * u + b * 0.78]), 0.06 * u, { smooth: true, round: 0.012 * u, curve: -0.24 * u }).at(0, 0, 0.034 * u), 0.014 * u);
  const earS = ear.rot(-4, 24, -20).at(h(0.215, 0.35, -0.06)); head = head.add(earS.mirrorX(), 0.03 * u);
  const all = S.union(0.07, body, head).add(legs, 0.035);
  // —— 鬃：一坨坨软冰激凌似的大簇；刘海歪向一边，盖住一点眼角
  let sd = 0; const L = (a, w = 0.07, t = 0.045) => clump(a, w * u, t * u, { n: w > 0.11 ? 5 : 4, seed: ++sd, k: 0.009 * u });
  const mane = S.union(0.012 * u,
    L([h(0.02, 0.4, -0.02), h(0.1, 0.58, 0.2), h(-0.04, 0.5, 0.46), h(-0.24, 0.24, 0.5), h(-0.3, 0.12, 0.44)], 0.15, 0.1), L([h(0.04, 0.4, 0.0), h(0.18, 0.58, 0.18), h(0.13, 0.48, 0.42), h(-0.04, 0.27, 0.52)], 0.12, 0.085), L([h(0.06, 0.4, -0.02), h(0.24, 0.55, 0.12), h(0.3, 0.42, 0.32), h(0.24, 0.31, 0.4)], 0.1, 0.07), L([h(-0.03, 0.4, 0.0), h(-0.12, 0.6, 0.14), h(-0.31, 0.44, 0.27), h(-0.36, 0.3, 0.3)], 0.12, 0.08),
    L([h(0, 0.36, -0.04), h(0.05, 0.58, 0.02), h(-0.06, 0.7, 0.1), h(-0.17, 0.66, 0.16)], 0.1, 0.09), L([h(0, 0.36, -0.2), h(-0.05, 0.56, -0.26), h(0.1, 0.62, -0.36), h(0.22, 0.5, -0.4)], 0.12, 0.1),
    ...[[0.32, -0.3, -1], [0.2, -0.39, 1], [0.08, -0.45, -1], [-0.06, -0.52, 1], [-0.2, -0.62, -1]].flatMap(([Y, Z, m], i) => { const a = h(0, Y, Z), q = (x, y, z) => v3.add(a, [x * m * u, y * u, z * u]); return [L([a, q(0.16, 0.16, -0.1), q(0.36, 0.02, -0.14), q(0.46, -0.26, -0.08), q(0.42, -0.42, 0.0)], 0.15, 0.085), L([q(0, 0.02, 0.05), q(-0.1, 0.17, -0.06), q(-0.26, 0.08, -0.16), q(-0.34, -0.14, -0.16)], 0.12, 0.075)]; }));
  // —— 遮罩
  const bare = (x, y, z, n) => { const [X, Y, Z] = inv(x, y, z), ax = Math.abs(X); let b = 0; if (Z > 0.3) b = Math.max(b, sstep(0.6, 0.76, Z + (Y + 0.1) * -0.35 - ax * 0.05)); if (Z > 0.1 && Math.abs(Y - gapY(ax)) < 0.07 && ax < 0.3) b = Math.max(b, (1 - sstep(0.025, 0.07, Math.abs(Y - gapY(ax)))) * sstep(0.42, 0.54, Z)); return b; };
  const mouthIn = (x, y, z) => { const [X, Y, Z] = inv(x, y, z); return Math.hypot(X / 0.13, (Y + 0.29) / 0.053, (Z - 0.56) / 0.165) < 1.08 || (Math.abs(X) < W && Math.abs(Y - gapY(Math.abs(X))) < lip * 1.6 && Z < 0.78 - X * X * 3 && Z > 0.56); };
  const earIn = (x, y, z, n) => { const [X, Y] = inv(x, y, z); return Math.abs(X) > 0.2 && Y > 0.4 ? sstep(0.1, 0.5, n[2] + 0.3 * Math.sign(x) * n[0]) : 0; };
  const short = (x, y, z) => { const [X, Y, Z] = inv(x, y, z); return 1 - 0.45 * sstep(-0.05, 0.3, Z) - 0.4 * (1 - sstep(0.16, 0.26, y)) * (1 - sstep(0.5, 0.6, y)); };
  const m1 = (x, y, z, n) => short(x, y, z) * clamp(1 - Math.max(bare(x, y, z), 0.75 * earIn(x, y, z, n), mouthIn(x, y, z) ? 1 : 0));
  const m2 = (x, y, z, n) => { if (mouthIn(x, y, z)) return 1; const b = bare(x, y, z); return b > 0.3 ? 0.6 * b : 0.6 * earIn(x, y, z, n); };
  // —— 蒙皮
  const co = h(0.235, -0.36, 0.47), face = beastFace({ gap: (ax, z) => { const Z = (z - C[2]) / u; return h(0, gapY(ax / u), clamp(Z + 0.05, 0, 0.8))[1]; }, corner: co, front: h(0, -0.2, 0.82)[2], size: 0.3 * u, brow: [J.browL, r3(0.2, 0.14, 0.2)] });
  const neckOver = (planes) => neckSkin(planes, { face, skip: (x, y, z) => y < 0.5 || (z < 0.1), ear: (ax, y, z) => { const [X, Y, Z] = inv(ax, y, z); return sstep(0.36, 0.46, Y + (X - 0.25) * 0.4) * sstep(0.17, 0.23, X) * (Z < 0.15 ? 1 : 0); } }), over = neckOver([[[0, 0.71, 0.24], [0, 0.55, 0.8], 0.09], [[0, 0.82, 0.34], [0, 0.55, 0.8], 0.06], [h(0, 0, -0.16), [0, 0.35, 0.94], 0.06]]);
  const heat = { bones: ['hips', 'spine', 'chest', 'neck', 'clavL', 'clavR', 'armL', 'armR', 'foreL', 'foreR', 'handL', 'handR', 'thumbL1', 'thumbR1', ...B.legs], k: 1.4, over };
  const tp = S.spline([1, 2, 3, 4, 5, 6, 7, 8].map((i) => J['tail' + i]), 40), tw = (t) => tp[Math.round(clamp(t) * (tp.length - 1))], bAt = tw(0.8);
  const faceBox = (x, y, z) => { const [X, Y, Z] = inv(x, y, z); return Z > 0.05 && Y > -0.5 && Y < 0.35 ? 1 : 0; };
  const def = { H, joints: J, meta: { ...ey.meta, headH: 0.36 }, parts: {
    body: { sdf: all, voxel: 0.0034, tris: 13000, dense: { at: faceBox, tris: 11000 }, m1, m2, skin: heat },
    hooves: { sdf: hooves, voxel: 0.003, tris: 1600, skin: (x, y, z) => ({ [z > 0 ? (x > 0 ? 'thumbL1' : 'thumbR1') : x > 0 ? 'toeL' : 'toeR']: 1 }) },
    mane: { sdf: mane, voxel: 0.0024, tris: 8500, skin: { from: 'body' }, uv: (x, y, z) => [x, y] },
    pelt: { sdf: all, voxel: 0.0055, tris: 13000, dense: { at: faceBox, tris: 5000 }, m1, m2, skin: { from: 'body' }, occlude: false },
    // 辫根一团绒，埋进臀里：怎么甩都看不见接口
    braid: { sdf: braid(tw, (t) => 0.052 * (1 - 0.45 * t) * (0.7 + 0.3 * Math.min(1, t * 6)), 3.2).add(lock([tw(0.84), v3.add(tw(0.97), [0, -0.03, 0]), v3.add(tw(1), [0, -0.08, 0.03])], 0.045, 0.045), 0.006).add(S.union(0.012, S.ellipsoid([0.06, 0.055, 0.075], v3.add(tw(0), [0, 0.0, 0.045]), [-20, 0, 0]), ...[-0.045, 0, 0.045].map((x, i) => lock([v3.add(tw(0), [x * 0.7, 0.035, 0.045]), v3.add(tw(0.05), [x * 1.05, 0.022, -0.02]), v3.add(tw(0.17), [x, 0.01, -0.03 - 0.008 * i])], 0.036, 0.03))), 0.014), voxel: 0.0024, tris: 3400, skin: tailSkin(J) },
    bow: { sdf: bow(0.105).rot(10, 180, 0).at(bAt[0], bAt[1] + 0.005, bAt[2] - 0.035), voxel: 0.002, tris: 1800, skin: 'tail6' },
    ...ey.parts,
  } };
  return { def, H, J, u, h, inv, trunk: body, head, cuff, hoof, m1, m2, neckOver, faceBox };
}
export default (o) => forge(o).def;
