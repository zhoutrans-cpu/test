// 天舟舰阵实验台：5-1 5-2 5-3 5-4
import { SHOTS } from '../src/script.js';
import '../src/fx/index.js';
import '../src/cast/wukong.js';
import '../src/cast/taibai.js';
import '../src/cast/erlang.js';
import '../src/cast/nezha.js';
import '../src/cast/huolun.js';
import { SEA, LEAD, LAST, FINGER, PIER, DECK, REST } from '../src/sets/jianzhen.js';
import { BEAK } from '../src/sets/kit/ship.js';
import { at, kf, V, clamp, lerp, smooth, path, wob2, hit, DEG } from '../src/lib/util.js';
import { Q } from '../src/engine/globals.js';
const S = (id) => { const s = SHOTS.find((s) => s.id === id); return { id, dur: s.dur, lines: s.lines }; };
const WK = [3.7, 60.4, 84], NZ = [-2.2, 62.3, 70], C0 = [LEAD[0], LEAD[2]]; // 悟空站处；多米诺起点（领头船）
const chest = (c, w, k = 1, r = 0.5) => { const p = w.point('chest'); c.fx('emitter', { key: 'chest', pos: p, sprite: 'glow', n: 3, size: [r, r * 1.6], life: [2, 3], fade: [0.3, 0.3], colors: [0xfff6e0, 0xfff0cc, 0xf6e2a8], int: 1.4 * k }); c.light(3, p, 0xfff0cc, 3 * k, 6); return p; };

