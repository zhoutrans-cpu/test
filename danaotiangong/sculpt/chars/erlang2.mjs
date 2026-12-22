// 二郎神的头、脸、冠（重做）。与太白、老君同一只手：大块面、边角干净、敢夸张；他是这群圆脸里唯一“削”出来的一个。
// 坐标以头高 u 为单位，原点在两眼连线上：半垂的丹凤眼、斜飞的剑眉、一条到底的窄鼻梁，都从这条线往外量。
import { humanoid } from '../../src/lib/skeleton.js';
import * as S from '../lib/sdf.mjs';
import { faceSkin, sheet, tubeMesh, merge } from '../lib/mesh.mjs';
const { v3, sstep, clamp, lerp } = S;
const DG = 180 / Math.PI;

/** 眼睛所在的高度沿用旧头（导演的机位、视线都按它摆），头整体放大一成：远景里脸才看得见 */
export const HEAD = (H, heads) => { const u0 = H / heads; return { u: u0 * 1.08, cy: H - u0 * .5 + .012 * u0, cz: .004 * H }; };

export function erlangHead({ J, H, heads, fast }) {
  const { u, cy, cz } = HEAD(H, heads), h = (x, y, z) => [x * u, cy + y * u, cz + z * u], hp = (a) => h(a[0], a[1], a[2]), r3 = (...a) => a.flat().map((x) => x * u);
  // —— 尺寸
  const EY = [.146, 0, .213], ER = .1, LT = .0125, er = ER * u, t = LT * u, E = hp(EY);
  const A = { wi: .86, wo: .97, ci: -.14, co: .2, up: .5, lo: -.22, pk: .14 };                 // 眼口：内眦低、外眦高，最高点偏外 —— 丹凤眼
  const M = { y: -.293, w: .1, z: .358, up: .0112, lo: .0155, curve: .007, gap: .003 };
  const BR = [[.044, .083, .35], [.105, .105, .345], [.18, .131, .3], [.25, .143, .21], [.292, .132, .15]];        // 眉的走向：一剑斜飞
  for (const [s, m] of [['L', 1], ['R', -1]]) { J['eye' + s] = [m * E[0], E[1], E[2]]; J['lidU' + s] = [...J['eye' + s]]; J['lidD' + s] = [...J['eye' + s]]; J['brow' + s] = h(m * .12, .12, .34); J['mouth' + s] = h(m * M.w, M.y + M.curve, M.z - .035); }
  J.jaw = h(0, -.13, -.03);

  // —— 骨相：窄长的脸，颧骨是一道棱，颧下收进去，下颌线一笔到下巴
  let s = S.union(.07 * u, S.ellipsoid(r3(.322, .375, .4), h(0, .125, -.06)), S.ellipsoid(r3(.25, .34, .28), h(0, -.08, .055)), S.ellipsoid(r3(.105, .16, .085), h(.085, -.15, .245)).mirrorX(.04 * u));
  s = s.add(S.tube([h(.243, -.07, -.04), h(.208, -.285, .01), h(.112, -.425, .178), h(0, -.462, .256)], [.045 * u, .034 * u, .031 * u, .034 * u]).mirrorX(.03 * u), .06 * u);
  s = s.add(S.ellipsoid(r3(.066, .042, .045), h(0, -.45, .294)), .04 * u).add(S.ellipsoid(r3(.14, .12, .12), h(0, -.34, .16)), .09 * u);
  s = s.add(S.tube([h(.262, -.015, .03), h(.232, -.052, .185), h(.165, -.092, .28)], [.02 * u, .03 * u, .02 * u]).mirrorX(), .075 * u); // 颧
  s = s.push2(h(.215, -.215, .2), r3(.105, .12, .15), -.012 * u).push2(h(.305, .12, .15), r3(.085, .14, .14), -.013 * u);
  // —— 眉弓、眼窝、眼皮鼓包
  s = s.add(S.tube([h(.04, .062, .318), h(.115, .1, .305), h(.2, .135, .25), h(.262, .125, .16)], [.026 * u, .03 * u, .028 * u, .018 * u]).mirrorX(.02 * u), .06 * u);
  s = s.push2(h(EY[0] + .01, EY[1] - .01, EY[2] + .115), r3(.13, .085, .12), -.032 * u).push2(h(.06, .02, .33), r3(.032, .05, .06), -.014 * u);
  s = s.add(S.sphere(er + t, E).mirrorX(), .022 * u);
  // —— 鼻：窄、直、长；鼻梁做成有棱的，侧光下才切得出一条线
  const nose = S.union(.014 * u, S.tube([h(0, .09, .312), h(0, .005, .334), h(0, -.085, .378), h(0, -.148, .41)], [[.019 * u, .026 * u], [.0165 * u, .028 * u], [.0185 * u, .034 * u], [.021 * u, .03 * u]], { up: [0, 0, 1] }), S.ellipsoid(r3(.0225, .019, .02), h(0, -.153, .417)));
  s = s.add(S.tube([h(.012, .02, .3), h(.022, -.08, .335), h(.03, -.15, .36)], [.016 * u, .024 * u, .024 * u]).mirrorX(.01 * u), .03 * u).add(nose, .026 * u).add(S.ellipsoid(r3(.0175, .0205, .034), h(.029, -.163, .378), [0, 16, 0]).mirrorX(.004 * u), .02 * u); // 鼻侧先垫一道斜面，鼻梁才像从脸上长出来，不是贴上去的管子
  s = s.sub(S.ellipsoid(r3(.0085, .0075, .0165), h(.019, -.181, .392), [-28, 14, 30]).mirrorX(), .006 * u);
  s = s.stroke2([h(.05, -.15, .36), h(.055, -.18, .352)], .011 * u, -.004 * u, { taper: .4 });
  // —— 唇：薄，唇峰分明
  const seam = (x) => { const k = Math.min(1.3, Math.abs(x) / M.w); return M.y + M.curve * k * k - .0045 * Math.exp(-((x / (M.w * .16)) ** 2)) + .004 * Math.exp(-(((Math.abs(x) - M.w * .42) / (M.w * .3)) ** 2)); };
  const W = M.w, zl = (x, d = 0) => M.z + d - (x / W) ** 2 * W * .4;
  s = s.add(S.ellipsoid(r3(W * 1.2, .085, .05), h(0, M.y + .004, M.z - .056)), .075 * u);
  const lip = (pts, r) => S.tube(pts.map(hp), r.map((x) => x * u)).mirrorX(.005 * u);
  s = s.add(lip([[0, seam(0) + M.up * .8, zl(0, .001)], [W * .28, seam(W * .28) + M.up * 1.25, zl(W * .28, .003)], [W * .68, seam(W * .68) + M.up * .6, zl(W * .68, -.003)], [W, seam(W) + .002, zl(W, -.012)]], [M.up * .9, M.up, M.up * .7, M.up * .25]), .009 * u);
  s = s.add(lip([[0, seam(0) - M.lo * .9, zl(0, -.005)], [W * .35, seam(W * .35) - M.lo * .92, zl(W * .35, -.004)], [W * .7, seam(W * .7) - M.lo * .6, zl(W * .7, -.008)], [W * .98, seam(W) - .002, zl(W, -.013)]], [M.lo, M.lo, M.lo * .7, M.lo * .22]), .01 * u);
  s = s.push(h(0, M.y - M.lo * 3.1, M.z - .012), r3(.06, .02, .04), -.01 * u).stroke([h(0, -.2, .4), h(0, M.y + M.up * 2.2, .4)], .012 * u, -.0032 * u, { taper: .5 }).push2(h(W * 1.16, M.y + M.curve, M.z - .05), r3(.026, .03, .05), -.0045 * u);
  const g = (fast ? 1.7 : 1) * M.gap, gp = (x) => g * Math.sqrt(Math.max(.004, 1 - Math.abs(x / W) ** 2.6)), xs = Array.from({ length: 21 }, (_, i) => -W * .97 + (2 * W * .97 * i) / 20), cres = [...xs.map((x) => [x * u, (seam(x) + gp(x)) * u]), ...xs.reverse().map((x) => [x * u, (seam(x) - gp(x)) * u])];
  const cav = [W * .86, .05, .075], cavC = [0, M.y - .002, M.z - .092];
  s = s.sub(S.extrude(cres, .16 * u).at(0, cy, cz + (M.z - .01) * u), .003 * u).sub(S.ellipsoid(r3(cav), hp(cavC)), 0);
  // —— 眼口。X 以 er 为单位，正 = 外眼角
  const arc = (edge, pk, pw, e2) => (X) => { const k = clamp((X + A.wi) / (A.wi + A.wo)), b = lerp(A.ci, A.co, k), q = 2 * k - 1 - pk; return b + (edge - (A.ci + A.co) / 2) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(q) / (1 - Math.sign(q) * pk), pw)), e2); };
  const up = arc(A.up, A.pk, 2.2, .85), lo = arc(A.lo, .05, 2.3, .85), Xi = (i, n) => -A.wi + ((A.wi + A.wo) * i) / n, loop = [];
  for (let i = 0; i <= 20; i++) loop.push([Xi(i, 20) * er, up(Xi(i, 20)) * er]); for (let i = 19; i > 0; i--) loop.push([Xi(i, 20) * er, lo(Xi(i, 20)) * er]);
  const onLid = (X, Y, R = er + t) => { const x = X * er, y = Y * er; return [E[0] + x, E[1] + y, E[2] + Math.sqrt(Math.max(1e-6, R * R - x * x - y * y))]; };
  const s1 = s, skinAt = (X, Y) => { const q = s1.hit([E[0] + X * er, E[1] + Y * er, E[2] + .5 * u], [0, 0, -1]); return q || onLid(X, Y); };
  s = s.stroke2(Array.from({ length: 11 }, (_, i) => { const X = lerp(-.72, .84, i / 10); return skinAt(X, up(X) + .2 + .05 * X); }), .0085 * u, -.0055 * u, { sharp: true, taper: .35, snap: false }); // 眼皮褶：一道，往外挑
  s = s.stroke2(Array.from({ length: 7 }, (_, i) => { const X = lerp(-.5, .55, i / 6); return skinAt(X, lo(X) - .3); }), .014 * u, -.002 * u, { taper: .5, snap: false });
  s = s.sub(S.extrude(loop, er * 1.6).at(E[0], E[1], E[2] + er * 1.05).mirrorX(), .002 * u).sub(S.sphere(er + .0008 * u, E).inter(S.plane([0, 0, -1], -(E[2] + er * .22))).mirrorX(), 0);
  // —— 天眼的位置：额心微微一道竖棱，眼本身是贴在上面的一片（见 eye3）
  const E3 = [0, .197], e3w = .034, e3h = .062; s = s.push(h(0, E3[1], .335), r3(.05, .12, .07), .008 * u);
  // —— 耳
  { const k = 1, pts = [[-.02, -.1], [.03, -.1], [.062, -.04], [.09, .04], [.075, .105], [.02, .125], [-.035, .085], [-.045, 0]].map(([a, b]) => [a * u * k, b * u * k]);
    let ear = S.extrude(pts, .034 * u, { smooth: true, round: .012 * u, curve: -.3 * u }); ear = ear.sub(S.extrude(pts.map(([a, b]) => [a * .72 + .004 * u, b * .74 + .012 * u]), .03 * u, { smooth: true, round: .007 * u }).at(0, 0, .024 * u), .01 * u).add(S.tube([[.012 * u, .06 * u, .006 * u], [.034 * u, 0, .008 * u], [.012 * u, -.055 * u, .008 * u]], [.007 * u, .011 * u, .008 * u]), .008 * u);
    s = s.add(ear.rot(0, 90 - 20, 0).rot(-10, 0, -4).at(h(.305, -.05, -.045)).mirrorX(), .014 * u); }
  const face0 = s;

  // —— 蒙皮
  const face = faceSkin(J, { mouth: { y: cy + M.y * u, z: cz + M.z * u, w: W * u }, gap: (x) => cy + seam(x / u) * u, back: cz, soft: .085 * u, low: cy - .56 * u, browR: [.13 * u, .06 * u, .12 * u], cornerR: .085 * u });
  const gapMid = Math.max(...Array.from({ length: 21 }, (_, i) => up(Xi(i, 20)) - lo(Xi(i, 20))));
  const lidW = (x, y, z) => { const X = (Math.abs(x) - E[0]) / er, Y = (y - E[1]) / er, Z = (z - E[2]) / er, R = Math.hypot(X, Y, Z); if (Z < .02 || R > 1.75 || Math.abs(X) > 1.35) return null; const xx = clamp(X, -A.wi, A.wo), yu = up(xx), yl = lo(xx), k = clamp((yu - yl) / gapMid) * sstep(1.75, 1.3, R), th = Math.atan2(Y, Z) * DG, tu = Math.asin(clamp(yu, -.9, .9)) * DG, tl = Math.asin(clamp(yl, -.9, .9)) * DG; return th > (tu + tl) / 2 ? ['lidU', k * (1 - sstep(tu + 3, tu + 34, th))] : ['lidD', k * (1 - sstep(tl - 3, tl - 26, th))]; };
  const skin = (x, y, z) => { const o = face(x, y, z), l = lidW(x, y, z); if (l && l[1] > .004) { const sd = x > 0 ? 'L' : 'R'; for (const b in o) o[b] *= 1 - l[1]; o[l[0] + sd] = l[1]; } let q = 0; for (const b in o) q += o[b]; o.head = Math.max(0, 1 - q); return o; };
  const skinNeck = (x, y, z) => { const Y = (y - cy) / u, Z = (z - cz) / u; if (Y < -.64) return null; const o = skin(x, y, z), k = sstep(-.42, -.6, Y) * (1 - sstep(.1, .24, Z) * sstep(-.58, -.5, Y)); if (k > 0) { for (const b in o) o[b] *= 1 - k; o.neck = (o.neck || 0) + k; } return o; };

  // —— 遮罩：m1 墨（眼线、发根），m2 淡墨（唇、眼尾、耳），≥.9 口腔
  const hairline = (X, Y, Z) => .9 * sstep(-.02, .03, Y - (.335 - .1 * sstep(.1, .27, X) - .24 * sstep(.255, .3, X)) + .012 * Math.sin(X * 70)) * sstep(-.3, -.1, Y);
  const mouthIn = (X, Y, Z) => Math.hypot((X - cavC[0]) / cav[0], (Y - cavC[1]) / cav[1], (Z - cavC[2]) / cav[2]) < 1.06 || (Math.abs(X) < W && Math.abs(Y - seam(X)) < g * 1.2 && Z < zl(X, -.006));
  const m1 = (x, y, z) => { const X = Math.abs(x) / u, Y = (y - cy) / u, Z = (z - cz) / u, hl = hairline(X, Y, Z); return hl; };
  const G2 = (ax, Y, a, b, ra, rb, rot) => { const c = Math.cos(rot), q = Math.sin(rot), p = ax - a, r = Y - b, X = (p * c + r * q) / ra, V = (-p * q + r * c) / rb; return Math.exp(-(X * X + V * V)); };
  const m2 = (x, y, z) => { const X = x / u, Y = (y - cy) / u, Z = (z - cz) / u, ax = Math.abs(X); if (Z < .1) return ax > .28 ? .2 : 0; if (mouthIn(X, Y, Z)) return 1; const sy = seam(X), top = sy + M.up * (2 + .4 * Math.exp(-(((ax - W * .28) / (W * .16)) ** 2))) * (1 - .75 * (ax / W) ** 2), bot = sy - M.lo * 2 * (1 - .6 * (ax / W) ** 2); let f = 0; if (ax < W * 1.02) f = .74 * sstep(top + .004, top - .003, Y) * sstep(bot - .006, bot + .003, Y) * sstep(W * 1.02, W * .9, ax);
    return Math.min(.82, Math.max(f, .5 * G2(ax, Y, .238, .034, .05, .02, .5) + .1 * G2(ax, Y, .16, .035, .09, .03, .2))); };

  // —— 眼球、眼线、眉、齿舌
  const eyeS = S.union(.004, S.sphere(er), S.ellipsoid([er * .5, er * .5, er * .42], [0, 0, er * .605])).inter(S.plane([0, 0, -1], er * .12));
  const eyeUv = (c) => (x, y, z) => { const a = (x - c[0]) / er, b = (y - c[1]) / er, f = z > c[2] ? 1 : 2 / Math.hypot(a, b, 1e-3); return [a * f, b * f]; };
  const onFace = (x, y, o = 0) => { const q = face0.hit(h(x, y, .7), [0, 0, -1]); return q ? [q[0], q[1], q[2] + o * u] : h(x, y, .2); };
  // 眼线：一笔，从内眦的细到外眦的粗，再挑出去收尖。权重与眼皮同一列，闭眼时才不会翘出来
  const lashOne = (m) => { const N = 14, pts = [], R = er + t; for (let i = 0; i <= N; i++) { const X = lerp(-A.wi * .8, A.wo * .97, i / N), p = onLid(X, up(X) + .035, R), q = face0.hit([p[0], p[1], p[2] + .3 * u], [0, 0, -1]); pts.push([m * p[0], p[1], Math.max(p[2], q ? q[2] : -1) + .0012 * u]); } const e0 = [EY[0] + A.wo * ER, EY[1] + up(A.wo) * ER + .004]; for (const [dx, dy] of [[.009, .007], [.021, .016]]) { const q = onFace(e0[0] + dx, e0[1] + dy, .0015); pts.push([m * q[0], q[1], q[2]]); }
    return tubeMesh(pts, [.0014, .003, .0044, .0056, .0066, .0074, .0074, .006, .0006].map((x) => [x * u, .0036 * u]), { seg: 30, rad: 6, up: [0, .35, 1] }); };
  const lashSkin = (x, y, z) => { const X = clamp((Math.abs(x) - E[0]) / er, -A.wi, A.wo), k = clamp((up(X) - lo(X)) / gapMid); return { ['lidU' + (x > 0 ? 'L' : 'R')]: k, head: 1 - k }; };
  // 眉：三缕扁毛叠成一把剑，根部方、梢部尖
  const blade = (dy, k0, k1, w) => { const c = S.spline(BR, 40), P = []; for (let i = 0; i <= 8; i++) { const q = c[Math.round(lerp(k0, k1, i / 8) * 39)]; P.push(onFace(q[0], q[1] + dy * (1 - i / 8), .001)); } return S.tube(P, [[w * .3 * u, .003 * u], [w * .85 * u, .0058 * u], [w * u, .0065 * u], [w * .95 * u, .0062 * u], [w * .8 * u, .0056 * u], [w * .55 * u, .0045 * u], [w * .1 * u, .0016 * u]], { up: [0, .2, 1], seg: 40 }); };
  const brows = S.union(.0022 * u, blade(0, 0, 1, .0135), blade(.0085, .1, .82, .0085), blade(-.0065, .03, .66, .008)).mirrorX().displace((x, y, z) => { const a = Math.abs(x) / u, b = (y - cy) / u - .36 * a; return .0009 * (S.noise(a * 13, b * 190, 3) + .5 * S.noise(a * 26, b * 330, 9)); }, .002);
  const browSkin = (x, y, z) => { const o = face(x, y, z); let q = 0; for (const b in o) q += o[b]; o.head = Math.max(0, 1 - q); return o; };
  const arch = (y, r, d) => S.tube([h(-W * .6, y, M.z - .085 + d), h(-W * .4, y, M.z - .05 + d), h(0, y, M.z - .034 + d), h(W * .4, y, M.z - .05 + d), h(W * .6, y, M.z - .085 + d)], [[r * u, r * 1.9 * u]], { up: [0, 1, 0] });
  // 天眼那一片：贴着额头的曲面，uv 以眼心为原点、±1 到边；闭着时着色器只画一道银线
  const eye3 = sheet((a, b) => { const X = (a - .5) * 2, Y = (b - .5) * 2, q = onFace(X * e3w * 1.5, E3[1] + Y * e3h * 1.25, .0022 + .004 * (1 - X * X) * (1 - Y * Y)); return q; }, { nu: 8, nv: 16 });
  const v = fast ? 1 : .8, parts = {
    eyeL: { sdf: eyeS.at(J.eyeL), voxel: er / 17 * v, tris: 520, skin: 'eyeL', uv: eyeUv(J.eyeL) }, eyeR: { sdf: eyeS.at(J.eyeR), voxel: er / 17 * v, tris: 520, skin: 'eyeR', uv: eyeUv(J.eyeR) },
    lash: { mesh: merge(lashOne(1), lashOne(-1)), skin: lashSkin, ao: false, occlude: false },
    teethU: { sdf: arch(M.y + .016, .009, 0), voxel: .005 * u, tris: 160, skin: 'head' }, teethD: { sdf: arch(M.y - .022, .0075, -.008), voxel: .005 * u, tris: 120, skin: 'jaw' }, tongue: { sdf: S.ellipsoid(r3(W * .5, .016, .06), h(0, M.y - .03, M.z - .085)), voxel: .006 * u, tris: 90, skin: 'jaw' },
    brows: { sdf: brows, voxel: .00085, tris: 1700, crease: 180, skin: browSkin, occlude: false },
    eye3: { mesh: eye3, skin: 'head', ao: false, uv: (x, y) => [x / (e3w * 1.5 * u), (y - cy - E3[1] * u) / (e3h * 1.25 * u)] },
  };
  const faceBox = (x, y, z) => { const X = Math.abs(x) / u, Y = (y - cy) / u, Z = (z - cz) / u; return Z > .1 && X < .27 && Y > -.42 && Y < .16 ? 1 : 0; }, eyeBox = (x, y, z) => { const X = Math.abs(x) / u, Y = (y - cy) / u, Z = (z - cz) / u; return Z > .1 && (Math.hypot(X - EY[0], (Y - EY[1]) * 1.2) < .13 || (X < W * 1.1 && Math.abs(Y - M.y) < .05)) ? 1 : 0; };
  return { sdf: s, h, r3, u, cy, cz, er, m1, m2, skinNeck, faceBox, eyeBox, parts, eye3: { c: onFace(0, E3[1]), w: e3w * u, h: e3h * u } };
}

