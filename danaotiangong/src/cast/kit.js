// 角色材质库：全片角色出自同一只手。每个函数 = 一个着色程序，颜色与花样都走 uniform，请尽量复用，别各写各的（全片着色程序总数有上限）。
//
// 几何的烘焙遮罩 bk = (x 遮蔽, y 曲率 .5 平 >.5 凸, z = m1, w = m2)。各材质对 m1/m2 的约定：
//   bodyMat  生物   m1 毛区(1 长毛 0 裸皮)            m2 毛区里=浅色毛，裸皮上=红润，≥.9=口腔内壁
//   skinMat  人皮   m1 画上去的须眉/发根(uHair 色)     m2 红润/唇色，≥.9=口腔内壁
//   clothMat 衣料   m1 镶边(uB 底 + 泥金回纹)          m2 第二色(里子、内襟，uC)
//   metalMat 甲金   m1 泥金镶边(uB)                    m2 珐琅/皮革等嵌色(uC)
//   hairMat  须发   需要 uv（v 沿长度，0 根 1 梢）；没有 uv 时按位置出丝
//
// 全身状态（所有材质都认，导演用 w.u('uCrack', .5) 一句话全身生效；0 时不花钱）：
//   uChest 0..1 怀里那颗桃透出的白金光（uChestP 桃的位置，静止姿态坐标）  uCrack 0..1 石心裂纹的橘红光
//   uDust 0..1 石粉   uFrost 0..1 落霜   uSoot 0..1 烟熏   uCheek 0..1 腮帮子透光（uCheekP 位置，uCheekC 颜色）
import * as THREE from 'three';
import { mat } from '../engine/mat.js';
import { fur } from '../engine/fur.js';

const C = (c) => ({ value: c?.isColor ? c : new THREE.Color(c) }), F = (x) => ({ value: x }), V = (...a) => ({ value: a.length === 2 ? new THREE.Vector2(...a) : a.length === 3 ? new THREE.Vector3(...a) : new THREE.Vector4(...a) });
/** 家里那盏灯的颜色。全片只有它和悟空这块石头能用 */
export const HOME = 0xff7a3c;

export const STATE = /* glsl */`
uniform float uChest, uCrack, uDust, uFrost, uSoot, uCheek; uniform vec3 uChestP, uCheekP, uCheekC;
/* 裂纹：x 线 y 晕。从心口往外蔓延，断断续续，粗细不匀 */
vec2 crackLine(vec3 p){
  vec3 q=p*8.5+(vec3(vnoise(p*21.),vnoise(p*21.+9.),vnoise(p*21.+21.))-.5)*1.25+(vec3(vnoise(p*74.),vnoise(p*74.+5.),vnoise(p*74.+11.))-.5)*.3;
  vec3 w=worley(q); float e=w.y-w.x, n=vnoise(p*6.+3.), br=smoothstep(.3,.62,vnoise(p*14.+40.));
  float zone=smoothstep(0.,.3,uCrack*1.55-length(p-uChestP)*1.15+(n-.5)*.6); float wd=.012+.034*n*br;
  return vec2((1.-smoothstep(wd*.25,wd,e))*mix(.25,1.,br),exp(-e*12.)*mix(.35,1.,br))*zone; }
/* fur: 0 裸面 … 1 毛梢 */
void bodyState(inout Surf s, vec3 p, vec3 wp, vec3 n, vec4 bk, float fur){
  if(uDust>0.){ float d=smoothstep(1.02-uDust*1.05,1.25-uDust*1.05,vnoise(p*38.)*.45+vnoise(p*9.)*.35+max(n.y,0.)*.35); s.col=mix(s.col,vec3(.42,.4,.37)*(.75+.4*vnoise(p*160.)),d*.92); s.rough=mix(s.rough,.98,d); s.sss*=1.-d*.8; }
  if(uSoot>0.){ float d=smoothstep(1.-uSoot*.8,1.3-uSoot*.8,vnoise(p*14.+7.)*.6+vnoise(p*47.)*.35+.15); s.col*=mix(1.,.16,d); }
  if(uFrost>0.){ float d=smoothstep(.95-uFrost*.9,1.2-uFrost*.75,max(n.y,0.)*.75+vnoise(p*30.)*.35+vnoise(p*120.)*.2); s.col=mix(s.col,vec3(.72,.8,.9),d*.9); s.rough=mix(s.rough,.7,d); s.emit+=vec3(.03,.045,.06)*d*step(.93,vnoise(p*520.))*6.*lod(260.); }
  if(uChest>0.){ vec3 q=p-uChestP; float d2=dot(q,q); s.emit+=vec3(1.,.9,.7)*uChest*smoothstep(-.24,-.1,q.z)*(exp(-d2*230.)*2.2+exp(-d2*36.)*.34)*(.35+.65*s.col/(max(max(s.col.r,s.col.g),max(s.col.b,.04)))); }
  if(uCheek>0.){ vec3 q=p-uCheekP; float d2=dot(q,q); s.emit+=uCheekC*uCheek*(exp(-d2*1500.)*1.6+exp(-d2*260.)*.35); }
  if(uCrack>0.){ vec2 k=crackLine(p); vec3 hc=vec3(1.,.195,.045); s.emit+=hc*uCrack*(k.x*5.*(1.-fur*.45)+k.y*(.5+fur*.35)); }
}
`;
export const stateU = (o = {}) => ({ uChest: F(0), uCrack: F(0), uDust: F(0), uFrost: F(0), uSoot: F(0), uCheek: F(0), uChestP: V(...(o.chestP || [0, 1, 0.1])), uCheekP: V(...(o.cheekP || [0.05, 1.2, 0.1])), uCheekC: C(o.cheekC ?? 0xffffff) });

