// 东海龙宫。外景：悬在太空的一颗水球，金柱贯穿两极；内景：珊瑚柱林立的水下大殿，殿心一根望不到头的金柱。
import * as THREE from 'three';
import { defineSet } from '../engine/registry.js';
import { makeSky } from '../engine/sky.js';
import { clamp, smooth, at, V, rng, TAU } from '../lib/util.js';
import { bakeSky, seaBall, seaDrops, iceRing, crownDrops, waterSheet } from './kit/shuiqiu.js';
import { goldLine, climb, rushStaff } from './kit/jinxian.js';
import * as D from './kit/shuidian.js';
import './kit/pengshui.js';
import { Drops } from './kit/shuiqiu.js';
import { coralGeo } from './kit/nature/sea.js';
import { shafts } from './kit/nature/sea.js';
import { instanced, M4 } from './kit/nature/core.js';
import { coralMat } from './kit/nature/sea.js';
import { mesh, fx } from '../engine/mat.js';

const R = 100; // 海的半径。外景自成一套尺度，球心在原点
const SKY = { top: 0x02040c, mid: 0x04101f, bot: 0x02040a, midH: 0.5, stars: 9000, starK: 1.15, seed: 23, nebula: { c1: 0x1d5f86, c2: 0x3b3f8a, c3: 0xbfe6f0, c4: 0x2f7f86, c5: 0x5a4a92, base: 0x010207, band: [-0.55, 1, 0.35], width: 0.34, amount: 1.15, dust: 1, scale: 1.7, fill: 0.06, rim: 0.9, coreGlow: 0.35, cores: [[0.75, 0.25, -0.8, 0.8, 0.5], [-0.8, -0.1, -0.7, 0.5, 0.4], [0.2, 0.6, 0.8, 0.6, 0.5]] } };

const OUT = { key: { dir: [-0.55, 0.62, -0.38], col: 0xeaf6ff, int: 5.2 }, fill: { dir: [0.7, -0.1, 0.6], col: 0x2f6f9a, int: 0.35 }, hemi: { sky: 0x6fa8c8, gnd: 0x0c1c2c, int: 0.35 }, env: { id: 'studio', k: 0.35 }, fog: { col: 0x04101c, dens: 0, hk: 0, hy: 0 }, rim: { col: 0xa8e0f0, int: 0.8, p: 3 }, bg: 0x010208, post: { exposure: 1, bloom: 0.55, bloomThr: 1.1, bloomWide: 0.6, vig: 0.34, sat: 1.1 } };

const INN = { key: { dir: [-0.34, 0.9, -0.36], col: 0xb4f2ff, int: 3.4 }, fill: { dir: [0.7, 0.1, 0.5], col: 0x2a8a9a, int: 0.5 }, hemi: { sky: 0x2f8c98, gnd: 0x04161c, int: 0.75 }, env: { id: 'longgong', k: 0.7 }, fog: { col: 0x05303a, sun: [0.02, 0.16, 0.18], dens: 0.0125, hk: 0, hy: 0, max: 0.97, dir: [-0.34, 0.9, -0.36] }, rim: { col: 0x9ff0f0, int: 0.9, p: 3 }, bg: 0x04202a, post: { exposure: 1.05, bloom: 0.6, bloomThr: 0.95, bloomWide: 0.65, vig: 0.38, sat: 1.08 } };

// —— 内景的平面：人站在原点（面向 -z 就是金柱）；大道沿 z 轴，两侧珊瑚柱。z=30 是 2-1 两人照面的地方，z=8 是宝座
const COLS = [[-15, 52], [15, 50], [-16, 33], [16, 32], [-14.5, 13], [15.5, 14], [-32, 44], [33, 42], [-31, 20], [32, 22], [-34, -4], [35, -2], [-52, 30], [54, 26], [-17, -20], [19, -22], [-34, -40], [36, -38], [-13, -58], [14, -60], [-60, -10], [62, -14]];
const STOP = [[0, 0.0225], [0.3333, 2.2], [0.6666, 10], [1, 30]]; // 金柱三次收缩的半径（米）
export const pillarR = (k, R0 = 30) => { k = clamp(k); for (let i = 1; i < 4; i++) if (k <= STOP[i][0] + 1e-4) { const [a, x] = STOP[i - 1], [b, y0] = STOP[i], y = i === 3 ? R0 : Math.min(y0, R0 * 0.7), x1 = i === 3 ? Math.min(x, R0 * 0.7) : x; return Math.exp(Math.log(x1) + (Math.log(y) - Math.log(x1)) * ((k - a) / (b - a))); } return R0; };

