// 悟空的脸·定稿「乙骨丙神」。身体、披挂、本事都在 wukong.js；这里给头部网格、脸上的颜色、眼睛、鬃毛、神态表，以及每帧重摆眼皮与眉的 rig。
// · 脸色不靠顶点遮罩：头、眼皮、壳层毛、鬃毛都按静止姿态的位置（头心为原点、头高为 1）逐像素算同一套颜色，所以皮与皮、皮与毛之间没有边。
// · 眼皮与眉的顶点在 CPU 上按神态直接摆（算式在 wk_d_lids.js，雕刻时也用它），这样笑眼才弯得成月牙、合眼才有折、抬眉才贴着额头走而不撞冠箍。
// 用法：makeWukong(stage, FACE_D)。这个文件不许 import wukong.js（那边要反过来用它）。
import * as THREE from 'three';
import { mat } from '../engine/mat.js';
import { CH } from '../engine/actor.js';
import { INDEX } from '../lib/skeleton.js';
import { YAN } from '../engine/globals.js';
import { clamp, hash, smooth } from '../lib/util.js';
import { v3, qt, vsub, vadd, vnorm, qmul, qrot, qconj, qeul, D2R } from '../engine/ik.js';
import { STATE, KEEP, stateU, furOn } from './kit.js';
import { decodeMesh } from '../lib/meshbin.js';
import * as Lid from './wk_d_lids.js';
import { LENG, RR } from './hou_mao.js';
import head from '../assets/mesh/wk_d.bin';

const HEAD_K = 1.16, C = (c) => ({ value: new THREE.Color(c) }), F = (x) => ({ value: x });
const PAL = { zhu: 0x9c3420, tao: 0xdc8f69, nai: 0xeeb490, line: 0x0d0403, brow: 0x2e1509, browT: 0x7a3e14, furD: 0x6b3818, furM: 0xa06a2c, furL: 0xcf9c55, furP: 0xe2c08c };

