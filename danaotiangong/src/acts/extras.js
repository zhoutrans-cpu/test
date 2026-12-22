// 片头页与片尾页的三维画面：两张“活的海报”。
//   片头　银河是一棵树，满树的灯，每盏灯照着一户人家；近处一座小青山，山尖上并肩坐着两个背影，头顶悬着他们自己那一颗橘红的小太阳
//   片尾　一条夜路弯过星海，一粒灯笼在走；右下角远远的，是家
// 和界面的约定（都写在 window 上，没有就按默认）：
//   __load  0..1 备片进度，片头的灯照着它一盏一盏亮；没有就当 1
//   __go    点“开演”那一刻的 performance.now()；没有就不推。推进全长 GO 秒，推完停在满屏暖光里，等界面切到 0-1
import * as THREE from 'three';
import { defineSet } from '../engine/registry.js';
import { U } from '../engine/globals.js';
import { makeSky } from '../engine/sky.js';
import { mesh, fx } from '../engine/mat.js';
import { V, TAU, at, kf, win, clamp, lerp, smooth, rng, hash, wob, noise3, fbm3, ridge3 } from '../lib/util.js';
import { lamps, worlds } from '../sets/kit/lamp.js';
import { spine, twigsOf, branchGeo, auraGeo, branchMat, auraMat } from '../sets/kit/branch.js';
import { galaxy, stardust, mist, leaves } from '../sets/kit/yinhe.js';
import { qlMat } from '../sets/kit/qinglv.js';
import { geoOf, merge, M4, bakeCurv, bakeAO } from '../sets/kit/nature/core.js';
import { groveG } from '../sets/kit/hg_tree.js';
import { littleSun } from '../sets/kit/hg_parts.js';
import * as N from '../sets/kit/nature.js';
import '../cast/wukong.js';
import '../cast/xiaohou.js';
import '../cast/tangseng.js';
import '../cast/baima.js';
import { giggle, ORANGE, ORANGE_LIT } from './common.js';

const D2R = Math.PI / 180, TT = ['bai', 'bai', 'qing', 'fen'], KD = ['cun', 'cun', 'tian', 'dao', 'an'];
const tool = () => typeof window !== 'undefined' && !!window.__TOOL, now = () => performance.now();

// ———————————————————————————————————————————— 机位：先定“主体落在画面哪里、那里的画面有多高”，再反推镜头站在哪
/** g 主体；x y 它在画面里的位置（-1..1）；H 主体处画面有多高（米）；fov；pitch 镜头仰角（度）；A 画幅比例 → { p, l, D, 投影用的几个轴 } */
const frameOn = (g, { x, y, H, fov, pitch = 0, yaw = 0 }, A) => {
  const k = Math.tan(fov * D2R / 2), D = H / 2 / k, a = pitch * D2R, b = yaw * D2R, f = V(Math.sin(b) * Math.cos(a), Math.sin(a), -Math.cos(b) * Math.cos(a)), r = V(Math.cos(b), 0, Math.sin(b)), u = V().crossVectors(r, f);
  const p = g.clone().addScaledVector(f, -D).addScaledVector(r, -x * k * A * D).addScaledVector(u, -y * k * D); return { p, l: p.clone().add(f), f, r, u, k, D, A, fov };
};
/** 画面上的一点、离镜头 d 米 → 世界坐标 */
const inView = (m, x, y, d) => m.p.clone().addScaledVector(m.f, d).addScaledVector(m.r, x * m.k * m.A * d).addScaledVector(m.u, y * m.k * d);
/** 引擎会替竖屏放宽视野（stage.commit）。这里的机位已经照画幅算过，先反着除掉，免得放两次 */
const lens = (F, A) => (A < 1.584 ? 2 * Math.atan(Math.tan(F * D2R / 2) * A / 1.584) / D2R : F);

