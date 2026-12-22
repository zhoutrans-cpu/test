// 女娲：只看剪影与光，所以雕的是轮廓——高髻、额鼻唇颏的侧脸线、长颈、溜肩、束腰；腰以下由程序接一条蛇尾（见 src/cast/nvwa.js）。
// 手不在这里雕：腕上接的是巨掌本尊（foshou）。遮罩：m1 = 头发，m2 = 脸（让星石的光更柔地落上去）。
import { humanoid } from '../../src/lib/skeleton.js';
import * as S from '../lib/sdf.mjs';
import { renlian } from './_renlian.mjs';
const { sstep, clamp } = S;
export default ({ fast } = {}) => {
  const H = 1.76, heads = 7.7, u = H / heads, J = humanoid({ H, heads, leg: .5, shoulder: .102, hip: .05, arm: .40 }), cy = H - u * .5;
  const F = renlian({ J, u, cy, cz: 0, fast, P: {
    skull: [[.325, .37, .4], [0, .125, -.055]], mid: [[.262, .32, .285], [0, -.09, .07]], max: [[.112, .14, .09], [.098, -.13, .245]], cheek: .012, hollow: -.002, temple: 0,
    jaw: [[.236, -.1, -.03, .045], [.18, -.27, .04, .045], [.10, -.395, .19, .036], [0, -.428, .25, .038]], chin: [[.044, .044, .05], [0, -.42, .285]],
    eye: [.138, .0, .222], er: .084, lid: .0115, ap: { wi: .92, wo: 1.0, ci: -.2, co: .0, up: -.12, lo: -.36, pk: .08 }, socket: -.026, foldH: .36, fold: .005, bag: .002,
    brow: [[.04, .085, .325], [.11, .125, .315], [.19, .13, .268], [.255, .09, .18]], browR: [.018, .022, .022, .016], browIn: [[.04, .085, .356], [.1, .125, .345], [.19, .138, .3], [.27, .095, .22]], browW: [.006, .008, .007, .003], brows: 0,
    nose: [[0, .08, .33, .017], [0, .005, .352, .0165], [0, -.075, .394, .019], [0, -.138, .428, .0245]], ala: [[.0195, .019, .028], [.027, -.155, .392]], nostril: [[.007, .005, .012], [.016, -.17, .4]], mouth: { y: -.275, w: .086, z: .378, curve: .008, up: .0165, lo: .021, bow: .02, gap: .001 }, ear: [.292, -.03, -.03, .86] } });
  const h = F.h, r3 = (a) => a.map((x) => x * u); let head = F.head.add(S.sphere(F.er * .985, F.E).mirrorX(), .002 * u);
  // —— 发：额上中分、往后拢成高髻（双环），耳前垂一绺
  const line = (x, y, z) => { const X = Math.abs(x) / u, Y = (y - cy) / u, Z = (z - 0) / u; return .315 - .06 * Math.exp(-((X / .05) ** 2)) * -1 - .20 * sstep(.05, .30, X) - .30 * sstep(.24, .33, X) - .9 * sstep(.05, -.12, Z) - Y; };
  const comb = (x, y, z) => { const a = Math.atan2(x, (y - cy) * .8 + .15 * u); return .006 * u * (Math.sin(a * 40 + 2 * S.noise(x * 40, y * 40, z * 40)) * .6 + Math.sin(a * 17 + 1) * .6); };
  let hair = S.ellipsoid(r3([.352, .40, .435]), h(0, .135, -.07)).add(S.ellipsoid(r3([.30, .27, .24]), h(0, -.08, -.2)), .1 * u).displace(comb, .008 * u).inter(S.custom((x, y, z) => line(x, y, z) * u * .7, [[-1, 0, -1], [1, 3, 1]]), .02 * u);
  // 灵蛇髻：一股粗发拔起来，往后盘成一环，梢头收回脑后
  const coil = S.tube([h(0, .40, -.06), h(.01, .60, -.03), h(.015, .78, -.10), h(.01, .86, -.26), h(0, .80, -.43), h(-.01, .63, -.53), h(-.01, .44, -.52), h(0, .30, -.44)], [.15 * u, .125 * u, .112 * u, .108 * u, .102 * u, .095 * u, .085 * u, .07 * u]).displace((x, y, z) => .004 * u * Math.sin((y * .8 - z) * 190 + x * 90), .005 * u);
  hair = hair.add(S.ellipsoid(r3([.19, .10, .2]), h(0, .47, -.12)), .06 * u).add(coil, .05 * u);
  const pin = S.tube([h(-.36, .50, -.12), h(0, .545, -.12), h(.36, .50, -.12)], [.012 * u, .017 * u, .012 * u]).add(S.union(0, S.sphere(.035 * u, h(.37, .5, -.12)), S.sphere(.035 * u, h(-.37, .5, -.12))), .004);
  const lock = S.tube([h(.262, .16, .12), h(.292, -.05, .115), h(.284, -.26, .10), h(.262, -.46, .10), h(.27, -.66, .11)], [.022 * u, .02 * u, .018 * u, .014 * u, .008 * u]).mirrorX();
  const hairS = hair.add(pin, .004).add(lock, .012 * u);
  // —— 身：颈、溜肩、束腰
  const N = J.neck, sh = J.armL, C = J.chest, Hp = J.hips, A = J.armL, E = J.foreL, W = J.handL;
  let body = S.tube([[0, N[1] - .05, -.022], [0, N[1] + .02, -.014], [0, cy - .3 * u, .0]], [.056, .043, .045]);
  body = body.add(S.tube([[0, N[1] - .012, -.026], [A[0] * .55, N[1] - .036, -.022], [A[0] * .98, A[1] + .004, -.012]], [.042, .036, .040]).mirrorX(.03), .05);
  const torso = S.tube([[0, N[1] - .07, -.01], [0, C[1] + .05, -.006], [0, C[1] - .05, .0], [0, J.spine[1] - .01, .004], [0, Hp[1] + .0, -.006], [0, Hp[1] - .10, -.012]], [[.105, .07], [.132, .088], [.114, .082], [.093, .07], [.138, .102], [.150, .112]], { up: [0, 0, -1] });
  body = body.add(torso, .05).add(S.ellipsoid([.058, .056, .046], [.05, C[1] + .014, .052]).mirrorX(.07), .07);
  body = body.stroke2([[.012, N[1] - .045, .03], [.06, N[1] - .038, .03], [A[0] * .85, A[1] + .024, .014]], .012, .0045, { taper: .3 }); // 锁骨
  const arm = S.tube([[A[0] - .012, A[1] - .002, A[2]], [A[0] + .05, A[1] - .06, A[2]], [(A[0] + E[0]) / 2, (A[1] + E[1]) / 2, A[2]], E, [E[0] * .62 + W[0] * .38, E[1] * .62 + W[1] * .38, E[2] * .62 + W[2] * .38 - .002], W, [W[0] * 1.04 - E[0] * .04, W[1] * 1.04 - E[1] * .04, W[2]]], [.043, .041, .036, .031, .032, [.0275, .021], [.027, .021]]);
  body = body.add(arm.mirrorX(), .03);
  // 腕钏：两道细箍夹一道宽箍，也正好遮住与巨掌相接的地方
  const at = (t) => E.map((q, i) => q + (W[i] - q) * t), ring = (a, b, r) => S.tube([at(a), at(b)], r), cuff = S.union(.004, ring(.80, .90, .0385), ring(.765, .78, .0405), ring(.925, .94, .0385)).displace((x, y, z) => .0012 * Math.sin(Math.atan2(z - E[2], y + x) * 18 + y * 120), .002).mirrorX();
  body = body.add(cuff, .003);
  // 裹身的云衣：几道自肩斜到腰的褶，与一道抹胸的沿
  for (let i = 0; i < 7; i++) { const k = i / 6; body = body.stroke([[.125 - .02 * k, C[1] + .075 - .10 * k, .05], [.05, C[1] + .02 - .115 * k, .11], [-.04, C[1] - .035 - .10 * k, .11], [-.115, J.spine[1] + .045 - .05 * k, .04]], .0075, i % 2 ? -.005 : .006, { taper: .4 }); }
  const sash = S.tube([[-.1, J.spine[1] + .018, .0], [-.06, J.spine[1] + .004, .062], [0, J.spine[1] - .004, .078], [.06, J.spine[1] + .004, .062], [.1, J.spine[1] + .018, .0], [.05, J.spine[1] + .03, -.062], [-.05, J.spine[1] + .03, -.062]], [[.02, .01]], { up: [0, 0, 1], closed: true });
  body = body.add(sash, .006);
    const all = head.add(body, .02).add(hairS, .003), hd = (x, y, z) => (hairS.d([x, y, z]) < .0025 ? 1 : 0), face = (x, y, z) => (z > .1 * u && y > cy - .47 * u && y < cy + .32 * u && Math.abs(x) < .27 * u ? 1 : 0);
  const arms = ['clavL', 'armL', 'foreL', 'handL', 'clavR', 'armR', 'foreR', 'handR'];
  const cut = N[1] + .008, nk = (x, y) => (Math.abs(x) < .075 ? sstep(N[1] - .04, N[1] - .004, y) : 0);
  return { H, joints: J, meta: { u, cy, wristR: .027 }, parts: {
    head: { sdf: all.inter(S.plane([0, -1, 0], -cut), .0), voxel: fast ? .0021 : .00125, tris: fast ? 20000 : 26000, dense: [{ at: face, tris: 9000 }], m1: hd, m2: (x, y, z) => face(x, y, z) * (1 - hd(x, y, z)), ao: { dist: .08 }, skin: (x, y) => { const k = sstep(cy - .62 * u, cy - .40 * u, y); return { head: k, neck: 1 - k }; } },
    body: { sdf: all.inter(S.plane([0, 1, 0], cut + .003), .0), voxel: fast ? .0036 : .0024, tris: 18000, m1: (x, y, z) => (cuff.d([x, y, z]) < .0015 ? .5 : 0), ao: { dist: .12 }, skin: { bones: ['hips', 'spine', 'chest', 'neck', ...arms], over: (x, y) => ({ neck: nk(x, y) }) } } } };
};
