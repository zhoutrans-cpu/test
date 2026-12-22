// 悟空的旧直裰（第八幕 lu）怎么动。归“悟空·装”，由 wukong_gear.js 装上；雕刻那边（sculpt/chars/_zhiduo.mjs）用的是同一套蒙皮算式。
// 布料解算在离线时做：同一件衣服在十来个剧中姿势里各解一次，都反蒙皮回静止姿态存着。放映时
//   ① 看两只胳膊此刻的样子像哪几个姿势（左右分开看），按像的程度把几份形状掺起来；
//   ② 用对偶四元数蒙到骨架上（普通的矩阵蒙皮一抬手肩头就塌，掺出来的形状也会跟着炸）；
//   ③ 袖子垂着的那一兜再叠一点惯性：挥手时布慢半拍才跟上来；最后不许插进小臂。
// 每帧在 CPU 上算五千来个顶点，不到一毫秒；看不见时不算。
import { INDEX as I } from '../lib/skeleton.js';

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
    { const ax = parts[0].ax; this.rim = { L: [], R: [] }; for (let i = 0; i < ax.length / 2; i++) { const a = Math.abs(ax[i * 2]); if (a > 0.698 && a < 0.7005) this.rim[ax[i * 2] > 0 ? 'L' : 'R'].push(i); } } // 袖口那一圈
    for (const p of parts) { const n = p.ax.length / 2; p.kx = new Float32Array(n); p.hang = new Float32Array(n); p.slv = new Uint8Array(n); for (let i = 0; i < n; i++) { const x = p.ax[i * 2], y = p.ax[i * 2 + 1], ax = Math.abs(x); p.kx[i] = smooth(0.5 + x / 0.17); p.slv[i] = ax > 0.33 ? 1 : 0; p.hang[i] = smooth((ax - 0.3) / 0.32) * (0.25 + 0.75 * smooth((1.186 - y) / 0.17)); } }
  }
  like(f, s, W) { let sum = 0; for (let k = 0; k < W.length; k++) { const a = this.keys[k][s]; let d = 0; for (let i = 0; i < 9; i++) d += (a[i] - f[i]) ** 2; W[k] = -d / 0.2; } let m = -1e9; for (const v of W) if (v > m) m = v; for (let k = 0; k < W.length; k++) { W[k] = Math.max(0, Math.exp(W[k] - m) - 0.02); sum += W[k]; } for (let k = 0; k < W.length; k++) W[k] /= sum; return W; }
  // —— 惯性：小臂中段拴一个看不见的小重物
  aim(s) { const w = this.w, p = w.pos[I['fore' + s]], h = w.pos[I['hand' + s]], e = w.root.matrixWorld.elements, x = p[0] * 0.5 + h[0] * 0.5, y = p[1] * 0.5 + h[1] * 0.5, z = p[2] * 0.5 + h[2] * 0.5, g = this.lag[s].g; for (let i = 0; i < 3; i++) g[i] = e[i] * x + e[4 + i] * y + e[8 + i] * z + e[12 + i]; return this.lag[s]; }
  simReset() { for (const s of 'LR') { const l = this.aim(s); for (let i = 0; i < 3; i++) { l.x[i] = l.g[i]; l.v[i] = l.d[i] = 0; } } }
  simStep(dt) { const sc = this.w.w.sc; for (const s of 'LR') { const l = this.aim(s), h = dt / 3; for (let n = 0; n < 3; n++) for (let i = 0; i < 3; i++) { l.v[i] = (l.v[i] + (l.g[i] - l.x[i]) * 190 * h) / (1 + 13 * h); l.x[i] += l.v[i] * h; } let r = 0; for (let i = 0; i < 3; i++) { l.d[i] = l.x[i] - l.g[i]; r += l.d[i] ** 2; } r = Math.sqrt(r); const mx = 0.055 * sc, k = r > 1e-6 ? (mx * Math.tanh(r / mx)) / r : 0; if (r > 0.6 * sc) { for (let i = 0; i < 3; i++) l.x[i] = l.g[i] + (l.d[i] * 0.6 * sc) / r; } for (let i = 0; i < 3; i++) l.d[i] *= k; } }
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
          if (f > 0 && f < 1.05) { const ex = ax - c[3] * f, ey = ay - c[4] * f, ez = az - c[5] * f, r = Math.sqrt(ex * ex + ey * ey + ez * ez), rr = f < 0.4 ? 0.0455 : 0.0455 - 0.021 * (f - 0.4); if (r < rr && r > 1e-4) { f = rr / r - 1; px += ex * f; py += ey * f; pz += ez * f; } }
        }
        rotI(hq, px - hp[0], py - hp[1], pz - hp[2], o); X[j] = o[0] + hr[0]; X[j + 1] = o[1] + hr[1]; X[j + 2] = o[2] + hr[2];
        tx = 2 * (qy * t - qz * v); ty = 2 * (qz * u - qx * t); tz = 2 * (qx * v - qy * u); rotI(hq, u + qw * tx + qy * tz - qz * ty, v + qw * ty + qz * tx - qx * tz, t + qw * tz + qx * ty - qy * tx, o); N[j] = o[0]; N[j + 1] = o[1]; N[j + 2] = o[2]; B[q4] = ao; B[q4 + 1] = cv;
      }
      if (p === this.parts[0]) this.show(X, hq, hp, hr);
      A.position.needsUpdate = A.normal.needsUpdate = A.bake.needsUpdate = true;
    }
  }
  /** 袖口褪到胳膊的哪一段了（0 肘、1 腕，负数在上臂），从那里往前露胳膊 */
  show(X, hq, hp, hr) {
    const P = this.w.pos, o = [0, 0, 0]; for (const s of 'LR') {
      const e = P[I['fore' + s]], h = P[I['hand' + s]], a = P[I['arm' + s]], d = [h[0] - e[0], h[1] - e[1], h[2] - e[2]], u = [e[0] - a[0], e[1] - a[1], e[2] - a[2]], dd = d[0] ** 2 + d[1] ** 2 + d[2] ** 2, uu = u[0] ** 2 + u[1] ** 2 + u[2] ** 2, k = Math.sqrt(uu / dd); let lo = 9, sum = 0, n = 0;
      for (const i of this.rim[s]) { const x = X[i * 3] - hr[0], y = X[i * 3 + 1] - hr[1], z = X[i * 3 + 2] - hr[2], q = hq; const tx = 2 * (q[1] * z - q[2] * y), ty = 2 * (q[2] * x - q[0] * z), tz = 2 * (q[0] * y - q[1] * x); o[0] = x + q[3] * tx + q[1] * tz - q[2] * ty + hp[0] - e[0]; o[1] = y + q[3] * ty + q[2] * tx - q[0] * tz + hp[1] - e[1]; o[2] = z + q[3] * tz + q[0] * ty - q[1] * tx + hp[2] - e[2]; let t = (o[0] * d[0] + o[1] * d[1] + o[2] * d[2]) / dd; if (t < 0) t = Math.max(-1, Math.min(0, ((o[0] * u[0] + o[1] * u[1] + o[2] * u[2]) / uu) * k)); lo = Math.min(lo, t); sum += t; n++; }
      if (!n) continue; const at = lo * 0.5 + (sum / n) * 0.5, fold = smooth((0.85 - (u[0] * d[0] + u[1] * d[1] + u[2] * d[2]) / Math.sqrt(uu * dd)) / 0.45); /* 胳膊弯着，肘头总归在袖子里：那一段不画 */ for (const b of this.bare[s]) { const t0 = b.far ? Math.max(at, 1.16 * fold - 1) : (lo - 0.15) * (1 - fold) + (at - 0.03) * fold; let i = 0, j = b.t.length; while (i < j) { const m = (i + j) >> 1; if (b.t[m] < t0) i = m + 1; else j = m; } if (b.at !== i) { const a = b.g.index; b.at = i; a.array.set(b.I); a.array.fill(0, 0, i * 3); a.needsUpdate = true; } } // 改索引（藏起来的三角缩成一点），不用 drawRange：引擎给远处的毛换层数时另包一份几何，只认索引
    }
  }
}
