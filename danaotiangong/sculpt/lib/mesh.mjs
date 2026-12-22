// 成网与烘焙：SDF → 稀疏对偶网格（尖棱用 QEF 保住）→ 简化 → 法线/AO/曲率/遮罩 → 蒙皮 → 压缩成 .bin。
import { MeshoptEncoder } from 'meshoptimizer/encoder';
import { MeshoptSimplifier } from 'meshoptimizer/simplifier';
import { HIER, BONES, INDEX, tips } from '../../src/lib/skeleton.js';
import { v3, sstep, clamp, spline, frames, rotMat, SDF } from './sdf.mjs';

export const ready = Promise.all([MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const V3N = v3.norm;

// ————————————————————————————— 成网
/** 返回 { pos:Float32Array, nrm:Float32Array, idx:Uint32Array } */
export function polygonize(sdf, { voxel, bounds } = {}) {
  const { f, markL, all } = sdf.compile(), h = voxel, bb = bounds || sdf.bb, pad = h * 2.5, lo = bb[0].map((v) => v - pad), B = 4, S = B + 1; all();
  const nb = bb[1].map((v, i) => Math.max(1, Math.ceil((v + pad - lo[i]) / h / B))), NB = nb[0] * nb[1] * nb[2]; if (!isFinite(NB) || NB > 4e7) throw new Error(`包围盒太大或体素太小：${nb.map((n) => n * B)}`);
  const slot = new Int32Array(NB).fill(-1), cells = []; let cap = 1 << 16, P = new Float32Array(cap * 3), N = new Float32Array(cap * 3), nv = 0; const E = []; const val = new Float64Array(S * S * S), hd = (Math.sqrt(3) / 2) * h * B, LIP = 1.3;
  const id = (i, j, k) => i + S * (j + S * k), e = h * 0.5, g = [0, 0, 0], grad = (x, y, z, ee = e) => { const a = f(x + ee, y - ee, z - ee), b = f(x - ee, y - ee, z + ee), c = f(x - ee, y + ee, z - ee), d = f(x + ee, y + ee, z + ee); g[0] = a - b - c + d; g[1] = -a - b + c + d; g[2] = -a + b - c + d; const l = Math.hypot(g[0], g[1], g[2]); if (l > 1e-12) { g[0] /= l; g[1] /= l; g[2] /= l; } return l / (4 * ee); };
  const EV = [[0, 1, 0], [2, 3, 0], [4, 5, 0], [6, 7, 0], [0, 2, 1], [1, 3, 1], [4, 6, 1], [5, 7, 1], [0, 4, 2], [1, 5, 2], [2, 6, 2], [3, 7, 2]], cv = new Float64Array(8), px = new Float64Array(36), pn = new Float64Array(36);
  const near = (l, n, bx, by, bz) => { const w = h * B * n; return Math.abs(markL(l, lo[0] + bx * h * B + w / 2, lo[1] + by * h * B + w / 2, lo[2] + bz * h * B + w / 2, hd * n + h)) <= hd * n * (l === 1 ? 1.5 : LIP) + h * 0.2; };
  const leaves = function* () { // 64 格 → 16 格 → 4 格，逐级剔除
    for (let z = 0; z < nb[2]; z += 16) for (let y = 0; y < nb[1]; y += 16) for (let x = 0; x < nb[0]; x += 16) { if (!near(1, 16, x, y, z)) continue; for (let k = z; k < Math.min(nb[2], z + 16); k += 4) for (let j = y; j < Math.min(nb[1], y + 16); j += 4) for (let i = x; i < Math.min(nb[0], x + 16); i += 4) { if (!near(2, 4, i, j, k)) continue; for (let c = k; c < Math.min(nb[2], k + 4); c++) for (let b = j; b < Math.min(nb[1], j + 4); b++) for (let a = i; a < Math.min(nb[0], i + 4); a++) if (near(3, 1, a, b, c)) yield [a, b, c]; } }
  };
  // 距离场若被位移/非等比缩放弄得不准，粗筛会漏块：凡是表面穿出去而邻块没做过的，补做
  const seen = new Uint8Array(NB), extra = []; const walk = function* () { yield* leaves(); while (extra.length) { const q = extra.pop(); markL(1, lo[0] + (q[0] + 0.5) * h * B, lo[1] + (q[1] + 0.5) * h * B, lo[2] + (q[2] + 0.5) * h * B, hd * 1.6 + h); yield q; } };
  for (const [bx, by, bz] of walk()) {
    const bi = bx + nb[0] * (by + nb[1] * bz); if (seen[bi]) continue; seen[bi] = 1; const ox = lo[0] + bx * B * h, oy = lo[1] + by * B * h, oz = lo[2] + bz * B * h;
    let mn = 1, mx = -1; for (let k = 0, q = 0; k < S; k++) for (let j = 0; j < S; j++) for (let i = 0; i < S; i++, q++) { const v = f(ox + i * h, oy + j * h, oz + k * h); val[q] = v; if (v < mn) mn = v; if (v > mx) mx = v; } if (mn >= 0 || mx < 0) continue;
    for (let ax = 0; ax < 3; ax++) for (let sd = 0; sd < 2; sd++) { const q = [bx, by, bz]; q[ax] += sd ? 1 : -1; if (q[ax] < 0 || q[ax] >= nb[ax] || seen[q[0] + nb[0] * (q[1] + nb[1] * q[2])]) continue; const a = ax === 0 ? S : 1, c = ax === 2 ? S : S * S, o = sd ? B * (ax === 0 ? 1 : ax === 1 ? S : S * S) : 0; let p = 0; for (let i = 0; i < S; i++) for (let j = 0; j < S; j++) p |= val[o + a * i + c * j] < 0 ? 1 : 2; if (p === 3) extra.push(q); }
    const cell = new Int32Array(B * B * B).fill(-1); slot[bi] = cells.length; cells.push(cell);
    for (let k = 0; k < B; k++) for (let j = 0; j < B; j++) for (let i = 0; i < B; i++) {
      const q = id(i, j, k), a = val[q]; let m = 0; for (let c = 0; c < 8; c++) { cv[c] = val[q + (c & 1) + S * ((c >> 1) & 1) + S * S * (c >> 2)]; if (cv[c] < 0) m |= 1 << c; }
      if (a < 0 !== val[q + 1] < 0) E.push(bx * B + i, by * B + j, bz * B + k, a < 0 ? 0 : 3); if (a < 0 !== val[q + S] < 0) E.push(bx * B + i, by * B + j, bz * B + k, a < 0 ? 1 : 4); if (a < 0 !== val[q + S * S] < 0) E.push(bx * B + i, by * B + j, bz * B + k, a < 0 ? 2 : 5);
      if (m === 0 || m === 255) continue;
      let n = 0, sx = 0, sy = 0, sz = 0; for (const [u, v, ax] of EV) { if (cv[u] < 0 === cv[v] < 0) continue; const t = cv[u] / (cv[u] - cv[v]); const X = (u & 1) + (ax === 0 ? t : 0), Y = ((u >> 1) & 1) + (ax === 1 ? t : 0), Z = (u >> 2) + (ax === 2 ? t : 0); px[n * 3] = X; px[n * 3 + 1] = Y; px[n * 3 + 2] = Z; n++; sx += X; sy += Y; sz += Z; }
      sx /= n; sy /= n; sz /= n; const cx = ox + i * h, cy = oy + j * h, cz = oz + k * h; let x = cx + sx * h, y = cy + sy * h, z = cz + sz * h, sharp = false;
      // 格内梯度变化大 → 可能有棱，取各交点法线解 QEF
      let va = 0; for (let ax = 0; ax < 3; ax++) { let a0 = INFV, b0 = -INFV; for (let c = 0; c < 4; c++) { const ed = EV[ax * 4 + c], dd = cv[ed[1]] - cv[ed[0]]; if (dd < a0) a0 = dd; if (dd > b0) b0 = dd; } if (b0 - a0 > va) va = b0 - a0; }
      if (va > h * 0.35) {
        let md = 1; for (let c = 0; c < n; c++) { grad(cx + px[c * 3] * h, cy + px[c * 3 + 1] * h, cz + px[c * 3 + 2] * h, h * 0.02); pn[c * 3] = g[0]; pn[c * 3 + 1] = g[1]; pn[c * 3 + 2] = g[2]; for (let r = 0; r < c; r++) md = Math.min(md, pn[r * 3] * g[0] + pn[r * 3 + 1] * g[1] + pn[r * 3 + 2] * g[2]); }
        if (md < 0.82) {
          let A = 0.06, D = 0.06, F = 0.06, b = 0, c1 = 0, e1 = 0, r0 = 0, r1 = 0, r2 = 0; for (let c = 0; c < n; c++) { const u = pn[c * 3], v = pn[c * 3 + 1], w = pn[c * 3 + 2], s = u * (px[c * 3] - sx) + v * (px[c * 3 + 1] - sy) + w * (px[c * 3 + 2] - sz); A += u * u; b += u * v; c1 += u * w; D += v * v; e1 += v * w; F += w * w; r0 += u * s; r1 += v * s; r2 += w * s; }
          const de = A * (D * F - e1 * e1) - b * (b * F - e1 * c1) + c1 * (b * e1 - D * c1); if (Math.abs(de) > 1e-9) { const X = (r0 * (D * F - e1 * e1) - b * (r1 * F - e1 * r2) + c1 * (r1 * e1 - D * r2)) / de, Y = (A * (r1 * F - e1 * r2) - r0 * (b * F - e1 * c1) + c1 * (b * r2 - r1 * c1)) / de, Z = (A * (D * r2 - r1 * e1) - b * (b * r2 - r1 * c1) + r0 * (b * e1 - D * c1)) / de; x = cx + clamp(sx + X, -0.25, 1.25) * h; y = cy + clamp(sy + Y, -0.25, 1.25) * h; z = cz + clamp(sz + Z, -0.25, 1.25) * h; sharp = true; }
        }
      }
      if (nv === cap) { cap *= 2; const a1 = new Float32Array(cap * 3), a2 = new Float32Array(cap * 3); a1.set(P); a2.set(N); P = a1; N = a2; }
      const l = grad(x, y, z); if (!sharp) { const st = clamp(f(x, y, z) / Math.max(l, 0.3), -h * 0.7, h * 0.7); x -= g[0] * st; y -= g[1] * st; z -= g[2] * st; }
      P[nv * 3] = x; P[nv * 3 + 1] = y; P[nv * 3 + 2] = z; N[nv * 3] = g[0]; N[nv * 3 + 1] = g[1]; N[nv * 3 + 2] = g[2]; cell[i + B * (j + B * k)] = nv++;
    }
  }
  const at = (i, j, k) => { if (i < 0 || j < 0 || k < 0) return -1; const X = i >> 2, Y = j >> 2, Z = k >> 2; if (X >= nb[0] || Y >= nb[1] || Z >= nb[2]) return -1; const s = slot[X + nb[0] * (Y + nb[1] * Z)]; return s < 0 ? -1 : cells[s][(i & 3) + B * ((j & 3) + B * (k & 3))]; };
  const idx = new Uint32Array((E.length / 4) * 6); let ni = 0, miss = 0; const d2 = (a, b) => (P[a * 3] - P[b * 3]) ** 2 + (P[a * 3 + 1] - P[b * 3 + 1]) ** 2 + (P[a * 3 + 2] - P[b * 3 + 2]) ** 2;
  for (let q = 0; q < E.length; q += 4) {
    const i = E[q], j = E[q + 1], k = E[q + 2], ax = E[q + 3] % 3, fl = E[q + 3] > 2; let a, b, c, d; if (ax === 0) { a = at(i, j - 1, k - 1); b = at(i, j, k - 1); c = at(i, j, k); d = at(i, j - 1, k); } else if (ax === 1) { a = at(i - 1, j, k - 1); b = at(i - 1, j, k); c = at(i, j, k); d = at(i, j, k - 1); } else { a = at(i - 1, j - 1, k); b = at(i, j - 1, k); c = at(i, j, k); d = at(i - 1, j, k); }
    if (a < 0 || b < 0 || c < 0 || d < 0) { miss++; continue; } if (fl) { const t = b; b = d; d = t; }
    if (d2(a, c) <= d2(b, d)) { idx[ni++] = a; idx[ni++] = b; idx[ni++] = c; idx[ni++] = a; idx[ni++] = c; idx[ni++] = d; } else { idx[ni++] = a; idx[ni++] = b; idx[ni++] = d; idx[ni++] = b; idx[ni++] = c; idx[ni++] = d; }
  }
  if (miss) console.log(`   [提醒] ${miss} 条边缺邻块（形体的距离场偏离太大？）`);
  return { pos: P.slice(0, nv * 3), nrm: N.slice(0, nv * 3), idx: idx.slice(0, ni) };
}
const INFV = 1e9;

/** 去掉没用到的顶点；m 里所有逐顶点数组一起压缩 */
const PER = { pos: 3, nrm: 3, uv: 2, anchor: 3, m1: 1, m2: 1, rnd: 1 };
function compact(m) { const n = m.pos.length / 3, map = new Int32Array(n).fill(-1), idx = new Uint32Array(m.idx.length); let c = 0; for (let i = 0; i < idx.length; i++) { const v = m.idx[i]; if (map[v] < 0) map[v] = c++; idx[i] = map[v]; } const o = { ...m, idx }; for (const [k, s] of Object.entries(PER)) if (m[k]) { const a = new Float32Array(c * s); for (let v = 0; v < n; v++) if (map[v] >= 0) for (let j = 0; j < s; j++) a[map[v] * s + j] = m[k][v * s + j]; o[k] = a; } return o; }

/** 简化到 tris。dense: { at:(x,y,z)→0..1, tris } 指定区域单独占用多少三角 */
export function simplify(m, tris, { dense, nw = 0.02, err = 1 } = {}) {
  m = compact(m); const run = (M, target, lock) => { const [idx] = MeshoptSimplifier.simplifyWithAttributes(M.idx, M.pos, 3, M.nrm, 3, [nw, nw, nw], lock, Math.floor(target) * 3, err, ['RegularizeLight']); return compact({ ...M, idx }); };
  if (m.idx.length / 3 <= tris) return m; const list = dense ? (Array.isArray(dense) ? dense : [dense]) : [];
  const lockOf = (M, inside) => { const n = M.pos.length / 3, L = new Uint8Array(n); for (let i = 0; i < n; i++) L[i] = inside(M.pos[i * 3], M.pos[i * 3 + 1], M.pos[i * 3 + 2]) ? 1 : 0; return L; };
  for (const D of list) { const L = lockOf(m, (x, y, z) => D.at(x, y, z) < 0.5); let inside = 0; for (let i = 0; i < m.idx.length; i += 3) if (!L[m.idx[i]] && !L[m.idx[i + 1]] && !L[m.idx[i + 2]]) inside++; const tot = m.idx.length / 3; if (inside > D.tris) m = run(m, tot - inside + D.tris, L); }
  const L = list.length ? lockOf(m, (x, y, z) => list.some((D) => D.at(x, y, z) >= 0.5)) : null; return run(m, tris, L);
}

/** 按空间小格给顶点分组，回调(组内顶点下标, 中心, 半径)：每组只需 mark 一次 */
function groups(pos, size, cb) { const n = pos.length / 3, M = new Map(); for (let i = 0; i < n; i++) { const k = Math.floor(pos[i * 3] / size) * 73856093 ^ Math.floor(pos[i * 3 + 1] / size) * 19349663 ^ Math.floor(pos[i * 3 + 2] / size) * 83492791; const a = M.get(k); a ? a.push(i) : M.set(k, [i]); } for (const g of M.values()) { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const i of g) for (let j = 0; j < 3; j++) { const v = pos[i * 3 + j]; if (v < lo[j]) lo[j] = v; if (v > hi[j]) hi[j] = v; } cb(g, [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2); } }

/** 用 SDF 梯度求法线；尖棱处（夹角 > crease 度）拆点，两侧各用各的法线 */
export function normals(m, sdf, { eps, crease = 38 } = {}) {
  const { f, mark } = sdf.compile(), n = m.pos.length / 3, N = new Float32Array(n * 3), P = m.pos, g = [0, 0, 0];
  const grad = (x, y, z, e) => { const a = f(x + e, y - e, z - e), b = f(x - e, y - e, z + e), c = f(x - e, y + e, z - e), d = f(x + e, y + e, z + e); g[0] = a - b - c + d; g[1] = -a - b + c + d; g[2] = -a + b - c + d; const l = Math.hypot(g[0], g[1], g[2]) || 1; g[0] /= l; g[1] /= l; g[2] /= l; };
  const start = new Int32Array(n + 1), T = m.idx.length / 3; for (const v of m.idx) start[v + 1]++; for (let i = 0; i < n; i++) start[i + 1] += start[i]; const fill = start.slice(), adj = new Int32Array(m.idx.length); for (let i = 0; i < m.idx.length; i++) adj[fill[m.idx[i]]++] = i;
  const FN = new Float32Array(T * 3), CE = new Float32Array(T * 3); for (let t = 0; t < T; t++) { const [a, b, c] = [m.idx[t * 3] * 3, m.idx[t * 3 + 1] * 3, m.idx[t * 3 + 2] * 3], q = V3N(v3.cross([P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]])); FN.set(q, t * 3); for (let j = 0; j < 3; j++) CE[t * 3 + j] = (P[a + j] + P[b + j] + P[c + j]) / 3; }
  const idx = m.idx.slice(), ex = []; const cosC = Math.cos((crease * Math.PI) / 180);
  groups(P, eps * 16, (list, c, r) => { mark(c[0], c[1], c[2], r + eps * 4); for (const v of list) {
    const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2]; grad(x, y, z, eps); const b = [g[0], g[1], g[2]]; N.set(b, v * 3); if (crease >= 180) continue;
    let bad = false; for (let a = start[v]; a < start[v + 1]; a++) { const t = (adj[a] / 3) | 0; if (FN[t * 3] * b[0] + FN[t * 3 + 1] * b[1] + FN[t * 3 + 2] * b[2] < 0.86) { bad = true; break; } } if (!bad) continue;
    const cl = []; for (let a = start[v]; a < start[v + 1]; a++) { const co = adj[a], t = (co / 3) | 0, dx = CE[t * 3] - x, dy = CE[t * 3 + 1] - y, dz = CE[t * 3 + 2] - z, l = Math.hypot(dx, dy, dz) || 1, s = Math.min(0.3, (eps * 2.4) / l); grad(x + dx * s, y + dy * s, z + dz * s, eps * 0.25); let q = null; for (const w of cl) { const ww = V3N(w.n); if (ww[0] * g[0] + ww[1] * g[1] + ww[2] * g[2] > cosC) { q = w; break; } } if (!q) cl.push((q = { n: [0, 0, 0], c: [] })); q.n[0] += g[0]; q.n[1] += g[1]; q.n[2] += g[2]; q.c.push(co); }
    if (cl.length < 2) continue; cl.forEach((w, i) => { const q = V3N(w.n); if (i === 0) N.set(q, v * 3); else { const id = n + ex.length; ex.push([v, q]); for (const co of w.c) idx[co] = id; } });
  } });
  const o = { ...m, idx }; for (const [k, s] of Object.entries(PER)) if (m[k] && k !== 'nrm') { const a = new Float32Array((n + ex.length) * s); a.set(m[k]); ex.forEach(([v], i) => { for (let j = 0; j < s; j++) a[(n + i) * s + j] = m[k][v * s + j]; }); o[k] = a; }
  o.nrm = new Float32Array((n + ex.length) * 3); o.nrm.set(N); ex.forEach(([, q], i) => o.nrm.set(q, (n + i) * 3)); return o;
}

