// 悟空的旧直裰：不是雕出来的，是“裁”出来、“穿”上去的。
// 照十字裁剪的纸样（前后两片连袖，肩上不断开）裁一块布，套在他身上，让布料解算自己垂、自己皱，再烘成网格。
// 为什么费这个事：手雕的褶子总像肌肉，真布的褶是从肩头、腋下、腰绳三个受力处自己走出来的；同一件衣服在“叉腰、伸懒腰、
// 抱胳膊、挥手、蹲着”几个姿势里各解一次，运行时按胳膊的姿势在几份之间过渡，袖子才会往肘上褪、肘后才会坠出一兜布。
// 产物：bu（衣身连袖，uv = 纸样坐标，米）、ling（领襟），以及 bu1…、ling1…：同一套顶点在别的姿势里的样子（已经反蒙皮回静止姿态）。
import { INDEX, PARENT, BONES } from '../../src/lib/skeleton.js';
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { serialize, deserialize } from 'node:v8';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BONE, POSES, SQUATS } from './_zhiduo_poses.mjs';
import { dualQ, mixQ, feat } from '../../src/cast/zhiduo.js';
import { rng } from '../lib/sdf.mjs';

// —— 四元数与向量
const qrot = (q, v) => { const [x, y, z, w] = q, tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]); return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx]; };
const qmul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const qinv = (q) => [-q[0], -q[1], -q[2], q[3]], qax = (ax, deg) => { const a = (deg * Math.PI) / 360, s = Math.sin(a); return [ax[0] * s, ax[1] * s, ax[2] * s, Math.cos(a)]; };
const slerp = (a, b, t) => { let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = 1; if (d < 0) { d = -d; s = -1; } let u = 1 - t, v = t; if (d < 0.9995) { const th = Math.acos(d), sn = Math.sin(th); u = Math.sin(u * th) / sn; v = Math.sin(v * th) / sn; } const o = [0, 1, 2, 3].map((i) => a[i] * u + b[i] * v * s), l = Math.hypot(...o); return o.map((x) => x / l); };
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = (a) => Math.hypot(...a), nrm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };

// —————————————————————————————— 纸样（米）。X 向他的左手，Y 是衣片的高低；穿上以后肩线自然落下来
export const PAT = { h: 0.0138, top: 1.186, bot: 0.728, wT: 0.25, xs: 0.74, neck: 0.066, apex: [0.012, 1.012], waist: [-0.15, 0.80] };
const slvLow = (x) => PAT.top - lerp(0.19, 0.205, clamp((x - PAT.wT) / (PAT.xs - PAT.wT))); // 袖底线：越往袖口越宽
/** 裁片：返回顶点（纸样坐标、前片还是后片）、三角、各种约束 */
function cut() {
  const { h, top, bot, wT, xs, neck, apex } = PAT, nT = Math.round(wT / h), nS = Math.round((xs - wT) / (h * 1.22)), X = []; for (let i = -nT - nS; i <= nT + nS; i++) X.push(Math.abs(i) <= nT ? (i / nT) * wT : Math.sign(i) * (wT + ((Math.abs(i) - nT) / nS) * (xs - wT)));
  const mS = 14, mT = Math.round((slvLow(wT) - bot) / h), NX = X.length - 1, NY = mS + mT, yOf = (i, j) => { const ax = Math.abs(X[i]); return j <= mS ? lerp(top, slvLow(Math.max(ax, wT)), j / mS) : lerp(slvLow(wT), bot, (j - mS) / mT); }; // j 从上往下
  const inT = (i, j) => (j < mS || (Math.abs(X[i] + X[i + 1]) / 2 < wT)); // 格子在不在十字形里
  const isC = (i, j) => i >= 0 && j >= 0 && i < NX && j < NY && inT(i, j);
  // 前片的领口：两条襟边从颈侧斜下来，在胸口相交；相交以下是一整片（左襟压右襟，接缝藏在领襟底下）
  const eL = (y) => lerp(neck, apex[0], (top - y) / (top - apex[1])), eR = (y) => lerp(-neck, apex[0], (top - y) / (top - apex[1])), hole = (x, y, s) => (s === 0 ? y > apex[1] && x < eL(y) && x > eR(y) : y > top - 0.012 && Math.abs(x) < neck);
  const V = [], id = new Map(), vert = (i, j, s) => { let n = 0, c = 0; for (const [a, b] of [[0, 0], [-1, 0], [0, -1], [-1, -1]]) { if (isC(i + a, j + b)) c++; n++; } const edge = c < 4, cuffE = (i === 0 || i === NX) && j > 0 && j < mS, hemE = j === NY && Math.abs(i - NX / 2) < nT, shared = edge && !cuffE && !hemE && !(j === 0 && Math.abs(X[i]) < neck - 1e-6); const k = `${i},${j},${shared ? 2 : s}`; if (!id.has(k)) { id.set(k, V.length); V.push({ i, j, x: X[i], y: yOf(i, j), s: shared ? 2 : s, cuff: i === 0 ? -1 : i === NX ? 1 : 0, hem: NY - j }); } return id.get(k); };
  const Q = []; for (const s of [0, 1]) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { if (!isC(i, j)) continue; const cx = (X[i] + X[i + 1]) / 2, cy = (yOf(i, j) + yOf(i, j + 1) + yOf(i + 1, j) + yOf(i + 1, j + 1)) / 4; if (hole(cx, cy, s)) continue; Q.push({ s, i, j, v: [vert(i, j, s), vert(i + 1, j, s), vert(i + 1, j + 1, s), vert(i, j + 1, s)] }); }
  // 襟边上的锯齿拉直：落在领口里的顶点挪到襟边线上
  for (const v of V) { if (v.s !== 0 || v.y <= apex[1]) continue; const l = eL(v.y), r = eR(v.y); if (v.x < l + h * 0.5 && v.x > r - h * 0.5) { v.x = v.x > (l + r) / 2 ? l : r; v.lip = v.x === l ? 1 : -1; } }
  const at = (i, j, s) => id.get(`${i},${j},${s}`) ?? id.get(`${i},${j},2`), E = [], seen = new Set(), pd = (a, b) => Math.hypot(V[a].x - V[b].x, V[a].y - V[b].y), con = (a, b, k, l) => { if (a === undefined || b === undefined || a === b) return; const q = a < b ? a * 1e5 + b : b * 1e5 + a; if (seen.has(q)) return; seen.add(q); E.push([a, b, Math.max(0.005, l ?? pd(a, b)), k]); };
  const has = new Set(Q.map((q) => `${q.i},${q.j},${q.s}`)), qv = (i, j, s) => has.has(`${i},${j},${s}`);
  for (const q of Q) { const [a, b, c, d] = q.v; con(a, b, 0); con(d, c, 0); con(a, d, 0); con(b, c, 0); con(a, c, 1); con(b, d, 1); if (qv(q.i + 1, q.j, q.s)) { con(a, at(q.i + 2, q.j, q.s), 2); con(d, at(q.i + 2, q.j + 1, q.s), 2); } if (qv(q.i, q.j + 1, q.s)) { con(a, at(q.i, q.j + 2, q.s), 2); con(b, at(q.i + 1, q.j + 2, q.s), 2); } }
  // 前后片在肩线、袖底、腰侧相连的地方，隔着缝也要有抗弯，不然那里折成一条刀口
  for (const v of V) if (v.s === 2) for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const f = id.get(`${v.i + a},${v.j + b},0`), k = id.get(`${v.i + a},${v.j + b},1`), o = id.get(`${v.i},${v.j},2`); if (f !== undefined && k !== undefined) con(f, k, 2, pd(o, f) + pd(o, k)); }
  // 三角：对角线交错，褶子不会顺着一个方向走
  const F = []; Q.forEach((q) => { const [a, b, c, d] = q.v; if ((q.i + q.j) & 1) F.push([a, d, b, q.s], [b, d, c, q.s]); else F.push([a, d, c, q.s], [a, c, b, q.s]); });
  return { V, Q, E, F };
}

