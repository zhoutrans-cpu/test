// 第七幕（下）　没主的灯：7-3 至 7-7。几乎没有音乐，每一次停顿都是台词。机位少、动得慢、动得有理由
import * as THREE from 'three';
import { V, at, kf, hit, win, lerp, clamp, smooth, wob } from '../lib/util.js';
import { defineFx } from '../engine/registry.js';
import { fx, mesh } from '../engine/mat.js';
import '../sets/zhangxin.js';
import '../fx/index.js';
import '../cast/wukong.js';
import '../cast/foshou.js';
import '../cast/rulai.js';
import { wk, idle, blink, cv, mixCam, bareHands, ORANGE, ORANGE_LIT } from './common.js';
import h from '../../labs/s_huaguo.js';
import z from '../../labs/s_zhangxin.js';
import { L as LL } from './_animatic.js';

const wu = (c, id) => bareHands(wk(c, id));
const yawTo = (a, b) => (Math.atan2(b.x - a.x, b.z - a.z) * 180) / Math.PI;

/** 眼里的光朝镜头漏出来的那一小团：光从眼睛来，要看得见是从哪儿来。{ e:[左眼,右眼], r 米, k } 被手挡住就看不见（开着深度测试） */
defineFx('a7b_yan', () => {
  const m = fx({ fog: 0, uniforms: { uB: { value: 0 }, uR: { value: 0.1 } }, vdecl: 'uniform float uR;', vs: 'vec3 c0=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz; vec3 v=normalize(cameraPosition-c0); c0+=v*.030; vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), u1=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); p=(c0-(instanceMatrix*vec4(0.,0.,0.,1.)).xyz)+(rt*position.x*1.25+u1*position.y)*uR;', decl: 'uniform float uB;', fs: 'float r=length(vUv-.5)*2.; col=(vec3(1.,.36,.10)*exp(-r*r*26.)*.9+vec3(1.,.21,.05)*(exp(-r*6.)*.5+exp(-r*2.6)*.07))*uB*(1.-smoothstep(.6,1.,r)); a=1.;' });
  const o = mesh(new THREE.PlaneGeometry(2, 2), m, { count: 2, cast: false, receive: false, cull: false, order: 8 }), M = new THREE.Matrix4();
  return { root: o, set({ e, r = 0.1, k = 1 }) { for (let i = 0; i < 2; i++) o.setMatrixAt(i, M.makeTranslation(e[i].x, e[i].y, e[i].z)); o.instanceMatrix.needsUpdate = true; m.uniforms.uB.value = k; m.uniforms.uR.value = r; o.visible = k > 0.003; } };
});
const eyesOf = (w) => [w.point('eyeL').clone(), w.point('eyeR').clone()];