const DIRS = (n) => Array.from({ length: n }, (_, i) => { const u = (i + 0.5) / n, a = i * 2.399963, r = Math.sqrt(u); return [r * Math.cos(a), Math.sqrt(1 - u), r * Math.sin(a)]; });
/** 把整体 SDF 惰性地缓存成粗网格：AO 的中远步只需要大概的距离，三线性插值就够，快一个量级 */
class Field {
  constructor(sdf, cell) { this.c = sdf.compile(); this.cell = cell; this.M = new Map(); this.lk = NaN; this.lc = null; }
  chunk(X, Y, Z) { const k = (X + 512) + 1024 * ((Y + 512) + 1024 * (Z + 512)); if (k === this.lk) return this.lc; let a = this.M.get(k); if (!a) { const h = this.cell, w = 8 * h; a = new Float32Array(729); this.c.markL(1, (X + 0.5) * w, (Y + 0.5) * w, (Z + 0.5) * w, w * 0.87); for (let i = 0, n = 0; i < 9; i++) for (let j = 0; j < 9; j++) for (let q = 0; q < 9; q++) a[n++] = this.c.f(X * w + q * h, Y * w + j * h, Z * w + i * h); this.M.set(k, a); } this.lk = k; this.lc = a; return a; }
  at(x, y, z) { const h = this.cell; x /= h; y /= h; z /= h; const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), X = i >> 3, Y = j >> 3, Z = k >> 3, a = this.chunk(X, Y, Z), q = i - X * 8 + 9 * (j - Y * 8) + 81 * (k - Z * 8), u = x - i, v = y - j, w = z - k; const e = (n) => a[n] + (a[n + 1] - a[n]) * u, f0 = e(q) + (e(q + 9) - e(q)) * v, f1 = e(q + 81) + (e(q + 90) - e(q + 81)) * v; return f0 + (f1 - f0) * w; }
}
const FIELDS = new WeakMap();
/** AO：沿余弦分布的方向短距步进，和“平面应有的距离”相比，得到 0..1 的可见度 */
export function bakeAO(m, occ, { dist = 0.1, rays = 20, bias = 0.0008 } = {}) {
  const n = m.pos.length / 3, out = new Float32Array(n).fill(1); if (!occ) return out; const c = occ.compile(), dirs = DIRS(rays), steps = [0.05, 0.13, 0.28, 0.56, 1].map((s) => s * dist), P = m.pos, N = m.nrm, nr = dirs.length;
  let fs = FIELDS.get(occ); if (!fs) FIELDS.set(occ, (fs = new Map())); let F = fs.get(dist); if (!F) fs.set(dist, (F = new Field(occ, dist * 0.09)));
  groups(P, dist * 0.2, (list, ce, r) => { const D = new Float64Array(list.length * nr * 4);
    list.forEach((v, q) => { const nx = N[v * 3], ny = N[v * 3 + 1], nz = N[v * 3 + 2], tx = V3N(Math.abs(ny) < 0.9 ? [-nz, 0, nx] : [0, nz, -ny]), bx = v3.cross([nx, ny, nz], tx); dirs.forEach((d, i) => { const o = (q * nr + i) * 4; for (let j = 0; j < 3; j++) D[o + j] = tx[j] * d[0] + N[v * 3 + j] * d[1] + bx[j] * d[2]; D[o + 3] = 1; }); });
    for (let s = 4; s >= 0; s--) { const t = steps[s], far = s > 1; if (!far) c.markL(1, ce[0], ce[1], ce[2], r + t + bias);
      for (let q = 0; q < list.length; q++) { const v = list[q], x = P[v * 3] + N[v * 3] * bias, y = P[v * 3 + 1] + N[v * 3 + 1] * bias, z = P[v * 3 + 2] + N[v * 3 + 2] * bias; for (let i = 0; i < nr; i++) { const o = (q * nr + i) * 4; if (D[o + 3] < 0.02) continue; const X = x + D[o] * t, Y = y + D[o + 1] * t, Z = z + D[o + 2] * t, e = t * Math.max(dirs[i][1], 0.25) + bias; let k = (far ? F.at(X, Y, Z) : c.f(X, Y, Z)) / e; k = k < 0 ? 0 : k > 1 ? 1 : k; k = 1 - (1 - k) * (1 - 0.55 * (s / 4)); if (k < D[o + 3]) D[o + 3] = k; } } }
    for (let q = 0; q < list.length; q++) { let s = 0; for (let i = 0; i < nr; i++) s += D[(q * nr + i) * 4 + 3]; out[list[q]] = s / nr; } }); return out;
}
/** 曲率：0.5 平，凸 > 0.5。r 为感受半径 */
export function bakeCurv(m, sdf, r = 0.004) { const n = m.pos.length / 3, out = new Float32Array(n).fill(0.5); if (!sdf) return out; const { f, mark } = sdf.compile(), P = m.pos, N = m.nrm; groups(P, r * 6, (list, c, rr) => { mark(c[0], c[1], c[2], rr + r); for (const v of list) { const nn = [N[v * 3], N[v * 3 + 1], N[v * 3 + 2]], t = V3N(Math.abs(nn[1]) < 0.9 ? [-nn[2], 0, nn[0]] : [0, nn[2], -nn[1]]), b = v3.cross(nn, t), x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2]; let s = -4 * f(x, y, z); for (const [u, w] of [[r, 0], [-r, 0], [0, r], [0, -r]]) s += f(x + t[0] * u + b[0] * w, y + t[1] * u + b[1] * w, z + t[2] * u + b[2] * w); out[v] = clamp(0.5 + 0.5 * Math.tanh((s / (4 * r)) * 3)); } }); return out; }