/** 位置 → 颜色。f：头心为原点、头高为 1 的坐标 */
const FACE_GLSL = LENG + /* glsl */`
uniform vec4 uFc; uniform vec3 uZhu, uTao, uNai, uInk, uBrowC, uFurD, uFurM, uFurL, uFurP; uniform float uCore, uFlush, uDi, uBin, uYin, uGen; uniform vec4 uMian;
/* 月光底下的毛：毛色里几乎没有蓝，光再冷照上去也还是红褐。夜里眼睛本来就看不出颜色，替它收掉三成饱和、往冷里带一点、压暗两成 */
vec3 yue(vec3 c, vec3 emit, float k){ vec3 r=max(c-emit,0.); float l=dot(r,vec3(.3,.55,.15)); return mix(r,l*vec3(.80,.98,1.18),.4*k)*(1.-.22*k)+emit; }
vec3 wkF(vec3 p){ return (p-uFc.xyz)/uFc.w; }
/* 桃心：两瓣在眉上，当中一个美人尖，下面收到颏。负=脸里。与 sculpt/chars/wk_d.mjs 的 heart 同一条式子 */
float wkHeart(vec2 f){ float a=abs(f.x), l=length(vec2((a-.165)/.178,(f.y-.035)/.18))-1., w=length(vec2(a/.262,(f.y+.17)/.248))-1.; float h=max(.35-abs(l-w),0.)/.35; return min(l,w)-h*h*.0875; }
float wkG(vec2 f, float a, float b, float rx, float ry){ vec2 d=vec2((abs(f.x)-a)/rx,(f.y-b)/ry); return exp(-dot(d,d)); }
/* 叠晕：把连续的浓淡压成三档，档间留软边，像壁画一遍一遍罩上去的 */
float wkStep(float v){ return mix(v,.5*smoothstep(.14,.42,v)+.5*smoothstep(.55,.86,v),.3); }
/* 脸皮三档：朱砂从眉骨外侧斜着晕到颧骨，像在太阳底下晒出来的，不是描了一圈的眼影；鼻梁、两颊浅桃，嘴吻一圈更浅的暖肤色 */
vec3 wkSkin(vec3 p, vec3 f){
  float n=vnoise(p*64.)-.5, n2=vnoise(p*190.)-.5; float a=abs(f.x);
  vec2 e0=vec2(a-.262,f.y-.0); e0=vec2(e0.x*.94+e0.y*.34,e0.y*.94-e0.x*.34)/vec2(.1,.17); float eye=.41*exp(-dot(e0,e0))+.34*wkG(f.xy,.2,.055,.13,.075)+.26*wkG(f.xy,.0,-.05,.05,.09)+.3*wkG(f.xy,.2,-.17,.09,.055); eye*=.96+.22*(vnoise(vec3(f.xy*13.,2.))-.4)+.35*n;
  float muz=exp(-pow(length(vec2(a/.178,(f.y+.29)/.128)),2.2));
  float v=clamp(.46+.62*eye-.75*muz+n*.12+n2*.05,0.,1.); v=wkStep(v);
  vec3 c=mix(uNai,uTao,smoothstep(0.,.5,v)); c=mix(c,uZhu,smoothstep(.5,1.,v));
  c=mix(c,vec3(.62,.13,.08),.5*wkG(f.xy,0.,-.15,.042,.032)+.34*wkG(f.xy,.05,-.08,.022,.035)); /* 鼻头与内眼角带血色 */
  c=mix(c,vec3(.72,.24,.16),(.26+.5*uFlush)*wkG(f.xy,.2,-.18,.08+.03*uFlush,.05+.03*uFlush)); /* 苹果肌一点血色；uFlush 憋着、笑着的时候涨红 */
  c*=1.-.3*smoothstep(.66,.8,vnoise(p*260.))*lod(260.)*(wkG(f.xy,.16,-.13,.12,.05)+.7*wkG(f.xy,0.,-.07,.05,.05)); /* 鼻梁两侧几点晒斑 */
  return c; }
/* 眼线的小尾巴：从外眼角往外往上挑出去的一小笔 */
float wkWing(vec3 f){ vec3 e=vec3(abs(f.x)-.18,f.y+.052,f.z-.192); float r=length(e)+1e-5, az=atan(e.x,e.z+1e-5), y=e.y/r; float t=(az-1.1)/.3; float w=.032*(1.-clamp(t,0.,1.))*smoothstep(-.2,.15,t)+.003; return (1.-smoothstep(w*.7,w*1.15+.004,abs(y-(.315+.1*t+.13*t*t))))*step(-.12,t)*(1.-smoothstep(.85,1.,t))*step(-.05,e.z+.1); }
/* 口腔：唇边到里头的交界逐像素算（顶点遮罩只管深处），张嘴时唇线才是干净的一道，不是锯齿 */
uniform vec4 uLip; float wkMouth(vec3 f, float m){ float a=abs(f.x), q=a*a, k=uLip.x+q*(uLip.y+q*(uLip.z+q*uLip.w))-f.z, w=a/.168; float sy=-.294+.038*pow(min(w,1.2)+1e-4,2.3), dy=abs(f.y-sy-(.42-f.z)*.17); float s=smoothstep(.014,.026,k)*(1.-smoothstep(.02+.14*max(k,0.),.03+.15*max(k,0.),dy))*step(w,1.); return max(s,smoothstep(.4,.8,m)*smoothstep(.03,.05,k)); }
/* 毛色：脸边桃金，往外浅金，再往外赤金。h 0 根 1 梢 */
vec3 wkFur(vec3 p, vec3 f, float h){ float d=wkHeart(f.xy), g=smoothstep(-.16,.1,f.z); float near=(1.-smoothstep(.02,.46,d))*g; float v=vnoise(p*26.);
  vec3 c=mix(uFurM,uFurL,smoothstep(.15,1.,h)*.75+(v-.5)*.25); c=mix(uFurD,c,max(smoothstep(-.25,.5,h+(v-.5)*.3),near*.8)); /* 贴着脸的那一圈根部不压深，不然耳前到鬓角一到侧光里就是一块灰褐 */ c=mix(c,mix(mix(uFurL,uTao,.35),uFurP,.3+.7*h),near*.85); c=mix(c,mix(uTao,uFurP,.5),(1.-smoothstep(-.1,.17,d))*g*.85); return mix(c,uInk,wkWing(f)*.9); }
/* 出炉的脸：脸颊斜着一道，是自己拿手背蹭的，起笔重收笔散；其余薄薄一层灰，眼周一圈是眯着眼没熏着的，干净。x 道子 y 薄灰 */
float wkStr(vec2 q, vec2 a, vec2 b, float w){ vec2 d=b-a; float t=clamp(dot(q-a,d)/dot(d,d),0.,1.), r=length(q-a-d*t); float side=dot(q-a,vec2(-d.y,d.x))/length(d); float br=vnoise2(vec2(side*85.,t*3.5)); float core=(1.-smoothstep(w*.30,w*1.05,r+w*.45*(br-.5)))*smoothstep(-.05+.6*t*t,.42+.5*t*t,br+.45*(1.-t)); return max(core,.62*(1.-smoothstep(w*.35,w*1.9,r))*(1.-.45*t)); } /* 道子外头还有一圈晕开的灰，没有这圈就像贴上去的一片 */
float wkBlot(vec2 q, vec2 c, vec2 r){ vec2 e=(q-c)/r; return exp(-dot(e,e)*1.3); }
vec2 wkAsh(vec3 f){ vec2 q=f.xy+(vec2(vnoise(f*14.),vnoise(f*14.+9.))-.5)*.035; float k=max(wkStr(q,vec2(.325,-.175),vec2(.135,-.245),.056),.8*wkBlot(q,vec2(-.325,.055),vec2(.045,.075))); float n=.7+.9*vnoise(f*23.+2.)*vnoise(f*9.); float bl=max(max(wkBlot(q,vec2(.0,-.13),vec2(.065,.05))*.95,wkBlot(q,vec2(-.27,-.20),vec2(.12,.095))),wkBlot(q,vec2(.05,-.345),vec2(.11,.05))*.9); k=max(k,bl*n); /* 鼻头、右腮、下巴、右鬓角各蹭着一团。眉毛上方和眼尾不许有灰：那儿的灰是一条一条的，特写里读成多长了半条眉、眼角多一道皱纹 */
  float r=length(vec2(abs(q.x)-.18,q.y+.052)*vec2(1.,1.12)); k*=smoothstep(.108,.15,r); return vec2(min(k,1.)*smoothstep(-.02,.1,f.z),smoothstep(.12,.24,r)*(.55+.45*vnoise(f*9.+2.))*(1.-.6*exp(-dot(q-vec2(0.,-.18),q-vec2(0.,-.18))/.018))); }
/* 瞳心烧起来的那几场（uCore）灯贴在脸前：皮色只收一点点。橙光交给 KEEP 去守，这里收狠了脸就成了灰紫的死肉 */
vec3 wkCool(vec3 c){ float l=dot(c,vec3(.35,.5,.15)); return mix(c,mix(c,vec3(l),.15)*vec3(.9,.88,.88),uCore*.35); }
/* 面光：跟着头走的一盏极弱的米金光，只在算他自己脸的时候加上，所以照不到别人、没有影子、也不多一盏灯。uMian.xyz 朝哪儿来（世界），w 多强（rig 每帧按这张脸缺多少光来定） */
vec3 mian(vec3 p, vec3 N, vec3 alb, float ao){ float w=max(dot(N,uMian.xyz)*.72+.28,0.); vec3 f=wkF(p); float d=wkHeart(f.xy);
  /* 鬓：耳前到颧骨后面那一条朝着侧面，前后两边都亮、独它黑，看着像脏了一块。毛是互相透光的，把脸上收到的光分一点给它 */
  float bin=smoothstep(-.1,.08,d)*(1.-smoothstep(.45,1.1,d))*smoothstep(-.34,-.1,f.z)*(1.-smoothstep(.16,.3,f.z))*smoothstep(.95,.4,dot(N,uMian.xyz));
  return alb*vec3(1.,.86,.7)*(uMian.w*w*w*ao*smoothstep(-.14,.14,f.z)+uBin*bin); }
`;
/** 守色（见 kit.js 的 KEEP）：皮收六成、毛收六成再夹色相；瞳心烧着的时候多守一点、暗面多给一点本色 */
const MIAN = 'if(uMian.w+uBin>0.) outgoingLight+=mian(vPos,inverseTransformDirection(normal,viewMatrix),S.col,bAo); ', FIN = RR + 'if(S.rough>.75) outgoingLight=lengRim(outgoingLight,S.col,rr,smoothstep(.75,.9,S.rough),min(1.,uGen*40.)); ' + MIAN + 'outgoingLight=keep(outgoingLight,totalEmissiveRadiance,S.col,(.5+.25*uCore)*(1.-uYin*(.3+.45*smoothstep(.75,.9,S.rough))),(.012+.045*uCore)*uDi); if(S.rough>.75) outgoingLight=mix(outgoingLight,keepFur(outgoingLight,totalEmissiveRadiance),smoothstep(.75,.9,S.rough)*(1.-gStone)*(1.-.9*uYin)); if(uYin>0.) outgoingLight=yue(outgoingLight,totalEmissiveRadiance,uYin*(.7+.3*smoothstep(.75,.9,S.rough)));', /* 毛：冷轮廓光先收、先乘毛色；uGen 是发根的一点暖底光（rig 每帧按主光的冷暖定） */ FINH = RR + 'outgoingLight=lengRim(outgoingLight,S.col,rr,1.,min(1.,uGen*40.)); ' + MIAN + 'outgoingLight+=S.col*vec3(1.15,.82,.42)*(uGen*(.4+.6*bAo)*(1.-uTint.a)); vec3 kp=keep(outgoingLight,totalEmissiveRadiance,S.col,(.66+.1*uCore)*(1.-.9*uYin),(.018+.03*uCore)*uDi*(1.-.7*uYin)); outgoingLight=mix(keepFur(kp,totalEmissiveRadiance),kp,max(gStone,.92*uYin)); outgoingLight=yue(outgoingLight,totalEmissiveRadiance,uYin);';
const HEAD_SURF = `vec3 f=wkF(p); float d=wkHeart(f.xy), g=smoothstep(0.,.13,f.z), in0=wkMouth(f,bk.w);
  float fz=vnoise(vec3(f.x*60.,f.y*60.,f.z*18.))-.5; float fk=max(1.-g,smoothstep(-.06,.24,d+fz*.18))*(1.-in0);
  { vec2 e=vec2(abs(f.x)-.18,f.y+.052); float b0=max(bk.x,.006), ur=smoothstep(.25,.2,length(e))*step(.05,f.z)*smoothstep(-.21,-.15,f.y+.5*max(0.,abs(f.x)-.06)); ur*=1.-smoothstep(.75,.2,length((vec2(abs(f.x),f.y)-vec2(.03,-.2))/vec2(.06,.05))); bk.x=mix(bk.x,1.,ur); bk.y=mix(bk.y,.5,ur); s.ao=mix(1.,1./b0,ur);
    float fl=smoothstep(.02,-.12,d)*g*(1.-in0)*(1.-smoothstep(1.,.6,length((vec2(abs(f.x),f.y)-vec2(.028,-.2))/vec2(.035,.03)))); float b1=max(bk.x,.006); bk.x=mix(bk.x,max(bk.x,.86),fl); bk.y=mix(bk.y,max(bk.y,.46),fl); s.ao=max(s.ao,mix(1.,max(1.,.86/b1),fl)); } /* 鼻翼两侧的沟别烘得太黑，再落点烟灰就成了一脸褶子，人显老 */ /* 眼眶边上不要烘出来的暗圈，那圈暗由眼皮自己画 */
  vec3 sk=wkSkin(p,f); sk=mix(sk,uZhu*.75,.35*exp(-pow((f.y+.052-.171*.7)/.028,2.))*smoothstep(.02,.09,abs(f.x))*(1.-smoothstep(.24,.33,abs(f.x)))*g); sk=mix(sk,uInk,wkWing(f)*.96);
  sk*=mix(vec3(.52,.3,.26),vec3(1.),smoothstep(.1,.9,bk.x))*mix(.86,1.06,smoothstep(.3,.65,bk.y)); sk=mix(wkCool(sk),vec3(.16,.02,.022)*(.35+.65*bk.x),in0);
  float st=fbm2(p.xz*300.+p.y*60.)*lod(150.), dn=vnoise(vec3(p.x*1500.,p.y*420.+p.z*300.,p.z*1500.))*lod(700.); vec3 fc=wkFur(p,f,.12+.33*(1.-smoothstep(.05,.5,d))*g)*(.6+.7*st);
  sk*=1.+.09*(dn-.5)*(1.-in0); if(uSoot>0.&&in0<1.){ vec2 as=wkAsh(f)*min(vec2(1.),uSoot*vec2(2.,2.9))*(1.-in0); as.y*=.62*(1.-fk); vec3 hui=vec3(.048,.031,.021); sk=mix(sk,vec3(dot(sk,vec3(.3,.5,.2)))*vec3(.80,.60,.48),as.y*.72); sk=mix(sk,hui,as.x*.85); fc=mix(fc,hui,as.x*.75); } s.col=mix(sk,fc,fk); float wet=wkG(f.xy,0.,-.165,.04,.03)*step(.3,f.z); s.rough=mix(mix(.46+.2*vnoise(p*95.),.36,wet),.92,fk); s.sss=mix(sk*vec3(.5,.17,.12)+vec3(.04,.004,.0),fc*vec3(.4,.24,.1),fk)*(1.-in0)*(1.-.25*uCore);
  if(uChest>0.) s.emit+=sk*vec3(1.1,.88,.6)*uChest*.3*smoothstep(.1,-.8,n.y)*smoothstep(-.1,.2,f.z)*(1.-in0); /* 怀里的光从领口漏上来，照着下巴 */ s.h=st*.0012*fk+(dn*.0002+vnoise(p*330.)*.00012)*(1.-fk)*(1.-in0); s.rim=mix(.62*mix(1.,.2,wkG(f.xy,.05,-.19,.05,.06)),.45,fk)*(1.-in0); bodyState(s,p,wp,n,bk,fk*.5); if(uSoot>0.){ float so=smoothstep(1.-uSoot*.8,1.3-uSoot*.8,vnoise(p*14.+7.)*.6+vnoise(p*47.)*.35+.15), sw=1.-smoothstep(.115,.19,length(vec2(abs(f.x)-.18,f.y+.052))); s.col*=mix(1.,mix(1.,.80+.10*vnoise(p*90.),min(uSoot*uSoot*2.8,1.))/mix(1.,.16,so),sw*(1.-in0)); } /* 身上那层烟熏的斑是大块的，落在眼皮上就是一只眼一团黑圆点。眼睛周围换成匀匀一层薄灰，左右一样，往外羽化回去 */ s.col*=1.-.72*in0*min(uDust,1.);`;
