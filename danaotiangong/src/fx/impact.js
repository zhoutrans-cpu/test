// 打击感：命中、冲击波、分身的一团烟、针变柱。节奏统一为“一两帧强闪 → 快速扩张 → 慢慢消散”。
import * as THREE from 'three';
import { defineFx } from '../engine/registry.js';
import { clamp, smooth, ease, lerp, V, TAU } from '../lib/util.js';
import { Emitter, combo, rgb, pt, pair } from './particles.js';
import { Disc, Strip, cols } from './energy.js';

/** 径向冲击模糊：以世界点为中心。只在最初几帧，给眼睛一记“撞”。 */
export function punch(c, pos, k) {
  if (k < 0.003) return; const s = c.stage, cp = s.camPos, f = s.camLook.clone().sub(cp).normalize(), r = V().crossVectors(f, s.camUp).normalize(), u = V().crossVectors(r, f), d = pt(pos).sub(cp), z = d.dot(f); if (z < 0.1) return;
  const h = Math.tan((s.fov * Math.PI) / 360) * z, x = d.dot(r) / (h * (s.win ? 2.2 : s.aspect)), y = d.dot(u) / h; if (Math.abs(x) > 1.3 || Math.abs(y) > 1.3) return; const p = s.post.p; if (k > p.radial) { p.radial = k; p.radialC = [x * 0.5 + 0.5, y * 0.5 + 0.5]; }
}
const dustPre = { burst: true, over: 0.06, n: 64, shape: 'ring', cone: 16, radial: 0.93, grav: -0.1, curl: 0.2, curlF: 0.8, curlS: 0.3, sprite: 'smoke', grow: [0.25, 1, 1.8], growAt: 0.3, colors: [0xcfc3b2, 0xbfb6aa, 0xaaa6a2], int: 1.15, add: 0, lit: 1, fade: [0.03, 0.85], spin: 0.3, noise: [1.8, 0.5, 0.35], order: 6 };

defineFx('shock', (stage) => {
  const A = new Disc(12), B = new Disc(12), G = new Disc(5), F = new Disc(13), D = new Emitter(stage, dustPre), E = new Emitter(stage, { burst: true, n: 120, shape: 'ring', life: [0.3, 1.1], radial: 0.9, cone: 25, drag: 2.2, grav: 3, sprite: 'spark', stretch: 0.035, size: [0.004, 0.012], int: 11, fade: [0.01, 0.5], twinkle: 0.4 });
  return combo({ A, B, G, F, D, E }, (o, c) => {
    const x = (o.t ?? c.t) - (o.at ?? 0), r = o.r ?? 3, dur = o.dur ?? 0.7, k = o.k ?? 1, col = cols(o), P = pt(o.pos, V()), gy = o.ground, sd = (o.seed || 0) + 1; for (const q of [A, B, G, F]) q.root.visible = false; D.root.visible = E.root.visible = false; if (x < 0 || x > dur * 5) return;
    const e = ease.out5(x / dur), f = clamp(1 - x / dur); // 环跑得快、淡得慢，厚度随扩张变薄
    if (x < dur) { if (o.air !== false) { A.set({ kind: 'ring', pos: P, dir: o.dir, r, col, int: o.int ?? 2.4, k: k * f ** 1.5, P: [0.06 + 0.86 * e, 0.16 * (1 - e) + 0.028, 1, 0.12 * f], seed: sd, T: x }, c); const e2 = ease.out5((x - 0.05) / dur); if (x > 0.05) B.set({ kind: 'ring', pos: P, dir: o.dir, r: r * 0.72, col, int: (o.int ?? 2.4) * 0.6, k: k * f ** 2, P: [0.05 + 0.85 * e2, 0.05 * (1 - e2) + 0.014, 0.5, 0], seed: sd + 3, T: x }, c); }
      F.set({ kind: 'flash', pos: P, r: r * 0.5 * (0.7 + e), col, int: 7, k: k * (o.flash ?? 1) * Math.exp(-x * 26), P: [0.75, 0, 0, 0], seed: sd }, c); }
    if (gy !== undefined && gy !== null) { const Q = [P.x, gy + 0.03, P.z]; if (x < dur * 1.3) G.set({ kind: 'ring', pos: Q, dir: [0, 1, 0], r: r * 1.25, col, int: 1.7, k: k * clamp(1 - x / dur / 1.3) ** 1.7, P: [0.05 + 0.88 * ease.out5(x / dur / 1.1), 0.1, 1, 0.1], seed: sd + 7, T: x }, c);
      const s = r / 3; D.set({ at: o.at ?? 0, t: o.t, pos: [P.x, gy + 0.12 * s, P.z], area: 0.25 * s, tube: 0.12 * s, speed: [3.5 * s, 10 * s], drag: 3, life: [1 * dur + 0.4, 4 * dur + 0.6], size: [0.34 * s, 0.85 * s], k: 0.62 * k * (o.dust ?? 1), floor: null, softY: gy, soft: 0.35 * s, seed: sd, ...(o.dustCol ? { colors: [o.dustCol] } : {}) }, c); E.set({ at: o.at ?? 0, t: o.t, pos: [P.x, gy + 0.1, P.z], area: 0.2 * s, speed: [3 * s, 14 * s], floor: gy, colors: [col.hot, col.mid, col.edge], k: k * (o.sparks ?? 1), seed: sd }, c); }
    punch(c, P, 0.16 * k * (o.punch ?? 1) * Math.exp(-x * 13));
  });
});

