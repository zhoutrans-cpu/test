// 星座战：仰面看见的半个夜空。金色一只、银色一只，每只都是一副会动的星图骨架（形体见 kit/xingxiu.js），
// 星与星之间极细的线，形体里头是一层薄薄的星尘。变形就是同一把星星重新连线。
import * as THREE from 'three';
import { defineSet } from '../engine/registry.js';
import { makeSky } from '../engine/sky.js';
import { mat, fx, mesh } from '../engine/mat.js';
import { Q } from '../engine/globals.js';
import { V, rng, clamp, lerp, smooth, at, fbm3, wob, TAU, DEG } from '../lib/util.js';
import { FORMS, N } from './kit/xingxiu.js';

/** 天幕：离人 400 米的一张平面，中心在仰角 PITCH 处。形体坐标 [x 右, y 上]（米）都在这张平面上：画面宽约 ±370、高约 ±165 */
export const SKY = { D: 400, PITCH: 18 * DEG, EYE: V(0, 3, 0) };
const FWD = V(0, Math.sin(SKY.PITCH), -Math.cos(SKY.PITCH)), UP = V(0, Math.cos(SKY.PITCH), Math.sin(SKY.PITCH)), RIGHT = V(1, 0, 0), C0 = SKY.EYE.clone().addScaledVector(FWD, SKY.D);
/** 天幕坐标 → 世界坐标 */
export const sky2w = (x, y, z = 0, out = V()) => out.copy(C0).addScaledVector(RIGHT, x).addScaledVector(UP, y).addScaledVector(FWD, -z);
/** 那颗憋着笑的星在天幕上的位置（右上角） */
export const HIDE = [232, 92];
const DUST = 1900, HAZE = 110, NE = 110, h1 = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

// —— 星：一颗星一张朝镜头的小片。aP 位置+角半径（弧度），aC 颜色+亮度。画面再小也不低于约 1.2 像素，不闪
const starMat = (spike = 1) => fx({
  uniforms: { uPx: { value: 0.001 }, uSpk: { value: spike }, uBeamO: { value: V() }, uBeamD: { value: V(0, 1, 0) }, uBeamK: { value: 0 }, uAll: { value: 1 } }, fog: 0,
  vdecl: 'attribute vec4 aP; attribute vec4 aC; uniform float uPx, uBeamK, uAll; uniform vec3 uBeamO, uBeamD; varying vec4 vC;',
  vs: `float ds=distance(cameraPosition,aP.xyz); float an=max(aP.w,uPx*2.6); vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), u1=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
    p=aP.xyz+(rt*position.x+u1*position.y)*an*ds; vC=aC; vC.a*=uAll*min(1.,pow(aP.w/an,1.2)*1.0+.0); 
    if(uBeamK>0.){ vec3 q=normalize(aP.xyz-uBeamO); float c=dot(q,uBeamD); vC.a*=1.+uBeamK*3.*smoothstep(.99955,.99995,c); }`,
  decl: 'varying vec4 vC; uniform float uSpk;',
  fs: `vec2 q=(vUv-.5)*2.; float r=length(q); if(vC.a<0.){ col=vC.rgb*exp(-r*r*4.2)*(1.-smoothstep(.75,1.,r))*-vC.a; } else { float core=exp(-r*r*46.); float gl=exp(-r*5.5)*.10; float sp=(exp(-abs(q.x)*52.)*exp(-abs(q.y)*5.)+exp(-abs(q.y)*52.)*exp(-abs(q.x)*5.))*.34*uSpk; float e=1.-smoothstep(.8,1.,r); col=mix(vC.rgb,vec3(1.),core*.55)*(core+gl+sp)*e*vC.a; } a=1.;`,
});
const starMesh = (n, m, stat = false) => { const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 2); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('normal', q.attributes.normal); g.setAttribute('uv', q.attributes.uv); const P = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), K = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); if (!stat) { P.setUsage(THREE.DynamicDrawUsage); K.setUsage(THREE.DynamicDrawUsage); } g.setAttribute('aP', P); g.setAttribute('aC', K); g.instanceCount = n; const o = mesh(g, m, { cast: false, receive: false, cull: false }); o.userData = { P, K }; return o; };
// —— 线：宽度按像素算，两端避开星，星图里那种一碰就断的细
const lineMat = () => fx({ side: THREE.DoubleSide,
  uniforms: { uPx: { value: 0.001 }, uCol: { value: new THREE.Color(1, 1, 1) } }, fog: 0,
  vdecl: 'attribute vec4 aA; attribute vec4 aB; uniform float uPx; varying vec2 vL;',
  vs: `vec3 a0=aA.xyz, b0=aB.xyz; vec3 d0=b0-a0; float L=max(length(d0),1e-3); d0/=L; float ds=distance(cameraPosition,mix(a0,b0,.5)); float gap=min(ds*.0075,L*.22); vec3 m=mix(a0+d0*gap,b0-d0*gap,uv.x); vec3 vw=normalize(cameraPosition-m); vec3 sd=cross(d0,vw); sd/=max(length(sd),1e-4); float wd=max(uPx*1.0,.0003)*ds; p=m+sd*(uv.y-.5)*2.*wd; vL=vec2(aA.w,aB.w);`,
  decl: 'varying vec2 vL; uniform vec3 uCol;',
  fs: `float e=1.-abs(vUv.y-.5)*2.; float en=pow(abs(vUv.x-.5)*2.,2.); float run=exp(-pow((fract(vUv.x*.5-uTime*.22+vL.y)-.5)*9.,2.)); col=uCol*vL.x*smoothstep(0.,.8,e)*(.55+.45*en+.9*run); a=1.;`,
});
const lineMesh = (m) => { const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1); g.index = q.index; for (const k of ['position', 'normal', 'uv']) g.setAttribute(k, q.attributes[k]); for (const k of ['aA', 'aB']) { const a = new THREE.InstancedBufferAttribute(new Float32Array(NE * 2 * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); } g.instanceCount = 0; return mesh(g, m, { cast: false, receive: false, cull: false }); };

