// 八卦炉。
// mode 'in'  炉膛里往外拍：圆门在正中（门心 = anchors.door），门外站老君，门里炭床上蜷着悟空。
// mode 'out' 炉外：玉台上空悬着一团白火，八道刻卦的青铜巨环像浑天仪一样缓缓转；burst 0..1 炸开。
import * as THREE from 'three';
import { defineSet } from '../engine/registry.js';
import { mat, fx, mesh } from '../engine/mat.js';
import { makeSky } from '../engine/sky.js';
import { at, clamp, lerp, smooth, rng, V, TAU } from '../lib/util.js';
import { archMats } from './kit/arch/mats.js';
import { palaceFar } from './kit/arch/build.js';
import { plinth, railing, stairs, rectPts, polyPts } from './kit/arch/parts.js';
import { Kit, lathe, M4 } from './kit/arch/prim.js';
import * as L from './kit/lu.js';

const IN = { key: { dir: [0.25, 0.85, -0.55], col: 0xeaf8ff, int: 2.6 }, fill: { dir: [0, 0.2, 1], col: 0x9fd0e0, int: 0.35 }, hemi: { sky: 0x9fc4d0, gnd: 0xd8f0f4, int: 0.42 }, env: { id: 'lunei', k: 0.8 }, fog: { col: 0x0c1518, dens: 0.012, hk: 0, hy: 0, max: 0.6 }, rim: { col: 0xe4fbff, int: 1.2, p: 2.6 }, bg: 0x0a1012, post: { exposure: 1.0, bloom: 0.42, bloomThr: 1.5, bloomWide: 0.3, vig: 0.42, sat: 1.12, con: 1.16 } };
const OUT = { key: { dir: [0.55, 0.62, 0.55], col: 0xffe9c4, int: 2.3 }, fill: { dir: [-0.8, 0.2, 0.4], col: 0xbcd8f4, int: 0.6 }, hemi: { sky: 0xeef4fa, gnd: 0xe8d8b8, int: 0.42 }, env: { id: 'luwai', k: 0.9 }, fog: { col: [0.80, 0.86, 0.90], dens: 0.0013, hk: 0, hy: 0, max: 0.85 }, rim: { col: 0xf2fbff, int: 0.9, p: 2.8 }, bg: 0xe6e4dc, post: { exposure: 1.12, bloom: 0.55, bloomThr: 1.6, bloomWide: 0.35, vig: 0.26, sat: 1.25, con: 1.2 } };

const DOOR = V(0, 1.35, -2.6), DR = 0.5;                 // 炉内：门心与门洞半径
const FC = V(0, 3.75, 0), FR = 2.05, DAIS = 1.35;         // 炉外：火心、火球半径、丹墀高
const DV = V(0, -0.30, 0.954);                            // 炉外：炉门朝向
// 八道环：[半径, 宽, 厚, 倾角轴(两角), 转速, 初相]
const RINGS = [[2.30, 0.44, 0.13, 0.35, 0.2, 0.42, 0.0], [2.46, 0.36, 0.12, 1.25, 0.9, -0.36, 1.1], [2.62, 0.48, 0.13, 0.85, 2.1, 0.31, 2.3], [2.79, 0.34, 0.12, 1.42, 2.9, -0.28, 0.6], [2.95, 0.46, 0.13, 0.62, 3.9, 0.25, 3.4], [3.11, 0.34, 0.12, 1.10, 4.7, -0.22, 1.9], [3.27, 0.42, 0.13, 1.50, 5.5, 0.19, 4.2], [3.44, 0.50, 0.14, 0.22, 5.9, -0.16, 5.2]];
const FLY = [[0.95, 0.35, 0.55], [-0.75, 0.65, 0.35], [0.45, 0.95, -0.4], [-0.95, 0.1, -0.35], [0.15, 0.55, 1.0], [-0.5, 0.35, 0.9], [0.85, 0.75, -0.55], [-0.2, 1.0, -0.15]];