defineFx('impact', (stage) => { // 命中一击：闪 + 火星 + 环 + 一口烟
  const F = new Disc(14), A = new Disc(12), R = new Disc(11), S = new Emitter(stage, { burst: true, over: 0.02, n: 190, life: [0.18, 0.95], cone: 78, drag: 2.4, grav: 8, sprite: 'spark', stretch: 0.034, size: [0.004, 0.013], int: 15, fade: [0.01, 0.5], twinkle: 0.35, bounce: 0.4 }), L = new Emitter(stage, { burst: true, n: 34, life: [0.1, 0.26], speed: [7, 22], cone: 95, drag: 5, sprite: 'spark', stretch: 0.05, size: [0.007, 0.018], int: 16, fade: [0, 0.6] }), M = new Emitter(stage, { burst: true, over: 0.04, n: 18, life: [0.5, 1.5], speed: [0.6, 2.8], cone: 110, drag: 2.8, grav: -0.2, curl: 0.12, sprite: 'smoke', grow: [0.3, 1, 1.7], colors: [0xb8b0a8, 0xa09a96, 0x8a888c], add: 0, lit: 1, fade: [0.03, 0.8], spin: 0.5, noise: [1.8, 0.48, 0.5], order: 8 });
  return combo({ F, A, R, S, L, M }, (o, c) => {
    const x = (o.t ?? c.t) - (o.at ?? 0), s = o.size ?? 1, k = o.k ?? 1, col = cols(o), P = pt(o.pos, V()), cs = [col.hot, col.mid, col.edge], sd = o.seed || 0; for (const q of [F, A, R]) q.root.visible = false; for (const q of [S, L, M]) q.root.visible = false; if (x < 0 || x > 2.4) return; const b = { at: o.at ?? 0, t: o.t, pos: P, dir: o.dir || [0, 0.3, 1], seed: sd };
    const e = ease.out5(x / 0.32); // 第一帧就到峰值，约 0.12 秒内收掉
    F.set({ kind: 'flash', pos: P, r: 1.0 * s * (0.75 + 0.5 * ease.out(x / 0.12)), col, int: 7.5, k: k * Math.exp(-Math.max(0, x - 0.02) * 26), P: [0.9, 0, 0, 0], seed: sd + 1.3, lift: 0.15 * s }, c); R.set({ kind: 'rays', pos: P, r: 1.6 * s, col, int: 2.2, k: k * Math.exp(-x * 13), P: [7, 3.2, 0.05, 0], T: x, seed: sd + 2 }, c);
    if (x < 0.36) A.set({ kind: 'ring', pos: P, dir: o.ringDir, r: 1.3 * s, col, int: 1.9, k: k * (o.ring ?? 1) * clamp(1 - x / 0.36) ** 1.8, P: [0.05 + 0.85 * e, 0.13 * (1 - e) + 0.02, 1.35, 0.06], seed: sd + 5, T: x, lift: 0.1 * s }, c);
    const q = s ** 0.6; S.set({ ...b, speed: [1.5 * q, 13 * q], colors: cs, k, n: 190 * (o.sparks ?? 1), size: [0.004 * q, 0.013 * q], floor: o.floor ?? null }, c); L.set({ ...b, speed: [6 * q, 20 * q], colors: cs, k, size: [0.007 * q, 0.018 * q], seed: sd + 4 }, c); M.set({ ...b, size: [0.16 * s, 0.36 * s], speed: [0.6 * q, 2.8 * q], k: 0.5 * k * (o.smoke ?? 1), softY: o.floor ?? -1e4, soft: 0.3 * s, ...(o.smokeCol ? { colors: [o.smokeCol] } : {}) }, c);
    if (o.light !== undefined) c.light(o.light, P.clone().add(V(0, 0.1, 0)).addScaledVector(pt(b.dir, V()).normalize(), 0.35 * s), col.mid, 45 * s * s * k * Math.exp(-x * 11)); punch(c, P, 0.1 * k * (o.punch ?? 1) * Math.exp(-x * 16));
  });
});

