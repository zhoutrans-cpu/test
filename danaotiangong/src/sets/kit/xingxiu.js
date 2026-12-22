// 星宿：六种会动的“星图动物”。每一种都是一副真正的三维骨架（翼有肩肘腕、颈有曲度、蛇有盘绕），
// 由动态参数算出 N 颗星的位置，再由固定的连线与皮膜把它们连成形。全是纯函数，同样的参数得到同样的形。
//   form.pose(act, P)  把 N*3 个坐标写进 P（单位：身长约 1；+x 朝头，+y 朝上，+z 朝观众）
//   form.edges [[i,j,粗细权重]]  form.tris [[i,j,k,疏密]]（微尘填充的皮膜）  form.mag[i] 星等 0..1  form.head 眼星的序号
export const N = 84;
const S = Math.sin, C = Math.cos, mixN = (a, b, k) => a + (b - a) * k, cl = (x) => Math.min(1, Math.max(0, x)), sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], mix = (a, b, k) => [mixN(a[0], b[0], k), mixN(a[1], b[1], k), mixN(a[2], b[2], k)];
const nrm = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };

/** 记录星号的小账本：第一次跑时登记名字与连线，之后每帧只写坐标 */
class Book {
  constructor() { this.names = {}; this.n = 0; this.edges = []; this.tris = []; this.mag = []; this.P = null; this.first = true; }
  pt(name, p, mag = 0.4) { let i = this.names[name]; if (i === undefined) { if (this.n >= N) throw new Error('星太多：' + name); i = this.names[name] = this.n++; this.mag[i] = mag; } this.P[i * 3] = p[0]; this.P[i * 3 + 1] = p[1]; this.P[i * 3 + 2] = p[2]; return i; }
  line(names, w = 1) { if (this.first) for (let i = 1; i < names.length; i++) this.edges.push([this.names[names[i - 1]], this.names[names[i]], w]); }
  skin(rows, d = 1) { if (this.first) for (const t of rows) this.tris.push([...t.slice(0, 3).map((n) => { const i = this.names[n]; if (i === undefined) throw new Error('没有星 ' + n); return i; }), t[3] ?? d]); }
  strip(a, b, d = 1) { const m = Math.min(a.length, b.length); for (let i = 0; i < m - 1; i++) this.skin([[a[i], b[i], a[i + 1]], [a[i + 1], b[i], b[i + 1]]], d); }
}
/** 把构造函数包成 form：剩下没用到的星做伴星，散在连线旁边 */
function form(build) {
  const b = new Book(), tmp = b.P = new Float32Array(N * 3); build(b, {}); b.first = false; const used = b.n;
  const comp = []; for (let i = used; i < N; i++) { const h = (k) => { const s = S((i * 7.13 + k) * 127.1) * 43758.5453; return s - Math.floor(s); }; const e = b.edges[Math.floor(h(1) * b.edges.length)]; comp.push([i, e[0], e[1], 0.25 + 0.5 * h(2), (h(3) - 0.5) * 0.1, (h(4) - 0.5) * 0.1]); b.mag[i] = 0.05 + 0.12 * h(5); }
  void tmp;
  return { edges: b.edges, tris: b.tris, mag: b.mag, names: b.names, used, pose(act, P) { b.P = P; build(b, act || {}); for (const [i, a, c, u, x, y] of comp) { P[i * 3] = mixN(P[a * 3], P[c * 3], u) + x; P[i * 3 + 1] = mixN(P[a * 3 + 1], P[c * 3 + 1], u) + y; P[i * 3 + 2] = mixN(P[a * 3 + 2], P[c * 3 + 2], u); } } };
}

/**
 * 鸟。k 是种类的比例，act 是动态：
 *   flap 翼根抬起角（弧度，正=上举） flap2 翼尖角（滞后） fold 0..1 收翅  spread 0..1 尾羽展开
 *   neck [抬头角, 弯曲] 颈  reach 0..1 颈向前刺出  legs 0..1 0 收在身后 1 前伸（擒拿） stand 0..1 站姿  gape 张嘴
 */
