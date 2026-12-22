// 花果山独有的零件：小太阳、昼的气泡、银丝枝、瀑布化珠、冻瀑、石卵与碎石壳、流星雨、远处的桃核。
import * as THREE from 'three';
import { mat, fx, mesh } from '../../engine/mat.js';
import { U } from '../../engine/globals.js';
import { NOISE } from '../../lib/glsl.js';
import { V, clamp, lerp, smooth, rng, hash, noise3, fbm3, ridge3, TAU } from '../../lib/util.js';
import { merge, geoOf, bakeAO, bakeCurv, rockGeo, setBake } from './nature.js';
import { HG, HG_PARS, weather } from './hg_state.js';
export const HOME = [1, 0.195, 0.045]; // 线性空间的橘红，全片独占

// —————————————————— 小太阳
/** 一团温柔的火：正对镜头的画片，里头当球算。set({ p, r, k 亮度, laugh 0..1 正在抖 }) */
export function littleSun() {
  const X = 7, u = { uP: { value: new THREE.Vector4() }, uSk: { value: 1 }, uLa: { value: 0 } };
  const m = fx({ add: true, uniforms: u, fog: 0, vdecl: 'uniform vec4 uP;', decl: 'uniform vec4 uP; uniform float uSk, uLa;',
    vs: `vec3 cc = uP.xyz; vec3 zz = normalize(cameraPosition - cc), xx = normalize(cross(vec3(0.,1.,0.), zz)), yy = cross(zz, xx); p = cc + (xx * position.x + yy * position.y) * uP.w * ${(X * 2).toFixed(1)} + zz * uP.w;`,
    fs: /* glsl */`
	vec2 q = (vUv - .5) * ${(X * 2).toFixed(1)}; float T = uTime * .32; float br = 1. + .02 * sin(uTime * 1.1) + .012 * sin(uTime * 2.3 + 1.); q /= br;
	float r = length(q); vec2 dr = q / max(r, 1e-3);
	float en = fbm3(vec3(dr * 1.9, T * 1.1)) - .5; float en2 = vnoise(vec3(dr * 5.5, T * 2.3)) - .5; float R = 1. + en * .16 + en2 * .05;
	float disc = 1. - smoothstep(R * .80, R * 1.10, r);
	float z = sqrt(max(1. - r * r / (R * R), 0.)); vec3 s3 = vec3(q, z * 1.1); float cs = cos(T * .35), sn = sin(T * .35); s3.xz = mat2(cs, -sn, sn, cs) * s3.xz;
	float w = vnoise(s3 * 1.9 + vec3(0., -T, 3.)); float f = fbm3(s3 * 2.3 + vec3(w * 1.7, w * 1.2 - T * 1.4, w)); float hot = smoothstep(.30, .72, f) * .62 + z * .42;
	vec3 body = mix(vec3(1., .13, .02), vec3(1., .33, .075), smoothstep(.05, .55, hot)); body = mix(body, vec3(1., .55, .20), smoothstep(.55, 1.1, hot)); body *= .95 + .95 * hot;
	/* 火舌与绒边：越远越稀 */
	float an = atan(q.y, q.x); float fl = vnoise(vec3(dr * 3.1, r * 1.5 - T * 2.4)) * .65 + vnoise(vec3(dr * 7., r * 3. - T * 3.6)) * .35;
	float lick = smoothstep(.36, .82, fl) * exp(-max(r - .92, 0.) * 5.2) * smoothstep(.7, 1.02, r);
	float ed = 1. - smoothstep(${(X * 0.55).toFixed(1)}, ${X.toFixed(1)}, r); float halo = (.30 * exp(-max(r - 1., 0.) * 1.5) + .085 / (1. + r * r * .35)) * ed * smoothstep(.6, 1.2, r);
	col = body * disc + vec3(1., .22, .045) * lick * 1.5 + vec3(1., .24, .06) * halo; col *= uSk * (1. + uLa * .3); a = 1.;` });
  const root = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); root.frustumCulled = false; root.renderOrder = -500;
  return { root, u, set({ p, r = 1.6, k = 1, laugh = 0, t = 0 }) { const j = laugh * r * 0.09, s = laugh * Math.sin(t * 29); u.uP.value.set(p.x + j * Math.sin(t * 31), p.y + j * 0.7 * Math.sin(t * 37 + 1), p.z, r * (1 + 0.05 * s)); u.uSk.value = k; u.uLa.value = s * 0.5 + laugh * 0.3; root.visible = k > 0.002; } };
}

// —————————————————— 昼的气泡
/** 天本来是黑的；小太阳只照亮它周围一团空气。按视线离太阳多近来算，越往上沉得越快。 */
export function airBubble() {
  const u = { uSp: { value: new THREE.Vector3() }, uAir: { value: 1 }, uAirS: { value: 1 }, uAirW: { value: 1 }, uAirC: { value: new THREE.Vector3(2, -18, -22) }, uAirT: { value: new THREE.Color(0.018, 0.088, 0.125) } };
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { ...U, ...u },
    vertexShader: 'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); gl_Position=vec4(p.xy,p.w*.9999975,p.w); }',
    fragmentShader: /* glsl */`varying vec3 d; uniform vec3 uSp, uAirC, uAirT; uniform float uAirW, uAir, uAirS, uTime; uniform vec4 uLid, uLidK; ${NOISE}
void main(){ vec3 rd=normalize(d), w=uSp-cameraPosition; float tp=max(dot(w,rd),0.); vec3 of=cameraPosition+rd*tp-uSp; of.y*=of.y>0.?1.55:.95; float h=length(of)/uAirS;
  vec3 cw=uAirC-cameraPosition; float b=length(cw-rd*max(dot(cw,rd),0.)); float shell=1.-smoothstep(60.,175.,b);
  float n=fbm3(rd*vec3(2.6,9.,2.6)+vec3(uTime*.006,0.,2.)+vnoise(rd*3.)*.8); float cl=.80+.42*(n-.5); float wisp=smoothstep(.50,.78,n);
  float up=smoothstep(-.15,.95,rd.y); float dk=mix(1.,.12,up*up); float hh=h*(1.-.35*(n-.5));
  vec3 c=vec3(1.,.36,.10)*.80*exp(-hh*.17); float e1=exp(-hh*.050), e2=exp(-hh*.021), e3=exp(-hh*.0088);
  c+=mix(vec3(.92,.26,.11),vec3(1.,.44,.19),uAirW-1.)*.30*e1*cl*uAirW; c+=mix(vec3(.33,.105,.165),vec3(.46,.13,.20),uAirW-1.)*.26*max(e2-e1*.6,0.)*(cl+wisp*.6)*uAirW; c+=uAirT*max(e3-e2*mix(.75,1.02,uAirW-1.),0.)*cl*dk*1.5; c+=vec3(1.,.42,.24)*wisp*.13*e2;
  c*=mix(.10,1.,shell); if(uLidK.x>0.){ vec3 q=cameraPosition+rd*16.; float k=smoothstep(-uLidK.y*1.6,uLidK.y*1.6,dot(q,uLid.xyz)-uLid.w); c*=mix(1.,mix(uLidK.z,1.,k),uLidK.x); }
  c+=(h21(gl_FragCoord.xy+fract(uTime)*61.)-.5)*.0016; gl_FragColor=vec4(max(c,0.)*uAir,0.); }` });
  const root = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), m); root.frustumCulled = false; root.renderOrder = -995; return { root, u };
}

