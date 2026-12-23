// 电影级后期。主场景画进半浮点多重采样目标，之后依次：体积合成 → 景深 → 镜头运动模糊 → 辉光链 → 光束/拉丝 → 合成（曝光、AgX、调色、色散、暗角、颗粒、闪白、淡出）。
import * as THREE from 'three';
import { U, Q } from './globals.js';
import { HASH } from '../lib/glsl.js';

export const postDefaults = () => ({
  exposure: 1,
  bloom: 0.5, bloomThr: 1.0, bloomWide: 0.55, bloomTint: [1, 1, 1],   // 强度、阈值(线性亮度)、扩散(0 紧..1 弥漫)
  streak: 0, streakCol: [0.55, 0.75, 1.0],                            // 变形镜头横向拉丝
  rays: 0, raysPos: null, raysCol: [1, 0.85, 0.6], raysLen: 0.85, raysThr: 0.8, // 光束：raysPos 为世界坐标 Vector3
  aperture: 0, focus: 10, near: 1,                                    // 景深：aperture 0 关；常用 .3–1.5；near 前景虚化倍率
  mblur: 0.6,                                                         // 镜头运动模糊强度（0 关）
  radial: 0, radialC: [0.5, 0.5],                                     // 径向冲击模糊
  heat: 0,                                                            // 热浪扭曲
  ca: 0.12, vig: 0.32, vigSoft: 0.62, grain: 0.028,
  sat: 1.12, con: 1.06, power: 1.18,                                  // 饱和、对比、AgX 的力度
  lift: [0, 0, 0], gain: [1, 1, 1], shTint: [0, 0, 0], hiTint: [0, 0, 0], // 暗部/亮部染色，±0.1 就很明显
  flash: 0, flashCol: [1, 0.97, 0.9], fade: 0, fadeCol: [0, 0, 0],
  bw: 0, ink: 0,                                                      // 去色；水墨化（描边+去色）
});

const VS = 'varying vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }';
// 防坏像素的闸：后期每一步第一次读主画面都过它。比较那一句可能被驱动的“快速数学”优化掉，所以外头再套一层 max/min：显卡上 max(NaN,0) 得 0，正常颜色原样通过
const SAFE = 'vec3 safe(vec3 c){ c=(c.r>=0.&&c.g>=0.&&c.b>=0.) ? c : vec3(0.); return min(max(c,vec3(0.)),vec3(400.)); }\n';
const DEPTH = `uniform sampler2D tDepth; uniform vec2 uNF; float lin(float d){ float z=d*2.-1.; return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-z*(uNF.y-uNF.x)); }\n`;

