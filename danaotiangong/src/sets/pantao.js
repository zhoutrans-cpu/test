// 蟠桃园：银河就是一棵横卧的巨树。枝头每颗桃都朝下投一道细细的光，光的尽头有一户人家。
// 坐标：原点 = 悟空站的树杈平台（y=0 是枝背），相机多在 +z 一侧朝 -z 看；巨树横在身后 200 多米处，根在左、梢在右上；
// 脚下这根枝从左后方的主干伸过来，向右越来越细，最后弯进一团黑云底下（镜 4-3、4-4）。右侧那根朝前垂的大枝，就是被吃空的一枝。
import * as THREE from 'three';
import { defineSet } from '../engine/registry.js';
import { makeSky } from '../engine/sky.js';
import { fx, mat, mesh } from '../engine/mat.js';
import { V, TAU, clamp, lerp, smooth, rng, hash } from '../lib/util.js';
import { lamps, worlds } from './kit/lamp.js';
import { spine, branchGeo, auraGeo, branchMat, auraMat } from './kit/branch.js';
import { galaxy, mist, stardust, leaves, seaIsle, starlines, buildTaohe } from './kit/yinhe.js';
import { nieA } from './huaguo.js';

const TT = ['bai', 'bai', 'qing', 'fen'], KD = ['cun', 'cun', 'tian', 'dao', 'an'];
const LOOK = {
  key: { dir: [-0.5, 0.55, -0.75], col: 0xf2f0f4, int: 1.45 }, fill: { dir: [0.5, 0.2, 0.7], col: 0xa4b0dc, int: 0.16 }, hemi: { sky: 0x8a9cd8, gnd: 0x3a3a5a, int: 0.32 }, env: { id: 'studio', k: 0.16 },
  fog: { col: 0x070b1c, sun: [0, 0, 0], dens: 0.00035, hk: 0, hy: 0, max: 0.75 }, rim: { col: 0xcfdcff, int: 0.9, dir: [-0.3, 0.5, -1], p: 2.8 }, bg: 0x02030a,
  post: { exposure: 1.06, bloom: 0.46, bloomThr: 1.0, bloomWide: 0.5, sat: 1.1, con: 1.06, vig: 0.34 },
};

