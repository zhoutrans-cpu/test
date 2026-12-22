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
import { V, TAU, at, win, clamp, lerp, smooth, rng, hash, wob, noise3, fbm3, ridge3 } from '../lib/util.js';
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
import { giggle, ORANGE_LIT } from './common.js';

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
  key: { dir: [0.05, 0.75, -0.55], col: ORANGE_LIT, int: 3.2 }, fill: { dir: [-0.8, 0.45, 0.5], col: 0x7fa8dc, int: 0.55 }, hemi: { sky: 0x7a9ce0, gnd: 0x161d30, int: 0.5 }, env: { id: 'studio', k: 0.06 },
  fog: { col: 0x070b1c, sun: [0, 0, 0], dens: 0.0004, hk: 0, hy: 0, max: 0.75 }, rim: { col: 0xffa468, int: 5.0, dir: [-0.12, 0.72, -0.68], p: 2.3 }, bg: 0x02030a,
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

/** 家里那颗小太阳：里头是一颗挡得住星光的实心火，外头罩着花果山那颗太阳的火舌。片头近看、片尾远看是同一颗 */
function homeSun() {
  const root = new THREE.Group(), sun = littleSun(), core = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), fx({ add: false, transparent: false, depthWrite: true, fog: 0, fs: 'float nv=clamp(dot(normalize(vNW),vView),0.,1.); float n=fbm3(vPos*1.7+vec3(0.,-uTime*.12,0.)); col=mix(vec3(.95,.10,.012),vec3(1.,.30,.055),nv*.8+n*.5)*mix(.55,1.05,nv*nv);' })); root.add(sun.root, core);
  return { root, set({ p, r, k = 1, laugh = 0, t = 0 }) { core.position.copy(p); core.scale.setScalar(r * 0.92); sun.set({ p, r, k: 0.5 * k, laugh, t }); } };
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
  const glow = add(new THREE.Mesh(new THREE.PlaneGeometry(760, 340), fx({ fog: 0, uniforms: { uG: { value: 1 } }, decl: 'uniform float uG;', fs: 'vec2 q=(vUv-vec2(.40,.44))*vec2(2.24,1.); float n=fbm3(vec3(q*3.2+3.,uTime*.006)), m=fbm3(vec3(q*4.6+9.,4.+uTime*.01)); float d=length(q*vec2(.82,1.)); float g=exp(-d*d*9.)*(.45+.9*n)*(.7+.6*m); vec3 lv=vec3(.045,.30,.24), qi=vec3(.045,.13,.46), pk=vec3(.30,.17,.30); col=mix(mix(qi,lv,smoothstep(.34,.70,n+.35*(.1-q.y))),pk,smoothstep(.45,.85,m)*.45)*g*uG*smoothstep(.62,.36,vUv.x)*smoothstep(0.,.22,vUv.y)*smoothstep(1.,.80,vUv.y)*smoothstep(0.,.12,vUv.x);' })), tree); glow.position.set(-10, 10, -60); glow.renderOrder = -5;
  const FL = [], FW = [], FO = []; for (const h of T.hang) { const s = 0.75 + R() * 0.55, len = 15 + R() * 17, w = len * lerp(0.095, 0.125, R()), tint = TT[Math.floor(R() * 4)]; FL.push({ p: h.p, s, len, w, tint, k: 0.75 + R() * 0.5 }); FW.push({ p: h.p.clone().add(V(0, -len + w * 0.02, 0)), s: w * 0.94, kind: KD[Math.floor(R() * 5)], tint, seed: Math.floor(R() * 9) }); FO.push(clamp(h.o * 0.86 + R() * 0.14)); }
  yield; const Lf = add(lamps({ items: FL, detail: 0, body: false }), tree), Wf = add(worlds({ items: FW, detail: 0, smoke: false }), tree);
  yield;
  // —— 近处几盏：看得清灯是桃、桃下有户人家。[画面 x, y, 远近（米）, 光锥长占画面高的几成, 样子]
  const NL = [], NW = [], NO = []; for (const [x, y, d, L, kind, tint, wd] of [[-0.845, 0.36, 60, 0.36, 'cun', 'bai', 0.17], [-0.62, 0.02, 120, 0.21, 'dao', 'qing', 0.16], [0.125, 0.36, 80, 0.26, 'cun', 'fen', 0.16], [0.37, -0.10, 130, 0.20, 'tian', 'bai', 0.15], [0.60, -0.42, 170, 0.15, 'cun', 'qing', 0.15], [0.93, -0.22, 240, 0.12, 'dao', 'bai', 0.14]]) {
    const p = inView(ref, x, y, d), h = ref.k * d * 2, len = h * L, w = len * wd; NL.push({ p, s: len * 0.026, len, w, tint }); NW.push({ p: p.clone().add(V(0, -len, 0)), s: w * 0.95, kind, tint, seed: 1, yaw: 0.5 + x }); NO.push(0.15 + 0.7 * hash(d)); }
  const Ln = add(lamps({ items: NL, detail: 1 })), Wn = add(worlds({ items: NW, detail: 1, smoke: true }));
  yield;
  // —— 小青山：一座主峰，头上收圆了好坐人，四面叠着小峰
  // 每座峰 [x, z, 峰顶离座位多高, 顶有多圆, 往下多快变宽]；第一座最圆，是他们坐的地方。左肩低、右肩高，轮廓才不是一排牙
  const QL = { gold: 0.10, scale: 0.55, bump: 0.32, moss: 0.8 }, PK = [[0.0, 0.1, 0, 1.22, 0.50], [-1.75, -0.5, -1.15, 0.55, 0.46], [-3.3, -0.9, -2.0, 0.6, 0.52], [1.75, -0.7, -0.75, 0.42, 0.40], [2.95, -0.1, -1.75, 0.6, 0.50], [4.6, -0.8, -2.55, 0.5, 0.50], [-5.2, -0.4, -2.75, 0.6, 0.55], [-1.2, 1.5, -2.3, 0.5, 0.48], [1.5, 1.6, -2.55, 0.5, 0.5]], GL = [];
  for (const [i, [x, z, y, r, w]] of PK.entries()) { GL.push({ geo: peakGeo({ r, w, H: 9.5 + y, seed: 11 + i * 7, cols: i ? 72 : 120, rows: i ? 60 : 84, tone: 0.25 + 0.5 * hash(i + 3) }), m: M4([x, y, z]) }); if (i % 3 === 2) yield; }
  const hg = merge(GL); bakeCurv(hg, 1.5, 2); yield; bakeAO(hg, { res: 34, k: 0.9 }); const hill = { geo: hg, root: mesh(hg, qlMat(QL)) }; root.add(hill.root); hill.root.updateMatrixWorld(true); hill.root.material.userData.u.uRim.value = 0.12; // 暖的轮廓光只给人：山也吃进去，青绿就烤成黄土了

  // 找落脚高度只对主峰顶上那几圈三角形求交，整座山求一遍要好几百毫秒
  const ray = new THREE.Raycaster(), cap = GL[0].geo.clone(); cap.setIndex([...GL[0].geo.index.array.slice(0, 120 * 6 * 36)]); const capM = new THREE.Mesh(cap); capM.position.set(PK[0][0], PK[0][2], PK[0][1]); capM.updateMatrixWorld(true);
  const height = (x, z) => { ray.set(V(x, 30, z), V(0, -1, 0)); return ray.intersectObject(capM, false)[0]?.point.y ?? NaN; };
  yield;
  const pts = N.scatterOn(hill.geo, 260, { seed: 5, up: [0.42, 1], y: [-9, -1.5], m: hill.root.matrixWorld });
  const pine = N.strew(N.farTreeGeo(1, { lite: true }), N.farTreeMat(), pts.filter((q) => q.p.z < 0.9 && Math.hypot(q.p.x, q.p.z) > 1.5), { scale: [0.22, 0.62], sink: 0.03, tilt: 0.25 }); root.add(pine);
  const top = N.scatterOn(cap, 700, { seed: 8, up: [0.55, 1], y: [-1.6, 1], m: capM.matrixWorld });
  const grass = add(N.grass({ points: top, h: [0.06, 0.24], blades: 4, seg: 2, color: { a: 0x0b2f28, b: 0x1f6a4c, c: 0x6fa050, sss: 0x2f6a34 } }));
  yield;
  const gv = add(yield* groveG([[1.75, -0.35, 1.25, 5, 0.45], [-1.9, -0.5, 1.0, 8, -0.4]].map(([x, z, H, seed, lx]) => ({ p: [x, (height(x, z) || -1.5) - 0.05, z], H, S: H * 0.85, seed, lean: [lx, 0.1], det: 1 })), { fs: 0.095, dens: 0.6 })); for (const x of [gv.root, pine]) x.traverse((o) => { const u = o.material?.userData.u; if (u?.uRim) u.uRim.value *= 0.25; });
  yield;
  // 山脚化进一层流动的夜雾里：画面下边不能硬生生切在石头上，左下的按钮、底下的小字也要一块安静的地方。它跟着镜头，永远垫在画面底边
  const mst = add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), fx({ add: false, fog: 0, uniforms: { uM: { value: 1 }, uAr: { value: 2.2 } }, decl: 'uniform float uM,uAr;', fs: 'vec2 q=vec2((vUv.x-.5)*uAr*2.4,vUv.y*2.); float w=fbm3(vec3(q*vec2(1.1,2.0)+vec2(uTime*.012,0.),uTime*.015)); float n=fbm3(vec3(q*vec2(2.0,4.2)+w*2.2+vec2(uTime*.02,0.),3.+uTime*.02)); a=smoothstep(1.15,.02,vUv.y*1.05+(n-.5)*1.5+(w-.5)*.7)*smoothstep(1.,.72,vUv.y)*.92*uM; col=mix(vec3(.007,.014,.045),mix(vec3(.030,.070,.18),vec3(.030,.11,.15),w),smoothstep(.32,.74,n)*smoothstep(.0,.55,vUv.y))*a;' }))); mst.renderOrder = 8; mst.frustumCulled = false;
  const sun = add(homeSun());
  if (tool()) console.log(`# 构建 piantou ${(now() - t0).toFixed(0)} ms，远灯 ${FL.length}`);
  let lit = -1, W = -1;
  const api = {
    root, look: T_LOOK, height, ref, sun, tree,
    reset() { },
    set({ load = 1, A = 2.2, sunAt = V(0, 3, -2), sunR = 0.3, laugh = 0, t = 0, sunK = 1, cam = null, mistK = 1 } = {}) {
      // 竖屏只看得见中间一条：把树往当中收一收，树干与树冠都还在画里
      const nar = smooth((1.5 - A) / 1.0), sc = lerp(1, 0.80, nar); if (W !== A) { W = A; tree.scale.setScalar(sc); tree.position.copy(C0).add(V(lerp(0, 66, nar), lerp(0, 22, nar), 0)); }
      // 灯没亮，底下那户人家也不露面（-1 = 不画），不然满天都是黑渣
      if (lit !== load) { if (lit < 0) for (const x of [Lf, Wf, Ln, Wn]) x.reset(); lit = load; const on = (o) => clamp((load * 1.06 - o) / 0.05), seen = (o) => on(o) || -1, g = lerp(0.16, 1, smooth(load)); Lf.set({ breath: 0.7, halo: 1, each: (i) => on(FO[i]) }); Wf.set({ lit: 1, each: (i) => seen(FO[i] + 0.02) }); Ln.set({ breath: 0.35, cone: 1.1, each: (i) => on(NO[i]) }); Wn.set({ lit: 1, gain: 1.15, frost: 0, each: (i) => seen(NO[i] + 0.03) }); gal.set({ gone: 0, k: g }); fog.set({ k: 1.1 * g }); haze.set({ k: 2.6 * g }); dust.set({ k: g }); glow.material.uniforms.uG.value = 0.6 * lerp(0.2, 1, load); sky.u.uStarK.value = 0.9 * lerp(0.5, 1, load); }
      if (cam) { const d = cam.D - 4.4, h = 2 * cam.k * d; mst.position.copy(inView(cam, 0, lerp(-0.67, -0.68, nar), d)); mst.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(cam.r, cam.u, cam.f.clone().negate())); mst.scale.set(h * A * 1.05, h * lerp(0.35, 0.34, nar), 1); mst.material.uniforms.uM.value = mistK; mst.material.uniforms.uAr.value = A; }
      gv.sync(0); sun.set({ p: sunAt, r: sunR, k: sunK, laugh, t });
    },
  }; return api;
});

