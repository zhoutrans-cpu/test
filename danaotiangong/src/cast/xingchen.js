// 星尘：如来、女娲、巨掌（星云态）共用的点粒底子。一粒 = 一个顶点，尺寸按世界大小算，太小时不再变小而是变暗，所以远看是一片光、近看是一颗颗星。
import * as THREE from 'three';
import { U } from '../engine/globals.js';
import { NOISE } from '../lib/glsl.js';

/**
 * makeStars({ geo, body, decl, uniforms, skel, order })
 *   geo 需要 position 与 aR(vec4 随机数)，其余属性自便；body 是 GLSL：可改 vec3 p(模型坐标，蒙皮之前)、float size(世界米)、vec3 col、float k(亮度)；
 *   post 在蒙皮之后执行，可改 vec3 w(世界坐标)。skel 给了就跟骨。
 */
export function makeStars({ geo, body = '', post = '', decl = '', uniforms = {}, skel, order = 20, attrs = '' }) {
  const m = new THREE.ShaderMaterial({
    uniforms: { ...U, uK: { value: 1 }, ...uniforms }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: /* glsl */`
#include <common>
#include <skinning_pars_vertex>
attribute vec4 aR; ${attrs}
uniform float uTime, uK, uResH; uniform vec2 uRes; varying vec3 vC; varying float vS;
${NOISE}
${decl}
void main(){ vec3 p=position; float size=.01, k=1.; vec3 col=vec3(1.); vS=0.;
{ ${body} }
  vec3 transformed=p;
#ifdef USE_SKINNING
  #include <skinbase_vertex>
  #include <skinning_vertex>
#endif
  vec3 w=(modelMatrix*vec4(transformed,1.)).xyz;
{ ${post} }
  vec4 mv=viewMatrix*vec4(w,1.); gl_Position=projectionMatrix*mv; k*=uK;
  if(k<=.0005||mv.z>-.01){ gl_Position=vec4(9.,9.,9.,1.); gl_PointSize=1.; vC=vec3(0.); return; }
  float px=size*projectionMatrix[1][1]*uRes.y/max(-mv.z,.01); float mn=max(1.5,uResH/520.); float s=clamp(px,mn,mn*26.); k*=min(1.,px/mn*(px/mn)+.0); vS=smoothstep(mn*3.,mn*9.,s); gl_PointSize=s*2.2; vC=max(col*k,0.);
}`,
    fragmentShader: 'varying vec3 vC; varying float vS; void main(){ vec2 q=gl_PointCoord*2.-1.; float r2=dot(q,q); if(r2>1.) discard; float g=exp(-r2*7.)*(1.-r2); vec2 a=abs(q); float x=exp(-min(a.x,a.y)*34.)*exp(-max(a.x,a.y)*4.)*vS*.5; gl_FragColor=vec4(vC*(g+x),0.); }',
  });
  const o = new THREE.Points(geo, m); o.frustumCulled = false; o.renderOrder = order; o.castShadow = o.receiveShadow = false; m.userData.u = m.uniforms;
  // 点也能跟骨：渲染器只认 isSkinnedMesh 这个标记来绑骨骼贴图
  if (skel) { o.isSkinnedMesh = true; o.skeleton = skel; o.bindMode = 'attached'; o.bindMatrix = new THREE.Matrix4(); o.bindMatrixInverse = new THREE.Matrix4(); o.userData.bound = true;
    // 点云不是真的 SkinnedMesh，没人替它更新逆绑定矩阵：身子一离开原点，星尘就会被多乘一遍世界矩阵、飞到别处去
    const up = o.updateMatrixWorld; o.updateMatrixWorld = function (f) { up.call(this, f); this.bindMatrixInverse.copy(this.matrixWorld).invert(); }; }
  return o;
}

/** 在网格表面均匀撒 n 个点（可按权重 w(顶点下标)→≥0 加权）；连同法线与蒙皮权重一起抄出来。返回 BufferGeometry */
export function sprinkle(geo, n, rand, { w, keep } = {}) {
  const P = geo.attributes.position, N = geo.attributes.normal, I = geo.index.array, B = geo.attributes.bake, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight, nt = I.length / 3, cum = new Float32Array(nt), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(); let s = 0;
  for (let t = 0; t < nt; t++) { const i = I[t * 3], j = I[t * 3 + 1], k = I[t * 3 + 2]; a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, j).sub(a); c.fromBufferAttribute(P, k).sub(a); let ar = b.cross(c).length(); if (w) ar *= (w(i) + w(j) + w(k)) / 3; s += ar; cum[t] = s; }
  const o = { position: new Float32Array(n * 3), aN: new Float32Array(n * 3), aR: new Float32Array(n * 4), aB: new Float32Array(n * 4) }, SI = si && new Uint16Array(n * 4), SW = si && new Float32Array(n * 4); let m = 0;
  for (let q = 0; q < n; q++) {
    const x = rand() * s; let lo = 0, hi = nt - 1; while (lo < hi) { const h = (lo + hi) >> 1; if (cum[h] < x) lo = h + 1; else hi = h; } let u = rand(), v = rand(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const i = I[lo * 3], j = I[lo * 3 + 1], k = I[lo * 3 + 2], z = 1 - u - v; if (keep && !keep(i)) continue;
    for (let d = 0; d < 3; d++) { o.position[m * 3 + d] = P.array[i * 3 + d] * z + P.array[j * 3 + d] * u + P.array[k * 3 + d] * v; o.aN[m * 3 + d] = N.array[i * 3 + d] * z + N.array[j * 3 + d] * u + N.array[k * 3 + d] * v; }
    const near = z > u && z > v ? i : u > v ? j : k; for (let d = 0; d < 4; d++) { o.aR[m * 4 + d] = rand(); o.aB[m * 4 + d] = B ? B.getComponent(near, d) : 1; if (si) { SI[m * 4 + d] = si.getComponent(near, d); SW[m * 4 + d] = sw.getComponent(near, d); } } m++;
  }
  const g = new THREE.BufferGeometry(); for (const k in o) g.setAttribute(k, new THREE.BufferAttribute(o[k], k === 'position' || k === 'aN' ? 3 : 4)); if (si) { g.setAttribute('skinIndex', new THREE.BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(SW, 4)); } g.setDrawRange(0, m); return g;
}

