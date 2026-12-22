// 山水零件的地基：几何拼装、体素遮蔽、曲率烘焙，以及全片共用的“青绿山石”材质。
import * as THREE from 'three';
import { mat } from '../../../engine/mat.js';
import { V, clamp, lerp, smooth, rng, hash, noise3, fbm3, ridge3, TAU } from '../../../lib/util.js';
export { THREE, V, clamp, lerp, smooth, rng, hash, noise3, fbm3, ridge3, TAU };

/** 石青、石绿、赭石、泥金……线性空间里直接用 THREE.Color 转。 */
export const INK = { qing: 0x1f5f8b, lv: 0x3f8f6e, zhu: 0xc8321e, zhe: 0xa5562a, jin: 0xd9a441, bai: 0xefe6d2, mo: 0x14131a };
export const sstep = (a, b, x) => smooth((x - a) / (b - a || 1e-6));

/** 由数组建几何；统一带 position/normal/uv/bake，方便合并。bake = (遮蔽, 曲率, 本块自身高度 0 脚..1 顶, 色相偏向 0 石绿..1 石青) */
export function geoOf(pos, idx, { uv, bake, nor } = {}) {
  const g = new THREE.BufferGeometry(), n = pos.length / 3;
  g.setAttribute('position', new THREE.BufferAttribute(pos instanceof Float32Array ? pos : new Float32Array(pos), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv ? (uv instanceof Float32Array ? uv : new Float32Array(uv)) : new Float32Array(n * 2), 2));
  if (bake) g.setAttribute('bake', new THREE.BufferAttribute(bake instanceof Float32Array ? bake : new Float32Array(bake), 4));
  if (idx) g.setIndex(new THREE.BufferAttribute(n > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), 1));
  if (nor) g.setAttribute('normal', new THREE.BufferAttribute(nor instanceof Float32Array ? nor : new Float32Array(nor), 3)); else g.computeVertexNormals();
  return g;
}
export function ensureBake(g, v = [1, 0.5, 0.5, 0.5]) { if (!g.attributes.bake) { const n = g.attributes.position.count, b = new Float32Array(n * 4); for (let i = 0; i < n; i++) b.set(v, i * 4); g.setAttribute('bake', new THREE.BufferAttribute(b, 4)); } return g; }

/** 合并几何。parts: [geo | { geo, m: Matrix4 }]，只保留 position/normal/uv/bake。 */
export function merge(parts) {
  const L = parts.map((p) => (p.isBufferGeometry ? { geo: p } : p)); let nv = 0, ni = 0;
  for (const { geo } of L) { nv += geo.attributes.position.count; ni += geo.index ? geo.index.count : geo.attributes.position.count; }
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), T = new Float32Array(nv * 2), B = new Float32Array(nv * 4), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  let v0 = 0, i0 = 0; const v = V(), nm = new THREE.Matrix3();
  for (const { geo, m } of L) {
    const a = geo.attributes, n = a.position.count;
    if (m) { nm.getNormalMatrix(m); for (let i = 0; i < n; i++) { v.fromBufferAttribute(a.position, i).applyMatrix4(m); v.toArray(P, (v0 + i) * 3); v.fromBufferAttribute(a.normal, i).applyMatrix3(nm).normalize(); v.toArray(N, (v0 + i) * 3); } }
    else { P.set(a.position.array.subarray(0, n * 3), v0 * 3); N.set(a.normal.array.subarray(0, n * 3), v0 * 3); }
    if (a.uv) T.set(a.uv.array.subarray(0, n * 2), v0 * 2);
    if (a.bake) B.set(a.bake.array.subarray(0, n * 4), v0 * 4); else for (let i = 0; i < n; i++) B.set([1, 0.5, 0.5, 0.5], (v0 + i) * 4);
    if (geo.index) { const x = geo.index.array; for (let i = 0; i < x.length; i++) I[i0++] = x[i] + v0; } else for (let i = 0; i < n; i++) I[i0++] = i + v0;
    v0 += n;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(T, 2)); g.setAttribute('bake', new THREE.BufferAttribute(B, 4)); g.setIndex(new THREE.BufferAttribute(I, 1));
  return g;
}
export const M4 = (p = [0, 0, 0], r = [0, 0, 0], s = 1) => new THREE.Matrix4().compose(p.isVector3 ? p : V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), typeof s === 'number' ? V(s, s, s) : V(...s));

