// SDF 雕刻库：图元 + 运算 → 表达式树 → 生成 JS 源码再 new Function。
// 求值分两步：mark(x,y,z,R) 在一个小块中心算一次，关掉半径 R 内不可能影响结果的分支；随后 f(x,y,z) 只算活着的分支。
// 单位一律是米，角度一律是度。Y 向上，角色面朝 +Z，角色左手在 +X。
const D2R = Math.PI / 180, INF = 1e9;
const num = (v) => { const s = String(+(+v).toPrecision(9)); return v < 0 ? `(${s})` : s; };
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, t) => a + (b - a) * t;
export const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const smin = (a, b, k) => { if (k <= 0) return a < b ? a : b; const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
export const v3 = {
  add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len: (a) => Math.hypot(a[0], a[1], a[2]), norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mix: (a, b, t) => a.map((x, i) => x + (b[i] - x) * t), dist: (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]),
};
/** 点关于 x=0 镜像 */
export const mx = (p) => [-p[0], ...p.slice(1)];

/** 欧拉角（度，先绕 Z 再 X 再 Y）→ 3×3 行主序旋转矩阵，作用于列向量 */
export function rotMat([ax = 0, ay = 0, az = 0]) {
  const a = ax * D2R, b = ay * D2R, c = az * D2R, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
  // R = Ry * Rx * Rz
  return [cb * cc + sb * sa * sc, -cb * sc + sb * sa * cc, sb * ca, ca * sc, ca * cc, -sa, -sb * cc + cb * sa * sc, sb * sc + cb * sa * cc, cb * ca];
}
/** 让局部 +Y 指向 dir（可选 +Z 尽量朝 front）的旋转矩阵 */
export function basis(dir, front = [0, 0, 1]) {
  const y = v3.norm(dir); let x = v3.cross(y, front); if (v3.len(x) < 1e-5) x = v3.cross(y, [1, 0, 0]); x = v3.norm(x); const z = v3.cross(x, y);
  return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
}
/** Catmull-Rom（向心）采样。pts 任意维；返回 n+1 个点（闭合时 n 个）。 */
export function spline(pts, n = 32, closed = false) {
  const m = pts.length, out = [], dim = pts[0].length; if (m === 2 && !closed) { for (let i = 0; i <= n; i++) out.push(pts[0].map((x, j) => lerp(x, pts[1][j], i / n))); return out; }
  const P = (i) => { if (closed) return pts[((i % m) + m) % m]; if (i < 0) return pts[0].map((x, j) => 2 * x - pts[1][j]); if (i >= m) return pts[m - 1].map((x, j) => 2 * x - pts[m - 2][j]); return pts[i]; };
  const segs = closed ? m : m - 1, cnt = closed ? n : n + 1, sp = Math.min(3, dim);
  for (let s = 0; s < cnt; s++) {
    const u = (s / n) * segs, i = Math.min(segs - 1, Math.floor(u)), t = u - i, p = [P(i - 1), P(i), P(i + 1), P(i + 2)];
    const dt = (a, b) => { let d = 0; for (let j = 0; j < sp; j++) d += (a[j] - b[j]) ** 2; return Math.max(1e-6, d ** 0.25); };
    const d0 = dt(p[0], p[1]), d1 = dt(p[1], p[2]), d2 = dt(p[2], p[3]);
    out.push(p[1].map((_, j) => {
      let m1 = (p[1][j] - p[0][j]) / d0 - (p[2][j] - p[0][j]) / (d0 + d1) + (p[2][j] - p[1][j]) / d1, m2 = (p[2][j] - p[1][j]) / d1 - (p[3][j] - p[1][j]) / (d1 + d2) + (p[3][j] - p[2][j]) / d2; m1 *= d1; m2 *= d1;
      const t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * p[1][j] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * p[2][j] + (t3 - t2) * m2;
    }));
  }
  return out;
}

// —— 代码生成器
class Gen {
  constructor(mark) { this.mark = mark; this.src = []; this.n = 0; this.K = []; this.kn = []; this.acts = 0; this.R = 'R'; this.shared = null; }
  e(s) { this.src.push(s); }
  v(expr) { const n = 'v' + this.n++; this.src.push(`const ${n}=${expr};`); return n; }
  l(expr) { const n = 'v' + this.n++; this.src.push(`let ${n}=${expr};`); return n; }
  act() { return this.acts++; }
  /** 引用一个运行时对象/函数；f 与 m 两份代码按出现次序共用同一批实例 */
  k(make) { const i = this.kn.length; if (this.shared) this.K.push(this.shared[i]); else this.K.push(make()); this.kn.push('K' + i); return 'K' + i; }
}
const smn = (a, b, k) => (k > 0 ? `smin(${a},${b},${num(k)})` : `(${a}<${b}?${a}:${b})`), smx = (a, b, k) => (k > 0 ? `(-smin(-(${a}),-(${b}),${num(k)}))` : `(${a}>${b}?${a}:${b})`);

const bbU = (a, b) => [a[0].map((x, i) => Math.min(x, b[0][i])), a[1].map((x, i) => Math.max(x, b[1][i]))];
const bbPad = (b, r) => [b[0].map((x) => x - r), b[1].map((x) => x + r)];
const bbMap = (b, f) => { const lo = [INF, INF, INF], hi = [-INF, -INF, -INF]; for (let i = 0; i < 8; i++) { const p = f([b[i & 1][0], b[(i >> 1) & 1][1], b[(i >> 2) & 1][2]]); for (let j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], p[j]); hi[j] = Math.max(hi[j], p[j]); } } return [lo, hi]; };

