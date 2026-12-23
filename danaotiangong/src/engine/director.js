// 导演台：时间轴 + 镜头上下文 c。每个镜头是 run(t, u, c)：t 为镜头内秒数，u 为 0..1；同样的 t 必须得到同样的画面。
import * as THREE from 'three';
import { U, Q } from './globals.js';
import { Pool, HALT } from './registry.js';
import { Prep } from './prep.js';
import { V, clamp, smooth, wob2, hit, polar } from '../lib/util.js';

const v3 = (p) => (p && p.isVector3 ? p : p && p.isObject3D ? p.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(...p));

/** 口型表：字母 → [张, 圆, 扁]。a 大张 o 圆 u 撮 i 扁 e 半开 m 闭 f 咬唇 s 齿缝 c 舌抵 . 停 */
const VIS = { a: [1, 0, 0.1], o: [0.62, 0.6, 0], u: [0.26, 0.95, 0], i: [0.3, 0, 0.8], e: [0.55, 0.08, 0.3], m: [0, 0.18, 0], f: [0.1, 0, 0.2], s: [0.2, 0.05, 0.5], c: [0.38, 0, 0.15], '.': [0, 0, 0] };
/** 说话时头动得多不多 */
const NOD = { 玉帝: 0, 如来: 0, 旁白: 0, 二郎神: 0.45, 太上老君: 0.9, 太白金星: 0.9, 小猴: 1.25, 哪吒: 1.2, 龙王: 0.8 };
export class Ctx {
  constructor(film) { this.film = film; this.stage = film.stage; this.pool = film.pool; this.THREE = THREE; }
  begin(shot, t, T) { this.shot = shot; this.t = t; this.dur = shot.dur; this.u = clamp(t / shot.dur); this.T = T; }

  // —— 实体
  /** 布景：显示并套用它自带的光色方案。opts 交给布景的 set(opts)。 */
  set(name, opts, { look = true } = {}) { const e = this.pool.get('set', name); if (look && e.look) this.stage.applyLook(e.look); e.set?.(opts || {}, this); return e; }
  /** 角色。同名多个实例用 key 区分：c.actor('xiaohou', 2) */
  actor(name, key = '') { return this.pool.get('actor', name, key); }
  /** 特效/道具。opts.key 区分同类多个；其余参数交给 set(opts)。 */
  fx(name, opts = {}) { const e = this.pool.get('fx', name, opts.key ?? ''); e.set?.(opts, this); return e; }

  // —— 台词（时间表见 src/script.js；配音实测后 at/dur 会变，动作请以它们为准，不要写死秒数）
  /** 本镜第 i 句台词 { at, dur, end, who, text }；没有这一句时给一个落在镜头中段的替身，实验台里也不会报错 */
  line(i) { const l = this.shot.lines?.[i], at = l?.at ?? this.dur * 0.5, dur = l?.dur ?? 1; return { at, dur, end: at + dur, who: l?.who || '', text: l?.text || '' }; }
  /** 某人此刻嘴张多大 0..1（来自配音包络）。who 用剧本里的名字，如 '悟空' */
  mouth(who) {
    for (const l of this.shot.lines || []) if (l.who === who && this.t >= l.at && this.t < l.at + l.dur) {
      const e = l.env, x = this.t - l.at; if (!e) return 0.55 * Math.abs(Math.sin(x * 11)) * smooth(x / 0.08) * smooth((l.dur - x) / 0.1);
      const f = x * 25, i = Math.floor(f), a = +e[Math.min(i, e.length - 1)] / 9, b = +e[Math.min(i + 1, e.length - 1)] / 9; return a + (b - a) * (f - i);
    } return 0;
  }
  /** 某人此刻的口型 [张, 圆, 扁]，没在说话返回 null。配音带着逐音素口型（每秒 25 帧一个字母）时按元音走，没有就只按响度张合 */
  viseme(who) {
    for (const l of this.shot.lines || []) if (l.who === who && this.t >= l.at - 0.04 && this.t < l.at + l.dur) {
      const m = this.mouth(who), v = l.vis; if (!v) return [m, 0, 0]; const f = (this.t - l.at + 0.045) * 25, o = [0, 0, 0]; let sum = 0; // 嘴总比声音早一点点
      for (let i = Math.floor(f) - 1; i <= Math.floor(f) + 2; i++) { const w = Math.max(0, 1.5 - Math.abs(i + 0.5 - f)), p = VIS[v[i]] || VIS['.']; sum += w; for (let q = 0; q < 3; q++) o[q] += p[q] * w; }
      const loud = 0.35 + 0.65 * m; return [(o[0] / sum) * loud, o[1] / sum, o[2] / sum];
    } return null;
  }
  /** 某人这句话的重音 -1..1：响度的快包络减慢包络，重读的字冒尖。dx 往前看多少秒。没有台词时为 0 */
  stress(who, dx = 0) {
    for (const l of this.shot.lines || []) if (l.who === who && this.t > l.at - 0.35 && this.t < l.at + l.dur + 0.4) {
      const e = l.env, x = this.t + dx - l.at; if (!e) return 0.5 * Math.sin(x * 11) * smooth(x / 0.15) * smooth((l.dur - x) / 0.2);
      let a = 0, aw = 0, b = 0, bw = 0; const f = x * 25, i0 = Math.round(f); for (let i = i0 - 16; i <= i0 + 16; i++) { const v = i < 0 || i >= e.length ? 0 : +e[i] / 9, d = (i - f) / 25, p = Math.exp(-(d * d) / 0.0098), q = Math.exp(-(d * d) / 0.18); a += v * p; aw += p; b += v * q; bw += q; }
      return clamp((a / aw - b / bw) * 2.6, -1, 1);
    } return 0;
  }
  /**
   * 让角色说话：口型跟配音走。k 嘴张的幅度。
   * 重读的字头会微微一点、眉毛早一拍先动，说话时头有极轻的摆：nod 是这部分的强弱（1 平常，0 只动嘴）。不写就按人来：玉帝、如来纹丝不动，二郎神收着，小猴活泼。
   */
  say(w, who, k = 0.8, nod = NOD[who] ?? 1) {
    const v = this.viseme(who); this._say = v ? this.mouth(who) : 0; if (v) { if (w.lips) w.lips(v[0] * k, v[1] * k, v[2]); else w.expr?.({ open: v[0] * k }); }
    if (nod && w.accent) { const d = this.stress(who, 0.03), b = this.stress(who, 0.14); if (d || b) { const g = clamp(Math.abs(d) * 2.5); w.accent(d * nod, b * nod, wob2(this.t * 0.9, who.length + 11) * g * nod); } }
    return w;
  }

