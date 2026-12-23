// 后台备片。一部片子有几十个布景和角色，全部备好要好几秒到几十秒；观众只需要等前两幕，其余的一边放一边切成小段做。
// 每个镜头依次经过：
//   ① 建模   取 4 个时间点摆一遍姿势，把用到的角色布景都建出来。大布景的建造函数写成生成器，做一段歇一段
//   ② 编译   把材质（连同影子材质、体积云）交给显卡驱动异步编译；没编译好之前不碰它，所以不会卡
//   ③ 减面   把远处、影子、倒影要用的减面网格算好（passes.js）
//   ④ 上传   顶点、贴图分批送进显存：每批只画一个三角形到一张小纸片上，观众看不见
// 用法：await film.warm({...})（片头 + 前两幕），之后每帧 film.prep.step(毫秒)；要放哪个镜头先问 film.prep.ready(镜头)。
import * as THREE from 'three';
import { Q } from './globals.js';
import { jobs, hop } from './jobs.js';
import { lodPending, lodWork, release, uses } from './passes.js';

const BUILD = 0, COMPILE = 1, WAIT = 2, PLAN = 3, UP = 4, DONE = 5, KS = [0.02, 0.35, 0.7, 0.98], SIDE = { [THREE.FrontSide]: THREE.BackSide, [THREE.BackSide]: THREE.FrontSide, [THREE.DoubleSide]: THREE.DoubleSide };
const drawable = (o) => o.isMesh || o.isPoints || o.isLine || o.isSprite, now = () => performance.now(), breath = (ms = 0) => (document.hidden ? hop() : new Promise((r) => setTimeout(r, ms)));

export class Prep {
  constructor(film) {
    this.film = film; this.st = film.stage; this.r = film.stage.r; this.slow = []; this.seen = new WeakSet(); this.made = new WeakMap(); this.vols = new Set(); this.shots = new Map(); this.at = 0; this.t0 = now();
    const ex = Object.entries(film.extras).map(([id, s]) => Object.assign(s, { id, start: s.start ?? 20000, lines: s.lines || [] })); this.title = ex.find((s) => s.id === 'title');
    this.list = [...film.shots, ...ex.filter((s) => s !== this.title)].map((shot) => this.item(shot)); if (this.title) this.item(this.title);
    /** 省着用（低档和手机）：十来个镜头以外的布景先不建，离开很久的从显存里放掉，快轮到时再建、再送。手机上一个网页占到一点几 GB 就会被系统关掉 */
    this.save = Q.name === 'low' || Q.mobile; this.whole = false; // whole：验收工具要求全片都建好
    this.st.scene.traverse((o) => o.isLight && o.layers.enable(31)); jobs.lazy = true; this.log = { build: [], compile: 0, total: 0 };
  }
  item(shot) { const s = { shot, st: BUILD, k: 0, todo: [], prog: new Set(), ents: new Set(), cost: 0, vol: new Set() }; this.shots.set(shot, s); return s; }
  ready(shot) { const s = this.shots.get(shot); return !s || s.st === DONE; }
  /** 省着用时，这个镜头离得还远，先放着：i 是从正在放的往后数第几个 */
  far(s, i) { return this.save && i > 7 && !this.want?.has(s) && (s.st >= UP || (i > 12 && !this.whole)); }
  /** 接下来两个镜头还没备好：放映的循环要多让出一点时间 */
  get late() { return [1, 2].some((i) => { const s = this.list[this.at + i]; return s && s.st !== DONE; }); }
  get done() { const n = this.list.length; return this.list.every((s, k) => s.st === DONE || this.far(s, (k - this.at + n) % n)); }
  /** 备好了几成（只看给定的几个镜头） */
  part(list = this.list) { let a = 0; for (const s of list) a += s.st === DONE ? 1 : [0.4 * (s.k / this.keys(s).length), 0.45, 0.6, 0.75, 0.85][s.st]; return list.length ? a / list.length : 1; }
  /** 从正在放的镜头往后排，放过的排最后 */
  focus(shot) { const i = this.list.findIndex((s) => s.shot === shot); if (i >= 0) this.at = i; }

