// 建筑几何底层：倒角方体、棱柱、车削、扫掠、曲面网格、隐式曲面，以及把它们按材质合并/实例化的 Kit。
// 所有几何共用一套属性：position normal uv(米，以面心为原点) bake(x 遮蔽, y 纹样编号, z/w 面的半宽半高)，这样一个材质就能画很多种构件。
import * as THREE from 'three';
import { kitPart } from '../../../lib/kitbin.js';
import { mesh } from '../../../engine/mat.js';

export const M4 = (x = 0, y = 0, z = 0, ry = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(sx, sy, sz));
export const M4e = (p, e, s = 1) => new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...e)), typeof s === 'number' ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s));
/** 由局部轴 X/Y/Z 与原点组成的矩阵 */
export const M4b = (o, x, y, z) => new THREE.Matrix4().makeBasis(x, y, z).setPosition(o);

export class Geo {
  constructor() { this.p = []; this.n = []; this.u = []; this.b = []; this.i = []; }
  get count() { return this.p.length / 3; }
  v(x, y, z, nx, ny, nz, u = 0, v = 0, ao = 1, mode = 0, hx = 0, hy = 0) { this.p.push(x, y, z); this.n.push(nx, ny, nz); this.u.push(u, v); this.b.push(ao, mode, hx, hy); return this.p.length / 3 - 1; }
  q(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
  t(a, b, c) { this.i.push(a, b, c); }
  /** 合并另一份几何；o: { mode 改纹样, ao 乘遮蔽, hs 改半宽高 } */
  add(g, m, o = {}) {
    const k = this.count, e = m ? m.elements : null, flip = m ? m.determinant() < 0 : false, nm = m ? new THREE.Matrix3().getNormalMatrix(m).elements : null, ao = o.ao ?? 1;
    for (let j = 0, c = g.count; j < c; j++) {
      const x = g.p[j * 3], y = g.p[j * 3 + 1], z = g.p[j * 3 + 2], a = g.n[j * 3], b = g.n[j * 3 + 1], d = g.n[j * 3 + 2];
      if (e) {
        this.p.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]);
        const nx = nm[0] * a + nm[3] * b + nm[6] * d, ny = nm[1] * a + nm[4] * b + nm[7] * d, nz = nm[2] * a + nm[5] * b + nm[8] * d, l = Math.hypot(nx, ny, nz) || 1; this.n.push(nx / l, ny / l, nz / l);
      } else { this.p.push(x, y, z); this.n.push(a, b, d); }
      this.u.push(g.u[j * 2], g.u[j * 2 + 1]); this.b.push(g.b[j * 4] * ao, o.mode ?? g.b[j * 4 + 1], o.hs ? o.hs[0] : g.b[j * 4 + 2], o.hs ? o.hs[1] : g.b[j * 4 + 3]);
    }
    if (flip) for (let j = 0; j < g.i.length; j += 3) this.i.push(g.i[j] + k, g.i[j + 2] + k, g.i[j + 1] + k); else for (let j = 0; j < g.i.length; j++) this.i.push(g.i[j] + k);
    return this;
  }
  /** 逐顶点改遮蔽：f(x,y,z,nx,ny,nz) → 系数 */
  shade(f) { for (let j = 0, c = this.count; j < c; j++) this.b[j * 4] *= f(this.p[j * 3], this.p[j * 3 + 1], this.p[j * 3 + 2], this.n[j * 3], this.n[j * 3 + 1], this.n[j * 3 + 2]); return this; }
  setMode(m) { for (let j = 0; j < this.b.length; j += 4) this.b[j + 1] = m; return this; }
  build() {
    const g = new THREE.BufferGeometry(), c = this.count, N = this.n; for (let j = 0; j < N.length; j += 3) if (!(N[j] * N[j] + N[j + 1] * N[j + 1] + N[j + 2] * N[j + 2] > 0.1)) { N[j] = 0; N[j + 1] = 1; N[j + 2] = 0; if (globalThis.__archDbg) globalThis.__archDbg.push([this.p[j], this.p[j + 1], this.p[j + 2]]); } // 零法线会在着色器里变成 NaN 黑块
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(this.n), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(this.u), 2)); g.setAttribute('bake', new THREE.BufferAttribute(new Float32Array(this.b), 4));
    g.setIndex(new THREE.BufferAttribute(c > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1)); g.computeBoundingSphere(); return g;
  }
}

