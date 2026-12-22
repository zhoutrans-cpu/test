// 整体营造：殿、亭、楼阁、廊、天门、内景、悬浮台基、远景宫殿群。
import * as THREE from 'three';
import { Kit, Geo, box, prism, lathe, sweep, grid, memo, nets, M4, M4e, M4b } from './prim.js';
import { archMats, farMat, tint } from './mats.js';
import { mesh } from '../../../engine/mat.js';
import { rng, ridge3, fbm3 } from '../../../lib/util.js';
import { roof, roofShape } from './roof.js';
import { coilDragon, xiangyun, dragonBody, beast } from './dragon.js';
import { puzuo, column, beam, geshan, gateLeaf, plinth, rectPts, polyPts, railing, stairs, lantern, standLamp, banner, censer, V, RX, RY } from './parts.js';

/** 传入 kit 时只往里添构件，由调用者最后统一 kit.done()：一个院落十几栋楼可以合成三四十次绘制 */
const finish = (k, shared, name) => (shared ? null : k.done(name));
const TILE = { gold: 'tileGold', blue: 'tileBlue', green: 'tileGreen', ink: 'tileInk' };
/** 开间：中间最宽，向两侧递减，尽间最窄 */
export const bayList = (n, w) => { const m = (n - 1) / 2; return Array.from({ length: n }, (_, i) => { const d = Math.abs(i - m) / Math.max(1, m); return w * (1 - 0.10 * d - (d === 1 && n > 3 ? 0.14 : 0)); }); };
const cum = (l) => { const s = l.reduce((a, b) => a + b, 0), r = [-s / 2]; for (const x of l) r.push(r[r.length - 1] + x); return r; };

/** 一圈柱网 + 额枋 + 普拍枋 + 斗拱 + 橑檐枋。返回 { reach, top } */
export function frame(k, xs, zs, y, H, { f, jumps = 4, detail = 2, d, mid = 1, base = true, columns = true, skip, cutL = false }) { // cutL：左侧(-x)靠在别的结构上，不做左山面的斗拱与枋
  const A = xs[xs.length - 1], B = zs[zs.length - 1], h1 = 18 * f * 1.6, pp = 8 * f, P = puzuo(f, jumps, detail), Pd = puzuo(f, jumps, detail, 1.4), y1 = y + H;
  const ring = []; xs.forEach((x, i) => { ring.push([x, B, 0, i], [x, -B, Math.PI, i]); }); zs.slice(1, -1).forEach((z, i) => { ring.push([A, z, Math.PI / 2, i]); if (!cutL) ring.push([-A, z, -Math.PI / 2, i]); });
  if (columns) for (const [x, z] of ring) if (!skip?.(x, z)) column(k, x, z, y, H, d, { detail, base });
  const seg = (a, b, ry) => { // 一间：阑额、由额、垫板
    const m = a.clone().add(b).multiplyScalar(0.5); beam(k, a.clone().setY(y1 - h1 * 0.5), b.clone().setY(y1 - h1 * 0.5), h1, 13 * f, 2, 'paint', 0.8); if (detail) beam(k, a.clone().setY(y1 - h1 * 1.75), b.clone().setY(y1 - h1 * 1.75), h1 * 0.62, 9 * f, 2, 'paint', 0.8), beam(k, a.clone().setY(y1 - h1 * 1.22), b.clone().setY(y1 - h1 * 1.22), h1 * 0.44, 4 * f, 6, 'paint', 0.6);
    const L = a.distanceTo(b), nm = L > 108 * f * 2.4 * 1.0 ? mid + (L > 108 * f * 3.6 ? 1 : 0) : mid; for (let i = 1; i <= nm; i++) { const p = a.clone().lerp(b, i / (nm + 1)); k.inst('paint', `pz${f.toFixed(4)}${jumps}${detail}`, P.g, M4(p.x, y1 + pp, p.z, ry)); }
  };
  for (let i = 0; i < xs.length - 1; i++) { seg(V(xs[i], 0, B), V(xs[i + 1], 0, B), 0); seg(V(xs[i + 1], 0, -B), V(xs[i], 0, -B), Math.PI); }
  for (let i = 0; i < zs.length - 1; i++) { seg(V(A, 0, zs[i + 1]), V(A, 0, zs[i]), Math.PI / 2); if (!cutL) seg(V(-A, 0, zs[i]), V(-A, 0, zs[i + 1]), -Math.PI / 2); }
  const e = 10 * f, loop = (a, b, yy, h, t, mode, ao) => { const l = cutL ? -A : -a - e; beam(k, V(l, yy, b), V(a + e, yy, b), h, t, mode, 'paint', ao); beam(k, V(a + e, yy, -b), V(l, yy, -b), h, t, mode, 'paint', ao); beam(k, V(a, yy, b + e), V(a, yy, -b - e), h, t, mode, 'paint', ao); if (!cutL) beam(k, V(-a, yy, -b - e), V(-a, yy, b + e), h, t, mode, 'paint', ao); };
  loop(A, B, y1 + pp / 2, pp, 26 * f, 6, 0.9);
  for (const [x, z, ry] of ring) k.inst('paint', `pz${f.toFixed(4)}${jumps}${detail}`, P.g, M4(x, y1 + pp, z, ry));
  for (const sx of cutL ? [1] : [1, -1]) for (const sz of [1, -1]) { k.inst('paint', `pd${f.toFixed(4)}${jumps}${detail}`, Pd.g, M4(sx * A, y1 + pp, sz * B, Math.atan2(sx, sz))); k.inst('paint', `pz${f.toFixed(4)}${jumps}${detail}`, P.g, M4(sx * A, y1 + pp, sz * B, (sx * Math.PI) / 2)); }
  // 柱头枋（栱眼壁）与橑檐枋
  const yt = y1 + pp + P.h; const wallH = P.h - 2 * f; loop(A, B, y1 + pp + 2 * f + wallH / 2, wallH, 5 * f, 5, 0.45); if (detail) for (let j = 1; j < jumps; j++) loop(A, B, y1 + pp + (12 + 21 * j + 7.5) * f, 15 * f, 10 * f, 1, 0.5);
  loop(A + P.reach, B + P.reach, yt + 9 * f, 20 * f, 12 * f, 6, 0.8);
  return { reach: P.reach, top: yt + 19 * f, y1 };
}

/** 斗拱之上接屋顶：由出跳与出檐反推屋面高度，保证椽子恰好压在橑檐枋上 */
function crown(k, A, B, fr, { f, type, eave, rise = 0.56, tile, detail, pitch, A1, B1, H, ...o }) {
  const Bo = B + fr.reach + eave, Ao = A + fr.reach + eave; const span = type === 'skirt' ? Bo - B1 : Bo; H ??= span * rise; const th = pitch * 0.55, sp = eave / span, sh = roofShape({ A: Ao, B: Bo, H, type, A1, B1, ...o }), y0 = fr.top - sh.y(sp) + th + pitch * 0.55;
  // 斗拱以上到屋面之间的封板，免得漏光
  const wy = sh.y(Math.min(0.9, (eave + fr.reach) / span)) + y0 - th * 1.4, wb = fr.top - 20 * f - 0.05; for (const s of [1, -1]) { k.put('paint', box(A * 2, wy - wb, 0.12, 0.01, 5), M4(0, (wy + wb) / 2, s * B), { ao: 0.3 }); k.put('paint', box(0.12, wy - wb, B * 2, 0.01, 5), M4(s * A, (wy + wb) / 2, 0), { ao: 0.3 }); }
  return roof(k, { A: Ao, B: Bo, H, y0, type, tile: TILE[tile] || tile, detail, pitch, A1, B1, purlin: { s: sp, y: fr.top - 2 * f }, soff: Math.min(0.95, (eave + fr.reach) / span), ...o });
}

/**
 * 殿。bays 面阔间数(奇数) depth 进深间数 tiers 1 单檐 | 2 重檐 | 3 三重；roof hip|gable；color gold|blue|green|ink；detail 0|1|2；
 * colH 檐柱高；bay 明间宽；porch 前廊；terrace 台基层数(0 无)；terraceH 每层高；stair 是否做踏道；open 明间敞开；scale 整体
 */
