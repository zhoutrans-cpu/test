// 银河树的零碎：星流雾、星屑、银叶、6-9 的小岛、7-2 的星光长线、黑里飘着的桃核。
import * as THREE from 'three';
import { fx, mat, mesh } from '../../engine/mat.js';
import { defineFx } from '../../engine/registry.js';
import { V, TAU, clamp, lerp, smooth, rng, hash } from '../../lib/util.js';
import { makeSky } from '../../engine/sky.js';
import { lamps, worlds } from './lamp.js';
import { pitWhole } from './peachsprout.js';
import './peachbite.js';

const inst = (g, at, n) => { const q = new THREE.InstancedBufferGeometry(); q.index = g.index; for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); for (const k in at) q.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(at[k][0]), at[k][1])); q.instanceCount = n; return q; };

/** 远处的枝干：不是实心管子，是一条条朝着镜头的星河。中间乳白的星云、当中一道道暗尘、边缘散进黑里 */
export function galaxy(list) {
  const P = [], N = [], T = [], D = [], E = [], I = [], L = list.slice().sort((a, b) => a.sp.center(0.5).z - b.sp.center(0.5).z);
  for (const o of L) { const { sp } = o, nv = o.seg || 12, s = P.length / 3, id = hash(s * 0.13 + 1), R0 = Math.max(sp.rad(0), sp.rad(0.5)); for (let j = 0; j <= nv; j++) { const u = j / nv, F = sp.frame(u), r = sp.rad(u); for (const x of [-1, 1]) { P.push(F.p.x, F.p.y, F.p.z); N.push(0, 1, 0); T.push(x, u * sp.len / R0); D.push(F.T.x, F.T.y, F.T.z, r); E.push(o.dead || 0, (o.k ?? 1) * (o.head ? smooth(u * 3) : smooth(u * 8 + 0.25)) * smooth((1 - u) * 6 + 0.12), id, R0); } if (j) { const k = s + j * 2; I.push(k - 2, k - 1, k, k, k - 1, k + 1); } } }
  const g = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', P, 3], ['normal', N, 3], ['uv', T, 2], ['aD', D, 4], ['aE', E, 4]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); g.setIndex(I);
  const m = fx({ add: false, fog: 0.5, side: THREE.DoubleSide, uniforms: { uGone: { value: 0 }, uGlow: { value: 1 } }, vdecl: 'attribute vec4 aD; attribute vec4 aE; varying vec4 vE; varying float vW;', decl: 'varying vec4 vE; varying float vW; uniform float uGone,uGlow;',
    vs: '{ vE=aE; vec3 wq=(modelMatrix*vec4(p,1.)).xyz; vec3 vv=cameraPosition-wq; vec3 sd=cross(aD.xyz,vv); sd*=1./max(length(sd),1e-4); float wpp=2.*length(vv)/(projectionMatrix[1][1]*max(uRes.y,1.)); float w=aD.w*2.7+wpp*1.6; vW=clamp(aD.w*2.7/w,.25,1.); vUv.x=uv.x*2.7; p+=sd*uv.x*w; }',
    fs: /* glsl */`float x=vUv.x, y=vUv.y, id=vE.z*37.; float big=smoothstep(2.,9.,vE.w); vec2 fu=fwidth(vUv); float px=max(fu.x,fu.y);
      vec3 q=vec3(x*.75,y*.42,id); float w=vnoise(q*1.1+3.)-.5; float n1=fbm3(q*1.15+vec3(w*1.3,0.,0.)); float n2=fbm3(vec3(x*2.3+w*2.,y*.85+n1*1.2,id+5.)); 
      float X=abs(x)+(n1-.5)*1.5*mix(.4,1.,big); float body=smoothstep(2.1,.1,X); body*=body; float core=exp(-x*x*1.1);
      float lane=smoothstep(.50,.66,n2)*smoothstep(1.7,.4,abs(x+w*1.4))*big; float lane2=smoothstep(.56,.70,vnoise(vec3(x*5.+n2*3.,y*1.6,id)))*.6*big*(1.-smoothstep(.08,.3,px));
      float cl=smoothstep(.36,.70,n1*.6+n2*.4); cl*=cl; float gr=0.; { float ca=cos(id*5.), sa=sin(id*5.); vec2 c=mat2(ca,sa,-sa,ca)*vec2(x,y)*13.+vec2(n1,n2)*5.; vec2 ip=floor(c), f=fract(c)-.5; vec2 h=h22(ip+id), h2=h22(ip*1.7+id+31.); float d=length(f-(h-.5)*.9); gr=step(.80,h2.x+cl*.22)*exp(-d*d*mix(150.,40.,h2.y*h2.y))*(.25+1.5*h2.y*h2.y)*(1.-smoothstep(.02,.07,px)); }
      vec3 cool=vec3(.34,.48,.86), warm=vec3(1.,.94,.84); vec3 e=mix(cool,warm,clamp(core*.75+cl*.45-.15,0.,1.))*body*(mix(.30,.05,big)+1.15*cl*mix(.35,1.,core)+.16*core); e*=1.-.90*lane; e*=1.-.55*lane2; e+=warm*gr*body*1.3; e+=vec3(.55,.42,.50)*lane*(1.-lane)*body*.35;
      e*=mix(.62,1.0,big); e+=vec3(1.,.93,.82)*pow(core,2.)*cl*big*.75*(1.-lane); float d=clamp(vE.x*uGone,0.,1.); e=mix(e*uGlow,vec3(.016,.020,.034)*(body+.4*core),d); a=clamp(body*(.34+.5*lane)*mix(.4,1.,big),0.,.92)*vE.y; float k=vE.y*mix(.5,1.,vW); col=e*k/max(a,1e-3); if(a<.003) discard;` });
  const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.renderOrder = 1; return { root: q, m, set(o) { m.uniforms.uGone.value = o.gone; m.uniforms.uGlow.value = o.k; } };
}
/** 贴着主干与大枝的乳白气：朝镜头的软片，越靠主干越亮 */
export function mist(T, n = 40) {
  const R = rng(17), P = [], C = [], put = (p, s, k, w) => { P.push(p.x, p.y, p.z, s); C.push(w, 1 - w * 0.1, R(), k); };
  for (let i = 0; i < n; i++) { const u = lerp(0.06, 0.97, i / (n - 1)), F = T.trunk.frame(u), r = T.trunk.rad(u); put(F.p.clone().addScaledVector(F.U, (R() - 0.4) * r * 1.6).add(V(0, 0, -r * 1.2 - R() * 30)), r * lerp(3.4, 5.6, R()) + 24, 0.55 + 0.45 * R(), R()); }
  for (const m of T.mains) for (const u of [0.12, 0.4, 0.7]) { const p = m.sp.center(u); put(p.add(V(0, 0, -22)), 34 + m.sp.rad(u) * 5 + R() * 30, 0.20, R()); }
  const N = P.length / 4, m = fx({ fog: 0, uniforms: { uMist: { value: 1 } }, vdecl: 'attribute vec4 aP; attribute vec4 aC; varying vec4 vC;', decl: 'varying vec4 vC; uniform float uMist;',
    vs: 'vC=aC; vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); p=aP.xyz+(r*position.x*1.5+u*position.y)*aP.w;',
    fs: 'vec2 q=vPos.xy; float d=dot(q,q); if(d>1.) discard; float e=(1.-d); e*=e; float n=fbm3(vec3(q*vec2(1.7,1.4)+vC.z*20.,vC.z*7.+uTime*.012)); float n2=vnoise(vec3(q*6.+n*3.,vC.z*30.)); float w=smoothstep(.30,.78,n)*(.7+.5*n2); col=mix(vec3(.30,.42,.80),vec3(.95,.90,.88),clamp(w*1.1*vC.x+.1,0.,1.))*e*w*w*.026*vC.w*uMist; a=1.;' });
  const g = new THREE.Mesh(inst(new THREE.PlaneGeometry(2, 2), { aP: [P, 4], aC: [C, 4] }, N), m); g.frustumCulled = false; g.renderOrder = 1; return { root: g, set(o) { m.uniforms.uMist.value = o.k; g.visible = o.k > 0.01; } };
}
/** 星屑：沿枝干洒开的细点，密处连成乳白 */
export function stardust(list, n = 12000, seed = 1) {
  const R = rng(seed), P = new Float32Array(n * 3), A = new Float32Array(n * 4), w = list.map((o) => o.sp.len * Math.sqrt(o.sp.rad(0.3))), sum = w.reduce((a, b) => a + b, 0); let j = 0, acc = 0;
  for (let k = 0; k < list.length; k++) { acc += w[k]; const e = Math.min(n, Math.round((acc / sum) * n)), sp = list[k].sp, F = Array.from({ length: 41 }, (_, i) => sp.frame(i / 40)); for (; j < e; j++) { const u = R(), f = F[Math.floor(u * 40)], g = F[Math.min(40, Math.floor(u * 40) + 1)], t = u * 40 - Math.floor(u * 40), r = sp.rad(u), d = r * (0.85 + Math.abs(R.gauss()) * 1.1), a = R() * TAU, p = f.p.clone().lerp(g.p, t).addScaledVector(f.S, Math.sin(a) * d).addScaledVector(f.U, Math.cos(a) * d); P.set([p.x, p.y, p.z], j * 3); A.set([0.35 + 0.65 * R() ** 3, R(), R() < 0.2 ? 0 : 1, 0.6 + 2.6 * R() ** 14], j * 4); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); g.setAttribute('aA', new THREE.BufferAttribute(A, 4));
  const m = fx({ fog: 0.6, vdecl: 'uniform float uResH; attribute vec4 aA; varying vec4 vA;', decl: 'varying vec4 vA;', vs: 'vA=aA; float tw=.75+.25*sin(uTime*(.6+aA.y*1.8)+aA.y*90.); vA.x*=tw; gl_PointSize=clamp(aA.w*uResH/560.*1.35,1.,7.);', fs: 'vec2 q=gl_PointCoord-.5; float d=dot(q,q)*4.; if(d>1.) discard; col=mix(vec3(.62,.76,1.),vec3(1.,.95,.86),vA.z)*exp(-d*2.4)*vA.x*.95; a=1.;' });
  const p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = 2; return { root: p, set(o) { m.uniforms.uK.value = o.k; } };
}
/** 银叶：细枝上零星几片，近处才看得见 */
export function leaves(tw, per = 4) {
  const R = rng(5), P = [], A = [], g = new THREE.PlaneGeometry(1, 1, 2, 5); g.translate(0, 0.5, 0);
  for (const { sp } of tw) for (let i = 0; i < per; i++) { const u = 0.25 + 0.75 * R(), F = sp.frame(Math.min(0.99, u)), p = sp.center(u), s = 0.13 + R() * 0.13; P.push(p.x, p.y, p.z, s); const a = R() * TAU, d = F.S.clone().multiplyScalar(Math.sin(a)).addScaledVector(F.U, Math.cos(a) * 0.4 - 0.35).addScaledVector(F.T, 0.5).normalize(); A.push(d.x, d.y, d.z, R()); }
  const m = fx({ add: false, transparent: false, depthWrite: true, side: THREE.DoubleSide, vdecl: 'attribute vec4 aP; attribute vec4 aA; varying float vS;', decl: 'varying float vS; uniform vec3 uKeyDir; uniform vec3 uKeyCol;',
    vs: '{ vS=aA.w; vec3 d=normalize(aA.xyz+vec3(sin(uTime*.7+aA.w*40.),cos(uTime*.55+aA.w*70.),0.)*.10); vec3 s=normalize(cross(d,vec3(.02,1.,.03))); vec3 q=cross(s,d); float v=position.y, w=pow(max(0.,sin(3.1416*pow(v,.8))),.85)*.19; p=aP.xyz+(d*v+s*position.x*2.*w+q*(abs(position.x)*w*.9-.35*v*v))*aP.w; n=normalize(q+s*position.x*.6+d*v*.5); }',
    fs: 'vec3 N=normalize(vNW); float nl=dot(N,uKeyDir); float x=abs(vUv.x-.5)*2.; float vein=exp(-x*x*140.)+.35*pow(max(0.,sin((vUv.y*9.-x*1.8)*6.2831)),8.); vec3 b=mix(vec3(.13,.20,.21),vec3(.34,.44,.42),vS); col=b*(uKeyCol*(clamp(nl,0.,1.)*.7+clamp(-nl,0.,1.)*.45)+vec3(.10,.13,.20))+vein*vec3(.10,.13,.15); float nv=abs(dot(N,vView)); col+=vec3(.35,.45,.6)*pow(1.-nv,3.)*.25;' });
  const n = P.length / 4, q = new THREE.Mesh(inst(g, { aP: [P, 4], aA: [A, 4] }, n), m); q.frustumCulled = false; return { root: q };
}
/** 星光拉成的长线：环绕镜头的细条，沿 dir 掠过。set({ k, t, dir, at 镜头位置 }) */
export function starlines(n = 400) {
  const R = rng(3), P = [], g = new THREE.PlaneGeometry(1, 1); for (let i = 0; i < n; i++) P.push(R() * TAU, 7 + 30 * R() ** 1.2, R(), R());
  const m = fx({ fog: 0, side: THREE.DoubleSide, uniforms: { uDir: { value: V(0, 0, -1) }, uAt: { value: V() }, uL: { value: 1 }, uPh: { value: 0 } }, vdecl: 'attribute vec4 aP; uniform vec3 uDir,uAt; uniform float uL,uPh; varying float vC;', decl: 'varying float vC;',
    vs: '{ vC=aP.w; vec3 a=normalize(cross(uDir,abs(uDir.y)>.9?vec3(1.,0.,0.):vec3(0.,1.,0.))), b=cross(a,uDir); vec3 r=a*cos(aP.x)+b*sin(aP.x); float z=(fract(aP.z+uPh*(.7+.6*aP.w))-.5)*150.; vec3 c=uAt+r*aP.y+uDir*(z+position.y*uL*(10.+26.*aP.w)); vec3 s=normalize(cross(uDir,cameraPosition-c)); p=c+s*position.x*(.008+.012*aP.w)*(1.+aP.y*.07); }',
    fs: 'float y=abs(vUv.y-.5)*2., x=abs(vUv.x-.5)*2.; col=mix(vec3(.55,.72,1.),vec3(1.,.93,.80),vC)*(1.-x)*(1.-y)*(1.-y)*3.2; a=1.;' });
  const q = new THREE.Mesh(inst(g, { aP: [P, 4] }, n), m); q.frustumCulled = false; q.renderOrder = 7; return { root: q, set(o) { m.uniforms.uK.value = o.k; m.uniforms.uL.value = 0.15 + o.k; m.uniforms.uPh.value = -(o.t || 0) * 2.4; if (o.dir) m.uniforms.uDir.value.set(...(o.dir.isVector3 ? o.dir.toArray() : o.dir)).normalize(); const a = o.at || [0, 0, 0]; m.uniforms.uAt.value.set(...(a.isVector3 ? a.toArray() : a)); } };
}
/** 岸边那个小小的影子：一只仰着头的小东西，身高 1 */
export function tinyKid() {
  const g = new THREE.Group(), m = fx({ add: false, transparent: false, depthWrite: true, uniforms: { uLit: { value: 0 }, uL: { value: new THREE.Color(1, 0.93, 0.76) } }, decl: 'uniform float uLit; uniform vec3 uL;', fs: 'vec3 N=normalize(vNW); float nl=clamp(N.y*.8+.2,0.,1.); float nv=clamp(dot(N,vView),0.,1.); col=vec3(.34,.27,.22)*(uL*uLit*nl*1.9+vec3(.03,.045,.08))+uL*uLit*pow(1.-nv,2.)*.5+vec3(.2,.3,.46)*pow(1.-nv,2.5)*.16;' });
  const el = (r, p, ry = 0, s = [14, 10]) => { const e = new THREE.Mesh(new THREE.SphereGeometry(1, ...s), m); e.scale.set(...r); e.position.set(...p); e.rotation.x = ry; g.add(e); return e; };
  el([0.15, 0.22, 0.13], [0, 0.4, 0], -0.12); el([0.2, 0.19, 0.19], [0, 0.78, -0.03], -0.5); for (const x of [-1, 1]) { el([0.075, 0.09, 0.03], [x * 0.21, 0.8, -0.05], 0, [10, 8]); el([0.05, 0.17, 0.055], [x * 0.075, 0.14, 0.01], 0, [8, 6]); }
  const arm = [-1, 1].map((x) => { const a = new THREE.Group(); a.position.set(x * 0.13, 0.52, 0); const e = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 8), m); e.scale.set(0.04, 0.16, 0.04); e.position.y = -0.14; a.add(e); g.add(a); return a; });
  return { root: g, set({ lit = 0, up = 0 } = {}) { m.uniforms.uLit.value = lit; arm.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * lerp(0.25, 2.6, up); }); } };
}
/** 6-9 的小岛：桃在 at，光锥尽头是岛。set({ lit 0..1, thread 桃还没挂回去时那道极细的光, jump 0..1 小影子离地 , up 举手, peach 是否显示枝头那颗桃 }) */
export function seaIsle(at, { len = 15, s = 2.1 } = {}) {
  const root = new THREE.Group(), p = at.clone(), w = p.clone().add(V(0, -len, 0)), L = lamps({ items: [{ p, s: 0.19, tint: 'bai', len, w: s * 1.02, seed: 0.42 }], detail: 2, twig: true }), H = lamps({ items: [{ p, s: 0.02, tint: 'bai', len: len - 0.05, w: 0.13, seed: 0.42 }], detail: 0, body: false }), W = worlds({ items: [{ p: w, s, kind: 'dao', seed: 1, yaw: -0.35, tint: 'bai' }], detail: 2 }), kid = tinyKid(); root.add(L.root, H.root, W.root, kid.root);
  const K = w.clone().add(V(0.60 * s * 0.66, 0.012 * s, 0.60 * s * 0.80)); kid.root.scale.setScalar(0.125 * s);
  const api = { root, peach: p, world: w, kid: K, s, len, L, W, reset() { L.reset(); H.reset(); W.reset(); }, set({ lit = 0, thread = 1, jump = 0, up = 0, peach = 1 } = {}) { const c = lerp(0.05, 1, lit); H.set({ k: thread * (1 - lit), cone: 5, halo: 0, breath: 0.2 }); L.mats.body.uniforms.uK.value = peach; L.mats.halo.uniforms.uK.value = peach; L.set({ cone: c, breath: 0.25 }); W.set({ lit: lerp(0.0, 1, lit), frost: 1 - lit, smoke: lit }); kid.root.position.copy(K).add(V(0, jump * 0.05 * s, 0)); kid.set({ lit: lerp(0.05, 1, lit), up }); } };
  return api;
}

