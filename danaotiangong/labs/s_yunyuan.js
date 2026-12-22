// 云缘实验台：5-7。前三秒垂直追桃，之后固定侧面剪影。
import { SHOTS } from '../src/script.js';
import '../src/fx/index.js';
import '../src/cast/wukong.js';
import '../src/cast/erlang.js';
import '../src/sets/yunyuan.js';
import { Q } from '../src/engine/globals.js';
import { at, lerp, win, hit, kf, V, clamp } from '../src/lib/util.js';
const S = (id) => { const s = SHOTS.find((x) => x.id === id); return { id, dur: s.dur, lines: s.lines }; };
/** 扑：身子拉成一条线，双手在前 */
const DIVE = 'dive';
export default {
  setup() { Q.volScale = 0.45; Q.volSteps = 48; },
  shots: [
    { ...S('5-7'), run(t, u, c) {
      const s = c.set('yunyuan'), C = s.cams['5-7'], A = s.anchors, w = c.actor('wukong').look('dasheng');
      if (t < 3) { // 垂直俯冲：桃一直在画面正中往黑里掉，人从上面扑进来
        const fall = (x) => 42 - 7 * x - 2.6 * x * x, P = V(0.10 * Math.sin(t * 2.1), fall(t), 0.08 * Math.cos(t * 1.7)), go = at(t, 1.42, 1.85), gap = kf(t, [[0, 1.5], [1.45, 1.9, 'io'], [2.4, 0.85, 'in'], [2.65, 0.42, 'out']]);
        const D0 = V(0.80, -0.56, -0.22).normalize(), H = P.clone().addScaledVector(D0, -gap - 0.62), look = at(t, 0.7, 0.95) * (1 - at(t, 1.2, 1.45)); // D0 扑的方向；look 看一眼棍子，又看一眼桃
        w.at(H.x, H.y - 0.68, H.z).face(105).pose('fall').pose(DIVE, go).flip([lerp(-40 + 330 * at(t, -0.2, 0.9), 326, go) - 360 * 0 + 0, 0, 14 * Math.sin(t * 2.2) * (1 - go)]).mood('惊', 1);
        if (t < 1.5) w.hold('staff', 'R', { aim: [0.9, 0.5, 0.2] }); else { const k = t - 1.5; w.hold('staff', 'R', { mode: 'free', pos: V(H.x + 0.5, fall(1.5) + 1.3 - 5.5 * k - 1.0 * k * k, H.z + 0.7 + 0.5 * k), dir: V(Math.cos(3.2 * k + 0.3), 0.5, Math.sin(3.2 * k + 0.3)) }); }
        const near = at(t, 2.1, 2.6); for (const [q, z] of [['L', 0.055], ['R', -0.055]]) w.arm(q, { p: P.clone().add(V(-0.02, 0.05, z)), space: 'world', hand: 'claw', grip: true }, near); w.gaze(look > 0.5 ? w.point('handR') : P);
        s.set({ peach: { p: P, k: 1.25, s: 0.092, halo: 1.8 }, wisp: { k: 1, y0: -8, y1: 50, st: 1.5 } });
        const h = kf(t, [[0, 3.6], [1.5, 4.2], [2.7, 3.0]]); const M = P.clone().lerp(H, 0.36); c.cam(V(P.x + 0.7, P.y + h, P.z + 2.0), V(M.x, P.y + 0.1, M.z - 0.05), 41, 0.07 * Math.sin(t * 1.3)); c.shake(0.12 + 0.25 * hit(t, 2.62, 8)); c.clip(0.1, 600);
        c.key({ dir: [-0.5, 1, -0.35], col: 0xc4dcff, int: 2.2 }).fog({ col: 0x070c18, dens: 0.012, max: 0.96 }).hemi({ int: 0.2 }); c.shadow(P, 3); c.light(0, P, 0xfff0cc, 1.2, 8);
        c.vol('sea', { ...s.cams.sea, y: -14, h: 17, size: 9, cover: 0.74, holes: [[31, -4, -6, 33], [40, -4, 30, 36], [40, -4, -40, 36]] });
        return;
      }
      const T = t - 3, e = c.actor('erlang'), push = at(t, 8.45, 9.1, 'io'), slip = at(t, 4.0, 5.2, 'io'), land = hit(t, 3.02, 9);
      e.at(A.erlang).face(90).pose('neutral').floor(0).handBehind('L').alive(0.6).mood('冷').mood('软', at(t, 7.4, 8.4)); c.say(e, '二郎神');
      w.at(A.wukong).face(-90).floor(0).pose('kneel').lean([10 + 14 * land, 0, 0]).alive(0.8).mood('心疼', 0.5); c.say(w, '悟空');
      // 桃抱在胸口，从绳索间滑出半个；最后被推回去
      const ch = w.point('chestF'), pc = ch.clone().add(V(-0.075, -0.02, 0.05)), out = pc.clone().add(V(-0.13, -0.075, 0.03)), P = pc.clone().lerp(out, slip * (1 - push));
      w.arm('L', { p: pc.clone().add(V(-0.02, -0.075, 0.03)), space: 'world', pole: [0.8, -1, 0], hand: 'palm' }).arm('R', { p: pc.clone().add(V(0.0, -0.09, -0.05)), space: 'world', pole: [0.8, -1, 0], hand: 'palm' });
      w.gaze(P).gaze(e.point('eye'), 0.8 * at(t, 6.1, 7.0, 'io') * (1 - at(t, 8.4, 9.1, 'io'))); e.gaze(P).gaze(w.point('eye'), at(t, 6.6, 7.0) * (1 - at(t, 8.2, 8.5))); w.head({ pitch: 6 });
      const rc = at(t, 8.2, 8.62, 'io'), hp = P.clone().add(V(-0.10, -0.015, 0.01)); e.pose({ hips: [0, -0.14, 0.04] }, rc).lean([24, 0, 0], rc).spine([20, 0, 0], rc).arm('R', { p: hp, space: 'world', pole: [0.4, -1, 0.2], fingers: [0, 0.1, 1], palm: [-0.1, 0.2, 1], hand: 'palm' }, rc);
      s.set({ peach: { p: P, k: 1.0 + 0.2 * push, s: 0.078, halo: 0.9 } });
      const bk = at(t, 3.05, 4.15, 'lin'), up = w.dir('chest', [0, 1, 0]); c.fx('guangsuo', { pos: w.point('chest').addScaledVector(up, -0.02), up, h: 0.36, r: [0.225, 0.20], yaw: 90, k: bk, n: 7, int: 0.52, tight: 0.8 * hit(t, 4.15, 6) });
      c.view(C.a, C.a2, at(t, 4, 9.5)).hand(0.002, 0.3); c.shake(0.10 * land); c.clip(0.5, 3000); c.shadow([0, 0.9, 0], 2.4); c.light(0, P.clone().add(V(-0.05, 0.02, 0.16)), 0xfff0cc, 0.30, 3); c.focus(7.5, 0.25);
      c.vol('sea', s.cams.sea); c.vol('puff', s.cams.shelf);
      c.fx('motes', { pos: [0, 1, 0.3], area: [2.4, 1.2, 1.0], n: 60, colors: [0xdfeaff, 0x8fb0e0, 0x24344e], int: 0.35, size: [0.002, 0.006] }); void T;
    } },
  ],
};