/** 曲率：凸棱 >.5，凹缝 <.5，写进 bake.y。描金、积墨都靠它。 */
export function bakeCurv(g, gain = 1.6, blur = 1) {
  ensureBake(g); const P = g.attributes.position.array, N = g.attributes.normal.array, B = g.attributes.bake.array, I = g.index.array, n = P.length / 3;
  let c = new Float32Array(n); const w = new Float32Array(n);
  const e = (a, b) => { const dx = P[b * 3] - P[a * 3], dy = P[b * 3 + 1] - P[a * 3 + 1], dz = P[b * 3 + 2] - P[a * 3 + 2], L = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-9; c[a] -= (dx * N[a * 3] + dy * N[a * 3 + 1] + dz * N[a * 3 + 2]) / L; w[a]++; c[b] += (dx * N[b * 3] + dy * N[b * 3 + 1] + dz * N[b * 3 + 2]) / L; w[b]++; };
  for (let i = 0; i < I.length; i += 3) { e(I[i], I[i + 1]); e(I[i + 1], I[i + 2]); e(I[i + 2], I[i]); }
  for (let i = 0; i < n; i++) c[i] /= w[i] || 1;
  for (let k = 0; k < blur; k++) { const d = new Float32Array(n), q = new Float32Array(n); for (let i = 0; i < I.length; i += 3) for (let j = 0; j < 3; j++) { const a = I[i + j], b = I[i + ((j + 1) % 3)]; d[a] += c[b]; d[b] += c[a]; q[a]++; q[b]++; } for (let i = 0; i < n; i++) c[i] = c[i] * 0.5 + (d[i] / (q[i] || 1)) * 0.5; }
  for (let i = 0; i < n; i++) B[i * 4 + 1] = clamp(0.5 + c[i] * gain);
  return g;
}

/** 体素遮蔽：把表面积撒进粗网格、模糊，再沿法线外探。任何拼合模型都适用，几万顶点只要几十毫秒。写进 bake.x */
export function bakeAO(g, { res = 40, k = 1.15, base = 0.1, off = 1.7, passes = 2 } = {}) {
  ensureBake(g); g.computeBoundingBox(); const bb = g.boundingBox, s = bb.getSize(V()), h = Math.max(s.x, s.y, s.z) / res, pad = 4;
  const nx = Math.ceil(s.x / h) + pad * 2 + 1, ny = Math.ceil(s.y / h) + pad * 2 + 1, nz = Math.ceil(s.z / h) + pad * 2 + 1; let D = new Float32Array(nx * ny * nz), E = new Float32Array(D.length);
  const P = g.attributes.position.array, N = g.attributes.normal.array, B = g.attributes.bake.array, I = g.index.array, ox = bb.min.x - pad * h, oy = bb.min.y - pad * h, oz = bb.min.z - pad * h;
  for (let i = 0; i < I.length; i += 3) {
    const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
    const A = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) * 0.5 / (h * h), m = Math.min(16, Math.max(1, Math.ceil(A * 2)));
    for (let q = 0; q < m; q++) { let r1 = (q + 0.5) / m, r2 = (q * 0.618034 + 0.31) % 1; if (r1 + r2 > 1) { r1 = 1 - r1; r2 = 1 - r2; } const x = ((P[a] + ux * r1 + vx * r2 - ox) / h) | 0, y = ((P[a + 1] + uy * r1 + vy * r2 - oy) / h) | 0, z = ((P[a + 2] + uz * r1 + vz * r2 - oz) / h) | 0; D[x + nx * (y + ny * z)] += A / m; }
  }
  for (let i = 0; i < D.length; i++) D[i] = Math.min(D[i], 1.6);
  for (let p = 0; p < passes; p++) for (const [st, cnt] of [[1, nx], [nx, ny], [nx * ny, nz]]) { E.fill(0); for (let i = 0; i < D.length; i++) { const q = Math.floor(i / st) % cnt; E[i] = D[i] * 0.36 + (q > 0 ? D[i - st] : 0) * 0.32 + (q < cnt - 1 ? D[i + st] : 0) * 0.32; } [D, E] = [E, D]; }
  const S = (x, y, z) => { x = clamp(x, 0, nx - 1.01); y = clamp(y, 0, ny - 1.01); z = clamp(z, 0, nz - 1.01); const i = x | 0, j = y | 0, l = z | 0, u = x - i, v = y - j, w = z - l, o = i + nx * (j + ny * l), a = nx, b = nx * ny; return ((D[o] * (1 - u) + D[o + 1] * u) * (1 - v) + (D[o + a] * (1 - u) + D[o + a + 1] * u) * v) * (1 - w) + ((D[o + b] * (1 - u) + D[o + b + 1] * u) * (1 - v) + (D[o + a + b] * (1 - u) + D[o + a + b + 1] * u) * v) * w; };
  for (let i = 0; i < P.length / 3; i++) { let d = 0; for (const f of [1, 2.2]) d += S((P[i * 3] - ox) / h - 0.5 + N[i * 3] * off * f, (P[i * 3 + 1] - oy) / h - 0.5 + N[i * 3 + 1] * off * f, (P[i * 3 + 2] - oz) / h - 0.5 + N[i * 3 + 2] * off * f) * 0.5; B[i * 4] *= clamp(1 - (d - base) * k * 1.6, 0.06, 1); }
  return g;
}