/* 猴脸的桃心形裸皮边界（头部坐标，1 = 头高），逐像素算，边缘不受网格疏密影响 */
export const HEART = `
float heartMask(vec3 f){ float ax=abs(f.x), a=length(vec2((ax-.155)/.19,(f.y-.06)/.17))-1., b=length(vec2(ax/.27,(f.y+.17)/.255))-1.; float h=max(.35-abs(a-b),0.)/.35; float d=min(a,b)-h*h*.35*.25; d+=(vnoise(f*26.)-.5)*.09; return 1.-(1.-smoothstep(-.12,.1,d))*smoothstep(.1,.2,f.z); }`;
// —————————————————————————————————————————— 皮、毛、眼
/** 猴子一类：毛与裸皮在同一张皮上。color 毛色，pale 浅毛，skin 裸皮，blush 红润处，rough */
export const bodyMat = (o = {}) => mat({
  color: o.color ?? 0xb5692c, roughness: 0.8, bake: true, sss: 0x5a1c10, rim: o.rim ?? 1,
  uniforms: { uSkin: C(o.skin ?? 0xe2a488), uPale: C(o.pale ?? 0xe9c48e), uBlush: C(o.blush ?? 0xb8453a), uGrey: F(0), uAge: F(0), uFace: V(...(o.face || [0, 1, 0, 1])), uHeart: F(o.heart ? 1 : 0), ...stateU(o) }, decl: `${o.artDecl || ''}uniform vec3 uSkin, uPale, uBlush; uniform float uGrey, uAge; uniform vec4 uFace; uniform float uHeart;${STATE}${HEART}
/* 老态：抬头纹、鱼尾纹、眼袋、法令纹，按头部坐标（uFace: 头心与头高）直接刻在裸皮上。uAge 0 时不花钱 */
float aged(vec3 p){ vec3 f=(p-uFace.xyz)/uFace.w; f.xy+=(vec2(vnoise(f*22.),vnoise(f*22.+7.))-.5)*.022; float ax=abs(f.x), fr=smoothstep(.05,.16,f.z);
  float b=sin((f.y+.045*cos(ax*9.))*118.); float w=smoothstep(.45,1.,b)*smoothstep(.09,.13,f.y)*(1.-smoothstep(.24,.3,ax));
  vec2 e=vec2(ax-.178,f.y+.005); float r=length(e); w=max(w,smoothstep(.5,1.,sin(r*150.))*smoothstep(.17,.185,r)*(1.-smoothstep(.235,.27,r))*(1.-smoothstep(-.09,0.,e.y)));
  vec2 c=vec2(ax-.24,f.y+.02); w=max(w,smoothstep(.55,1.,sin(atan(c.y,c.x+1e-4)*17.))*smoothstep(.09,.12,length(c))*(1.-smoothstep(.15,.24,length(c)))*step(0.,c.x));
  float nl=abs(ax-(.075+.42*(-.09-f.y)-.25*(f.y+.09)*(f.y+.09))); w=max(w,(1.-smoothstep(.004,.02,nl))*smoothstep(-.33,-.27,f.y)*(1.-smoothstep(-.12,-.08,f.y)));
  w=max(w,.5*smoothstep(.6,1.,sin(ax*210.))*(1.-smoothstep(.1,.15,ax))*smoothstep(-.28,-.26,f.y)*(1.-smoothstep(-.24,-.2,f.y))); return w*fr*uAge; }`,
  surf: `${o.artPre || ''}if(uHeart>0.) bk.z=min(bk.z,heartMask((p-uFace.xyz)/uFace.w)); float fk=smoothstep(.25,.75,bk.z+(vnoise(p*vec3(420.,160.,420.))-.5)*.5);
    float st=fbm2(p.xz*300.+p.y*60.)*lod(150.); vec3 fc=mix(s.col,uPale,bk.w*.8); fc=mix(fc,vec3(dot(fc,vec3(.3,.5,.2)))*vec3(1.5,1.52,1.56)+.12,uGrey); fc*=(.62+.7*st)*mix(.6,1.1,smoothstep(.3,.7,bk.y));
    vec3 sk=uSkin*(.9+.18*vnoise(p*90.)); sk=mix(sk,uBlush,bk.w*.75*(1.-smoothstep(.85,.95,bk.w))); sk=mix(sk,vec3(.3,.04,.04),smoothstep(.85,.95,bk.w)); sk*=mix(vec3(.55,.32,.28),vec3(1.),smoothstep(.2,.95,bk.x))*mix(.82,1.08,smoothstep(.3,.65,bk.y));
    float wr=0.; if(uAge>0.){ wr=aged(p)*(1.-fk); sk=mix(sk,vec3(dot(sk,vec3(.34,.5,.16)))*vec3(1.12,.98,.88),uAge*.35)*(1.-.3*wr); sk*=1.-uAge*.16*smoothstep(.62,.8,vnoise(p*260.)); }
    ${o.artSkin || ''}s.col=mix(sk,fc,fk); s.rough=mix(.46,.9,fk); s.sss=mix(uSkin*vec3(.5,.18,.12),fc*vec3(.35,.2,.1),fk); s.h=st*.0012*fk+vnoise(p*900.)*.00006*(1.-fk)-wr*.0008; s.rim=mix(.6,.55,fk);
    bodyState(s,p,wp,n,bk,fk*.5);`,
});
/** 给 bodyMat 的几何长毛（壳层）。颜色随 bodyMat；mask 默认用 m1。gm = 对应的 bodyMat，状态量共用同一份 uniform */
export const furOn = (geo, gm, o = {}) => {
  const u = gm.userData.u, share = {}; for (const k of ['uPale', 'uGrey', 'uChest', 'uCrack', 'uDust', 'uFrost', 'uSoot', 'uCheek', 'uChestP', 'uCheekP', 'uCheekC']) if (u[k]) share[k] = u[k];
  return fur(geo, { color: gm.color.getHex(), tip: o.tip ?? 0xf0c078, length: 0.018, ...o, uniforms: { ...share, ...o.uniforms }, decl: `uniform vec3 uPale; uniform float uGrey;${o.decl || ''}`, frag: STATE + (o.frag || ''),
    colorGLSL: `c=mix(c,uPale*(.8+.4*h),bk.w*.8); c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*vec3(1.5,1.52,1.56)+.1,uGrey); ${o.colorGLSL || ''}`, stateGLSL: 'bodyState(s,p,wp,normalize(vFn),bk,h);' + (o.faceGLSL || '') });
};
/** 人的皮肤。color 肤色，lip 唇与红润，hair 画眉须的颜色，age 0..1 皱纹加深 */
export const skinMat = (o = {}) => mat({
  color: o.color ?? 0xe8b896, roughness: 0.5, bake: true, sss: o.sss ?? 0x8a2c18, rim: o.rim ?? 0.8, uniforms: { uHair: C(o.hair ?? 0x1a1412), uBlush: C(o.lip ?? 0xb84a3e), uAge: F(o.age ?? 0), ...stateU(o), ...o.uniforms }, decl: `uniform vec3 uHair, uBlush; uniform float uAge;${STATE}`, ...(o.vert ? { vert: o.vert, vdecl: o.vdecl } : {}),
  surf: `vec3 sk=s.col*(.93+.12*vnoise(p*70.)); sk=mix(sk,uBlush,bk.w*.7*(1.-smoothstep(.85,.95,bk.w))); sk=mix(sk,vec3(.26,.035,.035),smoothstep(.85,.95,bk.w));
    sk*=mix(vec3(.6,.36,.3),vec3(1.),smoothstep(.15,.9,bk.x))*mix(mix(.88,.62,uAge),1.06,smoothstep(.28,.62,bk.y));
    float hr=smoothstep(.3,.7,bk.z+(vnoise(p*vec3(900.,260.,900.))-.5)*.5); s.col=mix(sk,uHair*(.7+.6*vnoise(p*vec3(700.,90.,700.))),hr);
    s.rough=mix(.42+.12*vnoise(p*300.),.7,hr); s.h=vnoise(p*1100.)*.00005*(1.-hr)+hr*vnoise(p*vec3(900.,150.,900.))*.0004; s.sss*=1.-hr;
    bodyState(s,p,wp,n,bk,0.);`,
});
/**
 * 眼睛。几何 uv = 眼球正前方为原点、眼球半径为 1 的投影坐标（用 xiaohou 的 eyeUv）。
 * iris 虹膜色，r 虹膜半径，pupil 瞳孔半径，sclera 眼白。导演可调：uEye 0..1 发光（虹膜亮、瞳仁始终是深的，再亮也看得出他在看哪儿），uCore 0..1 从虹膜色烧成橘红（火眼金睛），uPu 瞳孔大小
 */
