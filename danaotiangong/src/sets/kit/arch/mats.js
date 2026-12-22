// 营造材质：琉璃、朱漆、鎏金、汉白玉、青铜、彩画、地面、灯、幡、岩。每种一个着色程序，靠 bk.y（纹样编号）分出很多种面。
// 约定：uv 以面心为原点（米）；bk.x 遮蔽；bk.y 纹样编号；bk.zw 面的半宽、半高。
import * as THREE from 'three';
import { mat as mat0 } from '../../../engine/mat.js';

// 记住配方，tint() 才能换色重做而不增加着色程序
const mat = (o) => { const m = mat0(o); m.userData.make = (x) => mat({ ...o, ...x, uniforms: { ...o.uniforms, ...x.uniforms } }); return m; };

// —— 颜料与纹样（线性空间颜色）。退晕：由外缘白线向内，浅→中→深，一圈圈叠出来，是宋式彩画的魂。
export const PAINT = /* glsl */`
const vec3 QING1=vec3(.008,.040,.105), QING2=vec3(.026,.115,.235), QING3=vec3(.16,.33,.46);
const vec3 LV1=vec3(.012,.052,.040), LV2=vec3(.045,.150,.105), LV3=vec3(.24,.42,.31);
const vec3 ZHU1=vec3(.15,.016,.009), ZHU2=vec3(.38,.045,.020), ZHU3=vec3(.80,.27,.14);
const vec3 BAI=vec3(.80,.74,.60), JIN=vec3(.78,.44,.11), MO=vec3(.012,.012,.02);
/* 屏幕导数统一在分支外先算好：gU 为 uv 的像素跨度（米），gW 为世界跨度，gQ 为当前花纹坐标的像素跨度 */
vec2 gU; float gW, gQ;
#define BEGIN gU=max(fwidth(uv),vec2(1e-6)); gW=length(fwidth(wp)); gQ=.02;
float LW(float f){ return 1.-smoothstep(.22,.6,f*gW); }
bool isM(float m,float k){ return abs(m-k)<.5; }
float rnd(vec2 p){ return h21(p); }
/* d：到边的距离（以带宽为单位）；返回颜色，g 为金线 */
vec3 tuiyun(float d, float a, vec3 deep, vec3 mid, vec3 light, inout float g){ a=clamp(a,1e-4,1.);
  vec3 c=mix(BAI,light,smoothstep(1.-a,1.+a,d)); c=mix(c,mid,smoothstep(2.-a,2.+a,d)); c=mix(c,deep,smoothstep(3.1-a,3.1+a,d)); g=max(g,1.-smoothstep(.42-a,.42+a,d)); return c; }
/* 宝相花：q 为单位圆坐标。返回颜色，g 金线，k 花体遮罩 */
vec3 baoxiang(vec2 q, float n, inout float g, out float k){ float r=length(q), a=atan(q.y,q.x+1e-5); vec3 c=QING1; k=0.; float w=clamp(gQ,1e-4,.3);
  float R1=.80+.17*abs(cos(a*n*.5)); float R2=.56+.12*abs(sin(a*n*.5)); float R3=.34+.06*abs(cos(a*n*.5)); float R4=.16;
  float s1=1.-smoothstep(R1-w,R1+w,r), s2=1.-smoothstep(R2-w,R2+w,r), s3=1.-smoothstep(R3-w,R3+w,r), s4=1.-smoothstep(R4-w,R4+w,r);
  c=mix(c,mix(LV2,LV3,smoothstep(.55,.95,r/R1)),s1); c=mix(c,mix(ZHU2,ZHU3,smoothstep(.55,1.,r/R2)),s2); c=mix(c,mix(QING2,QING3,smoothstep(.5,1.,r/R3)),s3); c=mix(c,JIN,s4);
  g=max(g,max(max(1.-smoothstep(.018,.018+w*1.5,abs(r-R1)),1.-smoothstep(.016,.016+w*1.5,abs(r-R2))),max(1.-smoothstep(.014,.014+w*1.5,abs(r-R3)),s4))); k=s1; return c; }
/* 缠枝卷草：沿 x 走的波状主茎，每半周一个涡卷，涡心一朵小花。p.y ∈ -1..1。返回 x 茎叶 y 花 */
vec2 juancao(vec2 p){ float x=p.x; float s=sign(sin(x*1.5708)); float cx=(floor(x*.5)+.5)*2.; float st=abs(p.y-.62*sin(x*1.5708)*.9); float stem=1.-smoothstep(.07,.13,st);
  vec2 q=vec2(x-cx,p.y+s*.16); float r=length(q), a=atan(q.y,q.x*s+1e-5); float sp=abs(fract(r*2.1-a/6.2831853+.1)-.5); float curl=(1.-smoothstep(.10,.18,abs(sp-.5+.36)*1.))*step(r,.8);
  float leaf=smoothstep(.55,.8,sin(a*7.+r*9.))*smoothstep(.86,.72,r)*smoothstep(.42,.55,r); float fl=1.-smoothstep(.16+.05*cos(a*5.),.20+.05*cos(a*5.),r); return vec2(max(max(stem,leaf),curl*.9),fl); }
/* 云气：层叠的流云纹，用作浮雕高度 */
float yunqi(vec2 p){ float h=0.; for(int i=0;i<2;i++){ vec2 q=p*(1.+float(i)*.7)+float(i)*3.7; q.x+=.5*mod(floor(q.y),2.)+.25*sin(q.y*2.1); vec2 c=vec2(h21(floor(q))-.5,h21(floor(q)+7.)-.5)*.18; vec2 f=fract(q)-.5-c; f.y*=1.35; float r=length(f), a=atan(f.y,f.x+1e-5); float sp=.5+.5*cos(6.2831853*(r*5.5)-a); float e=1.-smoothstep(.30,.46,r); h=max(h,e*(.45+.55*sp)); 
  float tail=(1.-smoothstep(.04,.13,abs(f.y+.27-.1*sin(q.x*6.3))))*.55; h=max(h,tail); } return h; }
/* 莲瓣：x 周期为 1，y 0..1 自瓣根到瓣尖。返回高度 */
float lianban(vec2 p){ float o=0.; for(int i=0;i<2;i++){ float x=fract(p.x+.5*float(i))-.5; float y=clamp(p.y,0.,1.); float w=.49*pow(max(sin(3.14159*pow(y*.86+.09,.72)),0.),.6); float d=w-abs(x); float b=smoothstep(0.,.10,d)*(.7+.3*smoothstep(0.,.28,d))-.22*(1.-smoothstep(.0,.035,abs(d-.12))); o=max(o,b*(i==0?.72:1.)); } return o; }
`;

