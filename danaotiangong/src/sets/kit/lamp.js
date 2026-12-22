// 桃灯与小世界：全片唯一的规矩都在这一个文件里。桃在，底下亮；桃没了，底下黑。
//   lamps  桃形发光体 + 朝下的光锥 + 光晕，三次绘制，几千颗也一样
//   worlds 光锥尽头的沙盘小世界，每种样子一次绘制，另加一次炊烟
// 所有实例共用同一份逐实例属性；明灭、飞行、光锥下落都写在属性里，每帧由 set 决定，不累加。
import * as THREE from 'three';
import { fx } from '../../engine/mat.js';
import { V, TAU, clamp, smooth, hash, rng } from '../../lib/util.js';
import { peachGeo } from './nature/flora.js';
import { miniGeo, PART } from './mini.js';

/** 桃的颜色（线性）。home 只给家里那一盏，别处不许用 */
export const TINT = { bai: 0xffefc4, qing: 0xb9e6df, fen: 0xffc3d0, home: 0xff7a3c };
const tcol = (t) => (Array.isArray(t) ? new THREE.Color(...t) : new THREE.Color(TINT[t] ?? t ?? TINT.bai));

// ———————————————————————————————————————————————— 桃
/** 桃 + 果柄 + 两片叶（+ 断枝），part 写在 bake.y：0 桃身 1 柄 2 叶 3 断枝 */
const bodyCache = {};
function bodyGeo(detail, twig) {
  const key = detail + '|' + twig; if (bodyCache[key]) return bodyCache[key];
  const [c, r] = [[8, 6], [20, 14], [72, 52]][detail], g = peachGeo(c, r), P = [...g.attributes.position.array].map((v, i, a) => (i % 3 === 1 && v > 0 ? v + 0.2 * smooth(v * 1.6) * Math.exp(-(((Math.hypot(a[i - 1], a[i + 1]) - 0.5) / 0.3) ** 2)) * (0.45 + 0.55 * Math.min(1, Math.abs(a[i - 1]) * 2.2)) : v)), N = [...g.attributes.normal.array], B = [], T = [...g.attributes.uv.array], I = [...g.index.array], b = g.attributes.bake;
  for (let i = 0; i < b.count; i++) B.push(b.getX(i), 0, b.getZ(i), b.getW(i));
  const grid = (nu, nv, f, part, flip) => { const s = P.length / 3, W = nu + 1, q = [], x = V(), y = V(); for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) q.push(V(...f(i / nu, j / nv))); const at = (i, j) => q[clamp(j, 0, nv) * W + clamp(i, 0, nu)]; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { x.subVectors(at(i + 1, j), at(i - 1, j)); y.subVectors(at(i, j + 1), at(i, j - 1)); x.cross(y); if (flip) x.negate(); if (x.lengthSq() < 1e-14) x.set(0, 1, 0); x.normalize(); P.push(...at(i, j).toArray()); N.push(x.x, x.y, x.z); T.push(i / nu, j / nv); B.push(1, part, 0, j / nv); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = s + j * W + i; flip ? I.push(k, k + W, k + 1, k + 1, k + W, k + W + 1) : I.push(k, k + 1, k + W, k + 1, k + W + 1, k + W); } };
  const pipe = (pts, r0, r1, part) => { const cv = new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), nv = [2, 5, 14][detail], nu = [4, 7, 14][detail], fr = cv.computeFrenetFrames(nv); grid(nu, nv, (u, v) => { const j = Math.round(v * nv), a = u * TAU, w = (r0 + (r1 - r0) * v) * (1 + (detail ? 0.16 * Math.sin(a * 3 + v * 9) + 0.12 * Math.sin(v * 31) : 0)), p = cv.getPoint(v); return p.addScaledVector(fr.normals[j], Math.cos(a) * w).addScaledVector(fr.binormals[j], Math.sin(a) * w).toArray(); }, part, true); };
  pipe([[0, 0.66, 0], [0.02, 0.95, 0.02], [-0.03, 1.2, 0], [0.02, 1.46, -0.02]], 0.075, 0.06, 1);
  const nl = [2, 2, 3][detail]; for (let i = 0; i < nl; i++) { const a = [0.5, 2.9, 4.6][i], L = [1.35, 1.15, 0.8][i], o = [0, 1.02 + i * 0.09, 0]; grid([1, 2, 10][detail], [3, 6, 18][detail], (u, v) => { const s = (u - 0.5) * 2, w = 0.27 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(v, 0.8))), 0.85), x = v * L, y = 0.42 * v - 0.95 * v * v * L * 0.6 + Math.abs(s) * w * 0.35 + 0.03 * Math.sin(v * 17) * s; return [o[0] + Math.sin(a) * x + Math.cos(a) * s * w, o[1] + y, Math.cos(a) * x - Math.sin(a) * s * w]; }, 2, true); }
  if (twig) { pipe([[-1.25, 1.3, 0.14], [-0.6, 1.5, 0.02], [0.05, 1.46, -0.02], [0.75, 1.66, -0.14], [1.35, 1.6, -0.1]], 0.13, 0.1, 3); pipe([[0.34, 1.52, -0.05], [0.56, 1.86, 0.05], [0.6, 2.3, 0.02]], 0.07, 0.035, 3); }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); q.setAttribute('bake', new THREE.Float32BufferAttribute(B, 4)); q.setIndex(I); return (bodyCache[key] = q);
}
/** 光锥外壳：略大于真锥的棱台，真正的形状在片元里解析求 */
const shell = (() => { let g; return (n = 8) => { if (g) return g; const P = [], N = [], T = [], I = [], k = 1 / Math.cos(Math.PI / n) * 1.02; for (const y of [0, 1]) for (let i = 0; i < n; i++) { const a = (i / n) * TAU; P.push(Math.sin(a) * k, -y, Math.cos(a) * k); N.push(0, 1, 0); T.push(0, 0); } for (let i = 0; i < n; i++) { const j = (i + 1) % n; I.push(i, n + i, j, j, n + i, n + j); if (i > 1) { I.push(0, i - 1, i); I.push(n, n + i, n + i - 1); } } g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); return g; }; })();

