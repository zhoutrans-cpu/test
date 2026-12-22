// 石头与山。核心只有一个形体：“石柱”——多边形截面（节理）按高度分段错动（层理），再切竖沟（皴）。
// 单根是石头，成簇是奇峰，倒过来是悬岛的钟乳，排成一列是崖壁。
import { THREE, V, clamp, lerp, smooth, rng, hash, noise3, fbm3, ridge3, TAU, sstep, geoOf, merge, M4, bakeCurv, bakeAO, setBake, rockMat, instanced } from './core.js';
import { mesh, fx } from '../../../engine/mat.js';
import { scatterOn } from './scatter.js';
import { KEY } from './water.js';

/**
 * 一根石柱的几何（y 从 0 到 H）。R 底半径，joint 节理主方向（同一座山的石柱共用，才像一整块岩体裂开），square 棱角 0..1，
 * top 顶形 .4 平台 .. 1 圆顶 .. 1.6 尖，taper 顶部收分，chop 顶部被斜面劈切的程度，flute 竖沟深度，block 层理错动，lean [x,z] 顶部偏移，
 * cols/rows 网格密度，tone 0 石绿..1 石青，foot 脚部外扩，flat 截面压扁
 */
export function column({ H = 10, R = 2, seed = 1, joint, square = 1, top = 0.7, taper = 0.72, chop = 1, flute = 0.16, block = 0.12, lean = [0, 0], cols = 36, rows = 40, tone = 0.5, foot = 0.25, flat = 1, layers = 9, bulge = 0, knuckles } = {}) {
  const r = rng(seed * 7919 + 13), F = [], j0 = joint ?? r() * TAU;
  // 两组近乎正交的节理面 + 几道倒角
  for (let i = 0; i < 4; i++) F.push({ a: j0 + i * Math.PI / 2 + (r() - 0.5) * 0.35, d: lerp(0.95, 0.68 + r() * 0.3, square), ph: r() * 9, bh: H / (layers * (0.7 + r() * 0.8)), s: 1 });
  for (let i = 0; i < 5; i++) F.push({ a: r() * TAU, d: 0.9 + r() * 0.2, ph: r() * 9, bh: H / (layers * (0.5 + r() * 0.7)), s: 0.7 });
  const nF = (4 + r() * 4), sx = r() * 50, capR = Math.min(R * taper * (0.5 + top * 0.5), H * 0.34), body = H - capR * 0.8, nCap = Math.max(4, Math.round(rows * 0.2));
  // 层理：不等厚的岩层，每层整体进退一点
  const ST = []; for (let y = 0; y < H * 1.1;) { ST.push([y, r() - 0.5]); y += (H / layers) * (0.35 + r() * 1.1); }
  const strat = (y) => { let i = 0; while (i < ST.length - 1 && ST[i + 1][0] <= y) i++; const p = ST[Math.max(0, i - 1)][1], t = sstep(0, H / layers * 0.09, y - ST[i][0]); return lerp(p, ST[i][1], t); };
  const cut = []; for (let i = 0; i < 3; i++) { const a = r() * TAU, sl = 0.5 + r() * 0.9; cut.push([Math.cos(a) * sl, Math.sin(a) * sl, H * 1 - capR * (0.1 + r() * 0.45) * 1]); }
  const P = [], T = [], B = [], I = [], W = cols + 1;
  for (let j = 0; j <= rows; j++) {
    let y, rf, cap = 0; const jb = rows - nCap;
    if (j <= jb) { const v = j / jb; y = body * v; rf = lerp(1, taper, v ** 0.9) + foot * Math.exp(-v * 8) + bulge * Math.sin(v * Math.PI); if (knuckles) for (const q of knuckles) rf += 0.13 * Math.exp(-(((v - q) / 0.045) ** 2)) - 0.09 * Math.exp(-(((v - q - 0.012) / 0.008) ** 2)); }
    else { cap = (j - jb) / nCap; const a = cap * Math.PI / 2; rf = taper * Math.max(0, Math.cos(a)) ** (0.35 + top * 0.6); y = body + capR * Math.sin(a) ** (0.8 + Math.max(0, 1 - top)); }
    const v = y / H, so = strat(y), cx = lean[0] * v * v + (noise3(sx, v * 3.1, 1) - 0.5) * R * 0.5 * v, cz = lean[1] * v * v + (noise3(sx, v * 3.1, 9) - 0.5) * R * 0.5 * v;
    for (let i = 0; i <= cols; i++) {
      const th = ((i % cols) / cols) * TAU, co = Math.cos(th), si = Math.sin(th); let d = 9;
      for (const f of F) { const c = Math.cos(th - f.a); if (c < 0.1) continue; const q = y / f.bh + f.ph, b = Math.floor(q), fr = q - b, o = lerp(hash(b + f.ph * 7), hash(b + 1 + f.ph * 7), sstep(0.9, 1, fr)) - 0.5; d = Math.min(d, (f.d + o * block * 2.4 * f.s) / c); }
      const n1 = noise3(co * nF * 0.6 + sx, y / R * 0.16, si * nF * 0.6 + 4), n2 = noise3(co * nF * 1.5 + sx, y / R * 0.35, si * nF * 1.5 + 14);
      const cle = Math.max(0, 1 - Math.abs(n1 * 2 - 1) * 9), cl2 = Math.max(0, 1 - Math.abs(n2 * 2 - 1) * 6);
      const fb = fbm3(co * 2.6 + sx, y / R * 0.9, si * 2.6, 4) - 0.5, rk = ridge3(co * 3 + sx, y / R * 0.5, si * 3, 3);
      const fl = (cle * flute + cl2 * flute * 0.4) * (1 - cap * 0.5) * (0.4 + 0.6 * sstep(0, 0.2, v));
      const rr = R * rf * Math.max(0.05, Math.min(d, 1.5) * (1 + fb * 0.15 + so * block * 1.4 + (rk - 0.4) * 0.16) - fl);
      const x = co * rr, z = si * rr; let yy = y + fb * R * 0.25 * sstep(0.05, 0.3, v);
      for (const c of cut) { const lim = c[2] - (x * c[0] + z * c[1]) * chop * (H > R * 2 ? 1 : 0.4); if (yy > lim) yy = lerp(yy, lim, 0.82 * chop); }
      P.push(cx + x, yy, cz + z * flat); T.push(i / cols, v); B.push(1 - Math.min(1, cle * 0.5 + cl2 * 0.25), 0.5, clamp(yy / H + fb * 0.12), clamp(tone + fb * 0.5));
    }
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = j * W + i, b = a + 1, c = a + W, d = c + 1; I.push(a, c, b, b, c, d); }
  const g = geoOf(P, I, { uv: T, bake: B }); seamFix(g, cols, rows); return g;
}
// 首尾两列顶点重合，法线取平均，避免一条接缝
function seamFix(g, cols, rows) { const N = g.attributes.normal.array, W = cols + 1; for (let j = 0; j <= rows; j++) { const a = j * W * 3, b = (j * W + cols) * 3; for (let k = 0; k < 3; k++) N[a + k] = N[b + k] = (N[a + k] + N[b + k]) * 0.5; } if (true) { const a = rows * W; for (let i = 0; i <= cols; i++) { N[(a + i) * 3] = 0; N[(a + i) * 3 + 1] = 1; N[(a + i) * 3 + 2] = 0; } } }

