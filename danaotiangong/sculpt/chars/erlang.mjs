// 二郎神。2.05 米，7.2 头身。一把收在鞘里的刀：窄而直的剪影，肩上两翼如刃，三山飞凤冠是全身唯一往上扬的东西。
// 母题：竖着的杏核形（天眼）——额上、胸前、带扣、刀格，处处呼应。
// 遮罩：skin 部件同 _renlian；金属部件 m1 = 亮银包边，m2 = 石青珐琅 / 皮革；衣料 m1 镶边 m2 里子。
// 天眼：额头上贴着的一片曲面，开合由 src/cast/erlang.js 的着色器画（位置、半宽、半高在 meta.eye3）。
import { humanoid } from '../../src/lib/skeleton.js';
import * as S from '../lib/sdf.mjs';
import { B, sheet, tubeMesh, meshOf, merge, scatter, along } from '../lib/mesh.mjs';
import { renshou } from './_renlian.mjs';
import { erlangHead, erlangHair, erlangCrown } from './_erlang_lian.mjs';
const { v3, sstep, clamp, lerp } = S;
const D2 = Math.PI / 180;

export default ({ fast } = {}) => {
  const H = 2.05, heads = 7.2, u = H / heads, J = humanoid({ H, heads, leg: .505, shoulder: .122, hip: .05, arm: .372 });
  // —— 头、发、冠：见 _erlang_lian.mjs（那边改了，把这行末尾的数加一：构建缓存只认本文件的全文）。这里只接上脖子　#13
  const F = erlangHead({ J, H, heads, fast }), h = F.h, hu = F.u, Hr = erlangHair(F), C = erlangCrown(F);
  const neck = S.tube([[0, J.neck[1] - .07, -.024], [0, J.neck[1] + .02, -.016], [0, F.cy - .3 * hu, -.004]], [.07, .053, .05]), neckCut = J.neck[1] - .045;
  const head = F.sdf.add(neck, .028).add(S.tube([h(.16, -.3, -.06), [.035, J.neck[1] - .03, .03]], [.013, .011]).mirrorX(), .025), nz = S.noise; // 后一条是胸锁乳突肌

  // —— 躯干（只用来派生衣甲，本身不出网格）
  const T = S.union(.06, S.ellipsoid([.168, .19, .122], [0, 1.475, -.006]), S.ellipsoid([.128, .16, .094], [0, 1.25, .002]), S.ellipsoid([.142, .12, .11], [0, 1.045, -.004]), S.tube([[0, 1.72, -.03], [.12, 1.685, -.022], J.armL], [.055, .05, .062]).mirrorX(.03));
  const A = J.armL, El = J.foreL, W0 = J.handL, dU = v3.norm(v3.sub(El, A)), dF = v3.norm(v3.sub(W0, El)), pn = v3.norm([dF[1], -dF[0], 0]), al = (a, b, t, o = [0, 0, 0]) => v3.add(v3.mix(a, b, t), o);
  // 袖：上臂合体、肘弯起褶，收进护腕
  let sleeve = S.tube([al(A, El, -.05), al(A, El, .3), al(A, El, .7), El, al(El, W0, .25), al(El, W0, .6), al(El, W0, .9)], [.06, .062, .053, .05, .05, .042, .036], { seg: 40 });
  sleeve = sleeve.displace((x, y, z) => { const t = v3.dot(v3.sub([x, y, z], A), dU) / v3.dist(A, El), e = Math.exp(-(((t - 1.02) / .22) ** 2)), a = Math.atan2(z, v3.dot(v3.sub([x, y, z], A), pn)); return .0065 * e * Math.sin(t * 34 + 1.3 * Math.sin(a * 2) + nz(x * 14, y * 14, z * 14) * 2) + .002 * Math.sin(t * 17 + a * 3); }, .009);
  // 裤腿：膝上宽松，靴口收住
  const Lg = J.legL, Kn = J.shinL, Ft = J.footL;
  let pants = S.tube([al(Lg, Kn, .0), al(Lg, Kn, .35), al(Lg, Kn, .75), al(Kn, Ft, .02), al(Kn, Ft, .16)], [.09, .088, .074, .067, .05], { seg: 30 }).displace((x, y, z) => .006 * sstep(.62, .5, y) * Math.sin(y * 150 + 2 * nz(x * 12, y * 12, z * 12)), .008);
  // 交领：白中衣 + 石青外领
  const colR = (y, r, k) => Array.from({ length: 9 }, (_, i) => { const a = lerp(-2.9, 2.9, i / 8); return [Math.sin(a) * r, y - k * Math.max(0, Math.cos(a)) ** 1.5, Math.cos(a) * r * .95 - .014]; });
  // 白中衣的立领：一圈软领，喉前开浅口，上沿微微外翻。直接写距离式——扁带子绕成环会起棱，像纸
  const cN = J.neck[1], collar = S.custom((x, y, z) => { const zz = z + .018, a = Math.atan2(x, zz), v = Math.exp(-((a / .4) ** 2)), t = clamp((y - cN + .02) / .06), k = Math.hypot(x / (.071 + .006 * t * t), zz / (.068 + .006 * t * t)), top = cN + .042 - .012 * Math.cos(a) - .026 * v; const d0 = Math.abs(k - 1) * .068 - .0042, d1 = y - top, d2 = cN - .03 - y, q = [Math.max(d0 + .003, 0), Math.max(d1 + .003, 0)]; return Math.max(Math.min(Math.max(d0 + .003, d1 + .003), 0) + Math.hypot(q[0], q[1]) - .003, d2) * .85; }, [[-.1, cN - .04, -.12], [.1, cN + .07, .09]]), collar2 = S.tube(colR(J.neck[1] - .04, .08, .07), [[.007, .032]], { up: [0, 1, 0], seg: 48 });
  const neckFill = T.round(.005).add(collar2, .006).inter(S.box([.36, .13, .3], .02, [0, 1.715, 0]), .004).sub(T.round(-.004), 0), robe = S.union(0, sleeve.mirrorX(), pants.mirrorX(), neckFill), under = collar;

  // —— 胸甲：前后一整块。正面是一面平展的护心甲：中线一道硬脊，往两边是两个平面斜下去，不分左右两团；
  //    下半截三层人字甲叶一片压一片，边沿往两肩挑起来；正中一枚竖杏核
  const cutTop = S.ellipsoid([.086, .125, .082], [0, 1.785, -.004]), armhole = S.tube([v3.add(A, [-.03, .02, 0]), al(A, El, .4)], [.082, .1]), low = (x) => 1.262 - .05 * Math.exp(-((x / .06) ** 2)) + .012 * Math.cos(x * 40);
  const lowCut = S.custom((x, y, z) => (low(x) - y) * .8, [[-1, 1.1, -1], [1, 2.2, 1]]);
  // 甲面高度：中线最高，两侧直着斜下（一条直线，不是弧），到肋侧才收圆，往上顺着胸骨退向领口。直接写函数再与躯干软接，躯干自己的胸肌起伏就全被盖平了
  const face = (x, y) => { const a = Math.abs(x); return .1655 - .13 * (Math.sqrt(x * x + .00016) - .0126) - 7 * Math.max(0, a - .088) ** 2 - .55 * (y - 1.47) ** 2 - 1.5 * Math.max(0, y - 1.55) ** 2; }, GAP = .058, lame = [1.448, 1.448 - GAP, 1.448 - 2 * GAP], cv = (x, y) => y - .5 * Math.abs(x); // cv 相等的线就是人字形的甲叶边
  const plate = S.custom((x, y, z) => { const c = cv(x, y); let st = .0062; if (c < lame[0] + .005) { const q = lame[0] - c, f = ((q % GAP) + GAP) % GAP; st = q > 3 * GAP ? .0045 : .0012 + .005 * Math.min(f / (GAP - .006), 1) * (f > GAP - .006 ? (GAP - f) / .006 : 1); if (q < 0) st = lerp(.0012, .0062, -q / .005); } // 每片甲叶自上而下微微翘起，到边沿落一级（落差留半厘米的坡，陡了网格会啃边）；最上面那块整甲压在所有甲叶之上
    const sm = (a, b, k) => -S.smin(-a, -b, k); return sm(Math.max((z - face(x, y) - st) * .8, -z), sm(Math.max(y - 1.7 + .5 * Math.max(0, Math.abs(x) - .06), 1.2 - y), Math.abs(x) - lerp(.118, .16, sstep(1.26, 1.52, y)), .035), .012); }, [[-.17, 1.19, -.01], [.17, 1.72, .2]]);
  let cu = T.round(.02).add(plate, .026).push([0, 1.5, -.15], [.03, .25, .05], -.008);
  const cu0 = cu;
  const mz = cu0.hit([0, 1.475, .5], [0, 0, -1])[2], mand = (w, hh, d) => { const p = []; for (let i = 0; i <= 12; i++) { const y = -hh + (2 * hh * i) / 12; p.push([w * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(y) / hh, 1.7)), .9), y]); } return S.extrude([...p, ...p.slice(1, -1).reverse().map(([a, b]) => [-a, b])], d, { round: .002, dome: .004 }); };
  cu = cu.inter(lowCut, .004).sub(cutTop, .005).sub(armhole.mirrorX(), .005).sub(T.round(.006), 0);
  const bandC = cu0.round(.0055).inter(S.custom((x, y, z) => (Math.min(Math.abs(cutTop.d([x, y, z])), Math.abs(armhole.d([Math.abs(x), y, z])), Math.abs(low(x) - y) * .85) - .011) * .7, [[-1, 1, -1], [1, 2, 1]]), .003).inter(lowCut, .002).sub(cutTop, .003).sub(armhole.mirrorX(), .003).sub(T.round(.006), 0);
  cu = cu.add(bandC, .002);
  const bossC = S.union(.0015, mand(.046, .098, .014), mand(.034, .08, .022), mand(.012, .03, .034)).at(0, 1.475, mz + .001).rot(0, 0, 0);
  const cuirass = cu.add(bossC, .003), edgeD = (x, y, z) => Math.min(Math.abs(cutTop.d([x, y, z])), Math.abs(armhole.d([Math.abs(x), y, z])), Math.abs(low(x) - y) * .85);
  const belly = T.round(.017).inter(S.box([.6, .17, .6], 0, [0, 1.22, 0]), .002).displace((x, y, z) => .0026 * Math.abs(Math.sin((y - 1.13) * 110)), .003).sub(T.round(.004), 0);

  // —— 腰带
  const ringT = (y, r0, r = 1) => Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2, q = T.round(r0).hit([Math.sin(a) * .6, y, Math.cos(a) * .6], [-Math.sin(a), 0, -Math.cos(a)]); return [q[0] * r, y - .012 * Math.cos(a), q[2] * r]; });
  const beltP = ringT(1.142, .026), belt = S.tube(beltP, [[.011, .034]], { closed: true, seg: 72, up: [0, 1, 0] }).add(S.union(0, S.tube(ringT(1.176, .033), [.0065], { closed: true, seg: 72 }), S.tube(ringT(1.108, .034), [.0065], { closed: true, seg: 72 })), .002), bz = beltP[0][2];
  const buckle = S.union(.002, mand(.03, .062, .02).rot(0, 0, 90), mand(.05, .05, .014), mand(.011, .032, .036)).at(0, 1.13, bz + .012);
  const plaque = S.union(.0015, S.box([.04, .044, .012], .004), S.box([.026, .03, .02], .005)); const plaques = beltP.map((p, i) => [p, i]).filter(([, i]) => i % 3 === 0 && i > 0 && i !== 12).map(([p]) => { const a = Math.atan2(p[0], p[2]); return plaque.rot(0, (a * 180) / Math.PI, 0).at(p[0] * 1.03, p[1], p[2] * 1.03); });
  const beltS = S.union(.002, belt, buckle, ...plaques);

  // —— 腿裙（膝裙两片，五叠横甲）与前摆
  const legW = (v, x) => { const k = clamp(.12 + .7 * v), s = x > 0 ? 'L' : 'R'; return { hips: 1 - k, ['leg' + s]: k }; };
  const tas = (m) => merge([0, 1, 2, 3, 4].map((q) => sheet((uu, vv) => { const a = lerp(28, 148, uu) * D2, v = (q + vv * 1.12) / 5, r = .176 + .1 * v + .0115 * vv - .0015 * q, sc = q === 4 ? .02 * Math.abs(Math.cos(uu * Math.PI * 5)) * vv : 0, bot = .03 * Math.sin(uu * Math.PI) * v; return [m * Math.sin(a) * r * 1.02, 1.128 - (.43 + bot) * v + sc, Math.cos(a) * r * .92 - .004]; }, { nu: q === 4 ? 20 : 10, nv: 3, thick: .0045, flip: m < 0 })));
  const tasM = merge(tas(1), tas(-1));
  const apron = sheet((a, v) => { const X = (a - .5) * 2, w = lerp(.072, .098, v); return [X * w, 1.12 - .66 * v - .055 * v * (1 - Math.abs(X)), .137 + .075 * v + .012 * v * Math.cos(X * 7) - .012 * X * X]; }, { nu: 14, nv: 22, thick: .004 });

  // —— 肩：三叠披膊 + 如刃的凤翅
  const layer = (o, r, cut0, solid) => (solid ? S.ellipsoid([r[0], r[1], r[2]], v3.add(A, dU, o)) : S.ellipsoid([r[0], r[1], r[2]], v3.add(A, dU, o)).shell(.0065)).inter(S.plane(dU, v3.dot(v3.add(A, dU, o + cut0), dU)), .002).sub(S.plane([1, -.45, 0], (A[0] - .088 - .45 * A[1]) / Math.hypot(1, .45)), .002).sub(S.tube([v3.add(A, [-.12, -.12, 0]), v3.add(A, [-.02, -.2, 0])], [.09, .1]), .004);
  const rib = (q, o, r) => { for (const a of [-52, -26, 0, 26, 52]) { const e = [Math.sin(a * D2), Math.cos(a * D2)], P = (t) => v3.add(v3.add(v3.add(A, dU, o + t), v3.mul(pn, -1), e[1] * r), [0, 0, e[0] * r]); q = q.stroke([P(-.05), P(-.01), P(.025)], .009, a ? .0032 : .0065, { sharp: true, taper: .5 }); } return q; };
  const P0 = rib(layer(-.005, [.094, .086, .1], .028, 1), -.005, .09), P1 = rib(layer(.05, [.088, .088, .094], .03), .05, .088), P2 = rib(layer(.1, [.082, .082, .09], .035), .1, .082);
  const blade = (L, w) => S.extrude([[-w * .5, 0], [-w, L * .35], [-w * .8, L * .7], [w * .2, L], [w * .6, L * .6], [w * .7, L * .25], [w * .4, 0]], .011, { smooth: true, round: .0035, curveY: -.35 }).add(S.capsule([0, .01, .005], [w * .1, L * .92, .005], .004, .0015), .003);
  const sw = S.union(.001, ...[[.2, .023, 62, 0], [.175, .022, 78, .012], [.14, .02, 95, .022]].map(([L, w, a, o]) => blade(L, w).rot(0, 90, 0).rot(-a, 0, 0).at(o, 0, 0))).rot(0, 0, -24).rot(0, 34, 0).at(v3.add(A, [.052, .066, -.012]));
  const rimP = (o, r, c) => { const C = v3.add(A, dU, o + c), nU = v3.norm(v3.cross(dU, [0, 0, 1])), s = Math.sqrt(1 - (c / r[0]) ** 2); return (p) => Math.abs(v3.dot(v3.sub(p, C), dU)); };
  const hoop = (o, r, c) => { const C = v3.add(A, dU, o + c), e1 = [0, 0, 1], e2 = v3.norm(v3.cross(dU, e1)), k = Math.sqrt(1 - (c / r[0]) ** 2); return S.tube(Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return v3.add(v3.add(C, e1, Math.cos(a) * r[2] * k), e2, Math.sin(a) * r[1] * k); }), [[.0052, .0085]], { closed: true, seg: 40, up: dU }).sub(S.plane([1, -.45, 0], (A[0] - .088 - .45 * A[1]) / Math.hypot(1, .45)), .002); };
  const hoops = S.union(0, hoop(-.005, [.094, .086, .1], .026), hoop(.05, [.088, .088, .094], .028), hoop(.1, [.082, .082, .09], .033));
  const bossP = S.ellipsoid([.03, .03, .012]).add(S.torus(.032, .006, [0, 0, 0], [90, 0, 0]), .003).rot(0, 90, 0).rot(0, 0, 40).at(v3.add(A, [.058, .062, .002]));
  const paul = S.union(.0015, P0, P1, P2, hoops, sw, bossP), rims = [rimP(-.005, [.092], .028), rimP(.05, [.088], .03), rimP(.1, [.082], .035)];
  const paulSkin = (x, y, z) => { const s = x > 0 ? 'L' : 'R', d = v3.dot(v3.sub([Math.abs(x), y, z], A), dU), k = sstep(-.03, .12, d) * .75 + .15; return { ['clav' + s]: 1 - k, ['arm' + s]: k }; };

  // —— 护腕：外侧一道脊，肘端上挑
  const fa = (t, o = [0, 0, 0]) => al(El, W0, t, o), out = v3.mul(pn, -1);
  let brace = S.tube([fa(.2), fa(.45), fa(.75), fa(.96)], [.058, .053, .045, .041], { seg: 24 }).add(S.tube([fa(.06, v3.mul(out, .052)), fa(.35, v3.mul(out, .05)), fa(.7, v3.mul(out, .042)), fa(.93, v3.mul(out, .034))], [.005, .014, .011, .005]), .012);
  brace = brace.inter(S.plane(v3.mul(dF, -1), -v3.dot(fa(.22), dF)).add(S.tube([fa(.02, v3.mul(out, .06)), fa(.35, v3.mul(out, .04))], [.012, .05]), .02), .004).inter(S.plane(dF, v3.dot(fa(.965), dF)), .003).sub(S.tube([fa(.1), fa(.5), fa(1.05)], [.05, .044, .034]), 0);
  const ringA = (t, r, k = .006) => S.torus(r, k).rot(0, 0, 90).rot(0, 0, Math.atan2(dF[1], dF[0]) / D2).at(fa(t)); brace = brace.add(S.union(0, ringA(.94, .0425), ringA(.8, .0455, .004), ringA(.3, .0575, .005)), .003);

  // —— 手
  const Hd = renshou({ W0, dir: dF, pn, kk: .06 * H, fat: .98 }), wrist = S.tube([fa(.84), fa(1.0), fa(1.1)], [.026, .0265, .028]);
  const hands = Hd.hand.add(wrist, .012);

  // —— 战靴：胫甲中脊、膝上小兽面简化成一枚杏核，靴尖微翘
  const f = (x, y, z) => [Ft[0] + x, y, Ft[2] + z];
  let boot = S.union(.02, S.tube([al(Kn, Ft, .06), al(Kn, Ft, .3), al(Kn, Ft, .7), f(0, .1, .0)], [.063, .066, .052, .047], { seg: 24 }), S.tube([f(0, .05, -.045), f(.0, .062, .04), f(.006, .046, .13), f(.01, .052, .2)], [[.04, .045], [.044, .05], [.047, .034], [.018, .016]], { up: [0, 1, 0], seg: 24 }).rot(0, 0, 0)).inter(S.plane([0, -1, 0], -.012), .006);
  const sole = S.tube([f(0, .014, -.05), f(.002, .012, .04), f(.008, .014, .13), f(.01, .034, .205)], [[.044, .013], [.047, .013], [.049, .012], [.02, .009]], { up: [0, 1, 0], seg: 24 });
  const gz = (y, o) => { const p = boot.hit([Ft[0] + .003, y, .5], [0, 0, -1]); return [p[0], p[1], p[2] + o]; };
  const greave = S.tube([gz(.52, 0), gz(.4, 0), gz(.26, 0), gz(.15, .003)], [[.044, .02], [.052, .022], [.04, .018], [.026, .012]], { up: [1, 0, 0] }).add(S.tube([gz(.56, .024), gz(.4, .022), gz(.26, .018), gz(.14, .014)], [.003, .008, .007, .002]), .008);
  const knee = S.union(.002, mand(.05, .064, .02), mand(.034, .045, .032), mand(.011, .025, .044)).rot(-6, 4, 0).at(gz(.545, .012)), cuff = S.torus(.0665, .007).at(al(Kn, Ft, .1));
  const bootS = S.union(.003, boot, sole, greave, knee), leather = (x, y, z) => { const p = [Math.abs(x), y, z]; return greave.d(p) < .0022 || knee.d(p) < .002 || sole.d(p) < .001 ? 0 : 1; };

  // —— 三尖两刃刀（长轴 +Y，原点在中心，2.5 米）
  const DL = 2.5, by = DL / 2 - .5, bl = [[.018, 0], [.05, .03], [.036, .075], [.03, .16], [.046, .24], [.088, .315], [.078, .34], [.045, .325], [.028, .33], [.016, .4], [0, .5]], bladeS = S.extrude([...bl, ...bl.slice(0, -1).reverse().map(([a, b]) => [-a, b])], .017, { round: .001 });
  const wedge = S.custom((x, y, z) => { const ax = Math.abs(x); return (Math.abs(z) - .0085 + .1 * Math.max(0, ax - .008)) * .9; }, [[-.1, -.02, -.02], [.1, .52, .02]]);
  const bladeT = bladeS.inter(wedge, .001).add(S.tube([[0, 0, 0], [0, .25, 0], [0, .44, 0]], [[.007, .011], [.006, .0095], [.001, .002]], { up: [1, 0, 0] }), .003);
  const guard = S.union(.004, S.lathe([[.014, -.13], [.021, -.1], [.017, -.07], [.024, -.03], [.03, .0], [.018, .03]], { smooth: true }), mand(.014, .03, .06).at(0, -.02, 0), S.tube([[.0, 0, 0], [.045, .012, 0], [.062, .045, 0]], [.012, .009, .003]).mirrorX(.004));
  const shaft = tubeMesh([[0, -DL / 2 + .1, 0], [0, by - .1, 0]], [.0155, .0155], { seg: 6, rad: 12 }), butt = S.lathe([[0, -.13], [.008, -.09], [.019, -.03], [.023, 0], [.018, .03], [.02, .06], [.015, .08]], { smooth: true });
  const dao = merge(meshOf(bladeT.at(0, by, 0), { voxel: .0022, tris: 900, crease: 24 }), meshOf(guard.at(0, by, 0), { voxel: .0022, tris: 700 }), shaft, meshOf(butt.at(0, -DL / 2 + .13, 0), { voxel: .0025, tris: 260 }), ...[-.62, -.55, .28, .35].map((y) => meshOf(S.torus(.0165, .0045).at(0, y, 0), { voxel: .002, tris: 90 })));

  const near = (d, w) => 1 - sstep(w * .8, w * 1.2, d), armBox = (x) => (Math.abs(x) > W0[0] - .02 ? 1 : 0);
  return {
    H, joints: J, meta: { eyeR: F.er, heads, u: hu, cy: F.cy, eye3: F.eye3, dao: DL },
    parts: {
      head: { sdf: head.inter(S.plane([0, -1, 0], -neckCut), .002), voxel: fast ? .0014 : .0011, tris: 8200, dense: [{ at: F.faceBox, tris: 2600 }, { at: F.eyeBox, tris: 3600 }], m1: F.m1, m2: F.m2, skin: { bones: ['head', 'neck', 'chest'], over: F.skinNeck } }, ...F.parts,
      hair: { sdf: S.union(.02 * u, Hr.cap, C.pad), voxel: .002, tris: 3600, skin: 'head' }, locks: { sdf: Hr.locks, voxel: .0011, tris: 900, crease: 180, skin: 'head', ao: { dist: .012 }, occlude: false },
      crown: { sdf: C.crown, voxel: .0013, tris: 4600, skin: 'head' }, wing: { mesh: C.wing, skin: 'head', ao: { dist: .03 } }, mount: { sdf: C.mount, voxel: .00105, tris: 5600, nw: .05, skin: 'head', m2: C.mountIn, ao: { dist: .05 } }, gem: { sdf: C.gem, voxel: .001, tris: 300, skin: 'head' },
      under: { sdf: under, voxel: .0018, tris: 1100, crease: 180, skin: { bones: ['neck', 'chest'] } },
      robe: { sdf: robe, voxel: .003, eps: .002, tris: 3000, ao: { rays: 12 }, skin: { bones: B.body }, m1: (x, y, z) => near(Math.abs(collar2.d([x, y, z])), .004) * (y > 1.6 && Math.abs(x) < .1 ? 1 : 0) },
      cuirass: { sdf: cuirass, voxel: .0018, tris: 8000, nw: .06, skin: { bones: ['chest', 'spine', 'hips'] }, m1: (x, y, z) => near(edgeD(x, y, z), .009), m2: (x, y, z, n) => { if (z > .06 && Math.abs(x) < .034 && Math.abs(y - 1.475) < .08 && z > mz + .006) { const b = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(y - 1.475) / .08, 1.7)), .9) * .034; return Math.abs(x) < b - .003 && z < mz + .0165 && n[2] > .7 ? 1 : 0; } return 0; } },
      belly: { sdf: belly, voxel: .003, tris: 1300, skin: { bones: ['chest', 'spine', 'hips'] } },
      belt: { sdf: beltS, voxel: .002, tris: 2600, skin: (x, y) => ({ hips: 1 - .5 * sstep(1.1, 1.2, y), spine: .5 * sstep(1.1, 1.2, y) }), m2: (x, y, z) => { const p = [x, y, z]; return belt.d(p) < .001 && Math.min(...plaques.map((q) => q.d(p)), buckle.d(p)) > .002 && Math.abs(y - 1.142 + .012 * Math.cos(Math.atan2(x, z))) < .026 ? 1 : 0; } },
      tasset: { mesh: tasM, skin: (x, y) => legW(clamp((1.125 - y) / .45), x), m1: 0 }, apron: { mesh: apron, skin: (x, y) => { const v = clamp((1.12 - y) / .7), k = .55 * v, a = clamp(.5 + x * 4); return { hips: 1 - k, legL: k * a, legR: k * (1 - a) }; } },
      pauldron: { sdf: paul.mirrorX(), voxel: .0022, tris: 4200, skin: paulSkin, m1: (x, y, z) => { const p = [Math.abs(x), y, z]; if (sw.d(p) < .001 || bossP.d(p) < .001) return 0; return hoops.d(p) < .001 ? 1 : 0; } },
      bracer: { sdf: brace.mirrorX(), voxel: .002, tris: 1900, skin: (x) => ({ ['fore' + (x > 0 ? 'L' : 'R')]: 1 }), m1: (x, y, z) => { const d = v3.dot(v3.sub([Math.abs(x), y, z], El), dF) / v3.dist(El, W0); return near(Math.min(Math.abs(d - .94), Math.abs(d - .3)), .022); } },
      hands: { sdf: hands.mirrorX(), voxel: .0014, tris: 3400, skin: { bones: [...B.arms, ...B.hands] }, m2: (x, y, z) => { const p = [Math.abs(x), y, z]; return .3 * Math.max(...Hd.nails.map(([c, r]) => 1 - sstep(r * .8, r * 2.2, v3.dist(p, c)))); } },
      boots: { sdf: bootS.mirrorX(), voxel: .0026, tris: 3000, skin: { bones: B.legs }, m2: leather, m1: (x, y, z) => { const p = [Math.abs(x), y, z]; return greave.d(p) < .002 && greave.round(-.006).d(p) > .0045 ? .0 : 0; } },
      dao: { mesh: dao, ao: false, occlude: false, skin: 'handR', m1: (x, y, z) => (y > by + .03 ? 0 : 0), m2: (x, y, z) => (Math.hypot(x, z) < .0162 && y < by - .12 && y > -DL / 2 + .2 ? 1 : 0) },
    },
  };
};
