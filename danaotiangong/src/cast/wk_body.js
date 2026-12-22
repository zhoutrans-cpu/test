// 悟空身上的毛、皮、尾巴梢与藤叶裙。脸和头归 wk_d.js，这里一概不碰头部部件。
// 三层叠出来的毛：皮（bodyMat 的同族，毛区已经是毛色）→ 壳层毛（1–3 厘米，肚皮短、背与前臂外侧长）→ 毛束（卡片，6–18 厘米，破剪影）。
// 三层用同一条配色式子 mao()，按静止姿态的位置算，所以层与层之间没有色差。
// 毛束的弯：每片整片刚性跟骨头，着色器里再按“重力在这根骨头里朝哪儿 + 这一处皮肤刚才动得多快 + 风”三样把梢往外推；往肉里推的那部分去掉，所以不会扎进身子。
import * as THREE from 'three';
import { mat } from '../engine/mat.js';
import { decodeMesh } from '../lib/meshbin.js';
import { INDEX } from '../lib/skeleton.js';
import { CH } from '../engine/actor.js';
import { clamp } from '../lib/util.js';
import { v3, D2R } from '../engine/ik.js';
import * as K from './kit.js';
import { LENG, RR } from './hou_mao.js';
import bytes from '../assets/mesh/wk_body.bin';

const C = (c) => ({ value: new THREE.Color(c) }), F = (x) => ({ value: x }), BONE = `
#ifdef USE_SKINNING
mat4 getBoneMatrix( const in float i );
#endif
`;
/** 身上哪儿是哪儿：都按静止姿态。tl 尾巴 am 手臂(肩头 0 → 腕 1) ub 上背与肩 */
const ZONE = /* glsl */`
float sr(float a, float b, float x){ x=clamp((x-a)/(b-a),0.,1.); return x*x*(3.-2.*x); } /* 允许 a>b 的 smoothstep：规范里那样写是未定义的 */
float wTail(vec3 p){ return max(sr(-.138,-.165,p.z)*step(.6,p.y),sr(-.08,-.1,p.z)*sr(.06,.035,abs(p.x))*sr(.81,.78,p.y)*step(.6,p.y)); }
float wBack(vec3 p){ return sr(.055,-.05,p.z+(abs(p.x)-.1)*.35)*smoothstep(.5,.72,p.y); }
float wPale(vec3 p, float w){ float ax=abs(p.x); return w*(1.-step(.5,ax))*step(.105,p.y)*(1.-smoothstep(1.07,1.15,p.y))*(1.-.6*smoothstep(.14,.2,ax)); }
float wTailU(vec3 p){ return clamp(asin(clamp((-p.z-.075)/.614,0.,1.))*.6667,0.,1.); }`;
/* 配色：背深金、肩梢亮金、腹部浅米；h 0 根 1 梢，pale 浅毛的程度，rv 每撮的随机数 */
const MAO = /* glsl */`
uniform vec3 uMa, uMb, uMc, uMd;
vec3 mao(vec3 p, float h, float pale, float rv){
  float tl=wTail(p), bk0=wBack(p)*(1.-tl), sh=smoothstep(.09,.2,abs(p.x))*smoothstep(.88,1.08,p.y)*(1.-tl), leg=1.-smoothstep(.2,.62,p.y);
  float n=vnoise(p*vec3(66.,24.,66.))*.55+vnoise(p*140.)*.45; float k=.44+.15*(n-.5)-bk0*.34-leg*.1+sh*.12+(rv-.5)*.24; k+=h*(.36+.26*sh-.12*leg); k-=.16*max(1.-smoothstep(.05,.3,p.y),smoothstep(.44,.62,abs(p.x)))*(1.-tl); k-=.24*sr(.14,.06,p.y); k-=.24*sr(.14,.06,p.y);
  float u=wTailU(p); k=mix(k,.24+.2*(n-.5)+(rv-.5)*.2+h*(.18+.1*u+.3*smoothstep(.45,.9,u))+.1*smoothstep(.55,1.,u),tl);
  vec3 c=mix(uMa,uMb,smoothstep(0.,.45,k)); c=mix(c,uMc,smoothstep(.45,.95,k)); c=mix(c,uMd,pale*(.55+.35*h)); return c; }`;
const MU = () => ({ uMa: C(0x5e3216), uMb: C(0x9c6629), uMc: C(0xd3a058), uMd: C(0xe4c290) });

