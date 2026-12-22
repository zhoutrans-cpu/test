// 沙盘小世界的底子：拼几何的小工具（Mini）、颜色、部位号。远处的几百个小世界直接用这一份粗模；近看的精模在 minijing.js 里接着往上盖。
// 顶点带 aC 颜色、bake(遮蔽, 部位, 随机, 备用)、uv。部位号见 PART；着色在 lamp.js 的 worlds 里统一做，所以这里不碰材质。
import * as THREE from 'three';
import { V, TAU, clamp, lerp, smooth, rng, noise3, fbm3 } from '../../lib/util.js';

export const PART = { ground: 0, roof: 1, wall: 2, win: 3, water: 4, leaf: 5, stone: 6, bird: 7, sprout: 8, wood: 9, cloth: 10, drop: 11, thatch: 12, folk: 13, jar: 14, path: 15 };
export const hex = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
export const mixc = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
export const C = Object.fromEntries(Object.entries({ grass: 0x5d7f56, grass2: 0x86955c, field: 0xb8ab70, field2: 0x6d9068, path: 0xd2c6a6, soil: 0x564a3e, rock: 0x6b6a72, rock2: 0x3b3a46, tile: 0x4c5a68, tile2: 0x5d5f68, thatch: 0xa89c70, wall: 0xe9e0cc, wood: 0x5a4432, tree: 0x3a6350, tree2: 0x64825a, blossom: 0xe6b9bf, sand: 0xd9cba0, sea: 0x3f8790, deep: 0x143f58, foam: 0xf0f6f2, moss: 0x5c7a48 }).map(([k, v]) => [k, hex(v)]));