export class SDF {
  /** gen(g,x,y,z)→距离的变量名；bb：包围盒 [min,max] */
  constructor(gen, bb, hasFn = false) { this.gen = gen; this.bb = bb; this.hasFn = hasFn; }
  // —— 变换
  at(x, y, z) { const p = Array.isArray(x) ? x : [x, y, z]; return new SDF((g, a, b, c) => this.gen(g, g.v(`${a}-${num(p[0])}`), g.v(`${b}-${num(p[1])}`), g.v(`${c}-${num(p[2])}`)), [v3.add(this.bb[0], p), v3.add(this.bb[1], p)], this.hasFn); }
  /** 绕原点旋转：rot(x,y,z) 度，或传 3×3 矩阵 */
  rot(x = 0, y = 0, z = 0) { const m = Array.isArray(x) && x.length === 9 ? x : rotMat(Array.isArray(x) ? x : [x, y, z]); return new SDF((g, a, b, c) => { const q = [0, 1, 2].map((i) => g.v(`${num(m[i])}*${a}+${num(m[3 + i])}*${b}+${num(m[6 + i])}*${c}`)); return this.gen(g, ...q); }, bbMap(this.bb, (p) => [0, 1, 2].map((i) => m[i * 3] * p[0] + m[i * 3 + 1] * p[1] + m[i * 3 + 2] * p[2])), this.hasFn); }
  /** 等比缩放传数字；传数组为非等比（距离按最小轴近似，别超过 3:1） */
  scale(s) { const a = Array.isArray(s) ? s : [s, s, s], m = Math.min(...a.map(Math.abs)); return new SDF((g, x, y, z) => { const R0 = g.R; g.R = g.mark ? g.v(`${R0}/${num(m)}`) : R0; const d = this.gen(g, g.v(`${x}/${num(a[0])}`), g.v(`${y}/${num(a[1])}`), g.v(`${z}/${num(a[2])}`)); g.R = R0; return g.v(`${d}*${num(m)}`); }, bbMap(this.bb, (p) => p.map((v, i) => v * a[i])), this.hasFn); }
  /** 关于 x=0 镜像。k>0：两半平滑缝合（形体跨过中线时用）；k=0：直接折叠，最快（形体完全在一侧时用） */
  mirrorX(k = 0) { const bb = bbU(this.bb, bbMap(this.bb, (p) => [-p[0], p[1], p[2]])); if (k > 0) return union(k, this, new SDF((g, x, y, z) => this.gen(g, g.v(`-${x}`), y, z), bbMap(this.bb, (p) => [-p[0], p[1], p[2]]), this.hasFn)); return new SDF((g, x, y, z) => this.gen(g, g.v(`${x}<0?-${x}:${x}`), y, z), bb, this.hasFn); }
  // —— 布尔
  add(b, k = 0) { return union(k, this, b); }
  union(b, k = 0) { return union(k, this, b); }
  sub(b, k = 0) { return new SDF((g, x, y, z) => { const a = this.gen(g, x, y, z), d = g.l(a), i = g.act(); if (g.mark) { const o = g.l('1e9'); g.e(`if(A[${i}]){`); const c = b.gen(g, x, y, z); g.e(`${o}=${c};}A[${i}]=(-${o}>${a}-${num(k)}-2*${g.R})?A[${i}]:0;${d}=${smx(a, '-' + o, k)};`); } else { g.e(`if(A[${i}]){`); const c = b.gen(g, x, y, z); g.e(`${d}=${smx(a, '-' + c, k)};}`); } return d; }, this.bb, this.hasFn || b.hasFn); }
  inter(b, k = 0) { const bb = [this.bb[0].map((v, i) => Math.max(v, b.bb[0][i])), this.bb[1].map((v, i) => Math.min(v, b.bb[1][i]))]; return new SDF((g, x, y, z) => { const i = g.act(), j = g.act(), d = g.l('-1e9'); if (g.mark) { const p = g.l('-1e9'), q = g.l('-1e9'); g.e(`if(A[${i}]){`); g.e(`${p}=${this.gen(g, x, y, z)};}`); g.e(`if(A[${j}]){`); g.e(`${q}=${b.gen(g, x, y, z)};}`); g.e(`A[${i}]=${p}>${q}-${num(k)}-2*${g.R}?A[${i}]:0;A[${j}]=${q}>${p}-${num(k)}-2*${g.R}?A[${j}]:0;${d}=${smx(p, q, k)};`); } else { g.e(`if(A[${i}]){`); const a = this.gen(g, x, y, z); g.e(`${d}=${a};}if(A[${j}]){`); const c = b.gen(g, x, y, z); g.e(`${d}=${smx(d, c, k)};}`); } return d; }, bb, this.hasFn || b.hasFn); }
  /** 只在 region 形体内部、边缘 w 米过渡的范围里，把自己换成 other（两者应相近） */
  mixIn(other, region, w = 0.01) { return new SDF((g, x, y, z) => { const a = this.gen(g, x, y, z), b = other.gen(g, x, y, z), r = region.gen(g, x, y, z), t = g.v(`sst(${num(w)},${num(-w)},${r})`); return g.v(`${a}+(${b}-${a})*${t}`); }, bbU(this.bb, other.bb), this.hasFn || other.hasFn || region.hasFn); }
  // —— 表面修饰
  /** 整体外扩 r 米（负数内缩）；凸棱变圆 */
  round(r) { return new SDF((g, x, y, z) => g.v(`${this.gen(g, x, y, z)}-${num(r)}`), bbPad(this.bb, Math.max(0, r)), this.hasFn); }
  /** 抽壳：保留外表面、向内厚 t 米；out=true 时向外长厚度 */
  shell(t, out = false) { return new SDF((g, x, y, z) => { const d = this.gen(g, x, y, z); return out ? g.v(`Math.max(${d}-${num(t)},-${d})`) : g.v(`Math.max(${d},-${d}-${num(t)})`); }, out ? bbPad(this.bb, t) : this.bb, this.hasFn); }
  /** 位移：fn(x,y,z)→米，正数向外鼓。amp：最大振幅（用来放大包围盒与剔除余量，务必给够） */
  displace(fn, amp = 0.01) { return new SDF((g, x, y, z) => { const d = this.gen(g, x, y, z), f = g.k(() => fn); return g.v(`${d}-${f}(${x},${y},${z})`); }, bbPad(this.bb, amp), true); }
  /** 任意空间扭曲：fn(p)→p'（原地改 p[0..2]），pad 为包围盒余量 */
  warp(fn, pad = 0.02) { return new SDF((g, x, y, z) => { const f = g.k(() => fn), o = g.k(() => new Float64Array(3)); g.e(`${o}[0]=${x};${o}[1]=${y};${o}[2]=${z};${f}(${o});`); return this.gen(g, g.v(`${o}[0]`), g.v(`${o}[1]`), g.v(`${o}[2]`)); }, bbPad(this.bb, pad), true); }
  /** 绕 Y 轴拧：每米 deg 度 */
  twist(deg) { const k = deg * D2R; const r = Math.max(...this.bb.flatMap((p) => [Math.abs(p[0]), Math.abs(p[2])])) * 1.42; return new SDF((g, x, y, z) => { const c = g.v(`Math.cos(${num(k)}*${y})`), s = g.v(`Math.sin(${num(k)}*${y})`); return this.gen(g, g.v(`${c}*${x}-${s}*${z}`), y, g.v(`${s}*${x}+${c}*${z}`)); }, [[-r, this.bb[0][1], -r], [r, this.bb[1][1], r]], this.hasFn); }
  /** 沿 Y 弯向 +Z：曲率半径 r 米（y=0 处不动） */
  bend(r) { const k = 1 / r, b = this.bb, h = Math.max(Math.abs(b[0][1]), Math.abs(b[1][1])); return new SDF((g, x, y, z) => { const c = g.v(`${num(r)}-${z}`), a = g.v(`Math.atan2(${y},${c})`), l = g.v(`Math.hypot(${y},${c})`); return this.gen(g, x, g.v(`${a}*${num(r)}`), g.v(`${num(r)}-${l}`)); }, bbPad(b, h * h * Math.abs(k) * 0.7), this.hasFn); }
  /** 泥刀：在 pos 处按椭球范围 [rx,ry,rz] 平滑地鼓起 amp 米（负数压下去）。做颧骨、眼窝、鼻翼最顺手。rot 可选（度） */
  push(pos, rad, amp, rot) { const r = Array.isArray(rad) ? rad : [rad, rad, rad], m = rot ? rotMat(rot) : null; return new SDF((g, x, y, z) => { const d = this.gen(g, x, y, z); let q = [g.v(`${x}-${num(pos[0])}`), g.v(`${y}-${num(pos[1])}`), g.v(`${z}-${num(pos[2])}`)]; if (m) q = [0, 1, 2].map((i) => g.v(`${num(m[i])}*${q[0]}+${num(m[3 + i])}*${q[1]}+${num(m[6 + i])}*${q[2]}`)); const s = g.v(q.map((v, i) => `${v}*${v}*${num(1 / (r[i] * r[i]))}`).join('+')); return g.v(`${s}<1?${d}-${num(amp)}*(1-${s})*(1-${s})*(1-${s}):${d}`); }, bbPad(this.bb, Math.max(0, amp)), this.hasFn); }
  /** 左右对称的泥刀 */
  push2(pos, rad, amp, rot) { return this.push(pos, rad, amp, rot).push(mx(pos), rad, amp, rot ? [rot[0], -rot[1], -rot[2]] : undefined); }
  /** 刻线/起棱：沿 pts 折线（样条）按半宽 w 压下 amp<0 或隆起 amp>0。sharp=true 中心是 V 形尖沟，否则圆沟。两端自动收细（taper 占全长比例，0 不收）。pts 只要大致在表面附近即可，会自动吸附（snap:false 关闭） */
  stroke(pts, w, amp, { sharp = false, seg, taper = 0.25, snap = true } = {}) { if (snap) pts = spline(pts, Math.max(4, (pts.length - 1) * 3)).map((p) => this.snap(p)); const S = () => new Stroke(pts, w, amp, sharp, seg || Math.max(8, (pts.length - 1) * 8), taper); return new SDF((g, x, y, z) => { const d = this.gen(g, x, y, z), s = g.k(S), i = g.act(); if (g.mark) { g.e(`A[${i}]=A[${i}]?${s}.mark(${x},${y},${z},${g.R}):0;`); return g.v(`A[${i}]?${d}-${s}.ev(${x},${y},${z}):${d}`); } return g.v(`A[${i}]?${d}-${s}.ev(${x},${y},${z}):${d}`); }, bbPad(this.bb, Math.max(0, amp)), this.hasFn); }
  stroke2(pts, w, amp, o) { return this.stroke(pts, w, amp, o).stroke(pts.map(mx), w, amp, o); }
  /** 覆盖自动包围盒 */
  bounds(lo, hi) { return new SDF(this.gen, [lo, hi], this.hasFn); }