const DECL = PAINT;

const TILE = /* glsl */`
  BEGIN
  float m=bk.y; vec3 base=s.col; float row=bk.z; float al=1.;
  if(m<1.5){ // 0 筒瓦 1 板瓦：沿坡每节一道接缝
    float L=uPitch*1.55; float y=uv.y/L+(m>.5?.5:0.); float id2=floor(y), f=fract(y); float k=LW(1.4/L);
    float r1=rnd(vec2(row,id2)), r2=rnd(vec2(id2,row+31.)); 
    float jo=smoothstep(.0,.05,f)*(1.-smoothstep(.965,1.,f)); s.h=(m>.5?-1.:1.)*(f*.10+ (jo-1.)*.16)*uPitch*k*.7;
    vec3 v=base*(.72+.5*r1); v=mix(v,v*vec3(1.25,.92,.7),step(.86,r2)); s.col=mix(base*.92,v,.35+.65*k); s.col*=mix(1.,.45+.55*jo,k);
    s.rough=mix(.2,.42,r2)+(1.-k)*.12; if(m>.5){ s.col*=.42; s.rough+=.12; }
    s.col*=.82+.36*vnoise(wp*.35)*1.; 
  } else if(m<2.5){ // 正脊、垂脊：叠瓦线 + 流云
    float k=LW(3./uPitch); float y=bk.w>0.?uv.y:uv.x; float t=abs(fract(uv.x/uPitch*2.4)-.5); float ln=smoothstep(.0,.13,t); s.h=(ln*.06+yunqi(vec2(uv.y,uv.x)/uPitch*.95)*.10)*uPitch*k; s.col*=mix(.8,.55+.45*ln,k); s.rough=.26; s.col=mix(s.col,JIN*.9,.25*k*yunqi(vec2(uv.y,uv.x)/uPitch*.95)); s.metal*=1.;
  } else if(m<3.5){ s.rough=.24; s.col*=.62+.5*bk.x; float e=bk.x; s.col*=.8+.4*vnoise(p*9.); } // 塑件：鸱吻、脊兽
  else if(m<4.5){ // 瓦当：圆心莲花
    float r=length(uv)/max(bk.z,1e-3); float a=atan(uv.y,uv.x+1e-5); float k=LW(5./max(bk.z,.01)*.25); float rim=smoothstep(.76,.82,r); float pt=smoothstep(.0,.3,abs(sin(a*4.)))*smoothstep(.28,.34,r)*(1.-smoothstep(.62,.72,r)); float ce=1.-smoothstep(.2,.26,r); s.h=(rim+pt+ce)*.03*bk.z*k*4.; s.col=mix(s.col*.75,JIN,(.35*rim+.6*pt+.7*ce)*k); s.metal=mix(s.metal,.8,(pt*.6+ce)*k); s.rough=.3; }
  else { // 远景整面瓦：沟垄全靠着色
    float x=uv.x/uPitch; float k=LW(1./uPitch); float c=abs(fract(x)-.5)*2.; float r1=rnd(vec2(floor(x),floor(uv.y/uPitch/1.55))); s.h=sqrt(max(0.,1.-c*c))*uPitch*.42*k; float kb=LW(.25/uPitch), x4=abs(fract(x*.25)-.5)*2.; s.col*=mix(.62*mix(1.,.74+.42*smoothstep(.1,.9,x4),kb)*(.72+.56*vnoise(vec3(uv*vec2(.55,.16),1.))),mix(.30,1.,smoothstep(.95,.35,c))*(.8+.4*r1),k); s.rough=mix(.40,.28,k); }
  s.emit+=s.col*uSelf;
`;
const LAC = /* glsl */`
  BEGIN
  float m=bk.y; vec2 hs=bk.zw; float w=vnoise(p*vec3(2.1,.7,2.1)); s.col*=.72+.5*w; s.rough=mix(.26,.5,vnoise(p*vec3(5.,1.6,5.)+7.)); s.h=(vnoise(p*vec3(17.,3.,17.))-.5)*.0025*lod(17.);
  if(m>.5&&m<2.5){ // 1 隔扇：上格心、中绦环、下裙板；2 直棂窗
    vec2 q=uv/hs; float fr=min(hs.x-abs(uv.x),hs.y-abs(uv.y)); float g=0.; float glow=0.; vec3 c=s.col;
    float yb=hs.y*(m<1.5?-.30:-.55); float cell=max(hs.x*.36,.16);
    if(uv.y>yb){ // 三交六椀菱花 / 直棂
      float lat; float k=LW(1.4/cell); if(m<1.5){ vec2 z=uv/cell; float l1=abs(fract(z.x)-.5), l2=abs(fract(z.x*.5+z.y*.866)-.5), l3=abs(fract(z.x*.5-z.y*.866)-.5); float d=min(min(.5-l1,.5-l2),.5-l3); lat=1.-smoothstep(.05,.10,d); vec2 cc=vec2(fract(z.x)-.5,fract(z.y)-.5); lat=max(lat,.0); }
      else { float z=uv.x/cell*1.6; lat=1.-smoothstep(.20,.26,abs(fract(z)-.5)); }
      lat=mix(.42,lat,k); float bor=1.-smoothstep(.055,.075,min(fr,uv.y-yb)); lat=max(lat,bor); c=mix(vec3(.30,.17,.08),s.col*1.1,lat); g=max(g,(1.-smoothstep(.006,.014,abs(min(fr,uv.y-yb)-.07)))); s.h+=lat*.03; float n=.25+1.0*pow(vnoise(wp*vec3(.42,.12,.42)+3.),1.4); glow=(1.-lat)*n*smoothstep(-1.1,.6,-q.y*.4+.6); s.rough=mix(.8,s.rough,lat); }
    else { vec2 e=vec2(hs.x-abs(uv.x),min(uv.y+hs.y,yb-uv.y)); float d=min(e.x,e.y); float inn=smoothstep(.10,.12,d); g=max(g,1.-smoothstep(.007,.016,abs(d-.10))); vec2 z=vec2(uv.x,uv.y-(yb-hs.y)*.5)/hs.x; float kk; float gg=0.; gQ=gU.x/hs.x*1.25; vec3 b=baoxiang(z*1.25,8.,gg,kk); g=max(g,gg*kk*.9); s.h+=inn*.01+gg*kk*.01; c=mix(c,c*.7,inn); c=mix(c,c*1.4,kk*.4); }
    s.col=mix(c,JIN,g); s.metal=g; s.rough=mix(s.rough,.32,g); s.emit+=uGlow*glow*vec3(1.,.44,.13);
  }
  if(m>2.5){ // 3 大门板：竖向板缝，边框
    float k=LW(1.6); float t=abs(fract(uv.x*.8)-.5); s.h+=-(1.-smoothstep(.0,.02,.5-t))*.02*k; s.col*=1.-.45*k*(1.-smoothstep(.0,.03,.5-t)); }
  s.emit+=s.col*uSelf;
`;
const GOLD = /* glsl */`
  BEGIN
  float m=bk.y; float w=vnoise(p*3.1), w2=vnoise(p*11.); s.col*=.80+.32*w; s.rough=mix(.24,.44,w2); float cav=smoothstep(.95,.35,bk.x); 
  s.h=(w2-.5)*.004*lod(11.);
  if(m>.5&&m<1.5){ vec3 l=lin(uv); float k=1.-smoothstep(.25,.7,max(gU.x,gU.y)); s.h+=l.x*uScale*k; cav=max(cav,(l.y*.75+(1.-clamp(l.x*1.6,0.,1.))*.35)*k); s.rough=mix(.42,mix(.22,.5,l.y),k); s.col=mix(s.col,s.col*vec3(.8,1.02,.95),step(.75,l.z)*.4); }
  else if(m>1.5&&m<2.5){ float k=1.-smoothstep(.02,.09,max(gU.x,gU.y)); float y=yunqi(uv); s.h+=y*.05*k; cav=max(cav,(1.-y)*.6*k); s.rough=mix(s.rough,.28,y); }
  else if(m>2.5&&m<3.5){ float k=LW(4.); float h=huiwen(uv); s.h+=h*.02*k; cav=max(cav,(1.-h)*.55*k); }
  else if(m>3.5&&m<4.5){ float h=lianban(uv); s.h+=h*.05; cav=max(cav,(1.-smoothstep(.1,.6,h))*.6); }
  s.col=mix(s.col,s.col*vec3(.30,.16,.07),cav*.8); s.rough=mix(s.rough,.62,cav); s.metal=mix(1.,.72,cav); s.emit+=s.col*uSelf*(1.-cav);
`;
const JADE = /* glsl */`
  BEGIN
  float m=bk.y; vec3 q=wp*uVein; float a=fbm3(q*.9), b=vnoise(q*2.3+a*4.); float ve=1.-smoothstep(.0,.09,abs(b-.5)); ve*=smoothstep(.38,.62,a); float b2=vnoise(q*.31+a*2.2+5.); ve=max(ve,(1.-smoothstep(.0,.05,abs(b2-.5)))*.7); vec3 base=s.col; s.col=mix(base*vec3(.84,.86,.82),base*1.06,a); s.col=mix(s.col,base*vec3(.50,.66,.62),ve*.55); s.rough=mix(.16,.36,a)+ve*.05; float cav=smoothstep(.9,.3,bk.x);
  float h=0.,k=1.,rel=0.;
  if(m>.5&&m<1.5){ k=LW(7./max(bk.w,.05)); vec2 z=uv/max(bk.w,.05); float d=min(bk.z/max(bk.w,.05)-abs(z.x),1.-abs(z.y)); float cx=z.x; float N=max(1.,floor(bk.z/max(bk.w,.05)/1.7)); float cw=bk.z/max(bk.w,.05)/N; float lx=mod(z.x+bk.z/max(bk.w,.05),cw*2.)-cw; vec2 e=vec2(cw-.16-abs(lx),.80-abs(z.y)); float arch=.12*cos(lx/cw*9.42)*step(0.,z.y); float dd=min(e.x,e.y-arch*step(0.,z.y)); float ins=smoothstep(.0,.05,dd); h=ins*yunqi(vec2(lx,z.y)*1.05+floor((z.x+bk.z/max(bk.w,.05))/(cw*2.))*3.)*.9; h+=(1.-ins)*.8; rel=1.; h*=bk.w*.16; }
  else if(m>1.5&&m<2.5){ h=lianban(uv)*uRel; rel=1.; k=1.-smoothstep(.06,.25,gU.x); }
  else if(m>2.5&&m<3.5){ k=1.-smoothstep(.018,.06,max(gU.x,gU.y)); h=yunqi(uv)*.10; cav=max(cav,(1.-smoothstep(.0,.7,h*10.))*.7*(1.-smoothstep(.05,.2,max(gU.x,gU.y)))*(1.-k)); rel=1.; }
  else if(m>3.5&&m<4.5){ k=1.-smoothstep(.05,.16,max(gU.x,gU.y)); h=huiwen(uv)*.025; rel=1.; }
  s.h=h*k; if(rel>0.){ float t=1.-smoothstep(.0,.6,h/max((m<1.5?bk.w*.16:m<2.5?uRel:m<3.5?.10:.025),.001)); cav=max(cav,t*.75*k); }
  s.col*=mix(vec3(1.),vec3(.44,.42,.36),cav); s.rough+=cav*.25; s.rough=mix(s.rough,.6,(1.-k)*rel); s.sss=uSss*(1.-cav*.6); s.emit+=uGlow*vec3(.30,.85,.78)*(cav*.7+ve*.5+.12);
  float seam=0.; if(m>4.5){ float kk=LW(1.); vec2 z=vec2(uv.x/2.8+.5*mod(floor(uv.y/1.3),2.),uv.y/1.3); vec2 f=abs(fract(z)-.5); seam=max(smoothstep(.488,.496,f.x),smoothstep(.476,.492,f.y))*kk; s.col*=(.94+.10*rnd(floor(z)))*(1.-.30*seam); s.h-=seam*.012; }
`;
const BRONZE = /* glsl */`
  BEGIN
  float m=bk.y; float a=fbm3(p*2.7), b=vnoise(p*13.); float cav=smoothstep(.95,.4,bk.x); float k=1.; if(m>.5&&m<1.5){ k=LW(5.); float h=huiwen(uv); s.h=h*.018*k; cav=max(cav,(1.-h)*.8*k); } else if(m>1.5&&m<2.5){ k=LW(3.); float h=yunqi(uv); s.h=h*.03*k; cav=max(cav,(1.-h)*.7*k); }
  float pat=clamp(smoothstep(.42,.72,a+cav*.35),0.,1.); s.h+=(b-.5)*.004*lod(13.)*pat; vec3 g=mix(vec3(.055,.20,.15),vec3(.16,.36,.27),b); s.col=mix(s.col*(.7+.6*b),g,pat*.85); s.metal=mix(1.,.15,pat); s.rough=mix(.34,.78,pat);
`;
const PNT = /* glsl */`
  BEGIN
  float m=bk.y; vec2 hs=max(bk.zw,vec2(.001)); float g=0.; vec3 c=s.col; float k=1.; float dirt=.80+.30*vnoise(wp*2.3);
  if(m<1.5){ // 斗拱：0 绿地 1 青地，边缘退晕
    float d=min(hs.x-abs(uv.x),hs.y-abs(uv.y)); float bw=min(min(hs.x,hs.y)*.26,.07*uU); float pa=max(gU.x,gU.y)/bw; k=1.-smoothstep(.35,1.1,pa); vec3 A=m<.5?LV1:QING1,B=m<.5?LV2:QING2,C=m<.5?LV3:QING3; if(m>.6&&m<.8){A=ZHU1;B=ZHU2;C=ZHU3;} vec3 t=tuiyun(d/bw,pa,A,B,C,g); c=mix(mix(B,A,.45),t,k); g=mix(.10,g,k); 
    vec2 z=uv/(bw*4.); float dot1=(1.-smoothstep(.10,.16,length(vec2(fract(z.x)-.5,z.y))))*step(3.6,d/bw); g=max(g,dot1*k*.8); }
  else if(m<2.5){ // 额枋：箍头—藻头—枋心
    float H=hs.y; vec2 z=vec2(uv.x,uv.y)/H; float L=hs.x/H; float e=L-abs(z.x); float zt=min(L*.36,3.4); float pa=gU.y/H; k=1.-smoothstep(.03,.12,pa); gQ=pa*1.4; 
    float ry=1.-abs(z.y); 
    if(e<.62){ c=tuiyun(min(e,min(.62-e,ry))/.075,pa/.075,ZHU1,ZHU2,ZHU3,g); vec2 q=vec2(fract((z.y+1.)*1.)-.5,(e-.31)/.62)*2.2; float r=length(vec2(e-.31,fract(z.y*1.25+.5)-.5)); g=max(g,1.-smoothstep(.07,.10,r)); }
    else if(e<zt){ // 藻头：如意云头相对
      float x=(e-.62)/(zt-.62); float bnd=(zt-e); float cl=bnd-(.50*abs(cos(z.y*3.1416*1.))+.0); float d=min(min(abs(cl),ry),e-.62); vec3 a1=tuiyun(d/.085,pa/.085,LV1,LV2,LV3,g); float g2=0.; vec3 a2=tuiyun(d/.085,pa/.085,QING1,QING2,QING3,g2); c=cl>0.?a1:a2; if(cl<=0.) g=g2; vec2 q=vec2(e-.62-(zt-.62)*.42,z.y); float kk; float gg=0.; vec3 b=baoxiang(q/.70,8.,gg,kk); if(cl>0.){ c=mix(c,b,kk); g=mix(g,gg,kk); } }
    else { float d=min(min(e-zt+.50*abs(cos(z.y*3.1416)),ry),4.); vec3 a=tuiyun(d/.085,pa/.085,mix(QING1,vec3(.01,.045,.13),.5),QING2,QING3,g); vec2 j=juancao(vec2(z.x*1.35,z.y*1.35)); float in1=smoothstep(3.3,3.7,d/.085); c=a; g=max(g,j.x*in1); c=mix(c,ZHU2,j.y*in1); }
    vec3 cf=e<.62?ZHU2:e<zt?LV2*.85:QING2*.7; float ge=smoothstep(.80,.92,abs(z.y)); c=mix(cf,c,k); g=mix(max(.06,ge*.55),g,k); }
  else if(m<3.5){ // 椽头：圆莲
    float kk; float R=min(hs.x,hs.y); gQ=gU.x/R; c=baoxiang(uv/R*1.02,6.,g,kk); k=1.-smoothstep(.06,.2,gQ); c=mix(ZHU1,c,kk); c=mix(mix(LV2,ZHU2,.4),c,k); g=mix(.25,g*kk,k); }
  else if(m<4.5){ // 平棊天花：方格中圆光宝相花
    float R=min(hs.x,hs.y); vec2 z=uv/R; float d=min(hs.x-abs(uv.x),hs.y-abs(uv.y))/R; gQ=gU.x/R*1.4; k=1.-smoothstep(.03,.10,gU.x/R); float r=length(z); c=tuiyun(d/.05,gU.x/R/.05,LV1,LV2,LV3,g); if(d>.2){ float d2=(r-.74); if(d2>0.){ vec2 cz=abs(z)-.66; float gg=0.; float kk; c=mix(LV1,ZHU2,1.-smoothstep(.16,.2,length(cz))); g=max(g,1.-smoothstep(.0,.03,abs(length(cz)-.18))); g=max(g,1.-smoothstep(.0,.03,abs(d-.2))); } else { float kk; g=0.; c=baoxiang(z/.72,8.,g,kk); c=mix(QING1,c,kk); g=max(g*kk,1.-smoothstep(.0,.03,abs(d2+.02))); } } c=mix(mix(QING1,LV2,.5),c,k); g=mix(.18,g,k); }
  else if(m<5.5){ c=mix(ZHU1,ZHU2,.45)*(.8+.3*vnoise(p*vec3(3.,3.,1.))); } // 望板、椽身：土朱
  else if(m<6.5){ // 普拍枋等窄条：连珠 + 卷草
    float H=hs.y; vec2 z=uv/H; float ry=1.-abs(z.y); k=1.-smoothstep(.04,.14,gU.y/H); c=tuiyun(ry/.12,gU.y/H/.12,ZHU1,ZHU2,ZHU3,g); vec2 j=juancao(z*1.6); g=max(g,j.x*step(.42,ry)); c=mix(c,LV3,j.y); c=mix(ZHU2*.8,c,k); g=mix(.2,g,k); }
  else if(m<7.5){ // 柱头/柱身束莲、团花：uv 平铺（格）
    vec2 id2=floor(uv); vec2 z=fract(uv)*2.-1.; k=1.-smoothstep(.05,.25,gU.y); gQ=gU.y*2.; float kk; c=baoxiang(z*1.08,8.,g,kk); c=mix(mod(id2.x+id2.y,2.)>.5?QING1:ZHU1,c,kk); g*=kk; g=max(g,1.-smoothstep(.0,.05,abs(max(abs(z.x),abs(z.y))-.97))); c=mix(QING2,c,k); g=mix(.2,g,k); }
  else if(m>8.5){ c=mix(vec3(.52,.40,.25),vec3(.34,.20,.11),vnoise(p*vec3(1.3,1.,1.3)))*.8; } // 9 望板：旧蛤白
  else { // 8 藻井放射莲：uv 为单位圆坐标
    float r=length(uv), a=atan(uv.y,uv.x+1e-5); float n=16.; float h=0.; c=QING1*.6; for(int i=0;i<3;i++){ float fi=float(i); float R=.95-.27*fi; float aa=a*n/6.2831853*(1.-fi*.25)+.5*fi; float x=abs(fract(aa)-.5)*2.; float rr=(r-(R-.36))/.36; float w=sqrt(max(0.,1.-rr*rr))*step(0.,rr)+step(rr,0.); float d=(w-x)*.5; float in1=smoothstep(0.,.02,d)*step(rr,1.); float gg=0.; vec3 A=i==0?tuiyun(d/.045,gU.x*4./.045,LV1,LV2,LV3,gg):i==1?tuiyun(d/.05,gU.x*4./.05,ZHU1,ZHU2,ZHU3,gg):tuiyun(d/.06,gU.x*4./.06,QING1,QING2,QING3,gg); c=mix(c,A,in1); g=mix(g,gg,in1); } float ce=1.-smoothstep(.12,.13,r); c=mix(c,JIN,ce); g=max(g,ce); }
  g=clamp(g,0.,1.); float wear=smoothstep(.74,.9,vnoise(wp*5.3)*.6+vnoise(wp*17.)*.45); c=mix(c,c*.55+.05,wear*.5); s.col=mix(c*dirt,JIN*1.05,g); s.metal=g*.95; s.rough=mix(.68,.30,g); s.h=g*.006*k; s.emit+=s.col*uSelf*(1.+g*1.5);
`;
const FLOOR = /* glsl */`
  BEGIN
  float m=bk.y; float T=uTile; vec2 z=uv/T; vec2 id2=floor(z), f=fract(z)-.5; float k=LW(1.2/T); float r=rnd(id2); float jo=1.-smoothstep(.0,.012,.5-max(abs(f.x),abs(f.y))); vec3 c=s.col*(.78+.4*r)*(.85+.3*vnoise(wp*1.7)); float g=0.;
  if(m>.5){ gQ=max(gU.x,gU.y)/T*2.4; if(m>1.5&&m<2.5) gQ=max(gU.x,gU.y)/max(bk.z,.01); float kk; float gg=0.; vec2 d=f*2.; float ck=mod(id2.x+id2.y,2.); 
    if(m<1.5){ vec2 q=abs(f); float dd=.5-max(q.x,q.y); g=max(g,(1.-smoothstep(.006,.014,abs(dd-.045)))*.9); vec2 b3=mod(id2,4.); bool big=b3.x>.5&&b3.x<2.5&&b3.y>.5&&b3.y<2.5; if(big){ vec2 bq=(mod(z,4.)-2.); gQ=max(gU.x,gU.y)/T*1.2; baoxiang(bq*1.06,12.,gg,kk); g=max(g*(1.-kk),gg*kk*.7); c=mix(c,mix(c,uInlay,.5)*(.85+.25*r),kk*.6); } else { float e=length(q-vec2(.5)); g=max(g*.6,(1.-smoothstep(.006,.016,abs(e-.16)))*.7); } }
    else if(m<2.5){ vec2 q=uv/max(bk.z,.01); float rr=length(q); vec3 b=baoxiang(q*1.02,12.,gg,kk); g=gg*kk; c=mix(c,mix(c,uInlay,.8)*(.6+.8*dot(b,vec3(.4))),kk); g=max(g,max(1.-smoothstep(.004,.010,abs(rr-.985)),(1.-smoothstep(.004,.008,abs(rr-.93))))); float a=atan(q.y,q.x+1e-5); g=max(g,step(.93,rr)*step(rr,.985)*(1.-smoothstep(.2,.3,abs(fract(a*12.732)-.5)))*.8); }
    else { vec2 h=uv/T*2.; float hw=huiwen(h); g=hw*.8; } }
  g*=k; s.col=mix(c,JIN*.9,g); s.metal=g*.9; s.rough=mix(uRough+.10*vnoise(wp*3.),.28,g); s.rough+=jo*.3*k; s.col*=1.-.55*jo*k; s.h=-jo*.006*k; vec3 nn=vec3((vnoise(wp*vec3(1.3))-.5)*.018,1.,(vnoise(wp*vec3(1.3)+9.)-.5)*.018)+vec3((r-.5)*.012,0.,(rnd(id2+9.)-.5)*.012)*k;
  s.emit+=mirror(wp,nn,uBlur)*uMirA*mix(1.,.35,jo*k)*mix(vec3(1.),s.col*1.6+.25,.6);
`;
const LAMP = /* glsl */`
  float m=bk.y; float nv=abs(dot(n,normalize(cameraPosition-wp))); float fl=.93+.07*sin(uTime*2.1+id*40.)*sin(uTime*3.3+id*17.);
  if(m<.5){ float r=abs(fract(uv.x*uRib)-.5); float rib=1.-smoothstep(.03,.07,.5-r); float v=clamp(uv.y/max(bk.w,.01),0.,1.); float cv=(v-.45)*2.1; float core=exp(-cv*cv*1.6); s.emit=uGlow*fl*uLampCol*(.25+.95*core)*(.45+.55*nv)*(1.-.7*rib); s.col=uLampCol*.4; s.rough=.7; }
  else { s.emit=uGlow*fl*uLampCol*(.6+1.6*nv*nv)*2.; s.col=uLampCol; s.rough=.2; } // 星灯：玉珠
`;
const CLOTH = /* glsl */`
  BEGIN
  vec2 hs=bk.zw; vec2 q=uv; float w=hs.x; float d=min(w-abs(q.x),min(q.y,hs.y-q.y)); float g=0.; vec3 A=bk.y<.5?ZHU1:bk.y<1.5?QING1:LV1, B=bk.y<.5?ZHU2:bk.y<1.5?QING2:LV2, C=bk.y<.5?ZHU3:bk.y<1.5?QING3:LV3; gQ=gU.x/w*1.4; vec3 c=tuiyun(d/(w*.075),gU.x/(w*.075),mix(A,B,.6),B,C,g);
  vec2 z=vec2(q.x/w,mod(q.y,w*2.)/w-1.); float kk; float gg=0.; vec3 b=baoxiang(z*1.35,8.,gg,kk); c=mix(c,b,kk); g=mix(g,gg,kk); float k=1.-smoothstep(.03,.12,gU.x/w); c=mix(B,c,k); g*=k;
  float we=vnoise(vec3(uv*140.,1.)); s.col=mix(c*(.85+.25*we),JIN,g); s.metal=g*.8; s.rough=mix(.82,.38,g); s.h=we*.001*LW(60.); s.sss=B*.9;
`;
const ROCK = /* glsl */`
  BEGIN
  vec3 q=wp*uVein; float a=fbm3(q*vec3(.6,.25,.6)); float st=vnoise(vec3(q.x*2.6+a*3.,q.y*.35,q.z*2.6)); float cr=ridged(q*vec3(1.6,.55,1.6)); float up=smoothstep(.35,.8,n.y); float cav=smoothstep(.85,.25,bk.x);
  s.col*=(.45+.6*st)*(.6+.7*a); s.col=mix(s.col,s.col*vec3(1.5,1.1,.75),smoothstep(.55,.8,vnoise(q*.7+4.))*.6); s.h=(cr*1.0+st*.35)*.7*LW(1.); float cr2=1.-abs(vnoise(q*vec3(2.2,.8,2.2)+a*2.)*2.-1.); float ve=smoothstep(.93,.99,cr2)*smoothstep(.48,.7,a)*(1.-up); vec3 j=mix(LV2,QING3,.4); s.col=mix(s.col,j,up*.25); s.rough=mix(.9,.6,cr); s.emit+=uGlow*vec3(.20,.75,.80)*ve; s.col*=1.-cav*.65;
`;

