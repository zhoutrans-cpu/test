// 龙宫实验台：每一镜一个，id 即镜号。
import '../src/fx/index.js';
import '../src/sets/longgong.js';
import '../src/cast/mannequin.js';
import '../src/cast/wukong.js';
import '../src/cast/longwang.js';
import '../src/cast/yu.js';
import '../src/cast/yuqun.js';
import '../src/cast/xiabing.js';
import { SHOTS } from '../src/script.js';
import { at, kf, clamp, V, lerp, win, hit } from '../src/lib/util.js';
const S = (id, from = id) => { const s = SHOTS.find((x) => x.id === from); return { id, dur: s.dur, lines: s.lines }; };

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
    c.set('longgong', { mode: 'in', pr: 12, coil: true, t: t + 3, shafts: 1 - 0.65 * at(x, 0.7, 1.1), bub: bubAt(t) });
    const from = V(7, 25, 58), to = V(-0.06, 1.99, 33.15); const p = from.clone().lerp(to, k); p.x += Math.sin(k * 3.14) * -5; c.cam(p, V(lerp(-6, -0.10, k), lerp(4, 1.93, k), lerp(20, 30, k)), lerp(58, 16.5, at(x, 0.1, 1.0, 'out')), 0.22 * (1 - k)); c.clip(0.1, 900);
    if (x > 0.9) c.shake(0.05 * Math.exp(-(x - 0.92) * 7)); c.hand(0.012);
    c.flash((1 - at(x, 0, 0.35, 'out')) * 0.6, [0.45, 0.95, 1]);
    // 两张脸一正一倒，鼻尖对鼻尖；都朝镜头让三分，好叫人看清神情
    const L = [0, 1, 2, 3].map((k) => c.line(k)), up0 = L[3].at + 0.25, up1 = L[3].at + 1.15; // 竖指往上——他倒着，指的其实是地；愣一下，再把手指转过来
    const lw = c.actor('longwang').at(-0.58, 0, 30).face(52).proper().body(false).mood('端着');
    const drop = at(t, 2.72, 3.05, 'out'), amp = Math.exp(-Math.max(0, t - 3) * 0.8), sw = Math.sin((t - 3) * 2.6) * 7 * amp, wk = c.actor('wukong');
    const flip = at(t, up1, up1 + 0.35, 'io'), pt = at(t, up0 - 0.4, up0 + 0.15, 'io');
    wk.scale(1.24).at(0, 0, 0).face(-27).pose('relaxed').mood(t < L[1].at ? '坏笑' : t < L[3].end ? '得意' : '坏笑').flip([0, 0, 180 + sw]).ears(-10);
    const le = lw.point('eye'), e0 = wk.point('eye'); wk.at(0.115 - e0.x + 0.02 * Math.sin((t - 3) * 2.6) * amp, le.y - 0.05 - e0.y + 1.9 * (1 - drop), 30.08 - e0.z);
    const eye = wk.point('eye'), F = V(-0.06, le.y - 0.02, 30.12).lerp(V(-0.06, le.y - 0.06, 30.12), flip); // 指尖
    if (pt > 0) wk.arm('L', { space: 'world', p: F.toArray(), fingers: [0, lerp(1, -1, flip), 0.12], palm: [0.2, 0, 1], hand: 'point' }, pt);
    const look = pt * (1 - at(t, up1 + 1.1, up1 + 1.5)); lw.gaze(eye.clone().lerp(F, look)).head({ pitch: 10 * look * (1 - 2 * flip), yaw: 0, roll: 0 }); wk.gaze(le.clone().lerp(F, 0.8 * at(t, up1 - 0.25, up1 - 0.05) * (1 - at(t, up1 + 0.4, up1 + 0.7)))); c.say(lw, '龙王'); c.say(wk, '悟空');
    two21(c, le.y); c.fx('bubbles', { key: 'way', pos: [0, 0.2, 29.2], area: 2.2, n: 40, k: 0.7 }); c.fx('bubbles', { key: 'rush', pos: [p.x * 0.6, p.y - 6, p.z - 7], area: 3.5, n: 160, speed: [3, 9], size: [0.03, 0.22], k: 1 - at(x, 0.6, 1.4) });
  }
}
/** 夹在两张鼻尖中间、不紧不慢往上升的那一颗气泡：每句话之间升一颗 */
const bubAt = (t) => { for (const [a, r] of [[3.15, 0.042], [5.9, 0.034], [7.25, 0.05]]) { const u = (t - a) / 2.6; if (u > 0 && u < 1) return [-0.115 + 0.012 * Math.sin(t * 3.1), 1.45 + 0.95 * u, 30.16, r * Math.min(1, u * 8) * (1 + 0.15 * u)]; } return null; };
const path21 = (e) => V(lerp(-60, ENTRY.x * 1.02, e) , lerp(110, ENTRY.y * 1.03, e), lerp(430, ENTRY.z * 1.1, e));
/** 照面的布光：头顶侧后一束青白，两张脸各有一条冷轮廓；金柱在正中当一道暖的底 */
function two21(c, y = 1.85) {
  c.key({ dir: [-0.30, 0.82, -0.50], col: 0xc4f6ff, int: 3.6 }).fill({ dir: [0.1, 0.15, 1], col: 0x9fd4d8, int: 1.3 }).rim({ col: 0xaef6f4, int: 1.3, p: 2.6 });
  c.light(0, [-0.08, y - 0.12, 31.0], 0xfff0d2, 1.9).light(1, [-1.9, 2.3, 28.8], 0x8ff0f0, 7).light(2, [1.9, 1.5, 28.8], 0x8ff0f0, 7);
  c.shadow([0, 1.8, 30], 1.6).focus([-0.05, y, 30.15], 0.22).fx('motes', { pos: [0, 2, 30], area: [6, 4, 5], n: 160, k: 0.7 });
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
  const az = kf(t, [[0, -0.36], [a1, -0.16, 'lin'], [a2, 0.10, 'lin'], [a3, 0.34, 'lin'], [a3 + 0.7, 1.22, 'out'], [c.dur, 1.34, 'lin']]);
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
  const fp = path23(t), HG = V(0.30 + 0.03 * t, 0.98 + 0.03 * Math.sin(t), 0.0);
  const LW = V(-1.72, 0.0, 1.25), WK = V(1.62, -0.35, 1.1 + 0.05 * Math.sin(t * 0.8)); const bs = 0.62, by = WK.y - bs * 0.94;
  c.set('longgong', { near: true, at: [-46, 10, -400], pillar: 0, jig: 0.02 * at(t, 0, b0, 'in') * (1 - at(t, b0 + 0.6, b0 + 1)), float: at(t, b0, 8.5, 'lin') ** 0.72, nearGo: at(t, 1.9, 6.4, 'lin'), treas: at(t, 2.6, 5.2, 'out'), seaTint: 0x33557c,
    fish: t > 1.6 ? { p: fp, r: 0.6 } : null, hug: { p: HG.toArray(), rot: [0.25 + 0.1 * t, 0.6 + 0.16 * t, 0.3 + 0.07 * t], s: 0.62 },
    heroes: [[WK.x, by, WK.z, bs], [lerp(-1.6, -3.3, pull), lerp(0.8, 0.95, pull), lerp(1.4, 5.2, at(t, 3.7, 5.2, 'lin')), 0.30], [lerp(2.2, 3.2, pull), lerp(-0.9, -1.25, pull), lerp(0, 5.6, at(t, 3.9, 5.6, 'lin')), 0.42], [-2.85, -1.45, 3.6, 0.5], [2.95, 1.45, 3.1, 0.34], [-0.5, 1.72, 2.6, 0.17]] });
  c.cam([lerp(0, 0.12, pull) - 0.25 * dr, lerp(0.05, 0.12, pull), lerp(2.6, 8.0, pull) + 0.5 * dr], [lerp(-0.1, 0, pull), lerp(0.05, 0.02, pull), -2], lerp(36, 28, pull)); c.clip(0.1, 4000); c.focus([0, 0, lerp(0.4, 1.3, pull)], lerp(0.25, 0.24, pull)); c.hand(0.02, 0.35);
  // 主角是这条鱼：左看看，右看看，再看看镜头——海呢？
  if (t > 1.6) { const y = c.actor('yu').scale(1.38).at(fp[0], fp[1] - 0.69 + 0.02 * Math.sin(t * 1.1), fp[2]).face(12).puzzle((t - 2.0) * 1.15, 1); }
  // 虾兵：丢了三叉，死死抱住一枝珊瑚，跟着它慢慢打转
  if (t > 3.4) { const x = c.actor('xiabing').scale(0.92).at(HG.x - 0.16, HG.y - 0.80, HG.z + 0.12).face(38).panic(t * 0.6, 0.6, { fork: [HG.x + 1.15, HG.y - 0.35 + 0.05 * Math.sin(t), HG.z - 0.4], dir: [0.6, 0.7, 0.3] }).mood('慌'); for (const [q, dy, dz] of [['L', 0.10, 0.16], ['R', -0.08, 0.20]]) x.arm(q, { space: 'world', p: [HG.x + (q === 'L' ? 0.12 : -0.02), HG.y + dy, HG.z + dz], hand: 'grip' }, 1); x.head({ yaw: 24 * Math.sin(t * 1.3), pitch: -6 }); }
  // 小鱼群还照着老规矩绕圈子，好像海还在
  c.fx('yuqun', { center: [0.3, 0.3, -5.5], r: [2.6, 6.5], h: 1.7, n: 130, size: 0.17, speed: 0.8, burst: 0.35 * at(t, 1.2, 2.2) * (1 - at(t, 3, 6)), glow: 0.10 });
  if (pull > 0) { const lw = c.actor('longwang').at(LW.x, LW.y - 1.05, LW.z).face(34).floaty(t).flip([0, 0, lerp(-6, 24, at(t, 3.6, 8.5))]).hook([-2.75, -0.35, 0.3], { t, r: 0.22, slack: 0.9 }).mood('强撑').gaze([1.6, 0.4, 1.2]); const pr = at(t, 5.7, 6.3); lw.crown({ tilt: 26 * (1 - pr) + 4, lift: 0.26 * (1 - pr) * at(t, 3.4, 5), x: 0.10 * (1 - pr) }).press(pr); c.say(lw, '龙王');
    const wk = c.actor('wukong').at(WK.x, WK.y, WK.z).face(-38).pose('relaxed').hold('staff', 'R', { mode: 'shoulder' }).gaze(lw.point('head')).floor(WK.y); c.say(wk, '悟空'); }
  near23(c, pull); if (pull > 0) c.light(2, [-0.9, 0.9, 3.0], 0xd8f0ee, 5 * pull).light(3, [1.0, 0.7, 2.8], 0xf4ead8, 3 * pull);
}
const path23 = (t) => { const a = at(t, 1.7, 2.9, 'out3'), b = at(t, 3.7, 6.0); return [lerp(lerp(2.6, 0.02, a), 0.0, b) + 0.05 * Math.sin(t * 0.7), lerp(lerp(-1.6, 0.03, a), -0.98, b) + 0.03 * Math.sin(t * 0.9), lerp(lerp(-1.5, 0.15, a), 2.7, b)]; };
/** 失了海以后只剩星光：左后上方一束冷白逆光，把每颗水珠与两个人都剪出来 */
function near23(c, k = 1) {
  c.key({ dir: [-0.50, 0.55, -0.62], col: 0xe8f8ff, int: 5.4 }).fill({ dir: [0.55, 0.05, 0.8], col: 0x3f8fb8, int: 0.8 }).hemi({ sky: 0x6fb8d0, gnd: 0x1a2a48, int: 0.55 }).rim({ col: 0xb8f0ff, int: 1.5, p: 2.5 });
  c.light(0, [-0.2, 1.3, 3.4], 0xbfeef0, 7 * k).light(1, [0.9, 1.7, 1.5], 0xffe6cc, 3.2 * k); c.shadow([0, 0, 1.2], 3.2).post({ bloom: 0.55 });
}

