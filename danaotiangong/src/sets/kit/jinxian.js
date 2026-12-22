// 金线：金箍棒在远处看就是一道光。朝向镜头的长条，芯白、晕金，远了也不细过一像素。金要偏黄，不许偏橘。
import { YUNLEI } from './dinghai.js';
import * as THREE from 'three';
import { fx, mesh } from '../../engine/mat.js';
import { rng } from '../../lib/util.js';

export function goldLine({ order = 8 } = {}) {
  const g = new THREE.PlaneGeometry(2, 1, 1, 60); g.translate(0, 0.5, 0);
  const u = { uA: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector3(0, 1, 0) }, uW: { value: new THREE.Vector4(1, 1, 0, 0) }, uE: { value: new THREE.Vector4(0, 0, 0, 0) }, uGc: { value: new THREE.Color(1, 0.7, 0.2) } };
  // uW: 半宽, 亮度, 流动速度, 晕的倍数；uE: 起端渐隐长度(占比), 末端渐隐, 尖头亮度, 锋利(0 柔 1 硬边)
  const m = fx({ side: THREE.DoubleSide, uniforms: u, vdecl: 'uniform vec3 uA,uB; uniform vec4 uW;', decl: 'uniform vec4 uW,uE; uniform vec3 uGc,uA,uB;',
    vs: 'vec3 ax=uB-uA; float L=max(length(ax),1e-3); vec3 c=mix(uA,uB,position.y); vec3 f=cameraPosition-c; float D=length(f); vec3 s=cross(ax/L,f/max(D,1e-3)); s/=max(length(s),1e-3); float hw=max(uW.x*(1.+uW.w),D*.0045); p=c+s*hw*position.x;',
    fs: 'float x=abs(vUv.x*2.-1.), y=vUv.y; float wd=max(uW.x*(1.+uW.w),length(cameraPosition-vWPos)*.0045); float core=max(uW.x/wd,.16); float r=x/core; float body=1.-smoothstep(mix(.55,.90,uE.w),mix(1.05,1.,uE.w),r); float fl=.75+.5*vnoise(vec3(y*length(uB-uA)/max(uW.x*7.,.05)-uTime*uW.z,1.,r)); float ed=smoothstep(0.,max(uE.x,1e-4),y)*(1.-smoothstep(1.-max(uE.y,1e-4),1.,y)); float halo=pow(1.-x,3.)*.20+exp(-r*.75)*.36*(1.-x); float tip=uE.z*exp(-(1.-y)*length(uB-uA)/max(uW.x*10.,.02)); col=(mix(uGc,vec3(1.,.93,.74),body*.75)*body*1.9*fl+uGc*halo*(1.+tip*2.))*uW.y*ed*(1.+tip*2.); a=1.;' });
  const root = mesh(g, m, { cast: false, receive: false, cull: false, order }); root.visible = false;
  /** a→b 两端，w 半径（米），k 亮度，halo 晕宽倍数，fade:[起端,末端] 渐隐占比，tip 尖头亮度，speed 流光，sharp 0..1 边缘锋利 */
  return { root, u, set({ a, b, w = 1, k = 1, halo = 7, fade = [0, 0], tip = 0, speed = 2, sharp = 0, col = 0xffdb7c }) { root.visible = k > 0.002; u.uA.value.set(...a); u.uB.value.set(...b); u.uW.value.set(w, k, speed, halo); u.uE.value.set(fade[0], fade[1], tip, sharp); u.uGc.value.set(col); } };
}