// —————————————————————————————— 皮。掌心脚心是矿物朱砂透出来的肉色，与脸同一个色号；指节、指缝有深浅
// 手上的皮：灰褐偏粉，不是一只红手套。手内坐标与雕刻里的 hp 同一套（a 沿指尖、z 向拇指侧、nn 向掌心，单位 0.09 米），指节横纹、指腹纹都按它落位；
// 纹路用解析梯度直接写斜率，特写里不起方格；离远了各自按线距淡掉。jt 每根指头的 [中节, 末节, 指尖] 在哪，与 wukong.mjs 的 FG / TH 对得上
const HAND_SURF = `void hand(inout Surf s, inout vec3 sk, vec3 p, vec4 bk, float cr, float w){ float m=sign(p.x); vec3 hd=vec3(.6414*m,-.7644,.0677), hn=vec3(-.766*m,-.6428,0.), q=(p-vec3(.5976*m,.6173,.006))/.09; float a=dot(q,hd), z=q.z, nn=dot(q,hn);
  bool th=z>.56; vec3 jt=z>.26?vec3(1.36,1.62,1.86):z>-.015?vec3(1.44,1.73,2.):z>-.29?vec3(1.37,1.635,1.88):vec3(1.17,1.373,1.56); float zc=z>.26?.43:z>-.015?.133:z>-.29?-.18:-.48, nc=.01+.055*clamp((a-jt.x)/(jt.y-jt.x),0.,1.)+.12*clamp((a-jt.y)/(jt.z-jt.y),0.,1.); vec3 ax=hd, sx=vec3(0.,0.,1.); float x=a;
  if(th){ ax=normalize(hd*.868+vec3(0.,0.,.496)); sx=normalize(cross(hn,ax)); x=dot(vec2(a-.68,z-.76),vec2(.868,.496)); zc=0.; jt=vec3(0.,.24,.46); nc=.22; }
  float pal=smoothstep(-.03,.05,nn-nc), fin=th?smoothstep(-.12,.05,x):smoothstep(jt.x-.36,jt.x-.2,a), j1=exp(-pow((x-jt.x)/.07,2.)), j2=exp(-pow((x-jt.y)/.052,2.)), j=max(j1,j2*.9)*(1.-pal);
  float ph=x*330.+(vnoise(p*150.)-.5)*6.+z*9., wl=lod(590.); s.g+=ax*(.34*cos(ph)*j*wl)*w; float ln=(.5-.5*sin(ph))*j*wl; /* 指节背上的横褶 */
  float e=th?dot(q-.68*hd-vec3(0.,0.,.76),sx):z-zc; vec2 k=vec2(x-jt.z+.13,e*1.3); float r=length(k)+1e-4, pad=pal*smoothstep(jt.y+.05,jt.y+.11,x)*lod(1100.); s.g+=(ax*k.x+sx*k.y)/r*(.20*cos(r*640.+(vnoise(p*260.)-.5)*3.))*pad*w; /* 指腹上一圈圈的纹 */
  vec3 c=mix(vec3(.42,.245,.16),vec3(.40,.205,.14),pal); c*=.86+.28*vnoise(p*vec3(110.,60.,110.)); c=mix(c,vec3(.40,.16,.11),.45*fin*pal); c*=1.-.24*max(j1,j2)*(1.-pal)-.30*ln; c=mix(c,vec3(.13,.058,.038),cr*.9); c*=mix(vec3(.42,.24,.2),vec3(1.),smoothstep(.1,.9,bk.x));
  { float mk=smoothstep(.03,.75,bk.z)*lod(950.)*(1.-pal*.8), b0=a*7.+vnoise(p*60.)*2.5; float s1=vnoise(vec3((z+a*.12)*150.,nn*150.,b0)), s2=vnoise(vec3((z-a*.10)*210.+7.,nn*210.,b0*1.4+3.)); float mo=max(smoothstep(.60,.80,s1),.8*smoothstep(.62,.82,s2)); c*=1.-.38*mk*smoothstep(.55,.25,s1); c=mix(c,vec3(.66,.42,.205),mo*mk*.85); } /* 伏在手背上的短毛是画上去的：一丝丝顺着指头走。壳层毛正对着镜头时只看得见一个个断头，成了黑点，只留给轮廓 */
  float hk=smoothstep(.2,.36,z)*(1.-smoothstep(.80,1.02,a)); /* 虎口那片皮薄，照指尖那样透光就是一块粉红的肉：压到和手背一样 */ sk=mix(sk,c,w); s.sss=mix(s.sss,vec3(.30,.085,.045)*(.35+.65*fin*(1.-hk)),w); s.rough+=(.07*ln-.05*pad)*w; }
`;
// 捏东西时指腹被压平：右手拇指、食指的指腹各是一块垫子，压下去的那一层往两边挤。uPress 0 松手 → 1 捏紧（nieTao 自己会给）。落点与 common.js 的 PAD 同一处
const PRESS = `if(uPress>0.&&p.x<-.55&&p.y>.3) for(int i=0;i<2;i++){ vec3 A=i==0?vec3(-.6857,.4845,.0556):vec3(-.6341,.529,.0978), o=i==0?vec3(.9664,-.2488,-.0638):vec3(.8069,-.589,-.0432), q=p-A; float h=dot(q,o); vec3 l=q-o*h; float r=length(l), w=1.-smoothstep(.0045,.0088,r), a=-.0014*uPress, e=(r-.0056)/.0021;
  if(h>-.008){ float k=smoothstep(a-.0004,a+.0008,h)*w; p+=o*(max(h-a,0.)*-.9*w); p+=l/max(r,1e-4)*.0010*uPress*exp(-e*e)*smoothstep(-.006,-.001,h); n=normalize(mix(n,o,.8*k*uPress)); } }`;