// —————————————————— 银丝枝：小太阳是挂在一根细枝上的（给看第二遍的人）
export function twig(S) {
  const c = new THREE.CatmullRomCurve3([[0, 1.2, 0], [0.5, 4, -0.4], [-0.6, 9, -1], [-5, 15, -4], [-13, 21, -9], [-26, 27, -16], [-46, 36, -26], [-74, 50, -40]].map((p) => V(...p).add(S))), g = new THREE.TubeGeometry(c, 90, 0.05, 4), u = { uTk: { value: 1 } };
  const s2 = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-5, 15, -4], [-6, 18.5, -3], [-4.6, 22, -3.4], [-5.2, 25, -5]].map((p) => V(...p).add(S))), 30, 0.03, 3), root = new THREE.Group();
  const m = fx({ add: true, uniforms: u, fog: 0, decl: 'uniform float uTk;', fs: 'float e=1.-vUv.x; col=mix(vec3(.55,.62,.75),vec3(1.,.55,.3),exp(-vUv.x*14.))*(.32*e*e+.02+.8*exp(-vUv.x*30.))*(.6+.4*sin(vUv.x*60.+uTime*.7)); a=uTk;' });
  root.add(mesh(g, m, { cast: false, receive: false }), mesh(s2, m, { cast: false, receive: false })); return { root, u };
}

// —————————————————— 瀑布尾巴碎成一串亮珠，往太空里飘
/** pts 路径；球面在片元里算，背光时每颗珠子里都藏着一粒倒过来的太阳 */
export function beads(pts, { n = 900, seed = 4, w = [0.6, 5], size = [0.05, 0.42], speed = 0.03 } = {}) {
  const r = rng(seed), N = 48, c = new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), P = new Float32Array(N * 4); for (let i = 0; i < N; i++) { const p = c.getPointAt(i / (N - 1)); P.set([p.x, p.y, p.z, 1], i * 4); }
  const T = new THREE.DataTexture(P, N, 1, THREE.RGBAFormat, THREE.FloatType); T.needsUpdate = true; // 手动插值，不依赖浮点线性滤波
  const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 2); g.index = q.index; for (const k of ['position', 'normal', 'uv']) g.setAttribute(k, q.attributes[k]); g.instanceCount = n;
  const A = new Float32Array(n * 4), D = new Float32Array(n); for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.sqrt(r()); A.set([Math.cos(a) * d, Math.sin(a) * d, r(), r()], i * 4); D[i] = r(); } g.setAttribute('sd', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('iid', new THREE.InstancedBufferAttribute(D, 1));
  const u = { tP: { value: T }, uW: { value: new THREE.Vector4(w[0], w[1], size[0], size[1]) }, uSpd: { value: speed }, uBk: { value: 1 } };
  const m = fx({ add: false, iid: true, uniforms: u, vdecl: `attribute vec4 sd; uniform sampler2D tP; uniform vec4 uW; uniform float uSpd; varying vec2 vQ; varying float vF; vec3 pth(float u){ float x=clamp(u,0.,.9999)*${N - 1}.; int i=int(x); return mix(texelFetch(tP,ivec2(i,0),0).xyz,texelFetch(tP,ivec2(min(i+1,${N - 1}),0),0).xyz,fract(x)); }`, decl: 'uniform vec3 uKeyDir,uKeyCol; uniform float uBk; varying vec2 vQ; varying float vF;',
    vs: `float lf=fract(sd.w+uTime*uSpd*(.8+.4*id)); float uu=pow(lf,1.15); vec3 c0=pth(uu), t0=normalize(pth(uu+.02)-c0+1e-4); vec3 sx=normalize(cross(t0,vec3(.3,.2,1.))), sy=cross(t0,sx); float wd=mix(uW.x,uW.y,uu*uu); vec3 cc=c0+(sx*sd.x+sy*sd.y)*wd+vec3(sin(uTime*.5+id*40.),cos(uTime*.4+id*70.),0.)*.25*uu;
      float sz=mix(uW.z,uW.w,pow(sd.z,5.))*smoothstep(0.,.08,lf)*(1.-smoothstep(.55,1.,lf)); cc=toWorld(cc).xyz; vec3 rr=vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x), up=vec3(viewMatrix[0].y,viewMatrix[1].y,viewMatrix[2].y); float ds=distance(cameraPosition,cc); vF=sz/max(ds,1.); sz=max(sz,ds*.0011*smoothstep(0.,.05,sz)); vQ=position.xy; p=cc+(rr*position.x+up*position.y)*sz; p=(inverse(modelMatrix)*vec4(p,1.)).xyz;`,
    fs: `float r2=dot(vQ,vQ); if(r2>1.) discard; float z=sqrt(1.-r2); vec3 X=normalize(cross(vec3(0.,1.,0.),vView)), Y=cross(vView,X); vec3 nn=normalize(X*vQ.x+Y*vQ.y+vView*z); float ke=dot(uKeyCol,vec3(.35)); vec3 kc=mix(vec3(ke),uKeyCol,.55);
      float sp=pow(max(dot(reflect(-vView,nn),uKeyDir),0.),40.)*3.; vec3 rf=normalize(refract(-vView,nn,.75)+1e-4); float ca=pow(max(dot(rf,uKeyDir)*.5+.5,0.),9.)*2.2; float fr=pow(1.-z,2.5);
      col=kc*(sp+ca*.8+fr*.35+.10)+vec3(.05,.12,.17)*(.3+fr); a=clamp(.35+fr+sp+ca,0.,1.)*uBk;` });
  const root = new THREE.Mesh(g, m); root.frustumCulled = false; root.renderOrder = 6; return { root, u };
}