const bird = (k) => (b, a) => {
  const flap = a.flap ?? 0.7, f2 = a.flap2 ?? flap * 0.8, fold = a.fold ?? 0, reach = a.reach ?? 0, ne = a.neck ?? k.neck0, B = k.body, fat = k.fat;
  // —— 身：背线与腹线
  const T = [-0.5 * B, 0.02, 0], rump = [-0.34 * B, 0.1 * fat, 0], back = [-0.08 * B, 0.17 * fat, 0], sh = [0.2 * B, 0.16 * fat, 0], breast = [0.3 * B, -0.12 * fat, 0], belly = [0.02 * B, -0.24 * fat, 0], chest = [0.19 * B, -0.215 * fat, 0], flank = [-0.16 * B, -0.2 * fat, 0], vent = [-0.33 * B, -0.1 * fat, 0];
  b.pt('T', T, 0.5); b.pt('rump', rump, 0.3); b.pt('back', back, 0.55); b.pt('sh', sh, 0.75); b.pt('breast', breast, 0.65); b.pt('belly', belly, 0.45); b.pt('vent', vent, 0.3); b.pt('chest', chest, 0.3); b.pt('flank', flank, 0.25);
  // —— 颈：从肩前一点出发的三次曲线，n 段；上下两条线
  const n = k.neckN, L = k.neckL * (1 + reach * 0.12), N0 = [0.3 * B, 0.05 * fat, 0]; let dir = ne[0] * (1 - reach * 0.8), p = N0; const top = ['sh'], bot = ['breast'], bend = ne[1] * (1 - reach * 0.75);
  for (let i = 1; i <= n; i++) { const u = i / (n + 1); const an = dir + bend * S(u * Math.PI * 2) * (k.sNeck ? 1 : 0) + (k.sNeck ? 0 : bend * (u - 0.5)); p = add(p, [C(an), S(an), 0], L / (n + 1)); const r = k.neckR * mixN(1.25, 0.8, u), nx = [-S(an), C(an), 0]; b.pt('n' + i, add(p, nx, r), 0.22 + (i % 2) * 0.12); b.pt('v' + i, add(p, nx, -r), 0.18); top.push('n' + i); bot.push('v' + i); }
  const hA = (a.headA ?? k.headA) * (1 - reach * 0.6) + dir * 0.15, hd = k.head, Hc = add(p, [C(dir), S(dir), 0], L / (n + 1) + hd * 0.5), hx = [C(hA), S(hA), 0], hy = [-S(hA), C(hA), 0], H = (x, y, z = 0) => add(add(add(Hc, hx, x * hd), hy, y * hd), [0, 0, 1], z * hd);
  const gp = a.gape ?? 0.1; b.pt('nape', H(-0.55, 0.32), 0.3); b.pt('crown', H(0.05, 0.58), 0.45); b.pt('eye', H(0.18, 0.16, 0.2), 1); b.pt('brow', H(0.5, 0.3), 0.3); b.pt('bk', H(0.5 + k.beak, k.hook ? -0.12 : -0.02 + gp * 0.2), 0.7); b.pt('gape', H(0.45, -0.02), 0.2); b.pt('bk2', H(0.5 + k.beak * (k.hook ? 0.7 : 0.92), -0.16 - gp * 0.6), 0.25); b.pt('chin', H(0.35, -0.3), 0.25); b.pt('thr', H(-0.35, -0.42), 0.25);
  if (k.hook) b.pt('hook', H(0.42 + k.beak * 0.75, 0.24), 0.2);
  b.line([...top, 'nape', 'crown', 'brow', ...(k.hook ? ['hook'] : []), 'bk', 'gape', 'bk2', 'chin', 'thr', ...bot.slice().reverse()], 1);
  b.line(['sh', 'back', 'rump', 'T', 'vent', 'flank', 'belly', 'chest', 'breast'], 1); b.line(['eye', 'crown'], 0.35); b.line(['eye', 'gape'], 0.35);
  b.strip(top.concat('nape'), bot.concat('thr'), 1); b.skin([['nape', 'thr', 'crown'], ['crown', 'thr', 'brow'], ['brow', 'thr', 'chin'], ['brow', 'chin', 'bk'], ['sh', 'breast', 'back'], ['back', 'breast', 'chest'], ['back', 'chest', 'belly'], ['back', 'belly', 'rump'], ['rump', 'belly', 'flank'], ['rump', 'flank', 'vent'], ['rump', 'vent', 'T']], 1.4);
  if (k.crest) { const sw = a.crest ?? 0; b.pt('cr1', H(-1.3, 0.55 + sw * 0.2), 0.25); b.pt('cr2', H(-1.9, 0.1 + sw * 0.4), 0.3); b.line(['crown', 'cr1', 'cr2'], 0.55); }
  if (k.redCrown) b.pt('red', H(0.0, 0.78), 0.5);
  // —— 翼：肩肘腕三节 + 初级飞羽 + 次级飞羽。翼面由抬起角与滞后的翼尖角张成
  for (const [s, z] of [['a', 1], ['b', -1]]) {
    const fl = flap + (z < 0 ? k.asym ?? 0.06 : 0), ft = f2, cp = 1 - fold, D = (an, sw) => [S(sw), S(an) * C(sw), C(an) * C(sw) * z], mid = mixN(fl, ft, 0.45);
    const S0 = [0.17 * B, 0.12 * fat, 0.09 * z * fat], E = add(S0, D(fl, mixN(-1.1, -0.28, cp)), k.arm * mixN(0.8, 1, cp)), W = add(E, D(mid, mixN(1.0, 0.42, cp)), k.fore * mixN(0.75, 1, cp));
    b.pt(s + 'S', S0, 0.6); b.pt(s + 'E', E, 0.5); b.pt(s + 'W', W, 0.85); const np = k.prim, tips = [];
    for (let i = 0; i < np; i++) { const u = i / (np - 1), al = mixN(mixN(-1.25, 0.22, cp), mixN(-1.5, -1.12, cp), u ** 0.85), len = k.hand * mixN(1, 0.62, u ** 1.3) * (i === 0 ? 0.9 : 1), dr = D(ft + (a.twist ?? 0) * (1 - u) * 0.25, 0); const v = nrm([S(al), dr[1] * C(al), dr[2] * C(al)]); b.pt(s + 'p' + i, add(W, v, len), i < 2 ? 0.5 : 0.3); tips.push(s + 'p' + i); }
    const ns = k.sec, dn = -0.12 - 0.25 * S(ft - fl); for (let i = 0; i < ns; i++) { const u = (i + 0.7) / (ns + 0.3), q = u < 0.55 ? mix(W, E, u / 0.55) : mix(E, S0, (u - 0.55) / 0.45 * 0.8); b.pt(s + 's' + i, add(q, nrm([-1, dn * C(fl), -dn * S(fl) * z * 0.5]), k.chord * mixN(1, 0.72, u) * mixN(0.75, 1, cp)), 0.24); tips.push(s + 's' + i); }
    b.line([s + 'S', s + 'E', s + 'W', s + 'p0'], 1.15); b.line([...tips, 'back'], 0.62);
    for (let i = 1; i < np; i++) b.line([s + 'W', s + 'p' + i], 0.42); b.line([s + 'E', s + 's' + (ns >> 1)], 0.34); b.line([s + 'W', s + 's0'], 0.34);
    for (let i = 0; i < np - 1; i++) b.skin([[s + 'W', s + 'p' + i, s + 'p' + (i + 1)]], 1); b.skin([[s + 'W', s + 'p' + (np - 1), s + 's0'], [s + 'W', s + 's0', s + 'E']], 1); for (let i = 0; i < ns - 1; i++) b.skin([[s + 'E', s + 's' + i, s + 's' + (i + 1)]], 1); b.skin([[s + 'E', s + 's' + (ns - 1), s + 'S'], [s + 'S', s + 's' + (ns - 1), 'back']], 1);
  }
  // —— 尾
  const sp = a.spread ?? 0.5, tl = k.tail, ta = (a.tailA ?? 0) + k.tailA, nt = k.tailN; const tt = [];
  for (let i = 0; i < nt; i++) { const u = nt > 1 ? i / (nt - 1) * 2 - 1 : 0, w = u * mixN(0.12, 0.55, sp), l = tl * (k.fork ? mixN(0.84, 1, Math.abs(u)) : mixN(1, 0.86, Math.abs(u))); b.pt('t' + i, add(T, [-C(w) * C(ta) * l, S(ta) * l + S(w) * l * 0.55, S(w) * l * 0.75]), 0.32); tt.push('t' + i); b.line(['T', 't' + i], 0.5); } b.line(tt, 0.6); for (let i = 0; i < nt - 1; i++) b.skin([['T', 't' + i, 't' + (i + 1)]], 1);
  // —— 足
  if (k.leg > 0) { const lg = a.legs ?? 0, st = a.stand ?? 0; for (const [s, z, o] of [['l', 1, 0], ['m', -1, 0.16]]) {
    const hip = [-0.12 * B, -0.18 * fat, 0.06 * z], a1 = mixN(mixN(Math.PI + 0.1, -0.5, lg), -1.75, st) - o * 0.5, a2 = mixN(mixN(Math.PI + 0.02, -0.05, lg), -1.42, st) - o * (st > 0.5 ? (a.lift ?? 0) * -6 : 0.4); const kn = add(hip, [C(a1), S(a1), 0], k.leg * 0.45), ft = add(kn, [C(a2), S(a2), 0], k.leg * 0.55);
    b.pt(s + 'k', kn, 0.3); b.pt(s + 'f', ft, 0.42); for (let i = 0; i < k.toes; i++) { const w = (i - (k.toes - 1) / 2) * mixN(0.18, 0.75, Math.max(lg, st)) + mixN(a2, mixN(a2 - 0.5 + 0.4 * lg, 0, st), Math.max(lg, st)); b.pt(s + 'o' + i, add(ft, [C(w), S(w), z * 0.02], k.toe), 0.2); b.line([s + 'f', s + 'o' + i], 0.5); }
    b.line(['belly', s + 'k', s + 'f'], 0.8); } }
};

