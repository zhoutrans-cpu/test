// 临时：第六幕（上）看景用，交付前删
import '../src/sets/lingxiao.js'; import '../src/fx/index.js';
import '../src/cast/wukong.js'; import { wk, wave, huiA, bareHands } from '../src/acts/common.js';
import { V, lerp } from '../src/lib/util.js';
const D = { hemi: { int: 0.95 }, key: { int: 1.1, shadow: 0.7 }, fill: { int: 0.2 }, env: { k: 0.4 }, post: { exposure: 1.05, con: 1.16 } };
export default { shots: [
  { id: 'out', dur: 10, run(t, u, c) { const s = c.set('lingxiao', { cut: 1, tree: 1, cone: 1 }); c.look(D); const a = Math.PI - 1.5 + t * 0.3, W = s.anchors.sill; c.cam([0, 3.6, -21.5], [Math.sin(a) * 10, 3.6 + 0.5, -21.5 + Math.cos(a) * 10], 40); } },
  { id: 'hall', dur: 10, run(t, u, c) { const s = c.set('lingxiao', { cut: 1, lampK: 1.7, halo: 1.5, glow: 1 - 0.1 * Math.floor(t) }); c.look(D); c.cam([0.62, 3.42, -26.45], [0.1, 3.62, -22.1], 19); c.key({ int: 2.6 }); c.hemi({ int: 0.95 - 0.09 * Math.floor(t) }); c.focus(4.4, 0.75); } },
  { id: 'face', dur: 12, run(t, u, c) { const i = Math.floor(t), s = c.set('lingxiao', { cut: 1, lampK: 1.7, halo: 1.5 }); c.look(D); const W = s.anchors.sill, H = huiA([W.x, W.y, W.z], Math.PI), w = bareHands(wk(c, '6-1')).alive(0).at(W).turn(180).pose('stand'); wave(w, { a: 0.35 });
    [() => w.mood('大笑'), () => w.mood('大笑').expr({ brow: 0.7, open: 0.4 }).crescent(0.35), () => w.mood('笑眼'), () => w.mood('笑眼').expr({ smile: 1, open: 0.45, brow: 0.7 }).crescent(0.35), () => w.mood('平静').expr({ smile: 1, open: 0.4, brow: 0.7, wide: 0.2 }).crescent(0.15), () => w.mood('愣').expr({ smile: 1, open: 0.4, brow: 0.7 }).crescent(0.3)][4]?.(); w.expr({ browIn: 0.55, brow: 0.6 });
    const P = [[0.78, -0.98, 1.02], [0.72, -1.5, 1.12], [0.62, -1.6, 1.2], [0.72, -1.7, 1.1], [0.8, -1.45, 1.15], [0.66, -1.5, 1.3]][i % 6]; w.arm('L', { space: 'head', p: P, pole: [1, -0.65, 0.1], fingers: i > 2 ? [-0.3, 0.9, 0.35] : [-0.18, 0.9, 0.22], palm: [-0.88, 0.06, -0.42], hand: 'palm' }, 1);
    w.gaze(V(W.x - 5, W.y - 1.5, W.z - 14)); w.u('uEye', 0.2);
    c.cam(H.p, w.point('eye').add(V(0,-0.03,0)), 7.2); c.key({ dir: [0.55, 0.6, 0.75], col: 0xfff0d8, int: 1.2 }); c.fill({ dir: [0.3, 0.2, -1], col: 0xcfdcff, int: 0.8 }); c.rim({ col: 0xfff0d4, int: 1.5, dir: [0.2, 0.5, -1], p: 2.6 }); c.light(0, [W.x - 1.6, W.y + 2.3, W.z - 2.2], 0xfff2de, 9, 7); c.focus(w.point('eye'), 0.5); c.shadow([W.x, W.y + 1, W.z], 1.4); } },
] };