/** 发：贴着颅骨往上梳进冠里，一绺一绺；两鬓各垂两缕，走在耳前，不挡侧脸的眉眼 */
export function erlangHair({ h, r3, u, cy, cz, sdf }) {
  const onSide = (y, z, o) => { const q = sdf.hit(h(.6, y, z), [-1, 0, 0]); return [q[0] + o * u, q[1], q[2]]; };
  // 每一绺都从发际收向头顶的发髻：以“头心→发髻”为轴，用绕轴的方位角分绺
  const nz = S.noise, ax = v3.norm([0, .5, -.12]), fw = v3.norm(v3.cross([1, 0, 0], ax)), comb = (x, y, z) => { const q = [x / u, (y - cy) / u - .05, (z - cz) / u + .05], a = Math.atan2(q[0], v3.dot(q, fw)) + .05 * nz(x * 9, y * 9, z * 9), k = Math.abs(Math.sin(a * 11)), top = sstep(.5, .3, Math.hypot(q[0], v3.dot(q, fw)) > .12 ? 0 : 1); return u * top * (.0095 * (Math.sqrt(k) - .4) + .0012 * Math.sin(a * 73)); };
  let cap = S.ellipsoid(r3(.356, .405, .425), h(0, .125, -.068)).add(S.ellipsoid(r3(.292, .25, .245), h(0, -.07, -.18)), .08 * u);
  const front = S.custom((x, y, z) => { const X = Math.abs(x) / u, Y = (y - cy) / u, Z = (z - cz) / u, line = Z > .02 ? .318 - .1 * sstep(.1, .27, X) - .28 * sstep(.262, .32, X) : lerp(-.32, -.03, sstep(-.12, .02, Z)) - .14 * sstep(-.1, -.25, Z); return (line - Y) * .5 * u; }, [[-1, cy - u, -1], [1, cy + u, 1]]);
  cap = cap.displace(comb, .009 * u).inter(front, .01 * u).sub(S.ellipsoid(r3(.305, .35, .375), h(0, .12, -.06)), 0);
  const burn = S.tube([onSide(.1, .085, .002), onSide(-.02, .078, .001), onSide(-.16, .085, -.003)], [[.011 * u, .044 * u], [.008 * u, .028 * u], [.002 * u, .004 * u]], { up: [1, 0, 0] }).mirrorX();
  const knot = S.ellipsoid(r3(.115, .13, .115), h(0, .55, -.12)).displace((x, y, z) => .006 * u * Math.sin(Math.atan2(x, z + .12 * u) * 14 + y * 160), .008 * u);
  const lock = (m, pts, w) => S.tube(pts.map((q) => h(m * q[0], q[1], q[2])), [[w * .5 * u, w * .34 * u], [w * u, w * .46 * u], [w * .92 * u, w * .44 * u], [w * .55 * u, w * .3 * u], [.0016 * u, .0014 * u]], { seg: 40, up: [0, 0, 1] });
  const side = (m, L) => [lock(m, [[.262, .27, .15], [.322, .12, .165], [.325, -.1, .135], [.287, -.33 * L, .15], [.31, -.62 * L, .165]], .019), lock(m, [[.27, .26, .11], [.336, .08, .115], [.342, -.16, .09], [.312, -.38 * L, .1], [.325, -.5 * L, .11]], .015), lock(m, [[.25, .28, .19], [.312, .17, .21], [.332, .03, .19], [.345, -.1, .16]], .009)];
  return { cap: cap.add(burn, .01 * u).add(knot, .04 * u), locks: S.union(.0012 * u, ...side(1, 1), ...side(-1, .86)) };
}