// ————————————————————————————— 蒙皮
const LR = (l) => l.flatMap((b) => [b.replace('*', 'L'), b.replace('*', 'R')]);
/** 骨骼组：写 skin.bones 时用 [...B.torso, ...B.legs] */
export const B = { torso: ['hips', 'spine', 'chest', 'neck', 'head'], arms: LR(['clav*', 'arm*', 'fore*', 'hand*']), hands: LR(['thumb*1', 'thumb*2', 'index*1', 'index*2', 'fing*1', 'fing*2']), legs: LR(['leg*', 'shin*', 'foot*', 'toe*']), tail: [1, 2, 3, 4, 5, 6, 7, 8].map((i) => 'tail' + i) };
B.body = [...B.torso, ...B.arms, ...B.hands, ...B.legs]; B.all = [...B.body, ...B.tail];
const segD = (p, a, b) => { if (!b) return [v3.dist(p, a), a]; const d = v3.sub(b, a), t = clamp(v3.dot(v3.sub(p, a), d) / (v3.dot(d, d) || 1e-9)), q = v3.add(a, d, t); return [v3.dist(p, q), q]; };

/** 热扩散蒙皮：每点先认最近且“看得见”的骨骼，再沿网格表面扩散。左右肢、手与腿之间不会串 */
function heatSkin(m, J, { bones = B.body, k = 1, limit }, sdf) {
  const T = tips(J), n = m.pos.length / 3, src = m.anchor || m.pos, key = new Map(), weld = new Int32Array(n); let w = 0; const rep = []; for (let i = 0; i < n; i++) { const s = `${Math.round(m.pos[i * 3] * 2e4)},${Math.round(m.pos[i * 3 + 1] * 2e4)},${Math.round(m.pos[i * 3 + 2] * 2e4)}`; let q = key.get(s); if (q === undefined) { key.set(s, (q = w++)); rep.push(i); } weld[i] = q; }
  const list = bones.filter((b) => J[b]), nb = list.length, near = new Int32Array(w), H = new Float64Array(w); const c = sdf && sdf.compile(); c?.all();
  for (let i = 0; i < w; i++) {
    const v = rep[i], p = [src[v * 3], src[v * 3 + 1], src[v * 3 + 2]], lim = limit && limit(...p), cand = [];
    for (let b = 0; b < nb; b++) { const nm = list[b]; if (lim && !lim.includes(nm)) continue; const s = nm.replace(/\d$/, '').slice(-1); if ((s === 'L' && p[0] < -0.004) || (s === 'R' && p[0] > 0.004)) continue; const [d, q] = segD(p, J[nm], T[nm]); cand.push([d, b, q]); }
    if (!cand.length) { cand.push([1, 0, p]); } cand.sort((a, b) => a[0] - b[0]); let pick = cand[0], vis = false;
    if (c) for (const o of cand.slice(0, 5)) { let ok = true; for (const t of [0.25, 0.5, 0.75]) if (c.f(p[0] + (o[2][0] - p[0]) * t, p[1] + (o[2][1] - p[1]) * t, p[2] + (o[2][2] - p[2]) * t) > 0.001) { ok = false; break; } if (ok) { pick = o; vis = true; break; } }
    near[i] = pick[1]; H[i] = (vis || !c ? 1 : 0.35) / Math.max(pick[0], 0.004) ** 2;
  }
  // 余切拉普拉斯 + 集中质量，每根骨解一次 (L + A·H) x = A·H·p
  const rows = Array.from({ length: w }, () => new Map()), area = new Float64Array(w), P = (i) => { const v = rep[i] * 3; return [m.pos[v], m.pos[v + 1], m.pos[v + 2]]; };
  for (let t = 0; t < m.idx.length; t += 3) { const q = [weld[m.idx[t]], weld[m.idx[t + 1]], weld[m.idx[t + 2]]]; if (q[0] === q[1] || q[1] === q[2] || q[0] === q[2]) continue; const p = q.map(P), ar = v3.len(v3.cross(v3.sub(p[1], p[0]), v3.sub(p[2], p[0]))) + 1e-12; for (let j = 0; j < 3; j++) { area[q[j]] += ar / 6; const a = q[(j + 1) % 3], b = q[(j + 2) % 3], cot = clamp(v3.dot(v3.sub(p[(j + 1) % 3], p[j]), v3.sub(p[(j + 2) % 3], p[j])) / ar, 0.02, 4) / 2; rows[a].set(b, (rows[a].get(b) || 0) + cot); rows[b].set(a, (rows[b].get(a) || 0) + cot); } }
  const st = new Int32Array(w + 1), cI = [], cV = [], dg = new Float64Array(w), MH = new Float64Array(w); for (let i = 0; i < w; i++) { let s = 0; for (const [j, v] of rows[i]) { cI.push(j); cV.push(v); s += v; } st[i + 1] = cI.length; MH[i] = (area[i] + 1e-12) * H[i] / k; dg[i] = s + MH[i]; } const I = Int32Array.from(cI), Vv = Float64Array.from(cV);
  const W = new Float32Array(w * nb), x = new Float64Array(w), r = new Float64Array(w), z = new Float64Array(w), p = new Float64Array(w), q = new Float64Array(w);
  for (let b = 0; b < nb; b++) { let any = false, bn = 0; for (let i = 0; i < w; i++) { x[i] = near[i] === b ? 1 : 0; if (x[i]) any = true; } if (!any) continue;
    let rz = 0; for (let i = 0; i < w; i++) { let s = dg[i] * x[i]; for (let e = st[i]; e < st[i + 1]; e++) s -= Vv[e] * x[I[e]]; const bb = near[i] === b ? MH[i] : 0; r[i] = bb - s; bn += (bb * bb) / dg[i]; z[i] = r[i] / dg[i]; p[i] = z[i]; rz += r[i] * z[i]; }
    for (let it = 0; it < 160 && rz > bn * 1e-7; it++) { let pq = 0; for (let i = 0; i < w; i++) { let s = dg[i] * p[i]; for (let e = st[i]; e < st[i + 1]; e++) s -= Vv[e] * p[I[e]]; q[i] = s; pq += p[i] * s; } const al = rz / pq; let nz = 0; for (let i = 0; i < w; i++) { x[i] += al * p[i]; r[i] -= al * q[i]; z[i] = r[i] / dg[i]; nz += r[i] * z[i]; } const be = nz / rz; rz = nz; for (let i = 0; i < w; i++) p[i] = z[i] + be * p[i]; }
    for (let i = 0; i < w; i++) W[i * nb + b] = Math.max(0, x[i]); }
  return (i) => { const o = {}; const a = weld[i] * nb; for (let b = 0; b < nb; b++) if (W[a + b] > 0.004) o[list[b]] = W[a + b]; return o; };
}
/** 从另一个已蒙皮的部件抄权重（衣服、甲贴着身体时用） */
function copySkin(m, from) { const src = from.pos, size = 0.03, M = new Map(), kk = (a, b, c) => `${a},${b},${c}`; for (let i = 0; i < src.length / 3; i++) { const k = kk(Math.floor(src[i * 3] / size), Math.floor(src[i * 3 + 1] / size), Math.floor(src[i * 3 + 2] / size)); const a = M.get(k); a ? a.push(i) : M.set(k, [i]); }
  const P = m.anchor || m.pos; return (i) => { const p = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], c = p.map((v) => Math.floor(v / size)); let best = []; for (let R = 1; R < 12 && best.length < 6; R++) { best = []; for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) for (let d = -R; d <= R; d++) for (const j of M.get(kk(c[0] + a, c[1] + b, c[2] + d)) || []) best.push([(src[j * 3] - p[0]) ** 2 + (src[j * 3 + 1] - p[1]) ** 2 + (src[j * 3 + 2] - p[2]) ** 2, j]); } best.sort((a, b) => a[0] - b[0]); const o = {}; for (const [d, j] of best.slice(0, 6)) { const w = 1 / (d + 1e-6); for (let q = 0; q < 4; q++) if (from.sw[j * 4 + q]) { const b = BONES[from.si[j * 4 + q]]; o[b] = (o[b] || 0) + w * from.sw[j * 4 + q]; } } return o; }; }