/* 眼皮：与皮同色；上睑再罩一层朱，越近眼线越沉；折里压暗；眼线是全脸最重的墨 */
const LID_SURF = `vec3 f=wkF(p); vec3 f1=f; float gai=0.; { vec2 e=vec2(abs(f.x)-.18,f.y+.052); float r=length(e)+1e-5; gai=uUp*(1.-smoothstep(.07,.165,r)); f1.xy+=e/r*max(0.,.122-r)*vec2(f.x<0.?-1.:1.,1.); } /* 颜色取眼眶边上那一圈的：笑起来下睑拱上去，是脸蛋顶上来，不是一片红布盖上来 */ vec3 c=wkSkin(p,f1); c=mix(c,mix(uTao,uZhu,.26),.8*gai); /* 合上眼时盖住眼珠的那块：匀匀一层浅朱。照搬眼眶外上角的浓朱会成两团红，像眼皮肿了 */ float v=uv.y/16.; c=mix(c,uZhu*.95,uUp*(.22+.3*smoothstep(8.,34.,uv.x))*(1.-smoothstep(.55,1.,v)));  c=mix(c,mix(uTao,uZhu,.12+.4*smoothstep(.35,.95,uv.x/36.))*vec3(1.,.95,.92),(1.-uUp)*.85*(1.-smoothstep(4.5,10.,uv.y))); c=mix(c,uZhu,(1.-uUp)*(1.-smoothstep(1.5,5.,uv.y))*.35*smoothstep(4.,24.,uv.x)); c=mix(c,uInk,wkWing(f)*.96*step(1.5,uv.y)); c*=mix(vec3(.4,.2,.17),vec3(1.),smoothstep(.2,1.,bk.x));
  float ln=smoothstep(.35,.65,bk.z); float dl=(1.-uUp)*smoothstep(.55,.95,uv.x/36.)*(1.-smoothstep(2.2,3.2,uv.y)); ln=max(ln,dl*.9); float dn=vnoise(vec3(p.x*1500.,p.y*420.+p.z*300.,p.z*1500.))*lod(700.); if(uSoot>0.){ vec2 as=wkAsh(f)*min(vec2(1.),uSoot*vec2(2.,2.9)); as.y*=.62; c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*vec3(.80,.60,.48),as.y*.72); c=mix(c,vec3(.048,.031,.021),as.x*.85); } /* 下睑一直铺到脸蛋上，灰也得接着抹过去 */ s.col=mix(wkCool(c)*(1.+.09*(dn-.5)),uInk,ln);
  s.rough=mix(.56,.95,ln); s.sss=(s.col*vec3(.5,.17,.12)+vec3(.04,.004,.0))*(1.-ln)*(1.-.25*uCore); s.rim=.62*(1.-ln); s.h=dn*.00007*(1.-ln); bk=vec4(1.,.5,0.,0.); bodyState(s,p,wp,n,bk,0.); if(uSoot>0.){ float so=smoothstep(1.-uSoot*.8,1.3-uSoot*.8,vnoise(p*14.+7.)*.6+vnoise(p*47.)*.35+.15), sw=1.-smoothstep(.115,.19,length(vec2(abs(f.x)-.18,f.y+.052))); s.col*=mix(1.,mix(1.,.80+.10*vnoise(p*90.),min(uSoot*uSoot*2.8,1.))/mix(1.,.16,so),sw); } /* 身上那层烟熏的斑是大块的，落在眼皮上就是一只眼一团黑圆点。眼睛周围换成匀匀一层薄灰，左右一样，往外羽化回去 */`;
/** 眼：琥珀金虹膜占满眼裂，深色外圈，向心纹理，下半圈透亮；瞳仁大。uEye/uCore 点亮时只亮虹膜，瞳仁与外圈始终深。高光是画上去的，跟着眼珠走，永远不压在瞳仁正中：上睑一低，就沿着瞳仁的边往外滑、缩小、变暗；只剩一条缝时化成贴着上睑的一道细长光 */
const EYE_SURF = `float sd=sign(p.x); uv.x-=sd*.055; vec2 L=sd>0.?uLm.xy:uLm.zw; float r=length(uv), a=atan(uv.y,uv.x+1e-5), aa=fwidth(r)+.01, k=r/uIr; vec2 dr=vec2(cos(a),sin(a));
  float fib=vnoise(vec3(dr*6.,k*1.1))*.45+vnoise(vec3(dr*17.,k*1.8))*.35+vnoise(vec3(dr*42.,k*2.6))*.2*lod(220.);
  vec3 hot=vec3(1.,.2,.045), ic=mix(uIris,hot,uCore*smoothstep(.95,.3,k-uCore*.35)); vec3 dk=ic*vec3(.5,.34,.2), lt=mix(ic*vec3(1.35,1.4,1.3)+vec3(.05,.03,0.),hot*1.3,uCore*.8);
  vec3 ir=mix(lt,ic,smoothstep(.42,.72,k)); ir=mix(ir,dk,smoothstep(.62,.95,k)*.75); ir*=.55+.95*smoothstep(.2,.8,fib); float low=smoothstep(.25,-.75,uv.y/uIr); ir*=.66+1.45*low;
  float ring=smoothstep(.84,.97,k); ir*=1.-.95*ring; float pu=smoothstep(uPu-aa,uPu+aa+.015,r); ir=mix(vec3(.006,.003,.002),ir,pu);
  float inI=1.-smoothstep(uIr-aa*1.2,uIr+aa*1.2,r); vec3 sc=uScl*mix(vec3(1.),uSclR,smoothstep(.6,.95,r)); sc=mix(sc,mix(vec3(.3,.055,.04),uScl*vec3(.86,.66,.58),uCar),smoothstep(-.55,-.72,uv.x*sd)); sc*=mix(1.,.45,smoothstep(.62,.9,uv.x*sd)); s.col=mix(sc,ir,inI);
  float sh=mix(.22,1.,smoothstep(.02,.3,L.x-uv.y))*mix(.75,1.,smoothstep(-.02,.1,uv.y-L.y)); s.col*=sh*(1.-.6*uCore*inI); s.rough=mix(.42,.7,uCore); s.ao=mix(.8,.35,inI);
  s.emit+=s.col*mix(.02,.2+.25*uLow,inI); s.emit+=(ic*uEye*(.2+1.2*fib)*(.35+.9*low)*inI*pu*(1.-.95*ring)+ic*uEye*exp(-max(k-1.,0.)*9.)*.08*(1.-inI))*sh;
  float gap=L.x-L.y, lw=max(smoothstep(.27,.02,L.x-.2),uLow), hy=clamp(L.x-.2-.07*lw,L.y+.1,mix(.27,.1,uLow)), hr=mix(.1,.075,lw), slit=smoothstep(.42,.28,gap); vec2 hc=vec2(-sqrt(max(.13+.05*lw+.05*uLow-hy*hy,.02)),hy); hc=mix(hc,vec2(-.2,L.x-.085),slit); float q1=length((uv-hc)/mix(vec2(1.,1.12),vec2(2.6,.42),slit))/hr*.1, q2=length(uv-vec2(.2,hy-.4)); float hk=smoothstep(.1,.22,gap);
  s.emit+=uSpark*vec3(1.,.95,.86)*(mix(2.1,1.8,lw)*(1.-smoothstep(.088-aa,.1+aa,q1))+.9*(1.-.5*lw)*(1.-smoothstep(.035-aa,.045+aa,q2)))*hk;`;
/** 鬃与眉的毛片：切向写在 bk.zw（八面体编码），法线来自整束火苗，所以整团毛一起受光，不是一根根稻草 */
const HAIR_V = `varying vec3 vHt;
#ifdef USE_SKINNING
mat4 getBoneMatrix( const in float i );
#endif
`;
const HAIR_VERT = `vec2 oq=bk.zw*2.-1.; vec3 ht=vec3(oq,1.-abs(oq.x)-abs(oq.y)); if(ht.z<0.) ht.xy=(1.-abs(ht.yx))*vec2(ht.x<0.?-1.:1.,ht.y<0.?-1.:1.); ht=normalize(ht+1e-5);
  float v=uv.y; if(uSoot>0.&&uSway>.5){ float cz=smoothstep(.40,.56,vnoise(p*23.+3.)), ck=min(1.,uSoot*2.6)*cz*smoothstep(.45,1.,v); vec3 sd=normalize(cross(ht,n)+1e-4); p+=(n*.6+sd*(step(.5,bk.y)*2.-1.))*.013*ck*ck-ht*.020*ck; ht=normalize(ht+(n+sd)*1.2*ck); } /* 烤过的毛梢缩短、打卷 */ float wk=uWind.w*uSway*v*v; vec3 q=wp0*7.+vec3(uTime*1.6,uTime*.4,uTime*1.1); float g0=vnoise(wp0*2.2+vec3(uTime*.9,0.,uTime*.5))-.35; p+=wk*(vec3(vnoise(q)-.5,vnoise(q+13.)-.5,vnoise(q+29.)-.5)*.012+vec3(uWind.x,.25,uWind.z)*g0*.012);
#ifdef USE_SKINNING
  { mat4 fb=getBoneMatrix(skinIndex.x)*skinWeight.x+getBoneMatrix(skinIndex.y)*skinWeight.y; ht=mat3(fb)*ht; }
#endif
  vHt=toWorldN(ht);`;
const HAIR_SURF = `float q=fract(uv.x), id0=floor(uv.x), v=uv.y, ed=min(q,1.-q), fw=1.-smoothstep(.1,.45,fwidth(uv.x));
  float sd=vnoise2(vec2(uv.x*9.,v*1.2+id0*7.))*.7+vnoise2(vec2(uv.x*23.+3.,v*1.6))*.3; if(sd<smoothstep(.35,1.,v)*uFray*fw+(1.-smoothstep(0.,.14,ed))*v*.4*fw) discard;
  vec3 f=wkF(p); float rv=bk.y; bk.x=mix(max(bk.x,.72),bk.x,uOwn); /* 毛根的遮蔽别太深，不然额顶那排会露出一道道黑缝 */ vec3 c=uOwn>.5?mix(uBrowC,uBrowT,clamp(smoothstep(.35,1.,v)*(.35+.65*smoothstep(.12,.34,abs(f.x)))+.5*(bk.y-.5),0.,1.)):wkFur(p,f,.22+v*.83); c*=.8+.4*rv; c=mix(c,c*vec3(1.08,.94,.8),step(.7,rv)*.6);
  float st=vnoise2(vec2(uv.x*17.,v*2.)); c*=mix(1.,.72+.5*st,.7*fw); c*=mix(.52,1.,bk.x);
  vec3 T=normalize(vHt+1e-5), V=normalize(cameraPosition-wp), H=normalize(V+uKeyDir+1e-4); float tl=dot(T,uKeyDir), th=dot(T,H)+(st-.5)*.22; c*=.72+.42*sqrt(max(0.,1.-tl*tl)); c+=uGloss*(c+.04)*pow(max(0.,1.-th*th),26.)*smoothstep(.05,.45,v)*(1.-.5*v);
  s.col=c; s.rough=.72; s.ao=mix(.45,1.,bk.x); s.sss=c*vec3(1.1,.8,.5)*smoothstep(.1,.8,v)*(1.-.85*uOwn); s.rim=.5*bk.x*(1.-.7*uOwn)*mix(1.,.5,smoothstep(.45,.05,wkHeart(f.xy))*smoothstep(-.02,.14,f.z)); bk=vec4(bk.x,.5,0.,0.); bodyState(s,p,wp,n,bk,v*(1.-.65*uOwn*step(.001,uSoot))) /* 眉毛不落火星：眉上一粒亮点离眼睛太近，会抢眼神 */;`;

