// 天马监（镜 3-3）：一层层云台往天边退去，每层一排玉栏，每栏一匹彗星天马，侧身站得像陈列品。
// 天马一律面朝 +x（画面右侧、家的方向）。走道在 z=0，近排马栏在 z=-3，镜头在 +z；云台到 x=EDGE 为止，外面就是空的。
// 开栏后万马冲出：先翻栏进走道，再贴着镜头两侧向右狂奔，出了云沿便拐上天去，拉成一条光的河。
import * as THREE from 'three';
import { defineSet } from '../engine/registry.js';
import { mat, mesh, fx } from '../engine/mat.js';
import { makeSky } from '../engine/sky.js';
import { Kit, Geo, box, prism, lathe, M4 } from './kit/arch.js';
import { memo } from './kit/arch/prim.js';
import { baiyu, farPalaces, cloudBands } from './kit/baiyu.js';
import { herd } from './kit/maqun.js';
import { ENV_BAIYU } from './nantianmen.js';
import { V, hash, clamp, smooth, lerp, ease } from '../lib/util.js';

export const LOOK = {
  key: { dir: [0.52, 0.36, -0.78], col: 0xffeccb, int: 5.6, shadow: 0.55 }, fill: { dir: [-0.45, 0.4, 0.8], col: 0xeaf1f4, int: 1.05 },
  hemi: { sky: 0xcfe6f2, gnd: 0xfff0d6, int: 1.12 }, env: { id: 'baiyu', k: 0.4 },
  fog: { col: 0x9cc4d6, sun: [0.6, 0.52, 0.36], dens: 0.0046, hk: 0, hy: 0, max: 0.94, dir: [0.42, 0.12, -1] },
  rim: { col: 0xfff2d8, int: 1.3, dir: [0.3, 0.5, -1], p: 2.6 }, bg: 0xbcd0d8,
  post: { exposure: 1.02, bloom: 0.42, bloomThr: 1.6, bloomWide: 0.72, sat: 1.34, con: 1.22, power: 1.1, vig: 0.22, grain: 0.02, ca: 0.12 },
};

export const PITCH = 3.7, EDGE = 13.5, NF = 17;             // 栏距、云沿 x、近排栏数
const ROWS = [[-3, 0, NF], [-12.5, 0.8, 21], [-24, 2.0, 24], [-39, 3.7, 26], [-58, 6.0, 28]]; // z, 台高, 栏数
const G = 1.05;                                              // 栏板高

/** 第 i 匹马（全体编号）奔出后 s 秒的位置、朝向、跑动相位。s<0 时站在栏里 */
function flight(h, s, out) {
  const { x, y, z, r, row } = h, e = Math.max(0, s - h.delay); out.air = 0;
  if (e <= 0) { out.p.set(x, y, z); out.yaw = 0; out.pitch = 0; out.run = 0; return out; }
  const v = Math.max(17 + r * 7, (EDGE + 7 - x) / (1.45 + r * 0.35 + row * 0.22)), d = v * (e < 0.5 ? e * e : e - 0.25), jump = clamp(e / 0.62), lane = h.lane; // 先加速半秒，翻栏的同时向走道斜插
  const nx = x + d, k = smooth(clamp(e / 0.85)), nz = z + (lane - z) * k; let ny = y * (1 - k * (row ? 0.55 : 1)) + Math.sin(jump * Math.PI) * 1.25 * (jump < 1 ? 1 : 0) + (jump >= 1 ? Math.abs(Math.sin(e * 9 + r * 9)) * 0.22 : 0);
  const o = Math.max(0, nx - (EDGE - 3)), c = o / 46; // 出了云沿：先平飞，再向远处的天上拐
  out.p.set(nx + 0, ny + c * c * 17 + Math.sin(o * 0.06 + r * 6) * Math.min(1, c) * 2.2, nz - c * c * (26 + 16 * r)); out.air = Math.min(1, c * 2);
  out.yaw = k * (1 - k) * -1.6 + Math.min(0.95, c * 0.75); out.pitch = Math.min(0.7, c * 0.55) + (jump < 1 ? Math.cos(jump * Math.PI) * 0.35 : 0); out.run = e * (2.9 + r * 0.5); return out;
}