/**
 * skin 写法：
 *   'head' 或 { rigid:'head' }                         整块跟一根骨
 *   { bones:[...B.torso], k:1, limit:p→[骨名]|null, over:fn }   热扩散；k 大=过渡更宽；over 在其上叠加（函数返回的权重和不足 1 的部分归热扩散）
 *   { from:'body' }                                    从同角色已建好的部件抄权重
 *   (x,y,z)→{骨名:权重}                                自己写
 */
export function skinPart(m, skin, J, sdf, built) {
  const n = m.pos.length / 3, si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4); if (typeof skin === 'string') skin = { rigid: skin }; if (!skin) skin = { rigid: 'hips' };
  const P = m.anchor || m.pos; let base = null, over = null;
  if (typeof skin === 'function') over = skin; else if (skin.rigid) base = () => ({ [skin.rigid]: 1 }); else if (skin.from) { if (!built[skin.from]) throw new Error(`skin.from 指向的部件「${skin.from}」要写在前面`); base = copySkin(m, built[skin.from]); over = skin.over; } else { base = heatSkin(m, J, skin, sdf); over = skin.over; }
  for (let i = 0; i < n; i++) {
    let o = over ? { ...over(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]) } : null; if (!o) o = base(i); else if (base) { let s = 0; for (const b in o) s += o[b]; if (s < 0.999) { const q = base(i); let t = 0; for (const b in q) t += q[b]; for (const b in q) o[b] = (o[b] || 0) + (q[b] / t) * (1 - s); } }
    const e = Object.entries(o).filter((x) => x[1] > 0.003).sort((a, b) => b[1] - a[1]).slice(0, 4); if (!e.length) e.push(['head', 1]); let s = 0; for (const x of e) s += x[1]; let left = 255; e.forEach(([b, w], j) => { if (INDEX[b] === undefined) throw new Error('没有这根骨头：' + b); si[i * 4 + j] = INDEX[b]; const q = Math.min(left, Math.round((w / s) * 255)); sw[i * 4 + j] = q; left -= q; }); sw[i * 4] += left;
  }
  m.si = si; m.sw = sw; return m;
}
const bump = (x, y, z, c, r) => { const a = Array.isArray(r) ? r : [r, r, r], s = ((x - c[0]) / a[0]) ** 2 + ((y - c[1]) / a[1]) ** 2 + ((z - c[2]) / a[2]) ** 2; return s >= 1 ? 0 : (1 - s) * (1 - s); };
/** 径向影响区：p 离 center 越近权重越大，半径外为 0 */
export const radial = (bone, center, r, w = 1) => (x, y, z) => ({ [bone]: w * bump(x, y, z, center, r) });
/**
 * 脸部蒙皮函数，用在 skin.over 或直接当 skin（剩余归 head）。
 *   mouth: { y, z, w, slope } 嘴缝：高度 y、嘴前端 z、半宽 w；gap(x,z)→y 可给出弯曲的嘴缝
 *   back: 下颌影响向后到哪个 z 归零；soft: 嘴角外的过渡宽度
 */
