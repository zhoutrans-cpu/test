// 灯下人家的小孩 haizi。全片“每一盏灯底下都有一户人家”，那户人家就是他：村里窗口探头的、灯还回来时推窗仰头的、孤岛上跳起来的，都是这一张脸。
// 造型 look('nan') 桃子头、细辫、蓝布小袄（默认）／look('nv') 两个小揪揪、花布袄。远看自动换成减面档 .far()。
import * as THREE from 'three';
import { defineActor } from '../engine/registry.js';
import { Actor, POSES } from '../engine/actor.js';
import { decodeMesh } from '../lib/meshbin.js';
import { mat } from '../engine/mat.js';
import { clamp, lerp, smooth } from '../lib/util.js';
import bytes from '../assets/mesh/haizi.bin';
import * as K from './kit.js';

// —— 孩子的身段：肚子先挺出去，脚尖朝里或外撇，手总有一只没地方放
Object.assign(POSES, {
  haiStand: { hips: [0.05, -0.02, 0.02], lean: [-5, 3, -3], spine: [2, -3, 4], head: [2, 2, -4], armL: { p: [0.34, -0.86, 0.12], pole: [1, 0, -0.5], roll: 6, hand: 'relax' }, armR: { p: [0.3, -0.84, 0.22], pole: [1, 0, -0.5], roll: 12, hand: 'relax' }, legL: { p: [0.05, 0, 0], foot: [0, 14] }, legR: { p: [0.12, 0, 0.07], foot: [0, 20] } },
  haiUp: { base: 'haiStand', hips: [0.02, 0.0, 0.05], lean: [-7, 0, -2], spine: [-9, 0, 2], head: [-34, 0, -4], armL: { p: [0.36, -0.82, 0.02], pole: [1, 0, -0.6], hand: 'relax' }, armR: { p: [0.34, -0.8, 0.08], pole: [1, 0, -0.6], hand: 'relax' } },
  haiJump: { hips: [0, 0.02, 0], lean: [-4, 0, 0], spine: [-10, 0, 0], head: [-24, 0, 0], armL: { p: [0.62, 0.74, 0.1], pole: [1, -0.3, 0.2], fingers: [0.35, 1, 0.1], palm: [-0.2, 0.1, 1], hand: 'palm' }, armR: { p: [0.6, 0.78, 0.1], pole: [1, -0.3, 0.2], fingers: [0.35, 1, 0.1], palm: [-0.2, 0.1, 1], hand: 'palm' }, legL: { p: [0.22, 0.2, -0.24], pole: [0.5, 0, 1], foot: [38, 14], air: 1 }, legR: { p: [0.2, 0.3, -0.34], pole: [0.5, 0, 1], foot: [44, 14], air: 1 } },
  haiCrouch: { hips: [0, -0.26, -0.05], lean: [18, 0, 0], spine: [12, 0, 0], head: [-34, 0, 0], armL: { p: [0.44, -0.62, -0.42], pole: [1, 0.2, -0.4], hand: 'fist' }, armR: { p: [0.44, -0.62, -0.42], pole: [1, 0.2, -0.4], hand: 'fist' }, legL: { p: [0.1, 0, 0.02], pole: [0.4, 0, 1], foot: [0, 16] }, legR: { p: [0.12, 0, 0.02], pole: [0.4, 0, 1], foot: [0, 18] } },
  haiHug: { hips: [0, -0.8, -0.12], lean: [2, 0, 0], spine: [26, 0, 2], head: [-10, 3, -6], armL: { p: [-0.06, -0.52, 0.66], pole: [1, -0.2, 0.1], fingers: [-0.95, -0.1, 0.2], palm: [-0.1, 0, -1], hand: 'relax' }, armR: { p: [-0.1, -0.6, 0.62], pole: [1, -0.2, 0.1], fingers: [-0.95, -0.1, 0.2], palm: [-0.1, 0, -1], hand: 'relax' }, legL: { p: [0.04, 0, 0.5], pole: [0.2, 0.9, 0.7], foot: [0, 8] }, legR: { p: [0.06, 0, 0.46], pole: [0.25, 0.9, 0.7], foot: [0, 12] } },
});
const MOODS = {
  平静: { brow: 0.1, open: 0.02 }, 困: { lid: 0.56, brow: 0.42, browIn: 0.1, smile: -0.04, pucker: 0.25, open: 0.05 }, 怕: { brow: 0.75, browIn: 0.95, wide: 0.42, smile: -0.4, pucker: 0.4, open: 0.06 },
  好奇: { brow: 0.55, wide: 0.42, open: 0.12, pucker: 0.3, smile: 0.1 }, 惊喜: { brow: 0.95, wide: 1, open: 0.62, pucker: 0.3, smile: 0.42 }, 笑: { smile: 0.95, squint: 0.62, brow: 0.5, open: 0.4 },
  哭刚停: { brow: 0.7, browIn: 1, lid: 0.2, squint: 0.12, smile: -0.32, pucker: 0.55, open: 0.04, mouthY: 0.18 },
};
// 皮肤：脸蛋两团皴红（逐像素画，边缘是毛的，里头有细裂纹）、鼻头与指节的红、剃出来的青头皮、哭过的红与泪痕。眼睑、脸、手共用一份，颜色才接得上
const skinMat = (m, o = {}) => mat({
  color: o.color ?? 0xf3c6a4, roughness: 0.5, bake: true, sss: 0x7a2616, rim: 0.7,
  uniforms: { uHair: { value: new THREE.Color(0x201a1e) }, uBlush: { value: new THREE.Color(0xc4504a) }, uChap: { value: new THREE.Color(0xc2443c) }, uFace: { value: new THREE.Vector4(m.cy, m.cz, m.u, 1) }, uCry: { value: 0 }, ...K.stateU({ chestP: [0, 0.6, 0.1] }) },
  decl: `uniform vec3 uHair, uBlush, uChap; uniform vec4 uFace; uniform float uCry;${K.STATE}`,
  surf: `vec3 f=vec3(p.x,p.y-uFace.x,p.z-uFace.y)/uFace.z; float ax=abs(f.x); vec3 sk=s.col*(.95+.09*vnoise(p*60.)); float red=bk.w*(1.-smoothstep(.85,.95,bk.w));
    vec2 c=vec2(ax-.232,(f.y+.172)*1.12); float n1=vnoise(p*95.), n2=vnoise(p*430.), d=length(c)+(n1-.5)*.045, ch=(1.-smoothstep(.035,.135,d))*smoothstep(.02,.12,f.z)*uFace.w; float cr=smoothstep(.62,.8,vnoise(p*vec3(520.,900.,520.)))*lod(300.);
    float nose=exp(-dot(vec3(f.x,f.y+.158,(f.z-.4)*.6),vec3(f.x,f.y+.158,(f.z-.4)*.6))*420.); vec2 e=vec2(ax-.172,f.y+.055); float er=1.-smoothstep(.125,.2,length(e*vec2(.9,1.15)));
    sk=mix(sk,uBlush,red*.72); sk=mix(sk,uChap*(.92+.2*n1),ch*(.46+.12*n2)); sk=mix(sk,sk*vec3(1.05,.86,.8),ch*cr*.6); sk=mix(sk,uBlush,clamp(nose*(.16+.6*uCry)+er*uCry*.34*step(.1,f.z),0.,.8));
    sk=mix(sk,vec3(.24,.03,.035),smoothstep(.85,.95,bk.w)); sk*=mix(vec3(.62,.38,.32),vec3(1.),smoothstep(.12,.85,bk.x))*mix(.9,1.05,smoothstep(.3,.62,bk.y));
    float hr=smoothstep(.3,.72,bk.z+(vnoise(p*vec3(1000.))-.5)*.42*lod(420.)); sk=mix(sk,sk*vec3(.72,.76,.84),smoothstep(.05,.4,bk.z)*step(bk.z,.5)*.75); s.col=mix(sk,uHair,hr*mix(.42,1.,step(.5,bk.z)));
    float tear=0.; if(uCry>0.){ float tx=ax-.175-.018*sin(f.y*21.)-.05*smoothstep(-.17,-.33,f.y); tear=(1.-smoothstep(.004,.013,abs(tx)))*smoothstep(-.34,-.28,f.y)*(1.-smoothstep(-.19,-.17,f.y))*smoothstep(.05,.15,f.z)*uCry; }
    s.rough=mix(mix(.44+.12*n1+.12*ch,.62,hr),.12,tear); s.h=(vnoise(p*1100.)*.00004+ch*cr*.00009)*(1.-hr)+tear*.0004; s.sss=mix(s.sss,s.sss*.5,ch)*(1.-hr*.6); bodyState(s,p,wp,n,bk,0.);`,
});
// 花布：奶白底子的印花太素，这里是枣红底、奶白五瓣花、石绿叶。画成一小张可以铺开的贴图（r 泥金花蕊 g 花瓣 b 叶）
let flower; const flowerTex = () => {
  if (flower) return flower; const N = 256, d = new Uint8Array(N * N * 4), F = [[0.27, 0.3, 0.135, 0.3], [0.76, 0.74, 0.15, 1.1], [0.74, 0.22, 0.07, 0.5], [0.22, 0.78, 0.075, 1.8], [0.5, 0.52, 0.05, 0.9]], L = [[0.43, 0.2, 0.5], [0.12, 0.44, 2.2], [0.6, 0.88, 0.2], [0.92, 0.58, 1.9], [0.56, 0.7, 2.6], [0.9, 0.36, 1.2], [0.35, 0.93, -0.5]], w = (a) => a - Math.round(a), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (i + 0.5) / N, y = (j + 0.5) / N; let r = 0, g = 0, b = 0; for (const [cx, cy, R, a0] of F) { const X = w(x - cx), Y = w(y - cy), q = Math.hypot(X, Y) / R, a = Math.atan2(Y, X) + a0, pet = 0.72 + 0.28 * Math.pow(Math.abs(Math.cos(a * 2.5)), 0.6); g = Math.max(g, (1 - ss(pet - 0.09, pet, q)) * (0.72 + 0.28 * ss(0.2, 0.8, q))); r = Math.max(r, 1 - ss(0.2, 0.28, q)); } for (const [cx, cy, a] of L) { const X = w(x - cx), Y = w(y - cy), U = X * Math.cos(a) + Y * Math.sin(a), V = -X * Math.sin(a) + Y * Math.cos(a), h = 0.032 * Math.sqrt(Math.max(0, 1 - (U / 0.085) ** 2)); b = Math.max(b, 1 - ss(h - 0.008, h + 0.002, Math.abs(V))); } if (g > 0.05) b = 0; if (r > 0) g *= 1 - r; d.set([r * 255, g * 255, b * 255, 255], (j * N + i) * 4); }
  flower = new THREE.DataTexture(d, N, N); flower.wrapS = flower.wrapT = THREE.RepeatWrapping; flower.magFilter = THREE.LinearFilter; flower.minFilter = THREE.LinearMipmapLinearFilter; flower.generateMipmaps = true; flower.anisotropy = 4; flower.needsUpdate = true; return flower;
};