const skinM = (share, mu, o) => { const m = mat({
  color: 0xffffff, roughness: 0.8, bake: true, sss: 0x5a1c10, uniforms: { ...share, ...mu, uSkin: C(o.skin), uBlush: C(o.blush), uPress: F(0), uJia: F(0) }, vdecl: 'uniform float uPress;', vert: PRESS, decl: `${K.STATE}${ZONE}${MAO}${K.KEEP}${YIN}uniform vec3 uSkin, uBlush; uniform float uJia; float gJia=0.;${HAND_SURF}`,
  surf: `float fk=smoothstep(.25,.75,bk.z+(vnoise(p*vec3(620.,260.,620.))-.5)*.6+(vnoise(p*95.)-.5)*.35); float st=vnoise(p*vec3(300.,120.,300.))*lod(150.)+.5*(1.-lod(150.));
    vec3 fc=mao(p,0.,wPale(p,bk.w),.5)*(.5+.5*st);
    float bl=bk.w*(1.-smoothstep(.85,.95,bk.w)), cr=sr(.52,.3,bk.y), kn=smoothstep(.54,.74,bk.y); vec3 sk=mix(uSkin,uBlush,clamp(.08+bl*.34,0.,.6))*(.88+.2*vnoise(p*70.)); sk=mix(sk,uBlush*.36,cr*.85); sk=mix(sk,uSkin*vec3(1.04,.86,.76),kn*.42); sk*=mix(vec3(.46,.23,.2),vec3(.86),smoothstep(.12,.95,bk.x));
    s.rough=.5+.1*vnoise(p*240.); s.sss=uSkin*vec3(.32,.09,.06); float hw=smoothstep(.55,.62,abs(p.x))*step(.3,p.y); if(hw>0.) fk=mix(fk,smoothstep(.62,1.12,bk.z+.22*(vnoise(vec3(p.x*sign(p.x)*766.+p.y*643.,(p.x*sign(p.x)*.643-p.y*.766)*110.,p.z*900.))-.5)),hw); /* 毛从手腕到指节是一丝丝疏下去的 */ if(hw>0.) hand(s,sk,p,bk,cr,hw); s.col=mix(sk,fc,fk); s.rough=mix(s.rough,.92,fk); s.sss=mix(s.sss,fc*vec3(.35,.2,.1),fk); s.g*=1.-fk; s.h=st*.001*fk+(vnoise(p*760.)*.00007+vnoise(p*vec3(300.,300.,300.))*.00012)*(1.-fk)*(1.-.6*hw); s.rim=.4+.25*hw;
    if(uJia>0.&&hw>.5){ vec3 e=vec3(abs(p.x),p.yz)-vec3(.64532,.53161,.10112); float l=length(vec3(dot(e,vec3(-.3467,.4132,.8421))/.00396,dot(e,vec3(-.8069,-.5890,-.0432))/.00238,dot(e,vec3(.4781,-.6945,.5377))/.00616)), j=uJia*(1.-smoothstep(1.06,1.20,l)); s.col*=1.-.72*j; s.rim*=1.-j; s.sss*=1.-j; s.rough=mix(s.rough,1.,j); s.ao*=1.-.8*j; gJia=uJia*(1.-smoothstep(1.35,1.70,l)); } /* 大拇指甲沟的立面背着光会挑出一块白三角：沟里压成一圈暗缝，沟沿上比旁边皮肉还亮的那一点在 fin 里封顶 */
    bodyState(s,p,wp,n,bk,fk*.5);`,
  fin: 'outgoingLight=keep(outgoingLight,totalEmissiveRadiance,S.col,.5*(1.-.85*uYin),.015*(1.-.7*uYin)); if(uYin>0.) outgoingLight=yue(outgoingLight,totalEmissiveRadiance,uYin); if(gJia>0.) outgoingLight*=mix(1.,min(1.,.030/max(dot(outgoingLight,vec3(.3,.55,.15)),1e-4)),gJia);',
}); delete m.userData.depth; return m; }; // 指腹压平一毫米，影子里看不出来：不为它多要一种影子材质

// —————————————————————————————— 壳层毛
const LEN = 'maoLen(p,n,bk)*bk.z*(.35+.65*bk.z)', FLOW = 'maoFlow(p)';
const FUR_DECL = `${ZONE}
float maoLen(vec3 p, vec3 n, vec4 bk){ float ax=abs(p.x), tl=wTail(p); vec2 ad=vec2(.643,-.766); float arm=smoothstep(.2,.26,ax), out1=dot(vec2(sign(p.x)*n.x,n.y),vec2(.766,.643))*.5-n.z*.35;
  float a=mix(.4+.34*wBack(p)+.3*smoothstep(.12,.18,ax)*smoothstep(1.02,1.1,p.y), (.34+.5*smoothstep(-.1,.6,out1))*(1.-.5*smoothstep(.5,.59,ax)), arm); a=mix(a,(.36+.36*sr(.3,-.7,n.z)+.16*smoothstep(0.,.8,sign(p.x)*n.x))*(1.-.4*sr(.2,.1,p.y)), sr(.66,.56,p.y)*(1.-arm));
  a=mix(a,.8,smoothstep(.585,.66,ax)*step(.3,p.y)); /* 手背上的毛软、伏着，要够长才看得出是丝，短了就是一片黑点 */a*=1.-.22*wPale(p,bk.w); a=mix(a,.42+.58*wTailU(p),tl); return a*(.82+.36*vnoise(p*34.)); }
vec3 maoFlow(vec3 p){ float m=sign(p.x), arm=smoothstep(.17,.25,abs(p.x)); vec3 b=mix(vec3(p.x*3.,-1.,-.2),vec3(m*.64,-.77,-.16),arm); vec3 t=mix(vec3(0.,.7,-.72),vec3(0.,-.95,-.3),sr(-.42,-.7,p.z)); return mix(b,t,wTail(p)); }`;
/** 守色：灯怎么照都还是金棕的猴，不跟着灯一块儿变橘 */
const FINB = RR + 'outgoingLight=lengRim(outgoingLight,S.col,rr,1.,0.); vec3 kp=keep(outgoingLight,totalEmissiveRadiance,S.col,.5*(1.-.9*uYin),.012*(1.-.7*uYin)); outgoingLight=mix(keepFur(kp,totalEmissiveRadiance),kp,max(gStone,.92*uYin)); outgoingLight=yue(outgoingLight,totalEmissiveRadiance,uYin);', YIN = LENG + 'uniform float uYin; vec3 yue(vec3 c, vec3 emit, float k){ vec3 r=max(c-emit,0.); float l=dot(r,vec3(.3,.55,.15)); return mix(r,l*vec3(.80,.98,1.18),.4*k)*(1.-.22*k)+emit; }'; // yue：与 wk_d.js 那条同一个意思 // 裹着石皮的地方不夹色相，灰就是灰
const furM = (geo, share, mu, len, dens, clump) => K.furOn(geo, { color: new THREE.Color(0xffffff), userData: { u: share } }, {
  length: len, density: dens, clump, lean: 0.95, rim: 2.6, dark: 0.52, sss: 0x8a4a18, tip: 0xffffff, comb: FLOW, mask: LEN, uniforms: { ...mu, uYin: share.uYin }, decl: FUR_DECL, frag: MAO + K.KEEP + YIN, fin: FINB, colorGLSL: 'c=mao(p,h*min(.9,.25+vFl*1.35),wPale(p,bk.w),id)*(.8+.36*id);', faceGLSL: `s.rim*=.3+1.*vFl;
    /* 手背：毛要稀下去，不是短下去。越往指头，留下的丝越少，丝之间露着皮；最底下那层实心的绒底也跟着让开，不然像长了一片苔 */
    float hq=smoothstep(.565,.63,abs(p.x))*step(.3,p.y); if(hq>0.){ float cv=smoothstep(.02,1.,bk.z); s.a*=mix(1.,h<.001?smoothstep(.72,1.,cv)*.85:1.-smoothstep(cv*.8,cv*.8+.1,t.g+.12*(1.-cv)),hq); if(s.a<.06) discard; float l=dot(s.col,vec3(.35,.5,.15)); s.col=mix(s.col,mix(vec3(l),s.col,.74)*mix(2.,1.15,smoothstep(0.,.7,h)),hq); s.ao=mix(s.ao,1.,.75*hq); s.a*=mix(1.,smoothstep(.55,.22,abs(dot(normalize(n),V))),hq*smoothstep(1.02,.9,cv)); if(s.a<.05) discard; }`,
});

