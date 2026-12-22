// 金线：金箍棒在远处看就是一道光。朝向镜头的长条，芯白、晕金，远了也不细过一像素。金要偏黄，不许偏橘。
import * as THREE from 'three';
import { fx, mesh } from '../../engine/mat.js';
import { rng } from '../../lib/util.js';

export function goldLine({ order = 8 } = {}) {
  const g = new THREE.PlaneGeometry(2, 1, 1, 60); g.translate(0, 0.5, 0);
  const u = { uA: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector3(0, 1, 0) }, uW: { value: new THREE.Vector4(1, 1, 0, 0) }, uE: { value: new THREE.Vector4(0, 0, 0, 1) }, uGc: { value: new THREE.Color(1, 0.7, 0.2) } };
  // uW: 半宽, 亮度, 流动速度, 晕的倍数；uE: 起端渐隐长度(占比), 末端渐隐, 尖头亮度, 雾
  const m = fx({ side: THREE.DoubleSide, uniforms: u, vdecl: 'uniform vec3 uA,uB; uniform vec4 uW;', decl: 'uniform vec4 uW,uE; uniform vec3 uGc,uA,uB;',
    vs: 'vec3 ax=uB-uA; float L=max(length(ax),1e-3); vec3 c=mix(uA,uB,position.y); vec3 f=cameraPosition-c; float D=length(f); vec3 s=cross(ax/L,f/max(D,1e-3)); s/=max(length(s),1e-3); float hw=max(uW.x*(1.+uW.w),D*.0045); p=c+s*hw*position.x;',
    fs: 'float x=abs(vUv.x*2.-1.), y=vUv.y; float wd=max(uW.x*(1.+uW.w),length(cameraPosition-vWPos)*.0045); float core=max(uW.x/wd,.16); float r=x/core; float body=1.-smoothstep(.55,1.05,r); float fl=.75+.5*vnoise(vec3(y*length(uB-uA)/max(uW.x*7.,.05)-uTime*uW.z,1.,r)); float ed=smoothstep(0.,max(uE.x,1e-4),y)*(1.-smoothstep(1.-max(uE.y,1e-4),1.,y)); float halo=pow(1.-x,3.)*.20+exp(-r*.75)*.36*(1.-x); float tip=uE.z*exp(-(1.-y)*length(uB-uA)/max(uW.x*10.,.02)); col=(mix(uGc,vec3(1.,.93,.74),body*.75)*body*1.9*fl+uGc*halo*(1.+tip*2.))*uW.y*ed*(1.+tip*2.); a=1.;' });
  const root = mesh(g, m, { cast: false, receive: false, cull: false, order }); root.visible = false;
  /** a→b 两端，w 半径（米），k 亮度，halo 晕宽倍数，fade:[起端,末端] 渐隐占比，tip 尖头亮度，speed 流光 */
  return { root, u, set({ a, b, w = 1, k = 1, halo = 7, fade = [0, 0], tip = 0, speed = 2, col = 0xffdb7c }) { root.visible = k > 0.002; u.uA.value.set(...a); u.uB.value.set(...b); u.uW.value.set(w, k, speed, halo); u.uE.value.set(fade[0], fade[1], tip, 1); u.uGc.value.set(col); } };
}

/** 冲天那一路上掠过的东西：竖着拉长的星、一层层横着的星云（金线一一穿过）。set({ at:[x,z], y 镜头高度, k, stretch 拉长几米, neb 星云亮度 }) */
export function climb() {
  const root = new THREE.Group(), r = rng(41), n = 620, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const A = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const a = r() * 6.2832, d = 30 + 190 * r() ** 0.9; A.set([Math.cos(a) * d, r() * 900, Math.sin(a) * d, r()], i * 4); } g.setAttribute('a0', new THREE.InstancedBufferAttribute(A, 4)); g.instanceCount = n;
  const u = { uP: { value: new THREE.Vector4() }, uS: { value: new THREE.Vector4(1, 1, 0, 0) } };
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: u, vertexShader: 'attribute vec4 a0; uniform vec4 uP,uS; varying vec2 q; varying vec3 vc; void main(){ vec3 c=vec3(uP.x+a0.x,uP.y+mod(a0.y-uP.y,900.)-220.,uP.z+a0.z); float D=distance(cameraPosition,c); vec3 f=normalize(cameraPosition-c); vec3 X=normalize(cross(vec3(0.,1.,0.),f)); float w=max(.03+.05*a0.w*a0.w,D*.0012); float L=uS.y*(.4+a0.w)+w*2.; vec3 p=c+X*position.x*w+vec3(0.,(position.y-.5)*L,0.); q=vec2(position.x,position.y*2.-1.); vc=mix(vec3(.65,.85,1.),vec3(1.,.90,.70),step(.7,fract(a0.w*7.)))*uS.x*(.5+2.2*a0.w*a0.w)*smoothstep(680.,300.,D)*smoothstep(16.,60.,D); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }', fragmentShader: 'varying vec2 q; varying vec3 vc; void main(){ float a=(1.-abs(q.x)); a*=a*(1.-q.y*q.y); gl_FragColor=vec4(vc*a,1.); }' });
  const st = new THREE.Mesh(g, m); st.frustumCulled = false; root.add(st);
  const neb = []; [[260, 0x2a58d8, 0x18a8b8, 340], [520, 0x7a36c8, 0x2a50d0, 420], [900, 0x18a0a8, 0x5a40d0, 520], [1500, 0x9a48c0, 0x2868d8, 700], [2300, 0x3aa8d8, 0xd8c890, 900]].forEach(([y, c1, c2, R], i) => { const d = new THREE.CircleGeometry(1, 64); d.rotateX(-Math.PI / 2); const f = fx({ side: THREE.DoubleSide, uniforms: { uA: { value: new THREE.Color(c1) }, uB: { value: new THREE.Color(c2) }, uN: { value: 1 }, uSd: { value: i * 7.3 } }, decl: 'uniform vec3 uA,uB; uniform float uN,uSd;', fs: 'vec2 q=vPos.xz; float r=length(q); vec2 w=q*3.; w+=vec2(vnoise2(w*1.3+uSd),vnoise2(w*1.3+uSd+9.))*1.6; float a1=fbm2(w+uSd), a2=1.-abs(vnoise2(w*3.1+a1*3.+uSd)*2.-1.); float hole=smoothstep(.0,.10,r); float k=smoothstep(.38,.78,a1)*(.45+.9*a2*a2)*(1.-smoothstep(.35,1.,r)); col=mix(uA,uB,smoothstep(.3,.7,vnoise2(w*.8+3.)))*k*uN*(.35+.65*hole)+vec3(1.,.75,.35)*exp(-r*46.)*.55*uN; col*=smoothstep(6.,70.,distance(cameraPosition,vWPos)); a=1.;' }); const o = mesh(d, f, { cast: false, receive: false, order: 2 }); o.scale.setScalar(R); o.rotation.z = 0.12 * Math.sin(i * 2.1); root.add(o); neb.push([o, y, f]); });
  return { root, set({ at = [0, 0], y = 0, k = 1, stretch = 1, neb: nk = 0.6 }) { u.uP.value.set(at[0], y, at[1], 0); u.uS.value.set(k, stretch, 0, 0); for (const [o, ny, f] of neb) { o.position.set(at[0], ny, at[1]); f.uniforms.uN.value = nk * k; } } };
}