  /**
   * 借别的镜头的一格（闪回、对叠用）：把那个镜头在它自己第 t 秒的样子整个搬来。之后直接 return，别再动机位和光。
   *   import A1 from './act1.js';   if (t > 2.9 && t < 3.3) return c.peek(A1['1-1'], '1-1', 3.4 + t - 2.9);
   * 还要在 script.js 里给本镜写 { prep: [那几秒] }，开演前才会把要用到的布景备好。
   */
  peek(run, id, t) {
    const s = this.film.shots.find((x) => x.id === id), k = [this.shot, this.t, this.dur, this.u, this.T]; if (!s) return this;
    this.begin(s, t, s.start + t); U.uTime.value = this.T;
    try { (run.run || run).call(run, t, this.u, this); } finally { [this.shot, this.t, this.dur, this.u, this.T] = k; } return this;
  }

  // —— 摄影机
  cam(pos, look, fov = 35, roll = 0) { const s = this.stage; s.camPos.copy(v3(pos)); s.camLook.copy(v3(look)); s.fov = fov; s.roll = roll; return this; }
  /** 用现成机位（布景返回的 cams、复用机位）：{ p:[x,y,z], l:[看向], fov, roll }。给两个机位和进度 k 就从 A 推到 B */
  view(a, b, k = 0) { const A = v3(a.p), L = v3(a.l), m = b && k ? k : 0, f = a.fov ?? 35, r = a.roll ?? 0; if (!m) return this.cam(A, L, f, r); return this.cam(A.clone().lerp(v3(b.p), m), L.clone().lerp(v3(b.l), m), f + ((b.fov ?? f) - f) * m, r + ((b.roll ?? 0) - r) * m); }
  /** 围绕 center 的球坐标机位：az 方位角(0=正前方 +z)、el 仰角，弧度 */
  orbit(center, r, az, el, fov = 35, roll = 0) { const c = v3(center); return this.cam(V(c.x + Math.sin(az) * Math.cos(el) * r, c.y + Math.sin(el) * r, c.z + Math.cos(az) * Math.cos(el) * r), c, fov, roll); }
  /** 手持/漂浮：k≈0.02 很稳的呼吸感，0.15 明显手持 */
  hand(k = 0.03, speed = 0.5) { const t = this.T * speed; this.stage.jit.add(V(wob2(t, 1) * k, wob2(t, 2) * k * 0.8, wob2(t, 3) * k * 0.5)); this.stage.jitR += wob2(t, 4) * k * 0.05; return this; }
  /** 冲击抖动：k≈0.1 轻，0.5 重 */
  shake(k) { if (k > 0.0005) { const t = this.T * 17; this.stage.jit.add(V(wob2(t, 5) * k, wob2(t, 6) * k, wob2(t, 7) * k * 0.4)); this.stage.jitR += wob2(t, 8) * k * 0.09; } return this; }
  clip(near, far) { this.stage.clip = [near, far]; return this; }
  up(v) { this.stage.camUp.copy(v3(v)); return this; }
  /** 对焦：target 为世界点或距离；aperture 0 关，0.3 浅，1 很浅 */
  focus(target, aperture = 0.5, near = 1) { this.stage.focusAt = typeof target === 'number' ? target : v3(target).clone(); this.stage.post.p.aperture = aperture; this.stage.post.p.near = near; return this; }

