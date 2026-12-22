// 演员。一副 52 骨的骨架，若干蒙皮部件，加尾巴、飘带、披风、道具。
// 每帧：reset() 回默认 → 导演用链式调用改“姿态参数” → resolve() 一次性解算成骨骼矩阵。
// 姿态参数是一条扁平的数组，所有姿态、步态、动作都在这条数组上混合，最后才做 IK，所以任何两个姿态之间都能平滑过渡且脚不离地。
import * as THREE from 'three';
import { U } from './globals.js';
import { mat, mesh } from './mat.js';
import { BONES, PARENT, INDEX, tips } from '../lib/skeleton.js';
import { clamp, smooth, ease, wob2, hash } from '../lib/util.js';
import { POSES, ACTS, HANDS } from '../cast/poses.js';
import { Strand, Cloth } from './cloth.js';
import { D2R, v3, qt, vset, vcopy, vadd, vsub, vmad, vmix, vscale, vdot, vlen, vcross, vnorm, dist, qcopy, qset, qmul, qconj, qrot, qaxis, qeul, qslerp, qfromTo, qframe, twoBone } from './ik.js';

// —— 参数表：名字 → 在数组里的起点。组号决定 seq 里各部位的先后（0 重心与腿先动，1 躯干，2 手臂，3 头与手指后到）
const CH = {}, GROUP = []; let N = 0;
const ch = (name, n, g) => { CH[name] = N; for (let i = 0; i < n; i++) GROUP.push(g); N += n; };
ch('lift', 1, 0); ch('hips', 3, 0); ch('lean', 3, 0); ch('flip', 3, 0); ch('spine', 3, 1); ch('head', 3, 3);
for (const s of 'LR') { const a = 'arm' + s; ch(a + 'p', 3, 2); ch(a + 'len', 1, 2); ch(a + 'root', 1, 2); ch(a + 'gnd', 1, 2); ch(a + 'hd', 1, 2); ch(a + 'mid', 1, 2); ch(a + 'pole', 3, 2); ch(a + 'poleW', 1, 2); ch(a + 'roll', 1, 2); ch(a + 'wrist', 2, 3); ch(a + 'fing', 3, 2); ch(a + 'palm', 3, 2); ch(a + 'handW', 1, 2); ch('clav' + s, 2, 1); ch('hand' + s, 8, 3); }
for (const s of 'LR') { const a = 'leg' + s; ch(a + 'p', 3, 0); ch(a + 'pole', 3, 0); ch(a + 'poleW', 1, 0); ch(a + 'foot', 2, 0); ch(a + 'air', 1, 0); }
ch('tail', 5, 3); ch('aim', 3, 2); ch('aimW', 1, 2); ch('grip', 1, 2); ch('two', 1, 2); ch('twoW', 1, 2); ch('plant', 1, 2); ch('expr', 9, 3);
const EXPR = ['brow', 'browIn', 'lid', 'squint', 'wide', 'smile', 'open', 'pucker', 'mouthY'];
const TAIL = ['lift', 'curl', 'side', 'wave', 'stiff'];

/** 默认站姿：微微稍息，不是立正 */
const DEFAULT = {
  lift: 0, hips: [0.07, -0.025, 0.01], lean: [-2, 3, -4], flip: [0, 0, 0], spine: [3, -4, 5], head: [2, 3, -3],
  armL: { p: [0.24, -0.92, 0.1], hand: 'relax', roll: 0, wrist: [0, 0] }, armR: { p: [0.22, -0.9, 0.18], hand: 'relax', roll: 0, wrist: [0, 0] }, clavL: [0, 0], clavR: [0, 0],
  legL: { p: [0.02, 0, -0.02], foot: [0, 8], air: 0 }, legR: { p: [0.13, 0, 0.1], foot: [0, 20], air: 0 },
  tail: { lift: 30, curl: 140, side: 12, wave: 0.35, stiff: 1 }, grip: 0.36,
};
const TV = new Float32Array(N), TM = new Uint8Array(N);
const put = (i, x) => { TV[i] = x; TM[i] = 1; };
const put3 = (i, a) => { put(i, a[0]); put(i + 1, a[1]); put(i + 2, a[2]); };
const handOf = (h) => (typeof h === 'string' ? HANDS[h] || HANDS.relax : h);
function putArm(s, o, full) {
  const a = 'arm' + s;
  if (o.p) { put3(CH[a + 'p'], o.p); put(CH[a + 'len'], vlen(o.p)); put(CH[a + 'root'], o.space === 'root' || o.space === 'ground' ? 1 : 0); put(CH[a + 'gnd'], o.space === 'ground' ? 1 : 0); put(CH[a + 'hd'], o.space === 'head' ? 1 : 0); put(CH[a + 'mid'], o.space === 'mid' ? 1 : 0); }
  if (o.pole) { put3(CH[a + 'pole'], o.pole); put(CH[a + 'poleW'], 1); } else if (full || (o.p && !o.keepPole)) put(CH[a + 'poleW'], 0);
  if (o.roll !== undefined) put(CH[a + 'roll'], o.roll);
  if (o.wrist) { put(CH[a + 'wrist'], o.wrist[0]); put(CH[a + 'wrist'] + 1, o.wrist[1]); }
  if (o.fingers) { put3(CH[a + 'fing'], o.fingers); put3(CH[a + 'palm'], o.palm || [0, -1, 0]); put(CH[a + 'handW'], 1); } else if (full || o.p) put(CH[a + 'handW'], 0);
  if (o.hand) { const h = handOf(o.hand); for (let i = 0; i < 8; i++) put(CH['hand' + s] + i, h[i]); }
}
function putLeg(s, o, full) {
  const a = 'leg' + s;
  if (o.p) put3(CH[a + 'p'], o.p);
  if (o.pole) { put3(CH[a + 'pole'], o.pole); put(CH[a + 'poleW'], 1); } else if (full || o.p) put(CH[a + 'poleW'], 0);
  if (o.foot) { put(CH[a + 'foot'], o.foot[0]); put(CH[a + 'foot'] + 1, o.foot[1]); }
  if (o.air !== undefined) put(CH[a + 'air'], o.air); else if (full) put(CH[a + 'air'], 0);
}
function putAll(o, full) {
  if (o.lift !== undefined) put(CH.lift, o.lift);
  for (const k of ['hips', 'lean', 'flip', 'spine', 'head']) if (o[k]) put3(CH[k], o[k]);
  for (const s of 'LR') { if (o['arm' + s]) putArm(s, o['arm' + s], full); if (o['leg' + s]) putLeg(s, o['leg' + s], full); const c = o['clav' + s]; if (c) { put(CH['clav' + s], c[0]); put(CH['clav' + s] + 1, c[1]); } }
  if (o.tail) TAIL.forEach((k, i) => { if (o.tail[k] !== undefined) put(CH.tail + i, o.tail[k]); });
  if (o.aim) { put3(CH.aim, o.aim); put(CH.aimW, 1); } else if (full) put(CH.aimW, 0);
  if (o.grip !== undefined) put(CH.grip, o.grip);
  if (o.two !== undefined) { put(CH.two, o.two); put(CH.twoW, 1); } else if (full) put(CH.twoW, 0);
  if (o.plant !== undefined) put(CH.plant, o.plant); else if (full) put(CH.plant, 0);
  if (o.expr) EXPR.forEach((k, i) => { if (o.expr[k] !== undefined) put(CH.expr + i, o.expr[k]); });
}
/** 左右镜像 */
function mirror(o) {
  const r = { ...o, armL: o.armR, armR: o.armL, legL: o.legR, legR: o.legL, clavL: o.clavR, clavR: o.clavL }, n = (a, i, j) => a && a.map((x, k) => (k === i || k === j ? -x : x));
  r.hips = n(o.hips, 0); for (const k of ['lean', 'spine', 'head', 'flip']) r[k] = n(o[k], 1, 2);
  if (o.tail) r.tail = { ...o.tail, side: -(o.tail.side || 0) };
  for (const k in r) if (r[k] === undefined) delete r[k]; return r;
}
const flat = (o) => { if (!o.base) return o; const { base, ...x } = o, b = lookup(base), r = { ...b, ...x }; for (const s of ['armL', 'armR', 'legL', 'legR', 'tail']) if (b[s] && x[s]) r[s] = { ...b[s], ...x[s] }; return r; };
function lookup(name) { const m = name.endsWith('~'), n = m ? name.slice(0, -1) : name, o = POSES[n]; if (!o) throw new Error(`没有这个姿态：${name}。已有：${Object.keys(POSES).join(' ')}`); const f = flat(o); return m ? mirror(f) : f; }
const cache = new Map();
const take = () => ({ v: TV.slice(), m: TM.slice() });
/** 姿态 → 参数数组。名字、或带 base 的对象 = 完整姿态；普通对象 = 只改写到的参数 */
function compile(p) {
  if (typeof p === 'string') { let c = cache.get(p); if (!c) { c = full(lookup(p)); cache.set(p, c); } return c; }
  if (p.v) return p; if (p.base) return full(flat(p));
  TM.fill(0); putAll(p, false); return take();
}
function full(o) { TM.fill(0); TV.fill(0); putAll(DEFAULT, true); putAll(flat(o), true); for (let i = 0; i < N; i++) if (i < CH.expr) TM[i] = 1; return take(); }
let BASE = null;