/** 界面那边的进度与点击。截图工具里没有真钟，一律照镜头时间走 */
const LIVE = { load: null, last: 0 };
const loadNow = () => { const w = typeof window !== 'undefined' ? window.__load : undefined, v = typeof w === 'number' && w >= 0 ? clamp(w) : 1; if (tool()) return v; const n = now(), dt = Math.min(0.4, (n - LIVE.last) / 1000); LIVE.last = n; LIVE.load = LIVE.load === null ? v : LIVE.load + (v - LIVE.load) * (1 - Math.exp(-dt * 3)); if (Math.abs(v - LIVE.load) < 0.002) LIVE.load = v; return LIVE.load; };
/** 点下去以后过了多少秒；没点就是 0 */
const goNow = () => { const g = typeof window !== 'undefined' && window.__go; if (typeof g !== 'number') return 0; return tool() ? g : Math.max(0, (now() - g) / 1000); };

export function runTitle(t, u, c) {
  const A = c.stage.aspect || 2.2, load = loadNow(), go = clamp(goNow() / GO), tall = smooth((1.5 - A) / 1.0);
  const s = c.set('piantou'), SUN = V(-0.22, 2.45, -1.5);
  // 够那颗光：每 13 秒一回。伸手 → 踮一下 → 够不着；灯往上一躲，抖几下，像在笑
  const q = ((t % 13) + 13) % 13, re = win(q, 5.0, 8.7, 0.9, 0.9), hop = win(q, 6.15, 6.75, 0.25, 0.3), dodge = win(q, 6.3, 8.4, 0.3, 1.2), gg = giggle(q, 6.75), sunP = SUN.clone().add(V(0.03 * wob(t * 0.3, 2) + 0.030 * gg, 0.05 * Math.sin(t * 0.8) + 0.16 * dodge + 0.018 * gg, 0)), SR = 0.24;
  // 镜头：极慢地推，越推越慢，等多久都不会到头
  const F = lerp(30, 34, tall), push = 1 - Math.exp(-Math.max(0, t) / 70), H = lerp(WIDE.H, 12.4, tall) * (1 - 0.13 * push), m = frameOn(SEAT, { x: lerp(WIDE.x, -0.24, tall), y: lerp(WIDE.y, -0.30, tall), H, fov: F, pitch: WIDE.pitch }, A), p = m.p.clone(), l = m.l.clone().sub(m.p); 
  s.set({ load, A, sunAt: sunP, sunR: SR, laugh: 0, t, cam: m, mistK: 1 - smooth(go * 2.4) });
  // —— 两个背影
  const hy = (x, z) => { const y = s.height(x, z); return Number.isFinite(y) ? y : 0; }, WP = (s._w ??= V(0.36, hy(0.36, 0.15), 0.15)), KP = (s._k ??= V(-0.42, hy(-0.42, 0.10), 0.10));
  const w = c.actor('wukong').look('dasheng').at(WP).face(180 - 7).pose('sit').pose({ hips: [0, -0.86, -0.1], lean: [-4, 0, 0], spine: [8, 0, 0] }); // 头别再仰：一仰，后脑的金箍露成一道横线，像一张闭着的嘴
  const lookK = win(q, 7.0, 10.4, 0.6, 0.8); w.head({ pitch: 2 + 1.5 * wob(t * 0.4, 3), yaw: 26 * lookK + 5 * wob(t * 0.23, 9), roll: 5 * lookK + 3 * wob(t * 0.31, 4) }).mood('平静');
  // 棍子拄在身边，不转：剪影里它就是一根笔直的线，一眼认得出是谁；转起来有半圈是横着的，竖屏上还会戳进片名里
  w.arm('R', { p: [0.60, -0.02, 0.34], pole: [1, -0.7, -0.2], hand: 'grip' }).hold('staff', 'R', { len: 1.62, thick: 1.25, plant: 1, aim: [0.13 + 0.012 * wob(t * 0.25, 12), 1, 0.04] });
  w.tail({ lift: -8 + 6 * wob(t * 0.35, 6), curl: 95 + 14 * Math.sin(t * 0.55), side: 26 + 10 * Math.sin(t * 0.8) });
  const k = c.actor('xiaohou').scale(1.12).at(KP).face(180 + 8).pose('sit'); k.head({ pitch: -24 - 8 * re, yaw: -4 + 5 * wob(t * 0.3, 21), roll: 6 * Math.sin(t * 0.5) + 6 * re }).mood('盼');
  // 手的落点放在胳膊够得着的地方，别直接给那颗太阳：目标在三米外，权重刚起一点胳膊就绷直了，看着是“啪”一下弹出去
  const HR = KP.clone().add(V(0.09, 0.52, 0)), HL = KP.clone().add(V(-0.13, 0.52, 0)), up = (h, d) => h.clone().addScaledVector(sunP.clone().sub(h).normalize(), d).add(V(0, 0.10 * re, 0));
  k.arm('R', { p: up(HR, 0.42), space: 'world', pole: [1, -0.4, 0], hand: 'palm' }, re).arm('L', { p: up(HL, 0.36), space: 'world', pole: [-1, -0.4, 0], hand: 'palm' }, 0.9 * win(q, 5.8, 8.2, 0.7, 0.9)); k.pose('stand', 0.42 * win(q, 5.6, 8.4, 0.7, 0.8)); k.up(0.06 * hop); k.tail({ lift: 4 + 14 * re, curl: 105 + 18 * Math.sin(t * 1.15 + 0.6), side: -30 + 34 * Math.sin(t * 1.15) });
  // —— 光：全从那颗小太阳来，两个人都是逆光；树那边透过来一点冷的
  c.key({ dir: sunP.clone().sub(V(0, 0.4, 0.4)), col: ORANGE_LIT, int: 3.0 }); c.light(0, sunP, ORANGE_LIT, 9, 9); c.light(1, [-2.8, 1.2, -2.4], 0xcfe0ff, 3.0, 8); c.light(2, [3.0, 1.0, -2.6], 0xa8c4ff, 3.4, 7); c.shadow(V(0, -1, 0.5), 5.5);
  // 开演：距离按比例缩（每一刻都近掉同样的几成），才像被那颗光吸过去；末了暖光盖满，等界面切到 0-1
  if (go > 0) { const D0 = p.distanceTo(sunP), e = smooth(go * 0.5) * 2 * lerp(0.55, 1, go), D1 = D0 * (SR * 1.35 / D0) ** Math.min(1, e), d = p.clone().sub(sunP).normalize(); p.copy(sunP).addScaledVector(d, D1); l.lerp(d.negate(), smooth(go * 1.6)).normalize(); c.post({ bloom: lerp(0.5, 0.9, go) }); c.fade(smooth((go - 0.70) / 0.28), [1.0, 0.40, 0.12]); }
  c.cam(p, p.clone().addScaledVector(l, 30), lens(F, A)); c.hand(0.006 * (1 - go), 0.25); c.clip(0.1, 3000);
}

