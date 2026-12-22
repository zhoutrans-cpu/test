// 玉帝。冕旒是一组真的珠帘（逐串模拟），衮服下裳是离线布料的六个关键形状，在“坐 → 站 → 让开”之间过渡。用法见文件末尾的方法说明。
import * as THREE from 'three';
import { defineActor } from '../engine/registry.js';
import { decodeMesh } from '../lib/meshbin.js';
import { Actor } from '../engine/actor.js';
import { mat } from '../engine/mat.js';
import { U } from '../engine/globals.js';
import { INDEX } from '../lib/skeleton.js';
import { clamp, smooth, wob, hash } from '../lib/util.js';
import bytes from '../assets/mesh/yudi.bin';
import * as K from './kit.js';
import { yudiPose, YUDI_H } from './yudi_pose.js';
import { artTexture, ZHANG, roundel, cloud, haishui, GOLD } from './royal_art.js';

const D = Math.PI / 180, _v = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);

// —————————————————————————————————————————— 衮服上的画
let ART; const art = () => (ART ??= (() => {
  // 下裳：贴图 u 绕身一圈（.5 正前），v 腰到摆。布在下摆处摊开约 9 米，越往上越窄，花样按该处实宽反向撑开
  const SW = 9, SH = 3.0, wide = (u, v) => 0.17 + 0.83 * Math.min(1, v * 1.02);
  const skirt = artTexture({ size: [SW, SH], px: 4096, py: 1536, stretch: wide, draw(g, put) {
    const X = (d) => (0.5 + d / 360) * SW; // d 离正前方的角度
    for (const [d, y, r, f] of [[30, 1.62, 0.34, 1], [-30, 1.62, 0.34, -1], [66, 1.5, 0.3, 1], [-66, 1.5, 0.3, -1]]) put((q) => roundel(q, { flip: f }), X(d), y, r);
    const small = ['zao', 'huo', 'mi', 'fu', 'ya', 'yi', 'shan', 'xing']; let n = 0; for (const [y, r, step, off] of [[0.72, 0.1, 17, 8.5], [1.12, 0.12, 15, 0], [2.24, 0.11, 13, 6.5]]) for (let d = off - 180; d < 180; d += step) { const c = Math.abs(d); if (y > 2 && c < 9) continue; if (y > 1 && y < 1.3 && c > 20 && c < 40) continue; put(ZHANG[small[n++ % 8]], X(d), y, r); }
    for (let i = 0; i < 26; i++) { const d = -170 + i * 13.6, y = 1.36 + 0.55 * hash(i * 3.1); put((q) => cloud(q, GOLD, 0.13), X(d), y, 0.07 + 0.03 * hash(i)); }
    g.save(); g.translate(0, SH - 0.13); haishui(g, SW, 0.3, { blue: false }); g.restore(); g.fillStyle = GOLD; for (const y of [SH - 0.125, SH - 0.03]) g.fillRect(0, y, SW, 0.012); g.lineWidth = 0.009; g.strokeStyle = GOLD; for (let x = 0; x < SW; x += 0.09) { g.strokeRect(x + 0.012, SH - 0.1, 0.058, 0.055); g.strokeRect(x + 0.028, SH - 0.085, 0.026, 0.025); }
  } });
  const sleeve = artTexture({ size: [2.2, 0.75], px: 1536, py: 768, stretch: (u, v) => 0.3 + 0.7 * v, draw(g, put) { for (const u of [0.27, 0.73]) { put((q) => roundel(q, { flip: u < 0.5 ? 1 : -1 }), 2.2 * u, 0.42, 0.15); for (const [a, b, z] of [[-0.12, 0.17, 'huo'], [0.12, 0.2, 'zao'], [-0.13, 0.6, 'mi'], [0.13, 0.6, 'fu']]) put(ZHANG[z], 2.2 * (u + a * 0.8), b, 0.052); } g.fillStyle = GOLD; for (const y of [0.655, 0.735]) g.fillRect(0, y, 2.2, 0.006); g.strokeStyle = GOLD; g.lineWidth = 0.0045; for (let x = 0; x < 2.2; x += 0.06) { g.strokeRect(x + 0.008, 0.672, 0.042, 0.048); g.strokeRect(x + 0.02, 0.684, 0.018, 0.024); } } });
  const bib = artTexture({ size: [0.62, 1.45], px: 512, draw(g, put) { put((q) => roundel(q), 0.31, 0.5, 0.17); put(ZHANG.huo, 0.17, 0.86, 0.065); put(ZHANG.shan, 0.45, 0.86, 0.065); put((q) => roundel(q, { flip: -1 }), 0.31, 1.1, 0.13); g.save(); g.translate(0, 1.42); haishui(g, 0.62, 0.17, { blue: false }); g.restore(); g.strokeStyle = GOLD; g.lineWidth = 0.008; g.strokeRect(0.028, -0.1, 0.564, 1.52); g.lineWidth = 0.004; g.strokeRect(0.046, -0.1, 0.528, 1.5); } });
  // 上衣：静止姿态的正面投影，日在左肩、月在右肩、两袖山龙
  const uw = 1.0, uh = 0.75, coat = (more) => artTexture({ size: [uw, uh], px: 1024, draw(g, put) { const at = (x, y) => [x + 0.5, uh - (y - 1.0)]; put(ZHANG.ri, ...at(0.185, 1.555), 0.052); put(ZHANG.yue, ...at(-0.185, 1.555), 0.052); for (const m of [1, -1]) { put((q) => roundel(q, { flip: m, ring: false }), ...at(m * 0.262, 1.462), 0.056, m * 0.75); put(ZHANG.xing, ...at(m * 0.125, 1.43), 0.03); put(ZHANG.shan, ...at(m * 0.135, 1.335), 0.036); put(ZHANG.yi, ...at(m * 0.135, 1.225), 0.034); } more?.(put, at); } }), upper = coat();
  // 贴脸的近景（6-8）只看得见肩头那一窄条，日月团龙都在画外，两肩就成了两块光面。那一格换上这份：肩头多绣一道云
  const jian = coat((put, at) => { for (const m of [1, -1]) { for (const [x, y, r] of [[0.118, 1.652, 0.026], [0.182, 1.660, 0.030], [0.252, 1.655, 0.030], [0.312, 1.628, 0.026], [0.150, 1.612, 0.022], [0.284, 1.594, 0.026], [0.345, 1.575, 0.024], [0.092, 1.600, 0.020]]) put((q) => cloud(q, GOLD, 0.13), ...at(m * x, y), r, m * (x > 0.27 ? 0.5 : 0)); } });
  return { skirt, sleeve, bib, upper, jian, uw, uh };
})());

