// 哪吒：莲瓣甲、混天绫、火尖枪、脚下两只风火轮、背后六条光影手臂、整个人旋成火环。
import * as THREE from 'three';
import { defineActor } from '../engine/registry.js';
import { Actor } from '../engine/actor.js';
import { decodeMesh } from '../lib/meshbin.js';
import { mesh, fx } from '../engine/mat.js';
import { U } from '../engine/globals.js';
import { clamp, lerp, smooth } from '../lib/util.js';
import { Fire } from '../fx/index.js';
import { FLAME, softGround, wheelGeo, wheelMat } from './huolun.js';
import { fixStrands } from './erlang.js';
import bytes from '../assets/mesh/nezha.bin';
import * as K from './kit.js';

const D = Math.PI / 180, RED = 0xb01c22, WR = .155; // 轮半径
export function makeNezha(stage) {
  const d = decodeMesh(bytes), J = d.joints, H = 1.3, hd = H / 5, cy = H - hd / 2, st = { chestP: [0, .84, .1] }, A = d.meta.arm, bn = d.meta.bun, bd = d.meta.bunN;
  const skin = K.skinMat({ ...st, color: 0xf6d3bd, lip: 0xc8504a, hair: 0x14100f, sss: 0x7a2a20 }), eye = K.eyeMat({ iris: 0x7a3c1c, r: .53, pupil: .25, sclera: 0xf2ecea, spark: 1.3 }), ink = K.hairMat({ color: 0x0e0a0a, gloss: .3, rim: .25, sss: 0 });
  const petal = (o = {}) => K.hairMat({ ...st, color: 0xf7dcd8, tip: 0xc22630, gloss: .22, sss: 0xc04a50, rim: 1.1, streak: 22, bake: true, ...o });
  const gold = K.metalMat({ ...st, color: 0xdcb25a, trim: 0xf2dc9c, inlay: 0x8f1f1c, rough: .28, wear: .4 }), silk = K.clothMat({ ...st, color: RED, trim: 0xd9b25a, gold: 0xe0b860, pat: K.PAT.yun, freq: 24, gilt: .3, silk: .9 }), pants = K.clothMat({ ...st, color: 0xeee6da, trim: RED, silk: .5 });
  const hair = K.hairMat({ ...st, color: 0x100c0e, tip: 0x2a1c1e, gloss: .8, sss: 0x140a0a, rim: 1, bake: true }), cinn = K.jadeMat({ color: 0xc01420, sss: 0x600810, rough: .3, glow: .15 }), teeth = K.mouthMat(0xf0e6d6);
  const ling = K.gauzeMat({ ...st, color: 0xa3101c, gold: 0xe0b860, sss: 0x6a0c16, rest: true, alpha: .95 }), tie = K.gauzeMat({ ...st, color: 0xb3161f, gold: 0xb3161f, sss: 0x901a20, rest: true, alpha: 1 });
  const { spear, tassel, armfx, ...geos } = d.geos, sp = new THREE.Group(); sp.add(mesh(spear, K.metalMat({ color: 0xd8dce2, trim: 0xf0d890, inlay: 0x7a1518, rough: .22, inlayRough: .4 }), { cull: false }), mesh(tassel, K.hairMat({ color: 0x8a1016, tip: 0xc8222a, sss: 0x500a0c, rim: .8 }), { cull: false })); sp.userData.len = d.meta.spear;
  const h = (x, y, z) => [x * hd, cy + y * hd, z * hd];
  // 混天绫：两股从脑后的弧顶分开，绕过肩外侧再甩到身后。前段硬（撑住弧形），后段软
  const sash = (m) => ({ bone: 'chest', sideDir: [0, m, 0], pts: [[-m * .035, 1.332, -.25 - .004 * m], [m * .05, 1.334, -.25 - .002 * m], [m * .17, 1.3, -.25], [m * .32, 1.16, -.2], [m * .37, .96, -.12], [m * .33, .76, -.17], [m * .45, .6, -.4], [m * .6, .58, -.72], [m * .7, .66, -1.05]], n: 19, kind: 'ribbon', width: (u) => .05 + .018 * Math.sin(u * 9), stiff: [70, 4], gravity: .32, drag: 2.6, flutter: 1.1, pad: .02, mat: ling });
  const bunT = (m) => ({ bone: 'head', pts: [[m * (bn[0] + bd[0] * .01), bn[1] - .01, bn[2] - .03], [m * (bn[0] + .05), bn[1] - .01, bn[2] - .08], [m * (bn[0] + .085), bn[1] - .1, bn[2] - .12], [m * (bn[0] + .1), bn[1] - .22, bn[2] - .13]], n: 8, kind: 'ribbon', width: (u) => .013 + .008 * u, stiff: [14, 3], gravity: .5, drag: 2.4, flutter: .8, mat: tie });
  const w = new Actor(stage, {
    ...d, name: 'nezha', geos, height: H, headH: hd, seed: 33,
    mats: { default: gold, head: skin, body: skin, eyeL: eye, eyeR: eye, lash: ink, brows: ink, dot: cinn, teethU: teeth, teethD: teeth, tongue: K.mouthMat(), hair, locks: hair, bow: K.clothMat({ color: RED, silk: .8 }), vest: silk, pants, cup: petal(), lotus: petal({ color: 0xf9e4de }), yoke: petal({ color: 0xf5d2ce }) },
    parts: { lash: { cast: false }, eyeL: { cast: false }, eyeR: { cast: false }, dot: { cast: false } },
    face: { lidClose: 51, lidCloseD: 11, brow: 14, jaw: 15 }, body: { chest: .085, spine: .078, hips: .1, arm: .032, fore: .028, leg: .062, shin: .038 },
    sockets: { wheelL: { bone: 'footL', pos: [J.footL[0], -WR * .98, J.footL[2] + .03] }, wheelR: { bone: 'footR', pos: [J.footR[0], -WR * .98, J.footR[2] + .03] }, brow: { bone: 'head', pos: h(0, .19, .39) } },
    props: { spear: sp }, strands: { lingL: sash(1), lingR: sash(-1), tieL: bunT(1), tieR: bunT(-1) },
    moods: {
      凶: { brow: -.75, browIn: -.45, squint: .22, smile: -.35 }, 喊: { brow: -.85, browIn: -.4, squint: .15, open: .85, smile: -.1, wide: .2 }, 得意: { brow: .25, browIn: -.3, smile: .55, squint: .25 },
      不服: { brow: -.4, browIn: -.55, smile: -.65, lid: .12 }, 晕: { brow: .7, browIn: .6, lid: .42, open: .42, smile: -.1 }, 愣: { brow: .6, browIn: .2, wide: .7, open: .22 },
    },
  });
  fixStrands(w);
  const all = [...Object.keys(w.parts), ...Object.keys(w.strands)]; w.def.looks = { 全装: all, 无绫: all.filter((k) => !k.startsWith('ling')) };
  // —— 六条光影手臂：同一条手臂的六份，菲涅尔边光，指尖与肘上金环最亮
  const uA = { value: 0 }, armM = fx({ side: THREE.DoubleSide, vdecl: 'varying vec3 vL;', vs: 'vL=position;', decl: `varying vec3 vL; uniform float uA;`, uniforms: { uA }, fs: `float f=1.-abs(dot(normalize(vNW+vec3(1e-5)),vView)); float d=length(vL-vec3(${A.map((x) => x.toFixed(4)).join(',')})); float s=smoothstep(.0,.16,d); float g=1.-smoothstep(uA*.62-.06,uA*.62,d); col=mix(vec3(1.,.72,.42)*.0+vec3(.95,.70,.44),vec3(1.,.95,.84),f)*(.10+1.7*pow(max(f,0.),2.2)+.5*smoothstep(.3,.5,d)*f)*s*g; a=1.;` });
  const arms = new THREE.Group(), AR = []; arms.name = 'arms6';
  for (let i = 0; i < 6; i++) { const m = i % 2 ? -1 : 1, row = i >> 1, P = new THREE.Group(), Q = new THREE.Mesh(armfx, armM); Q.position.set(-A[0], -A[1], -A[2]); Q.renderOrder = 11; Q.frustumCulled = false; Q.castShadow = false; P.add(Q); P.position.set(m * .055, A[1] - .01 - row * .035, -.07); P.scale.set(m, 1, 1); arms.add(P); AR.push({ P, m, row }); }
  w.attach('chest', arms);
  // —— 脚下的两只轮
  const wm = wheelMat(), wheels = ['L', 'R'].map((s) => { const g = new THREE.Group(), M = mesh(wheelGeo(), wm, { cull: false }), F = softGround(new Fire(11)); g.add(M); M.scale.setScalar(WR); g.position.set(J['foot' + s][0], -WR * .98, J['foot' + s][2] + .03); g.rotation.y = Math.PI / 2; w.attach('foot' + s, g); w.root.add(F.root); return { s, g, M, F }; });
  const ring = softGround(new Fire(12)), ring2 = softGround(new Fire(13)); w.root.add(ring.root, ring2.root);
  const X = {}; // 本帧的演出参数
  /** 踩风火轮：k 0..1 出现（人随之升起一只轮的高度），spin 圈数（缺省自转），flame 火势 */
  w.ride = (k = 1, spin, flame = 1) => { X.ride = k; X.spin = spin; X.flame = flame; w.up(WR * 1.96 * smooth(k)); return w; };
  /** 背后张开六条光影手臂：k 0 收..1 开；whirl 圈数（抡开时整扇转） */
  w.arms6 = (k = 1, whirl = 0, o = {}) => { X.arms = clamp(k, 0, 1.2); X.whirl = whirl; X.sway = o.sway ?? 1; X.armInt = o.int ?? 1; return w; };
  /** 连人带轮旋成大火环：phase 圈数，k 0..1。环面 = 身体的左右-上下面朝前滚（轮轴是身体的左右向），环心在腰，半径约 1 米 */
  w.spinball = (phase, k = 1, o = {}) => { k = clamp(k); X.ball = k; X.phase = phase; X.R = (o.r ?? .98); if (k > 0) { w.pose({ lift: -.12, hips: [0, 0, 0], lean: [6, 0, 0], spine: [-22, 0, 0], head: [-14, 0, 0], armL: { p: [.3, .86, -.12], pole: [1, 0, -.4], hand: 'flat' }, armR: { p: [.3, .86, -.12], pole: [1, 0, -.4], hand: 'flat' }, legL: { p: [.06, .2, .34], pole: [.3, .2, 1], foot: [34, 6], air: 1 }, legR: { p: [.06, .12, -.4], pole: [.3, .2, 1], foot: [46, 6], air: 1 } }, k); w.flip(360 * phase, 0, 0); w.tint(0xffe6b8, .3 * k); } return w; };
  /** 被拨飞后像陀螺一样转：phase 圈数，k 权重；四肢被离心力甩平，头晕 */
  w.top = (phase, k = 1) => { w.pose({ lift: 0, hips: [0, 0, 0], lean: [-8, 0, 6], spine: [-6, 0, -6], head: [-10, 0, 10], armL: { p: [.94, .08, -.12], pole: [0, -.5, -1], hand: 'palm' }, armR: { p: [.94, -.06, -.12], pole: [0, -.5, -1], hand: 'palm' }, legL: { p: [.4, .12, .1], pole: [.3, 0, 1], foot: [24, 14], air: 1 }, legR: { p: [.1, .42, -.1], pole: [.5, 0, 1], foot: [34, 10], air: 1 } }, k); w.turn(360 * phase); w.tilt(14 * k * Math.sin(phase * 2.1), 0, 14 * k * Math.cos(phase * 2.1)); return w.mood('晕', k); };
  /** 眼冒金星：头画圈，眼神跟不上 */
  w.dizzy = (t, k = 1) => { const a = t * 5.2; w.mood('晕', k).head({ pitch: 9 * k * Math.sin(a), roll: 13 * k * Math.cos(a), yaw: 6 * k * Math.sin(a + .6) }); return w.eyes({ yaw: 16 * k * Math.cos(a + 1.7), pitch: 12 * k * Math.sin(a + 1.7) }); };
  const R0 = w.reset.bind(w), C0 = w.commit.bind(w), v = new THREE.Vector3(), ax = new THREE.Vector3(), up = new THREE.Vector3(), ctr = new THREE.Vector3();
  w.reset = () => { R0(); Object.assign(X, { ride: 0, spin: undefined, flame: 1, arms: 0, whirl: 0, sway: 1, armInt: 1, ball: 0, phase: 0, R: .98 }); return w; }; w.reset();
  w.commit = (t, c) => {
    const T = U.uTime.value, ph = X.spin ?? T * 2.4, B = X.ball, k = Math.max(X.arms, B); C0(t, c);
    arms.visible = k > .004; uA.value = clamp(k * 1.1); armM.uniforms.uK.value = .8 * X.armInt * smooth(k * 2);
    if (arms.visible) for (const { P, m, row } of AR) { const e = clamp(k * 1.5 - row * .22), bs = 1 + .45 * B, q = 1 - (1 - e) ** 3, want = [66, 27, -10][row] + 3.5 * X.sway * Math.sin(T * 1.3 + row * 1.7 + (m > 0 ? 0 : .8)), ang = lerp(lerp(-60, want, q) + X.whirl * 360 * m, [90, 30, -30][row], B) + 48; P.rotation.set(0, m * (12 + 6 * row) * q * D * 1, m * ang * D); P.scale.set(m * lerp(.5, 1.12, q) * bs, lerp(.5, 1.12, q) * bs, lerp(.5, 1.12, q) * bs); }
    arms.rotation.y = B * Math.PI / 2; // 旋成火环时，六臂转到环面里辐射开
    for (const { s, g, M, F } of wheels) { const on = X.ride > .02 && X.ball < .98; g.visible = on; F.root.visible = false; if (!on) continue; M.rotation.z = -ph * Math.PI * 2; M.scale.setScalar(WR * smooth(X.ride)); if (c) { w.point('wheel' + s, v); ax.copy(w.dir('foot' + s, [1, 0, 0])); F.set({ shape: 'wheel', pos: v, dir: ax, size: WR * 1.02 * smooth(X.ride), spin: 7, col: FLAME, int: .95, cov: .2, dens: 11, lift: .2, k: X.ride * X.flame * (1 - X.ball), seed: s === 'L' ? 1 : 2 }, c); F.gy(w.floorY ?? w.w.p.y); } }
    ring.root.visible = ring2.root.visible = false;
    if (c && X.ball > .004) { w.point('hips', ctr); up.copy(w.dir('hips', [0, 1, 0])); ax.set(Math.cos(w.w.yaw), 0, -Math.sin(w.w.yaw)); ctr.addScaledVector(up, .08); const o = { shape: 'wheel', pos: ctr, dir: ax, col: FLAME }; ring.set({ ...o, size: X.R * lerp(.7, 1, X.ball), spin: 16, int: 1.0, cov: .3, dens: 11, lift: .5, k: X.ball, seed: 3 }, c); ring2.set({ ...o, size: X.R * .6 * lerp(.7, 1, X.ball), spin: 21, int: .62, cov: .1, dens: 6, lift: .35, k: X.ball * .8, seed: 5 }, c); ring.gy(w.floorY); ring2.gy(w.floorY); }
    return w;
  };
  return w;
}
defineActor('nezha', makeNezha);
