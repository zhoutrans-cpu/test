// 每一遍该画多细。一帧要把同一个场景画两三遍（阴影、倒影、主画面），远处的东西、阴影里的东西、倒影里的东西用不着原尺寸的网格。
// 这里在每一遍开画之前，按“这件东西在这一遍里有多少像素”自动做四件事，画完立刻还原，布景和角色的代码完全不用管：
//   ① 太小的跳过；② 换成误差不到半个像素的减面索引（顶点不复制，只多一份索引）；③ 成批实例逐个剔除、按距离分档；④ 一个角色几十个部件的影子合成一次画完。
// 需要人工干预时在物件上标 userData（子物件不继承）：
//   mirror:false 倒影里不画    shadow:false 影子里不画    lod:false 永远用原网格    inst:{ attr:'aP' } 告诉引擎“这批 InstancedBufferGeometry 的位置在 aP.xyz、大小在 aP.w”，才能逐个剔除
//   几何的 userData.mirror / userData.shadow = 另一份更省的几何：那一遍换成它
//   几何的 userData.pose = 顶点一一对应、共用索引的静止形状：给每帧在 CPU 上改顶点的衣料用，按静止形状减面
//   cull:true|false 强制开/关实例剔除（带顶点动画的 InstancedMesh 默认不剔，怕动画把它移走）
import * as THREE from 'three';
import { MeshoptSimplifier as Simp } from 'meshoptimizer/simplifier';
import { Q } from './globals.js';
import WORKER from '../lib/simplifier.worker.txt'; // 减面器的后台线程版：正片里减面全在另一个线程算，不占放映

let simp = false; // 减面器就绪没有；嵌入页禁用 WebAssembly 时就一直用原网格
export const initSimplifier = () => (Simp.supported ? Simp.ready.then(() => { simp = true; }, () => {}) : Promise.resolve());

const RATIO = [0.5, 0.24, 0.11, 0.05], CACHE = new WeakMap(), JOBS = []; // 减面结果按索引缓冲缓存：毛层、群众、分身都共用同一份索引
const ST = { eager: false, tris: 0, ms: 0 };
export const lodStats = ST;
/** 立刻算还是排队：截图工具里立刻算；正片交给后台线程，没算好之前先用原网格 */
export const lodEager = (v) => { ST.eager = v; };
let wk = null, seq = 0; const FLY = new Map();
function worker() {
  if (wk !== null) return wk; try { const url = URL.createObjectURL(new Blob([WORKER], { type: 'text/javascript' })); wk = new Worker(url); } catch { return (wk = false); }
  wk.onmessage = ({ data }) => { const e = FLY.get(data.id); FLY.delete(data.id); if (!e) return; e.lv = data.lv.map(([ix, err]) => ({ index: new THREE.BufferAttribute(e.small ? new Uint16Array(ix) : ix, 1), err: err * e.slack, tri: ix.length / 3 })); e.ready = true; e.g = null; };
  wk.onerror = () => { const l = [...FLY.values()]; FLY.clear(); wk = false; JOBS.push(...l); }; return wk; // 有的页面不许开后台线程，那就退回主线程切小片算
}
export const lodPending = () => JOBS.length + FLY.size;
/** 派活。有后台线程就全交出去（只花复制数据的时间），没有就在这里做、不超过 ms 毫秒（至少做一件）。返回还剩几件 */
export function lodWork(ms = 6) {
  const t = performance.now(); while (JOBS.length && performance.now() - t < ms) {
    if (!worker()) { build(JOBS.shift()); continue; } if (FLY.size > 5) break; const e = JOBS.shift(), g = e.g, N = g.attributes.normal, src = g.index.array, id = ++seq; e.small = src instanceof Uint16Array; FLY.set(id, e);
    const idx = new Uint32Array(src), P = g.attributes.position.array.slice(), n = N && N.itemSize === 3 && N.array instanceof Float32Array && !N.isInterleavedBufferAttribute ? N.array.slice() : null; wk.postMessage({ id, idx, P, N: n, ratio: RATIO, w: 0.008 }, [idx.buffer, P.buffer, ...(n ? [n.buffer] : [])]);
  } return JOBS.length + FLY.size;
}