  compile() { return this._c || (this._c = compile(this)); }
  /** 单点求值（慢速通道，全部分支都算） */
  d(p) { const c = this.compile(); c.all(); return c.f(p[0], p[1], p[2]); }
  /** 从 p 沿 dir 射线，找表面（从外往里）；找不到返回 null。用来把东西贴到脸上、身上 */
  hit(p, dir, max = 1) { const c = this.compile(); c.all(); const n = v3.norm(dir); let t = 0; for (let i = 0; i < 200 && t < max; i++) { const d = c.f(p[0] + n[0] * t, p[1] + n[1] * t, p[2] + n[2] * t); if (d < 5e-5) return [p[0] + n[0] * t, p[1] + n[1] * t, p[2] + n[2] * t]; t += Math.max(d * 0.8, 5e-5); } return null; }
  /** 把点吸附到表面（牛顿），再沿法线抬起 lift 米 */
  snap(p, lift = 0) { const c = this.compile(); c.all(); let q = [...p]; for (let i = 0; i < 12; i++) { const d = c.f(...q) - lift, n = this.normal(q); q = v3.add(q, n, -d * 0.9); } return q; }
  normal(p, e = 5e-4) { const c = this.compile(); c.all(); const [x, y, z] = p, f = c.f; return v3.norm([f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)]); }
  /** 变成遮罩函数：形体内为 1，向外 soft 米渐变到 0 */
  mask(soft = 0.01, inset = 0) { return (x, y, z) => { const c = this.compile(); c.all(); return 1 - sstep(-inset, soft - inset, c.f(x, y, z)); }; }
}

