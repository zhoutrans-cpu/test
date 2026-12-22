// 玉帝的坐与站。雕刻（离线布料要知道身体在哪）与演出共用同一份姿势，袍子才贴得住人。
// 整套动作都发生在“御座坐标”里：原点是御座正中的地面，朝 +Z。人站起、让开一步，都是重心在动，根节点不动，袍摆因此能一直铺在台阶上。
export const YUDI_H = 2.0;
/** 布景要配合的御座与台阶（米，以演员根节点为原点）：座面、脚踏、平台边缘、向下的台阶 */
export const DAIS = { seatY: 0.55, seatFront: 0.4, seatHalf: 0.54, backZ: -0.42, footY: 0.1, footZ: [0.42, 0.86], footHalf: 0.62, edgeZ: 1.12, steps: 4, rise: 0.16, tread: 0.36 };
const L = (a, b, k) => a + (b - a) * k, M = (a, b, k) => a.map((x, i) => L(x, b[i], k)), S = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
export const ASIDE = -1.3;
/** rise 0 坐着 → 1 站直；aside 0 → 1 往他自己右手边让开一步 */
export function yudiPose(a, rise = 0, aside = 0) {
  const LL = a.LL, k = S(rise), mid = Math.sin(Math.PI * Math.min(1, rise)) , z = L(-0.02, 0.62 / LL, S(Math.min(1, rise * 1.15))) - aside * 0.12, x = (aside * ASIDE) / LL, q = Math.sin(Math.PI * aside);
  const arm = { p: M([0.07, -0.57, 0.62], [-0.13, -0.56, 0.42], k), pole: M([0.75, -0.5, -0.5], [0.9, -0.5, -0.4], k), fingers: M([-0.16, -0.22, 0.95], [-0.9, -0.15, 0.4], k), palm: M([0, -1, -0.35], [0.1, -0.2, -1], k), hand: k < 0.5 ? 'flat' : 'relax' };
  a.pose({ base: 'sit', hips: [x, L(-0.36, -0.02, k), z], lean: [L(-3, -1, k) + mid * 20, 0, q * 3], spine: [L(6, 5, k) + mid * 7, 0, -q * 3], head: [L(4, 7, k) - mid * 10, 0, 0], armL: arm, armR: arm,
    legL: { p: [0.1 + x, 0, L(0.42, z + 0.03, k)], foot: [0, 12], air: 0 }, legR: { p: [0.1 - x, 0, L(0.42, z - 0.03, k)], foot: [0, 12], air: 0 } });
  return a;
}
