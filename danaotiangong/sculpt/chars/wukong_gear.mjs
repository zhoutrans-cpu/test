// 悟空的全身行头：紫金冠、官帽、桃核、金甲、战靴、布衣…… 都照 wukong_base.mjs 的粗胎外扩，蒙皮也从粗胎抄。
// 遮罩约定（见 src/cast/kit.js）：金属件 m1=亮金镶边 m2=珐琅/皮革嵌色；布件 m1=镶边 m2=第二色（里子）。
// 环境变量 GEAR_REF=1 时多导出一个 rough 部件，给实验台当替身试穿；定稿不带。
import { joints, rough, H, HD } from './wukong_base.mjs';
import * as sk from '../../src/lib/skeleton.js';
import * as S from '../lib/sdf.mjs';
import { B, scatter, meshOf, sheet, along, onSheet, tubeMesh, merge, polygonize, simplify, normals, skinPart } from '../lib/mesh.mjs';
const { v3, sstep } = S;
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i, n > 1 ? i / (n - 1) : 0));

export default ({ fast }) => {
  const J = joints(), R = rough(), REF = !!process.env.GEAR_REF;
  // —— 粗胎蒙一次皮，所有贴身件从它抄权重
  const ref = normals(simplify(polygonize(R.body, { voxel: 0.005 }), 7000), R.body, { eps: 0.002 }); skinPart(ref, { bones: B.body }, J, R.body, {});

  // ═══════════════════════ 凤翅紫金冠
  const skull = S.ellipsoid([HD * 0.4, HD * 0.43, HD * 0.42], [0, 1.3702, -0.0065]);
  const ringAt = (yf, yb, r, n = 40) => range(n, (i) => { const a = (i / n) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), y = yb + (yf - yb) * (0.5 + 0.5 * c), k = Math.sqrt(Math.max(0, 1 - ((y - 1.3702) / (HD * 0.43)) ** 2)); return [s * (HD * 0.4 * k + r), y, -0.0065 + c * (HD * 0.42 * k + r)]; });
  const band = S.union(0.002, S.tube(ringAt(1.451, 1.414, 0.015), [[0.0035, 0.0115]], { closed: true, seg: 120, up: [0, 1, 0] }), S.tube(ringAt(1.4615, 1.4245, 0.0155), 0.0034, { closed: true, seg: 120 }), S.tube(ringAt(1.4405, 1.4035, 0.017), 0.0034, { closed: true, seg: 120 }));
  // 如意云头：三朵云瓣，里低外高，两边各卷一道涡
  const disc = (x, y, r) => S.cylinder(r, 0.06, 0, [x, y, 0], [90, 0, 0]);
  const cloud2 = (s) => S.union(0.006 * s, disc(0, 0.026 * s, 0.021 * s), disc(0.029 * s, 0.001 * s, 0.0185 * s).mirrorX(), disc(0, -0.006 * s, 0.021 * s), S.extrude([[0, 0.074 * s], [0.012 * s, 0.05 * s], [0.017 * s, 0.03 * s], [-0.017 * s, 0.03 * s], [-0.012 * s, 0.05 * s]], 0.06, { smooth: false }));
  const slab = (z0, z1, r = 0) => S.box([0.3, 0.3, z1 - z0], r, [0, 0, (z0 + z1) / 2]);
  const plate = (s, t, rim) => { const c = cloud2(s); return c.round(-0.0012).inter(slab(0.0012, t - 0.0012)).round(0.0012).sub(c.round(-rim).inter(slab(t - 0.0022, t + 0.01)), 0.001); };
  const spiral = (cx, cy, r0, r1, a0, turns, z) => range(26, (i, u) => { const a = (a0 + turns * 360 * u) * Math.PI / 180, r = r0 + (r1 - r0) * Math.pow(u, 0.8); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]; });
  const plaque = S.union(0.0008,
    plate(1.44, 0.0045, 0.0042), plate(0.98, 0.006, 0.003).at(0, -0.001, 0.003),
    S.tube(spiral(0.0298, 0.0005, 0.0135, 0.0018, 100, -1.35, 0.0085), [0.0022, 0.0017, 0.0022]).mirrorX(),
    S.torus(0.0142, 0.0022, [0, 0.012, 0.0095], [90, 0, 0]), S.cylinder(0.0135, 0.008, 0.001, [0, 0.012, 0.007], [90, 0, 0]),
    ...range(8, (i) => { const a = (i / 8) * Math.PI * 2; return S.sphere(0.0019, [Math.cos(a) * 0.0176, 0.012 + Math.sin(a) * 0.0176, 0.0093]); }),
    S.tube([[0, 0.034, 0.008], [0, 0.05, 0.0085], [0, 0.07, 0.006], [0, 0.086, 0.002]], [0.0016, 0.003, 0.0022, 0.0008]),
  ).rot(0, 180, 0).rot(0, 0, 90).bend(0.119).rot(0, 0, -90).rot(0, 180, 0).scale(0.85).rot(-17, 0, 0).at(0, 1.4605, 0.1205); // 云头缩一成半、抬到箍上沿：下面要让出眉毛的地方
  // 凤翅：七根长羽扇开，羽尖往上卷；外面再压一层短羽，根部收成一个涡
  const wa = v3.norm([0.3, 0.95, -0.05]), wb0 = v3.norm([0.78, 0.02, -0.62]), wn = v3.norm(v3.cross(wb0, wa)), wb = v3.cross(wa, wn), sgn = v3.dot(wb, wb0) < 0 ? -1 : 1, root = [0.127, 1.446, 0.034], wp = (a, b, n = 0) => root.map((v, i) => v + wa[i] * a + wb[i] * b * sgn + wn[i] * n);
  // 每根羽：起势朝外，弯上去，羽尖再往外一挑
  const arc = (t0, t1, t2, L, off, n, m = 9, u0 = 0, u1 = 1) => { const P = []; let a = off[0], b = off[1]; const N = 48; for (let i = 0; i <= N; i++) { const u = i / N; P.push(wp(a, b, n + 0.05 * L * u * u)); const th = (u < 0.62 ? S.lerp(t0, t1, sstep(0, 0.62, u)) : S.lerp(t1, t2, sstep(0.62, 1, u))) * Math.PI / 180; a += Math.sin(th) * L / N; b += Math.cos(th) * L / N; } return range(m, (i, u) => P[Math.round(N * (u0 + (u1 - u0) * u))]); };
  const NF = 6, spec = (u) => [4 + 62 * u, 52 + 44 * u, 14 + 48 * u, 0.098 + 0.104 * Math.pow(u, 0.9), [0.004 + 0.008 * u, 0.012 * (1 - u) + 0.002]], spec2 = (u) => [10 + 52 * u, 50 + 40 * u, 24 + 40 * u, 0.056 + 0.05 * u, [0.006, 0.004]];
  const vane = ([t0, t1, t2, L, off], w, n) => S.tube(arc(t0, t1, t2, L, off, n), [[w * 0.5, 0.0022], [w * 0.85, 0.0028], [w, 0.0029], [w * 1.02, 0.0027], [w * 0.92, 0.0024], [w * 0.7, 0.002], [w * 0.42, 0.0016], [w * 0.06, 0.0007]], { seg: 28, up: wn });
  const quill = ([t0, t1, t2, L, off], n) => S.tube(arc(t0, t1, t2, L, off, n, 9, 0.05, 0.94), [0.0016, 0.0018, 0.0014, 0.0007], { seg: 24 });
  const nl = (i) => 0.0032 * (i % 2) - 0.0011 * i, wingV = S.union(0.0005, ...range(NF, (i, u) => vane(spec(u), 0.0135, nl(i))), ...range(NF, (i, u) => quill(spec(u), nl(i) + 0.003)), ...range(5, (i, u) => vane(spec2(u), 0.0112, 0.0068 + 0.0012 * (i % 2))), ...range(5, (i, u) => quill(spec2(u), 0.0098 + 0.0012 * (i % 2))), ...range(NF, (i, u) => quill(spec(u), nl(i) - 0.003)));
  const M3 = [wb[0] * sgn, wa[0], wn[0], wb[1] * sgn, wa[1], wn[1], wb[2] * sgn, wa[2], wn[2]];
  const boss = S.union(0.0008, S.cylinder(0.0205, 0.008, 0.002, [0, 0, 0.002], [90, 0, 0]), S.tube(spiral(0, 0, 0.0175, 0.003, 200, -1.7, 0.0075), [0.0028, 0.0022, 0.0034])).rot(M3).at(wp(0.002, 0.004, 0.006));
  const wing = S.union(0.0012, wingV, boss, S.capsule(wp(0, 0, -0.012), wp(0, 0, 0.004), 0.013)).mirrorX();
  // 束发小冠：莲瓣托着一颗圆顶，两支翎管
  const cc = [0, 1.484, -0.016], petals = range(10, (i) => { const a = (i / 10) * 360 + 18; return S.extrude([[0, 0.031], [0.0085, 0.022], [0.0148, 0.007], [0.0125, -0.01], [-0.0125, -0.01], [-0.0148, 0.007], [-0.0085, 0.022]], 0.0036, { smooth: true, round: 0.0012, curve: 0.03, curveY: -0.05 }).rot(24, 0, 0).at(0, 0.008, 0.0595).rot(0, a, 0); });
  const dome = S.lathe([[0, 0.088], [0.006, 0.084], [0.0085, 0.076], [0.0045, 0.069], [0.01, 0.065], [0.024, 0.058], [0.04, 0.043], [0.05, 0.022], [0.054, 0], [0.056, -0.012], [0, -0.014]], { smooth: false, round: 0.001 });
  const ribs = S.union(0, ...range(5, (i) => S.tube([[0, 0.0645, 0.011], [0, 0.0575, 0.0255], [0, 0.0425, 0.041], [0, 0.022, 0.0508]], [0.0018, 0.0024, 0.0026]).rot(0, i * 72 + 36, 0)));
  const pipeB = [0.027, 1.524, -0.036], pipeD = v3.norm([0.26, 0.93, -0.26]);
  const topc = S.union(0.001, dome, ribs, ...petals, S.torus(0.0575, 0.0036, [0, -0.005, 0])).rot(-4, 0, 0).at(cc);
  const pipes = S.union(0.001, S.capsule(pipeB, v3.add(pipeB, pipeD, 0.03), 0.0062), S.torus(0.0066, 0.0021, [0, 0, 0]).rot(S.basis ? [0, 0, 0] : [0, 0, 0]).rot(-15.6, 0, -15.6).at(v3.add(pipeB, pipeD, 0.032)), S.sphere(0.0105, v3.add(pipeB, pipeD, 0.004))).mirrorX();
  const strut = (az, y0, y1, off = 0.026) => { // 金梁架空一指：毛从底下穿过去，梁才不会半截埋在毛里
    const s = Math.sin(az), c = Math.cos(az); return S.tube(range(5, (i, u) => { const y = y0 + (y1 - y0) * u, k = Math.sqrt(Math.max(0, 1 - ((y - 1.3702) / (HD * 0.43)) ** 2)); return [s * (HD * 0.4 * k + off), y, -0.0065 + c * (HD * 0.42 * k + off)]; }), [[0.008, 0.0026], [0.006, 0.0026], [0.008, 0.0026]], { up: [s, 0.6, c] }); };
  const crownSeat = S.torus(0.083, 0.0052, [0, 0, 0]).add(S.torus(0.0755, 0.0036, [0, 0.0065, 0]), 0.002).rot(-5, 0, 0).at(0, 1.4685, -0.014); // 冠座：小冠底下大一圈的金环，把小冠和箍连成一顶
  const guan = S.union(0.0015, band, plaque, wing, topc, pipes, crownSeat, strut(0, 1.456, 1.47), strut(0.95, 1.446, 1.47), strut(-0.95, 1.446, 1.47), strut(Math.PI * 0.8, 1.424, 1.468), strut(-Math.PI * 0.8, 1.424, 1.468));
  const pearl = v3.add([0, 1.4605, 0.1205], [0, 0.0102 * Math.cos(0.297) + 0.011 * Math.sin(0.297), 0.011 * Math.cos(0.297) - 0.0102 * Math.sin(0.297)]);

  // ═══════════════════════ 桃核
  const he = S.ellipsoid([0.0098, 0.0135, 0.0072]).add(S.cone(0.004, 0.0006, 0.008, 0.0004, [0, 0.0145, 0]), 0.004).displace((x, y, z) => { const n = S.noise(x * 420, y * 260, z * 420), m = S.noise(x * 900 + 7, y * 500, z * 900); return -0.0016 * Math.pow(1 - Math.abs(n), 5) - 0.0008 * Math.pow(1 - Math.abs(m), 4); }, 0.002).stroke([[0, 0.013, 0.004], [0.0005, 0, 0.0085], [0, -0.012, 0.004]], 0.0015, -0.001, { sharp: true });

  const OCC = S.union(0, R.body, guan);
  const parts = {
    ...(REF ? { rough: { sdf: R.body, voxel: 0.005, tris: 9000, ao: false, skin: { bones: B.body } } } : {}),
    guan: { sdf: guan, voxel: 0.00085, eps: 0.0005, tris: 8800, nw: 0.03, skin: 'head', ao: { occluder: guan, dist: 0.03 }, m1: (x, y, z) => 0, m2: (x, y, z) => { const dx = x, dz = z - cc[2], r = Math.hypot(dx, dz); return y > 1.484 && y < 1.548 && r < 0.054 && r > 0.014 && dome.rot(-4, 0, 0).at(cc).d([x, y, z]) < 0.0006 ? 1 : 0; } },
    zhu: { sdf: S.sphere(0.0128, pearl), voxel: 0.0012, tris: 420, skin: 'head', ao: false },
    he: { sdf: he, voxel: 0.0005, tris: 1200, skin: 'head', ao: false },
  };

  // 散列会撞格（左手撞上右手），所以按真实距离再滤一遍。
  // 从粗胎抄权重（按 3 厘米格子找最近六点反距离加权）；at() 可给刚性小件指定一个取样点
  const cell = 0.03, grid = new Map(), key = (a, b, c) => a * 73856093 ^ b * 19349663 ^ c * 83492791; for (let i = 0; i < ref.pos.length / 3; i++) { const k = key(Math.floor(ref.pos[i * 3] / cell), Math.floor(ref.pos[i * 3 + 1] / cell), Math.floor(ref.pos[i * 3 + 2] / cell)); (grid.get(k) || grid.set(k, []).get(k)).push(i); }
  const NAMES = Object.keys(J), IDX = {}; { const { INDEX } = sk; for (const b of NAMES) IDX[INDEX[b]] = b; }
  const skinOf = (x, y, z) => { const c = [x, y, z].map((v) => Math.floor(v / cell)); let L = []; for (let r = 1; r < 14 && L.length < 6; r++) { L = []; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) for (let d = -r; d <= r; d++) for (const j of grid.get(key(c[0] + a, c[1] + b, c[2] + d)) || []) { const q = (ref.pos[j * 3] - x) ** 2 + (ref.pos[j * 3 + 1] - y) ** 2 + (ref.pos[j * 3 + 2] - z) ** 2; if (q < ((r + 1) * cell * 1.75) ** 2) L.push([q, j]); } } L.sort((a, b) => a[0] - b[0]); const o = {}; let s = 0; for (const [d, j] of L.slice(0, 6)) { const w = 1 / (d + 1e-5); for (let q = 0; q < 4; q++) { const k = ref.sw[j * 4 + q]; if (k) { const b = IDX[ref.si[j * 4 + q]]; o[b] = (o[b] || 0) + w * k; s += w * k; } } } for (const b in o) o[b] /= s; return o; };
  const at = (p) => { const w = skinOf(...p); return () => w; };

  // ═══════════════════════ 甲：锁子内衬 + 整块胸背甲 + 护心镜 + 兽头吞肩 + 披膊 + 护腕 + 兽头带扣
  const armD = v3.norm(v3.sub(J.foreL, J.armL)), foreD = v3.norm(v3.sub(J.handL, J.foreL)), trunk = S.union(0.03, R.torso, R.arm.mirrorX());
  const mail = trunk.round(0.0105).inter(S.union(0.01, S.box([0.4, 0.385, 0.4], 0, [0, 0.9445, 0]).inter(S.box([0.36, 1, 1], 0, [0, 0.9, 0])), S.capsule(v3.add(J.armL, armD, -0.03), v3.add(J.armL, armD, 0.04), 0.072).mirrorX()), 0.003);
  const outF = [[0, 1.078], [0.026, 1.09], [0.045, 1.118], [0.088, 1.122], [0.098, 1.085], [0.103, 1.045], [0.124, 1.0], [0.127, 0.965], [0.1, 0.925], [0.05, 0.897], [0, 0.872]], outB = [[0, 1.108], [0.04, 1.122], [0.092, 1.122], [0.1, 1.08], [0.108, 1.04], [0.124, 1.0], [0.127, 0.965], [0.1, 0.93], [0.05, 0.91], [0, 0.9]];
  const sym = (h) => [...h, ...h.slice(1, -1).reverse().map((p) => [-p[0], p[1]])], half = (o, z) => S.extrude(sym(o), 0.4, { smooth: false }).at(0, 0, z), OF = half(outF, 0.2), OB = half(outB, -0.215);
  const slabOn = (o, t0, t1, inset, k) => R.torso.round(t1).inter(inset ? o.sub(o.round(-inset)) : o, k).sub(R.torso.round(t0), 0.001);
  const T = (pts, r, lift, body, o = {}) => S.tube(pts.map((p) => body.snap(p, lift)), r, o); // 沿表面走的浮雕线
  const cuir = R.torso.round(0.0185), vol = (cx, cy, r, a0, turns, dir, z, rr = 0.0021) => T(range(22, (i, u) => { const a = (a0 + turns * 360 * u) * Math.PI / 180, q = r * Math.pow(1 - u, 0.8) + 0.0015; return [cx + Math.cos(a) * q * dir, cy + Math.sin(a) * q, z]; }), [rr, rr * 0.8, rr * 1.2], 0.0002, cuir);
  const mirror = (r) => S.lathe([[0, 0.0135], [0.4, 0.0128], [0.7, 0.0095], [0.76, 0.0082], [0.78, 0.0118], [0.86, 0.013], [0.94, 0.0118], [0.98, 0.006], [1.02, 0.0], [1.02, -0.012], [0, -0.012]].map((q) => [q[0] * r, q[1]]), { round: 0.0006 }).add(S.union(0, ...range(20, (i) => S.sphere(r * 0.07, [Math.cos(i / 20 * 6.2832) * r * 0.68, 0.0105, Math.sin(i / 20 * 6.2832) * r * 0.68]))), 0.0006).rot(90, 0, 0);
  const mF = R.torso.hit([0, 1.0, 0.6], [0, 0, -1]), mB = R.torso.hit([0, 1.02, -0.6], [0, 0, 1]);
  const petalsM = (r) => S.union(0.0008, ...range(8, (i) => S.extrude([[0, r * 0.62], [r * 0.3, r * 0.2], [r * 0.34, -r * 0.1], [-r * 0.34, -r * 0.1], [-r * 0.3, r * 0.2]], 0.006, { smooth: true, round: 0.0015, dome: 0.002 }).at(0, r * 0.92, 0).rot(0, 0, i * 45 + 22.5)));
  const front = S.union(0.001, slabOn(OF, 0.006, 0.0185, 0, 0.002), slabOn(OF, 0.012, 0.0232, 0.0085, 0.0022),
    mirror(0.05).add(petalsM(0.05), 0.001).rot(-4, 0, 0).at(0, 1.0, mF[2] + 0.0205),
    vol(0.066, 1.066, 0.02, 200, -1.5, 1, 0.09).mirrorX(), vol(0.086, 0.972, 0.017, 100, 1.4, 1, 0.09).mirrorX(), T([[0.052, 1.085, 0.09], [0.07, 1.098, 0.08], [0.085, 1.09, 0.08]], [0.0012, 0.0022, 0.0008], 0.0004, cuir).mirrorX(),
    vol(0.034, 0.922, 0.0135, 60, 1.35, 1, 0.09).mirrorX(), T([[0, 0.94, 0.1], [0, 0.915, 0.1], [0, 0.89, 0.1]], [0.0014, 0.0034, 0.001], 0.0006, cuir));
  const backP = S.union(0.001, slabOn(OB, 0.006, 0.0185, 0, 0.002), slabOn(OB, 0.012, 0.0232, 0.0085, 0.0022), mirror(0.036).add(petalsM(0.036), 0.001).rot(0, 180, 0).at(0, 1.02, mB[2] - 0.0165), vol(0.07, 1.075, 0.018, 200, -1.5, 1, -0.12).mirrorX(), vol(0.08, 0.965, 0.018, 100, 1.4, 1, -0.12).mirrorX(), T([[0, 0.965, -0.12], [0, 0.94, -0.12], [0, 0.912, -0.12]], [0.0014, 0.0034, 0.001], 0.0006, cuir));
  const ringT = (y, r, w, t) => S.tube(range(28, (i) => { const a = (i / 28) * Math.PI * 2; return R.torso.round(r).hit([Math.sin(a) * 0.5, y, Math.cos(a) * 0.5], [-Math.sin(a), 0, -Math.cos(a)]); }), [[t, w]], { closed: true, seg: 90, up: [0, 1, 0] });
  const straps = S.union(0.001, ringT(0.952, 0.014, 0.009, 0.003), ringT(0.905, 0.0135, 0.006, 0.0025));
  // 兽头（局部：脸朝 +Z，口朝 -Y，半宽 = 1）
  const tri = (x, y, z, h, r) => S.capsule([x, y, z], [x * 0.96, y - h, z + 0.06], r, 0.02);
  const beastU = (() => {
    let b = S.union(0.3, S.ellipsoid([0.86, 0.8, 0.5], [0, 0.05, 0]), S.sphere(0.32, [0.55, -0.08, 0.34]).mirrorX(), S.ellipsoid([0.34, 0.3, 0.36], [0, -0.02, 0.5]));
    b = b.sub(S.ellipsoid([0.52, 0.34, 0.5], [0, -0.62, 0.45]), 0.08).push2([0.36, 0.2, 0.55], [0.24, 0.2, 0.3], -0.14);
    b = b.add(S.union(0.05, S.tube([[0.07, 0.16, 0.72], [0.26, 0.4, 0.66], [0.58, 0.44, 0.46], [0.86, 0.66, 0.2], [0.8, 0.86, 0.14]], [0.09, 0.15, 0.13, 0.09, 0.05]).mirrorX(), S.ellipsoid([0.24, 0.16, 0.2], [0, -0.02, 0.8]), S.sphere(0.12, [0.17, -0.06, 0.74]).mirrorX(), S.tube([[0, -0.24, 0.84], [0.3, -0.36, 0.76], [0.6, -0.3, 0.52], [0.78, -0.08, 0.3]], [0.1, 0.11, 0.1, 0.05]).mirrorX(0.05)), 0.05);
    b = b.add(S.sphere(0.155, [0.35, 0.19, 0.52]).mirrorX(), 0.012).sub(S.sphere(0.05, [0.36, 0.17, 0.69]).mirrorX(), 0.01).sub(S.sphere(0.055, [0.1, -0.1, 0.94]).mirrorX(), 0.03);
    b = b.add(S.union(0.01, tri(0.44, -0.36, 0.62, 0.42, 0.095).mirrorX(), tri(0.16, -0.36, 0.78, 0.17, 0.07).mirrorX()), 0.02);
    const sp = (x, y, z, r, d) => S.sphere(r, [x, y, z]).add(S.tube(range(18, (i, u) => { const a = u * 8.5 * d, q = r * (0.92 - 0.8 * u); return [x + Math.cos(a) * q, y + Math.sin(a) * q, z + r * (0.55 + 0.55 * u)]; }), [r * 0.2, r * 0.17, r * 0.26]), r * 0.12);
    b = b.add(S.union(0.03, sp(0, 0.82, 0.16, 0.24, 1), sp(0.42, 0.86, 0.06, 0.22, 1).mirrorX(), sp(0.82, 0.32, 0.12, 0.2, 1).mirrorX(), sp(0.94, -0.1, 0.08, 0.21, 1).mirrorX(), sp(0.88, -0.48, 0.1, 0.18, 1).mirrorX()), 0.05);
    return b.add(S.tube([[0, 0.3, 0.6], [0, 0.55, 0.52], [0, 0.72, 0.36]], [0.05, 0.1, 0.04]), 0.04);
  })();
  const beast = (s, m9, p) => beastU.scale(s).rot(m9).at(p), cols = (x, y, z) => [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
  // 肩：局部 Y = 沿臂往上，Z = 朝外略偏前
  const pY = v3.mul(armD, -1), n0 = v3.norm([-armD[1], armD[0], 0.34]), pZ = v3.norm(v3.add(n0, pY, -v3.dot(n0, pY))), pX = v3.cross(pY, pZ), MP = cols(pX, pY, pZ);
  const cap = S.ellipsoid([0.07, 0.066, 0.07]).sub(S.ellipsoid([0.0625, 0.0585, 0.0625])).inter(S.plane([0, -0.55, -1], 0.028), 0.002);
  const lame = (r0, r1, h, w) => { const L = S.lathe([[r0 - 0.004, h / 2], [r0, h / 2], [r1, -h / 2], [r1 - 0.004, -h / 2]], { round: 0.0008 }).add(S.torus(r1, 0.0031, [0, -h / 2, 0]), 0.001); return L.inter(S.plane([0, 0, -1], w), 0.002); };
  const pbL = [[0.0585, 0.071, 0.05, -0.022], [0.0585, 0.07, 0.048, -0.056], [0.056, 0.066, 0.046, -0.088]];
  const pau = S.union(0.0012, cap, beast(0.046, [1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0.012, 0.044]), ...pbL.map(([a, b, h, y]) => lame(a, b, h, 0.026).at(0, y, 0)));
  const jianL = pau.rot(MP).at(J.armL), toP = (x, y, z) => { const p = v3.sub([Math.abs(x), y, z], J.armL); return [v3.dot(p, pX), v3.dot(p, pY), v3.dot(p, pZ)]; };
  const lameM2 = (x, y, z) => { const [a, b, c] = toP(x, y, z), r = Math.hypot(a, c); for (const [r0, r1, h, y0] of pbL) { const t = (y0 + h / 2 - b) / h; if (t > 0.02 && t < 0.86) { const rr = r0 + (r1 - r0) * t; if (Math.abs(r - rr) < 0.0016 && c > -0.017) return 1; } } return 0; };
  // 护腕：前臂上的一节，两头金箍，面上卷云
  const fY = v3.mul(foreD, -1), f0 = v3.norm([-foreD[1], foreD[0], 0.15]), fZ = v3.norm(v3.add(f0, fY, -v3.dot(f0, fY))), fX = v3.cross(fY, fZ), MF = cols(fX, fY, fZ), foreL = v3.len(v3.sub(J.handL, J.foreL));
  const wb2 = S.lathe([[0.0452, -0.078], [0.0492, -0.078], [0.0475, -0.1], [0.0445, -0.13], [0.0385, -0.185], [0.0338, -0.236], [0.0298, -0.236], [0.0335, -0.185], [0.0405, -0.13], [0.0435, -0.1]], { round: 0.0006 });
  const wristV = (y, a0, r, turns) => S.tube(range(20, (i, u) => { const a = (a0 + turns * 360 * u) * Math.PI / 180, q = r * Math.pow(1 - u, 0.8) + 0.0015, th = Math.cos(a) * q / 0.047, yy = y + Math.sin(a) * q, R0 = S.lerp(0.0545, 0.0372, sstep(-0.05, -0.236, yy)); return [Math.sin(th) * (R0 + 0.0008), yy, Math.cos(th) * (R0 + 0.0008)]; }), [0.0018, 0.0015, 0.0022]);
  const wrist = S.union(0.0008, wb2, S.torus(0.0486, 0.004, [0, -0.08, 0]), S.torus(0.0341, 0.0038, [0, -0.234, 0]), S.torus(0.0425, 0.0024, [0, -0.155, 0]), S.torus(0.0415, 0.0024, [0, -0.163, 0]), wristV(-0.122, 40, 0.018, 1.5), wristV(-0.2, 40, 0.014, 1.3), S.extrude([[0, 0.034], [0.017, 0.008], [0.02, -0.012], [-0.02, -0.012], [-0.017, 0.008]], 0.006, { smooth: true, round: 0.0016, curve: 0.05 }).scale(0.85).rot(10, 0, 0).at(0, -0.072, 0.0492)).rot(MF).at(J.foreL);
  const toF = (x, y, z) => { const p = v3.sub([Math.abs(x), y, z], J.foreL); return [v3.dot(p, fX), v3.dot(p, fY), v3.dot(p, fZ)]; };
  const wristM2 = (x, y, z) => { const [a, b, c] = toF(x, y, z), r = Math.hypot(a, c); if (b > -0.086 || b < -0.228 || Math.abs(b + 0.159) < 0.0075) return 0; const pf = [[-0.078, 0.0492], [-0.1, 0.0475], [-0.13, 0.0445], [-0.185, 0.0385], [-0.236, 0.0338]]; let k = 0; while (k < 3 && b < pf[k + 1][0]) k++; const t = (b - pf[k][0]) / (pf[k + 1][0] - pf[k][0]), rr = pf[k][1] + (pf[k + 1][1] - pf[k][1]) * t; return r < rr + 0.0011 ? 1 : 0; };
  const BK = [0, 0.776, 0.1205], buckle = S.union(0.001, S.cylinder(0.033, 0.008, 0.002, [0, 0, 0], [90, 0, 0]).scale([1.2, 1, 1]), beast(0.029, [1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0.002, 0.005]), S.torus(0.033, 0.0032, [0, 0, 0.002], [90, 0, 0]).scale([1.2, 1, 1])).rot(-4, 0, 0).at(BK);
  const jinS = S.union(0, front, backP, straps, wrist.mirrorX(), buckle);
  const torR = R.torso.compile(); torR.all(); const dT = (x, y, z) => torR.f(x, y, z);
  const strapM = (x, y, z) => (Math.abs(y - 0.952) < 0.0085 || Math.abs(y - 0.905) < 0.0058) && Math.abs(dT(x, y, z) - 0.0165) < 0.0013 && OF.d([x, y, z]) > 0.001 && OB.d([x, y, z]) > 0.001 ? 1 : 0;

  // ═══════════════════════ 朱红束腰与围巾
  const oval = (rx, rz, y, n = 24, f = () => [0, 0]) => range(n, (i) => { const a = (i / n) * Math.PI * 2, [dr, dy] = f(a); return [Math.sin(a) * (rx + dr), y + dy, Math.cos(a) * (rz + dr) - 0.003]; });
  const wob = (k, p) => (a) => [0.0015 * Math.sin(a * 3 + p), k * Math.sin(a * 2 + p) + 0.002 * Math.sin(a * 5 + p * 2)];
  const sash = S.union(0.003, S.tube(oval(0.1225, 0.1165, 0.79, 24, wob(0.003, 0.4)), [[0.0062, 0.0115]], { closed: true, seg: 100, up: [0, 1, 0] }), S.tube(oval(0.1245, 0.1185, 0.774, 24, wob(0.0035, 2.2)), [[0.0066, 0.012]], { closed: true, seg: 100, up: [0, 1, 0] }), S.tube(oval(0.1225, 0.1165, 0.757, 24, wob(0.003, 4)), [[0.0058, 0.0105]], { closed: true, seg: 100, up: [0, 1, 0] }));
  const kn = [0.083, 0.772, 0.096], knot = S.union(0.004, S.ellipsoid([0.0135, 0.015, 0.012], kn), S.tube([kn, v3.add(kn, [0.018, 0.016, 0.004]), v3.add(kn, [0.034, 0.008, 0.002]), v3.add(kn, [0.026, -0.008, 0.004]), kn], [[0.006, 0.005], [0.0095, 0.004], [0.01, 0.004], [0.008, 0.004], [0.005, 0.004]], { up: [0.4, 0.2, 1] }), S.tube([kn, v3.add(kn, [-0.012, 0.018, 0.008]), v3.add(kn, [-0.03, 0.013, 0.012]), v3.add(kn, [-0.024, -0.007, 0.011]), kn], [[0.006, 0.005], [0.0088, 0.004], [0.009, 0.004], [0.007, 0.004], [0.005, 0.004]], { up: [-0.2, 0.2, 1] }));
  const dai = S.union(0.002, sash, knot).displace((x, y, z) => { const a = Math.atan2(x, z); return 0.0011 * Math.sin(y * 520 + 2.2 * Math.sin(a * 3) + 2 * S.noise(x * 14, y * 14, z * 14)); }, 0.0016);
  const loop = (r, y0, fz, dy, n = 26) => range(n, (i) => { const a = (i / n) * Math.PI * 2, c = Math.cos(a), f = Math.max(0, c); return [Math.sin(a) * (r + 0.004 * Math.sin(a * 2 + 1)), y0 - dy * Math.pow(f, 1.6) + 0.004 * Math.sin(a * 3), c * (r * 0.96) + fz * Math.pow(f, 1.4) - 0.012]; });
  const jz = S.union(0.006, S.tube(loop(0.0745, 1.181, 0.006, 0.026), [[0.0165, 0.025]], { closed: true, seg: 110, up: [0, 1, 0] }), S.tube(loop(0.083, 1.15, 0.018, 0.042), [[0.0175, 0.0215]], { closed: true, seg: 110, up: [0, 1, 0] }), S.tube(loop(0.09, 1.138, 0.03, 0.068).map((p) => [p[0] * 0.98 + 0.004, p[1], p[2]]), [[0.0125, 0.0195]], { closed: true, seg: 110, up: [0, 1, 0] }),
    S.ellipsoid([0.024, 0.021, 0.018], [0, 1.146, -0.112]), S.tube([[0, 1.146, -0.112], [0.026, 1.148, -0.116], [0.036, 1.12, -0.122]], [[0.01, 0.008], [0.018, 0.007], [0.026, 0.004]], { up: [0, 0, 1] }).mirrorX(0.004))
    .displace((x, y, z) => { const a = Math.atan2(x, z + 0.012), n = S.noise(x * 11, y * 11, z * 11); return 0.0026 * Math.sin(y * 300 + a * 2.2 + 3.4 * n) * (0.6 + 0.4 * S.noise(x * 30 + 4, y * 9, z * 30)); }, 0.0035);

  // ═══════════════════════ 束腿裤与步云履
  const Lp = (b, c, t) => v3.mix(J[b], J[c], t), pant = S.tube([v3.add(J.legL, [-0.012, 0.03, 0]), Lp('legL', 'shinL', 0.25), Lp('legL', 'shinL', 0.6), Lp('legL', 'shinL', 0.95), Lp('shinL', 'footL', 0.18), Lp('shinL', 'footL', 0.36), Lp('shinL', 'footL', 0.46), Lp('shinL', 'footL', 0.62), Lp('shinL', 'footL', 0.9)], [0.076, 0.084, 0.08, 0.069, 0.066, 0.058, 0.0415, 0.034, 0.028], { seg: 60 });
  const seat = R.torso.round(0.0125).inter(S.box([0.4, 0.16, 0.4], 0, [0, 0.705, 0]), 0.002), wrapY = [J.shinL[1] - 0.112, 0.17];
  let ku = S.union(0.02, seat, pant.mirrorX(0.02));
  const yk = J.shinL[1]; ku = ku.stroke2([[0.13, yk + 0.05, 0.05], [0.09, yk + 0.02, 0.08], [0.045, yk + 0.045, 0.05]], 0.013, -0.006, { sharp: true }).stroke2([[0.14, yk - 0.02, -0.03], [0.09, yk + 0.0, -0.06], [0.04, yk - 0.015, -0.03]], 0.014, -0.007, { sharp: true }).stroke2([[0.13, yk - 0.05, 0.05], [0.09, yk - 0.035, 0.085], [0.05, yk - 0.06, 0.06]], 0.012, -0.005, { sharp: true }).stroke2([[0.03, 0.64, 0.06], [0.08, 0.6, 0.08], [0.14, 0.61, 0.04]], 0.015, -0.006, { sharp: true });
  ku = ku.displace((x, y, z) => { const c = Math.abs(x) - 0.094, a = Math.atan2(c, z), g = sstep(yk - 0.03, yk - 0.095, y) * sstep(yk - 0.135, yk - 0.108, y), w = sstep(yk - 0.112, yk - 0.12, y); return 0.0045 * g * Math.sin(a * 15 + 3 * S.noise(c * 20, y * 12, z * 20)) + 0.004 * (1 - w) * S.noise(x * 17, y * 11, z * 17) + w * 0.0016 * Math.sin((y + 0.012 * Math.sin(a)) * 330); }, 0.008);
  ku = S.union(0.002, ku, S.torus(0.0445, 0.0055, [0.0935, yk - 0.113, 0.0035], [2, 0, -1]).mirrorX(), S.torus(0.0435, 0.0045, [0.0938, yk - 0.123, 0.003], [2, 0, -1]).mirrorX());
  const fx = J.footL[0], fz0 = J.footL[2], shaft = S.lathe([[0.05, 0.175], [0.0525, 0.172], [0.0495, 0.12], [0.0445, 0.07], [0.047, 0.03], [0, 0.03], [0, 0.12], [0.0445, 0.15], [0.0465, 0.175]], { round: 0.001 }).rot(-3, 0, 0).at(fx, 0, fz0 + 0.004);
  const vamp = S.union(0.02, S.tube([[fx - 0.001, 0.04, fz0 - 0.034], [fx, 0.044, fz0 + 0.03], [fx + 0.006, 0.036, fz0 + 0.085], [fx + 0.01, 0.034, fz0 + 0.14]], [[0.037, 0.034], [0.041, 0.037], [0.048, 0.03], [0.036, 0.026]], { up: [0, 1, 0] }), S.sphere(0.04, [fx, 0.065, fz0 + 0.004]));
  const toe = S.tube([[fx + 0.009, 0.04, fz0 + 0.14], [fx + 0.011, 0.045, fz0 + 0.172], [fx + 0.012, 0.06, fz0 + 0.186], [fx + 0.012, 0.075, fz0 + 0.181], [fx + 0.012, 0.074, fz0 + 0.168], [fx + 0.012, 0.066, fz0 + 0.17]], [[0.032, 0.022], [0.026, 0.016], [0.02, 0.0115], [0.0165, 0.009], [0.014, 0.0075], [0.011, 0.007]], { up: [0, 1, 0.3], seg: 40 });
  const sole = S.extrude([[-0.036, -0.045], [0, -0.072], [0.036, -0.045], [0.04, 0.02], [0.056, 0.085], [0.05, 0.135], [0.02, 0.168], [-0.012, 0.162], [-0.034, 0.125], [-0.043, 0.07], [-0.036, 0.02]].map(([a, b]) => [a, -b]), 0.02, { smooth: true, round: 0.004 }).rot(-90, 0, 0).at(fx, 0.0105, fz0);
  const top2 = S.torus(0.0505, 0.0044, [fx, 0.173, fz0 - 0.005], [-3, 0, 0]), cldS = (x, y, z, r, d) => S.tube(range(16, (i, u) => { const a = u * 8 * d + 1, q = r * (1 - 0.85 * u); return [x + 0.002 * Math.cos(a), y + Math.sin(a) * q, z + Math.cos(a) * q]; }), [0.0026, 0.002, 0.003]);
  let bootL = S.union(0.006, shaft, vamp).add(toe, 0.012).inter(S.plane([0, -1, 0], -0.01), 0.003); bootL = S.union(0.0015, bootL, sole, top2);
  const bootB = S.union(0.004, shaft, vamp); const cl3 = [[0.05, 0.052, 0.062, 0.016, 1], [0.05, 0.05, 0.03, 0.012, -1], [-0.045, 0.05, 0.06, 0.014, 1], [0.05, 0.12, 0.004, 0.017, 1]].map(([x, y, z, r, d]) => S.tube(range(18, (i, u) => { const a = u * 8 * d + 1, q = r * (1 - 0.85 * u); return bootB.snap([fx + x, y + Math.sin(a) * q, fz0 + z + Math.cos(a) * q], 0.0003); }), [0.0026, 0.0019, 0.003]));
  const seamB = S.tube([[fx + 0.0, 0.09, fz0 + 0.06], [fx + 0.004, 0.075, fz0 + 0.09], [fx + 0.008, 0.066, fz0 + 0.13]].map((p) => bootB.snap(p, 0.0004)), [0.003, 0.0036, 0.003]);
  bootL = S.union(0.001, bootL, ...cl3, seamB); const goldB = S.union(0, ...cl3, seamB, top2);

  // 顺着各自的造型算遮蔽，免得布衣时还带着甲的影子
  const OCD = S.union(0, R.torso, R.arm.mirrorX(), R.leg.mirrorX(), front, backP, jianL.mirrorX(), dai, jz, ku, bootL.mirrorX()), AOD = { occluder: OCD, dist: 0.07 };
  const side = (l, r) => (x) => ({ [x > 0 ? l : r]: 1 });
  const jinSkin = (x, y, z) => (Math.abs(x) > 0.2 ? { [x > 0 ? 'foreL' : 'foreR']: 1 } : y < 0.83 ? bkW : y < 0.925 && dT(x, y, z) < 0.017 ? skinOf(x, y, z) : { chest: 1 }), bkW = skinOf(...BK);
  Object.assign(parts, {
    jia: { sdf: mail, voxel: 0.0032, tris: 2400, skin: skinOf, ao: AOD },
    jin: { sdf: jinS, voxel: 0.0013, eps: 0.0007, tris: 8800, nw: 0.03, skin: jinSkin, ao: { occluder: OCD, dist: 0.035 }, m1: 0, m2: (x, y, z) => (Math.abs(x) > 0.2 ? wristM2(x, y, z) : strapM(x, y, z)) },
    jian: { sdf: jianL.mirrorX(), voxel: 0.0013, eps: 0.0007, tris: 6400, nw: 0.03, skin: side('armL', 'armR'), ao: { occluder: OCD, dist: 0.035 }, m2: lameM2 },
    dai: { sdf: dai, voxel: 0.0022, tris: 2400, skin: skinOf, ao: AOD },
    jinzi: { sdf: jz, voxel: 0.0024, eps: 0.002, tris: 3300, skin: skinOf, ao: AOD },
    ku: { sdf: ku, voxel: 0.003, eps: 0.0018, tris: 3600, skin: skinOf, ao: AOD, m2: (x, y, z) => (y < yk - 0.108 ? 1 : 0) },
    lv: { sdf: bootL.mirrorX(), voxel: 0.0018, eps: 0.001, tris: 3700, skin: skinOf, ao: { occluder: OCD, dist: 0.05 }, m1: (x, y, z) => (goldB.d([Math.abs(x), y, z]) < 0.0009 ? 1 : 0), m2: (x, y, z) => (y < 0.0215 ? 1 : 0) },
  });

  // ═══════════════════════ 初生的石猴：藤叶短裙、草绳
  const rnd = S.rng(7), leaf = (L, W, fold, droop) => sheet((u, v) => { const x = (u - 0.5) * 2, w = W * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + 0.94 * Math.pow(v, 0.72))), 0.8) * (1 + 0.1 * Math.sin(v * 22 + u * 3)); return [x * w, -v * L, Math.abs(x) * fold * w + droop * v * v - 0.25 * droop * v]; }, { nu: 4, nv: 7, flip: true });
  const leaves = [leaf(0.125, 0.027, 0.35, 0.03), leaf(0.14, 0.022, 0.5, 0.012), leaf(0.105, 0.031, 0.25, 0.04), leaf(0.13, 0.024, -0.3, 0.02)];
  const row = (n, y, rx, s0, lift, tilt) => range(n, (i) => { const a = ((i + 0.6 * (rnd() - 0.5)) / n) * Math.PI * 2 + y * 40, sx = Math.sin(a), cz = Math.cos(a); return { p: [sx * (rx + lift), y + 0.012 * (rnd() - 0.5), cz * (rx + lift) * 0.92 - 0.003], n: [sx, 0.05, cz], up: [0.35 * (rnd() - 0.5), 1, 0.35 * (rnd() - 0.5)], s: s0 * (0.9 + 0.4 * rnd()), tilt: -(tilt + 21 * sx * sx + 8 * (rnd() - 0.5)), roll: 22 * (rnd() - 0.5), m2: rnd() < 0.16 ? 1 : 0.2, m1: 0 }; });
  const twine = (P, r, turns, k, n, rr = r * 0.62) => S.tube(range(n, (i) => { const u = i / n, F = P(u), a = u * turns * Math.PI * 2 + (k * Math.PI * 2) / 3; const G = P((u + 0.002) % 1), t = v3.norm(v3.sub(G, F)), b = v3.norm(v3.cross(t, [0, 1, 0.01])), c = v3.cross(b, t); return v3.add(v3.add(F, b, Math.cos(a) * r * 0.7), c, Math.sin(a) * r * 0.7); }), rr, { closed: true, seg: 300 });
  const along = (pts) => (u) => { const n = pts.length, x = (((u % 1) + 1) % 1) * n, i = Math.floor(x), f = x - i, g = f * f * (3 - 2 * f); return v3.mix(pts[i % n], pts[(i + 1) % n], f * 0.5 + g * 0.5); };
  const waistP = along(range(48, (i) => { const a = (i / 48) * Math.PI * 2; return R.torso.snap([Math.sin(a) * 0.12, 0.782 + 0.004 * Math.sin(a * 3), Math.cos(a) * 0.11], 0.026); })), neckP = along(range(48, (i) => { const a = (i / 48) * Math.PI * 2, c = Math.max(0, Math.cos(a)); return R.torso.snap([Math.sin(a) * 0.092, 1.158 - 0.062 * Math.pow(c, 1.4) + 0.004 * Math.sin(a * 4), Math.cos(a) * 0.09 + 0.02 * c - 0.012], 0.027); }));
  const KP = neckP(0.01);
  const vine = meshOf(S.union(0.001, twine(waistP, 0.0062, 26, 0, 260), twine(waistP, 0.0062, 26, 1, 260), S.tube(range(40, (i) => { const a = i / 40 * 6.283, q = waistP(i / 40); return [q[0] * 1.08, q[1] - 0.012 + 0.012 * Math.sin(a * 5), q[2] * 1.08]; }), 0.0026, { closed: true, seg: 160 })), { voxel: fast ? 0.0024 : 0.0018, tris: 2200 });
  const setM = (m, a, b) => { const n = m.pos.length / 3; m.m1 = new Float32Array(n).fill(a); m.m2 = new Float32Array(n).fill(b); return m; };
  const noA = (m) => { delete m.anchor; return m; }, cut = (list) => list.map((m) => { const o = { ...m }; delete o.uv; return o; });
  const skirtL = noA(merge(cut([scatter(leaves, [...row(22, 0.768, 0.12, 1.3, 0, 7), ...row(20, 0.773, 0.124, 1.1, 0.004, 11), ...row(17, 0.779, 0.126, 0.82, 0.008, 17)]), setM(vine, 1, 0)])));
  const ropeN = meshOf(S.union(0.0008, ...[0, 1, 2].map((k) => twine(neckP, 0.0082, 20, k, 260, 0.0058)), S.ellipsoid([0.013, 0.014, 0.011], v3.add(KP, [0, -0.004, 0.006]))), { voxel: fast ? 0.0022 : 0.0016, tris: 2600 });
  const fray = merge(range(14, (i) => tubeMesh([v3.add(KP, [0, -0.006, 0.008]), v3.add(KP, [0.03 * (rnd() - 0.5), -0.03, 0.017 + 0.012 * rnd()]), v3.add(KP, [0.06 * (rnd() - 0.5), -0.056 - 0.018 * rnd(), 0.022 + 0.014 * rnd()])], [0.0022, 0.0016, 0.0005], { seg: 5, rad: 4 })));
  const cao = noA(merge(cut([setM(ropeN, 1, 0), setM(fray, 1, 0), scatter(leaves, [{ p: v3.add(KP, [0.012, -0.002, 0.014]), n: [0.2, 0.1, 1], up: [-0.6, 0.8, 0], s: 0.42, tilt: 6, m1: 0, m2: 0 }, { p: v3.add(KP, [-0.012, -0.004, 0.014]), n: [-0.2, 0.1, 1], up: [0.7, 0.8, 0], s: 0.36, tilt: 6, m1: 0, m2: 0 }])])));
  const hangSkin = (y0, y1, k1) => (x, y, z) => { const k = k1 * sstep(y0, y1, y), l = 0.5 + 0.5 * S.clamp(x / 0.05, -1, 1); return { hips: 1 - k, legL: k * l, legR: k * (1 - l) }; };

  // ═══════════════════════ 尾声：灰褐短直裰（上身雕刻，下摆交给布料）
  const Ap = (t) => (t < 1 ? v3.mix(J.armL, J.foreL, t) : v3.mix(J.foreL, J.handL, t - 1));
  // 袖子褪到小臂中段：抬手的时候布往肘上堆，肘后（鹰嘴一侧）坠出一个兜，袖口斜着，兜那边长一截。SB 是坠的方向：垂下手时朝后，抬起手时朝下
  const SB = v3.norm(v3.add([0, -0.25, -1], foreD, -v3.dot([0, -0.25, -1], foreD))), sag = (t, k) => v3.add(Ap(t), SB, k), HEM = v3.norm(v3.add(foreD, SB, -0.62)), hemAt = (e) => S.plane(HEM, v3.dot(HEM, Ap(1.5)) + e);
  const slv = (g) => S.tube([v3.add(J.armL, armD, -0.03), Ap(0.25), Ap(0.7), sag(1.0, 0.006), sag(1.2, 0.017), sag(1.42, 0.028), sag(1.72, 0.042)], [0.057, 0.061, 0.060, 0.062, 0.067, 0.073, 0.083].map((r) => r + g), { seg: 60 }), sleeve = slv(0).inter(hemAt(0), 0.003);
  let bu = S.union(0.035, R.torso.round(0.016).inter(S.box([0.6, 0.42, 0.6], 0, [0, 0.95, 0]), 0.002), R.torso.round(0.029).inter(S.box([0.6, 0.27, 0.6], 0, [0, 0.98, 0]), 0.03), R.torso.round(0.05).inter(S.box([0.5, 0.075, 0.6], 0, [0, 0.872, 0]), 0.045), sleeve.mirrorX()); // 腰上松出一截，压在腰绳上
  for (const [i, w] of [[0, 0.02], [1, 0.024], [2, 0.018]]) bu = bu.stroke2([[0.135 - i * 0.01, 1.07 - i * 0.045, 0.05], [0.08, 0.99 - i * 0.04, 0.1], [0.02, 0.95 - i * 0.04, 0.1]], w, -0.007, { sharp: true });
  bu = bu.stroke2([[0.13, 1.06, -0.05], [0.07, 0.98, -0.12], [0.02, 0.96, -0.12]], 0.022, -0.007, { sharp: true });
  // 肘弯里两道深折，折缝绕到两侧收掉；肘后堆着的布再起三道横褶
  { const F = v3.mul(SB, -1), X = v3.norm(v3.cross(foreD, F)); for (const [t, w, d] of [[0.9, 0.019, -0.014], [1.06, 0.017, -0.013]]) { const q = Ap(t); bu = bu.stroke2([v3.add(v3.add(q, X, 0.062), SB, 0.012), v3.add(v3.add(q, X, 0.04), F, 0.05), v3.add(q, F, 0.066), v3.add(v3.add(q, X, -0.04), F, 0.05), v3.add(v3.add(q, X, -0.062), SB, 0.012)], w, d, { sharp: true }); }
    for (const [t, w, d] of [[1.13, 0.016, -0.007], [1.25, 0.018, -0.009]]) { const q = sag(t, 0.014); bu = bu.stroke2([v3.add(v3.add(q, X, 0.066), F, 0.02), v3.add(v3.add(q, X, 0.05), SB, 0.05), v3.add(v3.add(q, SB, 0.07), foreD, 0.012), v3.add(v3.add(q, X, -0.05), SB, 0.05), v3.add(v3.add(q, X, -0.066), F, 0.02)], w, d, { sharp: true }); } }
  // 大褶：两肩往领口交叠处坠，腰绳上一圈收褶
  for (const [a, b, c, w, d] of [[[0.125, 1.09, 0.06], [0.085, 1.0, 0.115], [0.05, 0.9, 0.125], 0.02, -0.012], [[0.15, 1.0, 0.03], [0.13, 0.94, 0.08], [0.09, 0.86, 0.12], 0.017, -0.012], [[-0.13, 1.07, 0.06], [-0.11, 0.98, 0.1], [-0.1, 0.89, 0.1], 0.018, -0.011], [[0.1, 1.1, -0.1], [0.05, 1.0, -0.14], [0.0, 0.9, -0.14], 0.022, -0.012], [[-0.1, 1.08, -0.1], [-0.07, 0.98, -0.14], [-0.03, 0.88, -0.14], 0.02, -0.011]]) bu = bu.stroke2([a, b, c], w, d, { sharp: true });
  bu = bu.displace((x, y, z) => { const g = sstep(0.86, 0.79, y) * (Math.abs(x) < 0.15 ? 1 : 0), a = Math.atan2(x, z); return 0.006 * S.noise(x * 14, y * 8, z * 14) + 0.006 * g * Math.sin(a * 17 + 3 * S.noise(x * 9, y * 9, z * 9)); }, 0.013);
  // 袖子那一截的软褶：从肘后兜底斜着往袖口上缘散开，越靠袖口越松；真布没有一处是光溜溜的筒
  const sX = v3.norm(v3.cross(foreD, SB)), sL = v3.len(v3.sub(J.handL, J.foreL)), soft = (x, y, z) => { const p = v3.sub([Math.abs(x), y, z], J.foreL), t = v3.dot(p, foreD) / sL; if (t < -0.35 || t > 0.8 || Math.abs(x) < 0.2) return 0; const a = Math.atan2(v3.dot(p, sX), v3.dot(p, SB)), g = sstep(-0.35, 0.05, t); return 0.0044 * g * (Math.sin(a * 5 + 9 * t + 2.2 * S.noise(x * 11, y * 11, z * 11)) + 0.55) * (0.55 + 0.45 * Math.cos(a)) + 0.0020 * g * (Math.sin(a * 11 - 6 * t + 3 * S.noise(x * 17, y * 17, z * 17)) + 0.4); }; // 只往外鼓：往里挖会把袖口那层薄壁削穿
  bu = bu.displace(soft, 0.01);
  bu = bu.sub(slv(-0.0115).inter(S.plane(v3.mul(foreD, -1), -v3.dot(foreD, Ap(1.34))), 0.02).mirrorX(), 0.002); // 袖口是空的，看得见里头的小臂。放在起伏之后挖：先挖的话，起伏会把薄薄一层袖壁两面一起削穿
  // 交领：一条顺着胸口走的宽边，左襟压右襟，绕到颈后合拢
  const bandO = (pts, w) => { const L = [], Q = []; pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); L.push([p[0] - dy / l * w, p[1] + dx / l * w]); Q.unshift([p[0] + dy / l * w, p[1] - dx / l * w]); }); return S.extrude([...L, ...Q], 0.4, { smooth: false }).at(0, 0, 0.19); }, body = bu; // 领襟骑在衣面上，不管衣服多松都贴得住
  const lapS = (o, t0, t1) => body.round(t1).inter(o, 0.0025).sub(body.round(t0), 0.0005), lapO = lapS(bandO([[0.064, 1.176], [0.058, 1.15], [0.036, 1.085], [0.0, 1.01], [-0.045, 0.93], [-0.092, 0.855], [-0.13, 0.8]], 0.019), -0.006, 0.0125), lapU = lapS(bandO([[-0.064, 1.176], [-0.058, 1.15], [-0.036, 1.085], [0.004, 1.008]], 0.018), -0.006, 0.0085);
  const nape = S.tube(loop(0.071, 1.17, 0.012, 0.03), [[0.011, 0.025]], { closed: true, seg: 90, up: [0, 1, 0] }), cuffB = slv(0.0035).displace(soft, 0.01).sub(slv(-0.0055)).inter(hemAt(0.002)).inter(S.plane(v3.mul(HEM, -1), -v3.dot(HEM, Ap(1.5)) + 0.016)).round(0.0004).mirrorX();
  // 袖子只跟胳膊走：从粗胎抄来的权重里会混进手指骨，一握拳袖口就拉成尖刺；手与手指的份额并回前臂
  const sleeveSkin = (x, y, z) => { const o = skinOf(x, y, z), r = {}; for (const b in o) { const m = /^(hand|fing|index|thumb)([LR])/.exec(b); if (!m) r[b] = (r[b] || 0) + o[b]; else { const k = m[1] === 'hand' ? 0.35 : 0.15; r['fore' + m[2]] = (r['fore' + m[2]] || 0) + o[b] * (1 - k); r['hand' + m[2]] = (r['hand' + m[2]] || 0) + o[b] * k; } } return r; };
  const ling = S.union(0.002, lapO, lapU, nape, cuffB), buA = bu, OCB = S.union(0, buA, ling, ku, R.head);
  Object.assign(parts, {
    ye: { mesh: skirtL, skin: hangSkin(0.77, 0.63, 0.8), ao: { occluder: R.body, dist: 0.06 } },
    cao: { mesh: cao, skin: skinOf, ao: { occluder: R.body, dist: 0.04 } },
    bu: { sdf: buA, voxel: 0.0028, eps: 0.0018, tris: 6000, skin: sleeveSkin, ao: { occluder: OCB, dist: 0.08 }, m1: 0, m2: 0 },
    ling: { sdf: ling, voxel: 0.0022, eps: 0.0014, tris: 2600, skin: sleeveSkin, ao: { occluder: OCB, dist: 0.05 }, m1: 1, m2: 0 },
  });
  const only = process.env.ONLY && process.env.ONLY.split(','); if (only) for (const k in parts) if (!only.includes(k)) delete parts[k];
  return { H, joints: J, meta: { pipe: v3.add(pipeB, pipeD, 0.03), pipeD, pearl }, parts };
};
