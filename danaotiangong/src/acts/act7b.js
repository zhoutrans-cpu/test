// 第七幕（下）　没主的灯：7-3 至 7-7。几乎没有音乐，每一次停顿都是台词。机位少、动得慢、动得有理由
import * as THREE from 'three';
import { V, at, kf, hit, win, lerp, clamp, smooth, wob } from '../lib/util.js';
import { defineFx } from '../engine/registry.js';
import { fx, mesh } from '../engine/mat.js';
import { PALM } from '../sets/zhangxin.js';
import '../fx/index.js';
import '../cast/wukong.js';
import '../cast/foshou.js';
import '../cast/rulai.js';
import { wk, kid, idle, blink, cv, mixCam, bareHands, giggle, ORANGE, ORANGE_LIT } from './common.js';
import '../sets/huaguo.js';
import { WX, huaCam } from '../sets/kit/wuxingshan.js';
import '../cast/xiaohou.js';
import '../cast/pangma.js';

const wu = (c, id) => bareHands(wk(c, id));
const yawTo = (a, b) => (Math.atan2(b.x - a.x, b.z - a.z) * 180) / Math.PI;

/** 眼里的光朝镜头漏出来的那一小团：光从眼睛来，要看得见是从哪儿来。{ e:[左眼,右眼], r 米, k } 被手挡住就看不见（开着深度测试） */
defineFx('a7b_yan', () => {
  const m = fx({ fog: 0, uniforms: { uB: { value: 0 }, uR: { value: 0.1 } }, vdecl: 'uniform float uR;', vs: 'vec3 c0=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz; vec3 v=normalize(cameraPosition-c0); c0+=v*.030; vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), u1=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); p=(c0-(instanceMatrix*vec4(0.,0.,0.,1.)).xyz)+(rt*position.x*1.25+u1*position.y)*uR;', decl: 'uniform float uB;', fs: 'float r=length(vUv-.5)*2.; col=(vec3(1.,.36,.10)*exp(-r*r*26.)*.9+vec3(1.,.21,.05)*(exp(-r*6.)*.5+exp(-r*2.6)*.07))*uB*(1.-smoothstep(.6,1.,r)); a=1.;' });
  const o = mesh(new THREE.PlaneGeometry(2, 2), m, { count: 2, cast: false, receive: false, cull: false, order: 8 }), M = new THREE.Matrix4();
  return { root: o, set({ e, r = 0.1, k = 1 }) { for (let i = 0; i < 2; i++) o.setMatrixAt(i, M.makeTranslation(e[i].x, e[i].y, e[i].z)); o.instanceMatrix.needsUpdate = true; m.uniforms.uB.value = k; m.uniforms.uR.value = r; o.visible = k > 0.003; } };
});
/** 只投影、不现身的一块板，中间开几道缝：主光从缝里漏过去，就是落在脸上的“一线”。{ at 板心, dir 朝光的方向, n 几道, w 每道宽(米), gap 间距 } */
defineFx('a7b_feng', () => {
  const m = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }), root = new THREE.Group(), bars = [...Array(8)].map(() => { const b = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); b.castShadow = true; b.userData.lod = false; b.userData.keep = true; b.frustumCulled = false; root.add(b); return b; }), up = V(0, 1, 0), M = new THREE.Matrix4();
  return { root, set({ at, dir, n = 1, w = 0.03, gap = 0.3, tilt = 0, size = 7 }) { root.position.copy(at); M.lookAt(V(dir[0], dir[1], dir[2]), V(), up); root.quaternion.setFromRotationMatrix(M); root.rotateZ(tilt); // 板的两边铺满，缝在当中一字排开
    const E = [-size]; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * gap; E.push(x - w / 2, x + w / 2); } E.push(size); bars.forEach((b, i) => { const a = E[i * 2], z = E[i * 2 + 1]; b.visible = i <= n && z > a; if (b.visible) { b.position.x = (a + z) / 2; b.scale.set(z - a, size * 2, 1); } }); } };
});
const eyesOf = (w) => [w.point('eyeL').clone(), w.point('eyeR').clone()];

