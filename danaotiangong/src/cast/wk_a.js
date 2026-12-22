// 悟空的脸·甲“小猴长大了”：换头版演员。身体、披挂、本事都用 wukong.js 的，这里只给头部网格，与皮毛、眼睛、须发、神态的参数。
import { defineActor } from '../engine/registry.js';
import { INDEX } from '../lib/skeleton.js';
import { qeul, qmul, qrot, qt, v3 } from '../engine/ik.js';
import { makeWukong } from './wukong.js';
import head from '../assets/mesh/wk_a.bin';

/** 毛流：脸周先贴着往外，再往后上方卷，像火；头顶从额往后梳 */
const COMB = `(abs(p.x)>.05&&p.y<1.42&&p.y>1.2?mix(vec3(sign(p.x)*1.,(p.y-1.34)*4.,-.75),vec3(sign(p.x)*.5,1.,-.75),smoothstep(.085,.17,abs(p.x))):vec3(p.x*5.,mix(-1.1,.5,smoothstep(1.17,1.36,p.y)),-1.))`;

/**
 * 神态。除通用参数外另有几项只归这张脸（见 makeWkA）：
 *   tilt 眉绕眉心转的角度（正 = 眉头抬起、眉梢垂下，忧；负 = 眉头压低，怒）  droop 上睑外角垂下的角度（负 = 内角压低，凶）
 */
const MOODS = {
  平静: { smile: 0.3, lid: 0.03 },
  得意: { smile: 0.95, squint: 0.3, lid: 0.08, brow: 0.5, tilt: -6, L: { brow: 0.7, smile: 0.35 } },
  坏笑: { smile: 0.55, squint: 0.5, lid: 0.1, brow: -0.3, tilt: -4, R: { smile: -0.35, brow: -0.2 }, L: { smile: 0.85, brow: 1.5 } },
  大笑: { smile: 1.2, open: 0.85, squint: 0.8, brow: 1.1, tilt: 0 },
  憋笑: { smile: 0.9, squint: 0.9, brow: 1.1, tilt: 8, pucker: 0.75, mouthY: 0.35, open: -0.03, L: { smile: 0.3 }, R: { smile: 0.3 } },
  愣: { brow: 1.2, wide: 0.8, open: 0.18, smile: -0.1 },
  疑惑: { brow: 0.2, browIn: 0.4, squint: 0.15, smile: -0.25, L: { brow: 1.7, lid: -0.1 }, R: { brow: -0.8, lid: 0.16 } },
  馋: { brow: 1.0, wide: 0.6, smile: 0.75, open: 0.22 },
  心疼: { brow: 0.9, tilt: 14, droop: 7, browIn: 0.9, lid: 0.16, smile: 0.12, squint: 0.1 },
  强笑: { brow: 0.7, tilt: 12, droop: 6, browIn: 0.6, smile: 0.95, lid: 0.1, open: 0.05 },
  怒: { brow: -1.0, tilt: -14, droop: -9, browIn: 0.9, squint: 0.4, smile: -0.9 },
  困: { lid: 0.55, brow: 0.7, tilt: 5, droop: 4, smile: 0.1 },
  睡: { lid: 1, brow: 0.3, smile: 0.4, blink: false },
};

const XK = ['tilt', 'droop'];
/** 给演员接上这张脸多出来的几项表情。逐帧无状态：reset 归零，mood 写入 */
export function makeWkA(stage, tw = {}) {
  const w = makeWukong(stage, {
    head,
    skin: { color: 0xa0601f, pale: 0xe8be84, skin: 0xf4b088, blush: 0xb52a10 },
    eye: { iris: 0xd98a10, r: 0.63, pupil: 0.3 },
    lid: { color: 0xc4573a, line: 0x140604 },
    brow: {}, tuft: {},
    headFur: [0.02, 700, { clump: 0.35, comb: COMB }],
    moods: MOODS, face: { lidClose: 48, lidCloseD: 16, brow: 7, jaw: 24 }, ...tw,
  });
  const X = Object.fromEntries(XK.map((k) => [k, 0])), F = { reset: w.reset, mood: w.mood, faceUp: w.faceUp }, q1 = qt(), t = v3();
  w.reset = function () { F.reset.call(w); for (const k of XK) X[k] = 0; return w; };
  w.mood = function (n, k = 1) { const m = w.def.moods?.[n]; for (const a of XK) X[a] += ((m?.[a] || 0) - X[a]) * k; return F.mood.call(w, n, k); };
  w.faceUp = function (...a) {
    F.faceUp.apply(this, a); const Q = this.rot;
    for (const s of 'LR') { const m = s === 'L' ? 1 : -1; if (X.tilt) { qeul(q1, 0, 0, m * X.tilt); const b = Q[INDEX['brow' + s]]; qmul(b, b.slice(), q1); } if (X.droop) { qeul(q1, 0, 0, m * X.droop); const b = Q[INDEX['lidU' + s]]; qmul(b, b.slice(), q1); } }
  };
  void qrot; void t; w.reset(); return w;
}
defineActor('wkA', (stage) => makeWkA(stage));
