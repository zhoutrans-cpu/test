// 有机塑件：鸱吻、脊兽、龙、祥云。隐式曲面在构建时现算，一次，全片复用。
import { nets, memo, Geo, smin, smax, sdCap, sdEll } from './prim.js';
/** 鸱吻：尾鳍高卷的鱼龙，口衔正脊。单位高约 1，朝 +x 的一端为外侧。 */
export function chiwen(detail = 2) {
  return memo('chiwen' + detail, () => {
    const f = (x, y, z) => {
      // 唐式鸱尾：一弯新月自脊上腾起，尖端内勾；外缘一圈放射鳍骨，与身子之间压一道深槽
      const r1 = Math.hypot(x + 0.28, y - 0.42), r2 = Math.hypot(x + 0.66, y - 0.72), e = 0.80 - r1, an = Math.atan2(y - 0.42, x + 0.28), S = (q) => { q = Math.min(1, Math.max(0, q)); return q * q * (3 - 2 * q); };
      const cre = Math.max(r1 - 0.80 - 0.022 * Math.cos(an * 26), 0.66 - r2, y < 0.4 ? -(x + 0.34) : -1), fin = S((0.24 - e) / 0.05), body = (0.19 - 0.09 * y) * Math.sqrt(Math.max(0.05, 1 - Math.pow(Math.min(1, Math.max(0, (e - 0.24) / 0.5)) - 0.35, 2) * 1.3)), t = body * (1 - fin) + (0.075 - 0.02 * y + 0.022 * Math.cos(an * 26)) * fin - 0.03 * Math.exp(-Math.pow((e - 0.23) / 0.022, 2));
      let d = smax(cre, Math.abs(z) - t, 0.035);
      // 头：吻部向内咬住正脊
      d = smin(d, sdEll(x, y, z, [-0.10, 0.20, 0], [0.30, 0.20, 0.17]), 0.06); d = smax(d, -sdEll(x, y, z, [-0.40, 0.12, 0], [0.24, 0.075, 0.3]), 0.03);
      d = smin(d, sdCap(x, y, z, [-0.16, 0.33, 0.0], [-0.42, 0.30, 0], 0.075, 0.055), 0.04); const az = Math.abs(z); d = smin(d, sdEll(x, y, az, [-0.17, 0.33, 0.12], [0.06, 0.055, 0.05]), 0.015); d = smin(d, sdCap(x, y, az, [-0.08, 0.38, 0.1], [0.14, 0.52, 0.17], 0.035, 0.01), 0.02);
      return d;
    };
    return nets(f, [-0.7, -0.08, -0.3], [0.62, 1.2, 0.3], detail > 1 ? 0.042 : detail ? 0.06 : 0.09, { mode: 0, aoR: 0.08 });
  }, true);
}
/** 脊兽：蹲坐昂首。单位高约 1，面朝 +z */
export function beast(fine = true) {
  return memo('beast' + fine, () => nets((x, y, z) => { const a = Math.abs(x); let d = sdEll(x, y, z, [0, 0.26, -0.12], [0.2, 0.25, 0.26]); d = smin(d, sdCap(x, y, z, [0, 0.3, -0.05], [0, 0.62, 0.14], 0.17, 0.12), 0.08); d = smin(d, sdEll(x, y, z, [0, 0.78, 0.18], [0.14, 0.14, 0.17]), 0.05); d = smin(d, sdCap(x, y, z, [0, 0.74, 0.3], [0, 0.73, 0.42], 0.075, 0.06), 0.03); d = smin(d, sdCap(a, y, z, [0.1, 0.45, 0.12], [0.11, 0.02, 0.22], 0.06, 0.055), 0.04); d = smin(d, sdCap(a, y, z, [0.08, 0.88, 0.1], [0.12, 1.04, 0.0], 0.045, 0.012), 0.02); d = smin(d, sdCap(x, y, z, [0, 0.2, -0.34], [0, 0.72, -0.36], 0.06, 0.09), 0.06); return Math.max(d, -y); }, [-0.32, -0.04, -0.52], [0.32, 1.12, 0.52], fine ? 0.07 : 0.115, { aoR: 0.1 }), true);
}