function* buildInner(stage) {
  const root = new THREE.Group(), add = (o) => (root.add(o.root || o), o); root.visible = false;
  stage.defEnv('longgong', { top: 0x2a8f9c, mid: 0x0c4450, bot: 0x020c12, soft: [{ dir: [-0.3, 1, -0.3], col: 0xc8ffff, int: 9, size: 0.42 }, { dir: [0.9, 0.12, 0.4], col: 0x3fb0c0, int: 3, size: 0.4 }, { dir: [-0.9, 0.05, 0.5], col: 0xffdc9a, int: 2, size: 0.32 }] });
  const dome = add(D.waterDome()), pil = add(D.pillar(stage)), line = add(goldLine());
  const fl = new THREE.CircleGeometry(130, 90); fl.rotateX(-Math.PI / 2); const fm = D.floorMat(); add(mesh(fl, fm, { cast: false }));
  yield;
  const cms = [D.columnMat(0x0d4a4e, 0xb4ecd8, 0x1a5a58), D.columnMat(0x4e1034, 0xeaa8b4, 0x6a2038)]; for (let v = 0; v < 2; v++) { const M = COLS.filter((_, i) => i % 2 === v).map(([x, z], i) => M4([x, 0, z], [0, i * 1.7 + v, 0], [1 + 0.25 * Math.sin(i * 3), 1 + 0.12 * Math.sin(i * 5 + v), 1 + 0.25 * Math.sin(i * 3)])); add(instanced(D.coralColumn({ seed: 3 + v * 4 }), cms[v], M, { cast: false })); }
  yield;
  add(D.reef(COLS.slice(0, 12).map(([x, z]) => [x, z, 3.0]), { n: 9, seed: 2 }));
  const lampAt = []; COLS.slice(0, 14).forEach(([x, z], i) => { const s = Math.sign(x), a = i * 2.1; lampAt.push({ p: [x - s * 2.1, 5.2 + (i * 37 % 5) * 1.2, z + 1.2], s: 0.8, yaw: s > 0 ? -1.2 : 1.2, tilt: 0.25 }, { p: [x + Math.cos(a) * 4.2, 0.15, z + Math.sin(a) * 4.2], s: 1.1, yaw: a, tilt: -0.35 }); });
  lampAt.push({ p: [0.78, 3.12, 30], s: 0.62, yaw: 0, tilt: 0, roll: Math.PI, open: 0.95, glowZ: -1.2 }); // 2-1 悟空倒挂时脚勾着的那一盏（吊着，口朝下）。光晕挪到他身后去：原来那片光正好切在他手臂上，伸出来的一截没被罩住，成了一块滑来滑去的深色补丁
  yield;
  const lamps = add(D.shellLamps(lampAt)); const J = []; for (let i = 0; i < 46; i++) { const a = i * 2.4, r = 9 + 44 * Math.sqrt((i + 0.5) / 46), x = Math.cos(a) * r, z = 14 + Math.sin(a) * r; if (Math.abs(x) < 4 && z > 26) continue; J.push({ p: [x, 6 + ((i * 53) % 29), z], s: 0.35 + 0.75 * ((i * 31) % 17) / 17, seed: ((i * 71) % 97) / 97 }); }
  yield;
  const jel = add(D.jellies(J)), th = add(D.throne()); th.root.position.set(0, 0, 8);
  const coilPath = []; for (let i = 0; i <= 56; i++) { const u = i / 56, a = 0.4 + u * Math.PI * 2 * 2.82, r = 10.8 - 2.2 * u + 1.2 * Math.sin(a * 1.31); coilPath.push(V(Math.cos(a) * r, 0.9 + 4.6 * u * u + 0.8 * u * Math.sin(a * 1.7 + 1), 4 + Math.sin(a) * r * 0.7)); } coilPath.push(V(-9.6, 3.6, 13), V(-6.8, 1.7, 21), V(-3.2, 0.75, 26.6), V(-1.35, 0.7, 29.2), V(-0.62, 0.85, 29.86)); // 三圈盘完，前端贴着地游过来，接进龙王的袍子底下
  yield;
  const coil = add(D.dragonCoil({ path: coilPath, R: 0.85, neck: 0.72 })); coil.visible = false;
  yield;
  const fish = add(D.fishSchool([{ r: 40, y: 7, n: 60, s: 1.1, a: 0.6, arc: 0.7 }, { r: 38, y: 15, n: 50, s: 0.9, a: 3.4, arc: 0.6 }, { r: 44, y: 24, n: 60, s: 1.2, a: 5, arc: 0.9 }])); fish.root.position.set(0, 0, -20);
  const sh = add(shafts({ n: 16, box: [70, 70], h: 62, w: [1.6, 6], dir: [-0.34, 0.9, -0.36], col: 0x8fe8f2, k: 0.3, seed: 4 })); sh.root.position.z = 6;
  // 单独一颗好气泡（2-1 两张脸中间那颗）：薄壁、亮边、一弯窗光，里头倒着一点点大殿
  const bub = add(mesh(new THREE.SphereGeometry(1, 64, 40), fx({ add: true, uniforms: {}, decl: 'uniform vec3 uKeyDir;', vs: 'float wb=sin(p.y*3.+uTime*6.)*.03+sin(p.x*4.-uTime*5.)*.025; p*=1.+wb; p.y*=.94;', fs: 'vec3 n=normalize(vNW); float nv=clamp(dot(n,vView),0.,1.), e=pow(1.-nv,2.6); vec3 ir=.5+.5*cos(6.2831*(vec3(0.,.33,.62)+nv*1.6+n.y*.3)); vec3 r=reflect(-vView,n); float h1=smoothstep(.90,.975,dot(r,normalize(vec3(-.45,.75,.55)))), h2=smoothstep(.95,.99,dot(r,normalize(vec3(.5,-.62,.6)))); col=mix(vec3(.55,.95,.95),ir,.28)*e*1.25+vec3(1.,1.,.95)*h1*2.4+vec3(.6,1.,.95)*h2*.8+vec3(.05,.12,.12)*(1.-nv)+vec3(.02,.035,.035); a=1.;' }), { cast: false, receive: false, order: 6 })); bub.visible = false;
  return { root, bub, dome, fm, pil, line, lamps, jel, th, coil, fish, sh };
}