const D = Math.PI / 180, TAIL = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => 'tail' + i);
export function makeHaizi(stage) {
  const d = decodeMesh(bytes), J = d.joints, H = d.meta.H, geos = { ...d.geos }; geos.coatN = geos.coat; geos.pantsN = geos.pants;
  const skin = skinMat(d.meta), eye = K.eyeMat({ iris: 0x4a2814, r: 0.7, pupil: 0.4, sclera: 0xeee4dc, scleraRim: [1, 0.8, 0.74], spark: 1.15 }), hair = K.hairMat({ color: 0x17120f, tip: 0x33261f, gloss: 0.7, sss: 0x120a06, rim: 0.9, bake: true, streak: 26 }), ink = K.hairMat({ color: 0x1c1210, tip: 0x2a1a14, gloss: 0.2, rim: 0.25, sss: 0, bake: true }), teeth = K.mouthMat(0xf2eadc);
  const cloth = (color, o = {}) => K.clothMat({ color, silk: 0.05, hemGold: 0, trim: color, lining: color, rim: 0.75, ...o });
  const blue = cloth(0x33608c, { sss: 0x0c1a2c }), navy = cloth(0x1d2f4a), white = cloth(0xefe6d2), pants = cloth(0x5b5246), bu1 = cloth(0x7e9db4), bu2 = cloth(0x8a7a5e), black = cloth(0x1c1a20), sole = cloth(0xe6dcc6), thread = cloth(0xf0e8d6), red = cloth(0xa81f22, { silk: 0.4 });
  const flowerC = K.clothMat({ color: 0x96202c, silk: 0.1, hemGold: 0, trim: 0x96202c, lining: 0x96202c, rim: 0.75, sss: 0x2a060a, art: flowerTex(), artMode: 1, artMap: [6.4, 6.4, 0.1, 0.05], artGold: 0.55, artRed: 0xf3e4cf, artBlue: 0x3f8f6e }), green = cloth(0x24483f), pantsN = cloth(0x34425e);
  const S0 = ['head', 'eyeL', 'eyeR', 'lidUL', 'lidUR', 'lidDL', 'lidDR', 'lash', 'brows', 'teethU', 'teethD', 'tongue', 'hands', 'collar', 'inner', 'shoes', 'soles'], NAN = [...S0, 'hair', 'wisps', 'braid', 'tie', 'coat', 'trimA', 'kouA', 'buA', 'buB', 'stitch', 'stitchB', 'pants', 'bian'], NV = [...S0, 'hairN', 'locksN', 'knot', 'coatN', 'trimB', 'kouB', 'pantsN'];
  const nc = Object.fromEntries(['eyeL', 'eyeR', 'lash', 'teethU', 'teethD', 'tongue', 'kouA', 'kouB', 'stitch', 'stitchB', 'buA', 'buB', 'inner'].map((k) => [k, { cast: false }]));
  const w = new Actor(stage, { ...d, geos, name: 'haizi', height: H, headH: d.meta.u, seed: 23, parts: nc,
    mats: { default: skin, eyeL: eye, eyeR: eye, lash: ink, brows: ink, teethU: teeth, teethD: teeth, tongue: K.mouthMat(0xc0605a), hair, wisps: hair, braid: hair, hairN: hair, locksN: hair, tie: red, knot: red, coat: blue, coatN: flowerC, trimA: navy, trimB: green, collar: navy, inner: white, kouA: navy, kouB: green, buA: bu1, buB: bu2, stitch: thread, stitchB: thread, pants, pantsN, shoes: black, soles: sole },
    looks: { nan: NAN, nv: NV }, defaultLook: 'nan', moods: MOODS, face: { lidClose: 64, lidCloseD: 17, brow: 22, jaw: 21 }, body: { hips: 0.098, spine: 0.1, chest: 0.088, neck: 0.05, arm: 0.05, fore: 0.046, leg: 0.06, shin: 0.05 },
    strands: { bian: { bones: TAIL, bone: 'head', tail: false, stiff: [15, 5], zeta: 0.4, gravity: 0.5, drag: 1.2, flutter: 0.3, bend: 0.95, pad: 0.012, skip: ['head', 'neck'] } },
  });
  const P0 = Actor.prototype, collarR = w.parts.collar.material;
  w.pose = function (p, q) { return P0.pose.call(this, p === 'stand' ? 'haiStand' : p === 'sit' ? 'haiHug' : p, q); };
  w.reset = function () { P0.reset.call(this); P0.pose.call(this, 'haiStand'); P0.mood.call(this, '平静'); return this; };
  /** 哭刚停 0..1：眼圈鼻头红、两道泪痕、眼里汪着水 */
  w.cry = (k = 1) => w.mood('哭刚停', k).u('uCry', k).u('uSpark', 1.15 + 0.5 * k);
  w.look = function (n) { P0.look.call(this, n); return this; };
  w.reset(); return w;
}
defineActor('haizi', makeHaizi);
