// 四足与鱼的演出件。接口风格与 Actor 完全一致（at face pose gait gaze head expr tail u point look …），
// 部件、材质、表情、飘带、布料、道具挂点都直接沿用 Actor；这里只换掉“骨架怎么摆”。
//
// 骨名借人形骨架（sculpt/chars/_quad.mjs 开头有对照）：前腿 clav→arm→fore→hand→thumb1，后腿 leg→shin→foot→toe，颈 neck→fingL1→head，耳 indexL1/R1。
// 每条腿 4 个关节：腿根到球节是“联动三连杆”（弯一个角度参数，肘与腕 / 膝与飞节按比例一起折），二分解出腿长，再整体转向落点；所以蹄子不打滑、关节永不反折。
import * as THREE from 'three';
import { U } from '../engine/globals.js';
import { Actor } from '../engine/actor.js';
import { INDEX, BONES } from '../lib/skeleton.js';
import { clamp, smooth, hash, wob2 } from '../lib/util.js';
import { v3, qt, vset, vcopy, vadd, vsub, vmad, vmix, vscale, vdot, vlen, vnorm, qcopy, qmul, qconj, qrot, qaxis, qeul, qslerp, qfromTo, D2R } from '../engine/ik.js';

const N2 = INDEX.fingL1, LEGS = ['FL', 'FR', 'HL', 'HR'], X1 = [1, 0, 0], Z1 = [0, 0, 1];
const BN = {}; for (const s of 'LR') { BN['F' + s] = ['arm', 'fore', 'hand'].map((b) => INDEX[b + s]).concat(INDEX['thumb' + s + '1']); BN['H' + s] = ['leg', 'shin', 'foot', 'toe'].map((b) => INDEX[b + s]); }
// 关节折叠方向（绕 X，正 = 下端往后）：前肢肘往前收、腕往后折；后肢膝往后收、飞节往前折
const FOLD = { F: [-1, 1], H: [1, -1] };

// —— 参数表：与 Actor 一样，所有姿态都是一条数组上的混合
const CH = {}; let N = 0; const ch = (k, n) => { CH[k] = N; N += n; };
ch('lift', 1); ch('hips', 3); ch('lean', 3); ch('flip', 3); ch('spine', 3); ch('neck', 3); ch('head', 3); ch('earL', 3); ch('earR', 3);
for (const l of LEGS) { ch(l + 'p', 3); ch(l + 'foot', 1); ch(l + 'air', 1); ch(l + 'fk', 5); ch(l + 'fkW', 1); }
const V3K = ['hips', 'lean', 'flip', 'spine', 'neck', 'head', 'earL', 'earR'];
/**
 * 姿态写法（都可省）：hips:[左,上,前] 单位腿长；lean:[俯仰(正=低头),转,侧] 绕身体中心；spine:[弓,扭,侧]；neck/head:[俯仰,转,侧]；ears:[前倾,外张,垂] 两耳，或 earL/earR；
 *   腿 FL FR HL HR（F=两前腿 H=两后腿 A=四条）：{ p:[外,上,前] 蹄的落点(腿长), foot 蹄尖下压角, air 0..1, fk:[腿根,二节,三节,蹄,外张] 直接给角度(不走落点) }
 *   tail / expr 同 Actor
 */