function patch(def, { o, body }) {
  const N = def.joints.head, { HC, HD } = def.meta, k = HEAD_K, U0 = body.userData.u, st = {}; for (const a of Object.keys(stateU())) st[a] = U0[a]; U0.uYin ??= F(0); // 状态量与身体共用一份
  const face = { uFc: { value: new THREE.Vector4(N[0] + (HC[0] - N[0]) * k, N[1] + (HC[1] - N[1]) * k, N[2] + (HC[2] - N[2]) * k, HD * k) }, uZhu: C(PAL.zhu), uTao: C(PAL.tao), uNai: C(PAL.nai), uInk: C(PAL.line), uBrowC: C(PAL.brow), uFurD: C(PAL.furD), uFurM: C(PAL.furM), uFurL: C(PAL.furL), uFurP: C(PAL.furP), uCore: F(0), uFlush: F(0), uDi: F(1), uBin: F(0), uYin: U0.uYin, uShi: F(0), uGen: F(0), uMian: { value: new THREE.Vector4(0, 0, 1, 0) } };
  // 唇面的深浅（雕刻时沿嘴缝量的 21 个点）拟成偶次多项式给着色器用
  const LP = decodeMesh(head).meta.lip, A = [0, 1, 2, 3].map(() => [0, 0, 0, 0, 0]); LP.forEach((z, i) => { const x = (i * 0.168) / 20, b = [1, x ** 2, x ** 4, x ** 6].map((v, j) => v * [1, 40, 1600, 64000][j]); for (let r = 0; r < 4; r++) { for (let c = 0; c < 4; c++) A[r][c] += b[r] * b[c]; A[r][4] += b[r] * z; } }); for (let i = 0; i < 4; i++) for (let r = 0; r < 4; r++) if (r !== i) { const q = A[r][i] / A[i][i]; for (let c = i; c < 5; c++) A[r][c] -= q * A[i][c]; } const lipC = [0, 1, 2, 3].map((i) => (A[i][4] / A[i][i]) * [1, 40, 1600, 64000][i]); face.uLip = { value: new THREE.Vector4(...lipC) };
  const M = def.mats, decl = STATE + FACE_GLSL + KEEP;
  M.head = mat({ color: o.color, roughness: 0.6, bake: true, sss: 0x5a1c10, uniforms: { ...st, ...face, uFace: U0.uFace }, decl, surf: HEAD_SURF, fin: FIN });
  const lid = (up) => mat({ color: PAL.tao, roughness: 0.45, bake: true, sss: 0x501408, side: THREE.DoubleSide, uniforms: { ...st, ...face, uUp: F(up) }, decl: decl + 'uniform float uUp;', surf: LID_SURF, fin: FIN }); M.lidUL = M.lidUR = lid(1); M.lidDL = M.lidDR = lid(0);
  const eye = mat({ color: 0xffffff, roughness: 0.4, specularIntensity: 0.25, bake: true, rim: 0, uniforms: { uIris: C(0xe0930f), uScl: C(0xcfae88), uSclR: { value: new THREE.Color(0.8, 0.42, 0.32) }, uIr: F(0.72), uPu: F(0.33), uEye: F(0), uCore: face.uCore, uSpark: F(1), uLow: F(0), uCar: F(0) /* 内眼角那点红肉淡下去几成：近景里眼珠往外溜，它又被橘光照着，会读成眼白充血 */, uLm: { value: new THREE.Vector4(0.45, -0.52, 0.45, -0.52) } }, decl: 'uniform vec3 uIris, uScl, uSclR; uniform float uIr, uPu, uEye, uCore, uSpark, uLow, uCar; uniform vec4 uLm;', surf: EYE_SURF }); M.eyeL = M.eyeR = eye;
  const hair = (own, fray, gloss, sway) => mat({ color: 0xffffff, roughness: 0.7, side: THREE.DoubleSide, bake: true, sss: 0x4a2408, uniforms: { ...st, ...face, uOwn: F(own), uFray: F(fray), uGloss: F(gloss), uSway: F(sway), uBrowT: C(PAL.browT) }, vdecl: HAIR_V + 'uniform float uSway, uSoot;', vert: HAIR_VERT, decl: decl + 'uniform float uOwn, uFray, uGloss; uniform vec3 uBrowT; varying vec3 vHt;', surf: HAIR_SURF, fin: FINH });
  // 齿与舌：口腔里遮蔽很重，留一点底光，笑起来牙才是亮的。石粉要连牙和舌头一起蒙住
  const gap = F(1); const oral = (c, k) => mat({ color: c, roughness: 0.34, bake: true, sss: 0x401008, uniforms: { ...st, ...face, uFlo: F(k), uGap: gap }, decl: decl + 'uniform float uFlo, uGap;', surf: 'vec3 f=wkF(p); float dp=smoothstep(.12,.34,f.z); s.col*=mix(.25,1.,dp); s.ao=mix(.4,1.,dp); s.rim=0.; s.col*=uGap; s.emit+=s.col*uFlo*dp; bk=vec4(1.,.5,0.,0.); bodyState(s,p,wp,n,bk,0.); s.col*=mix(1.,mix(.2,.75,dp),min(uDust,1.));' }); M.teethU = M.teethD = oral(0xf2e4c8, 0.12); M.tongue = oral(0xb8423c, 0.08);
  M.lockM = M.tuft = M.kmao = hair(0, 0.75, 1.5, 1); M.browL = M.browR = hair(1, 0.6, 0.12, 0); { const g = decodeMesh(head).geos.kmao; if (g) def.geos.kmao = g; }
  // 壳层毛：与脸同一套颜色；越靠脸越短，贴着脸边化成绒
  Object.assign(def.geos.f_head.material.userData.u, face);
  // 头顶那撮的芯：单独一层壳毛，戴冠时跟着 tuft 一起收
  def.geos.f_tuft = furOn(decodeMesh(head).geos.p_tuft, body, { ...FUR, length: 0.022, density: 640, comb: 'vec3(p.x*4.,.9,-.55)' }); Object.assign(def.geos.f_tuft.material.userData.u, face);
  def.parts = { ...def.parts }; for (const n of ['lockM', 'kmao', 'tuft', 'teethU', 'teethD', 'tongue', ...DYN]) def.parts[n] = { cast: false };
}
const f2 = (x) => x.toFixed(4), CY = 1.3558 + 0.02; // 毛流的分界高度（放大之后的头心附近）
const FUR = { frag: FACE_GLSL + KEEP + 'uniform float uShi;', colorGLSL: 'c=wkFur(p,wkF(p),h)*(.86+.28*t.g);', faceGLSL: 'float nr0; { vec3 ff=wkF(p); nr0=smoothstep(.5,.1,wkHeart(ff.xy))*smoothstep(-.1,.06,ff.z); float nr=(1.-smoothstep(.0,.5,wkHeart(ff.xy)))*smoothstep(-.02,.14,ff.z); s.ao=mix(s.ao,max(s.ao,.92),nr); s.col=mix(s.col,max(s.col,wkFur(p,ff,.55)*.95),nr*.8*(1.-gStone)); s.a*=mix(1.,smoothstep(-.07,.13,wkHeart(ff.xy)+(t.g-.5)*.2-h*.09),smoothstep(.02,.12,ff.z)); if(s.a<.05) discard; } if(uShi>0.){ float sk=uShi*(1.-nr0)*(1.-smoothstep(.35,.7,dot(n,V))); if(s.a<.5*sk) discard; s.a=mix(s.a,1.,sk); s.emit*=1.-.9*uShi*smoothstep(-.12,-.26,wkF(p).y); } /* 毛边收实（只收侧过去的那一圈，正面和贴着脸边的绒不动）；下颌的火星也压掉，近脸里它读成白渣。半透的梢占着深度，体积烟就不画到它身上，烟墙前头会漏出一圈亮天的碎点。默认 0 不收，只在他背后有烟、有亮天的镜头开 */ s.sss=s.col*vec3(1.,.7,.42)*h; s.rim*=mix(.6,.22,nr0); s.col=mix(s.col,max(s.col,wkFur(p,wkF(p),.4)*.8),nr0*.7*(1.-gStone));', fin: FINH, comb: `vec3(p.x*7.*(1.-.6*smoothstep(.12,.2,abs(p.x))),mix(-.6,.6,smoothstep(${f2(CY - 0.08)},${f2(CY + 0.05)},p.y))+.9*smoothstep(.11,.19,abs(p.x)),-.8)`, tip: 0xe8b050, clump: 0.5, lean: 0.75, rim: 1.0, dark: 0.45, wind: 1 };

/** 神态。quick：给得快一点，mood(名, .5) 时已经走了八成。通用的几项见 actor.js 的 expr；innerUp 眉头上提(度) lidSlant 上睑内高外低(度) crescent 月牙眼 是 wukong.js 认的；
 *  down 眼珠往下溜(度)、puff 鼓腮、press 抿唇、teeth 提上唇露牙、lick 舌尖探出、flush 涨红、aside 眼珠往旁边溜、chin 下巴(度，正=低头) 是这张脸自己的。L / R 是单侧叠加 */