// —— 2-4（前三秒）　金线冲天：镜头追着棍尖往上
function s24(t, u, c) {
  const W = [1.62, -0.35, 1.1], X = [W[0] + 0.05, W[2] + 0.34], x = Math.max(0, t - 0.4), y = 1.45 + 7 * x + 150 * x ** 2.6, sp = clamp((t - 0.4) / 1.5), e = sp * sp, rad = lerp(0.032, 0.17, at(t, 0.35, 1.7, 'io'));
  c.set('longgong', { near: true, at: [-46, 10, -400], pillar: 0, float: 1, treas: 1 - at(t, 1.2, 1.4), nearGo: 1, column: 1, columnAt: [X[0], 0, X[1]], climb: t > 0.7 ? { at: X, y, k: at(t, 0.7, 1.4), stretch: 1 + 60 * e, neb: 0.75 } : null, glowAt: [X[0], y, X[1], 0.6], heroes: [[W[0], W[1] - 0.58, W[2], 0.62]],
    rush: { at: X, y0: W[1] - 0.3, y1: y, r: rad, scroll: -(1.5 * x + 26 * x ** 2.2), sp: at(t, 0.5, 1.8), k: at(t, 0.42, 0.9) }, lance: { a: [X[0] + 46, y - 8 - 10, X[1] + 400], b: [X[0] + 46, y - 10, X[1] + 400], w: rad * 0.8, k: 0.55 * at(t, 0.3, 0.6), halo: 6, fade: [0.95, 0], tip: 3, speed: 9 } });
  // 先在他脚边仰头，一声不响；棍子一窜，镜头被它拽上去，贴着棍身盘旋，抬头追那一点亮
  const az = lerp(0.62, 2.0, at(t, 0, 3, 'lin')), d = kf(t, [[0, 3.6], [0.45, 3.2], [1.2, 1.9], [2.9, 2.3]]), lag = kf(t, [[0, 1.9], [0.55, 2.6], [1.5, 13], [2.9, 20]]), cy = Math.max(y - lag, -0.2 + 0.7 * t);
  c.cam([X[0] + Math.sin(az) * d, cy, X[1] + Math.cos(az) * d], [X[0] - Math.cos(az) * 0.5 * sp, cy + lerp(1.35, 4.6, sp), X[1] + Math.sin(az) * 0.5 * sp], lerp(44, 66, sp), lerp(0, 0.42, sp)); c.clip(0.1, 6000); c.shake(0.05 * hit(t, 0.42, 5) + 0.03 * sp); c.post({ radial: 0.05 * sp, mblur: lerp(0.8, 0, at(t, 0.8, 1.1)), bloom: 0.62 });
  if (t < 1.2) { c.actor('wukong').at(...W).face(-6).pose('relaxed').mood('得意').floor(W[1]).arm('R', { space: 'world', p: [X[0] - 0.02, W[1] + lerp(1.0, 1.25, at(t, 0.1, 0.4)), X[1]], hand: 'grip', grip: true }).gaze([X[0], 30, X[1]]); }
  near23(c, 1); c.light(2, [X[0] + 0.5, Math.min(y, cy + 6) - 0.5, X[1] + 0.8], 0xffdf9a, 5);
  c.fx('motes', { pos: [X[0], cy + 3, X[1]], area: [10, 14, 10], n: 160, k: 0.8 });
}

