// 南天门实验台：镜 3-2。正面对称，一根金箍棒架在两柱之间；机位锁死，只有云在脚下流。
import '../src/sets/nantianmen.js';
import '../src/fx/index.js';
import '../src/cast/wukong.js';
import '../src/cast/taibai.js';
import { SHOTS } from '../src/script.js';
import { Q } from '../src/engine/globals.js';
import { at } from '../src/lib/util.js';

const S = (id) => SHOTS.find((s) => s.id === id);
export default {
  setup() { if (Q.name === 'draft') { Q.volScale = 0.45; Q.volSteps = 48; } },
  shots: [
    { ...S('3-2'), run(t, u, c) {
      const s = c.set('nantianmen'), A = s.anchors; c.view(s.cams['3-2']); c.clip(0.5, 1500);
      const th = c.line(3).at, w = c.actor('wukong').look('shihou'), b = c.actor('taibai'), sw = Math.sin(t * 2.6) * 0.2, on = at(t, th - 0.75, th - 0.3, 'in'); // on：官帽落下来
      w.at(A.seat[0], A.seat[1] - 0.41, 0.02).pose('sit').leg('L', { p: [0.05, 0.2, 0.42 + sw], foot: [20, 5], air: true }).leg('R', { p: [0.05, 0.2, 0.42 - sw], foot: [20, 5], air: true }).arm('LR', { p: [0.12, -0.72, 0.1], hand: 'grip' }).gaze(b, 0.8).expr({ smile: 0.6 }); c.say(w, '悟空');
      w.hold('staff', 'R', { mode: 'free', pos: A.staffA, dir: [1, 0, 0], len: A.staffLen, thick: 1.4 }); if (t > th - 0.75) w.hat({ on: 1, drop: 0.5 * (1 - on) });
      b.at(...A.taibai).face(-40).gaze(w).mood('体面'); t < th - 0.3 ? b.offer(at(t, 2.9, 3.6)) : b.offer(1 - at(t, th - 0.1, th + 0.6)); c.say(b, '太白金星');
      c.shadow([0, 1, 0], 4.2); c.focus([0, 1.3, 0], 0.35, 0.6);
      c.rays(A.glow, 0.06, [1, 0.94, 0.8], 0.7, 1.2);
      c.fx('motes', { pos: [0, 2, -2], area: [9, 4, 8], n: 160, int: 0.6 });
    } },
    // 只看背景：不放人、不放云
    { id: 'bg', dur: 4, run(t, u, c) { const s = c.set('nantianmen', { cloud: 0 }); c.view(s.cams['3-2']); c.clip(0.5, 1500); c.shadow([0, 1, 0], 4.2); } },
  ],
};