const ATTR = /* glsl */`attribute vec4 aP; attribute vec4 aC; attribute vec4 aL; attribute vec4 aS; uniform float uBreath; varying vec4 vC; varying vec4 vL;
float breath(float s){ return 1.-uBreath*(.30+.30*sin(uTime*(.7+.7*s)+s*40.)); }
vec3 swing(float s, float y){ return vec3(sin(uTime*.6+s*50.),0.,cos(uTime*.47+s*31.))*y*.05; }
`;
const PX = 'float wpp=2.*max(length(cameraPosition-(modelMatrix*vec4(aP.xyz,1.)).xyz),1e-3)/(projectionMatrix[1][1]*max(uRes.y,1.))/max(length(modelMatrix[0].xyz),1e-6);';

let MATS;
function mats() {
  if (MATS) return MATS;
  const body = () => fx({ add: false, transparent: false, depthWrite: true, side: THREE.DoubleSide, bake: true, fog: 1, uniforms: { uBreath: { value: 1 }, uInt: { value: 1 } }, vdecl: ATTR + 'varying vec3 vN0;', decl: 'varying vec4 vC; varying vec4 vL; varying vec3 vN0; uniform float uInt;',
    vs: `vC=vec4(aC.rgb,aC.a*breath(aS.x)); vL=aS; float sc=aP.w*smoothstep(0.,.22,aC.a); float ya=aS.x*43.7; mat2 R=mat2(cos(ya),-sin(ya),sin(ya),cos(ya)); p.xz=R*p.xz; n.xz=R*n.xz; p+=swing(aS.x,p.y-1.5); ${PX} if(sc<wpp*.7) sc=0.; p=aP.xyz+p*sc; vN0=n;`,
    fs: /* glsl */`vec3 N=normalize(vNW); if(dot(N,vView)<0.) N=-N; float nv=clamp(dot(N,vView),0.,1.); float part=vBake.y; vec3 T=vC.rgb; float k=vC.a; vec3 q=vPos; float px=length(fwidth(vPos));
      if(part<.5){ float v=vBake.w, seam=vBake.z; vec3 vw=vView; float f=vnoise(q*1.7+vL.x*30.); float st=vnoise(vec3(q.x*8.,q.y*1.6,q.z*8.)+f*2.);
        float bl=smoothstep(.36,.95,v*.72+f*.42+(st-.5)*.22+seam*.14); vec3 deep=mix(T*T,vec3(1.,.62,.62)*T*T,.35);
        float tt=dot(q,vw), dd=dot(q-vw*tt,q-vw*tt); float core=exp(-dd*2.6), hot=exp(-dd*9.);
        
        // 里头点着灯的果肉：芯最亮、越往边越饱和越暗，腮红一侧重一侧轻，桃缝压得住，绒毛在边上勾一道
        float sat=1.-min(T.r,min(T.g,T.b))/max(T.r,max(T.g,T.b)); vec3 T2=T*mix(T,vec3(.92),smoothstep(.75,.95,sat)); vec3 rose=mix(T2,mix(vec3(.86,.34,.36)*dot(T,vec3(.4)),T2*.6,smoothstep(.75,.95,sat)),.45); float thick=pow(nv,1.35);
        vec3 c=mix(rose*.20,mix(T2,rose,bl*.70)*.36,thick); c+=T2*core*.34+mix(T,mix(vec3(1.),vec3(1.,.45,.14),smoothstep(.75,.95,sat)),.4)*hot*mix(.85,.5,smoothstep(.75,.95,sat)); c*=1.-seam*.62*smoothstep(.04,.2,v)*(1.-.35*hot); c*=.90+.18*st;
        c=mix(c,vec3(.46,.60,.26)*(.12+.45*thick),(1.-smoothstep(.02,.20,v))*.6); c*=mix(.55,1.,smoothstep(.0,.30,v));
        float fz=vnoise(q*90.)*(1.-smoothstep(.004,.012,px)), sp=smoothstep(.80,.92,vnoise(q*26.+5.))*(1.-smoothstep(.01,.03,px)); c+=T*sp*.10*thick; c+=mix(T,vec3(1.),.5)*pow(1.-nv,3.6)*(.30+.55*fz); c*=.92+.16*fz; c+=vec3(.55,.68,1.)*pow(clamp(N.y*.7+N.x*-.35+N.z*.25,0.,1.),5.)*.13;
        col=c*k*mix(1.75,1.35,smoothstep(.75,.95,sat)); }
      else if(part<2.5&&part>1.5){ float e=abs(vUv.x-.5)*2.; float mid=exp(-e*e*160.); float side=pow(max(0.,.5+.5*sin((vUv.y*13.-e*2.6)*6.2831)),6.)*(1.-smoothstep(.01,.05,px)); float fr=.5+.5*dot(N,vec3(0.,-1.,0.)); vec3 lf=mix(vec3(.20,.34,.27),vec3(.62,.78,.62),fr*.7); col=(lf*T*(.25+.9*fr)+mid*.22+side*.07)*k*.9+pow(1.-nv,3.)*.12*T; }
      else { float s=vnoise(vec3(q.x*2.2,q.y*9.,q.z*9.))*.7+.3*vnoise(vec3(q.x*7.,q.y*30.,q.z*30.)); vec3 b=mix(vec3(.42,.46,.56),vec3(.86,.89,.95),smoothstep(.2,.8,s)); float under=.5-.5*N.y; col=b*(.16+.5*under*k+.2*pow(1.-nv,2.))*mix(vec3(1.),T,.6); if(part>2.5){ float e=smoothstep(.93,1.,max(vBake.w,1.-vBake.w)); col+=vec3(.9,.95,1.)*e*(.5+.6*s); col+=b*.22+vec3(.7,.8,1.)*pow(s,8.)*.8; } }
      col*=uInt;` });
  const halo = () => fx({ uniforms: { uBreath: { value: 1 }, uHalo: { value: 1 }, uGrain: { value: 1 }, uSolo: { value: 0 } }, fog: 1, vdecl: ATTR + 'uniform float uGrain,uSolo;', decl: 'varying vec4 vC; varying vec4 vL; uniform float uHalo;',
    vs: `${PX} float k=aC.a*breath(aS.x); float R=aP.w; float g=max(R,wpp*1.15*uGrain); vec4 mv=viewMatrix*modelMatrix*vec4(aP.xyz,1.); float S=g*5.5; vC=vec4(aC.rgb,k); vL=vec4(g/S, clamp(R/g,0.,1.), smoothstep(.7,3.,R/wpp)*(1.-uSolo), aS.x); if(aC.a<.004) S=0.; vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); vec3 fw=normalize(cameraPosition-(modelMatrix*vec4(aP.xyz,1.)).xyz); p=aP.xyz+(r*position.x+u*position.y)*S+fw*R*1.3;`,
    fs: `float d=length(vPos.xy); if(d>1.) discard; float e=1.-d; e*=e; float g=vL.x; float gl=(exp(-d*7.)*e*.30+exp(-d*2.6)*e*.045)*mix(1.,mix(.12,1.,smoothstep(.45,1.15,d/g)),vL.z); float grain=exp(-d*d/(g*g)*1.1)*(1.-vL.z)*(.5+.5*vL.y)*2.6; vec3 T=vC.rgb; T=mix(T,vec3(1.,.34,.10),.7*smoothstep(.75,.95,1.-min(T.r,min(T.g,T.b))/max(T.r,max(T.g,T.b)))); col=(T*gl*1.5*uHalo+mix(T,vec3(1.),.35)*grain)*vC.a; a=1.;` });
  const cone = () => fx({ side: THREE.BackSide, fog: 1, uniforms: { uBreath: { value: 1 }, uCone: { value: 1 }, uDust: { value: 1 } }, vdecl: ATTR + 'varying vec3 vQ; varying vec3 vO; varying vec4 vG;', decl: 'varying vec4 vC; varying vec4 vL; varying vec3 vQ; varying vec3 vO; varying vec4 vG; uniform float uCone,uDust;',
    vs: /* glsl */`{ ${PX} float len=aL.x, w=max(aL.y,wpp*1.5), r0=max(aL.z,wpp*.45); float on=aC.a*aL.w; vC=vec4(aC.rgb,aC.a*breath(aS.x)*mix(1.,(aL.y+wpp*.5)/(w+wpp*.5),.6)); float s0=r0/w; float y=-position.y; float r=mix(s0,1.,y); p=vec3(position.x*r,y,position.z*r); vQ=p; vec3 o=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-aP.xyz; vO=vec3(o.x/w,-o.y/len,o.z/w); vG=vec4(s0,len/w,aL.w*1.12,aS.x);
      p=aP.xyz+vec3(p.x*w,-y*len,p.z*w); if(on<.004) p=aP.xyz; vL=vec4(w/wpp,aP.w,0.,0.); }`,
    fs: /* glsl */`float s0=vG.x, s=1.-s0; vec3 ro=vO, rd=vQ-vO; float A=dot(rd.xz,rd.xz)-s*s*rd.y*rd.y, R0=s0+s*ro.y, B=dot(ro.xz,rd.xz)-s*rd.y*R0, C=dot(ro.xz,ro.xz)-R0*R0; if(abs(A)<1e-6) A=A<0.?-1e-6:1e-6;
      float D=B*B-A*C; if(A>0.&&D<=0.) discard; float sq=sqrt(max(D,0.)); float ta=(-B-sq)/A, tb=(-B+sq)/A; float t0=min(ta,tb), t1=max(ta,tb); if(A<0.){ if(rd.y>0.){ t0=t1; t1=1e4; } else { t1=t0; t0=-1e4; } }
      float iy=abs(rd.y)<1e-6?1e6:1./rd.y; float c0=(0.-ro.y)*iy, c1=(1.-ro.y)*iy; t0=max(max(t0,min(c0,c1)),0.); t1=min(t1,max(c0,c1)); if(t1<=t0) discard;
      float ch=length(rd*vec3(1.,vG.y,1.))*(t1-t0); ch=ch/(1.+ch*.55); float sum=0.; float mo=0.; float near=smoothstep(30.,140.,vL.x)*uDust;
      for(int i=0;i<5;i++){ float t=mix(t0,t1,(float(i)+.5)/5.); vec3 q=ro+rd*t; float y=clamp(q.y,0.,1.); float R=s0+s*y; vec2 e=q.xz/R; float r2=min(dot(e,e),1.); float ax=(.42+.58*pow(1.-y,1.5))/pow(R+.05,.55)*.72; ax*=1.+.7*smoothstep(.80,.98,y); ax*=1.-smoothstep(vG.z-.12,vG.z,y); float body=(1.-r2); body*=body; float d=body*.62+exp(-r2*7.)*.75;
        float sh=1.; if(near>0.) sh=mix(1.,.55+.9*vnoise2(e*2.6+vG.w*70.+uTime*.05),near*.8); sum+=d*sh*ax; }
      if(near>0.){ float t=mix(t0,t1,.5); vec3 q=ro+rd*t; float R=s0+s*q.y; vec3 g=vec3(q.x*7.,q.y*vG.y*7.-uTime*.12+vG.w*9.,q.z*7.); vec3 id=floor(g); vec3 h=h33(id+vG.w*13.); vec3 f=fract(g)-.5-(h-.5)*.7; float dd=length(cross(f,normalize(rd*vec3(1.,vG.y,1.)))); mo=exp(-dd*dd*420.)*step(.80,h.x)*(.4+.6*sin(uTime*1.3+h.y*30.)); mo*=max(0.,1.-dot(q.xz,q.xz)/(R*R)); }
      float sat=smoothstep(.75,.95,1.-min(vC.r,min(vC.g,vC.b))/max(vC.r,max(vC.g,vC.b))); vec3 T=mix(mix(vC.rgb,vec3(dot(vC.rgb,vec3(.33))),.30),vec3(1.,.33,.10),sat); col=T*(sum/5.*ch*.42+max(mo,0.)*near*1.1)*vC.a*uCone; a=1.;` });
  return (MATS = { body, halo, cone });
}
const quad = (() => { let g; return () => (g ??= new THREE.PlaneGeometry(2, 2)); })();
const inst = (g, at) => { const q = new THREE.InstancedBufferGeometry(); q.index = g.index; for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); for (const k in at) q.setAttribute(k, at[k]); return q; };

