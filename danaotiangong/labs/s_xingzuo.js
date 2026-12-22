// 星座战实验台：5-5 武戏、5-6 灯塔扫星。
import { SHOTS } from '../src/script.js';
import '../src/fx/index.js';
import '../src/cast/mannequin.js';
import { duel, sky2w, HIDE } from '../src/sets/xingzuo.js';
import { has } from '../src/engine/registry.js';
import { Q } from '../src/engine/globals.js';
import { at, lerp, win, kf, V } from '../src/lib/util.js';
const S = (id) => { const s = SHOTS.find((x) => x.id === id); return { id, dur: s.dur, lines: s.lines }; };
const who = (c, n, k) => (has('actor', n) ? c.actor(n) : c.actor('mannequin', k || n));
export default {
  setup() { Q.cube = Math.max(Q.cube, 384); },
  shots: [
    { ...S('5-5'), run(t, u, c) {
      const d = duel(t), s = c.set('xingzuo', { gold: d.gold, silver: d.silver, field: d.field, ships: 1 - 0.7 * at(t, 0, 0.8) });
      c.view({ ...s.cams['5-5'], roll: d.roll }).hand(0.02, 0.4); c.clip(1, 3000);
      // 两个人站在倾覆的船底，化成星
      const w = who(c, 'wukong').look('dasheng').at(-2.1, 1.72, -18).face(60).pose('guard').scale(1), e = who(c, 'erlang').at(2.1, 1.72, -18).face(-60).pose('proud'); w.dissolve?.(at(t, 0.45, 1.3)); e.dissolve?.(at(t, 0.55, 1.4), [0.8, 1.6, 3]); if (t > 1.35) { w.root.visible = false; e.root.visible = false; }
      // 天眼睁开一线，颜色被抽走；人散成星时，只有星还回一点颜色
      e.eye3?.(at(t, 0.05, 0.35)); w.mood?.('得意', at(t, 0.3, 0.5)); c.post({ sat: kf(t, [[0, 1.05], [0.28, 1.05], [0.6, 0.62], [1.0, 0.68], [1.8, 1]]) }); if (t < 0.9 && e.point) c.light(0, e.point('eye').clone().add(V(-0.3, 0.1, 0.3)), 0xcfe6ff, 0.8 * win(t, 0.1, 0.8, 0.15, 0.4), 6);
      c.shadow([0, 2.6, -18], 5); c.fadeIn(0.12);
    } },
    { ...S('5-6'), run(t, u, c) {
      const L = c.line(0), back = at(t, 3.05, L.at - 0.35, 'io'), push = at(t, 3.0, 6.6, 'io5'), s = c.set('xingzuo', {
        field: 1, ships: 0.35, hide: 1, tremble: kf(t, [[2.3, 0], [2.5, 0.35, 'out'], [2.85, 0.08], [3.6, 0.16], [4.4, 0.35], [5.4, 0.75, 'in'], [5.55, 1, 'out'], [7, 0.95]]),
        beam: { from: [0, 3.6, -18.2], to: [lerp(lerp(-330, HIDE[0] + 86, at(t, -0.4, 2.95, 'lin')), HIDE[0], back), lerp(120 - 40 * Math.cos(at(t, -0.4, 2.95, 'lin') * 3) - 40, HIDE[1], back)], k: 0.9 },
      });
      c.view(s.cams['5-6'].a, s.cams['5-6'].b, push).hand(0.01, 0.4); c.clip(1, 3000);
      const e = who(c, 'erlang'); e.at(0, 1.72, -18).face(180).pose('proud').alive(0.3); e.head?.({ pitch: -14, yaw: lerp(24, -26, at(t, 0, 3)) });
      c.shadow([0, 2.6, -18], 3);
    } },
  ],
};
