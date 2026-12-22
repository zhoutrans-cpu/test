// 人偶：雕刻模型没到之前给导演和演出系统试戏用的木作关节人偶，也可当远景替身。
// 全部在浏览器里按 humanoid() 的关节生成，带蒙皮权重，与雕刻模型走同一个 Actor 接口。
import * as THREE from 'three';
import { humanoid, tips, INDEX } from '../lib/skeleton.js';
import { mat, mesh } from '../engine/mat.js';
import { lerp, smooth, clamp } from '../lib/util.js';
import { defineActor } from '../engine/registry.js';
import { Actor } from '../engine/actor.js';

const V3 = (a) => new THREE.Vector3(...a);
class Build {
  constructor() { this.p = []; this.ix = []; this.si = []; this.sw = []; this.ao = []; this.fix = []; }
  /** 沿 a→b 的变径椭圆柱体，两端收圆。prof: [[t, 横半径, 纵半径, 横偏, 纵偏], …]；bones: 骨名或 (t)=>[[骨,权重],…] */
  blob(a, b, side, prof, bones, { seg = 14, rad = 14, m1 = 0, cap = 1 } = {}) {
    a = V3(a); b = V3(b); const ax = b.clone().sub(a), L = ax.length(); ax.normalize(); const X = V3(side).addScaledVector(ax, -V3(side).dot(ax)).normalize(), Z = new THREE.Vector3().crossVectors(X, ax);
    const n = prof.length, P = (t) => { let i = 0; while (i < n - 2 && t > prof[i + 1][0]) i++; const p0 = prof[Math.max(0, i - 1)], p1 = prof[i], p2 = prof[i + 1], p3 = prof[Math.min(n - 1, i + 2)], f = clamp((t - p1[0]) / (p2[0] - p1[0] || 1)); const o = []; for (let k = 1; k < 5; k++) { const q = [p0, p1, p2, p3].map((r) => r[k] ?? (k === 2 ? r[1] : 0)); const m0 = (q[2] - q[0]) / 2, m2 = (q[3] - q[1]) / 2, f2 = f * f, f3 = f2 * f; o.push(q[1] * (2 * f3 - 3 * f2 + 1) + q[2] * (3 * f2 - 2 * f3) + m0 * (f3 - 2 * f2 + f) + m2 * (f3 - f2)); } return o; };
    const base = this.p.length / 3, r0 = prof[0][1], r1 = prof[n - 1][1], rows = []; const capN = seg < 8 ? 2 : 4;
    for (let i = 0; i <= capN; i++) { const an = (i / capN) * Math.PI / 2; rows.push([-Math.cos(an) * r0 * 0.8 * cap / L, Math.sin(an), 0]); } for (let i = 1; i < seg; i++) rows.push([i / seg, 1, i / seg]); for (let i = capN; i >= 0; i--) { const an = (i / capN) * Math.PI / 2; rows.push([1 + Math.cos(an) * r1 * 0.8 * cap / L, Math.sin(an), 1]); }
    const t0 = prof[0][0], t1 = prof[n - 1][0];
    rows.forEach(([y, k, t]) => { const q = P(lerp(t0, t1, t)), yy = lerp(t0, t1, clamp(y)) + (y < 0 ? y : y > 1 ? y - 1 : 0); const w = typeof bones === 'string' ? [[bones, 1]] : bones(clamp(yy)); const ao = 0.62 + 0.38 * smooth(Math.min(t, 1 - t) / 0.16);
      for (let j = 0; j < rad; j++) { const an = (j / rad) * Math.PI * 2, c = Math.cos(an) * q[0] * Math.max(k, 0.001) + q[2], s = Math.sin(an) * q[1] * Math.max(k, 0.001) + q[3], v = a.clone().addScaledVector(ax, yy * L).addScaledVector(X, c).addScaledVector(Z, s); this.p.push(v.x, v.y, v.z); this.push(w, ao, m1); } });
    for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < rad; j++) { const p = base + i * rad + j, q = base + i * rad + ((j + 1) % rad); this.ix.push(p, p + rad, q, q, p + rad, q + rad); }
    return this;
  }
  push(w, ao, m1) { const i = [0, 0, 0, 0], k = [0, 0, 0, 0]; w.slice(0, 4).forEach(([b, x], n) => { i[n] = INDEX[b]; k[n] = x; }); const s = k.reduce((a, b) => a + b, 0) || 1; this.si.push(...i); this.sw.push(...k.map((x) => x / s)); this.ao.push(ao, 0.5, m1, 0); }
  ball(c, r, bone, { seg = 10, rad = 14, m1 = 0 } = {}) { const R = Array.isArray(r) ? r : [r, r, r], b0 = this.p.length / 3, w = typeof bone === 'string' ? [[bone, 1]] : bone; for (let i = 0; i <= seg; i++) { const t = (i / seg) * Math.PI; for (let j = 0; j < rad; j++) { const a = (j / rad) * Math.PI * 2; this.p.push(c[0] + Math.sin(t) * Math.cos(a) * R[0], c[1] - Math.cos(t) * R[1], c[2] - Math.sin(t) * Math.sin(a) * R[2]); this.push(w, 1, m1); this.fix.push(b0 + i * rad + j, c[0], c[1], c[2], R[0], R[1], R[2]); } } for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) { const p = b0 + i * rad + j, q = b0 + i * rad + ((j + 1) % rad); if (i) this.ix.push(p, q, p + rad); if (i < seg - 1) this.ix.push(q, q + rad, p + rad); } return this; }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.sw, 4)); g.setAttribute('bake', new THREE.Float32BufferAttribute(this.ao, 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(this.p.length / 3 * 2), 2)); g.setIndex(this.ix); g.computeVertexNormals(); const N = g.attributes.normal, F = this.fix, v = new THREE.Vector3(); for (let i = 0; i < F.length; i += 7) { v.set((this.p[F[i] * 3] - F[i + 1]) / F[i + 4] ** 2, (this.p[F[i] * 3 + 1] - F[i + 2]) / F[i + 5] ** 2, (this.p[F[i] * 3 + 2] - F[i + 3]) / F[i + 6] ** 2).normalize(); N.setXYZ(F[i], v.x, v.y, v.z); } return g; }
}

