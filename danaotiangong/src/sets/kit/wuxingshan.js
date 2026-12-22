// 五行山：全片同一座（7-7 刚化成山、8-1 五百年、8-4 开花，0-1 的石缝也照它）。
// 第一眼是五座山峰拢着中间一盏灯，像一朵将开的莲花；再看一眼，才认出是那只手。
// 做法：骨架、姿势、掌中灯都借巨掌（src/cast/foshou.js），皮换成真正的山——每根手指是一座青绿峰，刚性跟着指骨走，手掌是一束倒垂的莲托。
import * as THREE from 'three';
import { defineActor, defineFx } from '../../engine/registry.js';
import { mat, fx } from '../../engine/mat.js';
import { Foshou, HAND_POSES, LAMP_GLSL, HUA_GLSL } from '../../cast/foshou.js';
import { V, clamp, lerp, rng, smooth } from '../../lib/util.js';
import { fengGeo, luanGeo, DECL, SURF } from './qinglv.js';
import { merge, M4, bakeCurv, bakeAO, INK } from './nature/core.js';
import * as N from './nature.js';

const FIN = ['thumb', 'index', 'mid', 'ring', 'pinky'], K = 100, Cc = (x) => ({ value: new THREE.Color(x) });
/** 在花果山天上的位置：7-7、8-1、8-4 三镜都用它，山才是同一座山 */
export const WX = { at: [30, 104, -215], S: 150, A: -12 };

