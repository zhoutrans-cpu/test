// 天舟：深蓝漆木、铜包角的龙舟。搭接的船板一道压一道，首柱裹着铜箍，往上长成龙颈，顶着一颗昂首张口的龙头（kit/longshou.js），颔下挂一盏冷白灯；桅上是立着的硬帆（立牌一样，所以倒起来像骨牌）。
// 一份几何三档精度：detail 2 特写（单艘） / 1 近处实例 / 0 中远实例 / -1 极远剪影。船头朝 +Z，龙骨底在原点，长约 26 米，桅高 21 米。
import * as THREE from 'three';
import { mat } from '../../engine/mat.js';
import { V, clamp, lerp, smooth, TAU } from '../../lib/util.js';
import { DENG_SURF, gongdeng } from './gongdeng.js';
import { longshou } from './longshou.js';
import { Geo, box, lathe, sweep, grid, M4, M4e, memo } from './arch/prim.js';

// 纹样编号（写进 bake.y）
export const SM = { hull: 0, trim: 1, sail: 2, head: 3, lamp: 4, deck: 5, roof: 6, flag: 7, win: 8, rope: 9, silk: 10, tassel: 11, stump: 12, drum: 12, neck: 13, eye: 14, tooth: 15, mane: 16, fan: 17 }; // sail 是 5-4 塌下来的那面，fan 是兜着风的
/** 颔下铜锥的尖（旧称喙尖）与船灯在船自身坐标里的位置：手指就抵在锥尖上 */
export const BEAK = [0, 10.02, 16.95], LAMP = [0, 8.55, 15.3];

const Z = (t) => lerp(-11, 11.6, t);
const beam = (t) => 2.35 * (1 - Math.pow(clamp((t - 0.42) / 0.58), 2.3)) * (0.7 + 0.3 * smooth(t / 0.35));
const keel = (t) => 4.9 * Math.pow(clamp((t - 0.7) / 0.3), 2) + 1.7 * Math.pow(clamp((0.22 - t) / 0.22), 1.8);
const gun = (t) => 3.0 + 3.9 * Math.pow(clamp((t - 0.6) / 0.4), 2.0) + 2.0 * Math.pow(clamp((0.34 - t) / 0.34), 1.6);

/** 一面兜满风的帆：上窄下宽、两边略收，朝船头鼓出去，底边往上弯成弧。方方平平的一片，叠多了就成了纸箱。
 *  fine 2 特写 / 1 近处 / 0 中远 / -1 极远（八个面，只留收腰、弧底和鼓肚子三样）。横桁的暗线画在材质里，近处两档再加实物 */
function sail(G, z, y0, w, h, fine) {
  const [nu, nv] = fine > 1 ? [20, 20] : fine > 0 ? [8, 7] : fine === 0 ? [4, 4] : [2, 2], bow = 0.26 * w;
  const at = (u, v, off = 0) => { const x = u * 2 - 1, q = 1 - x * x, hw = (w / 2) * (1 - 0.20 * Math.pow(v, 1.3)) * (0.95 + 0.06 * Math.sin(v * Math.PI)); return V(x * hw, y0 + v * h + (1.35 * q - 0.25) * (h / 12) * (1 - v) ** 2 + 0.3 * q * v ** 3, z + bow * Math.pow(Math.max(0, q), 0.8) * (0.10 + 0.90 * Math.sin((0.16 + 0.80 * v) * Math.PI)) + off); };
  G.add(grid(nu, nv, (u, v) => ({ p: at(u, v), u: [(u - 0.5) * w, (v - 0.5) * h], ao: 0.75 + 0.25 * v }), { mode: SM.fan, hs: [w / 2, h / 2] }));
  if (fine < 1) return;
  const s = fine > 1 ? 14 : 4, n = fine > 1 ? 6 : 3, bar = (v, r, over, mode) => { const pts = []; for (let k = 0; k <= s; k++) { const p = at(k / s, v, r * 0.7); p.x *= over; pts.push(p); } G.add(sweep(ring(r, n), pts, { mode, caps: false })); };
  for (const v of [0.26, 0.5, 0.74]) bar(v, 0.075, 1.02, SM.rope); bar(1, 0.12, 1.08, SM.trim); if (fine > 1) bar(0, 0.045, 1, SM.rope);
}
const ring = (r, n, ry = r) => Array.from({ length: n }, (_, i) => [Math.cos((i / n) * TAU) * r, Math.sin((i / n) * TAU) * ry]);

