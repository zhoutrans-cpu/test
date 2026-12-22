// 灯下人家的小孩 haizi。全片“每一盏灯底下都有一户人家”，那户人家就是他：村里窗口探头的、灯还回来时推窗仰头的、孤岛上跳起来的，都是这一张脸。
// 造型 look('nan') 桃子头、细辫、蓝布小袄（默认）／look('nv') 两个小揪揪、枣红花布袄／look('zhu') 同一个小姑娘的头，竹绿碎花袄、鹅黄头绳（6-7 窗里那一家）。远看自动换成减面档 .far()。
import * as THREE from 'three';
import { defineActor } from '../engine/registry.js';
import { Actor, POSES, CH } from '../engine/actor.js';
import { decodeMesh } from '../lib/meshbin.js';
import { mat } from '../engine/mat.js';
import { clamp } from '../lib/util.js';
import bytes from '../assets/mesh/haizi.bin';
import * as K from './kit.js';

// —— 孩子的身段：肚子先挺出去，脚尖朝里或外撇，手总有一只没地方放
Object.assign(POSES, {
  haiStand: { hips: [0.05, -0.02, 0.02], lean: [-5, 3, -3], spine: [2, -3, 4], head: [2, 2, -4], armL: { p: [0.24, -0.9, 0.1], pole: [1, 0, -0.8], roll: 6, hand: 'relax' }, armR: { p: [0.2, -0.88, 0.2], pole: [1, 0, -0.8], roll: 12, hand: 'relax' }, legL: { p: [0.05, 0, 0], foot: [0, 14] }, legR: { p: [0.12, 0, 0.07], foot: [0, 20] } },
  // 仰头：下巴抬起来，肚子跟着挺，手忘在身后
  haiYang: { base: 'haiStand', hips: [0.02, 0.0, 0.05], lean: [-7, 0, -2], spine: [-9, 0, 2], head: [-32, 0, -4], armL: { p: [0.26, -0.88, -0.02], pole: [1, 0, -0.8], hand: 'relax' }, armR: { p: [0.24, -0.86, 0.04], pole: [1, 0, -0.8], hand: 'relax' } },
  // 扒窗台：踮脚，胸口抵着窗沿。手落在哪由 w.sill() 按世界坐标钉住
  haiChuang: { hips: [0, 0.055, 0.04], lean: [9, 0, 0], spine: [4, 0, 0], head: [-12, 0, 0], armL: { p: [0.06, -0.12, 0.62], pole: [1, -0.7, -0.2], fingers: [-0.25, -0.1, 1], palm: [0, -1, -0.1], hand: 'relax' }, armR: { p: [0.06, -0.12, 0.62], pole: [1, -0.7, -0.2], fingers: [-0.25, -0.1, 1], palm: [0, -1, -0.1], hand: 'relax' }, legL: { p: [0.03, 0.05, -0.05], foot: [34, 8] }, legR: { p: [0.04, 0.06, -0.09], foot: [40, 10] } },
  haiTui: { base: 'haiChuang', lean: [14, 0, 0], armL: { p: [0.34, 0.06, 0.86], pole: [1, -0.6, -0.2], fingers: [0.3, 0.9, 0.35], palm: [0.25, -0.2, 1], hand: 'palm' }, armR: { p: [0.34, 0.06, 0.86], pole: [1, -0.6, -0.2], fingers: [0.3, 0.9, 0.35], palm: [0.25, -0.2, 1], hand: 'palm' } },
  haiRou: { base: 'haiStand', head: [9, 0, 7], armR: { p: [0.5, -0.6, 0.94], space: 'head', pole: [1, -0.7, 0.1], fingers: [-0.75, 0.55, 0.1], palm: [0, 0.1, -1], hand: 'fist' } },
  haiTiao: { hips: [0, 0.02, 0], lean: [-4, 0, 0], spine: [-10, 0, 0], head: [-22, 0, 0], armL: { p: [0.6, 0.76, 0.1], pole: [1, -0.3, 0.2], fingers: [0.35, 1, 0.1], palm: [-0.2, 0.1, 1], hand: 'palm' }, armR: { p: [0.58, 0.8, 0.1], pole: [1, -0.3, 0.2], fingers: [0.35, 1, 0.1], palm: [-0.2, 0.1, 1], hand: 'palm' }, legL: { p: [0.22, 0.2, -0.24], pole: [0.5, 0, 1], foot: [38, 14], air: 1 }, legR: { p: [0.2, 0.3, -0.34], pole: [0.5, 0, 1], foot: [44, 14], air: 1 } },
  haiDun: { hips: [0, -0.26, -0.05], lean: [18, 0, 0], spine: [12, 0, 0], head: [-34, 0, 0], armL: { p: [0.4, -0.62, -0.42], pole: [1, 0.2, -0.4], hand: 'fist' }, armR: { p: [0.4, -0.62, -0.42], pole: [1, 0.2, -0.4], hand: 'fist' }, legL: { p: [0.1, 0, 0.02], pole: [0.4, 0, 1], foot: [0, 16] }, legR: { p: [0.12, 0, 0.02], pole: [0.4, 0, 1], foot: [0, 18] } },
  haiBao: { hips: [0, -0.8, -0.12], lean: [2, 0, 0], spine: [22, 0, 2], head: [-10, 3, -6], armL: { p: [-0.1, -0.36, 0.72], pole: [1, -0.4, 0.1], fingers: [-0.95, -0.1, 0.2], palm: [-0.1, 0, -1], hand: 'relax' }, armR: { p: [-0.14, -0.44, 0.7], pole: [1, -0.4, 0.1], fingers: [-0.95, -0.1, 0.2], palm: [-0.1, 0, -1], hand: 'relax' }, legL: { p: [0.04, 0, 0.5], pole: [0.2, 0.9, 0.7], foot: [0, 8] }, legR: { p: [0.06, 0, 0.46], pole: [0.25, 0.9, 0.7], foot: [0, 12] } },
});
const MOODS = {
  平静: { brow: 0.1, smile: 0.12 }, 困: { lid: 0.56, brow: 0.42, browIn: 0.1, smile: -0.04, pucker: 0.25, open: 0.05 }, 怕: { brow: 0.7, browIn: 1.4, wide: 0.6, smile: -0.9, pucker: 0.6, open: 0.1 },
  好奇: { brow: 0.55, wide: 0.42, open: 0.12, pucker: 0.3, smile: 0.1 }, 惊喜: { brow: 0.95, wide: 1, open: 0.6, pucker: 0.34, smile: 0.2 }, 笑: { smile: 0.8, squint: 0.55, brow: 0.5, open: 0.42 },
  哭刚停: { brow: 0.5, browIn: 1.4, lid: 0.2, squint: 0.12, smile: -0.6, pucker: 0.55, open: 0.04, mouthY: 0.18 },
};
// 皮肤：脸蛋两团皴红（逐像素画，边缘是毛的，里头有细裂纹）、鼻头与指节的红、剃出来的青头皮、哭过的红与泪痕。眼睑、脸、手共用一份，颜色才接得上
const skinMat = (m, o = {}) => mat({
  color: o.color ?? 0xf3c6a4, roughness: 0.5, bake: true, sss: 0x7a2616, rim: 0.7,
  uniforms: { uHair: { value: new THREE.Color(0x201a1e) }, uBlush: { value: new THREE.Color(0xc4504a) }, uChap: { value: new THREE.Color(0xc2443c) }, uFace: { value: new THREE.Vector4(m.cy, m.cz, m.u, 1) }, uCry: { value: 0 }, ...K.stateU({ chestP: [0, 0.6, 0.1] }) },
  decl: `uniform vec3 uHair, uBlush, uChap; uniform vec4 uFace; uniform float uCry;${K.STATE}`,
  surf: `vec3 f=vec3(p.x,p.y-uFace.x,p.z-uFace.y)/uFace.z; float ax=abs(f.x); vec3 sk=s.col*(.95+.09*vnoise(p*60.)); float red=bk.w*(1.-smoothstep(.85,.95,bk.w));
    vec2 c=vec2(ax-.232,(f.y+.172)*1.12); float n1=vnoise(p*95.), n2=vnoise(p*430.), d=length(c)+(n1-.5)*.045, ch=(1.-smoothstep(.035,.135,d))*smoothstep(.02,.12,f.z)*uFace.w; float cr=smoothstep(.62,.8,vnoise(p*vec3(520.,900.,520.)))*lod(300.);
    float nose=exp(-dot(vec3(f.x,f.y+.158,(f.z-.4)*.6),vec3(f.x,f.y+.158,(f.z-.4)*.6))*420.); vec2 e=vec2(ax-.172,f.y+.055); float er=(1.-smoothstep(.125,.2,length(e*vec2(.9,1.15))))*step(.1,f.z); s.ao=mix(s.ao,1.,er*.6); /* 眼睛睁大时上眼眶那道沟别黑成眼影 */
    sk=mix(sk,uBlush,red*.72); sk=mix(sk,uChap*(.92+.2*n1),ch*(.46+.12*n2)); sk=mix(sk,sk*vec3(1.05,.86,.8),ch*cr*.6); sk=mix(sk,uBlush,clamp(nose*(.16+.6*uCry)+er*uCry*.34*step(.1,f.z),0.,.8));
    sk=mix(sk,vec3(.24,.03,.035),smoothstep(.85,.95,bk.w)); sk*=mix(vec3(.6,.45,.42),vec3(1.),smoothstep(.12,.85,mix(bk.x,1.,er*.7)))*mix(.9,1.05,smoothstep(.3,.62,bk.y));
    float hr=smoothstep(.3,.72,bk.z+(vnoise(p*vec3(1000.))-.5)*.42*lod(420.)); sk=mix(sk,sk*vec3(.42,.52,.64)*(.85+.3*vnoise(p*900.)),smoothstep(.02,.38,bk.z)*step(bk.z,.5)*.9); s.col=mix(sk,uHair,hr*mix(.42,1.,step(.5,bk.z)));
    float tear=0.; if(uCry>0.){ float tx=ax-.175-.018*sin(f.y*21.)-.05*smoothstep(-.17,-.33,f.y); tear=(1.-smoothstep(.004,.013,abs(tx)))*smoothstep(-.34,-.28,f.y)*(1.-smoothstep(-.19,-.17,f.y))*smoothstep(.05,.15,f.z)*uCry; }
    s.rough=mix(mix(.44+.12*n1+.12*ch,.62,hr),.12,tear); s.h=(vnoise(p*1100.)*.00004+ch*cr*.00009)*(1.-hr)+tear*.0004; s.sss=mix(s.sss,s.sss*.5,ch)*(1.-hr*.6)*mix(.25,1.,smoothstep(.2,.8,bk.x)); bodyState(s,p,wp,n,bk,0.);`,
});
// 花布：奶白底子的印花太素，这里是枣红底、奶白五瓣花、石绿叶。画成一小张可以铺开的贴图（r 泥金花蕊 g 花瓣 b 叶）
let flower; const flowerTex = () => {
  if (flower) return flower; const N = 256, d = new Uint8Array(N * N * 4), F = [[0.27, 0.3, 0.135, 0.3], [0.76, 0.74, 0.15, 1.1], [0.74, 0.22, 0.07, 0.5], [0.22, 0.78, 0.075, 1.8], [0.5, 0.52, 0.05, 0.9]], L = [[0.43, 0.2, 0.5], [0.12, 0.44, 2.2], [0.6, 0.88, 0.2], [0.92, 0.58, 1.9], [0.56, 0.7, 2.6], [0.9, 0.36, 1.2], [0.35, 0.93, -0.5]], w = (a) => a - Math.round(a), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (i + 0.5) / N, y = (j + 0.5) / N; let r = 0, g = 0, b = 0; for (const [cx, cy, R, a0] of F) { const X = w(x - cx), Y = w(y - cy), q = Math.hypot(X, Y) / R, a = Math.atan2(Y, X) + a0, pet = 0.72 + 0.28 * Math.pow(Math.abs(Math.cos(a * 2.5)), 0.6); g = Math.max(g, (1 - ss(pet - 0.09, pet, q)) * (0.72 + 0.28 * ss(0.2, 0.8, q))); r = Math.max(r, 1 - ss(0.2, 0.28, q)); } for (const [cx, cy, a] of L) { const X = w(x - cx), Y = w(y - cy), U = X * Math.cos(a) + Y * Math.sin(a), V = -X * Math.sin(a) + Y * Math.cos(a), h = 0.032 * Math.sqrt(Math.max(0, 1 - (U / 0.085) ** 2)); b = Math.max(b, 1 - ss(h - 0.008, h + 0.002, Math.abs(V))); } if (g > 0.05) b = 0; if (r > 0) g *= 1 - r; d.set([r * 255, g * 255, b * 255, 255], (j * N + i) * 4); }
  flower = new THREE.DataTexture(d, N, N); flower.wrapS = flower.wrapT = THREE.RepeatWrapping; flower.magFilter = THREE.LinearFilter; flower.minFilter = THREE.LinearMipmapLinearFilter; flower.generateMipmaps = true; flower.anisotropy = 4; flower.needsUpdate = true; return flower;
};