/** 一只星兽：三种形体轮流穿。星的编号在三种形体间按最近距离配好对，变形时谁也不绕远 */
class Beast {
  constructor(root, seq, col, seed) {
    this.seq = seq; this.col = new THREE.Color(...col); this.seed = seed; this.R = rng(seed);
    this.stars = starMesh(N, (this.sm = starMat(1))); this.dust = starMesh(DUST, (this.dm = starMat(0))); this.lines = lineMesh((this.lm = lineMat())); this.lm.userData.u.uCol.value.setRGB(...col); root.add(this.dust, this.lines, this.stars); this.parts = [this.stars, this.dust, this.lines];
    // 配对：以各形体的静态姿势归一化后贪心找最近
    this.tab = {}; let prev = null; const rest = { que: { flap: 0.9, flap2: 1 }, ying: { flap: 0.9, flap2: 1 }, lu: { flap: 0.9, flap2: 1 }, he: { flap: 0.9, flap2: 1 }, yu: {}, she: { coil: 0 } };
    for (const nm of seq) {
      const F = FORMS[nm], P = new Float32Array(N * 3); F.pose(rest[nm], P); const map = new Int16Array(N).fill(-1); // map[星] = 形体里的点号
      if (!prev) for (let i = 0; i < N; i++) map[i] = i; else { const used = new Uint8Array(N), pairs = []; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) pairs.push([(prev[i * 3] - P[j * 3]) ** 2 + (prev[i * 3 + 1] - P[j * 3 + 1]) ** 2, i, j]); pairs.sort((a, b) => a[0] - b[0]); for (const [, i, j] of pairs) if (map[i] < 0 && !used[j]) { map[i] = j; used[j] = 1; } }
      const inv = new Int16Array(N); for (let i = 0; i < N; i++) inv[map[i]] = i; const S = new Float32Array(N * 3); for (let i = 0; i < N; i++) S.set(P.subarray(map[i] * 3, map[i] * 3 + 3), i * 3); prev = S;
      // 星尘：按面积撒在皮膜上，另一部分沿连线散开
      const A = F.tris.map(([a, b, c, w]) => { const u = [0, 1, 2].map((k) => P[b * 3 + k] - P[a * 3 + k]), v = [0, 1, 2].map((k) => P[c * 3 + k] - P[a * 3 + k]); return 0.5 * Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) * w + 2e-4; }), sum = A.reduce((a, b) => a + b, 0), D = new Float32Array(DUST * 6); let q = 0, acc = A[0] / sum;
      for (let i = 0; i < DUST; i++) { let a, b, c, u, v; if (i % 5 < 3) { const x = this.R(); q = 0; acc = A[0] / sum; while (x > acc && q < A.length - 1) acc += A[++q] / sum; [a, b, c] = F.tris[q]; u = this.R(); v = this.R(); if (u + v > 1) { u = 1 - u; v = 1 - v; } } else { const e = F.edges[Math.floor(this.R() * F.edges.length)]; [a, b] = e; c = a; u = this.R(); v = 0; } D.set([a, b, c, u, v, this.R()], i * 6); }
      this.tab[nm] = { F, map, inv, D };
    }
    this.PA = new Float32Array(N * 3); this.PB = new Float32Array(N * 3); this.W = new Float32Array(N * 3); this.M = new THREE.Matrix4(); this.v = V(); this.e = new THREE.Euler();
    // 碎开后各自落到天幕的什么地方
    this.home = Array.from({ length: N }, (_, i) => [(this.R() * 2 - 1) * 400, (this.R() * 2 - 1) * 0.5 * 330 + 28 + i * 0]); if (seed === 1) this.home[0] = [...HIDE];
  }
  show(on) { for (const p of this.parts) p.visible = on; }
  /** 见 set() 里 gold/silver 的参数说明 */
  pose(o, px, t) {
    const { a, b = a, k = 0, act = {}, actB = act, pos = [0, 0], z = 0, rot = [0, 0, 0], s = 200, birth = 1, from = [0, 5, -40], scatter = 0, alpha = 1, light = 1, loose = 0 } = o, TA = this.tab[a], TB = this.tab[b]; if (!TA || !TB) throw new Error('这只星兽没有这个形体：' + a + '/' + b);
    TA.F.pose(act, this.PA); if (k > 0) TB.F.pose(actB, this.PB); const { W, v } = this, sP = this.stars.userData.P.array, sC = this.stars.userData.K.array, [cr, cg, cb] = this.col.toArray();
    this.M.makeRotationFromEuler(this.e.set(rot[1] * DEG, rot[0] * DEG, rot[2] * DEG, 'ZXY')); const f0 = V(...from), kk = clamp(k), put = (x, y, zz, i) => { v.set(x, y, zz).applyMatrix4(this.M).multiplyScalar(s); sky2w(pos[0] + v.x, pos[1] + v.y, z + v.z, v); };
    const br = smooth(birth), sc = clamp(scatter), eAll = 1 - (1 - sc) ** 3;
    for (let i = 0; i < N; i++) {
      const ia = TA.map[i] * 3; let x = this.PA[ia], y = this.PA[ia + 1], zz = this.PA[ia + 2]; const m0 = TA.F.mag[TA.map[i]]; let mag = m0, u = 0;
      if (kk > 0) { const ib = TB.map[i] * 3; u = smooth((kk * 1.5 - h1(i, 3) * 0.5)); const bx = this.PB[ib], by = this.PB[ib + 1], bz = this.PB[ib + 2], arc = Math.sin(u * Math.PI) * 0.42; const dx = bx - x, dy = by - y; x = lerp(x, bx, u) - dy * arc; y = lerp(y, by, u) + dx * arc; zz = lerp(zz, bz, u) + arc * 0.3 * (h1(i, 9) - 0.5); mag = lerp(m0, TB.F.mag[TB.map[i]], u); }
      if (loose > 0) { const an = h1(i, 21) * TAU, d = loose * (0.35 + 0.9 * h1(i, 22)) * 0.17; x += Math.cos(an) * d; y += Math.sin(an) * d - loose * 0.05 * h1(i, 23); zz += loose * 0.2 * (h1(i, 24) - 0.5); } // 松手：每颗星往自己的方向漂开一点
      put(x, y, zz, i);
      if (birth < 1) { const q = smooth(br * 1.6 - h1(i, 5) * 0.6), sw = Math.sin(q * Math.PI) * 26; const hx = f0.x + (h1(i, 11) - 0.5) * 1.1, hy = f0.y + (h1(i, 12) - 0.3) * 1.9; v.set(lerp(hx, v.x, q ** 1.6) + sw * Math.sin(i * 2.4 + q * 5), lerp(hy, v.y, q) + sw * Math.cos(i * 2.4 + q * 5) * 0.6, lerp(f0.z, v.z, q ** 1.3)); }
      if (sc > 0) { const q = 1 - (1 - clamp(sc * 1.25 - h1(i, 6) * 0.25)) ** 4, H = this.home[i], w = sky2w(H[0], H[1]); const pop = Math.sin(Math.min(1, q * 1.4) * Math.PI) * 40, an = h1(i, 7) * TAU; w.x += Math.cos(an) * pop * (1 - q); w.y += Math.sin(an) * pop * (1 - q); v.lerp(w, q); }
      W[i * 3] = v.x; W[i * 3 + 1] = v.y; W[i * 3 + 2] = v.z; const tw = 0.82 + 0.18 * Math.sin(t * (2 + 3 * h1(i, 1)) + i), big = lerp(0.0062 + 0.0165 * mag, FIELD_R, eAll), lum = lerp((0.9 + 2.6 * mag) * tw * light, FIELD_I, eAll) * alpha * smooth(birth * 4);
      sP[i * 4] = v.x; sP[i * 4 + 1] = v.y; sP[i * 4 + 2] = v.z; sP[i * 4 + 3] = big; const wh = smooth(sc * 1.5 - 0.35); sC[i * 4] = lerp(cr, FC[0], wh); sC[i * 4 + 1] = lerp(cg, FC[1], wh); sC[i * 4 + 2] = lerp(cb, FC[2], wh); sC[i * 4 + 3] = lum;
    }
    // 线：旧形体的线先从中间断开，新形体的线再从一头牵出来
    const gA = this.lines.geometry, la = gA.attributes.aA.array, lb = gA.attributes.aB.array; let n = 0; const wire = (T, k0) => { if (k0 <= 0.004) return; T.F.edges.forEach(([i, j, w], q) => { const p = T.inv[i] * 3, r = T.inv[j] * 3, g = clamp(k0 * 1.6 - h1(q, 2) * 0.6); if (g <= 0) return; la[n * 4] = W[p]; la[n * 4 + 1] = W[p + 1]; la[n * 4 + 2] = W[p + 2]; for (let c = 0; c < 3; c++) lb[n * 4 + c] = lerp(W[p + c], W[r + c], smooth(g)); la[n * 4 + 3] = (0.1 + 0.4 * w) * g * alpha * light; lb[n * 4 + 3] = h1(q, 4); n++; }); };
    const ln = smooth((birth - 0.62) / 0.38) * (1 - smooth(sc / 0.09)) * (1 - smooth(loose * 2.4)); wire(TA, ln * (1 - smooth(kk / 0.4))); if (kk > 0) wire(TB, ln * smooth((kk - 0.55) / 0.45)); gA.instanceCount = n; this.lines.visible = n > 0; gA.attributes.aA.needsUpdate = gA.attributes.aB.needsUpdate = true;
    // 尘：跟着各自皮膜的三颗星走
    const dP = this.dust.userData.P.array, dC = this.dust.userData.K.array, da = TA.D, db = TB.D, ia = TA.inv, ib = TB.inv, dk = ln * 0 + smooth((birth - 0.4) / 0.6) * (1 - smooth(sc / 0.5)) * alpha * light; const nD = Math.floor(DUST * (Q.crowd < 0.5 ? 0.6 : 1)); this.dust.geometry.instanceCount = nD; this.dust.visible = dk > 0.004;
    if (dk > 0.004) for (let i = 0; i < nD; i++) {
      const o6 = i * 6, one = (D, inv, out) => { const A = inv[D[o6]] * 3, B = inv[D[o6 + 1]] * 3, C = inv[D[o6 + 2]] * 3, u = D[o6 + 3], w = D[o6 + 4]; for (let c = 0; c < 3; c++) out[c] = W[A + c] + (W[B + c] - W[A + c]) * u + (W[C + c] - W[A + c]) * w; return out; };
      const p = one(da, ia, T3); if (kk > 0) { const u = smooth(kk * 1.4 - h1(i, 8) * 0.4), q = one(db, ib, T4); for (let c = 0; c < 3; c++) p[c] += (q[c] - p[c]) * u; const f = Math.sin(u * Math.PI) * s * 0.06; p[0] += f * (h1(i, 1) - 0.5) * 2; p[1] += f * (h1(i, 2) - 0.5) * 2; }
      const j = s * 0.012 * (1 + eAll * 26 * h1(i, 4)); const g = da[o6 + 5]; dP[i * 4] = p[0] + (h1(i, 13) - 0.5) * j * 2 + wob(t * 0.6, i % 97) * s * 0.004; dP[i * 4 + 1] = p[1] + (h1(i, 14) - 0.5) * j * 2; dP[i * 4 + 2] = p[2]; dC[i * 4] = cr; dC[i * 4 + 1] = cg; dC[i * 4 + 2] = cb;
      if (i < HAZE) { dP[i * 4 + 3] = (0.03 + 0.035 * g) * s / 160; dC[i * 4 + 3] = -0.026 * dk * (1 - smooth(sc * 5)); if (cr > cb) { dC[i * 4 + 1] = 0.84; dC[i * 4 + 2] = 0.46; } } else { dP[i * 4 + 3] = 0.0022 + 0.0034 * g * g; dC[i * 4 + 3] = (0.16 + 0.8 * g ** 4) * dk; }
    }
    for (const m of [this.stars, this.dust]) { m.userData.P.needsUpdate = true; m.userData.K.needsUpdate = true; } for (const m of [this.sm, this.dm, this.lm]) m.userData.u.uPx.value = px;
  }
}
const T3 = [0, 0, 0], T4 = [0, 0, 0];
/** 满天繁星：每一颗都一样大、一样亮、一样白 */
const FIELD_R = 0.0056, FIELD_I = 1.35, FC = [0.80, 0.88, 1.0];