// —————————————————— 冻瀑：贴着瀑布落下的那条线，结成一排挤一排的冰柱
export function iceFall({ w = 5, h = 40, out = 3, steps = [], spread = 1.2, seed = 2, cols = 90, rows = 90 } = {}) {
  const P = [], T = [], I = [], W = cols + 1, r = rng(seed), C = []; for (let i = 0; i < 26; i++) C.push([r(), 0.018 + 0.05 * r(), r(), 0.35 + 0.65 * r()]);
  for (let j = 0; j <= rows; j++) { const v = (j / rows) ** 1.25, t = Math.sqrt(v); let z0 = out * t; for (const [s, d] of steps) z0 += d * smooth((v - s) / 0.05);
    for (let i = 0; i <= cols; i++) { const u = i / cols, x = (u - 0.5) * w * lerp(1, spread, t) * (1 + 0.1 * (noise3(v * 9 + seed, 1, u > 0.5 ? 1 : 4) - 0.5)); let b = 0; for (const [c, s, o, L] of C) { const cw = c + (noise3(v * 4, o * 20, 1) - 0.5) * 0.06, k = 1 - ((u - cw) / (s * (1.1 - 0.7 * smooth((((v * 2.2 + o) % 1) - 0.1) / 0.9)))) ** 2; if (k > 0) b = Math.max(b, Math.sqrt(k) * s * (0.5 + 0.5 * L)); }
      P.push(x, -v * h + (b - 0.03) * 2, z0 + b * w * 1.9 * Math.min(1, v * 14 + 0.15) + (fbm3(u * 9, v * 26, seed, 3) - 0.5) * 0.5 - (Math.abs(u - 0.5) * 2) ** 3 * 0.9); T.push(u, v); } }
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = j * W + i; I.push(a, a + W, a + 1, a + 1, a + W, a + W + 1); }
  const g = geoOf(P, I, { uv: T }); setBake(g, 2, () => 0.5); bakeCurv(g, 1.5, 1); bakeAO(g, { res: 50, k: 0.7 });
  const u = { uBrk: { value: 0 } }, m = mat({ color: 0xffffff, roughness: 0.3, side: THREE.DoubleSide, bake: true, envMapIntensity: 0.8, sss: 0x3f7fa8, rim: 1, uniforms: u, decl: 'uniform float uBrk;', surf: `float f=fbm3(vec3(uv.x*22.,uv.y*30.,2.)); float dr=vnoise(vec3(uv.x*70.,uv.y*22.,5.)); float cv=(bk.y-.5)*2.; s.col=mix(vec3(.10,.22,.33),vec3(.66,.82,.94),clamp(.3+f*.5+cv*.8,0.,1.))*mix(.5,1.,bk.x); s.rough=mix(.18,.6,f); s.h=(f*.10+dr*.03); 
    if(uBrk>0.){ float cr=vnoise(vec3(uv.x*9.,uv.y*34.,1.))*.5+.5*vnoise(vec3(uv.x*24.,uv.y*70.,3.)); float k=uBrk*1.5-uv.y*.45-cr*.55; if(k>0.) discard; s.emit+=vec3(.9,.45,.2)*exp(k*26.)*.7; }` });
  return { root: mesh(g, m), u };
}

// —————————————————— 石卵 / 碎石壳
/**
 * 补天剩下的那块石头。裂开后，靠背那半边壳留在原地，像一把石椅；其余的崩成石片，落在周围不动了。
 * set({ crack 0..1 裂缝张开, burst 崩开后的秒数(<0 完整, 99 早就落定), heart 0..1 石心透出的橘红 })
 */
