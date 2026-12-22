// 定海神针的铸纹：2-2 龙宫里的金柱、5-10 的擎天柱、5-11 顶到鼻尖的那一截、2-4 冲天的棍身，用的是同一张浮雕图。
// 一格纹样绕柱十二分之一圈、高与宽相等，自下而上：箍环 → 云雷纹带 → 弦纹 → 主纹（相对的一双卷云捧一颗珠，底下铺细雷纹地） → 弦纹 → 云雷纹带。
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
/* 柱身 */
float body(vec2 x){ vec2 c=vec2(fract(x.x),fract(x.y)); float y=c.y<.5?c.y:c.y; float yc=abs(c.y-.5); float h=0.; float e=.5-yc; /* e：离箍环中线多远 */
  h=max(h,bead(e,.040)*1.35); h=max(h,bead(e-.057,.011)*.8);
  float bn=ss(.074,.080,e)*(1.-ss(.205,.211,e)); h=max(h,bn*.30); float ly=(e-.0800)/.125; if(ly>0.&&ly<1.) h=max(h,.30+.62*lei(vec2(x.x*8.,c.y<.5?ly:-ly)));
  h=max(h,bead(e-.226,.012)*.9);
  if(yc<.262){ vec2 p=vec2(c.x-.5,c.y-.5); float ax=abs(p.x); /* 两格之间一道竖棱 */
    float rib=.5-ax; float hr=max(bead(rib,.012)*.95,bead(rib-.026,.006)*.55);
    vec2 u=vec2(ax,p.y); float d=9., g=0.;
    /* 云脚：两道拖长的流云，末端打个小卷 */
    d=min(d,seg(u,vec2(.0,-.192),vec2(.20,-.166),.017,.021)); d=smin2(d,seg(u,vec2(.20,-.166),vec2(.415,-.196),.021,.012),.03); d=smin2(d,seg(u,vec2(.30,-.095),vec2(.44,-.118),.022,.005),.03);
    juan(u,vec3(.424,-.172,.031),1.,d,g); juan(u,vec3(.053,.128,.060),-1.,d,g); juan(u,vec3(.172,.140,.056),1.,d,g); juan(u,vec3(.400,-.020,.058),-1.,d,g); juan(u,vec3(.290,.050,.088),1.,d,g); juan(u,vec3(.155,-.015,.122),-1.,d,g);
    float pearl=length(vec2(p.x,p.y+.098))-.050;
    float m=1.-ss(-.007,.003,d); float dome=.62+.42*sqrt(clamp(-d/.075,0.,1.)); float ol=1.-ss(.0035,.0075,abs(d+.017)); float mh=m*(dome-.40*g-.22*ol*(1.-g)); 
    float gd=.14+.20*lei(vec2(x.x*32.,c.y*32.)); gd*=ss(.008,.018,d)*ss(.030,.036,rib)*(1.-ss(.246,.252,yc)); h=max(h,max(gd,mh));
    float pm=1.-ss(-.004,.002,pearl); h=mix(h*ss(.0,.014,pearl),.75+.45*sqrt(clamp(-pearl/.05,0.,1.)),pm); h=max(h,hr*(1.-ss(.236,.242,yc))); }
  return h; }
/* 柱脚：海水江崖。y 0..1 对应柱脚全高，x 一格；近的浪压着远的浪，山从浪里立起来 */
float foot(vec2 x){ float A=uK.y; vec2 p=vec2(x.x,x.y*A); /* 与 x 同单位 */ float H=A; float h=0.;
  h=max(h,.12+.16*lei(vec2(x.x*32.,p.y*32.))*ss(H*.45,H*.6,p.y));
  /* 山：正中三峰，两格之间一座矮的 */
  float c=fract(x.x)-.5, ax=abs(c); float pk=max(H*.90-ax*1.55-.012*abs(sin(ax*70.)),max(H*.66-abs(ax-.085)*1.9,H*.46-abs(ax-.165)*1.9)); float bx=.5-ax; pk=max(pk,H*.56-bx*1.5); float dm=pk-p.y; float mm=ss(0.,.005,dm); float st=abs(fract(dm*26.)-.5); h=mix(h*ss(.0,.012,-dm),.52+.30*ss(.12,.30,st)-.12*ss(.03,.18,dm),mm);
  /* 浪头：卷起来的水花 */
  { float d=9.,g=0.; vec2 u=vec2(abs(ax-.27),p.y-H*.50); juan(u,vec3(.034,.0,.040),1.,d,g); juan(u,vec3(.092,-.018,.030),1.,d,g); juan(u,vec3(.0,.040,.026),1.,d,g); float m=1.-ss(-.005,.002,d); h=mix(h*ss(.0,.012,d),.60+.32*sqrt(clamp(-d/.04,0.,1.))-.36*g,m); }
  /* 三层叠浪 */
  for(int i=0;i<4;i++){ float k=float(3-i); float w=.125; vec2 u=vec2(fract(x.x/w+.5*mod(k,2.))-.5,0.)*w; u.y=p.y-(k*.034-.022); float r=length(u*vec2(1.,1.15)); float m=1.-ss(.064,.067,r); float rg=abs(fract(r/.0168+.12)-.5); h=mix(h*(ss(.066,.074,r)*.4+.6),.45+.10*(3.-k)*.5+.34*ss(.12,.32,rg),m); }
  h=max(h,bead(p.y-H,.020)*1.2); h=max(h,bead(p.y,.014)*1.2); return h; }
