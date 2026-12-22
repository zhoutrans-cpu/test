// 凌霄殿的石作与木作：地面、九级御台、御座、盘龙玉柱、灯屏墙、平棊、藻井穹顶、圆窗、外檐。只产几何，状态都在 lx_mats 的 uniform 里。
import * as THREE from 'three';
import { mesh } from '../../engine/mat.js';
import { Kit, Geo, box, prism, lathe, sweep, grid, coilDragon, M4, M4e } from './arch.js';
import { rng } from '../../lib/util.js';
import { D, lxMats } from './lx_mats.js';
import { spine, twigsOf, branchGeo, auraGeo, branchMat, auraMat } from './branch.js';
import { lamps } from './lamp.js';

/**
 * 窗外的银河树（远景版，三百米外）：一根横卧的主干斜过圆窗，枝上挂着桃。第 cut 号大枝是被吃空的那一枝。
 * set({ lit 桃亮 0..1, cut 0..1 那一枝枯没枯, k 枝亮度 })
 */
export function farTree() {
  const root = new THREE.Group(), R = rng(31), Z = -330, P = (x, y, z = 0) => [x, y, Z + z], list = [], tw = [], items = [];
  const add = (o, n, len, droop, dead = 0) => { const sp = spine(o), t = twigsOf(sp, { n, seed: o.seed, len, droop, r: 0.4 }); list.push({ sp, rad: 10, seg: o.seg, dead }, ...t.map((q) => ({ sp: q, rad: 5, k: 0.95, dead }))); if (!dead) tw.push(...t); return sp; };
  const trunk = add({ pts: [P(-900, -330, 160), P(-560, -150, 90), P(-330, -34, 40), P(-190, 26, 20), P(-96, 58), P(-30, 74), P(34, 96), P(120, 104), P(230, 150, -30), P(330, 214, -60)], radii: [46, 36, 26, 19, 10, 6.5, 5.5, 6.5, 5, 2], seed: 3, seg: 84 }, 10, 0.09, 0.4);
  const limb = (u0, d, r, seed, n = 6, dead = 0) => { const p = trunk.center(0.475 + 0.525 * u0), pts = [p.toArray()]; for (const q of d) pts.push([p.x + q[0], p.y + q[1], p.z + (q[2] || 0)]); return add({ pts, r0: r, r1: r * 0.16, seed }, n, 0.34, 0.75, dead); };
  limb(0.30, [[24, 26], [66, 40], [104, 33], [128, 14]], 3.4, 5, 8); limb(0.43, [[14, -12], [42, -22], [74, -40], [92, -64]], 2.6, 8, 7); limb(0.36, [[-14, 30], [-40, 62], [-78, 84], [-120, 88]], 3.4, 12, 7); limb(0.22, [[30, -16], [58, -40], [66, -70]], 2.6, 15, 6); limb(0.60, [[30, 40], [70, 70], [120, 84]], 3.4, 18, 7);
  limb(0.52, [[26, -10], [70, -14], [124, -40], [160, -82]], 4.0, 22, 7, 1); // 被吃空的那一枝
  for (const t of tw) for (const u of [0.45, 0.7, 0.88, 1]) { if (R() < 0.18) continue; const p = t.at(u), c = R(); items.push({ p: [p.x + (R() - 0.5) * 5, p.y - 2.5 - R() * 3, p.z + (R() - 0.5) * 6], s: 1.2 + R() * 0.9, tint: c < 0.66 ? 0xffefcf : c < 0.85 ? 0xcfe9e6 : 0xffd9d3, len: 26 + R() * 22, w: 3.4 }); }
  // 窗外是虚空，不吃殿里的雾
  const nofog = { value: new THREE.Vector4(0, 0, 0, 1) }, m = branchMat(), am = auraMat(), La = lamps({ items, cone: true, detail: 0 }); m.userData.u.uFogK = nofog; am.uniforms.uFogK = nofog; for (const k in La.mats) La.mats[k].uniforms.uFogK = nofog;
  const body = mesh(branchGeo(list), m, { cast: false, receive: false, cull: false }), halo = new THREE.Mesh(auraGeo(list), am); halo.frustumCulled = false; halo.renderOrder = 3; root.add(body, halo, La.root);
  const m0 = m.color.clone();
  return { root, items, trunk, lamps: La, set({ lit = 1, cut = 0, k = 1, cone = 0.8 }) { body.visible = halo.visible = k > 0.02; m.color.copy(m0).multiplyScalar(Math.min(1, k * k)); m.userData.u.uGlow.value = k; am.uniforms.uAura.value = k; m.userData.u.uGone.value = am.uniforms.uGone.value = cut; La.set({ k: lit, cone, breath: 0.4 }); } };
}

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI;
const COLZ = [18, 11, 4, -3, -10, -17];
/** 竖直或水平的平面片：c 中心，X/Y 半轴向量，n 法线 */
const quad = (c, X, Y, mode, su = 1, sv = 1) => {
  const g = new Geo(), n = X.clone().cross(Y).normalize(), hx = X.length(), hy = Y.length(), id = [];
  for (let j = 0; j <= sv; j++) for (let i = 0; i <= su; i++) { const a = (i / su) * 2 - 1, b = (j / sv) * 2 - 1; id.push(g.v(c.x + X.x * a + Y.x * b, c.y + X.y * a + Y.y * b, c.z + X.z * a + Y.z * b, n.x, n.y, n.z, a * hx, b * hy, 1, mode, hx, hy)); }
  for (let j = 0; j < sv; j++) for (let i = 0; i < su; i++) { const q = j * (su + 1) + i; g.q(id[q], id[q + 1], id[q + su + 2], id[q + su + 1]); } return g;
};
/** 御台的平面轮廓：三面、圆角、背后顶到窗墙。返回 [底点, 外法线, 沿长] */
const daisPath = (w, zf, r) => {
  const P = [[-w, D.zw + 0.02, -1, 0]]; for (let i = 0; i <= 10; i++) { const a = PI + (i / 10) * (PI / 2); P.push([-w + r + Math.cos(a) * r, zf - r - Math.sin(a) * r, Math.cos(a), -Math.sin(a)]); }
  const L = P.length; for (let i = L - 1; i >= 0; i--) P.push([-P[i][0], P[i][1], -P[i][2], P[i][3]]); return P;
};
/** 断面 prof [[外扩,y,纹样]…] 自上而下沿轮廓扫一圈 */
const skirt = (path, prof, ao = () => 1) => {
  const g = new Geo(), n = path.length; let l = 0; const al = [0]; for (let i = 1; i < n; i++) al.push((l += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1])));
  for (let s = 1; s < prof.length; s++) { const [o0, y0] = prof[s - 1], [o1, y1, m = 0] = prof[s], dl = Math.hypot(o1 - o0, y1 - y0) || 1e-6, nh = (y0 - y1) / dl, nv = (o1 - o0) / dl, H = Math.abs(y0 - y1) / 2, row = [];
    for (const [k, o, y] of [[0, o0, y0], [1, o1, y1]]) row.push(path.map((p, i) => g.v(p[0] + p[2] * o, y, p[1] + p[3] * o, p[2] * nh, nv, p[3] * nh, al[i] - l / 2, k ? -H : H, ao(s, k), m, l / 2, Math.max(H, 0.01))));
    for (let i = 0; i < n - 1; i++) g.q(row[0][i], row[1][i], row[1][i + 1], row[0][i + 1]); }
  return g;
};

