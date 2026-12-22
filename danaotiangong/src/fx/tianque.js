// 天缺：天穹由五色石拼成，石缝是金缮般的泥金线；正中少了一块，露出什么都没有的黑。
// 画在天空最深处（与天空同深度），所以要在布景的天空之后取用。
import * as THREE from 'three';
import { defineFx } from '../engine/registry.js';
import { U } from '../engine/globals.js';
import { NOISE } from '../lib/glsl.js';

/**
 * c.fx('tianque', { dir:[x,y,z] 缺口方向, size: 一块石头的角半径(弧度), open: 0 只缺一块 → 1 大片剥落, seam: 0..1 石缝金线亮度, reach: 金线能看到多远(以石块为单位),
 *                   fill: 补天进度，石块从中心一圈圈嵌上去（单位=石块圈数，默认 99 全部嵌好；此时中心那块也算嵌好）, star: 0..1 嵌好的石头收成一颗星, settle: 嵌稳的石头多快隐进夜空(0 不隐；.1–.3 时新嵌的一圈最艳、老的只剩心里那颗星), crack: 0..1 还没补的地方，中心一带黑釉似的裂纹（补天之前那道缝；fill 给负数＝一块都没嵌）,
 *                   gem: 0..1 五色石本身显形, glow: 缺口边缘的光, heal: 0..1 缺口被光填满, tint: 填补的光色, roll: 旋转, k: 整体不透明度, shape: 剪影贴图(可选), mono: 0..1 缺口变成剪影 })
 */
