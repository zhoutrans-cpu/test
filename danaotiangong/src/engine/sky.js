// 天空：渐变 + 烘焙星云 + 星点 + 日/月/行星/星系。
// 布景里：const sky = makeSky(stage, { ...SKIES['天宫夜'], seed: 3 }); root.add(sky.root); 需要时改 sky.u.*.value。
import * as THREE from 'three';
import { U, Q } from './globals.js';
import { NOISE } from '../lib/glsl.js';
import { rng } from '../lib/util.js';
import { later, jobs, cube, SEQ } from './jobs.js';

const C = (c) => (c && c.isColor ? c.clone() : Array.isArray(c) ? new THREE.Color(...c) : new THREE.Color(c));
const N3 = (v) => (v && v.isVector3 ? v.clone() : new THREE.Vector3(...v)).normalize();

// —— 星云 ——————————————————————————————————————————————————————————
// 不是一张贴在球上的噪声：由前到后叠若干张“气幕”，相邻两层大形相关、细节不同，近的暗尘挡住远的亮气，
// 所有气体都由埋在里面的几颗亮核照亮，尘埃朝亮核的一面电离出细亮边。所以有前后、有剪影、有亮核。
const NEB_FS = (layers, oct) => /* glsl */`
varying vec3 d; uniform vec3 c0,c1,c2,c3,c4,c5,sd,bd; uniform vec4 k; uniform float fl,wp,uOut,rimK,fil; uniform vec4 co[4]; uniform vec2 cs[4]; uniform vec4 cir; uniform vec3 cirC,cirS; ${NOISE}
float F(vec3 p,int n){ float s=0.,a=.5,w=0.; for(int i=0;i<${oct};i++){ if(i>=n) break; s+=a*vnoise(p); w+=a; p=M3*p*2.07+1.7; a*=.55; } return s/w; }
float Rg(vec3 p,int n){ float s=0.,a=.5,pr=1.,w=0.; for(int i=0;i<${oct};i++){ if(i>=n) break; float r=1.-abs(vnoise(p)*2.-1.); r*=r; s+=a*r*pr; w+=a; pr=clamp(r*1.6,0.,1.); p=M3*p*2.13+5.2; a*=.6; } return s/w; }
void main(){
  vec3 n=normalize(d); float T=1.; vec3 A=vec3(0.); float Tr=1.;
  vec3 q0=n*k.w+sd; vec3 w0=vec3(F(q0*.7,3),F(q0*.7+11.3,3),F(q0*.7+23.7,3))-.5;
  float b=dot(n,bd)+w0.x*.6; float g=exp(-b*b/(k.x*k.x)); float voids=smoothstep(.36,.58,F(q0*.62+40.+w0,3)); float e=mix(fl,1.,g)*mix(.12,1.,voids);
  float hue=smoothstep(.42,.60,F(q0*.6+5.+w0*.8,3));
  for(int i=0;i<${layers};i++){
    float f=float(i)/${layers - 1}.; vec3 p=n*mix(1.,1.7,f); vec3 q=n*k.w*(1.+f*.42)+sd+float(i)*.21; 
    vec3 w=w0*wp+(vec3(vnoise(q*2.3),vnoise(q*2.3+7.7),vnoise(q*2.3+3.1))-.5)*wp*.22; vec3 q1=q+w;
    float body=F(q1*1.2,${oct}); float gas=smoothstep(.44,.80,body+(e-.55)*.26)*e;
    float st=Rg(q1*1.9+w.zxy*.7,${oct}); float strand=st*st*1.5;
    float I=0.; vec3 H=vec3(1e-4); for(int j=0;j<4;j++){ if(co[j].w<=0.) continue; vec3 v=co[j].xyz-p; float r2=dot(v,v)/(cs[j].x*cs[j].x); float a=co[j].w/(1.+r2*5.+r2*r2*4.); I+=a; H+=normalize(v)*a; }
    vec3 L=normalize(H); vec3 qd=q1*1.35+31.+w.yzx*.35; float near=1.-f; float du=F(qd,${oct}); float du2=F(qd+(L-n*dot(L,n))*.075,${oct - 1});
    float th=mix(.565,.50,near)-(g-.5)*.07; float dust=smoothstep(th,th+.055,du)*k.z*mix(.3,1.,g); float thick=smoothstep(th,th+.2,du);
    float relief=clamp((du-du2)*9.,-1.,1.);
    float x=I*(.5+.9*gas+.5*strand); vec3 col=mix(c1,c2,clamp(hue+(st-.35)*.5,0.,1.)); col=mix(col,c5,smoothstep(.04,.15,w0.y+(st-.35)*.08)); col=mix(col,c3,smoothstep(.22,1.25,x));
    vec3 em=col*gas*(.18+fil*strand*1.5)*(.22+2.9*I);
    float edge=smoothstep(th-.035,th+.012,du)*(1.-smoothstep(th+.012,th+.09,du)); vec3 dc=mix(c4,c3,clamp(I*1.1,0.,.85));
    vec3 lit=dc*(edge*(.12+.88*max(relief,0.))*(.25+1.5*strand)*(.03+I*2.4)*rimK+max(relief,0.)*thick*(.02+I*.55)*rimK*.6);
    float cov=clamp(dust*(.55+.4*thick),0.,.97);
    A+=T*(lit*min(k.z,1.)*mix(.4,1.,g)); T*=1.-cov; Tr*=1.-cov; A+=T*em*k.y*1.15; T*=1.-gas*.28;
  }
  if(uOut>.5){ gl_FragColor=vec4(Tr); return; }
  A+=c0*T; for(int j=0;j<4;j++){ if(co[j].w<=0.) continue; float a=acos(clamp(dot(n,normalize(co[j].xyz)),-1.,1.))/cs[j].x; A+=mix(c3,vec3(1.),.25)*co[j].w*cs[j].y*(1.5*exp(-a*26.)+.30*exp(-a*9.)+.10*exp(-a*3.5))*mix(.12,1.,T); }
  if(cir.x>0.&&n.y>.004){ vec2 u=n.xz/(n.y+.10)*cir.y; vec3 a=vec3(u*mat2(.8,.6,-.6,.8),sd.x); vec3 aw=vec3(F(a*.7,4),F(a*.7+9.,4),0.)-.5; vec3 s1=vec3(a.x*.55+aw.x*2.2,a.y*2.1+aw.y*2.6,sd.y); float c=F(s1,${oct}); float fb=Rg(vec3(s1.x*1.4,s1.y*5.,3.)+aw*2.,${oct}); float m=smoothstep(.47,.80,c+fb*.16)*smoothstep(.33,.6,F(a*.33+4.,3)); float sg=max(dot(n,normalize(cirS)),0.); float fade=smoothstep(.0,.09,n.y)*(1.-smoothstep(.45,.95,n.y)*.6); A+=cirC*m*fade*cir.x*(.35+.5*fb)*(.28+1.1*pow(sg,5.)+2.6*pow(sg,60.)); }
  float dz=h31(vec3(gl_FragCoord.xy,d.x*7.+d.y*3.+d.z))-.5; gl_FragColor=vec4(max(A,0.)*(1.+dz*.02),1.); }`;

