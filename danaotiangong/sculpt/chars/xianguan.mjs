// 仙官。1.82 米，瘦长、整齐、一丝不乱：窄长脸，细眉，三缕小黑须，永远半阖的眼。make() 给出雕刻，本文件出单人近景用的整模，xianguan_lo 出成排站班用的低模。
import { B, meshOf, scatter } from '../lib/mesh.mjs';
import { elder, lock, strands, strandsX, wusha, S, v3, sstep, clamp } from './_elder.mjs';
/** drop、neckR：抬头看天花板时下巴一扬，脖子全露出来，原先又粗又长像断了脖子，抢了笑点；头往下坐 3.8 厘米，脖子收细一圈 */
export function make(o = {}) {
  const e = elder({ H: 1.82, heads: 5.55, headZ: 0.03, drop: 0.038, neckR: 0.0285, shoulder: 0.1, armDeg: 50, beltY: 0.565, headTris: 7900, handTris: 3000, flush: 0.55, lash: 0.7, eye: { x: 0.13, y: 0.025, z: 0.208, r: 0.092, up: 0.36, low: 0.5, tilt: 5, lidT: 0.012 }, nose: { r: 0.043, top: 0.07, tipY: -0.13, tipZ: 0.4, ala: 0.031, bridge: 0.031, hump: 0.012 }, face: { age: 0.28, w: 0.248, jawW: 0.118, jaw: 0.045, chinY: -0.43, cheek: 0.02, hollow: 0.022 }, mouth: { w: 0.074, y: -0.285, curve: 0.006, z: 0.318 }, ear: { out: 26 }, ...o }), { H, J, h, u, cy, cz } = e;
  const mu = (dy, w, l) => lock([h(0.014, -0.212 + dy, 0.338), h(0.05, -0.216 + dy, 0.345), h(0.088, -0.25 + dy, 0.315), h(0.105, -0.31, 0.29), h(0.108, -0.37 - l, 0.275)], w * u, 0.016 * u, { up: [0, 0, 1] });
  const stache = S.union(0.003 * u, mu(0, 0.016, 0.05), mu(-0.01, 0.011, 0)).mirrorX().displace(strands(0.0005, 330), 0.002);
  const gt = [-1, 0, 1].map((i) => lock([h(i * 0.022, -0.355, 0.262), h(i * 0.024, -0.42, 0.292), h(i * 0.018, -0.52, 0.3), h(i * 0.012, -0.63, 0.292), h(i * 0.006 + 0.004, -0.74 + Math.abs(i) * 0.06, 0.275)], 0.024 * u, 0.018 * u, { up: [0, 0, 1] })), goat = S.union(0.004 * u, ...gt).displace(strands(0.0008, 300), 0.003);
  const br = (dy, w) => lock([h(0.034, 0.122 + dy, 0.34), h(0.09, 0.155 + dy, 0.346), h(0.165, 0.17 + dy, 0.308), h(0.222, 0.15 + dy, 0.262), h(0.266, 0.112 + dy, 0.205)], w * u, 0.026 * u, { up: [0, 0, 1] }), brows = S.union(0.003 * u, br(0, 0.03), br(0.012, 0.02)).mirrorX().displace(strandsX(0.0006, 330), 0.002);
  const hr = (a, w) => lock(a.map((p) => h(...p)), w * u, 0.026 * u, { up: [0, 0, 1] });
  const hair = S.union(0.006 * u, hr([[0.29, 0.36, 0.05], [0.3, 0.12, 0.06], [0.292, -0.01, 0.07], [0.276, -0.08, 0.08], [0.262, -0.13, 0.088]], 0.028), S.ellipsoid([0.31 * u, 0.3 * u, 0.33 * u], h(0, 0.12, -0.115)).inter(S.plane([0, 0, 1], cz - 0.1 * u), 0.02 * u)).mirrorX().displace((x, y, z) => 0.0013 * S.noise(x * 160, y * 12, z * 60), 0.003);
  return { e, stache, goat, brows, hair, w: wusha(e) };
}
export default ({ fast } = {}) => {
  const { e, stache, goat, brows, hair, w } = make({ fast }), { H, J, h, u, cy, cz, yN, yB } = e, headS = e.head();
  const robe0 = e.robe({ w: 0.98, neckLow: 0.012 }), nk = e.neckRing(0.0425 * H, 0.0455 * H, yN + 0.012 * H, 0.016 * H, 0.0085), robe = robe0.add(nk, 0.006);
  const inner = e.neckRing(0.0385 * H, 0.0415 * H, yN + 0.026 * H, 0.014 * H, 0.008).add(S.tube([v3.mix(J.armL, J.foreL, 0.6), J.foreL, v3.mix(J.foreL, J.handL, 0.5), v3.add(J.handL, e.dir, -0.004)], [0.02 * H, 0.0225 * H, 0.0215 * H, 0.0185 * H]).sub(S.capsule(v3.mix(J.foreL, J.handL, 0.85), v3.add(J.handL, e.dir, 0.05), 0.014 * H, 0.016 * H), 0.002).mirrorX());
  const ring = e.waist(robe0, yB, 0.01), belt = S.tube(ring, [[0.006, 0.02]], { closed: true, seg: 120, up: [0, 1, 0] }), pl = meshOf(S.box([0.03, 0.03, 0.009], 0.003), { voxel: 0.0016, tris: 44 });
  const plq = Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2, d = [Math.sin(a), 0, Math.cos(a)], p = belt.hit([d[0] * 0.5, yB, d[2] * 0.5], [-d[0], 0, -d[2]]); return p && { p: v3.add(p, d, 0.002), n: d, up: [0, 1, 0], s: 1 }; }).filter(Boolean);
  const uvA = (y0, l) => (x, y, z) => [Math.atan2(x, z - 0.02) * 0.35 + 0.5, clamp((y0 - y) / l)];
  return { H, joints: J, occluder: S.union(0, headS, robe0, w.hat), meta: { ...e.meta, waist: ring, beltY: yB, hatPivot: w.pivot, wing: w.wing }, parts: {
    head: e.headPart(headS, { dense: [{ at: (x, y, z) => { const [X, Y, Z] = e.loc(x, y, z); return Y > -0.46 && Y < 0.24 && Z > 0.03 && Math.abs(X) < 0.26 ? 1 : 0; }, tris: 4700 }, { at: e.neckBox, tris: 1000 }] }), ...e.eyes, ...e.mouth, hands: e.handPart(), boots: { sdf: e.boots(), voxel: 0.0025, tris: 1000, skin: { bones: B.legs }, m1: (x, y) => (y < 0.024 * H ? 1 : 0) },
    stache: { sdf: stache, voxel: 0.0009, tris: 900, uv: uvA(cy - 0.2 * u, 0.08), ao: { dist: 0.012, self: true }, skin: (x, y, z) => { const k = sstep(0.0, 0.1, Math.abs(x) / u) * 0.75; return { ['mouth' + (x > 0 ? 'L' : 'R')]: k, head: 1 - k }; } },
    goat: { sdf: goat, voxel: 0.0011, tris: 900, uv: uvA(cy - 0.35 * u, 0.13), ao: { dist: 0.015, self: true }, skin: 'jaw' },
    brows: { sdf: brows, voxel: 0.0009, tris: 900, uv: (x, y, z) => [y * 30, clamp((Math.abs(x) / u - 0.05) / 0.25)], ao: { dist: 0.012, self: true }, skin: (x) => ({ ['brow' + (x > 0 ? 'L' : 'R')]: 1 }) },
    hair: { sdf: hair, voxel: 0.0018, tris: 1800, uv: uvA(cy + 0.3 * u, 0.2), ao: { dist: 0.02 }, skin: 'head' },
    robe: { sdf: robe, voxel: 0.0025, eps: 0.0018, tris: 3000, skin: { bones: [...B.torso.slice(0, 4), 'clavL', 'clavR', 'armL', 'armR'] }, m1: (x, y, z) => (nk.d([x, y, z]) < 0.0018 ? 1 : 0) },
    badge: { mesh: () => e.badge(robe0, yN - 0.115 * H), m1: e.badgeM1(yN - 0.115 * H), ao: false, skin: { from: 'robe' } },
    inner: { sdf: inner, voxel: 0.002, tris: 1100, skin: { bones: ['neck', 'chest', 'armL', 'armR', 'foreL', 'foreR', 'handL', 'handR'] } },
    belt: { sdf: belt, voxel: 0.002, tris: 900, skin: () => ({ hips: 0.35, spine: 0.65 }) }, plaque: { mesh: scatter(pl, plq), skin: () => ({ hips: 0.35, spine: 0.65 }), m2: () => 1 },
    hat: { sdf: w.hat, voxel: 0.0019, tris: 2200, skin: 'head', occlude: true }, hattrim: { sdf: w.pipe, voxel: 0.001, tris: 600, skin: 'head', ao: false }, hatjade: { sdf: w.jade, voxel: 0.001, tris: 200, skin: 'head', ao: false },
  } };
};
