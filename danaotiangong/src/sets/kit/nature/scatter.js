// 撒点：在高度场或任意网格表面上按高度、坡度、密度撒点，再变成实例矩阵。
import { THREE, V, clamp, lerp, rng, noise3, instanced } from './core.js';

/**
 * 在高度场上撒点。height(x,z)→y；area: [x0,z0,x1,z1] 或 { c:[x,z], r, r0 }；slope: [最小,最大] 坡度（0 平 1 直立）；y: [低,高]；
 * minDist 最小间距；avoid: [[x,z,r],…] 留空（角色站位、机位）；dens(x,z)→0..1；clump 0..1 成丛程度，clumpSize 丛的尺度（米）
 * → [{ p, n, k }]，k 为 0..1 随机数
 */
export function scatter({ height, area, n = 100, seed = 1, slope = [0, 1], y = [-1e9, 1e9], minDist = 0, avoid = [], dens, clump = 0, clumpSize = 8, tries = 12 } = {}) {
  const r = rng(seed * 977 + 5), out = [], cell = minDist || 1, grid = new Map(), circ = !Array.isArray(area), e = 0.15;
  for (let q = 0; q < n * tries && out.length < n; q++) {
    let x, z; if (circ) { const a = r() * Math.PI * 2, r0 = area.r0 || 0, d = Math.sqrt(lerp(r0 * r0, area.r * area.r, r())); x = area.c[0] + Math.cos(a) * d; z = area.c[1] + Math.sin(a) * d; } else { x = lerp(area[0], area[2], r()); z = lerp(area[1], area[3], r()); }
    if (dens && r() > dens(x, z)) continue; if (clump && noise3(x / clumpSize + seed, 3.3, z / clumpSize) < clump * 0.55 + r() * 0.15) continue;
    if (avoid.some((a) => (x - a[0]) ** 2 + (z - a[1]) ** 2 < a[2] * a[2])) continue;
    const h = height(x, z); if (!(h >= y[0] && h <= y[1])) continue;
    const nn = V(height(x - e, z) - height(x + e, z), 2 * e, height(x, z - e) - height(x, z + e)).normalize(), s = 1 - nn.y; if (s < slope[0] || s > slope[1]) continue;
    if (minDist) { const i = Math.floor(x / cell), k = Math.floor(z / cell); let bad = false; for (let a = -1; a <= 1 && !bad; a++) for (let b = -1; b <= 1 && !bad; b++) for (const p of grid.get((i + a) * 73856 + k + b) || []) if ((p.x - x) ** 2 + (p.z - z) ** 2 < minDist * minDist) { bad = true; break; } if (bad) continue; const id = i * 73856 + k; if (!grid.has(id)) grid.set(id, []); grid.get(id).push({ x, z }); }
    out.push({ p: V(x, h, z), n: nn, k: r() });
  }
  return out;
}
/** 在网格表面按面积撒点。up: 法线 y 的范围；y 高度范围（几何局部）；m: 可选矩阵，把结果变换到别的坐标系 */
export function scatterOn(geo, n, { seed = 1, up = [0.5, 1], y = [-1e9, 1e9], ao = 0, m, dens } = {}) {
  const r = rng(seed * 331 + 7), P = geo.attributes.position.array, N = geo.attributes.normal.array, K = geo.attributes.bake?.array, I = geo.index.array, C = [], T = []; let sum = 0;
  for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, ny = (N[a + 1] + N[b + 1] + N[c + 1]) / 3, cy = (P[a + 1] + P[b + 1] + P[c + 1]) / 3; if (ny < up[0] || ny > up[1] || cy < y[0] || cy > y[1]) continue; if (ao && K && K[(a / 3) * 4] < ao) continue; const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2]; sum += Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx); C.push(sum); T.push(i); }
  const out = []; if (!C.length) return out; const nm = m && new THREE.Matrix3().getNormalMatrix(m);
  for (let q = 0; q < n; q++) {
    const s = r() * sum; let lo = 0, hi = C.length - 1; while (lo < hi) { const k = (lo + hi) >> 1; C[k] < s ? (lo = k + 1) : (hi = k); } const i = T[lo]; let u = r(), v = r(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const w = 1 - u - v, a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3;
    const p = V(P[a] * w + P[b] * u + P[c] * v, P[a + 1] * w + P[b + 1] * u + P[c + 1] * v, P[a + 2] * w + P[b + 2] * u + P[c + 2] * v), nn = V(N[a] * w + N[b] * u + N[c] * v, N[a + 1] * w + N[b + 1] * u + N[c + 1] * v, N[a + 2] * w + N[b + 2] * u + N[c + 2] * v).normalize();
    if (dens && r() > dens(p, nn)) continue; if (m) { p.applyMatrix4(m); nn.applyMatrix3(nm).normalize(); } out.push({ p, n: nn, k: r() });
  }
  return out;
}
/** 撒点 → 实例矩阵。scale [小,大]，align 0 直立..1 贴法线，sink 埋入深度（乘以缩放），tilt 随机歪斜（弧度），yaw 固定朝向或省略=随机 */
export function placed(points, { scale = [0.8, 1.2], align = 0, sink = 0, tilt = 0, yaw, seed = 3, sy = 1 } = {}) {
  const r = rng(seed * 71 + 3), Y = V(0, 1, 0), q = new THREE.Quaternion(), q2 = new THREE.Quaternion();
  return points.map((o) => { const s = lerp(scale[0], scale[1], o.k ** 1.5), up = Y.clone().lerp(o.n, align).add(V((r() - 0.5) * tilt, 0, (r() - 0.5) * tilt)).normalize(); q.setFromUnitVectors(Y, up); q2.setFromAxisAngle(Y, yaw ?? r() * 6.283); return new THREE.Matrix4().compose(o.p.clone().addScaledVector(up, -sink * s), q.clone().multiply(q2), V(s, s * (typeof sy === 'number' ? sy : lerp(sy[0], sy[1], r())), s)); });
}
/** 一步到位：撒点并返回 InstancedMesh */
export const strew = (geo, material, points, o = {}) => instanced(geo, material, placed(points, o), { ids: points.map((p) => p.k), ...o });
