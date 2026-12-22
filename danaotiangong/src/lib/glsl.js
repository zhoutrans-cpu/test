// GLSL 片段库。凡是自写着色器都从这里取噪声与图案，保证全片质感一致。

// 头一行的宏：规范没说底数为负时 pow 得几，不少显卡（苹果、手机）算成 NaN，一格 NaN 就是一块黑。统一按绝对值算，全片的着色器都从这里带上它，画高斯的 pow(差, 2.) 就到哪儿都对。
export const HASH = /* glsl */`
#define pow(a,b) pow(abs(a),b)
float h11(float p){ p=fract(p*.1031); p*=p+33.33; p*=p+p; return fract(p); }
float h21(vec2 p){ vec3 p3=fract(vec3(p.xyx)*.1031); p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
float h31(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
vec2 h22(vec2 p){ vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); p3+=dot(p3,p3.yzx+33.33); return fract((p3.xx+p3.yz)*p3.zy); }
vec3 h33(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.xxy+p.yxx)*p.zyx); }
`;

export const NOISE = HASH + /* glsl */`
float vnoise(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float vnoise2(vec2 x){ vec2 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
const mat3 M3 = mat3(0.,.8,.6,-.8,.36,-.48,-.6,-.48,.64);
float fbm3(vec3 p){ float s=0.,a=.5; for(int i=0;i<3;i++){ s+=a*vnoise(p); p=M3*p*2.03+1.7; a*=.5; } return s/.875; }
float fbm(vec3 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*vnoise(p); p=M3*p*2.03+1.7; a*=.5; } return s/.96875; }
float fbm2(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*vnoise2(p); p=mat2(.8,.6,-.6,.8)*p*2.03+1.7; a*=.5; } return s/.9375; }
float ridged(vec3 p){ float s=0.,a=.5,pr=1.; for(int i=0;i<5;i++){ float r=1.-abs(vnoise(p)*2.-1.); r*=r; s+=a*r*pr; pr=r; p=M3*p*2.1+5.2; a*=.5; } return s/.96875; }
/* x: 到最近点距离  y: 次近  z: 单元随机数 */
vec3 worley(vec3 p){ vec3 b=floor(p), f=fract(p); float d1=9.,d2=9.,id=0.;
  for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ vec3 g=vec3(i,j,k); vec3 o=h33(b+g); vec3 r=g+o-f; float d=dot(r,r); if(d<d1){ d2=d1; d1=d; id=o.x; } else if(d<d2) d2=d; }
  return vec3(sqrt(d1),sqrt(d2),id); }
vec3 worley2(vec2 p){ vec2 b=floor(p), f=fract(p); float d1=9.,d2=9.,id=0.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ vec2 g=vec2(i,j); vec2 o=h22(b+g); vec2 r=g+o-f; float d=dot(r,r); if(d<d1){ d2=d1; d1=d; id=o.x; } else if(d<d2) d2=d; }
  return vec3(sqrt(d1),sqrt(d2),id); }
`;

/** 传统纹样：都返回 0..1 的“线条/高度”，在二维坐标上无缝重复。 */
export const PATTERN = /* glsl */`
float aaline(float d, float w){ float a=fwidth(d); return 1.-smoothstep(w-a,w+a,abs(d)); }
/* 回纹：单位格内的方形螺线 */
float huiwen(vec2 p){ vec2 c=floor(p); vec2 q=fract(p)-.5; if(mod(c.x+c.y,2.)>.5) q.x=-q.x; float r=max(abs(q.x),abs(q.y)); float k=r*8.; float a=step(q.y,q.x)*step(-q.x,q.y); float s=abs(fract(k-a*.5)-.5); return smoothstep(.18,.28,s)*step(r,.46); }
/* 祥云卷：交错排列的涡线 */
float yunwen(vec2 p){ p.x+=.5*mod(floor(p.y),2.); vec2 q=fract(p)-vec2(.5,.42); float r=length(q*vec2(1.,1.25)); float a=atan(q.y,q.x); float s=abs(fract(r*5.2-a/6.2831853)-.5); float body=smoothstep(.12,.2,s); return body*(1.-smoothstep(.34,.46,r)); }
/* 鳞甲：返回 x 高度 y 边缘 z 片号 */
vec3 lin(vec2 p){ float row=floor(p.y); vec3 o=vec3(0.); for(int i=1;i>=0;i--){ float r=row+float(i); vec2 c=vec2(p.x+.5*mod(r,2.),p.y-r); float id=floor(c.x); vec2 q=vec2(fract(c.x)-.5,c.y); float d=length(vec2(q.x*1.02,q.y-.35*0.))-.0; float s=length(vec2(q.x,(q.y-.15)*.9)); float inside=step(s,.62)*step(q.y,1.); if(inside>0.){ o=vec3(clamp(1.-s*1.35,0.,1.)+.25*q.y,smoothstep(.5,.62,s),h21(vec2(id,r))); break; } } return o; }
/* 锁子甲：相扣的圆环 */
float suozi(vec2 p){ float m=0.; for(int i=0;i<2;i++){ vec2 q=p+vec2(.5,.5)*float(i); vec2 g=fract(q)-.5; float d=abs(length(g)-.36); m=max(m,1.-smoothstep(.05,.13,d)); } return m; }
`;

/** 顶点里拿世界坐标（兼容实例化） */
export const VS_WORLD = /* glsl */`
vec4 toWorld(vec3 p){ vec4 w=vec4(p,1.);
#ifdef USE_INSTANCING
  w=instanceMatrix*w;
#endif
  return modelMatrix*w; }
vec3 toWorldN(vec3 n){
#ifdef USE_INSTANCING
  n=mat3(instanceMatrix)*n;
#endif
  return normalize(mat3(modelMatrix)*n); }
`;

/** 大气：指数雾 + 高度雾 + 朝太阳方向的暖色内散射。所有材质统一使用。 */
export const FOG_PARS = /* glsl */`
uniform vec3 uFogCol; uniform vec3 uFogSun; uniform vec3 uFogDir; uniform vec4 uFogK; /* 密度, 高度衰减, 高度基准, 最大不透明度 */
/* 黑暗像盖子一样扫过（花果山 1-2）：uLid 平面(法线, 位置)，uLidK (强度 0 关, 软边米数, 残余亮度, 交界处的暖边) */
uniform vec4 uLid, uLidK;
vec3 lid(vec3 c, vec3 wp){ if(uLidK.x<=0.) return c; float s=smoothstep(-uLidK.y,uLidK.y,dot(wp,uLid.xyz)-uLid.w); return c*mix(1.,mix(uLidK.z,1.,s),uLidK.x)*(1.+vec3(1.5,.35,-.1)*(4.*s*(1.-s)*uLidK.w*uLidK.x)); }
vec3 applyFog(vec3 c, vec3 wp){ vec3 d=wp-cameraPosition; float L=length(d); vec3 rd=d/max(L,1e-4);
  float hf=1.; if(uFogK.y>1e-5){ float a=uFogK.y; float y0=(cameraPosition.y-uFogK.z)*a; float dy=rd.y*L*a; float e=exp(-clamp(y0,-6.,40.)); hf=e*(abs(dy)>1e-3?(1.-exp(-clamp(dy,-12.,40.)))/dy:1.); }
  float f=min(1.-exp(-L*uFogK.x*hf),uFogK.w); float s=pow(max(dot(rd,uFogDir),0.),6.); return lid(mix(c,uFogCol+uFogSun*s,f),wp); }
`;
