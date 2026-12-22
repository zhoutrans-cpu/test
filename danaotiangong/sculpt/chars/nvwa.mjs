// 女娲：只看剪影与光，所以雕的是轮廓——云髻、额鼻唇颏的侧脸线、长颈、溜肩、束腰；腰以下由程序接一条蛇尾（见 src/cast/nvwa.js）。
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
    eye: [.138, .0, .222], er: .084, lid: .0115, ap: { wi: .92, wo: 1.0, ci: -.2, co: .0, up: -.12, lo: -.36, pk: .08 }, socket: -.020, foldH: .36, fold: .005, bag: .002,
    brow: [[.045, .112, .318], [.11, .130, .312], [.19, .125, .268], [.255, .080, .18]], browR: [.013, .019, .021, .016], browIn: [[.04, .085, .356], [.1, .125, .345], [.19, .138, .3], [.27, .095, .22]], browW: [.006, .008, .007, .003], brows: 0,
    nose: [[0, .08, .33, .017], [0, .005, .352, .0165], [0, -.075, .394, .019], [0, -.138, .428, .0245]], ala: [[.0195, .019, .028], [.027, -.155, .392]], nostril: [[.007, .005, .012], [.016, -.17, .4]], mouth: { y: -.275, w: .092, z: .374, curve: .017, up: .0165, lo: .021, bow: .02, gap: .001 }, ear: [.292, -.03, -.03, .86] } });
  const h = F.h, r3 = (a) => a.map((x) => x * u); let head = F.head.push2(h(.062, .03, .33), r3([.035, .05, .06]), .011 * u).add(S.sphere(F.er * .985, F.E).mirrorX(), .002 * u); // 鼻根两侧的小坑填平：她不皱眉
  // 鼻侧壁：鼻梁那根管与脸颊之间要填实，否则侧看鼻翼上方会透出一个洞
  head = head.add(S.tube([h(0, -.02, .315), h(0, -.09, .345), h(0, -.15, .368)], [.024 * u, .038 * u, .046 * u]), .034 * u);
  // —— 发：额上中分，往后拢到脑后
  const line = (x, y, z) => { const X = Math.abs(x) / u, Y = (y - cy) / u, Z = z / u, fr = .315 + .06 * Math.exp(-((X / .05) ** 2)) - .17 * sstep(.05, .30, X) - .12 * sstep(.25, .33, X) + .012 * S.noise(x * 60, y * 60, z * 60), bk = sstep(-.10, -.26, Z); return fr * (1 - bk) - .26 * bk - Y; }; // 鬓发从耳朵上沿往后掠，露出半只耳朵和后颈
  // 丝流：四面的发都往脑后那只髻收拢（像地球仪的经线收向一极）。正面看是往后梳的顺丝，侧面看是一把往后上方掠的弧；沟很浅，疏密不匀
  const comb = (x, y, z) => { const X = x / u, Y = (y - cy) / u - .08, Z = z / u + .07, ax = Y * .69 - Z * .725, fw = Y * .725 + Z * .69, lon = Math.atan2(X, fw) + .05 * S.noise(x * 16, y * 16, z * 16), far = sstep(.08, .24, Math.hypot(X, fw)), n = .5 + .5 * S.noise(lon * 4.2, ax * 1.4, 3); return -u * far * (.0070 * Math.abs(Math.sin(lon * 9 + 2.2 * n)) ** 9 * (.3 + .9 * n) + .0034 * Math.abs(S.noise(lon * 17, ax * 1.8, 7)) + .0018 * Math.abs(S.noise(lon * 41, ax * 2.6, 11))); };
  const cap = S.ellipsoid(r3([.346, .395, .43]), h(0, .130, -.07)).add(S.ellipsoid(r3([.27, .24, .24]), h(0, -.05, -.22)), .1 * u);
  // 额前往后松松地起一点势，两鬓微微蓬着：贴着额头长出来，没有帽檐
  const wave = S.union(.16 * u, S.ellipsoid(r3([.25, .13, .20]), h(0, .40, .02)), S.ellipsoid(r3([.09, .16, .20]), h(.285, .14, -.10)).mirrorX());
  // 云髻：坐在脑后偏上，一团推着一团，像夏天的积云；没有环，没有簪。长发从它底下散成星河
  const yun = S.union(.085 * u, S.ellipsoid(r3([.215, .205, .215]), h(0, .47, -.47)), S.ellipsoid(r3([.155, .145, .155]), h(.01, .655, -.575)), S.ellipsoid(r3([.150, .135, .150]), h(-.01, .43, -.69)));
  // 髻上的丝顺着每一团打着旋
  const swirl = (x, y, z) => { const X = x / u, Y = (y - cy) / u, Z = z / u; let f = 0, W = 1e-4; for (const [y1, z1, r, d] of [[.48, -.46, .20, 1], [.67, -.58, .15, -1], [.43, -.71, .15, 1]]) { const q = Math.hypot(Y - y1, Z - z1), w = Math.exp(-((Math.hypot(q, X * .5) / r) ** 2)), an = Math.atan2(Y - y1, Z - z1), ph = an * d + q * 20 + X * 6 + .8 * S.noise(x * 20, y * 20, z * 20); f += w * (Math.abs(Math.sin(ph)) ** 9 + .45 * Math.abs(Math.sin(ph * 3 + 1)) ** 5); W += w; } return -.0085 * u * f / W * Math.min(1, W * 1.6); };
  let hair = cap.add(wave, .12 * u).inter(S.custom((x, y, z) => line(x, y, z) * u * .7, [[-1, 0, -1], [1, 3, 1]]), .045 * u).displace(comb, .013 * u);
  hair = hair.add(yun.displace(swirl, .013 * u), .10 * u);
  const hairS = hair;
  // —— 身：颈、溜肩、束腰
  const N = J.neck, sh = J.armL, C = J.chest, Hp = J.hips, A = J.armL, E = J.foreL, W = J.handL;
  let body = S.tube([[0, N[1] - .05, -.022], [0, N[1] + .02, -.014], [0, cy - .3 * u, .0]], [.056, .043, .045]);
  body = body.add(S.tube([[0, N[1] - .012, -.026], [A[0] * .55, N[1] - .036, -.022], [A[0] * .98, A[1] + .004, -.012]], [.042, .036, .040]).mirrorX(.03), .05);
  const torso = S.tube([[0, N[1] - .07, -.01], [0, C[1] + .05, -.006], [0, C[1] - .05, .0], [0, J.spine[1] - .01, .004], [0, Hp[1] + .0, -.006], [0, Hp[1] - .10, -.012]], [[.105, .07], [.132, .088], [.114, .082], [.093, .07], [.138, .102], [.150, .112]], { up: [0, 0, -1] });
  body = body.add(torso, .05).add(S.ellipsoid([.058, .056, .046], [.05, C[1] + .014, .052]).mirrorX(.07), .07);
  body = body.stroke2([[.012, N[1] - .045, .03], [.06, N[1] - .038, .03], [A[0] * .85, A[1] + .024, .014]], .012, .0045, { taper: .3 }); // 锁骨
  const arm = S.tube([[A[0] - .012, A[1] - .002, A[2]], [A[0] + .05, A[1] - .06, A[2]], [(A[0] + E[0]) / 2, (A[1] + E[1]) / 2, A[2]], E, [E[0] * .62 + W[0] * .38, E[1] * .62 + W[1] * .38, E[2] * .62 + W[2] * .38 - .002], W, [W[0] * 1.04 - E[0] * .04, W[1] * 1.04 - E[1] * .04, W[2]]], [.043, .041, .036, .031, .032, [.0275, .021], [.027, .021]]);
  body = body.add(arm.mirrorX(), .03);
  // 腕钏不雕：前臂后半截由巨掌自带，接缝上的金臂钏在 src/cast/nvwa.js 里做
  // 裹身的云衣：几道自肩斜到腰的褶，与一道抹胸的沿
  for (let i = 0; i < 7; i++) { const k = i / 6; body = body.stroke([[.125 - .02 * k, C[1] + .075 - .10 * k, .05], [.05, C[1] + .02 - .115 * k, .11], [-.04, C[1] - .035 - .10 * k, .11], [-.115, J.spine[1] + .045 - .05 * k, .04]], .0075, i % 2 ? -.005 : .006, { taper: .4 }); }
  const sash = S.tube([[-.1, J.spine[1] + .018, .0], [-.06, J.spine[1] + .004, .062], [0, J.spine[1] - .004, .078], [.06, J.spine[1] + .004, .062], [.1, J.spine[1] + .018, .0], [.05, J.spine[1] + .03, -.062], [-.05, J.spine[1] + .03, -.062]], [[.02, .01]], { up: [0, 0, 1], closed: true });
  body = body.add(sash, .006);
    const all = head.add(body, .02).add(hairS, .003), hd = (x, y, z) => (hairS.d([x, y, z]) < .0025 ? 1 : 0), face = (x, y, z) => (z > .1 * u && y > cy - .47 * u && y < cy + .32 * u && Math.abs(x) < .27 * u ? 1 : 0);
  const arms = ['clavL', 'armL', 'foreL', 'handL', 'clavR', 'armR', 'foreR', 'handR'];
  const cut = N[1] + .008, nk = (x, y) => (Math.abs(x) < .075 ? sstep(N[1] - .04, N[1] - .004, y) : 0);
  return { H, joints: J, meta: { u, cy, wristR: .027 }, parts: {
    head: { sdf: all.inter(S.plane([0, -1, 0], -cut), .0), voxel: fast ? .0021 : .00105, tris: fast ? 20000 : 52000, dense: [{ at: face, tris: 30000 }], m1: hd, m2: (x, y, z) => sstep(-.02 * u, .16 * u, z) * sstep(cy - .54 * u, cy - .42 * u, y) * sstep(.33 * u, .20 * u, Math.abs(x)) * (1 - hd(x, y, z)), ao: { dist: .08 }, skin: (x, y) => { const k = sstep(cy - .62 * u, cy - .40 * u, y); return { head: k, neck: 1 - k }; } },
    body: { sdf: all.inter(S.plane([0, 1, 0], cut + .003), .0), voxel: fast ? .0036 : .0024, tris: 18000, m1: () => 0, ao: { dist: .12 }, skin: { bones: ['hips', 'spine', 'chest', 'neck', ...arms], over: (x, y) => ({ neck: nk(x, y) }) } } } };
};