function compile(node) {
  const gm = new Gen(true), rm = node.gen(gm, 'x', 'y', 'z'), gf = new Gen(false); gf.shared = gm.K; const rf = node.gen(gf, 'x', 'y', 'z');
  if (gf.acts !== gm.acts || gf.kn.length !== gm.kn.length) throw new Error('SDF 代码生成不一致');
  const A = new Uint8Array(gm.acts + 1).fill(1), names = gm.kn, SM = `const sst=(a,b,x)=>{let t=(x-a)/(b-a);t=t<0?0:t>1?1:t;return t*t*(3-2*t);};const smin=(a,b,k)=>{const q=a<b?b-a:a-b,m=a<b?a:b;if(q>=k)return m;const h=k-q;return m-h*h/(4*k);};`;
  const f = new Function('A', ...names, `${SM}return function f(x,y,z){${gf.src.join('\n')}\nreturn ${rf};}`)(A, ...gm.K);
  const mk = new Function('A', ...names, `${SM}return function mark(x,y,z,R){${gm.src.join('\n')}\nreturn ${rm};}`)(A, ...gm.K);
  // 剔除状态分层：第 l 层从第 l-1 层继续收窄，成网时按 64→16→4 格逐级细分，越细活着的分支越少
  const objs = gm.K.filter((k) => k instanceof Segs), save = [0, 1, 2, 3, 4].map(() => new Uint8Array(A.length).fill(1));
  const markL = (l, x, y, z, r) => { A.set(save[l - 1]); for (let i = 0; i < objs.length; i++) objs[i].level(l); const d = mk(x, y, z, r * 1.2); save[l].set(A); return d; };
  const mark = (x, y, z, r) => markL(1, x, y, z, r), all = () => { A.fill(1); for (const o of objs) o.reset(); };
  all(); return { f, mark, markL, all, code: gf.src.join('\n') + rf + gm.K.map((k) => (k.sig ? k.sig() : '')).join('|'), acts: gm.acts };
}

/** 任意多个形体合并：union(k, a, b, c…)；k 平滑半径（米），0 为硬接 */
export function union(k, ...list) {
  if (k instanceof SDF) { list.unshift(k); k = 0; } list = list.flat().filter(Boolean); if (list.length === 1) return list[0];
  return new SDF((g, x, y, z) => {
    const ids = list.map(() => g.act()), d = g.l('1e9');
    if (g.mark) { const v = list.map((s, i) => { const o = g.l('1e9'); g.e(`if(A[${ids[i]}]){`); g.e(`${o}=${s.gen(g, x, y, z)};}`); return o; }); const m = g.v(`Math.min(${v.join(',')})+${num(k)}+2*${g.R}`); v.forEach((c, i) => g.e(`A[${ids[i]}]=${c}<=${m}?A[${ids[i]}]:0;${d}=${smn(d, c, k)};`)); } else list.forEach((s, i) => { g.e(`if(A[${ids[i]}]){`); const c = s.gen(g, x, y, z); g.e(`${d}=${smn(d, c, k)};}`); });
    return d;
  }, list.map((s) => s.bb).reduce(bbU), list.some((s) => s.hasFn));
}
export const sub = (a, b, k = 0) => a.sub(b, k), inter = (a, b, k = 0) => a.inter(b, k);
export const mirrorX = (a, k) => a.mirrorX(k);

