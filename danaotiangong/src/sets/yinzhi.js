// 银枝路：银河最外那根枝条，弯弯地通向西边。摘桃时爬过的枝，如今拿来走路。
// 坐标：原点 = 镜 8-5 两人歇脚处（y=0 是路面），路从右前方来，向左后方（西）弯进远处的黑；背光的山谷在西边 GU 处，路从两壁之间穿过。
// 花果山和它头顶那颗橘红小太阳按“永远在画面右下”摆，每一镜各有一个位置，见 anchors.home。
import * as THREE from 'three';
import { defineSet } from '../engine/registry.js';
import { makeSky } from '../engine/sky.js';
import { mesh, fx } from '../engine/mat.js';
import { V, TAU, clamp, lerp, smooth, rng } from '../lib/util.js';
import { lamps, worlds } from './kit/lamp.js';
import { spine, twigsOf, branchGeo, auraGeo, branchMat, auraMat } from './kit/branch.js';
import { stardust, leaves } from './kit/yinhe.js';
import * as N from './kit/nature.js';
import { huiA } from './lingxiao.js';

const LOOK = {
  key: { dir: [-0.55, 0.5, -0.7], col: 0xe6eaff, int: 1.5 }, fill: { dir: [0.6, 0.25, 0.75], col: 0x8fa6dc, int: 0.30 }, hemi: { sky: 0x7f94d0, gnd: 0x4a5070, int: 0.36 }, env: { id: 'studio', k: 0.16 },
  fog: { col: 0x060a18, sun: [0, 0, 0], dens: 0.0016, hk: 0, hy: 0, max: 0.8 }, rim: { col: 0xcfdcff, int: 0.95, dir: [-0.35, 0.5, -1], p: 2.8 }, bg: 0x02030a, post: { exposure: 1.1, bloom: 0.55, bloomThr: 1, sat: 1.08, con: 1.05, vig: 0.34 },
};
/** 背光的山谷：几乎全黑，只剩石壁与人的轮廓 */
const NIGHT = { key: { dir: [0.35, 0.6, -0.75], col: 0x9db8ea, int: 0.32 }, fill: { int: 0.035 }, hemi: { sky: 0x6f8cc8, gnd: 0x20263a, int: 0.075 }, env: { id: 'studio', k: 0.012 }, fog: { col: 0x02040a, dens: 0.006, max: 0.75 }, rim: { col: 0xa8c0f0, int: 0.42, dir: [0.25, 0.6, -1], p: 2.6 }, post: { exposure: 1.12, bloom: 0.5, sat: 1.0, grain: 0.034, lift: [0.002, 0.003, 0.006] } };

