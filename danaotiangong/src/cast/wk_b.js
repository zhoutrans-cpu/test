// 悟空的脸·乙「金丝猴的王」。身体、披挂、本事都用 wukong.js 的；这里给头部网格、脸上的颜色、眼睛、鬃毛与神态。
// 脸色不靠顶点遮罩：头、眼睑、壳层毛、鬃毛都按静止姿态的位置（头心为原点、头高为 1）逐像素算同一套颜色，所以皮与毛之间没有边。
import * as THREE from 'three';
import { defineActor } from '../engine/registry.js';
import { mat } from '../engine/mat.js';
import { CH } from '../engine/actor.js';
import { INDEX } from '../lib/skeleton.js';
import { clamp, hash } from '../lib/util.js';
import { v3, qt, vsub, vadd, vnorm, qmul, qrot, qconj, qeul, D2R } from '../engine/ik.js';
import { STATE, stateU, furOn } from './kit.js';
import { decodeMesh } from '../lib/meshbin.js';
import { makeWukong } from './wukong.js';
import head from '../assets/mesh/wk_b.bin';

const HEAD_K = 1.15, C = (c) => ({ value: new THREE.Color(c) }), F = (x) => ({ value: x });
const PAL = { peach: 0xe4946c, rose: 0xb42a10, cream: 0xf0bd98, line: 0x140606, brow: 0x4a1c0a, furD: 0x8a4a14, furM: 0xb9741c, furL: 0xe0a444, furP: 0xf0c274 };