/** 九级御台：上四级按人尺度（袍摆要铺在上面），下五级更宽更高 */
export const STEPS = (() => { const a = []; let o = 0, y = D.ht; for (let i = 0; i < 9; i++) { const r = i < 4 ? 0.16 : 0.26, t = i < 4 ? 0.36 : 0.5; a.push({ o, y, r, t }); y -= r; o += t; } return a; })();
export const daisFront = D.zt + 1.12;
export function dais(k) {
  const w = 3.3, path = daisPath(w, daisFront, 0.9), prof = [], ao = [];
  STEPS.forEach(({ o, y, r, t }, i) => { const b = 0.022; prof.push([o - b, y, 0], [o, y - b, 0], [o, y - r, 0]); ao.push(1, 1, 1, 0.75); if (i < 8) prof.push([o + t - b, y - r, 0]); });
  k.put('step', skirt(path, prof, (s, e) => (s % 4 === 2 && e ? 0.72 : s % 4 === 3 && !e ? 0.72 : 1)));
  // 每级沿口嵌一线泥金
  for (const { o, y } of STEPS) k.put('gold', skirt(path, [[o + 0.002, y - 0.018, 0], [o + 0.014, y - 0.024, 0], [o + 0.014, y - 0.046, 0], [o + 0.001, y - 0.052, 0]]));
  // 台面：一路铺到圆窗底下
  const f = new Geo(), N = path.length, c = f.v(0, D.ht, -14, 0, 1, 0, 0, -14, 1, 1, 0, 0), id = path.map((p) => f.v(p[0], D.ht, p[1], 0, 1, 0, p[0], p[1], 1, 1, 0, 0)); for (let i = 0; i < N - 1; i++) f.t(c, id[i], id[i + 1]); f.t(c, id[N - 1], id[0]); k.put('floor', f);
}

