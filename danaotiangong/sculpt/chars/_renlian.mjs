// 人脸与人手的公用雕法（二郎神、哪吒共用，不是独立角色）。
// 与小猴不同：眼睑不是单独的球壳，而是脸皮的一部分——在“眼皮鼓包”上开一道杏仁口，口边的顶点绑给 lidU/lidD，绕眼心转就能合拢，没有“护目镜”接缝。
// 坐标一律用头高 u 为单位、头心为原点；下文 P 是全部可调比例，换一组数就是另一张脸。
// 遮罩（配 kit 的 skinMat）：m1 = 画上去的眉、睫毛线、发根；m2 = 红润/唇色，≥.9 口腔内壁。
import * as S from '../lib/sdf.mjs';
import { faceSkin, tubeMesh, merge } from '../lib/mesh.mjs';
const { v3, sstep, clamp, lerp } = S;

/** 默认：成年男子，骨相分明 */
const MAN = {
  skull: [[.33, .37, .4], [0, .125, -.055]], mid: [[.27, .33, .29], [0, -.09, .07]], max: [[.115, .15, .09], [.1, -.135, .245]], cheek: 0.016, hollow: -0.012, temple: -0.01,
  jaw: [[.256, -.1, -.03, .05], [.208, -.27, .035, .05], [.13, -.397, .178, .042], [0, -.437, .266, .044]], chin: [[.056, .048, .055], [0, -.43, .3]],
  eye: [.142, .012, .222], er: .082, lid: .0115, ap: { wi: .86, wo: .9, ci: -.1, co: .16, up: .45, lo: -.29, pk: -.1 }, socket: -.034,
  brow: [[.045, .08, .325], [.12, .112, .312], [.2, .115, .262], [.262, .085, .175]], browR: [.028, .034, .03, .02], browIn: [[.042, .088, .356], [.1, .113, .35], [.19, .138, .305], [.27, .112, .222]], browW: [.009, .012, .011, .004],
  nose: [[0, .075, .328, .024], [0, .005, .352, .0235], [0, -.075, .396, .026], [0, -.136, .428, .034]], ala: [[.026, .0225, .034], [.034, -.163, .393]], nostril: [[.0105, .0075, .017], [.0215, -.179, .404]],
  mouth: { y: -.288, w: .112, z: .377, curve: .009, up: .0145, lo: .0195, bow: .02, gap: .0034 }, ear: [.325, -.03, -.035, 1],
};
export function renlian({ J, u, cy, cz = 0, fast, P: over = {} }) {
  const P = { ...MAN, ...over }; P.ap = { ...MAN.ap, ...over.ap }; P.mouth = { ...MAN.mouth, ...over.mouth };
  const h = (x, y, z) => [x * u, cy + y * u, cz + z * u], r3 = (a) => a.map((x) => x * u), hp = (a) => h(a[0], a[1], a[2]);
  const er = P.er * u, E = hp(P.eye), M = P.mouth, t = P.lid * u;
  for (const [s, m] of [['L', 1], ['R', -1]]) { J['eye' + s] = [m * E[0], E[1], E[2]]; J['lidU' + s] = [...J['eye' + s]]; J['lidD' + s] = [...J['eye' + s]]; const b = P.browIn[1]; J['brow' + s] = h(m * b[0], b[1], b[2]); J['mouth' + s] = h(m * M.w, M.y + M.curve, M.z - .035); }
  J.jaw = h(0, -.12, -.03);
  // —— 骨相
  let s = S.union(.09 * u, S.ellipsoid(r3(P.skull[0]), hp(P.skull[1])), S.ellipsoid(r3(P.mid[0]), hp(P.mid[1])), S.ellipsoid(r3(P.max[0]), hp(P.max[1])).mirrorX(.04 * u));
  s = s.add(S.tube(P.jaw.map(hp), P.jaw.map((q) => q[3] * u)).mirrorX(.03 * u), .075 * u).add(S.ellipsoid(r3(P.chin[0]), hp(P.chin[1])), .045 * u).add(S.ellipsoid(r3([.15, .115, .12]), h(0, -.33, .17)), .09 * u);
  s = s.push2(h(.3, .12, .16), r3([.09, .13, .14]), P.temple * u).push2(h(.235, -.055, .245), r3([.09, .065, .11]), P.cheek * u).push2(h(.215, -.2, .235), r3([.085, .1, .12]), P.hollow * u);
  // —— 眉骨、眼窝、眼皮鼓包
  s = s.add(S.tube(P.brow.map(hp), P.browR.map((r) => r * u)).mirrorX(.02 * u), .08 * u);
  s = s.push2(h(P.eye[0], P.eye[1] - .005, P.eye[2] + .115), r3([.125, .085, .12]), P.socket * u).push2(h(.062, .03, .33), r3([.035, .05, .06]), -.012 * u);
  s = s.add(S.sphere(er + t, E).mirrorX(), .028 * u);
  // —— 鼻
  const nose = S.union(.022 * u, S.tube(P.nose.map(hp), P.nose.map((q) => q[3] * u)), S.ellipsoid(r3(P.ala[0]), hp(P.ala[1]), [0, 12, 0]).mirrorX(.004 * u));
  s = s.add(nose, .026 * u).sub(S.ellipsoid(r3(P.nostril[0]), hp(P.nostril[1]), [-28, 14, 30]).mirrorX(), .006 * u);
  s = s.stroke2([h(P.ala[1][0] + .026, P.ala[1][1] + .012, .37), h(P.ala[1][0] + .034, P.ala[1][1] - .018, .365)], .012 * u, -.005 * u, { taper: .4 }); // 鼻翼沟
  // —— 唇：上唇弓、下唇两瓣，再用一道细缝断开
  const seam = (x) => { const k = Math.min(1.3, Math.abs(x) / M.w); return M.y + M.curve * k * k - .004 * Math.exp(-((x / (M.w * .16)) ** 2)) + .0035 * Math.exp(-(((Math.abs(x) - M.w * .42) / (M.w * .3)) ** 2)); };
  const W = M.w, zl = (x, d = 0) => M.z + d - (x / W) ** 2 * W * .36;
  s = s.add(S.ellipsoid(r3([W * 1.2, .085, .05]), h(0, M.y + .004, M.z - .056)), .085 * u);
  const lip = (pts, r) => S.tube(pts.map((q) => hp(q)), r.map((x) => x * u)).mirrorX(.006 * u);
  const uLip = lip([[0, seam(0) + M.up * .85, zl(0, .001)], [W * .3, seam(W * .3) + M.up * 1.12, zl(W * .3, .002)], [W * .68, seam(W * .68) + M.up * .62, zl(W * .68, -.003)], [W * 1.0, seam(W) + .002, zl(W, -.012)]], [M.up * .92, M.up, M.up * .72, M.up * .3]);
  const dLip = lip([[0, seam(0) - M.lo * .9, zl(0, -.006)], [W * .35, seam(W * .35) - M.lo * .92, zl(W * .35, -.004)], [W * .7, seam(W * .7) - M.lo * .6, zl(W * .7, -.008)], [W * .98, seam(W) - .002, zl(W, -.013)]], [M.lo, M.lo * 1.02, M.lo * .72, M.lo * .25]);
  s = s.add(uLip, .011 * u).add(dLip, .012 * u);
  s = s.push(h(0, M.y - M.lo * 2.9, M.z - .012), r3([.06, .02, .04]), -.009 * u); // 颏唇沟
  s = s.stroke([h(0, P.nose[3][1] - .045, .42), h(0, M.y + M.up * 2.1, .4)], .013 * u, -.003 * u, { taper: .5 }); // 人中
  s = s.push2(h(W * 1.14, M.y + M.curve, M.z - .05), r3([.03, .032, .05]), -.004 * u); // 嘴角窝
  const g = (fast ? 1.7 : 1) * M.gap, cres = []; for (let i = 0; i <= 20; i++) { const x = -W * .97 + (2 * W * .97 * i) / 20; cres.push([x * u, (seam(x) + g * Math.sqrt(Math.max(.02, 1 - (x / W) ** 6))) * u]); } for (let i = 20; i >= 0; i--) { const x = -W * .97 + (2 * W * .97 * i) / 20; cres.push([x * u, (seam(x) - g * Math.sqrt(Math.max(.02, 1 - (x / W) ** 6))) * u]); }
  const cav = [W * .86, .05, .075], cavC = [0, M.y - .002, M.z - .092];
  s = s.sub(S.extrude(cres, .16 * u).at(0, cy, cz + (M.z - .01) * u), .004 * u).sub(S.ellipsoid(r3(cav), hp(cavC)), 0);
  // —— 杏仁眼口：X 以 er 为单位，正=外眼角
  const A = P.ap, up = (X) => { const k = clamp((X + A.wi) / (A.wi + A.wo)), b = lerp(A.ci, A.co, k), q = 2 * k - 1 - A.pk; return b + (A.up - (A.ci + A.co) / 2) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(q) / (1 + Math.sign(q) * -A.pk), 2.1)), .82); };
  const lo = (X) => { const k = clamp((X + A.wi) / (A.wi + A.wo)), b = lerp(A.ci, A.co, k), q = 2 * k - 1 - .18; return b + (A.lo - (A.ci + A.co) / 2) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(q) / (1 - Math.sign(q) * .18), 2.2)), .85); };
  const loop = []; for (let i = 0; i <= 18; i++) { const X = -A.wi + ((A.wi + A.wo) * i) / 18; loop.push([X * er, up(X) * er]); } for (let i = 17; i > 0; i--) { const X = -A.wi + ((A.wi + A.wo) * i) / 18; loop.push([X * er, lo(X) * er]); }
  const hole = S.extrude(loop, er * 1.6).at(E[0], E[1], E[2] + er * 1.05);
  // 双眼皮褶与眼下卧蚕：都沿着眼口走
  const onLid = (X, Y, R = er + t) => { const x = X * er, y = Y * er; return [E[0] + x, E[1] + y, E[2] + Math.sqrt(Math.max(1e-6, R * R - x * x - y * y))]; };
  const Xs = [-.7, -.4, 0, .4, .78]; if (P.fold !== 0) s = s.stroke2(Xs.map((X) => onLid(X * 1.02, up(X) + (P.foldH ?? .2) + .05 * X)), .0085 * u, -(P.fold ?? .0042) * u, { sharp: true, taper: .35, snap: false });
  s = s.stroke2(Xs.map((X) => onLid(X, lo(X) - .3)), .012 * u, -(P.bag ?? .0022) * u, { taper: .5, snap: false });
  s = s.sub(hole.mirrorX(), .0022 * u).sub(S.sphere(er + .0008 * u, E).inter(S.plane([0, 0, -1], -(E[2] + er * .28))).mirrorX(), 0);
  // —— 耳
  if (P.ear) { const [ex, ey, ez, k] = P.ear, pts = [[-.02, -.1], [.03, -.1], [.062, -.04], [.09, .04], [.075, .105], [.02, .125], [-.035, .085], [-.045, .0]].map(([a, b]) => [a * u * k, b * u * k]);
    let ear = S.extrude(pts, .034 * u * k, { smooth: true, round: .012 * u * k, curve: -.3 * u }); ear = ear.sub(S.extrude(pts.map(([a, b]) => [a * .72 + .004 * u, b * .74 + .012 * u]), .03 * u, { smooth: true, round: .007 * u }).at(0, 0, .024 * u * k), .01 * u).add(S.tube([[.012 * u, .06 * u, .006 * u], [.034 * u, .0, .008 * u], [.012 * u, -.055 * u, .008 * u]], [.007 * u, .011 * u, .008 * u]), .008 * u);
    s = s.add(ear.rot(0, 90 - 24, 0).rot(-8, 0, -4).at(h(ex, ey, ez)).mirrorX(), .014 * u); }
  // —— 蒙皮：嘴、眉、颌 + 上下眼睑
  const face = faceSkin(J, { mouth: { y: cy + M.y * u, z: cz + M.z * u, w: W * u }, gap: (x) => cy + seam(x / u) * u, back: cz + .0 * u, soft: .085 * u, low: cy - .56 * u, browR: [.12 * u, .06 * u, .12 * u], cornerR: .085 * u });
  const gapMid = up(0) - lo(0), D = 57.29578;
  const lidW = (x, y, z) => { const X = (Math.abs(x) - E[0]) / er, Y = (y - E[1]) / er, Z = (z - E[2]) / er, R = Math.hypot(X, Y, Z); if (Z < .1 || R > 1.75 || Math.abs(X) > 1.35) return null; const xx = clamp(X, -A.wi, A.wo), yu = up(xx), yl = lo(xx), k = clamp((yu - yl) / gapMid) * sstep(1.75, 1.3, R), th = Math.atan2(Y, Z) * D, tu = Math.asin(clamp(yu, -.9, .9)) * D, tl = Math.asin(clamp(yl, -.9, .9)) * D, mid = (tu + tl) / 2; return th > mid ? ['lidU', k * (1 - sstep(tu + 3, tu + 34, th))] : ['lidD', k * (1 - sstep(tl - 3, tl - 26, th))]; };
  const skin = (x, y, z) => { const o = face(x, y, z), l = lidW(x, y, z); if (l && l[1] > .004) { const sd = x > 0 ? 'L' : 'R'; for (const b in o) o[b] *= 1 - l[1]; o[l[0] + sd] = l[1]; } let q = 0; for (const b in o) q += o[b]; o.head = Math.max(0, 1 - q); return o; };
  /** 下巴到脖子的权重连续过渡：颏底仍跟下颌，喉部渐渐交给颈骨；再往下返回 null 用自动蒙皮 */
  const skinNeck = (x, y, z) => { const Y = (y - cy) / u, Z = (z - cz) / u; if (Y < -.64) return null; const o = skin(x, y, z), k = sstep(-.4, -.6, Y) * (1 - sstep(.1, .24, Z) * sstep(-.58, -.5, Y)); if (k > 0) { for (const b in o) o[b] *= 1 - k; o.neck = (o.neck || 0) + k; } return o; };
  // —— 遮罩
  const browC = S.spline(P.browIn, 24), bw = S.spline(P.browW.map((x) => [x]), 24);
  const lineD = (X, Y) => { let b = 9; for (let i = 0; i <= 24; i++) { const d = Math.hypot(X - browC[i][0], (Y - browC[i][1]) * 1.0) / bw[i][0]; if (d < b) b = d; } return b; };
  const mouthIn = (X, Y, Z) => Math.hypot((X - cavC[0]) / cav[0], (Y - cavC[1]) / cav[1], (Z - cavC[2]) / cav[2]) < 1.06 || (Math.abs(X) < W && Math.abs(Y - seam(X)) < g * 1.2 && Z < zl(X, -.006));
  const m1 = (x, y, z) => { const X = Math.abs(x) / u, Y = (y - cy) / u, Z = (z - cz) / u; if (Z < .08) return P.hairline ? P.hairline(X, Y, Z) : 0; let f = (P.brows === 0 ? 0 : .48 * (1 - sstep(.5, 1.2, lineD(X, Y)))); const ex = (Math.abs(x) - E[0]) / er, ey = (y - E[1]) / er; if (ex > -A.wi * .9 && ex < A.wo * 1.12) { const d = ey - up(clamp(ex, -A.wi, A.wo)); f = Math.max(f, .85 * (1 - sstep(.0, .035, d)) * sstep(-.09, -.05, d) * sstep(-A.wi * .9, -A.wi * .4, ex)); } return Math.max(f, P.hairline ? P.hairline(X, Y, Z) : 0); };
  const m2 = (x, y, z) => { const X = x / u, Y = (y - cy) / u, Z = (z - cz) / u, ax = Math.abs(X); if (Z < .1) return ax > .3 ? .28 : 0; if (mouthIn(X, Y, Z)) return 1; const sy = seam(X), top = sy + M.up * (1.95 + .35 * Math.exp(-(((ax - W * .28) / (W * .16)) ** 2))) * (1 - .72 * (ax / W) ** 2), bot = sy - M.lo * 2.0 * (1 - .6 * (ax / W) ** 2); let f = 0; if (ax < W * 1.02) f = (P.lip ?? .72) * sstep(top + .004, top - .003, Y) * sstep(bot - .006, bot + .003, Y) * sstep(W * 1.02, W * .9, ax); const G = (a, b, r) => Math.exp(-((ax - a) ** 2 + (Y - b) ** 2) / (r * r)); const er1 = Math.hypot(ax - P.eye[0], Y - P.eye[1]); return Math.min(.82, Math.max(f, (P.blush ?? .22) * G(.2, -.1, .08) + (P.blushN ?? .2) * G(0, -.14, .05) + .16 * (1 - sstep(.08, .13, er1)))); };
  // —— 眼球（只要前半）、睫毛、齿舌
  const eyeS = S.union(.004, S.sphere(er), S.ellipsoid([er * .5, er * .5, er * .42], [0, 0, er * .605])).inter(S.plane([0, 0, -1], er * .12));
  const eyeUv = (c) => (x, y, z) => { const a = (x - c[0]) / er, b = (y - c[1]) / er, f = z > c[2] ? 1 : 2 / Math.hypot(a, b, 1e-3); return [a * f, b * f]; };
  const lashOne = (m) => { const X0 = -A.wi * .72, N = 9, R = er + t * .92, pts = [], ro = [], L = P.lash ?? 1; for (let i = 0; i <= N; i++) { const k = i / N, X = lerp(X0, A.wo * 1.0, k); const p = onLid(X, up(X) + .015, R); pts.push([m * (p[0] + er * .05 * L * k * k), p[1] + er * .06 * L * k * k, p[2] + er * .02]); } const w = [.004, .0065, .0085, .0095, .0075, .001]; const last = pts[N]; pts.push([last[0] + m * er * .15 * L, last[1] + er * .1 * L, last[2] - er * .1]); return tubeMesh(pts, w.map((x) => [x * u * (.6 + .4 * L), .0022 * u]), { seg: 16, rad: 5, up: [0, .45, 1] }); };
  // 眉：一束束贴着眉骨的扁毛片，根部朝上外、越往眉梢越顺着眉走。画出来的眉在特写里发糊，长出来的才有神
  const browM = (surf) => { const N = P.browN ?? 15, ps = []; for (const m of [1, -1]) for (let i = 0; i < N; i++) for (const lane of [-1, 0, 1]) { const k = clamp((i + .33 * lane + .5) / N), c = browC[Math.round(k * 23)], c2 = browC[Math.min(23, Math.round(k * 23) + 2)], w = bw[Math.round(k * 23)][0], tx = c2[0] - browC[Math.max(0, Math.round(k * 23) - 1)][0], ty = c2[1] - browC[Math.max(0, Math.round(k * 23) - 1)][1], tl = Math.hypot(tx, ty) || 1, a0 = lerp(.62, .06, Math.min(1, k * 2.2)) - lane * .22, dx = (tx * Math.cos(a0) - ty * Math.sin(a0)) / tl, dy = (tx * Math.sin(a0) + ty * Math.cos(a0)) / tl, L = (P.browL ?? .05) * (1 - .35 * k) * (.85 + .3 * Math.abs(Math.sin(i * 7.3 + lane))); if (lane && k > .9) continue;
      const q = (t, lift) => { const X = c[0] + dx * L * (t - .3), Y = c[1] + lane * w * .62 + dy * L * (t - .3) * .8 - .1 * L * t * t; const s0 = surf.hit(h(X, Y, .6), [0, 0, -1]); return s0 ? [m * s0[0], s0[1], s0[2] + lift * u] : h(m * X, Y, c[2]); }; ps.push(tubeMesh([q(0, -.001), q(.5, .0035), q(1, .001)], [[.0035 * u, .0014 * u], [.0062 * u * (1 - .3 * k), .002 * u], [.0006 * u, .0006 * u]], { seg: 3, rad: 4, up: [0, .3, 1], caps: false })); } return merge(ps); };
  const browSkin = (x, y, z) => { const o = face(x, y, z); let q = 0; for (const b in o) q += o[b]; o.head = Math.max(0, 1 - q); return o; };
  const lash = merge(lashOne(1), lashOne(-1)), lashSkin = (x) => ({ ['lidU' + (x > 0 ? 'L' : 'R')]: 1 });
  const arch = (y, r, d) => S.tube([h(-W * .75, y, M.z - .085 + d), h(-W * .45, y, M.z - .045 + d), h(0, y, M.z - .03 + d), h(W * .45, y, M.z - .045 + d), h(W * .75, y, M.z - .085 + d)], [[r * u, r * 1.9 * u]], { up: [0, 1, 0] });
  const teethU = arch(M.y + .018, .009, 0), teethD = arch(M.y - .022, .0075, -.008), tongue = S.ellipsoid(r3([W * .5, .016, .06]), h(0, M.y - .03, M.z - .085));
  const v = fast ? 1 : .8, part = {
    eyeL: { sdf: eyeS.at(J.eyeL), voxel: er / 17 * v, tris: 520, skin: 'eyeL', uv: eyeUv(J.eyeL) }, eyeR: { sdf: eyeS.at(J.eyeR), voxel: er / 17 * v, tris: 520, skin: 'eyeR', uv: eyeUv(J.eyeR) },
    lash: { mesh: lash, skin: lashSkin, ao: false, occlude: false }, teethU: { sdf: teethU, voxel: .005 * u, tris: 160, skin: 'head' }, teethD: { sdf: teethD, voxel: .005 * u, tris: 120, skin: 'jaw' }, tongue: { sdf: tongue, voxel: .006 * u, tris: 90, skin: 'jaw' },
  };
  const faceBox = (x, y, z) => { const X = Math.abs(x) / u, Y = (y - cy) / u, Z = (z - cz) / u; return Z > .1 && X < .27 && Y > -.4 && Y < .16 ? 1 : 0; }, eyeBox = (x, y, z) => { const X = Math.abs(x) / u, Y = (y - cy) / u, Z = (z - cz) / u; return Z > .1 && (Math.hypot(X - P.eye[0], (Y - P.eye[1]) * 1.2) < .115 || (X < W * 1.1 && Math.abs(Y - M.y) < .05)) ? 1 : 0; };
  part.brows = { mesh: browM(s), skin: browSkin, ao: false, occlude: false };
  return { head: s, h, u, cy, skin, m1, m2, parts: part, er, E, seam, skinNeck, faceBox, eyeBox, onLid, up, lo, P };
}