/** 位置 → 颜色。f：头心为原点、头高为 1 的坐标 */
const FACE_GLSL = /* glsl */`
uniform vec4 uFc; uniform vec3 uPeach, uRose, uCream, uInk, uBrowC, uFurD, uFurM, uFurL, uFurP;
vec3 wkF(vec3 p){ return (p-uFc.xyz)/uFc.w; }
/* 桃心：两瓣在眉上，当中一个美人尖，下面收到颏。负=脸里 */
float wkHeart(vec2 f){ float a=abs(f.x), l=length(vec2((a-.165)/.178,(f.y-.03)/.178))-1., w=length(vec2(a/.262,(f.y+.17)/.248))-1.; float h=max(.35-abs(l-w),0.)/.35; return min(l,w)-h*h*.0875; }
float wkG(vec2 f, float a, float b, float rx, float ry){ vec2 d=vec2((abs(f.x)-a)/rx,(f.y-b)/ry); return exp(-dot(d,d)); }
/* 脸皮：眼周与颧朱砂，额心、鼻梁、吻部浅桃，越靠脸边越往金里化 */
vec3 wkSkin(vec3 p, vec3 f){
  float n=vnoise(p*70.)-.5, n2=vnoise(p*210.)-.5;
  float red=1.0*wkG(f.xy,.205,.02,.2,.135)+.6*wkG(f.xy,.235,-.13,.14,.1)-.7*wkG(f.xy,0.,.02,.05,.19)+n*.1+n2*.04;
  vec3 c=mix(uPeach,uRose,clamp(red,0.,.9));
  c=mix(c,uCream,.62*clamp(wkG(f.xy,0.,-.245,.12,.062)+.7*wkG(f.xy,0.,-.37,.09,.05),0.,1.));
  c=mix(c,vec3(.72,.2,.15),.42*wkG(f.xy,0.,-.15,.045,.035)+.5*wkG(f.xy,.052,-.06,.022,.03));
  return c; }
/* 眉底的一笔淡墨：毛束下面垫着，远看眉才是整的 */
float wkBrow(vec3 f){ float t=(abs(f.x)-.062)/.25; float y=.1+.09*t-.035*t*t, w=.0245*pow(clamp(1.-t,0.,1.),.6)*min(1.,.3+t*3.4)+.002; return (1.-smoothstep(w*.35,w*1.1,abs(f.y-y)))*smoothstep(-.04,.06,t)*(1.-smoothstep(.85,1.02,t)); }
/* 眼线的小尾巴：从外眼角往上挑出去 */
float wkWing(vec3 f){ vec3 e=vec3(abs(f.x)-.182,f.y+.045,f.z-.2); float r=length(e)+1e-5, x=(e.x*.9976-e.z*.0698)/r, y=e.y/r; float t=(x-.68)/.26; return (1.-smoothstep(.3,1.,abs(y-(.33+t*.2))/(.055*(1.-clamp(t,0.,1.))+.004)))*smoothstep(0.,.2,t)*(1.-smoothstep(.9,1.,t))*step(.05,e.z); }
/* 毛色：脸边桃金，往外浅金，再往外赤金。h 0 根 1 梢 */
vec3 wkFur(vec3 p, vec3 f, float h){ float d=wkHeart(f.xy), g=smoothstep(-.02,.16,f.z); float near=(1.-smoothstep(.02,.46,d))*g; float v=vnoise(p*26.);
  vec3 c=mix(uFurM,uFurL,smoothstep(.15,1.,h)*.75+(v-.5)*.25); c=mix(uFurD,c,smoothstep(-.25,.5,h+(v-.5)*.3)); c=mix(c,mix(mix(uFurL,uPeach,.35),uFurP,.3+.7*h),near*.85); return mix(c,mix(uPeach,uFurP,.45),(1.-smoothstep(-.1,.17,d))*g*.85); }
`;
const HEAD_SURF = `vec3 f=wkF(p); float mx=abs(f.x)/.182, pk=smoothstep(.55,.72,mx)*(1.-smoothstep(1.,1.08,mx))*(1.-smoothstep(.003,.011,abs(f.y+.298-.04*pow(mx,2.2))))*step(.1,f.z); bk.x=mix(bk.x,.62,smoothstep(0.,.5,pk)); bk.y=mix(bk.y,.5,pk); { vec2 e=vec2(abs(f.x)-.182,f.y+.045); float ur=smoothstep(.24,.2,length(e))*smoothstep(-.02,-.08,e.y)*step(.05,f.z); bk.x=mix(bk.x,max(bk.x,.86),ur); bk.y=mix(bk.y,max(bk.y,.5),ur*.8); } /* 嘴角的浅窝：张大时这里的三角被拉得很长，颜色按位置算，不用顶点遮蔽 */  float d=wkHeart(f.xy), g=smoothstep(0.,.13,f.z), in0=smoothstep(.55,.9,bk.w);
  float fz=vnoise(vec3(f.x*60.,f.y*60.,f.z*18.))-.5; float fk=max(1.-g,smoothstep(-.06,.24,d+fz*.18))*(1.-in0);
  vec3 sk=wkSkin(p,f); float br=wkBrow(f); sk=mix(sk,uBrowC,br*.22); sk=mix(sk,uInk,wkWing(f)*.95);
  sk*=mix(vec3(.5,.24,.2),vec3(1.),smoothstep(.1,.9,bk.x))*mix(.84,1.07,smoothstep(.3,.65,bk.y)); sk=mix(sk,vec3(.12,.016,.016),pk*.92); sk=mix(sk,vec3(.17,.018,.022)*(.35+.65*bk.x),in0);
  float st=fbm2(p.xz*300.+p.y*60.)*lod(150.); vec3 fc=wkFur(p,f,.12)*(.6+.7*st);
  s.col=mix(sk,fc,fk); float wet=wkG(f.xy,0.,-.16,.04,.03)*step(.3,f.z); s.rough=mix(mix(.47,.3,wet),.92,fk); s.sss=mix(sk*vec3(.62,.2,.14)+vec3(.05,.004,.0),fc*vec3(.4,.24,.1),fk)*(1.-in0);
  s.h=st*.0012*fk+(vnoise(p*850.)*.00007+vnoise(p*330.)*.00006)*(1.-fk)*(1.-in0); s.rim=mix(.55,.5,fk)*(1.-in0); bodyState(s,p,wp,n,bk,fk*.5);`;
