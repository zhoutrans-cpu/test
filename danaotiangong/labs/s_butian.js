// 补天实验台：0-1 拢着的灯、0-2 点石成天、0-3 前半 最后一块。
import { SHOTS } from '../src/script.js';
import '../src/fx/index.js';
import '../src/cast/nvwa.js';
import '../src/sets/butian.js';
import { cells } from '../src/sets/kit/wushi.js';
import { at, lerp, win, kf, hit, V } from '../src/lib/util.js';
const S = (id) => { const s = SHOTS.find((x) => x.id === id); return { id, dur: s.dur, lines: s.lines }; };

// —— 女娲：1 个单位 = 1 厘米（真人大小时），所以 scale 100；她朝画面右边，家在右下
const O3 = { thumb: [36, 12, 8], index: [47, 36, 14], mid: [18, 24, 12], ring: [8, 28, 14], pinky: [-4, 24, 14], spread: 0.4 }; // 拈花指：拇食二指拈石，余三指舒开
/** 一只手拈着石头送到 p：tips 正中就是石头 */
const hold = (n, side, p, o = {}) => { n.reach(side, p, side === 'R' ? { tips: true, fingers: [0.55, 0.8, 0.2], palm: [0.8, -0.3, 0.5], pole: [-0.2, -1, 0.25], ...o } : { tips: true, fingers: [0.6, 0.75, -0.3], palm: [0.7, -0.5, 0.6], pole: [-0.2, -1, -0.2], ...o }); n.hand(side).pose('pinch').pose5(O3); return n.hand(side); };