const DET = [[12, 12], [18, 20], [28, 34], [38, 50], [72, 110]];

/**
 * 一座奇峰（成簇石柱）的几何。H 高，R 主柱半径，n 附柱数，spread 附柱外扩，style: 'pillar' 张家界石柱 | 'dome' 桂林圆峰 | 'needle' 尖峰 | 'finger' 五行山，detail 0..4
 */
export function peakGeo({ H = 100, R = 14, seed = 1, n, spread = 1, style = 'pillar', detail = 2, tone, ao = true } = {}) {
  const r = rng(seed * 101 + 7), S = { pillar: { top: 0.75, taper: 0.7, flute: 0.13, foot: 0.25, block: 0.12 }, dome: { top: 1.05, taper: 0.5, flute: 0.1, foot: 0.5, block: 0.1, chop: 0.6 }, needle: { top: 1.35, taper: 0.36, flute: 0.13, foot: 0.4, block: 0.13 }, finger: { top: 0.9, taper: 0.74, flute: 0.1, foot: 0.2, block: 0.1, chop: 0.5 } }[style], joint = r() * TAU;
  const dt = clamp(Math.round(detail), 0, 4), [c0, r0] = DET[dt], T = tone ?? r(), L = [], N = n ?? [5, 8, 13, 20, 26][dt], add = (o, m) => { const g = column(o); if (m) g.applyMatrix4(m); tops.push({ p: V().fromBufferAttribute(g.attributes.position, g.attributes.position.count - 1), r: o.R * (o.taper ?? 0.7) * 0.7 }); L.push(g); }, tops = [];
  add({ H, R: R * 0.74, seed: seed + 0.5, joint, ...S, cols: c0, rows: r0, lean: [(r() - 0.5) * R * 0.9, (r() - 0.5) * R * 0.9], tone: T, layers: 11 });
  // 附柱由里往外、由高到低排：内圈几根几乎与主峰争高，外圈散作石脚。整体剪影是一座山，不是一捆柱子
  for (let i = 0; i < N; i++) {
    const u = (i + r() * 0.6) / N, a = i * 2.39996 + (r() - 0.5) * 0.9, h = H * lerp(0.96, 0.13, u ** 0.62) * (0.82 + r() * 0.3), rr = R * lerp(0.5, 0.34, u) * (0.7 + r() * 0.7), d = R * lerp(0.42, 1.55, u ** 0.9) * spread, tp = S.top * (0.7 + r() * 0.8);
    add({ H: h, R: rr, seed: seed * 31 + i * 17, joint: joint + (r() - 0.5) * 0.35, ...S, top: tp, taper: clamp(S.taper * (0.65 + r() * 0.5), 0.2, 0.9), cols: Math.max(9, Math.round(c0 * lerp(0.7, 0.5, u))), rows: Math.max(8, Math.round(r0 * lerp(0.85, 0.35, u))), lean: [Math.cos(a) * -rr * r() * 0.8, Math.sin(a) * -rr * r() * 0.8], tone: clamp(T + (r() - 0.5) * 1.1), layers: 6 }, M4([Math.cos(a) * d, -H * 0.01, Math.sin(a) * d]));
  }
  const g = merge(L); bakeCurv(g, 2.0, 1); if (ao) bakeAO(g, { res: detail > 2 ? 48 : 32 }); g.userData.tops = tops; return g;
}
/** 一座奇峰（单体，独一份几何）。参数同 peakGeo，另有材质参数 look:{gold,hue,...}。返回 { root, geo } */
export function peak(o = {}) { const g = peakGeo(o), root = mesh(g, rockMat({ scale: o.scale ?? 30 / (o.H || 100), ...o.look })); return { root, geo: g }; }