/** 御座：座身与靠背是会透光的白玉（seat），边框、扶手头是泥金。原点即玉帝根节点 */
export function throne(k) {
  k.push(M4(0, D.ht, D.zt)); const S = 'seat';
  const layer = (w, z0, z1, y0, y1, b, mode = 0) => k.put(S, box(w * 2, y1 - y0, z1 - z0, b, mode), M4(0, (y0 + y1) / 2, (z0 + z1) / 2));
  layer(1.18, -0.86, 0.46, 0, 0.09, 0.03); layer(1.02, -0.74, 0.36, 0.09, 0.42, 0.03, 1); layer(1.12, -0.82, 0.40, 0.42, 0.55, 0.045);
  layer(0.62, 0.42, 0.86, 0, 0.1, 0.03);
  for (const [y, w, z0, z1] of [[0.09, 1.10, -0.80, 0.41], [0.42, 1.10, -0.80, 0.405]]) k.put('gold', box(w * 2, 0.022, z1 - z0, 0.008), M4(0, y, (z0 + z1) / 2));
  // 靠背：一片如意云头形的整玉，边缘包金，背面垫得更薄，灯光一路漫上去
  const half = []; const pf = [[1.02, 0], [1.10, 0.55], [1.16, 1.05], [1.30, 1.42], [1.46, 1.70], [1.44, 2.02], [1.18, 2.22], [0.98, 2.40], [0.94, 2.66], [0.78, 2.92], [0.46, 3.04], [0.22, 3.22], [0, 3.56]];
  const cv = new THREE.CatmullRomCurve3(pf.map(([x, y]) => V(x, y, 0)), false, 'catmullrom', 0.5); for (let i = 0; i <= 44; i++) { const p = cv.getPoint(i / 44); half.push([Math.max(0, p.x), p.y]); }
  const out = [...half, ...half.slice(0, -1).reverse().map(([x, y]) => [-x, y])], B = prism(out, 0.16, 0.03, { mode: 0, capMode: 2, smoothDeg: 60 }); for (let j = 0; j < B.count; j++) if (B.b[j * 4 + 1] === 2) { B.u[j * 2] = B.p[j * 3] / 1.75; B.u[j * 2 + 1] = (B.p[j * 3 + 1] - 1.35) / 1.75; }
  k.put(S, B, M4e([0, 0.42, -0.62], [-0.07, 0, 0]));
  const rim = out.map(([x, y]) => V(x * 1.012, 0.42 + y * 1.004, -0.62 - 0.07 * y)), ups = rim.map(() => V(0, 0, 1)), tube = Array.from({ length: 8 }, (_, i) => [Math.cos((i / 8) * PI * 2) * 0.042, Math.sin((i / 8) * PI * 2) * 0.10]); k.put('gold', sweep(tube, rim, { up: ups, caps: true }));
  const inn = out.filter(([, y]) => y > 0.5).map(([x, y]) => V(x * 0.84, 0.42 + 0.22 + y * 0.86, -0.535 - 0.07 * y)); k.put('gold', sweep(tube.map(([a, b]) => [a * 0.4, b * 0.22]), inn, { up: inn.map(() => V(0, 0, 1)) }));
  // 扶手：外翻的卷云头
  for (const s of [-1, 1]) {
    const arc = (cx, cy, r, a0, a1, n) => Array.from({ length: n }, (_, i) => { const a = a0 + ((a1 - a0) * i) / (n - 1); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
    const pr = [[-0.60, 0], [0.30, 0], [0.33, 0.20], ...arc(0.36, 0.40, 0.16, -1.3, 2.3, 14), [0.10, 0.36], [-0.25, 0.42], [-0.60, 0.62]];
    k.put(S, prism(pr, 0.17, 0.03, { mode: 0, capMode: 1, smoothDeg: 55 }), new THREE.Matrix4().makeTranslation(s * 0.92, 0.55, 0).multiply(new THREE.Matrix4().makeRotationY(-PI / 2)));
    const top = [...arc(0.36, 0.40, 0.17, -0.9, 2.3, 14), [0.10, 0.372], [-0.25, 0.432], [-0.58, 0.63]].map(([z, y]) => V(s * 0.92, 0.55 + y, z)); k.put('gold', sweep(tube.map(([a, b]) => [a * 1.9, b * 0.2]), top, { up: top.map((p, i) => { const a = top[Math.max(0, i - 1)], b = top[Math.min(top.length - 1, i + 1)], t = b.clone().sub(a).normalize(); return V(0, -t.z, t.y).multiplyScalar(-1); }) }));
    k.put('gold', lathe([[0.001, -0.115], [0.05, -0.11], [0.075, -0.1], [0.075, 0.1], [0.05, 0.11], [0.001, 0.115]], 16), new THREE.Matrix4().makeTranslation(s * 0.92, 0.95, 0.36).multiply(new THREE.Matrix4().makeRotationZ(PI / 2)));
  }
  k.pop();
}

/** 地面：正中留出地砖的方洞 */
export function floor(k) {
  const x = D.wx, A = 3.5, t = D.tile / 2, F = (x0, x1, z0, z1, mode) => k.put('floor', quad(V((x0 + x1) / 2, 0, (z0 + z1) / 2), V((x1 - x0) / 2, 0, 0), V(0, 0, -(z1 - z0) / 2), mode)), world = () => { const b = k.bags.get('floor'); for (let j = 0; j < b.count; j++) { if (b.b[j * 4 + 1] === 2) continue; b.u[j * 2] = b.p[j * 3]; b.u[j * 2 + 1] = b.p[j * 3 + 2]; } };
  F(-x, -A, D.zw, D.zf, 1); F(A, x, D.zw, D.zf, 1); F(-A, A, D.zw, -A, 1); F(-A, A, A, D.zf, 1);
  const g = new Geo(), v = (a, b) => g.v(a, 0, b, 0, 1, 0, a, b, 1, 2, A * 0.985, A); for (const [sx, sz, ax] of [[1, 0, 0], [-1, 0, 0], [0, 1, 1], [0, -1, 1]]) { const s = sx || sz, P = (r, q) => (ax ? v(q * r, s * r) : v(s * r, q * r)), a = P(t, -1), b = P(t, 1), c = P(A, 1), d = P(A, -1); (ax ? s > 0 : s < 0) ? g.q(a, d, c, b) : g.q(a, b, c, d); } k.put('floor', g); world();
  // 洞壁
  for (const [sx, sz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { k.put('jade', quad(V(sx * t, -1.5, sz * t), V(sz ? -sz * t : 0, 0, sx ? sx * t : 0).multiplyScalar(1), V(0, 1.5, 0), 0), null, { ao: 0.5 }); k.put('gold', box(sx ? 0.05 : D.tile + 0.1, 0.012, sz ? 0.05 : D.tile + 0.1, 0.004), M4(sx * (t + 0.022), 0.004, sz * (t + 0.022))); }
}
/** 会飞的那块地砖：上面一朵宝相花，边包金 */
export function tileGeo() { const k = new Kit(lxMats()), t = D.tile - 0.02; k.put('step', box(t, 0.16, t, 0.02), M4(0, -0.08, 0)); k.put('floor', quad(V(0, 0.001, 0), V(t / 2 - 0.02, 0, 0), V(0, 0, -t / 2 + 0.02), 2), null, { hs: [t * 0.44, t * 0.44] }); k.put('gold', sweep([[-0.012, -0.05], [0.012, -0.05], [0.012, 0.05], [-0.012, 0.05]], [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]].map(([a, b]) => V(a * t / 2, -0.08, b * t / 2)), { caps: false })); return k.done('tile'); }

/**
 * 地砖被顶开以后的样子：三块大小不一的石片，还带着宝相花、残着两段金边，断口是毛的；外加一把碎渣。
 * 从前整块方砖飞起来，近乎一块白板；裂成石片，才看得出是“地面被捅破了”。返回 { root, set(q) }，q 是 tileToss 给的 sh 与 crumb
 */
export function tileBits() {
  const t = (D.tile - 0.02) / 2, TH = 0.13, m = lxMats(), root = new THREE.Group(), PC = [
    // 每片：外轮廓（x, z，逆着 z 看顺时针都行，prism 自己会理），断口多拐几下；gold 是还留着的砖边
    { o: [[-0.13, -t], [-0.40, -t], [-0.44, -0.50], [-0.56, -0.44], [-t, -0.33], [-t, 0.22], [-0.47, 0.30], [-0.40, 0.45], [-0.27, 0.39], [-0.20, 0.24], [-0.05, 0.20], [0.05, 0.06], [-0.02, -0.12], [0.06, -0.26], [-0.06, -0.42]], gold: [[[-0.13, -t], [-0.40, -t]], [[-t, -0.33], [-t, 0.22]]] },
    { o: [[-0.36, t], [-0.33, 0.47], [-0.21, 0.40], [-0.15, 0.27], [0.00, 0.22], [0.11, 0.07], [0.27, 0.12], [0.36, 0.03], [0.50, 0.08], [t, 0.01], [t, 0.34], [0.49, 0.40], [0.43, 0.55], [0.32, t]], gold: [[[-0.36, t], [0.32, t]], [[t, 0.01], [t, 0.34]]] },
    { o: [[0.02, -t], [0.02, -0.43], [0.13, -0.27], [0.06, -0.12], [0.13, 0.00], [0.27, 0.05], [0.37, -0.05], [0.48, 0.00], [t, -0.09], [t, -0.36], [0.46, -0.41], [0.38, -0.54], [0.25, -t]], gold: [[[t, -0.09], [t, -0.36]]] },
  ];
  const parts = PC.map((q) => {
    const n = q.o.length, cx = q.o.reduce((a, p) => a + p[0], 0) / n, cz = q.o.reduce((a, p) => a + p[1], 0) / n, k = new Kit(m), sc = 0.985, L = q.o.map(([x, z]) => [(x - cx) * sc, -(z - cz) * sc]);
    const body = prism(L, TH, 0.016, { mode: 0, smoothDeg: 5 }).shade((x, y, z, a, b, c) => (c < -0.5 ? 0.42 : Math.abs(c) < 0.3 ? 0.62 : 1)); k.put('step', body, new THREE.Matrix4().makeRotationX(-PI / 2).setPosition(0, -TH / 2, 0)); // 断口与背面暗一层：翻起来一明一暗，才看得出厚薄
    const g = new Geo(), V2 = L.map(([x, y]) => new THREE.Vector2(x * 0.955, y * 0.955)), id = V2.map((p) => g.v(p.x, 0.002, -p.y, 0, 1, 0, p.x + cx, p.y - cz, 1, 2, t * 0.88, t * 0.88)), ar = THREE.ShapeUtils.area(V2) > 0; for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(V2, [])) ar ? g.t(id[a], id[b], id[c]) : g.t(id[a], id[c], id[b]); k.put('floor', g);
    for (const [[ax, az], [bx, bz]] of q.gold) { const l = Math.hypot(bx - ax, bz - az); k.put('gold', box(l, 0.10, 0.026, 0.005), new THREE.Matrix4().makeRotationY(-Math.atan2(bz - az, bx - ax)).setPosition((ax + bx) / 2 - cx, -TH / 2, (az + bz) / 2 - cz)); }
    const o = k.done('tilebit'), w = new THREE.Group(); w.add(o); root.add(w); return { w, c: [cx, cz], r: Math.max(...L.map(([x, y]) => Math.hypot(x, y))) * 0.72 };
  });
  // 碎渣
  const N = 26, R = (i) => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); }, cg = new Kit(m); cg.put('step', prism([[-0.5, -0.3], [0.1, -0.5], [0.55, -0.05], [0.2, 0.45], [-0.35, 0.35]], 0.42, 0.05, { smoothDeg: 5 })); const cb = [...cg.bags.values()][0].build(), cr = mesh(cb, m.step, { count: N, name: 'tilecrumb' }), M = new THREE.Matrix4(), Qn = new THREE.Quaternion(), ax = new THREE.Vector3(), Pn = new THREE.Vector3(), Sn = new THREE.Vector3(); cr.frustumCulled = false; root.add(cr);
  const q2 = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
  return { root, parts, set(q) {
    parts.forEach(({ w, c, r }, i) => { const s = q.sh[i]; w.visible = !!s && !s.out; if (!w.visible) return; w.quaternion.setFromAxisAngle(ax.set(Math.cos(s.ax), 0, Math.sin(s.ax)), s.tilt).multiply(q2.setFromAxisAngle(Y, s.yaw)); w.position.set(c[0] * (1 - s.k) + s.x, s.y + TH + Math.abs(Math.sin(s.tilt)) * r, c[1] * (1 - s.k) + s.z); });
    // 碎渣是一把抛物线：落地就停。离御座远的方向多、正对玉帝的方向一颗没有
    for (let i = 0; i < N; i++) { const sd = i % 2 ? 1 : -1, a = 0.15 + 1.1 * R(i), v = (1.2 + 3.4 * R(i + 40)) * q.force, vy = (1.8 + 2.6 * R(i + 80)) * Math.sqrt(q.force), G = 14, T = (2 * vy) / G, x = Math.min(q.crumb, T), z = sd * a * (R(i + 120) < 0.7 ? 1 : -1), s = 0.035 + 0.075 * R(i + 160) ** 2; Pn.set(sd * Math.cos(a) * (0.25 + v * x), Math.max(0, vy * x - 0.5 * G * x * x) + s * 0.25, Math.sin(z) * sd * (0.25 + v * x)); Qn.setFromAxisAngle(ax.set(R(i) - 0.5, R(i + 7) - 0.5, R(i + 9) + 0.1).normalize(), x * (8 + 14 * R(i + 200)) + i); cr.setMatrixAt(i, M.compose(Pn, Qn, Sn.setScalar(s))); } cr.instanceMatrix.needsUpdate = true;
  } };
}