function compile(o) {
  if (o.v) return o; const v = new Float32Array(N), m = new Uint8Array(N), put = (i, a) => { for (let j = 0; j < a.length; j++) { v[i + j] = a[j]; m[i + j] = 1; } };
  if (o.lift !== undefined) put(CH.lift, [o.lift]); for (const k of V3K) if (o[k]) put(CH[k], o[k]); if (o.ears) { put(CH.earL, o.ears); put(CH.earR, o.ears); }
  const leg = (l, q) => { if (q.p) { put(CH[l + 'p'], q.p); put(CH[l + 'air'], [q.air ?? 0]); } if (q.foot !== undefined) put(CH[l + 'foot'], [q.foot]); if (q.fk) { put(CH[l + 'fk'], [0, 1, 2, 3, 4].map((i) => q.fk[i] || 0)); put(CH[l + 'fkW'], [1]); } else if (q.p) put(CH[l + 'fkW'], [0]); };
  if (o.A) for (const l of LEGS) leg(l, o.A); if (o.F) { leg('FL', o.F); leg('FR', o.F); } if (o.H) { leg('HL', o.H); leg('HR', o.H); } for (const l of LEGS) if (o[l]) leg(l, o[l]);
  return { v, m, tail: o.tail, expr: o.expr };
}
const ZERO = { lift: 0, hips: [0, 0, 0], lean: [0, 0, 0], flip: [0, 0, 0], spine: [0, 0, 0], neck: [0, 0, 0], head: [0, 0, 0], ears: [0, 0, 0], A: { p: [0, 0, 0], foot: 0, fk: undefined } };
/** 通用姿态；角色可在 def.poses 里改写或新增。站与走之外的姿态都要照各自体形调，所以胖马、狗另有自己的一套 */
export const QPOSES = {
  stand: { ...ZERO, FL: { p: [0, 0, 0.03] }, HR: { p: [0, 0, -0.06] }, neck: [0, 2, 0] },
  square: ZERO,
  alert: { ...ZERO, neck: [-14, 0, 0], head: [8, 0, 0], ears: [18, 0, 0] },
  graze: { ...ZERO, lean: [5, 0, 0], neck: [62, 0, 0], head: [22, 0, 0], FL: { p: [0, 0, 0.18] }, FR: { p: [0, 0, -0.12] } },
  sit: { ...ZERO, hips: [0, -0.36, -0.1], lean: [-34, 0, 0], neck: [18, 0, 0], head: [14, 0, 0], F: { p: [0, 0, -0.12] }, H: { fk: [-62, 100, -78, 40, 10] } },
  lie: { ...ZERO, hips: [0, -0.62, 0], F: { fk: [-46, -62, 150, 20, 6] }, H: { fk: [-58, 92, -86, 30, 14] } },
  rear: { ...ZERO, hips: [0, -0.02, -0.1], lean: [-42, 0, 0], neck: [10, 0, 0], head: [22, 0, 0], FL: { fk: [-42, -34, 92, 50, 0] }, FR: { fk: [-22, -52, 104, 50, 0] }, H: { p: [0.03, 0, 0.26] } },
};
/**
 * 步态：off 四蹄相位 [FL FR HL HR]，duty 着地占比，stride 一个周期走多少腿长，lift 抬蹄高，bounce/crouch 重心，pitch 俯仰幅度，spine 弓背幅度，nod 点头，fly 腾空高
 */
export const QGAITS = {
  walk: { off: [0.25, 0.75, 0, 0.5], duty: 0.64, stride: 1.5, lift: 0.13, bounce: 0.014, crouch: -0.02, sway: 0.018, pitch: 0.8, roll: 1.6, spine: 0, nod: 5, bn: 2, foot: 34, tail: 16 },
  trot: { off: [0, 0.5, 0.5, 0], duty: 0.42, stride: 2.5, lift: 0.26, bounce: 0.045, crouch: -0.04, sway: 0.008, pitch: 0.7, roll: 1.5, spine: 0, nod: 2, bn: 2, foot: 46, neck: -6, tail: 8 },
  gallop: { off: [0.62, 0.5, 0.14, 0], duty: 0.26, stride: 5.2, lift: 0.36, bounce: 0.09, crouch: -0.12, sway: 0, pitch: 7, roll: 1, spine: 15, nod: 9, bn: 1, foot: 58, neck: 20, head: -14, fly: 0.12, tail: 5 },
};
const E1 = qt(), E2 = qt(), E3 = qt(), T1 = v3(), T2 = v3(), T3 = v3(), T4 = v3();
const _p = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion();