/** 7-6 末段：五根手指当着观众的面化成五行山。k 0..1；他坐在掌心，两点眼光从指缝间一直看得见，最后并成一盏灯 */
function huaShan(c, k) {
  c.set('huaguo', { mode: 'frost', twig: 0, orb: false, key: false, near: false, air: 1.0 });
  const h = c.actor('wuxingshan').stand(), pp = h.point('palm').clone(), w = wu(c).scale(PALM.manFor(WX.S)).at(pp.clone().add(V(0, -0.8, 0))).face(-2).pose('sit').gaze([-1, 0, 8]), y = clamp((k - 0.70) / 0.25);
  h.hua(k, { eyes: eyesOf(w), moss: 0.5, pines: 0.6 }); if (k > 0.68) w.root.visible = false; c.fx('wuxing_yun', { k: 0.3 * y, fall: 0.45 * y, amb: 0.55 }); c.fx('motes', { pos: [pp.x, pp.y + 20, pp.z + 60], area: [260, 120, 150], n: 420, colors: [0x9fb4d0, 0x6f86a8, 0x3a4a66], int: 0.42, size: [0.35, 1.1] });
  cv(c, huaCam(h, k)); c.clip(4, 3500); c.fog({ dens: 0.00045 }); c.shadow([30, 120, -215], 130); c.key({ dir: [-0.62, 0.62, 0.45], col: 0xa8c0e4, int: 2.1 }).fill({ dir: [0.6, 0.3, 0.7], col: 0x4f86b8, int: 0.75 }).hemi({ int: 0.5 }).rim({ col: 0x9cc0f0, int: 0.6, dir: [0.2, 0.9, -0.5], p: 2.6 }); c.post({ exposure: 1.25 });
}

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
    const hop = t > 3.0 && t < 3.46 ? 0.20 * Math.sin(((t - 3.0) / 0.46) * Math.PI) : 0, FP = S.clone().addScaledVector(F, sh === 0 ? 0.42 : 0.04), GD = s.GY(FP.x, FP.z) - 0.045, w = wu(c).at(S.x, land + hop + GD, S.z).floor(GD).face(front + (sh === 0 ? 14 : side(-0.12) * 0.75) + back * 168);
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
    if (cov > 0) for (const h of 'LR') { w.arm(h, { space: 'head', p: [0.52 + 0.10 * part, -0.66, 1.00 + 0.10 * part], pole: sh === 1 ? [1, 0.15, -0.1] : [1, -0.9, 0.2], fingers: [-0.34 + 0.30 * part, 0.94, 0], palm: [-0.1, -0.05, -1], hand: 'flat' }, cov); }
    if (low > 0) {
      // 捂着 → 摊在胸前：两头的手位各摆一次量出来，中间在世界里走一条往前鼓的弧线，手不甩出去。
      // 走世界坐标之前先摆一次 chest：量终点用的 mid 会一直盖住世界目标，不清掉手就直接跳到终点
      for (const h of 'LR') {
        const o = h === 'L' ? -1 : 1, I = R.clone().multiplyScalar(-o), P0 = w.point('hand' + h).clone(); w.arm(h, { space: 'mid', p: [0.19, -0.02, 0.56], pole: [1, -0.7, -0.2], fingers: [-0.40, 0.10, 0.9], palm: [-0.22, 0.95, 0.22], hand: 'palm' }, 1); const P1 = w.point('hand' + h).clone();
        if (low < 1) { const mixV = (a, b) => V(...a).lerp(V(...b), low).normalize().toArray(); const G2 = P0.lerp(P1, low).addScaledVector(F, 0.10 * Math.sin(low * Math.PI)).addScaledVector(I, -0.05 * Math.sin(low * Math.PI)), X = G2.clone(); w.arm(h, { space: 'chest', p: [0.2, 0, 0.6] }, 1); for (let i = 0; i < 3; i++) { if (i) X.add(G2).sub(w.point('hand' + h)); w.arm(h, { space: 'world', p: X.clone(), pole: [1, -0.7, -0.2], fingers: mixV([-0.1, 0.94, 0], [-0.40, 0.10, 0.9]), palm: mixV([-0.1, -0.05, -1], [-0.22, 0.95, 0.22]), hand: 'palm' }, 1); } }
        w.hand(h, 'relax', 0.7 * at(t, 10.45, 11.2));
      }
    }
    const palms = low > 0 ? w.point('palmL').clone().add(w.point('palmR')).multiplyScalar(0.5) : null, ha = at(t, 8.95, 9.55), warm = low * lit;
    if (palms) { w.gaze(palms, ha); w.head({ pitch: 8 * ha - 3 * at(t, 10.0, 10.5), roll: 4 * at(t, 10.0, 10.6) }).expr({ brow: 0.35, browIn: 0.35, lid: 0.10 }, ha).expr({ smile: 0.62, squint: 0.25 }, at(t, 9.95, 10.5)).crescent(0.34 * at(t, 9.95, 10.55)); to = T.clone().lerp(palms, ha); }
    const e = w.point('eye').clone();
    s.set({ eyes: { from: e, to, k: lit, power: sh === 0 ? 2.6 : 1.1, gap: 0.12, spread: sh ? 0.15 : 0.24, beam: sh === 1 ? 0.03 : 0, len: 6, fall: 1, w0: 0.03 } });
    c.fx('a7b_yan', { e: eyesOf(w), r: 0.10, k: 0.8 * lit * (1 - 0.6 * ha) });
    // —— 光：掌心是暗金的地，人身上一圈冷边；暖的只有他看着的地方
    w.u('uEye', 0.30 * lit).tail({ lift: -34, curl: 150, side: 40 }, up); // 尾巴搭着，别竖成一根棍
    c.key({ dir: sh === 0 ? [0.75, 0.62, -0.05] : [0.35, 0.55, sh === 1 ? 0.8 : -0.5], col: 0xd8a45c, int: sh === 1 ? 0.34 : sh ? 0.85 : 0.62 }).fill({ dir: [F.x, 0.05, F.z + 0.6], col: 0x5a70b0, int: 0.10 }).hemi({ int: 0.10 }).rim({ col: 0x9cc0ff, int: sh === 1 ? 1.5 : 0.25, dir: [0.85, -0.05, -0.6], p: 2.6 });
    const hd = w.point('head').clone(); c.light(2, hd.clone().addScaledVector(F, -1.3).addScaledVector(R, 0.9).add(V(0, 0.9, 0)), 0x8fb4ff, sh === 1 ? 8 : 5, 2.0); // 背后高处一盏冷光，勾头发和肩
    if (sh !== 1) c.light(3, hd.clone().addScaledVector(F, 1.0).addScaledVector(R, 0.95).add(V(0, 0.35, 0)), 0xf0eaf0, sh ? 4.4 : 2.8, 2.6); // 正面侧上方一点月色，脸才有肉色
    if (sh === 0) c.light(0, G.clone().setY(0.22), ORANGE_LIT, 0.16 * lit * at(t, 2.4, 2.7), 2); else if (palms) for (const [i, h] of [[0, 'L'], [1, 'R']]) c.light(i, w.point('palm' + h).clone().add(V(0, 0.075, 0)).addScaledVector(F, 0.01), 0xffb48a, 0.085 * warm, 0.32); // 两粒贴着手心的小灯：够照亮手，够不着脸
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
      const D = Math.exp(kf(q, [[0, Math.log(5.2)], [1, Math.log(172)]])), k = Math.log(D / 5.2) / Math.log(172 / 5.2), el = lerp(11, 17, smooth(k * 1.5)) - 3 * smooth(k * 2 - 1), up = D * lerp(0.115, 0.215, smooth(k * 1.6)), a = el * Math.PI / 180, az = lerp(0.12, 0.0, k), push = t >= B ? at(t, B - 0.6, C + 1.2) : 0, D2 = D * (1 - 0.10 * push);
      c.cam([pp.x + D2 * Math.sin(az) * Math.cos(a), pp.y + 1 + D2 * Math.sin(a), pp.z + D2 * Math.cos(az) * Math.cos(a)], [pp.x + lerp(0, 34, smooth(k * 1.6 - 0.6)), pp.y + 1 + up, pp.z], lerp(34, 38, k)); c.clip(lerp(0.3, 3, k), 3000);
      c.fog({ col: 0x020308, dens: lerp(0.0022, 0.0009, k), max: 0.9 }); c.key({ dir: [0.55, 0.62, -0.45], col: 0xe0b070, int: 1.35 }).fill({ dir: [-0.5, 0.3, 0.8], col: 0x4a5c9a, int: 0.34 }).rim({ col: 0x8fb4ff, int: 0.45, dir: [-0.6, 0.4, -0.7], p: 3 }); c.shadow(V(0, 0, 0), 110);
      c.light(0, e.clone().add(V(0, 0.9, 1.0)), ORANGE, 10 * far, 26).light(2, e.clone().add(V(1.6, 1.6, -1.6)), 0xa8c0ff, 16 * (1 - far), 6).light(3, e.clone().add(V(-1.2, 0.6, 2.2)), 0xe8dccc, 5 * (1 - far), 5);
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
    s.set({ eyes: { from: e, to: aim, k: 1, power: 0.10, gap: 0.115, spread: 0.035, beam: (t < C ? 0.5 : 0) * out * strain, len: 2.5 * lerp(0.35, 1, out) * strain, fall: 2.4, w0: 0.030, start: 0.05 } }); c.fx('a7b_yan', { e: eyesOf(w), r: 0.10, k: 0.42 + 0.3 * out });
    // 星光从左上来，照着半张脸；右后一圈冷边；右半边画面留给黑
    c.key({ dir: RU.clone().sub(S).normalize().add(V(0, 0.15, 0)).toArray(), col: 0xf4e2c4, int: 1.9 }).fill({ dir: [-v.x - r.x, 0.1, -v.z - r.z], col: 0x5a70b0, int: 0.16 }).hemi({ int: 0.12 }).rim({ col: 0x8fb4ff, int: 0.8, dir: [0.9, 0.1, -0.6], p: 2.6 });
    c.light(3, w.point('head').clone().addScaledVector(v, -1.0).addScaledVector(r, 0.45 - 0.9 * (1 - home)).add(V(0, 0.35, 0)), 0xe8e6f0, 1.5, 2.6); // 脸上一点没有颜色的光，不然红脸配红眼就糊了
    c.light(2, w.point('head').clone().addScaledVector(v, 1.1).addScaledVector(r, 0.6).add(V(0, 0.7, 0)), 0x8fb4ff, 4.5, 2.4);
    const q = t < C ? at(t, A, B + 1, 'io') : at(t, C, c.dur + 0.5, 'io'), P0 = S.clone().addScaledVector(v, -2.7).addScaledVector(r, 0.35), Lk = S.clone().addScaledVector(r, 0.42);
    cv(c, t < C ? mixCam({ p: P0.clone().setY(1.12), l: Lk.clone().setY(1.27), fov: 22 }, { p: P0.clone().addScaledVector(v, -0.75).addScaledVector(r, 0.22).setY(1.12), l: Lk.clone().addScaledVector(r, 0.30).setY(1.20), fov: 22 }, at(t, go - 0.1, B, 'io')) : mixCam({ p: P0.clone().addScaledVector(v, 0.35).setY(1.14), l: Lk.clone().addScaledVector(r, -0.78).setY(1.28), fov: 21 }, { p: P0.clone().addScaledVector(v, 0.45).setY(1.14), l: Lk.clone().addScaledVector(r, -0.76).setY(1.27), fov: 21 }, q));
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
    w.mood('平静').expr({ smile: -0.15, brow: 0.2, lid: 0.02 }, 1).expr({ brow: 0.7, wide: 0.4 }, Math.max(lkF, lkT, lkE)).expr({ lid: 0.34, brow: 0.5, smile: -0.4 }, win(t, 2.98, 3.7, 0.18, 0.2)); w.mood('强笑', at(t, 3.62, 3.92) * (1 - 0.92 * at(t, half - 0.15, half + 0.40))).expr({ smile: 0.10, browIn: 0.75, brow: 0.45 }, at(t, half + 0.45, L.end + 0.2)).expr({ blink: Math.max(blink(t, 1.52, 0.13), blink(t, 2.30, 0.12), blink(t, 3.5, 0.28), blink(t, half - 0.06, 0.18), blink(t, 6.62, 0.2)) });
    w.head({ pitch: -20 * up + 7 * sigh, roll: 5 * at(t, L.at + 0.1, L.at + 0.5) * (1 - at(t, half, half + 0.5)) });
    // 取核：手从膝上摸到耳后（不用看），捏下来，拿到面前，摊开
    const T1 = half + 0.02, T2 = T1 + 0.42, T3 = T2 + 0.62, hold = at(t, T2 + 0.06, T3, 'io'); w.arm('R', { space: 'head', p: [1.0, 0.02, -0.34], pole: [1, -0.3, -0.2], fingers: [-0.5, 0.7, -0.4], palm: [-0.9, 0, 0.2], hand: 'pinch2' }, at(t, T1, T2, 'io') * (1 - hold));
    const HP = V(-0.12, 0.62, 0.50), grip = at(t, 6.95, 7.24, 'in'); if (hold > 0) { w.arm('R', { p: HP.clone().add(V(0, -0.012 * hit(t, 7.22, 9), 0)), space: 'world', pole: [1, -1, -0.1], fingers: [0.10, 0.06, 1], palm: [0.05, 1, -0.06], hand: 'palm' }, hold); w.hand('R', 'relax', hold * 0.35); }
    if (grip > 0) w.hand('R', 'fist', grip);
    const off = t > T2 + 0.02; w.he(off ? 'palmR' : 'ear', off ? 1.5 * (1 - at(t, 7.14, 7.22)) : 1); if (hold > 0) w.gaze(w.point('palmR').clone(), at(t, T2 + 0.25, T3 + 0.05), { head: 0.8, chest: 0.2 });
    c.say(w, '悟空');
    const e = w.point('eye').clone(), pl = w.point('palmR').clone(); s.set({ eyes: { from: e, to: e.clone().addScaledVector(w.dir('head'), 3), k: 0 } }); c.fx('a7b_yan', { e: eyesOf(w), r: 0.09, k: 0.4 * (1 - 0.5 * hold) });
    c.key({ dir: [-0.35, 0.8, 0.55], col: 0xf0dcb8, int: lerp(2.0, 1.9, rise) }).fill({ dir: [0.7, 0.2, 0.6], col: 0x5468a8, int: 0.12 }).hemi({ int: 0.10 }).rim({ col: 0x8fb4ff, int: 0.35, dir: [0.8, 0.1, -0.7], p: 3 }).light(3, w.point('head').clone().add(V(-0.45, 0.35, 0.85)), 0xece8f2, 1.7 * (1 - 0.1 * rise), 1.7);
    c.light(0, pl.clone().add(V(0.0, 0.085, -0.02)), 0xffb48a, 0.07 * hold * (1 - 0.6 * grip), 0.36).light(2, [0.55, 1.45, -0.75], 0x8fb4ff, 5, 2.0);
    cv(c, mixCam({ p: [0.10, 0.86, 3.35], l: [0.02, 0.555, 0], fov: 22.5 }, { p: [-0.04, 2.55, 2.10], l: [-0.02, 0.52, 0.30], fov: 33 }, rise)); c.clip(0.05, 400); c.shadow([0, 0.5, 0], lerp(1.4, 2.6, rise)); c.focus(rise > 0.5 ? pl : e, 0.3);
    c.fx('motes', { pos: [0, 1.2, 0], area: [3, 1.5, 3], n: 110, colors: [0xd8c090, 0x8a80a0, 0x303a60], int: 0.3, size: [0.003, 0.008] });
  },
  // 7-6　整部片子为这四句话存在。13 秒，一个机位，竖着的两个人，当中一臂的黑；最后随影子降到小猴脸上
  //  0–0.9      雪地，马的光很弱。小猴仰着头，脸上有一片很淡的暖。上头，指尖边上探出一张脸                 小猴
  //  0.9–2.7    “大王？”停。“在。”                                                                  两张脸
  //  4.3–5.8    “灯，”咽了一下，“是我吃的。”说完眼睛就躲开了，光跟着晃开，小猴脸上一暗。过一会儿，又移回来       光
  //  7.0–8.4    小猴想了想（歪头，舌头抿了抿），“甜吗？”往前凑了半步，是真想知道                        小猴
  //  8.4–10     悟空愣住，眼睛一眨不眨。停。嘴角先动，“甜。”                                       悟空
  //  10.8–11.1  五根手指开始合拢
  //  11.1–13.65 切到远处看：整只手托着他，五指拢成一盏灯笼，从指尖往掌根化成山岩，长松长苔，两点眼光并成一盏灯（huaShan）
  //  13.65–     切回小猴的脸。暖色从额头滑到鼻子，滑到下巴。他往前探，没留住
  '7-6': (t, u, c) => {
    const [a0, a1, a2, a3, a4] = [0, 1, 2, 3, 4].map((i) => c.line(i)), cl = a4.end + 0.32, H0 = cl + 0.44, H1 = c.dur - 1.15; if (t >= H0 && t < H1) return huaShan(c, (t - H0) / (H1 - H0)); const face = t >= H1; if (face) t += cl + 1.05 - H1; // 从山上切回来，直接落在他脸上：暖色从额头往下退
    const shut = at(t, cl, cl + 1.25, 'inOut'), dn = face ? 1 : at(t, cl + 0.86, cl + 1.68, 'io');
    const s = c.set('huaguo', { mode: 'frost', moteAt: [0, 2, 2] }), KP = V(-0.34, s.height(-0.34, 0.45), 0.45), g = KP.y;
    // —— 小猴
    const step = at(t, a3.at - 0.32, a3.at + 0.10), lean = at(t, cl + 1.05, cl + 1.95, 'io'), x = kid(c).at(KP.x + 0.05 * step, g, KP.z).face([1.6, 0, 1.9]).pose('houLookup').alive({ blink: 0 }).mood('盼').mood('好奇', at(t, a2.end + 1.1, a3.at)); idle(x, t, 0.6);
    // —— 指尖。掌从画外右上伸进来，只看得见两三根手指。合拢时托着他的中指不动，别的手指一根接一根从他四周立起来，像拢着
    const cu = (d, a = [6, 9, 6], b = [58, 26, 18]) => { const k = at(t, cl + d, cl + d + 0.95, 'io'); return a.map((v, i) => lerp(v, b[i], k)); };
    const E = V(0.24, g + 1.36, 0.80), h = c.actor('foshou').scale(8).pose('flat').pose('relax', 0.35).pose5({ pinky: cu(0), ring: cu(0.16), index: cu(0.34), thumb: cu(0.50, [6, 6, 6], [26, 22, 26]) }).aim([-1, -0.10, 0.10], [0.04, 1, 0.12]).rock(at(t, cl + 0.2, cl + 2.2)).fade(1); h.at(0, 0, 0); const o = h.point('tip2').clone(); h.at(V(0.64 + 0.8 * dn, g + 0.99 + 1.8 * dn, 0.42 - 0.8 * dn).sub(o)); const T2 = h.point('tip2').clone();
    if (t > cl - 0.1) { // 挡风那样从旁边拢过来的几根手指，手背朝着我们，他的眼光从指缝里漏出来
      const k = at(t, cl - 0.12, cl + 0.80, 'io'), h2 = c.actor('foshou', '拢').scale(5).pose('relax', 0.9).pose('cup', 0.22 * k).aim([-0.97, 0.22, 0.10], [-0.10, 0.02, -1]).rock(at(t, cl + 0.2, cl + 2.2)).fade(1); h2.at(0, 0, 0); const o2 = h2.point('tip2').clone(); h2.at(V(0.05 + 2.1 * (1 - k) + 0.8 * dn, g + 1.42 + 0.15 * (1 - k) + 1.8 * dn, 0.92 - 0.8 * dn).sub(o2)); }
    const away = win(t, a2.end + 0.10, a2.end + 1.35, 0.32, 0.45), KE = V(KP.x + 0.1, g + 0.66, KP.z + 1.5), AW = V(1.7, g + 0.5, 2.6);
    const w = wu(c).scale(1.12).at(T2.x + 0.6, T2.y + 0.3, T2.z).face([-4, 0, 3.4]).pose('prone').gaze(KE).gaze(AW, away, { head: 0.55, chest: 0 }); w.alive({ blink: 0 }).head({ yaw: 6, pitch: -20 + 5 * win(t, a4.at - 0.05, a4.end + 0.2, 0.15, 0.4), roll: 7 * away });
    for (let i = 0; i < 2; i++) w.at(w.w.p.clone().add(E.clone().add(V(0.8 * dn, 1.8 * dn, -0.8 * dn)).sub(w.point('eye'))));
    const still = win(t, a3.end + 0.05, a4.at, 0.1, 0.2); w.head({ yaw: 1.2 * (1 - still) * wob(t * 0.5, 2), roll: 1.0 * (1 - still) * wob(t * 0.4, 5) }); // 趴着，不能用 idle（它会改胯的高低）
    w.mood('心疼', 0.45).expr({ brow: 0.55, browIn: 0.85, lid: 0.04 }, 0.9).expr({ wide: 0.5, brow: 0.9 }, 0.8 * win(t, a3.at + 0.3, a4.at + 0.1, 0.15, 0.4)).expr({ smile: 0.6, browIn: 0.5 }, at(t, a4.at - 0.35, a4.at + 0.25)).expr({ blink: Math.max(blink(t, 1.75, 0.18), blink(t, a2.at + 0.45, 0.22), blink(t, a2.end + 0.12, 0.3), blink(t, a4.at - 0.42, 0.2)) });
    const hk = E.clone().add(V(-0.20 + 0.8 * dn, -0.62 + 1.8 * dn, 0.02 - 0.8 * dn)); w.arm('L', { p: hk, space: 'world', pole: [0.4, 0, 1], fingers: [-0.45, -1, 0], palm: [-0.6, 0.15, 0.8], hand: 'relax' }, 1); // 垂下来的那只手：够不着
    const ek = w.point('eye').clone();
    x.gaze(ek.clone().lerp(V(KP.x + 0.55, g + lerp(1.45, 1.75, dn), KP.z + 1.3), lerp(0.55, 1, dn))).head({ roll: -9 * win(t, a2.end + 1.2, a3.at + 0.1, 0.35, 0.3) + 5 * at(t, a3.at, a3.at + 0.3) }).lean([10 * step + 12 * lean, 0, 0]).expr({ blink: Math.max(blink(t, 0.45, 0.18), blink(t, a1.end + 0.3, 0.2), blink(t, a2.end + 0.55, 0.22), blink(t, a2.end + 1.25, 0.18), blink(t, a4.end + 0.2, 0.22)) }).expr({ wide: 0.6, brow: 0.7 }, at(t, a3.at - 0.2, a3.at + 0.1) * (1 - 0.5 * lean));
    x.expr({ browIn: 0.7, brow: 0.35 }, 0.85);
    const ex = x.point('eye').clone(), sh = x.point('armR').clone(), rd = hk.clone().sub(sh).normalize(), reach = at(t, cl + 1.0, cl + 1.7); x.arm('R', { p: sh.clone().addScaledVector(rd, 0.30).add(V(0.10, -0.12, 0.10)), space: 'world', pole: [0, -1, 0.5], fingers: [rd.x, rd.y, rd.z], palm: [0.5, 0.2, 0.8], hand: 'relax' }, 0.9 * reach);
    c.actor('pangma').at(1.05, s.height(1.05, -1.1), -1.1).face(-60).pose('side').mood('疲倦').pulse(t, 0.30, 0.6, 12).lamp(c, 0, 0.55);
    // —— 光。小猴脸上唯一的暖，是他眼里来的：他看哪儿，暖就在哪儿。合拢时这点暖从额头往下退，过了鼻子，过了下巴，没了
    const f = V(ek.x - ex.x, ek.y - ex.y, 0.9).normalize(), sl = at(t, cl + 1.10, cl + 2.05, 'io'), warm = (1 - 0.80 * away) * (1 - at(t, cl + 1.85, cl + 2.15)), dist = lerp(0.62, 0.30, sl);
    c.light(1, ex.clone().addScaledVector(f, lerp(0.40, 0.17, sl)).add(V(0.45 * away, -0.02 - 0.24 * sl, 0.06)), ORANGE_LIT, lerp(0.30, 0.05, sl) * warm, dist + 0.25 * (1 - sl));
    c.fx('wuxing_guang', { a: ek.clone().addScaledVector(V(ex.x - ek.x, ex.y - ek.y, ex.z - ek.z).normalize(), 0.10), b: ex.clone().lerp(V(0.7, g + 0.25, 1.2), away).add(V(0, -0.10, 0)), w0: 0.06, w1: 0.46, k: 0.034 * (1 - 0.4 * away) * (1 - at(t, cl + 0.2, cl + 1.2)) });
    c.fx('a7b_yan', { e: eyesOf(w), r: 0.11, k: 0.55 * (1 - at(t, cl + 0.9, cl + 1.6)) });
    c.light(2, ek.clone().add(V(-0.50, 0.30, 0.95)), 0xdfe4f4, 3.6 * (1 - 0.85 * at(t, cl + 0.05, cl + 0.55)) * (1 - dn), 2.0).light(3, ex.clone().add(V(-0.75, 0.5, 0.75)), 0x9cbcf0, 0.55, 1.9);
    c.key({ dir: [0.45, 0.62, -0.62], col: 0x9cc0f0, int: 0.75 }).fill({ int: 0.16 }).hemi({ int: 0.13 }).rim({ int: 0.7, dir: [0.5, 0.6, -0.6] }); c.post({ exposure: 1.25 });
    const q = at(t, 0, cl, 'lin'), A = { p: [-0.10, g + 0.84, lerp(6.5, 6.15, q)], l: [-0.04, g + 1.005, 0.5], fov: 14.2 }, B = { p: [ex.x + 0.62, ex.y - 0.02, ex.z + 1.38], l: [ex.x + 0.10, ex.y - 0.01, ex.z], fov: 21 }; cv(c, mixCam(A, B, dn)); c.hand(0.004, 0.35); c.clip(lerp(lerp(4.9, 3.8, at(t, cl - 0.3, cl)), 0.08, smooth(dn * 4)), 900); c.shadow([0, g + 1.1, 0.4], lerp(2.4, 1.0, dn)); c.focus(ex, 0.05 + 0.15 * dn);
    c.say(x, '小猴'); c.say(w, '悟空'); if (face) w.root.visible = h.root.visible = false;
  },
  // 7-7　全片最重要的一格。11.5 秒，三段：脸上一线 → 山上一道两道五道 → 全貌，就是第一个画面
  //  0–1.2      几乎全黑。马的光闪了两下，要灭                                          马
  //  1.25       一线橘红落在小猴脸颊上，磬                                              那一线
  //  1.7–2.9    他抬手去摸。光落在手背上，手心接不着；顺着光抬起头，眼睛亮了                手，然后眼睛
  //  2.95–4.6   山上：一道、两道、五道光柱落下来。照到哪儿哪儿化：霜成了汽，瀑布“咔”，枝头冒绿    光柱脚下
  //  4.6–5.7    黑里一条亮缝，一粒灯 —— 0-1 的构图；往后退，缝是指缝，山是手
  //  5.7–8.7    全貌，一动不动三秒。灯亮稳的那一下（5.8）一圈泥金石缝从山后荡开，扫过全天，隐去
  //  8.0–9.5    灯抖起来，三四下，越憋越快，收住（同 0-1）
  //  8.9–11.5   小猴的侧脸从左下角升进来，看了一会儿，歪头。“他在笑。”笃定                    灯，然后他的脸
  '7-7': (t, u, c) => {
    const L = c.line(0), C1 = 2.95, C2 = 4.6, T0 = 1.25;
    if (t < C1) {
      const s = c.set('huaguo', { mode: 'lamp', lamp: 0, thaw: 0.001, orb: false, twig: 0, key: false }), g = s.height(0, 0.4), up = at(t, 2.15, 2.75, 'io'), touch = at(t, 1.62, 2.08, 'io'), on = at(t, T0, T0 + 0.10), x = kid(c).at(0, g, 0.4).face([0.9, 0, 3]).pose('houLookup').mood('怕', 0.7).alive({ blink: 0 }).mood('盼', at(t, 1.9, 2.5)).u('uFrost', 0.5 * (1 - at(t, 2.2, 3.4))); idle(x, t, 0.5);
      const e0 = V(0.06, g + 0.66, 0.6), dir = [0.30, 0.12, 0.92]; x.gaze([0.8, g + 0.55, 3], 1).gaze([3.5, g + 4.2, 4.0], up).expr({ blink: Math.max(blink(t, 0.6, 0.2), blink(t, T0 + 0.10, 0.16), blink(t, 2.2, 0.18)) }).expr({ wide: 0.6, brow: 0.6 }, at(t, T0 + 0.2, T0 + 0.45) * 0.8);
      const e = x.point('eye').clone(), er = x.point('eyeR').clone(), el = x.point('eyeL').clone(), D = V(...dir).normalize(), ck = el.clone().add(V(0.036, -0.06, 0.04)); // 他左脸，镜头右边
      x.arm('L', { p: ck.clone().add(V(0.05, -0.075, 0.03)), space: 'world', pole: [1, -1, 0.2], fingers: [-0.35, 0.8, -0.1], palm: [-0.6, 0.1, -0.7], hand: 'relax' }, touch * (1 - 0.35 * up));
      cv(c, mixCam({ p: [e.x + 0.30, e.y - 0.16, e.z + 1.35], l: [e.x + 0.12, e.y - 0.01, e.z], fov: 19 }, { p: [e.x + 0.32, e.y - 0.24, e.z + 1.40], l: [e.x + 0.12, e.y + 0.02, e.z], fov: 19 }, at(t, 0.8, C1, 'io'))); c.clip(0.06, 900); c.focus(e, 0.35);
      // 主光尽量正对着脸：皮肉透光不认影子，光一斜整张脸都会泛红；缝板挡住主光，只漏一线
      c.key({ dir, col: 0xffa468, int: 2.9 * on }); c.shadow(e0, 3.4); x.tint(0x8a6650, 0.4 + 0.28 * on * (1 - 0.6 * up)); c.fx('a7b_feng', { at: ck.clone().addScaledVector(D, 1.0), dir, n: 1, w: lerp(0.026, 0.085, at(t, 1.9, 2.9)), tilt: 0.22, size: 6 });
      const fl = (t < 1.15 ? 0.55 + 0.45 * hit(t, 0.28, 6) - 0.5 * win(t, 0.12, 0.27, 0.05, 0.03) - 0.45 * win(t, 0.62, 0.80, 0.05, 0.05) : 0.5) * (1 - 0.8 * at(t, 0.85, 1.15)); c.actor('pangma').at(0.95, g, -0.75).face(-60).pose('side').mood('睡').pulse(t, 0.4 * fl, 0.2).lamp(c, 0, 0.9 * fl);
      c.hemi({ int: 0.05 }).fill({ int: 0.05 }).rim({ col: 0x8fb4ff, int: 0.55, dir: [-0.8, 0.4, -0.5], p: 2.6 }).light(2, e.clone().add(V(-0.7, 0.35, 0.5)), 0x7fa0e0, 0.22, 1.6).light(1, ck.clone().addScaledVector(D, 0.12), ORANGE_LIT, 0.0018 * on, 0.3); return;
    }
    if (t < C2) {
      // —— 光落到的地方，活过来。从山外头看：一道、两道、五道，霜从光脚下往外退，瀑布松开，枝头冒绿
      const n = [0.08, 0.42, 0.72, 0.84, 0.96].map((d) => C1 + d), th = kf(t, [[C1, 0.06], [C1 + 0.72, 0.155, 'lin'], [C1 + 0.80, 0.21], [C2 + 0.1, 0.62, 'lin']]), s = c.set('huaguo', { mode: 'lamp', lamp: 0.35 * at(t, C1, C2), thaw: th, thawFrom: [-9, 1, -4], orb: false, twig: 0, key: false }), all = at(t, n[0], n[4] + 0.5);
      const P = [[-0.6, 1.0], [-17, -11], [8, -7], [-22, 9], [2, -20]], x = kid(c).at(-0.6, s.height(-0.6, 1.0), 1.0).face([1.2, 0, -4]).pose('houLookup'); x.u('uFrost', 0.2); c.actor('pangma').at(0.75, s.height(0.75, 0.4), 0.4).face(-60).pose('side').pulse(t, 0.4, 0.3).lamp(c, 0, 0.8);
      P.forEach(([a, b], i) => { const k = at(t, n[i], n[i] + 0.10), y = i === 0 ? s.height(a, b) : i === 1 ? -14 : -2, rise = at(t, n[i], n[i] + 1.7, 'out'); c.fx('wuxing_guang', { key: i, a: V(a * 0.3 + 6, 52, b * 0.3 - 26), b: V(a, y, b), w0: 1.6, w1: 4.6, k: (0.50 + 0.35 * hit(t, n[i], 5)) * k }); c.fx('motes', { key: i, pos: [a, (i === 1 ? -4 : y) + 1.5 + 3.0 * rise, b], area: [7, 3.5, 7], n: 260, colors: [0xffd8c0, 0xffece0, 0xc8b8b8], int: 1.0 * k, size: [0.05, 0.22] }); });
      c.light(1, [-2, 4, 3], ORANGE_LIT, 60 * at(t, n[0], n[0] + 0.12), 16).light(2, [-21, 0, -4], ORANGE_LIT, 170 * at(t, n[1], n[1] + 0.12), 22).light(3, [10, 7, -3], ORANGE_LIT, 120 * at(t, n[2], n[2] + 0.12), 20);
      const q = at(t, C1 - 0.5, C2 + 0.3, 'io'); cv(c, { p: [lerp(-41, -44, q), lerp(7.5, 9, q), lerp(15, 17, q)], l: [-10, lerp(1.0, 2.2, q), -7], fov: 33 }); c.clip(0.5, 2500); c.shadow([-8, 0, -6], 22); c.key({ dir: [-0.25, 0.75, 0.35], col: 0xff9a68, int: 1.5 * all }).fill({ int: 0.40 }).hemi({ int: 0.18 }); c.post({ exposure: 1.3 }); return;
    }
    // —— 全貌
    const q = at(t, C2, 5.75, 'io'), gg = giggle(t, 8.0), env = giggle.env(t, 8.0), k = lerp(0.75, 1, at(t, C2, 5.8)), s = c.set('huaguo', { mode: 'lamp', lamp: 0.55, thaw: lerp(0.55, 1, at(t, C2, 6)), thawFrom: [-6, 16, 2], twig: 0, orb: false, key: false, near: false, air: 1.0 }), G = s.height(-1, 8.2);
    const h = c.actor('wuxingshan').stand().age({ moss: 0.12, heat: 0.14, pines: 0.25 }), LP = h.point('lamp').clone(); h.lamp(0.8 * k * (1 + 0.45 * gg), { r: lerp(0.016, 0.036, q), at: LP.clone().add(V(2.4 * gg, 1.6 * Math.abs(gg), 0)), halo: 13, haze: 0.9, shake: env }); s.set({ sunAt: LP }, c);
    c.fx('wuxing_yun', { k: 0.34 * q, fall: 0, amb: 0.55 }).root; c.fx('wuxing_guang', { a: LP.clone().add(V(-1, -4, 6)), b: V(-1, G - 1, 8.2), w0: 5, w1: 20, k: 0.5 * (1 + 0.25 * gg) });
    // 一起头外头是黑的，只有一条亮缝、一粒灯，跟 0-1 一个样；退开了，夜色才把山和手照出来
    const DD = Math.exp(lerp(Math.log(150), Math.log(430), q)), N = V(-0.13, -0.10, 1).normalize(), F1 = V(LP.x - 6, 62, -80), lk = LP.clone().lerp(F1, smooth(q * 1.2 - 0.2)), cam = { p: lk.clone().addScaledVector(N, DD).toArray(), l: lk.toArray(), fov: lerp(15, 23, q) };
    cv(c, cam); c.clip(4, 3500); c.fog({ dens: 0.00045 }); c.shadow([10, 20, -80], 130); c.key({ dir: [-0.62, 0.62, 0.45], col: 0xa8c0e4, int: lerp(0.12, 2.1, q) }).fill({ dir: [0.6, 0.3, 0.7], col: 0x4f86b8, int: lerp(0.05, 0.75, q) }).hemi({ int: lerp(0.05, 0.5, q) }).rim({ col: 0xffa060, int: 0.6, dir: [0.2, 0.9, -0.5], p: 2.6 }); c.post({ exposure: 1.25 }); c.rays(LP, 0.13 * k, [1, 0.42, 0.16], 0.95, 1.4);
    const sw = at(t, 5.8, 8.2, 'lin'); if (sw > 0 && sw < 1) c.fx('tianque', { dir: LP.clone().sub(V(...cam.p)).toArray(), size: 0.034, fill: 99, gem: 0, glow: 0, star: 0, seam: 0.018 * Math.sin(Math.PI * sw), reach: lerp(1, 22, sw) });
    c.light(1, [-1, G + 13, 12], ORANGE_LIT, 150, 40); c.actor('xiaohou').scale(7).at(-1, G, 8.2).face([LP.x, 0, LP.z]).pose('houLookup'); c.actor('pangma').scale(4.5).at(7.5, s.height(7.2, 6), 6).face(-60).pose('side');
    // 近处的他：真按远近拍不下两个人，所以把他放到镜头跟前。侧着脸，嘴看得见
    if (t > 8.8) {
      const f = V(...cam.l).sub(V(...cam.p)).normalize(), r = V().crossVectors(f, V(0, 1, 0)).normalize(), up = V().crossVectors(r, f), rise = at(t, 8.8, 9.45, 'out3'), B = V(...cam.p).addScaledVector(f, 2.35), P = B.clone().addScaledVector(r, -0.60).addScaledVector(up, lerp(-1.30, -0.80, rise)), tilt = at(t, 9.05, 9.5, 'io') * (1 - 0.5 * at(t, L.at - 0.02, L.at + 0.3));
      const x = c.actor('xiaohou', '近').at(P).face(P.clone().addScaledVector(r, 1).addScaledVector(f, -0.42)).pose('houStand').mood('好奇').gaze(B.clone().addScaledVector(r, 1.4).addScaledVector(f, -0.25).addScaledVector(up, 0.75), 0.9).head({ roll: 18 * tilt }).expr({ blink: Math.max(blink(t, 9.42, 0.18), blink(t, L.end + 0.35, 0.2)), smile: 0.7 * at(t, L.at - 0.1, L.end) }), e = x.point('eye').clone();
      c.clip(0.4, 3500); c.light(2, e.clone().addScaledVector(r, 0.55).addScaledVector(up, 0.25).addScaledVector(f, -0.25), ORANGE_LIT, 0.55 * (1 + 0.3 * gg), 1.8).light(3, e.clone().addScaledVector(r, -0.5).addScaledVector(f, -0.7).addScaledVector(up, 0.4), 0x8fb0f0, 0.22, 1.8); c.say(x, '小猴');
    }
  },
};
