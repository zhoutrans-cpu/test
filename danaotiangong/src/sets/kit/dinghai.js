// 定海神针的铸纹：2-2 龙宫里的金柱、5-10 的擎天柱、5-11 顶到鼻尖的那一截，用的是同一张浮雕图。
// 一格纹样绕柱十二分之一圈、高与宽相等，自下而上：箍环 → 云雷纹带 → 弦纹 → 主纹（一条行龙逐火珠，四朵云顺着同一个方向流，底下铺细雷纹地） → 弦纹 → 云雷纹带。
// 主纹为什么是侧身的行龙：左右对称的卷云加一颗珠，缩小了看就是一张脸，绕柱一圈便是一排脸；侧身、只朝一个方向跑的形状怎么缩都不会像脸。
// 坐标一律以柱半径为单位，所以柱子缩多少，纹样就跟着缩多少，永远是同一根柱子。
// 为什么烘成贴图：细纹从“铺满画面”到“只剩一线”都要看，贴图的多级缩小自带抗锯齿；坡度也一起烘进去，近看不会碎成方格。
import * as THREE from 'three';
import { later, jobs, SEQ } from '../../engine/jobs.js';
import { Q } from '../../engine/globals.js';
import { Geo, lathe, M4 } from './arch/prim.js';

/** 一格纹样的边长（以柱半径为 1）；海水江崖柱脚的高（同单位） */
export const CELL = (Math.PI * 2) / 12, FOOT = 0.15;