  // —— 光色
  look(look, k = 1) { this.stage.applyLook(look, k); return this; }
  key(o) { return this.look({ key: o }); }
  fill(o) { return this.look({ fill: o }); }
  hemi(o) { return this.look({ hemi: o }); }
  env(id, k, rot) { return this.look({ env: { id, k, rot } }); }
  fog(o) { return this.look({ fog: o }); }
  rim(o) { return this.look({ rim: o }); }
  /** 四盏无影点光源 i=0..3；int 约等于坎德拉，1 米处亮度 = int */
  light(i, pos, color = 0xffffff, int = 10, dist = 0) { const p = this.stage.pts[i]; p.position.copy(v3(pos)); p.color.set(color); p.intensity = Math.max(0, int); p.distance = dist; return this; }
  /** 阴影覆盖范围：以 center 为中心、半径 r 米。主体特写用小半径，阴影才清晰 */
  shadow(center, r = 6) { this.stage.sh.c.copy(v3(center)); this.stage.sh.r = r; return this; }
  wind(x, y, z, k = 1) { U.uWind.value.set(x, y, z, k); return this; }

  // —— 后期
  post(o, k = 1) { this.stage.postSet(o, k); return this; }
  flash(k, col) { const p = this.stage.post.p; if (k > p.flash) { p.flash = k; if (col) p.flashCol = col; } return this; }
  /** 在镜头第 a 秒闪一下 */
  bang(a, k = 1, decay = 5, col) { return this.flash(hit(this.t, a, decay) * k, col); }
  fade(k, col) { const p = this.stage.post.p; p.fade = Math.max(p.fade, clamp(k)); if (col) p.fadeCol = col; return this; }
  fadeIn(d = 0.8, col) { return this.fade(1 - smooth(this.t / d), col); }
  fadeOut(d = 0.8, col) { return this.fade(smooth((this.t - (this.dur - d)) / d), col); }
  rays(pos, k = 0.6, col, len = 0.85, thr = 0.8) { const p = this.stage.post.p; p.rays = k; p.raysPos = v3(pos).clone(); if (col) p.raysCol = col; p.raysLen = len; p.raysThr = thr; return this; }
  /** 平面镜反射：镜面高度 y；地面/水面材质的 surf 里要写 s.emit += mirror(wp, n, 模糊) * 强度 */
  mirror(y = 0, k = 1) { this.stage.mir = { y, k }; return this; }
  /** 体积云/雾（见 volume.js 的预设名） */
  vol(name, o = {}) { this.stage.post.vol?.use(name, o); return this; }
}

const ROLL = 60; // 放映时换镜头，预滚最多花几毫秒
const SETTLE = 80; // 放映时镜头中途换人，原地沉降一格里最多花几毫秒（全部人合计，每人至少四步）

