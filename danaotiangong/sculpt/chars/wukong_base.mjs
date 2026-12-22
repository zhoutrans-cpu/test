// 悟空的骨架与粗胎：身体(wukong.mjs)与披挂(wukong_gear.mjs)两份雕刻共用，保证衣甲合身。
// 归“悟空·身”负责；关节比例定了就别再动（披挂同事正照着它做），要改脸上五官的关节请在 wukong.mjs 里改。
import { humanoid } from '../../src/lib/skeleton.js';
import * as S from '../lib/sdf.mjs';
export const H = 1.5, HEADS = 5.2, HD = H / HEADS; // HD 头高（不含冠与竖起的头毛）
/** 每次返回新的一份，免得互相改 */
export const joints = () => humanoid({ H, heads: HEADS, leg: 0.445, shoulder: 0.122, hip: 0.055, arm: 0.43, armDeg: 50, stance: 1.2, tail: true, tailLen: 0.66 });
/** 头心：头部造型都以它为原点、以 HD 为单位 */
export const HC = [0, H - HD * 0.5, 0.005];
/** 粗胎：精瘦、宽肩窄腰、长臂。披挂贴着它外扩；真身请控制在它外面 6 毫米以内 */
export function rough() {
  const J = joints(), v = S.v3;
  const torso = S.union(0.05,
    S.ellipsoid([0.142, 0.13, 0.104], [0, J.chest[1] + 0.05, -0.016], [-10, 0, 0]), S.ellipsoid([0.096, 0.12, 0.078], [0, J.spine[1] + 0.02, 0.002]), S.ellipsoid([0.094, 0.078, 0.082], [0, J.hips[1] - 0.002, -0.004]),
    S.capsule([0, J.neck[1] - 0.04, -0.012], [0, J.head[1], 0.004], 0.05, 0.046), S.capsule([0.05, J.neck[1] - 0.03, -0.01], v.add(J.armL, [-0.012, 0.004, 0]), 0.042, 0.05).mirrorX(0.02));
  const arm = S.tube([J.armL, v.mix(J.armL, J.foreL, 0.38), v.mix(J.armL, J.foreL, 0.85), J.foreL, v.mix(J.foreL, J.handL, 0.3), v.mix(J.foreL, J.handL, 0.8), J.handL], [0.05, 0.046, 0.034, 0.035, 0.04, 0.028, 0.025], { seg: 40 });
  const leg = S.tube([v.add(J.legL, [-0.004, 0.02, 0]), v.mix(J.legL, J.shinL, 0.35), v.mix(J.legL, J.shinL, 0.9), v.mix(J.shinL, J.footL, 0.25), v.mix(J.shinL, J.footL, 0.75), J.footL], [0.066, 0.066, 0.046, 0.049, 0.033, 0.031], { seg: 40 });
  const foot = S.tube([[J.footL[0], 0.032, J.footL[2] - 0.028], [J.footL[0], 0.034, J.footL[2] + 0.03], [J.toeL[0], 0.022, J.toeL[2] + 0.05]], [[0.03, 0.03], [0.034, 0.03], [0.044, 0.018]], { up: [0, 1, 0] });
  const hand = S.tube([J.handL, v.mix(J.handL, J.fingL1, 0.5), J.fingL1, J.fingL2], [[0.022, 0.018], [0.036, 0.018], [0.036, 0.013], [0.028, 0.009]], { up: [1, 0, 0] });
  const head = S.union(0.05, S.ellipsoid([HD * 0.4, HD * 0.43, HD * 0.42], v.add(HC, [0, HD * 0.05, -HD * 0.04])), S.ellipsoid([HD * 0.24, HD * 0.2, HD * 0.24], v.add(HC, [0, -HD * 0.2, HD * 0.18])));
  return { J, torso, arm, leg, foot, hand, head, body: S.union(0.03, torso, arm.mirrorX(), leg.mirrorX(0.01), foot.mirrorX(), hand.mirrorX(), head) };
}