export function stoneEgg({ seed = 9, back = [-0.93, 0.36], hole = [0.85, 0.26, 0.53], grav = 7, detail = 26, th = 0.11 } = {}) {
  const ico = new THREE.IcosahedronGeometry(1, detail).attributes.position.array, key = new Map(), D = [], I0 = [], r = rng(seed * 3), C0 = V(0, 0.80, 0), HD = V(...hole).normalize();
  for (let i = 0; i < ico.length; i += 3) { const k = Math.round(ico[i] * 4096) + ',' + Math.round(ico[i + 1] * 4096) + ',' + Math.round(ico[i + 2] * 4096); let v = key.get(k); if (v === undefined) { v = D.length; key.set(k, v); D.push(V(ico[i], ico[i + 1], ico[i + 2]).normalize()); } I0.push(v); }
  // 石卵：先圆后凿，几块大的平面，再加风化的沟
  const pl = Array.from({ length: 11 }, () => { const s = r.sphere().normalize(); return [s, 0.80 + r() * 0.14]; }), O = [], N = [];
  const shape = (d, i) => { let L = 1 + 0.10 * (fbm3(d.x * 1.7 + seed, d.y * 1.7, d.z * 1.7, 3) - 0.5); for (const [s, h] of pl) { const q = d.dot(s); if (q > 0.3) { const m = h / q; if (m < L) L = lerp(L, m, 0.72); } } L += 0.05 * (ridge3(d.x * 2.6, d.y * 2.2 + seed, d.z * 2.6, 3) - 0.5) + 0.018 * (noise3(d.x * 9, d.y * 9, d.z * 9) - 0.5); const p = V(d.x * L * 0.98, d.y * L * 1.08, d.z * L * 0.93); O[i] = p.clone().add(C0); N[i] = p.clone().multiplyScalar(1 - (th * (0.75 + 0.6 * noise3(d.x * 3, d.y * 3, d.z * 3))) / p.length()).add(C0); };
  D.forEach(shape);
  // 哪些三角留下：靠背一侧高，敞口一侧低，边口参差；其余按最近的种子点分成石片，0 号是眼睛那个洞
  const nS = 20, seeds = Array.from({ length: nS }, () => { const s = r.sphere(); s.y = Math.abs(s.y) * 1.1 + 0.02; return s.normalize(); }), id = [], bk = V(back[0], 0, back[1]).normalize();
  for (let t = 0; t < I0.length; t += 3) { const c = O[I0[t]].clone().add(O[I0[t + 1]]).add(O[I0[t + 2]]).divideScalar(3), d = c.clone().sub(C0), f = V(d.x, 0, d.z).normalize().dot(bk), rim = lerp(0.20, 1.42, smooth((f + 0.1) / 0.95)) + (noise3(c.x * 3.2, c.y * 1.6, c.z * 3.2) - 0.5) * 0.42 + (noise3(c.x * 9, c.y * 4, c.z * 9) - 0.5) * 0.12; const e = d.clone().normalize(), hd = e.angleTo(HD) + (noise3(c.x * 7, c.y * 7, c.z * 7) - 0.5) * 0.12; if (hd < 0.24) { id.push(0); continue; } if (c.y < rim) { id.push(-1); continue; } e.add(V(noise3(c.x * 5, c.y * 5, c.z * 5) - 0.5, noise3(c.x * 5 + 9, c.y * 5, c.z * 5) - 0.5, noise3(c.x * 5, c.y * 5 + 9, c.z * 5) - 0.5).multiplyScalar(0.4)); let b = 1, bd = -9; for (let i = 1; i < nS; i++) { const q = seeds[i].dot(e); if (q > bd) { bd = q; b = i; } } id.push(b); }
  const em = new Map(); for (let t = 0; t < id.length; t++) for (let k = 0; k < 3; k++) em.set(I0[t * 3 + k] + '_' + I0[t * 3 + ((k + 1) % 3)], t);
  // 按三角一块块挑出来的边是锯齿台阶，逆光时亮成一圈直角白边：先吞掉单独支棱着的三角，再把各块交界上的点沿着交界线来回匀几遍，断口就成了一条有起伏的软线
  const nb = (t) => [0, 1, 2].map((k) => em.get(I0[t * 3 + ((k + 1) % 3)] + '_' + I0[t * 3 + k])).filter((o) => o !== undefined);
  for (let q = 0; q < 3; q++) { const old = id.slice(); for (let t = 0; t < id.length; t++) { const n = nb(t).map((o) => old[o]); if (n.length === 3 && n.filter((x) => x === old[t]).length < 2) { const x = n.find((x, i) => x !== old[t] && n.indexOf(x) !== i); if (x !== undefined) id[t] = x; } } }
  const bd = new Map(), link = (a, b) => { let s = bd.get(a); if (!s) bd.set(a, (s = new Set())); s.add(b); }; em.forEach((t, k) => { const [x, y] = k.split('_').map(Number), o = em.get(y + '_' + x); if (o !== undefined && id[o] !== id[t]) { link(x, y); link(y, x); } });
  for (let q = 0; q < 10; q++) { const nx = []; bd.forEach((s, v) => { const c = V(); s.forEach((w) => c.add(D[w])); nx.push([v, c.divideScalar(s.size).lerp(D[v], 0.4).normalize()]); }); for (const [v, d] of nx) D[v] = d; } bd.forEach((_, v) => shape(D[v], v));
  const PP = [], II = [], SC = [], SV = [], BK = [], cen = seeds.map(() => [V(), 0]); id.forEach((s, t) => { if (s >= 0) for (let k = 0; k < 3; k++) { cen[s][0].add(O[I0[t * 3 + k]]); cen[s][1]++; } });
  const info = seeds.map((s, i) => { const c = cen[i][1] ? cen[i][0].divideScalar(cen[i][1]) : V(0, 1, 0), d = c.clone().sub(C0).setY(0).normalize(); if (d.dot(bk) > 0.2) d.addScaledVector(bk, -0.9 * r()).normalize(); const sp = 1.1 + r() * 2.6, v = V(d.x * sp, 0.3 + r() * 2.4, d.z * sp), y0 = c.y - 0.06, tl = (v.y + Math.sqrt(v.y * v.y + 2 * grav * y0)) / grav; return { c, v, tl }; });
  const add = (p, s, b) => { PP.push(p.x, p.y, p.z); if (s < 0) { SC.push(0, 0, 0, -1); SV.push(0, 0, 0, 0); } else { const o = info[s]; SC.push(o.c.x, o.c.y, o.c.z, s + 0.5); SV.push(o.v.x, o.v.y, o.v.z, o.tl); } BK.push(...b); return PP.length / 3 - 1; };
  const lipE = [], vm = new Map(), vid = (i, s, inn) => { const k = i + '|' + s + '|' + inn; let v = vm.get(k); if (v === undefined) vm.set(k, (v = add(inn ? N[i] : O[i], s, [inn ? 0.5 : 1, 0.5, inn ? 1 : 0, 0]))); return v; };
  for (let t = 0; t < id.length; t++) { const s = id[t], a = I0[t * 3], b = I0[t * 3 + 1], c = I0[t * 3 + 2]; II.push(vid(a, s, 0), vid(b, s, 0), vid(c, s, 0), vid(a, s, 1), vid(c, s, 1), vid(b, s, 1)); for (const [x, y] of [[a, b], [b, c], [c, a]]) { const o = em.get(y + '_' + x); if (o === undefined || id[o] === s) continue; if (s < 0) { lipE.push([x, y, a, b, c]); continue; } const wv = (i, inn) => { const k = i + '|' + s + '|w' + inn; let v = vm.get(k); if (v === undefined) vm.set(k, (v = add(inn ? N[i] : O[i], s, [inn ? 0.6 : 0.8, 0.5, inn ? 1 : 0.6, 1]))); return v; }, w = [wv(x, 0), wv(y, 0), wv(x, 1), wv(y, 1)]; II.push(w[0], w[2], w[1], w[1], w[2], w[3]); } }
  // 立着的那半边的口沿：从外皮到内壁绕半圈，圆鼓鼓的一条，粗细随处变。石头还没裂开时（uSt.y≤0）它收平在缝里，免得从别的石片里顶出来：鼓出去的量放在 sc.xyz、圆口的法线放在 sv.xyz，sc.w=-2 作记号
  const T = new Map(), K = 5, lipV = new Map(); for (const [x, y, a, b, c] of lipE) { const n = O[b].clone().sub(O[a]).cross(O[c].clone().sub(O[a])), t = O[y].clone().sub(O[x]).cross(n).normalize(); for (const v of [x, y]) (T.get(v) || T.set(v, V()).get(v)).add(t); }
  for (let q = 0; q < 3; q++) { const nx = []; T.forEach((t, v) => { const c = t.clone().normalize(); bd.get(v).forEach((w) => { if (T.has(w)) c.add(T.get(w).clone().normalize()); }); nx.push([v, c]); }); for (const [v, c] of nx) T.set(v, c); }
  const lip = []; T.forEach((t, v) => { t.normalize(); const m = O[v].clone().add(N[v]).multiplyScalar(0.5), h = O[v].clone().sub(m), n = h.clone().normalize(), p = O[v], R = h.length() * (0.95 + 1.7 * noise3(p.x * 4.3 + 5, p.y * 4.3, p.z * 4.3) + 0.5 * noise3(p.x * 13, p.y * 13, p.z * 13)); t.addScaledVector(n, -t.dot(n)).normalize(); const ids = [];
    for (let j = 0; j <= K; j++) { const a = (Math.PI * j) / K, cs = Math.cos(a), sn = Math.sin(a), q = m.clone().addScaledVector(h, cs), nn = n.clone().multiplyScalar(cs).addScaledVector(t, sn).normalize(); PP.push(q.x, q.y, q.z); SC.push(t.x * R * sn, t.y * R * sn, t.z * R * sn, -2); SV.push(nn.x, nn.y, nn.z, 0); BK.push(1 - 0.3 * j / K, 0.5, 0.85 * smooth((j / K - 0.45) / 0.55), 1); ids.push(PP.length / 3 - 1); } lipV.set(v, ids); lip.push({ p: m.clone().addScaledVector(t, R), t: t.clone(), n }); });
  for (const [x, y] of lipE) { const a = lipV.get(x), b = lipV.get(y); for (let j = 0; j < K; j++) II.push(a[j], a[j + 1], b[j], b[j], a[j + 1], b[j + 1]); }
  const g = geoOf(PP, II, { bake: BK }); g.setAttribute('sc', new THREE.BufferAttribute(new Float32Array(SC), 4)); g.setAttribute('sv', new THREE.BufferAttribute(new Float32Array(SV), 4));
  const u = { uSt: { value: new THREE.Vector4(0, -1, 0, grav) }, uPop: { value: -1 } };
  const m = weather(mat({ color: 0xffffff, roughness: 0.9, side: THREE.DoubleSide, bake: true, envMapIntensity: 0.5, uniforms: u, vdecl: 'attribute vec4 sc, sv; uniform vec4 uSt; uniform float uPop; vec3 rot3(vec3 v, vec3 k, float a){ return v*cos(a)+cross(k,v)*sin(a)+k*dot(k,v)*(1.-cos(a)); }',
    vert: `if(sc.w<-1.5){ float k=smoothstep(0.,.12,uSt.y); p+=sc.xyz*k; n=normalize(mix(n,sv.xyz,k)+1e-5); } if(sc.w>0.){ float s=floor(sc.w); vec3 o=normalize(sc.xyz-vec3(0.,.8,0.)+1e-3); vec3 q=p-sc.xyz; vec3 mv=o*uSt.x*(.006+.022*fract(s*.37)); float bt=s<.5?max(uPop,uSt.y):uSt.y; if(bt>0.){ float d=.05*fract(s*.61); float t=clamp(bt-d,0.,sv.w); float fl=t/sv.w; vec3 k=normalize(vec3(sin(s*3.1),cos(s*5.7),sin(s*1.7+2.))); float a=t*(3.+4.*fract(s*.73)); q=rot3(q,k,a)*mix(1.,.38+.34*fract(s*.29),fl); n=rot3(n,k,a); mv+=sv.xyz*t-vec3(0.,.5*uSt.w*t*t,0.); } p=sc.xyz+q+mv; }`,
    decl: 'uniform vec4 uSt;',
    surf: `float a=fbm3(p*2.6), b=vnoise(p*9.), c=vnoise(p*41.), lc=lod(41.); float cv=vnoise(p*vec3(3.1,2.1,3.1)+a*1.6)*2.-1.; float cr=pow(clamp(1.08-sqrt(cv*cv+.0064),0.,1.),8.); /* 沟底要圆：折成尖角的话，凹凸在 2×2 像素里跳变，裂缝就成了一串点状锯齿 */
      vec3 g=mix(vec3(.085,.09,.10),vec3(.30,.29,.27),a*.8+b*.25); g=mix(g,vec3(.07,.17,.22),smoothstep(.56,.72,vnoise(p*2.3+7.))*.5); g=mix(g,vec3(.30,.17,.10),smoothstep(.6,.75,vnoise(p*2.1+17.))*.4); g*=.75+.5*mix(.5,c,lc); g=mix(g,g*.35,cr*.8);
      g=mix(g,vec3(.23,.19,.165)*(.55+.7*b)*(.8+.4*c*lc),bk.z*.8);
      if(bk.z>.2){ float ln=smoothstep(.50,.66,vnoise(p*3.4+31.)*.7+b*.3)*step(20.,uSt.y); g=mix(g,mix(vec3(.10,.16,.115),vec3(.30,.33,.22),c*lc+.3*b),ln*.6*bk.z); g*=mix(1.,.62+.76*vnoise(p*vec3(5.,2.2,5.)+9.),bk.z); }
      float cq=vnoise(p*vec3(6.,2.6,6.)+a)-.5; cq=sqrt(cq*cq+.0036);
      float ms=smoothstep(.52,.86,n.y*.55+a*.6+b*.12)*(1.-bk.z); /* 立了许多年以后（burst 很大）：苔从口沿往两面爬下来 */ ms=max(ms,step(20.,uSt.y)*smoothstep(.30,.58,n.y*.42+a*.45+b*.28)*(1.-.45*bk.z)*smoothstep(.2,.7,p.y)); vec3 mo=mix(vec3(.02,.085,.035),vec3(.10,.24,.06),c*lc+.35*b); s.col=mix(g,mo,ms); s.sss=vec3(.06,.13,.02)*ms; s.rough=mix(.86,1.,ms); s.h=a*.05+b*.014+c*.004*lc-cr*.025+ms*(.012+.010*c)+bk.z*(vnoise(p*4.3+3.)*.10+cq*.07); s.ao=bk.x*(1.-cr*.4);
      float hv=pow(1.-abs(vnoise(p*vec3(2.2,1.7,2.2)+a*2.)*2.-1.),9.); s.emit+=vec3(1.,.195,.045)*uSt.z*(hv*.8*(1.-bk.z)+bk.w*1.6+bk.z*(.15+.35*a))*(1.-ms*.6);` }));
  const egg = mesh(g, m); egg.userData.lod = false; // 壳口那圈唇是在着色器里撑开的，网格上看是零面积：自动减面会把它整圈收掉，中等画幅下壳就破了
  return { root: egg, u, lip, hole: HD, center: C0, set({ crack = 0, burst = -1, heart = 0, pop = -1 }) { u.uSt.value.set(crack, burst, heart, grav); u.uPop.value = pop; }, seat: V(0.10, 0.12, 0) };
}

