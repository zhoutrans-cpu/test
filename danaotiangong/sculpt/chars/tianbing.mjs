// 天兵。1.95 米，瘦长，整齐得不像人。群演低模：身体、盔缨、眼光、长戟四块合计 ≤2500 面，由 src/cast/tianbing.js 用 InstancedMesh 成百上千地画。
// 遮罩（身体）：m1 = 泥金包边；m2 ≥.9 = 盔里的黑，.5 = 皮革/衬里。长戟绑在 tail8 上：这根骨头在群演里不用，演员层把握戟矩阵写进去。
import { humanoid } from '../../src/lib/skeleton.js';
import * as S from '../lib/sdf.mjs';
import { B, tubeMesh, meshOf, merge } from '../lib/mesh.mjs';
const { v3, sstep, clamp } = S;
export default () => {
  const H = 1.95, heads = 7.6, u = H / heads, J = humanoid({ H, heads, leg: .52, shoulder: .118, hip: .046, arm: .385 }), cy = H - u * .5, h = (x, y, z) => [x * u, cy + y * u, z * u];
  const A = J.armL, El = J.foreL, W0 = J.handL, dU = v3.norm(v3.sub(El, A)), dF = v3.norm(v3.sub(W0, El)), al = (a, b, t, o = [0, 0, 0]) => v3.add(v3.mix(a, b, t), o), L = J.legL, K = J.shinL, Ft = J.footL, f = (x, y, z) => [Ft[0] + x, y, Ft[2] + z];
  // 盔：高而尖的钵形，帽檐一道金箍，护颈三叠外撇；脸的位置是一口井
  const bowl = S.lathe([[.0, .8], [.035, .72], [.06, .64], [.2, .56], [.36, .36], [.41, .1], [.4, .02]].map(([a, b]) => [a * u, b * u]), { smooth: true }).add(S.cylinder(.4 * u, .1 * u, .01), .02).at(0, cy, -.02 * u);
  const nape = S.lathe([[.36, .06], [.42, -.1], [.52, -.32], [.62, -.55], [.57, -.56], [.44, -.3], [.34, -.1], [.3, .05]].map(([a, b]) => [a * u, b * u]), {}).at(0, cy, -.02 * u);
  const faceHole = S.box([.46 * u, .66 * u, .6 * u], .05 * u, h(0, -.17, .42)), inner = S.ellipsoid([.33 * u, .42 * u, .33 * u], h(0, -.06, -.01));
  const brim = S.tube(Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return h(Math.sin(a) * .42, .1 + .05 * Math.cos(a), Math.cos(a) * .43 - .02); }), [[.022 * u, .05 * u]], { closed: true, seg: 28, up: [0, 1, 0] }), horn = S.tube([h(0, .13, .42), h(0, .26, .46), h(0, .4, .4)], [[.05 * u, .02 * u], [.045 * u, .018 * u], [.004 * u, .004 * u]], { up: [1, 0, 0] });
  const cheek = S.box([.05 * u, .36 * u, .34 * u], .02 * u).rot(0, 12, 0).at(h(.32, -.16, .13)).mirrorX();
  const helm = S.union(.012, bowl, nape).sub(faceHole, .008).sub(inner, .004).add(cheek, .006).add(S.union(.002, brim, horn), .003), voidB = S.ellipsoid([.3 * u, .4 * u, .27 * u], h(0, -.08, -.03));
  // 身：上宽下窄的甲，直筒战裙到小腿
  const chest = S.union(.03, S.ellipsoid([.175, .2, .125], [0, 1.43, 0]), S.ellipsoid([.125, .16, .1], [0, 1.2, 0]), S.box([.34, .07, .15], .03, [0, 1.575, -.01])), belt = S.tube(Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return [Math.sin(a) * .145, 1.1, Math.cos(a) * .118]; }), [[.012, .032]], { closed: true, seg: 20, up: [0, 1, 0] });
  const skirt = S.lathe([[0, 1.12], [.135, 1.12], [.165, .95], [.2, .7], [.232, .47], [.195, .465], [0, .56]], {}), skS = skirt.sub(S.box([.012, .7, .2], .002, [0, .7, .2]), .004).sub(S.box([.2, .7, .012], .002, [.24, .7, .02]).mirrorX(), .004);
  const paul = S.ellipsoid([.088, .075, .1], v3.add(A, dU, .012)).inter(S.plane(dU, v3.dot(v3.add(A, dU, .055), dU)), .004).add(S.ellipsoid([.076, .076, .088], v3.add(A, dU, .075)).inter(S.plane(dU, v3.dot(v3.add(A, dU, .12), dU)), .004), .002);
  const arm = S.tube([al(A, El, .2), El, al(El, W0, .3), al(El, W0, .95)], [.05, .042, .05, .034], { seg: 14 }), fist = S.tube([al(El, W0, .95), al(El, W0, 1.12), al(El, W0, 1.26)], [[.03, .026], [.045, .034], [.034, .03]], { up: [0, 0, 1] });
  const leg = S.tube([al(L, K, .3), al(K, Ft, 0), al(K, Ft, .3), al(K, Ft, .85)], [.075, .062, .064, .045], { seg: 14 }), foot = S.tube([f(0, .05, -.05), f(0, .055, .03), f(.004, .04, .13), f(.006, .03, .19)], [[.045, .05], [.047, .055], [.045, .038], [.022, .022]], { up: [0, 1, 0] }).inter(S.plane([0, -1, 0], 0), .003);
  const body = S.union(.004, chest, belt, skS, S.lathe([[0, 1.56], [.165, 1.585], [.125, 1.645], [.096, 1.7], [.088, 1.76], [0, 1.77]], { smooth: true }), S.union(.006, paul, arm, fist).mirrorX(), S.union(.01, leg, foot).mirrorX(), helm).add(voidB, 0);
  
  const m1 = (x, y, z) => { const ax = Math.abs(x), p = [ax, y, z]; if (brim.d(p) < .002 || horn.d(p) < .002 || belt.d(p) < .0015) return 1; if (y > cy - .6 * u) return Math.abs(y - (cy - .53 * u)) < .013 && Math.hypot(x, z) > .5 * u ? 1 : 0; return 0; };
  const m2 = (x, y, z) => { const p = [x, y, z]; if (y > cy - .62 * u && z > -.2 * u && Math.abs(x) < .27 * u && (voidB.d(p) < .003 || inner.d(p) < .006) && y < cy + .1 * u) return 1; if (y < .3 || (y > 1.63 && y < cy - .3 * u && Math.hypot(x, z) < .14)) return .5; return 0; };
  const skin = (x, y, z) => { const s = x > 0 ? 'L' : 'R', ax = Math.abs(x); if (y > cy - .6 * u && ax < .7 * u) return { head: 1 }; if (ax > (y > 1.32 ? .185 : .25) && y > .6) { const p = [ax, y, z], d = v3.dot(v3.sub(p, El), dF), k = sstep(-.05, .05, d), e = v3.dot(v3.sub(p, W0), dF), q = sstep(-.02, .02, e), a = sstep(-.05, .06, v3.dot(v3.sub(p, A), dU)); return { ['clav' + s]: (1 - k) * (1 - a), ['arm' + s]: (1 - k) * a, ['fore' + s]: k * (1 - q), ['hand' + s]: k * q }; } if (y > 1.09) { const k = sstep(1.1, 1.36, y); return { chest: k, spine: (1 - k) * .8, hips: (1 - k) * .2 }; }
    if (y > .46 && Math.hypot(x, z) > .125) { const k = clamp((1.08 - y) / .6) * .62, b = clamp(.5 + x * 5); return { hips: 1 - k, legL: k * b, legR: k * (1 - b) }; } const kn = sstep(K[1] + .05, K[1] - .05, y), ft = sstep(.13, .07, y); return { ['leg' + s]: 1 - kn, ['shin' + s]: kn * (1 - ft), ['foot' + s]: ft }; };
  const crownP = h(0, .78, -.02), plume = merge(...[0, 1, 2, 3].map((i) => { const a = (i / 4) * Math.PI * 2 + .5, c = Math.sin(a) * .1, s = Math.cos(a) * .1; return tubeMesh([crownP, h(c * .7, 1.06, s * .7 - .05), h(c * 1.5, 1.2, s * 1.4 - .22), h(c * 1.9, 1.02, s * 1.4 - .48), h(c * 1.7, .62, s - .68)], [[.03 * u, .03 * u], [.09 * u, .07 * u], [.12 * u, .09 * u], [.1 * u, .07 * u], [.004 * u, .004 * u]], { seg: 6, rad: 5 }); }));
  const eyes = merge(...[1, -1].map((m) => meshOf(S.ellipsoid([.042 * u, .016 * u, .014 * u], h(m * .115, -.03, .235), [0, 0, m * 9]), { voxel: .0022, tris: 22 })));
  const DL = 2.6, by = DL / 2 - .42, ji = merge(tubeMesh([[0, -DL / 2, 0], [0, by + .02, 0]], [.014, .014], { seg: 2, rad: 6 }), meshOf(S.extrude([[-.012, 0], [-.026, .07], [-.02, .28], [0, .42], [.02, .28], [.026, .07], [.012, 0]], .012, {}).at(0, by, 0), { voxel: .004, tris: 60, crease: 30 }), meshOf(S.extrude([[.05, -.02], [.115, .02], [.135, .1], [.115, .18], [.05, .22], [.082, .1]], .009, {}).add(S.box([.1, .014, .009], .001, [.045, .05, 0])).add(S.box([.1, .014, .009], .001, [.045, .15, 0])).at(0, by, 0), { voxel: .004, tris: 130, crease: 30 }), meshOf(S.ellipsoid([.03, .045, .03], [0, by - .02, 0]), { voxel: .006, tris: 40 }));
  return { H, joints: J, meta: { heads, ji: DL }, occluder: body, parts: {
    body: { sdf: body, voxel: .006, tris: 1840, dense: [{ at: (x, y) => (y > cy - .5 * u ? 1 : 0), tris: 560 }, { at: (x, y) => (Math.abs(x) > .3 ? 1 : 0), tris: 260 }], skin, m1, m2, nw: .05 },
    plume: { mesh: plume, skin: 'head', ao: false, occlude: false }, eyes: { mesh: eyes, skin: 'head', ao: false, occlude: false }, ji: { mesh: ji, skin: 'tail8', ao: false, occlude: false, m2: (x, y, z) => (y < by - .06 ? 1 : 0) },
  } };
};