/** 三山冠：抹额箍 + 三座山（中高旁低，山形是火焰般的尖拱）+ 两鬓掠向后上方的长翎。
 *  每座山 = 展开平面上的一片轮廓；厚度按“离边多远”给：外沿一道圆棱、里面沉下去填靛、再浮起一层纹。这样每一层都有真的高低 */
export function erlangCrown({ h, r3, u, cy, cz }) {
  const RX = .378, RZ = .428, Z0 = -.055, CY = .325, tilt = -.055; // 箍的椭圆与前低后高
  const ringY = (a) => CY + tilt * -1 * (1 - Math.cos(a)) * .5 - .03 * Math.exp(-((a / .16) ** 2)); // 额心往下探一个小尖
  const poly = (pts) => { const c = S.spline(pts.map((p) => [...p, 0]), pts.length * 6), P = [...c, ...c.slice(1, -1).reverse().map(([x, y]) => [-x, y, 0])]; return (X, Y) => { let d = 1e9, sg = 1; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const ex = P[j][0] - P[i][0], ey = P[j][1] - P[i][1], wx = X - P[i][0], wy = Y - P[i][1], q = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1e-9)), bx = wx - ex * q, by = wy - ey * q; d = Math.min(d, bx * bx + by * by); const a = Y >= P[i][1], b = Y < P[j][1], c0 = ex * wy > ey * wx; if ((a && b && c0) || (!a && !b && !c0)) sg = -sg; } return sg * Math.sqrt(d); }; };
  // 山：底宽、肩内弯、尖长，像一簇立着的火，也像远山
  const ogee = (w, H0) => poly([[0, H0], [w * .07, H0 * .88], [w * .2, H0 * .71], [w * .46, H0 * .51], [w * .84, H0 * .32], [w * 1.02, H0 * .15], [w * .97, .0], [0, -.012]]);
  const uw = (x, y, z, a0, lean) => { const zz = z / u - cz / u - Z0, a = Math.atan2(x / u / RX, zz / RZ), X = (a - a0) * .4, Y = (y - cy) / u - ringY(a), r = (Math.hypot(x / u / RX, zz / RZ) - 1) * .4; return [X, Y, r - lean(Y), a]; };
  const mountain = (a0, w, H0, off, sl) => { const D = ogee(w, H0), lean = (Y) => off + .015 * Math.sin(clamp(Y / H0) * 3.1) - .06 * (Y / H0) ** 2 * H0 * 2;
    // 离边的距离决定高低：外沿一道圆棱，里面沉下去填靛，再浮起一圈圈等高线（层峦），正中一条脊
    const bead = (v, c, w0, up0) => { const q = (v - c) / w0; return Math.abs(q) < 1 ? up0 * Math.sqrt(1 - q * q) : 0; };
    const rel = (X, Y) => { const d = -D(X, Y), rim = .02; if (d < rim) return .008 + bead(d, rim / 2, rim / 2, .0095); let k = Math.max(bead(d, .036, .0052, .006), bead(d, .062, .0045, .005)); const ax = Math.abs(X), sp = .0135 * sstep(H0 * .98, H0 * .3, Y) * sstep(.02, .06, Y); if (ax < sp) k = Math.max(k, .013 * Math.sqrt(1 - (ax / sp) ** 2)); return .0066 + k; };
    const f = (x, y, z) => { const [X0, Y, r] = uw(x, y, z, a0, lean), X = X0 - sl * Y; if (X < -w * 1.6 || X > w * 1.6 || Y < -.08 || Y > H0 + .08) return .03 * u; const d = D(X, Y), T = d < .002 ? rel(X, Y) : .0085; return Math.max(d, r > 0 ? r - T : -r - .006) * u * .72; };
    const inlay = (x, y, z) => { const [X0, Y, r] = uw(x, y, z, a0, lean), X = X0 - sl * Y, d = D(X, Y); return d < -.0205 && r > .004 && r < .0092 ? 1 : 0; };
    const c = h(Math.sin(a0) * RX, CY + H0 / 2, Z0 + Math.cos(a0) * RZ), R = (Math.max(w * 1.2 + Math.abs(sl) * H0, H0 * .6) + .08) * u; return { sdf: S.custom(f, [v3.sub(c, [R, R, R]), v3.add(c, [R, R, R])]), inlay }; };
  const mid = mountain(0, .165, .52, .026, 0), sL = mountain(.74, .15, .35, .01, .3), sR = mountain(-.74, .15, .35, .01, -.3);
  const mount = S.union(.0004, mid.sdf, sL.sdf, sR.sdf), mountIn = (x, y, z) => (mid.inlay(x, y, z) || (Math.abs(x) > .06 * u && (sL.inlay(x, y, z) || sR.inlay(x, y, z))) ? 1 : 0);
  const ring = (dy, k) => Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * Math.PI * 2; return h(Math.sin(a) * RX * k, ringY(a) + dy, Z0 + Math.cos(a) * RZ * k); });
  const strap = S.tube(ring(0, 1.008), [[.013 * u, .03 * u]], { closed: true, seg: 96, up: [0, 1, 0] }), beads = S.union(0, S.tube(ring(.032, 1.024), [.0095 * u], { closed: true, seg: 96 }), S.tube(ring(-.031, 1.02), [.0085 * u], { closed: true, seg: 96 }));
  // 钉：箍上一圈小珠
  const studs = S.union(0, ...Array.from({ length: 22 }, (_, i) => { const a = ((i + .5) / 22) * Math.PI * 2; return S.sphere(.0095 * u, h(Math.sin(a) * RX * 1.045, ringY(a), Z0 + Math.cos(a) * RZ * 1.04)); }));
  // 翎：四片长刃，由前向后一片压一片，贴着头掠出去；正面看只是两道往上的刃
  const quill = (L, w) => S.extrude([[-w * .35, 0], [-w * .9, L * .22], [-w, L * .5], [-w * .7, L * .8], [w * .5, L], [w * .5, L * .78], [w * .85, L * .5], [w * .8, L * .2], [w * .35, 0]].map(([a, b]) => [a * u, b * u]), .015 * u, { smooth: true, round: .004 * u, curveY: -1.1 * u }).add(S.capsule([0, .01 * u, .008 * u], [w * .1 * u, L * .9 * u, .006 * u], .0055 * u, .0018 * u), .003 * u);
  const wing = S.union(.001 * u, ...[[.78, .04, 40, 0], [.68, .039, 49, .011], [.54, .036, 59, .021], [.38, .031, 70, .03]].map(([L, w, a, o], i) => quill(L, w).rot(0, 90, 0).rot(-a, 0, 0).at(o * u, i * -.012 * u, i * .01 * u)));
  const wingL = wing.rot(0, -4, -5).at(h(.392, CY + .02, .05)), boss = S.ellipsoid(r3(.022, .046, .05), h(.402, CY + .012, .05)).add(S.torus(.043 * u, .0085 * u, [0, 0, 0], [0, 0, 90]).at(h(.4, CY + .012, .05)), .004 * u);
  // 额心：竖杏核的托
  const drop = S.extrude([[0, .07], [.02, .035], [.028, 0], [.018, -.035], [0, -.062], [-.018, -.035], [-.028, 0], [-.02, .035]].map(([a, b]) => [a * u, b * u]), .02 * u, { smooth: true, round: .005 * u }).at(h(0, CY - .02, Z0 + RZ * 1.045));
  const pin = S.tube([h(-.27, .53, -.12), h(.27, .53, -.12)], [.011 * u, .011 * u]).add(S.ellipsoid(r3(.034, .02, .02), h(.28, .53, -.12)).mirrorX(), .006 * u), cup = S.lathe([[.128, -.1], [.15, -.07], [.142, -.02], [.118, .03], [.128, .05]].map(([a, b]) => [a * u, b * u]), { smooth: true }).shell(.009 * u).at(h(0, .49, -.12));
  const crown = S.union(.0025 * u, strap, beads, studs, drop, S.union(.002 * u, wingL, boss).mirrorX(), pin, cup);
  const crownIn = (x, y, z) => (Math.abs(strap.d([x, y, z])) < .0012 && beads.d([x, y, z]) > .001 && studs.d([x, y, z]) > .0008 && drop.d([x, y, z]) > .001 && boss.d([Math.abs(x), y, z]) > .001 ? 1 : 0);
  const gem = S.union(0, S.ellipsoid(r3(.0135, .038, .014), h(0, CY - .022, Z0 + RZ * 1.045 + .012)), S.ellipsoid(r3(.012, .03, .03), h(.42, CY + .012, .05)).mirrorX());
  return { crown, crownIn, mount, mountIn, gem };
}