export function hall({ bays = 7, depth = 4, tiers = 1, roof: type = 'hip', color = 'gold', trim, detail = 1, colH = 5.6, bay, porch = true, terrace = 1, terraceH = colH * 0.3, stair = true, open = false, rise = 0.54, chi = 1, lanterns = true, mats = archMats(), jumps = 4, kit } = {}) {
  const k = kit || new Kit(mats), f = colH * 0.0043, W = bay ?? colH * 0.98, d = colH * 0.125, xs = cum(bayList(bays, W)), zs = cum(Array.from({ length: depth }, () => W * 0.86)), A = xs[bays], B = zs[depth], pitch = Math.max(0.34, colH * 0.072), eave = colH * 0.42, tile = color, tr = trim ? TILE[trim] || trim : undefined;
  let y = 0; const an = {};
  // 台基
  const ext = 1.5 * W * 0.7 + d; for (let i = 0; i < terrace; i++) { const g = (terrace - 1 - i) * W * 0.8, a = A + ext + g, b = B + ext + g; plinth(k, rectPts(a, b), y, terraceH, { fine: detail > 1 }); const top = y + terraceH, o = terraceH * 0.2, hw = W * 0.75 + (terrace > 1 ? W * 0.1 : 0);
    if (detail && stair) { const sw = hw * 2, r = 1.0 * Math.max(1, colH / 7); railing(k, [[-hw - 0.4, top, b], [-a, top, b], [-a, top, -b], [a, top, -b], [a, top, b], [hw + 0.4, top, b]], { h: r, gap: W * 0.4, detail }); k.push(M4(0, top, b + o)); const st = stairs(k, { w: sw, h: terraceH, danbi: sw * 0.34, detail, railH: r, tread: 0.36 * Math.max(1, colH / 9), steps: Math.max(4, Math.round(terraceH / (0.18 * Math.max(1, colH / 9)))) }); k.pop(); if (i === 0) an.foot = V(0, 0, b + o + st.run); }
    y = top; }
  an.floor = V(0, y, 0); an.door = V(0, y, porch ? zs[depth - 1] : B); an.front = V(0, y, B + ext * 0.6);
  // 身内墙线：前廊退一间
  const wallRing = (X, Z0, Z1, xsw, H, yy) => { for (let i = 0; i < xsw.length - 1; i++) { const w = xsw[i + 1] - xsw[i] - d, cx = (xsw[i] + xsw[i + 1]) / 2, mid = Math.abs(cx) < 0.01, inner = Math.abs(cx) < X * 0.62; k.push(M4(cx, yy, Z1)); if (!(open && mid)) geshan(k, w, H, inner ? 4 : 2, { kind: inner ? 'door' : 'window', detail }); k.pop(); k.push(M4(cx, yy, Z0, Math.PI)); geshan(k, w, H, 2, { kind: 'window', detail }); k.pop(); } for (const s of [1, -1]) k.put('lacDark', box(0.3, H, Z1 - Z0, 0.03), M4(s * X, yy + H / 2, (Z0 + Z1) / 2), { ao: 0.7 }); };
  const h1 = 18 * f * 1.6 * 2.1, zf = porch ? zs[depth - 1] : B, zb = porch ? -zf : -B, xin = porch ? xs.slice(1, -1) : xs; wallRing(xin[xin.length - 1], zb, zf, xin, colH - h1, y); if (porch && detail) { for (const x of xin) for (const z of [zf, zb]) column(k, x, z, y, colH, d, { detail, band: false }); } if (porch) { const X = xin[xin.length - 1]; k.put('paint', box(X * 2, h1, 0.4, 0.02, 2), M4(0, y + colH - h1 / 2, zf), { ao: 0.55 }); }
  k.put('lacDark', box(A * 2 - 0.4, 0.2, B * 2 - 0.4, 0.02), M4(0, y + colH + 24 * f, 0), { ao: 0.4 });
  let fr = frame(k, xs, zs, y, colH, { f, jumps, detail, d }), R; an.eaves = [];
  const T = { f, eave, rise, tile, trim: tr, detail, pitch, chi };
  let CA = A, CB = B, X = xs, Z = zs;
  for (let t = 1; t < tiers; t++) { // 下檐围脊屋面，上层退一间
    const A1 = X[X.length - 2], B1 = Z[Z.length - 2]; R = crown(k, CA, CB, fr, { ...T, type: 'skirt', A1: A1 + 0.4, B1: B1 + 0.4, rise: 0.52 }); an.eaves.push(R);
    const y2 = R.y(1) - 0.3, hh = colH * 0.52; X = X.slice(1, -1); Z = Z.slice(1, -1); CA = A1; CB = B1;
    for (let i = 0; i < X.length - 1; i++) for (const s of [1, -1]) { k.push(M4((X[i] + X[i + 1]) / 2, y2, s * B1, s > 0 ? 0 : Math.PI)); geshan(k, X[i + 1] - X[i] - d, hh, 4, { kind: 'window', detail }); k.pop(); } for (const s of [1, -1]) k.put('lacDark', box(0.3, hh, B1 * 2, 0.03), M4(s * A1, y2 + hh / 2, 0));
    fr = frame(k, X, Z, y2, hh, { f, jumps, detail, d: d * 0.92, base: false });
  }
  R = crown(k, CA, CB, fr, { ...T, type }); an.eaves.push(R); an.ridge = V(0, R.y(1), 0); an.ridgeEnd = V(R.push, R.y(1), 0); an.corner = R.front(R.hx(0), 0); an.eaveFront = R.front(0, 0); an.size = { A, B, eaveA: R.A, eaveB: R.B, H: R.y(1) };
  if (lanterns && detail) for (let i = 0; i < xs.length - 1; i++) lantern(k, (xs[i] + xs[i + 1]) / 2, y + colH - h1 * 0.98, B - 0.1, colH * 0.24);
  const root = finish(k, kit, 'hall'); return { root, anchors: an, mats };
}

// ———————————————— 多边形亭、塔
const ngon = (n, r) => Array.from({ length: n }, (_, j) => { const a = ((j + 0.5) * 2 * Math.PI) / n; return V(Math.sin(a) * r, 0, Math.cos(a) * r); });
/** 多边形柱网与斗拱。r 为外接圆半径。返回 { reach, top, apo 边心距 } */
function polyFrame(k, n, r, y, H, { f, jumps = 3, detail = 2, d, base = true, mid = 1, columns = true }) {
  const P = puzuo(f, jumps, detail), c = ngon(n, r), y1 = y + H, h1 = 18 * f * 1.6, pp = 8 * f, yt = y1 + pp + P.h, apo = r * Math.cos(Math.PI / n), kk = 1 / Math.cos(Math.PI / n);
  c.forEach((p, i) => { const q = c[(i + 1) % n], a = Math.atan2(p.x, p.z), b = (i + 1) * 2 * Math.PI / n; if (columns) column(k, p.x, p.z, y, H, d, { detail, base });
    beam(k, p.clone().setY(y1 - h1 / 2), q.clone().setY(y1 - h1 / 2), h1, 13 * f, 2, 'paint', 0.8); if (detail) beam(k, p.clone().setY(y1 - h1 * 1.5), q.clone().setY(y1 - h1 * 1.5), h1 * 0.6, 9 * f, 2, 'paint', 0.75); beam(k, p.clone().setY(y1 + pp / 2), q.clone().setY(y1 + pp / 2), pp, 26 * f, 6);
    k.inst('paint', `pz${f.toFixed(4)}${jumps}${detail}`, P.g, M4(p.x, y1 + pp, p.z, a)); for (let j = 1; j <= mid; j++) { const m = p.clone().lerp(q, j / (mid + 1)); k.inst('paint', `pz${f.toFixed(4)}${jumps}${detail}`, P.g, M4(m.x, y1 + pp, m.z, b)); }
    const o = (rr, yy, h, t, mode, ao) => { const s = (apo + rr) * kk / r; beam(k, V(p.x * s, yy, p.z * s), V(q.x * s, yy, q.z * s), h, t, mode, 'paint', ao); }; o(0, y1 + pp + 2 * f + (P.h - 2 * f) / 2, P.h - 2 * f, 5 * f, 5, 0.45); if (detail) for (let j = 1; j < jumps; j++) o(0, y1 + pp + (12 + 21 * j + 7.5) * f, 15 * f, 10 * f, 1, 0.5); o(P.reach, yt + 9 * f, 20 * f, 12 * f, 6, 0.8); });
  return { reach: P.reach, top: yt + 19 * f, apo, y1 };
}
function polyCrown(k, n, fr, { f, eave, rise = 0.9, tile, detail, pitch, B1 = 0, ...o }) {
  const B = fr.apo + fr.reach + eave, span = B - B1, H = span * rise, th = pitch * 0.55, sp = eave / span, N = n, lift = B * 0.16, D = B * 0.62, sh = roofShape({ B, H, type: 'poly', N, B1, lift, D }), y0 = fr.top - sh.y(sp) + th + pitch * 0.55;
  const wy = sh.y(Math.min(0.9, (eave + fr.reach) / span)) + y0 - th * 1.4, rr = fr.apo / Math.cos(Math.PI / n), wb = fr.top - 20 * f - 0.05; if (wy > wb) k.put('paint', lathe([[rr, wb], [rr, wy]], n, { facet: true, phase: Math.PI / 2 - Math.PI / n, mode: 5 }), null, { ao: 0.35 }); // 封板
  return roof(k, { B, H, y0, type: 'poly', N, B1, lift, D, tile: TILE[tile] || tile, detail, pitch, purlin: { s: sp, y: fr.top - 2 * f }, soff: Math.min(0.95, (eave + fr.reach) / span), ...o });
}
/** 亭。sides 4|6|8，r 外接圆半径，tiers 1|2 重檐，seat 坐凳栏杆 */
export function pavilion({ sides = 6, r = 4, colH = 4.6, tiers = 1, color = 'green', trim = 'gold', detail = 1, terraceH = 0.9, stair = true, seat = true, light = true, mats = archMats(), kit } = {}) {
  const k = kit || new Kit(mats), n = sides, f = colH * 0.0036, d = colH * 0.095, pitch = Math.max(0.3, colH * 0.07), eave = colH * 0.34, an = {}, y = terraceH, tr = TILE[trim] || trim;
  plinth(k, polyPts(r * 1.42, n), 0, terraceH, { fine: detail > 1 }); const apo = r * 1.42 * Math.cos(Math.PI / n);
  if (detail) { const c = ngon(n, r * 1.40).map((p) => [p.x, y, p.z]), gapW = 0.32; for (let i = 0; i < n; i++) { const p = c[(i + n - 1) % n], q = c[i], open = stair && (i === 0 || i === n / 2); if (open) { const L = (t) => [p[0] + (q[0] - p[0]) * t, y, p[2] + (q[2] - p[2]) * t]; railing(k, [p, L(0.5 - gapW / 2 - 0.08)], { h: 0.95, gap: 1.3, detail }); railing(k, [L(0.5 + gapW / 2 + 0.08), q], { h: 0.95, gap: 1.3, detail }); } else railing(k, [p, q], { h: 0.95, gap: 1.3, detail, last: false }); }
    if (stair) for (const s of [0, 1]) { k.push(M4(0, y, 0, s * Math.PI)).push(M4(0, 0, apo + terraceH * 0.2)); stairs(k, { w: r * 0.8, h: terraceH, detail, railH: 0.95 }); k.pop(); k.pop(); } }
  let fr = polyFrame(k, n, r, y, colH, { f, jumps: 3, detail, d }), R; const T = { f, eave, tile: color, trim: tr, detail, pitch }; an.eaves = [];
  if (tiers > 1) { const r2 = r * 0.68, B1 = r2 * Math.cos(Math.PI / n) + 0.2; R = polyCrown(k, n, fr, { ...T, B1, rise: 0.62 }); an.eaves.push(R); const y2 = R.y(1) - 0.3; const c = ngon(n, r2 * 0.98), hh = colH * 0.4; c.forEach((p, i) => { const q = c[(i + 1) % n], m = p.clone().add(q).multiplyScalar(0.5); k.push(M4(m.x, y2, m.z, ((i + 1) * 2 * Math.PI) / n)); geshan(k, p.distanceTo(q) - d, hh, 4, { kind: 'window', detail }); k.pop(); }); fr = polyFrame(k, n, r2, y2, hh, { f, jumps: 3, detail, d: d * 0.85, base: false }); }
  R = polyCrown(k, n, fr, T); an.eaves.push(R); an.top = V(0, R.y(1), 0); an.floor = V(0, y, 0); an.corner = R.front(R.hx(0), 0);
  if (light && detail) lantern(k, 0, y + colH, 0, colH * 0.3); k.put('lacDark', lathe([[0.001, 0], [r * 0.97, 0]], n, { phase: Math.PI / 2 + Math.PI / n, facet: true }), M4(0, y + colH + 20 * f, 0), { ao: 0.4 });
  return { root: finish(k, kit, 'pavilion'), anchors: an, mats };
}
/** 塔/楼阁。sides 4|6|8，storeys 层数，逐层收分；每层有平坐栏杆、隔扇、出檐 */
export function tower({ sides = 8, storeys = 5, r = 5.5, colH = 4.4, shrink = 0.9, color = 'blue', trim = 'gold', detail = 1, terraceH = 1.8, mats = archMats(), rise = 1.0, kit } = {}) {
  const k = kit || new Kit(mats), n = sides, an = { floors: [] }, tr = TILE[trim] || trim; let y = terraceH, rr = r, H = colH, R; plinth(k, polyPts(r * 1.7, n), 0, terraceH, { fine: detail > 1 }); if (detail) { railing(k, [...ngon(n, r * 1.68), ngon(n, r * 1.68)[0]].map((p) => [p.x, y, p.z]), { h: 1, gap: 1.6, detail, last: false }); k.push(M4(0, y, r * 1.7 * Math.cos(Math.PI / n) + terraceH * 0.2)); stairs(k, { w: r * 0.7, h: terraceH, detail }); k.pop(); }
  for (let s = 0; s < storeys; s++) {
    const f = H * 0.0036, d = H * 0.095, pitch = Math.max(0.3, colH * 0.07), eave = H * 0.32, last = s === storeys - 1, c = ngon(n, rr * 0.86); an.floors.push(V(0, y, 0));
    c.forEach((p, i) => { const q = c[(i + 1) % n], m = p.clone().add(q).multiplyScalar(0.5); k.push(M4(m.x, y, m.z, ((i + 1) * 2 * Math.PI) / n)); geshan(k, p.distanceTo(q), H * 0.86, i % 2 ? 2 : 4, { kind: i % 2 ? 'window' : 'door', detail }); k.pop(); });
    const fr = polyFrame(k, n, rr, y, H, { f, jumps: detail > 1 ? 3 : 2, detail, d, base: s === 0 }), r2 = rr * shrink, T = { f, eave, tile: color, trim: tr, detail, pitch };
    if (last) R = polyCrown(k, n, fr, { ...T, rise }); else { R = polyCrown(k, n, fr, { ...T, B1: r2 * 0.90 * Math.cos(Math.PI / n), rise: 0.46 }); const yp = R.y(1) + pitch * 1.2; k.put('paint', lathe([[r2 * 0.9, yp - 1.2], [r2 * 0.92, yp - 0.5], [r2 * 1.16, yp - 0.12], [r2 * 1.18, yp], [0.001, yp]], n, { facet: true, phase: Math.PI / 2 - Math.PI / n, mode: 5 }), null, { ao: 0.7 }); if (detail) railing(k, [...ngon(n, r2 * 1.13), ngon(n, r2 * 1.13)[0]].map((p) => [p.x, yp, p.z]), { h: 0.95, gap: 1.4, detail, mat: 'lac', last: false }); y = yp; }
    if (detail && !last) for (const p of ngon(n, rr * 1.0)) lantern(k, p.x * 1.12, fr.y1 - 0.1, p.z * 1.12, H * 0.2);
    rr = r2; H *= 0.93; an.corner = R.front(R.hx(0), 0);
  }
  // 塔刹
  const t = r * 0.5, yy = R.y(1); an.top = V(0, yy + t * 3, 0); k.put('gold', lathe([[t * 0.12, 0], [t * 0.1, t * 3.2], ...[], [0.001, t * 3.6]], 12), M4(0, yy, 0)); for (let i = 0; i < 5; i++) { const q = t * (0.5 - i * 0.07); k.put('gold', lathe([[q * 0.75, -t * 0.03], [q, -t * 0.05], [q * 1.04, 0], [q, t * 0.05], [q * 0.75, t * 0.03]], 24), M4(0, yy + t * (1.45 + i * 0.32), 0)); } k.put('star', lathe([[0.001, -t * 0.16], [t * 0.12, -t * 0.11], [t * 0.16, 0], [t * 0.12, t * 0.11], [0.001, t * 0.16]], 16, { mode: 1, sharp: 90 }), M4(0, yy + t * 3.7, 0));
  return { root: finish(k, kit, 'tower'), anchors: an, mats };
}

