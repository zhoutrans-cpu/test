// 哮天犬：中国细犬。头长吻长，几乎没有额段；耳向后贴着颈；颈短而有力、往前探；胸深到肘，腰细得一把能握住；后腿像弓；尾细而上卷。
// 站着雕，坐相由姿态给。遮罩：m1 毛区（鼻头、唇、耳内为 0）；m2 裸皮 / ≥.9 口腔
import * as S from '../lib/sdf.mjs';
import { B } from '../lib/mesh.mjs';
import { joints, eyes, neckSkin, beastFace, clump } from './_quad.mjs';
const { v3, sstep, clamp } = S;
export default ({ fast } = {}) => {
  // 头的局部坐标：以头高 u 为单位，原点在两耳之间的颅心，低头 pit 度；下面凡是 h(...) 都是这套
  const u = 0.278, C = [0, 0.932, 0.402], pit = 15 * Math.PI / 180, cp = Math.cos(pit), sp = Math.sin(pit), h = (x, y, z) => [x * u, C[1] + (y * cp - z * sp) * u, C[2] + (z * cp + y * sp) * u], r3 = (a, b, c) => [a * u, b * u, c * u], inv = (x, y, z) => { const a = (y - C[1]) / u, b = (z - C[2]) / u; return [x / u, a * cp + b * sp, b * cp - a * sp]; };
  const er = 0.071 * u, YAW = 42, TILT = 16, E = h(0.081, 0.052, 0.212), NZ = 1.0; // NZ 鼻尖到颅心：吻长约占头长的六成
  const J = joints({
    hips: [0, 0.68, -0.3], spine: [0, 0.69, -0.1], chest: [0, 0.67, 0.12], neck: [0, 0.765, 0.215], fingL1: [0, 0.836, 0.284], head: h(0, -0.03, -0.17), jaw: h(0, -0.1, 0.06), eyeL: E, lidUL: E, lidDL: E, browL: h(0.13, 0.15, 0.25), mouthL: h(0.1, -0.13, 0.46), indexL1: h(0.13, 0.13, -0.1), indexL2: h(0.19, 0.02, -0.5),
    clavL: [0.06, 0.76, 0.12], armL: [0.08, 0.56, 0.21], foreL: [0.085, 0.43, 0.1], handL: [0.085, 0.17, 0.135], thumbL1: [0.085, 0.055, 0.15], thumbL2: [0.085, 0.01, 0.2],
    legL: [0.075, 0.63, -0.32], shinL: [0.1, 0.42, -0.22], footL: [0.09, 0.2, -0.43], toeL: [0.09, 0.052, -0.385],
  }, 1.25);
  for (let i = 0; i < 8; i++) { const t = i / 7; J['tail' + (i + 1)] = [0, 0.69 - 0.4 * t + 0.1 * t ** 4, -0.42 - 0.2 * t - 0.1 * t * t]; }
  // —— 躯干：一根沿脊柱走的变截面管。胸底落到肘，腹线一路收到腰，腰背微拱，臀往下斜
  let body = S.tube([[0, 0.672, 0.254], [0, 0.668, 0.196], [0, 0.626, 0.11], [0, 0.638, 0.0], [0, 0.676, -0.1], [0, 0.708, -0.19], [0, 0.696, -0.28], [0, 0.672, -0.365], [0, 0.66, -0.425]], [[0.036, 0.05], [0.074, 0.104], [0.095, 0.168], [0.098, 0.158], [0.08, 0.112], [0.066, 0.08], [0.08, 0.086], [0.069, 0.073], [0.035, 0.035]], { up: [0, 1, 0], seg: 64 });
  body = body.add(S.ellipsoid([0.026, 0.04, 0.03], [0, 0.655, 0.24]), 0.045).add(S.ellipsoid([0.03, 0.03, 0.09], [0, 0.785, 0.12]), 0.05); // 胸骨柄、鬐甲
  body = body.add(S.ellipsoid([0.034, 0.12, 0.06], [0.07, 0.665, 0.135], [24, 0, -8]).mirrorX(), 0.045).add(S.ellipsoid([0.034, 0.085, 0.046], [0.073, 0.53, 0.15], [-34, 0, 0]).mirrorX(), 0.05); // 肩胛、上臂
  body = body.add(S.ellipsoid([0.052, 0.125, 0.095], [0.066, 0.6, -0.315], [-16, 0, 0]).mirrorX(0.02), 0.045); // 臀与大腿：侧面看宽，正面看薄
  body = body.stroke2([[0.1, 0.735, 0.055], [0.108, 0.65, 0.05], [0.1, 0.55, 0.085]], 0.026, -0.008).stroke2([[0.06, 0.73, -0.235], [0.085, 0.63, -0.225], [0.09, 0.53, -0.205]], 0.026, -0.009).stroke2([[0.03, 0.775, 0.02], [0.032, 0.79, -0.12], [0.03, 0.785, -0.24]], 0.02, -0.0045); // 肩后沟、腹股沟、脊两侧
  for (let i = 0; i < 5; i++) { const z = 0.025 - i * 0.03; body = body.stroke2([[0.09, 0.7 - i * 0.003, z], [0.105, 0.62, z + 0.012], [0.08, 0.53 + i * 0.018, z + 0.034]], 0.0105, -0.0026, { taper: 0.4 }); } // 肋：很淡，侧光才看得见
  body = body.stroke([[0, 0.72, 0.3], [0, 0.62, 0.3], [0, 0.52, 0.24], [0, 0.45, 0.14]], 0.03, -0.007, { taper: 0.3 }).stroke2([[0.035, 0.7, 0.25], [0.056, 0.6, 0.235], [0.05, 0.5, 0.2]], 0.018, -0.0055, { taper: 0.35 }); // 胸前正中一道浅沟、胸与肩之间一道：正面仰看时胸才不是一只圆瓶
  // —— 颈：根粗、头细，颈脊微拱
  body = body.add(S.tube([[0, 0.665, 0.13], [0, 0.765, 0.212], [0, 0.842, 0.282], h(0, -0.01, -0.12)], [[0.082, 0.14], [0.058, 0.1], [0.0445, 0.076], [0.043, 0.064]], { up: [0, 0.4, 0.9], seg: 40 }), 0.05);
  body = body.stroke2([[0.05, 0.915, 0.33], [0.066, 0.82, 0.275], [0.06, 0.7, 0.265]], 0.02, -0.0045); // 胸头肌的沟
  // —— 腿
  const L = (p, r) => S.tube(p, r, { seg: 60, up: [0, 0, 1] }), toes = (x, z) => S.union(0.005, ...[-0.028, -0.0095, 0.0095, 0.028].map((d, i) => S.capsule([x + d * 0.75, 0.04, z - 0.004], [x + d, 0.0185, z + (i % 3 ? 0.066 : 0.05)], 0.0155, 0.0145)), S.ellipsoid([0.033, 0.026, 0.038], [x, 0.034, z]));
  // 截面 [左右, 前后]：前臂前后略宽，腕圆，掌骨细；大腿、小腿前后宽
  const fore = L([[0.065, 0.64, 0.17], [0.08, 0.55, 0.185], [0.084, 0.45, 0.112], [0.085, 0.36, 0.114], [0.085, 0.26, 0.127], [0.085, 0.175, 0.137], [0.085, 0.1, 0.143], [0.085, 0.045, 0.152]], [[0.05, 0.06], [0.048, 0.062], [0.038, 0.052], [0.0315, 0.043], [0.0265, 0.032], [0.028, 0.03], [0.0245, 0.0255], [0.027, 0.027]]).add(S.ellipsoid([0.015, 0.022, 0.017], [0.086, 0.435, 0.07]), 0.02);
  const hind = L([[0.055, 0.64, -0.31], [0.082, 0.53, -0.295], [0.098, 0.43, -0.25], [0.097, 0.34, -0.325], [0.092, 0.245, -0.408], [0.09, 0.19, -0.425], [0.09, 0.12, -0.405], [0.09, 0.045, -0.383]], [[0.06, 0.105], [0.056, 0.105], [0.045, 0.07], [0.034, 0.052], [0.021, 0.026], [0.0245, 0.03], [0.0225, 0.0265], [0.025, 0.026]]).add(S.ellipsoid([0.013, 0.021, 0.016], [0.09, 0.222, -0.452], [20, 0, 0]), 0.018).stroke([[0.115, 0.3, -0.36], [0.11, 0.25, -0.405]], 0.012, -0.005, { snap: true });
  const legs = S.union(0.015, fore, hind, toes(0.085, 0.155), toes(0.09, -0.378)).inter(S.plane([0, -1, 0], -0.004), 0.004).mirrorX(0.01);
  // 尾：根部一握，往后一路细下去，尾尖留一小撮
  const tail = S.tube([1, 2, 3, 4, 5, 6, 7, 8].map((i) => J['tail' + i]), [0.03, 0.0215, 0.0165, 0.0142, 0.013, 0.012, 0.0105, 0.004], { seg: 60 });
  // —— 头：平额、长吻、薄唇。吻不能尖成锥，要像一只长匣子；眼下一道浅沟
  const up = { up: [0, 0.4, 0.9] };
  let head = S.union(0.05 * u, S.ellipsoid(r3(0.172, 0.165, 0.29), h(0, 0.035, -0.02)), S.ellipsoid(r3(0.105, 0.115, 0.19), h(0.075, -0.05, 0.03)).mirrorX(0.03 * u), S.tube([h(0, 0.03, 0.12), h(0, 0.004, 0.42), h(0, -0.022, 0.72), h(0, -0.03, 0.935)], [[0.142 * u, 0.142 * u], [0.104 * u, 0.118 * u], [0.088 * u, 0.098 * u], [0.074 * u, 0.076 * u]], up), S.tube([h(0, -0.11, 0.1), h(0, -0.142, 0.5), h(0, -0.143, 0.84)], [[0.1 * u, 0.07 * u], [0.074 * u, 0.06 * u], [0.06 * u, 0.05 * u]], up));
  head = head.add(S.ellipsoid(r3(0.03, 0.05, 0.05), h(0, 0.1, -0.28)), 0.06 * u); // 枕骨尖
  head = head.add(S.tube([h(0.05, 0.118, 0.285), h(0.112, 0.122, 0.225), h(0.158, 0.1, 0.12), h(0.168, 0.085, 0.0)], [0.014 * u, 0.02 * u, 0.012 * u, 0.003 * u]).mirrorX(), 0.05 * u).push(h(0, 0.17, 0.15), r3(0.04, 0.08, 0.2), -0.016 * u).push2(h(0.13, -0.02, 0.38), r3(0.05, 0.05, 0.14), -0.016 * u).stroke2([h(0.05, 0.075, 0.42), h(0.045, 0.05, 0.65), h(0.035, 0.03, 0.88)], 0.02 * u, -0.004 * u);
  const nose = S.ellipsoid(r3(0.056, 0.047, 0.045), h(0, 0.012, NZ - 0.005)); head = head.add(nose, 0.022 * u).sub(S.ellipsoid(r3(0.014, 0.018, 0.03), h(0.03, 0.004, NZ + 0.034), [0, 25, 0]).mirrorX(), 0.006 * u).stroke([h(0, -0.01, NZ + 0.042), h(0, -0.075, NZ + 0.01)], 0.012 * u, -0.006 * u);
  const gapY = (z) => -0.09 - 0.034 * clamp((0.9 - z) / 0.46) ** 1.5, lip = fast ? 0.011 : 0.0052, pts = [0.44, 0.6, 0.78, 0.95, 1.12];
  head = head.sub(S.extrude([...pts.map((z, i) => [z, gapY(z) + lip * (i ? 1 : 0.7)]), ...pts.slice().reverse().map((z, i) => [z, gapY(z) - lip * (i < 4 ? 1 : 0.7)])].map(([a, b]) => [-a * u, b * u]), 0.5 * u).rot(0, 90, 0).rot(15, 0, 0).at(C), 0.006 * u);
  // —— 眼：头皮上只开一道杏核形的口子，眼球整个埋在口子后面（以前是挖一只圆窝、把眼球摆在窝口，看着像外贴的珠子）。上睑缘垫一道厚边，光从上面来时它是一条亮线，眼就“垂”下来了
  const inEye = (q) => q.rot(0, YAW, TILT).at(E), up1 = (X) => 0.5 * Math.pow(Math.max(0, 1 - Math.abs((X - 0.02) / 0.96) ** 2.1), 0.8) - 0.06 * (1 - X), lo1 = (X) => -0.44 * Math.pow(Math.max(0, 1 - Math.abs((X + 0.02) / 0.96) ** 2.2), 0.85) - 0.06 * (1 - X), Xs = Array.from({ length: 17 }, (_, i) => -0.92 + 1.86 * i / 16);
  const almond = [...Xs.map((X) => [X * er, up1(X) * er]), ...Xs.slice(1, -1).reverse().map((X) => [X * er, lo1(X) * er])];
  head = head.add(S.sphere(er * 1.16, E).mirrorX(), 0.05 * u); // 眼球撑起来的鼓包：口子四周的皮要比眼球高出一层
  const M0 = S.rotMat([0, YAW, TILT]), eyeP = (X, Y) => { const f = [M0[2], M0[5], M0[8]], o = [0, 1, 2].map((i) => E[i] + (M0[i * 3] * X + M0[i * 3 + 1] * Y) * er + f[i] * er * 4); return head.hit(o, v3.mul(f, -1)); };
  const rim = [-0.86, -0.5, 0, 0.45, 0.82, 1.12].map((X) => v3.add(eyeP(X, up1(clamp(X, -0.92, 0.94)) + 0.13), v3.norm([0.5, 0.5, 0.7]), 0.0004));
  head = head.add(S.tube(rim, [0.004 * u, 0.0115 * u, 0.0145 * u, 0.0145 * u, 0.0105 * u, 0.003 * u]).mirrorX(), 0.012 * u).stroke2([-0.6, 0, 0.6].map((X) => eyeP(X, up1(X) + 0.46)), 0.013 * u, -0.004 * u, { taper: 0.4 });
  const eyeCut = inEye(S.extrude(almond, er * 2.2).at(0, 0, er * 1.3)), ey = eyes({ c: E, er, yaw: YAW, tilt: TILT, look: 27, up: 0.5, dn: 0.44, vox: 0.0006, t: er * 0.1, tris: 700, lidTris: 600 }); head = head.sub(eyeCut.mirrorX(), 0.0022 * u).sub(ey.socket, 0);
  const all = body.add(legs, 0.03).add(tail, 0.035).add(head, 0.03);
  // —— 耳：往后折、贴着颈的薄叶子，单独一件（与颈隔着一条缝，合在一起会糊成一块）。耳尖缀两簇长毛
  const eP = [h(0.1, 0.1, -0.04), h(0.156, 0.115, -0.12), h(0.205, 0.07, -0.25), h(0.232, -0.03, -0.39), h(0.24, -0.15, -0.5), h(0.24, -0.23, -0.555)];
  let ear = S.tube(eP, [[0.05 * u, 0.034 * u], [0.074 * u, 0.03 * u], [0.082 * u, 0.02 * u], [0.074 * u, 0.017 * u], [0.046 * u, 0.014 * u], [0.008 * u, 0.007 * u]], { up: [1, 0.25, 0], seg: 44 });
  ear = ear.stroke([eP[0], eP[1], eP[2], eP[3], eP[4]].map((p) => v3.add(p, r3(0.05, 0.0, 0.0))), 0.045 * u, -0.012 * u, { taper: 0.3 });
  const earW = (x, y, z) => { const k = sstep(0.0, 0.12, v3.dot(v3.sub([Math.abs(x), y, z], eP[0]), v3.norm(v3.sub(eP[2], eP[0]))) / u); return { head: 1 - k, [x > 0 ? 'indexL1' : 'indexR1']: k }; };
  const inM = (X, Y, Z) => Z > 0.44 && Z < NZ + 0.08 && Math.abs(X) < 0.12 && Math.abs(Y - gapY(Z)) < lip * 1.8;
  const m1 = (x, y, z, n) => { const [X, Y, Z] = inv(x, y, z); if (Y > -0.4 && Z > 0.35) { if (inM(X, Y, Z)) return 0; return 1 - Math.max(sstep(NZ - 0.035, NZ - 0.005, Z + Y * 0.2) * sstep(-0.07, -0.05, Y), 0.9 * (1 - sstep(0.017, 0.034, Math.abs(Y - gapY(Z))))); } return 1; };
  const m2 = (x, y, z, n) => { const [X, Y, Z] = inv(x, y, z); return Y > -0.4 && inM(X, Y, Z) && Math.abs(n[0]) < 0.8 ? 1 : 0; };
  const co = h(0.09, -0.135, 0.45), face = beastFace({ gap: (ax, z) => { const Z = clamp((z - C[2]) / u / cp - 0.035, 0, 1.12); return h(0, gapY(Z), Z)[1]; }, corner: co, front: h(0, -0.09, NZ + 0.03)[2], size: 0.2 * u, brow: [J.browL, r3(0.09, 0.08, 0.12)] });
  const nkW = neckSkin([[[0, 0.765, 0.21], [0, 0.75, 0.66], 0.05], [[0, 0.838, 0.283], [0, 0.72, 0.7], 0.038], [h(0, 0, -0.17), [0, 0.5, 0.87], 0.03]], { face, skip: (x, y, z) => y < 0.5 || z < 0.06 });
  // 胸廓是一只硬筐：除了压着肩胛、上臂和腿的地方，胸底、胸侧、腹都只听脊柱的。照远近自动分，胸底会被肘拽走，坐下时两腿之间就皱成一排碎片
  const limb = S.union(0, legs, S.ellipsoid([0.034, 0.12, 0.06], [0.07, 0.665, 0.135], [24, 0, -8]).mirrorX(), S.ellipsoid([0.038, 0.095, 0.058], [0.075, 0.535, 0.16], [-34, 0, 0]).mirrorX(), S.ellipsoid([0.052, 0.125, 0.095], [0.066, 0.6, -0.315], [-16, 0, 0]).mirrorX());
  const over = (x, y, z) => { const n = nkW(x, y, z); if (n) return n; if (z < -0.36 || y < 0.4) return null; const k = sstep(-0.004, 0.05, limb.d([x, y, z])) * sstep(-0.36, -0.28, z); if (k < 0.01) return null; const a = sstep(-0.2, -0.02, z), b = sstep(-0.03, 0.12, z); return { hips: k * (1 - a), spine: k * a * (1 - b), chest: k * a * b }; };
  const heat = { bones: ['hips', 'spine', 'chest', 'neck', 'clavL', 'clavR', 'armL', 'armR', 'foreL', 'foreR', 'handL', 'handR', 'thumbL1', 'thumbR1', ...B.legs, ...B.tail], k: 1.2, over };
  // —— 项圈：一条窄银带，喉下坠一枚竖杏核，与主人额上那只眼同一个母题
  const ax = v3.norm([0, 0.74, 0.67]), e2 = v3.norm(v3.cross([1, 0, 0], ax)), nc = v3.add([0, 0.822, 0.264], e2, 0.003), ND = 28, dirA = (i) => { const a = i / ND * 2 * Math.PI; return v3.add(v3.mul([1, 0, 0], Math.cos(a)), e2, Math.sin(a)); }, rad = Array.from({ length: ND }, (_, i) => v3.dist(all.hit(v3.add(nc, dirA(i), 0.2), v3.mul(dirA(i), -1)), nc));
  const fit = [0, 1, 2, 3].map((n) => [Math.cos, Math.sin].map((f) => rad.reduce((q, x, k) => q + x * f(n * k / ND * 2 * Math.PI), 0) * (n ? 2 : 1) / ND)), ringP = rad.map((_, i) => v3.add(nc, dirA(i), 0.0065 + 0.005 * Math.max(0, -Math.sin(i / ND * 2 * Math.PI) * Math.sign(e2[2]) * -1) + fit.reduce((q, [a, b], n) => q + a * Math.cos(n * i / ND * 2 * Math.PI) + b * Math.sin(n * i / ND * 2 * Math.PI), 0))); // 半径只取前三个谐波：带子是绷直的，不跟着颈上的沟起伏
  const front = ringP.reduce((a, b) => (b[2] - b[1] * 0.9 > a[2] - a[1] * 0.9 ? b : a)), band = S.tube(ringP, [[0.004, 0.0125]], { closed: true, seg: 84, up: ax });
  const coll = band.add(S.union(0, ...[0.0125, -0.0125].map((o) => S.tube(ringP.map((p) => v3.add(p, ax, o)), [0.0038], { closed: true, seg: 84 }))), 0.001).add(S.torus(0.008, 0.0028, [0, 0, 0], [0, 90, 0]).at(v3.add(front, [0, -0.017, 0.006])), 0.001), pc = v3.add(front, [0, -0.043, 0.008]);
  const pend = S.ellipsoid([0.0115, 0.022, 0.0065], pc), coll2 = coll.add(S.ellipsoid([0.015, 0.0265, 0.0045], pc), 0.001).add(pend, 0.0005);
  const fine = (x, y, z) => { const [X, Y, Z] = inv(x, y, z); return v3.dist([Math.abs(x), y, z], E) < er * 1.9 || (Z > 0.38 && Z < 1.1 && Math.abs(Y - gapY(Z)) < 0.035); }; // 眼口与嘴缝单独留面：睑缘和唇线一碎就全是黑白小点
  return { H: 1.25, joints: J, meta: { ...ey.meta, headH: u * 0.8 }, parts: {
    body: { sdf: all, voxel: 0.0019, tris: 27000, dense: [{ at: (x, y, z) => (fine(x, y, z) ? 1 : 0), tris: 6000 }, { at: (x, y, z) => { const [X, Y, Z] = inv(x, y, z); return Y > -0.35 && Z > -0.3 && !fine(x, y, z) ? 1 : 0; }, tris: 7000 }], m1, m2, skin: heat },
    ears: { sdf: ear.mirrorX(), voxel: 0.0013, tris: 2000, m1: 1, skin: earW },
    // 口腔里垫一条暗芯：嘴缝是一刀切透的，没有它，侧面能从嘴缝看见对面
    maw: { sdf: S.tube([h(0, -0.1, 0.42), h(0, -0.1, 0.7), h(0, -0.092, NZ - 0.1)], [[0.05 * u, 0.045 * u], [0.045 * u, 0.04 * u], [0.035 * u, 0.03 * u]], up), voxel: 0.003, tris: 160, skin: 'head', ao: false, occlude: false },
    collar: { sdf: coll2, voxel: 0.0014, tris: 2600, m2: (x, y, z) => (pend.d([x, y, z]) < 0.0006 ? 1 : 0), skin: () => ({ neck: 0.5, fingL1: 0.5 }) }, ...ey.parts,
  } };
};
