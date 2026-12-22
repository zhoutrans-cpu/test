// 小猴实验台：初步材质（皮肤透光、毛色、眼睛），几个姿势验证蒙皮。正式的毛发壳层与演出由 cast/ 接手。
import * as THREE from 'three';
import bytes from '../src/assets/mesh/xiaohou.bin';
import { defineSet } from '../src/engine/registry.js';
import { mat, mesh } from '../src/engine/mat.js';
import { rig, frameOf, shootFrame } from './sculpt_kit.js';

/** 眼睛材质（可直接抄走）：几何 uv = 眼球正前方为原点、眼球半径为 1 的投影坐标；iris 虹膜色 */
export const eyeMat = (o = {}) => mat({ color: 0xffffff, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.03, bake: true, rim: 0.15, uniforms: { uIris: { value: new THREE.Color(o.iris ?? 0x8a4a14) }, uIr: { value: o.r ?? 0.68 }, uPu: { value: o.pupil ?? 0.36 } }, decl: 'uniform vec3 uIris; uniform float uIr, uPu;',
  surf: `float r=length(uv), a=atan(uv.y,uv.x+1e-5), aa=fwidth(r)+.012; float k=r/uIr;
    float fib=vnoise(vec3(cos(a)*9.,sin(a)*9.,k*1.6))*.6+vnoise(vec3(cos(a)*22.,sin(a)*22.,k*2.5))*.4;
    vec3 ir=uIris*(.45+1.1*fib*smoothstep(.35,.8,k)); ir=mix(ir,uIris*vec3(2.6,2.2,1.4),smoothstep(.55,-.75,uv.y/uIr)*.55*smoothstep(.4,.75,k)*(1.-smoothstep(.8,1.,k)));
    ir*=1.-.85*smoothstep(.74,1.,k); ir=mix(vec3(.004),ir,smoothstep(uPu-aa,uPu+aa,r));
    vec3 sc=vec3(.86,.8,.74)*mix(vec3(1.),vec3(1.,.72,.62),smoothstep(.75,1.,r));
    s.col=mix(ir,sc,smoothstep(uIr-aa*1.4,uIr+aa*1.4,r)); s.col*=mix(.35,1.,smoothstep(1.02,.35,uv.y))*mix(.5,1.,bk.x); s.rough=.3;
    vec3 nv=normalize((viewMatrix*vec4(n,0.)).xyz); s.emit+=vec3(1.,.95,.88)*(3.2*smoothstep(.9925,.9965,dot(nv,normalize(vec3(-.24,.36,.9))))+.3*smoothstep(.988,.996,dot(nv,normalize(vec3(.3,-.26,.91))))); // 无论主光在哪都有一点眼神光` });

export const bodyMat = () => mat({ color: 0xb5692c, roughness: 0.8, bake: true, sss: 0x5a1c10, uniforms: { uSkin: { value: new THREE.Color(0xe2a488) }, uPale: { value: new THREE.Color(0xe9c48e) } }, decl: 'uniform vec3 uSkin, uPale;',
  surf: `float fur=smoothstep(.25,.75,bk.z+(vnoise(p*vec3(420.,160.,420.))-.5)*.5);
    float st=fbm2(p.xz*300.+p.y*60.)*lod(150.); vec3 fc=mix(s.col,uPale,bk.w*.8)*(.62+.7*st); fc*=mix(.6,1.1,smoothstep(.3,.7,bk.y));
    vec3 sk=uSkin*(.9+.18*vnoise(p*90.)); sk=mix(sk,vec3(.72,.2,.16),bk.w*.75*(1.-smoothstep(.85,.95,bk.w))); sk=mix(sk,vec3(.3,.04,.04),smoothstep(.85,.95,bk.w));  sk*=mix(vec3(.55,.32,.28),vec3(1.),smoothstep(.2,.95,bk.x))*mix(.82,1.08,smoothstep(.3,.65,bk.y));
    s.col=mix(sk,fc,fur); s.rough=mix(.46,.9,fur); s.sss=mix(vec3(.42,.12,.07),vec3(.16,.07,.02),fur); s.h=st*.0012*fur + vnoise(p*900.)*.00006*(1.-fur); s.rim=mix(.6,.55,fur);` });
