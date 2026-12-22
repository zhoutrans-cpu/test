// 悟空的脸·丙「画出来的英雄」：换头版演员。身体、披挂、本事都用 wukong.js 的，这里只给头部网格与皮毛、眼睛、须发、神态的参数。
// 脸上的颜色不靠顶点遮罩，全在着色器里按头部坐标逐像素画：朱砂 / 浅桃 / 奶白三档，档与档之间像壁画的叠晕，软边但看得出层次。
import * as THREE from 'three';
import { defineActor } from '../engine/registry.js';
import { decodeMesh } from '../lib/meshbin.js';
import { makeWukong } from './wukong.js';
import head from '../assets/mesh/wk_c.bin';

const HK = 1.13;
const L = (hex) => { const c = new THREE.Color(hex); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; };
const ZHU = 0xb8422d, TAO = 0xe08c64, NAI = 0xf5c690, SHEN = 0x7c1f16; // 朱砂、浅桃、奶白、压边的深朱

/** 毛流（头单位坐标 q 的 GLSL 式子）：脸边先往外，越往梢越往后上方卷；头顶顺着往后倒 */
const flow = (q) => `mix(vec3(sign(${q}.x)*(1.-.5*smoothstep(.3,.72,abs(${q}.x))),-.32+1.35*smoothstep(.3,.72,abs(${q}.x)),-.45),vec3(${q}.x*1.2,.45-${q}.y*.6,-1.),smoothstep(.02,.2,${q}.y)*(1.-smoothstep(.34,.44,abs(${q}.x))))`;
/** 桃心边界：与 sculpt/chars/wk_c.mjs 的 heart 是同一条式子 */
const DECL = `
float hxHeart(vec2 q){ float a=abs(q.x), t=min(a/.18,1.), k=max(a-.18,0.), top=.105+.115*(1.-pow(max(1.-t,0.),1.7))-3.4*k*k;
  float s=clamp((-.03-q.y)/.4,0.,1.), v=max(q.y+.03,0.), w=.338*(1.-.8*pow(s,1.75))-1.1*v*v, A=a-w, B=q.y-top, h=max(.09-abs(A-B),0.)/.09; return max(max(A,B)+h*h*.0225,-.43-q.y); }
/* 毛流：脸边先往外，越往梢越往后上方卷。q 头部坐标 */
vec3 hxFlow(vec3 q){ return ${flow('q')}; }
float hxStreak(vec3 q){ vec3 f=normalize(hxFlow(q)), a=normalize(cross(f,vec3(.1,.2,1.))), b=cross(f,a); return vnoise(vec3(dot(q,a)*75.,dot(q,b)*75.,dot(q,f)*7.))*.6+vnoise(vec3(dot(q,a)*170.,dot(q,b)*170.,dot(q,f)*12.+4.))*.4; }
float hxG(vec2 q, vec2 c, vec2 r){ vec2 d=(vec2(abs(q.x),q.y)-c)/r; return exp(-dot(d,d)); }
/* 叠晕：把连续的浓淡压成三档，档间留软边 */
float hxStep(float v){ return mix(v, .5*smoothstep(.16,.4,v)+.5*smoothstep(.58,.84,v), .5); }
float hxRed(vec2 q){ float a=abs(q.x), up=smoothstep(-.02,.17,q.y);
  float mid=exp(-pow(a/(.05+.075*up),2.))*smoothstep(-.2,-.08,q.y), muz=exp(-pow(length(vec2(a/.185,(q.y+.31)/.15)),2.6)), jaw=smoothstep(-.2,-.38,q.y);
  return clamp(.95-.55*mid-.95*muz-.4*jaw-.3*smoothstep(-.12,-.26,q.y)-.3*hxG(q,vec2(.1,.06),vec2(.08,.06)),0.,1.); }
`;
const PRE = `float nz=0.; vec3 hf=(p-uFace.xyz)/uFace.w; float hz=smoothstep(-.08,.2,hf.z)*smoothstep(-.62,-.5,hf.y), hd=hxHeart(hf.xy), inM=smoothstep(.85,.95,bk.w)*step(bk.z,.2);
  if(hz>0.){ nz=(hxStreak(hf)-.5)*.025; bk.z=mix(bk.z,smoothstep(-.05,.1,hd+nz),hz*(1.-inM)); }
`;
const SKIN = `if(hz>0.){ float v=hxStep(hxRed(hf.xy)+(vnoise(hf*9.)-.5)*.06);
    vec3 c=mix(${L(NAI)},${L(TAO)},smoothstep(0.,.5,v)); c=mix(c,${L(ZHU)},smoothstep(.5,1.,v));
    c=mix(c,${L(0xd9705a)},.55*hxG(hf.xy,vec2(0.,-.135),vec2(.06,.035)));
    c*=.95+.1*vnoise(p*110.); c*=mix(vec3(.82,.6,.52),vec3(1.),smoothstep(.1,.85,bk.x))*mix(.88,1.06,smoothstep(.3,.65,bk.y));
    c=mix(c,${L(0xe8b070)},.75*smoothstep(-.06,.015,hd+nz*.4)); /* 靠近毛边：绒毛先把肤色染成浅金 */
    sk=mix(mix(sk,c,hz),vec3(.17,.02,.02),inM);
    fc=mix(fc,mix(${L(0xe0a86c)},fc,smoothstep(-.01,.12,hd)),hz*.8); }
  if(hf.y>-.62) fc=mix(s.col,uPale,bk.w*.8)*mix(1.,mix(.35,1.35,hxStreak(hf)),mix(1.,smoothstep(.02,.16,hd),hz))*mix(.7,1.08,smoothstep(.3,.7,bk.y));
`;

