// 玉帝衮服的下裳、两只大袖、蔽膝：离线布料。坐着铺满御座台阶（frame 0），然后他站起来、让开一步，一路取样。
// 结果按源码缓存在临时目录，改了本文件、drape.mjs 或姿势才会重算（完整档约一分钟）。
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { serialize, deserialize } from 'node:v8';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Actor } from '../../src/engine/actor.js';
import { INDEX } from '../../src/lib/skeleton.js';
import { yudiPose, DAIS, YUDI_H } from '../../src/cast/yudi_pose.js';
import { drape, box, sheetMesh, clothAO } from '../lib/drape.mjs';
import * as S from '../lib/sdf.mjs';
const { v3, sstep, clamp, lerp } = S;

/** 御座与台阶的碰撞盒（也给实验台搭一座替身） */
export function daisBoxes(D = DAIS) {
  const b = [box([-D.seatHalf, -0.4, D.backZ], [D.seatHalf, D.seatY, D.seatFront], 0.03), box([-D.seatHalf, 0, D.backZ - 0.2], [D.seatHalf, 1.6, D.backZ], 0.03), box([-D.footHalf, -0.1, 0], [D.footHalf, D.footY, D.footZ[1]], 0.02), box([-4, -0.6, -2], [4, 0, D.edgeZ], 0.02)];
  for (let i = 1; i <= D.steps; i++) b.push(box([-4, -i * D.rise - 0.6, -2], [4, -i * D.rise, D.edgeZ + i * D.tread], 0.02));
  return b;
}
/** 碰撞用的比真的略大、棱更圆：布过台阶棱时不会被棱角戳穿 */
const fat = () => { const D = DAIS, e = 0.026, r = 0.06, b = [box([-D.seatHalf - e, -0.4, D.backZ], [D.seatHalf + e, D.seatY + e, D.seatFront + e], r), box([-D.seatHalf - e, 0, D.backZ - 0.2], [D.seatHalf + e, 1.6, D.backZ + e], r), box([-D.footHalf - e, -0.1, 0], [D.footHalf + e, D.footY + e, D.footZ[1] + e], r)]; for (let i = 0; i <= D.steps; i++) b.push(box([-4, -i * D.rise - 0.6, -2], [4, -i * D.rise + e, D.edgeZ + i * D.tread + e], r)); return b; };
export const TIMES = [3.6, 4.0, 4.3, 5.1, 6.3, 8.2]; // 坐定、起身一、起身二、站直、让到一半、让开站定
const T0 = 3.6, RISE = 1.0, T1 = 5.1, SIDE = 2.0;

