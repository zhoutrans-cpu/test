// 体积云、星云柱、火焰：低分辨率光线步进，写入 rgb=散射光(已乘不透明度) a=透过率，经深度感知的降噪与上采样合成到主画面。
// 镜头里用 c.vol('sea', {...}) 取用；一帧最多叠两三层（按调用顺序由远到近合成）。
//
// 云的形体不是“噪声密度”，而是“带厚度的软表面”：每个预设给出一个近似有向距离 sdf（外正内负，单位米），
// 圆鼓鼓的云头来自倒置的 worley 半球，逐级叠在大形上。这样空处可以大步跳过，表面附近小步细走，边缘清楚、暗部干净。
import * as THREE from 'three';
import { U, Q } from './globals.js';
import { HASH, FOG_PARS } from '../lib/glsl.js';
import { hash, V } from '../lib/util.js';
import { later } from './jobs.js';

const VS = 'varying vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }';

/** 可平铺三维噪声贴图：r = 大圆丘(每边 4 格), g = 中圆丘(8 格), b = 小圆丘(16 格), a = perlin 分形。圆丘 = 1-最近点距离²，球面朝外、交界处是沟 */
function noiseTex(renderer, size = 64) {
  const rt = new THREE.WebGL3DRenderTarget(size, size, size, { type: THREE.UnsignedByteType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false });
  rt.texture.wrapS = rt.texture.wrapT = rt.texture.wrapR = THREE.RepeatWrapping;
  const m = new THREE.ShaderMaterial({ vertexShader: VS, depthTest: false, depthWrite: false, uniforms: { z: { value: 0 } }, fragmentShader: `varying vec2 vUv; uniform float z; ${HASH}
    vec3 H(vec3 c,float n){ return h33(mod(c,n)+n*7.13); }
    float B(vec3 p,float n){ p*=n; vec3 b=floor(p),f=fract(p); float d=1.; for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ vec3 g=vec3(i,j,k); vec3 r=g+H(b+g,n)-f; d=min(d,dot(r,r)); } return 1.-d; }
    float G(vec3 p,float n){ p*=n; vec3 b=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.); float r[8]; for(int i=0;i<8;i++){ vec3 g=vec3(float(i&1),float((i>>1)&1),float((i>>2)&1)); vec3 v=H(b+g+31.,n)*2.-1.; r[i]=dot(v,f-g); } return mix(mix(mix(r[0],r[1],u.x),mix(r[2],r[3],u.x),u.y),mix(mix(r[4],r[5],u.x),mix(r[6],r[7],u.x),u.y),u.z); }
    void main(){ vec3 p=vec3(vUv,z); float g=G(p,4.)*.6+G(p,8.)*.3+G(p,16.)*.15; gl_FragColor=vec4(B(p,4.)*.8+B(p+.37,8.)*.2,B(p,8.)*.75+B(p+.21,16.)*.25,B(p,16.)*.7+B(p,24.)*.3,clamp(g*1.15+.5,0.,1.)); }` });
  const s = new THREE.Scene(), c = new THREE.Camera(), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const q = new THREE.Mesh(g, m); q.frustumCulled = false; s.add(q);
  later(function* () { for (let i = 0; i < size; i++) { const old = renderer.getRenderTarget(); m.uniforms.z.value = (i + 0.5) / size; renderer.setRenderTarget(rt, i); renderer.render(s, c); renderer.setRenderTarget(old); if (i % 8 === 7) yield; } m.dispose(); g.dispose(); });
  return rt.texture;
}

const COMMON = /* glsl */`
precision highp sampler3D; varying vec2 vUv; ${HASH}${FOG_PARS}
uniform sampler3D tN; uniform sampler2D tZ; uniform mat4 uInv; uniform float uTime, uPx; uniform vec3 uKeyDir, uKeyCol, uFwd;
uniform vec4 uHole[6]; uniform vec3 uHole2[6]; uniform vec3 uLit, uAmbT, uAmbB, uGlow, uEdge; uniform vec4 uBolt[3]; uniform vec3 uBoltCol; uniform float uG, uShadow, uAlpha, uSilver; uniform int uSteps;
float gCav;   /* 沟壑遮蔽：0 沟底 1 云头，由 sdf 顺手写出 */
float gMask;  /* 预设自用（卷纹、层次） */
vec4 N(vec3 p){ return textureLod(tN,p,0.); }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float smax(float a,float b,float k){ return -smin(-a,-b,k); }
/* 把云推开：球或胶囊形的空洞 */
float holes(vec3 p,float s){ for(int i=0;i<6;i++){ float r=uHole[i].w; if(r<=0.) continue; vec3 a=uHole[i].xyz,b=uHole2[i]-a; vec3 v=p-a; float h=clamp(dot(v,b)/max(dot(b,b),1e-4),0.,1.); s=smax(s,r-length(v-b*h),r*.5); } return s; }
float holesK(vec3 p){ float k=1.; for(int i=0;i<6;i++){ float r=uHole[i].w; if(r<=0.) continue; vec3 a=uHole[i].xyz,b=uHole2[i]-a; vec3 v=p-a; float h=clamp(dot(v,b)/max(dot(b,b),1e-4),0.,1.); k*=smoothstep(r*.6,r*1.15,length(v-b*h)); } return k; }
bool slab(vec3 ro,vec3 rd,float a,float b,inout float t0,inout float t1){ float dy=abs(rd.y)<1e-5?1e-5:rd.y; float x=(a-ro.y)/dy,y=(b-ro.y)/dy; t0=max(t0,min(x,y)); t1=min(t1,max(x,y)); return t1>t0; }
bool ell(vec3 ro,vec3 rd,vec3 c,vec3 r,inout float t0,inout float t1){ vec3 o=(ro-c)/r,d=rd/r; float A=dot(d,d),B=dot(o,d),C=dot(o,o)-1.; float h=B*B-A*C; if(h<0.) return false; h=sqrt(h); t0=max(t0,(-B-h)/A); t1=min(t1,(-B+h)/A); return t1>t0; }
/* 归一化到“各向同性 = 1”的相函数 */
float hg(float c,float g){ float g2=g*g; return (1.-g2)/pow(max(1.+g2-2.*g*c,1e-3),1.5); }
`;

