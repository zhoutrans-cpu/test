// 屋顶。屋面是反曲面：檐口平缓、近脊陡峻；翼角同时起翘与出翘。前后左右四坡用同一个角部函数，所以在戗脊处严丝合缝。
import * as THREE from 'three';
import { Geo, box, prism, lathe, sweep, grid, memo, M4, M4b, fixWinding } from './prim.js';
import { chiwen, beast } from './dragon.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), UP = V(0, 1, 0);

/** 脊的断面：底宽、束腰、圆顶 */
export const ridgeProf = (w, h, fine = true) => { const a = fine ? [[0.5, 0], [0.5, 0.12], [0.40, 0.17], [0.36, 0.24], [0.36, 0.62], [0.44, 0.70], [0.44, 0.78], [0.34, 0.84], [0.22, 0.96], [0, 1]] : [[0.5, 0], [0.4, 0.2], [0.38, 0.75], [0, 1]]; const r = a.map(([x, y]) => [x * w, y * h]); return [...r, ...r.slice(0, -1).reverse().map(([x, y]) => [-x, y])]; };

/** 屋面几何函数。A,B 檐口半宽半深；type: hip 庑殿 | gable 歇山 | skirt 下檐(围脊) | poly 攒尖(N 边) */
export function roofShape({ A, B, H, y0 = 0, type = 'hip', ridge, sg = 0.46, A1, B1, lift, out, D, N = 4, curve = 0.6 }) {
  if (type === 'poly') A = B * Math.tan(Math.PI / N); const m = Math.min(A, B); lift ??= m * 0.13; out ??= lift * 0.55; D ??= Math.min(A * 0.92, m * 1.05);
  const push = Math.min(A, ridge ?? (type === 'gable' ? A - B * sg : A - B + B * 0.16)); // 庑殿推山使正脊略长；歇山的山花收进与下部戗脊成 45 度
  const hx = type === 'gable' ? (s) => (s < sg ? A - (A - push) * (s / sg) : push) : type === 'skirt' ? (s) => A - (A - A1) * s : type === 'poly' ? (s) => hz(s) * Math.tan(Math.PI / N) : (s) => A - (A - push) * s;
  const hz = type === 'skirt' || (type === 'poly' && B1) ? (s) => B - (B - B1) * s : (s) => B * (1 - s);
  const y = (s) => y0 + H * (curve * s + (1 - curve) * Math.pow(s, 2.3));
  const cor = (d, s) => Math.pow(clamp(1 - d / (D * (1 - s * 0.7))), 2.4) * Math.pow(1 - s, 1.3);
  const tx = type === 'poly' ? Math.tan(Math.PI / N) : 1;
  const front = (x, s) => { const k = cor(hx(s) - Math.abs(x), s) * (type === 'gable' && s > sg ? 0 : 1); return V(x + Math.sign(x) * out * k * tx, y(s) + lift * k, hz(s) + out * k); };
  const side = (z, s) => { const k = cor(hz(s) - Math.abs(z), s); return V(hx(s) + out * k, y(s) + lift * k, z + Math.sign(z) * out * k); };
  const sInv = (half, top, sTop) => (x) => { const a = Math.abs(x); if (a <= top) return 1; return clamp(((half - a) / (half - top)) * sTop); };
  const rot = (f, c, s) => (t, q) => { const p = f(t, q); return V(p.x * c + p.z * s, p.y, -p.x * s + p.z * c); };
  const faces = [];
  if (type === 'poly') for (let j = 0; j < N; j++) { const a = (j * 2 * Math.PI) / N; faces.push({ P: rot(front, Math.cos(a), Math.sin(a)), half: hx, smax: sInv(A, (B1 || 0) * Math.tan(Math.PI / N), 1), top: 1 }); }
  else {
    const f1 = sInv(A, type === 'skirt' ? A1 : push, type === 'gable' ? sg : 1), sT = type === 'gable' ? sg : 1, f2 = (z) => Math.min(sT, type === 'skirt' ? sInv(B, B1, 1)(z) : clamp(1 - Math.abs(z) / B));
    faces.push({ P: front, half: hx, smax: f1, top: 1 }, { P: rot(front, -1, 0), half: hx, smax: f1, top: 1 });
    faces.push({ P: (t, q) => side(-t, q), half: hz, smax: f2, top: sT }, { P: rot((t, q) => side(-t, q), -1, 0), half: hz, smax: f2, top: sT });
  }
  return { faces, front, side, hx, hz, y, A, B, H, push, sg, type, N, lift, out, tx };
}