const triOf = (g) => { const n = g.index ? g.index.count : g.attributes.position?.count || 0; return Math.min(n, g.drawRange.count) / 3; };
function simple(g) { return !!g.index && !g.groups.length && g.drawRange.start === 0 && g.drawRange.count === Infinity && !g.userData.dyn && g.attributes.position?.usage === THREE.StaticDrawUsage && g.attributes.position.version < 3 && g.index.version < 3 && !g.attributes.position.isInterleavedBufferAttribute && g.attributes.position.array instanceof Float32Array && g.attributes.position.itemSize === 3; }
function build(e) {
  if (e.ready) return; const { g } = e, t0 = performance.now(), src = g.index.array, idx = src instanceof Uint32Array ? src : new Uint32Array(src), P = g.attributes.position.array, N = g.attributes.normal, n = src.length; e.lv = []; e.ready = true; e.g = null;
  try {
    const sc = Simp.getScale(P, 3), useN = N && N.itemSize === 3 && N.array instanceof Float32Array && !N.isInterleavedBufferAttribute; let last = n;
    for (const k of RATIO) {
      const tgt = Math.floor((n * k) / 3) * 3; if (tgt < 24) break;
      const [ix, err] = useN ? Simp.simplifyWithAttributes(idx, P, 3, N.array, 3, [0.008, 0.008, 0.008], null, tgt, 1) : Simp.simplify(idx, P, 3, tgt, 1);
      if (ix.length > last * 0.82 || !ix.length) break; last = ix.length; const a = src instanceof Uint16Array ? new Uint16Array(ix) : ix.slice(); e.lv.push({ index: new THREE.BufferAttribute(a, 1), err: err * sc * e.slack, tri: ix.length / 3 });
    }
  } catch (x) { console.warn('减面失败，用原网格：', x.message); }
  ST.tris += n / 3; ST.ms += performance.now() - t0;
}
/** 布料与飘带：顶点每帧在动，不能按静止形状减面，隔行隔列取点就好。误差按“每格最多弯四十来度”估 */
function grid(g, { u, v, su, sv, cell }) {
  const out = [], n = g.index.count / 3; for (const k of [1, 2]) { const a = su ? su * k : 1, b = sv * k, C = [], R = []; for (let i = 0; i < u - 1; i += a) C.push(i); C.push(u - 1); for (let j = 0; j < v - 1; j += b) R.push(j); R.push(v - 1); if (C.length < 3 || R.length < 3) break; const I = []; for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < C.length - 1; i++) { const p = R[j] * u + C[i], q = R[j] * u + C[i + 1], r = R[j + 1] * u + C[i], s = R[j + 1] * u + C[i + 1]; I.push(p, r, q, q, r, s); } if (I.length / 3 < n * 0.8) out.push({ index: new THREE.BufferAttribute(u * v < 65536 ? new Uint16Array(I) : new Uint32Array(I), 1), err: cell * 0.08 * k * k, tri: I.length / 3 }); }
  return out;
}
/** 部件真实的大小：有些部件是从整张网格里挑三角形切出来的，几何自带的包围球是整张的 */
const RAD = new WeakMap(); function radius(g) { let r = RAD.get(g.index || g); if (r !== undefined) return r; const P = g.attributes.position, I = g.index; if (!I || I.count > 90000) r = g.boundingSphere.radius; else { let a = 1e9, b = 1e9, c = 1e9, x = -1e9, y = -1e9, z = -1e9; for (let i = 0; i < I.count; i++) { const k = I.array[i], p = P.getX(k), q = P.getY(k), s = P.getZ(k); if (p < a) a = p; if (p > x) x = p; if (q < b) b = q; if (q > y) y = q; if (s < c) c = s; if (s > z) z = s; } r = Math.hypot(x - a, y - b, z - c) / 2; } RAD.set(I || g, r); return r; }
/** 这份几何的减面档；没有（还没算好、不适合减）时返回空数组 */
const NONE = [];
function levels(g, min) {
  if (!simp || triOf(g) < min) return NONE; let e = CACHE.get(g.index), pv = g.attributes.position.version; if (e) { if (e.pv !== pv && !e.grid && ++e.moved > 6) e.lv = NONE; e.pv = pv; return e.ready ? e.lv : NONE; }
  const G = g.userData.grid; if (G) { CACHE.set(g.index, (e = { lv: grid(g, G), ready: true, grid: true })); return e.lv; } const pose = g.userData.pose, q = pose && pose.index === g.index ? pose : g; if (!simple(q)) return NONE;
  e = { g: q, lv: NONE, ready: false, pv, moved: 0, grid: q !== g, slack: q !== g ? 5 : 1 }; /* 照静止形状减的，换个姿势误差会变大，留足余量 */ CACHE.set(g.index, e); if (ST.eager) { build(e); return e.lv; } JOBS.push(e); return NONE;
}
window.__lv = (g) => levels(g, 60); // 体检工具看减面表用
/** 允许误差 err（几何自身单位）时该用第几档：-1 原网格 */
const pick = (lv, err) => { let i = -1; while (i + 1 < lv.length && lv[i + 1].err <= err) i++; return i; };

