// 两位王者袍服上的手绘纹样：用二维画布画成“线稿贴图”，r=泥金线 g=朱 b=石青绿，交给 kit.clothMat({ art })。
// 单位一律是米：每张画布先说明自己铺在多大一块布上，花样才不会被拉扁。
import * as THREE from 'three';
import { rng } from '../lib/util.js';
import { Q } from '../engine/globals.js';
const T = Math.PI * 2, GOLD = '#f00', RED = '#0f0', BLUE = '#00f';
const tex = (cv, wrap = false) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = wrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.globalCompositeOperation = 'lighten'; g.lineCap = g.lineJoin = 'round'; g.fillStyle = '#000'; g.fillRect(0, 0, w, h); return [c, g]; };
const poly = (g, p, close) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); };
/** 平滑折线 */
const curve = (p, n = 60) => { const c = new THREE.CatmullRomCurve3(p.map(([x, y]) => new THREE.Vector3(x, y, 0))); return c.getPoints(n).map((q) => [q.x, q.y]); };
const cut = (g, fn) => { g.save(); g.globalCompositeOperation = 'source-over'; g.fillStyle = g.strokeStyle = '#000'; fn(); g.restore(); };
/** 云头卷：半径约 1 */
function cloud(g, col = GOLD, lw = 0.12, tail = 1) { g.strokeStyle = col; g.lineWidth = lw; for (const [x, y, r, d] of [[-0.55, 0.1, 0.38, 1], [0.55, 0.1, 0.38, -1], [0, -0.28, 0.48, 1]]) { g.beginPath(); for (let i = 0; i <= 26; i++) { const u = i / 26, a = (d > 0 ? Math.PI : 0) + d * u * 7.6, q = r * (1 - u * 0.82); const X = x + Math.cos(a) * q, Y = y + Math.sin(a) * q; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); } if (tail) { g.beginPath(); g.moveTo(-0.9, 0.42); g.quadraticCurveTo(0, 0.7, 0.4, 0.42); g.quadraticCurveTo(0.9, 0.2, 1.7, 0.5); g.stroke(); } }
/** 龙：沿 spine（[[x,y]…]，头在 0 端）画一条带鳞的龙；w 身粗 */
export function dragon(g, spine, w, { face = 1, col = GOLD } = {}) {
  const P = curve(spine, 150), n = P.length, W = (u) => w * (u < 0.08 ? 0.62 + u * 4.7 : 1) * Math.pow(Math.max(0, 1 - u), 0.55), nr = (i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [-y / l, x / l]; };
  const side = (s, k = 1) => P.map((p, i) => { const N = nr(i), r = W(i / (n - 1)) * k * s; return [p[0] + N[0] * r, p[1] + N[1] * r]; }), out = [...side(1), ...side(-1).reverse()];
  cut(g, () => { poly(g, out, true); g.lineWidth = w * 0.7; g.stroke(); g.fill(); }); g.strokeStyle = g.fillStyle = col; g.lineWidth = w * 0.17; poly(g, side(1)); g.stroke(); poly(g, side(-1)); g.stroke();
  // 鳞、腹节、背鳍
  g.lineWidth = w * 0.1; for (let i = 8; i < n - 8; i += 3) { const N = nr(i), r = W(i / (n - 1)), p = P[i], a = Math.atan2(N[1], N[0]); for (const q of i % 2 ? [-0.1, 0.55] : [0.22, -0.4]) { g.beginPath(); g.arc(p[0] + N[0] * r * q, p[1] + N[1] * r * q, r * 0.3, a - 0.2, a + Math.PI + 0.2); g.stroke(); } }
  for (let i = 10; i < n - 6; i += 4) { const N = nr(i), M = nr(i + 3), r = W(i / (n - 1)), p = P[i], q = P[Math.min(n - 1, i + 4)], b = P[Math.max(0, i - 1)]; poly(g, [[b[0] + N[0] * r, b[1] + N[1] * r], [q[0] + M[0] * r * 1.65, q[1] + M[1] * r * 1.65], [q[0] + M[0] * r, q[1] + M[1] * r]], true); g.fill(); }
  // 四足
  for (const u of [0.24, 0.3, 0.62, 0.68]) { const i = Math.round(u * n), N = nr(i), s = (u * 100) % 2 < 1 ? -1 : 1, r = W(u), p = P[i], t = nr(Math.min(n - 1, i + 1)), d = [t[1], -t[0]], k = curve([[p[0] - N[0] * r * 0.6, p[1] - N[1] * r * 0.6], [p[0] - N[0] * r * 2.0 + d[0] * r * s, p[1] - N[1] * r * 2.0 + d[1] * r * s], [p[0] - N[0] * r * 2.6 - d[0] * r * s * 0.5, p[1] - N[1] * r * 2.6 - d[1] * r * s * 0.5]], 10), e = k[k.length - 1]; g.lineWidth = w * 0.42; poly(g, k); g.stroke(); g.lineWidth = w * 0.13; const a = Math.atan2(e[1] - k[7][1], e[0] - k[7][0]); for (const z of [-1.1, -0.4, 0.3, 1.0]) { g.beginPath(); g.moveTo(e[0], e[1]); g.quadraticCurveTo(e[0] + Math.cos(a + z) * w * 0.9, e[1] + Math.sin(a + z) * w * 0.9, e[0] + Math.cos(a + z * 0.6) * w * 1.35, e[1] + Math.sin(a + z * 0.6) * w * 1.35); g.stroke(); } }
  // 头
  const a = Math.atan2(P[0][1] - P[4][1], P[0][0] - P[4][0]); g.save(); g.translate(P[0][0], P[0][1]); g.rotate(a); g.scale(w, w * face);
  cut(g, () => { g.beginPath(); g.ellipse(0.5, 0, 1.9, 1.25, 0, 0, T); g.fill(); }); g.strokeStyle = g.fillStyle = col; g.lineWidth = 0.17;
  poly(g, curve([[-0.6, -0.85], [0.3, -0.95], [0.95, -0.55], [1.7, -0.6], [2.05, -0.2], [1.6, 0.05], [0.9, 0.15], [0.4, 0.2]], 40)); g.stroke(); poly(g, curve([[0.4, 0.2], [1.1, 0.5], [1.7, 0.4], [1.55, 0.75], [0.8, 0.85], [-0.2, 0.8]], 30)); g.stroke(); g.beginPath(); g.arc(0.62, -0.32, 0.2, 0, T); g.fill(); g.beginPath(); g.arc(1.72, -0.38, 0.13, 0, T); g.stroke();
  for (const [x, y, c, d] of [[-0.1, -0.9, -1.4, -1.9], [0.1, -0.92, -0.9, -2.3]]) { poly(g, curve([[x, y], [x - 0.7, y - 0.45], [c, d]], 14)); g.stroke(); } g.lineWidth = 0.12; for (let i = 0; i < 6; i++) { poly(g, curve([[-0.4 - 0.05 * i, -0.7 + i * 0.3], [-1.1, -0.9 + i * 0.42], [-1.9 - 0.2 * (i % 2), -0.8 + i * 0.5]], 12)); g.stroke(); } poly(g, curve([[1.85, -0.25], [2.5, 0.2], [2.2, 1.0], [2.9, 1.5]], 24)); g.stroke(); g.restore();
}
/** 团龙：单位半径圆内，正中一颗火珠 */
export function roundel(g, { ring = true, flip = 1 } = {}) {
  g.save(); g.scale(flip, 1); const s = []; for (let i = 0; i <= 11; i++) { const u = i / 11, a = -1.9 + u * 7.2, r = 0.36 + 0.36 * Math.sin(Math.min(1, u * 1.5) * Math.PI * 0.5) - 0.12 * u; s.push([Math.cos(a) * r, Math.sin(a) * r]); } s[0] = [-0.08, -0.26]; for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.4; g.save(); g.translate(Math.cos(a) * 0.86, Math.sin(a) * 0.86); g.rotate(a + 1.57); g.scale(0.1, 0.1); cloud(g, GOLD, 0.2, 0); g.restore(); }
  dragon(g, s, 0.115); g.fillStyle = RED; g.beginPath(); g.arc(0.2, 0.08, 0.085, 0, T); g.fill(); g.strokeStyle = GOLD; g.lineWidth = 0.02; for (let i = 0; i < 7; i++) { const a = i * 0.9; g.beginPath(); g.moveTo(0.2 + Math.cos(a) * 0.1, 0.08 + Math.sin(a) * 0.1); g.quadraticCurveTo(0.2 + Math.cos(a + 0.3) * 0.17, 0.08 + Math.sin(a + 0.3) * 0.17, 0.2 + Math.cos(a) * 0.2, 0.08 + Math.sin(a) * 0.2 - 0.04); g.stroke(); }
  if (ring) { g.lineWidth = 0.028; g.beginPath(); g.arc(0, 0, 0.985, 0, T); g.stroke(); g.lineWidth = 0.012; g.beginPath(); g.arc(0, 0, 0.94, 0, T); g.stroke(); } g.restore();
}
/** 十二章里的小章，单位半径 */
export const ZHANG = {
  ri(g) { g.fillStyle = RED; g.beginPath(); g.arc(0, 0, 0.6, 0, T); g.fill(); g.strokeStyle = GOLD; g.lineWidth = 0.062; g.beginPath(); g.arc(0, 0, 0.66, 0, T); g.stroke(); g.lineWidth = 0.07; poly(g, curve([[-0.28, 0.2], [-0.05, -0.25], [0.22, -0.12], [0.3, 0.12], [0.05, 0.1], [0.0, 0.34]], 20)); g.stroke(); for (let i = 0; i < 3; i++) { poly(g, curve([[-0.1, 0.02 + i * 0.09], [-0.34, -0.12 + i * 0.08], [-0.42, 0.1 + i * 0.1]], 10)); g.stroke(); } for (let i = 0; i < 16; i++) { const a = (i / 16) * T; g.beginPath(); g.moveTo(Math.cos(a) * 0.76, Math.sin(a) * 0.76); g.lineTo(Math.cos(a) * (0.86 + 0.08 * (i % 2)), Math.sin(a) * (0.86 + 0.08 * (i % 2))); g.stroke(); } },
  yue(g) { g.strokeStyle = GOLD; g.lineWidth = 0.062; g.beginPath(); g.arc(0, 0, 0.66, 0, T); g.stroke(); g.fillStyle = BLUE; g.beginPath(); g.arc(0, 0, 0.58, 0, T); g.fill(); g.lineWidth = 0.06; poly(g, curve([[0.3, 0.35], [0.15, 0.0], [0.28, -0.25], [0.05, -0.4], [-0.2, -0.3], [-0.05, -0.12], [-0.3, 0.05], [-0.4, 0.36]], 26)); g.stroke(); for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(-0.05 + 0.12 * Math.cos(i * 1.25), -0.1 + 0.1 * Math.sin(i * 1.25), 0.03, 0, T); g.stroke(); } for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.78; g.save(); g.translate(Math.cos(a) * 0.84, Math.sin(a) * 0.84); g.scale(0.14, 0.14); cloud(g, GOLD, 0.3, 0); g.restore(); } },
  xing(g) { g.strokeStyle = g.fillStyle = GOLD; g.lineWidth = 0.05; const q = [[-0.6, 0.25], [0, -0.35], [0.6, 0.25]]; poly(g, q); g.stroke(); for (const [x, y] of q) { g.beginPath(); g.arc(x, y, 0.17, 0, T); g.fill(); } },
  shan(g) { g.strokeStyle = GOLD; g.lineWidth = 0.056; for (let k = 0; k < 3; k++) for (const [x, h] of [[0, 1], [-0.42, 0.65], [0.42, 0.65]]) { poly(g, curve([[x - 0.34 * h + k * 0.09, 0.6], [x - 0.16 * h, 0.05], [x, 0.6 - 1.25 * h + k * 0.22], [x + 0.16 * h, 0.05], [x + 0.34 * h - k * 0.09, 0.6]], 24)); g.stroke(); } },
  yi(g) { g.strokeStyle = GOLD; g.lineWidth = 0.056; for (const s of [-0.42, 0.42]) { poly(g, curve([[s - 0.2, -0.55], [s - 0.28, -0.1], [s - 0.13, 0.35], [s - 0.24, 0.65], [s + 0.24, 0.65], [s + 0.13, 0.35], [s + 0.28, -0.1], [s + 0.2, -0.55], [s - 0.2, -0.55]], 40)); g.stroke(); g.beginPath(); g.moveTo(s - 0.26, -0.3); g.lineTo(s + 0.26, -0.3); g.moveTo(s - 0.2, 0.18); g.lineTo(s + 0.2, 0.18); g.stroke(); poly(g, curve([[s - 0.1, 0.1], [s + 0.12, -0.02], [s - 0.08, -0.16]], 12)); g.stroke(); } },
  zao(g) { g.strokeStyle = GOLD; g.lineWidth = 0.054; poly(g, curve([[0, 0.75], [0.08, 0.2], [-0.08, -0.2], [0, -0.75]], 20)); g.stroke(); for (let i = 0; i < 5; i++) for (const s of [1, -1]) { const y = 0.55 - i * 0.27; poly(g, curve([[0, y], [s * 0.35, y - 0.05], [s * (0.55 - i * 0.05), y - 0.3], [s * 0.36, y - 0.34], [s * 0.34, y - 0.2]], 18)); g.stroke(); } },
  huo(g) { g.strokeStyle = GOLD; g.lineWidth = 0.062; for (const [x, k] of [[0, 1], [-0.38, 0.7], [0.38, 0.7]]) { poly(g, curve([[x, 0.65], [x - 0.28 * k, 0.3], [x + 0.06, 0.65 - 0.75 * k], [x - 0.06, 0.65 - 1.35 * k], [x + 0.26 * k, 0.65 - 0.6 * k], [x + 0.16, 0.35], [x, 0.65]], 40)); g.stroke(); } g.fillStyle = RED; g.beginPath(); g.ellipse(0, 0.28, 0.1, 0.24, 0, 0, T); g.fill(); },
  mi(g) { g.fillStyle = GOLD; for (let k = 0; k < 3; k++) for (let i = 0; i < (k ? k * 7 : 1); i++) { const a = (i / (k * 7 || 1)) * T; g.beginPath(); g.ellipse(Math.cos(a) * k * 0.27, Math.sin(a) * k * 0.27, 0.095, 0.06, a, 0, T); g.fill(); } g.strokeStyle = GOLD; g.lineWidth = 0.05; g.beginPath(); g.arc(0, 0, 0.72, 0, T); g.stroke(); },
  fu(g) { g.strokeStyle = GOLD; g.lineWidth = 0.056; poly(g, curve([[-0.2, -0.7], [0.0, -0.72], [0.4, -0.55], [0.62, -0.1], [0.55, 0.05], [0.2, -0.1], [-0.2, -0.08]], 24)); g.stroke(); g.lineWidth = 0.09; g.beginPath(); g.moveTo(-0.22, -0.78); g.lineTo(-0.22, 0.8); g.stroke(); g.lineWidth = 0.05; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(0.0, -0.5 + i * 0.13); g.lineTo(0.34 + 0.08 * i, -0.44 + i * 0.13); g.stroke(); } },
  ya(g) { g.strokeStyle = GOLD; g.lineWidth = 0.075; for (const s of [1, -1]) { g.save(); g.scale(s, 1); poly(g, [[0.12, -0.65], [0.62, -0.65], [0.62, -0.3], [0.34, -0.3], [0.34, 0.3], [0.62, 0.3], [0.62, 0.65], [0.12, 0.65], [0.12, -0.65]]); g.stroke(); g.restore(); } },
};
/** 海水江崖：横贯 w 米、高 h 米（原点左下，y 向上为负）。立水斜纹 + 层叠弧浪 + 山石 */
export function haishui(g, w, h, { blue = true, seed = 3 } = {}) {
  const r = rng(seed), s = h * 0.34; for (let j = 5; j >= 0; j--) for (let i = -1; i < w / s + 1; i++) { const x = (i + (j % 2) * 0.5) * s, y = -h * 0.02 - j * s * 0.34; cut(g, () => { g.beginPath(); g.arc(x, y, s * 0.5, Math.PI, T); g.fill(); }); for (let k = 0; k < 4; k++) { g.strokeStyle = blue && k % 2 ? BLUE : GOLD; g.lineWidth = s * 0.05; g.beginPath(); g.arc(x, y, s * (0.5 - k * 0.12), Math.PI, T); g.stroke(); } }
  for (let x = s; x < w; x += s * (3.6 + r() * 1.4)) { g.save(); g.translate(x, -h * 0.5); g.scale(s * 0.95, s * 1.15); cut(g, () => { poly(g, [[-0.8, 0.7], [-0.4, -0.2], [0, -1], [0.4, -0.2], [0.8, 0.7]], true); g.fill(); }); ZHANG.shan(g); g.restore(); g.save(); g.translate(x + s * 1.9, -h * 0.86); g.scale(s * 0.42, s * 0.42); cloud(g, GOLD, 0.16); g.restore(); }
}
/**
 * 在一块布上布置花样。size:[宽米,高米] 布的物理尺寸（uv 0..1 对应），px 贴图宽；draw(g, put)，put(fn, x, y, r, rot) 在 (x,y) 米处画单位图案
 * stretch(u,v)→ 该处布实际宽 / 标称宽：扇形的裙子越往上越窄，花样要反向撑开才不扁
 */
export function artTexture({ size, px = 2048, py, draw, stretch, wrap }) {
  const lite = { low: 0.5, mid: 0.75 }[Q.name]; if (lite) { px = Math.round(px * lite); if (py) py = Math.round(py * lite); } // 中低档省显存：玉帝一身绣活原尺寸要四十多兆
  const [W, Hh] = size, [cv, g] = canvas(px, py || Math.round((px * Hh) / W)), sx = cv.width / W, sy = cv.height / Hh;
  const put = (fn, x, y, r, rot = 0) => { const k = stretch ? 1 / Math.max(0.12, stretch(x / W, y / Hh)) : 1; g.save(); g.setTransform(sx * k * r * Math.cos(rot), sy * r * Math.sin(rot), -sx * k * r * Math.sin(rot), sy * r * Math.cos(rot), x * sx, y * sy); g.globalCompositeOperation = 'lighten'; fn(g); g.restore(); };
  g.save(); g.scale(sx, sy); draw(g, put); g.restore(); return tex(cv, wrap);
}
export { cloud, GOLD, RED, BLUE, cut, poly, curve };
