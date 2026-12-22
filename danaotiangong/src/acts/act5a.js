// 第五幕（上）　让让，我回家　5-1 至 5-6
// 三场打三个方向：这里是“横”（多米诺）和“形”（星图上的变化）。胸口那点白金光永远是画面里最好找的东西。
import { THREE, V, at, clamp, lerp, smooth, win, wk, idle, giggle, blink, cv, taibai } from './common.js';
import { kf, hit, wob, wob2, hash, path, TAU, DEG } from '../lib/util.js';
import '../fx/index.js';
import '../cast/wukong.js';
import '../cast/nezha.js';
import '../cast/taibai.js';
import '../cast/erlang.js';
import '../cast/huolun.js';
import '../cast/xiaotian.js';
import { defineFx } from '../engine/registry.js';
import { mesh } from '../engine/mat.js';
import { metalMat, clothMat } from '../cast/kit.js';
import { SEA, LEAD, LAST, FINGER, PIER, DECK, REST } from '../sets/jianzhen.js';
import { BEAK, shipGeo, shipMat } from '../sets/kit/ship.js';
import { sky2w, HIDE, SKY } from '../sets/xingzuo.js';

// ———————————————————————————————— 场面：谁在哪儿（5-1、5-2 共用，米）
// 方阵第一排在 z=0；前面单放三艘先锋，排成一条直线，都落在方阵的格子上（后来方阵补满时接得严丝合缝）。悟空在最前面三十多米外，踩着一小团云。
const S1 = [0, 54, 102], S2 = [0, 54, 68], S3 = [0, 54, 34], NZ = V(0, 65.62, 117.4), WK = V(3.7, 60.4, 150);

/** 先锋的后两艘（第一艘用布景里的精模）。每艘可单独倾倒，与布景里同一种倒法：绕龙骨往后翻，边倒边沉 */
defineFx('a5_xianfeng', () => {
  const root = new THREE.Group(), M = shipMat(), geo = shipGeo(1).build(), G = [S2, S3].map((p) => { const g = new THREE.Group(); g.add(mesh(geo, M)); g.position.set(...p); root.add(g); return g; }); M.userData.u.uLampK.value = 0.9;
  return { root, reset() { G.forEach((g) => { g.rotation.x = 0; }); }, set({ lean = [0, 0], lamp = 0.9 }) { M.userData.u.uLampK.value = lamp; G.forEach((g, i) => { g.rotation.x = -lean[i] * DEG; g.position.y = 54 - lean[i] * DEG * 1.2; }); } };
});
/** 5-4 滚到靴子边的那顶头盔：不知是哪位天兵的。原点在盔口圆心，+Y 朝盔顶。pos 盔口圆心，q 朝向 */
defineFx('a5_kui', () => {
  const root = new THREE.Group(), iron = metalMat({ color: 0x7c8aa0, trim: 0xd8b060, rough: 0.32, inlay: 0x55647c, bake: false }), gold = metalMat({ color: 0xc8a25a, rough: 0.34, bake: false }), red = clothMat({ color: 0xa8201a, silk: 0.3, bake: false });
  iron.side = red.side = THREE.DoubleSide; const L = (p, n = 40, a = 0, b = TAU) => new THREE.LatheGeometry(p.map((q) => new THREE.Vector2(...q)), n, a, b), add = (g, m, o) => root.add(mesh(g, m, o));
  add(L([[0.138, 0], [0.142, 0.03], [0.138, 0.075], [0.12, 0.125], [0.086, 0.168], [0.04, 0.194], [0.001, 0.2]]), iron); add(L([[0.134, -0.006], [0.156, -0.004], [0.158, 0.014], [0.144, 0.03], [0.134, 0.03]]), gold);
  add(L([[0.036, 0.19], [0.03, 0.206], [0.016, 0.214], [0.012, 0.25], [0.02, 0.262], [0.012, 0.278], [0.004, 0.33], [0.001, 0.335]], 16), gold); for (let i = 0; i < 6; i++) { const g = new THREE.TorusGeometry(0.14, 0.0045, 6, 14, Math.PI / 2); g.scale(1, 1.4, 1); g.rotateY((i / 6) * TAU); add(g, gold); }
  add(L([[0.139, 0.008], [0.156, -0.05], [0.182, -0.115], [0.186, -0.12]], 26, Math.PI * 0.62, Math.PI * 0.76), iron); add(L([[0.181, -0.112], [0.190, -0.124], [0.179, -0.122]], 26, Math.PI * 0.62, Math.PI * 0.76), gold);
  { const pts = [[0, 0.265, 0], [0, 0.32, -0.03], [0, 0.31, -0.11], [0, 0.23, -0.19], [0, 0.12, -0.22]].map((q) => V(...q)), g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 1, 10), P = g.attributes.position, cv3 = new THREE.CatmullRomCurve3(pts); for (let i = 0; i < P.count; i++) { const u = Math.floor(i / 11) / 20, c = cv3.getPoint(u), r = 0.006 + 0.03 * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.06)); P.setXYZ(i, c.x + (P.getX(i) - c.x) * r, c.y + (P.getY(i) - c.y) * r, c.z + (P.getZ(i) - c.z) * r); } g.computeVertexNormals(); add(g, red); }
  return { root, set({ pos, q }) { root.position.copy(pos); root.quaternion.copy(q); } };
});
/** 船上一点（船自身坐标）倒了 a 度以后在哪儿 */
const onShip = (o, p, a) => { const c = Math.cos(a * DEG), s = Math.sin(a * DEG); return V(o[0] + p[0], o[1] - a * DEG * 1.2 + p[1] * c + p[2] * s, o[2] + p[2] * c - p[1] * s); };

/** 怀里那点光：景再大也凭它找到人。k 亮度，r 光晕半径（米） */
const heart = (c, w, k = 1, r = 0.4) => { const p = w.point('chestF'); c.fx('emitter', { key: 'heart', pos: p, sprite: 'glow', n: 3, exact: true, area: 0.01, speed: [0, 0], size: [r, r * 1.5], grow: [1, 1, 1], life: [2, 3], fade: [0.3, 0.3], colors: [0xfff6e0, 0xfff0cc, 0xf6e2a8], int: 1.2 * k }); c.light(3, p, 0xfff0cc, 2.4 * k, 5); return p; };
/** 脚下的筋斗云：一小团，正好站一只猴 */
const cloud = (c, p, s = 1, k = 1) => c.vol('puff', { e0: [p.x, p.y - 0.34 * s, p.z, 0.74 * s], e1: [p.x + 0.72 * s, p.y - 0.42 * s, p.z + 0.12, 0.46 * s], e2: [p.x - 0.7 * s, p.y - 0.4 * s, p.z + 0.1, 0.5 * s], e3: [p.x - 0.1 * s, p.y - 0.46 * s, p.z - 0.6 * s, 0.42 * s], flat: 0.5, curl: 0.7, lit: 0xd6e4ff, ambT: 0x4a689c, ambB: 0x141c30, amb: 0.5, silver: 1.8, alpha: k });
/** 平滑穿过一串点（位置、数字都行）：中途不停顿，用在一口气的运镜和飞行上 */
const thru = (t, ks) => { let i = 0; while (i < ks.length - 2 && t > ks[i + 1][0]) i++; const [a, p] = ks[i], [b, q] = ks[i + 1], P = ks[Math.max(0, i - 1)], N = ks[Math.min(ks.length - 1, i + 2)], u = clamp((t - a) / (b - a)), h = b - a, u2 = u * u, u3 = u2 * u, f = (x0, x1, xp, xn) => { const m0 = i ? ((x1 - xp) / (b - P[0])) * h : 0, m1 = i < ks.length - 2 ? ((xn - x0) / (N[0] - a)) * h : 0; return x0 * (2 * u3 - 3 * u2 + 1) + m0 * (u3 - 2 * u2 + u) + x1 * (3 * u2 - 2 * u3) + m1 * (u3 - u2); }; return Array.isArray(p) ? p.map((x, n) => f(x, q[n], P[1][n], N[1][n])) : f(p, q, P[1], N[1]); };
const v3 = (a) => V(...a);
/** 月亮太亮会抢戏：按镜头压暗。每个用舰阵的镜头都写一次 */
let moon0; const moon = (s, k = 1) => { const u = s.sky.u.uSunCol.value; moon0 ??= u.clone(); u.copy(moon0).multiplyScalar(k); return s; };

