// 蟠桃园与桃核：每镜一个实验镜头，机位、运镜、布光、后期都在这里，导演整段抄走再加表演。
import { SHOTS } from '../src/script.js';
import '../src/sets/pantao.js';
import '../src/cast/wukong.js';
import '../src/cast/taibai.js';
import '../src/fx/index.js';
import { V, at, kf, lerp, smooth, clamp, win, hit, wob } from '../src/lib/util.js';
const S = Object.fromEntries(SHOTS.map((s) => [s.id, s])), of = (id, run, o = {}) => ({ ...S[id.replace(/[a-z]$/, '')], id, run, ...o });
const ORANGE = 0xff9458, HEAD = ['head', 'f_head', 'eyeL', 'eyeR', 'lidUL', 'lidUR', 'lidDL', 'lidDR', 'browL', 'browR', 'tuft', 'lockM', 'ear', 'teethU', 'teethD', 'tongue', 'guan', 'zhu', 'lingL', 'lingR'], wu = (c, key) => c.actor('wukong', key).look('dasheng');
const mix = (a, b, k) => ({ p: V(...a.p).lerp(V(...b.p), k).toArray(), l: V(...a.l).lerp(V(...b.l), k).toArray(), fov: lerp(a.fov, b.fov, k) }), cv = (c, m) => c.cam(m.p, m.l, m.fov);
/** 两根手指准准地搭在 eye → target 的视线上（reach 离眼多远，米） */
const nip = (w, eye, target, { side = 'R', k = 1, reach = 0.6 } = {}) => {
  const e = V(...eye.toArray()), m0 = e.clone().add(V(...target.toArray()).sub(e).setLength(reach)).add(V(-0.009, 0.018, 0)), W = m0.clone(), o = { space: 'world', pole: [0.9, -0.8, 0], fingers: [-0.3, 0.72, 0.62], palm: [-0.6, -0.25, 0.75] };
  w.hand(side, 'pinch2', k); for (let i = 0; i < 4; i++) { w.arm(side, { p: W, ...o }, 1); const f = (n) => { const a = w.point(n + side + '2').clone(); return a.add(a.clone().sub(w.point(n + side + '1')).multiplyScalar(0.75)); }; W.add(m0).sub(f('thumb').add(f('index')).multiplyScalar(0.5)); } return w.arm(side, { p: W, ...o }, k);
};