const BAKE = /* glsl */`
varying vec2 q; uniform vec2 uK; /* x 0 柱身 1 柱脚  y 画布的高宽比 */
float ss(float a,float b,float x){ return smoothstep(a,b,x); }
/* 方折的回旋（云雷纹的一格）：一条线从外绕到心。返回线脊 0..1 */
float lei(vec2 p){ vec2 c=floor(p), u=fract(p)-.5; if(mod(c.x+c.y,2.)>.5) u=-u; float d=.142; float r=max(abs(u.x),abs(u.y)); if(u.y<0.&&u.x>0.&&u.x>-u.y&&u.x-d<-u.y) r=-u.y; float f=abs(fract(r/d)-.5)*d; return (1.-ss(.026,.046,f))*(1.-ss(.445,.465,max(abs(u.x),abs(u.y)))); }
float smin2(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float seg(vec2 p,vec2 a,vec2 b,float ra,float rb){ vec2 d=b-a; float h=clamp(dot(p-a,d)/dot(d,d),0.,1.); return length(p-a-d*h)-mix(ra,rb,h); }
/* 一个云头：d 并进轮廓，g 卷涡的刻槽 0..1 */
void juan(vec2 p,vec3 c,float dir,inout float d,inout float g){ vec2 e=p-c.xy; float r=length(e); float t=r/c.z*2.15-dir*atan(e.y,e.x+1e-6)/6.2831853+.25; float gr=1.-ss(.07,.17,abs(fract(t)-.5)); gr*=ss(.10,.24,r/c.z)*(1.-ss(.90,.98,r/c.z)); float in1=1.-ss(-.004,.004,r-c.z); g=mix(g,gr,in1); d=smin2(d,r-c.z,.02); }
float bead(float y,float w){ float k=clamp(y/w,-1.,1.); return sqrt(max(0.,1.-k*k)); }
float pick(float h,float d,float v){ return mix(h*ss(.0,.013,d),v,1.-ss(-.0035,.0025,d)); } /* 把一块压在前面的浮雕叠上去：轮廓外留一圈凹沟 */
float lay(float h,float d,float v){ return mix(h,max(h*.7,v),1.-ss(-.004,.003,d)); } /* 同上，但不留凹沟：腿根贴在身子上，留了沟就像把身子切断 */
float dm(float d,float r){ return sqrt(clamp(-d/r,0.,1.)); }
float bez(vec2 p,vec2 a,vec2 b,vec2 c,float ra,float rb,out float u){ float d=9.; u=0.; vec2 q=a; for(int i=1;i<=9;i++){ float t=float(i)/9.; vec2 n=mix(mix(a,b,t),mix(b,c,t),t); vec2 e=n-q; float h=clamp(dot(p-q,e)/dot(e,e),0.,1.); float tt=t+(h-1.)/9.; float k=length(p-q-e*h)-mix(ra,rb,tt); if(k<d){ d=k; u=tt; } q=n; } return d; }
/* 火焰、鬃、云尾：一头圆一头尖的弯条，正中一道棱 */
void flame(vec2 p,vec2 a,vec2 b,vec2 c,float r,float top,inout float h){ if(length(p-b)>length(a-b)+length(c-b)+r+.02) return; /* 够不着就不算：一格里有几十条，省九成 */ float u; float d=bez(p,a,b,c,r,.0008,u); h=pick(h,d,top-.30*(1.-dm(d,r))); }
/* 一朵顺着同一个方向流的云：卷头在前，拖一条长尾 */
void yun(vec2 p,vec2 o,float s,float dir,inout float h){ vec2 q=(p-o)/s; if(dot(q,q)>.16) return; q.y*=dir; float d=9.,g=0.,u; d=min(d,bez(q,vec2(.02,-.045),vec2(-.10,-.075),vec2(-.27,.010),.030,.002,u)); d=smin2(d,bez(q,vec2(-.02,.0),vec2(-.09,.0),vec2(-.17,.060),.026,.002,u),.02); juan(q,vec3(.0,.0,.058),-1.,d,g); juan(q,vec3(.074,-.030,.036),-1.,d,g); h=pick(h,d*s,.50+.28*dm(d*s,.03*s)-.26*g); }
/* 行龙逐珠：一条连着的 S 形长带，从尾火一路弯到后脑勺，头、四爪、尾鬃都接在带上；一路往同一个方向跑。一圈十二条，首尾相接 */
const vec2 LK[10]=vec2[10](vec2(-.468,-.012),vec2(-.392,.062),vec2(-.292,.052),vec2(-.222,-.128),vec2(-.098,-.128),vec2(-.030,.112),vec2(.082,.128),vec2(.128,-.030),vec2(.196,-.046),vec2(.268,.058)); /* 二次 B 样条的控制点：相邻两段处处切线相接，带子不会断 */
/* 离带子中线最近的一点：返回 (带内深度 = 距离 − 半宽, 在背脊哪一侧的有符号距离, 弧长, 走到全长的几分之几)；w 那一处的半宽 */
vec4 dai(vec2 p,out float w){ vec4 o=vec4(9.,0.,0.,0.); w=.01; float acc=0.; vec2 q=.5*(LK[0]+LK[1]); for(int i=1;i<=48;i++){ int k=(i-1)/6; float t=float(i-k*6)/6.; vec2 a=.5*(LK[k]+LK[k+1]), b=LK[k+1], c=.5*(LK[k+1]+LK[k+2]), n=mix(mix(a,b,t),mix(b,c,t),t), e=n-q, r=p-q; float l=length(e), h=clamp(dot(r,e)/(l*l),0.,1.), u=(float(i)-1.+h)/48., wd=mix(.007,.044,ss(0.,.36,u))*mix(1.,.80,ss(.70,1.,u)), d=length(r-e*h); if(d-wd<o.x){ o=vec4(d-wd,sign(e.x*r.y-e.y*r.x)*d,acc+l*h,u); w=wd; } acc+=l; q=n; } return o; }
float long1(vec2 p,vec2 x){
  float yc=abs(p.y), h=.12+.17*lei(vec2(x.x*32.,(p.y+.5)*32.))*(1.-ss(.246,.252,yc)), u;
  yun(p,vec2(-.075,.198),.62,1.,h); yun(p,vec2(-.262,-.196),.60,-1.,h); yun(p,vec2(.425,-.178),.72,-1.,h); yun(p,vec2(.30,.212),.50,1.,h);
  /* 远侧的两条腿先垫在身子后面 */
  { float d=bez(p,vec2(.128,.012),vec2(.140,-.120),vec2(.205,-.128),.026,.012,u); h=pick(h,d,.46+.2*dm(d,.02)); for(int i=0;i<3;i++){ float a=.55-float(i)*.62; vec2 e=vec2(cos(a),sin(a)); flame(p,vec2(.205,-.128),vec2(.205,-.128)+e*.030,vec2(.205,-.128)+e*.046+vec2(.004,-.012),.0095,.62,h); } }
  { float d=bez(p,vec2(-.268,.012),vec2(-.315,-.055),vec2(-.375,-.085),.024,.012,u); h=pick(h,d,.46+.2*dm(d,.02)); for(int i=0;i<3;i++){ float a=-1.9-float(i)*.62; vec2 e=vec2(cos(a),sin(a)); flame(p,vec2(-.375,-.085),vec2(-.375,-.085)+e*.030,vec2(-.375,-.085)+e*.046+vec2(-.010,-.002),.0095,.62,h); } }
  /* 身子：沿着弯走的管，背上一道锯齿的鳍，肚皮一节一节，当中披鳞 */
  { float w; vec4 b=dai(p,w); float d=b.x, s=b.z, k=b.w, v=clamp(b.y/w,-1.,1.); float fin=abs(fract(s*34.)-.5)*2.; float df=d-.017*(.25+.75*fin)*step(0.,b.y)*ss(.02,.22,k)*(1.-ss(.92,1.,k)); h=pick(h,df,.50+.10*fin);
    float top=.66+.34*sqrt(max(0.,1.-v*v)); float rows=(v*.5+.5)*4.2; vec2 q=vec2(s*46.+.5*mod(floor(rows),2.),fract(rows)); float sc=length(vec2(fract(q.x)-.35,(q.y-.5)*.9)); float kl=.13*ss(.30,.50,sc)*(1.-ss(.55,.75,sc))*ss(.06,.26,k); float bl=ss(-.50,-.58,v); float pl=abs(fract(s*40.+v*.25)-.5); top-=mix(kl,.20*ss(.34,.48,pl),bl); top-=.16*(1.-ss(.03,.07,abs(v+.54)))*ss(.10,.30,k); h=pick(h,d,top); }
  /* 尾：几片火焰 */
  { vec2 o=vec2(-.425,.026); flame(p,o+vec2(.02,.0),o+vec2(-.02,.045),o+vec2(-.058,.040),.013,.78,h); flame(p,o+vec2(.02,.0),o+vec2(-.03,-.030),o+vec2(-.062,-.022),.011,.74,h); flame(p,o+vec2(.02,.0),o+vec2(-.03,.010),o+vec2(-.070,.012),.012,.84,h); }
  /* 近侧的前腿（往前探）与后腿（往后蹬） */
  { vec2 k=p-vec2(.050,.098); float rk=length(k), d=rk-.034; d=smin2(d,bez(p,vec2(.050,.092),vec2(.030,.172),vec2(.120,.170),.030,.0135,u),.02); h=lay(h,d,.80+.26*dm(d,.028)-.20*(1.-ss(.05,.13,abs(fract(rk/.027+atan(k.y,k.x)/6.2831853+.4)-.5)))*(1.-ss(.026,.031,rk))); for(int i=0;i<4;i++){ float a=1.0-float(i)*.58; vec2 e=vec2(cos(a),sin(a)), o=vec2(.125,.170); flame(p,o,o+e*.036,o+e*.050+vec2(.006,-.014),.0105,.98,h); } flame(p,vec2(.028,.130),vec2(-.01,.172),vec2(-.052,.166),.0095,.84,h); }
  { vec2 k=p-vec2(-.172,-.096); float rk=length(k), d=rk-.034; d=smin2(d,bez(p,vec2(-.172,-.100),vec2(-.085,-.172),vec2(-.150,-.206),.030,.0135,u),.02); h=lay(h,d,.80+.26*dm(d,.028)-.20*(1.-ss(.05,.13,abs(fract(rk/.027-atan(k.y,k.x)/6.2831853+.4)-.5)))*(1.-ss(.026,.031,rk))); for(int i=0;i<4;i++){ float a=-1.15-float(i)*.58+.0; vec2 e=vec2(cos(a),sin(a)), o=vec2(-.152,-.203); flame(p,o,o+e*.030,o+e*.042+vec2(-.010,.002),.0098,.98,h); } flame(p,vec2(-.115,-.115),vec2(-.070,-.150),vec2(-.036,-.142),.0095,.84,h); }
  /* 头 */
  if(p.x>.03){ vec2 o=vec2(.250,.050); float a=-.06; vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*(p-o)/.112;
    /* 鬃与角往后飘 */
    flame(q,vec2(-.30,.10),vec2(-.95,.05),vec2(-1.35,.42),.16,.78,h); flame(q,vec2(-.30,-.10),vec2(-.90,-.30),vec2(-1.30,-.10),.15,.74,h); flame(q,vec2(-.25,-.30),vec2(-.70,-.75),vec2(-1.10,-.62),.14,.70,h); flame(q,vec2(.05,-.42),vec2(-.20,-.95),vec2(-.62,-1.08),.12,.70,h);
    flame(q,vec2(-.10,.28),vec2(-.35,.80),vec2(-1.02,.86),.105,.98,h); flame(q,vec2(-.40,.68),vec2(-.45,.95),vec2(-.72,1.12),.06,.92,h);
    float d=bez(q,vec2(-.10,-.28),vec2(.35,-.55),vec2(.82,-.40),.17,.065,u); h=pick(h,d*.112,.66+.22*dm(d,.14)); /* 下颌 */
    flame(q,vec2(.55,-.46),vec2(.50,-.75),vec2(.28,-.88),.075,.72,h);
    d=length((q-vec2(-.08,.02))*vec2(.92,1.))-.40; d=smin2(d,bez(q,vec2(.05,.10),vec2(.45,.12),vec2(.90,.10),.27,.165,u),.12); d=smin2(d,length(q-vec2(.97,.20))-.145,.08); d=smin2(d,length(q-vec2(.20,.30))-.17,.10); 
    float t=.82+.30*dm(d,.30); t-=.30*(1.-ss(.035,.07,length(q-vec2(1.03,.20)))); t-=.26*(1.-ss(.03,.06,abs(length((q-vec2(.20,.22))*vec2(.9,1.1))-.135))); t-=.22*(1.-ss(.02,.05,abs(length(q-vec2(-.05,-.05))-.34)))*step(q.x,-.02); t-=.14*(1.-ss(.02,.05,abs(fract(q.x*4.6)-.5)*.22))*ss(.42,.5,q.x)*(1.-ss(.80,.86,q.x))*step(.10,q.y); h=pick(h,d*.112,t);
    for(int i=0;i<4;i++){ float z=.30+.17*float(i); flame(q,vec2(z,-.09),vec2(z+.02,-.17),vec2(z+.0,-.25),.045,.92,h); }
    flame(q,vec2(.90,.05),vec2(1.35,-.15),vec2(1.30,-.62),.045,.90,h); }
  /* 火焰宝珠 */
  { vec2 o=vec2(.446,.050); flame(p,o+vec2(-.014,-.020),o+vec2(-.052,-.006),o+vec2(-.074,.030),.018,.64,h); flame(p,o+vec2(-.014,.008),o+vec2(-.036,.052),o+vec2(-.074,.072),.020,.70,h); flame(p,o+vec2(.012,.014),o+vec2(-.004,.066),o+vec2(-.046,.112),.024,.76,h); flame(p,o+vec2(.024,.008),o+vec2(.036,.056),o+vec2(.004,.090),.014,.70,h); float d=length(p-o)-.032; h=pick(h,d,.80+.36*dm(d,.032)-.16*(1.-ss(.0015,.004,abs(d+.013)))); }
  return h; }
/* 柱身 */
float body(vec2 x){ vec2 c=vec2(fract(x.x),fract(x.y)); float y=c.y<.5?c.y:c.y; float yc=abs(c.y-.5); float h=0.; float e=.5-yc; /* e：离箍环中线多远 */
  h=max(h,bead(e,.040)*1.35); h=max(h,bead(e-.057,.011)*.8);
  float bn=ss(.074,.080,e)*(1.-ss(.205,.211,e)); h=max(h,bn*.30); float ly=(e-.0800)/.125; if(ly>0.&&ly<1.) h=max(h,.30+.62*lei(vec2(x.x*8.,c.y<.5?ly:-ly)));
  h=max(h,bead(e-.226,.012)*.9);
  if(yc<.262) h=max(h,max(0.,long1(vec2(c.x-.5,c.y-.5),x)));
  return h; }
/* 柱脚：海水江崖。y 0..1 对应柱脚全高，x 一格；近的浪压着远的浪，山从浪里立起来 */
float foot(vec2 x){ float A=uK.y; vec2 p=vec2(x.x,x.y*A); /* 与 x 同单位 */ float H=A; float h=0.;
  h=max(h,.12+.16*lei(vec2(x.x*32.,p.y*32.))*ss(H*.45,H*.6,p.y));
  /* 山：正中三峰，两格之间一座矮的 */
  float c=fract(x.x)-.5, ax=abs(c); float pk=max(H*.90-ax*1.55-.012*abs(sin(ax*70.)),max(H*.66-abs(ax-.085)*1.9,H*.46-abs(ax-.165)*1.9)); float bx=.5-ax; pk=max(pk,H*.56-bx*1.5); float dm=pk-p.y; float mm=ss(0.,.005,dm); float st=abs(fract(dm*26.)-.5); h=mix(h*ss(.0,.012,-dm),.52+.30*ss(.12,.30,st)-.12*ss(.03,.18,dm),mm);
  /* 浪头：卷起来的水花 */
  for(int i=0;i<2;i++){ float d=9.,g=0.; vec2 u=vec2(c-(i==0?-.285:.255),p.y-H*(i==0?.50:.44)); juan(u,vec3(.0,.004,.046),-1.,d,g); juan(u,vec3(.052,-.022,.032),-1.,d,g); juan(u,vec3(-.054,-.024,.034),-1.,d,g); juan(u,vec3(.040,.034,.020),-1.,d,g); d=smin2(d,seg(u,vec2(-.02,.0),vec2(-.125,-.050),.036,.012),.02); float m=1.-ss(-.005,.002,d); h=mix(h*ss(.0,.012,d),.60+.32*sqrt(clamp(-d/.04,0.,1.))-.36*g,m); }
  /* 三层叠浪 */
  for(int i=0;i<4;i++){ float k=float(3-i); float w=.125; vec2 u=vec2(fract(x.x/w+.5*mod(k,2.))-.5,0.)*w; u.y=p.y-(k*.034-.022); float r=length(u*vec2(1.,1.15)); float m=1.-ss(.064,.067,r); float rg=abs(fract(r/.0168+.12)-.5); h=mix(h*(ss(.066,.074,r)*.4+.6),.45+.10*(3.-k)*.5+.34*ss(.12,.32,rg),m); }
  h=max(h,bead(p.y-H,.020)*1.2); h=max(h,bead(p.y,.014)*1.2); return h; }
float hh(vec2 x){ return uK.x<.5?body(x):foot(x); }
/* 21 次求高并进一个循环，hh 只写一处：显卡驱动会把它整个内联，原先写了六处，Windows 上要编译很久 */
void main(){ vec2 e=vec2(.0011,0.); float A=.0125, h=0., av=0.; vec2 g=vec2(0.);
  for(int i=0;i<21;i++){ vec2 o=vec2(0.); if(i==1) o=e.xy; else if(i==2) o=-e.xy; else if(i==3) o=e.yx/uK.y; else if(i==4) o=-e.yx/uK.y; else if(i>4){ float a=float(i-5)*2.4, r=.004+.018*sqrt(float(i-5)/16.); o=vec2(cos(a),sin(a)/uK.y)*r; }
    float v=hh(q+o); if(i==0) h=v; else if(i==1) g.x+=v; else if(i==2) g.x-=v; else if(i==3) g.y+=v; else if(i==4) g.y-=v; else av+=v; }
  g*=A/(2.*e.x); av/=16.; gl_FragColor=vec4(clamp(g/3.+.5,0.,1.),clamp(h/1.4,0.,1.),clamp((h-av)*.9+.5,0.,1.)); }`;

