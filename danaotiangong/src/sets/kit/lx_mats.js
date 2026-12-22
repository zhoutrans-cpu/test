// 凌霄殿专用材质：象牙殿身（墙、灯屏、天花、藻井、窗券，含裂纹与破洞）、御座白玉。其余沿用营造库，只换颜色。
import * as THREE from 'three';
import { mat } from '../../engine/mat.js';
import { palette, tint } from './arch.js';

/** 殿的尺寸（米）。原点 = 御座正前方那块地砖的中心；御座在 -z，圆窗在更深处，殿门在 +z */
export const D = {
  zt: -8, ht: 1.94,                 // 御座：玉帝根节点 (0, ht, zt)
  zw: -22, wr: 8.1, wy: 8.9,        // 圆窗：平面、半径、圆心高
  cx: 8.8, cd: 1.5,                 // 金柱列：离中线、柱径
  wx: 14.5, zf: 26, hc: 19.5,       // 外墙、殿门、天花高
  dz: -5.5, dr: 7.0, dh: 7.5,         // 藻井穹顶：圆心 z、半径、升起
  tile: 1.24,                       // 会飞的那块地砖边长
};
const V = (v) => ({ value: v });
/** 全殿共享的状态，改 .value 即生效 */
export const LX = {
  uCrk: V(0),                                        // 裂纹铺开的半径（米）
  uHole: V(0),                                       // 破洞半径（米）
  uHoleC: V(new THREE.Vector2(0, D.dz)),
  uNight: V(0),                                      // 0 白昼般的殿 → 1 全黑，从殿门一层层黑到御座
  uGlow: V(1),                                       // 灯屏总亮度
  uAisle: V(0.78),                                   // 侧廊里漫出来的光
  uSeat: V(1),                                       // 座下那盏灯
  uLant: V(0),                                       // 外檐：殿里透出来的光（7-1 像一只灯笼）
  uHeart: V(new THREE.Vector4(0, D.ht + 0.12, D.zt - 0.1, 1)), // 座灯位置
};

/** 破洞与裂纹：把墙面“摊平”到天花平面上，裂纹才能从穹顶一路爬下墙来 */
const BREAK = /* glsl */`
uniform float uCrk,uHole; uniform vec2 uHoleC;
vec2 flat2(vec3 w, vec3 n){ vec2 q=w.xz; float d=max(${D.hc.toFixed(1)}-w.y,0.)*step(abs(n.y),.5); vec2 o=abs(n.x)>abs(n.z)?vec2(sign(w.x),0.):vec2(0.,sign(w.z)); return q+o*d; }
/* 最近的碎块：xy 块心，z 到块边的距离，w 随机数 */
vec4 shard(vec2 p){ vec2 b=floor(p), f=p-b; float d1=9.,d2=9.; vec2 c1=vec2(0.); float id=0.; for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ vec2 g=vec2(float(i),float(j)); vec2 o=h22(b+g)*.84+.08; float d=length(g+o-f); if(d<d1){ d2=d1; d1=d; c1=b+g+o; id=h21(b+g+3.1); } else if(d<d2) d2=d; } return vec4(c1,d2-d1,id); }
/* 返回 x 裂口 y 裂口边的亮；洞里直接丢弃 */
vec2 broken(vec3 wp, vec3 n){ vec2 q=flat2(wp,n)-uHoleC; vec2 q2=q+(vec2(vnoise2(q*.9),vnoise2(q*.9+17.))-.5)*1.1; vec4 c=shard(q2*.62); float cr=length(c.xy/.62);
  if(uHole>0.&&cr<uHole*(.74+.42*c.w)) discard;
  float r=length(q), a=atan(q2.y,q2.x+1e-5)/6.2831853; float k=0.;
  float n1=9.; float s=a*n1+(vnoise2(vec2(r*.42,3.))-.5)*1.5; float id=floor(s); float len=uCrk*(.55+.6*h11(mod(id,n1)+2.)); float dm=abs(fract(s)-.5)*6.2831853*r/n1; k=max(k,(1.-smoothstep(.0,.05+.16*(1.-min(r/30.,1.)),dm))*step(r,len));
  float s2=a*23.+(vnoise2(vec2(r*.8,9.))-.5)*2.6; float id2=floor(s2); float d3=abs(fract(s2)-.5)*6.2831853*r/23.; k=max(k,(1.-smoothstep(0.,.07,d3))*step(r,len*.8)*step(.45,h11(mod(id2,23.)+7.))*step(uHole,r)*.85);
  float near=1.-smoothstep(uHole+1.,uHole+9.,r); k=max(k,(1.-smoothstep(.02,.07,c.z))*step(r,uCrk)*step(.12,near+c.w*.35));
  return vec2(k*step(.01,uCrk),exp(-max(cr-uHole,0.)*1.1)*step(.01,uHole)); }
`;