defineFx('tianque', () => {
  const u = {
    uDir: { value: new THREE.Vector3(0, 1, 0) }, uT: { value: new THREE.Vector3(1, 0, 0) }, uB: { value: new THREE.Vector3(0, 0, 1) }, uSize: { value: 0.1 }, uOpen: { value: 0 }, uSeam: { value: 0.5 }, uReach: { value: 7 }, uGem: { value: 0 }, uGlow: { value: 1 },
    uHeal: { value: 0 }, uTint: { value: new THREE.Color(1, 0.78, 0.4) }, uAll: { value: 1 }, uMono: { value: 0 }, uShape: { value: null }, uFill: { value: 99 }, uStar: { value: 0 }, uCrack: { value: 0 }, uSettle: { value: 0 },
  };
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { ...U, ...u },
    vertexShader: 'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); gl_Position=vec4(p.xy,p.w*.999997,p.w); }',
    fragmentShader: /* glsl */`
varying vec3 d; uniform vec3 uDir,uT,uB,uTint; uniform float uSize,uOpen,uSeam,uReach,uGem,uGlow,uHeal,uAll,uMono,uFill,uStar,uCrack,uSettle,uTime; uniform sampler2D uShape;
${NOISE}
vec2 site(vec2 g){ if(g==vec2(0.)) return vec2(.5); return .5+(h22(g+17.3)-.5)*.82; }
float ord(vec2 id,float far){ return far*(.72+.5*h21(id+3.1)); }
bool gone(vec2 id,float far){ if(uFill<90.) return ord(id,far)>uFill; return id==vec2(0.)||ord(id,far)<uOpen*9.; }
bool goneId(vec2 id){ return gone(id,length(id+site(id)-.5)); }
/* 返回：xy 所在石块编号, z 到石缝的距离, w 石块到中心的距离；eg 只算“完好/剥落”交界处的距离 */
vec4 stones(vec2 x, out vec2 toSite, out float eg){ vec2 n=floor(x), f=fract(x); vec2 mg=vec2(0.), mr=vec2(0.); float md=9.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ vec2 g=vec2(i,j); vec2 r=g+site(n+g)-f; float q=dot(r,r); if(q<md){ md=q; mr=r; mg=g; } }
  float e=9.; eg=9.; bool me=goneId(n+mg); for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){ vec2 g=mg+vec2(i,j); vec2 r=g+site(n+g)-f; if(dot(mr-r,mr-r)>1e-5){ float k=dot(.5*(mr+r),normalize(r-mr)); e=min(e,k); if(goneId(n+g)!=me) eg=min(eg,k); } }
  toSite=mr; vec2 id=n+mg; return vec4(id,e,length(id+site(id)-.5)); }
float vein_(vec2 q,float id){ return fbm2(q*3.+id*20.); }
vec3 wu(float k){ k*=5.; return k<1.?vec3(.10,.36,.62):k<2.?vec3(.16,.52,.38):k<3.?vec3(.78,.20,.10):k<4.?vec3(.86,.60,.20):vec3(.86,.83,.74); }
/* 五种矿石各有纹理：石青结晶、石绿同心带、朱砂脉、泥金屑、玉髓云 */
vec3 gem(float id,vec2 q,vec2 ts){ float k=floor(id*5.); vec2 p=q*2.2+id*37.; float f=fbm2(p*1.3); float b=.5+.5*sin((f*9.+length(ts)*7.)*3.1416*(.7+.5*id)); vec3 c=wu(id);
  if(k<1.) return mix(c*.45,c*1.25+vec3(.02,.08,.14),pow(vnoise2(p*7.),2.))+vec3(.35,.6,.9)*pow(vnoise2(p*23.),14.)*1.6;
  if(k<2.) return mix(vec3(.02,.17,.13),vec3(.30,.66,.46),b*b*.8+f*.2);
  if(k<3.) return mix(vec3(.30,.03,.02),c*1.15,smoothstep(.25,.75,f))+vec3(.9,.45,.2)*pow(1.-abs(fbm2(p*2.1)*2.-1.),12.)*.5;
  if(k<4.) return mix(vec3(.32,.16,.04),c*1.1,f)+vec3(1.,.75,.3)*pow(vnoise2(p*17.),9.)*1.8;
  return mix(vec3(.42,.40,.36),vec3(.95,.92,.82),smoothstep(.2,.8,f))*(.8+.2*b); }
void main(){
  vec3 n=normalize(d); float z=dot(n,uDir); if(z<.12) discard;
  vec2 q=vec2(dot(n,uT),dot(n,uB))/z/uSize; vec2 w=q+(vec2(vnoise2(q*1.7+5.),vnoise2(q*1.7+31.))-.5)*.42;
  vec2 ts; float eg; vec4 s=stones(w*.62+.5,ts,eg); float far=s.w, e=s.z; bool g=gone(s.xy,far);
  float R=length(q); float vis=exp(-pow(R/max(uReach,.1),2.));
  /* 石板有厚度：朝缺口中心错开一点再查一次，看见断面 */
  vec2 w2=w*.62+.5-normalize(q+1e-4)*.045; vec2 t2; float eg2; vec4 s2=stones(w2,t2,eg2); bool g2=gone(s2.xy,s2.w);
  float aw=fwidth(w.x)*.62+1e-4;
  vec3 col=vec3(0.); float a=0.;
  float br=.55+.45*vnoise2(q*2.3+uTime*.05); float line=(1.-smoothstep(.009,.016+aw,e))*br*(.6+.8*exp(-max(R-1.,0.)*.25));
  float halo=exp(-e*26.);
  vec3 gold=vec3(1.,.66,.24);
  if(!g){
    float id=h21(s.xy+9.7); vec3 c=gem(id,q,ts); vec3 nn=normalize(vec3(h22(s.xy)-.5,1.1)); float fac=.5+1.1*pow(max(dot(nn,normalize(vec3(ts*1.2+vec2(.3,.5),1.))),0.),7.);
    float ga=uGem*exp(-R*R/(uReach*uReach*.6))*(uSettle>0.?.10+.90*exp(-max(uFill-ord(s.xy,far)-.6,0.)*uSettle):1.); col=c*c*fac*smoothstep(-.02,.13,e)*ga*.95; a=ga*.93;
    if(uFill<90.){ float age=uFill-ord(s.xy,far); float fl=exp(-age*2.2), hot=exp(-age*7.); vec3 w0=c*c; col+=(w0*2.6+vec3(1.,.78,.45)*.5)*fl*(.5+.7*vein_(q,id))*smoothstep(-.02,.1,e)+vec3(1.,.93,.8)*hot*7.*exp(-dot(ts,ts)*5.); a=max(a,clamp(fl*1.5,0.,1.)); vis=max(vis,fl); line*=.35+3.*fl; }
    if(uStar>.001){ float r2=dot(ts,ts); float tw=.7+.3*sin(uTime*(1.5+3.*id)+id*40.); float on=uFill<90.?smoothstep(.25,.9,uFill-ord(s.xy,far)):1.; col+=mix(vec3(1.),normalize(c+.25)*1.5,.55)*(exp(-r2*2600.)*9.+exp(-r2*260.)*.35)*tw*uStar*on*(.35+.9*h21(s.xy+51.)); }
    col+=gold*(line*2.6+halo*.34)*uSeam*vis; a=max(a,line*uSeam*vis*.8);
  }
  /* 缺口：绝对的黑，边缘一圈断面反光 */
  float hole=g?1.:0.; float rim=g?exp(-eg*34.):0.; float edge=(g&&!g2)?1.:0.;
  float mk=0.; if(uMono>.001){ vec2 su=q*.5*vec2(.8,.8)+.5; float sd=texture2D(uShape,clamp(su,0.,1.)).r; float in0=smoothstep(.5-.02,.5+.02,sd); hole=mix(hole,in0,uMono); rim=mix(rim,in0*exp(-(sd-.5)*22.),uMono); edge*=1.-uMono; }
  if(hole>.001){ vec3 h=vec3(.0012,.0016,.003); h+=gold*rim*.55*uGlow+vec3(.35,.6,1.)*rim*rim*.35*uGlow; h+=gold*(line*1.3+halo*.10)*uCrack*exp(-R*R*.45)*(1.-uMono); h+=gold*edge*(.35+.5*vnoise2(q*24.))*uGlow; float fl=smoothstep(.55,.95,fbm2(q*3.+vec2(0.,uTime*.12))); h+=uTint*uHeal*(1.6+3.*fl+rim*3.); col=mix(col,h,hole); a=mix(a,1.,hole); }
  float out1=g?0.:exp(-max(R-1.,0.)*1.5)*(.10+.08*sin(uTime*.7)); col+=vec3(.42,.58,1.)*out1*uGlow*.35*(1.-uMono);
  gl_FragColor=vec4(col*uAll,a*uAll);
}`,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), m); dome.frustumCulled = false; dome.renderOrder = -990;
  const root = new THREE.Group(); root.add(dome); const black = new THREE.DataTexture(new Uint8Array([0]), 1, 1, THREE.RedFormat); black.needsUpdate = true; u.uShape.value = black;
  return {
    root, u,
    set({ dir = [0, 0.8, -1], size = 0.09, open = 0, seam = 0.6, reach = 6, gem = 0, glow = 1, heal = 0, tint, roll = 0, k = 1, mono = 0, shape, fill = 99, star = 0, crack = 0, settle = 0 } = {}) {
      const D = u.uDir.value.set(...(dir.isVector3 ? dir.toArray() : dir)).normalize(), up = Math.abs(D.y) > 0.97 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0);
      const T = new THREE.Vector3().crossVectors(D, up).normalize(), B = new THREE.Vector3().crossVectors(T, D); T.applyAxisAngle(D, roll); B.applyAxisAngle(D, roll); u.uT.value.copy(T); u.uB.value.copy(B);
      u.uSize.value = size; u.uOpen.value = open; u.uSeam.value = seam; u.uReach.value = reach; u.uGem.value = gem; u.uGlow.value = glow; u.uHeal.value = heal; u.uAll.value = k; u.uMono.value = mono; u.uFill.value = fill; u.uStar.value = star; u.uCrack.value = crack; u.uSettle.value = settle; if (tint) u.uTint.value.set(...(Array.isArray(tint) ? tint : [tint])); if (shape) u.uShape.value = shape;
    },
  };
});