// ———————————————————————————————— 5-5 的一场舞：金在逃，银在追。返回两只星兽此刻的样子
/** 形体节拍（秒）：[化星, 雀鹰→鱼鹭, 鱼鹭→蛇鹤, 碎开]。琴声一次变化一记，踩在这里 */
const BEATS = [0.72, 3.0, 5.0, 7.0];
function dance(t) {
  const [t0, t1, t2, t3] = BEATS, ph = t < t2 - 0.3 ? 0 : 1, T = ph ? t2 : t1;
  // 先松开漂一下（T-0.34 起），再被拉进新形（T+0.42 收拢，收得比松得快）
  const loose = (b) => at(t, b - 0.34, b + 0.02, 'out') * (1 - at(t, b + 0.02, b + 0.46, 'io')), lo = Math.max(loose(t1), loose(t2)), m = at(t, T - 0.1, T + 0.46, 'lin'), beat = (f, p = 0) => Math.sin(t * TAU * f + p);
  //                 x    y   转   俯  滚   身长
  const g = thru(t, [[0.75, [60, -10, -166, 6, 0, 115]], [1.7, [10, 0, -164, 8, 6, 128]], [2.0, [-58, 26, -160, 10, -8, 130]], [2.28, [-128, -8, -158, 10, 18, 130]], [2.52, [-186, 44, -150, 6, -26, 130]], [2.75, [-200, 22, -140, 0, -4, 134]], [3.0, [-196, 0, -110, 0, 0, 140]],
    [3.45, [-190, -52, -14, 4, -4, 150]], [4.0, [-92, -76, -8, 4, 4, 158]], [4.26, [-10, -54, -10, 0, 24, 158]], [4.6, [78, -58, -6, 0, -16, 156]], [5.0, [160, -44, -60, 0, 0, 145]], [5.45, [190, -40, -170, 4, 2, 140]], [6.0, [184, -38, -172, 4, 0, 142]], [6.3, [206, -30, -172, 4, -10, 142]], [6.62, [180, -38, -172, 4, 6, 143]], [7.0, [176, -40, -172, 4, 2, 145]], [9, [176, -40, -172, 4, 2, 145]]]);
  const s = thru(t, [[0.75, [250, 50, -160, -8, 4, 140]], [1.75, [212, 62, -160, -8, 8, 165]], [2.0, [118, 58, -160, -10, 22, 172]], [2.3, [4, 26, -162, -6, 26, 174]], [2.55, [-30, 38, -165, 0, -6, 168]], [3.0, [-10, 44, -168, 0, 0, 155]],
    [3.5, [44, 36, -168, 0, 4, 150]], [4.0, [52, 30, -168, 0, 8, 150]], [4.18, [36, 20, -168, 0, 20, 150]], [4.5, [30, 52, -150, 0, -22, 150]], [5.0, [-90, 26, -40, 0, 0, 140]], [5.5, [-172, -2, -10, 0, 0, 134]], [6.0, [-134, -8, -8, 0, -8, 136]], [6.35, [-168, -2, -8, 0, -2, 136]], [6.66, [-128, -8, -8, 0, -4, 136]], [6.84, [-160, 0, -8, 0, 2, 136]], [7.02, [-108, -10, -8, 0, -8, 138]], [7.5, [-146, -4, -8, 0, 0, 136]], [9, [-146, -2, -8, 0, 0, 136]]]);
  // 雀：扑棱得快，逃的空当里一收翅往上一蹿，还张嘴喳一声
  const hop = win(t, 2.26, 2.62, 0.1, 0.2), que = { flap: lerp(0.42 + 0.95 * beat(3.6), 1.1, hop), flap2: lerp(0.42 + 1.15 * beat(3.6, -0.9), 1.2, hop), fold: 0.12 + 0.3 * Math.max(0, -Math.cos(t * TAU * 3.6)), spread: 0.4 + 0.5 * hop, gape: 0.1 + 0.8 * hop, tailA: 0.18 * beat(3.6, 1), legs: 0.1 };
  // 鹰：敛翅俯冲，到跟前张翅伸爪，抓空
  const dv = win(t, 1.75, 2.2, 0.22, 0.14), cl = at(t, 2.06, 2.28, 'out') * (1 - 0.5 * at(t, 2.45, 2.75)), ying = { flap: lerp(lerp(0.4 + 0.42 * beat(1.1), 0.15, dv), 1.05, cl), flap2: lerp(lerp(0.4 + 0.55 * beat(1.1, -0.8), -0.2, dv), 1.3, cl), legs: cl, spread: lerp(0.35, 1, cl), gape: cl, fold: 0.4 * dv };
  // 鱼：游到鹭的嘴底下，一拧身，尾巴扇了它一脸
  const flip = win(t, 4.1, 4.62, 0.12, 0.3), yu = { swim: t * 11, amp: 0.09 + 0.06 * flip, bend: -0.25 * beat(0.6) + 1.1 * flip, fin: 0.6 + 0.3 * beat(1.2), gape: 0.3 + 0.4 * flip };
  const pk = at(t, 3.96, 4.16, 'in') * (1 - at(t, 4.24, 4.6)), lu = { flap: 0.62 + 0.34 * beat(1.05) + 0.3 * at(t, 4.25, 4.5), flap2: 0.62 + 0.45 * beat(1.05, -0.8), reach: pk, gape: 0.25 * pk + 0.8 * win(t, 4.26, 4.7, 0.05, 0.2), crest: 0.4 * beat(0.7) + 0.8 * win(t, 4.26, 4.7, 0.05, 0.2), neck: [lerp(0.95, 0.2, pk), lerp(1.35, 0.3, pk)], legs: 0 };
  // 蛇：摇头晃脑，左躲一下，右躲一下，吐舌头。鹤：啄，空；啄，又空；第三下扑上去
  const p1 = at(t, 5.86, 6.0, 'in') * (1 - at(t, 6.06, 6.35)), p2 = at(t, 6.52, 6.66, 'in') * (1 - at(t, 6.7, 6.84)), p3 = at(t, 6.86, 7.02, 'in') * (1 - at(t, 7.2, 7.6)), P = Math.max(p1, p2, p3), who = at(t, 7.6, 7.85) - 2 * at(t, 8.1, 8.4);
  const she = { slide: t * 5, coil: 0.16 + 0.1 * beat(0.5), rise: 0.8 + 0.14 * beat(1.4) - 0.34 * win(t, 5.94, 6.3, 0.08, 0.2) + 0.14 * win(t, 6.58, 6.9, 0.08, 0.2), strike: 0, gape: 0.3 + 0.4 * at(t, 6.2, 6.5), tongue: 0.5 + 0.5 * beat(3.2), nod: 0.2 * beat(1.4, 1) };
  const he = { flap: 0.66 + 0.32 * beat(0.9), flap2: 0.7 + 0.42 * beat(0.9, -0.9), stand: 0.72, neck: [lerp(lerp(1.05, 1.45, at(t, 6.3, 6.5) * (1 - at(t, 6.5, 6.6))), 0.1, P) + 0.22 * who, lerp(0.75, 0.1, P)], reach: P, headA: lerp(-0.4, -0.55, P) - 0.5 * who * (1 - P), gape: 0.3 * P, lift: 0.1 * beat(0.5), spread: 0.6 };
  const mk = (A, a) => (ph ? { a: A[1], b: A[2], k: m, act: a[1], actB: a[2] } : { a: A[0], b: A[1], k: m, act: a[0], actB: a[1] }), pose = (q) => ({ pos: [q[0], q[1]], rot: [q[2], q[3], q[4]], s: q[5] });
  return {
    gold: { ...mk(['que', 'yu', 'she'], [que, yu, she]), ...pose(g), birth: (t - t0) / 1.15, from: [-1.0, 2.45, -18], loose: lo, scatter: (t - t3) / 1.5, light: 1.05 },
    silver: { ...mk(['ying', 'lu', 'he'], [ying, lu, he]), ...pose(s), birth: (t - t0 - 0.16) / 1.15, from: [1.35, 2.8, -18], loose: lo * 0.8, light: 0.9, alpha: 1 - at(t, 8.15, 8.95) },
    field: lerp(0.1, 1, at(t, t3 - 0.05, t3 + 1.3)), roll: DEG * (2.6 * at(t, t1 - 0.4, t1 + 0.7) - 4.6 * at(t, t2 - 0.4, t2 + 0.7) + 2 * at(t, t3, t3 + 1.4)),
  };
}

