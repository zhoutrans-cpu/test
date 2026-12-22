// 导演公用件：连戏、复用机位、捏与挥、笑抖。各幕都从这里取，同一样东西全片只有一种做法。
import * as THREE from 'three';
import { YAN } from '../engine/globals.js';
import { V, at, clamp, lerp, smooth, win, wob } from '../lib/util.js';
import { nieA } from '../sets/huaguo.js';
import { INDEX } from '../lib/skeleton.js';
import { huiA, HUI_A, DIAN_A } from '../sets/lingxiao.js';
export { nieA, huiA, HUI_A, DIAN_A };

export const ORANGE = 0xff7a3c;      // 灯本身的颜色（全片独占）
export const ORANGE_LIT = 0xff9458;  // 同一盏灯照在别人身上时的灯色：稍浅，受光面才不发红
const xyz = (p) => (Array.isArray(p) ? V(...p) : V(p.x, p.y, p.z));

// ———————————————————————————————— 机位
/** 直接用一份机位 { p, l, fov, roll } */
export const cv = (c, m) => c.cam(m.p, m.l, m.fov, m.roll || 0);
/** 两份机位之间 */
export const mixCam = (a, b, k) => ({ p: xyz(a.p).lerp(xyz(b.p), k).toArray(), l: xyz(a.l).lerp(xyz(b.l), k).toArray(), fov: lerp(a.fov, b.fov, k), roll: lerp(a.roll || 0, b.roll || 0, k) });
/** 几份机位连起来走：camSeq(c, t, [[0, 甲], [2, 乙, 'io'], [5, 丙, 'out']])；缓动写在到达的那一格 */
export const camSeq = (c, t, ks) => { let i = 0; while (i < ks.length - 2 && t >= ks[i + 1][0]) i++; const [a, A] = ks[i], [b, B, e] = ks[Math.min(i + 1, ks.length - 1)]; cv(c, mixCam(A, B, at(t, a, b, e || 'io'))); };
/** 主观镜头：相机在“目标 → 两指之间”的延长线上（捏A）。先摆好人和手，再调用；会藏掉自己的脸 */
export const FACE_PARTS = ['head', 'f_head', 'eyeL', 'eyeR', 'lidUL', 'lidUR', 'lidDL', 'lidDR', 'browL', 'browR', 'tuft', 'lockM', 'ear', 'teethU', 'teethD', 'tongue', 'f_tuft', 'mao', 'maoD', 'maoL', 'guan', 'zhu', 'guanw', 'zhuw', 'lingL', 'lingR', 'lingLw', 'lingRw'];
export const pov = (c, w, target, gap, near = 0.19) => { w.hide(...FACE_PARTS.filter((k) => w.parts?.[k] || w.strands?.[k])); w.coat?.('R').hide('fur'); /* 手腕就在镜头跟前：换成一根根的真毛 */ const r = V(target.x - gap.x, 0, target.z - gap.z).normalize(); cv(c, nieA(gap.clone().add(V(r.z, 0, -r.x).multiplyScalar(0.007)), target)); c.clip(near, 3000); };

// ———————————————————————————————— 笑抖：灯（0-1、7-7）、星（5-6、8-8）、尾巴（1-2）用的是同一个抖法
const G = [[0, 0.30, 0.45, 9], [0.40, 0.28, 0.65, 11], [0.76, 0.26, 0.85, 13], [1.08, 0.42, 1, 15]]; // [起, 长, 幅, 频率]：一下比一下急，最后一下最大，然后收住
/** 笑抖的位移 -1..1，t0 起，全长 giggle.dur 秒。乘上你要的幅度，加到位置、角度或亮度上 */
export const giggle = (t, t0) => { const x = t - t0; let v = 0; for (const [a, d, k, f] of G) { const q = (x - a) / d; if (q > 0 && q < 1) v += k * Math.sin((x - a) * f * 6.283) * Math.sin(q * Math.PI); } return v; };
giggle.dur = 1.5;
/** 笑抖的强弱 0..1（给亮度、光锥、表情用） */
giggle.env = (t, t0) => { const x = t - t0; let v = 0; for (const [a, d, k] of G) { const q = (x - a) / d; if (q > 0 && q < 1) v = Math.max(v, k * Math.sin(q * Math.PI)); } return v; };