const LID_SURF = `vec3 f=wkF(p); float up=uUp; if(up<.5){ vec2 e=vec2(abs(f.x)-.182,f.y+.045); e*=.17/max(length(e),.02); e.y=min(e.y,-.06); f.xy=mix(f.xy,vec2(sign(f.x)*(.182+e.x),-.045+e.y),.85); } vec3 c=wkSkin(p,f); float w=mix(.03,.085,smoothstep(-.6,.55,uv.x))*mix(.55,1.,up); float ln=(1.-smoothstep(w*.75,w*1.15,uv.y))*mix(smoothstep(.15,.6,uv.x)*.85,1.,up);
  c=mix(c,mix(uRose*1.25,uPeach*vec3(1.02,.82,.78),up),mix(.16,.22,up)); c=mix(c,uRose*1.1,.28*up)*(.96+.08*vnoise(p*160.)); c*=mix(1.,.72,up*smoothstep(.08,.3,uv.y)*(1.-smoothstep(.3,.75,uv.y))); c=mix(c,vec3(.75,.25,.2),(1.-up)*(1.-smoothstep(.0,.05,uv.y))*.5); s.col=mix(c,uInk,ln);
  s.rough=mix(.42,.35,ln); s.sss=c*vec3(.5,.16,.11)*(1.-ln); s.rim=.5; bodyState(s,p,wp,n,bk,0.);`;
/** 眼：琥珀虹膜占满眼裂，深色外圈，向心纹理，下半圈透亮；瞳仁大。uEye/uCore 点亮时只亮虹膜，瞳仁始终深 */
const EYE_SURF = `uv.x-=sign(p.x)*.06; float r=length(uv), a=atan(uv.y,uv.x+1e-5), aa=fwidth(r)+.01, k=r/uIr; vec2 dr=vec2(cos(a),sin(a));
  float fib=vnoise(vec3(dr*6.,k*1.1))*.45+vnoise(vec3(dr*17.,k*1.8))*.35+vnoise(vec3(dr*42.,k*2.6))*.2*lod(220.);
  vec3 hot=vec3(1.,.2,.045), ic=mix(uIris,hot,uCore*smoothstep(1.15,.25,k-uCore*.8)); vec3 dk=ic*vec3(.42,.3,.2), lt=mix(ic*vec3(1.5,1.6,1.9)+vec3(.05,.03,0.),hot*1.3,uCore*.8);
  vec3 ir=mix(lt,ic,smoothstep(.42,.72,k)); ir=mix(ir,dk,smoothstep(.62,.95,k)*.8); ir*=.5+1.05*smoothstep(.2,.8,fib); float low=smoothstep(.25,-.75,uv.y/uIr); ir*=.62+1.25*low;
  ir*=1.-.93*smoothstep(.83,.985,k); float pu=smoothstep(uPu-aa,uPu+aa+.015,r); ir=mix(vec3(.006,.003,.002),ir,pu);
  float inI=1.-smoothstep(uIr-aa*1.2,uIr+aa*1.2,r); vec3 sc=uScl*mix(vec3(1.),uSclR,smoothstep(.62,.95,r)); sc=mix(sc,vec3(.34,.06,.045),smoothstep(-.55,-.72,uv.x*sign(p.x))); s.col=mix(sc,ir,inI); float sh=mix(.3,1.,smoothstep(.5,.12,uv.y)); s.col*=sh*mix(.55,1.,bk.x); s.rough=.32;
  s.emit+=s.col*mix(.02,.16,inI); s.emit+=(ic*uEye*(.2+1.2*fib)*(.35+.9*low)*inI*pu*(1.-.8*smoothstep(.8,1.,k))+ic*uEye*exp(-max(k-1.,0.)*9.)*.1*(1.-inI))*sh;
  vec3 nv=normalize((viewMatrix*vec4(n,0.)).xyz); float s1=smoothstep(.9895,.992,dot(nv,normalize(vec3(-.21,.25,.93)))), s2=smoothstep(.9965,.998,dot(nv,normalize(vec3(.17,.29,.94)))); s.emit+=uSpark*vec3(1.,.96,.9)*(1.9*s1+1.2*s2);`;
