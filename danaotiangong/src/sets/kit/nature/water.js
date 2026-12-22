// 水：大海与湖面（同一材质）、瀑布、水雾、海底、焦散光柱。
import { THREE, V, clamp, lerp, smooth, rng, hash, noise3, fbm3, TAU, geoOf, merge, INK } from './core.js';
import { mat, fx, mesh } from '../../../engine/mat.js';
import { U } from '../../../engine/globals.js';

const C = (c) => (c && c.isColor ? c : new THREE.Color(c));
/** 特效材质里要用主光时声明这一段（uniform 已由引擎共享）。 */
export const KEY = 'uniform vec3 uKeyDir, uKeyCol;';

// 波形：一串方向各异、逐级变密的尖峰正弦，带解析导数，不用差分，远处按像素足迹淡掉高频，不闪。
const WAVES = /* glsl */`
uniform vec4 uWv; /* 振幅(米), 基频(1/米), 速度, 陡度 */ uniform vec3 uDeep, uShal, uFoamC; uniform vec4 uSh; uniform sampler2D tShore; uniform float uFoam, uRefl; uniform vec2 uDim;
vec3 waves(vec2 x, float px){ float a=1., f=uWv.y, s=0., w=0.; vec2 d=vec2(0.), q=x; float an=.7; for(int i=0;i<9;i++){ vec2 dir=vec2(cos(an),sin(an)); float ph=dot(q,dir)*f+uTime*uWv.z*sqrt(f*9.8)*.55+float(i)*1.7; float e=exp(uWv.w*(sin(ph)-1.)); float g=1.-smoothstep(.25,.9,f*px*.6); float dv=e*uWv.w*cos(ph)*f; s+=a*e*g; d+=dir*dv*a*g; w+=a; q+=dir*dv*a*.35/f*.6; a*=.62; f*=1.72; an+=2.4; } return vec3(s/w, d/w)*uWv.x; }
`;
const SKYREF = (neb) => /* glsl */`
uniform vec3 uTop,uMid,uBot,uSunDir,uSunCol; uniform float uMidH,uGain,uNebK,uRot,uHalo; ${neb ? 'uniform samplerCube uNeb;' : ''}
vec3 skyRef(vec3 n){ float y=abs(n.y); vec3 c=mix(uMid,uTop,1.-pow(1.-smoothstep(0.,1.,y),1./max(uMidH,.02)*.6))*uGain;
${neb ? 'float s=sin(uRot),k=cos(uRot); vec3 q=vec3(k*n.x-s*n.z,y,s*n.x+k*n.z); c+=textureLod(uNeb,q,0.).rgb*uNebK;' : ''}
 float a=acos(clamp(dot(normalize(vec3(n.x,y,n.z)),uSunDir),-1.,1.)); c+=uSunCol*uHalo*(.05*exp(-a*3.2)+.2*exp(-a*16.)); return c; }`;