const cache = new Map();
/**
 * 同参数的小构件只算一次。第三个参数写 true 的是算起来很慢的（隐式曲面塑的龙头、兽头、宾客……）：成品已经烘进 assets/mesh/kit.bin，开机只要解压；
 * 改了这些形体或参数以后要重跑 node danaotiangong/tools/bake-kit.mjs，没烘过的键会当场现算，画面不会错，只是慢。
 */
export const memo = (key, f, slow = false) => { if (!cache.has(key)) { const g = (slow && !globalThis.__bakeKit && baked(key)) || f(); if (slow && globalThis.__bakeKit) globalThis.__bakeKit[key] = { p: g.p, n: g.n, u: g.u, b: g.b, i: g.i }; cache.set(key, g); } return cache.get(key); };
function baked(key) { const a = kitPart(key); return a && Object.assign(new Geo(), a); }

/** 倒角方体：宽 w(x) 高 h(y) 深 d(z)，倒角 b。面法线保持平直，倒角处法线过渡，于是边缘会吃到一线高光。 */
export function box(w, h, d, b = 0.02, mode = 0) {
  return memo(`box|${w.toFixed(3)}|${h.toFixed(3)}|${d.toFixed(3)}|${b.toFixed(3)}|${mode}`, () => {
    const g = new Geo(), H = [w / 2, h / 2, d / 2];
    if (b <= 0) { for (let a = 0; a < 3; a++) for (const s of [1, -1]) { const [ua, va] = a === 0 ? [2, 1] : a === 1 ? [0, 2] : [0, 1], q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => { const p = [0, 0, 0], n = [0, 0, 0]; p[a] = s * H[a]; p[ua] = x * H[ua]; p[va] = y * H[va]; n[a] = s; return g.v(...p, ...n, p[ua], p[va], 1, mode, H[ua], H[va]); }); g.q(...q); } return fixWinding(g); }
    b = Math.min(b, H[0] * 0.6, H[1] * 0.6, H[2] * 0.6);
    const id = {}; // 每个角点在三个面上各有一个顶点
    for (let a = 0; a < 3; a++) for (const s of [1, -1]) {
      const [ua, va] = a === 0 ? [2, 1] : a === 1 ? [0, 2] : [0, 1];
      for (const su of [-1, 1]) for (const sv of [-1, 1]) {
        const p = [0, 0, 0], n = [0, 0, 0]; p[a] = s * H[a]; p[ua] = su * (H[ua] - b); p[va] = sv * (H[va] - b); n[a] = s;
        const c = [0, 0, 0]; c[a] = s; c[ua] = su; c[va] = sv;
        id[a + '' + c] = g.v(...p, ...n, p[ua], p[va], 1, mode, H[ua], H[va]);
      }
    }
    const I = (a, x, y, z) => id[a + '' + [x, y, z]], face = (a, b2, c, d2) => { // 自动定向
      const P = (i) => new THREE.Vector3(g.p[i * 3], g.p[i * 3 + 1], g.p[i * 3 + 2]), N = new THREE.Vector3(g.n[a * 3] + g.n[c * 3], g.n[a * 3 + 1] + g.n[c * 3 + 1], g.n[a * 3 + 2] + g.n[c * 3 + 2]);
      const f = P(b2).sub(P(a)).cross(P(c).sub(P(a))); f.dot(N) >= 0 ? g.q(a, b2, c, d2) : g.q(a, d2, c, b2);
    };
    for (const s of [1, -1]) { face(I(0, s, -1, -1), I(0, s, 1, -1), I(0, s, 1, 1), I(0, s, -1, 1)); face(I(1, -1, s, -1), I(1, 1, s, -1), I(1, 1, s, 1), I(1, -1, s, 1)); face(I(2, -1, -1, s), I(2, 1, -1, s), I(2, 1, 1, s), I(2, -1, 1, s)); }
    for (const s of [1, -1]) for (const q of [1, -1]) {
      face(I(0, s, q, -1), I(0, s, q, 1), I(1, s, q, 1), I(1, s, q, -1)); face(I(0, s, -1, q), I(0, s, 1, q), I(2, s, 1, q), I(2, s, -1, q)); face(I(1, -1, s, q), I(1, 1, s, q), I(2, 1, s, q), I(2, -1, s, q));
      for (const r of [1, -1]) { const a = I(0, s, q, r), c = I(1, s, q, r), e = I(2, s, q, r); s * q * r > 0 ? g.t(a, c, e) : g.t(a, e, c); }
    }
    return g;
  });
}

