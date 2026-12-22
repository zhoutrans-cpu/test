// 能量类：带子（刀光、拖尾、闪电、光束、丝光共用一个着色程序）、圆盘（光芒、冲击环）、敦煌纹样光阵。
import * as THREE from 'three';
import { U } from '../engine/globals.js';
import { defineFx } from '../engine/registry.js';
import { mat, mesh } from '../engine/mat.js';
import { NOISE, FOG_PARS } from '../lib/glsl.js';
import { clamp, smooth, at, rng, hash, ease, lerp, TAU, V } from '../lib/util.js';
import { Emitter, combo, rgb, pt, pair, basisY, samplePath } from './particles.js';

/** 发光材质统一出口：fs 写 col（已乘强度的光）与 cov（遮住背景的程度 0..1，0=纯加色）。雾只衰减光，不会把特效染脏。 */
export function glowMat({ vs = '', fs, decl = '', vdecl = '', uniforms = {}, side = THREE.DoubleSide, depthTest = true }) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest, side, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    uniforms: { ...U, uK: { value: 1 }, ...uniforms },
    vertexShader: `uniform float uTime; uniform vec2 uRes; varying vec2 vUv; varying vec3 vWPos; ${NOISE} ${vdecl}
void main(){ vUv=uv; vec3 w=(modelMatrix*vec4(position,1.)).xyz; vec4 clip=vec4(0.); bool own=false; ${vs} vWPos=w; gl_Position=own?clip:projectionMatrix*viewMatrix*vec4(w,1.); }`,
    fragmentShader: `uniform float uTime, uK; uniform vec2 uRes; varying vec2 vUv; varying vec3 vWPos; ${NOISE} ${FOG_PARS} ${decl}
void main(){ vec3 col=vec3(0.); float cov=0.; ${fs}
 vec3 f0=applyFog(vec3(0.),vWPos), f1=applyFog(vec3(1.),vWPos); cov=clamp(cov*min(uK,1.),0.,1.); gl_FragColor=vec4(max(col*uK*clamp(f1-f0,0.,1.)+f0*cov,0.),cov); }`,
  });
}
const c3 = () => ({ value: new THREE.Vector3() });
export const setC = (u, c, k = 1) => { const q = rgb(c); u.value.set(q.r * k, q.g * k, q.b * k); };

// ———————————————————————————————— 带子
const STY = { blade: 0, comet: 1, bolt: 2, beam: 3, silk: 4 };
const stripMat = () => glowMat({
  uniforms: { sSty: { value: 0 }, sFace: { value: 1 }, sC0: c3(), sC1: c3(), sC2: c3(), sT: { value: 0 }, sN: { value: new THREE.Vector4(1, 1, 1, 1) }, sA: { value: new THREE.Vector4(1, 0, 0, 0) } },
  vdecl: 'attribute vec4 aS; attribute vec4 aU; uniform float sFace; varying vec4 vU; varying float vD;',
  vs: `w=position; vU=aU; vec3 sd=aS.xyz; float hw=aS.w; vD=1.;
    if(sFace>.5){ vec3 vv=cameraPosition-w; vec3 q=cross(sd,vv); float l=length(q); sd=l>1e-6?q/l:vec3(0.); float px=2.*max(-(viewMatrix*vec4(w,1.)).z,.01)/(projectionMatrix[1][1]*uRes.y); float h2=max(hw,px*1.1); vD=hw/max(h2,1e-6); hw=h2; }
    w+=sd*hw*aU.y;`,
  decl: 'uniform float sSty,sT; uniform vec3 sC0,sC1,sC2; uniform vec4 sN,sA; varying vec4 vU; varying float vD;',
  fs: /* glsl */`
  float u=clamp(vU.x,0.,1.), v=clamp(vU.y,-1.,1.), k=vU.z*vD, sd=vU.w; float av=abs(v);
  if(sSty<.5){ /* 刀光：外缘最亮，顺着弧线的丝，尾部被丝一缕缕吃掉 */
    float e=v*.5+.5; float f=vnoise2(vec2(e*31.+sd*17.,u*2.2+sd*9.)), f2=vnoise2(vec2(e*88.+sd*5.,u*4.3-sT*2.)); float fil=f*.65+f2*.35; float age=1.-u;
    float er=smoothstep(age*1.05-.22,age*1.05+.18,fil*.75+e*.42); float hd=smoothstep(1.,.965,u); float lead=exp(-(1.-u)*7.);
    float edge=exp(-(1.-e)*(1.-e)*289.); float body=pow(e,1.7)*(.12+1.25*fil*fil*fil*2.)*(.25+.75*u);
    float a=(body*.8+edge*(.4+1.6*lead))*er*hd*smoothstep(0.,.1,e);
    vec3 c=mix(sC2,sC1,clamp(e*1.1*(.35+.65*u)+f2*.2-.1,0.,1.)); c=mix(c,sC0,clamp(edge*(.25+lead)+lead*e*e*.7,0.,1.)); col=c*a*k; cov=clamp(a*sA.x*.5,0.,.8);
  } else if(sSty<1.5){ /* 拖尾：头部白热，向后散成火丝 */
    float age=1.-u; float n=vnoise2(vec2(v*4.5+sd*13.,u*sN.x-sT*sN.y)), n2=vnoise2(vec2(v*13.+sd*7.,u*sN.x*2.6-sT*sN.y*1.7)); float fil=n*.6+n2*.4;
    float sh=exp(-v*v*mix(9.,2.2,age)); float core=exp(-v*v*mix(46.,20.,age))*pow(u,2.2); float er=smoothstep(age*.95-.25,age*.95+.25,fil*.85+sh*.3); float a=(sh*(.14+1.1*fil*fil)*pow(u,.8)*er+core*1.5)*smoothstep(1.,.985,u)*smoothstep(1.,.72,av);
    vec3 c=mix(sC2,sC1,clamp(u*1.15*sh+fil*.3-.12,0.,1.)); c=mix(c,sC0,clamp(core*1.3,0.,1.)); col=c*a*k; cov=clamp(a*sA.x,0.,.7);
  } else if(sSty<2.5){ /* 闪电：芯 + 光晕 */
    float g=smoothstep(1.,.5,av); col=(sC0*exp(-v*v*260.)*1.6+sC1*exp(-v*v*42.)*.42+sC2*exp(-av*4.6)*.075)*g*k;
  } else if(sSty<3.5){ /* 光束：沿轴流动的光丝，边缘不齐 */
    float x=u*sN.x; float n=vnoise2(vec2(v*5.+sd*7.,x*.35-sT*sN.y)), n2=vnoise2(vec2(v*17.+sd*3.,x*.9-sT*sN.y*2.1)); float f=n*.55+n2*.45; f=smoothstep(.12,.88,f); float w=1.-smoothstep(.35+.45*f,.75+.3*f,av);
    float en=smoothstep(0.,sN.z,u)*smoothstep(1.,1.-sN.w,u); float core=exp(-v*v*38.), hal=exp(-v*v*5.)*w; col=(sC0*core*(.8+.5*f)+sC1*hal*(.15+1.15*f*f)+sC2*exp(-av*2.6)*smoothstep(1.,.6,av)*.16)*en*k; cov=clamp((core*.6+hal*.3)*sA.x*en,0.,.9);
  } else { /* 丝光：像一匹被光照透的薄绢，两边有金线，中间有明暗褶子 */
    float x=u*sN.x; float f=sin(v*3.+x*2.1+sd*6.+1.7*vnoise2(vec2(x*.7,sd*9.)))*.5+.5; float f2=vnoise2(vec2(v*22.+sd*4.,x*.8-sT*.4)); float en=smoothstep(0.,sN.z,u)*smoothstep(1.,1.-sN.w,u);
    f=clamp(f,0.,1.); float ed=exp(-(1.-av)*(1.-av)*361.); float body=(.10+.55*f*f*f+.4*pow(f2,3.))*smoothstep(1.,.93,av); vec3 c=mix(sC2,sC1,f); col=(c*body+sC0*ed*(.35+.65*f)+sC0*pow(f,14.)*.5)*en*k; cov=clamp((.2+.5*f)*sA.x*en,0.,.9);
  }`,
});
export class Strip {
  constructor(maxV = 1200) {
    this.max = maxV; const g = (this.geo = new THREE.BufferGeometry()), A = (n, s) => { const a = new THREE.BufferAttribute(new Float32Array(maxV * s), s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a.array; };
    this.P = A('position', 3); this.S = A('aS', 4); this.UU = A('aU', 4); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(maxV * 2), 2)); this.idx = new Uint16Array(maxV * 6); g.setIndex(new THREE.BufferAttribute(this.idx, 1)); g.index.setUsage(THREE.DynamicDrawUsage);
    this.mat = stripMat(); this.u = this.mat.uniforms; this.root = new THREE.Mesh(g, this.mat); this.root.frustumCulled = false; this.root.renderOrder = 12; this.nv = this.ni = 0;
    this.a = V(); this.b = V(); this.c = V();
  }
  begin(sty, face, { hot = 0xfff0cc, mid = 0xffb040, edge = 0xc8321e, int = 1, k = 1, T = 0, N = [1, 1, 0, 0], cov = 0, order = 12 } = {}) {
    const u = this.u; u.sSty.value = STY[sty]; u.sFace.value = face ? 1 : 0; setC(u.sC0, hot, int); setC(u.sC1, mid, int); setC(u.sC2, edge, int); u.sT.value = T; u.sN.value.set(...N); u.sA.value.set(cov, 0, 0, 0); u.uK.value = k; this.root.renderOrder = order; this.nv = this.ni = 0; return this;
  }
  /** f(u, i, out) 写 out.p 位置；out.s 侧向(非朝向相机时)；out.w 半宽；out.k 亮度 */
  add(n, f, seed = 0) {
    if (this.nv + (n + 1) * 2 > this.max) return this; const o = (this.o ??= { p: V(), s: V(), w: 0.1, k: 1 }), base = this.nv, { P, S, UU } = this; const pts = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n; o.k = 1; f(u, i, o); const j = base + i * 2; pts.push(o.p.x, o.p.y, o.p.z);
      for (let q = 0; q < 2; q++) { const m = j + q; P[m * 3] = o.p.x; P[m * 3 + 1] = o.p.y; P[m * 3 + 2] = o.p.z; S[m * 4] = o.s.x; S[m * 4 + 1] = o.s.y; S[m * 4 + 2] = o.s.z; S[m * 4 + 3] = o.w; UU[m * 4] = u; UU[m * 4 + 1] = q ? 1 : -1; UU[m * 4 + 2] = o.k; UU[m * 4 + 3] = seed; }
      if (i < n) { this.idx.set([j, j + 1, j + 2, j + 1, j + 3, j + 2], this.ni); this.ni += 6; }
    }
    if (this.u.sFace.value > 0.5) for (let i = 0; i <= n; i++) { // 切线由相邻点差分
      const a = Math.max(0, i - 1) * 3, b = Math.min(n, i + 1) * 3, x = pts[b] - pts[a], y = pts[b + 1] - pts[a + 1], z = pts[b + 2] - pts[a + 2], l = Math.hypot(x, y, z) || 1;
      for (let q = 0; q < 2; q++) { const m = (base + i * 2 + q) * 4; S[m] = x / l; S[m + 1] = y / l; S[m + 2] = z / l; }
    }
    this.nv += (n + 1) * 2; return this;
  }
  end() { const g = this.geo; for (const n of ['position', 'aS', 'aU']) { const a = g.attributes[n]; a.clearUpdateRanges(); a.addUpdateRange(0, this.nv * a.itemSize); a.needsUpdate = true; } g.index.clearUpdateRanges(); g.index.addUpdateRange(0, this.ni); g.index.needsUpdate = true; g.setDrawRange(0, this.ni); this.root.visible = this.ni > 0 && this.u.uK.value > 0.0005; return this; }
  off() { this.root.visible = false; return this; }
}