// ════════════════════════════════════════════ 片尾
// 时刻照配乐：独笛把“笑主题”吹完，「5」落在 63.8，「1」落在 64.4，人也正好站住；“噗”在 67.1，那颗星抖一下
export const END = { stop0: 60.4, stop1: 64.4, pu: 67.1, jump: 26.0, dur: 70 };
const WALK = 0.66, X1 = 12, walked = (t) => { const { stop0: a, stop1: b } = END; return WALK * (t < a ? t : t < b ? t - (t - a) ** 2 / (2 * (b - a)) : (a + b) / 2); }, X0 = X1 - walked(1e3), roadX = (t) => X0 + walked(t);
const E_LOOK = { // 大灯压得很低：路要像一条淡淡的星线，走到哪儿，灯笼才把哪儿照亮
  key: { dir: [-0.45, 0.6, -0.75], col: 0xcfdcff, int: 0.62 }, fill: { dir: [0.5, 0.35, 0.8], col: 0x7f9cdc, int: 0.16 }, hemi: { sky: 0x6f8cd4, gnd: 0x2a3458, int: 0.20 }, env: { id: 'studio', k: 0.05 },
  fog: { col: 0x070b1c, sun: [0, 0, 0], dens: 0.0005, hk: 0, hy: 0, max: 0.7 }, rim: { col: 0xd6e4ff, int: 1.6, dir: [-0.4, 0.5, -1], p: 2.4 }, bg: 0x02030a,
  post: { exposure: 1.08, bloom: 0.5, bloomThr: 1.0, bloomWide: 0.5, sat: 1.1, con: 1.05, vig: 0.32 },
};
/** 片尾的机位：人在画面里从左走到右，镜头只跟一半。竖屏更窄，跟得多些 */
const endCam = (t, A) => { const tall = smooth((1.5 - A) / 1.0), u = clamp(walked(Math.max(0, t)) / walked(1e3)); return frameOn(V(roadX(t), 0, 0), { x: lerp(lerp(-0.30, 0.55, u), lerp(-0.08, 0.30, u), tall), y: lerp(-0.44, -0.40, tall), H: lerp(19, 17, tall), fov: 24, pitch: 0 }, A); };

