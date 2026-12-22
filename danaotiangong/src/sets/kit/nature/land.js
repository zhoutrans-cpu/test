// 站得上人的地方：石头、崖台、崖壁、悬岛、洞穴、碎石。
import { THREE, V, clamp, lerp, smooth, rng, hash, noise3, fbm3, ridge3, TAU, sstep, geoOf, merge, M4, bakeCurv, bakeAO, setBake, rockMat, instanced } from './core.js';
import { mesh } from '../../../engine/mat.js';
import { column } from './rock.js';
import { scatter, placed } from './scatter.js';

const ICO = {};
function ico(d) { if (ICO[d]) return ICO[d]; const g = new THREE.IcosahedronGeometry(1, d), P = g.attributes.position, pos = [], ix = [], map = new Map(); for (let i = 0; i < P.count; i++) { const k = `${Math.round(P.getX(i) * 1e4)}_${Math.round(P.getY(i) * 1e4)}_${Math.round(P.getZ(i) * 1e4)}`; let j = map.get(k); if (j === undefined) { j = pos.length / 3; map.set(k, j); pos.push(P.getX(i), P.getY(i), P.getZ(i)); } ix.push(j); } return (ICO[d] = { pos: new Float32Array(pos), ix }); }
/** 一块石头：随机节理面切出的多面体，再错层、起皴。中心在原点、尺寸约 2×2×2（底在 y≈-.8 处压平）。flat 竖向压扁，planes 切面数 */
export function rockGeo({ seed = 1, detail = 12, flat = 0.75, planes = 13, rough = 0.12, strata = 0.06, tone = 0.5 } = {}) {
  const r = rng(seed * 613 + 1), S = ico(detail), pos = S.pos.slice(), n = pos.length / 3, F = [], tl = V((r() - 0.5) * 0.5, 1, (r() - 0.5) * 0.5).normalize(); const B = new Float32Array(n * 4);
  for (let i = 0; i < planes; i++) { const v = r.sphere(); if (i % 3) v.y *= 0.35; F.push([v.normalize(), 0.6 + r() * 0.34]); } F.push([V(0, -1, 0), 0.62]); F.push([tl, 0.55 + r() * 0.2]);
  for (let i = 0; i < n; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; let d = 1.15, d2 = 1.15; for (const [v, w] of F) { const c = v.x * x + v.y * y + v.z * z; if (c > 0.05) { const e = w / c; if (e < d) { d2 = d; d = e; } else if (e < d2) d2 = e; } }
    d -= Math.max(0, 0.07 - (d2 - d)) ** 2 * 3.5; const fb = fbm3(x * 2.2 + seed * 3, y * 2.2, z * 2.2, 4) - 0.5, rk = ridge3(x * 3 + seed, y * 1.2, z * 3, 3) - 0.4, py = (x * tl.x + y * tl.y + z * tl.z) * d * 6 + fb, sf = py - Math.floor(py), st = (sstep(0.1, 0.4, sf) - sstep(0.6, 0.95, sf) - 0.4) * strata * 1.6 * (1 - Math.abs(y)); d *= 1 + fb * rough * 2 + rk * rough + st * 0.6;
    pos[i * 3] = x * d; pos[i * 3 + 1] = y * d * flat; pos[i * 3 + 2] = z * d; B.set([1, 0.5, clamp(0.35 + y * d * 0.6 + fb * 0.4), clamp(tone + fb)], i * 4);
  }
  const g = geoOf(pos, S.ix, { bake: B }); bakeCurv(g, 1.8, 1); return g;
}
/** 石组：一主二从。size 主石半径（米） */
export function rock({ size = 1, seed = 1, n = 3, detail = 16, flat = 0.8, look = {}, scale, tall = 1 } = {}) {
  const r = rng(seed * 91 + 4), L = []; for (let i = 0; i < n; i++) { const s = size * (i ? lerp(0.62, 0.22, i / n) * (0.8 + r() * 0.4) : 1), a = r() * TAU, d = i ? size * (0.75 + r() * 0.45) : 0; L.push({ geo: rockGeo({ seed: seed * 9 + i, detail: Math.max(5, Math.round(detail * (i ? 0.6 : 1))), flat: flat * (0.8 + r() * 0.4), tone: r() }), m: M4([Math.cos(a) * d, s * 0.42 * tall, Math.sin(a) * d], [(r() - 0.5) * 0.4, r() * 6, (r() - 0.5) * 0.4], [s, s * tall, s]) }); }
  const g = merge(L); bakeAO(g, { res: 34 }); return { root: mesh(g, rockMat({ scale: scale ?? 1.4 / size, ...look })), geo: g };
}
/** 太湖石：瘦漏透皱。H 高（米） */
export function taihu({ H = 3, seed = 1, res = 40, look = {} } = {}) {
  const hx = 0.42, hz = 0.32, o = seed * 7.7, f = (x, y, z) => { const v = y, w = lerp(0.24, 0.36, noise3(1.3, v * 3 + o, 2)) * (1 - 0.45 * sstep(0.75, 1, v)) + 0.1 * Math.exp(-v * 9), cx = (noise3(v * 2.6 + o, 5, 1) - 0.5) * 0.34, cz = (noise3(v * 2.6 + o, 9, 4) - 0.5) * 0.2, d = Math.hypot((x - cx) / 1.15, (z - cz) * 1.35) - w, cap = Math.max(v - 0.97, -0.01 - v), hole = Math.abs(noise3(x * 4.2 + o, y * 3.4, z * 2.4 + 3) - 0.5) + Math.abs(noise3(x * 3.7 + 20, y * 3.9 + o, z * 2.2) - 0.5); return Math.max(d + (fbm3(x * 5 + o, y * 5, z * 5, 3) - 0.5) * 0.24, cap, (0.1 - hole) * 1.6); };
  const g = surfaceNets(f, [-0.7, -0.03, -0.6], [0.7, 1.05, 0.6], res); g.scale(H, H, H); g.computeVertexNormals(); setBake(g, 2, (x, y) => clamp(0.3 + y / H * 0.6)); setBake(g, 3, (x, y, z) => noise3(x / H * 3, y / H * 3, z / H * 3)); bakeCurv(g, 1.3, 2); bakeAO(g, { res: 36 }); return { root: mesh(g, rockMat({ scale: 2.2 / H, pig: 0.75, strata: 0.2, ...look })), geo: g };
}
/** 表面网格提取（surface nets）。f<0 为内部 */
export function surfaceNets(f, lo, hi, res) {
  const h = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / res, nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1, D = new Float32Array(nx * ny * nz), id = new Int32Array(D.length).fill(-1), P = [], I = [];
  for (let k = 0, q = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++, q++) D[q] = i === 0 || j === 0 || k === 0 || i === nx - 1 || j === ny - 1 || k === nz - 1 ? 1 : f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
  const o = [1, nx, nx * ny], C = [0, 1, nx, nx + 1, nx * ny, nx * ny + 1, nx * ny + nx, nx * ny + nx + 1], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const q = i + nx * (j + ny * k); let m = 0; for (let c = 0; c < 8; c++) if (D[q + C[c]] < 0) m |= 1 << c; if (m === 0 || m === 255) continue; let x = 0, y = 0, z = 0, n = 0; for (const [a, b] of E) { const da = D[q + C[a]], db = D[q + C[b]]; if (da < 0 === db < 0) continue; const t = da / (da - db); x += lerp(a & 1, b & 1, t); y += lerp((a >> 1) & 1, (b >> 1) & 1, t); z += lerp(a >> 2, b >> 2, t); n++; } id[q] = P.length / 3; P.push(lo[0] + (i + x / n) * h, lo[1] + (j + y / n) * h, lo[2] + (k + z / n) * h); }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const q = i + nx * (j + ny * k); for (let a = 0; a < 3; a++) { const s = D[q] < 0; if (s === D[q + o[a]] < 0) continue; const u = o[(a + 1) % 3], v = o[(a + 2) % 3], A = id[q - u - v], B = id[q - v], C2 = id[q], D2 = id[q - u]; s ? I.push(A, B, C2, A, C2, D2) : I.push(A, C2, B, A, D2, C2); } }
  return geoOf(P, I);
}

