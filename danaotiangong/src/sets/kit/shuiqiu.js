// 水球零件：星空烘焙、一整颗海、千万颗水珠（面片假球体，两个三角形一颗）、灰白冰环。
// 水的好看全在“看穿它”：视线先折射进球里，沿途收集被水染青的阳光，遇到金柱就亮，最后从背面折出去看见倒过来的星空。
import * as THREE from 'three';
import { U, Q } from '../../engine/globals.js';
import { later, cube, jobs, SEQ } from '../../engine/jobs.js';
import { mat, fx, mesh } from '../../engine/mat.js';
import { FOG_PARS, HASH } from '../../lib/glsl.js';
import { rng, clamp, TAU, V } from '../../lib/util.js';
import { rockGeo } from './nature/land.js';

/** 把天空（星云 + 星点）整个拍成带 mip 的立方体贴图：水里映的就是镜头背后的那片天 */
export function bakeSky(stage, skyRoot, size = Math.min(512, Q.cube)) {
  const rt = new THREE.WebGLCubeRenderTarget(size, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
  // 临拍时把天空请进来，会变的几样先按定：殿内的镜头把天空藏着，不叫它露面，拍到的就是一张黑的；星点大小按屏高定，换成面的尺寸；明灭跟着时间走，停在零点
  const s = new THREE.Scene(), r = stage.r; let par, was;
  const before = () => { par = skyRoot.parent; was = [U.uResH.value, U.uTime.value, skyRoot.visible]; U.uResH.value = size * 1.1; U.uTime.value = 0; skyRoot.visible = true; s.add(skyRoot); }, after = () => { [U.uResH.value, U.uTime.value, skyRoot.visible] = was; s.remove(skyRoot); par?.add(skyRoot); };
  const go = () => later(function* () {
    if (jobs.lazy) { before(); try { r.compile(s, new THREE.PerspectiveCamera()); } finally { after(); } const P = [], t0 = performance.now(); skyRoot.traverse((o) => o.material && P.push(r.properties.get(o.material).currentProgram)); while (jobs.lazy && P.some((p) => p && !p.isReady()) && performance.now() - t0 < 30000) yield; } // 着色程序先交给驱动在后台编，编好了再拍，不卡正在放的画面
    yield* cube(r, s, rt, 1, { far: 10, before, after });
  });
  rt.texture.userData.rt = rt; rt.texture.userData.redo = go; rt.texture.userData.seq = ++SEQ.n; go(); return rt.texture;
}

/** 值噪声带解析梯度（w 为值）：水面法线只要一次采样，不必差分 */
export const ND = /* glsl */`
vec4 nd(vec3 x){ vec3 i=floor(x),f=fract(x); vec3 u=f*f*f*(f*(f*6.-15.)+10.),d=30.*f*f*(f*(f-2.)+1.);
  float a=h31(i),b=h31(i+vec3(1,0,0)),c=h31(i+vec3(0,1,0)),e=h31(i+vec3(1,1,0)),g=h31(i+vec3(0,0,1)),h=h31(i+vec3(1,0,1)),j=h31(i+vec3(0,1,1)),k=h31(i+vec3(1,1,1));
  float k1=b-a,k2=c-a,k3=g-a,k4=a-b-c+e,k5=a-c-g+j,k6=a-b-g+h,k7=-a+b+c-e+g-h-j+k;
  return vec4(d*vec3(k1+k4*u.y+k6*u.z+k7*u.y*u.z,k2+k5*u.z+k4*u.x+k7*u.z*u.x,k3+k6*u.x+k5*u.y+k7*u.x*u.y),a+k1*u.x+k2*u.y+k3*u.z+k4*u.x*u.y+k5*u.y*u.z+k6*u.z*u.x+k7*u.x*u.y*u.z); }
`;
/** 水里的光。单位球坐标：P 入水点，T 水中方向，S 指向太阳，ab 吸收，返回沿途散射；gold 为轴上金柱 */
const INNER = /* glsl */`
uniform samplerCube uSky; uniform vec3 uAbs,uSca;
vec3 skyT(vec3 d,float b){ return min(textureLod(uSky,d,b).rgb,vec3(14.)); }
/* 一段弦上取 4 点：每点看它离向阳的水面有多深。光从水面的波纹里漏下来，成一道道光幕 */
vec3 inside(vec3 P,vec3 T,float L,vec3 S,vec3 ab,float fr,float t){ vec3 acc=vec3(0.); for(int i=0;i<4;i++){ float s=L*(float(i)+.5)*.25; vec3 q=P+T*s; float b=dot(q,S); float ds=-b+sqrt(max(b*b-dot(q,q)+1.,0.)); vec3 w=q-S*b; float sh=vnoise(w*fr+vec3(0.,t*.12,0.)); sh=smoothstep(.42,.84,sh); acc+=exp(-ab*(ds*1.15+s*.8))*(.16+1.9*sh); } return acc*L*.25; }
`;

// —————————————————————————————————————————— 一整颗海
const WAVES = ND + /* glsl */`
uniform float uAmp,uLump,uJig,uTt; uniform vec4 uBub;
/* 浪：脊状噪声让浪尖尖、浪谷圆。返回 xyz 梯度 w 高度（以半径为 1） */
void crest(inout vec4 o,vec3 n,float f,float a,vec3 dr){ vec4 v=nd(n*f+dr); float s=v.w*2.-1.,q=sqrt(s*s+.07); o.w+=a*(1.-q); o.xyz-=a*(s/q)*2.*v.xyz*f; }
/* 碎成一瓣瓣：xyz 指向格心、w 离瓣缘多远（<0 就没有水） */
uniform float uBrk;
vec4 petal(vec3 n){ vec3 p=n*2.7+3.,b=floor(p),f=fract(p); float d1=9.,id=0.; vec3 v=vec3(0.); for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ vec3 g=vec3(i,j,k),o=h33(b+g),r=g+o-f; float d=dot(r,r); if(d<d1){ d1=d; v=r; id=o.x; } } return vec4(v,mix(1.12,.10,uBrk)*(.75+.5*id)-sqrt(d1)); }
vec4 swellA(vec3 n,float t,float A){ vec4 o=vec4(0.);
  crest(o,n,5.,.021*A,vec3(t*.10,-t*.05,t*.03)); crest(o,n,11.,.0085*A,vec3(-t*.12,t*.16,2.));
  if(uLump>0.){ vec4 v=nd(n*2.1+vec3(t*.35,-t*.22,t*.18)); vec4 v2=nd(n*4.7+vec3(-t*.5,t*.3,7.)); o.w+=uLump*((v.w-.42)*.62+(v2.w-.5)*.22); o.xyz+=uLump*(v.xyz*2.1*.62+v2.xyz*4.7*.22); }
  if(uJig!=0.){ float a=sin(t*7.1),b=cos(t*5.3+1.); vec3 e=normalize(vec3(.4,1.,.2)); float d=dot(n,e); o.w+=uJig*(a*(1.5*d*d-.5)+b*.6*(n.x*n.z*2.+n.y*n.x)); o.xyz+=uJig*(a*3.*d*e+b*.6*vec3(n.z*2.+n.y,n.x,n.x*2.)); }
  if(uBub.w>0.){ float d=1.-dot(n,uBub.xyz); float g=exp(-d*mix(70.,110.,uBub.w)); o.w+=uBub.w*.26*g; o.xyz+=uBub.w*.26*g*mix(70.,110.,uBub.w)*uBub.xyz; }
  return o; }
vec4 swell(vec3 n,float t){ return swellA(n,t,uAmp); }
`;
/**
 * 一颗半径 1 的海（外面自己缩放）。金柱沿 y 轴。
 * set({ amp 浪高, lump 0..1 表面起大疙瘩, cloud 0..1 云影与薄云, jig 整体果冻晃动(可正可负), bub:[x,y,z,0..1] 鼓一个泡, brk 0..1 碎成一瓣一瓣直至消失, pil 金柱半径(单位球), pilK 金柱亮度, foam })
 */
export function seaBall(skyTex) {
  const u = { uSky: { value: skyTex }, uAbs: { value: new THREE.Vector3(4.2, 1.25, 0.95) }, uSca: { value: new THREE.Vector3(0.07, 0.50, 0.62) }, uAmp: { value: 1 }, uLump: { value: 0 }, uJig: { value: 0 }, uTt: { value: 0 }, uBub: { value: new THREE.Vector4(0, 1, 0, 0) }, uBrk: { value: 0 }, uPil: { value: new THREE.Vector2(0.02, 1) }, uFoam: { value: 1 }, uCloud: { value: 1 }, uGold: { value: new THREE.Color(1, 0.72, 0.2) } };
  const m = fx({
    add: false, transparent: false, depthWrite: true, fog: 1, uniforms: u, vdecl: WAVES,
    // 浪尖之间的浪面几乎是平的，正好落在轮廓上时一段一段像直边折出来的多边形：越靠近轮廓，位移越收（法线照旧，浪还在）
    vs: 'vec3 d0=normalize(p); vec3 lv=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz; float lb=dot(d0,normalize(lv-d0)); vec4 w0=swellA(d0,uTt,uAmp*mix(.22,1.,smoothstep(.04,.62,abs(lb)))); p=d0*(1.+w0.w); n=normalize(d0-(w0.xyz-d0*dot(w0.xyz,d0))/(1.+w0.w)); if(uBrk>0.){ float e=petal(d0).w; p*=1.-.34*uBrk*pow(1.-clamp(e/.42,0.,1.),2.); }',
    decl: WAVES + INNER + 'uniform vec3 uKeyDir,uKeyCol,uGold; uniform float uFoam,uCloud; uniform vec2 uPil;\n' + /* glsl */`/* 焦散网：两层脊状噪声相乘，交点亮、网眼暗 */ float net(vec3 x,float t){ float a=1.-abs(nd(x+vec3(t*.21,0.,-t*.13)).w*2.-1.), b=1.-abs(nd(x.zxy*1.13+vec3(-t*.17,t*.11,4.)).w*2.-1.); float k=a*b; k*=k; return k*k; }
/* 从波纹里漏进深处的光幕：比水珠里的更软，免得整颗海花成油漆 */
vec3 deepIn(vec3 P,vec3 T,float L,vec3 S,vec3 ab,float t){ vec3 acc=vec3(0.); for(int i=0;i<5;i++){ float s=L*(float(i)+.5)*.2; vec3 q=P+T*s; float b=dot(q,S); float ds=-b+sqrt(max(b*b-dot(q,q)+1.,0.)); vec3 w=q-S*b; float sh=vnoise(w*4.+vec3(0.,t*.07,0.))*.65+vnoise(w*11.+vec3(t*.09,0.,3.))*.35; sh=smoothstep(.22,.92,sh); acc+=exp(-ab*(ds*1.15+s*.8))*(.34+1.15*sh); } return acc*L*.2; }`,
    fs: /* glsl */`
      vec3 d=normalize(vPos); vec3 V=vView, S=uKeyDir; float t=uTt; vec4 w=swell(d,t); vec3 N0=normalize(d-(w.xyz-d*dot(w.xyz,d))*.45); float w0=w.w; float px=length(fwidth(vPos));
      float l1=1.-smoothstep(.25,.7,px*27.), l2=1.-smoothstep(.25,.7,px*62.);
      if(l1>0.) crest(w,d,27.,.0021*uAmp*l1,vec3(t*.3,t*.2,-t*.25)); if(l2>0.) crest(w,d,62.,.00085*uAmp*l2,vec3(-t*.5,t*.4,t*.3));
      float hb=w.w; vec3 N=normalize(d-(w.xyz-d*dot(w.xyz,d))/(1.+w.w)); if(uBrk>0.){ vec4 c=petal(d); if(c.w<0.) discard; N=normalize(N-normalize(c.xyz+1e-4)*pow(1.-clamp(c.w/.42,0.,1.),1.6)*2.2*min(uBrk*4.,1.)); } float nv=dot(N,V); if(nv<.02){ N=normalize(N+V*(.02-nv)); nv=.02; }
      float F=.02+.98*pow(1.-nv,5.); vec3 R=reflect(-V,N); vec3 T=refract(-V,N,.752); vec3 P=d; float L=max(-2.*dot(P,T),.03);
      /* 洋流：无散的流场把水色扯成缓缓的长绺；浅滩青、深槽蓝 */
      vec3 fw=d+cross(d,nd(d*1.9+vec3(0.,t*.018,0.)).xyz)*.15; fw+=cross(d,nd(fw*4.6+vec3(t*.03,0.,2.)).xyz)*.040; fw+=cross(d,nd(fw*11.+vec3(0.,-t*.05,5.)).xyz)*.010; fw+=cross(d,nd(fw*27.+vec3(t*.06,0.,1.)).xyz)*.0035*l1; float dep=smoothstep(.30,.70,nd(fw*2.3+3.).w*.42+nd(fw*6.1+9.).w*.30+nd(fw*15.+2.).w*.18+nd(fw*37.).w*.10);
      float cl=smoothstep(.50,.74,nd(d*2.6+cross(d,nd(d*2.+t*.01).xyz)*.12+vec3(t*.020,0.,-t*.012)).w*.7+nd(d*7.3+vec3(t*.04)).w*.3)*uCloud; /* 云影：薄云的影子慢慢爬过海面 */
      vec3 vol=deepIn(P,T,L,S,uAbs*mix(1.45,.80,dep),t)*mix(vec3(.030,.27,.56),vec3(.085,.60,.62),dep)*uKeyCol*1.12*(1.-.55*cl);
      float lit0=smoothstep(-.15,.85,dot(d,S)); vec3 cp=fw+T*.05; float ca=net(cp*11.,t*1.6)*1.5+net(cp*25.,t*2.6)*1.3*l1; vol+=vec3(.16,.66,.62)*uKeyCol*ca*lit0*(1.-.7*cl)*(.35+.65*dep)*1.15*pow(max(nv,0.),.7);
      /* 从球里穿出去：背面的星空倒着映进来 */
      vec3 E=normalize(P+T*L); vec3 O=refract(T,-E,1.33); if(dot(O,O)<.1) O=reflect(T,-E); vec3 thru=min(skyT(O,2.2),vec3(.22))*exp(-uAbs*L*.8)*1.6;
      /* 贯穿两极的金柱 */
      /* 越往水深处看，光散得越开：贴近两极是一根实心的金柱，到赤道那一段只剩一团柔柔的暖光；边缘随浪轻轻晃，不许歪扭成一条油漆 */
      vec3 Nm=normalize(mix(d,N0,.16)); vec3 Tg=refract(-V,normalize(Nm+V*max(.05-dot(Nm,V),0.)),.752); vec2 a2=P.xz,d2=Tg.xz; float dd=max(dot(d2,d2),1e-4); float s0=clamp(-dot(a2,d2)/dd,0.,L); vec3 q0=P+Tg*s0; float r0=length(q0.xz); float pr=uPil.x;
      r0=max(r0+pr*.55*(vnoise(vec3(q0.y*7.-t*.35,t*.25,1.))-.5)*smoothstep(.1,.8,s0),0.); float wd=pr*(1.+3.4*s0*s0), cw=pr/max(wd,1e-4); float edg=mix(.10,.85,smoothstep(.05,.7,s0)); float bodyG=1.-smoothstep(wd*(1.-edg),wd*(1.+edg*.7),r0); bodyG=mix(bodyG,exp(-r0*r0/(wd*wd)*2.2),smoothstep(.25,.8,s0)); float pul=.90+.10*sin(q0.y*16.-t*1.6)+.22*(vnoise(vec3(q0.y*5.-t*.8,1.,3.))-.5);
      vec3 gd=uPil.y*step(.0005,pr)*(mix(uGold,vec3(1.,.93,.72),.62-.27*smoothstep(.1,.8,s0))*2.6*bodyG*cw*pul+(mix(uGold,vec3(.85,.80,.36),.4)*.30*exp(-r0/(wd*1.2+.014))+vec3(.10,.42,.30)*.20*exp(-r0*7.)))*exp(-vec3(.55,.42,.75)*s0*1.05)*(1.-.30*dep*smoothstep(.2,.9,s0)); vol*=1.-.35*uPil.y*bodyG*step(.0005,pr)*(1.-smoothstep(.2,.8,s0));
      vec3 refl=skyT(R,1.)*1.25+vec3(.02,.05,.08); float sp=max(dot(R,S),0.); vec3 sun=uKeyCol*(pow(sp,420.)*26.+pow(sp,46.)*.32);
      col+=(vol+thru+gd)*(1.-F)+refl*F+sun*(.25+.75*F);
      vec3 dw=d+(nd(d*5.3+vec3(0.,t*.05,0.)).xyz)*.030+(nd(d*17.).xyz)*.006; float fn=1.-abs(nd(dw*13.+vec3(t*.1,0.,-t*.07)).w*2.-1.), fm=1.-abs(nd(dw.zxy*29.-vec3(0.,t*.2,t*.1)).w*2.-1.); float fo=smoothstep(.70,.98,fn)*smoothstep(.30,.85,fm)*smoothstep(.40,.72,nd(d*3.1+5.).w)*l1*uFoam*(.35+.65*cl)*(1.-min(uLump*3.,1.)); float day=.12+.88*smoothstep(-.35,.7,dot(N,S));
      col+=vec3(.42,.64,.66)*uKeyCol*.42*day*day*clamp(fo,0.,1.); { float pr1=length(d.xz)/(pr+1e-4); col+=uGold*step(.0005,pr)*uPil.y*(1.5*exp(-pow(max(pr1-1.,0.)/.9,2.))+.5*exp(-pr1*.35)+.9*exp(-pow((pr1-2.6-.4*sin(t*1.4))/.35,2.))*vnoise(d*90.+t)); } col=mix(col,vec3(.55,.70,.74)*uKeyCol*.34*day,cl*.16*day); col+=vec3(.10,.46,.55)*uKeyCol*pow(1.-nv,3.)*(.05+.62*day);`,
  });
  const root = mesh(new THREE.IcosahedronGeometry(1, Q.crowd < 0.6 ? 40 : 56), m, { cast: false, receive: false });
  // 边缘透光：贴着水面的一层薄薄的青色光晕，只在向阳一侧亮
  const hz = mesh(new THREE.SphereGeometry(1.085, 64, 40), fx({ side: THREE.BackSide, uniforms: { uHz: { value: 1 } }, decl: 'uniform vec3 uKeyDir,uKeyCol; uniform float uHz;', fs: 'float nv=max(-dot(normalize(vNW),vView),0.); float e=pow(clamp(nv*2.45,0.,1.),2.4); vec3 dh=normalize(vPos); float ws=vnoise(dh*5.+vec3(uTime*.05,0.,0.))*.6+vnoise(dh*17.+vec3(0.,uTime*.07,0.))*.4; col=vec3(.12,.50,.62)*uKeyCol*(e*.40+pow(clamp(nv*1.9,0.,1.),1.1)*.10*smoothstep(.35,.8,ws))*(.08+.92*smoothstep(-.5,.9,dot(normalize(vNW),uKeyDir)))*uHz; a=1.;' }), { cast: false, receive: false, order: 1 }); root.add(hz);
  const def = { amp: 1, lump: 0, jig: 0, bub: null, brk: 0, pil: 0.02, pilK: 1, foam: 1, haze: 1, cloud: 1 };
  return { root, u, set(o) { const p = { ...def, ...o }; u.uAmp.value = p.amp; u.uLump.value = p.lump; u.uJig.value = p.jig; if (p.bub) { const v = V(p.bub[0], p.bub[1], p.bub[2]).normalize(); u.uBub.value.set(v.x, v.y, v.z, p.bub[3]); } else u.uBub.value.w = 0; u.uBrk.value = p.brk; u.uPil.value.set(p.pil, p.pilK); u.uFoam.value = p.foam; u.uCloud.value = p.cloud; hz.material.uniforms.uHz.value = p.haze * (1 - p.brk); hz.visible = p.haze > 0.01; root.visible = p.brk < 0.999; u.uTt.value = p.t ?? 0; } };
}

// —————————————————————————————————————————— 水珠
const DROP_VS = /* glsl */`
attribute vec4 a0,a1,a2; /* a0 终点 xyz 半径；a1 起点 xyz 延迟；a2 随机 xyzw */
uniform float uTt,uGo,uHeal,uGrow,uPush; uniform vec4 uPart; uniform vec4 uBall,uRing; uniform vec3 uOrg; uniform float uStr; uniform vec2 uBig; varying vec2 q; varying vec3 vC,vX,vY,vZ; varying vec4 vS; varying float vTr;
float ez(float x){ x=clamp(x,0.,1.); return x*x*(3.-2.*x); }
void main(){
  float k=clamp((uGo-a1.w*.45)/.55,0.,1.); float e=1.-pow(1.-k,2.6); vec3 c=mix(a1.xyz,a0.xyz,e); float r=a0.w*smoothstep(0.,.16,k)*uGrow; vec3 mv=(a0.xyz-a1.xyz)*pow(1.-k,1.6)*2.6*step(.001,k)/max(uBall.w*.24,1e-3);
  float an=uTt*(.10+.12*a2.x)+a2.y*6.283; c+=vec3(sin(an),cos(an*.83+a2.z*6.),sin(an*.67+2.))*(.35+a0.w*.5)*(.4+a2.w)*min(k*2.,1.)*uRing.w;
  if(uHeal>0.){ /* 归海：先待在冰环上，松动、绕着金线打旋，螺旋着落回球面 */
    float h=ez((uHeal-a1.w*.38)/.6); float th=a2.y*6.2832+uTt*.05+h*h*(2.2+a2.x*1.2); float r1=mix(uRing.x,uRing.y,a2.x); vec3 g=vec3(cos(th)*r1,(a2.z-.5)*uRing.z,sin(th)*r1); vec3 s=normalize(vec3(cos(th),(a2.z-.5)*2.6,sin(th)))*uBall.w*.96; c=uBall.xyz+mix(g,s,h)+vec3(0.,sin(h*3.14)*(a2.w-.5)*uBall.w*.5,0.); r=a0.w*uGrow*smoothstep(a1.w*.3,a1.w*.3+.14,uHeal)*(1.-smoothstep(uStr>0.?.62:.86,1.,h));
    if(uStr>0.){ float h2=min(h+.02,1.),t2=a2.y*6.2832+uTt*.05+h2*h2*(2.2+a2.x*1.2); mv=mix(vec3(cos(t2)*r1,g.y,sin(t2)*r1),normalize(vec3(cos(t2),(a2.z-.5)*2.6,sin(t2)))*uBall.w*.96,h2)-mix(g,s,h); mv*=1.4/max(length(mv),1e-3)*smoothstep(.02,.5,h); } }
  if(uBig.x>0.&&a0.w>uBig.x) r*=a2.w>.5?0.:uBig.y; /* 大颗的减半、剩下的收一号：水不是一堆珠子 */
  if(uPart.w>0.){ /* 棍尖冲过去，把水珠往两边顶开 */ vec2 dv=c.xz-uPart.xy; float dl=max(length(dv),1e-3); c.xz+=dv/dl*uPart.w*(1.-smoothstep(uPart.z-1.5,uPart.z+1.,c.y))*exp(-dl*.22); }
  c+=uOrg; vec3 f=cameraPosition-c; float D=length(f); f/=max(D,1e-4); if(uStr>0.) r*=mix(1.,.34,smoothstep(.045,.15,r*projectionMatrix[1][1]/max(D,1e-3))); /* 贴着镜头的大珠子收小：几颗胀满画面的圆泡叠在一起，水就成了肥皂泡 */ float sc=r>0.&&D>r*1.15?1./sqrt(1.-r*r/(D*D)):0.;
  vec3 up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); vec3 X=normalize(cross(up,f)),Y=cross(f,X); float str=1.; if(uStr>0.){ /* 沿运动方向拉长：把面片的竖轴转到屏上的去向，越快越长、越长越细 */ vec2 pv=vec2(dot(mv,X),dot(mv,Y)); float pl=length(pv); if(pl>1e-4){ pv/=pl; vec3 Y2=X*pv.x+Y*pv.y; X=cross(Y2,f); Y=Y2; } str=1.+uStr*min(pl,1.)*(.35+1.1*a2.w*a2.w); } vTr=clamp((str-1.)*1.5,0.,1.); q=position.xy*1.12; vC=c; vX=X; vY=Y; vZ=f; float fd=D*projectionMatrix[1][1]; vS=vec4(r,a2.x,a2.y,fd); /* 屏上不足一像素的直接丢掉，免得闪 */
  vec3 wp=c+(X*q.x/sqrt(str)+Y*q.y*str)*r*sc; wp=mix(wp,cameraPosition,uPush*r/D); /* 只挪深度，不挪画面 */ gl_Position=sc>0.?projectionMatrix*viewMatrix*vec4(wp,1.):vec4(9.,9.,9.,1.); }`;
const DROP_FS = HASH + ND + FOG_PARS + /* glsl */`
float vnoise(vec3 x){ return nd(x).w; }` + INNER + /* glsl */`
uniform vec3 uKeyDir,uKeyCol,uTint; uniform float uVol,uTt,uWob,uDef,uLayer,uPop,uLodB,uCov,uClr; uniform vec4 uSea; uniform float uResH; uniform vec4 uGlowP; uniform vec3 uGlowC; varying vec2 q; varying vec3 vC,vX,vY,vZ; varying vec4 vS; varying float vTr;
void main(){
  /* 果冻似的轮廓：半径随角度起伏，法线跟着走 */
  float s1=vS.y*40.,s2=vS.z*40.; float wa=uWob*(.35+.65*fract(s1)); float an=atan(q.y,q.x+1e-5); float bz=uDef*smoothstep(.10,.75,vS.x); float R=1.+wa*(.55*sin(2.*an+uTt*1.7+s1)+.3*sin(3.*an-uTt*2.3+s2))+bz*(.052*sin(2.*an+uTt*1.1+s1)+.030*sin(3.*an-uTt*1.5+s2)+.012*sin(5.*an+uTt*2.1+s1)); R=min(R,1.11); vec2 p=q/R; if(vTr>0.) p.x=(p.x+vTr*(fract(s2)-.5)*.34*(1.-p.y*p.y))/(1.+vTr*(.10+.46*fract(s1*7.3))*p.y); /* 甩出去的水是泪滴：前头圆，尾巴收细，还带一点弯；一颗颗正椭圆就成了镜片 */ float r2=dot(p,p); float rr=sqrt(r2); float aa=max(fwidth(rr),1e-4); float al=1.-smoothstep(1.-aa*1.7,1.,rr); if(al<=.01) discard;
  float z=sqrt(max(1.-r2,0.)); vec3 V=vZ; vec3 P=normalize(vX*p.x+vY*p.y+vZ*max(z,.02)); float pxr=vS.x*uResH*.5/max(vS.w,1e-3)*2.; float big=smoothstep(14.,60.,pxr);
  vec3 N=P; if(big>0.){ vec4 a=nd(P*2.3+vec3(s1,uTt*.45,s2)); vec4 b=nd(P*5.1+vec3(-uTt*.6,s2,s1)); vec3 g=(a.xyz*(.15+.22*bz)+b.xyz*(.05+.05*bz))*(.6+uWob*3.)*big; N=normalize(P-(g-P*dot(g,P))); }
  float nv=max(dot(N,V),.03); float F=.025+.975*pow(1.-nv,4.6); vec3 S=uKeyDir; vec3 Rl=reflect(-V,N); vec3 T=refract(-V,N,.76); float L=max(-2.*dot(P,T),.02); vec3 E=normalize(P+T*L); vec3 O=refract(T,-E,1.316); if(dot(O,O)<.1) O=reflect(T,-E);
  float deep=clamp(vS.x*uCov,.05,1.); vec3 ab=uAbs*mix(.22,.75,deep);
  if(uClr>.5){ /* 清水：中间真的看得穿（背后的星空、海面原样透过来一部分，另一部分是折过来的），边上一圈亮，一粒白高光。没有条纹，也没有黑边 */
    float e1=1.-z, px=smoothstep(5.,40.,pxr); vec3 oc=vC-uSea.xyz; float sb=dot(oc,O), sc=dot(oc,oc)-uSea.w*uSea.w, sh=sb*sb-sc; float sea=uSea.w>0.?smoothstep(-.03,.10,sh/(uSea.w*uSea.w))*step(sb,0.):0.;
    vec3 sn=normalize(oc+O*(-sb-sqrt(max(sh,0.)))); vec3 far=min(skyT(O,mix(4.2,1.,px)+uLodB),vec3(2.2))*2.2+vec3(.004,.016,.030); far=mix(far,mix(vec3(.010,.10,.20),vec3(.050,.34,.40),smoothstep(-.2,.9,dot(sn,S)))*uKeyCol*.80,sea);
    vec3 tr=exp(-ab*L*.55)*mix(vec3(1.),vec3(.62,.96,1.),.6); float lit=.30+.70*smoothstep(-.7,.8,dot(P,S)); float ce=max(dot(E,-S),0.);
    vec3 em=vec3(.045,.30,.36)*uKeyCol*uTint*lit*(pow(e1,1.7)*.80+.035)+vec3(.55,.90,.92)*uKeyCol*uTint*lit*pow(e1,4.)*.85+uKeyCol*vec3(.30,.86,.84)*uTint*(pow(ce,7.)*.16+pow(ce,40.)*.55);
    float sp=max(dot(Rl,S),0.); em+=uKeyCol*(pow(sp,700.)*30.+pow(sp,160.)*1.5)*mix(.10,1.,px)+min(skyT(Rl,mix(4.,1.2,px)),vec3(4.))*F*1.1;
    if(uGlowP.w>0.){ vec3 gl=uGlowP.xyz-vC; float gd=length(gl); gl/=max(gd,1e-3); em+=mix(uGlowC,vec3(1.,.95,.85),.5)*uGlowP.w/(1.+gd*gd*.02)*(pow(max(dot(Rl,gl),0.),160.)*4.+pow(e1,3.)*.20*max(dot(P,gl),0.)); }
    float A=mix(.30,.72,smoothstep(.25,.95,rr)); vec3 c=applyFog(far*tr*A+em,vC); gl_FragColor=vec4(max(c,vec3(0.))*al,A*al); return; }
  vec3 vol=inside(P,T,L,S,ab,4.,uTt)*uSca*uKeyCol*mix(.55,1.1,deep)*uTint*.34*uVol;
  float lb=mix(4.2,.5,smoothstep(8.,130.,pxr)); vec3 thru=min(skyT(O,lb+uLodB),vec3(3.2))*exp(-ab*L); thru=thru*mix(3.1,1.7,smoothstep(20.,160.,pxr))*(.55+thru*1.6); /* 取糊一档：星星穿过水珠是一片柔光，不是满珠子的斑点 */
  /* 焦散：阳光被球聚到背光的那一壁，成一弯晃动的亮月牙 */
  float ce=max(dot(E,-S),0.); float rip=big>0.?.55+1.1*pow(1.-abs(nd(E*5.+vec3(uTt*.5,s1,-uTt*.3)).w*2.-1.),3.):1.; vec3 cau=uKeyCol*vec3(.45,.95,.9)*(pow(ce,9.)*.40+pow(ce,46.)*2.4)*rip*uTint;
  float sp=max(dot(Rl,S),0.); vol*=mix(1.,.34,smoothstep(20.,160.,pxr)); vec3 hi=uKeyCol*(pow(sp,900.)*34.+pow(sp,240.)*2.2+pow(sp,40.)*.16); /* 第二个小高光在对侧内壁 */ float sp2=max(dot(reflect(T,-E),S),0.); hi+=uKeyCol*vec3(.7,1.,1.)*pow(sp2,90.)*.8;
  vec3 refl=min(skyT(Rl,mix(4.,1.2,smoothstep(8.,110.,pxr))),vec3(5.))*1.35+vec3(.015,.05,.07); float drk=1.-.72*smoothstep(.62,.93,rr)*(1.-smoothstep(.955,1.,rr)); /* 真水珠靠边有一圈暗：光在那里被折到别处去了 */ thru*=drk; vol*=mix(1.,drk,.8); float rim=pow(1.-z,5.)*1.25; vec3 edge=vec3(.30,.74,.82)*uKeyCol*rim*(.10+.62*smoothstep(-.6,.8,dot(P,S)))*uTint;
  if(uGlowP.w>0.){ vec3 gl=uGlowP.xyz-vC; float gd=length(gl); gl/=max(gd,1e-3); hi+=mix(uGlowC,vec3(1.,.95,.85),.5)*uGlowP.w/(1.+gd*gd*.02)*(pow(max(dot(Rl,gl),0.),220.)*6.+pow(max(dot(E,-gl),0.),70.)*.5+.02); }
  hi*=mix(.05,1.,smoothstep(6.,50.,pxr)); /* 太小的珠子高光收着点，免得远处一片碎芝麻 */
  vec3 c; float a=1.; if(uLayer>1.5){ c=refl*F+hi+edge+cau*.35; a=0.; } else c=(vol+thru+cau)*(1.-F)+(uLayer>.5?vec3(0.):refl*F+hi)+edge;
  c=applyFog(c,vC); c=max(c,vec3(0.)); gl_FragColor=uLayer>1.5?vec4(c*al,0.):vec4(c,al); }`;
/** 一批水珠。items: [{ p 终点, r, from 起点, delay 0..1, seed }]；layer 0 完整 / 1 只画里子(后壁) / 2 只画表面反光(加色) —— 珠子里要装东西时用 1+2 夹着 */
export class Drops {
  constructor(skyTex, items, { layer = 0, push = 0, order = 0, dyn = false } = {}) {
    const g = this.geo = new THREE.InstancedBufferGeometry(), n = items.length, r = rng(items.length * 7 + 3); this.n = n;
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const A = [0, 1, 2].map(() => new Float32Array(n * 4)); items.forEach((o, i) => { const p = o.p, f = o.from || p; A[0].set([p[0], p[1], p[2], o.r], i * 4); A[1].set([f[0], f[1], f[2], o.delay ?? 0], i * 4); A[2].set([o.sx ?? r(), o.sy ?? r(), r(), r()], i * 4); });
    ['a0', 'a1', 'a2'].forEach((k, i) => { const b = new THREE.InstancedBufferAttribute(A[i], 4); if (dyn) b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); }); g.instanceCount = n;
    this.def = { go: 1, heal: 0, grow: 1, wob: 0.03, def: 0, t: 0, drift: 1, ball: [0, 0, 0, 100], ring: [130, 210, 9], tint: 0xffffff, lod: 0, cov: 0.4, vol: 1, glow: null, glowCol: 0xffd070, org: [0, 0, 0] };
    const u = this.u = { ...U, uSky: { value: skyTex }, uAbs: { value: new THREE.Vector3(1.9, 0.42, 0.3) }, uSca: { value: new THREE.Vector3(0.06, 0.55, 0.62) }, uTt: { value: 0 }, uGo: { value: 1 }, uHeal: { value: 0 }, uGrow: { value: 1 }, uPart: { value: new THREE.Vector4() }, uPush: { value: push }, uBall: { value: new THREE.Vector4() }, uRing: { value: new THREE.Vector4(130, 210, 9, 1) }, uOrg: { value: new THREE.Vector3() }, uVol: { value: 1 }, uTint: { value: new THREE.Color(1, 1, 1) }, uWob: { value: 0.03 }, uDef: { value: 0 }, uLayer: { value: layer }, uPop: { value: 0 }, uLodB: { value: 0 }, uCov: { value: 0.4 }, uGlowP: { value: new THREE.Vector4() }, uGlowC: { value: new THREE.Color() }, uStr: { value: 0 }, uBig: { value: new THREE.Vector2(0, 1) }, uClr: { value: 0 }, uSea: { value: new THREE.Vector4() } };
    const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: DROP_VS, fragmentShader: DROP_FS, depthWrite: layer < 2, transparent: layer === 2, blending: layer === 2 ? THREE.CustomBlending : THREE.NoBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }); if (layer < 2) m.alphaToCoverage = Q.msaa > 0;
    // 同一段程序的清水版：半透明，不写深度，叠在一起也是一汪水，不是一堆硬珠子
    this.matA = m; this.matB = new THREE.ShaderMaterial({ uniforms: u, vertexShader: DROP_VS, fragmentShader: DROP_FS, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
    this.root = new THREE.Mesh(g, m); this.root.frustumCulled = false; this.root.renderOrder = order;
  }
  /** go 0..1 从起点飞到终点；heal 0..1 从冰环归海；grow 大小倍率；wob 晃动；def 0..1 大珠子额外变形（半径 .1 以上才起作用，小的仍是圆珠）；drift 漂移幅度；glow [x,y,z,强度] 近旁的一处金光；part [x,z,高度,米] 这个高度以下的水珠从轴心往外让开几米；
   *  clear 清水：中间看得穿、边缘亮、没有条纹；sea [x,y,z,半径] 近旁那颗海（珠子里会倒映出它，只在 clear 时用）；stretch 沿运动方向拉长多少；big [半径,倍率] 比这个半径大的减半、剩下的乘倍率 */
  set(o = {}) { const p = { ...this.def, ...o }, u = this.u; u.uTt.value = p.t; u.uGo.value = p.go; u.uHeal.value = p.heal; u.uGrow.value = p.grow; u.uWob.value = p.wob; u.uDef.value = p.def; u.uBall.value.set(...p.ball); u.uRing.value.set(...p.ring, p.drift); u.uOrg.value.set(...p.org); u.uTint.value.set(p.tint); u.uLodB.value = p.lod; u.uCov.value = p.cov; u.uVol.value = p.vol; p.glow ? u.uGlowP.value.set(...p.glow) : u.uGlowP.value.set(0, 0, 0, 0); u.uGlowC.value.set(p.glowCol); p.part ? u.uPart.value.set(...p.part) : u.uPart.value.set(0, 0, 0, 0); u.uStr.value = p.stretch ?? 0; p.big ? u.uBig.value.set(...p.big) : u.uBig.value.set(0, 1); u.uClr.value = p.clear ? 1 : 0; p.sea ? u.uSea.value.set(...p.sea) : u.uSea.value.set(0, 0, 0, 0); this.root.material = p.clear ? this.matB : this.matA;
    this.root.visible = p.grow > 0 && (p.go > 0 || p.heal > 0); return this; }
  /** 逐颗改位置与半径（主角水珠用，dyn:true） */
  put(i, x, y, z, r) { const a = this.geo.attributes.a0, b = this.geo.attributes.a1; a.setXYZW(i, x, y, z, r); b.setXYZW(i, x, y, z, 0); a.needsUpdate = b.needsUpdate = true; return this; }
}