// —— 近景：海散开以后，人就飘在这些水珠中间。人的位置是世界原点附近，远处那片海由参数 at 挪到身后
function buildNear(stage, cube) {
  const root = new THREE.Group(), r = rng(77), L = []; root.visible = false;
  const free = (x, y, z, s) => { if (Math.hypot(x, y - 0.1) < 1.15 + s && z > -3.5) return false; for (const [a, b, c, q] of [[-1.75, 0.1, 1.3, 1.75], [1.75, 0.1, 1.2, 1.5]]) if (Math.hypot(x - a, y - b, z - c) < q + s) return false; return true; };
  for (let i = 0; i < 900 && L.length < 620; i++) { const z = 7.6 - 40 * r() ** 1.35, w = 5 + (9.5 - z) * 0.62, x = (r() - 0.5) * 2 * w, y = (r() - 0.5) * w * 1.05, k = r(), s = k > 0.955 ? 0.55 + 0.75 * r() : k > 0.78 ? 0.17 + 0.3 * r() : 0.025 + 0.12 * r() ** 2; const s2 = z > 4 ? s * 0.55 : s; if (!free(x, y, z, s2)) continue; L.push({ p: [x, y, z], from: [x * 0.5 - 22, y * 0.5 + 6, z - 95 - 60 * r()], r: s2, delay: 0.75 * clamp((z + 32) / 40) * (0.6 + 0.4 * r()) }); }
  const field = new Drops(cube, L, { order: 1 }), hero = new Drops(cube, [0, 1, 2, 3, 4, 5].map((i) => ({ p: [0, -99, 0], r: 0.0001, sx: 0.3 + i * 0.11, sy: 0.2 + i * 0.13 })), { dyn: true, order: 1 });
  const cup = [{ p: [0, -99, 0], r: 0.0001, sx: 0.41, sy: 0.63 }], back = new Drops(cube, cup, { layer: 1, push: -0.9, dyn: true, order: 1 }), front = new Drops(cube, cup, { layer: 2, push: 0.9, dyn: true, order: 5 }), rush = rushStaff(); root.add(field.root, hero.root, back.root, front.root, rush.root);
  // 金线冲天的那一路：上下四百米的一柱水珠，离金线近的小、远的大
  const C = []; for (let i = 0; i < 900; i++) { const a = r() * TAU, y = -6 + 520 * r() ** 1.5, d = 1.1 + 26 * r() ** 1.6, s = Math.min(d * 0.32, 0.05 + 2.4 * r() ** 3); C.push({ p: [Math.cos(a) * d, y, Math.sin(a) * d], r: s }); } const column = new Drops(cube, C, { order: 1 }); root.add(column.root);
  // 满殿的宝贝：珊瑚、贝壳灯、珍珠，各自慢慢翻滚
  const tre = new THREE.Group(), T = []; const put = (o, p, s, w) => { const g = new THREE.Group(); g.add(o); o.scale?.setScalar(s); g.position.set(...p); tre.add(g); T.push({ g, p, w }); }; const cg = coralGeo({ seed: 5, levels: 4 }), cg2 = coralGeo({ seed: 9, fan: 1, levels: 4 }), ca = coralMat({ c1: 0x4a0a24, c2: 0xd2688a, freq: 9, caustic: 0.2, sss: 0x501028 }), cb = coralMat({ c1: 0x0c4a4c, c2: 0x9fe0cc, freq: 9, caustic: 0.2, sss: 0x206050 }); cg.translate(0, -0.45, 0); cg2.translate(0, -0.45, 0);
  put(mesh(cg, ca), [-3.05, 0.75, 0.5], 1.25, [0.10, 0.23, 0.05]); put(mesh(cg2, cb), [3.7, 1.35, -1.6], 1.5, [0.07, -0.16, 0.12]); put(mesh(cg, cb), [-5.6, -1.7, -4.5], 1.7, [0.12, 0.1, -0.1]); put(mesh(cg2, ca), [5.4, -1.8, -3.0], 1.6, [-0.09, 0.14, 0.1]);
  const lam = (p, s, w) => { const x = D.shellLamps([{ p: [0, -0.4, 0], s: 1, open: 0.9 }]); put(x.root, p, s, w); return x; }; lam([-0.35, 1.45, -2.4], 0.42, [0.16, 0.2, 0.1]); lam([4.2, -0.1, 0.6], 0.36, [-0.13, 0.17, 0.2]); const hug = mesh(cg, ca); hug.visible = false; root.add(tre, hug);
  return { root, field, column, hero, back, front, tre, set(p, t) {
    rush.root.visible = !!p.rush; if (p.rush) rush.set({ t, ...p.rush }); hug.visible = !!p.hug; if (p.hug) { hug.position.set(...p.hug.p); hug.rotation.set(...(p.hug.rot || [0, 0, 0])); hug.scale.setScalar(p.hug.s ?? 1); }
    column.root.visible = p.column > 0; if (p.column > 0) column.set({ t, grow: p.column, wob: 0.05, cov: 0.35, vol: 0.4, drift: 0.4, org: p.columnAt, glow: p.glowAt, def: 1, part: p.rush ? [0, 0, p.rush.y1, 1.6 * (p.rush.k ?? 1)] : null });
    field.set({ t, go: p.nearGo, wob: 0.05, def: 1, cov: 0.35, vol: 0.35, drift: 0.5, glow: p.glowAt }); const H = p.heroes || []; for (let i = 0; i < 6; i++) { const h = H[i]; h ? hero.put(i, h[0], h[1], h[2], h[3]) : hero.put(i, 0, -999, 0, 0.0001); } hero.set({ t, wob: 0.045, def: 0.35, cov: 0.35, vol: 0.4, drift: 0, glow: p.glowAt });
    const f = p.fish; back.root.visible = front.root.visible = !!f; if (f) { const q = f.r ?? 0.6; for (const x of [back, front]) { x.put(0, f.p[0], f.p[1], f.p[2], q); x.set({ t, wob: 0.035, def: 0.5, cov: 0.3, vol: 0.3, drift: 0, glow: p.glowAt }); } } // 只管那颗水球，里头的鱼由镜头用 c.actor('yu') 放进去
    tre.visible = p.treas > 0; T.forEach(({ g, p: a, w }, i) => { const k = p.treas; g.position.set(a[0], a[1] - (1 - k) * 3 + Math.sin(t * 0.5 + i) * 0.08, a[2] - (1 - k) * 6); g.rotation.set(w[0] * t + i, w[1] * t + i * 2, w[2] * t); g.scale.setScalar(k); });
  } };
}

