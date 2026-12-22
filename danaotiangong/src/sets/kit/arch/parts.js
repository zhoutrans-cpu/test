// 小木作、石作与陈设。每个函数把构件放进 Kit；尺寸单位米。
import * as THREE from 'three';
import { Geo, box, prism, lathe, sweep, grid, memo, nets, smin, sdCap, sdEll, M4, M4e, M4b, fixWinding } from './prim.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const RX = (a) => new THREE.Matrix4().makeRotationX(a), RY = (a) => new THREE.Matrix4().makeRotationY(a);

// ———————————————— 斗拱
/** 斗：上耳直、中平、下欹内凹。w 上宽，h 高 */
export function dou(w, h, mode = 0, fine = true) {
  return memo(`dou|${w.toFixed(3)}|${h.toFixed(3)}|${mode}|${fine}`, () => {
    const g = new Geo(), b = w / 2, r = fine ? [[b * 0.70, 0], [b * 0.74, h * 0.14], [b * 0.84, h * 0.30], [b, h * 0.42], [b, h * 0.96], [b * 0.96, h]] : [[b * 0.7, 0], [b, h * 0.42], [b, h]];
    for (let s = 0; s < 4; s++) { const c = Math.round(Math.cos((s * Math.PI) / 2)), q = Math.round(Math.sin((s * Math.PI) / 2)); for (let i = 0; i < r.length - 1; i++) { const [a0, y0] = r[i], [a1, y1] = r[i + 1], l = Math.hypot(a1 - a0, y1 - y0), ny = -(a1 - a0) / l, nz = (y1 - y0) / l, P = (x, y, z) => g.v(x * c + z * q, y, -x * q + z * c, nz * q, ny, nz * c, x, y - h / 2, 1, mode, b, h / 2); g.q(P(-a0, y0, a0), P(a0, y0, a0), P(a1, y1, a1), P(-a1, y1, a1)); } }
    for (const [i, s] of [[0, -1], [r.length - 1, 1]]) { const a = r[i][0], y = r[i][1], P = (x, z) => g.v(x, y, z, 0, s, 0, x, z, 1, mode, b, b); g.q(P(-a, a), P(a, a), P(a, -a), P(-a, -a)); }
    return fixWinding(g);
  });
}
/** 拱：两端下角四瓣卷杀。沿 x 长 L，高 h，厚 t */
export function gong(L, h, t, mode = 0, fine = true) {
  return memo(`gong|${L.toFixed(3)}|${h.toFixed(3)}|${t.toFixed(3)}|${mode}|${fine}`, () => { const a = L / 2, c = Math.min(h * 1.25, a * 0.62), arc = fine ? [[0, 1], [0.12, 0.62], [0.34, 0.32], [0.64, 0.11], [1, 0]] : [[0, 0.75], [0.8, 0]], R = arc.map(([x, y]) => [a - c * x, h * 0.62 * y]); return prism([...R.slice().reverse().map(([x, y]) => [x, y]), [a, h], [-a, h], ...R.map(([x, y]) => [-x, y])], t, fine ? t * 0.1 : 0, { mode }); });
}
/** 昂：斜出的长木，昂嘴琴面内凹 */
const ang = (L, h, t, mode, fine) => memo(`ang|${L.toFixed(3)}|${h.toFixed(3)}|${mode}|${fine}`, () => prism([[0, 0], [L - h * 0.9, 0], [L, h * 0.22], [L, h * 0.36], [L - h * 0.7, h * 0.52], [L - h * 1.5, h], [0, h]], t, fine ? t * 0.1 : 0, { mode }));

/**
 * 一朵斗拱（七铺作双抄双下昂，或更少）。f：一份的长度（材高 15 份）；jumps 出跳数 1..4；原点在栌斗底，+z 向外。返回 { g, reach 出跳长, h 总高 }
 */