/** 整片海散开后的几千颗：起点铺满球内，终点成一团扁扁的、中间疏外面密的水珠云。R 为海的半径 */
export function seaDrops(skyTex, R = 100, n = 3400, seed = 5) {
  const r = rng(seed), L = [], B = 130, fib = (i) => { const y = 1 - 2 * (i + 0.5) / B, a = i * 2.39996, q = Math.sqrt(1 - y * y); return V(Math.cos(a) * q, y, Math.sin(a) * q); }; // 大珠子按黄金角铺匀，免得扎堆成串
  for (let i = 0; i < n; i++) {
    const big = i < B, mid = i < 520, d = big ? fib(i).addScaledVector(r.sphere(), 0.12).normalize() : r.sphere(), s = big ? R * (0.05 + 0.11 * r() ** 1.7) : mid ? R * (0.016 + 0.034 * r() ** 1.6) : R * (0.0028 + 0.0115 * r() ** 2.4);
    const h = d.clone().multiplyScalar(R * (big ? 0.35 + 0.5 * r() : 0.6 + 0.38 * r())), k = big ? 1.15 + 0.9 * r() : 1.1 + 2.3 * r() ** 1.5, p = d.clone().multiplyScalar(R * k); p.y *= 0.72; p.addScaledVector(r.sphere(), R * 0.25 * r());
    L.push({ p: p.toArray(), from: h.toArray(), r: s, delay: big ? 0.35 * r() : clamp(0.05 + 0.95 * r()) });
  }
  return new Drops(skyTex, L, { order: 1 });
}