// ════════════════════════════════════════════ 片头
export const GO = 1.45;
const WIDE = { x: -0.25, y: -0.27, H: 7.0, fov: 30, pitch: -6 }, SEAT = V(0, -0.2, 0);
const T_LOOK = {
  key: { dir: [0.05, 0.75, -0.55], col: ORANGE_LIT, int: 3.2 }, fill: { dir: [-0.8, 0.45, 0.5], col: 0x8fb2dc, int: 0.95 }, hemi: { sky: 0x86a2dc, gnd: 0x1c2438, int: 0.55 }, env: { id: 'studio', k: 0.06 },
  fog: { col: 0x070b1c, sun: [0, 0, 0], dens: 0.0004, hk: 0, hy: 0, max: 0.75 }, rim: { col: 0xcfdcff, int: 1.5, dir: [-0.5, 0.5, -1], p: 2.4 }, bg: 0x02030a,
  post: { exposure: 1.08, bloom: 0.5, bloomThr: 1.0, bloomWide: 0.55, sat: 1.1, con: 1.06, vig: 0.3 },
};

/** 直立的银河树。坐标以画面为准：原点是画面正中，y ±110 是上下边，x ±245 是左右边（2.2:1） */
function growUp() {
  const R = rng(41), far = [], limb = (pts, r0, r1, seed, o = {}) => { const s = { sp: spine({ pts, r0, r1, seed, gnarl: 0.2, radii: o.radii }), seg: 30, ...o }; far.push(s); return s; };
  const trunk = limb([[-34, -210, 10], [-58, -128, 6], [-92, -62, 0], [-104, -10, 0], [-92, 36, -6], [-66, 74, -4], [-50, 104, 0]], 0, 0, 4, { radii: [34, 25, 18, 15, 12.5, 9, 6], seg: 70, head: 1 });
  far.push({ sp: spine({ pts: [[-40, -210, 20], [-63, -128, 16], [-95, -62, 10], [-105, -10, 10], [-90, 36, 4], [-62, 74, 6]], seed: 9, gnarl: 0.2, radii: [22, 16, 11, 9, 7.5, 5] }), seg: 60, head: 1 }); // 里头再套一股：主干正中不留黑缝
  const mains = [ // [主干位置, 粗, 途经点…]
    [0.56, 9, [-134, 8, -20], [-176, 34, -34], [-222, 36, -30], [-262, 14, -24]], [0.66, 8.5, [-122, 58, 10], [-154, 92, 18], [-196, 118, 20], [-236, 124, 22]], [0.80, 7, [-88, 100, -20], [-104, 132, -30], [-132, 160, -30]],
    [0.76, 8.5, [-46, 78, 14], [-2, 98, 26], [48, 100, 30], [92, 80, 30], [118, 46, 28]], [0.92, 6, [-20, 126, -8], [34, 140, -12], [92, 136, -14], [140, 116, -16]],
    [0.44, 7.5, [-136, -30, 24], [-172, -22, 38], [-212, -30, 44], [-246, -56, 46]], [0.34, 6, [-122, -74, -24], [-160, -82, -36], [-200, -108, -40]],
  ].map(([u, r0, ...pts], i) => limb([trunk.sp.center(u), ...pts], r0, 0.9, i + 2, { seg: 36 }));
  const sub = mains.flatMap((m, i) => { const out = [], n = 8; for (let j = 0; j < n; j++) { const u = lerp(0.2, 0.97, (j + R() * 0.6) / n), F = m.sp.frame(u), a = j * 2.4 + R(), d = F.S.clone().multiplyScalar(Math.sin(a) * 0.8).addScaledVector(F.U, Math.cos(a) * 0.75 + 0.2).addScaledVector(F.T, 0.6).normalize(), len = m.sp.len * 0.36 * (0.6 + R() * 0.7) * (1.15 - 0.55 * u), dr = 0.45 + R() * 0.45, r = rng(i * 40 + j), pts = [F.p]; for (let q = 1; q < 5; q++) { const v = q / 4; pts.push(F.p.clone().addScaledVector(d, len * v).add(V((r() - 0.5) * len * 0.12, (0.12 * Math.sin(v * 3) - dr * v * v) * len, (r() - 0.5) * len * 0.16))); } out.push(limb(pts, Math.max(0.5, m.sp.rad(u) * 0.42), 0.28, i + j, { seg: 11, order: u, host: i })); } return out; });
  // 挂灯点：小枝沿途与梢头。o 是离树根多远，备片时照这个次序亮
  const hang = []; for (const s of sub) for (let j = 0; j < 8; j++) { const u = lerp(0.2, 1, (j + R() * 0.9) / 8), p = s.sp.center(Math.min(u, 1)); hang.push({ p: p.add(V((R() - 0.5) * 7, -s.sp.rad(u) - 0.8 - R() * 5, (R() - 0.5) * 8)), o: s.order * 0.75 + u * 0.25 }); }
  for (const m of mains) for (const u of [0.5, 0.66, 0.82, 0.95]) hang.push({ p: m.sp.center(u).add(V(0, -m.sp.rad(u) * 1.5, 0)), o: u * 0.8 });
  return { trunk: trunk.sp, mains, far, hang };
}