/* 眼神光：左上一大、右上一小，落在上睑线以下；虹膜下半一弯亮金 */
const EYE = `{ float hot=uCore*smoothstep(0.,.25,uEye); s.emit=mix(s.emit,vec3(1.,.2,.015)*(inI*pu*(.12+1.1*fib)*(1.-.6*smoothstep(.6,1.,k))),hot); s.col*=1.-.75*hot*inI; } s.emit+=ic*inI*pu*fib*.09; s.ao*=mix(1.,mix(.25,.7,pu),inI);s.emit+=vec3(1.,.96,.9)*(2.*smoothstep(.988,.991,dot(nv,normalize(vec3(-.2,.2,.96))))+1.5*smoothstep(.9968,.9982,dot(nv,normalize(vec3(.17,.27,.95)))));`;
/* 眼皮：上睑朱砂，越近眼线越沉；下睑浅一档；眼线是全脸最重的墨 */
const LID = `float up=step(.5,bk.w), v=uv.y; vec3 lc=mix(mix(${L(0xd98a6c)},${L(0xc8583c)},smoothstep(.12,.45,v)),mix(${L(SHEN)},${L(0xc65a42)},smoothstep(.04,.34,v)),up); lc*=1.-.35*up*exp(-pow((v-.40)/.022,2.)); lc=mix(lc,${L(ZHU)},up*smoothstep(.42,.6,v)); lc=mix(lc,${L(0xc4623c)},smoothstep(.87,.93,uv.x)); s.col=mix(lc*(.94+.1*vnoise(p*160.)),uHair,smoothstep(.3,.7,bk.z)); s.rough=mix(.5,.6,bk.z); s.sss*=1.-bk.z; s.rim=1.-.8*bk.z; `;