// —————————————————————————————————————————— 旒：24 串白玉珠
const NODE = 8, BEADS = 14, PITCH = 0.0205, BR = 0.0079;
class Curtain {
  constructor(actor, front, back) {
    this.a = actor; this.pins = [...front.map((p, i) => ({ p, i, f: 1 })), ...back.map((p, i) => ({ p, i, f: 0 }))]; const S = this.S = this.pins.length, n = S * NODE; this.L = (BEADS * PITCH + 0.006) / (NODE - 1);
    for (const k of ['x', 'v', 'xp']) this[k] = new Float64Array(n * 3); for (const k of ['g', 'g0', 'gi']) this[k] = new Float64Array(S * 3); this.root = [0, 0, 0]; this.root0 = [0, 0, 0]; this.e = [0, 0, 0, 0, 0, 0]; this.reset();
    const jade = this.mat = mat({ color: 0xf1f1e6, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.06, bake: true, iid: true, sss: 0xaab49a, rim: 1.1, uniforms: { uGlint: { value: 0 }, uThru: { value: 1 }, uDim: { value: 0 } }, decl: 'uniform float uGlint, uThru, uDim;',
      surf: `float gd=step(.5,bk.z); vec3 q=p*150.+id*37.; float v=fbm3(q); vec3 c=s.col*mix(vec3(.88,.95,.88),vec3(1.05,1.03,.99),fract(id*7.31))*(.84+.3*v); vec3 V=normalize(cameraPosition-wp); float ndv=clamp(dot(n,V),0.,1.);
        /* 珠子透光：背着主光的一侧反而亮起一团，边缘比中心薄 */ vec3 hl=normalize(uKeyDir); float th=pow(clamp(dot(refract(-V,n,.7),hl),0.,1.),3.); s.emit+=uKeyCol*vec3(.95,1.,.86)*(th*.34+pow(1.-ndv,2.)*.07+.035)*mix(vec3(.9,1.,.88),vec3(1.05,1.,.92),v)*uThru*(1.-gd);
        s.emit+=vec3(.85,.93,1.)*uGlint*(1.-gd)*(pow(clamp(dot(reflect(-V,n),normalize(vec3(.3*sin(id*40.),1.,.5+.3*cos(id*23.)))),0.,1.),60.)*(2.+2.*sin(uTime*(1.+id*2.)+id*50.))+.06*pow(1.-ndv,2.));
        s.col=mix(c*mix(.72,.95,pow(1.-ndv,1.5)),vec3(.78,.54,.2),gd)*(1.-uDim); /* uDim：珠子连本色一起压暗（近景里让位给眼睛），默认 0 */ s.metal=gd; s.rough=mix(.16+.1*v,.3,gd); s.sss*=1.-gd;
        /* 点了名的那一颗（curtain 的 mark）是深青玉：满帘白珠子，不换个颜色谁也看不见它在动；不能用红，红的挂在脸边像长了颗痘 */ float mk=step(1.5,id)*(1.-gd); s.col=mix(s.col,vec3(.010,.105,.085),mk); s.emit=mix(s.emit,vec3(.0,.012,.010)*(1.+ndv),mk); s.rough=mix(s.rough,.12,mk); s.sss=mix(s.sss,vec3(.004,.05,.04),mk);` });
    const geo = (w, h) => { const b = new THREE.SphereGeometry(BR, w, h), c = new THREE.CylinderGeometry(0.0026, 0.0026, PITCH - BR * 1.86, 6, 1, true).translate(0, PITCH / 2, 0), P = [], N = [], UVs = [], B = [], I = []; let o = 0; for (const [g, z] of [[b, 0], [c, 255]]) { P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); UVs.push(...g.attributes.uv.array); const m = g.attributes.position.count; for (let i = 0; i < m; i++) B.push(255, 128, z, 0); I.push(...[...g.index.array].map((x) => x + o)); o += m; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UVs, 2)); g.setAttribute('bake', new THREE.BufferAttribute(new Uint8Array(B), 4, true)); g.setIndex(I); return g; };
    const grp = this.mesh = new THREE.Group(); grp.matrixAutoUpdate = false; this.im = [[front.length, geo(11, 7), 0], [back.length, geo(6, 4), front.length]].map(([c, g, off]) => { const m = new THREE.InstancedMesh(g, jade, c * BEADS), id = new Float32Array(c * BEADS); for (let i = 0; i < id.length; i++) id[i] = hash(i * 1.7 + off); g.setAttribute('iid', new THREE.InstancedBufferAttribute(id, 1)); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.matrixWorldAutoUpdate = false; m.matrixAutoUpdate = false; m.instanceMatrix.usage = THREE.DynamicDrawUsage; m.userData.off = off; grp.add(m); return m; });
  }
  reset() { this.o = { sway: 0.25, open: 0, side: 1, lift: 0, gust: 0, calm: 0, wind: 0, only: null, tip: null, bend: null, mark: -1 }; if (this.mesh) this.mesh.visible = this.on = true; }
  show(v) { this.on = v; if (this.mesh) this.mesh.visible = v; return this; }
  follow() {
    const a = this.a, h = INDEX.head, M = a.root.matrixWorld, T = [0, 0, 0]; this.sc = a.w.sc; this.pins.forEach((q, i) => { a.skin(T, h, q.p); _v.set(...T).applyMatrix4(M); this.g[i * 3] = _v.x; this.g[i * 3 + 1] = _v.y; this.g[i * 3 + 2] = _v.z; });
    this.R = a.dir('head', [1, 0, 0]).toArray(); this.F = a.dir('head', [0, 0, 1]).toArray(); const e = M.elements; this.root = [e[12], e[13], e[14]]; a.skin(T, h, [0, a.J.eyeL[1] - 0.02, 0.012]); _v.set(...T).applyMatrix4(M); this.c = _v.toArray(); if (this.has) this.place();
  }
  simReset() { this.follow(); const { x, g, S, L, sc } = this; this.g0.set(g); this.v.fill(0); this.root0 = this.root.slice(); for (let i = 0; i < S; i++) for (let j = 0; j < NODE; j++) { const k = (i * NODE + j) * 3; x[k] = g[i * 3]; x[k + 1] = g[i * 3 + 1] - j * L * sc; x[k + 2] = g[i * 3 + 2]; } this.has = true; for (let i = 0; i < 10; i++) this.simStep(1 / 30); }
  simStep(dt) {
    const { x, v, xp, S, g, g0, gi, o, R, F, c, sc } = this, m = Math.max(1, Math.min(10, Math.round(dt * 150))), h = dt / m, L = this.L * sc, t = U.uTime.value, W = U.uWind.value, rad = 0.0183 * sc, H = 0.143, ex = 0.3 * H * 2, k0 = 0.35;
    for (let q = 0; q < 3; q++) { const d = (this.root[q] - this.root0[q]) * 0.6; for (let i = q; i < x.length; i += 3) x[i] += d; this.root0[q] = this.root[q]; }
    // 切镜时头一格之内换了姿势，挂点跳一截：那不是动作，多出来的整串跟着平移，不许把珠子甩平（6-5 掀帘那一刀，从前整排横着飞出去）
    const lim = 1.1 * sc * dt; let cut = false; for (let i = 0; i < S; i++) { const e = i * 3, dx = g[e] - g0[e], dy = g[e + 1] - g0[e + 1], dz = g[e + 2] - g0[e + 2], l = Math.hypot(dx, dy, dz); if (l <= lim) continue; const f = 1 - lim / l; cut = true; g0[e] += dx * f; g0[e + 1] += dy * f; g0[e + 2] += dz * f; for (let j = 0; j < NODE; j++) { const q = (i * NODE + j) * 3; x[q] += dx * f; x[q + 1] += dy * f; x[q + 2] += dz * f; } }
    for (let s = 1; s <= m; s++) {
      const k = s / m; for (let i = 0; i < gi.length; i++) gi[i] = g0[i] + (g[i] - g0[i]) * k; xp.set(x);
      if (o.calm > 0) for (let i = 0; i < S; i++) for (let z = 0; z < 3; z++) { const dd = ((g[i * 3 + z] - g0[i * 3 + z]) / m) * o.calm * 0.86; for (let j = 1; j < NODE; j++) { const e = (i * NODE + j) * 3 + z; x[e] += dd; xp[e] += dd; } } // 稳重：珠串跟着头走，只留一点点余摆
      for (let i = 0; i < S; i++) {
        const q = this.pins[i], sg = q.f && q.i < 6 ? -1 : 1, near = q.f ? Math.abs(q.i - 5.5) / 5.5 : 1, tt = t + s * h, slow = Math.sin(tt * 1.15 - q.i * 0.33 + (1 - q.f)) * 0.6 + wob(tt * 0.6 + q.i * 0.07, 3) * 0.7;
        // 掀开：这半边的珠串被风往外上方送。side 1 掀他左脸那半边，-1 右脸，0 两边分开
        let on = q.f ? (o.side === 0 ? 1 : sg === o.side || q.i === (o.side > 0 ? 5 : 6) ? 1 : 0) : 0, dirS = o.side === 0 ? sg : o.side; if (o.only) on = Math.max(0, 1 - Math.abs(q.i - o.only[0]) / Math.max(0.5, o.only[1])) * q.f;
        const op = o.open * on, flut = 1 + 0.16 * Math.sin(tt * 6.1 + q.i * 0.8) * o.open + 0.3 * o.gust * wob(tt * 2.6 + q.i * 0.15, 9), aS = 9.8 * op * (1.05 + 2.4 * (1 - near) ** 2) * dirS * flut + slow * o.sway * 1.5 + o.gust * wob(tt * 2.1 - q.i * 0.12, 4) * 4, aF = 9.8 * op * 0.42 + o.sway * 0.7 * Math.sin(tt * 1.4 + q.i * 0.4) + o.gust * (0.6 + wob(tt * 1.8 + q.i * 0.2, 6)) * 2.2, aU = 9.8 * op * (0.35 + 0.6 * o.lift);
        const b = i * NODE * 3; x[b] = gi[i * 3]; x[b + 1] = gi[i * 3 + 1]; x[b + 2] = gi[i * 3 + 2];
        for (let j = 1; j < NODE; j++) { const e = b + j * 3; for (let z = 0; z < 3; z++) { const a = R[z] * aS + F[z] * aF + (z === 1 ? aU - 9.8 : 0) + ([W.x, W.y, W.z][z] * W.w * 3 * o.wind - v[e + z]) * 0.9 - v[e + z] * (0.9 + 3.2 * o.calm); v[e + z] += a * h; x[e + z] += v[e + z] * h; } }
      }
      for (let it = 0; it < 4; it++) {
        for (let i = 0; i < S; i++) for (let j = 0; j < NODE - 1; j++) { const a = (i * NODE + j) * 3, b = a + 3, dx = x[b] - x[a], dy = x[b + 1] - x[a + 1], dz = x[b + 2] - x[a + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, e = (l - L) / l, wa = j ? 0.42 : 0, wb = 1 - wa; x[a] += dx * e * wa; x[a + 1] += dy * e * wa; x[a + 2] += dz * e * wa; x[b] -= dx * e * wb; x[b + 1] -= dy * e * wb; x[b + 2] -= dz * e * wb; }
        for (let i = 0; i < S - 1; i++) { if (this.pins[i].f !== this.pins[i + 1].f) continue; for (let j = 1; j < NODE; j++) { const a = (i * NODE + j) * 3, b = a + NODE * 3, dx = x[b] - x[a], dy = x[b + 1] - x[a + 1], dz = x[b + 2] - x[a + 2], l2 = dx * dx + dy * dy + dz * dz; if (l2 < rad * rad) { const l = Math.sqrt(l2) || 1e-6, e = (rad - l) / l * 0.5; x[a] -= dx * e; x[a + 1] -= dy * e; x[a + 2] -= dz * e; x[b] += dx * e; x[b + 1] += dy * e; x[b + 2] += dz * e; } } }
        for (let i = NODE * 3; i <= x.length; i += 3) { const e = i - 3, dx = x[e] - c[0], dy = (x[e + 1] - c[1]) * 0.66, dz = x[e + 2] - c[2], r = 0.142 * sc, l2 = dx * dx + dy * dy + dz * dz; if (l2 < r * r && l2 > 1e-9) { const k = r / Math.sqrt(l2) - 1; x[e] += dx * k; x[e + 2] += dz * k; } }
      }
      for (let i = 0; i < x.length; i++) v[i] = clamp((x[i] - xp[i]) / h, -8, 8);
    }
    if (cut) for (let i = 0; i < v.length; i++) v[i] = clamp(v[i], -0.5, 0.5); // 换姿势时脸把珠子顶开的那一下也不算速度
    g0.set(g); this.place();
  }
  place() {
    const { x, sc } = this, P = [0, 0, 0], N2 = [0, 0, 0], u0 = 0.006 / (this.L * (NODE - 1)), at = (i, u, o) => { const f = clamp(u) * (NODE - 1), j = Math.min(NODE - 2, Math.floor(f)), t = f - j, b = i * NODE * 3, a = (k, z) => x[b + Math.max(0, Math.min(NODE - 1, k)) * 3 + z], t2 = t * t, t3 = t2 * t; for (let z = 0; z < 3; z++) o[z] = 0.5 * (2 * a(j, z) + (a(j + 1, z) - a(j - 1, z)) * t + (2 * a(j - 1, z) - 5 * a(j, z) + 4 * a(j + 1, z) - a(j + 2, z)) * t2 + (3 * a(j, z) - a(j - 1, z) - 3 * a(j + 1, z) + a(j + 2, z)) * t3); return o; };
    for (const m of this.im) { const n = m.count / BEADS, off = m.userData.off; for (let s = 0; s < n; s++) for (let b = 0; b < BEADS; b++) { const u = u0 + ((b + 0.5) / BEADS) * (1 - u0); at(off + s, u, P); at(off + s, u - 0.03, N2); if (this.o.tip && !off && b === BEADS - 1 && s === this.o.tip[0]) { const an = this.o.tip[1], r = PITCH * sc * (1 + (this.o.tip[2] || 0)); P[0] = N2[0] + this.R[0] * Math.sin(an) * r; P[1] = this.o.tip[2] ? N2[1] - Math.cos(an) * r : P[1] + (1 - Math.cos(an)) * r; P[2] = N2[2] + this.R[2] * Math.sin(an) * r; } _v.set(N2[0] - P[0], N2[1] - P[1], N2[2] - P[2]).normalize(); _q.setFromUnitVectors(UP, _v); const k = sc * (0.96 + 0.07 * hash(b * 3.3 + s * 11 + off)) * (this.o.tip?.[3] && !off && b === BEADS - 1 && s === this.o.tip[0] ? this.o.tip[3] : 1); _m.compose(_v.set(P[0], P[1], P[2]), _q, _s.set(k, k, k)); m.setMatrixAt(s * BEADS + b, _m); } m.instanceMatrix.needsUpdate = true; }
    if (this.o.bend) this.bendTail(at, u0);
    const mk = this.o.mark; if (mk !== this.mk) { const a = this.im[0].geometry.attributes.iid; for (let s = 0; s < this.im[0].count / BEADS; s++) { const i = s * BEADS + BEADS - 1; a.array[i] = s === mk ? 2 : hash(i * 1.7); } a.needsUpdate = true; this.mk = mk; }
  }
  /** 一串珠子最下面 n 颗连着线一起弯过去：每一节在原来的走向上多转一点，越往下转得越多。线是一节一节接着的，怎么弯都不断；弯的时候略往前翘，从旁边几串前头过去，不穿 */
  bendTail(at, u0) {
    const [s, a, n = 4] = this.o.bend, { sc, R, F } = this, m = this.im[0], P = [0, 0, 0], A = [0, 0, 0], B = [0, 0, 0], C = at(s, u0 + ((BEADS - n - 0.5) / BEADS) * (1 - u0), [0, 0, 0]);
    for (let b = BEADS - n; b < BEADS; b++) {
      const u = u0 + ((b + 0.5) / BEADS) * (1 - u0), q = ((b - BEADS + n + 1) / n) ** 1.25 * a, sn = Math.sin(q), cs = Math.cos(q), fw = 0.34 * Math.abs(sn); at(s, u, A); at(s, u - (1 - u0) / BEADS, B);
      let l = 0; for (let z = 0; z < 3; z++) { P[z] = (A[z] - B[z]) * cs + R[z] * sn * PITCH * sc + F[z] * fw * PITCH * sc; l += P[z] * P[z]; } l = (PITCH * sc) / (Math.sqrt(l) || 1); _v.set(-P[0], -P[1], -P[2]).normalize(); _q.setFromUnitVectors(UP, _v); for (let z = 0; z < 3; z++) C[z] += P[z] * l;
      const k = sc * (b === BEADS - 1 && this.o.mark === s ? 1.5 : 1); _m.compose(_v.set(C[0], C[1], C[2]), _q, _s.set(k, k, k)); m.setMatrixAt(s * BEADS + b, _m);
    }
  }
}

