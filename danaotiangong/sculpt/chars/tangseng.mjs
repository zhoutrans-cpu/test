// 唐僧。1.78 米的年轻和尚，六头半身，窄肩、圆脑袋、眉眼温和，走路慢半拍。素白僧衣旧旧的干净，背上一只蓝灰布包袱。
// 脸与手用 _renlian 的公用雕法；大袖与下裳是布料，在 src/cast/tangseng.js 里挂；斗笠、灯笼也在那边做。
// 遮罩：skinMat（m1 眉、睫、青皮头顶；m2 红润）；clothMat（m1 领缘镶边，m2 里子）；wood 念珠。
import { humanoid } from '../../src/lib/skeleton.js';
import * as S from '../lib/sdf.mjs';
import { B, meshOf, scatter, along, merge, sheet } from '../lib/mesh.mjs';
import { renlian, renshou } from './_renlian.mjs';
const { v3, sstep, clamp, lerp } = S;

export default ({ fast } = {}) => {
  const H = 1.78, heads = 6.3, u = H / heads, J = humanoid({ H, heads, leg: .478, shoulder: .102, hip: .05, arm: .368 }), cy = H - u * .5, cz = .006 * H;
  // 年轻、圆润、没有棱角：颧骨平、下巴圆、眼大而微垂、眉淡而弯、鼻头小圆、嘴角天生有一点笑
  const F = renlian({ J, u, cy, cz, fast, P: {
    skull: [[.335, .375, .405], [0, .13, -.055]], mid: [[.288, .32, .29], [0, -.09, .07]], max: [[.12, .15, .1], [.115, -.15, .235]], cheek: .012, hollow: .006, temple: -.003,
    jaw: [[.262, -.1, -.03, .052], [.24, -.24, .035, .064], [.155, -.352, .18, .058], [0, -.39, .262, .055]], chin: [[.06, .046, .052], [0, -.385, .29]],
    eye: [.142, -.012, .225], er: .092, lid: .0115, ap: { wi: .72, wo: .86, ci: -.05, co: -.02, up: .56, lo: -.4, pk: -.04 }, socket: -.02, fold: .0036, foldH: .19, bag: .003, lash: .3,
    brow: [[.045, .08, .318], [.12, .1, .303], [.2, .095, .255], [.262, .06, .17]], browR: [.018, .022, .02, .014], browIn: [[.056, .098, .35], [.11, .116, .34], [.185, .114, .305], [.258, .076, .225]], browW: [.005, .0095, .01, .0045], browL: .036,
    nose: [[0, .07, .328, .026], [0, -.01, .35, .0265], [0, -.075, .38, .031], [0, -.126, .407, .038]], ala: [[.023, .0195, .03], [.032, -.143, .378]], nostril: [[.0105, .0065, .022], [.022, -.16, .396]],
    mouth: { y: -.256, w: .1, z: .37, curve: .024, up: .0155, lo: .021, bow: .02, gap: .0016 }, ear: [.33, -.02, -.035, 1.12], blush: .42, blushN: .16, lip: .5,
    hairline: (X, Y, Z) => { const e = .3 - .1 * sstep(.12, .27, X) - .36 * sstep(.25, .33, X); return .36 * sstep(e - .06, e + .1, Y) * sstep(-.34, -.1, Y) * (1 - .7 * sstep(.3, .34, X) * (1 - sstep(.1, .2, Y))); }, // 青皮：刚刮过的发根，只比皮肤暗一点
  } }), h = F.h, r3 = (a) => a.map((x) => x * u), nz = S.noise;
  let head = F.head.add(S.ellipsoid(r3([.018, .05, .028]), h(.34, -.165, -.02), [0, 0, 6]).mirrorX(), .022 * u); // 大耳垂
  const neck = S.tube([[0, J.neck[1] - .07, -.02], [0, J.neck[1] + .02, -.012], [0, cy - .28 * u, 0]], [.06, .046, .046]); head = head.add(neck, .028);
  const cut = J.neck[1] - .05;

  // —— 僧衣上身：右衽交领，布厚，垂褶从肩往腰带里收
  const yN = J.neck[1], yB = J.spine[1] - .01, A = J.armL, El = J.foreL, W0 = J.handL, dF = v3.norm(v3.sub(W0, El)), pn = v3.norm([dF[1], -dF[0], 0]), al = (a, b, t, o = [0, 0, 0]) => v3.add(v3.mix(a, b, t), o);
  const torso = S.union(.06, S.ellipsoid([.142, .175, .112], [0, yN - .16, -.002], [-6, 0, 0]), S.ellipsoid([.132, .13, .106], [0, yB + .06, .002]), S.tube([[0, yN - .012, -.014], [.09, yN - .04, -.012], v3.add(A, [-.004, .004, 0])], [.05, .053, .06]).mirrorX(.03), S.tube([v3.add(A, [-.02, 0, 0]), al(A, El, .13), al(A, El, .28), al(A, El, .42)], [.054, .0595, .052, .044]).mirrorX());
  const slab = S.box([1.2, yN + .02 - yB + .03, .8], .004, [0, (yN + .02 + yB - .03) / 2, 0]);
  let robe = torso.inter(slab, .004).sub(S.tube([[0, yN - .06, -.02], [0, yN + .1, 0]], [.052, .08]), .008);
  // 交领：两条宽领沿，左压右，在胸下交叠进腰带
  const lapelL = [[.06, yN + .028, -.045], [.07, yN + .008, .015], [.058, yN - .06, .1], [.018, yN - .16, .14], [-.04, yB + .02, .14]], lapelR = lapelL.map(([x, y, z], i) => [-x * (i > 2 ? 1.0 : 1), y - .002, z - (i > 1 ? .012 : 0)]);
  const onT = (pts, o) => pts.map(([x, y, z], i) => { if (i < 2) return [x, y, z]; const p = torso.hit([x, y, .6], [0, 0, -1]); return p ? [p[0], p[1], p[2] + o] : [x, y, z]; });
  const cL = S.tube(onT(lapelL, .003), [[.007, .022], [.0075, .026], [.0085, .031], [.0085, .032], [.007, .03]], { up: [0, .25, 1], seg: 60 }), cR = S.tube(onT(lapelR, -.002), [[.007, .022], [.0075, .026], [.0085, .031], [.007, .031], [.006, .029]], { up: [0, .25, 1], seg: 60 });
  const back = S.tube([[.06, yN + .028, -.04], [.04, yN + .044, -.068], [0, yN + .05, -.076], [-.04, yN + .044, -.068], [-.06, yN + .028, -.04]], [[.007, .021]], { up: [0, 1, .1], seg: 40 });
  const collar = S.union(.004, cL, back).add(cR, .001);
  // 内领：再露一线旧蓝灰的中衣
  const inPts = (k) => [[k * .05, yN + .042, -.03], [k * .054, yN + .026, .022], [k * .04, yN - .03, .07], [k * .008, yN - .09, .105]];
  const inner = S.union(.002, S.tube(inPts(1), [[.006, .016]], { up: [0, .3, 1], seg: 40 }), S.tube(inPts(-1).map((p) => [p[0], p[1], p[2] - .006]), [[.006, .016]], { up: [0, .3, 1], seg: 40 }), S.tube([[.05, yN + .042, -.03], [0, yN + .062, -.062], [-.05, yN + .042, -.03]], [[.006, .016]], { up: [0, 1, 0], seg: 30 }));
  for (const [i, w] of [[0, .026], [1, .022], [2, .03]]) robe = robe.stroke2([[.13, yN - .075 - i * .036, .03], [.09, yN - .13 - i * .05, .09], [.045, yB + .05 - i * .012, .11]], w, -.008, { sharp: true }).stroke2([[.13, yN - .07 - i * .04, -.04], [.075, yN - .14 - i * .045, -.1], [.03, yB + .05, -.11]], w, -.007, { sharp: true });
  robe = robe.displace((x, y, z) => { const a = Math.atan2(x, z); return .0062 * sstep(yB + .13, yB + .01, y) * (Math.sin(a * 14 + 2.4 * nz(x * 8, y * 6, z * 8)) + .5 * Math.sin(a * 25 + 1)) + .0024 * nz(x * 16, y * 11, z * 16) * 2; }, .009);
  const robeS = robe.add(collar, .003).sub(S.tube([[0, yN - .05, -.02], [0, yN + .1, 0]], [.047, .055]), .004);

  // —— 腰间一条旧布绦，身前打个结
  const ring = Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2, p = robe.hit([Math.sin(a) * .6, yB, Math.cos(a) * .6], [-Math.sin(a), 0, -Math.cos(a)]) || [Math.sin(a) * .13, yB, Math.cos(a) * .11], l = Math.hypot(p[0], p[2]); return [p[0] * (1 + .004 / l), yB - .008 * Math.cos(a), p[2] * (1 + .004 / l)]; });
  const kx = -.03, kz = ring[0][2] + .006, belt = S.tube(ring, [[.009, .019]], { closed: true, seg: 96, up: [0, 1, 0] }).displace((x, y, z) => .0016 * Math.sin(y * 420 + 3 * nz(x * 20, y * 20, z * 20)), .003).add(S.ellipsoid([.021, .017, .014], [kx, yB - .01, kz + .004], [0, 0, 18]).displace((x, y, z) => .0018 * Math.sin(x * 260 + y * 150), .003), .006).add(S.tube([[kx, yB - .008, kz + .006], [kx - .04, yB + .014, kz + .008], [kx - .062, yB - .012, kz - .004], [kx - .012, yB - .014, kz + .008]], [[.005, .011]], { up: [0, .4, 1] }).add(S.tube([[kx, yB - .008, kz + .006], [kx + .035, yB + .01, kz + .01], [kx + .052, yB - .016, kz + .002], [kx + .01, yB - .014, kz + .01]], [[.005, .01]], { up: [0, .4, 1] }), .002), .004);
  const under = (x, y, z) => ({ hips: .4, spine: .6 });

  // —— 窄袖中衣（大袖里露出来的一截）与手
  const slv = S.tube([al(A, El, .55), El, al(El, W0, .5), al(El, W0, .93)], [.046, .043, .038, .033]).displace((x, y, z) => { const a = v3.dot(v3.sub([x, y, z], W0), dF); return .0024 * Math.sin(a * 170 + 2 * nz(x * 26, y * 26, z * 26)) * sstep(-.26, -.05, a); }, .004).sub(S.capsule(al(El, W0, .8), al(El, W0, 1.2), .027, .029), .002);
  const Hd = renshou({ W0, dir: dF, pn, kk: .06 * H, fat: .94 }), hands = Hd.hand.add(S.tube([al(El, W0, .7), al(El, W0, 1.0), al(El, W0, 1.1)], [.022, .0225, .024]), .011);

  // —— 腿：白布裹腿，圆口布鞋
  const Kn = J.shinL, Ft = J.footL, Lg = J.legL, f = (x, y, z) => [Ft[0] + x, y, Ft[2] + z];
  const legs = S.tube([al(Lg, Kn, .5), al(Lg, Kn, .85), al(Kn, Ft, .08), al(Kn, Ft, .35), al(Kn, Ft, .7), al(Kn, Ft, .96)], [.074, .064, .056, .057, .044, .036], { seg: 30 }).displace((x, y, z) => { const a = Math.atan2(x - Ft[0], z - Ft[2]); return y < Kn[1] - .03 ? .0022 * Math.sin(y * 165 + a * 1.0) : .004 * Math.sin(y * 90 + 2 * nz(x * 12, y * 12, z * 12)); }, .006);
  const shoe = S.tube([f(0, .036, -.048), f(.001, .046, .03), f(.004, .036, .115), f(.006, .03, .165)], [[.034, .032], [.037, .034], [.041, .027], [.028, .018]], { up: [0, 1, 0], seg: 28 }).inter(S.plane([0, -1, 0], -.012), .004).sub(S.capsule(f(0, .08, -.02), f(0, .085, .05), .029, .028), .006).add(S.tube([f(0, .045, -.062), f(.03, .058, -.02), f(.031, .06, .035), f(0, .066, .078), f(-.031, .06, .035), f(-.03, .058, -.02)], [.0045], { closed: true, seg: 40 }), .003);
  const sole = S.tube([f(0, .013, -.055), f(.002, .012, .04), f(.005, .012, .12), f(.006, .014, .172)], [[.036, .012], [.039, .012], [.043, .011], [.03, .01]], { up: [0, 1, 0], seg: 28 });
  const sock = S.tube([al(Kn, Ft, .85), f(0, .07, -.004), f(0, .05, .04)], [.034, .034, .03]);

  // —— 念珠：一串旧木珠，挂在领外，垂到胸口
  const bp = [[.084, yN + .012, .014], [.076, yN - .035, .08], [.05, yN - .105, .13], [.02, yN - .165, .14], [0, yN - .18, .142]], loop = [...bp, ...bp.slice(0, -1).reverse().map(([x, y, z]) => [-x, y, z]), [-.082, yN + .028, -.045], [-.052, yN + .034, -.086], [0, yN + .038, -.1], [.052, yN + .034, -.086], [.082, yN + .028, -.045]].map((p, i) => { if (p[2] < .05) return p; const q = robeS.hit([p[0], p[1], .6], [0, 0, -1]); return q ? [q[0], q[1], q[2] + .007] : p; });
  const bead = meshOf(S.ellipsoid([.0082, .0074, .0082]), { voxel: .0016, tris: 28 }), beads = merge(scatter(bead, along(loop, 64, { closed: true })), meshOf(S.union(.002, S.sphere(.0125, [0, 0, 0]), S.sphere(.007, [0, -.018, 0])).at(...v3.add(loop[4], [0, -.012, .004])), { voxel: .002, tris: 120 }));

  // —— 行囊：一只软塌塌的蓝灰布包袱，两角在胸前打结
  const pk = [0, yN - .19, -.235], pack = S.ellipsoid([.165, .115, .095], pk).add(S.ellipsoid([.12, .1, .085], [.03, yN - .27, -.225]), .05).add(S.capsule([-.14, yN - .1, -.24], [.14, yN - .1, -.24], .05, .05), .04).displace((x, y, z) => { const a = Math.atan2(y - pk[1], x), r = Math.hypot(x, y - pk[1]); return .008 * Math.sin(a * 9 + 2.5 * nz(x * 9, y * 9, z * 9)) * sstep(.02, .14, r) + .004 * nz(x * 18, y * 18, z * 18); }, .012);
  const pc = v3.add(pk, [.0, .03, -.088]), knot = S.union(.008, S.ellipsoid([.03, .024, .02], pc), S.tube([pc, v3.add(pc, [.06, .035, -.004]), v3.add(pc, [.085, .005, .012])], [[.012, .02], [.014, .03], [.003, .008]], { up: [0, 0, 1] }), S.tube([pc, v3.add(pc, [-.06, .03, -.004]), v3.add(pc, [-.09, -.012, .014])], [[.012, .02], [.014, .028], [.003, .008]], { up: [0, 0, 1] })).displace((x, y, z) => .002 * Math.sin(x * 210 + y * 120), .003);
  // 背带：右肩过来斜到左肋，压在衣服上
  const sp = [[-.1, yN - .06, -.16], [-.118, yN + .01, -.07], [-.122, yN + .0, .02], [-.085, yN - .07, .16], [.03, yN - .19, .2], [.1, yN - .26, .12], [.15, yN - .29, 0], [.12, yN - .27, -.13]].map((p) => { const c = [p[0] * .6, Math.min(p[1], yN - .1), -.004], d = v3.norm(v3.sub(p, c)); const q = robeS.hit(v3.add(c, d, .6), v3.mul(d, -1), .7); return q ? v3.add(q, d, .011) : p; });
  const sc = S.spline(sp, 80), strapAt = (t) => { const i = Math.min(79, Math.max(0, t * 79)), j = Math.floor(i), k = i - j, a = sc[j], b = sc[Math.min(79, j + 1)]; return a.map((x, q) => x + (b[q] - x) * k); };
  const strap = sheet((a, v) => { const P = strapAt(v), T = v3.norm(v3.sub(strapAt(Math.min(1, v + .02)), strapAt(Math.max(0, v - .02)))), o = torso.normal(P), sd = v3.norm(v3.cross(T, o)), w = (a - .5) * .042; return v3.add(v3.add(P, sd, w), o, .003 + .003 * Math.cos((a - .5) * 9)); }, { nu: 4, nv: 38, thick: .006 });

  const near = (d, w) => 1 - sstep(w * .7, w * 1.2, d), chestSkin = { bones: [...B.torso.slice(0, 4), 'clavL', 'clavR', 'armL', 'armR'] };
  return {
    H, joints: J, occluder: S.union(0, head, robeS, legs.mirrorX()), meta: { eyeR: F.er, heads, u, cy, cz, waist: ring, beltY: yB, knot: [kx, yB - .012, kz + .006], pack: pk, hat: h(0, .4, -.045), chin: h(0, -.44, .2) },
    parts: {
      head: { sdf: head.inter(S.plane([0, -1, 0], -cut), .002), voxel: .0013, tris: 8000, dense: [{ at: F.faceBox, tris: 2500 }, { at: F.eyeBox, tris: 3400 }], m1: F.m1, m2: F.m2, skin: { bones: ['head', 'neck', 'chest'], over: (x, y, z) => (y < cy - .45 * u ? null : F.skin(x, y, z)) } },
      ...F.parts,
      hands: { sdf: hands.mirrorX(), voxel: .0013, tris: 4000, skin: { bones: [...B.arms, ...B.hands] }, m2: (x, y, z) => { const p = [Math.abs(x), y, z]; return .3 * Math.max(...Hd.nails.map(([c, r]) => 1 - sstep(r * .8, r * 2.2, v3.dist(p, c)))); } },
      robe: { sdf: robeS, voxel: .0024, eps: .0016, tris: 4800, skin: chestSkin, m1: (x, y, z) => near(Math.abs(collar.d([x, y, z])), .004) },
      inner: { sdf: inner, voxel: .002, tris: 600, skin: { bones: ['neck', 'chest'] } }, cuff: { sdf: slv.mirrorX(), voxel: .0022, tris: 1000, skin: { bones: ['armL', 'armR', 'foreL', 'foreR', 'handL', 'handR'] } },
      belt: { sdf: belt, voxel: .0018, tris: 1300, skin: under },
      legs: { sdf: S.union(0, legs, sock).mirrorX(), voxel: .003, tris: 1500, skin: { bones: B.legs } }, shoes: { sdf: S.union(.001, shoe, sole).mirrorX(), voxel: .002, tris: 1400, skin: { bones: B.legs }, m2: (x, y, z) => (sole.d([Math.abs(x), y, z]) < .001 ? 1 : 0) },
      beads: { mesh: beads, skin: { from: 'robe' }, ao: { dist: .03 } },
      pack: { sdf: S.union(.004, pack, knot), voxel: .003, tris: 1700, skin: () => ({ chest: .85, spine: .15 }) }, strap: { mesh: strap, skin: { from: 'robe' } },
    },
  };
};