/** sdf 预设的主循环。约定函数：range, sdf(p,lod) lod=1 时可省细节, soft(p) 软边厚度, dens 参数 Pdens(每个软边厚度的光学厚度), lstep 受光步长, alb(p,s), emit(p,s,lit,tau), halo(s) 体外微光 */
const LOOP_SDF = /* glsl */`
float D(float s,float w){ return smoothstep(0.,1.,-s/w); }
void march(vec3 ro,vec3 rd,float t0,float t1,float jit,inout float T,inout vec3 acc,inout float dw,inout float tw){
  float mu=dot(rd,uKeyDir); float f0=mix(hg(mu,uG),hg(mu,-.2),.35),f1=mix(hg(mu,uG*.55),1.,.35),f2=mix(hg(mu,uG*.25),1.,.5);
  float t=t0; float back=smoothstep(-.2,.9,mu); float grow=1.;
  for(int i=0;i<110;i++){ if(i>=uSteps||t>=t1) break; vec3 p=ro+rd*t; float w=max(soft(p),t*uPx*2.2); float fs=max(w*.5,t*uPx*1.2)*grow; if(i==0) t+=jit*fs, p=ro+rd*t; grow*=1.022;
    float s=sdf(p,0.); float hs=halo(p,s,acc,T,max(s*.6,fs));
    if(s>0.){ t+=max(s*.62,fs*(.55+.45*jit)); continue; }
    float cav=gCav,msk=gMask; float d=D(s,w)*Pdens/w; float dt=min(fs,t1-t+1e-3);
    if(d>1e-5){ float ls=lstep(); float tau=0.; float a=ls*.5; for(int j=0;j<LSTEPS;j++){ float sg=sdf(p+uKeyDir*a,j<1?0.:1.); tau+=D(sg,w)*ls; ls*=1.9; a+=ls*.75; } tau*=Pdens/w*uShadow;
      float su=sdf(p+vec3(0.,lstep()*1.4,0.),1.); float up=exp(-D(su,w*2.)*1.7); gCav=cav; gMask=msk;
      /* 三级散射近似：一次散射给银边与明暗，后两级让厚云不死黑 */
      float pow1=mix(1.-.72*exp(-(-s/w)*1.6),1.,back); float e0=exp(-tau),e1=exp(-tau*.36),e2=exp(-tau*.11);
      vec3 sun=uLit*uKeyCol*(e0*f0*mix(1.,uSilver,back)*.62+e1*f1*.26+e2*f2*.09)*pow1*mix(.5,1.,cav);
      vec3 li=sun+mix(uAmbB,uAmbT,up)*mix(.32,1.,cav);
      for(int j=0;j<3;j++){ if(uBolt[j].w>0.){ vec3 v=uBolt[j].xyz-p; float q=dot(v,v)/(lstep()*lstep()*40.); li+=uBoltCol*uBolt[j].w*exp(-sqrt(q)*.55)/(.25+q)*(.4+.6*cav); } }
      vec3 S=li*alb(p,s)+emit(p,s,e0,tau); float e=exp(-d*dt); acc+=T*S*(1.-e); dw+=T*(1.-e)*t; tw+=T*(1.-e); T*=e; if(T<.015){ T=0.; break; } }
    t+=dt; }
}`;
/** 均匀步进：火、薄气。约定：range, dens(p,t) 每米消光, col(p,d,t) 单位消光的发光, lit(p) 是否受光 */
const LOOP_UNI = /* glsl */`
void march(vec3 ro,vec3 rd,float t0,float t1,float jit,inout float T,inout vec3 acc,inout float dw,inout float tw){
  int n=min(uSteps,64); float len=t1-t0; float k=Pbias; 
  for(int i=0;i<64;i++){ if(i>=n) break; float a=(float(i)+jit)/float(n); float t=t0+len*pow(a,k); float dt=len*k*pow(max(a,1e-4),k-1.)/float(n); vec3 p=ro+rd*t; float d=dens(p,t); if(d<=1e-6) continue; float e=exp(-d*dt); acc+=T*col(p,d,rd)*(1.-e); dw+=T*(1.-e)*t; tw+=T*(1.-e); T*=e; if(T<.015){ T=0.; break; } }
}`;
const NOHALO = 'float halo(vec3 p,float s,inout vec3 acc,float T,float dt){ return 0.; }';
const PLAIN = 'vec3 alb(vec3 p,float s){ return vec3(1.); } vec3 emit(vec3 p,float s,float lit,float tau){ return uGlow; }';