/**
 * 把一片星云烘进立方体贴图。c1 主体色, c2 次色, c3 亮核色, c4 尘埃边缘色, c5 点缀色(默认同 c2)；base 底色；band 银河带法线, width 带宽；amount 强度；dust 暗尘；
 * scale 结构尺度(越大越碎)；fill 带外浓度；warp 扭曲；rim 尘埃亮边；fil 丝缕；cores 亮核 [[x,y,z,强度,大小],...] 最多 4 个(方向)，不给就按 seed 沿带子摆三个；coreGlow 亮核本身的光团；
 * cirrus 高空卷云(0 关)，cirCol 颜色，cirSun 太阳方向(朝阳处更亮)，cirScale 疏密
 */
export function bakeNebula(renderer, o = {}, size = Q.cube) { return bake(renderer, o, size).rgb; }
const NEB = {}, BOX = new THREE.BoxGeometry(10, 10, 10);
function bake(renderer, { seed = 1, c1 = 0x2b3f8c, c2 = 0x8c2b5a, c3 = 0xffc890, c4 = 0xb8502a, c5 = null, base = 0x05070f, band = [0.3, 1, 0.2], width = 0.42, amount = 1, dust = 0.8, scale = 1.6, fill = 0.25, warp = 2.2, rim = 0.8, fil = 1, cores = null, coreGlow = 0.5, cirrus = 0, cirCol = 0xffffff, cirSun = [0, 0.2, -1], cirScale = 1 } = {}, size = Q.cube, trans = false) {
  // 三通道 11/11/10 位浮点：高动态且只占半浮点的一半显存；烘焙时加了抖动，看不到色阶
  const ok11 = !!renderer.extensions.get('EXT_color_buffer_float');
  const mk = (s, o2) => new THREE.WebGLCubeRenderTarget(s, { generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, ...o2 });
  const R = rng(seed), soft = Q.name === 'draft' || Q.name === 'low', bd = N3(band);
  const co = Array.from({ length: 4 }, () => new THREE.Vector4()), cs = Array.from({ length: 4 }, () => new THREE.Vector2(1, 0));
  const sd = new THREE.Vector3(R() * 40, R() * 40, R() * 40);
  const list = cores || [0, 1, 2].map((i) => { const v = R.sphere(); v.addScaledVector(bd, -v.dot(bd) * 0.85).normalize(); return [v.x, v.y, v.z, [1, 0.6, 0.4][i], [0.6, 0.42, 0.34][i]]; });
  list.slice(0, 4).forEach((q, i) => { const v = N3(q.slice(0, 3)).multiplyScalar(1.4); co[i].set(v.x, v.y, v.z, q[3] ?? 1); cs[i].set(q[4] ?? 0.5, coreGlow); });
  const val = { c0: { value: C(base) }, c1: { value: C(c1) }, c2: { value: C(c2) }, c3: { value: C(c3) }, c4: { value: C(c4) }, c5: { value: C(c5 ?? c2) }, sd: { value: sd }, bd: { value: bd }, k: { value: new THREE.Vector4(width, amount, dust, scale) }, fl: { value: fill }, wp: { value: warp }, rimK: { value: rim }, fil: { value: fil }, co: { value: co }, cs: { value: cs }, cir: { value: new THREE.Vector4(cirrus, cirScale, 0, 0) }, cirC: { value: C(cirCol) }, cirS: { value: N3(cirSun) }, uOut: { value: 0 } };
  const rt = mk(size, ok11 ? { type: THREE.UnsignedInt101111Type, format: THREE.RGBFormat } : { type: THREE.HalfFloatType }), tr = trans ? mk(Math.max(64, size >> 3), { type: THREE.UnsignedByteType }) : null;
  // 星云的着色程序全片只有一份，参数临画时才装进去；一张立方体贴图切成小块画，免得一口气占住显卡
  const m = (NEB[soft ? 6 : 7] ??= new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: Object.fromEntries(Object.keys(val).map((k) => [k, { value: null }])), vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: NEB_FS(4, soft ? 6 : 7) }));
  const run = (which) => function* () { const s = new THREE.Scene(), b = new THREE.Mesh(BOX, m); s.add(b); if (jobs.lazy) { renderer.compile(s, new THREE.PerspectiveCamera()); const t0 = performance.now(), p = renderer.properties.get(m).currentProgram; while (jobs.lazy && p && !p.isReady() && performance.now() - t0 < 30000) yield; } for (const k in val) m.uniforms[k].value = val[k].value; m.uniforms.uOut.value = which; yield* cube(renderer, s, which ? tr : rt, which ? 1 : Math.ceil(size / 256)); };
  const go = (t, which) => { const f = () => later(run(which)); t.texture.userData.rt = t; t.texture.userData.redo = f; t.texture.userData.seq = ++SEQ.n; f(); }; go(rt, 0); if (tr) go(tr, 1);
  return { rgb: rt.texture, dust: tr?.texture };
}

