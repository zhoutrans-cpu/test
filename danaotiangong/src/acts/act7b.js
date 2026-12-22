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
    if (low > 0) { for (const h of 'LR') { w.arm(h, { space: 'mid', p: [0.20, -0.27, 0.66], pole: [1, -0.7, -0.2], fingers: [-0.40, 0.10, 0.9], palm: [-0.22, 0.95, 0.22], hand: 'palm' }, low); w.hand(h, 'relax', 0.7 * at(t, 10.45, 11.2)); } }
    const palms = low > 0 ? w.point('palmL').clone().add(w.point('palmR')).multiplyScalar(0.5) : null, ha = at(t, 8.95, 9.55), warm = low * lit;
    if (palms) { w.gaze(palms, ha); w.head({ pitch: 8 * ha - 3 * at(t, 10.0, 10.5), roll: 4 * at(t, 10.0, 10.6) }).expr({ brow: 0.35, browIn: 0.35, lid: 0.10 }, ha).expr({ smile: 0.62, squint: 0.25 }, at(t, 9.95, 10.5)).crescent(0.34 * at(t, 9.95, 10.55)); to = T.clone().lerp(palms, ha); }
    const e = w.point('eye').clone();
    s.set({ eyes: { from: e, to, k: lit, power: sh === 0 ? 2.6 : 1.1, gap: 0.12, spread: sh ? 0.15 : 0.24, beam: sh === 1 ? 0.03 : 0, len: 6, fall: 1, w0: 0.03 } });
    c.fx('a7b_yan', { e: eyesOf(w), r: 0.10, k: 0.8 * lit * (1 - 0.6 * ha) });
    // —— 光：掌心是暗金的地，人身上一圈冷边；暖的只有他看着的地方
    w.u('uEye', 0.30 * lit).tail({ lift: -34, curl: 150, side: 40 }, up); // 尾巴搭着，别竖成一根棍
    c.key({ dir: [0.35, 0.55, sh === 1 ? 0.8 : -0.5], col: 0xd8a45c, int: sh === 1 ? 0.30 : 0.42 }).fill({ dir: [F.x, 0.05, F.z + 0.6], col: 0x5a70b0, int: 0.10 }).hemi({ int: 0.10 }).rim({ col: 0x9cc0ff, int: sh === 1 ? 2.0 : 1.8, dir: [0.85, -0.05, -0.6], p: 2.6 });
    const hd = w.point('head').clone(); c.light(2, hd.clone().addScaledVector(F, -1.3).addScaledVector(R, 0.9).add(V(0, 0.9, 0)), 0x8fb4ff, sh === 1 ? 3.4 : 2.6, 2.3); // 背后高处一盏冷光，勾头发和肩
    if (sh !== 1) c.light(3, hd.clone().addScaledVector(F, 1.0).addScaledVector(R, 0.95).add(V(0, 0.35, 0)), 0xe6e6f4, sh ? 2.5 : 3.2, 2.6); // 正面侧上方一点月色，脸才有肉色
    if (sh === 0) c.light(0, G.clone().setY(0.22), ORANGE_LIT, 0.16 * lit * at(t, 2.4, 2.7), 2); else if (palms) for (const [i, h] of [[0, 'L'], [1, 'R']]) c.light(i, w.point('palm' + h).clone().add(V(0, 0.075, 0)).addScaledVector(F, 0.01), ORANGE, 0.034 * warm, 0.32); // 两粒贴着手心的小灯：够照亮手，够不着脸
    c.fx('motes', { pos: [S.x + F.x * 1.2, 1.2, 0.5], area: [4, 2, 4], n: 150, colors: [0x9ab0e0, 0x6a7ab0, 0x303a60], int: 0.35, size: [0.004, 0.010] });
    // —— 机位
    if (sh === 0) { const q = at(t, 0.8, 3.2); cv(c, mixCam({ p: S.clone().addScaledVector(F, 3.1).addScaledVector(R, -1.35).setY(1.05), l: S.clone().addScaledVector(F, 0.25).addScaledVector(R, -0.12).setY(0.46), fov: 25 }, { p: S.clone().addScaledVector(F, 2.95).addScaledVector(R, -1.25).setY(1.18), l: S.clone().addScaledVector(F, 0.35).addScaledVector(R, -0.15).setY(0.36), fov: 25 }, q)); c.focus(w.point('head'), 0.25); }
    else if (sh === 1) { const q = at(t, 5.2, 7.4); cv(c, mixCam({ p: S.clone().addScaledVector(F, -5.3).addScaledVector(R, -0.55).setY(0.95), l: S.clone().addScaledVector(F, 3).setY(1.72), fov: 27 }, { p: S.clone().addScaledVector(F, -4.7).addScaledVector(R, -0.5).setY(1.0), l: S.clone().addScaledVector(F, 3).setY(1.75), fov: 26 }, q)); }
    else { const q = at(t, 7.6, 10.6); cv(c, mixCam({ p: S.clone().addScaledVector(F, 2.15).addScaledVector(R, -0.85).setY(1.42), l: S.clone().addScaledVector(R, -0.04).setY(1.27), fov: 21 }, { p: S.clone().addScaledVector(F, 1.95).addScaledVector(R, -0.66).setY(1.66), l: S.clone().addScaledVector(F, 0.08).addScaledVector(R, -0.02).setY(1.12), fov: 23 }, q)); c.focus(w.point('eye'), 0.4); }
    c.hand(0.004, 0.4); c.clip(0.1, 400); c.shadow(S.clone().add(V(0, 0.8, 0)), 2.2); c.fadeIn(0.18);
  },
  '7-4': LL(z, '7-4'),
  '7-5': LL(z, '7-5'),
  '7-6': LL(h, '7-6'),
  '7-7': LL(h, '7-7'),
};
