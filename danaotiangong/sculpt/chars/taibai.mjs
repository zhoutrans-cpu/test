// 太白金星。1.7 米清瘦老头，圆眼睛、大鼻头、苹果颊，一辈子只会说体面话。
// 部件：head 眼 睑 齿 舌 hands boots / brows stache beard hair（白须发，带 uv）/ robe inner belt plaque（衣带）/ hat hatjade（官帽，演出时挂在可歪的支点上）
// 遮罩：clothMat 约定（m1 镶边 m2 第二色）；plaque m2=玉
import { B, meshOf, scatter, along } from '../lib/mesh.mjs';
import { elder, lock, strands, strandsX, S, v3, sstep, clamp } from './_elder.mjs';
export default ({ fast } = {}) => {
  const e = elder({ fast, heads: 4.95, headZ: 0.05, eye: { x: 0.132, y: 0.03, z: 0.212, r: 0.1, up: 0.7, low: 0.5, lidT: 0.011, tilt: -4 }, nose: { r: 0.058, tipY: -0.115, tipZ: 0.41, ala: 0.04, bridge: 0.04 }, face: { cheek: 0.04, w: 0.262, jawW: 0.115 }, mouth: { w: 0.088, y: -0.27, curve: 0.04, z: 0.325 }, ear: { out: 42 } });
  const { H, J, h, u, cy, cz, r3, loc, yN, yB } = e, C = [0, cy + 0.2 * u, cz];
  // —— 白须：一大把长须，二十几缕细绺扇开又收拢，绺与绺之间留着沟（从前十三条宽带子，特写里像面条）。更细的丝由 cast/taibai.js 贴着它长
  const root = h(0, -0.33, 0.2), chain = [root, [0, root[1] - 0.075, root[2] + 0.036], [0, root[1] - 0.21, root[2] + 0.046], [0, root[1] - 0.35, root[2] + 0.04], [0, root[1] - 0.49, root[2] + 0.018]], bl = [], hs = (i, k = 0) => { const q = Math.sin(i * 12.9898 + k * 78.233 + 1.3) * 43758.5453; return q - Math.floor(q); };
  for (let j = -13; j <= 13; j++) { const i = j * 0.475, a = Math.abs(i), y0 = root[1] + a * a * 0.0021, z0 = root[2] - a * 0.0058, dz = [0.0045, -0.0015, 0.002, -0.003][(j + 16) % 4], tip = root[1] - 0.485 + a * 0.03 + hs(j) * 0.05, w = (hs(j, 1) - 0.5) * 0.009; bl.push(lock([[i * 0.0128, y0 + 0.012, z0 - 0.008], [i * 0.0152 + w * 0.4, root[1] - 0.075 + a * 0.004, root[2] + 0.036 - a * 0.006 + dz], [i * 0.0136 - w, root[1] - 0.2, root[2] + 0.046 - a * 0.005 + dz], [i * 0.0092 + w, (root[1] - 0.2 + tip) / 2 - 0.02, root[2] + 0.044 - a * 0.0035 + dz], [i * 0.0062 + (hs(j, 2) - 0.5) * 0.022, tip, root[2] + 0.02 + dz]], 0.0112 + 0.0025 * hs(j, 3), 0.0105, { up: [0, 0, 1], roll: i * 5 })); }
  for (let j = 0; j < 11; j++) { const x = (j - 5) * 0.0112 + (hs(j, 5) - 0.5) * 0.005, l = 0.42 - Math.abs(j - 5) * 0.034 - 0.09 * hs(j, 6); bl.push(lock([[x * 0.6, root[1] - 0.003, root[2] + 0.012], [x, root[1] - 0.08, root[2] + 0.049 - Math.abs(x) * 0.3], [x * 1.05, root[1] - l * 0.6, root[2] + 0.057 + 0.004 * hs(j, 7) - Math.abs(x) * 0.4], [x * 0.75, root[1] - l * 0.85, root[2] + 0.056], [x * 0.55, root[1] - l, root[2] + 0.046]], 0.0088, 0.0072, { up: [0, 0, 1] })); }
  const beard = S.union(0.0018, ...bl).displace(strands(0.0012, 300), 0.003), bSkin = e.beardChain(chain, root[1]);
  // —— 髭：鼻下分两撇，每撇四五缕，压着上唇往外垂
  const st = (dx, w, l, dz = 0) => lock([h(0.012 + dx * 0.25, -0.19, 0.345 + dz), h(0.06 + dx, -0.205 - dx * 0.3, 0.363 + dz), h(0.13 + dx, -0.265, 0.323 + dz), h(0.165 + dx * 0.8, -0.36 - l * 0.4, 0.29 + dz), h(0.175 + dx * 0.4, -0.45 - l, 0.28)], w * u, 0.018 * u, { up: [0, 0, 1] });
  const stache = S.union(0.0025 * u, st(0.004, 0.017, 0.07, 0.006), st(0.024, 0.014, 0.0), st(-0.013, 0.014, 0.03, 0.004), st(0.041, 0.012, -0.05, -0.006), st(-0.028, 0.012, -0.02)).mirrorX().displace(strands(0.0008, 360), 0.003);
  // —— 寿眉：从眉心起，弓上去，过了眉峰就往鬓角后头扫，梢子落在耳前；从前直直垂在眼尾外，侧面机位里正好横过眼珠
  const br = (dy, w, l) => lock([h(0.035 + Math.abs(dy) * 0.4, 0.152 + dy, 0.33), h(0.1, 0.206 + dy, 0.335), h(0.19, 0.202 + dy * 1.1, 0.285), h(0.262, 0.148 + dy * 1.1, 0.205), h(0.297, 0.075 + dy * 1.2 - l, 0.115)], w * u, 0.02 * u, { up: [0, 0, 1] });
  const brows = S.union(0.002 * u, br(0, 0.017, 0.04), br(0.018, 0.015, 0.0), br(-0.017, 0.015, 0.02), br(0.033, 0.012, -0.02), br(-0.029, 0.011, 0.05)).mirrorX().displace(strandsX(0.0008, 330), 0.003);
  // —— 鬓发与络腮：帽檐下露出来的白发，一缕缕细的，后面几缕并进长须，前面几缕短，梢子散在颧骨外侧，不到眼前来
  const hr = (a, w, t = 0.022) => lock(a.map((p) => h(...p)), w * u, t * u, { up: [0, 0, 1] });
  const temple = Array.from({ length: 9 }, (_, i) => { const q = i / 8, z = 0.004 + 0.088 * q, k = hs(i, 8) - 0.5, o = (i % 2 ? 0.006 : -0.004), end = q > 0.72 ? 0.46 + 0.2 * hs(i, 9) : 1, P = [[0.283 + o - 0.012 * q, 0.36, z], [0.294 + o - 0.012 * q, 0.1, z + 0.012 + 0.008 * k], [0.282 + o - 0.010 * q, -0.07, z + 0.024 + 0.014 * k], [0.235 + o - 0.012 * q, -0.235, z + 0.052], [0.158 - 0.008 * q, -0.375, z * 0.35 + 0.138]]; return hr(end < 1 ? [0, 1, 2, 3, 4].map((j) => { const f = (j / 4) * end * 4, n = Math.min(3, Math.floor(f)), r = f - n; return P[n].map((v, m) => v + (P[n + 1][m] - v) * r); }) : P, 0.0135 + 0.004 * hs(i, 10)); });
  const nape = Array.from({ length: 8 }, (_, j) => { const i = j * 0.47, k = (hs(j, 11) - 0.5) * 0.03; return hr([[0.27 - i * 0.075, 0.12, -0.27 - i * 0.045], [0.285 - i * 0.08, -0.05, -0.292 - i * 0.045 + k * 0.3], [0.25 - i * 0.07, -0.2, -0.28 - i * 0.035 + k * 0.5], [0.2 - i * 0.055, -0.3 + k, -0.24 - i * 0.03], [0.15 - i * 0.045, -0.37 + k * 1.6, -0.21 - i * 0.02]], 0.031, 0.026); });
  const hair = S.union(0.003 * u, ...temple, ...nape).mirrorX(0.004).displace(strands(0.0010, 300), 0.003);
  // —— 袍
  const robe0 = e.robe({}), nk = e.neckRing(0.041 * H, 0.043 * H, yN + 0.008 * H, 0.03 * H, 0.0075), robe = robe0.add(nk, 0.006);
  const lapel = [[0.028 * H, yN - 0.02 * H, 0.05 * H], [0.062 * H, yN - 0.05 * H, 0.06 * H], [0.077 * H, yN - 0.12 * H, 0.05 * H], [0.076 * H, yB + 0.03 * H, 0.045 * H]].map(([x, y, z]) => [-x, y, z]); // 大襟：从领口斜到右腋下
  // 肩窝的垂褶：重绸从脖根往上臂斜着坠，腋下拽出两道。没有这几道，肩头就是两个充了气的球
  let robe2 = robe.stroke(lapel, 0.006, -0.004, { sharp: true, taper: 0.05 }); for (const [p, w, a] of [
    [[[0.066, 1.292, 0.034], [0.125, 1.278, 0.05], [0.18, 1.236, 0.058], [0.214, 1.19, 0.056]], 0.0125, -0.0085], [[[0.072, 1.262, 0.06], [0.122, 1.236, 0.07], [0.165, 1.196, 0.064], [0.19, 1.16, 0.05]], 0.0115, -0.0075], [[[0.075, 1.31, 0.012], [0.135, 1.3, 0.02], [0.195, 1.258, 0.028], [0.232, 1.21, 0.03]], 0.013, -0.007],
    [[[0.082, 1.206, 0.078], [0.118, 1.186, 0.072], [0.148, 1.152, 0.056]], 0.0105, -0.007], [[[0.134, 1.128, 0.045], [0.12, 1.06, 0.06], [0.1, 0.97, 0.07]], 0.013, -0.007], [[[0.128, 1.11, 0.02], [0.128, 1.04, 0.035], [0.118, 0.96, 0.045]], 0.012, -0.006],
    [[[0.07, 1.29, -0.05], [0.13, 1.272, -0.06], [0.185, 1.225, -0.066], [0.215, 1.18, -0.062]], 0.0125, -0.008], [[[0.07, 1.24, -0.075], [0.122, 1.21, -0.078], [0.165, 1.165, -0.062]], 0.0115, -0.007], [[[0.13, 1.115, -0.05], [0.118, 1.05, -0.06], [0.1, 0.96, -0.07]], 0.013, -0.007]]) robe2 = robe2.stroke2(p, w, a, { taper: 0.32 });
  const inner = e.neckRing(0.036 * H, 0.038 * H, yN + 0.017 * H, 0.026 * H, 0.0065).add(S.tube([v3.mix(J.armL, J.foreL, 0.6), J.foreL, v3.mix(J.foreL, J.handL, 0.5), v3.add(J.handL, e.dir, -0.004)], [0.02 * H, 0.0225 * H, 0.0215 * H, 0.0185 * H]).sub(S.capsule(v3.mix(J.foreL, J.handL, 0.85), v3.add(J.handL, e.dir, 0.05), 0.014 * H, 0.016 * H), 0.002).displace((x, y, z) => { const a = v3.dot(v3.sub([Math.abs(x), y, z], J.handL), e.dir); return a > -0.2 ? 0.0022 * Math.sin(a * 190 + 2 * S.noise(x * 30, y * 30, z * 30)) * sstep(-0.2, -0.03, a) : 0; }, 0.004).mirrorX());
  // —— 腰带：对他来说大了一号的官带，前低后高，嵌玉
  const wy = yB, ring = e.waist(robe0, wy, 0.012).map(([x, y, z]) => [x * 1.04, y - 0.012 * (z / 0.09), z * 1.04 + 0.004]);
  const belt = S.tube(ring, [[0.0065, 0.0225]], { closed: true, seg: 120, up: [0, 1, 0] }), bs = along(ring, 13, { closed: true });
  const pl = meshOf(S.box([0.034, 0.034, 0.009], 0.003).add(S.box([0.027, 0.027, 0.012], 0.004), 0.001), { voxel: 0.0015, tris: 24 }), plq = ring.length && Array.from({ length: 12 }, (_, i) => { const a = ((i + 0.0) / 12) * Math.PI * 2, d = [Math.sin(a), 0, Math.cos(a)], p = belt.hit([d[0] * 0.5, wy - 0.012 * Math.cos(a), d[2] * 0.5], [-d[0], 0, -d[2]]); return p && { p: v3.add(p, d, 0.002), n: d, up: [0, 1, 0], s: 1 }; }).filter(Boolean);
  // —— 乌纱帽：前矮后高两截；轮廓圆润，前沿压到抬头纹上
  const by = (z) => 0.285 + (z - 0.3) * 0.26; // 帽口：前高后低
  const cap = S.union(0.03 * u, S.ellipsoid(r3(0.365, 0.27, 0.42), h(0, 0.3, -0.05)), S.extrude([[-0.27, -0.2], [-0.285, 0.1], [-0.27, 0.27], [-0.215, 0.35], [-0.12, 0.375], [0, 0.35], [0.12, 0.375], [0.215, 0.35], [0.27, 0.27], [0.285, 0.1], [0.27, -0.2]].map(([a, b]) => [a * u, b * u]), 0.36 * u, { smooth: true, round: 0.05 * u, curve: 0.55 * u }).rot(-7, 0, 0).at(h(0, 0.42, -0.17)));
  const cutN = v3.norm([0, -1, 0.26]), cut = S.plane(cutN, v3.dot(cutN, h(0, by(0.3), 0.3)));
  let hat = cap.inter(cut, 0.003).shell(0.02 * u);
  const band = S.tube(Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * Math.PI * 2, z = -0.05 + Math.cos(a) * 0.4; return h(Math.sin(a) * 0.35, by(z) + 0.012, z); }), [[0.013 * u, 0.03 * u]], { closed: true, seg: 100, up: [0, 1, 0] });
  hat = hat.add(band, 0.004);
  const pipe = S.union(0, S.tube(Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * Math.PI * 2, z = -0.05 + Math.cos(a) * 0.412; return h(Math.sin(a) * 0.366, by(z) + 0.042, z * 1.012); }), [0.0085 * u], { closed: true, seg: 100 }), S.tube(Array.from({ length: 13 }, (_, i) => { const a = -1.35 + (2.7 * i) / 12, y = 0.555 - 0.06 * Math.abs(Math.sin(a)) ** 3; const q = hat.hit(h(Math.sin(a) * 0.8, y + 0.03, 0.03 + Math.cos(a) * 0.75), v3.norm([-Math.sin(a), -0.02, -Math.cos(a)])); return q || h(Math.sin(a) * 0.3, y, 0.05); }), [0.0085 * u], { seg: 60 }));
  const headS = e.head();
  const jade = S.box([0.05 * u, 0.056 * u, 0.02 * u], 0.007 * u, [0, 0, 0]).add(S.sphere(0.019 * u, [0, 0, 0.008 * u]), 0.004).rot(-14, 0, 0).at(h(0, 0.385, 0.352));
  const vAlong = (y0, len) => (x, y, z) => [Math.atan2(x, z - 0.02) * 0.35 + 0.5, clamp((y0 - y) / len)];
  return { H, joints: J, occluder: S.union(0, headS, robe2, hat), meta: { ...e.meta, waist: ring, beltY: wy, hatPivot: h(0, 0.25, -0.05), wing: h(0.2, 0.42, -0.36), brow: h(0.288, 0.095, 0.142), stache: h(0.163, -0.37, 0.288) }, parts: {
    head: e.headPart(headS), ...e.eyes, ...e.mouth, hands: e.handPart(), boots: { sdf: e.boots(), voxel: 0.0025, tris: 800, skin: { bones: B.legs }, m1: (x, y) => (y < 0.024 * H ? 1 : 0) },
    beard: { sdf: beard, voxel: 0.0013, tris: 5600, eps: 0.0007, skin: bSkin, uv: vAlong(root[1], 0.49), ao: { dist: 0.03, self: true } },
    stache: { sdf: stache, voxel: 0.0009, tris: 1700, uv: vAlong(cy - 0.18 * u, 0.1), ao: { dist: 0.015, self: true }, skin: (x, y, z) => { const X = Math.abs(x) / u, w = sstep(0.0, 0.12, X) * 0.75; return { ['mouth' + (x > 0 ? 'L' : 'R')]: w, head: 1 - w }; } },
    brows: { sdf: brows, voxel: 0.0009, tris: 1700, uv: (x, y, z) => [y * 30, clamp((Math.abs(x) / u - 0.05) / 0.25)], ao: { dist: 0.015, self: true }, skin: (x) => ({ ['brow' + (x > 0 ? 'L' : 'R')]: 1 }) },
    hair: { sdf: hair, voxel: 0.0012, tris: 3600, uv: vAlong(cy + 0.2 * u, 0.2), ao: { dist: 0.02, self: true }, skin: (x, y, z) => { const j = sstep(cy - 0.2 * u, cy - 0.36 * u, y) * (z > cz ? 0.6 : 0); return { jaw: j, head: 1 - j }; } },
    robe: { sdf: robe2, voxel: 0.0024, eps: 0.0014, tris: 5200, skin: { bones: [...B.torso.slice(0, 4), 'clavL', 'clavR', 'armL', 'armR'] }, m1: (x, y, z) => (nk.d([x, y, z]) < 0.0018 ? 1 : 0) },
    badge: { mesh: () => e.badge(robe0, yN - 0.115 * H), m1: e.badgeM1(yN - 0.115 * H), ao: false, skin: { from: 'robe' } },
    inner: { sdf: inner, voxel: 0.0018, tris: 1200, skin: { bones: ['neck', 'chest', 'armL', 'armR', 'foreL', 'foreR', 'handL', 'handR'] } },
    belt: { sdf: belt, voxel: 0.0018, tris: 700, skin: () => ({ hips: 0.35, spine: 0.65 }) }, plaque: { mesh: scatter(pl, plq), skin: () => ({ hips: 0.35, spine: 0.65 }), m2: (x, y, z) => { const p = plq.reduce((b, q) => { const d = v3.dist(q.p, [x, y, z]); return d < b[0] ? [d, q] : b; }, [9, null])[1], t = v3.sub([x, y, z], p.p), s = v3.dot(t, [p.n[2], 0, -p.n[0]]); return Math.max(Math.abs(s), Math.abs(t[1])) < 0.0128 ? 1 : 0; } },
    hat: { sdf: hat, voxel: 0.0018, tris: 1400, skin: 'head', occlude: true }, hattrim: { sdf: pipe, voxel: 0.0009, tris: 500, skin: 'head', ao: false }, hatjade: { sdf: jade, voxel: 0.0009, tris: 100, skin: 'head', ao: false },
  } };
};