const cross2 = (a, b) => a[0] * b[1] - a[1] * b[0];
/** 多边形轮廓（逆时针，xy 平面）沿 z 挤出 d，倒角 b。smoothDeg 以内的折角视为曲线，法线平滑。 */
export function prism(pts, d, b = 0.02, { mode = 0, smoothDeg = 40, capMode } = {}) {
  const g = new Geo(), n = pts.length; let area = 0; for (let i = 0; i < n; i++) area += cross2(pts[i], pts[(i + 1) % n]); if (area < 0) pts = pts.slice().reverse();
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hx = (x1 - x0) / 2, hy = (y1 - y0) / 2, E = [], L = []; let len = 0;
  for (let i = 0; i < n; i++) { const a = pts[i], c = pts[(i + 1) % n], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1e-6; E.push([dy / l, -dx / l]); L.push(len); len += l; }
  const inn = pts.map((p, i) => { const a = E[(i + n - 1) % n], c = E[i], mx = a[0] + c[0], my = a[1] + c[1], k = b / Math.max(0.35, 1 + a[0] * c[0] + a[1] * c[1]); return [p[0] - mx * k, p[1] - my * k]; });
  const cm = capMode ?? mode, F = inn.map((p) => g.v(p[0], p[1], d / 2, 0, 0, 1, p[0] - cx, p[1] - cy, 1, cm, hx, hy)), B = inn.map((p) => g.v(p[0], p[1], -d / 2, 0, 0, -1, p[0] - cx, p[1] - cy, 1, cm, hx, hy));
  for (const [a, c, e] of THREE.ShapeUtils.triangulateShape(inn.map((p) => new THREE.Vector2(...p)), [])) { g.t(F[a], F[c], F[e]); g.t(B[a], B[e], B[c]); }
  const cs = Math.cos((smoothDeg * Math.PI) / 180), N = (i, side) => { const a = E[(i + n - 1) % n], c = E[i]; if (a[0] * c[0] + a[1] * c[1] > cs) { const x = a[0] + c[0], y = a[1] + c[1], l = Math.hypot(x, y); return [x / l, y / l]; } return side ? c : a; };
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, na = N(i, 1), nc = N(j, 0), z = d / 2 - b, u0 = L[i] - len / 2, u1 = u0 + Math.hypot(pts[j][0] - pts[i][0], pts[j][1] - pts[i][1]);
    const a = g.v(...pts[i], z, ...na, 0, u0, z, 1, mode, len / 2, d / 2), c = g.v(...pts[j], z, ...nc, 0, u1, z, 1, mode, len / 2, d / 2), e = g.v(...pts[j], -z, ...nc, 0, u1, -z, 1, mode, len / 2, d / 2), f = g.v(...pts[i], -z, ...na, 0, u0, -z, 1, mode, len / 2, d / 2);
    g.q(a, f, e, c); if (b > 0) { g.q(a, c, F[j], F[i]); g.q(f, B[i], B[j], e); }
  }
  return fixWinding(g);
}