export default {
  // 7-3　解谜，全片最重要的“啊”。11.5 秒，三个机位：正面 → 背后 → 正面。橘红只有一个来处：他的眼睛
  //  0–0.8      两只靴子落进画面，踉跄半步，一屁股坐下来，脸跟着落进画面里，喘                先是脚，然后是脸
  //  1.0–1.4    “没有。”说完头就垂下去，眼也闭上了，一口气叹到底                              脸
  //  2.42       他睁开眼 —— 面前地上有一片光，跟家里一个颜色                                 那片光
  //  2.45–3.2   愣，歪头凑近一点；猛地抬头：灯在哪儿？弹起来
  //  3.2–6.0    背后大全。落地已经回过身来，两点橘红的眼睛正对着我们，左找，右找（观众先明白）；没有；转回去，光在左；往右，光在右；他停，光停
  //  6.0–7.4    抬手捂住眼 —— 灭（6.32）。半秒。松开 —— 亮，磬（6.98）                        墙上那片光
  //  7.42–      正面近景，愣着。再捂，灭（7.90）。先张开手指缝，光从缝里漏出来，磬（8.56）      他的眼睛
  //  8.8–11.5   两只手慢慢放下来，光跟着手走，手心亮堂堂的。低头看了一会儿，很轻地笑了一下：哦，在这儿呢。手指拢了拢，像怕它洒了      手心，然后嘴角
  '7-3': (t, u, c) => {
    const L = c.line(0), C1 = 3.2, C2 = 7.42, sh = t < C1 ? 0 : t < C2 ? 1 : 2, S = V(1.2, 0, 0);
    const s = c.set('zhangxin'), W = s.wallAt(30, 2.1), F = V(W.x - S.x, 0, W.z - S.z).normalize(), R = V(-F.z, 0, F.x), front = yawTo(S, W); // F 朝柱子，R 他的右手边
    const lids = win(t, L.end + 0.30, 2.50, 0.26, 0.12), dark = Math.max(lids, win(t, 6.26, 7.12, 0.12, 0.20), win(t, 7.82, 8.86, 0.12, 0.44)), lit = 1 - dark;
    const cov = Math.max(win(t, 5.98, 7.34, 0.42, 0.40), at(t, 7.56, 7.98)), part = at(t, 8.46, 8.74), low = at(t, 8.80, 9.62, 'io');
    // 回身找灯，再转回来。眼先到，头跟上，身子最后
    const spin = (x) => kf(t + x, [[3.0, 0], [3.44, 1.05, 'out'], [3.58, 1], [4.02, 1], [4.42, -0.02, 'io'], [4.5, 0]]), side = (x) => kf(t + x, [[4.02, 13], [4.42, 19, 'out'], [4.80, 19], [5.10, -20, 'io'], [5.22, -18], [5.46, -18], [5.82, 0, 'io']]);
    const back = spin(0), up = kf(t, [[2.92, 0], [3.30, 1, 'out']]), sitK = (1 - up) * at(t, 0.16, 0.66, 'in'), land = kf(t, [[-0.3, 1.5], [0.13, 0, 'in']]);
    const hop = t > 3.0 && t < 3.46 ? 0.20 * Math.sin(((t - 3.0) / 0.46) * Math.PI) : 0, w = wu(c).at(S.x, land + hop, S.z).floor(0).face(front + (sh === 0 ? 14 : side(-0.12) * 0.75) + back * 168);
    w.pose('stand'); if (t < 0.7) w.pose('land', 0.8 * win(t, 0.02, 0.8, 0.12, 0.4)); if (t < 0.2) w.pose('fall', 0.7 * (1 - at(t, 0.0, 0.16)));
    if (up > 0) w.pose('guard', 0.75 * up * (1 - at(t, 4.9, 5.8)));
    // 瘫坐：两膝支着，小臂搭在膝上，手耷拉着
    const sigh = win(t, L.end + 0.02, 2.4, 0.55, 0.5), lean = at(t, 2.60, 2.92) * (1 - at(t, 2.92, 3.02));
    if (sitK > 0) w.pose({ base: 'stand', hips: [0, -0.885, -0.24], lean: [8 + 4 * sigh, 0, 0], spine: [24 + 15 * sigh + 10 * lean, 3, 2], head: [4, 0, 0], legL: { p: [0.17, 0, 0.50], pole: [0.35, 1, 0.5], foot: [0, 16] }, legR: { p: [0.19, 0, 0.36], pole: [0.45, 1, 0.5], foot: [0, 20] }, armL: { p: [0.22, -0.46, 0.66], pole: [1, -0.2, 0], fingers: [-0.35, -0.75, 0.45], palm: [-0.2, -0.45, -0.8], hand: 'relax' }, armR: { p: [0.20, -0.54, 0.56], pole: [1, -0.2, 0], fingers: [-0.5, -0.8, 0.3], palm: [-0.2, -0.4, -0.8], hand: 'relax' }, tail: { lift: -30, curl: 150, side: 70 } }, sitK);
    w.alive({ breathe: lerp(2.6, 1, at(t, 1.6, 2.6)), rate: lerp(1.7, 1, at(t, 1.4, 2.4)), blink: 0 }); if (sh) w.alive(cov > 0.5 || (t > 5.5 && t < 6) ? 0.25 : 0.8);
    // 眼看哪儿，光就在哪儿
    const G = S.clone().addScaledVector(F, 0.74 + 0.10 * lean).addScaledVector(R, -0.30).setY(0.02), P = s.wallAt(30 + side(0.05) * 1.35, 2.45 + 0.10 * Math.sin(t * 1.3)), seek = kf(t, [[3.40, 0], [3.52, -1, 'out'], [3.70, -1], [3.86, 1, 'io'], [4.02, 1]]);
    const T = P.clone().lerp(S.clone().addScaledVector(F, -5).addScaledVector(R, 3.2 * seek).setY(1.9), clamp(back * 1.6 - 0.3)); const far0 = S.clone().addScaledVector(F, 30).addScaledVector(R, -14).setY(5); let to = sh === 0 ? (t < 2 ? far0 : G) : T; // 闭眼以前他望着远处，光照进黑里，什么也没照着
    if (sh === 0) {
      w.gaze(S.clone().addScaledVector(F, 3).addScaledVector(R, -2.0).setY(1.15), at(t, 0.35, 0.7) * (1 - at(t, L.end + 0.05, L.end + 0.5))).gaze(G, at(t, L.end + 0.5, 2.4)).gaze(T, at(t, 2.98, 3.2)); w.head({ pitch: 24 * sigh, roll: 9 * at(t, 2.62, 2.85) - 3 });
      w.mood('困', 0.55 * win(t, 0.2, 2.5, 0.3, 0.2)).mood('愣', at(t, 2.46, 2.62) * 0.85); w.expr({ blink: Math.max(lids, blink(t, 0.62, 0.2)) });
    } else {
      w.gaze(T, 1).mood('愣', 0.8 * (1 - at(t, 8.8, 9.6))); w.head({ roll: 7 * win(t, 5.5, 6.05, 0.2, 0.3) }); w.expr({ blink: Math.max(blink(t, 4.05, 0.18), blink(t, 5.9, 0.16), blink(t, 7.46, 0.15), blink(t, 9.35, 0.2)) });
    }
    c.say(w, '悟空');
    // 两只手：捂上去（慢，像怕打翻）→ 指缝先开 → 放下来，手心一直朝着自己的脸，光就一直在手心里
    if (cov > 0) for (const h of 'LR') { w.arm(h, { space: 'head', p: [0.52 + 0.10 * part, -0.66, 1.00 + 0.10 * part], pole: [1, -0.9, 0.2], fingers: [-0.34 + 0.30 * part, 0.94, 0], palm: [-0.1, -0.05, -1], hand: 'flat' }, cov); }
    if (low > 0) { for (const h of 'LR') { w.arm(h, { space: 'mid', p: [0.19, -0.02, 0.56], pole: [1, -0.7, -0.2], fingers: [-0.40, 0.10, 0.9], palm: [-0.22, 0.95, 0.22], hand: 'palm' }, low); w.hand(h, 'relax', 0.7 * at(t, 10.45, 11.2)); } }
    const palms = low > 0 ? w.point('palmL').clone().add(w.point('palmR')).multiplyScalar(0.5) : null, ha = at(t, 8.95, 9.55), warm = low * lit;
    if (palms) { w.gaze(palms, ha); w.head({ pitch: 8 * ha - 3 * at(t, 10.0, 10.5), roll: 4 * at(t, 10.0, 10.6) }).expr({ brow: 0.35, browIn: 0.35, lid: 0.10 }, ha).expr({ smile: 0.62, squint: 0.25 }, at(t, 9.95, 10.5)).crescent(0.34 * at(t, 9.95, 10.55)); to = T.clone().lerp(palms, ha); }
    const e = w.point('eye').clone();
    s.set({ eyes: { from: e, to, k: lit, power: sh === 0 ? 2.6 : 1.1, gap: 0.12, spread: sh ? 0.15 : 0.24, beam: sh === 1 ? 0.03 : 0, len: 6, fall: 1, w0: 0.03 } });
    c.fx('a7b_yan', { e: eyesOf(w), r: 0.10, k: 0.8 * lit * (1 - 0.6 * ha) });
    // —— 光：掌心是暗金的地，人身上一圈冷边；暖的只有他看着的地方
    w.u('uEye', 0.30 * lit).tail({ lift: -34, curl: 150, side: 40 }, up); // 尾巴搭着，别竖成一根棍
    c.key({ dir: [0.35, 0.55, sh === 1 ? 0.8 : -0.5], col: 0xd8a45c, int: sh === 1 ? 0.30 : 0.42 }).fill({ dir: [F.x, 0.05, F.z + 0.6], col: 0x5a70b0, int: 0.10 }).hemi({ int: 0.10 }).rim({ col: 0x9cc0ff, int: sh === 1 ? 1.1 : 0.5, dir: [0.85, -0.05, -0.6], p: 2.6 });
    const hd = w.point('head').clone(); c.light(2, hd.clone().addScaledVector(F, -1.3).addScaledVector(R, 0.9).add(V(0, 0.9, 0)), 0x8fb4ff, sh === 1 ? 5 : 5.5, 2.0); // 背后高处一盏冷光，勾头发和肩
    if (sh !== 1) c.light(3, hd.clone().addScaledVector(F, 1.0).addScaledVector(R, 0.95).add(V(0, 0.35, 0)), 0xe6e6f4, sh ? 2.5 : 3.2, 2.6); // 正面侧上方一点月色，脸才有肉色
    if (sh === 0) c.light(0, G.clone().setY(0.22), ORANGE_LIT, 0.16 * lit * at(t, 2.4, 2.7), 2); else if (palms) for (const [i, h] of [[0, 'L'], [1, 'R']]) c.light(i, w.point('palm' + h).clone().add(V(0, 0.075, 0)).addScaledVector(F, 0.01), ORANGE_LIT, 0.034 * warm, 0.32); // 两粒贴着手心的小灯：够照亮手，够不着脸
    c.fx('motes', { pos: [S.x + F.x * 1.2, 1.2, 0.5], area: [4, 2, 4], n: 150, colors: [0x9ab0e0, 0x6a7ab0, 0x303a60], int: 0.35, size: [0.004, 0.010] });
    // —— 机位
    if (sh === 0) { const q = at(t, 0.8, 3.2); cv(c, mixCam({ p: S.clone().addScaledVector(F, 3.1).addScaledVector(R, -1.35).setY(1.05), l: S.clone().addScaledVector(F, 0.25).addScaledVector(R, -0.12).setY(0.46), fov: 25 }, { p: S.clone().addScaledVector(F, 2.95).addScaledVector(R, -1.25).setY(1.18), l: S.clone().addScaledVector(F, 0.35).addScaledVector(R, -0.15).setY(0.36), fov: 25 }, q)); c.focus(w.point('head'), 0.25); }
    else if (sh === 1) { const q = at(t, 5.2, 7.4); cv(c, mixCam({ p: S.clone().addScaledVector(F, -5.3).addScaledVector(R, -0.55).setY(0.95), l: S.clone().addScaledVector(F, 3).setY(1.72), fov: 27 }, { p: S.clone().addScaledVector(F, -4.7).addScaledVector(R, -0.5).setY(1.0), l: S.clone().addScaledVector(F, 3).setY(1.75), fov: 26 }, q)); }
    else { const q = at(t, 7.6, 10.6); cv(c, mixCam({ p: S.clone().addScaledVector(F, 2.15).addScaledVector(R, -0.85).setY(1.42), l: S.clone().addScaledVector(R, -0.04).setY(1.27), fov: 21 }, { p: S.clone().addScaledVector(F, 1.95).addScaledVector(R, -0.62).setY(1.70), l: S.clone().addScaledVector(F, 0.12).addScaledVector(R, -0.02).setY(1.12), fov: 18.5 }, q)); c.focus(w.point('eye'), 0.4); }
    c.hand(0.004, 0.4); c.clip(0.1, 400); c.shadow(S.clone().add(V(0, 0.8, 0)), 2.2); c.fadeIn(0.18);
  },
  // 7-4　柱子是手指。12.8 秒，两个画面来回：大全（掌与佛）／他的脸。不晃，不提示
  //  0–0.3      他仰着头，还在看那根柱子
  //  0.3–3.2    一口气往后退，每秒退远一样的倍数：柱子有了指节，有了指尖，五根，连着一只手掌；手掌后头，一张垂着眼的脸      让人自己数到五
  //  2.6–3.5    “找到了？”他已经只剩掌心里两粒橘红
  //  3.62–      他的脸，仰着。“找到了。”点一下头  “小了点，”两根手指比了比，就这么点（和捏桃、捏太阳是同一双手指）
  //  5.6–7.2    “照不到家。”转头往右下看，睁大眼睛使劲照：两道光出去，走不多远，被黑吃掉了。他不收回来
  //  7.2–9.1    如来：停。“压着，就亮。”                                                    那张脸
  //  9.15–      他已经回过头来了。“要压多久？”像问路。停。“五百年。”                           他听的那张脸
  //  11.7–12.8  愣一下，眨眼，点点头：行。又往家那边瞟了一眼
  '7-4': (t, u, c) => {
    const [l0, l1, l2, l3, l4] = [0, 1, 2, 3, 4].map((i) => c.line(i)), A = l1.at - 0.28, B = l2.at - 0.28, C = l3.at - 0.22, near = (t >= A && t < B) || t >= C;
    if (!near) {
      const s = c.set('zhangxin', { mode: 'hand' }), RU = V(215, 118, -420), q = t < A ? at(t, 0.25, 3.15, 'io') : 1;
      const h = c.actor('foshou').scale(150).pose('hold').pose5({ index: [44, 20, 10], mid: [48, 20, 10], ring: [50, 22, 12], pinky: [52, 24, 14], thumb: [16, 14, 22] }).aim([-0.42, 0.16, -1], [0.16, 1, 0.22]).palmAt(V(0, 0, 0)).fade(0.9), pp = h.point('palm').clone();
      const w = wu(c).at(pp).face(180).pose('stand'); w.gaze([10, 60, -90]).tail({ lift: -34, curl: 150, side: 40 }); idle(w, t, 0.5); const e = w.point('eye').clone(), far = at(t, 1.0, 2.4);
      s.set({ eyes: { from: e, to: e.clone().add(V(4, 5, -9)), k: 1, power: 0.6, gap: lerp(0.12, 1.1, far), spread: 0.1, beam: 0, dot: 0.013 * far, dotGap: 1.35 } });
      c.fx('rulai', { at: RU, scale: 230, look: [40, 40, 260], rot: [10, 0, 2], eyes: 0.40, k: at(t, 0.2, 2.2) });
      // 退：距离走指数，每一瞬退远的倍数一样；抬头的角度跟着手长高
      const D = Math.exp(kf(q, [[0, Math.log(5.2)], [1, Math.log(172)]])), k = Math.log(D / 5.2) / Math.log(172 / 5.2), el = lerp(11, 17, smooth(k * 1.5)) - 3 * smooth(k * 2 - 1), up = D * lerp(0.17, 0.215, k), a = el * Math.PI / 180, az = lerp(0.12, 0.0, k), push = t >= B ? at(t, B - 0.6, C + 1.2) : 0, D2 = D * (1 - 0.10 * push);
      c.cam([pp.x + D2 * Math.sin(az) * Math.cos(a), pp.y + 1 + D2 * Math.sin(a), pp.z + D2 * Math.cos(az) * Math.cos(a)], [pp.x + lerp(0, 34, smooth(k * 1.6 - 0.6)), pp.y + 1 + up, pp.z], lerp(34, 38, k)); c.clip(lerp(0.3, 3, k), 3000);
      c.fog({ col: 0x020308, dens: lerp(0.0022, 0.0009, k), max: 0.9 }); c.key({ dir: [0.55, 0.62, -0.45], col: 0xe0b070, int: 1.35 }).fill({ dir: [-0.5, 0.3, 0.8], col: 0x4a5c9a, int: 0.34 }).rim({ col: 0x8fb4ff, int: 0.45, dir: [-0.6, 0.4, -0.7], p: 3 }); c.shadow(V(0, 0, 0), 110);
      c.light(0, e.clone().add(V(0, 0.9, 1.0)), ORANGE, 10 * far, 26).light(2, e.clone().add(V(1.6, 1.6, -1.6)), 0xa8c0ff, 7 * (1 - far), 6);
      c.fx('motes', { pos: [40, 40, 90], area: [170, 90, 110], n: 220, colors: [0xd8b880, 0x8a7a60, 0x302818], int: 0.30, size: [0.3, 0.8] }); return;
    }
    // —— 他的脸。如来在画面左上方（镜头背后），家在右下方
    const s = c.set('zhangxin'), S = V(1.2, 0, 0), v = V(0.5, 0, 0.866), r = V(-0.866, 0, 0.5), RU = S.clone().addScaledVector(v, -16).addScaledVector(r, -11.5).setY(10.5), HM = S.clone().addScaledVector(v, -3.6).addScaledVector(r, 9).setY(-1.9);
    const go = l1.at + 1.72, home = t < C ? at(t, go, go + 0.42, 'io') : 0.62 * win(t, l4.end + 0.50, 99, 0.5), homeE = t < C ? at(t, go - 0.10, go + 0.12) : at(t, l4.end + 0.42, l4.end + 0.62), nod = hit(t, l1.at + 0.20, 5) * at(t, l1.at + 0.08, l1.at + 0.2) + 1.2 * win(t, l4.end + 0.10, l4.end + 0.62, 0.24, 0.24);
    const w = wu(c).at(S).floor(0).face(yawTo(S, RU) - 16 * home + 26).pose('stand').tail({ lift: -34, curl: 150, side: 40 }); idle(w, t, t > l4.at - 0.6 && t < l4.end ? 0.15 : 0.7);
    w.mood('平静').gaze(RU, 1).gaze(HM, home, { head: 0.8, chest: 0.3 }); w.head({ pitch: 9 * nod, roll: 6 * win(t, l3.at - 0.05, l4.end + 0.2, 0.3, 0.4) });
    w.expr({ brow: 0.45, browIn: 0.35 }, 0.8).mood('心疼', 0.45 * at(t, go + 0.2, go + 0.9) * (t < C ? 1 : 0)).expr({ wide: 0.8, brow: 0.8 }, t < C ? at(t, go + 0.15, go + 0.5) * 0.8 : 0).expr({ blink: Math.max(blink(t, A + 0.12, 0.15), blink(t, go - 0.08, 0.16), blink(t, C + 0.75, 0.16), blink(t, l4.end + 0.16, 0.2)) }).expr({ smile: 0.35 }, at(t, l4.end + 0.2, l4.end + 0.6));
    // “小了点”：拇指和食指比出一粒米
    const tiny = win(t, l1.at + 0.86, l1.at + 2.25, 0.26, 0.55); w.arm('R', { space: 'head', p: [0.35, -0.95, 1.75], pole: [1, -0.8, 0], fingers: [-0.25, 0.9, 0.3], palm: [-0.9, 0.0, 0.3], hand: [34, 22, 40, 44, 78, 74, 4, 12] }, tiny);
    c.say(w, '悟空');
    // 两道光：使劲往外够，够到头颤一下，再够不动了
    const e = w.point('eye').clone(), f = w.dir('head').clone(), out = at(t, go + 0.18, go + 0.95, 'out') * (t < C ? 1 : home * 0.6), strain = 1 + 0.10 * Math.sin(t * 9) * at(t, go + 0.8, go + 1.2), aim = e.clone().addScaledVector(f, 8).lerp(HM, 0.65 * home);
    s.set({ eyes: { from: e, to: aim, k: 1, power: 0.10, gap: 0.115, spread: 0.035, beam: (t < C ? 0.5 : 0.22) * out * strain, len: 2.5 * lerp(0.35, 1, out) * strain, fall: 2.4, w0: 0.030, start: 0.05 } }); c.fx('a7b_yan', { e: eyesOf(w), r: 0.10, k: 0.42 + 0.3 * out });
    // 星光从左上来，照着半张脸；右后一圈冷边；右半边画面留给黑
    c.key({ dir: RU.clone().sub(S).normalize().add(V(0, 0.15, 0)).toArray(), col: 0xf4e2c4, int: 1.9 }).fill({ dir: [-v.x - r.x, 0.1, -v.z - r.z], col: 0x5a70b0, int: 0.16 }).hemi({ int: 0.12 }).rim({ col: 0x8fb4ff, int: 0.8, dir: [0.9, 0.1, -0.6], p: 2.6 });
    c.light(3, w.point('head').clone().addScaledVector(v, -1.0).addScaledVector(r, 0.45 - 0.9 * (1 - home)).add(V(0, 0.35, 0)), 0xe8e6f0, 1.5, 2.6); // 脸上一点没有颜色的光，不然红脸配红眼就糊了
    c.light(2, w.point('head').clone().addScaledVector(v, 1.1).addScaledVector(r, 0.6).add(V(0, 0.7, 0)), 0x8fb4ff, 4.5, 2.4);
    const q = t < C ? at(t, A, B + 1, 'io') : at(t, C, c.dur + 0.5, 'io'), P0 = S.clone().addScaledVector(v, -2.7).addScaledVector(r, 0.35), Lk = S.clone().addScaledVector(r, 0.42);
    cv(c, t < C ? mixCam({ p: P0.clone().setY(1.12), l: Lk.clone().setY(1.27), fov: 22 }, { p: P0.clone().addScaledVector(v, -0.75).addScaledVector(r, 0.22).setY(1.12), l: Lk.clone().addScaledVector(r, 0.30).setY(1.20), fov: 22 }, at(t, go - 0.1, B, 'io')) : mixCam({ p: P0.clone().addScaledVector(v, 0.35).setY(1.14), l: Lk.clone().addScaledVector(r, -0.12).setY(1.28), fov: 21 }, { p: P0.clone().addScaledVector(v, 0.45).setY(1.14), l: Lk.clone().addScaledVector(r, -0.12).setY(1.27), fov: 21 }, q));
    c.fx('motes', { pos: [S.x + 0.6, 1.3, 1], area: [3, 1.6, 3], n: 120, colors: [0xd8c090, 0x8a80a0, 0x303a60], int: 0.35, size: [0.003, 0.008] });
    c.hand(0.003, 0.35); c.clip(0.1, 400); c.shadow(S.clone().add(V(0, 0.9, 0)), 1.6); c.focus(e, 0.4);
  },
  // 7-5　唯一的换气口。7.5 秒，前面一个死机位，后面升一次
  //  0–0.95     端坐。腰板笔直，目视前方，特别正经                                       整个人
  //  0.95–1.4   脚尖自己抖起来了：嗒嗒嗒嗒。他眼睛往下一瞟，“啪”按住                         脚
  //  1.4–1.65   又端正了。半秒
  //  1.65–2.15  尾巴从身后竖起来，左摆右摆。他眼睛往旁边一瞟，一把揪住，摁在膝上               尾巴
  //  2.35–2.8   两只耳朵扇起来。眼睛往上翻，两只手腾出来，捂住耳朵                             耳朵
  //  2.95–3.4   脚又抖了，尾巴也晃着。他就那么捂着耳朵坐着，一动不动，认命了                    脚，和那张脸
  //  3.4–3.75   叹口气，手放下来，什么都停了。抬头
  //  3.8–6.1    “我坐不住。”笑着；“你压紧点。”笑着笑着就不是味儿了。手摸到耳后，取下那颗核
  //  6.1–6.95   摊在手心，看一眼。镜头升上去：他的手托着核，底下那只大手托着他，一个姿势        两只手
  //  6.95–7.5   攥紧。先是小指，一根一根收，最后拇指压上来（4-3 是拿，这回是留）                拳头
  '7-5': (t, u, c) => {
    const L = c.line(0), half = L.at + 1.24, P = V(0, 0, 0), rise = at(t, L.end - 0.72, 6.92, 'io'), B = Math.exp(lerp(Math.log(15), Math.log(3.1), at(t, L.end - 0.55, 6.95, 'io')));
    const s = c.set('zhangxin', { mode: 'hand' }); c.actor('foshou').scale(B).pose('hold').pose5({ index: [20, 14, 8], mid: [17, 14, 8], ring: [18, 14, 9], pinky: [22, 16, 10], thumb: [10, 12, 16] }).aim([0, 0.05, 1], [0, 1, -0.05]).palmAt(P).forearm([0, -0.8, -0.6]).fade(1);
    const foot = win(t, 0.95, 1.42, 0.06, 0.05) + win(t, 2.95, 3.52, 0.10, 0.10), tailK = win(t, 1.62, 2.24, 0.14, 0.10), tailB = win(t, 2.88, 3.55, 0.2, 0.2), ear = win(t, 2.34, 2.92, 0.05, 0.10);
    const tap = foot * Math.max(0, Math.sin((t - 0.95) * Math.PI * 2 * 7.0)), prim = 1 - at(t, 3.38, 3.8); // 每秒七下
    const w = wu(c).at(0, 0, 0).floor(0).face(0).pose('lotus').pose({ legR: { p: [-0.16, 0.02, 0.66], pole: [1, 0.05, 0.75], foot: [-8 - 30 * tap, -8], air: 1 }, legL: { p: [-0.36, 0.02, 0.36], pole: [1, 0.05, 0.75], foot: [18, 0], air: 1 } }).toes({ R: -20 * tap });
    const KNEE = { p: [0.20, -0.60, 0.50], pole: [1, -0.2, -0.4], fingers: [-0.15, -0.35, 0.9], palm: [0, -1, 0.1], hand: 'relax' }; w.arm('LR', KNEE);
    w.lean([-3 * prim, 0, 0]).spine([-3 * prim, 0, 0]).alive({ breathe: 0.5, drift: 0, blink: 0 });
    const sigh = win(t, 3.38, 3.98, 0.22, 0.34); w.spine([12 * sigh, 0, 0]);
    // 眼先瞟过去，头不动，手才动
    const lkF = win(t, 1.06, 1.50, 0.06, 0.10), lkT = win(t, 1.78, 2.30, 0.06, 0.10), lkE = win(t, 2.44, 2.86, 0.06, 0.12), up = at(t, 3.55, 3.84) * (1 - at(t, half + 0.10, half + 0.55)); w.gaze([0, 1.05, 6], 1, { head: 1, chest: 0 }); w.eyes({ pitch: 26 * lkF - 26 * lkE + 5 * sigh, yaw: 30 * lkT - 10 * lkF });
    // 三次按：每次都是“啪”一下，手到，东西就停
    const slap = (a, b, x, y = 0.10) => kf(t, [[a, 0], [a + 0.11, 1, 'in'], [b, 1], [b + 0.24, 0, 'io']]);
    const ft = w.point('footR').clone().add(V(0, 0.10, 0.06)), a1 = slap(1.33, 2.62); w.arm('R', { p: ft, space: 'world', pole: [1, 0, -0.3], fingers: [0.35, -0.35, 0.8], palm: [0, -1, 0.1], hand: 'relax' }, a1);
    const tg = V(0.33, 0.30, 0.30), a2 = slap(2.10, 2.62); w.arm('L', { p: tg, space: 'world', pole: [1, 0, -0.6], fingers: [0.1, -0.4, 0.8], palm: [0.1, -1, 0], hand: 'fist' }, a2);
    const a3 = kf(t, [[2.70, 0], [2.90, 1, 'in'], [3.44, 1], [3.86, 0, 'io']]); w.arm('LR', { space: 'head', p: [1.06, -0.42, 0.18], pole: [1, -0.5, 0.1], fingers: [-0.12, 0.98, -0.12], palm: [-1, 0, -0.1], hand: 'flat' }, a3);
    // 尾巴：平时搭在身后；抖起来像根不服管的旗杆；被揪住就顺着膝盖躺平，只剩尖尖还在挣
    const wag = Math.max(tailK, 0.9 * tailB), sway = Math.sin((t - 1.62) * Math.PI * 2 * 3.4), tx = 0.10 * sway * wag, mix3 = (a, b, k) => a.map((x, i) => lerp(x, b[i], k)), held = a2 * (1 - tailB);
    const REST = [[0.10, 0.09, -0.24], [0.26, 0.07, -0.26], [0.42, 0.07, -0.14], [0.50, 0.08, 0.02]], FLAG = [[0.14, 0.10, -0.24], [0.33, 0.24, -0.22], [0.38 + tx * 0.5, 0.50, -0.16], [0.44 + tx * 1.7, 0.74, -0.12]], LAP = [[0.18, 0.12, -0.20], [0.36, 0.20, -0.02], [0.33, 0.27, 0.24], [0.27, 0.27 + 0.05 * Math.abs(Math.sin(t * 17)) * win(t, 2.2, 2.62, 0.05, 0.1), 0.42]];
    w.tailTo(REST.map((p, i) => mix3(mix3(p, FLAG[i], wag), LAP[i], held)));
    w.ears({ L: ear * 26 * Math.sin(t * 46), R: ear * 24 * Math.sin(t * 46 + 0.9) });
    // 脸：正经 → 憋着 → 认命 → 抬头，笑着；笑一点点没了
    w.mood('平静').expr({ smile: -0.15, brow: 0.2, lid: 0.02 }, 1).expr({ brow: 0.7, wide: 0.4 }, Math.max(lkF, lkT, lkE)).expr({ lid: 0.34, brow: 0.5, smile: -0.4 }, win(t, 2.98, 3.7, 0.18, 0.2)); w.mood('强笑', at(t, 3.62, 3.92) * (1 - 0.65 * at(t, half + 0.1, L.end))).expr({ smile: 0.10, browIn: 0.75, brow: 0.45 }, at(t, half + 0.45, L.end + 0.2)).expr({ blink: Math.max(blink(t, 1.52, 0.13), blink(t, 2.30, 0.12), blink(t, 3.5, 0.28), blink(t, half - 0.06, 0.18), blink(t, 6.62, 0.2)) });
    w.head({ pitch: -20 * up + 7 * sigh, roll: 5 * at(t, L.at + 0.1, L.at + 0.5) * (1 - at(t, half, half + 0.5)) });
    // 取核：手从膝上摸到耳后（不用看），捏下来，拿到面前，摊开
    const T1 = half + 0.02, T2 = T1 + 0.42, T3 = T2 + 0.62, hold = at(t, T2 + 0.06, T3, 'io'); w.arm('R', { space: 'head', p: [1.0, 0.02, -0.34], pole: [1, -0.3, -0.2], fingers: [-0.5, 0.7, -0.4], palm: [-0.9, 0, 0.2], hand: 'pinch2' }, at(t, T1, T2, 'io') * (1 - hold));
    const HP = V(-0.12, 0.62, 0.50), grip = at(t, 6.95, 7.24, 'in'); if (hold > 0) { w.arm('R', { p: HP.clone().add(V(0, -0.012 * hit(t, 7.22, 9), 0)), space: 'world', pole: [1, -1, -0.1], fingers: [0.10, 0.06, 1], palm: [0.05, 1, -0.06], hand: 'palm' }, hold); w.hand('R', 'relax', hold * 0.35); }
    if (grip > 0) w.hand('R', 'fist', grip);
    const off = t > T2 + 0.02; w.he(off ? 'palmR' : 'ear', off ? 1.5 * (1 - at(t, 7.14, 7.22)) : 1); if (hold > 0) w.gaze(w.point('palmR').clone(), at(t, T2 + 0.25, T3 + 0.05), { head: 0.8, chest: 0.2 });
    c.say(w, '悟空');
    const e = w.point('eye').clone(), pl = w.point('palmR').clone(); s.set({ eyes: { from: e, to: e.clone().addScaledVector(w.dir('head'), 3), k: 0 } }); c.fx('a7b_yan', { e: eyesOf(w), r: 0.09, k: 0.4 * (1 - 0.5 * hold) });
    c.key({ dir: [-0.35, 0.8, 0.55], col: 0xf0dcb8, int: lerp(1.5, 1.7, rise) }).fill({ dir: [0.7, 0.2, 0.6], col: 0x5468a8, int: 0.12 }).hemi({ int: 0.10 }).rim({ col: 0x8fb4ff, int: 0.35, dir: [0.8, 0.1, -0.7], p: 3 }).light(3, w.point('head').clone().add(V(-0.45, 0.35, 0.85)), 0xece8f2, 1.7 * (1 - 0.4 * rise), 1.7);
    c.light(0, pl.clone().add(V(0.0, 0.085, -0.02)), ORANGE_LIT, 0.032 * hold * (1 - 0.6 * grip), 0.36).light(2, [0.55, 1.45, -0.75], 0x8fb4ff, 5, 2.0);
    cv(c, mixCam({ p: [0.10, 0.86, 3.35], l: [0.02, 0.555, 0], fov: 22.5 }, { p: [-0.04, 2.70, 1.95], l: [-0.02, 0.42, 0.40], fov: 31 }, rise)); c.clip(0.05, 400); c.shadow([0, 0.5, 0], lerp(1.4, 2.6, rise)); c.focus(rise > 0.5 ? pl : e, 0.3);
    c.fx('motes', { pos: [0, 1.2, 0], area: [3, 1.5, 3], n: 110, colors: [0xd8c090, 0x8a80a0, 0x303a60], int: 0.3, size: [0.003, 0.008] });
  },
  '7-6': LL(h, '7-6'),
  '7-7': LL(h, '7-7'),
};