// —— 步态参数。stride 一个完整周期走过的距离（腿长）；duty 单脚着地占比；其余见 gait()
export const GAITS = {
  walk: { stride: 1.5, duty: 0.6, lift: 0.13, bounce: 0.022, crouch: -0.035, sway: 0.045, lean: 4, spine: 2, twist: 7, roll: 4, strike: -20, push: 42, wide: 0.0, toe: 9, armF: [0.2, -0.78, 0.44], armB: [0.3, -0.86, -0.32], head: 2, hand: 'relax' },
  swagger: { stride: 1.55, duty: 0.62, lift: 0.17, bounce: 0.034, crouch: -0.03, sway: 0.1, lean: -7, spine: -7, twist: 13, roll: 8, strike: -26, push: 40, wide: 0.1, toe: 24, armF: [0.42, -0.7, 0.42], armB: [0.5, -0.74, -0.34], head: -5, hand: 'relax' },
  march: { stride: 1.35, duty: 0.6, lift: 0.26, bounce: 0.02, crouch: -0.02, sway: 0.03, lean: 0, spine: -4, twist: 5, roll: 2, strike: -8, push: 30, wide: 0, toe: 6, armF: [0.06, -0.5, 0.66], armB: [0.2, -0.86, -0.38], head: 0, hand: 'fist' },
  run: { stride: 3.1, duty: 0.36, lift: 0.5, bounce: -0.05, crouch: -0.14, sway: 0.02, lean: 20, spine: 10, twist: 13, roll: 4, strike: -8, push: 62, wide: -0.03, toe: 4, armF: [0.02, -0.2, 0.5], armB: [0.42, -0.5, -0.46], head: -22, hand: 'fist', fly: 0.1 },
  sprint: { stride: 3.8, duty: 0.3, lift: 0.62, bounce: -0.06, crouch: -0.24, sway: 0, lean: 40, spine: 14, twist: 16, roll: 4, strike: 4, push: 70, wide: -0.03, toe: 2, armF: [0.0, -0.05, 0.62], armB: [0.44, -0.3, -0.66], head: -46, hand: 'fist', fly: 0.14 },
  prowl: { stride: 1.7, duty: 0.66, lift: 0.2, bounce: 0.012, crouch: -0.36, sway: 0.05, lean: 38, spine: 26, twist: 12, roll: 5, strike: -4, push: 34, wide: 0.12, toe: 18, armF: [0.2, -0.5, 0.66], armB: [0.34, -0.74, 0.12], head: -48, hand: 'claw' },
  sneak: { stride: 1.0, duty: 0.58, lift: 0.3, bounce: 0.03, crouch: -0.2, sway: 0.06, lean: 22, spine: 18, twist: 8, roll: 5, strike: 26, push: 30, wide: 0, toe: 8, armF: [0.2, -0.16, 0.56], armB: [0.24, -0.26, 0.42], head: -26, hand: 'claw' },
};

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _v = new THREE.Vector3();
const T1 = v3(), T2 = v3(), T3 = v3(), T4 = v3(), Q1 = qt(), Q2 = qt(), Q3 = qt();
let SEED = 1;
const w0 = (a) => a.root.matrixWorld.elements[13];

/** 通用神态。各角色脸型不同，请在自己的 def.moods 里按样子微调 */
export const MOODS = {
  平静: {}, 得意: { smile: 0.75, squint: 0.35, brow: 0.2, browIn: -0.15 }, 坏笑: { smile: 0.7, squint: 0.5, brow: -0.25, browIn: -0.2 }, 大笑: { smile: 1, open: 0.75, squint: 0.8, brow: 0.35 }, 憋笑: { smile: 0.55, squint: 0.75, brow: 0.45, pucker: 0.3 },
  愣: { brow: 0.55, wide: 0.5, open: 0.12, smile: 0 }, 惊: { brow: 0.9, wide: 1, open: 0.5 }, 疑惑: { brow: 0.25, browIn: 0.35, squint: 0.25, smile: -0.12 }, 好奇: { brow: 0.5, wide: 0.45, open: 0.08, smile: 0.15 }, 馋: { brow: 0.4, wide: 0.3, smile: 0.45, open: 0.12 },
  心疼: { brow: 0.75, browIn: 0.6, lid: 0.18, smile: -0.2 }, 强笑: { brow: 0.6, browIn: 0.45, smile: 0.4, squint: 0.2 }, 怕: { brow: 0.85, browIn: 0.6, wide: 0.6, smile: -0.35, open: 0.08 }, 盼: { brow: 0.6, browIn: 0.35, wide: 0.35, open: 0.1, smile: 0.1 },
  怒: { brow: -0.95, browIn: -0.4, squint: 0.45, smile: -0.45 }, 冷: { brow: -0.4, squint: 0.3, smile: -0.15, lid: 0.12 }, 困: { lid: 0.6, brow: 0.2, smile: 0.1 }, 睡: { lid: 1, brow: 0.1, smile: 0.15, blink: false }, 安心: { smile: 0.4, squint: 0.25, brow: 0.3, browIn: 0.15 }, 疲倦: { lid: 0.35, brow: 0.35, browIn: 0.4, smile: -0.2 }, 体面: { smile: 0.45, squint: 0.4, brow: 0.3 },
};
export class Actor {
  constructor(stage, def) {
    this.stage = stage; this.def = def; const J = this.J = def.joints; this.root = new THREE.Group(); this.root.matrixAutoUpdate = false; this.root.name = def.name || 'actor';
    BASE ??= full({}); this.S = new Float32Array(N); this.seed = def.seed ?? SEED++;
    const n = this.n = BONES.length; this.pos = Array.from({ length: n }, v3); this.rot = Array.from({ length: n }, qt); this.rest = BONES.map((b) => (J[b] || [0, 0, 0]).slice());
    this.H = def.height || J.head[1] * 1.12; this.LL = J.legL[1] - J.footL[1]; this.hd = def.headH || (J.head[1] - J.neck[1]) / 0.3;
    this.initRest();
    // 假骨架：矩阵由自己算好直接写进贴图，不走 Bone 场景图，省 CPU
    const size = Math.max(4, Math.ceil(Math.sqrt(n * 4) / 4) * 4); this.bm = new Float32Array(size * size * 4);
    const tex = this.tex = new THREE.DataTexture(this.bm, size, size, THREE.RGBAFormat, THREE.FloatType); tex.needsUpdate = true;
    this.skeleton = { bones: [], boneMatrices: this.bm, boneTexture: tex, frame: -1, update() {}, computeBoneTexture() { return this; }, dispose() {} };
    // 部件
    this.parts = {}; this.mats = []; this.uOld = new Map(); this.sph = new THREE.Sphere(new THREE.Vector3(0, this.H * 0.5, 0), this.H * 1.4);
    for (const k in def.geos || {}) this.addPart(k, def.geos[k], def.mats?.[k] || def.mats?.default || (this.defMat ??= mat({ color: 0xb8a488, roughness: 0.6 })), def.parts?.[k]);
    this.socks = {}; for (const k in def.sockets || {}) this.socks[k] = { ...def.sockets[k], i: INDEX[def.sockets[k].bone] };
    this.riders = []; this.props = {}; for (const k in def.props || {}) this.addProp(k, def.props[k]);
    this.strands = {}; this.cloths = {}; this.caps = this.buildCaps(def.body);
    for (const k in def.strands || {}) this.addStrand(k, def.strands[k]);
    for (const k in def.cloths || {}) this.addCloth(k, def.cloths[k]);
    this.w = { p: new THREE.Vector3(), yaw: 0, tilt: [0, 0, 0], sc: 1, sq: 0 }; this.gz = []; this.reset();
  }
  // —— 组装（构建时用）
  addPart(name, geo, material, { cast = true, receive = true, order } = {}) {
    let m; if (geo.isObject3D) m = geo; else m = new THREE.SkinnedMesh(geo, material);
    if (m.isSkinnedMesh) { m.skeleton = this.skeleton; m.bindMode = THREE.DetachedBindMode; m.bindMatrix.identity(); m.bindMatrixInverse.identity(); m.boundingSphere = this.sph; if (geo.isObject3D && this.def.mats?.[name]) m.material = material; }
    m.castShadow = geo.isObject3D ? m.castShadow : cast; m.receiveShadow = receive; if (order !== undefined) m.renderOrder = order; m.name = name; if (m.material?.userData?.depth) m.customDepthMaterial = m.material.userData.depth;
    this.parts[name] = m; this.track(m.material); this.root.add(m); return m;
  }
  track(m) { for (const x of [].concat(m || [])) if (x?.userData?.u && !this.mats.includes(x)) this.mats.push(x); }
  /** 把刚性物件（冠、甲片、灯）跟到骨头上。默认物件按“角色静止姿态的模型坐标”建模；local:true 则以关节为原点，可给 pos/rot/scale */
  attach(bone, obj, { local = false, pos, rot, scale } = {}) {
    const g = new THREE.Group(); g.matrixAutoUpdate = false; g.add(obj); if (pos) obj.position.set(...pos); if (rot) obj.rotation.set(...rot); if (scale) obj.scale.setScalar(scale);
    obj.traverse((o) => this.track(o.material)); this.riders.push({ g, i: INDEX[bone], local }); this.root.add(g); return obj;
  }
  /** 道具：长轴 +Y、原点在中心。userData.len 为自然长度；有 userData.setSize(len, thick) 则改尺寸时调用它，否则直接缩放 */
  addProp(name, obj) { const o = obj.root || obj; o.matrixAutoUpdate = false; o.visible = false; this.props[name] = o; o.userData.len ??= 1.5; o.traverse((x) => this.track(x.material)); this.root.add(o); return o; }
  addStrand(name, d) { const s = new Strand(this, { name, ...d }); this.strands[name] = s; if (s.mesh) { this.root.add(s.mesh); this.track(s.mesh.material); } return s; }
  addCloth(name, d) { const s = new Cloth(this, { name, ...d }); this.cloths[name] = s; this.root.add(s.mesh); this.track(s.mesh.material); return s; }

