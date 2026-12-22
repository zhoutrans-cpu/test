// 第五幕（下）让让，我回家　5-7 至 5-11
import * as THREE from 'three';
import '../fx/index.js';
import '../cast/wukong.js';
import '../cast/erlang.js';
import '../cast/laojun.js';
import '../cast/xianguan.js';
import { DUN_AT } from '../cast/tianbing.js';
import '../cast/taibai.js';
import '../cast/yudi.js';
import '../sets/yunyuan.js';
import '../sets/bagualu.js';
import '../sets/kit/yinhe.js';
import { yOf, phiOf, camPhi, camAt, footAt, BREAK, SLAB, GUAN, COLS, ROD } from '../sets/cengtian.js';
import { tileToss } from '../sets/lingxiao.js';
import { defineFx } from '../engine/registry.js';
import { fx as fxMat, mat, mesh } from '../engine/mat.js';
import { at, kf, clamp, lerp, smooth, V, hit, win, wob, hash, DEG } from '../lib/util.js';
import { wk, blink, idle, sneeze, DIAN_A, cv, mixCam, taibai } from './common.js';

// ———————————————————————————————— 小工具
/** 速度表积分：speed = [[秒, 速度], …] 折线，返回从第一格到 t 走过的量。坠落的快慢、变速的时间都靠它，既连续又是纯函数 */
const travel = (t, ks) => { let s = 0; if (t < ks[0][0]) return (t - ks[0][0]) * ks[0][1]; for (let i = 1; i < ks.length; i++) { const [a, va] = ks[i - 1], [b0, vb] = ks[i], q = Math.min(t, b0) - a; if (q <= 0) return s; s += q * (va + ((vb - va) * q) / (b0 - a) / 2); } const n = ks.length - 1; return s + Math.max(0, t - ks[n][0]) * ks[n][1]; };
/** 不管身子怎么翻，把“两眼之间”搬到世界点 p（先摆好姿势再调用） */
const eyeTo = (w, p) => { const e = w.point('eye'), q = w.w.p; return w.at(q.x + p.x - e.x, q.y + p.y - e.y, q.z + p.z - e.z); };

/** 过点且每点指定斜率的平滑曲线：ks = [[秒, 值, 斜率], …]。5-10 的变速时间用它：说话时慢，三句之间猛冲，速度始终连续 */
const herm = (t, ks) => { let i = 0; while (i < ks.length - 2 && t >= ks[i + 1][0]) i++; const [a, p0, m0] = ks[i], [b0, p1, m1] = ks[i + 1], h = b0 - a, x = (t - a) / h; if (x <= 0) return p0 + (t - a) * m0; if (x >= 1) return p1 + (t - b0) * m1; const x2 = x * x, x3 = x2 * x; return (2 * x3 - 3 * x2 + 1) * p0 + (x3 - 2 * x2 + x) * h * m0 + (3 * x2 - 2 * x3) * p1 + (x3 - x2) * h * m1; };
/** 5-7 下坠的快慢：选择那一刻慢下来，扑出去又快，抱住时整个世界停住 */
const FALL = [[0, 15], [0.7, 13], [1.0, 5], [1.62, 4], [1.95, 17], [2.4, 20], [2.6, 0.5], [3.3, 0.3]];
const travelV = (t) => kf(t, FALL.map(([a, v]) => [a, v, 'lin']));

/** 风线：钉在世界里的一场细尘，人飞过去就拉成竖线。p 镜头位置，r [内,外] 半径，h 盒高，v 竖直速度（米/秒，决定拉多长），k 强弱 */
defineFx('a5b_fengxian', () => {
  const N = 340, g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 2), A = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) A[i] = hash(i * 1.7 + 3); g.index = q.index; for (const k in q.attributes) g.setAttribute(k, q.attributes[k]); g.setAttribute('aA', new THREE.InstancedBufferAttribute(A, 4)); g.instanceCount = N;
  const u = { uP: { value: V() }, uR: { value: new THREE.Vector4(1, 5, 16, 0) }, uC: { value: new THREE.Color() } };
  const m = fxMat({ add: true, side: THREE.DoubleSide, fog: 0, uniforms: u, vdecl: 'attribute vec4 aA; uniform vec3 uP; uniform vec4 uR; varying float vD;', decl: 'uniform vec3 uC; varying float vD;',
    vs: 'float a=aA.x*6.2831853, rr=mix(uR.x,uR.y,sqrt(aA.y)); float y=mod(aA.z*uR.z-uP.y,uR.z)-uR.z*.5; vec3 c=uP+vec3(sin(a)*rr,y,cos(a)*rr); vec3 v=normalize(cameraPosition-c); vec3 sd=normalize(cross(vec3(0.,1.,0.),v)+vec3(1e-4,0.,0.)); float L=.012+abs(uR.w)*.017*(.5+aA.w); p=c+sd*position.x*(.0022+.0018*aA.w)*(.6+rr*.35)+vec3(0.,1.,0.)*position.y*L; vD=smoothstep(uR.z*.5,uR.z*.3,abs(y))*smoothstep(uR.x*.6,uR.x*1.3,length(cameraPosition-c))*(.35+.65*aA.w);',
    fs: 'vec2 q=vUv*2.-1.; col=uC; a=vD*(1.-q.x*q.x)*(1.-smoothstep(.2,1.,abs(q.y)));' }), o3 = mesh(g, m, { cast: false, receive: false, cull: false, order: 7 });
  return { root: o3, reset() {}, set({ p, r = [1, 5], h = 16, v = 10, k = 1, col = 0xffffff }) { u.uP.value.copy(p); u.uR.value.set(r[0], r[1], h, v); u.uC.value.set(col).multiplyScalar(k); o3.visible = k > 0.003; } };
});

/**
 * 捆仙索：一根扭股的细绳，从天上垂下来，照着人身上的胶囊一圈圈缠死——哪儿有胳膊就压着胳膊过，两处之间绷成直线，所以前后自有遮挡。
 * who 捆谁；k 0..1 缠到哪儿；jerk 勒紧那一下亮一下；sky 天上那头的世界点；loose 整个松开几米（刚套下来时用）；avoid {p,r} 绕开的一颗球（桃，从绳间露出来）
 */
defineFx('a5b_suo', () => {
  const NB = 1100, NK = 90, NU = NB + NK, NV = 7, W = NV + 1, NP = (NU + 1) * W, P = new Float32Array(NP * 3), N = new Float32Array(NP * 3), T = new Float32Array(NP * 2), I = []; for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * W + j, b0 = a + W; I.push(a, a + 1, b0, a + 1, b0 + 1, b0); }
  const g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', P, 3], ['normal', N, 3], ['uv', T, 2]]) g.setAttribute(k, new THREE.BufferAttribute(a, n).setUsage(THREE.DynamicDrawUsage)); g.setIndex(I); g.userData.dyn = true;
  const u = { uJ: { value: 0 }, uE: { value: 1 } };
  const m = mat({ color: 0x55658a, roughness: 0.42, metalness: 0.55, rim: 1.2, uniforms: u, decl: 'uniform float uJ,uE;', bump: true, surf: `float far=smoothstep(.2,5.,-uv.x); if(far>.02&&h21(gl_FragCoord.xy+fract(uTime*7.)*61.)<far*far*.96) discard;
    float a=uv.y*3.+uv.x*26., st=abs(fract(a)-.5)*2.; float gv=smoothstep(.62,1.,st), px=fwidth(a); gv=mix(gv,.25,smoothstep(.35,.9,px)); s.h=(1.-st*st)*.0022*(1.-smoothstep(.35,.9,px)); s.ao=1.-.75*gv; s.col*=mix(1.25,.35,gv);
    vec3 v=normalize(cameraPosition-wp); float e=pow(1.-clamp(abs(dot(n,v)),0.,1.),2.2); float run=pow(.5+.5*sin(uv.x*3.6-uTime*5.),5.); s.rim=.5;
    s.emit+=vec3(.50,.72,1.)*uE*((.10+.55*run)*(1.-.8*gv)*.42+e*(.55+1.5*run)+uJ*(.35+1.4*e))*(1.-.6*far);` });
  const o3 = mesh(g, m, { cast: true, receive: true, cull: false }); o3.userData.lod = false; let O = null;
  const A = V(), X = V(), Y = V(), Z = V(), p = V(), q = V(), d = V(), tn = V(), sd = V(), nn = V(), balls = [], C = []; for (let i = 0; i <= NU; i++) C.push(V());
  // 一圈圈怎么走：[转过几圈, 高度（0 髋、1 胸顶）]。上臂两圈，斜着下来，肘腰两圈，再斜着上去压住先前那道，成个叉
  const PATH = [[0, 0.96], [0.5, 0.70], [1.5, 0.62], [2.5, 0.54], [3.35, 0.14], [4.35, 0.04], [5.35, 0.13], [6.25, 0.46], [7.2, 0.72]], TURN = PATH[PATH.length - 1][0];
  const hAt = (n) => kf(n, PATH.map(([a, h]) => [a, h, 'lin'])), hs = (n) => (hAt(n - 0.12) + hAt(n) + hAt(n + 0.12)) / 3;
  return { root: o3, reset() { O = null; }, set(o) { O = o; o3.visible = (o.k ?? 1) > 0.002; },
    commit() { // 人都摆好了才算：胶囊的世界位置这时是准的
      if (!O || !o3.visible) return; const { who: w, k = 1, jerk = 0, sky, loose = 0, int = 1, avoid = null } = O, sc = w.w.sc, cp = w.caps, RR = 0.0105; u.uJ.value = jerk; u.uE.value = int;
      A.fromArray(cp[0].A); Y.fromArray(cp[2].B).sub(A); const H = Y.length(); Y.divideScalar(H); X.copy(w.dir('chest', [1, 0, 0])).addScaledVector(Y, -X.dot(Y)).normalize(); X.addScaledVector(Y, -X.dot(Y)).normalize(); Z.crossVectors(X, Y);
      balls.length = 0; cp.forEach((c, i) => { if (i === 3 || i === 7 || i === 11 || i > 11) return; for (let j = 0; j <= 7; j++) { const f = j / 7; p.set(lerp(c.A[0], c.B[0], f), lerp(c.A[1], c.B[1], f), lerp(c.A[2], c.B[2], f)).sub(A); balls.push([p.dot(X), p.dot(Y), p.dot(Z), (lerp(c.ra, c.rb, f) + (i === 2 ? 0.014 : i === 4 || i === 8 ? 0.016 : i < 2 ? 0.006 : -0.004)) * sc]); } });
      const n0 = clamp(k * 1.12), G = V(sky.x, sky.y, sky.z), put = (n, out) => { const h = hs(n) * H, a = n * Math.PI * 2 + 2.4, cx = Math.cos(a), cz = Math.sin(a); let best = -1e9, bx = 0, bz = 0; for (const [x, y, z, r] of balls) { const dy = h - y; if (Math.abs(dy) >= r) continue; const R = Math.sqrt(r * r - dy * dy), s = x * cx + z * cz + R; if (s > best) { best = s; bx = x + cx * R; bz = z + cz * R; } } if (best < -1e8) { bx = cx * 0.12; bz = cz * 0.10; }
        const e = loose + 0.34 * Math.pow(clamp(1 - (n0 * (TURN + 1.6) - n) / 1.5), 2) + RR * 0.55; out.copy(A).addScaledVector(Y, h + 0.5 * e).addScaledVector(X, bx + cx * e).addScaledVector(Z, bz + cz * e); if (avoid) { d.copy(out).sub(avoid.p); const l = d.length(); if (l < avoid.r) out.addScaledVector(d, avoid.r / l - 1); } return out; };
      put(0, C[NK]); for (let i = 0; i < NK; i++) { const f = 1 - i / NK, ff = f * f; C[i].copy(C[NK]).lerp(G, ff); C[i].x += 0.55 * Math.sin(ff * Math.PI) * (1 - 0.3 * ff); C[i].y -= 0.25 * Math.sin(ff * Math.PI); }
      const nEnd = Math.min(TURN, n0 * (TURN + 0.6)), raw = 700; let last = null, acc = [0]; const Q = (this.Q ??= Array.from({ length: raw + 1 }, () => V())); for (let i = 0; i <= raw; i++) { put((nEnd * i) / raw, Q[i]); if (i) acc.push(acc[i - 1] + Q[i].distanceTo(Q[i - 1])); }
      const L = acc[raw]; for (let i = 1, j = 0; i <= NB; i++) { const s = (L * i) / NB; while (j < raw - 1 && acc[j + 1] < s) j++; C[NK + i].copy(Q[j]).lerp(Q[j + 1], clamp((s - acc[j]) / Math.max(acc[j + 1] - acc[j], 1e-6))); }
      let len = 0; const S0 = []; for (let i = 0; i <= NU; i++) { if (i) len += C[i].distanceTo(C[i - 1]); S0.push(len); } const base = S0[NK]; sd.set(0, 1, 0);
      for (let i = 0; i <= NU; i++) { tn.copy(C[Math.min(NU, i + 1)]).sub(C[Math.max(0, i - 1)]).normalize(); sd.addScaledVector(tn, -sd.dot(tn)); if (sd.lengthSq() < 1e-6) sd.set(1, 0, 0).addScaledVector(tn, -tn.x); sd.normalize(); nn.crossVectors(tn, sd); const ln = S0[i] - base, tip = 1 - 0.8 * smooth((i / NU - 0.985) / 0.015), R = RR * sc * tip * (1 + 0.6 * jerk * Math.max(0, Math.sin(ln * 4)) * 0.2);
        for (let j = 0; j <= NV; j++) { const a = (j / NV) * Math.PI * 2, x = Math.cos(a), y = Math.sin(a), v = i * W + j; q.copy(sd).multiplyScalar(x).addScaledVector(nn, y); N[v * 3] = q.x; N[v * 3 + 1] = q.y; N[v * 3 + 2] = q.z; P[v * 3] = C[i].x + q.x * R; P[v * 3 + 1] = C[i].y + q.y * R; P[v * 3 + 2] = C[i].z + q.z * R; T[v * 2] = ln; T[v * 2 + 1] = j / NV; } }
      for (const k2 of ['position', 'normal', 'uv']) g.attributes[k2].needsUpdate = true;
    } };
});

/** 5-10 圆盾：给人当跳板用的。p 盾心，n 盾面朝向，r 半径，spin 绕轴转多少弧度 */
defineFx('a5b_dun', () => {
  const pr = [[0, 0.17], [0.05, 0.165], [0.085, 0.13], [0.11, 0.085], [0.13, 0.10], [0.16, 0.10], [0.18, 0.085], [0.52, 0.045], [0.56, 0.06], [0.62, 0.055], [0.65, 0.035], [0.88, -0.02], [0.91, 0.005], [0.97, 0.0], [1, -0.03], [0.985, -0.06], [0.88, -0.055], [0.5, 0.0], [0, 0.03]];
  const g = new THREE.LatheGeometry(pr.map(([x, y]) => new THREE.Vector2(x, y)), 72), m = mat({ color: 0x53627a, metalness: 0.8, roughness: 0.42, rim: 1.3, surf: `float r=length(p.xz), a=atan(p.x,p.z+1e-5); float au=step(.10,r)*step(r,.17)+step(.52,r)*step(r,.65)+step(.90,r); vec2 q=vec2(a*12./6.2831853,(r-.18)/.34); float dd=length((fract(q)-.5)*vec2(.55,1.)); float nail=step(.18,r)*step(r,.52)*(1.-smoothstep(.10,.16,dd)); float ry=step(.65,r)*step(r,.90)*smoothstep(.30,.48,abs(fract(a*24./6.2831853+(r-.65)*2.)-.5)); s.h=nail*.012-ry*.006; float w=vnoise(p*14.); au=clamp(au+nail,0.,1.); s.col=mix(s.col*(.7+.6*w),vec3(.66,.50,.26)*(.65+.5*w),au); s.col*=1.-.5*ry; s.rough=mix(.34+.25*w,.34,au);` }), o3 = mesh(g, m, {}); o3.userData.lod = false; const Y = V(0, 1, 0), q = new THREE.Quaternion(), q2 = new THREE.Quaternion();
  return { root: o3, reset() {}, set({ p, n = Y, r = 0.5, spin = 0 }) { o3.position.copy(p); q.setFromUnitVectors(Y, n.clone().normalize()); q2.setFromAxisAngle(Y, spin); o3.quaternion.copy(q).multiply(q2); o3.scale.setScalar(r); } };
});