export class Mini {
  constructor() { this.p = []; this.n = []; this.c = []; this.b = []; this.t = []; this.i = []; this.smoke = []; this.m = null; }
  v(p, n, c, ao = 1, part = 0, r = 0, u = 0, w = 0, wet = 0) { this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); this.c.push(c[0], c[1], c[2]); this.b.push(ao, part, r, wet); this.t.push(u, w); return this.p.length / 3 - 1; }
  /** 平面四边形（逆时针），法线自算 */
  quad(a, b, c, d, col, part, r = 0, ao = [1, 1, 1, 1], uv = [[0, 0], [1, 0], [1, 1], [0, 1]]) {
    const x = V(...b).sub(V(...a)), y = V(...d).sub(V(...a)), n = x.cross(y).normalize().toArray();
    const k = [a, b, c, d].map((q, j) => this.v(q, n, col, ao[j], part, r, uv[j][0], uv[j][1])); this.i.push(k[0], k[1], k[2], k[0], k[2], k[3]);
  }
  tri(a, b, c, col, part, r = 0) { const n = V(...b).sub(V(...a)).cross(V(...c).sub(V(...a))).normalize().toArray(); const k = [a, b, c].map((q) => this.v(q, n, col, 1, part, r)); this.i.push(...k); }
  /** 网格片：f(u,v)->[x,y,z]，平滑法线 */
  grid(nu, nv, f, col, part, { ao = () => 1, r = 0, uv = (u, v) => [u, v], flip = false, w = null } = {}) {
    // 一座近看的村子要走这里上千次：不新建临时向量，直接算
    const s = this.p.length / 3, W = nu + 1, X = [], a = V(), fn = typeof col === 'function'; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) X.push(f(i / nu, j / nv));
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const r1 = X[j * W + (i < nu ? i + 1 : nu)], r0 = X[j * W + (i ? i - 1 : 0)], u1 = X[(j < nv ? j + 1 : nv) * W + i], u0 = X[(j ? j - 1 : 0) * W + i], ax = r1[0] - r0[0], ay = r1[1] - r0[1], az = r1[2] - r0[2], bx = u1[0] - u0[0], by = u1[1] - u0[1], bz = u1[2] - u0[2];
      let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, l = x * x + y * y + z * z; if (l < 1e-18) { x = 0; y = 1; z = 0; } else { l = (flip ? -1 : 1) / Math.sqrt(l); x *= l; y *= l; z *= l; }
      const u = i / nu, v = j / nv, p = X[j * W + i], q = uv(u, v), c = fn ? col(u, v, p, a.set(x, y, z)) : col; this.p.push(p[0], p[1], p[2]); this.n.push(x, y, z); this.c.push(c[0], c[1], c[2]); this.b.push(ao(u, v, p), part, r, w ? w(u, v) : 0); this.t.push(q[0], q[1]);
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = s + j * W + i; flip ? this.i.push(k, k + W, k + 1, k + 1, k + W, k + W + 1) : this.i.push(k, k + 1, k + W, k + 1, k + W + 1, k + W); }
  }
  /** 圆盘地形 h(x,z)，外沿半径 edge(a)，下面接一截倒锥岩根 */
  terrain(h, col, { rings = 10, segs = 24, edge = () => 1, root = rings < 7 ? 0.24 : 0.5, ao = () => 1, part = () => 0, seed = 1, rootCol = C.rock2, rootTop = C.soil } = {}) {
    const s = this.p.length / 3, W = segs + 1, H = (x, z) => h(x, z), e = 0.012;
    for (let j = 0; j <= rings; j++) for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * TAU, r = edge(a) * Math.pow(j / rings, 0.85), x = Math.sin(a) * r, z = Math.cos(a) * r, y = H(x, z);
      const n = V(H(x - e, z) - H(x + e, z), 2 * e, H(x, z - e) - H(x, z + e)).normalize(); this.v([x, y, z], n.toArray(), col(x, z, y, n), ao(x, z), 0, noise3(x * 9, z * 9, seed), x, z, part(x, z, y) ? 1 : 0);
    }
    for (let j = 0; j < rings; j++) for (let i = 0; i < segs; i++) { const k = s + j * W + i; if (j) this.i.push(k, k + W, k + 1); this.i.push(k + 1, k + W, k + W + 1); }
    if (root > 0) this.grid(segs, Math.max(2, rings >> 1), (u, v) => { const a = u * TAU, sx = Math.sin(a), sz = Math.cos(a), k = Math.pow(1 - v, 1.25) * (0.80 + 0.5 * fbm3(sx * 2.2 + seed, v * 3.2, sz * 2.2, 3)), r = edge(a) * (v === 0 ? 1 : k * (1 - 0.1 * v)), y0 = H(sx * edge(a), sz * edge(a)); return [sx * r, y0 - root * 1.5 * Math.pow(v, 0.8) * (0.7 + 0.6 * fbm3(sx * 1.7 + 9, seed, sz * 1.7, 2)), sz * r]; }, (u, v) => mixc(rootTop, rootCol, smooth(v * 3)), PART.stone, { flip: true, ao: (u, v) => 0.75 - 0.5 * v });
  }
  /** 带弧檐的小房子。w 面宽 d 进深 h 墙高；q 精细度 0..2 */
  house(x, y, z, ry, w, d, h, { q = 1, tile = C.tile, wall = C.wall, r = 0, chimney = false } = {}) {
    const cs = Math.cos(ry), sn = Math.sin(ry), T = (a, b, c) => [x + a * cs + c * sn, y + b, z - a * sn + c * cs], W = w / 2, D = d / 2, ov = d * 0.24, rise = d * 0.52, sg = [1, 3, 6][q];
    for (const [ax, az, bx, bz, L] of [[-W, D, W, D, w], [W, D, W, -D, d], [W, -D, -W, -D, w], [-W, -D, -W, D, d]]) this.quad(T(ax, -0.03, az), T(bx, -0.03, bz), T(bx, h, bz), T(ax, h, az), wall, PART.wall, r, [0.5, 0.5, 0.72, 0.72], [[0, 0], [L / d, 0], [L / d, 1], [0, 1]]);
    for (const s of [1, -1]) { const a = T(s * W, h, D), b = T(s * W, h, -D), t = T(s * W, h + rise * 0.96, 0); s > 0 ? this.tri(a, b, t, wall, PART.wall, r) : this.tri(b, a, t, wall, PART.wall, r); }
    // 屋面：由脊向檐下凹，檐口微翘
    const prof = (v) => { const k = Math.abs(v); return [Math.sign(v) * (D + ov) * k, h + rise * Math.pow(1 - k, 1.35) - ov * 0.35 * k + 0.1 * d * k ** 6]; };
    for (const s of [1, -1]) this.grid(q > 1 ? 6 : q ? 3 : 1, sg, (u, v) => { const [pz, py] = prof(s * v), e = Math.abs(u * 2 - 1); return T((u - 0.5) * (w + ov * 1.3) * s, py + 0.05 * d * e ** 4, pz); }, tile, PART.roof, { r, flip: true, uv: (u, v) => [u * w / d * 9, v * 5], ao: (u, v) => 0.86 + 0.14 * v });
    if (q) { const rd = d * 0.055, L = W + ov * 0.65; for (const s of [1, -1]) this.quad(T(-L * s, h + rise * 1.0, rd * s), T(L * s, h + rise * 1.0, rd * s), T(L * s * 1.03, h + rise * 1.0 + rd * 1.6, 0), T(-L * s * 1.03, h + rise * 1.0 + rd * 1.6, 0), mixc(tile, C.foam, 0.25), PART.roof, r); }
    // 门窗：细分的亮格
    const nw = q ? Math.max(1, Math.round(w / d * 1.6)) : 1, wh = h * (q ? 0.42 : 0.6), ww = (w / nw) * (q ? 0.46 : 0.66), wy = h * 0.32;
    for (const s of [1, -1]) for (let i = 0; i < nw; i++) { const cx = ((i + 0.5) / nw - 0.5) * w * 0.92, door = q && s > 0 && i === nw >> 1, y0 = door ? 0.005 : wy, y1 = door ? h * 0.76 : wy + wh, e = D + d * 0.012; this.quad(T((cx - ww / 2) * s, y0, e * s), T((cx + ww / 2) * s, y0, e * s), T((cx + ww / 2) * s, y1, e * s), T((cx - ww / 2) * s, y1, e * s), C.wall, PART.win, (r * 7.3 + i * 0.37 + (s > 0 ? 0 : 0.5)) % 1); }
    if (chimney) { const cx = W * 0.55, cz = -D * 0.35, a = d * 0.09, y0 = h + rise * 0.4, y1 = h + rise * 1.28; for (const [u0, v0, u1, v1] of [[-a, a, a, a], [a, a, a, -a], [a, -a, -a, -a], [-a, -a, -a, a]]) this.quad(T(cx + u0, y0, cz + v0), T(cx + u1, y0, cz + v1), T(cx + u1, y1, cz + v1), T(cx + u0, y1, cz + v0), C.rock, PART.stone, r); this.smoke.push(T(cx, y1, cz)); }
  }
  blob(c, r, col, part, { q = 1, seed = 1, rough = 0.35, sy = 1, rnd = 0 } = {}) {
    const nu = [4, 9, 18][q], nv = [2, 6, 12][q]; this.grid(nu, nv, (u, v) => { const a = u * TAU, b = v * Math.PI, d = [Math.sin(a) * Math.sin(b), Math.cos(b), Math.cos(a) * Math.sin(b)], k = r * (1 + rough * (fbm3(d[0] * 2.1 + seed, d[1] * 2.1, d[2] * 2.1, 2) * 2 - 1)); return [c[0] + d[0] * k, c[1] + d[1] * k * sy, c[2] + d[2] * k]; }, col, part, { flip: true, r: rnd, ao: (u, v) => 1 - 0.65 * v });
  }
  tree(x, y, z, s, { q = 1, col = C.tree, seed = 1, kind = 0 } = {}) {
    const r = rng(seed * 31 + 7), tr = s * 0.045;
    if (q) this.grid(4, 1, (u, v) => { const a = u * TAU; return [x + Math.sin(a) * tr * (1.5 - v), y - 0.02 + v * s * 0.5, z + Math.cos(a) * tr * (1.5 - v)]; }, C.wood, PART.wood, { ao: () => 0.6 });
    if (kind === 1) { const L = q + 2; for (let i = 0; i < L; i++) { const k = i / L, rr = s * 0.3 * (1 - k * 0.72), y0 = y + s * (0.22 + k * 0.62); this.grid(q ? 7 : 4, 1, (u, v) => { const a = u * TAU + i, w = rr * v * (1 + 0.18 * Math.sin(a * 3 + seed)); return [x + Math.sin(a) * w, y0 + s * 0.3 * (1 - v), z + Math.cos(a) * w]; }, col, PART.leaf, { r: r(), flip: true, ao: (u, v) => 0.55 + 0.45 * v }); } return; }
    const n = q ? 3 + q : 1; for (let i = 0; i < n; i++) { const a = r() * TAU, k = i ? s * 0.2 : 0; this.blob([x + Math.sin(a) * k, y + s * (0.62 + (i ? (r() - 0.35) * 0.34 : 0)), z + Math.cos(a) * k], s * (i ? 0.2 + r() * 0.08 : 0.28), mixc(col, C.grass2, r() * 0.35), PART.leaf, { q: Math.min(q, 1), seed: seed + i, sy: 0.82, rnd: r() }); }
  }
  boat(x, y, z, ry, s) { const cs = Math.cos(ry), sn = Math.sin(ry); this.grid(8, 4, (u, v) => { const a = (u - 0.5) * 2, w = (1 - a * a * 0.92) * 0.24, b = (v - 0.5) * 2, px = b * w * s, py = (Math.abs(b) ** 2.2 * 0.2 + a * a * 0.16 - 0.02) * s; return [x + a * s * cs + px * sn, y + py, z - a * s * sn + px * cs]; }, C.wood, PART.wood, { flip: true }); this.grid(3, 4, (u, v) => { const b = (v - 0.5) * Math.PI, a = (u - 0.5) * 0.7; return [x + a * s * cs + Math.sin(b) * 0.2 * s * sn, y + (0.12 + Math.cos(b) * 0.24) * s, z - a * s * sn + Math.sin(b) * 0.2 * s * cs]; }, C.thatch, PART.roof, { flip: true }); }
  /** 一个小人：袍子、头、斗笠 */
  man(x, y, z, s, seed = 0, hat = true) { const col = [hex(0x4f7a86), hex(0x8a8f6a), hex(0xb9a98c)][seed % 3]; this.grid(8, 5, (u, v) => { const a = u * TAU, w = s * lerp(0.17, 0.07, v ** 0.8) * (v === 1 ? 0.6 : 1); return [x + Math.sin(a) * w, y + v * s * 0.76, z + Math.cos(a) * w * 0.85]; }, col, PART.wood, { flip: false }); this.blob([x, y + s * 0.86, z], s * 0.095, hex(0xd8b08c), PART.wood, { q: 1, rough: 0 }); if (hat) this.grid(8, 1, (u, v) => { const a = u * TAU, w = s * 0.2 * v; return [x + Math.sin(a) * w, y + s * (1.04 - 0.13 * v), z + Math.cos(a) * w]; }, C.thatch, PART.roof, { flip: true }); }
  geo() {
    const g = new THREE.BufferGeometry(), f = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); f('position', this.p, 3); f('normal', this.n, 3); f('aC', this.c, 3); f('bake', this.b, 4); f('uv', this.t, 2); g.setIndex(this.i); g.userData.smoke = this.smoke; return g;
  }
}
/** 房屋落点附近的接触暗 */
export const contact = (L, k = 0.72) => (x, z) => { let a = 1; for (const [hx, hz, r] of L) a *= 1 - k * smooth(1 - Math.hypot(x - hx - r * 0.45, z - hz + r * 0.2) / (r * 1.9)); return a; };
export const ragged = (seed, a0 = 0.16) => (a) => 0.92 + a0 * (fbm3(Math.sin(a) * 1.6 + seed * 3.1, 2.2, Math.cos(a) * 1.6, 3) * 2 - 1);
export const Q = (d) => clamp(Math.round(d), 0, 2);