// ———————————————— 龙
import * as THREE from 'three';
import { sweep, prism, lathe, M4b, M4 } from './prim.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
/** 龙头：+z 为吻向，y 向上，长约 1.1。张口，鹿角，火焰鬣 */
export function dragonHead(fine = true) {
  return memo('dhead' + fine, () => {
    const tuft = []; for (let i = 0; i < 9; i++) { const a = -0.9 + (i / 8) * 2.5, r0 = 0.17; const c = Math.cos(a), s = Math.sin(a), L = 0.50 + 0.14 * Math.sin(i * 2.4); tuft.push([[c * r0, 0.03 + s * r0, -0.16], [c * (r0 + 0.17), 0.03 + s * (r0 + 0.14), -0.16 - L * 0.5], [c * (r0 + 0.16) + 0.02, 0.10 + s * (r0 + 0.30), -0.16 - L]]); }
    const chain = (x, y, z, P, r0, r1, k = 0.02) => { let d = 9; const n = P.length - 1; for (let i = 0; i < n; i++) d = smin(d, sdCap(x, y, z, P[i], P[i + 1], r0 + ((r1 - r0) * i) / n, r0 + ((r1 - r0) * (i + 1)) / n), k); return d; };
    const f = (x, y, z) => {
      const a = Math.abs(x);
      let d = sdEll(x, y, z, [0, 0.10, -0.06], [0.23, 0.19, 0.28]);
      d = smin(d, sdCap(x, y * 1.12, z, [0, 0.10, 0.10], [0, 0.07, 0.54], 0.165, 0.115), 0.08);
      d = smin(d, sdEll(x, y, z, [0, 0.135, 0.58], [0.145, 0.085, 0.10]), 0.05); d = smin(d, sdEll(a, y, z, [0.085, 0.185, 0.585], [0.055, 0.05, 0.065]), 0.03); d = smax(d, -sdEll(a, y, z, [0.095, 0.175, 0.655], [0.026, 0.024, 0.05]), 0.02);
      d = smin(d, sdCap(x, y, z, [0, 0.20, 0.44], [0, 0.23, 0.10], 0.045, 0.06), 0.05);
      // 下颌
      d = smin(d, chain(x, y, z, [[0, -0.06, -0.06], [0, -0.17, 0.18], [0, -0.23, 0.47]], 0.13, 0.075, 0.05), 0.05); d = smin(d, sdEll(x, y, z, [0, -0.23, 0.50], [0.09, 0.05, 0.07]), 0.04);
      d = smax(d, -sdEll(x, y + (z - 0.3) * 0.14, z, [0, -0.045, 0.42], [0.125, 0.085, 0.36]), 0.03);
      d = smin(d, chain(x, y, z, [[0, -0.12, 0.12], [0, -0.13, 0.36], [0, -0.07, 0.56]], 0.05, 0.022), 0.02); // 舌
      for (const [zz, yy, L] of [[0.56, 0.03, 0.12], [0.44, 0.02, 0.06], [0.34, 0.01, 0.06], [0.24, 0.0, 0.05]]) d = Math.min(d, sdCap(a, y, z, [0.095, yy, zz], [0.092, yy - L, zz + 0.012], 0.022, 0.004)); for (const [zz, yy, L] of [[0.50, -0.20, 0.11], [0.40, -0.18, 0.06], [0.30, -0.15, 0.05]]) d = Math.min(d, sdCap(a, y, z, [0.07, yy, zz], [0.078, yy + L, zz + 0.01], 0.02, 0.004));
      // 眉弓、眼窝、颊
      d = smin(d, chain(a, y, z, [[0.07, 0.25, 0.27], [0.16, 0.30, 0.15], [0.235, 0.30, -0.02], [0.27, 0.36, -0.15]], 0.055, 0.02), 0.035); d = smax(d, -sdEll(a, y, z, [0.17, 0.195, 0.19], [0.062, 0.052, 0.075]), 0.025);
      d = smin(d, sdEll(a, y, z, [0.18, 0.0, -0.02], [0.10, 0.13, 0.15]), 0.05); d = smin(d, chain(a, y, z, [[0.12, 0.05, 0.50], [0.17, 0.02, 0.30], [0.21, -0.05, 0.10]], 0.03, 0.045), 0.03);
      // 耳
      d = smin(d, sdCap(a, y, z, [0.22, 0.20, -0.12], [0.42, 0.30, -0.30], 0.055, 0.012), 0.03);
      // 角
      d = smin(d, chain(a, y, z, [[0.10, 0.26, -0.06], [0.17, 0.42, -0.22], [0.21, 0.62, -0.40], [0.17, 0.84, -0.46]], 0.052, 0.016), 0.03); d = smin(d, sdCap(a, y, z, [0.18, 0.46, -0.26], [0.33, 0.58, -0.38], 0.034, 0.008), 0.03); d = smin(d, sdCap(a, y, z, [0.20, 0.62, -0.40], [0.26, 0.70, -0.60], 0.028, 0.006), 0.02);
      for (const t of tuft) { d = smin(d, sdCap(a, y, z, t[0], t[1], 0.075, 0.05), 0.04); d = smin(d, sdCap(a, y, z, t[1], t[2], 0.05, 0.006), 0.03); }
      d = smin(d, chain(a, y, z, [[0.05, -0.28, 0.42], [0.07, -0.42, 0.38], [0.04, -0.56, 0.44]], 0.04, 0.008), 0.03);
      d = smin(d, chain(x, y, z, [[0, 0.02, -0.2], [0, -0.04, -0.45]], 0.19, 0.18), 0.08);
      return d;
    };
    return nets(f, [-0.56, -0.62, -0.82], [0.56, 0.92, 0.72], fine ? 0.03 : 0.048, { mode: 0, aoR: 0.07 });
  }, true);
}
/** 龙爪连前臂：原点在肩，+z 向前伸，y 为离开附着面的方向。长约 1 */
export const dragonLeg = (fine = true) => memo('dleg' + fine, () => {
  const C = []; for (let i = 0; i < 4; i++) { const a = (i - 1.5) * 0.42; C.push([[Math.sin(a) * 0.04, 0.02, 0.66], [Math.sin(a) * 0.22, 0.10, 0.66 + Math.cos(a) * 0.18], [Math.sin(a) * 0.32, -0.02, 0.66 + Math.cos(a) * 0.31]]); } C.push([[0, 0.02, 0.62], [0.10, 0.09, 0.50], [0.14, -0.03, 0.42]]);
  return nets((x, y, z) => { let d = sdCap(x, y, z, [0, 0.06, 0], [-0.22, 0.16, 0.28], 0.17, 0.11); d = smin(d, sdCap(x, y, z, [-0.22, 0.16, 0.28], [0, 0.04, 0.62], 0.10, 0.07), 0.06); d = smin(d, sdEll(x, y, z, [0, 0.03, 0.66], [0.10, 0.07, 0.10]), 0.05); for (const c of C) { d = smin(d, sdCap(x, y, z, c[0], c[1], 0.05, 0.045), 0.02); d = smin(d, sdCap(x, y, z, c[1], c[2], 0.042, 0.005), 0.015); } for (let i = 0; i < 3; i++) d = smin(d, sdCap(x, y, z, [-0.22, 0.18, 0.26], [-0.44 - i * 0.02, 0.20 + i * 0.05, 0.10 - i * 0.12], 0.05, 0.004), 0.03); return d; }, [-0.6, -0.16, -0.24], [0.45, 0.42, 1.1], fine ? 0.042 : 0.062, { aoR: 0.06 });
}, true);
const FIN = () => memo('dfin', () => prism([[-0.55, 0], [0.55, 0], [0.42, 0.35], [0.05, 0.75], [-0.55, 1.0], [-0.42, 0.55]], 0.12, 0));

