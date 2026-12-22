// 银河的枝条：不是木头，是凝住的星流。外皮像乳玉，里头有星点顺着枝走，轮廓化成柔光。
// 粗到横贯画面的巨枝、细到几乎看不见的银丝都用这一份材质（一个着色程序 + 一层柔光带）。
import * as THREE from 'three';
import { mat, fx, mesh } from '../../engine/mat.js';
import { V, TAU, clamp, lerp, smooth, rng, noise3, fbm3 } from '../../lib/util.js';

const vec = (p) => (p.isVector3 ? p.clone() : V(...p));
const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);

/** 一根枝的骨架：中心线、半径、平行移动标架（法线尽量朝上，好让人站）。flat 把枝背压平成路 */
export function spine({ pts, r0 = 0.3, r1 = 0.1, seed = 1, gnarl = 0.16, flat = 0, radii = null }) {
  const c = new THREE.CatmullRomCurve3(pts.map(vec), false, 'centripetal'); c.arcLengthDivisions = Math.max(60, pts.length * 24); const len = c.getLength();
  const rad = (u) => { let r; if (radii) { const x = clamp(u) * (radii.length - 1), i = Math.min(radii.length - 2, Math.floor(x)), g = (j) => radii[clamp(j, 0, radii.length - 1)]; r = cr(g(i - 1), g(i), g(i + 1), g(i + 2), x - i); } else r = lerp(r0, r1, clamp(u)); return Math.max(1e-4, r); };
  const f = 1 / (5 * Math.max(r0, radii ? Math.max(...radii) : 0, 1e-3));
  const frame = (u) => { const k = clamp(u, 0, 1), T = c.getTangentAt(k), S = V(0, 1, 0).cross(T); if (S.lengthSq() < 0.02) S.set(1, 0, 0).addScaledVector(T, -T.x); S.normalize(); const U = T.clone().cross(S).normalize(); return { p: c.getPointAt(k), T, S, U }; };
  // 表面起伏：顺枝拧着走的筋、偶尔的节疤。a 从枝背顶上(0)绕起
  const surf = (u, a) => { const L = u * len * f, tw = a + L * 0.28 + seed; const rid = 0.4 + 0.3 * Math.sin(tw * 2) + 0.2 * Math.sin(tw * 3 + 1.3); const n = fbm3(Math.sin(a) * 0.9 + seed * 3.7, L * 1.6, Math.cos(a) * 0.9, 3) - 0.5, kn = Math.max(0, noise3(L * 1.1 + seed * 9, Math.sin(a) * 0.8, Math.cos(a) * 0.8) - 0.72) * 2.2; return 1 + gnarl * (n * 2.2 + (rid - 0.4) * 0.55 + kn); };
  const point = (u, a, out = V()) => { const F = frame(u), r = rad(u) * surf(u, a); let y = Math.cos(a) * r, x = Math.sin(a) * r; if (flat) { const top = rad(u) * (1 - flat * 0.55); y = y > top ? top + (y - top) * 0.16 : y; x *= 1 + flat * 0.55; } return out.copy(F.p).addScaledVector(F.S, x).addScaledVector(F.U, y); };
  return { c, len, rad, frame, point, at: (u) => point(u, 0), up: (u) => frame(u).U, dir: (u) => frame(u).T, center: (u) => c.getPointAt(clamp(u)) };
}
/** 把若干骨架合成一张网格。list: [{ sp, seg, rad, broken, k 亮度, dead 0..1 }] */
export function branchGeo(list) {
  const P = [], N = [], T = [], B = [], I = [], q = V(), a1 = V(), b1 = V();
  for (const o of list) {
    const { sp } = o, nv = o.seg || clamp(Math.round(sp.len / (sp.rad(0) * 0.7 + sp.len * 0.012)), 6, 160), nu = o.rad || 10, s = P.length / 3, W = nu + 1, G = [], id = o.id ?? hashv(sp.at(0));
    for (let j = 0; j <= nv; j++) { const v = j / nv, F = sp.frame(v), r = sp.rad(v); for (let i = 0; i <= nu; i++) { const a = (i / nu) * TAU, p = V(); sp.point(v, a, p); if (o.taper !== false && !o.broken && v > 0.97) p.lerp(F.p, (v - 0.97) / 0.03); G.push(p); T.push(i / nu, v * sp.len); B.push(o.dead || 0, (o.k ?? 1) * (o.dissolve ? smooth(v / o.dissolve) : 1), id, r); } }
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const at = (x, y) => G[clamp(y, 0, nv) * W + ((x + nu) % nu)]; a1.subVectors(at(i + 1, j), at(i - 1, j)); b1.subVectors(at(i, j + 1), at(i, j - 1)); q.crossVectors(b1, a1); if (q.lengthSq() < 1e-20) q.copy(sp.frame(j / nv).T); q.normalize(); const p = G[j * W + i]; P.push(p.x, p.y, p.z); N.push(q.x, q.y, q.z); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = s + j * W + i; I.push(k, k + W, k + 1, k + 1, k + W, k + W + 1); }
    if (o.broken) { // 断口：参差的茬，发着微光。bake.x > 1.5 作记号
      const F = sp.frame(1), R = sp.rad(1), k0 = P.length / 3, n = nu * 2, rr = [1, 0.8, 0.5, 0.2, 0]; for (let j = 0; j < rr.length; j++) for (let i = 0; i <= n; i++) { const a = ((i % n) / n) * TAU, e = rr[j], sp0 = sp.point(1, a), p = sp0.sub(F.p).multiplyScalar(e).add(F.p); if (j) p.addScaledVector(F.T, R * (0.15 + 1.5 * noise3(Math.sin(a) * e * 6 + id * 9, Math.cos(a) * e * 6, 3) ** 1.6 * (1 - 0.2 * e))); P.push(p.x, p.y, p.z); N.push(F.T.x, F.T.y, F.T.z); T.push(i / n, sp.len); B.push(2, o.k ?? 1, id, R); }
      for (let j = 0; j < rr.length - 1; j++) for (let i = 0; i < n; i++) { const k = k0 + j * (n + 1) + i, w = n + 1; I.push(k, k + w, k + 1, k + 1, k + w, k + w + 1); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setAttribute('bake', new THREE.Float32BufferAttribute(B, 4)); g.setIndex(I); return g;
}
const hashv = (p) => { const s = Math.sin(p.x * 12.9 + p.y * 78.2 + p.z * 37.7) * 43758.5; return s - Math.floor(s); };

/**
 * 枝身材质。纹理坐标按枝粗自适应：粗枝看见大股星流与尘沟，细枝只剩一道亮筋。
 * uGlow 自发光，uStar 内部星点，uDead 整体枯灭 0..1（被吃空的大枝用 bake.x 单独标）
 */
export const branchMat = () => mat({
  color: 0xdfe6ee, roughness: 0.42, bake: true, ao: 0, rim: 0.7, sss: 0x9fb4cc, envMapIntensity: 0.5, side: THREE.DoubleSide,
  uniforms: { uGlow: { value: 1 }, uStar: { value: 1 }, uGone: { value: 0 }, uTintB: { value: new THREE.Color(1, 0.985, 0.95) }, uWood: { value: 0 }, uTao: { value: new THREE.Vector4(0, 0, 0, 1) } }, decl: 'uniform float uGlow,uStar,uGone,uWood; uniform vec3 uTintB; uniform vec4 uTao;',
  surf: /* glsl */`float R=max(bk.w,1e-3); float brk=step(1.5,bk.x), dead=clamp((bk.x-brk*2.)*uGone,0.,1.); vec3 vw=normalize(cameraPosition-wp); float nv=clamp(abs(dot(n,vw)),0.,1.); float fw=length(fwidth(wp))/R;
    float sc=max(1.,floor(6.2831*R*1.1/max(R,.05)+.5)); float L=uv.y/R; float ang=uv.x*6.2831; vec2 ca=vec2(cos(ang),sin(ang));
    // 顺着枝走的星流：大块只有淡淡的浓淡，细的是一根根亮丝
    float tw=L*.035+id*9.; vec2 cw=vec2(ca.x*cos(tw)-ca.y*sin(tw),ca.x*sin(tw)+ca.y*cos(tw));
    float wv=vnoise(vec3(cw*1.1,L*.30+id*40.))-.5; float s1=vnoise(vec3(cw*(2.1+wv),L*.16-uTime*.02+wv)); float s2=vnoise(vec3(cw*(7.0+wv*.8),L*.13-uTime*.04+s1*.4)); float s3=vnoise(vec3(cw*21.+s2*.5,L*.30-uTime*.06+s2*.4));
    float f1=1.-smoothstep(.03,.12,fw), f2=1.-smoothstep(.02,.07,fw); float fil=pow(max(0.,1.-abs(s2*2.-1.)),9.)*f1; float fin=pow(max(0.,1.-abs(s3*2.-1.)),7.)*f2; float str=smoothstep(.25,.80,s1*.6+s2*.4); float groove=smoothstep(.42,.24,s2)*f1;
    vec3 milk=mix(vec3(.66,.67,.74),vec3(.98,.95,.90),str); s.col=milk*(1.-.26*groove)*(.84+.26*s3); s.h=(s1*.10+s2*.075+s3*.018*f2)*R*.55; s.rough=mix(.56,.74,groove)+.1*s3;
    // 皮下的星点：两层视差
    float st=0.; for(int i=0;i<2;i++){ float dp=.25+.35*float(i); vec3 q=(wp-vw*R*dp/(nv+.35))/max(R,.12)*(5.+5.*float(i)); q.x-=uTime*.03; vec3 c=floor(q), f=fract(q)-.5; vec3 h=h33(c+id*17.); float d=length(f-(h-.5)*.6); float on=step(.74,h.x); st+=on*(exp(-d*d*180.)*2.2+exp(-d*d*26.)*.16)*(.55+.45*sin(uTime*(1.+h.y*2.)+h.z*40.)); } st*=1.-smoothstep(.05,.16,fw);
    float edge=pow(1.-nv,1.7); float inner=pow(nv,1.5);
    vec3 e=mix(vec3(.50,.62,.86),uTintB,str)*(.050+.13*str*inner+.17*edge)*(1.-groove*.5); e+=mix(vec3(.55,.72,1.),vec3(1.,.95,.86),s1)*(fil*(.16+.40*str)+fin*.20*str); e+=mix(vec3(.72,.84,1.),vec3(1.,.95,.84),s1)*st*uStar*(.35+.65*inner); 
    e*=uGlow*bk.y; s.sss*=.6;
    if(brk>.5){ float g=pow(vnoise(vec3(wp*(9./R)*.35)),2.); s.col=mix(vec3(.55,.62,.75),vec3(1.),g); e=(vec3(.70,.82,1.)*(.10+1.1*g*g)+vec3(.05))*uGlow*bk.y; }
    if(bk.y<.999){ float dq=vnoise(wp*(2.6/R))*.6+vnoise(wp*(9./R))*.4; if(bk.y<dq*.98+.01) discard; e+=vec3(.8,.9,1.)*smoothstep(.18,.0,bk.y-dq)*.9; }
    s.emit+=mix(e,vec3(.010,.013,.022)*(.5+s1),dead); s.col=mix(s.col,s.col*vec3(.16,.17,.22),dead); s.rim=mix(.5,.35,dead)*(1.-.3*groove);
    if(uWood>.5){ // 断枝：离了树，星流就熄了，剩一截真木头。暗褐的树皮，顺着枝裂开的长纹；断口露出浅色木芯；只有挨着桃的那一小段被照亮（uTao：桃的世界坐标，w 照多亮）
      float g1=vnoise(vec3(ca*4.6+wv*.8,L*.11+id*13.)), g2=vnoise(vec3(ca*13.+g1*.9,L*.24+id*7.)), g3=vnoise(vec3(ca*2.2,L*.9+id*3.)); float w1=1.-smoothstep(.10,.35,fw), w2=1.-smoothstep(.04,.14,fw); float cr=max(smoothstep(.44,.28,g1),.9*smoothstep(.075,.015,abs(g1-.56+.10*(g3-.5))))*w1, /* 后一半是一道道断断续续的裂口，近看才像树皮 */ fi=(g2-.5)*w2; float lum=clamp(.44+.50*(g3-.5)+1.05*fi,0.,1.);
      vec3 bark=mix(vec3(.018,.012,.009),vec3(.128,.080,.049),lum*lum*(3.-2.*lum))*(1.-.80*cr); vec3 core=mix(vec3(.095,.066,.040),vec3(.235,.175,.110),vnoise(vec3(ca*3.2,L*.8+3.))); float ck=brk*smoothstep(.2,.7,bk.y); s.col=mix(bark,core,ck); s.rough=.85; s.h=0.; s.sss=vec3(0.);
      vec3 tv=uTao.xyz-wp; float td=length(tv); float tl=max(clamp(dot(n,tv/max(td,1e-3))*.6+.4,0.,1.),.95*ck)*uTao.w/(1.+pow(td/.36,2.)*(1.+td*2.)); s.emit=s.col*vec3(1.,.80,.52)*tl*1.75; s.col*=mix(.07,.55,smoothstep(.10,1.3,td)); /* 桃灯就挂在两拃外：真照上去会亮成一根火把，所以近处不吃点光，亮多少由上一句说了算 */ s.emit+=vec3(.040,.055,.090)*uGlow*(pow(1.-nv,3.2)*(1.-.5*cr)+.05)*(1.-ck*.6); s.rim=.05*(1.-.6*cr)*(.4+1.2*lum); /* 边光再大一点，整根枝就糊成一条灰白的管子 */ }`,
});
/** 柔光带：永远朝着镜头的一条光晕，让枝的边缘化进黑里。aD: 方向xyz + 半宽 */
export const auraMat = () => fx({ fog: 1, side: THREE.DoubleSide, uniforms: { uAura: { value: 1 }, uGone: { value: 0 } }, vdecl: 'attribute vec4 aD; attribute vec4 aE; varying vec4 vE;', decl: 'varying vec4 vE; uniform float uAura,uGone;',
  vs: 'vE=aE; { vec3 wq=(modelMatrix*vec4(p,1.)).xyz; vec3 vv=cameraPosition-wq; vec3 sd=cross(aD.xyz,vv); sd*=1./max(length(sd),1e-4); float wpp=2.*length(vv)/(projectionMatrix[1][1]*max(uRes.y,1.)); float w=aD.w*4.2+wpp*1.2; vE.w=clamp(aD.w/w,0.,1.); vE.y*=smoothstep(4.,11.,length(vv)/max(aD.w,1e-3))*smoothstep(.12,.45,length(cross(aD.xyz,vv))/max(length(vv),1e-3)); p+=sd*uv.x*w; }',
  fs: 'float x=abs(vUv.x); float c=vE.w; float g=exp(-max(x-c*.5,0.)*6.5)*(1.-x)*(1.-x); float n=vnoise(vec3(vUv.y*.6+vE.z*30.,vUv.x*2.2,uTime*.06)); float n2=vnoise(vec3(vUv.y*2.3-uTime*.05,vUv.x*4.,vE.z*50.)); float d=clamp(vE.x*uGone,0.,1.); col=mix(vec3(.42,.56,.86),vec3(1.,.97,.90),g*g)*g*(.16+.5*n*n2+.10)*vE.y*uAura*(1.-d*.94); a=1.;' });
export function auraGeo(list) {
  const P = [], T = [], D = [], E = [], N = [], I = []; for (const o of list) { const { sp } = o, nv = clamp(Math.round((o.seg || sp.len / (sp.rad(0) * 1.6 + sp.len * 0.02))), 5, 90), s = P.length / 3, id = o.id ?? hashv(sp.at(0)); for (let j = 0; j <= nv; j++) { const u = j / nv, F = sp.frame(u), r = sp.rad(u), k = (o.k ?? 1) * Math.min(1, smooth(u * 9) + (o.head ? 1 : 0.0)) * (o.broken ? 1 : smooth((1 - u) * 9)); for (const x of [-1, 1]) { P.push(F.p.x, F.p.y, F.p.z); N.push(0, 1, 0); T.push(x, u * sp.len / (sp.rad(0) * 3 + 0.05)); D.push(F.T.x, F.T.y, F.T.z, r); E.push(o.dead || 0, k * (o.aura ?? 1), id, 0); } if (j) { const k0 = s + j * 2; I.push(k0 - 2, k0 - 1, k0, k0, k0 - 1, k0 + 1); } } }
  const g = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', P, 3], ['normal', N, 3], ['uv', T, 2], ['aD', D, 4], ['aE', E, 4]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); g.setIndex(I); return g;
}
/** 沿一根枝长小枝：在 u0..1 上错落伸出，先扬后垂 */
export function twigsOf(sp, { n = 6, seed = 1, u0 = 0.2, len = 0.35, droop = 0.5, r = 0.35, up = 0.4 } = {}) {
  const R = rng(seed * 131 + 17), out = []; for (let i = 0; i < n; i++) { const u = lerp(u0, 0.98, (i + R() * 0.8) / n), F = sp.frame(u), a = (i * 2.4 + R()) , r0 = sp.rad(u) * r, L = sp.len * len * (0.55 + 0.7 * R()) * (1 - 0.45 * u), d = F.S.clone().multiplyScalar(Math.sin(a)).addScaledVector(F.U, up * (0.4 + Math.abs(Math.cos(a)))).addScaledVector(F.T, 0.5 + 0.5 * R()).normalize(), pts = []; for (let j = 0; j <= 5; j++) { const v = j / 5; pts.push(F.p.clone().addScaledVector(d, v * L).add(V((R() - 0.5) * 0.09 * L * v, -droop * v * v * L, (R() - 0.5) * 0.09 * L * v))); } out.push(spine({ pts, r0, r1: r0 * 0.18, seed: seed + i * 3.3, gnarl: 0.2 })); } return out;
}
/**
 * 一根银枝。pts 控制点；r0 r1 根与梢的半径；twigs 小枝数；stars 枝里星点的强度；broken 梢头是断口；flat 0..1 枝背压平成能走的路；detail 圆周段数
 * 返回 { root, at(u) 枝背上的点（人站这里）, up(u), dir(u), rad(u), len, tips 小枝梢, set({ k 亮度, aura 柔光 }), reset }
 */
export function branch({ pts, r0 = 0.3, r1 = 0.12, radii, seed = 1, twigs = 4, stars = 1, broken = false, flat = 0, gnarl, detail = 18, seg, twigLen = 0.3, droop = 0.5, aura = 1, shadow = true } = {}) {
  const root = new THREE.Group(), sp = spine({ pts, r0, r1, seed, flat, gnarl, radii }), tw = twigs ? twigsOf(sp, { n: twigs, seed, len: twigLen, droop }) : [], list = [{ sp, rad: detail, broken, seg }, ...tw.map((s) => ({ sp: s, rad: Math.max(5, detail >> 1), k: 0.95 }))], m = branchMat(), am = auraMat();
  const body = mesh(branchGeo(list), m, { cast: shadow, receive: true, cull: false }), halo = new THREE.Mesh(auraGeo(list), am); halo.frustumCulled = false; halo.renderOrder = 3; root.add(body, halo); const u = m.userData.u;
  const api = { root, body, m, sp, at: sp.at, up: sp.up, dir: sp.dir, rad: sp.rad, len: sp.len, tips: tw.map((s) => s.at(1)), twigs: tw, reset() { u.uGlow.value = 1; u.uStar.value = stars; am.uniforms.uAura.value = aura; root.visible = true; }, set(o = {}) { if (o.k !== undefined) { u.uGlow.value = o.k; am.uniforms.uAura.value = aura * o.k; } if (o.stars !== undefined) u.uStar.value = o.stars * stars; if (o.aura !== undefined) am.uniforms.uAura.value = o.aura * aura; return api; } }; api.reset(); return api;
}

/**
 * 折下来的一截真枝（6-9 窗边）。和银河的枝条同一个着色程序，只是把 uWood 打开：不发光、有树皮纹、断口参差。
 * pts 从粗到细，粗端该伸出画外；radii 逐点半径；forks: [{ u 长在哪（0..1）, d 朝哪儿（世界方向）, len, r0, bend 往上翘多少, snap 梢头也是断的 }]；tao 桃的世界坐标，只照亮它旁边那一段
 * 返回 { root, body, m, sp, set({ k 冷边的亮度, lit 桃光 0..1 }) }
 */
export function snag({ pts, radii, seed = 1, forks = [], tao = [0, 0, 0], detail = 24 }) {
  const root = new THREE.Group(), P = [], T = [], B = [], I = [], N = [], rows = (X, W, k0, core = null) => { const a = V(), b = V(), c = V(), nr = X.length / W, at = (i, j) => X[clamp(j, 0, nr - 1) * W + ((i + W - 1) % (W - 1))]; for (let j = 0; j < nr; j++) for (let i = 0; i < W; i++) { a.subVectors(at(i + 1, j), at(i - 1, j)); b.subVectors(at(i, j + 1), at(i, j - 1)); c.crossVectors(b, a); if (c.lengthSq() < 1e-18) c.set(0, 1, 0); c.normalize(); if (core && j < 2) c.subVectors(X[i], core).normalize(); /* 豁边的皮还是顺着枝身受光，不然接缝处一圈死线 */ const p = X[j * W + i]; P.push(p.x, p.y, p.z); N.push(c.x, c.y, c.z); } for (let j = 0; j < nr - 1; j++) for (let i = 0; i < W - 1; i++) { const k = k0 + j * W + i; I.push(k, k + W, k + 1, k + 1, k + W, k + W + 1); } };
  // 粗细差着十倍：花纹和分段都按“走了几个半径”来量，梢头才和根上一样有节有棱
  const limb = (sp, nu, sd, id, snap) => {
    const M = 400, tb = [0]; for (let i = 1; i <= M; i++) tb.push(tb[i - 1] + sp.len / M / sp.rad((i - 0.5) / M)); const all = tb[M], nv = Math.round(clamp(all * 1.5, 14, 170)), W = nu + 1;
    const uOf = (l) => { let i = 0, j = M; while (j - i > 1) { const m = (i + j) >> 1; tb[m] < l ? (i = m) : (j = m); } return (i + (l - tb[i]) / Math.max(1e-9, tb[j] - tb[i])) / M; };
    const skin = (l, a) => { const s = Math.sin(a), c = Math.cos(a), tw = a + l * 0.07 + sd, node = Math.exp(-(((((l * 0.085 + sd * 0.37) % 1) - 0.5) / 0.055) ** 2)); return 1 + 0.42 * (fbm3(s * 0.8 + sd * 3.7, l * 0.16, c * 0.8, 3) - 0.5) + 0.07 * Math.sin(tw * 3) + 0.045 * Math.sin(tw * 7 + Math.sin(l * 0.3) * 1.5) + 0.13 * node * (0.7 + 0.6 * noise3(s + 3, l * 0.2, c)); };
    const ring = (l, u, a, k = 1) => { const F = sp.frame(u), r = sp.rad(u) * skin(l, a) * k, w = Math.min(1, u * 8) * sp.rad(u) * 0.55; return F.p.clone().addScaledVector(F.S, Math.sin(a) * r + w * (noise3(l * 0.11, sd * 5, 1) - 0.5) * 2).addScaledVector(F.U, Math.cos(a) * r + w * (noise3(l * 0.11, sd * 5, 9) - 0.5) * 2); };
    let X = [], k0 = P.length / 3; for (let j = 0; j <= nv; j++) { const l = (all * j) / nv, u = uOf(l), R = sp.rad(u); for (let i = 0; i <= nu; i++) { X.push(ring(l, u, (i / nu) * TAU, !snap && j === nv ? 0.05 : 1)); T.push(i / nu, l * R); B.push(0, 1, id, R); } } rows(X, W, k0);
    if (!snap) return;
    // 断口：一圈木茬，一侧撕得长、一侧齐根断，里头的木芯凹下去。h 为负：树皮自己的豁边（皮撕得和芯不一样齐）。bake.y 0 是外皮、1 是木芯
    const F = sp.frame(1), r = sp.rad(1), n = 26, R = rng(sd * 37 + 5), H = Array.from({ length: n }, (_, i) => r * (0.15 + 3.6 * (0.5 + 0.5 * Math.cos((i / n) * TAU - 0.5)) ** 2.2 * (0.72 + 0.4 * R()) + (i % 3 === 1 ? 1.1 : 0.12) * (0.25 + 0.8 * R()))), mean = H.reduce((x, y) => x + y, 0) / n, bark = Array.from({ length: n }, (_, i) => Math.min(H[i] * 0.85, r * (0.1 + (i % 4 === 2 ? 1.5 : 0.65) * R()))), C = ring(all, 1, 0).add(ring(all, 1, Math.PI)).multiplyScalar(0.5); X = []; k0 = P.length / 3;
    for (const [w, h, core] of [[1, 0, 0], [0.98, -1, 0], [0.88, -0.8, 1], [0.80, 0.85, 1], [0.70, 1, 1], [0.58, 0.60, 1], [0.34, 0.26, 1], [0, 0.14, 1]]) for (let i = 0; i <= n; i++) { const j = i % n; X.push(ring(all, 1, (j / n) * TAU).sub(C).multiplyScalar(w).add(C).addScaledVector(F.T, h < 0 ? -h * bark[j] : (w > 0.5 ? H[j] : mean * 1.2) * h)); T.push(i / n, (all + Math.abs(h) * 3) * r); B.push(2, core, id, r); } rows(X, n + 1, k0, C);
  };
  const sp = spine({ pts, radii, seed }); limb(sp, detail, seed, 0.37, true);
  forks.forEach((f, i) => { const F = sp.frame(f.u), d = vec(f.d).normalize(), R = rng(seed * 71 + i * 13), Q = [], n = 6, r0 = f.r0; for (let j = 0; j <= n; j++) { const v = j / n, w = Math.min(1, v * 3); Q.push(F.p.clone().addScaledVector(d, v * f.len).add(V((R() - 0.5) * 0.20 * f.len * w, (f.bend ?? 0.2) * v * v * f.len + (R() - 0.5) * 0.12 * f.len * w, (R() - 0.5) * 0.16 * f.len * w))); } limb(spine({ pts: Q, radii: [r0 * 1.9, r0 * 1.1, r0 * 0.9, r0 * 0.68, r0 * (f.snap ? 0.6 : 0.24)], seed: seed + 3 + i }), 9, seed + i + 1, 0.5 + i * 0.07, f.snap); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setAttribute('bake', new THREE.Float32BufferAttribute(B, 4)); g.setIndex(I);
  const m = branchMat(), body = mesh(g, m, { cast: true, receive: true, cull: false }), u = m.userData.u; root.add(body); u.uWood.value = 1; u.uTao.value.set(...tao, 1); body.userData.lod = false;
  return { root, body, m, sp, set({ k = 1, lit = 1 } = {}) { u.uGlow.value = k; u.uTao.value.w = lit; } };
}
