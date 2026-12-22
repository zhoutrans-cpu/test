// 龙宫实验台：每一镜一个，id 即镜号。
import '../src/fx/index.js';
import '../src/sets/longgong.js';
import '../src/cast/mannequin.js';
import '../src/cast/wukong.js';
import { makeMannequin } from '../src/cast/mannequin.js';
import { defineActor, has } from '../src/engine/registry.js';
import { SHOTS } from '../src/script.js';
import { at, kf, clamp, V, lerp } from '../src/lib/util.js';
const S = (id, from = id) => { const s = SHOTS.find((x) => x.id === from); return { id, dur: s.dur, lines: s.lines }; };
// 替身：角色组的真身没登记时顶上，名字相同，导演照抄即可
if (!has('actor', 'wukong')) defineActor('wukong', (st) => makeMannequin(st, { H: 1.5, cape: false, skirt: false, look: 'bare', color: 0xa8743a, face: 0xc8503a }));
if (!has('actor', 'longwang')) defineActor('longwang', (st) => makeMannequin(st, { H: 2.1, heads: 5.2, tail: false, cape: true, skirt: true, color: 0x2f7f7a, face: 0x9fcfb8, joint: 0xc9a24a }));


// —— 2-1　俯冲入水，急停在两张脸前
const ENTRY = V(-0.2, 0.93, 0.31).normalize().multiplyScalar(100); // 悟空扎进去的地方
function s21(t, u, c) {
  const cut = 2.0;
  if (t < cut) { // 太空：跟着那粒金星往下扑
    const k = at(t, 0, cut, 'in3'), e = at(t, 0, cut, 'in'), hitT = 1.05, dir = V(-300, 120, 90), P = (x) => ENTRY.clone().addScaledVector(dir, 1 - at(x, -0.1, hitT, 'in'));
    const h = P(t), tail = P(t - 0.28); // 悟空此刻只是一粒拖着尾巴的金星，从左上扎进海里，溅起一圈慢悠悠的水冠
    c.set('longgong', { mode: 'out', splash: at(t, hitT - 0.03, hitT + 2.2, 'lin'), lance: t < hitT ? { a: tail.toArray(), b: h.toArray(), w: 0.9, k: 1.4, halo: 6, fade: [0.9, 0], tip: 3 } : null });
    c.cam(path21(e), V(lerp(-14, ENTRY.x, e), lerp(16, ENTRY.y, e), lerp(0, ENTRY.z * 0.6, e)), lerp(38, 52, k), -0.10 * (1 - e)); c.clip(0.5, 6000);
    c.flash(at(t, 1.86, cut, 'in') * 0.55, [0.45, 0.95, 1]);
  } else { // 水下：一路气泡，第 3 秒钉住
    const x = t - cut, k = at(x, 0, 1.0, 'out3'), st = 1 - Math.exp(-Math.max(0, x - 0.92) * 9) * Math.cos(Math.max(0, x - 0.92) * 16);
    c.set('longgong', { mode: 'in', pr: 12, coil: true, t: t + 3 });
    const from = V(7, 25, 58), to = V(0, 1.86, 33.9); const p = from.clone().lerp(to, k); p.x += Math.sin(k * 3.14) * -5; c.cam(p, V(lerp(-6, 0, k), lerp(4, 1.84, k), lerp(20, 30, k)), lerp(58, 22.5, at(x, 0.1, 1.0, 'out')), 0.22 * (1 - k)); c.clip(0.1, 900);
    if (x > 0.9) c.shake(0.05 * Math.exp(-(x - 0.92) * 7)); c.hand(0.012);
    c.flash((1 - at(x, 0, 0.35, 'out')) * 0.6, [0.45, 0.95, 1]);
    const lw = c.actor('longwang').at(-0.50, 0, 30).face(82).pose('proud').gaze([0.4, 1.85, 30.1]); c.say(lw, '龙王');
    const drop = at(t, 2.75, 3.05, 'out'), sw = Math.sin((t - 3) * 2.6) * 6 * Math.exp(-Math.max(0, t - 3) * 0.9);
    const wk = c.actor('wukong').at(0.50, 1.60 + 1.9 * (1 - drop), 30.06).face(-82).pose('relaxed').flip([0, 0, 180 + sw]).gaze([-0.6, 1.9, 30.1]); c.say(wk, '悟空');
    two21(c); c.fx('bubbles', { key: 'way', pos: [0, 0.2, 31], area: 2.2, n: 60, k: 0.8 }); c.fx('bubbles', { key: 'rush', pos: [p.x * 0.6, p.y - 6, p.z - 7], area: 3.5, n: 160, speed: [3, 9], size: [0.03, 0.22], k: 1 - at(x, 0.6, 1.4) });
  }
}
const path21 = (e) => V(lerp(-60, ENTRY.x * 1.02, e) , lerp(110, ENTRY.y * 1.03, e), lerp(430, ENTRY.z * 1.1, e));
/** 照面的布光：头顶侧后一束青白，两张脸各有一条冷轮廓；金柱在正中当一道暖的底 */
function two21(c) {
  c.key({ dir: [-0.30, 0.82, -0.50], col: 0xc4f6ff, int: 4.2 }).fill({ dir: [0.1, 0.25, 1], col: 0x3f9fae, int: 0.9 }).rim({ col: 0xaef6f4, int: 1.3, p: 2.6 });
  c.light(0, [0.1, 2.5, 30.9], 0xf4f0d4, 1.6).light(1, [-1.9, 2.3, 28.8], 0x8ff0f0, 7).light(2, [1.9, 1.5, 28.8], 0x8ff0f0, 7);
  c.shadow([0, 1.8, 30], 2.4).focus([0, 1.85, 30.2], 0.34).fx('motes', { pos: [0, 2, 30], area: [6, 4, 5], n: 160, k: 0.7 });
}