const COLS = { // 三段色：芯、身、尾
  aura: { hot: 0xffd070, mid: 0xff9628, edge: 0xb83c08 },  gold: { hot: 0xfff2d4, mid: 0xffb340, edge: 0xd0380e }, fire: { hot: 0xffd27a, mid: 0xff6a18, edge: 0xb01c04 }, azure: { hot: 0xf2f4ea, mid: 0x7fb8d8, edge: 0x1c4f86 }, jade: { hot: 0xf6f4da, mid: 0x86cfa4, edge: 0x1d6a52 }, silver: { hot: 0xffffff, mid: 0xcfd8e2, edge: 0x5c7490 }, cinnabar: { hot: 0xffdcc0, mid: 0xf0502a, edge: 0x7c1208 }, ink: { hot: 0xd8c8b0, mid: 0x6a4a5a, edge: 0x2a1c34 },
};
/** 颜色方案：名字或 {hot, mid, edge}；也可在参数里单独写 hot/mid/edge */
export const cols = (o, d = 'gold') => ({ ...COLS[d], ...(typeof o.col === 'string' ? COLS[o.col] : o.col || {}), ...(o.hot !== undefined ? { hot: o.hot } : {}), ...(o.mid !== undefined ? { mid: o.mid } : {}), ...(o.edge !== undefined ? { edge: o.edge } : {}) });