defineSet('bagualu', function* (stage) {
  const T0 = performance.now(), root = new THREE.Group(), IG = new THREE.Group(), OG = new THREE.Group(); root.add(IG, OG);
  stage.defEnv('lunei', { top: 0x3a4a4e, mid: 0x8fb4bc, bot: 0xe8f6f6, soft: [{ dir: [0.9, 0.0, 0.2], col: 0xeafcff, int: 7, size: 0.5 }, { dir: [-0.9, 0.0, 0.2], col: 0xfff4d8, int: 6, size: 0.5 }, { dir: [0, 0.1, -1], col: 0xfff6e4, int: 4, size: 0.3 }] });
  stage.defEnv('luwai', { top: 0x9fc0dc, mid: 0xf4efe2, bot: 0xcfc4ac, soft: [{ dir: [0, 0.35, 1], col: 0xf4fcff, int: 5, size: 0.5 }, { dir: [0.7, 0.8, 0.2], col: 0xffefd0, int: 8, size: 0.35 }] });

  yield;
  // ———————————————— 炉内
  const cham = L.chamber(3.35, 0.86, 0); cham.position.set(0, 1.35, 0); cham.scale.set(1.12, 0.92, 0.86); IG.add(cham);
  const door = L.furnaceDoor({}); door.root.position.copy(DOOR); door.root.scale.setScalar(DR); IG.add(door.root);
  const sky0 = mesh(new THREE.PlaneGeometry(16, 9), fx({ transparent: false, add: false, depthWrite: true, fog: false, uniforms: { uB: { value: 1 } }, decl: 'uniform float uB;', fs: 'vec2 q=(vUv-.5)*vec2(16.,9.); float r=length(q-vec2(.2,.4)); col=mix(vec3(1.9,1.72,1.36),vec3(.62,.86,1.05),smoothstep(.2,3.4,r)); /* 虚了的殿柱与檐 */ float c=smoothstep(.62,.70,abs(fract(q.x*.42+.16)-.5)*2.); col*=1.-.26*c*smoothstep(2.2,-.4,q.y); col*=1.-.30*smoothstep(1.35,1.5,q.y)*smoothstep(2.0,1.8,q.y); col*=uB; a=1.;' }), { cast: false, receive: false, cull: false }); sky0.position.set(0, 1.9, -9); IG.add(sky0);
  const sill = lathe([[0.0, 0], [2.6, 0], [2.7, -0.06], [2.7, -0.5]], 40).build(), sl = mesh(sill, archMats().jade); sl.position.set(0, 0, -5.4); IG.add(sl); // 门外的玉地
  const bed = L.emberBed(1.75); bed.position.set(0, 0.70, 0.25); IG.add(bed);
  const S = [L.fireSheet({ w: 6.4, h: 3.0, lo: 0.10, hi: 2.35, inn: 0.62, out: 1.75, freq: 1.35, speed: 1.05, seed: 1, order: 3 }), L.fireSheet({ w: 5.4, h: 2.4, lo: 0.16, hi: 1.75, inn: 0.72, out: 1.55, freq: 1.8, speed: 1.2, seed: 4, order: 4 }), L.fireSheet({ w: 3.4, h: 1.2, lo: 0.20, hi: 0.62, inn: 0.42, out: 1.0, freq: 3.2, speed: 0.85, seed: 7, order: 5, dens: 0.8 }), L.fireSheet({ w: 2.8, h: 1.0, lo: 0.0, hi: 0.70, inn: 0.42, out: 0.95, freq: 3.4, speed: 1.0, seed: 9, order: 8, dens: 0.75 })];
  [[0.20, -2.05], [0.34, -1.05], [0.72, -0.35], [0.56, 1.05]].forEach(([y, z], i) => { S[i].root.position.set(0, y, z); IG.add(S[i].root); });
  const quilt = L.fireQuilt(); quilt.root.position.set(0, 0.76, 0.22); quilt.root.scale.set(0.60, 0.40, 0.42); IG.add(quilt.root);

  yield;
  // ———————————————— 炉外
  const sky = makeSky(stage, { top: 0x1c5aa0, mid: 0xf4e6c4, bot: 0xa9bccb, midH: 0.07, gain: 1.5, stars: 0, sun: { dir: [-0.5, 0.35, -1], col: 0xfff0d2, int: 3, size: 0.0001, halo: 0.6 } }); OG.add(sky.root);
  const far = palaceFar({ count: 40, radius: 300, depthZ: 380, rise: 70, seed: 11 }); far.root.position.set(-30, -34, -90); OG.add(far.root);
  { const k = new Kit(archMats()), R = 9.2; plinth(k, polyPts(R, 24), -2.2, 2.2, { fine: true }); const ring = polyPts(R - 0.35, 24).map(([x, z]) => [x, 0, z]); railing(k, [...ring.slice(2), ...ring.slice(0, 1)].map((p) => p), { h: 1.0, gap: 2.2, detail: 2 });
    plinth(k, rectPts(1.55, 1.30, 0, 4.95), 0, DAIS, { fine: true, out: 0.12 }); k.push(M4(0, DAIS, 6.25)); stairs(k, { w: 2.0, h: DAIS, steps: 7, tread: 0.3, danbi: 0, detail: 1, rail: false }); k.pop(); // 丹墀
    k.put('bronze', lathe([[1.0, 0], [1.9, 0], [2.0, 0.08], [1.92, 0.16], [1.6, 0.2], [1.5, 0.34], [1.72, 0.5], [2.05, 0.6], [2.08, 0.68], [1.9, 0.7], [1.3, 0.5], [0.001, 0.4]], 64), M4(0, 0, 0)); OG.add(k.done('台')); }
  const ball = L.fireBall(); ball.root.position.copy(FC); ball.root.scale.setScalar(FR); OG.add(ball.root);
  const rings = RINGS.map(([R, w, th], i) => { const b = L.band(R, w, th, i); OG.add(b); return b; });
  const odoor = L.furnaceDoor({ outer: 1.66 }); odoor.root.scale.setScalar(0.56); OG.add(odoor.root);
  const oq = new THREE.Quaternion().setFromUnitVectors(V(0, 0, -1), DV.clone().normalize());
  const eyes = L.goldEyes(); root.add(eyes.root);

  const def = { mode: 'in', door: 1, ring: 0, hot: 0, heat: 1, breath: 0, quilt: 1, back: 1, wall: 1, sheets: null, nest: null, burst: 0, inhale: 0, spin: 1, turn: 0, clouds: 1, eyes: null, vol: true };
  const X = V(1, 0, 0), Y = V(0, 1, 0), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), ax = V();
  console.log(`# 构建 bagualu ${Math.round(performance.now() - T0)} ms`);
  return {
    root, look: IN, FC, FR, DAIS,
    cams: {
    '5-8': { a: { p: [0,1.35,3.35], l: [0,1.33,-2.6], fov: 21.5 }, b: { p: [0,1.35,3.05], l: [0,1.33,-2.6], fov: 21.5 } },
    '5-9': { a: { p: [8.6,3.2,11.4], l: [0.3,3.5,0.6], fov: 37.0 }, b: { p: [5.7,2.9,5.9], l: [0.05,2.8,2.7], fov: 32.0 } }, // 全景 → 凑近炉门
    '5-9b': { a: { p: [8.8,3.6,12.6], l: [0.2,4,0.8], fov: 44.0 }, b: { p: [2.3,3.07,3.35], l: [0,2.85,4.95], fov: 24.0 } }, // 气浪掀回 → 老君脸
    '5-9c': { a: { p: [0.06,2.69,5.14], l: [0,2.59,2.5], fov: 23.0 }, b: { p: [0.06,2.95,4.55], l: [0,2.87,2.5], fov: 23.0 } }, // 玉盘高度抬起 → 对上金眼
    },
    anchors: { door: DOOR, laojunIn: V(0, -0.36, -3.16), nest: V(0, 0.66, -0.25), doorOut: FC.clone().addScaledVector(DV, FR * 1.02), laojunOut: V(0, DAIS, 4.35), plate: V(0, DAIS + 1.02, 4.0), eyes: V(0, DAIS + 1.62, 2.55), wukongOut: V(0, DAIS + 0.25, 2.5), lampL: V(1.0, 1.35, -0.6), lampR: V(-1.0, 1.35, -0.6) },
    reset() {},
    set(o, c) {
      const p = { ...def, ...o }, t = p.t ?? c.t, inn = p.mode === 'in'; IG.visible = inn; OG.visible = !inn; c.look(inn ? IN : OUT);
      // 火光：慢的呼吸叠快的抖
      const fl = 0.90 + 0.10 * Math.sin(t * 7.3) * Math.sin(t * 3.1 + 1) + 0.07 * Math.sin(t * 17.7 + 2 * Math.sin(t * 5.1)); L.heatU.uFlick.value = fl; L.heatU.uHeat.value = p.heat; this.flick = fl * p.heat;
      eyes.set(p.eyes || {});
      if (inn) { door.set({ open: p.door, ring: p.ring, hot: p.hot }); sky0.material.uniforms.uB.value = p.back; const b = p.breath; cham.material.userData.u.uHl.value.z = 1 - p.wall; const ks = p.sheets || [1, 1, 0.85, 0.85], N = p.nest || [0, 0.76, 0.22, 0.62, 0.36, 0.42]; /* wall 炉壁亮度 0..1；sheets 四层火帘各自的浓淡（第四层在他身前，会糊脸）；nest 火被盖在哪儿 [x,y,z,半宽,高,半深] */ S.forEach((s, i) => s.set({ k: ks[i], lo: [0.10, 0.16, 0.20 + 0.07 * b, 0][i] })); quilt.set({ k: p.quilt, rise: b }); quilt.root.position.set(N[0], N[1], N[2]); quilt.root.scale.set(N[3], N[4] + 0.05 * b, N[5]); return; }
      const B = clamp(p.burst), ex = B > 0 ? 1 - Math.pow(1 - B, 3) : 0; ball.set({ k: 1 - 0.25 * p.inhale, open: B > 0 ? Math.min(1, B * 4.2) : 0 }); ball.root.scale.setScalar(FR * (1 - 0.10 * p.inhale));
      RINGS.forEach(([R, w, th, a, b, sp, ph], i) => {
        const m = rings[i]; ax.set(Math.sin(b), 0, Math.cos(b)); q0.setFromAxisAngle(ax, a + 0.10 * Math.sin(t * 0.3 + ph)); q1.setFromAxisAngle(Y, t * sp * p.spin + ph); m.quaternion.copy(q0).multiply(q1); q2.setFromAxisAngle(Y, t * 0.10 * p.spin + p.turn); m.quaternion.premultiply(q2); /* turn 八道环整体转过去多少弧度：让哪一面不挡着炉门 */
        m.position.copy(FC); m.scale.setScalar(1 - 0.035 * p.inhale); m.material.userData.u.uHot.value = p.hot; if (B > 0) { const d = V(...FLY[i]).normalize(); m.position.addScaledVector(d, 46 * Math.pow(B, 1.25) * (0.8 + 0.05 * i)); m.position.y -= 14 * B * B; q2.setFromAxisAngle(V(d.z, 0.3, -d.x).normalize(), B * (10 + i * 1.7) * (i % 2 ? 1 : -1)); m.quaternion.premultiply(q2); } });
      odoor.root.position.copy(FC).addScaledVector(DV, FR * (1.10 - 0.1 * p.inhale)); odoor.root.quaternion.copy(oq); odoor.set({ open: p.door * 0.5, ring: 0, hot: p.hot }); odoor.root.visible = B < 0.8; if (B > 0) { odoor.root.position.addScaledVector(V(0.4, 0.75, 1).normalize(), 42 * Math.pow(B, 1.1)); q2.setFromAxisAngle(X, -B * 16); odoor.root.quaternion.premultiply(q2); }
      if (p.vol) { const h = 14 + 120 * (B > 0 ? 1 - Math.pow(1 - B, 2) : 0); c.vol('sea', { y: -26, h: 22, size: 24, cover: 0.76, softness: 1.4, flow: [1.6, 0, 0.4], far: 1000, lit: 0xfff6e6, ambT: 0xf2f6fa, ambB: 0x9cb4c8, amb: 0.95, holes: [[0, -4, 0, h * (B > 0 ? 1 : 0.9)]] }); }
      const g = L.heatU.uFlick.value * p.heat * (1 - Math.min(1, B * 3)); c.light(0, [FC.x + 0.5, FC.y + 0.8, FC.z + 3.4], 0xeafaff, 20 * g).light(1, [FC.x + 2.4, FC.y, FC.z - 1.4], 0xd8f4ff, 26 * g);
    },
  };
});