// —— 2-2　三声“小点儿”
function s22(t, u, c) {
  const L0 = c.line(0), L1 = c.line(1), a1 = L0.end + 0.05, a2 = L1.at + 0.75, a3 = Math.max(L1.end + 0.1, 4.75);
  const pil = kf(t, [[a1, 1], [a1 + 0.42, 0.6666, 'out5'], [a2, 0.6666], [a2 + 0.36, 0.3333, 'out5'], [a3, 0.3333], [a3 + 0.45, 0, 'in']]);
  const s = c.set('longgong', { mode: 'in', throne: false, pr: 70, lineK: 1 - 0.94 * at(t, a3 + 0.6, a3 + 1.1, 'out'), pillar: pil, foot: kf(t, [[a1, 2.4], [a1 + 0.5, 1.3], [a2, 1.3], [a2 + 0.4, 0.55]]), footR: kf(t, [[a1, 6.5], [a1 + 0.5, 2.9], [a2 + 0.1, 2.9], [a2 + 0.5, 1.5]]), glow: 1 + 1.6 * (Math.exp(-Math.max(0, t - a1) * 5) * (t > a1) + Math.exp(-Math.max(0, t - a2) * 5) * (t > a2)), hot: pil < 0.3 ? 0.5 * (1 - pil / 0.3) : 0, span: [lerp(-4, 0.35, at(t, a3 + 0.4, a3 + 0.75, 'out')), lerp(92, 2.25, at(t, a3 + 0.4, a3 + 0.75, 'out'))] });
  if (t > a3 + 0.62) c.fx('ruyi', { from: [0, 0.35, -0.44], to: [0, 2.25, -0.44], hot: 0.8 * Math.exp(-(t - a3 - 0.62) * 2.2) });
  const w = c.actor('wukong').at(0, 0, 0).face(lerp(180, 112, at(t, a3 + 0.3, a3 + 0.9))).pose('relaxed').floor(0);
  if (t > a3 + 0.35) w.arm('L', { space: 'world', p: [0.02, 1.02, -0.40], grip: true, hand: 'grip' }, at(t, a3 + 0.3, a3 + 0.5)).mood('得意', at(t, a3 + 0.5, a3 + 0.9)).gaze([0, 1.5, -0.44], at(t, a3 + 0.3, a3 + 0.7));
  // 机位：远 → 中 → 近 → 贴脸，每缩一次扑近一截；始终在绕
  const az = kf(t, [[0, -0.42], [a1, -0.18, 'lin'], [a2, 0.10, 'lin'], [a3, 0.34, 'lin'], [a3 + 0.7, 0.86, 'out'], [c.dur, 0.98, 'lin']]);
  const r = kf(t, [[0, 47], [a1 + 0.05, 44, 'lin'], [a1 + 0.65, 17, 'out3'], [a2 + 0.05, 16, 'lin'], [a2 + 0.6, 6.6, 'out3'], [a3 + 0.1, 6.2, 'lin'], [a3 + 0.8, 1.95, 'out3'], [c.dur, 1.8, 'lin']]);
  const y = kf(t, [[a1, 1.2], [a1 + 0.65, 1.5], [a2 + 0.6, 1.3], [a3 + 0.8, 1.36]]), ly = kf(t, [[0, 8.4], [a1, 8.4], [a1 + 0.65, 3.4, 'out3'], [a2 + 0.05, 3.4], [a2 + 0.6, 1.55, 'out3'], [a3 + 0.8, 1.26, 'out']]), fov = kf(t, [[a1, 33], [a1 + 0.65, 36], [a2 + 0.6, 34], [a3 + 0.8, 27]]);
  const lx = kf(t, [[a3, 0], [a3 + 0.8, 0.03]]);
  c.cam([Math.sin(az) * r + lx, y, Math.cos(az) * r], [lx, ly, -0.12], fov); c.clip(0.1, 900);
  for (const h of [a1, a2, a3 + 0.4]) c.shake(0.10 * (t > h ? Math.exp(-(t - h) * 6) : 0) * Math.min(1, r / 8 + 0.15));
  const near = at(t, a3 + 0.2, a3 + 0.8);
  c.rim({ col: 0xa8f4f4, int: 1 + near, p: 2.6 }).shadow([0, 0.9, 0], lerp(14, 1.6, at(t, a2, a3 + 0.6)));
  c.key({ col: [lerp(0.45, 0.78, near), lerp(0.88, 0.95, near), 1] }); c.light(0, [-1.4, 1.9, -1.3], 0xbff4f6, 6 * near).light(1, [0.25, 1.35, -0.5], 0xffe2a0, 1.6 * near).light(2, [0.9, 1.7, 1.4], 0xf6f0e0, 1.5 * near); if (near > 0.3) c.focus([0, 1.3, 0], 0.4 * near);
  c.fx('motes', { pos: [0, 2, 2], area: [9, 5, 9], n: 200, k: 0.7 });
}

