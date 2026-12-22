// 补天实验台：0-1 拢着的灯、0-2 点石成天、0-3 前半 最后一块。
import { SHOTS } from '../src/script.js';
import '../src/fx/index.js';
import '../src/cast/foshou.js';
import { nuwaHand } from '../src/sets/kit/nuwa.js';
import '../src/sets/butian.js';
import { at, lerp, win, kf, V } from '../src/lib/util.js';
const S = (id) => { const s = SHOTS.find((x) => x.id === id); return { id, dur: s.dur, lines: s.lines }; };
export default {
  shots: [
    { ...S('0-1'), run(t, u, c) {
      const sh = win(t, 3.5, 4.75, 0.15, 0.3) * (0.55 + 0.45 * Math.sin((t - 3.5) * 19)), dim = 1 - at(t, 5.45, 5.75, 'in');
      const s = c.set('butian', { mode: 'gap', lamp: dim, shake: sh, open: at(t, 0.3, 7, 'io') });
      c.view(s.cams['0-1'].a, s.cams['0-1'].b, at(t, -1, 7, 'io')).hand(0.012, 0.3); c.clip(1, 200);
      c.fx('motes', { pos: [0, 0.4, 14], area: [6, 6, 20], n: 160, colors: [0xffb080, 0xff8a50, 0x803010], int: 0.5 * dim + 0.05 });
      c.fadeIn(0.5);
    } },
    { ...S('0-2'), run(t, u, c) {
      const press = at(t, 3.1, 3.5, 'in'), lit = at(t, 3.48, 3.62, 'out'), out = at(t, 5, 8, 'lin'), R = 0.09;
      const D = Math.exp(kf(t, [[-1, Math.log(0.62)], [0.9, Math.log(0.95)], [2.2, Math.log(2.7)], [3.4, Math.log(4.3)], [5, Math.log(7.2)], [8, Math.log(62), 'in']]));
      const s = c.set('butian', { mode: 'sky', nuwa: { pos: [1.75, 0.12, -0.5], nod: 0.10, tilt: 0.0, star: [0, 0, 0.35], col: [2.6 * lit, 2.5 * lit, 2.3 * lit], r: 0.75, gain: at(t, 1.7, 3.2) * lerp(1, 0.16, at(t, 5.2, 7.2)), rim: 1 } }); void s;
      const w = at(t, 0.6, 3.4, 'io'), w2 = at(t, 5, 8, 'io'); const lx = lerp(0.85 * w, 3.0, w2), ly = lerp(-0.18 * w, -3.5, w2);
      c.cam([lx * 0.9, ly + 0.05 * D, D], [lx, ly, 0], 35).hand(0.004 * D, 0.3); c.clip(0.05 * D, 300);
      // 手：先托上来，再把石头按进天幕
      const h = nuwaHand(c.actor('foshou', '女娲')).mode('nebula', at(t, 0.75, 1.3)).lampColor(0xfff0d8), g = at(t, 2.35, 3.2), up = at(t, 0.75, 1.9, 'out'); const mix = (a, b) => a.map((v, i) => lerp(v, b[i], g));
      h.scale(1).pose('cup', 0.75).pose('press', g).aim(mix([-0.9, 0.25, -0.35], [-0.40, 0.90, 0.15]), mix([0.25, 0.95, 0.1], [-0.25, -0.1, -1])).breathe(t, 0.8 * (1 - g)); h.at(0, 0, 0);
      const a = h.point('palm'), b = h.point('tip0'), pa = V(0, -R * 0.75 - 1.7 * (1 - up), 0).sub(a), pb = V(0.03, -0.02, R * 0.9 + 0.12 * (1 - press)).sub(b); h.at(pa.lerp(pb, g)); h.lamp(lit * 0.5, { r: 0, at: [0, 0, 0.1] }).fade(lerp(0.32, 0.86, g));
      c.fx('shitou', { pos: [0, 0, 0], r: R, rot: [0.4, t * 0.12, 0.2], gem: at(t, 3.45, 3.95, 'out'), lit: lit * lerp(1, 0.75, at(t, 4, 5)), col: [1, 0.95, 0.86], star: lit * 0.8, glow: 9 });
      c.fx('tianque', { dir: [-lx * 0.9 * (1 / D), -(ly + 0.05 * D) / D, -1], size: Math.max(0.019, 0.24 / D), fill: kf(t, [[4.6, 0], [5.2, 0.9, 'out'], [8, 46, 'in']]), star: 1, seam: kf(t, [[5, 0.9], [7, 0.55], [8, 0.32]]), reach: kf(t, [[5, 6], [8, 16]]), gem: kf(t, [[4.8, 0.5], [6.5, 0.22], [7.4, 0.05]]), k: at(t, 4.6, 4.8) });
      c.key({ dir: [-0.6, 0.7, 0.6], col: 0xbcd0ff, int: lerp(1.6, 0.25, at(t, 3, 5)) }).fill({ dir: [0.8, 0.1, 0.3], col: 0x5a4a9a, int: 0.5 }); c.shadow([0, 0, 0], 1);
      c.fx('motes', { pos: [0, 0, 0], area: [2.5, 1.5, 1.5], n: 120, colors: [0xbfd4ff, 0x9aaaf0, 0x303a70], int: 0.4, size: [0.004, 0.012] });
      c.fadeIn(0.4);
    } },
    { ...S('0-3'), run(t, u, c) { // 前 4.5 秒；5 秒后接花果山
      const on = Math.max(win(t, 0.5, 1.8, 0.12, 0.10), win(t, 2.25, 2.95, 0.10, 0.10)), pr = Math.max(win(t, 0.32, 1.95, 0.2, 0.18), win(t, 2.05, 3.05, 0.2, 0.18)), b = at(t, 3.05, 3.5), R = 0.10, X = [-0.2 + 0.44 * b, 0.02 - 0.10 * b, 0.05 * (1 - pr) + 0.25 * b], tilt = 0.13 * at(t, 4.0, 4.5);
      c.set('butian', { mode: 'last', nuwa: { arm: 0, pos: [1.10, 0.34, -0.35], nod: 0.05 + 0.05 * b - tilt * 1.6, star: X, col: [1.5 * on, 0.42 * on, 0.13 * on], r: 0.55, gain: 1, rim: 1.5 } });
      c.cam([0.16, 0.04, 2.35], [0.22, 0.0, 0], 27).hand(0.006, 0.3); c.clip(0.05, 300);
      const h = nuwaHand(c.actor('foshou', '女娲')).mode('nebula', 1).lampColor(0xff7a3c), mix = (p, q) => p.map((v, i) => lerp(v, q[i], b));
      h.scale(1).pose('press').pose5({ thumb: [26 - 14 * (1 - pr), 6, -8] }).pose('relax', b * 0.9).aim(mix([-0.55, 0.8, 0.15], [-0.95, 0.12, 0.3]), mix([-0.25, -0.1, -1], [0.1, 0.95, 0.32])).breathe(t, 0.6).at(0, 0, 0);
      const p0 = h.point('tip0'), p1 = h.point('palm'), P = V(...X); h.at(P.clone().add(V(0.05, -0.02, R * 0.85 + 0.11 * (1 - pr))).sub(p0).lerp(P.clone().add(V(0, -R * 0.75, 0)).sub(p1), b)); h.lamp(on * 0.16, { r: 0, at: [X[0], X[1], X[2] + 0.1] }).fade(0.6);
      c.fx('shitou', { pos: X, r: R, rot: [0.5, 0.9, 0.2 + 0.25 * b], lit: on, star: 0, glow: 6, dust: 1 - 0.6 * at(t, 3.5, 3.9) });
      c.fx('tianque', { dir: [0.262, -0.205, -1], size: 0.115, seam: kf(t, [[-0.5, 1], [3.4, 0.22]]), reach: 9, star: 0.9, gem: 0.045, glow: 0.3, k: 1 });
      c.fx('emitter', { key: '灰', pos: [X[0] - 0.05, X[1] + 0.05, X[2] + 0.05], at: 3.5, over: 0.3, burst: false, until: 3.85, n: 60, dir: [-1, 0.25, 0.1], cone: 16, speed: [0.35, 1.0], drag: 2.2, life: [0.8, 1.4], size: [0.05, 0.13], grow: [0.4, 1, 1.6], colors: [0x8a8780, 0x6a6864, 0x3a3a3c], sprite: 'smoke', add: 0, lit: 0.6, k: 0.5, curl: 0.12, grav: 0 });
      c.fx('emitter', { key: '屑', pos: [X[0] - 0.05, X[1] + 0.05, X[2] + 0.05], at: 3.5, over: 0.25, until: 3.8, n: 90, dir: [-1, 0.2, 0.15], cone: 22, speed: [0.4, 1.4], drag: 1.6, life: [0.7, 1.3], size: [0.003, 0.009], colors: [0xc8c4b8, 0x9a968c, 0x4a4844], sprite: 'glow', add: 0, lit: 0.8, curl: 0.2, grav: 0.15 });
      c.key({ dir: [-0.5, 0.8, 0.7], col: 0xbcd0ff, int: 1.15 }).fill({ dir: [0.8, 0.1, 0.3], col: 0x5a4a9a, int: 0.4 }); c.shadow(X, 0.6); c.light(0, [X[0], X[1], X[2] + 0.3], 0xff7a3c, 0.25 * on);
      c.focus(X, 0.12);
    } },
  ],
};