/** 车削：profile [[r,y],…] 自下而上，绕 y 轴。uv.x 为圈数 0..1 × rep，uv.y 为沿轮廓的米数。poly 边形时法线分面。 */
export function lathe(profile, seg = 24, { mode = 0, rep = 1, sharp = 50, facet = false, sx = 1, sz = 1, phase = 0 } = {}) {
  const g = new Geo(), n = profile.length, E = []; let len = 0; const L = [0];
  for (let i = 0; i < n - 1; i++) { const dx = profile[i + 1][0] - profile[i][0], dy = profile[i + 1][1] - profile[i][1], l = Math.hypot(dx, dy) || 1e-6; E.push([dy / l, -dx / l]); len += l; L.push(len); }
  const cs = Math.cos((sharp * Math.PI) / 180), avg = (a, b) => { const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  const row = (i, e) => { let nn = E[e]; const o = i === e ? E[e - 1] : E[e + 1]; if (o && o[0] * nn[0] + o[1] * nn[1] > cs) nn = avg(o, nn); return nn; };
  for (let e = 0; e < n - 1; e++) {
    const na = row(e, e), nb = row(e + 1, e);
    for (let j = 0; j < seg; j++) {
      const A = (j / seg) * Math.PI * 2 + phase, B = ((j + 1) / seg) * Math.PI * 2 + phase, mid = (A + B) / 2;
      if (facet || j === 0) var a0, b0;
      const vv = (r, y, nn, th, lv, uu) => { const t = facet ? mid : th; return g.v(Math.cos(th) * r * sx, y, Math.sin(th) * r * sz, Math.cos(t) * nn[0], nn[1], Math.sin(t) * nn[0], uu, lv, 1, mode, rep, len); };
      if (facet || j === 0) { a0 = vv(...profile[e], na, A, L[e], (j / seg) * rep); b0 = vv(...profile[e + 1], nb, A, L[e + 1], (j / seg) * rep); }
      const a1 = vv(...profile[e], na, B, L[e], ((j + 1) / seg) * rep), b1 = vv(...profile[e + 1], nb, B, L[e + 1], ((j + 1) / seg) * rep);
      g.q(a0, b0, b1, a1); a0 = a1; b0 = b1;
    }
  }
  return fixWinding(g);
}

/** 轮廓 prof（[侧向x, 向上y] 闭合或开放）沿路径 path（Vector3[]）扫掠；ups 为单个或逐点的“上”方向；scale(i/n) 缩放。uv: x 沿轮廓米, y 沿路径米 */
export function sweep(prof, path, { up = new THREE.Vector3(0, 1, 0), scale = () => 1, mode = 0, open = false, caps = true, ao = 1, hs, id = 0 } = {}) {
  const g = new Geo(), n = path.length, m = prof.length, T = new THREE.Vector3(), S = new THREE.Vector3(), Up = new THREE.Vector3(), P = new THREE.Vector3(), N = new THREE.Vector3();
  let lp = 0; const pl = [0]; for (let j = 1; j <= m; j++) { lp += Math.hypot(prof[j % m][0] - prof[j - 1][0], prof[j % m][1] - prof[j - 1][1]); pl.push(lp); }
  const pn = prof.map((p, j) => { const a = prof[open ? Math.max(0, j - 1) : (j + m - 1) % m], c = prof[open ? Math.min(m - 1, j + 1) : (j + 1) % m], x = c[1] - a[1], y = -(c[0] - a[0]), l = Math.hypot(x, y) || 1; return [x / l, y / l]; });
  let len = 0; const rows = []; const J = open ? m : m + 1;
  for (let i = 0; i < n; i++) {
    T.subVectors(path[Math.min(n - 1, i + 1)], path[Math.max(0, i - 1)]).normalize(); Up.copy(Array.isArray(up) ? up[i] : up); S.crossVectors(T, Up).normalize(); Up.crossVectors(S, T).normalize();
    if (i) len += path[i].distanceTo(path[i - 1]); const k = scale(i / (n - 1)), r = [];
    for (let j = 0; j < J; j++) { const p = prof[j % m], q = pn[j % m]; P.copy(path[i]).addScaledVector(S, p[0] * k).addScaledVector(Up, p[1] * k); N.copy(S).multiplyScalar(q[0]).addScaledVector(Up, q[1]); r.push(g.v(P.x, P.y, P.z, N.x, N.y, N.z, pl[j] - lp / 2, len, ao, mode, hs ? hs[0] : id, hs ? hs[1] : 0)); }
    rows.push(r);
  }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < J - 1; j++) g.q(rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j]);
  if (caps && !open) for (const [i, s] of [[0, -1], [n - 1, 1]]) { // 端面
    T.subVectors(path[Math.min(n - 1, i + 1)], path[Math.max(0, i - 1)]).normalize().multiplyScalar(s); const c = rows[i].slice(0, m).map((k) => g.v(g.p[k * 3], g.p[k * 3 + 1], g.p[k * 3 + 2], T.x, T.y, T.z, g.u[k * 2], g.u[k * 2 + 1], ao, mode, hs ? hs[0] : id, 0));
    for (const [a, b, d] of THREE.ShapeUtils.triangulateShape(prof.map((p) => new THREE.Vector2(...p)), [])) s > 0 ? g.t(c[a], c[b], c[d]) : g.t(c[a], c[d], c[b]);
  }
  return fixWinding(g);
}
/** 三角朝向与法线对齐（扫掠轮廓不必关心顺逆） */
function fixWinding(g) {
  const p = g.p, n = g.n, I = g.i;
  for (let k = 0; k < I.length; k += 3) {
    const a = I[k] * 3, b = I[k + 1] * 3, c = I[k + 2] * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
    if ((uy * vz - uz * vy) * (n[a] + n[b] + n[c]) + (uz * vx - ux * vz) * (n[a + 1] + n[b + 1] + n[c + 1]) + (ux * vy - uy * vx) * (n[a + 2] + n[b + 2] + n[c + 2]) < 0) { const t = I[k + 1]; I[k + 1] = I[k + 2]; I[k + 2] = t; }
  }
  return g;
}
export { fixWinding };