/** uni 里的参数会自动变成 GLSL 里的 P<名字>（数字 float / 数组 vec3 vec4 / 颜色 vec3） */
export const PRESETS = {
  /** 云海：y 底、h 大起伏的高度、size 云头直径(米)、cover 覆盖 0..1（低了会露出云隙）、billow 云头鼓起程度、softness 软边(1 厚云，4 薄雾)、dens 每个软边厚度的光学厚度、far 融进天际的距离 */
  sea: {
    loop: 'sdf', lsteps: 4,
    uni: { y: -6, h: 8, size: 9, cover: 0.62, billow: 1, softness: 1, dens: 1.6, flow: [0.6, 0, 0.25], far: 900, lit: 0xfff4e4, ambT: 0xaec4ff, ambB: 0x3c4470, amb: 0.6 },
    glsl: /* glsl */`
      bool range(vec3 ro,vec3 rd,inout float t0,inout float t1){ t1=min(t1,Pfar*1.6); float up=Psize*Pbillow*.42; return slab(ro,rd,Py-Psize*.6,Py+Ph+up,t0,t1); }
      float soft(vec3 p){ return Psize*.075*Psoftness; } float lstep(){ return Psize*.13*(.65+.35*Psoftness); }
      float sdf(vec3 p,float lod){ vec3 q=p+Pflow*uTime; float is=1./Psize; vec3 u=q*is;
        float m=N(vec3(u.xz*.053,.31).xzy).a*.62+N(vec3(u.zx*.021+.4,.77).xzy).a*.38; float hgt=smoothstep(.30,.72,m+(Pcover-.62)*.55); hgt=hgt*1.25-.25+min(Pcover-.45,0.);
        float s=p.y-(Py+Ph*hgt); s=max(s,Py-Psize*.45-p.y); float A=Psize*Pbillow; gCav=1.; if(s>A*.45){ return s-A*.28; }
        vec4 n1=N(u*vec3(.25,.27,.25)+vec3(0.,uTime*.0012,0.)); float b1=n1.r; s-=A*.62*(b1-.66); gCav=smoothstep(.42,.86,b1);
        if(lod<.5||s<A*.2){ float b2=N(u*.345+n1.gba*.05).g; s-=A*.24*(b2-.68); gCav*=.35+.65*smoothstep(.38,.85,b2); if(lod<.5){ vec4 n3=N(u*.52+vec3(0.,-uTime*.004,0.)); s-=A*.12*(n3.b-.66)+A*.05*(n3.a-.5)*Psoftness; gCav*=.5+.5*smoothstep(.35,.8,n3.b); vec4 n4=N(u*1.31+.3); s-=A*.05*(n4.b-.66); gCav*=.75+.25*smoothstep(.3,.8,n4.b); } }
        return holes(p,s); }
      ${NOHALO}${PLAIN}`,
  },
  /** 云团：最多 4 个椭球 e0..e3=[x,y,z,半径]，flat 压扁。curl 祥云卷纹深浅(绕 axis 轴盘卷)，gold 卷沟与边缘的金色，size 云头直径(默认按半径)。筋斗云、脚下祥云、爆开的烟团 */
  puff: {
    loop: 'sdf', lsteps: 3,
    uni: { e0: [0, 0, 0, 0], e1: [0, 0, 0, 0], e2: [0, 0, 0, 0], e3: [0, 0, 0, 0], flat: 0.68, billow: 1, softness: 1, dens: 1.7, curl: 0.6, axis: [0, 0, 1], gold: 0, c1: 0xffc46a, flow: [0.05, 0.03, 0], lit: 0xffffff, ambT: 0xb8caff, ambB: 0x565c96, amb: 0.5 },
    glsl: /* glsl */`
      vec4 E(int i){ return i==0?Pe0:i==1?Pe1:i==2?Pe2:Pe3; }
      bool range(vec3 ro,vec3 rd,inout float t0,inout float t1){ float a=1e9,b=-1e9; bool hit=false; for(int i=0;i<4;i++){ vec4 e=E(i); if(e.w<=0.) continue; float s=t0,f=t1; if(ell(ro,rd,e.xyz,vec3(1.,Pflat*1.12,1.)*e.w*1.22,s,f)){ a=min(a,s); b=max(b,f); hit=true; } } t0=a; t1=b; return hit; }
      float soft(vec3 p){ return Pe0.w*.05*Psoftness; } float lstep(){ return Pe0.w*.085; }
      float sdf(vec3 p,float lod){ float s=1e5,sm=1e5,W=Pe0.w,gr=0.; vec3 ax=normalize(Paxis),ux=normalize(cross(vec3(0.,1.,.001),ax)),uy=cross(ax,ux);
        for(int i=0;i<4;i++){ vec4 e=E(i); if(e.w<=0.) continue; float gi=0.; vec3 q=(p-e.xyz)/e.w; vec3 z=vec3(q.x,q.y/Pflat,q.z); float r=length(z); float di=(r-.86)*e.w*mix(Pflat,1.,.35);
          if(Pcurl>0.){ float sd=mod(float(i),2.)<.5?1.:-1.; if(i==0) sd=0.; vec2 v=vec2(dot(q,ux)*(sd==0.?1.:sd),dot(z,uy)); float R=length(v); float an=atan(v.y,v.x)*.15915; float ph=fract(R*2.1-an+.15)-.5; float fr=smoothstep(.07,.16,R)*(1.-smoothstep(.70,.86,R))*smoothstep(.05,.3,abs(dot(q,ax))); float g=exp(-ph*ph*70.)*fr; di+=fr*.045*e.w*Pcurl*cos(ph*6.283); if(sd!=0.||Pe1.w<=0.){ di+=g*Pcurl*e.w*.16; gi=exp(-ph*ph*mix(900.,160.,smoothstep(.1,.7,R)))*fr; } }
          if(di<sm){ sm=di; gr=gi; } /* 金线归最靠外的那一瓣，后面云瓣的卷纹被挡住 */
          s=smin(s,di,W*.18); }
        gMask=gr; gCav=1.; float A=W*Pbillow; if(s>A*.3) return s-A*.16; vec3 u=(p-Pe0.xyz)/W+Pflow*uTime;
        vec4 n1=N(u*vec3(.62,.72,.62)); float calm=1.-Pcurl*.45; s-=A*.42*calm*(n1.r-.62); gCav=smoothstep(.40,.86,n1.r); float b2=N(u*.86+n1.gba*.04).g; s-=A*.17*calm*(b2-.68); gCav*=.45+.55*smoothstep(.38,.85,b2);
        if(lod<.5){ float b3=N(u*1.25+.4).b; s-=A*.055*(b3-.66); gCav*=.65+.35*smoothstep(.35,.8,b3); } gCav*=1.-gr*Pcurl*.75;
        return holes(p,s); }
      ${NOHALO}
      vec3 alb(vec3 p,float s){ return mix(vec3(1.),Pc1,clamp(gMask*Pgold*1.4,0.,1.)); } vec3 emit(vec3 p,float s,float lit,float tau){ return uGlow+Pc1*gMask*Pgold*(.15+.5*lit); }`,
  },
  /** 战云/雷云：上下都翻滚的一层厚云，y 底 h 厚。c1 云墨色, c2 云隙里透出的火光, heat 火光强度；clear [x,y,z,半径] 中央清空的战场；配 bolts 闪电 */
  storm: {
    loop: 'sdf', lsteps: 3,
    uni: { y: 10, h: 24, size: 26, cover: 0.7, billow: 1, softness: 1.2, dens: 1.6, flow: [1.2, 0, 0.4], far: 900, c1: 0x5a5058, c2: 0xff6a34, heat: 0.4, clear: [0, 0, 0, 0], lit: 0xffb890, ambT: 0x6a6078, ambB: 0x4a2a30, amb: 0.7 },
    glsl: /* glsl */`
      bool range(vec3 ro,vec3 rd,inout float t0,inout float t1){ t1=min(t1,Pfar*1.6); return slab(ro,rd,Py-Psize*.35*Pbillow,Py+Ph+Psize*.35*Pbillow,t0,t1); }
      float soft(vec3 p){ return Psize*.07*Psoftness; } float lstep(){ return Psize*.12; }
      float sdf(vec3 p,float lod){ vec3 q=p+Pflow*uTime; vec3 u=q/Psize; float m=N(vec3(u.x*.06,.31,u.z*.06)).a*.65+N(vec3(u.z*.023,.77,u.x*.023)).a*.35; float th=smoothstep(.22,.70,m+(Pcover-.62)*.6);
        float s=abs(p.y-Py-Ph*.5)-Ph*.5*(th*1.2-.2)*(1.+.25*sin(u.x*.7+u.z*.5)); float A=Psize*Pbillow; if(Pclear.w>0.) s=smax(s,Pclear.w-length((p-Pclear.xyz)*vec3(1.,1.25,1.)),Psize*.5); gCav=1.; gMask=0.; if(s>A*.45) return s-A*.28;
        vec3 sw=vec3(u.x+u.y*.35,u.y,u.z-u.y*.2); vec4 n1=N(sw*vec3(.25,.27,.25)+vec3(0.,uTime*.002,0.)); s-=A*.66*(n1.r-.66); gCav=smoothstep(.40,.86,n1.r); float b2=N(sw*.345+n1.gba*.09).g; s-=A*.27*(b2-.68); gCav*=.35+.65*smoothstep(.38,.85,b2);
        if(lod<.5){ vec4 n3=N(sw*.52+n1.agr*.05); s-=A*.12*(n3.b-.66)+A*.07*(n3.a-.5); gCav*=.55+.45*smoothstep(.35,.8,n3.b); } gMask=n1.a; return holes(p,s); }
      ${NOHALO}
      vec3 alb(vec3 p,float s){ return Pc1*(.6+.8*gCav); }
      vec3 emit(vec3 p,float s,float lit,float tau){ float hot=smoothstep(.42,.66,gMask)*pow(1.-gCav,2.2); return uGlow+Pc2*Pheat*hot*1.6; }`,
  },
  /**
   * 宇宙尽头的五根星云柱。p0..p4=[x, z, 半径, 高]，b0..b4=[顶端偏 x, 顶端偏 z, 顶端粗细比, 柱脚抬高]，y 地基。
   * morph 0 气体 → 1 凝实（轮廓收紧、出现指节、色彩变为 solid）；c1 外缘电离冷青, c2 内侧琥珀, c3 尘埃本体；ion 边缘发光强度；wisp 丝缕剥离；pool 柱脚气海高度
   */
  pillars: {
    loop: 'sdf', lsteps: 4,
    uni: { p0: [-64, 10, 11.5, 100], p1: [-28, -6, 11, 158], p2: [4, -12, 12, 184], p3: [36, -7, 11, 164], p4: [66, 6, 9, 122], b0: [-14, 4, 0.8, 0], b1: [-5, 0, 0.8, 0], b2: [0, 0, 0.82, 0], b3: [5, 0, 0.8, 0], b4: [12, 3, 0.75, 0], y: -40, morph: 0, wisp: 1, ion: 2.6, dens: 1.5, softness: 1, pool: 14, c1: 0x5fd0d8, c2: 0xffc48c, c3: 0x5c4a50, solid: 0xd9a868, flow: [0.02, 0.05, 0], lit: 0xfff0d8, ambT: 0x3a5a8a, ambB: 0x2a1424, amb: 0.5 },
    glsl: /* glsl */`
      vec4 PP(int i){ return i==0?Pp0:i==1?Pp1:i==2?Pp2:i==3?Pp3:Pp4; } vec4 PB(int i){ return i==0?Pb0:i==1?Pb1:i==2?Pb2:i==3?Pb3:Pb4; }
      float R0(){ return Pp2.z; }
      bool range(vec3 ro,vec3 rd,inout float t0,inout float t1){ float a=1e9,b=-1e9; bool hit=false; for(int i=0;i<5;i++){ vec4 P=PP(i),B=PB(i); if(P.z<=0.) continue; float s=t0,f=t1; vec3 c=vec3(P.x+B.x*.45,Py+B.w+P.w*.47,P.y+B.y*.45); vec3 r=vec3(P.z*2.9+abs(B.x)*.75,P.w*.75+P.z*2.,P.z*2.9+abs(B.y)*.75); if(ell(ro,rd,c,r,s,f)){ a=min(a,s); b=max(b,f); hit=true; } }
        if(Ppool>0.&&Pmorph<.99){ float s=t0,f=t1; vec3 c=vec3(Pp2.x,Py,Pp2.y); if(ell(ro,rd,c,vec3(R0()*16.,Ppool*2.2,R0()*12.),s,f)){ a=min(a,s); b=max(b,f); hit=true; } } t0=a; t1=b; return hit; }
      float soft(vec3 p){ return R0()*mix(.16,.05,Pmorph)*Psoftness; } float lstep(){ return R0()*.16; }
      float gK=0.;
      float sdf(vec3 p,float lod){ float s=1e5,W=R0(),kk=0.; vec3 ax=vec3(0.); float gg=1.-Pmorph; vec3 rag=(N(vec3(.13,p.y/W*.036,.4)).agb-.5)*gg; vec3 rag2=(N(vec3(p.x/W*.05,p.y/W*.075,.8)).agb-.5)*gg;
        for(int i=0;i<5;i++){ vec4 P=PP(i),B=PB(i); if(P.z<=0.) continue; float yb=Py+B.w; float k=clamp((p.y-yb)/P.w,-.1,1.); float kb=max(k,0.); vec2 c=P.xy+B.xy*kb*kb; float r=P.z*mix(1.22,B.z,smoothstep(0.,1.,kb)); r*=1.+Pmorph*(.07*exp(-pow((k-.46)*13.,2.))+.06*exp(-pow((k-.74)*15.,2.))-.03); r*=1.+(1.-Pmorph)*(.55*pow(1.-kb,5.)); float tip=P.z*B.z; float fi=mod(float(i),2.)*2.-1.; r*=1.+rag2.x*1.3+rag.x*fi*.6; c+=P.z*(vec2(rag.x*fi,rag2.x)*1.9+vec2(rag2.x,-rag.x*fi)*.8); vec3 q=vec3(p.x-c.x,max(p.y-(yb+P.w-tip),0.),p.z-c.y); float d=length(q)-r; if(d<s){ kk=k; ax=vec3(q.x,0.,q.z)/max(r,1e-3); } s=smin(s,d,W*mix(.5,.05,Pmorph)); }
        float g=1.-Pmorph; if(Ppool>0.&&g>.01){ float R=length((p.xz-Pp2.xy)/vec2(16.,12.))/W; float pl=p.y-(Py+Ppool*g*(1.-R*R*1.6+(N(vec3(p.xz/W*.045,.6)).a-.5)*4.)); s=smin(s,pl+max(R-.35,0.)*max(R-.35,0.)*W*5.,W*2.6); }
        gCav=1.; gMask=0.; float A=W*(g*.94+.06); if(s>W*1.1*g+W*.1) return s-W*.62*g-W*.03;
        vec3 u=(p+Pflow*uTime*W)/W; vec3 v=vec3(u.x,u.y*.42,u.z); vec4 w=N(v*.09+.2); v+=(w.gba-.5)*vec3(1.1,.5,1.1)*g; 
        vec4 n1=N(v*.135); s-=A*.80*(n1.r-.74); gCav=smoothstep(.36,.84,n1.r); vec4 n2=N(v*vec3(.20,.17,.20)+n1.a*.08); s-=A*.30*(n2.g-.70); gCav*=.4+.6*smoothstep(.36,.84,n2.g);
        /* 丝缕：竖向拉长的 perlin 脊，从柱身迎光一侧剥离、向上飘 */
        float st=1.-abs(w.a*2.-1.); vec4 n5=N(vec3(u.x*.30+w.g*.5,u.y*.085-uTime*.002,u.z*.30+w.b*.5)); float rd=1.-abs(n5.a*2.-1.); float strand=smoothstep(.80,.985,rd)*smoothstep(.15,.9,kk+.25); s-=W*Pwisp*g*strand*.42; 
        if(lod<.5){ vec4 n3=N(v*vec3(.30,.24,.30)+n2.gba*.06); s-=A*.08*(n3.b-.66); gCav*=.55+.45*smoothstep(.35,.8,n3.b); vec4 n4=N(v*vec3(.75,.45,.75)); s-=A*.05*(n4.b-.66)+A*.05*(n4.a-.5); }
        gMask=n1.a*.6+n2.a*.4; gK=clamp((p.y-Py)/Pp2.w,0.,1.); return holes(p,s); }
      float halo(vec3 p,float s,inout vec3 acc,float T,float dt){ float g=1.-Pmorph; if(g>.01&&s<R0()*2.){ float n=N(p/R0()*vec3(.10,.05,.10)+.3).a; float hk=clamp((p.y-Py)/Pp2.w,0.,1.); acc+=T*mix(Pc1,Pc2,.1)*Pion*g*uKeyCol.g*.085*hk*smoothstep(.35,.75,n)*smoothstep(.02,.4,s/R0())*exp(-max(s,0.)/(R0()*.42))*min(dt,R0())/R0(); } return 0.; }
      vec3 alb(vec3 p,float s){ return mix(Pc3*(.35+.9*gMask)*mix(.12,1.,smoothstep(.0,.75,gK)),Psolid,Pmorph); }
      vec3 emit(vec3 p,float s,float lit,float tau){ float g=1.-Pmorph; float o=clamp(-s/soft(p),0.,3.); vec3 c=mix(mix(Pc1,vec3(1.),.35)*1.3,Pc2*1.5,smoothstep(.1,.9,o)); c=mix(c,Pc2*vec3(.75,.32,.2),smoothstep(1.,2.4,o)); return uGlow+c*Pion*g*uKeyCol*(lit*.75*exp(-o*1.0)+.035*exp(-o*1.1))*(.15+.85*gCav)*mix(.05,1.3,gK*gK); }`,
  },
  /** 三昧真火：pos 火根, r 半径, h 高。int 亮度, speed 上卷速度, turb 撕裂, hollow 0 实心火 → 1 环形火墙(可包住角色)；c1 外焰 c2 中焰 c3 焰心 */
  fire: {
    loop: 'uni',
    uni: { pos: [0, 0, 0], r: 2, h: 5, int: 1, speed: 1, turb: 1, hollow: 0, dens: 3, bias: 1, c1: 0xc8280a, c2: 0xff8a1e, c3: 0xffe9b0 },
    glsl: /* glsl */`
      bool range(vec3 ro,vec3 rd,inout float t0,inout float t1){ return ell(ro,rd,Ppos+vec3(0.,Ph*.42,0.),vec3(Pr*1.75,Ph*.78,Pr*1.75),t0,t1); }
      float gH;
      float dens(vec3 p,float t){ vec3 l=(p-Ppos)/Pr; float ky=(p.y-Ppos.y)/Ph; float tm=uTime*Pspeed; if(ky<-.25||ky>1.15) return 0.;
        vec4 w=N(vec3(l.x*.13,l.y*.10-tm*.13,l.z*.13)); vec3 q=l+(w.gba-.5)*vec3(1.5,.6,1.5)*(.25+max(ky,0.))*Pturb; float a=ky*1.6+w.a*2.; q.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*q.xz;
        vec4 n=N(vec3(q.x*.27,q.y*.125-tm*.27,q.z*.27)+.3); vec4 m=N(vec3(q.x*.55,q.y*.26-tm*.46,q.z*.55)+n.a*.12); vec4 f=N(vec3(q.x*1.2,q.y*.6-tm*.8,q.z*1.2)+m.a*.1);
        float R=length(l.xz); float rad=mix(1.,.18,pow(clamp(ky,0.,1.),1.15))*smoothstep(-.25,.08,ky); float ring=mix(R-rad,abs(R-.92*mix(1.,1.12,ky))-.34*(1.-ky*.8),Phollow);
        float lick=pow(1.-abs(n.a*2.-1.),2.)*.95+pow(1.-abs(m.a*2.-1.),2.)*.55+(f.a-.5)*.4-.95; float s=-ring*1.15-.10+lick*Pturb*(.75+1.5*max(ky,0.))-max(ky-.5,0.)*1.2;
        s=s*holesK(p); gH=clamp(s*1.05-max(ky,0.)*.30+.02+(f.a-.5)*.25,0.,1.); return smoothstep(.0,.13,s)*Pdens/Pr*(.22+.9*gH); }
      vec3 col(vec3 p,float d,vec3 rd){ vec3 c=mix(Pc1*.8,Pc2*1.7,smoothstep(.10,.42,gH)); c=mix(c,Pc3*3.4,smoothstep(.45,.95,gH)); return c*Pint*1.5; }`,
  },
  /** 可穿行的星际薄气：围绕相机铺开，near 之内淡出（不糊脸），far 之外淡没。size 团块尺度(米)，amount 浓淡，c1/c2 两种气色，filament 丝缕感；flow 让它掠过镜头 */
  gas: {
    loop: 'uni',
    uni: { near: 2, far: 120, size: 26, amount: 0.5, dens: 1, filament: 0.6, flow: [0, 0, 0], bias: 1.7, c1: 0x3f7f98, c2: 0x8a5a78, y: 0, h: 0, lit: 0xffffff, ambT: 0xb0b8d0, ambB: 0xb0b8d0, amb: 0.35, g: 0.7 },
    glsl: /* glsl */`
      bool range(vec3 ro,vec3 rd,inout float t0,inout float t1){ t0=max(t0,Pnear*.4); t1=min(t1,Pfar); if(Ph>0.) return slab(ro,rd,Py-Ph,Py+Ph,t0,t1); return t1>t0; }
      float gA,gC;
      float dens(vec3 p,float t){ vec3 u=(p+Pflow*uTime)/Psize; vec4 w=N(u*.08); vec4 n=N(u*.24+(w.gba-.5)*.30); vec4 m=N(u*.68+n.gba*.10); float r=1.-abs(n.a*2.-1.),r2=1.-abs(m.a*2.-1.); float body=pow(smoothstep(.63,.86,w.a*.42+n.a*.58+(m.a-.5)*.7),1.2)*3.; float fil=pow(r,9.)*r2*r2*r2*2.6; float d=mix(body,fil*(.35+body),Pfilament); if(Ph>0.) d*=1.-smoothstep(.3,1.,abs(p.y-Py)/Ph); d*=smoothstep(Pnear*.5,Pnear*2.2,t)*(1.-smoothstep(Pfar*.55,Pfar,t)); gC=smoothstep(.40,.60,w.a*.5+m.a*.5); vec4 l=N(u*.68+n.gba*.10+uKeyDir*.045); float f3=N(u*1.7+m.gba*.08).a; gA=(.10+1.5*pow(smoothstep(.25,.80,m.a*.6+f3*.4),2.))*clamp(1.+(m.a-l.a)*5.,.15,2.6); return d*holesK(p)*Pamount*Pdens*4.5/Psize; }
      vec3 col(vec3 p,float d,vec3 rd){ float ph=.45+.5*hg(dot(rd,uKeyDir),uG)*.35; return mix(Pc1,Pc2,gC)*(uLit*uKeyCol*ph*.6+uAmbT*1.4)*gA+uGlow; }`,
  },
};

