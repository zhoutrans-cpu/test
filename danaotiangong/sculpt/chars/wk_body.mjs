// 孙悟空身上的长毛与藤叶。身体本身还是 wukong.mjs 那一份，这里只加“长在上面的东西”：
//   mB 身上的毛束（肩背一件披风似的长毛、胸口一撮、前臂外侧、胯、大腿外后侧、小腿后侧）  mE 只在肘弯露出来的几撮（披挂用）  mT 尾巴的毛（越往梢越长，梢上一团像毛笔）
//   pB 壳层毛的底网（躯干臂腿与脚踝脚跟）
//   ye 藤叶裙  cao 草绳项圈（带 uv，叶脉在材质里逐像素画）
// 毛束三级：片 → 绺 → 行。一绺七八片同根、梢收到一处，所以远看是一撮一撮的尖，近看是一根根的丝。
// 顶点约定：uv.x 的整数部分 = 随机号(0..15) + 16×毛长档(每档 2 厘米)，小数 = 片上横坐标；uv.y 0 根 1 梢；bake = (根部遮蔽, 每绺随机数, 毛流方向八面体 xy)
// 身上的毛每片整片刚性跟着根部的骨头走（anchor），弯与飘交给着色器：雕刻时就混骨，手臂一抬长毛会被拉成橡皮。尾巴的毛例外：它顺着尾巴躺，要跟着尾巴一起弯。
import { readFileSync } from 'node:fs';
import { rough, H } from './wukong_base.mjs';
import * as S from '../lib/sdf.mjs';
import { scatter, meshOf, sheet, tubeMesh, merge } from '../lib/mesh.mjs';
import { decodeMesh, initMesh } from '../../src/lib/meshbin.js';
import { MeshoptSimplifier } from 'meshoptimizer';
import { BONES } from '../../src/lib/skeleton.js';
const { v3, sstep, clamp } = S, range = (n, f) => Array.from({ length: n }, (_, i) => f(i, n > 1 ? i / (n - 1) : 0));