/** 公共底子：骨骼可带缩放（变胖、呼吸）、按眼睛朝向开合的眼睑、姿态混合 */
export class Beast extends Actor {
  constructor(stage, def) {
    super(stage, def); // 注意：父类构造里已经调用过 initRest/buildCaps/reset
  }
  buildCaps() { this.solid = []; this.hc = [0, 0, 0]; const H = this.H, c = this.def.caps || []; return c.map(([b, a, e, r, r2]) => ({ i: INDEX[b], a, b: e, ra: r, rb: r2 ?? r, A: v3(), B: v3() })); }
  initRest() { this.bs = BONES.map(() => null); this.Z = new Float32Array(N); this.QP = {}; }
  reset() { super.reset(); if (this.Z) this.Z.fill(0); this.bs?.fill(null); this.rolling = null; this.asym = 0; if (this.Z) super.tail({ lift: -38, curl: -48, side: 0, wave: 0.3, stiff: 1, ...this.def.tail }); return this; }
  /** 骨骼缩放（以关节为心，静止姿态坐标轴）。只影响蒙在这根骨上的皮，不传给子骨 */
  bone(name, x, y = x, z = x) { const i = INDEX[name], b = this.bs[i]; this.bs[i] = b ? [b[0] * x, b[1] * y, b[2] * z] : [x, y, z]; this.dirty = true; return this; }
  writeBone(i) {
    super.writeBone(i); const s = this.bs[i]; if (!s) return; const M = this.bm, o = i * 16, r = this.rest[i], p = this.pos[i];
    for (let c = 0; c < 3; c++) for (let k = 0; k < 3; k++) M[o + c * 4 + k] *= s[c];
    for (let k = 0; k < 3; k++) M[o + 12 + k] = p[k] - (M[o + k] * r[0] + M[o + 4 + k] * r[1] + M[o + 8 + k] * r[2]);
  }
  poseOf(p) { if (typeof p !== 'string') return p.v ? p : compile(p); let c = this.QP[p]; if (!c) { const o = this.def.poses?.[p] || QPOSES[p]; if (!o) throw new Error(`没有这个姿态：${p}。已有：${Object.keys({ ...QPOSES, ...this.def.poses }).join(' ')}`); c = this.QP[p] = compile(o); } return c; }
  pose(p, k = 1) { if (!k) return this; if (p.base) this.pose(p.base, k); const c = this.poseOf(p); this.mix(c, clamp(k, -0.4, 1.4)); if (c.tail) super.tail(c.tail, k); if (c.expr) super.expr(c.expr, k); return this; }
  mix(c, k) { if (c.v.length !== N) return super.mix(c, k); const Z = this.Z, { v, m } = c; for (let i = 0; i < N; i++) if (m[i]) Z[i] += (v[i] - Z[i]) * k; this.dirty = true; } // 表情与尾巴仍走父类的数组
  add(k, a, w = 1) { const i = CH[k]; for (let j = 0; j < a.length; j++) this.Z[i + j] += a[j] * w; this.dirty = true; return this; }
  hips(p, k = 1) { return this.pose({ hips: p }, k); }
  lean(p, k = 1) { return this.pose({ lean: p }, k); }
  spine(p, k = 1) { return this.pose({ spine: p }, k); }
  neck(p, k = 1) { return this.pose({ neck: p }, k); }
  /** 头：在姿态基础上叠加（颈分担一半） */
  head({ pitch = 0, yaw = 0, roll = 0 } = {}) { this.add('neck', [pitch * 0.5, yaw * 0.55, 0]); return this.add('head', [pitch * 0.5, yaw * 0.45, roll]); }
  /** 耳：fwd 1 竖起朝前 / -1 向后抿；droop 0..1 耷拉；side 'L'|'R'|'LR' 只动一只 */
  ears({ fwd = 0, droop = 0, turn = 0 } = {}, side = 'LR', k = 1) { const a = [fwd > 0 ? fwd * 20 : fwd * 62, turn, droop * 62]; const o = {}; for (const s of side) o['ear' + s] = a; return this.pose(o, k); }
  flip(p, y = 0, s = 0) { return this.add('flip', Array.isArray(p) ? p : [p, y, s]); }
  /** 一条腿：side 'FL' 'FR' 'HL' 'HR' 'F' 'H' 'A'；o 同姿态写法；space:'world' 时 p 为蹄的世界落点 */
  leg(l, o, k = 1) { if (o.space === 'world') { for (const q of LEGS) if (l === 'A' || q === l || q[0] === l) this.pin[q] = { p: this.pt(o.p).clone(), k }; return this; } return this.pose({ [l]: o }, k); }
  mood(name, k = 1) { const m = this.def.moods?.[name]; if (m?.ears) this.ears(m.ears, 'LR', k); return super.mood(name, k); }
  arm() { return this; } hand() { return this; } hover(t, k = 1, o = {}) { const r = o.rate ?? 1, w = (a, b) => Math.sin(t * a * r + b + this.seed); this.up(w(1.1, 0) * 0.035 * this.H * k); return this.tilt(w(0.83, 1) * 3 * k, 0, w(0.67, 2) * 4 * k); }
  /** 根矩阵；c 为翻滚中心（模型坐标） */
  rootMatrix(c) {
    const w = this.w, Z = this.Z, r = this.root, sy = 1 + w.sq, sx = 1 / Math.sqrt(Math.max(0.2, sy));
    r.matrix.makeTranslation(w.p.x, w.p.y + this.air, w.p.z).multiply(_m.makeRotationY(w.yaw)); const t = w.tilt; if (t[0] || t[1] || t[2]) r.matrix.multiply(_m.makeRotationFromQuaternion(_q.set(...qeul(E1, ...t))));
    r.matrix.multiply(_m.makeScale(w.sc * sx, w.sc * sy, w.sc * sx)); const L = Z[CH.lift] * this.LL; if (L) r.matrix.multiply(_m.makeTranslation(0, L, 0));
    const f = CH.flip; if (Z[f] || Z[f + 1] || Z[f + 2]) { qaxis(E1, X1, Z[f] * D2R); qaxis(E2, [0, 1, 0], Z[f + 1] * D2R); qmul(E1, E1, E2); qaxis(E2, Z1, -Z[f + 2] * D2R); qmul(E1, E1, E2); r.matrix.multiply(_m.makeTranslation(...c)).multiply(_m.makeRotationFromQuaternion(_q.set(...E1))).multiply(_m.makeTranslation(-c[0], -c[1], -c[2])); }
    r.matrixWorldNeedsUpdate = true; r.updateWorldMatrix(true, false); r.matrixWorldNeedsUpdate = true; (this.inv ??= new THREE.Matrix4()).copy(r.matrixWorld).invert();
  }
  local(v, o) { _p.copy(v).applyMatrix4(this.inv); return vset(o, _p.x, _p.y, _p.z); }
  child(c, p) { vsub(T1, this.rest[c], this.rest[p]); qrot(T1, this.rot[p], T1); return vadd(this.pos[c], this.pos[p], T1); }
  get(k, o = v3()) { const i = CH[k], Z = this.Z; return vset(o, Z[i], Z[i + 1], Z[i + 2]); }
  /** 注视：把每个目标折成颈胸坐标里的 [转, 俯仰]，写进 head/neck；返回眼睛要看的方向与程度 */
  gazeAt(Qc, eyeP, hd, nk, share = 0.5) {
    const eg = [0, 0, 1]; let ek = 0; const d = this.def.gaze || {}, my = d.yaw ?? 80, mp = d.pitch ?? 45;
    for (const g of this.gz) {
      const w = g.t.point ? this.eyeOf(g.t) : g.t; this.local(w, T1); vsub(T1, T1, eyeP); vnorm(T1, T1); const k2 = smooth(g.k * 2.2); vmix(eg, eg, T1, ek ? k2 : 1); ek += (1 - ek) * k2;
      vcopy(T2, T1); const sh = g.o.head ?? d.head ?? 0.75, y = clamp(Math.atan2(T2[0], T2[2]) / D2R * sh, -my, my), p = clamp(-Math.asin(clamp(T2[1], -1, 1)) / D2R * sh, -mp, mp), k = smooth((g.k - 0.12) / 0.88);
      nk[0] += p * share * k; nk[1] += (y * share - nk[1]) * k; hd[0] += p * (1 - share) * k; hd[1] += (y * (1 - share) - hd[1]) * k; hd[2] += y * 0.08 * k;
    }
    vnorm(eg, eg); return [eg, ek];
  }
  /** 五官。眼睑绕各自眼睛的横轴开合（兽眼朝两侧长） */
  faceUp(eg, ek, T, sd) {
    const S = this.S, I = INDEX, P = this.pos, Q = this.rot, h = I.head, hd = this.hd, f = this.def.face || {}, e = this.exprAt(), bk = this.life.blink, [brow, browIn, lid, sq, wide, smile, open, puck, my] = S.subarray(e, e + 9);
    const move = (b, x, y, z, q) => { vsub(T1, this.rest[b], this.rest[h]); T1[0] += x * hd; T1[1] += y * hd; T1[2] += z * hd; qrot(T1, Q[h], T1); vadd(P[b], P[h], T1); q ? qmul(Q[b], Q[h], q) : qcopy(Q[b], Q[h]); };
    let bl = 0; if (bk) { const per = 3.7, x = T / per + sd, i = Math.floor(x), q = (x - i) * per - 0.4 - hash(i + sd) * 2.4, one = (d) => (d < 0 ? 0 : d < 0.08 ? d / 0.08 : d < 0.13 ? 1 : Math.max(0, 1 - (d - 0.13) / 0.2)); bl = one(q); if (hash(i * 3.7 + sd) > 0.8) bl = Math.max(bl, one(q - 0.4)); } bl = Math.max(bl, this.shut);
    let ey = 0, ep = 0; const ml = f.eyeMax ?? 24; if (ek > 0) { qrot(T2, qconj(E1, Q[h]), eg); ey = clamp(Math.atan2(T2[0], T2[2]) / D2R, -ml, ml) * ek; ep = clamp(-Math.asin(clamp(T2[1], -1, 1)) / D2R, -16, 18) * ek; }
    const j = Math.floor(T * 1.4 + sd * 3); ey += (hash(j + sd) - 0.5) * 2.4 * bk; ep += (hash(j + sd + 9) - 0.5) * 1.4 * bk; if (this.eyeAdd) { ep += this.eyeAdd[0]; ey += this.eyeAdd[1]; }
    const close0 = clamp(Math.max(lid, bl) + sq * 0.35), as = this.asym || 0, cl = f.lidClose ?? 58, cd = f.lidCloseD ?? 14, yw = (this.def.eyeYaw ?? 30) * D2R;
    for (const s of 'LR') {
      const m = s === 'L' ? 1 : -1, close = clamp(close0 - m * as * 0.2 * (1 - close0)), ax = [Math.cos(yw), 0, -m * Math.sin(yw)], fw = [m * Math.sin(yw), 0, Math.cos(yw)], rx = (a, b = 0) => { qaxis(E1, ax, a * D2R); qaxis(E2, fw, b * D2R); return qmul(E3, E2, E1); };
      move(I['brow' + s], -browIn * 0.03 * m, (brow < 0 ? brow * 0.03 : brow * 0.045) + wide * 0.03 - sq * 0.02 + m * as * 0.045, 0, qaxis(E1, fw, m * (brow - browIn * -0.7) * (f.brow ?? 12) * D2R));
      qaxis(E1, [0, 1, 0], ey * D2R); qaxis(E2, ax, ep * D2R); move(I['eye' + s], 0, 0, 0, qmul(E3, E1, E2));
      move(I['lidU' + s], 0, 0, 0, rx(close * cl - wide * (f.wide ?? 14) + ep * 0.45 * (1 - close), m * (brow + browIn * 0.7) * (f.lidTilt ?? 7) * (1 - close))); move(I['lidD' + s], 0, 0, 0, rx(-(close * cd + sq * 12 + Math.max(0, smile) * 6)));
      move(I['mouth' + s], m * (Math.max(0, smile) * 0.03 - puck * 0.04), smile * (f.smile ?? 0.05) - open * 0.02 + my * 0.03, puck * 0.02, qaxis(E1, Z1, m * smile * 8 * D2R));
    }
    move(I.jaw, 0, 0, 0, qaxis(E1, X1, open * (f.jaw ?? 20) * D2R));
  }
  /** Actor 的表情参数在 S 里的起点：它没有导出下标，借一次写入找出来 */
  exprAt() { if (EI < 0) { const S = this.S.slice(); this.S.fill(0); super.expr({ brow: 0.5 }); EI = this.S.findIndex((x) => x > 0.4); this.S.set(S); } return EI; }
  point(name, out) { const g = this.def.glowAt; if (name === 'glow' && g) { this.resolve(); return this.toWorldV(this.skin(T1, INDEX[g[0]], g[1]), out); } if (name === 'eye' || name === 'face') { this.resolve(); const J = this.J; return this.toWorldV(this.skin(T1, INDEX.head, [0, J.eyeL[1], J.eyeL[2]]), out); } return super.point(name, out); }
}
let EI = -1;