// —————————————————— 上千道流星（被放跑的天马）
/** 流星从高处斜着划满天空。each: 出生时刻均匀错开；set({ t 从几时开始算的秒数, k }) */
export function starRain({ n = 2400, seed = 3, dir = [-0.62, -0.42, 0.16], box = [560, 210, 300], c = [40, 130, -330], life = [1.2, 2.6] } = {}) {
  const r = rng(seed), g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1, 8, 1); g.index = q.index; for (const k of ['position', 'normal', 'uv']) g.setAttribute(k, q.attributes[k]); g.instanceCount = n;
  const A = new Float32Array(n * 4), B = new Float32Array(n * 4); for (let i = 0; i < n; i++) { A.set([(r() - 0.5) * box[0] + c[0], (r() - 0.5) * box[1] + c[1], (r() - 0.5) * box[2] + c[2], r()], i * 4); B.set([lerp(life[0], life[1], r()), 0.25 + 1.1 * r() ** 4, 70 + r() * 120, r()], i * 4); }
  g.setAttribute('ra', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('rb', new THREE.InstancedBufferAttribute(B, 4)); const u = { uRt: { value: 0 }, uRk: { value: 0 }, uRd: { value: V(...dir).normalize() } };
  const m = fx({ add: true, side: THREE.DoubleSide, uniforms: u, fog: 0, vdecl: 'attribute vec4 ra, rb; uniform float uRt; uniform vec3 uRd; varying vec4 vS;', decl: 'uniform float uRk; varying vec4 vS;',
    vs: `float ps=ra.w*2.4; float tt=uRt-ps*.9; float cy=floor(max(tt,0.)/(rb.x+.35)); float lf=(tt-cy*(rb.x+.35))/rb.x; float on=step(0.,tt)*step(0.,lf)*step(lf,1.); vec3 d=normalize(uRd+(vec3(fract(ra.w*17.),fract(ra.w*31.),fract(ra.w*53.))-.5)*.10); vec3 hd=ra.xyz+vec3(fract(cy*.37+ra.w)*90.-45.,fract(cy*.73+ra.w)*60.-30.,0.)+d*rb.z*(lf*1.7-.6); float ln=mix(12.,38.,rb.w)*smoothstep(0.,.25,lf);
      vec3 c0=hd-d*ln*(.5-position.x); vec3 sd=normalize(cross(d,cameraPosition-c0)); float ds=distance(cameraPosition,c0); float wd=max(rb.y*.62,ds*.0016); p=c0+sd*position.y*wd*2.4; vS=vec4(on*sin(3.1416*clamp(lf,0.,1.)),rb.w,rb.y,0.);`,
    fs: 'float x=vUv.x, y=abs(vUv.y-.5)*2.; float tl=x*x*x; float core=exp(-y*y*26.)*tl; float gl=exp(-y*y*5.)*tl*.22; float hd=exp(-(1.-x)*(1.-x)*900.-y*y*7.)*2.2; col=mix(vec3(.30,.55,1.),vec3(.72,.88,1.),vS.y)*(core*1.5+gl+hd)*(.8+2.2*vS.z)*vS.x*uRk; a=1.;' });
  const root = new THREE.Mesh(g, m); root.frustumCulled = false; root.renderOrder = -600; return { root, u, set({ t = 0, k = 0 }) { u.uRt.value = t; u.uRk.value = k; root.visible = k > 0.001 && t > 0; } };
}