defineSet('longgong', function* (stage) {
  const T0 = performance.now(), root = new THREE.Group(), out = new THREE.Group(); root.add(out);
  const sky = makeSky(stage, SKY); root.add(sky.root); const cube = bakeSky(stage, sky.root);
  yield;
  const ball = seaBall(cube); ball.root.scale.setScalar(R); yield; const drops = seaDrops(cube, R), ring = (yield, iceRing()), PERCH = V(0, 7, 152), up = climb(), ENTRY = V(-0.2, 0.93, 0.31).normalize().multiplyScalar(R), crown = crownDrops(cube, ENTRY, R), veil = waterSheet(cube, { P: ENTRY, R }), swirl = waterSheet(cube, { kind: 'heal', R }); up.root.visible = false; out.add(up.root, ring.floe, crown.root, veil.root, swirl.root, ball.root, drops.root, ring.root);
  yield;
  const north = goldLine(), south = goldLine(), lance = goldLine(); out.add(north.root, south.root, lance.root);
  const inn = yield* buildInner(stage), near = (yield, buildNear(stage, cube)); root.add(inn.root, near.root);
  const def = { seaTint: 0xffffff, foot: 0, footR: 4.2, pr: 30, zf: -0.42, span: [-4, 92], glow: 1, dim: null, throne: true, coil: false, lamps: 1, shafts: 1, jelly: 1, mode: 'out', t: null, float: 0, ring: 0, heal: 0, pillar: 1, wave: 1, jig: 0, lance: null, beam: 1, splash: 0, at: [0, 0, 0], near: false, nearGo: 1, fish: null, heroes: null, glowAt: null, treas: 0, column: 0, columnAt: [0, 0, 0], perch: false, climb: null, bub: null, rush: null, hug: null };
  function setInner(p, t, c) {
    c.look(INN); const r = pillarR(p.pillar, p.pr), z = p.zf - r, thin = r < 0.06, dim = p.dim ?? smooth(1 - p.pillar / 0.3), g = 1 - 0.55 * dim;
    inn.pil.root.visible = p.pillar >= 0 && !thin; inn.pil.set({ r, z, y: p.span[0], h: p.span[1] - p.span[0], glow: p.glow, hot: p.hot ?? 0, foot: p.foot, footR: p.footR, zf: p.zf }); inn.fm.userData.u.uPl.value.set(0, z, r, p.pillar >= 0 ? p.glow * smooth(r / 0.5) : 0);
    const lk = p.pillar < 0 ? 0 : smooth((1.6 - r) / 1.4); if (lk > 0) inn.line.set({ a: [0, p.span[0], z], b: [0, p.span[1], z], w: Math.max(r * 0.9, 0.012), k: lk * 1.2 * (p.lineK ?? 1), halo: 6, speed: 4, tip: 0.6 }); else inn.line.root.visible = false;
    inn.bub.visible = !!p.bub; if (p.bub) { inn.bub.position.set(p.bub[0], p.bub[1], p.bub[2]); inn.bub.scale.setScalar(p.bub[3]); }
    inn.th.root.visible = p.throne; inn.coil.visible = p.coil; inn.lamps.set({ k: p.lamps * (0.35 + 0.65 * g) }); inn.jel.set({ k: p.jelly * (0.5 + 0.5 * g) }); inn.sh.set({ k: 0.3 * p.shafts * g }); inn.fish.set(t); inn.dome.u.uK2.value = g;
    if (dim > 0) { c.look({ key: { int: INN.key.int * (1 - 0.72 * dim) }, hemi: { int: INN.hemi.int * (1 - 0.6 * dim) }, env: { k: INN.env.k * (1 - 0.4 * dim) }, fog: { col: [0.0009, 0.018, 0.026] } }, 1); }
    // 金柱自己就是一盏大灯：贴着柱面、朝镜头这一侧
    if (p.pillar >= 0) c.light(3, [0, 6, p.zf + 3], 0xffd27a, 46 * p.glow * (0.15 + 0.85 * smooth(p.pillar * 1.6)), 0);
  }
  console.log(`# 构建 longgong ${(performance.now() - T0).toFixed(0)} ms`);
  return {
    root, look: OUT, sky, cube, R, anchors: { north: V(0, R, 0), south: V(0, -R, 0), ringMid: V(0, 0, 0), entry: ENTRY.clone(), perch: PERCH.clone(), /* 以下为殿内 */ pillarFoot: V(0, 0, 0), dragon: V(-0.52, 0, 30), hang: V(0.44, 1.52, 30.06), lamp: V(0.78, 3.12, 30), throne: V(0, 0, 8), staff: V(0, 1.02, -0.44) },
    // 起幅 a / 落幅 b。中间的急缓与绕行看 labs/s_longgong.js 同号镜头
    cams: {
    '2-1': { a: { p: [-59.9,109.96,429.01], l: [-14.01,16.19,0.05], fov: 38.0, roll: -0.10 }, b: { p: [-22.35,96.45,53.63], l: [-19.69,89.15,17.67], fov: 51.0 } }, // 太空俯冲
    '2-1b': { a: { p: [1.34,18.71,51.47], l: [-4.37,3.39,22.71], fov: 58.0, roll: 0.16 }, b: { p: [-0.06,1.99,33.15], l: [-0.10,1.93,30], fov: 16.5 } }, // 入水急停 → 照面
    '2-2': { a: { p: [-16.05,1.2,43.96], l: [0,8.4,-0.12], fov: 33.0 }, b: { p: [-1.24,1.5,16.95], l: [0,3.4,-0.12], fov: 36.0 } }, // 远 → 第一次缩后
    '2-2b': { a: { p: [-1.24,1.5,16.95], l: [0,3.4,-0.12], fov: 36.0 }, b: { p: [1.78,1.36,0.42], l: [0.03,1.26,-0.12], fov: 27.0 } }, // → 贴脸
    '2-3': { a: { p: [0,0.05,2.6], l: [-0.1,0.05,-2], fov: 36.0 }, b: { p: [-0.1,0.12,8.44], l: [0,0.02,-2], fov: 28.0 } },
    '2-4': { a: { p: [3.96,0.22,5.06], l: [1.62,1.6,1.1], fov: 40.0 }, b: { p: [7.88,979.38,2.84], l: [1.62,994.58,1.1], fov: 62.0, roll: 0.35 } },
    '6-2': { a: { p: [-0.92,7.8,156.79], l: [0.1,7.72,152], fov: 38.0 }, b: { p: [9.62,7.15,168.24], l: [239.09,-56.94,193.64], fov: 38.0, roll: -0.08 } },
    '6-7': { a: { p: [1.1,7.54,156.01], l: [-15.8,13,0], fov: 46.0 }, b: { p: [372.72,62.37,10.04], l: [0,0,0], fov: 38.0 } },
    '8-4': { a: { p: [66.75,96,444.47], l: [44,38,0], fov: 37.0 }, b: { p: [73.84,96,459.65], l: [44,38,0], fov: 37.0 } },
    },
    reset() {},
    set(o, c) {
      const p = { ...def, ...o }, t = p.t ?? c.t; out.visible = p.mode === 'out'; sky.root.visible = p.mode !== 'in'; inn.root.visible = p.mode === 'in'; near.root.visible = p.near && p.mode === 'out'; if (near.root.visible) near.set(p, t); if (p.mode === 'in') return setInner(p, t, c);
      if (out.visible) {
        const O = p.at, off = (a) => [a[0] + O[0], a[1] + O[1], a[2] + O[2]]; ball.root.position.set(...O); ring.root.position.set(...O);
        const f = clamp(p.float), h = clamp(p.heal), rg = clamp(p.ring), hr = h > 0 ? 1 : rg;
        // 海：没散时完整；float 前两成鼓泡、起疙瘩，再碎成一瓣瓣；heal 后半段从小长大
        const grow = smooth((h - 0.42) / 0.5), alive = h > 0 ? grow : 1 - Math.max(0, 0);
        const bub = at(f, 0, 0.14, 'io') * (1 - at(f, 0.2, 0.3)), lump = h > 0 ? (1 - grow) * 0.5 + 0.1 * smooth((1 - h) / 0.2) : at(f, 0.08, 0.36, 'in') * 0.75, brk = h > 0 ? (h > 0.42 ? 0 : 1) : Math.max(at(f, 0.17, 0.42, 'lin'), rg);
        ball.set({ t, amp: p.wave * (h > 0 ? 1 + 1.5 * (1 - h) : 1), lump, jig: p.jig, bub: bub > 0.002 ? [0.62, 0.38, 0.72, bub] : null, brk, pil: 0.021 * Math.max(p.pillar, 0.0001), pilK: p.pillar > 0.002 ? smooth(p.pillar * 4) : 0, haze: h > 0 ? grow : 1 });
        const Rb = R * Math.max(0.02, h > 0 ? 0.25 + 0.75 * grow : 1 - 0.12 * brk); ball.root.scale.setScalar(Rb); if (alive <= 0) ball.root.visible = false;
        drops.set({ t, go: h > 0 || rg >= 1 ? 0 : at(f, 0.1, 1, 'lin'), heal: h > 0 ? clamp(h / 0.95) : 0, grow: h > 0 ? 1 : 1 - rg, wob: 0.02 + 0.16 * (1 - at(f, 0.2, 0.75)), ball: [0, 0, 0, R], cov: 0.09, drift: 1, org: O, tint: p.seaTint,
          ...(h > 0 ? { clear: 1, stretch: 1.1, big: [4.2, 0.62], cov: 0.12, glow: [O[0], O[1], O[2], 420 * p.pillar], glowCol: 0xffe0a0, sea: [O[0], O[1], O[2], h > 0.42 ? R * (0.25 + 0.75 * grow) : 0] } : null) /* 归海：换成清水，沿着旋进去的方向拉长，越靠近金线越融进那几股水里 */ }); swirl.set({ t, heal: h, org: O, rb: Rb });
        ring.floe.visible = p.perch; ring.floe.position.set(O[0] + PERCH.x, O[1] + PERCH.y - 0.62, O[2] + PERCH.z);
        ring.set({ k: hr, melt: smooth((h - 0.08) / 0.5), t });
        const w = R * 0.021 * p.pillar, k = p.pillar > 0.002 ? p.beam : 0; const Rp = brk < 0.9 ? Rb : h > 0 ? 0 : R; north.set({ a: off([0, Rp * 0.985, 0]), b: off([0, R * 2.6, 0]), w, k, halo: 4, fade: [0.0, 0.92], speed: 3, sharp: 1 }); south.set({ a: off([0, -Rp * 0.985, 0]), b: off([0, -R * 2.6, 0]), w, k, halo: 4, fade: [0.0, 0.92], speed: 3, sharp: 1 });
        up.root.visible = !!p.climb; if (p.climb) up.set(p.climb);
        crown.set({ t, go: p.splash, wob: 0.11, cov: 0.12, drift: 0, org: O, ball: [0, 0, 0, R], clear: 1, stretch: 1.0, sea: [O[0], O[1], O[2], R] }); veil.set({ t, go: p.splash, org: O });
        if (p.lance) lance.set({ tip: 1, ...p.lance, a: off(p.lance.a), b: off(p.lance.b) }); else lance.root.visible = false;
      }
    },
  };
});
