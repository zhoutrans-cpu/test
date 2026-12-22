// 哪吒：莲瓣甲、混天绫、火尖枪、脚下两只风火轮、背后六条光影手臂、整个人旋成火环。
import * as THREE from 'three';
import { defineActor } from '../engine/registry.js';
import { Actor } from '../engine/actor.js';
import { decodeMesh } from '../lib/meshbin.js';
import { mat, mesh, fx } from '../engine/mat.js';
import { CH } from '../engine/actor.js';
import { INDEX } from '../lib/skeleton.js';
import { U } from '../engine/globals.js';
import { clamp, lerp, smooth } from '../lib/util.js';
import { Fire } from '../fx/index.js';
import { FLAME, softGround, wheelGeo, wheelMat } from './huolun.js';
import { fixStrands } from './erlang.js';
import bytes from '../assets/mesh/nezha.bin';
import * as K from './kit.js';

/** 眼睛：虹膜大，下半圈透亮，深色外圈；上眼皮压下来的一道影让眼神“沉”住。uSw 0..1 把虹膜换成一圈圈打转的墨线（晕），左右反着转 */
const eyeMat = () => mat({ color: 0xffffff, roughness: .25, clearcoat: 1, clearcoatRoughness: .04, bake: true, rim: .1,
  uniforms: { uIris: { value: new THREE.Color(0x6b3a1c) }, uIr: { value: .63 }, uPu: { value: .3 }, uSw: { value: 0 }, uSt: { value: 0 } }, decl: 'uniform vec3 uIris; uniform float uIr, uPu, uSw, uSt;',
  surf: /* glsl */`float r=length(uv), a=atan(uv.y,uv.x+1e-5), aa=fwidth(r)+.012, k=r/uIr;
    float fib=vnoise(vec3(cos(a)*9.,sin(a)*9.,k*1.6))*.6+vnoise(vec3(cos(a)*22.,sin(a)*22.,k*2.5))*.4;
    vec3 ir=mix(uIris*.35,vec3(.6,.31,.15),smoothstep(.45,-.9,uv.y/uIr))*(.7+.6*fib); ir*=1.-.86*smoothstep(.72,.98,k); ir=mix(vec3(.006,.004,.005),ir,smoothstep(uPu-aa,uPu+aa,r));
    vec3 sc=vec3(1.,.97,.95)*mix(vec3(1.),vec3(1.,.74,.68),smoothstep(.72,1.,r)); s.col=mix(sc,ir,1.-smoothstep(uIr-aa*1.4,uIr+aa*1.4,r));
    float sh=mix(.55,1.,smoothstep(.72,.2,uv.y-.2*uv.x*sign(p.x)));
    if(uSw>0.){ float q=fract(r*2.5-sign(p.x)*(a/6.2831853+uSt)); float l=smoothstep(.0,.1,q)*(1.-smoothstep(.42,.52,q)); s.col=mix(s.col,mix(vec3(.93,.88,.82),vec3(.07,.035,.04),l*(1.-smoothstep(.86,.94,r))),uSw); }
    s.col*=sh*mix(.6,1.,bk.x); s.emit+=s.col*.05; s.rough=.3; vec3 nv=normalize((viewMatrix*vec4(n,0.)).xyz);
    s.emit+=(1.-.7*uSw)*vec3(1.,.96,.9)*(3.4*smoothstep(.991,.9955,dot(nv,normalize(vec3(-.25,.3,.92))))+.5*smoothstep(.985,.994,dot(nv,normalize(vec3(.27,-.28,.92)))));` });
/** 头发：近黑，一丝一丝的细亮线；光泽带按朝向画（法线朝上前方的那一圈），所以会顺着发绺起伏、随镜头滑动，不是画死的一道 */
const hairM = (st) => mat({ color: 0x0f0a0c, roughness: .5, bake: true, sss: 0x0c0606, rim: .7, side: THREE.DoubleSide, uniforms: { uBand: { value: new THREE.Color(0x8a6e6c) }, ...K.stateU(st) }, decl: `uniform vec3 uBand;${K.STATE}`,
  surf: /* glsl */`float a1=vnoise2(vec2(uv.x*26.,uv.y*2.5)), a2=vnoise2(vec2(uv.x*70.+5.,uv.y*4.))*lodw(30.)+.5*(1.-lodw(30.)); float st=a1*.55+a2*.45; vec3 nv=normalize((viewMatrix*vec4(n,0.)).xyz);
    float y=nv.y+(st-.5)*.34, band=exp(-pow(abs(y-.62)/.13,2.))*smoothstep(.0,.35,nv.z+.1); s.col*=(.7+.9*st)*mix(.35,1.,smoothstep(.05,.8,bk.x))*mix(.7,1.15,smoothstep(.3,.65,bk.y));
    s.col+=uBand*band*(.25+.6*st)*smoothstep(.2,.8,bk.x)*.68; s.rough=mix(.62,.4,st); s.h=st*.0004; s.sss*=.3; bodyState(s,p,wp,n,bk,0.);` });