export function faceSkin(J, { mouth, gap, back = J.jaw[2] - 0.01, soft, brow = 1, browR, cornerR, jawK = 1, low } = {}) {
  const hd = J.head[1] ? Math.abs(J.browL[1] - J.jaw[1]) * 4 : 0.2, W = mouth.w, S = soft || W * 0.9, br = browR || [hd * 0.15, hd * 0.12, hd * 0.2], cr = cornerR || hd * 0.1, G = gap || (() => mouth.y); const lo = low ?? mouth.y - hd * 0.6;
  return (x, y, z) => {
    const o = {}, ax = Math.abs(x), dy = y - G(ax, z), out = sstep(W * 0.93, W + S, ax), wd = 0.0004 + S * 1.1 * out; // 嘴缝处一刀切开，嘴角外逐渐变软
    let j = 1 - sstep(-wd, wd, dy + wd * 0.2); j *= sstep(back, back + (mouth.z - back) * 0.45, z) * (1 - sstep(W * 1.5, W * 2.8, ax)) * sstep(lo, lo + hd * 0.12, y); j *= jawK;
    j *= 1 - 0.72 * sstep(W * 0.3, W * 1.05, ax) * (1 - sstep(hd * 0.03, hd * 0.17, -dy)); // 下唇越靠嘴角越不动，张嘴才是圆的
    const s = x > 0 ? 'L' : 'R', m = bump(x, y, z, J['mouth' + s], cr) * 0.6 * (1 - 0.7 * j), b = bump(x, y, z, J['brow' + s], br) * brow; const f = Math.max(0, 1 - m - b); o['mouth' + s] = m; o['brow' + s] = b; o.jaw = j * f; for (const k in o) if (o[k] < 0.003) delete o[k]; return o;
  };
}

