// 东海龙王。人身龙首；袍子底下没有腿，是一条沿样条生成的长龙身（鳞、腹甲、背鳍、尾鳍），由导演给路径或用现成的摆法。用法见文件末尾的方法说明。
import * as THREE from 'three';
import { defineActor } from '../engine/registry.js';
import { decodeMesh } from '../lib/meshbin.js';
import { Actor } from '../engine/actor.js';
import { mat, mesh } from '../engine/mat.js';
import { U } from '../engine/globals.js';
import { INDEX } from '../lib/skeleton.js';
import { clamp, lerp, smooth, hash } from '../lib/util.js';
import bytes from '../assets/mesh/longwang.bin';
import * as K from './kit.js';
import { strandBake } from './_elder.js';
import { artTexture, ZHANG, roundel, cloud, haishui, GOLD } from './royal_art.js';

/** 布料补一份烘焙数据（袖口镶边），uv 换成米；手绘纹样仍按整块布铺一张 */
function clothBake(c, f) {
  const g = c.geo, uv = g.attributes.uv.array, n = uv.length / 2, a = new Uint8Array(n * 4), [W, L] = c.size, m = c.mesh.material.userData.u.uArtM;
  for (let i = 0; i < n; i++) { a[i * 4] = 255; a[i * 4 + 1] = 140; a[i * 4 + 2] = f(uv[i * 2], uv[i * 2 + 1]) * 255; uv[i * 2] *= W; uv[i * 2 + 1] *= L; } g.setAttribute('bake', new THREE.BufferAttribute(a, 4, true)); if (m) { m.value.x = 1 / W; m.value.y = -1 / L; }
}
/** 大袖：一圈布套在肩袖外头，从上臂到手背；上缘贴着胳膊，下缘越往袖口垂得越深 */
function sleeve(J, s, mt) {
  const m = s === 'L' ? 1 : -1, A = J['arm' + s], E = J['fore' + s], W = J['hand' + s], mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t), sub = (a, b) => a.map((x, i) => x - b[i]), ln = (a) => Math.hypot(...a), nm = (a) => { const l = ln(a) || 1; return a.map((x) => x / l); }, d = nm(sub(W, E)), n = nm([d[1] * m, -d[0] * m, 0]), P0 = mix(A, E, 0.22), Le = ln(sub(E, P0)), T = Le + ln(sub(W, E)) + 0.05;
  const cen = (v) => { const l = v * T; return l < Le ? mix(P0, E, l / Le) : E.map((x, i) => x + d[i] * (l - Le)); }, at = (u, v) => { const a = u * TAU, c = Math.cos(a), sn = Math.sin(a), k = Math.pow(v, 1.15), rt = lerp(0.108, 0.075, Math.min(1, v * 1.4)), rb = lerp(0.108, 0.36, k), rn = lerp(0.106, 0.095, v), z = c > 0 ? c * rt : c * rb, p = cen(v), f = 1 + 0.07 * v * Math.sin(a * 5 + 1); return [p[0] + n[0] * sn * rn * f, p[1] + n[1] * sn * rn * f - (c < 0 ? -c * 0.05 * k : 0), p[2] + z]; };
  return { nu: 24, nv: 14, wrap: true, at, bone: (u, v) => { const l = v * T, k = clamp((l - Le) / 0.15 + 0.5); return [['arm' + s, 1 - k], ['fore' + s, k]].filter((x) => x[1] > 0.001); }, pin: (u, v) => (v === 0 ? 1 : Math.max(0.9 * Math.pow(Math.max(0, 1 - v * 4), 1.5), 0.16 * Math.pow(Math.max(0, Math.cos(u * TAU)), 3))), hold: [26, 2.5], gravity: 1, drag: 1.4, iter: 5, bend: 0.2, pad: 0.012, skip: ['head', 'neck', 'arm' + s, 'legL', 'legR', 'shinL', 'shinR', 'fore' + (s === 'L' ? 'R' : 'L')], mat: mt, sub: 2 };
}
const V = (x, y, z) => new THREE.Vector3(x, y, z), C = (c) => ({ value: new THREE.Color(c) }), D = Math.PI / 180, TAU = Math.PI * 2;

// —————————————————————————————————————————— 蟒袍上的画
let ART; const art = () => (ART ??= (() => {
  const skirt = artTexture({ size: [3.0, 0.78], px: 3072, py: 800, wrap: true, stretch: (u, v) => 0.62 + 0.38 * v, draw(g, put) { for (const [x, r, f] of [[1.5, 0.15, 1], [0.95, 0.125, 1], [2.05, 0.125, -1], [0.35, 0.125, 1], [2.65, 0.125, -1]]) put((q) => roundel(q, { flip: f }), x, 0.27, r); for (let i = 0; i < 22; i++) put((q) => cloud(q, GOLD, 0.15), 0.08 + i * 0.136, 0.1 + 0.34 * hash(i * 2.3), 0.036); g.save(); g.translate(0, 0.735); haishui(g, 3.0, 0.24, { blue: true }); g.restore(); g.fillStyle = GOLD; for (const y of [0.742, 0.768]) g.fillRect(0, y, 3, 0.006); } });
  const slv = artTexture({ size: [1.5, 0.62], px: 1536, py: 640, wrap: true, stretch: (u, v) => 0.4 + 0.6 * v, draw(g, put) { for (const u of [0.25, 0.75]) put((q) => roundel(q, { flip: u < 0.5 ? 1 : -1 }), 1.5 * u, 0.32, 0.12); for (let i = 0; i < 14; i++) put((q) => cloud(q, GOLD, 0.15), 0.06 + i * 0.107, 0.1 + 0.36 * hash(i * 5.1), 0.03); } });
  const upper = artTexture({ size: [1.0, 0.75], px: 1536, draw(g, put) { const P = (x, y) => [x + 0.5, 0.75 - (y - 1.0)]; put((q) => roundel(q), ...P(0, 1.29), 0.145); for (const m of [1, -1]) { put((q) => roundel(q, { flip: m }), ...P(m * 0.225, 1.525), 0.062, m * 0.5); for (const [x, y, r] of [[0.17, 1.42, 0.03], [0.2, 1.31, 0.028], [0.17, 1.17, 0.03], [0.07, 1.47, 0.026], [0.225, 1.22, 0.024], [0.075, 1.115, 0.024]]) put((q) => cloud(q, GOLD, 0.15), ...P(m * x, y), r); } put(ZHANG.huo, ...P(0, 1.485), 0.03); } });
  return { skirt, slv, upper };
})());