export class Post {
  constructor(renderer) {
    this.r = renderer;
    this.scene = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    this.quad = new THREE.Mesh(g, null); this.quad.frustumCulled = false; this.scene.add(this.quad);
    this.p = postDefaults(); this.rt = {}; this.w = 0; this.h = 0; this.prevVP = new THREE.Matrix4(); this.hasPrev = false;
    this.vol = null; // 由 volume.js 注入
    this.hh = 1; this.win = null; // 取景窗（见 stage.js 的 commit）：窗高是原画幅的几倍；镜头给的画面位置都按原画幅算，要换到窗里
    this.off = {}; // 显卡编不过的步骤，跳过不做（见 check）
    this.build();
  }
  m(fs, u, defines = {}) { return new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: `varying vec2 vUv;\n${HASH}${SAFE}${fs}`, uniforms: u, defines, depthTest: false, depthWrite: false, blending: THREE.NoBlending, toneMapped: false }); }
  build() {
    const T = () => ({ value: null }), V2 = () => ({ value: new THREE.Vector2() }), F = (v = 0) => ({ value: v }), C = () => ({ value: new THREE.Vector3() });
    this.M = {
      pre: this.m(`uniform sampler2D t; uniform vec2 px; uniform float thr; 
        vec3 s(vec2 o){ vec3 c=safe(texture2D(t,vUv+o*px).rgb); return c; }
        vec3 k(vec3 c){ float l=max(c.r,max(c.g,c.b)); float soft=clamp(l-thr*.5,0.,thr); soft=soft*soft/(2.*thr+1e-4); return c*max(soft,l-thr)/max(l,1e-4); }
        void main(){ vec3 a=vec3(0.); float w=0.; for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ vec3 c=k(s(vec2(i,j)*1.5)); float q=1./(1.+max(c.r,max(c.g,c.b))*.35); q*=(i==0&&j==0)?2.:1.; a+=c*q; w+=q; } gl_FragColor=vec4(a/w,1.); }`, { t: T(), px: V2(), thr: F(1) }),
      down: this.m(`uniform sampler2D t; uniform vec2 px; vec3 s(float x,float y){ return texture2D(t,vUv+vec2(x,y)*px).rgb; }
        void main(){ vec3 a=s(-2.,2.),b=s(0.,2.),c=s(2.,2.),d=s(-2.,0.),e=s(0.,0.),f=s(2.,0.),g=s(-2.,-2.),h=s(0.,-2.),i=s(2.,-2.),j=s(-1.,1.),k=s(1.,1.),l=s(-1.,-1.),m=s(1.,-1.);
        gl_FragColor=vec4(e*.125+(a+c+g+i)*.03125+(b+d+f+h)*.0625+(j+k+l+m)*.125,1.); }`, { t: T(), px: V2() }),
      up: this.m(`uniform sampler2D t,t2; uniform vec2 px; uniform float a,b; vec3 s(float x,float y){ return texture2D(t,vUv+vec2(x,y)*px).rgb; }
        void main(){ vec3 c=s(0.,0.)*4.+(s(1.,0.)+s(-1.,0.)+s(0.,1.)+s(0.,-1.))*2.+s(1.,1.)+s(-1.,1.)+s(1.,-1.)+s(-1.,-1.); gl_FragColor=vec4(texture2D(t2,vUv).rgb*a+c/16.*b,1.); }`, { t: T(), t2: T(), px: V2(), a: F(1), b: F(1) }),
      streak: this.m(`uniform sampler2D t; uniform vec2 px; uniform float d; uniform float thr; void main(){ vec3 c=vec3(0.); float w=0.; for(int i=-6;i<=6;i++){ float g=exp(-float(i*i)*.055); vec3 q=texture2D(t,vUv+vec2(float(i)*d*px.x,0.)).rgb; q=max(q-thr,0.); c+=q*g; w+=g; } gl_FragColor=vec4(c/w,1.); }`, { t: T(), px: V2(), d: F(1), thr: F(0) }),
      mask: this.m(`uniform sampler2D t; ${DEPTH} uniform float thr; uniform vec2 c; uniform float asp; void main(){ float d=texture2D(tDepth,vUv).r; vec3 q=safe(texture2D(t,vUv).rgb); float l=max(q.r,max(q.g,q.b)); float far=smoothstep(.9985,.9999,d); float r=length((vUv-c)*vec2(asp,1.)); gl_FragColor=vec4(min(q,vec3(6.))*max(far,smoothstep(3.,9.,l))*smoothstep(thr*.5,thr*1.5,l)*(1.-smoothstep(.35,1.1,r)),1.); }`, { t: T(), tDepth: T(), uNF: V2(), thr: F(1), c: V2(), asp: F(1.78) }),
      rays: this.m(`uniform sampler2D t; uniform vec2 c; uniform float len; uniform float jit; void main(){ vec2 d=(c-vUv)*len/14.; vec2 p=vUv+d*(h21(gl_FragCoord.xy)*jit); vec3 a=vec3(0.); float w=1.,s=0.; for(int i=0;i<14;i++){ a+=texture2D(t,p).rgb*w; s+=w; w*=.94; p+=d; } gl_FragColor=vec4(a/s,1.); }`, { t: T(), c: V2(), len: F(1), jit: F(1) }),
      // 体积合成：低分辨率体积按深度挑邻居上采样，人物边缘不会漏出一圈云
      merge: this.m(`uniform sampler2D t,tV,tZ; ${DEPTH} uniform vec2 vs; void main(){ vec4 c=vec4(safe(texture2D(t,vUv).rgb),1.); float d=texture2D(tDepth,vUv).r; float z=d>.99999?6e4:min(lin(d),4.9e4); vec2 p=vUv*vs-.5; vec2 b=floor(p),f=p-b; ivec2 m=ivec2(vs)-1; vec4 v=vec4(0.); float w=0.;
        for(int j=-1;j<=2;j++)for(int i=-1;i<=2;i++){ ivec2 q=clamp(ivec2(b)+ivec2(i,j),ivec2(0),m); vec2 e=abs(vec2(i,j)-f); float zq=texelFetch(tZ,q,0).r; float r=abs(zq-z)/min(zq,z); float g=exp(-dot(e,e)*1.9)/(1.+r*r*9e3)+1e-6*exp(-dot(e,e)); v+=texelFetch(tV,q,0)*g; w+=g; }
        v/=w; gl_FragColor=vec4(c.rgb*clamp(v.a,0.,1.)+safe(v.rgb),1.); }`, { t: T(), tV: T(), tZ: T(), tDepth: T(), uNF: V2(), vs: V2() }),
      coc: this.m(`uniform sampler2D t; ${DEPTH} uniform float foc,ap,nr; uniform vec2 px; void main(){ vec3 c=safe(texture2D(t,vUv).rgb); float d=lin(texture2D(tDepth,vUv).r); float k=(d-foc)/max(d,.01); k=k<0.?k*nr:k; k=clamp(k*ap*14.,-14.,14.); float cap=mix(30.,9.,smoothstep(2.,5.,abs(k))); gl_FragColor=vec4(c*min(1.,cap/max(max(c.r,max(c.g,c.b)),1e-3)),k); }`, { t: T(), tDepth: T(), uNF: V2(), foc: F(10), ap: F(1), nr: F(1), px: V2() }),
      // 虚焦前先抹开一点：散景只采几十个点，孤零零一颗亮星落在点与点之间，就会散成六七个小点。抹的半径跟着采样点的间距走，只抹已经虚掉的地方，而且只和虚得差不多的邻居抹（人物边上不串色）。孤零零的亮点摊成圆斑会暗下去，按它比四周亮多少补回一些，满天星还是亮的；虚得不多的地方只管亮点，别的原样，半虚的脸不会更糊
      dofPre: this.m(`uniform sampler2D t; uniform vec2 px; uniform float rad; void main(){ vec4 c0=texture2D(t,vUv); float cs=abs(c0.a), sg=c0.a<0.?-1.:1., R=min(rad,cs*.75)*smoothstep(.9,2.3,cs); vec3 a=c0.rgb; float w=1., hi=max(a.r,max(a.g,a.b));
        for(int i=0;i<12;i++){ bool q=i<4; float an=float(i)*(q?1.5707963:.7853982)+(q?.7853982:.3926991); vec4 s=texture2D(t,vUv+vec2(cos(an),sin(an))*px*R*(q?.5:1.)); float g=(q?.8:.42)*smoothstep(.3,.7,s.a*sg/max(cs,.01)); a+=s.rgb*g; w+=g; hi=max(hi,max(s.r,max(s.g,s.b))*min(g*3.,1.)); } a/=w; float lone=hi/max(max(a.r,max(a.g,a.b)),1e-3); a*=1.+2.2*smoothstep(1.8,5.5,lone)*smoothstep(1.5,3.,cs); gl_FragColor=vec4(mix(c0.rgb,a,max(smoothstep(1.35,2.2,lone),smoothstep(3.5,4.2,cs))),c0.a); }`, { t: T(), px: V2(), rad: F(2) }),
      // 采样的螺旋逐像素转一个角度（固定的屏幕花纹，不随时间变，画面不闪），残余的规则花纹就化成细颗粒，再由 dofMix 轻抹一遍；对着焦的地方（cs 小）不转。
      // 虚得不深的地方（半径四到八个点）圈里原本只落得到两三个采样点，一颗灯会摊成三瓣：圈里加密一倍（dn），圈外放稀（wd），总数不变
      dof: this.m(`uniform sampler2D t; uniform vec2 px; uniform float maxR,rs; void main(){ vec4 c0=texture2D(t,vUv); float cs=abs(c0.a), ro=6.2831853*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*smoothstep(4.,8.,cs), dn=smoothstep(3.6,4.1,cs)*(1.-smoothstep(6.,8.,cs)), c2=cs*cs, wd=(196.-c2)/(196.-2.*min(c2,64.)); vec3 col=c0.rgb; float tot=1.,nearA=max(-c0.a,0.); float r=.7; for(int i=0;i<96;i++){ if(r>maxR) break; float an=float(i)*2.39996323+ro; vec4 s=texture2D(t,vUv+vec2(cos(an),sin(an))*px*r); float ss=abs(s.a); if(s.a>c0.a) ss=clamp(ss,0.,cs*2.); float m=smoothstep(r-.6,r+.6,ss); col+=mix(col/tot,s.rgb,m); tot+=1.; nearA=max(nearA,max(-s.a,0.)*step(r,-s.a+.6)); r+=rs/r*mix(1.,r<cs?.5:wd,dn); } gl_FragColor=vec4(col/tot,max(cs,nearA)); }`, { t: T(), px: V2(), maxR: F(14), rs: F(1.35) }),
      dofMix: this.m(`uniform sampler2D t,tB; uniform vec2 px; void main(){ vec4 b=texture2D(tB,vUv); vec2 o=px*smoothstep(3.,6.,b.a); vec3 a=b.rgb; float w=1.; for(int i=0;i<4;i++){ vec2 e=i<2?vec2(float(i*2-1),.4*float(i*2-1)):vec2(.4*float(i*2-5),-float(i*2-5)); vec4 q=texture2D(tB,vUv+e*o); float g=smoothstep(.4,.8,q.a/max(b.a,.01)); a+=q.rgb*g; w+=g; } b.rgb=a/w; vec3 s=safe(texture2D(t,vUv).rgb); gl_FragColor=vec4(mix(s,b.rgb,smoothstep(.5,2.2,b.a)),1.); }`, { t: T(), tB: T(), px: V2() }),
      mb: this.m(`uniform sampler2D t; ${DEPTH} uniform mat4 inv,prev; uniform float k; uniform vec2 asp; uniform vec4 sc; uniform vec3 sd; void main(){ float d=texture2D(tDepth,vUv).r; vec4 w=inv*vec4(vUv*2.-1.,d*2.-1.,1.); w/=w.w; w.xyz-=sd*(1.-smoothstep(sc.w,sc.w*1.5,distance(w.xyz,sc.xyz))); vec4 q=prev*w; vec2 v=(vUv-(q.xy/q.w*.5+.5))*k; float L=length(v*asp); v*=min(1.,.05/max(L,1e-5)); vec3 c=vec3(0.); float j=h21(gl_FragCoord.xy)-.5; for(int i=0;i<9;i++){ c+=safe(texture2D(t,vUv+v*((float(i)+j)/8.-.5)).rgb); } gl_FragColor=vec4(c/9.,1.); }`, { t: T(), tDepth: T(), uNF: V2(), inv: { value: new THREE.Matrix4() }, prev: { value: new THREE.Matrix4() }, k: F(1), asp: { value: new THREE.Vector2(1.78, 1) }, sc: { value: new THREE.Vector4() }, sd: { value: new THREE.Vector3() } }),
      comp: this.m(COMPOSITE, {
        t: T(), tB: T(), tS: T(), tR: T(), tDepth: T(), uNF: V2(), px: V2(), time: F(), exposure: F(1), bloom: F(0.5), bloomTint: C(), streak: F(0), streakCol: C(), rays: F(0), raysCol: C(), radial: F(0), radialC: V2(), heat: F(0), ca: F(0), vig: F(0), vigSoft: F(0.6), grain: F(0), sat: F(1), con: F(1), power: F(1), lift: C(), gain: C(), shTint: C(), hiTint: C(), flash: F(0), flashCol: C(), fade: F(0), fadeCol: C(), bw: F(0), ink: F(0), asp: F(1.78), uSrgb: F(1),
      }),
    };
  }
  size(w, h) {
    w = Math.max(16, Math.round(w)); h = Math.max(16, Math.round(h));
    if (w === this.w && h === this.h) return;
    this.w = w; this.h = h; U.uRes.value.set(w, h); U.uResH.value = h / this.hh;
    for (const k in this.rt) this.rt[k].dispose(); this.rt = {};
    const mk = (a, b, o = {}) => new THREE.WebGLRenderTarget(Math.max(1, Math.round(a)), Math.max(1, Math.round(b)), { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false, ...o });
    const depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); depthTexture.minFilter = depthTexture.magFilter = THREE.NearestFilter;
    this.rt.main = mk(w, h, { depthBuffer: true, samples: Q.msaa, depthTexture });
    this.rt.a = mk(w, h); this.rt.b = mk(w, h);
    this.rt.h0 = mk(w / 2, h / 2); this.rt.h1 = mk(w / 2, h / 2);
    let bw = w / 2, bh = h / 2; this.levels = Math.max(4, Math.min(7, Math.floor(Math.log2(h / this.hh / 9))));
    for (let i = 0; i < this.levels; i++) { this.rt['d' + i] = mk(bw, bh); if (i < this.levels - 1) this.rt['u' + i] = mk(bw, bh); bw /= 2; bh /= 2; }
    this.rt.s0 = mk(w / 8, h / 8); this.rt.s1 = mk(w / 8, h / 8);
    this.rt.r0 = mk(w / 4, h / 4); this.rt.r1 = mk(w / 4, h / 4);
    this.hasPrev = false;
  }
  /** 备片时查一遍：哪几步的着色器显卡编不过。主干（辉光链、合成）坏了返回 false，那就真放不成了；其余的少一样效果照样放 */
  check() { const bad = (m) => this.r.properties.get(m).currentProgram?.diagnostics?.runnable === false; for (const k in this.M) this.off[k] = bad(this.M[k]); const o = this.off; o.merge ||= !!this.vol && (bad(this.vol.mZ) || bad(this.vol.mB)); return !(o.pre || o.down || o.up || o.comp); }
  pass(m, target) { this.quad.material = m; this.r.setRenderTarget(target); this.r.render(this.scene, this.cam); }
  set(m, o) { const u = m.uniforms; for (const k in o) { const v = o[k]; if (Array.isArray(v)) u[k].value.set(...v); else if (v && v.isMatrix4) u[k].value.copy(v); else u[k].value = v; } return m; }
  px(rt) { return [1 / rt.width, 1 / rt.height]; }

  /**
   * 这一帧相对上一帧怎么动的。两件事：
   * 1. 镜内硬切：看着的那个地方一帧跳出小半个画面，或忽然远近差三成，而且比上一帧猛四倍以上（甩镜是一点点快起来的，不算），那是换机位，返回 null，否则切过来的头一帧会糊成一片。
   * 2. 跟拍：镜头跟着对焦的人一起飞，人在画面里几乎不动，就只糊背景、不糊人（对焦点四周一个画面高的范围算“人”）。
   */
  motion(vp, camera, p) {
    const e = camera.matrixWorld.elements, d = THREE.MathUtils.clamp((this.aimed ? p.focus : this.lookD) || 10, 0.2, 2e4), at = new THREE.Vector3(e[12] - e[8] * d, e[13] - e[9] * d, e[14] - e[10] * d), up = new THREE.Vector3(e[4], e[5], e[6]).multiplyScalar(d * 0.1);
    const w = (m, v) => m.elements[3] * v.x + m.elements[7] * v.y + m.elements[11] * v.z + m.elements[15], ndc = (m, v) => v.clone().applyMatrix4(m), gap = (a, b) => Math.hypot((a.x - b.x) * this.w / this.h, a.y - b.y), P = this.prevVP;
    const l0 = this.gap0 ?? 9, z0 = this.zoom0 ?? 9; if (w(P, at) <= 0) { this.gap0 = this.zoom0 = 9; return null; }
    const a0 = ndc(P, at), a1 = ndc(vp, at), top = at.clone().add(up), z = gap(ndc(vp, top), a1) / Math.max(1e-6, gap(ndc(P, top), a0));
    const jump = gap(a0, a1), zoom = Math.abs(Math.log(z)); this.gap0 = jump; this.zoom0 = zoom;
    if ((jump > 0.7 && jump > 4 * Math.max(l0, 0.08)) || (zoom > 0.33 && zoom > 4 * Math.max(z0, 0.04))) return null;
    const F = this.subj, F0 = this.prevF, sc = [0, 0, 0, 1], sd = [0, 0, 0];
    if (F && F0 && w(vp, F) > 0 && w(P, F) > 0 && w(P, F0) > 0) {
      const now = ndc(vp, F), still = gap(now, ndc(P, F)), follow = gap(now, ndc(P, F0)), k = still > 0.004 ? THREE.MathUtils.smoothstep(1 - follow / still, 0.2, 0.7) : 0;
      if (k > 0) { sc[0] = F.x; sc[1] = F.y; sc[2] = F.z; sc[3] = d * 0.42; sd[0] = (F.x - F0.x) * k; sd[1] = (F.y - F0.y) * k; sd[2] = (F.z - F0.z) * k; }
    }
    return { sc, sd };
  }
  render(scene, camera, p = this.p, out = null) {
    const r = this.r, R = this.rt, M = this.M, nf = [camera.near, camera.far], depth = R.main.depthTexture;
    r.setRenderTarget(R.main); r.clear(); r.render(scene, camera);
    let cur = R.main; const swap = () => (cur === R.a ? R.b : R.a);
    if (this.vol?.active && !this.off.merge) {
      const v = this.vol.render(this, camera, depth);
      const dst = swap(); this.pass(this.set(M.merge, { t: cur.texture, tV: v.texture, tZ: v.z, tDepth: depth, uNF: nf, vs: [v.width, v.height] }), dst); cur = dst;
    }
    if (p.aperture > 0.001 && !this.off.coc && !this.off.dof && !this.off.dofMix) {
      const s = this.h / this.hh / 720;
      this.pass(this.set(M.coc, { t: cur.texture, tDepth: depth, uNF: nf, foc: p.focus, ap: p.aperture, nr: p.near, px: [1 / this.w, 1 / this.h] }), R.h0);
      const rs = Q.dofTaps >= 1 ? 1.35 : Q.dofTaps > 0.6 ? 1.9 : 2.8, px = [s / R.h0.width, s / R.h0.height]; let a = R.h0, b = R.h1; // 疏密走 uniform：放映中途降档立刻生效，不用重编译
      if (!this.off.dofPre) { this.pass(this.set(M.dofPre, { t: a.texture, px, rad: 0.62 * Math.sqrt(2 * Math.PI * rs) }), b); [a, b] = [b, a]; } // 相邻两个采样点隔 √(2π·rs)
      this.pass(this.set(M.dof, { t: a.texture, px, maxR: 14, rs }), b);
      const dst = swap(); this.pass(this.set(M.dofMix, { t: cur.texture, tB: b.texture, px: this.px(b) }), dst); cur = dst;
    }
    const vp = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const mo = this.hasPrev && !this.prevVP.equals(vp) ? this.motion(vp, camera, p) : null;
    if (mo && p.mblur > 0.01 && !this.off.mb) {
      const dst = swap(); this.pass(this.set(M.mb, { t: cur.texture, tDepth: depth, uNF: nf, inv: vp.clone().invert(), prev: this.prevVP, k: p.mblur, asp: [this.w / this.h, 1], sc: mo.sc, sd: mo.sd }), dst); cur = dst;
    }
    if (!this.hasPrev) this.gap0 = this.zoom0 = undefined;
    this.prevVP.copy(vp); this.hasPrev = true; this.prevF = this.subj ? (this.prevF || new THREE.Vector3()).copy(this.subj) : null;
    // 辉光链
    const n = this.levels;
    this.pass(this.set(M.pre, { t: cur.texture, px: [1 / this.w, 1 / this.h], thr: p.bloomThr }), R.d0);
    for (let i = 1; i < n; i++) this.pass(this.set(M.down, { t: R['d' + (i - 1)].texture, px: this.px(R['d' + (i - 1)]) }), R['d' + i]);
    let up = R['d' + (n - 1)]; const wide = 0.55 + p.bloomWide * 0.65;
    for (let i = n - 2; i >= 0; i--) { this.pass(this.set(M.up, { t: up.texture, t2: R['d' + i].texture, px: this.px(up), a: 1 - 0.45 * p.bloomWide, b: wide }), R['u' + i]); up = R['u' + i]; }
    let norm = 1; { let s = 1; for (let i = n - 2; i >= 0; i--) s = (1 - 0.45 * p.bloomWide) + s * wide; norm = 1 / s; }
    if (p.streak > 0.001 && !this.off.streak) {
      const px = this.px(R.s0);
      this.pass(this.set(M.streak, { t: R.d2.texture, px, d: 1, thr: 0.35 }), R.s0);
      this.pass(this.set(M.streak, { t: R.s0.texture, px, d: 4, thr: 0 }), R.s1);
      this.pass(this.set(M.streak, { t: R.s1.texture, px, d: 13, thr: 0 }), R.s0);
    }
    let rays = 0;
    if (p.rays > 0.001 && p.raysPos && !this.off.mask && !this.off.rays) {
      const s = p.raysPos.clone().project(camera), front = s.z < 1 && s.z > -1;
      if (front) {
        const c = [s.x * 0.5 + 0.5, s.y * 0.5 + 0.5], edge = 1 - THREE.MathUtils.smoothstep(Math.max(Math.abs(s.x), Math.abs(s.y)), 1.0, 1.7);
        rays = p.rays * edge;
        if (rays > 0.001) {
          this.pass(this.set(M.mask, { t: cur.texture, tDepth: depth, uNF: nf, thr: p.raysThr, c, asp: this.w / this.h }), R.r0);
          this.pass(this.set(M.rays, { t: R.r0.texture, c, len: p.raysLen, jit: 1 }), R.r1);
          this.pass(this.set(M.rays, { t: R.r1.texture, c, len: p.raysLen * 0.16, jit: 0 }), R.r0);
        }
      }
    }
    const c = M.comp;
    this.set(c, {
      t: cur.texture, tB: up.texture, tS: R.s0.texture, tR: R.r0.texture, tDepth: depth, uNF: nf, px: [1 / this.w, 1 / this.h], time: U.uTime.value % 61.7,
      exposure: p.exposure, bloom: p.bloom * norm * 2.2, bloomTint: p.bloomTint, streak: this.off.streak ? 0 : p.streak, streakCol: p.streakCol, rays, raysCol: p.raysCol, radial: p.radial, radialC: this.win ? [((p.radialC[0] * 2 - 1 - this.win.x) / this.win.k) * 0.5 + 0.5, ((p.radialC[1] * 2 - 1 - this.win.y) / this.hh) * 0.5 + 0.5] : p.radialC, heat: p.heat,
      ca: p.ca, vig: p.vig, vigSoft: p.vigSoft, grain: p.grain, sat: p.sat, con: p.con, power: p.power, lift: p.lift, gain: p.gain, shTint: p.shTint, hiTint: p.hiTint,
      flash: p.flash, flashCol: p.flashCol, fade: p.fade, fadeCol: p.fadeCol, bw: p.bw, ink: p.ink, asp: this.w / this.h, uSrgb: 1,
    });
    this.pass(c, out);
  }
}