// ———————————————————————————————— 连戏
// chest 怀里的光  he 桃核在哪  eye 眼睛发光（.12 有神、看得见瞳仁；.3 灼灼；>.5 整只眼糊成一片光，只给一瞬间）  core 瞳心橘红  soot 烟灰  crack 裂纹  dust 石粉
const S0 = { look: 'shihou' }, S1 = { look: 'dasheng' }, S2 = { look: 'dasheng', chest: 1, he: 'ear' }, S3 = { look: 'bagua', chest: 1, he: 'ear', eye: 0.12, core: 0.3, soot: 0.35 }, S4 = { ...S3, chest: 0 }, S5 = { ...S4, eye: 0.3, core: 1 }, S6 = { look: 'lu', core: 1 };
export const WUKONG = {
  '0-4': { ...S0, dust: 0.9 }, '1-1': S0, '1-2': S0, '1-3': S0, '2-1': S0, '2-2': S0, '2-3': S0, '3-2': S1, '3-3': S1, '3-4': S1, '4-1': S1, '4-2': S1, '4-3': { ...S1, chest: 1 }, '4-4': { ...S1, chest: 1 }, '4-5': S2,
  '5-1': S2, '5-2': S2, '5-3': S2, '5-4': S2, '5-5': S2, '5-6': S2, '5-7': S2, '5-8': { ...S2, soot: 0.3 }, '5-9': S3, '5-10': S3, '5-11': S3,
  '6-1': S3, '6-2': S3, '6-3': S3, '6-4': S3, '6-5': S3, '6-6': S3, '6-7': S3, '6-8': S3, '6-9': S3, '7-1': S4, '7-2': S4, '7-3': S5, '7-4': S5, '7-5': S5, '7-6': { ...S5, he: 'palmR' },
  '8-2': { ...S5, he: false }, '8-3': { ...S5, he: false }, '8-4': S6, '8-5': S6, '8-6': S6, '8-7': S6, '8-8': S6,
};
/** 取悟空，并按连戏表穿好这一镜的衣服、点好眼睛与怀里的光。之后再写的 look / u / he 会盖掉它。key 区分同一镜里的两个悟空 */
export const wk = (c, id = c.shot.id, key) => { const s = WUKONG[id] || S0, w = key === undefined ? c.actor('wukong') : c.actor('wukong', key); w.look(s.look); for (const [k, u] of [['chest', 'uChest'], ['eye', 'uEye'], ['core', 'uCore'], ['soot', 'uSoot'], ['crack', 'uCrack'], ['dust', 'uDust']]) if (s[k]) w.u(u, s[k]); if (s.he) w.he?.(s.he); return w; };
/** 穿整套甲时露不出来的部件默认收起。要拍甲下的皮毛（特写手、尾）时用它补上 */
export const bareHands = (w) => { for (const p of ['hand', 'nail', 'f_hand', 'tail', 'f_tail']) if (w.parts[p]) w.show(p); return w; };

/** 小猴：按镜号给年龄与霜。8-6 是老猴，8-1 的年龄自己用 w.age(k) 推 */
export const kid = (c, id = c.shot.id) => { const w = c.actor('xiaohou'); if (id === '6-4' || id === '7-6') w.u('uFrost', 0.55); if (id === '8-6') w.age(1); return w; };
/** 太白的帽子：0 端正，1 歪到快掉。3-4 掉下来过一次，6-3 一直歪着 */
export const taibai = (c, id = c.shot.id) => { const w = c.actor('taibai'); if (id === '4-4') w.hat?.(0.55); if (id[0] >= '6' && id[0] <= '7') w.hat?.(0.6); return w; };

// ———————————————————————————————— 骑在肩上
/** 小猴骑上悟空肩头：胯放到后颈上，朝向跟着悟空；两人的动作写完再调用。返回后颈的位置 */
export const ride = (k, x) => { const n = k.point('neck'); x.at(n.x, n.y - 0.27, n.z).turn((k.w.yaw * 180) / Math.PI).pose('houRide').arm('LR', { p: [-0.12, 0.12, 0.72], pole: [1, -0.2, 0], fingers: [-0.5, -0.1, 0.8], palm: [0, -1, 0.1], hand: 'relax' }); return n; };