/** 近看的一座小峰：顶是圆的，往下披开；一道道山棱从顶上放射下去，越往下越深，再切几级石台。原点在峰顶 */
function peakGeo({ r = 1, w = 0.5, H = 8, seed = 1, cols = 90, rows = 70, tone = 0.5 }) {
  const P = [], B = [], I = [], W = cols + 1, S = seed * 5.13;
  for (let j = 0; j <= rows; j++) { const v = j / rows, h0 = H * v ** 1.75; for (let i = 0; i <= cols; i++) {
    const a = (i % cols) / cols * TAU, c = Math.cos(a), s = Math.sin(a), dn = 1 - Math.exp(-h0 / 0.9), wp = fbm3(c * 1.2 + S, h0 * 0.35, s * 1.2, 2) - 0.5;
    const g = ridge3(c * 1.5 + S + wp * 0.8, h0 * 0.10, s * 1.5 + wp, 3), g2 = ridge3(c * 3.8 + S, h0 * 0.22 + 9, s * 3.8, 2), q = h0 * 0.85 + noise3(c * 1.4 + S, 5, s * 1.4) * 2.4, st = q - Math.floor(q), led = (smooth(st / 0.28) - st) * 0.34; // 石台：先平出去一截，再直落
    const R = r * Math.sqrt(1 - Math.exp(-h0 / (r * 0.16))) * (0.92 + 0.22 * noise3(c * 1.3 + S, 2, s * 1.3)) + w * h0 ** 0.96 * (1 + 0.5 * wp), rad = R * (1 + dn * ((g - 0.45) * 0.62 + (g2 - 0.45) * 0.16)) + dn * led * (0.6 + r * 0.4);
    P.push(c * rad, -h0 + (fbm3(c * rad * 1.3 + S, 1, s * rad * 1.3, 2) - 0.5) * 0.16 * (1 - dn * 0.5), s * rad); B.push(clamp(0.62 + 0.5 * g), 0.5, clamp(1.0 - h0 / H * 1.05 + wp * 0.3), clamp(tone + wp * 0.8)); } }
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = j * W + i, b = a + 1, c = a + W; I.push(a, b, c, b, c + 1, c); }
  const g = geoOf(P, I, { bake: B }), N = g.attributes.normal.array; for (let j = 0; j <= rows; j++) { const a = j * W * 3, b = a + cols * 3; for (let q = 0; q < 3; q++) N[a + q] = N[b + q] = (N[a + q] + N[b + q]) / 2; } for (let i = 0; i <= cols; i++) { N[i * 3] = N[i * 3 + 2] = 0; N[i * 3 + 1] = 1; } return g;
}