/** 水冠：从落点 P(球面上的点) 溅起两圈水珠，外加一层水沫。落点的轨迹、时间与老样子相同；大颗减半，大小拉开到一比八以上。set({go}) */
export function crownDrops(skyTex, P, R = 100, n = 260, fine = 620) {
  const r = rng(9), f = rng(41), up = P.clone().normalize(), X = V(0, 0, 1).cross(up).normalize(), Y = up.clone().cross(X), L = [];
  for (let i = 0; i < n; i++) { const tier = i % 3, a = (i / n) * TAU * 3 + r() * 0.12, spike = 0.6 + 0.4 * Math.cos(a * 11), d = X.clone().multiplyScalar(Math.cos(a)).addScaledVector(Y, Math.sin(a)), rad = R * (tier === 0 ? 0.20 : tier === 1 ? 0.27 : 0.12 + 0.1 * r()), h = R * (tier === 0 ? 0.13 : tier === 1 ? 0.22 : 0.05 + 0.34 * r()) * (0.5 + 0.7 * spike), p = P.clone().addScaledVector(d, rad * (0.9 + 0.2 * r())).addScaledVector(up, h).toArray(), k = r() ** 2, big = k > 0.42;
    L.push({ p, from: P.clone().multiplyScalar(0.97).addScaledVector(d, R * 0.05).toArray(), r: R * (big && f() < 0.55 ? 0.002 + 0.003 * f() : 0.0024 + 0.0135 * k * k), delay: tier === 2 ? 0.2 * r() : 0.06 * r() }); }
  for (let i = 0; i < fine; i++) { const a = (Math.floor(f() * 11) + 0.5 * (f() + f() - 1) * f()) / 11 * TAU, d = X.clone().multiplyScalar(Math.cos(a)).addScaledVector(Y, Math.sin(a)), k = f(), rad = R * (0.15 + 0.17 * k), h = R * (0.05 + 0.32 * k * f()); L.push({ p: P.clone().addScaledVector(d, rad).addScaledVector(up, h).toArray(), from: P.clone().multiplyScalar(0.985).addScaledVector(d, R * 0.06).toArray(), r: R * (0.0006 + 0.0016 * f() ** 2), delay: 0.22 * f() }); }
  return new Drops(skyTex, L, { order: 3 });
}