// —————————————————————————————— 身体：几只椭球和胶囊，各跟一根骨头
function bodyOf(J) {
  const el = (b, r, c, rx = 0, mu = 0.35) => ({ b, e: 1, r, c, q: qax([1, 0, 0], rx), mu }), cp = (b, a, c, ra, rb, mu = 0.35) => ({ b, a, c, ra, rb, mu }), mir = (p, m) => [p[0] * m, p[1], p[2]], P = 0.006;
  const C = [el('chest', [0.142 + P, 0.13 + P, 0.104 + P], [0, J.chest[1] + 0.05, -0.016], -10), el('spine', [0.096 + P, 0.12, 0.078 + P], [0, J.spine[1] + 0.02, 0.002]), el('hips', [0.1, 0.07, 0.088], [0, J.hips[1], -0.004]), el('hips', [0.134, 0.022, 0.126], [0, 0.762, 0], 0, 0.6), cp('neck', add(J.neck, [0, -0.04, -0.003]), J.head, 0.056, 0.056)];
  for (const [s, m] of [['L', 1], ['R', -1]]) {
    const a = J['arm' + s], f = J['fore' + s], h = J['hand' + s], mx = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
    C.push(cp('clav' + s, mir([0.05, J.neck[1] - 0.03, -0.01], m), add(a, [-0.012 * m, 0.004, 0]), 0.046, 0.055), cp('arm' + s, a, mx(a, f, 0.5), 0.054, 0.048), cp('arm' + s, mx(a, f, 0.5), f, 0.048, 0.043), cp('fore' + s, f, mx(f, h, 0.35), 0.042, 0.046), cp('fore' + s, mx(f, h, 0.35), h, 0.046, 0.032), cp('hand' + s, h, add(h, sub(h, f), 0.28), 0.034, 0.036), cp('leg' + s, J['leg' + s], J['shin' + s], 0.075, 0.052));
  }
  C.push(el('head', [0.115, 0.13, 0.125], [0, J.head[1] + 0.12, 0.01])); return C;
}
const fk = (rest, hipsP, L) => { const P = [], Q = []; BONES.forEach((b, i) => { const p = PARENT[b] ? INDEX[PARENT[b]] : -1; if (i === 0 || p < 0) { P[i] = hipsP; Q[i] = L[i]; } else { Q[i] = qmul(Q[p], L[i]); P[i] = add(P[p], qrot(Q[p], sub(rest[i], rest[p]))); } }); return { P, Q }; };

/** 顶点跟哪几根骨头：只按纸样坐标给，平滑就好；几个姿势里真正的形状由反蒙皮补足 */
function weights(x, y) {
  const s = x > 0 ? 'L' : 'R', ax = Math.abs(x), o = {}, clavK = smooth((ax - 0.045) / 0.12) * smooth((y - 0.93) / 0.13), armK = smooth((ax - 0.13) / 0.17) * smooth((y - 0.86) / 0.13 + smooth((ax - 0.2) / 0.05)), fK = smooth((ax - 0.445) / 0.15);
  const w = 1 - armK, c = w * clavK, t = w - c, hK = smooth((0.86 - y) / 0.09), sK = smooth((1.0 - y) / 0.13) * (1 - hK);
  o.hips = t * hK; o.spine = t * sK; o.chest = t * (1 - hK - sK); o['clav' + s] = c; o['arm' + s] = armK * (1 - fK); o['fore' + s] = armK * fK; const l = Object.entries(o).filter((e) => e[1] > 0.012).sort((a, b) => b[1] - a[1]).slice(0, 4), sum = l.reduce((q, e) => q + e[1], 0); return l.map(([b, v]) => [INDEX[b], v / sum]);
}

