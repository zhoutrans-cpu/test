// 唐僧：雕刻部件接材质；大袖、下裳、绦带是柔体；斗笠可戴可背；一根细竹竿挑着的小纸灯笼，自己会晃、会灭、能搁在地上。
import * as THREE from 'three';
import { defineActor } from '../engine/registry.js';
import { decodeMesh } from '../lib/meshbin.js';
import { mesh, mat, fx } from '../engine/mat.js';
import { U } from '../engine/globals.js';
import { POSES, HANDS } from '../engine/actor.js';
import { clamp, smooth, lerp } from '../lib/util.js';
import { K, Actor, sleeve, skirt, clothBake, strandBake } from './_elder.js';
import { strawMat } from './straw.js';
import bin from '../assets/mesh/tangseng.bin';

const D = Math.PI / 180, WARM = 0xfff0cf; // 灯笼光：米黄偏白，绝不偏橙
HANDS.sengPalm = [10, 6, 8, 6, 8, 8, 10, 6]; HANDS.sengOut = [4, 26, 20, 26, 28, 30, 34, 8];
Object.assign(POSES, {
  sengStand: { // 站：背微驼，头往前探一点，右手提着灯笼竿，左手松松垂着
    hips: [0.02, -0.015, 0], lean: [2, 4, 0], spine: [6, -4, 1], head: [-2, 0, -3],
    armR: { p: [-0.02, -0.5, 0.46], pole: [1, -0.6, -0.4], fingers: [-0.55, 0.1, 0.8], palm: [-0.7, 0.1, -0.5], hand: 'grip' }, armL: { p: [0.14, -0.9, 0.1], pole: [0.8, 0, -0.9], roll: 10, hand: 'relax' }, aim: [0.08, 0.42, 0.9],
    legL: { p: [0.01, 0, 0.03], foot: [0, 10] }, legR: { p: [0.02, 0, -0.05], foot: [0, 16] },
  },
  sengSquat: { // 蹲下来，像跟邻居说话：一膝高一膝低，灯笼已搁在地上，两手搭在膝上
    hips: [0, -0.56, -0.08], lean: [16, 0, 0], spine: [16, -4, 2], head: [-14, 0, -6],
    armR: { p: [0.0, -0.42, 0.62], pole: [1, -0.5, 0], fingers: [-0.3, -0.35, 0.85], palm: [-0.2, -0.95, -0.2], hand: 'relax' }, armL: { p: [0.02, -0.34, 0.62], pole: [1, -0.5, 0], fingers: [-0.35, -0.3, 0.85], palm: [-0.2, -0.95, -0.2], hand: 'relax' },
    legL: { p: [0.07, 0, 0.32], pole: [0.35, 0, 1], foot: [0, 14] }, legR: { p: [0.08, 0, -0.24], pole: [0.35, -0.2, 1], foot: [44, 14] },
  },
  sengSet: { // 弯腰把灯笼往地上搁
    base: 'sengSquat', lean: [34, 0, 0], spine: [22, -6, 2], head: [-6, 0, -4], armR: { p: [0.02, 0.36, 0.62], space: 'ground', pole: [1, -0.3, 0], fingers: [-0.3, -0.5, 0.8], palm: [-0.8, -0.3, 0], hand: 'grip' }, aim: [0.05, 0.3, 0.95],
  },
  sengPeer: { // 把灯笼举到眼前，凑近看
    base: 'sengStand', lean: [5, 0, 0], spine: [10, 0, 0], head: [2, -6, -6], armR: { p: [-0.06, -0.12, 0.42], pole: [1, -0.8, -0.1], fingers: [-0.55, 0.3, 0.7], palm: [-0.7, 0.1, -0.5], hand: 'grip' }, armL: { p: [0.02, -0.24, 0.5], pole: [1, -0.7, 0], fingers: [-0.4, 0.75, 0.4], palm: [-0.5, 0.2, 0.8], hand: 'sengPalm' }, aim: [0.05, 0.5, 0.85],
  },
  sengOops: { // 慌忙抬起一只脚：身子往后一仰，两手张开找平衡
    hips: [-0.06, -0.06, -0.06], lean: [-9, 0, -8], spine: [10, 0, 8], head: [-10, 0, 4], clavL: [10, 0], clavR: [10, 0],
    armL: { p: [0.72, -0.12, 0.3], pole: [0.5, -0.6, -0.6], fingers: [0.75, 0.35, 0.4], palm: [0.1, -0.9, 0.2], hand: 'sengOut' }, armR: { p: [0.46, -0.16, 0.44], pole: [0.8, -0.6, -0.4], fingers: [-0.2, 0.2, 0.9], palm: [-0.7, 0, -0.5], hand: 'grip' }, aim: [0.1, 0.6, 0.8],
    legL: { p: [0.08, 0.2, -0.14], pole: [0.25, 0, 1], foot: [30, 12], air: 1 }, legR: { p: [-0.02, 0, 0.0], pole: [0.2, 0, 1], foot: [0, 10] },
  },
});
const MOODS = {
  温和: { smile: 0.24, brow: 0.12, lid: 0.12 }, 呆: { brow: 0.4, wide: 0.12, open: 0.1, lid: 0.05 }, 好奇: { brow: 0.45, wide: 0.22, open: 0.08, smile: 0.08 }, 烫: { brow: 0.75, browIn: 0.55, wide: 0.55, open: 0.45, smile: -0.2 },
  吹: { pucker: 1, open: 0.12, brow: 0.35, browIn: 0.5, squint: 0.25 }, 慌: { brow: 0.85, browIn: 0.6, wide: 0.7, open: 0.5, smile: -0.25 }, 歉意: { brow: 0.35, browIn: 0.75, smile: 0.12, lid: 0.12 }, 想你: { brow: 0.3, browIn: 0.45, smile: 0.16, lid: 0.16 }, 问: { brow: 0.35, browIn: 0.15, smile: 0.12, open: 0.12 },
};

