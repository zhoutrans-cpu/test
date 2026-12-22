// 灯下人家的小人：就是窗口那个孩子（haizi）的减面档，在这里摆两个姿势、烘成静态网格，着色器在两个姿势之间来回摆，于是不多一次绘制就有了动作。
// folk(种类) → { p, n, c, b, d, i }：站在原点、面朝 +z、约一米高；d 是“第二个姿势减第一个姿势”，动得多快写在 b.w。
import { decodeMesh } from '../../lib/meshbin.js';
import { BONES, PARENT } from '../../lib/skeleton.js';
import { THREE, V, clamp, lerp } from './nature/core.js';
import bytes from '../../assets/mesh/haizi.bin';

const lin = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, mx = (a, b, k) => a.map((x, i) => lerp(x, b[i], k)), D = Math.PI / 180;
/** 大人：头缩小、身子拉长一点。孩子原样 */
const ADULT = { head: 0.70, body: 1.0 }, KID = { head: 0.94, body: 1.0 };
// 静止姿态是 A 字，手臂斜下 48°。x 负 = 往前抬，z 正 = 左臂往外往上抬（右臂取负）
const UP = (l, r = l, f = 0) => ({ armL: [f, 0, l], armR: [f, 0, -r] });
const KIND = {
  // 欢呼着往上蹦
  huan: { of: KID, sp: 1.05, coat: 0x3f6f96, pants: 0x5b5246, A: { ...UP(82), foreL: [0, 0, 30], foreR: [0, 0, -30], head: [-24, 0, 0], legL: [-6, 0, 4], legR: [6, 0, -4] }, B: { ...UP(112), foreL: [0, 0, 8], foreR: [0, 0, -8], head: [-30, 0, 5], legL: [-16, 0, 10], shinL: [44, 0, 0], legR: [4, 0, -10], shinR: [40, 0, 0], y: 0.13 } },
  // 仰头挥手
  hui: { of: KID, sp: 0.8, nv: 1, coat: 0x8a3c3a, pants: 0x34425e, A: { armL: [-8, 0, -34], armR: [0, 0, -92], foreR: [0, 0, -14], head: [-26, 8, 4] }, B: { armL: [-8, 0, -30], armR: [0, 0, -108], foreR: [0, 0, 34], head: [-26, 4, -5], spine: [0, 0, 3] } },
  // 扫地：两手一高一低握着扫帚，身子左右转
  sao: { of: ADULT, sp: 0.42, coat: 0x6d7f5c, pants: 0x4a4238, tool: 'broom', A: { spine: [16, -16, 0], armL: [-62, 20, -26], armR: [-34, -16, 22], head: [14, 0, 0], legL: [-9, 0, 2], legR: [8, 0, -2] }, B: { spine: [18, 20, 0], armL: [-62, 20, -26], armR: [-34, -16, 22], head: [14, 0, 0], legL: [-9, 0, 2], legR: [8, 0, -2] } },
  // 晾衣裳：踮脚够绳子
  liang: { of: ADULT, sp: 0.3, nv: 1, coat: 0x86a3b8, pants: 0x3c5566, A: { armL: [-140, 0, -30], armR: [-120, 0, 34], head: [-14, 0, 0] }, B: { armL: [-152, 0, -26], armR: [-146, 0, 22], head: [-22, 6, 0], y: 0.02, footL: [18, 0, 0], footR: [18, 0, 0] } },
  // 坐在门口摇扇子的老人
  zuo: { of: ADULT, sp: 0.55, old: 1, coat: 0xb9a98c, pants: 0x5b5a52, tool: 'fan', A: { y: -0.20, spine: [6, 0, 0], head: [-18, 0, 0], legL: [-84, 10, 0], shinL: [80, 0, 0], legR: [-84, -10, 0], shinR: [80, 0, 0], armL: [-40, 0, -34], foreL: [-30, 0, 0], armR: [-52, 0, 20], foreR: [-46, -20, 0] }, B: { y: -0.20, spine: [6, 0, 0], head: [-18, 0, 4], legL: [-84, 10, 0], shinL: [80, 0, 0], legR: [-84, -10, 0], shinR: [80, 0, 0], armL: [-40, 0, -34], foreL: [-30, 0, 0], armR: [-52, 0, 20], foreR: [-82, 14, 0] } },
  // 蹲着喂鸡的小孩
  dun: { of: KID, sp: 0.5, coat: 0x4f8f78, pants: 0x6a5a48, A: { y: -0.23, spine: [24, 0, 0], head: [-10, 0, 0], legL: [-98, 16, 0], shinL: [116, 0, 0], legR: [-98, -16, 0], shinR: [116, 0, 0], footL: [-16, 0, 0], footR: [-16, 0, 0], armL: [-46, 0, -20], armR: [-64, 0, 26] }, B: { y: -0.23, spine: [30, 0, 0], head: [-6, 6, 0], legL: [-98, 16, 0], shinL: [116, 0, 0], legR: [-98, -16, 0], shinR: [116, 0, 0], footL: [-16, 0, 0], footR: [-16, 0, 0], armL: [-46, 0, -20], armR: [-84, 0, 10], foreR: [-24, 0, 0] } },
};
const E = new THREE.Euler(), cache = {};
function fk(J, P, of) {
  const M = {}, T = new THREE.Matrix4(), R = new THREE.Matrix4(); for (const b of BONES) {
    const p = PARENT[b], j = J[b], r = P[b] || [0, 0, 0], m = (M[b] = p ? M[p].clone() : new THREE.Matrix4().makeTranslation(0, P.y || 0, 0)); if (!j) continue;
    m.multiply(T.makeTranslation(...j)).multiply(R.makeRotationFromEuler(E.set(r[0] * D, r[1] * D, r[2] * D, 'ZYX'))); if (b === 'head') m.multiply(T.makeScale(of.head, of.head, of.head)); m.multiply(T.makeTranslation(-j[0], -j[1], -j[2]));
  } return M;
}
export function folk(kind = 'huan') {
  if (cache[kind]) return cache[kind]; const K = KIND[kind] || KIND.huan, d = decodeMesh(bytes), J = d.joints, MA = fk(J, K.A, K.of), MB = fk(J, K.B, K.of), o = { p: [], n: [], c: [], b: [], d: [], i: [] }, a = V(), q = V(), s = V();
  const skin = lin(0xe9b28c), blush = lin(0xc8584c), hair = K.old ? lin(0xcfc9bd) : lin(0x1d181c), coat = lin(K.coat), pants = lin(K.pants), stub = lin(0x8a7468), eyeW = lin(0xe8e0d4), eyeB = lin(0x120c0a);
  const put = (g, col) => { const s0 = o.p.length / 3, P = g.attributes.position, N = g.attributes.normal, S = g.attributes.skinIndex, W = g.attributes.skinWeight, B = g.attributes.bake; for (let i = 0; i < P.count; i++) {
    const bl = (Ms, x, out, dir) => { out.set(0, 0, 0); let sum = 0; for (let k = 0; k < 4; k++) { const w = W.getComponent(i, k); if (w <= 0) continue; s.copy(x); dir ? s.transformDirection(Ms[BONES[S.getComponent(i, k)]]) : s.applyMatrix4(Ms[BONES[S.getComponent(i, k)]]); out.addScaledVector(s, w); sum += w; } return out.multiplyScalar(1 / (sum || 1)); };
    const x = V().fromBufferAttribute(P, i), A = bl(MA, x, V(), 0), Bq = bl(MB, x, V(), 0), nn = bl(MA, V().fromBufferAttribute(N, i), V(), 1).normalize(); o.p.push(A.x, A.y, A.z); o.n.push(nn.x, nn.y, nn.z); o.d.push(Bq.x - A.x, Bq.y - A.y, Bq.z - A.z); o.c.push(...col(x, i, B)); o.b.push(clamp(0.35 + 0.75 * B.getX(i)), 13, 0, K.sp); } for (const k of g.index.array) o.i.push(k + s0); };
  put(d.geos.loHead, (x, i, B) => { const z = B.getZ(i), r = B.getW(i), c = x.y - 0.80, ch = Math.exp(-(((Math.abs(x.x) - 0.085) / 0.03) ** 2 + ((x.y - 0.825) / 0.028) ** 2)) * (x.z > 0.05 ? 1 : 0); return mx(mx(skin, blush, clamp(r * 0.5 + ch * 0.55)), stub, z > 0.02 && c > 0.08 && !K.nv ? clamp(z * 2) * 0.7 : 0); });
  for (const k of ['loEyeL', 'loEyeR']) { const e = J['eye' + k.slice(-1)]; put(d.geos[k], (x) => { a.set(x.x - e[0], x.y - e[1], x.z - e[2]).normalize(); return a.z > 0.80 ? eyeB : eyeW; }); }
  put(K.nv ? d.geos.loHairN : d.geos.loHair, () => hair); put(d.geos.loCoat, (x) => (x.y < 0.30 || Math.abs(x.x) > 0.335 ? mx(coat, [0.9, 0.86, 0.74], 0.35) : coat)); put(d.geos.loPants, (x) => (x.y < 0.05 ? lin(0x1c1a20) : pants));
  // 手里的家什：扫帚从两手之间拖到地上；扇子挨着右手
  const rod = (fA, fB, r0, r1, col, nv = 4, nu = 5) => { const s0 = o.p.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const v = j / nv, u = (i / nu) * Math.PI * 2, r = lerp(r0, r1, v), A = fA(v), Bq = fB(v); o.p.push(A.x + Math.cos(u) * r, A.y, A.z + Math.sin(u) * r); o.n.push(Math.cos(u), 0, Math.sin(u)); o.d.push(Bq.x - A.x, Bq.y - A.y, Bq.z - A.z); o.c.push(...col); o.b.push(0.9, 13, 0, K.sp); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = s0 + j * (nu + 1) + i; o.i.push(k, k + nu + 1, k + 1, k + 1, k + nu + 1, k + nu + 2); } };
  const hand = (Ms, S) => V(...J['hand' + S]).applyMatrix4(Ms['hand' + S]);
  if (K.tool === 'broom') { const f = (Ms) => { const L = hand(Ms, 'L'), R = hand(Ms, 'R'), dir = R.clone().sub(L).normalize(); if (dir.y > -0.3) dir.set(dir.x, -0.8, dir.z + 0.3).normalize(); const top = L.clone().addScaledVector(dir, -0.12), k = (top.y - 0.03) / -dir.y; return [top, top.clone().addScaledVector(dir, k)]; }, [a0, a1] = f(MA), [b0, b1] = f(MB); rod((v) => a0.clone().lerp(a1, v * 0.78), (v) => b0.clone().lerp(b1, v * 0.78), 0.012, 0.012, lin(0x7a5a38), 2); rod((v) => a0.clone().lerp(a1, 0.74 + v * 0.28), (v) => b0.clone().lerp(b1, 0.74 + v * 0.28), 0.018, 0.085, lin(0xb79a5c), 2, 8); }
  if (K.tool === 'fan') { const s0 = o.p.length / 3, hA = hand(MA, 'R'), hB = hand(MB, 'R'), col = lin(0xd8c79a); o.p.push(hA.x, hA.y + 0.12, hA.z + 0.02); o.n.push(0, 0.3, 1); o.d.push(hB.x - hA.x, hB.y - hA.y, hB.z - hA.z); o.c.push(...col); o.b.push(1, 13, 0, K.sp); for (let i = 0; i <= 12; i++) { const u = (i / 12) * Math.PI * 2; o.p.push(hA.x + Math.cos(u) * 0.085, hA.y + 0.12 + Math.sin(u) * 0.095, hA.z + 0.02); o.n.push(0, 0.3, 1); o.d.push(hB.x - hA.x, hB.y - hA.y, hB.z - hA.z); o.c.push(...mx(col, [0.25, 0.18, 0.1], 0.35)); o.b.push(1, 13, 0, K.sp); if (i) o.i.push(s0, s0 + i, s0 + i + 1); } }
  // 脚踩地：量一量最低点，拉回零
  let lo = 9; for (let i = 1; i < o.p.length; i += 3) lo = Math.min(lo, o.p[i]); for (let i = 1; i < o.p.length; i += 3) o.p[i] -= lo; return (cache[kind] = o);
}