/**
 * 峰林。list: [{ p:[x,y,z], H, R?, yaw, tone }] 逐座指定；或 forest: { n, r0, r1, a0, a1, H:[低,高], c:[x,z], clear:[[x,z,r]] } 自动布点（极坐标：角度 a 从 +x 起，-z 方向为 -π/2）。
 * eye:[x,z] 主机位平面坐标，近处用密网格、远处用疏网格。variants 每档几种造型。返回 { root, sites:[{p,n,k}] 峰顶与石台上可种树的点, list }
 */
export function peaks({ list, forest, eye = [0, 200], seed = 1, styles = ['pillar', 'pillar', 'needle', 'dome'], lod = [170, 420], details = [3, 2, 1], variants = 4, look = {}, scale = 0.3, slim = 0.15, trees = 0, treeUp = [0.6, 1], sinkY = 0 } = {}) {
  const r = rng(seed * 17 + 3), root = new THREE.Group(); let L = list ? list.map((x) => ({ ...x })) : [];
  if (forest) { const f = { n: 40, r0: 60, r1: 400, a0: 0, a1: TAU, H: [50, 140], c: [0, 0], clear: [], y: 0, gap: 0.62, ...forest }; for (let q = 0; q < f.n * 30 && L.length < f.n; q++) { const a = lerp(f.a0, f.a1, r()), d = Math.sqrt(lerp(f.r0 ** 2, f.r1 ** 2, r())), x = f.c[0] + Math.cos(a) * d, z = f.c[1] + Math.sin(a) * d, h = lerp(f.H[0], f.H[1], r() ** 1.6); if (f.clear.some((c) => (x - c[0]) ** 2 + (z - c[1]) ** 2 < c[2] ** 2) || L.some((o) => (o.p[0] - x) ** 2 + (o.p[2] - z) ** 2 < ((o.H + h) * slim * 2 * f.gap) ** 2)) continue; L.push({ p: [x, f.y, z], H: h }); } }
  const B = {}; L.forEach((o, i) => { const d = Math.hypot(o.p[0] - eye[0], o.p[2] - eye[1]), lv = o.lod ?? (d < lod[0] ? 0 : d < lod[1] ? 1 : 2), si = o.style ? Math.max(0, styles.indexOf(o.style)) : Math.floor(r() * variants) % variants, key = lv + '|' + si; o.yaw ??= r() * TAU; (B[key] ??= []).push(o); });
  const sites = [], m = rockMat({ scale, inst: true, ...look });
  for (const key in B) { const [lv, si] = key.split('|').map(Number), g = peakGeo({ H: 100, R: 100 * slim, seed: seed * 13 + si * 7 + 1, style: styles[si % styles.length], detail: details[lv] });
    const M = B[key].map((o) => { const s = o.H / 100, w = s * (o.wide ?? 1); return new THREE.Matrix4().compose(V(o.p[0], o.p[1] - sinkY, o.p[2]), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), o.yaw), V(w, s, w)); });
    root.add(instanced(g, m, M, { ids: B[key].map((o) => o.tone ?? r()), cast: lv < 2 }));
    if (trees) M.forEach((x, i) => sites.push(...scatterOn(g, Math.round(trees * (lv === 2 ? 0.5 : 1)), { seed: i * 7 + si + lv * 31, up: treeUp, y: [22, 200], m: x }))); }
  return { root, sites, list: L };
}