// —— 四种鸟的比例：剪影要一眼分得出
export const que = form(bird({ body: 0.8, fat: 1.2, neckL: 0.08, neckN: 1, neckR: 0.15, neck0: [0.7, 0], head: 0.25, headA: 0.1, beak: 0.42, arm: 0.2, fore: 0.24, hand: 0.42, prim: 6, sec: 4, chord: 0.33, tail: 0.38, tailA: 0.1, tailN: 4, fork: true, leg: 0.16, toes: 3, toe: 0.06 }));
export const ying = form(bird({ body: 0.95, fat: 1.0, neckL: 0.13, neckN: 1, neckR: 0.11, neck0: [0.05, 0], head: 0.17, headA: -0.25, beak: 0.62, hook: true, arm: 0.34, fore: 0.42, hand: 0.62, prim: 7, sec: 5, chord: 0.42, tail: 0.46, tailA: -0.02, tailN: 5, leg: 0.34, toes: 4, toe: 0.12 }));
export const lu = form(bird({ body: 0.72, fat: 0.8, neckL: 0.82, neckN: 6, neckR: 0.035, neck0: [0.75, 1.25], sNeck: true, head: 0.115, headA: -0.12, beak: 2.5, crest: true, arm: 0.32, fore: 0.4, hand: 0.5, prim: 6, sec: 5, chord: 0.36, tail: 0.2, tailA: -0.05, tailN: 3, leg: 0.85, toes: 3, toe: 0.12 }));
export const he = form(bird({ body: 0.74, fat: 0.88, neckL: 0.86, neckN: 6, neckR: 0.032, neck0: [1.0, 0.7], head: 0.115, headA: -0.35, beak: 1.75, redCrown: true, arm: 0.36, fore: 0.46, hand: 0.6, prim: 7, sec: 5, chord: 0.38, tail: 0.26, tailA: -0.5, tailN: 3, leg: 0.95, toes: 3, toe: 0.12 }));

