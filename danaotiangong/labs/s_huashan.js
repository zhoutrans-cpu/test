// 佛手化山（hua）、五行山里的灯、掌心统一比例的试片。node tools/shot.mjs --lab s_huashan film@0 film@1.2 film@2.1 film@2.8 film@4 match@1 laugh@0.1 cam5@1
//  film   一条完整的示范：托着 → 拢 → 化石 → 五座峰，落幅就是 7-7 的全貌机位（5.75 秒以后），接过去不跳
//  match  同一个落幅机位，直接用 stand()：跟 film@4 比剪影，应当一模一样
//  move   小一号的手（S 60，在原点）化山，用 matchCam 换过去的机位拍：跟 film@4 也应当一样大、一样位置
import '../src/fx/index.js';
import '../src/sets/huaguo.js';
import '../src/cast/wukong.js';
import { PALM } from '../src/sets/zhangxin.js';
import { WX, matchCam, huaCam } from '../src/sets/kit/wuxingshan.js';
import { at, lerp, V, clamp } from '../src/lib/util.js';
import { wk, bareHands, giggle } from '../src/acts/common.js';

/** 7-7 全貌的机位（act7b：q = 1 时），灯在 LP */
const cam77 = (LP) => { const F = V(LP.x - 6, 62, -80); return { p: F.clone().addScaledVector(V(-0.13, -0.10, 1).normalize(), 430).toArray(), l: F.toArray(), fov: 23 }; };
const night = (c) => { c.clip(4, 3500); c.fog({ dens: 0.00045 }); c.shadow([30, 120, -215], 130); c.key({ dir: [-0.62, 0.62, 0.45], col: 0xa8c0e4, int: 2.1 }).fill({ dir: [0.6, 0.3, 0.7], col: 0x4f86b8, int: 0.75 }).hemi({ int: 0.5 }).rim({ col: 0x9cc0f0, int: 0.6, dir: [0.2, 0.9, -0.5], p: 2.6 }); c.post({ exposure: 1.25 }); };
/** 手心手背之间的寒天：几层落得很慢的雪粒，近的大、远的小，大片的黑才有深浅 */
const snow = (c, P) => c.fx('motes', { pos: [P.x, P.y + 20, P.z + 60], area: [260, 120, 150], n: 420, colors: [0x9fb4d0, 0x6f86a8, 0x3a4a66], int: 0.42, size: [0.35, 1.1] });
const frost = (c) => c.set('huaguo', { mode: 'frost', twig: 0, orb: false, key: false, near: false, air: 1.0 });
const shot = (id, dur, run) => ({ id, dur, lines: [], run });
const AGE = { moss: 0.5, pines: 0.6 }, LAMP = { r: 0.036, halo: 13, haze: 0.6 };

export default { shots: [
  shot('film', 4.01, (t, u, c) => {
    const k = clamp(t / 4); frost(c); night(c);
    const h = c.actor('wuxingshan').stand(), pp = h.point('palm').clone(), w = bareHands(wk(c, '7-6')).scale(PALM.manFor(WX.S)).at(pp.clone().add(V(0, -0.8, 0))).face(-2).pose('sit').gaze([-1, 0, 8]), eyes = [w.point('eyeL').clone(), w.point('eyeR').clone()];
    if (k > 0.68) w.root.visible = false; h.hua(k, { eyes, ...AGE });
    const LP = h.point('lamp').clone(), B = cam77(LP), A = { p: [pp.x - 42, pp.y + 96, pp.z + 262], l: [pp.x + 2, pp.y + 20, pp.z], fov: 25 }, q = at(t, 1.9, 3.9, 'io'), up = 14 * at(t, 1.4, 2.6, 'io'), mx = (a, b) => a.map((v, i) => lerp(v, b[i], q)); A.p[1] += up; A.l[1] += up; B.l[1] += 9; B.p[1] += 9; c.cam(mx(A.p, B.p), mx(A.l, B.l), lerp(A.fov, B.fov, q));
  }),
  // 接进 7-6 末段的那一条：2.7 秒走完，手推近看，山拉开看
  shot('hua76', 2.71, (t, u, c) => {
    const k = clamp(t / 2.7), y = clamp((k - 0.70) / 0.25); frost(c); night(c); const h = c.actor('wuxingshan').stand(), pp = h.point('palm').clone(), w = bareHands(wk(c, '7-6')).scale(PALM.manFor(WX.S)).at(pp.clone().add(V(0, -0.8, 0))).face(-2).pose('sit').gaze([-1, 0, 8]);
    if (k > 0.68) w.root.visible = false; h.hua(k, { eyes: [w.point('eyeL').clone(), w.point('eyeR').clone()], ...AGE }); c.fx('wuxing_yun', { k: 0.3 * y, fall: 0.45 * y, amb: 0.55 }); snow(c, pp); const C = huaCam(h, k); c.cam(C.p, C.l, C.fov);
  }),
  shot('match', 4, (t, u, c) => { frost(c); night(c); const h = c.actor('wuxingshan').stand().age({ ...AGE, heat: 0 }).lamp(0.8, { ...LAMP }), B = cam77(h.point('lamp').clone()); B.p[1] += 9; B.l[1] += 9; c.cam(B.p, B.l, B.fov); }),
  shot('move', 4, (t, u, c) => { night(c); const S = { at: [0, 0, 0], S: 60, A: 0 }, h = c.actor('wuxingshan').stand(), LP = h.point('lamp').clone(), B = matchCam(cam77(LP), WX, S); h.stand(S).hua(1, AGE); c.clip(1, 2000); c.shadow([0, 5, 0], 60); c.cam(B.p, B.l, B.fov); }),
  shot('laugh', 4, (t, u, c) => { frost(c); night(c); const g = giggle(t, 0), h = c.actor('wuxingshan').stand().age({ ...AGE, heat: 0.14 }).lamp(0.8, { ...LAMP, laugh: g }), LP = h.point('lamp').clone(); c.cam([LP.x - 20, LP.y - 6, LP.z + 210], [LP.x, LP.y + 4, LP.z], 23); }),
  shot('cam5', 4, (t, u, c) => five(c)),
] };
function five(c) {
    const s = c.set('zhangxin', { mode: 'hand' }); c.actor('foshou').scale(PALM.handFor(1)).pose('hold').pose5({ index: [20, 14, 8], mid: [17, 14, 8], ring: [18, 14, 9], pinky: [22, 16, 10], thumb: [10, 12, 16] }).aim([0, 0.05, 1], [0, 1, -0.05]).palmAt(V(0, 0, 0)).forearm([0, -0.8, -0.6]).fade(1);
    const w = bareHands(wk(c, '7-5')).at(0, 0, 0).face(0).pose('lotus'), e = w.point('eye').clone(); s.set({ eyes: { from: e, to: e.clone().addScaledVector(w.dir('head'), 3), k: 0 } });
    c.key({ dir: [-0.35, 0.8, 0.55], col: 0xf0dcb8, int: 1.9 }).fill({ dir: [0.7, 0.2, 0.6], col: 0x5468a8, int: 0.12 }).hemi({ int: 0.10 }).rim({ col: 0x8fb4ff, int: 0.35, dir: [0.8, 0.1, -0.7], p: 3 }); c.cam(PALM.cam5.p, PALM.cam5.l, PALM.cam5.fov); c.clip(0.05, 400); c.shadow([0, 0.5, 0], 8); c.light(1, ...PALM.light5);
}