/** 给几何的某条 bake 通道赋值：f(x,y,z,i) */
export function setBake(g, ch, f) { ensureBake(g); const P = g.attributes.position.array, B = g.attributes.bake.array; for (let i = 0; i < P.length / 3; i++) B[i * 4 + ch] = f(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], i); return g; }

/** 焦散：自写材质里 decl 加上 CAUSTIC，再 s.emit += caustic(wp, uTime) * 颜色 */
export const CAUSTIC = /* glsl */`float caustic(vec3 wp, float t){ vec2 q=(wp.xz-uKeyDir.xz/max(uKeyDir.y,.25)*wp.y)*.55; vec2 w=vec2(vnoise2(q*.7+t*.22),vnoise2(q*.7-t*.19+7.))*1.6; float a=worley2(q+w+vec2(t*.11,-t*.07)).x, b=worley2(q*1.37-w*.8+vec2(-t*.09,t*.12)+3.).x; float k=pow(clamp(a,0.,1.),3.)*.9+pow(clamp(b,0.,1.),3.)*.7+a*b*b*.5; return k*k*3.2; }`;
const ROCK_DECL = CAUSTIC + /* glsl */`uniform float uCauR, uBump;
uniform vec3 uQing, uLv, uZhe, uMo, uJin; uniform vec4 uRk; /* 纹理频率, 描金, 设色浓度, 湿 */ uniform vec4 uRk2; /* 色相偏移, 苔草, 雪/冷, 赭脚高度 */ uniform float uStr;
`;
// 皴法：沿竖向拉长的脊状噪声当“笔触”，大小两层；层理是横向的细断。设色顺序按古法——先赭石打底，再罩石绿，最后山头罩石青，凹处积墨，脊线勾泥金。
const ROCK_SURF = /* glsl */`
	vec3 q = p * uRk.x; float up = n.y; vec3 vdir = normalize(cameraPosition - wp);
	float w = vnoise(q * vec3(.55,.3,.55) + 3.1); float mot = vnoise(q * .9 + 11.);
	float a0 = 1. - abs(vnoise(q * vec3(.62,.07,.62) + w * .9 + 21.) * 2. - 1.);
	float a1 = 1. - abs(vnoise(q * vec3(1.9,.24,1.9) + w * 2.2) * 2. - 1.);
	float a2 = 1. - abs(vnoise(q * vec3(6.2,.75,6.2) + w * 4. + 7.) * 2. - 1.);
	float l1 = lod(uRk.x * 1.9), l2 = lod(uRk.x * 6.5), l3 = lod(uRk.x * 21.);
	float g3 = vnoise(q * vec3(21.,8.,21.));
	float steep = 1. - smoothstep(.45, .85, abs(up));
	float crease = (pow(a0, 8.) * .85 + pow(a1, 5.) * l1 * .95 + pow(a2, 5.) * l2 * .65) * (.25 + .75 * steep);
	float sn = vnoise(vec3(q.x*.42, q.y*1.9 + w*3.2, q.z*.42)); float strata = smoothstep(.62, .84, sn) * l1 * steep * uStr; float crk = pow(1. - abs(sn * 2. - 1.), 11.) * l1 * steep * uStr * smoothstep(.38, .72, mot) * (.35 + .65 * w);
	crease = min(1.3, crease + crk * .6);
	float cv = (bk.y - .5) * 2.; float ct = 1. - abs(dot(n, vdir));
	float edge = smoothstep(.62, .96, ct + cv * .22 + (w - .5) * .3) * smoothstep(-.15, .25, cv) + smoothstep(.45, .9, cv + (g3 - .5) * .4 * l3) * .8; edge = min(edge, 1.);
	float hue = clamp(bk.w + uRk2.x + (id - .5) * .7, 0., 1.);
	float k = bk.z + (mot - .5) * .3 + (w - .5) * .2 + up * .08 - uRk2.w;
	vec3 ochre = uZhe * (.75 + .8 * mot); vec3 lv = uLv * (.85 + .9 * mot), qing = uQing * (.9 + .9 * w);
	vec3 pig = mix(lv, qing, smoothstep(.3, .9, hue * .75 + (k - .62) * 1.4));
	vec3 c = mix(ochre, pig, smoothstep(.16, .6, k) * uRk.z);
	c = mix(c, ochre * .8, strata * .4); c = mix(c, uLv * vec3(1.1,1.35,1.15), smoothstep(.55,.95,a0*w*1.5) * .25 * uRk.z);
	c = mix(c, uMo, clamp(crease * .7 + (1.-smoothstep(-.7,.0, cv)) * .5, 0., .9));
	c *= .8 + .4 * g3 * l3 + .2 * (1. - l3);
	float moss = smoothstep(.42, .86, up + (mot - .5) * .5) * uRk2.y; c = mix(c, uLv * vec3(.62,.86,.42) * (.35 + .75 * g3) , moss * .8);
	float snow = smoothstep(.35, .8, up + (g3 - .5) * .3 + cv * .3) * uRk2.z; c = mix(c, vec3(.62,.72,.85), snow);
	float gold = edge * uRk.y * smoothstep(.2, .7, bk.z) * (.3 + .7 * smoothstep(.3,.6,w));
	s.col = mix(c, uJin, gold * .75); s.metal = gold * .7; s.rough = mix(mix(.86, .38, gold), .22, uRk.w * smoothstep(.35,.75,w + crease * .3));
	s.emit += uJin * gold * (.03 * uKeyCol + .02);
	s.h = (((1. - pow(a0, 4.)) * .34 * lod(uRk.x * .9) + (1. - pow(a1, 3.)) * .24 * l1 + (1. - pow(a2, 3.)) * .075 * l2) * mix(.1, 1., steep) + mot * .3 * (1. - steep) + g3 * .016 * l3 - strata * .05 - crk * .1) / uRk.x * uBump;
	if (uCauR > 0.) s.emit += uKeyCol * (c + .05) * caustic(wp, uTime) * uCauR * smoothstep(-.1, .5, n.y);
	s.ao = 1. - min(crease, 1.) * .55; s.rim = .55 + .6 * edge;
`;
const cache = {};
/**
 * 青绿山石材质。scale: 皴纹频率（每米；远山 .05–.15，近石 .8–2），gold 描金 0..1，pig 设色浓度 0..1（0=全赭石），wet 湿 0..1，
 * hue 色相偏移(-.5 偏绿 .. .5 偏青)，moss 顶面苔草，snow 冷霜，foot 赭脚高度偏移，strata 层理横纹 0..1，caustic 水下焦散 0..1，bump 凹凸倍率，inst 是否带实例随机数 iid
 */