// —— 6-2（前一秒半）　目光掠过冻住的海
function s62(t, u, c) {
  const P = [0, 7, 152], lw = c.actor('longwang').at(P[0], P[1] - 0.55, P[2] - 0.05).face(24).huddle(1).mood('护着'), sc = lw.point('scoop'); lw.gaze(sc, 0.25).head({ pitch: -9, yaw: 4, roll: 5 }); c.set('longgong', { ring: 1, pillar: 0, perch: true });
  // 他手心里最后一捧水：水面上还映着家，那粒灯刚好在这时候灭了
  const lamp = 1 - at(t, 0.74, 0.90) + 0.35 * win(t, 0.93, 0.99, 0.03), wk = lerp(1, 0.30, at(t, 0.80, 1.05)), ps = c.fx('pengshui', { pos: [sc.x, sc.y + 0.02, sc.z + 0.06], r: 0.20, up: [0.1, 1, 0.85], t, lamp, k: wk, slosh: 0.5 }), gl = ps.glow(t, wk);
  // 时间在他身边慢下来一口气，然后猛地甩开
  const k = kf(t, [[0, 0], [0.5, 0.44, 'out'], [1.05, 0.56, 'lin'], [1.6, 1, 'in'], [7, 1]]);
  const A = V(-150, 74, 330), B = V(P[0] - 0.35, P[1] + 0.92, P[2] + 2.75), C = V(P[0] + 0.55, P[1] + 0.80, P[2] + 2.6), D = V(330, -70, 330), M = V(46, 9, 236); const bz = (x) => C.clone().multiplyScalar((1 - x) ** 2).addScaledVector(M, 2 * x * (1 - x)).addScaledVector(D, x * x); const q = k < 0.44 ? A.clone().lerp(B, k / 0.44) : k < 0.56 ? B.clone().lerp(C, (k - 0.44) / 0.12) : bz((k - 0.56) / 0.44);
  const L = V(sc.x, sc.y + 0.24, sc.z).lerp(V(620, -160, 260), at(t, 0.98, 1.5, 'io')); c.cam(q, L, lerp(48, 38, at(t, 0, 0.6)), -0.12 * at(t, 0.9, 1.4)); c.clip(0.1, 6000);
  // 天黑了：只剩一束极冷的侧逆光；他怀里那捧水是唯一有颜色的东西
  c.key({ dir: [-0.62, 0.42, -0.55], col: 0xcfe0ee, int: 2.6 }).fill({ dir: [0.6, 0.2, 0.8], col: 0x2c4a60, int: 0.35 }).hemi({ sky: 0x4a6478, gnd: 0x0c1218, int: 0.35 }).rim({ col: 0xcfe8f8, int: 1.3, p: 2.6 });
  c.light(0, [sc.x + 0.03 * Math.sin(t * 4.1), sc.y + 0.20, sc.z + 0.16 + 0.02 * Math.sin(t * 5.7)], 0x5fe6ea, 0.8 * gl).light(1, [P[0] + 1.6, P[1] + 1.6, P[2] + 1.6], 0xb8d8ea, 3.5); c.shadow([P[0], P[1] + 0.8, P[2]], 3); if (t > 0.35 && t < 1.2) c.focus(sc, 0.16);
  c.post({ sat: 0.9, exposure: 0.95, mblur: 0.8 }); c.fx('motes', { pos: [P[0], P[1] + 1, P[2] + 1], area: [8, 5, 8], n: 140, k: 0.6, col: 0xcfe4f0 });
}