/** 穿上：先平举双臂把衣服套上，束腰，再把胳膊慢慢摆到这个姿势，等布落定 */
export function wear(rest, J, pose, { seed = 1, log } = {}) {
  const C = cut(), { V, E } = C, n = V.length, r = rng(seed), P = new Float64Array(n * 3), O = new Float64Array(n * 3), t0 = performance.now(), body = bodyOf(J);
  const LT = [], L0 = []; BONES.forEach((b, i) => { const p = PARENT[b] ? INDEX[PARENT[b]] : -1; LT[i] = p < 0 ? pose.rot[i] : qmul(qinv(pose.rot[p]), pose.rot[i]); L0[i] = [0, 0, 0, 1]; });
  for (const [s, m] of [['L', 1], ['R', -1]]) { const a = J['arm' + s], f = J['fore' + s], d = sub(f, a); L0[INDEX['arm' + s]] = qax([0, 0, 1], (m * Math.atan2(-d[1], Math.abs(d[0])) * 180) / Math.PI); }
  const w = new Float64Array(n).fill(1), pin = new Int8Array(n); V.forEach((v, k) => { const side = v.s === 0 ? 1 : v.s === 1 ? -1 : 0, bulge = 0.135 * Math.sqrt(Math.max(0, 1 - (Math.abs(v.x) / 0.76) ** 2)); P.set([v.x, v.y, side * bulge * (Math.abs(v.x) > 0.2 ? 0.75 : 1) + (r() - 0.5) * 0.002 - 0.008], k * 3); if (v.hem < 2) { w[k] = 0; pin[k] = 1; } }); O.set(P);
  const nE = E.length, ea = new Int32Array(nE), eb = new Int32Array(nE), el = new Float64Array(nE), ek = new Float64Array(nE), K = [0.95, 0.15, 0.12]; E.forEach(([a, b, l, k], i) => { ea[i] = a; eb[i] = b; el[i] = l; ek[i] = K[k]; }); // 粗布：不肯拉长，斜向也不大肯错，折起来有点筋骨
  // 约束的次序打乱：顺着编号解，布会往一边偏
  for (let i = nE - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); for (const A of [ea, eb, el, ek]) { const t = A[i]; A[i] = A[j]; A[j] = t; } }
  // 腰上那一圈：抽褶。系绳子的人是随手往结那边一勒的：布往绳结（他左前）那儿归拢，结边上密、别处疏，再加上一撮一撮的不匀。匀着抽就成了条纹布
  const KNOT = 0.42, HP = Math.PI / 2, gather = (th, back) => { if (!back) { const d = th - KNOT, m = d > 0 ? HP - KNOT : HP + KNOT, q = Math.abs(d) / m; th = KNOT + Math.sign(d) * m * (0.42 * q + 0.58 * q * q); } const e = Math.max(0, Math.cos(th)) ** 0.5, NZ = 0.1; return th + NZ * e * (0.075 * Math.sin(5.1 * th + (back ? 0.4 : 1.9)) + 0.05 * Math.sin(9.7 * th + (back ? 2.2 : 0.3))); };
  const ring = V.map((v) => { if (v.hem >= 2) return null; const u = v.x / PAT.wT, th = (Math.sign(u) * Math.pow(Math.abs(u), 0.92) * Math.PI) / 2, ga = gather(th, v.s === 1), a = v.s === 1 ? Math.PI - ga : ga, kz = v.s === 0 ? 1.9 * Math.exp(-(((th - KNOT) / 0.33) ** 2)) + 0.25 : 0.7, z = 0.0045 * kz * Math.sin(v.i * 1.05 + 1.7 * Math.sin(v.i * 0.31) + v.s) * (v.s === 2 ? 0 : 1); return { a: [Math.sin(a) * (0.112 + z), 0.776 + v.hem * 0.012, Math.cos(a) * (0.101 + z) - 0.002] }; });
  const SUB = 12, DT = 1 / 60 / SUB, T1 = 0.5, T2 = 2.2, T3 = 3.9, N = Math.round(T3 * 60), hipR = rest[0]; let M0 = null; const TH = 0.0035, hash = new Map(), CELL = 0.0165, D0 = 0.0122, ngb = new Set(); E.forEach(([a, b]) => ngb.add(a < b ? a * 1e5 + b : b * 1e5 + a));
  const bone = (t) => { const k = smooth(t / T1) * 0, q = smooth((t - T1) / (T2 - T1)); void k; const L = L0.map((a, i) => slerp(a, LT[i], q)); const hp = add(hipR, sub(pose.pos[0], hipR), q); return fk(rest, hp, L); };
  let prev = bone(0); const cols = body.map((c) => ({ ...c, i: INDEX[c.b] })), sN = Math.floor(n * 1);
  const pairs = []; let pn = 0;
  for (let f = 0; f < N; f++) {
    const t = f / 60, damp = t > T2 + 0.5 ? 0.985 : 0.9985; // 最后一秒多让它静下来
    // 邻近对：一帧找一次，留点余量
    { hash.clear(); for (let k = 0; k < sN; k++) { const h = ((Math.floor(P[k * 3] / CELL) + 512) << 20) | ((Math.floor(P[k * 3 + 1] / CELL) + 512) << 10) | (Math.floor(P[k * 3 + 2] / CELL) + 512); let l = hash.get(h); if (!l) hash.set(h, (l = [])); l.push(k); }
      pn = 0; for (const [h, l] of hash) for (let a = 0; a < 14; a++) { const m = a === 0 ? l : hash.get(h + OFF[a]); if (!m) continue; for (let i = 0; i < l.length; i++) for (let j = a === 0 ? i + 1 : 0; j < m.length; j++) { const p = l[i], q = m[j], key = p < q ? p * 1e5 + q : q * 1e5 + p; if (ngb.has(key)) continue; const dx = P[p * 3] - P[q * 3], dy = P[p * 3 + 1] - P[q * 3 + 1], dz = P[p * 3 + 2] - P[q * 3 + 2]; if (dx * dx + dy * dy + dz * dz < 0.0165 ** 2) { pairs[pn++] = p; pairs[pn++] = q; } } } }
    const nx = bone((f + 1) / 60);
    for (let s = 0; s < SUB; s++) {
      const u = (s + 1) / SUB, st = (f + u) / 60, cr = smooth(st / T1);
      const B = cols.map((c) => { const p = add(prev.P[c.i], sub(nx.P[c.i], prev.P[c.i]), u), q = slerp(prev.Q[c.i], nx.Q[c.i], u); return { p, q }; }), HB = { p: add(prev.P[0], sub(nx.P[0], prev.P[0]), u), q: slerp(prev.Q[0], nx.Q[0], u) };
      const M1 = cols.map((c, k) => { const { p, q } = B[k], R = [qrot(q, [1, 0, 0]), qrot(q, [0, 1, 0]), qrot(q, [0, 0, 1])], o = add(p, qrot(q, rest[c.i]), -1); return { R, o, C: c.e ? add(qrot(q, c.c), o) : null, q: c.e ? qmul(q, c.q) : null, A: c.e ? null : add(qrot(q, c.a), o), B: c.e ? null : add(qrot(q, c.c), o) }; });
      for (let k = 0; k < n; k++) { const i = k * 3; if (pin[k]) { const g = ring[k].a, tg = add(qrot(HB.q, sub(g, rest[0])), HB.p), v = V[k], z0 = (v.s === 0 ? 1 : v.s === 1 ? -1 : 0) * 0.135; for (let a = 0; a < 3; a++) { O[i + a] = P[i + a]; P[i + a] = lerp([v.x, 0.776 + v.hem * 0.012, z0][a], tg[a], cr); } continue; } for (let a = 0; a < 3; a++) { const p = P[i + a], v = clamp((p - O[i + a]) * damp, -0.012, 0.012); O[i + a] = p; P[i + a] = p + v - (a === 1 ? 9.8 * DT * DT : 0); } }
      for (let it = 0; it < 2; it++) for (let e = 0; e < nE; e++) { const a = ea[e], b = eb[e], wa = w[a], wb = w[b], ws = wa + wb; if (!ws) continue; const i = a * 3, j = b * 3, dx = P[j] - P[i], dy = P[j + 1] - P[i + 1], dz = P[j + 2] - P[i + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-12; let k = ek[e]; if (k < 0.05 && l < el[e] * 0.62) k = 0.4; /* 再软的布也折不成刀口 */ const g = ((l - el[e]) / l / ws) * k; P[i] += dx * g * wa; P[i + 1] += dy * g * wa; P[i + 2] += dz * g * wa; P[j] -= dx * g * wb; P[j + 1] -= dy * g * wb; P[j + 2] -= dz * g * wb; }
      for (let q = 0; q < pn; q += 2) { const a = pairs[q], b = pairs[q + 1], i = a * 3, j = b * 3, dx = P[j] - P[i], dy = P[j + 1] - P[i + 1], dz = P[j + 2] - P[i + 2], l2 = dx * dx + dy * dy + dz * dz; if (l2 > D0 * D0) continue; const l = Math.sqrt(l2) + 1e-9, ws = w[a] + w[b]; if (!ws) continue; const g = ((l - D0) / l / ws) * 0.5; P[i] += dx * g * w[a]; P[i + 1] += dy * g * w[a]; P[i + 2] += dz * g * w[a]; P[j] -= dx * g * w[b]; P[j + 1] -= dy * g * w[b]; P[j + 2] -= dz * g * w[b]; }
      for (let c = 0; c < cols.length; c++) {
        const co = cols[c], m = M1[c], m0 = M0 ? M0[c] : m, R = m.R, R0 = m0.R, mu = co.mu; let qi, r2, A, ab, L2; if (co.e) { qi = qinv(m.q); r2 = co.r; } else { A = m.A; ab = sub(m.B, A); L2 = dot(ab, ab); }
        for (let k = 0; k < n; k++) {
          if (pin[k]) continue; const i = k * 3, px = P[i], py = P[i + 1], pz = P[i + 2]; let d, nx1, ny1, nz1;
          if (co.e) { const x = px - m.C[0], y = py - m.C[1], z = pz - m.C[2]; if (x * x + y * y + z * z > 0.04) continue; const l = qrot(qi, [x, y, z]), a = l[0] / r2[0], b = l[1] / r2[1], e = l[2] / r2[2], k0 = Math.hypot(a, b, e); if (k0 > 1.25 || k0 < 1e-4) continue; const g = [a / r2[0], b / r2[1], e / r2[2]], k1 = Math.hypot(...g); d = (k0 * (k0 - 1)) / k1 - TH; if (d >= 0) continue; const nn = qrot(m.q, [g[0] / k1, g[1] / k1, g[2] / k1]); nx1 = nn[0]; ny1 = nn[1]; nz1 = nn[2]; }
          else { const x = px - A[0], y = py - A[1], z = pz - A[2], u1 = clamp((x * ab[0] + y * ab[1] + z * ab[2]) / L2), qx = x - ab[0] * u1, qy = y - ab[1] * u1, qz = z - ab[2] * u1, ds = Math.sqrt(qx * qx + qy * qy + qz * qz) + 1e-9; d = ds - (co.ra + (co.rb - co.ra) * u1) - TH; if (d >= 0) continue; nx1 = qx / ds; ny1 = qy / ds; nz1 = qz / ds; }
          d = Math.max(d, -0.004); P[i] -= nx1 * d; P[i + 1] -= ny1 * d; P[i + 2] -= nz1 * d;
          // 摩擦：相对那根骨头这一小步的位移来算，胳膊一抬，袖子被带着走又会打滑
          const lx = O[i] - m0.o[0], ly = O[i + 1] - m0.o[1], lz = O[i + 2] - m0.o[2], bx = R0[0][0] * lx + R0[0][1] * ly + R0[0][2] * lz, by = R0[1][0] * lx + R0[1][1] * ly + R0[1][2] * lz, bz = R0[2][0] * lx + R0[2][1] * ly + R0[2][2] * lz, tx = R[0][0] * bx + R[1][0] * by + R[2][0] * bz + m.o[0], ty = R[0][1] * bx + R[1][1] * by + R[2][1] * bz + m.o[1], tz = R[0][2] * bx + R[1][2] * by + R[2][2] * bz + m.o[2];
          let vx = P[i] - tx, vy = P[i + 1] - ty, vz = P[i + 2] - tz; const vn = vx * nx1 + vy * ny1 + vz * nz1; vx -= vn * nx1; vy -= vn * ny1; vz -= vn * nz1; const vt = Math.sqrt(vx * vx + vy * vy + vz * vz) + 1e-12, f1 = Math.min(1, (mu * -d) / vt); P[i] -= vx * f1; P[i + 1] -= vy * f1; P[i + 2] -= vz * f1;
        }
      }
      M0 = M1;
    }
    prev = nx;
  }
  let sm = 0; for (let e = 0; e < nE; e++) if (ek[e] > 0.9) { const a = ea[e] * 3, b = eb[e] * 3; sm = Math.max(sm, Math.hypot(P[a] - P[b], P[a + 1] - P[b + 1], P[a + 2] - P[b + 2]) / el[e]); }
  let vm = 0; for (let k = 0; k < n * 3; k++) vm = Math.max(vm, Math.abs(P[k] - O[k])); log?.(`    ${pose.name}：${n} 点 ${C.F.length} 面 ${E.length} 约束，最长拉伸 ${sm.toFixed(2)}，余速 ${(vm / DT).toFixed(3)} 米/秒，${((performance.now() - t0) / 1000).toFixed(1)}s`);
  return { C, P, fin: prev };
}
const OFF = (() => { const o = [0]; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) if (a > 0 || (a === 0 && (b > 0 || (b === 0 && c > 0)))) o.push((a << 20) + (b << 10) + c); return o; })();
export { cut, weights, qrot, qmul, qinv, qax, slerp, bodyOf, fk };
export const V_ = { add, sub, dot, cross, len, nrm, clamp, lerp, smooth };