// ———————————————————————————————— 捏：两根手指之间那道缝，准准地落在眼睛到太阳的连线上
const PIN = [41, 29, 32, 40, 43, -30, 4, 12], NIP = [52, 31, 27, 62, 52, -26, 4, 12]; // 拇指食指捏着，另外三指向后张开，别挡住太阳
export const gapOf = (w, s = 'R') => w.point('thumbTip' + s).add(w.point('indexTip' + s)).multiplyScalar(0.5);
/** 右手举到肩前捏住远处的目标（小毛猴、小猴用；0 留缝 1 捏拢）。先摆好身体、gaze、wink 再调用；k 抬手进度。返回缝的位置，交给 pov() */
export const nieHand = (x, target, { k = 1, nip = 0, hand = PIN, out = 0.13, fwd = 0.24, tw = 0.5 } = {}) => {
  const sc = x.H * x.w.sc, sh = x.point('armR').clone(), d = xyz(target).sub(sh).normalize(), r = V().crossVectors(d, V(0, 1, 0)).normalize(), uu = V().crossVectors(r, d), g = sh.clone().addScaledVector(d, fwd * sc).addScaledVector(uu, 0.12 * sc).addScaledVector(r, out * sc), W = g.clone();
  const e = Math.asin(d.y), cs = Math.cos(tw), sn = Math.sin(tw), U1 = [Math.cos(e), -Math.sin(e)], o = (p) => ({ p, space: 'world', pole: [0.5, -1, 0], fingers: [sn, cs * U1[0], cs * U1[1] + 0.12], palm: [-cs, sn * U1[0], sn * U1[1]] });
  x.hand('R', hand.map((v, i) => lerp(v, NIP[i], nip)), k); for (let i = 0; i < 5; i++) { x.arm('R', o(W), 1); W.add(g).sub(gapOf(x)); } x.arm('R', o(W), k); return g;
};
/** 悟空的捏：两指准准搭在 eye → target 的视线上（reach 离眼多远，米） */
export const nip = (w, eye, target, { side = 'R', k = 1, reach = 0.6 } = {}) => {
  const e = xyz(eye), m0 = e.clone().add(xyz(target).sub(e).setLength(reach)).add(V(0.007, 0.024, 0)), W = m0.clone(), o = { space: 'world', pole: [0.9, -0.8, 0], fingers: [-0.3, 0.72, 0.62], palm: [-0.6, -0.25, 0.75] };
  w.hand(side, 'pinch2', k); for (let i = 0; i < 4; i++) { w.arm(side, { p: W, ...o }, 1); const f = (n) => { const a = w.point(n + side + '2').clone(); return a.add(a.clone().sub(w.point(n + side + '1')).multiplyScalar(0.75)); }; W.add(m0).sub(f('thumb').add(f('index')).multiplyScalar(0.5)); }
  return w.arm(side, { p: W, ...o }, k);
};

/**
 * 真捏住一颗球（特写用；远景的 nip 只管把两根指尖凑到视线上）。拇指腹与食指腹各贴在球的一侧，轴在画面平面里，手从右下方进来，两根指头都侧着给镜头看，掌背不挡东西。
 * 写在 pose() / scale() 之后。g 球心（世界），d 镜头看出去的方向，r 球半径（米），open 0 贴住 → 1 张开，roll 绕 d 转（拧一下），slip 整只手离开球心多少（世界向量，进出画用）。
 * 手够不着时会悄悄差出一截（以前 4-3 就差了七厘米，近大远小，手指看着像香肠）：返回值 miss 是还差几米，大于 .002 就把人往前挪。
 * 返回 { thumb, index 两块指腹在哪, miss, dent }，dent 直接喂给 c.fx('tao', { dent })：捏紧了桃陷下去、指腹压平，两边一起变，手指才不像贴在桃前头。
 */