/** 鲤鱼。act: swim 相位（弧度） amp 摆幅 bend 整体弯（转身，-1..1） fin 胸鳍张 0..1 gape 嘴 */
export const yu = form((b, a) => {
  const sw = a.swim ?? 0, amp = a.amp ?? 0.09, bend = a.bend ?? 0, fin = a.fin ?? 0.6, nS = 9; const cen = [], nor = [];
  // 脊线：头 x=.62，尾 x=-.55；摆动越到尾越大。鱼体扁，主要看侧面，摆动给 z 与一点 y
  let p = [0.5, 0, 0], an = Math.PI + bend * 0.35; const step = 1.12 / nS; for (let i = 0; i <= nS; i++) { const u = i / nS, w = amp * (0.15 + u * u * 1.5); const az = S(sw - u * 4.2) * w * 3.4; cen.push([p[0], p[1], p[2]]); nor.push([-S(an), C(an), 0]); an += -bend * 1.9 / nS + C(sw - u * 4.2) * w * 0.42; p = add(p, [C(an) * C(az), S(an) * C(az), S(az)], step); }
  const prof = [0.055, 0.155, 0.215, 0.235, 0.22, 0.185, 0.14, 0.098, 0.066, 0.06], low = [0.05, 0.125, 0.185, 0.205, 0.195, 0.165, 0.125, 0.085, 0.058, 0.055]; const D = [], V = [], L = [];
  for (let i = 0; i <= nS; i++) { b.pt('d' + i, add(cen[i], nor[i], -prof[i]), 0.3 + (i % 3 === 0 ? 0.2 : 0)); b.pt('v' + i, add(cen[i], nor[i], low[i]), 0.26); D.push('d' + i); V.push('v' + i); if (i > 2 && i < 9 && i % 2) { b.pt('l' + i, add(cen[i], nor[i], -0.012), 0.2); L.push('l' + i); } }
  const gp = a.gape ?? 0.3, F = (x, y, z = 0) => add(add(cen[0], [C(bend * -0.35), S(bend * -0.35), 0], x), nor[0], -y).map((v, i) => v + (i === 2 ? z : 0));
  b.pt('nose', F(0.075, 0.02 + gp * 0.02), 0.5); b.pt('jaw', F(0.055, -0.04 - gp * 0.05), 0.3); b.pt('eye', F(-0.075, 0.042, 0.06), 1); b.line(['nose', ...D], 1); b.line(['nose', 'jaw', ...V], 1); b.strip(D, V, 1.1);
  b.pt('g1', add(cen[2], nor[2], -0.13), 0.24); b.pt('g2', add(cen[2], [-0.05, 0, 0.02]), 0.34); b.pt('g3', add(cen[2], nor[2], 0.12), 0.24); b.line(['d2', 'g1', 'g2', 'g3', 'v2'], 0.55); b.line(['g2', ...L], 0.4);
  b.pt('ba1', F(0.11, -0.12, 0.03), 0.18); b.pt('ba2', F(0.06, -0.16, 0.03), 0.18); b.line(['jaw', 'ba1'], 0.35); b.line(['jaw', 'ba2'], 0.35);
  // 背鳍、尾鳍、胸鳍、腹鳍、臀鳍：都随脊线摆
  const ray = (nm, base, dir, l, m = 0.24) => b.pt(nm, add(base, nrm(dir), l), m), up = (i) => nor[i].map((x) => -x), tl = (i) => { const j = Math.min(nS, i + 1), k = Math.max(0, i - 1); return nrm(add(cen[j], cen[k], -1)); };
  const bf = []; [2, 3, 4, 5, 6].forEach((i, q) => { ray('f' + q, add(cen[i], nor[i], -prof[i]), add(up(i), tl(i), 0.55 + q * 0.12), [0.17, 0.2, 0.17, 0.14, 0.12][q]); b.line(['d' + i, 'f' + q], 0.45); bf.push('f' + q); }); b.line([...bf, 'd7'], 0.6); b.line(['d2', 'f0'], 0.6); b.strip(bf, ['d2', 'd3', 'd4', 'd5', 'd6'], 0.8);
  const te = cen[nS], td = tl(nS), tn = nor[nS], fl = S(sw - 5) * 0.25, tp = [[-1.0, 0.42], [-0.72, 0.4], [-0.36, 0.3], [0, 0.23], [0.36, 0.3], [0.72, 0.38], [1.0, 0.4]], tt = []; tp.forEach(([w, l], i) => { const d = nrm([td[0] * C(w) + tn[0] * S(w), td[1] * C(w) + tn[1] * S(w), td[2] * C(w) + fl * (1 + Math.abs(w))]); b.pt('t' + i, add(te, d, l), i % 6 === 0 ? 0.55 : 0.28); tt.push('t' + i); b.line([i < 3 ? 'v9' : i > 3 ? 'd9' : 'l7', 't' + i], 0.42); }); b.line(tt, 0.65); for (let i = 0; i < 6; i++) b.skin([[i < 3 ? 'v9' : 'd9', 't' + i, 't' + (i + 1)]], 1);
  const pb = add(add(cen[2], nor[2], 0.13), [-0.04, 0, 0.06]), pf = []; b.pt('p', pb, 0.4); [0.35, 0.75, 1.15].forEach((w, i) => { const q = w + (1 - fin) * -0.4 + S(sw * 0.5) * 0.12; ray('p' + i, pb, [-C(q), -S(q) * 0.8, 0.55 * fin], [0.25, 0.27, 0.22][i]); b.line(['p', 'p' + i], 0.45); pf.push('p' + i); }); b.line(pf, 0.55); b.skin([['p', 'p0', 'p1'], ['p', 'p1', 'p2']], 1);
  ray('q0', add(cen[5], nor[5], low[5]), add(nor[5], tl(5), 0.9), 0.19); ray('q1', add(cen[5], nor[5], low[5]), add(nor[5], tl(5), 0.2), 0.13); b.line(['v5', 'q0', 'q1', 'v5'], 0.5); b.skin([['v5', 'q0', 'q1']], 1); ray('r0', add(cen[7], nor[7], low[7]), add(nor[7], tl(7), 0.9), 0.17); ray('r1', add(cen[7], nor[7], low[7]), add(nor[7], tl(7), 0.1), 0.1); b.line(['v7', 'r0', 'r1', 'v7'], 0.5); b.skin([['v7', 'r0', 'r1']], 1);
});

