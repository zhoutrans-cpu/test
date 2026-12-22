// 头的比例：雕刻定稿以后还想把头放大一点（动画角色头大一成，表情在小画面里就看得清），不必重雕，也不用改冠和甲。
// 在静止姿态里，凡是归头管的顶点、五官关节、挂点、飘带根，一律绕“头”关节放大 k 倍；颈部按蒙皮权重渐变，接缝不裂。
import { INDEX, BONES } from '../lib/skeleton.js';

const HEADS = ['head', 'jaw', 'eyeL', 'eyeR', 'lidUL', 'lidUR', 'lidDL', 'lidDR', 'browL', 'browR', 'mouthL', 'mouthR'], ISH = new Set(HEADS.map((b) => INDEX[b]).filter((i) => i !== undefined));
const done = new WeakSet(); // 部件之间会共用同一份顶点，只放大一次
/** def：演员定义（披挂合并之后）；k 放大倍数；extra 额外算作头的后缀骨编号（耳朵） */
export function bigHead(def, k, extra = []) {
  if (!k || k === 1) return (x) => x; const N = def.joints.head.slice(), isHead = (i) => ISH.has(i) || extra.includes(i), grow = (p) => p.map((v, a) => N[a] + (v - N[a]) * k);
  for (const g0 of Object.values(def.geos)) {
    const g = g0.isObject3D ? g0.geometry : g0, P = g?.attributes?.position, si = g?.attributes?.skinIndex, sw = g?.attributes?.skinWeight; if (!P || !si || done.has(P)) continue; done.add(P); const a = P.array, I = si.array, W = sw.array, s = sw.normalized ? 1 / (W instanceof Uint8Array ? 255 : 65535) : 1; let hit = false;
    for (let i = 0; i < P.count; i++) { let w = 0; for (let j = 0; j < 4; j++) if (isHead(I[i * 4 + j])) w += W[i * 4 + j] * s; if (w <= 0.001) continue; hit = true; const m = 1 + (k - 1) * Math.min(1, w); for (let q = 0; q < 3; q++) a[i * 3 + q] = N[q] + (a[i * 3 + q] - N[q]) * m; }
    if (hit) P.needsUpdate = true;
  }
  const J = def.joints; if (!done.has(J)) { done.add(J); for (const b of HEADS) if (b !== 'head' && J[b]) J[b] = grow(J[b]); }
  for (const s of Object.values(def.sockets || {})) if (s.bone === 'head' && s.pos && !s.local && !done.has(s)) { done.add(s); s.pos = grow(s.pos); }
  for (const s of Object.values(def.strands || {})) if (s.bone === 'head' && s.pts && !done.has(s)) { done.add(s); s.pts = s.pts.map(grow); }
  if (def.meta && !done.has(def.meta)) { done.add(def.meta); for (const q of ['HC', 'ear', 'cheek']) if (def.meta[q]) def.meta[q] = grow(def.meta[q]); if (def.meta.HD) def.meta.HD *= k; }
  if (def.headH) def.headH *= k; if (def.body?.head) def.body.head *= k; void BONES;
  /** 之后用 attach('head', …) 挂上去的刚性物件（官帽、耳后桃核）也要跟着放大：把演员交给它包一层 */
  return (w) => { const at = w.attach.bind(w); w.attach = (bone, obj, o = {}) => { if (bone !== 'head' || o.local) return at(bone, obj, o); return at(bone, obj, { ...o, pos: grow(o.pos || [0, 0, 0]), scale: (o.scale || 1) * k }); }; return w; };
}