float hh(vec2 x){ return uK.x<.5?body(x):foot(x); }
void main(){ vec2 e=vec2(.0011,0.), sy=vec2(1.,uK.y); float h=hh(q); float A=.0125; vec2 g=vec2(hh(q+e.xy)-hh(q-e.xy),(hh(q+e.yx/uK.y)-hh(q-e.yx/uK.y)))*A/(2.*e.x);
  float av=0.; for(int i=0;i<16;i++){ float a=float(i)*2.4, r=.004+.018*sqrt(float(i)/16.); av+=hh(q+vec2(cos(a),sin(a)/uK.y)*r); } av/=16.; gl_FragColor=vec4(clamp(g/3.+.5,0.,1.),clamp(h/1.4,0.,1.),clamp((h-av)*.9+.5,0.,1.)); }`;

const TEX = {};
/** 烘好的浮雕图：RG 坡度，B 高，A 凹凸（.5 平，低凹高凸）。which 0 柱身 1 柱脚 */
export function zhuTex(r, which = 0) {
  if (TEX[which]) return TEX[which]; const s = Q.name === 'high' || Q.name === 'mid' ? 2048 : 1024, H = which ? s >> 2 : s;
  const rt = new THREE.WebGLRenderTarget(s, H, { type: THREE.UnsignedByteType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, anisotropy: 8, wrapS: THREE.RepeatWrapping, wrapT: which ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping });
  const go = () => later(function* () {
    const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { uK: { value: new THREE.Vector2(which, which ? FOOT / CELL : 1) } }, vertexShader: 'varying vec2 q; void main(){ q=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: BAKE });
    const g = new THREE.PlaneGeometry(2, 2), sc = new THREE.Scene(), k = new THREE.Mesh(g, m); k.frustumCulled = false; sc.add(k); if (jobs.lazy) { r.compile(sc, new THREE.Camera()); const p = r.properties.get(m).currentProgram, t0 = performance.now(); while (jobs.lazy && p && !p.isReady() && performance.now() - t0 < 30000) yield; }
    // 切成横条画，一条一让；最后一条才生成多级缩小
    const n = 8, cam = new THREE.Camera(); rt.scissorTest = true; for (let i = 0; i < n; i++) { const old = r.getRenderTarget(); rt.scissor.set(0, (i * H) / n, s, H / n); rt.texture.generateMipmaps = i === n - 1; const ac = r.autoClear; r.autoClear = false; r.setRenderTarget(rt); r.render(sc, cam); r.setRenderTarget(old); r.autoClear = ac; if (i < n - 1) yield; }
    rt.scissorTest = false; rt.texture.generateMipmaps = true; m.dispose(); g.dispose();
  });
  rt.texture.userData.rt = rt; rt.texture.userData.redo = go; rt.texture.userData.seq = ++SEQ.n; go(); return (TEX[which] = rt.texture);
}

/**
 * 着色器片段：要有 uniform sampler2D uZhu（柱身图）。
 *   vec4 zhu(sampler2D t, vec3 o, float v)     o 指向柱面的方向（只看 xz），v＝离纹样起点的高 / 半径 → xy 坡度（切向、轴向），z 高 0..1，w 凹凸 -1..1
 *   vec3 zhuG(vec4 z, vec3 o, float R, float H, float ks)   换成 s.g：R 柱半径（米），H 局部 y 一个单位是多少米，ks 见 zhuKs
 *   void zhuCol(vec4 z, float gild, out vec3 col, out float rough)   暗金底：凹处发黑，凸处磨亮；gild 0 老铜 → 1 通体鎏金
 */
export const ZHU_GLSL = /* glsl */`
vec4 zhuAt(sampler2D t, vec3 o, float v, vec2 sc){ vec2 d=o.xz; float r2=max(dot(d,d),1e-8); vec3 ox=dFdx(o), oy=dFdy(o); vec2 da=vec2(d.y*ox.x-d.x*ox.z,d.y*oy.x-d.x*oy.z)/r2/${CELL.toFixed(6)}; vec2 uvz=vec2(atan(d.x,d.y)/${CELL.toFixed(6)},v*sc.x+sc.y); vec4 q=textureGrad(t,uvz,vec2(da.x,dFdx(v)*sc.x),vec2(da.y,dFdy(v)*sc.x)); return vec4((q.xy-.5)*3.,q.z*1.4,(q.w-.5)*2.); }
vec4 zhu(sampler2D t, vec3 o, float v){ return zhuAt(t,o,v,vec2(${(1 / CELL).toFixed(6)},0.)); }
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
