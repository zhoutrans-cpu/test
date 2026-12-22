// 沙盘小世界的几何：村子、梯田、海岛、海岸、石上一只鸟、一株新芽。单位半径约 1，地面在 y≈0，底下是一小块悬空的岩根。
// 顶点带 aC 颜色、bake(遮蔽, 部位, 随机, 备用)、uv。部位号见 PART；着色在 lamp.js 的 worlds 里统一做，所以这里不碰材质。
// 粗模（detail 0，几百个一起画）用 minikit.js 的 Mini；近看的（detail 1、2）用 minijing.js 的 Jing：同一套布局，房子、树、小人换成精做的。
import * as THREE from 'three';
import { V, TAU, clamp, lerp, smooth, rng, noise3, fbm3 } from '../../lib/util.js';
import { Mini, C, PART, hex, mixc, contact, ragged, Q } from './minikit.js';
import { Jing, daoJing } from './minijing.js';
export { PART };

const BUILD = {
  // 村子：山坳里一条弯路，两边人家，外圈是田，后头有树
  cun(seed, d) {
    const r = rng(seed * 97 + 5), q = Q(d), n = [3, 9, 15][q], H = (x, z) => 0.05 + 0.2 * fbm3(x * 1.3 + seed, 0.3, z * 1.3, 3) + 0.2 * smooth((-z - 0.25) / 0.7) * (0.5 + fbm3(x * 2.4, seed, 0, 2)) - 0.1, pathX = (z) => 0.24 * Math.sin(z * 3.1 + seed), m = q ? new Jing(q, H) : new Mini();
    const L = [], hs = []; for (let i = 0, g = 0; i < n && g < 400; g++) { const z = lerp(-0.42, 0.62, r()), side = r() < 0.5 ? -1 : 1, w = lerp(0.17, 0.27, r()) * (q === 0 ? 1.5 : q === 1 ? 1.15 : 1), x = pathX(z) + side * (0.1 + w * 0.55 + r() * r() * 0.42); if (Math.hypot(x, z) > 0.74 || L.some(([a, b, c]) => Math.hypot(a - x, b - z) < (c + w) * 0.62)) continue; L.push([x, z, w * 0.6]); hs.push([x, z, w, side, r()]); i++; }
    // 1 号村是镜 4-1 的主角：正对推窗那家的前排空出来（两户挪走，改成菜地和矮篱），镜头才越得过去，屋脊烟囱不挡孩子
    const FRONT = q > 1 && seed === 1 ? [0, 9] : [], ao = contact(L.filter((_, i) => !FRONT.includes(i))), er = ragged(seed), field = (x, z) => { const a = Math.floor(x * 5 + 0.7 * z + seed), b = Math.floor(z * 6 - 0.9 * x); return noise3(a * 1.7, b * 2.3, seed); };
    m.terrain(H, (x, z, y, nn) => { const e = Math.hypot(x, z), p = smooth(1 - Math.abs(x - pathX(z)) / 0.055), f = field(x, z); let c = mixc(C.grass, C.grass2, noise3(x * 6, z * 6, seed)); if (e > 0.5 && z > -0.45) c = mixc(f > 0.55 ? C.field : f > 0.3 ? C.field2 : C.grass2, c, 0.15); c = mixc(c, C.path, p * 0.9); return mixc(c, C.rock, smooth((0.8 - nn.y) * 4)); }, { rings: [3, 14, 34][q], segs: [9, 34, 84][q], edge: er, ao, seed });
    hs.forEach(([x, z, w, side, k], i) => !FRONT.includes(i) && m.house(x, H(x, z), z, side * (Math.PI / 2 - 0.25) + (k - 0.5) * 0.9 + (i % 3 === 0 ? 1.2 : 0), w, w * 0.68, w * 0.4, { q, r: k, tile: k > 0.62 ? C.thatch : k > 0.3 ? C.tile : C.tile2, chimney: i % 3 === 0 }));
    // 晾衣绳先占个地方，树才不会长到绳子上。1 号村（镜 4-1）的绳子就在推窗那家的墙外，镜头一定看得见
    const W0 = q > 1 && seed === 1 ? [0.138, 0.125, Math.PI / 2] : null, wash = q ? W0 || (() => { for (let i = 0; i < 60; i++) { const z = lerp(-0.3, 0.6, (i * 0.618 + 0.3) % 1), x = pathX(z) + (i % 2 ? 1 : -1) * (0.13 + 0.003 * i); if (m.clear(x, z, 0.075)) return [x, z, 0.4]; } return null; })() : null;
    const nt = [1, 14, 40][q]; for (let i = 0, g = 0; i < nt && g < 600; g++) { const a = r() * TAU, e = Math.sqrt(r()) * 0.86, x = Math.sin(a) * e, z = Math.cos(a) * e; if ((wash && Math.hypot(wash[0] - x, wash[1] - z) < 0.13) || L.some(([p, o, c]) => Math.hypot(p - x, o - z) < c + 0.05) || Math.abs(x - pathX(z)) < 0.07 || (z > 0 && e < 0.75 && r() < 0.6)) continue; m.tree(x, H(x, z), z, lerp(0.14, 0.26, r()) * (q ? 0.9 : 1.4), { q: Math.min(q, 1) && (z < -0.2 || q > 1 ? 1 : 1), seed: seed * 13 + i, kind: r() < 0.3 ? 1 : 0, col: r() < 0.16 ? C.blossom : r() < 0.5 ? C.tree : C.tree2 }); i++; }
    if (q) { m.path = (x, z) => smooth(1 - Math.abs(x - pathX(z)) / 0.05) * (Math.hypot(x, z) < 0.86 ? 1 : 0); if (FRONT.length) { const [x, z] = hs[0]; m.veg(x, z, 0.35, 5, 6, 0.023); const e = 0.088; m.fence([[x - e, z - e], [x + e, z - e], [x + e, z + e], [x - e, z + e], [x - e, z - e * 0.1]], 0.020); m.occ.push({ x, z, y: H(x, z), ball: 0.09, h: 0 }); for (const [a, b, c, f] of [[0.40, 0.21, 0.6, 1], [0.375, 0.235, 2.4, 0], [0.415, 0.245, 4.0, 1], [0.60, 0.13, 1.2, 1]]) m.hen(a, b, 0.018, c, !!f); m.stack(hs[9][0] - 0.02, hs[9][1] + 0.02, 0.034); }
      m.life(seed, pathX, wash);
      // 人：路上两个孩子朝着桃光又蹦又挥手，一个扫地的，绳子边一个晾衣裳的，屋门口坐着个摇扇子的老人
      const F = q > 1 && seed === 1 ? [['huan', 0.135, 0.02, 1.3], ['hui', 0.055, -0.02, 1.0], ['sao', -0.13, -0.01, 0.8], ['dun', 0.02, 0.085, -1.2], ['liang', 0.09, -0.075, -1.5]] : q > 1 ? [['huan', 0.10, 0.05, 0.4], ['hui', 0.18, -0.03, 0.9], ['sao', 0.44, 0.0, -1.2], ['dun', -0.04, 0.03, 2.2], ['liang', -0.26, -0.02, 0.6]] : [['huan', 0.12, 0.03, 0.4], ['hui', 0.24, -0.03, 0.9], ['sao', 0.46, 0.01, -0.8]];
      for (const [k, z, dx, ry] of F) m.who(k, pathX(z) + dx, z, q > 1 ? (/huan|hui|dun/.test(k) ? 0.050 : 0.064) : 0.056, ry); if (q > 1) { const h = m.homes.find((h) => h.z > -0.1 && h.x < 0) || m.homes[0], p = h.T(-h.w * 0.30, 0, h.d / 2 + 0.034); if (seed === 1) m.who('zuo', 0.092, 0.398, 0.062, 1.15); else m.who('zuo', p[0], p[2], 0.062, h.ry); }
      m.grass(q > 1 ? 260 : 50, r, (x, z) => Math.abs(x - pathX(z)) > 0.05 && Math.hypot(x, z) < 0.86); }
    return m;
  },
  // 梯田：一层层的水面贴着山坡，田埂是亮线
  tian(seed, d) {
    const r = rng(seed * 57 + 3), q = Q(d), N = [4, 6, 8][q], base = (x, z) => clamp(0.5 - z * 0.62 + 0.2 * Math.sin(x * 2.6 + seed) + 0.34 * (fbm3(x * 1.6 + seed, 1.1, z * 1.6, 2) - 0.5), 0, 1.15), st = (x, z) => { const b = base(x, z) * N, i = Math.floor(b), f = b - i; return [i, f]; };
    // 近看时坡放缓、田埂放宽：网格是一圈圈的，坎太窄会锯成狗牙
    const fa = q ? 0.76 : 0.9, fw = q ? 0.62 : 0.78, H = (x, z) => { const [i, f] = st(x, z); return ((i + smooth((f - fa) / (1 - fa))) / N) * 0.62 - 0.05 + (q ? 0.013 * smooth((f - fa + 0.16) / 0.05) * smooth((fa + 0.02 - f) / 0.05) : f > 0.8 && f < 0.92 ? 0.012 : 0); }, m = q ? new Jing(q, H) : new Mini();
    m.terrain(H, (x, z) => { const [i, f] = st(x, z), g = noise3(i * 3.1, Math.floor(Math.atan2(x, z + 1.4) * 5) * 1.3, seed); return f > fw ? mixc(C.grass, C.grass2, 0.5) : g > 0.45 ? C.sea : g > 0.25 ? C.field2 : C.field; }, { rings: [6, 30, 72][q], segs: [10, 60, 132][q], edge: ragged(seed + 3), seed, part: (x, z) => { const [i, f] = st(x, z), g = noise3(i * 3.1, Math.floor(Math.atan2(x, z + 1.4) * 5) * 1.3, seed); return f < fw && g > 0.45 ? PART.water : 0; } });
    const spot = [[0.34, 0.36], [-0.3, -0.2], [0.05, -0.62]]; spot.slice(0, Math.max(2, q + 1)).forEach(([x, z], i) => m.house(x, H(x, z), z, 0.4 - i * 0.5, 0.22 + 0.06 * (q === 0), 0.15 + 0.04 * (q === 0), 0.09, { q, r: r(), tile: i ? C.tile : C.thatch, chimney: i === 0 }));
    for (let i = 0; i < [1, 7, 18][q]; i++) { const a = r() * TAU, e = 0.4 + r() * 0.4, x = Math.sin(a) * e, z = Math.cos(a) * e; m.tree(x, H(x, z), z, 0.12 + r() * 0.12, { q: q ? 1 : 0, seed: seed + i * 3, kind: i % 3 ? 0 : 1, col: i % 2 ? C.tree : C.tree2 }); }
    if (q) { const hs = m.homes, at = (h, a, c) => { const p = h.T(a, 0, h.d / 2 + c); return [p[0], p[2]]; }, [a, b] = at(hs[0], -0.02, 0.085), [e, f] = at(hs[1], 0.02, 0.05), [g, h] = at(hs[0], 0.10, 0.05); m.laundry(a, b, hs[0].ry + 0.1, 0.15, 0.092, [1, 0, 2, 4]); m.who('hui', g, h, q > 1 ? 0.05 : 0.056, 0.3); m.who('sao', e, f, 0.062, hs[1].ry + 0.6); if (q > 1) { m.who('huan', g + 0.05, h + 0.02, 0.048, 0.5); m.hen(e + 0.05, f, 0.017, 1); m.hen(e + 0.07, f + 0.02, 0.017, 3, false); } m.grass(q > 1 ? 200 : 40, r, (x, z) => st(x, z)[1] > 0.66); }
    return m;
  },
  // 海岛：一圈浅水托着小岛，沙滩、山包、几户、栈桥、小船
  dao(seed, d) {
    if (Q(d)) return daoJing(seed, Q(d));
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
    const r = rng(seed * 23 + 1), q = Q(d), sh = (x, z) => z - 0.12 - 0.22 * Math.sin(x * 2.3 + seed) - 0.05 * Math.sin(x * 7), H = (x, z) => { const s = -sh(x, z); return s < 0 ? -0.02 + s * 0.12 : -0.02 + 0.05 * smooth(s * 7) + 0.34 * smooth((s - 0.2) / 0.8) * (0.35 + fbm3(x * 2.4 + seed, 0, z * 2.4, 3)); }, er = ragged(seed + 5), m = q ? new Jing(q, H) : new Mini();
    if (q) m.foam = (x, z) => { const s = sh(x, z); return s < -0.012 ? 0 : Math.exp(-Math.max(0, s) / 0.06); };
    m.terrain((x, z) => Math.max(H(x, z), -0.012), (x, z, y, n) => { const s = -sh(x, z); if (s < 0) return mixc(C.sea, C.deep, smooth(-s * 1.6)); return s < 0.09 ? C.sand : mixc(noise3(Math.floor(x * 5) * 1.7, Math.floor(z * 6) * 2.1, seed) > 0.5 ? C.field2 : C.grass, C.rock, smooth((0.8 - n.y) * 4)); }, { rings: [4, 18, 44][q], segs: [10, 40, 96][q], edge: er, seed, part: (x, z) => (sh(x, z) > 0 ? PART.water : 0) });
    const L = []; for (let i = 0, g = 0; i < [3, 7, 12][q] && g < 200; g++) { const x = lerp(-0.7, 0.7, r()), z = 0.22 * Math.sin(x * 2.3 + seed) - 0.04 - r() * 0.32, w = (q ? 0.17 : 0.26) * (0.85 + r() * 0.4); if (Math.hypot(x, z) > 0.8 || L.some(([a, b]) => Math.hypot(a - x, b - z) < w * 1.05)) continue; L.push([x, z]); m.house(x, H(x, z), z, (r() - 0.5) * 0.8, w, w * 0.66, w * 0.42, { q, r: r(), tile: i % 3 ? C.tile : C.thatch, chimney: i === 1 }); i++; }
    for (let i = 0; i < [1, 8, 22][q]; i++) { const x = lerp(-0.75, 0.75, r()), z = -0.3 - r() * 0.4; if (Math.hypot(x, z) > 0.84) continue; m.tree(x, H(x, z), z, 0.14 + r() * 0.12, { q: q ? 1 : 0, seed: seed + i, kind: i % 2, col: i % 5 ? C.tree : C.blossom }); }
    if (q) { for (const [x, z, a] of [[0.2, 0.55, 0.3], [-0.35, 0.4, -0.5], [0.45, 0.72, 1.2]]) if (sh(x, z) > 0.04) m.boat(x, -0.012, z, a, 0.085); const S = (x, b) => 0.12 + 0.22 * Math.sin(x * 2.3 + seed) + 0.05 * Math.sin(x * 7) - b, put = (x0, b, R, f) => { for (let i = 0; i < 24; i++) { const x = x0 + (i % 2 ? 1 : -1) * i * 0.025; if (m.clear(x, S(x, b), R)) return f(x, S(x, b)); } }; put(0.05, 0.10, 0.05, (x, z) => m.laundry(x, z, 0.1, 0.15, 0.092, [0, 1, 4, 2])); put(-0.25, 0.05, 0.02, (x, z) => m.who('huan', x, z, 0.054, 0.2)); put(-0.17, 0.06, 0.02, (x, z) => m.who('hui', x, z, 0.054, 0.5)); put(0.35, 0.07, 0.03, (x, z) => m.who('sao', x, z, 0.062, 0.8)); m.grass(q > 1 ? 200 : 40, r, (x, z) => sh(x, z) < -0.12); }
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
  // 家：第八幕里他一路回望的那座浮山。只从远处平着看，常常还虚着，所以全靠剪影：五座高低不一的尖峰挤在一处、中间一线白瀑、底下是压扁的乱岩根（不能收成一个倒锥，那样就成了一颗菱形宝石）。正面朝 +z
  jia(seed, d) {
    const m = new Mini(), r = rng(seed * 61 + 8), q = Math.max(1, Q(d)), pk = [[-0.24, -0.16, 0.34, 1.34], [0.38, -0.12, 0.27, 0.92], [-0.68, -0.02, 0.25, 0.66], [0.82, 0.04, 0.20, 0.44], [-1.00, 0.06, 0.15, 0.26], [0.56, 0.26, 0.17, 0.32], [-0.40, 0.28, 0.20, 0.42]], ed = (a) => (1 / Math.hypot(Math.sin(a) / 1.24, Math.cos(a) / 0.66)) * (0.86 + 0.30 * fbm3(Math.sin(a) * 2.1 + seed, 3.3, Math.cos(a) * 2.1, 3));
    const H = (x, z) => { const R2 = (x * x) / 1.5 + z * z * 3; let y = -0.05 + 0.16 * Math.exp(-R2 * 2.2) + 0.05 * fbm3(x * 4, seed, z * 4, 2); for (const [a, b, w, h] of pk) { const dx = x - a, dz = z - b, an = Math.atan2(dx, dz), rd = 0.5 + 0.5 * Math.sin(an * 5 + a * 20 + 3 * noise3(x * 3, z * 3, seed)), e = (Math.hypot(dx, dz) / w) * (0.82 + 0.36 * rd * rd); let t = h * Math.pow(Math.max(0, 1 - e * 0.56), 1.5) * (0.88 + 0.24 * fbm3(x * 7 + a * 9, z * 7, seed, 3)); const st = 0.09, k = Math.floor(t / st), f = t / st - k; t = lerp(t, (k + smooth(clamp((f - 0.25) / 0.5))) * st, 0.35); y = Math.max(y, t + 0.05); } return y; };
    m.terrain(H, (x, z, y, n) => { const s = smooth((0.72 - n.y) * 3), c = mixc(mixc(hex(0x3f7a62), hex(0x86a878), noise3(x * 9, z * 9, 2)), mixc(hex(0x2f5a68), hex(0x7391a0), noise3(x * 5, y * 16, z * 5)), s); return mixc(c, hex(0xe8dcc0), 0.55 * smooth((y - 0.42) / 0.7)); }, { rings: [8, 34, 66][q], segs: [18, 90, 150][q], edge: ed, root: 0, seed });
    // 岩根：薄薄一层，左右各垂下几块长短不齐的石头，最深的一块偏在左边
    const LB = [[-0.44, 0.30, 0.66], [0.16, 0.22, 0.34], [0.64, 0.22, 0.46], [-0.90, 0.15, 0.26]], dp = (x, z) => { let y = 0.10 + 0.10 * fbm3(x * 5, 7.7, z * 5, 3); for (const [a, w, h] of LB) y = Math.max(y, h * Math.pow(Math.max(0, 1 - Math.hypot(x - a, z * 0.8) / (w * 2)), 0.8) * (0.7 + 0.6 * fbm3(x * 6, a, z * 6, 2))); return y; };
    m.grid([18, 90, 150][q], [4, 12, 20][q], (u, v) => { const a = u * TAU, e = ed(a), k = 1 - v, x = Math.sin(a) * e * k, z = Math.cos(a) * e * k; return [x, v === 0 ? H(x, z) : H(Math.sin(a) * e, Math.cos(a) * e) - 0.04 - dp(x, z) * smooth(v * 3.2), z]; }, (u, v, p) => mixc(hex(0x5a5148), hex(0x35353f), smooth(-p[1] * 2.4)), PART.stone, { flip: true, ao: (u, v) => 0.8 - 0.35 * v });
    for (let i = 0; i < [5, 46, 120][q]; i++) { const a = r() * TAU, e = Math.sqrt(r()) * 0.86 * ed(a), x = Math.sin(a) * e, z = Math.cos(a) * e; if (H(x, z) > 0.34) continue; m.tree(x, H(x, z) - 0.01, z, 0.04 + r() * 0.045, { q: 1, seed: seed + i, kind: i % 7 === 0 ? 1 : 0, col: r() < 0.3 ? C.blossom : r() < 0.5 ? C.tree : C.tree2 }); }
    // 白瀑：从两座主峰中间的豁口挂下来，过了岸沿还要往下落一截
    const X = (v) => 0.095 + 0.030 * Math.sin(v * 6.5), Z1 = ed(0.13) + 0.01; m.grid(4, [6, 26, 40][q], (u, v) => { const w = 0.009 + 0.030 * v ** 1.4 + 0.004 * Math.sin(v * 23) /* 上头细、贴着山坳起头，别像一根竖在山前的白板条 */, x = X(v), k = Math.min(1, v / 0.74), z = lerp(-0.10, Z1, k), y = Math.max(0.40 * Math.pow(1 - k, 1.5) + 0.03, H(x, z) + 0.02); return [x + (u - 0.5) * 2 * w, v > 0.74 ? H(x, Z1) + 0.02 - (v - 0.74) * 0.62 : y, z + 0.03 + 0.012 * Math.sin(u * 3.14)]; }, (u, v) => mixc(hex(0xe4eef4), hex(0x6d7f92), smooth((v - 0.35) / 0.65)), PART.cloth, { ao: () => 1.0, r: 0.2, w: () => 0 });
    return m;
  },
  // 石上一只独坐的鸟，仰头晒着
  niao(seed, d, bare = false) {
    const m = new Mini(), r = rng(seed * 11 + 2), q = Q(d), hi = q > 1, H = (x, z) => -0.12 + 0.16 * fbm3(x * 2 + seed, 0, z * 2, 3) - 0.16 * Math.hypot(x, z) ** 3;
    m.terrain(H, (x, z) => mixc(C.moss, C.rock, smooth((noise3(x * 5, z * 5, seed) - 0.4) * 3)), { rings: [4, 10, 26][q], segs: [12, 28, 64][q], edge: ragged(seed, 0.3), seed, root: 0.6, ao: contact([[0, 0, 0.36]], 0.55) });
    const st = [6, 16, 40][q]; m.grid(st, [4, 12, 30][q], (u, v) => { const a = u * TAU, dx = Math.sin(a), dz = Math.cos(a), y = v, w = (v >= 0.999 ? 0 : 1) * lerp(0.4, 0.24, y) * (0.8 + 0.5 * fbm3(dx * 1.6 + seed, y * 2.4, dz * 1.6, 3)) * Math.pow(Math.max(0, 1 - y ** 7), 0.5), fac = 1 + 0.12 * Math.sign(Math.sin(a * 5 + y * 3)) * 0.4; return [dx * w * fac, -0.12 + y * 0.56 + (v >= 0.999 ? 0 : 0.02 * noise3(dx * 4, y * 4, dz * 4)), dz * w * 0.85 * fac]; }, (u, v) => mixc(C.rock2, mixc(C.rock, C.moss, smooth((v - 0.75) * 5)), 0.35 + 0.65 * v), PART.stone, { ao: (u, v) => 0.5 + 0.5 * v });
    if (!bare) bird(m, [0.0, 0.44, 0.02], 0.3, q);
    for (let i = 0; i < [4, 16, 60][q]; i++) { const a = r() * TAU, e = 0.42 + r() * 0.4, x = Math.sin(a) * e, z = Math.cos(a) * e; blade(m, [x, H(x, z), z], 0.1 + r() * 0.12, r() * TAU, C.grass2, hi ? 4 : 2, r()); }
    return m;
  },
  // 一株刚冒头的新芽，朝着光
  /** 7-2 近景：石头、土丘空着，鸟和草由镜头自己放（要会动） */
  shi(seed, d) { return BUILD.niao(seed, d, true); },
  tu(seed, d) { return BUILD.cao(seed, d, true); },
  cao(seed, d, bare = false) {
    const m = new Mini(), r = rng(seed * 19 + 4), q = Q(d), H = (x, z) => { const e = Math.hypot(x, z); return -0.1 + 0.17 * Math.exp(-e * e * 7) + 0.09 * fbm3(x * 3.5 + seed, 0, z * 3.5, 3) - 0.14 * e ** 3 + 0.03 * fbm3(x * 16, seed, z * 16, 2); };
    m.terrain(H, (x, z) => mixc(C.soil, hex(0x7d7058), noise3(x * 8, z * 8, seed)), { rings: [5, 16, 60][q], segs: [14, 36, 110][q], edge: ragged(seed, 0.28), seed, root: 0.55, ao: contact([[0, 0, 0.1]], 0.4) });
    const y0 = H(0, 0) - 0.01, S = q ? 1 : 1.35, bend = (v) => [0.05 * Math.sin(v * 2.6) * S, y0 + v * 0.42 * S, 0.035 * v * v * S];
    if (!bare) m.grid([5, 8, 14][q], [3, 8, 18][q], (u, v) => { const a = u * TAU, w = lerp(0.021, 0.012, v) * S * (1 + 0.5 * Math.exp(-v * 12)), c = bend(v); return [c[0] + Math.sin(a) * w, c[1], c[2] + Math.cos(a) * w]; }, (u, v) => mixc(hex(0xb8cf86), hex(0x86b04e), v), PART.sprout, { r: 0.2 });
    const lf = (dir, L, w0, up, curl) => m.grid([2, 6, 16][q], [3, 8, 22][q], (u, v) => { const c = bend(0.96), s = (u - 0.5) * 2, w = w0 * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.72)), 0.8) * S, ox = v * L * S, y = ox * up - curl * v * v * L * S + Math.abs(s) * w * 0.42; return [c[0] + Math.sin(dir) * ox + Math.cos(dir) * s * w, c[1] + y, c[2] + Math.cos(dir) * ox - Math.sin(dir) * s * w]; }, (u, v) => mixc(hex(0x5f9a3e), hex(0xb7d46a), 0.35 + 0.5 * v), PART.sprout, { r: 0.8, flip: true, uv: (u, v) => [u, v] });
    if (!bare) lf(1.35, 0.3, 0.085, 0.95, 0.35), lf(-1.7, 0.27, 0.08, 1.1, 0.42), lf(0.1, 0.11, 0.03, 2.4, 0.2);
    for (let i = 0; i < [3, 10, 34][q]; i++) { const a = r() * TAU, e = 0.16 + r() * 0.6, x = Math.sin(a) * e, z = Math.cos(a) * e, s = 0.015 + r() * r() * 0.055; m.blob([x, H(x, z) + s * 0.3, z], s, mixc(C.rock, C.sand, r() * 0.5), PART.stone, { q: Math.min(1, q), seed: i, sy: 0.7 }); }
    return m;
  },
};
function blade(m, p, h, a, col, seg, rnd) { const dx = Math.sin(a), dz = Math.cos(a); m.grid(1, seg, (u, v) => { const w = 0.014 * (1 - v * v) * (u - 0.5) * 2, o = v * v * h * 0.5; return [p[0] + dx * o + dz * w, p[1] + v * h, p[2] + dz * o - dx * w]; }, (u, v) => mixc(C.tree, col, v), PART.leaf, { r: rnd }); }
/** 小鸟：圆胸、收拢的翅、长尾，头微仰。朝 +x 偏 +z，身长约 s */
function bird(m, o, s, q, ry = -0.5) {
  const cs = Math.cos(ry), sn = Math.sin(ry), T = (x, y, z) => [o[0] + (x * cs + z * sn) * s, o[1] + y * s, o[2] + (-x * sn + z * cs) * s], nu = [6, 14, 36][q], nv = [6, 16, 44][q], cb = hex(0x6d7f92), cw = hex(0x46566c), cc = hex(0xefe4cf), ck = hex(0x2a2c36);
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
export const birdGeo = (d = 2) => { const m = new Mini(); bird(m, [0, 0, 0], 1, Q(d), 0); return m.geo(); }; // 单只鸟：头朝 +x，脚在原点，头顶高约 1
export { Mini };