// 纹样编号 bk.y：0 素面 1 墙心（线脚+云地） 2 灯屏（菱花透光） 3 平棊天花 4 藻井莲瓣 5 连珠饰带 6 圆窗券 7 外檐瓦
const IVORY = /* glsl */`
  s.rim=0.; float m=bk.y; vec2 hs=max(bk.zw,vec2(.001)); vec3 base=s.col; float gW=length(fwidth(wp)); vec2 cU=max(fwidth(uv),vec2(1e-5));
  float cl=vnoise(wp*.7)*.6+vnoise(wp*2.1+5.)*.4; s.col*=.90+.16*cl; s.rough=.42+.2*cl; float g=0.; float em=0.; float dk=1.;
  if(m>.5&&m<1.5){ float d=min(hs.x-abs(uv.x),hs.y-abs(uv.y)); float a=gW; g=1.-smoothstep(.035+a*.5,.05+a,abs(d-.34)); g=max(g,(1.-smoothstep(.014+a*.4,.022+a,abs(d-.52)))*.9); float inn=smoothstep(.52,.60,d); float k=1.-smoothstep(.25,.8,gW*1.1); float y=yunwen(uv*vec2(.52,.52)); s.h=(-.05*smoothstep(.30,.36,d)*(1.-inn*.4)+y*.03*inn)*k; s.col*=1.-.10*inn*(1.-y*.8)*k; }
  else if(m<2.5&&m>1.5){ float d=min(hs.x-abs(uv.x),hs.y-abs(uv.y)); vec2 z=uv/.92; float l1=abs(fract(z.x)-.5), l2=abs(fract(z.x*.5+z.y*.866)-.5), l3=abs(fract(z.x*.5-z.y*.866)-.5); float e=min(min(.5-l1,.5-l2),.5-l3); float k=1.-smoothstep(.15,.5,gW/.92*2.); float lat=mix(.34,1.-smoothstep(.055,.10,e),k); float fr=1.-smoothstep(.16,.18,d); g=(1.-smoothstep(.02+gW*.4,.035+gW,abs(d-.17))); lat=max(lat,fr); em=(1.-lat)*(.62+.38*vnoise(vec3(uv*.22,1.)))*smoothstep(-1.15,.1,uv.y/hs.y+.15); s.col*=mix(1.02,.9,lat); s.h=lat*.05*k; }
  else if(m>2.5&&m<3.5){ vec2 z=uv/2.9; vec2 id2=floor(z); vec2 f=abs(fract(z)-.5); float d=.5-max(f.x,f.y); float k=1.-smoothstep(.12,.45,gW); s.h=smoothstep(.075,.12,d)*-.22*k; g=(1.-smoothstep(.010+gW*.1,.020+gW*.3,abs(d-.125)))*.95; vec2 q=(fract(z)-.5)*2.; float r=length(q), a=atan(q.y,q.x+1e-5); float pet=.44+.10*abs(cos(a*4.)); float pt=1.-smoothstep(pet-.02,pet+.02,r); g=max(g,(1.-smoothstep(.012,.03+gW*.3,abs(r-pet)))*k*.8); g=max(g,(1.-smoothstep(.10,.13,r))*k); s.h+=pt*.06*k*(1.-r); s.col*=mix(.94,mix(1.04,.84,smoothstep(.09,.14,d)*(1.-pt*.7)),k); dk=.94; }
  else if(m>3.5&&m<4.5){ float R=length(wp.xz-vec2(0.,${D.dz.toFixed(1)}))/${D.dr.toFixed(1)}; float a=atan(wp.x,wp.z-(${D.dz.toFixed(1)}))/6.2831853; float lv=R*5.; float row=floor(lv); float n=24.; float x=abs(fract(a*n+.5*mod(row,2.))-.5)*2.; float y=fract(lv); float w=sqrt(max(0.,1.-y*y)); float d=(w-x)*.5; float k=1.-smoothstep(.1,.5,gW); s.h=smoothstep(0.,.25,d)*.16*k; g=(1.-smoothstep(.02,.05+gW*.2,abs(d-.03)))*k; g=max(g,1.-smoothstep(.10,.13,abs(R-.08))*1.); s.col*=mix(.92,.80+.24*smoothstep(-.1,.5,d),k); }
  else if(m>4.5&&m<5.5){ float H=hs.y; vec2 z=vec2(uv.x/H,uv.y/H); float k=1.-smoothstep(.1,.5,gW/H*.8); vec2 q=vec2(fract(z.x*.5)*2.-1.,z.y); float r=length(q*vec2(1.,1.1)); g=(1.-smoothstep(.05,.09+gW/H*.6,abs(abs(z.y)-.88)))*.9; float bd=1.-smoothstep(.5,.56,r); s.h=(bd*.35+smoothstep(.62,.68,r)*.2)*H*.35*k; g=max(g,(1.-smoothstep(.03,.07,abs(r-.62)))*k*.8); s.col*=mix(.93,.78+.24*bd,k); }
  else if(m>5.5&&m<6.5){ float H=hs.y; float y=uv.y/H; float k=1.-smoothstep(.06,.3,gW); float hw=huiwen(vec2(uv.x/H*1.6,y*1.6+.3)); float bnd=step(abs(y),.5); g=max((1.-smoothstep(.03,.05+gW/H*.5,abs(abs(y)-.62))),(1.-smoothstep(.03,.05+gW/H*.5,abs(abs(y)-.92)))); g=max(g,hw*bnd*k*.75); g=max(g,(1.-k)*bnd*.28); s.h=(hw*bnd*.05+smoothstep(.62,.5,abs(y))*-.06)*k; }
  else if(m>7.5){ float a=fbm3(wp*vec3(.55,.32,.55)); float b=vnoise(wp*vec3(1.3,.55,1.3)+a*4.); float ve=(1.-smoothstep(0.,.07,abs(b-.5)))*smoothstep(.35,.65,a); s.col=mix(base*.95,base*1.07,a); s.col=mix(s.col,base*vec3(.86,.76,.60),ve*.55); s.rough=.20+.12*a; float k=1.-smoothstep(.08,.35,gW); float rl=smoothstep(4.6,3.0,p.y)+smoothstep(11.4,12.6,p.y); float y=yunwen(vec2(uv.x*7.,p.y*1.45))*rl*k; s.h=y*.018; }
  else if(m>6.5){ float k=1.-smoothstep(.2,.7,gW*1.6); float x=abs(fract(uv.x*1.1)-.5)*2.; s.col*=mix(.8,.55+.5*smoothstep(1.,.2,x),k); s.h=(1.-x*x)*.12*k; s.rough=.34; }
  float nk=1.-smoothstep(0.,.22,uNight*2.3-(.16+(${D.zf.toFixed(1)}-wp.z)/${(D.zf - D.zw).toFixed(1)}*1.05)); /* 从殿门往御座，一层层黑下来 */
  if(bk.x>1.5){ s.ao=1.; em*=uLant*2.3; } if(bk.x<1.5&&uLant>.01) s.emit+=base*vec3(1.,.84,.58)*uLant*.75*smoothstep(${(D.hc - 1).toFixed(1)},${(D.hc + 4).toFixed(1)},wp.y)*(1.-smoothstep(9.,16.,length(wp.xz-uHoleC))); /* bk.x=2 标记外檐；破顶里透出来的暖光 */ if(bk.x<1.5) em*=nk;
  if(uCrk>.01&&wp.y>${(D.hc - 14).toFixed(1)}){ vec2 b=broken(wp,n); if(bk.x>1.5) b.x*=1.-smoothstep(8.6,9.2,length(wp.xz-uHoleC)); s.col*=1.-.93*b.x; g*=1.-b.x; em*=1.-b.x; s.h-=b.x*.10; s.emit+=vec3(.42,.56,.9)*b.y*.12*(1.-b.x); }
  s.rough=max(s.rough,.72*uNight); s.h*=1.-.75*uNight;
  s.col=mix(s.col,vec3(.66,.43,.15),g); s.metal=g*.92; s.rough=mix(s.rough,.30,g);
  if(bk.x<1.5){ float ais=smoothstep(9.8,13.2,abs(wp.x)); s.emit+=base*vec3(1.,.97,.91)*ais*uAisle*uGlow*nk*(1.-g); if(m>7.5){ float nv=clamp(dot(n,normalize(cameraPosition-wp)),0.,1.); s.col*=.80+.26*(1.-nv); s.emit+=base*pow(1.-nv,3.)*.22*uGlow*nk; } }
  s.emit+=base*(bk.x>1.5?vec3(1.,.84,.60):vec3(1.,.965,.89))*em*uGlow; s.col*=dk; s.ao*=1.;
`;
// 御座白玉：灯垫在底下，离灯越近越透亮，厚处发暗，雕纹处更薄更亮
const SEAT = /* glsl */`
  float m=bk.y; vec3 L=wp-uHeart.xyz; float d=length(L*vec3(.72,.82,1.)); float nv=clamp(dot(n,normalize(cameraPosition-wp)),0.,1.);
  float v=fbm3(wp*2.3); float ve=1.-smoothstep(0.,.12,abs(vnoise(wp*3.1+v*3.)-.5)); s.col*=(.86+.2*v)*mix(1.,.60,smoothstep(.2,2.6,wp.y-uHeart.y)); s.rough=.22+.15*v; float rel=0.; float ok=1.-smoothstep(1.5,2.4,length(fwidth(uv))/max(length(fwidth(wp)),1e-5)); /* 倒角把两个面的贴图坐标硬接在一起，纹样会挤成一条条碎线：那里不刻 */
  if(m>.5&&m<1.5){ float k=ok*(1.-smoothstep(.03,.12,length(fwidth(uv)))); rel=yunwen(uv*1.9)*k; s.h=rel*.018; }
  else if(m>1.5&&m<2.5){ float a=atan(uv.x,uv.y+.001); float r=length(uv); float k=ok*(1.-smoothstep(.02,.1,length(fwidth(uv)))); float ry=abs(fract(a*7.)-.5)*2.; rel=smoothstep(.35,.6,ry)*smoothstep(.55,.75,r)*k; float q=yunwen(uv*2.3)*k*smoothstep(1.,.7,r); rel=max(rel,q); s.h=rel*.014; }
  float th=exp(-d*d*1.5)*1.7+exp(-d*.95)*.72; vec3 c=mix(vec3(1.,.90,.70),vec3(1.,.97,.90),exp(-d*1.1));
  s.emit+=c*th*uSeat*(.62+.38*nv)*(.70+.55*rel)*(1.-.30*ve)*bk.x; s.sss=vec3(.30,.30,.25);
`;
const C = (h) => new THREE.Color(h);
let lib = null;
export function lxMats() {
  if (lib) return lib; const m = palette('heaven'), u = {}; for (const k of ['uCrk', 'uHole', 'uHoleC', 'uNight', 'uGlow', 'uLant', 'uAisle']) u[k] = LX[k];
  const ivory = (color, side = THREE.FrontSide) => mat({ color, bake: true, roughness: 0.5, side, uniforms: u, decl: 'uniform float uNight,uGlow,uLant,uAisle;' + BREAK, surf: IVORY });
  lib = {
    ...m, ivory: ivory(0xf3ede1), ivoryDeep: ivory(0xeae0cf), roofGold: ivory(0xe2d4b4, THREE.DoubleSide),
    jade: tint(m.jade, 0xe4ded0, { uVein: 0.42, uGlow: 0 }), step: tint(m.jade, 0xe9e3d6, { uVein: 0.6, uGlow: 0 }),
    gold: tint(m.gold, 0xe3bd72, {}), floor: tint(m.jadeFloor, 0xc9c1b2, { uInlay: C(0xb8a271), uTile: 1.9, uRough: 0.16, uBlur: 0.22, uMirA: 1 }),
    seat: mat({ color: 0xe9e4d6, bake: true, roughness: 0.25, sss: 0x6a6a58, uniforms: { uSeat: LX.uSeat, uHeart: LX.uHeart }, decl: 'uniform float uSeat; uniform vec4 uHeart;', surf: SEAT }),
  };
  for (const k of ['ivory', 'ivoryDeep']) lib[k].userData.noCast = true;
  return lib;
}