/** 参数曲面网格：f(i/nu, j/nv) → { p:Vector3, u:[], ao }，法线由差分求得；flip 反向 */
export function grid(nu, nv, f, { mode = 0, flip = false, hs = [0, 0] } = {}) {
  const g = new Geo(), P = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(f(i / nu, j / nv, i, j));
  const at = (i, j) => P[j * (nu + 1) + i].p, a = new THREE.Vector3(), b = new THREE.Vector3();
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    a.subVectors(at(Math.min(nu, i + 1), j), at(Math.max(0, i - 1), j)); b.subVectors(at(i, Math.min(nv, j + 1)), at(i, Math.max(0, j - 1)));
    if (b.lengthSq() < 1e-10) b.set(0, 1, 0); if (a.lengthSq() < 1e-10) a.set(1, 0, 0); a.cross(b); if (a.lengthSq() < 1e-12) a.set(0, 1, 0); a.normalize(); if (flip) a.negate();
    const q = P[j * (nu + 1) + i]; g.v(q.p.x, q.p.y, q.p.z, a.x, a.y, a.z, q.u[0], q.u[1], q.ao ?? 1, q.mode ?? mode, q.hs ? q.hs[0] : hs[0], q.hs ? q.hs[1] : hs[1]);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = j * (nu + 1) + i; flip ? g.q(k, k + nu + 1, k + nu + 2, k + 1) : g.q(k, k + 1, k + nu + 2, k + nu + 1); }
  return g;
}