export const eyeMat = (o = {}) => mat({
  color: 0xffffff, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.03, bake: true, rim: 0.15,
  uniforms: { uIris: C(o.iris ?? 0x8a4a14), uScl: C(o.sclera ?? 0xe6d9cc), uSclR: { value: new THREE.Color(...(o.scleraRim || [1, 0.72, 0.62])) }, uIr: F(o.r ?? 0.68), uPu: F(o.pupil ?? 0.36), uEye: F(0), uCore: F(0), uSpark: F(o.spark ?? 1) }, decl: 'uniform vec3 uIris, uScl, uSclR; uniform float uIr, uPu, uEye, uCore, uSpark;',
  surf: `float r=length(uv), a=atan(uv.y,uv.x+1e-5), aa=fwidth(r)+.012; float k=r/uIr;
    float fib=vnoise(vec3(cos(a)*9.,sin(a)*9.,k*1.6))*.6+vnoise(vec3(cos(a)*22.,sin(a)*22.,k*2.5))*.4;
    vec3 ic=mix(uIris,vec3(1.,.2,.045),uCore*smoothstep(1.1,.2,k-uCore*.7)); vec3 ir=ic*(.45+1.1*fib*smoothstep(.35,.8,k)); ir=mix(ir,ic*vec3(2.6,2.2,1.4),smoothstep(.55,-.75,uv.y/uIr)*.55*smoothstep(.4,.75,k)*(1.-smoothstep(.8,1.,k)));
    ir*=1.-.85*smoothstep(.74,1.,k)*(1.-uEye*.6); float pu=smoothstep(uPu-aa,uPu+aa,r); ir=mix(mix(vec3(.004),ic*1.5,uEye*.08),ir,pu);
    vec3 sc=uScl*mix(vec3(1.),uSclR,smoothstep(.75,1.,r)); float inI=1.-smoothstep(uIr-aa*1.4,uIr+aa*1.4,r);
    s.col=mix(sc,ir,inI); s.col*=mix(.35,1.,smoothstep(1.02,.35,uv.y))*mix(.5,1.,bk.x); s.rough=.3;
    s.emit+=ic*uEye*(inI*(1.1+2.8*fib)*mix(.06,1.,pu)+exp(-max(k-1.,0.)*9.)*.24*(1.-inI));
    vec3 nv=normalize((viewMatrix*vec4(n,0.)).xyz); s.emit+=uSpark*vec3(1.,.95,.88)*(3.2*smoothstep(.9925,.9965,dot(nv,normalize(vec3(-.24,.36,.9))))+.3*smoothstep(.988,.996,dot(nv,normalize(vec3(.3,-.26,.91)))));${o.art || ''}`,
});
/** 眼睑：m1 = 睑缘的深色线（睫毛线）。color 与周围皮肤一致 */
export const lidMat = (o = {}) => mat({ color: o.color ?? 0xdc9a80, roughness: 0.45, bake: true, sss: o.sss ?? 0x501408, uniforms: { uHair: C(o.line ?? 0x0c0504), ...stateU(o) }, decl: `uniform vec3 uHair;${STATE}`, surf: 's.col*=.94+.1*vnoise(p*160.); s.col=mix(s.col,uHair,bk.z*.85); ' + (o.lidArt || '') + 'bodyState(s,p,wp,n,bk,0.);' });
/** 舌、牙、口腔 */
export const mouthMat = (c = 0xa03a34) => mat({ color: c, roughness: 0.3, bake: true, sss: 0x401008, surf: 's.col*=mix(.15,1.,bk.x);' });