/**
 * 一批桃灯。items: [{ p:[x,y,z], s 桃的半径（米）, tint, len 光锥长, w 锥底半宽, k 亮度倍率, seed }]
 * body:false 只留光晕与光锥（几百米外的大批灯用它，省面）
 * detail 0 远（几十面）1 中（默认）2 特写；twig 带一小截断枝；cone 是否投光锥
 * set({ k 总亮度, cone 光锥强度 0..1, breath 呼吸 0..1, halo 光晕 0..2, dust 锥内尘埃, each:(i)=>0..1 逐颗在不在, drop:(i)=>0..1 光锥落下多少, move:(i,out)=>{} 改位置, count })
 */
export function lamps({ items = [], twig = false, cone = true, detail = 1, body = true } = {}) {
  const n = Math.max(1, items.length), M = mats(), root = new THREE.Group(), dyn = (k) => new THREE.InstancedBufferAttribute(new Float32Array(n * k), k).setUsage(THREE.DynamicDrawUsage), at = { aP: dyn(4), aC: dyn(4), aL: dyn(4), aS: dyn(4) }, R = rng(items.length * 7 + 3);
  items.forEach((o, i) => { const c = tcol(o.tint), s = o.s ?? 0.15, j = 0.92 + R() * 0.16; at.aP.setXYZW(i, ...(o.p.isVector3 ? o.p.toArray() : o.p), s); at.aC.setXYZW(i, c.r * j, c.g, c.b * (2 - j), o.k ?? 1); at.aL.setXYZW(i, o.len ?? 10, o.w ?? 1, s * 0.55, 1); at.aS.setXYZW(i, o.seed ?? R(), 0, 0, 0); });
  const mb = M.body(), mh = M.halo(), mc = cone ? M.cone() : null, add = (g, m, order) => { const q = new THREE.Mesh(inst(g, at), m); q.geometry.instanceCount = items.length; q.frustumCulled = false; q.castShadow = q.receiveShadow = false; q.renderOrder = order; root.add(q); return q; }; mh.uniforms.uSolo.value = body ? 0 : 1;
  const B = body ? add(bodyGeo(detail, twig), mb, 0) : null; if (B) B.userData.inst = { attr: 'aP', r: twig ? 2.6 : 1.3 }; // 逐盏剔除、按远近减面，见 engine/passes.js
  const H = add(quad(), mh, 6), K = cone ? add(shell(), mc, 5) : null, out = V(), base = items.map((o) => o.k ?? 1);
  let dirtyP = false, last = '';
  const api = {
    root, items, mats: { body: mb, halo: mh, cone: mc },
    reset() { root.visible = true; last = ''; for (const m of [mb, mh, mc]) if (m) m.uniforms.uBreath.value = 0.6; mb.uniforms.uK.value = mh.uniforms.uK.value = 1; mh.uniforms.uHalo.value = 1; if (mc) { mc.uniforms.uK.value = 1; mc.uniforms.uCone.value = 1; mc.uniforms.uDust.value = 1; } api.apply({}); },
    apply(o) {
      const A = at.aC.array, L = at.aL.array; for (let i = 0; i < items.length; i++) { A[i * 4 + 3] = base[i] * (o.each ? clamp(o.each(i)) : 1); L[i * 4 + 3] = o.drop ? clamp(o.drop(i)) : 1; }
      at.aC.needsUpdate = at.aL.needsUpdate = true;
      if (o.move || dirtyP) { const P = at.aP.array; for (let i = 0; i < items.length; i++) { const q = items[i].p; q.isVector3 ? out.copy(q) : out.set(q[0], q[1], q[2]); o.move?.(i, out); P[i * 4] = out.x; P[i * 4 + 1] = out.y; P[i * 4 + 2] = out.z; } at.aP.needsUpdate = true; dirtyP = !!o.move; }
    },
    set(o = {}) {
      if (o.k !== undefined) { mb.uniforms.uK.value = o.k; mh.uniforms.uK.value = o.k; if (mc) mc.uniforms.uK.value = o.k; root.visible = o.k > 0.002; }
      if (o.cone !== undefined && K) { mc.uniforms.uCone.value = o.cone; } if (K) K.visible = mc.uniforms.uCone.value > 0.003;
      if (o.breath !== undefined) for (const m of [mb, mh, mc]) if (m) m.uniforms.uBreath.value = o.breath;
      if (o.halo !== undefined) mh.uniforms.uHalo.value = o.halo; if (o.dust !== undefined && mc) mc.uniforms.uDust.value = o.dust; if (o.grain !== undefined) mh.uniforms.uGrain.value = o.grain;
      if (o.count !== undefined) for (const q of [B, H, K]) if (q) q.geometry.instanceCount = Math.min(items.length, o.count);
      if (o.each || o.drop || o.move) api.apply(o); return api;
    },
  };
  return api;
}