export const MOODS_D = {
  平静: { smile: 0.2, lid: 0.1, brow: 0.1 },
  得意: { smile: 0.75, squint: 0.2, lid: 0.42, brow: 0.7, chin: -6, L: { brow: 0.5, smile: 0.7 }, R: { smile: -0.25, lid: 0.04 } },
  坏笑: { smile: 0.4, squint: 0.4, brow: -0.8, lid: 0.12, teeth: 0.75, open: 0.02, chin: 4, R: { smile: -0.7, lid: 0.1, brow: -0.2 }, L: { smile: 1.0, brow: 2.4, lid: -0.1 } },
  大笑: { smile: 1.15, open: 1, crescent: 1, lid: 0.5, brow: 0.8, flush: 0.35 },
  憋笑: { smile: 0.14, crescent: 1, lid: 0.5, brow: 0.9, browIn: 0.6, innerUp: 28, lidSlant: 4, pucker: 0.5, puff: 0.75, press: 1, flush: 1, L: { smile: 0.12 } }, // 两只眼弯成月牙，眉头高高抬着，嘴收小、死死抿住，脸涨红。左右不差什么：一高一低就成了斜眼打量人。撅嘴别过 .5，再大嘴角把腮扯出一道硬棱
  愣: { brow: 1.0, wide: 1, open: 0.3, smile: -0.3, pucker: 1.1 },
  疑惑: { brow: 0.1, browIn: 0.25, smile: -0.4, pucker: 0.4, L: { brow: 1.5, lid: -0.1, smile: -0.25 }, R: { brow: -1.1, lid: 0.3, smile: 0.6 } },
  馋: { brow: 0.8, wide: 0.7, smile: 1.0, open: 0.3, lick: 1 },
  心疼: { brow: 0.1, browIn: 0.75, innerUp: 32, lidSlant: 16, lid: 0.06, squint: 0.34, smile: -0.9, flat: 0.5, press: 0.05, open: 0.045, pucker: 0.3 },
  强笑: { brow: 0, browIn: 0.5, innerUp: 24, lidSlant: 10, lid: 0.06, smile: 1.1, open: 0.05, teeth: 1.3 },
  怒: { brow: -1.4, browIn: 1.0, lidSlant: -9, squint: 0.45, smile: -0.95, press: 0.9, teeth: 0.35, open: 0.02 },
  困: { lid: 0.72, brow: 0.5, innerUp: 24, lidSlant: 7, smile: -0.75, open: 0.07, pucker: 0.3 },
  睡: { lid: 1, brow: -0.05, smile: 0.35, blink: false },
  喷嚏: { lid: 1, crescent: 1, squint: 1, brow: 0.1, browIn: 1.0, innerUp: 20, open: 0.5, smile: -0.9, pucker: 0.5, teeth: 0.7, blink: false },
  用力: { squint: 0.85, lid: 0.18, brow: -1.1, browIn: 1.0, smile: 0.55, open: 0.04, teeth: 1.5 },
  // —— 后半部戏要的四张脸。眉头都抬得起来，都不露牙；差别在眼看哪儿、嘴角往哪边使劲
  认错: { quick: 2.3, brow: 0.4, browIn: 0.6, innerUp: 29, lidSlant: 12, lid: 0.38, smile: -0.6, flat: 0.4, press: 1, pucker: 0.2, aside: -1.3, down: 17, chin: 5, L: { smile: 0.12 } }, // 不敢看人：眼珠自己往旁边、往下溜，上睑盖到瞳仁上沿；嘴收小、抿平，一边嘴角掖着
  释然: { quick: 2.3, brow: 0.5, browIn: -0.6, innerUp: 9, lidSlant: 4, lid: 0.04, crescent: 0.62, smile: 0.66, chin: -3 }, // 眉心松开、眉放平，眼睛弯了，嘴角只松不咧
  听懂了: { quick: 2.3, brow: 0.35, browIn: 0.25, innerUp: 20, lidSlant: 3, wide: 0.35, squint: 0.1, smile: -0.75, press: 0.8, chin: 1 }, // 笑没了，也不难过：眼睛定着，嘴合成一条线，认了
  舍不得: { quick: 2.3, brow: 0.3, browIn: 0.7, innerUp: 29, lidSlant: 14, lid: 0.12, crescent: 0.34, smile: -0.35, flat: 0.4, press: 1, pucker: 0.1, down: 3, chin: 3, L: { smile: 0.38 } }, // 想笑一下，没笑成：下睑往上顶，嘴抿着，一边嘴角上去了一边没有
  怔: { brow: 0.75, wide: 1, smile: -0.3, flat: 1, press: 0.4, L: { brow: 0.75 }, R: { brow: -1.0 } }, // 愣，但嘴合着、嘴角放平，一条眉高一条眉低
  笑眼: { smile: 1.15, crescent: 1, lid: 0.55, brow: 0.7, open: 0.05, teeth: 0.55, flush: 0.2 },
};
const EXTRA = ['puff', 'press', 'teeth', 'lick', 'lickX', 'flush', 'aside', 'chin', 'down', 'flat', 'puffL', 'puffR'];