/** 鬃与眉的毛片：切向写在 bk.zw（八面体编码），法线来自整束火苗，所以整团毛一起受光，不是一根根稻草 */
const HAIR_V = `varying vec3 vHt;
#ifdef USE_SKINNING
mat4 getBoneMatrix( const in float i );
#endif
`;
const HAIR_VERT = `vec2 oq=bk.zw*2.-1.; vec3 ht=vec3(oq,1.-abs(oq.x)-abs(oq.y)); if(ht.z<0.) ht.xy=(1.-abs(ht.yx))*vec2(ht.x<0.?-1.:1.,ht.y<0.?-1.:1.); ht=normalize(ht+1e-5);
  float v=uv.y, wk=uWind.w*uSway*v*v; vec3 q=wp0*7.+vec3(uTime*1.6,uTime*.4,uTime*1.1); float g0=vnoise(wp0*2.2+vec3(uTime*.9,0.,uTime*.5))-.35; p+=wk*(vec3(vnoise(q)-.5,vnoise(q+13.)-.5,vnoise(q+29.)-.5)*.012+vec3(uWind.x,.25,uWind.z)*g0*.012);
#ifdef USE_SKINNING
  { mat4 fb=getBoneMatrix(skinIndex.x)*skinWeight.x+getBoneMatrix(skinIndex.y)*skinWeight.y; ht=mat3(fb)*ht; }
#endif
  vHt=toWorldN(ht);`;
const HAIR_SURF = `float q=fract(uv.x), id0=floor(uv.x), v=uv.y, ed=min(q,1.-q), fw=1.-smoothstep(.1,.45,fwidth(uv.x));
  float sd=vnoise2(vec2(uv.x*9.,v*1.2+id0*7.))*.7+vnoise2(vec2(uv.x*23.+3.,v*1.6))*.3; if(sd<smoothstep(.35,1.,v)*uFray*fw+(1.-smoothstep(0.,.14,ed))*v*.4*fw) discard;
  vec3 f=wkF(p); float rv=bk.y; vec3 c=uOwn>.5?mix(uBrowC,uBrowT,smoothstep(.35,1.,v)*.8*smoothstep(.12,.32,abs(f.x))):wkFur(p,f,v*1.05); c*=.8+.4*rv; c=mix(c,c*vec3(1.08,.94,.8),step(.7,rv)*.6);
  float st=vnoise2(vec2(uv.x*17.,v*2.)); c*=mix(1.,.72+.5*st,.7*fw); c*=mix(.52,1.,bk.x);
  vec3 T=normalize(vHt+1e-5), V=normalize(cameraPosition-wp), H=normalize(V+uKeyDir+1e-4); float tl=dot(T,uKeyDir), th=dot(T,H)+(st-.5)*.22; c*=.72+.42*sqrt(max(0.,1.-tl*tl)); c+=uGloss*(c+.04)*pow(max(0.,1.-th*th),26.)*smoothstep(.05,.45,v)*(1.-.5*v);
  s.col=c; s.rough=.72; s.ao=mix(.45,1.,bk.x); s.sss=c*vec3(1.1,.8,.5)*smoothstep(.1,.8,v); s.rim=.5*bk.x; bk=vec4(bk.x,.5,0.,0.); bodyState(s,p,wp,n,bk,v);`;