// ———————————————————————————————————————————— 树的骨架（只算一次，几个状态共用）
function growTree() {
  const R = rng(20), L = { far: [], near: [] }, trunk = spine({ pts: [[-790, -270, -500], [-540, -196, -410], [-335, -112, -335], [-150, -56, -285], [0, -30, -258], [112, -12, -252], [214, 20, -264]], radii: [74, 52, 41, 36, 32, 27, 17], seed: 4, gnarl: 0.2 });
  L.far.push({ sp: trunk, seg: 90, head: 1 });
  const limb = (pts, r0, r1, seed, o = {}) => { const s = { sp: spine({ pts, r0, r1, seed, gnarl: 0.2 }), rad: o.rad || 10, seg: o.seg || 34, ...o }; (o.near ? L.near : L.far).push(s); return s; };
  const jog = (a, d, len, droop, seed, n = 6, wig = 0.1) => { const r = rng(seed), out = [a.clone()]; for (let i = 1; i < n; i++) { const v = i / (n - 1); out.push(a.clone().addScaledVector(d, len * v).add(V((r() - 0.5) * len * wig, (0.10 * Math.sin(v * 3) - droop * v * v) * len + (r() - 0.5) * len * wig * 0.7, (r() - 0.5) * len * wig * 1.4))); } return out; };
  // 主枝：一半撑开树冠，一半垂进黑里。[主干位置, 粗, 途经点…]
  const mains = [
    [0.985, 17, [330, 92, -292], [446, 190, -330], [520, 300, -360], [560, 392, -384]], [0.97, 14, [345, 14, -242], [480, 26, -232], [620, -6, -240], [735, -76, -262]], [0.80, 15, [70, 66, -292], [104, 152, -330], [88, 244, -356], [24, 318, -366]],
    [0.56, 17, [-172, 34, -330], [-214, 122, -366], [-290, 204, -388], [-392, 246, -380]], [0.36, 18, [-362, -14, -380], [-428, 66, -416], [-528, 116, -420], [-648, 118, -400]], [0.42, 13, [-306, -176, -292], [-326, -252, -272], [-380, -326, -270]],
    [0.63, 13, [-74, -116, -232], [-36, -192, -216], [18, -262, -230], [70, -336, -252]], [0.68, 13, [6, 42, -262], [-24, 112, -248], [-78, 172, -238], [-156, 206, -242]], [0.88, 12, [206, 92, -300], [262, 172, -318], [350, 236, -300], [440, 262, -280]], [0.95, 12, [276, -44, -280], [342, -124, -300], [430, -190, -312], [524, -240, -300]],
    [0.22, 17, [-560, -80, -450], [-650, 0, -480], [-770, 40, -470]], [0.50, 9, [-190, -128, -240], [-186, -190, -190], [-200, -250, -170]], [0.74, 9, [36, 30, -220], [52, 62, -190], [96, 76, -168], [140, 66, -150]],
  ].map(([u, r0, ...pts], i) => limb([trunk.center(u), ...pts.map((p) => V(...p))], r0, 1.4, i + 2, { group: 0, seg: 40 }));
  // 被吃空的那一枝：从主干朝镜头右侧伸过来，再垂下去
  const big = limb([trunk.center(0.84), V(100, 24, -208), V(124, 58, -160), V(140, 66, -118), V(150, 46, -90), V(153, 6, -78), V(150, -52, -74)], 13, 1.3, 31, { group: 1, dead: 1, seg: 44, rad: 12 });
  const sub = [...mains.map((m, i) => [m, i]), [big, 99]].flatMap(([m, i]) => { const out = [], n = m.group ? 14 : 9; for (let j = 0; j < n; j++) { const u = lerp(m.group ? 0.24 : 0.2, 0.96, (j + R() * 0.6) / n), F = m.sp.frame(u), a = j * 2.4 + R(), d = F.S.clone().multiplyScalar(Math.sin(a)).addScaledVector(F.U, Math.cos(a) * 0.8 + 0.15).addScaledVector(F.T, 0.55).normalize(), len = m.sp.len * (m.group ? 0.26 : 0.33) * (0.6 + R() * 0.7) * (1.1 - 0.5 * u); out.push(limb(jog(F.p, d, len, 0.4 + R() * 0.4, i * 40 + j, 5, 0.14), Math.max(0.5, m.sp.rad(u) * 0.42), 0.32, i + j, { group: m.group, dead: m.dead, rad: 6, seg: 11, order: u, aura: 1.2 })); } return out; });
  // 挂灯点：小枝沿途与梢头
  const hang = []; for (const m of [...mains, big]) for (const u of [0.62, 0.74, 0.86, 0.95]) hang.push({ p: m.sp.at(u).add(V(0, -m.sp.rad(u) * 1.6, 0)), g: m.group, o: u });
  for (const s of sub) { const n = s.group ? 12 : 11; for (let j = 0; j < n; j++) { const u = lerp(0.18, 1, (j + R() * 0.9) / n), p = s.sp.center(Math.min(u, 1)); hang.push({ p: p.add(V((R() - 0.5) * 9, -s.sp.rad(u) - 1.2 - R() * 7, (R() - 0.5) * 9)), g: s.group, o: s.order * 0.7 + u * 0.3 }); } }

  // —— 近处：脚下这根枝，与它的邻枝
  const N = (pts, r0, r1, seed, o = {}) => { const s = { sp: spine({ pts, r0, r1, seed, gnarl: o.gnarl ?? 0.13, flat: o.flat || 0, radii: o.radii }), rad: o.rad || 14, seg: o.seg || 40, ...o }; L.near.push(s); return s.sp; };
  const home = N([[-168, 30, -150], [-112, 17, -78], [-62, 6, -34], [-28, 0.2, -8], [-9, -0.9, -0.6], [0, -0.98, 0], [10, -0.6, 1.5], [22, 1.0, 0.5], [35, 1.2, 4], [48, -1.4, 7.5], [57, -6.2, 10], [62, -13, 12.5], [63.5, -20, 14]], 0, 0, 8, { radii: [8, 6, 3.9, 3.1, 2.5, 1.95, 1.45, 1.06, 0.9, 0.75, 0.57, 0.34, 0.09], rad: 26, seg: 230, flat: 0.55, gnarl: 0.1, dissolve: 0.16 });
  const up1 = N([[2.6, -0.6, 0], [4.6, 1.8, -1.2], [5.2, 4.6, -2.4], [8.2, 6.6, -3.0], [13, 7.4, -2.4], [18.5, 6.4, -1.2]], 0.62, 0.1, 12, { seg: 60 });
  const up2 = N([[-3.6, -0.7, -0.2], [-6.2, 2.2, -2.2], [-7.2, 6.2, -4.6], [-11.5, 9.6, -5.2], [-18, 10.6, -4], [-25, 8.4, -2]], 0.7, 0.1, 13, { seg: 60 });
  const up3 = N([[24, 1.2, 0.8], [27, 3.4, -1.4], [29.5, 6.0, -2.2], [35, 7.6, -1.6], [42, 6.6, 0.4]], 0.5, 0.08, 14, { seg: 46 });
  const lo1 = N([[-14, -0.9, -2.2], [-17, -1.6, 1.6], [-23, -3.4, 5.2], [-31, -7, 7.4]], 0.55, 0.08, 15, { seg: 40 });
  const lo2 = N([[15, -0.2, 1], [18, -1.6, 4], [24, -4.2, 6], [30, -8.4, 6.6]], 0.45, 0.07, 16, { seg: 40 });
  // 镜 4-1 落幅的前景枝，从左上角探进来
  const fore = N([[-58, 46, 34], [-44, 33, 33], [-34, 27, 31.5], [-26, 25.4, 30], [-19.5, 24.8, 29.4]], 1.3, 0.12, 17, { seg: 50 });
  const tw = []; for (const [sp, n, len, sd, u0] of [[home, 22, 0.032, 1, 0.68], [up1, 8, 0.24, 2, 0.35], [up2, 9, 0.22, 3, 0.35], [up3, 7, 0.24, 4, 0.3], [lo1, 6, 0.26, 5, 0.3], [lo2, 6, 0.26, 6, 0.3], [fore, 6, 0.16, 7, 0.45]]) { const r = rng(sd * 77); for (let i = 0; i < n; i++) { const u = lerp(u0, 0.985, (i + r() * 0.7) / n), F = sp.frame(u), a = (i % 2 ? 1 : -1) * (0.7 + r() * 1.1), d = F.S.clone().multiplyScalar(Math.sin(a)).addScaledVector(F.U, Math.cos(a) * 0.55).addScaledVector(F.T, 0.6).normalize(), len2 = sp.len * len * (0.7 + r() * 0.7); if (sp === home && Math.abs(F.p.x) < 3.4) continue; const s = N(jog(F.p, d, len2, 0.5 + r() * 0.4, sd * 100 + i, 5, 0.12), Math.max(0.05, sp.rad(u) * 0.3), 0.022, i, { rad: sp === home ? 9 : 7, seg: sp === home ? 30 : 16, gnarl: 0.1 }); tw.push({ sp: s, host: sp }); } }
  // 4-3：挡在那颗橘红前面的叶影
  { const s = N([[57.2, -6.3, 10.1], [58.0, -8.5, 12.4], [58.2, -10.0, 13.05], [58.16, -10.7, 13.2]], 0.05, 0.012, 77, { rad: 7, seg: 20, gnarl: 0.1 }), q = N([[58.75, -7.3, 10.7], [59.2, -9.2, 12.6], [58.95, -10.3, 13.0]], 0.04, 0.01, 78, { rad: 7, seg: 16 }); tw.push(...[s, q, s, q, s, s].map((sp) => ({ sp, host: home }))); }
  const onHome = (x) => { let a = 0.05, b = 0.985; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; home.at(m).x < x ? (a = m) : (b = m); } return (a + b) / 2; };
  return { onHome, L, trunk, mains, big, sub, hang, home, up1, up2, up3, lo1, lo2, fore, tw };
}
let TREE; const tree = () => (TREE ??= growTree());