defineSet('piantou', function* (stage) {
  const t0 = now(), root = new THREE.Group(), R = rng(9), add = (o, to = root) => { to.add(o.root || o); return o; }, ref = frameOn(SEAT, WIDE, 2.2);
  const sky = add(makeSky(stage, { top: 0x050817, mid: 0x0b1330, bot: 0x04050d, midH: 0.5, gain: 0.75, stars: 5200, starK: 0.9, seed: 33, nebK: 0.5, cube: 384, nebula: { seed: 6, c1: 0x223a78, c2: 0x4a3a70, c3: 0xcfd8ff, c4: 0x46506e, base: 0x02030a, band: [0.5, 1, 0.1], width: 0.5, dust: 0.9, fill: 0.10, coreGlow: 0.05, cores: [[-0.5, 0.2, -1, 0.7, 0.6], [-0.1, 0.5, -1, 0.4, 0.4]] } }));
  yield;
  // —— 树：和蟠桃园是同一套材质，只是这一棵站着长，好让人一眼认出是树
  const T = growUp(), tree = new THREE.Group(), C0 = inView(ref, -0.17, 0, 430); root.add(tree);
  yield; const gal = add(galaxy(T.far), tree), dust = add(stardust(T.far.filter((o) => o.sp.rad(0) > 2.4), 7000, 5), tree);
  yield; const fog = add(mist(T, 26), tree);
  const haze = add(mist({ trunk: spine({ pts: [[-120, -96, 40], [-40, -74, 40], [50, -78, 40], [130, -100, 40]], r0: 11, r1: 9, seed: 3 }), mains: [] }, 12), tree);
  // 树背后的一大片石青、石绿的光：树冠和两个背影都靠它托出来。越往右越淡，片名那边要干净
  const glow = add(new THREE.Mesh(new THREE.PlaneGeometry(760, 340), fx({ fog: 0, uniforms: { uG: { value: 1 } }, decl: 'uniform float uG;', fs: 'vec2 q=(vUv-vec2(.40,.44))*vec2(2.24,1.); float n=fbm3(vec3(q*3.2+3.,uTime*.006)), m=fbm3(vec3(q*7.+n*2.,4.+uTime*.01)); float d=length(q*vec2(.82,1.)); float g=exp(-d*d*9.)*(.45+.9*n)*(.7+.6*m); vec3 lv=vec3(.045,.30,.24), qi=vec3(.045,.13,.46), pk=vec3(.30,.17,.30); col=mix(mix(qi,lv,smoothstep(.42,.62,n+.35*(.1-q.y))),pk,smoothstep(.55,.72,m)*.5)*g*uG*smoothstep(.62,.36,vUv.x+.0*n);' })), tree); glow.position.set(-10, 10, -60); glow.renderOrder = -5;
  const FL = [], FW = [], FO = []; for (const h of T.hang) { const s = 0.75 + R() * 0.55, len = 15 + R() * 17, w = len * lerp(0.095, 0.125, R()), tint = TT[Math.floor(R() * 4)]; FL.push({ p: h.p, s, len, w, tint, k: 0.75 + R() * 0.5 }); FW.push({ p: h.p.clone().add(V(0, -len + w * 0.02, 0)), s: w * 0.94, kind: KD[Math.floor(R() * 5)], tint, seed: Math.floor(R() * 9) }); FO.push(clamp(h.o * 0.86 + R() * 0.14)); }
  yield; const Lf = add(lamps({ items: FL, detail: 0, body: false }), tree), Wf = add(worlds({ items: FW, detail: 0, smoke: false }), tree);
  yield;
  // —— 近处几盏：看得清灯是桃、桃下有户人家。[画面 x, y, 远近（米）, 光锥长占画面高的几成, 样子]
  const NL = [], NW = [], NO = []; for (const [x, y, d, L, kind, tint, wd] of [[-0.845, 0.36, 60, 0.36, 'cun', 'bai', 0.17], [-0.62, 0.02, 120, 0.21, 'dao', 'qing', 0.16], [0.125, 0.22, 80, 0.30, 'cun', 'fen', 0.16], [0.37, -0.10, 130, 0.20, 'tian', 'bai', 0.15], [0.60, -0.42, 170, 0.15, 'cun', 'qing', 0.15], [0.93, -0.22, 240, 0.12, 'dao', 'bai', 0.14]]) {
    const p = inView(ref, x, y, d), h = ref.k * d * 2, len = h * L, w = len * wd; NL.push({ p, s: len * 0.026, len, w, tint }); NW.push({ p: p.clone().add(V(0, -len, 0)), s: w * 0.95, kind, tint, seed: 1, yaw: 0.5 + x }); NO.push(0.15 + 0.7 * hash(d)); }
  const Ln = add(lamps({ items: NL, detail: 1 })), Wn = add(worlds({ items: NW, detail: 1, smoke: true }));
  yield;
  // —— 小青山：一座主峰，头上收圆了好坐人，四面叠着小峰
  // 每座峰 [x, z, 峰顶离座位多高, 顶有多圆, 往下多快变宽]；第一座最圆，是他们坐的地方。左肩低、右肩高，轮廓才不是一排牙
  const QL = { gold: 0.5, scale: 0.55, bump: 0.7, moss: 1 }, PK = [[0.0, 0.1, 0, 1.22, 0.50], [-1.75, -0.5, -1.15, 0.55, 0.46], [-3.3, -0.9, -2.0, 0.6, 0.52], [1.75, -0.7, -0.75, 0.42, 0.40], [2.95, -0.1, -1.75, 0.6, 0.50], [4.6, -0.8, -2.55, 0.5, 0.50], [-5.2, -0.4, -2.75, 0.6, 0.55], [-1.2, 1.5, -2.3, 0.5, 0.48], [1.5, 1.6, -2.55, 0.5, 0.5]], GL = [];
  for (const [i, [x, z, y, r, w]] of PK.entries()) { GL.push({ geo: peakGeo({ r, w, H: 9.5 + y, seed: 11 + i * 7, cols: i ? 72 : 120, rows: i ? 60 : 84, tone: 0.25 + 0.5 * hash(i + 3) }), m: M4([x, y, z]) }); if (i % 3 === 2) yield; }
  const hg = merge(GL); bakeCurv(hg, 1.5, 2); yield; bakeAO(hg, { res: 34, k: 0.9 }); const hill = { geo: hg, root: mesh(hg, qlMat(QL)) }; root.add(hill.root); hill.root.updateMatrixWorld(true); const ray = new THREE.Raycaster();
  const height = (x, z) => { ray.set(V(x, 30, z), V(0, -1, 0)); return ray.intersectObject(hill.root, false)[0]?.point.y ?? NaN; };
  yield;
  const pts = N.scatterOn(hill.geo, 260, { seed: 5, up: [0.42, 1], y: [4, 90], m: hill.root.matrixWorld });
  const pine = N.strew(N.farTreeGeo(1, { lite: true }), N.farTreeMat(), pts.filter((q) => q.p.y < -1.6), { scale: [0.3, 0.95], sink: 0.03, tilt: 0.25 }); root.add(pine);
  const top = []; { const r = rng(8); for (let i = 0; i < 900; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 2.6, x = Math.cos(a) * d, z = Math.sin(a) * d, y = height(x, z); if (y > -1.4) top.push({ p: V(x, y, z), n: V(0, 1, 0), k: r() }); } }
  const grass = add(N.grass({ points: top, h: [0.06, 0.24], blades: 4, seg: 2, color: { a: 0x0b2f28, b: 0x1f6a4c, c: 0x6fa050, sss: 0x2f6a34 } }));
  yield;
  const gv = add(yield* groveG([[1.75, -0.35, 1.25, 5, 0.45], [-1.9, -0.5, 1.0, 8, -0.4]].map(([x, z, H, seed, lx]) => ({ p: [x, (height(x, z) || -1.5) - 0.05, z], H, S: H * 0.85, seed, lean: [lx, 0.1], det: 1 })), { fs: 0.095, dens: 0.6 }));
  yield;
  const mst = add(N.mistPuffs({ n: 22, area: [13, 7], size: 6, rise: 3.4, k: 0.34, seed: 3, speed: 0.03, flat: 0.45, col: 0x9fb4e0, amb: 0.5, ambCol: 0x6f8cd0 })); mst.root.position.set(0, -8.2, 0);
  // 小太阳：里头是一颗挡得住星光的实心火，外头罩着花果山那颗太阳的火舌
  const sun = add(littleSun()), core = add(new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), fx({ add: false, transparent: false, depthWrite: true, fog: 0, fs: 'float nv=clamp(dot(normalize(vNW),vView),0.,1.); float n=fbm3(vPos*1.7+vec3(0.,-uTime*.12,0.)); col=mix(vec3(.95,.10,.012),vec3(1.,.30,.055),nv*.8+n*.5)*mix(.55,1.05,nv*nv);' })));
  console.log(`# 构建 piantou ${(now() - t0).toFixed(0)} ms，远灯 ${FL.length}`);
  let lit = -1, W = -1;
  const api = {
    root, look: T_LOOK, height, ref, sun, tree,
    reset() { },
    set({ load = 1, A = 2.2, sunAt = V(0, 3, -2), sunR = 0.3, laugh = 0, t = 0, sunK = 1 } = {}) {
      // 竖屏只看得见中间一条：把树往当中收一收，树干与树冠都还在画里
      const nar = smooth((1.5 - A) / 1.0), sc = lerp(1, 0.80, nar); if (W !== A) { W = A; tree.scale.setScalar(sc); tree.position.copy(C0).add(V(lerp(0, 66, nar), lerp(0, 22, nar), 0)); }
      if (lit !== load) { if (lit < 0) for (const x of [Lf, Wf, Ln, Wn]) x.reset(); lit = load; const on = (o) => clamp((load * 1.06 - o) / 0.05), g = lerp(0.16, 1, smooth(load)); Lf.set({ breath: 0.7, halo: 1, each: (i) => on(FO[i]) }); Wf.set({ lit: 1, each: (i) => on(FO[i] + 0.02) }); Ln.set({ breath: 0.35, cone: 1.1, each: (i) => on(NO[i]) }); Wn.set({ lit: 1, gain: 1.15, frost: 0, each: (i) => on(NO[i] + 0.03) }); gal.set({ gone: 0, k: g }); fog.set({ k: 1.1 * g }); haze.set({ k: 2.6 * g }); dust.set({ k: g }); glow.material.uniforms.uG.value = 0.55 * lerp(0.35, 1, load); sky.u.uStarK.value = 0.9 * lerp(0.5, 1, load); }
      gv.sync(0); core.position.copy(sunAt); core.scale.setScalar(sunR * 0.92); sun.set({ p: sunAt, r: sunR, k: 0.5 * sunK, laugh, t });
    },
  }; return api;
});