// —— 倒船的剪影：头尾高翘的平底船，断桅斜帆
function shipGeo(seed) {
  const r = rng(seed), pos = [], idx = [], nU = 26, nV = 9; const L = 30, W = 4.6, H = 5; // 船壳：沿长度变化的 U 形截面
  for (let i = 0; i <= nU; i++) { const u = i / nU * 2 - 1, w = W * (1 - Math.abs(u) ** 3.2 * 0.72), sheer = 5.6 * Math.abs(u) ** 3 * (u > 0 ? 1 : 0.8), keel = -H * (1 - Math.abs(u) ** 3 * 0.75) + sheer * 0.5; for (let j = 0; j <= nV; j++) { const v = j / nV * 2 - 1, a = Math.abs(v) ** 2.2; pos.push(u * L / 2, lerp(keel, sheer, a), Math.sign(v) * w * Math.abs(v) ** 0.55); } }
  const Wd = nV + 1; for (let i = 0; i < nU; i++) for (let j = 0; j < nV; j++) { const a = i * Wd + j; idx.push(a, a + 1, a + Wd, a + 1, a + Wd + 1, a + Wd); } const base = pos.length / 3; for (let i = 0; i <= nU; i++) pos.push(pos[i * Wd * 3], pos[i * Wd * 3 + 1] - 0.5, pos[i * Wd * 3 + 2], pos[(i * Wd + nV) * 3], pos[(i * Wd + nV) * 3 + 1] - 0.5, pos[(i * Wd + nV) * 3 + 2]); for (let i = 0; i < nU; i++) { const a = base + i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const box = (x, y, z, sx, sy, sz, rz = 0) => { const b = new THREE.BoxGeometry(sx, sy, sz).rotateZ(rz).translate(x, y, z), p = b.attributes.position.array, o = pos.length / 3; for (let i = 0; i < p.length; i++) pos.push(p[i]); for (const q of b.index.array) idx.push(q + o); };
  box(-9.5, 3.4, 0, 6, 3.6, 5.4); box(-9.8, 5.5, 0, 7.4, 0.35, 6.6); box(-10.2, 6.4, 0, 4.2, 1.6, 3.8); box(-10.2, 7.35, 0, 5.4, 0.3, 4.8);
  // 硬帆：一格一格的竹骨，偏在桅的一侧，后缘是弧线；有几格被扯掉了
  for (const [x, h, w0] of [[1.5, 19, 7.4], [9.2, 12, 4.8]]) { const brk = r() < 0.45 && h < 15; box(x, h * (brk ? 0.22 : 0.5), 0, 0.36, h * (brk ? 0.44 : 1), 0.36); if (brk) { box(x + 1.6, h * 0.36, 0, 4.4, 0.3, 0.3, -0.7); continue; } const np = 7, y0 = 3.2, ph = (h - y0 - 1.6) / np;
    for (let i = 0; i <= np; i++) { const u = i / np, w = w0 * (0.86 + 0.3 * Math.sin(u * 2.4) - 0.42 * u * u), y = y0 + i * ph, tl = 0.05 + u * 0.2, cx = x - w * 0.22 + w * 0.5 - w * 0.28; box(cx, y, 0.3, w, 0.15, 0.12, tl); if (i < np && r() > 0.16) box(cx, y + ph * 0.5, 0.3, w * 0.98, ph * 1.02, 0.05, tl); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); const f = g.toNonIndexed(); f.computeVertexNormals(); return f;
}

defineSet('xingzuo', function* (stage) {
  const T0 = performance.now(), root = new THREE.Group(), R = rng(42);
  const sky = makeSky(stage, { top: 0x01030b, mid: 0x163a72, bot: 0x050a18, midH: 0.13, gain: 0.5, stars: 0, seed: 17, nebK: 0.3, nebula: { c1: 0x16356e, c2: 0x1a3a6e, c3: 0x5f8fd0, c4: 0x2a4a86, base: 0x01030a, band: [-0.55, 1, 0.55], width: 0.36, amount: 0.62, dust: 0.9, scale: 1.7, fill: 0.1, rim: 0.5, coreGlow: 0.05, cores: [[-0.5, 0.75, -0.7, 0.55, 0.7], [0.9, 0.2, -0.6, 0.5, 0.6]] } }); root.add(sky.root);
  yield;
  // 繁星：最佳候选法撒点，疏密均匀但不成格子
  const nF = 9000, fm = starMat(0.55), field = starMesh(nF, fm, true), fp = field.userData.P.array, fc = field.userData.K.array, cell = 5, grid = new Map(), key = (x, y) => Math.floor(x / cell) + '|' + Math.floor(y / cell), v = V();
  for (let i = 0, tries = 0; i < nF && tries < nF * 30; tries++) { const x = (R() * 2 - 1) * 640, y = -190 + R() * 560, gx = Math.floor(x / cell), gy = Math.floor(y / cell); if ((x - HIDE[0]) ** 2 + (y - HIDE[1]) ** 2 < 150) continue; let ok = true; for (let a = -1; a <= 1 && ok; a++) for (let b = -1; b <= 1 && ok; b++) for (const q of grid.get((gx + a) + '|' + (gy + b)) || []) if ((q[0] - x) ** 2 + (q[1] - y) ** 2 < 7) { ok = false; break; } if (!ok || fbm3(x * 0.011 + 3, y * 0.013 + x * 0.004, 5, 3) + 0.10 * Math.exp(-(((y - 40 - x * 0.35) / 90) ** 2)) + R() * 0.42 < 0.60) continue; const kk = key(x, y); (grid.get(kk) || grid.set(kk, []).get(kk)).push([x, y]); sky2w(x, y, -30, v); fp.set([v.x, v.y, v.z, FIELD_R], i * 4); fc.set([...FC, FIELD_I], i * 4); i++; }
  root.add(field);
  // 竖屏的窗往上看得更远：原来那片星只铺到 370 米，再往上接一片，疏密照旧。用到才撒
  let high = null; const more = () => {
    const n = 5200, o = starMesh(n, fm, true), P = o.userData.P.array, C = o.userData.K.array, r = rng(77); let i = 0;
    for (let tries = 0; i < n && tries < n * 30; tries++) { const x = (r() * 2 - 1) * 640, y = 366 + r() * 330, gx = Math.floor(x / cell), gy = Math.floor(y / cell); let ok = true; for (let a = -1; a <= 1 && ok; a++) for (let b = -1; b <= 1 && ok; b++) for (const q of grid.get((gx + a) + '|' + (gy + b)) || []) if ((q[0] - x) ** 2 + (q[1] - y) ** 2 < 7) { ok = false; break; } if (!ok || fbm3(x * 0.011 + 3, y * 0.013 + x * 0.004, 5, 3) + r() * 0.42 < 0.60) continue; const kk = key(x, y); (grid.get(kk) || grid.set(kk, []).get(kk)).push([x, y]); sky2w(x, y, -30, v); P.set([v.x, v.y, v.z, FIELD_R], i * 4); C.set([...FC, FIELD_I], i * 4); i++; }
    o.geometry.instanceCount = i; root.add(o); return o;
  };
  const gold = new Beast(root, ['que', 'yu', 'she'], [1.0, 0.74, 0.3], 1), silver = new Beast(root, ['ying', 'lu', 'he'], [0.62, 0.8, 1.0], 2);
  yield;
  // 那颗星单独一份
  const hm = starMat(1), hide = starMesh(1, hm); root.add(hide);
  yield;
  // 天眼的光：从眉心出去的一道极细的锥
  const bm = fx({ fog: 0, side: THREE.DoubleSide, uniforms: { uO: { value: V() }, uD: { value: V() }, uL: { value: 420 }, uW: { value: 0.017 }, uCol: { value: new THREE.Color(0.66, 0.82, 1.0) } }, vdecl: 'uniform vec3 uO,uD; uniform float uL,uW; varying vec2 vB;',
    vs: 'float d0=pow(uv.y,2.2)*uL; vec3 m=uO+uD*d0; vec3 sd=cross(uD,normalize(cameraPosition-m)); sd/=max(length(sd),1e-4); float hw=.018+d0*uW; vB=vec2((uv.x-.5)*2.*hw,hw); p=m+sd*vB.x;', decl: 'uniform vec3 uCol; uniform float uL; varying vec2 vB;', /* 越来越宽的梯形直接插值 uv 会折成锯齿：横向改用“离轴多远 ÷ 半宽” */
    fs: 'float x=abs(vB.x)/max(vB.y,1e-5); float d0=pow(vUv.y,2.2)*uL; float n=.75+.25*vnoise2(vec2(d0*.05-uTime*.6,x*2.)); col=uCol*(exp(-x*x*34.)*1.25+exp(-x*x*3.)*.2)*(1.-smoothstep(.85,1.,x))*n*(.16+1.5*exp(-d0*.045))*(1.-smoothstep(.9,1.,vUv.y)); a=1.;' });
  const beam = mesh(new THREE.PlaneGeometry(1, 1, 1, 40), bm, { cast: false, receive: false, cull: false, order: 5 }); root.add(beam);
  yield;
  // 前景：一排被推倒的天舟，只剩剪影。船头一粒将灭未灭的冷灯
  const sm = mat({ color: 0x05070d, roughness: 0.9, rim: 1, envMapIntensity: 0.15, side: THREE.DoubleSide, surf: 's.col*=.6+.7*vnoise(p*vec3(.6,3.,1.2)); s.rim=.12;' }), geos = [shipGeo(3), shipGeo(8)], lamps = [], boats = []; const list = [];
  const S = [[-150, -9, -190, 0.35, 30, 10, 1.15], [-108, -8, -165, 2.7, -24, -8, 0.9], [-70, -9.5, -205, 0.2, -34, 16, 1.05], [-40, -8.5, -190, 3.4, 21, -12, 0.8], [47, -9, -185, -0.25, 26, -14, 0.95], [84, -9, -200, 3.0, -28, 12, 1.1], [118, -8, -160, 0.4, 33, 8, 0.85], [160, -9.5, -195, 2.8, -22, -10, 1.2], [-205, -10, -230, 2.6, -28, 10, 1.2], [212, -10, -235, 0.3, 25, 9, 1.2], [-16, -12, -300, 0.5, 26, 9, 0.9], [22, -12, -310, 2.9, -30, 8, 0.9]];
  S.forEach(([x, y, z, yaw, roll, pitch, s], i) => { const m = new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(roll * DEG, yaw, pitch * DEG, 'YXZ')), V(s, s, s)); (list[i % 2] ??= []).push(m); lamps.push(V(15.6, 6.2, 0).applyMatrix4(m)); });
  list.forEach((M, i) => { const o = mesh(geos[i], sm, { count: M.length, cast: false, receive: false }); M.forEach((m, j) => o.setMatrixAt(j, m)); root.add(o); boats.push(o); });
  const lm = starMat(0.3), lampM = starMesh(lamps.length, lm, true); lamps.forEach((p, i) => { lampM.userData.P.array.set([p.x, p.y, p.z, 0.009], i * 4); lampM.userData.K.array.set([0.72, 0.85, 1, 0.9], i * 4); }); root.add(lampM);
  yield;
  // 站人的那截船底：离镜头 24 米
  const hull = mesh(geos[0], sm, { cast: false, receive: true, pos: [0.5, -0.76, -18], rot: [Math.PI, 0.05, 0.02], scale: [0.95, 0.5, 0.5] }); root.add(hull);
  console.log(`# 构建 星座战 ${(performance.now() - T0).toFixed(0)} ms`);
  let o = {}; const anchors = { stand: V(0, 1.72, -18), HIDE, SKY };
  return {
    root, anchors, hull,
    cams: { '5-5': { p: SKY.EYE.toArray(), l: sky2w(0, 0).toArray(), fov: 45 }, '5-6': { a: { p: SKY.EYE.toArray(), l: sky2w(0, 0).toArray(), fov: 45 }, b: { p: SKY.EYE.toArray(), l: sky2w(HIDE[0] - 9, HIDE[1] - 5).toArray(), fov: 9 } } },
    look: { key: { dir: [0.35, 0.5, -1], col: 0x8fb4ff, int: 1.6 }, fill: { dir: [-0.6, 0.2, 0.6], col: 0x2a4a80, int: 0.16 }, hemi: { sky: 0x2a4a86, gnd: 0x05070d, int: 0.28 }, env: { id: 'studio', k: 0.05 }, fog: { col: 0x0a1a38, sun: [0, 0, 0], dens: 0.0022, hk: 0, hy: 0, max: 0.82 }, rim: { col: 0x7fa8e8, int: 1.3, dir: [0, 0.55, -1], p: 3.2 }, bg: 0x01030a, post: { exposure: 1.05, bloom: 0.62, bloomThr: 0.85, bloomWide: 0.5, vig: 0.42, grain: 0.03, ca: 0.12, sat: 1.05, mblur: 0.3 } },
    reset() { o = {}; },
    /**
     * field 0..1 繁星亮度（1 = 满天一样亮）；ships 0..1 倒船船灯；boats 要不要那一排倒船的剪影（默认要；5-5 开头镜头很长，它们会顶到人背后，先收起来）；hull 是否要脚下那截船底；
     * gold / silver: null 不出现，或 { a,b 形体名, k 变形 0..1, act,actB 动态, pos:[x,y] 天幕米, z, rot:[转,俯,滚]度, s 身长米, birth 0..1 从 from(世界坐标) 飞上天连成形, scatter 0..1 碎开混进繁星, alpha, light }
     * loose 0..1 变形之前先松开：星往四面漂一点、线断开；
     * hide: 0..1 那颗星在不在；tremble 0..1 憋不住的程度（自带乱抖）；shiver: { x, y 天幕米, k 发热 0..1.5, s 大小倍数 } 由导演自己指挥它怎么抖，写了就不用 tremble；beam: { from 世界坐标, to:[x,y] 天幕坐标, k }
     */
    set(q) { Object.assign(o, q); },
    commit(t) {
      const { field: f = 1, ships = 1, boats: bo = true, hull: hu = true, gold: g, silver: s, hide: hd = 0, tremble = 0, beam: b, shiver } = o, px = (2 * Math.tan(stage.fov * DEG / 2)) / Math.max(200, stage.post.h / stage.post.hh);
      if (stage.win && !high) high = more(); if (high) high.visible = !!stage.win && f > 0.001; fm.userData.u.uAll.value = f; field.visible = f > 0.001; for (const m of [fm, hm, lm]) m.userData.u.uPx.value = px; hull.visible = hu; lampM.visible = bo && ships > 0; for (const b of boats) b.visible = bo; lm.userData.u.uAll.value = ships * (0.8 + 0.2 * wob(t * 3, 1));
      gold.show(!!g); silver.show(!!s); if (g) gold.pose(g, px, t); if (s) silver.pose(s, px, t);
      hide.visible = hd > 0; if (hd > 0) { const T = shiver ? shiver.k || 0 : tremble, e = shiver ? 0 : Math.sin(t * 57) * 0.6 + Math.sin(t * 91 + 1) * 0.4, e2 = shiver ? 0 : Math.sin(t * 73 + 2), w = shiver ? sky2w(HIDE[0] + shiver.x, HIDE[1] + shiver.y, -30, v) : sky2w(HIDE[0] + e * T * 1.25, HIDE[1] + e2 * T * 0.9, -30, v); hide.userData.P.array.set([w.x, w.y, w.z, FIELD_R * (shiver?.s || 1) * (1 + T * (0.35 + 0.3 * e))]); hide.userData.K.array.set([lerp(FC[0], 1, T), lerp(FC[1], 0.84, T), lerp(FC[2], 0.5, T), FIELD_I * hd * (1 + T * (1.1 + 0.6 * e2))]); hide.userData.P.needsUpdate = hide.userData.K.needsUpdate = true; }
      const bk = b?.k || 0; beam.visible = bk > 0.002; bm.uniforms.uK.value = bk; for (const m of [fm, hm]) m.userData.u.uBeamK.value = bk; if (bk > 0) { const O = b.from.isVector3 ? b.from : V(...b.from), D = sky2w(b.to[0], b.to[1], -30, v).sub(O).normalize(); bm.uniforms.uO.value.copy(O); bm.uniforms.uD.value.copy(D); for (const m of [fm, hm]) { m.userData.u.uBeamO.value.copy(O); m.userData.u.uBeamD.value.copy(D); } }
    },
  };
});

