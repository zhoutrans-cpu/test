// 沙盘小世界的几何：村子、梯田、海岛、海岸、石上一只鸟、一株新芽。单位半径约 1，地面在 y≈0，底下是一小块悬空的岩根。
// 顶点带 aC 颜色、bake(遮蔽, 部位, 随机, 备用)、uv。部位号见 PART；着色在 lamp.js 的 worlds 里统一做，所以这里不碰材质。
import * as THREE from 'three';
import { V, TAU, clamp, lerp, smooth, rng, noise3, fbm3 } from '../../lib/util.js';

export const PART = { ground: 0, roof: 1, wall: 2, win: 3, water: 4, leaf: 5, stone: 6, bird: 7, sprout: 8, wood: 9 };
const hex = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const mixc = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
const C = Object.fromEntries(Object.entries({ grass: 0x5d7f56, grass2: 0x86955c, field: 0xb8ab70, field2: 0x6d9068, path: 0xd2c6a6, soil: 0x564a3e, rock: 0x6b6a72, rock2: 0x3b3a46, tile: 0x4c5a68, tile2: 0x5d5f68, thatch: 0xa89c70, wall: 0xe9e0cc, wood: 0x5a4432, tree: 0x3a6350, tree2: 0x64825a, blossom: 0xe6b9bf, sand: 0xd9cba0, sea: 0x3f8790, deep: 0x143f58, foam: 0xf0f6f2, moss: 0x5c7a48 }).map(([k, v]) => [k, hex(v)]));

