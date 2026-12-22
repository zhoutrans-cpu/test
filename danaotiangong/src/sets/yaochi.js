// 瑶池蟠桃宴（镜 4-5）：一张白玉长桌直直伸进光里，两排众仙被身后那轮柔白的大圆光剪成黑影，
// 举着筷子，体面地夹起空气。桌面如镜，低雾贴地；尽头是玉帝的珠帘。
// 坐标：长桌沿 -z，桌面 y=TOP；镜头从 z=+5 贴着桌面往里推；玉帝坐在 z=EMP。
import * as THREE from 'three';
import { defineSet } from '../engine/registry.js';
import { mat, mesh } from '../engine/mat.js';
import { makeSky } from '../engine/sky.js';
import { Kit, Geo, box, prism, lathe, sweep, nets, M4, M4e } from './kit/arch.js';
import { memo, smin, sdCap, sdEll } from './kit/arch/prim.js';
import { baiyu, farPalaces, lightDisc, cloudBands } from './kit/baiyu.js';
import { DAIS } from '../cast/yudi_pose.js';
import { ENV_BAIYU } from './nantianmen.js';
import { V, TAU, hash, smooth, lerp } from '../lib/util.js';

export const LOOK = {
  key: { dir: [0.0, 0.36, -1], col: 0xfff4e0, int: 4.2, shadow: 0.5 }, fill: { dir: [0.3, 0.5, 0.8], col: 0xb4cede, int: 0.12 },
  hemi: { sky: 0xcfe2ea, gnd: 0xf0e8d4, int: 0.34 }, env: { id: 'baiyu', k: 0.2 },
  fog: { col: 0xc3dbe2, sun: [0.75, 0.68, 0.5], dens: 0.0165, hk: 0, hy: 0, max: 0.94, dir: [0, 0.08, -1] },
  rim: { col: 0xfff4dc, int: 2.0, dir: [0, 0.35, -1], p: 2.6 }, bg: 0xd2e0e2,
  post: { exposure: 1.0, bloom: 0.42, bloomThr: 1.7, bloomWide: 0.8, sat: 1.3, con: 1.2, power: 1.12, vig: 0.24, grain: 0.02, ca: 0.15 },
};
export const TOP = 0.74, LEN = 23.4, SEATS = 17, GAP = 1.32, EMP = -25.6, HALF = 0.92;