  // —— 一步一步来 ————————————————————————————————————————————————
  /** 干活不超过 ms 毫秒（至少做一小件）。没活可干返回 false */
  step(ms = 4) { const end = now() + ms; let any = false; do { const a = now(), w = this.one(end); if (!w) break; any = true; const d = now() - a; if (d > 16 && this.slow.length < 400) this.slow.push([w, Math.round(d)]); } while (now() < end); return any; }
  one(end) {
    if (jobs.n && this.gpuFree()) { jobs.step(); this.fence(); return '烘贴图'; }
    const n = this.list.length;
    for (let i = 0; i < n; i++) { const s = this.list[(this.at + i) % n]; if (s.st === DONE || this.far(s, i)) continue; const w = this.run(s, end); if (w) return w; }
    { const w = this.lod(end, ''); if (w) return w; }
    if (this.save) this.tidy(); return null;
  }
  /** 减面的活派给后台线程；都派完了、只是在等它算，就返回空，先去干别的 */
  lod(end, id) { const n = lodPending(); if (!n) return null; return lodWork(Math.max(1, end - now())) < n || this.lodN !== (this.lodN = n) ? `减面 ${id}` : null; }
  gpuFree() { const gl = this.r.getContext(); if (!this.sync) return true; const s = gl.clientWaitSync(this.sync, 0, 0); if (s === gl.TIMEOUT_EXPIRED && now() - this.syncAt < 500) return false; gl.deleteSync(this.sync); this.sync = null; return true; }
  fence() { const gl = this.r.getContext(); if (this.sync) gl.deleteSync(this.sync); this.sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); this.syncAt = now(); gl.flush(); }
  /** 备料时摆哪几秒：四个固定比例，加上剧本里 prep:[秒…] 点名的（闪回、镜内硬切只露面零点几秒的布景） */
  keys(s) { return (s.keys ??= [...KS.map((k) => k * s.shot.dur), ...(s.shot.prep || [])]); }
  pose(s, k) { this.film.pose(s.shot, this.keys(s)[k]); return !this.film.halted; }
  /** 推进某个镜头一小步；此刻推不动（在等编译、等显卡）返回空 */
  run(s, end) {
    const { film, st, r } = this, a = now(), id = s.shot.id;
    if (s.st === BUILD) {
      film.pool.brake = { end, units: 0 }; let ok; try { ok = this.pose(s, s.k); } finally { film.pool.brake = null; } s.cost += now() - a; if (!ok) return `建模 ${id}`;
      for (const e of film.pool.used) { s.ents.add(e); this.scan(e.root, s); } for (const [v] of st.post.vol?.list || []) s.vol.add(v);
      if (++s.k >= this.keys(s).length) { s.k = 0; s.st = COMPILE; this.log.build.push([id, Math.round(s.cost)]); } return `摆姿势 ${id}`;
    }
    if (s.st === COMPILE) {
      const v = [...s.vol].find((x) => !this.vols.has(x)); if (v) { this.vols.add(v); this.compile(this.quad(st.post.vol.mat(v)), st.post.scene, s); return `编译 体积云 ${v}`; }
      if (!s.todo.length) { s.st = WAIT; s.since = now(); return `编译 ${id}`; }
      do { const [o, m, d] = s.todo.pop(), keep = o.material; try { if (d) { const src = Array.isArray(keep) ? keep[0] : keep; m.side = src.shadowSide ?? SIDE[src.side]; } o.material = m; this.compile(o, st.scene, s); } finally { o.material = keep; } } while (s.todo.length && now() < end); return `编译 ${id}`;
    }
    if (s.st === WAIT) {
      let did = false; for (const p of s.prog) { if (!p.isReady() && now() - s.since < 180000) return did && `取着色程序 ${id}`; p.getUniforms(); p.getAttributes(); s.prog.delete(p); did = true; if (now() > end) return `取着色程序 ${id}`; }
      s.st = PLAN; return `取着色程序 ${id}`;
    }
    if (s.st === PLAN) {
      if (lodPending()) return this.lod(end, id);
      if (s.k >= this.keys(s).length) { s.k = 0; s.st = UP; return `减面 ${id}`; } this.pose(s, s.k); st.commit(); st.plan(); if (!st.passes.starved && !lodPending()) s.k++; return `取舍 ${id}`;
    }
    if (jobs.n || !this.gpuFree()) return null;
    if (this.asleep) { const redo = new Map(); let any = false; for (const e of s.ents) { if (e.woke) continue; this.asleep.delete(e); any = e.woke = true; for (const t of drawn(e.root)) if (this.gone.has(t)) { redo.set(...this.gone.get(t)); this.gone.delete(t); } } for (const [, f] of [...redo].sort((x, y) => x[0] - y[0])) f(); if (redo.size) return `叫醒 ${id}`; }
    this.pose(s, s.k); st.commit(); if (!this.upload()) { if (++s.k >= this.keys(s).length) { this.trial(); s.st = DONE; s.k = 0; } } this.fence(); return `上传 ${id}`;
  }
  /** 这棵树上还没编译过的“材质 × 物件种类” */
  scan(root, s) {
    root.traverse((o) => {
      if (!drawable(o) || !o.geometry) return; const ga = o.geometry.attributes, f = `${!!o.isSkinnedMesh}${!!o.isInstancedMesh}${!!o.instanceColor}${!!o.morphTargetInfluences}${!!ga.color}${!!ga.tangent}${!!ga.uv1}`;
      const add = (m, d) => { if (!m) return; let q = this.made.get(m); if (!q) this.made.set(m, (q = new Map())); const p = q.get(f); if (p) { if (p !== true) for (const x of p) s.prog.add(x); return; } q.set(f, true); s.todo.push([o, m, d]); };
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) add(m); if (o.castShadow) add(o.customDepthMaterial, true);
    });
  }
  quad(m) { const q = this.q ??= new THREE.Mesh(this.st.post.quad.geometry, m); q.material = m; return q; }
  compile(o, scene, s) {
    const one = { traverse: (f) => f(o), traverseVisible() {} }; this.r.compile(one, scene === this.st.scene ? this.st.camera : this.st.post.cam, scene);
    for (const m of [o.material]) for (const p of this.r.properties.get(m).programs?.values() || []) s.prog.add(p);
  }
  /** 观众看不见的小纸片。格式、采样数、深度都和正式的主画面（post.js 的 main）一样：苹果和安卓的显卡是按“材质 × 目标格式”备的，纸片不一样，头一次上屏还得再等一回 */
  paper() { if (!this.back) { const d = new THREE.DepthTexture(64, 32, THREE.UnsignedIntType); d.minFilter = d.magFilter = THREE.NearestFilter; this.back = new THREE.WebGLRenderTarget(64, 32, { type: THREE.HalfFloatType, samples: Q.msaa, depthTexture: d, generateMipmaps: false }); } return this.back; }
  /** 当前姿势里还没进显存的东西送一批上去；都送过了返回 false */
  upload() {
    const { st, r } = this, L = [], undo = []; let bytes = 0; const B = 1 << 31, cam = st.camera;
    st.scene.traverseVisible((o) => {
      if (!drawable(o) || !o.geometry || o.userData.kind || bytes > 2.5e6 || L.length > 50) return; const g = o.geometry, ms = Array.isArray(o.material) ? o.material : [o.material]; if (this.seen.has(g) && ms.every((m) => this.seen.has(m)) && this.seen.has(o)) return;
      if (!this.seen.has(g)) for (const a of [...Object.values(g.attributes), g.index]) { const d = a?.array || a?.data?.array; if (d && !this.seen.has(d)) { this.seen.add(d); bytes += d.byteLength; } }
      if (o.instanceMatrix && !this.seen.has(o)) bytes += o.instanceMatrix.array.byteLength; for (const m of ms) if (!this.seen.has(m)) for (const t of textures(m)) if (!this.seen.has(t)) { this.seen.add(t); if (!t.isRenderTargetTexture) bytes += (t.image?.width || 1) * (t.image?.height || 1) * 4; } this.seen.add(o).add(g); ms.forEach((m) => this.seen.add(m)); L.push(o);
    });
    if (!L.length) return false; const back = this.paper(), old = cam.layers.mask, dr = new Map();
    for (const o of L) { const g = o.geometry; undo.push([o, o.layers.mask, o.frustumCulled, o.count]); o.layers.mask = B; o.frustumCulled = false; if (o.isInstancedMesh) o.count = Math.min(1, o.count); if (!dr.has(g)) { dr.set(g, [g.drawRange.start, g.drawRange.count, g.instanceCount]); g.setDrawRange(g.drawRange.start, 3); if (g.isInstancedBufferGeometry) g.instanceCount = 1; } }
    cam.layers.mask = B; r.shadowMap.autoUpdate = false; const rt = r.getRenderTarget();
    try { r.setRenderTarget(back); r.render(st.scene, cam); } finally { r.setRenderTarget(rt); r.shadowMap.autoUpdate = true; cam.layers.mask = old; for (const [o, m, f, c] of undo) { o.layers.mask = m; o.frustumCulled = f; if (o.isInstancedMesh) o.count = c; } for (const [g, [a, b, c]] of dr) { g.setDrawRange(a, b); if (g.isInstancedBufferGeometry) g.instanceCount = c; } }
    return true;
  }
  /** 照正式放映的取舍画一遍主画面和影子，只是画在小纸片上：减面索引、合成的影子网格也就都进了显存 */
  trial() { const { st, r } = this, P = st.passes, rt = r.getRenderTarget(); P.begin(); try { P.apply('main', st.camera); r.setRenderTarget(this.paper()); r.render(st.scene, st.camera); } finally { P.restore(); P.end(); r.setRenderTarget(rt); } }

  // —— 省显存 ————————————————————————————————————————————————
  /** 前一个镜头到后七个镜头以内用不到的，从显存里放掉。建好的数据还在内存里，回来时重新上传、重新烘就行 */
  tidy() {
    if (now() - (this.tidyAt || 0) < 3000) return; this.tidyAt = now(); this.asleep ??= new Set(); this.gone ??= new WeakMap(); const n = this.list.length, keep = new Set(), geo = new Set(), tex = new Set(); if (this.title) for (const e of this.shots.get(this.title).ents) keep.add(e);
    for (let i = -1; i <= 7; i++) for (const e of this.list[(this.at + i + n) % n].ents) keep.add(e);
    for (const e of keep) { e.root.traverse((o) => o.geometry && geo.add(o.geometry)); for (const t of drawn(e.root)) tex.add(t); }
    let used; for (const e of this.film.pool.live.values()) {
      if (keep.has(e) || this.asleep.has(e)) continue; this.asleep.add(e); e.woke = false; used ??= uses(geo);
      e.root.traverse((o) => { const g = o.geometry; if (!g) return; this.seen.delete(o); if (geo.has(g)) return; for (const a of [...Object.values(g.attributes), g.index]) if (a?.array && !used.has(a)) this.seen.delete(a.array); this.seen.delete(g); release(g, used); });
      for (const t of drawn(e.root)) { if (tex.has(t)) continue; if (!t.isRenderTargetTexture) { this.seen.delete(t); t.dispose(); } else if (t.userData.redo && (t.userData.rt || t.renderTarget)) { this.gone.set(t, [t.userData.seq, t.userData.redo]); (t.userData.rt || t.renderTarget).dispose(); } }
      for (const s of this.list) if (s.st === DONE && s.ents.has(e)) { s.st = UP; s.k = 0; }
    }
  }

  // —— 开场 ————————————————————————————————————————————————————
  /** 片头画面先出来（onTitle）；acts 里的几幕备齐就回来（on 报进度 0..1） */
  async open({ onTitle, on, from, acts, all = false } = {}) {
    const film = this.film, t0 = now(), T = this.title && this.shots.get(this.title), order = [...new Set(film.shots.map((s) => s.act))], k0 = from ? order.indexOf(from.act) : 0, ids = acts || order.slice(k0, k0 + 2); let first = all ? this.list : this.list.filter((s) => ids.includes(s.shot.act)), last = 0, cost = 0;
    if (from) { this.focus(from); first = this.list.slice(this.at, this.at + 6); } this.want = new Set(first); // from：显卡断过，从断开的地方接着看，先备那一段
    const post = { prog: new Set() }; film.stage.post.vol?.targets?.(16, 8); for (const m of [...Object.values(film.stage.post.M), film.stage.post.vol?.mZ, film.stage.post.vol?.mB]) if (m) this.compile(this.quad(m), film.stage.post.scene, post);
    if (T) { while (T.st !== DONE || jobs.n) { if (!(jobs.n && this.gpuFree() ? (jobs.step(), this.fence(), true) : this.run(T, now() + 40))) await breath(4); else if (now() - last > 60) { last = now(); await breath(); } } }
    const t = [...post.prog], c0 = now(); while (t.some((p) => !p.isReady()) && now() - c0 < 30000) await breath(8); for (const p of t) p.getUniforms(); /* 有编不过的，这一步就知道了（见 post.js 的 check） */ const draw = () => { if (!T) return; const a = now(); film.extra('title', (a - this.t0) / 1000, { live: true }); last = now(); cost = last - a; };
    this.t0 = now(); draw(); this.log.title = Math.round(now() - t0); onTitle?.(); on?.(0.02); await breath();
    const slow = !this.save && !this.r.extensions.has('KHR_parallel_shader_compile'), K = slow ? 0.5 : 0.98; while (first.some((s) => s.st !== DONE)) { const w = this.step(document.hidden ? 200 : 24); on?.(0.02 + K * this.part(first)); if (now() - last > Math.max(30, cost * 5)) draw(); await breath(w ? 0 : 4); }
    // 火狐没有“后台编译”，驱动编多久画面就停多久：趁还在片头，把后面的也多备一些，最多再等 40 秒
    if (slow) { const a = now(); while (!this.done && now() - a < 40000) { const w = this.step(document.hidden ? 200 : 24); on?.(Math.min(0.99, 0.52 + 0.47 * Math.max((now() - a) / 40000, this.part()))); if (now() - last > Math.max(30, cost * 5)) draw(); await breath(w ? 0 : 4); } }
    this.want = null; film.T = -1; film.cur = null; this.log.first = Math.round(now() - t0); on?.(1);
    return this;
  }
  /** 全部备齐（验收工具用） */
  async all(on) { this.whole = true; while (!this.done || lodPending() || jobs.n) { const w = this.step(60); on?.(this.part()); await breath(w ? 0 : 4); } return this; }
  /** 把某个镜头立刻备好（跳播到没备好的地方时在黑场里调用） */
  async need(shot) { this.focus(shot); const s = this.shots.get(shot); while (s && s.st !== DONE) { if (!this.step(40)) await breath(4); else await breath(); } }
}
/** 一棵树上用到的全部贴图 */
function drawn(root) { const S = new Set(); root.traverse((o) => { if (o.geometry) for (const m of [o.material].flat()) if (m) for (const t of textures(m)) S.add(t); }); return S; }
/** 材质上绑着的贴图 */
function* textures(m) { for (const k in m) { const v = m[k]; if (v && v.isTexture) yield v; } for (const q of [m.uniforms, m.userData?.u, m.userData?.uniforms]) if (q) for (const k in q) { const v = q[k]?.value; if (v && v.isTexture) yield v; } }