export default {
  setup() { if (Q.name === 'draft') { Q.volScale = 0.45; Q.volSteps = 48; } },
  shots: [
    { ...S('5-1'), run(t, u, c) {
      c.set('jianzhen', { hero: LEAD, layers: [0, 7], front: 0, lamp: 1 });
      const k = at(t, -0.2, 3.9, (x) => 1 - (1 - clamp(x)) ** 2.4), z = lerp(-560, 91, k), P = [lerp(10, 0.4, at(t, 1.6, 3.9)), lerp(66, 62.2, at(t, 1.4, 3.9)), z];
      c.cam(P, [lerp(10, 2.4, at(t, 1.2, 4)), lerp(67, 64.4, at(t, 1, 4)), z - 60], 40, wob2(t, 3) * 0.004); c.clip(0.3, 6000); c.hand(0.03);
      c.vol('sea', SEA);
      const w = c.actor('wukong').look('dasheng').at(...WK).face([0, 60, 0]).pose('shoulder').hold('staff', 'R'); chest(c, w);
      const n = c.actor('nezha').at(NZ[0], NZ[1] - 0.45, NZ[2]).face(WK).pose('command').ride(1);
      c.shadow(WK, 6); c.post({ mblur: 0.8 });
    } },
    { ...S('5-2'), run(t, u, c) {
      const W = kf(t, [[2.55, -40], [3.0, 40, 'lin'], [5.8, 760, 'lin'], [8.0, 2700, 'lin'], [9, 3000, 'lin']]);
      const top = at(t, 5.7, 6.9, 'io5'), pt = at(t, 5.75, 6.3), dirA = -0.35, D = [Math.cos(dirA), Math.sin(dirA)];
      c.set('jianzhen', { hero: t < 6.2 ? LEAD : null, heroLean: 60 * at(t, 2.55, 3.2, 'in'), heroDir: [0.3, -1], layers: [0, 7], front: t > 3.6 ? 400 : 0, kind: 'spiral', center: C0, W, width: lerp(56, 100, top), swirl: 0, arms: 3, lambda: 420, ripple: 0.35 * pt, pattern: pt, expo: pt, hole: 40 * pt, trail: lerp(60, 24, top) * at(t, 2.6, 3.2), lamp: 1 + 2.2 * pt, rphase: -t * 0.6 });
      const wp = [0.6, 60.4, 80], nz = kf(t, [[0, [0, 65, 50]], [1.35, [0.3, 62, 77.2], 'in'], [1.5, [0.3, 62, 77]], [2.55, [0, 64, 38], 'in']]);
      const w = c.actor('wukong').look('dasheng'); w.at(...wp).face([0, 60, 0]).pose('thrust'); if (t < 1.3) w.hold('staff', 'R');
      const n = c.actor('nezha').at(nz[0], nz[1] - 0.6, nz[2]).face(wp); if (t < 1.4) n.spinball(t * 5); else n.top(t * 4);
      // 机位：侧后看火环撞来 → 随哪吒倒飞 → 贴着帆海横飞 → 拔到正顶
      const A = V(6.5, 62.6, 85), B = V(nz[0] + 2.6, nz[1] + 1.2, nz[2] + 6.5);
      const r = W + 12, F = V(C0[0] + D[0] * r + 10, 242, C0[1] + D[1] * r + 70), T = V(C0[0], 2450, C0[1] + 0.01);
      const k1 = at(t, 1.45, 1.9), k2 = at(t, 2.45, 3.3), P = A.clone().lerp(B, k1).lerp(F, k2); 
      const la = V(0.2, 61.6, 76).lerp(V(nz[0], nz[1], nz[2] - 4), k1), lf = F.clone().add(V(-74, -56, -92)), L = la.lerp(lf, k2);
      P.lerp(T, top); L.lerp(V(C0[0], 0, C0[1]), top); c.cam(P, L, lerp(kf(t, [[1.4, 38], [2, 48], [3.2, 52]]), 40, top)); c.up(V(0, 1, 0).lerp(V(0, 0.0001, -1), top)); c.clip(0.5, 7000);
      c.fog({ dens: lerp(0.0012, 0.00012, top) }); if (top < 0.99) c.vol('sea', SEA); c.shadow(wp, 8); c.post({ mblur: 0.7, exposure: lerp(1.1, 1.5, pt) });
      if (t > 1.3 && t < 3.4) { const g = w.point('handR'), e = V(nz[0], nz[1] + 0.5, nz[2] + 0.4), tip = g.clone().lerp(e, clamp(at(t, 1.3, 1.42) * 1)); c.fx('ruyi', { from: g.clone().lerp(tip, -0.02), to: tip, thick: 1.6, flow: 1 }); }
      if (top > 0.3) c.fx('emitter', { key: 'dot', pos: [C0[0], 90, C0[1]], sprite: 'glow', n: 3, exact: true, area: 0.01, speed: [0, 0], life: [2, 3], fade: [0.3, 0.3], size: [30, 46], grow: [1, 1, 1], colors: [0xfff2d0, 0xffe9b0, 0xffe0a0], int: 4, k: top, order: 9 }); // 正中的小点：悟空
    } },
    { ...S('5-3'), run(t, u, c) {
      c.set('jianzhen', { deck: true, layers: [0, 3], front: 0, kind: 'plane', dir: [1, 0], center: [-50, 0], W: kf(t, [[-1, -90], [0.6, 0, 'lin'], [4.8, 125, 'lin'], [5.6, 165, 'lin']]), width: 34, rowDelay: 0.35, trail: 14, ang: 62 });
      c.cam([DECK[0] + 0.3, DECK[1] + 1.15, DECK[2] + 6.4], [DECK[0] - 0.1, DECK[1] + 1.02, DECK[2]], 25); c.clip(0.3, 6000);
      const w = c.actor('taibai').at(DECK[0], DECK[1], DECK[2] - 0.4).face(0).pose('sit'); c.vol('sea', SEA); c.shadow([DECK[0], DECK[1] + 0.8, DECK[2]], 4); c.focus(6.3, 0.06); c.fog({ col: 0x0c1424, sun: [0.62, 0.76, 0.95], dens: 0.0011 });
      c.fx('huolun', { path: { from: [DECK[0] + 3.3, DECK[1], DECK[2] + 1.2], feet: [DECK[0] + 0.1, DECK[1], DECK[2] + 0.7], R: 0.5, turns: 2, u: clamp(t / 4.6) } }); // 滚来一只风火轮，绕脚边两圈躺平
      c.light(0, [DECK[0] + 1.6, DECK[1] + 2, DECK[2] + 1.4], 0xe8f0ff, 9);
    } },
    { ...S('5-4'), run(t, u, c) {
      const ts = 1.8, lean = kf(t, [[0.7, 0], [ts, REST, 'in3']]);
      c.set('jianzhen', { hero: [0, 54, 34], heroLean: lean, heroLamp: 0.13, heroDir: [0, 1], pier: true, layers: [0, 6], front: 0, kind: 'plane', dir: [0, 1], center: [0, 0], W: kf(t, [[-0.5, -330], [1.45, 10, 'lin'], [6, 700, 'lin']]), width: 80, trail: 16, ang: 62 });
      // 越过船阵往后退 → 退到末尾船正前方，它劈头倒下来 → 喙尖停在指头上
      const F = V(...FINGER), end = F.clone().add(V(0.5, -0.1, 0.95)), a = lean * DEG, head = V(LAST[0], LAST[1] + BEAK[1] * Math.cos(a) - BEAK[2] * Math.sin(a), LAST[2] + BEAK[2] * Math.cos(a) + BEAK[1] * Math.sin(a));
      const p1 = path([[12, 84, -170], [9, 88, -50], [5, 82, 36], [2.4, 64, 74]])(at(t, -0.3, 1.05, 'out')).lerp(end, at(t, 1.0, ts, 'io')), l1 = p1.clone().add(V(-3, -4, -40)).lerp(head, at(t, 0.35, 0.95));
      const low = V(PIER[0] + 1.5, PIER[1] + 0.22, PIER[2] + 3.2), k = at(t, 2.05, 2.9), up = at(t, 3.2, 5.6);
      c.cam(p1.lerp(low, k), l1.lerp(V(PIER[0] + 0.2, PIER[1] + 0.25, PIER[2]), k).lerp(V(PIER[0] - 0.1, PIER[1] + 1.62, PIER[2]), up), kf(t, [[1.0, 46], [1.75, 27], [2.05, 27], [2.9, 34], [5.8, 21]])); c.clip(0.08, 6000);
      const w = c.actor('erlang').at(...PIER).face(20).pose('stand').arm('R', { p: [FINGER[0], FINGER[1] - 0.14, FINGER[2] + 0.1], space: 'world', fingers: [0, 0.82, -0.57], palm: [0, -0.57, -0.82], hand: 'point' }); c.vol('sea', SEA); c.shadow([PIER[0], PIER[1] + 1, PIER[2]], 5); c.shake(0.25 * hit(t, ts, 7)); if (t > ts && t < ts + 1.2) c.fx('dust', { key: 'tap', at: ts, pos: FINGER, dir: [0, 0.3, 1], n: 40, size: [0.05, 0.2], speed: [1, 5], k: 0.5 }); c.flash(0.12 * hit(t, ts, 14)); c.fill({ int: 0.16 }); c.hemi({ int: 0.26 }); c.light(1, [PIER[0] - 1.6, PIER[1] + 2.6, PIER[2] - 1.6], 0xdce8ff, 16, 9);
    } },
  ],
};
