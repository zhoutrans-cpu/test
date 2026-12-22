// 离线布料：把一张或几张带褶的布“真的”铺在身体、座椅、台阶上，得到雕不出来的自然垂褶。
// 只在雕刻时用（Node），结果作为普通网格写进 .bin；同一次模拟可以在不同时刻取样，拓扑相同，浏览器端可在它们之间过渡。
// 位置动力学，小步长单次迭代；碰撞体是解析形体（胶囊、圆角盒）；布与布之间用空间散列互相推开。
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);

/** 圆角盒推出：返回距离，外法线写进 o */
const boxD = (B, x, y, z, o) => { const r = B[6], ax = Math.abs(x - B[0]) - B[3], ay = Math.abs(y - B[1]) - B[4], az = Math.abs(z - B[2]) - B[5], sx = x < B[0] ? -1 : 1, sy = y < B[1] ? -1 : 1, sz = z < B[2] ? -1 : 1, mx = ax > 0 ? ax : 0, my = ay > 0 ? ay : 0, mz = az > 0 ? az : 0, l = Math.sqrt(mx * mx + my * my + mz * mz); if (l > 1e-9) { o[0] = (mx / l) * sx; o[1] = (my / l) * sy; o[2] = (mz / l) * sz; return l - r; } o[0] = o[1] = o[2] = 0; if (ay >= ax && ay >= az) { o[1] = sy; return ay - r; } if (ax > az) { o[0] = sx; return ax - r; } o[2] = sz; return az - r; };
export const box = (lo, hi, r = 0.02) => [...lo.map((v, i) => (v + hi[i]) / 2), ...lo.map((v, i) => (hi[i] - v) / 2 - r), r];

/**
 * sheets: [{ nu, nv, closed, at:(u,v)→起始点, rest:(i,j)→{ du, dv } 这一格的横向与纵向裁片长度（米）, pin:(i,j,t)→[x,y,z]|null 牵住的点 , bend }]
 * caps(t)→[[ax,ay,az,bx,by,bz,ra,rb]…] 会动的身体胶囊；boxes: [box(…)] 不动的座椅台阶；floor 地面高度；captures: 时刻表（秒）；onStep(t) 每个子步前调用（更新姿势）
 * 返回 { frames: [Float32Array…], sheets: [{ base, nu, nv, closed }] }
 */