// —————————————————————————————————————————— 衮服：六个关键形状之间过渡
const KEYS = [[0, 0], [0.4, 0], [0.7, 0], [1, 0], [1, 0.648], [1, 1]], stage6 = (r, a) => (a > 0 ? 3 + (a < 0.648 ? a / 0.648 : 1 + (a - 0.648) / 0.352) : r < 0.4 ? r / 0.4 : r < 0.7 ? 1 + (r - 0.4) / 0.3 : 2 + (r - 0.7) / 0.3);
class Robe {
  constructor(actor, geos, mats) {
    this.a = actor; this.group = new THREE.Group(); this.group.matrixAutoUpdate = false; this.parts = []; this.k = -1; this.tuck = 0;
    for (const [n, bones, m] of [['skirt', ['hips'], mats.skirt], ['bib', ['hips'], mats.bib], ['sleeveL', ['armL', 'foreL', 'handL'], mats.sleeve], ['sleeveR', ['armR', 'foreR', 'handR'], mats.sleeve]]) {
      const G = KEYS.map((_, i) => geos[n + i]), g = new THREE.BufferGeometry(), nv = G[0].attributes.position.count; for (const q of ['position', 'normal', 'bake']) { const s = G[0].attributes[q], b = new THREE.BufferAttribute(s.array.slice(), s.itemSize, s.normalized); b.usage = THREE.DynamicDrawUsage; g.setAttribute(q, b); } g.setAttribute('uv', G[0].attributes.uv); g.setAttribute('rest', G[0].attributes.position); g.setIndex(G[0].index); { const q = (g.userData.pose = new THREE.BufferGeometry()); q.setAttribute('position', G[3].attributes.position); q.setAttribute('normal', G[3].attributes.normal); q.setIndex(g.index); } // 减面按坐姿算
      const ms = new THREE.Mesh(g, m); ms.frustumCulled = false; ms.castShadow = ms.receiveShadow = true; ms.name = n; ms.userData.host = actor; ms.userData.r = 0.9; this.group.add(ms); this.parts.push({ g, P: G.map((x) => x.attributes.position.array), N: G.map((x) => x.attributes.normal.array), B: G.map((x) => x.attributes.bake.array), uv: G[0].attributes.uv.array, bones: bones.map((b) => INDEX[b]), nv, top: n === 'skirt' || n === 'bib' });
    }
  }
  /** 记下六个关键形状里身体各骨的位置：身体稍有出入（呼吸、前倾）时，衣料跟着补差 */
  calibrate() { const a = this.a; this.K = KEYS.map(([r, s]) => { a.reset(); a.alive(0); yudiPose(a, r, s); a.resolve(); return a.pos.map((p) => [p[0], p[1], p[2]]); }); a.reset(); }
  reset() { this.tuck = 0; this.group.visible = true; for (const m of this.group.children) m.visible = true; } show(v) { this.group.visible = v; return this; } simReset() {} simStep() {}
  follow() {
    if (!this.group.visible) return; const f = stage6(this.a.rise_, this.a.aside_), i = Math.min(4, Math.floor(f)), t = f - i, a0 = Math.max(0, i - 1), a3 = Math.min(5, i + 2), t2 = t * t, t3 = t2 * t, T = 0.35, w0 = T * (-t3 + 2 * t2 - t), w3 = T * (t3 - t2), w1 = (2 - T) * t3 + (T - 3) * t2 + 1, w2 = (T - 2) * t3 + (3 - 2 * T) * t2 + T * t, a = this.a, KP = this.K, off = [0, 0, 0], O = [];
    for (const p of this.parts) {
      const P = p.g.attributes.position.array, N = p.g.attributes.normal.array, A = p.P, B = p.N, uv = p.uv; O.length = 0; for (const b of p.bones) { const o = [0, 0, 0]; if (KP) for (let q = 0; q < 3; q++) o[q] = a.pos[b][q] - (KP[a0][b][q] * w0 + KP[i][b][q] * w1 + KP[i + 1][b][q] * w2 + KP[a3][b][q] * w3); O.push(o); }
      for (let k = 0; k < p.nv; k++) { const j = k * 3, v = uv[k * 2 + 1]; let w = 1; if (p.top) { w = Math.max(0, 1 - v * 3); w *= w; off[0] = O[0][0] * w; off[1] = O[0][1] * w; off[2] = O[0][2] * w; } else { const e = v < 0.45 ? 0 : 1, r = v < 0.45 ? v / 0.45 : (v - 0.45) / 0.55; for (let q = 0; q < 3; q++) off[q] = O[e][q] * (1 - r) + O[e + 1][q] * r; }
        for (let q = 0; q < 3; q++) { P[j + q] = A[a0][j + q] * w0 + A[i][j + q] * w1 + A[i + 1][j + q] * w2 + A[a3][j + q] * w3 + off[q]; N[j + q] = B[i][j + q] * (1 - t) + B[i + 1][j + q] * t; } }
      if (this.tuck > 0 && p.g === this.parts[0].g) for (let j = 0; j < P.length; j += 3) if (P[j] > 0.75) { const s = this.tuck * smooth((P[j] - 0.75) / 0.35); P[j] = 0.75 + (P[j] - 0.75) * (1 - s); if (P[j + 1] > 0.02) P[j + 1] = 0.02 + (P[j + 1] - 0.02) * (1 - s); } // 只收铺在地上的那一圈，顺手捋平：褶子鼓着十来厘米，低机位里照样遮住旁人的脚。膝盖够不到这么宽
      p.g.attributes.position.needsUpdate = p.g.attributes.normal.needsUpdate = true; const near = t < 0.5 ? i : i + 1; const C = p.g.attributes.bake.array, c0 = p.B[i], c1 = p.B[i + 1]; if (this.k !== f) { for (let k = 0; k < C.length; k++) C[k] = c0[k] * (1 - t) + c1[k] * t; p.g.attributes.bake.needsUpdate = true; }
    } this.k = f;
  }
}

