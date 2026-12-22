// 解算用的小数学：向量是 [x,y,z]，四元数是 [x,y,z,w]，全部写进传入的 o，避免每帧产生垃圾。
// 骨骼的静止朝向一律是单位旋转，所以“骨骼旋转”就是从静止姿态转到当前姿态的模型空间旋转。
export const D2R = Math.PI / 180;
export const v3 = (x = 0, y = 0, z = 0) => [x, y, z];
export const qt = () => [0, 0, 0, 1];
export const vset = (o, x, y, z) => { o[0] = x; o[1] = y; o[2] = z; return o; };
export const vcopy = (o, a) => { o[0] = a[0]; o[1] = a[1]; o[2] = a[2]; return o; };
export const vadd = (o, a, b) => vset(o, a[0] + b[0], a[1] + b[1], a[2] + b[2]);
export const vsub = (o, a, b) => vset(o, a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const vmad = (o, a, b, k) => vset(o, a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k);
export const vmix = (o, a, b, k) => vset(o, a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k);
export const vscale = (o, a, k) => vset(o, a[0] * k, a[1] * k, a[2] * k);
export const vdot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const vlen = (a) => Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]);
export const vcross = (o, a, b) => vset(o, a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]);
export const vnorm = (o, a) => { const l = vlen(a); return l > 1e-9 ? vscale(o, a, 1 / l) : vset(o, 0, 1, 0); };
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

