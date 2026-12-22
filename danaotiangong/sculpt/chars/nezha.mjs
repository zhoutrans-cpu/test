// 哪吒。1.3 米，5 头身。一朵莲花里长出来的凶小孩：上半身是合着的花苞（胸甲花瓣尖朝上），腰下是开着的莲（裙甲花瓣翻卷），两团发髻是剪影上的“耳朵”。
// 遮罩：皮肤同 _renlian；金件 m2 = 朱漆嵌色；花瓣自带 uv（v 根→尖），颜色渐变靠它。
import { humanoid } from '../../src/lib/skeleton.js';
import * as S from '../lib/sdf.mjs';
import { B, sheet, tubeMesh, meshOf, merge } from '../lib/mesh.mjs';
import { renlian, renshou } from './_renlian.mjs';
const { v3, sstep, clamp, lerp } = S, D2 = Math.PI / 180;

export default ({ fast } = {}) => {
  const H = 1.3, heads = 5, u = H / heads, J = humanoid({ H, heads, leg: .425, shoulder: .106, hip: .056, arm: .36 }), cy = H - u * .5, cz = .004 * H;
  const F = renlian({ J, u, cy, cz, fast, P: {
    skull: [[.385, .385, .42], [0, .11, -.045]], mid: [[.325, .3, .3], [0, -.12, .055]], max: [[.15, .135, .12], [.145, -.19, .19]], cheek: .016, hollow: .004, temple: 0,
    jaw: [[.272, -.12, -.03, .06], [.196, -.29, .045, .064], [.1, -.375, .172, .055], [0, -.402, .238, .05]], chin: [[.05, .038, .05], [0, -.405, .262]],
    eye: [.162, -.032, .2], er: .1, lid: .0145, socket: -.022, ap: { wi: .84, wo: .9, ci: -.13, co: .18, up: .58, lo: -.42, pk: -.02 }, foldH: .16, fold: .0045, bag: .003,
    brow: [[.05, .085, .318], [.14, .118, .31], [.23, .11, .262], [.3, .07, .175]], browR: [.024, .028, .026, .02], browIn: [[.06, .098, .35], [.12, .134, .345], [.19, .168, .315], [.262, .17, .25]], browW: [.013, .017, .0155, .005], browN: 13, browL: .06,
    nose: [[0, .03, .325, .016], [0, -.045, .342, .017], [0, -.105, .368, .0205], [0, -.15, .394, .027]], ala: [[.021, .0165, .024], [.0275, -.16, .37]], nostril: [[.0085, .006, .02], [.018, -.175, .385]],
    mouth: { y: -.268, w: .088, z: .35, curve: -.004, up: .0125, lo: .0155, gap: .0038 }, ear: [.372, -.06, -.04, .95], blush: .42, blushN: .38, lip: .7, lash: .8,
    hairline: (X, Y, Z) => .9 * sstep(.27 - .16 * sstep(.24, .34, X), .33 - .16 * sstep(.24, .34, X), Y) } }), h = F.h, r3 = (a) => a.map((x) => x * u);
  const nk = J.neck[1], neck = S.tube([[0, nk - .05, -.014], [0, nk + .02, -.01], [0, cy - .28 * u, 0]], [.05, .036, .036]);

  // —— 头发：贴头一层，前额碎发成簇，两团髻
  const nz = S.noise, comb = (x, y, z) => { const a = Math.atan2(x, (y - cy) * .8 + .1 * u); return .006 * u * (.6 * Math.sin(a * 34 + 3 * nz(x * 25, y * 25, z * 25)) + .4 * Math.sin(a * 15)); };
  const line = S.custom((x, y, z) => { const X = Math.abs(x) / u, Y = (y - cy) / u, Z = (z - cz) / u, l = Z > .02 ? .3 - .16 * sstep(.2, .34, X) - .2 * sstep(.33, .4, X) : lerp(-.27, -.05, sstep(-.12, .02, Z)); return (l - Y) * .5 * u; }, [[-1, 0, -1], [1, 2, 1]]);
  let cap = S.ellipsoid(r3([.412, .412, .445]), h(0, .115, -.05)).add(S.ellipsoid(r3([.33, .22, .24]), h(0, -.1, -.19)), .08 * u).displace(comb, .008 * u).inter(line, .014 * u).sub(S.ellipsoid(r3([.36, .36, .395]), h(0, .11, -.045)), 0).stroke([h(0, .49, .22), h(0, .535, .0), h(0, .46, -.32)], .014 * u, -.012 * u, { taper: .2 });
  const bunC = [.285, .47, -.07], bun = S.ellipsoid(r3([.172, .165, .172])).displace((x, y, z) => { const a = Math.atan2(z, x), r = Math.hypot(x, z) / (.17 * u); return .014 * u * Math.sin(a * 3 + r * 5.2 + (y / u) * 9) + .004 * u * Math.sin(a * 17 + y / u * 40); }, .02 * u).rot(0, 0, -34).at(h(...bunC));
  const hairS = cap.add(bun.mirrorX(), .02 * u);
  const tuft = (pts, w, t = .26) => tubeMesh(pts.map((q) => h(...q)), [[w * .55 * u, w * t * u], [w * u, w * t * 1.1 * u], [w * .8 * u, w * t * .8 * u], [.0015 * u, .0015 * u]], { seg: 10, rad: 6, up: [0, .35, 1] });
  const bang = [[-.062, .2, .06, -.085], [.07, .17, .062, .1], [-.125, .11, .062, -.06], [.15, .06, .068, .06], [-.2, .02, .064, -.035], [.222, -.03, .056, .035], [-.012, .27, .034, .075], [-.27, -.13, .05, -.01], [.285, -.18, .046, .01], [-.165, .17, .03, -.1]].map(([x, y, w, s]) => { const Z = (X, d) => -.045 + Math.sqrt(Math.max(.02, 1 - (X / .43) ** 2)) * d; return tuft([[x * .5, .47, .2], [x * .85, .39, Z(x, .395)], [x + s * .3, (y + .33) / 2, Z(x, .455)], [x + s, y, Z(x + s, .448)]], w); });
  const side = [1, -1].flatMap((m) => [tuft([[m * .33, .22, .14], [m * .4, .05, .13], [m * .405, -.17, .1], [m * .36, -.4, .12]], .05), tuft([[m * .34, .2, .06], [m * .43, 0, .04], [m * .435, -.2, .02], [m * .41, -.34, .05]], .04)]);
  const wild = [[.03, 1, .12], [-.03, -1, .1]].map(([x, s, z]) => tuft([[x, .5, z], [x + s * .02, .545, z + .03], [x + s * .06, .555, z + .07], [x + s * .1, .52, z + .12]], .02, .5));
  const napes = [-.16, -.05, .07, .17].map((x) => tuft([[x, -.2, -.36], [x * 1.05, -.32, -.37], [x * 1.1, -.44, -.36], [x * 1.3, -.54, -.4]], .05)), locks = merge([...bang, ...side, ...wild, ...napes]);

  // —— 身
  const A = J.armL, El = J.foreL, W0 = J.handL, dU = v3.norm(v3.sub(El, A)), dF = v3.norm(v3.sub(W0, El)), pn = v3.norm([dF[1], -dF[0], 0]), al = (a, b, t, o = [0, 0, 0]) => v3.add(v3.mix(a, b, t), o);
  const T = S.union(.04, S.ellipsoid([.094, .112, .074], [0, .865, -.004]), S.ellipsoid([.086, .1, .073], [0, .71, .006]), S.ellipsoid([.1, .08, .082], [0, .59, -.002]), S.capsule([0, .92, -.01], [0, 1.0, -.008], .038, .027), S.tube([[0, .985, -.012], A], [.034, .038]).mirrorX(.02));
  // 头连着颈根一片薄皮，一直铺到项圈底下：头身接缝藏在金圈后面
  const head = F.head.add(neck, .022).add(T.round(.0028).inter(S.ellipsoid([.079, .06, .068], [0, .998, -.006]), .001), .014).inter(S.plane([0, -1, 0], -.955), .002);
  const arm = S.tube([v3.add(A, [-.03, .012, 0]), al(A, El, .3), al(A, El, .8), El, al(El, W0, .3), al(El, W0, .75), al(El, W0, 1), al(El, W0, 1.1)], [.037, .036, .029, .028, .031, .024, .0185, .019], { seg: 40 });
  const Hd = renshou({ W0, dir: dF, pn, kk: .06 * H, fat: 1.12 }), hands = Hd.hand;
  const L = J.legL, Kn = J.shinL, Ft = J.footL, f = (x, y, z) => [Ft[0] + x, y, Ft[2] + z];
  const leg = S.tube([al(Kn, Ft, -.15), al(Kn, Ft, .05), al(Kn, Ft, .32, [0, 0, -.005]), al(Kn, Ft, .75), al(Kn, Ft, .98)], [.043, .0385, .0405, .029, .0245], { seg: 28 });
  const footB = S.union(.014, S.ellipsoid([.0225, .024, .027], f(0, .024, -.018)), S.tube([f(0, .05, .0), f(.002, .037, .035), f(.005, .021, .075)], [[.024, .024], [.027, .021], [.034, .0145]], { up: [0, 1, 0] })), toe = (x, z, r, l) => S.union(.003, S.capsule(f(x, .015, z - .012), f(x * 1.02, .0135, z + l * .5), r, r * .98), S.capsule(f(x * 1.02, .0135, z + l * .5), f(x * 1.03, r * .92, z + l), r * .98, r * .86));
  const foot = S.union(.006, footB, S.union(.0008, toe(-.0185, .088, .0118, .021), toe(.0015, .09, .0084, .019), toe(.0155, .085, .008, .017), toe(.0275, .077, .0074, .015), toe(.038, .066, .0068, .012))).inter(S.plane([0, -1, 0], -.002), .004);
  const skinS = S.union(0, T.inter(S.box([.4, .2, .3], .01, [0, .98, 0]), .003).add(arm.mirrorX(), .02).add(hands.mirrorX(), .008), leg.add(foot, .016).mirrorX());
  // 朱红小背心、束口的月白短裤
  const vest = T.round(.008).inter(S.box([.176, .44, .4], .01, [0, .775, 0]), .003).sub(S.ellipsoid([.07, .07, .07], [0, 1.02, .012]), .006).sub(S.tube([v3.add(A, [-.028, -.02, 0]), al(A, El, .5)], [.05, .06]).mirrorX(), .004).sub(T.round(.0), 0);
  const pants = S.tube([al(L, Kn, -.05), al(L, Kn, .3), al(L, Kn, .75), al(Kn, Ft, .0), al(Kn, Ft, .12), al(Kn, Ft, .17)], [.075, .076, .072, .066, .052, .041], { seg: 32 }).displace((x, y, z) => { const a = Math.atan2(z, x - L[0]); return .005 * sstep(.35, .23, y) * Math.sin(a * 11 + 2 * nz(x * 20, y * 20, z * 20)) + .004 * Math.sin(y * 70 + Math.sin(a * 2) * 2.4); }, .01).mirrorX().add(S.ellipsoid([.108, .07, .088], [0, .575, -.002]), .03);

  // —— 莲瓣。w(v) 花瓣轮廓：根窄、中段最宽、尖收得利落
  const prof = (v) => Math.pow(Math.sin(Math.PI * Math.pow(v * .985 + .015, .72)), .72) * (1 - .1 * v) + .22 * (1 - v) ** 3, rad = (a, y) => { const q = T.hit([Math.sin(a) * .5, y, Math.cos(a) * .5], [-Math.sin(a), 0, -Math.cos(a)]); return q ? Math.hypot(q[0], q[2]) : .09; };
  const PN = fast ? [6, 8] : [8, 10], leaf = (fn, flip) => sheet(fn, { nu: PN[0], nv: PN[1], flip });
  // 胸甲：花瓣从腰带往上包，尖端外翻
  const cupP = (a0, L0, W0_, lift, y0 = .652) => leaf((s, v) => { const x = s * 2 - 1, a = a0 + x * W0_ * prof(v), y = y0 + L0 * v - .03 * x * x * v, r = rad(a, Math.min(y, .93)) + lift + .012 * (1 - x * x) + .034 * Math.pow(v, 3.2) + .01 * Math.abs(x) ** 3; return [Math.sin(a) * r, y, Math.cos(a) * r]; });
  const cup = merge([...[36, 108, 180, 252, 324].map((a) => cupP(a * D2, .285, .74, .013)), ...[0, 72, 144, 216, 288].map((a) => cupP(a * D2, .215, .68, .021)), ...[36, 108, 180, 252, 324].map((a) => cupP(a * D2, .125, .62, .029))]);
  // 裙甲：两层，往下往外开，尖端上翘
  const skP = (a0, L0, W0_, r0, fl, up) => leaf((s, v) => { const x = s * 2 - 1, a = a0 + x * W0_ * prof(v) * (1 - .25 * v), r = r0 + fl * v + .012 * (1 - x * x) * Math.sin(Math.PI * v) - .02 * x * x * v, y = .648 - L0 * (v - up * v ** 3.4) + .018 * x * x * v; return [Math.sin(a) * r, y, Math.cos(a) * r * .93]; }, true);
  const lotus = merge([...Array.from({ length: 8 }, (_, i) => skP((i + .5) * 45 * D2, .285, .5, .099, .115, .16)), ...Array.from({ length: 8 }, (_, i) => skP(i * 45 * D2, .205, .46, .108, .115, .22))]);
  // 云肩：花瓣披在肩头
  const shP = (m, az, L0, W1, el, lift) => { const d = v3.norm([Math.cos(az * D2) * m, 0, Math.sin(az * D2)]), sd = v3.cross([0, 1, 0], d), p0 = [m * .05, .989 + lift, -.006]; return leaf((s, v) => { const x = s * 2 - 1, w = W1 * prof(v), t = v * L0, y = -el * v * v * L0 + .035 * Math.pow(v, 4) - .38 * x * x * w; return v3.add(v3.add(v3.add(p0, d, t), sd, x * w), [0, 1, 0], y + .012 * Math.sin(Math.PI * v)); }, m > 0 ? false : false); };
  const yoke = merge([1, -1].flatMap((m) => [shP(m, 0, .185, .068, .46, .012), shP(m, 48, .14, .054, .8, .003), shP(m, -48, .14, .054, .7, .003)]));

  // —— 金件：项圈（乾坤圈）、腰带莲座、臂钏、手镯、脚环、髻环
  const ringA = (c, d, r, k, fl = 1) => { const y = v3.norm(d), x = v3.norm(v3.cross(y, [0, 0, 1])), z = v3.cross(x, y); return S.tube(Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * Math.PI * 2; return v3.add(v3.add(c, x, Math.cos(a) * r), z, Math.sin(a) * r); }), [[k, k * fl]], { closed: true, seg: 48, up: d }); };
  const torque = S.tube(Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * Math.PI * 2, r = .076; return [Math.sin(a) * r * 1.02, .976 - .013 * Math.cos(a), Math.cos(a) * (r - .015 * (1 - Math.cos(a)) * .5) - .006]; }), [.0085], { closed: true, seg: 72 }).add(S.union(.002, ...[-24, 0, 24].map((a) => S.sphere(a ? .0085 : .0125, [Math.sin(a * D2) * .081, .974 - .014 * Math.cos(a * D2), Math.cos(a * D2) * .08 - .002]))), .003);
  const beltP = Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2, r = rad(a, .65) + .031; return [Math.sin(a) * r, .65, Math.cos(a) * r]; }), belt = S.tube(beltP, [[.008, .0165]], { closed: true, seg: 72, up: [0, 1, 0] }).add(S.union(0, S.tube(beltP.map((p) => [p[0] * 1.03, .665, p[2] * 1.03]), [.0042], { closed: true, seg: 72 }), S.tube(beltP.map((p) => [p[0] * 1.03, .635, p[2] * 1.03]), [.0042], { closed: true, seg: 72 })), .002);
  const zF = beltP[0][2], rosette = S.union(.0015, S.ellipsoid([.017, .017, .012]), ...Array.from({ length: 8 }, (_, i) => S.ellipsoid([.0085, .017, .007]).at(0, .024, 0).rot(0, 0, i * 45))).at(0, .65, zF + .012);
  const bunR = v3.norm(v3.sub(h(...bunC), h(0, .12, -.05))), bunB = v3.add(h(...bunC), bunR, -.105 * u);
  const gold = S.union(0, torque, belt.add(rosette, .002), S.union(0, ringA(al(A, El, .42), dU, .0385, .006, 1.7), ringA(al(A, El, .52), dU, .036, .0035), ringA(al(El, W0, .9), dF, .0245, .0048, 1.5), ringA(al(El, W0, .8), dF, .026, .003), ringA([Ft[0], .083, Ft[2] + .002], [0, 1, .08], .0325, .0055), ringA(bunB, bunR, .135 * u, .02 * u, 1.3)).mirrorX());
  const dot = S.ellipsoid(r3([.02, .036, .012]), h(0, .185, .374)).add(S.ellipsoid(r3([.006, .02, .008]), h(0, .222, .369)), .012 * u);
  // 髻根缠的红绸（飘出来的绸尾由演员层的柔体接上）
  const bow = meshOf(S.union(.003, ringA(v3.add(bunB, bunR, .028 * u), bunR, .148 * u, .02 * u, 1.2), ringA(v3.add(bunB, bunR, -.03 * u), bunR, .142 * u, .018 * u, 1.2)).mirrorX(), { voxel: .0022, tris: 420 });

  // —— 光影手臂：一条左臂（收掌成刀），演出时复制六份
  const armfx = S.tube([A, al(A, El, .3), El, al(El, W0, .3), al(El, W0, 1), al(El, W0, 1.08)], [.036, .034, .027, .03, .0185, .019], { seg: 24 }).add(hands, .008).add(ringA(al(El, W0, .9), dF, .027, .0055, 1.5), .001).add(ringA(al(A, El, .45), dU, .039, .006, 1.7), .001);

  // —— 火尖枪（长轴 +Y，原点在中心，1.75 米）
  const QL = 1.75, by = QL / 2 - .24, fl = [[.01, 0], [.026, .03], [.034, .065], [.022, .1], [.026, .135], [.016, .175], [.01, .205], [0, .245]], tip = S.extrude([...fl, ...fl.slice(0, -1).reverse().map(([a, b]) => [-a, b])], .012, { smooth: false, round: .001 }).inter(S.custom((x, y, z) => (Math.abs(z) - .006 + .13 * Math.max(0, Math.abs(x) - .005)) * .9, [[-.05, -.02, -.02], [.05, .26, .02]]), .001);
  const barb = S.tube([[0, .0, 0], [.026, -.004, 0], [.042, .02, 0], [.036, .042, 0]], [.0085, .007, .005, .001]).mirrorX(.002), sock = S.lathe([[.009, -.08], [.013, -.06], [.0105, -.035], [.017, -.012], [.019, .003], [.01, .016]], { smooth: true });
  const spear = merge(meshOf(tip.add(S.union(.002, barb, sock), .002).at(0, by, 0), { voxel: .0014, tris: 1100, crease: 26 }), tubeMesh([[0, -QL / 2 + .05, 0], [0, by - .06, 0]], [.0095, .0095], { seg: 5, rad: 10 }), meshOf(S.lathe([[0, -.07], [.006, -.05], [.012, -.01], [.014, .008], [.01, .03]], { smooth: true }).at(0, -QL / 2 + .07, 0), { voxel: .0018, tris: 180 }));
  const tassel = merge(Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = .85 + .3 * Math.abs(Math.sin(i * 5.1)); return tubeMesh([[c * .012, by - .055, s * .012], [c * .032, by - .085, s * .032], [c * .036 * k, by - .14, s * .036 * k], [c * .028 * k, by - .19 * k, s * .028 * k]], [.004, .0085, .008, .001], { seg: 6, rad: 5 }); }));

  const hipW = (x, y) => { const k = clamp((.62 - y) / .2) * .5, s = clamp(.5 + x * 7); return { hips: 1 - k, legL: k * s, legR: k * (1 - s) }; };
  const handBox = (x, y, z) => (Math.abs(x) > W0[0] - .01 ? 1 : 0), footBox = (x, y) => (y < .06 ? 1 : 0);
  return {
    H, joints: J, meta: { eyeR: F.er, heads, spear: QL, arm: A, bun: bunB, bunN: bunR }, occluder: S.union(0, skinS, vest, pants, F.head, cap, gold),
    parts: {
      head: { sdf: head, voxel: fast ? .0012 : .0009, tris: 5400, dense: [{ at: F.faceBox, tris: 1700 }, { at: F.eyeBox, tris: 2600 }], m1: F.m1, m2: F.m2, skin: { bones: ['head', 'neck', 'chest'], over: F.skinNeck } },
      ...F.parts, dot: { sdf: dot, voxel: .0009, tris: 120, skin: 'head' },
      hair: { sdf: hairS, voxel: .002, tris: 3000, skin: 'head' }, locks: { mesh: locks, skin: 'head', ao: { dist: .03 } }, bow: { mesh: bow, skin: 'head' },
      body: { sdf: skinS, voxel: .0014, tris: 6400, dense: [{ at: handBox, tris: 2800 }, { at: footBox, tris: 1500 }], skin: { bones: B.body ?? [...B.torso, ...B.arms, ...B.hands, ...B.legs] }, m2: (x, y, z) => { const p = [Math.abs(x), y, z], g = (c, r) => Math.exp(-((v3.dist(p, c) / r) ** 2)); let k = .35 * g(El, .03) + .35 * g(Kn, .035) + (y < .03 ? .35 : 0); for (const [c, r] of Hd.nails) k = Math.max(k, .5 * (1 - sstep(r * .8, r * 2.4, v3.dist(p, c)))); return Math.min(.8, k); } },
      vest: { sdf: vest, voxel: .0022, tris: 1300, skin: { bones: ['chest', 'spine', 'hips'] } }, pants: { sdf: pants, voxel: .0026, eps: .002, tris: 2600, skin: { bones: ['hips', ...B.legs] } },
      cup: { mesh: cup, skin: { bones: ['chest', 'spine', 'hips'] }, ao: { dist: .05 } }, lotus: { mesh: lotus, skin: hipW, ao: { dist: .06 } }, yoke: { mesh: yoke, skin: (x, y) => { const s = x > 0 ? 'L' : 'R', k = sstep(.06, .2, Math.abs(x)); return { chest: .45 * (1 - k), ['clav' + s]: .55 * (1 - k) + .5 * k, ['arm' + s]: .5 * k }; }, ao: { dist: .04 } },
      gold: { sdf: gold, voxel: .0013, tris: 3400, skin: (x, y) => { const s = x > 0 ? 'L' : 'R'; if (y > cy) return { head: 1 }; if (y > .93 && Math.abs(x) < .11) return { chest: .8, neck: .2 }; if (Math.abs(x) > .15) { const d = v3.dot(v3.sub([Math.abs(x), y, 0], El), dU); return { [(d > 0 ? 'fore' : 'arm') + s]: 1 }; } if (y < .2) return { ['shin' + s]: .5, ['foot' + s]: .5 }; return { hips: .75, spine: .25 }; } },
      armfx: { sdf: armfx, voxel: .002, tris: 1100, skin: 'chest', ao: false, occlude: false },
      spear: { mesh: spear, ao: false, occlude: false, skin: 'handR', m2: (x, y, z) => (Math.hypot(x, z) < .0098 && y < by - .07 && y > -QL / 2 + .1 ? 1 : 0) }, tassel: { mesh: tassel, ao: false, occlude: false, skin: 'handR' },
    },
  };
};