export const lidMat = () => mat({ color: 0xdc9a80, roughness: 0.45, bake: true, sss: 0x501408, surf: 's.col*=.94+.1*vnoise(p*160.); s.col=mix(s.col,vec3(.05,.02,.015),bk.z*.85);' });
export const mouthMat = (c = 0xa03a34) => mat({ color: c, roughness: 0.3, bake: true, sss: 0x401008, surf: 's.col*=mix(.15,1.,bk.x);' });

defineSet('sculptlab', () => {
  const body = bodyMat(), eye = eyeMat(), lid = lidMat(), tongue = mouthMat(), teeth = mouthMat(0xe8dcc4), r = rig(bytes, (n) => (/^eye/.test(n) ? eye : /^lid/.test(n) ? lid : n === 'tongue' ? tongue : /teeth/.test(n) ? teeth : body));
  const root = new THREE.Group(); root.add(r.root); const fl = mesh(new THREE.CircleGeometry(8, 64), mat({ color: 0x3b3a3a, roughness: 0.85, surf: 's.col*=.7+.6*fbm(wp*3.);' }), { cast: false }); fl.rotation.x = -Math.PI / 2; root.add(fl);
  return { root, rig: r, reset: () => r.reset(), look: { key: { dir: [0.7, 0.8, -0.35], col: 0xffdcae, int: 3.6 }, fill: { dir: [-0.5, 0.25, 0.8], col: 0xa8b8ff, int: 1.0 }, hemi: { sky: 0xa8bce8, gnd: 0x6a5040, int: 0.7 }, env: { id: 'studio', k: 0.55 }, rim: { col: 0xffe2b8, int: 1.4 }, fog: { col: 0x1c2a3a, sun: [0.3, 0.2, 0.1], dens: 0.12, hk: 0.2, hy: 0 }, bg: 0x101a26 } };
});
const TAIL = { tail1: [20, 0, 0], tail2: [-18, 0, 10], tail3: [-30, 0, 14], tail4: [-36, 0, 14], tail5: [-40, 0, 10], tail6: [-40, 0, 0], tail7: [-40, 0, 0], tail8: [-40, 0, 0] };
const POSES = {
  rest: {},
  // 歪头张嘴招手
  hi: { ...TAIL, hips: [0, 14, 0], spine: [6, 0, 4], chest: [2, -8, 4], neck: [0, 0, -6], head: [-6, -10, -12], jaw: [16, 0, 0], armL: [0, -20, 78], foreL: [0, -40, 66], handL: [0, 60, -14], armR: [10, 0, 22], foreR: [-50, 0, 0], legL: [-12, 0, 4], shinL: [18, 0, 0], legR: [4, 0, -4], browL: [-6, 0, 0], browR: [-6, 0, 0], lidUL: [-5, 0, 0], lidUR: [-5, 0, 0] },
  // 蹲，双手撑地
  squat: { ...TAIL, hips: [22, 0, 0], spine: [22, 0, 0], chest: [16, 0, 0], neck: [-18, 0, 0], head: [-34, 0, 0], legL: [-120, 26, 10], legR: [-120, -26, -10], shinL: [118, 0, 0], shinR: [118, 0, 0], footL: [-22, 0, 0], footR: [-22, 0, 0], armL: [-74, 0, -24], armR: [-66, 0, 24], foreL: [-66, 0, 0], foreR: [-58, 0, 0], handL: [-10, 0, 0], handR: [-10, 0, 0] },
};
const eyes = (x, y) => ({ eyeL: [y, x, 0], eyeR: [y, x, 0] });
const shot = (id, pose, f, o = {}) => ({ id, dur: 2, preroll: 0, run(t, u, c) { const e = c.set('sculptlab'), J = e.rig.data.joints, F = frameOf(J, e.rig.data.meta.H); e.rig.pose({ ...POSES[pose], ...o.p }); if (o.drop) e.rig.bone.hips.position.y -= o.drop; const q = { ...(F[f] || {}), ...o.f }; shootFrame(c, q, o.fov || 24); if (o.focus) c.focus(o.focus, 0.25); c.post({ vig: 0.25, bloom: 0.35 }); const a = (q.az * Math.PI) / 180, kd = o.kd ?? 2.2; c.key({ dir: [Math.sin(a + kd), 0.75, Math.cos(a + kd)] }); c.fill({ dir: [Math.sin(a - 0.6), 0.35, Math.cos(a - 0.6)] }); } });
const SMILE = { mouthL: [0, 0, 0, 0.004, 0.0085, -0.003], mouthR: [0, 0, 0, -0.004, 0.0085, -0.003], browL: [0, 0, 0, 0, 0.007, 0], browR: [0, 0, 0, 0, 0.007, 0], lidDL: [-10, 0, 0], lidDR: [-10, 0, 0], jaw: [10, 0, 0] };
const ANGRY = { mouthL: [0, 0, 0, 0.002, -0.006, 0], mouthR: [0, 0, 0, -0.002, -0.006, 0], browL: [0, 0, 0, -0.005, -0.009, 0.001], browR: [0, 0, 0, 0.005, -0.009, 0.001], lidUL: [16, 0, 0], lidUR: [16, 0, 0], jaw: [3, 0, 0] };
/** 横幅剧照：逆光、浅景深 */
const still = { id: 'still', dur: 2, preroll: 0, run(t, u, c) { const e = c.set('sculptlab'); e.rig.pose({ ...POSES.squat, ...SMILE, ...eyes(16, -4), neck: [-18, 10, 0], head: [-32, 14, -10] }); e.rig.bone.hips.position.y -= 0.165; c.cam([0.7, 0.4, 1.45], [0.13, 0.44, 0.05], 20); c.clip(0.05, 50); c.shadow([0, 0.3, 0], 0.9); c.focus([0.03, 0.55, 0.3], 0.3); c.key({ dir: [-0.95, 0.55, 0.02], col: 0xffd09a, int: 6.5 }); c.fill({ dir: [0.8, 0.2, 0.6], col: 0x6f8fd0, int: 0.55 }); c.hemi({ int: 0.28 }); c.env('studio', 0.3); c.rim({ col: 0x9fc4ff, int: 1.5, dir: [0.7, 0.4, -0.6] }); c.fog({ col: 0x0c1826, dens: 0.35, hk: 0.1, hy: 0 }); c.post({ vig: 0.45, bloom: 0.5, con: 1.1 }); } };
export default { shots: [ still,
  shot('face', 'rest', 'face', { kd: 1.2 }), shot('faceq', 'rest', 'faceq', { p: eyes(-14, 0), f: { az: 32, el: 4 }, kd: 1.9 }), shot('smile', 'rest', 'faceq', { p: { ...SMILE, ...eyes(-6, 0), head: [0, 0, -8] }, f: { az: 16, el: 2 }, kd: 1.4 }),
  shot('open', 'rest', 'faceq', { p: { jaw: [24, 0, 0], ...eyes(-8, 2) }, f: { az: 20, el: 0 }, kd: 1.5 }), shot('angry', 'rest', 'face', { p: ANGRY, kd: 1.3 }), shot('blink', 'rest', 'face', { p: { lidUL: [62, 0, 0], lidUR: [62, 0, 0], lidDL: [-18, 0, 0], lidDR: [-18, 0, 0] }, kd: 1.3 }),
  shot('hi', 'hi', 'q', { p: eyes(12, -2), f: { c: [0, 0.47, 0], az: 18, el: 4, r: 0.52 } }), shot('squat', 'squat', 'q', { drop: 0.165, f: { az: 40, el: 10, c: [0, 0.34, 0.05], r: 0.42 } }), shot('mouth', 'rest', 'mouth', { p: { jaw: [22, 0, 0] }, kd: 1.2 }),
] };