export class Film {
  /** shots: [{ id, act, dur, run, lines, ... }]，start 由这里累加 */
  constructor(stage, shots, extras = {}) {
    this.extras = extras; this.stage = stage; this.pool = new Pool(stage); this.c = new Ctx(this); this.T = -1; this.errors = {}; this.framing = null; // framing(shot, t) → 取景窗 { x, y, k }，竖屏导出时才有
    let s = 0; this.shots = shots.map((x) => { const o = { lines: [], ...x, start: s }; s += o.dur; return o; }); this.total = s; this.cur = null;
  }
  at(T) { const a = this.shots; let lo = 0, hi = a.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; a[m].start <= T ? (lo = m) : (hi = m - 1); } return a[lo]; }
  /** 只算状态，不渲染 */
  pose(shot, t) {
    const T = shot.start + t; U.uTime.value = T; this.stage.reset(); this.stage.win = this.framing ? this.framing(shot, t) : null; this.stage.post.vol?.reset(); this.pool.begin(); this.c.begin(shot, t, T);
    this.halted = false;
    try { shot.run(t, clamp(t / shot.dur), this.c); } catch (e) { if (e === HALT) { this.halted = true; return; } if (!this.errors[shot.id]) { this.errors[shot.id] = e; console.error(`[镜头 ${shot.id} @${t.toFixed(2)}] ${e.stack || e}`); } }
    for (const e of this.pool.used) e.commit?.(t, this.c);
  }
  /** 柔体步进。镜头中途才露面的、一帧之内瞬移的（镜内硬切、闪回），先重置再原地沉降一会儿，胡子披风不会从僵直开始甩 */
  sim(dt, reset, most = 1) {
    const live = most < 1, t0 = live ? performance.now() : 0, f = (this.simNo = (this.simNo || 0) + 1), h = dt || 1 / 30, cut = (this.cutNow = this.camCut(h));
    for (const e of this.pool.used) {
      if (!e.simStep) continue; e.near?.(this.pool.used); const fresh = reset || e._simNo !== f - 1; if (fresh && e.jp) e.jp.s = null;
      if (e.jumped?.(h, cut) || fresh) { e.simReset?.(); if (!reset) for (let i = 0; i < 22 && !(live && i > 3 && performance.now() - t0 > SETTLE); i++) e.simStep(1 / 30); } if (dt > 0) e.simStep(Math.min(dt, most)); e._simNo = f;
    }
  }
  /** 镜头是不是恰在这一帧硬切的：视向或机位忽然大跳，而上一帧还稳 */
  camCut(dt) {
    const { camPos: p, camLook: l } = this.stage, L = (this.cam0 ??= { p: V(0, 0, 0), d: V(0, 0, 1), s: null }), d = l.clone().sub(p), r = Math.max(0.5, d.length()); d.normalize();
    const m = (Math.acos(clamp(d.dot(L.d), -1, 1)) + p.distanceTo(L.p) / r) / dt, cut = L.s !== null && m > 6 && m > L.s * 4 + 2; L.p.copy(p); L.d.copy(d); L.s = m; return cut;
  }
  /** 按影片绝对时间显示 */
  show(T, o) { T = clamp(T, 0, this.total - 1e-3); const shot = this.at(T); this.frame(shot, T - shot.start, o); this.T = T; return shot; }
  /** 显示正片之外的镜头（片头页背景、片尾页背景） */
  extra(id, t, o) { const s = this.extras[id]; if (s) { s.start ??= 20000; this.frame(s, t, o); this.T = -1; } return s; }
  /**
   * live：真的在放（ui.js、备片时的片头）。机器再慢也要往前走：
   *   两帧隔到一秒以内都当作连着的，不重新预滚——不然预滚自己就把下一帧拖过了时限，这一镜从头到尾都在预滚；
   *   换镜头时预滚也有时限，算不动就少滚几步、每步跨大一点，免得画面冻住、声音照走。
   * 截图工具不传 live，同样的时刻永远是同样的画面。
   */
  frame(shot, t, { render = true, out = null, live = false } = {}) {
    const dt = shot === this.cur ? t - this.ct : -1, cont = dt >= 0 && dt < (live ? 1 : 0.12); this.rolled = !cont;
    if (!cont) {
      // 换镜头或跳转：从约 1 秒前预滚，让布料、尾巴、飘带自然跟上（此时 t 会是负数，镜头函数要能容忍）
      const n = Math.ceil((shot.preroll ?? 0.9) * 30), a = performance.now(); let i = n, s = 1;
      while (i > 0) {
        const first = i === n; this.pose(shot, t - i / 30); this.stage.commit();
        if (first && ![...this.pool.used].some((e) => e.simStep)) break;
        this.sim(first ? 0 : 1 / 30, first);
        if (first && live) { const k = Math.max(4, Math.floor((ROLL * 5) / (performance.now() - a))); if (k < n - 1) { s = Math.min(3, (n - 1) / k); i = k * s + s; } } // 头一步里柔体各自沉降了四到六步，拿它估一步多久
        i -= s;
      }
      this.stage.post.hasPrev = false;
    }
    this.pose(shot, t); this.stage.commit(); this.sim(cont ? dt : 1 / 30, false, live ? 0.1 : 1);
    if (this.cutNow) this.stage.post.hasPrev = false; // 镜内换机位的头一格不带运动模糊：后期自己那套只看对焦点，两个近景对切时会漏
    this.cur = shot; this.ct = t;
    if (render) { this.stage.r.info.reset(); this.stage.render(out); }
  }
  lineAt(T) { const s = this.at(T), t = T - s.start; for (const l of s.lines) if (t >= l.at && t < l.at + l.dur) return l; return null; }
  /**
   * 开场准备（正片用，截图工具不走这里）。细节在 prep.js：
   *   const p = film.warm({ onTitle, onReady, on })  片头画面一出来就回调 onTitle；前两幕备齐回调 onReady，这时就可以开演；
   * 其余的由播放循环每帧调用 film.prep.step(毫秒) 接着备。返回的 Promise 在前两幕备齐时完成。
   */
  warm(o = {}) { this.prep ??= new Prep(this); return this.prep.open(o); }
}
export { THREE, V, polar, Q };
