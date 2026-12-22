// 八卦炉实验台：5-8（炉内）、5-9（炉外）。id 即镜号。
import '../src/fx/index.js';
import '../src/sets/bagualu.js';
import '../src/cast/mannequin.js';
import '../src/cast/wukong.js';
import '../src/cast/laojun.js';
import { SHOTS } from '../src/script.js';
import { at, kf, clamp, V, lerp } from '../src/lib/util.js';
const S = (id, from = id) => { const s = SHOTS.find((x) => x.id === from); return { id, dur: s.dur, lines: s.lines }; };

// —— 5-8　关上。漏风。
function s58(t, u, c) {
  const RING = 3.0, op = at(t, 0.15, 1.15, 'io'), k = t > RING ? 1 : 0, jolt = k * Math.exp(-(t - RING) * 4.5), br = 0.5 + 0.5 * Math.sin(t * 1.55 - 1.2);
  const s = c.set('bagualu', { mode: 'in', door: op, ring: k ? 1 + 0.25 * jolt * Math.cos((t - RING) * 38) : 0, hot: jolt, heat: 0.92 + 0.75 * jolt + 0.10 * k, breath: br, back: 0.9 }), fl = s.flick ?? 1;
  // 固定正中；箍紧那一下推半步
  c.cam([0, 1.35, 3.35 - 0.30 * at(t, RING, RING + 0.32, 'out5')], [0, 1.33, -2.6], 21.5); c.shake(0.035 * jolt); c.clip(0.1, 60);
  const lao = c.actor('laojun').at(0, -0.02, -3.12).face(0).peer(0.55 + 0.35 * at(t, 1.0, 1.6) + 0.1 * at(t, 4.6, 5.2)).mood(t < RING ? '好奇' : '贪看', at(t, 0.9, 1.3)).gaze([0, 0.95, 0.2]); c.say(lao, '太上老君');
  const wk = c.actor('wukong').look('bagua').at(0.0, 0.66, -0.25).face(8).pose('sleep').mood('睡').arm('L', { space: 'head', p: [0.10, -0.75, 0.75], hand: 'relax' }).arm('R', { space: 'head', p: [-0.15, -0.8, 0.8], hand: 'relax' }).leg('L', { space: 'world', p: [-0.40, 0.86, 0.02], pole: [0, 0, 1] }).leg('R', { space: 'world', p: [-0.34, 0.74, 0.10], pole: [0, 0, 1] }); wk.tailNose?.(0.9); c.say(wk, '悟空');
  wk.expr({ brow: -0.5 * at(t, 1.2, 1.5) * (1 - at(t, 2.6, 3)) }); wk.u('uCrack', 1.0 * at(t, RING, RING + 0.12) * (1 - 0.85 * at(t, RING + 0.5, RING + 1.8)));
  // 两盏背后的火光勾边，一盏从下往上照老君的脸
  c.light(0, [1.05, 1.42, -0.55], 0xe6fbff, 5.5 * fl).light(1, [-1.05, 1.42, -0.55], 0xfff3d6, 5.0 * fl).light(2, [0, 0.72, -2.25], 0xf4fcff, 7 * fl).light(3, [0.35, 1.75, 1.5], 0xcfeaf2, 1.1);
  c.shadow([0, 1.0, 0], 1.6).focus([0, 1.0, 0.25], 0.10);
  c.fx('emitter', { key: 'spk', n: 90, pos: [0, 0.7, -0.6], shape: 'disc', area: 1.7, dir: [0, 1, 0], speed: [0.3, 1.1], cone: 24, life: [1.2, 3], sprite: 'spark', size: [0.003, 0.008], colors: [0xffffff, 0xdff6ff, 0x8fd0e4], int: 7, grav: -0.4, curl: 0.2 });
}