/** 盘龙玉柱一根（局部，y 从 0 起）。龙单独实例化 */
function columnKit(k) {
  const r = D.cd / 2, H = D.hc - 2.6, G = (m, p, y, o = {}) => k.put(m, lathe(p, o.seg ?? 36, { mode: o.mode ?? 0, rep: o.rep ?? 1, sharp: o.sharp ?? 50 }), M4(0, y, 0));
  k.put('step', box(r * 3.3, 0.3, r * 3.3, 0.04), M4(0, 0.15, 0)); { const g = lathe([[r * 1.62, 0], [r * 1.66, 0.10], [r * 1.5, 0.26], [r * 1.22, 0.42], [r * 1.1, 0.5]], 40, { mode: 2, rep: 14 }), L = Math.max(...g.u.filter((_, i) => i % 2)); for (let j = 0; j < g.count; j++) g.u[j * 2 + 1] = 1 - g.u[j * 2 + 1] / L; k.put('step', g, M4(0, 0.3, 0)); }
  G('gold', [[r * 1.12, 0], [r * 1.17, 0.05], [r * 1.12, 0.10], [r * 1.02, 0.12]], 0.8);
  k.put('ivory', lathe([[r, 0.8], [r, H * 0.6], [r * 0.97, H * 0.8], [r * 0.9, H]], 36, { mode: 8 }).shade((x, y) => 0.6 + 0.4 * Math.min(1, (y - 0.6) / 3) * Math.min(1, (H - y) / 2 + 0.35)));
  const band = (y, h, mode, rr) => { const g = lathe([[rr, 0], [rr + 0.03, 0.02], [rr + 0.03, h - 0.02], [rr, h]], 36, { mode, rep: 1 }); for (let j = 0; j < g.count; j++) { g.u[j * 2] *= mode === 3 ? 22 : 1; g.u[j * 2 + 1] *= mode === 3 ? 22 / (2 * PI * rr) : 1; } k.put('gold', g, M4(0, y, 0)); };
  band(1.15, 0.30, 3, r); band(2.05, 0.06, 0, r); band(H * 0.80, 0.42, 3, r * 0.97); band(H * 0.80 - 0.28, 0.07, 0, r * 0.97); band(H * 0.80 + 0.62, 0.07, 0, r * 0.965);
  // 柱头：仰莲托盘
  { const g = lathe([[r * 0.92, 0], [r * 1.1, 0.12], [r * 1.42, 0.42], [r * 1.72, 0.78], [r * 1.76, 0.92]], 40, { mode: 2, rep: 12 }), L = Math.max(...g.u.filter((_, i) => i % 2)); for (let j = 0; j < g.count; j++) g.u[j * 2 + 1] /= L; k.put('step', g, M4(0, H - 0.1, 0)); }
  k.put('step', box(r * 3.7, 0.3, r * 3.7, 0.05), M4(0, H + 0.95, 0)); k.put('gold', box(r * 3.76, 0.06, r * 3.76, 0.02), M4(0, H + 0.82, 0));
}
/** 多份实例：一份合并几何 + 若干矩阵 */
const multi = (build, list, opt = {}) => { const k = new Kit(lxMats()); build(k); const root = new THREE.Group(); for (const [id, b] of k.bags) { const x = mesh(b.build(), k.mats[id], { count: list.length, name: id, ...opt }); list.forEach((m, i) => x.setMatrixAt(i, m)); x.computeBoundingSphere(); x.frustumCulled = true; root.add(x); } return root; };

