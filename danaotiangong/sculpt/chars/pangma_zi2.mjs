// 小胖马的另两身肉：侧躺（side）与团身打滚（ball）。缘由同 pangma_zi.mjs：腿骨一折到底皮就碎，所以腿在这里先摆好、长成一整块，蒙皮只跟躯干与颈。
// 侧躺的四条腿按 src/cast/pangma.js 里 side 姿态的 fk 角度摆（镜头里蹄子的位置一点不挪）；团身不必照骨头，直接塑成一颗球，四只小脚贴着肚皮。
import * as S from '../lib/sdf.mjs';
import { forge } from './pangma.mjs';
import { kit } from './pangma_zi.mjs';
const { sstep, clamp, v3 } = S, R = Math.PI / 180;
const SIDE = { FL: [-34, -24, 52, 20, -4], FR: [-52, -16, 60, 20, -34], HL: [-30, 26, -22, 24, -4], HR: [-44, 30, -28, 24, -34] };
export default ({ fast } = {}) => {
  const F = forge({ fast }), { H, J, trunk, head } = F, K = kit(F), { E, foot, footBy, over, part, coat, shoe } = K, none = () => 0;
  // 正向运动学：与 quad.js 的 solveLimb 同一套约定（大腿先前后摆再外撇，往下每一节只绕横轴弯）
  const limb = (l, a) => { const Ft = l[0] === 'F', s = l[1], m = s === 'L' ? 1 : -1, n = (Ft ? ['arm', 'fore', 'hand'] : ['leg', 'shin', 'foot']).map((b) => J[b + s]).concat([J[Ft ? 'thumb' + s + '1' : 'toe' + s]]), tw = m * a[4] * R;
    const rot = (v, deg) => { const c = Math.cos(deg * R), q = Math.sin(deg * R), y = v[1] * c - v[2] * q, z = v[1] * q + v[2] * c; return [v[0] * Math.cos(tw) - y * Math.sin(tw), v[0] * Math.sin(tw) + y * Math.cos(tw), z]; }, A = [a[0], a[0] + a[1], a[0] + a[1] + a[2], a[0] + a[1] + a[2] + a[3]], P = [n[0]];
    for (let i = 0; i < 3; i++) P.push(v3.add(P[i], rot(v3.sub(n[i + 1], n[i]), A[i]))); const D = n[3], put = (q) => q.at(D[0] - 0.0, 0, D[2]).at(-D[0], -D[1], -D[2]).rot(A[3], 0, 0).rot(0, 0, m * a[4]).at(P[3]), ank = v3.add(P[3], rot([0, 0.06, 0.012], A[3]));
    P[1] = v3.mix(P[1], v3.mix(n[0], P[2], 0.5), 0.38); // 肘与膝往弯里收一点：折得再狠也是一个圆弯，不顶出尖角
    const root = v3.add(n[0], rot([0, 0.03, Ft ? -0.03 : -0.03], A[0])); return { P, D, ank, root, f: footBy(put), r: Ft ? [0.14, 0.118, 0.094, 0.083] : [0.17, 0.138, 0.097, 0.084] }; };

  // ———————————————————— 侧躺：肚皮往下软软地坠，四条腿从身上长出来，根部又粗又圆，没有折角
  const L = Object.entries(SIDE).map(([l, a]) => limb(l, a)); let T = S.union(0.09, trunk, E([0.35, 0.17, 0.34], [0, 0.385, -0.06]));
  for (const q of L) T = T.add(S.tube([q.root, q.P[1], q.P[2], q.ank], q.r, { seg: 40 }), 0.1);
  T = T.sub(S.union(0, ...L.map((q) => q.f.free)), 0.012).add(S.union(0, ...L.map((q) => q.f.leg)), 0.02);
  const side = S.union(0.07, T, head), sideHoof = S.union(0, ...L.map((q) => q.f.hoof));

  // ———————————————————— 团身：从背到臀一道圆弧，四只小脚从肚皮底下伸出一截
  const bf = foot([0.165, 0.105, 0.2], -14, 6, 0.95), bh = foot([0.215, 0.1, -0.2], -22, 12, 0.95);
  // 三团肉融得宽，鼓出去的一点会越过它们各自的包围盒，盒子要放大，否则臀上缺一块
  let B = S.union(0.14, E([0.44, 0.43, 0.47], [0, 0.585, -0.1]), E([0.37, 0.36, 0.3], [0, 0.6, 0.16]), E([0.40, 0.385, 0.31], [0, 0.575, -0.29])).bounds([-0.56, 0.08, -0.72], [0.56, 1.12, 0.58]).add(S.tube([[0, 0.62, 0.18], [0, 0.78, 0.31], F.h(0, -0.02, -0.16)], [0.27, 0.23, 0.19]), 0.1);
  B = B.add(S.union(0, E([0.15, 0.17, 0.17], [0.2, 0.36, 0.16]), E([0.165, 0.19, 0.2], [0.24, 0.36, -0.22])).mirrorX(), 0.05).sub(S.union(0, bf.free, bh.free).mirrorX(), 0.012).add(S.union(0, bf.leg, bh.leg).mirrorX(), 0.03);
  const ball = S.union(0.07, B, head), ballHoof = S.union(0, bf.hoof, bh.hoof).mirrorX();
  // 弓背的三十来度摊在整条脊背上：热扩散给的过渡太窄，背会在当中折出一个角
  const curl = (x, y, z) => { const o = over(x, y, z) || {}, c = sstep(-0.52, 0.5, z), b = [(1 - c) ** 2, 2 * c * (1 - c), c * c]; let t = 0; for (const k in o) t += o[k]; const r = clamp(1 - t); ['hips', 'spine', 'chest'].forEach((k, i) => { o[k] = (o[k] || 0) + b[i] * r; }); return o; };
  const near = (z0) => (x, y, z) => curl(0, 0.4, z < z0 ? -0.22 : 0.18); // 蹄跟着它踩的那块肚皮
  const half = (x, y, z) => ({ [z > -0.02 ? 'chest' : 'hips']: 1 });
  return { H, joints: J, meta: {}, parts: {
    side: part(side, none), sideFur: coat(side, none, 'side'), sideHoof: shoe(sideHoof, 2400, half),
    ball: part(ball, none, curl, 11000), ballFur: coat(ball, none, 'ball', 10000), ballHoof: shoe(ballHoof, 1800, near(0)),
  } };
};