/** 一份减过面的同款几何（共用顶点）：给自己在顶点着色器里摆位置、引擎没法自动分档的东西用。k = 留下几成面。减面器没就绪时返回原几何 */
export function lite(g, k = 0.4) { if (!simp || !simple(g)) return g; const idx = new Uint32Array(g.index.array), [ix] = Simp.simplify(idx, g.attributes.position.array, 3, Math.floor((idx.length * k) / 3) * 3, 1), x = g.isInstancedBufferGeometry ? new THREE.InstancedBufferGeometry() : new THREE.BufferGeometry(); for (const a in g.attributes) x.setAttribute(a, g.attributes[a]); x.setIndex(new THREE.BufferAttribute(g.index.array instanceof Uint16Array ? new Uint16Array(ix) : ix, 1)); x.boundingSphere = g.boundingSphere; return x; }

const _v = new THREE.Vector3(), _e = new THREE.Vector3(), _s = new THREE.Sphere(), _m = new THREE.Matrix4(), _f = new THREE.Frustum(), HIDDEN = Symbol('lod');
const maxScale = (e) => Math.sqrt(Math.max(e[0] * e[0] + e[1] * e[1] + e[2] * e[2], e[4] * e[4] + e[5] * e[5] + e[6] * e[6], e[8] * e[8] + e[9] * e[9] + e[10] * e[10]));
/** 换了索引的“同一份几何”。属性按引用跟原来的保持一致 */
function shell(g, lv, k) {
  const L = (g[HIDDEN] ??= []); let x = L[k];
  if (!x) { x = L[k] = g.isInstancedBufferGeometry ? new THREE.InstancedBufferGeometry() : new THREE.BufferGeometry(); x.setIndex(lv[k].index); x.userData = g.userData; g.addEventListener('dispose', () => x.dispose()); }
  for (const a in g.attributes) if (x.attributes[a] !== g.attributes[a]) x.setAttribute(a, g.attributes[a]); x.boundingSphere = g.boundingSphere; if (g.isInstancedBufferGeometry) x.instanceCount = g.instanceCount; return x;
}
/** 一份几何体，连同由它派生的减面版、少层毛 */
const kin = (g) => (g[HIDDEN] ? [g, ...Object.values(g[HIDDEN])] : [g]), core = (a) => a.data || a; // 交错排的，真正的数据在 data 里
/** 这些几何体用到的全部顶点数据 */
export function uses(geos) { const S = new Set(); for (const g of geos) for (const x of kin(g)) { if (x.index) S.add(x.index); for (const k in x.attributes) S.add(core(x.attributes[k])); } return S; }
/** 把一份几何体从显存里放掉。顶点数据常是好几份几何体共用的（粒子的小方片、一个模子浇出来的摆件、悟空的两副身子）：used 里的还有人在用，留着 */
export function release(g, used) {
  const L = kin(g), was = L.map((x) => [x.attributes, x.index]);
  for (const x of L) { x.attributes = Object.fromEntries(Object.entries(x.attributes).filter(([, a]) => !used.has(core(a)))); if (used.has(x.index)) x.index = null; }
  g.dispose(); L.forEach((x, i) => { [x.attributes, x.index] = was[i]; });
}
const sync = (g, x) => { if (g.isInstancedBufferGeometry) x.instanceCount = g.instanceCount; return x; };
/** 若干份几何（各自带上选好的索引）合成一份，只留 keep 里的属性，没用到的顶点丢掉 */
function merge(parts, keep) {
  let nv = 0, ni = 0; const maps = parts.map(({ g, index }) => { const m = new Int32Array(g.attributes.position.count).fill(-1), a = index.array; for (let i = 0; i < a.length; i++) if (m[a[i]] < 0) m[a[i]] = nv++; ni += a.length; return m; });
  const out = new THREE.BufferGeometry(), I = nv < 65536 ? new Uint16Array(ni) : new Uint32Array(ni); let o = 0; parts.forEach(({ index }, k) => { const a = index.array, m = maps[k]; for (let i = 0; i < a.length; i++) I[o++] = m[a[i]]; }); out.setIndex(new THREE.BufferAttribute(I, 1));
  for (const name of keep) {
    const f = parts.find((p) => p.g.attributes[name]); if (!f) continue; const A = f.g.attributes[name], sz = A.itemSize, D = new A.array.constructor(nv * sz);
    parts.forEach(({ g }, k) => { const s = g.attributes[name], m = maps[k]; if (!s) return; for (let i = 0; i < m.length; i++) if (m[i] >= 0) for (let q = 0; q < sz; q++) D[m[i] * sz + q] = s.array[i * sz + q]; }); out.setAttribute(name, new THREE.BufferAttribute(D, sz, A.normalized));
  } return out;
}