/** 回廊：沿折线 path([x,y,z]…) 的敞廊，w 宽；拐角自动断开由相邻段搭接 */
export function corridor({ path = [[-12, 0, 0], [12, 0, 0]], w = 3.6, colH = 3.6, gap = 3.4, color = 'green', trim = 'gold', detail = 1, base = 0.6, rail = true, light = true, mats = archMats(), kit } = {}) {
  const k = kit || new Kit(mats), f = colH * 0.0032, d = colH * 0.085, pitch = Math.max(0.28, colH * 0.075), an = { ends: [] };
  for (let i = 0; i < path.length - 1; i++) {
    const a = V(...path[i]), b = V(...path[i + 1]), D = b.clone().sub(a), L = Math.hypot(D.x, D.z), n = Math.max(1, Math.round(L / gap)), m = a.clone().add(b).multiplyScalar(0.5); an.ends.push(a, b); k.push(M4(m.x, a.y, m.z, Math.atan2(-D.z, D.x)));
    plinth(k, rectPts(L / 2 + w * 0.5, w * 0.72), 0, base, { fine: false, plain: true, floorMode: 1 }); const xs = Array.from({ length: n + 1 }, (_, j) => -L / 2 + (L * j) / n), y1 = base + colH, h1 = 18 * f * 1.5, P = puzuo(f, 1, detail);
    for (const s of [1, -1]) { for (const x of xs) { column(k, x, s * w / 2, base, colH, d, { detail, key: 'cc' }); k.inst('paint', `pc${f}`, P.g, M4(x, y1, s * w / 2, s > 0 ? 0 : Math.PI)); } for (let j = 0; j < n; j++) { const p = V(xs[j], y1 - h1 / 2, s * w / 2), q = V(xs[j + 1], y1 - h1 / 2, s * w / 2); beam(k, p, q, h1, 12 * f, 2, 'paint', 0.8); k.inst('paint', `pc${f}`, P.g, M4((xs[j] + xs[j + 1]) / 2, y1, s * w / 2, s > 0 ? 0 : Math.PI)); }
      beam(k, V(-L / 2 - 0.3, y1 + P.h + 6 * f, s * (w / 2 + P.reach)), V(L / 2 + 0.3, y1 + P.h + 6 * f, s * (w / 2 + P.reach)), 18 * f, 12 * f, 6); if (rail) railing(k, xs.map((x) => [x, base, s * w / 2]), { h: 0.8, gap: L / n / 2, mat: 'lac', detail }); }
    const eave = colH * 0.26, B = w / 2 + P.reach + eave, H = B * 0.62, sh = roofShape({ A: L / 2 + 0.9, B, H, type: 'gable', ridge: L / 2 + 0.85, sg: 0.03, lift: 0.001 }), y0 = y1 + P.h + 16 * f - sh.y(eave / B) + pitch * 1.1; const R = roof(k, { A: L / 2 + 0.9, B, H, y0, type: 'gable', ridge: L / 2 + 0.85, sg: 0.03, lift: 0.001, tile: TILE[color] || color, trim: TILE[trim] || trim, detail, pitch, soff: 0.8, chi: 0.6, beasts: 0 }); an.ridge = R.y(1);
    if (light && detail) for (let j = 0; j < n; j++) lantern(k, (xs[j] + xs[j + 1]) / 2, y1 - h1, w / 2 - 0.2, colH * 0.22); k.pop();
  }
  return { root: finish(k, kit, 'corridor'), anchors: an, mats };
}
/** 拱桥：跨 L、宽 w、拱高 h；沿 x 向。arches 1|3|5 */
export function bridge({ L = 18, w = 4, h = 3.6, arches = 1, detail = 1, mat = 'jade', mats = archMats(), kit } = {}) {
  const k = kit || new Kit(mats), top = (x) => h * (0.5 + 0.5 * Math.cos((Math.PI * 2 * x) / L)) * 0.92 + 0.55, N = 40, out = []; for (let i = 0; i <= N; i++) { const x = L / 2 - (L * i) / N; out.push([x, top(x)]); }
  const low = [[-L / 2, -1.6]]; const cw = (L * 0.82) / arches; for (let a = 0; a < arches; a++) { const cx = -L * 0.41 + cw * (a + 0.5), rr = cw * 0.42, hh = (top(cx) - 0.62) * 0.98 + 1.6; low.push([cx - rr, -1.6]); for (let i = 1; i < 18; i++) { const t = Math.PI * (1 - i / 18); low.push([cx + Math.cos(t) * rr, -1.6 + Math.sin(t) * hh]); } low.push([cx + rr, -1.6]); } low.push([L / 2, -1.6]);
  k.put(mat, prism([...out, ...low], w, 0.06, { mode: 0, capMode: 5 })); k.put(mat, grid(4, 40, (u, v) => { const x = (v - 0.5) * L; return { p: V(x, top(x) + 0.02, (u - 0.5) * w), u: [(u - 0.5) * w / 1.2, x / 1.2] }; }, { mode: 3, flip: false }));
  for (const s of [1, -1]) { k.put(mat, sweep([[-0.12, -0.16], [0.12, -0.16], [0.12, 0.10], [-0.12, 0.10]], Array.from({ length: N + 1 }, (_, i) => { const x = -L / 2 + (L * i) / N; return V(x, top(x), s * w / 2); }), { mode: 0 })); const n = Math.round(L / 1.7), p = []; for (let i = 0; i <= n; i++) { const x = -L / 2 + (L * i) / n; p.push([x, top(x) + 0.08, s * (w / 2 - 0.1)]); } railing(k, p, { h: 1.0, gap: 1.7, detail, mat }); }
  return { root: finish(k, kit, 'bridge'), anchors: { crest: V(0, top(0), 0), a: V(-L / 2, 0.55, 0), b: V(L / 2, 0.55, 0) }, mats, top };
}