/** 界面那边的进度与点击。截图工具里没有真钟，一律照镜头时间走 */
const LIVE = { load: null, last: 0, T0: 0, go: 0 };
const loadNow = () => { const w = typeof window !== 'undefined' ? window.__load : undefined, v = typeof w === 'number' && w >= 0 ? clamp(w) : 1; if (tool()) return v; const n = now(), dt = Math.min(0.1, (n - LIVE.last) / 1000); LIVE.last = n; LIVE.load = LIVE.load === null ? v : LIVE.load + (v - LIVE.load) * (1 - Math.exp(-dt * 3)); if (Math.abs(v - LIVE.load) < 0.002) LIVE.load = v; return LIVE.load; };
/** 点下去以后过了多少秒；没点就是 0 */
const goNow = () => { const g = typeof window !== 'undefined' && window.__go; if (typeof g !== 'number') return 0; return tool() ? g : Math.max(0, (now() - g) / 1000); };

export function runTitle(t, u, c) {
  const A = c.stage.aspect || 2.2, load = loadNow(), go = clamp(goNow() / GO), tall = smooth((1.5 - A) / 1.0), por = A < 1 ? 1 : 0; void por;
  const s = c.set('piantou'), SUN = V(-0.22, 2.45, -1.5);
  // 够那颗光：每 13 秒一回。伸手 → 踮一下 → 够不着；灯往上一躲，抖几下，像在笑
  const q = ((t % 13) + 13) % 13, re = win(q, 5.2, 8.6, 0.55, 0.7), hop = win(q, 6.15, 6.75, 0.25, 0.3), dodge = win(q, 6.3, 8.4, 0.3, 1.2), gg = giggle(q, 6.75), sunP = SUN.clone().add(V(0.03 * wob(t * 0.3, 2) + 0.030 * gg, 0.05 * Math.sin(t * 0.8) + 0.16 * dodge + 0.018 * gg, 0)), SR = 0.24;
  s.set({ load, A, sunAt: sunP, sunR: SR, laugh: 0, t });
  // —— 两个背影
  const hy = (x, z) => { const y = s.height(x, z); return Number.isFinite(y) ? y : 0; }, WP = (s._w ??= V(0.36, hy(0.36, 0.15), 0.15)), KP = (s._k ??= V(-0.42, hy(-0.42, 0.10), 0.10));
  const w = c.actor('wukong').look('dasheng').at(WP).face(180 - 7).pose('sit').pose({ hips: [0, -0.86, -0.1], lean: [-4, 0, 0], spine: [8, 0, 0] });
  const lookK = win(q, 7.0, 10.4, 0.6, 0.8); w.head({ pitch: -10 + 1.5 * wob(t * 0.4, 3), yaw: 26 * lookK + 5 * wob(t * 0.23, 9), roll: 5 * lookK + 3 * wob(t * 0.31, 4) }).mood('平静');
  w.arm('R', { p: [0.62, 0.42, 0.30], pole: [1, -0.6, 0], hand: 'grip' }).hold('staff', 'R', { len: 1.5, thick: 1.25, grip: 0.5, spin: t * 0.42 + 0.10 * Math.sin(t * 0.9), axis: [0, 0, 1] });
  w.tail({ lift: -8 + 6 * wob(t * 0.35, 6), curl: 95 + 14 * Math.sin(t * 0.55), side: 26 + 10 * Math.sin(t * 0.8) });
  const k = c.actor('xiaohou').at(KP).face(180 + 8).pose('sit'); k.head({ pitch: -24 - 8 * re, yaw: -4 + 5 * wob(t * 0.3, 21), roll: 6 * Math.sin(t * 0.5) + 6 * re }).mood('盼');
  k.arm('R', { p: sunP, space: 'world', pole: [1, -0.4, 0], hand: 'palm' }, re); k.up(0.05 * hop); k.tail({ lift: 20 + 16 * re, curl: 70 + 20 * Math.sin(t * 1.15), side: 34 * Math.sin(t * 1.15) });
  // —— 光：全从那颗小太阳来，两个人都是逆光；树那边透过来一点冷的
  c.key({ dir: sunP.clone().sub(V(0, 0.4, 0.4)), col: ORANGE_LIT, int: 3.0 }); c.light(0, sunP, ORANGE_LIT, 9, 9); c.light(1, [-2.8, 1.5, -2.4], 0xe4ecff, 8, 8); c.light(2, [3.0, 1.2, -2.6], 0xb8ccff, 8, 7); c.shadow(V(0, -1, 0.5), 5.5);
  // —— 镜头：极慢地推，越推越慢，等多久都不会到头
  const F = lerp(30, 34, tall), push = 1 - Math.exp(-Math.max(0, t) / 70), H = lerp(WIDE.H, 12.4, tall) * (1 - 0.13 * push), m = frameOn(SEAT, { x: lerp(WIDE.x, -0.24, tall), y: lerp(WIDE.y, -0.30, tall), H, fov: F, pitch: WIDE.pitch }, A), p = m.p, l = m.l.clone().sub(m.p); let fov = F;
  if (go > 0) { const e = go ** 2.6, d = sunP.clone().sub(m.p), stop = sunP.clone().addScaledVector(d.clone().normalize(), -SR * 2.2), a = smooth(go * 1.5); p.lerp(stop, e); l.lerp(sunP.clone().sub(p).normalize(), a); c.post({ bloom: lerp(0.5, 1.1, e), mblur: 0.8 }); c.fade(smooth((go - 0.62) / 0.36), [1.0, 0.36, 0.10]); }
  c.cam(p, p.clone().addScaledVector(l, 30), lens(fov, A)); c.hand(0.006 * (1 - go), 0.25); c.clip(0.1, 3000);
}
