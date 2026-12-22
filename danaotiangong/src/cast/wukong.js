// 孙悟空。真身（脸、毛、手、脚、尾、眼）在这里；披挂由 wukong_gear.js 并进来。
//
// 部件：head trunk hand foot tail ear nail eyeL/R lid* teethU/D tongue tuft(头顶那撮毛，戴冠时收起)，毛：f_head f_trunk f_hand f_tail
//   身上的皮毛、长毛束（mao / maoD / maoL）、手脚、藤叶裙在 wk_body.js；那里还给 stand neutral relaxed proud sit 换了猴子自己的站坐（背弓、尾巴 S 形，头不挪窝）
//   要库里原来那副笔直的站姿（主观镜头里手刚好够得着之类），写 pose({ base: 'stand' })
//   衣甲盖住身子时别列 trunk/f_trunk，改列用得着的碎块：torso uarm(上臂) farm(前臂) thigh shin 与对应的 f_torso f_uarm f_farm f_thigh f_shin
// 专属方法（都可链式、逐帧无状态）：
//   w.wink('L'|'R', k)            闭一只眼（连带那侧的颧、嘴角、眉）
//   w.side('L'|'R', {brow,lid,smile}, k)  单侧神态，破对称
//   w.ears({L,R}|数, {spread})     转耳朵，角度，正=往后贴，负=往前竖
//   w.crescent(k)                 弯弯的笑眼：下睑拱上来，1 时只剩一道月牙
//   w.tremble(t, k)               憋笑：尾巴尖发抖
//   w.tailTo([世界点…], k)         尾巴沿折线走（钩树枝、盖鼻子）；w.tailNose(k) 蜷睡时盖住鼻子；w.tailHook(世界点, k) 倒挂时勾住横枝
//   w.toes(角度|{L,R})             脚趾翘起（抖脚尖）
//   w.chew(t, k)                  嚼东西：腮帮鼓、下颌错动
import * as THREE from 'three';
import { defineActor } from '../engine/registry.js';
import { Actor, CH } from '../engine/actor.js';
import { decodeMesh } from '../lib/meshbin.js';
import { INDEX } from '../lib/skeleton.js';
import { clamp, smooth } from '../lib/util.js';
import { v3, qt, vsub, vadd, vset, vnorm, qmul, qaxis, qrot, qeul, qslerp, qfromTo, D2R } from '../engine/ik.js';
import bytes from '../assets/mesh/wukong.bin';
import { FACE_D, MOODS_D } from './wk_d.js';
import * as K from './kit.js';
import { gear } from './wukong_gear.js';
import { bigHead } from './bighead.js';
import { shen, shenDress, shenSkills, shenPose } from './wk_body.js';

/** 头的比例：雕刻是 5.2 头身，上戏时放大到这个倍数，表情在小画面里才看得清（见 bighead.js） */
const HEAD_K = +(globalThis.__HEADK ?? 1.13);
export const FACE = ['head', 'ear', 'eyeL', 'eyeR', 'lidUL', 'lidUR', 'lidDL', 'lidDR', 'teethU', 'teethD', 'tongue', 'browL', 'browR', 'lockM', 'f_head'];
export const BARE = [...FACE, 'trunk', 'hand', 'foot', 'tail', 'nail', 'tuft', 'f_trunk', 'f_hand', 'f_tail'];
const MOODS0 = {
  平静: { smile: 0.25, lid: 0.06 }, 得意: { smile: 0.95, squint: 0.1, crescent: 0.32, brow: 0.35, L: { brow: 0.7, smile: 0.3 } }, 坏笑: { smile: 0.55, squint: 0.3, crescent: 0.2, brow: -0.35, R: { smile: -0.3 }, L: { smile: 0.75, brow: 1.1 } }, 大笑: { smile: 1.15, open: 0.85, crescent: 1, lid: 0.12, brow: 1.1 },
  憋笑: { smile: 0.8, squint: 0.25, crescent: 0.62, brow: 1.1, innerUp: 6, pucker: 0.75, mouthY: 0.35, open: -0.03, L: { smile: 0.3 }, R: { smile: 0.3 } }, 愣: { brow: 0.9, wide: 0.7, open: 0.2, smile: -0.7, pucker: 0.6 }, 疑惑: { brow: 0.1, browIn: 0.3, squint: 0.2, smile: -0.2, L: { brow: 1.3, lid: -0.08 }, R: { brow: -0.6, lid: 0.12 } }, 馋: { brow: 0.7, wide: 0.45, smile: 0.7, open: 0.2 },
  心疼: { brow: 0.9, browIn: 0.9, innerUp: 26, lidSlant: 11, lid: 0.12, smile: -1.1, squint: 0.12 }, 强笑: { brow: 0.8, browIn: 0.7, innerUp: 14, lidSlant: 6, smile: 0.8, lid: 0.1, open: 0.06 }, 怒: { brow: -1.25, browIn: 0.15, innerUp: -5, lidSlant: -7, squint: 0.35, smile: -1.4 }, 困: { lid: 0.55, brow: 0.45, smile: 0.1 }, 笑眼: { smile: 0.9, crescent: 0.88, brow: 0.7 }, 睡: { lid: 0.92, crescent: 0.45, brow: 0.2, smile: 0.35, blink: false },
  喷嚏: { lid: 0.62, crescent: 1, squint: 0.5, brow: 0.5, innerUp: 8, browIn: 0.7, open: 0.4, smile: -0.4, blink: false }, 用力: { squint: 0.5, brow: -0.6, smile: 0.3, open: 0.06 },
};