// —————————————————————————————— 从布到网格：领襟、卷边、遮蔽、反蒙皮
const fnorm = (P, F) => { const N = new Float64Array(P.length); for (const [a, b, c, s] of F) { const [i, j, k] = s ? [a, c, b] : [a, b, c], A = i * 3, B = j * 3, C = k * 3, ux = P[B] - P[A], uy = P[B + 1] - P[A + 1], uz = P[B + 2] - P[A + 2], vx = P[C] - P[A], vy = P[C + 1] - P[A + 1], vz = P[C + 2] - P[A + 2], n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; for (const q of [A, B, C]) for (let d = 0; d < 3; d++) N[q + d] += n[d]; } for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; } return N; };
const g3 = (A, i) => [A[i * 3], A[i * 3 + 1], A[i * 3 + 2]];
/** 从前片中线往两边走一遍的领襟：右腰 → 顺左襟边上到左颈侧 → 绕颈后 → 右颈侧 → 顺右襟边下来，压在左襟底下 */
function collarPath() {
  const { top, neck, apex, waist } = PAT, P = [], seg = (a, b, n, s, o0, o1) => { for (let i = 0; i < n; i++) { const t = i / n; P.push({ x: lerp(a[0], b[0], t), y: lerp(a[1], b[1], t), s, out: lerp(o0, o1, t) }); } };
  seg([waist[0] - 0.012, waist[1] - 0.045], waist, 4, 0, 0.002, 0.002); seg(waist, apex, 17, 0, 0.002, 0.002); seg(apex, [neck, top], 15, 0, 0.003, 0.007); const nb = 11; for (let i = 0; i <= nb; i++) { const x = lerp(neck, -neck, i / nb); P.push({ x, y: top - 0.012 * smooth(1.6 * Math.min(i, nb - i) / 3) - 0.0002, s: 1, out: 0.007 + 0.013 * smooth(Math.min(i, nb - i) / 3) }); } seg([-neck, top], [apex[0] + 0.004, apex[1] - 0.012], 15, 0, 0.007, 0.002); P.push({ x: apex[0] + 0.006, y: apex[1] - 0.02, s: 0, out: 0.002 }); return P;
}
/** 领口两边那一片离胸口再远几毫米：毛是活的，布贴着皮就一撮撮从领子旁边扎出来 */
function clear(rest, V, P, fin, far) {
  const J = Object.fromEntries(BONES.map((b, i) => [b, rest[i]])), B = bodyOf(J).filter((c) => c.b === 'chest' || c.b === 'neck' || c.b.startsWith('clav')).map((c) => ({ ...c, i: INDEX[c.b] })); V.forEach((v, k) => { if (v.hem < 2 || v.s === 1) return; const m = far * (1 - smooth((Math.abs(v.x) - 0.14) / 0.08)) * smooth((v.y - 0.9) / 0.06); if (m < 1e-4) return; let p = g3(P, k);
    for (const c of B) { const q = fin.Q[c.i], l = add(qrot(qinv(q), sub(p, fin.P[c.i])), rest[c.i]); let o; if (c.e) { const u = qrot(qinv(c.q), sub(l, c.c)), r = c.r.map((x) => x + m), f = Math.hypot(u[0] / r[0], u[1] / r[1], u[2] / r[2]); if (f >= 1 || f < 0.3) continue; o = add(c.c, qrot(c.q, u.map((x) => x / f))); } else { const ab = sub(c.c, c.a), t = clamp(dot(sub(l, c.a), ab) / dot(ab, ab)), a = add(c.a, ab, t), d = sub(l, a), L = len(d), r = lerp(c.ra, c.rb, t) + m * (c.b === 'neck' ? 2.4 : 1.4); /* 颈根那一圈的毛最长 */ if (L >= r || L < 1e-3) continue; o = add(a, d, r / L); } p = add(qrot(q, sub(o, rest[c.i])), fin.P[c.i]); }
    for (let d = 0; d < 3; d++) P[k * 3 + d] = p[d]; });
}
/**
 * 举起胳膊的那几个姿势：解出来的胸口是七八道一样宽、一样密的竖褶（料子宽出来的那些匀着堆），远看是一件条纹布衫。真布不会这么匀——
 * 胳膊一举，料子从肩窝斜着绷向腰上的结，只有拉紧的那一道最深，旁边一道半路断掉、一道分叉，另一边是平的。
 * 所以：先把胸背上的细褶抹平成一张松松的面（大的鼓塌留着），再沿那几道线把褶堆上去。力气跟着胳膊举多高走，垂手的姿势不堆，只去掉一点碎褶。
 */