/** 各神态里左右脸的差：[左眉, 左眉心, 左嘴角, 左眼皮, 右眉, 右眉心, 右嘴角, 右眼皮]，加在公用表情上。一高一低才有脾气 */
const SKEW = { 凶: [.5, 0, .1, 0, -.15, -.1, -.12, .1], 喊: [.3, 0, 0, 0, -.1, 0, 0, 0], 得意: [.8, 0, .9, -.05, -.5, -.2, -.6, .12], 不服: [.75, 0, -.2, 0, -.35, -.2, .25, .22], 晕: [.35, 0, .3, 0, -.5, 0, -.4, .25], 愣: [.25, 0, 0, 0, -.1, 0, 0, 0] };

const D = Math.PI / 180, RED = 0xb01c22, WR = .155; // 轮半径
export function makeNezha(stage) {
  const d = decodeMesh(bytes), J = d.joints, H = 1.3, hd = H / 5, { u: hu, cy } = d.meta, st = { chestP: [0, .84, .1] }, A = d.meta.arm, bn = d.meta.bun, bd = d.meta.bunN;
  const skin = K.skinMat({ ...st, color: 0xfad6ba, lip: 0xc43c34, hair: 0x120c0e, sss: 0x7a2a20 }), eye = eyeMat(), ink = K.hairMat({ color: 0x0d0809, gloss: .2, rim: .15, sss: 0 });
  const petal = (o = {}) => K.hairMat({ ...st, color: 0xf7dcd8, tip: 0xc22630, gloss: .22, sss: 0xc04a50, rim: 1.1, streak: 22, bake: true, ...o });
  const gold = K.metalMat({ ...st, color: 0xdcb25a, trim: 0xf2dc9c, inlay: 0x8f1f1c, rough: .28, wear: .4 }), silk = K.clothMat({ ...st, color: RED, trim: 0xd9b25a, gold: 0xe0b860, pat: K.PAT.yun, freq: 24, gilt: .3, silk: .9 }), pants = K.clothMat({ ...st, color: 0xeee6da, trim: RED, silk: .5 });
  const hair = hairM(st), cinn = K.jadeMat({ color: 0xc01420, sss: 0x600810, rough: .3, glow: .15 }), teeth = K.mouthMat(0xefe0cb);
  const ling = K.gauzeMat({ ...st, color: 0xa3101c, gold: 0xe0b860, sss: 0x6a0c16, rest: true, alpha: .95 }), tie = K.gauzeMat({ ...st, color: 0xb3161f, gold: 0xb3161f, sss: 0x901a20, rest: true, alpha: 1 });
  const { spear, tassel, armfx, ...geos } = d.geos, sp = new THREE.Group(); sp.add(mesh(spear, K.metalMat({ color: 0xd8dce2, trim: 0xf0d890, inlay: 0x7a1518, rough: .22, inlayRough: .4 }), { cull: false }), mesh(tassel, K.hairMat({ color: 0x8a1016, tip: 0xc8222a, sss: 0x500a0c, rim: .8 }), { cull: false })); sp.userData.len = d.meta.spear;
  const h = (x, y, z) => [x * hu, cy + y * hu, z * hu];
  // 混天绫：两股从脑后的弧顶分开，绕过肩外侧再甩到身后。前段硬（撑住弧形），后段软
  const sash = (m) => ({ bone: 'chest', sideDir: [0, m, 0], pts: [[-m * .02, 1.334, -.25 - .0015 * m], [m * .05, 1.334, -.25], [m * .17, 1.3, -.25], [m * .32, 1.16, -.2], [m * .37, .96, -.12], [m * .33, .76, -.17], [m * .45, .6, -.4], [m * .6, .58, -.72], [m * .7, .66, -1.05]], n: 19, kind: 'ribbon', width: (u) => .05 + .018 * Math.sin(u * 9), stiff: [70, 4], gravity: .32, drag: 2.6, flutter: 1.1, pad: .02, mat: ling });
  const bunT = (m) => ({ bone: 'head', pts: [[m * (bn[0] + bd[0] * .01), bn[1] - .01, bn[2] - .03], [m * (bn[0] + .05), bn[1] - .01, bn[2] - .08], [m * (bn[0] + .08), bn[1] - .08, bn[2] - .125], [m * (bn[0] + .09), bn[1] - .16, bn[2] - .15]], n: 8, kind: 'ribbon', width: (u) => .013 + .008 * u, stiff: [34, 9], gravity: .5, drag: 2, flutter: .5, pad: .012, mat: tie });
  const w = new Actor(stage, {
    ...d, name: 'nezha', geos, height: H, headH: hd, seed: 33,
    mats: { default: gold, head: skin, body: skin, eyeL: eye, eyeR: eye, lash: ink, brows: ink, dot: cinn, teethU: teeth, tongue: K.mouthMat(), hair, locks: hair, bow: K.clothMat({ color: RED, silk: .8 }), vest: silk, pants, cup: petal(), lotus: petal({ color: 0xf9e4de }), yoke: petal({ color: 0xffe2da, sss: 0xd4685e }) },
    parts: { lash: { cast: false }, eyeL: { cast: false }, eyeR: { cast: false }, dot: { cast: false } },
    face: { lidClose: 60, lidCloseD: 17, brow: 15, jaw: 23 }, body: { head: .1, chest: .085, spine: .078, hips: .1, arm: .032, fore: .028, leg: .062, shin: .038 },
    sockets: { wheelL: { bone: 'footL', pos: [J.footL[0], -WR * .98, J.footL[2] + .03] }, wheelR: { bone: 'footR', pos: [J.footR[0], -WR * .98, J.footR[2] + .03] }, brow: { bone: 'head', pos: h(0, .19, .4) } },
    props: { spear: sp }, strands: { lingL: sash(1), lingR: sash(-1), tieL: bunT(1), tieR: bunT(-1) },
    moods: {
      凶: { brow: -.8, browIn: -.35, squint: .18, smile: -.25, open: .3 }, 喊: { brow: -.9, browIn: -.4, squint: .1, open: 1, smile: .15, wide: .25, mouthY: .7 }, 得意: { brow: .1, browIn: -.15, smile: 1, squint: .5 },
      不服: { brow: -.35, browIn: -.45, smile: -.75, lid: .16, pucker: .35, mouthY: .12 }, 晕: { brow: .75, browIn: .5, wide: .3, open: .42, smile: -.15 }, 愣: { brow: .85, browIn: .15, wide: 1, open: .42, pucker: 1.8, smile: -.15 },
    },
  });
  fixStrands(w);
  // —— 左右不对称的脸：公用五官逻辑按左右各算一遍，各取一边。跟着 mood 走，导演不用管
  const sk = new Float32Array(8), FU = w.faceUp.bind(w), M0 = w.mood.bind(w), SV = new Float32Array(4), SI = [CH.expr, CH.expr + 1, CH.expr + 5, CH.expr + 2], keep = ['brow', 'lidU', 'lidD', 'eye', 'mouth'].map((b) => ({ i: INDEX[b + 'L'], p: [0, 0, 0], q: [0, 0, 0, 1] }));
  let swirl = 0, iris = .63; const IRIS = { 愣: .5, 喊: .57 }; // 吓一跳、吼起来时虹膜缩一圈
  w.mood = (n, k = 1) => { const a = SKEW[n]; for (let i = 0; i < 8; i++) sk[i] = lerp(sk[i], a ? a[i] : 0, clamp(k)); swirl = lerp(swirl, n === '晕' ? 1 : 0, clamp(k)); iris = lerp(iris, IRIS[n] ?? .63, clamp(k)); return M0(n, k); };
  w.faceUp = (...o) => { const S = w.S, oc = CH.expr + 6, op = S[oc]; S[oc] = op - .045 * clamp(1 - op / .07); /* 不张嘴时下颌往上合一丝，两唇抿严，不露牙 */ SI.forEach((c, i) => { SV[i] = S[c]; S[c] = SV[i] + sk[i]; }); FU(...o); for (const x of keep) { for (let i = 0; i < 3; i++) x.p[i] = w.pos[x.i][i]; for (let i = 0; i < 4; i++) x.q[i] = w.rot[x.i][i]; } SI.forEach((c, i) => { S[c] = SV[i] + sk[i + 4]; }); FU(...o); for (const x of keep) { for (let i = 0; i < 3; i++) w.pos[x.i][i] = x.p[i]; for (let i = 0; i < 4; i++) w.rot[x.i][i] = x.q[i]; } SI.forEach((c, i) => { S[c] = SV[i]; }); S[oc] = op; };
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
  w.reset = () => { R0(); sk.fill(0); swirl = 0; iris = .63; Object.assign(X, { ride: 0, spin: undefined, flame: 1, arms: 0, whirl: 0, sway: 1, armInt: 1, ball: 0, phase: 0, R: .98 }); return w; }; w.reset();
  w.commit = (t, c) => {
    const T = U.uTime.value, ph = X.spin ?? T * 2.4, B = X.ball, k = Math.max(X.arms, B); C0(t, c); eye.userData.u.uSw.value = swirl; eye.userData.u.uIr.value = iris; eye.userData.u.uPu.value = iris * .48; eye.userData.u.uSt.value = T * 1.1;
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