export function drape({ sheets, caps, boxes = [], floor = -1e9, captures, onStep, dt = 1 / 500, thick = 0.011, gravity = 9.8, damp = 1.6, mu = 0.5, self = true, sep = 0.02, log }) {
  let n = 0; const S = sheets.map((s) => { const o = { ...s, base: n }; n += s.nu * s.nv; return o; });
  const x = new Float64Array(n * 3), v = new Float64Array(n * 3), xp = new Float64Array(n * 3), pinned = new Uint8Array(n), C = [], T = new Uint8Array(n), row = new Int32Array(n), col = new Int32Array(n);
  S.forEach((s, si) => {
    const id = (i, j) => s.base + j * s.nu + (s.closed ? (i + s.nu) % s.nu : i), add = (a, b, l, k) => C.push([a, b, l, k]), im = s.closed ? s.nu : s.nu - 1;
    for (let j = 0; j < s.nv; j++) for (let i = 0; i < s.nu; i++) { const k = id(i, j); T[k] = si; row[k] = j; col[k] = i; const p = s.at(s.closed ? i / s.nu : i / (s.nu - 1), j / (s.nv - 1)); x[k * 3] = p[0]; x[k * 3 + 1] = p[1]; x[k * 3 + 2] = p[2]; }
    for (let j = 0; j < s.nv; j++) for (let i = 0; i < s.nu; i++) {
      const r = s.rest(i, j), r1 = s.rest(i, Math.min(s.nv - 1, j + 1)); const b = s.bend ?? 0.05;
      if (j < s.nv - 1) add(id(i, j), id(i, j + 1), r.dv, 1); if (i < im) add(id(i, j), id(i + 1, j), r.du, 1);
      if (i < im && j < s.nv - 1) { const d = Math.hypot((r.du + r1.du) / 2, r.dv); add(id(i, j), id(i + 1, j + 1), d, 0.22); add(id(i + 1, j), id(i, j + 1), d, 0.22); }
      if (j < s.nv - 2) add(id(i, j), id(i, j + 2), r.dv * 2, b); if (i < im - (s.closed ? 0 : 1)) add(id(i, j), id(i + 2, j), r.du * 2, b);
    }
  });
  const m = C.length, ca = new Int32Array(m), cb = new Int32Array(m), cl = new Float64Array(m), ck = new Float64Array(m); C.forEach((c, i) => { ca[i] = c[0] * 3; cb[i] = c[1] * 3; cl[i] = c[2]; ck[i] = c[3]; });
  const frames = [], end = captures[captures.length - 1], N = Math.ceil(end / dt), o = [0, 0, 0], cell = sep, M = new Map(); let ci = 0;
  for (let st = 0; st <= N; st++) {
    const t = st * dt; onStep?.(t); xp.set(x); const kd = Math.exp(-damp * dt);
    pinned.fill(0); for (const s of S) for (let j = 0; j < s.nv; j++) { if (s.pinRows !== undefined && j > s.pinRows && !s.pinAll) break; for (let i = 0; i < s.nu; i++) { const p = s.pin(i, j, t); if (p) { const k = s.base + j * s.nu + i; pinned[k] = 1; x[k * 3] = p[0]; x[k * 3 + 1] = p[1]; x[k * 3 + 2] = p[2]; } } }
    for (let k = 0; k < n; k++) if (!pinned[k]) { const j = k * 3; v[j] *= kd; v[j + 1] = v[j + 1] * kd - gravity * dt; v[j + 2] *= kd; x[j] += v[j] * dt; x[j + 1] += v[j + 1] * dt; x[j + 2] += v[j + 2] * dt; }
    for (let c = 0; c < m; c++) { const a = ca[c], b = cb[c], wa = pinned[a / 3] ? 0 : 1, wb = pinned[b / 3] ? 0 : 1, w = wa + wb; if (!w) continue; const dx = x[b] - x[a], dy = x[b + 1] - x[a + 1], dz = x[b + 2] - x[a + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-9, e = ((l - cl[c]) / l) * ck[c] / w; x[a] += dx * e * wa; x[a + 1] += dy * e * wa; x[a + 2] += dz * e * wa; x[b] -= dx * e * wb; x[b + 1] -= dy * e * wb; x[b + 2] -= dz * e * wb; }
    if (self && st % 4 === 0) { // 布与布
      M.clear(); const key = (a, b, c) => (a + 512) + 1024 * ((b + 512) + 1024 * (c + 512)); for (let k = 0; k < n; k++) { const h = key(Math.floor(x[k * 3] / cell), Math.floor(x[k * 3 + 1] / cell), Math.floor(x[k * 3 + 2] / cell)); const a = M.get(h); a ? a.push(k) : M.set(h, [k]); }
      for (let k = 0; k < n; k++) { const j = k * 3, cx = Math.floor(x[j] / cell), cy = Math.floor(x[j + 1] / cell), cz = Math.floor(x[j + 2] / cell); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) { const L = M.get(key(cx + a, cy + b, cz + c)); if (!L) continue; for (const z of L) { if (z <= k) continue; const s = S[T[k]]; if (T[z] === T[k] && Math.abs(row[z] - row[k]) < 3) { let d = Math.abs(col[z] - col[k]); if (s.closed) d = Math.min(d, s.nu - d); if (d < 3) continue; } const i = z * 3, dx = x[i] - x[j], dy = x[i + 1] - x[j + 1], dz = x[i + 2] - x[j + 2], d2 = dx * dx + dy * dy + dz * dz; if (d2 >= sep * sep || d2 < 1e-14) continue; const d = Math.sqrt(d2), e = ((sep - d) / d) * 0.4; if (!pinned[k]) { x[j] -= dx * e; x[j + 1] -= dy * e; x[j + 2] -= dz * e; } if (!pinned[z]) { x[i] += dx * e; x[i + 1] += dy * e; x[i + 2] += dz * e; } } } }
    }
    const B = caps(t); for (const c of B) { const r = Math.max(c[6], c[7]) + thick; for (let i = 0; i < 3; i++) { c[8 + i] = Math.min(c[i], c[3 + i]) - r; c[11 + i] = Math.max(c[i], c[3 + i]) + r; } }
    const fix = (j, d) => { x[j] -= o[0] * d; x[j + 1] -= o[1] * d; x[j + 2] -= o[2] * d; const ux = x[j] - xp[j], uy = x[j + 1] - xp[j + 1], uz = x[j + 2] - xp[j + 2], un = ux * o[0] + uy * o[1] + uz * o[2], tx = ux - o[0] * un, ty = uy - o[1] * un, tz = uz - o[2] * un, tl = Math.sqrt(tx * tx + ty * ty + tz * tz), fr = Math.min(1, (mu * -d + 2e-6) / (tl + 1e-12)); x[j] -= tx * fr; x[j + 1] -= ty * fr; x[j + 2] -= tz * fr; };
    for (let k = 0; k < n; k++) { if (pinned[k]) continue; const j = k * 3; let X = x[j], Y = x[j + 1], Z = x[j + 2];
      for (const c of B) { if (X < c[8] || Y < c[9] || Z < c[10] || X > c[11] || Y > c[12] || Z > c[13]) continue; const dx = c[3] - c[0], dy = c[4] - c[1], dz = c[5] - c[2]; let tt = ((X - c[0]) * dx + (Y - c[1]) * dy + (Z - c[2]) * dz) / (dx * dx + dy * dy + dz * dz + 1e-12); tt = tt < 0 ? 0 : tt > 1 ? 1 : tt; o[0] = X - c[0] - dx * tt; o[1] = Y - c[1] - dy * tt; o[2] = Z - c[2] - dz * tt; const l = Math.sqrt(o[0] * o[0] + o[1] * o[1] + o[2] * o[2]) || 1e-9, e = l - c[6] - (c[7] - c[6]) * tt - thick; if (e < 0) { o[0] /= l; o[1] /= l; o[2] /= l; fix(j, e); X = x[j]; Y = x[j + 1]; Z = x[j + 2]; } }
      for (const b of boxes) { if (Y > b[1] + b[4] + b[6] + thick || Math.abs(X - b[0]) > b[3] + b[6] + thick || Math.abs(Z - b[2]) > b[5] + b[6] + thick) continue; const e = boxD(b, X, Y, Z, o) - thick; if (e < 0) { fix(j, e); X = x[j]; Y = x[j + 1]; Z = x[j + 2]; } }
      if (Y < floor + thick) { o[0] = o[2] = 0; o[1] = 1; fix(j, Y - floor - thick); } }
    for (let k = 0; k < n * 3; k++) { const u = (x[k] - xp[k]) / dt; v[k] = u > 6 ? 6 : u < -6 ? -6 : u; }
    while (ci < captures.length && t >= captures[ci] - dt * 0.5) { frames.push(Float32Array.from(x)); ci++; log?.(`   布料 ${t.toFixed(2)}s`); }
  }
  return { frames, sheets: S };
}
/** 某一时刻的一张布 → 网格；nrm 平滑一遍；bake 用折的深浅。up:每格细分（1 不细分） */
export function sheetMesh(P, s, { flip = false, sub = 1, uv } = {}) {
  const { nu, nv, closed, base } = s, W = (closed ? nu : nu - 1) * sub + 1, Hh = (nv - 1) * sub + 1, pos = new Float32Array(W * Hh * 3), UV = new Float32Array(W * Hh * 2), idx = [];
  const g = (i, j, c) => { i = closed ? ((i % nu) + nu) % nu : clamp(i, 0, nu - 1); j = clamp(j, 0, nv - 1); return P[(base + j * nu + i) * 3 + c]; }, cr = (t) => { const t2 = t * t, t3 = t2 * t; return [-0.5 * t3 + t2 - 0.5 * t, 1.5 * t3 - 2.5 * t2 + 1, -1.5 * t3 + 2 * t2 + 0.5 * t, 0.5 * t3 - 0.5 * t2]; };
  for (let b = 0; b < Hh; b++) for (let a = 0; a < W; a++) { const fi = a / sub, fj = b / sub, i = Math.floor(fi), j = Math.floor(fj), wi = cr(fi - i), wj = cr(fj - j), k = b * W + a; for (let c = 0; c < 3; c++) { let r = 0; for (let y = 0; y < 4; y++) for (let z = 0; z < 4; z++) r += g(i - 1 + z, j - 1 + y, c) * wi[z] * wj[y]; pos[k * 3 + c] = r; } const u = a / (W - 1), v = b / (Hh - 1), w = uv ? uv(u, v) : [u, v]; UV[k * 2] = w[0]; UV[k * 2 + 1] = w[1]; }
  for (let b = 0; b < Hh - 1; b++) for (let a = 0; a < W - 1; a++) { const p = b * W + a, q = p + 1, r = p + W, t = r + 1; if (flip) idx.push(p, q, r, q, t, r); else idx.push(p, r, q, q, r, t); }
  const nrm = new Float32Array(W * Hh * 3), D = (a, b, c) => pos[(clamp(b, 0, Hh - 1) * W + (closed ? ((a % (W - 1)) + W - 1) % (W - 1) : clamp(a, 0, W - 1))) * 3 + c], m1 = new Float32Array(W * Hh);
  for (let b = 0; b < Hh; b++) for (let a = 0; a < W; a++) { const ux = D(a + 1, b, 0) - D(a - 1, b, 0), uy = D(a + 1, b, 1) - D(a - 1, b, 1), uz = D(a + 1, b, 2) - D(a - 1, b, 2), vx = D(a, b + 1, 0) - D(a, b - 1, 0), vy = D(a, b + 1, 1) - D(a, b - 1, 1), vz = D(a, b + 1, 2) - D(a, b - 1, 2); let nx = vy * uz - vz * uy, ny = vz * ux - vx * uz, nz = vx * uy - vy * ux; const l = (Math.hypot(nx, ny, nz) || 1) * (flip ? -1 : 1), k = (b * W + a) * 3; nx /= l; ny /= l; nz /= l; nrm[k] = nx; nrm[k + 1] = ny; nrm[k + 2] = nz; }
  // 折的深浅：与 2 格外的邻点均值比较，凹为 0 凸为 1（写进 curv）
  const curv = new Float32Array(W * Hh), R = 2 * sub; for (let b = 0; b < Hh; b++) for (let a = 0; a < W; a++) { let s0 = 0; const k = (b * W + a) * 3; for (const [e, f] of [[R, 0], [-R, 0], [0, R], [0, -R]]) for (let c = 0; c < 3; c++) s0 += (D(a + e, b + f, c) - pos[k + c]) * nrm[k + c]; curv[b * W + a] = clamp(0.5 - 0.5 * Math.tanh((s0 / 4) * 60)); }
  return { pos, nrm, idx: Uint32Array.from(idx), uv: UV, foldK: curv, W, Hh };
}