const isCol = (k) => /^(lit|ambT|ambB|glow|edge|boltCol|solid|c\d)$/.test(k);
const COMMON_KEYS = new Set(['lit', 'ambT', 'ambB', 'amb', 'glow', 'edge', 'g', 'silver', 'shadow', 'alpha', 'boltCol', 'holes', 'bolts', 'steps']);
const mkU = (k, v) => (isCol(k) ? { value: new THREE.Color(v) } : Array.isArray(v) ? { value: v.length === 4 ? new THREE.Vector4(...v) : new THREE.Vector3(...v) } : { value: v });
const setCol = (c, v, d) => { v = v ?? d; Array.isArray(v) ? c.setRGB(...v) : c.set(v); return c; };

export class Volume {
  constructor(renderer) { this.r = renderer; this.list = []; this.mats = {}; this.active = false; }
  reset() { this.list.length = 0; this.active = false; }
  /**
   * 通用参数（所有预设都认）：lit 受光色, ambT/ambB 上下环境光色, amb 环境强度, glow 自发光, edge 轮廓描边色（金边）, g 前向散射 0..0.9, silver 逆光银边倍率,
   *   shadow 自阴影强度, alpha 整体不透明度, steps 步数倍率, holes: [[x,y,z,r], [x,y,z,r,x2,y2,z2](胶囊),...] 最多 6 个被推开的空洞,
   *   bolts: [[x,y,z,强度],...] 最多 3 处云内闪电, boltCol
   */
  use(name, o = {}) { if (!PRESETS[name]) throw new Error(`没有体积预设「${name}」。已有：${Object.keys(PRESETS).join('、')}`); this.list.push([name, o]); this.active = true; }
  mat(name) {
    if (this.mats[name]) return this.mats[name];
    const P = PRESETS[name], u = {}; let decl = '';
    for (const k in P.uni) { if (COMMON_KEYS.has(k)) continue; const v = P.uni[k]; u['P' + k] = mkU(k, v); decl += `uniform ${isCol(k) ? 'vec3' : Array.isArray(v) ? 'vec' + v.length : 'float'} P${k};\n`; }
    this.tN ??= noiseTex(this.r, Q.name === 'high' ? 96 : 64);
    const v4 = (n) => Array.from({ length: n }, () => new THREE.Vector4()), col = () => ({ value: new THREE.Color(0, 0, 0) });
    const m = new THREE.ShaderMaterial({
      vertexShader: VS, depthTest: false, depthWrite: false, blending: THREE.NoBlending, defines: { LSTEPS: P.lsteps || 4 },
      uniforms: { ...U, ...u, tN: { value: this.tN }, tZ: { value: null }, uInv: { value: new THREE.Matrix4() }, uFwd: { value: new THREE.Vector3() }, uPx: { value: 0.002 }, uHole: { value: v4(6) }, uHole2: { value: Array.from({ length: 6 }, () => new THREE.Vector3()) }, uBolt: { value: v4(3) }, uBoltCol: col(), uLit: col(), uAmbT: col(), uAmbB: col(), uGlow: col(), uEdge: col(), uG: { value: 0.6 }, uSilver: { value: 1 }, uShadow: { value: 1 }, uAlpha: { value: 1 }, uSteps: { value: Q.volSteps } },
      fragmentShader: `${COMMON}${decl}\n${P.glsl}\n${P.loop === 'sdf' ? LOOP_SDF : LOOP_UNI}
        void main(){
          vec4 w1=uInv*vec4(vUv*2.-1.,1.,1.); vec3 rd=normalize(w1.xyz/w1.w-cameraPosition); vec3 ro=cameraPosition;
          float z=texelFetch(tZ,ivec2(gl_FragCoord.xy),0).r; float L=z>5e4?1e9:z/max(dot(rd,uFwd),.05);
          float t0=0.,t1=L; if(!range(ro,rd,t0,t1)||t1<=t0){ gl_FragColor=vec4(0.,0.,0.,1.); return; }
          /* 3×3 有序抖动：九个相邻像素正好把步长均分成九份，随后的 3×3 均值滤波把它完全抵消，不留颗粒 */
          ivec2 c=ivec2(gl_FragCoord.xy)%3; int k=c.x+c.y*3; float jit=(float((k*5+c.y*2)%9)+.5)/9.;
          float T=1.; vec3 acc=vec3(0.); float dw=0.,tw=0.; march(ro,rd,t0,t1,jit,T,acc,dw,tw);
          float o=1.-T; if(tw>0.){ float tm=dw/tw; vec3 wp=ro+rd*tm; acc=applyFog(acc/max(o,1e-3),wp)*o; acc+=uEdge*(uKeyCol*.6+uAmbT)*4.*T*o*smoothstep(0.,.5,o);
          #ifdef HAS_FAR
            float fa=exp(-pow(tm/Pfar,2.)*2.6); acc*=fa; T=mix(1.,T,fa);
          #endif
          }
          gl_FragColor=vec4(max(acc,0.)*uAlpha,mix(1.,T,uAlpha)); }`,
    });
    if ('far' in P.uni) m.defines.HAS_FAR = 1;
    return (this.mats[name] = m);
  }
  targets(w, h) {
    if (this.rt && this.rt.width === w && this.rt.height === h) return;
    this.rt?.dispose(); this.rt2?.dispose(); this.rz?.dispose();
    const mk = (o) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, ...o });
    this.rt = mk(); this.rt2 = mk(); this.rz = mk({ format: THREE.RedFormat });
    const base = { vertexShader: VS, depthTest: false, depthWrite: false, blending: THREE.NoBlending };
    // 低分辨率深度：棋盘格交替取范围内的最近与最远，这样每个 2×2 邻域里前景和背景都有代表，上采样才找得到对的那一边
    this.mZ ??= new THREE.ShaderMaterial({ ...base, uniforms: { t: { value: null }, uNF: { value: new THREE.Vector2() }, px: { value: new THREE.Vector2() } }, fragmentShader: `varying vec2 vUv; uniform sampler2D t; uniform vec2 uNF,px;
      void main(){ float a=1.,b=0.; for(int j=0;j<3;j++)for(int i=0;i<3;i++){ float d=textureLod(t,vUv+(vec2(i,j)-1.)*px*.36,0.).r; a=min(a,d); b=max(b,d); } ivec2 c=ivec2(gl_FragCoord.xy); float d=((c.x+c.y)&1)==0?a:b; float z=d*2.-1.; gl_FragColor=vec4(d>.99999?6e4:min(2.*uNF.x*uNF.y/(uNF.y+uNF.x-z*(uNF.y-uNF.x)),4.9e4),0.,0.,1.); }` });
    this.mB ??= new THREE.ShaderMaterial({ ...base, uniforms: { t: { value: null }, tZ: { value: null } }, fragmentShader: `varying vec2 vUv; uniform sampler2D t,tZ;
      float lu(vec4 c){ return log2(dot(c.rgb,vec3(.3,.6,.1))*8.+1.)+c.a*1.5; }
      /* 平坦处取整个 3×3 均值，正好抵消九级抖动；真正的边缘（左右或上下成片地不同）才改用保边权重 */
      void main(){ ivec2 c=ivec2(gl_FragCoord.xy),m=textureSize(t,0)-1; float z=texelFetch(tZ,c,0).r; vec4 S[9]; float G[9],L[9]; float mean=0.;
        for(int k=0;k<9;k++){ ivec2 q=clamp(c+ivec2(k%3-1,k/3-1),ivec2(0),m); S[k]=texelFetch(t,q,0); float d=texelFetch(tZ,q,0).r; float g=1./(1.+60.*abs(d-z)/min(d,z)); G[k]=g*g+1e-5; L[k]=lu(S[k]); mean+=L[k]/9.; }
        float va=0.; for(int k=0;k<9;k++) va+=(L[k]-mean)*(L[k]-mean)/9.; float ex=abs(L[0]+L[3]+L[6]-L[2]-L[5]-L[8])/3.,ey=abs(L[0]+L[1]+L[2]-L[6]-L[7]-L[8])/3.; float ed=smoothstep(1.2,1.9,max(ex,ey)/sqrt(va+1e-6));
        vec4 a=vec4(0.); float w=0.; for(int k=0;k<9;k++){ float dl=L[k]-L[4]; float g=G[k]/(1.+dl*dl*14.*ed); a+=S[k]*g; w+=g; } gl_FragColor=a/w; }` });
  }
  /** 供后期合成使用：输出 { texture, z }，在 post.js 的 merge 里做深度感知上采样 */
  render(post, camera, depth) {
    const scale = Q.volScale, w = Math.max(8, Math.round(post.w * scale)), h = Math.max(8, Math.round(post.h * scale)); this.targets(w, h);
    const inv = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).invert(), fwd = camera.getWorldDirection(new THREE.Vector3());
    this.mZ.uniforms.t.value = depth; this.mZ.uniforms.uNF.value.set(camera.near, camera.far); this.mZ.uniforms.px.value.set(1 / w, 1 / h); post.pass(this.mZ, this.rz);
    const px = (2 * Math.tan((camera.fov * Math.PI) / 360) * post.hh) / h; let first = true; const ac = this.r.autoClear;
    for (const [name, o] of this.list) {
      const m = this.mat(name), u = m.uniforms, P = { ...PRESETS[name].uni, ...o };
      for (const k in P) { const q = u['P' + k]; if (!q || COMMON_KEYS.has(k)) continue; const v = P[k]; if (isCol(k)) setCol(q.value, v); else if (Array.isArray(v)) q.value.set(...v); else if (v?.isVector3) q.value.copy(v); else q.value = v; }
      const A = P.amb ?? 0.7; setCol(u.uLit.value, P.lit, 0xffffff); setCol(u.uAmbT.value, P.ambT, 0xaabbff).multiplyScalar(A); setCol(u.uAmbB.value, P.ambB, 0x445577).multiplyScalar(A);
      setCol(u.uGlow.value, P.glow, 0); setCol(u.uEdge.value, P.edge, 0); setCol(u.uBoltCol.value, P.boltCol, 0xa9c4ff);
      u.uG.value = P.g ?? 0.6; u.uSilver.value = P.silver ?? 1; u.uShadow.value = P.shadow ?? 1; u.uAlpha.value = P.alpha ?? 1; u.uSteps.value = Math.min(110, Math.round(Q.volSteps * (P.steps ?? 1)));
      for (let i = 0; i < 6; i++) { const x = P.holes?.[i], a = u.uHole.value[i], b = u.uHole2.value[i]; if (x) { a.set(x[0], x[1], x[2], x[3]); x.length > 4 ? b.set(x[4], x[5], x[6]) : b.set(x[0], x[1], x[2]); } else a.set(0, 0, 0, 0); }
      for (let i = 0; i < 3; i++) { const x = P.bolts?.[i]; x ? u.uBolt.value[i].set(...x) : u.uBolt.value[i].set(0, 0, 0, 0); }
      u.tZ.value = this.rz.texture; u.uInv.value.copy(inv); u.uFwd.value.copy(fwd); u.uPx.value = px;
      m.blending = first ? THREE.NoBlending : THREE.CustomBlending;
      if (!first) { m.blendEquation = THREE.AddEquation; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.SrcAlphaFactor; m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.SrcAlphaFactor; }
      // ShaderMaterial 的 cameraPosition 取自传入的相机，所以这里用主相机画全屏三角形（顶点着色器不使用投影）
      this.r.autoClear = first; post.quad.material = m; this.r.setRenderTarget(this.rt); this.r.render(post.scene, camera); first = false;
    }
    this.r.autoClear = ac;
    this.mB.uniforms.t.value = this.rt.texture; this.mB.uniforms.tZ.value = this.rz.texture; post.pass(this.mB, this.rt2);
    return { texture: this.rt2.texture, z: this.rz.texture, width: w, height: h };
  }
}

/** 云内闪电：返回可直接交给 bolts 的数组。间歇成簇地闪，同一时刻永远一样。center 中心, spread [x,y,z] 散布, rate 每秒次数, int 强度 */
export function stormBolts(t, { seed = 1, center = [0, 0, 0], spread = [40, 6, 40], rate = 0.6, int = 30 } = {}) {
  const out = [];
  for (let i = 0; i < 3; i++) {
    const x = t * rate + i * 0.37 + seed * 3.1, n = Math.floor(x), f = (x - n) / rate, s = seed * 17 + i * 101 + n * 7;
    if (hash(s) < 0.35) continue;
    const k = Math.exp(-f * 9) + 0.8 * (f > 0.12 ? Math.exp(-(f - 0.12) * 14) : 0) + 0.5 * (f > 0.24 ? Math.exp(-(f - 0.24) * 7) : 0);
    if (k > 0.01) out.push([center[0] + (hash(s + 1) * 2 - 1) * spread[0], center[1] + (hash(s + 2) * 2 - 1) * spread[1], center[2] + (hash(s + 3) * 2 - 1) * spread[2], k * int]);
  }
  return out;
}