// —— 2-3　海飞了
function s23(t, u, c) {
  const L0 = c.line(0), L1 = c.line(1), b0 = 1.2, pull = at(t, 3.5, 5.6, 'io3'), dr = at(t, 5.2, c.dur, 'lin');
  // 鱼那颗水球：从右下飘进来，停在镜头前左看右看，然后随着后拉落到画面中下
  const fp = path23(t), side = kf(t, [[2.2, 0.75], [2.55, 0.75], [2.85, -0.8], [3.3, -0.8], [3.65, 0.55], [4.6, 0.4], [5.2, -0.5], [7, 0.3], [9.5, -0.2]]);
  const LW = V(-1.72, 0.0, 1.25), WK = V(1.62, -0.35, 1.1 + 0.05 * Math.sin(t * 0.8)); const bs = 0.62, by = WK.y - bs * 0.94;
  c.set('longgong', { near: true, at: [-46, 10, -400], pillar: 0, jig: 0.02 * at(t, 0, b0, 'in') * (1 - at(t, b0 + 0.6, b0 + 1)), float: at(t, b0, 8.5, 'lin') ** 0.72, nearGo: at(t, 1.9, 6.4, 'lin'), treas: at(t, 2.6, 5.2, 'out'), seaTint: 0x5f8fc0,
    fish: t > 1.6 ? { p: fp, r: 0.6, yaw: side * 0.62, look: [side, 0.05], brow: 0.35 + 0.65 * at(t, 2.6, 3), sad: 0.6, blink: Math.max(at(t, 3.05, 3.12) * (1 - at(t, 3.16, 3.25)), at(t, 5.9, 5.96) * (1 - at(t, 6.0, 6.1))) } : null,
    heroes: [[WK.x, by, WK.z, bs], [lerp(-1.6, -3.3, pull), lerp(0.8, 0.95, pull), lerp(1.4, 5.2, at(t, 3.7, 5.2, 'lin')), 0.30], [lerp(2.2, 3.2, pull), lerp(-0.9, -1.25, pull), lerp(0, 5.6, at(t, 3.9, 5.6, 'lin')), 0.42], [-2.85, -1.45, 3.6, 0.5], [2.95, 1.45, 3.1, 0.34], [-0.5, 1.72, 2.6, 0.17]] });
  c.cam([lerp(0, 0.12, pull) - 0.25 * dr, lerp(0.05, 0.12, pull), lerp(2.6, 8.0, pull) + 0.5 * dr], [lerp(-0.1, 0, pull), lerp(0.05, 0.02, pull), -2], lerp(36, 32, pull)); c.clip(0.1, 4000); c.focus([0, 0, lerp(0.4, 1.3, pull)], lerp(0.25, 0.42, pull)); c.hand(0.02, 0.35);
  if (pull > 0) { const lw = c.actor('longwang').at(LW.x, LW.y - 1.05, LW.z).face(48).pose('float').flip([0, 0, lerp(-10, 22, at(t, 3.6, 8.5)) + 360 * 0]).arm('R', { space: 'head', p: [0.4, 1.2, 0.2], hand: 'relax' }, at(t, 5.6, 6.2)).gaze([1.6, 0.4, 1.2]); c.say(lw, '龙王');
    const wk = c.actor('wukong').at(WK.x, WK.y, WK.z).face(-38).pose('relaxed').hold('staff', 'R', { mode: 'shoulder' }).gaze(lw.point('head')).floor(WK.y); c.say(wk, '悟空'); }
  near23(c, pull);
}
const path23 = (t) => { const a = at(t, 1.7, 2.9, 'out3'), b = at(t, 3.7, 6.0); return [lerp(lerp(2.6, 0.02, a), 0.0, b) + 0.05 * Math.sin(t * 0.7), lerp(lerp(-1.6, 0.03, a), -0.98, b) + 0.03 * Math.sin(t * 0.9), lerp(lerp(-1.5, 0.15, a), 2.7, b)]; };
/** 失了海以后只剩星光：左后上方一束冷白逆光，把每颗水珠与两个人都剪出来 */
function near23(c, k = 1) {
  c.key({ dir: [-0.50, 0.55, -0.62], col: 0xe8f8ff, int: 5.4 }).fill({ dir: [0.55, 0.05, 0.8], col: 0x3f8fb8, int: 0.8 }).hemi({ sky: 0x6fb8d0, gnd: 0x1a2a48, int: 0.55 }).rim({ col: 0xb8f0ff, int: 1.5, p: 2.5 });
  c.light(0, [-0.2, 1.3, 3.4], 0xbfeef0, 7 * k).light(1, [0.1, -1.2, -0.6], 0x4fc8d8, 9 * k); c.shadow([0, 0, 1.2], 3.2).post({ bloom: 0.55 });
}