/** 斗笠：竹篾编的浅锥，檐口一圈竹边。原点在帽口中心，+Y 向上 */
function makeHat() {
  const R = 0.292, HH = 0.158, pt = []; for (let i = 0; i <= 14; i++) { const t = i / 14, r = R * t; pt.push(new THREE.Vector2(Math.max(1e-4, r), HH * (1 - Math.pow(t, 1.12)) - 0.012 * Math.pow(t, 6))); }
  const lathe = new THREE.LatheGeometry(pt, 56), g = new THREE.Group(), m = strawMat({ size: [0.95, 0.33], cell: 78, radial: true, color: 0xc6a06a, dark: 0x5e4428 }), cone = mesh(lathe, m); g.add(cone);
  const wood = mat({ color: 0x8a6a3c, roughness: 0.6, surf: 's.col*=.7+.5*vnoise(vec3(atan(p.x,p.z)*30.,p.y*200.,1.));' }), rim = new THREE.TorusGeometry(R, 0.0052, 7, 64); rim.rotateX(Math.PI / 2); rim.translate(0, -0.012, 0); g.add(mesh(rim, wood)); const kn = new THREE.SphereGeometry(0.013, 12, 8); kn.scale(1, 0.7, 1); kn.translate(0, HH + 0.001, 0); g.add(mesh(kn, wood));
  const inn = new THREE.TorusGeometry(0.098, 0.005, 6, 40); inn.rotateX(Math.PI / 2); inn.translate(0, 0.052, 0.004); g.add(mesh(inn, wood)); return g;
}
/** 小纸灯笼：竹圈撑着旧白纸，上下木盖。原点在提绳顶端（挂点），灯身在下方 */
const DROP = 0.21; // 挂点到灯心
function makeLantern() {
  const g = new THREE.Group(), prof = [], RR = 0.074, HB = 0.082; for (let i = 0; i <= 22; i++) { const v = i / 22, a = (v - 0.5) * 2; prof.push(new THREE.Vector2(RR * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(a), 2.6) * 0.62), 0.62) * (1 + 0.018 * Math.cos(v * Math.PI * 2 * 9)), a * HB)); }
  const lit = { value: 1 }, paper = mat({ color: 0xe9ddc0, roughness: 0.9, side: THREE.DoubleSide, sss: 0x8a7a58, rim: 0.7, uniforms: { uLit: lit }, decl: 'uniform float uLit;', surf: `float y=p.y/.082, a=atan(p.x,p.z+1e-5); float rib=smoothstep(.72,1.,cos((y*.5+.5)*6.2831853*9.)); float pap=vnoise(p*vec3(120.,60.,120.))*.6+vnoise(p*420.)*.4; s.col*=(.84+.22*pap)*(1.-.32*rib); s.col*=mix(1.,.8,smoothstep(.55,1.,abs(y)));
      float seam=1.-smoothstep(.0,.03,abs(a-2.6)); s.col*=1.-.2*seam; float core=exp(-(y+.18)*(y+.18)*2.6); s.emit+=vec3(1.,.86,.6)*(.55+1.5*core)*(.8+.3*pap)*(1.-.5*rib)*uLit*1.5; s.sss*=1.-.7*uLit;` });
  const wood = mat({ color: 0x4a3524, roughness: 0.55, surf: 's.col*=.7+.5*vnoise(vec3(p.x*60.,p.y*260.,p.z*60.));' }), body = mesh(new THREE.LatheGeometry(prof, 40), paper); body.position.y = -DROP; g.add(body); body.castShadow = false;
  for (const s of [1, -1]) { const c = new THREE.CylinderGeometry(0.042, 0.042, 0.011, 24); c.translate(0, -DROP + s * (HB + 0.002), 0); g.add(mesh(c, wood)); const r = new THREE.TorusGeometry(0.043, 0.0035, 6, 28); r.rotateX(Math.PI / 2); r.translate(0, -DROP + s * (HB + 0.006), 0); g.add(mesh(r, wood)); }
  const cord = []; for (const s of [1, -1]) cord.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(s * 0.04, -DROP + HB + 0.004, 0), new THREE.Vector3(s * 0.034, -0.06, 0), new THREE.Vector3(0, 0, 0)]), 8, 0.0016, 5)); const cm = mat({ color: 0x6a5a48, roughness: 0.9 }); for (const c of cord) g.add(mesh(c, cm));
  const tas = new THREE.CylinderGeometry(0.004, 0.009, 0.05, 8); tas.translate(0, -DROP - HB - 0.034, 0); g.add(mesh(tas, cm));
  const sm = { value: 0 }, smoke = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.42).translate(0, 0.21, 0), fx({ add: false, side: THREE.DoubleSide, depthWrite: false, uniforms: { uS: sm }, decl: 'uniform float uS;', fs: `float v=vUv.y; float x=(vUv.x-.5)*2.; float wv=(vnoise(vec3(v*4.-uTime*.9,3.,uTime*.25))-.5)*1.1*v+.12*sin(v*9.-uTime*2.); float w=.05+.3*v; float d=abs(x-wv)/w; float n=.45+.55*vnoise(vec3(x*7.,v*9.-uTime*1.8,uTime*.3)); col=vec3(.52,.55,.6); a=(1.-smoothstep(.1,1.,d))*n*smoothstep(0.,.06,v)*(1.-smoothstep(.45*uS+.1,.75*uS+.25,v))*.6*smoothstep(0.,.1,uS)*(1.-smoothstep(.65,1.,uS));` })); smoke.position.y = -DROP + HB; smoke.renderOrder = 9; g.add(smoke);
  return { g, lit, sm, smoke };
}