export function puzuo(f, jumps = 4, detail = 2, diag = 1) {
  const reach = 30 * f * jumps, h = (12 + 21 * jumps + 15) * f;
  return { reach, h, g: memo(`puzuo|${f.toFixed(4)}|${jumps}|${detail}|${diag}`, () => {
    const g = new Geo(), fine = detail > 1, T = 10 * f, C = 15 * f, S = (L, m = 1) => gong(L * f, C, T, m, fine), sd = dou(16 * f, 10 * f, 0, fine), z90 = RY(-Math.PI / 2), ao = (z, y) => 0.50 + 0.5 * Math.min(1, Math.max(0, z / reach) * 0.8 + 0.25);
    const put = (geo, x, y, z, ry = 0, aa) => g.add(geo, ry ? new THREE.Matrix4().makeTranslation(x, y, z).multiply(RY(ry)) : M4(x, y, z), { ao: aa ?? ao(z, y) });
    g.add(dou(34 * f, 20 * f, 1, fine), null, { ao: 0.85 });
    const row = (L, z, y, m) => { if (diag !== 1) return; put(S(L, m), 0, y, z); for (const s of [-1, 0, 1]) put(sd, s * (L / 2 - 6) * f, y + 14 * f, z); };
    for (let j = 0; j < jumps; j++) {
      const y = (12 + 21 * j) * f, zo = 30 * f * (j + 1) * diag, isAng = jumps >= 3 && j >= jumps - 2;
      if (!isAng) { const Lz = zo * 2 + 12 * f; put(gong(Lz, C, T, 0, fine), 0, y, 0, -Math.PI / 2); put(sd, 0, y + 14 * f, zo); }
      else { // 昂：自里跳斜出，压着上一跳的斗，昂嘴探出跳头之外
        const sl = 0.34, Lz = 104 * f * diag, m = new THREE.Matrix4().makeTranslation(0, y + 14 * f + Math.sin(sl) * (Lz - 34 * f * diag), zo - Math.cos(sl) * (Lz - 34 * f * diag)).multiply(RX(sl)).multiply(z90); g.add(ang(Lz, C, T, 0.7, fine), m, { ao: ao(zo) }); put(sd, 0, y + 14 * f, zo); }
      if (detail > 0) { row(62, j ? zo - 30 * f * diag : 0, y, 1); if (j && j < 3) row(92, Math.max(0, zo - 60 * f * diag), y, 0); }
      if (j === jumps - 1) { row(72, zo, y + 21 * f, 1); put(gong(56 * f, C, T, 0, fine), 0, y + 21 * f, zo - 12 * f, -Math.PI / 2); }
    }
    return g;
  }) };
}

// ———————————————— 柱
/** 柱：带卷杀的木柱 + 覆莲柱础 + 柱头彩画。d 柱径 */
export function column(k, x, z, y, H, d, { detail = 2, mat = 'lac', base = true, key = 'col', band = true } = {}) {
  const r = d / 2, seg = detail > 1 ? 28 : detail ? 18 : 10, bh = base ? d * 0.42 : 0;
  k.inst(mat, `${key}${H.toFixed(2)}|${d.toFixed(2)}`, () => { const p = [[r * 1.0, bh], [r * 1.0, H * 0.62], [r * 0.985, H * 0.78], [r * 0.93, H * 0.92], [r * 0.84, H * 0.985], [r * 0.78, H]]; return lathe(p, seg).shade((a, b) => 0.55 + 0.45 * Math.min(1, (b - bh) / (H * 0.25)) * Math.min(1, (H - b) / (H * 0.12) + 0.4)); }, M4(x, y, z));
  if (band && detail) k.inst('paint', `band${H.toFixed(2)}|${d.toFixed(2)}`, () => { const n = Math.round((2 * Math.PI * r) / (d * 0.52)), g = new Geo(); const b0 = H * 0.80, b1 = H * 0.945, rr = (yy) => { const t = yy / H; return r * (t < 0.92 ? 0.985 - (0.055 * (t - 0.78)) / 0.14 : 0.93 - (0.09 * (t - 0.92)) / 0.065) + d * 0.012; }; const c = (2 * Math.PI * r) / n, rows = Math.max(1, Math.round((b1 - b0) / c)), pr = []; for (let i = 0; i <= 6; i++) { const yy = b0 + ((b1 - b0) * i) / 6; pr.push([rr(yy), yy]); } g.add(lathe(pr, seg, { mode: 7, rep: n })); for (let j = 0; j < g.count; j++) g.u[j * 2 + 1] *= rows / (b1 - b0); g.setMode(7).shade(() => 0.75); return g; }, M4(x, y, z));
  if (band && detail) k.inst('gold', `ring${d.toFixed(2)}`, () => lathe([[r * 0.98, -d * 0.045], [r * 1.05, -d * 0.03], [r * 1.07, 0], [r * 1.05, d * 0.03], [r * 0.98, d * 0.045]], seg, { sharp: 70 }), M4(x, y + H * 0.795, z)).inst('gold', `ring${d.toFixed(2)}`, null, M4(x, y + H * 0.95, z, 0, 0.94, 1, 0.94));
  if (base) k.inst('jade', `cb${d.toFixed(2)}`, () => columnBase(d, detail), M4(x, y, z));
}
export function columnBase(d, detail = 2) {
  const r = d / 2, seg = detail > 1 ? 40 : 24, g = new Geo(); g.add(box(d * 1.9, d * 0.14, d * 1.9, d * 0.03, 5), M4(0, d * 0.07, 0));
  const p = []; for (let i = 0; i <= 8; i++) { const u = i / 8; p.push([r * (1.78 - 0.62 * Math.pow(u, 1.8)), d * (0.14 + 0.22 * Math.sin(u * 1.45))]); } const l = lathe(p, seg, { mode: 2, rep: 12 }); const vmax = Math.max(...l.u.filter((_, i) => i % 2)); for (let j = 0; j < l.count; j++) l.u[j * 2 + 1] = 1 - l.u[j * 2 + 1] / vmax; g.add(l);
  return g.add(lathe([[r * 1.16, d * 0.355], [r * 1.2, d * 0.38], [r * 1.16, d * 0.42], [r * 1.0, d * 0.44]], seg));
}