// —————————————————————————————————————————— 成片的水：水冠底下的薄水帘、归海时一股股旋进去的水、水雾
const SHEET_VS = /* glsl */`
attribute vec4 a0; /* x 种类 0 水帘 1 水股 2 水雾；yzw 随机 */
uniform float uTt,uGo,uHeal,uRb; uniform vec4 uBall; uniform vec3 uRing,uUp,uX,uY,uOrg; uniform vec2 uRes; varying vec3 vC,vN; varying float vThin; varying vec4 vS; varying vec2 vU;
float ez(float x){ x=clamp(x,0.,1.); return x*x*(3.-2.*x); }
/* 水帘：下沿钉在水面上，上沿正好是水珠甩出去的地方，十一个尖 */
vec3 crown(float a,float v,float e){ float R=uBall.w; float sp=.6+.4*cos(a*11.), rg=.055+.040*sin(a*3.+1.)+.030*sin(a*7.+4.); float rb=mix(.045,.150,e), rt=mix(.050,.196+.25*rg,e); float rad=mix(rb,rt,pow(v,1.7)), h=.118*(.45+.72*sp+rg*1.0)*e*(v+.10*sin(v*3.1416)); return uUp*R*(sqrt(max(1.-rb*rb,0.))-.004+h)+(uX*cos(a)+uY*sin(a))*R*rad; }
/* 水股：走的就是水珠归海那条螺旋，只是一头在前、一头在后 */
vec3 strand(float h,vec4 k){ float th=k.y*6.2832+uTt*.05+h*h*(2.2+k.z*1.2); float r1=mix(uRing.x,uRing.y,k.z); vec3 g=vec3(cos(th)*r1,(k.w-.5)*uRing.z,sin(th)*r1), s=normalize(vec3(cos(th),(k.w-.5)*2.2,sin(th)))*uRb*.93; return uBall.xyz+mix(g,s,h)+vec3(0.,sin(h*3.14)*(k.w-.5)*uBall.w*.5,0.); }
void main(){
  vec3 c; vU=uv; vThin=1.; float on=1.; if(a0.x<.5){ float k=clamp(uGo/.55,0.,1.), e=1.-pow(1.-k,2.6), a=uv.x*6.283185; c=crown(a,uv.y,e); vec3 du=crown(a+.012,uv.y,e)-c, dv=crown(a,uv.y+.03,e)-c; vN=normalize(cross(du,dv)+1e-5); on=smoothstep(0.,.03,k)*(1.-.9*smoothstep(.30,.56,k)); c+=uOrg; }
  else if(a0.x<1.5){ float hd=ez((uHeal-.05-.20*a0.y*a0.w)/.72)*1.12, hh=clamp(hd-(1.-uv.y)*(.40+.30*a0.w),0.,1.); vec3 c0=strand(hh,a0), c1=strand(min(hh+.01,1.01),a0); c0+=uOrg; c1+=uOrg; vec3 f=normalize(cameraPosition-c0), sd=normalize(cross(c1-c0,f)+1e-5); float w=uBall.w*mix(.007,.16,pow(hh,1.7))*(.45+1.05*a0.z*a0.z)*(1.-.35*smoothstep(.45,.75,uHeal))*pow(max(sin(3.14159*clamp(uv.y*.96+.02,0.,1.)),0.),.7)*(1.+.25*sin(uv.y*17.+a0.w*30.-uTt*3.)); float x=uv.x*2.-1., wpp=length(cameraPosition-c0)/max(projectionMatrix[1][1]*uRes.y*.5,1.), w1=w; w=max(w*1.7,wpp*1.8); vThin=clamp(w1/w,0.,1.)*smoothstep(2.,9.,w/wpp); on=min(1.,w1/w*1.4); c=c0+sd*x*w; vN=sd*x*.55+f*.84; on*=smoothstep(.02,.18,uHeal)*(1.-smoothstep(.60,.82,uHeal))*smoothstep(0.,.10,hh)*(1.-smoothstep(.90,1.,hh)); }
  else { float k=clamp((uGo-.10*a0.y)/.55,0.,1.), e=1.-pow(1.-k,2.2), a=a0.y*6.2832; vec3 d=uX*cos(a)+uY*sin(a); c=uUp*uBall.w*(.985+.15*e*a0.z)+d*uBall.w*(.05+.20*e*(.55+.45*a0.w))+uOrg; vec3 f=normalize(cameraPosition-c), X=normalize(cross(vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]),f)), Y=cross(f,X); float s=uBall.w*(.03+.085*e)*(.6+.8*a0.w); c+=(X*(uv.x*2.-1.)+Y*(uv.y*2.-1.))*s; vN=f; on=smoothstep(0.,.10,k)*(1.-smoothstep(.45,1.,k)); }
  vC=c; vS=vec4(a0.x,a0.y,on,length(cameraPosition-c)); gl_Position=on>.002?projectionMatrix*viewMatrix*vec4(c,1.):vec4(9.,9.,9.,1.); }`;
