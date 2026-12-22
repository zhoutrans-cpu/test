// 营造零件的烘焙成品（assets/mesh/kit.bin，由 tools/bake-kit.mjs 写出）：键 → { p, n, u, b, i }，与 prim.js 的 Geo 同一套数组。
// 每个顶点 20 字节：位置 3×16 位、法线 2×16 位（八面体）、uv 2×16 位、遮蔽 8 位、纹样 8 位、半宽高 2×16 位。
import bin from '../assets/mesh/kit.bin';
import { meshReady, decoder } from './meshbin.js';
let head = null;
export function kitPart(key) {
  if (!meshReady() || !bin.length) return null; if (!head) { const hl = new DataView(bin.buffer, bin.byteOffset).getUint32(0, true); head = { base: 4 + hl, parts: JSON.parse(new TextDecoder().decode(bin.subarray(4, 4 + hl))) }; }
  const h = head.parts[key]; if (!h) return null; const { nv, ni, lo, k, r } = h, D = decoder(), at = (a, b) => bin.subarray(head.base + a, head.base + a + b), V = new Uint8Array(nv * 20), I = new Uint8Array(ni * 4); D.decodeVertexBuffer(V, nv, 20, at(r[0], r[1])); D.decodeIndexBuffer(I, ni, 4, at(r[2], r[3]));
  const w = new Uint16Array(V.buffer), s = new Int16Array(V.buffer), p = [], n = [], u = [], b = [];
  for (let q = 0; q < nv; q++) {
    const o = q * 10; for (let a = 0; a < 3; a++) p.push(lo[a] + w[o + a] * k[a]); let x = s[o + 3] / 32767, y = s[o + 4] / 32767; const z = 1 - Math.abs(x) - Math.abs(y), t = Math.max(-z, 0); x += x >= 0 ? -t : t; y += y >= 0 ? -t : t; const l = Math.hypot(x, y, z) || 1; n.push(x / l, y / l, z / l);
    u.push(lo[3] + w[o + 5] * k[3], lo[4] + w[o + 6] * k[4]); b.push(V[q * 20 + 14] / 255 * h.ao, V[q * 20 + 15], lo[5] + w[o + 8] * k[5], lo[6] + w[o + 9] * k[6]);
  } return { p, n, u, b, i: Array.from(new Uint32Array(I.buffer)) };
}