  /** 静止姿态里算一次的量：骨长、铰链坐标架、手的掌心与握轴 */
  initRest() {
    const J = this.J, sub = (a, b) => vsub(v3(), J[a], J[b]), R = this.R = {};
    for (const s of 'LR') {
      const m = s === 'L' ? 1 : -1, A = sub('fore' + s, 'arm' + s), B = sub('hand' + s, 'fore' + s), C = sub('hand' + s, 'arm' + s), n = vcross(v3(), C, [0, 0, -1]);
      const D = vnorm(v3(), B), P = vnorm(v3(), vcross(v3(), [0, 0, -m], D)); // 掌心法线：静止时朝大腿
      const Tt = vnorm(v3(), vcross(v3(), D, vscale(v3(), P, m))); if (Tt[2] < 0) vscale(Tt, Tt, -1);
      const fl = vnorm(v3(), vcross(v3(), D, P)), dv = vnorm(v3(), vcross(v3(), D, Tt)), pc = vscale(v3(), D, 0.056 * this.H); vmad(pc, pc, P, 0.017 * this.H);
      const th = vnorm(v3(), sub('thumb' + s + '2', 'thumb' + s + '1'));
      R['arm' + s] = { a: vlen(A), b: vlen(B), fa: qconj(qt(), qframe(qt(), A, n)), fb: qconj(qt(), qframe(qt(), B, n)), D, P, T: Tt, flex: fl, dev: dv, grip: pc, axis: vnorm(v3(), vmad(v3(), Tt, D, 0.3)), palmF: qconj(qt(), qframe(qt(), D, P)), thx: vnorm(v3(), vcross(v3(), th, P)), len: vlen(A) + vlen(B) };
      const a = sub('shin' + s, 'leg' + s), b = sub('foot' + s, 'shin' + s), c = sub('foot' + s, 'leg' + s), nn = vcross(v3(), c, [0, 0, 1]);
      R['leg' + s] = { a: vlen(a), b: vlen(b), len: vlen(a) + vlen(b), fa: qconj(qt(), qframe(qt(), a, nn)), fb: qconj(qt(), qframe(qt(), b, nn)), ball: sub('toe' + s, 'foot' + s), heel: [0, -J['foot' + s][1] * 0.9, -0.035 * this.H] };
    }
    this.AL = R.armL.len; this.F = {}; for (const s of 'LR') this.F[s] = { sh: v3(), el: v3(), wr: v3(), n: v3(), qf: qt(), qn: qt() };
  }
  buildCaps(b = {}) {
    const H = this.H, r = { hips: 0.075, spine: 0.07, chest: 0.085, neck: 0.035, head: this.hd * 0.44 / H, arm: 0.034, fore: 0.028, leg: 0.052, shin: 0.036, ...b }, T = tips(this.J), out = [];
    const add = (bn, r0, r1) => { if (T[bn]) out.push({ i: INDEX[bn], a: this.J[bn], b: T[bn], ra: r0 * H, rb: r1 * H, A: v3(), B: v3() }); };
    add('hips', r.hips, r.spine); add('spine', r.spine, r.chest); add('chest', r.chest, r.neck);
    const h = this.J.head, c = this.hc = [h[0], h[1] + this.hd * 0.4, h[2] + 0.01 * H]; out.push({ i: INDEX.head, a: c, b: c, ra: r.head * H, rb: r.head * H, A: v3(), B: v3() });
    for (const s of 'LR') { add('arm' + s, r.arm * 1.15, r.arm); add('fore' + s, r.arm, r.fore); out.push({ i: INDEX['leg' + s], a: this.J['leg' + s], b: this.J['shin' + s], ra: r.leg * 1.12 * H, rb: r.leg * 0.85 * H, A: v3(), B: v3() }, { i: INDEX['shin' + s], a: this.J['shin' + s], b: this.J['foot' + s], ra: r.shin * 1.1 * H, rb: r.shin * H, A: v3(), B: v3() }); }
    this.solid = out.slice(0, 4); return out; // 前四个（髋、腰、胸、头）手不能插进去
  }

  // —— 生命周期
  reset() {
    this.S.set(BASE.v); const w = this.w; w.p.set(0, 0, 0); w.yaw = 0; w.tilt[0] = w.tilt[1] = w.tilt[2] = 0; w.sc = 1; w.sq = 0; w.m = null; this.gz.length = 0;
    (this.ext ??= []).length = 0; this.noDodge = false; this.life = { breathe: 1, drift: 1, blink: 1, rate: 1 }; this.ho = null; this.pin = {}; this.air = 0; this.fl = 0; this.addHead = [0, 0, 0]; this.shut = 0; this.eyeAdd = null; this.floorY = -1e9; this.dirty = true;
    for (const k in this.props) this.props[k].visible = false;
    for (const k in this.parts) this.parts[k].visible = true;
    for (const k in this.strands) this.strands[k].reset(); for (const k in this.cloths) this.cloths[k].reset(); this.look(this.def.defaultLook);
    for (const m of this.mats) { const u = m.userData.u; if (u.uTint) u.uTint.value.w = 0; if (u.uDissolve) u.uDissolve.value = 0; }
    for (const [x, v] of this.uOld) if (v?.isColor || v?.isVector2 || v?.isVector3 || v?.isVector4) x.value.copy(v); else x.value = v;
    return this;
  }
  /** 变体：只显示 looks[名] 列出的部件（同名的飘带、披风也受控） */
  look(name) { const L = name && this.def.looks?.[name]; if (!L) return this; for (const k in this.parts) this.parts[k].visible = L.includes(k); for (const k in this.strands) this.strands[k].show(L.includes(k)); for (const k in this.cloths) this.cloths[k].show(L.includes(k)); return this; }
  show(...names) { return this.vis(names, true); }
  hide(...names) { return this.vis(names, false); }
  vis(names, v) { for (const k of names.flat()) { if (this.parts[k]) this.parts[k].visible = v; this.strands[k]?.show(v); this.cloths[k]?.show(v); } return this; }

  // —— 走位
  at(x, y, z) { const p = this.w.p; x?.isVector3 ? p.copy(x) : Array.isArray(x) ? p.set(...x) : p.set(x, y, z); this.w.m = null; this.dirty = true; return this; }
  /** 朝向：世界点 / 另一个演员 / 角度（0=+Z，正=向他自己左转）；k 可做转身过渡（从当前朝向转过去） */
  face(target, k = 1) {
    let y; if (typeof target === 'number') y = target * D2R; else { const q = this.pt(target); y = Math.atan2(q.x - this.w.p.x, q.z - this.w.p.z); }
    const d = Math.atan2(Math.sin(y - this.w.yaw), Math.cos(y - this.w.yaw)); this.w.yaw += d * k; this.dirty = true; return this;
  }
  turn(deg) { this.w.yaw += deg * D2R; this.dirty = true; return this; }
  /** 整个人连同脚下平面倾斜（站在斜面、云头颠簸）：[俯仰, 转, 侧] */
  tilt(p, y = 0, s = 0) { const t = Array.isArray(p) ? p : [p, y, s]; for (let i = 0; i < 3; i++) this.w.tilt[i] += t[i]; this.dirty = true; return this; }
  scale(s) { this.w.sc = s; this.dirty = true; return this; }
  /** 压缩拉伸：正=拉长，负=压扁，体积不变；0.1 明显，0.25 夸张 */
  squash(k) { this.w.sq += k; this.dirty = true; return this; }
  /** 空翻：以髋为心整体旋转，[前翻, 转体, 侧翻] 角度 */
  flip(p, y = 0, s = 0) { const t = Array.isArray(p) ? p : [p, y, s]; for (let i = 0; i < 3; i++) this.S[CH.flip + i] += t[i]; this.dirty = true; return this; }
  /** 离地高度（米），叠加 */
  up(h) { this.air += h; this.dirty = true; return this; }
  /** 按抛物线跳：t 在 [t0,t1] 内腾空，顶点高 h 米 */
  hop(t, t0, t1, h) { const u = (t - t0) / (t1 - t0); return u > 0 && u < 1 ? this.up(4 * h * u * (1 - u)) : this; }