// —— 解析图元（中心在原点；多数支持直接给位置）
const place = (s, p, r) => { if (r) s = s.rot(...r); if (p) s = s.at(p); return s; };
export const sphere = (r, p) => place(new SDF((g, x, y, z) => g.v(`Math.sqrt(${x}*${x}+${y}*${y}+${z}*${z})-${num(r)}`), [[-r, -r, -r], [r, r, r]]), p);
/** ellipsoid([rx,ry,rz], 位置?, 旋转度?) */
export const ellipsoid = (r, p, rot) => place(new SDF((g, x, y, z) => { const a = g.v(`Math.sqrt(${x}*${x}*${num(1 / r[0] ** 2)}+${y}*${y}*${num(1 / r[1] ** 2)}+${z}*${z}*${num(1 / r[2] ** 2)})`), b = g.v(`Math.sqrt(${x}*${x}*${num(1 / r[0] ** 4)}+${y}*${y}*${num(1 / r[1] ** 4)}+${z}*${z}*${num(1 / r[2] ** 4)})`); return g.v(`${b}>1e-9?${a}*(${a}-1)/${b}:-${num(Math.min(...r))}`); }, [r.map((v) => -v), [...r]]), p, rot);
/** box([宽,高,深], 圆角半径, 位置?, 旋转度?) 全尺寸 */
export const box = (s, r = 0, p, rot) => { const h = s.map((v) => v / 2 - r); return place(new SDF((g, x, y, z) => { const q = [x, y, z].map((v, i) => g.v(`Math.abs(${v})-${num(h[i])}`)); const m = q.map((v) => g.v(`${v}>0?${v}:0`)); return g.v(`Math.sqrt(${m.map((v) => `${v}*${v}`).join('+')})+Math.min(Math.max(${q.join(',')}),0)-${num(r)}`); }, [s.map((v) => -v / 2), s.map((v) => v / 2)]), p, rot); };
/** 圆头胶囊：a、b 两端点，ra、rb 两端半径（可不同） */
export const capsule = (a, b, ra, rb = ra) => {
  const d = v3.sub(b, a), l2 = v3.dot(d, d) || 1e-12;
  return new SDF((g, x, y, z) => { const p = [x, y, z].map((v, i) => g.v(`${v}-${num(a[i])}`)); const t = g.v(`Math.min(1,Math.max(0,(${p.map((v, i) => `${v}*${num(d[i])}`).join('+')})*${num(1 / l2)}))`); const q = p.map((v, i) => g.v(`${v}-${t}*${num(d[i])}`)); return g.v(`Math.sqrt(${q.map((v) => `${v}*${v}`).join('+')})-(${num(ra)}+${t}*${num(rb - ra)})`); }, bbU(bbPad([a, a], ra), bbPad([b, b], rb)));
};
/** 圆环，平躺在 XZ 平面 */
export const torus = (R, r, p, rot) => place(new SDF((g, x, y, z) => { const q = g.v(`Math.sqrt(${x}*${x}+${z}*${z})-${num(R)}`); return g.v(`Math.sqrt(${q}*${q}+${y}*${y})-${num(r)}`); }, [[-R - r, -r, -R - r], [R + r, r, R + r]]), p, rot);
/** 圆柱/圆台，轴为 Y，中心在原点：底半径 r0、顶半径 r1、高 h、圆角 rd */
export const cone = (r0, r1, h, rd = 0, p, rot) => { const R = Math.max(r0, r1); return place(lathe([[0, -h / 2], [r0, -h / 2], [r1, h / 2], [0, h / 2]].map((q) => [Math.max(0, q[0] - (q[0] ? rd : 0)), q[1] - Math.sign(q[1]) * rd])).round(rd).bounds([-R, -h / 2, -R], [R, h / 2, R]), p, rot); };
export const cylinder = (r, h, rd = 0, p, rot) => place(new SDF((g, x, y, z) => { const a = g.v(`Math.sqrt(${x}*${x}+${z}*${z})-${num(r - rd)}`), b = g.v(`Math.abs(${y})-${num(h / 2 - rd)}`), c = g.v(`${a}>0?${a}:0`), e = g.v(`${b}>0?${b}:0`); return g.v(`Math.sqrt(${c}*${c}+${e}*${e})+Math.min(Math.max(${a},${b}),0)-${num(rd)}`); }, [[-r, -h / 2, -r], [r, h / 2, r]]), p, rot);
/** 半空间：保留 n·p < h 的一侧。只用来 inter/sub，不能单独成网 */
export const plane = (n, h = 0) => { const m = v3.norm(n); return new SDF((g, x, y, z) => g.v(`${x}*${num(m[0])}+${y}*${num(m[1])}+${z}*${num(m[2])}-${num(h)}`), [[-INF, -INF, -INF], [INF, INF, INF]]); };