/** 隐式曲面（naive surface nets）：f(x,y,z)<0 为实体。用来塑兽头、龙爪、卷云等有机形体。uv 取自 uvf(x,y,z)。 */
export function nets(f, lo, hi, cell, { mode = 0, aoR = 0, uvf } = {}) {
  const N = [0, 1, 2].map((a) => Math.ceil((hi[a] - lo[a]) / cell) + 1), [X, Y, Z] = N, F = new Float32Array(X * Y * Z), id = new Int32Array(X * Y * Z).fill(-1), g = new Geo();
  for (let z = 0, k = 0; z < Z; z++) for (let y = 0; y < Y; y++) for (let x = 0; x < X; x++, k++) F[k] = f(lo[0] + x * cell, lo[1] + y * cell, lo[2] + z * cell);
  const at = (x, y, z) => x + X * (y + Y * z), e = cell * 0.4;
  for (let z = 0; z < Z - 1; z++) for (let y = 0; y < Y - 1; y++) for (let x = 0; x < X - 1; x++) {
    const o = x + X * (y + Y * z), xy = X * Y, s = (F[o] < 0 ? 1 : 0) | (F[o + 1] < 0 ? 2 : 0) | (F[o + X] < 0 ? 4 : 0) | (F[o + X + 1] < 0 ? 8 : 0) | (F[o + xy] < 0 ? 16 : 0) | (F[o + xy + 1] < 0 ? 32 : 0) | (F[o + xy + X] < 0 ? 64 : 0) | (F[o + xy + X + 1] < 0 ? 128 : 0);
    if (s === 0 || s === 255) continue; // 先判有没有跨面，绝大多数格子到此为止
    let c = 0, px = 0, py = 0, pz = 0; const v = [F[o], F[o + 1], F[o + X], F[o + X + 1], F[o + xy], F[o + xy + 1], F[o + xy + X], F[o + xy + X + 1]];
    for (let a = 0; a < 8; a++) for (const b of [a | 1, a | 2, a | 4]) { if (b === a || (v[a] < 0) === (v[b] < 0)) continue; const t = v[a] / (v[a] - v[b]); px += (a & 1) + (((b & 1) - (a & 1)) * t); py += ((a >> 1) & 1) + ((((b >> 1) & 1) - ((a >> 1) & 1)) * t); pz += (a >> 2) + (((b >> 2) - (a >> 2)) * t); c++; }
    const wx = lo[0] + (x + px / c) * cell, wy = lo[1] + (y + py / c) * cell, wz = lo[2] + (z + pz / c) * cell;
    let nx = f(wx + e, wy, wz) - f(wx - e, wy, wz), ny = f(wx, wy + e, wz) - f(wx, wy - e, wz), nz = f(wx, wy, wz + e) - f(wx, wy, wz - e); const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    let ao = 1; if (aoR) { ao = 0; for (const h of [0.5, 1]) ao += Math.min(1, Math.max(0, f(wx + nx * aoR * h, wy + ny * aoR * h, wz + nz * aoR * h) / (aoR * h))) * 0.5; ao = 0.25 + 0.75 * ao; }
    const uv = uvf ? uvf(wx, wy, wz) : [wx, wy]; id[at(x, y, z)] = g.v(wx, wy, wz, nx, ny, nz, uv[0], uv[1], ao, mode);
  }
  for (let z = 1; z < Z - 1; z++) for (let y = 1; y < Y - 1; y++) for (let x = 1; x < X - 1; x++) {
    const a = F[at(x, y, z)] < 0;
    if (a !== F[at(x + 1, y, z)] < 0) { const q = [id[at(x, y - 1, z - 1)], id[at(x, y, z - 1)], id[at(x, y, z)], id[at(x, y - 1, z)]]; a ? g.q(...q) : g.q(q[0], q[3], q[2], q[1]); }
    if (a !== F[at(x, y + 1, z)] < 0) { const q = [id[at(x - 1, y, z - 1)], id[at(x - 1, y, z)], id[at(x, y, z)], id[at(x, y, z - 1)]]; a ? g.q(...q) : g.q(q[0], q[3], q[2], q[1]); }
    if (a !== F[at(x, y, z + 1)] < 0) { const q = [id[at(x - 1, y - 1, z)], id[at(x, y - 1, z)], id[at(x, y, z)], id[at(x - 1, y, z)]]; a ? g.q(...q) : g.q(q[0], q[3], q[2], q[1]); }
  }
  return g;
}
export const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
export const smax = (a, b, k) => -smin(-a, -b, k);
export const sdCap = (x, y, z, a, b, ra, rb = ra) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], h = Math.min(1, Math.max(0, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz || 1e-9))); return Math.hypot(px - bx * h, py - by * h, pz - bz * h) - (ra + (rb - ra) * h); };
export const sdEll = (x, y, z, c, r) => { const X = (x - c[0]) / r[0], Y = (y - c[1]) / r[1], Z = (z - c[2]) / r[2], k0 = Math.hypot(X, Y, Z), k1 = Math.hypot(X / r[0], Y / r[1], Z / r[2]) || 1e-6; return (k0 * (k0 - 1)) / k1; };