/**
 * 人手。W0 腕点，dir 手指方向，pn 掌心方向，kk 骨架里的手长单位(.06H)，fat 粗细倍率。拇指朝 +Z。
 * 返回 { hand, nails 遮罩函数 }。指甲雕出来：指端背面一片微微隆起的小盖。
 */
export function renshou({ W0, dir, pn, kk, fat = 1, fine = 1 }) {
  const p3 = (a, z, n = 0) => v3.add(v3.add(v3.add(W0, dir, a * kk), pn, n * kk), [0, 0, z * kk]), R = (r) => r * kk * fat;
  const palm = S.union(R(.09), S.tube([p3(-.22, 0), p3(.12, .03), p3(.5, .04), p3(.9, 0)], [[R(.2), R(.165)], [R(.25), R(.165)], [R(.37), R(.15)], [R(.415), R(.12)]], { up: pn }),
    S.capsule(p3(.16, .24, .1), p3(.58, .42, .1), R(.15), R(.12)), S.capsule(p3(.2, -.27, .08), p3(.7, -.32, .06), R(.12), R(.1))); // 大鱼际、小鱼际
  const nails = [], fin = (z0, z1, len, r) => { const q = (t, n) => p3(.93 + len * t, z0 + (z1 - z0) * t, n), a = q(-.08, -.02), b = q(.46, .015), c = q(.76, .06), d = q(.985, .13);
    const f = S.union(R(.05), S.capsule(a, b, R(r * 1.12), R(r * .95)), S.capsule(b, c, R(r * .97), R(r * .86)), S.capsule(c, d, R(r * .88), R(r * .74)), S.sphere(R(r * 1.05), b), S.sphere(R(r * .93), c));
    const td = v3.norm(v3.sub(d, c)), nn = v3.norm(v3.add(pn, td, -v3.dot(pn, td))), sd = v3.cross(td, nn), nc = v3.add(v3.add(d, nn, -R(r * .62)), td, R(r * -.02)); nails.push([nc, R(r * .95)]);
    const nl = S.custom((x, y, z) => { const e = [x - nc[0], y - nc[1], z - nc[2]], A = v3.dot(e, td) / R(r * 1.02), B = v3.dot(e, sd) / R(r * .64), C = v3.dot(e, nn) / R(r * .2); const l = Math.pow(Math.pow(Math.abs(A), 3) + Math.pow(Math.abs(B), 3), 1 / 3), C2 = C - B * B * .9; return (Math.max(l, Math.abs(C2)) - 1) * R(r * .2); }, [v3.sub(nc, [R(r * 1.6), R(r * 1.6), R(r * 1.6)]), v3.add(nc, [R(r * 1.6), R(r * 1.6), R(r * 1.6)])]);
    return fine ? f.add(nl, R(.012)) : f; };
  const F = [fin(.33, .4, .86, .115), fin(.09, .1, .97, .12), fin(-.14, -.17, .9, .114), fin(-.345, -.44, .7, .098)];
  const t0 = p3(.2, .36, .08), t1 = p3(.68, .72, .16), t2 = p3(.98, .86, .18), t3 = p3(1.2, .94, .2), th = S.union(R(.06), S.capsule(t0, t1, R(.155), R(.125)), S.capsule(t1, t2, R(.128), R(.115)), S.capsule(t2, t3, R(.118), R(.09)));
  const kn = S.union(0, ...[.32, .09, -.14, -.335].map((z) => S.sphere(R(.085), p3(.93, z, -.055)))); // 掌指关节
  return { hand: S.union(.0012, ...F).add(S.union(R(.08), palm, th, kn), R(.07)).push(p3(.55, .06, .2), [R(.28), R(.28), R(.28)], -R(.05)), nails, p3 };
}