const INNER = /^(eye|lid|teeth|tongue|brow|lash)/, MOUTH = /^(teeth|tongue)/, KINDS = { main: 0, mirror: 1, shadow: 2 };
export class Passes {
  constructor(stage) {
    this.st = stage; this.list = []; this.undo = []; this.sets = new Map(); this.casts = new Map(); this.group = new THREE.Group(); this.group.name = '分身'; this.group.matrixAutoUpdate = false; stage.scene.add(this.group); this.on = !window.__RAW; // 截图工具 --raw 关掉这一层，好做前后对照
    // 阴影贴图一帧只画一次：倒影那一遍已经画过，主画面直接用
    const sm = stage.r.shadowMap; sm.__draw ??= sm.render; this.fresh = false;
    sm.render = (lights, scene, cam) => { if (scene !== stage.scene || !this.on) return sm.__draw(lights, scene, cam); if (this.fresh || !lights.length) return; this.fresh = true; this.apply('shadow', cam); try { sm.__draw(lights, scene, cam); } finally { this.restore(); } };
  }
  /** 一帧开头：矩阵只更新一次，列出这一帧真正露面的网格 */
  begin() {
    const s = this.st.scene; s.matrixWorldAutoUpdate = true; s.updateMatrixWorld(); s.matrixWorldAutoUpdate = false; this.fresh = false; this.frame = (this.frame || 0) + 1; const L = this.list; L.length = 0; this.quota = ST.eager ? Infinity : 1; this.starved = false; if (!this.on) return; // 放映中一帧最多合并一份新网格，其余的下一帧再说
    const walk = (o) => { if (!o.visible || o === this.group) return; if (o.isMesh) L.push(o); for (const c of o.children) walk(c); }; walk(s);
  }
  end() { this.st.scene.matrixWorldAutoUpdate = true; for (const o of this.group.children) o.visible = false; if (this.frame % 600 === 0) this.sweep(); }
  hide(o) { this.undo.push(o, 0, o.layers.mask); o.layers.mask = 0; }
  swap(o, g) { this.undo.push(o, 1, o.geometry); o.geometry = g; }
  restore() { const u = this.undo; for (let i = u.length - 3; i >= 0; i -= 3) { const o = u[i]; if (u[i + 1] === 0) o.layers.mask = u[i + 2]; else o.geometry = u[i + 2]; } u.length = 0; }

