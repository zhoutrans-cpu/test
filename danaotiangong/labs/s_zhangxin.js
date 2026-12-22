// 掌心实验台：7-3 光斑、7-4 从掌到佛、7-5 两只手一个姿势。
import { SHOTS } from '../src/script.js';
import '../src/fx/index.js';
import '../src/cast/wukong.js';
import '../src/cast/foshou.js';
import '../src/cast/rulai.js';
import '../src/sets/zhangxin.js';
import '../src/sets/wuxing.js';
import { at, lerp, win, hit, kf, V, clamp, smooth } from '../src/lib/util.js';
const S = (id) => { const s = SHOTS.find((x) => x.id === id); return { id, dur: s.dur, lines: s.lines }; };
/** 橘红占满的眼：光从眼里出来，睛前一小团辉光（人还是真人，眼睛另补） */
const eyesGlow = (c, w, k, o = {}) => { const e = w.point('eye'), f = w.dir('head'); c.fx('fengyan', { pos: e.clone().addScaledVector(f, o.out ?? 0.012), dir: f.toArray(), gap: o.gap ?? 0.115, r: o.r ?? 0.026, open: k, k: (o.k ?? 0.30) * smooth(k * 2), look: [0, 0] }); return e; };
export default {
  shots: [
    { ...S('7-3'), run(t, u, c) {
      const s = c.set('zhangxin'), A = s.anchors, C = s.cams['7-3'];
      // 捂眼：6.0 捂 6.75 松 7.5 捂 8.2 松
      const cov = Math.max(win(t, 5.85, 6.95, 0.35, 0.3), win(t, 7.45, 8.45, 0.35, 0.3)), k = (1 - smooth((cov - 0.55) / 0.35)), up = at(t, 2.75, 3.25, 'out'), look = at(t, 8.8, 9.6);
      const yaw = kf(t, [[2.4, 0], [3.0, 0], [3.35, 1, 'io'], [3.9, 1], [4.35, -0.22, 'io'], [4.75, -0.22], [5.15, 0.30, 'io'], [5.5, 0.30], [5.85, 0.02]]); // 光斑左右；1 = 回头找灯，光离开柱子
      const w = c.actor('wukong').look('bagua').at(A.stand).floor(0).face(lerp(-100, 40, clamp((yaw - 0.3) / 0.7))).pose('sit').pose({ hips: [0, -0.86, -0.1], lean: [22, 0, 0], spine: [26, 0, 0] }, 1).alive({ breathe: 2.2, rate: 1.5 });
      w.pose('guard', up).pose('neutral', at(t, 4.4, 5.0)); w.head({ pitch: kf(t, [[1.0, 0], [1.9, 26], [2.35, 26], [2.7, -8]]) }).mood('困', win(t, -1, 2.6, 0.3, 0.3) * 0.5).mood('愣', at(t, 2.6, 2.9) * (1 - at(t, 9, 9.6))).mood('安心', at(t, 9.5, 10.3)); c.say(w, '悟空');
      const T = s.wallAt(30 - clamp(yaw, -1, 0.35) * 70, 3.5 + 0.10 * Math.sin(t * 1.1)).lerp(V(8, 2.5, 9), at(yaw, 0.4, 1)); if (up > 0 && look < 1) w.gaze(T, up * (1 - look));
      // 两手捂眼；再摊开低头看手心
      for (const [i, sd] of [['L', 1], ['R', -1]]) { w.arm(i, { p: [0.30, 0.10, 1.02], space: 'head', pole: [0.7, -1, 0.3], fingers: [-0.45, 0.85, 0.1], palm: [-0.1, 0, -1], hand: 'palm' }, cov); w.arm(i, { p: [-0.10, -0.22, 0.56], space: 'chest', pole: [0.9, -0.8, 0], fingers: [-0.10, 0.30, 0.95], palm: [0, 0.95, -0.35], hand: 'relax' }, look); void sd; } w.head({ pitch: 30 * look });
      const e = eyesGlow(c, w, at(t, 2.2, 2.5) * (1 - 0.0 * cov) * (cov > 0.8 ? 0 : 1)), pm = w.point('handL').add(w.point('handR')).multiplyScalar(0.5); const to = T.clone().lerp(pm, look);
      s.set({ eyes: { from: e, to, k: k * at(t, 2.3, 2.7), power: lerp(0.85, 1.6, look), gap: 0.13, spread: 0.075, near: 0.05, beam: lerp(0.016, 0.012, look), len: 6.5, fall: 1.0, w0: 0.03 } });
      const a = at(t, 3.0, 8.4, 'io'), b = at(t, 8.7, 10.2, 'io'); c.view(C.a, C.b, a); if (b > 0) { const p = c.stage.camPos.clone(), l = c.stage.camLook.clone(), f = c.stage.fov; c.cam(p.lerp(V(...C.c.p), b), l.lerp(V(...C.c.l), b), lerp(f, C.c.fov, b)); } c.hand(0.006, 0.4); c.clip(0.1, 400);
      c.light(0, pm.clone().add(V(-0.10, 0.13, 0.03)), 0xff7a3c, 0.06 * look * k).light(1, e.clone().addScaledVector(w.dir('head'), 0.25), 0xff7a3c, 0.02 * k * at(t, 2.3, 2.7)).light(2, A.stand.clone().add(V(1.6, 2.4, -2.2)), 0xe8c48a, 1.6, 8); c.shadow(A.stand.clone().add(V(-1, 0.8, 0)), lerp(4, 1.3, b));
      c.fx('motes', { pos: [-1, 2, 1], area: [8, 3, 7], n: 160, colors: [0xd8b880, 0x8a7a60, 0x302818], int: 0.32, size: [0.006, 0.016] }); c.focus(lerp(12, 2.2, b), 0.35 * b); c.fadeIn(0.3);
    } },
    { ...S('7-4'), run(t, u, c) {
      const s = c.set('zhangxin', { mode: 'hand' }), pull = at(t, 0, 3, 'io3'), P = V(0, 0, 0), B = 150;
      const h = c.actor('foshou').scale(B).pose('hold').pose5({ index: [44, 20, 10], mid: [48, 20, 10], ring: [50, 22, 12], pinky: [52, 24, 14], thumb: [16, 14, 22] }).aim([-0.42, 0.16, -1], [0.16, 1, 0.22]).palmAt(P).breathe(t, 0.5).fade(0.9), pp = h.point('palm');
      const w = c.actor('wukong').look('bagua').at(pp).pose('proud', 0).alive(1), turn = win(t, 4.9, 6.55, 0.45, 0.5), RU = V(215, 118, -420), dn = V(260, -95, 60); w.face(RU).face(dn, turn).gaze(RU, 1 - turn).gaze(dn, turn); c.say(w, '悟空');
      const e = w.point('eye'), to = e.clone().add(RU.clone().sub(e).normalize().multiplyScalar(20)).lerp(e.clone().add(dn.clone().sub(e).normalize().multiplyScalar(20)), turn);
      s.set({ eyes: { from: e, to, k: 1, power: 1, gap: lerp(0.12, 0.9, pull), spread: 0.075, beam: 0.85 * turn, len: 150, fall: 3.0, w0: 1.3, start: 0.6, dot: lerp(0.0, 0.013, at(t, 0.6, 2.6)), dotGap: lerp(1, 1.5, pull) } });
      c.fx('rulai', { at: RU, scale: 230, look: [40, 40, 260], rot: [10, 0, 2], eyes: 0.42, k: at(t, 0.8, 3.0) });
      // 从人退到掌：先贴着他往后上方升，越过掌根，再摆平成大全景；半程之前一直盯着他
      const D = Math.exp(lerp(Math.log(4.2), Math.log(258), pull)), el = lerp(8, 13.9, pull) + 24 * Math.sin(Math.PI * Math.min(1, pull * 1.02)), q = el * Math.PI / 180, lk = smooth((pull - 0.55) / 0.45), az = lerp(0.10, 0.06, pull) - 0.35 * Math.sin(Math.PI * pull);
      c.cam(V(pp.x + D * Math.sin(az) * Math.cos(q), pp.y + 1.0 + D * Math.sin(q), pp.z + D * Math.cos(az) * Math.cos(q)), V(pp.x + 58 * lk, pp.y + 1.1 + 30 * lk, pp.z - 40 * lk), lerp(34, 38, pull)).hand(lerp(0.01, 0.25, pull), 0.3); c.clip(lerp(0.3, 4, pull), 3000);
      c.fog({ col: 0x020308, dens: lerp(0.004, 0.0007, pull), max: 0.9 }); c.key({ dir: [0.55, 0.62, -0.45], col: 0xe0b070, int: 1.35 }).fill({ dir: [-0.5, 0.3, 0.8], col: 0x4a5c9a, int: 0.22 }).rim({ col: 0xc89a5a, int: 0.7, dir: [0.4, 0.6, -0.7] }); c.shadow(P, lerp(8, 120, pull)); c.light(0, e.clone().add(V(0, 0.6, 0.6)), 0xff7a3c, 0.02 + 26 * pull ** 4, 40);
      c.fx('motes', { pos: [40, 40, 90], area: [170, 90, 110], n: 260, colors: [0xd8b880, 0x8a7a60, 0x302818], int: 0.35, size: [0.4, 1.0] });
    } },
    { ...S('7-5'), run(t, u, c) {
      const s = c.set('zhangxin', { mode: 'hand' }), rise = at(t, 4.0, 6.2, 'io'), B = Math.exp(lerp(Math.log(16), Math.log(3.5), rise)), P = V(0, 0, 0);
      const h = c.actor('foshou').scale(B).pose('hold').pose5({ index: [40, 20, 10], mid: [42, 20, 10], ring: [44, 22, 12], pinky: [46, 24, 14], thumb: [14, 14, 20] }).aim([0, 0.05, -1], [0, 1, 0.02]).palmAt(P).breathe(t, 0.3).fade(0.9); void h;
      const L = c.line(0), jit = (a, b) => win(t, a, b, 0.12, 0.08); const foot = jit(1.0, 1.75), tail = jit(1.9, 2.55), ear = jit(2.7, 3.2), out = at(t, 4.6, 5.4), grip = at(t, 6.9, 7.25, 'in');
      const w = c.actor('wukong').look('bagua').at(0, 0.0, 0).floor(0).face(0).pose('lotus').arm('LR', { p: [0.16, -0.62, 0.52], pole: [1, -0.2, -0.3], fingers: [-0.1, -0.35, 0.9], palm: [0, -1, 0], hand: 'relax' }).alive(1).mood('平静');
      w.toes({ L: 0, R: 26 * foot * Math.max(0, Math.sin(t * 34)) }); if (tail > 0) w.tremble(t, tail * 1.4); w.ears({ L: ear * 22 * Math.sin(t * 40), R: ear * 14 * Math.sin(t * 37 + 1) }); w.head({ pitch: 14 * win(t, 1.4, 1.9, 0.15, 0.2) - 16 * at(t, 3.3, 3.7) * (1 - at(t, 4.7, 5.2)) + 22 * out }).mood('强笑', at(t, 3.3, 3.8) * 0.5); c.say(w, '悟空');
      w.arm('R', { p: [0.02, -0.72, 0.62], pole: [1, 0, 0], fingers: [0.2, -0.6, 0.6], palm: [0, -0.8, 0.4], hand: 'fist' }, win(t, 1.5, 2.0, 0.15, 0.2)); w.arm('R', { p: [0.34, 0.22, 0.05], space: 'head', pole: [1, -0.2, -0.2], hand: 'pinch' }, win(t, 4.0, 4.8, 0.3, 0.3)); w.arm('R', { p: [0.06, 1.02, 0.60], space: 'root', pole: [1, -0.9, 0], fingers: [0.05, 0.05, 1], palm: [0, 1, 0.05], hand: grip > 0.5 ? 'fist' : 'relax' }, out); w.he(t < 4.45 ? 'ear' : 'palmR', t < 4.45 ? 1 : 1.7);
      const e = eyesGlow(c, w, 1, { k: 0.20 }), hp = w.point('handR').addScaledVector(w.dir('head'), 0.02); s.set({ eyes: { from: e, to: e.clone().addScaledVector(w.dir('head'), 3), k: 0.6, spread: 0.12, beam: 0.02, len: 2 } });
      c.cam(V(0, 0.92, 3.3).lerp(V(0.10, 3.0, 0.98), rise), V(0, 0.54, 0).lerp(V(0.10, 0.0, 0.20), rise), lerp(27, 35, rise)).hand(0.004, 0.4); c.clip(0.05, 400);
      c.key({ dir: [0.16, 0.95, 0.22], col: 0xe0b070, int: 1.25 }).fill({ dir: [-0.7, 0.3, 0.6], col: 0x5468a8, int: 0.25 }).rim({ col: 0xd8a868, int: 0.9, dir: [0.1, 0.5, -0.9] }); c.shadow([0, 0.5, 0], lerp(1.4, 4, rise)); c.light(0, e.clone().add(V(0, -0.05, 0.3)), 0xff7a3c, 0.006 * (1 - rise)).light(1, w.point('handR').add(V(-0.04, 0.22, 0.10)), 0xffc890, 0.09 * at(t, 4.6, 5.4), 1.2).light(2, [0.55, 1.15, 1.25], 0xffdcb0, 0.30 + 0.5 * rise, 5);
      c.fx('motes', { pos: [0, 1.2, 0], area: [3, 1.5, 3], n: 110, colors: [0xd8b880, 0x8a7a60, 0x302818], int: 0.3, size: [0.003, 0.009] });
    } },
  ],
};
