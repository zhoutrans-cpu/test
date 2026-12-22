// 五行山实验台：8-2 岩壁与灯笼、8-3 微距开掌。
import { SHOTS } from '../src/script.js';
import '../src/fx/index.js';
import '../src/cast/tangseng.js';
import '../src/cast/foshou.js';
import { stoneSkin } from '../src/sets/wuxing.js';
import { clamp, at, lerp, win, hit, kf, V } from '../src/lib/util.js';
const S = (id) => { const s = SHOTS.find((x) => x.id === id); return { id, dur: s.dur, lines: s.lines }; };
export default {
  shots: [
    { ...S('8-2'), run(t, u, c) {
      const s = c.set('wuxing', { mode: t < 2 ? 'far' : 'near' }), C = s.cams['8-2'], A = s.anchors, m = c.actor('tangseng').hat('wear').alive(1), E = A.eyes; m.at(A.monk).face(V(E.x - 1, 0, A.monk.z - 0.45));
      if (t < 2) { // 大远景：一面热石头，一粒灯
        const F = A.farMonk; c.view(C.a, C.a2, at(t, -0.5, 2, 'lin')).hand(0.02, 0.3); c.clip(1, 900); m.root.visible = false; // 近景那位先在画外站好，衣摆才不会在切换时乱飘
        const f = c.actor('tangseng', '远').hat('wear').at(F.x, s.GY(F.x, F.z) - 0.2, F.z).face(V(-20, 0, 0)).lantern({ side: 'L', lit: 1 }), L = f.lampAt(); f.lamp(c, 0, 26);
        c.fx('denglong', { pos: L.clone().add(V(0, -0.22, 0.05)), k: 1.5, h: 0.42 }); // 远处只剩一粒，光晕要补
        c.key({ dir: [0.92, 0.42, 0.30], col: 0x93acdf, int: 1.5 }); c.shadow([5, 28, 0], 62); c.fadeIn(0.25); return;
      }
      c.view(C.b, C.b2, at(t, 2, 9.5)).hand(0.005, 0.4); c.clip(0.2, 300);
      const down = at(t, 5.0, 6.3), L = A.lamp, P = V(A.touch.x, A.touch.y, s.wallZ(A.touch.x, A.touch.y));
      if (t < 4.9) m.scald((t - 2) / 2.2, P, { n: [0, 0, 1], side: 'R' }); if (down > 0) m.pose('sengSet', at(t, 4.9, 5.6) * (1 - at(t, 5.9, 6.5))).pose('sengSquat', at(t, 5.9, 6.5)); t > 5.75 ? m.lantern({ at: L, yaw: 120, lit: 1 }) : m.lantern({ side: 'L', lit: 1, swing: 0.3 }).hold('gan', 'L');
      const op = 0.55 * at(t, 2.4, 3.1) + 0.45 * at(t, 3.1, 3.5), bl = Math.max(hit(t, 4.4, 14), hit(t, 7.7, 14)); m.gaze(E, at(t, 3.3, 3.8)).mood('愣', at(t, 3.3, 3.6) * (1 - at(t, 4.6, 5.2))).mood('温和', at(t, 5, 5.6)); c.say(m, '唐僧');
      c.fx('fengyan', { pos: V(E.x, E.y - 0.10 * down + 0.012 * c.mouth('悟空'), E.z), dir: [0.55, 0.06, 1], gap: 0.150, r: 0.062, open: Math.max(0, op * (1 - bl)) * (1 + 0.12 * at(t, 6.9, 7.2)), look: [lerp(0.2, 0.5, at(t, 3.0, 3.6)), lerp(0.25, -0.05, down)], k: 0.9 });
      m.lamp(c, 0, 1.15); c.light(1, [E.x, E.y, E.z + 0.12], 0xff8a4c, 0.03 * op).light(2, [-2.2, 1.6, 1.6], 0x7fa4e0, 0.55);
      c.key({ dir: [0.75, 0.55, 0.45], col: 0x9ab4e6, int: 1.15 }); c.shadow([0.4, 0.9, 0.4], 2.2); c.focus(lerp(5.0, 4.9, at(t, 2, 4)), 0.10);
      c.fx('motes', { pos: [0.2, 1, 1], area: [2.4, 1.6, 1.4], n: 70, colors: [0xffe8c0, 0xb0a890, 0x403830], int: 0.35, size: [0.003, 0.008] });
    } },
    { ...S('8-3'), run(t, u, c) {
      const s = c.set('wuxing', { mode: 'macro' }); c.view(s.cams['8-3']).hand(0.0006, 0.35); c.clip(0.05, 60); c.shadow([0, 0, 0.03], 0.17);
      const a = 3.4, f = (i) => at(t, a + i * 0.2, a + 0.55 + i * 0.2, 'io'), op = [f(4.1), f(3), f(2), f(1), f(0)], lp = (p, q, k) => p.map((v, i) => lerp(v, q[i], k)), sh = win(t, 3.0, 5.0, 0.3, 0.6) * 0.6; // 小指先松，拇指最后
      const h = c.actor('foshou', '石手').scale(0.2).pose('fist').pose5({ pinky: lp([90, 104, 66], [16, 24, 14], op[4]), ring: lp([90, 106, 66], [12, 20, 12], op[3]), mid: lp([90, 106, 66], [9, 17, 10], op[2]), index: lp([92, 106, 66], [6, 14, 8], op[1]), thumb: lp([50, 50, 60], [0, 10, 12], op[0]), oppose: lerp(-28, 0, clamp((op[0] - 0.55) / 0.45)), hollow: 10 }).breathe(t * 9, sh); stoneSkin(h, { moss: 1, dust: 1 });
      const P = s.anchors.pit; h.aim([0.93, 0.06, 0.36], [-0.20, 0.80, 0.56]).palmAt(P.clone().add(V(-0.004, -0.013, -0.006)));
      const k = kf(t, [[4.5, 0], [5.0, 0.24], [6.1, 0.85, 'io'], [7.4, 1]]), sp = c.fx('peachsprout', { pos: P, k, size: 0.036, rot: [0.5, 0.25, 1.35], up: [0.05, 1, 0.22] }), T = sp.tip();
      c.key({ dir: [0.7, 0.75, 0.6], col: 0xffe9c4, int: 7.5 }).fill({ dir: [-0.7, 0.2, 0.5], col: 0x4a5c96, int: 0.7 }); const g = at(t, 5.0, 5.8); c.light(0, T.clone().add(V(0, 0.004, 0.012)), 0xff7a3c, 0.010 * g).light(1, [-0.24, 0, -0.06], 0xff5a24, 0.012);
      c.fx('emitter', { key: '石屑', pos: [0.03, -0.01, 0.05], shape: 'box', area: [0.07, 0.01, 0.03], at: a, over: 1.4, until: a + 1.5, n: 70, dir: [0, -1, 0], cone: 40, speed: [0.0, 0.06], grav: 1.1, life: [0.5, 0.9], size: [0.0006, 0.0022], sprite: 'flake', add: 0, lit: 1, colors: [0x8a8478, 0x6a6458, 0x4a463e] });
      c.focus(V(0.03, 0.01, 0.07).lerp(T, at(t, 4.9, 5.7)), 1.1);
    } },
  ],
};