// —————————————————————————————————————————— 衣料
export const PAT = { none: 0, tuan: 1, yun: 2, hui: 3, wave: 4, gui: 5, star: 6 };
/**
 * 绸、缎、布。color 底色，trim 镶边色(m1)，lining 第二色(m2)，gold 泥金线颜色；pat 花样 PAT.*，freq 每米几格，gilt 0..1 花样用金线的程度（0=同色暗纹），
 * silk 0..1 丝光（0 粗布 1 缎），wrap 没有 uv 时绕身一圈算几米。uv:true 表示用几何自带 uv（单位米）
 * art 可选：手绘纹样贴图（royal_art.js 画的，r=泥金线 g=朱 b=石青绿）；artMap:[sx,sy,ox,oy] 坐标缩放偏移，artMode 0 用几何 uv，1 用静止姿态正面投影 p.xy（不写 art 时着色程序与从前完全一样）
 */
export const clothMat = (o = {}) => mat({
  color: o.color ?? 0x3f8f6e, roughness: 0.75, side: THREE.DoubleSide, bake: o.bake ?? true, rest: o.rest, sss: o.sss ?? 0, rim: o.rim ?? 0.9, sheen: 0.7, sheenRoughness: 0.42, sheenColor: new THREE.Color(o.color ?? 0x3f8f6e).lerp(new THREE.Color(0xffffff), 0.35),
  uniforms: { uB: C(o.trim ?? 0x14131a), uC: C(o.lining ?? 0xefe6d2), uG: C(o.gold ?? 0xd9a441), uPat: V(o.pat ?? 0, o.freq ?? 7, o.gilt ?? 0, o.silk ?? 0.6), uWrap: V(o.wrap ?? 1, o.uv ? 1 : 0), uHem: V(o.hemFreq ?? 26, o.hemGold ?? 0.9), uBurn: F(0), ...(o.art ? { uArt: { value: o.art }, uArtM: V(...(o.artMap || [1, 1, 0, 0])), uArtK: V(o.artMode ?? 0, o.artGold ?? 1), uArtR: C(o.artRed ?? 0xb02a1a), uArtB: C(o.artBlue ?? 0x2f7a86) } : {}), ...stateU(o) },
  decl: `${o.art ? 'uniform sampler2D uArt; uniform vec4 uArtM; uniform vec2 uArtK; uniform vec3 uArtR, uArtB;' : ''}uniform vec3 uB, uC, uG; uniform vec4 uPat; uniform vec2 uWrap, uHem; uniform float uBurn;${STATE}
float tuan(vec2 p){ p.x+=.5*mod(floor(p.y),2.); vec2 q=fract(p)-.5; float r=length(q), a=atan(q.y,q.x+1e-5); float ring=smoothstep(.02,.0,abs(r-.36)-.012); float pet=smoothstep(.02,-.02,r-.11-.1*abs(sin(a*4.))); float hole=smoothstep(.02,-.02,r-.05); float o2=smoothstep(.02,-.02,abs(r-.265)-.028*(.5+.5*cos(a*8.))); return clamp(max(max(ring,pet-hole),o2),0.,1.); }
float gui(vec2 p){ p.y*=1.1547; p.x+=.5*mod(floor(p.y),2.); vec2 q=abs(fract(p)-.5); float d=abs(max(q.x*1.5+q.y,q.y*2.)-1.)*.5; vec2 c=fract(p)-.5; return max(1.-smoothstep(.02,.06,d),1.-smoothstep(.06,.1,length(c))); }
float pattern(vec2 q){ int k=int(uPat.x+.5); if(k==1) return tuan(q); if(k==2) return yunwen(q); if(k==3) return huiwen(q); if(k==4){ vec3 l=lin(q); return l.y; } if(k==5) return gui(q); if(k==6){ vec2 c=floor(q); vec2 r=h22(c); return (1.-smoothstep(.05,.11,length(fract(q)-.2-.6*r)))*step(.45,r.x); } return 0.; }`,
  surf: `vec2 m=uWrap.y>.5?uv:vec2(atan(p.x,p.z+1e-5)/6.2831853*uWrap.x,p.y); vec2 q=m*uPat.y; if(uWrap.y<.5) q.x=atan(p.x,p.z+1e-5)/6.2831853*floor(uWrap.x*uPat.y+.5);
    float pa=pattern(q)*lod(uPat.y*4.); float fold=smoothstep(.27,.7,bk.y); vec3 base=mix(s.col,uC,smoothstep(.4,.6,bk.w)); float tr=smoothstep(.4,.6,bk.z);
    vec3 c=base*mix(1.,.78+.34*pa,.5*uPat.w+.25); float gd=pa*uPat.z*(1.-smoothstep(.4,.6,bk.w));
    float hem=huiwen(m*uHem.x)*lod(uHem.x*7.)*uHem.y; c=mix(c,uB*(.85+.3*vnoise(p*40.)),tr); gd=mix(gd,hem,tr);
    float wf=1500.; float wv=(sin(m.x*wf)*.5+.5)*(sin(m.y*wf)*.5+.5)*lod(wf*.25); c*=.9+.16*wv; c*=.88+.2*vnoise(p*22.);
    c*=mix(vec3(.42,.4,.48),vec3(1.),fold*.55+.45)*mix(.55,1.,smoothstep(0.,.75,bk.x)); c=mix(c,c*1.12+.012,smoothstep(.62,.85,bk.y));${o.art ? 'vec3 ar=texture2D(uArt,(uArtK.x>.5?p.xy:uv)*uArtM.xy+uArtM.zw).rgb*(1.-tr); float sh=mix(.5,1.,fold)*mix(.55,1.,smoothstep(0.,.75,bk.x)); c=mix(c,uArtR*sh,ar.g*.9); c=mix(c,uArtB*sh,ar.b*.9); gd=max(gd,ar.r*uArtK.y*(.72+.4*vnoise(p*150.)));' : ''}
    c=mix(c,uG*(.8+.4*vnoise(p*300.)),gd*.92); s.col=c; s.metal=gd*.85; s.rough=mix(mix(.86,.5,uPat.w)-pa*.1*uPat.w,.36,gd); s.h=wv*.00008+gd*.0004+vnoise(p*46.)*.0007*(1.-uPat.w); s.sss=max(s.sss,c*.18);
    if(uBurn>0.){ float e=vnoise(p*34.)*.5+vnoise(p*90.)*.2+m.y*0.; float d=smoothstep(1.-uBurn,1.15-uBurn,e+uBurn*.2); s.col*=mix(1.,.08,d); }
    bodyState(s,p,wp,n,bk,0.);`,
});
/** 半透明纱（飘带、混天绫、披帛）。需要 uv：v 沿长度 */
export const gauzeMat = (o = {}) => mat({
  color: o.color ?? 0xc8321e, roughness: 0.55, side: THREE.DoubleSide, transparent: true, depthWrite: o.depthWrite ?? true, rest: o.rest, sss: o.sss ?? o.color ?? 0xc8321e, rim: 1.2, uniforms: { uG: C(o.gold ?? 0xd9a441), uAl: V(o.alpha ?? 0.92, o.hem ?? 1), ...stateU(o) }, decl: `uniform vec3 uG; uniform vec2 uAl;${STATE}`,
  surf: `float e=min(uv.x,1.-uv.x); float hem=(1.-smoothstep(.05,.075,e))*uAl.y; s.col*=.8+.35*vnoise(p*vec3(30.,8.,30.)); s.col=mix(s.col,uG,hem*.9); s.metal=hem*.8; s.rough=mix(.55,.35,hem); s.sss*=.55; s.a=mix(uAl.x,1.,hem); bodyState(s,p,wp,n,bk,0.);`,
});