// —————————————————— 微尘：黑里也有东西在飘
export function dust({ n = 260, box = [16, 6, 14], seed = 5, size = 0.012 } = {}) {
  const r = rng(seed), g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 2); g.index = q.index; for (const k of ['position', 'normal', 'uv']) g.setAttribute(k, q.attributes[k]); g.instanceCount = n; const A = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) A[i] = r(); g.setAttribute('sd', new THREE.InstancedBufferAttribute(A, 4));
  const u = { uDb: { value: V(...box) }, uDc: { value: V() }, uDk: { value: new THREE.Color(0, 0, 0) }, uDz: { value: size } };
  const m = fx({ add: true, uniforms: u, fog: 0, vdecl: 'attribute vec4 sd; uniform vec3 uDb, uDc; uniform float uDz; varying float vT;', decl: 'uniform vec3 uDk; varying float vT;',
    vs: 'vec3 c=fract(sd.xyz+vec3(.012,-.006,.008)*uTime*(.5+sd.w)+.03*vec3(sin(uTime*.3+sd.w*40.),cos(uTime*.23+sd.x*50.),0.)); vec3 e=min(c,1.-c)*6.; vT=clamp(min(e.x,min(e.y,e.z)),0.,1.)*(.5+.5*sin(uTime*(.6+sd.w)+sd.y*60.)); c=(c-.5)*uDb+uDc; float ds=distance(cameraPosition,c); vT*=smoothstep(.25,.9,ds); vec3 rr=vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x), up=vec3(viewMatrix[0].y,viewMatrix[1].y,viewMatrix[2].y); p=c+(rr*position.x+up*position.y)*max(uDz*(.5+sd.w),ds*.0012);',
    fs: 'float r=length(vUv-.5)*2.; col=uDk*exp(-r*r*4.)*vT*(1.-smoothstep(.8,1.,r)); a=1.;' });
  const root = new THREE.Mesh(g, m); root.frustumCulled = false; root.renderOrder = 9; return { root, u, set({ c = [0, 1.5, 0], col = [0, 0, 0], size: z = size, box: b } = {}) { u.uDc.value.set(...(c.isVector3 ? c.toArray() : c)); u.uDk.value.setRGB(...col); u.uDz.value = z; if (b) u.uDb.value.set(...b); root.visible = col[0] + col[1] + col[2] > 1e-5; } };
}

// —————————————————— 一颗星 / 一粒灯：远处的小光点，带极淡的十字芒
export function glint() {
  const u = { uP: { value: new THREE.Vector4() }, uC: { value: new THREE.Color() } };
  const m = fx({ add: true, uniforms: u, fog: 0, vdecl: 'uniform vec4 uP;', decl: 'uniform vec3 uC;', vs: 'vec3 z=normalize(cameraPosition-uP.xyz), x=normalize(cross(vec3(0.,1.,0.),z)), y=cross(z,x); p=uP.xyz+(x*position.x+y*position.y)*uP.w*16.;',
    fs: 'vec2 q=(vUv-.5)*16.; float r=length(q); float e=1.-smoothstep(4.,8.,r); float tw=.86+.14*sin(uTime*2.3); col=uC*(1.6*exp(-r*r*2.6)+.35*exp(-r*1.5)+.16*(exp(-abs(q.x)*7.-abs(q.y)*.8)+exp(-abs(q.y)*7.-abs(q.x)*.8)))*e*tw; a=1.;' });
  const root = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); root.frustumCulled = false; root.renderOrder = -400;
  return { root, set({ p = [0, 0, 0], r = 0.5, k = 1, col = [1, 0.95, 0.85] }) { u.uP.value.set(...(p.isVector3 ? p.toArray() : p), r); u.uC.value.setRGB(...col).multiplyScalar(k); root.visible = k > 0.001; } };
}