/** 布自己给自己的遮蔽：把所有点撒进体素，每个顶点向外半球步进。list: [{pos,nrm}] 一起算，结果写进各自的 aoK */
export function clothAO(list, { cell = 0.03, dist = 0.36, rays = 28, solid } = {}) {
  const V = new Set(), key = (a, b, c) => (a + 512) + 1024 * ((b + 512) + 1024 * (c + 512)); for (const m of list) for (let i = 0; i < m.pos.length; i += 3) V.add(key(Math.floor(m.pos[i] / cell), Math.floor(m.pos[i + 1] / cell), Math.floor(m.pos[i + 2] / cell)));
  const D = Array.from({ length: rays }, (_, i) => { const u = (i + 0.5) / rays, a = i * 2.399963, r = Math.sqrt(u); return [r * Math.cos(a), Math.sqrt(1 - u), r * Math.sin(a)]; }), st = Math.floor(dist / (cell * 0.8));
  for (const m of list) { const n = m.pos.length / 3, A = (m.aoK = new Float32Array(n)); for (let i = 0; i < n; i++) { const N = [m.nrm[i * 3], m.nrm[i * 3 + 1], m.nrm[i * 3 + 2]], t = Math.abs(N[1]) < 0.9 ? [-N[2], 0, N[0]] : [0, N[2], -N[1]], l = Math.hypot(...t) || 1; t.forEach((v, c) => (t[c] = v / l)); const b = [N[1] * t[2] - N[2] * t[1], N[2] * t[0] - N[0] * t[2], N[0] * t[1] - N[1] * t[0]]; let vis = 0; for (const d of D) { const w = [0, 1, 2].map((c) => t[c] * d[0] + N[c] * d[1] + b[c] * d[2]); let ok = 1; for (let s = 2.2; s < st; s++) { const p = [0, 1, 2].map((c) => m.pos[i * 3 + c] + N[c] * cell * 0.7 + w[c] * s * cell * 0.8); if (V.has(key(Math.floor(p[0] / cell), Math.floor(p[1] / cell), Math.floor(p[2] / cell))) || solid?.(p)) { ok = (s / st) * 0.8; break; } } vis += ok; } A[i] = vis / rays; } }
}
