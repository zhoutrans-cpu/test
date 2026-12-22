// 瑶池实验台：镜 4-5。沿长桌匀速推进，“您那颗”一出口，所有筷子停在半空；落幅是珠帘。
import '../src/sets/yaochi.js';
import '../src/fx/index.js';
import '../src/cast/yudi.js';
import '../src/cast/taibai.js';
import { SHOTS } from '../src/script.js';
import { Q } from '../src/engine/globals.js';
import { at, lerp } from '../src/lib/util.js';

const S = (id) => SHOTS.find((s) => s.id === id);
export default {
  setup() { if (Q.name === 'draft') { Q.volScale = 0.45; Q.volSteps = 48; } },
  shots: [
    { ...S('4-5'), run(t, u, c) {
      const f = c.line(2).at + 0.12, last = c.line(3).at, te = Math.min(t, f);   // f：筷子停住的那一刻；last：“发兵”
      const s = c.set('yaochi', { eat: (te / f) * 1.73, chew: 1 - at(t, f - 0.1, f) }), A = s.anchors, { a, b } = { a: s.cams['4-5'].a, b: s.cams['4-5'].c };
      // 机位：全程匀速直推，最后 2.4 秒一边推一边抬到珠帘的高度、收紧焦段
      const k = at(t, 0, last - 0.1, 'lin'), z = lerp(a.p[2], b.p[2], k), e = at(t, last - 2.4, last - 0.1);
      c.cam([0, lerp(a.p[1], b.p[1], e), z], [0, lerp(lerp(a.l[1], 1.8, k), b.l[1], e), Math.max(z - 12, b.l[2])], lerp(a.fov, b.fov, e)); c.clip(0.05, 900);
      const y = c.actor('yudi').at(...A.yudi).sit().mood('端坐').curtain({ sway: 0.35 * (1 - at(t, f - 0.4, f + 0.3)) }); c.say(y, '玉帝');
      const b2 = c.actor('taibai').at(...A.taibai).face(150).report(0.55).gaze(y, 0.6).mood('心虚'); c.say(b2, '太白金星');
      // 布光：主光与圆光都在正背后；只在落幅时给珠帘补一盏暖白的小灯
      c.shadow([0, 1, z - 4], 7); c.focus(Math.max(1.4, Math.min(7, z - A.beads[2])), 0.4, 0.7);
      c.light(0, [0.7, A.beads[1] + 0.5, A.beads[2] + 1.6], 0xfff2dc, 2.2 * e, 7);
      c.fog({ dens: lerp(0.0165, 0.007, e) }); c.post({ con: lerp(1.2, 1.32, e), bloom: lerp(0.42, 0.3, e) });
      c.fx('motes', { pos: [0, 1.7, z - 4], area: [6, 2.4, 8], n: 160, int: 0.6 });
    } },
    // 只看布景（量预算用）
    { id: 'bg', dur: 4, run(t, u, c) { const s = c.set('yaochi', { eat: t * 0.42 }); c.view(s.cams['4-5'].a); c.clip(0.05, 900); c.shadow([0, 1, 0], 7); } },
  ],
};