// ———————————————————————————————————————————————— 小世界
const WATTR = 'attribute vec4 aP; attribute vec4 aT; attribute vec4 aW; attribute vec3 aC; varying vec3 vCol; varying vec4 vW; varying vec3 vT; varying vec3 vN1; varying float vR;';
const worldMat = () => fx({ add: false, transparent: false, depthWrite: true, side: THREE.DoubleSide, bake: true, uniforms: { uFrost: { value: 0 }, uPool: { value: 1 }, uGain: { value: 1 }, uBelow: { value: 0 } }, vdecl: WATTR + 'uniform float uBelow;', decl: 'varying vec3 vCol; varying vec4 vW; varying vec3 vT; varying vec3 vN1; varying float vR; uniform float uFrost,uPool,uGain;',
  vs: `vCol=aC; vT=aT.rgb; vW=vec4(aW.x,aW.y,aT.a,bake.z); float cs=cos(aW.z), sn=sin(aW.z); mat2 R=mat2(cs,sn,-sn,cs); vR=length(p.xz); if(bake.y>4.5&&bake.y<5.5) p.xz+=vec2(sin(uTime*1.1+p.x*9.+aW.y*40.),cos(uTime*.9+p.z*8.))*.006*smoothstep(0.,.3,p.y); if(bake.y>7.5&&bake.y<8.5){ float h=max(0.,p.y); p.x+=sin(uTime*.9)*.03*h*h; p.z+=sin(uTime*.7+1.)*.02*h*h; } if(bake.y>3.5&&bake.y<4.5) p.y+=.004*sin(p.x*14.+uTime*1.2)*sin(p.z*11.-uTime*.9); vPos=p; vN1=n; p.xz=R*p.xz; n.xz=R*n.xz; { vec3 cq=cameraPosition-(modelMatrix*vec4(aP.xyz,1.)).xyz; float sk=mix(1.,smoothstep(-.10,.03,cq.y/max(length(cq),1e-3)),uBelow); p=aP.xyz+p*aP.w*step(-.5,aT.w)*sk; }`,
  fs: /* glsl */`vec3 N=normalize(vN1), NW=normalize(vNW); if(dot(NW,vView)<0.){ N=-N; NW=-NW; } float P=vBake.y, ao=vBake.x, rn=vBake.z, lit=vW.z; vec3 q=vPos; float fw=length(fwidth(q)); vec2 fu=fwidth(vUv); float nv=clamp(dot(NW,vView),0.,1.);
    vec3 b=vCol; float tex=vnoise(q*22.)*(1.-smoothstep(.015,.05,fw)); float fine=vnoise(q*85.)*(1.-smoothstep(.004,.014,fw)); b*=.72+.36*tex+.24*fine; b=mix(vec3(dot(b,vec3(.3,.55,.15))),b,.82)*.92;
    vec3 L=normalize(vec3(-.85,2.1,.45)-q*.6); float nl=dot(N,L); float dif=pow(clamp(nl,0.,1.),1.25)*.95+.07*smoothstep(-.6,.6,nl); float pool=mix(1.,(.05+.95*smoothstep(1.06,.12,vR)),uPool); float up=clamp(N.y,0.,1.);
    float spec=0.; vec3 em=vec3(0.); float roof=step(.5,P)*step(P,1.5), win=step(2.5,P)*step(P,3.5), wat=max(step(3.5,P)*step(P,4.5),smoothstep(.45,.55,vBake.w)), spr=step(7.5,P)*step(P,8.5), bir=step(6.5,P)*step(P,7.5);
    if(roof>.5){ float tl=(.5+.5*sin(vUv.x*6.2831*1.2))*(1.-smoothstep(.10,.32,fu.x*1.2)); float rw=fract(vUv.y*2.4+rn); b*=.74+.42*tl; b*=.86+.2*smoothstep(0.,.25,rw); }
    if(bir>.5){ vec2 g=vUv; vec3 fe=lin(g*vec2(1.,1.)); float ld=1.-smoothstep(.15,.5,length(fu)); if(rn<.9){ b*=mix(1.,.72+.42*fe.x,ld*.8); b=mix(b,b*.55,fe.y*ld*.5); } }
    if(spr>.5){ float md=abs(vUv.x-.5); float vn=exp(-md*md*900.)+.5*pow(max(0.,sin((vUv.y*9.-md*5.)*6.2831)),8.)*(1.-smoothstep(.004,.02,fw)); if(rn>.5) b*=1.+.5*vn; }
    if(wat>.5){ float w1=vnoise(vec3(q.xz*9.,uTime*.35)), w2=vnoise(vec3(q.xz*23.,uTime*.6)); float gl=pow(clamp(1.-abs(w1+w2*.5-.75)*2.6,0.,1.),7.); vec3 hw=normalize(L+vec3(vView.x,vView.y,vView.z)); spec=gl*.20+pow(1.-nv,4.)*.35+pow(clamp(hw.y+(w2-.5)*.10,0.,1.),60.)*.9; b*=.7+.6*w1; }
    vec3 Lc=vT*lit; vec3 c=b*Lc*dif*pool*ao*2.35*uGain; c+=b*Lc*pool*.07*ao; c+=b*lit*vec3(.030,.045,.085)*(.35+.65*up)*ao*uGain; c+=Lc*spec*pool*wat; if(spr>.5) c+=b*Lc*pool*(.45+.9*clamp(-nl+.3,0.,1.)); if(P>4.5&&P<5.5) c+=b*Lc*pool*.18;
    c+=vT*lit*pool*pow(1.-nv,3.)*.10*step(P,7.5);
    if(win>.5){ float fl=.86+.14*sin(uTime*(1.1+rn*2.)+rn*60.); vec2 g=abs(fract(vUv*vec2(2.,3.))-.5); float bar=smoothstep(.47,.42,max(g.x,g.y)); bar=mix(bar,.8,smoothstep(.1,.4,length(fu)*3.)); vec3 warm=vec3(1.,.80,.42); float who=step(.12,rn); c=warm*(2.5*fl*bar+.3)*lit*who+b*.012; }
    c+=vT*lit*(.035+.10*pow(1.-nv,2.))*smoothstep(.1,-.5,N.y)*mix(.6,1.,ao);
    // 灯灭之后：霜落在朝天的面上，屋顶最白；轮廓留一点冷光
    float cold=1.-clamp(lit*1.3,0.,1.); float fr=mix(.35,1.,uFrost)*cold; float cap=smoothstep(.25,.8,N.y+.25*tex)*(.35+.65*fine+.3*roof); vec3 ice=vec3(.34,.50,.74);
    c+=cold*b*vec3(.035,.05,.085)*(.4+.6*up)*ao; c+=ice*fr*cap*(.050+.34*roof)*ao*mix(.35,1.,uFrost); c+=ice*fr*pow(1.-nv,2.5)*(.06+.10*roof);
    col=c;` });