function patch(def, { o, body }) {
  const N = def.joints.head, { HC, HD } = def.meta, k = HEAD_K, U0 = body.userData.u, st = {}; for (const a of Object.keys(stateU())) st[a] = U0[a]; // 状态量与身体共用一份
  const face = { uFc: { value: new THREE.Vector4(N[0] + (HC[0] - N[0]) * k, N[1] + (HC[1] - N[1]) * k, N[2] + (HC[2] - N[2]) * k, HD * k) }, uPeach: C(PAL.peach), uRose: C(PAL.rose), uCream: C(PAL.cream), uInk: C(PAL.line), uBrowC: C(PAL.brow), uFurD: C(PAL.furD), uFurM: C(PAL.furM), uFurL: C(PAL.furL), uFurP: C(PAL.furP) };
  const M = def.mats, decl = STATE + FACE_GLSL;
  M.head = mat({ color: o.color, roughness: 0.6, bake: true, sss: 0x5a1c10, uniforms: { ...st, ...face, uFace: U0.uFace }, decl, surf: HEAD_SURF });
  const lid = (up) => mat({ color: PAL.peach, roughness: 0.45, bake: true, sss: 0x501408, uniforms: { ...st, ...face, uUp: F(up) }, decl: decl + 'uniform float uUp;', surf: LID_SURF }); M.lidUL = M.lidUR = lid(1); M.lidDL = M.lidDR = lid(0);
  const eye = mat({ color: 0xffffff, roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.05, bake: true, rim: 0.1, uniforms: { uIris: C(0xd88a14), uScl: C(0xd6b896), uSclR: { value: new THREE.Color(0.8, 0.42, 0.32) }, uIr: F(0.73), uPu: F(0.34), uEye: F(0), uCore: F(0), uSpark: F(1) }, decl: 'uniform vec3 uIris, uScl, uSclR; uniform float uIr, uPu, uEye, uCore, uSpark;', surf: EYE_SURF }); M.eyeL = M.eyeR = eye;
  const hair = (own, fray, gloss, sway) => mat({ color: 0xffffff, roughness: 0.7, side: THREE.DoubleSide, bake: true, sss: 0x4a2408, uniforms: { ...st, ...face, uOwn: F(own), uFray: F(fray), uGloss: F(gloss), uSway: F(sway), uBrowT: C(0xa8601c) }, vdecl: HAIR_V + 'uniform float uSway;', vert: HAIR_VERT, decl: decl + 'uniform float uOwn, uFray, uGloss; uniform vec3 uBrowT; varying vec3 vHt;', surf: HAIR_SURF });
  // 齿与舌：口腔里遮蔽很重，留一点底光，笑起来牙才是亮的
  const oral = (c, k) => mat({ color: c, roughness: 0.28, bake: true, sss: 0x401008, uniforms: { uFlo: F(k) }, decl: 'uniform float uFlo;', surf: 's.col*=mix(uFlo,1.,smoothstep(0.,.7,bk.x)); bk.x=max(bk.x,uFlo); s.ao=1.; s.rim=0.; s.emit+=s.col*uFlo*.3;' }); M.teethU = M.teethD = oral(0xfaeed6, 0.8); M.tongue = oral(0xc04a44, 0.55);
  M.lockM = M.tuft = hair(0, 0.75, 1.5, 1); M.browL = M.browR = hair(1, 0.4, 0.8, 0.1);
  // 壳层毛：与脸同一套颜色；越靠脸越短，贴着脸边化成绒
  Object.assign(def.geos.f_head.material.userData.u, face);
  // 头顶那撮的芯：单独一层壳毛，戴冠时跟着 tuft 一起收
  def.geos.f_tuft = furOn(decodeMesh(head).geos.p_tuft, body, { ...FUR, length: 0.022, density: 640, comb: 'vec3(p.x*4.,.9,-.55)' }); Object.assign(def.geos.f_tuft.material.userData.u, face);
  def.parts = { ...def.parts, lockM: { cast: false }, tuft: { cast: false }, browL: { cast: false }, browR: { cast: false } };
}
const f2 = (x) => x.toFixed(4), CY = 1.3558 + 0.02; // 毛流的分界高度（放大之后的头心附近）
const FUR = { frag: FACE_GLSL, colorGLSL: 'c=wkFur(p,wkF(p),h)*(.86+.28*t.g);', faceGLSL: '{ vec3 ff=wkF(p); float nr=(1.-smoothstep(.0,.5,wkHeart(ff.xy)))*smoothstep(-.02,.14,ff.z); s.ao=mix(s.ao,max(s.ao,.92),nr); s.col=mix(s.col,max(s.col,wkFur(p,ff,.55)*.95),nr*.8); s.a*=mix(1.,smoothstep(-.07,.13,wkHeart(ff.xy)+(t.g-.5)*.2-h*.09),smoothstep(.02,.12,ff.z)); if(s.a<.05) discard; } s.sss=s.col*vec3(1.,.7,.42)*h; s.rim*=.6;', comb: `vec3(p.x*7.*(1.-.6*smoothstep(.12,.2,abs(p.x))),mix(-.6,.6,smoothstep(${f2(CY - 0.08)},${f2(CY + 0.05)},p.y))+.9*smoothstep(.11,.19,abs(p.x)),-.8)`, tip: 0xe8b050, clump: 0.5, lean: 0.75, rim: 1.0, dark: 0.45, wind: 1 };