// —————————————————————————————————————————— 龙皮、鳍
/** m1 鳞、m2 肚皮；uv 单位米（x 绕身、y 沿身）。plate>0 时肚皮分节成腹甲 */
const longMat = (o = {}) => mat({
  color: o.color ?? 0x4b9474, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35, bake: true, rest: o.rest, sss: o.sss ?? 0x0f4a42, rim: 1,
  uniforms: { uDeep: C(o.deep ?? 0x123f4e), uBelly: C(o.belly ?? 0xe8d9b0), uEdge: C(o.edge ?? 0xc9b06a), uSc: { value: new THREE.Vector2(o.freq ?? 46, o.plate ?? 0) } }, decl: 'uniform vec3 uDeep,uBelly,uEdge; uniform vec2 uSc;',
  surf: `float inn=smoothstep(.86,.95,bk.w), be=smoothstep(.18,.6,bk.w)*(1.-inn); vec2 q=uv*uSc.x; float lf=1.-smoothstep(.3,.95,length(fwidth(q))); vec3 l=lin(q); float sc=bk.z*(1.-be)*(1.-inn);
    float n1=vnoise(p*6.), n2=vnoise(p*24.+5.); vec3 V=normalize(cameraPosition-wp); float fr=pow(1.-clamp(dot(n,V),0.,1.),2.);
    vec3 c=mix(uDeep,s.col,clamp(.35+.55*n1+.35*smoothstep(.3,.7,bk.y),0.,1.)); c*=.82+.3*n2; c=mix(c,c*vec3(1.55,1.12,.62),.55*smoothstep(.45,.8,vnoise(p*9.+20.))); c*=1.-.35*smoothstep(.62,.8,vnoise(p*42.+3.))*(1.-lf*sc); c=mix(c,c*vec3(.7,.85,1.6)+vec3(.0,.02,.06),fr*.6);
    c*=mix(1.,(.42+.95*clamp(l.x,0.,1.))*(.8+.45*l.z),sc*lf); c=mix(c,uEdge,l.y*.42*sc*lf); float mt=l.y*.5*sc*lf;
    vec3 b=uBelly*(.8+.25*n2)*mix(vec3(.86,.72,.62),vec3(1.),smoothstep(.2,.8,bk.x)); float pl=0.; if(uSc.y>0.){ float f=fract(uv.y*uSc.y); pl=smoothstep(.0,.14,f)*smoothstep(1.,.86,f); b*=mix(.55,1.,pl); } c=mix(c,b,be); c=mix(c,vec3(.34,.05,.06),inn);
    c*=mix(vec3(.34,.42,.5),vec3(1.),smoothstep(.1,.9,bk.x))*mix(.7,1.1,smoothstep(.28,.66,bk.y)); s.col=c; s.metal=mt; s.rough=mix(mix(.5,.34,sc*lf),.22,inn)+.12*n2-.1*l.x*sc*lf; s.h=l.x*.0016*sc*lf+pl*.002*be+n2*.0002; s.sss*=1.-.6*be;`,
});
/** 耳扇、背鳍、尾鳍：半透的膜 + 一根根软骨。uv.x 每 1 一根骨，uv.y 0 根 1 梢 */
const finMat = (o = {}) => mat({ color: o.color ?? 0x2f8f92, roughness: 0.45, side: THREE.DoubleSide, bake: true, rest: o.rest, sss: o.sss ?? 0x1c6a64, rim: 1, uniforms: { uTip: C(o.tip ?? 0xd8c98a), uRib: { value: o.rib ?? 4 } }, decl: 'uniform vec3 uTip; uniform float uRib;', surf: `float r=abs(fract(uv.x*uRib)-.5)*2.; float rb=smoothstep(.62,.95,r); s.col=mix(s.col*(.45+.7*uv.y),uTip,smoothstep(.62,1.,uv.y)*.75+rb*.3); s.col*=mix(.4,1.,bk.x)*(.8+.35*vnoise(p*60.)); s.h=rb*.002; s.sss*=(1.-rb)*(.4+.8*uv.y);` });

