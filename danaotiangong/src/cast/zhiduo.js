// 悟空的旧直裰（第八幕 lu）怎么动。归“悟空·装”，由 wukong_gear.js 装上；雕刻那边（sculpt/chars/_zhiduo.mjs）用的是同一套蒙皮算式。
// 布料解算在离线时做：同一件衣服在十来个剧中姿势里各解一次，都反蒙皮回静止姿态存着。放映时
//   ① 看两只胳膊此刻的样子像哪几个姿势（左右分开看），按像的程度把几份形状掺起来；
//   ② 用对偶四元数蒙到骨架上（普通的矩阵蒙皮一抬手肩头就塌，掺出来的形状也会跟着炸）；
//   ③ 袖子垂着的那一兜再叠一点惯性：挥手时布慢半拍才跟上来；最后不许插进小臂。
// 每帧在 CPU 上算五千来个顶点，不到一毫秒；看不见时不算。
import { INDEX as I } from '../lib/skeleton.js';

/** 虎皮裙（hupi）与直裰下摆（buT）的格子：一整片围一圈，开口在左前。蹲姿是离线铺好的（sculpt/chars/_zhiduo_qun.mjs），两边必须用同一张 */
export const QA0 = 0.42, QSPAN = Math.PI * 2 + 0.16;
export const QUN = {
  hupi: { nu: 41, nv: 9, R0: 0.112, rOut: 0.158, bend: 0.3, len: (u) => { const e = Math.min(u, 1 - u); return 0.232 + 0.075 * Math.exp(-e * e * 260) + 0.014 * Math.sin(u * 23) + 0.012 * Math.sin(u * 41 + 1); } },
  buT: { nu: 37, nv: 11, R0: 0.105, rOut: 0.152, bend: 0.16, len: (u) => 0.37 + 0.012 * Math.sin(u * 19) },
};
export const qunAt = (o, u, v) => { const a = QA0 + u * QSPAN, k = 0.018 * (u - 0.5), ov = Math.min(u, 1 - u) < 0.06 ? (u > 0.5 ? 0.009 : -0.004) : 0, r = o.R0 + (o.rOut - o.R0) * Math.pow(v, 0.8) + ov + k * 0.2 + 0.011 * v * Math.cos(a * 7 + 1.2), y = 0.792 - v * o.len(u); return [Math.sin(a) * r, y, Math.cos(a) * r * (0.94 + (0.9 - 0.94) * v) - 0.004]; };