const WINDV = /* glsl */`
  float L=max(bk.w,.01); float k=clamp(uv.y/L,0.,1.); float a=k*k*(1.3-.3*k); vec3 W=uWind.xyz*uWind.w; float ph=dot(wp0.xz,vec2(.37,.61)); float t=uTime;
  float w1=sin(t*1.7-uv.y*2.4/max(L*.35,.2)+ph)*.5+sin(t*2.9-uv.y*4.3/max(L*.35,.2)+ph*2.1)*.22; float g=.55+.45*sin(t*.43+ph*.7);
  vec3 off=(W*(.16+.20*g)+vec3(W.z,0.,-W.x)*w1*.16+n*w1*.10)*L*a; p+=off; p.y+=(1.-k*0.)*0.+length(off)*length(off)/L*.45; n=normalize(n+vec3(W.z,0.,-W.x)*cos(t*1.7-uv.y*2.4/max(L*.35,.2)+ph)*.5*k);
`;

// 远景专用：一个着色程序画整座楼。纹样编号 0 瓦 1 墙身(柱、窗光) 2 斗拱层 3 脊与金饰 4 檐底 5 柱 6 玉台 7 门洞 8 岩
const FAR = /* glsl */`
  BEGIN
  float m=bk.y; vec3 T=id<.55?vec3(.46,.25,.055):id<.8?vec3(.030,.115,.17):vec3(.035,.15,.095); float f0=id<.55?.5:.15; vec3 c; float k; float glow=0.;
  if(m<.5){ k=LW(.9); float x=abs(fract(uv.x*.9)-.5)*2.; c=T*mix(.75,.45+.75*smoothstep(1.,.3,x),k); s.metal=f0*.8; s.rough=.36; s.h=k*(1.-x*x)*.3; }
  else if(m<1.5){ float kk=LW(.4); float cx=abs(fract(uv.x*.42+.5)-.5)*2.; float col=smoothstep(.72,.80,cx); float wy=uv.y; float lat=step(.18,abs(fract(uv.x*2.5)-.5)*2.); c=mix(vec3(.10,.035,.02),vec3(.30,.035,.018),mix(.35,col,kk)); float win=(1.-col)*smoothstep(-bk.w*.55,-bk.w*.35,wy)*(1.-smoothstep(bk.w*.80,bk.w*.9,wy)); glow=mix(.20,win*mix(.6,lat*.9,LW(2.5))*(.30+.70*exp(-2.*max(0.,wy/max(bk.w,.01)+.2))),kk)*(.25+1.1*pow(rnd(floor(vec2(uv.x*.42,id*77.))+floor(wp.xz*.02)),1.5))*.8; s.rough=.5; }
  else if(m<2.5){ float kk=LW(.6); float x=abs(fract(p.x*.55)-.5)*2.,z=abs(fract(p.z*.55)-.5)*2.; float q=abs(n.x)>abs(n.z)?z:x; float b=smoothstep(.65,.5,q+(uv.y/max(bk.w,.01))*-.25); c=mix(vec3(.05,.018,.014),mix(QING2,LV2,.5)*1.1,mix(.6,b,kk)); c*=.5+.5*smoothstep(-bk.w,bk.w,-uv.y); s.metal=.1; s.rough=.6; }
  else if(m<3.5){ c=JIN*.85; s.metal=.85; s.rough=.34; }
  else if(m<4.5){ float x=abs(fract(uv.x*1.2)-.5)*2.; c=mix(ZHU2*.4,ZHU2*.9,smoothstep(.4,.6,x)*LW(1.2)); glow=.05; }
  else if(m<5.5){ c=vec3(.32,.036,.02); s.rough=.4; }
  else if(m<6.5){ float y=fract(p.y*.5); c=vec3(.62,.58,.50)*(.8+.3*smoothstep(.1,.2,y)*LW(.5)); s.rough=.45; s.sss=vec3(.10,.14,.12); }
  else if(m<7.5){ c=vec3(.06,.02,.015); glow=1.2; }
  else { float a=vnoise(wp*vec3(.12,.35,.12)); float r=ridged(wp*.045); c=vec3(.075,.078,.095)*(.45+a); glow=0.; s.emit+=vec3(.05,.24,.24)*smoothstep(.80,.93,r)*uGlow*.8; s.rough=.9; }
  s.col=c; s.emit+=vec3(1.,.50,.18)*glow*uGlow*1.6;
`;
const C = (h) => new THREE.Color(h);
let lib = null;
/** 全套材质（单例）。换色用 tint()，得到共享着色程序的新材质。 */
export function archMats() {
  if (lib) return lib; const V = (v) => ({ value: v });
  const tile = (color, metal, self = 0) => mat({ color, metalness: metal, roughness: 0.28, bake: true, decl: DECL + 'uniform float uPitch,uSelf;', uniforms: { uPitch: V(0.42), uSelf: V(self) }, surf: TILE, rim: 1.1 });
  const jade = (color, sss, vein, glow = 0, rel = 0.12) => mat({ color, bake: true, sss, decl: DECL + 'uniform float uVein,uGlow,uRel;', uniforms: { uVein: V(vein), uGlow: V(glow), uRel: V(rel) }, surf: JADE });
  const floor = (color, inlay, o) => mat({ color, bake: true, decl: DECL + 'uniform float uTile,uRough,uBlur,uMirA; uniform vec3 uInlay;', uniforms: { uTile: V(o.tile), uRough: V(o.rough), uBlur: V(o.blur), uMirA: V(o.mir), uInlay: V(C(inlay)) }, surf: FLOOR });
  const lamp = (col, k) => mat({ color: 0xffffff, bake: true, decl: 'uniform float uGlow,uRib; uniform vec3 uLampCol;', uniforms: { uGlow: V(k), uRib: V(12), uLampCol: V(C(col)) }, surf: LAMP, rim: 0.4, side: THREE.DoubleSide });
  const lac = (color, glow = 0) => mat({ color, roughness: 0.32, bake: true, decl: DECL + 'uniform float uGlow,uSelf;', uniforms: { uGlow: V(glow), uSelf: V(0) }, surf: LAC });
  lib = {
    tileGold: tile(0xa97f2c, 0.48), tileBlue: tile(0x11506e, 0.12), tileGreen: tile(0x1d6a4c, 0.12), tileInk: tile(0x1b2230, 0.1),
    lac: lac(0x9a2012, 1.1), lacDark: lac(0x35100c),
    gold: mat({ color: 0xd9a441, metalness: 1, roughness: 0.3, bake: true, decl: DECL + 'uniform float uScale,uSelf;', uniforms: { uScale: V(0.03), uSelf: V(0) }, surf: GOLD, rim: 1.2 }),
    jade: jade(0xdcd3c0, 0x4a5a50, 0.8, 0.02), jadeGreen: jade(0x3f8068, 0x1f5f46, 1.6, 0.04), 
    bronze: mat({ color: 0x9a6a34, metalness: 1, roughness: 0.4, bake: true, decl: DECL, surf: BRONZE }),
    paint: mat({ color: 0xffffff, roughness: 0.7, bake: true, decl: DECL + 'uniform float uU,uSelf;', uniforms: { uU: V(1), uSelf: V(0.03) }, surf: PNT }),
    brick: floor(0x2a2f36, 0x1f5f8b, { tile: 1.2, rough: 0.24, blur: 0.35, mir: 0.55 }), jadeFloor: floor(0xcfd3c8, 0x3f8f6e, { tile: 1.6, rough: 0.2, blur: 0.25, mir: 0.8 }),
    lamp: lamp(0xff8a3a, 2.4), star: lamp(0xbfe6ff, 2.2),
    cloth: mat({ color: 0xffffff, roughness: 0.8, side: THREE.DoubleSide, bake: true, decl: DECL, surf: CLOTH, vert: WINDV }),
    rock: mat({ color: 0x5a5c68, roughness: 0.85, bake: true, decl: DECL + 'uniform float uVein,uGlow;', uniforms: { uVein: V(0.35), uGlow: V(0.25) }, surf: ROCK }),
  };
  for (const id of ['lamp', 'star']) lib[id].userData.noCast = true;
  return lib;
}
/** 复制一份材质并改颜色/uniform：不增加着色程序。 tint(archMats().lac, 0x223344, { uGlow: 2 }) */
export function tint(m, color, uni = {}) {
  const old = m.userData.u, uniforms = {}; for (const k in old) if (!/^(uRim|uSss|uAo|uDissolve|uDissolveCol|uTint)$/.test(k)) uniforms[k] = { value: k in uni ? (old[k].value?.isColor ? new THREE.Color(uni[k]) : uni[k]) : old[k].value };
  const c = m.userData.make({ color: color ?? m.color, uniforms }); if (m.userData.noCast) c.userData.noCast = true; return c;
}