// —————————————————————————————— 毛束
const HAIR_V = `${BONE}uniform vec3 uLag[7]; uniform float uLimp, uPuff, uArmF; varying vec3 vHt; varying float vUp; ${ZONE}
vec3 lagAt(vec3 p){ if(wTail(p)>.5) return uLag[6]; float l=step(0.,p.x); if(abs(p.x)>.27) return mix(uLag[2],uLag[1],l); if(p.y<.52) return mix(uLag[4],uLag[3],l); return mix(uLag[5],uLag[0],smoothstep(.68,.95,p.y)); }
/* 推梢：q 静止姿态下的点，t 毛流，o 朝外，L 毛长，v 根梢，k 软硬。返回位移 */
float gUp=0.; /* 毛流有几分是逆着重力的（倒挂时近 1），HAIR_VERT 拿它收短 */
vec3 sway(vec3 p, vec3 t, vec3 o, vec3 wp0, float L, float v, float k){
  mat3 M=mat3(modelMatrix);
#ifdef USE_SKINNING
  mat4 fb=getBoneMatrix(skinIndex.x)*skinWeight.x+getBoneMatrix(skinIndex.y)*skinWeight.y+getBoneMatrix(skinIndex.z)*skinWeight.z+getBoneMatrix(skinIndex.w)*skinWeight.w; M=M*mat3(fb);
#endif
  float sc=max(length(M[0]),1e-3); vec3 gr=(vec3(0.,-1.,0.)*M)/sc; float gt=dot(gr,t);
  vec3 W=lagAt(p)*9.; float g0=vnoise(wp0*2.6+vec3(uTime*1.1,0.,uTime*.7)), g1=vnoise(wp0*11.+vec3(uTime*2.3,uTime*.6,uTime*1.9)), g2=vnoise(wp0*11.+vec3(uTime*1.7+9.,uTime*.9,uTime*2.1+4.)); W+=uWind.xyz*uWind.w*(.45+.55*uWind.w)*(.06+.8*g0*g0)+vec3(g1-.5,(g2-.5)*.6+.08,g1-g2)*uWind.w*.26;
  float up=max(0.,-gt)*(1.-.93*wTail(p)); gUp=up; if(wTail(p)>.5) k*=.62; vec3 d=(W*M)/sc*k+(gr-t*gt)*.42*k+((gr-t)*.95*up*up+o*.65*up)*k; float ind=dot(d,o); d-=o*min(ind,0.)*.92; d/=1.+length(d)*mix(.75,.12,up); return d; }`;
const HAIR_VERT = `vec2 oq=bk.zw*2.-1.; vec3 ht=vec3(oq,1.-abs(oq.x)-abs(oq.y)); if(ht.z<0.) ht.xy=(1.-abs(ht.yx))*vec2(ht.x<0.?-1.:1.,ht.y<0.?-1.:1.); ht=normalize(ht+1e-5);
  float v=uv.y, L=floor(uv.x/16.)*.02+.012; float am=smoothstep(.22,.32,abs(p.x))*step(.3,p.y); { float af=mix(1.,uArmF,am); p-=ht*L*v*(1.-af); L*=af; } /* 手臂上的长毛单独收短：倒挂着抬手时它们全往下掉，会炸成一把扇子；.1 以下干脆不画 */ { float pf=uPuff-1.; p+=(ht*.75+n*.95)*L*v*pf; ht=normalize(ht+n*pf*.8); L*=uPuff; } /* 炸毛：每绺变长、往外立 */ float k=uLimp*(.35+.65*smoothstep(.02,.15,L))*(.8+.4*bk.y); vec3 d=sway(p,ht,n,wp0,L,v,k); float e=v*v*(1.4-.4*v), l2=dot(d,d), sh=.75*gUp; vUp=gUp+(uArmF<.1?9.*am:0.); p-=ht*L*v*sh; L*=1.-sh; /* 整绺倒过来垂会盖住下巴，像一挂白胡子：倒挂时只留四分之一长 */ p+=L*e*(d-ht*min(l2*.5,.45)); { /* 倒挂时腰侧的短绺会折成一截一截的白屑，让它们缩回绒里 */ float fk=smoothstep(.15,.7,dot(d,-ht))*(1.-smoothstep(.94,1.02,p.y))*step(.66,p.y)*step(abs(p.x),.2)*smoothstep(-.06,.0,p.z)*(1.-wTail(p)); p-=(ht*L*v*.8+n*.012)*fk; } /* 剩下的也贴回皮上去，只当一层乱绒 */ p-=n*L*e*.55*gUp; ht=normalize(ht+d*1.5*v); n=normalize(n-ht*dot(n,ht)*.8+1e-4);
#ifdef USE_SKINNING
  { mat4 fb=getBoneMatrix(skinIndex.x)*skinWeight.x+getBoneMatrix(skinIndex.y)*skinWeight.y+getBoneMatrix(skinIndex.z)*skinWeight.z+getBoneMatrix(skinIndex.w)*skinWeight.w; ht=mat3(fb)*ht; }
#endif
  vHt=toWorldN(ht);`;