/** 冲天那一路上掠过的东西：竖着拉长的星、一层层横着的星云（金线一一穿过）。set({ at:[x,z], y 镜头高度, k, stretch 拉长几米, neb 星云亮度 }) */
export function climb() {
  const root = new THREE.Group(), r = rng(41), n = 620, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const A = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const a = r() * 6.2832, d = 30 + 190 * r() ** 0.9; A.set([Math.cos(a) * d, r() * 900, Math.sin(a) * d, r()], i * 4); } g.setAttribute('a0', new THREE.InstancedBufferAttribute(A, 4)); g.instanceCount = n;
  const u = { uP: { value: new THREE.Vector4() }, uS: { value: new THREE.Vector4(1, 1, 0, 0) } };
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: u, vertexShader: 'attribute vec4 a0; uniform vec4 uP,uS; varying vec2 q; varying vec3 vc; void main(){ vec3 c=vec3(uP.x+a0.x,uP.y+mod(a0.y-uP.y,900.)-220.,uP.z+a0.z); float D=distance(cameraPosition,c); vec3 f=normalize(cameraPosition-c); vec3 X=normalize(cross(vec3(0.,1.,0.),f)); float w=max(.03+.05*a0.w*a0.w,D*.0030); float L=uS.y*(.4+a0.w)+w*2.; vec3 p=c+X*position.x*w+vec3(0.,(position.y-.5)*L,0.); q=vec2(position.x,position.y*2.-1.); vc=mix(vec3(.65,.85,1.),vec3(1.,.90,.70),step(.7,fract(a0.w*7.)))*uS.x*(.3+1.5*a0.w*a0.w)*smoothstep(680.,300.,D)*smoothstep(16.,60.,D); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }', fragmentShader: 'varying vec2 q; varying vec3 vc; void main(){ float a=(1.-abs(q.x)); a*=a*(1.-q.y*q.y); gl_FragColor=vec4(vc*a,1.); }' });
  const st = new THREE.Mesh(g, m); st.frustumCulled = false; root.add(st);
  const neb = []; [[260, 0x2a58d8, 0x18a8b8, 340], [520, 0x7a36c8, 0x2a50d0, 420], [900, 0x18a0a8, 0x5a40d0, 520], [1500, 0x9a48c0, 0x2868d8, 700], [2300, 0x3aa8d8, 0xd8c890, 900]].forEach(([y, c1, c2, R], i) => { const d = new THREE.CircleGeometry(1, 64); d.rotateX(-Math.PI / 2); const f = fx({ side: THREE.DoubleSide, uniforms: { uA: { value: new THREE.Color(c1) }, uB: { value: new THREE.Color(c2) }, uN: { value: 1 }, uSd: { value: i * 7.3 } }, decl: 'uniform vec3 uA,uB; uniform float uN,uSd;', fs: 'vec2 q=vPos.xz; float r=length(q); vec2 w=q*3.; w+=vec2(vnoise2(w*1.3+uSd),vnoise2(w*1.3+uSd+9.))*1.6; float a1=fbm2(w+uSd), a2=1.-abs(vnoise2(w*3.1+a1*3.+uSd)*2.-1.); float hole=smoothstep(.0,.10,r); float k=smoothstep(.38,.78,a1)*(.45+.9*a2*a2)*(1.-smoothstep(.35,1.,r)); col=mix(uA,uB,smoothstep(.3,.7,vnoise2(w*.8+3.)))*k*uN*(.35+.65*hole)+vec3(1.,.75,.35)*exp(-r*46.)*.55*uN; col*=smoothstep(6.,70.,distance(cameraPosition,vWPos)); a=1.;' }); const o = mesh(d, f, { cast: false, receive: false, order: 2 }); o.scale.setScalar(R); o.rotation.z = 0.12 * Math.sin(i * 2.1); root.add(o); neb.push([o, y, f]); });
  return { root, set({ at = [0, 0], y = 0, k = 1, stretch = 1, neb: nk = 0.6 }) { u.uP.value.set(at[0], y, at[1], 0); u.uS.value.set(k, stretch, 0, 0); for (const [o, ny, f] of neb) { o.position.set(at[0], ny, at[1]); f.uniforms.uN.value = nk * k; } } };
}

/**
 * 冲天那根棍的近身样子（2-4）：k＝0 时是一根静着的乌铁棍，k 往上走，金从底下往上烧，同时顶出气锥；之后看得见棍身上的云纹往下飞驰，越快越拉成一道道金丝；棍尖顶开空气，拖出一顶气锥和一圈圈推开的气环。
 * set({ at:[x,z] 棍的轴心, y0 棍底, y1 棍尖, r 半径, scroll 纹路已滑过的米数, sp 0..1 速度感, k 气锥强度, t 镜头秒 })
 */