/** 花苞：在巨掌的 peaks 上，指尖再往里收一点 */
const BUD = { thumb: [56, 16, 30], index: [72, 19, 27], mid: [73, 18, 26], ring: [73, 19, 27], pinky: [73, 20, 28] };
/** 掌 → 山的五段手势：托着 → 指根先弯 → 五指拢成一团（护着蜡烛） → 指根散成一圈 → 花苞。k 是手势走到哪 */
const HP = HAND_POSES, bud = () => { const a = [...HP.peaks]; ['thumb', 'index', 'mid', 'ring', 'pinky'].forEach((f, i) => BUD[f].forEach((v, j) => { a[i * 3 + j] = v; })); return a; };
const OPEN = [16, 14, 22, 26, 20, 12, 28, 21, 12, 30, 22, 13, 33, 24, 14, 1, 3, 0, -4, -9, 18, 10, 0, 0, 0], NIGHT = [40, 16, 28, 62, 22, 22, 63, 22, 22, 65, 23, 22, 68, 25, 24, 5, 9, 1, -8, -20, 14, 12, 0, 0, 0];
/** 岩层长出来时的顶点位置：先缩在手指的皮底下（aHug.xyz），前沿到了才鼓成山；aHug.w 是前沿到达的次序，aHw 是缩着时的蒙皮权重（山比手指长，同一个顶点那时挂在低一节上） */
const GROW = { vdecl: `attribute vec4 aHug; attribute vec2 aHw; vec4 gSW;
#ifdef USE_SKINNING
vec4 sw0(){ return skinWeight; }
#define skinWeight gSW
#else
vec4 sw0(){ return vec4(1.,0.,0.,0.); }
#endif
varying float vGr; ${HUA_GLSL}`, vert: 'gSW=sw0(); vGr=1.; if(uHua<.9999){ float g=huaF(aHug.w+.35,position); g=g*g*(3.-2.*g); vGr=g; /* 先变粗、后长高：尖先窜出来就成了爪子 */ p=aHug.xyz+(p-aHug.xyz)*vec3(g,g*g*g,g); gSW=mix(vec4(1.-aHw.x,aHw.x*(1.-aHw.y),aHw.x*aHw.y,0.),gSW,g); }' };
/** 山石：与花果山同一套青绿皴法，底色压成青黛；uWx = [青苔 0..1, 雪 0..1, 余温 0..1, 秋 0..1] */
const wxMat = (sk, wx) => mat({ color: 0xffffff, roughness: 0.9, envMapIntensity: 0.5, bake: true, rim: 1,
  uniforms: { uQing: Cc(0x265a86), uLv: Cc(0x2a6a56), uZhe: Cc(0x4e4238), uMo: Cc(0x0b0d13), uJin: Cc(0xc99a4a), uQk: { value: new THREE.Vector4(17, 0.8, 0.8, 1.35) }, uWx: wx, uJian: sk.uJian, ...sk }, ...GROW,
  decl: DECL + `uniform vec4 uWx; varying float vGr; uniform float uHua,uJian; ${LAMP_GLSL}`,
  surf: SURF.replace('crk=pow(1.-abs(sn*2.-1.),12.)*l1', 'crk=pow(1.-abs(sn*2.-1.),4.)*.30*l1').replace('cun*.62', 'cun*.95').replace('k=bk.z+', 'k=bk.z+uWx.x*.20+').replace('*uQk.z; vec3 gr', '*uQk.z*uWx.x; vec3 gr').replace('lod(uQk.x*12.)*uQk.z', 'lod(uQk.x*12.)*uQk.z*uWx.x').replace('qing=mix(', 'qing=mix(vec3(.10,.115,.135),vec3(1.),.35+.65*uWx.x)*mix(').replace('lv=uLv*', 'lv=mix(vec3(.62,.50,.62),vec3(1.),uWx.x)*uLv*') + `
  { float mo=smoothstep(.35,.75,vnoise(q*1.1+60.)*.6+m*.5+up*.25)*uWx.x; s.col=mix(s.col,mix(vec3(.030,.075,.035),vec3(.11,.19,.055),g3)*mix(vec3(1.),vec3(1.7,.75,.45),uWx.w),mo*.6*(1.-ed)); }
  { float sn2=uWx.y*smoothstep(.12,.5,up+(m-.5)*.7+uWx.y*.18); s.col=mix(s.col,vec3(.62,.70,.80),sn2); s.metal*=1.-sn2; s.rough=mix(s.rough,.8,sn2); }
  if(uWx.z>0.){ float h1=1.-abs(vnoise(qs*2.1+41.)*2.-1.), zone=smoothstep(.56,.80,vnoise(q*.7+9.)+(.35-bk.z)*.22); s.emit+=vec3(1.,.215,.050)*uWx.z*(pow(h1,5.)*.16+.05)*smoothstep(.62,.30,bk.y)*zone*(.75+.25*sin(uTime*.9+vnoise(q*.6)*9.)); } /* 余温：只在少数几处石坳深处，一团暗暗的红，没有描线 */
  { float jn=1.-abs(vnoise(vec3(qr.x*1.5,qr.y*.16,qr.z*1.5)+(m-.5)*.30+71.)*2.-1.), wt=smoothstep(.955-fz*.2,1.,jn)*smoothstep(.55,.72,vnoise(q*vec3(.6,.25,.6)+13.))*(1.-smoothstep(.80,.95,bk.z))*uJian; s.rough=mix(s.rough,.12,wt); s.col=mix(s.col,vec3(.26,.35,.40),wt*.6); s.g*=1.-.7*wt; s.emit+=vec3(.14,.21,.26)*wt*(.05+.35*vnoise(vec3(qr.x*9.,qr.y*3.+uTime*1.2,qr.z*9.))); } /* 掌纹变成的山涧：几线细水 */
  s.col*=mix(.55,1.,vGr);
  { vec3 tr, li=lampLit(wp,n,tr); if(uv.y<-.5){ float up2=smoothstep(.15,.55,dot(n,normalize(uLampP.xyz-wp))); li*=up2; tr*=0.; } s.emit+=li*(s.col*2.4+.012)+tr*s.col*vec3(.5,.2,.1); }` });