export default { shots: [
  // 4-1 桃 → 顺着光往下一瞥 → 后拉出整棵银河
  of('4-1', (t, u, c) => {
    const s = c.set('pantao', { far: lerp(0.42, 1, at(t, 2.6, 4.6)) }), K = s.cams['4-1'], A = s.anchors, k1 = at(t, 0.8, 2.2), k2 = at(t, 2.7, 4.6), k3 = at(t, 3.7, 9.4, 'io');
    cv(c, mix(mix(mix(K.a, K.b, k1), K.c, k2), K.d, k3)); c.hand(0.01 * (1 - k3)); c.clip(0.1, 4000);
    wu(c).at(A.wukong).face(24).pose('relaxed').gaze([20, 26, 30], 1).floor(A.wukong.y); c.actor('taibai').at(A.taibai).face(30).pose('stand').floor(A.taibai.y); c.shadow(A.platform, 4 + 5 * k3);
    if (t < 2.4) c.focus(lerp(1.15, 11.5, k1), 0.7 * (1 - k1)); c.post({ vig: 0.4 });
  }),
  // 4-2 跳上最高枝，摘最亮的一颗塞进怀里；回头；开吃，节拍换枝；后景一整枝的光一道道断掉
  of('4-2', (t, u, c) => {
    const T0 = [0.42, 2.85, 3.4, 3.95, 4.5, 5.05, 5.6, 6.15], s = c.set('pantao', { eaten: at(t, 2.7, 6.2, 'lin'), gone: T0.map((x, i) => at(t, x + (i ? 0.16 : 0.45), x + (i ? 0.2 : 0.5))) }), A = s.anchors, H = A.hops, F = [A.onHome(1.4), ...H.map((h) => h.foot)];
    const pos = (q) => { let i = 0; while (i < 8 && q > T0[i] - 0.34) i++; const p = F[i].clone(); if (i) { const k = clamp((q - T0[i - 1] + 0.34) / 0.34); p.lerpVectors(F[i - 1], F[i], smooth(k)); p.y += 0.6 * 4 * k * (1 - k); } return p; };
    const P = pos(t), i = T0.filter((x) => t > x - 0.34).length, air = i ? win(t, T0[i - 1] - 0.34, T0[i - 1], 0.05, 0.08) : 0, h = H[Math.max(0, i - 1)];
    const w = wu(c).at(P).face(i ? [h.peach.x - 0.1, 0, h.peach.z + 0.5] : 60).pose(i === 1 ? 'stand' : 'relaxed').pose('leap', air), eat = i > 1 ? at(t, T0[i - 1] + 0.16, T0[i - 1] + 0.3) : 0, take = i === 1 ? at(t, 0.55, 0.85) * (1 - at(t, 1.2, 1.5)) : i > 1 ? 1 : 0;
    if (take) { const q = i === 1 ? h.peach.clone().lerp(w.point('chestP'), at(t, 0.9, 1.25)) : h.peach.clone().lerp(w.point('mouth'), eat); w.arm('R', { p: q, space: 'world', grip: true, hand: 'claw' }, take); if (i > 1 || t > 0.87) c.fx('tao', { p: w.point('palmR'), s: i === 1 ? lerp(0.19, 0.1, at(t, 0.9, 1.25)) : 0.11, tint: h.tint, k: i === 1 ? 1 - at(t, 1.2, 1.35) : 1 }); }
    const ch = at(t, 1.15, 1.6); w.u('uChest', ch * 1.4); if (i > 1) w.chew(t, eat).u('uCheek', eat).u('uCheekC', { bai: 0xffe8b0, qing: 0x9fe0ff, fen: 0xffa8c0 }[h.tint]); if (t < 2.7) w.gaze(lerp(0, 1, at(t, 2.25, 2.45)) > 0.5 ? A.big : h.peach);
    c.fx('heliu', { t, list: T0.slice(1).map((x, j) => ({ t0: x + 0.42, p: H[j + 1].foot.clone().add(V(0.2, 1.2, 0.3)), v: [2.2 - (j % 3) * 1.9, 2.6, 1.4 + (j % 2)] })) });
    const Q = V(); for (let j = -4; j <= 4; j++) Q.add(pos(t + j * 0.028)); Q.multiplyScalar(1 / 9); const near = 1 - at(t, 2.3, 3.0), o = V(-1.75, 0.55, 3.0).lerp(V(-1.5, 0.75, 2.8), near);
    c.cam(Q.clone().add(o), Q.clone().add(V(lerp(0.95, 0.5, near), lerp(1.12, 0.92, near), lerp(-0.8, 0, near))), 37); c.hand(0.03, 1.4); c.clip(0.1, 4000); c.post({ mblur: 0.35 });
    c.light(0, i <= 1 ? w.point('chestP').clone().add(V(0.1, 0.1, 0.45)) : w.point('palmR').clone().add(V(0, 0.1, 0.25)), i > 1 ? { bai: 0xffe8b0, qing: 0x9fe0ff, fen: 0xffb0c4 }[h.tint] : 0xffeec8, i ? 0.5 : 0, 3.5); c.shadow([P.x, P.y + 0.8, P.z], 3); c.focus(w.point('head'), 0.35); c.fill({ int: 0.75 }); c.rim({ int: 1.6 });
  }),
  // 4-3 捏A：与 1-1、8-6 同一个机位函数。橘红那粒光被黑云与叶影半遮着，嵌进两指之间；第 5 秒一拧，全画面暗小半档，右下角极远处一粒绿光灭了
  of('4-3', (t, u, c) => {
    const pick = 5.0, k = at(t, pick, pick + 0.12), s = c.set('pantao', { far: 0.5, nearLit: 0.55, orangeCone: 0.35 * (1 - k), orange: 1 }), A = s.anchors, N = s.cams['捏A'], d = V(...N.l).sub(V(...N.p)).normalize(), push = 0.1 * u;
    c.cam(V(...N.p).addScaledVector(d, push), V(...N.l), lerp(N.fov, N.fov - 1.6, u)); c.clip(0.2, 4000); c.hand(0.0025);
    const w = wu(c).at(A.eye.x, A.eye.y - 1.36, A.eye.z).face(A.orange).pose('stand').alive(0.3), e = w.point('eyeR'); w.at(A.eye.x * 2 - e.x, A.eye.y - 1.36 + A.eye.y - e.y, A.eye.z * 2 - e.z); w.hide(...HEAD); nip(w, A.eye, A.orange, { k: at(t, 1.3, 2.9) });
    // 黑云：前后两团，光从缝里漏出来
    const O = A.orange; c.vol('puff', { e0: [O.x + 1.6, O.y + 1.9, O.z - 2.2, 2.4], e1: [O.x - 2.4, O.y + 1.5, O.z - 2.6, 1.9], e2: [O.x + 3.4, O.y - 0.6, O.z - 1.6, 1.5], e3: [O.x - 1.0, O.y - 2.2, O.z - 3.4, 1.8], dens: 1.9, curl: 0.7, lit: [0.10, 0.12, 0.2], ambT: [0.02, 0.028, 0.05], ambB: [0.012, 0.014, 0.024], amb: 0.7, edge: [0.05, 0.06, 0.10] });
    c.light(0, O, ORANGE, 2.2 * (1 - 0.3 * k), 6); c.light(1, [O.x, O.y + 0.3, O.z - 0.9], ORANGE, 1.4 * (1 - k), 5);
    const q = V(...N.p).addScaledVector(d, 1500), r = V().crossVectors(d, V(0, 1, 0)).normalize(), v = V().crossVectors(r, d); c.fx('lidian', { p: q.addScaledVector(r, 416).addScaledVector(v, -168), col: 0x8fe8a8, px: 22, k: 1 - at(t, pick, pick + 0.25) });
    const dim = at(t, pick, pick + 0.1); c.post({ exposure: lerp(1.08, 0.78, dim), vig: lerp(0.42, 0.52, dim) }); c.shadow([A.eye.x, A.eye.y - 0.1, A.eye.z - 0.3], 1.2); c.focus(w.point('indexR2'), 0.12); c.key({ int: 0.55 }); c.fill({ int: 0.05 }); c.rim({ int: 1.5 }); c.hemi({ int: 0.14 });
  }),
  // 4-4 85mm 近景：橘红光映亮整张脸，身后银河化成光斑，虚焦里太白扶帽
  of('4-4', (t, u, c) => {
    const s = c.set('pantao', { orange: 0, eaten: 1 }), A = s.anchors, L = c.line(0), P = A.seat, k = at(t, 0, c.dur, 'lin'), eat = 1 - at(t, 5.0, 5.8), w = wu(c).at(P.x, P.y, P.z).face([P.x + 6, 0, P.z + 5.5]).pose('sit').floor(P.y - 5);
    w.arm('R', { p: [0.02, 0.10, 0.36], fingers: [-0.5, 0.7, 0.1], palm: [-0.5, 0.35, -0.7], hand: 'claw' }); w.arm('L', { p: [0.25, -0.75, 0.3], hand: 'relax' }); if (t < L.at) w.chew(t * (t < 2.5 ? 1 : 0.6), at(t, 0.8, 1.0)); w.head({ roll: -9 * win(t, 2.4, 4.6, 0.4), pitch: 4 }); w.mood('疑惑', win(t, 2.4, 5, 0.4));
    const h = w.point('face'), b = w.point('chestF'), q = w.point('palmR').clone().add(V(0, 0.045, 0)); c.fx('tao', { p: q, s: 0.062, tint: [1, 0.10, 0.012], k: 1.05 * eat, halo: 0.55 });
    const l = V(b.x, b.y + 0.12, b.z).lerp(V(h.x, h.y + 0.02, h.z), 0.25 + 0.75 * k), o = V(1.4, 0.26, 3.0).setLength(lerp(3.3, 2.15, smooth(k))); c.cam(l.clone().add(o), l.clone().add(V(0, 0, 0.13)), 16); c.hand(0.004); c.clip(0.1, 4000);
    c.light(0, q.clone().add(V(0.16, 0.05, 0.12)), ORANGE, 0.42 * eat + 0.10, 2.2); c.light(1, q.clone().add(V(0.06, -0.1, 0.16)), ORANGE, 0.16 * eat, 1.4); c.key({ dir: [-0.8, 0.5, -0.45], int: 2.0 }); c.rim({ col: 0xbcd0ff, int: 1.2, dir: [-0.6, 0.5, -0.8] });
    const B = V(P.x - 3.35, P.y - 0.2, P.z - 3.5); c.vol('puff', { e0: [B.x, B.y - 0.5, B.z, 0.85], e1: [B.x + 0.9, B.y - 0.45, B.z + 0.2, 0.55], e2: [B.x - 0.9, B.y - 0.5, B.z, 0.6], lit: [0.7, 0.78, 1], ambT: [0.16, 0.2, 0.32], ambB: [0.05, 0.06, 0.1] });
    const m = c.actor('taibai').at(B).face(40).pose('stand').floor(-9); m.arm('R', { p: [-0.02, 1.1, 0.1], space: 'chest', hand: 'palm' }, 0.9).hat?.(0.7 + 0.2 * Math.sin(t * 1.3));
    c.shadow([P.x, P.y + 0.8, P.z], 1.6); c.focus(w.point('eye'), 0.6);
  }),
  // 6-7 中段：灯归枝头，光锥一道道落下，小世界从黑到亮
  of('6-7b', (t, u, c) => {
    // 先俯瞰整棵树接住灯流，再一头扎下去，停在一个从黑到亮的小村跟前
    const dive = at(t, 3.3, 4.9, 'io5'), s = c.set('pantao', { missing: true, wide: 1 - at(t, 3.6, 4.4), wave: at(t, 1.8, 4.9, 'lin'), heroLit: at(t, 4.75, 5.3) }), K = s.cams['俯瞰']; cv(c, mix(mix(K.a, K.b, at(t, 1.6, 4.6)), K.c, dive)); c.clip(lerp(1, 0.2, dive), 6000); c.shadow([0, 0, 0], 20); c.post({ mblur: 0.25 });
  }),
  // 6-9 中段：顺着桃柄底下那道细光往下看，尽头一个黑着的小岛；第 5 秒桃挂回枝头，岛亮了，小影子跳了一下
  of('6-9b', (t, u, c) => {
    const hung = 5.0, lit = at(t, hung + 0.15, hung + 1.1), s = c.set('pantao', { near: false, far: lerp(0.4, 0.9, at(t, 6.6, 8.6)), isle: { lit, thread: 1, jump: Math.abs(Math.sin((t - hung - 1.1) * 7)) * win(t, hung + 1.1, hung + 1.95, 0.05), up: at(t, hung + 0.8, hung + 1.2) } }), I = s.isle, K = s.cams['6-9'], back = at(t, 6.6, 9, 'io'); cv(c, mix(mix(K.a, K.b, at(t, 0.9, 3.4)), K.c, back)); c.clip(0.05, 4000); c.focus(back < 0.5 ? (t < 1.6 ? I.peach : I.kid) : I.world, 0.35); c.shadow(I.world, 3); c.hand(0.006);
  }),
  // 7-2 三次急停：小村的炊烟；石上独坐的鸟；最偏一颗底下一株朝光的新芽。冲、停、退，停住时稳如照片
  of('7-2', (t, u, c) => {
    const s = c.set('pantao', { visit: {}, near: false, far: 0.6, dash: 0 }), A = s.anchors, K = s.cams['7-2'], D = [[0, 1.0], [2.1, 3.0], [4.15, 5.0]], i = t < 2.1 ? 0 : t < 4.15 ? 1 : 2, q = clamp((t - D[i][0]) / (D[i][1] - D[i][0])), k = 1 - Math.pow(1 - q, 4), Z = A.visit[i], cam = K[i], spd = t < D[i][1] ? (1 - q) ** 1.5 : 0, away = i === 2 ? at(t, 6.2, 7.5, 'in') : 0;
    const dir = V(-0.92, 0.28, 0.2).normalize(), off = dir.clone().multiplyScalar(-60 * (1 - k)).add(V(0.3, 0.25, 0.9).multiplyScalar(away)); s.set({ dash: spd + 0.35 * away, dashDir: dir, dashAt: V(...cam.p).add(off) }, c);
    c.cam(V(...cam.p).add(off), V(...cam.l).add(off), cam.fov + 14 * spd); c.clip(0.05, 4000); if (spd > 0.02) c.post({ mblur: 0.06, radial: 0.1 * spd });
    const lag = 1 - Math.pow(1 - clamp(q * 1.06), 5), P = Z.clone().add(V(...K.stand[i])).add(dir.clone().multiplyScalar(-46 * (1 - lag))).add(V(-4.2, 2.2, -5).multiplyScalar(away)), w = c.actor('wukong').look('bagua').at(P).face([Z.x, 0, Z.z]).pose(i === 2 ? 'squat' : 'float').pose('fly', spd).gaze(t < D[i][1] + 0.35 ? Z : A.visitWorld[i]); if (i < 2) { const re = at(t, D[i][1] - 0.15, D[i][1] + 0.2) * (1 - at(t, D[i][1] + 0.75, D[i][1] + 1.1)); w.arm('R', { p: Z.clone().add(V(...K.stand[i]).setY(0).setLength(0.24)), space: 'world', grip: true, hand: 'claw' }, re); }
    c.light(0, Z.clone().add(V(0.05, -0.05, 0.35)), [0xffe8b8, 0xbfe4ff, 0xffd0dc][i], 1.5 * (1 - spd), 4); c.fill({ int: 0.8 }); c.rim({ int: 1.5 }); c.shadow([P.x, P.y + 0.6, P.z], 2.4); c.focus(i === 2 ? A.visitWorld[2] : w.point('head'), i === 2 ? 0.3 : 0.15);
  }),
  // 8-4 中段：整棵银河树重新亮满，全片最大的全景
  of('8-4b', (t, u, c) => { const s = c.set('pantao', { full: true, near: false, wide: 1 }), K = s.cams['全貌']; cv(c, mix(K.a, K.b, at(t, 2.5, 4.0, 'out3'))); c.clip(1, 8000); c.shadow([0, 0, 0], 20); }),
  // 6-2 中段：黑里飘着他吐掉的桃核，每颗底下一个黑掉的小世界，屋顶结着霜。高速掠过
  of('6-2b', (t, u, c) => { const s = c.set('taohe'), K = s.cams['6-2'], k = at(t, 1.55, 3.0, 'lin'); cv(c, mix(K.a, K.b, k)); c.clip(0.1, 900); c.shake(0.02); c.post({ mblur: 0.12, radial: 0.04 }); }),
] };