// —— 天体（月、行星、星系）———————————————————————————————————————————————
// 画在一张始终面向镜头的方片上，球面、光环、光晕在片元里解析求出，所以边缘永远干净，相位随光向变化。
// 两种摆法：dir + size（无穷远，角半径，弧度）或 pos + r（世界坐标与半径，米）。
const BODY_VS = /* glsl */`
uniform vec3 uDirIn; uniform vec4 uC; uniform vec4 uR; uniform vec3 uUp, uAxis; varying vec2 q; varying vec3 vL, vN, vU; varying vec3 vWc;
void main(){ vec3 c=uC.w>.5?uC.xyz-cameraPosition:uC.xyz; vec3 f=normalize(-c); vec3 r=normalize(cross(abs(f.y)>.98?vec3(1.,0.,0.):vec3(0.,1.,0.),f)); vec3 u=cross(f,r); float cs=cos(uR.z),sn=sin(uR.z); vec3 r2=r*cs+u*sn; u=u*cs-r*sn; r=r2;
  mat3 B=mat3(r,u,f); vL=uDirIn*B; vN=uAxis*B; vU=vec3(0.,1.,0.)*B; q=position.xy*uR.y; vec3 w=(r*q.x+u*q.y)*uR.x; vWc=uC.w>.5?uC.xyz+w:cameraPosition+uC.xyz*5000.;
  if(uC.w>.5) gl_Position=projectionMatrix*viewMatrix*vec4(uC.xyz+w,1.); else { vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*(normalize(uC.xyz)+w),1.); gl_Position=vec4(p.xy,p.w*.999997,p.w); } }`;
const BODY_FS = (body) => /* glsl */`varying vec2 q; varying vec3 vL, vN, vU, vWc; uniform vec4 uR; uniform vec3 uCol,uCol2,uHaloCol; uniform float uK,uHalo,uTime,uEarth; ${NOISE}\n${body}`;
const PLANE = new THREE.PlaneGeometry(2, 2);
function body(fs, u, add = false) {
  const base = { uDirIn: { value: new THREE.Vector3(1, 0.3, 0.4).normalize() }, uC: { value: new THREE.Vector4(0, 0.3, -1, 0) }, uR: { value: new THREE.Vector4(0.05, 1.6, 0, 0) }, uAxis: { value: new THREE.Vector3(0, 1, 0) }, uCol: { value: new THREE.Color(1, 1, 1) }, uCol2: { value: new THREE.Color(1, 1, 1) }, uHaloCol: { value: new THREE.Color(1, 1, 1) }, uK: { value: 1 }, uHalo: { value: 0.3 }, uEarth: { value: 0.03 }, uTime: U.uTime, ...u };
  const m = new THREE.Mesh(PLANE, new THREE.ShaderMaterial({ vertexShader: BODY_VS, fragmentShader: BODY_FS(fs), uniforms: base, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: add ? THREE.OneFactor : THREE.OneMinusSrcAlphaFactor }));
  m.frustumCulled = false; m.renderOrder = -900;
  const def = {}; for (const k in base) def[k] = base[k].value?.clone ? base[k].value.clone() : base[k].value;
  /** 参数：dir+size 或 pos+r；light 光来的方向(世界)；axis 自转/光环/盘面法线；roll；int 亮度；halo 光晕；earth 暗面微光；col col2 haloCol */
  m.setBody = (o = {}) => {
    if (o.pos) { const p = o.pos.isVector3 ? o.pos.toArray() : o.pos; base.uC.value.set(...p, 1); base.uR.value.x = o.r ?? 10; } else if (o.dir) { const v = N3(o.dir); base.uC.value.set(v.x, v.y, v.z, 0); base.uR.value.x = Math.tan(o.size ?? 0.05); }
    if (o.light) base.uDirIn.value.copy(N3(o.light)); if (o.axis) base.uAxis.value.copy(N3(o.axis)); if (o.roll !== undefined) base.uR.value.z = o.roll; if (o.ext !== undefined) base.uR.value.y = o.ext;
    if (o.int !== undefined) base.uK.value = o.int; if (o.halo !== undefined) base.uHalo.value = o.halo; if (o.earth !== undefined) base.uEarth.value = o.earth;
    if (o.col !== undefined) base.uCol.value.copy(C(o.col)); if (o.col2 !== undefined) base.uCol2.value.copy(C(o.col2)); if (o.haloCol !== undefined) base.uHaloCol.value.copy(C(o.haloCol));
    return m;
  };
  m.resetBody = () => { for (const k in def) { if (k === 'uTime' || k === 'tM') continue; def[k]?.clone ? base[k].value.copy(def[k]) : (base[k].value = def[k]); } return m; };
  m.u = base; return m;
}

