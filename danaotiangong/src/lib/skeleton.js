// 标准人形骨架：雕刻（Node，离线）与演出（浏览器）共用同一份骨名、层级和静止姿态。
// 坐标：米；Y 向上；角色面朝 +Z；角色的左手在 +X。静止姿态为 A 字：双臂斜下约 48°，掌心朝大腿，拇指朝前(+Z)，两脚略分。
export const HIER = (() => {
  const h = [['hips', null], ['spine', 'hips'], ['chest', 'spine'], ['neck', 'chest'], ['head', 'neck'], ['jaw', 'head']];
  for (const s of 'LR') h.push(['brow' + s, 'head'], ['lidU' + s, 'head'], ['lidD' + s, 'head'], ['mouth' + s, 'head'], ['eye' + s, 'head']);
  for (const s of 'LR') h.push(['clav' + s, 'chest'], ['arm' + s, 'clav' + s], ['fore' + s, 'arm' + s], ['hand' + s, 'fore' + s], ['thumb' + s + '1', 'hand' + s], ['thumb' + s + '2', 'thumb' + s + '1'], ['index' + s + '1', 'hand' + s], ['index' + s + '2', 'index' + s + '1'], ['fing' + s + '1', 'hand' + s], ['fing' + s + '2', 'fing' + s + '1']);
  for (const s of 'LR') h.push(['leg' + s, 'hips'], ['shin' + s, 'leg' + s], ['foot' + s, 'shin' + s], ['toe' + s, 'foot' + s]);
  for (let i = 1; i <= 8; i++) h.push(['tail' + i, i === 1 ? 'hips' : 'tail' + (i - 1)]);
  return h;
})();
export const BONES = HIER.map((x) => x[0]);
export const PARENT = Object.fromEntries(HIER);
export const INDEX = Object.fromEntries(BONES.map((b, i) => [b, i]));

/**
 * 按比例生成静止姿态的关节坐标（米）。
 * H 身高（不含冠）；heads 几头身；leg 胯高占身高；shoulder 肩半宽/H；hip 胯半宽/H；arm 上臂+前臂长/H；armDeg 手臂下垂角；tail 是否有尾巴
 */
export function humanoid({ H = 1.5, heads = 5.4, leg = 0.46, shoulder = 0.118, hip = 0.056, arm = 0.37, armDeg = 48, stance = 1.15, tail = false, tailLen = 0.75 } = {}) {
  const hd = H / heads, J = {}, hipY = H * leg, neckY = H - hd * 1.16, L = neckY - hipY, r = (armDeg * Math.PI) / 180;
  J.hips = [0, hipY + L * 0.06, 0]; J.spine = [0, hipY + L * 0.3, -0.004 * H]; J.chest = [0, hipY + L * 0.58, -0.008 * H]; J.neck = [0, neckY, -0.006 * H]; J.head = [0, H - hd * 0.86, 0.004 * H];
  const F = [0, H - hd * 0.5, hd * 0.4]; // 面部中心
  J.jaw = [0, H - hd * 0.62, hd * 0.06];
  for (const s of ['L', 'R']) {
    const m = s === 'L' ? 1 : -1, sx = shoulder * H, sy = neckY - 0.03 * H;
    J['brow' + s] = [m * hd * 0.17, F[1] + hd * 0.13, F[2] + hd * 0.03]; J['eye' + s] = [m * hd * 0.165, F[1] + hd * 0.015, F[2] - hd * 0.06]; J['lidU' + s] = [...J['eye' + s]]; J['lidD' + s] = [...J['eye' + s]]; J['mouth' + s] = [m * hd * 0.13, F[1] - hd * 0.24, F[2] + hd * 0.04];
    J['clav' + s] = [m * sx * 0.28, sy, 0]; J['arm' + s] = [m * sx, sy - 0.006 * H, -0.004 * H];
    const d = [m * Math.cos(r), -Math.sin(r), 0], A = J['arm' + s], ua = arm * H * 0.52, fa = arm * H * 0.48, E = [A[0] + d[0] * ua, A[1] + d[1] * ua, A[2] - 0.006 * H], W = [E[0] + d[0] * fa, E[1] + d[1] * fa, E[2] + 0.014 * H];
    J['fore' + s] = E; J['hand' + s] = W; const k = 0.06 * H, P = (a, z, y = 0) => [W[0] + d[0] * k * a, W[1] + d[1] * k * a + y, W[2] + z * k];
    J['thumb' + s + '1'] = P(0.25, 0.5); J['thumb' + s + '2'] = P(0.72, 0.82); J['index' + s + '1'] = P(0.98, 0.33); J['index' + s + '2'] = P(1.42, 0.36); J['fing' + s + '1'] = P(0.98, -0.16); J['fing' + s + '2'] = P(1.42, -0.16);
    const hx = hip * H, fx = hx * stance;
    J['leg' + s] = [m * hx, hipY, 0]; J['shin' + s] = [m * (hx + fx) / 2, hipY * 0.52, 0.012 * H]; J['foot' + s] = [m * fx, 0.052 * H, -0.012 * H]; J['toe' + s] = [m * (fx + 0.008 * H), 0.016 * H, 0.066 * H];
  }
  // 尾根在后腰，弧形向后上翘；没有尾巴的角色也给出坐标（不绑权重即可）
  for (let i = 0; i < 8; i++) { const u = i / 7, a = tail ? tailLen * H : 0.01; J['tail' + (i + 1)] = [0, hipY + 0.02 * H + Math.sin(u * 2.2) * a * 0.42, -0.05 * H - a * 0.62 * Math.sin(u * 1.5)]; }
  return J;
}
/** 骨骼的“末端点”：用于胶囊权重与可视化 */
export function tips(J) {
  const T = {}; for (const [b, p] of HIER) { const c = HIER.filter((x) => x[1] === b && !/brow|lid|mouth|eye|jaw|tail1|leg|clav/.test(x[0])); T[b] = c.length ? J[c[0][0]] : null; }
  T.hips = J.spine; T.chest = J.neck; const up = (a, k) => { const q = J[PARENT[a]], x = J[a]; return [x[0] + (x[0] - q[0]) * k, x[1] + (x[1] - q[1]) * k, x[2] + (x[2] - q[2]) * k]; };
  T.head = [J.head[0], J.head[1] + (J.head[1] - J.neck[1]) * 2.4, J.head[2]];
  for (const s of 'LR') { T['thumb' + s + '2'] = up('thumb' + s + '2', 0.8); T['index' + s + '2'] = up('index' + s + '2', 0.9); T['fing' + s + '2'] = up('fing' + s + '2', 0.9); T['toe' + s] = up('toe' + s, 0.45); T['clav' + s] = J['arm' + s]; }
  T.tail8 = up('tail8', 1); return T;
}