/** 生成人偶几何。lod<1 减面（群众用）。返回 { joints, geos:{wood,joint,eye}, H, headH } */
export function mannequinGeo({ H = 1.35, heads = 4.9, arm = 0.4, leg = 0.45, tail = true, lod = 1, ...o } = {}) {
  const J = humanoid({ H, heads, arm, leg, tail, tailLen: 0.62, ...o }), T = tips(J), W = new Build(), K = new Build(), E = new Build(), h = H, q = (n) => Math.max(5, Math.round(n * lod)), O = { seg: q(14), rad: q(16) }, S = { seg: q(6), rad: q(9) }, mid = (a, b, t) => a.map((x, i) => lerp(x, b[i], t)), up = (a, y, z = 0, x = 0) => [a[0] + x, a[1] + y, a[2] + z];
  // 躯干：骨盆、腰球、胸廓
  W.blob(up(J.hips, -0.055 * h), up(J.hips, 0.05 * h), [1, 0, 0], [[0, 0.055 * h, 0.05 * h], [0.35, 0.086 * h, 0.064 * h, 0, -0.004 * h], [0.7, 0.082 * h, 0.058 * h], [1, 0.05 * h, 0.044 * h]], 'hips', O);
  K.ball(mid(J.hips, J.spine, 0.92), [0.054 * h, 0.034 * h, 0.044 * h], 'spine', S);
  W.blob(up(J.spine, 0.018 * h), up(J.neck, -0.012 * h), [1, 0, 0], [[0, 0.056 * h, 0.044 * h], [0.25, 0.074 * h, 0.058 * h, 0, -0.003 * h], [0.5, 0.094 * h, 0.07 * h, 0, -0.006 * h], [0.72, 0.108 * h, 0.064 * h, 0, -0.004 * h], [0.86, 0.1 * h, 0.05 * h], [1, 0.042 * h, 0.036 * h]], (t) => [['chest', smooth(t * 2.2 + 0.1)], ['spine', 1 - smooth(t * 2.2 + 0.1)]], { seg: q(18), rad: q(22) });
  W.blob(up(J.neck, -0.01 * h), up(J.head, 0.02 * h), [1, 0, 0], [[0, 0.03 * h], [1, 0.026 * h]], 'neck', S);
  // 头：颅、眉弓、吻、颊、耳
  const hd = h / heads, c = [0, h - hd * 0.5, 0]; const hb = (x, y, z, r, m1 = 0, b = 'head') => W.ball([x * hd, c[1] + y * hd, z * hd], r.map((k) => k * hd), b, { ...O, m1 });
  hb(0, 0.09, -0.02, [0.36, 0.4, 0.4]); hb(0, -0.02, 0.13, [0.3, 0.3, 0.25], 1); hb(0, -0.2, 0.24, [0.17, 0.13, 0.17], 1); hb(0, -0.31, 0.17, [0.15, 0.085, 0.15], 1, 'jaw'); hb(0, -0.075, 0.385, [0.05, 0.04, 0.045], 1);
  for (const m of [1, -1]) { W.blob([m * 0.03 * hd, c[1] + 0.13 * hd, 0.36 * hd], [m * 0.29 * hd, c[1] + 0.15 * hd, 0.24 * hd], [0, 1, 0], [[0, 0.04 * hd], [0.5, 0.05 * hd], [1, 0.025 * hd]], m > 0 ? 'browL' : 'browR', { ...S, m1: 1 }); W.blob([m * 0.33 * hd, c[1] - 0.06 * hd, 0], [m * 0.46 * hd, c[1] + 0.12 * hd, -0.05 * hd], [0, 0.5, 1], [[0, 0.05 * hd, 0.05 * hd], [0.5, 0.15 * hd, 0.04 * hd], [1, 0.08 * hd, 0.03 * hd]], 'head', { ...S, m1: 1 }); }
  for (const s of 'LR') {
    const m = s === 'L' ? 1 : -1, A = J['arm' + s], F = J['fore' + s], D = J['hand' + s];
    E.ball([J['eye' + s][0], J['eye' + s][1], J['eye' + s][2] - 0.02 * hd], 0.075 * hd, 'eye' + s, S);
    K.ball(A, 0.036 * h, 'arm' + s, S); W.blob(mid(A, F, 0.1), mid(A, F, 0.9), [0, 0, 1], [[0, 0.032 * h], [0.3, 0.038 * h, 0.036 * h], [0.7, 0.03 * h], [1, 0.024 * h]], 'arm' + s, O);
    K.ball(F, 0.025 * h, 'fore' + s, S); W.blob(mid(F, D, 0.09), mid(F, D, 0.9), [0, 0, 1], [[0, 0.024 * h], [0.28, 0.032 * h, 0.03 * h], [0.7, 0.022 * h], [1, 0.0175 * h, 0.016 * h]], 'fore' + s, O); K.ball(D, 0.0175 * h, 'hand' + s, S);
    const d = V3(D).sub(V3(F)).normalize(), P = (a, z, n = 0) => [D[0] + d.x * a * h + d.y * m * n * h, D[1] + d.y * a * h - d.x * m * n * h, D[2] + z * h], pn = [d.y, -d.x, 0];
    W.blob(P(0.012, 0.004), P(0.06, 0.004), [0, 0, 1], [[0, 0.017 * h, 0.013 * h], [0.5, 0.028 * h, 0.0145 * h], [1, 0.028 * h, 0.012 * h]], 'hand' + s, { ...O, rad: q(14) });
    const fin = (j1, j2, tip, r, b1, b2, dz = 0) => { const z = [0, 0, dz * h], a1 = up(j1, 0, z[2]), a2 = up(j2, 0, z[2]), a3 = up(tip, 0, z[2]); W.blob(a1, a2, [0, 0, 1], [[0, r * h], [1, r * 0.92 * h]], b1, S); W.blob(a2, a3, [0, 0, 1], [[0, r * 0.92 * h], [1, r * 0.7 * h]], b2, S); };
    fin(J['thumb' + s + '1'], J['thumb' + s + '2'], T['thumb' + s + '2'], 0.0092, 'thumb' + s + '1', 'thumb' + s + '2'); fin(J['index' + s + '1'], J['index' + s + '2'], T['index' + s + '2'], 0.0085, 'index' + s + '1', 'index' + s + '2');
    for (const z of [0.0145, 0, -0.0135]) fin(J['fing' + s + '1'], J['fing' + s + '2'], T['fing' + s + '2'], 0.0083, 'fing' + s + '1', 'fing' + s + '2', z);
    const G = J['leg' + s], N = J['shin' + s], B = J['foot' + s], t = J['toe' + s];
    K.ball(up(G, 0.0), 0.05 * h, 'leg' + s, S); W.blob(mid(G, N, 0.09), mid(G, N, 0.91), [1, 0, 0], [[0, 0.05 * h], [0.25, 0.056 * h, 0.058 * h], [0.7, 0.042 * h], [1, 0.033 * h]], 'leg' + s, O);
    K.ball(N, 0.035 * h, 'shin' + s, S); W.blob(mid(N, B, 0.08), mid(N, B, 0.92), [1, 0, 0], [[0, 0.032 * h], [0.3, 0.041 * h, 0.043 * h, 0, 0.008 * h], [0.72, 0.027 * h], [1, 0.021 * h]], 'shin' + s, O); K.ball(B, 0.022 * h, 'foot' + s, S);
    W.blob(up(B, -0.026 * h, -0.032 * h), up(t, 0.004 * h, -0.006 * h), [1, 0, 0], [[0, 0.024 * h, 0.024 * h], [0.4, 0.03 * h, 0.03 * h], [1, 0.036 * h, 0.018 * h]], 'foot' + s, O); W.blob(up(t, 0.002 * h, 0.008 * h), up(t, 0, 0.046 * h), [1, 0, 0], [[0, 0.036 * h, 0.017 * h], [1, 0.027 * h, 0.012 * h]], 'toe' + s, S);
  }
  const geos = { wood: W.geo(), joint: K.geo(), eye: E.geo() };
  return { joints: J, geos, H, headH: hd };
}
export const mannequinMats = ({ color = 0xc9a06a, face = 0xe8cfa6, joint = 0xd9a441 } = {}) => ({
  wood: mat({ color, roughness: 0.5, bake: true, uniforms: { uFace: { value: new THREE.Color(face) } }, decl: 'uniform vec3 uFace;', surf: 'float g=vnoise(vec3(p.x*26.,p.y*7.,p.z*26.)); float g2=vnoise(p*vec3(130.,22.,130.))*lod(130.); s.col=mix(s.col,uFace,bk.z*.75); s.col*=.72+.4*g+.12*g2; s.rough=.42+.2*g; s.h=g2*.0006;' }),
  joint: mat({ color: joint, metalness: 1, roughness: 0.32, bake: true }),
  eye: mat({ color: 0xf4ead2, roughness: 0.12, surf: 'float d=length(vec2(abs(p.x)-.0455,p.y-uEyeY)); s.col=mix(vec3(.02,.012,.01),mix(vec3(.75,.42,.08),s.col,smoothstep(.011,.013,d)),smoothstep(.0045,.006,d)); s.emit+=s.col*.12;', decl: 'uniform float uEyeY;', uniforms: { uEyeY: { value: 0 } } }),
});
/** 试戏用的棍子：userData.setSize 保证拉长时箍头不变形 */
export function makeStaff({ len = 1.5, r = 0.0135, mats } = {}) {
  const g = new THREE.Group(), red = mats?.body || mat({ color: 0x8f1f14, roughness: 0.38, metalness: 0.1, clearcoat: 0.5 }), gold = mats?.cap || mat({ color: 0xe0ad4a, metalness: 1, roughness: 0.28, surf: 'float a=atan(p.x,p.z); s.h=sin(p.y*220.)*.0006*lod(40.)+sin(a*6.+p.y*90.)*.0005;' });
  const b = mesh(new THREE.CylinderGeometry(1, 1, 1, 18, 1), red), cap = new THREE.LatheGeometry([[0, 0], [0.8, 0.0], [1.15, 0.06], [1.2, 0.3], [1.45, 0.42], [1.2, 0.54], [1.2, 1.7], [1.45, 1.82], [1.2, 1.94], [1.0, 2.0]].map(([x, y]) => new THREE.Vector2(x, y)), 20), c = [mesh(cap, gold), mesh(cap, gold)]; g.add(b, ...c); c[1].rotation.x = Math.PI;
  g.userData.len = len; g.userData.setSize = (L, k = 1) => { const R = r * k, e = R * 4.2; b.scale.set(R, L - e * 1.6, R); c[0].position.y = -L / 2; c[1].position.y = L / 2; for (const x of c) x.scale.set(R * 1.12, e / 2 * 1.0, R * 1.12); }; g.userData.setSize(len, 1); return g;
}
/** 直接做出一个可用的人偶演员。o 传给 mannequinGeo；cape/skirt/plumes 控制柔体 */
export function makeMannequin(stage, o = {}) {
  const g = mannequinGeo(o), J = g.joints, H = g.H, mats = mannequinMats(o); mats.eye.userData.u.uEyeY.value = J.eyeL[1];
  const tailMat = mat({ color: 0x9a6a3a, roughness: 0.75, rest: true, surf: 's.col*=.7+.5*vnoise(p*vec3(200.,40.,200.)); s.col*=mix(1.,.35,smoothstep(.75,.98,uv.y));' });
  const strands = { tail: { bone: 'hips', tail: true, pts: [1, 2, 3, 4, 5, 6, 7, 8].map((i) => J['tail' + i]), n: 12, kind: 'tube', r: [0.021 * H, 0.016 * H, 0.014 * H, 0.015 * H, 0.007 * H], mat: tailMat, skip: ['hips', 'spine', 'chest', 'legL', 'legR'] } }, cloths = {};
  if (o.plumes !== false) for (const s of 'LR') { const m = s === 'L' ? 1 : -1, f = [m * 0.05 * H, J.head[1] + 0.19 * H, 0.03 * H]; strands['plume' + s] = { bone: 'head', pts: [f, [f[0] + m * 0.05 * H, f[1] + 0.18 * H, f[2] - 0.05 * H], [f[0] + m * 0.13 * H, f[1] + 0.32 * H, f[2] - 0.26 * H], [f[0] + m * 0.19 * H, f[1] + 0.28 * H, f[2] - 0.52 * H]], n: 13, kind: 'feather', width: (u) => H * 0.017 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.1 + u * 0.9)), 0.6), stiff: [34, 9], gravity: 0.25, drag: 1.2, collide: false, mat: featherMat() }; }
  if (o.cape !== false) cloths.cape = { nu: 21, nv: 14, iter: 3, bone: 'chest', at: (u, v) => { const x = (u - 0.5) * 2, w = lerp(0.1, 0.24, Math.pow(v, 0.7)); return [x * w * H, lerp(J.neck[1] - 0.012 * H, 0.1 * H, v) - Math.abs(x) * (1 - v) * 0.02 * H, (-0.078 - 0.07 * v + 0.05 * x * x * (1 - v) + Math.cos(u * Math.PI * 8) * (0.006 + 0.02 * v)) * H]; }, pin: (u, v) => (v === 0 ? 1 : 0), hold: [5, 0], gravity: 0.9, drag: 2.2, skip: ['foreL', 'foreR', 'armL', 'armR', 'head'], mat: clothMat() };
  if (o.skirt !== false) cloths.skirt = { nu: 32, nv: 8, iter: 3, wrap: true, at: (u, v) => { const a = u * Math.PI * 2, r = lerp(0.084, 0.15, v) + 0.012 * v * Math.cos(a * 8), y = J.hips[1] + 0.03 * H - v * 0.2 * H; return [Math.sin(a) * r * H, y, Math.cos(a) * r * 0.86 * H]; }, bone: (u, v) => { const x = Math.sin(u * Math.PI * 2), k = 0.55 * v; return [['hips', 1 - k], ['legL', k * (0.5 + 0.5 * x)], ['legR', k * (0.5 - 0.5 * x)]]; }, hold: [22, 5], gravity: 0.8, drag: 1.4, pad: 0.012, skip: ['chest', 'spine', 'hips', 'armL', 'armR', 'foreL', 'foreR', 'head'], mat: clothMat(0x1f5f8b, 0xd9a441) };
  return new Actor(stage, { name: 'mannequin', ...g, height: H, mats, strands, cloths, props: { staff: makeStaff({ len: H * 1.18, r: 0.0105 * H }) }, looks: { bare: ['wood', 'joint', 'eye', 'tail'], full: ['wood', 'joint', 'eye', 'tail', 'plumeL', 'plumeR', 'cape', 'skirt'], armor: ['wood', 'joint', 'eye', 'tail', 'plumeL', 'plumeR', 'skirt'] }, defaultLook: o.look || 'full' });
}
export const clothMat = (color = 0xa8281a, trim = 0xd9a441) => mat({ color, roughness: 0.72, rest: true, side: THREE.DoubleSide, uniforms: { uTrim: { value: new THREE.Color(trim) } }, decl: 'uniform vec3 uTrim;', surf: `
  float e=min(min(uv.x,1.-uv.x)*2.,1.); float hem=smoothstep(.93,.945,uv.y); float y=yunwen(p.xy*vec2(9.,9.))*lod(40.); s.col*=.78+.3*vnoise(p*30.); s.col=mix(s.col,s.col*1.5+.02,y*.35); s.col=mix(s.col,uTrim,hem*(.6+.4*huiwen(p.xy*30.)*lod(60.))); s.metal=hem*.7; s.rough=mix(.72,.4,hem); s.h=vnoise(p*vec3(420.,420.,1.))*.0004*lod(420.);` });
export const featherMat = (a = 0x7a3014, b = 0xe8c070) => mat({ color: a, roughness: 0.55, rest: true, side: THREE.DoubleSide, sss: 0x5a2a08, uniforms: { uB: { value: new THREE.Color(b) } }, decl: 'uniform vec3 uB;', surf: 'float x=abs(uv.x-.5)*2.; float bar=smoothstep(.35,.65,sin((p.y*70.-x*2.4))*.5+.5)*lod(12.); s.col=mix(s.col,uB,bar*.75); s.col=mix(s.col,vec3(.9,.8,.6),1.-smoothstep(.08,.16,x)); s.col*=.85+.3*sin(p.y*900.+x*30.)*lod(150.); s.col=mix(s.col,vec3(.9,.9,.85),smoothstep(.95,.99,uv.y));' });

defineActor('mannequin', (stage) => makeMannequin(stage));
defineActor('mannequinBare', (stage) => makeMannequin(stage, { look: 'bare' }));