const COMPOSITE = /* glsl */`
uniform sampler2D t,tB,tS,tR,tDepth; uniform vec2 px,uNF,radialC; uniform float time,exposure,bloom,streak,rays,radial,heat,ca,vig,vigSoft,grain,sat,con,power,flash,fade,bw,ink,asp,uSrgb;
uniform vec3 bloomTint,streakCol,raysCol,lift,gain,shTint,hiTint,flashCol,fadeCol;
float lin(float d){ float z=d*2.-1.; return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-z*(uNF.y-uNF.x)); }
const mat3 TO2020=mat3(vec3(.6274,.0691,.0164),vec3(.3293,.9195,.0880),vec3(.0433,.0113,.8956));
const mat3 FROM2020=mat3(vec3(1.6605,-.1246,-.0182),vec3(-.5876,1.1329,-.1006),vec3(-.0728,-.0083,1.1187));
const mat3 AIN=mat3(vec3(.856627153315983,.137318972929847,.11189821299995),vec3(.0951212405381588,.761241990602591,.0767994186031903),vec3(.0482516061458583,.101439036467562,.811302368396859));
const mat3 AOUT=mat3(vec3(1.1271005818144368,-.1413297634984383,-.14132976349843826),vec3(-.11060664309660323,1.157823702216272,-.11060664309660294),vec3(-.016493938717834573,-.016493938717834257,1.2519364065950405));
vec3 agxC(vec3 x){ vec3 x2=x*x,x4=x2*x2; return 15.5*x4*x2-40.14*x4*x+31.96*x4-6.868*x2*x+.4298*x2+.1191*x-.00232; }
vec3 agx(vec3 c){ c=AIN*(TO2020*c); c=clamp((log2(max(c,1e-10))+12.47393)/16.5,0.,1.); c=agxC(c); float l=dot(c,vec3(.2126,.7152,.0722)); c=pow(max(c,0.),vec3(power)); l=pow(max(l,0.),power); c=max(l+(c-l)*(1.+(power-1.)*1.6),0.); c=AOUT*c; c=pow(max(c,0.),vec3(2.2)); return clamp(FROM2020*c,0.,1.); }
vec3 fetch(vec2 uv){ return safe(texture2D(t,clamp(uv,px*.5,1.-px*.5)).rgb); }
void main(){
  vec2 uv=vUv;
  if(heat>.001){ float n=sin(uv.y*62.+time*7.1)*.5+sin(uv.y*131.-time*11.3+uv.x*23.)*.3+sin(uv.x*47.+time*5.7)*.3; uv.x+=n*heat*.0032; uv.y+=sin(uv.x*71.+time*8.3+uv.y*19.)*heat*.0018; }
  vec2 d=uv-.5; float r2=dot(d*vec2(asp/1.78,1.),d*vec2(asp/1.78,1.));
  vec3 c;
  if(radial>.002){ vec2 q=radialC-uv; float j=h21(gl_FragCoord.xy+time); c=vec3(0.); for(int i=0;i<12;i++) c+=fetch(uv+q*radial*((float(i)+j)/12.)); c/=12.; }
  else if(ca>.01){ vec2 o=d*smoothstep(.62,.8,sqrt(r2))*ca*.013; c=vec3(fetch(uv+o).r,fetch(uv).g,fetch(uv-o).b); }
  else c=fetch(uv);
  c+=texture2D(tB,uv).rgb*bloom*bloomTint;
  if(streak>.001) c+=texture2D(tS,uv).rgb*streak*streakCol*2.;
  if(rays>.001) c+=texture2D(tR,uv).rgb*rays*raysCol;
  c*=exposure; c*=gain;
  float v=1.-vig*smoothstep(vigSoft*.35,vigSoft*1.55,sqrt(r2)*1.35); c*=v*v;
  c+=flashCol*flash*(2.6+2.*dot(c,vec3(.33)))*step(.0001,flash);
  c=agx(c);
  float l=dot(c,vec3(.2126,.7152,.0722));
  c=mix(vec3(l),c,sat);
  c=mix(c,c+shTint*(1.-smoothstep(0.,.45,l)),1.); c+=hiTint*smoothstep(.35,1.,l); c=c+lift*(1.-c);
  c=clamp(c,0.,1.); c=mix(c,c*c*(3.-2.*c),clamp(con-1.,-1.,1.));
  if(bw>.001) c=mix(c,vec3(l),bw);
  if(ink>.001){ float d0=lin(texture2D(tDepth,vUv).r); float e=0.; for(int i=0;i<4;i++){ vec2 o=i<2?vec2(float(i*2-1),0.):vec2(0.,float(i*2-5)); float q=lin(texture2D(tDepth,vUv+o*px*1.5).r); e+=abs(q-d0)/d0; } vec3 g=vec3(smoothstep(.02,.62,l)); g=mix(vec3(.07,.065,.06),vec3(.93,.9,.83),g); g*=1.-smoothstep(.04,.22,e)*.85; c=mix(c,g,ink); }
  c=pow(max(c,0.),vec3(1./2.2));
  float g=(h21(gl_FragCoord.xy+fract(time*7.13)*517.)+h21(gl_FragCoord.xy*1.7+fract(time*3.71)*311.)-1.); c+=g*grain*(1.-.55*l);
  c=mix(c,pow(max(fadeCol,0.),vec3(1./2.2)),fade);
  c+=(h21(gl_FragCoord.yx+3.3)-.5)/255.;
  gl_FragColor=vec4(c,1.);
}`;