const MOODS = {
  平静: { smile: 0.3, lid: 0.04, brow: 0.2 }, 得意: { smile: 1.05, squint: 0.35, wide: 0.25, brow: 0.1, L: { brow: 0.9, smile: 0.3 }, R: { brow: -0.2 } }, 坏笑: { smile: 0.55, squint: 0.55, brow: -0.5, L: { smile: 1.0, brow: 1.5, lid: -0.1 }, R: { smile: -0.2, lid: 0.08 } },
  大笑: { smile: 1.4, open: 1, squint: 1.1, wide: 0.6, brow: 1.0 }, 憋笑: { smile: 1.0, squint: 0.95, brow: 0.9, pucker: 0.9, mouthY: 0.5, open: -0.03 }, 愣: { wide: 1.1, brow: 0.5, open: 0.34, smile: -1.0, pucker: 1.1 },
  疑惑: { smile: -0.35, pucker: 0.25, L: { brow: 1.7, lid: -0.12 }, R: { brow: -1.1, lid: 0.16, smile: 0.3 } }, 馋: { wide: 0.7, brow: 0.6, smile: 0.95, open: 0.32 }, 心疼: { brow: 1.5, browIn: 0.5, wide: -0.6, lid: 0.1, smile: -1.6, L: { smile: 0.6 } },
  强笑: { smile: 1.15, open: 0.13, brow: 1.4, browIn: 0.6, lid: 0.14 }, 怒: { brow: -0.95, browIn: 0.4, squint: 0.45, wide: 0.1, smile: -1.25, open: 0.08 }, 困: { lid: 0.55, brow: 0.9, browIn: 0.2, smile: -0.8, pucker: 0.3, R: { lid: 0.12 } }, 睡: { lid: 1, brow: 0.3, smile: 0.5, blink: false },
};

defineActor('wkC', (stage) => {
  const d = decodeMesh(head), N = d.joints.head, HC = d.meta.HC.map((v, i) => N[i] + (v - N[i]) * HK), F = [...HC, d.meta.HD * HK], q = `((p-vec3(${HC.map((v) => v.toFixed(5))}))/${(d.meta.HD * HK).toFixed(5)})`;
  return makeWukong(stage, {
    head, headK: HK,
    skin: { color: 0xa8641f, pale: 0xe2ae66, skin: TAO, blush: ZHU, face: F, artDecl: DECL, artPre: PRE, artSkin: SKIN },
    eye: { iris: 0xeea31a, r: 0.67, pupil: 0.28, sclera: 0xe2cfb0, spark: 0, art: EYE },
    lid: { color: ZHU, line: 0x050202, lidArt: LID },
    brow: { color: 0x170803, tip: 0x3c190a, fray: 0, streak: 16, gloss: 0.4, rim: 0.5 },
    tuft: { color: 0x8a4c14, tip: 0xf2bc62, fray: 0, streak: 16 },
    headFur: [0.02, 680, { clump: 0.32, dark: 0.45, lean: 0.75, tip: 0xf0bc62, frag: `${DECL}`, comb: flow(q), colorGLSL: `{ vec3 q=${q}; if(q.z>-.05){ float e=hxHeart(q.xy)+(hxStreak(q)-.5)*.055; s.a*=mix(1.,smoothstep(-.02,.02,e-h*.03),smoothstep(-.05,.1,q.z)); if(s.a<.07||(h<.001&&e<.1&&q.z>0.)) discard; } } c*=mix(.55,1.3,hxStreak(${q})); c*=mix(vec3(.98,.82,.66),vec3(1.06,1.,.92),smoothstep(.35,.7,abs(${q}.x))); { float sk=1.-smoothstep(.15,.6,vFl); c=mix(c,mix(${L(0xc98a48)},${L(0xe8b878)},hxStreak(${q}))*.8,sk*.7); c*=mix(1.,1./mix(uFk.y,1.12,smoothstep(0.,.85,h)),sk*.75); }` }],
    tuftFur: [0.013, 600, { clump: 0.4, tip: 0xf0bc62, comb: 'vec3(0.,.5,-.8)' }],
    face: { brow: 24, lidClose: 52, lidCloseD: 22 },
    moods: MOODS,
  });
});
