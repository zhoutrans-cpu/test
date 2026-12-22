// 如来：先是一片慢慢移位的夜空，看久了才认出是一张垂目的脸。眉、眼、鼻、唇全由暗金星尘勾成，大得看不全。
// 底稿雕刻见 sculpt/chars/rulai.mjs（头高 = 1，脸朝 +Z）。
import * as THREE from 'three';
import { defineFx } from '../engine/registry.js';
import { fx } from '../engine/mat.js';
import { Q } from '../engine/globals.js';
import { decodeMesh } from '../lib/meshbin.js';
import { rng, clamp } from '../lib/util.js';
import { makeStars, sprinkle } from './xingchen.js';
import bytes from '../assets/mesh/rulai.bin';

const D = Math.PI / 180;
/**
 * c.fx('rulai', { form: 0 满天散星 → 1 一张脸, at: 头心（世界坐标）, scale: 头高（米）, rot:[俯仰,左右,侧倾]度（俯仰正 = 低头）, look: 给一个世界坐标就转脸朝它（之后再叠 rot）,
 *   eyes: 0 合目 .. 1 微开（默认 .35）, k: 总亮度, body: 0..1 脸的暗影与微光浮雕（默认 .8；0 只剩星）, light:[x,y,z] 光从哪边来（脸的本地方向，默认自下而上，像被一盏灯笼照着）,
 *   say: 0..1 他此刻的声音有多响（配音包络）：没有口型，唇上的星尘随声音一明一暗，整张脸跟着微微一亮（默认 0）,
 *   warm: 0 冷星 .. 1 暗金（默认随 form）, sky: 0..1 脸以外的散星多少, drift: 移位快慢（默认 1）, spread: 散开时铺多宽（头高的倍数，默认 3.2）,
 *   soft: 0..1（默认 0 = 老样子）。1 = 散星不装在一只方盒子里，而是以这张脸为心、往外越来越稀的一片，先飞走的是脸轮廓里头的，空出来的是一块边上毛茸茸的椭圆：近景里盒子的棱会露出一条条竖直的边，就开它。1 → 0 时每颗星各自在暗下去的一瞬间换回老位置 })
 */