/** 梁枋：从 a 到 b 的彩画大木，h 高 t 厚；mode 2 额枋彩画 / 6 卷草窄条 */
export function beam(k, a, b, h, t, mode = 2, mat = 'paint', ao = 1) {
  const d = b.clone().sub(a), L = d.length(), z = d.divideScalar(L), side = V(0, 1, 0).cross(z).normalize(), g = box(L, h, t, Math.min(h, t) * 0.06, mode); k.put(mat, g, M4b(a.clone().add(b).multiplyScalar(0.5), z, V(0, 1, 0), side.negate()), { ao });
}

// ———————————————— 门窗
/** 隔扇：在柱间从 (x0) 到 (x1) 平分 n 扇，局部坐标 +z 为外。kind door|window */
export function geshan(k, w, h, n, { kind = 'door', mat = 'lac', detail = 2 } = {}) {
  const pw = w / n, fr = Math.min(0.14, pw * 0.12), sill = kind === 'window' ? h * 0.30 : 0;
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + pw * (i + 0.5), hh = h - sill; k.inst(mat, `ges|${kind}|${pw.toFixed(2)}|${hh.toFixed(2)}`, () => { const g = new Geo(), W = pw / 2, H = hh / 2, m = kind === 'window' ? 2 : 1, P = (a, b) => g.v(a, b, 0, 0, 0, 1, a, b, 1, m, W, H); g.q(P(-W, -H), P(W, -H), P(W, H), P(-W, H)); if (detail) { for (const s of [-1, 1]) { g.add(box(fr, hh, fr * 1.2, fr * 0.18), M4(s * (W - fr / 2), 0, fr * 0.3)); g.add(box(pw - fr * 2, fr, fr * 1.1, fr * 0.18), M4(0, s * (H - fr / 2), fr * 0.25)); } if (m === 1) for (const y of [-0.30, -0.42]) g.add(box(pw - fr * 2, fr * 0.8, fr, fr * 0.16), M4(0, H * y * 1.0, fr * 0.22)); } return g; }, M4(x, sill + hh / 2, 0));
  }
  if (sill) { k.put('lacDark', box(w, sill, 0.2, 0.02), M4(0, sill / 2, 0)); k.put(mat, box(w, 0.16, 0.36, 0.03), M4(0, sill, 0.03)); }
}
/** 巨门扇：钉金门钉，兽面衔环。局部原点在门轴底，沿 +x 展开宽 w */
export function gateLeaf(w, h, detail = 2) {
  const r = w * 0.032, nx = 7, ny = Math.max(7, Math.round((h * 0.9) / (w * 0.13)));
  return (k) => {
    k.put('lac', box(w, h, w * 0.06, w * 0.01, 3), M4(w / 2, h / 2, 0)); const t = w * 0.03;
    for (const y of [0.02, 0.98]) k.put('gold', box(w * 1.0, h * 0.03, w * 0.075, w * 0.008, 3), M4(w / 2, h * y, 0));
    for (const x of [0.015, 0.985]) k.put('gold', box(w * 0.03, h, w * 0.075, w * 0.008, 0), M4(w * x, h / 2, 0));
    if (!detail) return;
    for (const s of [1, -1]) for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) k.inst('gold', `ding${r.toFixed(3)}`, () => lathe([[r * 1.12, 0], [r * 0.98, r * 0.55], [r * 0.58, r * 0.95], [0.001, r * 1.08]], detail > 1 ? 9 : 6, { sharp: 80 }), new THREE.Matrix4().makeTranslation(w * (0.12 + (0.76 * i) / (nx - 1)), h * (0.06 + (0.88 * j) / (ny - 1)), s * t).multiply(RX((s * Math.PI) / 2)));
    for (const s of [1, -1]) { const R = w * 0.09, x = w * 0.86, y = h * 0.46; k.put('gold', mask(), M4e([x, y, s * t], [0, s > 0 ? 0 : Math.PI, 0], R * 1.5)); k.put('gold', torus(R, R * 0.13), M4(x, y - R * 1.05, s * (t + R * 0.55))); }
  };
}
export const torus = (R, r, a = 28, b = 8, mode = 0) => memo(`torus|${R.toFixed(3)}|${r.toFixed(3)}|${a}`, () => fixWinding(grid(b, a, (u, v) => { const A = u * Math.PI * 2, B = v * Math.PI * 2, q = R + Math.cos(A) * r; return { p: V(Math.cos(B) * q, Math.sin(B) * q, Math.sin(A) * r), u: [u, v] }; }, { mode })));
/** 铺首兽面，单位半径 1，朝 +z */
export const mask = () => memo('mask', () => nets((x, y, z) => { const a = Math.abs(x); let d = sdEll(x, y, z, [0, 0, 0.05], [0.8, 0.85, 0.32]); d = smin(d, sdEll(a, y, z, [0.33, 0.25, 0.32], [0.2, 0.17, 0.16]), 0.08); d = smin(d, sdCap(a, y, z, [0.15, 0.52, 0.28], [0.7, 0.72, 0.16], 0.12, 0.05), 0.08); d = smin(d, sdEll(x, y, z, [0, -0.08, 0.42], [0.22, 0.26, 0.2]), 0.08); d = smin(d, sdCap(a, y, z, [0.1, -0.34, 0.42], [0.45, -0.42, 0.28], 0.1, 0.06), 0.06); d = smin(d, sdCap(a, y, z, [0.5, 0.75, 0.1], [0.62, 1.12, 0.12], 0.13, 0.03), 0.06); return Math.max(d, -z); }, [-1.05, -1.05, -0.06], [1.05, 1.25, 0.75], 0.075, { aoR: 0.16 }), true);