/**
 * 台地：上面能站人、边缘参差、四壁带皴的一整块岩体。崖台与悬岛都由它来。
 * r 半径（可 [rx,rz]），depth 往下多深，relief 顶面起伏（米），side(v)→半径系数（v 0 崖沿..1 底），cut 边缘参差 0..1，lift(x,z) 额外顶面高度
 * → { geo, height(x,z), edge(角)→崖沿半径 }
 */
export function slab({ r = 12, depth = 20, relief = 0.5, seed = 1, side = () => 1, cut = 0.25, cols = 120, rows = 56, top = 26, lift, tone = 0.5, flute = 0.1, layers = 7 } = {}) {
  const [rx, rz] = Array.isArray(r) ? r : [r, r], R = Math.max(rx, rz), rr = rng(seed * 37 + 2), F = []; for (let i = 0; i < 11; i++) F.push([(i + rr() * 0.8) / 11 * TAU, 0.8 + rr() * 0.28, rr() * 9]);
  const edge = (a) => { let d = 1.2; for (const f of F) { const c = Math.cos(a - f[0]); if (c > 0.2) d = Math.min(d, f[1] / c); } d = lerp(1, d, clamp(cut * 3)); d *= 1 + (fbm3(Math.cos(a) * 2.4 + seed, Math.sin(a) * 2.4, 3, 4) - 0.5) * cut * 1.6; return d / Math.hypot(Math.cos(a) / rx, Math.sin(a) / rz); };
  const height = (x, z) => { const a = Math.atan2(z, x), q = Math.hypot(x, z) / edge(a); return (fbm3(x / R * 3 + seed * 3, 2, z / R * 3, 4) - 0.5) * 2 * relief - relief * 0.9 * sstep(0.86, 1.02, q) + (lift ? lift(x, z) : 0); };
  const LY = []; for (let y = 0; y < 1.2;) { LY.push([y, rr() - 0.5]); y += (0.5 + rr()) / (layers * 1.6); } const lay = (y) => { let i = 0; while (i < LY.length - 1 && LY[i + 1][0] <= y) i++; return lerp(LY[Math.max(0, i - 1)][1], LY[i][1], sstep(0, 0.018, y - LY[i][0])); };
  const P = [], T = [], B = [], I = [], W = cols + 1, bh = depth / layers;
  for (let j = 0; j <= top + rows; j++) for (let i = 0; i <= cols; i++) {
    const a = ((i % cols) / cols) * TAU, e = edge(a), ca = Math.cos(a), sa = Math.sin(a);
    if (j <= top) { const d = e * (j / top) ** 0.9, x = ca * d, z = sa * d, y = height(x, z); P.push(x, y, z); B.push(1, 0.5, 0.75 + 0.2 * noise3(x / R * 5, 1, z / R * 5), clamp(tone + noise3(x / R * 4, 8, z / R * 4) - 0.5)); }
    else {
      const v = (j - top) / rows, vy = v ** 1.15, y0 = height(ca * e, sa * e); let s = side(vy, a); const cx = ca * 5 + seed, cz = sa * 5, n1 = noise3(cx * 1.5, vy * 1.2, cz * 1.5), cle = Math.max(0, 1 - Math.abs(n1 * 2 - 1) * 6), blk = sstep(0.4, 0.6, noise3(cx * 2.2, vy * layers * 0.8, cz * 2.2)) - 0.5, fb = fbm3(cx * 1.6, vy * depth / R * 4, cz * 1.6, 4) - 0.5;
      const rad = e * Math.max(0.02, s * (1 + blk * 0.09 * Math.min(1, v * 8) + fb * 0.22 * Math.min(1, v * 6) - cle * flute + lay(vy) * 0.075 * Math.min(1, v * 10))) * (1 + 0.02 * Math.sin(Math.min(1, v * 14) * Math.PI)); const y = y0 - vy * depth + fb * bh * 0.5 * Math.min(1, v * 5);
      P.push(ca * rad, y, sa * rad); B.push(1 - cle * 0.5, 0.5, clamp(0.85 - vy * 0.85 + fb * 0.2), clamp(tone + fb * 0.6 + (noise3(cx * 0.8, vy * 5, cz * 0.8) - 0.5) * 1.1));
    } T.push(i / cols, j / (top + rows));
  }
  for (let j = 0; j < top + rows; j++) for (let i = 0; i < cols; i++) { const a = j * W + i; I.push(a, a + 1, a + W, a + 1, a + W + 1, a + W); }
  const g = geoOf(P, I, { uv: T, bake: B }), N = g.attributes.normal.array; for (let j = 0; j <= top + rows; j++) { const a = j * W * 3, b = a + cols * 3; for (let k = 0; k < 3; k++) N[a + k] = N[b + k] = (N[a + k] + N[b + k]) / 2; } for (let i = 0; i <= cols; i++) N.set([0, 1, 0], i * 3);
  bakeCurv(g, 1.7, 1); return { geo: g, height, edge };
}
/** 崖台：四壁直落的石台，顶面能站人。r 半径或 [rx,rz]，drop 崖高。返回 { root, geo, height, edge } */
export function cliff({ r = 8, drop = 30, seed = 1, relief = 0.35, cut = 0.3, look = {}, scale, buttress = 9, detail = 1, lift } = {}) {
  const s = slab({ r, depth: drop, relief, seed, cut, lift, cols: Math.round(130 * detail), rows: Math.round(64 * detail), side: (v) => 1 - 0.1 * sstep(0, 0.12, v) + 0.22 * v * v }), R = Array.isArray(r) ? Math.max(...r) : r, q = rng(seed * 5 + 77), L = [s.geo];
  for (let i = 0; i < buttress; i++) { const a = (i + q() * 0.7) / buttress * TAU, h = drop * (0.45 + q() * 0.42), w = R * (0.16 + q() * 0.16), d = s.edge(a) * (0.9 + q() * 0.14); L.push({ geo: column({ H: h, R: w, seed: seed * 3 + i, cols: Math.round(26 * detail), rows: Math.round(34 * detail), top: 0.7, tone: q(), joint: 1 }), m: M4([Math.cos(a) * d, -drop, Math.sin(a) * d]) }); }
  const g = merge(L); bakeAO(g, { res: 46 }); return { root: mesh(g, rockMat({ scale: scale ?? 4 / R, moss: 0.9, ...look })), geo: g, height: s.height, edge: s.edge };
}
/** 悬浮岛：上平下锥，底下垂着参差石钟乳。r 半径，depth 下锥深度，spikes 钟乳数。返回 { root, geo, height, edge } */
export function island({ r = 14, depth = 22, seed = 1, relief = 0.8, cut = 0.35, spikes = 26, look = {}, scale, detail = 1, lift } = {}) {
  const s = slab({ r, depth: depth * 0.62, relief, seed, cut, lift, cols: Math.round(110 * detail), rows: Math.round(50 * detail), side: (v) => 1.02 - 0.06 * sstep(0, 0.08, v) - 0.94 * v ** 1.25 }), R = Array.isArray(r) ? Math.min(...r) : r, q = rng(seed * 5 + 7), L = [s.geo];
  for (let i = 0; i < spikes; i++) { const u = Math.sqrt((i + 0.3) / spikes), a = i * 2.39996 + q(), d = u * R * 0.8, h = depth * lerp(0.62, 0.16, u) * (0.6 + q() * 0.6), w = R * lerp(0.2, 0.09, u) * (0.7 + q() * 0.6), y = -depth * 0.62 * Math.max(0.02, 1 - u) ** 0.8 * 0.85; const g = column({ H: h, R: w, seed: seed * 3 + i, cols: Math.round(18 * detail), rows: Math.round(24 * detail), top: 1.5, taper: 0.3, foot: 0.5, tone: q(), joint: 1, chop: 0.3 }); setBake(g, 2, (x, yy) => clamp(0.55 - yy / h * 0.75)); L.push({ geo: g, m: M4([Math.cos(a) * d, y + h * 0.12, Math.sin(a) * d], [Math.PI, q() * 6, 0]) }); }
  const g = merge(L); bakeAO(g, { res: 46 }); return { root: mesh(g, rockMat({ scale: scale ?? 4 / R, moss: 1, ...look })), geo: g, height: s.height, edge: s.edge };
}
/**
 * 崖壁：一排排石柱挤成的石墙，正面朝 +z，底边在 y=0。w 宽 h 高 d 厚，gap:[x0,x1] 在这段留出缺口（放瀑布/洞口），gapY:[0,y] 缺口只开到 y 高（以上仍有石头，下缘收成垂石），不给则一直开到顶，curve 两端向前弯
 */