defineActor('yudi', (stage) => {
  const d = decodeMesh(bytes), mt = d.meta, geos = { ...d.geos }, robeG = {}; for (const k in geos) if (/^(skirt|sleeve[LR]|bib)\d$/.test(k)) { robeG[k] = geos[k]; delete geos[k]; }
  const A = art(), GD = 0xc4a262, black = { color: 0x100e14, trim: 0x101015, gold: GD, lining: 0xe9e2d0, silk: 0.75, hemFreq: 42, hemGold: 0.8, sss: 0x0a0a12 };
  const skin = K.skinMat({ color: 0xe6cdbb, lip: 0xa8665e, hair: 0x9a938a, sss: 0x6a2c20, age: 0.55 }), eye = K.eyeMat({ iris: 0xa88a66, r: 0.45, pupil: 0.15, sclera: 0xddd4c8, spark: 1.7 }), ink = mat({ color: 0x14100e, roughness: 0.8 }), teeth = K.mouthMat(0xd8ccb0);
  const hair = K.hairMat({ color: 0xb4afa6, tip: 0xf0ede4, gloss: 0.5, streak: 95, bake: true, sss: 0x2c2822 }), hatM = K.clothMat({ ...black, color: 0x121117, lining: 0x7d2018, silk: 0.35 }), gold = K.metalMat({ color: 0xd2a250, rough: 0.3 }), jade = K.jadeMat({ color: 0xdfe6d6 });
  const upper = K.clothMat({ ...black, trim: 0x5e1812, hemFreq: 34, hemGold: 0.75, art: A.upper, artMode: 1, artMap: [1 / A.uw, 1 / A.uh, 0.5, -1.0 / A.uh] }), belt = K.clothMat({ ...black, color: 0x121117, pat: K.PAT.hui, freq: 60, gilt: 0.5 }), red = K.clothMat({ color: 0x8c1d14, silk: 0.6 });
  const drapeO = { ...black, uv: true, rest: true, bake: true }, mats = { skirt: K.clothMat({ ...drapeO, art: A.skirt, artMap: [1, -1, 0, 1], artGold: 0.72 }), bib: K.clothMat({ ...drapeO, color: 0x8c2216, art: A.bib, artMap: [1, -1, 0, 1], artGold: 0.9 }), sleeve: K.clothMat({ ...drapeO, art: A.sleeve, artMap: [1, -1, 0, 1], artGold: 0.9 }) };
  const w = new Actor(stage, {
    ...d, geos, name: 'yudi', height: YUDI_H, headH: mt.u, seed: 3, mats: { default: skin, hands: skin, eyeL: eye, eyeR: eye, lash: ink, teethU: teeth, teethD: teeth, tongue: K.mouthMat(), beard: hair, stache: hair, brows: hair, temple: hair, hat: hatM, hatGold: gold, pin: jade, cords: red, upper, belt, beltGold: gold, buckle: jade },
    parts: { lash: { cast: false }, eyeL: { cast: false }, eyeR: { cast: false } }, face: { lidClose: 26, lidCloseD: 7, brow: 12, jaw: 14 }, body: { hips: 0.08, spine: 0.075, chest: 0.072, leg: 0.05 }, sockets: { bead: { bone: 'head', pos: [0, mt.cy - 0.02, mt.hangF[5][2]] } },
    strands: { beardS: { bones: [1, 2, 3, 4, 5, 6, 7, 8].map((i) => 'tail' + i), bone: 'jaw', tail: false, skip: ['head', 'neck'], stiff: [15, 5], zeta: 0.6, gravity: 0.3, drag: 0.9, flutter: 0.35, bend: 0.97, pad: 0.035 } },
    moods: { 倦: { lid: 0.28, brow: 0.3, browIn: 0.45, smile: -0.12 }, 端坐: { lid: 0.12, brow: 0.05, smile: -0.05 }, 凝: { lid: 0.05, brow: 0.1, browIn: 0.35, wide: 0.1 }, 怔: { brow: 0.5, browIn: 0.6, wide: 0.45, open: 0.1, smile: -0.12 }, 悲悯: { lid: 0.18, brow: 0.7, browIn: 0.8, smile: -0.08 }, 松: { lid: 0.2, brow: 0.35, browIn: 0.3, smile: 0.22 }, 命: { lid: 0.1, brow: -0.25, browIn: 0.1, smile: -0.15, open: 0.1 } },
  });
  w.rise_ = w.aside_ = 0; const robe = new Robe(w, robeG, mats); w.addPart('robe', robe.group); for (const m of Object.values(mats)) w.track(m); robe.calibrate(); w.strands.robe = robe;
  const cur = new Curtain(w, mt.hangF, mt.hangB); w.addPart('beads', cur.mesh); w.track(cur.mat); w.strands.beads = cur;
  const pose = () => { yudiPose(w, w.rise_, w.aside_); return w; };
  /** 珠帘。sway 0..1 轻晃幅度；open 0..1 掀开；side 1 露他左半张脸（画面右），-1 露右半张，0 从中间分开；lift 0..1 掀得多高；gust 0..1 乱风；only:[第几串0..11, 半宽] 只掀起那一缕；wind 吃不吃场上的风，默认 0：全片他是“只有一颗珠子在动”的人，镜头里随手开的微风不许把整排珠子吹斜，要吹就用 gust / open */
  w.curtain = (o = {}) => { Object.assign(cur.o, o); return w; };
  /** 满帘不动、只有一颗在动：点名的是他左鬓外侧那一串最下面的一颗（离嘴远，动起来衬着素墙）。x 从它开始晃算起的秒数，不写就只点名不晃；先往外荡，每 0.44 秒摆到一头，约 0.4 秒后开口时已经差不多停稳。add 再添几弧度 */
  const BEAD = 11; w.bead = (x = 0, add = 0) => { cur.o.mark = BEAD; cur.o.bend = [BEAD, x <= 0 ? 0 : (1.75 * smooth(x / 0.12) * Math.exp(-x * 2.7) + add) * Math.sin(x * 7.2), 5]; return w; };
  /** 坐在御座上（默认） */
  w.sit = () => { w.rise_ = w.aside_ = 0; return pose(); };
  /** 起身：0 坐着 → 1 站直。衮服的大摆跟着被带起来 */
  w.rise = (k) => { w.rise_ = clamp(k); return pose(); };
  /** 让开御座：0 → 1 往他自己右手边（画面左）挪 1.3 米；自动视为已站直 */
  w.aside = (k) => { w.aside_ = clamp(k); if (k > 0) w.rise_ = 1; return pose(); };
  /** 抬一下右手（"罢了""去吧"）：k 0..1，坐姿用 */
  w.gesture = (k = 1, o = {}) => w.arm('R', { p: [0.1, -0.36, 0.62], pole: [1, -0.4, -0.2], fingers: [-0.15, 0.25, 0.9], palm: [-0.35, 0.75, 0.1], hand: 'relax', ...o }, k);
  /** 星光：珠子上一粒粒的冷光点（6-8） */
  w.starlight = (k) => { cur.mat.userData.u.uGlint.value = k; return w; };
  /** 把他左手那一侧铺在地上的袍摆收进来几成 0..0.6（旁边要站人时用）。只管这一帧 */
  w.shou = (k = 0.4) => { robe.tuck = k; return w; };
  /** 肩头的云纹（贴脸近景用，见上面 jian）：换贴图，布面也粗一点，不再像缎子一样滑成一片。只管这一帧 */
  w.jian = () => { const u = upper.userData.u; u.uArt.value = A.jian; u.uArtK.value.y = 0.6; u.uPat.value.w = 0.35; return w; };
  const p0 = w.pose; let inside = false; w.pose = function (p, k = 1) { if (typeof p === 'string' && !inside) { inside = true; w.rise_ = p === 'sit' ? 0 : p === 'stand' || p === 'proud' || p === 'neutral' ? 1 : w.rise_; w.aside_ = 0; pose(); inside = false; return w; } return p0.call(w, p, k); };
  const r0 = w.reset; w.reset = function () { r0.call(w); w.rise_ = w.aside_ = 0; cur.mat.userData.u.uGlint.value = 0; { const u = upper.userData.u; u.uArt.value = A.upper; u.uArtK.value.y = 1; u.uPat.value.w = 0.75; } pose(); w.alive({ breathe: 0.5, drift: 0.12 }); return w.mood('端坐'); };
  w.reset(); return w;
});
