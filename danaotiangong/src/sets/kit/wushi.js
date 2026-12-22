// 五色石飞上天：一颗颗灰石子从她身下的暗处升起来，越近越亮，正好嵌进天幕（特效 tianque）里属于它的那一格。
// 天幕的石块是着色器里算的，这里把同一套散列搬到 JS，才知道第几块在哪、什么时候轮到它。
import * as THREE from 'three';
import { defineFx } from '../../engine/registry.js';
import { mat, mesh } from '../../engine/mat.js';
import { V, clamp, hash, lerp } from '../../lib/util.js';
import { pebbleGeo } from './shitou.js';
import '../../fx/tianque.js';

const fr = (x) => x - Math.floor(x);
const h21 = (x, y) => { const a = [fr(x * 0.1031), fr(y * 0.1031), fr(x * 0.1031)], d = a[0] * (a[1] + 33.33) + a[1] * (a[2] + 33.33) + a[2] * (a[0] + 33.33); return fr((a[0] + a[1] + 2 * d) * (a[2] + d)); };
const h22 = (x, y) => { const a = [fr(x * 0.1031), fr(y * 0.103), fr(x * 0.0973)], d = a[0] * (a[1] + 33.33) + a[1] * (a[2] + 33.33) + a[2] * (a[0] + 33.33), b = a.map((v) => v + d); return [fr((b[0] + b[1]) * b[2]), fr((b[0] + b[2]) * b[1])]; };
const vn2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(h21(i, j), h21(i + 1, j), u), lerp(h21(i, j + 1), h21(i + 1, j + 1), u), v); };
const site = (x, y) => (x === 0 && y === 0 ? [0.5, 0.5] : h22(x + 17.3, y + 17.3).map((v) => 0.5 + (v - 0.5) * 0.82));
let CELLS;
/** 天幕上的石块，按嵌上去的先后排好：[{ ord 次序(与 tianque 的 fill 同一把尺), q:[x,y] 块心(乘 unit 就是离中心的世界距离), id 0..1 决定是哪种石头 }] */
export function cells(R = 24) {
  if (CELLS) return CELLS; const L = [];
  for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const s = site(i, j), x = i + s[0] - 0.5, y = j + s[1] - 0.5, far = Math.hypot(x, y); if (far > R) continue; const w = [x / 0.62, y / 0.62]; let q = [...w]; for (let k = 0; k < 4; k++) q = [w[0] - (vn2(q[0] * 1.7 + 5, q[1] * 1.7 + 5) - 0.5) * 0.42, w[1] - (vn2(q[0] * 1.7 + 31, q[1] * 1.7 + 31) - 0.5) * 0.42]; L.push({ ord: far * (0.72 + 0.5 * h21(i + 3.1, j + 3.1)), q, id: h21(i + 9.7, j + 9.7) }); }
  return (CELLS = L.sort((a, b) => a.ord - b.ord));
}

/**
 * c.fx('wushi', { t, fill:(t)=>补天进度(与给 tianque 的同一个函数), at:[x,y,z] 天幕中心, unit 一格的世界尺度(=size*相机到中心的距离), from 从第几块起飞, n 多少块, fly 飞多久(秒), src:[x,y,z] 从哪升起, spread 升起处散多开, r 石子半径 })
 */
const N = 360;
defineFx('wushi', () => {
  const m = mat({ color: 0xffffff, roughness: 0.85, bake: true, iid: true, vdecl: 'attribute float aK; varying float vK;', vert: 'vK=aK;', decl: 'varying float vK; vec3 wu5(float k){ k*=5.; return k<1.?vec3(.10,.36,.62):k<2.?vec3(.16,.52,.38):k<3.?vec3(.78,.20,.10):k<4.?vec3(.86,.60,.20):vec3(.86,.83,.74); }',
    surf: `float a=fbm3(p*2.4+id*9.), g=vnoise(p*20.+id*5.); vec3 c=mix(vec3(.06),vec3(.22,.21,.20),a*.7+g*.3)*mix(.5,1.25,smoothstep(.25,.75,bk.y)); vec3 gm=wu5(id)*mix(.4,1.2,a); s.col=mix(c,gm,vK*.8); float nv=clamp(dot(n,normalize(cameraPosition-wp)),0.,1.); vec3 w0=wu5(id); s.emit+=(w0*w0*(1.2+2.*a)+vec3(1.,.80,.5)*.35)*vK*vK*(.25+nv*nv)*mix(.55,1.7,smoothstep(.75,1.,vK)); s.rough=mix(.9,.4,vK); s.rim=.8;` });
  const g = pebbleGeo(9, 5, 0.2), id = new THREE.InstancedBufferAttribute(new Float32Array(N), 1), aK = new THREE.InstancedBufferAttribute(new Float32Array(N), 1); aK.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iid', id); g.setAttribute('aK', aK);
  const x = new THREE.InstancedMesh(g, m, N); x.frustumCulled = false; x.castShadow = x.receiveShadow = false; const root = new THREE.Group(); root.add(x);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), a = V(), b = V(), d = V(), p = V(), s = V(); let fn = null, T = null;
  return { root, set({ t = 0, fill, at = [0, 0, 0], unit = 1, from = 6, n = N, fly = 0.8, src = [0, -40, 30], spread = 30, r = 1.6, ease = 1.6 } = {}) {
    const C = cells(); if (fn !== fill) { fn = fill; T = new Float32Array(C.length).fill(99); let i = 0; for (let k = 0; k < 2400 && i < C.length; k++) { const F = fill(k * 0.005); while (i < C.length && C[i].ord <= F) T[i++] = k * 0.005; } }
    let c = 0; for (let i = from; i < C.length && c < Math.min(n, N) && T[i] - fly < t; i++) {
      const f = fly * (0.8 + 0.5 * hash(i * 1.7)), u = (t - T[i]) / f + 1; if (u <= 0 || u >= 1.02 || T[i] > 90) continue; const o = C[i], h1 = hash(i + 0.3), h2 = hash(i * 2.3 + 1), h3 = hash(i * 3.7 + 5), e = Math.pow(clamp(u), ease);
      d.set(at[0] + o.q[0] * unit, at[1] + o.q[1] * unit, at[2]); a.set(src[0] + (h1 - 0.5) * 2 * spread, src[1] - h2 * spread * 0.6, src[2] + (h3 - 0.3) * spread); b.copy(a).lerp(d, 0.55); b.x += (h2 - 0.5) * spread * 1.2 + (d.x - a.x) * 0.25; b.y += (d.y - a.y) * 0.15; b.z += spread * (0.25 + 0.5 * h3) * 0.6;
      p.copy(a).multiplyScalar((1 - e) ** 2).addScaledVector(b, 2 * e * (1 - e)).addScaledVector(d, e * e); const sz = r * (0.7 + 0.6 * h2) * clamp(u * 6) * lerp(1, Math.max(1, (unit * 0.42) / r), e ** 4); E.set(h1 * 6 + t * (1.5 + 2 * h2), h2 * 6 + t * (1 + h1), h3 * 6); Q.setFromEuler(E); x.setMatrixAt(c, M.compose(p, Q, s.set(sz, sz * 0.85, sz))); id.setX(c, o.id); aK.setX(c, clamp((u - 0.25) / 0.75) ** 1.5); c++; }
    x.count = c; x.visible = c > 0; x.instanceMatrix.needsUpdate = id.needsUpdate = aK.needsUpdate = true;
  } };
});