/**
 * 5-7 拢衣襟：脖子上那条围巾的一角，被两根手指捏着拽下来，盖在桃上。两块料子焊在一起：一块圆的整个罩住桃、四边软软垂下去；一条宽带从罩顶一直连回领口。
 * a 领口（布从这儿来），p 桃心，r 桃半径，tip 两根手指捏着的布角在哪，k 0..1：0 是领口到指尖绷着的一条布，1 是整个盖严（近脖子的先落，朝外的那边最后落），glow 桃从布底下透出来的光
 */
defineFx('a5b_jin', () => {
  const N = 26, K = 72, W = K + 1, M = 16, J = 12, B0 = (N + 1) * W, g = new THREE.BufferGeometry(), P = new Float32Array((B0 + (M + 1) * (J + 1)) * 3), U = [], I = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= K; j++) { U.push(j / K, i / N); if (i < N && j < K) { const q = i * W + j; I.push(q, q + W, q + 1, q + 1, q + W, q + W + 1); } }
  for (let i = 0; i <= M; i++) for (let j = 0; j <= J; j++) { U.push((j / J) * 0.2, -0.02 - i / M); if (i < M && j < J) { const q = B0 + i * (J + 1) + j; I.push(q, q + J + 1, q + 1, q + 1, q + J + 1, q + J + 2); } }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(P.length), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.userData.dyn = true;
  const m = mat({ color: 0x4c0a08, roughness: 0.97, side: THREE.DoubleSide, rim: 0.15, uniforms: { uGl: { value: 0 } }, decl: 'uniform float uGl;', surf: `float nz=vnoise2(vec2(uv.x*22.,uv.y*4.)), we=vnoise2(vec2(uv.x*300.,uv.y*120.)); s.col*=.72+.4*nz; s.h=.0006*nz+.0002*we; /* 隔着布只透得出暗红：当中贴着桃的地方亮一点，垂下去的边上没有 */ s.emit+=vec3(.95,.035,.012)*uGl*step(0.,uv.y)*(1.-smoothstep(.30,.88,uv.y))*(.55+.45*nz);` }), o3 = mesh(g, m, { cull: false }); o3.userData.lod = false;
  const q = V(), f = V(), d = V(), side = V(), T = V();
  return { root: o3, reset() {}, set({ a, p, tip = a, r = 0.08, k = 1, glow = 0 }) { o3.visible = k > 0.01; m.userData.u.uGl.value = glow; const dir = Math.atan2(a.z - p.z, a.x - p.x), Rr = r * 1.17, Ry = r * 1.24, TH = 1.45;
    d.copy(tip).sub(a); side.set(-d.z, 0, d.x).normalize();
    const push = (v, m1) => { let x = (v.x - p.x) / (Rr * m1), y = (v.y - p.y) / (Ry * m1), z = (v.z - p.z) / (Rr * m1); const l = Math.hypot(x, y, z); if (l < 1) { y += (1 - l) * 0.9; const e = Math.hypot(x, y, z) || 1; v.set(p.x + (x / e) * Rr * m1, p.y + (y / e) * Ry * m1, p.z + (z / e) * Rr * m1); } }; // 布碰着桃就让到外头去
    const band = (al, y) => { f.copy(a).addScaledVector(d, al).addScaledVector(side, y * (0.050 * (1 - 0.8 * al) + 0.004)); f.y -= 0.022 * Math.sin(Math.PI * al) + 0.050 * (1 - 0.85 * al) * y * y - 0.007 * Math.sin(y * 7) * (1 - 0.6 * al); push(f, 1.0); return f; };
    for (let i = 0; i <= N; i++) { const s = i / N, arc = s * 2.72; for (let j = 0; j <= K; j++) { const ph = (j / K) * Math.PI * 2, c = Math.cos(ph), v = (i * W + j) * 3, len = 1.03 + 0.09 * Math.cos(ph * 2 + 0.6) + 0.06 * Math.cos(ph * 3 - 1) + 0.42 * Math.exp(-(((ph - 2.2) / 0.38) ** 2)), A = arc * len, th = Math.min(A, TH), hang = Math.max(0, A - TH) * r * 1.0, fr = smooth((A - 0.15) / 1.3), fold = 1 + fr * (0.13 + 0.10 * Math.exp(-(((ph - 2.2) / 0.4) ** 2)) + (0.07 + 0.13 * (0.5 + 0.5 * Math.sin(ph * 2 + 1.3))) * Math.sin(ph * 5 + 0.8 + A * 2.7 + 1.3 * Math.sin(ph * 2)) + 0.075 * Math.sin(ph * 9 + 2 + A * 3.6 + 1.6 * Math.sin(ph * 3))), /* 褶子有深有浅、斜着走：等分的竖棱会像南瓜 */ rad = Rr * Math.sin(th) * fold;
      q.set(p.x + Math.cos(dir + ph) * rad, p.y + Ry * Math.cos(th) - hang + r * (0.22 * Math.exp(-A * A * 5) + 0.10 * Math.sin(ph * 2 + 0.4) * smooth(A / 0.9) * (1 - fr)), p.z + Math.sin(dir + ph) * rad); // 顶上让叶梗支起一点，往下是几道软褶，越往下越松
      const go = smooth(clamp(1.6 * k - 0.6 * s * (0.55 + 0.45 * (0.5 - 0.5 * c)))); if (go < 1) { q.lerp(band(0.5 - 0.5 * c * s, Math.sin(ph) * s), 1 - go); push(q, 1.0); }
      P[v] = q.x; P[v + 1] = q.y; P[v + 2] = q.z; } }
    T.set(p.x - Math.cos(dir) * r * 0.25, p.y + Ry * 1.10, p.z - Math.sin(dir) * r * 0.25);
    for (let i = 0; i <= M; i++) { const s = i / M; for (let j = 0; j <= J; j++) { const y = (j / J - 0.5) * 2, v = (B0 + i * (J + 1) + j) * 3, wd = lerp(0.050, 0.074, s * s), go = smooth(clamp(1.6 * k - 0.3 * s)); q.copy(a).lerp(T, s).addScaledVector(side, y * wd); q.y += 0.006 * Math.sin(Math.PI * s) - (0.052 + 0.012 * s) * y * y; q.addScaledVector(side, 0.006 * Math.sin(y * 9 + 1.5 * s)); /* 宽带骑在脊上，两边塌下来：从侧面看是一片连着脖子的布，不是一根梗 */ if (go < 1) q.lerp(band(0.5 * s, y), 1 - go); push(q, lerp(1.10, 1.0, smooth((s - 0.55) / 0.45))); P[v] = q.x; P[v + 1] = q.y; P[v + 2] = q.z; } }
    g.attributes.position.needsUpdate = true; g.computeVertexNormals(); } };
});

/** 5-9 只见两只眼睛那几秒，烟墙背后立着的一块暗板。绒毛边上的像素半透，烟是照深度后贴的，盖不到它们：漏出来的是烟后头那片大白天，就成了下颌一圈白渣。p 板心，col 与烟同色，r 软边圆片的半径（米），k 浓淡：近脸那段烟边上还露着天，只在下颌正后方垫一团，跟着烟一起散 */
defineFx('a5b_yanbi', () => {
  const u = { uC: { value: new THREE.Color() }, uA: { value: 1 } }, o3 = mesh(new THREE.PlaneGeometry(2, 2), fxMat({ add: false, side: THREE.DoubleSide, fog: 0, uniforms: u, decl: 'uniform vec3 uC; uniform float uA;', fs: 'col=uC; a=uA*(1.-smoothstep(.55,1.,length(vUv*2.-1.)));' }), { cast: false, receive: false, cull: false, order: -5 });
  return { root: o3, reset() {}, set({ p, col = 0x3a3d43, r = 30, k = 1 }) { o3.visible = k > 0.003; o3.position.copy(p); o3.scale.setScalar(r); u.uC.value.set(col); u.uA.value = k; } };
});

/** 5-8 炉门缝里夹着的那截红飘带。p 夹住的点，out 门面朝外的方向，len 露在外头几米，fly 0 垂着 → 1 被气流扯平，kick 刚夹住时弹那一下，t 秒 */
defineFx('a5b_hongdai', () => {
  const N = 34, K = 3, g = new THREE.BufferGeometry(), P = new Float32Array((N + 1) * K * 3), U = [], I = []; for (let i = 0; i <= N; i++) for (let j = 0; j < K; j++) { U.push(j / (K - 1), i / N); if (i < N && j < K - 1) { const a = i * K + j; I.push(a, a + K, a + 1, a + 1, a + K, a + K + 1); } }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(P.length), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.userData.dyn = true;
  const m = mat({ color: 0x7c130a, roughness: 0.75, side: THREE.DoubleSide, sss: 0x2a0603, rim: 0.4, sheen: 0.3, surf: 'float ax=abs(uv.x-.5)*2., nz=vnoise2(vec2(uv.x*5.,uv.y*18.)); s.col*=.72+.5*nz; s.col=mix(s.col,vec3(.62,.42,.14),(smoothstep(.78,.82,ax)-smoothstep(.92,.96,ax))*.6);' }), o3 = mesh(g, m, { cull: false }); o3.userData.lod = false;
  const DN = V(0, -1, 0), c0 = V(), d = V(), sd = V(), q = V();
  return { root: o3, reset() {}, set({ p, out, len = 0.6, fly = 0, kick = 0, t = 0 }) {
    const R = V().crossVectors(out, V(0, 1, 0)).normalize(); c0.copy(p); for (let i = 0; i <= N; i++) { const s = i / N, drop = lerp(1 - Math.exp(-s * len * 11), 0.30 * s, fly) * (1 - 0.55 * kick * Math.sin(Math.min(1, s * 1.6) * Math.PI)), a = drop * Math.PI * 0.5 + 0.35 * fly * Math.sin(s * 9 - t * 26);
      const sw = (0.10 + 0.55 * fly + 0.5 * kick) * s * Math.sin(s * 6.5 - t * (7 + 16 * fly)) + 0.35 * fly; d.copy(out).multiplyScalar(Math.cos(a)).addScaledVector(DN, Math.sin(a)).addScaledVector(R, sw).normalize(); if (i) c0.addScaledVector(d, len / N);
      const tw = 0.5 + 0.9 * s + 0.5 * Math.sin(s * 5 - t * 5) * s; sd.copy(R).multiplyScalar(Math.cos(tw)).addScaledVector(q.crossVectors(R, d), Math.sin(tw)); const wd = 0.020 + 0.056 * Math.min(1, s * 3.2); for (let j = 0; j < K; j++) { const x = (j / (K - 1) - 0.5) * 2, k = (i * K + j) * 3, cut = i === N ? 0.05 * x : 0; P[k] = c0.x + sd.x * wd * x + d.x * cut; P[k + 1] = c0.y + sd.y * wd * x + d.y * cut; P[k + 2] = c0.z + sd.z * wd * x + d.z * cut; } }
    g.attributes.position.needsUpdate = true; g.computeVertexNormals(); } };
});

const _E = new THREE.Euler(0, 0, 0, 'YXZ');
/** 顶盾的近景天兵：人 b（tianbing_jin 的一项，动作 dun 或 dunYa）手里那面盾摆在哪 → { p, n }，喂给 a5b_dun。朝向的算法与 Crowd.place 同一份 */
const dunOf = (b) => { const [x, y, z] = DUN_AT(b.clip === 'dunYa' ? b.phase : 0), sc = b.scale ?? 1; _E.set((b.tilt?.[0] || 0) * DEG, b.yaw * DEG, -(b.tilt?.[1] || 0) * DEG); return { p: V(x, y, z).multiplyScalar(sc).applyEuler(_E).add(b.pos), n: V(0, 1, 0.12).applyEuler(_E) }; };