class Wuxing extends Foshou {
  constructor(stage) {
    super(stage); this.sk.uJian = { value: 0 }; this.parts.rock.visible = false; this.root.traverse((o) => { if (this.pines.includes(o)) o.visible = false; });
    this.wx = { value: new THREE.Vector4(1, 0, 0, 0) }; this.sk.uPeak.value = 0; const by = this.by, idx = (n) => this.bones.indexOf(by[n]), G = [], rest = (n) => by[n].getWorldPosition(V());
    Object.assign(this, { by, idx, G, rest });
  }
  /** 长山：一根手指一段，后台准备时可以歇 */
  *build() {
    const { by, idx, G, rest } = this;
    // 静止姿态下把每根手指长成一座峰。this.root 此刻在单位矩阵上
    this.P.fill(0); this.pos.set(0, 0, 0); this.q.identity(); this.sc = 1; this.wp = null; this.busy = true; this.solve(); this.restInv = this.bones.map((b) => b.matrixWorld.clone().invert());
    const SPEC = [[0.64, 0.116, 3], [0.76, 0.116, 11], [0.92, 0.126, 7], [0.80, 0.118, 19], [0.66, 0.110, 23]]; // [峰高, 山脚半径, 种子]，以手长为 1
    for (let i = 0; i < FIN.length; i++) {
      yield; const f = FIN[i];
      const J = [rest(f + 0), rest(f + 1), rest(f + 2), rest(f + 'Tip')], [H, R, sd] = SPEC[i], ax = J[3].clone().sub(J[0]).normalize(), nz = V(0, 0, 1).addScaledVector(ax, -ax.z).normalize(), sx = V().crossVectors(ax, nz), L = [J[0].distanceTo(J[1]), J[1].distanceTo(J[2])], id = [idx(f + 0), idx(f + 1), idx(f + 2)];
      const parts = [{ geo: fengGeo({ H: H * K, R: R * K, seed: sd, cols: 72, rows: 84, facets: 6, sharp: 0.92, ledge: 0.7, tone: 0.4 + 0.08 * i, foot: 0.30, rough: 0.92, lean: [0, 0] }) }], r = rng(sd * 5 + 1);
      for (let q = 0; q < 6; q++) { const a = q / 6 * 6.283 + r() * 0.7, d = R * K * (0.72 + 0.35 * r()), h = H * K * (0.20 + 0.34 * r()), w = R * K * (0.30 + 0.20 * r()); parts.push({ geo: fengGeo({ H: h, R: w, seed: sd * 9 + q, cols: 26, rows: 28, facets: 5, tone: r(), k: [0, 0.85], lean: [Math.cos(a) * w * 0.2, Math.sin(a) * w * 0.2] }), m: M4([Math.cos(a) * d, -1, Math.sin(a) * d]) }); }
      for (let q = 0; q < (i ? 2 : 5); q++) { const a = q * 1.4 + i, d = q ? R * K * 0.55 : 0, w = R * K * (q ? 0.55 : 1.0); parts.push({ geo: flip(fengGeo({ H: H * K * (q ? 0.18 : 0.34) * (i ? 0.7 : 1), R: w, seed: sd * 3 + q, cols: 26, rows: 20, facets: 6, foot: 0.12, tone: 0.3 })), m: M4([Math.cos(a) * d, 1.5, Math.sin(a) * d]) }); } // 峰脚底下也垂一束石根，不露平切面
      const g = merge(parts), P = g.attributes.position, S = new Uint16Array(P.count * 4), W = new Float32Array(P.count * 4), p = V(), HG = new Float32Array(P.count * 4), HW = new Float32Array(P.count * 2), Lf = J[0].distanceTo(J[3]), rf = this.meta.radius[f];
      for (let j = 0; j < P.count; j++) { // 沿指骨折线摆放，蒙皮只在关节附近一小段里过渡
        const h = P.getY(j) / K - 0.05, x = P.getX(j) / K, z = P.getZ(j) / K, w1 = smooth((h - L[0] + 0.07) / 0.14), w2 = smooth((h - L[0] - L[1] + 0.06) / 0.12); p.copy(J[0]).addScaledVector(ax, h).addScaledVector(sx, x).addScaledVector(nz, z); P.setXYZ(j, p.x, p.y, p.z);
        S.set([id[0], id[1], id[2], 0], j * 4); W.set([1 - w1, w1 * (1 - w2), w1 * w2, 0], j * 4);
        const u = clamp((h + 0.05) / H), h2 = lerp(-0.03, Lf * 0.91, u), q = clamp(h2 / Lf), a = V(), rr = Math.hypot(x, z) + 1e-6, r2 = Math.min(rr, rf * (0.80 - 0.34 * q * q) * lerp(0.30, 1, clamp(u * 7))) / rr; // 缩着：沿真的指骨折线（静止时手指本来就有点弯），半径收在皮底下
        if (h2 <= L[0]) a.copy(J[0]).addScaledVector(V().subVectors(J[1], J[0]), h2 / L[0]); else if (h2 <= L[0] + L[1]) a.copy(J[1]).addScaledVector(V().subVectors(J[2], J[1]), (h2 - L[0]) / L[1]); else a.copy(J[2]).addScaledVector(V().subVectors(J[3], J[2]), Math.min(1, (h2 - L[0] - L[1]) / J[2].distanceTo(J[3]))); a.addScaledVector(sx, x * r2).addScaledVector(nz, z * r2);
        HG.set([a.x, a.y, a.z, (1 - u) * 0.50], j * 4); HW.set([smooth((h2 - L[0] + 0.05) / 0.10), smooth((h2 - L[0] - L[1] + 0.04) / 0.08)], j * 2);
      }
      g.setAttribute('skinIndex', new THREE.BufferAttribute(S, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4)); g.setAttribute('aHug', new THREE.BufferAttribute(HG, 4)); g.setAttribute('aHw', new THREE.BufferAttribute(HW, 2)); g.computeVertexNormals(); G.push(g);
    }
    yield;
    // 莲托：先摆出五峰的样子，量出五个峰脚的圆心，再在掌骨坐标里长一束倒垂的山根
    this.pose('peaks').pose5(BUD); this.solve(); const inv = by.palm.matrixWorld.clone().invert(), F = FIN.map((f) => rest(f + 0).applyMatrix4(inv)), C = F.reduce((a, b) => a.add(b), V()).multiplyScalar(0.2); this.hub = C.clone(); this.rad = F.reduce((a, b) => a + Math.hypot(b.x - C.x, b.y - C.y), 0) / 5;
    const R0 = this.rad * K, up = 0.02 * K, parts = [{ geo: luanGeo({ H: 52, R: R0 * 1.12, seed: 5, n: 17, wide: 0.98, inv: true, low: 0.3, detail: 1.05, foot: 0, sharp: 1.0, ledge: 0.3, ao: 0 }), m: M4([0, up, 0]) }, { geo: fengGeo({ H: 20, R: R0 * 1.0, seed: 61, cols: 60, rows: 18, cut: 9, k: [0, 0.4], foot: 0.1, sharp: 0.5 }), m: M4([0, up - 7, 0]) }], r = rng(8);
    for (let i = 0; i < 15; i++) { const a = i / 15 * 6.283 + r() * 0.3, d = R0 * (1.02 + 0.2 * r()), h = 14 + 18 * r(), w = 5 + 3.5 * r(); parts.push({ geo: fengGeo({ H: h, R: w, seed: 140 + i, cols: 24, rows: 24, facets: 5, tone: r(), k: [0, 0.8], lean: [Math.cos(a) * w * 0.35, Math.sin(a) * w * 0.35] }), m: M4([Math.cos(a) * d, up - 9, Math.sin(a) * d]) }); }
    yield;
    { const g = merge(parts), fr = new THREE.Matrix4().makeBasis(V(-1, 0, 0), V(0, 0, 1), V(0, 1, 0)).setPosition(C), m = new THREE.Matrix4().copy(this.restInv[idx('palm')]).invert().multiply(fr).multiply(new THREE.Matrix4().makeScale(1 / K, 1 / K, 1 / K)); const n = g.attributes.position.count, HG = new Float32Array(n * 4), PP = g.attributes.position, v = V(); for (let i = 0; i < n; i++) { v.fromBufferAttribute(PP, i); const d = Math.hypot(v.x, v.z) / (R0 * 1.2), dp = clamp((up - v.y) / 52); v.set(v.x * 0.34, (lerp(0.004, -0.022, dp) - C.z) * K, v.z * 0.42).applyMatrix4(m); HG.set([v.x, v.y, v.z, 0.36 + 0.06 * d + 0.12 * dp], i * 4); } // 莲托先压扁了藏在手掌的厚度里
      g.applyMatrix4(m); g.setAttribute('aHug', new THREE.BufferAttribute(HG, 4)); g.setAttribute('aHw', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); g.attributes.uv.array.fill(-1); const S = new Uint16Array(n * 4).fill(idx('palm')), W = new Float32Array(n * 4); for (let i = 0; i < n; i++) W[i * 4] = 1; g.setAttribute('skinIndex', new THREE.BufferAttribute(S, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4)); this.nRoot = n; G.push(g); }
    yield; const one = join(G); bakeCurv(one, 1.7, 2); yield; { const q = one.clone(), P = q.attributes.position; const M = this.bones.map((b, i) => b.matrixWorld.clone().multiply(this.restInv[i])), p = V(), o = V(), si = one.attributes.skinIndex, sw = one.attributes.skinWeight; for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i); o.set(0, 0, 0); for (let k = 0; k < 3; k++) { const w = sw.getComponent(i, k); if (w) o.addScaledVector(p.clone().applyMatrix4(M[si.getComponent(i, k)]), w); } P.setXYZ(i, o.x, o.y, o.z); } q.computeVertexNormals(); yield; bakeAO(q, { res: 64, k: 0.95 }); yield; this.pickPines(one, q); yield; const a = one.attributes.bake, b = q.attributes.bake; for (let i = 0; i < a.count; i++) a.setX(i, b.getX(i)); }
    const m = new THREE.SkinnedMesh(one, (this.mats.shan = wxMat(this.sk, this.wx))); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.bind(this.skel, new THREE.Matrix4()); if (m.material.userData.depth) m.customDepthMaterial = m.material.userData.depth; this.hand.add(m); this.parts.shan = m; this.skinT(); this.reset();
  }
  /** 松树：在合拢的样子上挑朝天的石台，记在静止姿态里 */
  pickPines(g, posed) {
    const r = rng(33), P = g.attributes.position, Q = posed.attributes.position, Nn = posed.attributes.normal, B = g.attributes.bake, S = g.attributes.skinIndex, W = g.attributes.skinWeight, n = V(), z = this.dirOf('palm'), L = [], root = P.count - this.nRoot;
    for (let q = 0; q < 90000 && L.length < 210; q++) { const i = Math.floor(r() * P.count); n.fromBufferAttribute(Nn, i); if (n.dot(z) < 0.42 || B.getZ(i) > 0.9) continue; const p = V().fromBufferAttribute(Q, i); if (L.some((o) => o.w.distanceTo(p) < 0.022)) continue; let b = 0; for (let k = 1; k < 3; k++) if (W.getComponent(i, k) > W.getComponent(i, b)) b = k; L.push({ T: g.attributes.aHug.getW(i), p: V().fromBufferAttribute(P, i), w: p, n: V(0, 1, 0), b: S.getComponent(i, b), k: V(), s: 0.016 + 0.034 * r() * r() * (i >= root ? 0.8 : 1), y: r() * 6.28 }); }
    this.pick = L; const old = this.pines; this.pines = [1, 2].map((sd) => N.instanced(N.farTreeGeo(sd, { lite: true }), old[0].material, L.filter((_, i) => i % 2 === sd - 1).map(() => new THREE.Matrix4()))); for (const x of this.pines) { x.frustumCulled = false; this.root.add(x); } for (const x of old) this.root.remove(x);
  }
  growPines(k) { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), w = V(), up = this.dirOf('palm').add(V(0, 0.6, 0)).normalize(), s = V(), hu = this.sk.uHua.value; this.pines.forEach((x, h) => { let j = 0; this.pick.forEach((o, i) => { if (i % 2 !== h) return; m.multiplyMatrices(this.bones[o.b].matrixWorld, this.restInv[o.b]); w.copy(o.p).applyMatrix4(m); q.setFromUnitVectors(V(0, 1, 0), up).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), o.y)); const gk = smooth((k * 1.4 - (i * 0.618) % 1) / 0.4) * (hu < 1 ? smooth((hu * 2.1 - 0.60 - o.T - 0.20 - 0.10 * ((i * 0.618) % 1)) / 0.22) : 1); x.setMatrixAt(j++, m.compose(w, q, s.setScalar(Math.max(o.s * this.sc * gk, 1e-5)))); }); x.instanceMatrix.needsUpdate = true; x.visible = k > 0; }); }
  reset() { super.reset(); if (this.wx) this.wx.value.set(1, 0, 0, 0); this.sk.uRock.value = 1; this.sk.uHua.value = 1; if (this.sk.uJian) this.sk.uJian.value = 0; this.pineK = 1; }
  /** 站到花果山天上的老位置。A 绕竖轴转（度），tilt 让花心略朝外 */
  stand({ at = WX.at, S = WX.S, A = WX.A, tilt = 0 } = {}) { return this.pose('peaks').pose5(BUD).aim([0, 0, -1], [0, 1, 0]).rot(0, A, 0).rot(tilt, 0, 0).scale(S).palmAt(at); }
  /** moss 青苔 0..1，snow 雪，heat 石缝余温，autumn 秋色，pines 松树 */
  age({ moss = 1, snow = 0, heat = 0, autumn = 0, pines = moss } = {}) { this.wx.value.set(moss, snow, heat, autumn); this.pineK = pines; return this.touch(); }
  /** 皮上每一点轮到第几个变：指尖 0 → 指根 .5 → 掌根 .56 */
  skinT() {
    const g = this.parts.skin.geometry, P = g.attributes.position, W = g.attributes.skinWeight, S = g.attributes.skinIndex, o = new Float32Array(P.count * 3), nm = this.bones.map((b) => FIN.findIndex((f) => b.name.startsWith(f))), J = FIN.map((f) => [f + 0, f + 1, f + 2, f + 'Tip'].map((n) => V().setFromMatrixPosition(this.restInv[this.idx(n)].clone().invert()))), p = V(), a = V(), ax = V();
    for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i); const ws = [0, 0, 0, 0, 0]; for (let k = 0; k < 4; k++) { const f = nm[S.getComponent(i, k)]; if (f >= 0) ws[f] += W.getComponent(i, k); } let f = 0; for (let k = 1; k < 5; k++) if (ws[k] > ws[f]) f = k; let best = 9, t = 0; for (let j = 0; j < 3; j++) { a.copy(J[f][j]); ax.subVectors(J[f][j + 1], a); const u = clamp(p.clone().sub(a).dot(ax) / ax.lengthSq()), d = a.addScaledVector(ax, u).distanceTo(p); if (d < best) { best = d; t = (j + u) / 3; } } const palm = 0.47 + 0.09 * clamp(1 - (p.y - 0.02) / 0.46); o[i * 3] = lerp(palm, (1 - t) * 0.50, smooth(ws[f])); }
    g.setAttribute('aPk', new THREE.BufferAttribute(o, 3));
  }
  /**
   * 掌 → 山，一口气的渐变。k 0 = 托着的手（冷青铜），1 = 立好的五行山（与 stand() 逐个顶点相同，接 7-7 可以硬切、叠化都不跳）。
   * 五指先轻轻拢过来（像拢一盏怕风的蜡烛），同时从指尖往掌根一节节化成山岩：指节处先浮出岩层，再鼓成峰；然后长青苔、小松，掌纹里渗出的水变成山涧。
   * eyes [左眼, 右眼]（世界坐标）：里头那两点橘红，指缝里一直看得见；k .5–.95 两点靠拢成一盏灯。lamp k 亮度、r 灯大小（同 lamp()）、gap 两点最少隔多开（手长的几成；真眼距更大就用真的）、moss/pines 最后长到几成、jian 掌纹里渗出来的几线山涧（k .5–1 之间一现，收尾时隐去，好与 stand() 对得上；要长流的水用 wuxing_yun 的 fall）
   * 先摆好位置（stand / at / palmAt / aim / scale）再调用；掌心那一点从头到尾不动。
   */
  hua(k, { eyes = null, lamp = 0.8, r = 0.036, moss = 0.6, pines = moss, jian = 0.5, halo = 13, haze = 0.6, laugh = 0, gap = 0.016 } = {}) {
    k = clamp(k); const A = OPEN, B = NIGHT, C = (this.budP ||= bud()), q2 = smooth((k - 0.26) / 0.62), fan = smooth((k - 0.34) / 0.50), n = this.P.length;
    for (let i = 0; i < n; i++) { const d = i < 15 ? 0.05 * [2, 0, 1.0, 0.5, 0][Math.floor(i / 3)] : 0, a = smooth((k - d) / 0.42); this.P[i] = lerp(lerp(A[i], B[i], a), C[i], i === n - 1 ? fan : q2); } // 小指先动，拇指最后压上来
    this.sk.uHua.value = Math.max(k, 1e-4); this.sk.uJian.value = jian * smooth((k - 0.50) / 0.25) * (1 - smooth((k - 0.80) / 0.20)); this.wx.value.set(moss * smooth((k - 0.45) / 0.5), 0, 0, 0); this.pineK = k > 0.3 ? Math.max(pines, 0.001) : 0; this.touch();
    if (lamp > 0) { const m = smooth((k - 0.5) / 0.45); this.lamp(0, { at: null, two: null }); const to = this.point('lamp').clone(); if (eyes) { const E = eyes.map((e) => V(e.x, e.y, e.z)), c = E[0].clone().lerp(E[1], 0.5), n0 = smooth((k - 0.22) / 0.28), d0 = E[0].distanceTo(E[1]) / this.sc, wd = lerp(1, Math.max(1, gap / d0), n0), at = c.clone().addScaledVector(V(0, 0.05, 1).applyQuaternion(this.root.quaternion), 0.022 * this.sc * n0 * (1 - m)).lerp(to, m), g = (1 - m) * wd, er = d0 * wd * 0.42; /* 人在掌心只有米粒大：他的身子暗下去的同时，两点眼光往外让开一点、亮大一点，远处才数得出是两点 */ this.lamp(lamp * lerp(0.62, 1, m), { at, r: lerp(Math.min(er, r), r, m), halo, haze: haze * m, laugh, two: g > 0.002 ? E.map((e) => e.clone().sub(c).multiplyScalar(g).add(at)) : null }); } else this.lamp(lamp, { at: null, r, halo, haze, laugh, two: null }); }
    return this;
  }
  /** 0 花苞 → 1 一层层向外张开（先外后内，前后错开），像莲花开 */
  bloom(k) {
    if (k <= 0) return this; const o = {}; [['thumb', [0.0, 0.62], BUD.thumb, [18, 0, -6]], ['index', [0.10, 0.78], BUD.index, [36, 2, -8]], ['mid', [0.22, 1.0], BUD.mid, [40, 0, -8]], ['ring', [0.16, 0.90], BUD.ring, [36, 2, -8]], ['pinky', [0.04, 0.70], BUD.pinky, [30, 2, -6]]].forEach(([f, [a, b], x, y]) => { const q = smooth((k - a) / (b - a)); o[f] = x.map((v, i) => lerp(v, y[i], q)); }); this.pose5(o); this.open = k; return this;
  }
  solve() {
    const was = this.busy; super.solve(); if (!was || !this.wx) return; const hk = smooth((this.sk.uHua.value - 0.3) / 0.6), A = this.sk.uCapA.value, B = this.sk.uCapB.value, s = this.sc; this.sk.uPeak.value = 0; // 灯影的胶囊按峰的粗细来
    [0.078, 0.080, 0.088, 0.081, 0.074].forEach((r, f) => { const q = [1, 0.74, 0.46, 0.10]; for (let j = 0; j < 3; j++) { A[f * 3 + j].w = lerp(A[f * 3 + j].w, r * s * q[j], hk); B[f * 3 + j].w = lerp(B[f * 3 + j].w, r * s * q[j + 1], hk); } }); for (let i = 15; i < 19; i++) { A[i].w *= lerp(1, 0.02, hk); B[i].w *= lerp(1, 0.02, hk); }
  }
  commit() { const h = this.sk.uHua.value, fd = this.sk.uFade.value; this.sk.uRock.value = 1; super.commit(); this.parts.rock.visible = false; this.parts.skin.visible = h < 0.9995; if (h < 1) { this.sk.uRock.value = 0; this.sk.uFade.value = Math.max(fd, 1); } }
}
/** 匹配剪辑：同一个机位 cam {p,l,fov}，从山甲（at,S,A 同 stand）搬到山乙，画面里山的大小、位置、朝向一模一样 */
export const matchCam = (cam, a, b = WX) => { const r = ((b.A - a.A) * Math.PI) / 180, k = b.S / a.S, f = (p) => V(...(p.isVector3 ? p.toArray() : p)).sub(V(...(a.at.isVector3 ? a.at.toArray() : a.at))).applyAxisAngle(V(0, 1, 0), r).multiplyScalar(k).add(V(...(b.at.isVector3 ? b.at.toArray() : b.at))).toArray(); return { ...cam, p: f(cam.p), l: f(cam.l) }; };
/** 把一座峰倒过来当石根 */
function flip(g) { const P = g.attributes.position.array, N2 = g.attributes.normal.array, X = g.index.array, B = g.attributes.bake.array; for (let i = 1; i < P.length; i += 3) { P[i] *= -1; N2[i] *= -1; } for (let i = 0; i < X.length; i += 3) { const t = X[i]; X[i] = X[i + 1]; X[i + 1] = t; } for (let i = 2; i < B.length; i += 4) B[i] = 0.30 - B[i] * 0.3; return g; }
/** 合并蒙皮几何 */
function join(L) { const n = L.reduce((a, g) => a + g.attributes.position.count, 0), out = new THREE.BufferGeometry(), I = []; let o = 0; for (const g of L) { const x = g.index.array; for (let i = 0; i < x.length; i++) I.push(x[i] + o); o += g.attributes.position.count; } for (const k of ['position', 'normal', 'uv', 'bake', 'skinIndex', 'skinWeight', 'aHug', 'aHw']) { const s = L[0].attributes[k].itemSize, A = new (k === 'skinIndex' ? Uint16Array : Float32Array)(n * s); let p = 0; for (const g of L) { A.set(g.attributes[k].array.subarray(0, g.attributes[k].array.length), p); p += g.attributes[k].array.length; } out.setAttribute(k, new THREE.BufferAttribute(A, s)); } out.setIndex(I); return out; }
defineActor('wuxingshan', function* (stage) { const w = new Wuxing(stage); yield* w.build(); return w; });