export default ({ fast } = {}) => {
  const H = 2.05, heads = 7.2, J = humanoid({ H, heads, leg: .505, shoulder: .122, hip: .05, arm: .372 }), F = erlangHead({ J, H, heads, fast }), { u, cy, h } = F;
  const neck = S.tube([[0, J.neck[1] - .07, -.024], [0, J.neck[1] + .02, -.016], [0, cy - .3 * u, -.004]], [.07, .053, .05]);
  const head = F.sdf.add(neck, .028).add(S.tube([h(.16, -.3, -.06), [.035, J.neck[1] - .03, .03]], [.013, .011]).mirrorX(), .025), neckCut = J.neck[1] - .045;
  const Hr = erlangHair(F), C = erlangCrown(F);
  let parts = {
    head: { sdf: head.inter(S.plane([0, -1, 0], -neckCut), .002), voxel: fast ? .0014 : .0011, tris: 8200, dense: [{ at: F.faceBox, tris: 2600 }, { at: F.eyeBox, tris: 3600 }], m1: F.m1, m2: F.m2, skin: { bones: ['head', 'neck', 'chest'], over: F.skinNeck } }, ...F.parts,
    hair: { sdf: Hr.cap, voxel: .002, tris: 3600, skin: 'head' }, locks: { sdf: Hr.locks, voxel: .0011, tris: 1700, crease: 180, skin: 'head', ao: { dist: .012 }, occlude: false },
    crown: { sdf: C.crown, voxel: .0013, tris: 5200, skin: 'head', m2: C.crownIn }, mount: { sdf: C.mount, voxel: .00105, tris: 7000, nw: .05, skin: 'head', m2: C.mountIn, ao: { dist: .05 } }, gem: { sdf: C.gem, voxel: .001, tris: 300, skin: 'head' },
  };
  const only = process.env.EL2; if (only) parts = Object.fromEntries(Object.entries(parts).filter(([k]) => only.split(',').includes(k)));
  return { H, joints: J, meta: { eyeR: F.er, heads, u: F.u, cy: F.cy, eye3: F.eye3, dao: 2.5 }, parts };
};