/** 主角摘的那几颗：4-2 沿途 8 颗（第 0 颗是全园最亮的白金桃），站位与桃一一对应 */
const HOPS = [
  { foot: ['up1', 0.62], peach: [0.62, 1.42, 0.55], tint: 'bai', s: 0.19 }, { foot: ['up1', 0.93], peach: [0.6, 1.2, 0.5], tint: 'qing', s: 0.12 }, { foot: ['home', 22.5], peach: [0.55, 1.36, 0.5], tint: 'fen', s: 0.12 }, { foot: ['up3', 0.5], peach: [0.6, 1.3, 0.45], tint: 'bai', s: 0.12 },
  { foot: ['up3', 0.86], peach: [0.5, 1.2, 0.5], tint: 'qing', s: 0.12 }, { foot: ['home', 40.5], peach: [0.55, 1.4, 0.45], tint: 'fen', s: 0.12 }, { foot: ['home', 44], peach: [0.6, 1.3, 0.5], tint: 'bai', s: 0.12 }, { foot: ['home', 47], peach: [0.6, 1.1, 0.4], tint: 'qing', s: 0.12 },
];
const HERO = V(-4.6, -2.3, 5.4), HLEN = 12.5;                      // 4-1 起幅那颗
const NEST = V(58.6, -10.6, 12.6);                                  // 4-3 黑云底下那颗橘红
const ISLE = V(30, 2, 420), VISIT = [V(-420, 60, 260), V(-520, 150, 330), V(-640, 250, 380)]; // 6-9 与 7-2 的特写处，都离树远远的