/**
 * 5-5 的整套武戏。t 镜头内秒数，返回 { gold, silver, field, roll }，直接交给 set()。
 * T 是节拍（秒）：[化星, 第一变, 第二变, 碎开]，默认 [0.5, 3, 5, 7]
 */
export function duel(t, { T = [0.5, 3, 5, 7], fromG = [-2.1, 2.5, -18], fromS = [2.1, 2.7, -18] } = {}) {
  const [t0, t1, t2, t3] = T, birth = (t - t0) / 1.25, m1 = at(t, t1 - 0.42, t1 + 0.42, 'lin'), m2 = at(t, t2 - 0.42, t2 + 0.42, 'lin'), sc = (t - t3) / 1.6, ph = t < t2 ? 0 : 1;
  const G = V(), Sv = V(), key3 = (keys) => { let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; const [a, p] = keys[i], [b, q] = keys[i + 1], [c0, c1] = [keys[Math.max(0, i - 1)], keys[Math.min(keys.length - 1, i + 2)]], u = clamp((t - a) / (b - a)), h = b - a; return p.map((x, n) => { const m0 = i ? (q[n] - c0[1][n]) / (b - c0[0]) * h : 0, m1b = i < keys.length - 2 ? (c1[1][n] - x) / (c1[0] - a) * h : 0, u2 = u * u, u3 = u2 * u; return x * (2 * u3 - 3 * u2 + 1) + m0 * (u3 - 2 * u2 + u) + q[n] * (3 * u2 - 2 * u3) + m1b * (u3 - u2); }); };
  void G; void Sv;
  // 金：x, y, 转, 俯, 滚, 大小
  const g = key3([[0, [-170, 20, 22, 12, 6, 150]], [1.6, [-150, -6, 24, 12, 10, 165]], [2.35, [-96, -30, 26, 14, -4, 165]], [3.0, [-110, -58, 24, 8, -26, 180]], [3.8, [-112, -62, 18, 4, 4, 205]], [4.35, [-176, -40, -12, 4, 30, 205]], [5.0, [-170, -30, 0, 6, 4, 175]], [5.8, [-140, -36, 0, 8, 0, 165]], [6.45, [-128, -38, 0, 8, -4, 165]], [7.0, [-122, -42, 0, 8, -6, 166]], [9, [-122, -42, 0, 8, -6, 166]]]);
  // 银
  const s = key3([[0, [200, 40, -150, -8, 6, 130]], [1.6, [186, 20, -156, -10, 16, 145]], [2.45, [86, 12, -150, -6, 34, 160]], [3.0, [112, 0, -164, 0, 22, 150]], [3.7, [122, -6, -167, 0, 8, 148]], [4.28, [70, -22, -167, 0, 34, 158]], [5.0, [128, -30, -167, 0, 10, 145]], [5.8, [150, -36, -168, 0, 0, 142]], [6.62, [116, -38, -168, 0, 10, 146]], [7.0, [104, -38, -168, 0, 18, 150]], [7.5, [120, -34, -168, 0, 6, 146]], [9, [132, -30, -168, 0, 0, 145]]]);
  const beat = (f, p = 0) => Math.sin(t * TAU * f + p);
  const que = { flap: 0.42 + 0.95 * beat(2.4), flap2: 0.42 + 1.15 * beat(2.4, -0.9), fold: 0.12 + 0.3 * Math.max(0, -Math.cos(t * TAU * 2.4)), spread: 0.4 + 0.4 * at(t, 2, 2.6), gape: 0.1 + 0.5 * at(t, 2.1, 2.5), tailA: 0.12 * beat(2.4, 1), legs: 0.1 };
  const st1 = at(t, 1.6, 2.4), ying = { flap: lerp(0.35 + 0.42 * beat(0.9), 1.05, st1), flap2: lerp(0.35 + 0.55 * beat(0.9, -0.8), 1.3, st1), legs: at(t, 1.9, 2.45), spread: lerp(0.4, 1, st1), gape: at(t, 1.9, 2.4), fold: 0.28 * Math.sin(at(t, 1.5, 2.3, 'lin') * Math.PI) };
  const yu = { swim: t * 9, amp: 0.085 + 0.07 * at(t, 3.9, 4.2) * (1 - at(t, 4.6, 5)), bend: -0.35 * beat(0.6) + 0.95 * at(t, 3.95, 4.3) * (1 - at(t, 4.5, 4.9)), fin: 0.6 + 0.3 * beat(0.8), gape: 0.3 + 0.3 * beat(1.1) };
  const pk = at(t, 3.95, 4.3, 'in') * (1 - at(t, 4.4, 4.9)), lu = { flap: 0.62 + 0.34 * beat(0.95), flap2: 0.62 + 0.45 * beat(0.95, -0.8), reach: pk, gape: 0.25 * pk, crest: 0.4 * beat(0.7), neck: [lerp(0.95, 0.35, pk), lerp(1.35, 0.4, pk)], legs: 0.0 };
  const sk = at(t, 6.05, 6.4, 'in') * (1 - at(t, 6.5, 6.9)), she = { slide: t * 4.2, coil: 0.16 + 0.12 * beat(0.4), rise: 0.75 + 0.15 * beat(0.7) - 0.3 * sk, strike: sk * 0.8, gape: 0.25 + 0.75 * at(t, 5.8, 6.3), tongue: 0.5 + 0.5 * beat(1.6), nod: 0.1 * beat(0.9) };
  const p2 = at(t, 6.62, 7.0, 'in') * (1 - at(t, 7.15, 7.8)), dg = at(t, 6.1, 6.4) * (1 - at(t, 6.6, 6.9)), he = { flap: 0.66 + 0.32 * beat(0.8), flap2: 0.7 + 0.42 * beat(0.8, -0.9), stand: 0.72, neck: [lerp(lerp(1.05, 1.5, dg), 0.1, p2), lerp(0.75, 0.1, p2)], reach: p2, headA: lerp(-0.4, -0.55, p2), gape: 0.2 * p2, lift: 0.1 * beat(0.5), spread: 0.6 };
  const mk = (k, A, B, a, b) => (ph ? { a: A[1], b: A[2], k: m2, act: a[1], actB: a[2] } : { a: A[0], b: A[1], k: m1, act: a[0], actB: a[1] });
  const G2 = mk(0, ['que', 'yu', 'she'], 0, [que, yu, she]), S2 = mk(0, ['ying', 'lu', 'he'], 0, [ying, lu, he]);
  return { gold: { ...G2, pos: [g[0], g[1]], rot: [g[2], g[3], g[4]], s: g[5], birth, from: fromG, scatter: sc, light: 1 }, silver: { ...S2, pos: [s[0], s[1]], rot: [s[2], s[3], s[4]], s: s[5], birth: birth - 0.1, from: fromS, light: 0.92, alpha: 1 - at(t, t3 + 0.7, t3 + 1.6) }, field: lerp(0.10, 0.9, at(t, t3 - 0.1, t3 + 1.3)), roll: DEG * (2.2 * at(t, t1 - 0.4, t1 + 0.6) - 4 * at(t, t2 - 0.4, t2 + 0.6) + 1.8 * at(t, t3, t3 + 1)) };
}