defineActor('tangseng', (stage) => {
  const d = decodeMesh(bin), J = d.joints, H = d.meta.H || 1.78, mt = d.meta, u = mt.u, hd = H / mt.heads, st = { chestP: [0, J.chest[1], 0.12] };
  const skin = K.skinMat({ ...st, color: 0xf2cdb0, lip: 0xc4685a, hair: 0x6c5a52, sss: 0x4e2218 }), eye = K.eyeMat({ iris: 0x6e4826, r: 0.49, pupil: 0.23, sclera: 0xfff8ee, scleraRim: [1, 0.9, 0.86] }), ink = K.hairMat({ color: 0x46362c, tip: 0x6a5648, gloss: 0.2, rim: 0.4, sss: 0 }), teeth = K.mouthMat(0xe8dcc8);
  const cloth = { color: 0xe2ddd0, trim: 0xb9b4a8, gold: 0xb9b4a8, lining: 0xc9c3b4, silk: 0.05, gilt: 0, hemGold: 0, hemFreq: 1, pat: K.PAT.none, sss: 0x4a4638 }, robe = K.clothMat({ ...st, ...cloth }), robeC = K.clothMat({ ...st, ...cloth, rest: true, uv: true });
  const blue = K.clothMat({ ...st, color: 0x6e7f8c, silk: 0.05 }), pack = K.clothMat({ ...st, color: 0x4f6474, trim: 0x4f6474, silk: 0.05 }), shoe = K.clothMat({ ...st, color: 0x565a60, lining: 0xd6d0c0, silk: 0.05 }), wood = mat({ color: 0x5a3622, roughness: 0.38, bake: true, sss: 0x2a1408, surf: 's.col*=(.7+.6*vnoise(p*70.))*mix(.4,1.,bk.x);' }), sash = K.clothMat({ ...st, color: 0x8b8f92, silk: 0.05 }), sashS = K.clothMat({ ...st, color: 0x8b8f92, silk: 0.05, rest: true, uv: true });
  const mats = { default: robe, head: skin, hands: skin, eyeL: eye, eyeR: eye, lash: ink, brows: ink, teethU: teeth, teethD: teeth, tongue: K.mouthMat(), robe, inner: blue, belt: sash, legs: robe, cuff: robe, shoes: shoe, beads: wood, pack, strap: pack };
  const tail = (x, L) => ({ bone: 'hips', pts: [mt.knot, [mt.knot[0] + x * 0.4, mt.knot[1] - 0.06, mt.knot[2] + 0.045], [mt.knot[0] + x, mt.knot[1] - L * 0.55, mt.knot[2] + 0.075], [mt.knot[0] + x * 1.3, mt.knot[1] - L, mt.knot[2] + 0.098]], n: 9, kind: 'ribbon', width: 0.026, sideDir: [1, 0, 0.1], collide: false, stiff: [34, 14], gravity: 0.35, drag: 1.6, flutter: 0.35, pad: 0.05, skip: ['hips', 'spine', 'chest'], mat: sashS });
  const cloths = { skirt: skirt(J, H, mt.waist, { mat: robeC, hem: 0.062 * H, flare: 0.128, pleat: 0.13 }), sleeveL: sleeve(J, H, 'L', { mat: robeC, wide: 0.2, over: 0.0, from: 0.15, nv: 14 }), sleeveR: sleeve(J, H, 'R', { mat: robeC, wide: 0.2, over: 0.0, from: 0.15, nv: 14 }) };
  // 下裳左右两片更干脆地各跟一条腿走（蹲下、抬膝时前襟不落在膝盖后面）
  { const k0 = cloths.skirt, y0 = mt.waist[0][1], y1 = 0.062 * H; k0.bone = (a, v) => { const x = clamp(Math.sin(a * Math.PI * 2) * 1.9, -1, 1), f = Math.cos(a * Math.PI * 2), k = (f > 0 ? 0.97 : 0.9) * Math.pow(v, 0.65), y = lerp(y0, y1, v), q = clamp((J.shinL[1] - y) / (0.12 * H) + 0.4) * (f > 0 ? 1 : 0.85), l = k * (0.5 + 0.5 * x), r = k * (0.5 - 0.5 * x); return [['hips', 1 - k], ['legL', l * (1 - q)], ['legR', r * (1 - q)], ['shinL', l * q], ['shinR', r * q]].filter((e) => e[1] > 0.001); }; k0.hold = [46, 6]; }
  const base = [...Object.keys(d.geos).filter((k) => k !== 'pack' && k !== 'strap'), 'skirt', 'sleeveL', 'sleeveR', 'sashA', 'sashB'], gan = new THREE.Group(); { const L = 0.62, c = new THREE.CylinderGeometry(0.0055, 0.008, L, 9); gan.add(mesh(c, mat({ color: 0x9a8448, roughness: 0.5, surf: 'float k=fract(p.y*9.); s.col*=(.75+.4*vnoise(vec3(p.x*90.,p.y*30.,p.z*90.)))*(1.-.4*(1.-smoothstep(.0,.06,abs(k-.5))));' }))); const hk = new THREE.TorusGeometry(0.008, 0.002, 5, 14); hk.translate(0, L / 2 - 0.004, 0); gan.add(mesh(hk, mats.beads)); gan.userData.len = L; }
  const w = new Actor(stage, { name: 'tangseng', joints: J, geos: d.geos, mats, height: H, headH: hd, seed: 12, body: { chest: 0.082, spine: 0.078, hips: 0.08, neck: 0.036, arm: 0.036, fore: 0.028, leg: 0.062, shin: 0.05 }, face: { lidClose: 36, lidCloseD: 11, brow: 13, jaw: 12 },
    parts: { lash: { cast: false }, eyeL: { cast: false }, eyeR: { cast: false }, brows: { cast: false }, beads: { cast: false } }, props: { gan }, cloths, strands: { sashA: tail(-0.03, 0.34), sashB: tail(0.03, 0.27) }, sockets: { finger: { bone: 'indexL2' }, packTop: { bone: 'chest', pos: [0, mt.pack[1] + 0.12, mt.pack[2]] } },
    looks: { plain: base, pack: [...base, 'pack', 'strap'] }, defaultLook: 'pack', moods: MOODS });
  clothBake(w.cloths.skirt, (a, v) => [v > 0.965 ? 1 : 0, 0]); for (const s of 'LR') clothBake(w.cloths['sleeve' + s], (a, v) => [v > 0.93 ? 1 : 0, 0]); strandBake(w.strands.sashA); strandBake(w.strands.sashB);
  // —— 斗笠：头上一顶、背上一顶，按 hat() 二选一
  const hatH = makeHat(), hatB = new THREE.Group(); hatH.position.set(mt.hat[0], mt.cy + 0.19 * u, mt.cz - 0.03 * u); hatH.rotation.x = -5 * D; w.attach('head', hatH); hatB.add(...makeHat().children); hatB.position.set(0.01, J.neck[1] - 0.155, mt.pack[2] - 0.118); hatB.rotation.set(-82 * D, 0, 6 * D); w.attach('chest', hatB);
  const cordM = mat({ color: 0x7a6a52, roughness: 0.9 }), cv = (l, r = 0.0021) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l.map((p) => new THREE.Vector3(...p))), 20, r, 5), cordM), h = (x, y, z) => [x * u, mt.cy + y * u, mt.cz + z * u], cordH = new THREE.Group(); for (const s of [1, -1]) cordH.add(cv([h(s * 0.33, 0.27, 0.0), h(s * 0.325, 0.08, 0.075), h(s * 0.3, -0.16, 0.1), h(s * 0.2, -0.36, 0.17), h(0, -0.485, 0.24)])); w.attach('head', cordH);
  // —— 灯笼
  const LN = makeLantern(); LN.g.matrixAutoUpdate = true; w.root.add(LN.g); w.track(LN.g.children.map((x) => x.material)); const gan2 = gan.clone(); w.root.add(gan2);
  const S = {}, P0 = Actor.prototype, V = new THREE.Vector3(), V2 = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  const init = () => Object.assign(S, { on: true, lit: 1, side: 'R', at: null, swing: 0.35, smoke: 0, yaw: 0, hat: 'back', flick: 0 }); init();
  /** 斗笠：'wear' 戴着 | 'back' 背着 | 'none' */
  w.hat = function (m = 'wear') { S.hat = m; return this; };
  /** 行囊 */
  w.pack = function (on = true) { return this.look(on ? 'pack' : 'plain'); };
  /**
   * 灯笼。on 有没有；lit 0..1 亮度；flick 0..1 烛火抖（快烧尽时给 .6 以上）；smoke 0..1 熄灭后那缕烟的进度；swing 晃动幅度（0 静止，走路 .6，常态 .35）；
   * at:[x,y,z] 搁在地上某点（手里就空了），yaw 竿子搭的方向；不写 at 就挑在 side 手的竿头
   */
  w.lantern = function (o = {}) { if (o === false) S.on = false; else Object.assign(S, { at: null }, o); return this; };
  /** 灯笼灯心的世界坐标（给灯光、特效用） */
  w.lampAt = function (out = new THREE.Vector3()) { this.place(); return LN.g.localToWorld(out.set(0, -DROP, 0)); };
  /** 真的照亮周围：c.light(slot, 灯心, 米黄白, 强度)。强度随 lit、flick 一起变 */
  w.lamp = function (c, slot = 0, k = 1.6, dist = 0) { const p = this.lampAt(); c.light(slot, [p.x, p.y, p.z], WARM, S.on ? k * lum() : 0, dist); return this; };
  const lum = () => { const t = U.uTime.value; return Math.max(0, S.lit * (1 - S.flick * (0.45 + 0.4 * Math.sin(t * 31) * Math.sin(t * 13.7 + 1) + 0.15 * Math.sin(t * 57)))) * (1 + 0.035 * Math.sin(t * 11) + 0.02 * Math.sin(t * 23)); };
  w.place = function () {
    this.resolve(); this.root.updateMatrixWorld(true); const on = S.on, held = on && !S.at; LN.g.visible = on; gan2.visible = on && !!S.at; if (!on) { if (this.ho?.obj === gan) this.drop(); return this; }
    this.root.getWorldQuaternion(Q).invert(); const t = U.uTime.value, a = S.swing;
    if (held) { this.tip(1, V); V.copy(this.tip(1)); this.root.worldToLocal(V); LN.g.position.copy(V); E.set(a * (0.16 * Math.sin(t * 5.6) + 0.05 * Math.sin(t * 8.9 + 1)), 0.3 * a * Math.sin(t * 1.3), a * (0.12 * Math.sin(t * 5.1 + 0.8) + 0.05 * Math.sin(t * 7.7))); LN.g.quaternion.setFromEuler(E).premultiply(Q); }
    else { V.set(...(S.at.isVector3 ? S.at.toArray() : S.at)); V.y += DROP + 0.094; this.root.worldToLocal(V2.copy(V)); LN.g.position.copy(V2); E.set(0, S.yaw * D, 0); LN.g.quaternion.setFromEuler(E).premultiply(Q);
      const L = 0.62, y = S.yaw * D, q = Math.asin(clamp((DROP - 0.09 + 0.02) / L)); V.y -= DROP - 0.085; V2.set(Math.sin(y) * Math.cos(0.3), -0.3, Math.cos(y) * Math.cos(0.3)).normalize(); V.addScaledVector(V2, L / 2 - 0.07); this.root.worldToLocal(gan2.position.copy(V)); gan2.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), V2.negate()).premultiply(Q); }
    return this;
  };
  w.reset = function () { P0.reset.call(this); init(); P0.pose.call(this, 'sengStand'); P0.mood.call(this, '温和'); this.hold('gan', 'R'); return this; };
  w.pose = function (p, k) { return P0.pose.call(this, p === 'stand' ? 'sengStand' : p, k); };
  w.commit = function () {
    hatH.visible = cordH.visible = S.hat === 'wear'; hatB.visible = S.hat === 'back'; if (S.at || !S.on) this.drop(); this.place(); P0.commit.call(this); const l = S.on ? lum() : 0; LN.lit.value = l; LN.sm.value = S.smoke; LN.smoke.visible = S.on && S.smoke > 0.01 && S.smoke < 0.99;
    if (LN.smoke.visible) { const c = stage.camera; if (c) { V.setFromMatrixPosition(c.matrixWorld); LN.smoke.getWorldPosition(V2); LN.g.getWorldQuaternion(Q).invert(); E.set(0, Math.atan2(V.x - V2.x, V.z - V2.z), 0); LN.smoke.quaternion.setFromEuler(E).premultiply(Q); } }
  };
  /** 走夜路：dist 走过的米数。右手挑灯笼在前，左手（lead 时）往后牵着缰绳，缰绳接在 point('handL') */
  w.stroll = function (dist, { lead = true, k = 1, ...o } = {}) {
    this.gait('walk', dist, { stride: 1.12, crouch: -0.02, lean: 3, sway: 0.03, roll: 2, ...o }, k); this.pose({ armR: POSES.sengStand.armR, aim: POSES.sengStand.aim, head: [2, 0, -2] }, k);
    if (lead) this.arm('L', { p: [0.2, -0.76, -0.5], pole: [0.5, -0.1, -1], fingers: [0.1, -0.3, -0.85], palm: [-0.8, -0.5, 0.2], hand: 'fist' }, k); if (!S.at) S.swing = 0.65; return this;
  };
  /** 伸手贴上去：p 世界点（掌心停在这），n 墙面朝外的法线（世界），side 手，k 0..1 */
  w.touch = function (p, { n = [0, 0, -1], side = 'L', k = 1 } = {}) { const q = V.copy(this.pt(p)).clone(), m = new THREE.Vector3(...(n.isVector3 ? n.toArray() : n)).normalize(); this.root.updateMatrixWorld(true); const li = this.root.getWorldQuaternion(new THREE.Quaternion()).invert(), f = m.clone().negate().applyQuaternion(li), sx = side === 'L' ? 1 : -1; q.addScaledVector(m, 0.022); q.y -= 0.085; return this.arm(side, { p: q, space: 'world', pole: [0.7, -0.8, -0.1], fingers: [-0.12, 0.95, 0.12], palm: [f.x * sx, f.y - 0.1, f.z], hand: 'sengPalm' }, k); };
  /** 把手指举到嘴边吹：side 手，k 抬手进度，puff 0..1 这一口气 */
  w.blow = function (side = 'L', k = 1, puff = 1) { this.mood('吹', k * (0.45 + 0.55 * puff)).head({ pitch: 9 * k, yaw: (side === 'L' ? 5 : -5) * k }); const m = this.point('jaw'), f = this.dir('head'), r = this.dir('head', [side === 'L' ? 1 : -1, 0, 0]); m.addScaledVector(f, 0.235).addScaledVector(r, 0.06); m.y -= 0.165; return this.arm(side, { p: m, space: 'world', pole: [0.9, -0.9, 0], fingers: [-0.34, 0.86, -0.22], palm: [-0.45, -0.1, -0.85], hand: 'sengOut' }, k); };
  /** 烫手一条龙（8-2）：u 0..1。0–.3 伸手，.3–.42 贴着，.42–.5 猛缩，.55 起吹两口。p、n 同 touch */
  w.scald = function (q, p, { n = [0, 0, -1], side = 'L' } = {}) {
    const reach = smooth(q / 0.3), back = smooth((q - 0.42) / 0.07), bl = smooth((q - 0.54) / 0.12); if (back < 1) this.touch(p, { n, side, k: reach * (1 - back) }).lean([2 + 7 * reach * (1 - back), 4, 0]);
    if (reach > 0 && back <= 0) this.mood('好奇', reach); if (back > 0) { this.pose({ lean: [-7, 0, 0], head: [6, 0, 0] }, back * (1 - bl)); this.arm(side, { p: [0.12, -0.24, 0.36], pole: [1, -0.6, -0.3], fingers: [0, 0.9, 0.2], palm: [-0.6, 0, -0.7], hand: 'sengOut' }, back * (1 - bl)); this.mood('烫', back * (1 - bl)); }
    if (bl > 0) this.blow(side, bl, 0.5 + 0.5 * Math.sin((q - 0.6) * 34)); return this;
  };
  /** 慌忙抬脚：k 0..1，foot 抬哪只脚 */
  w.oops = function (k = 1, foot = 'L') { const p = POSES.sengOops; if (foot === 'R') this.pose({ ...p, legL: p.legR, legR: p.legL, hips: [0.06, -0.06, -0.06], lean: [-9, 0, 8], spine: [10, 0, -8] }, k); else this.pose(p, k); return this.mood('慌', k); };
  w.reset(); return w;
});