/** 神态。这张脸的眉、睑、颧、唇幅度都比通用脸大，见下面的 faceUp */
const MOODS = {
  平静: { smile: 0.36, brow: 0.1 },
  得意: { smile: 1.05, lid: 0.16, squint: 0.55, brow: 0.45, L: { brow: 0.6, smile: 0.25 } },
  坏笑: { smile: 0.35, squint: 0.45, brow: -0.7, lid: 0.22, R: { smile: -0.35, brow: -0.2 }, L: { smile: 0.95, brow: 1.5, lid: -0.12 } },
  大笑: { smile: 1.25, open: 0.95, squint: 1, brow: 0.75 },
  憋笑: { smile: 0.55, squint: 0.75, brow: 1.1, browIn: 0.55, pucker: 0.75, mouthY: 0.5, open: -0.04, L: { smile: 0.3 }, R: { smile: 0.2 } },
  愣: { brow: 0.75, wide: 0.95, open: 0.34, smile: -0.95, pucker: 0.25 },
  疑惑: { brow: 0.1, browIn: 0.3, smile: -0.55, pucker: 0.2, L: { brow: 1.5, lid: -0.12 }, R: { brow: -1.0, lid: 0.2 } },
  馋: { brow: 0.8, wide: 0.6, smile: 0.85, open: 0.34 },
  心疼: { brow: 1.35, browIn: 1.0, lid: 0.12, smile: -0.4, open: 0.03, L: { smile: 0.2 }, R: { smile: 0.05 } },
  强笑: { brow: 1.1, browIn: 0.95, smile: 0.95, lid: 0.04, open: 0.2 },
  怒: { brow: -1.45, browIn: 0.9, squint: 0.5, smile: -1.25, open: 0.04, pucker: 0.15 },
  困: { lid: 0.54, brow: 0.55, browIn: 0.3, smile: -0.7, open: 0.08 },
  睡: { lid: 1, brow: 0.25, smile: 0.4, blink: false },
};