// ———————————————— 南天门
/** 收分石台（阙身）：底 a×b，顶收 k 倍 */
const batter = (a, h, b, s, bev = 0.12, mode = 5) => { const g = new Geo().add(box(a, h, b, bev, mode)); for (let j = 0; j < g.count; j++) { const t = g.p[j * 3 + 1] / h + 0.5, q = 1 - (1 - s) * t; g.p[j * 3] *= q; g.p[j * 3 + 2] *= q; g.b[j * 4] *= 0.6 + 0.4 * Math.min(1, t * 1.6); } return g; };
/**
 * 天门。一座三门、双阙的巨门。中门净宽 span、柱高 colH(默认 26 米)，总高约 1.75×colH（默认 46 米）。
 * open 0 关 ..1 开（可用 set({open}) 每帧改）；que 双阙；dragons 盘龙金柱；color 屋面；seaY 台基下探
 */
export function gate({ span = 15, sideSpan = 9.5, colH = 26, color = 'gold', trim, detail = 1, que = true, dragons = true, open = 0, terraceH = 4.2, banners = true, stairW, mats = archMats(), kit } = {}) {
  const k = kit || new Kit(mats), an = { doors: [], que: [] }, y = terraceH, f = 0.047, d = 2.5, zd = 5.2, tr = trim ? TILE[trim] : undefined, D = detail, pitch = 0.62, eave = 4.2, X0 = span / 2 + d / 2, X1 = X0 + sideSpan + d, qx = X1 + 13.5, W = (que ? qx + 11 : X1 + 6);
  // 台基两层
  plinth(k, rectPts(W + 2, 19), 0, y * 0.5, { fine: D > 1 }); plinth(k, rectPts(W - 1.5, 15.5), y * 0.5, y * 0.5, { fine: D > 1, floor: 'brick', floorMode: 1 });
  const sw = stairW ?? span + 6; for (const s of [0, Math.PI]) { k.push(M4(0, y * 0.5, 0, s)); railing(k, [[-sw / 2 - 0.6, 0, 19], [-W - 2, 0, 19]], { h: 1.5, gap: 2.6, detail: D }); railing(k, [[sw / 2 + 0.6, 0, 19], [W + 2, 0, 19]], { h: 1.5, gap: 2.6, detail: D }); k.push(M4(0, 0, 19 + y * 0.11)); const st = stairs(k, { w: sw, h: y * 0.5, danbi: sw * 0.3, tread: 0.5, steps: 9, detail: D, railH: 1.5 }); an.foot ??= V(0, 0, 19 + st.run); k.pop();
    k.push(M4(0, y * 0.5, 15.5 + y * 0.11)); stairs(k, { w: sw, h: y * 0.5, danbi: sw * 0.3, tread: 0.36, steps: 9, detail: D, railH: 1.5 }); k.pop(); railing(k, [[-sw / 2 - 0.6, y * 0.5, 15.5], [-W + 1.5, y * 0.5, 15.5]], { h: 1.5, gap: 2.6, detail: D }); railing(k, [[sw / 2 + 0.6, y * 0.5, 15.5], [W - 1.5, y * 0.5, 15.5]], { h: 1.5, gap: 2.6, detail: D }); k.pop(); }
  // 门楼一座：xs 柱缝，H 柱高
  const bay = (cx, xs, H, o) => { k.push(M4(cx, 0, 0, o.ry || 0)); const fr = frame(k, xs, [-zd, 0, zd], y, H, { f, jumps: 4, detail: D, d, columns: false, mid: o.mid, cutL: o.cutL }); const R = crown(k, xs[xs.length - 1], zd, fr, { f, type: o.type, eave, rise: 0.68, tile: color, trim: tr, detail: D, pitch, chi: o.chi ?? 0.95, ridge: o.ridge, cut: o.cutL ? xs[0] + 0.3 : undefined }); k.put('lacDark', box(xs[xs.length - 1] * 2 - 0.4, 0.3, zd * 2 - 0.4, 0.03), M4(0, y + H + 1.2, 0), { ao: 0.35 }); k.pop(); return { fr, R }; };
  const hs = colH * 0.70, C = bay(0, [-X0, X0], colH, { type: 'hip', mid: 3, ridge: X0 * 0.86 }), xs1 = [-(sideSpan + d) / 2, (sideSpan + d) / 2]; const cxS = (X0 + X1) / 2; bay(cxS, xs1, hs, { type: 'hip', mid: 2, ridge: 5.2, chi: 0.8, cutL: true }); bay(-cxS, xs1, hs, { type: 'hip', mid: 2, ridge: 5.2, chi: 0.8, cutL: true, ry: Math.PI });
  an.ridge = V(0, C.R.y(1), 0); an.corner = C.R.front(C.R.hx(0), 0); an.eaveFront = C.R.front(0, 0); an.height = C.R.y(1);
  // 柱：明间四根盘龙金柱，其余朱漆
  for (const sx of [1, -1]) for (const sz of [1, 0, -1]) {
    column(k, sx * X0, sz * zd, y, colH, d, { detail: D, key: 'g0' }); column(k, sx * X1, sz * zd, y, hs, d * 0.86, { detail: D, key: 'g1' }); if (sz === 1 || sz === -1) if (dragons) { k.push(M4(sx * X0, y, sz * zd)); coilDragon(k, { Rc: d / 2, y0: 2.2, y1: colH * 0.60, turns: 1.9, R: 0.50, dir: sx, face: sz * Math.PI / 2 - sx * sz * 0.35, fine: D > 1 || sz > 0 }); k.pop(); }
  }
  // 门额：两重大枋夹鎏金云纹花板；门扇在中缝(z=0)
  const lintel = (cx, w, H0, H1) => { const a = (yy) => V(cx - w / 2, yy, 0), b = (yy) => V(cx + w / 2, yy, 0), hh = H1 - H0; beam(k, a(H0 + 0.7), b(H0 + 0.7), 1.4, 1.5, 2); beam(k, a(H1 - 0.7), b(H1 - 0.7), 1.4, 1.5, 2, 'paint', 0.8); beam(k, a(H0 + 1.62), b(H0 + 1.62), 0.44, 1.1, 6, 'paint', 0.8); const ph = hh - 3.4, n = Math.max(2, Math.round(w / (ph * 1.1))); k.put('lacDark', box(w, ph + 0.4, 0.5, 0.02), M4(cx, H0 + 1.7 + ph / 2, 0)); for (let i = 0; i < n; i++) for (const s of [1, -1]) { const pw = w / n, q = Math.min(pw, ph) * 0.40, m = M4(cx - w / 2 + pw * (i + 0.5), H0 + 1.75 + ph / 2 - 0.1 * q, s * 0.3, s > 0 ? 0 : Math.PI, q, q, q * 0.9); k.put('gold', xiangyun(false), m); k.put('gold', box(pw * 0.96, ph * 0.94, 0.1, 0.03, 0), M4(cx - w / 2 + pw * (i + 0.5), H0 + 1.7 + ph / 2, s * 0.22), { ao: 0.55 }); k.put('lac', box(pw * 0.88, ph * 0.84, 0.12, 0.03, 0), M4(cx - w / 2 + pw * (i + 0.5), H0 + 1.7 + ph / 2, s * 0.235), { ao: 0.8 }); } };
  const g0 = colH * 0.60, g1 = hs * 0.60; lintel(0, span, y + g0, y + colH - 2.6); for (const s of [1, -1]) lintel(s * cxS, sideSpan + d * 0.2, y + g1, y + hs - 2.4);
  // 前后檐的雀替：柱头两侧鎏金云头托
  for (const [x, H, w] of [[0, colH, span], [cxS, hs, sideSpan], [-cxS, hs, sideSpan]]) for (const s of [1, -1]) for (const z of [zd, -zd]) k.put('gold', memo('queti', () => prism([[0, 0], [2.6, 0], [2.5, -0.35], [2.0, -0.42], [1.8, -0.8], [1.25, -0.9], [1.05, -1.5], [0.6, -1.6], [0.4, -2.3], [0, -2.5]], 0.5, 0.08, { mode: 2 })), M4(x - (s * w) / 2 - (s > 0 ? 0.02 : -0.02), y + H - 4.2, z, s > 0 ? 0 : Math.PI, w / 13));
  // 匾：云纹金匾，不写字
  k.push(M4e([0, y + colH - 0.6, zd + 2.2], [0.24, 0, 0])); k.put('gold', box(5.2, 3.4, 0.34, 0.1, 2)); k.put('lacDark', box(4.3, 2.5, 0.42, 0.04)); k.put('gold', xiangyun(), M4(0, -0.1, 0.22, 0, 1.45, 1.45, 0.9)); k.pop();
  // 门扇（独立成组，可开合）
  const doors = []; for (const [cx, w, h] of [[0, span, g0], [cxS, sideSpan + d * 0.1, g1], [-cxS, sideSpan + d * 0.1, g1]]) for (const s of [1, -1]) { const q = new Kit(mats); gateLeaf(w / 2 - 0.05, h - 0.1, D)(q); const r = q.done('leaf'); r.position.set(cx - (s * w) / 2, y + 0.05, 0); r.userData = { s, base: s > 0 ? 0 : Math.PI }; doors.push(r); an.doors.push(V(cx, y, 0)); }
  if (que) for (const s of [1, -1]) { // 三出阙：母阙与两重子阙，外侧渐低
    const h0 = colH * 0.80, P = [], D = Math.min(1, detail); for (const [i, dx, h, w, dd] of [[0, 0, h0, 9.5, 10], [1, 7.4, h0 * 0.80, 6.5, 8.6], [2, 12.0, h0 * 0.62, 4.8, 7.2]]) { const x = s * (qx - 2 + dx); k.put('jade', batter(w, h, dd, 0.86, 0.14), M4(x, y + h / 2, 0)); k.put('jade', box(w * 0.94, 0.7, dd * 0.94, 0.1, 4), M4(x, y + h * 0.985, 0));
      { // 平坐：斗拱挑出一圈廊台
        const ff = 0.024, q = puzuo(ff, 2, Math.min(1, D)), u = w * 0.43, v = dd * 0.43, yb = y + h * 0.985 + 0.1 - q.h - 0.3, nu = Math.max(2, Math.round((u * 2) / 1.7)), nv = Math.max(2, Math.round((v * 2) / 1.7)); for (const e of [1, -1]) { for (let j = 0; j <= nu; j++) k.inst('paint', `pc${ff}`, q.g, M4(x - u + (2 * u * j) / nu, yb, e * v, e > 0 ? 0 : Math.PI)); for (let j = 0; j <= nv; j++) k.inst('paint', `pc${ff}`, q.g, M4(x + e * u, yb, -v + (2 * v * j) / nv, e * Math.PI / 2)); }
        const a = u + q.reach + 0.5, b = v + q.reach + 0.5, yt = y + h * 0.985 + 0.2; k.put('paint', box(a * 2, 0.36, b * 2, 0.04, 6), M4(x, yt - 0.18, 0)); k.put('jade', box(a * 2 + 0.1, 0.14, b * 2 + 0.1, 0.03, 0), M4(x, yt + 0.05, 0)); if (D) railing(k, [[x - a, yt, b], [x + a, yt, b], [x + a, yt, -b], [x - a, yt, -b], [x - a, yt, b]].map(([X, Y, Z]) => [X, Y, Z]), { h: 1.15, gap: 1.8, mat: 'lac', detail: 1, last: false }); } for (const Y of [0.24, 0.50]) if (h0 * Y < h * 0.9) { const t = (h0 * Y) / h; k.put('gold', box(w * (1 - 0.14 * t) + 0.4, 0.8, dd * (1 - 0.14 * t) + 0.4, 0.08, 2), M4(x, y + h * t, 0)); }
      k.push(M4(x, 0, 0)); const a = w * 0.36, b = dd * 0.34, hh = 3.6 - i * 0.4, yy = y + h * 0.985 + 0.35, ff = 0.026 - i * 0.002, xs = i ? [-a, a] : [-a, -a * 0.34, a * 0.34, a], zs = [-b, 0, b]; for (const q of [1, -1]) { k.push(M4(0, yy, q * b * 0.98, q > 0 ? 0 : Math.PI)); geshan(k, a * 2, hh * 0.8, 4, { kind: 'window', detail: D }); k.pop(); k.push(M4(q * a * 0.98, yy, 0, q * Math.PI / 2)); geshan(k, b * 2, hh * 0.8, 4, { kind: 'window', detail: D }); k.pop(); }
      const fr = frame(k, xs, zs, yy, hh, { f: ff, jumps: 4, detail: D, d: 0.5, base: false, mid: 1 }); let R; const T = { f: ff, tile: color, trim: tr, detail: D, pitch: 0.42, eave: 2.2, rise: 0.66, chi: 0.7 }; if (i === 0) { R = crown(k, a, b, fr, { ...T, type: 'skirt', A1: a * 0.72, B1: b * 0.72, rise: 0.5 }); const y2 = R.y(1) - 0.3, X = [-a * 0.7, 0, a * 0.7], Z = [-b * 0.7, 0, b * 0.7]; for (const q of [1, -1]) { k.push(M4(0, y2, q * b * 0.68, q > 0 ? 0 : Math.PI)); geshan(k, a * 1.4, 2.2, 4, { kind: 'window', detail: D }); k.pop(); k.put('lacDark', box(0.3, 2.3, b * 1.4, 0.03), M4(q * a * 0.68, y2 + 1.1, 0)); } const f2 = frame(k, X, Z, y2, 2.4, { f: ff, jumps: 3, detail: D, d: 0.45, base: false }); R = crown(k, a * 0.7, b * 0.7, f2, { ...T, type: 'hip' }); an.que.push(V(x, R.y(1), 0)); } else R = crown(k, a, b, fr, { ...T, type: 'hip' }); k.pop(); }
    // 连墙
    const x0 = X1 + d * 0.4, x1 = qx - 6.2, hw = hs * 0.62; k.put('jade', box(x1 - x0 + 1.2, hw, 3.4, 0.12, 5), M4(s * (x0 + x1) / 2, y + hw / 2, 0)); k.put('jade', box(x1 - x0 + 1.4, 0.6, 3.9, 0.08, 4), M4(s * (x0 + x1) / 2, y + hw, 0)); k.push(M4(s * (x0 + x1) / 2, y + hw + 0.3, 0)); railing(k, [[-(x1 - x0) / 2, 0, 1.7], [(x1 - x0) / 2, 0, 1.7]], { h: 1.4, gap: 2, detail: D }); k.pop();
    if (banners) for (const q of [-1, 1]) banner(k, s * (qx - 2) + q * 2.6, y + h0 * 0.92, 6.3, 1.7, h0 * 0.62, 0, q > 0 ? 0 : 1);
  }
  if (D) { for (const s of [1, -1]) { for (const z of [zd + 1.0]) lantern(k, s * cxS, y + hs - 4.6, z, 3.6); lantern(k, s * (X0 - 3.0), y + colH - 4.6, zd + 0.6, 4.4); censer(k, s * (span / 2 + 1.0), y * 0.5, 17.4, 3.4); } }
  const root = finish(k, kit, 'gate'); if (root) doors.forEach((r) => root.add(r)); const set = (o = {}) => { const u = o.open ?? open; doors.forEach((r) => { r.rotation.y = r.userData.base + r.userData.s * u * 1.75; }); }; set();
  return { root, anchors: an, set, doors, mats };
}

