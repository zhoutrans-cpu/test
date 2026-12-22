// 凌霄殿实验台：每一镜一个实验镜头，id 就是镜号。人物只摆了姿态，机位 / 运镜 / 布光 / 后期可整段照抄。
import '../src/sets/lingxiao.js';
import '../src/fx/index.js';
import { SHOTS } from '../src/script.js';
import { tileToss, pullBack } from '../src/sets/lingxiao.js';
import { V, at, kf, hit, win, smooth, lerp, clamp, wob, path } from '../src/lib/util.js';
import { guan, taibai, yudi, wukong } from './s_lingxiao_tishen.js';

const S = (id, run, of = id) => ({ ...SHOTS.find((s) => s.id === of), id, run });
/** 殿A 的四次共用：机位、倒影、阴影范围 */
const dianA = (c, s, k = 0) => { c.view(s.cams['殿A'], s.cams['殿A推'], k); c.mirror(0, 1); c.shadow([0, 2, 0], 16); };
/** 第六幕的殿内：灯河更亮、殿身压下来一档，人才站得住 */
const DUSKY = { hemi: { int: 0.95 }, key: { int: 1.1, shadow: 0.7 }, fill: { int: 0.2 }, env: { k: 0.4 }, post: { exposure: 1.05, con: 1.16 } };