defineSet('mawu', function* (stage) {
  const t0 = performance.now(), root = new THREE.Group(), M = baiyu(), k = new Kit(M);
  if (!stage.envDefs.baiyu) stage.defEnv('baiyu', ENV_BAIYU);
  root.add(makeSky(stage, { top: 0x4a90ba, mid: 0xfff0cb, bot: 0xc9d6da, midH: 0.09, gain: 2.25, stars: 0, sun: { dir: [0.52, 0.2, -1], col: 0xfff0d2, int: 7, size: 0.05, halo: 0.5 } }).root);

  yield;
  // —— 云台：每层一条玉阶边、一片玉地
  const rows = ROWS.map(([z, y, n], j) => { const x1 = EDGE - 1.9 - (j ? hash(j * 3.1) * 14 - 6 : 0); return { z, y, n, x1, xs: Array.from({ length: n }, (_, i) => x1 - 1.4 - i * PITCH) }; });
  const fl = new Geo(), slab = (x0, x1, z0, z1, y) => { const a = fl.v(x0, y, z1, 0, 1, 0, x0, z1, 1, 0, 20, 20), b = fl.v(x1, y, z1, 0, 1, 0, x1, z1, 1, 0, 20, 20), c = fl.v(x1, y, z0, 0, 1, 0, x1, z0, 1, 0, 20, 20), d = fl.v(x0, y, z0, 0, 1, 0, x0, z0, 1, 0, 20, 20); fl.q(a, b, c, d); };
  slab(-70, EDGE, -5.6, 5.0, 0); k.put('jadeFloor', fl);
  k.put('jade', box(EDGE + 70, 0.5, 0.36, 0.08, 4), M4((EDGE - 70) / 2, -0.24, 5.1)); k.put('jade', box(0.4, 0.5, 10.8, 0.14, 0), M4(EDGE + 0.1, -0.25, -0.3)); k.put('gold', box(0.1, 0.06, 10.6, 0.02), M4(EDGE - 0.12, 0.0, -0.3));
  rows.forEach((r, j) => { if (!j) return; const x0 = r.xs[r.n - 1] - 3, x1 = r.x1 + 2; k.put('jade', box(x1 - x0, 1.2, 5.4, 0.12, 5), M4((x0 + x1) / 2, r.y - 0.6, r.z)); k.put('gold', box(x1 - x0, 0.07, 0.07, 0.02), M4((x0 + x1) / 2, r.y - 0.02, r.z + 2.7)); });
  yield;
  // —— 栏柱、背栏（不动的部分）
  const post = (fine) => { const g = new Geo(); g.add(box(0.34, 0.16, 0.34, 0.03), M4(0, 0.08, 0)).add(box(0.2, 1.5, 0.2, 0.035), M4(0, 0.85, 0)).add(box(0.27, 0.09, 0.27, 0.025), M4(0, 1.62, 0)); return g; };
  const cap = (n) => { const p = [[0.05, 1.66], [0.12, 1.7], [0.14, 1.76], [0.085, 1.82], [0.075, 1.86], [0.15, 1.93], [0.175, 2.03], [0.13, 2.16], [0.05, 2.27], [0.001, 2.33]]; return lathe(p, n, { sharp: 80 }); };
  rows.forEach((r, j) => { const f = j === 0; for (let i = 0; i <= r.n; i++) { const x = r.x1 + 0.45 - i * PITCH; for (const z of f ? [1.35, -1.35] : [1.35]) { k.inst('jade', 'post' + f, () => post(f), M4(x, r.y, r.z + z)); k.inst('gold', 'cap' + f, () => cap(f ? 18 : 7), M4(x, r.y, r.z + z)); } if (i < r.n) k.inst('jade', 'back' + f, () => panel(f), M4(x - PITCH / 2, r.y, r.z - 1.35)); if (f) k.inst('jade', 'side', () => new Geo().add(box(0.09, 0.62, 2.5, 0.02), M4(0, 0.5, 0)).add(box(0.13, 0.1, 2.5, 0.03), M4(0, 0.98, 0)), M4(x, r.y, r.z)); } });
  for (let x = EDGE - 9.2; x > -66; x -= PITCH) { k.inst('jade', 'fpost', () => new Geo().add(box(0.2, 0.62, 0.2, 0.035), M4(0, 0.31, 0)).add(box(0.27, 0.08, 0.27, 0.02), M4(0, 0.64, 0)), M4(x, 0, 4.7)); k.inst('gold', 'fcap', () => { const g = cap(14); for (let j = 1; j < g.p.length; j += 3) g.p[j] = (g.p[j] - 1.66) * 0.62 + 0.68; return g; }, M4(x, 0, 4.7)); }
  const lan = k.done('lan'); lan.traverse((o) => { if (/false$/.test(o.name)) o.castShadow = false; }); root.add(lan); // 远排不投影
  yield;
  // 每层云台的脚下都压着一道云，台子像是从云里长出来的
  const CB = []; rows.forEach((r, j) => { if (j) for (let i = 0; i < 5; i++) CB.push({ p: [-6 - i * 26 + (j % 2) * 9 + (j ? 14 : 0), r.y - 2.0 - j * 0.2, r.z + 3.6], w: 34, h: 3.1 + j * 0.8, seed: j * 0.31 + i * 0.173 }); }); for (let i = 0; i < 6; i++) CB.push({ p: [-150 + i * 66, -1 + (i % 2) * 3, -118 - (i % 3) * 12], w: 100, h: 13, seed: i * 0.21 + 0.07 }, { p: [-260 + i * 105, 2, -240 - (i % 2) * 14], w: 170, h: 34 + (i % 3) * 7, seed: i * 0.29 + 0.13 });
  const bands = cloudBands(CB.sort((a, b) => a.p[2] - b.p[2]), { gain: 1.4 }); root.add(bands);

  yield;
  // —— 栏门：云头花板，下缘为轴，一齐向走道拍倒
  const gates = rows.map((r, j) => { const g = mesh(panel(j === 0).build(), M.jade, { count: r.n, cast: j === 0 }); g.frustumCulled = false; root.add(g); return g; });

  yield;
  // —— 天马
  const H = []; rows.forEach((r, row) => r.xs.forEach((x, i) => { const q = H.length, a = hash(q * 1.7 + 3), b = hash(q * 2.9 + 11); H.push({ x: x - 0.12, y: r.y, z: r.z, row, i, r: a, delay: 0.04 + b * 0.22 + row * 0.1, lane: row === 0 && x > -13 ? [-1.8, 0.4, 2.4, 5.7, 6.2, 3.6][i % 6] + a * 0.4 : row === 0 ? lerp(-5.5, -1.2, b) : r.z + (b - 0.2) * 7 }); }));
  const nF = rows[0].n, ma = herd(stage, nF, H.length - nF); root.add(ma.group);

  yield;
  // —— 光尾：每匹沿自己跑过的路往回取一串点，存进一张小贴图；显卡上把七条光带挂在这串点上散开
  const SEG = 22, RB = 7, NH = H.length, pd = new Float32Array((SEG + 1) * NH * 4), ptex = new THREE.DataTexture(pd, SEG + 1, NH, THREE.RGBAFormat, THREE.FloatType), tg = new THREE.InstancedBufferGeometry(), tp = [], tu = [], ti = [];
  for (let r = 0; r < RB; r++) for (let q = 0; q <= SEG; q++) for (const e of [-1, 1]) { tp.push(e, q / SEG, r); tu.push(e, q / SEG); const v = tu.length / 2 - 1; if (e < 0 && q < SEG) ti.push(v, v + 1, v + 2, v + 1, v + 3, v + 2); }
  tg.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3)); tg.setAttribute('normal', new THREE.Float32BufferAttribute(tp, 3)); tg.setAttribute('uv', new THREE.Float32BufferAttribute(tu, 2)); tg.setIndex(ti); tg.setAttribute('iH', new THREE.InstancedBufferAttribute(new Float32Array(H.map((_, i) => i)), 1)); tg.instanceCount = NH;
  const tails = mesh(tg, fx({ add: true, side: THREE.DoubleSide, fog: 0.6, uniforms: { uPts: { value: ptex } }, decl: 'varying float vR, vL;', vdecl: `uniform highp sampler2D uPts; attribute float iH; varying float vR, vL;
vec3 tq(float s){ float f=clamp(s,0.,1.)*${SEG}.; float a=min(floor(f),${SEG - 1}.); return mix(texelFetch(uPts,ivec2(int(a),int(iH)),0).xyz,texelFetch(uPts,ivec2(int(a)+1,int(iH)),0).xyz,f-a); }
vec3 tr(float s, float r, float h){ float a=r*2.4+h*30., sp=.05+s*(.55+.35*fract(h*7.+r*.37)); vec2 o=vec2(cos(a),sin(a))*sp+vec2(sin(s*7.-uTime*6.+a),cos(s*6.-uTime*5.+a*1.7))*s*.30; vec3 c=tq(s), T=normalize(tq(min(s+.05,1.))-tq(max(s-.05,0.))+1e-4), X=normalize(cross(vec3(0.,1.,0.),T)+1e-4), Y=cross(T,X); return c+X*o.x+Y*o.y; }`,
    vs: `{ float s0=uv.y, r0=position.z, h0=fract(iH*.618); vR=r0; vId=h0; vL=texelFetch(uPts,ivec2(0,int(iH)),0).w; p=tr(s0,r0,h0); vec3 T=normalize(tr(min(s0+.04,1.),r0,h0)-tr(max(s0-.04,0.),r0,h0)+1e-5), V0=cameraPosition-p; float dl=length(V0); vec3 S0=cross(T,V0/max(dl,1e-3)); S0/=max(length(S0),.2); p+=S0*uv.x*max(.15*(.4+.6*smoothstep(0.,.15,s0))*pow(max(1.-s0,0.),.4),dl*.0009); }`,
    fs: 'float x=abs(vUv.x), s=vUv.y; float st=vnoise2(vec2(vUv.x*2.5+vR*9.+vId*30.,s*5.-uTime*2.)); a=(1.-smoothstep(.1,1.,x))*pow(max(1.-s,0.),1.5)*(.3+.8*st)*vL; col=mix(vec3(.08,.32,1.),vec3(.66,.88,1.),pow(max(1.-x,0.),2.)*(1.-s*.75))*.95;' }), { cast: false, receive: false, order: 5 }); tails.frustumCulled = false; root.add(tails);

  yield;
  // —— 远处宫阙剪影与散云
  root.add(farPalaces([[-120, 20, -330, 1.6, 4], [-60, 30, -420, 1.9, 5], [10, 24, -360, 1.3, 3], [60, 34, -460, 2.4, 5], [120, 26, -400, 1.5, 4], [165, 40, -520, 2.2, 5], [-190, 24, -400, 1.9, 5], [-20, 16, -270, 0.8, 3], [90, 14, -280, 0.9, 3]].map(([x, y, z, s, n]) => ({ p: [x, y, z], s, n }))));

  const anchors = {
    stalls: rows[0].xs.map((x) => [x - 0.12, 0, rows[0].z]), rows: rows.map((r) => r.xs.map((x) => [x - 0.12, r.y, r.z])), pitch: PITCH, edge: [EDGE, 0, 0], walkA: [1.5, 0, 0.3], walkB: [-9.35, 0, -0.98],
    pangma: [EDGE - 2.2, 0, 0.6], push: [EDGE - 3.4, 0, 0.6],
    /** 小胖马滚落路径：k 0..1 → { p:[x,y,z], roll:弧度(绕 z 轴，向 +x 滚为负) } */
    roll: (q) => { const x = EDGE - 2.2 + q * 2.6 + Math.max(0, q - 0.4) * 5.2, o = Math.max(0, x - EDGE - 0.15); return { p: [x, -o * o * 0.55 - o * 0.2, 0.6 + o * 0.12], dist: x - (EDGE - 2.2), roll: -(x - (EDGE - 2.2)) / 0.62 }; },
    /** 第 i 匹马奔出 s 秒后的位置：flight(i, s) → { p, yaw, pitch, run } */
    flight: (i, s) => flight(H[i], s, { p: new THREE.Vector3() }),
  };
  const cams = { '3-3': { a: { p: [3.6, 1.6, 7.4], l: [2.4, 1.72, -2], fov: 30 }, b: { p: [-8.6, 1.6, 7.4], l: [-9.8, 1.72, -2], fov: 30 }, whip: { p: [3, 1.35, 6.9], l: [13, 2.6, -2], fov: 42 }, c: { p: [EDGE + 0.2, 1.75, 7.6], l: [EDGE + 0.5, 1.62, 0], fov: 37 } } };
  const O = { p: new THREE.Vector3() }, O2 = { p: new THREE.Vector3() }, m4 = new THREE.Matrix4(), qt = new THREE.Quaternion(), eu = new THREE.Euler(0, 0, 0, 'YXZ'), one = V(1, 1, 1);
  console.log(`# 构建 mawu ${(performance.now() - t0).toFixed(0)} ms`);
  let S;
  return {
    root, look: LOOK, anchors, cams,
    reset() { S = { open: 0, wind: 0.4, run: -1, horses: true, hide: [], cloud: 1, edge: false, seaY: -20, ink: 0, dim: 0 }; },
    /** seaY 云海高低（云沿那一段压低，让出天空）；open 栏门 0..1；run 奔出后的秒数（<0 还在栏里）；hide 不画的近排马编号（换真角色）；horses 总开关；ink 0..1 栏里的马压成深冰蓝（亮背景前看得清）；dim 0..1 栏后的云海暗半档 */
    set(o = {}, c) { Object.assign(S, o); ma.ink.value = S.ink; if (c) { c.wind(1, 0, 0.1, 0.4 + S.wind); if (S.cloud > 0) { c.vol('sea', { y: S.seaY, h: 26, size: 26, cover: 0.72, softness: 1.4, flow: [2, 0, 0.4], far: 1100, lit: 0xfff6e4, ambT: 0xeef7fb, ambB: 0xacd6ec, amb: 2.5 * (1 - 0.34 * S.dim), holes: [[-70, 9, -8, 21, EDGE - 4, 9, -4], [-70, 16, -34, 24, 0, 16, -34]] });
      if (S.edge) c.vol('puff', { e0: [EDGE + 0.35, -0.86, -0.1, 1.75], e1: [EDGE + 0.1, -0.6, 3.5, 1.45], e2: [EDGE + 0.2, -0.72, -3.5, 1.7], e3: [EDGE + 1.5, -1.75, 1.6, 1.6], flat: 0.56, size: 1, billow: 1.1, softness: 0.8, curl: 0.3, lit: 0xfff6e6, ambT: 0xeaf4fa, ambB: 0xa4c4da, amb: 1.25 }); } } },
    commit(t) {
      const s = S.run; ma.group.visible = S.horses; tails.visible = S.horses && s > 0;
      rows.forEach((r, j) => { for (let i = 0; i < r.n; i++) { const a = ease.bounce(S.open) * 1.72; m4.makeRotationX(a).setPosition(r.x1 + 0.45 - (i + 0.5) * PITCH, r.y + 0.06, r.z + 1.35); gates[j].setMatrixAt(i, m4); } gates[j].instanceMatrix.needsUpdate = true; });
      H.forEach((h, i) => {
        flight(h, s, O); const hid = h.row === 0 && S.hide.includes(h.i); eu.set(-O.pitch, Math.PI / 2 + O.yaw, 0); m4.compose(O.p, qt.setFromEuler(eu), one); ma.put(i, hid ? null : m4, O.run, clamp(O.run * 2.5), s <= h.delay);
        if (s <= 0) return; const e = clamp((s - h.delay) / 0.8), L = 0.15 + 0.4 * e; let o = i * (SEG + 1) * 4;
        for (let q = 0; q <= SEG; q++) { const u = q / SEG; flight(h, s - u * L, O2); pd[o++] = O2.p.x - 0.85 - u * 2.2 * e; pd[o++] = O2.p.y + 1.45 - u * 0.15; pd[o++] = O2.p.z; pd[o++] = hid ? 0 : e; }
      });
      ma.done(); if (s > 0) ptex.needsUpdate = true;
    },
  };
});

