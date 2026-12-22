// 虾兵：一只被派来站岗的大青虾。壳罩似的头、朝天的额剑、两只长在短柄上的眼睛、八字垂的颚须；身上一件札甲，背后拖着一节一节的虾尾。
// 人形骨架；手是一对钳（大钳跟 fing，小钳跟 thumb，握拳就夹住枪杆）。遮罩：m1 壳脊亮边 / 甲边；m2 肚皮与关节的浅色软肉
import { humanoid } from '../../src/lib/skeleton.js';
import * as S from '../lib/sdf.mjs';
import { B, faceSkin, scatter, meshOf, onSheet } from '../lib/mesh.mjs';
import { eyes } from './_quad.mjs';
const { v3, sstep, clamp } = S;
export default ({ fast } = {}) => {
  const H = 1.45, J = humanoid({ H, heads: 4.3 }), hy = 1.2, E = [0.088, 1.315, 0.115], er = 0.043, my = 1.145, mz = 0.158, W = 0.042;
  const set = { eye: E, lidU: E, lidD: E, brow: [0.075, 1.365, 0.12], mouth: [0.04, my - 0.006, mz - 0.01] }; for (const k in set) { J[k + 'L'] = set[k]; J[k + 'R'] = [-set[k][0], set[k][1], set[k][2]]; } J.jaw = [0, my + 0.005, 0.04];
  for (let i = 0; i < 8; i++) { const t = i / 7; J['tail' + (i + 1)] = [0, 0.7 - 0.36 * t + 0.02 * Math.sin(t * 3), -0.1 - 0.2 * Math.sin(t * 2.3)]; }
  // 头壳
  let head = S.union(0.05, S.ellipsoid([0.138, 0.165, 0.155], [0, hy, 0.0]), S.ellipsoid([0.105, 0.12, 0.115], [0, hy + 0.09, -0.045]), S.ellipsoid([0.1, 0.07, 0.085], [0, hy - 0.06, 0.075]));
  head = head.add(S.tube([[0, 1.31, 0.02], [0, 1.37, 0.12], [0, 1.45, 0.215], [0, 1.555, 0.275]], [[0.05, 0.035], [0.034, 0.028], [0.018, 0.02], [0.002, 0.003]], { up: [0, 1, 0.3].map((x) => x), seg: 40 }), 0.03);
  const ro = S.spline([[0, 1.31, 0.02], [0, 1.37, 0.12], [0, 1.45, 0.215], [0, 1.555, 0.275]], 40); for (let i = 0; i < 5; i++) { const t = i / 4, q = ro[8 + i * 5], p = [0, q[1] + 0.014 - 0.008 * t, q[2] - 0.016 + 0.006 * t]; head = head.add(S.capsule(p, [0, p[1] + 0.034 - 0.012 * t, p[2] - 0.004], 0.0095 - 0.004 * t, 0.002), 0.008); }
  head = head.stroke2([[0.06, 1.31, -0.04], [0.125, 1.23, 0.0], [0.13, 1.14, 0.02], [0.09, 1.08, 0.04]], 0.013, 0.008).stroke2([[0.05, 1.33, -0.08], [0.11, 1.25, -0.06], [0.125, 1.14, -0.05]], 0.012, -0.007, { sharp: true });
  head = head.add(S.tube([[0.035, 1.27, 0.09], [0.062, 1.3, 0.103], E], [0.03, 0.026, 0.03]).mirrorX(), 0.02).add(S.ellipsoid([0.048, 0.02, 0.022], [0, my + 0.016, mz - 0.01]), 0.02).add(S.ellipsoid([0.04, 0.017, 0.02], [0, my - 0.02, mz - 0.014]), 0.016);
  const gap = (x) => my - 0.012 * (x / W) ** 2, sl = [], lw = 0.0032; for (let i = 0; i <= 14; i++) { const x = -W + (2 * W * i) / 14; sl.push([x, gap(x) + lw * Math.sqrt(Math.max(0, 1 - (x / W) ** 4))]); } for (let i = 13; i > 0; i--) { const x = -W + (2 * W * i) / 14; sl.push([x, gap(x) - lw * Math.sqrt(Math.max(0, 1 - (x / W) ** 4))]); }
  head = head.sub(S.extrude(sl, 0.09).at(0, 0, mz + 0.005), 0.003).add(S.tube([[0.05, 1.355, 0.135], [0.085, 1.366, 0.143], [0.12, 1.348, 0.115]], [0.007, 0.0105, 0.006]).mirrorX(), 0.01);
  const barb = (p, r) => S.tube(p, r).mirrorX(); head = head.add(barb([[0.03, 1.125, 0.15], [0.055, 1.08, 0.185], [0.075, 1.0, 0.175], [0.07, 0.955, 0.15]], [0.014, 0.0125, 0.008, 0.002]), 0.008).add(barb([[0.055, 1.13, 0.135], [0.095, 1.1, 0.16], [0.13, 1.03, 0.145]], [0.012, 0.01, 0.002]), 0.008);
  const ey = eyes({ c: E, er, yaw: 24, tilt: 0, look: 14, up: 0.95, dn: 0.95, vox: 0.001, t: er * 0.13, bulge: 0.45, tris: 700, lidTris: 420 }); head = head.sub(ey.socket, 0.004);
  // 身子：软肉躯干 + 分节的四肢
  const torso = S.union(0.05, S.ellipsoid([0.125, 0.15, 0.1], [0, 0.93, -0.01]), S.ellipsoid([0.11, 0.12, 0.095], [0, 0.77, 0]), S.ellipsoid([0.105, 0.085, 0.09], [0, 0.69, -0.005]), S.capsule([0, 1.0, 0], [0, 1.1, 0], 0.06, 0.065));
  const seg = (a, b, r0, r1) => S.tube([a, v3.mix(a, b, 0.12), v3.mix(a, b, 0.55), v3.mix(a, b, 0.9), b], [r0 * 0.8, r0, (r0 + r1) / 2, r1, r1 * 0.8]), ring = (a, b, t, r) => S.ellipsoid([r, r * 0.55, r], v3.mix(a, b, t));
  const arm = S.union(0.012, seg(J.armL, J.foreL, 0.04, 0.03), seg(J.foreL, J.handL, 0.036, 0.027), S.sphere(0.034, J.foreL), S.sphere(0.052, J.armL)), leg = S.union(0.014, seg(J.legL, J.shinL, 0.062, 0.036), seg(J.shinL, J.footL, 0.04, 0.026), S.sphere(0.04, J.shinL), S.ellipsoid([0.04, 0.03, 0.085], [J.footL[0] + 0.008, 0.032, 0.045], [0, 8, 0]), S.capsule([J.footL[0], 0.075, -0.017], [J.footL[0], 0.045, 0.0], 0.03, 0.03)).inter(S.plane([0, -1, 0], 0), 0.004);
  const hd = v3.norm(v3.sub(J.fingL2, J.handL)), hp = (d, a, z) => v3.add(v3.add(J.handL, hd, d), [a * 0.7, a * 0.72, z]);
  const claw = S.union(0.012, S.ellipsoid([0.042, 0.03, 0.05], hp(0.045, 0, 0.01), [0, 0, -48]), S.tube([hp(0.07, 0, -0.014), hp(0.12, 0.008, -0.034), hp(0.17, 0, -0.022), hp(0.2, -0.014, 0.0)], [0.026, 0.026, 0.017, 0.004])), pin = S.tube([hp(0.03, 0, 0.035), hp(0.075, 0.006, 0.066), hp(0.12, 0, 0.066), hp(0.155, -0.012, 0.046)], [0.018, 0.019, 0.013, 0.003]);
  const body = S.union(0.03, torso, S.union(0.016, arm, S.union(0.008, claw, pin)).mirrorX(), leg.mirrorX(0.01)).add(head, 0.02);
  // 虾尾：六节相叠的壳 + 尾扇
  const TJ = (t) => S.spline([1, 2, 3, 4, 5, 6, 7, 8].map((i) => J['tail' + i]), 40)[Math.round(clamp(t) * 39)]; let tail = null; for (let i = 0; i < 6; i++) { const a = TJ(i / 7), b = TJ((i + 1.35) / 7), r = 0.092 * (1 - 0.1 * i), k = S.tube([a, v3.mix(a, b, 0.45), b], [[r * 0.82, r * 0.72], [r, r * 0.86], [r * 1.05, r * 0.9]], { up: [1, 0, 0].map((x, q) => [0, 0.2, 1][q]) }).sub(S.tube([v3.mix(a, b, 0.8), v3.add(b, v3.sub(b, a), 0.5)], [[r * 0.93, r * 0.78], [r * 0.95, r * 0.8]], { up: [0, 0.2, 1] }), 0.004); tail = tail ? tail.add(k, 0.002) : k; }
  const tb = TJ(0.9), blade = (a, l, w) => S.ellipsoid([w, l, 0.009], [0, -l * 0.9, 0]).rot(-24, 0, a).at(tb); tail = tail.add(S.union(0.004, blade(0, 0.1, 0.028), blade(34, 0.105, 0.034), blade(-34, 0.105, 0.034), blade(66, 0.085, 0.03), blade(-66, 0.085, 0.03)), 0.01);
  // 札甲：前后两片抽壳 + 成排甲片；护肩；腰裙
  const vestS = torso.round(0.012), vest = vestS.shell(0.005).inter(S.box([0.5, 0.33, 0.5], 0.02, [0, 0.885, 0]), 0.004), sh = (u, v) => { const a = u * 2 * Math.PI, y = 1.03 - 0.29 * v, d = [Math.sin(a), 0, Math.cos(a)], q = vestS.hit([d[0] * 0.5, y, d[2] * 0.5], v3.mul(d, -1), 1); return q ? v3.add(q, d, 0.004) : [d[0] * 0.12, y, d[2] * 0.1]; };
  const pl = meshOf(S.extrude([[-0.018, 0.022], [0.018, 0.022], [0.018, -0.016], [0.01, -0.024], [-0.01, -0.024], [-0.018, -0.016]], 0.0035, { round: 0.001, dome: 0.002 }), { voxel: 0.0016, tris: 60 }), scales = scatter(pl, onSheet(sh, 22, 7, { tilt: -6, s: 0.98, keep: (u, v) => v > 0.12 || Math.abs(Math.sin(u * Math.PI * 2)) < 0.75 }));
  const pad = S.ellipsoid([0.075, 0.05, 0.078], v3.add(J.armL, [0.012, 0.018, 0])).shell(0.006).inter(S.plane([0.35, -1, 0], -J.armL[1] + 0.35 * J.armL[0] + 0.012), 0.004).mirrorX(), belt = torso.round(0.019).inter(S.box([0.5, 0.045, 0.5], 0.008, [0, 0.725, 0]), 0.006).sub(torso.round(0.004));
  const bone = faceSkin(J, { mouth: { y: my, z: mz, w: W }, gap: (ax) => gap(Math.min(ax, W)), soft: 0.03 }), over = (x, y, z) => (y > 1.075 && Math.abs(x) < 0.2 || (y > 0.95 && z > 0.13) ? { ...bone(x, y, z) } : null);
  const full = (o) => { let t = 0; for (const k in o) t += o[k]; if (t < 1) o.head = (o.head || 0) + 1 - t; return o; };
  const tailSk = (x, y, z) => { let b = 0, bd = 1e9; for (let i = 0; i < 8; i++) { const d = v3.dist([0, y, z], J['tail' + (i + 1)]); if (d < bd) { bd = d; b = i; } } return { ['tail' + (b + 1)]: 0.7, ['tail' + Math.min(8, b + 2)]: 0.3 }; };
  return { H, joints: J, meta: { ...ey.meta, headH: 0.32, ant: [0.045, 1.225, 0.15] }, parts: {
    body: { sdf: body, voxel: 0.0034, tris: 9000, dense: { at: (x, y, z) => (y > 1.06 && z > 0 && Math.abs(x) < 0.2 ? 1 : 0), tris: 4500 }, m1: (x, y, z, n) => (y > 1.1 ? sstep(0.1, 0.3, z + (y - 1.35)) * 0.5 : 0), m2: (x, y, z, n) => (z > 0.1 && Math.abs(x) < W && Math.abs(y - gap(x)) < lw * 2 && z < mz + 0.004 ? 1 : y > 1.06 ? 0.75 * sstep(1.2, 1.13, y) * sstep(0.02, 0.08, z) : Math.abs(x) < 0.12 && y > 0.6 ? 0.6 : 0), skin: { bones: [...B.torso, ...B.arms, ...B.hands, ...B.legs, 'head'], over: (x, y, z) => { const o = over(x, y, z); return o ? full(o) : null; } } },
    tailshell: { sdf: tail, voxel: 0.0032, tris: 4200, m2: (x, y, z, n) => 0.7 * sstep(0.2, 0.8, n[2]) , skin: tailSk }, vest: { sdf: vest, voxel: 0.0034, tris: 2000, m2: 1, skin: { from: 'body' } }, scales: { mesh: scales, ao: { dist: 0.04 }, skin: { from: 'body' } }, pads: { sdf: pad, voxel: 0.0028, tris: 1400, m1: (x, y) => 1 - sstep(0.006, 0.014, y - (J.armL[1] - 0.012 + 0.35 * (Math.abs(x) - J.armL[0]))), skin: (x) => ({ ['clav' + (x > 0 ? 'L' : 'R')]: 0.55, ['arm' + (x > 0 ? 'L' : 'R')]: 0.45 }) }, belt: { sdf: belt, voxel: 0.003, tris: 1000, skin: { from: 'body' } }, ...ey.parts,
  } };
};