  apply(kind, cam) {
    this.restore(); for (const o of this.group.children) if (kind !== 'shadow' || o.userData.kind === kind) o.visible = false; if (!this.on) return;
    const st = this.st, K = KINDS[kind], shadow = K === 2, bias = Q.lod ?? 1, H = st.post.h / st.post.hh; let vp, pxm, cp, thr, tiny;
    if (shadow) { st.key.shadow.updateMatrices(st.key, cam); cam = st.key.shadow.camera; pxm = Q.shadow / (cam.right - cam.left); thr = 1.1 * Math.sqrt(bias); tiny = 2 * bias; }
    else { pxm = H / 2 / Math.tan((cam.fov * Math.PI) / 360); cp = _v.setFromMatrixPosition(cam.matrixWorld).clone(); thr = (K ? 3 : 0.75) * bias; tiny = K ? 14 * bias : 0.8; }
    // 影子的轮廓用不着比它的主人在画面里更细：离镜头远的东西，影子跟着放宽
    const eye = _e.setFromMatrixPosition(st.camera.matrixWorld), epx = H / 2 / Math.tan((st.camera.fov * Math.PI) / 360) / bias, loose = shadow ? (c, r) => Math.min(12, Math.max(1, (Math.max(st.camera.near, eye.distanceTo(c) - r) / epx) * pxm / thr)) : null;
    vp = _m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); _f.setFromProjectionMatrix(vp, cam.coordinateSystem, cam.reversedDepth); const near = cam.near, groups = new Map(), actors = new Map(), mask = cam.layers.mask;
    for (const o of this.list) {
      const u = o.userData; if (shadow ? !o.castShadow : !(o.layers.mask & mask)) continue; const g = o.geometry, mt = o.material; if (!g.attributes.position || (mt.visible === false)) continue;
      if ((K === 1 && u.mirror === false) || (shadow && u.shadow === false)) { this.hide(o); continue; }
      // 成批实例：凑成组，整组一起剔
      const ik = o.isInstancedMesh ? o.instanceMatrix : u.inst ? g.attributes[u.inst.attr] : null;
      if (ik && u.cull !== false && (u.cull || u.inst || !mt.userData?.depth) && !Array.isArray(mt) && !(mt.isShaderMaterial && !u.inst && !u.cull)) { let a = groups.get(ik); if (!a) groups.set(ik, (a = [])); a.push(o); continue; }
      const fur = mt.userData?.fur, skin = o.isSkinnedMesh, host = u.host; if (g.userData[kind]) this.swap(o, sync(g, g.userData[kind]));
      if (!(skin && o.boundingSphere) && !host && (o.frustumCulled === false || o.isInstancedMesh || g.isInstancedBufferGeometry) && !fur) continue; // 作者关了视锥剔除，多半是顶点着色器里自己挪位置，尺寸不可信
      if (!host && !g.boundingSphere) g.computeBoundingSphere(); const bs = g.boundingSphere, sc = maxScale((host ? host.root : o).matrixWorld.elements), r = (host ? u.r : skin ? radius(g) : bs.radius) * sc; if (!(r > 0) || !isFinite(r)) continue; let d = 1;
      if (!shadow) { if (host || (skin && o.boundingSphere)) { _s.copy(host ? host.sph : o.boundingSphere).applyMatrix4((host ? host.root : o).matrixWorld); d = Math.max(near, cp.distanceTo(_s.center) - _s.radius * 0.55); } else { _s.copy(bs).applyMatrix4(o.matrixWorld); d = Math.max(near, cp.distanceTo(_s.center) - _s.radius); } }
      const ppm = pxm / d; if (!u.keep && (2 * r * ppm < tiny || (u.thin && u.thin * sc * ppm < (shadow ? 2.6 : K ? 6 : 0.3) * bias) || (K && skin && ppm < (shadow ? 500 : 250) && INNER.test(o.name)) || (!K && skin && ppm < 160 && MOUTH.test(o.name)))) { this.hide(o); continue; }
      if (fur) { this.fur(o, fur, K, ppm * sc, thr / (ppm * sc)); if (!skin || ppm >= 420 || !o.layers.mask) continue; let a = actors.get(o.skeleton); if (!a) actors.set(o.skeleton, (a = { err: thr / (ppm * sc), l: [] })); a.l.push(o); continue; }
      let err = thr / (host ? ppm : ppm * sc); if (shadow) { if (host || (skin && o.boundingSphere)) _s.copy(host ? host.sph : o.boundingSphere).applyMatrix4((host ? host.root : o).matrixWorld); else _s.copy(bs).applyMatrix4(o.matrixWorld); err *= loose(_s.center, _s.radius * (skin ? 0.55 : 1)); }
      if (skin && !Array.isArray(mt) && (shadow ? !o.customDepthMaterial && !mt.alphaTest : ppm < 420)) { let a = actors.get(o.skeleton); if (!a) actors.set(o.skeleton, (a = { err, l: [] })); a.l.push(o); continue; }
      this.lod(o, err);
    }
    for (const [ik, l] of groups) this.instances(kind, K, ik, l, { pxm, cp, near, thr, tiny, shadow, loose });
    for (const [sk, a] of actors) this.cast(sk, a, K, a.err);
  }

  /** 毛：离得远，毛长不到几个像素，就用更少的层数和更粗的底网格；倒影里短毛干脆不画 */
  fur(o, f, K, ppm, err) {
    const g = o.geometry, L = f.value.x * ppm, full = g.instanceCount; if (K === 1 && L < 5) { this.hide(o); return; }
    const want = Math.min(full, K === 1 ? 5 : L < 1.6 ? 5 : L < 3 ? 6 : L < 5 ? 8 : L < 9 ? 11 : full), lv = levels(g, 400), i = pick(lv, err); if (want >= full && i < 0) return;
    const key = want * 10 + i + 1, T = (g[HIDDEN] ??= []), x = (T[key] ??= (() => { const q = new THREE.InstancedBufferGeometry(); q.setIndex(i < 0 ? g.index : lv[i].index); for (const a in g.attributes) if (a !== 'iid') q.setAttribute(a, g.attributes[a]); q.setAttribute('iid', LAYER(want)); q.instanceCount = want; q.boundingSphere = g.boundingSphere; q.userData = g.userData; g.addEventListener('dispose', () => q.dispose()); return q; })()); this.swap(o, x);
  }

  /** 一组共用实例缓冲的网格：逐个判断看不看得见、多远，挤到前面画 */
  instances(kind, K, ik, l, { pxm, cp, near, thr, tiny, shadow, loose }) {
    const a = l[0], inst = a.userData.inst, n = Math.min(inst ? a.geometry.instanceCount : a.count, ik.count); let tri = 0, R = 0, C = null; for (const o of l) { const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); tri += triOf(g); const bs = inst ? null : g.boundingSphere, r = inst ? inst.r ?? 1 : bs.center.length() + bs.radius; R = Math.max(R, r); }
    if (tri * n < 5000 || n < 1 || n > 8000 || !(R > 0)) return;
    const id = kind + ik.id; let S = this.sets.get(ik); if (!S) this.sets.set(ik, (S = { cap: 0 })); S.frame = this.frame; const X = (S[kind] ??= { b: [] }), W = a.matrixWorld.elements, ws = maxScale(W), M = ik.array, soft = l.some((o) => o.material.transparent || o.userData.lod === false);
    const B = (this.bk ??= [[], [], [], []]), seen = (this.seen ??= []), er = (this.er ??= new Float32Array(8000)); for (const b of B) b.length = 0; seen.length = 0; const wx = W; let e0 = Infinity;
    for (let i = 0; i < n; i++) {
      let x, y, z, s; if (inst) { const j = i * ik.itemSize; x = M[j]; y = M[j + 1]; z = M[j + 2]; s = ik.itemSize > 3 ? M[j + 3] : 1; } else { const j = i * 16; x = M[j + 12]; y = M[j + 13]; z = M[j + 14]; s = Math.sqrt(Math.max(M[j] ** 2 + M[j + 1] ** 2 + M[j + 2] ** 2, M[j + 4] ** 2 + M[j + 5] ** 2 + M[j + 6] ** 2, M[j + 8] ** 2 + M[j + 9] ** 2 + M[j + 10] ** 2)); }
      if (!(s > 1e-4)) continue; _s.center.set(wx[0] * x + wx[4] * y + wx[8] * z + wx[12], wx[1] * x + wx[5] * y + wx[9] * z + wx[13], wx[2] * x + wx[6] * y + wx[10] * z + wx[14]); s *= ws; _s.radius = R * s * 1.15; if (!_f.intersectsSphere(_s)) continue;
      const ppm = shadow ? pxm : pxm / Math.max(near, cp.distanceTo(_s.center) - _s.radius); if (2 * R * s * ppm < tiny) continue; const e = (thr / (ppm * s)) * (shadow ? loose(_s.center, _s.radius) : 1); er[i] = e; if (e < e0) e0 = e; seen.push(i);
    }
    // 按允许误差（几何自身单位）分四档，每档用本档里最苛刻的那个误差去挑网格
    if (K === 1) e0 *= 1.8; e0 = Math.pow(1.4, Math.floor(Math.log(e0) / Math.log(1.4))); const E = [e0, e0 * 1.9, e0 * 3.6, e0 * 8]; for (const i of seen) { const e = er[i]; B[soft ? 0 : e < E[1] ? 0 : e < E[2] ? 1 : e < E[3] ? 2 : 3].push(i); }
    // 某一档省下的面太少就并回细一档，免得多几次绘制
    if (!soft) for (let b = 3; b > 0; b--) { if (!B[b].length) continue; let c = 0; for (const o of l) { const lv = levels(o.geometry, 60), i = pick(lv, E[b]), j = pick(lv, E[b - 1]); c += (j < 0 ? triOf(o.geometry) : lv[j].tri) - (i < 0 ? triOf(o.geometry) : lv[i].tri); } const bi = Q.lod ?? 1, min = K === 1 ? 45000 : (K ? 26000 : 9000) * bi; if (c * B[b].length < min) { B[b - 1].push(...B[b]); B[b].length = 0; } }
    for (const o of l) this.hide(o);
    for (let b = 0; b < 4; b++) {
      const ids = B[b], m = ids.length; if (!m) continue; if (soft) ids.sort((p, q) => p - q); const Y = (X.b[b] ??= { at: new Map(), px: new Map() }); if (Y.cap !== ik.count) { Y.cap = ik.count; Y.at.clear(); for (const p of Y.px.values()) this.drop(p); Y.px.clear(); }
      const pack = (src) => { let d = Y.at.get(src); if (!d) { d = new THREE.InstancedBufferAttribute(new src.array.constructor(src.array.length), src.itemSize, src.normalized); d.setUsage(THREE.DynamicDrawUsage); Y.at.set(src, d); } if (d.f === this.frame) return d; d.f = this.frame; const z = src.itemSize, A = src.array, D = d.array; for (let i = 0; i < m; i++) { const p = ids[i] * z, q = i * z; for (let k = 0; k < z; k++) D[q + k] = A[p + k]; } d.clearUpdateRanges(); d.addUpdateRange(0, m * z); d.needsUpdate = true; return d; };
      const parts = []; for (const o of l) { const g = o.geometry, r = inst ? inst.r ?? 1 : g.boundingSphere.radius; if (r * 2 < E[b] * (K === 1 ? 3.4 : 2.5)) continue; const lv = o.userData.lod === false ? NONE : levels(g, 60), i = pick(lv, E[b]); parts.push({ o, g, index: i < 0 ? g.index : lv[i].index, k: i }); }
      const put = (key, src, g, lead) => {
        let p = Y.px.get(key); if (!p) { const q = inst ? new THREE.InstancedBufferGeometry() : new THREE.BufferGeometry(); p = inst ? new THREE.Mesh(q, src.material) : new THREE.InstancedMesh(q, src.material, 0); p.matrixAutoUpdate = p.matrixWorldAutoUpdate = false; p.frustumCulled = false; p.name = src.name; p.userData = { kind, of: src }; this.group.add(p); Y.px.set(key, p); }
        const q = p.geometry; if (q.index !== g.index) q.setIndex(g.index); for (const k in g.attributes) { const s = g.attributes[k], t = s.isInstancedBufferAttribute ? pack(s) : s; if (q.attributes[k] !== t) q.setAttribute(k, t); } if (lead) for (const k in src.geometry.attributes) { const s = src.geometry.attributes[k]; if (s.isInstancedBufferAttribute) { const t = pack(s); if (q.attributes[k] !== t) q.setAttribute(k, t); } }
        if (inst) q.instanceCount = m; else { p.instanceMatrix = pack(ik); p.instanceColor = src.instanceColor ? pack(src.instanceColor) : null; p.count = m; }
        p.material = src.material; p.customDepthMaterial = src.customDepthMaterial; p.castShadow = shadow; p.receiveShadow = src.receiveShadow; p.renderOrder = src.renderOrder; p.matrixWorld.copy(src.matrixWorld); p.layers.mask = 1; p.visible = true;
      };
      if (inst) { for (const q of parts) put(q.o.id, q.o, q.index === q.g.index ? q.g : { index: q.index, attributes: q.g.attributes }); continue; }
      // 同一材质的部件合成一次画；影子里只要顶点动画写法相同就能合
      const by = new Map(); for (const q of parts) { const dm = q.o.customDepthMaterial, mt = q.o.material, k = !shadow ? `${mt.id}|${q.o.renderOrder}|${q.o.receiveShadow}` : (dm ? dm.customProgramCacheKey() : '') + mt.side + (mt.alphaTest || mt.map ? q.o.id : '') + (dm ? dm.userData.bind.map(oid).join() : ''); (by.get(k) || by.set(k, []).get(k)).push(q); }
      for (const [k, v] of by) { if (v.length === 1) { put(v[0].o.id, v[0].o, { index: v[0].index, attributes: v[0].g.attributes }); continue; } const key = k + v.map((q) => q.g.id + '.' + q.k).join(); let g = (Y.mg ??= new Map()).get(key); if (!g && this.quota <= 0) { this.starved = true; for (const q of v) put(q.o.id, q.o, { index: q.index, attributes: q.g.attributes }); continue; } if (!g) { this.quota--; g = merge(v, ['position', 'normal', 'uv', 'bake', 'skinIndex', 'skinWeight']); Y.mg.set(key, g); } put(key, v[0].o, g, true); }
    }
  }
  /** 撤掉一份分身。毛的层序号是所有毛共用的，先摘下来再放：影子那一遍夹在主画面中间画，要是连它一起放掉，这一帧排着队的毛就从此认不出自己是第几层，全叠在最里面，露出一道道深色 */
  drop(p) { this.group.remove(p); if (p.isSkinnedMesh) p.geometry.deleteAttribute('iid'); p.geometry.dispose(); p.dispose?.(); }

  /**
   * 一个角色几十个部件，合起来画：影子里面料皮肉没有区别，合成一两次；倒影与中远景里材质相同的部件（两只眼、四片眼皮、须眉、手脚……）合成一次。
   * 只在角色不大时才合（近景逐件画，每件各取所需的细度），所以要存的份数很少
   */
  cast(sk, { l }, K, err) {
    const by = new Map(), shadow = K === 2; let e = 1e9; for (const o of l) { const k = shadow ? 's' + (o.material.shadowSide ?? o.material.side) : `${o.material.id}|${o.renderOrder}|${o.receiveShadow}|${o.geometry.instanceCount || ''}`; (by.get(k) || by.set(k, []).get(k)).push(o); }
    e = Math.pow(1.5, Math.floor(Math.log(err) / Math.log(1.5))); let T = this.casts.get(sk); if (!T) this.casts.set(sk, (T = new Map())); T.frame = this.frame;
    for (const [k, v] of by) {
      if (v.length < 2) { for (const o of v) this.lod(o, err); continue; }
      const W = v[0].matrixWorld, p = v.map((o) => { const g = o.geometry, lv = o.userData.lod === false || o.material.userData?.fur ? NONE : levels(g, 100) /* 毛的底网格在 fur() 里已经减过一遍，再减轮廓就走样了 */, i = pick(lv, e); return { g, index: i < 0 ? g.index : lv[i].index, k: i }; }); if (p.some((q) => !q.index || q.g.attributes.position.isInterleavedBufferAttribute) || v.some((o) => !o.matrixWorld.equals(W))) { for (const o of v) this.lod(o, err); continue; }
      const key = (shadow ? '' : 'm') + k + '|' + p.map((q) => q.g.id + '.' + q.k).join(); const base = (shadow ? '' : 'm') + k + '|' + p.map((q) => q.g.id).join(); let x = T.get(key); if (!x && this.quota <= 0) { this.starved = true; x = T.near?.get(base); if (!x || !x.parent) { for (const o of v) this.lod(o, err); continue; } }
      if (!x) { this.quota--;
        if (T.size > 40) { const [k0, x0] = [...T].sort((a, b) => a[1].f - b[1].f)[0]; this.drop(x0); T.delete(k0); }
        const s = v[0], g0 = s.geometry; let g = merge(p, shadow ? ['position', 'skinIndex', 'skinWeight'] : Object.keys(g0.attributes).filter((a) => !g0.attributes[a].isInstancedBufferAttribute)); if (!shadow && g0.isInstancedBufferGeometry) { const q = new THREE.InstancedBufferGeometry(); q.setIndex(g.index); for (const a in g.attributes) q.setAttribute(a, g.attributes[a]); for (const a in g0.attributes) if (g0.attributes[a].isInstancedBufferAttribute) q.setAttribute(a, g0.attributes[a]); q.instanceCount = g0.instanceCount; g = q; }
        x = new THREE.SkinnedMesh(g, shadow ? (SIDE[k] ??= new THREE.MeshBasicMaterial({ side: +k.slice(1) })) : s.material); x.skeleton = sk; x.bindMode = v[0].bindMode; x.frustumCulled = v[0].frustumCulled; x.matrixAutoUpdate = x.matrixWorldAutoUpdate = false; x.name = shadow ? '影' : '并'; this.group.add(x); T.set(key, x);
      }
      (T.near ??= new Map()).set(base, x); x.userData.kind = shadow ? 'shadow' : 'main'; x.userData.of = shadow ? undefined : v[0]; x.castShadow = shadow; x.receiveShadow = v[0].receiveShadow; x.renderOrder = v[0].renderOrder; x.layers.mask = 1; x.f = this.frame; x.boundingSphere = v[0].boundingSphere; x.matrixWorld.copy(W); x.bindMatrix.copy(v[0].bindMatrix); x.bindMatrixInverse.copy(v[0].bindMatrixInverse); x.visible = true; for (const o of v) this.hide(o);
    }
  }
  lod(o, err) { if (o.userData.lod === false) return; const g = o.geometry, lv = levels(g, 200), i = pick(lv, err); if (i >= 0) this.swap(o, shell(g, lv, i)); }
  /** 很久没用的合并影子与分身还掉显存 */
  sweep() { const old = this.frame - 1800; for (const [k, T] of this.casts) if (T.frame < old) { for (const x of T.values()) this.drop(x); this.casts.delete(k); } for (const [k, S] of this.sets) if (S.frame < old) { for (const kind in KINDS) for (const Y of S[kind]?.b || []) if (Y) { for (const p of Y.px.values()) this.drop(p); for (const g of Y.mg?.values() || []) g.dispose(); } this.sets.delete(k); } }
}
const OID = new WeakMap(); let oidN = 0; const oid = (o) => { let i = OID.get(o); if (!i) OID.set(o, (i = ++oidN)); return i; };
const SIDE = {}, LY = {}, LAYER = (n) => (LY[n] ??= new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: n }, (_, i) => i / (n - 1))), 1));