/** 枝上的小花：五瓣，蛤白里透一点粉。sps 是一批枝的中线，每根撒 per 朵 */
function petals(sps, per) {
  const R = rng(77), P = [], A = [], g = new THREE.CircleGeometry(1, 20); for (const sp of sps) for (let i = 0; i < per; i++) { const u = 0.25 + 0.74 * R(), p = sp.center(u), a = R() * TAU, s = 0.045 + 0.05 * R(); P.push(p.x + Math.cos(a) * 0.05, p.y + (R() - 0.6) * 0.06, p.z + Math.sin(a) * 0.05 + 0.03, s); A.push((R() - 0.5) * 1.3, (R() - 0.5) * 1.3, R() * TAU, R()); }
  const q = new THREE.InstancedBufferGeometry(); q.index = g.index; for (const k of ['position', 'normal', 'uv']) q.setAttribute(k, g.attributes[k]); q.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(P), 4)); q.setAttribute('aA', new THREE.InstancedBufferAttribute(new Float32Array(A), 4)); q.instanceCount = P.length / 4;
  const m = new THREE.Mesh(q, fx({ add: false, transparent: false, depthWrite: true, side: THREE.DoubleSide, vdecl: 'attribute vec4 aP; attribute vec4 aA; varying float vS;', decl: 'varying float vS;', vs: '{ vS=aA.w; float an=atan(position.y,position.x), r=length(position.xy); float k=r*(.62+.38*abs(cos(an*2.5))); vec2 e=vec2(cos(an+aA.z),sin(an+aA.z))*k; vec3 z=normalize(vec3(aA.x,aA.y,1.)), x=normalize(cross(vec3(0.,1.,.01),z)), y=cross(z,x); p=aP.xyz+(x*e.x+y*e.y+z*(r*r*.35))*aP.w; n=z; }', fs: 'float r=length(vUv-.5)*2.; col=mix(vec3(.62,.30,.36),mix(vec3(.60,.56,.58),vec3(.66,.47,.52),vS),smoothstep(.05,.55,r)); col*=.85;' })); m.frustumCulled = false; return { root: m };
}