/** 建一座屋顶。soff：檐下起点（柱缝外）到檐口的水平深度占坡长的比例；pitch 瓦垄中距；detail 0..2 */
export function roof(k, o) {
  const { tile = 'tileGold', trim = tile, pitch = 0.42, detail = 2, soff = 0.4, th = pitch * 0.55, beasts = detail > 1 ? 5 : detail ? 3 : 0, ridgeH = pitch * 2.6, chi = 1, finial = true, rafter = true, purlin, cut } = o; // cut：在局部 x=cut 处把屋顶一刀切齐（靠墙的半座屋顶），只留 x>cut 的部分
  const R = roofShape(o), fine = detail > 1;
  const lim = (fi, x) => (cut === undefined ? x : fi === 0 ? Math.max(x, cut) : fi === 1 ? Math.min(x, -cut) : x), off = (fi, x) => cut !== undefined && (fi === 0 ? x < cut : fi === 1 ? x > -cut : false), sides = cut === undefined ? [1, -1] : [1];
  R.faces.forEach((F, fi) => {
    if (cut !== undefined && fi === 3) return;
    // 板瓦底面（detail 0 时整面瓦垄都由着色器完成）
    const nu = detail ? Math.max(14, Math.min(40, Math.round((F.half(0) * 2) / 1.6))) : 14, nv = detail ? 10 : 6, ease = (t) => { const a = t * 2 - 1; return Math.sign(a) * (1 - Math.pow(1 - Math.abs(a), 1.6)); };
    const L0 = F.P(0, 0).distanceTo(F.P(0, F.top)) * 1.03;
    k.put(tile, grid(nu, nv, (a, b) => { const s = b * F.top, x = lim(fi, ease(a) * F.half(s)); return { p: F.P(x, s), u: [x, s * L0], ao: detail ? 0.75 : 1 }; }, { mode: detail ? 1 : 5 }));
    // 檐下望板
    const si = soff; k.put('paint', grid(nu, 4, (a, b) => { const s = b * si, x = lim(fi, ease(a) * F.half(s)), p = F.P(x, s); p.y -= th; return { p, u: [x, s * L0], ao: 0.95 - 0.6 * b }; }, { mode: 9, flip: true }));
    // 连檐：檐口一条厚边
    const rim = []; const nr = detail ? nu * 2 : nu; for (let i = 0; i <= nr; i++) { const p = F.P(lim(fi, ease(i / nr) * F.half(0)) + i * 1e-5, 0); p.y -= th * 0.52; rim.push(p); }
    k.put('paint', sweep([[-th * 0.14, -th * 0.5], [th * 0.14, -th * 0.5], [th * 0.14, th * 0.46], [-th * 0.14, th * 0.46]], rim, { mode: 5, caps: false }), null, { ao: 0.9 });
    if (!detail) return;
    // 生头木：橑檐枋到椽底之间，近角逐渐垫高
    if (purlin) k.put('paint', grid(nu, 1, (a, b) => { const x = lim(fi, ease(a) * F.half(purlin.s)), p = F.P(x, purlin.s); p.y = b ? p.y - th * 1.2 : purlin.y - pitch * 0.5; return { p, u: [x, p.y], ao: 0.7 }; }, { mode: 5 }));
    // 筒瓦：每垄一条真实的半圆瓦筒，沿屋面起伏
    const hw = F.half(0), n = Math.floor((hw * 2) / pitch / 2) * 2 + 1, r = pitch * 0.30, seg = fine ? 5 : 3, prof = []; for (let j = 0; j <= seg; j++) { const a = (j / seg) * Math.PI; prof.push([Math.cos(a) * r, Math.sin(a) * r * 1.08 + r * 0.12]); }
    const wd = memo(`wadang|${r}|${fine}`, () => { const g = new Geo(), d = fine ? 14 : 9; const c = g.v(0, 0, 0.03, 0, 0, 1, 0, 0, 1, 4, r); let p0; for (let j = 0; j <= d; j++) { const a = (j / d) * Math.PI * 2, q = g.v(Math.cos(a) * r, Math.sin(a) * r, 0.03, 0, 0, 1, Math.cos(a) * r, Math.sin(a) * r, 1, 4, r); if (j) g.t(c, p0, q); p0 = q; } g.add(lathe(fine ? [[r * 1.1, 0], [r * 1.1, 0.06], [r * 0.95, 0.06]] : [[r * 1.08, 0], [r * 1.0, 0.05]], fine ? 14 : 9, { mode: 3 }), new THREE.Matrix4().makeRotationX(Math.PI / 2)); return g; });
    const dw = (pitch - 2 * r) * 0.5 + r * 0.55, ds = memo(`dishui|${r}|${fine}`, () => prism([[-dw, 0], [-dw * 0.8, -r * 0.62], [0, -r * 1.35], [dw * 0.8, -r * 0.62], [dw, 0], [0, -r * 0.3]].reverse(), 0.05, 0, { mode: 3 }));
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * pitch; if (Math.abs(x) > hw - r || off(fi, x)) continue; const sm = F.smax(x); if (sm < 0.012) continue; const ns = Math.max(2, Math.ceil(sm * (fine ? 13 : 8))), pts = []; for (let j = 0; j <= ns; j++) pts.push(F.P(x, (j / ns) * sm));
      k.put(tile, sweep(prof, pts, { mode: 0, open: true, id: i + fi * 211 }));
      const e0 = pts[0], d = V(e0.x - pts[1].x, 0, e0.z - pts[1].z).normalize(), z = d.clone().multiplyScalar(0.985).add(V(0, -0.17, 0)).normalize(), xx = V(0, 1, 0).cross(z).normalize(), yy = z.clone().cross(xx);
      k.inst(trim, `wadang|${r}`, wd, M4b(e0.clone().add(V(0, r * 0.12, 0)).addScaledVector(d, 0.02), xx, yy, z));
      const x2 = x + pitch / 2; if (Math.abs(x2) < hw - r * 0.8) { const e = F.P(x2, 0), e1 = F.P(x2, 0.03), dd = V(e.x - e1.x, 0, e.z - e1.z).normalize(), xa = UP.clone().cross(dd).normalize(); k.inst(trim, `dishui|${r}`, ds, M4b(e.addScaledVector(dd, 0.03).add(V(0, r * 0.1, 0)), xa, UP, dd)); }
    }
    // 椽与飞子：两层出檐，近角处放射如扇
    if (!rafter) return;
    const rs = pitch * 0.86, rn = Math.floor((hw * 2) / rs), rr = pitch * 0.17, hin = F.half(si), Xc = Math.max(0, hin - (hw - hin) * 0.55);
    const raf = memo(`rafter|${rr}|${fine}`, () => { const g = new Geo(); g.add(lathe([[rr, -0.5], [rr, 0.49], [rr * 0.94, 0.5]], fine ? 7 : 5, { mode: 5 }), new THREE.Matrix4().makeRotationX(Math.PI / 2)); const c = g.v(0, 0, 0.5, 0, 0, 1, 0, 0, 1, 3, rr, rr); let p0; for (let j = 0; j <= 6; j++) { const a = (j / 6) * Math.PI * 2, q = g.v(Math.cos(a) * rr * 0.94, Math.sin(a) * rr * 0.94, 0.5, 0, 0, 1, Math.cos(a) * rr, Math.sin(a) * rr, 1, 3, rr, rr); if (j) g.t(c, p0, q); p0 = q; } return fixWinding(g); });
    const fei = memo(`fei|${rr}|${fine}`, () => { const g = new Geo().add(box(rr * 1.9, rr * 1.9, 1, fine ? rr * 0.18 : 0, 5)); for (let j = 0; j < g.count; j++) if (g.n[j * 3 + 2] > 0.9) g.b[j * 4 + 1] = 3; return g; });
    for (let i = 0; i < rn; i++) {
      const x0 = ((i + 0.5) / rn * 2 - 1) * hw * 0.985, a = Math.abs(x0), sg = Math.sign(x0) || 1; if (off(fi, x0)) continue; const xin = (s) => { const w = s / si, h = a <= Xc ? a : Xc + ((a - Xc) / (hw - Xc)) * (hin - Xc) ; return sg * (a + (h - a) * w); };
      const seg2 = (s0, s1, dn, key, g) => { const p = F.P(xin(s0), s0), q = F.P(xin(s1), s1); p.y -= dn; q.y -= dn; const z = p.clone().sub(q), l = z.length(); z.divideScalar(l); const xx = UP.clone().cross(z).normalize(), yy = z.clone().cross(xx); k.inst('paint', key, g, new THREE.Matrix4().makeBasis(xx, yy, z.multiplyScalar(l)).setPosition(p.add(q).multiplyScalar(0.5))); };
      seg2(0.012, si * 0.55, th + rr * 0.9, `fei|${rr}`, fei); seg2(si * 0.30, si * 1.02, th + rr * 2.7, `rafter|${rr}`, raf);
    }
  });
  // —— 角梁：自橑檐枋交点挑向翼角，梁头套金兽首，悬风铎
  if (detail && purlin && R.type !== 'poly') for (const sx of sides) for (const sz of [1, -1]) {
    const q = (s) => { const p = R.front(R.hx(s), s); p.x *= sx; p.z *= sz; p.y -= th + pitch * 0.5; return p; }, a = q(soff * 0.98), b = q(purlin.s * 0.5), c = q(0.015), t = pitch * 0.62;
    k.put('paint', sweep([[-t / 2, -t * 0.7], [t / 2, -t * 0.7], [t / 2, t * 0.6], [-t / 2, t * 0.6]], [a, a.clone().lerp(b, 0.5), b, c], { mode: 0, hs: [t / 2, t] }), null, { ao: 0.8 });
    const d = V(sx, 0.25, sz).normalize(); k.put('gold', box(t * 1.25, t * 1.6, t * 0.5, t * 0.12, 2), M4b(c.clone(), V(0, 1, 0).cross(d).normalize(), d.clone().cross(V(0, 1, 0).cross(d).normalize()), d));
    const h = pitch * 1.5; k.inst('gold', 'feng', () => lathe([[0.03, 0], [0.03, -0.35], [0.16, -0.38], [0.26, -0.5], [0.30, -0.8], [0.40, -1.0], [0.36, -1.0], [0.03, -0.5], [0.03, -1.15], [0.16, -1.2], [0.001, -1.4]], 14, { sharp: 70 }), M4(c.x - sx * t * 0.6, c.y - t * 0.6, c.z - sz * t * 0.6, 0, h));
  }
  // —— 脊
  const w = ridgeH * 0.62, hipPath = (sx, sz, s0, s1, n) => { const p = []; for (let i = 0; i <= n; i++) { const s = s0 + ((s1 - s0) * i) / n, q = R.front(R.hx(s), s); q.x *= sx; q.z *= sz; p.push(q); } return p; };
  const hipRidge = (path, tail = true) => { // 端头再翘起一点
    const e = path[path.length - 1], d = e.clone().sub(path[path.length - 2]).normalize(); if (tail) { path.push(e.clone().addScaledVector(d, ridgeH * 0.45).add(V(0, ridgeH * 0.16, 0))); path.push(e.clone().addScaledVector(d, ridgeH * 0.8).add(V(0, ridgeH * 0.46, 0))); }
    const n = path.length; k.put(trim, sweep(ridgeProf(w * 0.8, ridgeH * 0.72, detail > 0), path, { mode: 2, scale: (u) => (tail && u > 0.86 ? 1 - (u - 0.86) * 3.6 : 1) }));
    if (tail && detail) { let L = 0; const q = V(); for (let i = 0; i < beasts; i++) { // 脊兽，一只跟一只
      const want = ridgeH * (0.9 + i * 0.95); L = 0; let j = n - 3; for (; j > 0; j--) { const l = path[j].distanceTo(path[j - 1]); if (L + l > want) { q.lerpVectors(path[j], path[j - 1], (want - L) / l); break; } L += l; } if (j <= 0) break;
      const z = path[j].clone().sub(path[j - 1]); z.y = 0; z.normalize(); const last = i === beasts - 1; k.inst('gold', last ? 'beastB' : 'beast', () => beast(fine), M4b(q.clone().add(V(0, ridgeH * 0.66, 0)), V(0, 1, 0).cross(z), UP, z).scale(V(1, 1, 1).multiplyScalar(ridgeH * (last ? 0.95 : 0.62)))); } }
  };
  if (R.type === 'poly') {
    for (let j = 0; j < R.N; j++) { const a = (j * 2 * Math.PI) / R.N, c = Math.cos(a), s = Math.sin(a), p = hipPath(1, 1, R.hz(1) > 0.01 ? 1 : 0.97, 0, 14).map((q) => V(q.x * c + q.z * s, q.y, -q.x * s + q.z * c)); hipRidge(p); }
    if (R.hz(1) > 0.01) { const r = R.hz(1) / Math.cos(Math.PI / R.N), c = Array.from({ length: R.N }, (_, j) => { const a = ((j + 0.5) * 2 * Math.PI) / R.N; return V(Math.sin(a) * r, R.y(1), Math.cos(a) * r); }); c.forEach((p, i) => k.put(trim, sweep(ridgeProf(w, ridgeH * 0.8, detail > 0), [p, c[(i + 1) % R.N]], { mode: 2 }))); }
    else if (finial) { const t = ridgeH * 1.0, y = R.y(1); k.put(trim, lathe([[t * 1.1, -t * 0.4], [t * 1.15, 0], [t * 0.75, t * 0.25], [t * 0.7, t * 0.4]], 24, { mode: 2 }), M4(0, y, 0)); k.put('gold', lathe([[t * 0.9, 0.35 * t], [t * 1.0, 0.5 * t], [t * 0.55, 0.72 * t], [t * 0.42, t], [t * 0.75, t * 1.3], [t * 0.86, t * 1.7], [t * 0.66, t * 2.15], [t * 0.3, t * 2.45], [t * 0.34, t * 2.6], [t * 0.16, t * 2.8], [t * 0.2, t * 3.0], [t * 0.05, t * 3.6], [0.001, t * 3.8]], 24, { sharp: 60 }), M4(0, y, 0)); }
  } else {
    const n = detail ? 16 : 8;
    for (const sx of sides) for (const sz of [1, -1]) {
      if (R.type === 'gable') { hipRidge(hipPath(sx, sz, R.sg, 0, n)); const p = []; for (let i = 0; i <= n; i++) { const s = 1 - (1 - R.sg) * (i / n), q = R.front(R.push - w * 0.6, Math.min(s, 0.999)); q.x *= sx; q.z *= sz; p.push(q); } hipRidge(p, false); }
      else hipRidge(hipPath(sx, sz, R.type === 'skirt' ? 1 : 0.985, 0, n));
    }
    const yt = R.y(1);
    if (R.type === 'skirt') { const a = R.hx(1), b = R.hz(1), c = [[a, b], [a, -b], [-a, -b], [-a, b]]; c.forEach((p, i) => { const q = c[(i + 1) % 4]; k.put(trim, sweep(ridgeProf(w, ridgeH * 0.8, detail > 0), [V(p[0], yt, p[1]), V(q[0], yt, q[1])], { mode: 2 })); }); }
    else {
      const rx = R.push - (R.type === 'gable' ? w * 0.4 : 0), p = []; for (let i = 0; i <= 20; i++) { const u = (i / 20) * 2 - 1; p.push(V(cut === undefined ? u * rx : cut + (rx - cut) * (i / 20), yt - ridgeH * 0.1 + Math.pow(Math.abs(u), 3) * ridgeH * 0.45, 0)); }
      k.put(trim, sweep(ridgeProf(w, ridgeH * 1.15, detail > 0), p, { mode: 2 }));
      if (chi) for (const sx of sides) k.put(detail ? 'gold' : trim, chiwen(detail), M4(sx * (rx - ridgeH * 0.35), yt + ridgeH * 0.25, 0, sx > 0 ? 0 : Math.PI, ridgeH * 2.7 * chi));
    }
    if (R.type === 'gable') { // 山花、博风板、悬鱼
      const pts = []; for (let i = 0; i <= 10; i++) { const s = R.sg + (1 - R.sg) * (i / 10); pts.push([R.hz(s), R.y(s) - th * 0.6]); } const poly = [...pts, ...pts.slice(0, -1).reverse().map(([a, b]) => [-a, b])];
      for (const sx of [1, -1]) {
        k.put('lac', prism(poly, 0.2, 0.02), new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(sx * (R.push - w * 2.1), 0, 0), { ao: 0.6 });
        for (const sz of [1, -1]) k.put('gold', sweep([[-0.06, -ridgeH * 0.62], [0.06, -ridgeH * 0.62], [0.06, 0.02], [-0.06, 0.02]], pts.map(([z, y]) => V(sx * (R.push - 0.05), y, sz * z)), { mode: 2 }));
        const t = ridgeH * 1.5; k.put('gold', memo('xuanyu', () => prism([[0, 0.1], [0.2, 0.0], [0.34, -0.22], [0.2, -0.38], [0.3, -0.6], [0.14, -0.8], [0, -1.05], [-0.14, -0.8], [-0.3, -0.6], [-0.2, -0.38], [-0.34, -0.22], [-0.2, 0.0]], 0.09, 0.03)), new THREE.Matrix4().makeRotationY(Math.PI / 2).scale(V(t, t, t)).setPosition(sx * (R.push + 0.03), yt - ridgeH * 0.9, 0));
        k.put(trim, sweep(ridgeProf(w * 0.8, ridgeH * 0.6), [V(sx * (R.push - w * 0.5), R.y(R.sg) - 0.02, R.hz(R.sg)), V(sx * (R.push - w * 0.5), R.y(R.sg) - 0.02, -R.hz(R.sg))], { mode: 2 }));
      }
    }
  }
  return R;
}
