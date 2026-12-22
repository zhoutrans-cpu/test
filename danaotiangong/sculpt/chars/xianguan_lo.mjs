// 站班的仙官：直接按“双手捧笏”的样子雕成一尊，手臂与大袖都绑在胸上，只有头会动。五千来面，一次能站六十位。
// 遮罩：robe m1 = 镶边（领、袖口、下摆、补子框），m2 = 迎风的柔软度（马群刮过时往一边飞；下裳与垂袖分两段记，见 robe）；dark m2 = 帽翅、须的柔软度；发际与发丝在着色里按静止坐标画
import { make } from './xianguan.mjs';
import * as M from '../lib/mesh.mjs';
import { S, v3, sstep, clamp, lock } from './_elder.mjs';
/**
 * 发际线（单位都是头高）：绕头一圈每个方位的头发长到多低。正中一个小小的美人尖，两边额角退上去，到鬓角垂下一绺，绕过耳朵，往后收到后颈窝。
 * src/cast/xianguan.js 的皮肤着色里照抄了同一条线（画发丝用），改这里要连那边一起改
 */
export const RISE = 0.03;
const S2 = (a, b, x) => sstep(a, b, x);
export const hairY = (X, Z) => { const q = Math.atan2(Math.abs(X), Z + 0.055); return 0.255 + 0.062 * S2(0, 0.27, q) - 0.184 * S2(0.55, 1.12, q) - 0.17 * S2(1.06, 1.16, q) * (1 - S2(1.24, 1.32, q)) - 0.3 * S2(1.62, 2.5, q); };
export default ({ fast } = {}) => {
  const { e, stache, goat, brows, w } = make({ fast, armDeg: 80 }), { H, J, h, u, cy, cz, yN, yB } = e, gA = J.armL;
  // 站班这一尊的帽子比单人的高戴一厘米：帽檐底下露得出发际，脸和帽子之间才不是一刀切
  const up = [0, RISE * u, 0], hatS = w.solid.at(up); w.wing = v3.add(w.wing, up);
  // —— 捧笏的手臂：肘夹在身侧，两手在胸前合拢
  const E = [0.092 * H, yN - 0.205 * H, 0.036 * H], W = [0.022 * H, yN - 0.128 * H, 0.142 * H], mid = v3.mix(E, W, 0.55), dn = (p, k) => [p[0], p[1] - k * H, p[2]];
  const slv = S.tube([v3.add(gA, [0, -0.004 * H, 0]), v3.mix(gA, E, 0.5), E, mid, W], [0.031 * H, 0.036 * H, 0.04 * H, 0.035 * H, 0.032 * H]);
  const wing0 = [v3.add(E, [0, 0, -0.006 * H]), v3.mix(E, W, 0.35), v3.mix(E, W, 0.7), W], dep = [0.035, 0.08, 0.125, 0.15];
  const drape = S.tube(wing0.map((p, i) => dn(p, dep[i] * 0.62)), dep.map((d, i) => [(0.036 - i * 0.004) * H, (d * 0.62 + 0.022) * H]), { up: [0, 1, 0] });
  const D = v3.norm(v3.sub(W, E)), cuffP = v3.dot(D, W) + 0.006 * H, hole = S.tube([dn(v3.add(W, D, -0.05 * H), 0.075), dn(v3.add(W, D, 0.04 * H), 0.088)], [[0.014 * H, 0.085 * H], [0.019 * H, 0.1 * H]], { up: [0, 1, 0] });
  let arm = S.union(0.03, slv, drape).inter(S.plane(D, cuffP), 0.004).sub(hole, 0.006).displace((x, y, z) => { const t = clamp((yN - 0.13 * H - y) / (0.2 * H)); return 0.005 * t * Math.sin((z * 1.2 - x) * 95 + 2 * S.noise(x * 9, y * 9, z * 9)); }, 0.006).mirrorX();
  // —— 身子与下裳：九道直褶，一丝不乱
  const sk = S.custom((x, y, z) => { const v = clamp((yB - y) / (yB - 0.03 * H)), a = Math.atan2(x, z), r = (0.066 + 0.064 * Math.pow(v, 0.85)) * H * (1 + 0.075 * Math.sqrt(v) * (Math.sin(a * 9 + 0.6) * 0.8 + 0.35 * Math.sin(a * 5 + 2))), q = Math.hypot(x, z / 0.86); return (q - r) * 0.72; }, [[-0.16 * H, 0, -0.16 * H], [0.16 * H, 0.6 * H, 0.16 * H]]).inter(S.box([1, yB + 0.02 * H - 0.032 * H, 1], 0.004, [0, (yB + 0.02 * H + 0.032 * H) / 2, 0]), 0.004);
  const ring = e.waist(e.robe({ w: 0.98 }), yB, 0.012), nk = e.neckRing(0.0425 * H, 0.0455 * H, yN + 0.012 * H, 0.016 * H, 0.0095), torso = e.robe({ w: 0.98, stub: 0.12, neckLow: 0.012 });
  const robe = S.union(0.02, torso, sk).add(arm, 0.04).add(nk, 0.006), inArm = (x, y, z) => arm.d([x, y, z]) < 0.004;
  const belt = S.tube(ring, [[0.008, 0.02]], { closed: true, seg: 80, up: [0, 1, 0] });
  // —— 手：合拢握着笏板下端
  const fist = S.union(0.008, S.ellipsoid([0.0165 * H, 0.024 * H, 0.0195 * H], [0.0185 * H, W[1] + 0.012 * H, W[2] + 0.02 * H], [-18, 0, 0]), ...[0, 1, 2, 3].map((i) => S.capsule([0.026 * H, W[1] + (0.027 - i * 0.0105) * H, W[2] + (0.03 - i * 0.002) * H], [0.003 * H, W[1] + (0.024 - i * 0.0105) * H, W[2] + (0.043 - i * 0.002) * H], 0.0058 * H, 0.005 * H)), S.capsule([0.014 * H, W[1] + 0.022 * H, W[2] + 0.008 * H], [0.005 * H, W[1] + 0.045 * H, W[2] + 0.02 * H], 0.0062 * H, 0.0048 * H), S.capsule(v3.add(W, [0, 0, -0.02 * H]), [0.018 * H, W[1] + 0.006 * H, W[2] + 0.012 * H], 0.0135 * H, 0.013 * H)).mirrorX();
  const tab = S.box([0.03 * H, 0.205 * H, 0.0055 * H], 0.002 * H, [0, 0, 0]).add(S.box([0.026 * H, 0.03 * H, 0.0055 * H], 0.0025 * H, [0, 0.1 * H, 0]), 0.006).rot(14, 0, 0).at(0, W[1] + 0.082 * H, W[2] + 0.044 * H);
  const wingS = S.tube([w.wing, v3.add(w.wing, [0.06, 0.008, 0]), v3.add(w.wing, [0.2, 0.016, -0.004]), v3.add(w.wing, [0.33, 0.008, -0.01])], [[0.005, 0.004], [0.004, 0.008], [0.0035, 0.018], [0.003, 0.013]], { up: [0, 1, 0] }).mirrorX();
  const bootS = e.boots(), dark = S.union(0, hatS, wingS, brows, stache, goat, bootS.inter(S.plane([0, 1, 0], 0.1 * H), 0)), head0 = e.head().inter(S.plane([0, -1, 0], -(yN - 0.03 * H)), 0),
    // 头发不再是另扣上去的黑壳：贴着头皮长出四五毫米厚的一层，边沿照发际线收薄；颜色和发丝在着色里画
    hairS = S.ellipsoid([0.348 * u, 0.36 * u, 0.399 * u], h(0, 0.13, -0.055)).inter(S.custom((x, y, z) => { const [X, Y, Z] = e.loc(x, y, z); return (hairY(X, Z) + 0.03 - Y) * u * 0.6; }, [[-0.42 * u, cy - 0.3 * u, cz - 0.5 * u], [0.42 * u, cy + 0.56 * u, cz + 0.42 * u]]), 0.014 * u), headS = head0.add(hairS, 0.012 * u);
  const er = e.er, uv = (c) => (x, y) => [(x - c[0]) / er, (y - c[1]) / er], lidU = S.sphere(er + 0.0125 * u).sub(S.sphere(er + 0.002 * u)), ey = (c, s) => ({ sdf: S.sphere(er, c).inter(S.plane([0, 0, -1], -c[2] + er * 0.1), 0), voxel: 0.0024, tris: 80, skin: 'eye' + s, uv: uv(c), ao: false });
  const lidS = (c) => lidU.inter(S.plane([0, -Math.cos(0.36), Math.sin(0.36)], er * 0.07), 0.001).inter(S.plane([0, 0, -1], er * 0.6)).at(c);
  const lidD = (c) => lidU.inter(S.plane([0, Math.cos(0.5), Math.sin(0.5)], er * 0.07), 0.001).inter(S.plane([0, 0, -1], er * 0.35)).at(c);
  const torsoSkin = (x, y) => { const k = sstep(yB + 0.01 * H, yB + 0.09 * H, y); return { hips: 1 - sstep(yB - 0.03 * H, yB + 0.02 * H, y), spine: sstep(yB - 0.03 * H, yB + 0.02 * H, y) * (1 - k), chest: k }; };
  const skullAt = (x, y, z) => { const [X, Y, Z] = e.loc(x, y, z); return headFace(x, y, z) || y < cy - 0.4 * u ? 0 : 1; }; // 头顶与后脑单给一份面数：原先算在“剩下的”里头，被减成了一块斜板，帽子一摘额角缺一块
  // 分区各减各的，再整体减一遍：分区之间的接缝在第一遍里锁着不许动，光接缝就占掉一千多面，第二遍把它们收掉
  const skinMesh = () => { const sd = headS.add(fist, 0), v = 0.0022 * (fast ? 1.7 : 1), low = (x, y) => (y < yN - 0.06 * H ? 1 : 0), nape = (x, y) => (y >= yN - 0.06 * H && y < cy - 0.4 * u ? 1 : 0);
    const a = M.normals(M.simplify(M.polygonize(sd, { voxel: v }), 2500, { dense: [{ at: skullAt, tris: 420 }, { at: headFace, tris: 1240 }, { at: low, tris: 300 }, { at: nape, tris: 120 }] }), sd, { eps: v * 0.4 }), m = M.normals(M.simplify(a, 2350), sd, { eps: v * 0.4 }); m.foldK = M.bakeCurv(m, sd, v * 2); return m; };
  const headFace = (x, y, z) => { const [X, Y, Z] = e.loc(x, y, z); return Y > -0.46 && Y < 0.22 && Z > 0.05 && Math.abs(X) < 0.26 ? 1 : 0; };
  return { H, joints: J, occluder: S.union(0, robe, headS, hatS), meta: { ...e.meta, rise: RISE, wing: w.wing, cuff: [...D, cuffP - 0.017 * H], collar: [yN + 0.004 * H], sleeve: yN - 0.145 * H }, parts: {
    robe: { sdf: robe, voxel: 0.0034, eps: 0.0024, tris: 1950, skin: (x, y, z) => (inArm(x, y, z) ? { chest: 1 } : torsoSkin(x, y, z)), ao: { dist: 0.09 },
      m2: (x, y, z) => (inArm(x, y, z) && y < yN - 0.12 * H ? 0.6 + 0.4 * sstep(0.074 * H, 0.108 * H, Math.hypot(x, z)) : y < yB ? 0.55 * sstep(yB - 0.08 * H, 0.03 * H, y) : 0) }, // 0–0.55 是下裳的柔软度；0.6–1 是垂袖，里头那一成记“离身子多远”：贴着身子的一线不许动，不然袖子和袍子之间的面会被扯成碎片
    belt: { sdf: belt, voxel: 0.0034, tris: 200, skin: () => ({ hips: 0.35, spine: 0.65 }), ao: false },
    skin: { mesh: skinMesh, ao: { bias: 0.0006 }, m2: (x, y, z) => (y < yN - 0.04 * H ? 0.15 : y > cy + 0.07 * u ? 0 : Math.min(0.82, e.headPart(headS).m2(x, y, z))), skin: (x, y, z) => { if (y < yN - 0.04 * H) return { chest: 1 }; const a = sstep(yN - 0.01 * H, yN + 0.05 * H, y + Math.max(0, z) * 0.2), b = sstep(yN - 0.035 * H, yN, y); return { head: a, neck: (1 - a) * b, chest: (1 - a) * (1 - b) }; } },
    dark: { sdf: dark, voxel: 0.0022, tris: 1150, skin: (x, y) => (y < 0.3 * H ? { hips: 1 } : { head: 1 }), ao: { dist: 0.03 }, m2: (x, y, z) => { const [X, Y, Z] = e.loc(x, y, z); return Math.abs(X) > 0.3 && Z < -0.28 && Y > 0.3 ? clamp((Math.abs(x) - w.wing[0]) / 0.33) : Y < -0.42 && y > 0.5 * H ? clamp((-0.42 - Y) / 0.35) * 0.8 : 0; } },
    tab: { sdf: tab, voxel: 0.0024, tris: 120, skin: 'chest', ao: { dist: 0.03 } },
    eyeL: ey(J.eyeL, 'L'), eyeR: ey(J.eyeR, 'R'), lids: { sdf: S.union(0, lidS(J.eyeL), lidS(J.eyeR), lidD(J.eyeL), lidD(J.eyeR)), voxel: 0.0013, tris: 300, skin: 'head', ao: false },
  } };
};