/** deng=false 时特写档不带颔下的灯：换成单独挂上去、会垂会晃的宫灯（kit/gongdeng.js，挂点 HOOK）。fore=false 时不带前桅前帆（另用 foreRig，好在“立着”和“倒了一半”之间换） */
export const HOOK = [0, 9.72, 15.72];
const HC = [0, 10.62, 14.95], HS = 1.1;   // 龙头的颅心与大小
const NS = 12;                            // 一舷十二道船板
/** 船壳上一点：t 船长 0..1，w 从龙骨往上第几道船板（带小数），s 左右，off 往外鼓多少米 */
const hullAt = (t, w, s, off = 0) => { const a = (clamp(w / NS) * Math.PI) / 2, sn = Math.sin(a), b = beam(t), k = keel(t), g = gun(t), y = Math.pow(1 - Math.cos(a), 0.86); return { p: V(s * (Math.pow(sn, 0.82) * b * (0.86 + 0.14 * y) + off * sn), k + (g - k) * y - off * Math.cos(a), Z(t)), y: (g - k) * y, g: g - k, k: y }; };
/** 前帆：wreck=false 完好；true 倒了一半——帆索断了，竹骨像折扇一样塌下来、斜斜地散开，断绳垂着。绳子和布按船被抵住（前倾 35 度）时的“朝下”来垂 */
export const foreRig = (wreck = false) => memo('fore|' + wreck, () => {
  const G = new Geo(), DN = V(0, -0.819, 0.574);
  if (!wreck) { G.add(lathe([[0.18, 0], [0.12, 11]], 10, { mode: SM.rope }), M4(0, 3, 6)); sail(G, 6.4, 6.4, 5.2, 6.2, 2); for (const s of [1, -1]) G.add(cord(V(s * 2.45, 6.2, 6.5), V(s * 1.0, 4.5, 9.4), 0.15)); return G; } // 帆脚索：从两个帆角拉到船头
  // 断桅：下半截还立着，断口劈开；上半截挂着帆往右前方歪
  G.add(lathe([[0.2, 0], [0.16, 6.6], [0.13, 6.9], [0.05, 7.5], [0.001, 7.9]], 10, { mode: SM.rope }), M4(0, 3, 6)); const top = V(2.6, 14.6, 8.4), brk = V(0.1, 9.4, 6.1); G.add(sweep(ring(0.13, 8), [brk, brk.clone().lerp(top, 0.5), top], { mode: SM.rope }));
  for (let i = 0; i < 5; i++) { const a = i * 1.3; G.add(sweep(ring(0.035, 4), [V(Math.cos(a) * 0.09, 9.3, 6 + Math.sin(a) * 0.09), V(Math.cos(a) * 0.16, 10.0 + 0.12 * i, 6 + Math.sin(a) * 0.18)], { mode: SM.rope, scale: (k) => 1 - 0.8 * k })); }
  const n = 7, W = 7.2, L = (i) => { const u = i / (n - 1), th = lerp(-0.10, 0.62, Math.pow(u, 1.25)), o = V(-3.2 + 0.7 * u, 5.7 + 2.9 * u, 7.0 + 0.2 * u), c = W * (1 - 0.12 * u); return { o, d: V(Math.cos(th) * c, Math.sin(th) * c, 0.9 * u), th }; };
  const at = (u, i, sag, bul) => { const { o, d } = L(i); return o.clone().addScaledVector(d, u).addScaledVector(DN, sag).add(V(0, 0, bul)); };
  // 竹骨之间的布：松了，往下兜出一个个弧
  for (let i = 0; i < n - 1; i++) G.add(grid(18, 8, (u, v) => { const a = at(u, i, 0, 0), b = at(u, i + 1, 0, 0), gap = a.distanceTo(b), loose = 0.10 + 0.55 / (0.7 + gap), s = Math.sin(v * Math.PI); return { p: a.lerp(b, v).add(V(0, 0, 0.25 * Math.sin(u * Math.PI))).addScaledVector(DN, s * loose * (0.8 + 0.35 * Math.sin(u * 9 + i * 2))).add(V(0, 0, 0.10 * s * Math.sin(u * 23 + i))), u: [(u - 0.5) * W, ((i + v) / (n - 1) - 0.5) * 7.4], ao: 0.62 + 0.38 * Math.abs(1 - 2 * v) }; }, { mode: SM.sail, hs: [W / 2, 3.7] }));
  for (let i = 0; i < n; i++) { const P = []; for (let k = 0; k <= 10; k++) P.push(at(-0.03 + (k / 10) * 1.06, i, 0, 0.25 * Math.sin((k / 10) * Math.PI) + 0.07)); G.add(sweep(ring(0.085, 7), P, { mode: SM.trim })); }
  // 绳：从竹骨梢头拉回断桅的，和断了以后一头垂着的
  for (let i = 1; i < n; i += 1) G.add(cord(at(1.0, i, 0, 0.1), top.clone().lerp(V(3.9, 12.6, 8.6), 0.5), 0.35, 0.028));
  const loose = (p, len, sw, r = 0.034) => { const P = []; for (let k = 0; k <= 12; k++) { const u = k / 12; P.push(p.clone().addScaledVector(DN, u * len).add(V(sw * Math.sin(u * 2.4) * 0.5, 0, 0).add(V(0.12 * Math.sin(u * 7), 0, 0)))); } G.add(sweep(ring(r, 6), P, { mode: SM.rope })); G.add(lathe([[0.001, -0.10], [r * 2.4, -0.05], [r * 2.6, 0.02], [r * 1.2, 0.09], [0.001, 0.10]], 8, { mode: SM.rope }), new THREE.Matrix4().makeTranslation(...P[12].toArray())); };
  loose(at(1.0, 0, 0, 0.1), 2.6, 0.7); loose(at(1.02, 3, 0, 0.1), 4.4, -0.8); loose(top.clone(), 3.6, 0.9); loose(at(-0.02, 5, 0, 0.1), 3.4, 0.5); loose(at(0.35, 0, 0, 0.1), 1.7, -0.3);
  return G;
});
const cord = (a, b, sag = 0.3, r = 0.03) => { const P = []; for (let i = 0; i <= 8; i++) { const u = i / 8; P.push(a.clone().lerp(b, u).add(V(0, -sag * 4 * u * (1 - u), 0))); } return sweep(ring(r, 5), P, { mode: SM.rope, caps: false }); };

