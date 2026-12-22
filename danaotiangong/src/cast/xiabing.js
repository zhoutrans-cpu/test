// 虾兵：青壳、八字须、两根长长的触角，扛一杆三叉。站岗时努力挺胸，海一浮起来就手足无措。
import * as THREE from 'three';
import { defineActor } from '../engine/registry.js';
import { decodeMesh } from '../lib/meshbin.js';
import { mat, mesh } from '../engine/mat.js';
import { Actor } from '../engine/actor.js';
import bytes from '../assets/mesh/xiabing.bin';
import * as K from './kit.js';

const C = (c) => ({ value: new THREE.Color(c) });
defineActor('xiabing', (stage) => {
  const d = decodeMesh(bytes), J = d.joints, a = d.meta.ant;
  const shell = mat({ color: 0x55808a, roughness: 0.28, bake: true, clearcoat: 0.8, clearcoatRoughness: 0.15, sss: 0x1a5a60, rim: 1.5, uniforms: { uBand: C(0x1f3d4e), uSoft: C(0xc9d2c0), uTipC: C(0xb87f88) }, decl: 'uniform vec3 uBand, uSoft, uTipC;', surf: `float n1=vnoise(p*26.), n2=vnoise(p*90.); float band=smoothstep(.45,.7,vnoise(vec3(p.x*4.,p.y*26.,p.z*9.)+2.)); vec3 c=mix(s.col,uBand,band*.7); c*=.8+.35*n1; c=mix(c,vec3(.75,.9,.85),smoothstep(.78,.9,n2)*.35); c=mix(c,uSoft*(.85+.25*n1),smoothstep(.2,.8,bk.w)*(1.-smoothstep(.85,.95,bk.w)));
    c=mix(c,uTipC,smoothstep(.56,.8,bk.y)*.35); c*=mix(.42,1.,smoothstep(0.,.8,bk.x)); c=mix(c,vec3(.05,.015,.02),smoothstep(.85,.95,bk.w)); s.col=c; s.rough=.26+.18*n1; s.h=n2*.00035;` });
  const lid = K.lidMat({ color: 0x3f6672, line: 0x0a1418, sss: 0x123840 }), eye = K.eyeMat({ iris: 0x2a2018, r: 0.6, pupil: 0.44, sclera: 0xf2efe2, scleraRim: [0.8, 0.85, 0.9] }), silver = K.metalMat({ color: 0x8fa3a8, trim: 0xb9a878, inlay: 0x5f7a80, inlayRough: 0.35, rough: 0.36 }), wood = K.metalMat({ color: 0x3f4a44, trim: 0x3f4a44, inlay: 0x3f4a44, rough: 0.5, bake: false }), iron = K.metalMat({ color: 0xaab8bc, rough: 0.28, bake: false });
  const am = mat({ color: 0x6f5a66, roughness: 0.4, rest: true, rim: 1.2, surf: 's.col=mix(s.col,vec3(.3,.19,.2),uv.y)*(.75+.35*step(.5,fract(uv.y*46.)));' }), strands = {}; for (const s of 'LR') { const m = s === 'L' ? 1 : -1; strands['ant' + s] = { bone: 'head', pts: [[m * a[0], a[1], a[2]], [m * 0.1, 1.38, 0.33], [m * 0.2, 1.62, 0.36], [m * 0.36, 1.72, 0.1], [m * 0.46, 1.58, -0.32]], n: 16, r: [0.0075, 0.0055, 0.0042, 0.003, 0.0012], sides: 6, stiff: [24, 5], gravity: 0.35, drag: 1.4, flutter: 0.3, skip: ['head', 'neck'], mat: am }; strands['fee' + s] = { bone: 'head', pts: [[m * 0.028, a[1] + 0.02, a[2] + 0.006], [m * 0.06, 1.3, 0.29], [m * 0.1, 1.4, 0.36]], n: 7, r: [0.0055, 0.003, 0.001], sides: 5, stiff: [26, 9], gravity: 0.3, skip: ['head'], mat: am }; }
  const fork = new THREE.Group(), L = 1.75; fork.add(mesh(new THREE.CylinderGeometry(0.0115, 0.0125, L, 12), wood)); const prong = (x) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, 0], [x * 0.7, 0.02, 0], [x, 0.09, 0], [x * 0.92, x ? 0.2 : 0.26, 0]].map((p) => new THREE.Vector3(...p))), 16, 0.0085, 8), iron); for (const x of [-0.075, 0.0001, 0.075]) { const g = new THREE.Group(); g.add(prong(x)); const tip = mesh(new THREE.ConeGeometry(0.0145, 0.06, 8), iron); tip.position.set(x * 0.92, x * x > 1e-4 ? 0.225 : 0.285, 0); g.add(tip); g.position.y = L / 2 - 0.01; fork.add(g); } const col = mesh(new THREE.CylinderGeometry(0.019, 0.015, 0.05, 12), iron); col.position.y = L / 2 - 0.01; fork.add(col); fork.userData.len = L; fork.userData.setSize = () => {};
  const all = [...Object.keys(d.geos), 'tail', 'antL', 'antR', 'feeL', 'feeR'];
  const w = new Actor(stage, { ...d, name: 'xiabing', height: 1.45, headH: 0.32, mats: { default: shell, eyeL: eye, eyeR: eye, lidUL: lid, lidUR: lid, lidDL: lid, lidDR: lid, vest: K.clothMat({ color: 0x24434a, silk: 0.2, lining: 0x24434a, hemGold: 0 }), scales: silver, pads: silver, belt: K.clothMat({ color: 0x5a2f3a, trim: 0x5a2f3a, silk: 0.5, hemGold: 0 }) },
    strands: { ...strands, tail: { bones: [1, 2, 3, 4, 5, 6, 7, 8].map((i) => 'tail' + i), stiff: [30, 16], gravity: 0.3 } }, props: { fork }, looks: { armed: all, bare: all.filter((k) => !['vest', 'scales', 'pads', 'belt'].includes(k)) }, defaultLook: 'armed', face: { lidClose: 62, lidCloseD: 24, brow: 20, jaw: 18 }, body: { hips: 0.075, spine: 0.078, chest: 0.08 },
    moods: { 端着: { lid: 0.18, brow: -0.15, smile: -0.35 }, 慌: { wide: 1, brow: 0.9, browIn: 0.8, open: 0.55, smile: -0.4 }, 懵: { wide: 0.4, brow: 0.6, browIn: 0.5, open: 0.18 } } });
  const reset = w.reset.bind(w), commit = w.commit.bind(w), tail0 = w.tail.bind(w); let tl = {}; // 虾尾往下往前卷；猴子姿态里自带的翘尾巴一律不听
  w.reset = () => { reset(); tl = { lift: -22, curl: -92, side: 0, wave: 0.25, stiff: 1 }; return w; }; w.tail = (o) => { Object.assign(tl, o); return w; }; w.commit = () => { tail0(tl); return commit(); };
  /** 站岗：挺胸、三叉拄地，努力端着 */
  w.guard = (k = 1) => { w.pose('stand', k).pose({ spine: [-5, 0, 0], head: [-4, 0, 0] }, k).mood('端着', k); return w.arm('R', { p: [0.2, -0.3, 0.42], pole: [1, -0.6, -0.2], hand: 'grip' }, k).hold('fork', 'R', { aim: [0.03, 1, 0.02], grip: 0.52, two: false, plant: 1 }); };
  /** 浮起来了：四肢乱划，三叉脱手（自己给 o.fork 世界坐标则叉子飘在那里）。t 秒，k 融入，o.seed 错开相位 */
  w.panic = (t, k = 1, o = {}) => {
    const q = t * 2.1 + (o.seed ?? w.seed) * 2.3, s = Math.sin, c = Math.cos; w.pose('float', k).hover(t, k).tilt([12 * s(q * 0.45) * k, 0, 16 * s(q * 0.37 + 1) * k]).mood('慌', k).head({ yaw: 32 * s(q * 0.8) * k, pitch: -8 * k });
    w.arm('L', { p: [0.75 + 0.15 * s(q * 2), 0.35 + 0.42 * s(q * 2.2), 0.3 + 0.35 * c(q * 2.2)], hand: 'claw' }, k).arm('R', { p: [0.75 + 0.15 * s(q * 2 + 2), 0.35 + 0.42 * s(q * 2.2 + 2.6), 0.3 + 0.35 * c(q * 2.2 + 2.6)], hand: 'claw' }, k);
    w.leg('L', { p: [0.08, 0.28 + 0.18 * s(q * 2.4), 0.3 * c(q * 2.4)], air: 1 }, k).leg('R', { p: [0.08, 0.28 + 0.18 * s(q * 2.4 + 3), 0.3 * c(q * 2.4 + 3)], air: 1 }, k); w.tail({ lift: -10 + 30 * s(q * 1.8), curl: -60 }); if (o.fork) w.hold('fork', 'R', { mode: 'free', pos: o.fork, dir: o.dir || [0.5, 0.8, 0.2] }); return w;
  };
  w.reset(); return w;
});