export const DYN = ['lidUL', 'lidUR', 'lidDL', 'lidDR', 'browL', 'browR'];
/** 面光给多少。on：脸正面现在收到的光（乘本色就是画面里的亮度，白天 1 上下，看得清五官要 .3）；ey：自己眼里的光 0..1。缺多少补一半多；连 .01 都没有的是存心伸手不见五指，不补，除非他自己睁着火眼 */
const MIANG = (on, ey) => Math.max(0, 0.32 - on) * 0.6 * Math.max(smooth((on - 0.01) / 0.04), ey);
/** 装在做好的演员上：接管五官的骨头，并每帧重摆眼皮、眉、舌 */
export function rigD(w) {
  const def = w.def, { HC, HD } = def.meta, { rimU, rimD, rimNU, rimND, browZ: GZ, eyeR } = decodeMesh(head).meta, I = INDEX, X = w.X, er = eyeR * HEAD_K, T1 = v3(), T2 = v3(), Q1 = qt(), rim = { u: rimU, d: rimD }, NC = Lid.NU + 1; w.faceRig = true;
  const E = { puff: 0, press: 0, teeth: 0, lick: 0, lickX: 0, flush: 0, aside: 0, chin: 0, down: 0, flat: 0, puffL: 0, puffR: 0 }, G = {}, flushU = w.parts.head.material.userData.u.uFlush, eyeU = w.parts.eyeL.material.userData.u.uLm.value, gapU = w.parts.teethU.material.userData.u.uGap;
  // 几何是全片共享的，要改顶点就得各拿一份：位置与法线自己的，其余属性照旧共用
  DYN.concat('tongue', 'teethU', 'teethD').forEach((k, q) => { const o = w.parts[k], g = o.geometry, x = new THREE.BufferGeometry(); for (const a in g.attributes) x.setAttribute(a, g.attributes[a]); for (const a of ['position', 'normal']) { const b = new THREE.BufferAttribute(g.attributes[a].array.slice(), 3); b.setUsage(THREE.DynamicDrawUsage); x.setAttribute(a, b); } x.setIndex(g.index); x.boundingSphere = g.boundingSphere; x.boundingBox = g.boundingBox; x.userData = { dyn: true }; o.geometry = x; o.userData.lod = false; o.renderOrder = 0.01 * (q + 1); G[k] = { P: x.attributes.position, N: x.attributes.normal, R: g.attributes.position.array, key: '' }; }); // 次序错开：引擎会把远处同材质的部件并成一件存起来，那份是不动的
  // 眼眶边上那一圈皮的法线：开口切出来的硬棱会在交界处留一道黑线，换成没开口时的法线，眼皮那边也收到同一个方向，两块皮就接成一块
  { const g = w.parts.head.geometry; if (!g.userData.rimFixed) { g.userData.rimFixed = true; const P = g.attributes.position, N = g.attributes.normal, d = [0, 0, 0], CY = Math.cos(Lid.YAW * D2R), SY = Math.sin(Lid.YAW * D2R); for (const s of 'LR') { const m = s === 'L' ? 1 : -1, c = def.joints['eye' + s]; for (let v = 0; v < P.count; v++) { d[0] = ((P.getX(v) - c[0]) * m) / er; d[1] = (P.getY(v) - c[1]) / er; d[2] = (P.getZ(v) - c[2]) / er; const r = Math.hypot(...d); if (r > 1.5 || r < 0.9) continue; const x = (CY * d[0] - SY * d[2]) / r, y = d[1] / r, z = SY * d[0] + CY * d[2]; if (z < 0) continue; const o = Math.max(y - Lid.RIMU(x), Lid.RIMD(x) - y, Lid.A0 - x, x - Lid.A1), k = o < 0 ? 1 : 1 - smooth((o - 0.012) / 0.045); if (k <= 0) continue; const f = clamp((x - Lid.A0) / (Lid.A1 - Lid.A0)); let i = 0; while (i < Lid.NU - 1 && Lid.colA(i + 1) < x) i++; void f; const R = Math.abs(y - Lid.RIMU(x)) < Math.abs(y - Lid.RIMD(x)) ? rimNU : rimND, n = [N.getX(v), N.getY(v), N.getZ(v)], q = [R[i * 3] * m, R[i * 3 + 1], R[i * 3 + 2]].map((a, j) => n[j] + (a - n[j]) * k), l = Math.hypot(...q) || 1; N.setXYZ(v, q[0] / l, q[1] / l, q[2] / l); } } N.needsUpdate = true; } }
  // 眼皮：行列号写在 uv 里 → 顶点编号
  for (const k of DYN.slice(0, 4)) { const uv = w.parts[k].geometry.attributes.uv, n = k[3] === 'U' ? Lid.RU : Lid.RD, map = new Int32Array(NC * n); for (let i = 0; i < uv.count; i++) map[Math.round(uv.getY(i)) * NC + Math.round(uv.getX(i))] = i; Object.assign(G[k], { map, n, W: new Float32Array(NC * n * 3) }); }
  // 眉：每个顶点记下挂在骨线哪一段、离骨线多远、离额头多高
  const zAt = (x, y) => { const a = clamp((x - GZ.x0) / (GZ.x1 - GZ.x0)) * GZ.nx, b = clamp((y - GZ.y0) / (GZ.y1 - GZ.y0)) * GZ.ny, i = Math.min(GZ.nx - 1, a | 0), j = Math.min(GZ.ny - 1, b | 0), p = a - i, q = b - j, n = GZ.nx + 1, z = GZ.z, k = j * n + i; return (z[k] * (1 - p) + z[k + 1] * p) * (1 - q) + (z[k + n] * (1 - p) + z[k + n + 1] * p) * q; }, BT = 40;
  for (const k of ['browL', 'browR']) { const g = G[k], n = g.R.length / 3, m = k === 'browL' ? 1 : -1; g.B = new Float32Array(n * 5); g.N0 = g.N.array.slice(); for (let i = 0; i < n; i++) { const x = ((g.R[i * 3] - HC[0]) / HD) * m, y = (g.R[i * 3 + 1] - HC[1]) / HD, z = (g.R[i * 3 + 2] - HC[2]) / HD, t = clamp((x - 0.045) / 0.292), c = Lid.browC(t); g.B.set([t * BT, x - c[0], y - c[1], z - zAt(x, y), 0], i * 5); } }
  const V3 = new THREE.Vector3(), M4 = new THREE.Matrix4(), BA = new Float32Array((BT + 1) * 4), S = { L: Lid.LID0(), R: Lid.LID0() }, mU = new Float32Array(NC), mD = new Float32Array(NC), BS = { L: Lid.BROW0(), R: Lid.BROW0() };

  const base = { reset: w.reset, mood: w.mood, expr: w.expr, commit: w.commit };
  w.reset = function () { base.reset.call(w); for (const k of EXTRA) E[k] = 0; if (ML) { ML.k = 1; ML.add = 0; ML.night = 1; } return w; };
  /** expr({ puffL, puffR }) 单独鼓一边腮帮（含着东西）；expr({ lick }) 单独伸舌尖（嘴得张开 .12 到 .32），expr({ lickX }) 让舌尖再往他左边嘴角够 0..1；expr({ flat }) 单独压平嘴角：俯着脸给人看时，嘴绕着吻部弯过去，两头看着总是翘的，得多往下拉一点。其余几个只在神态表里用的参数这里照旧不认，免得旧镜头里写过又没生效的数忽然跳出来 */
  w.expr = function (o, k = 1) { base.expr.call(w, o, k); for (const a of ['flat', 'lick', 'lickX', 'puffL', 'puffR']) if (o?.[a] !== undefined) E[a] += (o[a] - E[a]) * clamp(k); return w; };
  w.mood = function (n, k = 1) { const m = def.moods?.[n]; if (m?.quick) k = 1 - (1 - clamp(k)) ** m.quick; /* 只给一半也要认得出：这几种头一半走得快 */ base.mood.call(w, n, k); const c0 = E.chin; for (const a of EXTRA) E[a] += ((m?.[a] || 0) - E[a]) * k; w.addHead[0] += E.chin - c0; return w; };
  // —— 跟头走的弱面光。夜里自己开：照这张脸此刻收到多少光，缺多少补一点；白天、有正面主光的镜头算出来就是 0。
  // 补光是跟着场子里的光走的（场子越黑补得越少），所以黑还是黑，只是眉眼还在；真要伸手不见五指的镜头（1-2、8-8）它自己收到几乎没有
  const faceU = w.parts.head.material.userData.u, eyeM = w.parts.eyeL.material.userData.u, ML = { k: 1, add: 0, night: 1 }, W1 = new THREE.Vector3(), W2 = new THREE.Vector3(), W3 = new THREE.Vector3(), lum = (c) => 0.3 * c.r + 0.55 * c.g + 0.15 * c.b;
  /** 面光：k 自动补光的倍数（1 默认，0 关掉），add 在自动之外再硬加多少（0.05 一点点，0.15 看得很清楚） */
  w.faceLight = (k = 1, add = 0) => { ML.k = k; ML.add = add; return w; };
  /** 夜里只有冷光时，毛自动放掉守色、跟着月光走。k 是放掉的倍数：1 默认，0 不放（毛还是金的） */
  w.nightFur = (k = 1) => { ML.night = k; return w; };
  /** 咽一下：x 从开始咽算起的秒数，全长 .6 秒。嘴抿住、下巴一收一放。写在 mood、expr、c.say 之后 */
  w.gulp = (x, k = 1) => { const p = x / 0.6; if (p <= 0 || p >= 1) return w; const a = Math.sin(Math.PI * p) * k, b = Math.sin(Math.PI * clamp(p * 1.5 - 0.35)) * k, e = CH.expr, S = w.S; w.addHead[0] += 5 * b - 1.5 * a; E.press = Math.max(E.press, 1.1 * a); S[e + 6] *= 1 - a; S[e + 8] += 0.35 * b; S[e + 2] = Math.max(S[e + 2], 0.3 * b); w.dirty = true; return w; };
  /** 松一口气：x 从开始算起的秒数。先吸一口（肩提起来），0.5 秒起肩一沉、眼先弯，1 秒以后嘴角才慢慢松开，2.2 秒走完、停在“释然” */
  w.relief = (x, k = 1) => { if (x <= 0) return w; const e = CH.expr, S = w.S, inh = smooth(x / 0.5) * (1 - smooth((x - 0.5) / 0.45)) * k, dn = smooth((x - 0.5) / 0.7) * k, s0 = S[e + 5]; w.mood('释然', smooth((x - 0.35) / 0.9) * k); S[e + 5] = s0 + (S[e + 5] - s0) * smooth((x - 0.95) / 1.25); for (const c of ['clavL', 'clavR']) S[CH[c]] += 7 * inh - 8 * dn; S[CH.spine] += -4 * inh + 3 * dn; w.dirty = true; return w; };
  function mian(c) {
    const st = c?.stage, u = faceU.uMian.value; faceU.uDi.value = 1; faceU.uBin.value = 0; if (!st?.key) { u.w = ML.add; faceU.uYin.value = faceU.uGen.value = 0; return; }
    w.point('eye', W3); const f = W1.copy(w.dir('head')), v = W2.copy(st.camPos).sub(W3).normalize(), see = smooth((f.dot(v) + 0.25) / 0.6), n = f.lerp(v, 0.45).normalize(), D = (p) => Math.max(0, (p.x * n.x + p.y * n.y + p.z * n.z) / (Math.hypot(p.x, p.y, p.z) || 1));
    const key = lum(st.key.color) * st.key.intensity, fill = lum(st.fill.color) * st.fill.intensity, hs = lum(st.hemi.color), hg = lum(st.hemi.groundColor), env = (st.scene.environmentIntensity || 0) * 0.6;
    let on = key * D(st.keyDir) + fill * D(st.fill.position) + st.hemi.intensity * (hg + (hs - hg) * (0.5 + 0.5 * n.y)) + env, all = key + fill + st.hemi.intensity * (hs + hg) * 0.5 + env;
    let cr = 0, cb = 0, ca = 0; const tint = (c, k) => { cr += c.r * k; cb += c.b * k; ca += (c.r + c.g + c.b) * k; }; tint(st.key.color, st.key.intensity * 0.6); tint(st.fill.color, st.fill.intensity * 0.6); tint(st.hemi.color, st.hemi.intensity * 0.6);
    for (const p of st.pts) { if (p.intensity <= 0) continue; const dx = p.position.x - W3.x, dy = p.position.y - W3.y, dz = p.position.z - W3.z, r2 = Math.max(0.01, dx * dx + dy * dy + dz * dz), q = p.distance > 0 ? clamp(1 - (r2 / (p.distance * p.distance)) ** 2) ** 2 : 1, e = (lum(p.color) * p.intensity * q) / r2; on += e * D({ x: dx, y: dy, z: dz }); all += e; tint(p.color, (p.intensity * q) / r2); }
    const ey = smooth(eyeM.uEye.value * 2), ex = (st.post.p.exposure ?? 1) / Math.PI; on *= ex; all *= ex;
    { const ye = YAN.uYe.value, k = ML.night * smooth(((cb - cr) / (ca + 1e-5) - 0.12) / 0.16) * (1 - smooth((on - 0.24) / 0.4)); /* 主光是月蓝的才叫夜。主光不蓝、只是勾边的灯冷（7-3 如来掌心里），毛就别跟着勾边一起变灰，不然一背过身去像忽然老了：放回大半本色，发根再垫一点暖。1-2、8-8 那样的月夜算出来是 0，照旧 */
      const kc = st.key.color, wq = smooth((0.15 - (kc.b - kc.r) / (kc.r + kc.g + kc.b + 1e-5)) / 0.12) * (key / (key + 0.04)); faceU.uYin.value = Math.max(0, (k * (1 - 0.8 * wq) - ye) / Math.max(0.05, 1 - ye)); faceU.uGen.value = (0.032 * k * wq * (1 - ye)) / ex; }
    u.set(n.x, n.y + 0.35, n.z, 0); const l = Math.hypot(u.x, u.y, u.z); u.x /= l; u.y /= l; u.z /= l; u.w = ML.k * see * MIANG(on, ey) / ex / Math.PI + ML.add; faceU.uBin.value = (Math.min(on, 0.9) * 0.62) / ex / Math.PI; faceU.uDi.value = 0.3 + 0.7 * Math.max(smooth(on / 0.1), ey); /* 全黑里把本色的底光也收掉大半，免得身子没了、只剩一颗橘红的头浮着 */
  }
  const FS = { ep: 0, bl: 0, wink: null, low: 0, sl: { L: 0, R: 0 } }, Z0 = { L: 0, R: 0 };
  /** 骨头：头、眼珠、嘴角、腮帮、上下唇、下颌 */
  w.faceUp = function (eg, ek, T, sd) {
    const wk = FS.wink || X.wink, P = this.pos, Q = this.rot, h = I.head, hd = this.hd, e = CH.expr, fc = def.face, bk = this.life.blink, [brow, browIn, lid, sq, wide, smile, open, puck, my] = this.S.subarray(e, e + 9);
    const move = (b, x, y, z, rx, ry, rz) => { vsub(T1, this.rest[I[b]], this.rest[h]); T1[0] += x * hd; T1[1] += y * hd; T1[2] += z * hd; qrot(T1, Q[h], T1); vadd(P[I[b]], P[h], T1); qeul(Q1, rx, ry, -rz); qmul(Q[I[b]], Q[h], Q1); };
    // 眨眼：每 2–5 秒一次，时间由种子决定
    let bl = 0; if (bk) { const per = 3.3, x = T / per + sd, i = Math.floor(x), q = (x - i) * per - 0.75 - hash(i + sd) * 2.1, one = (d) => (d < 0 ? 0 : d < 0.06 ? d / 0.06 : d < 0.1 ? 1 : Math.max(0, 1 - (d - 0.1) / 0.14)); bl = one(q); if (hash(i * 3.7 + sd) > 0.8) bl = Math.max(bl, one(q - 0.3)); } FS.bl = Math.max(bl, this.shut);
    let ey = 0, ep = 0; if (ek > 0) { qrot(T2, qconj(Q1, Q[h]), eg); vnorm(T2, T2); ey = clamp((Math.atan2(T2[0], T2[2]) / D2R) * 0.8, -19, 19) * ek; ep = clamp((-Math.asin(clamp(T2[1], -1, 1)) / D2R) * 0.8, -14, 10) * ek; } ey += 11 * E.aside; ep = Math.min(ep + E.down, Math.max(ep, 14)); // 往下看最多 10 度：再多，上睑就把瞳仁切掉一半，低头的人看着像在盘算
    gapU.value = clamp(0.06 + Math.max(0, open - 0.02) * 9 + E.teeth * 2) * (1 - 0.7 * clamp(puck - 0.4)) * (1 - 0.9 * clamp(E.press)); // 闭着嘴时唇缝只该是一道暗线，不许透出一线白牙
    const j = Math.floor(T * 1.7 + sd * 3), jy = (hash(j + sd) - 0.5) * 1.8 * bk, jp = (hash(j + sd + 9) - 0.5) * 1.2 * bk; if (this.eyeAdd) { ep += this.eyeAdd[0]; ey += this.eyeAdd[1]; } FS.ep = ep + jp;
    const up = Math.max(0, smile), dn = Math.max(0, -smile), op = clamp(open, 0, 1.3), { puff, press, teeth } = E;
    for (const s of 'LR') {
      const m = s === 'L' ? 1 : -1, close = clamp(Math.max(lid, FS.bl, wk[s], FS.sl[s] * 2 - 1)); /* 单侧 lid 过半：这只眼的眼珠也要跟着往里退，不然瞳仁从合上的眼皮里顶出来 */ move('brow' + s, -browIn * 0.02 * m, clamp(brow, -1.5, 1.5) * 0.012, 0, 0, 0, 0);
      move('eye' + s, 0, 0, -Lid.sink(close) * er / HD, ep + jp, ey + jy, 0);
      const qv = puff > 1.05 ? (puff - 1) * 0.006 * Math.sin(T * 33 + m) : 0; // 憋不住的那点抖
      move('mouth' + s, m * (up * 0.03 * (1 - 0.35 * op) + dn * 0.004 - puck * 0.09 - press * 0.012), up * 0.046 - dn * 0.078 - E.flat * 0.026 + my * 0.03 + op * (up * 0.012 - 0.018) - puff * 0.004 + qv, puck * 0.03 - up * 0.01, 0, 0, m * smile * 8);
      { const p1 = puff + E['puff' + s]; move('lidU' + s, m * p1 * 0.06, 0, p1 * 0.05, 0, 0, 0); }
    }
    const O = op * clamp(puck, 0, 1.2); // 圆嘴：下颌少张，开口交给上下唇正中，嘴角才不会裂开
    move('jaw', 0, 0, 0, open * fc.jaw * (1 - 0.45 * clamp(puck)) - 1.2 * up * clamp(1 - op / 0.12) - 2.2 * teeth * clamp(1 - op / 0.2), 0, 0);
    // 上下唇正中：上唇跟着笑提起来露牙；下唇跟下颌，再自己抿、撅、垮
    const jaw = (b, y, z, rx) => { vsub(T1, this.rest[I[b]], this.rest[I.jaw]); T1[1] += y * hd; T1[2] += z * hd; qrot(T1, Q[I.jaw], T1); vadd(P[I[b]], P[I.jaw], T1); qeul(Q1, rx, 0, 0); qmul(Q[I[b]], Q[I.jaw], Q1); };
    move('lidDL', 0, op * 0.012 * (1 - Math.min(1, puck)) + up * op * 0.02 + teeth * 0.026 + dn * 0.02 + O * 0.08 + my * 0.02 - press * 0.004, puck * 0.028 - press * 0.012, 0, 0, 0); jaw('lidDR', up * op * -0.012 - teeth * 0.03 + dn * 0.016 - O * 0.13 + my * 0.02 + press * 0.004, puck * 0.024 - press * 0.012, 0);
  };
  const near = (a, b) => Math.abs(a - b) < 1e-4;
  /** 眼珠往下看了几成 0..1。恼、使劲的时候不算 */
  const eyeDown = () => smooth((FS.ep - 2) / 8) * (1 - smooth(Math.max(-w.S[CH.expr], -X.lidSlant / 9, 0) * 1.6));
  function lids(s) {
    const m = s === 'L' ? 1 : -1, e = CH.expr, [brow, browIn, lid, sq, wide, smile] = w.S.subarray(e, e + 9), o = X.side[s], k = X.wink[s], st = S[s], cr = clamp(X.crescent), b = brow + (o.brow || 0);
    const half = lid + (o.lid || 0) + sq * 0.12, soft = eyeDown() * (1 - smooth((half - 0.5) / 0.2)); // 眼珠往下看时，半垂的上睑再压一层就成了眯眼打量人：半睁的往回让一点（困、睡不让）
    st.close = clamp(Math.max(half * (1 - 0.45 * soft), FS.bl * (1 - 0.3 * cr), k)); st.crescent = Math.max(cr, k * 0.5); st.squint = clamp(sq + 0.18 * Math.max(0, smile) * (1 - cr)); st.wide = clamp(wide + Math.max(0, -(o.lid || 0)) * 2.5 + Math.max(0, o.brow || 0) * 0.2, -1, 1.4); st.slant = X.lidSlant + Math.min(0, b) * 8 + Math.max(0, brow) * Math.max(0, browIn) * 5; st.pitch = FS.ep; st.low = FS.low; st.wide = Math.min(1.4, st.wide + 0.25 * FS.low); st.smile = Math.max(k * 0.75, cr > 0.3 ? 1 : 0);
    const key = Object.values(st).map((v) => v.toFixed(4)).join(); Lid.margins(st, mU, mD); { const sp = Math.sin(st.pitch * D2R) * 0.95, q = 17, i = s === 'L' ? 0 : 2, a = [mU[q] + sp, mD[q] + sp]; if (i) { eyeU.z = a[0]; eyeU.w = a[1]; } else { eyeU.x = a[0]; eyeU.y = a[1]; } }
    if (G['lidU' + s].key === key) return; const c = def.joints['eye' + s];
    for (const up of [true, false]) {
      const g = G['lid' + (up ? 'U' : 'D') + s], { W, map, n } = g, P = g.P.array, N = g.N.array; g.key = key; Lid.sheet(up, rim, st, (i, j, x, y, z) => { const q = (j * NC + i) * 3; W[q] = c[0] + x * er * m; W[q + 1] = c[1] + y * er; W[q + 2] = c[2] + z * er; }, { u: mU, d: mD });
      for (let j = 0; j < n; j++) for (let i = 0; i < NC; i++) {
        const q = (j * NC + i) * 3, a = (j * NC + Math.min(NC - 1, i + 1)) * 3, b2 = (j * NC + Math.max(0, i - 1)) * 3, d = (Math.min(n - 1, j + 1) * NC + i) * 3, f = (Math.max(0, j - 1) * NC + i) * 3, ux = W[a] - W[b2], uy = W[a + 1] - W[b2 + 1], uz = W[a + 2] - W[b2 + 2], vx = W[d] - W[f], vy = W[d + 1] - W[f + 1], vz = W[d + 2] - W[f + 2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const sg = (up ? 1 : -1) * m, l = Math.hypot(nx, ny, nz); 
        const x = W[q] - c[0], y = W[q + 1] - c[1], z = W[q + 2] - c[2], lr = Math.hypot(x, y, z) || 1; if (l < 1e-12) { nx = x / lr; ny = y / lr; nz = z / lr; } else { nx *= sg / l; ny *= sg / l; nz *= sg / l; { const k = up ? smooth((j - 8) / 7) : smooth((j - 2) / 8), R = up ? rimNU : rimND; if (k > 0) { nx += (R[i * 3] * m - nx) * k; ny += (R[i * 3 + 1] - ny) * k; nz += (R[i * 3 + 2] - nz) * k; } } const edge = j > (up ? 9 : 4) ? 0 : i < 2 || i > NC - 3 ? 0.7 : 0.12; nx += (x / lr - nx) * edge; ny += (y / lr - ny) * edge; nz += (z / lr - nz) * edge; }
        const v = map[j * NC + i] * 3; P[v] = W[q]; P[v + 1] = W[q + 1]; P[v + 2] = W[q + 2]; N[v] = nx; N[v + 1] = ny; N[v + 2] = nz;
      } g.P.needsUpdate = g.N.needsUpdate = true;
    }
  }
  const heart = (x, y) => { const l = Math.hypot((x - 0.165) / 0.178, (y - 0.035) / 0.18) - 1, q = Math.hypot(x / 0.262, (y + 0.17) / 0.248) - 1, h = Math.max(0.35 - Math.abs(l - q), 0) / 0.35; return Math.min(l, q) - h * h * 0.0875; }; // 与着色器的 wkHeart 同一条
  function brows(s) {
    const m = s === 'L' ? 1 : -1, e = CH.expr, [brow, browIn, , sq, wide] = w.S.subarray(e, e + 5), o = X.side[s], st = BS[s], sad = clamp((X.innerUp + Math.max(14 * FS.low, 9 * eyeDown()) * (1 - smooth(Math.max(-brow, -X.lidSlant / 9, 0) * 1.6))) / 26, -0.4, 1.2 + 0.7 * FS.low * smooth((X.innerUp - 14) / 12)) + 0.45 * clamp(brow) * clamp(browIn) * (X.innerUp ? 0 : 1) + 0.42 * clamp(X.crescent) * clamp(1 + brow * 2) * (1 - clamp(X.innerUp / 14)); // 眼睛弯了，眉也跟着松：眼弯着、眉还是剑眉，半道上就是一副算计人的样子
    st.y = clamp((s === 'R' ? -0.07 : 0.04) + brow + (o.brow || 0) + wide * 0.35 - sq * 0.18 - X.wink[s] * 0.45, -1.6, 1.8); st.sad = sad; st.knit = clamp(browIn, -0.5, 1.2); st.arch = clamp(wide * 0.6 + Math.max(0, (o.brow || 0) - 0.6) * 0.8); st.top = w.parts.guan?.visible || w.parts.guanw?.visible ? 0.236 : 0.25;
    const g = G['brow' + s], key = Object.values(st).map((v) => v.toFixed(4)).join(); if (g.key === key) return; g.key = key; const h = 0.5 / BT, P = g.P.array, N = g.N.array, { B, N0 } = g, mt = st.top - 0.026, lim = (t) => st.top - 0.012 - Lid.browW(t); let ov = 0; // 眉整条抬到头：先整条往下让，再把还冒头的那一段软软压住。压的是骨线，不是一根根毛，所以抬得再高也还是原来那么粗
    for (let q = 0; q <= BT; q++) { const t = q / BT, t0 = Math.max(0, t - h * 2), t1 = Math.min(1, t + h * 2), p = Lid.browAt(t, st), a0 = Lid.browC(t0), a1 = Lid.browC(t1), b0 = Lid.browAt(t0, st), b1 = Lid.browAt(t1, st), r = Math.atan2(b1[1] - b0[1], b1[0] - b0[0]) - Math.atan2(a1[1] - a0[1], a1[0] - a0[0]); BA[q * 4] = p[0]; BA[q * 4 + 1] = p[1]; ov = Math.max(ov, p[1] - lim(t)); BA[q * 4 + 2] = Math.cos(r); BA[q * 4 + 3] = Math.sin(r); }
    for (let q = 0; q <= BT; q++) { const l = lim(q / BT), e = 0.022, y = BA[q * 4 + 1] - ov * 0.75; BA[q * 4 + 1] = y > l - e ? l - e + e * (1 - Math.exp(-(y - l + e) / e)) : y; }
    for (let i = 0, n = P.length / 3; i < n; i++) {
      const t = B[i * 5], q = Math.min(BT - 1, t | 0), f = t - q, a = q * 4, c = BA[a + 2] + (BA[a + 6] - BA[a + 2]) * f, z = BA[a + 3] + (BA[a + 7] - BA[a + 3]) * f, dx = B[i * 5 + 1], dy = B[i * 5 + 2], x = BA[a] + (BA[a + 4] - BA[a]) * f + c * dx - z * dy; let y = BA[a + 1] + (BA[a + 5] - BA[a + 1]) * f + z * dx + c * dy; if (y > mt) y = mt + 0.026 * (1 - Math.exp(-(y - mt) / 0.026)); // 顶到冠箍（或发际）就挤住，不再往上
      P[i * 3] = HC[0] + x * HD * m; P[i * 3 + 1] = HC[1] + y * HD; P[i * 3 + 2] = HC[2] + (zAt(x, y) + B[i * 5 + 3] + Math.max(0.02 * smooth((y - 0.17) / 0.07), 0.03 * smooth((heart(x, y) + 0.02) / 0.26)) /* 抬到发际、眉梢伸进鬓毛时，浮到绒毛外面来 */) * HD; const nx = N0[i * 3] * m, ny = N0[i * 3 + 1]; N[i * 3] = (c * nx - z * ny) * m; N[i * 3 + 1] = z * nx + c * ny;
    } g.P.needsUpdate = g.N.needsUpdate = true;
  }
  /** 舌尖探出来舔嘴角（馋） */
  function teeth() {
    const pk = clamp(CH ? w.S[CH.expr + 7] : 0, 0, 1.2), bite = clamp(E.teeth * (1 - w.S[CH.expr + 5 + 1] * 3), 0, 1.4); // 撅成圆嘴时牙床跟着收窄，不然会从腮上戳出来；咬牙时下排顶上来
    for (const k of ['teethU', 'teethD']) { const g = G[k], up = k === 'teethU', key = (pk + 0.001).toFixed(3) + (up ? '' : bite.toFixed(3)); if (g.key === key) continue; g.key = key; const P = g.P.array, R = g.R; for (let i = 0; i < P.length; i += 3) { P[i] = R[i] * (1 - 0.42 * pk); P[i + 1] = R[i + 1] + (up ? 0.018 * pk : -0.01 * pk + 0.02 * bite) * HD; P[i + 2] = R[i + 2] - (0.02 * pk - (up ? 0 : 0.012 * bite)) * HD; } g.P.needsUpdate = true; }
  }
  function tongue() { teeth(); const g = G.tongue, op = w.S[CH.expr + 6], k = E.lick * (1 - clamp(X.chew * 6)) * smooth(op / 0.12) * (1 - smooth((op - 0.32) / 0.2)); /* 嘴里嚼着东西、张大了嘴去咬的时候别把舌头伸出来：下唇一垮，舌尖就从下巴上戳出去 */ const X1 = E.lickX * k; if (near(g.key === '' ? 0 : g.key, k + X1 * 7)) return; g.key = k + X1 * 7; const P = g.P.array, R = g.R; for (let i = 0; i < P.length; i += 3) { const z = (R[i + 2] - HC[2]) / HD, t = clamp((z - 0.14) / 0.19), q = t * t * k; P[i] = R[i] + q * 0.045 * HD + t * t * X1 * 0.075 * HD; P[i + 1] = R[i + 1] + t * t * X1 * 0.022 * HD + (0.085 * smooth(t / 0.65) - 0.012 * smooth((t - 0.7) / 0.3)) * k * HD; P[i + 2] = R[i + 2] + t * 0.082 * k * HD; /* 舌尖搭在下唇上、往嘴角舔，不垂过唇面 */ } g.P.needsUpdate = true; }
  // wukong.js 的 commit 会照老办法去转眼皮与眉的骨头；那几根骨头在这张脸上另有用处，所以先把相关的几个量藏起来、只留嘴角的，等它做完再放回来
  // 低头补偿：头往下埋（相对镜头）的时候，眉骨和上睑会把眼睛盖成一条凶线，两撇眉也叠成倒八字。看得见的眼睛和眉头得往回找，人才是难过，不是在盘算。0 平视，1 埋下去 25 度以上
  const lowOf = (c) => { const cam = c?.stage?.camPos; if (!cam) return 0; w.root.updateWorldMatrix(true, false); V3.copy(cam).applyMatrix4(M4.copy(w.root.matrixWorld).invert()); vsub(T1, [V3.x, V3.y, V3.z], w.pos[I.head]); T1[1] -= 0.05; vnorm(T1, T1); qrot(T2, qconj(Q1, w.rot[I.head]), T1); return T2[2] < 0.1 ? 0 : smooth((Math.asin(clamp(T2[1], -1, 1)) / D2R - 3) / 22); };
  w.commit = function (t, c) {
    const { wink, innerUp, lidSlant, crescent } = X, L = X.side.L, R = X.side.R; FS.wink = wink; FS.sl.L = clamp(L.lid || 0); FS.sl.R = clamp(R.lid || 0); X.wink = Z0; X.innerUp = X.lidSlant = X.crescent = 0; const sm = w.S[CH.expr + 5], one = (o, k) => { const v = (o.smile || 0) + k * 0.4; return { smile: v > 0 ? Math.min(v, Math.max(0, 1.35 - sm)) : Math.max(v, Math.min(0, -1.3 - sm)) }; }; X.side = { L: one(L, wink.L), R: one(R, wink.R) }; // 嘴角提得过头，腮上的皮会叠进眼眶里：总量封顶
    try { return base.commit.call(w, t, c); } finally { FS.wink = null; Object.assign(X, { wink, innerUp, lidSlant, crescent }); X.side = { L, R }; FS.low = lowOf(c); mian(c); { const st = c?.stage, h = w.parts.head; if (st?.camPos) { w.point('eye', W3); h.userData.lod = def.meta.HD * w.w.sc / (W3.distanceTo(st.camPos) * 2 * Math.tan((st.fov * D2R) / 2)) > 0.11 ? false : undefined; } } /* 脸占到画面高的一成以上就用原网格：减过面的下巴上会翻出一粒黑点，鼻孔也会没了 */ flushU.value = clamp(E.flush); w.parts.eyeL.material.userData.u.uLow.value = FS.low; if (w.parts.kmao) w.parts.kmao.visible = !!(w.parts.head.visible && w.parts.lockM.visible && (w.parts.guan?.visible || w.parts.guanw?.visible)); /* 冠下的鬃只跟着冠出入 */ for (const s of 'LR') { lids(s); brows(s); } tongue(); }
  };
  w.reset(); return w;
}

/** 交给 makeWukong 的整套换头参数 */
export const FACE_D = { head, headK: HEAD_K, skin: {}, headFur: [0.026, 640, FUR], moods: MOODS_D, face: { jaw: 24 }, patch, rig: rigD };