const HAIR_SURF = `if(vUp>3.) discard; float q=fract(uv.x), id0=floor(uv.x), v=uv.y, ed=min(q,1.-q), fw=1.-smoothstep(.1,.45,fwidth(uv.x));
  float sd=vnoise2(vec2(q*8.+id0*9.,v*1.2+id0*7.))*.7+vnoise2(vec2(q*21.+3.+id0*5.,v*1.6))*.3; if(sd<smoothstep(.3,1.,v)*.62*fw+(1.-smoothstep(0.,.16,ed))*v*.45*fw) discard;
  float belly=smoothstep(.02,.1,p.z)*(1.-smoothstep(.06,.12,abs(p.x)))*smoothstep(.6,.7,p.y); vec3 c=mao(p,v*.85*(1.-.35*vUp),belly*.62*(1.-.6*vUp),bk.y); c*=.78+.44*bk.y; float st=vnoise2(vec2(q*17.+id0*3.,v*2.)); c*=mix(1.,.66+.62*st,.8*fw); c*=mix(.45,1.,bk.x);
  vec3 T=normalize(vHt+1e-5), V=normalize(cameraPosition-wp), H=normalize(V+uKeyDir+1e-4); float tl=dot(T,uKeyDir), th=dot(T,H)+(st-.5)*.24; c*=.72+.42*sqrt(max(0.,1.-tl*tl)); c+=.4*(1.-.85*vUp)*(c+.02)*pow(max(0.,1.-th*th),22.)*smoothstep(.05,.45,v)*(1.-.4*v);
  s.col=c; s.rough=.74; s.ao=mix(.4,1.,bk.x); s.sss=c*vec3(.5,.3,.14)*smoothstep(.1,.8,v)*(1.-.7*vUp); s.rim=.4*bk.x*(.35+.65*v)*(1.-.75*vUp); bk=vec4(bk.x,.5,0.,0.); bodyState(s,p,wp,n,bk,v);`;
const hairM = (share, mu, lag) => mat({ color: 0xffffff, roughness: 0.74, side: THREE.DoubleSide, bake: true, sss: 0x4a2408, uniforms: { ...share, ...mu, uLag: lag, uLimp: F(1), uPuff: F(1), uArmF: F(1) }, vdecl: HAIR_V, vert: HAIR_VERT, decl: `${K.STATE}${ZONE}${MAO}${K.KEEP}${YIN}varying vec3 vHt; varying float vUp;`, surf: HAIR_SURF, fin: FINB });

// —————————————————————————————— 藤叶。m1：0 叶 1 藤草；m2：每片叶的枯荣（小 = 新绿，中 = 老绿，大 = 枯黄）
const leafM = (share, lag) => mat({
  color: 0xffffff, roughness: 0.6, side: THREE.DoubleSide, bake: true, sss: 0x4a6a10, uniforms: { ...share, uLag: lag, uPuff: F(1) }, vdecl: HAIR_V,
  vert: 'if(bk.z<.5){ float v=uv.y; vec3 d=sway(vec3(p.x,.7,min(p.z,0.)),vec3(0.,-1.,0.),n,wp0,.1,v,.55+.4*bk.w); d/=max(1.,length(d)*.95); float e=v*v; p+=.075*e*(d+vec3(0.,dot(d,d)*.4,0.)); n=normalize(n-vec3(0.,-1.,0.)*dot(d,n)*v*.8); }', decl: K.STATE,
  surf: `if(bk.z<.5){ float x=(uv.x-.5)*2., ax=abs(x), v=uv.y, a=bk.w; float rag=(vnoise2(vec2(v*34.+a*91.,x>0.?3.:9.))-.5); if(ax>1.-.16*max(0.,rag)*smoothstep(.05,.2,v)||(a>.8&&vnoise2(uv*vec2(5.,9.)+a*70.)<.2*smoothstep(.2,.8,v))) discard;
      float mid=1.-smoothstep(.015,.06,ax*(1.2-.5*v)), ph=(v+ax*.2)*9., vf=abs(fract(ph)-.5)*2., sv=(1.-smoothstep(.0,.2,1.-vf))*(1.-smoothstep(.75,1.,ax))*lod(90.), net=smoothstep(.35,.75,vnoise2(uv*vec2(26.,44.)+a*50.));
      vec3 fresh=vec3(.17,.33,.035), old=vec3(.052,.135,.026), dry=vec3(.36,.2,.045), brn=vec3(.13,.055,.018); vec3 c=mix(fresh,old,smoothstep(.12,.42,a)); c=mix(c,dry,smoothstep(.72,.86,a)); float rot=smoothstep(.55,1.,vnoise2(vec2(v*4.+a*37.,x*2.))*.5+v*.35+ax*.3+(a-.5)*.25); c=mix(c,mix(dry,brn,smoothstep(.8,1.,ax)),rot*.85);
      c*=.74+.4*net; c*=1.-.24*(1.-smoothstep(0.,.5,1.-vf))*lod(90.); c=mix(c,c*1.5+vec3(.045,.05,.012),max(mid,sv*.5)); bool bf=!gl_FrontFacing; if(bf) c=mix(c,vec3(dot(c,vec3(.4)))*vec3(1.,1.2,.55),.2)*.75; c=mix(c,c*1.55+vec3(.03,.032,.006),smoothstep(.86,.97,ax)*.6);
      s.col=c*mix(.35,1.,smoothstep(0.,.8,bk.x)); s.rough=bf?.85:mix(.48,.8,smoothstep(.6,.9,a)); s.h=(mid*.0009-sv*.0005+net*.0002+(1.-vf)*.0003); s.sss=c*vec3(1.6,1.7,.5); s.rim=bf?.2:.45; }
    else { float w=vnoise(p*vec3(240.,240.,240.))*.5+vnoise(p*vec3(60.,420.,60.))*.5; s.col=mix(vec3(.085,.05,.02),vec3(.33,.22,.085),w)*mix(.35,1.,smoothstep(.1,.9,bk.x))*mix(.6,1.25,smoothstep(.3,.7,bk.y)); s.rough=.86; s.h=w*.0005; s.rim=.5; s.sss=vec3(.02,.01,0.); }
    bk=vec4(bk.x,.5,0.,0.); bodyState(s,p,wp,n,bk,.2);`,
});