defineActor('wkB', (stage) => {
  const w = makeWukong(stage, { head, headK: HEAD_K, skin: {}, headFur: [0.026, 640, FUR], moods: MOODS, face: { lidClose: 50, lidCloseD: 13, brow: 15, jaw: 26 }, patch });
  const T1 = v3(), T2 = v3(), Q1 = qt(), Q2 = qt(), Q3 = qt(), I = INDEX, YAW = 4;
  /** 五官。与通用版同样的入参，改了三处：眼睑绕眼眶自己的轴转；眼珠转得小一点，虹膜不会躲进眼角；嘴角往颊里收、带着上唇提起来 */
  w.faceUp = function (eg, ek, T, sd) {
    const S = this.S, P = this.pos, Q = this.rot, h = I.head, hd = this.hd, e = CH.expr, fc = this.def.face, bk = this.life.blink, [brow, browIn, lid, sq, wide, smile, open, puck, my] = S.subarray(e, e + 9);
    const move = (b, x, y, z, rx, ry, rz) => { vsub(T1, this.rest[I[b]], this.rest[h]); T1[0] += x * hd; T1[1] += y * hd; T1[2] += z * hd; qrot(T1, Q[h], T1); vadd(P[I[b]], P[h], T1); qeul(Q1, rx, ry, -rz); qmul(Q[I[b]], Q[h], Q1); };
    let bl = 0; if (bk) { const per = 3.3, x = T / per + sd, i = Math.floor(x), q = (x - i) * per - 0.75 - hash(i + sd) * 2.1, one = (d) => (d < 0 ? 0 : d < 0.06 ? d / 0.06 : d < 0.1 ? 1 : Math.max(0, 1 - (d - 0.1) / 0.14)); bl = one(q); if (hash(i * 3.7 + sd) > 0.8) bl = Math.max(bl, one(q - 0.3)); } bl = Math.max(bl, this.shut);
    let ey = 0, ep = 0; if (ek > 0) { qrot(T2, qconj(Q1, Q[h]), eg); vnorm(T2, T2); ey = clamp((Math.atan2(T2[0], T2[2]) / D2R) * 0.8, -19, 19) * ek; ep = clamp((-Math.asin(clamp(T2[1], -1, 1)) / D2R) * 0.8, -14, 16) * ek; }
    const j = Math.floor(T * 1.7 + sd * 3), jy = (hash(j + sd) - 0.5) * 1.8 * bk, jp = (hash(j + sd + 9) - 0.5) * 1.2 * bk; if (this.eyeAdd) { ep += this.eyeAdd[0]; ey += this.eyeAdd[1]; }
    const close = clamp(Math.max(lid, bl) + sq * 0.24 * (1 - 0.45 * clamp(smile))), up = Math.max(0, smile), dn = Math.min(0, smile);
    for (const s of 'LR') {
      const m = s === 'L' ? 1 : -1, wr = Math.max(0, brow) * Math.max(0, browIn);
      move('brow' + s, -browIn * 0.018 * m, (brow < 0 ? brow * 0.034 : brow * 0.026) + wide * 0.03 - sq * 0.012, 0, 0, 0, m * -(brow * fc.brow + wr * 7));
      move('eye' + s, 0, 0, 0, ep + jp, ey + jy, 0);
      // 眼睑：先转到眼眶的朝向，再开合，再转回来
      const lidR = (b, a, r) => { move(b + s, 0, 0, 0, 0, 0, r); qeul(Q1, 0, m * YAW, 0); qeul(Q2, a, 0, 0); qmul(Q3, Q1, Q2); qconj(Q1, Q1); qmul(Q3, Q3, Q1); qmul(Q2, Q[I[b + s]], Q3); const o = Q[I[b + s]]; for (let i = 0; i < 4; i++) o[i] = Q2[i]; };
      lidR('lidU', close * fc.lidClose - wide * 11 + ep * 0.32 * (1 - close), m * (-Math.min(0, brow) * 7 - wr * 5 * (1 - close))); lidR('lidD', -(close * fc.lidCloseD + sq * (14 + 3 * clamp(smile)) + up * 4 - wide * 3 - ep * 0.25), 0);
      move('mouth' + s, m * (up * 0.036 + dn * 0.016 - puck * 0.085), up * 0.062 + dn * 0.15 + my * 0.03 + open * (up * 0.03 - 0.012), puck * 0.022 + up * 0.014, 0, 0, m * smile * 9);
    }
    move('jaw', 0, 0, 0, open * fc.jaw - 1.5 * up * clamp(1 - open / 0.12), 0, 0);
  };
  w.reset(); return w;
});