// ———————————————————————————————————————————— 导演手边的小件：c.fx('tao'|'lidian'|'heliu', {...})
/** 手里、嘴边的一颗桃。{ p 世界点, s 半径, tint 或颜色, k 亮度, halo 光晕, cone 0..1 是否投光锥, len, w, twig 带一截断枝, dent 被手指按出的窝：[{ at 世界点, d 深(占半径的几分，默认 .09), w 宽(默认 .42) }], stem 0..1 刚掰断的蒂：细一半、灰褐 }
 *  s ≥ .3 时默认带断枝、光晕收小：那就是御座底下拔出来、领着灯河的那一盏（lingxiao.js 的 big），种子、灯色都一样 */
defineFx('tao', () => {
  const bigSeed = (() => { const r = rng(1 * 7 + 3); r(); return r(); })(); // 与 lamps 给单独一盏、没写 seed 的灯分到的数相同
  // 大桃正对着头顶或脚底看就只剩一个圆球：没给 rot 时，让它朝侧面歪过来，桃尖、断枝、叶子总在轮廓上
  const v = V(), e = V(), Y = V(0, 1, 0), side = (o, eye) => { v.copy(o.position).sub(eye).normalize(); const d = v.y; if (Math.abs(d) < 0.42) return void o.rotation.set(0, 0, 0); e.copy(Y).addScaledVector(v, -d); if (e.lengthSq() < 0.02) e.set(0.2, 0, -1).addScaledVector(v, 0.2 * -v.x + v.z); e.normalize().multiplyScalar(0.907).addScaledVector(v, 0.42 * Math.sign(d)); o.quaternion.setFromUnitVectors(Y, e.normalize()); };
  const root = new THREE.Group(), it = {}, make = (tint, twig) => (it[tint + (twig ? '|t' : '')] ??= (() => { const l = lamps({ items: [{ p: [0, 0, 0], s: 1, tint, len: 60, w: 8, seed: twig ? bigSeed : 0.2 }], detail: 2, twig }); root.add(l.root); return l; })());
  // 果肉软：手指按着的地方陷一个浅窝，窝边微微鼓。只改这一颗自己的顶点，不碰公用的桃形
  const Q = new THREE.Quaternion(), dc = V(), press = (l, list) => {
    const g = l.root.children[0].geometry; l.dent0 ??= { p: g.attributes.position, n: g.attributes.normal }; if (!list?.length) { if (g.attributes.position !== l.dent0.p) { g.setAttribute('position', l.dent0.p); g.setAttribute('normal', l.dent0.n); } return; }
    const P = l.dent1 ??= new THREE.BufferAttribute(new Float32Array(l.dent0.p.count * 3), 3), N = l.dent2 ??= new THREE.BufferAttribute(new Float32Array(l.dent0.p.count * 3), 3), A = l.dent0.p, B = l.dent0.n; for (let i = 0; i < A.count; i++) { P.setXYZ(i, A.getX(i), A.getY(i), A.getZ(i)); N.setXYZ(i, B.getX(i), B.getY(i), B.getZ(i)); }
    Q.setFromEuler(l.root.rotation).invert(); for (const o of list) { const d = o.d ?? 0.09, w = o.w ?? 0.42; dc.copy(o.at).sub(l.root.position).applyQuaternion(Q).normalize(); for (let i = 0; i < A.count; i++) { const x = A.getX(i), y = A.getY(i), z = A.getZ(i), r = Math.hypot(x, y, z) || 1, cs = (x * dc.x + y * dc.y + z * dc.z) / r; if (cs < 0.2) continue; const a = Math.acos(Math.min(1, cs)) / w, e = Math.exp(-a * a), h = d * (e - 0.34 * a * a * e), sl = (d * 2 * a * e * (1.34 - 0.34 * a * a)) / w, sn = Math.sqrt(Math.max(1e-6, 1 - cs * cs)); P.setXYZ(i, P.getX(i) - (x / r) * h, P.getY(i) - (y / r) * h, P.getZ(i) - (z / r) * h); N.setXYZ(i, N.getX(i) - ((x / r) * cs - dc.x) / sn * -sl, N.getY(i) - ((y / r) * cs - dc.y) / sn * -sl, N.getZ(i) - ((z / r) * cs - dc.z) / sn * -sl); } }
    P.needsUpdate = N.needsUpdate = true; g.setAttribute('position', P); g.setAttribute('normal', N); };
  return { root, reset() { for (const k in it) it[k].root.visible = false; }, set({ p, s = 0.09, tint = 'bai', k = 1, halo = 0.8, cone = 0, rot, twig = s >= 0.3, dent = null, stem = 0 }, c) { const l = make(tint, twig); l.root.visible = k > 0.004; l.root.position.set(...(p.isVector3 ? p.toArray() : p)); l.root.scale.setScalar(s); if (rot || !twig || !c?.stage?.camPos) l.root.rotation.set(...(rot || [0, 0, 0])); else side(l.root, c.stage.camPos); if (dent || l.dent1) press(l, dent); l.set({ k, breath: 0.1, halo: twig ? Math.min(halo, 0.7) : halo, cone, stem }); } };
});
/** 极远处针尖大的一粒光。{ p, col, k, px 720p 下的像素大小, top 不被挡住 } */
defineFx('lidian', () => {
  const g = new THREE.BufferGeometry(); for (const [n, k] of [['position', 3], ['normal', 3], ['uv', 2]]) g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(k), k));
  const m = fx({ fog: 0, uniforms: { uPx: { value: 6 }, uCol: { value: new THREE.Color() } }, vdecl: 'uniform float uPx,uResH;', decl: 'uniform vec3 uCol;', vs: 'gl_PointSize=uPx*uResH/720.*4.;', fs: 'float d=length(gl_PointCoord-.5)*2.; if(d>1.) discard; col=uCol*(exp(-d*d*42.)*3.+exp(-d*7.)*.35*(1.-d)); a=1.;' }), q = new THREE.Points(g, m); q.frustumCulled = false; q.renderOrder = 6;
  return { root: q, set({ p, col = 0x9fe0b0, k = 1, px = 5, top = false }) { m.depthTest = !top; q.position.set(...(p.isVector3 ? p.toArray() : p)); m.uniforms.uCol.value.set(col); m.uniforms.uK.value = k; m.uniforms.uPx.value = px; q.visible = k > 0.003; } };
});
/** 吐出去的桃核：list [{ p 起点, v 初速, t0 秒 }]，t 镜头秒；重力很轻，像在水里。s 半径 */
defineFx('heliu', () => {
  const N = 16, m = mat({ color: 0x7a4a2a, roughness: 0.6, rim: 0.8, sss: 0x3a1408 }), q = mesh(pitGeo(18, 14), m, { count: N, receive: false }), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = V(), S = V(); q.frustumCulled = false;
  return { root: q, set({ list = [], t = 0, s = 0.028, g = 2.4 }) { q.count = Math.min(N, list.length); list.slice(0, N).forEach((o, i) => { const e = t - o.t0, a = o.p.toArray ? o.p.toArray() : o.p; P.set(a[0] + o.v[0] * e, a[1] + o.v[1] * e - 0.5 * g * e * e, a[2] + o.v[2] * e); Q.setFromEuler(E.set(e * 7 + i, e * 5, i)); M.compose(P, Q, S.setScalar(e > 0 && e < 3.5 ? s : 1e-5)); q.setMatrixAt(i, M); }); q.instanceMatrix.needsUpdate = true; } };
});