// —— 0-2　开天辟地的手工活：一块一块，越按越快
const S1 = V(17, 21, 2), UN = 4.4; // 第一块石头嵌进去的地方；一格的世界尺度
const PRESS = [[3.42, 'R'], [4.22, 'L'], [4.72, 'R'], [5.08, 'L'], [5.36, 'R'], [5.58, 'L']];
const fill02 = (t) => { const C = cells(); if (t < PRESS[0][0]) return -1; for (let i = 1; i < PRESS.length; i++) if (t < PRESS[i][0]) return C[i - 1].ord + 1e-3 + (C[i].ord - C[i - 1].ord - 2e-3) * ((t - PRESS[i - 1][0]) / (PRESS[i][0] - PRESS[i - 1][0])); return C[5].ord + (t - 5.58) * 1.6 + 46 * ((t - 5.58) / 2.2) ** 2.4; };
function s02(t, u, c) {
  c.set('butian', { mode: 'sky' }); const C = cells(), S0 = V(9, 13.5, 12), far = at(t, 4.4, 8, 'lin');
  const D = Math.exp(kf(t, [[-1, Math.log(25)], [0.7, Math.log(27)], [2.1, Math.log(62)], [3.3, Math.log(74), 'lin'], [4.6, Math.log(120)], [8, Math.log(760), 'in']])), unit = UN * lerp(1, 2.5, at(t, 4.6, 7.8));
  const cell = (i) => V(S1.x + C[i].q[0] * unit, S1.y + C[i].q[1] * unit, S1.z), n = c.actor('nvwa').scale(100).at(-38, -52, 0);
  // 头跟着手里那块走，慢半拍
  const up = at(t, 2.3, 3.3); n.face(80, 4 - 5 * far, 0).torso(6 - 8 * far, 6, 0).head(12 - 7 * up - 10 * far, 8, 4);
  n.wind([-1, 0.12 + 0.16 * far, -0.25], { len: lerp(1.9, 7.5, at(t, 4.2, 7.8)), spread: lerp(1, 5, at(t, 4.4, 7.8)), gain: lerp(0.15, 1, at(t, 0.8, 2.6)) * lerp(1, 0.7, at(t, 5, 7)), river: at(t, 4.8, 7.4) }).tail([-0.5, -1, -0.3], { len: 3.4, curl: 1.3 });
  // 两只手轮流：取石 → 送到 → 一按
  let star = S0, sk = 0; const stone = {};
  for (const side of ['R', 'L']) {
    const mine = PRESS.map((p, i) => [p[0], p[1], i]).filter((p) => p[1] === side), rest = side === 'R' ? V(2, 0, 20) : V(20, -4, -4), K = [[-1, side === 'R' ? S0 : V(6, -24, -8)]]; if (side === 'R') K.push([2.3, S0]);
    for (const [T, , i] of mine) { if (i) { const pv = mine[mine.findIndex((q) => q[2] === i) - 1]; const a = pv ? pv[0] : 3.5, gap = T - a; K.push([a + Math.min(0.12, gap * 0.2), pv ? cell(pv[2]) : V(6, -24, -8)], [a + gap * 0.5, rest]); } K.push([T, cell(i)]); }
    K.push([mine[mine.length - 1][0] + 0.12, cell(mine[mine.length - 1][2])], [7.2, side === 'R' ? V(24, 40, 8) : V(20, -6, 12)]);
    const p = kf(t, K), h = hold(n, side, p); h.breathe(t, 0.5); const next = mine.find((q) => t < q[0] + 0.02); // 手里的下一块
    if (next) { const i = next[2], a = i ? mine[mine.findIndex((q) => q[2] === i) - 1]?.[0] ?? 3.5 : -9, on = i ? at(t, a + (next[0] - a) * 0.45, next[0] - 0.05) : lerp(0.0, 0.5, at(t, 0.35, 1.7)) + 0.5 * at(t, 2.9, 3.4), show = i ? at(t, a + (next[0] - a) * 0.4, a + (next[0] - a) * 0.6) : 1; stone[side] = { p, on, show, i }; if (on > sk) { sk = on; star = p; } }
    if (!next) h.pose('release', at(t, mine[mine.length - 1][0], mine[mine.length - 1][0] + 0.5) * 0.8);
    c.fx('shitou', { key: side, pos: p, r: next ? 2.0 * stone[side].show + 1e-3 : 1e-3, rot: [0.5 + stone[side]?.i * 1.3 || 0.5, 0.6 + t * 0.12, 0.2], gem: next ? stone[side].on : 0, lit: next ? stone[side].on : 0, col: [1, 0.93, 0.82], star: next ? 0.35 * stone[side].on : 0, glow: 7, halo: next ? 0.8 * stone[side].on : 0 });
  }
  // 按进去的那一下
  let ding = 0; PRESS.forEach(([T], i) => { const k = hit(t, T, 5) * (i ? 0.6 : 1); if (k > ding) { ding = k; } if (k > sk) { sk = k; star = cell(i).add(V(0, 0, 5)); } });
  const amb = at(t, 3.45, 4.4); n.star(star, Math.max(sk * lerp(1.0, 1.5, ding), 0.55 * amb) * (1 - 0.5 * far), 0xffe9c4).k(1, { dark: Math.max(0.94 * (1 - at(t, 0.5, 2.4)), 0.9 * at(t, 5.2, 7)), edge: lerp(0.35, 1, at(t, 0.3, 2.0)), solid: 0.97, stars: lerp(0.18, 1, at(t, 4.4, 7)) });
  // 机位：指尖 → 半张脸 → 一路退到她小成一弯剪影
  const L0 = V(8, 14, 6), L1 = V(-3, 14.5, 2), L2 = V(-120, 10, 0), l = kf(t, [[0.5, L0], [2.1, L1], [4.4, V(0, 14, 0)], [8, L2, 'in']]);
  c.cam([l.x + 0.03 * D, l.y - 0.02 * D, D + l.z], l, 36).hand(0.0025 * D, 0.3); c.clip(D * 0.05, 9000);
  const cp = V(l.x + 0.03 * D, l.y - 0.02 * D, D + l.z), dir = S1.clone().sub(cp), Ds = dir.length();
  c.fx('tianque', { dir, size: unit / Ds, fill: fill02(t), crack: 0.5 * at(t, 1.6, 2.8) * (1 - at(t, 5, 6)), star: 1, seam: kf(t, [[3.4, 1], [6.4, 0.9], [8, 0.34]]), reach: kf(t, [[5, 7], [8, 26]]), settle: 0.16, gem: kf(t, [[3.4, 0.7], [6.0, 0.7], [8, 0.5]]), glow: 0.35, k: at(t, 1.5, 2.6) });
  c.fx('wushi', { t, fill: fill02, at: S1.toArray(), unit, from: 6, fly: 0.9, src: [-10, -90 - 160 * far, 60 + 80 * far], spread: lerp(40, 200, far), r: lerp(1.6, 4, far) });
  c.key({ dir: [-0.6, 0.7, 0.6], col: 0xbcd0ff, int: lerp(0.35, 0.7, at(t, 0.3, 1.6)) }).fill({ dir: [0.8, 0.1, 0.3], col: 0x5a4a9a, int: 0.4 }); c.shadow(S0, 30);
  c.fx('motes', { pos: [0, 10, 10], area: [60, 40, 40], n: 140, colors: [0xbfd4ff, 0x9aaaf0, 0x303a70], int: 0.4, size: [0.08, 0.25] });
  c.post({ bloom: 0.7, bloomThr: 0.8 }); c.fadeIn(0.25);
}
function s03(t, u, c) { s02(3, 0, c); }

export default {
  shots: [
    { ...S('0-1'), run(t, u, c) {
      const sh = win(t, 3.5, 4.75, 0.15, 0.3) * (0.55 + 0.45 * Math.sin((t - 3.5) * 19)), dim = 1 - at(t, 5.45, 5.75, 'in');
      const s = c.set('butian', { mode: 'gap', lamp: dim, shake: sh, open: at(t, 0.3, 7, 'io') });
      c.view(s.cams['0-1'].a, s.cams['0-1'].b, at(t, -1, 7, 'io')).hand(0.012, 0.3); c.clip(1, 200);
      c.fx('motes', { pos: [0, 0.4, 14], area: [6, 6, 20], n: 160, colors: [0xffb080, 0xff8a50, 0x803010], int: 0.5 * dim + 0.05 });
      c.fadeIn(0.5);
    } },
    { ...S('0-2'), run: s02 }, { ...S('0-3'), run: s03 },
  ],
};
