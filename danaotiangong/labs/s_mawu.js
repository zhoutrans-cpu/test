// 天马监实验台：镜 3-3。节拍全部由台词推出来：太白说完 → 扯蝴蝶结 → 呼哨 → 反向急甩 → 云沿。
import '../src/sets/mawu.js';
import '../src/fx/index.js';
import '../src/cast/wukong.js';
import '../src/cast/taibai.js';
import '../src/cast/tianma.js';
import '../src/cast/pangma.js';
import '../src/cast/tianmaqun.js';
import { SHOTS } from '../src/script.js';
import { Q } from '../src/engine/globals.js';
import { at, hit, lerp, win, clamp } from '../src/lib/util.js';

const S = (id) => SHOTS.find((s) => s.id === id), D = 180 / Math.PI;
const mix = (a, b, k) => ({ p: a.p.map((v, i) => lerp(v, b.p[i], k)), l: a.l.map((v, i) => lerp(v, b.l[i], k)), fov: lerp(a.fov, b.fov, k) });
const HERO = 5; // 被扯开蝴蝶结的那一匹（近排编号），用真天马

export default {
  setup() { if (Q.name === 'draft') { Q.volScale = 0.45; Q.volSteps = 48; } },
  shots: [
    { ...S('3-3'), run(t, u, c) {
      const tb = c.line(1).end - 0.25, tw = tb + 0.62, run = t - tw, late = t >= tw + 0.7;
      const s = c.set('mawu', { open: at(t, tw - 0.02, tw + 0.5, 'lin'), run, hide: [HERO], wind: 0.3 + 1.2 * at(t, tw, tw + 0.5), edge: t > tw + 0.6, seaY: late ? -38 : -20 }), A = s.anchors, C = s.cams['3-3'];
      // 机位：匀速向左横移 → 急甩（向右追马群）→ 停在云沿
      const k1 = at(t, 0, tw, 'lin'), v = mix(mix(mix(C.a, C.b, k1), C.whip, at(t, tw + 0.25, tw + 0.95, 'in')), C.c, at(t, tw + 0.8, tw + 1.5, 'out3')); c.cam(v.p, v.l, v.fov); c.clip(0.3, 1500);
      // 人：替导演走一遍大位置
      const w = c.actor('wukong').look('shihou'), kw = at(t, 0, tb - 0.25, 'lin'), x = lerp(A.walkA[0], A.walkB[0], kw), z = lerp(A.walkA[2], A.walkB[2], at(t, tb - 1.6, tb - 0.3));
      if (!late) {
        const pull = win(t, tb - 0.35, tb + 0.3, 0.18), b = c.actor('taibai'), h = c.actor('tianma'), f = A.flight(HERO, run);
        w.at(x, 0, z).face(-90 - 70 * at(t, tb - 0.7, tb - 0.3)).walk(A.walkA[0] - x, {}, 1 - at(t, tb - 0.5, tb - 0.25)); if (t < tb - 0.6) w.gaze([x - 0.4, 1.9, -3], 0.8); w.arm('L', { p: [-0.1, 0.62, 0.8], hand: 'grip' }, pull); c.say(w, '悟空');
        b.at(x + 1.75, 0, z + 0.55).face(-90).stroll(A.walkA[0] - x).mood('体面'); c.say(b, '太白金星');
        h.at(f.p.x, f.p.y, f.p.z).face(lerp(112, 90, at(t, tw, tw + 0.3)) + f.yaw * D).mood(t < tb ? '木然' : '醒').u('uAlpha', 0.42 + 0.16 * hit(t, tb, 0.8)); if (t > tb) h.unbraid(t, tb, 13); h.u('uGlow', 1.25 + 0.9 * hit(t, tb, 0.5)); if (run > 0) h.gallop(f.run * 5.2, {}, clamp(run * 4));
      } else {
        const tp = tw + 1.5, q = at(t, tp + 0.35, tp + 1.8, 'in'), R = A.roll(q), g = c.actor('pangma').look('braided'), k = at(t, tp + 0.2, tp + 0.7);
        g.at(...R.p).face(90).pose('sit').mood(q > 0 ? '惊' : '不情愿'); if (q > 0) g.roll(R.dist / 3.1, { k: at(q, 0, 0.12) });
        w.at(A.push[0] + 0.45 * k, 0, A.push[2]).face(90).pose('push');
      }
      // 万马：近处的几十匹过去之后，后头还有一整条光的河，从台子背后涌出云沿，拐上天去
      if (run > 0.5) { const d = 30 + Math.max(0, run - 0.5) * 30, P = { path: [[-60, 1.5, -20], [-20, 1.8, -13], [8, 2.2, -11], [24, 4.2, -17], [44, 10, -38], [70, 20, -78], [118, 34, -140], [190, 60, -230]], dist: d, wave: 1.2 }; c.fx('tianmaqun', { ...P, n: 70, len: 52, spread: [2.6, 1.1], tail: 6, glow: 1.15 }); c.fx('tianmaqun', { ...P, key: 'he', dist: d + 4, n: 520, len: 120, spread: [4.2, 2.0], tail: 11, body: false, width: 1.1, glow: 1.0 }); }
      // 布光、焦点、气流
      const px = late ? A.edge[0] - 2 : x; c.shadow([px, 0.8, late ? 0 : -1], late ? 5 : 6.5); c.focus(t < tw + 0.3 ? [x, 1, z] : [A.edge[0] - 1.5, 0.8, 0.6], 0.25, 0.7);
      c.post({ radial: 0.1 * win(t, tw + 0.15, tw + 1.15, 0.3), mblur: 0.5 }); c.shake(0.1 * hit(t, tw + 0.1, 2.2));
      c.fx('motes', { pos: [v.l[0], 2, -1], area: [14, 5, 9], n: 160, int: 0.6 });
    } },
    // 近看一栏：辫子、蝴蝶结、栏板
    { id: 'close', dur: 4, run(t, u, c) { c.set('mawu'); c.cam([-0.6, 1.5, 1.6], [-2.2, 1.1, -3], 34); c.shadow([-2, 1, -3], 3.5); } },
  ],
};
