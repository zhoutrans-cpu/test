// 手心里最后一捧水（6-2）：一汪发着光的小水面，边缘鼓起一点；水里映着家——一座小山，山脚一粒灯。灯灭了，水也就暗了。
import * as THREE from 'three';
import { defineFx } from '../../engine/registry.js';
import { fx, mesh } from '../../engine/mat.js';

/**
 * c.fx('pengshui', { pos:[x,y,z] 水面中心, r 半径(米), up:[0,1,0] 水面朝向, lamp 1 家里亮着灯 → 0 灭了, k 水光强弱 0..1, t 镜头秒, home 0..1 倒影清不清楚, slosh 晃荡 })
 * 返回对象有 glow(t,k)：给脸上那盏晃动的水光用的强度系数。倒影总是正对镜头，左右不反。
 */
defineFx('pengshui', () => {
  const g = new THREE.SphereGeometry(1, 72, 24, 0, Math.PI * 2, 0, Math.PI * 0.62), u = { uQ: { value: new THREE.Vector4(1, 1, 1, 0) }, uTt: { value: 0 }, uRt: { value: new THREE.Vector3(1, 0, 0) }, uFw: { value: new THREE.Vector3(0, 0, -1) } };
  const m = fx({ add: false, transparent: false, depthWrite: true, fog: 0, uniforms: u, vdecl: 'uniform float uTt; uniform vec4 uQ; varying vec3 vL;', vs: 'vL=p; float an=atan(p.z,p.x), rr=length(p.xz); float wb=1.+.05*sin(an*2.+uTt*1.7)+.035*sin(an*3.-uTt*2.2+1.)+.02*sin(an*5.+uTt*2.9); p.xz*=wb; p.y*=.30; p.y+=uQ.w*(.05*sin(p.x*3.+uTt*5.)+.035*sin(p.z*4.-uTt*6.3))*(1.-rr*.5); n=normalize(vec3(n.x*.55,n.y*1.6,n.z*.55));',
    decl: 'uniform float uTt; uniform vec4 uQ; uniform vec3 uRt,uFw,uKeyDir,uKeyCol; varying vec3 vL;',
    fs: `vec2 e2=vec2(.09,0.); vec3 q0=vec3(vL.xz*3.2,uTt*.9); float h0=vnoise(q0),hx=vnoise(q0+vec3(.25,0.,0.)),hz=vnoise(q0+vec3(0.,.25,0.)); vec2 gr=vec2(hx-h0,hz-h0)*(.5+uQ.w); vec3 n=normalize(vNW+vec3(-gr.x,0.,-gr.y)*1.1); float nv=clamp(dot(n,vView),0.,1.), rr=length(vL.xz); float F=.03+.97*pow(1.-nv,5.);
      vec2 v=vec2(dot(vL,uRt),dot(vL,uFw))+gr*.55; /* 水里的画：v.x 右 v.y 远处为上 */
      float hill=-.62+.74*exp(-pow((v.x-.08)/.34,2.))+.30*exp(-pow((v.x+.44)/.20,2.))+.05*vnoise(vec3(v.x*14.,2.,1.)); float tree=.10*smoothstep(.06,.0,abs(v.x-.30))*(.6+.4*vnoise(vec3(v.x*60.,1.,1.))); float land=smoothstep(-.012,.012,hill+tree-v.y); float lamp=uQ.y, on=uQ.x;
      vec3 sky=mix(vec3(.22,1.0,1.02),vec3(.03,.30,.36),smoothstep(-.35,.75,v.y))*(.30+.52*lamp); float s0=h21(floor(v*26.)); vec2 sf=fract(v*26.)-.5; sky+=vec3(.8,1.,1.)*step(.955,s0)*exp(-dot(sf,sf)*40.)*(.8+.4*sin(uTt*3.+s0*60.));
      vec3 ground=vec3(.004,.014,.018)+vec3(.05,.20,.22)*smoothstep(.05,.0,abs(hill+tree-v.y))*.6; vec3 pic=mix(sky,ground,land); vec2 lp=v-vec2(.20,-.22); float ld=length(lp); pic+=vec3(1.,.20,.045)*lamp*(exp(-ld*ld*900.)*9.+exp(-ld*9.)*.9*land+exp(-pow(lp.x/.05,2.))*smoothstep(.0,-.5,lp.y)*step(lp.y,0.)*.35);
      pic*=mix(1.,.45,smoothstep(.80,1.,rr)); col=mix(vec3(.04,.34,.38)*(.5+.6*lamp),pic,uQ.z*(1.-smoothstep(.90,1.0,rr)))*on; 
      float net=pow(1.-abs(vnoise(vec3(vL.xz*5.,uTt*.8))*2.-1.),6.); col+=vec3(.25,.95,.95)*net*.30*on*(.35+.65*lamp)*(1.-land*uQ.z); float ed0=smoothstep(.84,.99,rr); col=mix(col,col*.45+vec3(.02,.12,.14)*on,ed0*.6); col+=vec3(.25,.92,.98)*(pow(1.-nv,5.)*.45+exp(-pow((rr-.95)/.022,2.))*.30)*(.25+.75*on);
      vec3 R=reflect(-vView,n); col+=uKeyCol*pow(max(dot(R,uKeyDir),0.),220.)*2.5+vec3(.7,.95,1.)*smoothstep(.986,.996,dot(R,normalize(vec3(-.35,.85,.35))))*.7; a=1.;` });
  const x = mesh(g, m, { cast: false, receive: false, order: 0 }), root = new THREE.Group(); root.add(x); x.frustumCulled = false; const Y = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), iq = new THREE.Quaternion(); let cam = null;
  // 每帧按镜头方向摆正倒影
  x.onBeforeRender = (_r, _s, camera) => { iq.copy(root.quaternion).invert(); v.setFromMatrixPosition(root.matrixWorld).sub(camera.position).applyQuaternion(iq); v.y = 0; v.normalize(); u.uFw.value.copy(v); u.uRt.value.set(-v.z, 0, v.x); m.uniformsNeedUpdate = true; };
  return { root, glow: (t, k = 1) => k * (1 + 0.16 * Math.sin(t * 5.3) + 0.10 * Math.sin(t * 8.9 + 1)), set({ pos = [0, 0, 0], r = 0.13, up, lamp = 1, k = 1, t = 0, home = 1, slosh = 0.4 } = {}) { pos.isVector3 ? root.position.copy(pos) : root.position.set(...pos); root.scale.setScalar(r); up ? root.quaternion.setFromUnitVectors(Y, v.set(...up).normalize()) : root.quaternion.identity(); u.uQ.value.set(k, lamp, home, slosh); u.uTt.value = t; } };
});