const TEX = {};
/** 烘好的浮雕图：RG 坡度，B 高，A 凹凸（.5 平，低凹高凸）。which 0 柱身 1 柱脚 */
export function zhuTex(r, which = 0) {
  if (TEX[which]) return TEX[which]; const s = Q.name === 'high' || Q.name === 'mid' ? 2048 : 1024, H = which ? s >> 2 : s;
  const rt = new THREE.WebGLRenderTarget(s, H, { type: THREE.UnsignedByteType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, anisotropy: 8, wrapS: THREE.RepeatWrapping, wrapT: which ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping });
  const go = () => later(function* () {
    const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { uK: { value: new THREE.Vector2(which, which ? FOOT / CELL : 1) } }, vertexShader: 'varying vec2 q; void main(){ q=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: BAKE });
    const g = new THREE.PlaneGeometry(2, 2), sc = new THREE.Scene(), k = new THREE.Mesh(g, m); k.frustumCulled = false; sc.add(k); if (jobs.lazy) { r.compile(sc, new THREE.Camera()); const p = r.properties.get(m).currentProgram, t0 = performance.now(); while (jobs.lazy && p && !p.isReady() && performance.now() - t0 < 30000) yield; }
    // 切成横条画，一条一让；最后一条才生成多级缩小
    const n = 24, cam = new THREE.Camera(); rt.scissorTest = true; for (let i = 0; i < n; i++) { const old = r.getRenderTarget(); const y0 = Math.round((i * H) / n), y1 = Math.round(((i + 1) * H) / n); rt.scissor.set(0, y0, s, y1 - y0); /* 边界取整：分数的裁剪框会漏掉一行，柱身上就是一道道横的黑线 */ rt.texture.generateMipmaps = i === n - 1; const ac = r.autoClear; r.autoClear = false; r.setRenderTarget(rt); r.render(sc, cam); r.setRenderTarget(old); r.autoClear = ac; if (i < n - 1) yield; }
    rt.scissorTest = false; rt.texture.generateMipmaps = true; m.dispose(); g.dispose();
  });
  rt.texture.userData.rt = rt; rt.texture.userData.redo = go; rt.texture.userData.seq = ++SEQ.n; go(); return (TEX[which] = rt.texture);
}

