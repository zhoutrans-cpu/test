// 柔体：Strand 一维链（尾巴、翎子、飘带、丝绦），Cloth 二维网格（披风、战裙、袍摆）。
// 都在世界空间里积分，由导演台步进；目标形状来自角色当前姿态，所以跳转后 0.9 秒预滚就能稳定。
// 积分用“弹簧拉向目标形状 + 位置约束”，子步固定在 1/120 秒左右，刚度怎么调都不会炸。
import * as THREE from 'three';
import { U } from './globals.js';
import { mat } from './mat.js';
import { INDEX } from '../lib/skeleton.js';
import { clamp, lerp, hash } from '../lib/util.js';
import { v3, qt, vset, vsub, vadd, vnorm, vdot, vcross, vmad, vlen, qrot, qmul, qconj, qcopy, qfromTo, D2R } from './ik.js';

const H = 1 / 120, G = 9.8, _p = new THREE.Vector3(), A = v3(), B = v3(), C = v3(), D = v3(), E = v3(), Q = qt();
const F = v3(), Q2 = qt(), smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const steps = (dt) => Math.max(1, Math.min(12, Math.round(dt / H)));
/** 点推出胶囊（只推一次，够用） */
function pushCaps(x, i, caps, pad, fr, xp) {
  for (const c of caps) {
    const ax = c.A[0], ay = c.A[1], az = c.A[2], bx = c.B[0] - ax, by = c.B[1] - ay, bz = c.B[2] - az, px = x[i] - ax, py = x[i + 1] - ay, pz = x[i + 2] - az, l = bx * bx + by * by + bz * bz, t = l > 1e-9 ? Math.max(0, Math.min(1, (px * bx + py * by + pz * bz) / l)) : 0;
    const dx = px - bx * t, dy = py - by * t, dz = pz - bz * t, r = (c.ra + (c.rb - c.ra) * t) * c.k + pad, d2 = dx * dx + dy * dy + dz * dz;
    if (d2 < r * r && d2 > 1e-12) { const d = Math.sqrt(d2), k = (r - d) / d; x[i] += dx * k; x[i + 1] += dy * k; x[i + 2] += dz * k; if (fr) { xp[i] += (x[i] - xp[i]) * fr; xp[i + 1] += (x[i + 1] - xp[i + 1]) * fr; xp[i + 2] += (x[i + 2] - xp[i + 2]) * fr; } }
  }
}
/**
 * 阵风里用的噪声，和 util.js 的 wob() 逐位相同，只是格点值算过就存着。一帧里几千个布点要问风，问来问去就那么十几个格点；
 * 从前每次现算八个正弦，光这一处就占了全片处理器耗时的一半。四个种子各 64 格，按格点号直接对号入座。
 */
const GN = new Int32Array(256).fill(0x7fffffff), GH = new Float64Array(256), grid = (i, s) => { const c = (s - 5) * 64 + (i & 63); if (GN[c] !== i) { GN[c] = i; GH[c] = hash(i + s * 91.7); } return GH[c]; };
const gust = (t, s) => { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return (grid(i, s) * (1 - u) + grid(i + 1, s) * u) * 2 - 1; };
/** 阵风：同一时刻全场一致，随位置略有相位差 */
function windAt(o, x, z, t) { const w = U.uWind.value, g = 0.55 + 0.75 * (0.5 + 0.5 * gust(t * 1.3 - (x * w.x + z * w.z) * 0.35, 5)), k = w.w * 2.6 * g; o[0] = w.x * k + gust(t * 2.1 + z, 6) * 0.35 * w.w; o[1] = w.y * k + gust(t * 1.7 + x, 7) * 0.3 * w.w; o[2] = w.z * k + gust(t * 1.9 + x * 0.7, 8) * 0.35 * w.w; return o; }

class Soft {
  init(actor, d, n) {
    this.a = actor; this.d = d; this.n = n; this.x = new Float64Array(n * 3); this.v = new Float64Array(n * 3); this.xp = new Float64Array(n * 3); this.g = new Float64Array(n * 3); this.g0 = new Float64Array(n * 3); this.gi = new Float64Array(n * 3); this.on = true; this.root = [0, 0, 0]; this.root0 = [0, 0, 0]; this.has = false;
    const skip = d.skip || (d.bones || d.tail ? ['hips', 'spine', 'chest', 'legL', 'legR'] : []); this.caps = d.collide === false ? [] : actor.caps.filter((c) => !skip.some((s) => c.i === INDEX[s]));
  }
  show(v) { this.on = v; if (this.mesh) this.mesh.visible = v; return this; }
  /** 每个子步：把上帧到本帧的目标线性插值，动作快时也不抖 */
  target(k) { const { g, g0, gi } = this; for (let i = 0; i < g.length; i++) gi[i] = g0[i] + (g[i] - g0[i]) * k; return gi; }
  /**
   * 整个人平移的一部分直接带走，否则飞行时飘带全被扯直。带不走的那点相对速度还有个上限（vmax 米/秒）：一帧冲出去十米的瞬移，衣服只觉得是一阵大风，不会被拽成一块板；
   * 往下掉时另有更低的上限（fall），否则一路朝天竖着。上一帧的目标跟着一起挪：剩下的只有人自己动出来的那一点，子步里插值才不会先扯长再弹回来
   */
  carry(dt) {
    const d = this.d, r = this.root, q = this.root0, dx = r[0] - q[0], dy = r[1] - q[1], dz = r[2] - q[2], s = 1 - (d.carry ?? 0.55), sc = Math.sqrt(this.sc || 1), v = Math.hypot(dx, dy, dz) * s / Math.max(dt, 1e-4), vm = (d.vmax ?? 4) * sc, m = s / Math.sqrt(1 + (v / vm) ** 2), vy = -dy * m / Math.max(dt, 1e-4), fm = (d.fall ?? 2) * sc, my = vy > 0 ? m / Math.sqrt(1 + (vy / fm) ** 2) : m;
    if (d.crest) { const w = smoothstep(3, 9, -dy / Math.max(dt, 1e-4)); this.drop = (this.drop || 0) + (w - (this.drop || 0)) * Math.min(1, dt * 9); if (this.drop < 0.01) this.drop = 0; } // 从天上往下掉：人和围巾一起失重，不再往地上垂，顺着他自己的背飘
    const cx = dx * (1 - m), cy = dy * (1 - my), cz = dz * (1 - m), x = this.x, g0 = this.g0; for (let i = 0; i < x.length; i += 3) { x[i] += cx; x[i + 1] += cy; x[i + 2] += cz; g0[i] += cx; g0[i + 1] += cy; g0[i + 2] += cz; } q[0] = r[0]; q[1] = r[1]; q[2] = r[2];
  }
  capScale() { const s = this.a.w.sc; for (const c of this.caps) c.k = s; }
  /** 万一混进一个坏数（NaN）：从目标形状重新来过。不管它的话，这根飘带到镜头换人之前都不会再出现 */
  heal() { const { x, g, g0, root0: r } = this, e = x.length - 1, bad = (n) => n - n !== 0; if (!bad(x[1]) && !bad(x[e]) && !bad(g0[e]) && !bad(r[1])) return; x.set(g); g0.set(g); this.v.fill(0); this.root0 = this.root.slice(); this.tilt = this.loose = this.drop = 0; this.ax = null; }
}