function taut(V, P, fin, nb, F) {
  const at = (b) => fin.P[INDEX[b]], cq = qinv(fin.Q[INDEX.chest]), n = V.length, up = ['L', 'R'].map((s) => smooth((nrm(qrot(cq, sub(at('fore' + s), at('arm' + s))))[1] + 0.05) / 0.6)), k = Math.max(...up); const sg = up[0] > up[1] ? 1 : -1;
  const w = V.map((v) => (v.hem < 1 ? 0 : (1 - smooth((Math.abs(v.x) - 0.19) / 0.08)) * smooth((v.y - 0.785) / 0.045))), O = P.slice(); const K = Math.max(k, 0.6); /* 别的姿势也轻轻过一遍：只去掉腰窝上一两厘米宽的死褶，那种褶一进暗处就是一道黑口子 */ for (let e = 0; e < 200; e++) { const l = e & 1 ? -0.52 : 0.5, Q = P.slice(); for (let i = 0; i < n; i++) { if (!w[i]) continue; const m = [0, 0, 0]; for (const j of nb[i]) for (let d = 0; d < 3; d++) m[d] += Q[j * 3 + d]; for (let d = 0; d < 3; d++) P[i * 3 + d] += (m[d] / nb[i].length - Q[i * 3 + d]) * l * w[i] * K; } }
  for (let i = 0; i < n; i++) if (w[i]) for (let d = 0; d < 3; d++) P[i * 3 + d] += (O[i * 3 + d] - P[i * 3 + d]) * lerp(0.35, 0.08, k);
  // 褶：纸样前片上的折线（x 按举起来的是右胳膊写，左边镜过来；结总在左腰），高，半宽，两头各淡多长
  const m = (x) => (sg < 0 ? x : -x), L = [
    [[[m(-0.215), 1.125], [m(-0.13), 1.02], [m(-0.045), 0.93], [0.055, 0.8]], 0.021, 0.0205, 0.15, 0.08], // 主褶：肩窝 → 左腰的结
    [[[m(-0.185), 1.16], [m(-0.105), 1.075], [m(-0.065), 0.99]], 0.0085, 0.0135, 0.25, 0.55], // 旁边一道，走到半路就断
    [[[m(-0.25), 1.01], [m(-0.17), 0.93], [m(-0.075), 0.865], [0.03, 0.8]], 0.0125, 0.0195, 0.3, 0.2], // 从胳肢窝下头兜过来的一道，又宽又缓
    [[[m(-0.06), 0.95], [m(-0.045), 0.895], [m(-0.055), 0.82]], 0.006, 0.0125, 0.35, 0.3], // 主褶中段分出去的岔
  ];
  return k < 0.02 ? null : () => { const N = fnorm(P, F); for (let i = 0; i < n; i++) { if (!w[i] || V[i].s === 1) continue; const { x, y } = V[i]; let h = 0; for (const [q, H, W, a, b] of L) { let S = 0, bd = 1e9, bs = 0, bg = 1; const T = q.slice(1).reduce((t, p, j) => t + Math.hypot(p[0] - q[j][0], p[1] - q[j][1]), 0); for (let j = 1; j < q.length; j++) { const [ax, ay] = q[j - 1], dx = q[j][0] - ax, dy = q[j][1] - ay, l = Math.hypot(dx, dy), t = clamp(((x - ax) * dx + (y - ay) * dy) / (l * l)), ex = x - ax - dx * t, ey = y - ay - dy * t, d = Math.hypot(ex, ey); if (d < bd) { bd = d; bs = (S + t * l) / T; bg = Math.sign(ex * dy - ey * dx) || 1; } S += l; } const f = smooth(bs / a) * smooth((1 - bs) / b), d = bd * bg * sg, wv = W * (1 + 0.25 * Math.sin(bs * 9)); h += H * f * (Math.exp(-((d / wv) ** 2)) - 0.42 * Math.exp(-(((d - 2.1 * wv) / (1.15 * wv)) ** 2)) - 0.2 * Math.exp(-(((d + 2.4 * wv) / (1.4 * wv)) ** 2))); } for (let d = 0; d < 3; d++) P[i * 3 + d] += N[i * 3 + d] * h * w[i] * k; } };
}
export function dress(rest, r, { ribs = 40, W = 0.034 } = {}) {
  const { C, P, fin } = r, { V, F } = C, n = V.length;
  // 磨一遍极细的抖动（只抹单格的锯齿，褶不动）
  { const nb = V.map(() => []); for (const q of C.Q) for (let i = 0; i < 4; i++) { const a = q.v[i], b = q.v[(i + 1) % 4]; nb[a].push(b); nb[b].push(a); } r.nb = nb; for (let e = 0; e < 16; e++) { const k = e & 1 ? -0.47 : 0.45; const Q = P.slice(); for (let i = 0; i < n; i++) { if (V[i].cuff || V[i].lip || V[i].hem < 1) continue; const l = nb[i]; for (let d = 0; d < 3; d++) { let m = 0; for (const j of l) m += Q[j * 3 + d]; P[i * 3 + d] += (m / l.length - Q[i * 3 + d]) * k; } } } }
  { const heap = taut(V, P, fin, r.nb, F); clear(rest, V, P, fin, 0.008); if (heap) { heap(); clear(rest, V, P, fin, 0.004); } } // 先抹平、让开胸口，再堆褶
  const N = fnorm(P, F);
  // —— 纸样坐标 → 空间：找最近的那片三角，出了边就顺着它往外推
  const TR = [0, 1].map((s) => F.filter((f) => f[3] === s && Math.abs(V[f[0]].x) < 0.3).map((f) => { const [a, b, c] = f.map((i) => V[i]), D = (b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y); return { f, a, b, c, D }; }).filter((t) => Math.abs(t.D) > 2e-5));
  const surf = (x, y, s) => { let best = null, bd = 1e9; for (const t of TR[s]) { const { a, b, c, D } = t; if (Math.abs(a.x - x) > 0.06 || Math.abs(a.y - y) > 0.06) continue; const v = ((x - a.x) * (c.y - a.y) - (c.x - a.x) * (y - a.y)) / D, w = ((b.x - a.x) * (y - a.y) - (x - a.x) * (b.y - a.y)) / D, u = 1 - v - w, o = Math.max(0, -u, -v, -w); if (o < bd) { bd = o; best = { t, u, v, w }; if (!o) break; } } const { t, u, v, w } = best, m = (A) => [0, 1, 2].map((d) => A[t.f[0] * 3 + d] * u + A[t.f[1] * 3 + d] * v + A[t.f[2] * 3 + d] * w); return { p: m(P), n: nrm(m(N)) }; };
  // —— 领襟：双层布，比衣面硬，顺着走但不跟着细褶抖；有厚度，边往里包
  const path = collarPath(), M = path.length, cols = [W, W * 0.5, 0, -1], base = path.map((q, i) => { const a = path[Math.max(0, i - 1)], b = path[Math.min(M - 1, i + 1)], back = q.s === 1; let dx = b.x - a.x, dy = b.y - a.y; if (back || a.s !== b.s) { dx = back ? (Math.abs(q.x) < PAT.neck * 0.7 ? 0 : 0) : 0; dy = 0; } const l = Math.hypot(dx, dy); let d = l > 1e-6 ? [dy / l, -dx / l] : [0, -1]; if (a.s !== b.s || Math.abs(q.y - PAT.top) < 0.02) { const k = smooth((PAT.top - q.y) / 0.02); d = back ? [Math.sign(q.x) * 0.45 * smooth(Math.abs(q.x) / PAT.neck), -0.95] : [Math.sign(q.x) * lerp(0.9, 1, k), lerp(-0.45, 0, k)]; const m = Math.hypot(...d); d = d.map((v) => v / m); } return { ...q, d }; });
  // 方向也沿着领子匀开，拐弯处不打折
  for (let k = 0; k < 3; k++) { const o = base.map((q) => q.d); base.forEach((q, i) => { if (!i || i === M - 1) return; const m = [0, 1].map((j) => o[i - 1][j] + 2 * o[i][j] + o[i + 1][j]), l = Math.hypot(...m) || 1; q.d = m.map((v) => v / l); }); }
  const raw = base.map((q) => cols.map((t) => { const dd = t < 0 ? -q.out : t; return surf(q.x + q.d[0] * dd, q.y + q.d[1] * dd, q.s); })), G = raw.map((row, i) => row.map((_, j) => { let p = [0, 0, 0], m = [0, 0, 0], w = 0; for (let k = -4; k <= 4; k++) { const q = raw[i + k]; if (!q) continue; const g = Math.exp((-k * k) / 6); p = add(p, q[j].p, g); m = add(m, q[j].n, g); w += g; } p = p.map((v) => v / w); return { p, n: nrm(m) }; }));
  // 抬到衣面以上：哪里的布拱得高，领子就让开多少
  const up = G.map((row, i) => row.map((g, j) => Math.max(0, dot(sub(raw[i][j].p, g.p), g.n)))); for (let i = 0; i < M; i++) { const h = Math.max(...[-2, -1, 0, 1, 2].map((k) => Math.max(...(up[i + k] || [0])))); G[i].forEach((g) => { g.h = 0.8 * h; }); }
  const pos = [], uv = [], m2 = [], idx = [], own = [], prof = [[0, 0, -0.001], [0, -0.0014, 0.0034], [0.08, 0, 0.0052], [0.5, 0, 0.0056], [0.93, 0, 0.0056], [1.0, 0.0012, 0.0036], [1.0, 0.0008, 0.0002], [0.86, 0, -0.0016]], K = prof.length; // [从里边 0 到颈边 1, 往外多出, 离衣面]
  let S = 0; for (let i = 0; i < M; i++) { if (i) S += Math.hypot(...sub(G[i][1].p, G[i - 1][1].p)); const lay = i > M * 0.5 ? 0 : 1; for (let k = 0; k < K; k++) { const [u, ex, h] = prof[k], g = u < 0.5 ? [G[i][0], G[i][1], u * 2] : u < 0.93 ? [G[i][1], G[i][2], (u - 0.5) / 0.43] : [G[i][2], G[i][3], (u - 0.93) / 0.07], a = g[0], b = g[1], t = g[2], p = a.p.map((v, d) => lerp(v, b.p[d], t)), nn = nrm(a.n.map((v, d) => lerp(v, b.n[d], t))), across = nrm(sub(G[i][2].p, G[i][0].p)); const o = add(add(p, nn, h + a.h + 0.0016 * lay), across, ex); pos.push(...o); uv.push(1.2 + S, u * W); m2.push(0); const pw = W * (1 - u); own.push([base[i].x + base[i].d[0] * pw, base[i].y + base[i].d[1] * pw]); } }
  for (let i = 0; i < M - 1; i++) for (let k = 0; k < K - 1; k++) { const a = i * K + k, b = a + 1, c = a + K, d = c + 1; idx.push(a, c, b, b, c, d); }
  const col = { pos: Float64Array.from(pos), idx, uv, own };
  // —— 衣身：前后片各一份顶点（缝在同一处，纸样坐标不同），再加袖口往里翻的一道边
  const bp = [], bu = [], bo = [], bi = [], map = new Map(), vid = (k, s) => { const key = k * 2 + s; if (!map.has(key)) { map.set(key, bp.length / 3); bp.push(...g3(P, k)); bu.push(V[k].x + (s ? 4 : 0), V[k].y); bo.push([V[k].x, V[k].y]); } return map.get(key); };
  for (const [a, b, c, s] of F) { const [i, j, k] = [vid(a, s), vid(b, s), vid(c, s)]; s ? bi.push(i, k, j) : bi.push(i, j, k); }
  const at = new Map(V.map((v, k) => [`${v.i},${v.j},${v.s}`, k])), g = (i, j, s) => at.get(`${i},${j},${s}`) ?? at.get(`${i},${j},2`), NX = Math.max(...V.map((v) => v.i)), mS = 14;
  for (const e of [0, NX]) { const di = e ? -1 : 1, ring = []; for (let j = 0; j <= mS; j++) ring.push([g(e, j, 0), j, 0]); for (let j = mS - 1; j > 0; j--) ring.push([g(e, j, 1), j, 1]); const L = ring.length, R = ring.map(([k, j, s]) => { const p = g3(P, k), q1 = g3(P, g(e + di, j, s)), q2 = g3(P, g(e + 2 * di, j, s)), ax = nrm(sub(p, q2)), nn = nrm(add(g3(N, k), ax, -dot(g3(N, k), ax))), x = V[k].x, y = V[k].y, sg = Math.sign(x), u = s ? 4 : 0; return [[add(add(p, ax, 0.0065), nn, 0.0002), x + sg * 0.0065, y, u], [add(add(p, ax, 0.0012), nn, -0.0008), x + sg * 0.0013, y, u], [add(p, nn, -0.0042), x - sg * 0.001, y, u + 8], [add(q1, g3(N, g(e + di, j, s)), -0.0042), x - sg * 0.0145, y, u + 8], [add(q2, g3(N, g(e + 2 * di, j, s)), -0.003), x - sg * 0.029, y, u + 8]]; });
    const b0 = bp.length / 3, nK = 5; for (let i = 0; i <= L; i++) for (const [p, x, y, u] of R[i % L]) { bp.push(...p); bu.push(x + u, y); bo.push([x, y]); } const f2 = e ? 1 : -1, tri = (a, b, c) => (f2 > 0 ? bi.push(a, b, c) : bi.push(a, c, b)), edge = ring.map(([k, , s]) => vid(k, s)); for (let i = 0; i < L; i++) { const a = b0 + i * nK, b = a + nK, k0 = edge[i], k1 = edge[(i + 1) % L]; tri(k0, k1, a); tri(k1, b, a); /* 毛边那一圈 */ for (const k of [1, 2, 3]) { tri(a + k, a + k + 1, b + k); tri(b + k, a + k + 1, b + k + 1); } } }
  const body = { pos: Float64Array.from(bp), idx: bi, uv: bu, own: bo };
  for (const m of [body, col]) finishN(m); // 同一处的顶点共用法线
  for (const m of [body, col]) { m.ao = occl(m, [body, col], ribs); m.curv = bend(m); }
  // —— 反蒙皮：放回静止姿态，放映时照那副骨头一蒙，就回到这里算出来的样子（同一条算式，见 src/cast/zhiduo.js）。权重先凑成 0..255 的整数，和存盘以后的一样，免得差出一层抖动
  const D = new Float64Array(52 * 8), mq = new Float64Array(7); for (let i = 0; i < 52; i++) dualQ(D, i * 8, rest[i], fin.P[i] || rest[i], fin.Q[i] || [0, 0, 0, 1]);
  for (const m of [body, col]) { const c = m.pos.length / 3; m.si = new Uint8Array(c * 4); m.sw = new Uint8Array(c * 4); m.rp = new Float32Array(c * 3); m.rn = new Float32Array(c * 3); for (let k = 0; k < c; k++) { const l = weights(...m.own[k]); let left = 255; l.forEach(([b, w], e) => { const q = Math.min(left, Math.round(w * 255)); m.si[k * 4 + e] = b; m.sw[k * 4 + e] = q; left -= q; }); m.sw[k * 4] += left; mixQ(mq, D, m.si, m.sw, k * 4); const iq = [-mq[0], -mq[1], -mq[2], mq[3]]; m.rp.set(qrot(iq, sub(g3(m.pos, k), [mq[4], mq[5], mq[6]])), k * 3); m.rn.set(qrot(iq, g3(m.nrm, k)), k * 3); } }
  return { body, col };
}
function finishN(m) { const n = m.pos.length / 3, N = new Float64Array(n * 3), P = m.pos, key = new Map(), rep = new Int32Array(n); for (let i = 0; i < n; i++) { const s = [0, 1, 2].map((d) => Math.round(P[i * 3 + d] * 2e5)).join(); if (!key.has(s)) key.set(s, i); rep[i] = key.get(s); } for (let t = 0; t < m.idx.length; t += 3) { const [a, b, c] = [m.idx[t], m.idx[t + 1], m.idx[t + 2]], q = cross(sub(g3(P, b), g3(P, a)), sub(g3(P, c), g3(P, a))); for (const v of [a, b, c]) for (let d = 0; d < 3; d++) N[rep[v] * 3 + d] += q[d]; } for (let i = 0; i < n; i++) { const q = nrm(g3(N, rep[i])); N[i * 3] = q[0]; N[i * 3 + 1] = q[1]; N[i * 3 + 2] = q[2]; } m.nrm = Float64Array.from(N); for (let i = 0; i < n; i++) m.nrm.set(nrm(g3(N, rep[i])), i * 3); m.rep = rep; }
/** 褶谷与褶脊：.5 平，往上是脊，往下是谷 */
function bend(m) { const n = m.pos.length / 3, S = new Float64Array(n * 3), c = new Float64Array(n), k = new Float32Array(n); for (let t = 0; t < m.idx.length; t += 3) for (let i = 0; i < 3; i++) { const a = m.rep[m.idx[t + i]], b = m.rep[m.idx[t + ((i + 1) % 3)]]; for (let d = 0; d < 3; d++) { S[a * 3 + d] += m.pos[b * 3 + d]; S[b * 3 + d] += m.pos[a * 3 + d]; } c[a]++; c[b]++; } const raw = new Float64Array(n); for (let i = 0; i < n; i++) { const r = m.rep[i]; raw[i] = c[r] ? dot(sub(g3(S, r).map((v) => v / c[r]), g3(m.pos, r)), g3(m.nrm, r)) : 0; } const A = new Float64Array(n), w = new Float64Array(n); for (let t = 0; t < m.idx.length; t += 3) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const a = m.rep[m.idx[t + i]]; A[a] += raw[m.idx[t + j]]; w[a]++; } for (let i = 0; i < n; i++) { const r = m.rep[i]; k[i] = clamp(0.5 - 0.5 * Math.tanh((A[r] / (w[r] || 1)) * 700)); } return k; }
/** 布自己挡自己：每个顶点朝外半球撒几十条短射线 */
function occl(m, list, rays) {
  const T = []; for (const o of list) for (let t = 0; t < o.idx.length; t += 3) T.push([g3(o.pos, o.idx[t]), g3(o.pos, o.idx[t + 1]), g3(o.pos, o.idx[t + 2])]); const H = new Map(), CE = 0.03, R = 0.085, key = (x, y, z) => ((x + 512) << 20) + ((y + 512) << 10) + z + 512; for (const t of T) { const c = [0, 1, 2].map((d) => Math.floor((t[0][d] + t[1][d] + t[2][d]) / 3 / CE)), k = key(...c); (H.get(k) || H.set(k, []).get(k)).push(t); }
  const D = Array.from({ length: rays }, (_, i) => { const z = Math.sqrt(1 - (i + 0.5) / rays), a = i * 2.39996, s = Math.sqrt(1 - z * z); return [Math.cos(a) * s, Math.sin(a) * s, z]; }), n = m.pos.length / 3, out = new Float32Array(n).fill(1), E = 1e-9;
  for (let v = 0; v < n; v++) { if (m.rep[v] !== v) { out[v] = out[m.rep[v]]; continue; } const p = g3(m.pos, v), N = g3(m.nrm, v), O = add(p, N, 0.003), t0 = nrm(Math.abs(N[1]) < 0.9 ? cross([0, 1, 0], N) : [1, 0, 0]), b0 = cross(N, t0), c = O.map((x) => Math.floor(x / CE)), L = []; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) for (let e = -3; e <= 3; e++) { const l = H.get(key(c[0] + a, c[1] + b, c[2] + e)); if (l) for (const t of l) { const d = sub(t[0], O); if (dot(d, N) > -0.012 && dot(d, d) < (R + 0.02) ** 2) L.push(t); } }
    let s = 0; for (const d of D) { const r = [0, 1, 2].map((i) => t0[i] * d[0] + b0[i] * d[1] + N[i] * d[2]); let hit = R; for (const t of L) { const e1 = sub(t[1], t[0]), e2 = sub(t[2], t[0]), h = cross(r, e2), a = dot(e1, h); if (Math.abs(a) < E) continue; const q = sub(O, t[0]), u = dot(q, h) / a; if (u < 0 || u > 1) continue; const w = cross(q, e1), vv = dot(r, w) / a; if (vv < 0 || u + vv > 1) continue; const x = dot(e2, w) / a; if (x > 0.0015 && x < hit) hit = x; } s += Math.pow(hit / R, 0.7); } out[v] = s / rays; }
  return out;
}