// —— 2-4（前三秒）　金线冲天：镜头追着棍尖往上
function s24(t, u, c) {
  const W = [1.62, -0.35, 1.1], tip = (x) => 1.4 + 9 * Math.max(0, x - 0.35) + 260 * Math.max(0, x - 0.35) ** 3.1, y = tip(t), sp = clamp((t - 0.35) / 1.6), lag = lerp(0.6, 9, sp ** 2);
  c.set('longgong', { near: true, at: [-46, 10 , -400], pillar: 0, float: 1, treas: 1 - at(t, 1.2, 1.4), nearGo: 1, column: 1, columnAt: [W[0], 0, W[2]], climb: t > 0.8 ? { at: [W[0], W[2]], y, k: at(t, 0.8, 1.5), stretch: 1 + 26 * sp, neb: 0.9 } : null, glowAt: [W[0], y, W[2], 0.6], heroes: [[W[0], W[1] - 0.58, W[2], 0.62]], lance: { a: [W[0] + 46, -1 - 10, W[2] + 400], b: [W[0] + 46, y - 10, W[2] + 400], w: lerp(0.03, 0.10, sp), k: 1.5, halo: 7, fade: [0, 0], tip: 2.5, speed: 9 } });
  const az = lerp(0.5, 1.5, at(t, 0, 3, 'lin')), d = lerp(4.6, 6.5, sp); // 贴着金线盘旋，抬头追那点亮
  c.cam([W[0] + Math.sin(az) * d, Math.max(y - lag - 1.2, 0.1 + 1.2 * t), W[2] + Math.cos(az) * d], [W[0], y + lerp(0.2, 5, sp), W[2]], lerp(40, 62, sp), lerp(0, 0.35, sp)); c.clip(0.1, 6000); c.shake(0.03 * sp); c.post({ radial: 0.22 * sp, mblur: lerp(0.8, 0, at(t, 0.8, 1.1)), bloom: 0.65 });
  if (t < 1.3) { const wk = c.actor('wukong').at(...W).face(-20).pose('relaxed').floor(W[1]).arm('R', { space: 'world', p: [W[0] + 0.02, y > 2 ? 1.0 : 0.9, W[2] + 0.3], hand: 'grip', grip: true }).gaze([W[0], 30, W[2]]); }
  near23(c, 1); c.light(2, [W[0] + 0.3, y - 0.5, W[2] + 0.8], 0xffdf9a, 6);
  c.fx('motes', { pos: [W[0], y, W[2]], area: [10, 14, 10], n: 160, k: 0.8 });
}