export default {
  // —————————————————————————————————————————————————————————————————————————————— 5-7　就为一颗桃
  // 0.00–0.60　金光炸开，现了原形；桃从怀里甩出去　｜看：右下那颗桃
  // 0.62–1.02　左手摸一把怀里：空的　　　　　　　　　｜看：他的眼睛
  // 0.92–1.24　看一眼棍子　1.24–1.62 看一眼桃　　　　｜看：眼睛（世界慢下来）
  // 1.62–1.78　右手五指张开，棍子在掌心停半拍，往上飘走｜看：手
  // 1.78–2.42　人往下扑，两只手先到　2.42 搂住，闭眼　｜看：桃 → 脸
  // 2.60–2.90　全静　2.90–3.30 头顶亮起来，光索落下　｜看：他抬起的眼睛
  // 3.30　切侧面，一立一跪。3.40–4.35 一圈圈勒紧，桃滑出半截
  // 话0　二郎神低头问；悟空抬头看他，又把眼睛躲到桃上
  // 话1　悟空答，耳朵软下来；说完偷偷瞄一眼
  // 话1止-.42　二郎神弯腰，掌心托着桃底推回他怀里；手指停住 .4 秒，才收　｜看：那只手
  '5-7': (t, u, c) => {
    const CUT = 3.3, s = c.set('yunyuan'), w = wk(c).u('uChest', 0);
    if (t < CUT) {
      // 镜头和他们一起往下掉，斜着往上看：桃在右下近处，人在左上，他看见的每一样东西我们都看得见
      const y = 120 - travel(t, FALL);
      const A = lerp(20, 27, at(t, 0.3, 1.2)) * DEG, C = V(0, y, 0), F = V(0, Math.sin(A), -Math.cos(A)), U = V(0, Math.cos(A), Math.sin(A)), W = (r, h, f) => V(C.x + r, C.y + U.y * h + F.y * f, C.z + U.z * h + F.z * f);
      const REL = 1.62, dive = at(t, REL + 0.16, 2.36, 'in'), hug = at(t, 2.36, 2.62, 'out');
      // 桃：从怀里甩出来，翻着跟头落到右下；最后被他一把搂回胸口
      const free = kf(t, [[0.10, [-0.10, 0.0, 2.9]], [0.72, [0.46, -0.25, 1.42], 'out'], [1.6, [0.55, -0.28, 1.50]], [2.36, [0.22, -0.20, 1.40], 'io']]);
      const head = kf(t, [[0, [-0.10, 0.30, 4.0]], [0.75, [-0.13, 0.14, 1.95], 'out'], [1.62, [-0.10, 0.12, 1.72], 'io'], [1.86, [-0.17, 0.20, 1.92], 'io'], [2.40, [0.02, 0.08, 1.48], 'in'], [2.7, [0.0, 0.12, 1.36], 'out'], [3.3, [0.0, 0.11, 1.28]]]);
      w.face(0).pose('float').pose({ lean: [0, 0, 0], spine: [-22, 0, 0], head: [-24, 0, 0], legL: { p: [0.10, 0.42, -0.34], pole: [0.3, 0.2, 1], foot: [50, 0], air: 1 }, legR: { p: [0.16, 0.16, -0.10], pole: [0.3, 0.2, 1], foot: [50, 0], air: 1 }, tail: { lift: 10, curl: 60, side: 20 } }).pose('tuck', win(t, -0.5, 0.55, 0.3));
      const roll = 1 - at(t, -0.3, 0.66, 'out'), lean = kf(t, [[0.5, 74], [1.62, 80], [1.88, 64, 'io'], [2.36, 108, 'in'], [2.7, 30, 'out']]);
      w.flip([lean - 520 * roll, 0, 26 * roll + lerp(-9, 4, at(t, 1.6, 2.3)) + 2 * wob(t * 2, 3)]);
      if (hug > 0) w.pose('tuck', 0.8 * hug).pose({ spine: [26, 0, 0], head: [-10, 0, 0] }, hug);
      const HD = W(...head); w.head({ pitch: -30 }); eyeTo(w, HD);
      const pf = W(...free), G = HD.clone().add(V(-0.36 + 0.012 * wob(t * 1.7, 5), -0.06, 0.05)), k0 = at(t, 0.35, 0.72);
      // 右手握棍，横在脸旁；松开：先是手指张开，棍子还停在掌心半拍，然后才轻轻往上飘走
      const open = at(t, REL, REL + 0.14, 'out'), dirS = V(0.42, 0.86, -0.28).normalize(), near = at(t, REL + 0.22, 2.3, 'io'), P = pf.clone(); if (hug > 0) P.lerp(W(0.01, -0.165, 1.17), hug);
      if (t < REL + 0.05) w.hold('staff', 'R', { len: 1.9, aimW: dirS, grip: 0.42 });
      else { const q = t - REL - 0.05, d = dirS.clone().applyAxisAngle(F, 0.5 * q * q * 2.2), o = G.clone().addScaledVector(U, 0.30 * q + 3.2 * q * q).addScaledVector(V(1, 0, 0), -0.25 * q); w.hold('staff', 'R', { len: 1.9, mode: 'free', open: true, pos: o.addScaledVector(d, -1.9 * 0.42), dir: d }); }
      // 扑：两手先出去，左右夹过来，搂到胸口。一只手只钉一个目标，前后两段用插值接，中间不松
      // 搂住以后两手错开：左手在下托着底，右手在上从旁边拢着，只有指尖一节交叠；桃从指缝和两手之间透出光来
      const HUG = { 1: [0.080, -0.095, 0.035], [-1]: [-0.120, -0.015, 0.045] }, go = (m) => P.clone().add(V(m * lerp(0.20, 0.13, at(t, 2.2, 2.42)), -0.03, 0.02)).lerp(P.clone().addScaledVector(V(1, 0, 0), HUG[m][0]).addScaledVector(U, HUG[m][1]).addScaledVector(F, -HUG[m][2]), hug);
      w.arm('L', { p: [0.46, 0.26, 0.36], pole: [0.8, -0.4, -0.4], hand: 'palm' }, at(t, 0.35, 0.7)).arm('L', { p: [-0.28, -0.42, 0.34], pole: [1, -0.5, 0], fingers: [-1, 0.1, 0.1], palm: [0, 0, -1], hand: 'flat' }, win(t, 0.62, 1.02, 0.13)); // 摸一把怀里：空的
      const want = at(t, 1.18, 1.46), sh = P.clone().sub(HD).setLength(0.17).negate().add(P).add(V(0.02, 0.05, 0)); // 左手够着它，指尖就差那么一截
      if (want > 0) w.arm('L', { p: sh.lerp(go(1), near), space: 'world', pole: [1, -0.6, 0], fingers: [lerp(0.15, -0.92, hug), lerp(0.5, 0.12, hug), lerp(0.8, 0.30, hug)], palm: [lerp(lerp(-0.4, -1, near), -0.25, hug), lerp(lerp(-0.6, 0, near), 0.9, hug), lerp(0.5, -0.35, hug)], hand: 'palm' }, want).hand('L', [10, 10, 10, 14, 18, 16, 22, 5], hug);
      w.arm('R', { p: G.clone().lerp(go(-1), near).addScaledVector(U, -0.20 * Math.sin(Math.PI * near)).addScaledVector(V(1, 0, 0), -0.10 * Math.sin(Math.PI * near)), space: 'world', grip: near <= 0, pole: [1, -0.6, 0] }, k0).hand('R', 'grip', k0).hand('R', 'palm', open);
      if (near > 0) w.arm('R', { keepPole: true, fingers: [lerp(-0.35, -0.62, hug), lerp(0.5, 0.62, hug), lerp(0.8, 0.42, hug)], palm: [lerp(-1, -0.72, hug), lerp(0, -0.15, hug), lerp(0.15, -0.68, hug)] }, near).hand('R', [6, 12, 14, 20, 24, 22, 28, 6], hug);
      // 眼睛：桃（空了！）→ 棍子 → 桃。只看一眼
      const hand = G.clone().addScaledVector(dirS, 0.10).add(V(0, 0, 0.10)); w.gaze(P, at(t, 0.6, 0.78), { head: 0.6 }).gaze(hand, at(t, 0.92, 1.08), { head: 0.45, chest: 0 }).gaze(P, at(t, 1.24, 1.38), { head: lerp(0.6, 0.12, hug), chest: 0 }).gaze(W(-0.1, 0.9, 0.9), at(t, 3.0, 3.18), { head: 0.35, chest: 0 });
      w.alive({ blink: 0 }).mood('愣', at(t, 0.6, 0.75)).mood('心疼', 0.75 * at(t, 1.25, 1.5)).mood('用力', 0.28 * at(t, 1.8, 2.0) * (1 - hug)).mood('安心', at(t, 2.75, 3.0)).expr({ wide: 0.45 * win(t, 1.2, 2.4, 0.12), brow: 0.35 * win(t, 1.3, 2.4, 0.15), blink: Math.max(blink(t, 1.16), at(t, 2.42, 2.52) * (1 - at(t, 2.8, 2.95))) });
      s.set({ peach: { p: P, k: 1.25, s: 0.085, halo: 1.3 }, wisp: { k: 1, y0: y - 30, y1: y + 60, st: 1.2 } });
      c.cam(C, C.clone().add(F), 32, 0.10 * Math.sin(t * 1.1 + 0.6) * (1 - hug)); c.shake(0.10 * hit(t, 0, 3) + 0.05 * hit(t, 2.42, 7)); c.clip(0.05, 3000); c.shadow(W(...head), 1.5);
      c.key({ dir: [-0.55, 0.9, -0.55], col: 0xbcd6ff, int: 3.4 }).fill({ dir: [0.6, 0.3, 0.8], col: 0x39527c, int: 0.25 }).hemi({ int: 0.22 }).fog({ dens: 0.002 });
      c.light(0, P.clone().addScaledVector(F, -0.05), 0xfff0cc, clamp(1.5 * HD.distanceToSquared(P), 0.05, 0.75), 6).light(1, W(-0.2, 0.3, 3.2), 0xffd98a, 9 * hit(t, 0, 4), 8);
      c.focus(W(...head), 0.18); c.post({ mblur: 0.6 }); // 对焦在他身上：人不糊，掠过去的云和光点拉成竖线
      c.fx('a5b_fengxian', { p: C, r: [1.8, 6], h: 16, v: -travelV(t), k: 0.55, col: 0xa8c4f0 });
      const net = at(t, 2.86, 3.6, 'lin'); if (net > 0) { c.fx('a5b_suo', { who: w, k: 0.62 * net, loose: 0.10 + 0.10 * (1 - net), sky: W(-2.6, 7, 4.2) }); c.light(2, W(-0.1, 0.75, 1.15), 0xa8ccff, 1.3 * at(t, 2.95, 3.25), 3); } // 静了半秒，头顶亮起来：光索下来了
      c.vol('sea', { ...s.cams.sea, y: y - 40, h: 90, size: 30, cover: 0.62, holes: [[0, y - 60, 0, 13, 0, y + 80, 0]] });
      c.flash(0.7 * hit(t, 0, 22), [1, 0.86, 0.5]);
      c.fx('emitter', { key: 'xing', burst: true, at: 0, over: 0.08, n: 260, pos: W(-0.05, 0.1, 3.0), shape: 'ball', area: 0.35, dir: [0, 1, 0], cone: 180, speed: [1.5, 9], drag: 1.5, grav: 0, life: [0.5, 1.5], sprite: 'star', size: [0.012, 0.05], stretch: 0.02, colors: [0xffffff, 0xffe2a0, 0xb8862c], int: 7 });
      return;
    }
    // —— 后半：侧面，一立一跪，两个剪影，一点光。一镜到底，慢慢推到那颗桃跟前
    const q0 = c.line(0), q1 = c.line(1), A = s.anchors, e = c.actor('erlang'), TIE = [CUT + 0.10, CUT + 1.05], bk = at(t, TIE[0], TIE[1], 'lin'); let jerk = 0; for (let i = 0; i < 7; i++) jerk += 0.8 ** i * hit(t, lerp(TIE[0], TIE[1], (i + 1) / 8.6), 13);
    // 他那只手的五个时刻：入画 → 停在桃上方 → 推 → 拽出围巾一角盖住 → 松开
    const HA = q1.end - 0.30, HB = HA + 0.17, HC = HA + 0.28, HD = HA + 0.50, HE = HA + 0.56, HF = HA + 0.90, HG = HF + 0.35; // 他还没说完，那位已经弯下腰来了；多出来的时间全留给走开
    const slip = kf(t, [[TIE[1] - 0.25, 0], [TIE[1] + 0.12, 0.62, 'out'], [q0.at - 0.05, 0.70], [q0.end + 0.2, 1, 'io']]), pin = at(t, HC + 0.04, HD, 'io'), bow = at(t, HA - 0.50, HB, 'io') * (1 - 0.62 * at(t, HF + 0.04, c.dur + 0.10, 'io')), cov = at(t, HE, HF, 'io'), leave = at(t, HF + 0.02, c.dur - 0.12, 'io'), turn = at(t, HF + 0.12, c.dur - 0.05, 'io');
    // 二郎神：刀拄在身后那只手里，站得像一座碑；只有头低下来看那颗桃。两只脚从头到尾没挪过地方
    e.at(A.erlang.x + 0.03, 0, 0).face(90).pose('neutral').floor(0).alive(0.45).mood('冷').mood('审视', at(t, q0.at - 0.3, q0.at)).mood('软', at(t, q1.at + 0.7, q1.end + 0.1));
    e.pose({ hips: [0, -0.20, -0.03] }, bow).lean([30 * bow, 0, 0]).spine([4 + 26 * bow, 0, 0]);
    // 悟空：扑在地上护着桃滑过来，刹住，光索一圈圈把他勒直；跪着，仍然把桃拢在胸前
    w.at(A.wukong.x + 0.20 + 0.42 * (1 - at(t, CUT - 0.25, CUT + 0.30, 'out3')), 0, 0).face(-90).floor(0).pose('kneelBoth').lean([kf(t, [[CUT, 40], [TIE[1], 9, 'io'], [q0.end, 6], [c.dur, 5]]) - 7 * jerk, 0, 2 * jerk]).spine([kf(t, [[CUT, 34], [TIE[1], 6, 'io']]) - 5 * jerk, 0, 0]).alive({ breathe: 1.5, drift: 0.8, rate: lerp(2, 1.1, at(t, CUT, 6)) }).tail({ lift: -20, curl: 60, side: 10 });
    w.mood('用力', (1 - at(t, TIE[1], TIE[1] + 0.4)) * 0.8).mood('心疼', 0.55 * at(t, TIE[1], TIE[1] + 0.4)).ears(14 * at(t, q1.at - 0.5, q1.at));
    { const g = win(t, CUT + 0.16, CUT + 0.62, 0.16); c.wind(-3.8 * g, 0.7 * g, 0.4 * g, 1); } // 人刹住了，风还在往前：围巾从身后兜上来，往前甩一个大弯再落下
    const ch = w.point('chestF').clone(), pc = ch.clone().add(V(-0.085, -0.045, 0.035)), out = pc.clone().add(V(-0.125, -0.075, 0.025)), P = pc.clone().lerp(out, slip * (1 - pin));
    w.arm('L', { p: pc.clone().add(V(0.00, -0.085, -0.06)), space: 'world', pole: [0.7, -1, -0.2], fingers: [-0.5, 0.2, 1], palm: [-0.4, 1, 0], hand: 'relax' }).arm('R', { p: pc.clone().add(V(0.02, -0.095, 0.075)), space: 'world', pole: [0.7, -1, -0.2], fingers: [-0.4, 0.1, 1], palm: [-0.4, 1, 0], hand: 'relax' });
    // 视线：问的时候抬头看他，答的时候眼睛躲到桃上去，说完偷偷瞄一眼；手伸过来，眼睛跟着那只手，最后抬起来看他的脸
    const ey = e.point('eye').clone(); w.gaze(P, 1, { head: 0.55 }).gaze(ey, at(t, q0.at + 0.25, q0.at + 0.6), { head: 0.6 }).gaze(P.clone().add(V(-0.1, -0.25, 0.35)), at(t, q1.at - 0.45, q1.at - 0.15), { head: 0.6 }).gaze(ey, at(t, q1.end - 0.10, q1.end + 0.12), { head: 0.35 }).gaze(P, at(t, HB, HB + 0.18), { head: 0.45 }).gaze(ey, at(t, HF - 0.02, HF + 0.2), { head: 0.5 });
    w.expr({ blink: Math.max(blink(t, q1.at - 0.38), blink(t, q1.at + 0.85), blink(t, HD + 0.04, 0.2)), wide: 0.35 * win(t, HA + 0.05, HD, 0.12) }).mood('安心', 0.6 * at(t, HF - 0.1, HG)); c.say(w, '悟空');
    e.gaze(P, 1, { head: 0.6, chest: 0.05 }).gaze(w.point('eye').clone(), at(t, q1.at - 0.1, q1.at + 0.25), { head: 0.6, chest: 0.05 }).gaze(P, at(t, HA - 0.35, HA - 0.1), { head: 0.6, chest: 0.05 }).gaze([-1.5, 2.1, 3.2], turn, { head: 0.62, chest: 0.30 }).expr({ blink: Math.max(blink(t, q0.at - 0.4), blink(t, HE - 0.04, 0.2)) }); c.say(e, '二郎神');
    { const pit = Math.asin(clamp(-w.dir('head', [0, 0, 1]).y, -1, 1)) / DEG; for (const n of ['lingL', 'lingR']) w.strand(n)?.shape({ lift: -26 - 0.92 * Math.max(pit, 0), curl: -10, side: 0 }, 2.0); } // 翎子整段往后压倒：头低多少就多压多少，不越过额前
    { const g = at(t, HF - 0.15, HF + 0.1); if (g > 0) c.wind(-3.4 * g, 0.5 * g, -2.6 * g, 1); } // 直起身的时候发带甩过来会勒住脸：起一阵风，把它送到脑后去
    e.hold('dao', 'L', { plant: 1, aim: [0.10, 1, -0.05] }).arm('L', { p: [0.42, -0.42, 0.12], pole: [1, -0.4, -0.4], hand: 'grip' });
    // 手从上头进来，在桃上方停一停，绕到前头，把它推回他怀里；离开时顺手拽过围巾一角，盖住那点光；走时朝身后摆了摆
    const NK = w.point('chestF').clone().add(V(-0.012, 0.085, 0.050)), K = (a, b0, k) => a.clone().lerp(b0, k); let hp = P.clone().add(V(-0.26, 0.34, 0.05)); hp = K(hp, P.clone().add(V(-0.055, 0.125, 0.02)), at(t, HA - 0.12, HB, 'out')); hp = K(hp, P.clone().add(V(-0.112, 0.012, 0.03)), at(t, HC - 0.06, HC + 0.10, 'io')); hp = K(hp, NK.clone().add(V(-0.095, -0.055, 0.035)), at(t, HD, HE, 'io')); hp = K(hp, P.clone().add(V(-0.095, -0.035, 0.055)), cov); hp = K(hp, V(A.erlang.x + 0.40, 1.02, 0.30), leave);
    const top = 1 - at(t, HC - 0.04, HC + 0.10), rel = at(t, HF, HF + 0.12), wv = Math.sin((t - HF) * 24) * rel; if (t > HA - 0.36) e.arm('R', { p: hp, space: 'world', pole: [-0.2, -1, 0.5], fingers: [lerp(0.35, 0.95, top), lerp(0.75, -0.22, top) + 0.7 * rel, 0.35 - 0.2 * top + 0.5 * wv], palm: [lerp(0.95, 0.15, top) - 1.6 * rel, lerp(-0.1, -1, top), -0.1], hand: cov > 0.05 && rel < 0.5 ? 'pinch' : 'relax' }, at(t, HA - 0.36, HA - 0.05, 'io') * (1 - 0.25 * leave));
    const shut = at(t, HE + 0.12, HF, 'io'); s.set({ peach: { p: P, k: 1.45 * (1 - 0.6 * shut), s: 0.08 * (1 - 0.2 * at(t, HE + 0.12, HE + 0.2)), halo: 0.75 * (1 - 0.95 * shut) } }); // 布一搭上，白光就断了
    if (t > HE - 0.02) { const h = e.point('handR').clone().add(V(0.35, 0.75, 0.35).setLength(0.10)); c.fx('a5b_jin', { a: NK.clone().add(V(0.045, 0.045, 0.045)), p: P, tip: h, r: 0.08, k: Math.max(cov, 0.011), glow: 0.07 * shut }); }
    w.avoid(e, { who: ['lingL', 'lingR'] });
    c.fx('a5b_suo', { who: w, k: bk, jerk: 0.8 * jerk, sky: V(1.9, 7.5, -2.2), avoid: { p: P, r: 0.094 } });
    // 5.9 秒起推，6.8 秒到位：悟空的头和那颗桃占画高一半，二郎神只剩腰和手；他弯下腰来，镜头略退，两张脸都在
    const k0 = at(t, TIE[1], q0.end, 'lin'), k1 = at(t, q0.end + 0.09, q1.at + 0.02, 'io'), k2 = at(t, HA - 0.40, HB, 'io'), k3 = at(t, q1.at, HA, 'lin');
    cv(c, mixCam(mixCam(mixCam({ p: [0.13, 0.98, 6.7], l: [0.13, 1.06, 0], fov: 19.5 }, { p: [0.15, 0.97, 6.4], l: [0.15, 1.05, 0], fov: 19.3 }, k0), mixCam({ p: [0.44, 0.84, 4.25], l: [0.46, 0.92, 0], fov: 16.8 }, { p: [0.45, 0.84, 4.1], l: [0.47, 0.92, 0], fov: 16.6 }, k3), k1), mixCam({ p: [0.32, 0.95, 4.55], l: [0.30, 1.05, 0], fov: 19.6 }, { p: [0.27, 1.06, 4.75], l: [0.22, 1.24, 0], fov: 22.4 }, at(t, HF - 0.05, c.dur - 0.05, 'io')), k2)); // 他起身，镜头跟着抬一点，冠顶留在画里
    c.hand(0.002, 0.3).shake(0.03 * jerk); c.clip(0.5, 3000); c.shadow([0.2, 0.9, 0], 2.2);
    const lit = 1 - 0.80 * shut; c.light(0, P.clone().add(V(-0.05, 0.05, 0.14)), 0xf6f8ff, 0.46 * lit * (1 - 0.6 * win(t, HC, HE + 0.2, 0.15)), 3).light(1, [1.1, 1.9, -1.4], 0xbcd6ff, 3.2, 5).light(2, [-1.4, 2.4, -1.2], 0xbcd6ff, 3.0, 5).light(3, [0.1 - 0.35 * leave, 1.5 + 0.45 * leave, 3.0 - 0.6 * leave], 0xd4e2ff, lerp(0.9, 2.1, k1) + 1.5 * k2, 7);
    c.focus(P.clone().add(V(0.05, 0.2, 0.05)), 0.20); c.post({ mblur: 0.5 });
    c.vol('sea', { ...s.cams.sea, softness: 1.9 }); { const S = s.cams.shelf, up = (e, h = 0, x = 0) => [e[0] + x, e[1] + 0.31 + h, e[2] + 0.45, e[3]]; c.vol('puff', { ...S, e0: up(S.e0), e1: up(S.e1, 0.15, -0.55), e2: up(S.e2), e3: up(S.e3), softness: 1.7, curl: 0.3 }); } // 脚下这层云抬一掌、往镜头挪一点：他的膝盖、那位的靴底都陷进去。 // 云边放软：碎絮在缩小的体积画布上会变成一排排小点
    c.fx('motes', { pos: [0, 1, 0.3], area: [2.4, 1.2, 1.0], n: 60, colors: [0xdfeaff, 0x8fb0e0, 0x24344e], int: 0.35, size: [0.002, 0.006] });
  },
  // 0.00–0.38　炉外。圆门正在合上，一截红飘带被抽进去，抽到一半　　　　｜看：门缝
  // 0.38　“当”。门合死，八道铁环跟着一箍；飘带夹在缝里，扑腾一下，垂下来　｜看：那截红
  // 0.90　切炉内。门关着，他蜷着睡，桃搂在下巴底下，火苗跟着呼噜起伏　　｜看：他的脸
  // 1.05–2.00　“吱呀”门开，老君探头　1.45 冷风进来，火苗往里倒　　　　　｜看：圆框里那张脸
  // 话0起-.35　皱眉，不睁眼　话0“关上。漏风。”——说到“漏风”，一只眼睁开一条缝，又闭上；止后尾巴往上掖一掖
  // 4.50　第一次“咔”：铁环往里一箍，裂纹亮一下就暗　老君一愣，脖子越伸越长　　｜看：他身上那道光
  // 话1“越压越亮……”　6.10 第二次，更重：裂纹连成一片，亮到 7.30，松开即暗　　｜看：裂纹 → 老君的眼睛
  // 话1止　悟空在梦里咂摸出一点笑；老君还盯着看
  '5-8': (t, u, c) => {
    const q0 = c.line(0), q1 = c.line(1), CUT = 0.9;
    if (t < CUT) { // 炉外：一眼看懂“他被关进去了”。机位从 5-9 的炉门侧前方来
      const SH = 0.38, hitK = t > SH ? Math.exp(-(t - SH) * 9) : 0, open = kf(t, [[-0.3, 1.0], [SH, 0, 'in'], [SH + 0.07, 0.085, 'out'], [SH + 0.16, 0, 'in']]);
      const s = c.set('bagualu', { mode: 'out', door: open, inhale: 0.8 * hitK, turn: -0.33, heat: 1 + 0.25 * hitK, hot: 0.6 * hitK }), D = V(0, -0.30, 0.954), M = s.FC.clone().addScaledVector(D, s.FR * (1.10 - 0.08 * hitK)), up = V(0, 0.954, 0.30);
      const k = at(t, 0, CUT, 'out'); cv(c, mixCam({ p: [0.95, 2.42, 6.15], l: [0.04, 3.02, 2.1], fov: 29.5 }, { p: [0.90, 2.45, 5.75], l: [0.02, 2.96, 2.1], fov: 27 }, k)); c.clip(0.1, 4000); c.shake(0.05 * hitK).focus(M, 0.25); c.shadow([0, 2.6, 2.2], 3.2);
      c.fx('a5b_hongdai', { p: M.clone().addScaledVector(D, 0.03).addScaledVector(up, -0.02), out: D, len: kf(t, [[-0.1, 1.5], [SH - 0.02, 0.66, 'in'], [SH + 0.2, 0.62]]), fly: Math.max(1 - at(t, SH - 0.02, SH + 0.34, 'io'), 0), kick: t > SH ? Math.exp(-(t - SH) * 5) : 0, t });
      if (t > SH) c.fx('emitter', { key: 'men', burst: true, at: SH, over: 0.04, n: 70, pos: M.clone().addScaledVector(D, 0.05), shape: 'line', to: M.clone().addScaledVector(up, 0.5), dir: D.toArray(), cone: 70, speed: [0.6, 4], drag: 2.5, grav: 3, life: [0.2, 0.6], sprite: 'spark', size: [0.006, 0.014], stretch: 0.03, colors: [0xffffff, 0xeafcff, 0x9fd8ea], int: 7 });
      c.light(2, [1.3, 3.5, 4.4], 0xfff0d8, 5, 6); return;
    }
    const T = t - CUT, R1 = 4.5, R2 = 6.1, OFF = 7.3, op = at(T, 0.12, 0.80, 'io'), poke = at(T, 0.55, 1.25, 'io'), x1 = t - R1, x2 = t - R2, x3 = t - OFF, tw = (x) => (x > 0 ? Math.exp(-x * 5) * Math.cos(x * 36) : 0), jolt = Math.max(x1 > 0 ? 0.55 * Math.exp(-x1 * 5) : 0, x2 > 0 ? Math.exp(-x2 * 4.5) : 0);
    // 铁环：第一下箍一格就停住；第二下再进一格，箍着不放，到 OFF 才松
    const ring = 0.55 * at(t, R1 - 0.03, R1 + 0.03, 'in') * (1 - at(t, R1 + 0.5, R1 + 1.0, 'io')) + 1.0 * at(t, R2 - 0.03, R2 + 0.03, 'in') * (1 - at(t, OFF, OFF + 0.16, 'io')) + 0.14 * tw(x1) + 0.26 * tw(x2) + 0.10 * tw(x3), hold = at(t, R2, R2 + 0.12) * (1 - at(t, OFF, OFF + 0.14));
    const crack = Math.max(0.55 * at(t, R1, R1 + 0.10, 'out') * (1 - at(t, R1 + 0.22, R1 + 0.85)), hold * (1.15 + 0.12 * Math.sin((t - R2) * 9) * Math.exp(-(t - R2) * 1.2)));
    const wake = at(t, q0.at - 0.35, q0.at - 0.08), calm = at(t, q0.end + 0.2, q0.end + 0.65), slit = win(t, q0.at + 0.74, q0.end + 0.06, 0.13);
    // 呼噜的拍子：吸一口火苗矮下去，呼一口火苗鼓起来。冷风一进来断了一下，箍紧之后又接上
    const br = 0.5 + 0.5 * Math.sin(T * 2.3 - 1.2), gust = at(T, 0.5, 0.9) * (1 - at(T, 2.6, 3.4));
    const s = c.set('bagualu', { mode: 'in', door: op, ring, hot: jolt, heat: 0.80 - 0.20 * gust + 0.75 * jolt + 0.16 * hold, breath: br, back: 0.9, wall: 0.55, quilt: 0.42 * (1 - 0.5 * hold), nest: [0.30, 0.72, -0.08, 0.46, 0.26, 0.34], sheets: [0.9, 0.8, 0.5, 0] }), fl = s.flick ?? 1;
    const push = at(t, R1, R1 + 0.30, 'out5') * 0.4 + at(t, R2, R2 + 0.34, 'out5') * 0.6; c.cam([-0.02 * push, 1.35, 3.35 - 0.24 * push], [-0.03 * push, 1.17 - 0.02 * push, -2.6], 21.5); c.shake(0.035 * jolt); c.clip(0.1, 60);
    // 老君：先探头，再凑近，箍完一圈更近，像看一锅快熟的饭
    const near = 0.45 * at(t, R1 + 0.25, R1 + 1.0, 'io') + 0.55 * at(t, R2 + 0.15, R2 + 1.0, 'io');
    const lao = c.actor('laojun').scale(1.22).at(0, -0.12, -3.86 + 0.70 * poke + 0.10 * near).face(0).peer(0.10 + 0.65 * poke + 0.25 * near).mood('好奇').mood('贪看', at(t, R1 + 0.15, R1 + 0.6)).gaze([-0.3, 0.9, 0.2]).tilt([0, 0, -2 + 5 * near]).alive({ blink: 0 });
    lao.expr({ blink: Math.max(blink(T, 1.5), blink(t, R1 - 0.45), blink(t, q1.end + 0.35)), wide: Math.max(0.6 * win(t, R1 + 0.05, R1 + 1.0, 0.15), 0.75 * at(t, R2 + 0.03, R2 + 0.18)), brow: 0.6 * at(t, R1 + 0.05, R1 + 0.25), open: 0.18 * at(t, R1 + 0.2, R1 + 0.5) * (1 - at(t, q1.at - 0.3, q1.at)) }).u('uEye', 0.10 * crack / 0.55 * (hold > 0 ? 0 : 1) + 0.30 * hold); c.say(lao, '太上老君');
    // 悟空：侧躺，头在画面左边枕着右臂，脸朝着我们；膝盖收到胸前，桃抱在下巴底下，尾巴搭到鼻尖下
    const w = wk(c).u('uChest', 0).at(0.17, 0.57, -0.06).face(0).pose('curlUp~').pose({ lean: [0, 0, -80], spine: [34 + 5 * br, 0, 22], head: [0, 0, 22] }).mood('睡').expr({ smile: 0.05 }).alive({ breathe: 1.6, drift: 0.2, rate: 0.7, blink: 0 });
    w.hide('guan', 'zhu').show('guanw', 'zhuw');
    const no = w.point('nose').clone(), ch = w.point('chestF').clone(), hd = w.point('head').clone(), tk = at(t, q0.end + 0.05, q0.end + 0.55, 'io'), P = no.clone().lerp(ch, 0.62).add(V(0.02, -0.03, 0.10));
    w.arm('R', { p: hd.clone().add(V(-0.05, -0.14, 0.02)), space: 'world', pole: [-0.5, -1, 0.3], fingers: [-0.9, 0.1, 0.3], palm: [0.1, 1, 0.1], hand: 'relax' }).arm('L', { p: P.clone().add(V(0.09, 0.03, 0.06)), space: 'world', pole: [0.9, -0.7, 0.7], fingers: [-0.9, 0.1, 0.1], palm: [-0.3, -0.3, -0.9], hand: 'relax' });
    { // 尾巴从朝天的那侧绕过来，梢搭在下巴底下、桃的上沿：像掖着被角，鼻子和嘴都露着
      const hb = w.dir('hips', [0, 0, -1]).clone(), hr = w.dir('hips', [1, 0, 0]).clone(), hp = w.point('hips').clone(), hf = w.dir('head', [0, 0, 1]).clone(), hq = w.dir('head', [1, 0, 0]).clone(), hu = w.dir('head', [0, 1, 0]).clone(), H = (b, l) => hp.clone().addScaledVector(hb, b).addScaledVector(hr, l), N = (f, q, u) => no.clone().addScaledVector(hf, f).addScaledVector(hq, q).addScaledVector(hu, u);
      w.tailTo([H(0.10, 0.06), H(0.01, 0.13), H(-0.14, 0.14), N(0.03, 0.12, -0.17), N(0.03, 0.04, -0.17), N(0.03, -0.04, -0.16), N(0.01, -0.11, -0.13)], 1);
    }
    c.fx('tao', { p: P, s: 0.066, tint: 'bai', k: 1.15, halo: 0.7 });
    // 他始终没醒：说“漏风”时只有一只眼睁开一条缝，眼里没有光
    w.expr({ blink: 1 - 0.42 * slit, lid: 1 - 0.42 * slit, browIn: 0.8 * wake * (1 - calm), brow: -0.6 * wake * (1 - calm), smile: 0.42 * at(t, q1.end, q1.end + 0.5) }).wink('L', slit > 0 ? 1 : 0); c.say(w, '悟空');
    w.u('uCrack', crack); w.strand('lingL')?.shape({ lift: -30, curl: 125, side: 180 }, 2.2); w.strand('lingR')?.shape({ lift: 0, curl: 30, side: 120 }, 2.2); // 两根翎子都往后、往画面左边倒，不横到老君脸前头
    c.light(0, [1.05, 1.42, -0.55], 0xe6fbff, 4.2 * fl).light(1, [-1.05, 1.42, -0.55], 0xfff3d6, 4.2 * fl).light(2, [0, 0.72, -2.25], 0xf4fcff, (5 + 3 * hold) * fl).light(3, [-0.75, 1.65, 1.5], 0xfff2e2, 1.9);
    c.shadow([0, 0.9, 0], 1.3).focus(no, 0.10);
    c.fx('emitter', { key: 'spk', n: 60, pos: [0, 0.7, -0.9], shape: 'disc', area: 1.6, dir: [0, 1, 0], speed: [0.3, 1.1], cone: 24, life: [1.2, 3], sprite: 'spark', size: [0.003, 0.007], colors: [0xffffff, 0xdff6ff, 0x8fd0e4], int: 6, grav: -0.4, curl: 0.2 });
  },
  // X = 炸的那一刻（2.60），节奏与 0-4 同一份（common.sneeze）
  // X-2.3、X-1.55　炉缝里的烟往回缩一下、两下；老君凑近一截、又一截　｜看：老君与炉缝之间
  // X-.86　长长一吸　X-.14 憋住　X 炸：八道铁环飞向八方，镜头被掀回去　｜看：满天的环
  // X+.62　硬切：一张脸，一脸胡子。静　　　　　　　　　　　　　　　　｜看：胡子缝里的两只眼
  // 话0起-.62　双人，烟里：先亮一只眼，隔 .44 秒再亮一只　　　　　　　｜看：那双眼
  // 话0　老君说到一半，胡子才慢慢滑下来
  // 话1起-.42　特写，看得见瞳仁　话1“烟熏的。”说完眨两下　　　　　　｜看：瞳心那点橘红
  '5-9': (t, u, c) => {
    const q0 = c.line(0), q1 = c.line(1), X = Math.min(2.6, q0.at - 1.7), x = t - X, z = sneeze(t, X), b = x > 0 ? 1 - Math.exp(-x * 0.9) : 0;
    const C1 = X + 0.52, C2 = q0.at - 0.56, C3 = q1.at - 0.42, E1 = C2 + 0.24, E2 = C2 + 0.68, clr = at(t, q1.end - 0.05, c.dur - 0.05, 'io'), two = t >= C2, CE = E2 + 0.20, ecu = two && t < CE, close = t >= C3;
    const in1 = Math.max(z.sniff * 0.7, z.inhale), s = c.set('bagualu', { mode: 'out', door: 0.10 + 0.06 * in1, inhale: x < 0 ? in1 : 0, burst: b, heat: x < 0 ? 1 + 0.35 * z.inhale - 0.5 * z.hold : 1, vol: !two }), D = s.DAIS;
    // 老君：每吸一下他就凑近一截；炸开时整个人往后栽，胡子翻上来贴了一脸
    const step = 0.35 * at(t, X - 2.05, X - 1.7, 'io') + 0.35 * at(t, X - 1.3, X - 0.95, 'io') + 0.30 * at(t, X - 0.75, X - 0.2, 'io'), blow = at(x, 0.02, 0.28, 'out'), peel = at(t, C2 - 0.34, C2 - 0.04, 'io');
    const lz = two ? 4.15 : lerp(4.62 - 0.55 * step, 5.05, blow), lx = two ? 0.52 : 0;
    const lao = c.actor('laojun').at(lx, D, lz).floor(D).face(two ? 200 : 180).offer(1).carry('plate', { up: 0.03, roll: two ? -24 : 0 }).alive({ blink: 0 }); if (x < 0) lao.peer(0.15 + 0.95 * step); else lao.peer(two ? 0.35 * at(t, q0.at - 0.2, q0.at + 0.6) : 0);
    lao.mood('好奇').mood('贪看', x < 0 ? 0.8 * step : 0).mood('愣', at(x, 0, 0.05)).beard(at(x, 0.03, 0.22, 'out') * (1 - peel)).tilt([x > 0 ? -16 * blow + 13 * at(x, 0.34, 0.75, 'io') : 0, 0, 0]);
    if (x < 0) { // 凑近是小步挪过去的：一只脚先出，另一只跟上，踩实了的那只不滑
      const G = [[X - 2.05, X - 1.7, 0.35], [X - 1.3, X - 0.95, 0.35], [X - 0.75, X - 0.2, 0.30]]; ['L', 'R'].forEach((sd, k) => { let go = 0, up = 0; for (const [a0, a1, w0] of G) { const h = (a1 - a0) * 0.5, b0 = a0 + k * h, v = at(t, b0, b0 + h, 'io'); go += w0 * v; up += Math.sin(Math.PI * v); } const q = lao.point('foot' + sd).clone(); lao.leg(sd, { p: V(q.x, q.y + 0.045 * up, q.z - 0.55 * (go - step)), space: 'world' }); });
    } else if (!two) lao.at(lx, D + 0.22 * Math.sin(Math.PI * at(x, 0.02, 0.36)), lz); // 被气浪掀得两脚离地
    const wp = V(0, D + 0.18, 2.35), ey = wp.clone().add(V(0, 1.26, 0.1)); lao.gaze(x < 0 ? s.anchors.doorOut : two ? ey : [0, D + 1.6, 1]).expr({ blink: x < 0 ? blink(t, 0.7) : Math.max(1 - at(x, 0.72, 0.8), blink(t, X + 1.0, 0.14)) }); c.say(lao, '太上老君');
    if (!two && t < C1) { // 侧面：他往前凑，炉子往里吸；气浪把镜头也掀回去
      const back = at(x, 0, 0.34, 'out3'), A = { p: [6.0, 2.9, 7.6], l: [0.1, 3.0, 2.1], fov: 31 }, B = { p: [4.3, 2.75, 5.5], l: [0.1, 2.85, 3.25], fov: 24 }, W = { p: [8.0, 3.2, 13.2], l: [0.1, 4.3, 0.8], fov: 46 };
      cv(c, mixCam(mixCam(A, B, at(t, 0, X - 0.1, 'io')), W, back)); c.clip(0.1, 4000); c.shake(x > 0 ? 0.25 * Math.exp(-x * 4) : 0.012 * z.inhale); if (x > 0) c.flash(0.55 * Math.exp(-x * 16), [0.95, 1, 1]);
    } else if (!two) { // 全安静了。一张脸，一脸胡子
      const q = at(t, C1, C2); cv(c, { p: [0.30, D + 1.60, lerp(3.22, 3.30, q)], l: [0.0, D + 1.60, lz], fov: 19 }); c.clip(0.1, 4000); c.focus([0, D + 1.6, lz], 0.2);
    } else {
      const w = wk(c).at(wp).floor(D + 0.18).face(close ? 6 : -4).pose('stand').pose({ lean: [6, 0, 0], spine: [8, 0, 0] }).mood('困', 0.35 * (1 - at(t, C3, q1.at))).alive({ blink: 0 }).u('uSoot', 0.6).u('uShi', 1), op = at(t, E1, E1 + 0.12, 'out');
      idle(w, t, 0.6); const L0 = lao.point('eye').clone();
      // 先一只，再一只；看清了是谁，说完眨了眨
      w.expr({ blink: Math.max(1 - op, blink(t, q0.at + 0.7), blink(t, q1.end + 0.12, 0.2), blink(t, q1.end + 0.42, 0.2)), smile: lerp(-0.45, 0.3, at(t, q1.at, q1.end)) }).side('L', { lid: 1.25 }, 1 - at(t, E2, E2 + 0.12, 'out'));
      w.gaze(close ? L0.clone().add(V(-0.9, -0.05, 0.3)) : L0.clone().add(V(-0.75, 0.02, 0.6)), 1, { head: 0.6 }).u('uEye', lerp(0.34 + 0.55 * hit(t, E1 + 0.05, 5) + 0.45 * hit(t, E2 + 0.05, 5), 0.20, at(t, C3 - 0.5, C3 + 0.05))).u('uCore', ecu ? 1 : 0.55).u('uChest', lerp(0.12, 1, at(t, C3 - 0.6, C3 + 0.2))); c.say(w, '悟空');
      if (ecu) { const k = at(t, C2, CE, 'lin'); cv(c, { p: [lerp(-0.20, -0.17, k), D + 1.49, lerp(4.05, 3.97, k)], l: [ey.x + 0.045, D + 1.475, ey.z], fov: 9.6 }); c.focus(w.point('eye'), 0.10); lao.hide?.(); c.fx('a5b_yanbi', { p: V(0, D + 1.5, -7) }); } // 就两只眼睛：黑烟里先开一只，再开一只。全片眼里头一回有火
      else if (!close) { cv(c, mixCam({ p: [-1.50, D + 1.46, 5.45], l: [0.33, D + 1.46, 3.0], fov: 21 }, { p: [-1.42, D + 1.46, 5.30], l: [0.31, D + 1.46, 3.0], fov: 20 }, at(t, CE, C3))); c.focus(ey, 0.3); }
      else { cv(c, mixCam({ p: [0.10, D + 1.46, 3.75], l: [0.01, D + 1.40, 2.4], fov: 21 }, { p: [0.09, D + 1.45, 3.66], l: [0.01, D + 1.40, 2.4], fov: 21 }, at(t, C3, c.dur))); c.focus(ey, 0.12); lao.hide?.(); c.fx('a5b_yanbi', { p: V(-0.35, D - 0.4, -7), r: 3.4, k: (1 - clr) ** 2, col: 0x50545b }); }
      c.clip(0.05, 2000); c.hand(0.004, 0.4); c.rim({ col: 0xe0a860, int: 0.45 }); // 炉外的勾边近乎纯白，绒毛又比皮肤多吃两倍半；换成毛自己的金棕、压一半，下颌只留一道连着的毛边
      // 烟里逆光；正面偏左给一盏弱的冷光，脸上的灰、甲上的焦痕才看得见。眼睛睁开那一下，是全片眼里头一回有火
      const rv = at(t, C3 - 0.3, C3 + 0.2), op2 = op * 0.6 + 0.4 * at(t, E2, E2 + 0.12); c.light(2, [-0.9, D + 2.2, 1.6], 0xfff0d8, 1.3 + 3.7 * rv).light(3, close ? [0.8, D + 1.5, 4.2] : [-1.25, D + 1.75, 4.3], close ? 0xfff0d8 : 0xeaf0ff, lerp(1.7, 1.6, rv), close ? 0 : 4).look({ key: { int: lerp(0.45, 1.3, rv) }, fill: { int: lerp(0.14, 0.38, rv) }, hemi: { int: lerp(0.16, 0.32, rv) + 0.18 * clr }, env: { k: lerp(0.16, 0.5, rv) } });
      if (!close) c.light(1, ey.clone().add(V(0, 0, 0.28)), 0xff9a4a, (ecu ? 0.05 : 0.10) * op2 + 0.22 * hit(t, E1 + 0.04, 4) + 0.18 * hit(t, E2 + 0.04, 4), 0.9);
      c.fx('smoke', { key: 'veil', pos: [close ? 0 : 0.6, D + 0.5, close ? 0.2 : 0.9], area: close ? 1.2 : 1.6, n: 26, size: [0.5, 1.4], speed: [0.12, 0.4], col: 0x565c62, k: 0.6 * (1 - clr) });
    }
    if (x > 0) {
      // 炸开头一瞬是白火，跟着喷出来的全是灰黑的浓烟；全景里往外滚，近脸时从老君身后卷上来，双人时堆成一堵翻滚的烟墙，右边留一条亮天；他说完，烟散、天又亮
      const G9 = 1 + 0.75 * at(x, 0, 0.18, 'out'), dk = at(x, 0.02, 0.17), mixc = (a, b0, k) => new THREE.Color(a).lerp(new THREE.Color(b0), k), roll = t * 0.12;
      if (t < C1) c.vol('puff', { e0: [0, D + 1.2 + 0.5 * b, -0.9, (1.7 + 2.9 * b) * G9], e1: [1.7 + 5.5 * b, D + 1.1 + 0.8 * b, -0.6, (1.4 + 2.8 * b) * G9], e2: [-1.6 - 4.5 * b, D + 1.4 + 1.5 * b, -0.9, (1.4 + 2.8 * b) * G9], e3: [0.5, D + 3.2 + 6.0 * b, -1.0, (1.5 + 3.0 * b) * G9], flat: 0.98, softness: 1.5, curl: 0.45, dens: 1.6, flow: [0.1, 0.9, 0.05], lit: mixc(0xffffff, 0x6a6c70, dk), ambT: mixc(0xf0f6fa, 0x4a4e54, dk), ambB: mixc(0xb4c4ce, 0x1c1e22, dk), amb: lerp(1.7, 0.7, dk) });
      else if (!two) { const up = at(t, C1 - 0.05, C2 + 0.10, 'lin'), Y = lerp(-1.25, 1.15, up); c.vol('puff', { e0: [-1.5, D + Y, 8.6, 1.9], e1: [1.7, D + Y - 0.5 + 0.4 * up, 8.9, 1.7], e2: [-3.6, D + Y - 0.4, 9.6, 2.0], e3: [0.3, D + Y - 0.9, 8.2, 1.7], flat: 0.98, softness: 1.3, curl: 0.5, dens: 1.6, flow: [0.1, 0.9, 0.05], lit: 0x74767a, ambT: 0x53575d, ambB: 0x202226, amb: 0.75 }); }
      else { const F = 1 - 0.55 * clr; c.vol('puff', { e0: [0.6 - 0.8 * clr, D + 1.0 + 0.1 * Math.sin(roll * 5) - 0.6 * clr, -2.9, 2.7 * F], e1: [3.0 + 0.4 * clr, D + 0.4 - 0.6 * clr, -2.0, 1.55 * F], e2: [-0.4 - 1.2 * clr, D + 3.0 + 0.6 * clr, -3.4, 2.3 * F], e3: [2.7 - 0.5 * clr, D + 2.9 + 0.7 * clr, -2.8, 1.45 * F], flat: 0.98, softness: 1.5, curl: 0.55, dens: 1.5 * (1 - 0.5 * clr), flow: [0.12, 0.8, 0.05], lit: mixc(0x9aa0a6, 0xd8dee2, clr), ambT: mixc(0x646b73, 0xb0bcc6, clr), ambB: mixc(0x282c32, 0x6c7680, clr), amb: 0.75 + 0.4 * clr }); }
      if (!two) { c.fx('shock', { pos: [0, s.FC.y, 0], at: X, r: 9, dur: 0.8, ground: 0, dust: 0.6, sparks: 0, dustCol: 0xf4f6f4 }); c.fx('debris', { kind: 'jade', pos: [0, s.FC.y, 0], at: X, n: 90, speed: [6, 24], size: 0.12, floor: 0, glow: 0.8, glowCol: 0xeafcff }); }
      c.fx('emitter', { key: 'sparks', burst: true, at: X, over: 0.1, n: 420, pos: [0, s.FC.y, 0], shape: 'ball', area: 1.6, dir: [0, 0.4, 1], cone: 180, speed: [5, 26], drag: 1.6, grav: 3, life: [0.5, 1.8], sprite: 'spark', size: [0.01, 0.03], stretch: 0.05, colors: [0xffffff, 0xeafcff, 0x9fd8ea], int: 9 });
    }
    // 炉缝里那缕烟：吸的时候往里缩，松了又飘出来
    if (x < 0.06) c.fx('smoke', { key: 'wisp', pos: [s.anchors.doorOut.x + 0.1, s.anchors.doorOut.y + 0.35, s.anchors.doorOut.z + 0.25], t: t + 1.6, n: 26, size: [0.10, 0.45], speed: [0.25, 0.7], col: 0xd8dee0, k: 1 - 0.8 * in1 });
    c.shadow([0, 2, 2.6], 6); 
  },
  // 0.00–0.46　一招手，棍子从下面飞上来，钻到脚底长成擎天柱　　　　　｜看：他的手 → 脚下
  // 0.46　切身后仰拍，踩着柱壁跑；0.63 顶穿第一层
  // 话0　慢下来：青天，月牙台上的仙官伸手一拦；悟空从他鼻子前面掠过，冲他挥手　｜看：仙官的脸
  // 1.75 破　话1　紫天，远一点：翻个跟头过去　3.31 破　话2　绛天，更远：话没说完人已经没了
  // 4.70 破　5.1　一：横扫，三个兵（挺枪的、举盾的、弓着的）挨个飞出去　6.1　二：踩着盾往上一翻，盾底下那位给压得一矬　7.15　三：踩着人家大腿一蹬，棍子朝天把人瀑劈成两半　｜看：他，再看那三张吓坏了的脸
  // 8.2–9.0　回到身后，直直撞向地砖的背面　｜看：正中那一点
  '5-10': (t, u, c) => {
    // 三声“请留步”里世界慢下来，三声之间猛冲。τ 是塔里的时间：楼板、柱子、人的高度全跟它走
    const Q = [0, 1, 2].map((i) => c.line(i)), vY = (T) => (yOf(T + 0.01) - yOf(T - 0.01)) / 0.02, PASS = [0.45, 0.36, 0.20], RISE = [2.1, 2.6, 3.2], ks = [[0, -0.55, 0.9], [0.46, 0.12, 1.5]];
    GUAN.forEach((g, i) => { const v = vY(g.t), up = RISE[i] / v / 0.5, m = Q[i].at + PASS[i] * Q[i].dur, T = g.t + 1.35 / v; ks.push([Q[i].at - 0.04, T - up * (m - Q[i].at + 0.04), up], [Q[i].end - 0.08, T + up * (Q[i].end - 0.08 - m), up]); });
    // 第三声之后三场小仗，每一场中间世界慢下来半秒，场与场之间又猛冲
    const CA = Q[2].end + 0.30, CB = Q[2].end + 1.45, CC = Q[2].end + 2.49, CD = Q[2].end + 3.57;
    ks.push([Q[2].end + 0.04, 4.86, 1.6], [CA, 5.50, 1.4], [CA + 0.57, 5.86, 0.32], [CA + 0.99, 5.97, 0.32], [CB + 0.04, 6.25, 1.5], [CB + 0.36, 6.50, 0.32], [CB + 0.66, 6.59, 0.32], [CC, 6.76, 1.4], [CC + 0.32, 7.18, 0.32], [CC + 0.80, 7.32, 0.32], [CD, 7.72, 1.5], [c.dur, 9.0, 1.4]); // 镜头穿过楼板的那几格都落在硬切点上，画面里不会糊一片
    const tau = (x) => herm(x, ks) + (x >= CC ? 0.085 * (1 - at(x, CC, CC + 0.32)) : 0) /* 硬切那一格直接落在楼板上面，不让板沿挡人 */, T = tau(t), inv = (v) => { let a = 0, b = c.dur; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; tau(m) < v ? (a = m) : (b = m); } return a; };
    const y = yOf(T), a = phiOf(T), ca = camPhi(T), JUMP = 0.46, fight = t < CA ? 0 : t < CB ? 1 : t < CC ? 2 : t < CD ? 3 : 4, pour = at(t, CA - 0.2, CA + 0.4), EN = c.dur - 0.7;
    c.set('cengtian', { t: T, rod: t >= JUMP, helix: !fight, bing: pour * (1 - at(t, EN, EN + 0.5)), bingFrom: 24 });
    const w = wk(c); let P;
    if (t < JUMP) {
      // 一招手，棍子从下面飞上来，钻到脚底，猛地长成柱子，把他顶起来
      const g = at(t, 0.20, 0.44, 'in'), top = lerp(-9, 0, at(t, 0.04, 0.24, 'out')); P = V(0, y + 0.10 * hit(t, 0.24, 9), 0);
      w.at(P).face(18).floor(null).pose('float', 1 - at(t, 0.18, 0.28)).pose('surf', at(t, 0.18, 0.28)).mood('得意').arm('R', { p: [0.30, 0.62 - 0.35 * at(t, 0.03, 0.13), 0.55], pole: [1, -0.5, 0], fingers: [-0.1, lerp(1, -0.3, at(t, 0.03, 0.13)), 0.6], palm: [0, 0.3, 1], hand: 'point' }).gaze([0.3, y + 1.2, 6]);
      c.fx('ruyi', { from: [0, y - 34, 0], to: [0, y + top - 0.02, 0], thick: lerp(1, 18.7, g), flow: g, gold: 0.8 * g, hot: 0.15 * hit(t, 0.24, 5), spin: t * 2 });
      { const o = at(t, 0.16, 0.40, 'io'); cv(c, { p: [0.55, y + lerp(0.95, 0.30, o), lerp(2.1, 3.3, o)], l: [0, y + lerp(1.02, 0.80, o), 0], fov: 38, roll: -0.05 }); } c.clip(0.1, 900); c.shake(0.06 * hit(t, 0.24, 6)); c.flash(0.04 * hit(t, 0.24, 20), [1, 0.95, 0.82]);
      c.light(0, [1.2, y + 1.6, 2.6], 0xffe8c0, 9, 9).light(1, [-1.6, y + 0.2, -1.4], 0xffd890, 8, 9); c.shadow([0, y + 0.8, 0], 3); c.post({ mblur: 0 }); return;
    }
    // —— 踩着柱壁跑：身体的“上”朝外，脸朝天；第三声之后纵身离柱，打上去
    const f = footAt(T), stepV = [[JUMP, 9], [Q[0].at - 0.05, 7], [Q[0].at + 0.1, 2.6], [Q[0].end - 0.1, 2.6], [Q[0].end + 0.05, 10], [Q[1].at - 0.05, 10], [Q[1].at + 0.1, 2.8], [Q[1].end - 0.1, 2.8], [Q[1].end + 0.05, 10], [Q[2].at - 0.05, 10], [Q[2].at + 0.1, 3], [Q[2].end, 6], [c.dur, 9]], run = travel(t, stepV);
    const er = V(Math.sin(a), 0, Math.cos(a)), et = V(Math.cos(a), 0, -Math.sin(a)), up = V(0, 1, 0), RF = lerp(3.5, 2.6, at(t, CD - 0.01, CD)), O = V(Math.sin(a) * RF, y, Math.cos(a) * RF), L = (o, u0, e) => O.clone().addScaledVector(et, o).addScaledVector(up, u0).addScaledVector(er, e), bing = [], jin = []; // L：以他为原点的 [横, 上, 朝外]
    // 经过仙官时他蹬离柱子，从人家鼻子前面翻过去：一位给个笑脸，一位翻个跟头，一位只来得及看见脚底
    const ci = [0, 1, 2].find((i) => t > Q[i].at - 0.10 && t < Q[i].end + (i === 2 ? -0.02 : 0.02)), by = ci === undefined ? null : { g: GUAN[ci], m: Q[ci].at + PASS[ci] * Q[ci].dur, er: V(Math.sin(GUAN[ci].a), 0, Math.cos(GUAN[ci].a)), sd: ci === 1 ? 1 : -1 };
    if (by) { const q = (t - by.m) / Q[ci].dur, et = V(by.er.z, 0, -by.er.x).multiplyScalar(by.sd), pp = V(...by.g.stand).addScaledVector(by.er, [-1.62, -1.75, -2.2][ci] - 1.2 * q * q).addScaledVector(et, 0.25);
      w.at(pp.x, y - 0.75, pp.z).face(by.g.a / DEG + [18, 0, 40][ci] * by.sd).pose('float').pose({ spine: [6, 0, 0], legL: { p: [0.10, 0.34, -0.18], foot: [40, 0], air: 1 }, legR: { p: [0.12, 0.10, -0.30], foot: [50, 0], air: 1 }, tail: { lift: -40, curl: 40, side: 0 } }).mood('得意');
      if (ci === 0) w.lean([10, 0, 14 * q]).arm('R', { p: [0.42, 0.50, 0.42], pole: [1, -0.5, 0], fingers: [0.1, 1, 0.1], palm: [0, 0.05, 1], hand: 'wave' }).arm('L', { p: [0.5, -0.5, -0.2], hand: 'relax' }); if (ci === 1) w.pose('tuck').flip([-30 - 330 * at(q, -0.42, 0.42, 'io'), 0, 0]); if (ci === 2) w.pose({ armR: { p: [0.05, 0.98, 0.10], hand: 'fist' }, armL: { p: [0.3, -0.8, -0.2], hand: 'fist' } }).lean([-6, 0, 0]);
    } else if (!fight) { w.at(...f).face(a / DEG + 180).tilt([-90, 0, 0]).run(run); }
    P = fight ? L(0, 0.35, 0) : V(Math.sin(a) * (ROD + 0.7), y, Math.cos(a) * (ROD + 0.7));
    let FC0 = null; const yw = (d) => a / DEG + d, AIR = { legL: { p: [0.14, 0.40, 0.30], pole: [0.3, 0, 1], foot: [30, 0], air: 1 }, legR: { p: [0.16, 0.06, -0.34], pole: [0.3, 0, 1], foot: [45, 0], air: 1 }, tail: { lift: 10, curl: 70, side: 20 } };
    if (fight === 1) { // 一　横扫。棍子抡过来，三个兵一个接一个弹出去；抡到头，定住，世界慢半秒
      const S0 = [[CA, 200], [CA + 0.16, 184, 'io'], [CA + 0.58, -74, 'io'], [CA + 1.10, -86, 'out']], sw = kf(t, S0), act = (x) => travel(x, [[CA, 1.2], [CA + 0.54, 1.2], [CA + 0.62, 0.16], [CA + 1.02, 0.16], [CA + 1.12, 1.4]]), when = (v) => { let x0 = CA, x1 = CA + 0.60; for (let i = 0; i < 20; i++) { const m = (x0 + x1) / 2; kf(m, S0) > v ? (x0 = m) : (x1 = m); } return x0; };
      const dirS = (d) => er.clone().multiplyScalar(Math.cos(d * DEG)).addScaledVector(et, Math.sin(d * DEG)), sd = dirS(sw).addScaledVector(up, 0.16 * Math.sin(sw * DEG)).normalize();
      w.at(L(0, -0.55, 0)).face(yw(sw + 80 - 14 * at(t, CA + 0.55, CA + 0.9, 'out'))).floor(null).pose('float').pose({ lean: [22, 0, 20], spine: [10, -30, 6], head: [-14, 0, -10], ...AIR, legL: { p: [0.52, 0.50, 0.34], pole: [0.8, 0, 1], foot: [20, 0], air: 1 }, legR: { p: [0.44, 0.16, -0.46], pole: [0.4, 0, 1], foot: [50, 0], air: 1 } }).mood('怒').mood('用力', win(t, CA + 0.1, CA + 0.6, 0.1)).mood('得意', at(t, CA + 0.72, CA + 0.9));
      const gp = L(0, 0.44, 0).addScaledVector(sd, 0.36); w.arm('R', { p: gp, space: 'world', grip: true, pole: [1, -0.5, 0] }).arm('L', { p: gp.clone().addScaledVector(sd, -0.26), space: 'world', grip: true, pole: [1, -0.5, 0.2] }).hold('staff', 'R', { len: 2.3, mode: 'free', pos: gp.clone().addScaledVector(sd, -0.42), dir: sd });
      // 三个兵挨打的方位与高低各不相同；飞出去的落点是照画面摆好的：全在棍子这一侧。头一个肚子上挨个正着，弓成一张弓；第二个举着盾，连人带盾被掀下去；第三个还保持着挺枪的架势，直挺挺往后飞
      // 三张脸都朝着镜头，看得清谁在干什么、怕成什么样；人堆全退到后头去
      const act1 = act(CA + 0.62), S3 = [[2, 0.95, 1.35, [-1.42, 1.02, -1.0], [-14, -16], [0, 1, 0], 'gong', 52], [-28, -0.75, 1.35, [-2.12, -0.98, -0.5], [-10, 20], [-1, 0.25, 0], 'dun', 24], [-58, 0.12, 1.86, [-3.30, 0.62, -0.6], [-20, -10], [-0.4, 1, 0], 'ci', 66]];
      S3.forEach(([th, h, r, F, tl, fr, clip, yaw], i) => { const ti = when(th), q = act(t) - act(ti), d = dirS(th), C0 = L(0, 0.35 + h, 0).addScaledVector(d, r), g = q / Math.max(act1 - act(ti), 0.02), f = clamp(g), o = { yaw: yw(yaw), tilt: [tl[0] * g, tl[1] * g], scale: 0.92, clip, phase: clip === 'gong' ? clamp(q / 0.10) : clip === 'dun' ? 0.3 + 0.9 * q : 1 };
        if (q < 0) { o.pos = C0.addScaledVector(et, -q * 11 * fr[0]).addScaledVector(up, -q * 11 * fr[1]); o.tilt = [0, 0]; if (clip === 'ci') o.phase = clamp(1 + q * 1.6); } else { o.pos = C0.clone().lerp(L(...F), f); if (g > 1) o.pos.addScaledVector(L(...F).sub(C0).normalize(), 3.2 * (q - act1 + act(ti))); o.pos.addScaledVector(up, 0.25 * Math.sin(Math.PI * f)); }
        jin.push(o); if (clip === 'dun') { const k = dunOf(o); c.fx('a5b_dun', { key: 'f1', p: k.p, n: k.n, r: 0.46, spin: 0.4 }); } if (q < 0) return;
        c.fx('emitter', { key: 'hit' + i, burst: true, at: ti, t: ti + q * (i === 2 ? 0.75 : 1.1), over: 0.02, n: i === 2 ? 44 : 30, pos: L(0, 0.40 + h * 0.6, 0).addScaledVector(d, r - 0.05), shape: 'ball', area: 0.08, dir: dirS(th - 90).toArray(), cone: 75, speed: [1.5, 9], drag: 3.5, grav: 4, life: [0.18, 0.55], sprite: 'spark', size: [0.004, 0.011], stretch: 0.022, colors: [0xffffff, 0xffe2a0, 0xffb858], int: 9 }); c.shake(0.05 * hit(t, ti, 9)); });
      w.gaze(L(0, 0.3, 0).addScaledVector(dirS(lerp(sw, 10, at(t, CA + 0.62, CA + 0.85))), 3), 1, { head: 0.55 });
      const k = at(t, CA, CB, 'lin'); FC0 = { p: L(0.75 - 0.35 * k, -0.20 - 0.12 * k, 4.4 - 0.2 * k).toArray(), l: L(-0.86, 0.26, 0).toArray(), fov: 33, roll: -0.05 + 0.04 * k };
    } else if (fight === 2) { // 二　借力。踩着一个兵的盾往上一翻；踩实的那一下慢下来
      const L1 = CB + 0.36, L2 = CB + 0.62, h = kf(t, [[CB - 0.1, 0.90], [CB, 0.88], [L1, -0.10, 'in'], [L2, -0.34, 'io'], [CC, 0.85, 'out']]), cr = win(t, L1 - 0.03, L2 + 0.02, 0.10), go = at(t, L2, CC, 'lin'), off = travel(Math.max(t, L2), [[L2, 2.0], [CC, 6]]);
      const sh = kf(t, [[CB, -0.55], [L1 - 0.03, 0, 'io'], [L1, 0], [L2, -0.24, 'io']]) - 0.08 * off, sx = kf(t, [[CB, -2.0], [L1 - 0.03, 0, 'out']]) - 0.10 * off, // 兵从左下方滑到他脚底下，他从上头落下来踩住：两个人从头到尾隔着一米
        nrm = V(0, 1, 0).addScaledVector(et, lerp(-0.45, -0.04, at(t, CB, L1)) - 0.25 * go).addScaledVector(er, 0.16), SC = L(0.0 + sx, -0.62 + sh, 0);
      w.at(L(0.05 * go, -0.535 + h, 0)).face(yw(38)).floor(null).pose('float').pose('surf', at(t, CB + 0.18, L1)).pose({ hips: [0, -0.20, 0], lean: [16, 0, 0], spine: [16, 0, 0] }, cr).pose('float', at(t, L2 + 0.02, L2 + 0.14)).pose('tuck', 0.45 * win(t, L2 + 0.08, CC + 0.1, 0.10)).head({ pitch: -16 * at(t, L2, L2 + 0.12) }).flip([0, 0, 360 * at(t, L2 + 0.04, CC - 0.02, 'io')]).mood('得意').mood('用力', cr);
      const sdir = V(0, 0, 0).addScaledVector(et, -0.92).addScaledVector(up, 0.38).addScaledVector(er, -0.12).normalize(); w.arm('R', { p: [0.55, -0.15, -0.20], pole: [1, -0.4, -0.4], hand: 'grip' }).arm('L', { p: [0.72, 0.18, 0.40], pole: [1, -0.4, 0], hand: 'palm' }).hold('staff', 'R', { len: 1.9, aimW: go > 0 ? w.dir('hips', [-0.5, 0.75, -0.3]) : sdir, grip: 0.45 }).gaze(L(0.6, 2.8, 2.6), 1, { head: 0.5 });
      // 顶盾的那位：两手托着盾，脖子缩进肩里；踩实了整个人往下一矬，眼睛还瞪着镜头。先定盾，再照盾把人挂到底下
      const ya = kf(t, [[L1 - 0.02, 0], [L1 + 0.06, 0.8, 'out'], [L2, 1, 'io'], [L2 + 0.25, 0.25, 'io']]), hold = { yaw: yw(30), tilt: [0, -4 - 10 * go], scale: 1, clip: ya > 0 ? 'dunYa' : 'dun', phase: ya > 0 ? ya : 0.2 + t, pos: V() }, dk = dunOf(hold); hold.pos = SC.clone().sub(dk.p); jin.push(hold); c.fx('a5b_dun', { p: SC, n: nrm, r: 0.50, spin: 0.6 + 0.6 * off });
      // 他刚翻起来，一杆枪从左边捅到他原来站的地方；上一个挨了棍的还弓着，正从后头掉下去
      const T2 = travel(t, [[CB, 2.4], [L1, 0.7], [L2, 0.7], [CC, 2.6]]); jin.push({ pos: L(-2.15 + 0.35 * at(t, L2 - 0.06, L2 + 0.16, 'out'), 0.55 - 0.35 * T2, -0.35), yaw: yw(68), tilt: [4, -6], scale: 0.95, clip: 'ci', phase: at(t, L2 - 0.08, L2 + 0.10, 'out') }, { pos: L(-4.3, 1.9 - 0.8 * T2, -1.3), yaw: yw(46), tilt: [-22 - 14 * T2, -14], scale: 0.95, clip: 'gong', phase: 1 });
      c.shake(0.06 * hit(t, L1, 8) + 0.05 * hit(t, L2, 8)); if (t > L1) c.fx('emitter', { key: 'dun', burst: true, at: L1, over: 0.03, n: 50, pos: L(0, -0.55, 0), shape: 'ring', area: 0.4, dir: [0, 0.3, 0], cone: 170, speed: [1, 6], drag: 3, grav: 4, life: [0.15, 0.5], sprite: 'spark', size: [0.007, 0.018], stretch: 0.03, colors: [0xffffff, 0xffe2a0, 0xffb858], int: 8 });
      const k = at(t, CB, CC, 'lin'), ry = t < L1 ? 0.95 * Math.max(0, h) : 0.26 * Math.max(0, h + 0.34) * at(t, L2, L2 + 0.1); FC0 = { p: L(1.9, -0.95 - 0.10 * k, 4.0).toArray(), l: L(-0.45, -0.30 + ry, 0).toArray(), fov: lerp(34, 47, at(t, L2, CC, 'io')), roll: 0.05 - 0.04 * k }; // 比从前退开一步、压低一点：盾底下那张脸得在画里
    } else if (fight === 3) { // 三　劈开。棍子朝天一举，压下来的人瀑从正当中裂成两半，贴着他两边滚下去
      // 头一格就踩实在一个兵的肚子上：右脚蹬到底、膝弯到底，停三格；那位被踩得对折起来。然后弹起，棍子朝天劈上去
      const act = travel(t, [[CC, 1.4], [CC + 0.26, 1.4], [CC + 0.36, 0.24], [CC + 0.80, 0.24], [CC + 0.92, 1.4]]), th = at(t, CC + 0.10, CC + 0.34, 'out'), sp = at(t, CC + 0.12, CC + 0.34, 'out'), rise = 0.46 * sp + 0.10 * at(t, CC + 0.34, CD, 'lin'), OY = -0.66 - 0.05 * at(t, CC, CC + 0.08, 'out') * (1 - sp) + rise;
      w.at(L(0, OY, 0)).face(yw(10)).floor(null).pose('fly').pose({ lean: [-4, 0, 0], spine: [-10, 0, 0], head: [-26, 0, 0], armR: { p: [0.10, lerp(0.35, 0.97, th), lerp(0.55, 0.20, th)], pole: [1, 0, 0.1], hand: 'grip' }, armL: { p: [0.42, -0.72, -0.30], pole: [1, 0, -0.6], hand: 'fist' }, legL: { p: [0.04, 0.02, -0.14], foot: [60, 0], air: 1 }, legR: { p: [0.06, 0.38, 0.16], foot: [60, 0], air: 1 } })
        .pose({ hips: [0, -0.27, 0.02], lean: [14, 0, 0], spine: [16, 0, 0], head: [-32, 0, 0], armL: { p: [0.66, -0.10, -0.10], pole: [1, -0.4, -0.4], hand: 'palm' }, legR: { p: [0.10, 0.02, 0.12], pole: [0.8, 0, 1], foot: [4, 14], air: 1 }, legL: { p: [0.26, 0.34, -0.10], pole: [1, 0, 0.8], foot: [30, 0], air: 1 } }, 1 - at(t, CC + 0.12, CC + 0.26, 'io')).mood('用力').mood('得意', at(t, CC + 0.45, CC + 0.6)).hold('staff', 'R', { len: 2.3, aimW: up.clone().addScaledVector(er, 0.05).addScaledVector(et, -0.22).normalize(), grip: lerp(0.10, 0.36, sp) }).gaze(L(0.3, 3.4, 2.4), 1, { head: 0.45 });
      const dn = act - travel(CC + 0.12, [[CC, 1.4], [CC + 0.26, 1.4]]), kick = Math.max(dn, 0); // 三位：脚底下对折的那个被蹬得往下沉；左边挺枪的、右边举盾的给气浪往两边推开
      jin.push({ pos: L(-0.16 - 0.2 * kick, -0.85 - 1.5 * kick, -0.18), yaw: yw(64), tilt: [-62, 0], scale: 1, clip: 'gong', phase: 0.62 + 0.38 * at(t, CC, CC + 0.08, 'out') }, { pos: L(-1.55 - 0.9 * kick, 0.75 - 0.9 * act, -0.15), yaw: yw(50), tilt: [-8, -10 - 40 * kick], scale: 0.95, clip: 'ci', phase: 1 });
      const sd3 = { pos: L(1.62 + 0.9 * kick, 0.42 - 0.8 * act, -0.10), yaw: yw(-26), tilt: [-8, 10 + 40 * kick], scale: 0.95, clip: 'dun', phase: 0.1 + 0.8 * act }, dk = dunOf(sd3); jin.push(sd3); c.fx('a5b_dun', { key: 'f3', p: dk.p, n: dk.n, r: 0.46, spin: 1.1 });
      for (let i = 0; i < 28; i++) { const v = 11 * (0.85 + 0.3 * hash(i * 3.1)), H = 17, yy = 6.5 - ((((hash(i * 7.7) * H + v * act) % H) + H) % H), s0 = (hash(i * 5.3 + 2) - 0.5) * 3.4, sg = s0 >= 0 ? 1 : -1, op = smooth(clamp((2.9 + 0.7 * hash(i) - yy) / 2.4)) * lerp(0.45, 1, at(t, CC, CC + 0.24)), ez = lerp(-5.2, -2.6, hash(i * 9.1)), x = s0 * 1.2 + sg * (1.5 + op * (1.0 + 1.2 * hash(i * 2.9))); // 人瀑退到他身后、柱子两边：缝还是从他头顶裂开，可再没有谁的胳膊腿伸到他跟前来。人不多、站得远、虚着：近了密了就是一堆没有脸的人偶，抢三位主兵的戏
        bing.push({ pos: L(x, yy, ez), yaw: yw(60 * (hash(i * 4.4) - 0.5)), tilt: [10 * Math.sin(i) + (op > 0.4 ? 0 : 180), sg * op * (60 + 70 * hash(i * 6.1))], scale: 0.86, clip: op > 0.4 ? 'tumble' : 'dive', phase: hash(i * 8.8) + 0.8 * act, rate: 0 }); }
      const tip = L(0.1, 1.70 + rise, 0.5); c.light(2, tip, 0xffe6b0, 5 * th, 4); c.fx('emitter', { key: 'pi', n: 90, pos: tip, shape: 'ball', area: 0.12, dir: [0, -0.3, 0], cone: 170, speed: [2, 7], drag: 2, grav: 5, life: [0.15, 0.5], sprite: 'spark', size: [0.007, 0.018], stretch: 0.03, colors: [0xffffff, 0xffe2a0, 0xffb858], int: 8 * th }); c.shake(0.05 * hit(t, CC + 0.28, 6));
      const k = at(t, CC, CD, 'lin'); FC0 = { p: L(0.55 - 0.3 * k, 1.55 + 0.25 * k + 0.10 * (1 - at(t, CC, CC + 0.26, 'io')), 4.55 - 0.1 * k).toArray(), l: L(0.0, 0.18 + 0.75 * rise, 0).toArray(), fov: 33, roll: -0.03 + 0.05 * k };
    } else if (fight === 4) { // 四　前头没人了。一头撞上去
      const q = 1.4 * (t - CD), tw = 360 * q; w.at(L(0, -0.5, 0)).face(yw(180 + tw)).floor(null).pose('fly').pose({ lean: [4, 0, 0], spine: [-4, 0, 0], head: [-34, 0, 0], armR: { p: [0.02, 0.98, 0.12], pole: [1, 0, 0], hand: 'fist' }, armL: { p: [0.30, -0.86, -0.22], pole: [1, 0, -0.6], hand: 'fist' }, legL: { p: [0.02, 0.02, -0.12], foot: [60, 0], air: 1 }, legR: { p: [0.0, 0.34, 0.12], foot: [60, 0], air: 1 } }).mood('用力');
      const pt = (x) => { const TT = tau(x), aa = phiOf(TT), z = 1.4 * (x - CD) * 6.283; return V(Math.sin(aa) * RF + Math.cos(z) * 0.5, yOf(TT) + 0.4, Math.cos(aa) * RF + Math.sin(z) * 0.5); }; c.fx('trail', { path: pt, width: 0.06 * at(t, CD, CD + 0.2), hold: 0.14, strands: 4, head: 0 });
    }
    if (bing.length) c.fx('tianbing', { key: 'near', mode: 'list', list: bing, cast: false, eye: 0.7, hui: 1 }); if (jin.length) c.fx('tianbing_jin', { list: jin, rim: 1.1 });
    // 仙官：站在台口，端着茶，该伸手伸手，该欠身欠身。一滴没洒
    let CM = null, kk = 0; const HI = t > Q[1].end && t < Q[2].at, Y = (r, h, da = 0) => [Math.sin(a + da) * r, y + h, Math.cos(a + da) * r]; // 第二声之后机位翻到他前头、横过来：柱子成了地，他迎着镜头跑过来，身后是一层层掉下去的楼
    const chase = HI ? { p: Y(3.15, 2.55, 0.26), l: Y(2.35, 0.0, 0.0), fov: 40, roll: 1.45 } : { p: Y(3.25, -2.15, -0.24), l: Y(1.75, 2.9), fov: 50, roll: 0.1 * Math.sin(T * 0.9) + 0.05 };
    GUAN.forEach((g, i) => {
      const L0 = Q[i]; if (t < L0.at - 0.5 || t > L0.end + 0.45) return; const x = c.actor('xianguan', i), er = V(Math.sin(g.a), 0, Math.cos(g.a)), sd = i === 1 ? 1 : -1, et = V(Math.cos(g.a), 0, -Math.sin(g.a)).multiplyScalar(sd), m = L0.at + PASS[i] * L0.dur;
      x.look(['qing', 'yuebai', 'jin'][i]).at(...g.stand).floor(g.stand[1]).face(g.a / DEG + 180 + sd * -16).offerTea(at(t, L0.at - 0.3, L0.at + 0.02, 'io')).mood('客气').alive({ blink: 0 }).expr({ blink: blink(t, m + 0.12) });
      x.head({ pitch: 9 * win(t, L0.at + 0.1, L0.end + 0.05, 0.16) }); c.say(x, '仙官', i);
      const E = V(...g.stand).add(V(0, 1.62, 0)), d = [2.35, 3.0, 4.3][i], th = [58, 54, 50][i] * DEG, q = at(t, L0.at - 0.1, L0.end);
      const cp = E.clone().addScaledVector(er, -d * Math.cos(th) - 0.25).addScaledVector(et, d * Math.sin(th)).add(V(0, -0.10, 0)), cl = E.clone().addScaledVector(er, lerp([-1.05, -1.2, -1.5][i], [-0.35, -0.7, -1.3][i], q)).add(V(0, -0.12, 0));
      if (i === ci) { kk = 1; CM = { p: cp.toArray(), l: cl.toArray(), fov: [34, 34, 33][i], roll: 0.03 * sd }; }
      c.light(1, E.clone().addScaledVector(er, -1.5).addScaledVector(et, 1.0).add(V(0, 0.5, 0)), 0xfff2dc, 3.2, 7); c.light(2, E.clone().addScaledVector(er, 0.9).addScaledVector(et, -0.8).add(V(0, 0.9, 0)), COLS[i + 1], 6, 6);
      if (i < 2 && by) w.gaze(E, 1, { head: 0.7 });
    });
    // 机位：追 → 停在仙官身边等他经过 → 再追；离柱以后三场小仗各有一个站得住的机位，硬切；最后回到他身后，一头撞上去
    let M = chase; if (fight === 4) { const k = at(t, CD, c.dur, 'in'); P.copy(w.point('chest')); M = { p: L(-0.55, -1.72 - 0.35 * k, 1.30).toArray(), l: L(-0.16, 1.3 + 1.2 * k, -0.30).toArray(), fov: lerp(46, 56, k), roll: 0.08 - 0.14 * k }; } if (FC0) { M = FC0; const e0 = V(...M.p); P.copy(V(...M.l).sub(e0).setLength(e0.distanceTo(w.point('chest'))).add(e0)); } // 对焦点钉在画面正中、他那么远的地方：引擎就当这台机器在跟拍他，他翻跟头也不糊，糊的只有往下掉的楼
    if (CM && !fight) M = CM; cv(c, M); c.clip(0.1, 900);
    BREAK.forEach((bT, i) => { const b0 = inv(bT); if (t > b0 && t < b0 + 1.4) c.fx('debris', { key: i, kind: i < 3 ? 'wood' : 'jade', pos: [0, SLAB[i], 0], dir: [0, 1, 0], at: b0, n: 90, area: 3, cone: 80, speed: [6, 26], size: [0.1, 0.5], grav: 14 }); c.flash(0.07 * hit(t, b0, 18), new THREE.Color(COLS[i + 1]).lerp(new THREE.Color(1, 0.97, 0.9), 0.7).toArray()); c.shake((i < 3 ? 0.20 : 0.10) * hit(t, b0, 6)); });
    if (pour > 0 && fight < 4) c.fx('tianbing', { mode: 'pour', t: T * 1.0, n: Math.round((fight === 3 ? 40 : 70) * pour), pos: [0, y, 0], top: 26, bottom: -16, r: [5.6, 8.6], speed: 26, scale: 0.95, hui: 1, zheng: 1, arc: [a / DEG + 60, a / DEG + 300], cast: false }); // 远处的人瀑：离他三米以外，绕到柱子那一侧，不挡在他跟前
    c.light(0, [Math.sin(ca + 1) * 4, y + 3, Math.cos(ca + 1) * 4], 0xffe8c0, 40, 30); if (fight) c.light(3, L(-1.5, 1.7, 2.0), 0xffeccc, 7, 7).light(1, L(1.3, 1.5, -1.3), 0xcfe2ff, 9, 5).focus(P, fight === 1 ? 0.14 : fight === 3 ? 0.36 : 0.2); else if (!kk) c.light(1, Y(3.4, HI ? 2.6 : -0.9, HI ? 0.55 : -0.5), 0xfff0d6, HI ? 9 : 7, 6).light(3, Y(3.9, 1.6, 0.35), 0xcfe2ff, 8, 6).focus(P, 0.3); // 追着跑的时候给他自己一盏跟身的灯：不然就是金柱子前头一块黑
    c.shadow([f[0], y, f[2]], 7);
    c.fx('a5b_fengxian', { p: V(...M.p), r: [1.2, 9], h: 40, v: vY(T) * Math.min(1.6, (tau(t + 0.01) - tau(t - 0.01)) / 0.02) * 0.6, k: (fight ? 0.28 : 0.5) * (1 - 0.8 * kk), col: 0xffe9c0 });
    c.post({ radial: fight === 4 ? 0.05 * at(t, CD, c.dur) : fight ? 0.010 : 0.030 * (1 - kk), radialC: [0.5, 0.55], mblur: fight === 2 ? 0.45 * (1 - at(t, CB + 0.28, CB + 0.36)) : fight === 3 ? 0.45 * at(t, CC + 0.40, CC + 0.6) : fight ? 0.45 : kk ? 0 : 0.5 }); // 追着跑那几段人和镜头一起往上冲，只在甩镜头的几格开运动模糊；踩盾、踩人那几格要看清脚底和脸，也不开；打起来以后对焦在他身上，他清楚、旁边的糊
  },
  // 0.05　殿A。地砖顶飞　0.42 金柱停在玉帝鼻尖前，满殿袖子往后一掀　　｜看：柱头
  // 0.92　切近：珠帘掀起一缕，玉帝眼睛都没眨　　　　　　　　　　　　　｜看：他的眼睛
  // 1.26　悟空落座，跷腿，1.8 起抖脚尖　　　　　　　　　　　　　　　　｜看：脚尖
  // 2.18　回殿A：满殿抬头看天花板；地砖转停　话0 太白　止-.95 慢的那一位才抬头｜看：右前第一位
  // 话1起-.55　切近：玉帝先不说话　话1“朕请他来的。”悟空脚尖停住，扭头，愣，嘴角压不住（接 6-1 大笑）
  '5-11': (t, u, c) => {
    const q0 = c.line(0), q1 = c.line(1), T0 = 0.05, STOP = 0.42, C1 = 0.92, C2 = q0.at - 0.90, CT = q0.at - 0.08, C3 = q1.at - 0.20, C4 = q1.end + 0.06, face = t >= CT && t < C3, lian = t >= C3 && t < C4, talk = t >= C4, near = (t >= C1 && t < C2) || talk, LAND = C1 + 0.34; // 殿A → 近 → 殿A（齐抬头）→ 太白的脸 → 3-1 那个珠帘正面 → 悟空
    const s = c.set('lingxiao', { tile: tileToss(t, T0, q0.at - 0.32, { to: [-2.0, 2.4], up: 2.4 }), sway: 0.6 * hit(t, STOP, 0.9), wind: 0.8 * hit(t, STOP, 2.2), cut: 1 }), A = s.anchors, p = { ...A.pillar, b: A.pillar.b.clone().add(V(0, 0.235, -0.09)), sit: A.pillar.sit.clone().add(V(0, 0.19, 0)) }; const PK = C3 + 0.03, PS = PK + 0.11; if (lian) { p.b.copy(A.nose).add(V(0, kf(t, [[PK, -0.175], [PS, -0.052, 'in'], [PS + 0.05, -0.070, 'out']]), 0.30)); p.a = p.b.clone().add(V(0, -2.6, 1.5)); p.r = 0.050; } // 一切过来，画面下沿就已经露着棍头那道弧边；它又往上拱了半寸，急停在鼻尖底下
    // 布景给的柱端对着胸口，抬到鼻尖前面
    // 金柱：冲得飞快，说停就停，只剩柱身嗡嗡地颤
    const ext = at(t, T0, STOP, 'in'), ST = lian ? PS : STOP, buzz = t > ST ? (lian ? 0.004 : 0.012) * Math.exp(-(t - ST) * 5) * Math.sin((t - ST) * 95) : 0, tip = p.a.clone().lerp(p.b, ext).add(V(buzz, 0, 0));
    if (t > T0) c.fx('ruyi', { from: p.a, to: tip, thick: p.r / 0.0225, gold: 1 }); c.shake(0.14 * hit(t, T0, 6) + 0.10 * hit(t, STOP, 8) * (lian ? 0 : 1));
    // 满殿仙官：先被风吹歪了袖子，再整整齐齐抬头。慢半拍的还是 3-1 那一位
    const up = at(t, C2 + 0.02, C2 + 0.32, 'io'), SLOW = 39; c.fx('xianguan', { places: A.officials.map((o, i) => (i === SLOW ? { ...o, clip: 'up', phase: at(t, C2 + 0.40, C2 + 0.72, 'io') } : o)), look: up, wind: 0.9 * hit(t, STOP - 0.1, 1.6) * at(t, 0.1, STOP), windDir: [0, 0.2, 1] });
    // 玉帝：纹丝不动。棍风掀起一缕珠子，刚够看见他眼睛都没眨。轮到他说话，还是 3-1 那张脸、那挂帘子、那一颗自己在动的珠子
    const calm = lian || talk, TIP = q1.at - 0.39, y = c.actor('yudi').at(A.throne).mood(calm ? '端坐' : '倦').alive({ blink: 0, drift: calm ? 0 : 0.2, breathe: calm ? 0.3 : 1 }), g = Math.min(1, 1.25 * hit(t, STOP, 0.75)) * at(t, STOP - 0.06, STOP + 0.08); if (calm) c.wind(0, 0, 0, 0);
    const shk = talk ? at(t, C4 + 0.16, C4 + 0.36) : 0, puff = lian ? hit(t, PS, 5) * at(t, PS - 0.05, PS + 0.05) : 0; if (calm) y.curtain({ sway: 0.10 * puff + 0.10 * shk, calm: 1 - at(puff, 0, 0.3), open: 0.30 * puff, lift: 0.6 * puff, gust: 0.4 * puff + 0.22 * shk, only: puff > 0.01 ? [5.5, 2.6] : null }).bead(t - TIP, 0.5 * shk); else { y.curtain({ sway: 0.18 + 0.5 * hit(t, STOP, 1.2), lift: g, gust: 1.6 * g, only: [5.5, 3] }); y.gaze?.(near ? [0.2, 3.2, -5.5] : [0, 2.4, 6], 1, { head: 0.1 }); } c.say(y, '玉帝');
    // 太白：还是那身体面。奏的是天大的事，动的只有眼珠和嘴：先看陛下，说到“他”，眼珠往柱子上一溜，又赶紧收回来，末了低下去
    const tb = taibai(c).at(A.taibai).face([1.4, 0, -3.4]).cradle(1).mood('体面').alive({ blink: 0, breathe: 0.6 }), q = q0.end - q0.at, look = (o, k) => tb.gaze(o, k, { head: 0.08, chest: 0 }); look([1.7, 2.3, -5.6], 1); look([0.1, 1.9, -2.6], at(t, q0.at + 0.42 * q, q0.at + 0.42 * q + 0.09, 'out') * (1 - at(t, q0.at + 0.72 * q, q0.at + 0.72 * q + 0.10))); look([0.2, 0.3, -2.6], at(t, q0.end + 0.10, q0.end + 0.24, 'io'));
    tb.head({ pitch: 4 * at(t, q0.at - 0.06, q0.at + 0.2) * (1 - at(t, q0.end - 0.3, q0.end)) }).expr({ blink: Math.max(blink(t, q0.at + 0.02), blink(t, q0.at + 0.42 * q - 0.03), blink(t, q0.end + 0.06), blink(t, q0.end + 0.30)), brow: 0.35 + 0.35 * win(t, q0.at + 0.4 * q, q0.end, 0.1) }); c.say(tb, '太白金星', 0.8, 0.35);
    // 悟空：顺着柱子窜上来，一屁股坐稳，跷腿，抖脚尖
    const seen = t > LAND - 0.36 && !face && !lian, w = seen ? wk(c) : null, j = at(t, LAND - 0.34, LAND, 'out'), sat = at(t, LAND, LAND + 0.16), sq = hit(t, LAND, 9) * (t > LAND ? 1 : 0), leg = at(t, LAND + 0.22, LAND + 0.55, 'io');
    if (seen) {
      const from = p.sit.clone().add(V(0.5, -1.6, 1.6)), P = from.lerp(p.sit, j); P.y += 0.75 * Math.sin(Math.PI * j) * (1 - sat) - 0.03 * sq;
      w.at(P).floor(null).face(24).pose('leap').pose('sit', at(t, LAND - 0.14, LAND + 0.04)).lean([-6 + 12 * sq, 0, 0]).mood('得意').alive({ breathe: 1.2, blink: 0 });
      w.leg('R', { p: [-0.20, 0.42, 0.52], pole: [0.3, 0.6, 1], foot: [10, 0], air: 1 }, leg).toes({ R: 22 * Math.sin(t * 24) * leg * (1 - at(t, q1.at + 0.15, q1.at + 0.35)) }).arm('L', { p: [0.42, -0.62, -0.12], hand: 'relax' }, sat).arm('R', { p: [0.10, -0.42, 0.42], hand: 'relax' }, leg);
      w.gaze(A.nose.clone().add(V(0, 0.05, 0)), at(t, LAND + 0.5, LAND + 0.8), { head: 0.7 }).mood('坏笑', at(t, LAND + 0.6, LAND + 0.9)); if (t > C2) w.gaze([0.6, 2.2, 6], 1 - at(t, C4 - 0.1, C4 + 0.14), { head: 0.6 }); // 正得意地看满殿的人，听见那句，脚尖停了，扭头看他；愣一下，嘴角压不住，憋着
      if (talk) { const h = at(t, C4 + 0.12, C4 + 0.28), sh = Math.sin((t - C4) * 46) * at(t, C4 + 0.22, C4 + 0.40); w.mood('愣', 1 - h).mood('憋笑', h).expr({ blink: blink(t, C4 + 0.08) }).lean([1.2 * sh, 0, 0]).ears(10 * h); w.tremble?.(t, h).u('uChest', 0.4); } c.say(w, '悟空');
    }
    if (face) { // 太白的脸：同 3-1 一样的光；机位挪到柱子这一侧来，不让柱子挡着
      const k = at(t, CT, C3, 'lin'); cv(c, mixCam({ p: [-0.62, 1.45, -3.28], l: [-2.55, 1.405, -1.80], fov: 23.5 }, { p: [-0.74, 1.455, -3.19], l: [-2.55, 1.41, -1.80], fov: 23 }, k)); c.clip(0.1, 400); c.focus(tb.point('eye'), 0.45); c.shadow([-2.5, 1.2, -1.6], 2.6); c.light(1, [-0.6, 2.3, -2.6], 0xfff0d8, 1.2, 6); c.look({ key: { dir: [0.60, 0.40, 0.70], int: 3.3, shadow: 0.72, soft: 3 }, fill: { int: 0.10 }, hemi: { int: 0.58 } }); c.rim({ int: 1.6 }); c.post({ exposure: 0.92 });
    } else if (lian) { // 与 3-1 同一个机位、同一个景别，一毫米不差；只多了一根棍头，从下沿伸进来，停在鼻尖前
      cv(c, mixCam({ p: [0, 3.02, -2.2], l: [0, 3.49, -8], fov: 6.0 }, { p: [0, 3.05, -2.4], l: [0, 3.49, -8], fov: 5.1 }, at(t, q1.at - 0.65, q1.end + 0.41, 'lin'))); c.clip(0.2, 400); c.focus(A.nose, 0.4); c.shadow([0, 3, -8], 2.2); c.light(0, [0.75, 2.6, -6.2], 0xffe2a8, 1.1, 2.6);
    } else if (near) { const k = at(t, LAND - 0.28, LAND + 0.16, 'io'); if (talk) cv(c, mixCam({ p: [2.62, 3.36, -5.30], l: [0.30, 3.355, -6.93], fov: 27.8 }, { p: [2.56, 3.36, -5.35], l: [0.30, 3.365, -6.93], fov: 26.9 }, at(t, C4, c.dur, 'out'))); else cv(c, mixCam({ p: [2.7, 3.38, -7.0], l: [0, 3.34, -7.56], fov: 17 }, mixCam({ p: [3.1, 3.12, -5.6], l: [0.05, 3.27, -6.95], fov: 33 }, { p: [2.95, 3.12, -5.6], l: [0.05, 3.27, -6.95], fov: 32 }, at(t, LAND, C2)), k)); c.clip(0.1, 2000); c.focus(talk && w ? w.point('eye') : A.nose, talk ? 0.22 : 0.35); c.shadow([0.2, 3, -7], 2.2); c.light(0, [1.3, 3.9, -6.0], 0xffe2a8, talk ? 1.4 : 2.2, 5); if (talk) c.look({ hemi: { gnd: 0x5e4c3a, int: 1.55 }, fill: { dir: [0.9, 0.25, 0.5], int: 0.32 }, env: { k: 0.42 } }); } // 白地白墙往上反的光把下巴和领口的毛照成一片白，和墙分不开：近脸只留四成，左边让它暗半档
    else { c.view(s.cams['殿A'], s.cams['殿A推'], 0); c.mirror(0, 1); c.shadow([0, 2, 0], 16); c.light(0, [1.6, 3.2, -4.2], 0xffe2a8, 9 * at(t, T0, 0.5), 8); }
    if (t > T0) c.fx('debris', { kind: 'jade', pos: [0, 0.1, 0], dir: [0, 1, 0], at: T0, n: 60, area: 0.5, cone: 50, speed: [2, 9], size: [0.03, 0.14], grav: 12, floor: 0 });
  },
};