const inLac = new WeakMap();
// ———————————————— 大殿内景
/**
 * 凌霄殿内景。纵深沿 -z：入口在 z=0，御座在 z=-(n×bay)。bays 进深间数；nave 中跨净宽；aisle 侧廊宽；H 金柱高；
 * back 后壁：'moon' 巨大圆窗，直接看见身后的天空与光；'wall' 云纹金壁。side: 'lattice' 隔扇 | 'open' 敞开对着云海
 */
export function interior({ bays = 7, bay = 9, nave = 17, aisle = 9, H = 17, d = 1.9, back = 'moon', side = 'lattice', detail = 1, floor = 'brick', throne: hasThrone = true, dragons = 1, carpet = true, glow = 0.32, skylight = false, mats = archMats(), kit } = {}) {
  if (!inLac.has(mats)) inLac.set(mats, tint(mats.lac, null, { uGlow: glow })); mats = { ...mats, lac: inLac.get(mats) }; // 殿内的窗光要比殿外看暗得多
  const k = kit || new Kit(mats), Lz = bays * bay, xi = nave / 2 + d / 2, xo = xi + aisle, an = { columns: [] }, f = 0.034, P = puzuo(f, 3, detail), h1 = 1.7, top = H + 0.4 + P.h, zE = -Lz, fine = detail > 1;
  // 地面：金砖，御道嵌玉
  const g = new Geo(), pl = (x0, x1, z0, z1, y, m, hs) => { const c = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z]) => g.v(x, y, z, 0, 1, 0, x, z, 1, m, hs, hs)); g.q(c[0], c[3], c[2], c[1]); }; pl(-xo - 6, xo + 6, zE - 16, 10, 0, 0, 0); k.put(floor, g);
  if (carpet) { const c = new Geo(), W = nave * 0.17, n = Math.round((Lz - bay) / (W * 2)); for (let i = 0; i < n; i++) { const z0 = -i * W * 2 + 4, id = [[-W, z0 - W * 2], [W, z0 - W * 2], [W, z0], [-W, z0]].map(([x, z]) => c.v(x, 0.012, z, 0, 1, 0, x, z - z0 + W, 1, 2, W, W)); c.q(id[0], id[3], id[2], id[1]); } k.put(floor === 'brick' ? 'jadeFloor' : 'brick', c); for (const s of [1, -1]) k.put('gold', box(0.16, 0.05, Lz - bay, 0.015, 0), M4(s * (W + 0.08), 0.01, 4 - (Lz - bay) / 2)); }
  // 柱列
  for (let i = 0; i <= bays; i++) for (const s of [1, -1]) {
    const z = -i * bay; column(k, s * xi, z, 0, H, d, { detail, key: 'nv' }); column(k, s * xo, z, 0, H * 0.72, d * 0.7, { detail: 1, key: 'as' }); an.columns.push(V(s * xi, 0, z));
    if (dragons && i < bays && i % dragons === 0) { const key = `dr${s}`, G = memo(`idragon|${s}|${H}|${d}|${fine}`, () => { const q = new Kit(mats); coilDragon(q, { Rc: d / 2, y0: H * 0.10, y1: H * 0.60, turns: 1.7, R: d * 0.21, dir: s, face: Math.PI / 2 + s * 0.95, fine, eye: 'gold' }); return q.bags.get('gold'); }); k.inst('gold', key, G, M4(s * xi, 0, z)); }
    // 柱上斗拱：向中跨与左右各出
    k.inst('paint', 'ipz', P.g, M4(s * xi, H + 0.4, z, -s * Math.PI / 2)); k.inst('paint', 'ipz', P.g, M4(s * xi, H + 0.4, z, s * Math.PI / 2)); if (i < bays) for (const u of [1 / 3, 2 / 3]) k.inst('paint', 'ipz', P.g, M4(s * xi, H + 0.4, z - bay * u, -s * Math.PI / 2));
    if (i < bays) { const a = V(s * xi, 0, z), b = V(s * xi, 0, z - bay), Y = (v, y) => v.clone().setY(y); beam(k, Y(a, H - h1 / 2), Y(b, H - h1 / 2), h1, 0.7, 2, 'paint', 0.8); beam(k, Y(a, H - h1 * 1.75), Y(b, H - h1 * 1.75), h1 * 0.6, 0.5, 2, 'paint', 0.7); beam(k, Y(a, H - h1 * 1.23), Y(b, H - h1 * 1.23), h1 * 0.42, 0.3, 6, 'paint', 0.6); beam(k, Y(a, H + 0.2), Y(b, H + 0.2), 0.4, 1.3, 6); beam(k, Y(a, top + 0.3), Y(b, top + 0.3), 0.6, 0.6, 6);
      const o = (y, h, m) => beam(k, V(s * xo, y, z), V(s * xo, y, z - bay), h, 0.6, m, 'paint', 0.7); o(H * 0.72 - 0.6, 1.2, 2); if (side === 'lattice') { k.push(M4(s * xo, 0, z - bay / 2, -s * Math.PI / 2)); geshan(k, bay - d * 0.7, H * 0.72 - 1.2, 6, { kind: 'door', detail }); k.pop(); } else railing(k, [[s * xo, 0, z], [s * xo, 0, z - bay]], { h: 1.4, gap: 2.2, detail });
      // 侧廊斜顶
      if (!skylight) k.put('paint', grid(4, 1, (u, v) => { const x = s * (xi + (aisle + 0.6) * u); return { p: V(x, H - 0.3 - u * H * 0.24, z - bay * v), u: [u * aisle - aisle / 2, (v - 0.5) * bay], ao: 0.45 }; }, { mode: 9, flip: s > 0 })); for (let j = 0; j < 9; j++) k.put('paint', box(aisle * 1.06, 0.22, 0.18, 0, 5), new THREE.Matrix4().makeTranslation(s * (xi + aisle / 2), H * 0.88 - 0.55, z - bay * (j + 0.5) / 9).multiply(new THREE.Matrix4().makeRotationZ(-s * Math.atan2(H * 0.24, aisle))), { ao: 0.5 }); }
  }
  // 横向大梁与平棊天花
  const zjj = -(bays - 1.5) * bay; for (let i = 0; i <= bays; i++) { const z = -i * bay; if (Math.abs(z - zjj) > nave * 0.4) beam(k, V(-xi, top + 0.1, z), V(xi, top + 0.1, z), 1.5, 0.9, 2, 'paint', 0.75); beam(k, V(-xi, H - 0.7, z), V(-xi + 0.01, H - 0.7, z), 0.1, 0.1, 6); }
  const cy = top + 0.75, cn = Math.round(nave / 2.1), cw = (nave + d) / cn, rn = Math.round(bay / cw), zj = -(bays - 1.5) * bay, jr = nave * 0.40; // 藻井在御座前上方
  for (let i = 0; i < bays; i++) for (let a = 0; a < cn; a++) for (let b = 0; b < rn; b++) { const x = -(nave + d) / 2 + cw * (a + 0.5), z = -i * bay - (bay * (b + 0.5)) / rn; if (Math.hypot(x, z - zj) < jr + 0.2) continue; k.inst('paint', 'coffer', () => { const q = new Geo(), W = cw / 2, D = bay / rn / 2; const v = [[-W, -D], [W, -D], [W, D], [-W, D]].map(([p, r]) => q.v(p, 0, r, 0, -1, 0, p, r, 0.75, 4, W, D)); q.q(v[0], v[1], v[2], v[3]); q.add(box(cw, 0.3, 0.24, 0, 5), M4(0, -0.08, D), { ao: 0.7 }).add(box(0.24, 0.3, D * 2, 0, 5), M4(W, -0.08, 0), { ao: 0.7 }); return q; }, M4(x, cy, z)); }
  // 藻井：八角层叠斗拱，向上收成圆穹，正中悬明珠
  k.push(M4(0, cy, zj)); for (let l = 0; l < 3; l++) { const r = jr * (1.06 - l * 0.23), y = l * 1.35, n = 8, c = ngon(n, r), q2 = puzuo(0.017, 3, Math.min(1, detail)); c.forEach((p, i) => { const q = c[(i + 1) % n]; beam(k, p.clone().setY(y), q.clone().setY(y), 0.5, 0.35, 6, 'paint', 0.9); beam(k, p.clone().setY(y + 0.85), q.clone().setY(y + 0.85), 1.3, 0.14, 5, 'paint', 0.5); const L = p.distanceTo(q), m = Math.max(3, Math.round(L / 1.15)); for (let j = 0; j < m; j++) { const o = p.clone().lerp(q, (j + 0.5) / m); k.inst('paint', 'zpz', q2.g, M4(o.x, y + 0.22, o.z, ((i + 1) * 2 * Math.PI) / n + Math.PI)); } }); }
  k.put('paint', grid(40, 8, (u, v) => { const a = u * Math.PI * 2, r = jr * 0.62 * Math.cos(v * 1.42), y = 4.0 + jr * 0.34 * Math.sin(v * 1.42); return { p: V(Math.cos(a) * r, y, Math.sin(a) * r), u: [Math.cos(a) * (1 - v) * 0.98, Math.sin(a) * (1 - v) * 0.98], ao: 0.95 }; }, { mode: 8, flip: true })); k.put('gold', lathe([[jr * 0.60, 3.8], [jr * 0.66, 3.9], [jr * 0.66, 4.05], [jr * 0.60, 4.1]], 40)); k.put('star', lathe([[0.001, -0.7], [0.5, -0.5], [0.7, 0], [0.5, 0.5], [0.001, 0.7]], 20, { mode: 1, sharp: 90 }), M4(0, 2.6, 0)); k.put('gold', lathe([[0.04, 0], [0.04, 3]], 6), M4(0, 3.2, 0)); k.pop(); an.pearl = V(0, cy + 2.6, zj);
  // 御座高台
  if (hasThrone) { const z0 = zE + bay * 0.9; let y = 0; for (let i = 0; i < 3; i++) { const a = nave * (0.47 - i * 0.075), b = 6.6 - i * 1.25, h = 1.15; plinth(k, rectPts(a, b, 0, z0), y, h, { fine: true, out: 0.22 }); y += h; const zf = z0 + b; k.push(M4(0, y, zf + 0.2)); stairs(k, { w: nave * (0.32 - i * 0.02), h, tread: 0.17, steps: 6, danbi: nave * 0.11, detail, rail: false }); k.pop(); const w = nave * 0.18; for (const s of [1, -1]) railing(k, [[s * w, y, zf - 0.1], [s * (a - 0.1), y, zf - 0.1], [s * (a - 0.1), y, z0 - b + 0.2]], { h: 0.95, gap: 1.5, detail }); } an.throne = V(0, y, z0 - 0.6); an.dais = V(0, y, z0 + 2.4); k.push(M4(0, y, z0 - 0.8)); throne(k, { s: 1.25 }); k.pop(); k.push(M4(0, y, z0 - 2.9)); screen(k, { w: nave * 0.5, h: 6.2 }); k.pop(); for (const s of [1, -1]) { standLamp(k, s * nave * 0.23, y, z0 + 0.6, 3.2); censer(k, s * nave * 0.33, 1.15, z0 + 5.4, 2.0); } }
  // 后壁
  const wz = zE - 1.2, R = Math.min(nave * 0.46, H * 0.46), cyy = H * 0.60; if (back === 'moon') { const s = new THREE.Shape(), X = xo + 1, Y = top + 3; s.moveTo(-X, 0); s.lineTo(X, 0); s.lineTo(X, Y); s.lineTo(-X, Y); const h = new THREE.Path(); h.absarc(0, cyy, R, 0, Math.PI * 2, true); s.holes.push(h); const sg = new THREE.ShapeGeometry(s, 64), q = new Geo(), p = sg.attributes.position, ix = sg.index.array; for (let i = 0; i < p.count; i++) q.v(p.getX(i), p.getY(i), 0, 0, 0, 1, p.getX(i), p.getY(i), 0.8, 0, 1, 1); q.i.push(...ix); k.put('lac', q, M4(0, 0, wz)); const ring = (r, t, m, mat = 'gold') => k.put(mat, lathe([[r - t, -0.5], [r - t, 0.45], [r - t * 0.8, 0.6], [r + t * 0.8, 0.6], [r + t, 0.45], [r + t, -0.5]], 80, { mode: m, rep: Math.round(r * 9) }), new THREE.Matrix4().makeTranslation(0, cyy, wz).multiply(RX(Math.PI / 2))); ring(R, 0.42, 0); ring(R + 1.1, 0.22, 0); for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; k.inst('gold', 'mcloud', () => xiangyun(false), M4e([Math.cos(a) * (R + 2.0), cyy + Math.sin(a) * (R + 2.0), wz + 0.2], [0, 0, a - Math.PI / 2], 0.95)); } }
  else k.put('gold', grid(2, 2, (u, v) => ({ p: V((u - 0.5) * 2 * xo, v * (top + 3), wz), u: [(u - 0.5) * 2 * xo / 2.4, v * (top + 3) / 2.4], ao: 0.8 }), { mode: 2 })); an.moon = V(0, cyy, wz); an.moonR = R;
  for (let i = 0; i < bays - 1; i++) for (const s of [1, -1]) lantern(k, s * (xi - 2.6), H - 1.6, -(i + 0.5) * bay, 2.6);
  an.entry = V(0, 0, 0); an.size = { Lz, nave, H, top: cy }; return { root: finish(k, kit, 'interior'), anchors: an, mats };
}
/** 宝座：须弥座、龙首扶手、火珠靠背。局部原点座前地面中心，朝 +z。s 倍率 */
export function throne(k, { s = 1 } = {}) {
  k.push(M4(0, 0, 0, 0, s)); plinth(k, rectPts(1.5, 0.85), 0, 0.75, { mat: 'gold', floor: 'gold', floorMode: 2, out: 0.12 }); k.put('lac', box(2.7, 0.16, 1.4, 0.06), M4(0, 0.84, 0.05)); k.put('cloth', grid(4, 6, (u, v) => { const x = (u - 0.5) * 2.2; return { p: V(x, 0.93, -0.55 + v * 1.2), u: [x, v * 1.2], hs: [1.1, 40] }; }, { mode: 0, hs: [1.1, 40], flip: true }));
  // 靠背：如意云头轮廓
  const half = [[0, 2.55], [0.22, 2.40], [0.30, 2.18], [0.55, 2.16], [0.78, 2.02], [0.82, 1.78], [1.12, 1.72], [1.34, 1.52], [1.30, 1.28], [1.42, 1.05], [1.40, 0]], sh = [...half.slice().reverse().map(([x, y]) => [-x, y]), ...half.slice(1)]; k.put('gold', prism(sh, 0.16, 0.04, { mode: 0 }), M4(0, 0.7, -0.72)); k.put('lac', prism(sh.map(([x, y]) => [x * 0.86, y * 0.86 + 0.12]), 0.2, 0.03, { mode: 0 }), M4(0, 0.7, -0.70)); k.put('gold', xiangyun(), M4(0, 1.75, -0.56, 0, 0.62)); k.put('star', lathe([[0.001, -0.16], [0.12, -0.11], [0.16, 0], [0.12, 0.11], [0.001, 0.2]], 16, { mode: 1, sharp: 90 }), M4(0, 3.42, -0.72));
  for (const q of [1, -1]) { const p = [], u = []; for (let i = 0; i <= 20; i++) { const t = i / 20; p.push(V(q * (1.42 + 0.05 * Math.sin(t * 6)), 1.75 - 0.35 * Math.sin(t * 2.6) + 0.10 * t, -0.7 + 1.35 * t)); u.push(V(0, 1, 0)); } dragonBody(k, p, u, 0.115, { legs: [], headS: 4.2, headDir: V(q * 0.15, 0.05, 1), headUp: V(0, 1, 0), eye: 'lamp', whisk: 1 }); for (const z of [-0.5, 0.45]) k.put('gold', lathe([[0.09, 0], [0.06, 0.1], [0.10, 0.22], [0.05, 0.36], [0.07, 0.55]], 12), M4(q * 1.42, 0.78, z)); }
  k.pop();
}
/** 屏风：三扇折屏，金框，云海纹，盘龙浮雕戏珠 */
export function screen(k, { w = 8, h = 5.6 } = {}) {
  const wc = w * 0.52, ws = w * 0.30; const leaf = (W, H) => { k.put('jadeGreen', box(W, H, 0.14, 0.03, 3), M4(0, H / 2 + 0.5, 0)); for (const s of [1, -1]) { k.put('gold', box(0.26, H + 0.5, 0.34, 0.05, 3), M4(s * W / 2, H / 2 + 0.4, 0)); } for (const y of [0.5, H + 0.5]) k.put('gold', box(W + 0.26, 0.3, 0.36, 0.05, 3), M4(0, y, 0)); k.put('gold', xiangyun(), M4(0, H + 0.95, 0, 0, W * 0.30)); k.put('gold', box(W + 0.5, 0.4, 1.0, 0.08, 2), M4(0, 0.2, 0)); };
  leaf(wc, h); const S = h / 5.6, p = [], u = []; for (let i = 0; i <= 70; i++) { const t = i / 70, a = -2.2 + t * 7.6, r = 1.75 * (1 - 0.42 * t); p.push(V(Math.cos(a) * r * 1.0 * S, (3.2 + Math.sin(a) * r * 1.02) * S + 0.1, 0.24 + 0.10 * Math.sin(t * 14))); u.push(V(Math.cos(a), Math.sin(a), 0.35).normalize()); } dragonBody(k, p, u, 0.21 * S, { headDir: V(0.2, -0.3, 1), headUp: V(0, 1, 0.1), headS: 3.4 });
  for (const s of [1, -1]) { k.push(M4(s * (wc / 2 + ws * 0.46), 0, ws * 0.22, -s * 0.5)); leaf(ws, h * 0.84); k.pop(); }
}
/** 华表：盘龙石柱，云板横出，承露盘上蹲望天犼 */
export function huabiao({ H = 14, detail = 1, mat = 'jade', dragon = 'gold', mats = archMats(), kit } = {}) {
  const k = kit || new Kit(mats), d = H * 0.10; plinth(k, polyPts(d * 1.7, 8), 0, H * 0.10, { mat, fine: true }); if (detail) railing(k, [...ngon(8, d * 2.6), ngon(8, d * 2.6)[0]].map((p) => [p.x, 0, p.z]), { h: H * 0.085, gap: 1.6, mat, detail, last: false });
  const y = H * 0.10; k.put(mat, lathe([[d * 0.5, y], [d * 0.47, H * 0.5], [d * 0.43, H * 0.86]], 28, { mode: 0 })); k.push(M4(0, y, 0)); coilDragon(k, { Rc: d * 0.48, y0: H * 0.04, y1: H * 0.55, turns: 2.4, R: d * 0.17, mat: dragon, fine: detail > 1 }); k.pop();
  for (const s of [1, -1]) k.put(mat, xiangyun(), M4(s * d * 1.15, H * 0.80, 0, 0, d * 0.85, d * 0.85, d * 0.7)); const b = lathe([[d * 0.43, 0], [d * 0.8, d * 0.18], [d * 0.92, d * 0.42], [d * 0.86, d * 0.44]], 32, { mode: 2, rep: 12 }); const m = Math.max(...b.u.filter((_, i) => i % 2)); for (let j = 0; j < b.count; j++) b.u[j * 2 + 1] /= m; k.put(mat, b, M4(0, H * 0.86, 0)); k.put(mat, lathe([[d * 0.86, 0], [0.001, 0.02]], 32), M4(0, H * 0.86 + d * 0.44, 0)); k.put(dragon, beast(), M4(0, H * 0.86 + d * 0.42, 0, 0, d * 1.25));
  return { root: finish(k, kit, 'huabiao'), anchors: { top: V(0, H, 0) }, mats };
}