export default { shots: [
  // —————————————————————— 殿A 第一次：地上冒出一根棍子
  S('3-1', (t, u, c) => {
    const s = c.set('lingxiao', { tile: tileToss(t, 1.5, c.line(0).at - 0.35) }); dianA(c, s, at(t, c.dur - 2.2, c.dur + 0.4));
    guan(c, s, at(t, 3.0, 3.45)); taibai(c, s.anchors.taibai, 0.5); yudi(c, s);
    // 棍子：冒头、左晃、右晃、缩回半截
    const h = kf(t, [[1.5, -0.2], [1.62, 1.15, 'out'], [2.0, 1.0], [2.9, 1.0], [3.2, 0.5]]), a = 0.24 * Math.sin((t - 2.0) * 7) * win(t, 1.9, 2.9, 0.15); if (t > 1.5) c.fx('ruyi', { from: [0, -1.4, 0], to: [a, h, 0], thick: 3, gold: 1 }); c.light(0, [0.9, 1.6, 1.6], 0xffe2a8, 3 * at(t, 1.5, 1.7), 4);
  }),
  // —————————————————————— 殿A 第二次：万马穿殿
  S('3-4', (t, u, c) => {
    const k = win(t, -9, 2.3, 0.5), s = c.set('lingxiao', { wind: k, sway: Math.max(0.5 * hit(t, 2.2, 0.8), 0.35 * k) }), A = s.anchors; dianA(c, s);
    // 帽子从各人头上飞走、落一地；百官头上从此只剩发髻
    const mao = c.fx('guanmao', { places: A.officials, t, t0: 0.05, avoid: [0.95, 3.4, 1.25] }); guan(c, s, 0, 1.25 * k * (0.8 + 0.2 * Math.sin(t * 9)), { off: mao.off, bow: 0.55 * at(t, 4.3, 5.0) });
    taibai(c, A.taibai, 0.5)?.hat?.(0.7 * at(t, 1.5, 2.3)); yudi(c, s).curtain({ sway: 0.25 + 0.75 * k, gust: 1.5 * k + 0.5 * hit(t, 2.3, 1.2) });
    // 彗星一样的马群：从左边柱后冲进来、右边柱后冲出去，两秒多过完。冰身压在前，光尾压在后
    if (t < 3.2) { const run = { path: [[-70, 3.2, -4.5], [-20, 3.0, -2.6], [0, 3.6, -1.6], [20, 3.2, -2.8], [80, 3.8, -5]], dist: 62 + t * 40, wave: 1.3 };
      c.fx('tianmaqun', { ...run, n: 95, len: 70, spread: [2.4, 1.7], tail: 5, scale: 1.45, glow: 1.7, width: 0.8 }); c.fx('tianmaqun', { ...run, key: 'wei', n: 170, len: 70, spread: [3.0, 2.6], tail: 20, body: false, width: 0.38, glow: 1.5, wave: 4 }); c.fx('motes', { key: 'xing', pos: [0, 3.4, -1], area: [13, 3, 4], n: 420, colors: [0xbfe4ff, 0xffffff, 0x7fc0ff], int: 2.4 * k, k: 1 }); }
    if (k > 0) { c.light(0, [-4 + 6 * Math.sin(t * 5), 4.2, 0], 0x8fd0ff, 42 * k, 26); c.light(1, [5 - 5 * Math.sin(t * 4), 4.2, -1], 0x8fd0ff, 42 * k, 26); c.shake(0.05 * k); c.look({ key: { int: 0.55 }, hemi: { int: 0.42 }, env: { k: 0.3 }, post: { exposure: 0.72, con: 1.2 } }, k); s.set({ glow: 1 - 0.45 * k }, c); }
    // 静下来以后，天上掉下一只靴子，端端正正站好
    if (t > 2.6) { const b = clamp((t - 2.6) / 0.42), h = 6 * (1 - b * b) + 0.35 * Math.max(0, Math.sin(Math.PI * clamp((t - 3.02) / 0.3))); c.fx('ts_luan', { t: -1, xue: { p: V(0.95, h, 3.4), rz: (1 - b) * 5 + 0.35 * hit(t, 3.02, 6) * Math.sin((t - 3.02) * 22), ry: 0.5 } }); }
  }),
  // —————————————————————— 殿A 第三次：金柱停在玉帝鼻尖前一寸
  S('5-11', (t, u, c) => {
    const t0 = 0.25, s = c.set('lingxiao', { tile: tileToss(t, t0, c.line(0).at - 0.3, { to: [-2.0, 2.4], up: 2.4 }), sway: 0.6 * hit(t, 0.7, 0.9), cut: 1 }), A = s.anchors, p = A.pillar; dianA(c, s);
    guan(c, s, at(t, 1.5, 1.95)); taibai(c, A.taibai, 0.5); yudi(c, s);
    if (t > t0) c.fx('ruyi', { from: p.a, to: p.a.clone().lerp(p.b, at(t, t0, 0.7, 'out3')), thick: p.r / 0.0225, gold: 1 }); c.light(0, [1.6, 3.2, -4.2], 0xffe2a8, 9 * at(t, t0, 0.7), 8); c.shake(0.12 * hit(t, 0.7, 7));
    if (t > 1.0) wukong(c, p.sit).turn(24).pose('sit');
  }),
  // —————————————————————— 挥A
  S('6-1', (t, u, c) => {
    const s = c.set('lingxiao', { cut: 1, lampK: 1.7, halo: 1.5 }), W = s.anchors.sill, h = s.cams['挥A'], k = at(t, 1.0, 6.0, 'io5'); c.look(DUSKY);
    const w = wukong(c, W).turn(180).mood?.('得意') || wukong(c, W).turn(180);
    w.arm('L', { p: [0.02, 0.32, 0.5], pole: [1, -0.5, 0], fingers: [-0.3, 0.8, 0.3], palm: [-0.9, 0, -0.2], hand: 'palm' }, at(t, 2.4, 3.2)).arm('R', { p: [0.30, 0.90, 0.16], pole: [1, 0, 0], fingers: [0, 1, 0], palm: [0, 0, 1], hand: 'palm' }, at(t, 3.4, 4.6));
    const a = lerp(0.42, Math.PI + 0.1415, k), r = lerp(4.9, 4.4, k); c.cam([W.x + Math.sin(a) * r, lerp(W.y + 1.35, h.p[1], k), W.z + Math.cos(a) * r], [lerp(-0.2, h.l[0], k), lerp(W.y + 1.25, h.l[1], k), lerp(W.z, h.l[2], k)], lerp(30, h.fov, k));
    c.key({ dir: [0.55, 0.6, 0.75], col: 0xfff0d8, int: 2.6 }); c.fill({ dir: [0.6, 0.2, -1], col: 0x9db8ff, int: 0.9 }); c.rim({ col: 0xfff0d4, int: 1.5, dir: [0.2, 0.5, -1], p: 2.6 });
    c.focus(V(W.x, W.y + 1.3, W.z), 0.75); c.shadow([W.x, W.y + 0.8, W.z], 2.4);
  }),
  // —————————————————————— 太白第一次忘了扶帽子
  S('6-3', (t, u, c) => {
    const s = c.set('lingxiao', { cut: 1 }), A = s.anchors, T = A.taibaiBack, q = V(0.62, A.sill.y, A.sill.z); c.look(DUSKY);
    const w = taibai(c, T, 0.32), m = wukong(c, q).turn(180).arm('R', { p: [0.30, 0.90, 0.16], pole: [1, 0, 0], fingers: [0, 1, 0], palm: [0, 0, 1], hand: 'pinch' });
    w?.hat?.(0.8).mood?.('难过', at(t, 0.6, 1.6)).head({ pitch: 6 + 20 * at(t, 1.5, 3.0) }); c.view(s.cams['6-3'].a);
    c.key({ dir: [-0.5, 0.75, 0.6], col: 0xfff2de, int: 2.2 }); c.rim({ col: 0xbcd0ff, int: 1.3, dir: [0.5, 0.4, -1], p: 2.6 });
    c.focus(lerp(4.05, 9.0, at(t, 2.3, 2.95)), 1.1); c.shadow([T.x, T.y + 1.3, T.z], 2.2);
  }),
  // —————————————————————— 这些灯，是谁家的
  S('6-5', (t, u, c) => {
    const close = t > 1.15 && t < 3.05, s = c.set('lingxiao', { cut: 1, near: close ? 1 : 0, halo: close ? 0.7 : 1, lampK: close ? 1.45 : 1.25, seatLamp: lerp(1, 0.55, at(t, 3.2, 8)) }), A = s.anchors, q = s.cams['6-5'], k2 = at(t, 4.0, c.dur, 'io'); c.look(DUSKY, 0.8); yudi(c, s); guan(c, s);
    wukong(c, A.wukongLow).turn(180 - 8).head({ pitch: -30 * at(t, 0.2, 1.2) * (1 - 0.7 * at(t, 2.0, 3.2)), yaw: 14 * Math.sin(t * 1.4) * win(t, 0, 2.6, 0.6) });
    // ① 越过他的肩仰看满殿的灯 → ② 切近景：每一盏灯的柄上都有一小截折断的枝 → ③ 切回肩后，压下来看御座，慢慢推到珠帘
    if (t < 1.15) c.view(q.a); else if (close) c.view(q.deng, q.deng2, at(t, 1.15, 3.05, 'lin'));
    else c.view(q.b, q.c, k2);
    if (close) { c.focus(s.NEAR, 0.4); c.post({ exposure: 0.74, con: 1.22 }); } else c.focus(A.nose, lerp(0.25, 0.7, k2)); c.mirror(0, 1); c.shadow([0, 2, -2], 9);
  }),
  // —————————————————————— 让让，你坐在人家灯上了 → 掷棒
  S('6-6', (t, u, c) => {
    const thr = 4.7, hitT = 5.3, s = c.set('lingxiao', { broken: at(t, hitT, hitT + 2.2, 'lin'), sway: 0.9 * hit(t, hitT, 0.35) * at(t, hitT, hitT + 0.2), cut: 1, seatLamp: 1.3 }), A = s.anchors, q = s.cams['6-6'], aside = at(t, 3.25, 4.45, 'io'); c.look(DUSKY);
    yudi(c, s, at(t, 1.95, 3.15, 'io'), aside).curtain({ calm: 1, sway: 0.16 }); // 起身要慢，珠串跟着头走，只余一点微晃
    wukong(c, A.front).turn(236).head({ pitch: 26 * (1 - at(t, 0.7, 1.2)) });
    if (t < thr) c.view(q.a, q.b, at(t, 0, thr)); else if (t < hitT + 0.2) c.view(q.c, q.d, at(t, thr, hitT + 0.2, 'io')); else c.view(q.d, q.e, at(t, hitT + 0.2, c.dur + 1.5, 'io')); c.shake(0.35 * hit(t, hitT, 4)); c.shadow([0, 3.2, -7], 4); c.post({ radial: 0.2 * win(t, thr, hitT + 0.3, 0.2) });
    if (t > thr) { const y = lerp(3.4, 27, clamp((t - thr) / (hitT - thr))) + Math.max(0, t - hitT) * 60; c.fx('ruyi', { from: [A.front.x, y - 1.6, A.front.z], to: [A.front.x, y + 1.6, A.front.z], thick: 5, flow: 1 }); } c.bang(hitT, 0.12, 7);
  }),
  // —————————————————————— 都回家去：灯河倒流，冲出殿顶（前段，约到 4.5 秒；之后是小世界点亮与东海）
  S('6-7', (t, u, c) => {
    const s = c.set('lingxiao', { broken: 1, flow: at(t, 0.3, 7.5, 'lin'), big: at(t, 0.1, 3.4, 'lin'), roof: t > 2.35 ? 1 : 0, lantern: 1.1, dark: 0.85 * at(t, 2.0, 3.0), seatLamp: 1 - at(t, 0, 0.4), cut: 1, tree: lerp(0.25, 1, at(t, 4, 7.5)), lampK: 1.4 }), q = s.cams['6-7']; c.look(DUSKY);
    c.cam(kf(t, q.p.map(([a, p]) => [a, p, 'lin'])), kf(t, q.l.map(([a, p]) => [a, p, 'lin'])), q.fov); c.clip(0.2, 5000); if (t < 3) c.focus(V(0, 27, -5.5), 0.3); c.light(0, [0, 25, -5.5], 0xffe9c4, 40, 30);
  }),
  // —————————————————————— 殿A 第四次：天黑了
  S('6-8', (t, u, c) => {
    const s = c.set('lingxiao', { broken: 1, flow: lerp(0.62, 1, at(t, 0, 5)), seatLamp: 0, dark: at(t, 0.1, 6.6, 'lin'), cut: 1, tree: 1 }), A = s.anchors; dianA(c, s);
    guan(c, s); taibai(c, A.taibai, 0.5); yudi(c, s, 1, 1).starlight(at(t, 2.5, 5)); wukong(c, A.wukong68).turn(-28); c.fx('motes', { pos: [0, 4, 2], area: [15, 8, 22], n: 260, colors: [0xcfdcff, 0xe8ecff, 0xcfdcff], int: 0.9, k: at(t, 1.5, 4) }); c.light(0, A.wukong68.clone().add(V(-0.1, 0.95, 0.4)), 0xfff4e0, 1.5, 7);
  }),
  // —————————————————————— 窗边：把桃挂回去
  S('6-9', (t, u, c) => {
    const L = c.line(0), hang = Math.max(6.0, L.end + 0.5), cut = hang - 1.0, s = c.set('lingxiao', { broken: 1, flow: 1, seatLamp: 0, dark: 1, cut: 1, tree: 1, zhi: 1 }), A = s.anchors, W = A.sill, q = s.cams['6-9'], H = A.hold.clone();
    const k = at(t, hang - 0.7, hang), P = H.clone().lerp(A.tao, k); P.y += 0.18 * Math.sin(k * Math.PI); s.set({ tao: { p: P, halo: 1.4, k: 0.55 + 0.5 * hit(t, hang, 2), cone: at(t, 0.5, 1.4) }, isle: at(t, hang + 0.1, hang + 1.2) }, c);
    // 人站在窗沿上，双手捧桃；挂上去以后手慢慢放下
    const off = at(t, hang + 0.35, hang + 1.4), hand = (x, a) => ({ p: P.clone().add(V(x, -0.07, 0.02)), space: 'world', pole: a, hand: 'palm' });
    wukong(c, W).turn(180).mood?.('心疼', 0.6)?.arm('L', hand(-0.10, [1, -1, 0]), 1 - at(t, hang - 0.7, hang - 0.3)).arm('R', hand(0.10, [1, -1, 0]), 1 - off).head({ pitch: lerp(26, -14, k) });
    if (t < 1.45) c.view(q.a, q.a2, at(t, 0, 1.6, 'lin'));                    // ① 桃光照脸
    else if (t < cut) {                                                       // ② 硬切：他的眼睛。越过掌心的桃，顺着光一路沉下去，沉到岛边那个小影子面前
      const n = at(t, 2.0, 4.5, 'io'), w = at(t, 2.0, 3.5), p = V(...q.b.p).lerp(V(...q.b2.p), n), l = V(...q.b.l).lerp(V(...q.b2.l), w); p.y -= 0.35 * at(t, 4.4, cut, 'lin'); c.cam(p, l, lerp(q.b.fov, q.b2.fov, n)); if (n > 0.5) c.light(1, A.kid.clone().add(V(0.4, 2.2, 1.2)), 0xfff0cf, 3.2, 7);
    } else c.view(q.c, q.d, at(t, cut, c.dur, 'io'));
    c.light(0, P.clone().add(V(0, 0.30, -0.12)), 0xfff0cf, 1.1, 5); c.light(2, [0.4, 5.6, -24.6], 0xaec6ff, t < cut ? 0 : 7, 9); c.shadow([W.x, W.y + 0.8, W.z], 2.4); c.rim({ col: 0xbcd2ff, int: 3.2, dir: [0.1, 0.5, -1], p: 2.0 }); c.fill({ dir: [-0.4, 0.5, 1], col: 0x7f9ad8, int: 0.38 });
  }),
  // —————————————————————— 那不是夜空，是一张脸
  S('7-1', (t, u, c) => {
    const v = pullBack(t / c.dur), z = v.p[2], out = at(z, 26, 60), s = c.set('lingxiao', { broken: 1, flow: 1, seatLamp: 0, dark: 1, cut: 1, roof: z > 24 ? 1 : 0, lantern: 1, zhi: 1, tao: { cone: 0.4 * (1 - out), p: [0.58, 3.98, -22.83] }, tree: 1 - at(t, 0.8, 3.2), treeK: 1 - at(t, 0.8, 3.8), home: 1 - at(t, 0.8, 3.4) }), A = s.anchors;
    wukong(c, A.sill).turn(180).pose('sit'); c.cam(v.p, v.l, v.fov); c.clip(0.3, 9000); c.light(0, A.tao, 0xfff0cf, 6, 14); c.light(1, [0, 22, -5.5], 0xffdca8, 5 * out, 34); c.key({ int: 0.12 * (1 - 0.75 * out) }); c.look({ env: { k: 0.12 } }, out);
    if (z < 26) c.fx('motes', { pos: [0, 5, -6], area: [16, 9, 30], n: 260, colors: [0xcfdcff, 0xe8ecff, 0xcfdcff], int: 0.9 }); c.shadow([0, 3, -21], 4); c.rim({ col: 0xbcd2ff, int: 2.6 * (1 - 0.8 * out), dir: [0.1, 0.5, -1], p: 2.0 }); c.fill({ dir: [-0.4, 0.5, 1], col: 0x7f9ad8, int: 0.30 * (1 - out) });
    // 脸：窗外的星星慢慢挪成的，退出殿门后在画面左上占满
    c.fx('rulai', { at: [lerp(-40, -590, out), lerp(150, 285, out), -1500], scale: lerp(900, 1040, out), rot: [lerp(0, 10, out), lerp(0, 16, out), 2], form: at(t, 0.8, 5.4), eyes: 0.3 + 0.25 * at(t, 5.4, 7), k: lerp(0.5, 1, out) });
  }),
  // 只有布景、不带人：量预算用
  { id: '空殿', dur: 2, run(t, u, c) { const s = c.set('lingxiao', {}); dianA(c, s); } },
  { id: '空殿外', dur: 2, run(t, u, c) { const v = pullBack(0.95); c.set('lingxiao', { broken: 1, flow: 1, seatLamp: 0, dark: 1, roof: 1, lantern: 1 }); c.cam(v.p, v.l, v.fov); c.shadow([0, 3, -21], 4); } },
] };