defineSet('yaochi', (stage) => {
  const t0 = performance.now(), root = new THREE.Group(), M = baiyu(), k = new Kit(M);
  if (!stage.envDefs.baiyu) stage.defEnv('baiyu', ENV_BAIYU);
  root.add(makeSky(stage, { top: 0x6fb4d2, mid: 0xfff3da, bot: 0xd4e0e2, midH: 0.16, gain: 1.5, stars: 0 }).root);
  const disc = lightDisc({ pos: [0, 5.2, -75], r: 14, k: 3.0, ext: 4, halo: 0xf4ead2 }); root.add(disc);

  // —— 长桌：镜面玉板，金线镶边，壸门腿
  const z0 = 1.5, z1 = z0 - LEN, zc = (z0 + z1) / 2, tb = new Geo(), v = (x, z) => tb.v(x, TOP, z, 0, 1, 0, x, z, 1, 0, 9, 9); tb.q(v(-HALF, z0), v(HALF, z0), v(HALF, z1), v(-HALF, z1));
  const TABLE = mat({ color: 0xaeb9ba, roughness: 0.22, bake: true, surf: `s.rim=0.; float ve=smoothstep(.42,.62,fbm3(vec3(uv*vec2(1.7,.55),2.))); s.col*=.86+.2*ve; float e=${HALF.toFixed(2)}-abs(uv.x); float g=1.-smoothstep(.008,.014,abs(e-.075)); s.col=mix(s.col,vec3(.62,.46,.2),g); s.metal=g*.8; vec3 nn=vec3((vnoise(wp*vec3(2.,1.,.8))-.5)*.012,1.,0.); s.emit+=mirror(wp,nn,.12)*.95;` });
  const top = mesh(tb.build(), TABLE, { cast: false }); root.add(top);
  k.put('jade', box(HALF * 2 + 0.06, 0.07, LEN + 0.06, 0.02), M4(0, TOP - 0.037, zc)); k.put('jade', box(HALF * 2 - 0.2, 0.16, LEN - 0.2, 0.02, 4), M4(0, TOP - 0.15, zc)); for (let i = 0; i <= 12; i++) for (const s of [1, -1]) k.inst('jade', 'leg', () => box(0.12, 0.6, 0.12, 0.02), M4(s * (HALF - 0.16), 0.3, z0 - 0.2 - (i / 12) * (LEN - 0.4)));
  // 地：玉石，雾气盖住大半
  const fl = new Geo(), f = (x, z) => fl.v(x, 0, z, 0, 1, 0, x, z, 1, 0, 9, 9); fl.q(f(-60, 14), f(60, 14), f(60, -70), f(-60, -70)); k.put('jadeFloor', fl);
  // —— 空盘：每人面前一只，浅浅的一弯
  const seats = []; for (let i = 0; i < SEATS; i++) for (const s of [-1, 1]) seats.push({ x: s * 1.34, z: 0.4 - i * GAP, s, i, yaw: -s * Math.PI / 2 });
  const dish = lathe([[0.0, 0.012], [0.09, 0.012], [0.095, 0.0], [0.105, 0.0], [0.11, 0.012], [0.19, 0.035], [0.225, 0.052], [0.232, 0.058], [0.226, 0.062], [0.19, 0.046], [0.11, 0.024], [0.001, 0.02]], 36, { sharp: 60 });
  for (const q of seats) k.inst('jade', 'dish', dish, M4(q.s * (HALF - 0.34), TOP + 0.001, q.z)); for (const q of seats) k.inst('gold', 'dishrim', () => lathe([[0.228, 0.056], [0.235, 0.0595], [0.228, 0.064]], 36), M4(q.s * (HALF - 0.34), TOP + 0.001, q.z));
  // 长桌正中一溜高足盘，也全是空的；每人手边一只小盏
  for (let i = 0; i < 8; i++) { const z = -0.9 - i * GAP * 2; k.inst('jade', 'gaozu', () => lathe([[0.12, 0], [0.125, 0.012], [0.07, 0.03], [0.034, 0.07], [0.03, 0.12], [0.045, 0.16], [0.09, 0.175], [0.2, 0.2], [0.235, 0.225], [0.228, 0.232], [0.17, 0.212], [0.001, 0.196]], 40, { sharp: 60 }), M4(0, TOP + 0.001, z)); k.inst('gold', 'gzrim', () => lathe([[0.231, 0.222], [0.239, 0.227], [0.231, 0.2335]], 40), M4(0, TOP + 0.001, z)); }
  for (const q of seats) k.inst('jade', 'cup', () => lathe([[0.022, 0], [0.024, 0.006], [0.012, 0.014], [0.014, 0.022], [0.036, 0.042], [0.041, 0.066], [0.037, 0.066], [0.03, 0.044], [0.001, 0.03]], 20, { sharp: 60 }), M4(q.s * (HALF - 0.42), TOP + 0.001, q.z - 0.34));
  // —— 御座：低矮的圆靠，好让身后的大圆光整个儿露出来；四级玉阶（尺寸按玉帝的坐姿来）
  const D = DAIS, Y0 = D.steps * D.rise, bx = (x0, x1, y0, y1, z0, z1, n = 'jade', m = 4) => k.put(n, box(x1 - x0, y1 - y0, z1 - z0, 0.03, m), M4((x0 + x1) / 2, Y0 + (y0 + y1) / 2, EMP + (z0 + z1) / 2));
  bx(-3.2, 3.2, -Y0 - 0.1, 0, -2.2, D.edgeZ, 'jade', 0); bx(-3.0, 3.0, -0.145, -0.02, D.edgeZ - 0.02, D.edgeZ + 0.012); for (let i = 1; i <= D.steps; i++) { bx(-3.2 - i * 0.16, 3.2 + i * 0.16, -Y0 - 0.1, -i * D.rise, -2, D.edgeZ + i * D.tread, 'jade', 0); bx(-3.2 - i * 0.16, 3.2 + i * 0.16, -i * D.rise - 0.012, -i * D.rise + 0.004, D.edgeZ + i * D.tread - 0.03, D.edgeZ + i * D.tread + 0.006, 'gold', 0); }
  bx(-0.98, 0.98, 0, D.seatY, -0.62, D.seatFront, 'jade', 0); bx(-D.footHalf, D.footHalf, -0.02, D.footY, ...D.footZ); const qy = []; for (let i = 0; i <= 28; i++) { const a = Math.PI * (i / 28); qy.push(V(Math.cos(a) * 0.98, D.seatY + 0.36 + 0.1 * Math.sin(a), -0.14 - Math.sin(a) * 0.5)); }
  k.put('gold', sweep(Array.from({ length: 10 }, (_, i) => [Math.cos((i / 10) * TAU) * 0.05, Math.sin((i / 10) * TAU) * 0.05]), qy, { up: V(0, 1, 0) }), M4(0, Y0, EMP)); for (let i = 0; i <= 8; i++) { const p = qy[2 + i * 3]; k.inst('jade', 'jz', () => lathe([[0.022, 0], [0.034, 0.1], [0.02, 0.2], [0.03, 0.3], [0.022, 0.46]], 12), M4(p.x, Y0 + D.seatY - 0.06, EMP + p.z)); }
  const zhuo = k.done('zhuo'); zhuo.traverse((o) => { if (/dish|cup|gaozu|rim|leg/.test(o.name)) o.castShadow = false; }); root.add(zhuo);
  // 两侧远处压一线云，把地平线收进白里
  root.add(cloudBands([[-33, -46, 34, 2.6], [34, -46, 34, 2.7], [-22, -26, 24, 2.2], [22, -27, 24, 2.3], [-15, -9, 17, 1.35], [15.5, -10, 17, 1.4]].map(([x, z, w, h], i) => ({ p: [x, -0.35, z], w, h, seed: i * 0.27 + 0.11 })), { top: 0xfffcf4, bot: 0xd3e6ee, gain: 1.45, flow: 0.08 }));

  // —— 替身众仙：四种剪影，左右各一排
  const INK = mat({ color: 0x32444f, roughness: 0.85, sss: 0x16222a, surf: 'float fd=vnoise(vec3(atan(p.x,p.z-.05)*5.,p.y*1.1,2.)); s.col*=.62+.7*fd; s.col=mix(s.col*1.5+vec3(.02,.03,.035),s.col,smoothstep(.1,.9,p.y)); s.rim=.75;' });
  const guests = new THREE.Group(); root.add(guests); const kinds = [0, 1, 2, 3], who = seats.map((q) => +(q.s < 0 ? '01320130213021301' : '20310213012031023')[q.i]), gi = kinds.map((q) => who.filter((x) => x === q));
  const bods = kinds.map((q) => { const m = mesh(guest(q).build(), INK, { count: Math.max(1, gi[q].length), cast: false, receive: false }); m.frustumCulled = false; guests.add(m); return m; }), arms = mesh(arm().build(), INK, { count: seats.length, cast: false, receive: false }); arms.frustumCulled = false; guests.add(arms);
  const STICK = mat({ color: 0xe8dcc0, roughness: 0.35, surf: 's.rim=1.4;' }), sticks = mesh(chop().build(), STICK, { cast: false, count: seats.length, receive: false }); sticks.frustumCulled = false; guests.add(sticks);

  root.add(farPalaces([[-52, 0, -110, 0.9, 4], [52, 0, -110, 0.9, 4], [-30, -4, -90, 0.42, 3], [30, -4, -90, 0.42, 3], [-86, 2, -140, 1.4, 5], [86, 2, -140, 1.4, 5]].map(([x, y, z, s, n]) => ({ p: [x, y, z], s, n }))));

  const anchors = { seats: seats.map((q) => ({ p: [q.x, 0, q.z], yaw: (q.yaw * 180) / Math.PI, side: q.s, row: q.i, plate: [q.s * (HALF - 0.34), TOP, q.z] })), tableTop: TOP, tableLen: LEN, tableHalf: HALF, tableFrom: [0, TOP, z0], tableTo: [0, TOP, z1], yudi: [0, Y0, EMP], beads: [0, Y0 + 1.5, EMP + 0.42], taibai: [-1.42, 0, EMP + 3.05], disc: [0, 5.2, -75] };
  const cams = { '4-5': { a: { p: [0, 1.2, 4.4], l: [0, 1.42, -8], fov: 34 }, b: { p: [0, 1.24, EMP + 7], l: [0, 1.7, EMP], fov: 34 }, c: { p: [0, Y0 + 1.36, EMP + 2.5], l: [0, Y0 + 1.47, EMP + 0.2], fov: 17.5 } } };
  const m4 = new THREE.Matrix4(), m5 = new THREE.Matrix4(), m6 = new THREE.Matrix4(), qt = new THREE.Quaternion(), eu = new THREE.Euler(0, 0, 0, 'YXZ'), one = V(1, 1, 1);
  console.log(`# 构建 yaochi ${(performance.now() - t0).toFixed(0)} ms`);
  let S;
  return {
    root, look: LOOK, anchors, cams,
    reset() { S = { eat: 0, chew: 0, guests: true, mist: 1, glow: 1, mirror: 1 }; },
    /** eat 夹菜的相位（周期 1：0 盘上 .5 唇边）；chew 咀嚼幅度；guests 是否画众仙剪影 */
    set(o = {}, c) { Object.assign(S, o); disc.material.uniforms.uK.value = S.glow; guests.visible = S.guests; 
      if (c) { c.wind(1, 0, 0, 0); if (S.mirror) c.mirror(TOP, S.mirror); if (S.mist) c.vol('sea', { y: -0.7, h: 0.75, size: 3.2, softness: 2.4, dens: 0.8 * S.mist, billow: 0.7, cover: 0.7, flow: [0.3, 0, 0.35], far: 90, lit: 0xfff8ea, ambT: 0xd6e4ea, ambB: 0x9eb2bc, amb: 0.7 }); } },
    commit(t) {
      const n = [0, 0, 0, 0]; seats.forEach((q, i) => { const kd = who[i], r = hash(i * 3.1), e = 0.5 - 0.5 * Math.cos((S.eat + 0) * TAU), nod = -0.03 + 0.05 * e + Math.sin(t * 9 + r * 6) * 0.006 * S.chew, sc = 0.96 + 0.08 * r;
        eu.set(nod, q.yaw, 0); m4.compose(V(q.x, 0, q.z), qt.setFromEuler(eu), V(sc, sc, sc)); bods[kd].setMatrixAt(n[kd]++, m4);
        eu.set(-0.74 * e + 0.12, 0.12, 0); m5.compose(V(-0.17, 1.02, 0.02), qt.setFromEuler(eu), one); m5.premultiply(m4); arms.setMatrixAt(i, m5);
        // 筷子绕着手转：落到盘上时斜指盘心，停在半空时平平地指向桌子对面，送到唇边时折回来
        m6.makeRotationFromEuler(eu.set(lerp(0.62, -0.1, smooth(e * 2)) + 0.74 * e - 0.12 - smooth(e * 2 - 1) * 0.5, -0.1, 0)).setPosition(0.066, -0.08, 0.5); sticks.setMatrixAt(i, m6.premultiply(m5)); });
      for (const x of [...bods, arms, sticks]) x.instanceMatrix.needsUpdate = true;
    },
  };
});