defineFx('rulai', () => {
  const d = decodeMesh(bytes), geo = d.geos.face, B = geo.attributes.bake, n0 = Math.round(60000 * Q.crowd), n1 = Math.round(n0 * 0.42), r = rng(77);
  // 三成的星去勾线，其余按曲率撒在脸上：凹处、棱处密，平处疏
  const wLine = (i) => Math.pow(B.getZ(i), 4), P = geo.attributes.position, wSkin = (i) => { const c = Math.abs(B.getY(i) - 0.5), z = P.getZ(i), y = P.getY(i); return (0.10 + 3.2 * c) * (z < -0.12 ? 0.25 : 1) * (y < -0.55 ? 0.35 : 1); };
  const a = sprinkle(geo, n0, r, { w: wSkin }), b = sprinkle(geo, n1, r, { w: wLine }), g = new THREE.BufferGeometry(); // 并成一组
  for (const k of ['position', 'aN', 'aR', 'aB']) { const x = a.attributes[k], y = b.attributes[k], o = new Float32Array(x.array.length + y.array.length); o.set(x.array); o.set(y.array, x.array.length); g.setAttribute(k, new THREE.BufferAttribute(o, x.itemSize)); }
  const ln = new Float32Array(n0 + n1); ln.fill(1, n0); g.setAttribute('aL', new THREE.BufferAttribute(ln, 1));
  const u = { uForm: { value: 1 }, uEyes: { value: 0.35 }, uWarm: { value: 1 }, uSky: { value: 1 }, uDrift: { value: 1 }, uSpread: { value: 3.2 }, uLit: { value: new THREE.Vector3(0.15, -0.6, 0.8) }, uS: { value: 1 }, uBody: { value: 0.8 }, uKb: { value: 1 }, uSay: { value: 0 }, uSoft: { value: 0 } };
  const EYE = 'vec3 lid(vec3 p, float w){ float o=(uEyes-.35)*.05*w; p.y+=o; p.z-=abs(o)*.12; return p; }';
  const stars = makeStars({ geo: g, order: 14, uniforms: u, attrs: 'attribute vec3 aN; attribute vec4 aB; attribute float aL;', decl: `uniform float uForm, uEyes, uWarm, uSky, uDrift, uSpread, uS, uSay, uSoft; uniform vec3 uLit; ${EYE}`, body: /* glsl */`
  float stay=step(.80,aR.w)*(1.-aL); /* 一部分星永远不归位，留在脸四周 */
  vec3 mq=(p-vec3(0.,-.28,.40))*vec3(4.6,9.,3.); float mo=exp(-dot(mq,mq)); /* 离嘴多近 */
  float f=smoothstep(aR.x*.45,aR.x*.45+.55,uForm)*(1.-stay); vec3 q=lid(p,aB.w), h=vec3((aR.y-.5)*2.,(aR.z-.5)*1.15,-.25-aR.x*.9)*uSpread; float dt=uTime*uDrift*.006; h.xy+=vec2(sin(aR.x*40.+dt*3.),cos(aR.y*37.+dt*2.6))*.05*uSpread+vec2(dt*(.4+aR.w),0.);
  h.x=(fract(h.x/(2.*uSpread)+.5)-.5)*2.*uSpread; vec3 dr=vec3(vnoise(p*5.+uTime*.05),vnoise(p*5.+7.+uTime*.043),vnoise(p*5.+15.))-.5; q+=dr*(.010+.05*(1.-uForm))+aN*(.007+.006*aR.w);
  float dim=1., sz=1.; if(uSoft>0.){ /* 以脸为心撒：方向是一团高斯，外头掺两成更散的，边上再用噪声推歪；离脸轮廓越远走得越晚 */
    float g=clamp((1.-uSoft-fract(aR.x*57.3+aR.y*23.1)*.7)/.3,0.,1.); dim=abs(g*2.-1.);
    if(g<.5){ vec3 cl=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz, c0=vec3(0.,-.05,.3), d0=c0-cl, up=normalize(transpose(mat3(modelMatrix))*vec3(0.,1.,0.)), rt=normalize(cross(d0,up)), u2=normalize(cross(rt,d0));
      float r1=fract(aR.y*71.3+aR.x*13.7), r2=fract(aR.z*53.9+aR.w*17.1), r3=fract(aR.x*91.7+aR.z*37.3), rr=sqrt(-2.*log(1.-r1*.985)), an=r2*6.2832+dt*.4; vec2 o=rr*vec2(cos(an),sin(an))*vec2(.70,.56)*(r3>.80?2.1:1.); o+=(vec2(vnoise(vec3(o*1.3,3.)),vnoise(vec3(o*1.3,9.)))-.5)*.20;
      h=cl+(d0+rt*o.x+u2*o.y)*(.80+.75*aR.x); dim*=.85*(1.-smoothstep(1.7,2.9,rr)); sz=.66;
      float od=.55*smoothstep(.1,2.4,length(o/vec2(.40,.56)))+.45*fract(r3*7.7+r1*3.3); od*=mix(1.,mix(.95,.60,smoothstep(-.05,.10,p.y)),aL); f=smoothstep(.17+od*.72,.17+od*.72+.15,uForm)*(1.-stay); } }
  float e=f*f*(3.-2.*f), ar=sin(f*3.1416); p=mix(h,q,e)+vec3(-h.y,h.x,0.)*ar*.10; 
  vec3 vw=normalize(cameraPosition-(modelMatrix*vec4(p,1.)).xyz), nw=normalize(mat3(modelMatrix)*aN); float nv=dot(nw,vw), lit=max(dot(normalize(aN),normalize(uLit)),0.); float face=smoothstep(-.02,.22,nv)*(.07+1.15*lit*lit+.5*pow(1.-clamp(nv,0.,1.),3.))*mix(.3,1.,aB.x)*mix(.5,1.5,smoothstep(.35,.7,aB.y)); face=mix(face,smoothstep(0.,.3,nv)*(.24+.4*lit),aL);
  float tw=.72+.28*sin(uTime*(.7+2.*aR.z)+aR.y*60.), big=pow(aR.y,mix(16.,34.,aL)); size=mix(.0020+.0052*big,mix(.0011,.0015,aL)+.0050*big,e)*uS*mix(sz,1.,e); k=tw*mix((.9+4.*big)*uSky*step(aR.z,.75-.45*(1.-stay)*uForm+.25),face*(.62+3.*big),e);
  vec3 cool=mix(vec3(.45,.62,1.),vec3(1.,.86,.68),aR.x), gold=mix(vec3(.95,.50,.17),vec3(1.,.80,.46),aR.z*.6+big*.4); col=mix(cool,gold,max(e*uWarm,uWarm*.25*(1.-stay))); k*=1.-.75*smoothstep(-.6,-1.15,q.y)*e; k*=dim*(1.+uSay*mix(.9,.42+1.35*mo,e)); size*=1.+uSay*.18*mo*e;` });
  // 浮雕：几乎看不见的一层暗金，替脸挡住身后的星，也让星尘有个依托
  const fb = `vec3 n=normalize(vN), nw=normalize(vNW); float nv=clamp(dot(nw,vView),0.,1.), fr=pow(1.-nv,3.); float lit=max(dot(n,normalize(uLit)),0.), v=fbm3(vPos*3.+uTime*.02), v2=vnoise(vPos*22.+uTime*.05); float in_=smoothstep(.55,1.,uForm+ (v-.5)*.35)*uBody; float cv=smoothstep(.3,.72,vBake.y);
    vec3 gd=vec3(.62,.30,.10); col=gd*(lit*lit*.30+fr*.10+.010)*mix(.25,1.3,cv)*mix(.2,1.,vBake.x)*(.45+.9*v)*(.8+.4*v2)+vec3(1.,.62,.26)*pow(vBake.z,2.)*.22; float low=1.-smoothstep(-.55,-1.1,vPos.y); low*=smoothstep(-.35,.05,vPos.z)*.6+.4; col*=in_*low*uKb; { vec3 mq=(vPos-vec3(0.,-.28,.40))*vec3(3.4,6.,3.); col*=1.+uSay*(.22+1.5*exp(-dot(mq,mq))); } col+=gd*vec3(.02,.03,.08)*in_; a=in_*low*.93*min(uKb,1.);`;
  const mk = () => fx({ add: false, bake: true, fog: 0, uniforms: u, decl: 'uniform float uForm, uEyes, uWarm, uBody, uKb, uSay; uniform vec3 uLit; varying vec3 vN;', vdecl: `uniform float uEyes; varying vec3 vN; ${EYE}`, vs: 'p=lid(p,bake.w); vN=n;', fs: fb });
  const m0 = mk(), m1 = mk(), root = new THREE.Group(), pre = new THREE.Mesh(geo, m0), body = new THREE.Mesh(geo, m1); m0.colorWrite = false; m0.depthWrite = true; pre.renderOrder = 12; body.renderOrder = 13; root.add(pre, body, stars); root.traverse((o) => { o.frustumCulled = false; });
  const V = new THREE.Vector3(), q = new THREE.Quaternion(), E = new THREE.Euler();
  return { root, set(o = {}) {
    const s = o.scale ?? 100, form = clamp(o.form ?? 1); root.position.set(...(o.at?.isVector3 ? o.at.toArray() : o.at ?? [0, 60, -400])); root.scale.setScalar(s); root.rotation.set(0, 0, 0);
    if (o.look) { V.set(...(o.look.isVector3 ? o.look.toArray() : o.look)); root.lookAt(V); } const R = o.rot ?? [8, 0, 0]; root.quaternion.multiply(q.setFromEuler(E.set(R[0] * D, R[1] * D, (R[2] ?? 0) * D, 'YXZ')));
    u.uForm.value = form; u.uEyes.value = o.eyes ?? 0.35; u.uWarm.value = o.warm ?? 1; u.uSky.value = o.sky ?? 1; u.uDrift.value = o.drift ?? 1; u.uSpread.value = o.spread ?? 3.2; u.uLit.value.set(...(o.light ?? [0.15, -0.6, 0.8])); u.uS.value = s; u.uBody.value = o.body ?? 0.8; u.uKb.value = o.k ?? 1; u.uSay.value = o.say ?? 0; u.uSoft.value = o.soft ?? 0; stars.material.uniforms.uK.value = o.k ?? 1; pre.visible = body.visible = form > 0.35 && u.uBody.value > 0;
  } };
});