export function columns(root) {
  const L = [], R = []; for (const z of COLZ) { L.push(M4(-D.cx, 0, z)); R.push(M4(D.cx, 0, z)); }
  root.add(multi(columnKit, [...L, ...R]));
  // 龙头都探向中轴、略朝殿门：左右各一种盘法，正对称
  const D1 = multi((k) => coilDragon(k, { Rc: D.cd / 2, y0: 3.2, y1: 10.2, turns: 2.25, R: 0.235, dir: 1, face: PI - 0.42, mat: 'gold', fine: false, headOut: 1.5, eye: 'gold' }), R.slice(2, 5), { cast: false });
  const D0 = new THREE.Group(); for (const x of D1.children) { const g = x.geometry.clone(), ix = g.index.array; for (const n of ['position', 'normal']) { const a = g.attributes[n].array; for (let i = 0; i < a.length; i += 3) a[i] = -a[i]; } for (let i = 0; i < ix.length; i += 3) { const q = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = q; } g.computeBoundingSphere(); const y = mesh(g, x.material, { count: 3, name: 'gold', cast: false }); L.slice(2, 5).forEach((m, i) => y.setMatrixAt(i, m)); y.computeBoundingSphere(); D0.add(y); } // 左边是右边的镜像
  const drg = [D0, D1]; root.add(D0, D1); return drg;
}
export const columnTops = () => COLZ.flatMap((z) => [-1, 1].map((s) => V(s * D.cx, D.hc - 1.5, z)));

