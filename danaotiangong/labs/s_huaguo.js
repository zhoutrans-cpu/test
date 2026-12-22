// 花果山实验台：0-3(后半) 0-4 1-1 1-2 1-3 3-5 6-2(末尾) 6-4 7-6 7-7 8-1 8-4(前段) 8-6。
// 每镜的 run 写全了机位、运镜、布光、雾、后期、景深；节拍以台词 c.line(i) 为准。人物只摆了走位与大姿态，表演由导演补。
import '../src/sets/huaguo.js';
import '../src/fx/index.js';
import '../src/cast/foshou.js';
import '../src/cast/xiaohou.js';
import '../src/cast/pangma.js';
import '../src/cast/wukong.js';
import '../src/cast/houqun.js';
import '../src/cast/straw.js';
import * as THREE from 'three';
import { SHOTS } from '../src/script.js';
import { Q } from '../src/engine/globals.js';
import { defineActor, has } from '../src/engine/registry.js';
import { makeMannequin } from '../src/cast/mannequin.js';
import { nieA } from '../src/sets/huaguo.js';
import { V, at, kf, hit, win, lerp, clamp, smooth, wob, hash, DEG } from '../src/lib/util.js';

const S = (id) => { const s = SHOTS.find((x) => x.id === id); return { ...s, lines: s.lines }; };
const X = (id, run) => ({ id, dur: 5, lines: [], run });
const mixA = (a, b, k) => a.map((v, i) => lerp(v, b[i], k)), mixCam = (a, b, k) => ({ p: mixA(a.p, b.p, k), l: mixA(a.l, b.l, k), fov: lerp(a.fov, b.fov, k) });
const cv = (c, m) => c.cam(m.p, m.l, m.fov, m.roll || 0);

/** 真身没到位（或正在改）时自动退回木偶，走位不变 */
defineActor('替悟空', (st) => makeMannequin(st, { H: 1.5, heads: 5.2, color: 0x9c6a30, face: 0xb03a24 }));
const wk = (c, look) => { try { return c.actor('wukong').look(look); } catch (e) { return c.actor('替悟空'); } };
const moodOf = (w, n, k = 1) => (w.def.moods?.[n] ? w.mood(n, k) : w);
/** 小猴骑上悟空肩头：把他的胯放到后颈上，朝向跟着悟空 */
const ride = (k, x) => { const n = k.point('neck'), a = k.w.yaw; x.at(n.x - Math.sin(a) * 0.09, n.y - 0.19, n.z - Math.cos(a) * 0.09).turn((k.w.yaw * 180) / Math.PI).pose('houRide').arm('LR', { p: [-0.12, 0.12, 0.72], pole: [1, -0.2, 0], fingers: [-0.5, -0.1, 0.8], palm: [0, -1, 0.1], hand: 'relax' }); return n; };
/** 捏A：右手举到肩前，虎口朝自己，食指在右上、拇指在左下，两指之间那道缝正对目标。先摆好身体、gaze、wink 再调用；k 抬手进度，nip 0 留缝 1 捏拢 */
const PIN = [41, 29, 32, 40, 43, -30, 4, 12], NIP = [52, 31, 27, 62, 52, -26, 4, 12]; // 拇指食指捏着，另外三指向后张开，别挡住太阳
const gapOf = (x) => x.point('thumbTipR').add(x.point('indexTipR')).multiplyScalar(0.5);
const nieHand = (x, target, { k = 1, nip = 0, hand = PIN, out = 0.13, fwd = 0.24, tw = 0.5 } = {}) => {
  const sc = x.H * x.w.sc, sh = x.point('armR').clone(), d = V(target.x, target.y, target.z).sub(sh).normalize(), r = V().crossVectors(d, V(0, 1, 0)).normalize(), uu = V().crossVectors(r, d), G = sh.clone().addScaledVector(d, fwd * sc).addScaledVector(uu, 0.12 * sc).addScaledVector(r, out * sc), W = G.clone();
  const e = Math.asin(d.y), cs = Math.cos(tw), sn = Math.sin(tw), U1 = [Math.cos(e), -Math.sin(e)], o = (p) => ({ p, space: 'world', pole: [0.5, -1, 0], fingers: [sn, cs * U1[0], cs * U1[1] + 0.12], palm: [-cs, sn * U1[0], sn * U1[1]] });
  x.hand('R', hand.map((v, i) => lerp(v, NIP[i], nip)), k); for (let i = 0; i < 5; i++) { x.arm('R', o(W), 1); W.add(G).sub(gapOf(x)); } x.arm('R', o(W), k); return G;
};
/** 主观镜头：相机在“两指之间 → 目标”的延长线上 */
const pov = (c, x, target, gap) => { x.hide('tuft', 'eyeL', 'eyeR', 'lidUL', 'lidUR', 'lidDL', 'lidDR', 'teethU', 'teethD', 'tongue'); const r = V(target.x - gap.x, 0, target.z - gap.z).normalize(); cv(c, nieA(gap.clone().add(V(r.z, 0, -r.x).multiplyScalar(0.007)), target)); c.clip(0.19, 1500); };

