// 悟空的脸·丙「画出来的英雄」：换头版演员。身体、披挂、本事都用 wukong.js 的，这里只给头部网格与皮毛、眼睛、须发、神态的参数。
// 脸上的颜色不靠顶点遮罩，全在着色器里按头部坐标逐像素画：朱砂 / 浅桃 / 奶白三档，档与档之间像壁画的叠晕，软边但看得出层次。
import * as THREE from 'three';
import { defineActor } from '../engine/registry.js';
import { decodeMesh } from '../lib/meshbin.js';
import { makeWukong } from './wukong.js';
import head from '../assets/mesh/wk_c.bin';

const HK = 1.13;
const L = (hex) => { const c = new THREE.Color(hex); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; };
const ZHU = 0xb03a28, TAO = 0xe08c64, NAI = 0xf2c89e, SHEN = 0x7c1f16; // 朱砂、浅桃、奶白、压边的深朱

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
float hxStep(float v){ return mix(v, .5*smoothstep(.22,.36,v)+.5*smoothstep(.62,.78,v), .62); }
float hxRed(vec2 q){ float a=abs(q.x), up=smoothstep(-.02,.17,q.y);
  float mid=exp(-pow(a/(.05+.075*up),2.))*smoothstep(-.2,-.08,q.y), muz=exp(-pow(length(vec2(a/.185,(q.y+.31)/.145)),4.)), jaw=smoothstep(-.2,-.38,q.y);
  return clamp(.95-.55*mid-.95*muz-.4*jaw,0.,1.); }
`;
const PRE = `vec3 hf=(p-uFace.xyz)/uFace.w; float hz=smoothstep(.02,.13,hf.z)*smoothstep(-.62,-.5,hf.y), hd=hxHeart(hf.xy), inM=smoothstep(.85,.95,bk.w)*step(bk.z,.2);
  if(hz>0.){ float nz=(vnoise(vec3(hf.x*70.,hf.y*22.,hf.z*70.))-.5)*.03; bk.z=mix(bk.z,smoothstep(-.03,.05,hd+nz),hz*(1.-inM)); }
`;
const SKIN = `if(hz>0.){ float v=hxStep(hxRed(hf.xy)+(vnoise(hf*9.)-.5)*.06);
    vec3 c=mix(${L(NAI)},${L(TAO)},smoothstep(0.,.5,v)); c=mix(c,${L(ZHU)},smoothstep(.5,1.,v));
    c=mix(c,${L(0xd9705a)},.55*hxG(hf.xy,vec2(0.,-.135),vec2(.06,.035)));
    c*=.95+.1*vnoise(p*110.); c*=mix(vec3(.55,.3,.26),vec3(1.),smoothstep(.15,.9,bk.x))*mix(.88,1.06,smoothstep(.3,.65,bk.y));
    c=mix(c,${L(0xe8b070)},.6*smoothstep(-.05,.02,hd)); /* 靠近毛边：绒毛先把肤色染成浅金 */
    sk=mix(mix(sk,c,hz),vec3(.17,.02,.02),inM);
    fc=mix(fc,mix(${L(0xe0a86c)},fc,smoothstep(-.01,.12,hd)),hz*.8); }
  if(hf.y>-.62) fc=mix(s.col,uPale,bk.w*.8)*mix(.35,1.35,hxStreak(hf))*mix(.7,1.08,smoothstep(.3,.7,bk.y));
`;

defineActor('wkC', (stage) => {
  const d = decodeMesh(head), N = d.joints.head, HC = d.meta.HC.map((v, i) => N[i] + (v - N[i]) * HK), F = [...HC, d.meta.HD * HK], q = `((p-vec3(${HC.map((v) => v.toFixed(5))}))/${(d.meta.HD * HK).toFixed(5)})`;
  return makeWukong(stage, {
    head, headK: HK,
    skin: { color: 0xa8641f, pale: 0xe2ae66, skin: TAO, blush: ZHU, face: F, artDecl: DECL, artPre: PRE, artSkin: SKIN },
    eye: { iris: 0xe09a18, r: 0.64, pupil: 0.28, sclera: 0xe2cfb0 },
    lid: { color: 0xa8362a, line: 0x120504 },
    brow: { color: 0x2a0f06, tip: 0x6e3412, fray: 0, streak: 16, gloss: 0.5 },
    tuft: { color: 0x8a4c14, tip: 0xf2bc62, fray: 0, streak: 16 },
    headFur: [0.019, 600, { clump: 0.4, tip: 0xf0bc62, frag: `${DECL}`, comb: flow(q), colorGLSL: `c*=mix(.55,1.3,hxStreak(${q}));` }],
    tuftFur: [0.013, 600, { clump: 0.4, tip: 0xf0bc62, comb: 'vec3(0.,.5,-.8)' }],
    moods: {},
  });
});
