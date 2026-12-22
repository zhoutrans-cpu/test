// 太上老君。与太白同一副老人底子：长方脸、鹰钩鼻、厚眼皮，三绺长髯，莲花冠，玄青八卦道袍。戏全在头肩。
// 长须只有一条骨链（tail1..8，挂在下颌）：喷嚏那一下整把翻上来贴住脸，两绺侧须从眼角外过去，眼睛正好从缝里露出来。
import { B, meshOf, scatter, sheet, merge } from '../lib/mesh.mjs';
import { elder, lock, strands, strandsX, S, v3, sstep, clamp } from './_elder.mjs';
export default ({ fast } = {}) => {
  const e = elder({ fast, heads: 4.95, headZ: 0.05, flush: 0.75, eye: { x: 0.128, y: 0.045, z: 0.205, r: 0.09, up: 0.52, low: 0.46, tilt: 5, lidT: 0.012 }, nose: { r: 0.046, top: 0.08, tipY: -0.14, tipZ: 0.425, ala: 0.034, bridge: 0.034, hump: 0.028 }, face: { cheek: 0.03, hollow: 0.034, w: 0.25, jawW: 0.15, jaw: 0.062, jawY: -0.32, chinY: -0.44, chinZ: 0.15, age: 1.15 }, mouth: { w: 0.08, y: -0.3, curve: 0.012, z: 0.325 }, ear: { out: 26, h: 1.12 }, hairline: (X, Y, Z) => Math.max(sstep(0.3, 0.345, Y + X * X * 0.5 - Math.max(0, 0.2 - Z) * 0.45), sstep(-0.02, -0.12, Z) * sstep(-0.32, -0.2, Y)) });
  const { H, J, h, u, cy, cz, r3, yN, yB } = e;
  // —— 三绺须
  const root = h(0, -0.37, 0.2), R1 = root[1], R2 = root[2], chain = [root, [0, R1 - 0.06, R2 + 0.034], [0, R1 - 0.17, R2 + 0.044], [0, R1 - 0.28, R2 + 0.036], [0, R1 - 0.4, R2 + 0.02]], bl = [];
  for (let i = -2; i <= 2; i++) { const a = Math.abs(i), tip = R1 - 0.4 + a * 0.035 + (i % 2) * 0.012, dz = a % 2 ? 0.004 : 0; bl.push(lock([[i * 0.0105, R1 + 0.014 + a * 0.002, R2 - 0.008 - a * 0.002], [i * 0.0115, R1 - 0.06, R2 + 0.034 - a * 0.004 + dz], [i * 0.0095, R1 - 0.17, R2 + 0.044 - a * 0.003 + dz], [i * 0.0065, R1 - 0.29, R2 + 0.038 + dz], [i * 0.003 + 0.004 * Math.sin(i * 3), tip, R2 + 0.02]], 0.0165, 0.012, { up: [0, 0, 1] })); }
  const sd = (x0, x1, y0, l, w, z) => lock([h(x0 - 0.012, y0 + 0.14, z - 0.075), h(x0 + 0.02, y0 - 0.02, z - 0.012), [x1 * u, cy + y0 * u - 0.05, R2 + 0.016], [x1 * u * 1.0, cy + y0 * u - l * 0.45, R2 + 0.032], [x1 * u * 0.9, cy + y0 * u - l * 0.75, R2 + 0.028], [x1 * u * 0.72, cy + y0 * u - l, R2 + 0.014]], w, 0.0105, { up: [0, 0, 1] });
  const sideB = S.union(0.004, sd(0.185, 0.232, -0.28, 0.33, 0.0125, 0.135), sd(0.215, 0.252, -0.24, 0.3, 0.011, 0.1), sd(0.165, 0.212, -0.33, 0.27, 0.0105, 0.16)).mirrorX();
  const beard = S.union(0, S.union(0.0045, ...bl), sideB).displace(strands(0.0015, 240), 0.004), bSkin = e.beardChain(chain, R1);
  // —— 髭：细长两撇，先平后垂
  const st = (dy, w, l) => lock([h(0.012, -0.215 + dy, 0.35), h(0.07, -0.222 + dy, 0.36), h(0.135, -0.27 + dy, 0.315), h(0.155, -0.38 + dy, 0.285), h(0.15, -0.5 - l, 0.28)], w * u, 0.02 * u, { up: [0, 0, 1] });
  const stache = S.union(0.004 * u, st(0, 0.026, 0.12), st(-0.014, 0.019, 0.02)).mirrorX().displace(strands(0.0008, 330), 0.003);
  // —— 眉：浓、直，先扬后垂
  const br = (dy, w, l) => lock([h(0.03, 0.13 + dy, 0.33), h(0.1, 0.175 + dy, 0.335), h(0.19, 0.205 + dy, 0.28), h(0.262, 0.14 + dy * 0.5, 0.215), h(0.285, 0.03 - l, 0.19)], w * u, 0.026 * u, { up: [0, 0, 1] });
  const brows = S.union(0.004 * u, br(0, 0.036, 0.04), br(0.022, 0.026, 0.0), br(-0.018, 0.022, 0.03)).mirrorX().displace(strandsX(0.0009, 300), 0.003);
  // —— 发：全梳上去束进莲花冠，丝路朝冠心收
  const kn = [0, 0.5, -0.13], scalp = S.ellipsoid(r3(0.353, 0.362, 0.404), h(0, 0.13, -0.058)).inter(S.custom((x, y, z) => { const X = x / u, Y = (y - cy) / u, Z = (z - cz) / u; return (Math.max(0.325 + 0.022 * S.noise(Math.atan2(X, Z + 0.13) * 34, 2, 5) * 0 - X * X * 0.55 - Math.max(0, 0.22 - Z) * 0.62 - (Math.abs(X) > 0.27 && Z > -0.08 ? 0.0 : 0), -0.24) - Y) * u * 0.8; }, [h(-0.6, -0.5, -0.6), h(0.6, 0.7, 0.6)]), 0.022 * u)
    .displace((x, y, z) => { const X = x / u, Y = (y - cy) / u, Z = (z - cz) / u, a = Math.atan2(X, Z - kn[2]), r = Math.hypot(X, Z - kn[2]) + 0.3; const ed = 0.325 - X * X * 0.55 - Math.max(0, 0.22 - Z) * 0.62, dd = Y - Math.max(ed, -0.24); return -0.011 * u * (1 - sstep(0, 0.13, dd)) + 0.0024 * (S.noise(a * 26, Y * 3, 3) * 0.6 + S.noise(a * 60, Y * 4, 9) * 0.5) * clamp(r); }, 0.004);
  const temple = (x, z, l) => lock([h(x, 0.2, z), h(x + 0.012, 0.08, z + 0.02), h(x + 0.008, -0.05, z + 0.03), h(x - 0.012, -0.16, z + 0.045), h(x - 0.04, -0.16 - l, z + 0.06)], 0.024 * u, 0.018 * u, { up: [0, 0, 1] });
  const hair = S.union(0.01 * u, scalp, S.ellipsoid(r3(0.12, 0.13, 0.12), h(0, 0.55, -0.13)), S.union(0.004 * u, ...[[0.29, 0.045, 0.03], [0.302, 0.005, 0.034], [0.305, -0.035, 0.03]].map(([x, z, w]) => lock([h(x - 0.015, 0.33, z - 0.03), h(x + 0.004, 0.12, z), h(x - 0.006, -0.06, z + 0.03), h(x - 0.032, -0.2, z + 0.06), h(x - 0.066, -0.34, z + 0.095)], w * u, 0.022 * u, { up: [0, 0, 1] }))).mirrorX().displace(strands(0.0009, 300), 0.003));
  // —— 莲花冠：两层莲瓣托着一颗玉珠，横插一支簪
  const kc = h(0, 0.515, -0.135), pet = (w, l) => meshOf(S.extrude([[0, 1], [0.26, 0.72], [0.43, 0.36], [0.36, 0.05], [0.16, -0.06], [-0.16, -0.06], [-0.36, 0.05], [-0.43, 0.36], [-0.26, 0.72]].map(([a, b]) => [a * w, b * l]), 0.009, { smooth: true, round: 0.0028, curve: w * 0.55, curveY: -l * 1.3, dome: 0.002 }).stroke([[0, 0.02 * l, 0.006], [0, l * 0.5, 0.006], [0, l * 0.9, 0.006]], 0.004, 0.0022, { taper: 0.3 }), { voxel: 0.0014, tris: 130 });
  const ring = (n, r, y, tilt, off) => Array.from({ length: n }, (_, i) => { const a = ((i + off) / n) * Math.PI * 2, d = [Math.sin(a), 0, Math.cos(a)]; return { p: [kc[0] + d[0] * r, kc[1] + y, kc[2] + d[2] * r], n: d, up: [0, 1, 0], tilt, s: 1, m1: 0, m2: 0 }; });
  const pA = pet(0.088, 0.064), pB = pet(0.074, 0.07), crown = merge(scatter(pA, ring(7, 0.046, -0.012, 17, 0)), scatter(pB, ring(7, 0.037, 0.004, 3, 0.5)));
  const base = S.torus(0.05, 0.0075, [kc[0], kc[1] - 0.014, kc[2]]).add(S.torus(0.045, 0.005, [kc[0], kc[1] - 0.003, kc[2]]), 0.002).add(S.tube([[-0.125, kc[1] + 0.018, kc[2] - 0.004], [0, kc[1] + 0.02, kc[2] - 0.004], [0.115, kc[1] + 0.018, kc[2] - 0.004]], [0.0032, 0.0036, 0.003])).add(S.union(0.003, S.sphere(0.0085, [0.12, kc[1] + 0.018, kc[2] - 0.004]), S.sphere(0.006, [0.131, kc[1] + 0.024, kc[2] - 0.004]), S.sphere(0.006, [0.131, kc[1] + 0.012, kc[2] - 0.004])), 0.002);
  const pearl = S.ellipsoid([0.021, 0.027, 0.021], [kc[0], kc[1] + 0.055, kc[2]]);
  // —— 袍：交领，领缘上一溜八卦
  const robe0 = e.robe({ w: 1.06 }), L1 = e.lapel(robe0, 1, 0.0075), L2 = e.lapel(robe0, -1, 0.0035), W1 = e.lapel(robe0, 1, 0.0055, 1.0), W2 = e.lapel(robe0, -1, 0.002, 1.0), inn = (f, d) => (a, b) => { const p = f(a, b * 0.45 - 0.2), t = sstep(0.0, 0.1, a) * 0; return [p[0], p[1] + t, p[2] + d]; };
  const band = merge([[L1, false], [L2, true]].map(([f, fl]) => sheet(f, { nu: 56, nv: 6, thick: 0.004, flip: fl })));
  const under = merge([[W1, false], [W2, true]].map(([f, fl]) => sheet(inn(f, -0.002), { nu: 56, nv: 4, thick: 0.003, flip: fl })));
  const slab = (x, y, a, b) => sheet((i, j) => [x + (i - 0.5) * a, y + (j - 0.5) * b, 0.0012], { nu: 1, nv: 1, thick: 0.0024 }), yao = (on, y) => (on ? [slab(0, y, 0.021, 0.0038)] : [slab(0.0062, y, 0.0086, 0.0038), slab(-0.0062, y, 0.0086, 0.0038)]);
  const gua = [7, 3, 5, 1, 0, 4, 2, 6].map((k) => merge([...yao(k & 4, 0.0064), ...yao(k & 2, 0), ...yao(k & 1, -0.0064)]));
  const place = (f, us, fl) => us.map((a) => { const p = f(a, 0.5), du = v3.sub(f(a + 0.01, 0.5), f(a - 0.01, 0.5)), dv = v3.sub(f(a, 0.7), f(a, 0.3)); let n = v3.norm(v3.cross(du, dv)); if (n[2] < 0 && a > 0.15) n = v3.mul(n, -1); return { p: v3.add(p, n, 0.0052), n, up: v3.mul(v3.norm(du), -1), s: 1.25, m1: 0, m2: 0 }; });
  const us = [0.33, 0.45, 0.57, 0.69, 0.81], trig = merge(scatter(gua, place(L1, us)), scatter(gua, place(L2, us.slice(0, 2))));
  const bc = [0, yN - 0.13 * H], onBack = (x, y, l) => { const p = robe0.hit([x, y, -0.4], [0, 0, 1]) || [x, y, -0.08], n = robe0.normal(p); return { p: v3.add(p, n, l), n }; };
  const bagua = scatter(gua, Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2, q = onBack(Math.sin(a) * 0.066, bc[1] + Math.cos(a) * 0.066, 0.0055); return { ...q, up: [Math.sin(a), Math.cos(a), 0], s: 1.75, m1: 1, m2: 0 }; }));
  const taiji = sheet((a, b) => { const an = a * Math.PI * 2, r = b * 0.038; return onBack(Math.sin(an) * r, bc[1] + Math.cos(an) * r, 0.0028).p; }, { nu: 48, nv: 14, thick: 0.0015 }), tjM = (x, y) => { const X = x / 0.038, Y = (y - bc[1]) / 0.038, r = Math.hypot(X, Y); if (r > 0.94) return 0; const u1 = Math.hypot(X, Y - 0.47), d1 = Math.hypot(X, Y + 0.47); if (u1 < 0.14) return 0; if (d1 < 0.14) return 1; return u1 < 0.47 ? 1 : d1 < 0.47 ? 0 : X > 0 ? 1 : 0; };
  const inner = S.tube([v3.mix(J.armL, J.foreL, 0.6), J.foreL, v3.mix(J.foreL, J.handL, 0.5), v3.add(J.handL, e.dir, -0.004)], [0.02 * H, 0.0225 * H, 0.0215 * H, 0.0185 * H]).sub(S.capsule(v3.mix(J.foreL, J.handL, 0.85), v3.add(J.handL, e.dir, 0.05), 0.014 * H, 0.016 * H), 0.002).mirrorX();
  const wy = yB, wr = e.waist(robe0, wy, 0.01), belt = S.tube(wr, [[0.0075, 0.02]], { closed: true, seg: 120, up: [0, 1, 0] }).stroke(wr.concat([wr[0]]).map(([x, y, z]) => [x * 1.06, y + 0.006, z * 1.06]), 0.003, -0.002, { taper: 0 }).add(S.union(0.004, S.ellipsoid([0.018, 0.014, 0.012], [0, wy, wr[0][2] + 0.008]), S.ellipsoid([0.02, 0.011, 0.009], [0.024, wy + 0.004, wr[0][2] + 0.006], [0, 0, 20]), S.ellipsoid([0.02, 0.011, 0.009], [-0.024, wy + 0.004, wr[0][2] + 0.006], [0, 0, -20])), 0.004);
  const vAlong = (y0, len) => (x, y, z) => [Math.atan2(x, z - 0.02) * 0.35 + 0.5, clamp((y0 - y) / len)], headS = e.head();
  return { H, joints: J, occluder: S.union(0, headS, robe0, hair), meta: { ...e.meta, waist: wr, beltY: wy, brow: h(0.272, 0.09, 0.2), stache: h(0.153, -0.4, 0.285), face: [[0, 0, 0], h(0, -0.36, 0.35), h(0, -0.24, 0.4), h(0, -0.13, 0.435), h(0, 0.02, 0.37), h(0, 0.16, 0.33), h(0, 0.32, 0.3), h(0, 0.5, 0.25), h(0, 0.66, 0.17), h(0, 1.0, 0.05)].slice(1) }, parts: {
    head: e.headPart(headS), ...e.eyes, ...e.mouth, hands: e.handPart(), boots: { sdf: e.boots(), voxel: 0.0025, tris: 2400, skin: { bones: B.legs }, m1: (x, y) => (y < 0.024 * H ? 1 : 0) },
    beard: { sdf: beard, voxel: 0.0015, tris: 5600, eps: 0.0009, skin: bSkin, uv: vAlong(R1, 0.4), ao: { dist: 0.03, self: true } },
    stache: { sdf: stache, voxel: 0.0011, tris: 2200, uv: vAlong(cy - 0.2 * u, 0.12), ao: { dist: 0.015, self: true }, skin: (x, y, z) => { const X = Math.abs(x) / u, w = sstep(0.0, 0.12, X) * 0.75; return { ['mouth' + (x > 0 ? 'L' : 'R')]: w, head: 1 - w }; } },
    brows: { sdf: brows, voxel: 0.001, tris: 2000, uv: (x, y, z) => [y * 30, clamp((Math.abs(x) / u - 0.05) / 0.25)], ao: { dist: 0.015, self: true }, skin: (x) => ({ ['brow' + (x > 0 ? 'L' : 'R')]: 1 }) },
    hair: { sdf: hair, voxel: 0.0016, tris: 4600, uv: (x, y, z) => { const X = x / u, Y = (y - cy) / u, Z = (z - cz) / u; return [Math.atan2(X, Z - kn[2]) * 0.7, clamp(0.4 - Y * 0.4)]; }, ao: { dist: 0.03 }, skin: 'head' },
    crown: { mesh: crown, skin: 'head', ao: { dist: 0.03, occluder: S.union(0, hair, base, pearl) }, m1: (x, y, z) => 0 }, crownbase: { sdf: base, voxel: 0.001, tris: 1800, skin: 'head' }, pearl: { sdf: pearl, voxel: 0.0015, tris: 400, skin: 'head', ao: { dist: 0.02 } },
    robe: { sdf: robe0, voxel: 0.0024, eps: 0.0018, tris: 5000, skin: { bones: [...B.torso.slice(0, 4), 'clavL', 'clavR', 'armL', 'armR'] } },
    band: { mesh: band, skin: { from: 'robe' }, ao: { dist: 0.03 } }, under: { mesh: under, skin: { from: 'robe' }, ao: { dist: 0.03 } }, trig: { mesh: trig, skin: { from: 'robe' }, ao: false },
    bagua: { mesh: bagua, skin: { from: 'robe' }, ao: false }, taiji: { mesh: taiji, skin: { from: 'robe' }, ao: false, m1: tjM },
    inner: { sdf: inner, voxel: 0.002, tris: 1800, skin: { bones: ['armL', 'armR', 'foreL', 'foreR', 'handL', 'handR'] } },
    belt: { sdf: belt, voxel: 0.0018, tris: 3000, skin: () => ({ hips: 0.35, spine: 0.65 }) },
  } };
};