export function rockMat({ scale = 1, gold = 0.6, pig = 1, wet = 0, hue = 0, moss = 0.6, snow = 0, foot = 0, strata = 1, caustic = 0, bump = 1, qing = INK.qing, lv = INK.lv, zhe = 0x8a5230, mo = 0x17161c, jin = INK.jin, inst = false, side = THREE.FrontSide } = {}) {
  const key = JSON.stringify([scale, gold, pig, wet, hue, moss, snow, foot, strata, caustic, bump, qing, lv, zhe, mo, jin, inst, side]);
  return (cache[key] ??= mat({
    color: 0xffffff, roughness: 0.85, envMapIntensity: 0.7, side, bake: true, iid: inst, decl: ROCK_DECL, surf: ROCK_SURF, rim: 1,
    uniforms: { uQing: { value: new THREE.Color(qing) }, uLv: { value: new THREE.Color(lv) }, uZhe: { value: new THREE.Color(zhe) }, uMo: { value: new THREE.Color(mo) }, uJin: { value: new THREE.Color(jin) }, uRk: { value: new THREE.Vector4(scale, gold, pig, wet) }, uRk2: { value: new THREE.Vector4(hue, moss, snow, foot) }, uStr: { value: strata }, uCauR: { value: caustic }, uBump: { value: bump } },
  }));
}
/** 实例化：mats 为 Matrix4 数组，附带随机数 iid。 */
export function instanced(geo, material, mats, { ids, cast = true, receive = true } = {}) {
  const g = geo.clone(); const id = new Float32Array(mats.length); for (let i = 0; i < mats.length; i++) id[i] = ids ? ids[i] : hash(i * 1.7 + 0.3);
  g.setAttribute('iid', new THREE.InstancedBufferAttribute(id, 1));
  const m = new THREE.InstancedMesh(g, material, mats.length); mats.forEach((x, i) => m.setMatrixAt(i, x)); m.instanceMatrix.needsUpdate = true;
  m.castShadow = cast; m.receiveShadow = receive; if (material.userData?.depth) m.customDepthMaterial = material.userData.depth;
  m.computeBoundingSphere(); m.frustumCulled = true; return m;
}