const SHEET_FS = HASH + ND + FOG_PARS + /* glsl */`
uniform samplerCube uSky; uniform vec3 uKeyDir,uKeyCol; uniform vec4 uBall; uniform float uTt; varying vec3 vC,vN; varying float vThin; varying vec4 vS; varying vec2 vU;
void main(){
  vec3 V=normalize(cameraPosition-vC), S=uKeyDir; float near=smoothstep(uBall.w*.03,uBall.w*.22,vS.w);
  if(vS.x>1.5){ vec2 u=vU*2.-1.; float d=dot(u,u); if(d>1.) discard; float n=nd(vec3(u*1.7+vS.y*30.,uTt*.3)).w*.6+nd(vec3(u*4.3+vS.y*50.,uTt*.4)).w*.4; float a=(1.-d)*(1.-d)*smoothstep(.22,.80,n)*.26*vS.z*near; vec3 c=applyFog(vec3(.42,.72,.76)*uKeyCol*.34,vC); gl_FragColor=vec4(max(c,vec3(0.))*a,a*.7); return; }
  bool cur=vS.x<.5; vec3 N=normalize(vN); vec3 qn=cur?vec3(cos(vU.x*6.2832)*9.,vU.y*1.7-uTt*.5,sin(vU.x*6.2832)*9.):vec3(vU.x*2.2,vU.y*5.-uTt*1.1,vS.y*40.); vec4 n1=nd(qn), n2=nd(qn*2.7+4.); N=normalize(N+((n1.xyz-0.)*.16+n2.xyz*.09)); if(dot(N,V)<0.) N=-N; float nv=clamp(dot(N,V),.03,1.), F=.03+.97*pow(1.-nv,4.);
  /* 薄处几乎看不见，斜着看的地方厚、亮；水帘越往上越薄，上沿收成一道亮边，再往上就碎成珠子 */
  float body, rim, a, dn=1.; if(cur){ float tear=smoothstep(.10,.34,n1.w*.65+n2.w*.35-smoothstep(.45,1.05,vU.y)*.34); float th1=pow(1.-abs(nd(vec3(cos(vU.x*6.2832)*17.,vU.y*1.2-uTt*.4,sin(vU.x*6.2832)*17.)).w*2.-1.),4.); rim=smoothstep(.88,.985,vU.y)*1.1+exp(-vU.y*vU.y*90.)*1.1+th1*.55*smoothstep(0.,.3,vU.y); body=mix(.80,.34,vU.y); a=tear*smoothstep(0.,.24,vU.y)*smoothstep(0.,.10,1.01-vU.y-.55*max(nd(vec3(cos(vU.x*6.2832)*13.,sin(vU.x*6.2832)*13.,uTt*.6)).w-.30,0.)); }
  else { /* 水股：边不是一根管子的边，是被扯碎的；亮处是顺着流的细水丝，两头化进暗里，越近球心越厚，几股叠成一片 */
    float x=abs(vU.x*2.-1.), n3=nd(vec3(vU.x*2.6,vU.y*9.-uTt*1.4,vS.y*91.)).w; dn=1.-smoothstep(1.,1.55,length(vC-uBall.xyz)/uBall.w); float w1=nd(vec3(vU.x*8.,vU.y*2.6-uTt*.9,vS.y*57.)).w, w2=nd(vec3(vU.x*19.,vU.y*4.-uTt*1.2,vS.y*23.)).w; float t1=pow(1.-abs(w1*2.-1.),5.), t2=pow(1.-abs(w2*2.-1.),5.);
    a=(1.-smoothstep(.18,.92,x+(n3-.5)*.9))*smoothstep(0.,.30,vU.y)*(1.-smoothstep(.62,1.,vU.y))*mix(.72,1.,clamp(t1+dn,0.,1.)); rim=t1*.50+t2*.22+t1*t2*1.3; body=mix(.50,1.25,dn); }
  vec3 R=reflect(-V,N), T=refract(-V,N,.80); vec3 th=min(textureLod(uSky,T,2.).rgb,vec3(1.5))*1.6; float lit=.32+.68*smoothstep(-.6,.8,dot(N,S)); float sp=max(dot(R,S),0.);
  float A=clamp(body*.55+.65*pow(1.-nv,2.)+rim*.35,0.,.92); vec3 c=th*A*vec3(.55,.92,1.)+uKeyCol*(vec3(.030,.22,.29)*lit*(body*.42+pow(1.-nv,1.8)*.62)+(cur?vec3(.62,.92,.92):vec3(.16,.74,.86))*lit*(rim*mix(.60,.80,cur?1.:0.)+pow(1.-nv,5.)*.40)+vec3(1.)*(pow(sp,260.)*9.*vThin*vThin+pow(sp,40.)*.16))+min(textureLod(uSky,R,1.5).rgb,vec3(3.))*F;
  a*=vS.z*near; if(a<.004) discard; c=applyFog(c,vC); gl_FragColor=vec4(max(c,vec3(0.))*a,A*a); }`;