  // —— 姿态
  /** 混入一个姿态。名字（可加 ~ 镜像）或对象；k 0..1，略超出会外推（配合 'back' 缓动得到弹性） */
  pose(p, k = 1) { if (!k) return this; this.mix(compile(p), clamp(k, -0.4, 1.4)); return this; }
  mix(c, k) { const S = this.S, { v, m } = c; for (let i = 0; i < N; i++) if (m[i]) S[i] += (v[i] - S[i]) * k; this.dirty = true; }
  /**
   * 连续动作：seq(t, [[0,'ready'],[.4,'chopUp','io'],[.55,'chop','in'],[1,'ready']], { lag:.045 })
   * 写了缓动的一段到点即停；没写的顺滑穿过。lag 让躯干、手臂、头依次滞后，打击（in 类缓动）之后自动带一点余震。
   */
  seq(t, keys, { lag = 0.04, k = 1, recoil = 1 } = {}) {
    const C = keys.map((x) => { const c = compile(x[1]); return c; }), S = this.S, n = keys.length, tm = [t, t - lag * 0.4, t - lag, t - lag * 1.5];
    const seg = tm.map((q) => {
      if (q <= keys[0][0]) return { j: 0, u: 0 }; if (q >= keys[n - 1][0]) return { j: n - 1, u: 0, q };
      let j = 0; while (j < n - 2 && q >= keys[j + 1][0]) j++;
      const h = keys[j + 1][0] - keys[j][0], x = (q - keys[j][0]) / h, e = keys[j + 1][2]; return { j, u: e ? (typeof e === 'function' ? e : ease[e] || smooth)(x) : x, sm: !e, h, q };
    });
    const vel = (i, j) => (j <= 0 || j >= n - 1 || keys[j][2] || keys[j + 1][2] ? 0 : (C[j + 1].v[i] - C[j - 1].v[i]) / (keys[j + 1][0] - keys[j - 1][0]));
    for (let i = 0; i < N; i++) {
      const g = seg[GROUP[i]], a = C[g.j]; if (!a.m[i] && !C[Math.min(n - 1, g.j + 1)].m[i]) continue; let x = a.v[i];
      if (g.u && C[g.j + 1]) { const b = C[g.j + 1].v[i], u = g.u; if (!g.sm) x += (b - x) * u; else { const u2 = u * u, u3 = u2 * u, h = g.h; x = x * (2 * u3 - 3 * u2 + 1) + b * (3 * u2 - 2 * u3) + vel(i, g.j) * h * (u3 - 2 * u2 + u) + vel(i, g.j + 1) * h * (u3 - u2); } }
      if (recoil && g.j > 0 && GROUP[i] > 0 && GROUP[i] < 3 && /^in/.test(keys[g.j][2] || '') && g.q !== undefined) { const d = g.q - keys[g.j][0]; x += (a.v[i] - C[g.j - 1].v[i]) * 0.09 * recoil * Math.exp(-d * 7) * Math.sin(d * 26); }
      S[i] += (x - S[i]) * k;
    }
    this.dirty = true; return this;
  }
  /** 现成动作：chop sweep uppercut thrust jump leapChop flip。t 为动作内秒数 */
  act(name, t, o = {}) {
    const A = typeof name === 'string' ? ACTS[name] : name; if (!A) throw new Error('没有这个动作：' + name + '。已有：' + Object.keys(ACTS).join(' ')); t *= o.speed ?? 1;
    this.seq(t, A.keys, o); if (A.air) { const [a, b, h] = A.air; this.hop(t, a, b, (o.height ?? h * this.LL)); }
    if (A.flip) { const [a, b, d] = A.flip; this.flip(smooth((t - a) / (b - a)) * d); } return this;
  }
  one(fn, k) { TM.fill(0); fn(); this.mix({ v: TV, m: TM }, k); return this; }
  hips(p, k = 1) { return this.pose({ hips: p }, k); }
  lean(p, k = 1) { return this.pose({ lean: p }, k); }
  spine(p, k = 1) { return this.pose({ spine: p }, k); }
  /** 手臂。o: { p, space:'chest'|'root'|'ground'(上=离地高度)|'head'(原点头心、单位半个头高)|'mid'(外从身体中线量，双手合拢用)|'world', pole, roll, wrist:[屈,偏], fingers:指向, palm:掌心朝向, hand }；world 时 p 为世界点/演员/Vector3 */
  arm(s, o, k = 1) {
    if (s === 'LR' || s === 'both') return this.arm('L', o, k).arm('R', o, k);
    if (o.space === 'world') { const { p, space, ...x } = o; this.pin['arm' + s] = { p: this.pt(p).clone(), k, grip: o.grip, late: this.S[CH['arm' + s + 'hd']] > 0.001 || this.S[CH['arm' + s + 'mid']] > 0.001 }; return Object.keys(x).length ? this.one(() => { putArm(s, { ...x }, false); if (o.pole) put(CH['arm' + s + 'poleW'], 1); }, k) : this; }
    return this.one(() => putArm(s, o, false), k);
  }
  /** 腿。o: { p:[外,上,前], pole, foot:[俯仰,外撇], air }；space:'world' 时 p 为脚踝世界坐标 */
  leg(s, o, k = 1) { if (s === 'LR') return this.leg('L', o, k).leg('R', o, k); if (o.space === 'world') { const { p, space, ...x } = o; this.pin['leg' + s] = { p: this.pt(p).clone(), k }; return this.one(() => putLeg(s, x, false), k); } return this.one(() => putLeg(s, o, false), k); }
  hand(s, h, k = 1) { return s === 'LR' ? this.hand('L', h, k).hand('R', h, k) : this.one(() => putArm(s, { hand: h }, false), k); }
  /** 头：在姿态基础上叠加 { pitch, yaw, roll } */
  head({ pitch = 0, yaw = 0, roll = 0 } = {}) { this.addHead[0] += pitch; this.addHead[1] += yaw; this.addHead[2] += roll; this.dirty = true; return this; }
  /** 看向：世界点/演员/Object3D。k 是转头进度：眼睛先到，头后到。可连着写多个，后者盖前者。{head:.75 头分担, chest:.18 胸分担, eyes:1} */
  gaze(target, k = 1, o = {}) { if (typeof k === 'object') { o = k; k = o.k ?? 1; } if (target && k > 0) { this.gz.push({ t: target.point ? target : this.pt(target).clone(), k: clamp(k), o }); this.dirty = true; } return this; }
  /** 眼神单独偏移（角度）：看左 yaw>0，看下 pitch>0 */
  eyes({ yaw = 0, pitch = 0 }) { this.eyeAdd = [pitch, yaw]; this.dirty = true; return this; }
  expr(o, k = 1) { if (o.blink === false) this.life.blink = 0; if (typeof o.blink === 'number') this.shut = o.blink; return this.one(() => putAll({ expr: o }, false), k); }
  /** 整张脸的神态（一组表情参数）。角色可在 def.moods 里改写或新增；k 可做过渡：mood('愣').mood('心疼', at(t,1,2)) */
  /** 口型：叠在当前神态上（笑着说话仍然是笑着的）。open 张 0..1，round 撮圆 0..1，wide 咧扁 0..1 */
  lips(open, round = 0, wide = 0) { const S = this.S, e = CH.expr; S[e + 6] = Math.max(open, S[e + 6] * 0.25); S[e + 7] += (Math.max(S[e + 7], round) - S[e + 7]) * 0.9; S[e + 5] = S[e + 5] * (1 - 0.55 * round) + 0.16 * wide; this.dirty = true; return this; }
  /** 说话的重音（c.say 自动调用）：d 头往下一点，b 眉往上一挑，r 头的轻摆；都是 -1..1 的小量 */
  accent(d, b = 0, r = 0) { this.addHead[0] += d * 2.8; this.addHead[1] += r * 1.6; this.addHead[2] += r * 1.1 + d * 0.5; const e = CH.expr; b = Math.max(-0.25, b); this.S[e] += b * 0.16; this.S[e + 4] += Math.max(0, b) * 0.06; this.dirty = true; return this; }
  mood(name, k = 1) { const m = this.def.moods?.[name] || MOODS[name]; if (m) this.expr(m, k); else if (!this.moodWarn) { this.moodWarn = 1; console.error(`没有神态「${name}」，可用：${Object.keys({ ...MOODS, ...this.def.moods }).join(' ')}`); } return this; }
  /** 尾巴目标形状：{ lift 尾根仰角(0 平伸, 90 竖起, -60 垂), curl 总卷曲角, side 侧摆, wave 摆动幅度, stiff 听话程度 0..2 } */
  tail(o, k = 1) { return this.one(() => putAll({ tail: o }, false), k); }
  strand(name) { return this.strands[name]; }
  /**
   * 翎子、飘带、尾巴绕开别人：w.avoid(二郎神)，或 w.avoid({ p:世界点, r:米 })、{ a, b, r } 一段胶囊。每帧写（写在对方的动作前后都行），下一帧自动清掉。
   * o: { pad 再让开几米 .03, bones 只避这些骨（默认头、躯干、四肢全避）, who 只有这几条避（默认全部），如 ['lingL','lingR'] }
   */
  avoid(q, { pad = 0.03, bones, who } = {}) {
    if (q === false) { this.noDodge = true; return this; }
    if (q.caps) { const s = q.w.sc; for (const c of q.caps) if (!bones || bones.some((b) => INDEX[b] === c.i)) this.ext.push({ A: c.A, B: c.B, ra: c.ra * s + pad, rb: c.rb * s + pad, k: 1, who }); } // A、B 是对方胶囊的活引用：对方 commit 之后才是这一帧的位置，而柔体步进总在所有人 commit 之后
    else { const v = (p) => { const x = this.pt(p); return [x.x, x.y, x.z]; }, a = v(q.p || q.a), b = q.b ? v(q.b) : a; this.ext.push({ A: a, B: b, ra: q.r + pad, rb: (q.rb ?? q.r) + pad, k: 1, who }); }
    return this;
  }
  /**
   * 翎子自动躲开同场的别人，飘带不从别人身上穿过去（导演台每帧在柔体步进前调用，不用自己写）：只挑够得着的；骑在肩上的、比自己大几倍的（佛掌、巨像）不算。w.avoid(false) 这一帧关掉
   */
  near(list) {
    const N = (this.plumes ??= Object.keys(this.strands).filter((k) => this.strands[k].kind === 'feather')); this.dodgers ??= Object.keys(this.strands).filter((k) => ['feather', 'ribbon'].includes(this.strands[k].kind)); if (!N.length || this.noDodge || !N.some((k) => this.strands[k].on)) return; const h = this.strands[N[0]].g, L = Math.max(...N.map((k) => this.strands[k].len)) * this.w.sc, S = this.H * this.w.sc;
    for (const o of list) {
      if (o === this || !o.caps || !o.w || o.root?.visible === false || o.H * o.w.sc > S * 2.5) continue; const s = o.w.sc, A = o.caps.map((c) => { const bx = c.B[0] - c.A[0], by = c.B[1] - c.A[1], bz = c.B[2] - c.A[2], px = h[0] - c.A[0], py = h[1] - c.A[1], pz = h[2] - c.A[2], l = bx * bx + by * by + bz * bz, t = l > 1e-9 ? clamp((px * bx + py * by + pz * bz) / l) : 0; return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - Math.max(c.ra, c.rb) * s; });
      if (Math.min(...A) < 0.03 * this.w.sc) continue; o.caps.forEach((c, i) => { if (A[i] < L) this.ext.push({ A: c.A, B: c.B, ra: c.ra * s + 0.03, rb: c.rb * s + 0.03, k: 1, who: this.dodgers }); });
    }
  }
  /** 尾巴、飘带、披风不穿过的地面高度（世界 y）；不写就没有地面 */
  floor(y = this.w.p.y) { this.floorY = y; return this; }
  /** 生命感：alive(0) 完全静止；alive({breathe:2, drift:.5, blink:0, rate:1.6}) 喘息 */
  alive(o) { if (typeof o === 'number') o = { breathe: o, drift: o, blink: o ? 1 : 0 }; Object.assign(this.life, o); this.dirty = true; return this; }
  breathe(k, rate = 1) { return this.alive({ breathe: k, rate }); }