/**
 * 沿任意曲线的龙身：path 点列（尾→颈），ups 逐点的“背脊方向”，R 最粗处半径。往 kit 里放 mat 材质的合并网格。
 * legs: [[u, 左右±1, 前后翻转], …]；head: { dir, up, s } 不给则取末端切向
 */
export function dragonBody(k, path, ups, R, { mat = 'gold', headDir, headUp, headS = 3.1, legs = [[0.30, 1], [0.36, -1], [0.72, 1], [0.78, -1]], eye = 'lamp', fine = true, whisk = 1 } = {}) {
  const n = path.length, rad = (u) => (u < 0.45 ? 0.10 + 0.90 * Math.pow(Math.sin((u / 0.45) * Math.PI * 0.5), 0.8) : u > 0.75 ? 1 - 0.30 * Math.pow((u - 0.75) / 0.25, 1.2) : 1), S = fine ? 14 : 9, prof = Array.from({ length: S }, (_, j) => { const a = (j / S) * Math.PI * 2 - Math.PI / 2; return [Math.cos(a) * R, Math.sin(a) * R * 0.94]; });
  const g = sweep(prof, path, { up: ups, scale: rad, mode: 1 }), N = 14, c = 2 * Math.PI * R; for (let i = 0; i < g.count; i++) { g.u[i * 2] = (g.u[i * 2] / c) * N; g.u[i * 2 + 1] = -(g.u[i * 2 + 1] / c) * N * 1.15; } k.put(mat, g);
  let L = 0; const l = [0]; for (let i = 1; i < n; i++) l.push((L += path[i].distanceTo(path[i - 1])));
  const frame = (u) => { const w = u * L; let i = 1; while (i < n - 1 && l[i] < w) i++; const t = (w - l[i - 1]) / (l[i] - l[i - 1]), p = path[i - 1].clone().lerp(path[i], t), T = path[i].clone().sub(path[i - 1]).normalize(), U = ups[i - 1].clone().lerp(ups[i], t); const X = T.clone().cross(U).normalize(); U.crossVectors(X, T).normalize(); return { p, T, U, X }; };
  const nf = Math.floor(L / (R * 0.62)); for (let i = 2; i < nf; i++) { const u = i / nf; if (u > 0.97) break; const { p, T, U, X } = frame(u), r = R * rad(u), h = R * (0.55 + 0.25 * Math.sin(i * 1.7)) * Math.min(1, rad(u) * 1.4); k.put(mat, FIN(), M4b(p.clone().addScaledVector(U, r * 0.84), T.clone(), U.clone(), X.clone()).multiply(M4(0, 0, 0, 0, R * 0.62, h, R * 0.8))); }
  for (const [u, s, back] of legs) { const { p, T, U, X } = frame(u), r = R * rad(u), z = X.clone().multiplyScalar(s).addScaledVector(T, back ? -0.35 : 0.75).normalize(), y = U.clone(), x = y.clone().cross(z).normalize(); y.crossVectors(z, x); k.put(mat, dragonLeg(fine), M4b(p.clone().addScaledVector(X, s * r * 0.55).addScaledVector(U, -r * 0.1), x, y, z).multiply(M4(0, 0, 0, 0, R * 2.5))); }
  { const { p, T, U } = frame(0.004), z = T.clone().negate(), x = U.clone().cross(z).normalize(); for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.34, d = z.clone().multiplyScalar(Math.cos(a)).addScaledVector(x, Math.sin(a)), q = []; for (let j = 0; j <= 6; j++) { const v = j / 6; q.push(p.clone().addScaledVector(d, v * R * 2.6).addScaledVector(U, Math.sin(v * 2.6) * R * 0.5)); } k.put(mat, sweep([[-0.5, 0], [0, 0.22], [0.5, 0], [0, -0.22]].map(([a2, b]) => [a2 * R * 0.5, b * R * 0.5]), q, { up: U, scale: (v) => Math.sin(Math.min(1, v + 0.12) * Math.PI) * 0.9 + 0.05 })); } } // 尾焰
  const e = path[n - 1], z = (headDir || path[n - 1].clone().sub(path[n - 2])).clone().normalize(), x = (headUp || ups[n - 1]).clone().cross(z).normalize(), y = z.clone().cross(x), s = R * headS, H = M4b(e.clone().addScaledVector(z, s * 0.32), x, y, z).multiply(M4(0, 0, 0, 0, s)); k.put(mat, dragonHead(fine), H);
  for (const q of [1, -1]) {
    k.put(eye, lathe([[0.001, -0.045], [0.032, -0.032], [0.045, 0], [0.032, 0.032], [0.001, 0.045]], 10, { mode: 1, sharp: 90 }), H.clone().multiply(M4(q * 0.158, 0.195, 0.20)));
    if (whisk) { const w = []; for (let i = 0; i <= 16; i++) { const v = i / 16; w.push(V(q * (0.10 + 0.55 * Math.sin(v * 1.9)), 0.10 + 0.20 * Math.sin(v * 5.2) - 0.32 * v, 0.62 - 0.75 * v * v + 0.18 * Math.sin(v * 4))); } k.put(mat, sweep([[-0.02, 0], [0, 0.016], [0.02, 0], [0, -0.016]], w, { scale: (v) => 1.15 - v }), H); }
  }
  return { head: H };
}
/** 盘龙：绕圆柱上升。Rc 柱半径，y0..y1 盘绕区间，turns 圈数，phase 起始角；龙头探出柱外，朝向 face 角 */
export function coilDragon(k, { Rc, y0, y1, turns = 1.8, R = Rc * 0.36, dir = 1, face = Math.PI / 2, mat = 'gold', fine = true, headOut = 1.6, eye } = {}) {
  const n = Math.round(turns * (fine ? 44 : 26)), path = [], ups = [], H = y1 - y0, a1 = face - dir * 0.55;
  for (let i = 0; i <= n; i++) { const u = i / n, a = a1 - dir * (1 - u) * turns * Math.PI * 2, wob = Math.sin(u * Math.PI * turns * 2.3) * R * 0.5, r = Rc + R * (0.62 + 0.25 * Math.sin(u * 9)); path.push(V(Math.cos(a) * r, y0 + H * (0.08 * u + 0.92 * Math.pow(u, 1.06)) + wob, Math.sin(a) * r)); ups.push(V(Math.cos(a), 0.12, Math.sin(a)).normalize()); }
  // 颈部离柱，弓起后探头
  const e = path[n], t = V(-Math.sin(face) * dir, 0, Math.cos(face) * dir), o = V(Math.cos(face), 0, Math.sin(face)); const m = 12; for (let i = 1; i <= m; i++) { const u = i / m; path.push(e.clone().addScaledVector(t, Rc * 0.55 * Math.sin(u * 1.8)).addScaledVector(o, R * headOut * 1.9 * Math.pow(u, 1.25)).add(V(0, R * (2.6 * Math.sin(u * 2.2) - 0.2 * u), 0))); ups.push(o.clone().multiplyScalar(1 - u * 0.9).add(V(0, 0.12 + u, 0)).normalize()); }
  return dragonBody(k, path, ups, R, { mat, fine, eye, headDir: o.clone().addScaledVector(t, 0.28).add(V(0, -0.16, 0)), headUp: V(0, 1, 0) });
}
/** 祥云：几朵相扣的卷云头，尾部拖出流线。宽约 2，朝 +z，可作浮雕、柱脚、台基装饰 */
export const xiangyun = (fine = true) => memo('xiangyun' + fine, () => {
  const H = [[-0.55, 0.02, 0.34, 1], [0.0, 0.26, 0.42, -1], [0.55, 0.0, 0.32, -1], [-0.15, -0.14, 0.26, 1], [0.28, -0.12, 0.24, -1]];
  return nets((x, y, z) => { let d = 9; for (const [cx, cy, r, s] of H) { const X = (x - cx) / r, Y = (y - cy) / r, q = Math.hypot(X, Y), a = Math.atan2(Y, X * s), sp = 0.5 + 0.5 * Math.cos(6.2832 * q * 1.9 - a), th = 0.20 * Math.sqrt(Math.max(0, 1 - q * q * 0.86)) * (0.55 + 0.45 * sp) + 0.02; d = smin(d, Math.max((q - 1) * r, Math.abs(z) - th * r * 1.6), 0.03); } for (const [yy, x0, x1] of [[-0.30, -1.15, 0.9], [-0.20, -0.9, 1.2]]) d = smin(d, Math.max(Math.abs(y - yy - 0.05 * Math.sin(x * 4)) - 0.05 * (1 - Math.pow((x - (x0 + x1) / 2) / ((x1 - x0) / 2), 2)), Math.abs(z) - 0.08), 0.04); return d * 0.8; }, [-1.25, -0.48, -0.32], [1.25, 0.78, 0.32], fine ? 0.042 : 0.07, { aoR: 0.06 });
}, true);