defineFx('clones', (stage) => { // 毫毛化分身：“噗”——先一亮，烟团猛地鼓起，金粉从里面往外冒、往下落
  const F = new Disc(14), M = new Emitter(stage, { burst: true, over: 0.05, n: 64, shape: 'ball', life: [0.7, 2.1], cone: 180, radial: 0.8, drag: 4.6, curl: 0.16, curlF: 1.4, curlS: 0.5, sprite: 'smoke', grow: [0.25, 1, 1.5], growAt: 0.22, colors: [0xfff4e4, 0xf0e6da, 0xd0ccd0], int: 1.5, add: 0, lit: 1, fade: [0.02, 0.85], spin: 0.6, noise: [1.9, 0.46, 0.5], order: 9 }), S = new Emitter(stage, { burst: true, over: 0.1, n: 200, shape: 'ball', life: [0.6, 2.2], cone: 180, radial: 0.7, drag: 2.6, grav: 0.7, curl: 0.25, curlF: 1.8, curlS: 0.5, sprite: 'glow', size: [0.005, 0.016], int: 7, fade: [0.02, 0.6], twinkle: 0.8 }), H = new Emitter(stage, { burst: true, n: 26, shape: 'ball', life: [0.5, 1.3], radial: 0.9, cone: 180, drag: 3.5, grav: 0.8, curl: 0.2, sprite: 'spark', stretch: 0.07, size: [0.0025, 0.005], int: 5, fade: [0.02, 0.5] });
  return combo({ F, M, S, H }, (o, c) => { const x = (o.t ?? c.t) - (o.at ?? 0), h = o.h ?? 1.4, k = o.k ?? 1, col = cols(o), P = pt(o.pos, V()), sd = o.seed || 0; F.root.visible = M.root.visible = S.root.visible = H.root.visible = false; if (x < 0 || x > 3) return; P.y += h * 0.5; const b = { at: o.at ?? 0, t: o.t, pos: P, seed: sd, area: [0.16 * h, 0.3 * h, 0.16 * h] }; b.area = 0.26 * h; const cs = [col.hot, col.mid, col.edge];
    F.set({ kind: 'flash', pos: P, r: 0.8 * h, col, int: 3.4, k: k * Math.exp(-x * 24), P: [0.8, 0, 0, 0], seed: sd + 0.7 }, c); M.set({ ...b, speed: [0.2 * h, 3.0 * h], size: [0.22 * h, 0.44 * h], k: 0.85 * k * (o.smoke ?? 1), softY: P.y - h * 0.5, soft: 0.22 * h, hot: { col: col.mid, int: 3, decay: 6 } }, c); S.set({ ...b, speed: [0.6 * h, 4.6 * h], colors: cs, k }, c); H.set({ ...b, speed: [1 * h, 4 * h], colors: cs, k: k * 0.9, seed: sd + 3 }, c); });
});