export class Strand extends Soft {
  /**
   * d: { bone:'head', pts:[静止姿态模型坐标的折线] 或 from+dir+len, n:12 节数,
   *      stiff:[根,梢] 弹簧频率 rad/s（尾巴 [26,9]，翎子 [30,5]，飘带 [10,1]）, zeta 阻尼比 .3, gravity 1, drag 随风程度 1/s, carry,
   *      maxBend 相邻两节最多折多少度（数或 [根,梢]；带子默认 30，羽默认 [9,20]，尾巴胡子不限）, dev:[根,梢] 每节最多偏离目标方向多少度（羽默认 [14,100]：根部挺、梢部软，不会绕成圈）,
   *      hang 0..1 目标形状往下垂：根部跟着骨头，往外越来越只认重力（胸前倾、趴下时飘带不会像块板子横着支出去；挂在胸或髋上的带子默认 .85）,
   *      vmax, fall 人动得再快，它感到的相对风速也不超过这么多（米/秒，默认 4；往下掉另算，默认 2）, curl 一小段里最多卷过多少度 [近,远]（带子默认 [70,120]，绕不成圈；0 不管）,
   *      root 头几节钉死在领结上（带子默认 0）, crest 高过肩线就越来越沉，而且最多高出几厘米（0 不管；围巾 3）：甩得再狠也不许竖到头冠后面去, anchor [[骨,权重],…] 根部真正长在哪（领巾的皮上）,
   *      twist 带面沿长度的翻转, ripple 带面上的细浪, slant 梢头斜裁（0 齐头）, cross 带面横向几格,
   *      fair 画出来的线相邻两节最多折多少度（只理画面，不动解算；带、羽默认 12，不足二十节的短带子按节数放宽；管子默认 0 不管，尾巴从来不管）, open 0..1 弧线正冲镜头时在画面上抹开尖角的力度（羽默认 1，其余默认 0；大过 1 就抹得更宽，弯更圆，龙须 1.7）,
   *      face 带面侧对镜头时最多自己扭过来几度（带子默认 25，0 关；近处够宽的带子不扭）,
   *      kind:'tube'|'ribbon'|'feather'|null, r:[根半径,…,梢半径] 米 或 u=>r, width 同理（带/羽）, mat, seg 每节细分, skip:[不碰撞的骨], bones:[要驱动的骨], tail:true 听 w.tail() }
   */
  constructor(actor, d) {
    super(); const J = actor.J, bones = d.bones; let pts = d.pts;
    if (bones) { pts = bones.map((b) => J[b]); const a = pts.at(-1), b = pts.at(-2); pts = [...pts, [a[0] * 2 - b[0], a[1] * 2 - b[1], a[2] * 2 - b[2]]]; }
    else { if (!pts) { const f = d.from || J[d.bone], q = vnorm(v3(), d.dir || [0, -1, 0]), L = d.len ?? 0.5; pts = [0, 1].map((u) => [f[0] + q[0] * L * u, f[1] + q[1] * L * u, f[2] + q[2] * L * u]); } const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), n = d.n ?? 12; pts = Array.from({ length: n }, (_, i) => c.getPointAt(i / (n - 1)).toArray()); }
    this.init(actor, d, pts.length); this.bone = INDEX[d.bone || (bones ? 'hips' : 'head')]; this.pts = pts; this.len = 0; this.seg = []; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); this.seg.push(l); this.len += l; }
    { const rib = d.kind === 'ribbon', fe = d.kind === 'feather', n = pts.length, lim = (q) => (q === undefined || q === null ? null : Float64Array.from({ length: n * 2 }, (_, j) => { const u = Math.max(0, (j >> 1) - 1) / Math.max(1, n - 2), a = (typeof q === 'number' ? q : lerp(q[0], q[1], Math.pow(u, 0.8))) * D2R; return j & 1 ? Math.sin(a) : a < Math.PI ? Math.cos(a) : -2; }));
      this.lb = lim(d.maxBend ?? (rib ? 30 : fe ? [9, 20] : null)); this.ld = lim(d.dev ?? (fe ? [14, 100] : null)); { const cu = d.curl ?? (rib ? [70, 120] : 0), cs = (a) => [Math.cos(a * D2R), Math.sin(a * D2R)]; this.lc = cu ? [cs(cu[0]), cs(cu[1])] : null; this.dh = new Float64Array(n * 3); this.m1 = Math.max(3, Math.round(n * 0.13)); } this.pinned = d.root ?? 0; this.anchor = d.anchor?.map(([b, w]) => [typeof b === 'string' ? INDEX[b] : b, w]); this.hang = d.hang ?? (rib && (d.gravity ?? 1) >= 0.6 && (d.bone === 'chest' || d.bone === 'hips') ? 0.85 : 0); this.xb = new Float64Array(this.x.length); this.phase = (pts[0][0] * 37 + n * 1.7) % 6.283; }
    this.bones = bones?.map((b) => INDEX[b]); if (bones) actor.tailSim = this; this.isTail = d.tail ?? !!bones;
    const [a, b] = d.stiff || (this.isTail ? [26, 9] : [18, 3]); this.w = pts.map((_, i) => lerp(a, b, Math.pow(i / (pts.length - 1), 0.6)));
    if (d.kind !== null && (!bones || d.kind)) this.build(); this.reset();
  }
  reset() { this.sh = null; this.k = 1; if (this.mesh) this.mesh.visible = this.on = true; }
  /** 临时改目标形状：{ lift, curl, side } 角度，叠加弯曲在静止形状上；k 刚度倍率 */
  shape(o, k = 1) { this.sh = o; this.k = k; return this; }
  stiff(k) { this.k = k; return this; }
  /** 当前姿态下的目标折线（世界坐标） */
  follow() {
    const a = this.a, J = a.rest[this.bone], n = this.n, g = this.g, M = a.root.matrixWorld;
    if (this.isTail) {
      const t = this.sh ? { wave: 0, stiff: 1, ...a.tailShape(), ...this.sh } : a.tailShape(); this.ks = t.stiff; vsub(A, this.pts[0], J); let x = A[0], y = A[1], z = A[2]; this.put(0, x, y, z, M);
      for (let i = 1; i < n; i++) { const u = (i - 0.5) / (n - 1), wv = Math.sin(t.t * 2.0 - u * 3.6) * t.wave * u, th = (t.lift + t.curl * Math.pow(u, 1.25) + Math.sin(t.t * 1.37 - u * 3) * t.wave * u * 16) * D2R, ps = (t.side * (0.35 + u) + wv * 34) * D2R, l = this.seg[i - 1], c = Math.cos(ps); x += Math.sin(ps) * l; y += Math.sin(th) * c * l; z -= Math.cos(th) * c * l; this.put(i, x, y, z, M); }
    } else if (this.sh) { // 静止折线逐节附加弯曲
      this.ks = 1; const s = this.sh; vsub(A, this.pts[0], J); let x = A[0], y = A[1], z = A[2]; this.put(0, x, y, z, M);
      for (let i = 1; i < n; i++) { const u = i / (n - 1); vsub(B, this.pts[i], this.pts[i - 1]); const p = ((s.lift || 0) + (s.curl || 0) * u) * D2R, r = (s.side || 0) * u * D2R; vset(C, B[0], B[1] * Math.cos(p) - B[2] * Math.sin(p), B[1] * Math.sin(p) + B[2] * Math.cos(p)); x += C[0] * Math.cos(r) - C[1] * Math.sin(r); y += C[0] * Math.sin(r) + C[1] * Math.cos(r); z += C[2]; this.put(i, x, y, z, M); }
    } else if (this.hang && !(this.drop > 0.97) && this.sink(M)) this.ks = 1; else { this.ks = 1; for (let i = 0; i < n; i++) { vsub(A, this.pts[i], J); this.put(i, A[0], A[1], A[2], M); } }
    this.root[0] = M.elements[12]; this.root[1] = M.elements[13]; this.root[2] = M.elements[14]; this.sc = a.w.sc; this.raw = true; if (this.has && this.bones) this.drive();
    if (this.anchor) { // 领巾是蒙在脖子和胸上的皮，带子只跟胸：低头扑倒时两边会脱开。根部挪到皮上，往外几节慢慢匀过来
      vset(B, 0, 0, 0); for (const [i, w] of this.anchor) { a.skin(A, i, this.pts[0]); vmad(B, B, A, w); } _p.set(B[0], B[1], B[2]).applyMatrix4(M); const dx = _p.x - g[0], dy = _p.y - g[1], dz = _p.z - g[2]; for (let i = 0; i < n; i++) { const w = 1 - smoothstep(0, 0.3, i / (n - 1)); if (w <= 0) break; g[i * 3] += dx * w; g[i * 3 + 1] += dy * w; g[i * 3 + 2] += dz * w; }
    }
  }
  /**
   * 翎子的目标形状先躲开别人：整根从根部往背离对方的那一侧扳，扳到不碰为止。只靠碰撞往外推，细细一根会从对方胸口穿过去再弹出来。
   * 扳多少度是现算的（每格 8 度找最小的那个），再按每秒两百来度追过去，看着像他自己把头偏开
   */
  dodge(ext, dt) {
    const { n } = this, gy = (this.gy ??= new Float64Array(this.g.length)), g = (this.gr ??= new Float64Array(this.g.length)); if (this.raw) { g.set(this.g); this.raw = false; } // 一帧里可能沉降好几十步：每次都从没扳过的样子算起
    const sc = this.sc, R = [g[0], g[1], g[2]], lean = (th, out) => { // 根部挺着，越往外扳得越足
      const c0 = Math.cos(th), s0 = Math.sin(th); out[0] = R[0]; out[1] = R[1]; out[2] = R[2];
      for (let i = 1; i < n; i++) { const j = i * 3, k = smoothstep(-0.05, 0.3, i / (n - 1)), a = th * k, c = k >= 1 ? c0 : Math.cos(a), s = k >= 1 ? s0 : Math.sin(a), dx = g[j] - g[j - 3], dy = g[j + 1] - g[j - 2], dz = g[j + 2] - g[j - 1], q = (F[0] * dx + F[1] * dy + F[2] * dz) * (1 - c); out[j] = out[j - 3] + dx * c + (F[1] * dz - F[2] * dy) * s + F[0] * q; out[j + 1] = out[j - 2] + dy * c + (F[2] * dx - F[0] * dz) * s + F[1] * q; out[j + 2] = out[j - 1] + dz * c + (F[0] * dy - F[1] * dx) * s + F[2] * q; }
    }, deep = (p) => { let m = 0, w = null; for (const c of ext) { const ax = c.A[0], ay = c.A[1], az = c.A[2], bx = c.B[0] - ax, by = c.B[1] - ay, bz = c.B[2] - az, l = bx * bx + by * by + bz * bz; for (let i = 2; i < n; i++) { const px = p[i * 3] - ax, py = p[i * 3 + 1] - ay, pz = p[i * 3 + 2] - az, t = l > 1e-9 ? Math.max(0, Math.min(1, (px * bx + py * by + pz * bz) / l)) : 0, e = c.ra + (c.rb - c.ra) * t + 0.07 * sc - Math.hypot(px - bx * t, py - by * t, pz - bz * t); if (e > m) { m = e; w = c; } } } this.hitCap = w; return m; };
    // 对方就贴在跟前：平时那条大弧转不过弯，会一头扎进人家怀里。离得越近，准它折得越急
    let near = 9; if (ext) for (const c of ext) { const ax = c.A[0], ay = c.A[1], az = c.A[2], bx = c.B[0] - ax, by = c.B[1] - ay, bz = c.B[2] - az, l = bx * bx + by * by + bz * bz, px = R[0] - ax, py = R[1] - ay, pz = R[2] - az, t = l > 1e-9 ? clamp((px * bx + py * by + pz * bz) / l) : 0; near = Math.min(near, Math.hypot(px - bx * t, py - by * t, pz - bz * t) - c.ra - (c.rb - c.ra) * t); }
    const lo = 1 - smoothstep(0.12, 0.7, near / sc); if (this.lb && Math.abs(lo - (this.loose || 0)) > 0.02) { this.loose = lo; this.lb0 ??= this.lb.slice(); for (let i = 0; i < n; i++) { const a = Math.acos(clamp(this.lb0[i * 2], -1, 1)) * (1 + 2.2 * lo * (1 - 0.6 * i / (n - 1))); this.lb[i * 2] = Math.cos(a); this.lb[i * 2 + 1] = Math.sin(a); } }
    let want = 0; if (ext && deep(g) > 0 || this.tilt > 0.01) {
      const c = this.hitCap || this.lastCap; if (c) { this.lastCap = c; let ax = R[0] - (c.A[0] + c.B[0]) / 2, az = R[2] - (c.A[2] + c.B[2]) / 2; const l = Math.hypot(ax, az) || 1; ax /= l; az /= l; if (this.ax) { ax = this.ax[0] += (ax - this.ax[0]) * Math.min(1, dt * 6); az = this.ax[1] += (az - this.ax[1]) * Math.min(1, dt * 6); } else this.ax = [ax, az]; vset(F, az, 0, -ax); vnorm(F, F); } // 先往上、再往背离对方的那边：绕水平轴
      if (ext && deep(g) > 0) for (let i = 1; i <= 18; i++) { want = i * 8 * D2R; lean(want, gy); if (deep(gy) <= 0) break; }
    } else this.ax = null;
    this.tilt = dt > 0 ? (this.tilt || 0) + clamp(want - (this.tilt || 0), -2.6 * dt, 4.2 * dt) : want; if (this.tilt > 0.01) { lean(this.tilt, gy); this.g.set(gy); } else this.g.set(g);
  }
  /** 只避该避的：点名的、自动的（见 actor.js 的 near） */
  others() { const e = this.a.ext; return e?.length ? e.filter((c) => !c.who || c.who.includes(this.d.name)) : null; }
  /** 垂下来的目标形状：根部几节跟骨头走，再往外就把骨头的“上”转回真正的上，只留朝向 */
  sink(M) {
    const a = this.a, R = a.rot[this.bone], e = M.elements, g = this.g, n = this.n, fe = this.kind === 'feather'; vset(B, e[1], e[5], e[9]); vnorm(B, B); qrot(C, R, [0, 1, 0]); const k = this.hang * (1 - (this.drop || 0)) * smoothstep(-0.95, -0.35, vdot(C, B)); if (k <= 0) return false; // 头朝下时不硬掰，免得忽左忽右
    const sd = this.bone === INDEX.head ? 0 : (1 - smoothstep(0.1, 0.85, vdot(C, B))) * 0.9; qrot(E, R, [Math.sign(this.pts[n - 1][0]) || 1, 0, 0]); // 人趴平了：往自己那一侧滑下去，正下方是他自己的背
    qfromTo(Q, C, B); qmul(Q2, Q, R); vsub(A, this.pts[0], a.rest[this.bone]); qrot(A, R, A); vadd(A, A, a.pos[this.bone]);
    for (let i = 0; i < n; i++) {
      if (i) { vsub(D, this.pts[i], this.pts[i - 1]); const l = vlen(D), w = k * smoothstep(0, fe ? 0.22 : 0.4, i / (n - 1)); qrot(C, R, D); qrot(F, Q2, D); if (sd) vmad(F, F, E, l * sd); for (let q = 0; q < 3; q++) C[q] += (F[q] - C[q]) * w; const m = l / (vlen(C) || 1); vmad(A, A, C, m); }
      _p.set(A[0], A[1], A[2]).applyMatrix4(M); g[i * 3] = _p.x; g[i * 3 + 1] = _p.y; g[i * 3 + 2] = _p.z;
    } return true;
  }
  /** 第 i 节（i-1→i）的方向收进以 (px,py,pz) 为轴的锥里；L 是预先算好的 [cos,sin,…] */
  cone(o, px, py, pz, L, i) {
    const cs = L[i * 2]; if (cs < -1) return; const c = o[0] * px + o[1] * py + o[2] * pz; if (c >= cs) return; let qx = o[0] - px * c, qy = o[1] - py * c, qz = o[2] - pz * c; const l = Math.sqrt(qx * qx + qy * qy + qz * qz); if (l < 1e-6) return; const s = L[i * 2 + 1] / l; o[0] = px * cs + qx * s; o[1] = py * cs + qy * s; o[2] = pz * cs + qz * s;
  }
  put(i, x, y, z, M) { const a = this.a, p = a.pos[this.bone]; vset(D, x, y, z); qrot(D, a.rot[this.bone], D); _p.set(D[0] + p[0], D[1] + p[1], D[2] + p[2]).applyMatrix4(M); const g = this.g; g[i * 3] = _p.x; g[i * 3 + 1] = _p.y; g[i * 3 + 2] = _p.z; }
  simReset() { this.follow(); this.sv = null; if (this.kind === 'feather') { this.tilt = 0; this.ax = null; const e = this.others(); if (e) { this.dodge(e, 0); this.sunk = true; } } this.x.set(this.g); this.g0.set(this.g); this.v.fill(0); this.root0 = this.root.slice(); this.has = true; for (let i = 0; i < 4; i++) this.simStep(1 / 30); if (!this.on && this.bones) this.drive(); } // 藏起来的尾巴不步进，骨头也得写一次：不然头一帧连着尾根的皮会被扯出几十米
  simStep(dt) {
    if (!this.on) { this.g0.set(this.g); return; } this.heal(); const { x, v, xp, n, d, seg } = this, m = steps(dt), h = dt / m, t0 = U.uTime.value, z = d.zeta ?? (this.isTail ? 0.5 : 0.4), gr = (d.gravity ?? (this.isTail ? 0.25 : 1)) * G, drag = d.drag ?? (this.isTail ? 0.6 : 2.2), sc = this.sc, k = this.k * (this.ks ?? 1);
    this.capScale(); this.carry(dt); const W = windAt(E, x[0], x[2], t0), fl = this.a.floorY + 0.01, { lb, ld } = this, ext = this.others(), { lc, dh, m1, pinned } = this, m2 = m1 * 2, fr = 1 - (this.drop || 0), gv = gr * (0.1 + 0.9 * fr), cr = (d.crest ?? 0) * gr * fr, yN = d.crest ? this.neckY() : 0, ax = this.axis, an = d.crest ? smoothstep(-0.65, -0.15, ax[1]) : 0;
    if (this.kind === 'feather') { if (this.sunk) this.sunk = false; else if (ext || this.tilt > 0.01 || this.loose > 0) this.dodge(ext, dt); }
    for (let s = 1; s <= m; s++) {
      const g = this.target(s / m); xp.set(x); for (let j = 0; j < pinned * 3 + 3; j++) x[j] = g[j];
      for (let i = pinned + 1; i < n; i++) { const j = i * 3, w = this.w[i] * k, w2 = w * w, c = 2 * z * w, u = i / (n - 1), fl2 = 1 + 0.5 * Math.sin(t0 * 7 + s * h * 7 - i * 0.9) * (d.flutter ?? (this.isTail ? 0 : 0.5)); // 飘带沿长度的小波浪
        for (let q = 0; q < 3; q++) { let a = (g[j + q] - x[j + q]) * w2 - v[j + q] * c + (W[q] * fl2 - v[j + q]) * drag * u; if (q === 1) { a -= gv; if (cr) a -= cr * smoothstep(-0.02, 0.16 * sc, x[j + 1] - yN); } v[j + q] = (v[j + q] + a * h) / (1 + c * h * 0.5); x[j + q] += v[j + q] * h; } }
      const L = (i) => seg[i] * sc;
      for (let it = 0; it < 3; it++) for (let i = 0; i < n - 1; i++) { const a = i * 3, b = a + 3; let dx = x[b] - x[a], dy = x[b + 1] - x[a + 1], dz = x[b + 2] - x[a + 2]; const l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, e = (l - L(i)) / l, wa = i ? 0.42 : 0, wb = i ? 0.58 : 1; x[a] += dx * e * wa; x[a + 1] += dy * e * wa; x[a + 2] += dz * e * wa; x[b] -= dx * e * wb; x[b + 1] -= dy * e * wb; x[b + 2] -= dz * e * wb; }
      for (let i = 0; i < n - 2; i++) { const a = i * 3, b = a + 6; const dx = x[b] - x[a], dy = x[b + 1] - x[a + 1], dz = x[b + 2] - x[a + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, mn = (L(i) + L(i + 1)) * (d.bend ?? 0.94); if (l < mn) { const e = (mn - l) / l * 0.5; x[b] += dx * e; x[b + 1] += dy * e; x[b + 2] += dz * e; } } // 防止折成死角
      if (cr) { const top = yN + 0.04 * sc, q = Math.min(1, h * 26 * fr); for (let j = pinned * 3 + 4; j < n * 3; j += 3) if (x[j] > top) x[j] -= (x[j] - top) * q; }
      if (an > 0) { const top = ax[0] * ax[3] + ax[1] * ax[4] + ax[2] * ax[5] + 0.07 * sc, q = Math.min(1, h * 30) * an; for (let j = pinned * 3 + 3; j < n * 3; j += 3) { const e = (x[j] * ax[0] + x[j + 1] * ax[1] + x[j + 2] * ax[2] - top) * q; if (e > 0) { x[j] -= ax[0] * e; x[j + 1] -= ax[1] * e; x[j + 2] -= ax[2] * e; } } } // 横着飞、猛地直起身：顺着脊梁也不许越过领口窜到冠上去。倒挂时不管，那是该往头那边垂的
      for (let i = Math.max(2, pinned + 1); i < n; i++) { pushCaps(x, i * 3, this.caps, d.pad ?? 0.012, 0, xp); if (ext) pushCaps(x, i * 3, ext, 0.02, 0, xp); if (x[i * 3 + 1] < fl) x[i * 3 + 1] = fl; }
      const soft = lb || ld; if (soft) this.xb.set(x);
      for (let i = 1; i < n; i++) { const a = i * 3 - 3, b = a + 3, dx = x[b] - x[a], dy = x[b + 1] - x[a + 1], dz = x[b + 2] - x[a + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, e = L(i - 1);
        if (!lb && !ld) { x[b] = x[a] + dx / l * e; x[b + 1] = x[a + 1] + dy / l * e; x[b + 2] = x[a + 2] + dz / l * e; continue; }
        const o = C; o[0] = dx / l; o[1] = dy / l; o[2] = dz / l; if (ld) { const tx = g[b] - g[a], ty = g[b + 1] - g[a + 1], tz = g[b + 2] - g[a + 2], q = 1 / (Math.sqrt(tx * tx + ty * ty + tz * tz) || 1e-6); this.cone(o, tx * q, ty * q, tz * q, ld, i); }
        if (lb && i > 1) this.cone(o, D[0], D[1], D[2], lb, i);
        if (lc) { const p = i * 3; if (i > m1 + 4) { const q = p - m1 * 3; this.cone(o, dh[q], dh[q + 1], dh[q + 2], lc[0], 0); } if (i > m2 + 4) { const q = p - m2 * 3; this.cone(o, dh[q], dh[q + 1], dh[q + 2], lc[1], 0); } dh[p] = o[0]; dh[p + 1] = o[1]; dh[p + 2] = o[2]; } // 每节都合规、一节节往同一边弯，照样卷得成环：再管住隔几节的总弯角
        x[b] = x[a] + o[0] * e; x[b + 1] = x[a + 1] + o[1] * e; x[b + 2] = x[a + 2] + o[2] * e; D[0] = o[0]; D[1] = o[1]; D[2] = o[2]; } // 顺着链子收角度：折不出直角，也绕不成圈
      if (!soft) { for (let i = 0; i < x.length; i++) v[i] = clamp((x[i] - xp[i]) / h, -40, 40); continue; }
      for (let j = 0; j < x.length; j += 3) { // 收角度、定长只许拦住速度，不许凭空加速度：不然梢头会被越甩越高，静止的围巾自己翻上天
        const b = this.xb; let vv = 0, dd = 0; for (let q = j; q < j + 3; q++) { const w = (b[q] - xp[q]) / h, e = (x[q] - b[q]) / h; v[q] = w; vv += w * e; dd += e * e; }
        const f = vv < 0 ? Math.min(1, -vv / (dd || 1)) : 0; for (let q = j; q < j + 3; q++) v[q] = clamp(v[q] + (x[q] - b[q]) / h * f, -40, 40); }
    }
    this.g0.set(this.g); if (this.bones) this.drive(); if (this.mesh) { this.dt = dt; this.skin(); }
  }
  /** 肩线的高度（世界）；顺手记下脊梁朝哪（axis：方向、领口的位置） */
  neckY() { const a = this.a, p = a.pos[INDEX.neck], M = a.root.matrixWorld, o = (this.axis ??= [0, 1, 0, 0, 0, 0]); qrot(A, a.rot[INDEX.chest], [0, 1, 0]); _p.set(A[0], A[1], A[2]).transformDirection(M); o[0] = _p.x; o[1] = _p.y; o[2] = _p.z; _p.set(p[0], p[1], p[2]).applyMatrix4(M); o[3] = _p.x; o[4] = _p.y; o[5] = _p.z; return _p.y; }
  /** 把链条写回骨骼（蒙皮的尾巴） */
  drive() {
    const a = this.a, inv = this.inv ??= new THREE.Matrix4(); inv.copy(a.root.matrixWorld).invert(); const x = this.x, P = (i, o) => { _p.set(x[i * 3], x[i * 3 + 1], x[i * 3 + 2]).applyMatrix4(inv); return vset(o, _p.x, _p.y, _p.z); }; let par = a.rot[this.bone];
    P(0, A); for (let i = 0; i < this.bones.length; i++) { const b = this.bones[i]; P(i + 1, B); vsub(C, B, A); vnorm(C, C); vsub(D, this.pts[i + 1], this.pts[i]); vnorm(D, D); qrot(D, par, D); qfromTo(Q, D, C); qmul(a.rot[b], Q, par); vset(a.pos[b], A[0], A[1], A[2]); a.writeBone(b); par = a.rot[b]; vset(A, B[0], B[1], B[2]); }
    a.tex.needsUpdate = true;
  }
  build() {
    const d = this.d, kind = this.kind = d.kind || 'tube', sub = d.seg ?? 3, M = this.M = (this.n - 1) * sub + 1, K = this.K = kind === 'tube' ? (d.sides ?? 8) + 1 : kind === 'ribbon' ? (d.cross ?? 3) : 5, nv = M * K, f = (r, def) => (u) => { const q = r ?? def; if (typeof q === 'function') return q(u); if (typeof q === 'number') return q; const y = u * (q.length - 1), i = Math.min(q.length - 2, Math.floor(y)); return lerp(q[i], q[i + 1], y - i); };
    this.R = f(d.r, kind === 'tube' ? [0.02, 0.008] : [0.002, 0.001]); this.Wd = f(d.width, kind === 'feather' ? (u) => 0.03 * Math.sin(Math.PI * Math.min(1, 0.12 + u * 0.88)) : [0.05, 0.05]);
    { const soft = kind !== 'tube'; this.fair = this.isTail ? 0 : (d.fair ?? (soft ? 12 * Math.max(1, 20 / (this.n - 1)) : 0)) * D2R; this.open = this.isTail ? 0 : d.open ?? (kind === 'feather' ? 1 : 0); this.face = kind === 'ribbon' ? (d.face ?? 25) * D2R : 0; }
    const g = this.geo = new THREE.BufferGeometry(), pos = new THREE.BufferAttribute(new Float32Array(nv * 3), 3), nor = new THREE.BufferAttribute(new Float32Array(nv * 3), 3), uv = new Float32Array(nv * 2), rest = new Float32Array(nv * 3), idx = []; pos.usage = nor.usage = THREE.DynamicDrawUsage;
    for (let i = 0; i < M; i++) for (let j = 0; j < K; j++) { const k = i * K + j, u = i / (M - 1), a = j / (K - 1), an = a * Math.PI * 2, r = this.R(u); uv[k * 2] = a; uv[k * 2 + 1] = u; if (kind === 'tube') { rest[k * 3] = Math.cos(an) * r; rest[k * 3 + 1] = u * this.len; rest[k * 3 + 2] = Math.sin(an) * r; } else { rest[k * 3] = (a - 0.5) * 2 * this.Wd(u); rest[k * 3 + 1] = u * this.len; } if (i < M - 1 && j < K - 1) idx.push(k, k + K, k + 1, k + 1, k + K, k + K + 1); } // 绕向必须与 skin() 写的法线同侧：反了的话双面材质会把法线翻进里侧，整条被轮廓光点白
    g.setAttribute('position', pos); g.setAttribute('normal', nor); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('rest', new THREE.BufferAttribute(rest, 3)); g.setIndex(idx); g.userData.grid = { u: K, v: M, su: 0, sv: sub, cell: this.len / (this.n - 1) };
    const m = this.mesh = new THREE.Mesh(g, d.mat || mat({ color: d.color ?? 0xb0342a, roughness: 0.7, rest: true, side: kind === 'tube' ? THREE.FrontSide : THREE.DoubleSide }));
    m.matrixAutoUpdate = false; m.matrixWorldAutoUpdate = false; m.frustumCulled = false; m.castShadow = d.cast ?? true; m.receiveShadow = true; m.name = d.name; m.userData.host = this.a; m.userData.r = this.len / 2; m.userData.thin = 2 * Math.max(...[0.1, 0.3, 0.5, 0.7].map((u) => (kind === 'tube' ? this.R(u) : this.Wd(u))));
  }
  /**
   * 蒙皮前把线理顺：x 是解算出来的，返回的这份只拿去画，解算和碰撞都不受影响。
   * ① 相邻两节折过 fair 的地方往两头匀，折不出死角；
   * ② 弧线正冲着镜头（或正背着）时，三维里再圆的弯投到画面上也是个尖角，翎子、龙须看着像打了死折：把那几节在画面平面里匀开，远近不动。
   */
  line(cam, dt = 0) {
    const { x, n, fair, open } = this; if (!fair && !open) return x; const y = (this.y ??= new Float64Array(x.length)); y.set(x);
    if (fair) for (let it = 0, bad = true; it < 14 && bad; it++) { bad = false; for (let o = 0; o < 2; o++) for (let i = 1 + o; i < n - 1; i += 2) {
      const j = i * 3, ax = y[j] - y[j - 3], ay = y[j + 1] - y[j - 2], az = y[j + 2] - y[j - 1], bx = y[j + 3] - y[j], by = y[j + 4] - y[j + 1], bz = y[j + 5] - y[j + 2], a = Math.acos(clamp((ax * bx + ay * by + az * bz) / (Math.sqrt((ax * ax + ay * ay + az * az) * (bx * bx + by * by + bz * bz)) || 1e-9), -1, 1));
      if (a > fair) { const k = 0.45 * (1 - fair / a); y[j] += (bx - ax) * k; y[j + 1] += (by - ay) * k; y[j + 2] += (bz - az) * k; if (a > fair * 1.05) bad = true; }
    } }
    if (open && cam) {
      const w = (this.lw ??= new Float64Array(n)), q = (this.lq ??= new Float64Array(n)), e = cam.matrixWorld.elements, r = Math.max(1, Math.round(n * 0.12 * Math.max(1, open))), vw = (this.lv ??= new Float64Array(n * 3)); let any = 0;
      for (let i = 0; i < n; i++) { const j = i * 3, a = Math.max(0, i - 1) * 3, b = Math.min(n - 1, i + 1) * 3; let vx = y[j] - e[12], vy = y[j + 1] - e[13], vz = y[j + 2] - e[14]; const l = Math.hypot(vx, vy, vz) || 1; vx /= l; vy /= l; vz /= l; vw[j] = vx; vw[j + 1] = vy; vw[j + 2] = vz; const tx = y[b] - y[a], ty = y[b + 1] - y[a + 1], tz = y[b + 2] - y[a + 2], c = Math.abs(tx * vx + ty * vy + tz * vz) / (Math.hypot(tx, ty, tz) || 1); q[i] = smoothstep(0.6, 0.95, c); any = Math.max(any, q[i]); } // c 近 1：这一节正对着镜头
      if (this.kind === 'feather') { // 翎子的弧几乎正背着镜头：升到顶又贴着原路折回来，抹圆了也还是一道死褶。把它往已经偏过去的那一侧撑开，成一道拱；没有折回来的不动
        const k = Math.round(n * 0.35) * 3, m = (n - 1) * 3, h = (n - 1 - Math.round(n * 0.25)) * 3, vx = vw[0], vy = vw[1], vz = vw[2], pr = (o, a, b) => { o[0] = y[b] - y[a]; o[1] = y[b + 1] - y[a + 1]; o[2] = y[b + 2] - y[a + 2]; const q = o[0] * vx + o[1] * vy + o[2] * vz; o[0] -= vx * q; o[1] -= vy * q; o[2] -= vz * q; return o; };
        pr(A, 0, k); pr(B, h, m); const la = vlen(A), lb = vlen(B), back = la > 1e-6 && lb > 1e-6 ? -vdot(A, B) / (la * lb) : 0, g = smoothstep(-0.1, 0.45, back) * smoothstep(0.02, 0.12, la / (this.len * this.sc)) * open;
        if (la > 1e-6) {
          vnorm(A, A); const sx = A[1] * vz - A[2] * vy, sy = A[2] * vx - A[0] * vz, sz = A[0] * vy - A[1] * vx, L = this.len * this.sc; pr(D, 0, m); const T = (D[0] * sx + D[1] * sy + D[2] * sz) / L;
          this.spread(g * L * 0.36 * (T / Math.sqrt(T * T + 0.0025)) * (1 - smoothstep(0.05, 0.5, Math.abs(T))), vx, vy, vz, dt); const f = this.sp; if (Math.abs(f) > 1e-5) for (let i = 1; i < n; i++) { const j = i * 3, q = f * Math.pow(i / (n - 1), 1.5); y[j] += sx * q; y[j + 1] += sy * q; y[j + 2] += sz * q; }
        }
      }
      if (any > 0) {
        for (let i = 0; i < n; i++) { let s = 0; for (let k = -r; k <= r; k++) s += q[clamp(i + k, 0, n - 1)]; w[i] = 0.5 * Math.min(1, open) * Math.min(1, s / (r + 1)) * smoothstep(0, 0.16, i / (n - 1)); }
        const N = Math.round((n * 0.11 * Math.max(1, open)) ** 2 * 1.4) + 3; for (let it = 0; it < N; it++) for (let o = 0; o < 2; o++) for (let i = 1 + o; i < n - 1; i += 2) { const k = w[i]; if (k <= 0) continue; const j = i * 3, dx = (y[j - 3] + y[j + 3]) / 2 - y[j], dy = (y[j - 2] + y[j + 4]) / 2 - y[j + 1], dz = (y[j - 1] + y[j + 5]) / 2 - y[j + 2], m = dx * vw[j] + dy * vw[j + 1] + dz * vw[j + 2]; y[j] += (dx - vw[j] * m) * k; y[j + 1] += (dy - vw[j + 1] * m) * k; y[j + 2] += (dz - vw[j + 2] * m) * k; }
      }
    } return y;
  }
  /** 翎子撑开多少慢慢追过去：头一甩，拱要从这一侧换到那一侧，看着是翎子荡过去，不是一格跳过去。机位硬切、刚露面时直接到位 */
  spread(f, vx, vy, vz, dt) { const o = this.sv; if (!o || o[0] * vx + o[1] * vy + o[2] * vz < 0.94) this.sp = f; else if (dt > 0) { const e = (f - this.sp) * Math.min(1, dt * 9), c = this.len * this.sc * 3 * dt; this.sp += clamp(e, -c, c); } if (dt > 0 || !o) this.sv = [vx, vy, vz]; }
  skin() {
    const cam = this.a.stage?.camera, x = this.line(cam, this.dt), ce = cam?.matrixWorld.elements, px1 = cam ? 291 * cam.projectionMatrix.elements[5] : 0; // px1：按画面高 582 算，一米外的一米是多少像素
    const { n, M, K, kind } = this, P = this.geo.attributes.position.array, Nn = this.geo.attributes.normal.array, sc = this.sc, sub = (M - 1) / (n - 1), a = this.a;
    // 起始侧向：跟着骨头，之后沿链平行移动，带子不会乱拧
    const rb = kind === 'ribbon', T = U.uTime.value, tw = rb ? this.d.twist ?? 0.3 : 0, rp = rb ? this.d.ripple ?? 0.12 : 0, sl = rb ? this.d.slant ?? 0 : 0, ph = this.phase, wk = this.len * sc * 9; // 细浪约每七十厘米一个来回
    qrot(A, a.rot[this.bone], this.d.sideDir || [1, 0, 0]); _p.set(A[0], A[1], A[2]).transformDirection(a.root.matrixWorld); let sx = _p.x, sy = _p.y, sz = _p.z; const c = [0, 0, 0], tg = [0, 0, 0];
    for (let i = 0; i < M; i++) {
      const f = i / sub, s = Math.min(n - 2, Math.floor(f)), t = f - s, a0 = Math.max(0, s - 1) * 3, a1 = s * 3, a2 = a1 + 3, a3 = Math.min(n - 1, s + 2) * 3, t2 = t * t, t3 = t2 * t, w0 = -0.5 * t3 + t2 - 0.5 * t, w1 = 1.5 * t3 - 2.5 * t2 + 1, w2 = -1.5 * t3 + 2 * t2 + 0.5 * t, w3 = 0.5 * t3 - 0.5 * t2, e0 = -1.5 * t2 + 2 * t - 0.5, e1 = 4.5 * t2 - 5 * t, e2 = -4.5 * t2 + 4 * t + 0.5, e3 = 1.5 * t2 - t;
      for (let q = 0; q < 3; q++) { c[q] = x[a0 + q] * w0 + x[a1 + q] * w1 + x[a2 + q] * w2 + x[a3 + q] * w3; tg[q] = x[a0 + q] * e0 + x[a1 + q] * e1 + x[a2 + q] * e2 + x[a3 + q] * e3; } vnorm(tg, tg);
      const dd = sx * tg[0] + sy * tg[1] + sz * tg[2]; sx -= tg[0] * dd; sy -= tg[1] * dd; sz -= tg[2] * dd; const l = Math.hypot(sx, sy, sz) || 1; sx /= l; sy /= l; sz /= l; let bx = tg[1] * sz - tg[2] * sy, by = tg[2] * sx - tg[0] * sz, bz = tg[0] * sy - tg[1] * sx, ox = sx, oy = sy, oz = sz; const u = i / (M - 1), r = this.R(u) * sc, wd = this.Wd(u) * sc;
      // 带面自己会翻：沿长度慢慢拧过去再拧回来，近处才看得出是绸子，不是一块板。拧的只是画出来的面，不影响下一格的平行移动
      if (tw) { const an = tw * (Math.sin(u * 5.1 + ph - T * 0.9) * Math.pow(u, 0.7) + 0.4 * Math.sin(u * 11 + ph * 2 - T * 2.3) * u), cs = Math.cos(an), sn = Math.sin(an); ox = sx * cs + bx * sn; oy = sy * cs + by * sn; oz = sz * cs + bz * sn; bx = bx * cs - sx * sn; by = by * cs - sy * sn; bz = bz * cs - sz * sn; }
      let gx = 0, gy = 0, gz = 0; // 带子侧对着镜头会薄成一条断断续续的渣：先把带面往镜头这边扭一点，还不够两个多像素宽就在画面平面里撑到够
      if (this.face && px1) {
        let vx = c[0] - ce[12], vy = c[1] - ce[13], vz = c[2] - ce[14]; const L = Math.hypot(vx, vy, vz) || 1, pm = px1 / L, r0 = (ox * vx + oy * vy + oz * vz) / L, q0 = (bx * vx + by * vy + bz * vz) / L, m0 = Math.hypot(r0, q0), W = 2 * wd * pm;
        if (m0 > 0.05) {
          let s0 = q0 / m0, s1 = Math.abs(s0); const an = -Math.sign(r0) * this.face * (s0 / Math.sqrt(s0 * s0 + 0.004)) * (1 - smoothstep(0.1, 1, s1)) * (1 - smoothstep(7, 16, W * s1)) * smoothstep(0.05, 0.3, m0) * smoothstep(0, 0.1, u);
          if (an) { const cs = Math.cos(an), sn = Math.sin(an), X = ox, Y = oy, Z = oz; ox = X * cs + bx * sn; oy = Y * cs + by * sn; oz = Z * cs + bz * sn; bx = bx * cs - X * sn; by = by * cs - Y * sn; bz = bz * cs - Z * sn; }
          const r2 = (ox * vx + oy * vy + oz * vz) / L, q2 = (bx * vx + by * vy + bz * vz) / L, g = (1.3 / pm - wd * Math.abs(q2) / m0) * smoothstep(0.05, 0.3, m0); if (g > 0) { const s = (q2 < 0 ? -1 : 1) * g / m0; gx = (ox * q2 - bx * r2) * s; gy = (oy * q2 - by * r2) * s; gz = (oz * q2 - bz * r2) * s; }
        }
      }
      const cut = sl ? sl * wd * smoothstep(0.86, 1, u) : 0;
      for (let j = 0; j < K; j++) {
        const k = (i * K + j) * 3; let ca, sa, na, nb, nt = 0;
        if (kind === 'tube') { const an = (j / (K - 1)) * Math.PI * 2, end = i === 0 || i === M - 1 ? 0.15 : 1; na = Math.cos(an); nb = -Math.sin(an); ca = na * r * end; sa = nb * r * end; }
        else { const q = (j / (K - 1)) * 2 - 1; ca = q * wd; sa = kind === 'feather' ? (1 - Math.abs(q)) * wd * 0.7 : (1 - q * q) * wd * 0.12; na = q * (kind === 'feather' ? 0.6 : 0.24); nb = 1; const e = Math.hypot(na, nb); na /= e; nb /= e; if (rp) { const w0 = u * wk - T * 6.5 + ph + q * 0.7, A0 = rp * wd * (0.35 + 0.65 * Math.abs(q)) * Math.min(1, u * 2.5); sa += A0 * Math.sin(w0); nt = -A0 * Math.cos(w0) * 9 * nb; } }
        const al = cut * (kind === 'tube' ? 0 : (j / (K - 1)) * 2 - 1);
        const ga = gx || gy || gz ? (j / (K - 1)) * 2 - 1 : 0; P[k] = c[0] + ox * ca + bx * sa + tg[0] * al + gx * ga; P[k + 1] = c[1] + oy * ca + by * sa + tg[1] * al + gy * ga; P[k + 2] = c[2] + oz * ca + bz * sa + tg[2] * al + gz * ga; Nn[k] = ox * na + bx * nb + tg[0] * nt; Nn[k + 1] = oy * na + by * nb + tg[1] * nt; Nn[k + 2] = oz * na + bz * nb + tg[2] * nt;
      }
    }
    this.geo.attributes.position.needsUpdate = true; this.geo.attributes.normal.needsUpdate = true;
  }
  /** 第 u 处的世界坐标（镜头/特效用） */
  at(u, out = new THREE.Vector3()) { const f = clamp(u) * (this.n - 1), i = Math.min(this.n - 2, Math.floor(f)), t = f - i, x = this.x, a = i * 3; return out.set(lerp(x[a], x[a + 3], t), lerp(x[a + 1], x[a + 4], t), lerp(x[a + 2], x[a + 5], t)); }
}

export class Cloth extends Soft {
  /**
   * d: { nu, nv 网格点数, at:(u,v)=>[x,y,z] 静止姿态模型坐标（u 横向 0..1，v 从挂点到下摆 0..1）, bone:'chest' 或 (u,v)=>名字|[[名字,权重],…],
   *      pin:(u,v)=>0..1（默认 v==0 固定）, wrap:true 围成一圈, hold:[上,下] 跟随姿态的弹簧频率 rad/s（披风 [8,0]，战裙 [16,3]）,
   *      gravity 1, drag 2.5 随风, pad 与身体的间隙 .015, sub 渲染细分 3, iter 4, stretch .9 抗拉, vmax, fall 同上,
   *      dev:[上,下] 每一节最多偏离目标方向多少度（裙片掀得再高也贴着大腿那一侧；不写不管）, long 1.05 最多拉长几成（写了 dev 才管）, skip:[不碰撞的骨], mat, carry }
   */
  constructor(actor, d) {
    super(); const nu = this.nu = d.nu ?? 13, nv = this.nv = d.nv ?? 14, wrap = this.wrap = !!d.wrap; this.init(actor, d, nu * nv);
    this.pts = []; this.pin = new Float32Array(nu * nv); this.bw = []; this.w = new Float32Array(nu * nv); const [h0, h1] = d.hold || [8, 0];
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const u = i / (wrap ? nu : nu - 1), v = j / (nv - 1), k = j * nu + i; this.pts.push(d.at(u, v)); this.pin[k] = d.pin ? d.pin(u, v) : j === 0 ? 1 : 0; const b = typeof d.bone === 'function' ? d.bone(u, v) : d.bone || 'chest', l = typeof b === 'string' ? [[b, 1]] : b, s = l.reduce((a, q) => a + q[1], 0); this.bw.push(l.map(([q, w]) => [INDEX[q], w / s])); this.w[k] = lerp(h0, h1, Math.pow(v, 0.5)); }
    const con = []; const id = (i, j) => j * nu + (wrap ? (i + nu) % nu : i), add = (a, b, k) => con.push([a, b, Math.hypot(this.pts[a][0] - this.pts[b][0], this.pts[a][1] - this.pts[b][1], this.pts[a][2] - this.pts[b][2]), k]); const imax = wrap ? nu : nu - 1, st = d.stretch ?? 0.9;
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { if (j < nv - 1) add(id(i, j), id(i, j + 1), st); if (i < imax) add(id(i, j), id(i + 1, j), st); if (i < imax && j < nv - 1) { add(id(i, j), id(i + 1, j + 1), d.shear ?? 0.35); add(id(i + 1, j), id(i, j + 1), d.shear ?? 0.35); } if (j < nv - 2) add(id(i, j), id(i, j + 2), d.bend ?? 0.12); if (i < imax - (wrap ? 0 : 1)) add(id(i, j), id(i + 2, j), d.bend ?? 0.12); }
    this.ci = new Uint16Array(con.flatMap((c) => [c[0] * 3, c[1] * 3])); this.cl = new Float32Array(con.map((c) => c[2])); this.ck = new Float32Array(con.map((c) => c[3]));
    this.cw = Float64Array.from({ length: con.length * 3 }, (_, i) => { const c = con[(i / 3) | 0], a = 1 - this.pin[c[0]], b = 1 - this.pin[c[1]]; return [a, b, a + b][i % 3]; }); // 每条线两头各能动几成、合计几成：钉子不会变，先配好
    if (d.dev) { const [a, b] = d.dev; this.ld = Float64Array.from({ length: nv * 2 }, (_, j) => { const q = lerp(a, b, (j >> 1) / (nv - 1)) * D2R; return j & 1 ? Math.sin(q) : Math.cos(q); }); this.ll = Float32Array.from({ length: nu * nv }, (_, k) => (k < nu ? 0 : Math.hypot(...[0, 1, 2].map((q) => this.pts[k][q] - this.pts[k - nu][q])))); } this.build(); this.reset();
  }
  reset() { this.k = 1; this.mesh.visible = this.on = true; }
  /** 临时改听话程度（倍率）：大风大浪时调小，定格亮相时调大 */
  stiff(k) { this.k = k; return this; }
  follow() {
    const a = this.a, M = a.root.matrixWorld, g = this.g;
    for (let k = 0; k < this.n; k++) { let x = 0, y = 0, z = 0; for (const [i, w] of this.bw[k]) { a.skin(A, i, this.pts[k]); x += A[0] * w; y += A[1] * w; z += A[2] * w; } _p.set(x, y, z).applyMatrix4(M); g[k * 3] = _p.x; g[k * 3 + 1] = _p.y; g[k * 3 + 2] = _p.z; }
    this.root[0] = M.elements[12]; this.root[1] = M.elements[13]; this.root[2] = M.elements[14]; this.sc = a.w.sc;
  }
  simReset() {
    this.cn = null; // 上一段戏留下的法线不能带进来，否则同一时刻跳播与连播的衣摆不一样
    this.follow(); const x = this.x, fl = this.a.floorY + 0.012, h = this.a.pos[INDEX.hips]; x.set(this.g); this.g0.set(this.g); this.v.fill(0); this.root0 = this.root.slice(); this.has = true;
    // 坐下、跪下时下摆会落在地面以下：先沿离开身体的方向摊到地上，再开始模拟，免得从肚子里穿出来
    _p.set(h[0], h[1], h[2]).applyMatrix4(this.a.root.matrixWorld); const cx = _p.x, cz = _p.z; for (let i = 0; i < x.length; i += 3) if (x[i + 1] < fl) { const e = fl - x[i + 1], dx = x[i] - cx, dz = x[i + 2] - cz, l = Math.hypot(dx, dz) || 1; x[i] += dx / l * e; x[i + 2] += dz / l * e; x[i + 1] = fl; }
    for (let i = 0; i < 6; i++) this.simStep(1 / 30);
  }
  simStep(dt) {
    if (!this.on) { this.g0.set(this.g); return; } this.heal(); const { x, v, xp, n, d, ci, cl, ck, cw, pin } = this, m = steps(dt), h = dt / m, t0 = U.uTime.value, gr = (d.gravity ?? 1) * G, drag = d.drag ?? 2.5, sc = this.sc, it = d.iter ?? 4, fl = this.a.floorY + 0.012, nu = this.nu;
    this.capScale(); this.carry(dt); const nrm = this.wn ??= new Float32Array(n); 
    // 迎风面才受风：用上一帧的面法线估一次
    { const w = U.uWind.value, N0 = this.cn; if (N0) for (let k = 0; k < n; k++) nrm[k] = 0.35 + 0.65 * Math.abs(N0[k * 3] * w.x + N0[k * 3 + 1] * w.y + N0[k * 3 + 2] * w.z); else nrm.fill(1); }
    const W = [0, 0, 0];
    for (let s = 1; s <= m; s++) {
      const g = this.target(s / m); xp.set(x);
      for (let k = 0; k < n; k++) { const j = k * 3, p = pin[k]; if (p >= 1) { x[j] = g[j]; x[j + 1] = g[j + 1]; x[j + 2] = g[j + 2]; continue; } if (k % 3 === 0) windAt(W, x[j], x[j + 2] + x[j + 1], t0 + s * h);
        const w = this.w[k] * this.k, w2 = w * w, c = 0.7 * w; for (let q = 0; q < 3; q++) { let a = (g[j + q] - x[j + q]) * w2 + (W[q] - v[j + q]) * drag * nrm[k]; if (q === 1) a -= gr; v[j + q] = (v[j + q] + a * h) / (1 + c * h); x[j + q] += v[j + q] * h; if (p > 0) x[j + q] += (g[j + q] - x[j + q]) * p; } }
      for (let q = 0; q < it; q++) for (let e = 0; e < cl.length; e++) { const ws = cw[e * 3 + 2]; if (ws <= 0) continue; const a = ci[e * 2], b = ci[e * 2 + 1], wa = cw[e * 3], wb = cw[e * 3 + 1], dx = x[b] - x[a], dy = x[b + 1] - x[a + 1], dz = x[b + 2] - x[a + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, df = (l - cl[e] * sc) / l * ck[e] / ws, ka = df * wa, kb = df * wb; x[a] += dx * ka; x[a + 1] += dy * ka; x[a + 2] += dz * ka; x[b] -= dx * kb; x[b + 1] -= dy * kb; x[b + 2] -= dz * kb; }
      if (this.caps.length) for (let k = nu; k < n; k++) if (pin[k] < 1) pushCaps(x, k * 3, this.caps, (d.pad ?? 0.015) * sc, 0.35, xp);
      if (this.ld) this.tame(g);
      for (let k = 0; k < n; k++) { const j = k * 3; if (x[j + 1] < fl) { x[j + 1] = fl; xp[j] += (x[j] - xp[j]) * 0.6; xp[j + 2] += (x[j + 2] - xp[j + 2]) * 0.6; } for (let q = 0; q < 3; q++) v[j + q] = clamp((x[j + q] - xp[j + q]) / h, -30, 30) * 0.999; }
    }
    this.g0.set(this.g); if (!this.wait) this.skin(); // wait：外面还有一道工序要改布点（见 after），改完再出布面，省得白算一遍
  }
  /** 给这块布的每一步后面再接一道工序 f(dt)：改完布点才出布面。可以一层套一层，布面只在最外层出一次 */
  after(f) { const s0 = this.simStep; this.simStep = function (dt) { const w = this.wait; this.wait = true; s0.call(this, dt); if (this.on) f.call(this, dt); this.wait = w; if (this.on && !w) this.skin(); }; return this; }
  /** 一列一列从腰往下收：每节的长短、每节偏离目标方向的角度都有上限。目标贴着大腿，所以风再大裙摆也只是扬起来，不会平着戳出去 */
  tame(g) {
    const { x, xp, nu, nv, ld, ll, sc, d } = this, mx = d.long ?? 1.05;
    for (let i = 0; i < nu; i++) { let ox = 0, oy = 0, oz = 0; for (let j = 1; j < nv; j++) {
      const b = (j * nu + i) * 3, a = b - nu * 3; let tx = g[b] - g[a], ty = g[b + 1] - g[a + 1], tz = g[b + 2] - g[a + 2]; const tl = Math.hypot(tx, ty, tz) || 1e-6; tx /= tl; ty /= tl; tz /= tl;
      let dx = x[b] - x[a], dy = x[b + 1] - x[a + 1], dz = x[b + 2] - x[a + 2]; const l = Math.hypot(dx, dy, dz) || 1e-6, L = Math.min(l, Math.max(tl, ll[b / 3] * sc) * mx); dx /= l; dy /= l; dz /= l; const c = dx * tx + dy * ty + dz * tz, C0 = ld[j * 2];
      if (c < C0) { let qx = dx - tx * c, qy = dy - ty * c, qz = dz - tz * c; const s = ld[j * 2 + 1] / (Math.hypot(qx, qy, qz) || 1e-6); dx = tx * C0 + qx * s; dy = ty * C0 + qy * s; dz = tz * C0 + qz * s; } else if (l <= L) continue;
      const nx = x[a] + dx * L, ny = x[a + 1] + dy * L, nz = x[a + 2] + dz * L; xp[b] += (nx - x[b]) * 0.7; xp[b + 1] += (ny - x[b + 1]) * 0.7; xp[b + 2] += (nz - x[b + 2]) * 0.7; x[b] = nx; x[b + 1] = ny; x[b + 2] = nz; // 收回来的这一下大半不算速度，不然会弹
    } }
  }
  build() {
    const { nu, nv, wrap, d } = this, sub = this.sub = d.sub ?? 3, MU = this.MU = (wrap ? nu : nu - 1) * sub + 1, MV = this.MV = (nv - 1) * sub + 1, n = MU * MV, g = this.geo = new THREE.BufferGeometry(), uv = new Float32Array(n * 2), rest = new Float32Array(n * 3), idx = [];
    let W = 0, L = 0; for (let i = 1; i < nu; i++) W += Math.hypot(...[0, 1, 2].map((q) => this.pts[(nv - 1) * nu + i][q] - this.pts[(nv - 1) * nu + i - 1][q])); const mid = nu >> 1; for (let j = 1; j < nv; j++) L += Math.hypot(...[0, 1, 2].map((q) => this.pts[j * nu + mid][q] - this.pts[(j - 1) * nu + mid][q])); this.size = [W, L];
    for (let j = 0; j < MV; j++) for (let i = 0; i < MU; i++) { const k = j * MU + i, u = i / (MU - 1), v = j / (MV - 1); uv[k * 2] = u; uv[k * 2 + 1] = v; rest[k * 3] = (u - 0.5) * W; rest[k * 3 + 1] = -v * L; if (i < MU - 1 && j < MV - 1) idx.push(k, k + MU, k + 1, k + 1, k + MU, k + MU + 1); }
    const P = new THREE.BufferAttribute(new Float32Array(n * 3), 3), Nn = new THREE.BufferAttribute(new Float32Array(n * 3), 3); P.usage = Nn.usage = THREE.DynamicDrawUsage; g.setAttribute('position', P); g.setAttribute('normal', Nn); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('rest', new THREE.BufferAttribute(rest, 3)); g.setIndex(idx); g.userData.grid = { u: MU, v: MV, su: sub, sv: sub, cell: Math.max(W / (wrap ? nu : nu - 1), L / (nv - 1)) }; // 远处隔行取点，见 passes.js
    // 两个方向的 Catmull-Rom 权重预先算好
    const wt = (M, cnt, wr) => { const I = new Uint16Array(M * 4), K = new Float32Array(M * 4); for (let i = 0; i < M; i++) { const f = i / sub, s = Math.min(cnt - (wr ? 1 : 2), Math.floor(f)), t = f - s, t2 = t * t, t3 = t2 * t, w = [-0.5 * t3 + t2 - 0.5 * t, 1.5 * t3 - 2.5 * t2 + 1, -1.5 * t3 + 2 * t2 + 0.5 * t, 0.5 * t3 - 0.5 * t2]; for (let q = 0; q < 4; q++) { const c = s - 1 + q; I[i * 4 + q] = wr ? (c + cnt * 2) % cnt : clamp(c, 0, cnt - 1); K[i * 4 + q] = w[q]; } } return { I, K }; };
    this.wu = wt(MU, nu, wrap); this.wv = wt(MV, nv, false); this.tmp = new Float32Array(MU * nv * 3);
    const m = this.mesh = new THREE.Mesh(g, d.mat || mat({ color: d.color ?? 0x9a2418, roughness: 0.75, rest: true, side: THREE.DoubleSide })); m.matrixAutoUpdate = false; m.matrixWorldAutoUpdate = false; m.frustumCulled = false; m.castShadow = d.cast ?? true; m.receiveShadow = true; m.name = d.name; m.userData.host = this.a; m.userData.r = Math.hypot(W, L) / 2;
  }
  skin() {
    const { x, nu, nv, MU, MV, tmp, wu, wv } = this, P = this.geo.attributes.position.array, Nn = this.geo.attributes.normal.array;
    for (let j = 0; j < nv; j++) for (let i = 0; i < MU; i++) { const o = (j * MU + i) * 3, q = i * 4; let a = 0, b = 0, c = 0; for (let k = 0; k < 4; k++) { const s = (j * nu + wu.I[q + k]) * 3, w = wu.K[q + k]; a += x[s] * w; b += x[s + 1] * w; c += x[s + 2] * w; } tmp[o] = a; tmp[o + 1] = b; tmp[o + 2] = c; }
    for (let j = 0; j < MV; j++) { const q = j * 4, a = wv.I[q] * MU, b = wv.I[q + 1] * MU, c = wv.I[q + 2] * MU, d = wv.I[q + 3] * MU, wa = wv.K[q], wb = wv.K[q + 1], wc = wv.K[q + 2], wd = wv.K[q + 3]; for (let i = 0; i < MU * 3; i++) P[j * MU * 3 + i] = tmp[a * 3 + i] * wa + tmp[b * 3 + i] * wb + tmp[c * 3 + i] * wc + tmp[d * 3 + i] * wd; }
    const wr = this.wrap; for (let j = 0; j < MV; j++) for (let i = 0; i < MU; i++) {
      const il = i > 0 ? i - 1 : wr ? MU - 2 : 0, ir = i < MU - 1 ? i + 1 : wr ? 1 : MU - 1, l = (j * MU + il) * 3, r = (j * MU + ir) * 3, u = (Math.max(0, j - 1) * MU + i) * 3, w = (Math.min(MV - 1, j + 1) * MU + i) * 3, ax = P[r] - P[l], ay = P[r + 1] - P[l + 1], az = P[r + 2] - P[l + 2], bx = P[w] - P[u], by = P[w + 1] - P[u + 1], bz = P[w + 2] - P[u + 2];
      let nx = by * az - bz * ay, ny = bz * ax - bx * az, nz = bx * ay - by * ax; const q = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1), k = (j * MU + i) * 3; Nn[k] = nx * q; Nn[k + 1] = ny * q; Nn[k + 2] = nz * q;
    }
    const cn = this.cn ??= new Float32Array(this.n * 3), s = this.sub; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = (j * s * MU + i * s) * 3, b = (j * nu + i) * 3; cn[b] = Nn[a]; cn[b + 1] = Nn[a + 1]; cn[b + 2] = Nn[a + 2]; }
    this.geo.attributes.position.needsUpdate = true; this.geo.attributes.normal.needsUpdate = true;
  }
}