// —— 6-2 备选　悟空自己捧着一捧水看家：水面映着小山与灯，灯灭，脸上的水光晃两下也暗了。不在正片里，导演要用就取
function s62w(t, u, c) {
  c.set('longgong', { pillar: 0, ring: 1 }); const P = V(0, 7, 152), off = at(t, 2.2, 2.45), lamp = 1 - off + 0.4 * win(t, 2.62, 2.72, 0.04), k = lerp(1, 0.26, at(t, 2.35, 3.4)), w = c.actor('wukong').at(P.x, P.y - 1.2, P.z).face(22).pose('stand'), S = V(P.x + 0.13, P.y - 0.16, P.z + 0.36);
  for (const q of 'LR') w.arm(q, { space: 'world', p: [S.x + (q === 'L' ? 0.10 : -0.10) * 0.93, S.y - 0.045, S.z - (q === 'L' ? 0.09 : 0.01)], pole: [1, -0.8, 0.1], fingers: [q === 'L' ? -0.35 : 0.35, 0.1, 0.9], palm: [q === 'L' ? -0.35 : 0.35, 0.93, 0], hand: 'relax' });
  w.gaze(S).head({ pitch: 16, yaw: 0, roll: 0 }).mood(t < 2.3 ? '平静' : '愣'); const ps = c.fx('pengshui', { pos: S, r: 0.115, up: [0, 1, 0.6], t, lamp, k, slosh: 0.35 }), gl = ps.glow(t, k);
  c.cam([P.x + 0.62, P.y + 0.40, P.z + 1.42], [P.x + 0.06, P.y + 0.03, P.z + 0.14], 30); c.clip(0.05, 6000); c.hand(0.006);
  c.key({ dir: [-0.62, 0.42, -0.55], col: 0xcfe0ee, int: 2.2 }).fill({ dir: [0.6, 0.2, 0.8], col: 0x2c4a60, int: 0.3 }).hemi({ sky: 0x4a6478, gnd: 0x0c1218, int: 0.3 }).rim({ col: 0xcfe8f8, int: 1.2, p: 2.6 }); c.light(0, [S.x + 0.02 * Math.sin(t * 4.1), S.y + 0.13, S.z + 0.03 * Math.sin(t * 5.7)], 0x5fe6ea, 0.42 * gl); c.shadow([P.x, P.y, P.z], 1.2).focus(S, 0.10); c.post({ sat: 0.92, exposure: 0.95 }); c.fx('motes', { pos: [P.x, P.y, P.z], area: [4, 3, 4], n: 90, k: 0.5, col: 0xcfe4f0 });
}

