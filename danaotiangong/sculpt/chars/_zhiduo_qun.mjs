// 蹲着的时候，虎皮裙、直裰下摆、布绦该是什么样：放映时那套布料只有几百个点，又要管走路又要管蹲，腿一抬就被顶成几片横支着的硬片。
// 所以蹲姿另铺：同一张格子（点数、长短与 zhiduo.js 的 QUN 一致），从腰口一节一节顺着身子往下走——胯、大腿、小腿融成一团软面，
// 遇到大腿就从上头搭过去，两腿当中兜下来，后摆落到地上往外堆。放映时认出是这个蹲姿，就拿它当衣摆的样子（见 wukong_gear.js 的 drape）。
// 试过真去解布：裙筒太窄，腿一折整圈会被顶上腰去；照着面铺，反倒就是布该有的样子。
import { INDEX, BONES } from '../../src/lib/skeleton.js';
import { QUN, qunAt } from '../../src/cast/zhiduo.js';
import { qrot, qinv, V_ } from './_zhiduo.mjs';
const { add, sub, dot, len, nrm, clamp, lerp, smooth } = V_;

/** pose：{ pos, rot }（模型空间）。→ { buT, hupi, dai:[布绦甲, 布绦乙], key }，点都换回胯的静止坐标 */
export function squat(rest, J, pose) {
  const FL = 0.012, at = (b) => pose.pos[INDEX[b]], H = { p: pose.pos[0], q: pose.rot[0] }, toH = (p) => add(qrot(H.q, sub(p, rest[0])), H.p), inv = qinv(H.q), back = (p) => add(qrot(inv, sub(p, H.p)), rest[0]), leg = ['L', 'R'].map((k) => [at('leg' + k), at('shin' + k), at('foot' + k)]), bl = toH([0, J.spine[1] + 0.02, 0]);
  const dCap = (p, a, b, r0, r1) => { const ab = sub(b, a), t = clamp(dot(sub(p, a), ab) / dot(ab, ab)); return len(sub(p, add(a, ab, t))) - lerp(r0, r1, t); };
  // 离身子多远：几只胶囊指数相加，凹的地方（两腿当中、腿根）自己填平一点，布不会贴进缝里。off 这一层多离开多少
  const dist = (off, p) => { const k = 0.034; let s = 0; for (const d of [len(sub(p, H.p)) - 0.118, len(sub(p, bl)) - 0.1, ...leg.flatMap((g) => [dCap(p, g[0], g[1], 0.094, 0.079), dCap(p, g[1], g[2], 0.079, 0.06)])]) s += Math.exp(-(d - off) / k); return Math.min(-k * Math.log(s) + k * 0.35, p[1] - FL - off * 0.4); };
  const grad = (off, p) => { const e = 0.002, f = (a) => { const q = p.slice(), r = p.slice(); q[a] += e; r[a] -= e; return dist(off, q) - dist(off, r); }; return nrm([f(0), f(1), f(2)]); };
  /** 从 p 往下铺一条：steps 每节的长短，az 朝外的方向，off(j) 第 j 节离身子多远 */
  const lay = (p, out, steps, off) => { const G = [p]; steps.forEach((L0, j) => { const o = off((j + 1) / steps.length); for (let e = 0; e < 6; e++) { let d = nrm([out[0] * 0.16, -1, out[2] * 0.16]); const f = dist(o, p); if (f < 0.004) { const n = grad(o, p), k = dot(d, n); if (k < 0) { d = sub(d, n.map((v) => v * k)); d = len(d) < 0.08 ? out : nrm(d); } } p = add(p, d, L0 / 6); const f2 = dist(o, p); if (f2 < 0) p = add(p, grad(o, p), -f2); } G.push(p); }); return G; };
  const outOf = (c) => { const o = sub(toH([c[0], 0, c[2]]), toH([0, 0, 0])); return nrm([o[0], 0, o[2]]); }, res = {};
  for (const [name, base, amp] of [['buT', 0, 0.022], ['hupi', 0.014, 0.017]]) {
    const { nu, nv } = QUN[name], X = []; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) X.push(qunAt(QUN[name], i / (nu - 1), j / (nv - 1)));
    const G = Array(nu * nv); for (let i = 0; i < nu; i++) { const th = (i / (nu - 1)) * 6.283, w = 0.5 + 0.5 * Math.sin(th * 7 + 1.7 * Math.sin(th * 2 + 0.6)) * (0.6 + 0.4 * Math.sin(th * 3 + 2)); /* 几道竖褶，粗细不匀，越往下越深；两层用同一套，外层才盖得住里层 */ lay(toH(X[i]), outOf(X[(nv - 1) * nu + i]), Array.from({ length: nv - 1 }, (_, j) => len(sub(X[(j + 1) * nu + i], X[j * nu + i]))), (v) => base + amp * w * smooth(v * 1.3)).forEach((p, j) => { G[j * nu + i] = p; }); }
    // 横着匀一匀：隔壁两条各走各的，会岔开成锯齿
    for (let k = 0; k < 3; k++) { const O = G.slice(); for (let j = 1; j < nv; j++) for (let i = 1; i < nu - 1; i++) { const a = O[j * nu + i - 1], b = O[j * nu + i + 1], c = O[j * nu + i]; let p = c.map((v, q) => v * 0.5 + (a[q] + b[q]) * 0.25); const f = dist(base, p); if (f < 0) p = add(p, grad(base, p), -f); G[j * nu + i] = p; } }
    res[name] = G.map(back);
  }
  res.dai = [[0.075, 0.36], [0.1, 0.29]].map(([x, l]) => lay(toH([x, 0.765, 0.112]), outOf([x * 0.55, 0, 0.1]), Array(7).fill(l / 7), (v) => 0.024 + 0.012 * Math.min(1, v * 2)).map(back)); // 布绦搭在虎皮外头，往两腿当中垂
  // 腿的样子：两条大腿、两条小腿在胯坐标里的方向，放映时照它认
  res.key = ['L', 'R'].flatMap((s) => [['leg', 'shin'], ['shin', 'foot']].flatMap(([a, b]) => qrot(inv, nrm(sub(at(b + s), at(a + s)))).map((v) => +v.toFixed(3)))); return res;
}
/** 存成文字：每个点三个 Int16，单位 0.1 毫米 */
export const pack = (P) => Buffer.from(Int16Array.from(P.flat(), (v) => Math.round(v * 1e4)).buffer).toString('base64');