/**
 * 远山：一层层雾中剪影，极省（每层一条带子）。layers 层数，r [近,远] 距离，H [近,远] 高度，arc [起,止] 角度（+x 起，-z 为 -π/2），near/far 近远层颜色，mist 山脚化入的雾色，y 山脚高度，gold 脊线金光
 */
export function ranges({ layers = 5, r = [500, 1600], H = [90, 300], arc = [-Math.PI, 0], c = [0, 0], y = -20, seed = 1, near = 0x24506a, far = 0x7f9cc4, mist = 0x9fb4d4, gold = 0.5, sharp = 1, seg = 260 } = {}) {
  const root = new THREE.Group();
  for (let l = 0; l < layers; l++) {
    const k = layers > 1 ? l / (layers - 1) : 0, R = lerp(r[0], r[1], k), h = lerp(H[0], H[1], k), P = [], T = [], B = [], I = [];
    for (let i = 0; i <= seg; i++) {
      const u = i / seg, a = lerp(arc[0], arc[1], u), sx = a * R / h; let f = 0.12 + 0.3 * fbm3(sx * 0.3 + l * 13 + seed * 5, 1.5, 0, 3);
      // 一座座尖拱叠起来取最大值：群峰簇拥，中高边低，才是青绿山水的远山
      for (let q = Math.floor(sx * 3.2) - 3; q <= Math.floor(sx * 3.2) + 3; q++) { const h1 = hash(q * 1.7 + l * 37 + seed), h2 = hash(q * 3.1 + l * 11 + seed + 5), big = noise3(q * 0.23 + l * 9, seed, 2), ph = (0.2 + 0.75 * h1 * h1) * smooth((big - 0.2) * 2) + 0.08, w = ph * (0.3 + 0.3 * h2) / sharp, d = Math.abs(sx - (q + h2) / 3.2) / w; f = Math.max(f, d < 1 ? ph * (1 - d ** (0.95 + h2 * 0.6)) + 0.12 : 0); }
      f = (f + (fbm3(sx * 9, l * 3, seed, 4) - 0.5) * 0.07) * smooth(Math.min(u, 1 - u) * 9); const s = sx;
      const x = c[0] + Math.cos(a) * R, z = c[1] + Math.sin(a) * R; for (let j = 0; j < 2; j++) { P.push(x, y + (j ? h * f : -h * 0.05), z); T.push(s, j ? f : 0); B.push(1, 0, l, k); }
    }
    for (let i = 0; i < seg; i++) { const a = i * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const m = fx({ add: false, bake: true, side: THREE.DoubleSide, fog: 0.35, decl: `${KEY} uniform vec3 uNr,uFr,uMs; uniform float uGd,uHh;`, uniforms: { uNr: { value: new THREE.Color(near) }, uFr: { value: new THREE.Color(far) }, uMs: { value: new THREE.Color(mist) }, uGd: { value: gold }, uHh: { value: h } }, defines: {},
      fs: `float d = vBake.w; float top = vPos.y; float hh = vUv.y * uHh; float f = vUv.y / max(vEdge, 1e-3); float below = (vEdge - vUv.y) * uHh; float n1 = vnoise2(vec2(vUv.x * 5. + below / uHh * 2.2 + vBake.z * 7., below / uHh * 3.)); float n2 = vnoise2(vec2(vUv.x * 24., below / uHh * 9.));
        col = mix(uNr, uFr, d); float lit = smoothstep(.4, .7, n1 + (n2 - .5) * .25 + (f - .6) * .3); col *= .72 + .45 * lit; col = mix(col, col * vec3(.8, 1.15, .95), (1.-smoothstep(.5,.95, f)) * .6);
        float ed = exp(-below / (uHh * .012)); col += vec3(.85, .6, .25) * uGd * ed * (.25 + .75 * lit) * mix(1., .4, d); col = mix(uMs, col, smoothstep(-.02, .75, f)); a = smoothstep(.0, .3, f);` });
    m.vertexShader = m.vertexShader.replace('varying vec4 vBake;', 'varying vec4 vBake; varying float vEdge; attribute float edge;').replace('vUv = uv;', 'vUv = uv; vEdge = edge;'); m.fragmentShader = m.fragmentShader.replace('varying vec4 vBake;', 'varying vec4 vBake; varying float vEdge;');
    const g = geoOf(P, I, { uv: T, bake: B }), E = new Float32Array(P.length / 3); for (let i = 0; i <= seg; i++) E[i * 2] = E[i * 2 + 1] = T[(i * 2 + 1) * 2 + 1]; g.setAttribute('edge', new THREE.BufferAttribute(E, 1));
    const q = mesh(g, m, { cast: false, receive: false, cull: false, order: -500 - l }); root.add(q);
  }
  return { root };
}

/**
 * 地形。height(x,z)→米（留空=平），area {c:[x,z], r} 圆形或 {c, size:[x,z]} 矩形，seg 网格数；k(x,y,z)→0..1 设色高度（赭→绿→青），默认按 y/top。
 * 返回 { root, geo, height }；height 就是放角色、撒草木用的查询函数。
 */
export function terrain({ height, area = { c: [0, 0], r: 60 }, seg = 128, scale = 0.6, look = {}, k, top, hue, inner = 0, cast = false } = {}) {
  const P = [], T = [], I = [], [cx, cz] = area.c, W = seg + 1; let mx = 1e-3;
  if (area.r) { const nr = Math.round(seg * 0.6); for (let j = 0; j <= nr; j++) { const d = lerp(inner, area.r, (j / nr) ** 1.35); for (let i = 0; i <= seg; i++) { const a = ((i % seg) / seg) * TAU, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d, y = height(x, z); mx = Math.max(mx, y); P.push(x, y, z); T.push(x, z); } } for (let j = 0; j < nr; j++) for (let i = 0; i < seg; i++) { const a = j * W + i; I.push(a, a + 1, a + W, a + 1, a + W + 1, a + W); } }
  else { const [sx, sz] = area.size, nz = Math.max(8, Math.round(seg * sz / sx)); for (let j = 0; j <= nz; j++) for (let i = 0; i <= seg; i++) { const x = cx + (i / seg - 0.5) * sx, z = cz + (j / nz - 0.5) * sz, y = height(x, z); mx = Math.max(mx, y); P.push(x, y, z); T.push(x, z); } for (let j = 0; j < nz; j++) for (let i = 0; i < seg; i++) { const a = j * W + i; I.push(a, a + W, a + 1, a + 1, a + W, a + W + 1); } }
  const g = geoOf(P, I, { uv: T }); bakeCurv(g, 2.2, 1); const H = top ?? mx; setBake(g, 2, (x, y, z) => (k ? k(x, y, z) : clamp(y / H))); setBake(g, 3, (x, y, z) => hue ?? noise3(x * 1.7 / area_(area) * 8, 2, z * 1.7 / area_(area) * 8));
  const B = g.attributes.bake.array; for (let i = 0; i < B.length; i += 4) B[i] = clamp(1 + (B[i + 1] - 0.5) * 1.6, 0.25, 1);
  return { root: mesh(g, rockMat({ scale, gold: 0.12, strata: 0.15, moss: 1, ...look }), { cast }), geo: g, height };
}
const area_ = (a) => a.r || a.size[0] / 2;
/** 山麓高度场：从中心隆起、放射状沟脊的岛基。r 岛半径，h 中心高，返回 (x,z)→y，岸线在 y≈0 */
export function foothill({ c = [0, 0], r = 100, h = 30, seed = 1, folds = 1, sea = -8 } = {}) {
  return (x, z) => { const dx = x - c[0], dz = z - c[1], n = fbm3(x / r * 2.2 + seed * 7, 1, z / r * 2.2, 3) - 0.5, d = Math.hypot(dx, dz) / r + n * 0.55, e = clamp(1 - d); const rg = ridge3(x / r * 2.6 * folds + seed, 4, z / r * 2.6 * folds, 4); return lerp(sea, h, e ** 1.25) * 1 + (rg - 0.35) * h * 0.75 * smooth(e * 2.2) + (e <= 0 ? (1 - d) * h * 0.4 : 0); };
}