defineSet('pianwei', function* (stage) {
  const t0 = now(), root = new THREE.Group(), R = rng(31), add = (o, to = root) => { to.add(o.root || o); return o; }, ref = endCam(1e3, 2.2);
  const sky = add(makeSky(stage, { top: 0x050817, mid: 0x0a1230, bot: 0x04050d, midH: 0.5, gain: 0.75, stars: 11000, starK: 1.1, seed: 21, nebK: 0.5, cube: 384, nebula: { seed: 14, c1: 0x24407c, c2: 0x54437a, c3: 0xdfe2ff, c4: 0x4a5674, base: 0x02030a, band: [0.62, 1, 0.35], width: 0.34, dust: 0.9, fill: 0.10, coreGlow: 0.04, cores: [[0.3, 0.3, -1, 0.6, 0.5], [0.5, 0.0, -1, 0.5, 0.5]] } }));
  yield;
  // —— 路：眼前是平的一段，走到画右便弯进深处，在星海里来回折两折，越远越细。最左的那个弯只折到画面三分之一处：再往左是职员表，字不许压在路上
  const RP = [[-92, 3.6, 9], [-64, 2.0, 3], [-42, 0.95, 0.4], [-20, 0.15, 0], [0, -0.2, 0], [15, 0.1, 0], [22.5, 0.5, -3.5], [26.6, 1.5, -12], [27.4, 4, -28], [22, 7, -50], [13, 12, -80], [-1, 18, -125], [-24, 25, -195], [-44, 34, -270], [-48, 47, -330], [-32, 63, -400], [6, 81, -480], [66, 101, -580], [150, 124, -700]].map(([x, y, z]) => [x, y - 0.42, z]);
  const sp = spine({ pts: RP, seed: 5, gnarl: 0.085, flat: 0.8, radii: [0.58, 0.58, 0.64, 0.80, 1.0, 1.2, 1.4, 1.5, 1.6, 1.6, 1.4, 0.5] }), bm = branchMat(), am = auraMat();
  // 织网时把截面挤到眼前这一段来：近处转弯才圆，远处只剩一条线，疏些无妨。接头在画面外看不出：同一条曲线，只是采样疏密不同
  const UN = 0.15, VN = 0.62, uv = (v) => (v < VN ? v / VN * UN : UN + (v - VN) / (1 - VN) * (1 - UN)), road = { ...sp, len: sp.len * UN / VN, frame: (v) => sp.frame(uv(v)), rad: (v) => sp.rad(uv(v)), point: (v, a, o) => sp.point(uv(v), a, o), at: (v) => sp.at(uv(v)), center: (v) => sp.center(uv(v)) };
  let U1 = 0; while (sp.center(U1).x < 24) U1 += 0.002; // 前一段 x 单调，二分得准
  const uOf = (x) => { let a = 0, b = U1; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; sp.at(m).x > x ? (b = m) : (a = m); } return (a + b) / 2; };
  // 眼前这一段的小枝：朝后长的扬起来，朝前长的垂下去，都细，带叶带花。
  // 家在路底下的右边，人一路走，它就在路底下一路擦过去：CLR 往右，垂枝只留短短一截，也不挂灯，谁都不许横在那颗小太阳前面
  const CLR = -30, side = [], hang = []; { const r = rng(9), n = 26; for (let i = 0; i < n; i++) {
    const x = -58 + 82 * (i + r() * 0.8) / n, F = sp.frame(uOf(Math.min(x, 24))), e = i % 5 < 3 ? -1 : 1, clear = x > CLR; if (e > 0 && x > 5) continue;
    const L = e < 0 ? (clear ? 0.42 + r() * 0.30 : 1.6 + r() * 1.8) : 2.0 + r() * 2.8, a = F.p.clone().addScaledVector(F.S, e * 0.55).addScaledVector(F.U, e < 0 ? -0.42 : -0.1), d = F.S.clone().multiplyScalar(e * (e < 0 ? 0.35 : 1)).addScaledVector(F.T, 0.9 * (r() - 0.35)).addScaledVector(F.U, e < 0 ? 0 : 0.5 * r()).normalize(), dr = e < 0 ? 0.85 : 0.25 + r() * 0.3;
    const q = spine({ pts: [0, 1, 2, 3, 4].map((k) => { const v = k / 4; return a.clone().addScaledVector(d, L * v * (e < 0 ? 0.55 : 1)).add(V(0, L * ((e < 0 ? 0 : 0.4) * v - dr * v ** (e < 0 ? 1.3 : 2)), 0)); }), r0: e < 0 ? 0.034 : 0.075, r1: 0.008, seed: i, gnarl: 0.06 }); q.clear = clear; (e < 0 ? hang : side).push(q); } }
  // 横过路上头的一根：梢上那盏灯，悟空要跳起来够一够
  const LX = roadX(END.jump + 0.33) + 2.1, over = spine({ pts: [[LX - 4.6, -0.7, -0.6], [LX - 4.3, 1.2, -1.5], [LX - 2.9, 3.0, -1.5], [LX - 1.2, 3.75, -0.6], [LX, 3.45, -0.05]], r0: 0.15, r1: 0.025, seed: 3, gnarl: 0.15 });
  const tw = [...side.flatMap((s, i) => twigsOf(s, { n: 3, seed: i, u0: 0.35, len: 0.4, droop: 0.6, r: 0.4 })), ...hang.filter((s) => !s.clear).flatMap((s, i) => twigsOf(s, { n: 2, seed: i + 40, u0: 0.3, len: 0.35, droop: 0.9, r: 0.6 })), ...twigsOf(over, { n: 5, seed: 77, u0: 0.35, len: 0.3, droop: 0.5, r: 0.4 })], list = [{ sp: road, rad: 22, seg: 400, aura: 0.75, head: 1 }, ...[...side, ...hang, over].map((s) => ({ sp: s, rad: 7, seg: 14, aura: 0.8 })), ...tw.map((s) => ({ sp: s, rad: 5, seg: 8, aura: 0.8 }))];
  yield; const rg = branchGeo(list); { // 远处那两折路压暗：借枯枝的那一路暗色，只剩一层蓝灰和沿途的星屑。它是远景，不跟眼前的人和左边的字争
    const P = rg.attributes.position, B = rg.attributes.bake; for (let i = 0; i < P.count; i++) B.setX(i, 0.86 * smooth((-P.getZ(i) - 14) / 90)); bm.userData.u.uGone.value = 1; }
  add(mesh(rg, bm, { cast: false, receive: true, cull: false }));
  yield; const halo = add(new THREE.Mesh(auraGeo(list), am)); halo.frustumCulled = false; halo.renderOrder = 3;
  yield; const dust = add(stardust([{ sp }], 5200, 8)); add(leaves([...side, over, ...tw].map((s) => ({ sp: s })), 4)); add(leaves(hang.map((s) => ({ sp: s })), 9)); add(petals([...hang, ...side, over], 6));
  yield;
  // —— 灯与人家：近处挂在梢上，远处漂在星海里（画左留给字，稀一些）
  const NL = [], NW = [], FL = [], FW = []; for (const s of [...side, ...hang, ...tw.slice(0, side.length * 3)]) { const p = s.at(0.98); if (p.x > CLR || R() < 0.42) continue; const sz = 0.12 + R() * 0.07, len = 3.2 + R() * 5.5, w = len * 0.17, tint = TT[Math.floor(R() * 4)]; if (p.y > 0.2 && p.z > -0.5) continue; NL.push({ p: p.add(V(0, -sz * 1.5, 0)), s: sz, len, w, tint }); NW.push({ p: p.clone().add(V(0, -len, 0)), s: w * 0.94, kind: KD[Math.floor(R() * 5)], tint, seed: Math.floor(R() * 4) }); }
  // 远灯大小相仿、远近不一，近的大远的小，星海才有深浅；家的那一角（横屏在右下，竖屏的右下落在 0.14 一带）不许别的灯凑过来
  for (let i = 0; i < 300; i++) { const d = 170 + (R() ** 0.8) * 1500, x = lerp(-1.2, 1.4, R()), y = lerp(-0.95, 1.15, R()); if (x < -0.3 && R() < 0.6) continue; const len = 17 + R() * 17; const y2 = y - len / (ref.k * d); if (y2 < -0.34 && y2 > -0.55 && d < 700) continue; /* 人家别正好落在路面上，看着像路上的一堆东西 */ if (y2 < -0.42 && (x > 0.40 || (x > -0.02 && x < 0.32) || d < 620)) continue; if (d < 420 && R() < 0.5) continue; const s = 1.0 + R() * 0.8, w = len * 0.13, tint = TT[Math.floor(R() * 4)], p = inView(ref, x, y, d); FL.push({ p, s, len, w, tint, k: 0.8 }); FW.push({ p: p.clone().add(V(0, -len, 0)), s: w * 0.94, kind: KD[Math.floor(R() * 5)], tint, seed: Math.floor(R() * 6) }); }
  const L = add(lamps({ items: NL, detail: 0 })), W = add(worlds({ items: NW, detail: 0, smoke: false })); yield; const Lf = add(lamps({ items: FL, detail: 0, body: false })), Wf = add(worlds({ items: FW, detail: 0, smoke: false }));
  yield;
  const sw = new THREE.Group(); sw.position.copy(over.at(0.995)); add(sw); const Ls = lamps({ items: [{ p: V(0, -0.55, 0), s: 0.17, len: 2.6, w: 0.8, tint: 'bai' }], detail: 1 }); sw.add(Ls.root); { const g = new THREE.CylinderGeometry(0.008, 0.008, 0.42, 5); g.translate(0, -0.21, 0); sw.add(mesh(g, bm, { cast: false })); }
  // —— 星海：路底下、路后头大片的石青石绿，慢慢流
  const sea = add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), fx({ fog: 0, uniforms: { uG: { value: 0.36 } }, decl: 'uniform float uG;', fs: 'vec2 q=(vUv-.5)*vec2(4.,2.); float w=fbm3(vec3(q*vec2(1.1,2.2)+7.,uTime*.008)); float n=fbm3(vec3(q*vec2(1.5,3.6)+w*2.4+vec2(uTime*.006,0.),2.+uTime*.01)); float b=exp(-pow((q.y+.42-.22*sin(q.x*1.3+.6)-(w-.5)*.7)*1.9,2.)); vec3 qi=vec3(.040,.12,.42), lv=vec3(.035,.25,.21), pk=vec3(.24,.15,.27); col=mix(mix(qi,lv,smoothstep(.36,.68,w+.10*q.x)),pk,smoothstep(.52,.82,n)*.5)*b*(.25+1.5*n*n)*uG; col*=smoothstep(-1.9,-.2,q.x)*.75+.25; col*=smoothstep(2.,1.5,abs(q.x))*smoothstep(1.,.75,abs(q.y));' }))); sea.position.copy(inView(ref, 0, 0, 1000)); sea.scale.set(1000 * ref.k * 2.2 * 4, 1000 * ref.k * 4, 1); sea.renderOrder = -5;
  yield;
  // —— 家：一座小青山，头顶一颗橘红的小太阳。整部片子里它都在画面右下
  const hs = add(homeSun()), hw = add(worlds({ items: [{ p: [0, 0, 0], s: 1, kind: 'jia', seed: 1, yaw: 0, tint: [1, 0.62, 0.36] }], detail: 1, smoke: false })); // 和第八幕远远望见的是同一座山
  if (tool()) console.log(`# 构建 pianwei ${(now() - t0).toFixed(0)} ms，灯 ${NL.length}+${FL.length}`);
  let first = true;
  return {
    root, look: E_LOOK, LX, sky, roadY: (x) => sp.at(uOf(x)).y,
    reset() { const u = bm.userData.u; u.uGlow.value = 0.62; u.uStar.value = 1.6; am.uniforms.uAura.value = 0.75; if (first) { first = false; for (const x of [L, W, Lf, Wf, Ls, hw]) x.reset(); L.set({ breath: 0.5 }); Lf.set({ breath: 0.7 }); W.set({ lit: 1 }); Wf.set({ lit: 1 }); dust.set({ k: 1 }); hw.set({ lit: 1, gain: 2.6 }); } },
    set({ home, eye, homeR = 11, homeK = 1, laugh = 0, t = 0, swing = 0 } = {}) { hs.set({ p: home, r: homeR, k: homeK, laugh, t }); hw.root.position.copy(home).add(V(0, -4.5 * homeR, 0)); hw.root.scale.setScalar(2.05 * homeR); if (eye) hw.root.rotation.y = Math.atan2(eye[0] - home.x, eye[2] - home.z); /* 这座山的剪影是照着正面做的：始终面朝镜头 */ sw.rotation.z = swing; sw.rotation.x = swing * 0.3; Ls.set({ breath: 0.2 }); },
  };
});