// —— 运行时图元：带自己的分段剔除
class Segs {
  /** n 段的分层活动表 */
  init(n) { this.n = n; this.L = [0, 1, 2, 3, 4].map(() => new Int32Array(n).map((_, i) => i)); this.C = [n, n, n, n, n]; this.reset(); }
  reset() { this.on = this.L[0]; this.cnt = this.n; this.pr = this.L[0]; this.pc = this.n; this.lv = 0; }
  level(l) { this.pr = this.L[l - 1]; this.pc = this.C[l - 1]; this.on = this.L[l]; this.cnt = this.pc; this.lv = l; if (l === 1) this.pc = this.n; }
}
class Tube extends Segs {
  constructor(P, R, U) { super(); this.P = P; this.R = R; this.U = U; const n = P.length - 1; this.init(n); this.p = new Float64Array(P.flat()); this.ru = new Float64Array(R.map((r) => r[0])); this.rv = new Float64Array(R.map((r) => r[1])); this.u = U ? new Float64Array(U.flat()) : null; this.lo = new Float64Array(n); }
  sig() { return [...this.p, ...this.ru, ...this.rv, ...(this.u || [])].map((v) => v.toPrecision(6)).join(','); }
  seg(i, x, y, z) { const p = this.p, a = i * 3, dx = p[a + 3] - p[a], dy = p[a + 4] - p[a + 1], dz = p[a + 5] - p[a + 2]; let t = ((x - p[a]) * dx + (y - p[a + 1]) * dy + (z - p[a + 2]) * dz) / (dx * dx + dy * dy + dz * dz + 1e-18); return t < 0 ? 0 : t > 1 ? 1 : t; }
  mark(x, y, z, R) {
    const p = this.p, pr = this.pr, pc = this.pc; let best = INF; R *= 0.85;
    for (let k = 0; k < pc; k++) { const i = pr[k], t = this.seg(i, x, y, z), a = i * 3, qx = x - p[a] - t * (p[a + 3] - p[a]), qy = y - p[a + 1] - t * (p[a + 4] - p[a + 1]), qz = z - p[a + 2] - t * (p[a + 5] - p[a + 2]), l = Math.sqrt(qx * qx + qy * qy + qz * qz); const rM = Math.max(this.ru[i], this.ru[i + 1], this.rv[i], this.rv[i + 1]), rm = Math.min(this.ru[i], this.ru[i + 1], this.rv[i], this.rv[i + 1]); this.lo[i] = l - rM; if (l - rm < best) best = l - rm; }
    let c = 0; for (let k = 0; k < pc; k++) { const i = pr[k]; if (this.lo[i] <= best + 2 * R) this.on[c++] = i; } this.cnt = this.C[this.lv] = c;
  }
  ev(x, y, z) {
    const p = this.p, u = this.u, on = this.on, cnt = this.cnt, R0 = this.ru; let best = INF;
    if (!u) { for (let k = 0; k < cnt; k++) { const i = on[k], a = i * 3, ax = p[a], ay = p[a + 1], az = p[a + 2], dx = p[a + 3] - ax, dy = p[a + 4] - ay, dz = p[a + 5] - az, px = x - ax, py = y - ay, pz = z - az; let t = (px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz + 1e-18); t = t < 0 ? 0 : t > 1 ? 1 : t; const qx = px - t * dx, qy = py - t * dy, qz = pz - t * dz, d = Math.sqrt(qx * qx + qy * qy + qz * qz) - R0[i] - t * (R0[i + 1] - R0[i]); if (d < best) best = d; } return best; }
    for (let k = 0; k < this.cnt; k++) {
      const i = this.on[k], a = i * 3, dx = p[a + 3] - p[a], dy = p[a + 4] - p[a + 1], dz = p[a + 5] - p[a + 2], L2 = dx * dx + dy * dy + dz * dz + 1e-18; let t = ((x - p[a]) * dx + (y - p[a + 1]) * dy + (z - p[a + 2]) * dz) / L2; const ts = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = x - p[a] - ts * dx, qy = y - p[a + 1] - ts * dy, qz = z - p[a + 2] - ts * dz, ru = this.ru[i] + ts * (this.ru[i + 1] - this.ru[i]); let d;
      if (!u) d = Math.sqrt(qx * qx + qy * qy + qz * qz) - ru;
      else {
        const rv = this.rv[i] + ts * (this.rv[i + 1] - this.rv[i]), ux = u[a] + ts * (u[a + 3] - u[a]), uy = u[a + 1] + ts * (u[a + 4] - u[a + 1]), uz = u[a + 2] + ts * (u[a + 5] - u[a + 2]), il = 1 / Math.sqrt(ux * ux + uy * uy + uz * uz + 1e-18), L = Math.sqrt(L2);
        const cu = (qx * ux + qy * uy + qz * uz) * il, cw = (qx * dx + qy * dy + qz * dz) / L; let cv2 = qx * qx + qy * qy + qz * qz - cu * cu - cw * cw; if (cv2 < 0) cv2 = 0; const rw = ru < rv ? ru : rv, iu = 1 / (ru * ru), iv = 1 / (rv * rv), iw = 1 / (rw * rw), a0 = cu * cu * iu, a1 = cv2 * iv, a2 = cw * cw * iw, k0 = Math.sqrt(a0 + a1 + a2), k1 = Math.sqrt(a0 * iu + a1 * iv + a2 * iw); d = k1 > 1e-9 ? (k0 * (k0 - 1)) / k1 : -rw;
      }
      if (d < best) best = d;
    }
    return best;
  }
}
/** 沿样条的平行移动标架：返回 { P, T, U, V }，U 是“宽”方向，roll 为每点附加旋转（度） */
export function frames(pts, seg, { up = [0, 1, 0], roll = 0, closed = false } = {}) {
  const P = spline(pts.map((p) => p.slice(0, 3)), seg, closed); if (closed) P.push([...P[0]]); const n = P.length, T = P.map((_, i) => v3.norm(v3.sub(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)])));
  let u = v3.cross(T[0], up); if (v3.len(u) < 1e-3) u = v3.cross(T[0], [1, 0, 0]); u = v3.norm(u); const U = [], V = [], rs = Array.isArray(roll) ? spline(roll.map((r) => [r]), n - 1).map((q) => q[0]) : null;
  for (let i = 0; i < n; i++) { u = v3.norm(v3.add(u, T[i], -v3.dot(u, T[i]))); const v = v3.cross(T[i], u), a = (rs ? rs[i] : roll) * D2R, c = Math.cos(a), s = Math.sin(a); U.push(v3.add(v3.mul(u, c), v, s)); V.push(v3.add(v3.mul(v, c), u, -s)); }
  return { P, T, U, V };
}
/**
 * 沿样条的变径管（圆头）。pts 控制点；radii 数字、数组(沿长度插值)，元素可为 [宽半径, 厚半径] 即压扁。
 * opts: seg 分段数, up 决定初始截面朝向（宽方向 = 切线×up）, roll 截面旋转(度，数字或沿长度数组), flat 厚/宽比（对数字半径生效）, closed
 */
