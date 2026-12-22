// 风火轮（道具，也踩在哪吒脚下）。半径 1 米的单位轮，轮轴 = 局部 Z，演出时再缩放。
// 遮罩：m1 = 亮金包边，m2 = 朱漆嵌色。
import { humanoid } from '../../src/lib/skeleton.js';
import * as S from '../lib/sdf.mjs';
export default () => {
  const T = Math.PI * 2, P = (r, a, z = 0) => [Math.sin(a) * r, Math.cos(a) * r, z], ring = (r, k, n = 64) => S.tube(Array.from({ length: 24 }, (_, i) => P(r, (i / 24) * T)), [k], { closed: true, seg: n, up: [0, 0, 1] });
  const rim = ring(.86, [.05, .075]), lip = S.union(0, ring(.915, .02).at(0, 0, .058), ring(.915, .02).at(0, 0, -.058), ring(.805, .017).at(0, 0, .055), ring(.805, .017).at(0, 0, -.055));
  const spokes = [], flames = [], studs = []; for (let i = 0; i < 8; i++) { const a = (i / 8) * T;
    spokes.push(S.tube([P(.14, a), P(.36, a + .3), P(.6, a + .3), P(.82, a + .06)], [[.05, .034], [.034, .026], [.03, .024], [.05, .03]], { up: [0, 0, 1] }), S.tube([P(.58, a + .3), P(.66, a + .46), P(.62, a + .58), P(.56, a + .54)], [.022, .019, .015, .022]));
    flames.push(S.tube([P(.88, a - .05), P(1.0, a + .1), P(1.05, a + .3), P(1.16, a + .42)], [[.075, .05], [.065, .042], [.036, .026], [.003, .003]], { up: [0, 0, 1] }), S.tube([P(.88, a + .32), P(.99, a + .44), P(1.03, a + .58)], [[.045, .036], [.034, .025], [.003, .003]], { up: [0, 0, 1] }));
    studs.push(S.sphere(.026, P(.86, a + .2, .07)), S.sphere(.026, P(.86, a + .2, -.07))); }
  const petal = []; for (let i = 0; i < 8; i++) { const a = (i / 8) * T; petal.push(S.ellipsoid([.045, .085, .03]).rot(0, 0, (-a * 180) / Math.PI).at(P(.125, a, .055)), S.ellipsoid([.045, .085, .03]).rot(0, 0, (-a * 180) / Math.PI).at(P(.125, a, -.055))); }
  const hub = S.union(.012, S.cylinder(.12, .13, .02).rot(90, 0, 0), S.ellipsoid([.075, .075, .11]), ...petal);
  const sdf = S.union(.018, rim, ...spokes, ...flames, hub).add(S.union(0, lip, ...studs), .006), inlay = ring(.86, [.036, .09]);
  return { H: 2, joints: humanoid({ H: 2 }), meta: {}, parts: { lun: { sdf, voxel: .0085, tris: 5200, skin: 'hips', ao: { dist: .16 }, curv: .02, m2: (x, y, z) => { const r = Math.hypot(x, y); return inlay.d([x, y, z]) < 0 && Math.abs(r - .86) < .03 && Math.abs(z) > .06 ? 1 : 0; } } } };
};