const PAD = { index: [0.6857, 0.4845, 0.0556], thumb: [0.6341, 0.529, 0.0978] }; // 指腹正中，静止姿态的左手；与 sculpt/chars/wukong.mjs 的指形对得上
export const padOf = (w, f, s = 'R') => { w.resolve(); const o = [0, 0, 0], p = PAD[f]; w.skin(o, INDEX[f + s + '2'], [s === 'R' ? -p[0] : p[0], p[1], p[2]]); return w.toWorldV(o); };
const NIE = [[0.002, 56, 4, 0, 45.8, 41.6], [0.012, 56, 1, -4, 43.4, 34], [0.0234, 54, -4, -5.5, 39, 27], [0.036, 44, -4, -8, 31.5, 25], [0.048, 23.4, -4, -8, 30, 27]], NIE_OPEN = [30, -2, 0, 14, 20, -16, 10, 12]; // 两块指腹相距多少（按 1.5 米的身量）时，五个关节各弯几度
export const nieTao = (w, g, d, { r = 0.009, open = 0, roll = 0, slip = null, k = 1 } = {}) => {
  const sq = clamp(1 - open * 2.5), pr = 0.0014 * sq, D = Math.max(0.002, (r * (1.96 - 0.22 * sq)) / w.w.sc - 2 * pr), i = Math.max(0, Math.min(3, NIE.findIndex((q) => q[0] > D) - 1 + (D > 0.048 ? 5 : 0))), a = NIE[i], b = NIE[i + 1], q = clamp((D - a[0]) / (b[0] - a[0])), H = [...a.slice(1).map((v, j) => lerp(v, b[j + 1], q)), -14, 12, 12].map((v, j) => lerp(v, NIE_OPEN[j], open));
  const R = V().crossVectors(d, V(0, 1, 0)).normalize(), U = V().crossVectors(R, d), dir = (x, y, z) => V().addScaledVector(R, x).addScaledVector(U, y).addScaledVector(d, z).applyAxisAngle(d, 0.5 + roll).toArray(), o = { space: 'world', pole: [0.9, -0.8, 0], fingers: dir(-0.715, 0.605, -0.351), palm: dir(-0.391, -0.207, -0.897) }, W = g.clone().addScaledVector(d, -0.1), m = V();
  w.hand('R', H, 1); w.u('uPress', sq); let th, ix; for (let n = 0; n < 7; n++) { w.arm('R', { ...o, p: W }, 1); th = padOf(w, 'thumb'); ix = padOf(w, 'index'); m.copy(th).add(ix).multiplyScalar(0.5); if (n < 6) W.add(g).sub(m); }
  const miss = m.distanceTo(g); if (slip) W.add(slip); if (slip || k < 1) w.arm('R', { ...o, p: W }, k); return { thumb: th, index: ix, miss, dent: sq > 0 ? [{ at: th, d: 0.15 * sq, w: 0.5 }, { at: ix, d: 0.15 * sq, w: 0.5 }] : null };
};

// ———————————————————————————————— 挥：镜 6-1 与镜 8-7 是同一个姿势、同一条弧线
/**
 * 左手拢嘴，右手高举挥动。cup 拢嘴进度，up 举手进度，a 挥到哪儿（-1 向外，0 正中，1 向里）。
 * 6-1 停住的位置就是 WAVE_STOP；8-7 停在同一处顿一下，再挥完。
 */
export const WAVE_STOP = 0.35;
/** 左手拢在嘴边喊话的样子，全片只有这一份（6-1、8-7 都用它：w.arm('L', CUP, 进度)）。
 * 肘朝外、朝下撑开：肩到肘、肘到腕各占一段，两段之间看得见一个折角，一眼就是一条弯着的胳膊（肘尖有自己的骨头，见 wukong.js 的 zhou）。
 * 手停在嘴角外侧一拳远，拇指在下、四指依次散开，合成半个喇叭；指尖不过颧骨 */