// —— 6-2（前一秒半）　目光掠过冻住的海
function s62(t, u, c) {
  const P = [0, 7, 152]; c.set('longgong', { ring: 1, pillar: 0, huddle: 1, near: true, nearGo: 0, heroes: [[P[0] + 0.02, P[1] + 1.36, P[2] + 0.52, 0.19]] });
  // 时间在他身边慢下来一口气，然后猛地甩开
  const k = kf(t, [[0, 0], [0.5, 0.44, 'out'], [1.05, 0.56, 'lin'], [1.6, 1, 'in'], [7, 1]]);
  const A = V(-150, 74, 330), B = V(P[0] - 1.2, P[1] + 1.65, P[2] + 4.6), C = V(P[0] + 1.9, P[1] + 0.9, P[2] + 3.5), D = V(330, -70, 330), M = V(46, 9, 236); const bz = (x) => C.clone().multiplyScalar((1 - x) ** 2).addScaledVector(M, 2 * x * (1 - x)).addScaledVector(D, x * x); const q = k < 0.44 ? A.clone().lerp(B, k / 0.44) : k < 0.56 ? B.clone().lerp(C, (k - 0.44) / 0.12) : bz((k - 0.56) / 0.44);
  const L = V(P[0] + 0.1, P[1] + 1.15, P[2]).lerp(V(620, -160, 260), at(t, 0.98, 1.5, 'io')); c.cam(q, L, lerp(48, 38, at(t, 0, 0.6)), -0.12 * at(t, 0.9, 1.4)); c.clip(0.1, 6000);
  const lw = c.actor('longwang').at(P[0], P[1] + 0.42, P[2] - 0.05).face(24).pose('squat').head(24, -8, 0).arm('L', { space: 'world', p: [P[0] + 0.2, P[1] + 1.2, P[2] + 0.5], hand: 'palm' }).arm('R', { space: 'world', p: [P[0] - 0.18, P[1] + 1.2, P[2] + 0.5], hand: 'palm' }).gaze([P[0], P[1] + 1.36, P[2] + 0.52]);
  // 天黑了：只剩一束极冷的侧逆光；他怀里那捧水是唯一有颜色的东西
  c.key({ dir: [-0.62, 0.42, -0.55], col: 0xcfe0ee, int: 2.6 }).fill({ dir: [0.6, 0.2, 0.8], col: 0x2c4a60, int: 0.35 }).hemi({ sky: 0x4a6478, gnd: 0x0c1218, int: 0.35 }).rim({ col: 0xcfe8f8, int: 1.3, p: 2.6 });
  c.light(0, [P[0], P[1] + 1.4, P[2] + 0.75], 0x5fe0e4, 1.5); c.shadow([P[0], P[1] + 0.8, P[2]], 3); if (t > 0.35 && t < 1.2) c.focus(V(P[0], P[1] + 1.3, P[2] + 0.4), 0.35);
  c.post({ sat: 0.9, exposure: 0.95, mblur: 0.8 }); c.fx('motes', { pos: [P[0], P[1] + 1, P[2] + 1], area: [8, 5, 8], n: 140, k: 0.6, col: 0xcfe4f0 });
}

