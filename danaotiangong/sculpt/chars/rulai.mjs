// 如来的脸：只当“星尘落在哪里”的底稿用，不直接当皮肤看。单位：头高 = 1，头心在原点，脸朝 +Z。
// 相貌取唐像：面如满月、眉如新月直接鼻梁、垂目细长、鼻直、唇小而丰、耳垂及肩。
// 遮罩：m1 = 画龙点睛的线（眉、眼缝、鼻翼、唇线、白毫、耳廓），星尘在这里最密；m2 = 上眼睑活动区（着色器里上下挪，就是眼微开微合）。
import * as S from '../lib/sdf.mjs';
import { renlian } from './_renlian.mjs';
const { sstep, clamp } = S;
export default ({ fast } = {}) => {
  const J = { root: [0, -1, 0], hips: [0, -1, 0], spine: [0, -.9, 0], chest: [0, -.8, 0], neck: [0, -.5, -.05], head: [0, -.3, 0] };
  const F = renlian({ J, u: 1, cy: 0, cz: 0, fast, P: {
    skull: [[.365, .37, .4], [0, .125, -.055]], mid: [[.322, .35, .3], [0, -.09, .06]], max: [[.14, .16, .1], [.125, -.15, .232]], cheek: .012, hollow: .012, temple: .004,
    jaw: [[.29, -.1, -.03, .06], [.262, -.27, .02, .075], [.17, -.395, .15, .06], [0, -.432, .235, .058]], chin: [[.062, .052, .058], [0, -.418, .285]],
    eye: [.148, .0, .232], er: .098, lid: .013, ap: { wi: .98, wo: 1.12, ci: -.18, co: .06, up: -.10, lo: -.34, pk: .08 }, socket: -.02, foldH: .34, fold: .006, bag: .003,
    brow: [[.034, .07, .335], [.11, .15, .322], [.2, .155, .27], [.275, .1, .175]], browR: [.022, .026, .026, .018], browIn: [[.03, .045, .37], [.1, .152, .355], [.19, .176, .31], [.285, .105, .215]], browW: [.010, .012, .011, .005], brows: 0,
    nose: [[0, .085, .335, .020], [0, .005, .362, .0205], [0, -.075, .398, .024], [0, -.142, .43, .032]], ala: [[.026, .024, .034], [.036, -.16, .39]], mouth: { y: -.275, w: .092, z: .382, curve: .012, up: .0185, lo: .0245, bow: .02, gap: .0014 }, ear: null } });
  let s = F.head.add(S.sphere(F.er * .985, F.E).mirrorX(), .002);
  // 眉：一道凸棱，从鼻梁两侧一笔挑上去
  s = s.stroke2(F.P.browIn, .016, .009, { taper: .4 });
  // 白毫、三道颈纹、肩
  s = s.add(S.sphere(.021, [0, .165, .345]), .01);
  s = s.add(S.tube([[0, -.80, -.08], [0, -.62, -.05], [0, -.34, .0]], [[.235, .21], [.2, .185], [.215, .19]]), .07).add(S.tube([[.0, -.86, -.08], [.34, -.90, -.10], [.66, -1.05, -.12], [.86, -1.3, -.12]], [.24, .21, .2, .19]).mirrorX(.1), .16);
  for (const [y, z] of [[-.55, .135], [-.64, .13]]) s = s.stroke2([[0, y - .012, z], [.1, y, z - .025], [.19, y + .035, z - .10]], .016, -.010, { taper: .4 });
  s = s.stroke2([[0, -.488, .235], [.09, -.468, .215], [.17, -.41, .165]], .02, -.009, { taper: .5 }); // 双下巴
  // 耳：长，垂到下颌以下
  const eo = [[-.03, -.37], [.028, -.375], [.05, -.31], [.048, -.2], [.075, -.08], [.098, .04], [.085, .13], [.03, .165], [-.03, .13], [-.05, .02], [-.045, -.16], [-.052, -.29]];
  let ear = S.extrude(eo, .05, { smooth: true, round: .02, curve: -.2 }); ear = ear.sub(S.extrude([[-.012, -.12], [.03, -.08], [.062, .03], [.052, .105], [.012, .125], [-.018, .08], [-.022, -.02]], .05, { smooth: true, round: .012 }).at(0, 0, .034), .016).sub(S.extrude([[-.012, -.33], [.012, -.33], [.016, -.24], [-.008, -.23]], .2, { smooth: true, round: .006 }), .006);
  s = s.add(ear.rot(0, 62, 0).rot(-6, 0, -3).at(.352, -.01, -.035).mirrorX(), .016);
  // 发：螺髻，一粒一粒；顶上肉髻
  const N = fast ? 150 : 190, curls = []; for (let i = 0; i < N; i++) { const f = (i + .5) / N, y = 1 - 1.25 * f, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996; curls.push([.392 * r * Math.cos(a), .14 + .42 * y, -.06 + .432 * r * Math.sin(a)]); }
  const line = (x, y, z) => .262 + .03 * Math.cos(x * 9) - 1.35 * Math.max(0, Math.abs(x) - .24) - 1.2 * Math.max(0, -z + .12) * (z < .12 ? 1 : 0);
  const hair = curls.filter(([x, y, z]) => y > line(x, y, z) && !(z < -.1 && y < -.3)), ush = []; for (let i = 0; i < 46; i++) { const f = (i + .5) / 46, y = 1 - .95 * f, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996; ush.push([.175 * r * Math.cos(a), .53 + .165 * y, -.09 + .185 * r * Math.sin(a)]); }
  let hs = S.ellipsoid([.375, .405, .415], [0, .14, -.06]).inter(S.custom((x, y, z) => (line(x, y, z) - y) * .6, [[-1, -1, -1], [1, 1, 1]]), .02).add(S.ellipsoid([.17, .16, .18], [0, .52, -.09]), .05);
  hs = hs.add(S.union(.004, ...hair.map((p) => S.sphere(.043, p)), ...ush.map((p) => S.sphere(.036, p))), .006); s = s.add(hs, .004);
  // —— 线：每条给一串点，取到曲线的最近距离
  const A = F.P.ap, X = (n) => Array.from({ length: n + 1 }, (_, i) => i / n), lids = X(16).map((k) => { const x = -A.wi + (A.wi + A.wo) * k; return F.onLid(x, F.up(x)); }), lids2 = X(16).map((k) => { const x = -A.wi + (A.wi + A.wo) * k; return F.onLid(x, F.up(x) + .36 + .05 * x); });
  const W = F.P.mouth.w, M = F.P.mouth, seam = X(14).map((k) => [W * 1.04 * k, F.seam(W * k), M.z - (k * k) * W * .36]), upl = X(14).map((k) => [W * k, F.seam(W * k) + M.up * (1.9 + .5 * Math.exp(-(((k - .28) / .16) ** 2))) * Math.sqrt(1 - Math.min(.98, k * k * .98)), M.z + .006 - k * k * W * .36]), lol = X(14).map((k) => [W * k, F.seam(W * k) - M.lo * 2.0 * Math.sqrt(1 - Math.min(.98, k * k * .98)), M.z - .004 - k * k * W * .36]);
  const brow = S.spline(F.P.browIn, 30), noseL = S.spline([[.03, .045, .365], [.024, -.03, .372], [.028, -.10, .392], [.055, -.135, .39], [.064, -.165, .375], [.045, -.188, .385], [.012, -.192, .42]], 30), chin = S.spline([[0, -.47, .28], [.1, -.455, .25], [.2, -.38, .16], [.29, -.25, .05], [.33, -.1, 0]], 30);
  const near = (L, x, y, z) => { let b = 9; for (const q of L) { const d = (x - q[0]) ** 2 + (y - q[1]) ** 2 + (z - q[2]) ** 2; if (d < b) b = d; } return Math.sqrt(b); }, flat = (L, x, y) => near(L, x, y, 0), g = (d, w) => Math.exp(-(d * d) / (w * w));
  const z0 = (L) => L.map((q) => [q[0], q[1], 0]), brow_ = z0(brow), lids_ = z0(X(24).map((k) => { const x = -1.02 + 2.3 * k; return [F.E[0] + x * F.er, F.E[1] + F.up(clamp(x, -A.wi, A.wo)) * F.er]; })), lids2_ = z0(lids2), seam_ = z0(seam), upl_ = z0(upl), lol_ = z0(lol), noseL_ = z0(noseL);
  const m1 = (x, y, z) => { const ax = Math.abs(x); if (z < -.1) return 0; const F2 = z > .1; if (!F2) return .4 * g(near(chin, ax, y, z), .016); return clamp(Math.max(g(flat(brow_, ax, y), .016), g(flat(lids_, ax, y), .012), .5 * g(flat(lids2_, ax, y), .009), .8 * g(flat(seam_, ax, y), .012), .75 * g(flat(upl_, ax, y), .009), .75 * g(flat(lol_, ax, y), .009), .55 * g(flat(noseL_, ax, y), .012), .4 * g(near(chin, ax, y, z), .016), g(Math.hypot(x, y - .165, z - .36), .022))); };
  const m2 = (x, y, z) => { const ax = Math.abs(x), a = (ax - F.E[0]) / F.er, b = (y - F.E[1]) / F.er; if (z < F.E[2] || Math.abs(a) > 1.4) return 0; const yu = F.up(clamp(a, -A.wi, A.wo)); return clamp(sstep(yu - .16, yu - .02, b) * (1 - sstep(yu + .1, .62, b)) * (1 - sstep(.75, 1.3, Math.abs(a)))); };
  return { parts: { face: { sdf: s.inter(S.plane([0, 0, -1], .3), .02).inter(S.plane([0, -1, 0], 1.25), .02), voxel: fast ? .011 : .0068, tris: 60000, skin: 'head', m1, m2, ao: 'self' } }, joints: J, meta: { eye: F.E, er: F.er } };
};