const WATER_SURF = /* glsl */`
	float D = length(cameraPosition - wp); vec3 v = (cameraPosition - wp) / max(D, 1e-3); float px = length(fwidth(wp.xz));
	vec3 W = waves(wp.xz, px); float fl = exp(-D * uSh.w); vec3 N2 = normalize(vec3(-W.y, 1., -W.z)); if (dot(N2, v) < .02) N2 = normalize(N2 + v * .12);
	float fr = .02 + .98 * pow(1. - clamp(dot(N2, v), 0., 1.), 5.); fr = mix(fr, .55, smoothstep(.0, 1., clamp(px * .02, 0., .6)));
	vec3 R = reflect(-v, N2); vec3 sk = skyRef(R); vec3 mr = mirror(wp, N2 * vec3(6.,1.,6.), .5);
	vec2 su = (wp.xz - uSh.xy) / uSh.z + .5; float sh = texture2D(tShore, su).r; float ins = step(0., su.x) * step(su.x, 1.) * step(0., su.y) * step(su.y, 1.); sh = mix(1., sh, ins);
	float hgt = W.x / max(uWv.x, 1e-4); vec3 body = mix(uDeep, uShal, clamp(hgt * hgt * 1.1 + (1. - sh) * .7, 0., 1.));
	float back = pow(clamp(dot(v, -vec3(uKeyDir.x, 0., uKeyDir.z)) * .5 + .5, 0., 1.), 3.);
	body += uShal * uKeyCol * hgt * hgt * back * .35;
	vec3 H = normalize(v + uKeyDir); float nh = clamp(dot(N2, H), 0., 1.); float pwr = mix(420., 40., clamp(px * .4, 0., 1.)); vec3 gl = uKeyCol * pow(nh, pwr) * (pwr * .02) * (.25 + fr);
	float f1 = fbm2(wp.xz * uWv.y * 5. + vec2(uTime * .13, W.x * .6)); float f2 = vnoise2(wp.xz * uWv.y * 31. - uTime * .2);
	float bands = sin(sh * 26. - uTime * 1.1 + f1 * 5.) * .5 + .5; float foam = (1.-smoothstep(.0,.62, sh)) * smoothstep(.45, .8, f1 + bands * .22 * (1.-smoothstep(.1,.9,sh)) + (1. - smoothstep(0., .16, sh)) * .5);
	foam += smoothstep(.55, .85, hgt) * smoothstep(.5, .75, f1) * .7; foam *= uFoam * (.55 + .6 * f2);
	s.col = mix(body * .35, uFoamC, clamp(foam, 0., 1.)); s.rough = 1.; s.metal = 0.; s.rim = 0.;
	s.emit += (body * .30 + sk * fr * uRefl * (uMirK > 0. ? .25 : 1.) + mr * .9 + gl) * (1. - clamp(foam, 0., 1.) * .85);
	s.a = 1.;
`;
/** 岸线距离图：shore(x,z) → 离岸米数；在 size 米见方里采样成贴图，用来铺岸边泡沫 */
function shoreTex(shore, [cx, cz], size, reach, n = 160) {
  const D = new Uint8Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = cx + ((i + 0.5) / n - 0.5) * size, z = cz + ((j + 0.5) / n - 0.5) * size; D[j * n + i] = shore ? clamp(shore(x, z) / reach) * 255 : 255; }
  const t = new THREE.DataTexture(D, n, n, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
/**
 * 水面/大海。size 边长（米），y 高度，sky: makeSky 的返回值（给了才有准确的星云倒影），amp 浪高，freq 基频（1/米，海 .02–.05，池 .4–1.2），speed，
 * steep 浪尖锐度，deep/shal 深浅水色，foam 泡沫 0..1，shore(x,z)→离岸米数，shoreArea:{c:[x,z],size}，reach 泡沫伸展米数，refl 倒影强度，round 圆形水面
 * 镜头里再 c.mirror(y) 就有实物倒影。
 */
export function water({ size = 60, y = 0, sky = null, amp = 0.05, freq = 0.7, speed = 1, steep = 1.6, deep = 0x0c3a4c, shal = 0x3f8f86, foamCol = 0xe9f0ea, foam = 0.6, shore, shoreArea, reach = 3, refl = 1, round = true, seg = 96 } = {}) {
  const su = sky?.u, area = shoreArea || { c: [0, 0], size }, dflt = { uTop: { value: C(0x14285c) }, uMid: { value: C(0x6f90c8) }, uBot: { value: C(0) }, uMidH: { value: 0.28 }, uGain: { value: 1 }, uNebK: { value: 0 }, uRot: { value: 0 }, uSunDir: { value: V(0, 1, 0) }, uSunCol: { value: C(0) }, uHalo: { value: 0.3 } };
  const sk = {}; for (const k in dflt) sk[k] = su?.[k] || dflt[k]; if (su?.uNeb?.value) sk.uNeb = su.uNeb;
  // 高光与菲涅尔都自己算，关掉内置镜面反射，否则逆光掠射角整片海会泛白
  const m = mat({ color: 0xffffff, roughness: 1, rim: 0, specularIntensity: 0, envMapIntensity: 0.15, decl: WAVES + SKYREF(!!sk.uNeb), surf: WATER_SURF, uniforms: { ...sk, uWv: { value: new THREE.Vector4(amp, freq, speed, steep) }, uDeep: { value: C(deep) }, uShal: { value: C(shal) }, uFoamC: { value: C(foamCol) }, uFoam: { value: foam }, uRefl: { value: refl }, uDim: { value: new THREE.Vector2(size, size) }, tShore: { value: shoreTex(shore, area.c, area.size, reach) }, uSh: { value: new THREE.Vector4(area.c[0], area.c[1], area.size, 0.002) } } });
  const g = round ? new THREE.CircleGeometry(size / 2, seg) : new THREE.PlaneGeometry(size, size); g.rotateX(-Math.PI / 2);
  const root = mesh(g, m, { cast: false, receive: false, pos: [0, y, 0], cull: false }); return { root, u: m.userData.u, set(o) { const u = m.userData.u; if (o.amp !== undefined) u.uWv.value.x = o.amp; if (o.foam !== undefined) u.uFoam.value = o.foam; if (o.refl !== undefined) u.uRefl.value = o.refl; } };
}
/** 大海：花果山外的海。scale 视觉尺度 1 = 以米计的真海；大远景俯瞰群山时用 .3–.6 让浪显得更细 */
export const ocean = (o = {}) => water({ size: 9000, amp: 1.6, freq: 0.045, speed: 0.9, steep: 1.9, deep: 0x0a3350, shal: 0x2f8a86, foam: 0.8, reach: 30, ...o });

// —— 瀑布：花纹坐标用“下落时刻”而不是高度，水团自然越落越长、越落越快
const FALL_FS = /* glsl */`
	float yd = vUv.y * uF.y; float tau = sqrt(max(yd, 0.) * .204 + .02); float x = (vUv.x - .5) * uF.x; float T = uTime * uF.w; float lay = vBake.w; float sd = lay * 17.3 + uSeed;
	float wob = (vnoise2(vec2(x * .35 + sd, tau * 1.2 - T * .5)) - .5) * (.4 + tau);
	float X = x + wob * .5; float cl = vnoise2(vec2(X * uF.z * .55 + sd, (tau - T) * 2.6)); float st = vnoise2(vec2(X * uF.z * 3.2 + sd * 2., (tau - T) * 3.4 + cl)); float fi = vnoise2(vec2(X * uF.z * 13., (tau - T) * 5.5 + st * 1.5));
	float clump = smoothstep(.3, .85, cl * .6 + st * .55); float thread = smoothstep(.25, .9, st * .5 + fi * .6);
	float edge = min(vUv.x, 1. - vUv.x) * uF.x; float rag = smoothstep(0., .35 + .06 * uF.x, edge - (1. - cl) * (.1 + .09 * uF.x) * min(1., tau));
	float lip = smoothstep(0., .03, vUv.y); float d = mix(uDn, 1., clump) * mix(.3, 1., thread); d = mix(d, .55 + .45 * st, exp(-tau * 3.)); d *= mix(1., .55, smoothstep(.3, 1., vUv.y) * (1. - clump)) ;
	a = clamp(d * rag * lip * vBake.x * uAlp, 0., 1.); a *= 1. - smoothstep(.93, 1., vUv.y) * .6;
	vec3 nn = normalize(vNW + vec3((st - .5) * .9 + (fi - .5) * .7, (cl - .5) * .5, 0.)); float nl = dot(nn, uKeyDir); if (!gl_FrontFacing) nl = -nl;
	float fwd = pow(clamp(dot(-vView, uKeyDir) * .5 + .5, 0., 1.), 4.);
	vec3 lit = uKeyCol * (clamp(nl, 0., 1.) * .42 + .07 + fwd * mix(.62, .16, clump)) * (.55 + .75 * st * (.6 + .8 * cl)); vec3 am = mix(uAmbL, uAmbH, clamp(nn.y * .5 + .5 + clump * .3, 0., 1.));
	vec3 wc = mix(uThin, vec3(.9, .96, 1.), clamp(clump * .7 + thread * .5 - .12, 0., 1.)); col = wc * (lit + am); col += uKeyCol * pow(clamp(st * fi * 1.9, 0., 1.), 6.) * .6 * (1. - clump * .5);
`;
const cacheF = {};
const fallMat = (o) => fx({ add: false, side: THREE.DoubleSide, bake: true, decl: `${KEY} uniform vec4 uF; uniform vec3 uThin, uAmbL, uAmbH; uniform float uDn, uAlp, uSeed;`, fs: FALL_FS, uniforms: { uF: { value: new THREE.Vector4(o.w, o.h, o.freq, o.speed) }, uThin: { value: C(o.thin) }, uAmbL: { value: C(o.ambL).multiplyScalar(o.amb) }, uAmbH: { value: C(o.ambH).multiplyScalar(o.amb) }, uDn: { value: o.dens }, uAlp: { value: 1 }, uSeed: { value: o.seed } } });
/**
 * 瀑布。w 宽 h 高（米），顶边中点在原点，向 +z 冲出、向 -y 下落。out 冲出距离，bow 断面外鼓，layers 叠几层（厚度感），freq 水丝疏密（宽瀑布调小），
 * dens 空隙处的不透明度 0..1（水帘洞 .25–.4，远瀑 .7），speed，amb 环境亮度，steps:[[y比例, 外推米数],…] 中途撞石外溅，mist 底部水雾量 0..1，spread 底部散开倍率
 * 返回 { root, set({alpha, mist, dens}), anchors:{ base } }
 */
export function waterfall({ w = 6, h = 20, out = 1.2, bow = 0.12, layers = 3, freq = 1.2, dens = 0.5, speed = 1, amb = 0.5, thin = 0x7fb6c4, ambL = 0x5f86a8, ambH = 0xcfe2f4, steps = [], mist = 1, spread = 1.15, seed = 1, mistSize, segs = 48 } = {}) {
  const root = new THREE.Group(), parts = [];
  for (let l = 0; l < layers; l++) {
    const P = [], T = [], B = [], I = [], nx = 20, W = nx + 1, k = layers > 1 ? l / (layers - 1) : 0;
    for (let j = 0; j <= segs; j++) { const v = (j / segs) ** 1.3, y = -v * h, t = Math.sqrt(v); let z = out * t * (1 + 0.25 * k) - 0.02; for (const [s, d] of steps) z += d * smooth((v - s) / 0.05) * (1 + (hash(l * 3.1 + s) - 0.5) * 0.4); for (let i = 0; i <= nx; i++) { const u = i / nx, c = (u - 0.5) * 2, x = c * w * 0.5 * lerp(1, spread, t); const zz = z + bow * w * (1 - c * c) * t + (noise3(u * w * freq * 0.8 + l * 9, y * 0.12 + seed, 3) - 0.5) * (0.25 + 0.06 * w) * t + k * (0.12 + 0.02 * w); P.push(x, y + (j === 0 ? 0.02 : 0), zz); T.push(u, v); B.push(lerp(1, 0.62, k), 0, 0, l); } }
    for (let j = 0; j < segs; j++) for (let i = 0; i < nx; i++) { const a = j * W + i; I.push(a, a + W, a + 1, a + 1, a + W, a + W + 1); }
    parts.push(geoOf(P, I, { uv: T, bake: B }));
  }
  const g = merge(parts), m = fallMat({ w, h, freq, speed, thin, amb, ambL, ambH, dens, seed }), sheet = mesh(g, m, { cast: false, receive: false, cull: false, order: 5 }); root.add(sheet);
  let zb = out; for (const [, d] of steps) zb += d; const base = V(0, -h, zb + bow * w * 0.5), ms = mist > 0 ? mistPuffs({ n: 26, area: [w * 0.75, w * 0.35], size: mistSize || Math.max(w * 0.75, h * 0.16), rise: Math.max(w * 0.5, h * 0.14), k: 0.34 * mist, seed, speed: 0.12 }) : null; if (ms) { ms.root.position.copy(base); root.add(ms.root); }
  return { root, sheet, mist: ms, anchors: { base }, u: m.uniforms, set(o) { if (o.alpha !== undefined) m.uniforms.uAlp.value = o.alpha; if (o.dens !== undefined) m.uniforms.uDn.value = o.dens; if (o.mist !== undefined && ms) ms.set({ k: 0.34 * mist * o.mist }); } };
}

/**
 * 水雾/晨雾：一群朝镜头的软片。area [半宽x, 半深z]，size 单片大小，rise 上升高度，k 浓度，speed 循环速率（次/秒），flat 压扁（晨雾带用 .3），col 固有色
 * at: 可给一组位置 [[x,y,z,大小倍率],…] 代替随机
 */
export function mistPuffs({ n = 20, area = [4, 3], size = 4, rise = 3, k = 0.3, seed = 1, speed = 0.08, flat = 0.8, col = 0xe8f0f6, amb = 0.55, ambCol = 0x9fbbd8, at } = {}) {
  const r = rng(seed * 53 + 1); if (at) at = at.flatMap((a) => Array.from({ length: 4 }, (_, i) => { const s = (a[3] ?? 1) * (i ? 0.45 + r() * 0.5 : 1), d = size * (a[3] ?? 1) * 0.55; return [a[0] + (i ? (r() - 0.5) * 2 * d : 0), a[1] + (i ? (r() - 0.5) * d * flat : 0), a[2] + (i ? (r() - 0.5) * d : 0), s]; })); const N = at ? at.length : n, g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1); g.index = q.index; g.attributes.position = q.attributes.position; g.attributes.uv = q.attributes.uv; g.attributes.normal = q.attributes.normal; g.instanceCount = N;
  const A = new Float32Array(N * 4), D = new Float32Array(N); for (let i = 0; i < N; i++) { if (at) A.set([at[i][0], at[i][1], at[i][2], at[i][3] ?? 1], i * 4); else A.set([(r() * 2 - 1) * area[0], 0, (r() * 2 - 1) * area[1], 0.6 + r() * 0.8], i * 4); D[i] = r(); }
  g.setAttribute('pm', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('iid', new THREE.InstancedBufferAttribute(D, 1));
  const m = fx({ add: false, iid: true, vdecl: 'attribute vec4 pm; uniform vec4 uM; uniform float uFlat; varying float vLife;', decl: `${KEY} uniform vec3 uCol, uAmb; varying float vLife;`,
    vs: `float lf = fract(id * 7.31 + uTime * uM.z); vLife = uM.y > 0. ? smoothstep(0., .2, lf) * (1. - smoothstep(.45, 1., lf)) : .8 + .2 * sin(uTime * .3 + id * 40.); float sz = uM.x * pm.w * (uM.y > 0. ? mix(.55, 1.25, lf) : 1.);
      vec3 cw = toWorld(pm.xyz + vec3(sin(id * 50.) * uM.y * .3 * lf, uM.y * (lf * (.6 + id) ), 0.)).xyz; float sc = length(modelMatrix[0].xyz); vec3 rr = vec3(viewMatrix[0].x, viewMatrix[1].x, viewMatrix[2].x), uu = vec3(viewMatrix[0].y, viewMatrix[1].y, viewMatrix[2].y); vec3 pp = cw + (rr * position.x + uu * position.y * uFlat) * sz * sc; p = (inverse(modelMatrix) * vec4(pp, 1.)).xyz;`,
    fs: `vec2 q = vUv * 2. - 1.; float r2 = dot(q, q); vec2 fq = vec2(1.3 / mix(.45, 1., uFlat), 1.3) * q; float nz = fbm3(vec3(fq + vId * 40., uTime * .1 + vId * 9.)); float nw = vnoise2(fq * .6 + vId * 17. + uTime * .03); a = (1.-smoothstep(.0,.95, r2 * .8 + (nz - .5) * 1.5 + (nw - .45) * .9)) * vLife * uM.w * (1.-smoothstep(.15,1., r2)); a *= smoothstep(uNear * .3, uNear, distance(cameraPosition, vWPos)) * smoothstep(uFl.x, uFl.x + uFl.y, vWPos.y);
      float fw = pow(clamp(dot(-vView, uKeyDir) * .5 + .5, 0., 1.), 5.); col = uCol * (uAmb + uKeyCol * (.16 + .7 * fw + .2 * clamp(q.y * uKeyDir.y + .3, 0., 1.) * nz));`,
    uniforms: { uM: { value: new THREE.Vector4(size, at ? 0 : rise, speed, k) }, uFlat: { value: flat }, uCol: { value: C(col) }, uAmb: { value: C(ambCol).multiplyScalar(amb) }, uNear: { value: size * 0.6 }, uFl: { value: new THREE.Vector2(-1e6, 1) } } }); // uFl [地面高, 厚]：雾片碰到地之前先化开，不留一道平切的边（默认不管）
  m.fragmentShader = m.fragmentShader.replace('uniform vec3 uCol, uAmb;', 'uniform vec3 uCol, uAmb; uniform vec4 uM; uniform float uNear, uFlat; uniform vec2 uFl;');
  const root = new THREE.Mesh(g, m); root.frustumCulled = false; root.renderOrder = 8;  root.castShadow = false;
  return { root, u: m.uniforms, set(o) { if (o.k !== undefined) m.uniforms.uM.value.w = o.k; if (o.floor) m.uniforms.uFl.value.set(...o.floor); } };
}