// ———————————————— 石作
/** 沿凸多边形 pts([x,z] 逆时针俯视皆可) 外扩的叠涩须弥座。h 总高；返回顶面外扩量 */
export function plinth(k, pts, y, h, { mat = 'jade', floor = 'jadeFloor', floorMode = 1, fine = true, out = h * 0.22, plain = false, top = true } = {}) {
  const n = pts.length; let A = 0; for (let i = 0; i < n; i++) A += pts[i][0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * pts[i][1]; if (A < 0) pts = pts.slice().reverse();
  // 断面：[外扩, 高, 本段纹样]
  const O = out, prof = plain ? [[O * 0.5, 0, 0], [O * 0.5, h * 0.9, 5], [O * 0.7, h * 0.92, 0], [O * 0.7, h, 0]] : [[O * 1.05, 0, 0], [O * 1.05, h * 0.10, 0], [O * 0.92, h * 0.12, 4], [O * 0.92, h * 0.20, 4]];
  if (!plain) { const arc = (a0, y0, a1, y1, m, bulge) => { for (let i = 1; i <= 5; i++) { const u = i / 5; prof.push([a0 + (a1 - a0) * (bulge > 0 ? Math.sin((u * Math.PI) / 2) : 1 - Math.cos((u * Math.PI) / 2)), y0 + (y1 - y0) * (bulge > 0 ? 1 - Math.cos((u * Math.PI) / 2) : Math.sin((u * Math.PI) / 2)), m, u]); } };
    arc(O * 0.92, h * 0.20, O * 0.12, h * 0.34, 2, -1); prof.push([O * 0.12, h * 0.36, 0], [0, h * 0.37, 0], [0, h * 0.66, 1], [O * 0.12, h * 0.67, 0]); arc(O * 0.12, h * 0.68, O * 0.86, h * 0.82, 2, 1); prof.push([O * 0.86, h * 0.84, 0], [O, h * 0.85, 0], [O, h * 0.985, 4], [O * 0.985, h, 0]); }
  const g = new Geo(), E = pts.map((p, i) => { const q = pts[(i + 1) % n], dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz); return { nx: dz / l, nz: -dx / l, l, tx: dx / l, tz: dz / l }; });
  const off = (i, o) => { const a = E[(i + n - 1) % n], b = E[i], c = 1 + a.nx * b.nx + a.nz * b.nz; return [pts[i][0] + ((a.nx + b.nx) / c) * o, pts[i][1] + ((a.nz + b.nz) / c) * o]; };
  for (let i = 0; i < n; i++) for (let s = 1; s < prof.length; s++) {
    const [o0, y0] = prof[s - 1], [o1, y1, m, u1] = prof[s], e = E[i], a = off(i, o0), b = off((i + 1) % n, o0), c = off((i + 1) % n, o1), d = off(i, o1), dl = Math.hypot(o1 - o0, y1 - y0) || 1e-6, nh = (y1 - y0) / dl, nv = -(o1 - o0) / dl, H = (y1 - y0) / 2;
    const seg = Math.max(1, Math.min(24, Math.ceil(e.l / 6))), cy = (y0 + y1) / 2, w = h * 0.22; const ao = (yy, oo) => (m === 2 ? 0.8 : 1) * (0.62 + 0.38 * Math.min(1, (yy / h) * 1.5 + 0.1)) * (oo < O * 0.2 && !plain ? 0.62 : 1);
    const P = (q0, q1, t, yy, oo, vv) => { const x = q0[0] + (q1[0] - q0[0]) * t, z = q0[1] + (q1[1] - q0[1]) * t, along = (x - pts[i][0]) * e.tx + (z - pts[i][1]) * e.tz - e.l / 2; return g.v(x, y + yy, z, e.nx * nh, nv, e.nz * nh, m === 2 ? along / w : m === 4 ? along / (h * 0.1) : m === 3 ? along : along, m === 2 ? vv : m === 4 ? (yy - cy) / (h * 0.1) + 0.5 : m === 1 ? yy - cy : yy, ao(yy, oo), m, e.l / 2, Math.abs(H)); };
    const v0 = u1 !== undefined ? u1 - 0.2 : 0, v1 = u1 ?? 1, lower = s < 10; // 下为覆莲、上为仰莲
    for (let q = 0; q < seg; q++) g.q(P(a, b, q / seg, y0, o0, lower ? 1 - v0 : v0), P(a, b, (q + 1) / seg, y0, o0, lower ? 1 - v0 : v0), P(d, c, (q + 1) / seg, y1, o1, lower ? 1 - v1 : v1), P(d, c, q / seg, y1, o1, lower ? 1 - v1 : v1));
  }
  k.put(mat, fixWinding(g));
  if (top) { const f = new Geo(), T = pts.map((_, i) => off(i, prof[prof.length - 1][0])); const id = T.map((p) => f.v(p[0], y + h, p[1], 0, 1, 0, p[0], p[1], 1, floorMode)); for (let i = 1; i < n - 1; i++) f.t(id[0], id[i], id[i + 1]); k.put(floor, fixWinding(f)); }
  return prof[prof.length - 1][0];
}
export const rectPts = (a, b, x = 0, z = 0) => [[x - a, z - b], [x + a, z - b], [x + a, z + b], [x - a, z + b]];
export const polyPts = (r, n, ph = Math.PI / n) => Array.from({ length: n }, (_, i) => [Math.sin(ph + (i * 2 * Math.PI) / n) * r, Math.cos(ph + (i * 2 * Math.PI) / n) * r]);

