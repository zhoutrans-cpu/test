// 数学、缓动、随机、曲线：全片共用，全部是纯函数。
import * as THREE from 'three';

export const TAU = Math.PI * 2;
export const DEG = Math.PI / 180;
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const mix = lerp;
export const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const smoother = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };

export const ease = {
  lin: (t) => clamp(t),
  in: (t) => clamp(t) ** 2,
  in3: (t) => clamp(t) ** 3,
  out: (t) => 1 - (1 - clamp(t)) ** 2,
  out3: (t) => 1 - (1 - clamp(t)) ** 3,
  out5: (t) => 1 - (1 - clamp(t)) ** 5,
  io: smooth,
  io3: (t) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2; },
  io5: smoother,
  expo: (t) => { t = clamp(t); return t === 1 ? 1 : 1 - 2 ** (-10 * t); },
  inExpo: (t) => { t = clamp(t); return t === 0 ? 0 : 2 ** (10 * t - 10); },
  back: (t) => { t = clamp(t); const c = 1.70158; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; },
  elastic: (t) => { t = clamp(t); return t === 0 || t === 1 ? t : 2 ** (-10 * t) * Math.sin((t * 10 - 0.75) * TAU / 3) + 1; },
  bounce: (t) => {
    t = clamp(t); const n = 7.5625, d = 2.75;
    if (t < 1 / d) return n * t * t;
    if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
    if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
    return n * (t -= 2.625 / d) * t + 0.984375;
  },
};
const E = (e) => (typeof e === 'function' ? e : ease[e] || smooth);

/** t 从 a 走到 b 时，0→1；默认平滑。最常用的一个函数。 */
export const at = (t, a, b, e = 'io') => E(e)((t - a) / (b - a || 1e-6));
/** 在 [a,b] 内为 1，两端各用 f 秒淡入淡出。 */
export const win = (t, a, b, f = 0.4, g = f) => Math.min(smooth((t - a) / f), 1 - smooth((t - (b - g)) / g));
/** 冲击包络：在 a 时刻瞬间到 1，之后按 k 指数衰减。 */
export const hit = (t, a, k = 5) => (t < a ? 0 : Math.exp(-(t - a) * k));

/** 关键帧：kf(t, [[0, 1], [2, 5, 'out'], [3, 0]])；值可以是数字、数组、Vector3、Color。缓动写在“到达”的那一帧。 */
export function kf(t, keys) {
  if (t <= keys[0][0]) return cloneVal(keys[0][1]);
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, a] = keys[i - 1], [t1, b, e] = keys[i];
      return mixVal(a, b, E(e || 'io')((t - t0) / (t1 - t0 || 1e-6)));
    }
  }
  return cloneVal(keys[keys.length - 1][1]);
}
export function cloneVal(v) { return v && v.clone ? v.clone() : Array.isArray(v) ? v.slice() : v; }
export function mixVal(a, b, k) {
  if (typeof a === 'number') return a + (b - a) * k;
  if (Array.isArray(a)) return a.map((x, i) => mixVal(x, b[i], k));
  if (a && a.isVector3) return a.clone().lerp(b, k);
  if (a && a.isColor) return a.clone().lerp(b, k);
  return k < 0.5 ? a : b;
}
/** 经过一串点的平滑路径（Catmull-Rom），u ∈ [0,1] 按弧长。 */
export function path(points, closed = false, tension = 0.5) {
  const c = new THREE.CatmullRomCurve3(points.map((p) => (p.isVector3 ? p : V(...p))), closed, 'catmullrom', tension);
  c.arcLengthDivisions = 400;
  return (u) => c.getPointAt(clamp(u));
}
export const mix3 = (a, b, t) => a.clone().lerp(b, t);
export const bez = (a, b, c, t) => a.clone().multiplyScalar((1 - t) ** 2).addScaledVector(b, 2 * (1 - t) * t).addScaledVector(c, t * t);
export const polar = (r, a, y = 0) => V(Math.cos(a) * r, y, Math.sin(a) * r);