// —————————————————————————————————————————— 龙身
const NR = 230, NA = 18, RT = NR + 1, _p = V(), _t = V(), _x = V(), _y = V(), _w = V(), UPV = V(0, 1, 0);
class Body {
  constructor(actor, skin, fin) {
    this.a = actor; this.on = true; const nv = RT * (NA + 1), g = this.geo = new THREE.BufferGeometry(), dyn = (n, s) => { const b = new THREE.BufferAttribute(new Float32Array(n * s), s); b.usage = THREE.DynamicDrawUsage; return b; }, bk = new Uint8Array(nv * 4), idx = [];
    for (let i = 0; i < RT; i++) for (let j = 0; j <= NA; j++) { const k = i * (NA + 1) + j, c = Math.cos((j / NA) * TAU); bk[k * 4] = 255 * (0.62 + 0.38 * smooth((c + 1) / 1.2)); bk[k * 4 + 1] = 128; bk[k * 4 + 2] = 255; bk[k * 4 + 3] = 255 * 0.8 * smooth((-c - 0.42) / 0.22); if (i < NR && j < NA) { const a = k, b = k + NA + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } }
    g.setAttribute('position', dyn(nv, 3)); g.setAttribute('normal', dyn(nv, 3)); g.setAttribute('uv', dyn(nv, 2)); g.setAttribute('rest', dyn(nv, 3)); g.setAttribute('bake', new THREE.BufferAttribute(bk, 4, true)); g.setIndex(idx);
    // 背鳍：两列点的一条带子，锯齿往后倒；末端接一把大尾鳍（5 瓣）
    const F = this.fin = new THREE.BufferGeometry(), fi = [], fn = RT * 2, tn = 33 * 6, fv = fn + tn, fb = new Uint8Array(fv * 4), fuv = new Float32Array(fv * 2); for (let i = 0; i < NR; i++) fi.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); for (let i = 0; i < 32; i++) for (let j = 0; j < 5; j++) { const a = fn + i * 6 + j; fi.push(a, a + 6, a + 1, a + 1, a + 6, a + 7); }
    for (let i = 0; i < fv; i++) { fb[i * 4] = i < fn ? (i % 2 ? 255 : 130) : 90 + 33 * ((i - fn) % 6); fb[i * 4 + 1] = 128; } for (let i = 0; i < RT; i++) for (const q of [0, 1]) { fuv[(i * 2 + q) * 2] = i * 0.32; fuv[(i * 2 + q) * 2 + 1] = q; } for (let i = 0; i < 33; i++) for (let j = 0; j < 6; j++) { fuv[(fn + i * 6 + j) * 2] = i / 8 + 0.5; fuv[(fn + i * 6 + j) * 2 + 1] = j / 5; }
    F.setAttribute('position', dyn(fv, 3)); F.setAttribute('normal', dyn(fv, 3)); F.setAttribute('uv', new THREE.BufferAttribute(fuv, 2)); F.setAttribute('rest', dyn(fv, 3)); F.setAttribute('bake', new THREE.BufferAttribute(fb, 4, true)); F.setIndex(fi); this.fn = fn;
    const M = (geo, m) => { const q = new THREE.Mesh(geo, m); q.frustumCulled = false; q.matrixAutoUpdate = false; q.matrixWorldAutoUpdate = false; q.castShadow = q.receiveShadow = true; return q; }; this.group = new THREE.Group(); this.group.matrixAutoUpdate = false; this.group.add(M(g, skin), M(F, fin)); this.P = Array.from({ length: RT }, () => V()); this.reset();
  }
  reset() { this.gen = null; this.up = [0, 1, 0]; this.o = { wave: 0.5, thick: 1, legs: true }; this.show(true); }
  show(v) { this.on = v; this.group.visible = v; return this; } simReset() {} simStep() {}
  radius(s, L) { const R = 0.232 * this.o.thick, a = lerp(0.165, R, smooth(s / 0.9)), b = clamp((L - s) / (L * 0.62)); return a * (0.09 + 0.91 * Math.pow(b, 0.72)); }
  /** 在 u(0..1) 处的世界坐标 */
  at(u, o = V()) { return o.copy(this.P[Math.round(clamp(u) * NR)]); }
  follow() {
    if (!this.on || !this.gen) return; const a = this.a, M = a.root.matrixWorld, T = [0, 0, 0], sc = a.w.sc, I = INDEX.hips, W = (x, y, z) => { a.skin(T, I, [x, y, z]); return V(...T).applyMatrix4(M); }, hy = a.J.hips[1], loc = (x, y, z) => V(x, y, z).applyMatrix4(M), t = U.uTime.value;
    const head = [W(0, hy + 0.03, -0.005), W(0, hy - 0.2, -0.01), W(0, hy - 0.42, -0.05)], pts = head.concat(this.gen(loc, W, t)); const cv = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), S = 460, Q = this.Q ??= Array.from({ length: S + 1 }, () => V()), L = this.LL ??= new Float64Array(S + 1);
    for (let i = 0; i <= S; i++) { cv.getPoint(i / S, Q[i]); L[i] = i ? L[i - 1] + Q[i].distanceTo(Q[i - 1]) : 0; } const len = (this.len = L[S] / sc), P = this.P; let j = 0; for (let i = 0; i < RT; i++) { const s = (L[S] * i) / NR; while (j < S - 1 && L[j + 1] < s) j++; const k = (s - L[j]) / Math.max(1e-9, L[j + 1] - L[j]); P[i].lerpVectors(Q[j], Q[j + 1], clamp(k)); }
    // 坐标架：平行移动 + 慢慢把背脊扶正朝上
    const g = this.geo.attributes, pos = g.position.array, nor = g.normal.array, uv = g.uv.array, rs = g.rest.array, F = this.fin.attributes, fp = F.position.array, fN = F.normal.array, fr = F.rest.array; a.skin(T, I, [0, hy, -1]); _y.set(T[0] - a.pos[I][0], T[1] - a.pos[I][1], T[2] - a.pos[I][2]).transformDirection(M); const wv = this.o.wave;
    for (let i = 0; i < RT; i++) {
      _t.subVectors(P[Math.min(NR, i + 1)], P[Math.max(0, i - 1)]); if (_t.lengthSq() < 1e-12) _t.set(0, 0, -1); _t.normalize(); const s = (len * i) / NR, flat = 1 - Math.abs(_t.y); _y.addScaledVector(UPV, 0.22 * flat * Math.min(1, s)); _y.addScaledVector(_t, -_y.dot(_t)); if (_y.lengthSq() < 1e-8) _y.set(_t.y, _t.z, _t.x).cross(_t); _y.normalize(); _x.crossVectors(_y, _t); if (i === Math.round((NR * 1.25) / len)) this.up = [_y.x, _y.y, _y.z];
      const r = this.radius(s, len) * sc, sw = Math.sin(s * 1.7 - t * 1.5) * 0.05 * wv * smooth((s - 1.2) / 2) * sc, c = _p.copy(P[i]).addScaledVector(_x, sw), dr = (this.radius(s + 0.05, len) - this.radius(s, len)) / 0.05, br = 1 + 0.018 * Math.sin(t * 1.8 - s * 0.9);
      for (let q = 0; q <= NA; q++) { const an = (q / NA) * TAU, ca = Math.cos(an), sa = Math.sin(an), ry = ca > 0 ? 1.08 : 0.92, k = (i * (NA + 1) + q) * 3, ex = sa * r * br, ey = ca * r * ry * br; pos[k] = c.x + _x.x * ex + _y.x * ey; pos[k + 1] = c.y + _x.y * ex + _y.y * ey; pos[k + 2] = c.z + _x.z * ex + _y.z * ey; _w.set(0, 0, 0).addScaledVector(_x, sa * ry).addScaledVector(_y, ca).addScaledVector(_t, -dr).normalize(); nor[k] = _w.x; nor[k + 1] = _w.y; nor[k + 2] = _w.z; const m = i * (NA + 1) + q; uv[m * 2] = ((q / NA) * 28) / 23; uv[m * 2 + 1] = s; rs[k] = sa * r; rs[k + 1] = ca * r; rs[k + 2] = s; }
      { const ph = (s * 3.1) % 1, saw = 0.4 + 0.6 * (1 - ph) * smooth(ph * 7), hh = saw * (0.6 + 0.4 * Math.sin(s * 0.8)) * 0.17 * sc * smooth((s - 0.7) / 0.6) * (0.35 + 0.65 * clamp((len - s) / (len * 0.4))), b = i * 6, y0 = r * 1.04; for (let q = 0; q < 3; q++) { const e = 'xyz'[q]; fp[b + q] = c[e] + _y[e] * y0; fp[b + 3 + q] = c[e] + _y[e] * (y0 + hh) + _t[e] * hh * 0.85 + _x[e] * hh * 0.25 * Math.sin(s * 2.3 - t * 2.1); fN[b + q] = fN[b + 3 + q] = _x[e]; } fr[b] = fr[b + 3] = 0; fr[b + 1] = 0; fr[b + 4] = hh; fr[b + 2] = fr[b + 5] = s; }
      if (i === NR) { // 尾鳍：在“背脊—尾梢”平面里张开的一把扇
        for (let f = 0; f < 33; f++) for (let j2 = 0; j2 < 6; j2++) { const u = f / 32, v = j2 / 5, th = (u - 0.5) * 2 * 1.05, lob = 0.58 + 0.42 * Math.pow(Math.abs(Math.cos(u * Math.PI * 4)), 0.8), R = (0.05 + 0.5 * v * lob * (0.8 + 0.4 * Math.abs(th))) * sc * this.o.thick, al = Math.cos(th) * R - 0.14 * sc, lt = Math.sin(th) * R, ex = 0.16 * R * Math.sin(v * 3 - t * 2.2 + u * 2), k = (this.fn + f * 6 + j2) * 3; for (let q = 0; q < 3; q++) { const e = 'xyz'[q]; fp[k + q] = c[e] + _t[e] * al + _y[e] * lt + _x[e] * ex; fN[k + q] = _x[e]; } fr[k] = u; fr[k + 1] = v; fr[k + 2] = s; } }
    }
    for (const k of ['position', 'normal', 'uv', 'rest']) g[k].needsUpdate = true; for (const k of ['position', 'normal', 'rest']) F[k].needsUpdate = true;
  }
}