defineSet('pantao', function* (stage) {
  const t0 = performance.now(), T = tree(), root = new THREE.Group(), R = rng(9), add = (o) => { root.add(o.root || o); return o; };
  const sky = add(makeSky(stage, { top: 0x04060f, mid: 0x0a1026, bot: 0x03040a, midH: 0.5, gain: 0.7, stars: 5200, starK: 0.75, seed: 12, nebK: 0.55, nebula: { seed: 6, c1: 0x223a78, c2: 0x4a3a70, c3: 0xcfd8ff, c4: 0x46506e, base: 0x02030a, band: [0.35, 1, 0.1], width: 0.5, dust: 0.9, fill: 0.12, coreGlow: 0.05, cores: [[-0.6, 0.0, -1, 0.7, 0.6], [0.5, 0.35, -1, 0.5, 0.5]] } }));

  yield;
  // —— 枝干：远近各一份网格，同一套材质
  const bmN = branchMat(), amN = auraMat();
  yield;
  const gal = add(galaxy(T.L.far)), near = mesh(branchGeo(T.L.near), bmN, { cast: true, receive: true, cull: false }), nearA = (yield, new THREE.Mesh(auraGeo(T.L.near), amN));
  nearA.frustumCulled = false; nearA.renderOrder = 3; root.add(near, nearA);
  yield;
  const dustP = add(stardust(T.L.far.filter((o) => o.sp.rad(0) > 3), 15000, 5)), fog = add(mist(T, 46)), lv = add(leaves(T.tw, 5));

  yield;
  // —— 远处的灯与世界
  const clear = (p) => (p.x > -70 && p.x < 95 && p.y > -70 && p.y < 60 && p.z > -46) || p.z > 40, FL = [], FW = [], META = [];
  for (const h of T.hang) { if (clear(h.p)) continue; const d = clamp((-h.p.z - 40) / 260), s = lerp(0.6, 1.05, d) * (0.8 + R() * 0.45), len = lerp(18, 44, d) * (0.7 + R() * 0.7), w = len * lerp(0.095, 0.125, R()), extra = !h.g && META.length % 4 === 3, tint = TT[Math.floor(R() * 4)]; FL.push({ p: h.p, s, len, w, tint, k: 0.8 + R() * 0.5 }); FW.push({ p: h.p.clone().add(V(0, -len + w * 0.02, 0)), s: w * 0.94, kind: KD[Math.floor(R() * KD.length)], tint, seed: Math.floor(R() * 9) }); META.push({ g: h.g, o: h.o, extra, r: R(), back: R() < 0.9 }); }
  { const a = META.map((m, i) => i).filter((i) => META[i].g).sort((x, y) => META[x].o - META[y].o); a.forEach((i, j) => (META[i].o = (j + 0.5) / a.length)); }
  const Lf = add(lamps({ items: FL, detail: 0, body: false })), Wf = add(worlds({ items: FW, detail: 0, smoke: false }));

  yield;
  // —— 近处的灯与世界：挂在小枝梢上
  const NL = [], NW = [], blocked = (p, len) => (Math.abs(p.x) < 3.6 && Math.abs(p.z) < 3 && p.y > 0) || (p.x > -34 && p.x < 2 && p.z > -1 && p.z < 12) || HOPS.some((h) => Math.hypot(p.x - h._x, p.z - h._z) < 1.4);
  const at = (k, u) => T[k].at(k === 'home' ? T.onHome(u) : u); HOPS.forEach((h) => { h.at = at(...h.foot); h._x = h.at.x + h.peach[0]; h._z = h.at.z + h.peach[2]; h.p = h.at.clone().add(V(...h.peach)); });
  for (const { sp, host } of T.tw) for (const u of [0.55, 0.99]) { if (u < 0.9 && R() < 0.35) continue; const s = 0.11 + R() * 0.08, p = sp.center(u).add(V(0, -s * 1.55, 0)), len = 6.5 + R() * 9.5, w = len * (0.095 + R() * 0.03); if (blocked(p, len) || p.distanceTo(NEST) < 5.5) continue; const tint = TT[Math.floor(R() * 4)]; NL.push({ p, s: host === T.fore ? s * 1.7 : s, len: host === T.fore ? len * 1.7 : len, w: host === T.fore ? w * 1.7 : w, tint, k: 0.85 + R() * 0.3 }); const o = NL[NL.length - 1]; NW.push({ p: p.clone().add(V(0, -o.len, 0)), s: o.w * 0.94, kind: KD[Math.floor(R() * 5)], tint, seed: (R(), 1) }); }
  const Ln = add(lamps({ items: NL, detail: 1 })), Wn = add(worlds({ items: NW, detail: 1, smoke: true })); // 近灯底下的都用中模：灭了灯也还是一座座村子，不是几片黑荷叶。每种只做一个样子，靠朝向错开，省构建时间

  yield;
  // —— 主角桃：4-1 起幅、沿途 8 颗、橘红那颗
  const HL = [{ p: HERO, s: 0.17, tint: 'bai', len: HLEN, w: 1.62, seed: 0.31 }, ...HOPS.map((h, i) => ({ p: h.p, s: h.s, tint: h.tint, len: 9 + (i % 3) * 2.4, w: 1.15 + (i % 3) * 0.2 }))];
  const Lh = add(lamps({ items: HL, detail: 2 })), Wh = add(worlds({ items: [{ p: HERO.clone().add(V(0, -HLEN, 0)), s: 1.62, kind: 'cun', seed: 1, yaw: 0.4, tint: 'bai' }], detail: 2 })); yield; const Wp = add(worlds({ items: HOPS.map((h, i) => ({ p: h.p.clone().add(V(0, -HL[i + 1].len, 0)), s: HL[i + 1].w, kind: KD[i % 5], seed: 1, tint: h.tint })), detail: 1 }));
  const Lo = add(lamps({ items: [{ p: NEST, s: 0.056, tint: 'home', len: 60, w: 1.1, seed: 0.5 }], detail: 2 }));

  yield;
  // —— 用到才建的特写：6-9 的小岛，7-2 的三户
  let isle = null, visit = null;
  const needIsle = () => (isle ??= add(seaIsle(ISLE))), needVisit = () => { if (visit) return visit; const it = [['cun', 1.05, 2.75, 'bai', 2], ['niao', 0.82, 2.5, 'qing', 1], ['cao', 0.72, 2.3, 'bai', 1]].map(([kind, s, len, tint, seed], i) => ({ L: { p: VISIT[i], s: 0.13, tint, len, w: s * 1.06, seed: 0.2 + i * 0.3 }, W: { p: VISIT[i].clone().add(V(0, -len, 0)), s, kind, seed, tint, yaw: [0.5, 0.15, 0.3][i] } })); const g = { root: new THREE.Group(), L: lamps({ items: it.map((x) => x.L), detail: 2 }), W: worlds({ items: it.map((x) => x.W), detail: 2 }), it }; g.root.add(g.L.root, g.W.root); return (visit = add(g)); };
  const lines = add(starlines(420));
  // 4-1 落幅：全景里比镜头高的那些小世界看不见（只会露个黑底），它们的光柱就齐齐断在半空，把“光的尽头有一户人家”说反了。
  // 近处挑几十根一直拉到视平线以下，各落在一座亮着的小岛上；剩下没有岛接着的，下半截渐隐、整根减半。照 4-1 收尾的机位挑，只算一次
  let long = null;
  const needLong = () => { if (long) return long; const E = V(...cams['4-1'].d.p), F = V(...cams['4-1'].d.l).sub(E).normalize(), Rt = F.clone().cross(V(0, 1, 0)).normalize(), Up = Rt.clone().cross(F), TH = Math.tan((21 * Math.PI) / 180), bare = new Uint8Array(FL.length), cand = [];
    FL.forEach((f, i) => { const q = f.p.clone().sub(E), z = q.dot(F), dy = E.y - (f.p.y - f.len); if (dy / q.length() < 0.012) bare[i] = 1; if (!bare[i] || META[i].extra || z < 40) return; const x = q.dot(Rt) / z / TH / 2.2, y = q.dot(Up) / z / TH; if (Math.abs(x) < 0.97 && y < 1.0) cand.push({ i, z, x }); });
    cand.sort((a, b) => a.z - b.z); const pick = new Uint8Array(FL.length), li = [], wi = [], used = [];
    for (const { i, z, x } of cand) { if (li.length >= 44) break; const n = li.length, gap = n < 12 ? 0.10 : 0.028; if (used.some((u) => Math.abs(u - x) < gap)) continue; used.push(x); const f = FL[i], h = hash(i + 5), dn = n % 3 ? lerp(0.215, 0.315, h) : lerp(0.035, 0.105, h), foot = V(f.p.x, E.y - z * dn, f.p.z), w = z * lerp(n < 14 ? 0.026 : 0.018, 0.021, hash(i + 9)); // dn：岛在视平线下多少，躲开正中那根横枝
      pick[i] = 1; li.push({ ...f, len: f.p.y - foot.y, w, k: 1.15 }); wi.push({ p: foot.add(V(0, w * 0.02, 0)), s: w * 0.94, kind: ['cun', 'cun', 'dao', 'tian', 'an'][n % 5], tint: f.tint, seed: 1 }); }
    const g = { root: new THREE.Group(), L: lamps({ items: li, detail: 0, body: false }), W: worlds({ items: wi, detail: 1, smoke: false }), pick, bare }; g.root.add(g.L.root, g.W.root); return (long = add(g)); };

  const anchors = {
    platform: T.home.at(T.onHome(0)), wukong: V(0.55, 0, 0.1), taibai: V(-0.75, 0, -0.35), hero: HERO, heroWorld: HERO.clone().add(V(0, -HLEN, 0)), hops: HOPS.map((h) => ({ foot: h.at.clone(), peach: h.p.clone(), tint: h.tint })), best: HOPS[0].p,
    orange: NEST, seat: T.home.at(T.onHome(51)), hang: T.home.at(T.onHome(56)), big: T.big.sp.at(0.5), trunk: T.trunk.at(0.5), isle: ISLE, visit: VISIT, visitWorld: VISIT.map((p, i) => p.clone().add(V(0, -[2.75, 2.5, 2.3][i], 0))), up: T.up1.at(0.62), home: V(900, -420, -500),
  };
  yield;
  // 平台站位：贴着枝背取高度
  const onHome = (x) => T.home.at(T.onHome(x)); anchors.wukong = onHome(0.75); anchors.taibai = onHome(-0.55); anchors.edge = onHome(47); anchors.onHome = onHome;
  const EYE = NEST.clone().add(V(-0.95, 1.25, 3.0)), nie = nieA(EYE, NEST); anchors.eye = EYE;
  const cams = {
    '4-1': { a: { p: [-4.2, -1.92, 6.5], l: [-4.62, -2.42, 5.4], fov: 32 }, b: { p: [-2.7, -11.4, 12.0], l: [-4.5, -13.75, 5.4], fov: 36 }, c: { p: [1.6, 3.0, 13.5], l: [0.2, 1.3, 0], fov: 38 }, d: { p: [-6, 8.6, 46], l: [4.4, 8.2, -30], fov: 42 } },
    '捏A': nie, '全貌': { a: { p: [30, 40, 160], l: [10, 10, -260], fov: 44 }, b: { p: [-60, 70, 520], l: [-40, 6, -300], fov: 45 } }, '俯瞰': { a: { p: [-150, 300, 330], l: [-20, -30, -280], fov: 44 }, b: { p: [40, 200, 230], l: [40, -30, -280], fov: 46 }, c: { p: [-2.0, -11.9, 11.4], l: [-4.1, -13.7, 5.4], fov: 40 } },
    '6-9': { a: { p: [ISLE.x + 0.55, ISLE.y + 0.34, ISLE.z + 1.5], l: [ISLE.x, ISLE.y - 0.12, ISLE.z], fov: 30 }, b: { p: [ISLE.x + 2.5, ISLE.y - 13.75, ISLE.z + 4.3], l: [ISLE.x + 0.42, ISLE.y - 14.55, ISLE.z + 0.5], fov: 30 }, c: { p: [ISLE.x + 3.6, ISLE.y - 10.5, ISLE.z + 14.5], l: [ISLE.x - 2.2, ISLE.y - 10.4, ISLE.z], fov: 46 } },
    '7-2': Object.assign([{ p: [1.3, -0.75, 4.7], l: [-0.12, -1.32, 0], fov: 40 }, { p: [0.62, -1.88, 1.3], l: [-0.20, -1.70, 0], fov: 40 }, { p: [0.42, -1.86, 1.2], l: [-0.16, -1.74, 0], fov: 40 }].map((k, i) => ({ p: VISIT[i].clone().add(V(...k.p)).toArray(), l: VISIT[i].clone().add(V(...k.l)).toArray(), fov: k.fov })), { stand: [[-0.8, -1.15, 0.1], [-0.98, -2.62, -0.7], [-0.75, -2.35, -0.55]] }),
  };
  const all = [Lf, Wf, Ln, Wn, Lh, Wh, Wp, Lo]; let st;
  const S0 = { lit: 1, eaten: 0, missing: false, full: false, wave: null, wake: null, waveFrom: [-60, 260, 620], gone: null, nearLit: null, orange: 1, wide: 0, pick: 0, pickTo: null, heroLit: 1, isle: null, visit: null, dash: 0, breath: 0.6, cone: 1, mist: 1, wood: 1, heroW: 1, heroSpot: 0, near: true, far: 1, nebK: 1, starK: 1, skyRot: 0, land: null }; // wood 只压远处枝干与雾、不压灯；heroW 4-1 主桃光柱的宽窄（0 不画）、heroSpot 小村只亮光柱脚下那一圈；nebK starK 星云与星点的倍率、skyRot 转动天空（7-2 越走越空）；land 0..1 全景里每根光柱都有着落：近处几十根拉长落到亮着的小岛上，没有岛的下半截渐隐、减半（4-1 拉开时用；不写就是旧样）
  const src = V(), ctl = V();
  console.log(`# 构建 pantao ${(performance.now() - t0).toFixed(0)} ms 远灯 ${FL.length} 近灯 ${NL.length}`);
  return {
    root, look: LOOK, anchors, cams, sky, tree: T, nieA, get isle() { return needIsle(); }, get visit() { return needVisit(); },
    reset() { st = { ...S0 }; for (const x of all) x.reset(); isle?.reset(); if (visit) { visit.L.reset(); visit.W.reset(); } { const u = bmN.userData.u; u.uGlow.value = 1; u.uStar.value = 1; } amN.uniforms.uAura.value = 1; for (const o of [gal.root, near, nearA, dustP.root, fog.root, lv.root]) o.visible = true; lines.root.visible = false; if (isle) isle.root.visible = false; if (visit) visit.root.visible = false; if (long) { long.L.reset(); long.W.reset(); long.root.visible = false; } },
    set(o = {}, c) {
      Object.assign(st, o); const e = st.missing ? 1 : clamp(st.eaten), lit = clamp(st.lit), W = st.wave, N1 = META.length;
      // 远灯：吃空的一枝按次序灭；full 时当年没有的也长出来；wave 时一颗颗飞回来挂稳，光锥落下，世界才亮
      const q = (i) => { if (W === null) return 1; const m = META[i]; return m.back ? clamp((clamp(W) * 1.22 - m.r) / 0.22) : 1; };
      const on = (i) => { const m = META[i]; if (st.wide > 0.5 && FL[i].p.z > -120) return 0; if (m.g && !st.full && e > 0) return 1 - smooth((e * 1.04 - m.o) / 0.035); return m.extra && !st.full ? 0 : 1; };
      const kk = new Float32Array(N1), qq = new Float32Array(N1); for (let i = 0; i < N1; i++) { qq[i] = q(i); kk[i] = on(i) * lit; }
      if (st.wake !== null) { let a = 1e9, b = -1e9; const X = FL.map((f) => f.p.x - 0.35 * f.p.y); for (const x of X) { a = Math.min(a, x); b = Math.max(b, x); } for (let i = 0; i < N1; i++) kk[i] *= smooth((clamp(st.wake) * 1.12 - 0.72 * (X[i] - a) / (b - a) - 0.28 * META[i].r) / 0.10); } // wake 0..1：灯都挂在原处，从左上往右下一颗接一颗亮起来（8-4）；不写就全亮，旧用法不变
      const ld = st.land === null ? null : needLong(), lk = clamp(st.land ?? 0); if (ld && lk > 0) for (let i = 0; i < N1; i++) kk[i] *= ld.pick[i] ? 1 - lk : ld.bare[i] ? 1 - 0.5 * lk : 1;
      src.set(...st.waveFrom);
      Lf.set({ k: +st.far, halo: lerp(1, 0.5, st.wide), grain: lerp(1, 0.62, st.wide), breath: st.breath, cone: st.cone * lerp(1.25, 2.6, st.wide), fade: ld && lk > 0 ? (i) => ld.bare[i] * lk : undefined, each: (i) => kk[i] * smooth(qq[i] * 12), drop: (i) => smooth((qq[i] - 0.72) / 0.28), move: W === null ? undefined : (i, p) => { const k = 1 - Math.pow(1 - clamp(qq[i] / 0.72), 2.2); if (k >= 1) return; const h = hash(i), x = p.x, y = p.y, z = p.z; ctl.set(lerp(src.x, x, 0.5) + (h - 0.5) * 160, Math.max(src.y, y) * 0.8 + 60 * hash(i + 7), lerp(src.z, z, 0.62)); const a = (1 - k) ** 2, b = 2 * (1 - k) * k, d = k * k; p.set((src.x + (h - 0.5) * 60) * a + ctl.x * b + x * d, (src.y + (hash(i + 3) - 0.5) * 50) * a + ctl.y * b + y * d, (src.z + (hash(i + 5) - 0.5) * 60) * a + ctl.z * b + z * d); } });
      Wf.set({ each: (i) => (META[i].extra && !st.full ? -1 : kk[i] * smooth((qq[i] - 0.9) / 0.1)), frost: 1, gain: 1.7, below: 1 });
      const nl = st.nearLit ?? lit, nw = (i) => (W === null ? 1 : smooth((clamp(W) * 1.25 - 0.62 - 0.4 * hash(i + 3)) / 0.16)); Ln.set({ breath: st.breath, cone: st.cone, each: (i) => nl * nw(i) }); Wn.set({ lit: 1, frost: 1, each: (i) => nl * nw(i) });
      const g = (i) => (st.gone ? 1 - clamp(st.gone[i] ?? 0) : 1); Lh.set({ breath: st.breath * 0.5, cone: st.cone * 1.9, each: (i) => nl * (i ? g(i - 1) * nw(i) : st.heroLit), width: (i) => (i ? 1 : st.heroW), drop: (i) => (i || st.heroW > 0.02 ? 1 : 0) }); Wh.set({ lit: nl * st.heroLit, frost: 1, gain: 1.35, spot: st.heroSpot }); Wp.set({ frost: 1, each: (i) => nl * g(i) * nw(i + 1) });
      // 橘红那颗：pick 0..1 沿着视线从枝上挪到指间，大小按远近折算，所以画面上看不出它动过
      const pk = clamp(st.pick), to = st.pickTo ? V(...(st.pickTo.isVector3 ? st.pickTo.toArray() : st.pickTo)) : null; Lo.set({ k: st.orange, cone: st.orangeCone ?? 1 - pk, breath: 0.35, halo: 1.1, move: (i, p) => { if (to) p.lerp(to, pk); } });
      const fk = +st.far, glow = lerp(0.34, 1, lit) * (st.full ? 1.15 : 1) * fk * (W === null ? 1 : lerp(0.42, 1, smooth(clamp(W * 1.1)))) * (st.wake === null ? 1 : lerp(0.30, 1, clamp(st.wake))); gal.set({ k: glow * st.wood, gone: smooth(st.full ? 0 : e) }); bmN.userData.u.uGlow.value = amN.uniforms.uAura.value = lerp(0.3, 1, nl); dustP.set({ k: glow * st.wood }); fog.set({ k: st.mist * glow * st.wood, sun: c });
      gal.root.visible = dustP.root.visible = fog.root.visible = Lf.root.visible = Wf.root.visible = st.far > 0; near.visible = nearA.visible = lv.root.visible = Ln.root.visible = Wn.root.visible = Lh.root.visible = Wh.root.visible = Wp.root.visible = Lo.root.visible = st.near;
      if (st.isle !== null) { needIsle().root.visible = true; isle.set({ lit: 0, ...st.isle }); } if (st.visit !== null) { needVisit().root.visible = true; visit.L.set({ breath: 0.25, cone: 1.5 }); visit.W.set({ gain: 1.7 }); }
      sky.u.uNebK.value = 0.55 * st.nebK; sky.u.uStarK.value = 0.75 * st.starK; sky.u.uRot.value = st.skyRot;
      if (ld) { ld.root.visible = lk > 0.01 && st.far > 0; ld.L.set({ k: +st.far, breath: st.breath, cone: st.cone * 1.35, each: () => lk * lit }); ld.W.set({ lit: 1, frost: 1, gain: 2.3, below: 1, each: () => lk * lit }); }
      if (st.dash > 0) { lines.root.visible = true; lines.set({ k: st.dash, t: c?.t ?? 0, dir: st.dashDir, at: st.dashAt }); }
    },
  };
});

// ———————————————————————————————————————————— 桃核与黑掉的小世界（6-2 中段；8-1 也可用 sprout 让核里亮起一点芽）
defineSet('taohe', buildTaohe);