// —————————————————— 竹竿：七八节接起来的，越往梢越细，会弯成一张弓
export function bamboo({ joints = 8 } = {}) {
  const N = joints * 12, R = 8, P = [], T = [], I = [], nor = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= R; j++) { const v = i / N, a = j / R * TAU, w = Math.abs(((v * joints) % 1) - 0.5) * 2, k = 1 + 0.42 * Math.max(0, (w - 0.86) / 0.14) + 0.12 * (Math.floor(v * joints + 1e-6) % 2); P.push(Math.cos(a) * k, v, Math.sin(a) * k); nor.push(Math.cos(a), 0, Math.sin(a)); T.push(j / R, v); }
  for (let i = 0; i < N; i++) for (let j = 0; j < R; j++) { const a = i * (R + 1) + j; I.push(a, a + R + 1, a + 1, a + 1, a + R + 1, a + R + 2); }
  const g = geoOf(P, I, { uv: T, nor }), u = { uA: { value: new THREE.Vector4() }, uD: { value: new THREE.Vector4() }, uB: { value: new THREE.Vector4() }, uCut: { value: new THREE.Vector2(0, 1) } };
  const m = mat({ color: 0xffffff, roughness: 0.5, uniforms: u, vdecl: 'uniform vec4 uA,uD,uB;', decl: 'uniform vec2 uCut;', // uA 根, 长; uD 方向, 粗; uB 弯向(未归一), 晃
    vert: 'float v=p.y; vec3 d=normalize(uD.xyz); vec3 b=uB.xyz; vec3 X=normalize(cross(d,vec3(.13,.2,1.))), Z=cross(X,d); float r=uD.w*mix(1.,.38,v); vec3 q=uA.xyz+d*(uA.w*(v-.12*dot(b,b)*v*v*v))+b*uA.w*(v*v*.55+uB.w*v*v*.05); n=normalize(X*n.x+Z*n.z); p=q+X*p.x*r+Z*p.z*r;',
    surf: 'if(uv.y<uCut.x||uv.y>uCut.y) discard; float a=vnoise(vec3(uv.x*9.,uv.y*60.,1.)); float j=abs(fract(uv.y*8.)-.5)*2.; s.col=mix(vec3(.30,.33,.09),vec3(.52,.42,.17),a*.6+step(.5,fract(uv.y*4.))*.35); s.col=mix(s.col,vec3(.12,.09,.04),smoothstep(.93,.99,j)); s.rough=.45+.2*a;' });
  const root = mesh(g, m); root.frustumCulled = false; root.customDepthMaterial && (root.castShadow = true);
  return { root, u, set({ from = [0, 0, 0], dir = [0, 1, 0], len = 6, r = 0.03, bend = [0, 0, 0], sway = 0, cut = [0, 1] } = {}) { const a = (x) => (x.isVector3 ? x.toArray() : x); u.uA.value.set(...a(from), len); u.uD.value.set(...a(dir), r); u.uB.value.set(...a(bend), sway); u.uCut.value.set(...cut); } };
}

// —————————————————— 喷嚏的金环
export function dustRing() {
  const u = { uT: { value: 0 }, uKk: { value: 0 } }, m = fx({ add: true, uniforms: u, fog: 0, decl: 'uniform float uT,uKk;', fs: `vec2 q=(vUv-.5)*2.6; float r=length(q); vec2 d=q/max(r,1e-3); float n=fbm3(vec3(d*2.2,r*2.-uT*1.3)); float n2=vnoise(vec3(d*9.,r*7.-uT*2.)); float w=.10+.10*uT; float x=(r-1.-(n-.5)*.34)/w; float ring=exp(-x*x)*(.35+1.1*n)*(.5+.8*n2); float in_=exp(-r*r*1.6)*.12*exp(-uT*2.); float g=step(.93,h21(floor(q*70.)+floor(uT*0.)))*exp(-x*x*.4)*2.4*smoothstep(.5,.12,length(fract(q*70.)-.5))*(.5+.5*sin(uT*9.+h21(floor(q*70.))*60.)); col=vec3(1.,.55,.20)*(ring*1.5+in_)+vec3(1.,.8,.45)*g; col*=uKk; a=1.;` });
  const root = new THREE.Group(), o = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); o.renderOrder = 8; root.add(o); return { root, set({ t = 0, r = 1, k = 1 } = {}) { u.uT.value = t; u.uKk.value = k; o.scale.setScalar(r * 2.6); root.visible = k > 0.001; } };
}

// —————————————————— 远处的银枝
export function silverTwig() {
  const N = 80, g = new THREE.BufferGeometry(), P = new Float32Array((N + 1) * 4 * 3), T = [], I = [], u = { uK: { value: 1 } }; for (let i = 0; i <= N; i++) for (let j = 0; j < 4; j++) T.push(i / N, j / 3); for (let i = 0; i < N; i++) for (let j = 0; j < 3; j++) { const a = i * 4 + j; I.push(a, a + 4, a + 1, a + 1, a + 4, a + 5); }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(P.length).fill(0.5), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I);
  const m = fx({ add: true, uniforms: u, fog: 0, side: THREE.DoubleSide, fs: 'float y=abs(vUv.y-.5)*2.; float core=exp(-y*y*30.), gl=exp(-y*y*4.)*.16; float n=vnoise(vec3(vUv.x*60.,vUv.y*3.,1.)); col=mix(vec3(.55,.66,.85),vec3(.95,.97,1.),n)*(core*(.5+.6*n)+gl)*smoothstep(0.,.12,vUv.x)*(1.-.55*smoothstep(.7,1.,vUv.x)); a=uK;' });
  const root = new THREE.Mesh(g, m); root.frustumCulled = false; root.renderOrder = -450; let c, key = '';
  return { root, at: (q) => c.getPointAt(clamp(q)), set({ pts = [[-50, 40, -100], [0, 40, -100]], k = 1, r = 0.55 } = {}) { u.uK.value = k; root.visible = k > 0.001; const s = JSON.stringify(pts) + r; if (s === key) return; key = s; c = new THREE.CatmullRomCurve3(pts.map((p) => V(...p))); for (let i = 0; i <= N; i++) { const q = i / N, p = c.getPointAt(q), n = c.getTangentAt(q), z = Math.sin(q * 23) * 0.5 + Math.sin(q * 51 + 1) * 0.3, side = V(-n.y, n.x, 0).normalize(), w = r * lerp(1.5, 0.6, q) * 4; for (let j = 0; j < 4; j++) { const y = (j / 3 - 0.5) * w + z; P.set([p.x + side.x * y, p.y + side.y * y, p.z], (i * 4 + j) * 3); } } g.attributes.position.needsUpdate = true; } };
}