// —————————————————————————————————————————— 甲、金、玉、须发
/**
 * 金属甲胄。color 主金属色，trim 泥金边(m1)，inlay 嵌色(m2：珐琅、皮革)，rough，etch 花样 'none'|'lin'|'suozi'|'yun'，freq 每米格数，wear 0..1 磨损。
 * 边棱自动磨亮、凹处积垢，所以几何要有倒角。mottle 0..1 表面斑驳（默认 1：旧铁；0：一块匀净的反光，适合二郎神这样擦得发亮的银甲）。
 */
export const metalMat = (o = {}) => mat({
  color: o.color ?? 0xd9a441, metalness: 1, roughness: o.rough ?? 0.34, bake: o.bake ?? true, side: o.side ?? THREE.FrontSide, rim: o.rim ?? 1,
  uniforms: { uB: C(o.trim ?? 0xe8bc62), uC: C(o.inlay ?? 0x8f1f14), uE: V({ none: 0, lin: 1, suozi: 2, yun: 3 }[o.etch ?? 'none'], o.freq ?? 60, o.wear ?? 0.6, o.inlayRough ?? 0.35), uWrap: V(o.wrap ?? 1, o.uv ? 1 : 0, o.mottle ?? 1), ...stateU(o) },
  decl: `uniform vec3 uB, uC; uniform vec4 uE; uniform vec3 uWrap;${STATE}`,
  surf: `vec2 m=uWrap.y>.5?uv:vec2(atan(p.x,p.z+1e-5)/6.2831853*uWrap.x,p.y); vec2 q=m*uE.y; float inl=smoothstep(.4,.6,bk.w), tr=smoothstep(.4,.6,bk.z), hh=0., ln=0.; int k=int(uE.x+.5);
    if(k==1){ vec3 l=lin(q); hh=l.x*.0016; ln=l.y; } else if(k==2){ float z=suozi(q); hh=z*.0012; ln=1.-z; } else if(k==3){ float z=yunwen(q); hh=z*.0006; ln=z*.5; }
    float lk=lod(uE.y*1.6)*(1.-tr)*(1.-inl); hh*=lk; ln*=lk; float wear=smoothstep(.56,.8,bk.y+(vnoise(p*60.)-.5)*.18*uWrap.z)*uE.z, dirt=1.-smoothstep(.2,.52,bk.y); float br=vnoise(p*vec3(260.,40.,260.))*lod(130.);
    vec3 c=mix(s.col,uB,tr); c*=mix(.97,.82+.3*vnoise(p*17.),uWrap.z); c*=mix(1.,.38,ln*.8); c=mix(c,c*1.35+.05,wear); c*=mix(1.,.34,dirt*.8)*mix(.4,1.,smoothstep(0.,.7,bk.x));
    float ro=mix(s.rough,.27,tr)+.14*br*uWrap.z+.16*dirt-.12*wear; vec3 ic=uC*(.8+.35*vnoise(p*50.)); ic=mix(ic,ic*1.4+.03,wear*.6)*mix(.5,1.,smoothstep(.1,.8,bk.x));
    s.col=mix(c,ic,inl); s.metal=mix(1.,.06,inl); s.rough=mix(ro,uE.w,inl); s.h=hh+br*.00008*uWrap.z; s.rim=mix(1.,.8,inl); bodyState(s,p,wp,n,bk,0.);`,
});
/** 须、眉、发、翎毛。color 根色，tip 梢色；gloss 高光；fray 0..1 毛片梢部裂成细丝（uv.x 的整数部分当每片的随机数）；band 0..1 雉鸡翎那样的横斑（bandCol，bandN 条） */
export const hairMat = (o = {}) => mat({
  color: o.color ?? 0xf2efe8, roughness: 0.55, side: THREE.DoubleSide, bake: o.bake ?? false, rest: o.rest, sss: o.sss ?? 0x3a3028, rim: o.rim ?? 1.5, transparent: o.alpha !== undefined, alphaTest: 0,
  uniforms: { uTip: C(o.tip ?? o.color ?? 0xffffff), uHk: V(o.gloss ?? 0.5, o.band ?? 0, o.bandN ?? 16, o.streak ?? 60), uBand: C(o.bandCol ?? 0x1a120c), uFray: F(o.fray ?? 0), uBurn: F(0), ...stateU(o) }, decl: `uniform vec3 uTip, uBand; uniform vec4 uHk; uniform float uBurn, uFray;${STATE}`,
  surf: `if(uFray>0.){ float q=fract(uv.x), sd=vnoise2(vec2(uv.x*11.,uv.y*1.3+floor(uv.x)*7.))*.75+vnoise2(vec2(uv.x*27.+3.,uv.y*1.7))*.25; float fw=1.-smoothstep(.12,.5,fwidth(uv.x)), ed=min(q,1.-q); if(sd<smoothstep(.12,1.,uv.y)*uFray*fw+(1.-smoothstep(0.,.12,ed))*uv.y*.35*fw||ed<uv.y*uv.y*.42*(1.-fw)) discard; }
    float st=vnoise2(vec2(uv.x*uHk.w,uv.y*3.))*.6+vnoise(p*vec3(420.,34.,420.))*.4; vec3 c=mix(s.col,uTip,smoothstep(.1,1.,uv.y)); c*=.62+.62*st;
    if(uHk.y>0.){ float b=sin(uv.y*uHk.z*6.2831853+abs(uv.x-.5)*3.); c=mix(c,uBand,smoothstep(.1,.45,b)*uHk.y); }
    c*=mix(.5,1.,smoothstep(0.,.8,bk.x)); if(uBurn>0.) c*=1.-smoothstep(1.-uBurn,1.06-uBurn,uv.y)*.93; s.col=c; s.h=st*.0005*lod(200.); s.rough=mix(.75,.42,uHk.x*st); s.rim=1.; s.sss*=c; bodyState(s,p,wp,n,bk,0.);`,
});
/** 玉、珠、角、指甲：温润透光 */
export const jadeMat = (o = {}) => mat({ color: o.color ?? 0xe6ead8, roughness: o.rough ?? 0.22, clearcoat: 0.8, clearcoatRoughness: 0.12, bake: o.bake ?? true, sss: o.sss ?? 0x6a7a5a, uniforms: { uGlow: F(o.glow ?? 0) }, decl: 'uniform float uGlow;', surf: 'float v=fbm3(p*o_f); s.col*=.78+.4*v; s.col*=mix(.55,1.,smoothstep(0.,.8,bk.x)); s.emit+=s.col*uGlow;'.replace('o_f', (o.freq ?? 30).toFixed(1)) });