// —— 5-9　一个惊天动地的喷嚏
function s59(t, u, c) {
  const X = 2.0, x = t - X, b = x > 0 ? 1 - Math.exp(-x * 0.9) : 0, sniff = 0.55 * Math.max(0, Math.sin(clamp((t - 1.0) / 0.32) * 3.14)) + 0.75 * Math.max(0, Math.sin(clamp((t - 1.38) / 0.3) * 3.14)) + at(t, 1.72, 1.96, 'in');
  const eyeK = at(t, 2.96, 3.3), pov = t >= 2.92;
  const s = c.set('bagualu', { mode: 'out', door: 0.10 + 0.1 * at(t, 0.7, 0.9), inhale: x < 0 ? sniff : 0, burst: b, heat: x < 0 ? 1 + 0.25 * at(t, 1.7, 2) : 1 });
  const D = s.DAIS, lao = c.actor('laojun').at(0, D, pov ? 5.32 : 4.42 + 0.55 * at(x, 0.02, 0.3, 'out')).face(180).servePlate(1).mood(t < X ? '好奇' : '愣').floor(D);
  if (!pov) lao.lean?.(0); if (pov) lao.hide('beardS', 'stacheLS', 'stacheRS', 'browLS', 'browRS', 'sashL', 'sashR', 'beard', 'stache', 'skirt', 'head', 'hair', 'crown', 'crownbase'); lao.beard(at(x, 0.03, 0.2, 'out')).gaze([0, D + 1.6, 2]); if (x > 0) lao.tilt([-14 * at(x, 0.02, 0.25, 'out') + 8 * at(x, 0.4, 0.8), 0, 0]); c.say(lao, '太上老君');
  if (!pov) { // 起幅全景，老君凑近时跟着凑近；气浪把镜头掀回去
    const p = V(8.6, 3.2, 11.4).lerp(V(5.7, 2.9, 5.9), at(t, 0.1, 1.9)), back = at(x, 0, 0.35, 'out3'); p.lerp(V(8.8, 3.6, 12.6), back); const l = V(0.3, 3.5, 0.6).lerp(V(0.05, 2.8, 2.7), at(t, 0.6, 1.9)).lerp(V(0.2, 4.0, 0.8), back), m = at(x, 0.42, 0.74, 'io'); /* 掀翻之后扑到他脸上：胡子平平贴着 */ p.lerp(V(2.3, D + 1.72, 3.35), m); l.lerp(V(0, D + 1.50, 4.95), m); c.cam(p, l, lerp(lerp(37, 32, at(t, 0.2, 1.9)) + 12 * back, 24, m)); c.clip(0.1, 4000); c.shake(x > 0 ? 0.22 * Math.exp(-x * 4) : 0.006 * sniff); if (x > 0) c.bang?.(0.0);
    c.flash(x > 0 ? 0.55 * Math.exp(-x * 9) : 0, [0.95, 1, 1]);
  } else { // 从玉盘的高度慢慢抬起，对上烟里那双眼
    const k = at(t, 2.95, 5.2, 'io'); c.cam([0.06, D + lerp(1.34, 1.60, k), lerp(5.14, 4.55, k)], [0, D + lerp(1.24, 1.52, k), 2.5], 23); c.clip(0.05, 2000); c.hand(0.02); c.flash(0.12 * (1 - at(t, 2.92, 3.15)), [0.95, 0.98, 1]);
  }
  if (pov) { const wk = c.actor('wukong').look('bagua').at(0, D + 0.18, 2.5).face(0).pose('stand').mood('困', 0.35).u('uSoot', 0.65).gaze([0, D + 1.6, 5]); c.say(wk, '悟空');
    const y = D + 0.18 + 1.27; c.set('bagualu', { mode: 'out', burst: b, vol: false, eyes: { k: eyeK * (1 - 0.55 * at(t, 5, 6.1)) * (0.92 + 0.08 * Math.sin(t * 9)), at: [wk.point('eyeL') , wk.point('eyeR')], size: 0.13 - 0.02 * at(t, 5, 6), open: at(t, 2.96, 3.2) } }); }
  if (x > 0) {
    c.vol('puff', { e0: [0, D + 1.2 + 0.5 * b, -0.9, 1.5 + 2.2 * b], e1: [1.6 + 1.6 * b, D + 1.3 + 0.8 * b, -0.6, 1.2 + 1.9 * b], e2: [-1.6 - 1.6 * b, D + 1.2 + b, -0.7, 1.2 + 2.0 * b], e3: [0.2, D + 3.0 + 1.6 * b, -1.0, 1.3 + 2.2 * b], flat: 0.98, softness: pov ? 2.6 : 1.9, curl: 0.25, dens: 1.3, flow: [0.1, 0.45, 0.05], lit: pov ? 0x8fa0aa : 0xffffff, ambT: pov ? 0x5a6a74 : 0xf0f6fa, ambB: pov ? 0x2a343c : 0xb4c4ce, amb: pov ? 0.5 : 1.7 });
    c.fx('shock', { pos: [0, s.FC.y, 0], at: X, r: 9, dur: 0.8, ground: 0, dust: 0.6, sparks: 0, dustCol: 0xf4f6f4 }); c.fx('debris', { kind: 'jade', pos: [0, s.FC.y, 0], at: X, n: 90, speed: [6, 24], size: 0.12, floor: 0, glow: 0.8, glowCol: 0xeafcff });
    c.fx('emitter', { key: 'sparks', burst: true, at: X, over: 0.1, n: 420, pos: [0, s.FC.y, 0], shape: 'ball', area: 1.6, dir: [0, 0.4, 1], cone: 180, speed: [5, 26], drag: 1.6, grav: 3, life: [0.5, 1.8], sprite: 'spark', size: [0.01, 0.03], stretch: 0.05, colors: [0xffffff, 0xeafcff, 0x9fd8ea], int: 9 });
  }
  if (t > 0.75 && x < 0.1) c.fx('smoke', { key: 'wisp', pos: [s.anchors.doorOut.x + 0.1, s.anchors.doorOut.y + 0.35, s.anchors.doorOut.z + 0.25], t: t - 0.8, n: 26, size: [0.10, 0.45], speed: [0.25, 0.7], col: 0xd8dee0 });
  c.shadow([0, 2, 2.6], 6); if (pov) { c.fx('smoke', { key: 'veil', pos: [0, D + 0.7, 3.1], area: 1.0, n: 26, size: [0.5, 1.4], speed: [0.12, 0.4], col: 0x6f7c84, k: 0.55 }); const rv = at(t, 4.7, 6.1); c.light(2, [0.9, D + 2.2, 1.6], 0xe8f6ff, 1.6 + 4 * rv).light(3, [-0.8, D + 1.0, 3.6], 0xfff0d8, 1.3 * rv); c.look({ key: { int: lerp(0.10, 1.3, rv) }, fill: { int: 0.1 + 0.3 * rv }, hemi: { int: lerp(0.06, 0.3, rv) }, env: { k: lerp(0.08, 0.5, rv) } }); }
}

export default { shots: [ { ...S('5-8'), run: s58 }, { ...S('5-9'), run: s59 },
  { id: 'n1', dur: 4, run(t, u, c) { c.set('bagualu', { mode: 'in' }); c.cam([0, 1.35, 3.3], [0, 1.3, -2.6], 24); } }, { id: 'n2', dur: 4, run(t, u, c) { c.set('bagualu', { mode: 'out' }); c.cam([8.6, 3.2, 11.4], [0.3, 3.5, 0.6], 37); c.shadow([0, 2, 2.6], 6); } } ] };