export default {
  // 5-1　让让（7.5 秒）　看哪里：船 → 哪吒的脸 → 越退越多的船 → 右下角那个小背影
  // 0.0–1.4   在舰阵深处倒着飞，船头一排排从身边掠过；哪吒背后的六条光影手臂“唰”地张开
  // 1.6       哪吒「站齐了！」扭头冲着身后吼，手臂一抡；吼完全阵船灯齐齐一亮（令旗声）
  // 句中      「别让他跑」猛转回来，探身一指，指的是镜头身后的那个人
  // 3.4–4.7   接着往后退，一直退到一只猴子背后，停死。鼓在 4.75 停
  // 4.0–4.8   他把棍子从右肩换到左肩，胯跟着换边
  // 5.1       「让让，我回家。」左手往旁边拨拉两下，像赶门口的鸡；头偏一下；尾巴慢慢一摆
  // 说完      没人让。静。他把脑袋又往另一边一歪，等着
  '5-1': (t, u, c) => {
    const A = c.line(0), B = c.line(1), mid = A.at + A.dur * 0.42, snap = win(t, mid - 0.12, mid + 0.9, 0.1, 0.7), g2 = at(t, A.end - 0.05, Math.min(A.end + 1.35, B.at - 0.35), 'io');
    moon(c.set('jianzhen', { hero: S1, heroLamp: 0.34 + 0.4 * snap, layers: [0, 7], front: 0, lamp: 1 + 0.9 * snap }), lerp(0.8, 0.3, g2)); c.fx('a5_xianfeng', { lamp: 0.9 + 0.8 * snap }); c.vol('sea', SEA);
    // —— 机位：先是 330 米/秒的倒飞，到哪吒面前刹住，陪他把话说完，再退
    const x1 = clamp((t - 0.65) / 0.85), z0 = -22 + (t < 0.65 ? (t - 0.65) * 330 : 1.4 * (t - 0.65) + 328.6 * 0.85 * (x1 - x1 ** 3 + x1 ** 4 / 2));
    const near = V(kf(t, [[0.92, 10], [1.46, 1.3], [2.0, 1.0], [3.4, 1.5]]), kf(t, [[0.6, 67], [1.4, 66.3], [2.2, 66.25], [3.3, 66.1]]), z0), P = near.clone().lerp(V(-0.5, 62.6, 160.2), g2);
    const lk = V(kf(t, [[0.9, 10], [1.45, 0.4]]), kf(t, [[0.8, 67.5], [1.45, 66.86]]), Math.min(z0 - 60, 117.4)).lerp(V(NZ.x + kf(t, [[1.5, 0.36], [3.3, 0.6]]), kf(t, [[1.5, 66.9], [2.2, 66.86], [3.3, 66.55]]), NZ.z), at(t, 0.95, 1.4)).lerp(V(-0.9, 65.1, 100), g2);
    c.cam(P, lk, lerp(40, 38, g2), wob2(t, 3) * 0.004).clip(0.2, 6000).hand(lerp(0.03, 0.012, g2)); c.post({ mblur: 0.8, exposure: lerp(1.05, 0.98, g2), con: lerp(1.12, 1.2, g2) }); c.fog({ col: 0x0a1222, sun: [lerp(0.4, 0.2, g2), lerp(0.5, 0.29, g2), lerp(0.66, 0.44, g2)], dens: lerp(0.0021, 0.0029, g2) }); // 退到最后，远处的船沉进暗里，只剩灯：一直排到看不见
    // —— 哪吒：先冲身后，再冲前方
    const n = c.actor('nezha'), back = at(t, 0.9, 1.35) * (1 - at(t, mid - 0.1, mid + 0.2, 'back')), pt = at(t, mid + 0.02, mid + 0.26, 'back'), pump = hit(t, A.at + 0.02, 5);
    n.at(NZ).face(lerp(-4, 58, back)).pose('proud').ride(1, undefined, 1.1 + 0.5 * snap).arms6(kf(t, [[1.05, 0], [1.4, 1.14, 'out'], [1.6, 1]]), 0, { sway: 1.3, int: 1.15 + 0.5 * snap });
    n.pose('command', at(t, A.at - 0.3, A.at + 0.05, 'back') * (1 - pt)).pose({ lean: [10, -16, 0], spine: [6, -16, 0], armR: { p: [-0.1, -0.14, 0.97], space: 'root', pole: [1, -0.5, 0], fingers: [-0.1, -0.12, 1], palm: [0, -1, 0], hand: 'point' }, armL: { p: [0.42, -0.6, -0.1], pole: [1, 0.1, -0.6], hand: 'fist' } }, pt);
    n.hips([0, -0.05 * pump, 0.05 * pt]).mood('喊', at(t, A.at - 0.12, A.at)).mood('凶', at(t, A.end - 0.1, A.end + 0.2)).head({ yaw: 26 * back, pitch: -6 * back - 5 * pump, roll: -4 * pt }).gaze(WK, 1 - back).alive(0.8); c.say(n, '哪吒', 1.1);
    // —— 悟空的背影：换肩、赶人、摆尾
    const w = wk(c).at(WK).face(180).floor(WK.y), sw = at(t, B.at - 0.62, B.at - 0.04, 'io'), up = Math.sin(Math.PI * sw), shoo = (a) => win(t, a, a + 0.34, 0.13, 0.2), sh = shoo(B.at + 0.02) + 0.9 * shoo(B.at + 0.36), tilt = at(t, B.at - 0.12, B.at + 0.2) - 1.7 * at(t, B.end + 0.35, B.end + 0.75);
    w.pose('shoulder', 1).pose('shoulder~', sw).hips([0.1 * up, -0.07 * up, 0]).hold('staff', sw < 0.5 ? 'R' : 'L', { len: 1.9 });
    if (sw > 0 && sw < 1) w.arm(sw < 0.5 ? 'L' : 'R', { p: [0.2, 0.28, 0.42], pole: [1, -0.5, 0], hand: 'relax' }, up);
    w.arm('R', { p: [0.56 + 0.34 * sh, -0.42 + 0.36 * sh, 0.16], pole: [1, -0.5, -0.3], fingers: [0.3 + 0.7 * sh, -0.8 + 1.1 * sh, 0.2], palm: [0.5, -0.5, 0.4], hand: 'relax' }, at(t, B.at - 0.2, B.at + 0.05) * (1 - 0.5 * at(t, B.end, B.end + 0.6)));
    w.head({ roll: 13 * tilt, yaw: -7 * tilt, pitch: 2 * up }).tail({ lift: -8, curl: 62, side: lerp(-58, 62, at(t, B.at - 0.6, B.at + 1.0)) - 105 * at(t, B.end + 0.1, c.dur + 0.4) }, 0.95); idle(w, t, 0.8, 4); c.say(w, '悟空', 0.9);
    heart(c, w, 1, 0.42); cloud(c, WK);
    c.shadow(g2 > 0.55 ? V(WK.x, WK.y + 0.8, WK.z) : V(NZ.x, NZ.y + 0.7, NZ.z), 5); c.light(0, V(NZ.x + 0.9, NZ.y + 1.1, NZ.z + 1.6), 0xfff0d8, 3.2 * (1 - g2), 6); c.light(1, V(WK.x + 1.0, WK.y + 1.9, WK.z - 1.3), 0xdfeaff, 24, 6); c.light(2, V(WK.x - 1.1, WK.y + 1.5, WK.z - 0.9), 0xffeecb, 11, 5);
  },

  // 5-2　四两拨千斤（9 秒，一镜到底，没有台词）
  // 0.00–0.35 哪吒在船头收身，“轰”地旋成火环，直滚过来
  // 0.35–1.00 火环越滚越大，风把悟空的飘带全吹平；他把棍子抡到身后，马步扎下去，憋足了劲
  // 1.00–1.12 蓄满，停
  // 1.12–1.38 劲没了：直起身，单手把棍子慢慢递出去，伸长
  // 1.38      “叮”，棍尖在火环正中轻轻一点。火环定住 0.14 秒。他已经把脸扭开了，挠耳朵
  // 1.52      棍尖一拨。哪吒倒飞，陀螺，六条胳膊张着
  // 2.36      “咚”，拍在第一艘船的帆上，贴住
  // 2.36–3.00 第一艘往后倒，3.00 磕上第二艘
  // 3.00–3.50 第二艘晃了晃，站住了。……又站了一会儿
  // 3.50–4.00 倒了。4.00 磕上第三艘，这回没犹豫，4.32 倒进方阵
  // 4.32–6.00 不可收拾：镜头骑着浪尖横飞
  // 6.00–6.95 沿着一根金线直升上去
  // 6.95–9.00 顶视。满天船灯倒成一个大螺旋，正中的棍子尖上蹲着一只猴，托着腮，看
  '5-2': (t, u, c) => {
    const tk = 1.38, tf = 1.52, th = 2.36, wv = 4.32, K = V(3.1, 61.62, 145.0), top = at(t, 6.0, 6.95, 'io5'), pt = at(t, 5.95, 6.5), hi = t > 4.62;
    const W = t < wv ? -1e4 : thru(t, [[wv, 102], [4.75, 250], [6.0, 1120], [7.0, 2500], [9, 3500]]), H1 = V(0.2, 69.2, 103.2);
    const l1 = kf(t, [[th, 0], [th + 0.07, 6, 'out'], [th + 0.2, 4.5], [3.0, 55, 'in3'], [3.08, 52.5, 'out'], [3.5, 53.5], [4.0, 62, 'in']]), l2 = kf(t, [[3.0, 0], [3.1, 8, 'out'], [3.3, -1.6, 'io'], [3.42, 1.2, 'io'], [3.52, 1.6], [4.0, 55, 'in3'], [4.08, 53, 'out'], [4.32, 61]]), l3 = kf(t, [[4.0, 0], [4.07, 7, 'out'], [4.32, 55, 'in'], [4.38, 53, 'out'], [4.7, 60]]);
    const s = c.set('jianzhen', { hero: hi ? null : S1, heroLean: l1, heroDir: [0, -1], heroLamp: 0.5, layers: [0, 7], front: hi ? 400 : 0, kind: 'spiral', center: [0, 102], W, width: lerp(56, 110, top), swirl: 0, arms: 3, lambda: 640, ripple: 0.35 * pt, pattern: pt, expo: pt, hole: 34 * pt, trail: lerp(60, 26, top) * at(t, wv, wv + 0.5), lamp: 1 + 1.0 * pt, bright: [0.05, 2.4], rphase: -t * 0.6 });
    if (top < 0.99) c.vol('sea', SEA); // 云海要先叫：后叫的盖在先叫的上面，脚下的小云才不会被远处的云海啃掉
    moon(s, 0.35); if (!hi) c.fx('a5_xianfeng', { lean: [l2, l3], lamp: 1 });
    // —— 哪吒
    const n = c.actor('nezha'), spin = t < tk ? t * (1.6 + 1.5 * t) : tk * (1.6 + 1.5 * tk), ball = at(t, 0.02, 0.3), nk = at(t, 0.08, tk, (x) => clamp(x) ** 1.8);
    let np = NZ.clone().add(V(0, 0.7, 0)).lerp(K, nk).add(V(-0.6 * Math.sin(nk * Math.PI), 1.7 * Math.sin(nk * Math.PI), 0));
    if (t > tf) { const f = clamp((t - tf) / (th - tf)), a = K.clone().lerp(V(1.2, 72.5, 128), f), b = V(1.2, 72.5, 128).lerp(H1, f); np = a.lerp(b, f); }
    if (t < tf) n.at(np.x, np.y - 0.72, np.z).face(lerp(3, 26, nk)).spinball(spin, ball, { r: lerp(1.0, 2.15, nk) });
    else if (t < th) n.at(np.x, np.y - 0.72, np.z).face(0).top((t - tf) * 4.2 + 0.2).arms6(1.1, 0, { sway: 3, int: 1.3 });
    else { const q = onShip(S1, [0.2, 14.55 - 1.5 * at(t, 2.6, 3.4, 'in'), 1.05], l1), sq = hit(t, th, 9); n.at(q).face(0).tilt([-l1, 0, 8 * wob2(t * 2, 3)]).pose({ lift: 0, hips: [0, 0, 0], lean: [-6, 0, 0], head: [-6, 0, 10], armL: { p: [0.86, 0.44, -0.1], pole: [0, -0.4, -1], hand: 'palm' }, armR: { p: [0.9, 0.3, -0.1], pole: [0, -0.4, -1], hand: 'palm' }, legL: { p: [0.55, 0.12, 0], foot: [30, 20], air: 1 }, legR: { p: [0.5, 0.2, 0], foot: [30, 20], air: 1 } }).squash(-0.25 * sq).dizzy(t).arms6(1, 0, { sway: 4, int: 1.2 }); }
    if (hi) n.root.visible = false;
    // —— 悟空：蓄势很大，下手很轻，结果不看
    const w = wk(c);
    if (t < 4) {
      const wind = at(t, 0.38, 0.95, 'io') * (1 - at(t, 1.12, 1.32, 'io')), poke = at(t, 1.12, tk - 0.02, 'io') * (1 - at(t, tf + 0.1, tf + 0.42)), away = at(t, tk + 0.0, tk + 0.16), fl = win(t, tf - 0.06, tf + 0.12, 0.06, 0.1), quake = wind * at(t, 0.9, 1.1) * 0.012 * Math.sin(t * 95);
      w.at(WK).face(180).floor(WK.y).pose('shoulder~').pose('thrustBack~', wind).pose({ hips: [0.06, -0.03, 0.02], lean: [0, 18, -4], spine: [-4, 10, 4], head: [0, 0, 0], armL: { p: [0.16, -0.06 + 0.1 * fl, 0.94], pole: [1, -0.7, 0], hand: 'grip' }, armR: { p: [0.3, -0.62, 0.02], pole: [1, 0, -0.6], hand: 'fist' }, legL: { p: [0.1, 0, 0.12], foot: [0, 14] }, legR: { p: [0.14, 0, -0.06], foot: [0, 24] }, tail: { lift: 30, curl: 150, side: 30 } }, poke);
      w.hips([quake, 0, 0]).mood('用力', 0.8 * wind).mood('得意', 0.45 * poke).mood('困', 0.55 * away); w.gaze(np, 1 - away).head({ yaw: 74 * away, pitch: 4 * away, roll: 7 * away });
      const hL = w.point('handL'), D = hL.distanceTo(K), grow = at(t, 1.14, tk - 0.02, 'io') * (1 - at(t, tf + 0.02, tf + 0.3)), tip = K.clone().add(V(0, 0.5 * fl, -0.3 * fl)), len = lerp(1.9, D / 0.86, grow);
      if (poke > 0.5) w.hold('staff', 'L', { len, grip: lerp(0.28, 0.14, grow), to: tip }); else w.hold('staff', 'L', { len });
      w.tail({ lift: 30, curl: 120, side: 40 }, 0.4); cloud(c, WK, 0.85); heart(c, w, 1, 0.4);
      const near = nk ** 3 * (t < tf ? 1 : 0); c.wind(0.5, 0.4, 9 * near, 1 + 3 * near); c.light(0, np.clone().add(V(-0.6, 0.2, 1.4)), 0xfff0d0, 34 * near, 14); c.light(1, V(WK.x - 1.5, WK.y + 2.2, WK.z + 1.0), 0xdfeaff, 5, 6); c.light(2, V(WK.x + 1.4, WK.y + 1.8, WK.z + 0.6), 0xdfeaff, 5, 6);
    }
    // —— 碰上的那几下
    c.fx('impact', { key: 'ding', pos: K, dir: [-0.4, 0.4, 0.6], at: tk, size: 0.3, smoke: 0, col: 'silver' });
    c.fx('impact', { key: 'dong', pos: H1, dir: [0, 0.3, 1], at: th, size: 0.7, smoke: 0.4, col: 'silver', colors: [0xffffff, 0xffeec0, 0xa89868] }); c.shake(0.35 * hit(t, th, 7) + 0.22 * hit(t, 3.0, 8) + 0.25 * hit(t, 4.0, 8) + 0.3 * hit(t, wv, 5));
    // —— 机位
    const D0 = V(-0.16, 0, -0.987), g = V(0, 0, 102).addScaledVector(D0, W + lerp(20, 46, at(t, 4.6, 5.6))), rideP = V(g.x - 50, lerp(238, 246, at(t, 4.8, 6)), g.z), rideL = V(g.x + 42, 184, g.z + 34), T = V(0, 2448, 102), nn = (k) => { const f = clamp((k - tf) / (th - tf)), a = K.clone().lerp(V(1.2, 72.5, 128), f), b = V(1.2, 72.5, 128).lerp(H1, f); return a.lerp(b, f); };
    const n1 = nn(2.0), PK = [[0, [-0.4, 61.15, 153.9]], [0.7, [-0.8, 61.2, 153.5]], [1.2, [-1.2, 61.3, 152.9]], [1.62, [-1.35, 61.35, 152.6]], [2.0, [n1.x - 4, n1.y - 0.7, n1.z + 4.6]], [th, [-2.4, 69.1, 108.2]], [2.72, [-5.6, 69.4, 111.4]], [3.06, [-44, 71, 94]], [3.9, [-58, 72, 78]], [4.32, [-61, 118, 74]], [4.62, [-58, 236, 34]], [4.95, [-54, 238, -150]]];
    const LK = [[0, [2.6, 62.1, 149.6]], [0.7, [2.3, 62.0, 149.3]], [1.2, [2.1, 61.9, 149.4]], [1.62, [2.1, 61.85, 149.2]], [2.0, [n1.x, n1.y, n1.z - 1.5]], [th, [0.2, 69, 103]], [2.72, [0.1, 68.4, 100]], [3.06, [0, 66, 80]], [3.9, [0, 66, 56]], [4.32, [0, 78, 36]], [4.62, [38, 180, 14]], [4.95, [40, 184, -120]]];
    const P = v3(thru(t, PK)), L = v3(thru(t, LK)), r = at(t, 4.66, 5.05); if (r > 0) { P.lerp(rideP, r); L.lerp(rideL, r); } { const h = at(t, 5.95, 6.6, 'io'), y = P.y; P.lerp(V(0, 0, 102 - 5 * (1 - at(t, 6.75, 7.05))), h); P.y = lerp(y, T.y, top); L.lerp(V(0, 0, P.z), h); }
    c.cam(P, L, lerp(kf(t, [[0, 42], [1.6, 42], [2, 46], [3.0, 44], [4.4, 48], [5, 52]]), 40, top), 0.1 * at(t, 4.4, 5.0) * (1 - top)); c.up(V(0, 1, 0).lerp(V(0, 0.0001, -1), top)).clip(0.3, 7000).hand(0.015 * (1 - top));
    c.fog({ col: 0x0a1222, sun: [0.3, 0.4, 0.56], dens: lerp(lerp(0.0022, 0.0012, r), 0.0001, top) }); c.shadow(t < 2 ? WK : V(0, 66, 90), t < 2 ? 6 : 40);
    // —— 顶视：棍子尖上那只猴
    if (t > 5.9) {
      const Hy = 2437, F = V(0.12, Hy, 102.5), up = V(0.22, 0.42, -0.88).normalize(); c.fx('ruyi', { from: F.clone().addScaledVector(up, -60), to: F, thick: 5 });
      w.at(F).face(-90).tilt([0, 0, -58]).pose('squat'); for (const q of ['L', 'R']) w.arm(q, { space: 'head', p: [0.62, -0.72, 0.62], pole: [0.8, -1, 0.2], fingers: [-0.2, 0.9, 0.1], palm: [-0.9, 0.1, 0], hand: 'fist' });
      w.head({ yaw: 16 * Math.sin(t * 1.3), roll: 8 }).tail({ lift: 20, curl: 60, side: 50 * Math.sin(t * 2.2) }); heart(c, w, 1.3, 0.5); c.light(0, [2.5, Hy + 4, 99], 0xe6efff, 9, 14); c.light(1, [-3, Hy + 2, 104], 0xfff0d0, 5, 10);
    }
    c.post({ mblur: 0.7, exposure: lerp(1.05, 1.0, pt), con: 1.18, ca: lerp(0.35, 0, pt) });
  },

  // 5-3　天兵大胜（5.5 秒，机位钉死）　看哪里：仙官的笔和脸 → 脚边倒下的轮子 → 仙官的脸
  // 0.0–A.end 仙官坐在船尾树墩上，一笔一笔写得极稳，嘴里念着。身后的船一排一排往下倒，他头也不抬
  // 句前半秒  一只风火轮从左边滚进来，绕着他的脚打圈，越滚越歪
  // 念完“胜”  收笔，低头，对着墨迹吹一口气（把“大胜”两个字吹干）
  // ≈3.75     轮子要压到脚了，靠轮子的那只脚往里挪了一寸，刚好让开。眼睛没离开簿子
  // ≈4.1      轮子躺平，冒烟。他抬眼往旁边瞟了一下，又低回去，假装没看见
  '5-3': (t, u, c) => {
    const A = c.line(0), D = V(...DECK), fin = A.end - 0.05, blow = win(t, fin + 0.3, fin + 1.25, 0.22, 0.3), puff = win(t, fin + 0.5, fin + 1.1, 0.1, 0.2), done = at(t, fin, fin + 0.35, 'io'), hu = clamp((t + 0.15) / 4.1), mv = at(t, 3.42, 3.6, 'out'), pk = win(t, Math.max(4.35, fin + 1.35), 5.2, 0.14, 0.16);
    moon(c.set('jianzhen', { deck: true, layers: [0, 3], front: 0, kind: 'plane', dir: [1, 0], center: [-50, 0], W: kf(t, [[-1, -90], [0.6, 0, 'lin'], [4.8, 125, 'lin'], [5.6, 165, 'lin']]), width: 34, rowDelay: 0.35, trail: 14, ang: 62 }), 0.75);
    c.cam([D.x + 0.3, D.y + 1.05, D.z + 5.6], [D.x + 0.2, D.y + 0.72, D.z], 19).clip(0.3, 6000).focus(5.6, 0.07); c.vol('sea', SEA); c.fog({ col: 0x0c1424, sun: [0.62, 0.76, 0.95], dens: 0.0011 });
    const w = taibai(c).at(D.x, D.y, D.z - 0.3).face(6).write(Math.min(t, fin)).pose({ hips: [0, -0.415, -0.05], legL: { p: [0.13, 0.05 * Math.sin(Math.PI * mv), lerp(0.5, 0.42, mv)], pole: [0.3, 0.3, 1], foot: [0, lerp(24, 6, mv)] }, legR: { p: [0.06, 0, 0.44], pole: [0.3, 0.3, 1], foot: [0, 14] } });
    // 收笔：笔尖离纸往旁边一让；吹的时候簿子抬起来凑近嘴
    if (done > 0) w.arm('R', { p: [0.3, 0.05, 0.4], space: 'mid', pole: [1, -0.4, 0], fingers: [-0.5, 0.35, 0.6], palm: [-0.35, -0.72, 0.4], hand: 'pinch' }, done).arm('L', { p: [0.03, -0.13, 0.5], space: 'mid', pole: [1, -0.8, 0], fingers: [-0.35, 0.72, 0.55], palm: [-0.05, 0.6, -0.8], hand: 'palm' }, blow);
    w.mood('体面', 0.8); c.say(w, '太白金星', 0.75, 0.35); w.head({ pitch: 12 * blow - 5 * done * (1 - blow), yaw: 3 * Math.sin(t * 1.1) * (1 - done) + 5 * blow + 9 * pk }); if (blow > 0) w.expr({ pucker: 0.95, open: 0.1, brow: 0.5, smile: 0, squint: 0.2 }, Math.max(0.5 * blow, puff));
    const bk = w.point('handL'); w.gaze(pk > 0.5 ? V(D.x + 0.6, D.y + 0.1, D.z + 0.7) : bk, pk > 0.5 ? 0.12 : 0.3); if (pk > 0) w.mood('装没看见', pk);
    if (puff > 0) { const m = w.point('jaw'); c.fx('emitter', { key: 'chui', at: fin + 0.5, burst: true, pos: [m.x + 0.02, m.y - 0.03, m.z + 0.14], dir: [0.05, -0.7, 0.7], n: 26, cone: 12, speed: [0.5, 0.9], drag: 2.5, life: [0.35, 0.7], sprite: 'smoke', add: 0, lit: 0.8, colors: [0xdfe6f2, 0xb8c4d8], size: [0.012, 0.03], grow: [0.5, 1, 1.8], fade: [0.2, 0.6], k: 0.22 }); }
    const hl = c.fx('huolun', { path: { from: [D.x - 4.2, D.y, D.z + 1.35], feet: [D.x + 0.5, D.y, D.z + 0.62], R: 0.42, turns: 1.8, u: hu }, r: 0.27, flame: 0.5 * (1 - smooth((hu - 0.6) / 0.32)) }), sm = smooth((hu - 0.88) / 0.1); c.light(1, hl.center, 0xffe6b0, 1.6 * (1 - at(hu, 0.6, 0.92)), 3);
    if (sm > 0) c.fx('emitter', { key: 'yan', pos: [hl.center.x, hl.center.y + 0.05, hl.center.z], dir: [0.1, 1, 0], shape: 'disc', area: 0.03, n: 46, life: [1.6, 2.6], speed: [0.28, 0.42], cone: 4, grav: -0.1, drag: 0.2, curl: 0.1, curlF: 2.2, curlS: 0.5, sprite: 'smoke', add: 0, lit: 0.9, colors: [0xd8dce6, 0xb8bec8], size: [0.05, 0.1], grow: [0.35, 1, 2.4], fade: [0.15, 0.7], k: 0.6 * sm, order: 12 });
    c.light(0, [D.x + 1.5, D.y + 2, D.z + 1.6], 0xe8f0ff, 17, 8); c.shadow([D.x, D.y + 0.8, D.z], 4); c.shake(0.012 * (hit(t, 0.9, 5) + hit(t, 2.1, 5) + hit(t, 3.2, 5)));
  },
  // 5-4　一根手指（6.5 秒）　看哪里：倒过来的船头 → 指尖 → 靴子边的头盔 → 他的脸
  // 0.0–1.8   镜头被倒塌的船阵追着往后退，最后一艘劈头盖脸压下来
  // 1.05–1.8  镜头一路往龙头底下扎，龙头始终在画面里
  // 1.8       嗒。一根食指顶住颔下的铜锥。全停了。只有灯笼还在晃。贴着地仰拍：整颗龙头、断帆、人、狗，一眼看清是一艘船压在一根手指上
  // 2.0–3.3   机位钉住不动。一顶头盔从右前方滚过画面，碰到靴尖，转两圈，躺下。细犬坐得比谁都直，只斜了它一眼
  // 3.3–4.3   推到跟前：他的脸、指尖、铜锥、一排獠牙还在头顶上
  // 3.6       「谁让你们，站这么齐的。」他不转头。他看的不是船，是镜头身后很远的那一点金光
  '5-4': (t, u, c) => {
    const A = c.line(0), ts = 1.8, lean = kf(t, [[0.7, 0], [ts, REST, 'in3']]), F = V(...FINGER), Q = V(...PIER), x = t - ts;
    moon(c.set('jianzhen', { hero: [0, 54, 34], heroLean: lean, heroLamp: lerp(0.24, 0.08, at(t, 2.4, 3.8)), heroDir: [0, 1], pier: true, layers: [0, 6], front: 0, kind: 'plane', dir: [0, 1], center: [0, 0], W: kf(t, [[-0.5, -330], [1.45, 10, 'lin'], [6, 700, 'lin']]), width: 80, trail: 16, ang: 62, swing: x < 0 ? [-lean * 0.35, 0] : [26 * Math.exp(-x * 0.75) * Math.cos(x * 4.2) - REST * 0.35 * Math.exp(-x * 4), 7 * Math.exp(-x * 0.6) * Math.sin(x * 3.3)] }), lerp(0.8, 0.6, at(t, 3.3, 4.3)));
    // 机位：越过船阵往后退 → 停在指尖前 → 沉到地面 → 慢慢摇上来
    const a = lean * DEG, KO = [0, 11.34, 14.93], head = V(LAST[0], LAST[1] + KO[1] * Math.cos(a) - KO[2] * Math.sin(a), LAST[2] + KO[2] * Math.cos(a) + KO[1] * Math.sin(a)); // head：龙头正中此刻在哪儿（精模船放大一倍半以后）
    const q = (x, y, z) => V(Q.x + x, Q.y + y, Q.z + z), hold = q(2.6, 0.12, 5.6), holdL = q(0.9, 2.5, -0.6), nearA = q(1.62, 0.86, 2.2), nearB = q(1.42, 0.92, 1.96), nearL = q(0.62, 2.42, -0.12), k0 = at(t, 1.0, ts, 'io'), up = at(t, 3.3, Math.max(4.3, A.at + 0.3), 'io'), cr = at(t, ts, 3.6), cr2 = at(t, 4.2, 7.1, 'lin');
    const p = path([[12, 84, -170], [9, 88, -50], [5, 82, 36], [2.4, 64, 74]])(at(t, -0.3, 1.05, 'out')).lerp(hold, k0).lerp(q(2.45, 0.13, 5.2), cr).lerp(nearA.clone().lerp(nearB, cr2), up), l = path([[12, 84, -170], [9, 88, -50], [5, 82, 36], [2.4, 64, 74]])(at(t, -0.3, 1.05, 'out')).add(V(-3, -4, -40)).lerp(head, at(t, 0.35, 0.95)).lerp(holdL, at(t, 1.35, ts, 'io')).lerp(nearL, up);
    c.cam(p, l, lerp(kf(t, [[1.0, 46], [ts, 50, 'io']]), lerp(41, 39, cr2), up)).clip(0.08, 6000).shake(0.25 * hit(t, ts, 7)); c.vol('sea', SEA);
    // 人：手腕在指尖正下方，指头朝上；顶上的一瞬胳膊沉一点再撑回去。除此以外一动不动
    const e = c.actor('erlang').at(...PIER).face(20).pose('stand').alive(0.5), give = 0.05 * hit(t, ts, 5);
    e.handBehind('R').arm('L', { p: [F.x - 0.045, F.y - 0.185 - give * 0.2, F.z + 0.03], space: 'world', pole: [1, -0.2, 0.3], fingers: [-0.06, 1, -0.2], palm: [0.15, -0.2, -1], hand: [50, 26, 42, -4, 3, 74, 78, 0] }).hips([0.02, -give, 0]).mood('审视', 0.7).eye3(0).gaze(V(Q.x + 9, Q.y + 3, Q.z + 60), 0.5); c.say(e, '二郎神', 0.8, 0); e.head({ roll: -3, pitch: 1 });
    const g = c.actor('xiaotian').at(Q.x - 0.78, Q.y, Q.z + 0.12).face(16).pose('sit').mood('冷').coldEye(0.6), sd = win(t, 2.95, 4.6, 0.3, 0.6); g.lookSide(0.3 * sd).ears({ fwd: 0.5 });
    // 头盔：右边画外砸在石台上弹一下，侧着滚过来，碰到靴尖，打着转躺平
    if (t > ts + 0.05) {
      const B = V(Q.x + 0.42, Q.y, Q.z + 0.42), u1 = clamp((t - 2.0) / 0.98), s1 = 1 - (1 - u1) ** 1.5, X = lerp(3.5, 0, s1), Z = lerp(2.9, 0, s1), r = 0.157, /* 从镜头右前方滚进来，斜着穿过前景 */ sp = clamp((t - 2.98) / 1.25), up1 = 1 - at(t, 3.0, 3.35, 'in'), wb = up1 > 0 ? 0 : 0.26 * (1 - sp) ** 1.4, ph = 26 * (sp - 0.36 * sp * sp), bounce = 0.35 * Math.abs(Math.cos(Math.min(1, u1 / 0.42) * Math.PI * 1.5)) * (1 - clamp(u1 / 0.42)) ** 1.3;
      // 滚：盔口立着（轴水平），倒：轴转到竖直，盔口朝下，边打转边晃
      const til = up1 * (Math.PI / 2 - 0.12) + wb, q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), -0.69 + (1 - up1) * ph * 0.35).multiply(new THREE.Quaternion().setFromAxisAngle(V(Math.cos(ph * (up1 > 0 ? 0 : 1)), 0, Math.sin(ph * (up1 > 0 ? 0 : 1))), til)).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), -Math.hypot(X, Z) / r + 0.4));
      c.fx('a5_kui', { pos: V(B.x + X + 0.16 * hit(t, 2.98, 6) * 0.2, B.y + bounce + r * Math.sin(Math.min(Math.PI / 2, til)) + 0.006, B.z + Z), q });
    }
    if (x > 0 && x < 2.6) { // 灰尘被震开一圈：薄灰贴着喙尖的切面往外荡，外加一圈冷白的气环
      c.fx('emitter', { key: 'quan', burst: true, at: ts, pos: FINGER, dir: [0, 0.82, 0.57], shape: 'ring', area: 0.05, n: 260, cone: 4, radial: 1, speed: [0.7, 2.5], drag: 2.4, life: [0.6, 1.9], sprite: 'smoke', add: 0, lit: 0.9, colors: [0xa8b6d0, 0x74839e], size: [0.018, 0.07], grow: [0.4, 1, 2.0], fade: [0.03, 0.75], curl: 0.12, curlF: 3, noise: [2.4, 0.7, 0.6], k: 0.2 });
      c.fx('emitter', { key: 'sha', burst: true, at: ts, pos: FINGER, dir: [0, -1, 0.2], shape: 'ball', area: 0.06, n: 220, cone: 80, speed: [0.3, 2.2], drag: 0.8, grav: 2.2, life: [0.8, 2.2], sprite: 'dot', add: 0, lit: 1, colors: [0xd8e0ec, 0x8c98ac], size: [0.004, 0.012], fade: [0.02, 0.7] });
      c.fx('shock', { key: 'huan', at: ts, pos: FINGER, dir: [0, 0.82, 0.57], r: 0.9, dur: 0.8, hot: 0xffffff, mid: 0xbcd4ff, edge: 0x6a90d0, int: 0.3, flash: 0.04, punch: 0 });
    }
    c.fill({ int: 0.16 }); c.hemi({ int: 0.26 }); c.shadow([Q.x + 0.4, Q.y + 1.6, Q.z + 0.4], 6); if (t > 1.9) c.focus(V(Q.x, Q.y + 1.7, Q.z + 0.15).distanceTo(p), 0.14 * at(t, 1.9, 2.4)); c.fog({ dens: lerp(0.0019, 0.0030, k0) }); c.post({ con: 1.2 }); c.light(1, [Q.x - 1.6, Q.y + 2.6, Q.z - 1.6], 0xdce8ff, 5, 9); c.light(0, [Q.x + 1.9, Q.y + 2.3, Q.z + 1.8], 0xd8e6ff, lerp(9, 10, up), 6);
    c.light(2, [Q.x + 2.2, Q.y + 1.7, Q.z + 2.4], 0xffe2ac, 3.2 * up, 6); // 远处那点金光映在他脸上
  },
  // 5-5　一场舞（9 秒，没有台词）　看哪里：悟空的坏笑 → 满天两只大星兽 → 碎开以后，找不到了
  // 0.00–0.70 船底上面对面站着。二郎神天眼睁开一线，颜色被抽走；悟空歪头看看，咧嘴，挤一下眼
  // 0.70–1.75 一蹬腿，人散成一把金星蹿上天；二郎神原地化银，追上去。镜头仰起来，张开
  // 1.70–3.00 雀与鹰：鹰敛翅俯冲，2.28 伸爪抓空，雀往上一蹿，喳
  // 3.00      松开，漂一下，收拢：鱼与鹭。4.16 鹭一嘴下去，鱼拧身，尾巴扇了它一脸
  // 5.00      蛇与鹤：6.00 啄空，6.66 又啄空，蛇晃着脑袋吐舌头
  // 7.00      鹤第三下扑上去，咬到的一瞬蛇碎了。7.6 鹤往左看看，往右看看。满天繁星慢慢亮起来，谁也找不出来
  '5-5': (t, u, c) => {
    const d = dance(t), s = c.set('xingzuo', { gold: d.gold, silver: d.silver, field: d.field, ships: 1 - 0.7 * at(t, 0.6, 1.4) }), open = at(t, 0.74, 1.8, 'io3'), sk = sky2w(0, 0);
    const L = V(0.22, 2.86, -18).lerp(V(0, 9, -26), at(t, 0.74, 1.05)).lerp(sk, open); c.cam(SKY.EYE, L, lerp(8, 47, open), d.roll).hand(0.012, 0.4).clip(1, 3000);
    const w = wk(c), e = c.actor('erlang'), go = at(t, 0.6, 0.72, 'in'), cr = win(t, 0.5, 0.74, 0.12, 0.1);
    w.at(-1.0, 1.72, -18).face(38).floor(1.72).pose('relaxed').pose({ hips: [0.06, -0.06, 0], lean: [-2, 8, -5], armL: { p: [0.36, -0.5, 0.06], pole: [1, 0, -0.5], hand: 'fist' }, armR: { p: [0.3, -0.62, 0.16], pole: [1, 0, -0.4], hand: 'relax' } }).pose({ hips: [0, -0.4, -0.05], lean: [16, 0, 0] }, cr).hop(t, 0.68, 1.42, 1.6).mood('得意', 1).mood('坏笑', at(t, 0.14, 0.3)).wink('R', win(t, 0.36, 0.64, 0.07)).head({ roll: 12 * at(t, 0.02, 0.26), yaw: -16 * at(t, 0.2, 0.36) }).gaze(e.at(1.35, 1.72, -18).face(-66).point('eye'), 0.7);
    w.hold('staff', 'R', { mode: 'back' }); heart(c, w, 0.12 * (1 - go), 0.13);
    e.floor(1.72).pose('neutral').handBehind('L').mood('冷').eye3(at(t, 0.05, 0.35), 1).gaze(w.point('eye')).alive(0.4);
    w.dissolve(at(t, 0.66, 1.24)); e.dissolve(at(t, 0.78, 1.42), [0.8, 1.6, 3]); if (t > 1.27) w.root.visible = false; if (t > 1.44) e.root.visible = false;
    c.light(0, V(0.1, 3.35, -16.9), 0xd8e8ff, 3.2 * (1 - open), 6); c.light(1, V(-1.6, 3.2, -19), 0xffe9c0, 3 * (1 - open), 5); c.light(2, V(2.1, 3.9, -19), 0xbfd8ff, 5 * (1 - open), 6);
    c.post({ sat: kf(t, [[0, 1.05], [0.12, 1.05], [0.42, 0.55], [0.8, 0.7], [1.6, 1.05]]) }); c.shadow([0, 2.6, -18], 4);
  },
  // 5-6　那颗在笑（7 秒）　看哪里：灯塔一样的光 → 右上角抖了一下的星 → 二郎神一动不动的后脑勺 → 那颗星
  // 0.0–2.6   天眼的光从左往右扫。2.25 扫过右上角，那颗星被晃了一下，轻轻抖了一抖，赶紧绷住
  // 2.6–3.1   光停住。静。满天星都装作没事
  // 3.1–4.1   光慢慢移回来，镜头推到二郎神身后，停在它身上。它一动不敢动
  // 4.3       「那颗，在笑。」他从头到尾没动过
  // “在笑”     它开始抖：抖，停；抖，停；越抖越急
  // 6.46      “噗”。漏出一口金气，0.12 秒后炸开，金光涌满画面，接 5-7
  '5-6': (t, u, c) => {
    const A = c.line(0), pf = clamp(A.end + 0.72, 6.3, 6.46), g0 = pf - giggle.dur + 0.06, push = at(t, 3.0, A.at - 0.1, 'io'), late = at(t, A.end - 0.2, pf, 'io');
    const back = at(t, 3.12, 4.12, 'io'), to = [lerp(t < 2.6 ? lerp(-330, 306, at(t, -0.6, 2.6, 'io')) : 306 + 6 * at(t, 2.6, 2.75, 'out'), HIDE[0], back), lerp(HIDE[1] + 6 - 46 * (1 - at(t, -0.6, 2.4)), HIDE[1], back)];
    const q1 = giggle(t, 2.24) * (t < 2.24 + 0.72 ? 1 : 0), q2 = giggle(t, g0), en = giggle.env(t, g0), hold = at(t, 3.6, 4.1) * 0.12 + 0.5 * at(t, g0, pf);
    const amp = 2.6 * q1 + 5.2 * q2, s = c.set('xingzuo', { field: 1, ships: 0.35, hide: t < pf + 0.12 ? 1 : 0, shiver: { x: amp, y: 0.45 * amp + 1.4 * en, k: clamp(0.4 * Math.abs(q1) + hold + 0.5 * en, 0, 1.4), s: 1.3 + 0.9 * push + 0.5 * late }, beam: { from: [0, 3.6, -18.2], to, k: lerp(0.9, 0.42, push) * (1 - at(t, pf, pf + 0.12)) } });
    // 机位：先是他和满天星；再落到他脑后、压低，仰着看——后脑勺在左下，那颗星在右上，一个框里装下两个人
    const E = V(0, 1.72, -18), star = sky2w(HIDE[0], HIDE[1], -30), H = V(0, 3.55, -18), D = star.clone().sub(H).normalize(), yS = Math.atan2(D.x, -D.z), pS = Math.asin(D.y), ray = (y, p) => V(Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p));
    const P = V(0, 3, 0).lerp(H.clone().addScaledVector(ray(yS - 0.33, pS - 0.15), -3.5), push), Y = lerp(0, yS - lerp(0.15, 0.11, late), push), X = lerp(SKY.PITCH, pS - lerp(0.075, 0.055, late), push);
    c.cam(P, P.clone().addScaledVector(ray(Y, X), 100), lerp(lerp(45, 24, push), 20, late)).hand(0.006, 0.4).clip(0.3, 3000);
    const e = c.actor('erlang').at(E).face(158).floor(1.72).pose('neutral').handBehind('L').alive(0).head({ pitch: -20, yaw: -26 }).eye3(1, 0.7); c.say(e, '二郎神', 0.8, 0);
    // 噗：先漏一口气，再兜不住
    if (t > pf - 0.05) {
      const B = at(t, pf + 0.1, c.dur, 'in'); c.fx('emitter', { key: 'pu', pos: star, at: pf, burst: true, n: 26, shape: 'point', dir: [-0.5, -0.5, 0.7], cone: 24, speed: [60, 130], drag: 2, life: [0.25, 0.5], size: [2, 6], sprite: 'glow', colors: [0xfff3d0, 0xffdc90, 0xc89a4a], int: 3 });
      c.fx('emitter', { key: 'bang', pos: star, at: pf + 0.12, burst: true, n: 420, shape: 'point', cone: 180, speed: [60, 620], drag: 1.2, life: [0.5, 1.1], size: [1.2, 5], sprite: 'glow', colors: [0xffffff, 0xffe6a8, 0xd9a441], int: 6 });
      c.fx('rays2d', { pos: star, r: 40 + 420 * B, freq: 11, int: 1.6 * at(t, pf + 0.1, pf + 0.25), col: 'gold' }); c.fx('emitter', { key: 'glow', pos: star, sprite: 'glow', n: 2, exact: true, area: 0.01, speed: [0, 0], life: [2, 3], fade: [0.3, 0.3], grow: [1, 1, 1], size: [60 + 700 * B, 60 + 700 * B], colors: [0xfff2d0, 0xffe2a0, 0xffd890], int: 2.4 * at(t, pf + 0.08, pf + 0.2) }); c.flash(0.85 * at(t, c.dur - 0.16, c.dur, 'in'), [1, 0.82, 0.45]); c.light(0, V(1.6, 4.6, -19.5), 0xffe0a0, 14 * at(t, pf + 0.1, pf + 0.4), 9);
    }
    c.shadow([0, 2.6, -18], 3);
  },
};