const smooth = (x) => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
const rotI = (q, x, y, z, o) => { const a = -q[0], b = -q[1], c = -q[2], w = q[3], tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); o[0] = x + w * tx + b * tz - c * ty; o[1] = y + w * ty + c * tx - a * tz; o[2] = z + w * tz + a * ty - b * tx; return o; };
/** 骨头 → 对偶四元数：静止位置 r、此刻位置 p、转动 q */
export function dualQ(o, k, r, p, q) {
  const [x, y, z, w] = q, tx = 2 * (y * r[2] - z * r[1]), ty = 2 * (z * r[0] - x * r[2]), tz = 2 * (x * r[1] - y * r[0]);
  const a = p[0] - (r[0] + w * tx + y * tz - z * ty), b = p[1] - (r[1] + w * ty + z * tx - x * tz), c = p[2] - (r[2] + w * tz + x * ty - y * tx);
  o[k] = x; o[k + 1] = y; o[k + 2] = z; o[k + 3] = w; o[k + 4] = 0.5 * (a * w + b * z - c * y); o[k + 5] = 0.5 * (-a * z + b * w + c * x); o[k + 6] = 0.5 * (a * y - b * x + c * w); o[k + 7] = -0.5 * (a * x + b * y + c * z);
}
/** 按权重（si 骨号，sw 0..255）掺出一个刚体变换，写进 m：0..3 转动，4..6 平移 */
export function mixQ(m, D, si, sw, j) {
  const b0 = si[j] * 8; let a0 = 0, a1 = 0, a2 = 0, a3 = 0, a4 = 0, a5 = 0, a6 = 0, a7 = 0;
  for (let e = 0; e < 4; e++) { let w = sw[j + e]; if (!w) continue; const b = si[j + e] * 8; if (e && D[b] * D[b0] + D[b + 1] * D[b0 + 1] + D[b + 2] * D[b0 + 2] + D[b + 3] * D[b0 + 3] < 0) w = -w; a0 += D[b] * w; a1 += D[b + 1] * w; a2 += D[b + 2] * w; a3 += D[b + 3] * w; a4 += D[b + 4] * w; a5 += D[b + 5] * w; a6 += D[b + 6] * w; a7 += D[b + 7] * w; }
  const l = 1 / Math.sqrt(a0 * a0 + a1 * a1 + a2 * a2 + a3 * a3); a0 *= l; a1 *= l; a2 *= l; a3 *= l; a4 *= l; a5 *= l; a6 *= l; a7 *= l;
  m[0] = a0; m[1] = a1; m[2] = a2; m[3] = a3; m[4] = 2 * (-a7 * a0 + a4 * a3 - a5 * a2 + a6 * a1); m[5] = 2 * (-a7 * a1 + a4 * a2 + a5 * a3 - a6 * a0); m[6] = 2 * (-a7 * a2 - a4 * a1 + a5 * a0 + a6 * a3); return m;
}
/** 一只胳膊此刻的样子：上臂、小臂的方向，加上“往下”在胸口坐标里朝哪（弓腰、蹲着时布往前坠）。左右镜像成同一个说法 */
const f0 = [0, 0, 0];
export function feat(pos, rot, up, s, o = []) {
  const q = rot[I.chest], g = s === 'L' ? 1 : -1, a = pos[I['arm' + s]], b = pos[I['fore' + s]], c = pos[I['hand' + s]], put = (k, x, y, z, w) => { const l = w / (Math.hypot(x, y, z) || 1); rotI(q, x * l, y * l, z * l, f0); o[k] = f0[0] * g; o[k + 1] = f0[1]; o[k + 2] = f0[2]; };
  put(0, b[0] - a[0], b[1] - a[1], b[2] - a[2], 1); put(3, c[0] - b[0], c[1] - b[1], c[2] - b[2], 1); put(6, up[0], up[1], up[2], 0.6); return o;
}