/**
 * 成片的水，一次绘制。kind 'crown' = 水冠底下的薄水帘 + 水雾（P 为球面上的落点），'heal' = 归海时一股股旋进球里的水。
 * set({ t, go 0..1 同水冠, heal 0..1 同归海, rb 球此刻的半径（水股旋进的就是它的表面）, org 球心 })
 */
export function waterSheet(skyTex, { kind = 'crown', P = V(0, 1, 0), R = 100, ring = [130, 210, 9], n = kind === 'crown' ? 22 : 44, seed = 3 } = {}) {
  const r = rng(seed), p = [], uv = [], a0 = [], ix = [], grid = (nu, nv, k) => { const b = p.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { p.push(0, 0, 0); uv.push(i / nu, j / nv); a0.push(...k); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = b + j * (nu + 1) + i; ix.push(q, q + 1, q + nu + 2, q, q + nu + 2, q + nu + 1); } };
  if (kind === 'crown') { grid(264, 12, [0, 0.5, 0.5, 0.5]); for (let i = 0; i < n; i++) grid(1, 1, [2, (i + r() * 0.7) / n, r(), r()]); } else for (let i = 0; i < n; i++) grid(4, 44, [1, (i * 0.618) % 1, r(), r()]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('a0', new THREE.Float32BufferAttribute(a0, 4)); g.setIndex(ix); g.userData.dyn = true;
  const up = P.clone().normalize(), X = V(0, 0, 1).cross(up).normalize(), Y = up.clone().cross(X), u = { ...U, uSky: { value: skyTex }, uTt: { value: 0 }, uGo: { value: 0 }, uHeal: { value: 0 }, uRb: { value: R }, uBall: { value: new THREE.Vector4(0, 0, 0, R) }, uRing: { value: V(...ring) }, uUp: { value: up }, uX: { value: X }, uY: { value: Y }, uOrg: { value: V(0, 0, 0) } };
  const root = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, vertexShader: SHEET_VS, fragmentShader: SHEET_FS, side: THREE.DoubleSide, depthWrite: false, depthTest: kind !== 'crown' /* 水帘的脚埋在浪里：按深度去裁会留下一道折线 */, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor })); root.frustumCulled = false; root.renderOrder = 2; root.userData.lod = false;
  return { root, set({ t = 0, go = 0, heal = 0, rb = R, org = [0, 0, 0] }) { u.uRb.value = rb; u.uTt.value = t; u.uGo.value = go; u.uHeal.value = heal; u.uOrg.value.set(...org); root.visible = kind === 'crown' ? go > 0 && go < 0.6 : heal > 0 && heal < 0.97; } };
}