class Mini {
  constructor() { this.p = []; this.n = []; this.c = []; this.b = []; this.t = []; this.i = []; this.smoke = []; this.m = null; }
  v(p, n, c, ao = 1, part = 0, r = 0, u = 0, w = 0, wet = 0) { this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); this.c.push(c[0], c[1], c[2]); this.b.push(ao, part, r, wet); this.t.push(u, w); return this.p.length / 3 - 1; }
  /** 平面四边形（逆时针），法线自算 */
  quad(a, b, c, d, col, part, r = 0, ao = [1, 1, 1, 1], uv = [[0, 0], [1, 0], [1, 1], [0, 1]]) {
    const x = V(...b).sub(V(...a)), y = V(...d).sub(V(...a)), n = x.cross(y).normalize().toArray();
    const k = [a, b, c, d].map((q, j) => this.v(q, n, col, ao[j], part, r, uv[j][0], uv[j][1])); this.i.push(k[0], k[1], k[2], k[0], k[2], k[3]);
  }
  tri(a, b, c, col, part, r = 0) { const n = V(...b).sub(V(...a)).cross(V(...c).sub(V(...a))).normalize().toArray(); const k = [a, b, c].map((q) => this.v(q, n, col, 1, part, r)); this.i.push(...k); }
  /** 网格片：f(u,v)->[x,y,z]，平滑法线 */
  grid(nu, nv, f, col, part, { ao = () => 1, r = 0, uv = (u, v) => [u, v], flip = false } = {}) {
    const s = this.p.length / 3, P = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(f(i / nu, j / nv));
    const W = nu + 1, at = (i, j) => P[clamp(j, 0, nv) * W + clamp(i, 0, nu)], a = V(), b = V();
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      a.set(...at(i + 1, j)).sub(b.set(...at(i - 1, j))); const e = V(...at(i, j + 1)).sub(b.set(...at(i, j - 1))); a.cross(e); if (flip) a.negate(); if (a.lengthSq() < 1e-18) a.set(0, 1, 0); a.normalize();
      const u = i / nu, v = j / nv, q = uv(u, v), p = at(i, j); this.v(p, a.toArray(), typeof col === 'function' ? col(u, v, p, a) : col, ao(u, v, p), part, r, q[0], q[1]);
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
const contact = (L, k = 0.72) => (x, z) => { let a = 1; for (const [hx, hz, r] of L) a *= 1 - k * smooth(1 - Math.hypot(x - hx - r * 0.45, z - hz + r * 0.2) / (r * 1.9)); return a; };
const ragged = (seed, a0 = 0.16) => (a) => 0.92 + a0 * (fbm3(Math.sin(a) * 1.6 + seed * 3.1, 2.2, Math.cos(a) * 1.6, 3) * 2 - 1);
const Q = (d) => clamp(Math.round(d), 0, 2);

const BUILD = {
  // 村子：山坳里一条弯路，两边人家，外圈是田，后头有树
  cun(seed, d) {
    const m = new Mini(), r = rng(seed * 97 + 5), q = Q(d), n = [3, 9, 15][q], H = (x, z) => 0.05 + 0.2 * fbm3(x * 1.3 + seed, 0.3, z * 1.3, 3) + 0.2 * smooth((-z - 0.25) / 0.7) * (0.5 + fbm3(x * 2.4, seed, 0, 2)) - 0.1, pathX = (z) => 0.24 * Math.sin(z * 3.1 + seed) ;
    const L = [], hs = []; for (let i = 0, g = 0; i < n && g < 400; g++) { const z = lerp(-0.42, 0.62, r()), side = r() < 0.5 ? -1 : 1, w = lerp(0.17, 0.27, r()) * (q === 0 ? 1.5 : q === 1 ? 1.15 : 1), x = pathX(z) + side * (0.1 + w * 0.55 + r() * r() * 0.42); if (Math.hypot(x, z) > 0.74 || L.some(([a, b, c]) => Math.hypot(a - x, b - z) < (c + w) * 0.62)) continue; L.push([x, z, w * 0.6]); hs.push([x, z, w, side, r()]); i++; }
    const ao = contact(L), er = ragged(seed), field = (x, z) => { const a = Math.floor(x * 5 + 0.7 * z + seed), b = Math.floor(z * 6 - 0.9 * x); return noise3(a * 1.7, b * 2.3, seed); };
    m.terrain(H, (x, z, y, nn) => { const e = Math.hypot(x, z), p = smooth(1 - Math.abs(x - pathX(z)) / 0.055), f = field(x, z); let c = mixc(C.grass, C.grass2, noise3(x * 6, z * 6, seed)); if (e > 0.5 && z > -0.45) c = mixc(f > 0.55 ? C.field : f > 0.3 ? C.field2 : C.grass2, c, 0.15); c = mixc(c, C.path, p * 0.9); return mixc(c, C.rock, smooth((0.8 - nn.y) * 4)); }, { rings: [3, 14, 34][q], segs: [9, 34, 84][q], edge: er, ao, seed });
    hs.forEach(([x, z, w, side, k], i) => m.house(x, H(x, z), z, side * (Math.PI / 2 - 0.25) + (k - 0.5) * 0.9 + (i % 3 === 0 ? 1.2 : 0), w, w * 0.68, w * 0.4, { q, r: k, tile: k > 0.62 ? C.thatch : k > 0.3 ? C.tile : C.tile2, chimney: i % 3 === 0 }));
    const nt = [1, 14, 40][q]; for (let i = 0, g = 0; i < nt && g < 600; g++) { const a = r() * TAU, e = Math.sqrt(r()) * 0.86, x = Math.sin(a) * e, z = Math.cos(a) * e; if (L.some(([p, o, c]) => Math.hypot(p - x, o - z) < c + 0.05) || Math.abs(x - pathX(z)) < 0.07 || (z > 0 && e < 0.75 && r() < 0.6)) continue; m.tree(x, H(x, z), z, lerp(0.14, 0.26, r()) * (q ? 0.9 : 1.4), { q: Math.min(q, 1) && (z < -0.2 || q > 1 ? 1 : 1), seed: seed * 13 + i, kind: r() < 0.3 ? 1 : 0, col: r() < 0.16 ? C.blossom : r() < 0.5 ? C.tree : C.tree2 }); i++; }
    if (q > 1) for (let i = 0; i < 6; i++) { const z = lerp(-0.2, 0.7, i / 5), x = pathX(z) + (r() - 0.5) * 0.06; m.man(x, H(x, z), z, 0.052, i, i % 3 !== 1); }
    return m;
  },
  // 梯田：一层层的水面贴着山坡，田埂是亮线
  tian(seed, d) {
    const m = new Mini(), r = rng(seed * 57 + 3), q = Q(d), N = [4, 6, 8][q], base = (x, z) => clamp(0.5 - z * 0.62 + 0.2 * Math.sin(x * 2.6 + seed) + 0.34 * (fbm3(x * 1.6 + seed, 1.1, z * 1.6, 2) - 0.5), 0, 1.15), st = (x, z) => { const b = base(x, z) * N, i = Math.floor(b), f = b - i; return [i, f]; };
    const H = (x, z) => { const [i, f] = st(x, z); return ((i + smooth((f - 0.9) / 0.1)) / N) * 0.62 - 0.05 + (f > 0.8 && f < 0.92 ? 0.012 : 0); };
    m.terrain(H, (x, z) => { const [i, f] = st(x, z), g = noise3(i * 3.1, Math.floor(Math.atan2(x, z + 1.4) * 5) * 1.3, seed); return f > 0.78 ? mixc(C.grass, C.grass2, 0.5) : g > 0.45 ? C.sea : g > 0.25 ? C.field2 : C.field; }, { rings: [6, 24, 60][q], segs: [10, 52, 120][q], edge: ragged(seed + 3), seed, part: (x, z) => { const [i, f] = st(x, z), g = noise3(i * 3.1, Math.floor(Math.atan2(x, z + 1.4) * 5) * 1.3, seed); return f < 0.78 && g > 0.45 ? PART.water : 0; } });
    const spot = [[0.34, 0.36], [-0.3, -0.2], [0.05, -0.62]]; spot.slice(0, Math.max(2, q + 1)).forEach(([x, z], i) => m.house(x, H(x, z), z, 0.4 - i * 0.5, 0.22 + 0.06 * (q === 0), 0.15 + 0.04 * (q === 0), 0.09, { q, r: r(), tile: i ? C.tile : C.thatch, chimney: i === 0 }));
    for (let i = 0; i < [1, 7, 18][q]; i++) { const a = r() * TAU, e = 0.4 + r() * 0.4, x = Math.sin(a) * e, z = Math.cos(a) * e; m.tree(x, H(x, z), z, 0.12 + r() * 0.12, { q: q ? 1 : 0, seed: seed + i * 3, kind: i % 3 ? 0 : 1, col: i % 2 ? C.tree : C.tree2 }); }
    return m;
  },
  // 海岛：一圈浅水托着小岛，沙滩、山包、几户、栈桥、小船
  dao(seed, d) {
    const m = new Mini(), r = rng(seed * 41 + 9), q = Q(d), er = (a) => 0.52 + 0.17 * (fbm3(Math.sin(a) * 1.3 + seed, 0, Math.cos(a) * 1.3, 2) * 2 - 1), isl = (x, z) => { const e = Math.hypot(x, z), k = 1 - e / er(Math.atan2(x, z)); return k; };
    const H = (x, z) => { const k = isl(x, z); return k < 0 ? -0.03 + k * 0.05 : -0.03 + 0.06 * smooth(k * 5) + 0.42 * smooth((k - 0.22) / 0.75) * (0.45 + fbm3(x * 3 + seed, 0, z * 3, 3)) * smooth(0.85 - z * 1.7); };
    m.terrain(H, (x, z, y, n) => { const k = isl(x, z); return k < 0.16 ? C.sand : mixc(mixc(C.grass, C.tree2, noise3(x * 7, z * 7, 1)), C.rock, smooth((0.78 - n.y) * 4)); }, { rings: [3, 14, 34][q], segs: [9, 34, 84][q], edge: (a) => er(a) * 1.12, root: 0, seed });
    const we = ragged(seed + 7, 0.1); m.grid([11, 40, 96][q], [2, 5, 10][q], (u, v) => { const a = u * TAU, e = we(a) * v; return [Math.sin(a) * e, -0.012 - 0.035 * smooth((v - 0.93) / 0.07), Math.cos(a) * e]; }, (u, v, p) => mixc(C.sea, C.deep, smooth((v - 0.5) / 0.5)), PART.water, { flip: true, uv: (u, v) => { const a = u * TAU, e = we(a) * v; return [Math.sin(a) * e, Math.cos(a) * e]; }, ao: (u, v) => v });
    m.grid([9, 24, 48][q], [2, 4, 8][q], (u, v) => { const a = u * TAU, e = we(a) * Math.pow(1 - v, 1.3) * (0.96 + 0.1 * Math.sin(a * 7 + v * 5)); return [Math.sin(a) * e, -0.047 - (q ? 0.6 : 0.3) * Math.pow(v, 0.8), Math.cos(a) * e]; }, (u, v) => mixc(C.sea, C.deep, v), PART.water, { flip: true, ao: () => 0.4 });
    const hs = [[0.1, 0.3, 0.3], [-0.2, 0.22, -0.5], [0.27, 0.1, 1.1], [-0.05, 0.1, 0.1], [-0.33, 0.02, -0.9]]; hs.slice(0, [2, 3, 5][q]).forEach(([x, z, a], i) => m.house(x, Math.max(0.01, H(x, z)), z, a, (q ? 0.15 : 0.22), q ? 0.1 : 0.15, q ? 0.06 : 0.09, { q, r: r(), tile: i % 2 ? C.tile : C.thatch, chimney: i === 0 }));
    for (let i = 0; i < [1, 8, 20][q]; i++) { const a = r() * TAU, e = r() * 0.34, x = Math.sin(a) * e, z = Math.cos(a) * e - 0.1; if (hs.some(([p, o]) => Math.hypot(p - x, o - z) < 0.1)) continue; m.tree(x, H(x, z), z, 0.13 + r() * 0.1, { q: q ? 1 : 0, seed: seed + i, kind: i % 2, col: C.tree }); }
    if (q) { m.boat(0.42, -0.005, 0.52, 0.6, 0.075); m.boat(-0.58, -0.005, 0.32, -0.8, 0.065); for (let i = 0; i < 4; i++) { const z0 = 0.44 + i * 0.05; m.quad([0.14, 0.012, z0 + 0.045], [0.185, 0.012, z0 + 0.045], [0.185, 0.012, z0], [0.14, 0.012, z0], C.wood, PART.wood); } }
    return m;
  },
  // 海岸：半边田庄半边海，一道弯弯的浪线
  an(seed, d) {
    const m = new Mini(), r = rng(seed * 23 + 1), q = Q(d), sh = (x, z) => z - 0.12 - 0.22 * Math.sin(x * 2.3 + seed) - 0.05 * Math.sin(x * 7), H = (x, z) => { const s = -sh(x, z); return s < 0 ? -0.02 + s * 0.12 : -0.02 + 0.05 * smooth(s * 7) + 0.34 * smooth((s - 0.2) / 0.8) * (0.35 + fbm3(x * 2.4 + seed, 0, z * 2.4, 3)); }, er = ragged(seed + 5);
    m.terrain((x, z) => Math.max(H(x, z), -0.012), (x, z, y, n) => { const s = -sh(x, z); if (s < 0) return mixc(C.sea, C.deep, smooth(-s * 1.6)); return s < 0.09 ? C.sand : mixc(noise3(Math.floor(x * 5) * 1.7, Math.floor(z * 6) * 2.1, seed) > 0.5 ? C.field2 : C.grass, C.rock, smooth((0.8 - n.y) * 4)); }, { rings: [4, 18, 44][q], segs: [10, 40, 96][q], edge: er, seed, part: (x, z) => (sh(x, z) > 0 ? PART.water : 0) });
    const L = []; for (let i = 0, g = 0; i < [3, 7, 12][q] && g < 200; g++) { const x = lerp(-0.7, 0.7, r()), z = 0.22 * Math.sin(x * 2.3 + seed) - 0.04 - r() * 0.32, w = (q ? 0.17 : 0.26) * (0.85 + r() * 0.4); if (Math.hypot(x, z) > 0.8 || L.some(([a, b]) => Math.hypot(a - x, b - z) < w * 1.05)) continue; L.push([x, z]); m.house(x, H(x, z), z, (r() - 0.5) * 0.8, w, w * 0.66, w * 0.42, { q, r: r(), tile: i % 3 ? C.tile : C.thatch, chimney: i === 1 }); i++; }
    for (let i = 0; i < [1, 8, 22][q]; i++) { const x = lerp(-0.75, 0.75, r()), z = -0.3 - r() * 0.4; if (Math.hypot(x, z) > 0.84) continue; m.tree(x, H(x, z), z, 0.14 + r() * 0.12, { q: q ? 1 : 0, seed: seed + i, kind: i % 2, col: i % 5 ? C.tree : C.blossom }); }
    if (q) for (const [x, z, a] of [[0.2, 0.55, 0.3], [-0.35, 0.4, -0.5], [0.45, 0.72, 1.2]]) m.boat(x, -0.005, z, a, 0.075);
    return m;
  },
  // 小青山：花果山的远影。几座青绿的峰挤在一处，一道白练落下来，山脚收进悬空的岩根
  shan(seed, d) {
    const m = new Mini(), r = rng(seed * 61 + 8), q = Q(d), pk = [[-0.30, -0.12, 0.30, 1.05], [0.16, -0.2, 0.26, 0.74], [0.44, 0.02, 0.22, 0.46], [0.02, 0.24, 0.24, 0.40], [-0.58, 0.14, 0.2, 0.42], [0.34, 0.36, 0.18, 0.24], [-0.26, 0.44, 0.2, 0.22]], H = (x, z) => { const R2 = x * x + z * z; let y = -0.06 + 0.20 * Math.exp(-R2 * 2.6) + 0.06 * fbm3(x * 4, seed, z * 4, 2); for (const [a, b, w, h] of pk) { const dx = x - a, dz = z - b, an = Math.atan2(dx, dz), rd = 0.5 + 0.5 * Math.sin(an * 5 + a * 20 + 3 * noise3(x * 3, z * 3, seed)), e = Math.hypot(dx, dz) / w * (0.80 + 0.42 * rd * rd), n = fbm3(x * 7 + a * 9, z * 7, seed, 3); let q = h * Math.pow(Math.max(0, 1 - e * 0.60), 1.35) * (0.84 + 0.32 * n); const st = 0.085, k = Math.floor(q / st), f = q / st - k; q = lerp(q, (k + smooth(clamp((f - 0.25) / 0.5))) * st, 0.45); y = Math.max(y, q + 0.10 * Math.exp(-R2 * 2.6)); } return y; };
    m.terrain(H, (x, z, y, n) => { const st = noise3(x * 5, y * 16, z * 5), s = smooth((0.72 - n.y) * 3); return mixc(mixc(hex(0x3f7a62), hex(0x7f9f72), noise3(x * 9, z * 9, 2)), mixc(hex(0x33606c), hex(0x64808a), st), s); }, { rings: [8, 26, 64][q], segs: [18, 56, 130][q], edge: ragged(seed, 0.2), root: 0.62, seed, rootTop: hex(0x3c5a58) });
    for (let i = 0; i < [5, 60, 170][q]; i++) { const a = r() * TAU, e = Math.sqrt(r()) * 0.82, x = Math.sin(a) * e, z = Math.cos(a) * e; m.tree(x, H(x, z) - 0.01, z, 0.035 + r() * 0.045, { q: q ? 1 : 0, seed: seed + i, kind: i % 7 === 0 ? 1 : 0, col: r() < 0.3 ? C.blossom : r() < 0.5 ? C.tree : C.tree2 }); }
    const F = [-0.12, 0.62, 0.10]; m.grid(4, [4, 10, 22][q], (u, v) => { const w = 0.028 + 0.03 * v, y = F[1] - v * 0.86; return [F[0] + (u - 0.5) * 2 * w + 0.03 * Math.sin(v * 5), Math.max(y, -0.25 - v * 0.2), F[2] + 0.13 + 0.42 * Math.sqrt(v)]; }, hex(0xdfeef2), PART.water, { ao: () => 1 });
    return m;
  },
  // 石上一只独坐的鸟，仰头晒着
  niao(seed, d) {
    const m = new Mini(), r = rng(seed * 11 + 2), q = Q(d), hi = q > 1, H = (x, z) => -0.12 + 0.16 * fbm3(x * 2 + seed, 0, z * 2, 3) - 0.16 * Math.hypot(x, z) ** 3;
    m.terrain(H, (x, z) => mixc(C.moss, C.rock, smooth((noise3(x * 5, z * 5, seed) - 0.4) * 3)), { rings: [4, 10, 26][q], segs: [12, 28, 64][q], edge: ragged(seed, 0.3), seed, root: 0.6, ao: contact([[0, 0, 0.36]], 0.55) });
    const st = [6, 16, 40][q]; m.grid(st, [4, 12, 30][q], (u, v) => { const a = u * TAU, dx = Math.sin(a), dz = Math.cos(a), y = v, w = (v >= 0.999 ? 0 : 1) * lerp(0.4, 0.24, y) * (0.8 + 0.5 * fbm3(dx * 1.6 + seed, y * 2.4, dz * 1.6, 3)) * Math.pow(Math.max(0, 1 - y ** 7), 0.5), fac = 1 + 0.12 * Math.sign(Math.sin(a * 5 + y * 3)) * 0.4; return [dx * w * fac, -0.12 + y * 0.56 + (v >= 0.999 ? 0 : 0.02 * noise3(dx * 4, y * 4, dz * 4)), dz * w * 0.85 * fac]; }, (u, v) => mixc(C.rock2, mixc(C.rock, C.moss, smooth((v - 0.75) * 5)), 0.35 + 0.65 * v), PART.stone, { ao: (u, v) => 0.5 + 0.5 * v });
    bird(m, [0.0, 0.44, 0.02], 0.3, q);
    for (let i = 0; i < [4, 16, 60][q]; i++) { const a = r() * TAU, e = 0.42 + r() * 0.4, x = Math.sin(a) * e, z = Math.cos(a) * e; blade(m, [x, H(x, z), z], 0.1 + r() * 0.12, r() * TAU, C.grass2, hi ? 4 : 2, r()); }
    return m;
  },
  // 一株刚冒头的新芽，朝着光
  cao(seed, d) {
    const m = new Mini(), r = rng(seed * 19 + 4), q = Q(d), H = (x, z) => { const e = Math.hypot(x, z); return -0.1 + 0.17 * Math.exp(-e * e * 7) + 0.09 * fbm3(x * 3.5 + seed, 0, z * 3.5, 3) - 0.14 * e ** 3 + 0.03 * fbm3(x * 16, seed, z * 16, 2); };
    m.terrain(H, (x, z) => mixc(C.soil, hex(0x7d7058), noise3(x * 8, z * 8, seed)), { rings: [5, 16, 60][q], segs: [14, 36, 110][q], edge: ragged(seed, 0.28), seed, root: 0.55, ao: contact([[0, 0, 0.1]], 0.4) });
    const y0 = H(0, 0) - 0.01, S = q ? 1 : 1.35, bend = (v) => [0.05 * Math.sin(v * 2.6) * S, y0 + v * 0.42 * S, 0.035 * v * v * S];
    m.grid([5, 8, 14][q], [3, 8, 18][q], (u, v) => { const a = u * TAU, w = lerp(0.021, 0.012, v) * S * (1 + 0.5 * Math.exp(-v * 12)), c = bend(v); return [c[0] + Math.sin(a) * w, c[1], c[2] + Math.cos(a) * w]; }, (u, v) => mixc(hex(0xb8cf86), hex(0x86b04e), v), PART.sprout, { r: 0.2 });
    const lf = (dir, L, w0, up, curl) => m.grid([2, 6, 16][q], [3, 8, 22][q], (u, v) => { const c = bend(0.96), s = (u - 0.5) * 2, w = w0 * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.72)), 0.8) * S, ox = v * L * S, y = ox * up - curl * v * v * L * S + Math.abs(s) * w * 0.42; return [c[0] + Math.sin(dir) * ox + Math.cos(dir) * s * w, c[1] + y, c[2] + Math.cos(dir) * ox - Math.sin(dir) * s * w]; }, (u, v) => mixc(hex(0x5f9a3e), hex(0xb7d46a), 0.35 + 0.5 * v), PART.sprout, { r: 0.8, flip: true, uv: (u, v) => [u, v] });
    lf(1.35, 0.3, 0.085, 0.95, 0.35); lf(-1.7, 0.27, 0.08, 1.1, 0.42); lf(0.1, 0.11, 0.03, 2.4, 0.2);
    for (let i = 0; i < [3, 10, 34][q]; i++) { const a = r() * TAU, e = 0.16 + r() * 0.6, x = Math.sin(a) * e, z = Math.cos(a) * e, s = 0.015 + r() * r() * 0.055; m.blob([x, H(x, z) + s * 0.3, z], s, mixc(C.rock, C.sand, r() * 0.5), PART.stone, { q: Math.min(1, q), seed: i, sy: 0.7 }); }
    return m;
  },
};
function blade(m, p, h, a, col, seg, rnd) { const dx = Math.sin(a), dz = Math.cos(a); m.grid(1, seg, (u, v) => { const w = 0.014 * (1 - v * v) * (u - 0.5) * 2, o = v * v * h * 0.5; return [p[0] + dx * o + dz * w, p[1] + v * h, p[2] + dz * o - dx * w]; }, (u, v) => mixc(C.tree, col, v), PART.leaf, { r: rnd }); }
/** 小鸟：圆胸、收拢的翅、长尾，头微仰。朝 +x 偏 +z，身长约 s */
function bird(m, o, s, q) {
  const ry = -0.5, cs = Math.cos(ry), sn = Math.sin(ry), T = (x, y, z) => [o[0] + (x * cs + z * sn) * s, o[1] + y * s, o[2] + (-x * sn + z * cs) * s], nu = [6, 14, 36][q], nv = [6, 16, 44][q], cb = hex(0x6d7f92), cw = hex(0x46566c), cc = hex(0xefe4cf), ck = hex(0x2a2c36);
  // 身体：沿脊线放样。[位置x, y, 半宽, 半高]
  const K = [[-0.62, 0.27, 0.0, 0.0], [-0.56, 0.28, 0.05, 0.03], [-0.36, 0.33, 0.1, 0.085], [-0.14, 0.38, 0.19, 0.2], [0.06, 0.43, 0.225, 0.26], [0.22, 0.54, 0.2, 0.23], [0.3, 0.7, 0.145, 0.15], [0.34, 0.83, 0.15, 0.145], [0.4, 0.93, 0.115, 0.105], [0.46, 0.99, 0.045, 0.04], [0.48, 1.0, 0, 0]], S = (v) => { const x = v * (K.length - 1), i = Math.min(K.length - 2, Math.floor(x)), f = x - i, c = (j) => K[clamp(j, 0, K.length - 1)], cr = (k) => { const a = c(i - 1)[k], b = c(i)[k], e = c(i + 1)[k], g = c(i + 2)[k]; return 0.5 * (2 * b + (e - a) * f + (2 * a - 5 * b + 4 * e - g) * f * f + (3 * b - a - 3 * e + g) * f ** 3); }; return [cr(0), cr(1), Math.max(0, cr(2)), Math.max(0, cr(3))]; };
  m.grid(nu, nv, (u, v) => { const a = u * TAU, [x, y, w, h] = S(v), [x2, y2] = S(Math.min(1, v + 0.02)), [x1, y1] = S(Math.max(0, v - 0.02)), L = Math.hypot(x2 - x1, y2 - y1) || 1, tx = (x2 - x1) / L, ty = (y2 - y1) / L, k = Math.cos(a) * h; return T(x - ty * k, y + tx * k, Math.sin(a) * w); }, (u, v, p, n) => { const a = Math.cos(u * TAU), belly = smooth((-a + 0.25) * 1.6) * smooth((v - 0.12) * 6); let c = mixc(cb, cc, belly); if (v > 0.6 && a > -0.15) c = mixc(cw, cb, 0.35); return c; }, PART.bird, { r: 0.3, uv: (u, v) => [u * 14, v * 16] });
  for (const e of [1, -1]) { // 收拢的翅膀
    m.grid(Math.max(3, nu >> 2), nv >> 1, (u, v) => { const x = lerp(0.2, -0.62, v), c = (u - 0.5) * 2, w = 0.19 * Math.pow(Math.sin(Math.PI * Math.pow(clamp(v * 0.94 + 0.06), 0.6)), 0.8), [, y0, bw, bh] = S(clamp((x + 0.62) / 1.1 * 0.62)); const yy = lerp(0.5, 0.31, v) + c * w * 0.8, out = Math.sqrt(Math.max(0.12, 1 - ((yy - y0) / (bh + 0.03)) ** 2)) * bw + 0.028; return T(x, yy, e * out * (1 - 0.1 * v)); }, (u, v) => mixc(cw, ck, smooth((v - 0.45) * 2)), PART.bird, { flip: e < 0, r: 0.7, uv: (u, v) => [u * 7, v * 11] });
    m.blob(T(0.395, 0.875, e * 0.128), 0.021 * s, [0.01, 0.01, 0.015], PART.bird, { q: Math.min(q, 1), rough: 0, rnd: 0.95 });
    m.grid(4, 3, (u, v) => { const a = u * TAU; return T(-0.02 + Math.sin(a) * 0.014 + 0.05 * (1 - v), lerp(-0.02, 0.24, v), e * 0.075 + Math.cos(a) * 0.014); }, hex(0x7a6448), PART.bird);
  }
  m.grid(Math.max(4, nu >> 2), 4, (u, v) => { const a = u * TAU, k = 1 - v; return T(0.44 + v * 0.16, 0.945 + v * 0.055 + Math.cos(a) * 0.034 * k, Math.sin(a) * 0.03 * k); }, hex(0x8a7a58), PART.bird, { r: 0.1 });
  m.grid(4, 5, (u, v) => T(lerp(-0.42, -1.02, v), lerp(0.31, 0.17, v) + 0.02 * Math.cos((u - 0.5) * 3), (u - 0.5) * lerp(0.12, 0.17, v)), (u, v) => mixc(cw, ck, v), PART.bird, { flip: true, r: 0.7, uv: (u, v) => [u * 4, v * 3] });
}
const cache = {};
/** kind 与 detail(0 远 1 中 2 特写) → 几何（带 userData.smoke 烟囱口） */
export function miniGeo(kind = 'cun', seed = 1, detail = 0) { const k = `${kind}|${seed}|${detail}`; return (cache[k] ??= (BUILD[kind] || BUILD.cun)(seed, detail).geo()); }