/** 栏板：上缘是连绵的云头，中间镂出两朵如意；原点在下缘中点 */
function panel(fine) {
  return memo('mwp' + fine, () => {
    const g = new Geo(), W = PITCH - 0.34, n = fine ? 48 : 14, top = [], hs = [[-0.36, 0.23, 0.72], [0, 0.31, 0.78], [0.36, 0.23, 0.72]]; // 三朵云头的 [中心, 半径, 圆心高]（宽以 W 计）
    for (let i = 0; i <= n; i++) { const x = (i / n - 0.5) * W; let y = 0.66; for (const [cx, r, cy] of hs) { const d = (x - cx * W) / (r * 1.75); if (Math.abs(d) < 1) y = Math.max(y, cy + r * 0.95 * Math.sqrt(1 - d * d) - 0.02); } top.push([x, y]); }
    g.add(prism([[-W / 2, 0], [W / 2, 0], ...top.reverse()], 0.11, 0.02, { mode: 0, smoothDeg: 50 })); if (fine) for (const s of [1, -1]) { const q = box(W * 0.9, 0.42, 0.05, 0.015, 1); g.add(q, M4(0, 0.36, s * 0.05)); }
    for (let j = 0; j < g.count; j++) g.b[j * 4] *= 0.62 + 0.38 * Math.min(1, g.p[j * 3 + 1] / 0.7);
    return g; });
}
