// 银枝路：8-4 末段、8-5、8-7、8-8。机位运镜布光后期都在 run 里，导演整段抄走再加表演。
import { SHOTS } from '../src/script.js';
import '../src/sets/yinzhi.js';
import '../src/cast/wukong.js';
import '../src/fx/index.js';
import '../src/cast/tangseng.js';
import '../src/cast/baima.js';
import { V, at, kf, lerp, smooth, clamp, win, hit } from '../src/lib/util.js';
const S = Object.fromEntries(SHOTS.map((s) => [s.id, s])), of = (id, run, o = {}) => ({ ...S[id.replace(/[a-z]$/, '')], id, run, ...o });
const seng = (c) => c.actor('tangseng'), hou = (c) => c.actor('wukong').look('lu');
import '../src/sets/kit/yinhe.js';
const ORANGE = 0xff7a3c, FIRE = 0xff9458; // FIRE：同一盏橘红打在别人身上时的灯色（稍浅，受光面才不发红）

export default { shots: [
  // 8-4 末段：金线飞来，落进耳朵
  of('8-4c', (t, u, c) => {
    const s = c.set('yinzhi'), A = s.anchors; c.view(s.cams['8-4c']); c.hand(0.006);
    const w = hou(c).at(A.rest).face(35).pose('relaxed').floor(0); c.shadow([0, 0.8, 0], 2.2); c.focus(w.point('head'), 0.5); c.clip(0.1, 3000);
  }),
  // 8-5 侧面平视双人中景，固定
  of('8-5', (t, u, c) => {
    const s = c.set('yinzhi', { sunAt: '8-5' }), A = s.anchors, L = c.line(1); c.view(s.cams['8-5']); c.clip(0.2, 3000);
    const out = at(t, 0.75, 0.95), hm = c.actor('baima').at(A.onRoad(-0.25, -0.95)).face(-82).pose('follow').alive(0.6), m = seng(c).at(A.monk).face(-70).pose('stand'), k = at(t, L.at - 0.9, L.at - 0.1), w = hou(c).at(A.stone).face(lerp(60, -60, k)).pose('squat'); w.gaze(k < 0.5 ? A.home['8-5'] : m);
    // 两只眼一亮，照出前面一段路
    const e = at(t, L.at + 0.4, L.at + 0.9, 'out'), p = w.point('eye'); w.u('uEye', e).u('uCore', 1).mood('得意', k); c.light(0, [p.x - 1.0, p.y + 0.1, p.z + 0.7], FIRE, 0.7 * e, 5); c.light(2, [A.monk.x - 1.9, A.monk.y + 0.7, A.monk.z + 0.5], FIRE, 4 * e, 5); hm.rein(m.point('handL'), 0.12); m.lantern({ lit: 1 - out, flick: at(t, 0.2, 0.7), smoke: at(t, 0.9, 3.6, 'lin') }).lamp(c, 1, 1.5, 5); c.fill({ int: 0.42 }); c.rim({ int: 1.5 });
    c.shadow([0, 0.8, 0], 2.6); c.focus(7.4, 0.3);
  }),
  // 8-7 与 6-1 同一个挥A
  of('8-7', (t, u, c) => {
    const s = c.set('yinzhi', { sunAt: '8-7' }), A = s.anchors, W = A.wave; c.view(s.cams['挥A']); c.clip(0.2, 3000);
    const w = hou(c).at(W).face(20).pose('stand').floor(W.y).arm('L', { p: [0.02, 0.32, 0.5], pole: [1, -0.5, 0], fingers: [-0.3, 0.8, 0.3], palm: [-0.9, 0, -0.2], hand: 'palm' }).arm('R', { p: [0.30, 0.90, 0.16], pole: [1, 0, 0], fingers: [0, 1, 0], palm: [0, 0, 1], hand: 'palm' }); w.gaze(A.home['8-7'], 0.6);
    c.key({ dir: [0.55, 0.55, -0.6], int: 2.2 }); c.fill({ dir: [0.6, 0.2, 0.8], col: 0xb8c8ff, int: 1.5 }); c.light(0, [W.x + 1.6, W.y + 0.5, W.z + 1.2], FIRE, 1.6, 7);
    // 唐僧牵马已经走到画左上方那道弯上，人小如豆
    const d = 93 + t * 0.8, p = A.onRoad(d, 0.35); c.actor('baima').at(A.onRoad(d - 1.9, -0.45)).face((A.yawAt(d) * 180) / Math.PI).pose('follow').alive(0.6); seng(c).at(p).face((A.yawAt(d) * 180) / Math.PI).pose('stand').walk?.(t * 0.8);
    c.shadow([W.x, W.y + 0.8, W.z], 2.4); c.focus(V(W.x, W.y + 1.3, W.z), 0.35);
  }),
  // 8-8 背光的山谷 → 升起 → 满天星：海报
  of('8-8', (t, u, c) => {
    const L = c.line(2), open = L.end + 0.35, rise = open + 1.1, k = at(t, rise, c.dur - 1.2, 'io'), s = c.set('yinzhi', { gorge: true, night: 1 - 0.75 * at(t, rise + 0.6, rise + 3.4), sunAt: '8-8', sun: at(t, rise, rise + 1.2), lamps: 0.9 * at(t, rise + 0.2, rise + 2.4), stars: lerp(0.10, 1.1, at(t, rise - 0.2, rise + 2.6)) }), A = s.anchors, C = s.cams['8-8'];
    const mid = V(...C.b.p), a = V(...C.a.p), b = V(...C.c.p), q = 1 - k, p = a.multiplyScalar(q * q).addScaledVector(mid, 2 * q * k).addScaledVector(b, k * k), l = V(...C.a.l).multiplyScalar(q * q).addScaledVector(V(...C.b.l), 2 * q * k).addScaledVector(V(...C.c.l), k * k); c.cam(p, l, lerp(C.a.fov, C.c.fov, k)); c.clip(0.2, 3500); c.hand(0.01 * (1 - k));
    const d = 66 + Math.max(0, t - rise) * 1.4 + 84 * k * k, P = A.onRoad(d + 1.3, 0.55), M = A.onRoad(d, -0.62), back = at(t, L.at - 0.3, L.at + 0.5) * (1 - at(t, rise - 0.1, rise + 0.8)), y = (A.yawAt(d) * 180) / Math.PI, w = hou(c).at(P).face(y + 158 * back).pose('stand').floor(P.y), m = seng(c).at(M).face(y).pose('stand'); m.lantern?.(false); m.hat?.('none');
    const e = at(t, open, open + 0.18, 'out'), eye = w.point('eye'); c.light(0, [eye.x, eye.y - 0.1, eye.z], FIRE, 0, 5); void m;
    // 眼睛的光：近处是两只弯弯的眼，远了是并排两粒橘红的星。第 8 秒抖一下
    const T = w.dir('head', [0, 0, 1]), sd = w.dir('head', [1, 0, 0]), far = V(...p.toArray()).distanceTo(eye), gap = lerp(0.055, 0.0085 * far, smooth(k * 3)); [-1, 1].forEach((x, i) => c.fx('lidian', { key: i, p: eye.clone().addScaledVector(sd, x * gap).addScaledVector(T, 0.02 * (1 - k)).add(V(0, 0.004 * far * k + (i ? 0.004 * far * Math.sin(t * 60) * win(t, 11.2, 11.75, 0.05) : 0), 0)), col: ORANGE, k: e * (1 + (i ? 0.8 * win(t, 11.2, 11.75, 0.05) : 0)), px: lerp(9, 15, k), top: k > 0.25 || back > 0.6 })); c.light(0, eye.clone().addScaledVector(T, 1.0).add(V(0, -0.15, 0)), FIRE, 1.9 * e, 6); w.u('uEye', e).u('uCore', 1).mood('憋笑', back);
    c.shadow([P.x, P.y + 0.8, P.z], 3); if (k < 0.1) c.focus(P, 0.2);
  }),
] };
