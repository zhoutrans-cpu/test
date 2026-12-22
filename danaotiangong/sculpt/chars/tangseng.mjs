// 唐僧。1.78 米、五头半身的年轻行脚僧：溜肩、细脖子、头略大，一件洗旧的月白直裰从肩上直挂下来，像一口钟。
// 脸用 _renlian 的公用雕法（眼睑长在脸皮上，没有护目镜接缝），这里只调比例，再补上他自己的酒窝、眉间与耳垂。
// 大袖与下裳是布料，在 src/cast/tangseng.js 里挂；斗笠、灯笼也在那边做。
// 遮罩：skinMat（m1 眉、睫、青茬；m2 红润）；clothMat（m1 领缘镶边，m2 里子）；念珠、竹架用木料。
import { humanoid } from '../../src/lib/skeleton.js';
import * as S from '../lib/sdf.mjs';
import { B, tubeMesh, meshOf, scatter, along, merge, sheet } from '../lib/mesh.mjs';
import { renlian, renshou } from './_renlian.mjs';
const { v3, sstep, clamp, lerp } = S;

export default ({ fast } = {}) => {
  const H = 1.78, heads = 5.5, u = H / heads, cy = H - u * .5, cz = .015 * H, J = humanoid({ H, heads, leg: .47, shoulder: .086, hip: .05, arm: .37, armDeg: 52 });
  J.head[2] += cz * .7; J.neck[2] += cz * .3; // 头往前探一点：认真听人说话的样子
  // 五官整体往下坐一成（dn），额头亮出来、脸才不挤；眼窝、鼻梁、颧下各加深一档，正面光里也有起伏，不再是一枚光蛋
  const dn = -.034, dl = (l) => l.map((q) => [q[0], q[1] + dn, ...q.slice(2)]), BROW = [[.064, .146 + dn, .35], [.135, .17 + dn, .333], [.212, .163 + dn, .29], [.292, .116 + dn, .2]];
  const F = renlian({ J, u, cy, cz, fast, P: {
    skull: [[.35, .372, .4], [0, .13, -.05]], mid: [[.3, .3, .285], [0, -.08, .075]], max: [[.125, .13, .1], [.12, -.18, .235]], cheek: .019, hollow: -.003, temple: -.008,
    jaw: [[.272, -.1, -.03, .054], [.232, -.24, .035, .062], [.14, -.355, .165, .058], [0, -.402, .252, .055]], chin: [[.054, .045, .052], [0, -.404, .286]],
    eye: [.154, -.002 + dn, .197], er: .128, lid: .011, ap: { wi: .85, wo: 1.0, ci: -.16, co: -.24, up: .6, lo: -.48, pk: .02 }, socket: -.03, fold: .0048, foldH: .16, bag: .0028, lash: .16,
    brow: dl([[.045, .1, .318], [.13, .125, .305], [.21, .115, .254], [.275, .075, .167]]), browR: [.018, .024, .021, .013], browIn: BROW, browW: [.011, .017, .0155, .006], brows: 0, browN: 1,
    nose: dl([[0, .075, .325, .0165], [0, -.01, .353, .0155], [0, -.075, .381, .0185], [0, -.12, .401, .0232]]), ala: [[.0158, .014, .0225], [.0222, -.134 + dn, .375]], nostril: [[.0062, .0046, .012], [.015, -.145 + dn, .386]],
    mouth: { y: -.284, w: .098, z: .364, curve: .013, up: .0145, lo: .0205, bow: .02, gap: .0042 }, ear: [.342, -.045, -.03, 1.16], blush: .62, blushN: .4, lip: .62,
  } }), h = F.h, r3 = (a) => a.map((x) => x * u), nz = S.noise;
  let head = F.head.add(S.ellipsoid(r3([.021, .058, .03]), h(.352, -.19, -.015), [0, 0, 5]).mirrorX(), .024 * u) // 大耳垂
    .push2(h(.062, .034, .335), r3([.042, .055, .06]), .0125 * u).push2(h(.138, -.26, .343), r3([.05, .055, .06]), -.0012 * u).push2(h(.2, -.285, .2), r3([.085, .075, .1]), .009 * u)
    .stroke2(BROW.map(([x, y, z]) => h(x, y, z)), .02 * u, .0036 * u, { taper: .5 }); // 嘴角只留一点点窝、颧下也只浅浅一凹：再深，斜光一来脸上就是一块块灰褐的脏斑；眉的位置微微隆起一条，画上去的眉才有厚度
  // 脖子一直雕到锁骨窝：交领敞着，露出来的是喉咙和一点锁骨，不是一片白布
  const yn = J.neck[1], neck = S.tube([[0, yn - .13, .002], [0, yn - .06, -.006], [0, yn + .03, -.003], [0, cy - .3 * u, .012]], [[.075, .062], [.062, .052], [.0405, .04], [.043, .043]], { up: [0, 0, 1] }).stroke2([[.012, yn - .052, .06], [.05, yn - .034, .045]], .012, .004, {}).push2([0, yn - .045, .055], [.014, .016, .02], -.006); head = head.add(neck, .026);
  const cut = yn - .115;
  // 眼角处眼球的转动半径小，同样的开口要转更大的角才合得上；公用权重按开口高度线性给，这么长的眼睛闭上时眼尾会漏一条缝，这里补上
  const lidFix = (x, o) => { const X = (Math.abs(x) - F.E[0]) / F.er; for (const b of ['lidUL', 'lidUR', 'lidDL', 'lidDR']) if (o[b]) { const w = Math.min(1, o[b] / Math.pow(Math.max(.16, 1 - X * X), b[3] === 'U' ? .6 : X < 0 ? .05 : .4)), k = (1 - w) / Math.max(1e-4, 1 - o[b]); for (const c in o) if (c !== b) o[c] *= k; o[b] = w; } return o; };
  const skinF = (x, y, z) => lidFix(x, F.skin(x, y, z));
  // 睫毛线已经是实物了，脸皮上就不再画：画的那道在眼尾会洇成一块黑。m1 空出来另派用场
  const m1F = (x, y, z) => { const X = (Math.abs(x) - F.E[0]) / F.er, Y = (y - F.E[1]) / F.er, A = F.P.ap; if (z < cz + .08 * u || X < -A.wi || X > A.wo * .8 || Y < -.12) return 0; const e = F.up(X); return 1 - sstep(e - .01, e + .035, Y); }; // 上睑口的厚度面（开口曲线以内的皮）：着色时压暗，仰头不露橙边
  delete F.parts.brows; // 眉与青茬改在着色器里按静止坐标画（见 src/cast/tangseng.js）：从前记在顶点上、插在皮上，远一点一减面就剩几截断线、额上一摊灰
  // 睫毛自己做：贴着上睑口的一道软边，越往眼尾越厚、收成一个下垂的小尖；跟眼睑用同一套权重，闭眼时才不会走散。通用的那条在这么大的眼睛上会扎进眼皮，露成一截截毛刺
  const lash1 = (m) => { const A = F.P.ap, pts = [], w = []; for (let i = 0; i <= 16; i++) { const k = i / 16, X = lerp(-A.wi * .97, A.wo * 1.0, k), y = F.up(Math.min(X, A.wo)) + .034 + .03 * k, q = F.head.hit([F.E[0] + X * F.er, F.E[1] + y * F.er, .6], [0, 0, -1]) || F.onLid(X, y); pts.push([m * q[0], q[1], q[2] + .001 * u]); w.push([(.0062 + .0062 * Math.sin(Math.PI * Math.min(1, k * .62))) * u * Math.min(1, k * 9 + .2) * (1 - sstep(.8, 1, k) * .93), .0034 * u]); } return tubeMesh(pts, w, { seg: 26, rad: 5, up: [0, .5, 1] }); };
  F.parts.lash.mesh = merge([lash1(1), lash1(-1)]); F.parts.lash.skin = (x, y, z) => skinF(x, y - .004 * u, z);

  // —— 直裰上身：从脖根顺着溜肩一直滑下去，腋下宽松，到腰带处才轻轻收一下、鼓出一圈
  const yN = J.neck[1], yB = J.spine[1] - .02, A = J.armL, El = J.foreL, W0 = J.handL, dF = v3.norm(v3.sub(W0, El)), pn = v3.norm([dF[1], -dF[0], 0]), al = (a, b, t, o = [0, 0, 0]) => v3.add(v3.mix(a, b, t), o);
  const trunk = S.tube([[0, yN - .035, -.012], [0, yN - .12, -.004], [0, yN - .22, .002], [0, yB + .07, .004], [0, yB - .005, .002], [0, yB - .06, .002]], [[.062, .056], [.125, .096], [.15, .113], [.156, .12], [.138, .107], [.145, .11]], { up: [0, 0, 1], seg: 40 });
  const endN = v3.norm(v3.sub(El, A)), endP = al(A, El, .46), armCut = S.plane(endN, v3.dot(endN, endP)); // 袖山到上臂中段为止，断口平齐，往下接布料大袖（只切袖子，不切身子）
  const slope = S.tube([[0, yN + .004, -.022], [.055, yN - .012, -.02], [.108, yN - .042, -.014], v3.add(A, [.004, -.004, -.004])], [.047, .047, .05, .056]).mirrorX(.03);
  const stub = S.tube([v3.add(A, [-.02, 0, 0]), al(A, El, .16), al(A, El, .34), al(A, El, .47)], [.056, .061, .068, .073]).inter(armCut, .003).mirrorX();
  const web = S.tube([[.1, yN - .17, -.004], al(A, El, .3, v3.mul(pn, .035)), al(A, El, .46, v3.mul(pn, .022))], [.07, .058, .056]).inter(armCut, .003).mirrorX(); // 腋下连着的那片布：抬手时会被牵起来
  const torso = S.union(.05, trunk, slope).add(stub, .04).add(web, .045);
  
  const slab = S.box([1.4, yN + .02 - yB + .03, .8], .004, [0, (yN + .02 + yB - .03) / 2, 0]);
  let robe = torso.inter(slab, .004).sub(S.tube([[0, yN - .06, -.01], [0, yN + .1, .006]], [.046, .07]), .008).sub(S.extrude([[-.062, yN + .1], [.062, yN + .1], [.05, yN + .01], [.0, yN - .1], [-.05, yN + .01]], .3).at(0, 0, .17), .004);
  // 交领：两条宽领沿，左压右，在胸下交叠进腰带
  const lapelL = [[.052, yN + .026, -.044], [.064, yN + .006, .012], [.056, yN - .06, .1], [.02, yN - .16, .14], [-.045, yB + .02, .14]], lapelR = lapelL.map(([x, y, z], i) => [-x, y - .002, z - (i > 1 ? .012 : 0)]);
  const onT = (pts, o) => pts.map(([x, y, z], i) => { if (i < 2) return [x, y, z]; const p = torso.hit([x, y, .6], [0, 0, -1]); return p ? [p[0], p[1], p[2] + o] : [x, y, z]; });
  const cL = S.tube(onT(lapelL, .003), [[.007, .021], [.0075, .025], [.0085, .031], [.0085, .033], [.007, .031]], { up: [0, .25, 1], seg: 60 }), cR = S.tube(onT(lapelR, -.002), [[.007, .021], [.0075, .025], [.0085, .031], [.007, .032], [.006, .03]], { up: [0, .25, 1], seg: 60 });
  const back = S.tube([[.052, yN + .026, -.04], [.036, yN + .04, -.064], [0, yN + .046, -.074], [-.036, yN + .04, -.064], [-.052, yN + .026, -.04]], [[.007, .021]], { up: [0, 1, .1], seg: 40 });
  const collar = S.union(.004, cL, back).add(cR, .001);
  const inPts = (k) => [[k * .043, yN + .042, -.028], [k * .05, yN + .022, .022], [k * .036, yN - .035, .072], [k * -.006, yN - .105, .108]];
  const inner = S.union(.002, S.tube(inPts(1), [[.0055, .019]], { up: [0, .3, 1], seg: 40 }), S.tube(inPts(-1).map((p) => [p[0], p[1], p[2] - .006]), [[.0055, .019]], { up: [0, .3, 1], seg: 40 }), S.tube([[.043, yN + .042, -.028], [0, yN + .06, -.058], [-.043, yN + .042, -.028]], [[.0055, .015]], { up: [0, 1, 0], seg: 30 }));
  // 褶：挂在肩头的长褶斜着落进腰带；腋下几道兜着的弧褶；背后一个松松的 Y
  const at3 = (l, sg = 1) => l.map(([x, y, z]) => [x, y, z * sg]);
  for (const [x0, x1, w, a] of [[.112, .06, .03, -.013], [.142, .098, .026, -.011], [.085, .03, .024, -.008]]) robe = robe.stroke2([[x0, yN - .07, .05], [lerp(x0, x1, .45) + .008, yN - .2, .11], [x1, yB + .035, .12]], w, a, { sharp: true, taper: .35 }).stroke2([[x0, yN - .07, -.06], [lerp(x0, x1, .5) + .004, yN - .2, -.11], [x1 * .8, yB + .035, -.11]], w, a * .85, { sharp: true, taper: .35 });
  for (const [t, d, w] of [[.12, .0, .026], [.28, .045, .03], [.42, .095, .03]]) robe = robe.stroke2(at3([al(A, El, t, [0, -.02, .05]), [.145, yN - .19 - d * .6, .07], [.105, yN - .25 - d, .1]]), w, -.011, { sharp: true, taper: .4 }).stroke2(at3([al(A, El, t, [0, -.02, .05]), [.145, yN - .2 - d * .6, .07], [.1, yN - .27 - d, .1]], -1), w, -.011, { sharp: true, taper: .4 });
  robe = robe.displace((x, y, z) => { const a = Math.atan2(x, z), k = sstep(yB + .15, yB + .01, y); return .0085 * k * (Math.sin(a * 13 + 2.6 * nz(x * 7, y * 5, z * 7)) + .5 * Math.sin(a * 23 + 1)) + .0045 * nz(x * 13, y * 8, z * 13); }, .014);
  const robeS = robe.add(collar, .003).sub(S.tube([[0, yN - .05, -.01], [0, yN + .1, .006]], [.041, .05]), .004);

  // —— 腰间一条旧布绦，松松一系，前面坠下去一点，打个结
  const ring = Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2, y = yB - .012 * Math.cos(a), p = robe.hit([Math.sin(a) * .6, y, Math.cos(a) * .6], [-Math.sin(a), 0, -Math.cos(a)]) || [Math.sin(a) * .14, y, Math.cos(a) * .108], l = Math.hypot(p[0], p[2]); return [p[0] * (1 + .005 / l), y, p[2] * (1 + .005 / l)]; });
  const kx = -.03, kz = ring[0][2] + .006, kY = yB - .012, belt = S.tube(ring, [[.0095, .02]], { closed: true, seg: 96, up: [0, 1, 0] }).displace((x, y, z) => .0018 * Math.sin(y * 420 + 3 * nz(x * 20, y * 20, z * 20)), .003).add(S.ellipsoid([.023, .018, .015], [kx, kY - .002, kz + .004], [0, 0, 18]).displace((x, y, z) => .0018 * Math.sin(x * 260 + y * 150), .003), .006).add(S.tube([[kx, kY, kz + .006], [kx - .045, kY + .016, kz + .008], [kx - .07, kY - .016, kz - .004], [kx - .012, kY - .012, kz + .008]], [[.005, .012]], { up: [0, .4, 1] }).add(S.tube([[kx, kY, kz + .006], [kx + .038, kY + .012, kz + .01], [kx + .058, kY - .018, kz + .002], [kx + .01, kY - .012, kz + .01]], [[.005, .011]], { up: [0, .4, 1] }), .002), .004);
  const under = () => ({ hips: .4, spine: .6 });

  // —— 窄袖中衣（大袖里露出来的一截）与手：手指细长，读书人的手，但指节晒黑过
  const slv = S.tube([al(A, El, .55), El, al(El, W0, .5), al(El, W0, .93)], [.044, .041, .036, .031]).displace((x, y, z) => { const a = v3.dot(v3.sub([x, y, z], W0), dF); return .0024 * Math.sin(a * 170 + 2 * nz(x * 26, y * 26, z * 26)) * sstep(-.26, -.05, a); }, .004).sub(S.capsule(al(El, W0, .8), al(El, W0, 1.2), .025, .027), .002);
  const Hd = renshou({ W0, dir: dF, pn, kk: .06 * H, fat: .9 }), hands = Hd.hand.add(S.tube([al(El, W0, .7), al(El, W0, 1.0), al(El, W0, 1.1)], [.021, .0215, .023]), .011);

  // —— 腿：白布裹腿，圆口布鞋。大腿一直雕到胯、比布料碰撞的那根胶囊细一圈：蹲下来下摆摊开时，里头不会露出断口
  const Kn = J.shinL, Ft = J.footL, Lg = J.legL, f = (x, y, z) => [Ft[0] + x, y, Ft[2] + z];
  const legs = S.tube([al(Lg, Kn, .04), al(Lg, Kn, .5), al(Lg, Kn, .88), al(Kn, Ft, .08), al(Kn, Ft, .35), al(Kn, Ft, .7), al(Kn, Ft, .96)], [.052, .056, .051, .05, .053, .043, .036], { seg: 30 }).displace((x, y, z) => { const a = Math.atan2(x - Ft[0], z - Ft[2]); return y < Kn[1] - .03 ? .0024 * Math.sin(y * 165 + a) : .004 * Math.sin(y * 90 + 2 * nz(x * 12, y * 12, z * 12)); }, .006);
  const shoe = S.tube([f(0, .036, -.048), f(.001, .046, .03), f(.004, .038, .115), f(.006, .032, .17)], [[.035, .033], [.039, .035], [.044, .029], [.031, .021]], { up: [0, 1, 0], seg: 28 }).inter(S.plane([0, -1, 0], -.012), .004).sub(S.capsule(f(0, .08, -.02), f(0, .085, .05), .029, .028), .006).add(S.tube([f(0, .045, -.062), f(.03, .058, -.02), f(.031, .06, .035), f(0, .066, .078), f(-.031, .06, .035), f(-.03, .058, -.02)], [.0045], { closed: true, seg: 40 }), .003);
  const sole = S.tube([f(0, .013, -.055), f(.002, .012, .04), f(.005, .012, .12), f(.006, .014, .178)], [[.037, .012], [.041, .012], [.046, .011], [.033, .01]], { up: [0, 1, 0], seg: 28 });
  const sock = S.tube([al(Kn, Ft, .85), f(0, .07, -.004), f(0, .05, .04)], [.034, .034, .03]);

  // —— 念珠：一串旧木珠，比从前大一号、少几颗，挂在领外
  const bp = [[.074, yN + .008, .01], [.07, yN - .035, .076], [.05, yN - .1, .12], [.022, yN - .165, .13], [0, yN - .182, .135]], loop = [...bp, ...bp.slice(0, -1).reverse().map(([x, y, z]) => [-x, y, z]), [-.07, yN + .026, -.046], [-.045, yN + .034, -.084], [0, yN + .036, -.096], [.045, yN + .034, -.084], [.07, yN + .026, -.046]].map((p) => { if (p[2] < .05) return p; const q = robeS.hit([p[0], p[1], .6], [0, 0, -1]); return q ? [q[0], q[1], q[2] + .0105] : p; });
  const bead = meshOf(S.ellipsoid([.0098, .0088, .0098]), { voxel: .0018, tris: 30 }), beads = merge(scatter(bead, along(loop, 44, { closed: true })), meshOf(S.union(.002, S.sphere(.0145, [0, 0, 0]), S.sphere(.008, [0, -.021, 0])).at(...v3.add(loop[4], [0, -.014, .004])), { voxel: .002, tris: 140 }));

  // —— 书箧：细竹篾编的方背篓，四根竹腿立得住；口上斜插两卷书，顶上横捆一卷蓝灰铺盖，边上挂只小葫芦
  const pk = [0, yN - .27, -.232], bw = .132, bh = .165, bd = .076;
  const box = S.box([bw * 2, bh * 2, bd * 2], .02, pk).warp((x, y, z) => { const k = 1 + .1 * (pk[1] - y) / bh; return [x * k, y, (z - pk[2]) * k + pk[2]]; }, .03).displace((x, y, z) => .0028 * Math.sin(y * 130) * sstep(0, .02, Math.hypot(x, z - pk[2]) - .05), .004);
  const cor = (sx, sz, y, k = 1) => [sx * bw * .96 * k, pk[1] + y, pk[2] + sz * bd * .94 * k], poles = S.union(0, ...[[1, 1], [1, -1]].map(([a, b]) => S.tube([cor(a, b, -bh - .055, .92), cor(a, b, 0, 1), cor(a, b, bh + (b < 0 ? .05 : .03), 1.09)], [.0085, .008, .0078]))).mirrorX();
  const hoop = (y, r, k) => S.tube([[1, 1], [0, 1.02], [-1, 1], [-1.03, 0], [-1, -1], [0, -1.02], [1, -1], [1.03, 0]].map(([a, b]) => cor(a, b, y, k)), [r], { closed: true, seg: 90 });
  const frame = S.union(.001, poles, hoop(-bh + .01, .0075, .94), hoop(-.01, .0055, 1.02), hoop(bh - .004, .0095, 1.09), S.capsule(cor(1, -1, bh + .045, 1.09), cor(-1, -1, bh + .045, 1.09), .0065, .0065));
  const ry = pk[1] + bh + .042, rz = pk[2] - .002, roll = S.tube([[-.158, ry, rz], [-.15, ry, rz], [0, ry - .003, rz], [.15, ry, rz], [.158, ry, rz]], [.036, .049, .052, .049, .036], { seg: 40 }).displace((x, y, z) => { const a = Math.atan2(y - ry, z - rz), tie = Math.min(Math.abs(Math.abs(x) - .078), .03) / .03; return -.009 * (1 - sstep(0, .5, tie)) + .003 * Math.sin(a * 6 + x * 22) * tie + .002 * nz(x * 30, y * 30, z * 30); }, .014).add(S.torus(.043, .0045, [.078, ry, rz], [0, 0, 90]), .001).add(S.torus(.043, .0045, [-.078, ry, rz], [0, 0, 90]), .001);
  const scroll = (p, q, r) => { const d = v3.norm(v3.sub(q, p)); return S.union(.001, S.capsule(p, q, r, r).inter(S.plane(d, v3.dot(d, q)), .001), S.capsule(p, v3.add(q, d, .003), r * .8, r * .8).inter(S.plane(d, v3.dot(d, q) + .003), .001)); }, knob = (p, q, r) => { const d = v3.norm(v3.sub(q, p)); return S.union(.002, S.capsule(q, v3.add(q, d, .014), r * .36, r * .36), S.sphere(r * .46, v3.add(q, d, .015))); };
  const books = S.union(0, scroll([.085, pk[1] + .05, pk[2] - .046], [.118, pk[1] + bh + .125, pk[2] - .062], .0165), scroll([.05, pk[1] + .05, pk[2] - .05], [.064, pk[1] + bh + .09, pk[2] - .068], .015));
  const kb = S.union(0, knob([.085, pk[1] + .05, pk[2] - .046], [.118, pk[1] + bh + .125, pk[2] - .062], .0165), knob([.05, pk[1] + .05, pk[2] - .05], [.064, pk[1] + bh + .09, pk[2] - .068], .015)), gx = -bw * 1.12, gourd = S.union(.012, S.sphere(.034, [gx - .02, pk[1] - .035, pk[2] + .0]), S.sphere(.0215, [gx - .017, pk[1] + .012, pk[2]])).add(S.tube([[gx - .017, pk[1] + .03, pk[2]], [gx - .016, pk[1] + .046, pk[2]], [gx - .008, pk[1] + .058, pk[2] + .004]], [.006, .005, .0055]), .005);
  // 两条背带：压过肩头，从腋下绕回背篓
  const strapOf = (m) => { const sp = [[.082, yN - .1, -.14], [.088, yN - .03, -.085], [.09, yN - .02, -.02], [.094, yN - .06, .07], [.108, yN - .15, .11], [.13, yN - .235, .09], [.155, yN - .28, .02], [.14, yN - .295, -.07], [.1, yN - .285, -.205]].map((p, i) => { const c = [p[0] * .55, Math.min(p[1], yN - .1), -.004], d = v3.norm(v3.sub(p, c)), q = robeS.hit(v3.add(c, d, .6), v3.mul(d, -1), .7); return q && i > 0 && i < 8 ? v3.add(q, d, .008) : p; });
    const c0 = S.spline(sp, 80), sc = c0.map((p, i) => { if (i < 7 || i > 72) return p; const c = [p[0] * .55, Math.min(p[1], yN - .1), -.004], d = v3.norm(v3.sub(p, c)), q = robeS.hit(v3.add(c, d, .6), v3.mul(d, -1), .7); return q ? v3.add(q, d, .0065) : p; }), at = (t) => { const i = clamp(t * 79, 0, 79), j = Math.floor(i), k = i - j, a = sc[j], b = sc[Math.min(79, j + 1)]; return a.map((x, q) => x + (b[q] - x) * k); };
    return sheet((a, v) => { const P = at(v), T = v3.norm(v3.sub(at(Math.min(1, v + .02)), at(Math.max(0, v - .02)))), o = torso.normal(P), sd = v3.norm(v3.cross(T, o)), w = (a - .5) * .034, q = v3.add(v3.add(P, sd, w), o, .003 + .003 * Math.cos((a - .5) * 9)); return [q[0] * m, q[1], q[2]]; }, { nu: 4, nv: 32, thick: .007, flip: m < 0 }); };

  const near = (d, w) => 1 - sstep(w * .7, w * 1.2, d), chestSkin = { bones: [...B.torso.slice(0, 4), 'clavL', 'clavR', 'armL', 'armR'] }, onPack = () => ({ chest: .85, spine: .15 });
  return {
    H, joints: J, occluder: S.union(0, head, robeS, legs.mirrorX()), meta: { eyeR: F.er, heads, u, cy, cz, waist: ring, beltY: yB, knot: [kx, kY - .01, kz + .006], pack: pk, packH: bh, packD: bd, brow: BROW.map(([x, y]) => [x, y]), hat: h(0, .4, -.045), chin: h(0, -.44, .2) },
    parts: {
      head: { sdf: head.inter(S.plane([0, -1, 0], -cut), .002), voxel: .0013, tris: 7600, dense: [{ at: F.faceBox, tris: 2600 }, { at: F.eyeBox, tris: 3800 }], m1: m1F, m2: F.m2, skin: { bones: ['head', 'neck', 'chest'], over: (x, y, z) => (y < cy - .47 * u ? null : skinF(x, y, z)) } },
      ...F.parts,
      hands: { sdf: hands.mirrorX(), voxel: .0013, tris: 3000, skin: { bones: [...B.arms, ...B.hands] }, m2: (x, y, z) => { const p = [Math.abs(x), y, z]; return .3 * Math.max(...Hd.nails.map(([c, r]) => 1 - sstep(r * .8, r * 2.2, v3.dist(p, c)))); } },
      robe: { sdf: robeS, voxel: .0024, eps: .0016, tris: 4500, skin: chestSkin, m1: (x, y, z) => near(Math.abs(collar.d([x, y, z])), .004) },
      inner: { sdf: inner, voxel: .002, tris: 600, skin: { bones: ['neck', 'chest'] } }, cuff: { sdf: slv.mirrorX(), voxel: .0022, tris: 900, skin: { bones: ['armL', 'armR', 'foreL', 'foreR', 'handL', 'handR'] } },
      belt: { sdf: belt, voxel: .0018, tris: 1100, skin: under },
      legs: { sdf: S.union(0, legs, sock).mirrorX(), voxel: .003, tris: 900, skin: { bones: B.legs } }, shoes: { sdf: S.union(.001, shoe, sole).mirrorX(), voxel: .002, tris: 1000, skin: { bones: B.legs }, m2: (x, y, z) => (sole.d([Math.abs(x), y, z]) < .001 ? 1 : 0) },
      beads: { mesh: beads, skin: { from: 'robe' }, ao: { dist: .03 } },
      pack: { sdf: box, voxel: .003, tris: 900, skin: onPack, uv: (x, y, z) => [x + z, y] }, packf: { sdf: frame, voxel: .0022, tris: 1500, skin: onPack }, roll: { sdf: roll, voxel: .0026, tris: 900, skin: onPack }, books: { sdf: books, voxel: .0022, tris: 420, skin: onPack, m2: 1 }, gourd: { sdf: S.union(0, gourd, kb), voxel: .0022, tris: 420, skin: onPack },
      strap: { mesh: merge([strapOf(1), strapOf(-1)]), skin: { from: 'robe', over: (x, y, z) => { const k = sstep(-.085, -.145, z); return k > 0 ? { chest: .85 * k, spine: .15 * k } : null; } } },
    },
  };
};