export function shipGeo(detail = 1, { deng = true, fore = true } = {}) {
  return memo('ship|' + detail + deng + fore, () => {
    const G = new Geo(), D = detail;
    if (D < 0) { // 剪影：两片船舷 + 一面帆 + 船首一片
      const P = [[0, 0, 0], [2.3, 3.2, -2], [-2.3, 3.2, -2], [1.6, 4.6, -11], [-1.6, 4.6, -11], [0, 9.6, 14.5]].map(([x, y, z]) => G.v(x, y, z, Math.sign(x) * 0.9, x ? 0.35 : -0.4, 0.2, z, y, 0.8, SM.hull));
      G.t(P[0], P[1], P[5]); G.t(P[0], P[5], P[2]); G.t(P[0], P[3], P[1]); G.t(P[0], P[2], P[4]); G.t(P[0], P[4], P[3]); G.t(P[1], P[3], P[4]); G.q(P[1], P[4], P[2], P[5]);
      sail(G, 0.4, 6.4, 8.2, 12, -1); sail(G, 6.4, 6.4, 5.2, 6.2, -1); return G;
    }
    // 船壳：两舷一张网。特写档按搭接船板起棱：上一道的下沿压在下一道外面，侧光一打就是一道道影子
    const nu = [10, 24, 80][D], nv = [4, 12, NS * 6][D], FR = [0, 0.07, 0.52];
    G.add(grid(nu, nv, (u, v, i, j) => { const q = Math.abs(j - nv / 2), s = j < nv / 2 ? -1 : 1, w = D > 1 ? Math.floor(q / 3) + FR[q % 3] : (q / (nv / 2)) * NS, fr = w - Math.floor(w), h = hullAt(u, w, s, D > 1 && fr > 0 ? 0.105 * (1 - fr) * Math.min(1, beam(u) * 2) : 0); return { p: h.p, u: [Z(u), h.y], ao: 0.55 + 0.45 * h.k, hs: [w, h.g - h.y] }; }, { mode: SM.hull, flip: true }));
    // 甲板
    G.add(grid([6, 12, 24][D], 1, (u, v) => { const t = u * 0.93, b = beam(t) * 0.97; return { p: V((v * 2 - 1) * b, gun(t) - 0.75, Z(t)), u: [(v * 2 - 1) * b, Z(t)], ao: 0.6 }; }, { mode: SM.deck }));
    if (D) for (const s of [1, -1]) { const p = []; const n = D > 1 ? 40 : 12; for (let i = 0; i <= n; i++) { const t = (i / n) * 0.985; p.push(V(s * beam(t) * 1.02, gun(t) + 0.04, Z(t))); } G.add(sweep(ring(0.14, D > 1 ? 8 : 4, 0.2), p, { mode: SM.trim })); }
    if (D > 1) { // 护舷木两道、舷墙的立柱与扶手
      for (const s of [1, -1]) {
        for (const w of [8.05, 10.05]) { const p = []; for (let i = 0; i <= 44; i++) p.push(hullAt((i / 44) * 0.985, w, s, 0.10).p); G.add(sweep([[-0.05, -0.10], [0.06, -0.09], [0.09, 0], [0.06, 0.09], [-0.05, 0.10], [-0.09, 0]], p, { mode: w > 9 ? SM.trim : SM.rope })); }
        const r = []; for (let i = 0; i <= 40; i++) { const t = 0.30 + (i / 40) * 0.655; r.push(V(s * beam(t) * 1.0, gun(t) + 0.66, Z(t))); if (i % 2 === 0) G.add(lathe([[0.045, 0], [0.032, 0.12], [0.032, 0.46], [0.05, 0.56], [0.03, 0.62]], 6, { mode: SM.rope }), M4(s * beam(t) * 1.0, gun(t) + 0.06, Z(t))); } G.add(sweep(ring(0.055, 6, 0.045), r, { mode: SM.trim }));
      }
      // 首柱：龙骨翻上来的一根大方木，每隔一段裹一道铜箍，往上接龙颈
      const K = []; for (let i = 0; i <= 26; i++) { const t = 0.34 + (i / 26) * 0.655; K.push(V(0, keel(t) - 0.10, Z(t) + 0.02)); } for (const [y, z] of [[5.7, 11.86], [6.5, 12.24], [7.3, 12.66]]) K.push(V(0, y, z)); const cv = new THREE.CatmullRomCurve3(K), KP = cv.getSpacedPoints(60), pr = [[-0.19, -0.26], [0.19, -0.26], [0.22, -0.20], [0.22, 0.24], [-0.22, 0.24], [-0.22, -0.20]]; G.add(sweep(pr, KP, { mode: SM.rope }));
      for (let i = 14; i < 60; i += 5) { const q = KP[i], T = KP[i + 1].clone().sub(KP[i - 1]).normalize(); G.add(sweep(pr.map(([a, b]) => [a * 1.18, b * 1.16]), [q.clone().addScaledVector(T, -0.13), q.clone().addScaledVector(T, 0.13)], { mode: SM.trim })); }
      // 船首两侧各挂一只四爪铁锚
      for (const s of [1, -1]) { const A = hullAt(0.80, 11.2, s, 0.16).p, DN = V(0, -0.819, 0.574), z = V(1, 0, 0), M = new THREE.Matrix4().makeBasis(z, DN.clone().negate(), z.clone().cross(DN.clone().negate())).setPosition(A.clone().addScaledVector(DN, 2.15).add(V(s * 0.30, 0, 0))), a = new Geo(); a.add(lathe([[0.03, 0], [0.085, 0.05], [0.07, 0.8], [0.05, 1.5], [0.03, 1.56]], 10, { mode: SM.rope })); a.add(sweep(ring(0.03, 6), Array.from({ length: 13 }, (_, i) => V(Math.sin(i / 12 * TAU) * 0.12, 1.64 + Math.cos(i / 12 * TAU) * 0.12, 0)), { mode: SM.trim, up: V(0, 0, 1) }));
        for (let i = 0; i < 4; i++) { const b = (i / 4) * TAU + 0.4, P = [[0.02, 0.06], [0.28, -0.02], [0.50, 0.16], [0.60, 0.46]].map(([r, y]) => V(Math.cos(b) * r, y, Math.sin(b) * r)); a.add(sweep([[-0.05, -0.04], [0.05, -0.04], [0.07, 0.04], [-0.07, 0.04]], new THREE.CatmullRomCurve3(P).getPoints(8), { mode: SM.rope, up: V(0, 1, 0.01), scale: (k) => 1 + 0.5 * k - 1.35 * Math.max(0, k - 0.7) * 2.4 })); } G.add(a, M); G.add(cord(A.clone().add(V(-s * 0.1, 0.35, 0)), A.clone().addScaledVector(DN, 0.42).add(V(s * 0.30, 0, 0)), 0.02, 0.04)); }
    }
    // 龙颈：从首柱里长出来，正面是一节节腹板，两侧披鳞，脊上一排鳍
    const nk = [V(0, 4.9, 10.2), V(0, 6.3, 11.35), V(0, 7.7, 12.35), V(0, 8.9, 13.15), V(0, 9.75, 13.85), V(0, 10.25, 14.35)], c = new THREE.CatmullRomCurve3(nk), m = [4, 9, 34][D], ra = [6, 10, 28][D];
    { const P = c.getSpacedPoints(m); let L = 0; const l = P.map((p, i) => (i ? (L += p.distanceTo(P[i - 1])) : 0)); G.add(grid(ra, m, (u, v, i, j) => { const T = P[Math.min(m, j + 1)].clone().sub(P[Math.max(0, j - 1)]).normalize(), F = V(0, -T.z, T.y), a = u * TAU, k = lerp(1.12, 0.80, v), fl = 0.5 + 0.5 * Math.cos(a), seg = D > 1 ? 0.045 * fl * fl * (1 - Math.abs(((l[j] / 0.42) % 1) * 2 - 1)) : 0; return { p: P[j].clone().add(V(Math.sin(a) * 0.56 * k, 0, 0)).addScaledVector(F, (Math.cos(a) * 0.80 - 0.10 * fl * fl) * k + seg), u: [u - (u > 0.5 ? 1 : 0), l[j]], ao: 0.8 }; }, { mode: SM.neck, flip: false }));
      if (D > 1) for (let i = 2; i < 13; i++) { const q = P[Math.round((i / 13) * m)], T = P[Math.min(m, Math.round((i / 13) * m) + 1)].clone().sub(q).normalize(), B = V(0, T.z, -T.y).negate(); const F = V(0, T.z, -T.y); const o = q.clone().addScaledVector(F, 0.62 * lerp(1.12, 0.8, i / 13)); G.add(sweep([[0.05, -0.30], [0.05, 0.24], [-0.05, 0.24], [-0.05, -0.30]], [o, o.clone().addScaledVector(F, 0.34).addScaledVector(T, -0.10), o.clone().addScaledVector(F, 0.62).addScaledVector(T, -0.34)], { mode: i % 2 ? SM.trim : SM.neck, up: T, scale: (k) => 1 - 0.9 * k * k })); void B; } }
    G.add(longshou(D, { head: SM.head, trim: SM.trim, tooth: SM.tooth, eye: SM.eye, tongue: SM.tassel, mane: SM.mane }), M4(HC[0], HC[1], HC[2], 0, HS));
    // 桅、帆
    G.add(lathe([[0.26, 0], [0.2, 16.6], [0.1, 18]], [3, 6, 12][D], { mode: SM.rope }), M4(0, 2.4, 0)); if (D) G.add(lathe([[0.001, 0], [0.32, 0.25], [0.18, 0.6], [0.3, 0.95], [0.001, 1.6]], D > 1 ? 14 : 6, { mode: SM.trim }), M4(0, 20.2, 0));
    sail(G, 0.45, 6.4, 8.2, 12, D); if (D < 2) { G.add(lathe([[0.18, 0], [0.12, 11]], [3, 5][D], { mode: SM.rope }), M4(0, 3, 6)); sail(G, 6.4, 6.4, 5.2, 6.2, D); } else if (fore) G.add(foreRig(false));
    // 尾楼
    const bx = (w, h, d, x, y, z, mm, b = 0.05) => G.add(box(w, h, d, D ? b : 0, mm), M4(x, y, z));
    bx(3.3, 2.3, 4.2, 0, 5.0, -7.9, SM.win); 
    const rf = [[-2.6, -0.1], [-2.3, 0.22], [-1.2, 0.75], [0, 1.35], [1.2, 0.75], [2.3, 0.22], [2.6, -0.1], [2.2, -0.02], [0, 0.6], [-2.2, -0.02]]; G.add(sweep(rf, [V(0, 6.2, -10.7), V(0, 6.05, -8.4), V(0, 6.2, -5.2)], { mode: SM.roof }));
    if (D) { G.add(sweep(ring(0.1, 5), [V(0, 7.55, -10.9), V(0, 7.45, -8.4), V(0, 7.6, -5.0)], { mode: SM.trim })); }
    // 船尾一对长幡
    for (const s of [1, -1]) { if (D) G.add(lathe([[0.07, 0], [0.05, 8]], 5, { mode: SM.rope }), M4(s * 1.55, 4.2, -10.6)); const fu = D > 1 ? 6 : 1, fv = D > 1 ? 14 : D ? 5 : 1; G.add(grid(fu, fv, (u, v) => ({ p: V(s * 1.55, 11.9 - v * 6.2, -10.7 - u * 1.25 * (1 - 0.35 * v)), u: [(u - 0.5) * 1.2, v * 6.2], ao: 1 }), { mode: SM.flag, hs: [0.6, 3.1] })); }
    if (!D) return G;
    // 灯：喙下一盏
    if (deng) G.add(sweep(ring(0.03, 4), [V(0, 9.75, 15.75), V(0, 9.3, 15.4), V(0, 9.02, 15.3)], { mode: SM.trim }));
    if (deng && D > 1) G.add(lathe([[0.001, -0.42], [0.2, -0.4], [0.34, -0.12], [0.34, 0.14], [0.2, 0.4], [0.001, 0.42]], 20, { mode: SM.lamp }), M4(...LAMP));
    if (deng && D < 2) G.add(gongdeng(0.38, { fine: 0 }), M4(...LAMP)); // 方阵近处也是圆灯：绢面分瓣、上下铜盖、一束流苏，四百来面
    if (D > 1 && deng) { for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; G.add(sweep(ring(0.022, 5), [-0.44, -0.2, 0, 0.2, 0.44].map((y) => V(Math.cos(a) * (0.37 - Math.pow(Math.abs(y), 2) * 0.75), y, Math.sin(a) * (0.37 - Math.pow(Math.abs(y), 2) * 0.75))), { mode: SM.trim }), M4(...LAMP)); } for (const y of [-0.46, 0.46]) G.add(lathe([[0.001, -0.05], [0.24, -0.04], [0.26, 0.03], [0.001, 0.07]], 16, { mode: SM.trim }), M4(LAMP[0], LAMP[1] + y, LAMP[2])); }
    // 舷侧：一排圆盾
    const n = D > 1 ? 11 : 6; for (const s of [1, -1]) for (let i = 0; i < n; i++) { const t = 0.2 + (0.46 * i) / (n - 1); G.add(lathe([[0.001, 0.13], [0.12, 0.1], [0.16, 0.03], [0.36, 0.05], [0.42, 0]], D > 1 ? 18 : 6, { mode: SM.trim }), M4e([s * beam(t) * 1.03, gun(t) - 0.42, Z(t)], [0, 0, -s * Math.PI / 2])); }
    if (D > 1) { // 斜拉的缆索、绞盘、甲板箱
      for (const s of [1, -1]) for (const [a, b] of [[[0, 18.5, 0], [s * 2.1, 3.1, -5]], [[0, 18.5, 0], [s * 2.3, 3.3, -1.6]], [[0, 18.5, 0], [s * 0.35, 9.3, 13.0]]]) G.add(cord(V(...a), V(...b), 0.3));
      G.add(lathe([[0.34, 0], [0.3, 0.15], [0.2, 0.3], [0.2, 0.6], [0.36, 0.72], [0.001, 0.76]], 16, { mode: SM.rope }), M4(0, 2.6, 3.2));
    }
    return G;
  }, true);
}