defineSet('yinzhi', function* (stage) {
  const t0 = performance.now(), root = new THREE.Group(), R = rng(31), add = (o) => { root.add(o.root || o); return o; };
  const sky = add(makeSky(stage, { top: 0x050816, mid: 0x0c1430, bot: 0x04050c, midH: 0.5, gain: 0.8, stars: 14000, starK: 1.25, seed: 21, nebK: 0.5, nebula: { seed: 14, c1: 0x24407c, c2: 0x54437a, c3: 0xdfe2ff, c4: 0x4a5674, base: 0x02030a, band: [0.62, 1, 0.35], width: 0.34, dust: 0.9, fill: 0.10, coreGlow: 0.04, cores: [[-0.8, 0.45, -1, 0.8, 0.5], [0.5, 0.0, -1, 0.5, 0.5]] } }));

  yield;
  // —— 路：一根枝背压平的长枝
  const PTS = [[70, 10, 64], [44, 3, 34], [22, -0.9, 13], [8, -1.25, 2.6], [0, -1.2, 0], [-9, -1.2, -1.6], [-24, -1.6, -8], [-40, -1.0, -22], [-52, 1.4, -44], [-50, 5, -74], [-66, 11, -112], [-104, 18, -150], [-160, 27, -186], [-236, 42, -262], [-300, 64, -380]];
  const sp = spine({ pts: PTS, seed: 5, gnarl: 0.085, flat: 0.8, radii: [1.9, 1.75, 1.62, 1.55, 1.5, 1.42, 1.3, 1.15, 0.95, 0.65, 0.2] }), bm = branchMat(), am = auraMat();
  const side = []; { const r = rng(9); for (let i = 0; i < 34; i++) { const u = 0.05 + 0.9 * (i + r() * 0.7) / 34, F = sp.frame(u), e = i % 2 ? 1 : -1, rr = sp.rad(u), L = 3 + r() * 9, a = F.p.clone().addScaledVector(F.S, e * rr * 0.9).addScaledVector(F.U, -rr * 0.4), d = F.S.clone().multiplyScalar(e).addScaledVector(F.T, 0.5 * (r() - 0.3)).addScaledVector(F.U, 0.35 * r()).normalize(); if (F.p.length() < 9 && e * F.S.z > 0) continue; const pts = [0, 1, 2, 3, 4].map((k) => { const v = k / 4; return a.clone().addScaledVector(d, L * v).add(V(0, L * (0.45 * v - 0.75 * v * v), 0)); }); side.push(spine({ pts, r0: rr * 0.24, r1: 0.03, seed: i, gnarl: 0.15 })); } }
  const tw = side.flatMap((s, i) => twigsOf(s, { n: 3, seed: i, u0: 0.35, len: 0.4, droop: 0.6, r: 0.4 })), list = [{ sp, rad: 30, seg: 300, aura: 0.75, head: 1 }, ...side.map((s) => ({ sp: s, rad: 8, seg: 16, aura: 0.8 })), ...tw.map((s) => ({ sp: s, rad: 5, seg: 8, aura: 0.8 }))];
  yield;
  const road = add(mesh(branchGeo(list), bm, { cast: true, receive: true, cull: false })), halo = add(new THREE.Mesh(auraGeo(list), am)); halo.frustumCulled = false; halo.renderOrder = 3; void road;
  yield;
  const dustP = add(stardust([{ sp }], 2600, 8)), lv = add(leaves([...side, ...tw].map((s) => ({ sp: s })), 4));
  const uOf = (x) => { let a = 0, b = 1; for (let i = 0; i < 28; i++) { const m = (a + b) / 2; sp.at(m).x > x ? (a = m) : (b = m); } return (a + b) / 2; }; // 前半段 x 单调
  const lenU = (d) => clamp(uOf(0) + d / sp.len), onRoad = (d, off = 0) => { const u = lenU(d), F = sp.frame(u); const p = sp.at(u); return p.addScaledVector(F.S, off); }, yawAt = (d) => { const T = sp.dir(lenU(d)); return Math.atan2(T.x, T.z); };

  yield;
  // —— 枝梢上的桃灯，底下各有一户；更远处也是
  const NL = [], NW = [], KD = ['cun', 'dao', 'tian', 'an'], TT = ['bai', 'qing', 'fen', 'bai'];
  for (const s of [...side, ...tw]) { if (R() < 0.45) continue; const p = s.at(0.98); if (Math.abs(p.x) < 5 && p.z > -1.5) continue; const sz = 0.11 + R() * 0.06, len = 6 + R() * 8, w = len * 0.11, tint = TT[Math.floor(R() * 4)]; NL.push({ p: p.add(V(0, -sz * 1.5, 0)), s: sz, len, w, tint }); NW.push({ p: p.clone().add(V(0, -len, 0)), s: w * 0.94, kind: KD[Math.floor(R() * 4)], tint, seed: Math.floor(R() * 4) }); }
  for (let i = 0; i < 260; i++) { const a = R() * TAU, d = 170 + R() * 620, y = lerp(-140, 330, R()) * (0.4 + d / 700), s = 0.7 + R() * 0.7, len = 26 + R() * 26, w = len * 0.11, tint = TT[Math.floor(R() * 4)], p = V(Math.cos(a) * d, y, Math.sin(a) * d); NL.push({ p, s, len, w, tint, k: 0.8 }); NW.push({ p: p.clone().add(V(0, -len, 0)), s: w * 0.94, kind: KD[Math.floor(R() * 4)], tint, seed: Math.floor(R() * 6) }); }
  const L = add(lamps({ items: NL, detail: 0 })), W = add(worlds({ items: NW, detail: 0, smoke: false }));

  yield;
  // —— 路边歇脚的石头
  const ST = V(1.62, 0, -0.12), stone = N.rock({ size: 0.44, seed: 7, n: 2, detail: 9, flat: 0.8, look: { gold: 0.05, pig: 0.15, moss: 0, qing: 0x8a98ae, zhe: 0x6c7488 } }); ST.y = sp.at(uOf(ST.x)).y; stone.root.position.copy(ST).add(V(0, 0.06, 0)); add(stone);
  yield;
  // —— 背光的山谷：两列石峰夹着路
  const GD = 66, gp = onRoad(GD), gy = yawAt(GD), gu = new THREE.Group(); gu.position.copy(gp); gu.rotation.y = gy; add(gu); const GM = { gold: 0.12, pig: 0.35, moss: 0.2, qing: 0x33506e, zhe: 0x3c4252 };
  const pk = N.peaks({ list: [[-9.5, -16, 34, 6], [-8.2, -2, 27, 5], [-10.5, 12, 38, 7], [-15, 2, 52, 9], [9.2, -13, 30, 5.5], [8.6, 3, 25, 4.6], [11, 17, 41, 7], [16, -2, 56, 9], [-13, 30, 30, 6], [14, 34, 34, 6]].map(([x, z, H, R0], i) => ({ p: [x, -13, z], H, R: R0, yaw: i * 1.3, tone: 0.5 })), eye: [0, 0], lod: [60, 200], details: [1, 1, 1], variants: 3, look: GM, scale: 0.34 }); gu.add(pk.root);

  yield;
  // —— 家：一座小青山，头顶一盏橘红的小太阳
  const SUN = { s: 1, at: V(0, 0, 0) }, hm = new THREE.Group(); add(hm); const hl = lamps({ items: [{ p: [0, -0.5, 0], s: 0.2, tint: 'home', len: 1.5, w: 1.0, seed: 0.4 }], detail: 2, twig: false }), hw = worlds({ items: [{ p: [0, -2.92, 0], s: 1.28, kind: 'jia', seed: 1, yaw: 0, tint: [1, 0.62, 0.36] }], detail: 1, smoke: false }); hm.add(hl.root, hw.root);
  // 山脚一圈薄云：虚焦以后，托住这座山、让它看得出是“浮着”的，就是这一道横的亮
  const cg = new THREE.BufferGeometry(), cl = { p: [], u: [], b: [], i: [] }; for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU + 0.2, k = cl.p.length / 3, w = 0.62 + 0.5 * ((i * 37) % 10) / 10; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { cl.p.push(x * w, y * w * 0.30, 0); cl.u.push(x * 0.5 + 0.5, y * 0.5 + 0.5); cl.b.push(Math.sin(a) * 1.44, -3.10 + 0.12 * Math.sin(i * 2.4), Math.cos(a) * 0.80, i / 11); } cl.i.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  cg.setAttribute('position', new THREE.Float32BufferAttribute(cl.p, 3)); cg.setAttribute('normal', new THREE.Float32BufferAttribute(cl.p.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3)); cg.setAttribute('uv', new THREE.Float32BufferAttribute(cl.u, 2)); cg.setAttribute('bake', new THREE.Float32BufferAttribute(cl.b, 4)); cg.setIndex(cl.i);
  const hc = mesh(cg, fx({ add: false, fog: 0, bake: true, vs: 'float ms=length(modelMatrix[0].xyz); mat3 im=transpose(mat3(modelMatrix)); p=bake.xyz+im*(vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0])*position.x+vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1])*position.y)/ms;', fs: 'vec2 q=(vUv-.5)*2.; float d=dot(q,q); if(d>1.) discard; float n1=vnoise(vec3(q.x*1.6+vBake.w*40.+uTime*.05,q.y*1.3,uTime*.03))*.62+vnoise(vec3(q.x*4.+vBake.w*70.,q.y*3.+uTime*.04,2.))*.38; a=(1.-d)*(1.-d)*smoothstep(.20,.72,n1)*.62; col=mix(vec3(.26,.32,.46),vec3(.86,.78,.72),smoothstep(-.5,.7,q.y+(n1-.5)))*.62;' }), { cast: false, receive: false, cull: false, order: 2 }); hm.add(hc);

  const W7 = onRoad(21), hui = huiA([W7.x, W7.y, W7.z], 0.35);
  const inCam = (k, d, sx, sy) => { const p = V(...k.p), f = V(...k.l).sub(p).normalize(), r = V().crossVectors(f, V(0, 1, 0)).normalize(), u = V().crossVectors(r, f), h = Math.tan((k.fov * Math.PI) / 360) * d; return p.addScaledVector(f, d).addScaledVector(r, sx * h * 2.2).addScaledVector(u, sy * h); };
  const F0 = sp.frame(lenU(GD)), g = (x, y, z) => gp.clone().addScaledVector(F0.S, x).addScaledVector(F0.T, z).add(V(0, y, 0)).toArray();
  const cams = {
    '8-4c': { p: [2.6, 1.35, 3.2], l: [0.1, 1.28, 0], fov: 24 },
    '8-5': { p: [-0.05, 1.12, 7.4], l: [0.0, 1.02, 0], fov: 22.5 },
    '挥A': hui, '8-7': hui,
    '8-8': { a: { p: g(-0.5, 1.15, -3.9), l: g(0.10, 1.12, 3), fov: 29 }, b: { p: g(14, 40, -66), l: g(-6, 20, 60), fov: 40 }, c: { p: g(30, 62, -112), l: g(-10, 46, 60), fov: 42 } },
  };
  const home = { '8-5': inCam(cams['8-5'], 130, 0.80, -0.06), '8-7': inCam(hui, 150, 0.66, -0.34), '8-8': inCam(cams['8-8'].c, 300, 0.47, -0.10) };
  const anchors = { rest: V(0, 0, 0), monk: onRoad(1.35, 0), stone: ST.clone().add(V(0, 0.36, 0)), wave: W7, gorge: gp, onRoad, yawAt, home, wukong8: onRoad(GD + 1.3, 0.55), monk8: onRoad(GD, -0.62) };
  const CAST = []; root.traverse((o) => { if (o.castShadow && o !== stone.root && o.parent !== stone.root) CAST.push(o); }); let cast = 1;
  let st; const S0 = { night: 0, sun: 1, sunAt: '8-5', sunR: 1, stars: 1, lamps: 1, gorge: false, stone: true, breath: 0.5 };
  console.log(`# 构建 yinzhi ${(performance.now() - t0).toFixed(0)} ms`);
  return {
    // 家只有一个好看的正面（尖峰错开、白瀑朝外）：机位定了以后转过去朝着镜头
    commit() { if (hm.visible) hm.rotation.y = Math.atan2(stage.camPos.x - hm.position.x, stage.camPos.z - hm.position.z); },
    root, look: LOOK, NIGHT, anchors, cams, sky, sp,
    reset() { st = { ...S0 }; L.reset(); W.reset(); hl.reset(); hw.reset(); const u = bm.userData.u; u.uGlow.value = 1; u.uStar.value = 1; am.uniforms.uAura.value = 1; },
    set(o = {}, c) {
      Object.assign(st, o); if (cast !== (st.cast ?? 1)) { cast = st.cast ?? 1; for (const q of CAST) q.castShadow = !!cast; } // cast 0：路和石壁不投影，只剩人的影子（取景框的边会把大影子齐齐切断）
      if (st.night > 0) c?.look(NIGHT, st.night); const k = lerp(1, 0.07, clamp(st.night)) * (st.glow ?? 1); bm.userData.u.uGlow.value = k; am.uniforms.uAura.value = k * 0.9 * (st.halo ?? 1); /* halo：枝条外那圈柔光。它是朝着镜头的一条带子，镜头贴着路升到头顶时会拧出直边来（8-8），那几秒收掉 */ dustP.set({ k }); sky.u.uStarK.value = 1.25 * st.stars; sky.u.uNebK.value = lerp(0.5, 0.16, clamp(st.night)); sky.u.uGain.value = lerp(0.8, 0.4, clamp(st.night)); L.set({ k: st.lamps, breath: st.breath }); L.root.visible = W.root.visible = st.lamps > 0.01; W.set({ lit: st.lamps });
      gu.visible = st.gorge; stone.root.visible = st.stone; const p = typeof st.sunAt === 'string' ? home[st.sunAt] : V(...(st.sunAt.isVector3 ? st.sunAt.toArray() : st.sunAt)); hm.visible = st.sun > 0; hm.position.copy(p); const q = (st.sunAt === '8-8' ? 26 : st.sunAt === '8-7' ? 4.2 : 3.4) * st.sunR; hm.scale.setScalar(q); // 太阳：中心不动（山顶上空 y=-.5 那一点），直径放大一半；8-8 俯瞰那次光晕本来就够，只放一点点
      const big = st.sunR > 4, ss = big ? 1.12 : 1.5; hl.root.scale.setScalar(ss); hl.root.position.y = 0.5 * (ss - 1); hl.set({ k: st.sun * 2.4, breath: 0.15, halo: big ? 1.0 : 1.35, cone: big ? 0.7 : 0.45, grain: 1 }); hw.set({ lit: st.sun, gain: 1.75, pool: 0.25 }); hc.material.uniforms.uK.value = st.sun; void smooth;
    },
  };
});