const LAB = {
  setup() { if (Q.name === 'draft') { Q.volScale = 0.45; Q.volSteps = 48; } },
  shots: [
    // ———————————————————————————————— 0-3 后半：巨手把石头放上山顶（4.6 秒以前是女娲掌心，属 0-1 的布景）
    { ...S('0-3'), run(t, u, c) {
      const s = c.set('huaguo', { burst: -1, petals: 0.6 }), C = s.cams['0-3'], O = s.anchors.stone, T = Math.max(t, 4.6), k = at(T, 4.6, 7.0, 'inOut'), down = at(T, 4.4, 6.9, 'inOut'), away = at(T, 7.15, 9.5, 'inOut'), lift = 40 * (1 - down);
      cv(c, mixCam(C.a, C.b, k)); c.hand(0.01 + 0.25 * (1 - k)); c.clip(lerp(1, 0.08, k), 1500); s.egg.root.position.y = O.y + lift;
      // 巨手：两指从上方捏着石头；放稳后松开，慢慢抬走
      const h = c.actor('foshou').scale(15).pose('pinch').pose('release', at(T, 6.9, 7.5) * 0.7).aim([0.35, -1, -0.5], [-0.75, 0.05, -0.65]).at(0, 0, 0), grab = h.point('tip0').add(h.point('tip1')).multiplyScalar(0.5);
      h.at(V(O.x, O.y + 1.25, O.z).sub(grab).add(V(away * 7, lift + away * 30, -away * 34)));
      c.key({ dir: V(...s.FAR_KEY).lerp(s.anchors.sun.clone().normalize(), k).toArray(), int: 5.4 }); c.shadow([-1.5, lerp(-10, 1, k), 0], lerp(60, 7, at(T, 5.4, 6.8))); c.focus([O.x, O.y + 0.9, O.z], 0.2 * k);
    } },
    // ———————————————————————————————— 0-4 石头里睁开一只眼 → 石壳落 → 喷嚏 → 片名
    { ...S('0-4'), run(t, u, c) {
      const fall = 2.2, sn = 4.0, s = c.set('huaguo', { crack: at(t, 0.5, 2.1), pop: t - 0.8, burst: t < fall ? -1 : t - fall, heart: 0.03 * (1 - at(t, 2, 3)), petals: 0.4, sunAt: [40, 15, -40] }), A = s.anchors, O = A.stone, F = V(0.85, 0, 0.53).normalize(), out = at(t, fall - 0.05, fall + 0.4);
      // 石猴：先把一只眼凑在洞口，壳落了就一屁股坐回碎石里
      const w = wk(c, 'shihou').scale(0.62), p0 = V(O.x, O.y + lerp(0.50, 0.04, out), O.z).addScaledVector(F, lerp(0.56, 0.12, out)); w.at(p0).face(p0.clone().add(F)).pose(t < fall ? 'houStand' : 'houSit').alive(0.4); moodOf(w, '愣', 1 - at(t, 3.2, 3.6));
      if (t > fall) { w.arm('R', { p: [0.02, 0.45, 0.78], pole: [1, -0.5, 0], fingers: [-0.3, 0.9, 0.2], palm: [0, 0, 1], hand: 'wave' }, at(t, 2.45, 2.9) * (1 - at(t, 3.55, 3.85))); moodOf(w, '喷嚏', at(t, 3.55, 3.95) * (1 - at(t, 4.5, 5.2))); w.lean([-14 * win(t, 3.4, 3.95, 0.4, 0.06) + 30 * hit(t, sn, 2.6), 0, 0]); }
      const hole = V(O.x, O.y + 0.8, O.z).addScaledVector(s.egg.hole, 0.93), hd = V(s.egg.hole.x, 0, s.egg.hole.z).normalize(); if (t < fall) { w.face(p0.clone().add(hd)); for (let i = 0; i < 3; i++) p0.add(hole.clone().addScaledVector(hd, -0.24).sub(w.point('eyeL'))), w.at(p0); }
      w.gaze(t < fall ? hole.clone().addScaledVector(hd, 3).add(V(0.3, 0.5, 0)) : t < sn ? [40, 15, -40] : [O.x + 9, O.y + 3, O.z + 6], at(t, 1.0, 1.4)); const e = w.point('eye');
      const pu = at(t, 0.9, 1.9, 'inOut'), a = { p: hole.clone().addScaledVector(hd, lerp(1.9, 0.72, pu)).add(V(0.06, lerp(0.16, 0.03, pu), lerp(0.55, 0.10, pu))).toArray(), l: hole.clone().addScaledVector(hd, -0.1).add(V(0.015, -0.01, -0.03)).toArray(), fov: lerp(30, 13, pu) }, b = { p: [O.x + 1.75, O.y + 0.55, O.z + 1.25], l: [O.x + 0.02, O.y + 0.60, O.z - 0.02], fov: 34 }, d = { p: [O.x + 2.35, O.y + 0.42, O.z + 1.75], l: [O.x + 0.2, O.y + 1.18, O.z - 0.2], fov: 40 };
      let m = mixCam(a, b, at(t, fall, fall + 0.7, 'expo')); m = mixCam(m, d, at(t, sn, sn + 1.1, 'expo')); cv(c, m); c.hand(0.01); c.shake(0.10 * hit(t, sn, 4) + 0.05 * hit(t, fall, 5)); c.clip(0.05, 1500);
      c.key({ int: 5.4 }); c.fill({ int: 0.8 }); c.shadow([O.x + 0.3, O.y + 0.6, O.z], t < fall ? 1.3 : 2.6); c.focus(t < fall ? hole : e, t < fall ? 0.5 : 0.25);
      // 云海：喷嚏把它推开一圈
      c.vol('sea', { y: -7, h: 8, size: 55, cover: 0.62, softness: 0.5, dens: 0.6, lit: 0.9, ambT: [0.10, 0.12, 0.2], ambB: [0.03, 0.04, 0.08], holes: [[O.x, -5, O.z, 8 + 75 * at(t, sn, sn + 2.6, 'out3')]] });
      // 石粉喷成一个逆光的金环
      const R = at(t, sn, sn + 1.6, 'out3'); if (t > sn) { const g = c.fx('huaguo_huan', { t: t - sn, r: 0.12 + 1.5 * R, k: 1 - at(t, sn + 1.0, sn + 2.6) }); g.root.position.copy(e).addScaledVector(F, 0.15 + 0.35 * R); g.root.lookAt(g.root.position.clone().add(F).add(V(0, 0.25, 0))); c.bang(sn, 0.18, 6, [1, 0.7, 0.4]); }
      if (t > 4.9) { const T = c.fx('title', { burn: at(t, 5, 6.6, 'lin') * (1 - at(t, 8.7, 9.9)), heat: 1 - at(t, 6, 8) }), dir = V(...d.l).sub(V(...d.p)).normalize(); T.root.position.set(...d.p).addScaledVector(dir, 6).add(V(-0.35, 1.22, 0.45)); T.root.lookAt(...d.p); T.root.scale.setScalar(1.15); }
    } },
    // ———————————————————————————————— 1-1 花果山的白天：全貌 → 双人侧面环绕 → 捏A → 双人近景
    { ...S('1-1'), run(t, u, c) {
      const s = c.set('huaguo', {}), A = s.anchors, cut1 = 1.5, cut2 = 3.0, cut3 = c.line(1).at - 0.35;
      if (t < cut1) { cv(c, mixCam({ p: [-124, -2, 56], l: [5, -11, -27], fov: 48 }, { p: [-104, 0, 42], l: [6, -10, -25], fov: 48 }, at(t, 0, 2.2, 'out'))); c.clip(2, 1500); c.shadow([2, -25, -5], 62); c.key({ dir: s.FAR_KEY, int: 8.5 }); c.post({ exposure: 1.5 }); return; }
      const sub = t >= cut2 && t < cut3, EL = t < cut2 ? A.sun : [13, 8, 1.2], k = wk(c, 'shihou').at(A.duo).face(sub ? A.sun : EL), x = c.actor('xiaohou'), n = ride(k, x); if (sub) k.root.visible = false; // 主观镜头里看不见悟空，藏起来免得头发挡镜头
     
      const pin = at(t, 1.6, 2.3) * (1 - at(t, cut3 + 1.6, cut3 + 2.4)); k.gaze(EL, at(t, cut3 + 0.6, cut3 + 1.4), { head: 0.8 }); x.gaze(sub ? A.sun : EL).wink('L', pin); const G = pin > 0 && nieHand(x, sub ? A.sun : V(...(EL.isVector3 ? EL.toArray() : EL)), { k: pin, nip: win(t, 3.45, 3.62, 0.12, 0.2) });
      c.fx('houqun', { list: [[-7.6, -5.4, 20, 'splash'], [-8.3, -4.5, 160, 'splash'], [-6.9, -6.3, 290, 'squat'], [-7.9, -6.6, 40, 'splash'], [-5.6, -5.8, 220, 'cheer']].map(([X, Z, yaw, clip]) => ({ pos: [X, s.height(X, Z), Z], yaw, clip })) });
      const e = x.point('eye');
      if (t < cut2) { const q = at(t, cut1, cut2 + 0.2, 'inOut'); c.orbit([e.x, e.y - 0.12 - 0.05 * (1 - q), e.z], lerp(2.3, 1.15, q), lerp(2.35, 0.3, q), lerp(-0.04, 0.10, q), lerp(30, 24, q)); c.clip(0.06, 900); c.focus(e, 0.45); c.shadow([n.x, n.y - 0.3, n.z], 2.2); }
      else if (sub) { pov(c, x, A.sun, G); c.focus(G, 0.10); c.shadow([n.x, n.y + 0.2, n.z], 0.9); c.hand(0.0015); }
      else { const q = at(t, cut3, 8, 'lin'); cv(c, { p: [n.x + lerp(1.75, 2.0, q), n.y + 0.02, n.z + lerp(0.95, 1.12, q)], l: [n.x - 0.32, n.y + 0.19, n.z - 0.14], fov: 29 }); c.hand(0.006); c.clip(0.06, 900); c.focus(k.point('eye'), 0.35); c.shadow([n.x, n.y - 0.2, n.z], 1.6); }
      if (t < cut2) { const z = c.fx('huaguo_zhi'), L = c.stage.camPos, d = c.stage.camLook.clone().sub(L).normalize(), r = V().crossVectors(d, V(0, 1, 0)).normalize(); z.root.position.copy(L).addScaledVector(d, 0.75).addScaledVector(r, -0.72).add(V(0, 0.25, 0)); z.root.rotation.set(0, Math.atan2(-r.z, r.x) + 0.3, -0.25); }
      c.say(x, '小猴'); c.say(k, '悟空');
    } },
    // ———————————————————————————————— 1-2 黑暗像盖子一样扫过
    { ...S('1-2'), run(t, u, c) {
      const day = t < 1.6, s = day ? c.set('huaguo', { mode: 'dusk', sun: 1 - 0.6 * at(t, 0, 1.5), sunAt: [22, lerp(14, 1, at(t, -0.6, 1.4, 'lin')), -46], sweep: at(t, 0.3, 1.45, 'lin'), sweepFrom: [-17, 0, -8], sweepTo: [7, 0, 0] }) : c.set('huaguo', { mode: 'night', moteAt: [-0.6, 1.1, 3.2] });
      cv(c, s.cams['1-2']); c.clip(0.1, 900);
      const k = wk(c, 'shihou').at(-0.55, s.height(-0.55, 1.2), 1.2).face([-0.3, 0, 9]).pose('houSit'), x = c.actor('xiaohou'), L3 = c.line(3).at, g = at(t, L3 + 0.9, L3 + 1.7); x.at(0.35, s.height(0.35, 1.9), 1.9).face([0.3, 0, 9]).pose('houStand').pose('houGrope', g * (1 - at(t, 9.6, 10.3))); x.gaze(k.point('eye'), at(t, 1.8, 2.3)); k.gaze(x.point('eye'), at(t, 6, 6.6));
      if (day) c.shadow([-1, 1, 0], 9); else { c.shadow([0, 0.8, 1.7], 2.2); c.fade(1 - at(t, 1.6, 2.4)); c.rim({ col: 0x9fc0f0, int: 0.22, dir: [-0.55, 0.7, -0.7], p: 2.4 }); c.key({ dir: [-0.75, 0.55, -0.6], int: 0.22 }); c.light(1, [-0.9, 1.9, -0.6], 0x9fc4ff, 7, 6); }
      c.focus(k.point('eye'), 0.12); c.say(x, '小猴'); c.say(k, '悟空');
    } },
    // ———————————————————————————————— 1-3 猴塔
    { ...S('1-3'), run(t, u, c) {
      const sunUp = V(6, 66, -52), s = c.set('huaguo', { sunAt: sunUp }), A = s.anchors, C = s.cams['1-3'], snap = 5, col = 6, B = V(1.0, s.height(1.0, -0.2), -0.2), fall = Math.max(0, t - col), sw = 0.45 * Math.sin(t * 1.5) * (1 - at(t, 4.8, 5)) + kf(t, [[5, 0], [5.25, -0.9], [5.6, 0.95], [6.0, -1.25]]);
      const q = c.fx('houqun', { mode: 'tower', pos: B.toArray(), yaw: -32, t, k: 0.6, lean: sw, fall });
      const x = c.actor('xiaohou').at(q.base).turn(q.baseYaw).pose(fall > 0.3 ? 'houSit' : 'houBase').mood('盼').gaze([B.x - 1, 9, B.z - 6], 0.8);
      const k = wk(c, 'shihou').at(q.top).face([-4, 0, -6]).pose('tiptoe').tilt(q.topTilt[0], 0, q.topTilt[1]).gaze(sunUp, 1 - at(fall, 0, 0.2));
      const cp = V(...C.p), dS = cp.clone().addScaledVector(sunUp.clone().sub(cp).normalize(), 9.5).sub(q.top).normalize(), up = 1 - at(fall, 0, 0.5); if (fall < 0.9) k.arm('R', { p: q.top.clone().add(V(0, 1.62, 0)).addScaledVector(dS, 0.22), space: 'world', hand: 'grip', pole: [1, -0.4, -0.2] }, up).arm('L', { p: q.top.clone().add(V(0, 1.42, 0)).addScaledVector(dS, 0.10), space: 'world', hand: 'grip', pole: [1, -0.4, -0.2] }, up);
      // 竹竿：绷成一张弓；断了以后只剩手里半截，悟空最后从猴堆里伸出一条胳膊举着它
      const heap = fall > 0.9, h = heap ? q.heap.clone().add(V(0.05, 0.62 + 0.03 * Math.sin(t * 5), 0.1)) : k.point('handR'), d = heap ? V(-0.25, 1, -0.2) : dS; c.fx('huaguo_gan', { from: h.clone().addScaledVector(d, -0.5), dir: d, len: 5.4, r: 0.036, bend: t < snap ? [0.05 * Math.sin(t * 2.2) - 0.28, -0.5 - 0.05 * Math.sin(t * 3.1), 0] : [0, -0.05, 0], sway: Math.sin(t * 2.6), cut: [0, t < snap ? 1 : 0.3] });
      if (t > snap && t < 6.6) { const f = t - snap, p = h.clone().addScaledVector(dS, 2.2); c.fx('huaguo_gan', { key: 'tip', from: p.add(V(-0.5 * f, 0.6 * f - 4.9 * f * f, 0)), dir: dS.clone().add(V(-2.2 * f, -1.2 * f, 0)), len: 5.4, r: 0.036, cut: [0.3, 1] }); }
      if (heap) k.at(q.heap.x, q.heap.y - 0.95, q.heap.z).pose('houSit').arm('R', { p: h, space: 'world', hand: 'grip' });
      c.fx('dust', { pos: [B.x, B.y + 0.1, B.z], at: col + 0.45, n: 50, size: [0.3, 0.6], colors: [0xb09a7a, 0x9a8a72, 0x8a8074], k: 0.4 });
      const dn = at(t, col, col + 0.75, 'in'); cv(c, { p: [C.p[0], C.p[1] - 0.12 * dn, C.p[2]], l: [C.l[0] + sw * 0.35, lerp(C.l[1], 1.15, dn), C.l[2]], fov: lerp(C.fov, 36, dn), roll: sw * 0.05 }); c.hand(0.025); c.shake(0.25 * hit(t, col + 0.7, 4)); c.clip(0.1, 900); c.shadow([B.x - 1, lerp(3, 1, dn), B.z + 1], lerp(6, 4.5, dn)); c.focus([B.x, B.y + 2, B.z], 0.15);
      c.say(x, '小猴'); c.say(k, '悟空');
    } },
    // ———————————————————————————————— 3-5 流星雨
    { ...S('3-5'), run(t, u, c) {
      const s = c.set('huaguo', { mode: 'night', petals: 0, rain: at(t, 0.45, 1.3), rainT: t - 0.45 }), on = at(t, 0.5, 1.3), fl = on * clamp(0.62 + 0.3 * Math.sin(c.T * 17) * Math.sin(c.T * 9.3) + 0.35 * wob(c.T * 5, 2));
      c.key({ dir: [-0.45, 0.75, -0.5], col: 0x9cc4ff, int: 0.2 + 2.0 * fl }); c.hemi({ sky: 0x7fa8f0, gnd: 0x20243a, int: 0.06 + 0.3 * on }); c.rim({ col: 0xb0d0ff, int: 0.25 + 1.5 * fl }); c.fog({ col: 0x0a1630 });
      const Z = 1.9, x = c.actor('xiaohou').at(0.55, s.height(0.55, Z), Z).face([-5, 0, -9]).pose('houSit').pose('houLookup', at(t, 1.5, 2.2)).mood('盼').gaze([-14, 26, -40], at(t, 0.5, 0.9));
      // 群猴一只只从石头后面探头
      const P = [[-3.6, -1.6, 0.9], [-2.9, -2.4, 1.3], [-4.7, -0.9, 1.7], [2.6, -2.6, 1.1], [3.4, -1.9, 1.9], [1.7, -3.6, 2.3], [-0.6, -4.4, 2.6], [4.6, -3.2, 1.5]]; c.fx('houqun', { list: P.map(([X, Q, T0]) => ({ pos: [X, s.height(X, Q), Q], yaw: 200 + 20 * hash(X), clip: 'peek', phase: at(t, T0, T0 + 0.8, 'lin'), rate: 0 })) });
      // 第 3 秒：一颗又圆又慢的，歪歪扭扭掉到山背后，弹了一下
      const m = clamp((t - 2.7) / 1.0), b = clamp((t - 3.7) / 0.55); if (t > 2.7 && t < 4.4) c.fx('huaguo_dian', { p: b > 0 ? [-7.5 - 1.5 * b, 0.2 + 5.2 * b * (1 - b) * 1.4, -20] : [lerp(9, -7.5, m) + 0.6 * Math.sin(m * 14), lerp(19, 0.2, m * m), -20], r: 0.42, k: 1.3 * (1 - at(t, 4.15, 4.4)), col: [0.45, 0.75, 1] });
      c.bang(3.7, 0.10, 6, [0.5, 0.7, 1]); c.shake(0.05 * hit(t, 3.7, 5));
      const q = at(t, 0, 5, 'inOut'); c.cam([1.55, s.height(1.55, 4.2) + lerp(0.42, 1.05, q), lerp(4.0, 4.5, q)], [-0.9, lerp(1.5, 3.3, q), -4], 54); c.clip(0.06, 1500); c.shadow([0.4, 0.6, 0.5], 5); c.focus(x.point('eye'), 0.1); c.say(x, '小猴');
    } },
    // ———————————————————————————————— 6-2 末尾：没有灯的山
    { ...S('6-2'), run(t, u, c) {
      const s = c.set('huaguo', { mode: 'frost', mist: 0.12 }), k = at(t, 2.2, 3, 'expo'), C = s.cams['全貌']; cv(c, mixCam({ p: [-620, 60, 300], l: [30, -10, -8], fov: 50 }, { p: C.p, l: [-14, -8, -26], fov: 40 }, k)); c.clip(2, 2000); c.shadow([2, -25, -5], 62);
      // 近乎全黑里只留一条边：光从山背后擦过来
      c.key({ dir: [0.35, 0.8, -0.45], col: 0x8fb4e8, int: 0.34 }); c.hemi({ int: 0.22 }); c.rim({ col: 0x9cc4f4, int: 0.2, dir: [0.5, 0.6, -0.7], p: 2.2 }); c.fog({ dens: 0.0012 });
    } },
    // ———————————————————————————————— 6-4 只剩胖马的光
    { ...S('6-4'), run(t, u, c) {
      const s = c.set('huaguo', { mode: 'frost', moteAt: [-0.4, 0.9, 2] }), P = [1.9, s.height(1.9, 0.2), 0.2], q = at(t, 0, 7.6, 'inOut'), L = c.line(0);
      const m = c.actor('pangma').at(...P).face(-28).pose('side').mood('疲倦').pulse(t, 0.42, 0.55, 13).lamp(c, 0, 1.5), g = m.glowK ?? 0.5;
      const h = c.fx('houqun', { mode: 'huddle', c: P, yaw: -28, ground: s.height, gap: [300, 40], frost: 0.45 }); c.fx('tanzi', { over: { c: P, r: [0.6, 0.98, 0.78], yaw: -28 }, size: [1.0, 1.15], shift: [-0.42, 0], lift: 0.05, k: 1, frost: 0.45 }); // 仅有的一张草毯盖在他身上
      const x = c.actor('xiaohou').at(h.seat.x - 0.12, s.height(h.seat.x, h.seat.z), h.seat.z + 0.1).face([h.seat.x - 1.6, 0, h.seat.z + 3]).pose('houHug').mood('冷').u('uFrost', 0.45).shiver(0.7); const e = x.point('eye');
      x.gaze([e.x - 3.5, 7, e.z + 7], at(t, L.at - 0.5, L.at) * (1 - at(t, 5.0, 5.5))).gaze([e.x - 0.55, 0, e.z + 1.0], at(t, 4.9, 5.5)).tail({ side: -120, lift: -20 });
      cv(c, mixCam({ p: [-3.6, 1.55, 6.6], l: [0.6, 0.75, -0.4], fov: 32 }, { p: [e.x - 0.95, e.y + 0.10, e.z + 1.15], l: [e.x + 0.10, e.y - 0.04, e.z - 0.05], fov: 26 }, q)); c.clip(0.06, 900); c.shadow([P[0] - 0.6, 0.5, P[2]], lerp(4, 1.6, q)); c.focus(e, 0.15 + 0.25 * q);
      // 胖马的光也从侧面托一下他的脸
      c.light(1, [e.x + 0.55, e.y + 0.12, e.z + 0.25], 0x9fd0ff, 0.9 * g); c.say(x, '小猴');
    } },
    // ———————————————————————————————— 7-6 指尖上与山顶上，隔着一臂的黑
    { ...S('7-6'), run(t, u, c) {
      const L4 = c.line(4), cl = L4.at + 0.7, s = c.set('huaguo', { mode: 'frost', moteAt: [0, 2, 2] }), g = s.height(0, 0.4), shut = at(t, cl, cl + 2.0, 'inOut'), warm = 1 - at(t, cl + 0.1, cl + 1.5);
      // 上半：巨掌从右上方伸进来，掌心朝天；悟空趴在指尖上往下探头
      const h = c.actor('foshou').scale(8).pose('flat').pose('relax', 0.35).pose('cup', shut).aim([-1, -0.10 + 0.25 * shut, 0.32], [0.06, 1, 0.25]).rock(at(t, cl, cl + 2.4)); h.at(0, 0, 0); const o = h.point('tip2'); h.at(V(-0.55, g + 1.95 + 3.7 * shut, 0.1).sub(o)); const T1 = h.point('index2');
      const k = wk(c, 'bagua').scale(1.5).at(T1.x + 0.55, T1.y + 0.42, T1.z + 0.25).face([-4, 0, 2.6]).pose('prone').gaze([0.1, g + 0.8, 0.6]); k.at(k.w.p.clone().add(h.point('tip1').add(V(-0.05, 0.34, 0.40)).sub(k.point('eye')))); const ek = k.point('eye'); moodOf(k, '心疼', 0.7);
      // 下半：石头上仰着头的小猴，胖马冰蓝的光
      const x = c.actor('xiaohou').at(-0.35, g, 0.5).face([-1.0, 0, 6]).pose('houLookup').mood(t > c.line(3).at - 0.6 ? '好奇' : '盼').u('uFrost', 0.45).gaze(ek).gaze([-1.6, g + 2.4, 3.2], at(t, cl + 0.9, cl + 2.2)), ex = x.point('eye');
      c.actor('pangma').at(0.75, g, -0.1).face(-60).pose('side').mood('疲倦').pulse(t, 0.45, 0.6, 12).lamp(c, 0, 0.9);
      c.light(1, [ex.x - 0.05, ex.y + 0.75, ex.z + 0.55], 0xffa468, 0.7 * warm * (1 - 0.4 * hit(t, c.line(3).end + 0.2, 1.6)), 0); c.light(2, [ek.x - 0.15, ek.y - 0.10, ek.z + 0.45], 0xffa468, 0.9 * warm, 0);
      for (const n of ['eyeL', 'eyeR']) { const p = k.point(n); c.fx('huaguo_dian', { key: n, p: p.clone().add(V(0, -0.01, 0.05)), r: 0.022, k: 1.6 * warm, col: [1, 0.3, 0.07] }); }
      const dn = at(t, cl + 0.3, 13, 'inOut'); cv(c, mixCam({ p: [-0.75, g + 1.15, 5.6], l: [0.0, g + 1.42, 0], fov: 32 }, { p: [ex.x - 0.75, ex.y + 0.02, ex.z + 1.15], l: [ex.x + 0.16, ex.y + 0.03, ex.z], fov: 27 }, dn)); c.hand(0.005); c.clip(0.08, 900); c.shadow([0, g + 2, 0], 4); c.focus(lerp(5.4, 1.35, dn), 0.05 + 0.2 * dn); c.light(3, [ex.x - 0.7, ex.y + 0.3, ex.z + 0.6], 0x8fb8f0, 0.32 * (1 - warm), 0); c.rim({ int: 0.55, dir: [-0.4, 0.8, -0.6] });
      c.say(x, '小猴'); c.say(k, '悟空');
    } },
    // ———————————————————————————————— 7-7 五座山峰拢着一盏灯（全片最重要的一格）
    { ...S('7-7'), run(t, u, c) {
      const cut = 3.0, k = at(t, 1.2, 3.8, 'inOut'), thaw = Math.max(0.001, at(t, 2.6, 8, 'lin')), sh = clamp(Math.max(0, ...[7.95, 8.35, 8.75, 9.12].map((a) => hit(t, a, 9)))) * at(t, 7.9, 7.95);
      if (t < cut) {
        // 脸上落了一线橘红
        const s = c.set('huaguo', { mode: 'lamp', lamp: 0.25 * at(t, 2, 3), thaw, orb: false, twig: 0, key: false }), g = s.height(0, 0.4), x = c.actor('xiaohou').at(0.05, g, 0.5).face([-0.8, 0, 6]).pose('houLookup').mood('怕').mood('盼', at(t, 1.7, 2.4)).u('uFrost', 0.45 * (1 - at(t, 1.8, 3.2))).gaze([2.2, 9, 5], at(t, 1.55, 2.1)), e = x.point('eye');
        cv(c, mixCam({ p: [e.x - 0.55, e.y + 0.02, e.z + 1.15], l: [e.x, e.y - 0.01, e.z], fov: 24 }, { p: [e.x - 0.62, e.y - 0.16, e.z + 1.25], l: [e.x + 0.02, e.y + 0.14, e.z], fov: 26 }, at(t, 1.9, cut, 'inOut'))); c.clip(0.06, 900); c.shadow([0, g + 0.5, 0.5], 0.9); c.focus(e, 0.4);
        c.key({ dir: [0.85, 0.75, 0.28], col: 0xff9a5c, int: 0.1 + 4.4 * at(t, 1.4, 2.7) }); c.hemi({ int: 0.10 }); c.fill({ int: 0.08 });
        const p = c.actor('pangma').at(0.95, g, -0.5).face(-60).pose('side').mood('睡').pulse(t, 0.4 * (1 - at(t, 0.5, 1.2)) + 0.5 * hit(t, 0.35, 5), 0.2); p.lamp(c, 0, 0.8); return;
      }
      // 全貌：下方是小小的花果山，上方五座山峰像五根手指，拢着一盏橘红的灯
      const s = c.set('huaguo', { mode: 'lamp', lamp: k, thaw, thawFrom: [-6, 16, 2], sunR: 3.6, twig: 0, laugh: sh, key: false, near: false }), q = at(t, cut - 0.9, 4.2, 'out3'), cam = { p: [lerp(-128, -196, q), lerp(-14, 2, q), lerp(60, 94, q)], l: [lerp(6, 4, q), lerp(20, 10, q), -8], fov: 43 };
      const D = V(cam.p[0] - 4, 0, cam.p[2] + 8).normalize(), h = c.actor('foshou').scale(92).pose('hold').pose('cup', 0.35).pose5({ spread: 0.35 }).aim([D.x * 0.02, 1, D.z * 0.02], [D.x, 0.10, D.z]).rock(1, { heat: 0.10 * k }).palmAt([3 - D.x * 14, 44, -8 - D.z * 14]), LP = h.point('lamp').addScaledVector(D, 2); h.lamp(0.42 * k, { r: 0.045, at: LP, shake: sh }); s.set({ sunAt: LP }, c);
      cv(c, cam); c.clip(2, 2500); c.shadow([4, -25, -5], 62); c.key({ dir: [-0.55, 0.8, 0.25], col: 0xffa26a, int: 5.4 * k }); c.fill({ col: 0x5f9ac0, int: 0.7 }); c.hemi({ int: 0.5 }); c.rim({ col: 0xffa060, int: 0.7 * k, dir: [0.1, 0.9, -0.5], p: 2.6 }); c.rays(LP, 0.35 * k, [1, 0.45, 0.18], 0.7, 1.1);
      // 灯亮稳了：一圈极淡的泥金石缝从它身后荡开，扫过整片天，又隐去
      c.fx('tianque', { dir: LP.clone().sub(V(...cam.p)).toArray(), size: 0.13, fill: 89, seam: 0.05 * win(t, 4.3, 7.4, 0.6, 1.8), reach: 0.5 + 14 * at(t, 4.3, 7.2, 'out3'), gem: 0, glow: 0, star: 0 });
      // 最后两秒：小猴的后脑勺从画面下沿升上来，仰头看着
      if (t > 9.0) { const f = V(...cam.l).sub(V(...cam.p)).normalize(), r = V().crossVectors(f, V(0, 1, 0)).normalize(), up = V().crossVectors(r, f), x = c.actor('xiaohou').at(V(...cam.p).addScaledVector(f, 2.0).addScaledVector(r, -0.42).addScaledVector(up, lerp(-1.55, -1.12, at(t, 9.0, 10.0, 'out3')))).face([LP.x, 0, LP.z]).pose('houStand').head({ pitch: -10, roll: 10 * at(t, 10.4, 11) }).tint(0x140a06, 0.85); c.clip(0.4, 2500); c.say(x, '小猴'); }
    } },
    // ———————————————————————————————— 8-1 固定机位的五百年
    { ...S('8-1'), run(t, u, c) {
      const y = at(t, 0.3, 6, 'inOut'), run = 1 - at(t, 5.2, 6.1), se = 0.15 + 12 * at(t, 0.3, 5.9, 'inOut') + 0.55 * at(t, 5.6, 6.2), s = c.set('huaguo', { mode: 'lamp', years: 0.25 + 0.75 * y, season: se, seeds: at(t, 1.2, 7.5, 'lin'), sunR: 2.3, twig: 0, key: false }), C = s.cams['8-1'];
      cv(c, C); c.clip(0.1, 1500);
      const h = c.actor('foshou').scale(62).pose('cup').aim([0, 1, 0.10], [-0.12, 0.08, 1]).rock(1, { heat: 0.14 }).palmAt([20, 27, -100]), LP = h.point('lamp').add(V(0, 0, 2)); h.lamp(0.8, { r: 0.045, at: LP }); s.set({ sunAt: LP }, c);
      // 日影飞转：主光绕着转，越来越慢，最后停下来
      const f = 26 * at(t, 0.3, 6, 'inOut'); c.key({ dir: [0.45 + 0.75 * Math.sin(f) * run, 0.72, -0.55 + 0.35 * Math.cos(f) * run], col: 0xffac74, int: 3.0 + 0.7 * Math.sin(f * 2) * run }); c.shadow([0, 1.5, 0], 9);
      const a = s.anchors.seat, x = c.actor('xiaohou').at(a.x + 0.45, a.y + 0.22, a.z + 0.05).face([5, 0, 4]).pose('houSit').age(y).mood(y > 0.6 ? '老' : '平静').gaze([a.x + 4, 2.2, a.z + 6], 0.8), e = x.point('eye'); c.actor('pangma').scale(0.8).at(0.2, s.height(0.2, -1.6), -1.6).face(-35).pose('lie').mood('平静').fat(y).pulse(t, 0.18, 0.25); c.focus(e, 0.08); c.light(1, [e.x + 0.5, e.y + 0.5, e.z + 0.7], 0xffa870, 0.9, 0);
      // 左上：一根银白的枝条弯弯地通向五指山，枝上一粒米黄的灯笼光慢慢走来
      const g = at(t, 5.8, 7.2), w = at(t, 6, 9.5, 'lin'); if (g > 0) { const B = c.fx('huaguo_yinzhi', { pts: [[-150, 95, -210], [-95, 82, -190], [-48, 62, -165], [-12, 50, -140], [12, 44, -118]], k: 0.8 * g }); c.fx('huaguo_dian', { p: B.at(lerp(0.30, 0.52, w)).add(V(0, 0.9 + 0.12 * Math.abs(Math.sin(t * 5)), 0)), r: 0.75, k: 1.2 * g, col: [1, 0.86, 0.55] }); }
    } },
    // ———————————————————————————————— 8-4 前段：光升回老地方，五指张开
    { ...S('8-4'), run(t, u, c) {
      const s = c.set('huaguo', { mode: 'lamp', twig: 0, seeds: 1, key: false, years: 1, near: false, air: lerp(0.15, 1, at(t, 1.6, 3)) }), q = at(t, 0.3, 2.4, 'inOut'), open = at(t, 0.8, 2.8, 'inOut'), far = at(t, 1.7, 3.6, 'inOut'), P = V(16, 18, -58);
      // 巨掌的真实大小说不准（山有多大它就多大）：近处按 12 米搭，好让人站在里头；镜头后拉的同时按同样的倍数放大，画面上看不出接缝
      const z = Math.exp(lerp(0, Math.log(4.8), at(t, 1.7, 2.6))), h = c.actor('foshou').scale(12 * z).pose('cup').pose('release', open).aim([0.04, 1, 0.10], [-0.72, 0.25, 0.55]).rock(1, { heat: 0.10 * (1 - open) }).palmAt(P), pm = h.point('palm'), pd = h.dir('palm'), L0 = pm.clone().addScaledVector(pd, 1.6 * z).add(V(0, 1.6 * z, 0)), LP = L0.clone().lerp(pm.clone().add(V(0, 11.5 * z, 0)), Math.min(q, 0.75)).lerp(s.anchors.sun, at(t, 1.7, 3.0)); h.lamp(0.35, { r: 0.04, at: LP }); s.set({ sunAt: LP, sunR: lerp(0.10, 0.5, q) * lerp(1, 4.6, at(t, 1.7, 2.8)) }, c);
      const k = wk(c, 'bagua').scale(1.7 * z).at(pm.clone().addScaledVector(pd, 4.2 * z).add(V(0, -1.5 * z, 0))).face([-60, 0, 30]).pose('houSquat').pose('cheer', at(t, 0.9, 1.7)).lean([-16 * at(t, 1.4, 2.0), 0, 0]);
      const R = V(-0.86, 0.10, 0.50).normalize(), near = { p: pm.clone().addScaledVector(R, 13 * z).add(V(0, 0.4 * z, 0)).toArray(), l: pm.clone().add(V(0, 2.5 * z, 0)).toArray(), fov: 40 };
      cv(c, mixCam(near, { p: [-150, 26, 60], l: [6, 6, -28], fov: 42 }, far)); c.clip(0.5, 2500); c.shadow(pm.clone().lerp(V(2, -20, -10), far), lerp(9, 80, far)); c.key({ dir: LP.clone().sub(pm).normalize().lerp(V(-0.4, 0.75, -0.3), Math.max(0.7, far)).toArray(), int: 6.5 }); c.hemi({ int: 0.5 }); c.fill({ int: 0.6 }); { const e = k.point('eye'); c.light(1, e.clone().addScaledVector(R, 1.6 * z).add(V(0, 1.2 * z, 0)).toArray(), 0xffb070, 5 * z * z * (1 - far), 6 * z); }
    } },
    // ———————————————————————————————— 8-6 第一次满天星
    { ...S('8-6'), run(t, u, c) {
      const s = c.set('huaguo', { mode: 'stars', stars: 3, seeds: 1, wish: 2, years: 1 }), A = s.anchors, W = A.wish, L = c.line(1), pr = at(t, 2.0, 2.7), op = at(t, 2.7, 3.3), up = at(t, 3.1, 3.8), wv = Math.sin((t - 3.6) * 7) * win(t, 3.6, 5.4, 0.2, 0.4);
      const sd = V(W.x - A.seat.x, 0, W.z - A.seat.z).normalize(), sr = V(-sd.z, 0, sd.x), o = c.actor('xiaohou').at(A.seat.clone().addScaledVector(sr, 0.66).addScaledVector(sd, 0.02)).face([W.x, 0, W.z]).pose('houSit').age(1).mood('老').gaze(W, 0.6), x = c.actor('xiaomaohou').scale(1.6).at(A.seat.x, A.seat.y + 0.15, A.seat.z).face([W.x, 0, W.z]).pose('houSit').gaze(W).wink('L', 1);
      const E = nieHand(x, W, { fwd: 0.33, out: 0.24 }); pov(c, x, W, E); const cm = nieA(E, W), f = V(...cm.l).sub(V(...cm.p)).normalize(), r = V().crossVectors(f, V(0, 1, 0)).normalize(), uu = V().crossVectors(r, f), H0 = x.point('handR').clone();
      // 老猴的手从右边伸进来，把小手按下、摊开、举高，左右摇一摇
      const hx = H0.clone().addScaledVector(uu, -0.05 * pr * (1 - up) - 0.05 * up).addScaledVector(r, 0.035 * wv), nx = { p: hx, space: 'world', pole: [0.9, -0.8, 0], fingers: [0.12 * wv, 1, 0.1], palm: [0, 0, 1], hand: 'palm' }; if (pr > 0) x.arm('R', nx, Math.max(pr * 0.6, op)); if (op > 0) x.hand('R', 'palm', op);
      o.arm('R', { p: hx.clone().addScaledVector(r, lerp(0.35, 0.045, pr)).addScaledVector(uu, lerp(-0.25, -0.05, pr)), space: 'world', pole: [0.9, -0.8, 0], fingers: [-0.7, 0.6, 0.3], palm: [-0.5, 0, 0.9], hand: 'relax' }, Math.max(pr, 0.001));
      c.shadow([A.seat.x, A.seat.y + 0.6, A.seat.z], 0.9); c.focus(lerp(0.3, 60, at(t, 4.7, 5.6, 'inOut')), 0.10); c.key({ dir: [0.5, 0.5, 0.25], int: 1.1 }); c.light(0, V(...cm.p).addScaledVector(r, 0.12).addScaledVector(uu, 0.16).toArray(), 0xffb890, 0.05, 0); void L; c.say(o, '老猴');
    } },
    X('mini', (t, u, c) => { const g = c.fx('huaguo_mini', [{ sun: 1 }, { sun: 0, lamp: 1 }, { sun: 0, green: 0, dark: 0 }, { sun: 0, green: 0, dark: 1 }][Math.floor(t) % 4]); g.root.position.set(0, 0, 0); c.cam([-134, -2, 60], [7, -13, -27], 52); c.clip(1, 2000); c.key({ dir: [-0.42, 0.72, -0.55], int: 5, col: 0xffd0a0 }); c.hemi({ int: 0.6 }); }),
    X('thaw', (t, u, c) => { const s = c.set('huaguo', { mode: 'lamp', thaw: Math.max(0.001, t / 5), thawFrom: [-6, 16, 2], near: t < 0 }); c.view(s.cams['全貌']); c.clip(1, 2000); c.key({ dir: s.FAR_KEY, int: 5 }); c.shadow([2, -25, -5], 62); }),
    X('fall', (t, u, c) => { const s = c.set('huaguo', { mode: t > 2 ? 'frost' : 'day' }), F = s.anchors.fall; t > 3 ? c.cam([-52, -84, 40], [-30, -70, 10], 50) : c.cam([F.x - 22, F.y + 4, F.z + 24], [F.x, F.y - 7, F.z], 45); c.clip(1, 2000); if (t > 2) { c.key({ int: 1.5, dir: s.FAR_KEY }); c.hemi({ int: 0.4 }); } s.set({ near: false }, c); }),
    X('pt', (t, u, c) => { const s = c.set('huaguo', {}); for (const [n, l] of [['wukong', 'shihou'], ['xiaohou', 'young']]) for (const q of ['houStand', 'houSit', 'houRide']) { const w = c.actor(n).look(l).at(1, 0, 2).face(90).pose(q); if (t === 1) console.log('# ' + n + q + ['eye', 'neck', 'hips', 'crown', 'handR', 'footL'].map((k) => ' ' + k + ' ' + w.point(k).toArray().map((v) => v.toFixed(2)).join()).join('')); } c.cam([5, 1, 2], [1, .8, 2], 30); }),
    X('dbg', (t, u, c) => { const s = c.set('huaguo', {}); c.view(s.cams[t > 2 ? '全貌' : '0-3'].b || s.cams['全貌']); c.clip(0.1, 1500); if (t === 1 || t === 3) setTimeout(() => { const L = []; s.root.traverse((m) => { if (!m.isMesh || !m.visible) return; let p = m.parent, v = true; while (p) { v &&= p.visible; p = p.parent; } if (!v) return; const n = (m.geometry.index?.count || m.geometry.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : m.geometry.isInstancedBufferGeometry ? m.geometry.instanceCount : 1); L.push([Math.round(n / 1000), m.castShadow ? 'S' : '-', m.isInstancedMesh ? 'I' + m.count : '', [...m.geometry.boundingSphere?.center.toArray() || []].map((x) => x | 0).join()].join(' ')); }); console.log('# tri ' + L.sort((a, b) => parseInt(b) - parseInt(a)).slice(0, 24).join(' | ')); }, 0); }),
  ],
};
const SH = LAB.shots; export default LAB;
void DEG; void has; void THREE; void smooth; void moodOf;