export class Quad extends Beast {
  /**
   * def 除 Actor 的字段外：legK:{F:[肘,腕],H:[膝,飞节]} 折叠比例；ball:{c:[x,y,z], r:[横,竖,纵]} 团成球时的中心与半径（roll 用）；poses、gaits 自己的姿态与步态；
   *   glowAt:[骨,点] 发光中心（point('glow')）；eyeYaw 眼睑轴朝外角度；caps:[[骨,起点,终点,半径,半径2]] 飘带避让
   */
  initRest() {
    super.initRest(); const J = this.J, R = this.R = {}; this.LL = J.armL[1] * 0.5 + J.legL[1] * 0.5; this.C0 = [0, (J.hips[1] + J.chest[1]) / 2, (J.hips[2] + J.chest[2]) / 2];
    for (const l of LEGS) {
      const b = BN[l], P = b.map((i) => this.rest[i]), tip = l[0] === 'F' ? this.rest[INDEX['thumb' + l[1] + '2']] : [P[3][0], 0, P[3][2] + P[3][1] * 0.6], k = this.def.legK?.[l[0]] || (l[0] === 'F' ? [0.62, 1.25] : [1, 1.12]), fd = FOLD[l[0]];
      const hoof = [P[3][0], 0, P[3][2] + (tip[2] - P[3][2]) * 0.55], r = R[l] = { b, P, k, fd, hoof, up: vsub(v3(), P[3], hoof), toe: [0, 0, Math.max(0.02, tip[2] - hoof[2])], d: v3() };
      r.at = (phi, o) => { const a = fd[0] * k[0] * phi, c = a + fd[1] * k[1] * phi, ro = (v, s, q) => { const cs = Math.cos(s), sn = Math.sin(s); q[0] = v[0]; q[1] = v[1] * cs - v[2] * sn; q[2] = v[1] * sn + v[2] * cs; return q; }; vsub(o, P[1], P[0]); vsub(T3, P[2], P[1]); vadd(o, o, ro(T3, a, T4)); vsub(T3, P[3], P[2]); return vadd(o, o, ro(T3, c, T4)); };
      let hi = 0, mx = 0; for (let i = 0; i <= 40; i++) { const f = -0.45 + i * 0.02, d = vlen(r.at(f, T1)); if (d > mx) { mx = d; hi = f; } } r.lo = hi; r.max = mx; r.hi = this.def.foldMax ?? 1.9; r.min = vlen(r.at(r.hi, T1)); // lo 之前会反折，所以从最长处开始
    }
  }
  gait(name, dist, o = {}, k = 1) {
    const g = { ...(typeof name === 'string' ? this.def.gaits?.[name] || QGAITS[name] : name), ...o }, LL = this.LL, ph = o.phase !== undefined ? o.phase : dist / (g.stride * LL * this.w.sc) + (o.offset || 0), TA = Math.PI * 2, a = g.duty * g.stride * 0.5, c = (x) => Math.cos(TA * x), s = (x) => Math.sin(TA * x), P = {};
    const mid = g.bn === 1 ? 0.3 : g.duty * 0.5; // 重心最低的时刻
    P.hips = [g.sway * c(ph - g.off[2] - g.duty * 0.5), g.crouch - g.bounce * c(g.bn * (ph - mid)), 0]; P.lean = [g.pitch * (g.bn === 1 ? -s(ph - 0.06) : c(2 * ph)), 0, g.roll * c(ph - g.off[2] - g.duty * 0.5)]; P.spine = [g.spine * c(ph - 0.92), g.bn === 2 ? 3 * c(ph - g.off[2]) : 0, 0];
    const nod = g.bn === 1 ? g.nod * s(ph - 0.1) : g.nod * c(2 * (ph - g.off[0] - 0.12)); P.neck = [(g.neck || 0) + nod * 0.6, 0, 0]; P.head = [(g.head || 0) + nod * 0.4, 0, 0]; if (g.fly) P.lift = g.fly * Math.max(0, c(ph - 0.92)) ** 2;
    LEGS.forEach((l, i) => {
      const f = ((ph - g.off[i]) % 1 + 1) % 1, F = l[0] === 'F'; let z, y = 0, pt = 0, air = 0;
      if (f < g.duty) { const u = f / g.duty; z = a * (1 - 2 * u); pt = g.foot * 0.55 * smooth((u - 0.72) / 0.28); } else { const u = (f - g.duty) / (1 - g.duty), e = u * u * (3 - 2 * u); z = a * (2 * e - 1); y = g.lift * (F ? 1.05 : 0.85) * Math.pow(Math.sin(Math.PI * Math.pow(u, F ? 0.75 : 0.85)), 1.2); air = smooth(u / 0.15) * smooth((1 - u) / 0.12); pt = g.foot * (0.55 + 0.75 * Math.sin(Math.PI * Math.min(1, u * 1.35))) * (1 - smooth((u - 0.5) / 0.5)); }
      P[l] = { p: [g.wide || 0, y, z + (F ? 0.03 : 0)], foot: pt, air };
    });
    this.pose(P, k); return super.tail({ side: g.tail * s(ph) }, k);
  }
  walk(d, o, k) { return this.gait('walk', d, o, k); }
  trot(d, o, k) { return this.gait('trot', d, o, k); }
  gallop(d, o, k) { return this.gait('gallop', d, o, k); }
  run(d, o, k) { return this.gallop(d, o, k); }
  /** 从 a 到 b，u 0..1；o.gait 'walk'|'trot'|'gallop' */
  go(a, b, u, o = {}) { return super.go(a, b, u, { gait: 'walk', ...o }); }
  /** 团成一颗球滚：phase 圈数；axis 'fwd' 往前翻 | 'side' 横滚；自动贴地。走过的路 = phase × w.rollLen()，at() 由导演同步给 */
  roll(phase, { k = 1, axis = 'fwd', pose = 'ball' } = {}) { this.pose(pose, k); this.rolling = { a: phase * 360, axis, k }; this.add('flip', axis === 'fwd' ? [phase * 360 * k, 0, 0] : [0, 0, phase * 360 * k]); return this; }
  rollLen() { const r = this.def.ball?.r || [0.4, 0.4, 0.4]; return Math.PI * (r[1] + r[2]) * this.w.sc; }
  resolve() {
    if (!this.dirty || this.busy) return this; this.busy = true; this.dirty = false;
    const Z = this.Z, I = INDEX, P = this.pos, Q = this.rot, LL = this.LL, lf = this.life, T = U.uTime.value, sd = this.seed * 7.31, C0 = this.C0, R = this.R, br = Math.sin((T * lf.rate / 3.8 + hash(sd)) * Math.PI * 2) * lf.breathe, dr = lf.drift;
    let ctr = [C0[0], C0[1] + Z[CH.hips + 1] * LL, C0[2]];
    if (this.rolling) { const b = this.def.ball || { c: C0, r: [0.4, 0.4, 0.4] }, a = this.rolling.a * D2R, i = this.rolling.axis === 'fwd' ? 2 : 0, h = Math.hypot(b.r[1] * Math.cos(a), b.r[i] * Math.sin(a)), rk = this.rolling.k; ctr = vmix(v3(), ctr, [b.c[0], b.c[1], b.c[2]], rk); Z[CH.lift] += (h - b.c[1]) / LL * rk; this.rolling = null; }
    this.rootMatrix(ctr);
    // 躯干：绕身体中心倾
    const le = this.get('lean'), hp = this.get('hips'), sp = this.get('spine'); le[0] += wob2(T * 0.23, sd + 5) * 0.5 * dr; le[2] += wob2(T * 0.27, sd) * 0.7 * dr; qeul(Q[I.hips], ...le);
    const cen = vset(v3(), C0[0] + (hp[0] + wob2(T * 0.21, sd + 2) * 0.012 * dr) * LL, C0[1] + (hp[1] + br * 0.004) * LL, C0[2] + (hp[2] + wob2(T * 0.19, sd + 3) * 0.01 * dr) * LL), H0 = P[I.hips]; vsub(T1, this.rest[I.hips], C0); qrot(T1, Q[I.hips], T1); vadd(H0, cen, T1);
    // 腿的落点；够不着就把身子往下拉（只对踩地的蹄）
    const G = this.G ??= Object.fromEntries(LEGS.map((l) => [l, { t: v3(), qg: qt() }])), body = () => { qeul(E1, sp[0] * 0.5, sp[1] * 0.4, sp[2] * 0.5); qmul(Q[I.spine], Q[I.hips], E1); this.child(I.spine, I.hips); this.child(I.chest, I.spine); qeul(E1, sp[0] * 0.5, sp[1] * 0.6, sp[2] * 0.5); qmul(Q[I.chest], Q[I.spine], E1); };
    body(); let need = 0;
    for (const l of LEGS) {
      const r = R[l], g = G[l], m = l[1] === 'L' ? 1 : -1, i = CH[l + 'p'], pt = Z[CH[l + 'foot']], pn = this.pin[l], E = vset(v3(), r.hoof[0] + m * Z[i] * LL, r.hoof[1] + Z[i + 1] * LL, r.hoof[2] + Z[i + 2] * LL); if (pn) { this.local(pn.p, T2); vmix(E, E, T2, pn.k); }
      qeul(g.qg, pt, 0, 0); vcopy(T2, r.toe); qrot(T3, g.qg, r.toe); vsub(T2, T2, T3); if (pt > 0) vadd(E, E, T2); qrot(T2, g.qg, r.up); vadd(g.t, E, T2); // 抬蹄跟时绕蹄尖转
      const par = l[0] === 'F' ? I.chest : I.hips; vsub(T1, r.P[0], this.rest[par]); qrot(T1, Q[par], T1); vadd(T1, T1, P[par]); const w = (1 - Z[CH[l + 'fkW']]) * (1 - clamp(Z[CH[l + 'air']]) * 0.85), dh = (T1[0] - g.t[0]) ** 2 + (T1[2] - g.t[2]) ** 2, mx = r.max * 0.985; need = Math.max(need, (T1[1] - g.t[1] - Math.sqrt(Math.max(1e-6, mx * mx - dh))) * w);
    }
    if (need > 0) { H0[1] -= need; body(); }
    const bs = this.def.breath ?? 0.012; if (bs && lf.breathe) { this.bs[I.spine] = null; const b = this.fatS?.spine || [1, 1, 1]; this.bs[I.spine] = [b[0] * (1 + br * bs), b[1] * (1 + br * bs * 0.7), b[2]]; }
    // 颈与头
    const nk = this.get('neck'), hd = this.get('head'), Qc = Q[I.chest]; for (let i = 0; i < 3; i++) { nk[i] += wob2(T * 0.33, sd + 20 + i) * 1.0 * dr; hd[i] += wob2(T * 0.41, sd + 30 + i) * 1.1 * dr; } nk[0] += br * 0.5; this.child(I.neck, I.chest);
    const J = this.J; vsub(T3, [0, J.eyeL[1], J.head[2]], J.neck); const eyeP = vadd(v3(), P[I.neck], qrot(T3, Qc, T3)), [eg, ek] = this.gazeAt(Qc, eyeP, hd, nk);
    const bend = (o, par, p, y, r) => { qeul(E1, p, 0, r); qmul(E1, par, E1); qaxis(E2, [0, 1, 0], y * D2R); return qmul(o, E2, E1); }; // 左右转绕“上”轴：坐着、人立时脖子也不会歪倒
    bend(Q[I.neck], Qc, nk[0] * 0.5, nk[1] * 0.5, nk[2] * 0.5); this.child(N2, I.neck); bend(Q[N2], Q[I.neck], nk[0] * 0.5, nk[1] * 0.5, nk[2] * 0.5); this.child(I.head, N2); bend(Q[I.head], Q[N2], hd[0], hd[1], hd[2]);
    this.faceUp(eg, ek, T, sd);
    // 耳：偶尔自己抖一下
    for (const s of 'LR') { const b = I['index' + s + '1'], m = s === 'L' ? 1 : -1, e = this.get('ear' + s), x = T / 2.9 + sd * 1.7 + (m > 0 ? 0 : 0.37), i = Math.floor(x), f = (x - i) * 2.9, tw = lf.blink && hash(i * 5.1 + sd) > 0.55 ? Math.sin(Math.min(1, f / 0.34) * Math.PI * 4) * (1 - Math.min(1, f / 0.34)) : 0; this.child(b, I.head); qeul(E1, e[0] - tw * 10, m * (e[1] + tw * 24), 0); qaxis(E2, Z1, -m * e[2] * D2R); qmul(E1, E2, E1); qmul(Q[b], Q[I.head], E1); this.child(I['index' + s + '2'], b); qcopy(Q[I['index' + s + '2']], Q[b]); }
    for (const l of LEGS) this.solveLimb(l, R[l], G[l]);
    if (!this.tailSim) this.fkTail(); this.busy = false; return this;
  }
  fkTail() { const I = INDEX, Q = this.rot, o = this.tailShape(); for (let i = 1; i <= 8; i++) { const b = I['tail' + i], p = i === 1 ? I.hips : b - 1, u = (i - 0.5) / 8; this.child(b, p); if (i === 8) { qcopy(Q[b], Q[p]); break; } const wv = Math.sin(o.t * 2 - u * 3.6) * o.wave * u, th = (o.lift + o.curl * Math.pow(u, 1.25)) * D2R, ps = (o.side * (0.35 + u) + wv * 34) * D2R; vset(T1, Math.sin(ps), Math.sin(th) * Math.cos(ps), -Math.cos(th) * Math.cos(ps)); vsub(T2, this.rest[b + 1], this.rest[b]); vnorm(T2, T2); qfromTo(E1, T2, T1); qmul(Q[b], Q[I.hips], E1); } }
  solveLimb(l, r, g) {
    const Z = this.Z, I = INDEX, P = this.pos, Q = this.rot, F = l[0] === 'F', s = l[1], m = s === 'L' ? 1 : -1, par = F ? I.chest : I.hips, [a, b, c, d] = r.b, fk = CH[l + 'fk'], w = clamp(Z[CH[l + 'fkW']]);
    if (F) { const cl = I['clav' + s], sw = clamp((g.t[2] - r.P[3][2]) / this.LL, -0.8, 0.8); this.child(cl, I.chest); qaxis(E1, X1, -sw * 14 * (1 - w) * D2R); qmul(Q[cl], Q[I.chest], E1); this.child(a, cl); } else this.child(a, par);
    const A = P[a], q0 = E1, D = vsub(v3(), g.t, A), dist = clamp(vlen(D), r.min, r.max * 0.998); let lo = r.lo, hi = r.hi; for (let i = 0; i < 15; i++) { const f = (lo + hi) / 2; vlen(r.at(f, r.d)) > dist ? (lo = f) : (hi = f); } const phi = (lo + hi) / 2; r.at(phi, r.d);
    qrot(T1, Q[par], r.d); vnorm(T1, T1); vnorm(T2, D); qfromTo(E2, T1, T2); qmul(q0, E2, Q[par]); const th = r.fd[0] * r.k[0] * phi, tc = r.fd[1] * r.k[1] * phi;
    if (w > 0) { qaxis(E3, X1, Z[fk] * D2R); qmul(E3, Q[par], E3); qaxis(E2, Z1, m * Z[fk + 4] * D2R); qmul(E3, qmul(E2, Q[par], E2), qaxis(qt(), X1, Z[fk] * D2R)); qslerp(q0, q0, E3, w); }
    qcopy(Q[a], q0); this.child(b, a); qaxis(E2, X1, th * (1 - w) + Z[fk + 1] * D2R * w); qmul(Q[b], Q[a], E2); this.child(c, b); qaxis(E2, X1, tc * (1 - w) + Z[fk + 2] * D2R * w); qmul(Q[c], Q[b], E2); this.child(d, c);
    qaxis(E2, X1, Z[fk + 3] * D2R); qmul(E2, Q[c], E2); qslerp(Q[d], g.qg, E2, w); if (F) { const t = I['thumb' + s + '2']; this.child(t, d); qcopy(Q[t], Q[d]); }
  }
}
export { CH as QCH };