/** 几件几何接成一件（属性相同才行）；只在建演员时做一次 */
function join(...gs) { const g = new THREE.BufferGeometry(); for (const k in gs[0].attributes) if (k !== 'iid') { const a0 = gs[0].attributes[k], T = a0.array.constructor, n = gs.reduce((s, x) => s + x.attributes[k].array.length, 0), o = new T(n); let at = 0; for (const x of gs) { o.set(x.attributes[k].array, at); at += x.attributes[k].array.length; } g.setAttribute(k, new THREE.BufferAttribute(o, a0.itemSize, a0.normalized)); } const I = []; let b = 0; for (const x of gs) { for (const i of x.index.array) I.push(i + b); b += x.attributes.position.count; } g.setIndex(I); g.computeBoundingSphere(); return g; }

/** 给身体换皮换毛。在 wukongDef 末尾调用：披挂会照着这里的部件与材质去裁肘弯 */
export function shen(def, { o, body }) {
  const G = decodeMesh(bytes).geos, bu = body.userData.u, share = {}; for (const k of ['uGrey', 'uChest', 'uCrack', 'uDust', 'uFrost', 'uSoot', 'uCheek', 'uChestP', 'uCheekP', 'uCheekC']) share[k] = bu[k]; share.uYin = bu.uYin ??= { value: 0 }; // 夜里冷光下身上的毛放掉几成守色（wk_d.js 每帧按场子里的光来定）
  const mu = MU(), lag = { value: Array.from({ length: 7 }, () => new THREE.Vector3()) }, skin = skinM(share, mu, o), hair = hairM(share, mu, lag), leaf = leafM(share, lag), { geos, mats } = def;
  for (const k of ['trunk', 'hand', 'foot', 'tail', 'torso', 'uarm', 'farm', 'thigh', 'shin']) mats[k] = skin; mats.nail = mat({ color: 0x8a5a44, roughness: 0.4, specularIntensity: 0.45, rim: 0.3, bake: true, sss: 0x3a1a0c, uniforms: { ...share, uJia: { value: 0 } }, vdecl: 'uniform float uJia;', vert: 'if(uJia>0.){ vec2 q=abs(bk.zw*2.-1.); p-=n*.0003*uJia*smoothstep(.62,.95,max(q.x,q.y)); }', decl: K.STATE + K.KEEP + 'uniform float uJia;', surf: `float al=bk.z, cx=bk.w*2.-1., jia=uJia*smoothstep(.62,.95,max(abs(cx),abs(al*2.-1.))); /* uJia（默认 0）：掐桃的大特写里把甲缘往甲床里压一点、不给高光；大拇指甲沟的立面同时压暗（见 skinM） */ vec3 c=mix(vec3(.330,.170,.112),vec3(.215,.118,.074),smoothstep(.12,.70,al)); /* 甲床透着肉色，越往前角质越厚、越褐；再深就成了指尖上贴的一片黑瓜子 */
    c=mix(c,vec3(.44,.32,.21),smoothstep(.80,.93,al)*.75); c*=1.-.35*smoothstep(.55,1.,abs(cx)); float rd=vnoise2(vec2(bk.w*26.,al*1.5)); c*=.86+.28*rd; s.col=c; s.rough=.3+.16*rd; s.sss=vec3(.30,.115,.05)*(1.-.4*al); s.h=rd*.00006*lod(700.); s.rough=mix(s.rough,1.,jia); s.rim*=1.-jia; s.sss*=1.-jia; bk=vec4(bk.x,.5,0.,0.); bodyState(s,p,wp,n,bk,0.);`, fin: 'outgoingLight=keep(outgoingLight,totalEmissiveRadiance,S.col,.5,.01);' }); // 半透的角质：顺着甲长有极细的纵纹，前缘一线发白
  const refur = (k, src) => { const m = new THREE.SkinnedMesh(src.geometry, src.material); m.castShadow = false; m.receiveShadow = true; m.renderOrder = 1; geos[k] = m; };
  const ft = furM(G.pB, share, mu, 0.041, 430, 0.3); refur('f_trunk', ft); for (const k of ['torso', 'uarm', 'farm', 'thigh', 'shin']) if (geos['f_' + k]) refur('f_' + k, { geometry: geos['f_' + k].geometry, material: ft.material });
  geos.f_hand = furM(geos.f_hand.geometry, share, mu, 0.0125, 1700, 0.3); geos.f_tail = furM(geos.f_tail.geometry, share, mu, 0.04, 460, 0.3);
  geos.mao = join(G.mB, G.mT); geos.maoD = join(G.mE, G.mT); geos.maoL = G.mT; mats.mao = mats.maoD = mats.maoL = hair; def.shen = { G, leaf, lag }; def.parts = { ...def.parts, mao: { cast: false }, maoD: { cast: false }, maoL: { cast: false } };
  def.looks = { ...def.looks, bare: [...def.looks.bare, 'mao'] }; return def;
}
/** 披挂并进来以后：换藤叶，给各套行头配上露得出来的那份毛束 */
export function shenDress(def) {
  const { G, leaf } = def.shen; for (const k of ['ye', 'cao']) { def.geos[k] = G[k]; def.mats[k] = leaf; }
  const add = { dasheng: 'maoD', bagua: 'maoD', lu: 'maoL' }; def.looks = Object.fromEntries(Object.entries(def.looks).map(([k, l]) => [k, add[k] ? [...l.filter((x) => x !== 'mao'), add[k]] : l])); return def;
}