// ———————————————— 悬浮台基
/** 悬浮台基：玉石须弥座压在倒悬的灵岩上。a,b 顶面半宽半深（或 sides+r 多边形）；h 须弥座高；drop 岩体下垂；y=0 为顶面 */
export function island({ a = 20, b = 14, sides = 0, r = 16, h = 3, drop, detail = 1, rail = true, stars = true, seed = 1, floor = 'jadeFloor', stair = false, mats = archMats(), kit } = {}) {
  const k = kit || new Kit(mats), pts = sides ? polyPts(r, sides) : rectPts(a, b), A = sides ? r : a, B = sides ? r : b; drop ??= Math.max(A, B) * 1.1; plinth(k, pts, -h, h, { fine: detail > 1, floor });
  // 灵岩：上宽下窄的倒悬山，竖向劈裂成一束束石柱，越往下越碎
  const N = detail ? 120 : 40, M = detail ? 46 : 14, sq = (c, q, e) => Math.pow(Math.pow(Math.abs(c), e) + Math.pow(Math.abs(q), e), -1 / e);
  k.put('rock', grid(N, M, (u, v) => {
    const th = u * Math.PI * 2, c = Math.cos(th), q = Math.sin(th), e = 2 + (sides ? 0.4 : 3) * (1 - v), base = sq(c, q, e);
    const col = ridge3(c * 2.2 + seed, v * 0.7, q * 2.2 + seed * 3, 3), fine2 = ridge3(c * 5 + seed, v * 2.6, q * 5, 4), big = fbm3(c * 1.3 + 7 * seed, v * 1.1, q * 1.3, 3);
    const w = Math.min(1, v * 7), prof = Math.pow(1 - v, 0.95) * (0.92 + 0.35 * Math.sin(v * 3.1)), rr = base * prof * (1 + w * ((col - 0.35) * 0.75 + (fine2 - 0.35) * 0.5 + (big - 0.5) * 0.7)) * (v < 0.02 ? 0.97 : 1), dy = drop * Math.pow(v, 0.9) * (0.72 + 0.55 * big + 0.35 * col * (1 - v));
    return { p: V(c * A * rr, -h * 0.98 - dy, q * B * rr), u: [th, v], ao: Math.max(0.2, Math.min(1, 0.25 + fine2 * 0.7 + col * 0.8)) * (v < 0.06 ? 0.45 + v * 9 : 1) }; }, { flip: false }));
  if (rail && detail) { const q = sides ? ngon(sides, r * 0.985).map((p) => [p.x, 0, p.z]) : [[-a + 0.2, 0, b - 0.2], [-a + 0.2, 0, -b + 0.2], [a - 0.2, 0, -b + 0.2], [a - 0.2, 0, b - 0.2]]; if (stair) { const w = Math.min(a, 6); q.unshift([-w - 0.4, 0, b - 0.2]); q.push([w + 0.4, 0, b - 0.2]); k.push(M4(0, 0, b + h * 0.22)); stairs(k, { w: w * 2, h, danbi: w * 0.7, detail }); k.pop(); } else q.push(q[0]); railing(k, q, { h: 1.15, gap: 2.1, detail, last: stair }); }
  if (stars) for (let i = 0; i < 14; i++) { const th = i * 2.4 + seed, q = 0.55 + 0.5 * ((i * 0.37) % 1), s = 0.25 + 0.35 * ((i * 0.61) % 1); k.inst('star', 'chip', () => lathe([[0.001, -1.6], [0.42, -0.3], [0.5, 0.1], [0.001, 1]], 6, { facet: true, mode: 1 }), M4(Math.cos(th) * A * q * 1.15, -h - drop * (0.12 + 0.55 * ((i * 0.53) % 1)), Math.sin(th) * B * q * 1.15, th, s)); }
  return { root: finish(k, kit, 'island'), anchors: { top: V(0, 0, 0), bottom: V(0, -h - drop, 0) }, mats };
}