export function tube(pts, radii, { seg, up, roll = 0, flat = 1, closed = false } = {}) {
  const n = seg || Math.max(8, (pts.length - 1 + (closed ? 1 : 0)) * 8), fr = frames(pts, n, { up, roll, closed }), RR = (Array.isArray(radii) ? radii : [radii, radii]).map((r) => (Array.isArray(r) ? r : [r, r * flat])), R = spline(RR.length < 2 ? [RR[0], RR[0]] : RR.map((r) => r), fr.P.length - 1).map((r) => r.map((v) => Math.max(1e-4, v))), el = R.some((r) => Math.abs(r[0] - r[1]) > 1e-6);
  const mk = () => new Tube(fr.P, R, el ? fr.U : null), bb = fr.P.map((p, i) => bbPad([p, p], Math.max(...R[i]))).reduce(bbU);
  return new SDF((g, x, y, z) => { const t = g.k(mk); if (g.mark) g.e(`${t}.mark(${x},${y},${z},${g.R});`); return g.v(`${t}.ev(${x},${y},${z})`); }, bb);
}
class Stroke extends Tube {
  constructor(pts, w, amp, sharp, seg, taper) { const P = spline(pts.map((p) => p.slice(0, 3)), seg), W = Array.isArray(w) ? spline(w.map((v) => [v]), P.length - 1).map((v) => v[0]) : null; super(P, P.map((_, i) => [W ? W[i] : w, 0]), null); this.w = W ? Math.max(...W) : w; this.amp = amp; this.sharp = sharp; this.tp = taper; }
  sig() { return super.sig() + [this.amp, this.sharp, this.tp].join(); }
  mark(x, y, z, R) { let c = 0; const p = this.p, pr = this.pr, pc = this.pc; for (let k = 0; k < pc; k++) { const i = pr[k], t = this.seg(i, x, y, z), a = i * 3, l = Math.hypot(x - p[a] - t * (p[a + 3] - p[a]), y - p[a + 1] - t * (p[a + 4] - p[a + 1]), z - p[a + 2] - t * (p[a + 5] - p[a + 2])); if (l < this.w + R) this.on[c++] = i; } this.cnt = this.C[this.lv] = c; return c > 0 ? 1 : 0; }
  ev(x, y, z) {
    const p = this.p; let b = INF, bt = 0, bw = 1; for (let k = 0; k < this.cnt; k++) { const i = this.on[k], a = i * 3, t = this.seg(i, x, y, z), qx = x - p[a] - t * (p[a + 3] - p[a]), qy = y - p[a + 1] - t * (p[a + 4] - p[a + 1]), qz = z - p[a + 2] - t * (p[a + 5] - p[a + 2]), l = qx * qx + qy * qy + qz * qz; if (l < b) { b = l; bt = (i + t) / this.n; bw = this.ru[i] + t * (this.ru[i + 1] - this.ru[i]); } }
    const r = Math.sqrt(b) / bw; if (r >= 1) return 0; const e = Math.min(1, Math.min(bt, 1 - bt) / this.tp + 0.0), k = this.tp > 0 ? e * (2 - e) : 1; return this.amp * k * (this.sharp ? (1 - Math.sqrt(r * r * 0.95 + 0.0025 * 9) + 0.15) * (1 - r) : (1 - r * r) * (1 - r * r));
  }
}
class Poly extends Segs {
  /** 二维闭合/开放折线的有符号距离（逆时针为内） */
  constructor(P, closed) { super(); this.closed = closed; let A = 0; const m = P.length; for (let i = 0; i < m; i++) { const a = P[i], b = P[(i + 1) % m]; A += a[0] * b[1] - b[0] * a[1]; } if (A < 0) P = [...P].reverse(); const n = closed ? m : m - 1; this.init(n); this.a = new Float64Array(n * 10); const N = []; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % m], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-9; N.push([(b[1] - a[1]) / l, -(b[0] - a[0]) / l]); } for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % m], p = closed || i > 0 ? N[(i - 1 + n) % n] : N[i], q = closed || i < n - 1 ? N[(i + 1) % n] : N[i]; this.a.set([a[0], a[1], b[0] - a[0], b[1] - a[1], N[i][0], N[i][1], p[0] + N[i][0], p[1] + N[i][1], q[0] + N[i][0], q[1] + N[i][1]], i * 10); } this.ds = new Float64Array(n); }
  sig() { return Array.from(this.a, (v) => v.toPrecision(6)).join(','); }
  mark(x, y, R) { const a = this.a, pr = this.pr, pc = this.pc; let b = INF; for (let k = 0; k < pc; k++) { const i = pr[k], o = i * 10, px = x - a[o], py = y - a[o + 1]; let t = (px * a[o + 2] + py * a[o + 3]) / (a[o + 2] ** 2 + a[o + 3] ** 2 + 1e-18); t = t < 0 ? 0 : t > 1 ? 1 : t; const d = Math.hypot(px - t * a[o + 2], py - t * a[o + 3]); this.ds[i] = d; if (d < b) b = d; } let c = 0; for (let k = 0; k < pc; k++) { const i = pr[k]; if (this.ds[i] <= b + 2 * R) this.on[c++] = i; } this.cnt = this.C[this.lv] = c; }
  ev(x, y) { const a = this.a; let b = INF, s = 1; for (let k = 0; k < this.cnt; k++) { const o = this.on[k] * 10, px = x - a[o], py = y - a[o + 1]; let t = (px * a[o + 2] + py * a[o + 3]) / (a[o + 2] * a[o + 2] + a[o + 3] * a[o + 3] + 1e-18), nx, ny; if (t <= 0) { t = 0; nx = a[o + 6]; ny = a[o + 7]; } else if (t >= 1) { t = 1; nx = a[o + 8]; ny = a[o + 9]; } else { nx = a[o + 4]; ny = a[o + 5]; } const qx = px - t * a[o + 2], qy = py - t * a[o + 3], d = qx * qx + qy * qy; if (d < b) { b = d; s = qx * nx + qy * ny; } } b = Math.sqrt(b); return s < 0 ? -b : b; }
}
/** 旋转体，轴为 Y。profile: [[半径,y],…]，自下而上或自上而下都行；两端会自动封到轴心。smooth=true 时把轮廓当样条；round 圆边 */
export function lathe(profile, { smooth = false, seg, round = 0 } = {}) {
  let P = smooth ? spline(profile, seg || profile.length * 8).map((p) => [Math.max(0, p[0]), p[1]]) : profile.map((p) => [...p]); if (P[0][0] > 1e-6) P.unshift([0, P[0][1]]); if (P[P.length - 1][0] > 1e-6) P.push([0, P[P.length - 1][1]]); P = P.filter((p, i) => !i || Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) > 1e-7);
  const R = Math.max(...P.map((p) => p[0])), ys = P.map((p) => p[1]), mk = () => new Poly(P, false), s = new SDF((g, x, y, z) => { const t = g.k(mk), r = g.v(`Math.sqrt(${x}*${x}+${z}*${z})`); if (g.mark) g.e(`${t}.mark(${r},${y},${g.R});`); return g.v(`${t}.ev(${r},${y})`); }, [[-R, Math.min(...ys), -R], [R, Math.max(...ys), R]]); return round ? s.round(round) : s;
}
/** 平面轮廓挤出：shape [[x,y],…] 在 XY 平面，沿 Z 厚 depth（居中）。smooth 样条轮廓；round 圆边；curve：弧面半径（绕 Y 弯，正数中间向 +Z 凸）；curveY 同理绕 X 弯；dome：中间比边缘多厚多少米 */
export function extrude(shape, depth, { smooth = false, seg, round = 0, curve = 0, curveY = 0, dome = 0 } = {}) {
  const P = smooth ? spline(shape, seg || shape.length * 8, true) : shape, xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), h = depth / 2 - round, X = Math.max(...xs.map(Math.abs)), Y = Math.max(...ys.map(Math.abs)), z0 = (curve ? (X * X) / (2 * Math.abs(curve)) : 0) + (curveY ? (Y * Y) / (2 * Math.abs(curveY)) : 0) + Math.abs(dome), mk = () => new Poly(P, true);
  return new SDF((g, x, y, z) => {
    const t = g.k(mk); let zz = z; if (curve) zz = g.v(`${zz}+${x}*${x}*${num(0.5 / curve)}`); if (curveY) zz = g.v(`${zz}+${y}*${y}*${num(0.5 / curveY)}`); if (g.mark) g.e(`${t}.mark(${x},${y},${g.R});`); const a = g.v(`${t}.ev(${x},${y})+${num(round)}`);
    const hh = dome ? g.v(`${num(h)}+${num(dome)}*(1-Math.exp(Math.min(0,${a})*${num(6 / Math.min(X, Y))}))`) : num(h), b = g.v(`Math.abs(${zz})-${hh}`), c = g.v(`${a}>0?${a}:0`), e = g.v(`${b}>0?${b}:0`); return g.v(`Math.sqrt(${c}*${c}+${e}*${e})+Math.min(Math.max(${a},${b}),0)-${num(round)}`);
  }, [[Math.min(...xs), Math.min(...ys), -depth / 2 - z0], [Math.max(...xs), Math.max(...ys), depth / 2 + z0]]);
}
/** 任意自定义场：fn(x,y,z)→距离（梯度约 1），bb 包围盒 [min,max] */
export const custom = (fn, bb) => new SDF((g, x, y, z) => g.v(`${g.k(() => fn)}(${x},${y},${z})`), bb, true);

// —— 噪声（造型用：褶皱、岩石、磨损）
const h3 = (x, y, z) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 ^ 0x5bd1e995); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export function noise(x, y, z) { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let u = x - i, v = y - j, w = z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w); const L = (a, b, t) => a + (b - a) * t; return L(L(L(h3(i, j, k), h3(i + 1, j, k), u), L(h3(i, j + 1, k), h3(i + 1, j + 1, k), u), v), L(L(h3(i, j, k + 1), h3(i + 1, j, k + 1), u), L(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), u), v), w) * 2 - 1; }
export function fbm(x, y, z, oct = 4) { let a = 0.5, s = 0; for (let o = 0; o < oct; o++) { s += a * noise(x, y, z); a *= 0.5; x = x * 2.03 + 1.7; y = y * 2.03 + 9.2; z = z * 2.03 + 4.3; } return s; }
export function rng(seed = 1) { let a = seed >>> 0; const f = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; f.range = (lo, hi) => lo + (hi - lo) * f(); return f; }