// —— 6-7（第 5 秒起）　海又圆起来
function s67(t, u, c) {
  const a = 5.0, x = t - a, dive = at(x, -0.1, 0.75, 'lin'), heal = at(x, 0.75, 3.4, 'lin'), thick = at(x, 0.85, 1.9, 'io'), top = lerp(420, 0, dive);
  c.set('longgong', { heal: x < 0.75 ? 0.001 : Math.max(heal, 0.001), pillar: thick, huddle: x < 1.6 ? 1 : 0, wave: 1.2, near: true, nearGo: 0, heroes: [[0.1, 8.5 + 2.6 * at(x, 0.7, 2.2, 'in'), 152.45 - 14 * at(x, 1.1, 2.4, 'in'), 0.2]],
    lance: thick < 0.98 ? { a: [0, 900, 0], b: [0, x < 0.75 ? top : -240 * at(x, 0.75, 0.95, 'out'), 0], w: lerp(0.8, 2.1, thick), k: 1.8 * (1 - 0.6 * thick), halo: 7, fade: [0.7, 0.12], tip: 2.5, speed: 6 } : null });
  // 绕四分之一圈：起幅贴着冰环上的龙王，落幅是一颗又圆又亮的海
  const az = lerp(0, 1.55, at(x, 0.8, 3.5, 'io')), r = kf(x, [[0, 158.4], [0.7, 160], [2.2, 330, 'io'], [3.5, 372, 'out']]), y = kf(x, [[0, 8.9], [0.7, 9.7], [2.2, 84, 'io'], [3.5, 62]]), fov = kf(x, [[0, 46], [3.5, 38]]);
  c.cam([Math.sin(az * (x < 0 ? 0 : 1)) * r + 1.1, y, Math.cos(az) * r], [lerp(-16, 0, at(x, 0, 1.5)), lerp(16, 0, at(x, 0.9, 2.6)), 0], fov); c.clip(0.1, 6000); c.shake(0.35 * (x > 0.75 ? Math.exp(-(x - 0.75) * 5) : 0) * (r > 200 ? 3 : 0.5));
  if (x < 1.5) { const lw = c.actor('longwang').at(0, 7.4 + 0.35 * at(x, 0.9, 1.5), 151.95).face(lerp(20, 170, at(x, 0.1, 0.8))).pose('squat').arm('L', { space: 'world', p: [0.3, 8.3 + 0.5 * at(x, 0.6, 1.3), 152.4], hand: 'palm' }).arm('R', { space: 'world', p: [-0.1, 8.3 + 0.5 * at(x, 0.6, 1.3), 152.4], hand: 'palm' }).gaze([0, 60, 0]); }
  const b = Math.max(thick, x > 0.75 ? Math.exp(-(x - 0.75) * 3) : 0); c.key({ dir: [-0.55, 0.62, -0.38], int: lerp(2.6, 5.2, at(x, 0.7, 2.4)) }).rim({ col: 0xbfeef8, int: 1.2, p: 2.6 }).shadow([0, 8, 152], 4); c.light(0, [0, 40, 100], 0xffdf9a, 900 * b); if (x > 0.75) c.flash(0.22 * Math.exp(-(x - 0.75) * 11), [1, 0.93, 0.75]);
}