// —————————————————————————————— 一次全做：每个姿势一条线程，结果存进临时目录（纸样、布料脾气、姿势都没改就不重算）
const HERE = fileURLToPath(import.meta.url), poseOf = (rest, p) => { const L = BONES.map(() => null); BONE.forEach((b, i) => { const q = p.rot[i], l = Math.hypot(...q); L[INDEX[b]] = q.map((v) => v / l); }); const rot = []; BONES.forEach((b, i) => { rot[i] = L[i] || (PARENT[b] ? rot[INDEX[PARENT[b]]] : [0, 0, 0, 1]); }); const pos = []; BONES.forEach((b, i) => { const pa = PARENT[b] ? INDEX[PARENT[b]] : -1; pos[i] = pa < 0 ? p.hips : add(pos[pa], qrot(rot[pa], sub(rest[i], rest[pa]))); }); return { name: p.name, pos, rot }; }, one = (rest, J, p, log) => { const pose = poseOf(rest, p), { pos, rot } = pose, r = wear(rest, J, pose, { log }), d = dress(rest, r); d.key = [feat(pos, rot, p.up, 'L'), feat(pos, rot, p.up, 'R')].map((f) => f.map((v) => +v.toFixed(4))); return d; };
/** → { parts: { bu, ling, bu1… }, keys, qun 蹲姿衣摆 } 直接并进 wukong_gear 的部件表 */
export async function zhiduo(J, { log = console.log } = {}) {
  const rest = BONES.map((b) => J[b] || [0, 0, 0]), src = createHash('md5').update(readFileSync(HERE)).update(readFileSync(HERE.replace('.mjs', '_poses.mjs'))).update(JSON.stringify(rest)).digest('hex').slice(0, 14), dir = join(tmpdir(), 'dntg-sculpt'); mkdirSync(dir, { recursive: true });
  const out = [], todo = POSES.map((_, i) => i), job = async () => { while (todo.length) { const i = todo.shift(), f = join(dir, `zhiduo_${src}_${i}.v8`); if (!existsSync(f)) await new Promise((ok, no) => { const w = new Worker(HERE, { workerData: { zhiduo: i, J, rest, f } }); w.on('message', (m) => log(m)); w.on('error', no); w.on('exit', ok); }); out[i] = deserialize(readFileSync(f)); } }; await Promise.all([job(), job(), job()]);
  const parts = {}; out.forEach((d, k) => { for (const [n, m, z] of [['bu', d.body, 0], ['ling', d.col, 1]]) parts[n + (k || '')] = { ...m, nrm: m.rn, pos: m.rp, uv: Float32Array.from(m.uv), idx: Uint32Array.from(m.idx), m1: z, m2: 0 }; }); const { squat, pack } = await import('./_zhiduo_qun.mjs'), qun = SQUATS.map((p) => { const q = squat(rest, J, poseOf(rest, p)); return { key: q.key, buT: pack(q.buT), hupi: pack(q.hupi), dai: pack(q.dai.flat()) }; }); return { parts, keys: out.map((d) => d.key), qun };
}
if (!isMainThread && workerData?.zhiduo !== undefined) { const { zhiduo: i, J, rest, f } = workerData, d = one(rest, J, POSES[i], (m) => parentPort.postMessage(m)); for (const m of [d.body, d.col]) { delete m.own; delete m.rep; delete m.pos; delete m.nrm; } writeFileSync(f, serialize(d)); }
