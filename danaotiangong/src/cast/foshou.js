// 巨掌。全片最重要的“道具”：女娲的手、如来的掌、五行山，都是这一只。
// 雕刻见 sculpt/chars/foshou.mjs：标准大小手长 1 米，腕横纹在原点，静止时五指朝 +Y、掌心朝 +Z、拇指在 +X（右手）。
import * as THREE from 'three';
import { defineActor } from '../engine/registry.js';
import { mat, fx } from '../engine/mat.js';
import { decodeMesh } from '../lib/meshbin.js';
import { clamp, smooth, wob2, rng } from '../lib/util.js';
import { HOME } from './kit.js';
import { makeStars, sprinkle, NEBULA, nebulaU, VEIL, veilU } from './xingchen.js';
import { farTreeGeo, farTreeMat, instanced } from '../sets/kit/nature.js';
import { U, Q } from '../engine/globals.js';
import bytes from '../assets/mesh/foshou.bin';
import tong from '../assets/mesh/foshou_tong.bin'; // 如来那只青铜手自己的皮面（同一副骨）；星云手、石手仍用 foshou.bin 里的旧皮

const D = Math.PI / 180, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), FIN = ['thumb', 'index', 'mid', 'ring', 'pinky'];
const sm = (a, b, x) => smooth((x - a) / (b - a)), vec = (p) => (p.isVector3 ? p : V(...p));

// —— 手势：每指 [根, 中, 末] 弯曲度（正 = 向掌心），yaw 五指左右摆（正 = 朝小指），op 拇指对掌，hol 小指侧掌骨内收（掌心成窝），wrist 腕 [屈, 偏]，
// fan 把五个指根推成一个圆（真手做不到，五行山要的是一朵花苞：五峰环立，缝缝漏光）
const G = (thumb, index, mid, ring, pinky, yaw = [0, 0, 0, 0, 0], op = 0, hol = 0, wrist = [0, 0], fan = 0) => [...thumb, ...index, ...mid, ...ring, ...pinky, ...yaw, op, hol, ...wrist, fan];
export const HAND_POSES = {
  rest: G([0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]),
  flat: G([-6, 2, 8], [-7, 2, 2], [-8, 1, 2], [-6, 2, 3], [-4, 5, 4], [2, -1, 0, 1, 3], 4, 2, [0, 0]),
  relax: G([10, 12, 14], [14, 20, 10], [18, 24, 12], [22, 26, 14], [24, 26, 14], [0, 1, 0, -2, -4], 10, 6, [0, 0]),
  hold: G([16, 14, 22], [24, 24, 14], [28, 26, 15], [32, 28, 16], [36, 28, 16], [0, 2, 0, -3, -8], 18, 12, [0, 0]),
  cup: G([30, 14, 24], [60, 24, 18], [62, 24, 18], [64, 26, 19], [68, 28, 22], [6, 9, 1, -8, -20], 26, 12, [0, 0]),
  bud: G([36, 18, 34], [64, 34, 26], [66, 34, 27], [68, 36, 27], [72, 38, 30], [6, 11, 1, -9, -23], 28, 14, [0, 0]),
  peaks: G([60, 12, 24], [76, 15, 20], [78, 14, 18], [78, 15, 19], [78, 16, 22], [4, 10, 2, -8, -22], -30, 4, [0, 0], 1),
  pinch: G([44, 22, 26], [46, 42, 22], [34, 40, 22], [36, 42, 24], [38, 40, 24], [4, 4, 0, -3, -6], 34, 10, [-6, 0]),
  press: G([26, 6, -8], [58, 70, 40], [66, 78, 44], [72, 80, 46], [76, 78, 46], [6, 2, 0, -3, -8], 22, 8, [0, 0]),
  release: G([-4, 4, 6], [20, 18, 10], [12, 16, 8], [10, 16, 8], [6, 16, 10], [-4, -4, 0, 4, 9], 0, 0, [0, 0]),
  point: G([32, 30, 36], [2, 4, 3], [74, 84, 44], [78, 86, 46], [80, 84, 46], [4, 0, 0, 0, -2], 22, 8, [0, 0]),
  fist: G([42, 40, 52], [82, 98, 58], [84, 100, 60], [86, 100, 60], [88, 96, 60], [2, 0, 0, -2, -6], 26, 12, [0, 0]),
};
const N = HAND_POSES.rest.length, YAW = 15, OP = 20, HOL = 21, WR = 22, FAN = 24, FANP = [[0.27, 0.02, -0.13], [0.105, 0.03, 0.0], [0.035, 0.04, 0], [-0.04, 0.01, 0], [-0.045, -0.05, 0.012]];
/** 0..1 的单指弯曲度 → 三节角度 */
const curl = (i, k) => (i === 0 ? [k * 40, k * 34, k * 48] : [k * 78, k * 92, k * 56]);

// —————————————————————————————————————————— 掌中灯的光
// 不用引擎的点光源：点光没有影子，也透不过肉。这里把每节手指当胶囊，逐片元算“灯到这一点要穿过多厚的手”，
// 于是一套公式同时给出指缝的光、指间的影、薄处的透红。
const NC = 19;
const LAMP = /* glsl */`
uniform vec4 uCapA[${NC}]; uniform vec4 uCapB[${NC}]; uniform vec4 uLampP; uniform vec3 uLampC; uniform float uSize;
/* 从 p 到灯，一路穿过手的厚度（以手长为 1） */
float through(vec3 p){ vec3 d=uLampP.xyz-p; float L=max(length(d),1e-4); d/=L; float s=0.;
  for(int i=0;i<${NC};i++){ vec3 a=uCapA[i].xyz, e=uCapB[i].xyz-a, w=p-a; float b=dot(d,e), c=max(dot(e,e),1e-9), g=dot(d,w), f=dot(e,w), m=max(c-b*b,1e-5*c);
    float t=clamp((b*f-c*g)/m,0.,L); float u=clamp((b*t+f)/c,0.,1.); t=clamp(b*u-g,0.,L); vec3 q=w+d*t-e*u; float r=mix(uCapA[i].w,uCapB[i].w,u); float h=r*r-dot(q,q);
    if(h>0.){ float sn=sqrt(clamp(m/c,.08,1.)); float c1=sqrt(h)/sn; s+=min(c1,t)+min(c1,L-t); } }
  return s; }
/* 返回：rgb 直接照亮（未乘底色）；tr 透过来的红 */
vec3 lampLit(vec3 wp, vec3 n, out vec3 tr){ tr=vec3(0.); if(uLampP.w<=0.) return vec3(0.); vec3 l=uLampP.xyz-wp; float dd=dot(l,l)/(uSize*uSize); l=normalize(l); float nl=dot(n,l); float ch=through(wp+n*uSize*.004)/uSize;
  float att=uLampP.w/(dd*9.+.16); float sh=exp(-ch*46.); tr=uLampC*att*vec3(exp(-ch*13.),exp(-ch*30.)*.8,exp(-ch*60.)*.5)*(.45+.55*smoothstep(-1.,.4,nl)); return uLampC*att*(max(nl,0.)*.8+.2*smoothstep(-.35,.6,nl))*sh; }
`;
/* 岩化前沿：从腕根往指尖爬，0 还是手 1 已是石 */
const FRONT = 'float front(vec3 p){ return smoothstep(0.,.2,uRock*1.5-(p.y+.06)*1.06-(vnoise(p*9.)-.5)*.2); }';
const surfN = 'vec3 bumpN(vec3 wp, vec3 n, float h){ vec3 px=dFdx(wp), py=dFdy(wp); vec3 r1=cross(py,n), r2=cross(n,px); float det=dot(px,r1); vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2); vec3 o=abs(det)*n-g; float l=dot(o,o); return l>1e-24?o/sqrt(l):n; }';