/** 同一份顶点，只换索引：把一件网格按三角形重心切成几件，接缝处绝对无缝 */
function pick(geo, keep) {
  const g = geo.isInstancedBufferGeometry ? new THREE.InstancedBufferGeometry() : new THREE.BufferGeometry(), P = geo.attributes.position.array, I = geo.index.array, out = []; for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]);
  for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3; if (keep((P[a] + P[b] + P[c]) / 3, (P[a + 1] + P[b + 1] + P[c + 1]) / 3, (P[a + 2] + P[b + 2] + P[c + 2]) / 3, I[i], I[i + 1], I[i + 2])) out.push(I[i], I[i + 1], I[i + 2]); }
  g.setIndex(out); g.boundingSphere = geo.boundingSphere; if (geo.instanceCount !== undefined) g.instanceCount = geo.instanceCount; return g;
}
const X0 = 52; // 骨骼贴图 16×16 能放 64 块，人形用掉 52，余下的给耳朵、无名指、小指与两块护肩（正好用满）
const EXTRA = ['earL', 'earR', 'ringL1', 'ringL2', 'pinkL1', 'pinkL2', 'ringR1', 'ringR2', 'pinkR1', 'pinkR2', 'jianL', 'jianR'], XI = Object.fromEntries(EXTRA.map((b, i) => [b, X0 + i]));
/** 雕刻时中指、无名指、小指都绑在 fing 上；这里按离哪根手指近改绑到后缀骨，三根手指就能各自弯 */
function rebind(geo, meta, ears) {
  const g = geo.clone(); g.setAttribute('skinIndex', geo.attributes.skinIndex.clone()); g.userData = {}; const si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array, P = g.attributes.position.array, n = P.length / 3, F = meta.FG;
  const segd = (p, a, b) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], t = clamp(((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1] + (p[2] - a[2]) * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2)); return Math.hypot(p[0] - a[0] - d[0] * t, p[1] - a[1] - d[1] * t, p[2] - a[2] - d[2] * t); };
  for (let i = 0; i < n; i++) {
    const x = P[i * 3], s = x > 0 ? 'L' : 'R', p = [Math.abs(x), P[i * 3 + 1], P[i * 3 + 2]]; if (ears) { si[i * 4] = XI['ear' + s]; si[i * 4 + 1] = si[i * 4 + 2] = si[i * 4 + 3] = 0; continue; }
    let f = -1; for (let j = 0; j < 4; j++) { const b = si[i * 4 + j]; if (!sw[i * 4 + j] || (b !== INDEX['fing' + s + '1'] && b !== INDEX['fing' + s + '2'])) continue; if (f < 0) { let m = 9; for (let q = 1; q < 4; q++) { const d = Math.min(segd(p, F[q][0], F[q][1]), segd(p, F[q][1], F[q][2])); if (d < m) { m = d; f = q; } } } if (f > 1) si[i * 4 + j] = XI[(f === 2 ? 'ring' : 'pink') + s + (b === INDEX['fing' + s + '1'] ? 1 : 2)]; }
  }
  return g;
}

/** 毛流：脸周向后上方梳（颊毛像火），身上往下，尾巴往梢。一条式子管全身，好共用一个着色程序 */
const COMB = `mix(mix(vec3(0.,-1.,-.25),vec3(0.,.35,-1.),smoothstep(-.1,-.16,p.z)), vec3(p.x*7.,mix(-1.1,.55,smoothstep(-.09,.02,p.z)),-.9), smoothstep(1.13,1.2,p.y))`;