export const qcopy = (o, a) => { o[0] = a[0]; o[1] = a[1]; o[2] = a[2]; o[3] = a[3]; return o; };
export const qset = (o, x, y, z, w) => { o[0] = x; o[1] = y; o[2] = z; o[3] = w; return o; };
export const qmul = (o, a, b) => { const [ax, ay, az, aw] = a, [bx, by, bz, bw] = b; return qset(o, aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx, aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz); };
export const qconj = (o, a) => qset(o, -a[0], -a[1], -a[2], a[3]);
export const qnorm = (o, a) => { const l = Math.hypot(a[0], a[1], a[2], a[3]) || 1; return qset(o, a[0] / l, a[1] / l, a[2] / l, a[3] / l); };
export const qrot = (o, q, v) => {
  const x = v[0], y = v[1], z = v[2], qx = q[0], qy = q[1], qz = q[2], qw = q[3];
  const tx = 2 * (qy * z - qz * y), ty = 2 * (qz * x - qx * z), tz = 2 * (qx * y - qy * x);
  return vset(o, x + qw * tx + qy * tz - qz * ty, y + qw * ty + qz * tx - qx * tz, z + qw * tz + qx * ty - qy * tx);
};
export const qaxis = (o, ax, rad) => { const s = Math.sin(rad / 2); return qset(o, ax[0] * s, ax[1] * s, ax[2] * s, Math.cos(rad / 2)); };
/** 角度制 [俯仰(正=前弯/低头), 转(正=向自己左边), 侧(正=歪向自己左边)]，先侧、再俯仰、再转 */
export const qeul = (o, pitch, yaw, side) => {
  const a = pitch * D2R * 0.5, b = yaw * D2R * 0.5, c = -side * D2R * 0.5, sx = Math.sin(a), cx = Math.cos(a), sy = Math.sin(b), cy = Math.cos(b), sz = Math.sin(c), cz = Math.cos(c);
  return qset(o, cy * sx * cz + sy * cx * sz, sy * cx * cz - cy * sx * sz, cy * cx * sz - sy * sx * cz, cy * cx * cz + sy * sx * sz);
};
export const qslerp = (o, a, b, t) => {
  let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = 1; if (d < 0) { d = -d; s = -1; }
  let k0 = 1 - t, k1 = t; if (d < 0.9995) { const th = Math.acos(d), sn = Math.sin(th); k0 = Math.sin((1 - t) * th) / sn; k1 = Math.sin(t * th) / sn; }
  k1 *= s; return qnorm(o, [a[0] * k0 + b[0] * k1, a[1] * k0 + b[1] * k1, a[2] * k0 + b[2] * k1, a[3] * k0 + b[3] * k1]);
};
/** 从单位向量 a 转到 b 的最小旋转；maxRad 限幅 */
export const qfromTo = (o, a, b, maxRad = 9) => {
  const d = Math.min(1, Math.max(-1, vdot(a, b))), ax = vcross([0, 0, 0], a, b), l = vlen(ax);
  if (l < 1e-7) { if (d > 0) return qset(o, 0, 0, 0, 1); const p = Math.abs(a[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0]; vcross(ax, a, p); vnorm(ax, ax); return qaxis(o, ax, Math.min(Math.PI, maxRad)); }
  vscale(ax, ax, 1 / l); return qaxis(o, ax, Math.min(Math.atan2(l, d), maxRad));
};
/** 三个正交单位列向量 → 四元数 */
export const qbasis = (o, x, y, z) => {
  const m00 = x[0], m10 = x[1], m20 = x[2], m01 = y[0], m11 = y[1], m21 = y[2], m02 = z[0], m12 = z[1], m22 = z[2], t = m00 + m11 + m22;
  if (t > 0) { const s = 0.5 / Math.sqrt(t + 1); return qset(o, (m21 - m12) * s, (m02 - m20) * s, (m10 - m01) * s, 0.25 / s); }
  if (m00 > m11 && m00 > m22) { const s = 2 * Math.sqrt(1 + m00 - m11 - m22); return qset(o, 0.25 * s, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s); }
  if (m11 > m22) { const s = 2 * Math.sqrt(1 + m11 - m00 - m22); return qset(o, (m01 + m10) / s, 0.25 * s, (m12 + m21) / s, (m02 - m20) / s); }
  const s = 2 * Math.sqrt(1 + m22 - m00 - m11); return qset(o, (m02 + m20) / s, (m12 + m21) / s, 0.25 * s, (m10 - m01) / s);
};
const X = v3(), Y = v3(), Z = v3();
/** 以 dir 为主轴、尽量靠近 n 为法线的坐标架 */
export const qframe = (o, dir, n) => {
  vnorm(X, dir); vmad(Z, n, X, -vdot(n, X)); if (vlen(Z) < 1e-5) { vset(Z, X[1], X[2], X[0]); vmad(Z, Z, X, -vdot(Z, X)); }
  vnorm(Z, Z); vcross(Y, Z, X); return qbasis(o, X, Y, Z);
};

const C = v3(), P = v3();
/**
 * 两骨 IK。S 根，T 目标，pole 肘/膝朝向，a/b 骨长。
 * 软极限：伸到 soft 比例之后越来越“够不着”，关节不会在打直的一瞬间弹跳。
 * 输出：mid 中间关节，end 实际末端，nrm 铰链法线（两段骨头共用，保证肘膝只朝一个方向弯）
 */
export function twoBone(S, T, pole, a, b, soft, mid, end, nrm) {
  vsub(C, T, S); let d = vlen(C); const L = a + b;
  if (d < 1e-5) { vset(C, 0, -1, 0); d = 1e-5; } else vscale(C, C, 1 / d);
  const ds = L * soft, room = L * 0.9995 - ds;
  if (d > ds) d = ds + room * (1 - Math.exp(-(d - ds) / room));
  const lo = Math.max(Math.abs(a - b) * 1.02, L * 0.16); if (d < lo) d = lo - (lo - d) * 0.15; d = Math.max(d, Math.abs(a - b) + 1e-4);
  vmad(P, pole, C, -vdot(pole, C)); if (vlen(P) < 1e-4) { vset(P, C[1], C[2], -C[0]); vmad(P, P, C, -vdot(P, C)); } vnorm(P, P);
  const x = (d * d + a * a - b * b) / (2 * d), y = Math.sqrt(Math.max(0, a * a - x * x));
  vset(mid, S[0] + C[0] * x + P[0] * y, S[1] + C[1] * x + P[1] * y, S[2] + C[2] * x + P[2] * y);
  vmad(end, S, C, d); vcross(nrm, C, P); return d;
}
