// 太上老君。戏在头肩：炉门里伸脖子看（peer）、胡子被喷嚏掀起来贴在自己脸上（beard）。
import { defineActor } from '../engine/registry.js';
import { decodeMesh } from '../lib/meshbin.js';
import { mesh } from '../engine/mat.js';
import bytes from '../assets/mesh/laojun.bin';
import { strandBake, K, Actor, sleeve, skirt, clothBake, beardStrand, elderMoves, carry, THREE } from './_elder.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
defineActor('laojun', (stage) => {
  const d = decodeMesh(bytes), J = d.joints, H = 1.7, mt = d.meta;
  const skin = K.skinMat({ color: 0xe6b594, lip: 0xb85a48, hair: 0xe8e4da, age: 1 }), lid = K.lidMat({ color: 0xe6ba99, line: 0x5a3024, sss: 0x8a2c18 }), eye = K.eyeMat({ iris: 0x4a3a30, r: 0.5, pupil: 0.27, sclera: 0xece2d4 });
  const white = K.hairMat({ color: 0xe4e0d6, tip: 0xffffff, gloss: 0.45, streak: 26, bake: true }), whiteS = K.hairMat({ color: 0xe4e0d6, tip: 0xffffff, gloss: 0.45, streak: 14, rest: true, rim: 0.35, sss: 0x14120e });
  const ro = { color: 0x1f2c40, trim: 0xe6dcc4, lining: 0x8fa6b4, gold: 0xc9a050, pat: K.PAT.yun, freq: 7, gilt: 0.28, silk: 0.7, hemFreq: 21, hemGold: 0.75 }, robe = K.clothMat(ro), robeC = K.clothMat({ ...ro, rest: true, uv: true });
  const ivory = K.clothMat({ color: 0xe6dcc4, silk: 0.7, pat: K.PAT.yun, freq: 16, gilt: 0 }), linen = K.clothMat({ color: 0xf1ead8, silk: 0.2 }), gold = K.metalMat({ color: 0xd9a441, rough: 0.28, inlay: 0xd9a441 }), black = K.metalMat({ color: 0x2a3444, inlay: 0x1a2230, rough: 0.5 }), boots = K.clothMat({ color: 0x1b1a22, trim: 0xe8e2d2, hemGold: 0, silk: 0.3 }), rope = K.clothMat({ color: 0xb08a4a, silk: 0.8, pat: K.PAT.hui, freq: 40, gilt: 0.2 });
  const goldC = K.metalMat({ color: 0xc9a050, trim: 0xc9a050, inlay: 0xc9a050, rough: 0.4, bake: false });
  const bw = mt.brow, sw = mt.stache, strands = { beardS: beardStrand({ stiff: [18, 6] }) };
  for (const s of 'LR') { const m = s === 'L' ? 1 : -1;
    strands['brow' + s + 'S'] = { bone: 'brow' + s, pts: [[m * bw[0], bw[1], bw[2]], [m * (bw[0] + 0.01), bw[1] - 0.035, bw[2] + 0.004], [m * (bw[0] + 0.012), bw[1] - 0.12, bw[2] + 0.006]], n: 7, r: (u) => 0.0058 * Math.pow(1 - u, 0.7) + 0.0004, sides: 7, stiff: [26, 8], gravity: 0.4, drag: 1.2, pad: 0.004, skip: ['head'], mat: whiteS };
    strands['stache' + s + 'S'] = { bone: 'mouth' + s, pts: [[m * sw[0], sw[1], sw[2]], [m * sw[0], sw[1] - 0.05, sw[2] + 0.01], [m * (sw[0] - 0.004), sw[1] - 0.2, sw[2] + 0.02]], n: 8, r: (u) => 0.0046 * Math.pow(1 - u, 0.6) + 0.0004, sides: 7, stiff: [22, 6], gravity: 0.5, drag: 1.2, pad: 0.03, skip: ['head', 'neck'], mat: whiteS };
    strands['sash' + s] = { bone: 'hips', pts: [[m * 0.012, mt.beltY - 0.01, mt.waist[0][2] + 0.014], [m * 0.022, mt.beltY - 0.2, mt.waist[0][2] + 0.05], [m * 0.03, mt.beltY - 0.5 - (m > 0 ? 0.05 : 0), mt.waist[0][2] + 0.09]], n: 12, kind: 'tube', r: [0.0055, 0.005, 0.005, 0.0052, 0.012, 0.009], stiff: [16, 4], drag: 1.2, pad: 0.05, skip: ['chest', 'armL', 'armR', 'foreL', 'foreR', 'head'], mat: K.clothMat({ color: 0xb08a4a, silk: 0.8, rest: true, uv: true, pat: 0 }) }; }
  const cloths = { skirt: skirt(J, H, mt.waist, { mat: robeC, flare: 0.15, bind: 1 }), sleeveL: sleeve(J, H, 'L', { mat: robeC, wide: 0.3 }), sleeveR: sleeve(J, H, 'R', { mat: robeC, wide: 0.3 }) };
  const w = new Actor(stage, { ...d, name: 'laojun', height: H, headH: mt.headH, seed: 23, strands, cloths, mats: { default: skin, head: skin, hands: skin, eyeL: eye, eyeR: eye, lidUL: lid, lidUR: lid, lidDL: lid, lidDR: lid, teethU: K.mouthMat(0xe0d2b4), teethD: K.mouthMat(0xe0d2b4), tongue: K.mouthMat(), beard: white, stache: white, brows: white, hair: white, crown: gold, crownbase: gold, pearl: K.jadeMat({ color: 0xe8f0e4 }), robe, band: ivory, under: linen, trig: black, bagua: goldC, taiji: K.clothMat({ color: 0x141a26, trim: 0xefe6d2, hemGold: 0, silk: 0.6 }), inner: linen, belt: rope, boots },
    face: { lidClose: 44, lidCloseD: 14, jaw: 20, brow: 14 }, body: { hips: 0.082, spine: 0.078, chest: 0.078, leg: 0.034, shin: 0.03 },
    moods: { 平静: { brow: -0.1, squint: 0.12 }, 好奇: { brow: 0.55, wide: 0.35, open: 0.06 }, 贪看: { brow: 0.4, browIn: -0.2, wide: 0.45, smile: 0.5, open: 0.1 }, 愣: { brow: 0.8, wide: 0.9, open: 0.05, smile: -0.1, blink: false }, 怕: { brow: 0.9, browIn: 0.6, wide: 0.7, open: 0.15, smile: -0.4 } } });
  clothBake(w.cloths.skirt, (u, v) => [v > 0.93 ? 1 : 0, 0]); for (const s of 'LR') clothBake(w.cloths['sleeve' + s], (u, v) => [v > 0.9 ? 1 : 0, 0]); for (const n in w.strands) strandBake(w.strands[n]);
  // —— 芭蕉扇与玉盘
  const fan = new THREE.Group(), N = 60, Mv = 10, pos = [], uv = [], idx = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= Mv; j++) { const a = (i / N - 0.5) * 5.75, r = (j / Mv) * 0.175 * (1 - 0.1 * Math.abs(Math.sin(a * 0.5)) + 0.12 * Math.exp(-a * a * 9)) * (0.97 + 0.03 * Math.cos(i * Math.PI)); pos.push(Math.sin(a) * r * 0.96, 0.16 + Math.cos(a) * r, (i % 2 ? 1 : -1) * 0.0035 * (j / Mv) + 0.03 * (r / 0.175) ** 2); uv.push(i / N, j / Mv); if (i < N && j < Mv) { const k = i * (Mv + 1) + j; idx.push(k, k + 1, k + Mv + 1, k + 1, k + Mv + 2, k + Mv + 1); } }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); fg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); fg.setIndex(idx); fg.computeVertexNormals();
  const wood = K.metalMat({ color: 0x8a5c30, trim: 0x8a5c30, inlay: 0x8a5c30, rough: 0.5, inlayRough: 0.4, bake: false }), rim = new THREE.CatmullRomCurve3(Array.from({ length: N + 1 }, (_, i) => { const k = (i * (Mv + 1) + Mv) * 3; return new THREE.Vector3(pos[k], pos[k + 1], pos[k + 2]); }));
  fan.add(mesh(fg, K.hairMat({ color: 0xa88a4c, tip: 0xd8c48a, gloss: 0.4, streak: 120, rim: 0.5, sss: 0x4a3a14 })), mesh(new THREE.TubeGeometry(rim, 120, 0.0032, 6), wood), mesh(new THREE.CylinderGeometry(0.0055, 0.0075, 0.3, 12).translate(0, 0.005, 0), wood)); fan.userData.len = 0.31; w.addProp('fan', fan);
  const plate = mesh(new THREE.LatheGeometry([[0, 0.004], [0.05, 0.004], [0.055, 0], [0.062, 0], [0.066, 0.006], [0.12, 0.013], [0.158, 0.028], [0.161, 0.0315], [0.156, 0.033], [0.118, 0.0185], [0.066, 0.012], [0, 0.011]].map(([x, y]) => new THREE.Vector2(x, y)), 56), K.jadeMat({ color: 0xcfe0d2, bake: false, freq: 18 })); w.addProp('plate', plate); carry(w);
  // —— 胡子掀到脸上。静止折线逐节转过去，梢头落后，像被一口气吹翻的帘子
  const s = w.strands.beardS, p0 = s.pts.map((p) => [...p]), ang = (a, b) => Math.atan2(b[2] - a[2], b[1] - a[1]), rest = [], stuck = []; { const F = [p0[0], ...mt.face]; const L = [0]; for (let i = 1; i < F.length; i++) L.push(L[i - 1] + Math.hypot(F[i][1] - F[i - 1][1], F[i][2] - F[i - 1][2])); const P = (l) => { let i = 1; while (i < F.length - 1 && L[i] < l) i++; const t = (l - L[i - 1]) / (L[i] - L[i - 1]); return [0, F[i - 1][1] + (F[i][1] - F[i - 1][1]) * t, F[i - 1][2] + (F[i][2] - F[i - 1][2]) * t]; }; let l = 0; for (let i = 0; i < s.seg.length; i++) { const a = P(l), b = P(l + s.seg[i]); l += s.seg[i]; let r = ang(p0[i], p0[i + 1]); if (r < 0) r += Math.PI * 2; rest.push(r); stuck.push(ang(a, b)); } }
  const T = p0.map((p) => [...p]), f0 = s.follow, hdBone = 4; w.beardK = 0;
  s.follow = function () { const k = w.beardK; if (k <= 0) return f0.call(this); const n = T.length; for (let i = 0; i < n - 1; i++) { const q = smooth(clamp(k * 1.7 - (i / n) * 0.7)), a = rest[i] + (stuck[i] - rest[i]) * q, l = s.seg[i]; T[i + 1][0] = T[i][0] + (p0[i + 1][0] - p0[i][0]); T[i + 1][1] = T[i][1] + Math.cos(a) * l; T[i + 1][2] = T[i][2] + Math.sin(a) * l; } const keep = this.pts; this.pts = T; const has = this.has; this.has = false; f0.call(this); this.pts = keep; this.has = has; if (has) this.drive(); this.k = 1 + 5 * smooth(k * 1.2); };
  const base = elderMoves(w);
  /** 胡子：0 垂着，1 整把翻上来平平贴在自己脸上。中途值可用来做掀起与滑落 */
  w.beard = (k) => { w.beardK = clamp(k); s.d.bend = 0.97 - 0.47 * w.beardK; return w; };
  /** 伸着脖子凑近看。k 凑多近 */
  w.peer = (k = 1) => { base(); return w.pose({ lean: [6 + 16 * k, 0, 0], spine: [8 + 20 * k, 0, 0], head: [-10 - 22 * k, 0, 0], clavL: [5 * k, -4 * k], clavR: [5 * k, -4 * k] }); };
  /** 摇芭蕉扇。t 秒 */
  w.fanning = (t, k = 1) => { const q = Math.sin(t * 5.2); return w.arm('R', { p: [0.12, -0.3 + 0.03 * q, 0.62], pole: [1, -0.6, 0], roll: 10, hand: 'grip' }, k).hold('fan', 'R', { aim: [-0.25 + 0.3 * q, 0.9, 0.25 + 0.12 * q], grip: 0.18, roll: 20 }); };
  /** 双手捧玉盘 */
  w.servePlate = (k = 1) => w.offer(k).carry('plate', { up: 0.02 });
  const r0 = w.reset; w.reset = function () { r0.call(w); w.beard(0); return w; }; w.reset(); return w;
});