/** parts: [{ g 几何(position/normal/bake 各有一份自己的), si, sw, K:[{P,N,B}…] 各姿势, ax: 每个顶点的纸样坐标 [x, y] }]，keys: [[左臂特征], [右臂特征]]… */
export class Zhiduo {
  constructor(w, parts, keys, bare = { L: [], R: [] }, at = I.hips) {
    this.bare = bare; this.w = w; this.parts = parts; this.keys = keys; this.at = at; this.D = new Float64Array(52 * 8); this.WL = new Float64Array(keys.length); this.WR = new Float64Array(keys.length); this.fL = []; this.fR = []; this.on = false;
    this.lag = { L: { g: [0, 0, 0], x: [0, 0, 0], v: [0, 0, 0], d: [0, 0, 0] }, R: { g: [0, 0, 0], x: [0, 0, 0], v: [0, 0, 0], d: [0, 0, 0] } };
    { const ax = parts[0].ax; this.rim = { L: [], R: [] }; for (let i = 0; i < ax.length / 2; i++) { const a = Math.abs(ax[i * 2]); if (a > 0.7385 && a < 0.7405) this.rim[ax[i * 2] > 0 ? 'L' : 'R'].push(i); } } // 袖口那一圈
    for (const p of parts) { const n = p.ax.length / 2; p.kx = new Float32Array(n); p.hang = new Float32Array(n); p.slv = new Uint8Array(n); p.open = new Float32Array(n); /* 袖口那几寸离胳膊再远一点：看得见口子的厚度和里头的暗处 */ for (let i = 0; i < n; i++) { const x = p.ax[i * 2], y = p.ax[i * 2 + 1], ax = Math.abs(x); p.kx[i] = smooth(0.5 + x / 0.17); p.slv[i] = ax > 0.33 ? 1 : 0; p.open[i] = 0.008 * smooth((ax - 0.64) / 0.09) - (p.nei?.[i] ? 0.004 : 0); p.hang[i] = smooth((ax - 0.3) / 0.32) * (0.25 + 0.75 * smooth((1.186 - y) / 0.17)); } }
  }
  like(f, s, W) { let sum = 0; for (let k = 0; k < W.length; k++) { const a = this.keys[k][s]; let d = 0; for (let i = 0; i < 9; i++) d += (a[i] - f[i]) ** 2; W[k] = -d / 0.085; /* 姿势多了，掺得要窄：两件叠法不同的袖子各掺一半，口子会拧成碎片 */ } let m = -1e9; for (const v of W) if (v > m) m = v; for (let k = 0; k < W.length; k++) { W[k] = Math.max(0, Math.exp(W[k] - m) - 0.02); sum += W[k]; } for (let k = 0; k < W.length; k++) W[k] /= sum; return W; }
  // —— 惯性：小臂中段拴一个看不见的小重物
  aim(s) { const w = this.w, p = w.pos[I['fore' + s]], h = w.pos[I['hand' + s]], e = w.root.matrixWorld.elements, x = p[0] * 0.5 + h[0] * 0.5, y = p[1] * 0.5 + h[1] * 0.5, z = p[2] * 0.5 + h[2] * 0.5, g = this.lag[s].g; for (let i = 0; i < 3; i++) g[i] = e[i] * x + e[4 + i] * y + e[8 + i] * z + e[12 + i]; return this.lag[s]; }
  simReset() { for (const s of 'LR') { const l = this.aim(s); for (let i = 0; i < 3; i++) { l.x[i] = l.g[i]; l.v[i] = l.d[i] = 0; } } }
  simStep(dt) { const sc = this.w.w.sc; for (const s of 'LR') { const l = this.aim(s), h = dt / 3; for (let n = 0; n < 3; n++) for (let i = 0; i < 3; i++) { l.v[i] = (l.v[i] + (l.g[i] - l.x[i]) * 190 * h) / (1 + 13 * h); l.x[i] += l.v[i] * h; } let r = 0; for (let i = 0; i < 3; i++) { l.d[i] = l.x[i] - l.g[i]; r += l.d[i] ** 2; } r = Math.sqrt(r); const mx = 0.034 * sc, k = r > 1e-6 ? (mx * Math.tanh(r / mx)) / r : 0; if (r > 0.6 * sc) { for (let i = 0; i < 3; i++) l.x[i] = l.g[i] + (l.d[i] * 0.6 * sc) / r; } for (let i = 0; i < 3; i++) l.d[i] *= k; } }
  update() {
    const w = this.w, P = w.pos, Q = w.rot, e = w.root.matrixWorld.elements, D = this.D, R = w.rest; for (let b = 0; b < 52; b++) dualQ(D, b * 8, R[b], P[b], Q[b]);
    const ul = 1 / (Math.hypot(e[1], e[5], e[9]) || 1), up = [e[1] * ul, e[5] * ul, e[9] * ul], WL = this.like(feat(P, Q, up, 'L', this.fL), 0, this.WL), WR = this.like(feat(P, Q, up, 'R', this.fR), 1, this.WR), act = []; for (let k = 0; k < WL.length; k++) if (WL[k] + WR[k] > 0) act.push(k);
    const s2 = 1 / (e[0] ** 2 + e[1] ** 2 + e[2] ** 2 || 1), loc = (d) => [(e[0] * d[0] + e[1] * d[1] + e[2] * d[2]) * s2, (e[4] * d[0] + e[5] * d[1] + e[6] * d[2]) * s2, (e[8] * d[0] + e[9] * d[1] + e[10] * d[2]) * s2], dl = loc(this.lag.L.d), dr = loc(this.lag.R.d), m = new Float64Array(7), hq = Q[this.at], hp = P[this.at], hr = R[this.at], o = [0, 0, 0];
    const cap = (s) => { const e = P[I['fore' + s]], b = P[I['hand' + s]], a = P[I['arm' + s]], z = P[s === 'L' ? 64 : 65] || e, dx = b[0] - e[0], dy = b[1] - e[1], dz = b[2] - e[2], ux = e[0] - a[0], uy = e[1] - a[1], uz = e[2] - a[2]; return [e[0], e[1], e[2], dx, dy, dz, dx * dx + dy * dy + dz * dz, a[0], a[1], a[2], ux, uy, uz, ux * ux + uy * uy + uz * uz, z[0], z[1], z[2]]; }, cL = cap('L'), cR = cap('R'); // 64、65：wukong.js 里的肘尖骨
    for (const p of this.parts) {
      const A = p.g.attributes, X = A.position.array, N = A.normal.array, B = A.bake.array, n = p.kx.length, K = p.K;
      for (let i = 0; i < n; i++) {
        const j = i * 3, q4 = i * 4, kx = p.kx[i]; let x = 0, y = 0, z = 0, u = 0, v = 0, t = 0, ao = 0, cv = 0;
        for (let c = 0; c < act.length; c++) { const k = act[c], g = WL[k] * kx + WR[k] * (1 - kx); if (g <= 0) continue; const S = K[k], a = S.P, b = S.N; x += a[j] * g; y += a[j + 1] * g; z += a[j + 2] * g; u += b[j] * g; v += b[j + 1] * g; t += b[j + 2] * g; ao += S.B[q4] * g; cv += S.B[q4 + 1] * g; }
        mixQ(m, D, p.si, p.sw, q4); const qx = m[0], qy = m[1], qz = m[2], qw = m[3]; let tx = 2 * (qy * z - qz * y), ty = 2 * (qz * x - qx * z), tz = 2 * (qx * y - qy * x); let px = x + qw * tx + qy * tz - qz * ty + m[4], py = y + qw * ty + qz * tx - qx * tz + m[5], pz = z + qw * tz + qx * ty - qy * tx + m[6];
        const h = p.hang[i]; if (h > 0) { const d = kx > 0.5 ? dl : dr; px += d[0] * h; py += d[1] * h; pz += d[2] * h; }
        if (p.slv[i]) { // 不许压进胳膊：上臂、肘尖、小臂依次往外顶（半径比皮大半厘米，毛是贴着的）
          const c = kx > 0.5 ? cL : cR; let ax = px - c[7], ay = py - c[8], az = pz - c[9], f = (ax * c[10] + ay * c[11] + az * c[12]) / c[13];
          if (f > 0.3 && f < 1) { const ex = ax - c[10] * f, ey = ay - c[11] * f, ez = az - c[12] * f, r = Math.sqrt(ex * ex + ey * ey + ez * ez), rr = 0.056 - 0.0125 * f; if (r < rr && r > 1e-4) { f = (rr / r - 1) * Math.min(1, (f - 0.3) * 6); px += ex * f; py += ey * f; pz += ez * f; } }
          ax = px - c[14]; ay = py - c[15]; az = pz - c[16]; f = Math.sqrt(ax * ax + ay * ay + az * az); if (f < 0.047 && f > 1e-4) { f = 0.047 / f - 1; px += ax * f; py += ay * f; pz += az * f; }
          ax = px - c[0]; ay = py - c[1]; az = pz - c[2]; f = (ax * c[3] + ay * c[4] + az * c[5]) / c[6];
          if (f > 0 && f < 1.05) { const ex = ax - c[3] * f, ey = ay - c[4] * f, ez = az - c[5] * f, r = Math.sqrt(ex * ex + ey * ey + ez * ez), rr = (f < 0.4 ? 0.0455 : 0.0455 - 0.021 * (f - 0.4)) + p.open[i]; if (r < rr && r > 1e-4) { f = rr / r - 1; px += ex * f; py += ey * f; pz += ez * f; } }
        }
        rotI(hq, px - hp[0], py - hp[1], pz - hp[2], o); X[j] = o[0] + hr[0]; X[j + 1] = o[1] + hr[1]; X[j + 2] = o[2] + hr[2];
        tx = 2 * (qy * t - qz * v); ty = 2 * (qz * u - qx * t); tz = 2 * (qx * v - qy * u); rotI(hq, u + qw * tx + qy * tz - qz * ty, v + qw * ty + qz * tx - qx * tz, t + qw * tz + qx * ty - qy * tx, o); N[j] = o[0]; N[j + 1] = o[1]; N[j + 2] = o[2]; B[q4] = ao; B[q4 + 1] = cv;
      }
      if (p === this.parts[0]) this.show(X, hq, hp, hr);
      A.position.needsUpdate = A.normal.needsUpdate = A.bake.needsUpdate = true;
    }
  }
  /**
   * 袖子以外的胳膊怎么露。毛贴着布的地方要压短，不然就一片片从布里扎出来、盖在袖口外头：
   * 把这只袖子的顶点换到小臂（肘以上换到上臂）静止时的柱坐标里，记下每个方位、每一截上布离骨头最近有多近；毛的顶点照着查，离布多远就只许长多长。
   * 口子朝下耷拉的那一侧布离得远，毛照旧长着，往袖筒里看是空的。最后把袖口往里一大截以内的三角整个不画。
   */
  show(X, hq, hp, hr) {
    const P = this.w.pos, Q = this.w.rot, R = this.w.rest, o = [0, 0, 0], ax = this.parts[0].ax, NT = 14, NA = 12, hi = this.fR[1] > -0.6, G = (this.grid ??= new Float32Array(2 * NT * NA)), nei = this.parts[0].nei;
    for (const b of this.bare.bo || []) b.g.index.count = hi ? b.n : b.all; // 右胳膊举着：颈根靠右那几片不画
    for (const s of 'LR') {
      const F = [I['arm' + s], I['fore' + s], I['hand' + s]], S = [0, 1].map((k) => { const i = F[k], a = R[i], b = R[F[k + 1]], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), u = d.map((v) => v / l), e = Math.hypot(u[2], u[0]) || 1, n = [u[2] / e, 0, -u[0] / e], m = [u[1] * n[2] - u[2] * n[1], u[2] * n[0] - u[0] * n[2], u[0] * n[1] - u[1] * n[0]]; return { p: P[i], q: Q[i], a, l, u, n, m }; });
      const cyl = (f, x, y, z) => { const t = x * f.u[0] + y * f.u[1] + z * f.u[2], a = x * f.n[0] + y * f.n[1] + z * f.n[2], b = x * f.m[0] + y * f.m[1] + z * f.m[2]; o[0] = t / f.l; o[1] = (Math.atan2(b, a) / 6.283185 + 1) % 1; o[2] = Math.hypot(a, b); };
      const w3 = [0, 0, 0], at = (i) => { const x = X[i * 3] - hr[0], y = X[i * 3 + 1] - hr[1], z = X[i * 3 + 2] - hr[2], q = hq, tx = 2 * (q[1] * z - q[2] * y), ty = 2 * (q[2] * x - q[0] * z), tz = 2 * (q[0] * y - q[1] * x); w3[0] = x + q[3] * tx + q[1] * tz - q[2] * ty + hp[0]; w3[1] = y + q[3] * ty + q[2] * tx - q[0] * tz + hp[1]; w3[2] = z + q[3] * tz + q[0] * ty - q[1] * tx + hp[2]; };
      const loc = (f) => { rotI(f.q, w3[0] - f.p[0], w3[1] - f.p[1], w3[2] - f.p[2], o); cyl(f, o[0], o[1], o[2]); };
      G.fill(1); const L = (this.slv ??= { L: [], R: [] })[s]; if (!L.length) for (let i = 0; i < ax.length / 2; i++) if (ax[i * 2] * (s === 'L' ? 1 : -1) > 0.33) L.push(i);
      // 格子：每截 1/10 根骨头，从 -.2 到 1.2；每圈十二份
      for (const i of L) { at(i); for (let k = 0; k < 2; k++) { loc(S[k]); const a = (o[0] + 0.2) * 10; if (a < 0 || a >= NT || o[2] > 0.16) continue; const j = (k * NT + (a | 0)) * NA + ((o[1] * NA) | 0) % NA; if (o[2] < G[j]) G[j] = o[2]; } }
      for (let r = 0; r < 2 * NT; r++) { let c = 0; for (let j = 0; j < NA; j++) if (G[r * NA + j] < 1) c++; if (!c || c === NA) continue; for (let e = 0; e < 2; e++) { const T = G.slice(r * NA, r * NA + NA); for (let j = 0; j < NA; j++) if (T[j] === 1) { const a = T[(j + 1) % NA], b = T[(j + NA - 1) % NA]; if (a < 1 && b < 1) G[r * NA + j] = (a + b) / 2; } } } // 漏采的空格照左右补上
      // 口子这一圈在每个方位上褪到哪儿了（0 肘、1 腕，负数在上臂）
      const T = (this.ring ??= new Float32Array(NA)); T.fill(9); let sum = 0; for (const i of this.rim[s]) { at(i); loc(S[1]); let t = o[0]; if (t < 0) { loc(S[0]); t = Math.max(-1, Math.min(0, ((o[0] - 1) * S[0].l) / S[1].l)); } const j = ((o[1] * NA) | 0) % NA; T[j] = Math.min(T[j], t); sum += t; }
      for (let e = 0; e < NA; e++) for (let j = 0; j < NA; j++) if (T[j] === 9) { const a = T[(j + 1) % NA], b = T[(j + NA - 1) % NA]; if (a < 9 || b < 9) T[j] = Math.min(a, b); }
      const mean = sum / (this.rim[s].length || 1), qa = P[F[0]], qe = P[F[1]], qh = P[F[2]], cs = ((qe[0] - qa[0]) * (qh[0] - qe[0]) + (qe[1] - qa[1]) * (qh[1] - qe[1]) + (qe[2] - qa[2]) * (qh[2] - qe[2])) / (S[0].l * S[1].l), bent = smooth((0.85 - cs) / 0.45) > 0.5 && mean > 0.12;
      for (const b of this.bare[s]) {
        const n = b.V.length, A = b.g.attributes; if (!b.C) { const V = A.position.array; b.C = new Float32Array(n * 4); for (let v = 0; v < n; v++) { const k = b.V[v] > 0 ? 1 : 0, f = S[k]; cyl(f, V[v * 3] - f.a[0], V[v * 3 + 1] - f.a[1], V[v * 3 + 2] - f.a[2]); b.C[v * 4] = k; b.C[v * 4 + 1] = Math.max(0, Math.min(NT - 1.001, (o[0] + 0.2) * 10 - 0.5)); b.C[v * 4 + 2] = (o[1] * NA - 0.5 + NA) % NA; b.C[v * 4 + 3] = o[2]; } }
        // 每个顶点：在自己那个方位的口沿以里多深（D），离布还剩多宽（W，米）
        const D = (b.D ??= new Float32Array(n)), W = (b.W ??= new Float32Array(n)); for (let v = 0; v < n; v++) { const c = v * 4, k = b.C[c] * NT, a = b.C[c + 1], e = b.C[c + 2], a0 = a | 0, e0 = (e | 0) % NA, e1 = (e0 + 1) % NA, u = a - a0, y = e - (e | 0), g = (r) => Math.min(G[r * NA + e0], 0.1) * (1 - y) + Math.min(G[r * NA + e1], 0.1) * y; W[v] = (g(k + a0) * (1 - u) + g(k + a0 + 1) * u) * 0.4 + Math.min(G[(k + a0) * NA + e0], G[(k + a0) * NA + e1], G[(k + a0 + 1) * NA + e0], G[(k + a0 + 1) * NA + e1], 0.1) * 0.6 - b.C[c + 3]; /* 偏着最近的那一格取：宁可多压一点毛 */ D[v] = T[e0] * (1 - y) + T[e1] * y - b.V[v]; if (bent && b.V[v] < 0.02) D[v] = 1; }
        // 口子以里、布贴得紧的地方，胳膊往骨头那边瘦一圈（毛和皮一起）：横跨口沿的大三角不会再从布里顶出来。外头那截一点不动
        { const V = A.position.array, V0 = (b.V0 ??= V.slice()); for (let v = 0; v < n; v++) { const q = v * 3, need = 0.014 - W[v], r = b.C[v * 4 + 3]; let k = 1; if (need > 0 && D[v] > -0.01) k = Math.max(0.35, 1 - (need * smooth((D[v] + 0.01) / 0.04)) / r); if (k === 1) { V[q] = V0[q]; V[q + 1] = V0[q + 1]; V[q + 2] = V0[q + 2]; continue; } const f = S[b.C[v * 4]], x = V0[q] - f.a[0], y = V0[q + 1] - f.a[1], z = V0[q + 2] - f.a[2], t = x * f.u[0] + y * f.u[1] + z * f.u[2]; V[q] = f.a[0] + f.u[0] * t + (x - f.u[0] * t) * k; V[q + 1] = f.a[1] + f.u[1] * t + (y - f.u[1] * t) * k; V[q + 2] = f.a[2] + f.u[2] * t + (z - f.u[2] * t) * k; } A.position.needsUpdate = true; }
        // 一个三角三个角都在口沿以里两厘米半，就不画：留着也看不见，只会从布里顶出来。布贴得紧的那一侧，刚进口子就不画
        const N3 = b.I.length, hid = (b.hid ??= new Uint8Array(N3 / 3).fill(9)); let ch = false; for (let i = 0; i < N3; i += 3) { const p = b.I[i], q = b.I[i + 1], r = b.I[i + 2], d = Math.min(D[p], D[q], D[r]), h = d > 0.05 || (d > 0.008 && Math.min(W[p], W[q], W[r]) < 0.016) ? 1 : 0; if (hid[i / 3] !== h) { hid[i / 3] = h; ch = true; } }
        if (ch) { const a = b.g.index, X3 = a.array; let m = 0; for (let i = 0; i < N3; i += 3) if (!hid[i / 3]) { X3[m++] = b.I[i]; X3[m++] = b.I[i + 1]; X3[m++] = b.I[i + 2]; } if (!m) { X3.fill(0, 0, 3); m = 3; } a.count = m; a.needsUpdate = true; } // 露着的挤到前头，只报这么多个索引。不用 drawRange：引擎给远处的毛换层数时另包一份几何，只认索引
        if (!b.far) continue; const C = A.bake.array;
        for (let v = 0; v < n; v++) { const x = (W[v] - 0.003) / 0.013; C[v * 4 + 2] = b.B[v * 4 + 2] * (x < 0 ? 0 : x > 1 ? 1 : x); }
        A.bake.needsUpdate = true;
      }
    }
  }
}