/** 殿身：额枋、灯屏墙、侧间顶、平棊、藻井、殿门。全部象牙色，一两次绘制画完 */
export function shell(k) {
  const I = 'ivory', yB = D.hc - 1.55, zc = (D.zf + D.zw) / 2, hz = (D.zf - D.zw) / 2;
  for (const s of [-1, 1]) {
    // 柱列上的通长额枋：饰带 + 素枋
    k.put(I, box(1.5, 1.55, hz * 2, 0.06, 5), M4(s * D.cx, yB + 0.775, zc)); k.put('gold', box(1.56, 0.08, hz * 2, 0.02), M4(s * D.cx, yB + 0.04, zc));
    // 柱间的挂落：一道浅浅的如意拱，把立柱串成券廊
    for (let i = 0; i <= COLZ.length; i++) { const z1 = i ? COLZ[i - 1] - 0.7 : D.zf, z0 = i < COLZ.length ? COLZ[i] + 0.7 : D.zw, w = z1 - z0; if (w < 1) continue; const p = [[-w / 2, 0], [-w / 2, -2.4]]; for (let j = 0; j <= 20; j++) { const u = j / 20, a = Math.abs(u * 2 - 1); p.push([(-w / 2 + 0.25) + (w - 0.5) * u, -2.25 + 1.75 * Math.pow(Math.max(0, 1 - a * a), 0.5) + 0.12 * Math.abs(Math.sin(u * PI * 3)) * (1 - a)]); } p.push([w / 2, -2.4], [w / 2, 0]); k.put('ivoryDeep', prism(p, 0.42, 0.04, { mode: 0 }), new THREE.Matrix4().makeTranslation(s * D.cx, yB, (z0 + z1) / 2).multiply(new THREE.Matrix4().makeRotationY(PI / 2))); }
    // 侧间：外墙灯屏，一间一扇；壁柱
    const zs = [D.zf, ...COLZ, D.zw]; for (let i = 0; i < zs.length - 1; i++) { const z = (zs[i] + zs[i + 1]) / 2, h = (zs[i] - zs[i + 1]) / 2 - 0.55; if (h < 0.8) continue; k.put(I, quad(V(s * D.wx, 7.6, z), V(0, 0, s * h), V(0, 6.2, 0), 2)); k.put(I, quad(V(s * D.wx, 0.7, z), V(0, 0, s * h), V(0, 0.7, 0), 1)); k.put(I, quad(V(s * D.wx, 14.7, z), V(0, 0, s * h), V(0, 0.9, 0), 5)); }
    for (const z of COLZ) { k.put(I, box(0.7, 15.6, 1.1, 0.06), M4(s * (D.wx - 0.1), 7.8, z)); k.put('gold', box(0.74, 0.12, 1.14, 0.02), M4(s * (D.wx - 0.1), 14.2, z)); k.put('gold', box(0.74, 0.1, 1.14, 0.02), M4(s * (D.wx - 0.1), 1.3, z)); }
    k.put(I, quad(V(s * (D.wx + 0.06), 8, zc), V(0, 0, s * hz), V(0, 8, 0), 0));
    k.put('ivoryDeep', quad(V((s * (D.cx + D.wx)) / 2, 15.6, zc), V((D.wx - D.cx) / 2, 0, 0), V(0, 0, hz), 3, 1, 6));
  }
  // 平棊：中间让出藻井的圆
  const g = new Geo(), n = 64, x = D.cx, ring = []; for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI, c = Math.cos(a), s = Math.sin(a), z0 = D.zw - D.dz, z1 = D.zf - D.dz, t = Math.min(c > 1e-6 ? x / c : c < -1e-6 ? -x / c : 1e9, s > 1e-6 ? z1 / s : s < -1e-6 ? z0 / s : 1e9); ring.push([[c * D.dr, D.dz + s * D.dr], [c * t, D.dz + s * t]]); }
  for (const [cx, cz] of [[x, D.zf], [-x, D.zf], [x, D.zw], [-x, D.zw]]) { let b = 0, bd = 1e9; ring.forEach((r, i) => { const d = Math.hypot(r[1][0] - cx, r[1][1] - cz); if (d < bd) { bd = d; b = i; } }); ring[b][1] = [cx, cz]; }
  const id = ring.map((r) => r.map((p) => g.v(p[0], D.hc, p[1], 0, -1, 0, p[0], p[1], 1, 3, 9, 9))); for (let i = 0; i < n; i++) { const a = id[i], b = id[(i + 1) % n]; g.q(a[0], a[1], b[1], b[0]); } k.put('ivoryDeep', g);
  // 藻井：三重叠涩圈 + 莲瓣穹顶
  const inward = (p, mode, rep = 1) => { const q = lathe(p, 72, { mode, rep, sharp: 50 }); return q; };
  { const R = D.dr, y = D.hc, B = inward([[R, 0], [R, 1.0], [R - 0.45, 1.0], [R - 0.45, 1.7]], 5); for (let j = 0; j < B.count; j++) { B.n[j * 3] *= -1; B.n[j * 3 + 1] *= -1; B.n[j * 3 + 2] *= -1; const yy = B.p[j * 3 + 1]; B.u[j * 2] *= 2 * PI * R; B.u[j * 2 + 1] = (yy < 1.01 ? yy - 0.5 : yy - 1.35); B.b[j * 4 + 3] = yy < 1.01 ? 0.5 : 0.35; } for (let j = 0; j < B.i.length; j += 3) { const t = B.i[j + 1]; B.i[j + 1] = B.i[j + 2]; B.i[j + 2] = t; } k.put(I, B, M4(0, y, D.dz));
    k.put('gold', lathe([[R - 0.02, -0.06], [R + 0.06, -0.10], [R + 0.16, -0.02], [R + 0.16, 0.02]], 72), M4(0, y, D.dz)); k.put('gold', lathe([[R - 0.62, 0], [R - 0.55, -0.06], [R - 0.42, 0], [R - 0.42, 0.05]], 72), M4(0, y + 1.72, D.dz)); }
  const R1 = D.dr - 0.5, h1 = D.dh - 1.7; k.put(I, grid(72, 20, (a, b) => { const t = (b * PI) / 2, r = Math.max(0.02, Math.cos(t)) * R1, th = a * 2 * PI; return { p: V(Math.cos(th) * r, D.hc + 1.7 + Math.sin(t) * h1, D.dz + Math.sin(th) * r), u: [a, b] }; }, { mode: 4, flip: false }));
  // 殿门一面：三樘通高灯屏
  for (const [cx, w] of [[-6.9, 1.6], [6.9, 1.6], [-11.8, 1.9], [11.8, 1.9]]) k.put(I, quad(V(cx, 7.2, D.zf), V(-w, 0, 0), V(0, 7.0, 0), 2)); k.put(I, quad(V(0, 17, D.zf + 0.02), V(-D.wx, 0, 0), V(0, 2.6, 0), 1)); for (const q of [-1, 1]) k.put(I, quad(V(q * (D.wx + 2.2) / 2, 7, D.zf + 0.06), V(-(D.wx - 2.2) / 2, 0, 0), V(0, 8, 0), 0)); // 正中是敞开的殿门，7-1 从这里退出去
}