const smokeMat = () => fx({ add: false, uniforms: { uSmoke: { value: 1 } }, vdecl: 'attribute vec4 aP; attribute vec4 aT; attribute float aLit; varying vec4 vT; varying float vLit;', decl: 'varying vec4 vT; varying float vLit; uniform float uSmoke;',
  vs: 'vT=aT; vLit=aLit; { vec3 c=aP.xyz; vec3 toC=cameraPosition-(modelMatrix*vec4(c,1.)).xyz; vec3 sd=normalize(vec3(toC.z,0.,-toC.x)+vec3(1e-5,0.,0.)); float y=uv.y; float w=aP.w*(.035+.20*y); float sw=sin(uTime*.5+aT.w*30.+y*3.)*.10*y*y+.22*y*y; p=c+vec3(0.,y*aP.w*1.15,0.)+vec3(sw,0.,sw*.4)*aP.w+sd*(uv.x-.5)*2.*w; }',
  fs: 'float y=vUv.y, x=(vUv.x-.5)*2.; float n=vnoise(vec3(x*1.3+vT.w*40.,y*5.-uTime*.55,uTime*.12)), m=vnoise(vec3(x*3.+n*2.,y*12.-uTime*.9,vT.w*9.)); float e=x+(n-.5)*1.1*y; float d=exp(-e*e*4.5)*smoothstep(0.,.08,y)*pow(1.-y,1.3)*(.45+.8*m); a=d*.42*vLit*uSmoke; col=vT.rgb*vLit*.55;' });