export const CUP = { space: 'head', p: [0.90, -1.34, 1.20], pole: [1, -0.8, 0.1], fingers: [-0.22, 0.9, 0.42], palm: [-0.85, -0.05, 0.5], hand: [2, 2, 8, 6, 14, 12, 24, 12] };
export const wave = (w, { cup = 1, up = 1, a = 0 } = {}) => {
  if (cup > 0) w.arm('L', CUP, cup);
  if (up > 0) { const s = a * 0.30; w.arm('R', { p: [0.40 - s, 0.86 - 0.05 * Math.abs(a), 0.18], pole: [1, -0.1, 0], fingers: [-a * 0.42, 1, 0.08], palm: [0, 0.08, 1], hand: 'wave' }, up); }
  return w;
};

// ———————————————————————————————— 和声音共用的节奏（音效、配乐照同一份数据做，画面照它走就严丝合缝）
/**
 * 喷嚏：0-4 与 5-9 是同一个。t0 = 炸开的那一刻。先有两下小吸（t0-2.3、t0-1.55），再长长一吸（t0-0.86 起，0.72 秒），憋住（0.14 秒），炸。
 * 返回 { sniff 小吸的抽动 0..1, inhale 长吸 0..1（炸开时归零）, hold 憋住 0..1, burst 炸开后的冲劲 1→0, after 炸开以后 0..1 }。
 * 声音点：吸鼻子写在 t0+SNEEZE.sniff[i]，喷嚏写在 t0+SNEEZE.cue
 */
export const SNEEZE = { sniff: [-2.3, -1.55], inhale: -0.86, hold: -0.14, cue: -0.86 };
export const sneeze = (t, t0) => { const x = t - t0, s = (a) => { const q = (x - a) / 0.42; return q > 0 && q < 1 ? Math.sin(q * Math.PI) ** 1.4 : 0; }; return { sniff: Math.max(0.8 * s(SNEEZE.sniff[0]), s(SNEEZE.sniff[1])), inhale: x < 0 ? smooth((x + 0.86) / 0.72) : Math.max(0, 1 - x / 0.05), hold: x > -0.16 && x < 0 ? 1 : 0, burst: x < 0 ? 0 : Math.exp(-x * 4.2), after: smooth(x / 0.5) }; };
/** 吃桃的固定音型：[第几拍, 声]，126 拍/分，一轮 8 拍 = 3.81 秒。4-2 原速（动作踩在上面），8-1 放慢许多倍，8-4 换成钟琴。与 audio/themes.py 的 BITE 是同一份 */
export const BEAT = 60 / 126;
export const BITE = [[0, '咔嚓'], [1, '吐核'], [1.5, '叮'], [2, '咔嚓'], [2.75, '叮'], [3, '吐核'], [3.5, '叮'], [4, '咔嚓'], [4.5, '咔嚓'], [5, '吐核'], [5.5, '叮'], [6, '叮'], [6.5, '叮'], [7, '叮']];
/** 从 t0 起一轮里某种声音的时刻表：biteAt(2.9, '咔嚓') → [2.9, 3.85, …] */
export const biteAt = (t0, name, beat = BEAT) => BITE.filter((e) => !name || e[1] === name).map((e) => t0 + e[0] * beat);