// —————————————————————————————— 动：身上七处各拴一个看不见的小重物，重物落在后面多少，那一片毛梢就往后飘多少
const DRV = [['chest', [0, 1.0, -0.14]], ['foreL', [0.52, 0.72, -0.02]], ['foreR', [-0.52, 0.72, -0.02]], ['shinL', [0.095, 0.2, -0.03]], ['shinR', [-0.095, 0.2, -0.03]], ['hips', [0, 0.7, -0.05]], ['tail7', [0, 1.06, -0.68]]];
export function shenSkills(w) {
  const lag = w.def.shen.lag.value, D = DRV.map(([b, p]) => ({ i: INDEX[b], p, g: v3(), x: v3(), v: v3() })), t1 = v3(), _p = new THREE.Vector3(), step = w.simStep, reset = w.simReset;
  const aim = () => { for (const d of D) { w.skin(t1, d.i, d.p); _p.set(...t1).applyMatrix4(w.root.matrixWorld); d.g[0] = _p.x; d.g[1] = _p.y; d.g[2] = _p.z; } }, out = () => D.forEach((d, k) => { const a = d.x[0] - d.g[0], b = d.x[1] - d.g[1], c = d.x[2] - d.g[2], l = Math.hypot(a, b, c), s = l > 0.16 ? 0.16 / l : 1; lag[k].set(a * s, b * s, c * s); });
  w.simReset = function () { reset.call(w); aim(); for (const d of D) { for (let j = 0; j < 3; j++) { d.x[j] = d.g[j]; d.v[j] = 0; } } out(); };
  w.simStep = function (dt) { step.call(w, dt); aim(); const h = dt / 3; for (const d of D) { for (let n = 0; n < 3; n++) for (let j = 0; j < 3; j++) { d.v[j] = (d.v[j] + (d.g[j] - d.x[j]) * 120 * h) / (1 + 9 * h); d.x[j] += d.v[j] * h; } const e = Math.hypot(d.x[0] - d.g[0], d.x[1] - d.g[1], d.x[2] - d.g[2]); if (e > 0.5) for (let j = 0; j < 3; j++) { d.x[j] = d.g[j] + (d.x[j] - d.g[j]) * 0.5 / e; } } out(); };
  return w;
}