/** 圆窗：开了圆洞的整面后墙 + 窗券 */
export function moon(k) {
  const n = 96, R = D.wr, X = D.wx + 0.4, y1 = D.hc, g = new Geo(), z = D.zw; const pt = (a) => { const c = Math.cos(a), s = Math.sin(a), t = Math.min(Math.abs(c) > 1e-6 ? X / Math.abs(c) : 1e9, s > 1e-6 ? (y1 - D.wy) / s : s < -1e-6 ? D.wy / -s : 1e9); return [c * t, D.wy + s * t]; };
  const rows = []; for (let i = 0; i <= n; i++) { const a = (i / n) * 2 * PI, o = pt(a), c = [Math.cos(a) * R, D.wy + Math.sin(a) * R]; rows.push([c, o].map((p, q) => g.v(p[0], p[1], z, 0, 0, 1, p[0], p[1] - y1 / 2, 1, 0, X, y1 / 2))); } for (let i = 0; i < n; i++) g.q(rows[i][0], rows[i][1], rows[i + 1][1], rows[i + 1][0]); k.put('ivory', g);
  // 四角补齐
  for (const [cx, cy] of [[X, y1], [-X, y1], [X, 0], [-X, 0]]) { let best = [], a = Math.atan2(cy - D.wy, cx); if (a < 0) a += 2 * PI; const i = Math.floor((a / (2 * PI)) * n); best = [pt((i / n) * 2 * PI), pt(((i + 1) / n) * 2 * PI)]; const q = new Geo(), V3 = (p) => q.v(p[0], p[1], z, 0, 0, 1, p[0], p[1] - y1 / 2, 1, 0, X, y1 / 2); q.t(V3(best[0]), V3([cx, cy]), V3(best[1])); k.put('ivory', q); }
  const ring = (pr, mode, mat, seg = 96) => { const G = new Geo(), rowsR = []; let L = [0]; for (let i = 1; i < pr.length; i++) L.push(L[i - 1] + Math.hypot(pr[i][0] - pr[i - 1][0], pr[i][1] - pr[i - 1][1])); const tot = L[L.length - 1];
    for (let s = 1; s < pr.length; s++) { const [r0, z0] = pr[s - 1], [r1, zz1] = pr[s], dl = Math.hypot(r1 - r0, zz1 - z0), nr = -(zz1 - z0) / dl, nz = (r1 - r0) / dl, sgn = 1, hh = dl / 2, rr = []; for (let i = 0; i <= seg; i++) { const a = (i / seg) * 2 * PI, c = Math.cos(a), q = Math.sin(a); rr.push([[r0, z0, -hh], [r1, zz1, hh]].map(([r, zz, v]) => G.v(c * r, D.wy + q * r, z + zz, c * nr * sgn, q * nr * sgn, nz * sgn, a * R, v, 1, mode, 9, hh))); } for (let i = 0; i < seg; i++) G.q(rr[i][0], rr[i][1], rr[i + 1][1], rr[i + 1][0]); } k.put(mat, G); };
  ring([[R, -0.42], [R, 0.34]], 0, 'step'); ring([[R, 0.34], [R + 0.16, 0.40], [R + 0.30, 0.34]], 0, 'gold'); ring([[R + 0.30, 0.30], [R + 1.25, 0.30]], 6, 'ivory'); ring([[R + 1.25, 0.30], [R + 1.34, 0.38], [R + 1.46, 0.30], [R + 1.50, 0]], 0, 'gold');
  // 窗沿：一条矮玉坎，能坐人
  const w = Math.sqrt(R * R - (D.wy - D.ht - 0.46) ** 2); k.put('step', box(w * 2 + 0.5, 0.46, 0.95, 0.05), M4(0, D.ht + 0.23, z - 0.05)); k.put('gold', box(w * 2 + 0.52, 0.03, 0.97, 0.01), M4(0, D.ht + 0.40, z - 0.05));
}