/** 望柱：八角柱身，莲苞柱头 */
const wangzhu = (h, fine) => memo(`wz|${h.toFixed(2)}|${fine}`, () => { const w = h * 0.16, g = new Geo().add(box(w * 1.25, h * 0.06, w * 1.25, 0.01), M4(0, h * 0.03, 0)).add(box(w, h * 0.70, w, w * 0.12), M4(0, h * 0.38, 0)); const r = w * 0.5; g.add(lathe([[r * 1.0, 0], [r * 1.15, h * 0.02], [r * 0.7, h * 0.045], [r * 0.62, h * 0.06]], fine ? 16 : 8), M4(0, h * 0.72, 0)); const b = lathe([[r * 0.62, 0], [r * 1.12, h * 0.035], [r * 1.22, h * 0.08], [r * 1.0, h * 0.14], [r * 0.5, h * 0.19], [0.001, h * 0.225]], fine ? 20 : 8, { mode: 2, rep: 6, sharp: 80 }); const L = Math.max(...b.u.filter((_, i) => i % 2)); for (let j = 0; j < b.count; j++) b.u[j * 2 + 1] /= L; return g.add(b, M4(0, h * 0.775, 0)); });
/** 栏杆：沿折线 path([x,y,z]…) 立望柱、寻杖、云拱、华版。gap 每间宽 */
export function railing(k, path, { h = 1.15, gap = 1.9, mat = 'jade', detail = 2, first = true, last = true } = {}) {
  for (let i = 0; i < path.length - 1; i++) {
    const a = V(...path[i]), b = V(...path[i + 1]), d = b.clone().sub(a), L = d.length(), n = Math.max(1, Math.round(L / gap)), z = d.clone().normalize(), hz = V(d.x, 0, d.z), hl = hz.length(), s = hl / n, sl = d.y / hl; hz.normalize(); const nrm = V(-hz.z, 0, hz.x);
    for (let j = i || !first ? 1 : 0; j <= n - (i === path.length - 2 && !last ? 1 : 0); j++) k.inst(mat, `wz${h}`, wangzhu(h, detail > 1), M4b(a.clone().addScaledVector(d, j / n), hz, V(0, 1, 0), nrm));
    for (let j = 0; j < n; j++) { const c = a.clone().addScaledVector(d, (j + 0.5) / n), m = new THREE.Matrix4().makeBasis(hz.clone().multiplyScalar(s).add(V(0, sl * s, 0)), V(0, 1, 0), nrm).setPosition(c); // 斜栏用切变，竖杆仍竖直
      k.inst(mat, `lan${h}|${detail}`, () => { const g = new Geo(), t = h * 0.085; g.add(lathe([[t * 0.55, -0.5], [t * 0.55, 0.5]], detail > 1 ? 12 : 6), new THREE.Matrix4().makeTranslation(0, h * 0.70, 0).multiply(new THREE.Matrix4().makeRotationZ(Math.PI / 2))); g.add(box(1, h * 0.075, t * 1.5, 0.008), M4(0, h * 0.48, 0)); g.add(box(1, h * 0.10, t * 1.8, 0.008), M4(0, h * 0.05, 0));
        const W = gap / 2, H = h * 0.175; for (const q of [1, -1]) { const P = (x, y) => g.v(x, y + h * 0.275, q * t * 0.42, 0, 0, q, x * gap, y, 0.9, 1, W, H); g.q(P(-0.5, -H), P(0.5, -H), P(0.5, H), P(-0.5, H)); }
        if (detail) for (const x of [-0.25, 0.25]) g.add(lathe([[0.045, 0], [0.075, h * 0.05], [0.04, h * 0.09], [0.07, h * 0.15]], 8, { sx: 1 / gap * 1.0 }), M4(x, h * 0.515, 0)); return fixWinding(g); }, m); }
  }
}
/** 踏道：宽 w，由 (0,0,0) 沿 +z 向下降 h。steps 级；danbi 中央御路石雕 */
export function stairs(k, { w, h, steps, tread = 0.38, danbi = 0, mat = 'jade', rail = true, detail = 2, railH = 1.15 }) {
  steps ??= Math.max(3, Math.round(h / 0.17)); const r = h / steps, run = steps * tread, side = (x0, x1) => { for (let i = 0; i < steps; i++) k.put(mat, box(x1 - x0, r * 1.6, tread * 1.08, 0.018), M4((x0 + x1) / 2, -r * (i + 1) - r * 0.3 + r * 0.5, tread * (i + 0.5)), { ao: 0.85 }); }, cw = Math.max(0.35, w * 0.025), S = Math.hypot(run, h);
  if (danbi) { side(-w / 2, -danbi / 2); side(danbi / 2, w / 2); const a = Math.atan2(h, run); k.put(mat, grid(4, 12, (u, v) => ({ p: V((u - 0.5) * danbi, -h * v + r * 0.7, run * v), u: [((u - 0.5) * danbi) / (danbi * 0.32), (v * S) / (danbi * 0.32)] }), { mode: 3, flip: true })); for (const s of [-1, 1]) k.put(mat, box(danbi * 0.05, 0.28, S, 0.03), new THREE.Matrix4().makeTranslation((s * danbi) / 2, -h / 2 + r * 0.6, run / 2).multiply(RX(a))); }
  else side(-w / 2, w / 2);
  const a = Math.atan2(h, run); for (const s of [-1, 1]) { k.put(mat, prism([[0, 0.12], [run, -h + 0.12], [run, -h], [0, -h]], cw, 0.02, { mode: 0 }), new THREE.Matrix4().makeTranslation(s * (w / 2 + cw / 2), 0, 0).multiply(RY(-Math.PI / 2)).multiply(M4(0, 0, 0))); if (rail) railing(k, [[s * (w / 2 + cw / 2), 0.1, 0.1], [s * (w / 2 + cw / 2), -h + 0.1, run - 0.1]], { h: railH, mat, detail, first: false }); }
  return { run };
}