export const endX = roadX; // 实验台凑近看人时用
export function runEnd(t, u, c) {
  const A = c.stage.aspect || 2.2, T = Math.max(0, t), m = endCam(T, A), J = END.jump, x = roadX(t), k = 1 - smooth((t - 62.6) / 2.0), Y = (X) => s.roadY(X) + 0.01, tall = smooth((1.5 - A) / 1.0);
  // 家跟着画面走，只比人慢一点点：它太远了，走多久都还在右下那个角上，从第一秒就完整
  // 那颗星：平时稳稳亮着；最后“噗”地抖一下，憋着笑，亮一亮又装没事
  const g = giggle(t, END.pu), ge = giggle.env ? giggle.env(t, END.pu) : 0, ku = clamp(walked(T) / walked(1e3)), hp = inView(m, lerp(lerp(0.84, 0.80, ku), lerp(0.60, 0.66, ku), tall), lerp(-0.66, -0.68, tall), 900).add(V(g * 3.2, Math.abs(g) * 2.0, 0));
  const hitT = J + 0.36, sw = t > hitT ? 0.62 * Math.exp(-(t - hitT) * 0.32) * Math.sin((t - hitT) * 3.4) : 0.03 * wob(t * 0.4, 5);
  const s = c.set('pianwei', { home: hp, eye: m.p.toArray ? m.p.toArray() : m.p, homeR: lerp(11, 8.5, tall) * (1 + 0.07 * g), homeK: 1 + 0.6 * ge, t, swing: sw });
  // —— 三个人：悟空走在前头，师父提着灯，白马跟着
  const see = win(t, J + 0.15, J + 3.2, 0.3, 0.6), q = c.actor('tangseng').at(x, Y(x), 0.1).face(90).stroll(walked(t), { k }).lantern({ side: 'R', lit: 1, swing: 0.3 * k + 0.05 }); q.head({ pitch: -16 * see + 2 * wob(t * 0.3, 4), yaw: 4 * wob(t * 0.2, 8) }); q.lamp(c, 0, 10, 12); c.light(1, [x - 1.6, 3.4, 4.2], 0xaec4ff, 16, 9); c.light(2, [x + 2.6, 3.2, -3.0], 0xdbe6ff, 22, 9); // 跟着人走的一前一后两盏冷灯，免得人和马糊进夜色里
 
  const h = c.actor('baima').at(x - 2.35, Y(x - 2.35), -0.12).face(90).walk(walked(t), {}, k).mood('温顺'); h.rein(q.point('handL'), 0.16);
  // 悟空：蹦跳着够那盏灯 → 灯晃起来 → 回头瞧一眼师父 → 规规矩矩走
  const crouch = win(t, J - 0.32, J + 0.06, 0.2, 0.08) + 0.8 * win(t, J + 0.66, J + 1.05, 0.06, 0.28), air = win(t, J, J + 0.68, 0.10, 0.14), peek = win(t, J + 1.5, J + 3.1, 0.3, 0.35), hold = win(t, J - 0.3, J + 1.0, 0.25, 0.3), wx = x + 2.1;
  const end = smooth((t - 64.9) / 0.9), w = c.actor('wukong').look('lu').at(wx, Y(wx), 0).face(lerp(90, 52, end)).walk(walked(t) * 1.0, {}, k * (1 - hold)).floor(Y(wx)); if (crouch > 0) w.pose('squat', 0.45 * crouch);
  w.hop(t, J, J + 0.68, 1.05); if (air > 0) w.arm('R', { p: [0.18, 1.15, 0.30], pole: [1, 0.2, 0], hand: 'open' }, air);
  w.head({ pitch: -30 * win(t, J - 1.6, J + 0.7, 0.4, 0.2) + 2 * wob(t * 0.4, 3), yaw: 150 * 0.45 * peek }); if (end > 0) w.gaze(hp, 0.8 * end); w.tail({ lift: 12 + 6 * wob(t * 0.35, 6), curl: 60 + 14 * Math.sin(t * 1.3), side: 16 * Math.sin(t * 0.9) });
  c.shadow([x + 0.3, 0.6, 0], 5); c.cam(m.p, m.l, lens(24, A)); c.hand(0.012, 0.2); c.clip(0.5, 4000);
}

// 备片时片头一秒只画两三张，照常规每张都算“跳转”、都要从一秒前预滚，尾巴和飘带便总在从头来。
// 所以只有头一张预滚，往后接着上一张的样子走
let shown = false;
export const EXTRAS = { title: { run: runTitle, dur: 60, get preroll() { if (tool() || !shown) { shown = true; return 0.9; } return 0; } }, end: { run: runEnd, dur: END.dur } };