// 檐下和细碎小件不投影：它们本来就在大檐的阴影里，投了只是白费一遍三角形
const NOCAST = /wadang|dishui|beast|ding|fei|rafter|ring|band|mcloud|coffer|zpz|feng|chip|fang/;

/** 营造箱：把构件按材质合并，把重复构件实例化。用完 done() 得到 Group。 */
export class Kit {
  constructor(mats) { this.mats = mats; this.bags = new Map(); this.insts = new Map(); this.stack = [new THREE.Matrix4()]; }
  get top() { return this.stack[this.stack.length - 1]; }
  push(m) { this.stack.push(this.top.clone().multiply(m)); return this; }
  pop() { this.stack.pop(); return this; }
  /** 合并放置 */
  put(mat, g, m, o) { let b = this.bags.get(mat); if (!b) this.bags.set(mat, (b = new Geo())); b.add(g, m ? this.top.clone().multiply(m) : this.top, o); return this; }
  /** 实例放置：key 相同的共用一份几何 */
  inst(mat, key, g, m) { const id = mat + '|' + key; let e = this.insts.get(id); if (!e) this.insts.set(id, (e = { mat, g: typeof g === 'function' ? g() : g, m: [] })); e.m.push(this.top.clone().multiply(m)); return this; }
  done(name = 'arch') {
    const root = new THREE.Group(); root.name = name; root.userData.parts = {};
    const M = (id) => { const m = this.mats[id]; if (!m) throw new Error('没有材质 ' + id); return m; };
    for (const [id, b] of this.bags) { const x = mesh(b.build(), M(id), { name: id, receive: true, cast: !M(id).userData.noCast }); root.add(x); root.userData.parts[id] = x; }
    for (const [id, e] of this.insts) {
      if (e.m.length < 3) { const G = new Geo(); for (const m of e.m) G.add(e.g, m); root.add(mesh(G.build(), M(e.mat), { name: id, cast: !M(e.mat).userData.noCast })); continue; }
      const x = mesh(e.g.build(), M(e.mat), { count: e.m.length, name: id, cast: !M(e.mat).userData.noCast && !NOCAST.test(id) }); e.m.forEach((m, i) => x.setMatrixAt(i, m)); x.instanceMatrix.needsUpdate = true; x.computeBoundingSphere(); x.frustumCulled = true; root.add(x);
    }
    return root;
  }
}