/** 蹲姿的衣摆：认出两条腿是哪个蹲姿，就把虎皮裙、下摆、布绦往离线铺好的样子上靠；一站起来立刻还给布料自己动。只在穿着直裰时管 */
export class Dun {
  constructor(w, list) {
    const un = (s) => { const b = Uint8Array.from(atob(s), (c) => c.charCodeAt(0)), a = new Int16Array(b.buffer); return Float32Array.from(a, (v) => v / 1e4); }; this.w = w; this.list = list.map((q) => ({ key: q.key, buT: un(q.buT), hupi: un(q.hupi), dai: un(q.dai) })); this.W = list.map(() => 0); this.k = 0;
  }
  /** 像哪个蹲姿、像几成 */
  now() {
    const { pos, rot } = this.w, q = rot[I.hips], f = [], o = [0, 0, 0]; if (!this.w.parts.bu.visible) return (this.k = 0); for (const s of 'LR') for (const [a, b] of [['leg', 'shin'], ['shin', 'foot']]) { const p = pos[I[a + s]], r = pos[I[b + s]], x = r[0] - p[0], y = r[1] - p[1], z = r[2] - p[2], l = 1 / (Math.hypot(x, y, z) || 1); rotI(q, x * l, y * l, z * l, o); f.push(o[0], o[1], o[2]); }
    let sum = 0; this.list.forEach((e, i) => { let d = 0; for (let j = 0; j < 12; j++) d += (e.key[j] - f[j]) ** 2; sum += this.W[i] = 1 - smooth((Math.sqrt(d) - 0.25) / 0.65); }); if (sum > 1) for (let i = 0; i < this.W.length; i++) this.W[i] /= sum; return (this.k = Math.min(1, sum));
  }
  /** 接到一件软东西上（布或带子）：name 用哪份，at 从第几个点起 */
  hook(C, name, at = 0) {
    const f0 = C.follow, s0 = C.simStep, me = this, w = this.w, p = [0, 0, 0];
    C.follow = function () { f0.call(this); const k = me.now(); if (k <= 0) return; const e = w.root.matrixWorld.elements, g = this.g, n = this.n; for (let i = 0; i < n; i++) { p[0] = p[1] = p[2] = 0; me.list.forEach((q, j) => { const c = me.W[j] / k, a = q[name]; for (let d = 0; d < 3; d++) p[d] += a[(at + i) * 3 + d] * c; }); w.skin(p, I.hips, [p[0], p[1], p[2]]); for (let d = 0; d < 3; d++) g[i * 3 + d] += (e[d] * p[0] + e[4 + d] * p[1] + e[8 + d] * p[2] + e[12 + d] - g[i * 3 + d]) * k; } };
    C.simStep = function (dt) { s0.call(this, dt); const k = me.k; if (k <= 0 || !this.on) return; const { x, v, g } = this, K = k * k * 0.92; for (let i = 0; i < x.length; i++) { x[i] += (g[i] - x[i]) * K; v[i] *= 1 - K; } if (this.mesh) this.skin(); };
  }
}