defineActor('longwang', (stage) => {
  const d = decodeMesh(bytes), mt = d.meta, J = d.joints, u0 = mt.u, H = 2.1, { crown, pearls, ...geos } = d.geos, A = art(), GD = 0xd2ab5a;
  const skin = longMat({ freq: 40 }), hand = longMat({ freq: 62 }), fin = finMat(), finB = finMat({ rest: true, rib: 1, sss: 0x0c3432, color: 0x2a7a78, tip: 0xb8a868 }), long = longMat({ rest: true, freq: 23, plate: 6, color: 0x3f8a70 });
  const eye = K.eyeMat({ iris: 0x9a7a2c, r: 0.5, pupil: 0.24, sclera: 0xeadfc8, scleraRim: [1, 0.8, 0.68] }), ivory = K.jadeMat({ color: 0xeee2c4, freq: 60, sss: 0x6a5a38 }), horn = K.jadeMat({ color: 0xd9c08a, freq: 26, sss: 0x5a4420, rough: 0.35 }), pearl = mat({ color: 0xf4eee4, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08, bake: true, sss: 0x8a8078, surf: 'vec3 V=normalize(cameraPosition-wp); float f=1.-clamp(dot(n,V),0.,1.); s.col*=mix(vec3(1.),vec3(.86,.93,1.08),f)*(.85+.15*bk.x); s.emit+=mix(vec3(.02,.015,.02),vec3(.05,.09,.10),f);' });
  const mane = K.hairMat({ color: 0x0f5a5c, tip: 0xbfe0c0, gloss: 0.6, streak: 40, bake: true, sss: 0x1a4a40 }), white = K.hairMat({ color: 0xcfd8c8, tip: 0xffffff, gloss: 0.5, streak: 60, bake: true, sss: 0x2a3a34 }), whisk = K.hairMat({ color: 0xc9b06a, tip: 0xf2ead0, gloss: 0.8, streak: 8, rest: true, sss: 0x3a3018 }), gold = K.metalMat({ color: GD, rough: 0.28 }), belt = K.clothMat({ color: 0x14202c, silk: 0.4, pat: K.PAT.hui, freq: 70, gilt: 0.4 }), jade = K.jadeMat({ color: 0xd4e6d4 });
  const robeO = { color: 0x143a5e, trim: 0x2c6e58, lining: 0xe9dfc6, gold: GD, silk: 0.85, hemFreq: 40, hemGold: 0.9, sss: 0x0c1c2c, artRed: 0xb5302a, artBlue: 0x58b0a4 }, robe = K.clothMat({ ...robeO, art: A.upper, artMode: 1, artMap: [1, 1 / 0.75, 0.5, -1 / 0.75] }), skirtM = K.clothMat({ ...robeO, rest: true, uv: true, hemGold: 0, art: A.skirt, artMap: [1, -1, 0.5, 1] }), slvM = K.clothMat({ ...robeO, rest: true, uv: true, hemFreq: 30, art: A.slv, artMap: [1, -1, 0, 1] }), collar = K.clothMat({ color: 0x2c6e58, gold: GD, silk: 0.7, pat: K.PAT.hui, freq: 44, gilt: 0.9 }), linen = K.clothMat({ color: 0xf1ead8, silk: 0.3 });
  const ring = mt.waist, nr = ring.length, y0 = mt.by - 0.03, hemL = 0.62, skirt = { nu: 40, nv: 11, wrap: true, at: (a, v) => { const f = a * nr, i = Math.floor(f) % nr, p = ring[i], q = ring[(i + 1) % nr], t = f - Math.floor(f), x = lerp(p[0], q[0], t), z = lerp(p[2], q[2], t), l = Math.hypot(x, z) || 1, an = a * TAU, r = lerp(l * 0.985, 0.47, Math.pow(v, 0.9)) * (1 + 0.09 * Math.sqrt(v) * (Math.sin(an * 9 + 0.6) * 0.7 + 0.5 * Math.sin(an * 5 + 2))); return [(x / l) * r, p[1] + 0.012 - v * hemL, (z / l) * r]; }, bone: 'hips', hold: [26, 7], gravity: 0.5, drag: 1.8, pad: 0.02, bend: 0.22, iter: 4, sub: 2, skip: ['chest', 'spine', 'armL', 'armR', 'foreL', 'foreR', 'head', 'neck', 'legL', 'legR', 'shinL', 'shinR'], mat: skirtM };
  const strands = { beardS: { bones: [1, 2, 3, 4, 5, 6, 7, 8].map((i) => 'tail' + i), bone: 'jaw', tail: false, skip: ['head', 'neck'], stiff: [14, 4], zeta: 0.55, gravity: 0.2, drag: 1.2, flutter: 0.6, bend: 0.97, pad: 0.03 } };
  for (const s of 'LR') { const m = s === 'L' ? 1 : -1, [a, b, c] = mt.whisk; strands['whisk' + s] = { bone: 'head', pts: [[m * a, b, c], [m * (a + 0.06), b - 0.012, c + 0.035], [m * (a + 0.17), b + 0.002, c + 0.035], [m * (a + 0.27), b - 0.004, c - 0.005], [m * (a + 0.355), b - 0.045, c - 0.065], [m * (a + 0.415), b - 0.12, c - 0.13], [m * (a + 0.435), b - 0.22, c - 0.18], [m * (a + 0.425), b - 0.34, c - 0.20], [m * (a + 0.40), b - 0.46, c - 0.19], [m * (a + 0.385), b - 0.58, c - 0.15], [m * (a + 0.40), b - 0.68, c - 0.08]], n: 44, maxBend: [6, 9], r: (v) => 0.0092 * Math.pow(1 - v, 0.8) + 0.0011, sides: 8, seg: 4, dev: [12, 48], stiff: [18, 4], zeta: 0.7, gravity: 0.03, drag: 1.6, flutter: 0.8, bend: 0.965, pad: 0.02, skip: ['head', 'neck'], mat: whisk }; }
  const w = new Actor(stage, {
    ...d, geos, name: 'longwang', height: H, headH: mt.headH, seed: 21, mats: { default: skin, hands: hand, eyeL: eye, eyeR: eye, teethU: ivory, teethD: ivory, claws: ivory, tongue: K.mouthMat(0xb0484a), antlers: horn, ears: fin, mane, brows: white, beard: white, robe, collar, inner: linen, belt, beltGold: gold, plaques: jade }, parts: { eyeL: { cast: false }, eyeR: { cast: false } },
    face: { lidClose: 44, lidCloseD: 15, brow: 14, jaw: 15 }, body: { hips: 0.105, spine: 0.108, chest: 0.085 }, strands, cloths: { skirt, sleeveL: sleeve(J, 'L', slvM), sleeveR: sleeve(J, 'R', slvM) }, sockets: { crown: { bone: 'head', pos: [mt.crownC[0], mt.crownC[1] + 0.05, mt.crownC[2]] }, nose: { bone: 'head', pos: [0, mt.whisk[1] + 0.02, mt.whisk[2] + 0.03] }, scoop: { bone: 'chest', pos: [0, 1.36, 0.42] } },
    moods: { 端着: { smile: 0.45, squint: 0.2, brow: 0.35, lid: 0.16 }, 强撑: { smile: 0.95, squint: 0.05, brow: 0.9, browIn: 0.7, wide: 0.25 }, 为难: { smile: 0.25, brow: 0.7, browIn: 0.9, lid: 0.1 }, 护着: { smile: -0.35, brow: 0.6, browIn: 0.9, lid: 0.42 }, 松快: { smile: 0.8, squint: 0.55, brow: 0.45, lid: 0.1 }, 吃惊: { smile: 0.2, wide: 1, brow: 1, open: 0.35 } },
  });
  // 布料的迎风量用的是上一帧的面法线，重置时不清就会把上一个镜头带进来：同一秒画面不一致
  for (const c of Object.values(w.cloths)) { const f = c.simReset; c.simReset = function () { this.cn = null; f.call(this); }; }
  clothBake(w.cloths.skirt, () => 0); for (const s of 'LR') { clothBake(w.cloths['sleeve' + s], (a, v) => (v > 0.86 ? 1 : 0)); strandBake(w.strands['whisk' + s]); const st = w.strands['whisk' + s], f0 = st.follow, m = s === 'L' ? 1 : -1; st.follow = function () { f0.call(this); const t = U.uTime.value, k = this.a.w.sc * w.wave_; for (let i = 1; i < this.n; i++) { const v = i / (this.n - 1), q = v * v; this.g[i * 3] += Math.sin(t * 1.1 - v * 4.2 + m) * 0.1 * q * k; this.g[i * 3 + 1] += Math.sin(t * 1.35 - v * 5 + m * 0.8) * 0.13 * q * k; this.g[i * 3 + 2] += Math.cos(t * 0.9 - v * 4 + m) * 0.08 * q * k; } }; }
  const body = new Body(w, long, finB); w.addPart('longshen', body.group); w.track(long); w.track(finB); w.strands.body = body;
  // 两只小后爪：借前爪的模子，挂在龙身靠前的两侧（“四爪离地”）
  const cut = (g, sgn) => { const p = g.attributes.position.array, x = g.index.array, o = []; for (let i = 0; i < x.length; i += 3) if (Math.sign(p[x[i] * 3]) === sgn) o.push(x[i], x[i + 1], x[i + 2]); const q = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'uv', 'bake']) q.setAttribute(k, g.attributes[k]); q.setIndex(o); return q; }, hind = {}, hz = longMat({ freq: 62 });
  for (const s of 'LR') { const m = s === 'L' ? 1 : -1, G = new THREE.Group(), E = J['fore' + s], W = J['hand' + s], q = new THREE.Quaternion().setFromUnitVectors(V(W[0] - E[0], W[1] - E[1], W[2] - E[2]).normalize(), V(m * 0.35, -0.55, 0.62).normalize()), I = new THREE.Group(); for (const [g, mm] of [[geos.hands, hz], [geos.claws, ivory]]) { const x = new THREE.Mesh(cut(g, m), mm); x.castShadow = x.receiveShadow = true; x.frustumCulled = false; x.position.set(-lerp(E[0], W[0], 0.3), -lerp(E[1], W[1], 0.3), -lerp(E[2], W[2], 0.3)); I.add(x); } I.quaternion.copy(q); I.scale.set(1.3, 1.12, 1.3); G.add(I); G.matrixAutoUpdate = false; G.matrixWorldAutoUpdate = false; body.group.add(G); hind[s] = G; }
  w.track(hz); const bf = body.follow; body.follow = function () { bf.call(this); if (!this.on || !this.gen) return; const i = Math.round((NR * 1.25) / this.len), c = this.P[i], a = this.P[i + 2], b = this.P[Math.max(0, i - 2)], z = V().subVectors(b, a).normalize(), y = V(...this.up).addScaledVector(z, -V(...this.up).dot(z)).normalize(), x = V().crossVectors(y, z), sc = w.w.sc * 1.12, r = this.radius(1.25, this.len) * w.w.sc * 0.86; for (const s of 'LR') { const m = s === 'L' ? 1 : -1, G = hind[s]; G.visible = this.o.legs !== false; G.matrixWorld.makeBasis(x, y, z).scale(V(sc, sc, sc)).setPosition(c.x + x.x * m * r - y.x * r * 0.3, c.y + x.y * m * r - y.y * r * 0.3, c.z + x.z * m * r - y.z * r * 0.3); G.children[0].updateMatrixWorld(true); } };
  // 珠冠：单独挂在头上，可以歪、可以飘
  const piv = [mt.crownC[0], mt.crownC[1] - 0.008, mt.crownC[2]], cg = new THREE.Group(); for (const [g, m] of [[crown, gold], [pearls, pearl]]) { const x = mesh(g, m); x.position.set(-piv[0], -piv[1], -piv[2]); cg.add(x); } w.attach('head', cg);
  /** 珠冠。tilt 左右歪(度) pitch 前后(度) yaw 转(度)；x/lift/z 离开头顶的位移(米) */
  w.crown = ({ tilt = 0, pitch = 0, yaw = 0, x = 0, lift = 0, z = 0 } = {}) => { cg.rotation.set(pitch * D, yaw * D, -tilt * D); cg.position.set(piv[0] + x, piv[1] + lift, piv[2] + z); return w; }; w.crownGroup = cg;
  const setPath = (f, o = {}) => { body.gen = f; Object.assign(body.o, o); body.show(true); return w; };
  /** 自己给龙身路径：世界坐标点（Vector3 或 [x,y,z]），从袍摆往尾巴排；长度就是这条线的长度。传 false 收起龙身 */
  w.body = (points, o = {}) => (points === false ? (body.show(false), w) : setPath(() => points.map((p) => (p.isVector3 ? p.clone() : V(...p))), o));
  /** 盘在身后：turns 圈数，radius 最外圈半径，height 每圈抬高，back 圈心离他多远（默认 radius+.75） */
  w.coil = ({ turns = 3, radius = 1.75, height = 0.4, back, wave = 0.35, thick = 1 } = {}) => setPath((L, W, t) => { const cz = -(back ?? radius + 0.75), a = [L(0, 0.3, -0.42), L(-0.18, 0.24, cz + radius + 0.12)], n = Math.round(turns * 9); for (let i = 1; i <= n; i++) { const k = i / n, an = -(i / 9) * TAU + 0.02, r = radius * (1 - 0.1 * (i / 9)) * (1 - 0.35 * smooth((k - 0.86) / 0.14)), e = smooth((k - 0.86) / 0.14); a.push(L(Math.sin(an) * r, 0.24 + height * (i / 9) + 0.55 * e, cz + Math.cos(an) * r)); } return a; }, { wave, thick, legs: false });
  /** 默认：身子贴着地面在身后甩出几道弯，尾尖微微抬着。len 大约多长（米） */
  w.trail = ({ len = 5.5, bend = 0.75, side = 1, wave = 0.6 } = {}) => setPath((L, W, t) => { const a = [L(0, 0.27, -0.5)], n = 9; for (let i = 1; i <= n; i++) { const k = i / n; a.push(L(side * bend * Math.sin(k * 7.2) * (0.5 + 0.5 * k), 0.24 * (1 - 0.6 * k) + 0.5 * smooth((k - 0.75) / 0.25) + 0.05 * Math.sin(t * 1.3) * k, -0.5 - k * len * 0.62)); } return a; }, { wave, legs: false });
  /** 失重漂着：身子从袍摆拖出去，慢慢摆。t 秒；len 长；dir 大致朝向(角色坐标)；amp 摆幅 */
  w.drift = (t = 0, { len = 5.5, dir = [0.15, -0.35, -1], amp = 1 } = {}) => setPath((L, W) => { const q = V(...dir).normalize(), sx = V(1, 0, 0).addScaledVector(q, -q.x).normalize(), sy = V().crossVectors(q, sx), a = [], o = [0, w.J.hips[1] - 0.62, -0.16]; for (let i = 1; i <= 9; i++) { const k = i / 9, s = k * len * 0.8, x = Math.sin(k * 6.4 - t * 0.75) * amp * k, y = Math.cos(k * 5.1 - t * 0.6) * amp * 0.75 * k; a.push(W(o[0] + q.x * s + sx.x * x + sy.x * y, o[1] + q.y * s + sx.y * x + sy.y * y, o[2] + q.z * s + sx.z * x + sy.z * y)); } return a; }, { wave: 0.6 });
  /** 尾巴勾住一样东西：target 世界坐标；r 勾的半径，turns 绕几圈，axis 绕着哪根轴；slip 0..1 正在滑脱 */
  w.hook = (target, { r = 0.3, turns = 1.4, slack = 0.7, slip = 0, axis = [0, 1, 0], t = 0 } = {}) => setPath((L, W) => { const g = target.isVector3 ? target.clone() : V(...target), a0 = W(0, w.J.hips[1] - 0.75, -0.25), ax = V(...axis).normalize(), dl = g.clone().sub(a0), len = dl.length(), sd = V().crossVectors(dl, UPV); if (sd.lengthSq() < 1e-6) sd.set(1, 0, 0); sd.normalize(); const a = [a0]; for (const k of [0.25, 0.5, 0.75]) a.push(a0.clone().addScaledVector(dl, k).addScaledVector(sd, Math.sin(k * TAU + t * 0.6) * slack * len * 0.16).add(V(0, -Math.sin(k * Math.PI) * slack * 0.35, 0))); const e1 = V().copy(dl).addScaledVector(ax, -dl.dot(ax)); if (e1.lengthSq() < 1e-6) e1.set(1, 0, 0); e1.normalize().negate(); const e2 = V().crossVectors(ax, e1), n = Math.max(3, Math.round(turns * 7 * (1 - 0.7 * slip))); for (let i = 0; i <= n; i++) { const an = (i / 7) * TAU, q = r * (1 + slip * 0.9); a.push(g.clone().addScaledVector(e1, Math.cos(an) * q).addScaledVector(e2, Math.sin(an) * q).addScaledVector(ax, (i / n - 0.5) * 0.36 * turns - slip * 0.2)); } return a; }, { wave: 0.35, thick: 0.85 });
  /** 6-2 盘成一团：身子绕着自己缠紧，头低下来，两爪在怀里捧着（水放在 point('scoop')）。k 0 松开 → 1 盘紧 */
  w.huddle = (k = 1, { turns = 2.9 } = {}) => { const e = smooth(k); setPath((L, W, t) => { const a = [], n = Math.round(turns * 9), hy = w.J.hips[1]; for (let i = 0; i <= n; i++) { const q = i / n, an = Math.PI + (i / 9) * TAU, r = lerp(1.9 - 0.7 * q, 0.7 + 0.05 * Math.sin(q * 9), e) * (1 - 0.12 * q), y = lerp(0.25 + 0.2 * q, 0.2 + 0.72 * q + 0.1 * Math.sin(an + 0.6), e); a.push(W(Math.sin(an) * r, y - 0.02 + (hy - 1.02), Math.cos(an) * r * 0.96 + 0.1 * e)); } return a; }, { wave: 0.25 * (1 - e) + 0.06, thick: lerp(1, 0.84, e), legs: e < 0.3 });
    return w.pose({ lean: [12 * e, 0, 0], spine: [24 * e, 0, 0], head: [10 * e, 6 * e, 0] }).arm('LR', { p: [0.26, -0.26, 0.56], space: 'mid', pole: [1, -0.5, -0.2], fingers: [-0.30, 0.42, 0.86], palm: [-0.80, 0.55, -0.10], hand: [14, 10, 16, 14, 18, 16, 22, 18] }, e); };
  const upright = (k = 1) => p0.call(w, { hips: [0, 0.12, 0], lean: [-2, 0, 0], spine: [-1, 0, 0], head: [3, 0, 0], legL: { p: [0, 0.3, 0], air: 1 }, legR: { p: [0, 0.3, 0], air: 1 } }, k);
  /** 端端正正：两爪在肚子前交叠，袖子垂着 */
  w.proper = (k = 1) => { upright(k); return w.arm('R', { p: [0.06, -0.62, 0.52], space: 'mid', pole: [1, -0.35, -0.1], fingers: [-0.9, -0.05, 0.35], palm: [-0.1, -0.35, -0.9], hand: 'relax' }, k).arm('L', { p: [0.04, -0.68, 0.58], space: 'mid', pole: [1, -0.35, -0.1], fingers: [-0.9, 0.0, 0.3], palm: [-0.1, -0.35, -0.9], hand: 'relax' }, k); };
  // 抬手过头时袖口顺着小臂褪到肘弯：每一行改去够它上面几行的位置，布长跟着收短，褶子就堆在肘上，不会一整片翻过来盖住头
  const RU = { L: 0, R: 0 }; for (const s of 'LR') { const C = w.cloths['sleeve' + s], f0 = C.follow, L0 = C.cl.slice(); let was = 0; C.follow = function () {
    f0.call(this); const k = RU[s]; if (k !== was) { was = k; for (let i = 0; i < L0.length; i++) this.cl[i] = L0[i] * lerp(1, 0.5, k); } if (k <= 0) return; const { nu, nv, g } = this, G = (this.gRow ??= new Float32Array(g.length)); G.set(g);
    for (let j = 1; j < nv; j++) { const y = (j / (nv - 1)) * lerp(1, 0.46, k) * (nv - 1), a = Math.min(nv - 2, Math.floor(y)), f = y - a; for (let i = 0; i < nu * 3; i++) g[j * nu * 3 + i] = lerp(G[a * nu * 3 + i], G[(a + 1) * nu * 3 + i], f); } this.k = 1 + 1.5 * k; }; }
  /** 袖口褪到肘弯。side 'L'|'R'；k 0 垂到手背（默认） → 1 堆在肘上，露出整条小臂 */
  w.cuff = (side = 'R', k = 1) => { RU[side] = clamp(k); return w; };
  /** 伸爪按住珠冠。side 'R'|'L'；k 0..1；配合 w.crown() 把冠带回头顶 */
  w.press = (k = 1, side = 'R', o = {}) => w.arm(side, { p: [0.16, 0.7, 0.36], space: 'head', pole: [1, 0.15, 0.1], fingers: [-0.85, 0.12, -0.3], palm: [-0.15, -1, -0.15], hand: 'flat', ...o }, k);
  /** 挥爪：t 秒，左右摆；side */
  w.wave = (t, k = 1, side = 'L') => w.arm(side, { p: [0.52 + 0.08 * Math.sin(t * 7), 0.34, 0.42], pole: [1, -0.6, -0.2], fingers: [0.3 * Math.sin(t * 7), 1, 0.12], palm: [0, 0.05, 1], hand: 'wave' }, k);
  /** 请：左爪摊开往前一让 */
  w.offer = (k = 1, side = 'L') => w.arm(side, { p: [0.28, -0.34, 0.72], pole: [1, -0.5, -0.1], fingers: [0.25, 0.1, 0.95], palm: [-0.2, 0.95, 0.15], hand: 'palm' }, k);
  /** 失重：四肢松开漂着（翻身用 w.flip([俯仰,转,侧滚])）。衣摆胡须全不受重力 */
  w.floaty = (t = 0, k = 1) => { w.weight(1 - k); upright(1); return w.pose({ lean: [6, 0, 5 * Math.sin(t * 0.6)], spine: [5, 4 * Math.sin(t * 0.5), 0], head: [-8, 0, 0] }, k).arm('L', { p: [0.62, -0.12 + 0.06 * Math.sin(t * 0.9), 0.46], pole: [0.6, -0.8, -0.3], fingers: [0.6, 0.25, 0.7], palm: [0.1, -0.8, 0.5], hand: 'claw' }, k).arm('R', { p: [0.6, 0.02 + 0.06 * Math.sin(t * 0.8 + 2), 0.42], pole: [0.6, -0.8, -0.3], fingers: [0.6, 0.35, 0.6], palm: [0.1, -0.8, 0.5], hand: 'claw' }, k); };
  /** 衣摆、胡须的分量：1 陆上，.4 水里（默认），0 失重 */
  const soft = [...Object.values(w.cloths), w.strands.beardS, w.strands.whiskL, w.strands.whiskR], g0 = soft.map((s) => s.d.gravity); w.weight = (k) => { soft.forEach((s, i) => (s.d.gravity = g0[i] * k * 2)); w.wave_ = lerp(1.25, 0.5, clamp(k)); return w; };
  const p0 = w.pose; w.pose = function (p, k = 1) { if (typeof p === 'string') { if (['stand', 'neutral', 'proud', 'sit'].includes(p)) return w.proper(k); const s = w.S.slice(); p0.call(w, p, k); void s; return p0.call(w, { legL: { p: [0, 0.3, 0], air: 1 }, legR: { p: [0, 0.3, 0], air: 1 } }, k); } return p0.call(w, p, k); };
  const r0 = w.reset; w.reset = function () { r0.call(w); RU.L = RU.R = 0; w.weight(0.4); w.crown(); w.trail(); w.proper(); return w.mood('端着'); };
  w.shen = body; w.wave_ = 1; w.reset(); return w;
});