// ————————————————————————————— 直接造网格的部件
const finish = (m) => { const n = m.pos.length / 3, N = new Float32Array(n * 3), P = m.pos, key = new Map(), rep = new Int32Array(n); for (let i = 0; i < n; i++) { const s = (m.grp ? m.grp[i] : 0) + ':' + Math.round(P[i * 3] * 1e5) + ',' + Math.round(P[i * 3 + 1] * 1e5) + ',' + Math.round(P[i * 3 + 2] * 1e5); const q = key.get(s); if (q === undefined) { key.set(s, i); rep[i] = i; } else rep[i] = q; }
  for (let t = 0; t < m.idx.length; t += 3) { const [a, b, c] = [m.idx[t] * 3, m.idx[t + 1] * 3, m.idx[t + 2] * 3], q = v3.cross([P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]]); for (const v of [a, b, c]) { const r = rep[v / 3] * 3; N[r] += q[0]; N[r + 1] += q[1]; N[r + 2] += q[2]; } }
  for (let i = 0; i < n; i++) { const r = rep[i] * 3; if (rep[i] === i) { const l = Math.hypot(N[r], N[r + 1], N[r + 2]) || 1; N[r] /= l; N[r + 1] /= l; N[r + 2] /= l; } else { N[i * 3] = N[r]; N[i * 3 + 1] = N[r + 1]; N[i * 3 + 2] = N[r + 2]; } } m.nrm = N; delete m.grp; return m; };
/**
 * 参数曲面：fn(u,v)→[x,y,z]，u,v∈0..1，正面 = ∂u × ∂v。
 * opts: nu, nv, thick 厚度（向背面长），closeU/closeV 首尾相接, flip 翻面, tris 可再简化
 */