// —————————————————— 小号整岛
export function miniIsle() {
  const L = [], r = rng(12), cone = (x, z, y0, y1, R, tone, k = 1, seg = 14, ring = 12) => { const P = [], T = [], B = [], I = []; for (let j = 0; j <= ring; j++) for (let i = 0; i <= seg; i++) { const v = j / ring, a = (i % seg) / seg * TAU, y = lerp(y0, y1, v), up = y1 > y0, w = R * (up ? (0.62 + 0.5 * (1 - v) ** 1.6) * (v > 0.93 ? 1 - (v - 0.93) * 5 : 1) : (1 - v) ** 0.8) * (0.78 + 0.5 * ridge3(Math.cos(a) * 1.6 + tone * 9, y * 0.05, Math.sin(a) * 1.6, 2)) * k; P.push(x + Math.cos(a) * w, y, z + Math.sin(a) * w); T.push(i / seg, v); B.push(up ? 0.55 + 0.45 * v : 0.4, 0.5, up ? v : 0, tone); } const W = seg + 1; for (let j = 0; j < ring; j++) for (let i = 0; i < seg; i++) { const a = j * W + i; up_(I, a, W, y1 > y0); } if (y1 > y0) { const c = P.length / 3; P.push(x, y1 + 0.2, z); T.push(0.5, 1); B.push(1, 0.5, 1, tone); for (let i = 0; i < seg; i++) I.push(ring * W + i, c, ring * W + i + 1); } L.push(geoOf(P, I, { uv: T, bake: B })); };
  const up_ = (I, a, W, f) => (f ? I.push(a, a + W, a + 1, a + 1, a + W, a + W + 1) : I.push(a, a + 1, a + W, a + 1, a + W + 1, a + W));
  cone(0, 0, -46, 0, 11, 0.2, 1, 40, 22); cone(-13.5, -20.5, -46, 14, 7, 0.7, 1, 22, 24); cone(15, -13, -46, -5, 6, 0.9); cone(19, 5, -46, -13, 6.4, 0.4); cone(3, 19, -46, -19, 6, 0.1); cone(-9, 15, -46, -27, 5, 0.6); cone(-10.5, 8, -46, -15, 6.4, 0.3); cone(-3, 14.5, -46, -25, 8, 0.5); cone(11, 9.5, -46, -11, 6, 0.8); cone(-13, 6, -46, -31, 6, 0.2);
  cone(7, -1, -43, -46.1, 1, 0, 1); cone(7, -1, -44, -80, 25, 0.5, 1, 34, 14); cone(-13.5, -23, -44, -70, 11, 0.6, 1, 20, 10); for (let i = 0; i < 9; i++) { const a = r() * TAU, d = 6 + r() * 14; cone(7 + Math.cos(a) * d, -1 + Math.sin(a) * d, -52, -74 - r() * 12, 2.4 + r() * 2.4, r(), 1, 8, 6); }
  const rock = L.length, blob_ = (x, y, z, s, t) => { const g = new THREE.IcosahedronGeometry(1, 1), P = g.attributes.position.array, q = []; for (let i = 0; i < P.length; i += 3) q.push(x + P[i] * s * (0.8 + 0.5 * hash(i + x)), y + P[i + 1] * s * 0.62, z + P[i + 2] * s * (0.8 + 0.5 * hash(i + z))); const n = q.length / 3; L.push(geoOf(q, Array.from({ length: n }, (_, i) => i), { uv: new Array(n * 2).fill(0), bake: Array.from({ length: n }, () => [0.9, 0.5, t, 2]).flat() })); };
  for (const [x, z, y, R, n] of [[0, 0, 0.8, 8, 16], [-10.5, 8, -13, 5, 12], [-3, 14.5, -23, 6.5, 14], [11, 9.5, -9, 5, 10], [-13, 6, -29, 5, 10], [6, 16, -42, 16, 26], [-14, 12, -42, 8, 12], [18, 5, -12, 4, 6]]) for (let i = 0; i < n; i++) { const a = r() * TAU, d = R * (0.35 + 0.65 * r()); blob_(x + Math.cos(a) * d, y + 1 + r() * 1.6, z + Math.sin(a) * d, 1.1 + r() * 1.5, r()); }
  void rock; const g = merge(L), u = { uMi: { value: new THREE.Vector4(1, 0, 1, 0) } };
  const m = mat({ color: 0xffffff, roughness: 0.9, side: THREE.DoubleSide, bake: true, envMapIntensity: 0.4, uniforms: u, decl: 'uniform vec4 uMi;', surf: `float a=vnoise(p*.22), b=vnoise(p*vec3(.9,.35,.9)), c=vnoise(p*2.1); vec3 k; if(bk.w<1.5){ k=mix(vec3(.04,.27,.15),vec3(.02,.15,.27),smoothstep(.62,.95,a*.6+bk.w*.5)); k=mix(vec3(.24,.10,.05),k,smoothstep(.0,.55,bk.z+(a-.5)*.5)); k*=.45+.9*b; k=mix(k,vec3(.05,.19,.07),smoothstep(.5,.85,n.y)); k=mix(k,vec3(.70,.42,.12),smoothstep(.80,.92,b)*.35*bk.z); } else { k=mix(vec3(.62,.16,.24),vec3(.95,.52,.55),c*.6+n.y*.35); k=mix(k,vec3(.05,.22,.08),step(.72,bk.z)); }
    vec3 cold=mix(vec3(dot(k,vec3(.3,.5,.2)))*vec3(.6,.75,1.),vec3(.5,.62,.8),smoothstep(.2,.8,n.y)*.8); if(bk.w>1.5&&uMi.z<.02) discard; k=mix(cold,k,uMi.z); s.col=k*bk.x*(1.-uMi.w*.985); s.h=b*.12; s.rim*=1.-uMi.w*.9; s.emit+=vec3(.05,.08,.12)*uMi.w*pow(1.-abs(dot(n,normalize(cameraPosition-wp))),2.)*.35;` });
  const root = new THREE.Group(); root.add(mesh(g, m));
  // 一线瀑布与它的亮珠
  const wm = fx({ add: false, uniforms: u, decl: 'uniform vec4 uMi; uniform vec3 uKeyCol;', side: THREE.DoubleSide, fs: 'float f=vnoise(vec3(vUv.x*7.,vUv.y*9.-uTime*1.6,1.)); float e=1.-pow(abs(vUv.x-.5)*2.,3.); float t=1.-vUv.y; a=e*(.25+.6*f)*(1.-smoothstep(.72,1.,t))*(1.-uMi.w); float bd=step(.80,vnoise(vec3(vUv.x*5.,vUv.y*46.-uTime*.8,4.)))*smoothstep(.66,.8,t)*(1.-smoothstep(.9,1.,t)); a=max(a,bd*e); col=mix(vec3(.45,.6,.7),uKeyCol*.24+.35,f)*mix(.5,1.,uMi.x);' });
  const w = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 84, 1, 20), wm); w.geometry.translate(0, -42, 0); { const q = w.geometry.attributes.position; for (let i = 0; i < q.count; i++) { const v = -q.getY(i) / 84; q.setZ(i, 4 * Math.sqrt(v) + 4.6 * smooth((v - 0.5) / 0.05) + 26 * Math.max(0, v - 0.75) ** 1.5); } } w.position.set(-16, 1.4, -11.5); w.rotation.y = Math.atan2(-0.62, 0.78); root.add(w);
  const sn = littleSun(), hold = new THREE.Group(); hold.add(sn.root); root.add(hold); const SP = V(16, 44, -58), _p = V();
  return { root, set({ sun = 1, lamp = 0, green = 1, dark = 0, sunR = 2.2 } = {}) { u.uMi.value.set(Math.max(sun, lamp), lamp, green, dark); w.visible = dark < 0.98 && green > 0.05; const k = Math.max(sun, lamp); root.updateMatrixWorld(true); _p.copy(SP).applyMatrix4(root.matrixWorld); const sc = root.matrixWorld.getMaxScaleOnAxis(); hold.matrixAutoUpdate = false; hold.matrix.copy(root.matrixWorld).invert(); hold.matrixWorldNeedsUpdate = true; sn.set({ p: _p, r: sunR * sc, k }); }, anchors: { sun: SP } };
}