let moonTex = null;
/** 月面只有一面朝着我们，所以烘一张正面的反照率 + 法线，之后任何相位、任何大小都不再算噪声 */
function bakeMoon(renderer) {
  if (moonTex) return moonTex;
  const sz = Q.name === 'draft' ? 768 : 1024, rt = new THREE.WebGLRenderTarget(sz, sz, { type: THREE.UnsignedByteType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, anisotropy: 4 });
  const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: 'varying vec2 q; void main(){ q=position.xy; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `varying vec2 q; ${NOISE}
    float cr(vec3 p,float s,float dens){ p*=s; vec3 b=floor(p),f=fract(p); float h=0.; for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ vec3 g=vec3(i,j,k); vec3 o=h33(b+g+s); if(o.x*1.7-floor(o.x*1.7)>dens) continue; float R=mix(.14,.46,o.y*o.y); float r=length(g+o*.7+.15-f)/R; if(r<1.6){ float bowl=r<1.?(r*r-1.)*.62:0.; float rim=exp(-(r-1.)*(r-1.)*22.)*.34; h+=(bowl+rim)*R; } } return h/s; }
    float H(vec3 n){ float m=smoothstep(.47,.60,fbm(n*1.55+vec3(2.1,7.7,4.4))); float rough=mix(1.,.25,m); return cr(n,3.1,.42)*mix(1.,.55,m)*1.05+cr(n,7.3,.55)*rough+cr(n,16.,.65)*rough+cr(n,34.,.7)*rough*.9+fbm(n*21.)*.012*rough+fbm(n*4.)*.03; }
    float ray(vec3 n,vec3 c,float s){ c=normalize(c); float a=acos(clamp(dot(n,c),-1.,1.)); vec3 t=normalize(n-c*dot(n,c)+1e-5); float w=vnoise(t*9.+c*5.)*.65+vnoise(t*23.)*.35; return exp(-a*s)*smoothstep(.46,.8,w)*smoothstep(.02,.06,a)+exp(-a*a*900.); }
    void main(){ float r2=min(dot(q,q),.9985); vec3 n=vec3(q*(sqrt(r2)/max(length(q),1e-4)),sqrt(1.-r2)); float e=.0035; vec3 t=normalize(cross(vec3(0.,1.,0.),n)),b=cross(n,t); float h=H(n); vec2 g=vec2(H(normalize(n+t*e))-h,H(normalize(n+b*e))-h)/e;
      float sea=smoothstep(.45,.60,fbm(n*1.55+vec3(2.1,7.7,4.4))+(vnoise(n*9.)-.5)*.07); float alb=mix(.86,.36,sea)*(.86+.28*fbm(n*13.)); alb+=.3*ray(n,vec3(-.25,-.72,.62),3.2)+.22*ray(n,vec3(-.42,.2,.9),5.)+.16*ray(n,vec3(.5,.45,.72),6.); gl_FragColor=vec4(clamp(alb,0.,1.),clamp(g*.55+.5,0.,1.),1.); }` });
  later(function* () { const s = new THREE.Scene(), k = new THREE.Mesh(PLANE, m); k.frustumCulled = false; s.add(k); if (jobs.lazy) { renderer.compile(s, new THREE.Camera()); const p = renderer.properties.get(m).currentProgram, t0 = performance.now(); while (jobs.lazy && p && !p.isReady() && performance.now() - t0 < 30000) yield; } const old = renderer.getRenderTarget(); renderer.setRenderTarget(rt); renderer.render(s, new THREE.Camera()); renderer.setRenderTarget(old); m.dispose(); });
  return (moonTex = rt.texture);
}
export function makeMoon(stage, o = {}) {
  const m = body(/* glsl */`uniform sampler2D tM; uniform float uVeil; void main(){ float r=length(q); float px=fwidth(r); float inside=1.-smoothstep(1.-px*1.2,1.+px*.3,r); vec3 n=vec3(q,sqrt(max(1.-min(r*r,1.),0.)));
    vec4 t=texture2D(tM,clamp(q,-.997,.997)*.5+.5); vec2 g=(t.yz-.5)/.55; vec3 tx=normalize(vec3(n.z,0.,-n.x)+1e-5),by=cross(n,tx); vec3 nn=normalize(n-(tx*g.x+by*g.y)*.85);
    float nl=dot(nn,vL),ng=dot(n,vL); float lit=max(nl,0.)*smoothstep(-.06,.10,ng); lit=lit/(lit+max(n.z,0.)*.6+.12)*1.35; vec3 c=uCol*t.x*(lit+uEarth*(.4+.6*n.z)); c*=mix(vec3(1.05,.98,.9),vec3(.92,.97,1.06),t.x);
    float ph=smoothstep(-.9,.9,vL.z)*.8+.2; float side=.35+.65*smoothstep(-1.,1.,dot(normalize(q+1e-5),vL.xy)); float a=max(r-1.,0.); float hx=1.-smoothstep(uR.y*.55,uR.y*.98,r); vec3 h=uHaloCol*uHalo*ph*side*(.30*exp(-a*5.5)+.10*exp(-a*1.7))*hx;
    gl_FragColor=vec4((c*inside+h*mix(1.,.25,inside))*uK,inside*(1.-uVeil)); }`, { uVeil: { value: 0.35 }, tM: { value: bakeMoon(stage.r) } });
  return m.setBody({ ext: 4, light: [0.6, 0.35, 0.75], int: 2.2, halo: 0.5, haloCol: 0xbcd4ff, col: 0xfff3e0, ...o });
}
/** 行星：style 0 气态条带 1 岩石冰原；ring 光环外半径(0 无)。axis 为自转轴兼光环法线 */
export function makePlanet(stage, o = {}) {
  const m = body(/* glsl */`uniform vec4 uP; uniform vec3 uCol3;
    float ringD(float x){ float a=smoothstep(1.28,1.34,x)*(1.-smoothstep(uP.y-.05,uP.y,x)); float b=vnoise(vec3(x*23.,3.,1.))*.5+vnoise(vec3(x*67.,9.,1.))*.35+.25; b*=1.-.92*smoothstep(.018,.0,abs(x-mix(1.34,uP.y,.62))-.012); return clamp(a*b,0.,1.); }
    void main(){ float r=length(q); float px=fwidth(r); float inside=1.-smoothstep(1.-px*1.2,1.+px*.3,r); vec3 n=vec3(q,sqrt(max(1.-min(r*r,1.),0.))); vec3 A=normalize(vN); vec3 X=normalize(cross(A,vec3(.13,.2,1.))),Y=cross(A,X); vec3 p=vec3(dot(n,X),dot(n,A),dot(n,Y)); float sp=uTime*.006+uP.w; p.xz=mat2(cos(sp),sin(sp),-sin(sp),cos(sp))*p.xz;
      vec3 c; if(uP.x<.5){ vec3 w=vec3(fbm3(p*vec3(2.2,7.,2.2)+3.),fbm3(p*vec3(5.,15.,5.)+9.),0.)-.5; float y=p.y+w.x*.16+w.y*.05; float b=vnoise(vec3(y*7.,1.,2.))*.6+vnoise(vec3(y*19.,5.,2.))*.4; c=mix(uCol,uCol2,smoothstep(.3,.68,b)); c=mix(c,uCol3,smoothstep(.55,.8,fbm3(vec3(p.x*3.,y*30.,p.z*3.)))*.75); }
      else { float f=fbm(p*2.3+uP.w); float g=fbm3(p*7.+f*3.); c=mix(uCol,uCol2,smoothstep(.42,.6,f)); c=mix(c,uCol3,smoothstep(.55,.72,g+abs(p.y)*.25)); c*=.7+.6*g; }
      float ng=dot(n,vL); float day=smoothstep(-.12,.55,ng)*max(ng+.12,0.); float rs=0.; if(uP.y>1.){ float den=dot(vL,A); float s=-dot(n,A)/(abs(den)<1e-3?1e-3:den); if(s>0.) rs=ringD(length(n+vL*s)); }
      float fr=pow(1.-n.z,3.); c=c*(day*(1.-rs*.75)+uEarth)+uHaloCol*fr*(smoothstep(-.25,.5,ng))*1.1; c*=.35+.65*pow(max(n.z,0.),.35);
      float a=max(r-1.,0.); float sd=dot(normalize(q+1e-5),vL.xy); vec3 o=c*inside*uK; float al=inside; o+=uHaloCol*uHalo*uK*exp(-a*16.)*smoothstep(-.5,.9,sd+vL.z*.4)*(1.-inside);
      if(uP.y>1.){ float nz=abs(A.z)<.02?.02:A.z; float z=-(q.x*A.x+q.y*A.y)/nz; float d=length(vec3(q,z)); float k=ringD(d); float front=z>0.||r>1.?1.:0.; vec3 P=vec3(q,z); float tl=dot(P,vL); float sh=tl<0.&&length(P-vL*tl)<1.?.06:1.; k*=mix(1.-inside,1.,step(0.,z)); vec3 rc=mix(uCol2,uCol3,vnoise(vec3(d*9.,1.,7.)))*(.35+.65*abs(dot(A,vL))+.5*max(-vL.z,0.))*sh*uK*1.1; o=mix(o,rc,k*.85); al=mix(al,1.,k*.85); }
      gl_FragColor=vec4(o,al); }`, { uP: { value: new THREE.Vector4(0, 0, 0, 0) }, uCol3: { value: new THREE.Color(1, 1, 1) } });
  const sb = m.setBody; m.setBody = (p = {}) => { sb(p); const v = m.u.uP.value; if (p.style !== undefined) v.x = p.style; if (p.ring !== undefined) { v.y = p.ring; if (p.ext === undefined) m.u.uR.value.y = Math.max(2, p.ring + 0.1); } if (p.spin !== undefined) v.w = p.spin; if (p.col3 !== undefined) m.u.uCol3.value.copy(C(p.col3)); return m; };
  return m.setBody({ ext: 2, light: [0.8, 0.3, 0.2], axis: [0.35, 1, 0.3], int: 1.5, halo: 0.28, earth: 0.01, col: 0xa5562a, col2: 0xe0bd86, col3: 0xf2e4c8, haloCol: 0x7fb4d8, ...o });
}
/** 旋涡星系：axis 盘面法线(决定倾角)；arms 旋臂数；wind 缠绕；col 臂 col2 核 */
export function makeGalaxy(stage, o = {}) {
  const m = body(/* glsl */`uniform vec4 uP; void main(){ vec3 A=normalize(vN); vec3 X=normalize(cross(A,vec3(.21,.97,.1))),Y=cross(A,X); vec3 col=vec3(0.); float nz=max(abs(A.z),.12)*(A.z<0.?-1.:1.); float al=0.;
      for(int i=0;i<3;i++){ float off=(float(i)-1.)*.022; float z=(off-(q.x*A.x+q.y*A.y))/nz; vec3 P=vec3(q,z); vec2 d=vec2(dot(P,X),dot(P,Y)); float r=length(d); if(r>1.25) continue; float th=atan(d.y,d.x)+uTime*.004; float lr=log(max(r,.02)); float w=(vnoise(vec3(d*3.1,2.))-.5)*1.1+(vnoise(vec3(d*8.3,5.))-.5)*.45; float a=cos(uP.x*(th-lr*uP.y)+w*1.5)*.5+.5; float arm=pow(a,2.6); float a2=cos(uP.x*(th-lr*uP.y)+w*1.5+.9)*.5+.5; float env=exp(-r*3.1)*(1.-smoothstep(.75,1.2,r)); float cl=fbm(vec3(d*13.,float(i)*3.)); float kn=pow(vnoise(vec3(d*34.,float(i)*7.)),5.);
        float lane=smoothstep(.55,.95,pow(a2,3.)*(.55+cl))*smoothstep(.06,.2,r); vec3 c=uCol*arm*(.35+1.3*smoothstep(.35,.7,cl))*env*2.3; c+=mix(uCol,vec3(1.),.4)*kn*arm*env*9.; c+=uHaloCol*smoothstep(.62,.8,fbm3(vec3(d*17.,9.)))*arm*env*3.5; c+=uCol2*env*env*2.1; c*=1.-lane*.8; col+=c*.42; }
      float g=length(vec3(q,0.)-A*dot(vec3(q,0.),A)*.45); col+=uCol2*(1.5*exp(-g*g*170.)+.5*exp(-g*11.)); col*=1.-smoothstep(.8,1.25,length(q)); gl_FragColor=vec4(col*uK,0.); }`, { uP: { value: new THREE.Vector4(2, 2.6, 0, 0) } }, true);
  const sb = m.setBody; m.setBody = (p = {}) => { sb(p); if (p.arms !== undefined) m.u.uP.value.x = p.arms; if (p.wind !== undefined) m.u.uP.value.y = p.wind; return m; };
  return m.setBody({ ext: 1.25, axis: [0.45, 0.75, 0.6], int: 1, col: 0x86a8e8, col2: 0xffd9a0, haloCol: 0xd05a70, ...o });
}

// —— 天空 ——————————————————————————————————————————————————————————
/**
 * makeSky(stage, { top, mid, bot, midH, gain, nebula: bakeNebula 参数或 null, nebK, cube 烘焙边长,
 *   stars: 数量, starK 亮度, starMin 地平线以下是否画星(-1 全天), starHor 地平线附近的星亮度倍率(晨昏用 0.1), sun: {dir,col,size(弧度),halo,int},
 *   glow: {col,int,h 高度,w 方位宽度} 太阳方位的地平线霞光, moon / planet / galaxy: 单个或数组，参数见 makeMoon 等, seed })
 * 返回 { root, u, tex, moon, planet, galaxy }。u 里全部可在镜头里改：uTop uMid uBot uMidH uGain uNebK uStarK uSunDir uSunCol uSunSize uHalo uRot uGlow uGlowK
 */
export function makeSky(stage, { top = 0x0b1230, mid = 0x27407a, bot = 0x0a0c18, midH = 0.28, gain = 1, nebula = null, nebK = 1, cube = 0, stars = 7000, starK = 1, starMin = -1, starHor = 1, sun = null, glow = null, moon = null, planet = null, galaxy = null, seed = 7 } = {}) {
  const root = new THREE.Group(); root.name = 'sky';
  const bk = nebula ? bake(stage.r, { seed, ...nebula }, cube || Q.cube, true) : null, tex = bk?.rgb;
  const u = {
    uTop: { value: C(top) }, uMid: { value: C(mid) }, uBot: { value: C(bot) }, uMidH: { value: midH }, uGain: { value: gain }, uNeb: { value: tex }, uNebK: { value: tex ? nebK : 0 }, uStarK: { value: starK }, uStarHor: { value: starHor },
    uSunDir: { value: N3(sun?.dir || [0, 1, 0]) }, uSunCol: { value: C(sun?.col ?? 0xffffff).multiplyScalar(sun?.int ?? 0) }, uSunSize: { value: sun?.size ?? 0.02 }, uHalo: { value: sun?.halo ?? 0.4 }, uRot: { value: 0 },
    uGlow: { value: C(glow?.col ?? 0).multiplyScalar(glow?.int ?? 0) }, uGlowK: { value: new THREE.Vector2(1 / (glow?.h ?? 0.16), glow?.w ?? 2) },
  };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: true, uniforms: { ...U, ...u }, defines: tex ? { NEB: 1 } : {},
    vertexShader: 'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); gl_Position=p.xyww; gl_Position.z=p.w*.999999; }',
    fragmentShader: `varying vec3 d; uniform vec3 uTop,uMid,uBot,uSunDir,uSunCol,uGlow; uniform vec2 uGlowK; uniform float uMidH,uGain,uNebK,uSunSize,uHalo,uRot; ${tex ? 'uniform samplerCube uNeb;' : ''} ${NOISE}
      void main(){ vec3 n=normalize(d); float y=n.y; vec3 c=y>0.?mix(uMid,uTop,1.-pow(1.-smoothstep(0.,1.,y),1./max(uMidH,.02)*.6)):mix(uMid,uBot,1.-pow(1.-min(-y,1.),7.)); c*=uGain;
        vec2 az=normalize(n.xz+1e-5),sz=normalize(uSunDir.xz+1e-5); float ga=pow(max(dot(az,sz)*.5+.5,1e-4),uGlowK.y*3.)*.85+.15; c+=uGlow*exp(-abs(y)*uGlowK.x*(y<0.?1.6:1.))*ga;
        #ifdef NEB
        float s=sin(uRot),k=cos(uRot); vec3 q=vec3(k*n.x-s*n.z,n.y,s*n.x+k*n.z); vec3 nb=textureCube(uNeb,q).rgb;
        float g1=vnoise(q*170.)*.6+vnoise(q*390.)*.4; c+=nb*uNebK*(.86+.28*g1);
        #endif
        float a=acos(clamp(dot(n,uSunDir),-1.,1.)); c+=uSunCol*(smoothstep(uSunSize*1.04,uSunSize*.96,a)+uHalo*(.35*exp(-a/max(uSunSize*1.7,1e-3))+.05*exp(-a*3.2)));
        gl_FragColor=vec4(c,1.); }`,
  }));
  dome.frustumCulled = false; dome.renderOrder = -1000; root.add(dome);
  if (stars > 0) root.add(u.points = starField(stars, { seed, band: nebula?.band, width: nebula?.width ?? 0.4, starMin, dust: bk?.dust }, u));
  const out = { root, u, tex };
  for (const [k, v, mk] of [['galaxy', galaxy, makeGalaxy], ['planet', planet, makePlanet], ['moon', moon, makeMoon]]) if (v) { const a = (Array.isArray(v) ? v : [v]).map((o) => mk(stage, o)); a.forEach((m, i) => { m.renderOrder = -900 + i; root.add(m); }); out[k] = a[0]; out[k + 's'] = a; }
  return out;
}

/** 星点：亮度服从幂律（极少数很亮、绝大多数只是微光），沿银河带加密，另有几十个松散星团；会被星云的暗尘遮住。 */
function starField(count, { seed, band, width, starMin, dust }, u) {
  const R = rng(seed * 31 + 5), n = Math.round(count * Math.max(0.6, Q.crowd)), P = new Float32Array(n * 3), A = new Float32Array(n * 4), bd = N3(band || [0.3, 1, 0.2]);
  const tint = [[1, 0.62, 0.36], [1, 0.78, 0.52], [1, 0.9, 0.74], [1, 0.97, 0.92], [0.86, 0.92, 1], [0.7, 0.82, 1], [0.56, 0.72, 1]], wt = [0.07, 0.17, 0.34, 0.55, 0.75, 0.9, 1];
  const clus = Array.from({ length: 34 }, () => { const v = R.sphere(); if (R() < 0.7) v.addScaledVector(bd, -v.dot(bd) * 0.85).normalize(); return [v, 0.015 + 0.07 * R() ** 2]; });
  for (let i = 0; i < n; i++) {
    let v, k = 1, tries = 0;
    do {
      const m = R();
      if (m < 0.42) { v = R.sphere(); const h = R.gauss() * width * 0.42; v.addScaledVector(bd, h - v.dot(bd)).normalize(); }
      else if (m < 0.56) { const [c, s] = R.pick(clus); v = c.clone().add(R.sphere().multiplyScalar(s * Math.abs(R.gauss()))).normalize(); k = 0.8; }
      else v = R.sphere();
    } while (v.y < starMin && ++tries < 40);
    const f = Math.min(14, 0.055 * (1 - R()) ** (-1 / 1.35)) * k, w = R(), c = tint[wt.findIndex((x) => w <= x)];
    P.set([v.x, v.y, v.z], i * 3); A.set([c[0], c[1] * 1000 + Math.round(R() * 900) / 1000, c[2], f], i * 4);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('s', new THREE.BufferAttribute(A, 4));
  const pts = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { ...U, uStarK: u.uStarK, uRot: u.uRot, uStarHor: u.uStarHor, uDust: { value: dust } }, defines: dust ? { DUST: 1 } : {},
    vertexShader: `attribute vec4 s; uniform float uTime,uRot,uStarK,uStarHor; uniform vec2 uRes; varying vec3 c; varying vec3 k; ${dust ? 'uniform samplerCube uDust;' : ''}
      void main(){ float sn=sin(uRot),cs=cos(uRot); vec3 q=vec3(cs*position.x+sn*position.z,position.y,-sn*position.x+cs*position.z); vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*q,1.); gl_Position=vec4(p.xy,p.w*.999998,p.w);
        float ph=fract(s.y)*62.8; float tw=.86+.14*sin(uTime*(1.1+fract(ph)*2.3)+ph); float b=s.w*tw*mix(uStarHor,1.,smoothstep(.05,.6,q.y));
        #ifdef DUST
        b*=textureLod(uDust,position,0.).r;
        #endif
        float px=uRes.y/720.; float core=(.95+.42*log2(1.+b*3.))*max(px,.8); float R=core*(1.7+5.*smoothstep(1.2,6.,b)); gl_PointSize=clamp(R*2.,2.4,72.); k=vec3(gl_PointSize*.5/core,smoothstep(1.4,6.,b),b); c=vec3(s.x,floor(s.y)/1000.,s.z)*b*uStarK*2.2/(1.+b*.12); if(b*uStarK<.004) gl_Position=vec4(9.,9.,9.,1.); }`,
    fragmentShader: `varying vec3 c; varying vec3 k; void main(){ vec2 q=(gl_PointCoord*2.-1.); vec2 e=q*k.x; float r=length(e); float v=exp(-r*r*1.1); float g=k.y*(.05/(.5+r*r*.35)); vec2 a=abs(e); float sp=k.y*.34*(exp(-a.x*2.6)*exp(-a.y*.42)+exp(-a.y*2.6)*exp(-a.x*.42)); float ed=1.-smoothstep(.72,1.,length(q)); gl_FragColor=vec4(c*(v+(g+sp)*ed),0.); }`,
  }));
  pts.frustumCulled = false; pts.renderOrder = -999; return pts;
}

// —— 预设 ——————————————————————————————————————————————————————————
/** 每个都是 makeSky 的参数，可展开后覆盖：makeSky(stage, { ...SKIES['战云'], seed: 9 }) */
export const SKIES = {
  /** 混沌未开：极深的黑里五色熔光 */
  太初: { top: 0x010103, mid: 0x030206, bot: 0x010102, stars: 1200, starK: 0.35, seed: 11, nebula: { c1: 0x8e2a18, c2: 0x1f7a6e, c3: 0xffb04a, c4: 0xd8481e, c5: 0x5e4a86, base: 0x010102, band: [0.25, 1, -0.35], width: 0.5, amount: 1.7, dust: 1.3, scale: 1.35, fill: 0.08, warp: 3.6, rim: 1.5, fil: 1.5, cores: [[0.1, 0.05, -1, 1.3, 0.42], [-0.75, 0.2, -0.7, 0.5, 0.4], [0.8, 0.25, -0.45, 0.45, 0.36]] } },
  /** 金色晨光与石青高空，仍看得见星 */
  天宫晨: { top: 0x0c3a70, mid: 0xb49a86, bot: 0x6a5a68, midH: 0.075, stars: 5000, starK: 0.75, starHor: 0.05, seed: 21, sun: { dir: [0.45, 0.14, -1], col: 0xffd9a0, int: 26, size: 0.028, halo: 0.55 }, glow: { col: 0xffa04a, int: 0.8, h: 0.085, w: 2.6 }, nebula: { c1: 0x1f5f8b, c2: 0x3f6f9e, c3: 0xffd29a, c4: 0xc87a4a, base: 0, band: [-0.35, 1, 0.5], width: 0.4, amount: 0.7, dust: 0.3, scale: 1.5, fill: 0.12, cirrus: 1.1, cirCol: 0xffc890, cirSun: [0.45, 0.14, -1], cores: [[0.5, 0.45, -0.9, 0.7, 0.6], [-0.8, 0.6, -0.4, 0.4, 0.5]] } },
  /** 靛青夜空横贯一条泥金银河 */
  天宫夜: { top: 0x040813, mid: 0x10223e, bot: 0x05070f, midH: 0.2, stars: 9000, starK: 1, seed: 5, nebula: { c1: 0x3f86ab, c2: 0x7a5a9e, c3: 0xf6cd92, c4: 0xc87a4a, base: 0x010208, band: [-0.5, 1, 0.45], width: 0.24, amount: 1.25, dust: 1, scale: 1.75, fill: 0.05, rim: 1.1, cores: [[0.55, 0.5, -0.8, 1, 0.5], [-0.75, 0.1, -0.8, 0.55, 0.36], [0.2, 0.7, 0.7, 0.6, 0.5]] } },
  /** 花果山：粉与石绿的黎明 */
  花果山黎明: { top: 0x1a6070, mid: 0xc08e92, bot: 0x4e5a62, midH: 0.09, stars: 3500, starK: 0.5, starHor: 0.05, seed: 33, sun: { dir: [-0.5, 0.06, -1], col: 0xffc8a0, int: 16, size: 0.03, halo: 0.6 }, glow: { col: 0xff8a6a, int: 0.55, h: 0.18, w: 1.2 }, nebula: { c1: 0x3f8f6e, c2: 0xc87088, c3: 0xffe0c0, c4: 0xd98060, base: 0, band: [0.5, 1, 0.3], width: 0.45, amount: 0.6, dust: 0.25, scale: 1.4, fill: 0.15, cirrus: 1, cirCol: 0xffa8a0, cirSun: [-0.5, 0.06, -1], cirScale: 0.8, cores: [[-0.4, 0.5, -0.9, 0.7, 0.6], [0.8, 0.4, -0.5, 0.4, 0.5]] } },
  /** 墨与朱砂 */
  战云: { top: 0x040305, mid: 0x2a0f0e, bot: 0x080507, midH: 0.12, stars: 2200, starK: 0.45, seed: 47, glow: { col: 0xd0401e, int: 0.28, h: 0.1, w: 1.2 }, nebula: { c1: 0xa8402a, c2: 0x3a2c3c, c3: 0xffa060, c4: 0xe0502c, base: 0x010102, band: [0.25, 1, 0.3], width: 0.34, amount: 0.95, dust: 1.1, scale: 2.1, fill: 0.12, warp: 2.4, rim: 1.4, cores: [[0.35, 0.2, -1, 1.1, 0.5], [-0.8, 0.3, -0.6, 0.5, 0.4]] } },
  /** 空旷、极深靛蓝、远处微光；一座小小的旋涡星系 */
  宇宙尽头: { top: 0x02030c, mid: 0x060a22, bot: 0x010208, midH: 0.4, stars: 3600, starK: 0.7, seed: 55, galaxy: { dir: [-0.55, 0.34, -1], size: 0.17, axis: [0.5, 0.6, 0.55], int: 0.55 }, nebula: { c1: 0x1a2a78, c2: 0x0f4a5c, c3: 0x9fd0ff, c4: 0x3a3a90, base: 0x010104, band: [0.1, 1, 0.15], width: 0.2, amount: 0.75, dust: 0.8, scale: 1.8, fill: 0.05, rim: 0.7, coreGlow: 0.12, cores: [[0.3, 0.02, -1, 0.7, 0.36]] } },
  /** 冷蓝灰、安静，一轮大月亮 */
  寒夜: { top: 0x0a121e, mid: 0x3a4c62, bot: 0x121820, midH: 0.3, stars: 3000, starK: 0.55, starHor: 0.3, seed: 66, moon: { dir: [0.28, 0.3, -1], size: 0.105, light: [0.35, 0.3, 0.9], int: 1.5, halo: 0.6, haloCol: 0xa8c4e4 }, nebula: { c1: 0x30465e, c2: 0x3c5268, c3: 0xb8ccdc, c4: 0x50606e, base: 0, band: [-0.5, 1, 0.4], width: 0.4, amount: 0.4, dust: 0.5, scale: 1.4, fill: 0.15, coreGlow: 0.1, cirrus: 0.22, cirCol: 0xb0c8e0, cirSun: [0.28, 0.3, -1] } },
};