// ———————————————————————————————— 小零件
/** 活着：站定的人也在呼吸、换重心。amp 1 平常，0.3 屏住 */
export const idle = (w, t, amp = 1, seed = 0) => w.hips([0.012 * amp * wob(t * 0.45, seed), 0, 0.006 * amp * wob(t * 0.38, seed + 3)]).head({ yaw: 1.6 * amp * wob(t * 0.5, seed + 5), pitch: 1.1 * amp * wob(t * 0.42, seed + 8), roll: 1.2 * amp * wob(t * 0.36, seed + 11) });
/** 眨一下眼，在 t0；返回 0..1，喂给 expr({ blink }) */
export const blink = (t, t0, d = 0.16) => win(t, t0, t0 + d, d * 0.4);
/** 把世界点投到画面上：返回 { x, y }（-1..1）与 z（>1 在镜头后面）。检查“这东西在不在画面里”用 */
export const onScreen = (c, p) => { const q = xyz(p).project(c.film.stage.camera); return { x: q.x, y: q.y, z: q.z }; };
/** 主角的毛和皮平时会守住自己的金黄；夜里只有冷光，还守着就成了一团自己发红的炭。k 0..1 放掉几成；有暖光照上来时推回 0 */
export const cold = (k) => { YAN.uYe.value = clamp(k); };
/**
 * 夜戏的公用底子（1-2 黑里、6-2、6-4、7-3、7-6、8-8 都从这儿起步，亮度才是同一个夜）。标尺是 8-8 睁眼以前那几秒：
 * 黑底是有颜色的深蓝，人只剩一道冷边，地面有一层微光；手机调暗了也认得出谁在哪儿。
 *   night(c, { at: [w, x], deep: 朝画面深处的方向, right: 画面右 })    近景：给每个人背后高处挂一盏冷光（最多两人）
 *   night(c, { wide: true })                                          大远景：不挂灯，靠主光、天光把山的大形托出来
 * lv 整体亮度（默认 1；眼睛慢慢适应黑：从 0.4 推到 1）；k 1..0 从夜推回布景原来的光色；lights 借哪几盏点光（默认 [1, 2, 0]，第三盏是托脸的）；face 托脸的那一点微光（默认 1，0 不要；从镜头这一侧低低地托上来，五官认得出，仍比背光暗得多）；scale 人的大小；floor 地面微光（默认 1）；hero 主角的金毛放掉几成守色（见 cold，默认 .7）
 * 写在 c.set() 与 c.look() 之后、镜头自己的灯之前；它不动雾、不动相机，后写的 c.key / c.rim / c.post 照样盖得住它
 */
export const night = (c, { at: who = [], deep = [0, 0, -1], right = null, lv = 1, k = 1, wide = false, lights = [1, 2, 0], face = 1, scale = 1, floor = 1, exposure = 1.2, sat = 0.86, hero = 0.7 } = {}) => {
  cold(hero * k);
  const Z = xyz(deep).setY(0).normalize(), R = right ? xyz(right).setY(0).normalize() : V(-Z.z, 0, Z.x), kd = Z.clone().multiplyScalar(0.62).addScaledVector(R, -0.55).setY(0.62).toArray();
  c.look({ key: { dir: kd, col: 0x9fc0ff, int: (wide ? 0.62 : 0.26) * lv }, fill: { dir: Z.clone().multiplyScalar(-1).addScaledVector(R, 0.5).setY(0.25).toArray(), col: 0x35558c, int: (wide ? 0.16 : 0.22) * lv }, hemi: { sky: 0x6f93d6, gnd: 0x1b2946, int: (wide ? 0.34 : 0.13 * floor) * lv }, env: { k: 0.014 * lv }, rim: { col: 0x9fc0f0, int: (wide ? 0.62 : 0.48) * lv, dir: [-0.55, 0.7, -0.7], p: 2.2 }, bg: 0x070d1a, post: { exposure, sat } }, k);
  if (!wide) (Array.isArray(who) && typeof who[0] !== 'number' ? who : [who]).slice(0, 2).forEach((p, i) => { // 挂在背后高处：勾头、肩、背一道边，脸留在黑里
    const q = p?.point ? p.point('chest').clone() : xyz(p), s = scale * (p?.w?.sc ?? 1); c.light(lights[i], q.addScaledVector(Z, 0.95 * s).addScaledVector(R, (i ? 0.3 : 0.05) * s).add(V(0, 0.85 * s, 0)), 0x9fc4ff, (i ? 3.4 : 4.4) * lv * k * s * s, 5 * s);
  });
  const L = Array.isArray(who) && typeof who[0] !== 'number' ? who : [who]; if (!wide && face > 0 && lights[2] !== undefined && L.length) { // 只有背光的话脸是一团黑，手机上只剩两粒眼珠
    const m = V(), s = scale * (L[0]?.w?.sc ?? 1); for (const p of L) m.add(p?.point ? p.point('eye') : xyz(p)); m.multiplyScalar(1 / L.length); c.light(lights[2], m.addScaledVector(Z, -0.85 * s).addScaledVector(R, 0.22 * s).add(V(0, 0.05 * s, 0)), 0xa8c8ff, 0.62 * face * lv * k * s * s, 3 * s); }
};
export { V, at, clamp, lerp, smooth, win, THREE };