defineFx('needle', (stage) => { // 针变柱：一点寒星 → 金线拉长 → 光柱胀开又收住，螺旋金丝绕柱上升
  const S = new Strip(1100), B = new Strip(300), F = new Disc(14), R = new Disc(6), E = new Emitter(stage, { n: 200, shape: 'ring', life: [0.6, 1.8], speed: [1, 4.5], cone: 10, drag: 0.8, curl: 0.12, sprite: 'spark', stretch: 0.03, size: [0.004, 0.012], int: 9, fade: [0.05, 0.5], twinkle: 0.5 }), a = V(), d = V(), X = V(), Y = V();
  return combo({ S, B, F, R, E }, (o, c) => { const x = (o.t ?? c.t) - (o.at ?? 0), dur = o.dur ?? 1.4, k0 = o.k ?? 1, col = cols(o), len = o.len ?? 6, w = o.width ?? 0.35, T = o.t === undefined ? c.T : o.t; for (const q of [S, B, E]) q.root.visible = false; F.root.visible = R.root.visible = false; if (x < -0.3 || x > dur + 1.6) return;
    pt(o.pos, a); pt(o.dir || [0, 1, 0], d).normalize(); X.set(1, 0, 0); if (Math.abs(d.x) > 0.9) X.set(0, 0, 1); Y.crossVectors(d, X).normalize(); X.crossVectors(Y, d); const g = x < 0 ? 0 : ease.io3(x / dur) , out = 1 - smooth((x - dur) / 1.6), pre = x < 0 ? smooth(1 + x / 0.3) : 1, k = k0 * out * pre, L = Math.max(len * g, 0.02), W = w * (0.05 + 0.95 * smooth(g * 1.1)) * (1 + 0.9 * Math.exp(-Math.abs(x - dur) * 7));
    B.begin('beam', true, { ...col, int: 2.6, k: k * (0.55 + 0.7 * Math.exp(-Math.abs(x - dur) * 5)), T, N: [L / W, 2.4, 0.03, 0.18] }); B.add(36, (u, i, q) => { q.p.copy(a).addScaledVector(d, u * L); q.w = W * 1.5; }, 0.2); B.end();
    S.begin('comet', true, { ...col, int: 3.4, k, T, N: [9, 4, 0, 0] }); for (let m = 0; m < 4; m++) S.add(90, (u, i, q) => { const y = u * L, an = u * (5 + L * 0.9) - T * 7 + (m / 4) * TAU, r = W * (1.25 + 0.25 * Math.sin(u * 7 + T * 3 + m)); q.p.copy(a).addScaledVector(d, y).addScaledVector(X, Math.cos(an) * r).addScaledVector(Y, Math.sin(an) * r); q.w = 0.02 + W * 0.13; q.k = smooth(u * 5) * smooth((1 - u) * 5 + 0.2); }, m * 0.23); if (g > 0.01) S.end(); else S.off();
    const tip = a.clone().addScaledVector(d, L); F.set({ kind: 'flash', pos: g < 0.02 ? a : tip, r: 0.35 + w * 2.2 * g, col, int: 5, k: k * (g < 0.02 ? 0.8 : 0.5) + k0 * 1.0 * (x > dur ? Math.exp(-(x - dur) * 12) : 0), P: [0.8, 0, 0, 0], seed: 2.2 }, c); R.set({ kind: 'rays', pos: a.clone().addScaledVector(d, L * 0.5), r: 0.8 + L * 0.7, col, int: 0.9, k: k * smooth(g * 2), P: [8, 2.8, 0.02, 0], T, seed: 4 }, c);
    E.set({ pos: a, dir: d, area: W * 1.3, tube: W * 0.3, speed: [0.6 * L, 1.8 * L], colors: [col.hot, col.mid, col.edge], k: k * smooth(g * 3), t: o.t }, c); });
});