/** 蛇。act: slide 滑行相位  coil 0..1 盘得多紧  rise 0..1 抬头  strike 0..1 前扑  gape 张口  tongue 0..1 */
export const she = form((b, a) => {
  const sl = a.slide ?? 0, coil = a.coil ?? 0.5, rise = a.rise ?? 0.6, st = a.strike ?? 0, nS = 28, gp = a.gape ?? 0.3;
  // 脊线：从尾梢起。coil 0 是伸开的 S 形游走，1 是两圈叠起来的盘绕；末段颈部竖起成“己”字，头平伸
  const cen = [], U0 = 0.66, up = mixN(0.25, 1.0, rise) * (1 - st * 0.45), x1 = 0.12; for (let i = 0; i <= nS; i++) {
    const u = i / nS, w = cl(u / U0), th = -w * 12.2 - 0.6 + S(sl * 0.5) * 0.12, rr = mixN(1.0, 0.52, w), am = mixN(0.09, 0.2, S(w * Math.PI));
    const A = [mixN(-1.35, x1 - 0.1, w), -0.42 + S(w * 14 - sl) * am, C(w * 14 - sl) * am * 0.8], B0 = [-0.12 + C(th) * 0.62 * rr, -0.5 + S(th) * 0.2 * rr + w * 0.2 + (w < 0.14 ? (0.14 - w) * -0.5 : 0), S(th) * 0.5 * rr]; if (w < 0.16) B0[0] -= (0.16 - w) * 3.2;
    let p = mix(A, B0, coil); if (u > U0) { const k = (u - U0) / (1 - U0), base = mix([x1 - 0.1, -0.42 + S(14 - sl) * 0.09, 0], [-0.12 + C(-12.8 + S(sl * 0.5) * 0.12) * 0.32, -0.26, 0], coil), sway = S(sl * 0.7 + k * 2) * 0.03 * k; p = [base[0] + (-0.3 * S(k * Math.PI) * (1 - st * 0.8) + k ** 2.2 * (0.42 + st * 0.95)) + sway, base[1] + up * (1 - (1 - k) ** 2) * (1 - 0.1 * k * k), base[2] + S(k * Math.PI) * 0.08]; }
    cen.push(p); }
  for (let q = 0; q < 2; q++) for (let i = 1; i < nS; i++) if (Math.abs(i / nS - U0) < 0.12) cen[i] = mix(cen[i], mix(cen[i - 1], cen[i + 1], 0.5), 0.6);
  const D = [], V = []; let hd = null;
  for (let i = 0; i <= nS; i++) { const u = i / nS, A = cen[Math.max(0, i - 1)], B = cen[Math.min(nS, i + 1)], t = nrm(add(B, A, -1)); const lx = Math.hypot(t[0], t[1]) || 1, nx = [-t[1] / lx, t[0] / lx, 0], r = 0.008 + 0.062 * sm(u * 2.4) * (1 - 0.42 * sm((u - 0.72) / 0.2)); if (i === 0) { b.pt('d0', cen[0], 0.35); D.push('d0'); V.push('d0'); } else { b.pt('d' + i, add(cen[i], nx, r), 0.26 + (i % 4 === 0 ? 0.24 : 0)); b.pt('v' + i, add(cen[i], nx, -r), 0.2); D.push('d' + i); V.push('v' + i); } if (i === nS) hd = [t, nx]; }
  b.line(D, 1); b.line(V, 0.9); for (let i = 2; i < nS; i += 2) b.line(['v' + i, 'd' + (i + 1)], 0.26); b.strip(D, V, 1.3);
  const hA = mixN(-0.15, -0.05, st) + (a.nod ?? 0), hx = [C(hA), S(hA), 0], hy = [-S(hA), C(hA), 0], O = cen[nS], H = (x, y, z = 0) => add(add(add(O, hx, x), hy, y), [0, 0, 1], z);
  b.pt('h1', H(0.05, 0.085), 0.4); b.pt('h2', H(0.16, 0.08), 0.35); b.pt('eye', H(0.14, 0.045, 0.05), 1); b.pt('nose', H(0.27, 0.025 + gp * 0.05), 0.55); b.pt('m', H(0.1, -0.015), 0.2); b.pt('jaw', H(0.235, -0.045 - gp * 0.13), 0.35); b.pt('h3', H(0.06, -0.075 - gp * 0.03), 0.3); b.pt('fang', H(0.225, -0.02 - gp * 0.03), 0.22);
  b.line(['d28', 'h1', 'h2', 'nose', 'fang', 'm', 'jaw', 'h3', 'v28'], 1); b.line(['eye', 'h2'], 0.35); b.skin([['d28', 'v28', 'h1'], ['h1', 'v28', 'h3'], ['h1', 'm', 'h2'], ['h2', 'm', 'nose'], ['h3', 'm', 'jaw']], 1.5);
  const tg = a.tongue ?? 0.6, wv = S((a.slide ?? 0) * 3) * 0.02; b.pt('g0', H(0.24 + 0.09 * tg, -0.02 + wv), 0.14); b.pt('g1', H(0.24 + 0.17 * tg, 0.02 + wv * 2), 0.16); b.pt('g2', H(0.24 + 0.17 * tg, -0.05 + wv * 2), 0.16); b.line(['m', 'g0', 'g1'], 0.4); b.line(['g0', 'g2'], 0.4);
});
export const FORMS = { que, yu, she, ying, lu, he };
export const FORM_NAMES = Object.keys(FORMS);