export const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const hash2 = (a, b) => hash(a * 1.31 + b * 57.17);
export function rng(seed = 1) {
  let a = seed >>> 0;
  const f = () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.range = (lo, hi) => lo + (hi - lo) * f();
  f.pick = (arr) => arr[Math.floor(f() * arr.length)];
  f.sphere = () => { const u = f() * 2 - 1, p = f() * TAU, s = Math.sqrt(1 - u * u); return V(s * Math.cos(p), u, s * Math.sin(p)); };
  f.gauss = () => Math.sqrt(-2 * Math.log(1 - f())) * Math.cos(TAU * f());
  return f;
}
/** 平滑一维噪声，-1..1；用于手持感、呼吸、摇曳。 */
export function wob(t, seed = 0) {
  const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f);
  return (hash(i + seed * 91.7) * (1 - u) + hash(i + 1 + seed * 91.7) * u) * 2 - 1;
}
export const wob2 = (t, seed = 0) => wob(t, seed) * 0.65 + wob(t * 2.17 + 3.1, seed + 7) * 0.35;

// CPU 端的三维值噪声与 fbm：摆放、地形位移用。
const h3 = (x, y, z) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 ^ 0x5bd1e995); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export function noise3(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  let u = x - i, v = y - j, w = z - k; u = u * u * u * (u * (u * 6 - 15) + 10); v = v * v * v * (v * (v * 6 - 15) + 10); w = w * w * w * (w * (w * 6 - 15) + 10);
  const L = (a, b, t) => a + (b - a) * t;
  return L(L(L(h3(i, j, k), h3(i + 1, j, k), u), L(h3(i, j + 1, k), h3(i + 1, j + 1, k), u), v), L(L(h3(i, j, k + 1), h3(i + 1, j, k + 1), u), L(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), u), v), w);
}
export function fbm3(x, y, z, oct = 5, gain = 0.5, lac = 2.03) { let a = 0.5, s = 0, n = 0; for (let o = 0; o < oct; o++) { s += a * noise3(x, y, z); n += a; a *= gain; x = x * lac + 1.7; y = y * lac + 9.2; z = z * lac + 4.3; } return s / n; }
export function ridge3(x, y, z, oct = 5) { let a = 0.5, s = 0, n = 0, prev = 1; for (let o = 0; o < oct; o++) { let r = 1 - Math.abs(noise3(x, y, z) * 2 - 1); r *= r; s += a * r * prev; n += a; prev = r; a *= 0.5; x = x * 2.1 + 5.2; y = y * 2.1 + 1.3; z = z * 2.1 + 8.1; } return s / n; }

/** 沿曲线的变径管。radii 为数字数组，沿长度插值。 */
export function tube(points, radii, seg = 48, rad = 10, { flat = 1, caps = true } = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => (p.isVector3 ? p : V(...p))));
  const geo = new THREE.TubeGeometry(curve, seg, 1, rad, false);
  const pos = geo.attributes.position, c = V(), v = V(), R = Array.isArray(radii) ? radii : [radii, radii];
  const rAt = (u) => { const x = u * (R.length - 1), i = Math.min(R.length - 2, Math.floor(x)); return lerp(R[i], R[i + 1], smooth(x - i)); };
  const fr = curve.computeFrenetFrames(seg, false);
  for (let i = 0; i <= seg; i++) {
    curve.getPointAt(i / seg, c);
    let r = rAt(i / seg);
    if (caps && (i === 0 || i === seg)) r *= 0.05;
    for (let j = 0; j <= rad; j++) {
      const k = i * (rad + 1) + j;
      v.fromBufferAttribute(pos, k).sub(c);
      if (flat !== 1) { const b = fr.binormals[i], d = v.dot(b); v.addScaledVector(b, d * (flat - 1)); }
      v.multiplyScalar(r).add(c); pos.setXYZ(k, v.x, v.y, v.z);
    }
  }
  geo.computeVertexNormals();
  return geo;
}