/* 化山的前沿（wuxingshan 的 hua）：T 从指尖 0、指根 .5 到掌根 .56，先到指尖，再一节节往下，前沿是犬牙交错的。皮先失了铜色、起了石棱，慢 .12 以后底下的山岩才顶破它（huaF(T+.12)） */
const HUA = `uniform float uHua; float huaF(float T, vec3 p){ return smoothstep(0.,.17,uHua-.09-T*.52-(vnoise(p*12.)-.5)*.20-(vnoise(p*33.+7.)-.5)*.07); }
/* 石棱：手的表面自己拱起来的一道道岩脊。0 谷 .. 1 脊 */
float huaR(vec3 p){ vec3 q=p+(vec3(vnoise(p*6.),vnoise(p*6.+9.),vnoise(p*6.+21.))-.5)*.10; float a=1.-abs(vnoise(q*vec3(8.,8.,11.)+3.)*2.-1.), b=1.-abs(vnoise(q*vec3(19.,19.,30.)+31.)*2.-1.), c=vnoise(q*vec3(5.,5.,3.)+50.); return a*a*.42+b*b*.22+smoothstep(.34,.62,c)*.36; }`;
/** 皮肉与山岩同一个着色程序：uKind 0 皮肉（暗金佛掌） 1 山岩 */
const handMat = (sh, kind, FR) => mat({
  color: 0x8a6232, roughness: 0.5, bake: true, sss: 0x3a1408, rim: 1, uniforms: { ...sh, uKind: { value: kind } }, decl: `uniform float uKind, uRock, uFade, uClay, uHeat, uFrost, uGold; varying float vUp;${FRONT}${HUA}${LAMP}${surfN}`,
  // 岩石先藏在皮下，前沿爬到哪里，哪里的石块就顶破皮肤长出来
  vdecl: `uniform float uKind, uRock, uPeak; attribute vec3 aPk; varying float vUp; ${FRONT}${HUA}`, vert: `vUp=0.; if(uKind>.5){ p+=aPk*uPeak; float g=front(p); p-=n*.03*(1.-g); } else if(uHua>0.){ vUp=aPk.x; float hv=huaF(vUp,position), pm=smoothstep(.40,.50,vUp), hr0=huaR(position), y0=mix(-.02,.15,smoothstep(.46,.80,uHua)), Lc=mix(.52,.11,smoothstep(.12,.62,uHua)); if(p.y<y0){ float yy=max(p.y,y0-Lc), rr=sqrt(max(1.-pow((y0-yy)/Lc,2.),0.)); rr=mix(rr,1.,smoothstep(.30,.50,Lc)*step(y0-Lc+1e-4,yy)); p=vec3(p.x*rr,yy,-.012+(p.z+.012)*rr); } /* 前臂越缩越短，掌根也往回收，收成圆的山脚 */
  p+=n*(hr0-.42)*mix(.014,.115,pm)*hv*hv; /* 皮肉自己起棱：掌上大、指上小 */ float sk=smoothstep(.65,.77,uHua); p.z-=.24*sk; p.xy=mix(p.xy,vec2(0.,.27)+(p.xy-vec2(0.,.27))*.7,sk); /* 山立起来以后，旧的手沉进山肚子里 */ /* 化进黑里 */ }`,
  surf: `vec3 q=p; float fr=uRock>0.&&uRock<1.?front(p):uRock; float hf=uHua>0.&&uKind<.5?huaF(vUp,q):0.; if(uKind>.5?fr<.12:max(fr,uHua>0.?huaF(vUp+.14,q)*step(vUp,.47):0.)>.90||uHua>.79) discard; /* 皮褪到哪里，石头就长到哪里 */
  if(uKind<.5){
    /* 一尊磨旧了的青铜大佛：手摸得到的凸处磨出暗金，凹处积着铜绿，中间是一片哑的暗青铜。它要的是大块的明暗，不是一粒粒的高光：金属只有三五成，粗糙度守在 .55 以上（uGold=1 是从前那套暗金朱底） */
    float cv=smoothstep(.3,.7,bk.y), v=vnoise(q*13.)*.6+vnoise(q*41.)*.4, v0=vnoise(q*5.+40.)*.65+v*.35, wear=smoothstep(.44,.80,cv*.75+v0*.45)*smoothstep(.45,.95,bk.x), pit=max(smoothstep(.50,.26,bk.y),smoothstep(.70,.20,bk.x)*.7); /* wear 磨亮，pit 凹处 */
    vec3 c=mix(vec3(.128,.098,.060),vec3(.215,.165,.092),smoothstep(.30,.72,v0*.8+cv*.25)); c=mix(c,vec3(.480,.355,.170),wear*.75); /* 暗青铜 → 磨出来的暗金 */
    c=mix(c,vec3(.050,.092,.076)*(.7+.7*v),clamp(pit*.62+smoothstep(.56,.80,vnoise(q*6.+11.)*.65+v*.35)*.42*(1.-wear),0.,.85)); /* 铜绿：褶里积着，平处只有几片，边上洇开 */
    c*=mix(.62,1.,smoothstep(.1,.95,bk.x)); { /* 指甲：比皮肉浅一号的磨亮的铜，四周一圈暗沟 */ float ng=bk.w*(1.-bk.w)*4.; c=mix(c,vec3(.520,.415,.235),bk.w*.80)*(1.-.55*ng); }
    s.metal=mix(.38,.62,wear)*(1.-.70*pit)*(1.-.35*bk.w); s.rough=mix(.62,.55,wear)+.12*pit+.10*(vnoise(q*9.+70.)-.5)-.06*bk.w; s.sss=vec3(.020,.026,.024)*mix(.6,1.,bk.z); s.rim=.85;
    { /* 甲片底下、贴着指肚的那道窄台（是指甲，却朝着掌侧）：压暗、不反光，免得漏出一排亮牙 */ float gu=smoothstep(.45,.90,bk.w*bk.z); c*=mix(1.,.42,gu); s.metal*=1.-gu; s.rough=mix(s.rough,1.,gu); s.rim*=1.-gu; }
    if(uGold>.001){ float leaf=smoothstep(.34,.66,v*.62+cv*.50); vec3 g=mix(vec3(.12,.030,.016),vec3(.40,.235,.085),leaf); g=mix(g,vec3(.40,.17,.085),bk.z*.42*(1.-.5*cv)); g*=mix(.38,1.08,cv)*mix(.45,1.,smoothstep(.1,.95,bk.x)); g=mix(g,vec3(.62,.44,.24),bk.w*.7); c=mix(c,g,uGold); s.metal=mix(s.metal,mix(.12,.62,leaf)*(1.-bk.z*.35)*(1.-bk.w*.4),uGold); s.rough=mix(s.rough,mix(.66,.44,leaf)-.14*bk.w,uGold); s.sss=mix(s.sss,vec3(.30,.09,.035)*mix(.5,1.,bk.z),uGold); s.rim=mix(.45,1.,uGold); }
    s.col=c;
    /* 夜里的天光：背着灯的那半边不沉成一团黑，留一点铜绿和夜色。正对着看的面稍亮、转过去的边稍暗，褶和甲沟照样是黑的，手指的圆和节才读得出来 */
    s.emit+=c*vec3(.55,.86,1.)*.065*(1.-uGold)*mix(.30,1.,pow(clamp(dot(n,normalize(cameraPosition-wp)),0.,1.),1.4))*(.55+.45*n.y)*smoothstep(.15,.95,bk.x)*mix(.45,1.,smoothstep(.30,.55,bk.y));
    /* 指节的横褶：uv.x 是沿着手指走到第几节。背面密、腹面疏，长短深浅不齐，是皮，不是箍 */
    float ft=uv.x, dj=min(abs(ft-1.),abs(ft-2.)), je=step(0.,ft)*exp(-dj*dj*mix(70.,160.,bk.z)); float wv=1.-abs(vnoise(vec3(ft*21.+vnoise(q*22.)*1.6,uv.y*.55,3.))*2.-1.); float wr=je*wv*wv*wv*(1.-bk.w); s.h=-wr*mix(.0024,.0014,bk.z)*lod(190.)*uSize; s.col*=1.-.50*wr*lod(120.);
    /* 皮肤的细纹只在近处看得见：从前它隔老远还在，高光就被它切成一道道等距的横条 */
    float ln=sin(dot(q,vec3(60.,420.,0.))+vnoise(q*30.)*7.)*.5+.5; s.h+=ln*bk.z*(1.-bk.w)*.00016*lod(420.)*uSize;
    { /* 铸面：大处微微不平，把一条长高光揉成一片；小处是细砂眼。解析梯度，屏幕导数在大手上会碎成一块块斑 */ float l4=lod(26.), l5=lod(150.), l6=lod(330.); vec3 k4=q*19., k5=q*52., k6=q*230.; vec2 e=vec2(.3,0.);
      s.g+=.0040*19.*l4*(1.-.6*bk.w)*(vec3(vnoise(k4+e.xyy),vnoise(k4+e.yxy),vnoise(k4+e.yyx))-vnoise(k4))/.3+.0007*52.*l5*(vec3(vnoise(k5+e.xyy),vnoise(k5+e.yxy),vnoise(k5+e.yyx))-vnoise(k5))/.3+.0006*230.*l6*(vec3(vnoise(k6+e.xyy),vnoise(k6+e.yxy),vnoise(k6+e.yyx))-vnoise(k6))/.3; }
    if(hf>0.){ /* 正在变成石头：先失了铜色，一层层岩纹浮出来，皮肉拱成石棱，棱上长苔；掌纹里渗出一线水光（要变成山涧） */
      float st=vnoise(vec3(q.x*9.,q.y*70.+vnoise(q*12.)*5.,q.z*9.)), hr=huaR(q), kk=smoothstep(.10,.55,hf+(hr-.4)*.45*(1.-hf)); vec3 rk=mix(vec3(.018,.028,.036),mix(vec3(.050,.110,.150),vec3(.080,.110,.078),vnoise(q*5.+3.)),clamp(st*.45+v*.25+hr*.55-.10,0.,1.))*mix(.55,1.2,cv)*mix(.4,1.,bk.x); float f3=vnoise(q*vec3(52.,52.,22.)+hr*2.), f4=vnoise(q*117.); rk*=.52+.70*f3+.30*f4*lod(117.);
      float ms=smoothstep(.42,.66,vnoise(q*11.+60.)*.6+v*.35+(hr-.5)*.25)*smoothstep(.45,.95,hf)*smoothstep(-.4,.35,n.y); rk=mix(rk,mix(vec3(.022,.052,.026),vec3(.080,.145,.050),v),ms*.75);
      s.col=mix(s.col,rk,kk); s.metal*=1.-kk; s.rim*=1.-.85*kk; s.rough=mix(s.rough,.92,kk); s.sss*=1.-kk; s.g*=1.-kk; s.h+=(hr*mix(.010,.075,smoothstep(.40,.50,vUp))*hf*hf+st*.0030*kk*lod(35.)+(f3*.0075*lod(52.)+f4*.0022*lod(117.))*kk)*uSize;
      float wt=smoothstep(.36,.22,bk.y)*bk.z*kk*smoothstep(.40,.50,vUp); s.rough=mix(s.rough,.12,wt); s.emit+=vec3(.16,.26,.32)*wt*.14*(.35+.65*vnoise(vec3(q.xy*30.,q.y*20.-uTime*1.6))); }
  } else {
    /* 山岩：青黛底、赭石断面、向天的一面积苔，石缝漆黑；uHeat 缝里透出家里那盏灯的橘红 */
    float cv=smoothstep(.3,.7,bk.y), v=fbm3(q*17.), v2=vnoise(q*vec3(90.,26.,90.)); vec3 st=mix(vec3(.050,.060,.075),vec3(.135,.125,.115),v*.7+v2*.3); st=mix(st,vec3(.20,.135,.085),smoothstep(.55,.8,vnoise(q*7.+4.))*.55);
    float top=smoothstep(.15,.75,n.y+(v-.5)*.8); vec3 ms=mix(vec3(.035,.085,.055),vec3(.10,.17,.06),v2); st=mix(st,ms,top*.85*(1.-uFrost)); st=mix(st,vec3(.5,.56,.62),top*uFrost*.7);
    st*=mix(.45,1.25,cv)*mix(.25,1.,smoothstep(.05,.9,bk.x))*(1.-bk.z*.75); st+=vec3(.42,.29,.11)*smoothstep(.72,.9,bk.y+(v-.5)*.1)*.22;
    /* 皴：竖向的斧劈裂纹套横向的细层理 */
    vec3 qw=q+vec3(vnoise(q*22.),vnoise(q*22.+5.),vnoise(q*22.+9.))*.03; vec3 ql=p.y>.5||p.x>.24?vec3(62.,15.,62.):vec3(58.,58.,14.); float ck=abs(fbm3(qw*ql)*2.-1.), ck2=abs(vnoise(qw*ql*2.6)*2.-1.); float cr=1.-smoothstep(.0,.10,ck), cr2=1.-smoothstep(0.,.16,ck2), gr=fbm3(q*95.), g2=vnoise(q*430.); st*=1.-.62*cr-.28*cr2; st*=.72+.56*vnoise(q*vec3(120.,60.,120.));
    s.metal=0.; s.rough=.95-.06*cv; s.h=(v*.004+v2*.0022-cr*.0024*lod(60.)-cr2*.0011*lod(150.)+gr*.0042*lod(110.)+g2*.0011*lod(215.))*uSize; st*=mix(1.,.55+.9*gr,lod(95.))*mix(1.,.72+.56*g2,lod(215.)); s.col=st; s.sss=vec3(.02); s.rim=.8;
    s.emit+=vec3(1.,.195,.045)*uHeat*pow(clamp(bk.z,0.,1.),1.6)*(.5+vnoise(q*8.+uTime*.12))*2.2*smoothstep(.35,.7,vnoise(q*5.+11.));
  }
  s.emit+=vec3(1.,.195,.045)*.5*smoothstep(.0,.35,fr)*(1.-smoothstep(.35,.95,fr))*step(.001,uRock)*(1.-step(.999,uRock)); /* 交界处还烫着 */
  if(uClay>.5){ s.col=vec3(.42,.34,.29)*mix(.5,1.15,smoothstep(.25,.75,bk.y)); s.metal=0.; s.rough=.6; }
  vec3 tr, nn=bumpN(wp,n,s.h*(1.+uKind*.5)), li=lampLit(wp,nn,tr); if(uKind<.5){ float cg=1.-uGold; tr*=mix(1.,.30,cg)*(1.-smoothstep(.02,.4,hf)); li*=mix(vec3(1.),vec3(.55,.74,.46),cg); } /* 青铜不透肉：灯照着是暖铜色，不发红 */ s.emit+=li*(s.col*1.7+.03*(1.-uKind))*(1.+uKind*.9)+tr*mix(vec3(.55,.2,.1),s.col*vec3(1.,.8,.6),uKind)*mix(1.,.16,uKind);
  s.emit*=1.; if(uFade>0.){ float f=smoothstep(-.42,-.42+uFade*.6,p.y); if(uHua>0.){ float Lc=mix(.52,.10,smoothstep(.12,.66,uHua)); f=mix(smoothstep(-Lc*.80,-Lc*.80+.42,p.y),1.,smoothstep(.42,.60,uHua)); } s.col*=f; s.emit*=f; s.rim*=f; s.sss*=f; s.metal*=f; }`,
});