export function cliffWall({ w = 40, h = 24, d = 6, seed = 1, rows = 2, gap, gapY = [0, 0], look = {}, scale, curve = 0, detail = 1, jag = 0.35 } = {}) {
  const r = rng(seed * 71 + 5), L = [], R = h * 0.13; for (let q = 0; q < rows; q++) { const n = Math.ceil(w / (R * 1.25)); for (let i = 0; i < n; i++) { const x = lerp(-w / 2, w / 2, (i + 0.5 + (r() - 0.5) * 0.5) / n), z = -q * d * 0.5 + (r() - 0.5) * R * 0.9 + curve * (x / w * 2) ** 2, H = h * (1 - jag * r() * (q ? 0.35 : 1)) * (q ? 1.08 : 0.92); const g = column({ H, R: R * (0.75 + r() * 0.5), seed: seed * 7 + i + q * 100, joint: 0.6 + (r() - 0.5) * 0.4, taper: 0.85, foot: 0.12, top: 0.6, cols: Math.round(30 * detail), rows: Math.round(46 * detail), tone: r(), layers: 10 });
    if (gap && x > gap[0] - R && x < gap[1] + R) { if (gapY[1] <= gapY[0]) continue; const P = g.attributes.position; for (let k = 0; k < P.count; k++) { const y = P.getY(k), edge = gapY[1] + (noise3(P.getX(k), seed, 3) - 0.5) * R; if (y < edge) { const f = clamp((edge - y) / Math.max(edge, 0.01)), w = Math.sqrt(1 - f) * 0.92 + 0.02; P.setXYZ(k, P.getX(k) * w, edge - f * R * 0.55, P.getZ(k) * w); } } g.computeVertexNormals(); L.push({ geo: g, m: M4([x, 0, z]) }); continue; }
    L.push({ geo: g, m: M4([x, 0, z]) }); } }
  const g = merge(L); bakeCurv(g, 1.8, 1); bakeAO(g, { res: 60 }); return { root: mesh(g, rockMat({ scale: scale ?? 14 / h, ...look })), geo: g };
}
/**
 * 洞穴：洞口朝 +z（pool>0 时中央下凹这么深，可在 y=0 放一汪 water 配 c.mirror(0)）（z=0），向 -z 深入 len 米；r 洞半宽，tall 高宽比；地面在 y≈0 可行走。相机放进去朝 +z 看就是“洞内向外”。
 * 返回 { root, height, anchors:{ mouth, deep } }
 */