export function robe(J, { fast } = {}) {
  const src = [new URL(import.meta.url), new URL('../lib/drape.mjs', import.meta.url), new URL('../../src/cast/yudi_pose.js', import.meta.url)].map((u) => readFileSync(fileURLToPath(u), 'utf8')).join(''), dir = join(tmpdir(), 'dntg-sculpt'); mkdirSync(dir, { recursive: true });
  const file = join(dir, 'yudirobe-' + createHash('md5').update(src + JSON.stringify(J) + !!fast).digest('hex').slice(0, 16) + '.v8'); if (existsSync(file)) return deserialize(readFileSync(file));
  const a = new Actor(null, { joints: J, geos: {}, height: YUDI_H, headH: YUDI_H / 7 }); a.reset(); a.alive(0);
  const pose = (t) => { a.reset(); a.alive(0); yudiPose(a, clamp((t - T0) / RISE), sstep(0, 1, (t - T1) / SIDE)); a.resolve(); }, at = (bone, p) => a.skin([0, 0, 0], INDEX[bone], p);
  const g = fast ? 0.62 : 0.74;
  // —— 下裳：腰间一圈捏满褶，正前方最长，向两侧、身后渐短
  const NU = Math.round(172 * g / 2) * 2, NV = Math.round(90 * g), wy = J.hips[1] + 0.17, D2 = Math.PI / 180, ang = (i) => (i / NU - 0.5) * 360, Lof = (d) => { const c = Math.abs(d); return c < 70 ? 3.1 - 0.55 * sstep(20, 70, c) : lerp(2.55, 0.52, sstep(70, 138, c)); };
  const ringR = (i, grow = 0) => { const r = ang(i) * D2; return [Math.sin(r) * (0.175 + grow), wy, Math.cos(r) * (0.145 + grow) - 0.012]; };
  const phi = (d) => { const c = Math.abs(d); return Math.sign(d) * (c < 80 ? 0.5 * c : lerp(40, 172, (c - 80) / 100)) * D2; };
  pose(0); const PL = 34, skirt = (i, s) => { const d = ang(i), w = at('hips', ringR(i)), f = phi(d), back = sstep(105, 150, Math.abs(d)), len = Math.max(0, s), dir = v3.norm([Math.sin(f) * (1 - back * 0.7), 0.1 + back * 0.8 - 0.04 * len, Math.cos(f) * (1 - back * 0.9)]), arc = (2 * Math.PI * (0.16 + len * 0.6)) / PL, am = arc * 0.2, ph = Math.sin((i / NU) * Math.PI * 2 * PL + 1.3 * Math.sin(i * 0.21) + 0.5 * Math.sin(len * 2.1 + i * 0.05)); return v3.add(v3.add(w, dir, len), [0, 1, 0], am * ph * (1 - back * 0.5) + 0.004); };
  const seg = (i) => Lof(ang(i)) / (NV - 1), P0 = (i, j) => skirt(((i % NU) + NU) % NU, j * seg(i));
  const skirtS = { nu: NU, nv: NV, closed: true, bend: 0.05, pinRows: 1, at: (u, v) => P0(Math.round(u * NU), Math.round(v * (NV - 1))), rest: (i, j) => ({ du: Math.max(0.0066, v3.dist(P0(i, j), P0(i + 1, j))), dv: seg(i) * (i === 0 ? 1 : 1) }), pin: (i, j) => (j < 1 ? at('hips', ringR(i)) : j < 2 ? at('hips', v3.add(ringR(i, 0.006), [0, -0.02, 0])) : null) };
  // —— 大袖：从上臂中段到手外，越往袖口越垂
  const SU = Math.round(60 * g / 2) * 2, SV = Math.round(25 * g), sleeve = (s) => {
    const m = s === 'L' ? 1 : -1, A = J['arm' + s], E = J['fore' + s], W = J['hand' + s], la = v3.dist(A, E), lf = v3.dist(E, W), a0 = la * 0.36, tot = la - a0 + lf + 0.1, ax = (q) => { let d = a0 + q * tot; return d < la ? ['arm' + s, v3.mix(A, E, d / la), v3.norm(v3.sub(E, A))] : ['fore' + s, v3.add(E, v3.norm(v3.sub(W, E)), d - la), v3.norm(v3.sub(W, E))]; };
    const drop = (q) => 0.1 + 0.62 * Math.pow(sstep(-0.05, 0.85, q), 1.0), rad = (q) => lerp(0.109, 0.1, sstep(0, 0.6, q)), DW = 1; // 袖身垂量
    const top = (q, b) => { const [bn, p, d] = ax(q), up = [0, 0, 1], side = v3.norm(v3.cross(d, up)), o = v3.norm(v3.cross(up, side)); return { bn, p, d }; };
    const pt = (i, j) => { const q = j / (SV - 1), { bn, p } = top(q), c = at(bn, p), an = (((i % SU) + SU) % SU / SU) * Math.PI * 2, r = rad(q), D = drop(q), k = 0.5 - 0.5 * Math.cos(an); // an=0 顶，π 底；开始时袖底朝外平铺，随后自己垂下来
      return [c[0] + m * (k * (D + r) - r * (1 - k)), c[1] + r * Math.sin(an) + r * (1 - k) + 0.05 * k, c[2] + 0.03 * k]; };
    const per = (j) => { let l = 0; for (let i = 0; i < SU; i++) l += v3.dist(pt(i, j), pt(i + 1, j)); return l; }, pr = Array.from({ length: SV }, (_, j) => (per(j) * 1.03) / SU), pin0 = [...Array(SV)].map((_, j) => null);
    const local = (i, j) => { const q = j / (SV - 1), [bn, p, d] = ax(q), r = rad(q) + 0.004, an = j < 2 ? (i / SU) * Math.PI * 2 : ((i > SU / 2 ? i - SU : i) * pr[j]) / r, up = [0, 0, 1], sd = v3.norm(v3.cross(d, up)), y = v3.mul(sd, m > 0 ? -1 : 1), yy = y[1] < 0 ? v3.mul(y, -1) : y; return [bn, v3.add(v3.add(p, yy, Math.cos(an) * r), up, -Math.sin(an) * r)]; };
    // 肘弯处两根骨头揉着用，袖子才不会在肘尖绷裂；肘前后各 7 厘米只钉脊线一条
    const pinAt = (i, j) => { const l = local(i, j), d = a0 + (j / (SV - 1)) * tot - la, k = sstep(-0.1, 0.1, d); return k <= 0 || k >= 1 ? at(...l) : v3.mix(at('arm' + s, l[1]), at('fore' + s, l[1]), k); }, elbow = (j) => Math.abs(a0 + (j / (SV - 1)) * tot - la) < 0.07;
    return { nu: SU, nv: SV, closed: true, bend: 0.07, m, at: (u, v) => pt(Math.round(u * SU), Math.round(v * (SV - 1))), rest: (i, j) => ({ du: pr[j], dv: Math.max(tot / (SV - 1), v3.dist(pt(i, j), pt(i, Math.min(SV - 1, j + 1)))) * 1.06 }), pin: (i, j) => (j < 2 || ((elbow(j) ? i === 0 || i === SU : i <= 1 || i >= SU - 1) && j < SV - 2) ? pinAt(i, j) : null) };
  };
  // —— 蔽膝：腰带正中垂下的一幅朱色
  const BU = 13, BV = Math.round(40 * g), bw = 0.44, bl = 1.75, bib = { nu: BU, nv: BV, bend: 0.12, pinRows: 1, at: (u, v) => { const w = at('hips', [(u - 0.5) * 0.3, wy + 0.01, 0.147 - 1.2 * (u - 0.5) ** 2 * 0.3]); return [w[0] * (1 + 0.45 * v), w[1] + 0.02 + 0.34 * Math.min(1, v * 4.5) - 0.05 * v, w[2] + v * bl * 0.98]; }, rest: () => ({ du: bw / (BU - 1), dv: bl / (BV - 1) }), pin: (i, j) => (j < 1 ? at('hips', [(i / (BU - 1) - 0.5) * 0.3, wy + 0.004, 0.166 - 1.2 * (i / (BU - 1) - 0.5) ** 2 * 0.3]) : null) };
  const sheets = [skirtS, sleeve('L'), sleeve('R'), bib], q = (bn, r = [0, 0, 0]) => at(bn, v3.add(J[bn], r));
  const caps = () => { const o = []; const c = (A, B, ra, rb) => o.push([...A, ...B, ra, rb, 0, 0, 0, 0, 0, 0]); c(q('hips', [-0.06, -0.02, 0]), q('hips', [0.06, -0.02, 0]), 0.125, 0.125); c(q('hips', [0, 0.05, 0]), q('chest', [0, 0.05, 0]), 0.13, 0.15); for (const s of 'LR') { c(q('leg' + s), q('shin' + s), 0.088, 0.068); c(q('shin' + s), q('foot' + s), 0.066, 0.05); c(q('foot' + s, [0, -0.05, -0.02]), q('toe' + s, [0, 0.01, 0.04]), 0.05, 0.036); c(q('arm' + s), q('fore' + s), 0.062, 0.05); c(q('fore' + s), q('hand' + s), 0.05, 0.034); c(q('hand' + s), q('fing' + s + '1'), 0.034, 0.03); } return o; };
  const R = drape({ sheets, boxes: fat(), floor: -DAIS.steps * DAIS.rise, caps, onStep: pose, captures: TIMES, dt: fast ? 1 / 360 : 1 / 540, sep: fast ? 0.03 : 0.022, log: console.log });
  const [k0, kl, kr, kb] = R.sheets, FL = (() => { const m = sheetMesh(R.frames[0], kl), k = Math.round(SV * 0.8) * (SU + 1) + (SU >> 2); return m.nrm[k * 3] < 0; })(), out = R.frames.map((P) => { const o = { skirt: sheetMesh(P, k0), sleeveL: sheetMesh(P, kl, { flip: FL }), sleeveR: sheetMesh(P, kr, { flip: !FL }), bib: sheetMesh(P, kb) }; const bx = daisBoxes(), solid = (p) => bx.some((b) => Math.abs(p[0] - b[0]) < b[3] + b[6] && Math.abs(p[1] - b[1]) < b[4] + b[6] && Math.abs(p[2] - b[2]) < b[5] + b[6]); clothAO(Object.values(o), { cell: fast ? 0.05 : 0.036, solid }); return o; });
  const res = { frames: out }; writeFileSync(file, serialize(res)); return res;
}