export function sheet(fn, { nu = 32, nv = 32, thick = 0, closeU = false, closeV = false, flip = false } = {}) {
  const pos = [], uv = [], idx = [], grp = [], W = nu + 1, G = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) G.push(fn(closeU ? (i % nu) / nu : i / nu, closeV ? (j % nv) / nv : j / nv));
  const nr = G.map((_, q) => { const i = q % W, j = (q / W) | 0, i0 = closeU ? (i - 1 + nu) % nu : Math.max(0, i - 1), i1 = closeU ? (i + 1) % nu : Math.min(nu, i + 1), j0 = closeV ? (j - 1 + nv) % nv : Math.max(0, j - 1), j1 = closeV ? (j + 1) % nv : Math.min(nv, j + 1); return v3.mul(V3N(v3.cross(v3.sub(G[i1 + W * j], G[i0 + W * j]), v3.sub(G[i + W * j1], G[i + W * j0]))), flip ? -1 : 1); });
  const layer = (off, rev, g) => { const b = pos.length / 3; G.forEach((p, q) => { pos.push(...v3.add(p, nr[q], off)); uv.push((q % W) / nu, ((q / W) | 0) / nv); grp.push(g); }); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b + i + W * j, c = a + 1, d = a + W, e = d + 1; if (rev) idx.push(a, d, c, c, d, e); else idx.push(a, c, d, c, e, d); } return b; };
  layer(0, flip, 0); if (thick > 0) { layer(-thick, !flip, 1); const rim = (path) => { const b = pos.length / 3; for (const q of path) for (const o of [0, -thick]) { pos.push(...v3.add(G[q], nr[q], o)); uv.push((q % W) / nu, ((q / W) | 0) / nv); grp.push(2); } for (let i = 0; i < path.length - 1; i++) { const a = b + i * 2; if (flip) idx.push(a, a + 2, a + 1, a + 2, a + 3, a + 1); else idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }; const R = (n) => Array.from({ length: n + 1 }, (_, i) => i); if (!closeV) { rim(R(nu)); rim(R(nu).reverse().map((i) => i + W * nv)); } if (!closeU) { rim(R(nv).reverse().map((j) => W * j)); rim(R(nv).map((j) => nu + W * j)); } }
  return finish({ pos: Float32Array.from(pos), uv: Float32Array.from(uv), idx: Uint32Array.from(idx), grp });
}
/** 管状网格（带 uv：u 绕圈，v 沿长度）。radii 同 sdf.tube；胡须、发丝、绳、飘带用它，比 SDF 省 */
export function tubeMesh(pts, radii, { seg = 24, rad = 8, up, roll = 0, flat = 1, caps = true } = {}) {
  const fr = frames(pts, seg, { up, roll }), RR = (Array.isArray(radii) ? radii : [radii, radii]).map((r) => (Array.isArray(r) ? r : [r, r * flat])), R = spline(RR, seg).map((r) => r.map((v) => Math.max(1e-5, v))), pos = [], uv = [], idx = [];
  for (let i = 0; i <= seg; i++) for (let j = 0; j <= rad; j++) { const a = ((j % rad) / rad) * Math.PI * 2; pos.push(...v3.add(v3.add(fr.P[i], fr.U[i], Math.cos(a) * R[i][0]), fr.V[i], Math.sin(a) * R[i][1])); uv.push(j / rad, i / seg); }
  for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, b = a + 1, c = a + rad + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  if (caps) for (const e of [0, seg]) { const c = pos.length / 3, s = e ? 1 : -1; pos.push(...v3.add(fr.P[e], fr.T[e], s * Math.min(...R[e]) * 0.7)); uv.push(0.5, e / seg); for (let j = 0; j < rad; j++) { const a = e * (rad + 1) + j; if (e) idx.push(a, a + 1, c); else idx.push(a + 1, a, c); } }
  return finish({ pos: Float32Array.from(pos), uv: Float32Array.from(uv), idx: Uint32Array.from(idx) });
}
/** 把一个小 SDF 变成小网格，供 scatter 阵列（甲片、珠子、铆钉） */
export function meshOf(sdf, { voxel = 0.002, tris = 200, crease = 38 } = {}) { return normals(simplify(polygonize(sdf, { voxel }), tris), sdf, { eps: voxel * 0.5, crease }); }
/** 合并网格 */
export function merge(...list) { list = list.flat(); const nv = list.reduce((s, m) => s + m.pos.length / 3, 0), o = { idx: new Uint32Array(list.reduce((s, m) => s + m.idx.length, 0)) }; for (const [k, s] of Object.entries(PER)) if (list.some((m) => m[k])) o[k] = new Float32Array(nv * s); let a = 0, b = 0; for (const m of list) { const n = m.pos.length / 3; for (const [k, s] of Object.entries(PER)) if (m[k]) o[k].set(m[k], a * s); else if (k === 'anchor' && o.anchor) o.anchor.set(m.pos, a * 3); for (let i = 0; i < m.idx.length; i++) o.idx[b + i] = m.idx[i] + a; a += n; b += m.idx.length; } return o; }
/**
 * 阵列：把小网格摆到 places 里每个位置，合并成一个部件。蒙皮按锚点取，所以每片是硬的、不会被拉扯变形。
 * place: { p:[x,y,z], n:法线(局部 +Z), up:上方向(局部 +Y), s:缩放(数字或[x,y,z]), roll:绕法线转(度), tilt:绕局部 X 掀起(度), m1, m2 }；m2 缺省为每片随机数
 */