// ———————————————— 陈设
/** 灯笼：圆润的绢灯，金盖金托，流苏。原点为挂点，H 总高 */
export function lantern(k, x, y, z, H = 1.6, { mat = 'lamp', gold = 'gold' } = {}) {
  k.inst(gold, `lanA${H}`, () => { const g = new Geo(), r = H * 0.30; g.add(lathe([[H * 0.012, 0], [H * 0.012, -H * 0.12]], 6)); g.add(lathe([[r * 0.55, -H * 0.20], [r * 0.72, -H * 0.185], [r * 0.42, -H * 0.15], [r * 0.10, -H * 0.11], [0.001, -H * 0.10]], 18, { sharp: 70 })); g.add(lathe([[0.001, -H * 0.70], [r * 0.4, -H * 0.69], [r * 0.62, -H * 0.655], [r * 0.55, -H * 0.64]], 18, { sharp: 70 })); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; g.add(lathe([[H * 0.006, -H * 0.98], [H * 0.010, -H * 0.70]], 5), M4(Math.cos(a) * r * 0.42, 0, Math.sin(a) * r * 0.42)); } g.add(lathe([[H * 0.012, -H * 1.0], [H * 0.022, -H * 0.93], [H * 0.01, -H * 0.70]], 8)); return fixWinding(g); }, M4(x, y, z));
  k.inst(mat, `lanB${H}`, () => { const r = H * 0.30, p = []; for (let i = 0; i <= 10; i++) { const a = (i / 10) * Math.PI; p.push([r * (0.55 + 0.45 * Math.sin(a)), H * (-0.42 - 0.225 * Math.cos(a))]); } const g = lathe(p, 36); for (let j = 0; j < g.count; j++) { g.b[j * 4 + 2] = 1; g.b[j * 4 + 3] = 1; g.u[j * 2 + 1] = (g.p[j * 3 + 1] + H * 0.645) / (H * 0.45); } return g; }, M4(x, y, z));
}
/** 宫灯石座/金座立灯：座在地面，H 总高 */
export function standLamp(k, x, y, z, H = 2.6, { mat = 'lamp', body = 'gold' } = {}) {
  k.inst(body, `slA${H}`, () => { const g = new Geo(), r = H * 0.16; g.add(lathe([[r * 1.2, 0], [r * 1.25, H * 0.03], [r * 0.85, H * 0.07], [r * 0.35, H * 0.11], [r * 0.28, H * 0.2], [r * 0.42, H * 0.24], [r * 0.26, H * 0.28], [r * 0.22, H * 0.52], [r * 0.4, H * 0.56], [r * 0.95, H * 0.62], [r * 1.0, H * 0.64], [0.001, H * 0.64]], 24, { sharp: 60 })); for (let i = 0; i < 6; i++) { const a = (i / 6 + 1 / 12) * 6.283; g.add(box(H * 0.012, H * 0.2, H * 0.012, 0.004), M4(Math.cos(a) * r * 0.78, H * 0.74, Math.sin(a) * r * 0.78)); } g.add(lathe([[r * 1.45, H * 0.835], [r * 1.38, H * 0.85], [r * 0.8, H * 0.885], [r * 0.3, H * 0.94], [r * 0.12, H * 0.95], [r * 0.2, H * 0.975], [0.001, H]], 6, { facet: true })); return fixWinding(g); }, M4(x, y, z));
  k.inst(mat, `slB${H}`, () => { const r = H * 0.16, g = lathe([[r * 0.72, H * 0.645], [r * 0.74, H * 0.74], [r * 0.72, H * 0.835]], 24); for (let j = 0; j < g.count; j++) { g.b[j * 4 + 3] = 1; g.u[j * 2 + 1] = (g.p[j * 3 + 1] - H * 0.645) / (H * 0.19); } return g; }, M4(x, y, z));
}
/** 幡：竖长织锦，顶横杆，下缘三尖。原点为挂点，宽 w 长 L，朝 +z；c 0 朱 1 青 2 绿 */
export function banner(k, x, y, z, w, L, ry = 0, c = 0) {
  k.inst('cloth', `fan${w}|${L}|${c}`, () => grid(6, 28, (u, v) => { const q = (u - 0.5) * w, tip = v > 0.93 ? (v - 0.93) / 0.07 : 0, d = Math.abs(((u * 3) % 1) - 0.5) * 2; return { p: V(q, -v * L - tip * w * 0.22 * (1 - (u === 1 ? 1 : d)), 0), u: [q, v * L] }; }, { mode: c, hs: [w / 2, L] }), M4(x, y, z, ry)); k.inst('gold', `fang${w}`, () => new Geo().add(lathe([[w * 0.03, -w * 0.62], [w * 0.03, w * 0.62]], 8), new THREE.Matrix4().makeRotationZ(Math.PI / 2)).add(lathe([[0.001, -w * 0.09], [w * 0.07, 0], [0.001, w * 0.09]], 10), M4(-w * 0.62, 0, 0)).add(lathe([[0.001, -w * 0.09], [w * 0.07, 0], [0.001, w * 0.09]], 10), M4(w * 0.62, 0, 0)), M4(x, y, z, ry));
}
/** 香炉：三足鼎，博山盖。H 总高 */
export function censer(k, x, y, z, H = 2.2, mat = 'bronze') {
  k.push(M4(x, y, z)); const r = H * 0.34; for (let i = 0; i < 3; i++) { const a = (i / 3) * 6.283 + 0.52; k.put(mat, lathe([[r * 0.2, 0], [r * 0.13, H * 0.08], [r * 0.13, H * 0.2], [r * 0.3, H * 0.34]], 12, { sharp: 80 }), M4(Math.cos(a) * r * 0.62, 0, Math.sin(a) * r * 0.62)); }
  const b = lathe([[r * 0.05, H * 0.24], [r * 0.6, H * 0.26], [r * 0.95, H * 0.34], [r * 1.0, H * 0.44], [r * 0.9, H * 0.54], [r * 0.86, H * 0.57], [r * 1.08, H * 0.60], [r * 1.08, H * 0.63], [r * 0.9, H * 0.63]], 40, { mode: 2, rep: 8, sharp: 60 }); for (let j = 0; j < b.count; j++) b.u[j * 2 + 1] *= 8 / (6.283 * r); k.put(mat, b);
  k.put(mat, memo(`censer|${H}`, () => nets((X, Y, Z) => { const h = Math.max(0, Y / (H * 0.4)), q = Math.hypot(X, Z), a = Math.atan2(Z, X), w = r * 0.9 * (1 - h) * (1 + 0.16 * Math.sin(a * 5 + h * 9) * (1 - h) + 0.08 * Math.sin(a * 11 - h * 17)); return Math.max((q - w) * 0.7, -Y, Y - H * 0.4); }, [-r * 1.2, -0.05, -r * 1.2], [r * 1.2, H * 0.42, r * 1.2], H * 0.035, { aoR: H * 0.05 }), true), M4(0, H * 0.62, 0)); for (const s of [-1, 1]) k.put(mat, torus(r * 0.26, r * 0.055), M4e([s * r * 1.0, H * 0.70, 0], [0, 0, 0])); k.pop();
}
export { V, RX, RY };