/**
 * 着色器片段：要有 uniform sampler2D uZhu（柱身图）。
 *   vec4 zhu(sampler2D t, vec3 o, float v)     o 指向柱面的方向（只看 xz），v＝离纹样起点的高 / 半径 → xy 坡度（切向、轴向），z 高 0..1，w 凹凸 -1..1
 *   vec4 zhuK(sampler2D t, vec3 o, float w, vec2 dw, float k)   底层取图：w 轴向坐标（格），dw 它的屏幕导数，k 绕一圈的格数相对十二格的倍数
 *   void capUv(float y, inout float w, inout vec2 dw, out float k)   箍身（棍两头那截粗箍）的排法：y＝离箍底的高 / 半径，2.18..4.32 之间铺满——正中一圈大龙（绕一周六条），上下各一圈小的
 *   vec3 zhuG(vec4 z, vec3 o, float R, float H, float ks)   换成 s.g：R 柱半径（米），H 局部 y 一个单位是多少米，ks 见 zhuKs
 *   void zhuCol(vec4 z, float gild, out vec3 col, out float rough)   暗金底：凹处发黑，凸处磨亮；gild 0 老铜 → 1 通体鎏金
 */
export const ZHU_GLSL = /* glsl */`
vec4 zhuAt(sampler2D t, vec3 o, float v, vec2 sc){ vec2 d=o.xz; float r2=max(dot(d,d),1e-8); vec3 ox=dFdx(o), oy=dFdy(o); vec2 da=vec2(d.y*ox.x-d.x*ox.z,d.y*oy.x-d.x*oy.z)/r2/${CELL.toFixed(6)}; vec2 uvz=vec2(atan(d.x,d.y)/${CELL.toFixed(6)},v*sc.x+sc.y); vec4 q=textureGrad(t,uvz,vec2(da.x,dFdx(v)*sc.x),vec2(da.y,dFdy(v)*sc.x)); return vec4((q.xy-.5)*3.,q.z*1.4,(q.w-.5)*2.); }
vec4 zhu(sampler2D t, vec3 o, float v){ return zhuAt(t,o,v,vec2(${(1 / CELL).toFixed(6)},0.)); }
vec4 zhuK(sampler2D t, vec3 o, float w, vec2 dw, float k){ vec2 d=o.xz; float r2=max(dot(d,d),1e-8); vec3 ox=dFdx(o), oy=dFdy(o); vec2 da=vec2(d.y*ox.x-d.x*ox.z,d.y*oy.x-d.x*oy.z)/r2/${CELL.toFixed(6)}*k; vec4 q=textureGrad(t,vec2(atan(d.x,d.y)/${CELL.toFixed(6)}*k,w),vec2(da.x,dw.x),vec2(da.y,dw.y)); return vec4((q.xy-.5)*3.,q.z*1.4,(q.w-.5)*2.); }
void capUv(float y, out float w, out vec2 dw, out float k){ float m=step(abs(y-3.25),${(CELL).toFixed(6)}); k=mix(1.,.5,m); w=(y-3.25)/${CELL.toFixed(6)}*k+.5*m; dw=vec2(dFdx(y),dFdy(y))/${CELL.toFixed(6)}*k; } /* 正中那圈大一倍；三圈的边都落在箍环线上，所以接得上。坡度与大小无关，不用另算 */
float zhuKs(vec3 wp, vec3 p){ return (length(dFdx(wp))+length(dFdy(wp)))/(length(dFdx(p))+length(dFdy(p))+1e-12); }
vec3 zhuG(vec4 z, vec3 o, float R, float H, float ks){ vec2 d=normalize(o.xz+1e-6); return (vec3(d.y,0.,-d.x)*z.x*R+vec3(0.,z.y*H,0.))/max(ks,1e-9); }
void zhuCol(vec4 z, float gild, out vec3 col, out float rough){ float hi=smoothstep(.22,.95,z.z), cv=clamp(z.w*.5+.5,0.,1.); float pit=smoothstep(.52,.26,cv)*(1.-hi*.5), wear=smoothstep(.54,.78,cv);
  vec3 dk=mix(vec3(.052,.034,.017),vec3(.30,.175,.050),gild*gild), au=mix(vec3(.40,.255,.095),vec3(.74,.465,.135),gild); col=mix(dk,au,hi*.85); col*=1.-mix(.72,.5,gild)*pit; col+=vec3(.34,.24,.10)*wear*(.35+.65*hi); rough=mix(.58,.36,hi)-.12*wear+.12*pit; }
`;
/** 立体的箍环：以柱半径为单位，每隔 every 格一道，一共 n 道，从 y=0 起。套在柱身外面，剪影上才看得见。bake.z=2 供材质认 */
export function hoopGeo(n = 8, { every = 1, seg = 96, big = 1 } = {}) {
  const G = new Geo(), w = 0.040 * CELL * big, L = lathe([[0.995, -w * 1.75], [1 + w * 0.32, -w * 1.7], [1 + w * 0.42, -w * 1.35], [1 + w * 0.22, -w * 1.05], [1 + w * 0.62, -w * 0.82], [1 + w * 0.92, -w * 0.42], [1 + w, 0], [1 + w * 0.92, w * 0.42], [1 + w * 0.62, w * 0.82], [1 + w * 0.22, w * 1.05], [1 + w * 0.42, w * 1.35], [1 + w * 0.32, w * 1.7], [0.995, w * 1.75]], seg, { sharp: 60 });
  for (let i = 0; i < n; i++) G.add(L, M4(0, i * every * CELL, 0)); for (let j = 0; j < G.count; j++) G.b[j * 4 + 2] = 2; return G.build();
}
/** 细棍中段的云雷纹：金箍棒（wukong_gear.js）与 2-4 起手那根（jinxian.js 的 rushStaff）共用一笔。q 一格一个，一圈排两个 */
export const YUNLEI = `/* 云雷纹：一格一个方里带圆的回旋，尾巴顺着底线接到下一格，隔行反着转，一整圈是连着的一笔。hw 线的半宽（格） */
float yunlei(vec2 q, float hw, float aa){ float row=floor(q.y), m=mod(row,2.)<1.?1.:-1.; q.x+=.5*mod(row,2.); vec2 c=fract(q)-.5; c.x*=m; float r=length(c*vec2(1.,1.04)), a=fract(atan(c.y,c.x)/6.2831853+.25), P=.225, k=floor((r-.05-P*a)/P+.5), d=abs(r-.05-P*(a+k)); if(.05+P*(a+k)>.44||k<0.) d=1.; d=min(d,abs(c.y+.46)); return 1.-smoothstep(hw-aa,hw+aa,d); }
`;