// ———————————————— 远景宫殿群
const farGeo = (kind) => memo('far|' + kind, () => {
  const G = new Geo(), bx = (w, h, d, x, y, z, m) => G.add(box(w, h, d, 0, m), M4(x, y, z)), rf = (o) => { const R = roofShape(o); for (const F of R.faces) { const L0 = F.P(0, 0).distanceTo(F.P(0, F.top)); G.add(grid(8, 5, (a, b) => { const s = b * F.top, x = (a * 2 - 1) * F.half(s); return { p: F.P(x, s), u: [x, s * L0], ao: 1 }; }, { mode: 0 })); G.add(grid(8, 1, (a, b) => { const s = b * 0.5, x = (a * 2 - 1) * F.half(s), p = F.P(x, s); p.y -= 0.35; return { p, u: [x, s], ao: 0.7 - 0.4 * b }; }, { mode: 4, flip: true })); G.add(grid(8, 1, (a, b) => { const x = (a * 2 - 1) * F.half(0), p = F.P(x, 0); p.y -= 0.35 * (1 - b); return { p, u: [x, 0] }; }, { mode: 3 })); }
    const yt = R.y(1); if (R.type !== 'poly') { bx(R.push * 2, 1.0, 0.7, 0, yt + 0.2, 0, 3); for (const s of [1, -1]) { G.add(prism([[0.7, -0.5], [0.8, 0.8], [0.3, 1.9], [-0.7, 2.2], [0.0, 1.4], [-0.1, 0.6], [-0.6, -0.5]], 0.5, 0), M4(s * R.push, yt, 0, s > 0 ? 0 : Math.PI, 1.1), { mode: 3 }); for (const z of [1, -1]) { const p = []; for (let i = 0; i <= 6; i++) { const q = R.front(R.hx(1 - i / 6), 1 - i / 6); p.push(V(q.x * s, q.y + 0.2, q.z * z)); } G.add(sweep([[0.3, -0.2], [0.2, 0.4], [-0.2, 0.4], [-0.3, -0.2]], p, { mode: 3 })); } } } else for (let j = 0; j < R.N; j++) { const a = (j * 2 * Math.PI) / R.N, c = Math.cos(a), s = Math.sin(a), p = []; for (let i = 0; i <= 6; i++) { const q = R.front(R.hx(1 - i / 6), 1 - i / 6); p.push(V(q.x * c + q.z * s, q.y + 0.15, -q.x * s + q.z * c)); } G.add(sweep([[0.25, -0.2], [0.15, 0.35], [-0.15, 0.35], [-0.25, -0.2]], p, { mode: 3 })); } return R; };
  const body = (a, b, y, h, br) => { bx(a * 2, h, b * 2, 0, y + h / 2, 0, 1); G.add(new Geo().add(box(1, br, 1, 0, 2)).shade(() => 1), (() => { const m = M4(0, y + h + br / 2, 0, 0, (a + br * 0.45) * 2, 1, (b + br * 0.45) * 2); return m; })()); return y + h + br; };
  const fr = (a, b, y, h) => { const n = Math.max(3, Math.round(a / 1.9)); for (let i = 0; i <= n; i++) for (const s of [1, -1]) bx(0.55, h, 0.55, -a + (2 * a * i) / n, y + h / 2, s * (b + 1.6), 5); };
  if (kind === 0) { bx(34, 3, 24, 0, 1.5, 0, 6); fr(12, 7, 3, 5.2); let y = body(12, 7, 3, 5.2, 2.6); rf({ A: 17, B: 12, H: 6.6, y0: y - 1.4, type: 'hip' }); }
  if (kind === 1) { bx(48, 2.4, 34, 0, 1.2, 0, 6); bx(42, 2.4, 28, 0, 3.6, 0, 6); fr(16, 9, 4.8, 6); let y = body(16, 9, 4.8, 6, 2.6); let R = rf({ A: 21.5, B: 14.6, H: 3.6, y0: y - 1.4, type: 'skirt', A1: 13.4, B1: 6.6 }); y = body(13, 6.2, R.y(1) - 0.3, 3, 2.6); rf({ A: 18, B: 11.4, H: 7, y0: y - 1.4, type: 'hip' }); }
  if (kind === 2) { G.add(lathe([[9, 0], [9, 2.4], [0.001, 2.4]], 8, { facet: true, mode: 6 })); let y = 2.4, r = 5.4; for (let s = 0; s < 5; s++) { G.add(lathe([[r * 0.9, y], [r * 0.9, y + 3.6], [r * 1.35, y + 5]], 8, { facet: true, mode: 1, phase: Math.PI / 8 })); const B1 = s < 4 ? r * 0.75 : 0, R = rf({ B: r * 1.62, B1, H: s < 4 ? 1.7 : 5, y0: y + 4.6, type: 'poly', N: 8 }); y = R.y(1); r *= 0.87; } G.add(lathe([[0.5, 0], [0.7, 0.8], [0.3, 1.6], [0.5, 2.4], [0.15, 3.2], [0.001, 6]], 8, { mode: 3 }), M4(0, y, 0)); }
  if (kind === 3) { for (const s of [1, -1]) { bx(6, 13, 6, s * 11, 6.5, 0, 6); } bx(18, 10, 4.4, 0, 5, 0, 6); bx(6, 7.5, 4.8, 0, 3.75, 0, 7); let y = body(8, 3, 10, 3.6, 2.2); rf({ A: 12.4, B: 7, H: 4.4, y0: y - 1.2, type: 'hip' }); const G2 = new Geo(); for (const s of [1, -1]) { const q = farGeo(4); G.add(q, M4(s * 11, 13, 0, 0, 0.62)); } }
  if (kind === 4) { let y = body(4.2, 4.2, 0, 4.4, 2.2); rf({ B: 8, H: 6, y0: y - 1.2, type: 'poly', N: 4 }); G.add(lathe([[0.6, 0], [0.8, 0.9], [0.3, 1.7], [0.001, 2.6]], 8, { mode: 3 }), M4(0, y + 4.6, 0)); }
  return G;
}, true);
const farBase = () => memo('farBase', () => { const G = new Geo(), n3 = (x, y, z) => Math.sin(x * 2.1) * Math.sin(y * 3.3 + 1) * Math.sin(z * 2.4 + 2) * 0.6 + Math.sin(x * 5.3 + y * 4) * Math.sin(z * 4.7) * 0.3; G.add(lathe([[1.0, -0.05], [1.05, 0.0], [1.02, 0.05], [0.001, 0.05]], 24, { mode: 6 })); G.add(grid(30, 9, (u, v) => { const a = u * 6.28319, c = Math.cos(a), s = Math.sin(a), r = Math.pow(1 - v, 0.75) * (1 + (0.55 * n3(c * 2, v * 4, s * 2) + 0.22 * Math.sin(a * 7 + v * 9)) * Math.min(1, v * 4)); return { p: V(c * r, -0.05 - v * (1.05 + 0.45 * Math.sin(a * 3 + 1) * Math.sin(a * 5)), s * r), u: [a, v], ao: 0.8 }; }, { mode: 8, flip: false })); return G; }, true);
/**
 * 远景宫殿群：几十到上百座低模殿宇，全部实例化，共 6 次绘制。
 *   place: 自定 [{ kind 0 单檐殿|1 重檐大殿|2 塔|3 城门阙|4 角亭, p:[x,y,z], ry, s, tint 0..1 }]；不给则按中轴线对称铺开：
 *   count 座数，radius 横向半径，depthZ 纵深，rise 往后逐级抬升的高度，seed，float 悬浮小岛的比例，center 是否放中央主殿
 */