/** 坐着的仙人剪影：kind 0 梁冠长须 1 展脚幞头 2 高髻披帛的仙娥 3 大额头的老寿星。面朝 +z，脚在 y=0 */
function guest(kind) {
  return memo('guest' + kind, () => { const fat = [1, 1.06, 0.86, 1.24][kind], f = (x, y, z) => { const a = Math.abs(x);
    let d = sdEll(x, y, z, [0, 0.34, 0.08], [0.36 * fat, 0.3, 0.4]); d = smin(d, sdCap(x, y, z, [0, 0.45, -0.03], [0, 0.98, -0.01], 0.2 * fat, 0.145 * fat), 0.12); d = smin(d, sdCap(a, y, z, [0, 1.07, -0.01], [0.17 * fat, 0.99, -0.01], 0.07, 0.075), 0.08);
    d = smin(d, sdCap(x, y, z, [0, 1.06, 0.0], [0, 1.2, 0.025], 0.052, 0.046), 0.045); d = smin(d, sdEll(x, y, z, [0, 1.325, 0.03], [0.078, 0.108, 0.096]), 0.03); d = smin(d, sdCap(x, y, z, [0, 1.335, 0.118], [0, 1.3, 0.146], 0.009, 0.015), 0.022); d = smin(d, sdEll(x, y, z, [0, 1.248, 0.098], [0.032, 0.02, 0.028]), 0.02);
    d = smin(d, sdCap(a, y, z, [0.17, 0.96, 0.0], [0.21, 0.66, 0.22], 0.075, 0.11), 0.07); d = smin(d, sdCap(x, y, z, [-0.2, 0.66, 0.2], [-0.2, 0.36, 0.24], 0.09, 0.13), 0.08); // 垂在膝上的大袖
    if (kind === 0) { d = smin(d, sdCap(x, y, z, [0, 1.225, 0.105], [0, 0.88, 0.17], 0.036, 0.006), 0.03); d = smin(d, sdEll(x, y, z, [0, 1.42, 0.01], [0.09, 0.05, 0.105]), 0.015); }
    if (kind === 1) { d = smin(d, sdEll(x, y, z, [0, 1.41, 0.015], [0.092, 0.055, 0.108]), 0.012); d = smin(d, sdEll(x, y, z, [0, 1.485, -0.045], [0.078, 0.07, 0.055]), 0.02); d = smin(d, sdCap(x, y, z, [0, 1.225, 0.1], [0, 1.09, 0.13], 0.022, 0.005), 0.02); }
    if (kind === 2) { d = smin(d, sdEll(x, y, z, [0, 1.39, -0.005], [0.09, 0.075, 0.108]), 0.02); d = smin(d, sdCap(x, y, z, [0, 1.42, -0.05], [0, 1.56, -0.075], 0.052, 0.06), 0.03); d = smin(d, sdEll(x, y, z, [0, 1.6, -0.03], [0.05, 0.05, 0.085]), 0.03); }
    if (kind === 3) { d = smin(d, sdEll(x, y, z, [0, 1.45, 0.05], [0.09, 0.115, 0.105]), 0.04); d = smin(d, sdCap(x, y, z, [0, 1.225, 0.1], [0, 0.98, 0.16], 0.05, 0.016), 0.03); }
    return d; }, g = nets(f, [-0.5, 0.04, -0.4], [0.5, 1.72, 0.52], 0.045);
    if (kind === 0) { const pr = [[-0.115, 1.44], [0.1, 1.43], [0.088, 1.52], [0.02, 1.7], [-0.07, 1.79], [-0.135, 1.77], [-0.12, 1.6]]; g.add(prism(pr, 0.12, 0.02, { smoothDeg: 60 }), M4(0, 0, 0, -Math.PI / 2)); for (const s of [-1, 0, 1]) g.add(sweep([[0.007, 0], [0, 0.007], [-0.007, 0], [0, -0.007]], [[0.1, 1.44], [0.09, 1.52], [0.025, 1.7], [-0.07, 1.8], [-0.14, 1.77]].map(([z, y]) => V(s * 0.045, y, z)), { up: V(1, 0, 0) })); g.add(sweep([[0.007, 0], [0, 0.007], [-0.007, 0], [0, -0.007]], [V(-0.2, 1.5, -0.03), V(0.2, 1.5, -0.03)], { up: V(0, 1, 0) })); }
    if (kind === 1) for (const s of [1, -1]) g.add(sweep([[0.006, -0.02], [0.006, 0.02], [-0.006, 0.02], [-0.006, -0.02]], [V(s * 0.05, 1.47, -0.09), V(s * 0.18, 1.485, -0.1), V(s * 0.34, 1.475, -0.1), V(s * 0.45, 1.455, -0.095)], { up: V(0, 1, 0) }));
    if (kind === 2) { const o = (r, m = 8) => Array.from({ length: m }, (_, i) => [Math.cos((i / m) * TAU) * r, Math.sin((i / m) * TAU) * r]); for (const s of [1, -1]) { const L = []; for (let i = 0; i <= 20; i++) { const a = (i / 20) * TAU; L.push(V(s * (0.05 + 0.035 * Math.sin(a * 0.5)), 1.66 + 0.075 * Math.sin(a), -0.055 + 0.065 * Math.cos(a))); } g.add(sweep(o(0.017), L, { up: V(1, 0, 0) })); g.add(sweep(o(0.0045, 5), [V(s * 0.03, 1.57, -0.09), V(s * 0.1, 1.61, -0.17), V(s * 0.14, 1.6, -0.24)], { up: V(0, 1, 0) })); }
      const B = []; for (let i = 0; i <= 34; i++) { const u = i / 34, a = Math.PI * (u * 1.24 - 0.12); B.push(V(Math.cos(a) * (0.33 + 0.07 * Math.sin(u * 11 + 1)), 1.0 + Math.sin(a) * 0.66 + 0.05 * Math.sin(u * 17), -0.2 - Math.sin(a) * 0.12 - 0.07 * Math.sin(u * 13))); } g.add(sweep([[0.004, -0.045], [0.004, 0.045], [-0.004, 0.045], [-0.004, -0.045]], B, { up: V(0, 0.3, 1), scale: (u) => 0.45 + 0.75 * Math.sin(Math.PI * (0.1 + 0.8 * u)) })); } // 披帛在脑后飘成一道环
    return g; });
}
/** 执筷的手臂与垂袖，绕肩转；肩在原点，手伸向 +z */
function arm() { return memo('garm', () => nets((x, y, z) => { let d = sdCap(x, y, z, [0, 0, 0], [0.0, -0.2, 0.2], 0.07, 0.06); d = smin(d, sdCap(x, y, z, [0, -0.2, 0.2], [0.05, -0.1, 0.42], 0.06, 0.05), 0.04); d = smin(d, sdCap(x * 1.8, y, z, [0.03, -0.2, 0.28], [0.03, -0.42, 0.3], 0.085, 0.07), 0.05); d = smin(d, sdEll(x, y, z, [0.06, -0.08, 0.47], [0.032, 0.03, 0.055]), 0.02); d = smin(d, sdCap(x, y, z, [0.06, -0.075, 0.5], [0.07, -0.085, 0.55], 0.014, 0.01), 0.01); return d; }, [-0.14, -0.56, -0.12], [0.18, 0.1, 0.62], 0.032)); }
function chop() { return memo('gchop', () => { const g = new Geo(); for (const s of [1, -1]) g.add(lathe([[0.0085, -0.09], [0.0085, 0.1], [0.0065, 0.3], [0.001, 0.38]], 7), M4e([s * 0.011, s * 0.004, 0], [Math.PI / 2 + s * 0.012, 0, s * 0.02])); return g; }); }