/**
 * 光锥尽头的小世界。items: [{ p, kind:'cun'|'tian'|'dao'|'an'|'niao'|'cao', s 半径（米）, seed, yaw, tint 照它那颗桃的颜色 }]
 * body:false 只留光晕与光锥（几百米外的大批灯用它，省面）
 * detail 0 远（一两百面）1 中 2 特写；variants 每种样子做几个不同的造型
 * set({ lit 总亮 0..1, frost 屋顶结霜, smoke 炊烟, pool 光池收边 0..1, gain, below 1=高过镜头的世界缩没（只会看见黑底，难看）, each:(i)=>0..1 逐个亮暗（负数=整个不画） })
 */
export function worlds({ items = [], detail = 0, variants = detail ? 1 : 2, smoke = true } = {}) {
  const root = new THREE.Group(), groups = {}, u = { lit: 1 }, mat = worldMat(), R = rng(items.length + 11);
  items.forEach((o, i) => { const kind = o.kind || 'cun', v = detail ? o.seed ?? 1 : ((o.seed ?? i) % variants) + 1, k = kind + '|' + v; (groups[k] ??= { kind, seed: v, ids: [] }).ids.push(i); });
  const P3 = (p) => (p.isVector3 ? p.toArray() : p), parts = [], SP = [], ST = [], SI = [];
  for (const k in groups) {
    const G = groups[k], g = miniGeo(G.kind, G.seed, detail), n = G.ids.length, aP = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), aT = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage), aW = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    G.ids.forEach((i, j) => { const o = items[i], c = tcol(o.tint || 'bai').lerp(new THREE.Color(1, 0.97, 0.9), o.tint === 'home' ? 0 : 0.35), s = o.s ?? 1.5, yaw = o.yaw ?? R() * TAU; aP.setXYZW(j, ...P3(o.p), s); aT.setXYZW(j, c.r, c.g, c.b, 1); aW.setXYZW(j, s, R(), yaw, 0);
      for (const q of (g.userData.smoke || []).slice(0, detail ? 3 : 1)) { const cs = Math.cos(yaw), sn = Math.sin(yaw), [x, y, z] = P3(o.p); SP.push(x + (q[0] * cs - q[2] * sn) * s, y + q[1] * s, z + (q[0] * sn + q[2] * cs) * s, s * (detail ? 0.75 : 1)); ST.push(0.72, 0.8, 0.9, R()); SI.push(i); } });
    const m = new THREE.Mesh(inst(g, { aP, aT, aW }), mat); m.geometry.instanceCount = n; m.frustumCulled = false; root.add(m); parts.push({ m, aT, ids: G.ids });
  }
  let sm = null, sa = null; if (smoke && SI.length) { sa = new THREE.InstancedBufferAttribute(new Float32Array(SI.length), 1).setUsage(THREE.DynamicDrawUsage); const mt = smokeMat(); sm = new THREE.Mesh(inst(new THREE.PlaneGeometry(1, 1, 1, 8), { aP: new THREE.InstancedBufferAttribute(new Float32Array(SP), 4), aT: new THREE.InstancedBufferAttribute(new Float32Array(ST), 4), aLit: sa }), mt); sm.geometry.instanceCount = SI.length; sm.frustumCulled = false; sm.renderOrder = 4; root.add(sm); }
  let each = null, lit = 1; const val = (i) => { const e = each ? each(i) : 1; return e < 0 ? -1 : clamp(lit * clamp(e)); };
  const push = () => { for (const p of parts) { p.ids.forEach((i, j) => { p.aT.array[j * 4 + 3] = val(i); }); p.aT.needsUpdate = true; } if (sm) { SI.forEach((i, j) => { sa.array[j] = Math.max(0, val(i)); }); sa.needsUpdate = true; } };
  const api = {
    root, items, mat,
    reset() { lit = 1; each = null; const q = mat.uniforms; q.uFrost.value = 0.6; q.uPool.value = 1; q.uGain.value = 1; q.uBelow.value = 0; q.uK.value = 1; if (sm) { sm.material.uniforms.uSmoke.value = 1; sm.visible = true; } root.visible = true; push(); },
    set(o = {}) { const q = mat.uniforms; if (o.frost !== undefined) q.uFrost.value = o.frost; if (o.pool !== undefined) q.uPool.value = o.pool; if (o.gain !== undefined) q.uGain.value = o.gain; if (o.below !== undefined) q.uBelow.value = o.below; if (o.smoke !== undefined && sm) { sm.material.uniforms.uSmoke.value = o.smoke; sm.visible = o.smoke > 0.01; } if (o.lit !== undefined) lit = o.lit; if (o.each) each = o.each; if (o.lit !== undefined || o.each) push(); return api; },
  };
  return api;
}
export { miniGeo, PART };