export function palaceFar({ place, count = 60, radius = 340, depthZ = 420, rise = 95, seed = 3, float = 0.6, center = true, scale = 1, glow = 1 } = {}) {
  const R = rng(seed), L = []; if (place) L.push(...place); else {
    // 中轴：门阙 → 主殿（最高最大）→ 两翼高塔；其余分列两侧，越远越高，层层托起主殿
    if (center) { const S = scale; L.push({ kind: 1, p: [0, rise, -depthZ * 0.70], ry: 0, s: 2.3 * S, tint: 0, base: 1 }); for (const s of [1, -1]) L.push({ kind: 2, p: [s * 78 * S, rise * 0.74, -depthZ * 0.66], ry: 0, s: 2.0 * S, tint: 0.3, base: 1 }, { kind: 0, p: [s * 132 * S, rise * 0.60, -depthZ * 0.72], ry: -s * 0.15, s: 1.5 * S, tint: 0.1, base: 1 }, { kind: 2, p: [s * 205 * S, rise * 0.8, -depthZ * 0.95], ry: 0, s: 1.7 * S, tint: 0.7, base: 1 }); L.push({ kind: 3, p: [0, rise * 0.22, -depthZ * 0.34], ry: 0, s: 1.25 * S, tint: 0.1, base: 1 }); }
    let guard = 0; while (L.length < count && guard++ < 6000) { const v = R(), z = -depthZ * (0.02 + 0.98 * Math.pow(v, 0.8)), w = radius * (0.30 + 0.70 * v), x = (0.16 + 0.84 * Math.pow(R(), 0.9)) * w, s = (0.42 + 0.42 * R() * R() + 0.40 * v) * scale, y = rise * (0.02 + 0.52 * Math.pow(v, 1.4)) * (1.25 - 0.5 * x / w) + (R() < 0.16 ? rise * (0.25 + 0.4 * R()) : 0), q = R(), kind = q < 0.46 ? 0 : q < 0.64 ? 2 : q < 0.84 ? 4 : 1; if (L.some((o) => Math.hypot(Math.abs(o.p[0]) - x, o.p[2] - z) < (o.s + s) * 19)) continue; const t = R(), b = R() < float ? 1 : 0; for (const m of [1, -1]) L.push({ kind, p: [m * x * (1 + 0.08 * (R() - 0.5)), y + R.range(-4, 4), z + R.range(-10, 10)], ry: -m * R.range(-0.05, 0.3), s: s * R.range(0.9, 1.1), tint: t, base: b }); } }
  const root = new THREE.Group(), M = farMat(), groups = {}; root.name = 'palaceFar'; for (const o of L) (groups[o.kind] ??= []).push(o); const bases = L.filter((o) => o.base);
  const mk = (g, list, f, id) => { const geo = g.build(); geo.setAttribute('iid', new THREE.InstancedBufferAttribute(new Float32Array(list.map(id)), 1)); const m = mesh(geo, M, { count: list.length, cast: false, receive: false }); list.forEach((o, i) => m.setMatrixAt(i, f(o))); m.computeBoundingSphere(); m.frustumCulled = true; root.add(m); return m; };
  for (const q in groups) mk(farGeo(+q), groups[q], (o) => M4(...o.p, o.ry || 0, o.s), (o) => o.tint ?? 0); if (bases.length) mk(farBase(), bases, (o) => { const w = [21, 28, 12, 18, 10][o.kind] * o.s; return M4(o.p[0], o.p[1], o.p[2], (o.p[0] * 0.37) % 6, w, w * 0.8, w); }, (o) => (o.tint ?? 0));
  M.userData.u.uGlow.value = glow; return { root, anchors: { center: center && !place ? V(...L[0].p) : V() }, list: L, mat: M };
}