// —— 8-4（第 4 秒那一段）　远处圆滚滚的东海被抽走一道金线，晃一晃，自己圆住了
function s84(t, u, c) {
  const x = t - 4, out = at(x, 0.1, 0.9, 'in3'), sp = at(x, 0.05, 1.7, 'in') * 1.35, PT = (q) => { q = clamp(q, 0, 1); const a = (1 - q) ** 2, b = 2 * q * (1 - q), d = q * q; return [380 * d, -95 * a + 330 * b + 100 * d, 400 * d]; }, wob = x > 0.3 ? Math.exp(-(x - 0.3) * 1.5) * Math.min(1, (x - 0.3) * 5) : 0;
  c.set('longgong', { pillar: 1 - at(x, 0.0, 0.5), jig: 0.10 * wob * Math.cos((x - 0.3) * 8), wave: 1 + 1.5 * wob, lance: x > 0.1 && x < 2.1 ? { a: PT(sp - 0.38), b: PT(sp), w: 1.7, k: 1.7, halo: 6, fade: [0.7, 0], tip: 2.5, speed: 6 } : null });
  c.cam([60 + 14 * u, 96, 430 + 30 * u], [44, 34, 0], 38); c.clip(0.5, 6000);
  // 小王子的比例：他站在自己的海上，海才像一户人家
  const top = 100 * (1 + 0.10 * wob * Math.cos((x - 0.3) * 8) * 0.5); const lw = c.actor('longwang').at(-24, top * 0.95, 24).scale(20).face(26).tilt?.(0, 0, 12) ?? c.actor('longwang'); lw.pose('relaxed').arm('R', { space: 'head', p: [0.35, 1.15, 0.2], hand: 'relax' }).arm('L', { p: [0.5, 0.95 + 0.0 * t, 0.3], hand: 'palm' }, at(x, 0.9, 1.3)); if (x > 1.2) lw.arm?.('L', { p: [0.55 + 0.18 * Math.sin((x - 1.2) * 9), 1.0, 0.25], hand: 'palm' });
  c.shadow([-20, 112, 24], 40);
}