/** 船身材质。同一份着色源码：单艘与方阵只差 uniform，共用一个程序。 */
const SURF = /* glsl */`
  float m=bk.y; float fan=step(16.5,m); m=mix(m,2.,fan); float lampK=uLampK*mix(1.,mix(.26,1.,smoothstep(18.,75.,length(cameraPosition-wp))),uNear.x); /* 方阵里贴着镜头的灯压到看得出灯罩 */ float n1=vnoise(p*vec3(1.3,1.3,.5)+3.); float up=clamp(n.y*.5+.5,0.,1.); s.ao=mix(1.,.55+.45*up,.5);
  vec3 iron=vec3(.105,.125,.150); vec3 sil=vec3(.50,.53,.56);
  if(m<.5){ // 船壳：一道道长船板，对接缝错开，板头板边钉着铁钉；水线下包铜皮；上沿一排透光的小窗——窗越小，船越大
    float row=floor(bk.z), fr=bk.z-row, k=lod(2.2), kd=lod(6.); float bx=uv.x*.30+h11(row+2.)*7.; float bi=floor(bx), bf=fract(bx); float id2=h21(vec2(bi,row)); 
    float gr=vnoise(vec3(uv.x*1.1,uv.y*17.+row*5.,id2*9.))*.6+vnoise(vec3(uv.x*4.,uv.y*52.,3.))*.4; float butt=(1.-smoothstep(.006,.014,min(bf,1.-bf)))*k; float sm=max(smoothstep(.10,.0,fr)*.8,smoothstep(.93,1.,fr))*k;
    s.col=mix(vec3(.026,.046,.078),vec3(.105,.150,.205),.08+.62*id2*k+.30*n1)*(1.-.34*smoothstep(.45,.8,gr)*lod(9.)); s.metal=.12; s.rough=.46+.24*gr*k;
    s.col=mix(s.col,vec3(.15,.19,.235),smoothstep(.62,.95,n1*.6+gr*.5)*.35*k); /* 漆磨掉的地方 */
    float cu=1.-smoothstep(2.85,2.95,bk.z); { vec2 q=vec2(uv.x*1.1+.5*mod(row,2.),fr); float e=1.-smoothstep(.0,.03,min(abs(fract(q.x)-.5)*-1.+.5,1.)); s.col=mix(s.col,mix(vec3(.13,.17,.165),vec3(.24,.20,.15),h21(vec2(floor(q.x),row)+3.))*(.7+.5*n1)*(1.-.5*e*k),cu); s.metal=mix(s.metal,.8,cu); s.rough=mix(s.rough,.45,cu); }
    /* 钉帽：解析的坡度，近看是圆的 */
    vec2 nq=vec2((fract(uv.x*1.9)-.5)/1.9,(abs(fr-.5)-.34)*.34); float nr=length(nq), nb=1.-smoothstep(.016,.026,nr); s.col=mix(s.col,sil*.42,nb*kd*.9); s.metal=mix(s.metal,.8,nb*kd); vec2 ng=-nq/max(nr,1e-4)*nb*smoothstep(.002,.018,nr)*1.1*kd; ng.y*=sign(fr-.5); s.g=vec3(0.,ng.y,ng.x);
    s.col*=(1.-.72*sm)*(1.-.75*butt); s.ao=min(s.ao,1.-.5*sm);
    float wz=abs(fract(uv.x*.95)-.5)/.95, wy=abs(bk.w-1.02); float win=step(-8.6,uv.x)*step(uv.x,8.4)*(1.-smoothstep(.085,.10,wz))*(1.-smoothstep(.11,.125,wy)), wf=step(-8.6,uv.x)*step(uv.x,8.4)*(1.-smoothstep(.13,.145,wz))*(1.-smoothstep(.155,.17,wy)); float kw=lod(2.6); s.col=mix(s.col,sil*.6,wf*kw*(1.-win)); s.emit+=mix(uLampC,vec3(1.,.93,.80),.6)*win*kw*(.22+uLampK*1.1); s.rim=.8;
  } else if(m<1.5){ vec3 cu=mix(vec3(.60,.44,.23),sil,.22); float pt=vnoise(p*9.)*.45+vnoise(p*31.)*.35+vnoise(p*87.)*.2*lod(12.); s.col=cu*(.66+.42*n1)*(1.-.14*smoothstep(.4,.8,pt)); s.metal=.92; s.rough=.33+.16*pt; s.rim=1.2; } /* 铜件：老铜，磨亮的边 */
  else if(m<2.5){ // 硬帆：灰白的帆布，横竹、补缀的长条、一团祥云
    float v=uv.y/max(bk.w,.1); float h=uv.x/max(bk.z,.1); float k=lod(3.); float st=abs(fract(uv.x*.9)-.5); s.col=mix(vec3(.17,.19,.215),vec3(.30,.325,.35),.5+.5*v)*(.74+.42*vnoise(vec3(uv*vec2(.8,.35),3.))); s.col*=1.-.18*smoothstep(.46,.5,st)*k;
    float cl=yunwen(vec2(h*1.3+.5,v*1.55+.42)*1.); s.col=mix(s.col,vec3(.10,.12,.15),cl*.30*lod(.9)); s.col=mix(s.col,sil*.5,smoothstep(.90,.93,max(abs(h),abs(v)))*.7); s.metal=0.; s.rough=.8; s.sss=vec3(.20,.25,.31); s.h=(vnoise(vec3(uv*vec2(.7,2.6),7.))-.5)*.10;
    if(fan>.5){ /* 兜着风的帆：三道横桁的暗线，桁下兜出一道影；迎月的一侧亮、背月的一侧沉，边上一线冷光。远得只剩几个像素也认得出是鼓着的帆 */ float q=(v*.5+.5)*4.1667-.0833, f=abs(fract(q+.5)-.5), fw=max(fwidth(q),1e-4), in3=step(.5,q)*step(q,3.5); float ln=(1.-smoothstep(.030,.030+fw*1.2,f))*min(1.,.10/fw)*in3; float bel=smoothstep(.0,.45,fract(q))*smoothstep(1.,.75,fract(q));
      s.col*=mix(.44,1.30,smoothstep(.95,-.85,h))*(.86+.20*bel); s.col*=1.-.80*ln; s.col*=1.-.45*smoothstep(-.80,-1.,v); s.emit+=vec3(.50,.68,1.)*smoothstep(.86,.985,-h)*(.095+.07*(v*.5+.5)); } s.col*=1.+1.1*uHaze.w; s.sss*=1.+1.2*uHaze.w; /* 贴脸看的那艘，帆要比龙头亮一截，龙头才剪得出来 */
  } else if(m<3.5){ // 龙头：深蓝漆木上刻鳞，颌下一节节横板，凹处黑、凸处露出底下的灰蓝
    /* uv=(前后,上下)，龙头自己的单位。颌下：一片压一片的腹甲，弯成人字，唇口包一道铜边、边上一排小钉；两侧披鳞，越往鼻尖鳞越浅，吻侧刻一带卷云描金 */
    float w=vnoise(p*vec3(5.,5.,2.)), gn=vnoise(vec3(p.x*14.,p.y*14.,p.z*3.)), wn=vnoise(p*vec3(34.,34.,5.)); float k=lod(5.), k2=lod(16.); float side=smoothstep(.25,.7,abs(n.x)); float jaw=smoothstep(-.38,-.50,uv.y)*step(-.35,uv.x)*(1.-smoothstep(.80,.95,abs(n.x))), nose=smoothstep(1.12,1.34,uv.x), sc=(1.-jaw)*(1.-nose)*mix(.55,1.,smoothstep(.75,.2,uv.x))*mix(.35,1.,side);
    vec2 q=uv*5.2; vec3 l0=lin(q), lx=lin(q+vec2(.03,0.)), ly=lin(q+vec2(0.,.03)); vec2 lg=clamp(vec2(lx.x-l0.x,ly.x-l0.x)/.03,-1.6,1.6)*.035*5.2/1.1*sc*k;
    vec3 cu0=vec3(.60,.46,.27); float jx=p.x/1.1, pu=uv.x*4.6-abs(jx)*1.7, pl=fract(pu), pi=floor(pu); float lip=(1.-smoothstep(.10,.125,pl)), gap=1.-smoothstep(.0,.05*(1.+2.*(1.-k)),1.-pl); vec2 rq=vec2(fract(jx*9.)-.5,(pl-.25)*1.96); float rr=length(rq), rv=(1.-smoothstep(.17,.23,rr))*k2; float ps=vnoise(vec3(jx*9.,pu*2.2,3.)), fs=lin(vec2(jx*11.,pu*2.4)).x;
    s.col=mix(vec3(.036,.062,.102),vec3(.120,.168,.225),.22+.58*w)*(1.-.30*smoothstep(.5,.8,gn)*k)*(.86+.28*wn*k2); s.col=mix(s.col,s.col*mix(.34,1.9,l0.x)+cu0*smoothstep(.70,.95,l0.x)*.05,sc*k);
    float cl=yunwen(vec2(uv.x*2.1+.15,uv.y*2.5+.02))*smoothstep(.62,.72,uv.x)*side*smoothstep(-.20,-.10,uv.y)*(1.-smoothstep(.34,.42,uv.y)); float bald=smoothstep(.62,.86,gn*.55+w*.45); vec3 cu=mix(vec3(.60,.44,.23),sil,.22); s.metal=.25; s.rough=.40+.22*gn; s.col=mix(s.col,cu*.62*(.7+.5*gn),cl*.75*lod(3.)*(1.-.7*bald)); s.metal=mix(s.metal,.85,cl*.75*lod(3.)); s.col=mix(s.col,vec3(.19,.215,.235),bald*.30*(1.-jaw));
    vec3 jc=mix(vec3(.050,.076,.112),vec3(.190,.225,.262),smoothstep(1.,.15,pl)*.75+.25*ps)*(.80+.35*fs*k); jc=mix(jc,cu*(.55+.35*gn),lip*k); jc=mix(jc,cu*.85,rv); jc*=1.-.80*gap*k; s.col=mix(s.col,jc,jaw); s.metal=mix(s.metal,mix(.2,.9,max(lip*k,rv)),jaw); s.rough=mix(s.rough,mix(.50+.2*ps,.34,lip*k),jaw);
    { float mo=smoothstep(.27,.20,abs(jx))*smoothstep(.20,.45,uv.x)*(1.-smoothstep(1.40,1.52,uv.x))*smoothstep(-.33,-.27,uv.y)*(1.-smoothstep(.0,.05,uv.y-(uv.x-.9)*.10)); s.col=mix(s.col,vec3(.085,.018,.016),mo); s.rough=mix(s.rough,.8,mo); s.metal*=1.-mo; s.ao=mix(s.ao,.35,mo); } /* 口腔：暗红，不反光 */
    s.col*=.18+.92*smoothstep(.25,.95,bk.x); float pz=(smoothstep(.0,.03,pl)*(1.-smoothstep(.10,.15,pl))*.35-.20*smoothstep(.15,.3,pl)-smoothstep(.9,1.,pl)*.6); float rs=(1.-smoothstep(.18,.24,rr))*smoothstep(.02,.10,rr)*k2*jaw; s.g=vec3(-rq.x/max(rr,.02)*rs*1.1,lg.y,lg.x+jaw*k*pz-rq.y/max(rr,.02)*rs*1.1); s.rim=1.2; }
  else if(m<4.5){ s.col=vec3(.9); s.emit+=uLampC*lampK*(5.+3.*n1); s.rough=.6; }
  else if(m<5.5){ float k=lod(2.4); float b=abs(fract(uv.x*2.4)-.5); s.col=vec3(.10,.105,.115)*(.6+.8*h11(floor(uv.x*2.4)+7.))*(.7+.6*n1); s.col*=1.-.6*smoothstep(.44,.5,b)*k; s.rough=.7; s.metal=.1; s.h=-smoothstep(.44,.5,b)*.02*k; }
  else if(m<6.5){ float k=lod(2.6); float x=abs(fract(uv.y*2.6)-.5)*2.; s.col=vec3(.09,.115,.15)*(.5+.8*(1.-x*k)); s.h=(1.-x*x)*.07*k; s.metal=.15; s.rough=.62; } // 哑光的瓦：太亮滑的话，月光一扫就是一块块死白的平行四边形
  else if(m<7.5){ float h=uv.x/max(bk.z,.1); s.col=vec3(.045,.085,.17)*(.7+.6*n1); s.col=mix(s.col,sil*.75,smoothstep(.72,.8,abs(h))*.8); s.col=mix(s.col,sil*.6,yunwen(vec2(uv.x*.9+.5,uv.y*.8))*.6*lod(1.4)); s.rough=.75; s.sss=vec3(.05,.10,.2); }
  else if(m<8.5){ float k=lod(1.8); vec2 g=abs(fract(uv*vec2(.95,.7)+vec2(0.,.12))-.5); float pane=(1.-smoothstep(.34,.38,g.x))*(1.-smoothstep(.36,.40,g.y)); float lat=step(.12,abs(fract(uv.x*5.7)-.5))*step(.12,abs(fract(uv.y*5.7)-.5)); s.col=iron*.8*(.7+.5*n1); s.emit+=uLampC*pane*mix(.5,lat,lod(5.7))*.42*uLampK*step(abs(n.y),.5); s.metal=.4; s.rough=.5; }
  else if(m<9.5){ float gr=vnoise(vec3(p.x*9.,p.y*2.,p.z*2.)*1.5); s.col=vec3(.070,.078,.092)*(.6+.8*n1)*(.75+.4*gr); s.rough=.6; s.metal=.1; }
${DENG_SURF(10, 11).replaceAll('uLampK', 'lampK')}  if(m>11.5&&m<12.5){ // 军鼓：深蓝漆的鼓腔，一圈描金的云；bk.z 0 是腔，1 是蒙皮
    if(bk.z>.5){ float r=length(uv); float ag=vnoise(vec3(uv*9.,2.))*.6+vnoise(vec3(uv*31.,5.))*.4; s.col=mix(vec3(.42,.385,.32),vec3(.27,.235,.185),smoothstep(.35,.75,ag)*.6+smoothstep(.22,.42,r)*.5); s.rough=.62; s.metal=0.; s.sss=vec3(.10,.08,.05); }
    else { float v=uv.y; float cl=yunwen(vec2(uv.x*9.,(v-.5)*1.9+.42))*smoothstep(.36,.30,abs(v-.5)); float gd=max(cl,smoothstep(.015,.008,abs(abs(v-.5)-.335))); s.col=mix(vec3(.026,.060,.115)*(.75+.5*n1),vec3(.60,.46,.24),gd*.85); s.metal=gd*.8; s.rough=.26+.12*gd; } }
  else if(m>12.5&&m<13.5){ // 龙颈：u 0 是正面（腹板），两侧是鳞
    float sd=abs(uv.x); float k=lod(3.2); float bel=1.-smoothstep(.105,.125,sd); vec2 q=vec2(uv.x*16.,uv.y*2.6); vec3 l0=lin(q), ly=lin(q+vec2(0.,.04)); float pl=fract(uv.y/.42), pg=smoothstep(0.,.12,pl)-smoothstep(.84,1.,pl); float w=vnoise(p*3.);
    s.col=mix(mix(vec3(.026,.044,.074),vec3(.125,.172,.230),l0.x*1.1)*(.7+.6*w),mix(vec3(.030,.042,.060),vec3(.150,.172,.195),pg)*(.7+.5*w),bel); s.col=mix(s.col,sil*.55,(1.-smoothstep(.004,.010,abs(sd-.115)))*k*.8); s.metal=.15; s.rough=.54; s.rim=.8;
    float ly2=clamp((ly.x-l0.x)/.04,-1.5,1.5); s.g=vec3(0.,.62*(ly2*2.6*.035*(1.-bel)+(smoothstep(.12,.0,pl)-smoothstep(.84,.98,pl))*.35*bel),.5*(ly2*2.6*.035*(1.-bel)+(smoothstep(.12,.0,pl)-smoothstep(.84,.98,pl))*.35*bel))*k; }
  else if(m>13.5&&m<14.5){ // 眼：一颗琉璃珠，外圈深蓝，虹膜泛着冷光，当中一道竖瞳；灯亮它就亮
    float pr=(bk.w-uv.y)/bk.w*3.14159; float an=uv.x*6.2831853; vec2 e=vec2(cos(an),sin(an))*pr; float ir=1.-smoothstep(.98,1.06,pr), pu=1.-smoothstep(.0,.05,abs(e.x)-.22*sqrt(max(0.,1.-e.y*e.y*1.35))); float st=.75+.25*sin(an*26.); vec3 lc=mix(uLampC,vec3(1.,.95,.86),.35);
    s.col=mix(vec3(.02,.03,.05),mix(vec3(.10,.17,.26),vec3(.52,.62,.70),smoothstep(1.,.25,pr))*st,ir)*(1.-pu); s.emit+=lc*ir*(1.-pu)*st*smoothstep(1.15,.2,pr)*(.10+.95*max(uLampK,uNear.w)); s.rough=.07; s.metal=0.; }
  else if(m>15.5){ // 鬃与须：木雕的一绺一绺，顺着长向刻细槽，蓝漆的梢头扫一层铜粉，铜的那几绺根上发黑
    float k=bk.w, a=uv.x, gv=abs(fract(a*4.6+.35*sin(k*5.)+.5)-.5)*2., g=vnoise(vec3(a*9.,uv.y*3.,bk.z*7.)); float l=lod(9.); vec3 cu=mix(vec3(.60,.44,.23),sil,.22); vec3 bl=mix(vec3(.034,.060,.100),vec3(.120,.170,.230),.3+.5*g); float gd=mix(smoothstep(.45,.98,k)*.85,1.,bk.z); s.col=mix(bl,cu*(.62+.4*g),gd)*mix(1.,.40+.72*smoothstep(.0,.55,gv),l)*mix(.35,1.,smoothstep(.0,.30,k)); s.metal=mix(.2,.9,gd); s.rough=.40+.18*g; s.rim=1.1; }
  else if(m>14.5){ float y=vnoise(p*30.); s.col=mix(vec3(.50,.47,.40),vec3(.30,.26,.20),y*.6); s.metal=0.; s.rough=.38; s.rim=1.4; s.sss=vec3(.12,.11,.09); }
  s.rough=mix(s.rough,.95,uNear.y); s.metal*=1.-uNear.y; s.rim*=1.-.8*uNear.y; s.col*=1.-.45*uNear.y; /* 当背景板的时候：不反光、压暗，别抢前面的人 */
  s.emit+=s.col*vec3(.70,.84,1.)*uNear.z*(m>1.5&&m<2.5?.55:1.-.55*s.metal)*pow(clamp(dot(n,vec3(.62,-.10,.78))*.5+.5,0.,1.),3.)*s.ao*bk.x; /* 从镜头这边、下方托上来的一层冷光：贴脸仰看的那艘，朝下的肚皮和颈子才不会沉成死黑 */
  { float d=length(p-vec3(0.,10.02,16.95)); float hz=uHaze.w*(1.-exp(-max(d-3.5,0.)/13.)); s.col*=1.-hz; s.emit=s.emit*(1.-.6*hz)+uHaze.rgb*hz; s.rim*=1.-.7*hz; } // 越往船尾越沉进天色里：大，靠的是远
`;
export function shipMat({ vert = '', vdecl = '', uniforms = {}, decl = '', surf = '' } = {}) {
  return mat({ color: 0xffffff, bake: true, side: THREE.DoubleSide, rim: 0.9, vert, vdecl, decl: 'uniform vec3 uLampC; uniform float uLampK; uniform vec4 uHaze; uniform vec4 uNear;' + decl, uniforms: { uNear: { value: new THREE.Vector4(0, 0, 0, 0) }, uHaze: { value: new THREE.Vector4(0, 0, 0, 0) }, uLampC: { value: new THREE.Color(0.80, 0.90, 1.0) }, uLampK: { value: 1 }, ...uniforms }, surf: SURF + surf });
}