/** 灰白的冰环：大冰块、碎冰、冰尘三层。r0..r1 为环的内外半径 */
export function iceRing({ r0 = 130, r1 = 210, seed = 3 } = {}) {
  const root = new THREE.Group(), r = rng(seed), u = { uMelt: { value: 0 } };
  const m = mat({ color: 0xb4bcc2, roughness: 0.62, iid: true, bake: true, sss: 0x3a5058, uniforms: u, vdecl: 'uniform float uMelt;', vert: 'float k=1.-smoothstep(id*.45,id*.45+.32,uMelt); p*=max(k,.0001);', surf: 'float l1=lod(6.),l2=lod(19.),l3=lod(55.); vec3 q=p+(vnoise(p*2.+id*7.)-.5)*.5; float a=vnoise(q*2.6+id*30.), a2=vnoise(q*6.+3.), g=mix(.5,vnoise(p*19.),l2), g3=mix(.5,vnoise(p*55.),l3); vec3 w=worley(q*2.2+id*11.); float cr=(1.-smoothstep(.0,.07,w.y-w.x))*l1; s.col*=(.55+.35*a+.3*a2)*(.8+.4*g)*(.85+.3*g3); s.col=mix(s.col,vec3(.05,.12,.16),cr*.6); s.col=mix(s.col,vec3(.16,.27,.33),smoothstep(.55,.85,a2)*.45); s.col=mix(s.col,vec3(.82,.86,.89),smoothstep(.15,.65,n.y+(g-.5)*.7+(g3-.5)*.4)*.75); s.rough=mix(.34,.9,g); s.h=(a2*.05*l1+(g-.5)*.022+(g3-.5)*.007-cr*.03); s.rim=.8;' });
  const ring = (n, size, detail, bias, sd) => { const g = rockGeo({ seed: sd, detail, planes: 9, rough: 0.2, strata: 0.0, flat: 0.8 }), id = new Float32Array(n); const M = new THREE.InstancedMesh(g, m, n), q = new THREE.Quaternion(), e = new THREE.Euler(), x = new THREE.Matrix4();
    for (let i = 0; i < n; i++) { const a = r() * TAU, k = r(), rad = r0 + (r1 - r0) * (bias ? k : 0.5 + (k - 0.5) * 0.98), s = size[0] + (size[1] - size[0]) * r() ** 3.2, y = (r() - 0.5) * (6 + s * 1.2) * (0.5 + Math.sin(k * 3.14)); e.set(r() * 6, r() * 6, r() * 6); q.setFromEuler(e); x.compose(V(Math.cos(a) * rad, y, Math.sin(a) * rad), q, V(s, s * (0.5 + r() * 0.7), s * (0.7 + 0.5 * r()))); M.setMatrixAt(i, x); id[i] = r(); }
    g.setAttribute('iid', new THREE.InstancedBufferAttribute(id, 1)); M.frustumCulled = false; M.castShadow = false; M.receiveShadow = false; root.add(M); };
  ring(130, [3, 12], 6, false, seed + 1); ring(800, [0.9, 4], 2, true, seed + 2); ring(5200, [0.25, 1.4], 0, true, seed + 3);
  // 一块平些的浮冰，给人待的：顶面在原点高度
  const fg = rockGeo({ seed: seed + 9, detail: 10, planes: 12, rough: 0.16, strata: 0, flat: 0.8 }); fg.setAttribute('iid', new THREE.InstancedBufferAttribute(new Float32Array([0.95]), 1)); const floe = new THREE.InstancedMesh(fg, m, 1); floe.setMatrixAt(0, new THREE.Matrix4().makeScale(3.1, 0.8, 2.6)); floe.frustumCulled = false; floe.receiveShadow = true; floe.visible = false;
  const dust = mesh(new THREE.RingGeometry(r0 * 0.93, r1 * 1.08, 160, 6).rotateX(-Math.PI / 2), fx({ add: false, side: THREE.DoubleSide, uniforms: { uB: { value: new THREE.Vector4(r0, r1, 0, 1) } }, decl: 'uniform vec4 uB; uniform vec3 uKeyCol;', fs: 'float rr=length(vPos.xz), k=(rr-uB.x)/(uB.y-uB.x); vec2 dd=vPos.xz/rr; float bd=vnoise(vec3(k*26.,.5,.5))*.6+vnoise(vec3(k*70.,3.5,.5))*.4; float cl=vnoise(vec3(dd*7.+rr*.02,k*5.))*.6+vnoise(vec3(dd*30.,k*18.))*.4; a=smoothstep(-.06,.12,k)*(1.-smoothstep(.82,1.07,k))*(.10+.62*smoothstep(.25,.75,bd)*smoothstep(.1,.8,cl))*uB.w; a*=smoothstep(3.,40.,length(cameraPosition-vWPos)); col=vec3(.30,.345,.375)*uKeyCol*(.35+.5*cl);' }), { cast: false, receive: false, order: 3 }); root.add(dust);
  return { root, floe, set({ melt = 0, k = 1, t = 0 }) { u.uMelt.value = Math.max(melt, 1 - k); dust.material.uniforms.uB.value.w = k * (1 - Math.min(1, melt * 1.6)); root.rotation.y = t * 0.012; root.visible = k > 0.001 && melt < 0.999; } };
}