/** 星云体：把一个雕刻体画成青紫星云。先写深度再上色，所以半透明也不会看见里外打架。返回 { group, u } */
export const NEBULA = /* glsl */`
uniform vec3 uNA, uNB, uNC; uniform vec4 uNk; /* 不透明度, 边光, 星点, 纹理频率 */
vec3 nebulaBody(vec3 p, vec3 n, vec3 v, float cv, float ao, out float a){
  float f=uNk.w; vec3 q=p*f; float t=uTime*.05; vec3 w=vec3(fbm3(q*1.1+t),fbm3(q*1.1+7.3-t),fbm3(q*1.1+3.1))-.5; float d1=fbm(q*1.7+w*2.6), d2=fbm3(q*3.7-w*3.+9.); float fil=pow(1.-abs(d1*2.-1.),3.)*.8+pow(1.-abs(d2*2.-1.),5.)*.5;
  float nv=clamp(dot(n,v),0.,1.); float rim=pow(1.-nv,3.), edge=pow(1.-nv,6.); float mixv=smoothstep(.28,.72,d1+(p.y*.2)); vec3 c=mix(uNA,uNB,mixv)*(.05+1.5*smoothstep(.34,.78,d1)*d2*d2*1.9); c+=mix(uNB,uNC,.45)*fil*.32; c*=mix(.45,1.25,smoothstep(.3,.7,cv))*mix(.4,1.,ao);
  c+=mix(uNA,uNC,.5)*(rim*.85+edge*1.6)*uNk.y; 
  /* 两层视差星点，像是在身子里面 */
  float st=0.; for(int i=0;i<2;i++){ vec3 g=(p-v*(.03+.05*float(i))/f*3.)*f*(9.+7.*float(i)); vec3 id=floor(g); vec3 r=h33(id+float(i)*17.); vec3 e=fract(g)-.25-.5*r; float on=step(.80,h31(id+3.7)); st+=on*exp(-dot(e,e)*160.)*(.6+.4*sin(uTime*(1.+3.*r.x)+r.y*40.)); }
  c+=(uNC*.8+.35)*st*uNk.z*2.6; a=clamp((.42+.5*smoothstep(.25,.75,d1)+rim)*uNk.x,0.,1.); return c; }`;
/** 藏进暗里（veil）：身子只剩一团很深的青黛，边光收成细细一道 —— 朝光的那边泥金，背光的那边石青。uVe 浓淡 uVL 光从哪边来(世界方向) uVg 整体明暗 */
export const VEIL = /* glsl */`uniform float uVe, uVg; uniform vec3 uVL;
vec3 veilCol(vec3 p, vec3 n, vec3 v, float ao, vec3 ld, float fq){ float nv=clamp(dot(n,v),0.,1.), w=clamp(dot(n,ld)*.62+.38,0.,1.), x=1.-nv; float d1=fbm3(p*fq*1.3+uTime*.03), d2=vnoise(p*fq*4.1+7.);
  vec3 b=mix(vec3(.016,.050,.078),vec3(.050,.040,.098),smoothstep(.35,.65,d1)); vec3 c=b*(.16+1.7*w*w)*(.7+.6*d2)*mix(.35,1.,ao); float g=smoothstep(-.05,.50,dot(n,ld)); c+=mix(vec3(.030,.200,.290),vec3(1.,.660,.290),g)*mix(.45,.95,g)*(pow(x,7.)*1.25+pow(x,3.)*.10)*mix(.5,1.,ao); return c*uVg; }`;
export const veilU = () => ({ uVe: { value: 0 }, uVg: { value: 1 }, uVL: { value: new THREE.Vector3(0.75, 0.38, 0.5).normalize() } });
export const nebulaU = (o = {}) => ({ uNA: { value: new THREE.Color(o.a ?? 0x1c7f9e) }, uNB: { value: new THREE.Color(o.b ?? 0x5a2f9c) }, uNC: { value: new THREE.Color(o.c ?? 0xbfe0ff) }, uNk: { value: new THREE.Vector4(1, 1, 1, o.freq ?? 4) } });