/** 山腰的云、两道细瀑。set({ at, S, A 同 stand, k 云量, fall 水量 0..1, amb 环境亮度 }) */
defineFx('wuxing_yun', () => {
  const root = new THREE.Group(), r = rng(4), L = []; for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283 + r() * 0.3, d = 0.30 + 0.13 * r(); L.push([Math.cos(a) * d * 100, -9 + 11 * (r() - 0.5), Math.sin(a) * d * 100, 0.75 + 0.6 * r()]); }
  L.push([-46, 16, 10, 0.7], [44, 24, -14, 0.8], [-30, -34, 22, 0.8], [34, -30, 16, 0.7]); const m = N.mistPuffs({ at: L, size: 17, flat: 0.42, k: 0.4, col: 0xdfe8f0, amb: 0.35, ambCol: 0x8fb4c8 }); root.add(m.root);
  const F = [[-15, -3, 32.5, 1.5, 46, -0.35], [23, -5, 27.5, 1.1, 40, 0.7]].map(([x, y, z, w, h, ry], i) => { const f = N.waterfall({ w, h, out: 2.2, bow: 0.1, freq: 2.2, dens: 0.6, layers: 2, steps: [[0.25, 0.8]], seed: 4 + i, spread: 2.0, amb: 0.5, mist: 0 }); f.root.position.set(x, y, z); f.root.rotation.y = ry; root.add(f.root); return f; });
  return { root, set({ at = WX.at, S = WX.S, k = 0.4, fall = 1, amb = 1 } = {}) { root.position.set(...at); root.scale.setScalar(S / 100); m.set({ k }); m.u.uAmb.value.setRGB(0.10, 0.17, 0.24).multiplyScalar(amb); m.root.visible = k > 0.01; for (const f of F) { f.root.visible = fall > 0.02; f.set({ alpha: fall }); f.u.uAmbL.value.setRGB(0.05, 0.10, 0.15).multiplyScalar(amb); f.u.uAmbH.value.setRGB(0.24, 0.34, 0.42).multiplyScalar(amb); } } };
});
/** 从指缝里漏下来的那一线光：一片永远朝着镜头的软光带，中间浓、两边散，里头有浮尘在走。set({ a 起点, b 落点, w0, w1 两头宽, k }) */
defineFx('wuxing_guang', () => {
  const u = { uA: { value: V() }, uB: { value: V() }, uW: { value: new THREE.Vector4(1, 6, 1, 0) } }, g = new THREE.PlaneGeometry(1, 1, 1, 24), m = fx({ add: true, fog: 0, side: THREE.DoubleSide, uniforms: u, vdecl: 'uniform vec3 uA, uB; uniform vec4 uW;', decl: 'uniform vec4 uW;',
    vs: 'float v = uv.y; vec3 c = mix(uA, uB, v), ax = normalize(uB - uA), sd = normalize(cross(ax, cameraPosition - c)); p = c + sd * position.x * mix(uW.x, uW.y, v);',
    fs: 'float v = vUv.y, x = abs(vUv.x * 2. - 1.); float e = exp(-x * x * 5.) * (1. - x); float st = .72 + .56 * vnoise(vec3(vUv.x * 9., v * 1.5 - uTime * .05, uTime * .07)); float mt = pow(vnoise(vec3(vUv.x * 60., v * 130. - uTime * .35, uTime * .2)), 14.) * 4.; col = vec3(1., .30, .085) * e * (st + mt) * mix(1.25, .40, pow(v, .6)) * smoothstep(0., .05, v) * (1. - smoothstep(.90, 1., v)); a = uW.z;' });
  const root = new THREE.Mesh(g, m); root.frustumCulled = false; root.renderOrder = 11; return { root, set({ a, b, w0 = 3, w1 = 12, k = 1 } = {}) { u.uA.value.copy(a); u.uB.value.copy(b); u.uW.value.set(w0, w1, k, 0); root.visible = k > 0.002; } };
});