export function rushStaff() {
  const root = new THREE.Group(); root.visible = false; const u = { uAt: { value: new THREE.Vector4() }, uQ: { value: new THREE.Vector4(0.05, 0, 0, 0) }, uTt: { value: 0 } };
  const cy = new THREE.CylinderGeometry(1, 1, 1, 48, 160, true); cy.translate(0, 0.5, 0); { const P = cy.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, 1 - (1 - P.getY(i)) ** 2.2); } // 靠近棍尖一头分得密
  const D = 'uniform vec4 uAt,uQ; uniform float uTt; varying vec3 vQ;';
  const body = mesh(cy, fx({ add: false, transparent: false, depthWrite: true, fog: 0, uniforms: u, vdecl: D, vs: 'float yy=mix(uAt.z,uAt.w,p.y); vQ=vec3(p.x,yy,p.z); float cap=smoothstep(uAt.w,uAt.w-uQ.x*1.2,yy); p=vec3(uAt.x+p.x*uQ.x*(.25+.75*sqrt(cap)),yy,uAt.y+p.z*uQ.x*(.25+.75*sqrt(cap)));', decl: D + YUNLEI + 'uniform vec3 uKeyDir,uKeyCol;',
    fs: `vec3 n=normalize(vec3(vQ.x,0.,vQ.z)); float nv=clamp(dot(n,vView),0.,1.); float dist=length(cameraPosition-vWPos); float sp=uQ.z, fy=mix(2.6,.42,sp)/max(uQ.x*14.,.55); vec3 q=vec3(n.x*1.5,(vQ.y+uQ.y)*fy,n.z*1.5);
      q.xz+=(vnoise(q*vec3(1.6,.9,1.6)+3.)-.5)*1.1; float b=sin((vnoise(q*1.7)*2.+vnoise(q*3.9+7.)*.7)*15.); float ln=smoothstep(.35,.75,b), ed=1.-smoothstep(.0,.35,abs(b-.45)); /* 嵌金云纹：宽窄不一的金线绕着乌金底子走 */
      float ring=smoothstep(.93,.985,abs(sin((vQ.y+uQ.y)*fy*.62))); float st=pow(vnoise(vec3(atan(n.z,n.x)*9.,(vQ.y+uQ.y)*.10*fy,uTt*3.)),5.)*sp; vec3 r=reflect(-vView,n); float env=.12+.5*pow(clamp(r.y*.5+.5,0.,1.),3.)+.9*smoothstep(.80,.97,dot(r,normalize(uKeyDir+vec3(0.,.2,0.)))); 
      vec3 gd=vec3(1.,.74,.30), dk=vec3(.10,.065,.03); col=mix(dk,gd*.75,max(ln,ring)*.9)*(env+.10)*2.2+gd*(ed*.5+ln*.30+ring*.6)*(.35+1.3*sp)+vec3(1.,.92,.7)*st*7.; col+=gd*pow(1.-nv,3.)*(.5+1.2*sp); col=mix(col,vec3(1.,.90,.64)*2.6,smoothstep(8.,90.,dist)*.9); col+=vec3(1.,.93,.75)*4.*smoothstep(uQ.x*9.,0.,uAt.w-vQ.y)*(.4+sp); 
      /* 起手是一根乌铁（中段一截云雷纹、梢上一道金箍，与别处同一根棍）；开始长的那一下，金从手底下往上烧，烧到哪儿哪儿变金，火线一道白 */
      float lit=uQ.w, F=mix(uAt.z-uQ.x*4.,uAt.w+uQ.x*16.,lit), d=(vQ.y-F)/uQ.x; if(d>-9.){ float an=atan(n.x,n.z)/6.2831853, u1=uAt.w-vQ.y, wy=fwidth(vQ.y)/uQ.x; float mid=smoothstep(.2,0.,abs(vQ.y-uAt.w+uQ.x*24.)/uQ.x-9.5); vec2 h=vec2(an*2.,vQ.y*2.36/(6.2831853*uQ.x)); float pw=wy*.376, lk=smoothstep(1.5,3.2,.09/max(pw,1e-5)); /* 与 wukong_gear.js 同一套纹样、同一个淡法 */ float lei=(yunlei(h,.045,clamp(pw*.6,.008,.05))*lk+.20*(1.-lk))*mid; float cap=smoothstep(uQ.x*5.9,uQ.x*5.6,u1);
        float str=.10*pow(1.-nv,1.5)+.55*pow(clamp(dot(normalize(vView+normalize(uKeyDir)),n),0.,1.),40.)+.25*smoothstep(.86,.97,dot(r,normalize(vec3(-.8,.25,.3)))); vec3 fe=vec3(.020,.022,.028)*(.6+env*2.)+vec3(.55,.75,.95)*(str*.55+.35*pow(1.-nv,5.)); fe=mix(fe,gd*(env*1.1+.10)*.85+gd*str,max(lei*.8,cap*(.75+.25*step(.12,abs(fract(u1/uQ.x*.52)-.5)))));
        fe+=vec3(1.,.90,.62)*(3.2*exp(-abs(d)*.55)+.9*exp(-max(d,0.)*.16))*smoothstep(0.,.04,lit)*smoothstep(1.,.9,lit); col=mix(col,fe,smoothstep(-1.2,.6,d)); }
      a=1.;` }), { cast: false, receive: false, order: 0 });
  // 气锥
  const cg = new THREE.CylinderGeometry(1, 1, 1, 64, 24, true); cg.translate(0, 0.5, 0); const cone = mesh(cg, fx({ side: THREE.DoubleSide, fog: 0, uniforms: u, vdecl: D, vs: 'float s=1.-p.y; vQ=vec3(atan(p.z,p.x),s,0.); float R=uQ.x*1.6+pow(s,.62)*uQ.x*24.; vec2 d2=normalize(p.xz); p=vec3(uAt.x+d2.x*R,uAt.w+uQ.x*5.-s*uQ.x*70.,uAt.y+d2.y*R); n=normalize(vec3(d2.x,.35,d2.y));', decl: D,
    fs: 'float s=vQ.y; vec2 ca=vec2(cos(vQ.x),sin(vQ.x)); float nv=abs(dot(normalize(vNW),vView)); float w=vnoise(vec3(ca*5.,s*3.-uTt*9.))*.6+vnoise(vec3(ca*16.,s*4.-uTt*14.))*.4; col=vec3(.55,.86,1.)*(pow(1.-nv,2.4)*1.1+.10)*pow(smoothstep(.36,.86,w),1.4)*pow(1.-s,1.5)*smoothstep(0.,.04,s)*uQ.w*1.5; a=1.;' }), { cast: false, receive: false, order: 7 });
  // 气环：一圈圈从棍尖往下、往外推开
  const N = 7, pos = [], ai = [], ix = []; for (let i = 0; i < N; i++) for (let j = 0; j <= 72; j++) { for (let k = 0; k < 2; k++) { pos.push(Math.cos((j / 72) * 6.28318), k, Math.sin((j / 72) * 6.28318)); ai.push(i / N); } if (j < 72) { const b = i * 146 + j * 2; ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); rg.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3)); rg.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); rg.setAttribute('aI', new THREE.Float32BufferAttribute(ai, 1)); rg.setIndex(ix);
  const rings = mesh(rg, fx({ side: THREE.DoubleSide, fog: 0, uniforms: u, vdecl: D + 'attribute float aI;', vs: 'float ph=fract(uTt*1.7+aI); vQ=vec3(atan(p.z,p.x),p.y,ph); float R=uQ.x*2.+pow(ph,.75)*uQ.x*34.; R*=1.+p.y*(.42+.30*ph); p=vec3(uAt.x+p.x*R,uAt.w-ph*uQ.x*110.-p.y*uQ.x*(2.+5.*ph),uAt.y+p.z*R); n=vec3(0.,1.,0.);', decl: D,
    fs: 'float e=sin(3.1416*vQ.y); vec2 ca=vec2(cos(vQ.x),sin(vQ.x)); float w=smoothstep(.30,.80,vnoise(vec3(ca*3.,vQ.z*3.+uTt))*.65+vnoise(vec3(ca*13.,vQ.y*2.+vQ.z*5.))*.35); col=vec3(.34,.80,1.)*e*e*w*smoothstep(0.,.08,vQ.z)*pow(1.-vQ.z,1.6)*uQ.w*.36; a=1.;' }), { cast: false, receive: false, order: 7 });
  for (const m of [body, cone, rings]) { m.frustumCulled = false; root.add(m); }
  return { root, set({ at = [0, 0], y0 = 0, y1 = 10, r = 0.05, scroll = 0, sp = 0, k = 1, t = 0 }) { root.visible = true; u.uAt.value.set(at[0], at[1], y0, y1); u.uQ.value.set(r, scroll, sp, k); u.uTt.value = t; cone.visible = rings.visible = k > 0.01; } };
}
