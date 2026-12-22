// 小胖马的卧、坐两身肉。站着的那身皮靠四根短腿骨硬折，折到底时皮会被扯成一片片有棱的碎面；
// 所以卧和坐各自重新塑一整块：腿已经收好，褶子是捏出来的，蒙皮只跟躯干和颈，怎么呼吸、转头都不会再折腿。
// 坐标用“躯干不动”的静止姿态：卧姿地面在 y=LIE；坐姿先按世界摆好腿，再倒回躯干自己的坐标。这两个数要与 src/cast/pangma.js 的 lie / sit 姿态一致。
// 部件：lie sit 皮（近脸细、身上粗）；lieFur sitFur 给毛长在上面；lieHoof sitHoof 蹄。脸、眼、鬃都与 pangma.bin 同一颗头，眼睑、鬃毛直接共用。
import * as S from '../lib/sdf.mjs';
import { forge } from './pangma.mjs';
const { sstep, clamp } = S;
export const LIE = 0.195, SIT = { lean: 30, dy: -0.132, dz: -0.022 };
/** 四身肉共用的零件：脚、毛区、颈的权重。团身与侧躺（pangma_zi2.mjs）也从这里取 */
export const kit = (F) => {
  const { u, h, neckOver } = F, E = (r, p, o) => S.ellipsoid(r, p, o), up = (y) => S.plane([0, -1, 0], -y);
  // 蹄：一只圆口小碗倒扣，底微微鼓出（凹进去的底一背光就是个黑洞），正前一道浅缝
  const hoof = S.lathe([[0.0, -0.007], [0.06, -0.005], [0.102, 0.002], [0.113, 0.014], [0.1, 0.07], [0.088, 0.1], [0.05, 0.108]], { smooth: true, round: 0.004 }).sub(S.box([0.011, 0.075, 0.04], 0.004, [0, 0.036, 0.118]), 0.012).at(0, 0, 0.018);
  // 蹄冠：一整圈往下垂的绒裙，边上起伏很缓；毛再从它上面顺着往下长，盖住蹄与皮的交界
  const cuff = S.lathe([[0.0, 0.185], [0.07, 0.18], [0.1, 0.145], [0.122, 0.1], [0.124, 0.084], [0.112, 0.078], [0.09, 0.09], [0.0, 0.1]], { smooth: true }).displace((x, y, z) => 0.0055 * Math.cos(9 * Math.atan2(x, z)) * sstep(0.15, 0.09, y), 0.006).at(0, 0, 0.018);
  // 一只脚：原点在蹄底中心、腿朝 +Y。put 把它摆过去；free 是比蹄大一圈的空当，先从身上挖掉，肚皮的面就不会斜着切过蹄子
  const footBy = (put) => ({ leg: put(S.union(0.03, E([0.088, 0.075, 0.088], [0, 0.16, 0.014]), cuff)), hoof: put(hoof), free: put(hoof.round(0.007)) });
  const foot = (p, rx, ry, s = 1) => footBy((q) => q.scale(s).rot(rx, 0, 0).rot(0, ry, 0).at(p));
  // 毛区：头照旧（裸皮只算头那一截，别让伸到前头的蹄腕被当成鼻子剃光），身上一律长毛，贴地的底短一点
  const fur = (low) => (x, y, z, n) => S.lerp(0.95, F.m1(x, y, z, n), sstep(0.55, 0.66, y)) * (1 - 0.35 * low(x, y, z));
  const m2 = (x, y, z, n) => (z > 0.3 && y > 0.6 ? F.m2(x, y, z, n) : 0);
  // 颈比站姿短一截才交给胸口：趴下睡时脖子要弯六十来度，胸前的皮不能跟着卷进去
  const over = neckOver([[[0, 0.80, 0.28], [0, 0.72, 0.69], 0.06], [[0, 0.87, 0.36], [0, 0.62, 0.78], 0.06], [h(0, 0, -0.16), [0, 0.35, 0.94], 0.06]]);
  const heat = { bones: ['hips', 'spine', 'chest', 'neck'], k: 1.6, over };
  const part = (sdf, low, skin = heat, tris = 15500) => ({ sdf, voxel: 0.0042, tris, dense: { at: F.faceBox, tris: 8000 }, m1: fur(low), m2, skin, ao: { self: true, dist: 0.1 }, occlude: false });
  const coat = (sdf, low, from, tris = 13500) => ({ sdf, voxel: 0.0055, tris, dense: { at: F.faceBox, tris: 5000 }, m1: fur(low), m2, skin: { from }, ao: { self: true, dist: 0.1 }, occlude: false });
  const shoe = (sdf, tris, skin) => ({ sdf, voxel: 0.003, tris, skin, ao: { self: true, dist: 0.05 }, occlude: false });
  return { E, up, hoof, cuff, foot, footBy, fur, m2, over, heat, part, coat, shoe };
};
export default ({ fast } = {}) => {
  const F = forge({ fast }), { H, J, trunk, head } = F, { E, up, foot, part, coat, shoe } = kit(F);

  // ———————————————————— 卧：肚皮摊在地上，左前腿揣在胸下只露一截圆膝，右前腿往前伸着，两条后腿从大腿底下露出小蹄
  const g = LIE;
  let L = S.union(0.10, trunk, E([0.475, 0.17, 0.47], [0, g + 0.125, -0.1]), E([0.35, 0.18, 0.24], [0, g + 0.16, 0.2])); // 摊开的一圈肚皮，胸口垂到地
  // 三只露在外头的蹄都平平踩在地上，像猫的前爪：蹄底朝下，镜头里只有圆圆的蹄面和一圈绒
  const hl = foot([0.475, g, 0.2], 0, 16, 0.95), hr = foot([-0.48, g, 0.17], 0, -20, 0.95), fr = foot([-0.185, g, 0.655], 0, -6, 0.98);
  const haunch = (m, z, w) => S.union(0.07, E([0.175, 0.225, 0.25], [0.325 * m, g + 0.195, -0.29 + z], [0, -8 * m, 12 * m]), S.tube([[0.36 * m, g + 0.10, -0.28 + z], [(0.40 + w) * m, g + 0.10, -0.08 + z], [(0.45 + w) * m, g + 0.125, 0.08 + z], [(0.473 + w) * m, g + 0.145, 0.2 + z]], [0.12, 0.108, 0.094, 0.085]));
  L = L.add(haunch(1, 0, 0), 0.022).add(haunch(-1, -0.03, 0.006), 0.022);
  // 前腿：揣着的那条是一个往前拱的圆面团，前臂横着收进胸下；伸着的那条是一截胖藕
  L = L.add(S.union(0.05, E([0.135, 0.15, 0.16], [0.215, g + 0.185, 0.235], [18, 0, 0]), S.tube([[0.235, g + 0.12, 0.27], [0.215, g + 0.105, 0.405], [0.12, g + 0.095, 0.45], [0.02, g + 0.09, 0.42]], [0.125, 0.112, 0.1, 0.085])), 0.022);
  L = L.add(S.union(0.05, E([0.13, 0.15, 0.16], [-0.215, g + 0.185, 0.235], [18, 0, 0]), S.tube([[-0.205, g + 0.125, 0.28], [-0.188, g + 0.115, 0.46], [-0.185, g + 0.145, 0.645]], [0.125, 0.108, 0.088])), 0.022);
  L = L.sub(S.union(0, hl.free, hr.free, fr.free), 0.012).add(S.union(0, hl.leg, hr.leg, fr.leg), 0.018).inter(up(g), 0.035);
  // 褶：大腿根与肚皮、揣着的前腿与胸口之间各压一道软沟
  const arc = (c, rz, ry, a, b, f = (q) => q) => Array.from({ length: 7 }, (_, i) => { const t = ((a + ((b - a) * i) / 6) * Math.PI) / 180; return f([c[0], c[1] + Math.sin(t) * ry, c[2] + Math.cos(t) * rz]); });
  L = L.stroke2(arc([0.44, g + 0.195, -0.29], 0.26, 0.235, 8, 150), 0.03, -0.014, { taper: 0.4 }).stroke2(arc([0.33, g + 0.16, 0.25], 0.17, 0.185, 175, 60), 0.028, -0.012, { taper: 0.4 });
  const lie = S.union(0.07, L, head);
  const lieHoof = S.union(0, hl.hoof, hr.hoof, fr.hoof);
  const lowL = (x, y, z) => 1 - sstep(g + 0.01, g + 0.05, y);

  // ———————————————————— 坐：像只毛绒玩具，屁股坐实，两条后腿往前撇开，两条前腿撑在当中
  const C0 = [0, (J.hips[1] + J.chest[1]) / 2, (J.hips[2] + J.chest[2]) / 2], CW = [0, C0[1] + SIT.dy, C0[2] + SIT.dz], back = (q) => q.at(-CW[0], -CW[1], -CW[2]).rot(SIT.lean, 0, 0).at(C0), a0 = SIT.lean * Math.PI / 180;
  const toW = (x, y, z) => { const Y = y - C0[1], Z = z - C0[2]; return [x, Y * Math.cos(a0) + Z * Math.sin(a0) + CW[1], -Y * Math.sin(a0) + Z * Math.cos(a0) + CW[2]]; };
  const fromW = ([x, y, z]) => { const Y = y - CW[1], Z = z - CW[2]; return [x, Y * Math.cos(a0) - Z * Math.sin(a0) + C0[1], Y * Math.sin(a0) + Z * Math.cos(a0) + C0[2]]; };
  const seat = S.union(0.09, E([0.40, 0.225, 0.37], [0, 0.17, -0.25]), E([0.36, 0.24, 0.26], [0, 0.24, -0.02]));
  const sf = foot([0.185, 0, 0.285], 0, 6), sh = foot([0.41, 0.094, 0.27], -62, 24, 0.95);
  const fore = S.union(0.04, S.tube([[0.175, 0.47, 0.225], [0.19, 0.31, 0.28], [0.187, 0.20, 0.29], [0.185, 0.175, 0.297]], [0.14, 0.114, 0.095, 0.082], { seg: 40 }), sf.leg);
  const hind = S.union(0.05, E([0.185, 0.245, 0.275], [0.36, 0.225, -0.13], [-14, 12, 8]), S.tube([[0.36, 0.12, -0.05], [0.385, 0.1, 0.07], [0.398, 0.095, 0.17]], [0.122, 0.105, 0.09]), sh.leg);
  const T = trunk.add(back(seat), 0.09).sub(back(S.union(0, sh.free, sf.free).mirrorX()), 0.012).add(back(hind.mirrorX()), 0.022).add(back(fore.mirrorX()), 0.03).inter(back(up(0)), 0.03).stroke2(arc([0.47, 0.225, -0.13], 0.285, 0.255, 0, 155, fromW), 0.036, -0.024, { taper: 0.4 }).stroke2([[0.25, 0.42, 0.33], [0.29, 0.3, 0.26], [0.28, 0.17, 0.24]].map(fromW), 0.026, -0.01, { taper: 0.4 });
  const sit = S.union(0.07, T, head), sitHoof = back(S.union(0, sf.hoof, sh.hoof).mirrorX());
  const lowS = (x, y, z) => { const [, Y, Z] = toW(x, y, z); return Math.max(1 - sstep(0.02, 0.07, Y), 1.7 * (1 - sstep(0.12, 0.21, Y)) * sstep(0.14, 0.22, Z) * (1 - sstep(0.29, 0.33, Math.abs(x)))); }; // 坐着时毛流正好竖直往下，前蹄冠的毛要剪短，不然一直拖到地把蹄子盖没

  return { H, joints: J, meta: {}, parts: {
    lie: part(lie, lowL), lieFur: coat(lie, lowL, 'lie'), lieHoof: shoe(lieHoof, 1300, (x, y, z) => ({ [z > 0.4 ? 'chest' : 'hips']: 1 })),
    sit: part(sit, lowS), sitFur: coat(sit, lowS, 'sit'), sitHoof: shoe(sitHoof, 1700, (x, y, z) => ({ [Math.abs(x) < 0.3 ? 'chest' : 'hips']: 1 })),
  } };
};