export function cave({ r = 5, len = 18, tall = 0.95, seed = 1, spikes = 34, pool = 0, look = {}, scale, bend = 0.15, cols = 150, rows = 110, closed = true } = {}) {
  const cen = (v) => Math.sin(v * 2.6) * bend * len * 0.5, P = [], T = [], B = [], I = [], W = cols + 1, q = rng(seed * 11 + 5), H = r * 2 * tall, fl = (x, z) => (fbm3(x * 0.5 + seed, 1, z * 0.5, 4) - 0.5) * 0.5 - pool * (1 - sstep(r * 0.2, r * 0.62, Math.abs(x - cen(clamp(-z / len))) + (noise3(x * 0.4, 7, z * 0.4) - 0.5) * r * 0.5));
  const prof = (v) => (0.72 + 0.4 * Math.sin(Math.min(1, v * 1.5) * Math.PI * 0.55) + 0.16 * (noise3(v * 6, seed, 1) - 0.5) + 0.35 * Math.exp(-v * 22)) * (closed ? 1 - sstep(0.8, 1, v) * 0.97 : 1);
  for (let j = 0; j <= rows; j++) { const v = j / rows, z = -v * len, s = prof(v), cx = cen(v); for (let i = 0; i <= cols; i++) { const a = ((i % cols) / cols) * TAU, ca = Math.cos(a), sa = Math.sin(a), n = noise3(ca * 3 + seed, z * 0.35, sa * 3), blk = sstep(0.42, 0.58, noise3(ca * 4 + 9, z * 0.5, sa * 4)) - 0.5, fb = fbm3(ca * 2.4 + seed, z * 0.3, sa * 2.4, 4) - 0.5, cle = Math.max(0, 1 - Math.abs(noise3(ca * 5, z * 0.22 + seed, sa * 2) * 2 - 1) * 5); const rr = r * s * (1 + fb * 0.42 + blk * 0.1 + cle * 0.1); let x = cx + ca * rr, y = H * 0.42 + sa * rr * tall * 1.05; const f = fl(x, z) * Math.min(1, s * 1.4); let floor = 0; if (y < f + 0.0) { floor = 1; y = lerp(y, f + Math.max(0, Math.abs(x - cx) / (r * s) - 0.7) * r * 0.25, 0.94); } P.push(x, y, z + (sa > 0 ? 1 : 0.3) * fb * 1.5 * Math.exp(-v * 9)); T.push(i / cols, v); B.push(1 - cle * 0.4, 0.5, clamp(0.35 + sa * 0.25 + fb * 0.4 - floor * 0.2), clamp(0.5 + fb)); } }
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = j * W + i; I.push(a, a + 1, a + W, a + 1, a + W + 1, a + W); }
  const g0 = geoOf(P, I, { uv: T, bake: B }), N = g0.attributes.normal.array; for (let j = 0; j <= rows; j++) { const a = j * W * 3, b = a + cols * 3; for (let k = 0; k < 3; k++) N[a + k] = N[b + k] = (N[a + k] + N[b + k]) / 2; }
  const L = [g0]; for (let i = 0; i < spikes; i++) { const v = q() ** 1.2 * 0.8 + 0.015, s = prof(v), z = -v * len, up = q() < 0.72, a = up ? Math.PI * (0.12 + q() * 0.76) : (q() < 0.5 ? 0.02 : Math.PI - 0.02), x = cen(v) + Math.cos(a) * r * s * (up ? 0.95 : 0.85), yy = up ? H * 0.42 + Math.sin(a) * r * s * tall : 0, h = r * (up ? 0.22 + q() ** 2 * 0.75 : 0.15 + q() * 0.3), w = r * (0.05 + q() * 0.07) * (up ? 1 : 1.4); const g = column({ H: h, R: w, seed: seed + i, cols: 14, rows: 20, top: 1.5, taper: 0.28, foot: 0.7, tone: q(), chop: 0.2, layers: 4 }); setBake(g, 2, () => 0.35 + 0.3 * hash(i)); L.push({ geo: g, m: M4([x, yy + (up ? h * 0.12 : -h * 0.08), z], [up ? Math.PI : 0, q() * 6, 0]) }); }
  const g = merge(L); bakeCurv(g, 1.5, 1); bakeAO(g, { res: 50, k: 0.8 }); const root = mesh(g, rockMat({ scale: scale ?? 4.5 / r, pig: 0.6, wet: 0.4, bump: 0.55, gold: 0.2, moss: 0.35, strata: 0.6, side: THREE.DoubleSide, ...look }));
  return { root, geo: g, height: (x, z) => fl(x, z), anchors: { mouth: V(0, H * 0.42, 0), deep: V(cen(0.7), 1.6, -len * 0.7) } };
}
/** 碎石/鹅卵石。points 由 scatter 得到；round 1=鹅卵石 0=棱角碎石；size [小,大] 米 */
export function pebbles({ points, size = [0.05, 0.3], round = 0, seed = 1, look = {}, shapes = 3, cast = true } = {}) {
  const root = new THREE.Group(), m = rockMat({ scale: 1.6, inst: true, gold: 0, pig: 0.45, strata: 0.3, ...look }); for (let s = 0; s < shapes; s++) { const L = points.filter((_, i) => i % shapes === s); if (!L.length) continue; const g = rockGeo({ seed: seed * 7 + s, detail: 4, planes: round ? 3 : 10, flat: round ? 0.62 : 0.75, rough: round ? 0.04 : 0.14, strata: 0 }); root.add(instanced(g, m, placed(L, { scale: size, sink: -0.25, tilt: 0.8, align: 0.6, seed: seed + s }), { cast })); } return { root };
}

/** 在崖台/悬岛的顶面撒点：onTop(岛, { n, inset:.92 离边, avoid, clump… }) → 点；其余参数同 scatter */
export const onTop = (s, { inset = 0.92, ...o } = {}) => { let R = 0; for (let i = 0; i < 24; i++) R = Math.max(R, s.edge(i / 24 * TAU)); return scatter({ height: (x, z) => (Math.hypot(x, z) < s.edge(Math.atan2(z, x)) * inset ? s.height(x, z) : NaN), area: { c: [0, 0], r: R }, ...o }); };