// —————————————————————————————————————————— 演员
class Foshou {
  constructor(stage, { flip = false } = {}) {
    this.outer = new THREE.Group();
    const d = decodeMesh(bytes), H = d.meta.hand; this.meta = d.meta; this.root = new THREE.Group(); this.root.name = 'foshou'; this.flip = flip;
    this.sk = { uCapA: { value: Array.from({ length: NC }, () => new THREE.Vector4(0, -99, 0, 0.001)) }, uCapB: { value: Array.from({ length: NC }, () => new THREE.Vector4(0, -98, 0, 0.001)) }, uLampP: { value: new THREE.Vector4() }, uLampC: { value: new THREE.Color(HOME).multiplyScalar(1) }, uSize: { value: 1 }, uRock: { value: 0 }, uFade: { value: 0 }, uClay: { value: 0 }, uHeat: { value: 0 }, uFrost: { value: 0 }, uPeak: { value: 0 }, uGold: { value: 0 }, uHua: { value: 0 } };
    // 骨：静止标架来自雕刻文件；半骨只转一半
    const M = H.map((b) => new THREE.Matrix4().set(b.m[0], b.m[1], b.m[2], b.p[0], b.m[3], b.m[4], b.m[5], b.p[1], b.m[6], b.m[7], b.m[8], b.p[2], 0, 0, 0, 1));
    this.bones = H.map((b) => { const o = new THREE.Bone(); o.name = b.name; return o; }); this.by = {}; H.forEach((b, i) => { const o = this.bones[i]; this.by[b.name] = o; (b.parent < 0 ? this.root : this.bones[b.parent]).add(o); const L = b.parent < 0 ? M[i].clone() : M[b.parent].clone().invert().multiply(M[i]); L.decompose(o.position, o.quaternion, o.scale); o.userData.q = o.quaternion.clone(); o.userData.p = o.position.clone(); });
    this.root.updateMatrixWorld(true); this.skel = new THREE.Skeleton(this.bones);
    if (d.geos.rock) this.peakify(d.geos.rock); d.geos.skin.setAttribute('aPk', new THREE.BufferAttribute(new Float32Array(d.geos.skin.attributes.position.count * 3), 3));
    this.parts = {}; this.mats = { skin: handMat(this.sk, 0), rock: handMat(this.sk, 1) };
    // 青铜手换上自己的皮面；谁把皮的材质换掉了（8-3 的石手），commit 里就把旧皮还给它
    const gt = decodeMesh(tong).geos.skin; if (!gt.attributes.aPk) gt.setAttribute('aPk', new THREE.BufferAttribute(new Float32Array(gt.attributes.position.count * 3), 3)); this.pi = { tong: gt, old: d.geos.skin };
    for (const k of ['skin', 'rock']) if (d.geos[k]) { const m = new THREE.SkinnedMesh(k === 'skin' ? gt : d.geos[k], this.mats[k]); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.bind(this.skel, new THREE.Matrix4()); if (this.mats[k].userData.depth) m.customDepthMaterial = this.mats[k].userData.depth; this.root.add(m); this.parts[k] = m; }
    this.buildNebula(d); this.buildLamp(); if (d.geos.rock) this.buildPines(d.geos.rock);
    const seg = []; for (const f of FIN) { const r = d.meta.radius[f]; for (let j = 0; j < 3; j++) seg.push([f + j, j < 2 ? f + (j + 1) : f + 'Tip', r * (j === 0 ? 1.0 : j === 1 ? 0.92 : 0.82), r * (j === 0 ? 0.92 : j === 1 ? 0.8 : 0.55), j === 2 ? 0.86 : 1]); } this.seg = seg;
    this.hand = this.root; this.root = this.outer; this.outer.add(this.hand, this.wroot, ...(this.pines || []));
    this.P = new Float32Array(N); this.pos = V(); this.q = new THREE.Quaternion(); this.sc = 1; this.v = V(); this.reset();
  }
  /** 手指 → 山峰的偏移量：指根铺成厚实的山脚，指身起肩，指尖收成高低不一的峰头。存成顶点属性，着色器里按 uPeak 混入 */
  peakify(geo) {
    const P = geo.attributes.position, W = geo.attributes.skinWeight, S = geo.attributes.skinIndex, o = new Float32Array(P.count * 3), nm = this.bones.map((b) => FIN.findIndex((f) => b.name.startsWith(f))), J = FIN.map((f) => [0, 1, 2].map((j) => this.by[f + j].getWorldPosition(V())).concat(this.by[f + 'Tip'].getWorldPosition(V())));
    const p = V(), q = V(), a = V(), ax = V(), H = [0.03, 0.10, 0.20, 0.13, 0.07], wob = (x, y, s) => Math.sin(x * 31 + s * 5.1) * Math.sin(y * 23 + s * 2.7) + 0.5 * Math.sin(x * 67 + y * 41 + s);
    for (let i = 0; i < P.count; i++) {
      p.fromBufferAttribute(P, i); const ws = [0, 0, 0, 0, 0]; for (let k = 0; k < 4; k++) { const f = nm[S.getComponent(i, k)]; if (f >= 0) ws[f] += W.getComponent(i, k); } let f = 0; for (let k = 1; k < 5; k++) if (ws[k] > ws[f]) f = k; const w = ws[f]; if (p.z < -0.1) o[i * 3 + 2] -= (p.z + 0.1) * 0.42; if (w <= 0) continue; // 倒垂的山根收短一点，五峰才是主角
      // 沿指骨折线找最近点与参数 t（0 指根 1 指尖）
      let best = 9, t = 0; for (let j = 0; j < 3; j++) { a.copy(J[f][j]); ax.subVectors(J[f][j + 1], a); const u = clamp(q.subVectors(p, a).dot(ax) / ax.lengthSq()), d = q.copy(a).addScaledVector(ax, u).distanceTo(p); if (d < best) { best = d; t = (j + u) / 3; this._c = q.clone(); this._ax = ax.clone().normalize(); } }
      q.subVectors(p, this._c); const rad = q.clone().addScaledVector(this._ax, -q.dot(this._ax)), foot = Math.pow(1 - t, 1.3), out = q.z < 0 ? 1 : 0.35, k = (0.72 * foot + 0.12 * Math.exp(-Math.pow((t - 0.5) / 0.16, 2)) + 0.05) * out * (1 + 0.16 * wob(t * 0.6, p.x * 0.4, f)) - 0.55 * sm(0.72, 1.0, t);
      const r2 = rad.length(), nose = sm(0.72, 1, t) * Math.max(0, 1 - r2 / 0.05); rad.multiplyScalar(k); rad.addScaledVector(this._ax, H[f] * (0.35 * sm(0.3, 0.9, t) + nose * 0.65)); o[i * 3] = rad.x * w; o[i * 3 + 1] = rad.y * w; o[i * 3 + 2] += rad.z * w;
    }
    geo.setAttribute('aPk', new THREE.BufferAttribute(o, 3)); this.pk = o;
  }
  /** 女娲的手：星云半透明体 + 从皮肤上飘起来的星尘 */
  buildNebula(d) {
    const u = (this.nu = { ...nebulaU({ freq: 4.2 }), ...this.sk, uSolid: { value: 0 }, uDim: { value: 1 }, uGh: { value: 0 }, uSoft: { value: 0 }, ...veilU() }), g = this.neb = new THREE.Group();
    const mk = (pre) => fx({ add: false, bake: true, fog: 0, uniforms: { ...u, uPre: { value: pre } }, decl: `uniform float uFade,uSolid,uDim,uGh,uSoft,uPre; ${NEBULA}${LAMP}${VEIL}`, fs: `vec3 n=normalize(vNW); { vec3 gn=normalize(cross(dFdx(vWPos),dFdy(vWPos))+1e-9); gn*=sign(dot(gn,vView)+1e-6); n=normalize(mix(n,gn,smoothstep(.30,-.10,dot(n,vView)))+1e-6); } /* 虎口的皮拉扯后法线会朝里，边光把整片蹼照成白板：改用面法线 */ col=nebulaBody(vPos,n,vView,vBake.y,vBake.x,a); if(uVe>0.) col=mix(col,veilCol(vPos,n,vView,vBake.x,uVL,4.2)*1.5+col*.05,uVe); col*=uDim; vec3 tr, li=lampLit(vWPos,n,tr); col+=li*.55+tr*.5; float f=uFade>0.?smoothstep(-.42,-.42+uFade*.6,vPos.y):1.; a=mix(a,1.,uSolid);
      if(uSoft>0.){ /* 天光里的星云手：边上透、心里实，指甲指节的刻线化开，向光一边一道泥金 */ float nv=clamp(dot(n,vView),0.,1.), x=1.-nv, n1=fbm3(vPos*9.+uTime*.05), n2=vnoise(vPos*31.-uTime*.06), sd=smoothstep(.05,.75,dot(n,uVL)); vec3 b=mix(vec3(.030,.085,.105),vec3(.085,.150,.175),n1)*(.34+.8*n2*n1+.62*clamp(n.y*.6+.45,0.,1.)+.55*clamp(dot(n,uVL),0.,1.))+vec3(.05,.045,.075)*smoothstep(.5,.8,n1); vec3 sc=b+mix(vec3(.050,.170,.200),vec3(1.,.62,.26),sd)*(pow(x,mix(3.5,2.2,sd))*mix(.55,1.9,sd)+pow(x,1.6)*.08);
        float sa=mix(.94,.42,pow(x,1.7))*(.80+.42*n1)+sd*pow(x,4.)*.5; { /* 虎口那片蹼被拉扯得又薄又直：拉得越长越透，化成一点雾 */ float sw=length(cross(dFdx(vWPos),dFdy(vWPos)))/(length(cross(dFdx(vPos),dFdy(vPos)))*uSize*uSize+1e-12); vec3 wa=vec3(.170,.440,.020), wb=vec3(.275,.345,.058)-wa, wq=vPos-wa; float wm=smoothstep(.075,.040,length(wq-wb*clamp(dot(wq,wb)/dot(wb,wb),0.,1.))); float th=mix(smoothstep(2.8,1.6,sw),smoothstep(1.45,.80,sw),wm); sa*=th*th; sc*=th; } col=mix(col,sc*uDim*uVg,uSoft); a=mix(a,clamp(sa,0.,1.),uSoft); }
      if(uGh>0.){ float nv=clamp(dot(n,vView),0.,1.), x=1.-nv, n1=fbm3(vPos*7.+uTime*.05), sd=smoothstep(-.1,.5,dot(n,uVL)); vec3 gc=vec3(.030,.090,.130)*(.2+n1)+mix(vec3(.060,.330,.460),vec3(1.,.66,.30),sd)*pow(x,4.)*.7; col=mix(col,gc*uVg,uGh); a=mix(a,.14+.1*n1,uGh); }
      col*=mix(f,1.,uSoft); a*=f; /* 天光里（uSoft）只减不透明度：颜色再乘一遍，褪到一半的手腕会在亮天上糊成一团黑烟 */
      if(uPre>.5&&(uGh>.35||uSoft>0.&&a<.05)) discard;` }), m = mk(0), m0 = mk(1); m0.colorWrite = false; m0.depthWrite = true; // 同一个程序画两遍，深度才逐位相等
    const pre = new THREE.SkinnedMesh(d.geos.skin, m0), body = new THREE.SkinnedMesh(d.geos.skin, m); pre.renderOrder = 8; body.renderOrder = 9; for (const x of [pre, body]) { x.frustumCulled = false; x.bind(this.skel, new THREE.Matrix4()); g.add(x); }
    const geo = sprinkle(d.geos.skin, Math.round(5200 * Q.crowd), rng(5)); this.dust = makeStars({ geo, skel: this.skel, uniforms: { uSize: this.sk.uSize, uNA: u.uNA, uNB: u.uNB, uNC: u.uNC, uFade: this.sk.uFade }, attrs: 'attribute vec3 aN; attribute vec4 aB;', decl: 'uniform float uSize, uFade; uniform vec3 uNA, uNB, uNC;',
      body: `float far=step(.72,aR.x); float ph=fract(aR.y+uTime*(.03+.05*aR.z)); vec3 dr=(vec3(vnoise(p*7.+uTime*.12),vnoise(p*7.+9.),vnoise(p*7.+19.-uTime*.1))-.5); p+=aN*(.002+far*ph*.11)+dr*far*ph*.16+vec3(0.,-.05,0.)*far*ph; size=(.0016+.0032*pow(aR.w,5.))*uSize; float tw=.6+.4*sin(uTime*(1.5+3.*aR.z)+aR.y*50.);
        k=tw*(.55+1.6*pow(aR.w,8.))*mix(1.,(1.-ph)*smoothstep(0.,.1,ph)*1.2,far)*(1.-uFade*(1.-smoothstep(-.42,.1,position.y))); col=mix(mix(uNA,uNB,aR.y)*2.2,uNC*1.4,.35+.5*aR.x);` }); g.add(this.dust); this.root.add(g);
  }
  /** 灯：烫的芯 + 被手挡住的光晕（画在球的背面，所以只从指缝里漏出来） + 一层淡淡蒙在最前的暖雾 */
  buildLamp() {
    const L = (this.lampG = new THREE.Group()), sp = new THREE.SphereGeometry(1, 32, 20), u = { uK2: { value: 1 }, uC: this.sk.uLampC };
    const mk = (fs, o, g = sp) => { const x = new THREE.Mesh(g, fx({ uniforms: { ...u, uHz: this.hz ||= { value: 1 } }, decl: 'uniform float uK2, uHz; uniform vec3 uC;', fs, fog: 0, ...o })); x.frustumCulled = false; L.add(x); return x; };
    // 芯：没有轮廓的一团光，中间一粒白、边上软，和 0-1 石缝深处那盏（a0_deng）同一个配方。朝着镜头的一片，大小 = 灯半径的 7 倍；uTwo 是第二粒（他的两只眼）离正中多远
    const bb = { vs: 'p=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0])*position.x+vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1])*position.y;' };
    const FS = `vec2 q=(vUv-.5)*2.; float r=length(q); vec2 d=q/max(r,1e-3); float n=vnoise(vec3(d*1.6,r*2.2-uTime*.22)), n2=vnoise(vec3(d*3.4+7.,r*3.-uTime*.35)); float co=exp(-r*r*650.), bo=exp(-r*r*30.)*(.78+.44*n), ha=exp(-r*5.2)*(.7+.6*n2);
      col=((uC+vec3(0.,.36,.20))*co*3.4+(uC+vec3(0.,.070,.015))*bo*1.5+uC*ha*.24)*uK2*(1.-smoothstep(.6,1.,r)); a=1.;`, qd = new THREE.PlaneGeometry(2, 2);
    this.core = mk(FS, bb, qd); this.core2 = mk(FS, bb, qd); this.core.renderOrder = this.core2.renderOrder = 13; this.core2.visible = false; this.halo = mk('float d=max(dot(-normalize(vNW),vView),0.); col=uC*(pow(d,40.)*.9+pow(d,14.)*.15+pow(d,5.)*.018)*uK2; a=1.;', { side: THREE.BackSide }); this.haze = mk('float d=max(dot(normalize(vNW),vView),0.); col=uC*pow(d,8.)*.03*uHz*uK2; a=1.;', { depthTest: false }); this.haze.renderOrder = 30; this.halo.renderOrder = 12; this.lu = u; this.wroot = L;
  }
  /** 五行山上的小松：挑指节后肩、峰头、石台上朝天的面，长在骨头上，跟着手指走 */
  buildPines(geo) {
    const r = rng(21), P = geo.attributes.position, Nn = geo.attributes.normal, W = geo.attributes.skinWeight, S = geo.attributes.skinIndex, pick = [], p = V(), n = V(), up = V();
    for (let q = 0; q < 60000 && pick.length < 74; q++) { const i = Math.floor(r() * P.count); p.fromBufferAttribute(P, i); n.fromBufferAttribute(Nn, i); const fing = p.y > 0.55 || p.x > 0.24; fing ? up.set(p.x > 0.24 ? 0.5 : 0, 1, 0.1).normalize() : up.set(0, 0, 1); if (n.dot(up) < (fing ? 0.45 : 0.8) || (!fing && (p.z < 0.02 || p.y > 0.12 && p.y < 0.45 && p.x > -0.1 && p.x < 0.12))) continue; if (fing && r() > sm(0.6, 0.95, p.y + (p.x > 0.24 ? 0.4 : 0)) * 0.8 + 0.2) continue; if (pick.some((o) => o.p.distanceTo(p) < 0.017)) continue; const b = S.getX(i); pick.push({ p: p.clone(), n: n.clone(), up: up.clone(), b, k: V(this.pk[i * 3], this.pk[i * 3 + 1], this.pk[i * 3 + 2]), s: 0.02 + 0.024 * r() * r(), y: r() * 6.28 }); }
    this.pick = pick; this.pines = [1, 2].map((sd) => { const g = instanced(farTreeGeo(sd), farTreeMat(), pick.filter((_, i) => i % 2 === sd - 1).map(() => new THREE.Matrix4())); g.frustumCulled = false; return g; }); this.restInv = this.bones.map((b) => b.matrixWorld.clone().invert());
  }
  growPines(k) { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), u = V(), n = V(), w = V(), R = new THREE.Matrix3(), palm = this.dirOf('palm'); this.pines.forEach((x, h) => { this.pick.filter((_, i) => i % 2 === h).forEach((o, i) => { m.multiplyMatrices(this.bones[o.b].matrixWorld, this.restInv[o.b]); w.copy(o.p).addScaledVector(o.k, this.sk.uPeak.value).applyMatrix4(m); n.copy(o.n).transformDirection(m); u.copy(palm).multiplyScalar(1.1).add(n).normalize(); q.setFromUnitVectors(V(0, 1, 0), u).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), o.y)); const s = o.s * this.sc * clamp((k * 1.5 - (o.p.y + 0.06) * 1.06 - 0.2) * 3); x.setMatrixAt(i, m.compose(w, q, u.setScalar(Math.max(s, 1e-5)))); }); x.instanceMatrix.needsUpdate = true; x.visible = k > 0; }); }
  reset() { this.nk = 0; this.fd = null; this.pineK = 0; this.P.set(HAND_POSES.flat); this.pos.set(0, 0, 0); this.q.identity(); this.sc = 1; this.wp = null; this.mode_ = { nebula: 0, rock: 0 }; this.lp = { k: 0, lift: 0, r: 0.05, at: null, shake: 0, laugh: 0, two: null, lit: 1 }; for (const k of ['uFade', 'uClay', 'uHeat', 'uFrost', 'uRock', 'uGold', 'uHua']) this.sk[k].value = 0; this.sk.uLampC.value.set(HOME); if (this.nu) { this.nu.uSolid.value = 0; this.nu.uGh.value = 0; this.nu.uSoft.value = 0; this.nu.uDim.value = 1; this.nu.uVe.value = 0; this.nu.uVg.value = 1; this.nu.uVL.value.set(0.75, 0.38, 0.5).normalize(); } for (const k of ['skin']) this.mats[k].userData.u.uDissolve.value = 0; this.busy = true; }
  // —— 摆放
  /** 腕根放在哪（世界坐标） */
  at(x, y, z) { this.pos.copy(x.isVector3 ? x : Array.isArray(x) ? V(...x) : V(x, y, z)); this.wp = null; return this.touch(); }
  /** 让掌心落在这一点（会随手势与朝向自动反推腕的位置） */
  palmAt(p) { this.wp = vec(p).clone(); return this.touch(); }
  scale(s) { this.sc = s; return this.touch(); }
  /** 朝向：fingers 五指指向，palm 掌心朝向（世界方向）。托人：aim([0,.1,-1],[0,1,0]) */
  aim(fingers, palm) { const y = vec(fingers).clone().normalize(), z = vec(palm).clone(); z.addScaledVector(y, -z.dot(y)).normalize(); const x = V().crossVectors(y, z); this.q.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); return this.touch(); }
  /** 在现有朝向上再转（度，世界轴，YXZ 次序） */
  rot(x = 0, y = 0, z = 0) { if (Array.isArray(x)) [x, y, z] = x; this.q.premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(x * D, y * D, z * D, 'YXZ'))); return this.touch(); }
  // —— 手势
  /** 现成手势，k 为混入权重：rest flat relax hold cup bud peaks(五行山专用) pinch press release point fist */
  pose(name, k = 1) { const a = HAND_POSES[name]; if (!a) throw new Error(`巨掌没有手势「${name}」，有：${Object.keys(HAND_POSES).join(' ')}`); for (let i = 0; i < N; i++) this.P[i] += (a[i] - this.P[i]) * k; return this.touch(); }
  /** 逐指：{ thumb,index,mid,ring,pinky: [根,中,末]度 或 0..1, spread 张开(-1 并拢..1 大张), yaw:[五指左右摆], oppose 拇指对掌度, hollow 掌窝度, wrist:[屈,偏] }，只改写到的 */
  pose5(o, k = 1) {
    const P = this.P, put = (i, v) => { P[i] += (v - P[i]) * k; };
    FIN.forEach((f, i) => { let v = o[f]; if (v === undefined) return; if (typeof v === 'number') v = curl(i, v); for (let j = 0; j < 3; j++) put(i * 3 + j, v[j]); });
    if (o.yaw) o.yaw.forEach((v, i) => put(YAW + i, v)); if (o.spread !== undefined) [-14, -9, -1, 7, 13].forEach((v, i) => { P[YAW + i] += v * o.spread * k; });
    if (o.oppose !== undefined) put(OP, o.oppose); if (o.hollow !== undefined) put(HOL, o.hollow); if (o.wrist) { put(WR, o.wrist[0]); put(WR + 1, o.wrist[1]); } if (o.fan !== undefined) put(FAN, o.fan); return this.touch();
  }
  /** 活着的感觉：五指极轻地起伏。k 幅度（度） */
  breathe(t, k = 1) { for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) this.P[i * 3 + j] += wob2(t * 0.35, i * 3 + j) * k * (j ? 1.4 : 1); return this.touch(); }
  // —— 质地与灯
  /** 掌中灯：k 0..1；r 灯的大小（手长为 1）；lift 沿掌心方向再抬多少；at 直接给世界坐标；halo 光晕半径（灯半径的倍数，默认 16）；haze 蒙在手前面的暖雾 0..2；shake 0..1 细碎的颤；lit 照在手上的光是灯芯的几成（默认 1；人还小、眼光还弱时让灯芯亮着、手别一片橘）；laugh 笑抖 -1..1，直接喂 common.js 的 giggle(t,t0)：位置、大小、亮度一起跟着它；two [世界点, 世界点] 灯先分成两粒（他的两只眼） */
  lamp(k, o = {}) { Object.assign(this.lp, o); this.lp.k = k; return this.touch(); }
  /** 质地：'gold' 暗金佛掌（默认） | 'nebula' 女娲的星云手（k 0..1，中间是皮肤散成星） | 'rock' 五行山（同 rock(k)） */
  mode(name, k = 1, o) { if (name === 'nebula') this.nk = k; else if (name === 'rock') this.rock(k, o); else { this.nk = 0; this.sk.uRock.value = 0; } return this; }
  /** 灯色。只有两种场合：默认的橘红（家里那盏灯）；补天时石心的星光请传 0xfff0d0 一类的白金 */
  lampColor(c) { this.sk.uLampC.value.set(c); return this; }
  /** 前臂往下化进黑里 0..1（全景里手从虚空中伸出来） */
  fade(k) { this.sk.uFade.value = k; return this; }
  /** 岩化 0..1：从腕根沿手指往上，石块顶破皮肤长出来；1 = 五行山。o: heat 石缝透出的橘红 0..1，frost 落霜 0..1，pines 松树 0..1（默认跟着长） */
  rock(k, o = {}) { this.sk.uRock.value = k; this.sk.uHeat.value = o.heat ?? 0; this.sk.uFrost.value = o.frost ?? 0; this.pineK = o.pines ?? k; return this.touch(); }
  /** 前臂往哪边去（世界方向，自腕指向肘）；不给就顺着手直直接下去。手接在别人身上时用 */
  forearm(dir) { this.fd = dir ? vec(dir).clone().normalize() : null; return this.touch(); }
  /** 皮色：0 冷青铜（默认，掌心里只有他的眼睛是暖的） → 1 从前的暗金朱底 */
  gold(k = 1) { this.sk.uGold.value = k; return this; }
  clay(k = 1) { this.sk.uClay.value = k; return this; }
  touch() { this.busy = true; return this; }
  // —— 解算
  solve() {
    if (!this.busy) return; this.busy = false; const P = this.P, b = this.by, E = new THREE.Euler(), Q = new THREE.Quaternion();
    const turn = (o, x, y, z) => { E.set(x * D, y * D, z * D, 'ZYX'); o.quaternion.copy(o.userData.q).multiply(Q.setFromEuler(E)); };
    turn(b.fore, 0, 0, 0); turn(b.palm, P[WR], 0, P[WR + 1]); turn(b.mcR, P[HOL] * 0.45, 0, 0); turn(b.mcP, P[HOL], 0, -P[HOL] * 0.25); b.mcR.position.copy(b.mcR.userData.p).x -= 0.03 * P[FAN]; b.mcP.position.copy(b.mcP.userData.p).x -= 0.085 * P[FAN];
    // 指根弯下去以后，左右摆要改成绕指轴摆弯曲面，五指才能向中间聚
    FIN.forEach((f, i) => { for (let j = 0; j < 3; j++) { const x = P[i * 3 + j], w = j ? 0 : P[YAW + i], a = x * D, z = w * Math.cos(a), y = (i === 0 && j === 0 ? P[OP] : 0) - w * Math.sin(a); turn(b[f + j], x, y, z); const h = b[f + j + 'h']; if (!j) { const q = FANP[i], e = P[FAN]; for (const u of [b[f + j], h]) u.position.copy(u.userData.p).add(V(q[0] * e, q[1] * e, q[2] * e)); } h.quaternion.copy(h.userData.q).slerp(b[f + j].quaternion, 0.5); } });
    if (this.fd) { // 前臂另有去处：转前臂骨，再把掌骨反转回来，手不动
      const l = this.fd.clone().applyQuaternion(this.q.clone().invert()); if (this.flip) l.x *= -1; const a = V(0, -1, 0).angleTo(l), q = new THREE.Quaternion().setFromUnitVectors(V(0, -1, 0), l); if (a > 1.45) q.slerp(new THREE.Quaternion(), 1 - 1.45 / a); b.fore.quaternion.multiply(q); b.palm.quaternion.premultiply(q.invert());
    }
    if (P[FAN] > 0) { // 五行山的拇指要立起来当第五座峰
      b.palm.updateWorldMatrix(true, true); const y = V(-0.10, -0.04, 1).normalize(), z = V(-1, 0.45, 0), T = b.thumb0; z.addScaledVector(y, -z.dot(y)).normalize(); const w = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V().crossVectors(y, z), y, z)), pw = T.parent.getWorldQuaternion(new THREE.Quaternion()), pq = b.palm.getWorldQuaternion(new THREE.Quaternion());
      const old = T.quaternion.clone(), qn = pw.invert().multiply(pq).multiply(w); T.quaternion.slerp(qn, P[FAN]); const H = b.thumb0h; if (H && H.parent === T.parent) H.quaternion.copy(H.userData.q).slerp(qn, P[FAN] * 0.6);
    }
    const r = this.hand; r.quaternion.copy(this.q); r.scale.set(this.flip ? -this.sc : this.sc, this.sc, this.sc); r.position.copy(this.pos); r.updateMatrixWorld(true);
    if (this.wp) { r.position.add(this.wp.clone().sub(this.raw('palm'))); r.updateMatrixWorld(true); }
    const A = this.sk.uCapA.value, B = this.sk.uCapB.value, p = V(), q = V(), s = this.sc; this.sk.uSize.value = s;
    this.seg.forEach(([a, c, ra, rb, e], i) => { b[a].getWorldPosition(p); b[c].getWorldPosition(q); if (e < 1) q.lerpVectors(p, q, e); const pk = this.sk.uRock.value * sm(0, 0.6, P[FAN]), j = i % 3; A[i].set(p.x, p.y, p.z, ra * s * (0.94 + pk * [0.55, 0.2, 0.15][j])); B[i].set(q.x, q.y, q.z, rb * s * (0.94 + pk * [0.2, 0.15, 0][j])); }); this.sk.uPeak.value = sm(0, 0.6, P[FAN]);
    const cap = (i, bone, u, v, ra, rb) => { p.set(...u).applyMatrix4(b[bone].matrixWorld); q.set(...v).applyMatrix4(b[bone].matrixWorld); A[i].set(p.x, p.y, p.z, ra * s); B[i].set(q.x, q.y, q.z, rb * s); };
    cap(15, 'palm', [0.05, 0.05, -0.012], [0.1, 0.48, -0.016], 0.062, 0.055); cap(16, 'palm', [0, 0.05, -0.012], [-0.01, 0.48, -0.018], 0.06, 0.055); cap(17, 'palm', [-0.05, 0.05, -0.002], [-0.145, 0.42, -0.004], 0.06, 0.046); cap(18, 'fore', [0, -0.45, 0], [0, 0.02, 0], 0.13, 0.08);
    const L = this.lp, lp = (this.lampPos ||= V()); if (L.at) lp.copy(vec(L.at)); else { const c = V(); for (let i = 0; i < 5; i++) c.add(this.raw('tip' + i)); c.multiplyScalar(0.2); lp.copy(this.raw('palm')).lerp(c, 0.55).addScaledVector(this.dirOf('palm'), L.lift * s); }
    if (L.shake) lp.addScaledVector(this.dirOf('palm'), Math.sin(U.uTime.value * 31) * 0.004 * L.shake * s); if (L.laugh) lp.add(V(0.016 * L.laugh, 0.011 * Math.abs(L.laugh), 0).multiplyScalar(s)); this.sk.uLampP.value.set(lp.x, lp.y, lp.z, L.k * (L.lit ?? 1) * (1 + 0.45 * L.laugh) * (1 + (L.shake ? Math.sin(U.uTime.value * 37 + 1) * 0.16 * L.shake : 0)));
  }
  raw(name) { const m = /^tip(\d)$/.exec(name); if (m) return this.by[FIN[+m[1]] + 'Tip'].getWorldPosition(V()); if (name === 'palm') return V(0.0, 0.3, 0.05).applyMatrix4(this.by.palm.matrixWorld); if (name === 'wrist') return this.by.palm.getWorldPosition(V()); const o = this.by[name]; if (!o) throw new Error('巨掌没有这个点：' + name); return o.getWorldPosition(V()); }
  /** 世界坐标：palm 掌心，tip0..tip4 拇食中无小五个指尖，wrist 腕，lamp 灯，或骨名（index1 = 食指中节关节…） */
  point(name) { this.solve(); return name === 'lamp' ? this.lampPos.clone() : this.raw(name); }
  dirOf(name) { return (name === 'fingers' ? V(0, 1, 0) : V(0, 0, 1)).transformDirection(this.by.palm.matrixWorld); }
  /** 此刻掌心朝向 'palm' 或五指方向 'fingers' */
  dir(name = 'palm') { this.solve(); return this.dirOf(name); }
  commit() {
    this.solve(); const nk = this.nk; this.neb.visible = nk > 0.001; if (this.neb.visible) { this.nu.uNk.value.set(nk, nk * (1 - 0.8 * this.nu.uVe.value), nk * (1 - 0.6 * this.nu.uVe.value), 4.2); this.dust.material.uniforms.uK.value = nk * this.nu.uDim.value * (1 - 0.75 * this.nu.uVe.value); } const du = this.mats.skin.userData.u; du.uDissolve.value = nk > 0 && nk < 1 ? nk : 0; du.uDissolveCol.value.setRGB(0.5, 1.2, 2.2);
    const L = this.lp, lk = this.sk.uLampP.value.w; this.wroot.visible = lk > 0.001 && L.r > 0; if (this.wroot.visible) { const s = this.sc; this.lu.uK2.value = lk / Math.max(L.lit ?? 1, 0.01); this.hz.value = L.haze ?? 1; this.wroot.position.copy(this.lampPos); const r = L.r * s * 7 * (1 + 0.22 * L.laugh); this.core.scale.setScalar(r); this.core.position.set(0, 0, 0); this.core2.visible = !!L.two; if (L.two) { this.core2.scale.setScalar(r); this.core.position.copy(vec(L.two[0])).sub(this.lampPos); this.core2.position.copy(vec(L.two[1])).sub(this.lampPos); } this.halo.scale.setScalar(L.r * s * (L.halo ?? 16)); this.haze.scale.setScalar(L.r * s * (L.halo ?? 16) * 0.6); }
    if (this.pines) this.growPines(this.pineK > 0.05 && this.sk.uRock.value > 0 ? this.pineK : 0);
    const r = this.sk.uRock.value, p = this.parts; if (p.rock) { p.rock.visible = r > 0.001; } p.skin.visible = r < 0.999 && nk < 0.999; { const g = p.skin.material === this.mats.skin ? this.pi.tong : this.pi.old; if (p.skin.geometry !== g) p.skin.geometry = g; p.skin.userData.lod = g === this.pi.tong ? false : undefined; /* 减了面的手投影子，明暗交界会啃出一排尖牙，指节褶也成了锯齿：青铜手不减面 */ } if (r > 0) this.sk.uFade.value = Math.max(this.sk.uFade.value, r);
  }
}
defineActor('foshou', (stage) => new Foshou(stage));
export { Foshou };
export { HUA as HUA_GLSL };
export { LAMP as LAMP_GLSL }; // 掌灯的遮挡光公式：别的山石要被同一盏灯照亮时直接拿去拼着色器（src/sets/kit/wuxingshan.js）