// —— 6-7（第 5 秒起）　海又圆起来
function s67(t, u, c) {
  const a = 5.0, x = t - a, dive = at(x, -0.1, 0.75, 'lin'), heal = at(x, 0.75, 3.4, 'lin'), thick = at(x, 0.85, 1.9, 'io'), top = lerp(420, 0, dive);
  const lw = c.actor('longwang').at(0, 6.45, 151.95).face(lerp(24, 170, at(x, 0.1, 0.8))).huddle(1 - 0.75 * at(x, 0.6, 1.4)).mood(x < 0.7 ? '护着' : '松快').gaze([0, 60, 0]), sc = lw.point('scoop');
  c.set('longgong', { heal: x < 0.75 ? 0.001 : Math.max(heal, 0.001), pillar: thick, perch: x < 1.6, wave: 1.2, near: true, nearGo: 0, heroes: [[sc.x, sc.y + 2.6 * at(x, 0.7, 2.2, 'in'), sc.z - 14 * at(x, 1.1, 2.4, 'in'), 0.2]],
    lance: thick < 0.98 ? { a: [0, 900, 0], b: [0, x < 0.75 ? top : -240 * at(x, 0.75, 0.95, 'out'), 0], w: lerp(0.8, 2.1, thick), k: 1.8 * (1 - 0.6 * thick), halo: 7, fade: [0.7, 0.12], tip: 2.5, speed: 6 } : null });
  // 绕四分之一圈：起幅贴着冰环上的龙王，落幅是一颗又圆又亮的海
  const az = lerp(0, 1.55, at(x, 0.8, 3.5, 'io')), r = kf(x, [[0, 155.9], [0.7, 157.8], [2.2, 330, 'io'], [3.5, 372, 'out']]), y = kf(x, [[0, 7.5], [0.7, 8.3], [2.2, 84, 'io'], [3.5, 62]]), fov = kf(x, [[0, 46], [3.5, 38]]);
  c.cam([Math.sin(az * (x < 0 ? 0 : 1)) * r + 1.1, y, Math.cos(az) * r], [lerp(-16, 0, at(x, 0, 1.5)), lerp(13, 0, at(x, 0.9, 2.6)), 0], fov); c.clip(0.1, 6000); c.shake(0.35 * (x > 0.75 ? Math.exp(-(x - 0.75) * 5) : 0) * (r > 200 ? 3 : 0.5));
  const b = Math.max(thick, x > 0.75 ? Math.exp(-(x - 0.75) * 3) : 0); c.key({ dir: [-0.55, 0.62, -0.38], int: lerp(2.6, 5.2, at(x, 0.7, 2.4)) }).rim({ col: 0xbfeef8, int: 1.2, p: 2.6 }).shadow([0, 8, 152], 4); c.light(1, [2.2, 9, 154.5], 0xa8d4e8, 14).light(0, [0, 40, 100], 0xffdf9a, 900 * b); if (x > 0.75) c.flash(0.10 * Math.exp(-(x - 0.75) * 11), [1, 0.93, 0.75]);
}

