// 五行山的石头：玄武岩似的深色岩板，一块块劈裂，缝里透出家里那盏灯的橘红。
// 补天 0-1 的黑影、五行山远壁、石缝、微距都用这一套几何与材质，只换尺度。
import * as THREE from 'three';
import { mat } from '../../engine/mat.js';
import { clamp, lerp, smooth, noise3, fbm3, ridge3, hash2 } from '../../lib/util.js';
import { geoOf, bakeCurv, bakeAO } from './nature/core.js';

/** 劈裂的岩板：每个单元是一片倾斜的平面，交界处一道缝。返回 [高度, 到缝的距离] */
export function plates(x, y, seed = 0, warp = 0.45) {
  x += (noise3(x * 0.9 + seed, y * 0.9, 3.1) - 0.5) * warp * 2; y += (noise3(x * 0.9, y * 0.9 + seed, 9.7) - 0.5) * warp * 2;
  const X = Math.floor(x), Y = Math.floor(y); let d1 = 9, d2 = 9, cx = 0, cy = 0, rx = 0, ry = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const a = X + i, b = Y + j, px = a + hash2(a + seed, b) - x, py = b + hash2(a + 31.7, b + seed) - y, d = px * px + py * py; if (d < d1) { d2 = d1; d1 = d; cx = a; cy = b; rx = px; ry = py; } else if (d < d2) d2 = d; }
  const h = hash2(cx + 5.5 + seed, cy + 2.2), tx = hash2(cx + 1.1, cy + 8.8) - 0.5, ty = hash2(cx + 9.1, cy + 4.4) - 0.5; return [h + (rx * tx + ry * ty) * 1.5, Math.sqrt(d2) - Math.sqrt(d1)];
}
/** 岩面起伏（单位尺度下约 0..1）：大块劈面 + 小块劈面 + 竖向沟壑 + 剥蚀 */
export function cragH(x, y, seed = 0) {
  const [a, ea] = plates(x * 0.8, y * 0.42, seed), [b, eb] = plates(x * 2.3 + 7, y * 1.5, seed + 3), g = ridge3(x * 0.55 + seed, y * 0.16, 2.2, 3);
  return a * 0.52 + b * 0.17 + g * 0.42 + (fbm3(x * 3.1, y * 3.1, seed + 4, 3) - 0.5) * 0.12 - 0.2 * Math.exp(-ea * 13) - 0.07 * Math.exp(-eb * 12);
}
/** 由 f(u,v)→[x,y,z] 织一张网格；su/sv 可给不均匀的采样函数，让要紧的地方更密 */
export function weave(nu, nv, f, { su = (u) => u, sv = (v) => v, close = false, curv = 2.2, ao = null, flip = false } = {}) {
  const P = new Float32Array((nu + 1) * (nv + 1) * 3), I = [], T = new Float32Array((nu + 1) * (nv + 1) * 2); let k = 0;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = su(i / nu), v = sv(j / nv), p = f(close && i === nu ? su(0) : u, v); P[k * 3] = p[0]; P[k * 3 + 1] = p[1]; P[k * 3 + 2] = p[2]; T[k * 2] = u; T[k * 2 + 1] = v; k++; }
  const w = nu + 1; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * w + i, b = a + 1, c = a + w, d = c + 1; flip ? I.push(a, c, b, b, c, d) : I.push(a, b, c, b, d, c); }
  const g = geoOf(P, I, { uv: T }); if (curv) bakeCurv(g, curv, 1); if (ao) bakeAO(g, ao); return g;
}

/** 石柱（0-1 的黑影、镜 7-7 的手指山若要占位也可用）：绕 y 轴，R 半径，H 高；略收分，有两道像指节的鼓起 */
export function pillarGeo(R = 3, H = 26, { nu = 128, nv = 230, seed = 1, amp = 0.5 } = {}) {
  return weave(nu, nv, (u, v) => { const a = u * Math.PI * 2, y = (v - 0.5) * H, k = 1 + 0.05 * Math.sin(v * 9 + 1) - 0.12 * v * v, per = (h) => h; let h; const L = Math.PI * 2 * R / 2.6, ux = u * L; const w = smooth((u - 0.9) / 0.1); h = lerp(cragH(ux, y / 2.6, seed), cragH(ux - L, y / 2.6, seed), w); const r = R * k + (per(h) - 0.5) * amp * 2; return [Math.cos(a) * r, y, -Math.sin(a) * r]; }, { close: true, curv: 2.4 });
}

/** 共用一份顶点、各自一份遮蔽：把“朝着灯的那一侧”写进 bake.w（点光没有影子，背着灯的凸棱不许亮） */
export function lampSide(g, m4, lamp, soft = [0.0, 0.55]) {
  const o = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'uv']) o.setAttribute(k, g.attributes[k]); o.setIndex(g.index); const B = g.attributes.bake.array.slice(), P = g.attributes.position.array, v = new THREE.Vector3(), c = new THREE.Vector3().setFromMatrixPosition(m4);
  for (let i = 0; i < P.length / 3; i++) { v.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]).applyMatrix4(m4); const rx = v.x - c.x, rz = v.z - c.z, lx = lamp[0] - v.x, lz = lamp[2] - v.z; B[i * 4 + 3] = smooth(((rx * lx + rz * lz) / (Math.hypot(rx, rz) * Math.hypot(lx, lz) + 1e-6) - soft[0]) / (soft[1] - soft[0])); }
  o.setAttribute('bake', new THREE.BufferAttribute(B, 4)); o.boundingSphere = g.boundingSphere; return o;
}

