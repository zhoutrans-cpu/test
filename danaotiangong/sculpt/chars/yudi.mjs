// 玉帝：2 米，七头身，坐姿为主。清瘦、苍白、眼皮微垂、长须；冕旒、玄衣纁裳。
// 须是一整片束状须片，蒙在 tail1..8 上（人没有尾巴，借这八根骨头当须链，演出时由一根 Strand 带动）。
// skirt/sleeve/bib 的 0..5 是离线布料在“坐→站→让开”过程中的六次取样，拓扑相同，浏览器端在它们之间过渡，都在根坐标系里（不跟骨头）。
// 遮罩：body m1=发际与髯根、m2=红润/唇(≥.9 口腔)；upper m1=镶边、m2=白色中衣领；hat m1=金边、m2=綖板底的纁红。
import { humanoid } from '../../src/lib/skeleton.js';
import * as S from '../lib/sdf.mjs';
import { B, faceSkin, sheet, merge, meshOf, scatter, along } from '../lib/mesh.mjs';
import { robe } from './_yudi_robe.mjs';
import { locks } from './_parts.mjs';
import { renlian, renshou } from './_renlian.mjs';
const { v3, sstep, clamp, lerp } = S;

export default ({ fast } = {}) => {
  const H = 2.0, heads = 7.0, u = 0.298, cy = 1.853, J = humanoid({ H, heads, shoulder: 0.112, arm: 0.37 }), R0 = JSON.parse(JSON.stringify(J));
  const h = (x, y, z) => [x * u, cy + y * u, z * u], r3 = (a, b, c) => [a * u, b * u, c * u];
  // —— 头：窄长、清瘦。颧骨顶着皮，两颊塌下去，眼皮耷着（开口只有常人一半），嘴角微坠
  const hairline = (X, Y, Z) => { const line = 0.3 - 0.36 * sstep(0.17, 0.3, X) * sstep(0.3, 0.05, Z), n = 0.02 * S.noise(X * 60, Y * 14, Z * 60); return Math.max(sstep(line - 0.01, line + 0.05, Y + n) * (Z > -0.1 ? 1 : 0), Z < -0.1 ? sstep(-0.36, -0.26, Y + n) : 0) * 0.95; };
  const F = renlian({ J, u, cy, cz: 0, fast, P: { hairline, brows: 0, skull: [[0.322, 0.37, 0.4], [0, 0.125, -0.055]], mid: [[0.242, 0.345, 0.275], [0, -0.1, 0.075]], max: [[0.105, 0.15, 0.085], [0.09, -0.14, 0.255]],
    cheek: 0.034, hollow: -0.052, temple: -0.03, jaw: [[0.248, -0.1, -0.04, 0.046], [0.205, -0.28, 0.03, 0.044], [0.12, -0.405, 0.17, 0.042], [0, -0.45, 0.25, 0.042]], chin: [[0.055, 0.052, 0.05], [0, -0.445, 0.28]],
    eye: [0.138, 0.006, 0.212], er: 0.078, lid: 0.0145, ap: { wi: 0.86, wo: 0.92, ci: -0.08, co: -0.16, up: 0.26, lo: -0.31, pk: -0.05 }, socket: -0.05, fold: 0.0062, foldH: 0.26, bag: 0.007,
    brow: [[0.04, 0.09, 0.33], [0.115, 0.118, 0.32], [0.195, 0.105, 0.265], [0.258, 0.062, 0.18]], browR: [0.03, 0.036, 0.032, 0.02], nose: [[0, 0.075, 0.335, 0.022], [0, 0.0, 0.367, 0.0245], [0, -0.075, 0.402, 0.0235], [0, -0.155, 0.436, 0.0315]], ala: [[0.024, 0.022, 0.034], [0.034, -0.17, 0.392]], nostril: [[0.0115, 0.008, 0.026], [0.0235, -0.19, 0.41]],
    mouth: { y: -0.292, w: 0.092, z: 0.362, curve: -0.013, up: 0.0085, lo: 0.0135, gap: 0.002 }, ear: [0.312, -0.045, -0.035, 1.12], lip: 0.5, blush: 0.1, blushN: 0.16 } });
  let head = F.head;
  // 岁月：法令、泪沟、眼袋、抬头纹、眉间、颊上两道竖沟
  head = head.stroke2([h(0.052, -0.14, 0.4), h(0.098, -0.2, 0.345), h(0.13, -0.29, 0.28), h(0.128, -0.36, 0.25)], 0.02 * u, -0.0105 * u, { taper: 0.4 }).stroke2([h(0.055, -0.045, 0.34), h(0.1, -0.092, 0.33), h(0.165, -0.105, 0.29)], 0.015 * u, -0.007 * u, { taper: 0.5 }).stroke2([h(0.085, -0.075, 0.33), h(0.14, -0.092, 0.31), h(0.195, -0.08, 0.26)], 0.018 * u, 0.0045 * u, { taper: 0.6 }).stroke2([h(0.21, -0.12, 0.23), h(0.195, -0.21, 0.22), h(0.165, -0.3, 0.215)], 0.022 * u, -0.008 * u, { taper: 0.5 });
  for (const [y, a] of [[0.175, 0.0035], [0.212, 0.0042], [0.25, 0.0034]]) head = head.stroke([h(-0.17, y - 0.014, 0.27), h(-0.08, y + 0.006, 0.33), h(0, y - 0.004, 0.345), h(0.08, y + 0.006, 0.33), h(0.17, y - 0.014, 0.27)], 0.012 * u, -a * u, { taper: 0.4 });
  head = head.stroke2([h(0.02, 0.08, 0.36), h(0.024, 0.13, 0.355)], 0.009 * u, -0.006 * u, { taper: 0.5 }); for (const [a, b] of [[0.012, 0.03], [-0.004, -0.002], [-0.02, -0.036]]) head = head.stroke2([h(0.222, a, 0.225), h(0.268, b, 0.175)], 0.0065 * u, -0.0036 * u, { taper: 0.6 });
  const neck = S.tube([[0, 1.55, -0.028], [0, J.neck[1] + 0.03, -0.02], h(0, -0.28, -0.035)], [0.074, 0.056, 0.054]).stroke2([[0.046, 1.72, 0.02], [0.016, 1.6, 0.05]], 0.012, 0.006, { taper: 0.3 }).add(S.ellipsoid([0.012, 0.016, 0.012], [0, 1.665, 0.036]), 0.012);
  const body = head.add(neck, 0.05 * u);
  const over = (x, y, z) => { const k = sstep(cy - 0.62 * u, cy - 0.44 * u, y + Math.max(0, z) * 0.3), q = sstep(1.56, 1.66, y); if (k <= 0) return { neck: q, chest: 1 - q }; const o = F.skin(x, y, z); for (const b in o) o[b] *= k; o.neck = (o.neck || 0) + 1 - k; return o; };
  const W = 0.092;

  // —— 须：山羊长须垂到胸腹；唇上两撇；眉是长寿眉
  const chin = h(0, -0.43, 0.27), beardC = [h(0, -0.36, 0.29), h(0, -0.52, 0.33), h(0, -0.76, 0.375), h(0, -1.05, 0.41), h(0, -1.38, 0.43), h(0, -1.72, 0.44), h(0, -2.05, 0.44), h(0, -2.36, 0.43)]; beardC.forEach((p, i) => (J['tail' + (i + 1)] = p));
  const bc = (t) => { const c = S.spline(beardC, 60); return c[Math.round(clamp(t) * 60)]; }, rn = S.rng(7), L = [];
  for (let i = 0; i < 60; i++) { const a = (i / 59 - 0.5) * 2, lay = i % 3, side = a * (0.9 + 0.1 * rn()), root = h(side * 0.15, -0.4 + 0.07 * a * a + (lay === 2 ? 0.05 : 0) - 0.01, 0.285 - 0.12 * a * a - lay * 0.028), len = (1 - 0.45 * a * a) * (0.86 + 0.2 * rn()), wv = (rn() - 0.5) * 0.05, pts = [root]; for (const t of [0.14, 0.32, 0.52, 0.74, 1]) { const c = bc(t * len), w = 0.165 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.18 + t * 0.62)), 1) * (1 - 0.72 * t * t); pts.push([c[0] + (side * w * 1.25 + Math.sin(t * 7 + i) * wv * 0.35) * u * 2.0 * 0.62, c[1] + 0.02 * u * (rn() - 0.5), c[2] + (0.045 - 0.042 * lay - 0.06 * a * a + Math.sin(t * 5 + i * 1.7) * 0.012) * u]); } L.push({ pts, w: (0.024 + 0.014 * rn()) * u, t: 0.008 * u, rad: 5, seg: 11, roll: rn.range ? rn.range(-25, 25) : (rn() - 0.5) * 50 }); }
  const beard = locks(L), beardSkin = (x, y, z) => { let k = 0; for (let i = 0; i < 8; i++) if (y < beardC[i][1]) k = i; const n = Math.min(7, k + 1), t = clamp((beardC[k][1] - y) / Math.max(1e-6, beardC[k][1] - beardC[n][1] || 1)); const o = {}; const nm = (i) => 'tail' + (i + 1); const top = sstep(beardC[1][1], beardC[0][1] - 0.012, y); if (k === 0) { o.jaw = 0.85 * top + 0.0; o.tail1 = (1 - 0.85 * top) * (1 - t * 0.5); o.tail2 = (1 - 0.85 * top) * t * 0.5; return o; } o[nm(k - 0)] = 0.5 + 0.5 * (1 - t); o[nm(n)] = (o[nm(n)] || 0) + 0.5 * t; return o; };
  const M = []; for (const m of [1, -1]) for (let i = 0; i < 9; i++) { const q = i / 8, a = h(m * (0.012 + 0.06 * q), -0.207 - 0.012 * q, 0.395 - 0.02 * q - 0.018 * (i % 2)), d = 0.05 * Math.sin(i * 2.1); M.push({ pts: [a, h(m * (0.07 + 0.05 * q), -0.23 - 0.02 * q, 0.38 - 0.02 * q), h(m * (0.135 + 0.03 * q), -0.32 + 0.03 * q, 0.335), h(m * (0.17 + 0.025 * q + 0.01 * d), -0.5 + 0.08 * q, 0.31), h(m * (0.165 + 0.02 * q), -0.74 + 0.14 * q, 0.325), h(m * (0.145 + 0.02 * q), -0.98 + 0.22 * q + d, 0.35)], w: 0.013 * u, t: 0.007 * u, rad: 5, seg: 12, roll: 40 * Math.sin(i * 3.7) }); }
  const Bw = []; for (const m of [1, -1]) for (let i = 0; i < 13; i++) { const q = i / 12, y = 0.136 + 0.012 * Math.sin(q * 2.5) - 0.036 * q, a = h(m * (0.045 + 0.17 * q), y, 0.375 - 0.1 * q * q), long = q > 0.62 ? 1 + (q - 0.62) * 5.5 : 1; Bw.push({ pts: [a, h(m * (0.075 + 0.172 * q), y + 0.016, 0.385 - 0.115 * q * q), h(m * (0.11 + 0.18 * q), y + 0.012 - 0.016 * long, 0.375 - 0.14 * q * q), h(m * (0.135 + 0.165 * q + 0.012 * long), y - 0.03 * long, 0.36 - 0.145 * q * q)], w: 0.013 * u, t: 0.0075 * u, seg: 8, rad: 5, roll: 20 }); }
  // 鬓发：从太阳穴向后上方梳进冠里
  const T = []; for (const m of [1, -1]) for (let i = 0; i < 12; i++) { const q = i / 11; T.push({ pts: [h(m * (0.29 + 0.03 * q), 0.02 + 0.03 * Math.sin(i * 2) - 0.06 * (q < 0.4 ? 1 : 0), 0.165 - 0.24 * q), h(m * (0.322 + 0.025 * q), 0.12, 0.14 - 0.25 * q), h(m * (0.335 + 0.02 * q), 0.24, 0.1 - 0.25 * q), h(m * (0.32 + 0.01 * q), 0.36, 0.06 - 0.25 * q)], w: 0.026 * u, t: 0.007 * u, seg: 8, rad: 5, up: [m, 0, 0], prof: [0.15, 0.8, 1, 0.95], roll: 0 }); }

  // —— 冕：武（冠身）、綖板前倾、玉笄横贯
  const capY = 0.45, tilt = 5; // 度
  const wu = S.cylinder(1, 0.36 * u, 0.01).scale([1, 1, 1]);
  const cap = S.lathe([[0, 0.60], [0.3, 0.6], [0.325, 0.57], [0.35, 0.42], [0.372, 0.25], [0.372, 0.225], [0, 0.225]].map((p) => p.map((v) => v * u)), { round: 0.004 }).scale([0.97, 1, 1.12]).at(0, cy, -0.035 * u).rot(0, 0, 0);
  const capShell = cap.stroke([h(0, 0.24, 0.4), h(0, 0.4, 0.38), h(0, 0.58, 0.33)], 0.03 * u, 0.012 * u, { taper: 0 });
  const bw = 0.155, zF = 0.275, zB = -0.29, oval = []; for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI; oval.push([bw * Math.cos(a), zF - 0.05 + 0.05 * Math.sin(a)]); } oval.push([-bw, zB], [bw, zB]);
  const boardY = cy + 0.655 * u, place = (s) => s.rot(90, 0, 0).at(0, 0, 0).rot(tilt, 0, 0).at(0, boardY, 0), flipY = oval.map(([x, z]) => [x, z]);
  const board = place(S.extrude(flipY.map(([x, z]) => [x * 0.965, z * 0.98]), 0.015, { round: 0.004 })), rim = place(S.extrude(flipY, 0.024, { round: 0.005 }).sub(S.extrude(flipY.map(([x, z]) => [x * 0.94, z * 0.965]), 0.05), 0.002));
  const post = S.box([0.06, 0.05, 0.16], 0.01, [0, cy + 0.575 * u, -0.02]);
  const ring = (y, r, t, zc = -0.035) => S.torus(r * u, t).scale([0.97, 1, 1.12]).at(0, cy + y * u, zc * u);
  const pin = S.capsule(h(-0.55, 0.4, -0.04), h(0.55, 0.4, -0.04), 0.0075, 0.0075), knob = S.union(0.004, S.sphere(0.017, h(0.56, 0.4, -0.04)), S.sphere(0.011, h(0.625, 0.4, -0.04))).mirrorX(), chong = S.ellipsoid([0.0095, 0.016, 0.0095], h(0.478, -0.055, -0.03)).mirrorX();
  const gem = S.extrude([[0, 0.052], [0.026, 0.02], [0.044, 0.026], [0.05, -0.004], [0.026, -0.02], [0.02, -0.04], [-0.02, -0.04], [-0.026, -0.02], [-0.05, -0.004], [-0.044, 0.026], [-0.026, 0.02]], 0.014, { smooth: true, round: 0.004, dome: 0.004 }).rot(-8, 0, 0).at(h(0, 0.35, 0.405)); // 冠前云头金饰
  const goldHat = S.union(0.001, rim, ring(0.245, 0.374, 0.0065), ring(0.285, 0.369, 0.0028), ring(0.565, 0.335, 0.004), gem, S.torus(0.02, 0.004, null, [0, 0, 90]).at(h(0.352, 0.4, -0.04)).mirrorX());
  // 纮：朱缨从笄端垂下，系在颌下；充耳玉在耳旁
  const cords = merge([1, -1].map((m) => [locks([{ pts: [h(m * 0.4, 0.38, 0.03), h(m * 0.41, 0.1, 0.07), h(m * 0.385, -0.2, 0.1), h(m * 0.3, -0.42, 0.14), h(m * 0.14, -0.53, 0.18), h(0, -0.555, 0.19)], w: 0.0034, t: 0.003, prof: [1, 1, 1], seg: 22, rad: 7 }]), locks([{ pts: [h(m * 0.475, 0.4, -0.04), h(m * 0.48, 0.2, -0.035), h(m * 0.478, 0.0, -0.03)], w: 0.0016, t: 0.0016, prof: [1, 1], seg: 6, rad: 5 }, { pts: [h(m * 0.478, -0.13, -0.03), h(m * 0.478, -0.24, -0.03), h(m * 0.478, -0.4, -0.03)], w: 0.0075, t: 0.0075, prof: [0.5, 0.75, 1.1], seg: 8, rad: 8 }])]).flat());

  // —— 上衣：身体外扩、溜肩、交领。大袖从上臂中段的“袖山”里接出去
  const y0 = J.hips[1], wy = y0 + 0.17, A = J.armL, E = J.foreL, sh = v3.mix(A, E, 0.5);
  const dA = v3.norm(v3.sub(E, A)), cutA = v3.mix(A, E, 0.55), arm = S.tube([[0, 1.62, -0.03], [0.12, 1.598, -0.022], A, v3.mix(A, E, 0.25), sh, v3.mix(A, E, 0.65)], [0.07, 0.084, 0.101, 0.103, 0.098, 0.096]).inter(S.plane(dA, v3.dot(dA, cutA)), 0.004);
  let up = S.union(0.08, S.ellipsoid([0.18, 0.25, 0.142], [0, 1.41, -0.018]), S.ellipsoid([0.172, 0.16, 0.142], [0, 1.2, -0.012]), S.cylinder(1, 0.1, 0.01).scale([0.182, 1, 0.152]).at(0, wy + 0.02, -0.012), S.capsule([0, 1.52, -0.03], [0, 1.6, -0.03], 0.098, 0.084), arm.mirrorX(0.05)).inter(S.plane([0, -1, 0], -(wy - 0.03)));
  up = up.sub(S.capsule(v3.mix(A, E, 0.3), v3.mix(A, E, 0.9), 0.084, 0.088).mirrorX(), 0.004).sub(S.capsule([0, 1.585, -0.012], [0, 1.9, 0.03], 0.076, 0.12), 0.01); // 掏空袖口与领口
  for (const [a, b, c, w, k] of [[[0.2, 1.5, 0.1], [0.15, 1.42, 0.15], [0.09, 1.31, 0.16], 0.03, 0.011], [[0.19, 1.44, 0.1], [0.155, 1.33, 0.14], [0.1, 1.2, 0.15], 0.026, 0.01], [[0.18, 1.37, 0.09], [0.16, 1.27, 0.12], [0.13, 1.15, 0.13], 0.022, 0.009], [[0.25, 1.6, 0.05], [0.29, 1.52, 0.08], [0.31, 1.46, 0.07], 0.022, 0.007], [[0.17, 1.63, 0.05], [0.24, 1.55, 0.09], [0.245, 1.45, 0.1], 0.02, 0.007], [[0.14, 1.27, 0.12], [0.12, 1.18, 0.14], [0.11, 1.11, 0.14], 0.014, 0.006], [[0.1, 1.26, 0.13], [0.075, 1.18, 0.15], [0.07, 1.11, 0.15], 0.012, 0.005]]) up = up.stroke2([a, b, c], w, -k, { sharp: true });
  for (const [a, b, c] of [[[0.2, 1.5, -0.12], [0.12, 1.4, -0.16], [0.03, 1.28, -0.16]], [[0.18, 1.4, -0.12], [0.12, 1.28, -0.15], [0.05, 1.18, -0.15]], [[0.24, 1.6, -0.08], [0.17, 1.52, -0.14], [0.08, 1.46, -0.16]]]) up = up.stroke2([a, b, c], 0.028, -0.01, { sharp: true });
  // 交领：左襟压右襟，宽缘；领口里是素白中单。宽缘直接在衣面上隆起一层，靠遮罩上色，不另起部件
  const bandP = (m, l) => { const o = [[0, 1.655, -0.105], [m * 0.055, 1.652, -0.082], [m * 0.086, 1.638, -0.03], [m * 0.094, 1.612, 0.03]].concat([[0.082, 1.56, 0.1], [0.05, 1.48, 0.14], [0.0, 1.385, 0.16], [-0.055, 1.29, 0.16], [-0.1, 1.2, 0.15], [-0.125, 1.1, 0.14]].map(([x, y, z]) => up.snap([m * x, y, z], l))); return S.spline(o, 60); };
  const bL = bandP(1, 0), bR = bandP(-1, 0), dTo = (P, x, y, z) => { let d = 9; for (const p of P) { const e = Math.hypot(p[0] - x, p[1] - y, p[2] - z); if (e < d) d = e; } return d; }, CW = 0.034;
  const robeUp = up.stroke(bR.filter((_, i) => i % 6 === 0), CW * 1.15, 0.007, { taper: 0 }).stroke(bL.filter((_, i) => i % 6 === 0), CW * 1.15, 0.011, { taper: 0 });
  const xL = (y) => { let b = bL[0], d = 9; for (const p of bL) if (p[2] > 0 && Math.abs(p[1] - y) < d) { d = Math.abs(p[1] - y); b = p; } return b[0]; };
  const cm = (x, y, z) => { const l = 1 - sstep(CW - 0.002, CW + 0.002, dTo(bL, x, y, z)); if (l > 0.5) return l; return y > 1.4 - x * 0.6 && !(z > 0 && x > xL(y)) ? 1 - sstep(CW - 0.002, CW + 0.002, dTo(bR, x, y, z)) : l; };
  const wm = (x, y, z) => (z > 0.02 && y > 1.385 && y < 1.6 && Math.abs(x) < xL(y) && cm(x, y, z) < 0.5) || (y > 1.63 && Math.hypot(x, z + 0.012) < 0.082) ? 1 : 0;
  // 腰带：玄地金銙，正中一块玉
  const bring = (y, k) => Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * Math.PI * 2; return [Math.sin(a) * 0.187 * k, y, Math.cos(a) * 0.158 * k - 0.011]; });
  const belt = S.tube(bring(wy + 0.004, 1.03), [[0.0075, 0.036]], { closed: true, seg: 96, up: [0, 1, 0] }), beltE = S.union(0, S.tube(bring(wy + 0.04, 1.04), 0.0055, { closed: true, seg: 96 }), S.tube(bring(wy - 0.032, 1.04), 0.0055, { closed: true, seg: 96 }));
  const plate = meshOf(S.box([0.052, 0.05, 0.012], 0.005).add(S.ellipsoid([0.015, 0.015, 0.006], [0, 0, 0.006]), 0.004).sub(S.torus(0.019, 0.0022, [0, 0, 0.0065], [90, 0, 0]), 0.001), { voxel: 0.0016, tris: 260 });
  const plates = scatter(plate, [-100, -72, -45, 45, 72, 100].map((d) => { const a = (d * Math.PI) / 180; return { p: [Math.sin(a) * 0.187 * 1.075, wy + 0.004, Math.cos(a) * 0.158 * 1.075 - 0.011], n: v3.norm([Math.sin(a) / 0.187, 0, Math.cos(a) / 0.158]) }; }));
  const jadeBuckle = S.box([0.078, 0.062, 0.016], 0.007, [0, wy + 0.004, 0.158]).sub(S.torus(0.02, 0.003, [0, wy + 0.004, 0.167], [90, 0, 0]), 0.002);

  const dF = v3.norm(v3.sub(J.handL, J.foreL)), pn = v3.norm([dF[1], -dF[0], 0]), kk = 0.06 * H, RH = renshou({ W0: J.handL, dir: dF, pn, kk, fat: 0.8, fine: 1 }), wrist = S.capsule(v3.mix(J.foreL, J.handL, 0.74), J.handL, 0.031, 0.0225);
  let hd = RH.hand.add(wrist, 0.02); for (const [z, q] of [[0.33, 0.9], [0.1, 1], [-0.14, 0.9], [-0.34, 0.7]]) hd = hd.stroke([RH.p3(0.95, z, -0.1), RH.p3(0.6, z * 0.72, -0.17), RH.p3(0.2, z * 0.35, -0.18)], 0.0045, 0.0022 * q, { taper: 0.4 }); // 手背筋骨
  const hands = hd.mirrorX(), nailM = (x, y, z) => { let k = 0; for (const [c, r] of RH.nails) { const e = [Math.abs(x) - c[0], y - c[1], z - c[2]]; k = Math.max(k, 1 - sstep(r * 0.75, r * 1.0, v3.len(e) + Math.max(0, v3.dot(e, pn)) * 2)); } return k; };
  const RB = robe(R0, { fast }), parts = {
    body: { sdf: body, voxel: 0.0015, tris: 12500, dense: [{ at: F.faceBox, tris: 7600 }, { at: F.eyeBox, tris: 4200 }], m1: F.m1, m2: F.m2, skin: over }, ...F.parts,
    hands: { sdf: hands, voxel: 0.0012, tris: 4400, m2: (x, y, z) => { let k = 0; for (const b of ['indexL1', 'indexL2', 'fingL1', 'fingL2', 'thumbL2']) k = Math.max(k, Math.exp(-(Math.hypot(Math.abs(x) - J[b][0], y - J[b][1]) ** 2) / 1.2e-4)); return Math.min(0.5, 0.35 * k + 0.12 * nailM(x, y, z)); }, skin: { bones: [...B.arms, ...B.hands] } },
    beard: { mesh: beard, skin: beardSkin, ao: { dist: 0.05 } }, stache: { mesh: locks(M), skin: (x, y) => { const k = sstep(cy - 0.24 * u, cy - 0.5 * u, y), t = sstep(cy - 0.5 * u, cy - 1.0 * u, y); return { head: 1 - k, tail1: k * (1 - t), tail2: k * t }; } }, brows: { mesh: locks(Bw), skin: (x) => ({ [x > 0 ? 'browL' : 'browR']: 1 }) }, temple: { mesh: locks(T), skin: 'head' },
    hat: { sdf: S.union(0.002, capShell, board, post), voxel: 0.0022, tris: 2000, m2: (x, y, z, n) => (n[1] < -0.5 && y > cy + 0.6 * u ? 1 : 0), skin: 'head' }, hatGold: { sdf: goldHat, voxel: 0.0016, tris: 3600, skin: 'head' }, pin: { sdf: S.union(0.002, pin, knob, chong), voxel: 0.0018, tris: 900, skin: 'head' }, cords: { mesh: cords, skin: (x, y) => ({ head: 1 }) },
    upper: { sdf: robeUp, voxel: 0.0026, tris: 7400, dense: [{ at: (x, y, z) => (z > -0.12 && Math.min(dTo(bL, x, y, z), dTo(bR, x, y, z)) < 0.05 ? 1 : 0), tris: 3800 }], eps: 0.002, m1: cm, m2: wm, skin: { bones: [...B.torso.slice(0, 4), ...B.arms.slice(0, 4)], over: (x, y) => (y < wy + 0.05 ? { hips: 1 - sstep(wy - 0.02, wy + 0.05, y) * 0.6, spine: sstep(wy - 0.02, wy + 0.05, y) * 0.6 } : null) } },
    belt: { sdf: belt, voxel: 0.0024, tris: 1200, skin: { from: 'upper' } }, beltGold: { mesh: merge(plates, meshOf(beltE, { voxel: 0.0022, tris: 1800 })), skin: { from: 'upper' } }, buckle: { sdf: jadeBuckle, voxel: 0.0016, tris: 700, skin: { from: 'upper' } },
  };
  RB.frames.forEach((f, i) => { for (const k in f) parts[k + i] = { mesh: f[k], skin: 'hips' }; });
  // 旒：每串挂点（静止姿态坐标），给演出用
  const hang = (zf, n, back) => Array.from({ length: n }, (_, i) => { const x = lerp(-0.138, 0.138, i / (n - 1)), z = back ? zB + 0.012 : zF - 0.062 + 0.05 * Math.sqrt(Math.max(0, 1 - (x / bw) ** 2)), a = (tilt * Math.PI) / 180; return [x, boardY - 0.008 * Math.cos(a) - z * Math.sin(a), z * Math.cos(a)].map((v) => +v.toFixed(5)); });
  return { H, joints: J, meta: { eyeR: F.er, heads, u, cy, hangF: hang(zF, 12), hangB: hang(zB, 12, true), wy }, parts };
};