export default { shots: [ { ...S('2-4'), run: s24 }, { ...S('6-2a', '6-2'), run: s62 }, { ...S('6-7c', '6-7'), run: s67 }, { ...S('8-4b', '8-4'), run: s84 },
  { ...S('2-3'), run: s23 }, { ...S('2-1'), run: s21 }, { ...S('2-2'), run: s22 },
  { id: 'fish', dur: 4, run(t, u, c) { c.set('longgong', { near: true, at: [-40, 12, -400], pillar: 0, float: 0.9, fish: { p: [0, 0, 0], r: 0.6, yaw: 0.35 - u * 0.7, look: [0.8 - 1.6 * u, 0], brow: 0.9 } }); c.cam([0, 0, 2.4], [0, 0, 0], 34); } },
  { id: 'i1', dur: 4, run(t, u, c) { c.set('longgong', { mode: 'in', pr: 12, coil: true }); c.cam([0, 2.6, 46], [0, 6, 0], 42); c.actor('longwang').at(-0.9, 0, 30).face(90); c.actor('wukong').at(0.9, 0, 30).face(-90); c.shadow([0, 1, 30], 8); } },
  { id: 'i2', dur: 4, run(t, u, c) { c.set('longgong', { mode: 'in', throne: false }); c.cam([-5, 1.6, 38], [0, 7, 0], 34); c.actor('wukong').at(0, 0, 0).face(180); c.shadow([0, 1, 0], 8); } },
  { id: 'i3', dur: 4, run(t, u, c) { c.set('longgong', { mode: 'in', throne: false, pillar: 0.4 }); c.cam([-5, 1.6, 20], [0, 5, 0], 40); c.actor('wukong').at(0, 0, 0).face(180); c.shadow([0, 1, 0], 8); } },
  { id: 'i4', dur: 4, run(t, u, c) { c.set('longgong', { mode: 'in', throne: false, pillar: -1 }); c.cam([-5, 1.6, 38], [0, 7, 0], 34); c.fx('ruyi', { from: [0, -90, -70.42], to: [0, 210, -70.42], thick: 70 / 0.0225, flow: 1 }); c.actor('wukong').at(0, 0, 0).face(180); c.shadow([0, 1, 0], 8); } },
  { id: 'i5', dur: 4, run(t, u, c) { c.set('longgong', { mode: 'in', throne: false, pillar: -1 }); c.cam([-5, 1.6, 20], [0, 5, 0], 40); c.fx('ruyi', { from: [0, -90, -6.42], to: [0, 210, -6.42], thick: 6 / 0.0225, flow: 1 }); c.actor('wukong').at(0, 0, 0).face(180); c.shadow([0, 1, 0], 8); } },
  { id: 'w1', dur: 4, run(t, u, c) { c.set('longgong', { mode: 'in', throne: false, pillar: -1 }); c.cam([-1, 1.4, 3], [0, 0.9, 0], 40); c.actor('wukong').at(0, 0, 0); c.shadow([0, 1, 0], 3); } },
  { id: 'w2', dur: 4, run(t, u, c) { c.set('longgong', { mode: 'in', throne: false, pillar: -1 }); c.cam([-1, 1.4, 3], [0, 0.9, 0], 40); c.actor('wukong').look('dasheng').at(0, 0, 0); c.shadow([0, 1, 0], 3); } },
  { id: 'cnt', dur: 4, run(t, u, c) { const S = c.set('longgong', { mode: 'in', coil: true }); c.cam([-5, 1.6, 20], [0, 5, 0], 40); const o = []; S.root.traverse((x) => { if (x.isMesh) { const g = x.geometry, n = (g.index ? g.index.count : g.attributes.position.count) / 3 * (x.count ?? (g.isInstancedBufferGeometry ? g.instanceCount : 1)); if (n > 8000) o.push(Math.round(n / 1000) + 'k×' + (x.count ?? 1)); } }); console.log('# 三角', o.join(' ')); } },
  { id: 't0', dur: 4, run(t, u, c) { c.set('longgong'); c.cam([40, 30, 460], [0, 0, 0], 34); } },
  { id: 't1', dur: 4, run(t, u, c) { c.set('longgong', { pillar: 0, float: u }); c.cam([40, 30, 460], [0, 0, 0], 34); } },
  { id: 't2', dur: 4, run(t, u, c) { c.set('longgong', { pillar: 0, ring: 1 }); c.cam([240, 40, 260], [0, 0, 0], 40); } },
  { id: 't3', dur: 4, run(t, u, c) { c.set('longgong', { pillar: u, heal: u }); c.cam([240, 80, 260], [0, 0, 0], 40); } },
] };