/** 脸边的绒毛：与皮同一条桃心线逐像素裁，根根长短不一，没有硬边 */
const EDGE = 'float hm=heartMask((p-uFace.xyz)/uFace.w); s.a*=smoothstep(.05,.75,hm+(t.g-.5)*.7-h*.25); if(s.a<.06) discard;';
/** 头部部件与五官关节：换头时整套替换，身体不动 */
export const HEAD_PARTS = ['head', 'ear', 'eyeL', 'eyeR', 'lidUL', 'lidUR', 'lidDL', 'lidDR', 'teethU', 'teethD', 'tongue', 'browL', 'browR', 'lockM', 'tuft', 'p_head'];
const HEAD_BONES = ['jaw', 'eyeL', 'eyeR', 'lidUL', 'lidUR', 'lidDL', 'lidDR', 'browL', 'browR', 'mouthL', 'mouthR'];
/** tw（可选）：{ head: 另一份只含头部部件的网格, skin: 皮毛颜色, eye: 眼睛参数, lid: 眼睑颜色, brow / tuft: 须发参数, headFur / tuftFur: [毛长, 密度, 其他]（tuftFur 给头顶那撮毛也长上壳层毛，芯的 m1 要是 1）, moods, face } */
export const MOODS = { ...MOODS0, ...MOODS_D }; // 正片用的神态表在 wk_d.js；上面那张只用来兜底：wk_d.js 里没写到的名字才轮到它
export function wukongDef(stage, tw = FACE_D) {
  const d0 = decodeMesh(bytes), d = { ...d0, geos: { ...d0.geos }, joints: { ...d0.joints }, meta: { ...d0.meta } }, own = false; { // 解码结果是全片共用的：各拿一份表，换头、放大才不会串到第二个悟空身上
    const h = decodeMesh(tw.head || FACE_D.head); if (own) d.geos.p_tuft = h.geos.p_tuft; for (const k of HEAD_PARTS) if (h.geos[k]) d.geos[k] = h.geos[k]; for (const b of HEAD_BONES) if (h.joints[b]) d.joints[b] = h.joints[b]; for (const k of ['eyeR', 'HD', 'HC', 'ear', 'cheek', 'lidArc']) if (h.meta[k] !== undefined) d.meta[k] = h.meta[k]; }
  const { meta, joints: J } = d, G0 = d.geos, H = 1.5, o = { color: 0xa8641f, pale: 0xd6a55e, skin: 0xdc8058, blush: 0xb8361c, cheekC: 0x8a5a30, chestP: [0, 0.98, 0.1], cheekP: [-0.055, meta.HC[1] - 0.058, 0.09], ...(own ? { heart: true, face: [...meta.HC, meta.HD], skin: 0xdf8a56, blush: 0xb0200a } : {}), ...tw.skin };
  const body = K.bodyMat(o), lid = K.lidMat({ ...o, color: 0xb2482c, line: 0x140604, ...tw.lid }), eye = K.eyeMat({ iris: 0xe8920f, r: 0.72, pupil: 0.3, sclera: 0xd6bd9c, ...tw.eye }); eye.clearcoat = 0.45; const bone = K.mouthMat(0xeadfc6), nail = K.jadeMat({ color: 0x9a5a40, rough: 0.35, sss: 0x501a0c });
  const hand = rebind(G0.hand, meta), nailG = rebind(G0.nail, meta), ear = rebind(G0.ear, meta, true), pHand = rebind(G0.p_hand, meta);
  const furry = (g) => { const w = g.attributes.bake.array; return pick(g, (x, y, z, a, b, c) => w[a * 4 + 2] + w[b * 4 + 2] + w[c * 4 + 2] > 12); }; // 裸皮上的三角不进毛层
  const fur = (g, length, density = 560, k = {}) => { const m = K.furOn(furry(g), body, { length, density, comb: COMB, tip: 0xe0a64e, clump: 0.75, lean: 0.75, rim: 1.35, ...k }); return m; };
  const f = { f_head: fur(G0.p_head, ...(tw.headFur || [0.022, 680, { clump: 0.5, frag: K.HEART + 'uniform vec4 uFace;', uniforms: { uFace: body.userData.u.uFace }, faceGLSL: EDGE }])), f_trunk: fur(G0.p_trunk, 0.02, 560, { clump: 0.25 }), f_hand: fur(pHand, 0.009, 760, { clump: 0.3 }), f_tail: fur(G0.tail, 0.026, 560, { clump: 0.45 }) };
  const el = (x, y, z) => { const A = J.armL, E = J.foreL, W = J.handL, ax = Math.abs(x), pr = (a, b) => ((ax - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2); return ax < A[0] - 0.03 || y < 0.6 ? -1 : pr(E, W) > -0.02 ? 2 : pr(A, E) > 0.12 ? 1 : -1; };
  const cut = { torso: (x, y, z) => el(x, y, z) < 0 && y >= 0.62, uarm: (x, y, z) => el(x, y, z) === 1, farm: (x, y, z) => el(x, y, z) === 2, thigh: (x, y) => y < 0.62 && y >= J.shinL[1] && Math.abs(x) < 0.3, shin: (x, y) => y < J.shinL[1] && Math.abs(x) < 0.3 };
  const geos = { head: G0.head, trunk: G0.trunk, hand, foot: G0.foot, tail: G0.tail, ear, nail: nailG, tuft: G0.tuft, ...Object.fromEntries(['browL', 'browR', 'lockM', 'eyeL', 'eyeR', 'lidUL', 'lidUR', 'lidDL', 'lidDR', 'teethU', 'teethD', 'tongue'].map((k) => [k, G0[k]])), ...f, ...(tw.tuftFur ? { f_tuft: fur(G0.tuft, ...tw.tuftFur) } : own ? { f_tuft: fur(G0.p_tuft, 0.022, 640, { comb: 'vec3(p.x*4.,.9,-.55)' }) } : {}) };
  const mats = { head: body, trunk: body, hand, foot: body, tail: body, ear: body, eyeL: eye, eyeR: eye, lidUL: lid, lidUR: lid, lidDL: lid, lidDR: lid, teethU: bone, teethD: bone, tongue: K.mouthMat(0xa8403a), nail }; mats.hand = body;
  const brow = K.hairMat({ color: 0x2c1006, tip: 0x8a4a18, gloss: 0.6, streak: 24, fray: 0.55, sss: 0x3a1c06, rim: 0.9, bake: true, chestP: o.chestP, cheekP: o.cheekP, cheekC: o.cheekC, ...tw.brow }); mats.tuft = mats.lockM = K.hairMat({ color: 0x8a4c14, tip: 0xffc468, gloss: 0.7, streak: 24, fray: 0.8, sss: 0x7a3c0a, rim: 0.9, bake: true, chestP: o.chestP, cheekP: o.cheekP, cheekC: o.cheekC, ...tw.tuft }); mats.browL = mats.browR = brow;
  for (const k in cut) { geos[k] = pick(G0.trunk, cut[k]); mats[k] = body; const q = pick(f.f_trunk.geometry, cut[k]), m = new THREE.SkinnedMesh(q, f.f_trunk.material); m.castShadow = false; m.receiveShadow = true; m.renderOrder = 1; geos['f_' + k] = m; }
  const def = {
    name: 'wukong', joints: J, meta, height: H, headH: meta.HD, geos, mats, moods: { ...MOODS0, ...tw.moods }, defaultLook: 'bare', looks: { bare: BARE },
    strands: { tail: { bones: [1, 2, 3, 4, 5, 6, 7, 8].map((i) => 'tail' + i), stiff: [26, 10] } },
    sockets: { chestP: { bone: 'chest', pos: [0, 0.98, 0.17] }, cheekR: { bone: 'head', pos: [-0.06, meta.HC[1] - 0.06, 0.1] }, earR: { bone: 'head', pos: [-meta.ear[0] - 0.004, meta.ear[1] - 0.012, meta.ear[2] - 0.012] }, earL: { bone: 'head', pos: [meta.ear[0] + 0.004, meta.ear[1] - 0.012, meta.ear[2] - 0.012] }, nose: { bone: 'head', pos: [0, meta.HC[1] - 0.026, 0.145] }, mouth: { bone: 'head', pos: [0, meta.HC[1] - 0.079, 0.13] }, palmL: { bone: 'handL', pos: palmAt(J, 1) }, palmR: { bone: 'handR', pos: palmAt(J, -1) } },
    face: { lidClose: 62, lidCloseD: 10, brow: 15, jaw: 24, ...tw.face }, body: { hips: 0.066, spine: 0.06, chest: 0.075, head: 0.082, arm: 0.032, fore: 0.026, leg: 0.046, shin: 0.032 },
  };
  if (tw.shen !== false) shen(def, { o, body }); // 身上的皮、毛、手脚换成 wk_body.js 那一套（换不换头都换）；要旧身体就给 tw.shen = false
  tw.patch?.(def, { o, body }); return def; // 换头版可在 patch 里换部件与材质
}
const palmAt = (J, m) => { const a = J.foreL, b = J.handL, d = [b[0] - a[0], b[1] - a[1], 0], l = Math.hypot(d[0], d[1]); d[0] /= l; d[1] /= l; return [m * (b[0] + d[0] * 0.055 + d[1] * 0.024), b[1] + d[1] * 0.055 - d[0] * 0.024, b[2]]; };

/** 把真身独有的本事挂到演员上 */
export function wukongSkills(w) {
  const { meta } = w.def, P = w.pos, Q = w.rot, I = INDEX, rest = w.rest, q1 = qt(), q2 = qt(), t1 = v3(), t2 = v3(), t3 = v3(), sd = (s) => (s === 'L' ? 1 : -1);
  const ring = [], M3 = (p, m) => [p[0] * m, p[1], p[2]];
  for (const b of EXTRA) { let r; if (b.startsWith('ear')) r = M3(meta.ear, sd(b[3])); else if (b.startsWith('jian')) r = rest[I['arm' + b[4]]].slice(); else r = M3(meta.FG[b.startsWith('ring') ? 2 : 3][+b[5] - 1], sd(b[4])); rest.push(r); P.push(v3()); Q.push(qt()); ring.push(b); }
  const X = { wink: { L: 0, R: 0 }, side: { L: {}, R: {} }, ear: { L: 0, R: 0, sp: 0 }, trem: 0, tt: 0, path: null, pk: 1, toe: { L: 0, R: 0 }, chew: 0, innerUp: 0, lidSlant: 0, crescent: 0 }; w.X = X;
  const base = { reset: w.reset, commit: w.commit, mood: w.mood };
  w.reset = function () { base.reset.call(w); if (X) { X.wink.L = X.wink.R = 0; X.side.L = {}; X.side.R = {}; X.ear.L = X.ear.R = X.ear.sp = 0; X.trem = 0; X.path = null; X.pk = 1; X.toe.L = X.toe.R = 0; X.chew = X.innerUp = X.lidSlant = X.crescent = 0; } return w; };
  w.wink = (s, k = 1) => { X.wink[s] = k; return w; };
  w.side = (s, o, k = 1) => { for (const a in o) X.side[s][a] = (X.side[s][a] || 0) * (1 - k) + o[a] * k; return w; };
  w.mood = function (n, k = 1) { base.mood.call(w, n, k); const m = w.def.moods?.[n]; for (const a of ['innerUp', 'lidSlant', 'crescent']) X[a] += ((m?.[a] || 0) - X[a]) * k; for (const s of 'LR') { const o = m?.[s] || {}; for (const a of ['brow', 'lid', 'smile']) if (o[a] || X.side[s][a]) w.side(s, { [a]: o[a] || 0 }, k); } return w; };
  w.ears = (a, o = {}) => { if (typeof a === 'number') a = { L: a, R: a }; X.ear.L = a.L ?? X.ear.L; X.ear.R = a.R ?? X.ear.R; X.ear.sp = o.spread ?? X.ear.sp; return w; };
  w.crescent = (k = 1) => { X.crescent = k; return w; };
  w.tremble = (t, k = 1) => { X.trem = k; X.tt = t; return w; };
  w.toes = (a) => { if (typeof a === 'number') a = { L: a, R: a }; X.toe.L = a.L || 0; X.toe.R = a.R || 0; return w; };
  w.chew = (t, k = 1) => { const c = Math.sin(t * 13); w.expr({ open: 0.05 + 0.09 * Math.max(0, c) * k, pucker: 0.25 * k }); X.chew = k * (0.6 + 0.4 * Math.sin(t * 6.5)); return w; };
  // —— 尾巴走指定的线：替换尾巴链的目标形状
  const ts = w.strands.tail, follow = ts.follow; w.tailTo = (pts, k = 1) => { X.path = pts.map((p) => w.pt(p).clone()); X.pk = k; return w; };
  const c0 = new THREE.Vector3(), C = new THREE.CatmullRomCurve3([], false, 'centripetal');
  ts.follow = function () {
    follow.call(ts); if (!X.path) return; let pts = typeof X.path === 'function' ? X.path() : X.path; const g = ts.g; c0.set(g[0], g[1], g[2]); C.points = [c0.clone(), ...pts]; C.arcLengthDivisions = 60; C.updateArcLengths(); const L = C.getLength(); let s = 0; ts.ks = 1.6;
    for (let i = 1; i < ts.n; i++) { s += ts.seg[i - 1] * ts.sc; const p = s <= L ? C.getPointAt(s / L) : C.getPointAt(1).addScaledVector(C.getTangentAt(1), s - L); for (let j = 0; j < 3; j++) g[i * 3 + j] += (p.getComponent(j) - g[i * 3 + j]) * X.pk; }
  };
  w.tailHook = (at, k = 1, r = 0.05) => { X.path = () => { const g = ts.g, c = w.pt(at).clone(), out = []; const f = w.dir('hips', [1, 0, 0]); const fwd = new THREE.Vector3(-f.z, 0, f.x).normalize(); for (let i = 0; i <= 9; i++) { const a = -0.5 + (i / 9) * 5.4; out.push(c.clone().addScaledVector(fwd, -Math.cos(a) * r).add(new THREE.Vector3(f.x * 0.012 * i, Math.sin(a) * r, f.z * 0.012 * i))); } return out; }; X.pk = k; return w; };
  /** 尾巴从朝天的那一侧绕过胯与大腿，梢搭在鼻子上；side 是朝上的那侧（向左侧躺时右侧朝上） */
  w.tailNose = (k = 1, side = 'R') => { X.path = () => { const m = side === 'R' ? -1 : 1, b = w.dir('hips', [0, 0, -1]).clone(), r = w.dir('hips', [m, 0, 0]).clone(), n = w.point('nose').clone(), f = w.dir('head', [0, 0, 1]).clone(), q = w.dir('head', [m, 0, 0]).clone(), a = w.point('hips').clone(), at = (o, ...l) => { const v = o.clone(); for (let i = 0; i < l.length; i += 2) v.addScaledVector(l[i], l[i + 1]); return v; };
    return [at(a, b, 0.1, r, 0.06), at(a, b, 0.01, r, 0.13), at(a, b, -0.14, r, 0.14), at(n, f, 0.05, q, 0.09), at(n, f, 0.02, q, 0.02), at(n, f, 0.02, q, -0.06), at(n, f, 0, q, -0.12)]; }; X.pk = k; return w; };

  const add = (b, dx, dy, dz, rx = 0, rz = 0) => { const h = I.head, i = I[b], hd = w.hd; vset(t1, dx * hd, dy * hd, dz * hd); qrot(t1, Q[h], t1); vadd(P[i], P[i], t1); if (rx || rz) { qeul(q1, rx, 0, -rz); qmul(q1, Q[h], q1); const c = [-Q[h][0], -Q[h][1], -Q[h][2], Q[h][3]]; qmul(q2, c, Q[i]); qmul(Q[i], q1, q2); } };
  const child = (o, par, i, pi) => { vsub(t1, rest[i], rest[pi]); qrot(t1, Q[par], t1); vadd(o, P[par], t1); };
  w.commit = function (t, c) {
    w.resolve();
    for (const s of 'LR') {
      const m = sd(s), k = X.wink[s], o = X.side[s], sm = (o.smile || 0) + k * 0.35, br = (o.brow || 0) - k * 0.55;
      const e = CH.expr, open = 1 - clamp(w.S[e + 2] + w.S[e + 3] * 0.35), arc = w.parts['lidD' + s]?.morphTargetInfluences;
      if (arc) { tent(arc, Math.max(k, X.crescent)); if (k) add('lidU' + s, 0, 0, 0, k * open * 27); } else if (k) { add('lidU' + s, 0, 0, 0, k * open * 56); add('lidD' + s, 0, 0, 0, -k * 15); }
      if (X.innerUp) add('brow' + s, 0, 0, 0, 0, m * -X.innerUp); if (X.lidSlant) add('lidU' + s, 0, 0, 0, 0, m * -X.lidSlant);
      if (X.crescent && arc) add('lidU' + s, 0, 0, 0, -X.crescent * 5); else if (X.crescent) { add('lidD' + s, 0, 0, 0, -X.crescent * 34, m * -X.crescent * 13); add('lidU' + s, 0, 0, 0, X.crescent * 6, m * X.crescent * 4); } // 月牙眼：下睑拱上来，不是上睑耷拉下去
      if (o.lid) add('lidU' + s, 0, 0, 0, o.lid * 60); if (br) add('brow' + s, 0, br < 0 ? br * 0.03 : br * 0.026, 0, 0, m * -br * 12); if (sm) add('mouth' + s, m * sm * 0.03, sm * 0.045, -sm * 0.01, 0, m * sm * 10);
      if (X.chew && s === 'R') add('mouth' + s, m * 0.03 * X.chew, -0.012 * X.chew, 0.012);
      if (X.toe[s]) { const i = I['toe' + s]; qaxis(q1, [1, 0, 0], -X.toe[s] * D2R); qmul(Q[i], Q[I['foot' + s]], q1); }
      // 耳
      const ei = XI['ear' + s]; child(P[ei], I.head, ei, I.head); qeul(q1, 0, m * (X.ear[s] + X.ear.sp), m * X.ear[s] * 0.25); qmul(Q[ei], Q[I.head], q1);
      // 护肩：挂在肩头的甲，不是箍在胳膊上的筒。跟着胳膊抬到五十来度就不跟了，再往上只往肩头缩；完全跟死的话，一举手它就翻成一根朝天的管子
      { const ji = XI['jian' + s], a = I['arm' + s], cq = Q[I['clav' + s]], hd0 = rest[I['fore' + s]], sh = rest[a]; for (let j = 0; j < 3; j++) t2[j] = hd0[j] - sh[j]; vnorm(t2, t2); qrot(t1, cq, t2); qrot(t3, Q[a], t2); const th = Math.acos(clamp(t1[0] * t3[0] + t1[1] * t3[1] + t1[2] * t3[2], -1, 1)) / D2R, k = th < 1 ? 1 : (58 * Math.tanh(th / 62)) / th; qfromTo(q1, t1, t3); q2[0] = q2[1] = q2[2] = 0; q2[3] = 1; qslerp(q2, q2, q1, k); qmul(Q[ji], q2, cq); const up = smooth((th - 50) / 60) * 0.018; vset(t3, -m * 0.35 * up, up, 0); qrot(t3, cq, t3); vadd(P[ji], P[a], t3); }
      // 无名指、小指：握得越紧跟得越紧；张开时依次舒展、外撇
      const h = CH['hand' + s], S = w.S, R = w.R['arm' + s], f1 = S[h + 5], f2 = S[h + 6], sp = S[h + 7], fan = smooth((sp - 3) / 7), hi = I['hand' + s];
      const tight = (x) => x + Math.max(0, x - 50) * 0.55; for (const [nm, k2] of [['index', 4], ['fing', 6]]) { qaxis(q1, R.flex, tight(S[h + k2]) * D2R); qmul(Q[I[nm + s + 2]], Q[I[nm + s + 1]], q1); } // 只有两节骨头：攥紧时末节多卷一些，指尖才埋进掌心
      for (const [nm, a, b, sx] of [['ring', 1.1 - 0.5 * fan, 1.0 - 0.35 * fan, 0.55], ['pink', 1.2 - 0.95 * fan, 1.02 - 0.6 * fan, 1.35]]) {
        const i1 = XI[nm + s + 1], i2 = XI[nm + s + 2], cap1 = Math.min(f1 * a, 92), cap2 = tight(Math.min(f2 * b, 100)); child(P[i1], hi, i1, hi); qaxis(q1, R.flex, cap1 * D2R); qaxis(q2, R.P, -m * sp * (0.7 + sx) * D2R); qmul(q1, q2, q1); qmul(Q[i1], Q[hi], q1); child(P[i2], i1, i2, i1); qaxis(q1, R.flex, cap2 * D2R); qmul(Q[i2], Q[i1], q1);
      }
    }
    base.commit.call(w, t, c); for (let i = X0; i < X0 + EXTRA.length; i++) w.writeBone(i); w.tex.needsUpdate = true;
    if (X.trem) tremble();
  };
  // 憋笑的尾巴：在柔体之上再叠一层快抖，只抖后半截
  function tremble() { const t = X.tt, env = 0.45 + 0.55 * Math.max(0, Math.sin(t * 7.3)) ** 2; for (let i = 5; i <= 8; i++) { const b = I['tail' + i], p = i === 5 ? b : I['tail' + (i - 1)], a = Math.sin(t * 46 - i * 0.9) * X.trem * env * (i - 4) * 2.6 * D2R; qaxis(q1, [1, 0, 0], a); if (i > 5) { vsub(t1, rest[b], rest[p]); qrot(t1, Q[p], t1); vadd(P[b], P[p], t1); } qmul(Q[b], Q[b], q1); w.writeBone(b); } w.tex.needsUpdate = true; }
  return w;
}

/** 只有真身、不带披挂（试戏与检查身体用） */
defineActor('wukongBare', (stage) => { const w = FACE_D.rig(shenPose(shenSkills(wukongSkills(new Actor(stage, wukongDef(stage)))))); w.reset(); return w; });
/** 真身加披挂。tw 见 wukongDef */
/** 弯眼：整片转动下睑只会把它端平，拱不起来。这里给下睑加三个形变目标，睑缘中段往上拱成“∩”，两角不动，越往下带得越少（底边不露缝） */
function lidArc(def) {
  const E = def.meta.lidArc; if (!E) return; const Yd = (x) => { const u = clamp((x + 0.8) / 1.64) * 32, i = Math.min(31, Math.floor(u)); return E[i] + (E[i + 1] - E[i]) * (u - i); };
  for (const s of 'LR') {
    const g = def.geos['lidD' + s], c = def.joints['eye' + s], m = s === 'L' ? 1 : -1; if (!g || g.morphAttributes.position) continue; const P = g.attributes.position, N = g.attributes.normal, n = P.count, out = [];
    for (const k of [1 / 3, 2 / 3, 1]) {
      const A = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        const x = P.getX(i) - c[0], y = P.getY(i) - c[1], z = P.getZ(i) - c[2], r = Math.hypot(x, y, z) || 1, xn = (m * x) / r, rho = Math.max(0.1, Math.sqrt(Math.max(0, 1 - xn * xn))), as = (v) => Math.asin(clamp(v / rho, -0.98, 0.98)), e = as(Yd(xn)), u = (xn - 0.025) / 0.8, ph = Math.atan2(y, z);
        const top = 0.07 + 0.365 * (xn - 0.025) + 0.27 * Math.max(0, 1 - u * u), a = k * Math.max(0, as(top) - e) * clamp(1 - (e - ph) / 1.35) * clamp((1 - Math.abs(u)) * 6);
        const cs = Math.cos(a), sn = Math.sin(a); A[i * 3] = P.getX(i); A[i * 3 + 1] = c[1] + y * cs + z * sn; A[i * 3 + 2] = c[2] + z * cs - y * sn;
      }
      const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(A.slice(), 3)); q.setIndex(g.index); q.computeVertexNormals(); const B = q.attributes.normal.array;
      for (let i = 0; i < n; i++) { A[i * 3] -= P.getX(i); A[i * 3 + 1] -= P.getY(i); A[i * 3 + 2] -= P.getZ(i); B[i * 3] -= N.getX(i); B[i * 3 + 1] -= N.getY(i); B[i * 3 + 2] -= N.getZ(i); }
      out.push([new THREE.BufferAttribute(A, 3), new THREE.BufferAttribute(B, 3)]);
    }
    g.morphAttributes.position = out.map((o) => o[0]); g.morphAttributes.normal = out.map((o) => o[1]); g.morphTargetsRelative = true;
  }
}
const tent = (I, k) => { const x = clamp(k) * 3; for (let i = 0; i < 3; i++) I[i] = Math.max(0, 1 - Math.abs(x - i - 1)); };
export function makeWukong(stage, tw = FACE_D) {
  const a = wukongDef(stage, tw), def = { ...a }; let g = {}; try { g = gear(stage, { J: a.joints, body: a.mats.head, H: a.height, HD: a.headH, def: a, jian: [XI.jianL, XI.jianR] }) || {}; } catch (e) { console.error('悟空的披挂没装上：', e); }
  for (const k of ['geos', 'mats', 'parts', 'strands', 'cloths', 'props', 'sockets', 'looks', 'moods', 'body', 'face']) if (g[k]) def[k] = { ...a[k], ...g[k] };
  if (def.geos.f_tuft) def.looks = Object.fromEntries(Object.entries(def.looks).map(([k, l]) => [k, l.includes('tuft') ? [...l, 'f_tuft'] : l])); // 头顶那撮毛的壳层毛：跟着 tuft 一起出入
  if (def.shen) shenDress(def);
  const grow = bigHead(def, tw.headK ?? HEAD_K, EXTRA.slice(0, 2).map((b) => XI[b])); lidArc(def); const w = grow(wukongSkills(new Actor(stage, def))); if (def.shen) shenSkills(w); for (const [k, q] of [['lidDL', 0.01], ['lidDR', 0.02]]) { const o = w.parts[k]; if (o?.morphTargetInfluences) { o.userData.lod = false; o.renderOrder = q; } } // 引擎会把远处的四片眼皮并成一件、换成减面网格，那两条路都不带形变；次序错开就单独画
  def.mats.head.userData.u.uFace.value.set(...def.meta.HC, def.meta.HD); g.setup?.(w); if (def.shen) shenPose(w); tw.rig?.(w); w.reset(); return w;
}
defineActor('wukong', (stage) => makeWukong(stage));