// —————————————————————————————— 体态：猴不是缩小的人。常用的几个站坐姿势在这里换成他自己的：膝微屈、胯往后坐、背弓、头从肩前探出来、两手在身前垂着、尾巴翘成 S
// 只换悟空自己的，姿势库不动。头的世界位置照原姿势锁住（误差 2 厘米内），导演按旧姿势定的机位都还对得上。
const HAND = [18, 16, 14, 30, 26, 38, 32, 3], APE = { // d 叠加：lean 俯 spine 弓；y 头允许比原来低几米；legs 脚跟着胯往后收多少；arm 盖掉原来的手臂；S 尾梢往回翻几度
  stand: { lean: 2, spine: 10, y: 0, legs: -0.05, S: 100, tail: { lift: 12, curl: 150, side: 14 }, armL: { p: [0.16, -0.8, 0.36], pole: [0.55, -0.35, -1], wrist: [22, 0], hand: HAND }, armR: { p: [0.14, -0.87, 0.2], pole: [0.5, -0.3, -1], wrist: [14, 0], hand: HAND } },
  neutral: { lean: 3, spine: 11, y: -0.008, legs: -0.05, S: 100, tail: { lift: 12, curl: 150, side: 10 }, armL: { p: [0.17, -0.85, 0.26], pole: [0.5, -0.3, -1], wrist: [18, 0], hand: HAND }, armR: { p: [0.17, -0.85, 0.26], pole: [0.5, -0.3, -1], wrist: [18, 0], hand: HAND } },
  relaxed: { lean: 1, spine: 6, y: -0.002, legs: -0.03, S: 100, armR: { p: [0.15, -0.84, 0.26], pole: [0.5, -0.3, -1], wrist: [18, 0], hand: HAND } },
  proud: { lean: 2, spine: 5, y: -0.008, legs: 0, S: 100, tail: { lift: 26, curl: 150, side: 30 } }, sit: { lean: 3, spine: 10, y: -0.008, legs: 0, S: 90 }, squat: { S: 100 },
  // 只动尾巴：库里这几个姿势的尾巴会翻过头顶搭到脸前（单色细尾时不显眼，蓬起来以后就是一团毛堵在嘴上），改成往身侧甩出去
  cheer: { S: 90, tail: { lift: 26, curl: 130, side: 34 } }, crane: { S: 90, tail: { lift: 34, curl: 150, side: -30 } }, scratch: { S: 100, tail: { lift: 30, curl: 160, side: 34 } }, tiptoe: { S: 90, tail: { lift: 34, curl: 150, side: 24 } }, perch: { S: 100, tail: { lift: 34, curl: 150, side: -26 } },
  shoulder: { S: 90, tail: { lift: 24, curl: 150, side: 26 } }, lean_staff: { S: 90 }, lookout: { S: 90 }, spell: { S: 90, tail: { lift: 34, curl: 150, side: 22 } },
};
export function shenPose(w) {
  const base = { pose: w.pose, seq: w.seq, tail: w.tail, reset: w.reset }, B = {}, h = INDEX.head, t0 = v3(), LL = w.LL, over = { L: 0, R: 0 }; let flick = 0, hL = 0, hS = 0;
  for (const [n, o] of Object.entries(APE)) {
    base.reset.call(w); w.alive(0); base.pose.call(w, n); w.resolve(); for (let j = 0; j < 3; j++) t0[j] = w.pos[h][j];
    for (const s of ['armL', 'armR']) if (o[s]) base.pose.call(w, { [s]: o[s] }); if (o.tail) base.tail.call(w, o.tail);
    const Sx = w.S; if (o.lean !== undefined) { Sx[CH.lean] += o.lean; Sx[CH.spine] += o.spine; Sx[CH.head] -= o.lean + o.spine; Sx[CH.legLp + 2] += o.legs; Sx[CH.legRp + 2] += o.legs; }
    if (o.lean !== undefined) for (let i = 0; i < 4; i++) { w.dirty = true; w.resolve(); Sx[CH.hips + 1] += (t0[1] + o.y - w.pos[h][1]) / LL; Sx[CH.hips + 2] += (t0[2] + 0.008 - w.pos[h][2]) / LL; }
    const m = new w.S.constructor(Sx.length); for (let i = 0; i < Sx.length; i++) if (i < CH.expr) m[i] = 1; B[n] = { v: w.S.slice(), m, S: o.S, lean: o.lean || 0, spine: o.spine || 0 };
  }
  const own = (p) => (typeof p === 'string' && B[p]) || p;
  // 导演写的手臂方向是按“胸口没弓”量的（胸口坐标）；背一弓，那套方向就跟着往下栽十来度，手会够不着、贴到镜头上。
  // 所以记着这会儿胸口多弓了几度（hL、hS），解手臂时把导演写的 p、肘向、指向、掌向先转回去；姿势自带的手臂不转
  const fade = (k) => { hL *= 1 - k; hS *= 1 - k; }, ovr = (s, k) => { for (const c of s === 'LR' || s === 'both' ? 'LR' : s) over[c] += (1 - over[c]) * clamp(k); }, bend = (p, k) => {
    const q = clamp(k), c = own(p); if (c !== p) { hL += (c.lean - hL) * q; hS += (c.spine - hS) * q; over.L *= 1 - q; over.R *= 1 - q; return; }
    if (typeof p === 'string' || p.base) { fade(q); over.L *= 1 - q; over.R *= 1 - q; return; } if (p.lean) hL *= 1 - q; if (p.spine) hS *= 1 - q; if (p.armL) ovr('L', q); if (p.armR) ovr('R', q); };
  const arm0 = w.arm, solve0 = w.solveArm, keep = new Float64Array(8);
  w.arm = function (s, o, k = 1) { if (s !== 'LR' && s !== 'both' && (o.p || o.fingers || o.pole)) ovr(s, k); return arm0.call(w, s, o, k); };
  w.solveArm = function (s, ...x) {
    const Sx = w.S, a = 'arm' + s, g = -(hL + hS) * over[s] * (1 - clamp(Sx[CH[a + 'root']])) * (Math.PI / 180); if (Math.abs(g) < 1e-3) return solve0.call(w, s, ...x); const at = [CH[a + 'p'], CH[a + 'pole'], CH[a + 'fing'], CH[a + 'palm']]; let n = 0;
    for (const i of at) { const y = Sx[i + 1], z = Sx[i + 2], gg = i === at[0] ? g * (1 - clamp(Sx[CH[a + 'hd']])) : g, c = Math.cos(gg), q = Math.sin(gg); keep[n++] = y; keep[n++] = z; Sx[i + 1] = y * c - z * q; Sx[i + 2] = y * q + z * c; }
    solve0.call(w, s, ...x); n = 0; for (const i of at) { Sx[i + 1] = keep[n++]; Sx[i + 2] = keep[n++]; }
  };
  w.pose = function (p, k = 1) { bend(p, k); const c = own(p); if (c !== p) flick += (c.S - flick) * clamp(k); else if (k > 0 && (typeof p === 'string' || p.base)) flick *= 1 - clamp(k); return base.pose.call(w, c, k); };
  w.seq = function (t, keys, o) { const on = keys.filter((x) => t >= x[0]).pop() || keys[0]; if (on) bend(on[1], o?.k ?? 1); return base.seq.call(w, t, keys.map((x) => { const c = own(x[1]); return c === x[1] ? x : [x[0], c, ...x.slice(2)]; }), o); };
  w.tail = function (o, k = 1) { if (o.curl !== undefined) flick *= 1 - clamp(k); return base.tail.call(w, o, k); };
  w.reset = function () { base.reset.call(w); w.S.set(B.stand.v); w.dirty = true; flick = B.stand.S; hL = B.stand.lean; hS = B.stand.spine; over.L = over.R = 0; return w; };
  // 尾巴的 S：引擎的尾形只有一道弯，这里把后半截往反方向翻回去。导演自己写了 tail({curl}) 就照他的
  const ts = w.strands.tail, f0 = ts.follow, ax = new THREE.Vector3(), d = new THREE.Vector3(), c = [0, 0, 0], q = [0, 0, 0];
  ts.follow = function () {
    f0.call(ts); if (flick < 1 || w.X?.path) return; const g = ts.g, n = ts.n; ax.setFromMatrixColumn(w.root.matrixWorld, 0).normalize(); for (let j = 0; j < 3; j++) q[j] = c[j] = g[j];
    for (let i = 1; i < n; i++) { const u = (i - 0.5) / (n - 1), k = clamp((u - 0.42) / 0.58), a = -flick * k * k * (3 - 2 * k) * Math.PI / 180, o = i * 3; d.set(g[o] - q[0], g[o + 1] - q[1], g[o + 2] - q[2]).applyAxisAngle(ax, a); for (let j = 0; j < 3; j++) { q[j] = g[o + j]; c[j] += d.getComponent(j); g[o + j] = c[j]; } }
  };
  w.reset(); return w;
}
