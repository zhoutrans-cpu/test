// 雕刻产物 .bin 的浏览器端解码。格式由 sculpt/lib/mesh.mjs 的 encode() 写出：'DNTG' + 头长 + JSON 头 + meshopt 压缩流。
import * as THREE from 'three';
import { MeshoptDecoder as Wasm } from 'meshoptimizer/decoder';
import { MeshoptDecoder as Plain } from '../../../node_modules/meshoptimizer/meshopt_decoder_reference.js';
import { BONES } from './skeleton.js';

let ok = false, MeshoptDecoder = Plain;
/** 解码器初始化，全片只需一次；boot() 会替你等好。没等到就调 decodeMesh 会抛错。有的嵌入页面禁用 WebAssembly，那就退回纯 JS 解码（慢几倍，但能放） */
export const initMesh = () => (Wasm.supported ? Promise.resolve(Wasm.ready).then(() => { MeshoptDecoder = Wasm; }, (e) => console.warn('WebAssembly 用不了，改用纯 JS 解码：', e.message)) : Promise.resolve()).then(() => { ok = true; });
export const meshReady = () => ok;
export const decoder = () => MeshoptDecoder;

const cache = new Map();
/**
 * decodeMesh(bytes) → { joints:{骨名:[x,y,z]}, bones:[骨名…](skinIndex 的次序，与 skeleton.js 的 BONES 相同), geos:{部件名: BufferGeometry}, meta }
 * 几何属性：position normal bake(ao,曲率,m1,m2) skinIndex skinWeight uv(部分部件)。同一份 bytes 会缓存，几何可被多个实例共享，别去改它。
 */
export function decodeMesh(bytes) {
  if (cache.has(bytes)) return cache.get(bytes); if (!ok) throw new Error('decodeMesh 之前要先 await initMesh()（boot 会自动等；别在模块顶层或 setup 里解码）');
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes); if (u8[0] !== 68 || u8[1] !== 78) throw new Error('不是雕刻产物 .bin');
  const hl = new DataView(u8.buffer, u8.byteOffset).getUint32(4, true), head = JSON.parse(new TextDecoder().decode(u8.subarray(8, 8 + hl))), base = 8 + hl, geos = {};
  for (const p of head.parts) {
    const n = p.nv, get = (r, stride) => { const t = new Uint8Array(n * stride); MeshoptDecoder.decodeVertexBuffer(t, n, stride, u8.subarray(base + r[0], base + r[0] + r[1])); return t; };
    const a = new Uint16Array(get(p.pos, 8).buffer), P = new Float32Array(n * 3), k = p.ext / 65535; for (let i = 0; i < n; i++) { P[i * 3] = p.lo[0] + a[i * 4] * k; P[i * 3 + 1] = p.lo[1] + a[i * 4 + 1] * k; P[i * 3 + 2] = p.lo[2] + a[i * 4 + 2] * k; }
    const o = new Int16Array(get(p.nrm, 4).buffer), N = new Float32Array(n * 3); for (let i = 0; i < n; i++) { let x = o[i * 2] / 32767, y = o[i * 2 + 1] / 32767; const z = 1 - Math.abs(x) - Math.abs(y), t = Math.max(-z, 0); x += x >= 0 ? -t : t; y += y >= 0 ? -t : t; const l = Math.hypot(x, y, z) || 1; N[i * 3] = x / l; N[i * 3 + 1] = y / l; N[i * 3 + 2] = z / l; }
    const I = new Uint8Array(p.ni * 4); MeshoptDecoder.decodeIndexBuffer(I, p.ni, 4, u8.subarray(base + p.idx[0], base + p.idx[0] + p.idx[1])); let idx = new Uint32Array(I.buffer); if (n < 65536) idx = new Uint16Array(idx);
    const g = new THREE.BufferGeometry(); g.name = p.name; g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('bake', new THREE.BufferAttribute(get(p.bake, 4), 4, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(get(p.si, 4), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(get(p.sw, 4), 4, true));
    const U = new Float32Array(n * 2); if (p.uv) { const b = new Uint16Array(get(p.uv, 4).buffer), r = p.ur; for (let i = 0; i < n; i++) { U[i * 2] = r[0] + ((r[2] - r[0]) * b[i * 2]) / 65535; U[i * 2 + 1] = r[1] + ((r[3] - r[1]) * b[i * 2 + 1]) / 65535; } } g.setAttribute('uv', new THREE.BufferAttribute(U, 2));
    g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingSphere(); g.computeBoundingBox(); geos[p.name] = g;
  }
  const out = { joints: head.joints, bones: BONES, geos, meta: head.meta }; cache.set(bytes, out); return out;
}
