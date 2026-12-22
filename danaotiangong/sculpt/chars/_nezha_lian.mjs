// 哪吒的头、脸、发（nezha.mjs 用它，自己不能单独构建）。与太白、小猴同一只手：眼睛大、块面圆、五官边界干净。
// 他是个被惯坏的小武将：额头大、腮帮子鼓、下巴一点尖；眼尾、眉梢、鼻尖、发梢全都往上翘 —— 所有的线都不服气。
// 坐标以头高 u 为单位，原点在头心；+X 是他自己的左边。左右故意不对称：左眉高、右眉压，虎牙在左。
import * as S from '../lib/sdf.mjs';
import { faceSkin, tubeMesh, merge, meshOf } from '../lib/mesh.mjs';
const { v3, sstep, clamp, lerp } = S, DG = 180 / Math.PI;

/** 眼睛的高度沿用旧头（导演的机位、视线都按它摆），头整体放大一成多：5-1 里他只占半个画面，脸要看得见 */
export const HEAD = (H, heads) => { const u0 = H / heads, u = u0 * 1.13; return { u, cy: H - u0 * .5 - .032 * u0 + .05 * u, cz: .004 * H }; };

export function nezhaHead({ J, H, heads, fast }) {
  const { u, cy, cz } = HEAD(H, heads), h = (x, y, z) => [x * u, cy + y * u, cz + z * u], hp = (a) => h(a[0], a[1], a[2]), r3 = (...a) => a.flat().map((x) => x * u);
  // —— 尺寸
  const EY = [.166, -.05, .192], ER = .13, LT = .0125, er = ER * u, t = LT * u, E = hp(EY);
  const A = { wi: .82, wo: .93, ci: -.2, co: .33, up: .66, lo: -.47, pk: .06 };                  // 眼口：内眦低、外眦高，上缘最高点略偏外
  const M = { y: -.258, w: .118, z: .362, up: .0105, lo: .0145, curve: .006, gap: .003 };
  // 眉：短而浓。左眉（+X）高挑，右眉（−X）压着
  const BR = { L: [[.066, .098, 0], [.12, .137, 0], [.19, .166, 0], [.262, .168, 0]], R: [[.058, .078, 0], [.115, .108, 0], [.19, .137, 0], [.268, .146, 0]] };
  for (const [s, m] of [['L', 1], ['R', -1]]) { J['eye' + s] = [m * E[0], E[1], E[2]]; J['lidU' + s] = [...J['eye' + s]]; J['lidD' + s] = [...J['eye' + s]]; J['brow' + s] = h(m * .14, .13, .34); J['mouth' + s] = h(m * M.w, M.y + M.curve, M.z - .035); }
  J.jaw = h(0, -.13, -.03);

  // —— 骨相：大额头、鼓腮、小尖下巴
  let s = S.union(.09 * u, S.ellipsoid(r3(.388, .385, .415), h(0, .1, -.045)), S.ellipsoid(r3(.345, .265, .3), h(0, -.1, .05)), S.ellipsoid(r3(.155, .125, .13), h(.17, -.19, .165)).mirrorX(.05 * u));
  s = s.add(S.tube([h(.27, -.13, -.03), h(.215, -.27, .055), h(.1, -.36, .185), h(0, -.386, .25)], [.055 * u, .058 * u, .05 * u, .046 * u]).mirrorX(.03 * u), .075 * u);
  s = s.add(S.ellipsoid(r3(.05, .036, .045), h(0, -.386, .28)), .05 * u).add(S.ellipsoid(r3(.15, .115, .12), h(0, -.31, .17)), .09 * u);
  s = s.push2(h(.215, -.175, .275), r3(.11, .085, .11), .02 * u); // 苹果肌：腮帮子鼓在眼睛底下，不是垂在下颌
  s = s.push(h(0, .2, .37), r3(.17, .12, .1), .008 * u);
  // —— 眉弓、眼窝、眼皮鼓包
  s = s.add(S.tube([h(.045, .075, .318), h(.12, .105, .308), h(.21, .115, .262), h(.29, .085, .175)], [.022 * u, .026 * u, .024 * u, .016 * u]).mirrorX(.02 * u), .07 * u);
  s = s.push2(h(EY[0], EY[1] - .005, EY[2] + .13), r3(.15, .11, .13), -.02 * u).push2(h(.05, .01, .33), r3(.036, .06, .06), -.016 * u);
  s = s.add(S.sphere(er + t, E).mirrorX(), .024 * u);
  // —— 鼻：几乎没有鼻梁，鼻尖小小一颗，往上翘
  const nose = S.union(.02 * u, S.tube([h(0, .0, .315), h(0, -.06, .33), h(0, -.112, .36), h(0, -.13, .383)], [.02 * u, .021 * u, .025 * u, .03 * u]), S.ellipsoid(r3(.019, .0155, .023), h(.027, -.143, .36), [0, 14, 0]).mirrorX(.004 * u));
  s = s.add(nose, .042 * u).sub(S.ellipsoid(r3(.0088, .0062, .018), h(.0165, -.1585, .38), [-38, 14, 26]).mirrorX(), .006 * u);
  s = s.stroke2([h(.05, -.134, .36), h(.054, -.157, .35)], .011 * u, -.0035 * u, { taper: .4 });
  // —— 唇：嘴大唇薄，嘴角往里一窝
  const seam = (x) => { const k = Math.min(1.3, Math.abs(x) / M.w); return M.y + M.curve * k * k - .004 * Math.exp(-((x / (M.w * .16)) ** 2)) + .0035 * Math.exp(-(((Math.abs(x) - M.w * .42) / (M.w * .3)) ** 2)); };
  const W = M.w, zl = (x, d = 0) => M.z + d - (x / W) ** 2 * W * .4;
  s = s.add(S.ellipsoid(r3(W * 1.15, .085, .05), h(0, M.y + .004, M.z - .056)), .085 * u);
  const lip = (pts, r) => S.tube(pts.map(hp), r.map((x) => x * u)).mirrorX(.005 * u);
  s = s.add(lip([[0, seam(0) + M.up * .8, zl(0, .001)], [W * .28, seam(W * .28) + M.up * 1.2, zl(W * .28, .003)], [W * .68, seam(W * .68) + M.up * .6, zl(W * .68, -.003)], [W, seam(W) + .002, zl(W, -.012)]], [M.up * .9, M.up, M.up * .7, M.up * .25]), .011 * u);
  s = s.add(lip([[0, seam(0) - M.lo * .9, zl(0, -.005)], [W * .35, seam(W * .35) - M.lo * .92, zl(W * .35, -.004)], [W * .7, seam(W * .7) - M.lo * .6, zl(W * .7, -.008)], [W * .98, seam(W) - .002, zl(W, -.013)]], [M.lo, M.lo, M.lo * .7, M.lo * .22]), .012 * u);
  s = s.push(h(0, M.y - M.lo * 3, M.z - .012), r3(.06, .02, .04), -.008 * u).stroke([h(0, -.182, .4), h(0, M.y + M.up * 2.2, .4)], .013 * u, -.003 * u, { taper: .5 }).push2(h(W * 1.15, M.y + M.curve, M.z - .05), r3(.026, .03, .05), -.005 * u);
  const g = (fast ? 1.7 : 1) * M.gap, gp = (x) => g * Math.sqrt(Math.max(.004, 1 - Math.abs(x / W) ** 2.6)), xs = Array.from({ length: 21 }, (_, i) => -W * .97 + (2 * W * .97 * i) / 20), cres = [...xs.map((x) => [x * u, (seam(x) + gp(x)) * u]), ...xs.reverse().map((x) => [x * u, (seam(x) - gp(x)) * u])];
  const cav = [W * .9, .055, .085], cavC = [0, M.y - .002, M.z - .1];
  s = s.sub(S.extrude(cres, .16 * u).at(0, cy, cz + (M.z - .01) * u), .003 * u).sub(S.ellipsoid(r3(cav), hp(cavC)), 0);
  // —— 眼口。X 以 er 为单位，正 = 外眼角
  const arc = (edge, pk, pw, e2) => (X) => { const k = clamp((X + A.wi) / (A.wi + A.wo)), b = lerp(A.ci, A.co, k), q = 2 * k - 1 - pk; return b + (edge - (A.ci + A.co) / 2) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(q) / (1 - Math.sign(q) * pk), pw)), e2); };
  const up = arc(A.up, A.pk, 2.3, .8), lo = arc(A.lo, .1, 2.3, .85), Xi = (i, n) => -A.wi + ((A.wi + A.wo) * i) / n, loop = [];
  for (let i = 0; i <= 22; i++) loop.push([Xi(i, 22) * er, up(Xi(i, 22)) * er]); for (let i = 21; i > 0; i--) loop.push([Xi(i, 22) * er, lo(Xi(i, 22)) * er]);
  const onLid = (X, Y, R = er + t) => { const x = X * er, y = Y * er; return [E[0] + x, E[1] + y, E[2] + Math.sqrt(Math.max(1e-6, R * R - x * x - y * y))]; };
  const s1 = s, skinAt = (X, Y) => { const q = s1.hit([E[0] + X * er, E[1] + Y * er, E[2] + .5 * u], [0, 0, -1]); return q || onLid(X, Y); };
  s = s.stroke2(Array.from({ length: 11 }, (_, i) => { const X = lerp(-.66, .8, i / 10); return skinAt(X, up(X) + .17 + .05 * X); }), .0085 * u, -.005 * u, { sharp: true, taper: .35, snap: false }); // 双眼皮一道，往外挑
  s = s.stroke2(Array.from({ length: 7 }, (_, i) => { const X = lerp(-.5, .55, i / 6); return skinAt(X, lo(X) - .26); }), .014 * u, -.0025 * u, { taper: .5, snap: false }); // 卧蚕
  s = s.sub(S.extrude(loop, er * 1.6).at(E[0], E[1], E[2] + er * 1.02).mirrorX(), .002 * u).sub(S.sphere(er + .0008 * u, E).inter(S.plane([0, 0, -1], -(E[2] + er * .2))).mirrorX(), 0);
  // —— 耳：小孩的耳朵，招一点风
  { const pts = [[-.02, -.1], [.03, -.1], [.062, -.04], [.09, .04], [.075, .105], [.02, .125], [-.035, .085], [-.045, 0]].map(([a, b]) => [a * u, b * u]);
    let ear = S.extrude(pts, .036 * u, { smooth: true, round: .013 * u, curve: -.3 * u }); ear = ear.sub(S.extrude(pts.map(([a, b]) => [a * .72 + .004 * u, b * .74 + .012 * u]), .03 * u, { smooth: true, round: .007 * u }).at(0, 0, .025 * u), .01 * u).add(S.tube([[.012 * u, .06 * u, .006 * u], [.034 * u, 0, .008 * u], [.012 * u, -.055 * u, .008 * u]], [.008 * u, .012 * u, .009 * u]), .008 * u);
    s = s.add(ear.rot(0, 90 - 36, 0).rot(-8, 0, -5).at(h(.362, -.075, -.03)).mirrorX(), .014 * u); }
  const face0 = s;

  // —— 蒙皮
  const face = faceSkin(J, { mouth: { y: cy + M.y * u, z: cz + M.z * u, w: W * u }, gap: (x) => cy + seam(x / u) * u, back: cz, soft: .085 * u, low: cy - .56 * u, browR: [.13 * u, .06 * u, .12 * u], cornerR: .085 * u });
  // 公用的 faceSkin 从嘴宽三成处就开始收下唇，张嘴是个菱形。他要喊：下唇一直宽到嘴角才收，口形才方圆、才有嗓门
  const faceN = (x, y, z) => { const o = face(x, y, z); if (!o.jaw) return o; const ax = Math.abs(x) / u, dy = (y - cy) / u - seam(x / u), old = 1 - .72 * sstep(W * .3, W * 1.05, ax) * (1 - sstep(.03 * 1.0, .17, -dy)), neu = 1 - .8 * sstep(W * .72, W * 1.12, ax) * (1 - sstep(.03, .17, -dy)); const j = Math.min(.999, (o.jaw / old) * neu), sd = x > 0 ? 'L' : 'R', q = 1 - (o['mouth' + sd] || 0) - (o['brow' + sd] || 0); o.jaw = Math.min(j, Math.max(0, q)); return o; };
  const gapMid = Math.max(...Array.from({ length: 21 }, (_, i) => up(Xi(i, 20)) - lo(Xi(i, 20))));
  const lidW = (x, y, z) => { const X = (Math.abs(x) - E[0]) / er, Y = (y - E[1]) / er, Z = (z - E[2]) / er, R = Math.hypot(X, Y, Z); if (Z < .02 || R > 1.6 || Math.abs(X) > 1.3) return null; const xx = clamp(X, -A.wi, A.wo), yu = up(xx), yl = lo(xx), k = clamp((yu - yl) / gapMid) * sstep(1.6, 1.25, R), th = Math.atan2(Y, Z) * DG, tu = Math.asin(clamp(yu, -.9, .9)) * DG, tl = Math.asin(clamp(yl, -.9, .9)) * DG; return th > (tu + tl) / 2 ? ['lidU', k * (1 - sstep(tu + 3, tu + 34, th))] : ['lidD', k * (1 - sstep(tl - 3, tl - 26, th))]; };
  const skin = (x, y, z) => { const o = faceN(x, y, z), l = lidW(x, y, z); if (l && l[1] > .004) { const sd = x > 0 ? 'L' : 'R'; for (const b in o) o[b] *= 1 - l[1]; o[l[0] + sd] = l[1]; } let q = 0; for (const b in o) q += o[b]; o.head = Math.max(0, 1 - q); return o; };
  /** 下巴到脖子连续过渡：颏底仍跟下颌，喉部渐渐交给颈骨；再往下返回 null 用自动蒙皮 */
  const skinNeck = (x, y, z) => { const Y = (y - cy) / u, Z = (z - cz) / u; if (Y < -.62) return null; const o = skin(x, y, z), k = sstep(-.4, -.58, Y) * (1 - sstep(.1, .24, Z) * sstep(-.56, -.48, Y)); if (k > 0) { for (const b in o) o[b] *= 1 - k; o.neck = (o.neck || 0) + k; } return o; };

  // —— 遮罩：m1 发根，m2 红润（唇、颊、鼻尖、耳、眼尾那一抹胭脂），≥.9 口腔
  const m1 = (x, y, z) => { const X = Math.abs(x) / u, Y = (y - cy) / u, Z = (z - cz) / u; return .9 * sstep(-.02, .03, Y - (.315 - .1 * sstep(.14, .3, X) - .2 * sstep(.3, .36, X)) + .012 * Math.sin(X * 60)) * sstep(-.3, -.1, Y); };
  const mouthIn = (X, Y, Z) => Math.hypot((X - cavC[0]) / cav[0], (Y - cavC[1]) / cav[1], (Z - cavC[2]) / cav[2]) < 1.06 || (Math.abs(X) < W && Math.abs(Y - seam(X)) < g * 1.2 && Z < zl(X, -.006));
  const G2 = (ax, Y, a, b, ra, rb, rot) => { const c = Math.cos(rot), q = Math.sin(rot), p = ax - a, r = Y - b, X = (p * c + r * q) / ra, V = (-p * q + r * c) / rb; return Math.exp(-(X * X + V * V)); };
  const m2 = (x, y, z) => { const X = x / u, Y = (y - cy) / u, Z = (z - cz) / u, ax = Math.abs(X); if (Z < .1) return ax > .34 ? .42 : 0; if (mouthIn(X, Y, Z)) return 1; const sy = seam(X), top = sy + M.up * (1.9 + .35 * Math.exp(-(((ax - W * .28) / (W * .16)) ** 2))) * (1 - .75 * (ax / W) ** 2), bot = sy - M.lo * 1.95 * (1 - .6 * (ax / W) ** 2); let f = 0; if (ax < W * 1.02) f = .62 * sstep(top + .006, top - .004, Y) * sstep(bot - .008, bot + .004, Y) * sstep(W * 1.02, W * .88, ax);
    // 胭脂：从上眼皮外半边扫向眼尾上方，越往外越淡
    const eyeR = .5 * G2(ax, Y, EY[0] + .098, EY[1] + .062, .075, .034, .62) + .2 * G2(ax, Y, EY[0] + .02, EY[1] + .1, .09, .026, .2);
    return Math.min(.82, Math.max(f, eyeR + .4 * G2(ax, Y, .225, -.175, .085, .06, .15) + .34 * G2(ax, Y, 0, -.134, .045, .035, 0))); };

  // —— 眼球、眼线、眉、齿舌
  const eyeS = S.union(.004, S.sphere(er), S.ellipsoid([er * .56, er * .56, er * .44], [0, 0, er * .585])).inter(S.plane([0, 0, -1], er * .12));
  const eyeUv = (c) => (x, y, z) => { const a = (x - c[0]) / er, b = (y - c[1]) / er, f = z > c[2] ? 1 : 2 / Math.hypot(a, b, 1e-3); return [a * f, b * f]; };
  const onFace = (x, y, o = 0) => { const q = face0.hit(h(x, y, .7), [0, 0, -1]); return q ? [q[0], q[1], q[2] + o * u] : h(x, y, .2); };
  // 眼线：一笔。内眦细，外眦粗，挑出去收成一个小尖 —— 剪影缩小了，凶不凶全看这一笔的斜度
  const lashOne = (m) => { const N = 14, pts = [], R = er + t; for (let i = 0; i <= N; i++) { const X = lerp(-A.wi * .74, A.wo * .97, i / N), p = onLid(X, up(X) + .03, R), q = face0.hit([p[0], p[1], p[2] + .3 * u], [0, 0, -1]); pts.push([m * p[0], p[1], Math.max(p[2], q ? q[2] : -1) + .001 * u]); } const e0 = [EY[0] + A.wo * ER, EY[1] + up(A.wo) * ER + .004]; for (const [dx, dy] of [[.009, .008], [.022, .021]]) { const q = onFace(e0[0] + dx, e0[1] + dy, .0015); pts.push([m * q[0], q[1], q[2]]); }
    return tubeMesh(pts, [.0014, .0042, .0066, .0084, .0096, .0102, .0096, .0066, .0008].map((x) => [x * u, .0042 * u]), { seg: 30, rad: 6, up: [0, .35, 1] }); };
  const lashSkin = (x) => { const X = clamp((Math.abs(x) - E[0]) / er, -A.wi, A.wo), k = clamp((up(X) - lo(X)) / gapMid); return { ['lidU' + (x > 0 ? 'L' : 'R')]: k, head: 1 - k }; };
  // 眉：三缕扁毛叠成一把短刀，根部方、中段最厚、梢部收尖上挑
  const blade = (m, bc, dy, k0, k1, w) => { const c = S.spline(bc, 40), P = []; for (let i = 0; i <= 8; i++) { const q = c[Math.round(lerp(k0, k1, i / 8) * 39)], p = onFace(q[0], q[1] + dy * (1 - i / 8), .001); P.push([m * p[0], p[1], p[2]]); } return S.tube(P, [[w * .5 * u, .004 * u], [w * .95 * u, .0085 * u], [w * 1.05 * u, .0095 * u], [w * 1.05 * u, .009 * u], [w * .92 * u, .008 * u], [w * .62 * u, .006 * u], [w * .1 * u, .0018 * u]], { up: [0, .2, 1], seg: 40 }); };
  const brows = S.union(.004 * u, ...[[1, BR.L], [-1, BR.R]].flatMap(([m, b]) => [blade(m, b, 0, 0, 1, .023), blade(m, b, .012, .1, .7, .013), blade(m, b, -.01, .04, .6, .012)])).displace((x, y, z) => { const a = Math.abs(x) / u, b = (y - cy) / u - .4 * a; return .0006 * (S.noise(a * 11, b * 120, 3) + .5 * S.noise(a * 22, b * 220, 9)); }, .0015);
  const browSkin = (x, y, z) => { const o = face(x, y, z); let q = 0; for (const b in o) q += o[b]; o.head = Math.max(0, 1 - q); return o; };
  const arch = (y, r, d, k = 1) => S.tube([h(-W * .72 * k, y, M.z - .12 + d), h(-W * .5 * k, y, M.z - .064 + d), h(0, y, M.z - .036 + d), h(W * .5 * k, y, M.z - .064 + d), h(W * .72 * k, y, M.z - .12 + d)], [[r * u, r * 1.9 * u]], { up: [0, 1, 0] });
  // 上牙一排，左边那颗虎牙多出一个尖
  const fang = S.tube([h(W * .47, M.y + .022, M.z - .052), h(W * .475, M.y + .004, M.z - .046), h(W * .47, M.y - .016, M.z - .047)], [[.0125 * u, .009 * u], [.0105 * u, .0078 * u], [.0014 * u, .0014 * u]]);
  const teethU = arch(M.y + .018, .0125, 0).add(fang, .002 * u);
  const v = fast ? 1 : .8, parts = {
    eyeL: { sdf: eyeS.at(J.eyeL), voxel: er / 18 * v, tris: 620, skin: 'eyeL', uv: eyeUv(J.eyeL) }, eyeR: { sdf: eyeS.at(J.eyeR), voxel: er / 18 * v, tris: 620, skin: 'eyeR', uv: eyeUv(J.eyeR) },
    lash: { mesh: merge(lashOne(1), lashOne(-1)), skin: lashSkin, ao: false, occlude: false },
    teethU: { sdf: teethU, voxel: .0045 * u, tris: 300, skin: 'head' }, teethD: { sdf: arch(M.y - .028, .009, -.012, .9), voxel: .005 * u, tris: 120, skin: 'jaw' }, tongue: { sdf: S.ellipsoid(r3(W * .56, .02, .065), h(0, M.y - .036, M.z - .1)), voxel: .006 * u, tris: 110, skin: 'jaw' },
    brows: { sdf: brows, voxel: .0009, tris: 1500, crease: 180, skin: browSkin, occlude: false },
  };
  const faceBox = (x, y, z) => { const X = Math.abs(x) / u, Y = (y - cy) / u, Z = (z - cz) / u; return Z > .1 && X < .3 && Y > -.42 && Y < .16 ? 1 : 0; }, eyeBox = (x, y, z) => { const X = Math.abs(x) / u, Y = (y - cy) / u, Z = (z - cz) / u; return Z > .1 && (Math.hypot(X - EY[0], (Y - EY[1]) * 1.1) < .16 || (X < W * 1.15 && Math.abs(Y - M.y) < .055)) ? 1 : 0; };
  // —— 朱砂痣：一滴，尖朝上
  const dq = onFace(0, .19), dot = S.ellipsoid(r3(.0225, .03, .011), v3.add(dq, [0, 0, -.002 * u])).add(S.tube([v3.add(dq, [0, .01 * u, -.001 * u]), v3.add(onFace(0, .243), [0, 0, 0])], [[.014 * u, .009 * u], [.0015 * u, .0015 * u]]), .014 * u);
  return { sdf: s, h, r3, u, cy, cz, er, m1, m2, skinNeck, faceBox, eyeBox, parts, dot, onFace };
}