const _a1 = V(), _a2 = V();
/** 位置历史：跟随角色兵器/飞行道具时用。由引擎的 simStep 步进，跳转时会自动预滚，所以拖动进度条也有正确的拖尾 */
class History {
  constructor(m, cap = 64) { this.m = m; this.cap = cap; this.t = new Float64Array(cap); this.p = Array.from({ length: cap }, () => Array.from({ length: m }, () => V())); this.n = 0; this.h = 0; }
  reset() { this.n = 0; }
  push(t, pts) { this.h = (this.h + 1) % this.cap; this.t[this.h] = t; for (let i = 0; i < this.m; i++) this.p[this.h][i].copy(pts[i]); this.n = Math.min(this.cap, this.n + 1); }
  idx(j) { return (this.h - clamp(j, 0, this.n - 1) + this.cap * 2) % this.cap; }
  /** 兵器专用：枢轴走曲线、棍身方向走球面插值。一帧里挥过一百多度时，拖尾仍是圆弧而不是直线抄近道 */
  arm(t, i, piv, tip) { this.at(t, 0, piv); if (this.n < 2) return this.at(t, i, tip); let j = 0; while (j < this.n - 1 && this.t[this.idx(j)] > t) j++; const B = this.idx(j), C = this.idx(Math.max(j - 1, 0)), a = _a1.copy(this.p[B][i]).sub(this.p[B][0]), b = _a2.copy(this.p[C][i]).sub(this.p[C][0]), la = a.length() || 1e-4, lb = b.length() || 1e-4; a.divideScalar(la); b.divideScalar(lb);
    const f = B === C ? 0 : clamp((t - this.t[B]) / Math.max(this.t[C] - this.t[B], 1e-5)), w = Math.acos(clamp(a.dot(b), -1, 1)), sn = Math.sin(w); if (sn < 1e-3) a.lerp(b, f); else a.multiplyScalar(Math.sin((1 - f) * w) / sn).addScaledVector(b, Math.sin(f * w) / sn); return tip.copy(piv).addScaledVector(a, lerp(la, lb, f)); }
  /** 时刻 t 的第 i 个点（Catmull-Rom，补上 30/60 帧之间的弧度） */
  at(t, i, out) { if (!this.n) return out.set(0, 0, 0); let j = 0; while (j < this.n - 1 && this.t[this.idx(j)] > t) j++; if (j === 0 || this.t[this.idx(j)] > t) return out.copy(this.p[this.idx(j)][i]); const B = this.idx(j), C = this.idx(j - 1), a = this.p[this.idx(j + 1)][i], b = this.p[B][i], c = this.p[C][i], d = this.p[this.idx(j - 2)][i], f = clamp((t - this.t[B]) / Math.max(this.t[C] - this.t[B], 1e-5));
    for (const q of ['x', 'y', 'z']) out[q] = 0.5 * (2 * b[q] + (c[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f * f + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * f * f * f); return out; }
}

defineFx('slash', (stage) => { // 刀光 / 棍影
  const HI = new History(3), cur = [V(), V(), V()]; let trk = null, now = 0; const p0 = V(), p1 = V(), p2 = V();
  // 跟踪模式：亮度随兵器的挥动速度走，停手就没有刀光
  const drawTrack = () => { const o = trk, col = cols(o), hold = o.hold ?? 0.16, w = clamp(o.width ?? 0.6), v0 = o.vmin ?? 3, v1 = o.vmax ?? 11; S.begin('blade', false, { ...col, int: o.int ?? 4.5, k: o.k ?? 1, T: now, cov: o.cov ?? 0.3 });
    for (let e = 0; e < (o.both ? 2 : 1); e++) { const i1 = e ? 2 : 1; S.add(72, (u, i, q) => { const t = now - hold * (1 - u); HI.arm(t - 0.012, i1, p0, p2); HI.arm(t, i1, p0, p1); const sp = p2.distanceTo(p1) / 0.012; p0.lerp(p1, 1 - w); const hw = u ** 0.4; q.p.copy(p1).lerp(p0, 0.5 * hw); q.s.copy(p1).sub(p0).multiplyScalar(0.5 * hw); q.w = 1; q.k = smooth((sp - v0) / (v1 - v0)) * (e ? 0.6 : 1); }, (o.seed || 0) + e * 0.4); } S.end(); };
  const S = new Strip(700), a = V(), b = V(), c0 = V(), X = V(), Y = V(), N = V(); const E = new Emitter(stage, { burst: true, n: 90, life: [0.2, 0.7], speed: [0.6, 4], cone: 60, grav: 5, drag: 1.5, sprite: 'spark', size: [0.003, 0.01], stretch: 0.03, int: 12, fade: [0.01, 0.5], twinkle: 0.4 });
  const ent = combo({ S, E }, (o, c) => {
    const t = o.t ?? c.t, col = cols(o), k = o.k ?? 1, w = o.width ?? 0.45, n = 64; S.off(); E.root.visible = false; trk = null;
    if (o.track) { trk = o; now = c.T; const w0 = o.track; if (w0.point) { cur[1].copy(w0.point('tip')); cur[2].copy(w0.point('butt')); cur[0].copy(cur[1]).add(cur[2]).multiplyScalar(0.5); } else { pt(w0[0], cur[0]); pt(w0[1], cur[1]); pt(w0[2] || w0[0], cur[2]); } return; }
    if (o.tip) { // 跟随兵器：tip(t)、root(t) 给世界坐标，拖出最近 hold 秒的扫掠面
      const hold = o.hold ?? 0.16; S.begin('blade', false, { ...col, int: o.int ?? 5, k: k * 1, T: t, cov: o.cov ?? 0.35 });
      S.add(n, (u, i, q) => { const s = t - hold * (1 - u); pt(o.tip(s), a); o.root ? pt(o.root(s), b) : b.copy(a).lerp(pt(o.center || [0, 1, 0], c0), w); if (o.root) b.lerp(a, 1 - w); const hw = u ** 0.35; q.p.copy(a).lerp(b, 0.5 * hw); q.s.copy(a).sub(b).multiplyScalar(0.5 * hw); q.w = 1; }, o.seed || 0); S.end(); return;
    }
    const t0 = o.at ?? 0, dur = o.dur ?? 0.14, tail = o.tail ?? 0.32, x = t - t0; if (x < 0 || x > dur + tail) return;
    // 头快速扫过去（先快后慢），尾巴隔一拍追上来；整体随之变薄、变暗
    const h = ease.out(x / dur) * 1, tl = smooth((x - dur * 0.35) / (dur + tail * 0.85)) ** 1.1 * 0.97, fadeK = (1 - smooth((x - dur) / tail) ** 0.8);
    let P;
    if (o.path) P = o.path; else { const R = o.radius ?? 1.4, f = o.from ?? -2.2, g = o.to ?? 1.4; pt(o.normal || [0, 0, 1], N).normalize(); pt(o.start || (Math.abs(N.y) > 0.9 ? [0, 0, 1] : [0, 1, 0]), Y); Y.addScaledVector(N, -Y.dot(N)).normalize(); X.crossVectors(Y, N); pt(o.pos || o.center || [0, 1, 0], c0); P = (s, out) => { const an = lerp(f, g, s); return out.copy(c0).addScaledVector(Y, Math.cos(an) * R).addScaledVector(X, Math.sin(an) * R * (o.oval ?? 1)); }; }
    const ctr = o.path ? (o.center ? pt(o.center, c0) : null) : c0, nm = pt(o.normal || [0, 0, 1], N).normalize();
    S.begin('blade', false, { ...col, int: (o.int ?? 6) * (1 + 1.2 * Math.exp(-x * 26)), k: k * fadeK, T: t, cov: (o.cov ?? 0.4) });
    for (let m = 0; m < (o.layers ?? 2); m++) S.add(n, (u, i, q) => { const s = lerp(tl, h, u); a.copy(P(clamp(s), a) || a); const wd = w * (m ? 0.55 : 1) * (u ** 0.55) * (1 - u ** 14 * 0.75) * (0.55 + 0.45 * fadeK);
      if (ctr) q.s.copy(a).sub(ctr); else { b.copy(P(clamp(s + 0.01), b) || b).sub(P(clamp(s - 0.01), V())); q.s.crossVectors(b, nm); } const R = q.s.length() || 1; q.s.multiplyScalar(1 / R); const off = (m ? 0.05 : 0) * R; q.p.copy(a).addScaledVector(q.s, -wd * R * 0.5 + off); q.p.addScaledVector(nm, m ? 0.03 * R : 0); q.w = wd * R * 0.5; q.k = m ? 0.5 : 1; }, (o.seed || 0) + m * 0.37);
    S.end();
    if (o.sparks !== 0) E.set({ at: t0, over: dur, k: k * (o.sparks ?? 1), from: (s) => P(clamp(ease.out((s - t0) / dur)), V()), dir: o.sparkDir || nm, seed: o.seed || 0, life: [0.15, 0.55], colors: [col.hot, col.mid, col.edge], t: o.t }, c);
  });
  ent.simReset = () => HI.reset(); ent.simStep = () => { if (!trk) return; HI.push(now, cur); drawTrack(); }; return ent;
});

defineFx('trail', (stage) => { // 飞行拖尾：path(t 秒) → 世界点
  const S = new Strip(1400), E = new Emitter(stage, { n: 170, life: [0.4, 1.3], speed: [0.1, 0.9], cone: 180, grav: 0.6, drag: 1.2, curl: 0.25, curlF: 1.4, sprite: 'spark', stretch: 0.03, size: [0.004, 0.015], int: 9, fade: [0.02, 0.6], twinkle: 0.5 }), H = new Emitter(stage, { burst: true, n: 1, exact: true, life: [1e4, 1e4], sprite: 'glow', int: 7, fade: [0, 0], vary: 0, minPx: 2 });
  const a = V(), b = V(), d = V(), e1 = V(), e2 = V(), HI = new History(1, 90), cur = [V()]; let trk = null, now = 0, ctx = null, off = 0;
  const ent = combo({ S, E, H }, (o, c) => { trk = null; if (o.track) { trk = o; now = c.T; off = c.T - c.t; ctx = c; pt(o.track, cur[0]); for (const q of [S, E, H]) q.root.visible = false; return; } draw(o, c); });
  const draw = (o, c) => {
    const t = o.t ?? c.t, col = cols(o), k = o.k ?? 1, hold = o.hold ?? 0.9, w = o.width ?? 0.22, n = 72, T = o.t === undefined ? c.T : t; const wrap = (s) => pt(o.path(s), a);
    S.begin('comet', true, { ...col, int: o.int ?? 4.5, k, T, N: [o.freq ?? 7, 5.5, 0, 0], cov: o.cov ?? 0.12 });
    const strands = o.strands ?? 3;
    for (let m = 0; m <= strands; m++) S.add(n, (u, i, q) => { const age = 1 - u, s = t - hold * age; wrap(s); q.p.copy(a); if (m) { b.copy(a); pt(o.path(s + 0.01), d).sub(b); if (d.lengthSq() < 1e-12) d.set(0, 1, 0); d.normalize(); e1.set(0, 1, 0).cross(d); if (e1.lengthSq() < 1e-4) e1.set(1, 0, 0); e1.normalize(); e2.crossVectors(d, e1); const an = s * (o.twist ?? 9) + (m / strands) * TAU, r = w * (0.25 + 0.9 * age ** 0.7) * smooth(age * 9); q.p.addScaledVector(e1, Math.cos(an) * r).addScaledVector(e2, Math.sin(an) * r); q.w = w * 0.34 * u ** 0.5; q.k = 0.55; } else { q.w = w * (0.55 + 0.9 * age ** 0.6) * smooth(u * 5 + 0.05); q.k = 1; } }, (o.seed || 0) + m * 0.31);
    S.end();
    E.set({ k: k * (o.sparks ?? 1), from: (s) => o.path(s), area: w * 0.3, shape: 'ball', colors: [col.hot, col.mid, col.edge], seed: o.seed || 0, t: o.t }, c);
    H.set({ at: -1, t: 0, pos: o.path(t), size: w * 1.25 * (o.head ?? 1), k: 0.6 * k * (o.head ?? 1), colors: [col.mid] }, c);
  };
  ent.simReset = () => HI.reset(); ent.simStep = () => { if (!trk) return; HI.push(now, cur); draw({ ...trk, path: (s) => HI.at(s + off, 0, V()) }, ctx); }; return ent;
});

/** 分叉折线：中点位移 */
function jag(a, b, seed, rough, lv = 6) { const R = rng(seed), P = [a.clone(), b.clone()]; let amp = a.distanceTo(b) * rough; for (let l = 0; l < lv; l++) { for (let i = P.length - 1; i > 0; i--) { const m = P[i].clone().add(P[i - 1]).multiplyScalar(0.5), r = R.sphere().multiplyScalar(amp * (0.35 + 0.65 * R())); P.splice(i, 0, m.add(r)); } amp *= 0.54; } return P; }
defineFx('bolt', (stage) => { // 闪电：1 帧先导 → 强闪 → 两三次回击 → 余辉
  const S = new Strip(1900), a = V(), b = V(), d = V(); const G = new Emitter(stage, { burst: true, n: 1, exact: true, life: [1e4, 1e4], sprite: 'glow', fade: [0, 0], vary: 0 }); const E = new Emitter(stage, { burst: true, n: 110, life: [0.2, 0.8], speed: [1.5, 9], cone: 85, grav: 9, drag: 1.5, sprite: 'spark', size: [0.004, 0.012], stretch: 0.028, int: 12, fade: [0.01, 0.5] });
  const memoS = new Map(); const strokes = (seed, A, B, rough, br) => { const key = [seed, A.x, A.y, A.z, B.x, B.y, B.z, rough, br].map((x) => x.toFixed(2)).join(); if (memoS.has(key)) return memoS.get(key); if (memoS.size > 24) memoS.clear();
    const R = rng(seed * 7919 + 17), main = jag(A, B, seed * 131 + 1, rough), L = A.distanceTo(B), out = [{ p: main, w: 1, k: 1 }];
    for (let i = 0; i < br; i++) { const j = Math.floor(R.range(0.08, 0.85) * (main.length - 1)), s = main[j], dir = B.clone().sub(A).normalize().multiplyScalar(R.range(0.35, 0.8)).add(R.sphere().multiplyScalar(0.75)).normalize(), e = s.clone().addScaledVector(dir, L * R.range(0.12, 0.42)); const q = jag(s, e, seed * 977 + i, rough * 1.1, 5); out.push({ p: q, w: 0.5, k: 0.42, s0: j / main.length }); if (R() < 0.6) { const m = q[Math.floor(q.length * R.range(0.3, 0.7))]; out.push({ p: jag(m, m.clone().addScaledVector(R.sphere().multiplyScalar(0.8).add(dir).normalize(), L * R.range(0.06, 0.18)), seed * 555 + i, rough, 4), w: 0.3, k: 0.25, s0: j / main.length + 0.1 }); } }
    memoS.set(key, out); return out; };
  return combo({ S, G, E }, (o, c) => {
    const t = o.t ?? c.t, col = cols(o, 'azure'), k = o.k ?? 1, x = t - (o.at ?? 0), dur = o.dur ?? 0.6; S.off(); G.root.visible = E.root.visible = false; if (!o.loop && (x < 0 || x > dur)) return;
    pt(o.pos || o.from || [0, 6, 0], a); pt(o.to || [0, 0, 0], b); const seed = o.seed || 1; let env, id, grow = 1;
    if (o.loop) { const f = Math.floor(t * (o.rate ?? 12)); id = seed * 100 + f; const y = t * (o.rate ?? 12) - f; env = (hash(id) > (o.duty ?? 0.35) ? 1 : 0.12) * Math.exp(-y * 1.4) * (0.5 + 0.8 * hash(id + 5)); }
    else { const re = [0, 0.09, 0.2, 0.3]; env = 0; id = seed * 100; grow = clamp(x / 0.045 + 0.35); re.forEach((r, i) => { if (x >= r && (i === 0 || hash(seed * 3 + i) > 0.25)) { const e = (i ? 0.55 : 1) * Math.exp(-(x - r) * 15); if (e > env * 0.8 && i) id = seed * 100 + i; env = Math.max(env, e); } }); env = env * (x < 0.045 ? 0.45 : 1) + 0.07 * Math.exp(-x * 5) * (1 - x / dur); }
    const L = strokes(id, a, b, o.rough ?? 0.13, o.branches ?? 9), W = o.width ?? 0.32; S.begin('bolt', true, { ...col, int: (o.int ?? 26), k: k * env, T: t });
    for (const s of L) { if (s.s0 > grow) continue; const n = s.p.length - 1; S.add(n, (u, i, q) => { q.p.copy(s.p[i]); q.w = W * s.w * (s.w < 1 ? 1 - 0.7 * u : 1); q.k = s.k * (s.w < 1 ? 1 - u * 0.85 : 1) * (s.w === 1 && u > grow ? 0 : 1); }); } S.end();
    G.set({ at: -1, t: 0, pos: b, size: W * (o.glow ?? 5), k: k * env * (grow >= 1 ? 1 : 0), colors: [col.mid], int: 2.2 }, c);
    if (!o.loop && o.sparks !== 0) E.set({ at: (o.at ?? 0) + 0.04, pos: b, dir: d.copy(a).sub(b), k: k * (o.sparks ?? 1), colors: [col.hot, col.mid, col.edge], seed, t: o.t }, c);
  });
});

defineFx('beam', (stage) => { // 光束/光柱：从 pos 到 to
  const S = new Strip(300), E = new Emitter(stage, { n: 110, shape: 'line', tube: 0.2, life: [0.8, 2.2], speed: [0.3, 1.6], cone: 8, curl: 0.12, sprite: 'glow', size: [0.006, 0.022], int: 5, fade: [0.15, 0.5], twinkle: 0.5 }), a = V(), b = V(), d = V();
  return combo({ S, E }, (o, c) => {
    const t = o.t === undefined ? c.T : o.t, col = cols(o), k = o.k ?? 1, w = o.width ?? 0.5, g = clamp(o.grow ?? 1); pt(o.pos || o.from || [0, 0, 0], a); pt(o.to || [0, 8, 0], b); b.lerpVectors(a, b, Math.max(g, 1e-3)); const L = a.distanceTo(b);
    S.begin('beam', true, { ...col, int: o.int ?? 2.6, k, T: t, N: [L / Math.max(w, 0.02), o.speed ?? 1.4, o.end0 ?? 0.02, o.end1 ?? 0.35], cov: o.cov ?? 0 });
    S.add(40, (u, i, q) => { q.p.lerpVectors(a, b, u); q.w = w * lerp(1, o.flare ?? 1, u); }, 0.1); S.add(40, (u, i, q) => { q.p.lerpVectors(a, b, u); q.w = w * lerp(1, o.flare ?? 1, u) * 2.1; q.k = 0.28; }, 0.7); S.end();
    E.set({ pos: a, to: b, dir: d.copy(b).sub(a), tube: w * 0.7, k: k * (o.motes ?? 1), colors: [col.hot, col.mid, col.edge], seed: o.seed || 0, t: o.t }, c);
  });
});

defineFx('ribbon', (stage) => { // 丝带光：path(u 0..1) 或控制点；会自己飘
  const S = new Strip(900), P = Array.from({ length: 49 }, () => V()), up = V(), d = V(), s = V();
  return combo({ S }, (o, c) => {
    const T = o.t === undefined ? c.T : o.t, n = P.length - 1, w = o.width ?? 0.25, g = o.show || [0, 1], sway = o.sway ?? 0.12, col = cols(o); samplePath(o.path || o.points, P);
    S.begin('silk', false, { ...col, int: o.int ?? 1.6, k: o.k ?? 1, T, N: [o.freq ?? 9, 1, 0.12, 0.12], cov: o.cov ?? 0.35, order: o.order ?? 11 });
    for (let m = 0; m < (o.layers ?? 2); m++) S.add(80, (u, i, q) => { const x = lerp(g[0], g[1], u) * n, j = Math.min(n - 1, Math.floor(clamp(x, 0, n))), f = clamp(x, 0, n) - j; q.p.lerpVectors(P[j], P[j + 1], f); d.copy(P[j + 1]).sub(P[j]).normalize(); const y = x / n;
      up.set(Math.sin(y * 9 + T * 0.9 + m * 2) * 0.8, 1, Math.cos(y * 7 - T * 0.7 + m) * 0.8); s.crossVectors(d, up).normalize(); up.crossVectors(s, d); const tw = Math.sin(y * 6.5 - T * 0.8 + m * 1.7) * 1.3; q.s.copy(up).multiplyScalar(Math.cos(tw)).addScaledVector(s, Math.sin(tw)); q.p.addScaledVector(up, Math.sin(y * 11 - T * 1.6 + m * 2.4) * sway * (0.3 + y)).addScaledVector(s, Math.cos(y * 8 - T * 1.2 + m) * sway * (0.3 + y)); q.w = w * (m ? 0.5 : 1) * Math.sin(Math.PI * clamp(u * 0.94 + 0.03)) ** 0.4; q.k = m ? 0.6 : 1; }, m * 0.43 + (o.seed || 0)); S.end();
  });
});

// ———————————————————————————————— 圆盘：冲击环、放射光芒、闪光
let discGeo; export const getDisc = () => (discGeo ??= new THREE.PlaneGeometry(2, 2));
const KIND = { ring: 0, rays: 1, flash: 2 };
const discMat = () => glowMat({
  uniforms: { dKind: { value: 0 }, dC0: c3(), dC1: c3(), dC2: c3(), dP: { value: new THREE.Vector4() }, dT: { value: 0 }, dS: { value: 0 } }, decl: 'uniform float dKind,dT,dS; uniform vec3 dC0,dC1,dC2; uniform vec4 dP;',
  fs: /* glsl */`
  vec2 q=vUv*2.-1.; float r=length(q), a=atan(q.y,q.x+1e-6); vec2 dir=q/max(r,1e-4);
  if(dKind<.5){ /* 冲击环：dP.x 半径 .y 厚度 .z 毛边。前沿像刀口一样利，后面拖着被气浪拉成丝的一层，圆周上明暗不匀 */
    float n=vnoise(vec3(dir*2.1,dS*7.+dT*.4)), n2=vnoise(vec3(dir*21.,dS*3.+r*2.2)), n4=vnoise(vec3(dir*6.,dS*5.)); float R=dP.x*(1.+(n-.5)*.028*dP.z); float w=dP.y; float d=(r-R)/w; float am=max(mix(1.,.2+2.*n4*n4,dP.z),.08);
    float ln=exp(-d*d*(d>0.?49.:10.2)); float back=step(d,0.)*exp(d*(.55+1.5*n2*dP.z))*(.35+.9*n2*n2); float hal=exp(-abs(d)*1.5)*.10;
    col=(dC0*ln*.85+mix(dC2,dC1,clamp(1.+d*.35,0.,1.))*back*.42+dC2*hal)*am*smoothstep(1.,.94,r); cov=clamp(back*.8+ln*.4,0.,1.)*dP.w*smoothstep(1.,.93,r);
  } else if(dKind<1.5){ /* 放射光芒：两组不同疏密的光片相乘着转 */
    float t=dT; float s1=vnoise(vec3(dir*dP.x*.5,dS+t*.11)), s2=vnoise(vec3(mat2(cos(t*.07),sin(t*.07),-sin(t*.07),cos(t*.07))*dir*dP.x,dS+3.-t*.09)), s3=vnoise(vec3(dir*dP.x*3.1,t*.2+9.)); float b=pow(clamp(s1*.62+s2*.55,0.,1.),dP.y)*(.65+.7*s3); float f=pow(max(1.-r,0.),1.6)*smoothstep(dP.z*.6,dP.z*1.5+.02,r); float g=exp(-r*r*14.)*dP.w; col=mix(dC2,dC1,clamp(1.-r*1.1,0.,1.))*b*f*1.6+dC0*(b*f*f*.9+g);
  } else { /* 命中闪光：不规则的星芒 */
    float s=pow(vnoise(vec3(dir*5.,dS*5.)),3.)*1.8+pow(vnoise(vec3(dir*17.,dS*2.)),4.)*1.3; float R=.12+s*dP.x; float c=exp(-r*r*59.); float sp=smoothstep(R,R*.1,r)*pow(max(1.-r,0.),1.5); col=dC0*(c*1.5+sp*1.2)+dC1*(sp*.7+exp(-r*r*20.)*.8)+dC2*exp(-r*r*7.)*.3*smoothstep(1.,.6,r);
  }`,
});
export class Disc {
  constructor(order = 11) { this.mat = discMat(); this.u = this.mat.uniforms; this.root = new THREE.Mesh(getDisc(), this.mat); this.root.frustumCulled = false; this.root.renderOrder = order; }
  /** dir: 法线；省略=朝向相机 */
  set({ kind = 'ring', pos, dir, r = 1, col, int = 1, k = 1, P = [0.5, 0.1, 1, 0], T = 0, seed = 0, spin = 0, lift = 0 }, c) {
    const u = this.u; u.dKind.value = KIND[kind]; setC(u.dC0, col.hot, int); setC(u.dC1, col.mid, int); setC(u.dC2, col.edge, int); u.dP.value.set(...P); u.dT.value = T; u.dS.value = seed; u.uK.value = k; place(this.root, c, pos, dir, r, spin, lift); this.root.visible = k > 0.0005; return this;
  }
}
const _n = V(), _q = new THREE.Quaternion(), _zz = V(0, 0, 1), _M = new THREE.Matrix4(), _o = V();
/** 把一个 XY 平面的面片摆到 pos，法线 dir（省略则朝相机）。lift：朝相机方向挪一点，避免与角色穿插 */
export function place(m, c, pos, dir, r, spin = 0, lift = 0) {
  pt(pos, m.position); const cam = c?.stage.camPos;
  if (dir) { pt(dir, _n).normalize(); _q.setFromUnitVectors(_zz, _n); m.quaternion.copy(_q); if (Math.abs(_n.y) < 0.95) { _M.lookAt(_n, _o, V(0, 1, 0)); m.quaternion.setFromRotationMatrix(_M); } }
  else if (cam) { _M.lookAt(cam, m.position, c.stage.camUp); m.quaternion.setFromRotationMatrix(_M); }
  if (spin) m.quaternion.multiply(_q.setFromAxisAngle(_zz, spin)); if (lift && cam) m.position.addScaledVector(_n.copy(cam).sub(m.position).normalize(), lift);
  if (Array.isArray(r)) m.scale.set(r[0], r[1], 1); else m.scale.set(r, r, 1);
}
defineFx('rays2d', () => { const D = new Disc(-5); return combo({ D }, (o, c) => { const T = o.t === undefined ? c.T : o.t; D.root.renderOrder = o.order ?? 3; D.set({ kind: 'rays', pos: o.pos, dir: o.dir, r: o.r ?? 4, col: cols(o), int: o.int ?? 1.2, k: o.k ?? 1, P: [o.freq ?? 9, o.sharp ?? 2.6, o.hole ?? 0, o.core ?? 0.25], T: T * (o.speed ?? 1), seed: o.seed || 0 }, c); }); });

// ———————————————————————————————— 敦煌纹样光阵：头光/背光、藻井
const sacredMat = () => glowMat({
  uniforms: { hKind: { value: 0 }, hOpen: { value: 1 }, hT: { value: 0 }, hPaint: { value: 0.35 }, hC0: c3(), hC1: c3(), hC2: c3(), hInt: { value: 1 }, hAsp: { value: 1 }, hFlame: { value: 1 } },
  decl: /* glsl */`uniform float hKind,hOpen,hT,hPaint,hInt,hAsp,hFlame; uniform vec3 hC0,hC1,hC2;
const float PI=3.14159265; float px;
const vec3 AZ=vec3(.013,.095,.215), GR=vec3(.05,.22,.135), RD=vec3(.46,.034,.014), OC=vec3(.38,.092,.022), IV=vec3(.86,.79,.64);
vec2 rt(vec2 p,float a){ float c=cos(a),s=sin(a); return vec2(c*p.x-s*p.y,s*p.x+c*p.y); }
float ln(float d,float w){ float w2=max(w,px*.75); return (1.-smoothstep(w2-px,w2+px,abs(d)))*min(1.,w/w2+.15); }
float fl(float d){ return 1.-smoothstep(-px,px,d); }
/* 扇形重复：返回以扇区中线为 x=0 的弧长坐标 (x, r) 与扇区号 */
vec3 sec(vec2 p,float n,float ph){ float r=length(p), a=atan(p.y,p.x)+ph; float w=2.*PI/n; float i=floor(a/w+.5); float b=a-i*w; return vec3(b*r,r,i); }
/* 莲瓣：底 r0、尖 r1、半宽 w 的有向距离（近似） */
float petal(vec2 q,float r0,float r1,float w){ float h=clamp((q.y-r0)/(r1-r0),0.,1.); float W=w*pow(max(sin(PI*min(1.,.16+h*.84)),0.),.62)*(1.-pow(h,5.)*.9); float d=abs(q.x)-W; return max(d,max(r0-q.y,q.y-r1)); }
/* 涡卷：线宽约 1/6 的对数螺线 */
float curl(vec2 q,float R,float s){ float r=length(q); float a=atan(q.y,q.x*s); float f=abs(fract(1.9*sqrt(r/R)*1.6-a/(2.*PI))-.5); return (f-.30)*R*.35+smoothstep(R*.92,R*1.02,r)*R; }
void add(inout vec3 c,inout float g,vec3 paint,float area,float line,float e){ c=mix(c,paint,area); g=max(g,line*e); }`,
  fs: /* glsl */`
  vec2 q=vUv*2.-1.; q.y*=hAsp; px=max(length(fwidth(q))*.62,1e-5); vec3 c=vec3(0.); float g=0., m=0., tw=hT; float r;
  if(hKind<.5){
    /* 身光把上半撑尖成桃形 */
    r=length(q); float up=max(q.y,0.)/max(r,1e-3); float bnd=.80;
    float disc=fl(r-bnd); float o1=hOpen*1.18;
    /* 1 莲心 */ { vec3 s=sec(q,16.,tw*.10); float d=petal(s.xy,.16,.335,.052); float d2=petal(sec(q,16.,tw*.10+PI/16.).xy,.18,.325,.05); float k=step(r,.345)*smoothstep(.1,.2,o1-r+.02);
      vec3 pc=mod(s.z,2.)<.5?RD:GR; vec3 z=AZ; float gg=0.; add(z,gg,OC*1.2,fl(d2),ln(d2,.0022),.6); add(z,gg,pc*(.5+3.*max(r-.16,0.)),fl(d),ln(d,.0032),1.); add(z,gg,IV*.6,fl(d+.02)*fl(abs(s.x)-.006),ln(d+.018,.0016),.55); float hole=smoothstep(.10,.20,r); c=mix(c,z,k*hole); g=max(g,gg*k*hole); g=max(g,ln(r-.345,.0045)); }
    /* 2 连珠 */ { vec3 s=sec(q,56.,-tw*.16); float d=length(vec2(s.x,s.y-.375))-.0115; float k=step(.345,r)*step(r,.405)*smoothstep(0.,.08,o1-r); vec3 z=RD*.8; float gg=0.; add(z,gg,IV,fl(d),ln(d,.002),.9); gg=max(gg,fl(d)*.55); c=mix(c,z,k); g=max(g,gg*k); g=max(g,ln(r-.405,.004)*step(.02,o1-r)); }
    /* 3 忍冬卷草：波状主茎，波谷里一大卷，外侧反向小卷，茎上出叶 */ { float N=18.; vec3 s=sec(q,N,-tw*.07); float R0=.482; float w=2.*PI*R0/N; float sg=mod(s.z,2.)<.5?1.:-1.; float y=(s.y-R0)*sg; float xx=s.x/s.y*R0; float stem=y+.036*cos(xx/w*PI);
      vec2 qc=vec2(xx,y-.014); float cv=curl(qc,.046,1.); float R=length(qc); float cr2=abs(R-.046)-.0; float gg=0.; vec3 z=mix(AZ*.6,AZ*1.5,smoothstep(.405,.56,r)); float lf=1.; vec3 lc=GR*1.5;
      for(int i=0;i<5;i++){ float an=(float(i)-2.)*.62; vec2 v=rt(vec2(xx,y-.014),an); lf=min(lf,petal(vec2(v.x-.006,v.y),.040,.076,.0125)); }
      vec2 e2=vec2(abs(xx)-w*.5,y+.044); float d3=petal(vec2(e2.x,-e2.y),-.034,.022,.013), d4=min(petal(rt(vec2(e2.x,-e2.y),.75),-.034,.018,.010),petal(rt(vec2(e2.x,-e2.y),-.75),-.034,.018,.010));
      add(z,gg,OC*1.5,fl(d4),ln(d4,.0018),.75); add(z,gg,RD,fl(d3),ln(d3,.0022),.9); add(z,gg,lc,fl(lf),ln(lf,.0022),.85); add(z,gg,GR*.6,fl(R-.040),ln(R-.040,.0024),.9); add(z,gg,IV*.8,fl(cv)*step(R,.036),ln(cv,.0022)*step(R,.038),.9); gg=max(gg,ln(stem,.0030)*step(.042,R)*.9);
      float k=step(.405,r)*step(r,.56)*smoothstep(0.,.08,o1-r); c=mix(c,z,k); g=max(g,gg*k); g=max(g,ln(r-.56,.004)*step(.02,o1-r)); g=max(g,ln(r-.572,.0016)*.7*step(.02,o1-r)); }
    /* 4 半团花 */ { float N=20.; float k=step(.572,r)*step(r,.735)*smoothstep(0.,.08,o1-r); vec3 z=OC*.75; float gg=0.; for(int i=0;i<2;i++){ float fi=float(i); vec3 s=sec(q,N,tw*.085+fi*PI/N); vec2 h=vec2(s.x,i==0?s.y-.572:.735-s.y); float R=length(h); float a=atan(h.x,h.y); float lob=.078+.010*abs(sin(a*3.5)); float d=R-lob; float d2=R-.052-.006*abs(sin(a*3.5+PI*.5)); float d3=R-.024; vec3 A=i==0?RD:GR, B=i==0?IV*.8:AZ*1.7; add(z,gg,A,fl(d),ln(d,.0028),1.); add(z,gg,B,fl(d2),ln(d2,.002),.75); add(z,gg,OC*1.8,fl(d3),ln(d3,.0024),.9); gg=max(gg,ln(sin(a*7.)*.02,.0015)*step(.055,R)*step(R,.076)*.5); }
      c=mix(c,z,k); g=max(g,gg*k); g=max(g,ln(r-.735,.004)*step(.02,o1-r)); }
    /* 5 小珠与外轮 */ { vec3 s=sec(q,96.,-tw*.05); float k=step(.735,r)*step(r,.772)*smoothstep(0.,.08,o1-r); float d=length(vec2(s.x,s.y-.754))-.0072; vec3 z=AZ*.9; float gg=0.; add(z,gg,IV,fl(d),0.,1.); gg=max(gg,fl(d)*.8); c=mix(c,z,k); g=max(g,gg*k); g=max(g,ln(r-.774,.0055)*step(.02,o1-r)); m=max(m,step(r,.774)); }
    /* 6 火焰纹：三层错开的焰舌，舌尖顺着一个方向甩，边上勾金 */
    { float fr=(r-.774)/(.226*hFlame); float on=step(0.,fr)*smoothstep(0.,.1,o1-.8); float lay=0.; for(int i=0;i<3;i++){ float fi=float(i); float n=26.-fi*3.; float a=atan(q.y,q.x)+tw*(.05-.03*fi)+fi*.13; float sw=fr*(.10+.04*sin(tw*1.3+a*5.+fi*2.)); float x=(a+sw*.9+.012*sin(fr*9.-tw*3.+a*13.))*n/(2.*PI); float id=floor(x); float f=fract(x)-.5; float hh=h11(mod(id,n)*7.3+fi*31.); float H=(.55+.42*hh+.10*sin(tw*(1.6+hh)+hh*40.))*(1.-.16*fi)*(1.+.35*up*up); float y=clamp(fr/H,0.,1.); float W=.5*pow(max(1.-y,0.),.85)*(1.-.38*sin(y*PI)*(.6+.4*hh)); float d=(abs(f+.10*sin(y*5.+hh*6.-tw*2.)*y)-W)*(.55/n*6.28*.9); float in1=fl(d)*step(fr,H)*on; vec3 pc=i==0?mix(vec3(1.1,.52,.10),RD*1.1,smoothstep(0.,.8,y)):(i==1?mix(RD,OC*.6,y):mix(GR*.8,AZ*1.2,y)); if(lay<.5){ c=mix(c,pc,in1); m=max(m,in1*(1.-y*.35)); g=max(g,ln(d,.0026)*step(fr,H*1.01)*on*(1.-.45*fi)*(1.-y*.3)); } lay=max(lay,in1); } }
    m*=smoothstep(.09,.2,r);
    float sweep=pow(.5001+.5*cos(atan(q.y,q.x)*2.-tw*.5),6.); g*=.62+.75*sweep; float bloom=exp(-abs(r-.774)*13.)*.10+exp(-abs(r-.345)*22.)*.05; vec3 gl=mix(hC1,hC0,clamp(g*.55+sweep*.25,0.,1.));
    col=hInt*(gl*g*1.5+hC1*bloom*disc*smoothstep(.1,.3,r)*hOpen)+c*m*hPaint*(.75+.5*sweep)*mix(vec3(1.),hC1,.25); cov=m*min(hPaint*1.1,.92);
  } else {
    /* 藻井：叠涩方井，逐层转 45°，正中莲花，外圈垂幔 */
    r=length(q); float o1=hOpen; vec3 z; float gg=0.;
    { /* 外圈：两层覆莲瓣 + 连珠 */ float k=step(.80,r)*step(r,.992)*smoothstep(0.,.12,o1*1.15-r); vec3 s1=sec(q,36.,-tw*.05), s2=sec(q,36.,-tw*.05+PI/36.); float d1=petal(s1.xy,.83,.965,.078), d2=petal(s2.xy,.85,.985,.078); z=vec3(0.); float md=mod(s1.z,3.); vec3 pc=md<.5?RD*.8:(md<1.5?GR*.8:AZ*1.4);
      float ar=0.; add(z,gg,OC*.7,fl(d2),ln(d2,.0026),.7); ar=fl(d2); add(z,gg,pc*(.45+smoothstep(.83,.96,r)),fl(d1),ln(d1,.0032),1.); add(z,gg,IV*.5,fl(d1+.028),ln(d1+.026,.0018),.6); ar=max(ar,fl(d1)); vec3 sb=sec(q,72.,tw*.05); float bd=length(vec2(sb.x,sb.y-.8165))-.0085; float bn=step(r,.833); z=mix(z,RD*.5,bn); ar=max(ar,bn); gg=mix(gg,fl(bd)*.8+ln(r-.833,.003),bn);
      c=mix(c,z,k); g=max(g,gg*k); m=max(m,k*ar); g=max(g,ln(r-.80,.0045)*smoothstep(0.,.1,o1*1.15-r)); }
    { /* 圆内四个弓形：石青地，涡卷云 */ float k=fl(r-.80)*smoothstep(0.,.15,o1*1.3-.8); vec2 p=rt(q,tw*.025); vec2 e=abs(p.x)>abs(p.y)?vec2(p.y,abs(p.x)):vec2(p.x,abs(p.y)); vec3 z1=AZ*(.30+.5*smoothstep(.55,.8,r)); float g1=0.; for(int i=0;i<3;i++){ float fi=float(i)-1.; vec2 h=vec2(e.x-fi*.17*(i==1?0.:1.),e.y-(i==1?.678:.655)); float R=i==1?.082:.066; float cv=curl(h,R,fi>.5?-1.:1.); add(z1,g1,i==1?RD*.7:GR*.8,fl(length(h)-R),ln(length(h)-R,.0026),.8); add(z1,g1,IV*.5,fl(cv)*step(length(h),R*.86),ln(cv,.0022)*step(length(h),R*.88),.7); }
      c=mix(c,z1,k); g=mix(g,max(g,g1),k); m=max(m,k); }
    float S=.80; for(int i=0;i<4;i++){ float fi=float(i); vec2 p=rt(q,tw*.025+fi*PI*.25); float H=S*.7071; float b=max(abs(p.x),abs(p.y))-H; float in1=fl(b)*smoothstep(0.,.15,o1*1.3-S);
        vec2 ap=abs(p); /* 岔角：角尖出半朵团花，层层花瓣 */ vec2 cr=vec2(H)*.93-ap; float R=length(cr); float aa=atan(cr.y,cr.x); float fw=H*.40; float d=R-fw*(1.+.07*abs(cos(aa*6.))-.07); float dd2=R-fw*.70*(1.+.10*abs(sin(aa*6.))-.05), d3=R-fw*.40; vec3 bg=i==0?RD*.42:(i==1?AZ*.8:(i==2?GR*.45:RD*.4)); vec3 z2=bg*(.6+.6*vnoise(vec3(p*9.,fi))); float g2=0.;
        add(z2,g2,i==1?RD*.75:AZ*1.1,fl(d),ln(d,.0028),1.); add(z2,g2,i==1?GR*.8:GR*1.1,fl(dd2),ln(dd2,.0022),.8); add(z2,g2,OC*1.5,fl(d3),ln(d3,.0024),.9); g2=max(g2,ln(sin(aa*12.)*R*.09,.0014)*step(fw*.42,R)*step(R,fw*.68)*.45); add(z2,g2,IV*.8,fl(R-fw*.16),ln(R-fw*.16,.002),.8);
        /* 边框：联珠窄边 */ float e=-b; float bx=(ap.x>ap.y?p.y:p.x); float bw=H*.085; float fr=step(e,bw); float cel=bw*1.15; vec2 bq=vec2((fract(bx/cel)-.5)*cel,e-bw*.5); float bd=length(bq)-bw*.24; z2=mix(z2,OC*.55,fr); g2=mix(g2,fl(bd)*.7,fr); g2=max(g2,ln(e-bw,.0026)*.9); g2=max(g2,ln(b,.0045)*1.1);
        c=mix(c,z2,in1); g=mix(g,g2,in1); g=max(g,ln(b,.0045)*smoothstep(0.,.15,o1*1.3-S)); m=max(m,in1); S=H; }
    { /* 莲心 */ float R0=S*.99; float k=fl(r-R0)*smoothstep(0.,.1,o1*2.-.2); vec3 z3=AZ*.55; float g3=ln(r-R0*.97,.004); vec3 s=sec(q,12.,tw*.12); vec3 s2=sec(q,12.,tw*.12+PI/12.); float d=petal(s.xy,R0*.30,R0*.90,R0*.20), d2=petal(s2.xy,R0*.34,R0*.93,R0*.2); add(z3,g3,GR,fl(d2),ln(d2,.002),.8); add(z3,g3,mix(IV,RD,smoothstep(R0*.8,R0*.35,r)),fl(d),ln(d,.003),1.); vec3 s4=sec(q,8.,-tw*.2); float d4=petal(s4.xy,R0*.06,R0*.36,R0*.12); add(z3,g3,OC*1.8,fl(r-R0*.38),ln(r-R0*.38,.003),1.); add(z3,g3,RD*1.2,fl(d4),ln(d4,.002),.9); add(z3,g3,IV,fl(r-R0*.10),ln(r-R0*.1,.0025),1.); c=mix(c,z3,k); g=mix(g,g3,k); }
    float sweep=pow(.5001+.5*cos(r*9.-tw*1.4),5.); g*=.55+.85*sweep; vec3 gl=mix(hC1,hC0,clamp(g*.5+sweep*.3,0.,1.)); col=hInt*(gl*g*1.5+hC1*exp(-r*r*9.)*.10*hOpen)+c*m*hPaint*(.7+.6*sweep); cov=m*min(hPaint*1.1,.92);
  }`,
});
const sacred = (kind) => (stage) => {
  const m = sacredMat(), M = new THREE.Mesh(getDisc(), m), u = m.uniforms; M.frustumCulled = false; const E = new Emitter(stage, { n: 70, shape: 'ring', life: [1.6, 3.6], speed: [0.05, 0.35], cone: 90, radial: 0.8, curl: 0.12, sprite: 'glow', size: [0.004, 0.016], colors: [0xfff0cc, 0xffc25a, 0xd8702a], int: 5, fade: [0.15, 0.5], twinkle: 0.7 });
  const D = { root: M }; const F = V();
  return combo({ D, E }, (o, c) => {
    const T = o.t === undefined ? c.T : o.t, col = cols(o, 'gold'), r = o.r ?? (kind ? 3 : 0.8); u.hKind.value = kind; u.hOpen.value = clamp(o.open ?? 1); u.hT.value = T * (o.speed ?? 1) + (o.seed || 0); u.hPaint.value = o.paint ?? 0.6; setC(u.hC0, col.hot); setC(u.hC1, o.mid ?? 0xffb84a); u.hInt.value = o.int ?? 1.5; u.hFlame.value = o.flame ?? 1; u.uK.value = o.k ?? 1;
    const asp = o.tall ?? 1; u.hAsp.value = 1; place(M, c, o.pos, o.dir, asp === 1 ? r : [r, r * asp], o.spin || 0, o.lift ?? 0); M.renderOrder = o.order ?? 4; M.visible = (o.k ?? 1) > 0.0005 && u.hOpen.value > 0.001;
    F.set(0, 0, 1).applyQuaternion(M.quaternion); E.set({ pos: M.position, dir: F, area: r * 0.8 * u.hOpen.value, tube: r * 0.06, size: [0.004 * r ** 0.5, 0.016 * r ** 0.5], speed: [0.05 * r, 0.3 * r], k: (o.k ?? 1) * (o.motes ?? 0.8) * u.hOpen.value, t: o.t }, c);
  });
};
defineFx('halo', sacred(0));
defineFx('mandala', sacred(1));

defineFx('ring', (stage) => { // 法宝圈：真金属圈 + 滚动的铭纹光 + 残影光带
  const g = new THREE.TorusGeometry(1, 0.055, 18, 128), M = mesh(g, mat({ color: 0xd9a441, metalness: 1, roughness: 0.24, uniforms: { gK: { value: 0 } }, decl: 'uniform float gK;', surf: 'vec2 q=vec2(uv.x*44.,uv.y*4.); float y=yunwen(q)*lod(40.); s.h=y*.004; s.rough=mix(.2,.42,y); s.col*=mix(1.,.62,y); float w=pow(.5+.5*sin(uv.x*6.2831853*2.-uTime*5.),4.); s.emit+=vec3(2.6,1.15,.26)*gK*(y*(.25+1.6*w)+.10);' }));
  M.frustumCulled = false; const S = new Strip(400), X = V(), Y = V(), Z = V(), Q0 = new THREE.Quaternion(), E = new Emitter(stage, { n: 70, shape: 'ring', life: [0.4, 1.2], speed: [0.1, 0.8], cone: 90, radial: 0.7, grav: 0.4, curl: 0.1, sprite: 'spark', stretch: 0.03, size: [0.003, 0.010], int: 8, fade: [0.02, 0.6], twinkle: 0.5 });
  return combo({ M: { root: M }, S, E }, (o, c) => {
    const T = o.t === undefined ? c.T : o.t, r = o.r ?? 0.5, k = o.k ?? 1, th = o.thick ?? 1, col = cols(o); place(M, c, o.pos, o.dir || [0, 0, 1], r, (o.spin ?? 0) * T); M.scale.set(r, r, r * th); if (th !== 1) M.scale.z = r * th; M.material.userData.u.gK.value = (o.glow ?? 0.8) * k; M.visible = o.metal !== false;
    X.set(1, 0, 0).applyQuaternion(M.quaternion); Y.set(0, 1, 0).applyQuaternion(M.quaternion); Z.set(0, 0, 1).applyQuaternion(M.quaternion);
    S.begin('comet', true, { ...col, int: o.int ?? 2.4, k: k * (o.glow ?? 0.8), T, N: [10, 1.5, 0, 0] }); for (let m = 0; m < 3; m++) S.add(56, (u, i, q) => { const a = (u * 0.92 + m / 3) * TAU + T * (o.flow ?? 5), R = r * (1.05 + 0.05 * Math.sin(u * 9 + T * 6 + m)); q.p.copy(M.position).addScaledVector(X, Math.cos(a) * R).addScaledVector(Y, Math.sin(a) * R); q.w = r * 0.15 * (0.4 + 0.6 * u); q.k = 0.7; }, m * 0.3); S.end();
    E.set({ pos: M.position, dir: Z, area: r, tube: r * 0.05, k: k * (o.sparks ?? 0.7), colors: [col.hot, col.mid, col.edge], t: o.t }, c);
  });
});

defineFx('stream', (stage) => { // 星流：光粒沿控制点流动；targets + conv 可聚成点阵（人形）
  const E = new Emitter(stage, { n: 1800, life: [2.4, 4.2], sprite: 'glow', stretch: 0, size: [0.006, 0.024], colors: [0xfff0cc, 0xffc25a, 0xe0702a], int: 5, fade: [0.1, 0.25], twinkle: 0.55, curl: 0.06, curlF: 1.1, taper: [0.5, 0.14, 0.3] }), S = new Strip(900), G = new Emitter(stage, { n: 60, life: [2.4, 4.2], sprite: 'star', size: [0.03, 0.09], int: 5, fade: [0.15, 0.35], twinkle: 0.8, curl: 0.06, taper: [0.5, 0.14, 0.3] });
  const P = Array.from({ length: 65 }, () => V());
  return combo({ E, G, S }, (o, c) => {
    const k = o.k ?? 1, col = cols(o), cs = o.colors || [col.hot, col.mid, col.edge], base = { ...o, k, colors: cs, key: undefined, int: o.int ?? 5 }; delete base.path; delete base.points; S.off();
    if (o.targets) { const conv = clamp(o.conv ?? 0); E.set({ ...base, burst: true, at: 0, over: 1e4, t: 1e4 + 1 + c.T, life: [1.2e4, 1.2e4], fade: [0, 0], wind: 0, colors: o.colors || [col.hot, col.mid, col.mid], shape: 'ball', area: o.area ?? 3, stretch: 0, pos: o.pos, targets: o.targets, targetScale: o.scale ?? 1, conv, delay: o.delay ?? 0.7, curl: 0.35 * (1 - conv) ** 1.3 + 0.004, curlS: 0.15, curlF: 0.7, twinkle: 0.55, grow: [1, 1, 1], n: o.n ?? 2600, size: o.size || [0.005, 0.015] }, c); E.u.eCurl.value.x = 0.35 * (1 - conv) ** 1.3 + 0.004; G.root.visible = false; return; }
    const f = o.path || o.points || [[-3, 1, 0], [0, 2, 0], [3, 1, 0]]; E.set({ ...base, flow: f }, c); G.set({ flow: f, taper: o.taper || [0.5, 0.14, 0.3], life: o.life || [2.4, 4.2], colors: [cs[0]], k: k * (o.stars ?? 0.7), at: o.at, until: o.until, seed: (o.seed || 0) + 5, t: o.t }, c);
    const n = P.length - 1, T = o.t === undefined ? c.T : o.t; if (o.glow !== 0) { samplePath(f, P); S.begin('comet', true, { ...col, int: 1.1 * (o.glow ?? 1), k, T, N: [16, 3, 0, 0] }); const tp = o.taper || [0.5, 0.14, 0.3];
      for (let m = 0; m < 6; m++) S.add(n, (u, i, q) => { q.p.copy(P[i]); const w = u < 0.5 ? lerp(tp[0], tp[1], smooth(u * 2)) : lerp(tp[1], tp[2], smooth(u * 2 - 1)), a = m * 2.4 + u * (5 + m) - T * 0.35 * (1 + m * 0.2), r = w * (0.25 + 0.6 * hash(m + 3)); q.p.x += Math.cos(a) * r; q.p.y += Math.sin(a * 1.3 + m) * r; q.p.z += Math.sin(a) * r; q.w = 0.03 + w * 0.18; q.k = 0.8 * Math.sin(Math.PI * u) ** 0.6 * smooth((1 - u) * 6); }, m * 0.29); S.end(); }
  });
});