export default async ({ fast } = {}) => {
  await initMesh(); const R = rough(), J = R.J, rnd = S.rng(23), jit = (k) => (rnd() - 0.5) * 2 * k;
  // 权重从已经做好的身体上抄（同一点同一份权重，毛根绝不会从皮上滑开）
  const W = decodeMesh(readFileSync(new URL('../../src/assets/mesh/wukong.bin', import.meta.url))), near = (parts) => { const P = [], I = [], Q = []; for (const k of parts) { const a = W.geos[k].attributes; for (let i = 0; i < a.position.count; i++) { P.push([a.position.getX(i), a.position.getY(i), a.position.getZ(i)]); I.push([0, 1, 2, 3].map((j) => a.skinIndex.array[i * 4 + j])); Q.push([0, 1, 2, 3].map((j) => a.skinWeight.array[i * 4 + j] / 255)); } }
    const M = new Map(); return (x, y, z) => { const key = x + ',' + y + ',' + z; let r = M.get(key); if (r) return r; let b = -1, d = 1e9; for (let i = 0; i < P.length; i++) { const e = (P[i][0] - x) ** 2 + (P[i][1] - y) ** 2 + (P[i][2] - z) ** 2; if (e < d) { d = e; b = i; } } r = {}; for (let j = 0; j < 4; j++) if (Q[b][j]) r[BONES[I[b][j]]] = (r[BONES[I[b][j]]] || 0) + Q[b][j]; M.set(key, r); return r; }; };
  const skinB = near(['trunk']);
  // 尾毛的权重只看“离尾根多远”，与 wukong.mjs 的 tailSkin 同一条式子：抄最近点会一节一节地跳，梢上的毛会碎成玻璃渣
  const tJ = range(8, (i) => J['tail' + (i + 1)]), tL = [0]; for (let i = 1; i < 8; i++) tL.push(tL[i - 1] + v3.dist(tJ[i], tJ[i - 1]));
  const skinT = (s) => { const o = {}; let left = 1; for (let i = 7; i >= 0; i--) { const w = left * sstep(-0.045, 0.045, s - tL[i]); o['tail' + (i + 1)] = w; left -= w; } o.hips = left; return o; };
  const body = S.union(0.03, R.torso, R.leg.mirrorX(0.01)).add(R.arm.mirrorX(), 0.035);

  // ————————————————————————————————— 毛片
  const oct = (n) => { const s = Math.abs(n[0]) + Math.abs(n[1]) + Math.abs(n[2]) + 1e-9; let x = n[0] / s, y = n[1] / s; if (n[2] < 0) { const a = (1 - Math.abs(y)) * (x < 0 ? -1 : 1), b = (1 - Math.abs(x)) * (y < 0 ? -1 : 1); x = a; y = b; } return [x * 0.5 + 0.5, y * 0.5 + 0.5]; };
  const bag = () => ({ pos: [], nrm: [], uv: [], m1: [], m2: [], aoK: [], foldK: [], anchor: [], idx: [] }), seal = (b) => { const o = {}; for (const k in b) o[k] = k === 'idx' ? Uint32Array.from(b.idx) : Float32Array.from(b[k]); return o; };
  let no = 0;
  /** 一片：pts 中线，O 每段朝外的法线，w 半宽，len 整绺毛长（给着色器算飘多远） */
  const blade = (B, pts, O, w, { root, len, rv, ao, tw, along }) => {
    const n = pts.length - 1, b0 = B.pos.length / 3, id = (no = (no + 7) % 16) + 16 * clamp(Math.round(len / 0.02), 0, 15);
    for (let i = 0; i <= n; i++) {
      const t = i / n, T = v3.norm(v3.sub(pts[Math.min(n, i + 1)], pts[Math.max(0, i - 1)])), s0 = v3.norm(v3.cross(T, O[i])), o0 = v3.cross(s0, T), c = Math.cos(tw), s1 = Math.sin(tw), s = v3.add(v3.mul(s0, c), o0, s1), N = v3.norm(v3.add(v3.mul(o0, c), s0, -s1)), ww = w * (0.7 + 0.3 * Math.min(1, t * 3)) * (1 - t ** 2.4) + 0.0002, q = oct(T);
      const push = (e) => { B.pos.push(...v3.add(pts[i], s, e * ww)); B.nrm.push(...v3.norm(v3.add(v3.mix(O[i], N, 0.35), s, e * 0.4))); B.uv.push(id + 0.03 + (e * 0.5 + 0.5) * 0.94, t); B.m1.push(q[0]); B.m2.push(q[1]); B.aoK.push(ao + (1 - ao) * sstep(0, 0.55, t)); B.foldK.push(rv); B.anchor.push(...(along ? along(t) : root)); };
      if (i < n) { push(-1); push(1); } else push(0);
      if (i) { const a = b0 + (i - 1) * 2; if (i < n) B.idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); else B.idx.push(a, a + 1, a + 2); }
    }
  };
  /**
   * 一绺：根在 p0（自动吸到皮上），dir(p,n,t) 给流向；先贴着皮走，每步抬起 lift，所以是“披”在身上而不是插在身上。
   * L 长 r 根部撒开的半径 k 片数 w 片半宽 seg 段数 tip 梢上还撒开几成 fly 个别几片不听话的程度
   */
  const lock = (B, sdf, p0, dir, { L, r = 0.012, k = 7, w = 0.0042, seg = 4, tip = 0.22, lift = 0.25, fly = 1, ao = 0.45, twist = 0.75, grav = 0, along }) => {
    const root = sdf.snap(p0), n0 = sdf.normal(root), rv = rnd(), C = [root], N = [n0], st = L / seg; let p = root, n = n0;
    for (let i = 1; i <= seg; i++) { const t = i / seg; let d = dir(p, n, t); d = v3.norm(v3.add(d, n, -v3.dot(d, n) * (1 - t * 0.5))); d = v3.norm(v3.add(v3.add(d, n, lift * (1.25 - t)), [0, -1, 0], grav * t)); p = v3.add(p, d, st); const h = sdf.d(p), hm = 0.004 + 0.05 * lift * Math.min(L, 0.12) * 4 * t; if (h < hm) p = v3.add(p, n, hm - h); n = sdf.normal(p); C.push(p); N.push(n); }
    const T0 = v3.norm(v3.sub(C[1], C[0])), s0 = v3.norm(v3.cross(T0, n0));
    for (let j = 0; j < k; j++) {
      const a = (j / k) * 6.283 + jit(0.6), rr = r * Math.sqrt((j + 0.5) / k), da = Math.cos(a) * rr, db = Math.sin(a) * rr, wild = rnd() < 0.18 * fly ? 2.4 : 1, len = 1 - 0.38 * rnd() * (wild > 1 ? 0.3 : 1), sa = jit(0.09) * wild * L, sn = (rnd() - 0.25) * 0.09 * wild * L, pts = [], O = [], r0 = v3.add(v3.add(root, s0, da), T0, db);
      const q0 = sdf.snap(r0, -0.002);
      for (let i = 0; i <= seg; i++) { const t = i / seg, x = t * len * seg, m = Math.min(seg - 1, Math.floor(x)), f = x - m, c = v3.mix(C[m], C[m + 1], f), nn = v3.norm(v3.mix(N[m], N[m + 1], f)), T = v3.norm(v3.sub(C[m + 1], C[m])), s = v3.norm(v3.cross(T, nn)), g = 1 - (1 - tip) * Math.pow(t, 0.8), pp = v3.add(v3.add(v3.add(c, s, da * g + sa * t * t), nn, sn * t * t - 0.001 * (1 - t)), v3.sub(q0, root), i ? 0 : 0); pts.push(i ? v3.add(pp, v3.sub(r0, v3.add(root, s0, da)), g * (1 - t)) : q0); O.push(nn); }
      blade(B, pts, O, w * (0.75 + 0.5 * rnd()), { root, len: L * len, rv: clamp(rv * 0.75 + rnd() * 0.25), ao, tw: jit(twist), along });
    }
  };
  const both = (f) => { f(1); f(-1); }, A = (t, m) => { const p = t < 1 ? v3.mix(J.armL, J.foreL, t) : v3.mix(J.foreL, J.handL, t - 1); return [p[0] * m, p[1], p[2]]; };
  const armT = v3.norm(v3.sub(J.foreL, J.armL)), foreT = v3.norm(v3.sub(J.handL, J.foreL)), armO = [armT[1] * -1, armT[0], 0]; // armO：手臂朝外上方的那一面
  const Bb = bag(), Be = bag(), Bt = bag(), q = fast ? 0.6 : 1, N = (n) => Math.max(1, Math.round(n * q));

  // ————————————————————————————————— 肩背：六行，一行压一行，从后颈与两肩往下往外披，像半件披风；越往下越长，梢子盖过腰绳
  const hitB = (x, y) => body.hit([x, y, -0.5], [0, 0, 1]), hitF = (x, y) => body.hit([x, y, 0.5], [0, 0, -1]), hitT = (x, z) => body.hit([x, 1.5, z], [0, -1, 0]);
  const rows = [[1.155, 0.12, 7, 0.12, 0.42], [1.125, 0.18, 11, 0.15, 0.4], [1.08, 0.19, 12, 0.18, 0.38], [1.03, 0.165, 10, 0.2, 0.36], [0.975, 0.142, 9, 0.2, 0.34], [0.915, 0.115, 7, 0.16, 0.3]];
  rows.forEach(([y, wx, n, L, lift], ri) => { for (let i = 0; i < n; i++) { const u = ((i + (ri % 2 ? 0.72 : 0.42) + jit(0.2)) / n) * 2 - 1, x = u * wx, ax = Math.abs(u), h = hitB(x, y + jit(0.012) - 0.02 * ax * ax); if (ax > 1.02 || !h) continue; const j0 = jit(0.12);
    lock(Bb, body, h, (p, nn, t) => [p[0] * 2.1 + j0, -1, -0.12], { L: L * (0.8 + 0.42 * rnd()) * (1 - 0.2 * ax), r: 0.017, k: 8, w: 0.0056, seg: 5, lift, tip: 0.2, grav: 0.35 }); } });
  // 肩头：从颈侧斜方肌翻过三角肌，往外往下，张开，破肩线
  both((m) => { for (const [x, z, L] of [[0.075, -0.03, 0.09], [0.1, 0.01, 0.085], [0.105, -0.055, 0.1], [0.135, -0.02, 0.1], [0.14, 0.022, 0.085], [0.165, -0.045, 0.105], [0.17, 0.0, 0.1], [0.185, 0.028, 0.09], [0.2, -0.03, 0.105]]) { const h = hitT(m * (x + jit(0.006)), z + jit(0.008)); if (h) lock(Bb, body, h, (p, nn) => [m * 1, -0.35, -0.3 + z * 4], { L: L * (0.85 + 0.3 * rnd()), r: 0.015, k: 8, w: 0.0048, seg: 5, lift: 0.46, tip: 0.22, grav: 0.4 }); }
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283 + jit(0.3), rr = 0.62 * Math.sqrt((i + 0.6) / 12), t = 0.22 + rr * Math.sin(a) * 0.5, z = rr * Math.cos(a) * 0.075 - 0.012, c = A(clamp(t, -0.05, 0.62), m); lock(Bb, body, [c[0] + m * armO[0] * 0.09, c[1] + armO[1] * 0.09, z], (p, nn) => [m * (armT[0] * 0.9 + jit(0.12)), armT[1] - 0.25, nn[2] * 0.4 - 0.2], { L: 0.08 + 0.04 * rnd(), r: 0.014, k: 8, w: 0.0044, seg: 4, lift: 0.4, tip: 0.22, grav: 0.25 }); } });
  // 上臂外侧：短一档，把肩与前臂接起来
  both((m) => { for (let i = 0; i < 9; i++) { const t = 0.42 + (i / 9) * 0.5, c = A(t, m), z = jit(0.025) - 0.014; lock(Bb, body, [c[0] + m * armO[0] * 0.07, c[1] + armO[1] * 0.07, z], (p, nn) => [m * armT[0], armT[1], nn[2] * 0.3 - 0.15], { L: 0.055 + 0.02 * rnd(), r: 0.011, k: 6, w: 0.0036, seg: 4, lift: 0.3, tip: 0.25, grav: 0.2 }); } });
  // 前臂外侧到肘：一溜长穗，越靠近肘越长；手垂下来是流苏，抬起来是翅膀
  both((m) => { for (let i = 0; i < 21; i++) { const t = 1.0 + ((i + jit(0.3)) / 21) * 0.8, c = A(t, m), side = (i % 3) - 1, z = side * 0.02 - 0.02, el = 1 - sstep(1.0, 1.8, t), q = jit(0.2); lock(Bb, body, [c[0] + m * armO[0] * 0.06, c[1] + armO[1] * 0.06, c[2] + z], (p, nn) => [m * (foreT[0] * 0.8 + armO[0] * (0.08 + q)), foreT[1] * 0.85 + armO[1] * (0.05 + q), -0.22 + side * 0.16 + q * 0.6], { L: 0.056 + 0.062 * el + 0.05 * rnd(), r: 0.012, k: 8, w: 0.0052, seg: 4, lift: 0.2 + 0.16 * rnd(), tip: 0.12, grav: 0.3 }); } });
  // 胸口：从锁骨窝往下一大撮蓬毛，两边往当中收，当中最长，接住颊鬃，草绳半埋在毛里
  for (let i = 0; i < 32; i++) { const r0 = Math.sqrt((i + 0.5) / 32), a = i * 2.4, x = Math.cos(a) * r0 * 0.105, h = hitF(x, 1.082 + Math.sin(a) * r0 * 0.085), j0 = jit(0.18); if (h) lock(Bb, body, h, (p) => [-p[0] * 2.2 + j0, -1, 0.1], { L: (0.1 + 0.04 * rnd()) * (1.15 - 0.45 * r0), r: 0.014, k: 8, w: 0.0044, seg: 4, lift: 0.55, tip: 0.2, grav: 0.25 }); }
  // 胁下到胯：一溜长毛，从腰侧撇向后下，裙子外也露得出梢
  both((m) => { for (let i = 0; i < 18; i++) { const y = 1.0 - Math.floor(i / 2) * 0.034 + jit(0.01), f = i % 2; lock(Bb, body, [m * (f ? 0.2 : 0.3), y, f ? 0.12 + jit(0.02) : -0.03 + jit(0.03)], (p) => [m * (f ? -0.12 : 0.25), -1, f ? 0.05 : -0.35], { L: (f ? 0.06 : 0.075) + 0.02 * rnd(), r: 0.013, k: 6, w: 0.0042, seg: 4, lift: f ? 0.3 : 0.4, tip: 0.24, grav: 0.2 }); } });
  both((m) => { for (let i = 0; i < 20; i++) { const y = 0.67 - Math.floor(i / 4) * 0.055 + jit(0.014), a = -0.05 - (i % 4) * 0.44 - 0.2 * (Math.floor(i / 4) % 2) + jit(0.12), c = v3.mix(J.legL, J.shinL, clamp((J.legL[1] - y) / (J.legL[1] - J.shinL[1]))); lock(Bb, body, [m * (c[0] + Math.cos(a) * 0.12), y, c[2] + Math.sin(a) * 0.12], (p, nn) => [m * 0.16, -1, -0.32], { L: 0.095 - 0.004 * (i / 4) + 0.025 * rnd(), r: 0.015, k: 6, w: 0.0048, seg: 4, lift: 0.36, tip: 0.24, grav: 0.2 }); } });
  // 小腿后侧：腿弯往下一溜，垂到脚跟上方，像马蹄上的距毛
  both((m) => { for (let i = 0; i < 20; i++) { const t = -0.04 + (i / 20) * 0.76, c = v3.mix(J.shinL, J.footL, t), a = -1.57 + ((i % 3) - 1) * 0.62 + jit(0.14); lock(Bb, body, [m * (c[0] + Math.cos(a) * 0.09), c[1], c[2] + Math.sin(a) * 0.09], (p) => [m * 0.1, -1, -0.5], { L: 0.08 + 0.03 * rnd(), r: 0.012, k: 6, w: 0.0046, seg: 4, lift: 0.5 + 0.1 * t, tip: 0.22, grav: 0.2 }); } });
  // 披挂用：护肩与护腕之间露出的肘弯，外侧几撮短的，往手的方向贴着走，不顶甲
  both((m) => { for (let i = 0; i < 8; i++) { const t = 0.62 + (i / 8) * 0.5, c = A(t, m), T = t < 1 ? armT : foreT, z = ((i % 3) - 1) * 0.02 - 0.008; lock(Be, body, [c[0] + m * armO[0] * 0.06, c[1] + armO[1] * 0.06, z], () => [m * T[0], T[1], -0.12], { L: 0.036 + 0.012 * rnd(), r: 0.01, k: 6, w: 0.0032, seg: 3, lift: 0.2, tip: 0.3 }); } });

  // ————————————————————————————————— 尾：根上短，越往梢越长；最后一截是一团笔毛，肚子鼓、尖收拢
  const T = range(8, (i) => J['tail' + (i + 1)]), tEnd = v3.add(T[7], v3.sub(T[7], T[6]), 0.9), tail = S.tube([[0, T[0][1] - 0.012, -0.03], ...T, tEnd], [0.034, 0.026, 0.021, 0.0195, 0.019, 0.0195, 0.021, 0.024, 0.0235, 0.007], { seg: 90 });
  const cl = S.spline([...T, tEnd], 24), len = [0]; for (let i = 1; i < cl.length; i++) len.push(len[i - 1] + v3.dist(cl[i], cl[i - 1])); const LT = len[len.length - 1], tp = (s) => { let i = 0; while (i < len.length - 2 && len[i + 1] < s) i++; const f = clamp((s - len[i]) / (len[i + 1] - len[i])); const D = v3.norm(v3.sub(cl[i + 1], cl[i])); return [s > LT ? v3.add(cl[cl.length - 1], D, s - LT) : v3.mix(cl[i], cl[i + 1], f), D]; }; // 过了尾尖就沿切线接着走，笔锋才收得成一个尖
  let s = 0.055; for (let i = 0; s < LT - 0.012; i++) { const u = s / LT, brush = sstep(0.5, 0.92, u), L = 0.034 + 0.034 * u + 0.09 * brush, per = 3 + Math.round(2.4 * brush), [c, d] = tp(s), s0 = s, x0 = [1, 0, 0], y0 = v3.norm(v3.cross(d, x0)); for (let j = 0; j < per; j++) { const a = ((j + (i % 2) * 0.5 + jit(0.16)) / per) * 6.283, o = v3.add(v3.mul(x0, Math.cos(a)), y0, Math.sin(a)); lock(Bt, tail, v3.add(c, o, 0.03), (p, nn, t) => { const [cc, dd] = tp(s0 + L * t * 0.9); return v3.add(dd, v3.sub(cc, p), (5 + 22 * brush * t) * t); }, { L: L * (0.85 + 0.3 * rnd()), r: 0.0105, k: 6 + Math.round(brush), w: 0.0034 + 0.001 * brush, seg: 4, lift: 0.07 + 0.56 * Math.sin(Math.min(1, brush * 1.1) * 2.6), tip: 0.24, fly: 1.2, ao: 0.5, along: (t) => [s0 + L * t * 0.95, 0, 0] }); } s += fast ? 0.034 : 0.022 + 0.004 * u; }

  // ————————————————————————————————— 壳层毛的底网：躯干臂腿 + 脚踝脚跟（原来毛到脚踝齐刷刷断掉），一共不比原来多。只减索引、不动顶点，所以与真身贴合、权重与遮罩原样
  await MeshoptSimplifier.ready; const thin = (geo, tris, keep) => { const a = geo.attributes, P = a.position.array, I = []; for (let i = 0; i < geo.index.count; i += 3) { const t = [0, 1, 2].map((j) => geo.index.array[i + j]); if (!keep || keep(t, a)) I.push(...t); } const [idx] = MeshoptSimplifier.simplify(Uint32Array.from(I), P, 3, Math.round(tris) * 3, 0.05, ['LockBorder']); return { pos: P, nrm: a.normal.array, idx: Uint32Array.from(idx), a }; };
  const pieces = [thin(W.geos.p_trunk, 4420), thin(W.geos.foot, 460, (t, a) => t.reduce((s, i) => s + a.bake.array[i * 4 + 2], 0) > 90)], shell = { pos: [], nrm: [], idx: [], aoK: [], foldK: [], m1: [], m2: [], anchor: [] }, SK = [];
  for (const g of pieces) { const b = shell.pos.length / 3, n = g.pos.length / 3; for (const v of g.pos) shell.pos.push(v); for (const v of g.nrm) shell.nrm.push(v); for (const i of g.idx) shell.idx.push(i + b); for (let i = 0; i < n; i++) { const k = g.a.bake.array; shell.aoK.push(k[i * 4] / 255); shell.foldK.push(k[i * 4 + 1] / 255); shell.m1.push(k[i * 4 + 2] / 255); shell.m2.push(k[i * 4 + 3] / 255); shell.anchor.push(SK.length, 0, 0); const o = {}; for (let j = 0; j < 4; j++) { const w = g.a.skinWeight.array[i * 4 + j] / 255, b2 = BONES[g.a.skinIndex.array[i * 4 + j]]; if (w) o[b2] = (o[b2] || 0) + w; } SK.push(o); } }

  // ————————————————————————————————— 藤叶裙。每片叶：中脉折、两缘卷、叶尖垂；六种坯子，大小、倾角、枯荣（m2）片片不同
  const rl = S.rng(7), leaf = (L, W0, fold, droop, curl, lobe) => sheet((u, v) => { const x = (u - 0.5) * 2, ax = Math.abs(x), w = W0 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.05 + 0.95 * Math.pow(v, 0.66))), 0.85) * (1 + lobe * Math.abs(Math.sin(v * 9.4))); return [x * w * (1 - 0.12 * curl * ax), -v * L * (1 - 0.05 * ax), ax * fold * w - curl * w * ax * ax * ax * 0.9 + droop * v * v - 0.25 * droop * v + 0.004 * Math.sin(v * 11 + x * 1.5) * v]; }, { nu: 6, nv: 7, flip: true });
  const kinds = [leaf(0.13, 0.027, 0.45, 0.034, 0.5, 0), leaf(0.15, 0.021, 0.6, 0.014, 0.2, 0), leaf(0.108, 0.033, 0.35, 0.045, 0.7, 0.16), leaf(0.135, 0.025, 0.3, 0.028, -0.6, 0.1), leaf(0.12, 0.03, 0.5, -0.016, 0.9, 0.18), leaf(0.165, 0.018, 0.4, 0.05, 0.3, 0)];
  const row = (n, y, rx, s0, lift, tilt) => range(n, (i) => { const a = ((i + 0.7 * (rl() - 0.5)) / n) * Math.PI * 2 + y * 40, sx = Math.sin(a), cz = Math.cos(a); return { p: [sx * (rx + lift), y + 0.014 * (rl() - 0.5), cz * (rx + lift) * 0.92 - 0.003], n: [sx, 0.05, cz], up: [0.55 * (rl() - 0.5), 1, 0.55 * (rl() - 0.5)], s: s0 * (0.78 + 0.6 * rl()), tilt: -(tilt + 21 * sx * sx + 14 * (rl() - 0.5)), roll: 34 * (rl() - 0.5), m2: 0.02 + 0.96 * rl(), m1: 0 }; });
  // 正前方再垂几片长的：裙子一圈一样长时，正面看腿根是空的
  const front = range(7, (i, u) => { const a = (u - 0.5) * 1.15 + 0.1 * (rl() - 0.5), sx = Math.sin(a), cz = Math.cos(a); return { p: [sx * 0.124, 0.772 + 0.006 * (i % 2), cz * 0.118 - 0.002], n: [sx, 0.05, cz], up: [0.22 * (rl() - 0.5), 1, 0], s: 2.05 + 0.2 * rl() - 1.0 * Math.abs(u - 0.5), tilt: -(3 + 5 * (i % 2)), roll: 20 * (rl() - 0.5), m2: [0.25, 0.7, 0.1, 0.45, 0.9, 0.15, 0.5][i], m1: 0 }; });
  const twine = (P, r, turns, k, n, rr = r * 0.62) => S.tube(range(n, (i) => { const u = i / n, F = P(u), a = u * turns * Math.PI * 2 + (k * Math.PI * 2) / 3, G = P((u + 0.002) % 1), t = v3.norm(v3.sub(G, F)), b = v3.norm(v3.cross(t, [0, 1, 0.01])), c = v3.cross(b, t); return v3.add(v3.add(F, b, Math.cos(a) * r * 0.7), c, Math.sin(a) * r * 0.7); }), rr, { closed: true, seg: 300 });
  const along = (pts) => (u) => { const n = pts.length, x = (((u % 1) + 1) % 1) * n, i = Math.floor(x), f = x - i, g = f * f * (3 - 2 * f); return v3.mix(pts[i % n], pts[(i + 1) % n], f * 0.5 + g * 0.5); };
  const waistP = along(range(48, (i) => { const a = (i / 48) * Math.PI * 2; return R.torso.snap([Math.sin(a) * 0.12, 0.782 + 0.004 * Math.sin(a * 3), Math.cos(a) * 0.11], 0.026); })), neckP = along(range(48, (i) => { const a = (i / 48) * Math.PI * 2, c = Math.max(0, Math.cos(a)); return R.torso.snap([Math.sin(a) * 0.092, 1.158 - 0.062 * Math.pow(c, 1.4) + 0.004 * Math.sin(a * 4), Math.cos(a) * 0.09 + 0.02 * c - 0.012], 0.027); })), KP = neckP(0.01);
  const setM = (m, a, b) => { const n = m.pos.length / 3; m.m1 = new Float32Array(n).fill(a); m.m2 = new Float32Array(n).fill(b); m.uv = m.uv || new Float32Array(n * 2); return m; }, noA = (m) => { delete m.anchor; return m; };
  const vine = meshOf(S.union(0.001, twine(waistP, 0.0062, 26, 0, 260), twine(waistP, 0.0062, 26, 1, 260), S.tube(range(40, (i) => { const a = i / 40 * 6.283, w = waistP(i / 40); return [w[0] * 1.08, w[1] - 0.012 + 0.012 * Math.sin(a * 5), w[2] * 1.08]; }), 0.0026, { closed: true, seg: 160 })), { voxel: fast ? 0.0024 : 0.0018, tris: 2000 });
  const ye = noA(merge([scatter(kinds, [...row(21, 0.768, 0.12, 1.25, 0, 8), ...row(18, 0.774, 0.125, 1.02, 0.004, 13), ...row(14, 0.781, 0.128, 0.74, 0.008, 20), ...front]), setM(vine, 1, 0.3)]));
  const ropeN = meshOf(S.union(0.0008, ...[0, 1, 2].map((k) => twine(neckP, 0.0082, 20, k, 260, 0.0058)), S.ellipsoid([0.013, 0.014, 0.011], v3.add(KP, [0, -0.004, 0.006]))), { voxel: fast ? 0.0022 : 0.0016, tris: 2200 });
  const fray = merge(range(14, () => tubeMesh([v3.add(KP, [0, -0.006, 0.008]), v3.add(KP, [0.03 * (rl() - 0.5), -0.03, 0.017 + 0.012 * rl()]), v3.add(KP, [0.06 * (rl() - 0.5), -0.056 - 0.018 * rl(), 0.022 + 0.014 * rl()])], [0.0022, 0.0016, 0.0005], { seg: 5, rad: 4 })));
  const cao = noA(merge([setM(ropeN, 1, 0.1), setM(fray, 1, 0.2), scatter(kinds, [{ p: v3.add(KP, [0.012, -0.002, 0.014]), n: [0.2, 0.1, 1], up: [-0.6, 0.8, 0], s: 0.42, tilt: 6, m1: 0, m2: 0.35 }, { p: v3.add(KP, [-0.012, -0.004, 0.014]), n: [-0.2, 0.1, 1], up: [0.7, 0.8, 0], s: 0.36, tilt: 6, m1: 0, m2: 0.8 }])]));
  const hang = (x, y) => { const k = 0.8 * sstep(0.77, 0.63, y), l = 0.5 + 0.5 * clamp(x / 0.05, -1, 1); return { hips: 1 - k, legL: k * l, legR: k * (1 - l) }; };
  return { H, joints: J, meta: { tail: LT }, parts: {
    mB: { mesh: seal(Bb), skin: skinB }, mE: { mesh: seal(Be), skin: skinB }, mT: { mesh: seal(Bt), skin: skinT }, pB: { mesh: seal(shell), skin: (i) => ({ ...SK[Math.round(i)] }) },
    ye: { mesh: ye, skin: hang, ao: { occluder: R.body, dist: 0.06 } }, cao: { mesh: cao, skin: skinB, ao: { occluder: R.body, dist: 0.04 } },
  } };
};