const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const D = Math.PI / 180, TAIL = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => 'tail' + i);
export function makeHaizi(stage) {
  const d = decodeMesh(bytes), J = d.joints, H = d.meta.H, geos = { ...d.geos }; geos.coatN = geos.coat; geos.pantsN = geos.pants; geos.loCoatN = geos.loCoat; geos.loPantsN = geos.loPants; geos.coatV = geos.coat; geos.loCoatV = geos.loCoat; geos.knotV = geos.knot; geos.trimV = geos.trimB; geos.kouV = geos.kouB;
  // 薄片（滚边、补丁、针脚）贴着衣面只有几毫米，引擎按误差减面会让里外两层翻个儿、露出发白的反面；这几件不减，远了整个人换 .far() 那一档
  for (const k of ['coat', 'trimA', 'trimB', 'buA', 'buB', 'stitch', 'stitchB', 'collar', 'inner', 'kouA', 'kouB']) geos[k].userData.dyn = true;
  const skin = skinMat(d.meta), eye = K.eyeMat({ iris: 0x4a2814, r: 0.7, pupil: 0.4, sclera: 0xeee4dc, scleraRim: [1, 0.8, 0.74], spark: 1.15, art: 's.rough=.16;' }), hair = K.hairMat({ color: 0x17120f, tip: 0x2c201a, gloss: 0.42, sss: 0x120a06, rim: 0.9, bake: true, streak: 26 }), ink = K.hairMat({ color: 0x2e1d16, tip: 0x3a261c, gloss: 0.12, rim: 0.25, sss: 0, bake: true }), teeth = K.mouthMat(0xe6d6bc); eye.clearcoat = 0.35; // 头顶的光束下，角膜的高光不许糊白了黑眼珠
  const cloth = (color, o = {}) => K.clothMat({ color, silk: 0.05, hemGold: 0, trim: color, lining: color, rim: 0.4, ...o });
  const blue = cloth(0x3f5f80, { sss: 0x0c1a2c }), navy = cloth(0x1d2f4a), white = cloth(0xefe6d2), pants = cloth(0x5b5246), bu1 = cloth(0x7e9db4), bu2 = cloth(0x8a7a5e), black = cloth(0x1c1a20), sole = cloth(0xe6dcc6), thread = cloth(0xf0e8d6), red = cloth(0xa81f22, { silk: 0.4 });
  const flowerC = K.clothMat({ color: 0x96202c, silk: 0.1, hemGold: 0, trim: 0x96202c, lining: 0x96202c, rim: 0.4, sss: 0x2a060a, art: flowerTex(), artMode: 1, artMap: [6.4, 6.4, 0.1, 0.05], artGold: 0.55, artRed: 0xf3e4cf, artBlue: 0x3f8f6e }), green = cloth(0x24483f), pantsN = cloth(0x34425e);
  // 竹绿那件：和枣红花袄是同一块料子换了颜色（只动 uniform，不多出着色程序），花是米白的，叶子深一层
  const flowerV = K.clothMat({ color: 0x74905c, silk: 0.1, hemGold: 0, trim: 0x74905c, lining: 0x74905c, rim: 0.4, sss: 0x14240e, art: flowerTex(), artMode: 1, artMap: [6.4, 6.4, 0.1, 0.05], artGold: 0.4, artRed: 0xf0e8cc, artBlue: 0x2f6146 }), pine = cloth(0x274a38), ehuang = cloth(0xe2cf7c, { silk: 0.4 });
  const S0 = ['head', 'eyeL', 'eyeR', 'lidUL', 'lidUR', 'lidDL', 'lidDR', 'lash', 'brows', 'teethU', 'teethD', 'tongue', 'hands', 'collar', 'inner', 'shoes', 'soles'], NAN = [...S0, 'hair', 'wisps', 'braid', 'tie', 'coat', 'trimA', 'kouA', 'buA', 'buB', 'stitch', 'stitchB', 'pants', 'bian'], NV = [...S0, 'hairN', 'locksN', 'knot', 'coatN', 'trimB', 'kouB', 'pantsN'], LO = ['loHead', 'loEyeL', 'loEyeR', 'loCoat', 'loPants'], LON = ['loHead', 'loEyeL', 'loEyeR', 'loCoatN', 'loPantsN'], ZHU = NV.map((k) => ({ knot: 'knotV', coatN: 'coatV', trimB: 'trimV', kouB: 'kouV' })[k] || k);
  const nc = Object.fromEntries(['eyeL', 'eyeR', 'lash', 'teethU', 'teethD', 'tongue', 'kouA', 'kouB', 'kouV', 'stitch', 'stitchB', 'buA', 'buB', 'inner'].map((k) => [k, { cast: false }]));
  const w = new Actor(stage, { ...d, geos, name: 'haizi', height: H, headH: d.meta.u, seed: 23, parts: nc,
    mats: { default: skin, eyeL: eye, eyeR: eye, lash: ink, brows: ink, teethU: teeth, teethD: teeth, tongue: K.mouthMat(0xc0605a), hair, wisps: hair, braid: hair, hairN: hair, locksN: hair, tie: red, knot: red, coat: blue, coatN: flowerC, trimA: navy, trimB: green, collar: navy, inner: white, kouA: navy, kouB: green, buA: bu1, buB: bu2, stitch: thread, stitchB: thread, pants, pantsN, shoes: black, soles: sole, loEyeL: eye, loEyeR: eye, loHair: hair, loHairN: hair, loCoat: blue, loCoatN: flowerC, loPants: pants, loPantsN: pantsN, coatV: flowerV, loCoatV: flowerV, knotV: ehuang, trimV: pine, kouV: pine },
    looks: { nan: NAN, nv: NV, nanLo: [...LO, 'loHair'], nvLo: [...LON, 'loHairN'], zhu: ZHU, zhuLo: [...LON.map((k) => (k === 'loCoatN' ? 'loCoatV' : k)), 'loHairN'] }, defaultLook: 'nan', moods: MOODS, face: { lidClose: 64, lidCloseD: 17, brow: 7, jaw: 21 }, body: { hips: 0.098, spine: 0.1, chest: 0.088, neck: 0.05, arm: 0.05, fore: 0.046, leg: 0.06, shin: 0.05 },
    strands: { bian: { bones: TAIL, bone: 'head', tail: false, stiff: [15, 5], zeta: 0.4, gravity: 0.5, drag: 1.2, flutter: 0.3, bend: 0.95, pad: 0.012, skip: ['head', 'neck'] } },
  });
  const P0 = Actor.prototype, V3 = THREE.Vector3; let lk = 'nan', far = null;
  w.pose = function (p, q) { return P0.pose.call(this, p === 'stand' ? 'haiStand' : p === 'sit' ? 'haiBao' : p, q); };
  w.reset = function () { P0.reset.call(this); lk = 'nan'; far = null; P0.pose.call(this, 'haiStand'); P0.mood.call(this, '平静'); return this; };
  w.look = function (n) { if (n === 'nan' || n === 'nv' || n === 'zhu') lk = n; return P0.look.call(this, n); };
  /** 哭刚停 0..1：眼圈鼻头红、两道泪痕、眼里汪着水。之后可接 awe()，泪痕留在脸上 */
  w.cry = (k = 1) => w.mood('哭刚停', k).u('uCry', k).u('uSpark', 1.15 + 0.45 * k);
  /** 一点点睁大：0 原来的神态 → 1 惊喜。眼先开，眉再起，嘴最后才慢慢张开——先看见，再明白 */
  w.awe = (k = 1) => { const a = smooth(0, 0.55, k), b = smooth(0.2, 0.75, k), m = smooth(0.42, 1, k); return w.expr({ lid: 0, squint: 0, wide: 1 }, a).expr({ brow: 0.95, browIn: 0.18 }, b).expr({ open: 0.56, pucker: 0.34, smile: 0.24, mouthY: 0 }, m); };
  /** 扒窗台：两只手钉在窗沿的两个世界点上（传窗沿的上表面，手掌厚度自己加） */
  w.sill = (l, r, k = 1) => { const f = (p) => new V3(...(p.isVector3 ? p.toArray() : p)).add(new V3(0, 0.024 * w.w.sc, 0)), o = { space: 'world', pole: [1, -0.8, -0.2], fingers: [-0.2, -0.12, 1], palm: [0, -1, -0.12], hand: 'relax' }; return w.arm('L', { ...o, p: f(l) }, k).arm('R', { ...o, p: f(r) }, k); };
  /** 揉眼睛：拳头在眼窝上打小圈，那只眼闭着。side 默认 'R' */
  w.rub = (t, k = 1, side = 'R') => { const a = t * 11, m = side === 'R' ? 1 : -1; return w.arm(side, { p: [0.5 + 0.04 * Math.cos(a), -0.6 + 0.04 * Math.sin(a), 0.94], space: 'head', pole: [1, -0.7, 0.1], fingers: [-0.75, 0.55, 0.1], palm: [0, 0.1, -1], hand: 'fist' }, k).head({ pitch: 8 * k, roll: 6 * k * m + 1.2 * k * Math.sin(a) }).expr({ lid: 0.96, squint: 0.35, open: 0.06, pucker: 0.3 }, k); };
  /** 举手挥：side 'L' | 'R' | 'LR'，小臂左右摆 */
  w.wave = (t, k = 1, side = 'LR') => { const q = Math.sin(t * 13), one = (s, m) => w.arm(s, { p: [0.52 + 0.16 * q * m, 0.8, 0.12], pole: [1, -0.4, 0.2], fingers: [0.3 + 0.55 * q * m, 1, 0.1], palm: [-0.2, 0.1, 1], hand: 'palm' }, k); if (side !== 'R') one('L', 1); if (side !== 'L') one('R', side === 'LR' ? -1 : 1); return w; };
  /** 减面档（约 1900 面、6 件）。不写就自动：画面里不足 1/14 高时换上。.far(false) 强制用精模 */
  w.far = (on = true) => { far = on; return w; };
  // 眉：平时抬眉是整条平着起（惊喜），带 browIn 时眉梢才往下耷拉（怕、想哭）
  w.faceUp = function (...a) { this.def.face.brow = 4 + 27 * clamp(this.S[CH.expr + 1], 0, 1.3); return P0.faceUp.apply(this, a); };
  const c0 = new V3();
  // 机位取导演这一帧写下的 camPos：相机本身要到渲染前才挪，切镜头的第一帧它还停在上一个机位
  w.commit = function (t, c) { const f = far ?? H * this.w.sc / (2 * Math.max(0.01, c0.copy(stage.camPos).distanceTo(this.w.p)) * Math.tan((stage.fov || 40) * D / 2)) < 1 / 14; if (f) P0.look.call(this, lk + 'Lo'); else if (this.S[CH.expr + 6] < 0.06) this.parts.teethU.visible = this.parts.teethD.visible = false; /* 抿着嘴时别从唇缝里漏一星牙 */ return P0.commit.call(this, t, c); };
  w.reset(); return w;
}
defineActor('haizi', makeHaizi);
