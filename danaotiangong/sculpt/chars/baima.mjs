// 白马：一匹普通的、干净温顺的白马。骨肉同 _horse.mjs，敦实一点，颈放平一点。另有毛片鬃尾、笼头、鞍毯与行囊。
// 鬃尾的 uv.y 沿长度 0 根 1 梢，供 hairMat 用；行囊 m1 = 绳，m2 = 席卷
import horse from './_horse.mjs';
import * as S from '../lib/sdf.mjs';
import { tubeMesh, merge } from '../lib/mesh.mjs';
import { tailSkin } from './_quad.mjs';
const { v3, clamp, sstep } = S, R = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export default ({ fast } = {}) => {
  const g = horse({ fast, leg: 0.95, slim: 1.1, neck: 0.55 }), { all, h, Y, u, J } = g, L = [];
  // 鬃：从颈脊翻向一侧（右侧）垂下，长短错落；几缕落在另一侧，刘海从两耳之间垂到额前
  const fall = (p, side, len, i) => { const o = [p], n = 7; let q = [...p]; const dz = (R(i + 9) - 0.5) * 0.08 + 0.03; q = v3.add(q, [side * 0.028, 0.022, 0]); o.push(q); for (let k = 0; k < n; k++) { q = v3.add(q, [side * 0.022, -len / n, dz * (0.4 + k / n)]); const s = all.snap(q, 0.012 + 0.012 * R(i + k)); const out = all.d(q); if (out < 0.02) q = [s[0], q[1], s[2]]; else q = [q[0] - side * 0.018, q[1], q[2]]; o.push(q); } return o; };
  const N = fast ? 90 : 120; for (let i = 0; i < N; i++) { const t = (i + 0.6 * R(i)) / N, p = g.crest(t); const b = all.snap(p, 0.0); L.push(tubeMesh(fall([(R(i + 3) - 0.5) * 0.03, b[1], b[2]], R(i + 1) < 0.4 ? 1 : -1, 0.2 + 0.16 * R(i + 5) - 0.06 * Math.abs(t - 0.5), i), [0.012, 0.03, 0.032, 0.03, 0.027, 0.022, 0.016, 0.009, 0.001], { seg: 14, rad: 5, flat: 0.26, up: [0, 0, 1] })); }
  for (let i = 0; i < 14; i++) { const a = h(0.05 * (R(i) - 0.5), 0.18, -0.13), x = (R(i + 2) - 0.42) * 0.16; L.push(tubeMesh([a, h(x * 0.4, 0.25, 0.0), h(x * 0.8, 0.17 + 0.03 * R(i + 7), 0.14), h(x, 0.06 + 0.04 * R(i + 8), 0.24 + 0.05 * R(i + 4))], [0.007, 0.015, 0.013, 0.001], { seg: 14, rad: 5, flat: 0.35, up: [1, 0, 0] })); }
  const T = [], tw = g.tw; for (let i = 0; i < (fast ? 50 : 60); i++) { const a = i * 2.4, r = Math.sqrt(R(i)), l = 0.72 + 0.36 * R(i + 4), P = []; for (let k = 0; k <= 7; k++) { const t = (k / 7) * l, c = t <= 1 ? tw(t) : v3.add(tw(1), [0, -(t - 1) * 1.1, 0]), w = 0.022 + 0.085 * Math.sin(Math.min(1, t) * 2.3) * r; P.push([c[0] + Math.cos(a) * w * 0.9, c[1], c[2] + Math.sin(a) * w * 0.8]); } T.push(tubeMesh(P, [0.016, 0.026, 0.03, 0.03, 0.027, 0.022, 0.014, 0.001], { seg: 16, rad: 5, flat: 0.35, up: [0, 0, 1] })); }
  // 笼头：鼻革、颊革、项革、额革
  const ring = (y, z, sy, tilt) => Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * 2 * Math.PI, c = [0, y, z], d = [Math.sin(a), Math.cos(a), Math.cos(a) * tilt], o = h(...c), q = h(c[0] + d[0], c[1] + d[1] * sy, c[2] + d[2]); return all.hit(q, v3.norm(v3.sub(o, q)), 2) || o; });
  const st = (p, closed) => S.tube(p, [[0.011, 0.0042]], { closed, seg: 90, up: [0, 0.4, 0.9] }), on = (p) => all.snap(p, 0.003), nb = ring(-0.07, 0.42, 1, 0), side = [on(h(0.12, -0.07, 0.42)), on(h(0.15, -0.08, 0.24)), on(h(0.19, -0.05, 0.03)), on(h(0.17, 0.06, -0.12)), on(h(0.08, 0.2, -0.22))];
  const halter = S.union(0.002, st(nb, true), S.tube([...side, on(h(0, 0.22, -0.23))], [[0.0105, 0.0042]], { seg: 60, up: [1, 0, 0] }).mirrorX(0.004), S.tube([on(h(0.16, 0.08, -0.08)), on(h(0.1, 0.17, 0.02)), on(h(0, 0.19, 0.05))], [[0.0095, 0.004]], { seg: 30, up: [0, 0.4, 0.9] }).mirrorX(0.004), S.torus(0.017, 0.0045, [0, 0, 0], [0, 90, 0]).at(on(h(0.115, -0.07, 0.42))).mirrorX(), S.torus(0.019, 0.0045, [0, 0, 0], [0, 90, 0]).at(v3.add(on(h(0, -0.25, 0.42)), [0, -0.016, 0])));
  // 鞍毯、两只行囊、横搭的席卷、一只葫芦、捆绳
  const top = all.hit(Y([0, 2.2, -0.08]), [0, -1, 0], 2), ty = top[1], blanket = all.round(0.014).inter(S.box([1, 0.62, 0.62], 0.04, [0, ty - 0.17, -0.08]), 0.006).inter(S.box([1, 0.7, 1], 0.05, [0, ty - 0.02, -0.08]), 0.005).displace((x, y, z) => 0.003 * Math.sin(z * 60 + 4 * S.noise(x * 6, y * 6, z * 6)) * sstep(ty, ty - 0.25, y), 0.004);
  const bag = S.box([0.2, 0.34, 0.4], 0.085, [0.4, ty - 0.24, -0.08], [0, 0, 8]).displace((x, y, z) => 0.012 * S.noise(x * 9, y * 7, z * 7) + 0.006 * Math.sin(y * 30 + 6 * S.noise(x * 5, y * 5, z * 5)), 0.02), bags = bag.mirrorX();
  const roll = S.cylinder(0.082, 0.86, 0.012, [0, ty + 0.085, -0.1], [0, 0, 90]).displace((x, y, z) => 0.0025 * Math.sin(Math.atan2(y - ty - 0.085, z + 0.1) * 26), 0.003), bundle = S.ellipsoid([0.17, 0.12, 0.14], [0, ty + 0.21, -0.09]).displace((x, y, z) => 0.01 * S.noise(x * 10, y * 10, z * 10), 0.012).add(S.capsule([0.03, ty + 0.31, -0.09], [0.11, ty + 0.36, -0.07], 0.022, 0.034), 0.03).add(S.capsule([-0.03, ty + 0.31, -0.09], [-0.1, ty + 0.35, -0.1], 0.022, 0.03), 0.03);
  const core = S.union(0.01, bags, roll, bundle), pack = core.sub(all.round(0.013), 0.004), rp = (P) => S.tube(P.map((p) => core.snap(p, 0.002)), 0.0075, { seg: 80 });
  const ropes = S.union(0, ...[-0.2, 0.05].map((z) => rp([[0.36, ty - 0.42, z], [0.53, ty - 0.3, z], [0.53, ty - 0.12, z], [0.36, ty + 0.0, z], [0.2, ty + 0.14, z]]).mirrorX()), ...[-0.22, 0.22].map((x) => S.torus(0.084, 0.007, [x, ty + 0.085, -0.1], [0, 0, 90])));
  const gourd = S.union(0.012, S.sphere(0.055), S.sphere(0.036, [0, 0.068, 0]), S.capsule([0, 0.09, 0], [0.006, 0.12, 0], 0.012, 0.009)).at(0.53, ty - 0.1, 0.12), girth = all.round(0.012).inter(S.box([1, 1.2, 0.075], 0.01, [0, ty - 0.6, 0.02]), 0.003).sub(all.round(0.002));
  const rigid = (x, y, z) => ({ spine: 0.65, chest: 0.2 + 0.3 * clamp(z + 0.1), hips: 0.15 });
  return { H: 2.0, joints: J, meta: { ...g.ey.meta, headH: u * 0.55, chin: on(h(0, -0.25, 0.42)) }, parts: {
    ...g.parts({ tris: 9000, face: 6000 }), mane: { mesh: merge(L), skin: { from: 'body' }, ao: { dist: 0.08 } }, tailhair: { mesh: merge(T), skin: tailSkin(J), ao: { dist: 0.06 } },
    halter: { sdf: halter, voxel: 0.0022, tris: 3000, skin: { from: 'body' } }, blanket: { sdf: blanket, voxel: 0.0045, tris: 3200, skin: { from: 'body' }, m1: (x, y) => 1 - sstep(0.03, 0.045, y - (ty - 0.37)), occlude: false }, girth: { sdf: girth, voxel: 0.0045, tris: 900, skin: { from: 'body' }, occlude: false },
    pack: { sdf: pack, voxel: 0.0045, tris: 4200, skin: rigid, occlude: false, m2: (x, y, z) => (Math.hypot(y - ty - 0.085, z + 0.1) < 0.094 && y < ty + 0.15 ? 1 : 0) }, ropes: { sdf: ropes, voxel: 0.0028, tris: 2600, skin: rigid, occlude: false }, gourd: { sdf: gourd, voxel: 0.0025, tris: 500, skin: rigid, occlude: false },
  } };
};