  // —— 走路。dist 是走过的米数（不是时间），脚就不会打滑
  gait(name, dist, o = {}, k = 1) {
    const g = { ...(typeof name === 'string' ? GAITS[name] : name), ...o }, sc = this.w.sc, ph = o.phase !== undefined ? o.phase : dist / (g.stride * this.LL * sc) + (o.offset || 0), TA = Math.PI * 2, c = Math.cos, a = g.duty * g.stride * 0.5, mid = g.duty / 2;
    const P = { hips: [g.sway * c(TA * (ph - mid)), g.crouch + g.bounce * c(2 * TA * (ph - mid)), (g.crouch < -0.2 ? -0.04 : 0.02)], lean: [g.lean, -g.twist * c(TA * ph), -g.roll * c(TA * (ph - mid - 0.04)) * 0.8], spine: [g.spine, g.twist * 2 * c(TA * (ph - 0.03)), g.roll * 1.5 * c(TA * (ph - mid - 0.06))], head: [g.head - 1.5 * c(2 * TA * (ph - mid - 0.08)), -g.twist * 0.9 * c(TA * (ph - 0.05)), -g.roll * 0.7 * c(TA * (ph - mid - 0.08))] };
    if (g.fly) { const x = (((ph % 0.5) + 0.5) % 0.5 - g.duty) / (0.5 - g.duty); P.lift = x > 0 ? g.fly * Math.sin(Math.PI * x) : 0; } // 只在两脚都离地时腾空
    for (const s of 'LR') {
      const f = ((ph + (s === 'L' ? 0 : 0.5)) % 1 + 1) % 1; let z, y = 0, pt;
      if (f < g.duty) { const u = f / g.duty; z = a * (1 - 2 * u); pt = g.strike * (1 - smooth(u / 0.2)) + g.push * smooth((u - 0.62) / 0.38) * 0.9; }
      else { const u = (f - g.duty) / (1 - g.duty), e = u * u * (3 - 2 * u); z = a * (2 * e - 1); y = g.lift * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.8)), 1.3); pt = g.push * (0.9 + 0.25 * Math.sin(Math.PI * Math.min(1, u * 1.6))) * (1 - smooth(u / 0.62)) + g.strike * smooth((u - 0.6) / 0.4); }
      P['leg' + s] = { p: [g.wide, y, z + (g.lean > 15 ? 0.08 : 0.02)], foot: [pt, g.toe] };
      if ((g.arms ?? 1) > 0) { const e = 0.5 - 0.5 * c(TA * (ph + (s === 'L' ? 0 : 0.5) - 0.05)), q = (g.arms ?? 1) * (e - 0.5) + 0.5; P['arm' + s] = { p: vmix(v3(), g.armB, g.armF, q), roll: 8 + 14 * e, hand: g.hand, wrist: [6 - 14 * e, 0] }; }
    }
    if ((g.arms ?? 1) === 0) { delete P.armL; delete P.armR; } else if (g.only) for (const s of 'LR') if (!g.only.includes(s)) delete P['arm' + s];
    P.tail = g.lean > 15 ? { lift: 34, curl: 60, side: 14 * c(TA * ph) } : { side: 22 * c(TA * (ph - 0.1)) };
    return this.pose(P, k);
  }
  /** 走。dist 米；o: {stride,lift,bounce,sway,arms:0..1, only:'L' 只摆左臂, phase 直接给相位}；k 融入权重（起步、停步用） */
  walk(dist, o, k) { return this.gait('walk', dist, o, k); }
  run(dist, o, k) { return this.gait('run', dist, o, k); }
  prowl(dist, o, k) { return this.gait('prowl', dist, o, k); }
  /** 从 a 走到 b：u 为 0..1 进度，自动定位、转身、迈步。o.gait 换步态；o.turn=false 不自动转身 */
  go(a, b, u, o = {}) { const A = this.pt(a).clone(), B = this.pt(b).clone(), L = A.distanceTo(B); this.at(A.clone().lerp(B, u)); if (o.turn !== false) this.face(B.clone().addScaledVector(_v.copy(B).sub(A), 1)); return this.gait(o.gait || 'walk', L * u, o, o.k ?? smooth(Math.min(u, 1 - u) * L / (0.35 * this.LL))); }
  /** 失重/腾云/水中漂：t 秒；叠加在任何姿态上的缓慢起伏与四肢漂荡 */
  hover(t, k = 1, o = {}) { const r = o.rate ?? 1, w = (a, b) => Math.sin(t * a * r + b + this.seed); this.up(w(1.1, 0) * 0.035 * this.H * k); this.tilt(w(0.83, 1) * 2.5 * k, 0, w(0.67, 2) * 3 * k); const S = this.S; for (const s of 'LR') { const i = CH['arm' + s + 'p'], j = CH['leg' + s + 'p'], q = s === 'L' ? 0 : 2.1; S[i] += w(0.9, q) * 0.05 * k; S[i + 2] += w(1.1, q + 1) * 0.06 * k; if (o.legs !== 0) { S[j + 2] += w(1.0, q + 2) * 0.05 * k; S[j + 1] += w(1.2, q) * 0.03 * k; } } return this; }
  /** 水中游/空中划：两臂划水两腿交替打，phase 圈数 */
  swim(phase, k = 1) { const T = Math.PI * 2, P = { base: 'fly' }; for (const s of 'LR') { const f = phase * T + (s === 'L' ? 0 : Math.PI), c = Math.cos(f), n = Math.sin(f); P['arm' + s] = { p: [0.42 + 0.22 * n, 0.3 + 0.62 * c, 0.3 - 0.4 * n], pole: [0.8, 0, -0.6], hand: 'flat', roll: 40 }; P['leg' + s] = { p: [0.07, 0.72 + 0.12 * Math.sin(f * 2 + 1), -0.92 + 0.05 * c] }; } P.spine = [-8, 12 * Math.sin(phase * T), 0]; return this.pose(P, k); }

  // —— 道具
  /**
   * 持物。name 为 def.props/addProp 登记的名字或 Object3D；side 主手 'R'|'L'。
   * o: { aim:[外,上,前] 棍梢指向(随人), aimW:世界方向, to:棍梢指向的世界点, grip 主手握在棍身的比例(0 底 1 梢), two 副手比例(false 不扶), plant 拄地 0..1,
   *      len 米, thick 粗细倍率, spin 舞花圈数, axis 舞花轴[外,上,前], roll 绕棍自转角, mode:'hand'|'back'|'free', pos/dir(free 时世界位置(棍底)与方向), k }
   */
  hold(name, side = 'R', o = {}) { const obj = typeof name === 'string' ? this.props[name] : name.root || name; if (!obj) { if (!this.warned) { this.warned = 1; console.warn('没有登记道具：' + name); } return this; } if (obj.parent !== this.root) this.addProp(obj.name || 'prop' + Object.keys(this.props).length, obj); this.ho = { obj, s: side, k: 1, ...o }; this.dirty = true; return this; }
  drop() { if (this.ho) this.ho.obj.visible = false; this.ho = null; return this; }
  /** 道具上一点的世界坐标：0 底端，1 梢端 */
  tip(f = 1) { this.resolve(); const h = this.staff; if (!h) return this.point('handR'); return this.toWorldV(vmad(T1, h.c, h.d, (f - 0.5) * h.len)); }

  // —— 取点（给镜头、灯光、特效）
  /** 名字：骨骼名，或 eye(两眼中点) face crown(头顶) chestF(胸前) tip(棍梢) butt(棍底)，或 def.sockets 里的名字 */
  point(name, out) {
    this.resolve();
    if (name === 'tip') return this.tip(1); if (name === 'butt') return this.tip(0);
    const J = this.J, sk = this.socks[name]; let i, p;
    if (sk) { i = sk.i; p = sk.pos ? (sk.local ? vadd(T2, this.rest[i], sk.pos) : sk.pos) : this.rest[i]; }
    else if (name === 'eye' || name === 'face') { i = INDEX.head; p = vset(T2, 0, J.eyeL[1], J.eyeL[2] + this.hd * 0.1); }
    else if (name === 'crown') { i = INDEX.head; p = vset(T2, 0, J.head[1] + this.hd * 0.92, J.head[2]); }
    else if (name === 'chestF') { i = INDEX.chest; p = vset(T2, 0, (J.chest[1] + J.neck[1]) / 2, 0.09 * this.H); }
    else { i = INDEX[name]; if (i === undefined) throw new Error('没有这个骨骼/挂点：' + name); p = this.rest[i]; }
    return this.toWorldV(this.skin(T1, i, p), out);
  }
  /** 骨骼的世界朝向向量：dir('head') 脸朝向；axis 可换 [0,1,0] */
  dir(name, axis = [0, 0, 1]) { this.resolve(); qrot(T1, this.rot[INDEX[name]], axis); return new THREE.Vector3(...T1).transformDirection(this.root.matrixWorld); }
  /** 骨骼的世界矩阵（平移 + 旋转 + 整体缩放），用来把特效挂上去 */
  matrix(name, out = new THREE.Matrix4()) { this.resolve(); const i = INDEX[name]; return out.compose(_p.set(...this.pos[i]), _q.set(...this.rot[i]), _s.set(1, 1, 1)).premultiply(this.root.matrixWorld); }
  toWorldV(m, out = new THREE.Vector3()) { return out.set(m[0], m[1], m[2]).applyMatrix4(this.root.matrixWorld); }
  /** 静止姿态的点 p 跟着骨骼 i 走到哪（模型空间） */
  skin(o, i, p) { vsub(o, p, this.rest[i]); qrot(o, this.rot[i], o); return vadd(o, o, this.pos[i]); }
  pt(t) { if (t.isVector3) return t; if (Array.isArray(t)) return _v.set(...t); if (t.point) return t.point('eye'); if (t.isObject3D) return t.getWorldPosition(_v); throw new Error('看不懂的目标点'); }
  tint(col, k = 1) { const c = _c.set(col); for (const m of this.mats) m.userData.u.uTint?.value.set(c.r, c.g, c.b, k); return this; }
  dissolve(k, col) { for (const m of this.mats) { const u = m.userData.u; if (u.uDissolve) { u.uDissolve.value = k; if (col) u.uDissolveCol.value.set(...col); } } return this; }
  /** 逐个材质改 uniform：u('uGlow', 1)、u('uIris', 0xff7a3c)、u('uCheekP', [x,y,z])。只管这一帧，下一帧自动还原 */
  u(name, v) {
    for (const m of this.mats) {
      const x = m.userData.u[name]; if (!x) continue; if (!this.uOld.has(x)) this.uOld.set(x, x.value?.clone ? x.value.clone() : x.value);
      if (x.value?.isColor) x.value.set(...[].concat(v)); else if (typeof v === 'number' || typeof v === 'boolean') x.value = v; else x.value.set(...[].concat(v));
    } return this;
  }

  // —— 解算
  resolve() {
    if (!this.dirty || this.busy) return this; this.busy = true; this.dirty = false;
    const S = this.S, J = this.J, R = this.R, P = this.pos, Q = this.rot, LL = this.LL, AL = this.AL, lf = this.life, T = U.uTime.value, sd = this.seed * 7.31, I = INDEX;
    const br = Math.sin((T * lf.rate / 3.4 + hash(sd)) * Math.PI * 2) * lf.breathe, dr = lf.drift, a3 = (k, o = v3()) => vset(o, S[CH[k]], S[CH[k] + 1], S[CH[k] + 2]);
    // 根
    const w = this.w, r = this.root, c0 = J.hips, sy = 1 + w.sq, sx = 1 / Math.sqrt(Math.max(0.2, sy));
    if (w.m) r.matrix.copy(w.m); else {
      r.matrix.makeTranslation(w.p.x, w.p.y + this.air, w.p.z).multiply(_m.makeRotationY(w.yaw)); const t = w.tilt; if (t[0] || t[1] || t[2]) { qeul(Q1, ...t); r.matrix.multiply(_m.makeRotationFromQuaternion(_q.set(...Q1))); }
      r.matrix.multiply(_m.makeScale(w.sc * sx, w.sc * sy, w.sc * sx)); const L = S[CH.lift] * LL, f = CH.flip; if (L) r.matrix.multiply(_m.makeTranslation(0, L, 0));
      if (S[f] || S[f + 1] || S[f + 2]) { qeul(Q1, S[f], S[f + 1], S[f + 2]); const h = a3('hips', T1); vset(h, c0[0] + h[0] * LL, c0[1] + h[1] * LL + this.H * 0.06, c0[2] + h[2] * LL); r.matrix.multiply(_m.makeTranslation(...h)).multiply(_m.makeRotationFromQuaternion(_q.set(...Q1))).multiply(_m.makeTranslation(-h[0], -h[1], -h[2])); }
    }
    r.matrixWorldNeedsUpdate = true; r.updateWorldMatrix(true, false); r.matrixWorldNeedsUpdate = true; const inv = (this.inv ??= new THREE.Matrix4()).copy(r.matrixWorld).invert(), local = (v, o) => { _p.copy(v).applyMatrix4(inv); return vset(o, _p.x, _p.y, _p.z); };
    // 髋：重心 + 微小漂移
    const hp = a3('hips'), le = a3('lean'); const H0 = P[I.hips]; const airy = Math.max(0, 1 - S[CH.legLair] - S[CH.legRair]);
    vset(H0, c0[0] + (hp[0] + wob2(T * 0.31, sd) * 0.012 * dr) * LL, c0[1] + (hp[1] + br * 0.003) * LL, c0[2] + (hp[2] + wob2(T * 0.27, sd + 3) * 0.008 * dr) * LL);
    qeul(Q[I.hips], le[0] + wob2(T * 0.23, sd + 5) * 0.6 * dr, le[1] + wob2(T * 0.21, sd + 6) * 0.9 * dr, le[2] - wob2(T * 0.31, sd) * 0.9 * dr);
    // 腿的目标；踩地的脚够不着时，把髋往下拉，而不是让脚离地
    const LT = this.LT ??= { L: { t: v3(), h: v3(), qg: qt() }, R: { t: v3(), h: v3(), qg: qt() } }; let need = 0;
    for (const s of 'LR') {
      const m = s === 'L' ? 1 : -1, l = LT[s], b = 'leg' + s, i = CH[b + 'p'], rl = R[b], f = CH[b + 'foot'], hj = J[b], fj = J['foot' + s], ground = 1 - clamp(S[CH[b + 'air']]), pt = S[f], yaw = S[f + 1] * m;
      vset(l.t, hj[0] + m * S[i] * LL, fj[1] + S[i + 1] * LL, hj[2] + S[i + 2] * LL);
      qeul(l.qg, pt, yaw, 0); qeul(Q1, 0, yaw, 0); const pv = pt > 0 ? rl.ball : rl.heel; qrot(T1, Q1, pv); qrot(T2, l.qg, pv); vsub(T1, T1, T2); vmad(l.t, l.t, T1, ground); // 踮脚绕脚掌转，勾脚绕脚跟转
      const pin = this.pin[b]; if (pin) { local(pin.p, T1); vmix(l.t, l.t, T1, pin.k); }
      vsub(T1, hj, c0); qrot(T1, Q[I.hips], T1); vadd(l.h, H0, T1); l.ground = ground;
      const pl = ground * (1 - smooth((S[i + 1] - 0.02) / 0.1)), dh = (l.h[0] - l.t[0]) ** 2 + (l.h[2] - l.t[2]) ** 2, mx = rl.len * 0.992, vmax = Math.sqrt(Math.max(1e-6, mx * mx - dh)); need = Math.max(need, (l.h[1] - l.t[1] - vmax) * pl);
    }
    if (need > 0) { H0[1] -= need; LT.L.h[1] -= need; LT.R.h[1] -= need; }
    // 脊柱
    const child = (c, p) => { vsub(T1, this.rest[c], this.rest[p]); qrot(T1, Q[p], T1); return vadd(P[c], P[p], T1); }, sp = a3('spine'), gz = this.gz;
    let gy = 0; for (const g of gz) { if (g.t.point) g.v = this.eyeOf(g.t); else g.v = g.t; local(g.v, T2); vsub(T2, T2, H0); qrot(T2, qconj(Q1, Q[I.hips]), T2); const y = clamp(Math.atan2(T2[0], T2[2]) / D2R, -100, 100); gy += (y * (g.o.chest ?? 0.16) - gy) * smooth(g.k); }
    child(I.spine, I.hips); qeul(Q1, sp[0] * 0.42 - br * 0.2, sp[1] * 0.35 + gy * 0.4, sp[2] * 0.42); qmul(Q[I.spine], Q[I.hips], Q1);
    child(I.chest, I.spine); qeul(Q1, sp[0] * 0.58 - br * 0.7, sp[1] * 0.65 + gy * 0.6, sp[2] * 0.58); qmul(Q[I.chest], Q[I.spine], Q1); const Qc = Q[I.chest];
    // 头颈：姿态 + 叠加 + 注视
    child(I.neck, I.chest); const hd = a3('head'); for (let i = 0; i < 3; i++) hd[i] += this.addHead[i] + wob2(T * 0.37, sd + 20 + i) * 1.1 * dr; hd[0] += br * 0.4;
    vsub(T3, [0, J.eyeL[1], J.head[2]], J.neck); const eyeP = vadd(v3(), P[I.neck], qrot(T3, Qc, T3)); let ek = 0; const eg = v3(0, 0, 1);
    for (const g of gz) {
      local(g.v, T1); vsub(T1, T1, eyeP); vnorm(T1, T1); g.k2 = smooth(g.k * 2.2); vmix(eg, eg, T1, ek ? g.k2 : 1); ek += (1 - ek) * g.k2;
      qrot(T2, qconj(Q1, Qc), T1); const sh = g.o.head ?? 0.75, y = clamp(Math.atan2(T2[0], T2[2]) / D2R * sh, -78, 78), p = clamp(-Math.asin(clamp(T2[1], -1, 1)) / D2R * sh, -58, 48), k = smooth((g.k - 0.12) / 0.88);
      hd[0] += (p - hd[0]) * k; hd[1] += (y - hd[1]) * k; hd[2] += (hd[2] * 0.6 + y * 0.08 - hd[2]) * k;
    }
    qeul(Q1, hd[0] * 0.4, hd[1] * 0.4, hd[2] * 0.4); qmul(Q[I.neck], Qc, Q1); child(I.head, I.neck); qeul(Q1, hd[0] * 0.6, hd[1] * 0.6, hd[2] * 0.6); qmul(Q[I.head], Q[I.neck], Q1);
    this.faceUp(eg, ek, T, sd, child);
    // 手臂
    this.staff = null; const ho = this.ho, first = ho ? ho.s : 'L';
    for (const s of [first, first === 'L' ? 'R' : 'L']) this.solveArm(s, br, T, sd, local, child, ho && ho.s === s, ho);
    // 腿
    for (const s of 'LR') this.solveLeg(s, LT[s], child);
    // 尾骨（没有 Strand 接管时按目标形状直接摆，群众烘焙用）
    if (!this.tailSim) { const o = this.tailShape(); for (let i = 1; i <= 8; i++) { const b = I['tail' + i], p = i === 1 ? I.hips : b - 1, u = (i - 0.5) / 8; child(b, p); if (i === 8) { qcopy(Q[b], Q[p]); break; } const wv = Math.sin(o.t * 2 - u * 3.6) * o.wave * u, th = (o.lift + o.curl * Math.pow(u, 1.25)) * D2R, ps = (o.side * (0.35 + u) + wv * 34) * D2R; vset(T1, Math.sin(ps), Math.sin(th) * Math.cos(ps), -Math.cos(th) * Math.cos(ps)); vsub(T2, this.rest[b + 1], this.rest[b]); vnorm(T2, T2); qfromTo(Q1, T2, T1); qmul(Q[b], Q[I.hips], Q1); } }
    this.busy = false; return this;
  }
  eyeOf(a) { if (a.busy) return a.toWorldV(a.pos[INDEX.head]); return a.point('eye'); }

  solveArm(s, br, T, sd, local, child, main, ho) {
    const S = this.S, I = INDEX, P = this.pos, Q = this.rot, m = s === 'L' ? 1 : -1, a = 'arm' + s, R = this.R[a], AL = this.AL, F = this.F[s], Qc = Q[I.chest], J = this.J, dr = this.life.drift, H = this.H;
    const c = CH[a + 'p'], p = vset(v3(), S[c], S[c + 1], S[c + 2]), pl = vlen(p), tl = S[CH[a + 'len']], root = clamp(S[CH[a + 'root']]), gnd = clamp(S[CH[a + 'gnd']]); if (pl > 0.02) vscale(p, p, tl / pl); // 方向与长度分开混合：手走弧线，不会从身体里穿过去
    p[0] += wob2(T * 0.29, sd + 40 + m) * 0.012 * dr; p[2] += wob2(T * 0.33, sd + 44 + m) * 0.012 * dr;
    const bx = (o, v) => vset(o, m * v[0], v[1], v[2]), toM = (o, v) => { bx(o, v); if (root < 1) { qrot(T4, Qc, o); vmix(o, T4, o, root); } return o; };
    // 锁骨跟手：抬手耸肩，前伸送肩
    const pin = this.pin[a], dirM = toM(v3(), p); if (gnd) dirM[1] += -0.8 * gnd; let two = 0; const K = S[CH.twoW] * (ho?.two === false ? 0 : 1);
    child(I['clav' + s], I.chest); vsub(T1, J[a], J.chest); qrot(T1, Qc, T1); const sh0 = vadd(v3(), P[I.chest], T1);
    if (pin) { local(pin.p, T2); vsub(T2, T2, sh0); vscale(T2, T2, 1 / AL); vmix(dirM, dirM, T2, pin.k); }
    if (!main && this.staff && (ho.two ?? K)) { two = ho.two !== undefined && ho.two !== false ? 1 : K; const h = this.staff; vmad(T2, h.c, h.d, ((ho.two || S[CH.two]) - 0.5) * h.len); vsub(T2, T2, sh0); vscale(T2, T2, 1 / AL); vmix(dirM, dirM, T2, two); }
    qrot(T1, qconj(Q1, Qc), dirM); vnorm(T1, T1); const up = clamp(T1[1]), fw = T1[2], inn = clamp(-T1[0] * m), cl = CH['clav' + s], reach = clamp(vlen(dirM));
    qeul(Q2, 0, -m * (S[cl + 1] + (fw * 14 * (1 - up * 0.6) + inn * 12) * reach), -m * (S[cl] + up * 24 * reach + br * 1.0)); qmul(Q[I['clav' + s]], Qc, Q2); child(I[a], I['clav' + s]); const sh = vcopy(F.sh, P[I[a]]);
    // 目标
    const tg = vmad(v3(), sh, toM(T2, p), AL); if (gnd) tg[1] += (0.022 * H + p[1] * AL - tg[1]) * gnd; if (pin && !pin.late) { local(pin.p, T2); vmix(tg, tg, T2, pin.k); }
    const hs = clamp(S[CH[a + 'hd']]); if (hs > 0) { const r = this.hd * 0.5; vset(T1, m * p[0] * r, p[1] * r, p[2] * r); qrot(T1, Q[I.head], T1); vadd(T1, T1, this.skin(T2, I.head, this.hc)); vmix(tg, tg, T1, hs); }
    const md = clamp(S[CH[a + 'mid']]); if (md > 0) { vset(T1, m * p[0] * AL, J[a][1] - J.chest[1] + p[1] * AL, p[2] * AL); qrot(T1, Qc, T1); vadd(T1, T1, P[I.chest]); vmix(tg, tg, T1, md); }
    if (pin?.late) { local(pin.p, T2); vmix(tg, tg, T2, pin.k); } // 先写了 head / mid 再写 world：后写的说了算，否则手会赖在头边不走
    // 手不插进身体和脑袋：腕点推到表面外（抱拳、叉腰、捂肚子因此正好贴住，胖瘦角色通用）
    const sk = (1 - (pin?.k || 0)) * (1 - gnd); if (sk > 0) for (const c of this.solid) { this.skin(T1, c.i, c.a); this.skin(T2, c.i, c.b); vsub(T2, T2, T1); vsub(T3, tg, T1); const u = clamp(vdot(T3, T2) / (vdot(T2, T2) || 1)); vmad(T3, T3, T2, -u); const d = vlen(T3), rr = (c.ra + (c.rb - c.ra) * u) * 0.94 + 0.02 * H; if (d < rr && d > 1e-4) vmad(tg, tg, T3, (rr / d - 1) * sk); }
    // 肘朝向：默认向下向外向后，手举过头时转到前外
    const dn = vnorm(v3(), qrot(T1, Q1, vsub(T2, tg, sh))), hi = smooth((dn[1] - 0.15) / 0.75), po = vset(v3(), m * (0.42 + 0.3 * hi), -0.8 + 0.5 * hi, -0.5 + 0.9 * hi); qrot(po, Qc, po);
    const pw = S[CH[a + 'poleW']]; if (pw > 0) { const q = CH[a + 'pole']; toM(T3, [S[q], S[q + 1], S[q + 2]]); vnorm(T3, T3); vmix(po, po, T3, pw); }
    const handRot = (o) => { // 自然手腕：跟前臂走 + 旋前旋后 + 屈腕；再按需要转到指定的指向/掌心
      vsub(T1, F.wr, F.el); vnorm(F.f = F.f || v3(), T1); qmul(F.qf, qframe(Q1, F.f, F.n), R.fb);
      const wr = CH[a + 'wrist']; qaxis(Q1, F.f, m * S[CH[a + 'roll']] * D2R); qmul(o, Q1, F.qf); qaxis(Q2, R.flex, S[wr] * D2R); qmul(o, o, Q2); qaxis(Q2, R.dev, S[wr + 1] * D2R); qmul(o, o, Q2);
      const hw = clamp(S[CH[a + 'handW']]); if (hw > 0) { const f = CH[a + 'fing'], g = CH[a + 'palm']; toM(T1, [S[f], S[f + 1], S[f + 2]]); toM(T2, [S[g], S[g + 1], S[g + 2]]); qmul(Q3, qframe(Q1, T1, T2), R.palmF); qslerp(o, o, Q3, hw); }
      return o;
    };
    const gripRot = (o, d, k) => { // 让握轴对准棍身：先靠前臂旋转，剩下的才由手腕补
      if (k <= 0) return o; const f = F.f, x = qrot(v3(), o, R.axis), A = vmad(v3(), x, f, -vdot(x, f)), B = vmad(v3(), d, f, -vdot(d, f)), lb = vlen(B), la = vlen(A);
      if (la > 1e-3 && lb > 1e-3) { const ang = Math.atan2(vdot(vcross(T1, A, B), f), vdot(A, B)) * smooth(lb / 0.35); qaxis(Q1, f, clamp(ang, -2.1, 2.1)); qmul(Q3, Q1, o); } else qcopy(Q3, o);
      qrot(x, Q3, R.axis); qfromTo(Q1, x, d, 1.15); qmul(Q3, Q1, Q3); return qslerp(o, o, Q3, k);
    };
    const hq = Q[I['hand' + s]], solve = () => twoBone(sh, tg, po, R.a, R.b, 0.955, F.el, F.wr, F.n);
    if (main) {
      solve(); handRot(hq); const o = ho, len = o.len ?? o.obj.userData.len, aim = v3(), aw = o.aim || o.aimW || o.to || o.mode === 'free' || o.spin !== undefined ? 1 : clamp(S[CH.aimW]), pl = o.plant ?? S[CH.plant]; let gr = o.grip ?? S[CH.grip];
      if (o.aim) vset(aim, m * o.aim[0], o.aim[1], o.aim[2]); else { const q = CH.aim; vset(aim, m * S[q], S[q + 1], S[q + 2]); }
      if (o.k < 1 && o.aim) { const q = CH.aim; vmix(aim, [m * S[q], S[q + 1], S[q + 2]], aim, o.k); }
      if (o.aimW) { _p.set(...(o.aimW.isVector3 ? o.aimW.toArray() : o.aimW)).transformDirection(this.inv); vset(aim, _p.x, _p.y, _p.z); }
      if (o.to) { local(this.pt(o.to), T1); vsub(aim, T1, F.wr); }
      if (o.spin !== undefined) { const x = o.axis || [0, 0, 1]; vnorm(T1, [m * x[0], x[1], x[2]]); vmad(aim, aim, T1, -vdot(aim, T1)); if (vlen(aim) < 0.05) vset(aim, Math.abs(T1[1]) > 0.9 ? 1 : 0, Math.abs(T1[1]) > 0.9 ? 0 : 1, 0); vnorm(aim, aim); qaxis(Q1, T1, o.spin * Math.PI * 2 * -m); qrot(aim, Q1, aim); }
      vnorm(aim, aim);
      const cen = v3(), d = v3();
      if (o.mode === 'back') { const q = o.aim ? aim : vnorm(v3(), [-0.42 * -m, 0.9, 0]); qrot(d, Qc, q); this.skin(cen, I.chest, [0, J.chest[1] + 0.02 * H, -Math.max(0.11 * H, this.hd * 0.54)]); }
      else if (o.mode === 'free') { local(this.pt(o.pos), cen); _p.set(...(o.dir ? (o.dir.isVector3 ? o.dir.toArray() : o.dir) : [0, 1, 0])).transformDirection(this.inv); vset(d, _p.x, _p.y, _p.z); vmad(cen, cen, d, len / 2); if (o.grip !== undefined) { vmad(T2, cen, d, (gr - 0.5) * len); for (let i = 0; i < 2; i++) { qrot(T1, hq, R.grip); vsub(tg, T2, T1); solve(); handRot(hq); gripRot(hq, d, 1); } } }
      else {
        if (aw > 0 && o.spin === undefined) { gripRot(hq, aim, aw); } qrot(d, hq, R.axis); if (aw > 0) { qfromTo(Q1, d, aim); qslerp(Q2, [0, 0, 0, 1], Q1, o.spin !== undefined ? 1 : aw); qrot(d, Q2, d); vnorm(d, d); }
        qrot(T1, hq, R.grip); vadd(T1, T1, F.wr); if (pl > 0 && d[1] > 0.1) gr += (T1[1] / d[1] / len - gr) * pl; 
        if (this.floorY > -1e8 && o.spin === undefined && !(S[CH.flip] || S[CH.flip + 1] || S[CH.flip + 2])) { // 给了地面高度，棍头就不插进地里
          const g0 = (this.floorY - w0(this)) / this.w.sc + 0.012, a1 = (1 - gr) * len, a0 = gr * len, y = d[1], ny = Math.max(-1, Math.min(1, T1[1] + y * a1 < g0 ? (g0 - T1[1]) / a1 : T1[1] - y * a0 < g0 && pl < 0.5 ? (T1[1] - g0) / a0 : y)); if (ny !== y) { const h = Math.hypot(d[0], d[2]) || 1e-6, q = Math.sqrt(Math.max(0, 1 - ny * ny)) / h; vset(d, d[0] * q, ny, d[2] * q); }
        }
        if (o.spin === undefined) { // 棍身绕开脑袋：大头角色也不会被自己的棍子穿过去
          this.skin(T2, I.head, this.hc); vsub(T2, T2, T1); const t = vdot(T2, d), r = this.hd * 0.5 + 0.008 * H; // T2：握点→头心
          if (t < (1 - gr) * len + r && t > -gr * len - r && vlen(T2) > r) { vmad(T3, vmad(T3, [0, 0, 0], d, t), T2, -1); const e = vlen(T3); if (e < r) { if (e < 1e-3) vset(T3, 0, 1e-3, 0); vmad(T3, T2, vnorm(T3, T3), r); vnorm(d, T3); if (t < 0) vmad(d, [0, 0, 0], d, -1); } }
        }
        vmad(cen, T1, d, (0.5 - gr) * len);
      }
      this.staff = { c: cen, d, len }; this.placeProp(o, cen, d, len, m);
    } else {
      if (two > 0) { // 副手追棍：棍上够不着的点就沿棍滑到够得着的地方
        const h = this.staff; let f = ho.two || S[CH.two]; const at = v3(), mx = (R.len * 0.93) ** 2; for (let i = 0; i < 6; i++) { vmad(at, h.c, h.d, (f - 0.5) * h.len); vsub(T1, at, sh); const e = vdot(T1, T1); if (e < mx) break; const cl2 = vdot(vsub(T2, sh, h.c), h.d) / h.len + 0.5; f += (cl2 - f) * 0.35; }
        const base = vcopy(v3(), tg); vmix(tg, base, at, two); solve(); handRot(hq); gripRot(hq, h.d, two); for (let i = 0; i < 2; i++) { qrot(T1, hq, R.grip); vsub(T2, at, T1); vmix(tg, base, T2, two); solve(); handRot(hq); gripRot(hq, h.d, two); }
        const g = HANDS.grip, hi2 = CH['hand' + s]; for (let i = 0; i < 8; i++) S[hi2 + i] += (g[i] - S[hi2 + i]) * two;
      } else { solve(); handRot(hq); if (pin?.grip) { qrot(T1, hq, R.grip); vmad(tg, tg, T1, -1); solve(); handRot(hq); } }
    }
    if (main && ho.mode !== 'back' && !ho.open) { const g = HANDS.grip, h2 = CH['hand' + s]; for (let i = 0; i < 8; i++) S[h2 + i] = g[i]; }
    vcopy(P[I['fore' + s]], F.el); vcopy(P[I['hand' + s]], F.wr);
    qmul(Q[I[a]], qframe(Q1, vsub(T1, F.el, sh), F.n), R.fa);
    // 前臂分担一半手的旋前旋后，袖口不拧麻花
    const h2 = qmul(Q2, qconj(Q1, F.qf), hq), tw = 2 * Math.atan2(vdot([h2[0], h2[1], h2[2]], R.D), h2[3]), t2 = Math.atan2(Math.sin(tw), Math.cos(tw)); qaxis(Q1, R.D, t2 * 0.45); qmul(Q[I['fore' + s]], F.qf, Q1);
    // 手指
    const h = CH['hand' + s], dg = (b, par, ax, ang, ax2, ang2) => { child(b, par); qaxis(Q1, ax, ang * D2R); if (ax2) { qaxis(Q2, ax2, ang2 * D2R); qmul(Q1, Q2, Q1); } qmul(Q[b], Q[par], Q1); }, X = R.flex;
    dg(I['thumb' + s + '1'], I['hand' + s], R.thx, S[h + 1], R.D, -m * -1 * S[h] * (R.T[2] > 0 ? 1 : -1)); dg(I['thumb' + s + '2'], I['thumb' + s + '1'], R.thx, S[h + 2]);
    dg(I['index' + s + '1'], I['hand' + s], X, S[h + 3], R.P, m * S[h + 7] * 0.7); dg(I['index' + s + '2'], I['index' + s + '1'], X, S[h + 4]);
    dg(I['fing' + s + '1'], I['hand' + s], X, S[h + 5], R.P, -m * S[h + 7] * 0.7); dg(I['fing' + s + '2'], I['fing' + s + '1'], X, S[h + 6]);
  }
  placeProp(o, c, d, len, m) {
    const ob = o.obj, u = ob.userData, th = o.thick ?? 1; ob.visible = true; qfromTo(Q1, [0, 1, 0], d); if (o.roll) { qaxis(Q2, [0, 1, 0], o.roll * D2R); qmul(Q1, Q1, Q2); }
    if (u.setSize) { u.setSize(len, th); _s.set(1, 1, 1); } else _s.set(th, len / u.len, th);
    ob.matrix.compose(_p.set(c[0], c[1], c[2]), _q.set(...Q1), _s); ob.matrixWorldNeedsUpdate = true;
  }
  solveLeg(s, l, child) {
    const S = this.S, I = INDEX, P = this.pos, Q = this.rot, m = s === 'L' ? 1 : -1, b = 'leg' + s, R = this.R[b], f = CH[b + 'foot'], el = P[I['shin' + s]], en = P[I['foot' + s]], n = v3();
    vcopy(P[I[b]], l.h); const fy = S[f + 1] * D2R * 0.7, po = vset(v3(), m * (Math.sin(fy) + 0.1), 0, Math.cos(fy)); qrot(po, Q[I.hips], po); po[1] *= 0.5;
    const pw = S[CH[b + 'poleW']]; if (pw > 0) { const q = CH[b + 'pole']; vset(T3, m * S[q], S[q + 1], S[q + 2]); vnorm(T3, T3); vmix(po, po, T3, pw); }
    twoBone(l.h, l.t, po, R.a, R.b, 0.985, el, en, n);
    qmul(Q[I[b]], qframe(Q1, vsub(T1, el, l.h), n), R.fa); qmul(Q[I['shin' + s]], qframe(Q1, vsub(T1, en, el), n), R.fb);
    const g = l.ground, q = Q[I['foot' + s]]; qeul(Q2, S[f], S[f + 1] * m * 0.3, 0); qmul(Q2, Q[I['shin' + s]], Q2); qslerp(q, Q2, l.qg, g);
    child(I['toe' + s], I['foot' + s]); const lo = g * (1 - smooth((en[1] - this.J['foot' + s][1] - 0.32 * this.LL) / (0.2 * this.LL))) * (1 - smooth(S[CH[b + 'p'] + 1] / 0.12)); qeul(Q1, 0, S[f + 1] * m, 0); qslerp(Q[I['toe' + s]], q, Q1, S[f] > 0 ? lo * 0.9 : 0);
  }
  /** 五官：眉、眼皮、眼球、嘴角、下颌 */
  faceUp(eg, ek, T, sd, child) {
    const S = this.S, I = INDEX, P = this.pos, Q = this.rot, h = I.head, hd = this.hd, e = CH.expr, f = this.def.face || {}, bk = this.life.blink;
    const [brow, browIn, lid, sq, wide, smile, open, puck, my] = S.subarray(e, e + 9);
    const move = (b, x, y, z, rx, rz) => { vsub(T1, this.rest[b], this.rest[h]); T1[0] += x * hd; T1[1] += y * hd; T1[2] += z * hd; qrot(T1, Q[h], T1); vadd(P[b], P[h], T1); qeul(Q1, rx, 0, -rz); qmul(Q[b], Q[h], Q1); };
    // 眨眼：每 2–5 秒一次，时间由种子决定
    let bl = 0; if (bk) { const per = 3.3, x = T / per + sd, i = Math.floor(x), q = (x - i) * per - 0.4 - hash(i + sd) * 2.4, one = (d) => (d < 0 ? 0 : d < 0.06 ? d / 0.06 : d < 0.1 ? 1 : Math.max(0, 1 - (d - 0.1) / 0.14)); bl = one(q); if (hash(i * 3.7 + sd) > 0.8) bl = Math.max(bl, one(q - 0.3)); }
    bl = Math.max(bl, this.shut);
    let ey = 0, ep = 0; if (ek > 0) { qrot(T2, qconj(Q1, Q[h]), eg); vnorm(T2, T2); ey = clamp(Math.atan2(T2[0], T2[2]) / D2R, -32, 32) * ek; ep = clamp(-Math.asin(clamp(T2[1], -1, 1)) / D2R, -22, 24) * ek; }
    const j = Math.floor(T * 1.7 + sd * 3), jy = (hash(j + sd) - 0.5) * 2.4 * bk, jp = (hash(j + sd + 9) - 0.5) * 1.4 * bk; if (this.eyeAdd) { ep += this.eyeAdd[0]; ey += this.eyeAdd[1]; }
    const close = clamp(Math.max(lid, bl) + sq * 0.35), cl = f.lidClose ?? 58, cd = f.lidCloseD ?? 14;
    for (const s of 'LR') {
      const m = s === 'L' ? 1 : -1; move(I['brow' + s], -browIn * 0.03 * m, (brow < 0 ? brow * 0.035 : brow * 0.02) + wide * 0.045 - sq * 0.02 + browIn * 0.0, 0, 0, m * -brow * (f.brow ?? 17));
      move(I['eye' + s], 0, 0, 0, ep + jp, 0); qeul(Q1, ep + jp, ey + jy, 0); qmul(Q[I['eye' + s]], Q[h], Q1);
      move(I['lidU' + s], 0, 0, 0, close * cl - wide * 13 + ep * 0.45 * (1 - close), m * -Math.min(0, brow) * 6); move(I['lidD' + s], 0, 0, 0, -(close * cd + sq * 12 + Math.max(0, smile) * 5), 0);
      move(I['mouth' + s], m * (Math.max(0, smile) * 0.035 - puck * 0.05), smile * 0.045 - open * 0.03 + my * 0.03, puck * 0.02 - Math.max(0, smile) * 0.012, 0, m * smile * 10);
    }
    move(I.jaw, 0, 0, 0, open * (f.jaw ?? 26), 0);
  }
  commit() {
    this.resolve(); const M = this.bm, P = this.pos, Q = this.rot, R = this.rest;
    for (let i = 0; i < this.n; i++) this.writeBone(i);
    this.tex.needsUpdate = true;
    for (const x of this.riders) { const p = P[x.i], q = Q[x.i], r = R[x.i]; _q.set(q[0], q[1], q[2], q[3]); x.g.matrix.compose(_p.set(p[0], p[1], p[2]), _q, _s.set(1, 1, 1)); if (!x.local) x.g.matrix.multiply(_m.makeTranslation(-r[0], -r[1], -r[2])); x.g.matrixWorldNeedsUpdate = true; }
    for (const c of this.caps) { this.skin(T1, c.i, c.a); _p.set(...T1).applyMatrix4(this.root.matrixWorld); vset(c.A, _p.x, _p.y, _p.z); this.skin(T1, c.i, c.b); _p.set(...T1).applyMatrix4(this.root.matrixWorld); vset(c.B, _p.x, _p.y, _p.z); }
    const h = P[INDEX.hips]; this.sph.center.set(h[0], h[1] + this.H * 0.1, h[2]);
    for (const k in this.strands) this.strands[k].follow(); for (const k in this.cloths) this.cloths[k].follow();
  }
  writeBone(i) {
    const M = this.bm, p = this.pos[i], q = this.rot[i], r = this.rest[i], o = i * 16, [x, y, z, w] = q, x2 = x + x, y2 = y + y, z2 = z + z, xx = x * x2, xy = x * y2, xz = x * z2, yy = y * y2, yz = y * z2, zz = z * z2, wx = w * x2, wy = w * y2, wz = w * z2;
    const a = 1 - yy - zz, b = xy + wz, c = xz - wy, d = xy - wz, e = 1 - xx - zz, f = yz + wx, g = xz + wy, h = yz - wx, j = 1 - xx - yy;
    M[o] = a; M[o + 1] = b; M[o + 2] = c; M[o + 3] = 0; M[o + 4] = d; M[o + 5] = e; M[o + 6] = f; M[o + 7] = 0; M[o + 8] = g; M[o + 9] = h; M[o + 10] = j; M[o + 11] = 0;
    M[o + 12] = p[0] - (a * r[0] + d * r[1] + g * r[2]); M[o + 13] = p[1] - (b * r[0] + e * r[1] + h * r[2]); M[o + 14] = p[2] - (c * r[0] + f * r[1] + j * r[2]); M[o + 15] = 1;
  }
  tailShape() { const S = this.S, i = CH.tail, T = U.uTime.value, o = (this.ts ??= {}); o.lift = S[i]; o.curl = S[i + 1]; o.side = S[i + 2]; o.wave = S[i + 3]; o.stiff = S[i + 4]; o.t = T + this.seed * 1.7; return o; }
  /** 一帧之内换了地方或转了向（镜内硬切、闪回借人）：上一帧还慢，这一帧忽然快得不像人在动。cut：镜头也恰在这一帧硬切，门槛放低 */
  jumped(dt, cut) {
    const J = (this.jp ??= { q: [v3(), v3(), v3()], s: null }), h = this.pos[INDEX.hips], M = this.root.matrixWorld, F = [this.pos[INDEX.head], h, vmad(v3(), h, qrot(T1, this.rot[INDEX.hips], [0, 0, 1]), this.H * 0.5)]; let d = 0;
    for (let i = 0; i < 3; i++) { const q = J.q[i]; _p.set(...F[i]).applyMatrix4(M); d = Math.max(d, Math.hypot(_p.x - q[0], _p.y - q[1], _p.z - q[2])); vset(q, _p.x, _p.y, _p.z); }
    const s = d / dt / Math.max(1, (this.H * this.w.sc) / 1.4), p = J.s; J.s = s; return p !== null && s > (cut ? 5 : 20) && s > p * (cut ? 3 : 6) + 2;
  }
  simReset() { for (const k in this.strands) this.strands[k].simReset(); for (const k in this.cloths) this.cloths[k].simReset(); }
  simStep(dt) { for (const k in this.strands) this.strands[k].simStep(dt); for (const k in this.cloths) this.cloths[k].simStep(dt); }
}
const _c = new THREE.Color();
export { POSES, ACTS, HANDS, CH };