// ———————————————————————————————————————————— 桃核
/** 桃核：扁橄榄形，满是弯沟。与镜 8-3 冒芽的那颗同一个形（peachsprout.js 的 pitAt），尖头朝 -y */
export function pitGeo(nu = 40, nv = 30) { const g = pitWhole(nu + (nu & 1), nv, false); g.rotateX(Math.PI); g.scale(1.06, 1.03, 1.08); return g; }
/** 黑里飘着他吐掉的桃核，每颗底下一个黑掉的小世界。沿 -z 排成一条走廊，镜头从中间高速掠过。set({ sprout 0..1 核里亮起一点芽, each }) */
export function buildTaohe(stage) {
  const t0 = performance.now(), root = new THREE.Group(), R = rng(71), N = 46, P = [], A = [], WN = [], WF = [], pts = [];
  for (let i = 0; i < N; i++) { const z = -5 - i * 2.7 - R() * 1.6, side = i % 2 ? 1 : -1, x = side * (2.0 + R() * R() * 15 + (i % 4 === 0 ? 0 : 1.2)), y = 0.9 + (R() - 0.4) * 2.6, s = 0.26 + R() * 0.16, len = 2.1 + R() * 1.0, w = 1.7 + R() * 1.1; P.push(x, y, z, s); A.push(R() * TAU, R() * TAU, 0.2 + R() * 0.6, R()); pts.push(V(x, y, z)); (i < 22 ? WN : WF).push({ p: [x, y - len, z], s: w, kind: ['cun', 'an', 'cun', 'dao', 'tian'][i % 5], seed: i % 3, yaw: R() * TAU }); }
  root.add(makeSky(stage, { top: 0x010208, mid: 0x03060f, bot: 0x010206, gain: 0.6, stars: 2600, starK: 0.16, seed: 5 }).root);
  const V0 = 'attribute vec4 aP; attribute vec4 aA; varying float vS; mat3 rx(float a){ return mat3(1.,0.,0.,0.,cos(a),sin(a),0.,-sin(a),cos(a)); } mat3 ry(float a){ return mat3(cos(a),0.,-sin(a),0.,1.,0.,sin(a),0.,cos(a)); }';
  const pm = fx({ add: false, transparent: false, depthWrite: true, uniforms: { uSprout: { value: 0 } }, vdecl: V0, decl: 'varying float vS; uniform float uSprout;', vs: '{ vS=aA.w; mat3 M=ry(aA.x+uTime*aA.z*.5)*rx(aA.y+uTime*aA.z*.3); p=aP.xyz+M*p*aP.w; n=M*n; }',
    fs: 'vec3 N=normalize(vNW); float nv=clamp(dot(N,vView),0.,1.); float cav=smoothstep(.55,1.05,length(vPos/vec3(.8,1.12,.62))); float t=vnoise(vPos*13.); vec3 b=vec3(.30,.24,.20)*(.35+.65*cav)*(.7+.5*t); col=b*(.05+.16*clamp(dot(N,normalize(vec3(-.3,.8,.35))),0.,1.)); col+=vec3(.42,.56,.80)*(pow(1.-nv,2.4)*.30+smoothstep(.45,1.,N.y+t*.3)*.10)*cav; float sl=exp(-pow(vPos.x/.05,2.))*step(0.,vPos.z)*smoothstep(.9,.2,abs(vPos.y)); col+=vec3(1.,.195,.045)*uSprout*(sl*3.+.12*pow(nv,2.));' });
  const pits = new THREE.Mesh(inst(pitGeo(), { aP: [P, 4], aA: [A, 4] }, N), pm); pits.frustumCulled = false; root.add(pits);
  const a = worlds({ items: WN, detail: 1, variants: 1, smoke: false }), b = worlds({ items: WF, detail: 0, smoke: false }); root.add(a.root, b.root); console.log(`# 构建 taohe ${(performance.now() - t0).toFixed(0)} ms`);
  return { root, anchors: { pits: pts }, cams: { '6-2': { a: { p: [0, 1.3, 8], l: [0.4, -0.4, -12], fov: 52 }, b: { p: [0.5, 1.15, -72], l: [2, -0.4, -110], fov: 56 } } }, look: { key: { dir: [-0.3, 0.8, -0.4], col: 0x9cbcf0, int: 0.12 }, fill: { int: 0.03 }, hemi: { sky: 0x5f7fb8, gnd: 0x141826, int: 0.05 }, env: { k: 0.01 }, fog: { col: 0x010206, dens: 0.012, max: 0.9 }, rim: { col: 0x9fc0f0, int: 0.2 }, bg: 0x02040a, post: { exposure: 3.0, bloom: 0.35, sat: 0.95, grain: 0.03, lift: [0, 0, 0.001] } },
    reset() { a.reset(); b.reset(); pm.uniforms.uSprout.value = 0; }, set(o = {}) { a.set({ lit: o.lit ?? 0, frost: o.frost ?? 1 }); b.set({ lit: o.lit ?? 0, frost: o.frost ?? 1 }); pm.uniforms.uSprout.value = o.sprout || 0; } };
}