/** 悬在半空的白玉碎片：几何一份，实例若干 */
export function shards(n = 230) {
  const R = rng(77), pts = [[-0.62, -0.30], [-0.10, -0.58], [0.55, -0.36], [0.70, 0.18], [0.16, 0.52], [-0.44, 0.40]], k = new Kit(lxMats()); k.put('step', prism(pts, 0.26, 0.035, { smoothDeg: 10 }));
  const m = mesh(k.bags.get('step').build(), lxMats().step, { count: n }); const list = Array.from({ length: n }, (_, i) => {
    const big = i < n * 0.3, a = R() * 6.283, q = Math.sqrt(R()), r0 = q * 5.2, s = big ? 0.55 + R() * 1.15 : 0.08 + R() * R() * 0.42, r1 = 1.6 + q * 6.4 + R() * 1.5;
    return { a, r0, r1, y0: D.hc + 7 - q * q * 3, y1: big ? 12 + R() * 13 : 7 + R() * 19, s: [s * (0.7 + R() * 0.6), s * (0.7 + R() * 0.6), s * (0.6 + R() * 0.7)], ax: V(R() - 0.5, R() - 0.5, R() - 0.5).normalize(), w: (R() - 0.5) * 7, w0: R() * 6.28, d: R() * 0.25, sd: R() * 50 }; });
  return { m, list };
}