export function scatter(piece, places) {
  const list = Array.isArray(piece) ? piece : [piece];
  return merge(places.map((q, c) => { const m = list[c % list.length], n = m.pos.length / 3, z = V3N(q.n || [0, 0, 1]); let y = q.up || [0, 1, 0]; y = V3N(v3.add(y, z, -v3.dot(y, z))); const x = v3.cross(y, z), s = Array.isArray(q.s) ? q.s : [q.s ?? 1, q.s ?? 1, q.s ?? 1], R = rotMat([q.tilt || 0, 0, 0]), Z = rotMat([0, 0, q.roll || 0]), o = { idx: m.idx, pos: new Float32Array(n * 3), nrm: new Float32Array(n * 3), anchor: new Float32Array(n * 3), m1: new Float32Array(n).fill(q.m1 ?? 0), m2: new Float32Array(n).fill(q.m2 ?? (Math.abs(Math.sin((c + 1) * 127.1) * 43758.5453) % 1)) }; if (m.uv) o.uv = m.uv; const M = (A, p) => [A[0] * p[0] + A[1] * p[1] + A[2] * p[2], A[3] * p[0] + A[4] * p[1] + A[5] * p[2], A[6] * p[0] + A[7] * p[1] + A[8] * p[2]];
    for (let i = 0; i < n; i++) { let p = M(Z, M(R, [m.pos[i * 3] * s[0], m.pos[i * 3 + 1] * s[1], m.pos[i * 3 + 2] * s[2]])), k = M(Z, M(R, [m.nrm[i * 3] / s[0], m.nrm[i * 3 + 1] / s[1], m.nrm[i * 3 + 2] / s[2]])); for (let j = 0; j < 3; j++) { o.pos[i * 3 + j] = q.p[j] + x[j] * p[0] + y[j] * p[1] + z[j] * p[2]; o.anchor[i * 3 + j] = q.p[j]; } k = V3N(v3.add(v3.add(v3.mul(x, k[0]), y, k[1]), z, k[2])); o.nrm.set(k, i * 3); } return o; }));
}
/** 沿曲线等距取 n 个位置给 scatter 用；normal 可为固定方向或 (p,t)→法线。up=切线 */
export function along(pts, n, { normal = [0, 0, 1], closed = false, s = 1, roll = 0, tilt = 0 } = {}) { const F = spline(pts, 400, closed); if (closed) F.push(F[0]); const L = [0]; for (let i = 1; i < F.length; i++) L.push(L[i - 1] + v3.dist(F[i], F[i - 1])); const tot = L[L.length - 1]; return Array.from({ length: n }, (_, i) => { const d = (tot * (closed ? i : i + 0.5)) / n; let a = 1; while (a < L.length - 1 && L[a] < d) a++; const t = (d - L[a - 1]) / (L[a] - L[a - 1] || 1), p = v3.mix(F[a - 1], F[a], t), up = V3N(v3.sub(F[a], F[a - 1])), u = d / tot; return { p, n: typeof normal === 'function' ? normal(p, u) : normal, up, s: typeof s === 'function' ? s(u) : s, roll, tilt }; }); }
/** 在参数曲面上按行列（奇偶错位）取位置；fn 同 sheet。up 指向 v 减小的方向（甲片往下叠） */
export function onSheet(fn, cols, rows, { stagger = true, flip = false, s = 1, tilt = 0, lift = 0, keep } = {}) { const o = [], e = 1e-3; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const u = clamp((c + 0.5 + (stagger && r % 2 ? 0.5 : 0)) / cols), v = (r + 0.5) / rows; if (stagger && r % 2 && c === cols - 1) continue; if (keep && !keep(u, v)) continue; const p = fn(u, v), du = v3.sub(fn(Math.min(1, u + e), v), fn(Math.max(0, u - e), v)), dv = v3.sub(fn(u, Math.min(1, v + e)), fn(u, Math.max(0, v - e))), n = v3.mul(V3N(v3.cross(du, dv)), flip ? -1 : 1); o.push({ p: v3.add(p, n, lift), n, up: v3.mul(V3N(dv), -1), s: typeof s === 'function' ? s(u, v) : s, tilt }); } return o; }

// ————————————————————————————— 编码
const oct = (x, y, z) => { const s = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; x /= s; y /= s; if (z < 0) { const a = (1 - Math.abs(y)) * (x >= 0 ? 1 : -1), b = (1 - Math.abs(x)) * (y >= 0 ? 1 : -1); x = a; y = b; } return [Math.round(x * 32767), Math.round(y * 32767)]; };
/** parts: { 名: {pos,nrm,idx,ao,curv,m1,m2,si,sw,uv?} } → Uint8Array */
export function encode({ joints, meta, parts }) {
  const head = { v: 1, joints: Object.fromEntries(Object.entries(joints).map(([k, p]) => [k, p.map((v) => +v.toFixed(5))])), meta: meta || {}, parts: [] }, bufs = []; let off = 0; const put = (u8) => { const o = [off, u8.length]; bufs.push(u8); off += u8.length; return o; }, sizes = {};
  for (const [name, m] of Object.entries(parts)) {
    const n = m.pos.length / 3, idx = m.idx.slice(), [remap, uniq] = MeshoptEncoder.reorderMesh(idx, true, false); // 就地改写 idx
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < n * 3; i++) { const v = m.pos[i]; if (v < lo[i % 3]) lo[i % 3] = v; if (v > hi[i % 3]) hi[i % 3] = v; } const ext = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) || 1e-6;
    const A = new Uint16Array(uniq * 4), Nn = new Int16Array(uniq * 2), K = new Uint8Array(uniq * 4), SI = new Uint8Array(uniq * 4), SW = new Uint8Array(uniq * 4), UV = m.uv ? new Uint16Array(uniq * 2) : null; let ur = [0, 0, 1, 1]; if (m.uv) { ur = [1e9, 1e9, -1e9, -1e9]; for (let i = 0; i < n; i++) { ur[0] = Math.min(ur[0], m.uv[i * 2]); ur[1] = Math.min(ur[1], m.uv[i * 2 + 1]); ur[2] = Math.max(ur[2], m.uv[i * 2]); ur[3] = Math.max(ur[3], m.uv[i * 2 + 1]); } }
    const b8 = (v) => Math.round(clamp(v) * 255); for (let i = 0; i < n; i++) { const r = remap[i]; if (r === 0xffffffff) continue; for (let j = 0; j < 3; j++) A[r * 4 + j] = Math.round(((m.pos[i * 3 + j] - lo[j]) / ext) * 65535); const [a, b] = oct(m.nrm[i * 3], m.nrm[i * 3 + 1], m.nrm[i * 3 + 2]); Nn[r * 2] = a; Nn[r * 2 + 1] = b; K.set([b8(m.ao[i]), b8(m.curv[i]), b8(m.m1[i]), b8(m.m2[i])], r * 4); for (let j = 0; j < 4; j++) { SI[r * 4 + j] = m.si[i * 4 + j]; SW[r * 4 + j] = m.sw[i * 4 + j]; } if (UV) { UV[r * 2] = Math.round(((m.uv[i * 2] - ur[0]) / (ur[2] - ur[0] || 1)) * 65535); UV[r * 2 + 1] = Math.round(((m.uv[i * 2 + 1] - ur[1]) / (ur[3] - ur[1] || 1)) * 65535); } }
    const s0 = off, enc = (arr, stride) => put(MeshoptEncoder.encodeVertexBuffer(new Uint8Array(arr.buffer), uniq, stride)); const p = { name, nv: uniq, ni: idx.length, lo: lo.map((v) => +v.toFixed(6)), ext: +ext.toFixed(6), pos: enc(A, 8), nrm: enc(Nn, 4), bake: enc(K, 4), si: enc(SI, 4), sw: enc(SW, 4) }; if (UV) { p.uv = enc(UV, 4); p.ur = ur.map((v) => +v.toFixed(5)); } p.idx = put(MeshoptEncoder.encodeIndexBuffer(new Uint8Array(idx.buffer), idx.length, 4)); head.parts.push(p); sizes[name] = off - s0;
  }
  const h = new TextEncoder().encode(JSON.stringify(head)), out = new Uint8Array(8 + h.length + off); out.set([68, 78, 84, 71]); new DataView(out.buffer).setUint32(4, h.length, true); out.set(h, 8); let o = 8 + h.length; for (const b of bufs) { out.set(b, o); o += b.length; } return { bytes: out, sizes };
}
export { SDF };