/** 发：中缝分开，左右各梳向自己那边的揪揪；额前几绺压不住的碎发，鬓边两绺往前翘 */
export function nezhaHair({ h, r3, u, cy, cz, sdf, fast }) {
  const nz = S.noise, BC = [.255, .455, -.075], BR = .16, bunC = h(...BC), bunN = v3.norm(v3.sub(bunC, h(.03, .1, -.05)));
  // 每一缕都朝揪揪收：以“头心→揪揪”为轴的方位角分绺
  const ax = bunN, e1 = v3.norm(v3.cross([0, 0, 1], ax)), e2 = v3.cross(ax, e1), az = (x, y, z) => { const q = v3.sub([Math.abs(x), y, z], h(.03, .1, -.05)); return [Math.atan2(v3.dot(q, e1), v3.dot(q, e2)), v3.dot(v3.norm(q), ax)]; };
  const comb = (x, y, z) => { const [a, k] = az(x, y, z), w = a + .1 * nz(x * 14, y * 14, z * 14); return u * (.0105 * (Math.sqrt(Math.abs(Math.sin(w * 8.5))) - .55) + .002 * Math.sin(w * 47)) * sstep(.995, .9, k); };
  const line = S.custom((x, y, z) => { const X = Math.abs(x) / u, Y = (y - cy) / u, Z = (z - cz) / u, l = Z > .02 ? .33 - .12 * sstep(.12, .32, X) - .2 * sstep(.33, .39, X) : lerp(-.27, -.02, sstep(-.13, .02, Z)); return (l - Y) * .5 * u; }, [[-1, cy - u, -1], [1, cy + u, 1]]);
  let cap = S.ellipsoid(r3(.41, .41, .44), h(0, .108, -.05)).add(S.ellipsoid(r3(.34, .22, .24), h(0, -.09, -.18)), .08 * u).displace(comb, .013 * u).inter(line, .014 * u).sub(S.ellipsoid(r3(.355, .355, .385), h(0, .1, -.045)), 0);
  cap = cap.stroke([h(0, .4, .33), h(.004, .5, .16), h(-.004, .53, -.05), h(0, .44, -.33)], .016 * u, -.015 * u, { taper: .15, sharp: true }); // 中缝
  // 揪揪：绕着拧一圈半的发团，顶上炸出几根
  const bunL = S.sphere(BR * u).scale([1, .94, 1]).displace((x, y, z) => { const a = Math.atan2(z, x), p = y / (BR * u), r = Math.sqrt(Math.max(0, 1 - p * p)); return u * (.013 * (Math.sqrt(Math.abs(Math.sin(a * 1.5 + p * 3.1 + 1.2))) - .5) + .003 * Math.sin((a * 1.5 + p * 3.1) * 7)) * sstep(.0, .35, r); }, .016 * u);
  const Rm = (() => { const y = bunN, x = v3.norm(v3.cross(y, [0, 0, 1])), z = v3.cross(x, y); return { x, y, z }; })();
  const place = (m) => (p) => { const q = v3.add(v3.add(v3.add(bunC, Rm.x, p[0] * u), Rm.y, p[1] * u), Rm.z, p[2] * u); return [m * q[0], q[1], q[2]]; };
  const ang = [Math.atan2(bunN[2], bunN[1]) * DG, 0, -Math.atan2(bunN[0], Math.hypot(bunN[1], bunN[2])) * DG];
  const bun = bunL.rot(0, 0, ang[2]).rot(ang[0], 0, 0).at(bunC);
  const lock = (pts, w, o = {}) => S.tube(pts, [[w * .55 * u, w * .34 * u], [w * u, w * .5 * u], [w * 1.02 * u, w * .5 * u], [w * .66 * u, w * .36 * u], [.0018 * u, .0016 * u]], { seg: 34, up: [0, .3, 1], ...o });
  // 额发：贴着额头往外扫，发梢再翘起来一点；左三右三，不对称
  const zc = (x, y) => { const q = sdf.hit(h(x, y, .8), [0, 0, -1]); return q ? (q[2] - cz) / u : .1; };
  const bang = (pts, w) => lock(pts.map(([x, y, o]) => h(x, y, zc(x, Math.min(y, .4)) * (y > .4 ? 1 - (y - .4) * 2.2 : 1) + (o ?? .03))), w);
  const front = [
    bang([[.01, .49, .03], [.075, .435, .045], [.15, .345, .05], [.212, .25, .045], [.25, .18, .055]], .075), bang([[.03, .48, .025], [.17, .42, .035], [.275, .31, .04], [.335, .17, .035], [.362, .04, .05]], .078), bang([[.006, .475, .035], [.04, .41, .05], [.085, .335, .055], [.122, .27, .046], [.134, .222, .055]], .046),
    bang([[-.01, .49, .03], [-.065, .435, .045], [-.125, .35, .05], [-.18, .262, .044], [-.186, .192, .06]], .075), bang([[-.03, .48, .025], [-.17, .42, .035], [-.275, .305, .04], [-.338, .155, .035], [-.352, .02, .05]], .078), bang([[-.004, .475, .04], [-.022, .415, .062], [-.052, .36, .072], [-.088, .318, .07], [-.12, .305, .08]], .034),
  ];
  // 鬓发：耳前两绺，长的到腮，梢子往前翘。做成扁片，不是管子
  const flat = (pts, w) => S.tube(pts, [[w * .7 * u, w * .3 * u], [w * u, w * .36 * u], [w * .95 * u, w * .34 * u], [w * .6 * u, w * .24 * u], [.0018 * u, .0016 * u]], { seg: 34, up: [0, .1, 1] });
  const side = [1, -1].flatMap((m) => [flat([[.325, .24, .13], [.384, .06, .13], [.388, -.09, .125], [.362, -.2 - .02 * m, .15], [.322, -.25 - .02 * m, .195]].map((q) => h(m * q[0], q[1], q[2])), .058), flat([[.34, .22, .05], [.402, .05, .055], [.412, -.08, .05], [.398, -.175, .065]].map((q) => h(m * q[0], q[1], q[2])), .055)]);
  // 头顶一撮、后颈几绺
  const wild = [lock([[.0, .48, .07], [.015, .55, .085], [.05, .592, .07], [.095, .598, .025]].map(hq(h)), .034), lock([[-.0, .48, .03], [-.03, .545, .04], [-.07, .572, .02], [-.105, .565, -.025]].map(hq(h)), .028)];
  const nape = [-.2, -.1, 0, .1, .2].map((x, i) => lock([[x, -.12, -.36 + Math.abs(x) * .3], [x * 1.05, -.26, -.385 + Math.abs(x) * .3], [x * 1.12, -.36 - (i % 2) * .03, -.38 + Math.abs(x) * .25], [x * 1.3, -.43 - (i % 2) * .05, -.43 + Math.abs(x) * .25]].map(hq(h)), .078, { up: [0, 0, 1] }));
  // 揪揪顶上没绑进去的发梢：根宽、短、像一簇小火苗
  const spr = [1, -1].flatMap((m) => [[-.055, .02, 1], [.05, -.045, .75], [.01, .06, .6]].map(([a, b, L]) => { const P = place(m); return lock([P([a * .5, BR * .7, b * .5]), P([a, BR * 1.0, b]), P([a * 1.6, BR * (1 + .2 * L), b * 1.6]), P([a * 2.6, BR * (1 + .36 * L), b * 2.6])], .042, { up: [0, 0, 1] }); }));
  const fine = (x, y, z) => { const a = Math.atan2(x, z - cz + .05 * u); return u * .0022 * (nz(a * 34, y * 9, 2) + .5 * nz(a * 70, y * 16, 7)); };
  const locks = S.union(.009 * u, ...front, ...side, ...wild, ...nape).displace(fine, .004 * u);
  const hairS = cap.add(bun.mirrorX(), .022 * u).add(S.union(.006 * u, ...spr), .02 * u);
  // uv：y 从头顶往下量，材质在 y≈.25 处画一圈光泽带；x 只留一点锯齿，光泽带才跟着发绺参差
  const jag = (a) => .5 + .17 * Math.sin(a * 8.5) + .06 * Math.sin(a * 23), uvCap = (x, y, z) => { const [a] = az(x, y, z), Y = (y - cy) / u, d = v3.dist([Math.abs(x), y, z], bunC) / u; return [jag(a), clamp(((d < BR * 1.12 ? .62 : .5) - Y) * 3, 0, 1)]; };
  const uvLock = (x, y, z) => [jag(Math.atan2(x, z - cz + .05 * u) * 1.3), clamp((.5 - (y - cy) / u) * 3, 0, 1)];
  return { cap: hairS, locks, bunB: v3.add(bunC, bunN, -BR * .82 * u), bunN, BR, uvCap, uvLock };
}
const hq = (h) => (q) => h(...q);