/**
 * 滚烫岩石材质。fq 纹理频率（1/米：大山 .25，近壁 1，微距 14）；heat 缝里的橘红；moss 青苔；tone 底色明度
 * uHeat 可每帧改；uHeatP.xyz 热源（局部坐标）、w 半径（米），越远越暗
 */
export function hotRock({ fq = 1, heat = 0, moss = 0, tone = 1, center = [0, 0, 0], radius = 1e4, bump = 1, rim = 0.5, emitK = 1, ...p } = {}) {
  return mat({
    color: 0x3a3330, roughness: 0.92, bake: true, rim: 1, envMapIntensity: 0.5, ...p,
    uniforms: { uFq: { value: fq }, uHeat: { value: heat }, uHeatP: { value: new THREE.Vector4(...center, radius) }, uMoss: { value: moss }, uTone: { value: tone }, uBp: { value: bump }, uRk: { value: rim }, uEk: { value: emitK } },
    decl: 'uniform float uFq,uHeat,uMoss,uTone,uBp,uRk,uEk; uniform vec4 uHeatP;',
    surf: /* glsl */`
    vec3 q=p*uFq; vec3 w=q+(vec3(vnoise(q*.9+3.),vnoise(q*.9+17.),vnoise(q*.9+31.))-.5)*1.1; float ft=1.-smoothstep(.22,.6,uFq*9.*length(fwidth(p))), f2=1.-smoothstep(.22,.6,uFq*42.*length(fwidth(p)));
    float m=fbm3(q*2.6), g0=vnoise(q*7.3+5.); vec3 cw=worley((w+(m-.5)*.5+(g0-.5)*.22)*vec3(1.2,.55,1.2)*1.5); float e=cw.y-cw.x; float ck=(1.-smoothstep(.008,.045,e))*smoothstep(.40,.62,vnoise(q*1.1+77.));
    float st=vnoise(vec3(q.x*.7,q.y*7.5+m*2.4,q.z*.7)), g1=vnoise(q*9.), g2=mix(.5,vnoise(q*23.)*.55+vnoise(q*49.)*.45,f2); float cv=smoothstep(.28,.72,bk.y);
    vec3 c=mix(vec3(.022,.021,.025),vec3(.105,.092,.086),clamp(m*.62+st*.28+g2*.25-.08,0.,1.)); c=mix(c,vec3(.13,.060,.040),smoothstep(.52,.8,vnoise(q*1.3+7.))*.55); c*=.75+.45*cw.z;
    c*=mix(.34,1.35,cv)*mix(.72,1.25,g2)*(1.-.6*ck); c+=vec3(.16,.15,.14)*smoothstep(.72,.95,bk.y+(g1-.5)*.25)*.35;
    float up=smoothstep(.05,.75,n.y+(m-.5)*.9+(.5-cv)*.35); float ms=uMoss*up*smoothstep(.36,.6,vnoise(q*3.3+3.)*.6+g1*.4); vec3 mc=mix(vec3(.020,.040,.014),vec3(.085,.125,.030),g2); c=mix(c,mc,ms); c*=bk.x*bk.x;
    s.col=c*uTone; s.rough=mix(.94,.74,cv*(1.-ms))-.1*g2*(1.-ms); s.h=uBp*((m*.055+st*.016+g1*.020*ft+g2*.007)*1.-ck*.022-smoothstep(.08,.0,e)*.014*ck+ms*(.02+.02*g2))/uFq; s.rim=uRk*(1.-ck)*bk.x; s.sss=vec3(0.);
    /* 石纹里的火：断断续续、粗细不匀的细裂，顺着石头的竖势走；大半只是暗红，少数几处才亮透 */
    float hd=length((p-uHeatP.xyz)*vec3(1.,.8,1.))/uHeatP.w; float hm=uHeat*exp(-hd*hd*1.3)*bk.x; if(hm>.001){ float zn=vnoise(q*.45+40.)*.55+vnoise(q*2.1+61.)*.45, on=smoothstep(.46,.72,zn), wd=.010+.024*on*on*g0; float z2=vnoise(vec3(w.x*3.1,w.y*1.5,w.z*3.1)+m*2.+23.), r2=abs(z2*2.-1.);
      float ln=max((1.-smoothstep(wd*.2,wd,e))*on,(1.-smoothstep(.006,.030,r2))*smoothstep(.56,.8,zn)*.5); float gl=exp(-e*22.)*on*on; float deep=smoothstep(.36,.10,bk.y); float fl=.66+.5*vnoise(q*1.1+vec3(0.,-uTime*.16,uTime*.05));
      float v=(ln*(.35+1.5*on*on*g1)+gl*.16+deep*(.03+.16*on))*hm*fl; s.emit+=mix(vec3(.80,.060,.010),vec3(1.,.21,.050),clamp(v*1.5,0.,1.))*v*uEk*1.9; s.emit+=c*vec3(1.,.13,.03)*hm*.35; }`,
  });
}
export { clamp, smooth, geoOf };