// —— 8-4（第 4 秒那一段）　远处圆滚滚的东海被抽走一道金线，晃一晃，自己圆住了
function s84(t, u, c) {
  const x = t - 4, out = at(x, 0.1, 0.9, 'in3'), sp = at(x, 0.05, 1.7, 'in') * 1.35, PT = (q) => { q = clamp(q, 0, 1); const a = (1 - q) ** 2, b = 2 * q * (1 - q), d = q * q; return [380 * d, -95 * a + 330 * b + 100 * d, 400 * d]; }, wob = x > 0.3 ? Math.exp(-(x - 0.3) * 1.5) * Math.min(1, (x - 0.3) * 5) : 0;
  c.set('longgong', { pillar: 1 - at(x, 0.0, 0.5), jig: 0.10 * wob * Math.cos((x - 0.3) * 8), wave: 1 + 1.5 * wob, lance: x > 0.1 && x < 2.1 ? { a: PT(sp - 0.38), b: PT(sp), w: 1.7, k: 1.7, halo: 6, fade: [0.7, 0], tip: 2.5, speed: 6 } : null });
  c.cam([60 + 14 * u, 96, 430 + 30 * u], [44, 38, 0], 37); c.clip(0.5, 6000);
  // 小王子的比例：他站在自己的海上，海才像一户人家
  const top = 100 * (1 + 0.10 * wob * Math.cos((x - 0.3) * 8) * 0.5); const lw = c.actor('longwang').at(-24, top * 0.95, 24).scale(25).face(26).trail({ len: 3.4 }).mood('松快').press(1).wave(t, at(x, 0.9, 1.3));
  c.shadow([-20, 112, 24], 40); c.light(0, [6, 128, 84], 0xbfe8f0, 9000);
}

export default { shots: [ { ...S('2-4'), run: s24 }, { ...S('6-2a', '6-2'), run: s62 }, { id: '6-2w', dur: 5, run: s62w }, { ...S('6-7c', '6-7'), run: s67 }, { ...S('8-4b', '8-4'), run: s84 },
  { ...S('2-3'), run: s23 }, { ...S('2-1'), run: s21 }, { ...S('2-2'), run: s22 },
] };

