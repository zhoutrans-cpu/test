// 造型技法样板：一个戴头盔的半身将军俑。演示 贴身衣、衣褶、甲片阵列、腰带、披肩、绳结。抄这里最快。
// 预览：node danaotiangong/sculpt/preview.mjs _demo --fast --views front,q,back
import { humanoid } from '../../src/lib/skeleton.js';
import * as S from '../lib/sdf.mjs';
import { B, scatter, meshOf, sheet, along, onSheet, tubeMesh, merge } from '../lib/mesh.mjs';

export default () => {
  const H = 1.7, J = humanoid({ H, heads: 6 }), y0 = J.hips[1], yc = J.chest[1], yn = J.neck[1];
  // 1 裸身：大形用椭球+变径管，平滑合并
  const torso = S.union(0.06, S.ellipsoid([0.155, 0.17, 0.11], [0, yc + 0.02, 0]), S.ellipsoid([0.125, 0.12, 0.095], [0, y0 + 0.1, 0.005]), S.ellipsoid([0.135, 0.1, 0.105], [0, y0 - 0.02, 0]), S.capsule([0, yc, -0.01], [0, yn + 0.08, 0.005], 0.055, 0.05));
  const arm = S.tube([J.armL, S.v3.mix(J.armL, J.foreL, 0.4), J.foreL, S.v3.mix(J.foreL, J.handL, 0.3), J.handL], [0.056, 0.05, 0.038, 0.042, 0.027]);
  const body = S.union(0.03, torso, arm.mirrorX());
  // 2 贴身衣：身体外扩 → 抽壳 → 用区域裁出范围 → 刻衣褶
  const region = S.box([0.62, 0.62, 0.6], 0.02, [0, yc - 0.03, 0]);
  let cloth = body.round(0.011).inter(region, 0.004);
  for (const [i, w] of [[0, 0.026], [1, 0.03], [2, 0.024]]) cloth = cloth.stroke2([[0.13 - i * 0.012, yc + 0.1 - i * 0.045, 0.06], [0.07, yc + 0.01 - i * 0.045, 0.14], [0.01, yc - 0.03 - i * 0.045, 0.14]], w, -0.008, { sharp: true }); // 从腋下拉向胸口的斜褶
  cloth = cloth.displace((x, y, z) => 0.0035 * S.sstep(yc - 0.05, y0, y) * Math.sin(Math.atan2(x, z) * 16 + 3 * S.noise(x * 9, y * 9, z * 9)), 0.004); // 束腰处的密褶
  // 3 腰带：绕身一圈的压扁管；带扣用挤出
  const ring = (y, r) => Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return torso.round(0.011).hit([Math.sin(a) * 0.6, y, Math.cos(a) * 0.6], [-Math.sin(a), 0, -Math.cos(a)]).map((v, j) => (j === 1 ? v : v * r)); });
  const belt = S.tube(ring(y0 + 0.08, 1.03), [[0.012, 0.026]], { closed: true, seg: 96, up: [0, 1, 0] }), bz = ring(y0 + 0.08, 1.03)[0][2];
  const buckle = S.extrude([[0, 0.05], [0.03, 0.035], [0.045, 0], [0.03, -0.035], [0, -0.05], [-0.03, -0.035], [-0.045, 0], [-0.03, 0.035]], 0.02, { smooth: true, round: 0.005, curve: 0.15 }).sub(S.torus(0.024, 0.0045, [0, 0, 0.011], [90, 0, 0]), 0.003).at(0, y0 + 0.08, bz + 0.012);
  // 4 甲裙：参数曲面上错位铺甲片，每片刚性跟骨
  const skirt = (u, v) => { const a = (u - 0.5) * 3.9, r = 0.165 + 0.1 * v; return [Math.sin(a) * r, y0 + 0.05 - 0.3 * v, Math.cos(a) * r * 0.85]; };
  const scale = meshOf(S.extrude([[-0.5, 0.75], [0.5, 0.75], [0.52, -0.1], [0.28, -0.5], [0, -0.66], [-0.28, -0.5], [-0.52, -0.1]].map((p) => [p[0] * 0.032, p[1] * 0.04]), 0.004, { round: 0.0015, curve: 0.05, dome: 0.002 }), { voxel: 0.0012, tris: 90 });
  // 5 头与盔
  const hc = [0, J.head[1] + 0.1, 0.01], head = S.ellipsoid([0.085, 0.115, 0.1], hc).add(S.ellipsoid([0.05, 0.05, 0.05], [0, hc[1] - 0.08, 0.05]), 0.05).add(S.tube([[0, hc[1] + 0.02, 0.1], [0, hc[1] - 0.025, 0.125]], [0.012, 0.016]), 0.02).push2([0.035, hc[1] + 0.015, 0.1], [0.03, 0.02, 0.03], -0.012).stroke([[-0.03, hc[1] - 0.06, 0.1], [0, hc[1] - 0.056, 0.115], [0.03, hc[1] - 0.06, 0.1]], 0.007, -0.006, { sharp: true });
  const helm = S.lathe([[0.112, -0.02], [0.115, 0.03], [0.098, 0.1], [0.05, 0.15], [0.012, 0.17], [0.018, 0.19], [0.0, 0.21]], { smooth: true }).shell(0.007).at(hc).sub(S.box([0.13, 0.2, 0.2], 0.03, [0, hc[1] - 0.06, 0.12]), 0.004).stroke([[0, hc[1] + 0.05, 0.16], [0, hc[1] + 0.15, 0.1], [0, hc[1] + 0.2, 0]], 0.01, 0.007, { taper: 0 });
  const plume = merge([-1, 0, 1].map((i) => tubeMesh([[0, hc[1] + 0.2, 0], [i * 0.02, hc[1] + 0.29, -0.05], [i * 0.05, hc[1] + 0.25, -0.16], [i * 0.07, hc[1] + 0.1, -0.22]], [0.006, 0.018, 0.014, 0.001], { seg: 20, rad: 8, flat: 0.4 })));
  const cape = (u, v) => { const a = (u - 0.5) * 2.4, r = 0.13 + 0.16 * v + 0.014 * v * Math.sin(u * 34); return [-Math.sin(a) * r * 1.3, yn - 0.02 - 0.62 * v, -Math.cos(a) * r - 0.02]; };
  return { H, joints: J, parts: {
    body: { sdf: body.add(head, 0.02), voxel: 0.003, tris: 9000, dense: { at: (x, y) => (y > yn + 0.05 ? 1 : 0), tris: 3500 }, skin: { bones: B.body } },
    cloth: { sdf: cloth, voxel: 0.0025, eps: 0.002, tris: 14000, skin: { from: 'body' } },
    belt: { sdf: S.union(0.003, belt, buckle), voxel: 0.0016, tris: 5000, skin: { from: 'body' } },
    scales: { mesh: scatter(scale, onSheet(skirt, 26, 11, { tilt: -7, s: (u, v) => 0.95 + 0.45 * v })), ao: { dist: 0.05 }, skin: { from: 'body' } },
    beads: { mesh: scatter(meshOf(S.sphere(0.009), { voxel: 0.002, tris: 90 }), along([[-0.1, yn - 0.03, 0.1], [0, yc - 0.03, 0.16], [0.1, yn - 0.03, 0.1]], 22)), skin: { from: 'body' } },
    helm: { sdf: helm, voxel: 0.002, tris: 4000, skin: 'head' }, plume: { mesh: plume, skin: 'head' },
    cape: { mesh: sheet(cape, { nu: 90, nv: 40, thick: 0.004 }), skin: { bones: ['chest', 'spine', 'hips'] } },
    // 下面三件只是演示扭、弯、台体
    twisted: { sdf: S.box([0.05, 0.4, 0.05], 0.006).twist(400).at(0.75, 0.6, 0), voxel: 0.0025, tris: 2500, skin: 'hips' }, bent: { sdf: S.cylinder(0.025, 0.4, 0.004).bend(0.2).at(-0.75, 0.6, 0), voxel: 0.0025, tris: 2000, skin: 'hips' },
    cone: { sdf: S.cone(0.06, 0.02, 0.12, 0.006).add(S.torus(0.06, 0.01), 0.01).at(-0.75, 0.2, 0), voxel: 0.0025, tris: 2000, skin: 'hips' },
  } };
};