let far = null;
export const farMat = () => (far ??= mat({ color: 0xffffff, bake: true, iid: true, decl: DECL + 'uniform float uGlow;', uniforms: { uGlow: { value: 1 } }, surf: FAR, rim: 1.2 }));

const pals = {};
/**
 * 成套配色（与默认共用着色程序，只换颜色）：
 *   heaven 天宫默认 | yaochi 瑶池：白玉柱、石绿瓦、金饰 | douluo 兜率宫：玄漆、赤铜、炉火窗光 | dragon 龙宫：青玉柱、珊瑚红枋、珠贝台基、冷色窗光 | zhanyao 斩妖台：玄石、铁锈、暗血漆 | ruin 战损焦黑
 * 用法 hall({ mats: palette('dragon'), color: 'green' })
 */
export function palette(name = 'heaven') {
  const m = archMats(); if (name === 'heaven') return m; if (pals[name]) return pals[name];
  const T = {
    yaochi: { lac: [0xc9c2b2, { uGlow: 0.9 }], jade: [0xe6e6dc], cloth: null, jadeFloor: [0xc4d8cc, { uInlay: 0x3f8f6e }] },
    douluo: { lac: [0x1c1116, { uGlow: 1.6 }], lacDark: [0x0c0709], gold: [0xc27a3a], jade: [0x4a4348], tileGold: [0x8a4a1c], tileBlue: [0x2a1f45], tileGreen: [0x3a2348], brick: [0x15131a, { uInlay: 0x8a3a18 }], jadeFloor: [0x2c272e, { uInlay: 0xa04a1c }], lamp: [null, { uLampCol: 0xff6a24, uGlow: 3 }] },
    dragon: { lac: [0x0f5a58, { uGlow: 0.8 }], lacDark: [0x062a30], jade: [0x9fc6c4, { uGlow: 0.12 }], jadeGreen: [0x2f8a80, { uGlow: 0.15 }], tileGold: [0xb87f4a], tileBlue: [0x0c4a78], tileGreen: [0x14806c], brick: [0x0d2a36, { uInlay: 0x2fa39a }], jadeFloor: [0x7fb0b4, { uInlay: 0xc05a48 }], lamp: [null, { uLampCol: 0x7fe6e0, uGlow: 2.2 }] },
    zhanyao: { lac: [0x3c0c0a, { uGlow: 0.5 }], lacDark: [0x120606], jade: [0x3b3a42], jadeGreen: [0x2a3036], gold: [0x7a5a34], tileGold: [0x2b2628], tileBlue: [0x1a2230], tileGreen: [0x1c2624], brick: [0x141418, { uInlay: 0x4a1410 }], jadeFloor: [0x35343c, { uInlay: 0x5a1a14 }] },
    ruin: { lac: [0x2a0f0a, { uGlow: 0 }], lacDark: [0x0a0605], jade: [0x6a645c], gold: [0x6a4a22], tileGold: [0x4a3212], tileBlue: [0x14202a], tileGreen: [0x16241c], brick: [0x141414], jadeFloor: [0x57534c], lamp: [null, { uGlow: 0 }] },
  }[name]; if (!T) throw new Error('没有配色 ' + name);
  const o = { ...m }; for (const id in T) if (T[id]) o[id] = tint(m[id], T[id][0], T[id][1] || {}); return (pals[name] = o);
}
