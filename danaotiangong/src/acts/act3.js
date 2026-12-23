// 第三幕　天上的体面
// 全幕一条喜剧原则：镜头不动，人不动，只有一样东西在动。越对称越好笑。每一镜都先问：此刻是哪一样在动？别的统统给它让开。
import * as THREE from 'three';
import '../sets/lingxiao.js';
import '../sets/nantianmen.js';
import '../sets/mawu.js';
import '../sets/huaguo.js';
import '../fx/index.js';
import '../cast/wukong.js';
import '../cast/taibai.js';
import '../cast/yudi.js';
import '../cast/xianguan.js';
import '../cast/tianma.js';
import '../cast/tianmaqun.js';
import '../cast/pangma.js';
import '../cast/xiaohou.js';
import '../cast/houqun.js';
import { defineFx } from '../engine/registry.js';
import { mat, mesh, fx } from '../engine/mat.js';
import { tileToss } from '../sets/lingxiao.js';
import { kf, hit, hash, wob, DEG, path } from '../lib/util.js';
import { INDEX } from '../lib/skeleton.js';
import * as K from '../cast/kit.js';
import { wk, kid, taibai, cv, mixCam, idle, blink, padOf, V, at, clamp, lerp, smooth, win } from './common.js';

const { sin, cos, exp, PI, max, min } = Math, D = 180 / PI;
/** 停下来的动作：冲过一点再回来。t0 起，d 秒到位 */
const over = (t, t0, d, k = 0.12) => { const x = (t - t0) / d; return x <= 0 ? 0 : x < 1 ? smooth(x) * (1 + k * smooth(x)) : 1 + k * exp(-(x - 1) * 3.2) * cos((x - 1) * 3.6); };
/** 几次眨眼叠在一起 */
const blinks = (t, ...a) => max(...a.map((x) => blink(t, x)));
/** 慢的永远是这一位（右列前排、最靠近镜头）。5-11 也是他 */
const SLOW = 39;

// ———————————————————————————————————————————— 这一幕自己的小零件
/** 3-4 天上掉下来的那只官靴：粉底皂靴，厚白底、翘头、筒口一道金边。原点在脚底，靴尖朝 +z。{ p, rx, ry, rz } */
defineFx('a3_xue', () => {
  const root = new THREE.Group(), g = new THREE.Group(); root.add(g);
  const shape = (n, m, f) => { const G = new THREE.BufferGeometry(), P = [], U = [], I = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { P.push(...f(i / n, j / m)); U.push(j / m, i / n); if (i < n && j < m) { const a = i * (m + 1) + j; I.push(a, a + 1, a + m + 1, a + 1, a + m + 2, a + m + 1); } } G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); G.setIndex(I); G.computeVertexNormals(); return G; };
  // 靴底的轮廓：z 从跟 -.085 到尖 .185，尖头往上翘
  const zc = 0.05, L = 0.135, half = (z) => 0.05 + 0.012 * sin((z + 0.085) * 14), rise = (z) => 0.05 * max(0, (z - 0.09) / 0.095) ** 2;
  const ring = (a, k = 1) => { const z = zc + cos(a) * L * k, x = sin(a) * half(z) * k * (cos(a) > 0 ? 1 - 0.25 * cos(a) ** 3 : 1); return [x, z]; };
  const sole = shape(5, 40, (u, v) => { const a = -v * 2 * PI, k = u === 0 ? 0.001 : u >= 1 ? 0.001 : 1.06, [x, z] = ring(a, k), y = u <= 0.2 ? 0 : u >= 0.8 ? 0.034 : lerp(0, 0.034, (u - 0.2) / 0.6); return [x, y + rise(z), z]; });
  // 靴身：脚面从鞋帮收拢，往后上方拔成筒
  const up = shape(34, 40, (u, v) => { const a = -v * 2 * PI, s = smooth((u - 0.12) / 0.4), t = smooth((u - 0.35) / 0.65), [x, z] = ring(a, 1), y0 = 0.034 + rise(z) * (1 - s), bul = 1 + 0.05 * sin(min(1, u * 4) * PI), r = lerp(0.062, 0.082, t), y = y0 + 0.085 * smooth(u / 0.4) * (1 - 0) + 0.32 * max(0, u - 0.3) / 0.7; const X = lerp(x * bul, sin(a) * r, s), Z = lerp(z, -0.028 + cos(a) * r * 1.08, s); return [X, y + 0.012 * sin(u * 26) * s * (1 - t) * (0.5 + 0.5 * cos(a)), Z]; });
  const black = mat({ color: 0x17161d, roughness: 0.5, side: THREE.DoubleSide, sheen: 0.5, sheenColor: new THREE.Color(0x56607a), rim: 1.4, surf: 'float s0=smoothstep(.93,.94,uv.y)*(1.-smoothstep(.975,.985,uv.y)); s.col=mix(s.col*(.85+.3*vnoise(p*vec3(160.,40.,160.))),vec3(.62,.36,.08),s0); s.metal=s0*.8; s.rough=mix(.52,.3,s0);' }), white = mat({ color: 0xf2ecdc, roughness: 0.75, surf: 'float l=smoothstep(.35,.5,abs(fract(p.y*150.)-.5)); s.col*=mix(.82,1.,l);' });
  const top = new THREE.Mesh(new THREE.CircleGeometry(0.08, 24).rotateX(-PI / 2), mat({ color: 0x0b0a0e, roughness: 1, rim: 0 })); top.position.set(0, 0.36, -0.028);
  g.add(mesh(sole, white), mesh(up, black), top);
  return { root, reset() { root.visible = false; }, set({ p, rx = 0, ry = 0, rz = 0, sq = 0 }) { root.visible = true; root.position.set(p.x, p.y, p.z); g.rotation.set(rx, ry, rz, 'YXZ'); g.scale.set(1 + 0.5 * sq, 1 - sq, 1 + 0.5 * sq); return this; } };
});

/** 3-3 胖马掉下去时拖在云里的一道蓝光。{ pts: 世界点（头在前）, w 半宽, k }；亮背景前用深一点的冰蓝，芯子才是白的 */
defineFx('a3_wei', () => {
  const N = 36, g = new THREE.BufferGeometry(), P = new Float32Array((N + 1) * 6), U = [], I = [], uK = { value: 1 }; for (let i = 0; i <= N; i++) { U.push(0, i / N, 1, i / N); if (i < N) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(P.length).fill(0).map((_, i) => (i % 3 === 2 ? 1 : 0)), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
  const m = fx({ add: false, depthWrite: true /* 要写深度：体积云在它之后才合成，不写就整条被远处的云盖掉 */, side: THREE.DoubleSide, uniforms: { uLk: uK }, decl: 'uniform float uLk;', fs: `float x=abs(vUv.x*2.-1.), s=vUv.y, st=vnoise2(vec2(vUv.x*5.+3.,s*7.-uTime*3.)); float e=pow(max(1.-x,0.),1.4)*(.55+.75*st); a=clamp(e*2.3*pow(max(1.-s,0.),1.3)*smoothstep(0.,.05,s)*uLk,0.,1.); if(a<.10) discard; col=mix(vec3(.07,.36,.98),vec3(.70,.92,1.45),clamp(pow(max(1.-x,0.),4.)*1.2*(1.-s),0.,1.))*1.15;` });
  const root = new THREE.Mesh(g, m); root.frustumCulled = false; root.castShadow = root.receiveShadow = false; root.renderOrder = 4; root.userData.lod = false; const a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3();
  return { root, reset() { root.visible = false; }, set({ pts, w = 0.3, k = 1 }) { root.visible = pts.length > 1 && k > 0; if (!root.visible) return this; const L = pts.length - 1, q = (u, o) => { const f = clamp(u) * L, i = min(L - 1, Math.floor(f)); return o.lerpVectors(pts[i], pts[i + 1], f - i); };
    for (let i = 0; i <= N; i++) { const u = i / N; q(u - 0.03, a); q(u + 0.03, b); n.set(b.y - a.y, a.x - b.x, 0); if (n.lengthSq() < 1e-9) n.set(0, 1, 0); n.normalize().multiplyScalar(w * (1 - 0.75 * u)); q(u, a); P.set([a.x + n.x, a.y + n.y, a.z, a.x - n.x, a.y - n.y, a.z], i * 6); } g.attributes.position.needsUpdate = true; uK.value = k; return this; } };
});

/**
 * 3-3 那只要被扯开的蝴蝶结：近景里最大的道具。两只有厚度的布环，从中结往外拉出放射的褶。{ p 中结（世界）, R 画面右, Z 朝镜头, tug 0..1 右耳被捏住往外扯, free 0..1 结散了，那条布跟着手走, to 手拽到哪（世界，free 时用） }
 * 返回值的 ear 是右耳尖上捏得住的地方（世界）
 */
defineFx('a3_jie', () => {
  const NU = 44, NV = 36, root = new THREE.Group(), m = K.clothMat({ color: 0x3d8fc9, silk: 0.75, pat: K.PAT.none, rim: 0.6 }), pw = (x, k) => Math.sign(x) * Math.abs(x) ** k; root.frustumCulled = false;
  const grid = (closed) => { const g = new THREE.BufferGeometry(), n = (NU + 1) * (NV + 1), I = []; for (const [k, s] of [['position', 3], ['normal', 3], ['uv', 2]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * s), s)); g.setAttribute('bake', new THREE.BufferAttribute(new Uint8Array(n * 4), 4, true)); for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j; I.push(a, a + NV + 1, a + 1, a + 1, a + NV + 1, a + NV + 2); } g.setIndex(I); g.userData.dyn = true; const q = mesh(g, m); q.frustumCulled = false; q.userData.lod = false; root.add(q); return g; };
  const ears = [1, -1].map(() => grid()), tails = [1, -1].map(() => grid()), knot = grid(), c = V(), c2 = V(), n = V(), X = V(), Y = V(0, 1, 0), Zz = V(), v = V(), ear = V(), loc = V(), c3 = V(), W4 = new THREE.Matrix4();
  // 一条有厚度的布带：centre(u, out) 走线（本地 x 外 y 上 z 朝镜头），half(u) 半宽，fold(u, v) 褶（沿法线）
  const band = (g, flip, centre, half, fold, th, shade) => { const P = g.attributes.position.array, U = g.attributes.uv.array, B = g.attributes.bake.array; for (let i = 0; i <= NU; i++) { const u = i / NU; centre(u, c); centre(Math.min(1, u + 0.004), c2); centre(max(0, u - 0.004), n); n.subVectors(c2, n); n.set(-n.z, 0, n.x).normalize(); if (n.lengthSq() < 0.5) n.set(0, 0, 1); const h = half(u); for (let j = 0; j <= NV; j++) { const a = (j / NV) * 2 * PI, w = pw(cos(a), 0.8), s = pw(sin(a), 0.7), f = fold(u, w), t = th * (0.75 + 0.6 * w ** 6), q = (i * (NV + 1) + j); v.copy(c).addScaledVector(n, f + s * t); v.y += w * h; P[q * 3] = v.x * flip; P[q * 3 + 1] = v.y; P[q * 3 + 2] = v.z; U[q * 2] = j / NV; U[q * 2 + 1] = u; const [ao, cu] = shade(u, w, s); B[q * 4] = 255 * clamp(ao); B[q * 4 + 1] = 255 * clamp(cu); B[q * 4 + 2] = 0; B[q * 4 + 3] = 0; } }
    if (flip < 0 !== !!g.userData.fl) { const I = g.index.array; for (let i = 0; i < I.length; i += 3) { const a = I[i]; I[i] = I[i + 1]; I[i + 1] = a; } g.index.needsUpdate = true; g.userData.fl = flip < 0; }
    for (const k of ['position', 'uv', 'bake']) g.attributes[k].needsUpdate = true; g.computeVertexNormals(); const N = g.attributes.normal; for (let i = 0; i <= NU; i++) { const a = i * (NV + 1), b = a + NV; N.setXYZ(b, N.getX(a), N.getY(a), N.getZ(a)); } };
  return { root, ear, reset() { root.visible = false; }, set({ p, R, Z, s = 1, tug = 0, free = 0, to = null }) {
    root.visible = true; X.copy(R).normalize(); Zz.copy(Z).addScaledVector(X, -Z.dot(X)).setY(0).normalize(); root.matrixAutoUpdate = true; root.position.copy(p); root.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Zz)); root.scale.setScalar(s); root.updateMatrixWorld(true); if (to) loc.copy(to).applyMatrix4(W4.copy(root.matrixWorld).invert());
    ears.forEach((g, i) => { const f = i ? -1 : 1, k = i ? 0 : tug, L = i ? 0.165 * (1 - 0.16 * tug) * (1 - free) + 1e-3 : 0.165 * (1 + 0.30 * k), H = 0.082 * (1 - 0.22 * k) * (i ? 1 - free : 1 - 0.5 * free), Dp = 0.034 * (1 - 0.45 * k), droop = i ? -0.012 : lerp(-0.004, 0.012, k), sd = i * 1.7;
      const centre = (u, o) => { const a = u * 2 * PI, x = (1 - cos(a)) / 2; o.set(x * L, 0.050 * sin(x * 2.4) * (1 - 0.6 * k) + droop * x - 0.35 * Dp * sin(a) * x, 0.016 + Dp * sin(a) * (0.25 + 0.75 * smooth(x * 1.6))); if (!i && free > 0) { const uh = lerp(0.5, 1, free), q = min(1, u / uh); c3.copy(loc).multiplyScalar(q); c3.y += 0.03 * sin(q * 9 + free * 8) * q * (1 - q) * 4; o.lerp(c3, lerp(free, 1, exp(-(((u - uh) / 0.16) ** 2)))); /* 捏在手里的那一截始终在手里 */ } return o; };
      const half = (u) => { const x = (1 - cos(u * 2 * PI)) / 2; return H * lerp(0.20, 1, Math.pow(x, 0.62)) * (1 - 0.16 * smooth((x - 0.8) / 0.2)) * (1 - 0.72 * k * smooth((x - 0.62) / 0.38)); };
      const crease = (u, w) => { const x = (1 - cos(u * 2 * PI)) / 2; return cos(w * PI * 4.6 + sd + 0.6 * sin(x * 3 + sd)) * (1 - 0.72 * smooth((x - 0.15) / 0.75)); };
      band(g, f, centre, half, (u, w) => { const x = (1 - cos(u * 2 * PI)) / 2; return 0.0085 * crease(u, w) * (0.35 + 0.65 * smooth(x * 4)) * (1 - 0.5 * free) + 0.012 * (1 - w * w) * smooth(x * 2) * (u < 0.5 ? 1 : -1); }, 0.0042, (u, w, s) => { const x = (1 - cos(u * 2 * PI)) / 2, back = u > 0.5 ? 0.55 : 1, inn = s < 0 ? 0.6 : 1; return [lerp(0.35, 1, smooth(x * 3.2)) * back * inn, 0.52 + 0.30 * crease(u, w) + 0.25 * Math.abs(w) ** 8]; }); if (!i) { centre(0.5, ear); ear.applyMatrix4(root.matrixWorld); } });
    tails.forEach((g, i) => { const f = i ? -1 : 1, len = 0.19 * (1 - 0.18 * tug) * (1 - free) + 1e-3; band(g, f, (u, o) => o.set(0.02 + 0.055 * u + 0.02 * sin(u * 3), 0, 0.012 + 0.012 * sin(u * 5 + i)), () => 0.5 * len, () => 0, 0.004, () => [0.9, 0.5]); const P = g.attributes.position.array, B = g.attributes.bake.array; // 垂下来的两条：把带子转成竖着的
      for (let a = 0; a <= NU; a++) for (let b = 0; b <= NV; b++) { const q = a * (NV + 1) + b, u = a / NU, an = (b / NV) * 2 * PI, x = pw(cos(an), 0.8), th = pw(sin(an), 0.7) * 0.004, hw = lerp(0.012, 0.036, smooth(u * 1.5)), y = -u * len + 0.026 * smooth((u - 0.86) / 0.14) * (1 - Math.abs(x)), cr = cos(x * 5 + i) * (1 - 0.6 * u); P[q * 3] = f * (0.012 + 0.07 * u + 0.012 * sin(u * 4 + i)) + x * hw; P[q * 3 + 1] = y; P[q * 3 + 2] = 0.006 + th + 0.006 * cr + 0.012 * sin(u * 4 + i * 2) * u; B[q * 4] = 255 * lerp(0.4, 1, smooth(u * 4)); B[q * 4 + 1] = 255 * (0.52 + 0.26 * cr + 0.2 * Math.abs(x) ** 8); } g.computeVertexNormals(); });
    { const P = knot.attributes.position.array, B = knot.attributes.bake.array, r = 1 - free; for (let a = 0; a <= NU; a++) for (let b = 0; b <= NV; b++) { const q = a * (NV + 1) + b, y = -cos((a / NU) * PI), an = (b / NV) * 2 * PI, rr = Math.sqrt(max(0, 1 - y * y)) ** 0.55, cr = cos(an * 7 + 1.2 * y), k = 1 + 0.06 * cr * rr; P[q * 3] = -cos(an) * rr * 0.026 * k * r * (1 - 0.18 * (1 - y * y)); P[q * 3 + 1] = y * 0.034 * r; P[q * 3 + 2] = 0.020 + sin(an) * rr * 0.024 * k * r; B[q * 4] = 235; B[q * 4 + 1] = 255 * (0.52 + 0.28 * cr); B[q * 4 + 2] = B[q * 4 + 3] = 0; } for (const k of ['position', 'bake']) knot.attributes[k].needsUpdate = true; knot.computeVertexNormals(); }
    return this; } };
});

/** 3-5 胖马砸进去的那堆桃花。一堆花瓣铺成的小丘，外加扬起来的：bursts 是 [起始秒, 方向 [x,y,z], 强度, 偏移, 散开, 形状(i)→[x,y,z], 起先放大几倍, 从中心往外撑开的劲, 多少秒内缩没] 的列表（形状：花瓣起先摆成什么样子；放大只管头几格，好拼成一整块，随即缩回原样），t 本镜秒数。落回堆上的就停在那儿 */
defineFx('a3_huadui', () => {
  const NS = 1500, NB = 170, NX = 7, N = NS + NB * NX, g = new THREE.CircleGeometry(0.034, 6).scale(0.8, 1, 1), pp = g.attributes.position; for (let i = 0; i < pp.count; i++) pp.setZ(i, (pp.getX(i) ** 2 + pp.getY(i) ** 2) * 9); g.computeVertexNormals();
  const me = mesh(g, mat({ color: 0xf3b9cc, roughness: 0.7, side: THREE.DoubleSide, sss: 0x7a3850, rim: 0.7 }), { count: N, cast: false }), m = new THREE.Matrix4(), ZERO = [0, 0, 0], q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), z = new THREE.Vector3(), col = new THREE.Color(); me.frustumCulled = false; me.userData.lod = false;
  for (let i = 0; i < N; i++) me.setColorAt(i, col.setHSL(0.94, 0.45 + 0.3 * hash(i + 3), 0.72 + 0.2 * hash(i)));
  return { root: me, reset() { me.visible = false; }, set({ at: A, h, r = 0.95, top = 0.3, k = 1, t = 0, bursts = [] }) {
    me.visible = true; for (let i = 0; i < N; i++) {
      if (i < NS) { const a = i * 2.39996, d = Math.sqrt((i + 0.5) / NS) * r * (0.9 + 0.5 * hash(i * 1.7)), x = A.x + cos(a) * d * 1.15, Z = A.z + sin(a) * d, y = h(x, Z) + top * k * exp(-(d * d) / (r * r * 0.42)) * (0.75 + 0.35 * hash(i * 2.3)) + 0.012; p.set(x, y, Z); e.set(-1.57 + (hash(i + 5) - 0.5) * 1.5, (hash(i + 7) - 0.5) * 1.5, hash(i + 9) * 6.3); z.setScalar(k > hash(i + 21) * 0.9 ? 0.8 + 0.6 * hash(i + 11) : 0); }
      else { const b = bursts[Math.floor((i - NS) / NB)], s = b ? t - b[0] : -1; if (s < 0 || s > 2.4) { m.makeScale(0, 0, 0); me.setMatrixAt(i, m); continue; }
        const o = b[5] ? b[5](i) : ZERO, a = hash(i * 1.3) * 6.283, up = 0.5 + 0.9 * hash(i * 2.9), f = b[2] * (0.45 + 0.75 * hash(i * 3.1)), v = (1 - exp(-s * 2.6)) / 2.6; p.set(A.x + o[0] + (b[3]?.[0] || 0) + (cos(a) * b[4] + b[1][0]) * f * v, A.y + o[1] + (b[3]?.[1] ?? 0.2) + (up * b[4] + b[1][1]) * f * v * 1.2 - 0.55 * s * s, A.z + o[2] + (b[3]?.[2] || 0) + (sin(a) * b[4] + b[1][2]) * f * v); if (b[7]) { p.x += o[0] * b[7] * v; p.y += (o[1] - 0.7) * b[7] * v; } p.x += 0.05 * sin(s * 7 + i); p.y = max(p.y, h(p.x, p.z) + 0.015); e.set(s * 6 + i, s * 4 + i * 2, i); z.setScalar(1.05 * (1 + ((b[6] || 1) - 1) * exp(-s * 9)) * (b[8] ? 1 - at(s, 0.06, b[8]) : 1)); }
      me.setMatrixAt(i, m.compose(p, q.setFromEuler(e), z));
    } me.instanceMatrix.needsUpdate = true; return this; } };
});

/** 捏住世界里的一点 g：拇指腹与食指腹的正中落在 g 上（padOf 量的是真指腹，不是骨头）。o 手的朝向、手形；k 伸手进度 */
const pinchAt = (w, s, g, o, k = 1) => { const W = g.clone(), q = { space: 'world', ...o }; for (let i = 0; i < 6; i++) { w.arm(s, { ...q, p: W }, 1); W.add(g).sub(padOf(w, 'thumb', s).add(padOf(w, 'index', s)).multiplyScalar(0.5)); } w.arm(s, { ...q, p: W }, k); return W; };

// ———————————————————————————————————————————— 凌霄殿共用
/** 殿A：机位、倒影、阴影范围，全片四次一毫米不动 */
const dianA = (c, s) => { c.view(s.cams['殿A']); c.mirror(0, 1); c.shadow([0, 2, 0], 16); };
/** 太白在殿上的近景：从御座那边看过来，他身后虚着一排仙官。长焦、平视 */
const TB = { p: [2.2, 1.46, -3.6], l: [-2.55, 1.40, -1.80], fov: 12 }, TB2 = { p: [2.0, 1.47, -3.52], l: [-2.55, 1.41, -1.80], fov: 11.4 };
/** 太白近景的光：主光压低、放到画面左前，袖上的堆褶和脸的转折才照得出来 */
const TBL = { key: { dir: [0.60, 0.40, 0.70], int: 3.3, shadow: 0.72, soft: 3 }, fill: { int: 0.10 }, hemi: { int: 0.58 } };
/** 太白冲着御座站；头微微抬着，看玉帝 */
const TF = [1.4, 0, -3.4];
/** 他的眼神：以脸的正前方为准，往自己左手边转几度、往下压几度，一律看向六米外的同一点。盯近处的东西两只眼珠会各走各的，一只钻进眼角、一只只剩眼白 */
const tbLook = (T, A, yaw, pitch) => { const e = T.point('eye').clone(), f = Math.atan2(TF[0] - A.taibai.x, TF[2] - A.taibai.z) + yaw / D; return e.add(V(sin(f) * 6, -6 * Math.tan(pitch / D), cos(f) * 6)); };
/** 珠帘：正中，微仰。整张画面只有玉帝的肩以上：要看得清最底下那一颗珠子 */
const ZL = { p: [0, 3.02, -2.2], l: [0, 3.50, -8], fov: 7.0 }, ZL2 = { p: [0, 3.05, -2.4], l: [0, 3.52, -8], fov: 5.4 };
/** 3-1 那颗自己晃的珠子要当主角：同一条轴线，再近一些 */
const ZA = { p: [0, 3.02, -2.2], l: [0, 3.49, -8], fov: 6.0 }, ZB = { p: [0, 3.05, -2.4], l: [0, 3.49, -8], fov: 5.1 };
/** 满殿仙官；慢的那一位单给一条时间 */
const guan = (c, A, o, slow, each) => c.fx('xianguan', { stagger: 0, ...o, places: A.officials.map((q, i) => (each ? { ...q, ...each(i) } : i === SLOW && slow ? { ...q, ...slow } : q)) });

export default {
  // 3-1　殿A 第一次。10 秒
  //  秒          谁在做什么                                                              观众看哪里
  //  0–1.4      满殿不动。只有灯在很慢地呼吸。庄严得一点不像喜剧                             圆窗、御座
  //  1.05、1.25 正中一块地砖被从底下顶了两下，抬起一线，又落回去                             地砖
  //  1.45       “啵”，地砖跳起来；棍子蹿出来，过了头，回稳                                   棍子
  //  1.8–2.6    潜望镜：歪向左，停；歪向右，停
  //  2.62–3.05  发现人很多：僵直往上一挺，停住，飞快缩回半截
  //  3.12       两列仙官齐刷刷抬头看天花板（“我什么也没看见”）；3.42 慢的那一位才想起来       右下角那一位
  //  2.2–3.95   地砖滴溜溜转，全殿等着它停
  //  3.62       切太白：眼珠往下瞟那块还在转的地砖，等它停了，眼睛收回来，才开口              太白的眼睛
  //  4.2–7.2    “陛下，地上冒出根棍子。” 说到棍子，眼珠往棍子那边溜一下，脖子没动
  //  7.40       切珠帘，正中。先整整静两拍半，什么都不动
  //  7.66       左鬓那一串最下面、唯一一颗深青的珠子，牵着线自己往外荡了起来                    那颗青珠子
  //  8.05–9.33  “朕请他来的。” 珠子刚好停稳，他一动不动
  //  9.45       切回殿A。编钟三声：仙官们齐刷刷把头放平，慢的那一位又晚一步；棍子不声不响缩回洞里
  '3-1': (t, u, c) => {
    const a = c.line(0), b = c.line(1), POP = 1.45, STOP = a.at - 0.25, C1 = 3.62, C2 = b.at - 0.65, C3 = b.end + 0.11, TIP = C2 + 0.26, UP = 3.12, DOWN = C3 + 0.2, near = t >= C1 && t < C3;
    const knock = t < POP ? 0.035 * (win(t, 1.03, 1.15, 0.03, 0.08) + 1.5 * win(t, 1.23, 1.37, 0.03, 0.09)) : 0;
    const s = c.set('lingxiao', { tile: t < POP ? knock : tileToss(t, POP, STOP, { to: [-0.95, -1.35], up: 1.7, air: 0.72 }) }), A = s.anchors;
    // 棍子：一根会看人的棍子。先冒头、过头、回稳；左看，右看；一惊，挺直；缩回半截
    if (t > POP - 0.02) {
      const h = kf(t, [[POP, -0.2], [POP + 0.09, 1.72, 'out'], [POP + 0.25, 1.36], [2.56, 1.38], [2.68, 1.86, 'out'], [2.94, 1.84], [3.06, 0.56, 'in'], [3.16, 0.62], [C3 + 0.3, 0.62], [C3 + 0.42, 0.72, 'out'], [C3 + 0.62, -0.1, 'in']]);
      const lean = kf(t, [[1.76, 0], [1.9, -0.50, 'out'], [2.12, -0.46], [2.3, 0.50, 'io'], [2.54, 0.46], [2.66, 0, 'out']]) + 0.1 * exp(-(t - POP) * 6) * sin((t - POP) * 40) * (t > POP ? 1 : 0), fwd = kf(t, [[1.76, 0], [1.9, 0.12], [2.54, 0.12], [2.66, 0]]);
      if (h > -0.05) c.fx('ruyi', { from: [0, -1.6, 0], to: [sin(lean) * h, h * cos(lean), fwd * h], thick: 5.2, gold: 1 });
      const lk = at(t, POP, POP + 0.1) * at(h, 0, 0.5); c.light(0, [0.75, 1.5, 1.5], 0xffd888, 13 * lk, 4.2); c.light(1, [-0.55, 1.9, 0.9], 0xffd070, 7 * lk, 3.2); // 远景里它只有一指高：两侧各给一盏窄窄的金灯，满殿就它最亮
    }
    const lookUp = at(t, UP, UP + 0.3, 'io') * (1 - at(t, DOWN, DOWN + 0.28, 'io')), late = at(t, UP + 0.30, UP + 0.62, 'io') * (1 - at(t, DOWN + 0.28, DOWN + 0.58, 'io')); guan(c, A, { look: lookUp }, { clip: 'up', phase: late });
    if (t < C1 || t > C2) c.wind(0, 0, 0, 0); // 默认的一丝微风会把珠帘吹歪：这里要它笔直，才看得出只有一颗在动
    const y = c.actor('yudi').at(A.throne).mood('端坐').alive({ blink: 0, drift: 0, breathe: 0.3 }); y.curtain({ sway: 0, calm: 1 }).bead(t - TIP); c.say(y, '玉帝');
    // 太白：站得比谁都直；从头到尾只有眼珠和嘴在动
    const T = taibai(c).at(A.taibai).face(TF).cradle(1).mood('体面').alive({ blink: 0, breathe: 0.6 }), look = (yaw, pitch, k) => T.gaze(tbLook(T, A, yaw, pitch), k, { head: 0.06, chest: 0 });
    look(-7, -3, 1); look(13, 11, at(t, C1 + 0.10, C1 + 0.20, 'out') * (1 - at(t, STOP + 0.10, STOP + 0.20))); look(10, 5, at(t, a.at + 1.55, a.at + 1.66, 'out') * (1 - at(t, a.end - 0.18, a.end - 0.06))); // 切进来先看着正前方，再往那块砖上瞟：看得见他“转”过去
    T.head({ pitch: 4 * at(t, a.at - 0.06, a.at + 0.2) * (1 - at(t, a.at + 0.7, a.at + 1.1)) }).expr({ blink: blinks(t, 0.6, STOP + 0.02, a.at + 1.5, a.end + 0.02), brow: 0.35 + 0.35 * win(t, 3.66, STOP + 0.1, 0.1) }); c.say(T, '太白金星', 0.8, 0.35);
    if (t >= C1 && t < C2) { cv(c, mixCam(TB, TB2, at(t, C1 - 0.3, C2, 'lin'))); c.clip(0.2, 400); c.focus(T.point('eye'), 0.5); c.shadow([-2.5, 1.2, -1.6], 2.6); c.light(1, [-0.6, 2.3, -2.6], 0xfff0d8, 1.2, 6); c.look(TBL); c.rim({ int: 1.6 }); c.post({ exposure: 0.92 }); }
    else if (near) { cv(c, mixCam(ZA, ZB, at(t, C2, C3 + 0.3, 'lin'))); c.clip(0.2, 400); c.focus(A.nose, 0.4); c.shadow([0, 3, -8], 2.2); }
    else dianA(c, s);
  },

  // 3-2　南天门。11.4 秒，左右对称，前 8.9 秒机位锁死
  //  0–4.3      悟空坐在横搁的棍子上晃腿。太白背着两手站着，什么也看不出来                      晃着的腿
  //  0.5–2.3    “上天来，求什么？”  悟空停了东张西望，看他
  //  2.55–4.2   “求盏灯，不走的。” 右手拢住一盏看不见的灯；说到“不走”，往下按了按
  //  4.4–5.9    “有。”——右手先从背后托着帽檐绕出来，左手到身前接住，捧出一顶大得离谱的帽子；“先做官。”——举高，悟空的眼睛一路跟上去
  //  5.95–6.05  一放，“噗”。帽子扣到肩。腿停在半空                                           静
  //  6.55       两根翎子从帽顶“噌”地弹出来，颤
  //  6.85       腿又晃起来
  //  7.0        “大了。” 帽翅跟着字颤；7.5 帽子往左找找，7.85 往右找找，摆正
  //  8.1–10.73  “帽子没错，是您小了。” 微微欠身，真心诚意。帽子里那位一动不动，腿也停了；8.9 起极缓地推近
  //  10.76      话音一落，两根手指从帽檐底下伸上来，搭住，停
  //  10.95      像掀布帘一样翻起一道窄缝，露出一只睁圆的眼，斜过去瞪着太白
  //  11.4       眼睛一直瞪着，不眨。切在睁着的眼上
  '3-2': (t, u, c) => {
    const q0 = c.line(0), q1 = c.line(1), q2 = c.line(2), q3 = c.line(3), q4 = c.line(4), PU = q2.end + 0.16, POP = PU + 0.52, GO = POP + 0.32, OUT = q2.at - 0.14, HK = q4.end + 0.03, LF = HK + 0.21, s = c.set('nantianmen', { glow: 0.8 }), A = s.anchors;
    // 腿：帽子扣下的一瞬停在半路，翎子弹出来以后接着晃；太白说“帽子没错”的时候又慢慢停住——帽子里那位在听
    const hush = at(t, q4.at - 0.35, q4.at + 0.45, 'io'), ph = (min(t, PU) + max(0, t - GO)) * 5.2, amp = 0.24 * (1 + 0.25 * at(t, q2.at, q2.at + 0.4)) * (1 - hush), sw = sin(ph) * amp, sw2 = sin(ph - 2.6) * amp;
    const w = wk(c), SX = -0.46, sq = hit(t, PU, 7) * (t > PU ? 1 : 0), puff = t > PU;
    w.at(SX, A.seat[1] - 0.41 - 0.03 * sq, 0.02).face(14).pose('sit').lean([4 * sq, 0, 0]).leg('L', { p: [0.05, 0.20 + 0.05 * sw, 0.40 + sw], foot: [20 - 40 * sw, 5], air: true }).leg('R', { p: [0.05, 0.20 + 0.05 * sw2, 0.40 + sw2], foot: [20 - 40 * sw2, 5], air: true }).arm('LR', { p: [0.16, -0.66, 0.12], hand: 'grip' }).tail({ lift: -30, curl: 70, side: 30 });
    w.hold('staff', 'R', { mode: 'free', pos: A.staffA, dir: [1, 0, 0], len: A.staffLen, thick: 1.4 });
    const T0 = V(0.62, 0, 0.0), step = at(t, q2.at + 0.42, q2.at + 0.85) * (1 - at(t, PU + 0.35, PU + 0.95)), TP = T0.clone().add(V(-0.52 * step, 0.06 * step, 0.02 * step)), b = taibai(c).at(TP).face(-34).alive({ blink: 0 }).mood('体面');
    const eT = V(TP.x - 0.1, 1.56, 0.1);
    // 悟空的戏
    w.mood('平静').expr({ smile: 0.45, blink: blinks(t, 0.35, 2.45, 4.35) }); w.gaze([-2.4, 2.6, 5], win(t, -9, 0.42, 0.12, 0.2) * 0.8).gaze(eT, at(t, q0.at - 0.12, q0.at + 0.2));
    if (!puff) {
      const lamp = at(t, q1.at + 0.15, q1.at + 0.5, 'out') * (1 - at(t, q1.end + 0.05, q1.end + 0.4)), press = at(t, q1.at + 0.95, q1.at + 1.15, 'out') - 0.5 * at(t, q1.at + 1.2, q1.at + 1.35) + 0.4 * at(t, q1.at + 1.38, q1.at + 1.5);
      w.arm('R', { p: [0.10, -0.12 - 0.16 * press, 0.52], pole: [1, -0.8, 0], fingers: [-0.5, 0.1, 1], palm: [0, lerp(1, -1, press), 0.15], hand: [30, 28, 26, 30, 34, 20, 16, 10] }, lamp); if (lamp > 0) w.gaze(w.point('handR').clone().add(V(0, 0.1, 0)), 0.8 * win(t, q1.at + 0.1, q1.at + 0.85, 0.15));
      w.mood('得意', at(t, q2.at + 0.15, q2.at + 0.4)); // “有。” 这么痛快！
    }
    c.say(w, '悟空');
    // 帽子：4.36 秒以前整顶不在画面里（不许提前漏包袱）。侧着从他背后滑出来，绕到身前才转正，看得见两只翅膀有多长；举高，扣下
    const crown = w.point('crown').clone(), top = V(crown.x + 0.03, 1.86, 0.02), k1 = at(t, OUT, OUT + 0.62, 'io'), k2 = at(t, q2.at + 0.66, q2.at + 1.08, 'io'), k3 = at(t, PU - 0.09, PU, 'in3');
    const BK = V(TP.x + 0.15, 0.80, -0.36), MD = V(TP.x - 0.62, 0.92, -0.16), FR = V(TP.x - 0.42, 1.10, 0.30), P = BK.clone().multiplyScalar((1 - k1) ** 2).addScaledVector(MD, 2 * k1 * (1 - k1)).addScaledVector(FR, k1 * k1); { const kx = at(t, q2.at + 0.90, PU - 0.14, 'io'); P.x = lerp(P.x, top.x, kx); P.z = lerp(P.z, top.z, kx); P.y = lerp(P.y, top.y, k2) + 0.05 * sin(kx * PI); } // 先直着举高，再平移过去：别从他脸前面划过
    const hy = lerp(78, -14, at(t, OUT + 0.10, OUT + 0.66, 'io')) * (1 - k2), hr = [0, hy, 0];
    if (!puff) {
      const down = V(crown.x, crown.y - 0.44, crown.z + 0.03); P.lerp(down, k3); if (t > OUT) { c.fx('guanmao', { pos: P, rot: hr, flap: 10 * sin(t * 9) * win(t, q2.at + 0.2, PU, 0.3) - 14 * hit(t, OUT + 0.6, 4) * sin((t - OUT - 0.6) * 18) * (t > OUT + 0.6 ? 1 : 0) }); }
      w.gaze(P.clone().add(V(0, 0.1, 0)), at(t, q2.at + 0.18, q2.at + 0.4), { head: 0.9 }).mood('愣', at(t, q2.at + 0.95, q2.at + 1.2)).expr({ open: 0.25 * at(t, q2.at + 0.95, q2.at + 1.2) });
    } else {
      const turn = kf(t, [[q3.end + 0.04, 0], [q3.end + 0.2, 34, 'out'], [q3.end + 0.36, 30], [q3.end + 0.56, -34, 'out'], [q3.end + 0.74, -30], [q3.end + 0.92, 0]]), talk = c.mouth('悟空'), peek = 0.10 * at(t, HK + 0.11, HK + 0.16) + 0.90 * at(t, LF, LF + 0.13, 'back');
      w.mood('愣').hat({ on: 1, drop: 0.035 * sq + 0.02 * talk, turn, peek, hand: false, flap: 26 * hit(t, PU, 3.5) * cos((t - PU) * 22) + 16 * talk + 7 * hit(t, LF, 6) * sin((t - LF) * 26) * (t > LF ? 1 : 0), pitch: 0 });
      if (peek > 0) c.light(0, [crown.x + 0.10, 1.50, 1.0], 0xfff2dc, 1.9 * peek, 1.9); // 帽子里黑，给那只眼睛一点光
      w.gaze([crown.x + 0.3, 1.45, 6], 1, { head: 0 }).gaze(b.point('eye'), at(t, LF + 0.07, LF + 0.17), { head: 0 }).expr({ wide: 0.9, brow: -0.25 * at(t, LF + 0.07, LF + 0.17), blink: false });
      // 手：拇指食指从底下够上来，搭在檐口上；檐口翻到哪儿，指头跟到哪儿。手在缝的外侧，不挡眼睛（上面那行眼神要写在前头：手是按头的朝向去够帽檐的）
      const up = at(t, HK - 0.02, HK + 0.11, 'out'); if (up > 0) {
        w.resolve(); const lip = w.toWorldV(w.skin([0, 0, 0], INDEX.head, [-0.128 - 0.026 * peek, 1.205 + 0.012 + 0.068 * peek - 0.08 * (1 - at(t, HK, HK + 0.12, 'out')), 0.216 + 0.006 * peek])), W = lip.clone().add(V(-0.09, -0.09, 0.05)), o = { space: 'world', pole: [1, -0.7, 0.3], fingers: [-0.62, 0.62, -0.42], palm: [-0.45, -0.15, -0.85], hand: [40, 12, 22, 34, 42, 82, 80, 3] };
        for (let i = 0; i < 5; i++) { w.arm('R', { ...o, p: W }, 1); W.add(lip).sub(padOf(w, 'index')); } w.arm('R', { ...o, p: W }, up);
      }
      if (t < POP) w.hide('lingL', 'lingR'); else for (const q of ['lingL', 'lingR']) w.strand(q).stiff(1.5);
    }
    // 太白的手：两手一边一只，掌心朝上兜住帽檐
    const hands = (k, H, yaw, up, kl = k) => { const rr = V(cos(yaw * DEG), 0, -sin(yaw * DEG)).lerp(V(0, 0, 1), up).normalize(); for (const [q, m] of [['L', 1], ['R', -1]]) b.arm(q, { p: H.clone().addScaledVector(rr, m * 0.185).add(V(0.12 * up, -0.035, 0)), space: 'world', pole: [0.8, -1, 0], fingers: [-0.35, lerp(0.10, 0.5, up), 1], palm: [-0.35, 1, 0], hand: 'palm' }, q === 'L' ? kl : k); };
    b.back(1 - at(t, OUT - 0.17, OUT + 0.06)).lean([0, 0, 0]).pose({ lean: [9, 0, 0], spine: [6, 0, 0] }, at(t, q2.at + 0.4, q2.at + 0.8) * (1 - at(t, PU + 0.2, PU + 0.7)));
    if (t < PU + 0.7) { const off = 1 - at(t, PU + 0.12, PU + 0.6); hands(at(t, OUT - 0.15, OUT - 0.01) * off, puff ? V(crown.x, crown.y - 0.12, crown.z) : P, lerp(-34, hy, at(t, OUT + 0.3, OUT + 0.7)), k2, at(t, OUT + 0.10, OUT + 0.44) * off); } /* 靠镜头的右手先在背后托住帽檐，帽子从露头那一格起就长在这只手上；左手从身前绕过来接住另一边 */ b.report(0.1, { k: at(t, PU + 0.10, PU + 0.60) }).pose({ lean: [15, 0, 0], head: [6, 0, 0] }, 0.9 * at(t, q4.at + 1.35, q4.at + 1.75));
    idle(b, t, 0.5); b.gaze(w.point('eye'), 0.95).gaze([crown.x, 1.9, 0], win(t, q2.at + 0.8, PU + 0.05, 0.1)).expr({ blink: blinks(t, 1.1, 2.4, q2.at - 0.35, POP + 0.12, q4.at - 0.1, q4.end + 0.06) }); c.say(b, '太白金星');
    // 机位：正面、对称、锁死；8.9 秒起沿中轴极缓地推，等那只眼
    const kp = at(t, 8.9, HK + 0.25, 'io'); c.cam([0, lerp(1.27, 1.42, kp), 4.65], [0, lerp(1.37, 1.53, kp), 0], lerp(21.9, 15.2, kp)); c.clip(0.3, 1500); c.shadow([0, 1.1, 0], 1.9); c.focus([0, 1.4, 0.1], 0.35, 0.6); c.rays(A.glow, 0.05, [1, 0.94, 0.8], 0.7, 1.2); c.post({ exposure: 0.94 }); c.fill({ int: 1.35 });
    c.fx('motes', { pos: [0, 2, -2], area: [7, 4, 6], n: 120, int: 0.5 });
  },

  // 3-3　天马监。11 秒
  //  0–5.75     匀速横移，每一条辫子、每一个蝴蝶结都一样，整齐得让人难受
  //  0.6–2.3    “它们多久没跑了？” 悟空看着马，手里转着那顶官帽
  //  2.45–2.95  看也不看，随手一抛，帽子扣在一匹马头上。那匹马没有动                              马头上的官帽
  //  2.65–5.58  太白背着手跟着：“天马懂规矩，从不乱跑。”  悟空在一条辫子前站住，歪头看那个结，伸出两根手指捏住
  //  5.75       （话音刚落）一扯。光尾炸开十丈，两个人的衣带全横过去
  //  6.12       切那匹马：先回头看自己的尾巴，再转回来，眼睛亮了
  //  6.66       切悟空：两指塞进嘴里，呼哨（6.70）
  //  6.98–8.85  全片第一次放开：五排栏门同时拍倒，万马迎面冲过来、从镜头上刷过去；切到云沿外，光的河涌上天
  //  8.85       突然安静。胖马坐着，看看跑远的伙伴，看看悟空：我就不去了
  //  8.85–9.15  悟空用肩膀拱，脚底打滑，拱不动 → 9.2 转过身换背顶
  //  9.51       忽然顶动了：胖马坐着滑出去，正停在云沿上，回头看他；悟空一屁股坐倒                它的脸
  //  10.2       它屁股一滑，栽下去，往右下方掉；悟空扑过去，抓了个空
  //  10.70      切到云沿外头回看他：辫梢从镜头边上掉出去，脸上那点蓝光越落越远；身后一排排空栏      他的脸
  //  10.94–11.4 手绕到后脑勺，抓两下：“……”
  '3-3': (t, u, c) => {
    const q0 = c.line(0), q1 = c.line(1), tb = q1.end + 0.17, C1 = tb + 0.36, tw = tb + 0.95, C2 = tw - 0.05, C3 = tw + 0.28, C4 = C3 + 0.88, C5 = max(8.85, C4 + 0.9), run = t - (C3 - 0.10), HERO = 5, CAP = 4;
    const part = t < C1 ? 0 : t < C2 ? 1 : t < C3 ? 2 : t < C4 ? 3 : t < C5 ? 4 : 5, late = part >= 5;
    const s = c.set('mawu', { open: at(t, C3 - 0.12, C3 + 0.40, 'lin'), run: late ? 9 : run, horses: !late || run < 4, hide: late ? [] : [HERO, CAP], wind: 0.3 + 1.2 * at(t, C3, C3 + 0.4) * (late ? 0.3 : 1), edge: late, seaY: part >= 4 ? -38 : -20, ink: part <= 2 ? 1 : 0.6, dim: part <= 2 ? 1 : 0 }), A = s.anchors;
    // 走位：匀速，站住
    const X0 = -2.6, X1 = -9.05, tS = tb - 1.15, zAt = (q) => lerp(0.35, -0.98, at(q, tS - 3.2, tS)), xAt = (q) => lerp(X0, X1, q / tS), qw = min(t, tS), x = xAt(qw), z = zAt(qw);
    let dist = min(0, xAt(0) - x); for (let i = 0; i < 40 && qw > 0; i++) { const A0 = (qw * i) / 40, B0 = (qw * (i + 1)) / 40; dist += Math.hypot(xAt(B0) - xAt(A0), zAt(B0) - zAt(A0)); } // 走了多长就迈多少步，斜着走也不滑
    const yawW = Math.atan2(X1 - X0, ((zAt(qw + 0.02) - zAt(qw - 0.02)) / 0.04) * tS) / DEG, CB = tS - 1e-3, still = t >= CB ? 1 : 0; // CB：边走边切到蝴蝶结跟前，切过去人已经站住了（不在镜头里刹步，脚就不滑）
    if (part <= 2) {
      const w = wk(c), b = taibai(c), h = c.actor('tianma'), m = c.actor('tianma', 'mao'), pull = at(t, tb - 0.75, tb - 0.35), yank = at(t, tb, tb + 0.12, 'out'), blow = t > tb ? exp(-(t - tb) * 1.1) : 0;
      const HS = A.stalls[HERO], MS = A.stalls[CAP];
      h.at(HS[0], 0, HS[2]).face(90).mood('木然').alive({ blink: 0, breathe: t < tb ? 0.2 : 1, drift: 0 }); m.at(MS[0], 0, MS[2]).face(90).mood('木然').alive({ blink: 0, breathe: 0.2, drift: 0 }); h.u('uInk', 1); m.u('uInk', 1);
      // 炸开以后：先愣，回头看尾巴，再转回来，眼睛亮
      if (t > tb) { const back = at(t, C1 + 0.02, C1 + 0.2, 'out') * (1 - at(t, C1 + 0.34, C1 + 0.5)); h.unbraid(t, tb, 22).mood('愣', at(t, tb + 0.05, tb + 0.15)).mood('醒', at(t, C1 + 0.36, C1 + 0.48)).head({ yaw: 62 * back, pitch: -6 * at(t, C1 + 0.36, C1 + 0.5) }).ears({ fwd: at(t, tb + 0.03, tb + 0.12) }).u('uGlow', 1.0 + 1.0 * hit(t, tb, 3) + 1.4 * at(t, C1 + 0.36, C1 + 0.5)); }
      // 悟空
      w.at(x, 0, z).face(yawW).walk(dist, {}, 1 - still).mood('平静').expr({ blink: blinks(t, 0.45, 2.36, 4.1) }).tail({ lift: 20, curl: 120, side: -20 });
      { const be = b.at(x + 1.5, 0, z + 0.6).point('eye').clone(); w.gaze([x - 1.2, 2.1, -3], 1).gaze(be.clone().add(V(-0.35, 0, 0.3)), max(win(t, 0.42, 2.2, 0.22, 0.2), win(t, 2.75, 3.6, 0.2, 0.3) * 0.8)); } // 看马，回头问；帽子抛出去也不看，只看太白
      const flick = win(t, 2.32, 2.75, 0.14, 0.2), hatP = w.point('handR').clone();
      w.arm('R', { p: [0.35, -0.55 + 0.05 * sin(t * 5), 0.35], pole: [1, -0.5, -0.3], hand: 'grip' }, 1 - at(t, 2.6, 2.9)).arm('R', { p: [0.55, 0.45, 0.35], pole: [1, -0.4, 0], fingers: [0.6, 0.5, 0.4], palm: [0, 0.5, 1], hand: 'palm' }, flick);
      if (t >= CB) { const b0 = h.point('bow'); w.at(b0.x + 0.12, 0, b0.z + 0.62).face(188); }
      if (t > tS - 0.3) { const bow = h.point('bow').clone(), jie = (w, bow, away) => {
        const reach = at(t, CB + 0.02, CB + 0.34, 'io'), tug = 0.35 * at(t, CB + 0.40, CB + 0.62) + 0.65 * at(t, tb - 0.42, tb - 0.04, 'io'), free = at(t, tb, tb + 0.10, 'out'), P0 = bow.clone().add(V(-0.075, 0.0, 0)); h.hide('bow');
        const J = c.fx('a3_jie', { p: P0, R: V(0, 0, 1), Z: V(-1, 0, 0), tug, free: 0 }), E = J.ear.clone(), T = E.clone().lerp(E.clone().add(V(0.10, 0.40, 0.42)), yank).add(V(-0.05, 0.05, 0.16).multiplyScalar(1 - reach));
        if (free > 0) J.set({ p: P0, R: V(0, 0, 1), Z: V(-1, 0, 0), tug, free, to: T });
        pinchAt(w, 'L', T, { pole: [0.7, -1, -0.2], fingers: [-0.25, -0.1, 1], palm: [-0.5, -0.85, 0], hand: [20, 30, 18, 50, 40, 74, 70, 4] }, reach);
      }, g = bow.clone().add(V(0.02, 0.02, 0.08)), away = g.clone().add(V(-0.35, 0.28, 0.75)); w.gaze(bow, at(t, tS - 0.30, tS - 0.05) * (1 - at(t, C1, C1 + 0.1))).head({ roll: -12 * win(t, tS, tb - 0.2, 0.2) }); if (t < CB) w.arm('L', { p: g, space: 'world', pole: [1, -0.5, 0], fingers: [0, 0.3, 1], palm: [-0.6, -0.4, 0], hand: 'pinchShut' }, pull); else if (part === 0) jie(w, bow, away); /* 切走以后手和布带都不再管，下一次见他手已经在嘴边 */ w.mood('坏笑', at(t, tb - 0.55, tb - 0.3)).mood('大笑', at(t, tb + 0.1, tb + 0.3)); }
      c.say(w, '悟空');
      // 官帽：拎着 → 随手一抛 → 端端正正扣在马头上
      const ct = m.point('crownTop').clone().add(V(-0.02, 0.0, 0)), k = clamp((t - 2.5) / 0.46), hp = w.point('handR').clone().add(V(0, -0.12, 0)), Pm = ct.clone().add(V(0, 0.02, 0)), P = k <= 0 ? hp : hp.lerp(Pm, k); P.y += 0.55 * sin(k * PI) * (k < 1 ? 1 : 0);
      c.fx('guanmao', { pos: P, rot: [0, k < 1 ? lerp(-90, 398, smooth(k)) : 38, k <= 0 ? 80 : 80 * (1 - k) * 0 + 14 * hit(t, 2.96, 6) * sin((t - 2.96) * 20) * (k >= 1 ? 1 : 0)], scale: 1.0, flap: k >= 1 ? 26 * hit(t, 2.96, 3) * cos((t - 2.96) * 20) : 0 });
      // 太白
      b.at(x + 1.5, 0, z + 0.62).face(yawW - 30 * still).stroll(dist, { lift: 0.06 }).mood('体面').expr({ blink: blinks(t, 1.4, 2.5, 4.0, q1.end - 0.1) }).gaze(w.point('head'), 0.75).gaze(h.point('bow'), at(t, tb, tb + 0.15)).mood('心虚', at(t, tb + 0.06, tb + 0.2)); if (still > 0) b.pose({ lean: [2, 0, 0] }, still * 0.5); c.say(b, '太白金星');
      if (blow > 0) c.wind(-1, 0.15, 0.5, 0.4 + 7 * blow);
      // 机位
      const B = h.point('bow').clone(); 
      if (part === 0 && t >= CB) { const up = at(t, tb, tb + 0.10, 'out'); cv(c, { p: [B.x - 1.17, B.y + lerp(0.55, 0.62, up), B.z + 0.10], l: [B.x + 0.5, B.y + lerp(0.17, 0.36, up), B.z + 0.42], fov: 44 }); c.clip(t < tb + 0.06 ? 0.92 : 0.08, 1500); // 镜头和结之间横着一根栏杆，近裁面先推过它；一扯开就还回去，让光尾刷到镜头上来，镜头也跟着一抬
        c.shadow([B.x, 1, B.z + 0.8], 2); c.focus(B, 0.3); c.shake(0.1 * hit(t, tb, 4)); }
      else if (part === 0) { const cx = x + 0.75, k5 = 1.0; cv(c, { p: [cx + 0.25, 1.35, 7.0], l: [cx - 0.1, 1.42, -1], fov: 20.5 }); c.clip(5.0, 1500); c.fog({ col: 0x7ba3b8 }); /* 近裁面推到人跟前：靠镜头这一侧的栏柱会一根根从脸上划过去，不要 */ c.shadow([x, 0.9, -1], 4.6); c.focus([x, 1.2, z], 0.25, 0.6); c.shake(0.12 * hit(t, tb, 4)); }
      if (part === 1) { w.root.visible = false; const e = V(HS[0] + 1.0, 1.75, HS[2]); cv(c, mixCam({ p: [e.x + 2.3, 1.7, e.z + 0.95], l: [e.x - 0.1, 1.76, e.z + 0.05], fov: 32 }, { p: [e.x + 2.0, 1.7, e.z + 0.92], l: [e.x - 0.1, 1.80, e.z + 0.05], fov: 29 }, at(t, C1, C2, 'lin'))); c.shadow(e, 1.6); c.focus(h.point('eye'), 0.4); }
      if (part === 2) { w.at(X1, 0, -0.7).face(40).pose('proud').mood('坏笑').mood('平静', 0.8).gaze([X1 + 3, 2.2, 6], 1).expr({ pucker: 1.25, smile: 0.05, open: 0, brow: -0.6, lid: 0.1, squint: 0.4, blink: false }); /* 嘴撮起来含着指尖，不露牙：咧着牙就成了剔牙 */
        { // 呼哨：拇指食指的指腹停在唇前两厘米，手从右下方够上来，掌心朝着自己，另外三指松松地散在一边。指腹一律量到唇外，手再不会扎进脸里
          const F = w.dir('head'), S = w.dir('head', [1, 0, 0]), U = w.dir('head', [0, 1, 0]), M = w.point('mouth').clone().addScaledVector(F, 0.020).addScaledVector(U, -0.014).addScaledVector(S, -0.006); pinchAt(w, 'R', M, { pole: [0.8, -1, 0.2], fingers: [-0.15, 0.45, -0.85], palm: [-0.25, 0.85, 0.4], hand: [22, 30, 14, 44, 40, 82, 78, 6] }); } const e = w.point('eye'); cv(c, { p: [e.x + 0.85, e.y - 0.02, e.z + 1.25], l: [e.x + 0.02, e.y - 0.05, e.z], fov: 26 }); c.shadow(e, 0.7); c.focus(e, 0.4); }
      if (part === 2) h.root.visible = true;
    } else if (part <= 4) {
      // 五排栏门同时拍倒；万马迎面冲来
      const w = wk(c), k3 = at(t, C3, C4, 'lin'), k4 = at(t, C4, C5, 'lin'), r = max(0, run);
      if (part === 3) { // 迎面：整群冲着镜头来，从两边和头顶刷过去
        w.root.visible = false; const P = { path: [[-70, 0, 0], [-30, 0, 0], [0, 0, 0], [8, 0.3, 0], [14, 1.7, -0.2], [24, 6, -1], [60, 22, -6]], wave: 0.5 };
        cv(c, mixCam({ p: [13.0, 1.0, 0.75], l: [2, 1.75, -0.1], fov: 46 }, { p: [13.5, 0.8, 0.75], l: [2, 2.3, -0.1], fov: 54 }, k3)); c.shadow([7, 1, -3], 8);
        c.fx('tianmaqun', { ...P, dist: 71 + r * 34, n: 170, len: 62, spread: [2.6, 0.3], tail: 6, glow: 1.25 }); c.fx('tianmaqun', { ...P, key: 'he', dist: 70 + r * 34, n: 260, len: 60, spread: [4.6, 1.6], tail: 9, body: false, width: 0.8, glow: 1.1 });
        c.post({ radial: 0.10 * at(t, C3 + 0.2, C4), mblur: 0.3 }); c.shake(0.10);
      } else { // 云沿：光的河从身后涌过来，冲出云沿，拐上天。胖马坐在河边，纹丝不动
        const g = c.actor('pangma').look('braided').at(...A.pangma).face(90).pose('sit').mood('不情愿').alive({ blink: 0 }).gaze([60, 24, -50], 1); g.head({ yaw: 6 * sin(t * 9) }); const hop = Math.abs(sin((t - C4) * 8));
        w.at(A.push[0] - 0.1, 0.30 * hop, 0.95).face(35).pose('cheer').mood('大笑').gaze([50, 22, -40], 0.6).arm('L', { p: [0.5, 0.72, 0.15], pole: [1, -0.2, 0], hand: 'palm' });
        const P = { path: [[-60, 1.0, -9], [-20, 1.1, -6.5], [6, 1.3, -4.6], [15, 2.0, -5.6], [26, 5.0, -11], [44, 13, -26], [80, 30, -62], [150, 60, -130]], wave: 1.0 };
        cv(c, mixCam({ p: [9.0, 1.15, 7.6], l: [14.2, 2.6, -4], fov: 40 }, { p: [8.8, 1.05, 7.9], l: [14.6, 3.1, -4], fov: 43 }, k4)); c.shadow([12, 1, 0], 6);
        c.fx('tianmaqun', { ...P, dist: 112 + r * 30, n: 150, len: 100, spread: [2.4, 1.0], tail: 8, glow: 1.3 }); c.fx('tianmaqun', { ...P, key: 'he', dist: 116 + r * 30, n: 420, len: 130, spread: [4.0, 2.0], tail: 13, body: false, width: 0.9, glow: 1.15 });
        c.post({ radial: 0, mblur: 0.25 }); c.shake(0.05);
      }
      c.clip(0.12, 1500); c.focus([9, 1.4, -2], 0.1);
    } else {
      // 胖马。音乐早跑远了，只剩它俩
      // T1 改用背顶；T2 忽然顶动了，它坐着滑出去，正停在边上；TE 屁股一滑，栽下去
      const T1 = C5 + 0.32, T2 = C5 + 0.66, TE = C5 + 1.35, CC = TE + 0.50, x0 = A.pangma[0], XE = A.edge[0] - 0.46, n = max(0, t - TE), g = c.actor('pangma').look('braided'), w = wk(c), heave = at(t, T1 + 0.16, T2, 'io'), strain = win(t, C5 - 1, T1 - 0.05, 0.1), jig = strain * sin(t * 60) * 0.006;
      const fallP = (q) => { const f = max(0, q - 0.12); return V(XE + 2.7 * (q - 0.09 * (1 - exp(-q / 0.09))) + 1.0 * q * q, 0.10 * sin(min(1, q / 0.2) * PI) - 4.6 * f * f, 0.6 - 0.9 * q); }, sl = at(t, T2, T2 + 0.44, 'io'), gp = n > 0 ? fallP(n) : V(lerp(x0 + jig + 0.05 * heave, XE, sl), 0, 0.6);
      g.at(gp.x, gp.y, gp.z).face(90).pose('sit').mood('不情愿').alive({ blink: 0 }).gaze([60, 14, -60], win(t, -9, C5 + 0.18, 0.1, 0.14)).expr({ blink: blinks(t, C5 + 0.16, T2 + 0.52) });
      g.pose({ lean: [-4, 0, 0] }, win(t, T2 + 0.24, T2 + 0.66, 0.20, 0.24)); // 刹住，往前一栽，又坐回来
      const far = V(A.push[0] - 0.1, 1.15, A.push[2] + 0.35); g.gaze(far, at(t, C5 + 0.14, C5 + 0.34) * (1 - at(t, T2 + 0.02, T2 + 0.2))).gaze(V(XE + 0.6, -3, 0.9), 0.8 * win(t, T2 + 0.14, T2 + 0.50, 0.2, 0.22)).gaze(far, at(t, T2 + 0.40, T2 + 0.72)).mood('惊', at(t, TE - 0.05, TE + 0.06)).ears({ fwd: at(t, T2, T2 + 0.1) * 0.5 });
      if (n > 0 || t > TE - 0.06) { const z = max(0, t - TE + 0.06); g.flip([330 * z * z / (z + 0.24), 0, 0]).pose('ball', 0.55 * at(n, 0.25, 0.6)).u('uGlow', 0.5 + 1.6 * at(n, 0.05, 0.4)); }
      if (n > 0.04 && t < CC) { const s1 = min(n, 1.05), s0 = max(0.05, min(n, 1.0) - 0.75), pts = []; for (let i = 0; i <= 20; i++) pts.push(fallP(lerp(s1, s0, i / 20)).add(V(0, 0.55, -0.35))); c.fx('a3_wei', { pts, w: 0.46, k: at(n, 0.04, 0.2) * (1 - 0.85 * at(n, 0.70, 1.12)) }); }
      const back = at(t, T1 - 0.08, T1 + 0.20), fall = at(t, T2 + 0.05, T2 + 0.26, 'in'), up = at(t, TE - 0.42, TE - 0.10, 'io'), lunge = at(t, TE + 0.03, TE + 0.25, 'out'), wx = A.push[0] + 0.34 + jig;
      w.at(lerp(wx + 0.05 * heave + 0.22 * fall + 0.12 * up, A.edge[0] - (t < CC ? 0.80 : 0.62), lunge), 0, A.push[2]).mood('用力');
      w.face(lerp(90, 270, back)); const slip = strain * 1; w.pose('push').lean([10, -28, 0]).pose({ legL: { p: [0.08, 0.10 * max(0, sin(t * 22)) * slip, -0.2 - 0.25 * sin(t * 22) * slip], foot: [20, 6] }, legR: { p: [0.14, 0.10 * max(0, -sin(t * 22)) * slip, -0.6 + 0.25 * sin(t * 22) * slip], foot: [36, 16] } }, 1);
      w.pose({ hips: [0, -0.42, -0.16], lean: [-24, 0, 0], spine: [4, 0, 0], head: [10, 0, 0], armL: { p: [0.5, -0.5, -0.4], hand: 'palm' }, armR: { p: [0.5, -0.5, -0.4], hand: 'palm' }, legL: { p: [0.14, 0, 0.62], foot: [-8, 10] }, legR: { p: [0.14, 0, 0.42 + 0.2 * heave], foot: [-8, 10] } }, back);
      w.pose('fallen', fall * (1 - up)); if (fall > 0) w.mood('愣', fall);
      if (up > 0) { // 爬起来想看看它：它正在往下掉。扑过去，一把抓空，手还伸着；再趴到边上，探头，挠头
        const peer = at(t, TE + 0.42, TE + 0.66, 'io'), rp = g.point('rump').clone(), grab = win(t, TE + 0.01, TE + 0.46, 0.10, 0.16);
        w.face(lerp(270, 90, up)).pose('crawl', up).pose({ lean: [lerp(40, 74, lunge) + 6 * peer, 0, 0] }, up).mood('惊', at(t, TE, TE + 0.08) * (1 - peer)).gaze(n > 0 ? (t < CC ? gp.clone() : V(A.edge[0] + 2.0, lerp(-0.6, -2.6, at(t, CC, CC + 0.3)), 1.3)) : gp.clone().add(V(0, 0.8, 0)), up).expr({ }); if (t >= CC) w.gaze(V(A.edge[0] + 2.2, lerp(0.1, -0.75, at(t, CC, CC + 0.3)), 1.7), 1, { head: 0.35 }).head({ pitch: -20 }).alive({ blink: 0 }).expr({ brow: 0.75, browIn: 0.35, wide: 0.35 }, at(t, CC, CC + 0.16)); // 这半秒里一下都不眨：眨了就看不见他愣
        w.arm('L', { p: rp, space: 'world', pole: [1, -0.6, 0], fingers: [0, 0.1, 1], palm: [0, -0.9, 0.3], hand: n < 0.2 ? 'palm' : 'fist' }, grab);
        // 切到云沿外头，回头看他：身后是一排排空了的栏。眼睛先跟着往下，愣，手绕到后脑勺，肘朝外打开，抓两下，歪过头
        const sc = at(t, CC + 0.10, CC + 0.28), rub = sin((t - CC - 0.26) * 30) * at(t, CC + 0.24, CC + 0.32);
        w.arm('R', { p: [0.62, 0.62 + 0.10 * rub, -0.98], space: 'head', pole: [1, 0.25, 0.1], fingers: [-0.8, 0.5 + 0.12 * rub, -0.1], palm: [-0.3, -0.2, 1], hand: 'claw' }, sc).head({ roll: 13 * sc + 2.5 * rub * sc, yaw: -8 * sc }).mood('愣', at(t, CC + 0.04, CC + 0.14));
      }
      const pan = at(t, TE - 0.02, TE + 0.55, 'io'); cv(c, { p: [12.35, 1.2, 6.9], l: [lerp(12.75, 13.45, pan), lerp(0.98, 0.36, pan), 0], fov: lerp(22.5, 26.5, pan) }); c.clip(0.3, 1500); c.shadow([A.edge[0] - 2, 0.8, 0], 3); c.focus([A.edge[0] - 1.4, 0.8, 0.6], 0.25, 0.7);
      if (t >= CC) { const h = w.point('head').clone(), z = at(t, CC, 11.4, 'out'); cv(c, { p: [A.edge[0] + 1.45, 0.12, 1.75 - 0.08 * z], l: [h.x + 0.02, h.y + 0.02, h.z], fov: 26 }); c.clip(0.1, 1500); c.shadow([h.x, 0.7, h.z], 1.2); c.focus(w.point('eye'), 0.35); c.light(0, [A.edge[0] + 0.5, -0.4 - 2.2 * (n - 0.5), 0.9], 0x7fc0ff, 9 * exp(-(t - CC) * 3.2), 6); } // 它身上那点蓝光从底下照着他的脸，越落越远，暗下去
      const d = 90 + run * 26; c.fx('tianmaqun', { path: [[-60, 1.5, -20], [-20, 1.8, -13], [8, 2.2, -11], [24, 4.2, -17], [44, 10, -38], [70, 20, -78], [118, 34, -140], [190, 60, -230]], dist: d, wave: 1.2, n: 200, len: 60, spread: [4.6, 2.2], tail: 9, body: false, glow: 0.9 });
    }
    c.fx('motes', { pos: [x, 2, -1], area: [14, 5, 9], n: 120, int: 0.5 });
  },

  // 3-4　殿A 第二次。10.2 秒
  //  0–0.95     万匹彗星从左到右穿殿而过，帽子奏折全横着飞；仙官纹丝不动
  //  0.95–1.85  切太白：胡子吹成水平，抽在自己脸上；帽子一点一点歪过去。他目视前方
  //  1.85–3.3   殿A。最后几匹过完，轰然收净。真静。2.62 一只官靴从天上掉下来，“嗒”，立正，晃一晃，站直
  //  3.32–5.45  太白：帽子歪着，他假装没歪。“陛下，马全放了。” 说完，帽子又往下滑了一指
  //  5.45–7.1   珠帘还在晃，晃到一半，“朕让他放的。”
  //  7.1–9.6    靴子正中，御座在它后面。最后一顶官帽从天上飘下来，端端正正扣在靴子上。“升他，齐天大圣。”
  //  9.6–10.2   殿A。满殿仙官整整齐齐，向那只戴着帽子的靴子鞠躬；慢的还是那一位
  '3-4': (t, u, c) => {
    const a = c.line(0), b = c.line(1), d = c.line(2), C1 = 0.95, C2 = 1.86, C3 = a.at - 0.2, C4 = b.at - 0.42, C5 = b.end + 0.14, C6 = d.end + 0.06, DROP = 2.86, HAT = d.at - 0.13, BOOT = V(0, 0, 3.4), CD = 2.44; // CD：切到空荡荡的地面，等那只靴子
    const k = win(t, -9, 2.35, 0.5), g = max(k, 0), s = c.set('lingxiao', { wind: k, sway: max(0.5 * hit(t, 2.2, 0.8), 0.35 * k) }), A = s.anchors, part = t < C1 ? 0 : t < C2 ? 1 : t < C3 ? 2 : t < C4 ? 3 : t < C5 ? 4 : t < C6 ? 5 : 6, drop = part === 2 && t > CD, wide = part === 0 || (part === 2 && !drop) || part === 6;
    // 风一停，满天的帽子一起掉下来，好把安静让给那只靴子
    const mao = c.fx('maofei', { places: A.officials, t: t + 3.2 * at(t, 1.92, 2.5, 'in'), t0: 0.05, avoid: [0, 3.4, 1.35] }), bow = at(t, C6 + 0.08, C6 + 0.36), late = at(t, C6 + 0.46, C6 + 0.74); // 满殿都弯下去、停稳了，慢的那位这才弯；弯到底，静一拍
    guan(c, A, { wind: 1.25 * k * (0.8 + 0.2 * sin(t * 9)), off: mao.off }, null, part === 6 ? (i) => ({ clip: 'gong', phase: i === SLOW ? late : bow }) : null);
    // 马群：从左柱后冲进来，右柱后冲出去
    if (t < 2.8) { const run = part === 1 ? { path: [[-6.5, 1.2, 40], [-6.2, 1.5, 12], [-5.4, 1.9, -1], [-6.6, 2.6, -14], [-9, 4, -40]], dist: 60 + t * 40, wave: 1.0 } : { path: [[-70, 3.2, -4.5], [-20, 3.0, -2.6], [0, 3.6, -1.6], [20, 3.2, -2.8], [80, 3.8, -5]], dist: 62 + t * 40, wave: 1.3 };
      c.fx('tianmaqun', { ...run, n: 95, len: 70, spread: [2.4, 1.7], tail: 5, scale: 1.45, glow: 1.7, width: 0.8 }); c.fx('tianmaqun', { ...run, key: 'wei', n: 170, len: 70, spread: [3.0, 2.6], tail: 20, body: false, width: 0.38, glow: 1.5, wave: 4 }); if (part !== 1) c.fx('motes', { key: 'xing', pos: [0, 3.4, -1], area: [13, 3, 4], n: 420, colors: [0xbfe4ff, 0xffffff, 0x7fc0ff], int: 2.4 * k, k: 1 }); }
    if (k > 0) { c.light(0, [-4 + 6 * sin(t * 5), 4.2, 0], 0x8fd0ff, 42 * k, 26); c.light(1, [5 - 5 * sin(t * 4), 4.2, -1], 0x8fd0ff, 42 * k, 26); if (wide) c.shake(0.05 * k); c.look({ key: { int: 0.55 }, hemi: { int: 0.42 }, env: { k: 0.3 }, post: { exposure: 0.72, con: 1.2 } }, k); s.set({ glow: 1 - 0.45 * k }, c); }
    // 太白
    const tilt = -0.95 * at(t, C1 + 0.1, C2 + 0.2) - 0.35 * at(t, a.end + 0.03, a.end + 0.16, 'in') , T = taibai(c).at(A.taibai).face(TF).cradle(1).mood('装没看见').alive({ blink: 0, breathe: 0.5 }).hat(tilt), e = T.point('eye').clone();
    T.gaze(tbLook(T, A, -7, -3), 1, { head: 0.05, chest: 0 }).gaze(tbLook(T, A, -4, -17), win(t, a.end + 0.08, a.end + 0.34, 0.05), { head: 0, chest: 0 }).expr({ blink: blinks(t, 1.3, 1.62, a.at - 0.12, a.end + 0.36), squint: 0.5 * k }); c.say(T, '太白金星', 0.8, 0.3); if (k > 0) part === 1 ? c.wind(-0.3, 0.1, -1, 9 * k) : c.wind(1, 0.12, 0.1, 9 * k); // 近景里风也得从画面左吹到右
    if (k <= 0 && t > CD) c.wind(0, 0, 0, 0);
    const still = at(t, 2.2, 2.5) * (1 - at(t, 6.3, 8.2)), y = c.actor('yudi').at(A.throne).mood('端坐').alive({ blink: 0, drift: 0, breathe: 0.3 }); y.curtain({ sway: 0.1 + 2.4 * max(0.5 * k, still), gust: 1.5 * k + 0.55 * still, calm: at(t, 7.2, 9) }).bead(); c.say(y, '玉帝');
    // 靴子，和最后那顶帽子
    if (t > DROP - 0.42) { const x = clamp((t - DROP + 0.42) / 0.42), after = t - DROP, hop = after > 0 && after < 0.2 ? 0.16 * sin((after / 0.2) * PI) : 0, w2 = after > 0 ? 0.30 * exp(-after * 5) * sin(after * 19) : 0, hs = t > HAT ? hit(t, HAT, 9) : 0; c.fx('a3_xue', { p: V(BOOT.x, 7.5 * (1 - x * x) + hop, BOOT.z), ry: 0.75 + (1 - x) * 2, rz: (1 - x) * 5 + w2, rx: (1 - x) * 3, sq: 0.12 * hs + 0.1 * hit(t, DROP, 14) }); }
    if (t > C5 - 0.4) { const x = clamp((t - (C5 - 0.35)) / (HAT - C5 + 0.35)), n = t - HAT, y1 = 0.30, P = V(BOOT.x + 0.38 * sin((1 - x) * 7) * (1 - x), lerp(1.95, y1, x) , BOOT.z - 0.028); c.fx('guanmao', { pos: P, scale: 0.62, rot: [0, 40 * (1 - x) * sin((1 - x) * 5), 26 * cos((1 - x) * 7) * (1 - x) * (x < 1 ? 1 : 0)], flap: n > 0 ? 24 * exp(-n * 4) * cos(n * 20) : 12 * sin(t * 8) }); }
    if (part === 1) { cv(c, mixCam(TB, TB2, at(t, C1, C2, 'lin'))); c.clip(0.2, 400); c.focus(e, 0.35); c.shadow([-2.5, 1.2, -1.6], 2.6); c.shake(0.012 * k); c.light(2, [-0.6, 1.9, -2.6], 0xbfe0ff, 3.5, 5); }
    else if (part === 3) { cv(c, mixCam(TB2, { ...TB2, fov: 10.8 }, at(t, C3, C4, 'lin'))); c.clip(0.2, 400); c.focus(e, 0.5); c.shadow([-2.5, 1.2, -1.6], 2.6); c.light(2, [-0.6, 2.3, -2.6], 0xfff0d8, 2.2, 6); c.post({ exposure: 0.92 }); }
    else if (part === 4) { cv(c, mixCam(ZL, ZL2, 0.5 + 0.4 * at(t, C4, C5, 'lin'))); c.clip(0.2, 400); c.focus(A.nose, 0.4); c.shadow([0, 3, -8], 2.2); }
    else if (part === 5 || drop) { cv(c, { p: [0, 0.5, 8.2], l: [0, 1.12, -8], fov: 20 }); c.clip(0.2, 400); c.focus(BOOT.clone().add(V(0, 0.3, 0)), 0.25); c.shadow([0, 1, 1], 5); c.mirror(0, 1); }
    else dianA(c, s);
  },

  // 3-5　花果山，流星夜。6 秒
  //  0–1.5      小猴的脸。冰蓝的光从左上掠过去，一颗亮一次；眼珠里一条条细亮线划过；嘴慢慢张开。他以为是大王寄回来的     他的眼睛
  //  1.6        “大王！” 朝天上喊，跳了起来
  //  2.17       切到他背后，满天流星；他挥着两只手，边跳边喊。群猴有跳的、有伸手去接的、有搂着脖子一起看的
  //  3.1–4.15   一颗又圆又慢的，歪歪扭扭往右下掉
  //  4.15、4.62 “咚”，弹一下，再“咚”，砸进不远处一堆桃花里，花瓣扬起来。群猴全定住                                光团
  //  4.7–5.24   光从背后托着：花堆里站着大王的背影，冠、两翼、两根翎子、两肩，一丝不差。镜头已经到了跟前。小猴举着手又蹦一下    那个背影
  //  5.16       影子一甩头；5.25 整个人散成漫天花瓣，坐在那儿的是匹小胖马，耳朵支起来，和小猴大眼瞪小眼；镜头再轻推一把        马脸
  //  5.56       打了个喷嚏，花瓣喷出去。小猴举着的手一点点放下来，歪过头，留半拍
  '3-5': (t, u, c) => {
    const L = c.line(0), C1 = L.end + 0.1, D1 = 4.15, D2 = 4.62, near = t < C1, EAR = 5.16, SN = 5.56;
    // 流星的节奏：一颗颗从左上掠过去，每颗亮一下；峰值比环境高两档
    const BEAT = 0.46, beat = (q) => { const f = q / BEAT + 0.35, i = Math.floor(f), x = f - i, g = 0.55 + 0.45 * hash(i * 7.3 + 2); return { x, k: 0.26 + 0.74 * g * Math.pow(sin(PI * clamp(x * 1.05)), 1.6) }; }, mt = beat(t), fl = mt.k * at(t, -0.1, 0.4);
    const s = c.set('huaguo', { mode: 'night', petals: 0, rain: 0 });
    c.key({ dir: near ? [-0.80, 0.62, 0.30] : [-0.72, 0.62, 0.34], col: 0x9cc8ff, int: near ? 2.0 + 0.9 * fl : 2.7 + 2.2 * fl }); c.fill({ int: near ? 0.05 : 0.25 }); c.hemi({ sky: near ? 0x6f9cf0 : 0x86b0f4, gnd: near ? 0x0c1638 : 0x1c2a4c, int: near ? 0.8 : 0.95 }); c.rim({ col: 0xb4d6ff, int: near ? 0.7 + 1.2 * fl : 1.4 + 1.4 * fl }); c.fog({ col: 0x142a50, dens: 0.0075 });
    const Z = 1.9, X = 0.55, G = s.height(X, Z), PS = V(2.0, 0, -2.0), low = at(t, EAR + 0.14, EAR + 0.60, 'io'), stop = at(t, D1 + 0.02, D1 + 0.30); PS.y = s.height(PS.x, PS.z);
    const jump = near ? at(t, L.at - 0.04, L.at + 0.12, 'out') * (1 - at(t, L.at + 0.12, L.at + 0.32, 'in')) : max(0, sin((t - C1) * 8.6)) * (1 - at(t, D1 - 0.35, D1)) + 0.75 * sin(PI * clamp((t - 4.80) / 0.28)), up = at(t, 0.85, 1.35);
    const x = kid(c).at(X, G + 0.16 * jump, Z).face(near ? [-6, 0, 12] : [-4, 0, -9]).pose('houSit').pose('houStand', up).pose('houLookup', up * 0.8 * (1 - at(t, D1, D2))).mood('好奇').mood('盼', at(t, 0.3, 0.9)).alive({ blink: 0 });
    if (!near) x.face(lerp(204, 164, at(t, D1, D2 + 0.1, 'io')));
    c.fx('motes', { pos: [0, 1.4, 1], area: [7, 3, 6], n: 90, int: 0.35 });
    x.gaze(near ? [-7, 16, 14] : [6, 22, -40], at(t, 0.05, 0.35)).expr({ open: 0.34 * at(t, 0.5, 1.35), wide: 0.5 * at(t, 0.3, 0.9), smile: 0.5 * at(t, 1.0, 1.5), blink: blinks(t, 0.78) }).u('uStreak', near ? 2.6 * at(t, 0, 0.3) : 0).u('uSpark', 0.35);
    // 又圆又慢的那一颗：远处一砸，弹起来，正落进跟前那堆花里
    const PZ = -10, m = clamp((t - 3.1) / (D1 - 3.1)), h = clamp((t - D1) / (D2 - D1)), R1 = V(5.2, s.height(5.2, PZ) + 0.6, PZ), R2 = V(PS.x, PS.y + 0.75, PS.z), pp = t < D1 ? V(lerp(-6, R1.x, m) + 0.5 * sin(m * 13), lerp(12, R1.y, m * m), PZ) : V(lerp(R1.x, R2.x, h), lerp(R1.y, R2.y, h) + 8.4 * h * (1 - h), lerp(R1.z, R2.z, h));
    if (!near) {
      const wv = sin(t * 13) * (1 - stop), hold = 1 - low; for (const q of ['L', 'R']) x.arm(q, { p: [0.42 + 0.16 * wv * (q === 'L' ? 1 : -1), 0.86 - 0.10 * stop, 0.1 + 0.12 * stop], pole: [1, 0, 0], fingers: [0.3 * wv, 1, 0.1], palm: [0, 0, 1], hand: 'palm' }, hold);
      x.gaze(pp, at(t, 3.2, 3.5) * (1 - at(t, D2, D2 + 0.2))).gaze(V(PS.x, PS.y + 0.9, PS.z), at(t, D2, D2 + 0.2)).head({ roll: 30 * at(t, SN + 0.08, SN + 0.36, 'io') });
    }
    c.say(x, '小猴', 1);
    // 群猴：各玩各的；光一落地，全定住，扭头看那堆花
    const P = [[-3.6, -1.6, 'jie', 150], [-2.7, -0.4, 'jump', 170], [-1.6, -2.4, 'wave', 200], [3.05, 0.95, 'louL', 188], [3.62, 0.98, 'louR', 176], [4.35, -0.5, 'jie', 215], [5.0, -1.7, 'jump', 190], [4.1, -3.2, 'cheer', 180], [-0.35, -4.2, 'jie', 170], [0.5, -5.6, 'jump', 190], [-3.3, -4.6, 'louL', 180], [-2.7, -4.6, 'louR', 180], [3.3, -5.8, 'cheer', 200], [-1.15, 0.7, 'jump', 160], [-4.6, 0.3, 'cheer', 140]];
    const push = at(t, EAR + 0.02, SN + 0.02, 'io'), calm = (i) => at(t, D1 + 0.03 + 0.02 * (i % 5), D1 + 0.24 + 0.02 * (i % 5)); // 一起愣住
    c.fx('houqun', { list: P.map(([a, b, clip, yaw], i) => { const q = calm(i), to = Math.atan2(PS.x - a, PS.z - b) * D, dy = ((to - yaw + 540) % 360) - 180, lou = clip.startsWith('lou'); const aside = i === 3 || i === 4 ? 0.4 * push : 0; return { pos: [a + aside, s.height(a, b), b], yaw: yaw + dy * q * (lou ? 0.25 : 0.85), clip, phase: hash(i * 3.1), rate: 0.9 + 0.3 * hash(i + 4), clip2: lou ? undefined : 'peek', phase2: 1, mix: lou ? 0 : q }; }).filter((_, i) => push < 1 || (i !== 3 && i !== 4)) }); // 右前搂脖子那两只：镜头往马脸上推时顺势让到画外，免得画边留半只手，也省得白画
    // 花瓣：落地扬一次；影子一甩头，整个人连同两根翎子当场散成花瓣（三拨：身子、左翎、右翎）；喷嚏再喷一次
    const POP = EAR + 0.09, KY = -0.56, KS = 1.18, ling = (w, up) => (i) => { const q = hash(i * 5.7); return [0.06 + w * Math.pow(q, 1.3), 1.08 + up * sin(q * 2.5), -0.1]; }; // ling：两根翎子炸开前正弯着的那两道弧
    // body：影子叉着腰的轮廓（头和冠、两肩到腰、两条胳膊）。摆在马身前头 0.6 米、照着机位缩回去，画面上正好叠在影子原来的位置：摆在原地就全埋在马肚子里，看着是人一格换成马
    const body = (i) => { const r = hash(i * 5.7), a = hash(i * 3.3) * 2 - 1, b = hash(i * 9.1), sd = i % 2 ? 1 : -1; let x, y; if (r < 0.26) { const d = Math.sqrt(b); x = 0.23 * d * cos(a * PI); y = 0.82 + 0.25 * d * sin(a * PI); } else if (r < 0.70) { x = a * lerp(0.23, 0.33, b); y = 0.60 * b; } else { const q = b * 2, u = q % 1; x = sd * (q < 1 ? lerp(0.30, 0.58, u) : lerp(0.58, 0.26, u)) + 0.07 * a; y = (q < 1 ? lerp(0.54, 0.26, u) : lerp(0.26, 0.10, u)) + 0.05 * sin(i); } return [x * 0.91 - 0.06, y * 0.91 + 0.23, 0.62 + 0.12 * (hash(i * 7.9) - 0.5)]; }, SHEN = [POP, [0, 0.25, 0.3], 1.7, [0, 0, 0], 0.8, body, 2.0, 7];
    const burst = [[D2, [0, 0.9, 0], 2.6, [0, 0.2, 0], 1], [SN + 0.03, [-1.2, -0.1, 2.4], 2.6, [-0.24, 0.80, 0.62], 0.55], SHEN, [POP, [0.3, 0.2, 0.2], 0.8, [0, 0, 0], 0.25, ling(1.18, 0.66), 1.4], [POP, [-0.3, 0.2, 0.2], 0.8, [0, 0, 0], 0.25, ling(1.48, 0.76), 1.4], [...SHEN, 0.30], [...SHEN, 0.30]]; // 身子占三拨才够密；后两拨只管拼成人形那几格，喷嚏之前缩没，不挡马脸
    if (!near) c.fx('a3_huadui', { at: PS, h: (a, b) => s.height(a, b), t, bursts: burst, top: lerp(0.34, 0.26, at(t, POP, POP + 0.16)) - 0.06 * hit(t, D2, 6) * (t > D2 ? 1 : 0) });
    const open = at(t, 4.66, 4.84, 'io'), wake = at(t, POP - 0.03, POP + 0.10);
    if (t >= D2 - 0.4 && t < POP) { // 影子就是大王本人的背影（冠、两翼、一对翎子、两肩，和 5-1 是同一个人），齐腰埋在花堆里：观众和小猴看见的是同一个人，才会一起上当
      const k = wk(c, '3-4'), sq = t > D2 ? hit(t, D2, 7) : 0, tw = win(t, EAR, POP + 0.1, 0.03, 0.05) * sin((t - EAR) * 50); k.root.visible = t >= D2; // 早半拍取来，翎子先垂稳
      k.at(PS.x, PS.y + KY - 0.10 * sq, PS.z).scale(KS).face(186).floor(null).pose('proud').alive({ blink: 0, breathe: 0.6, drift: 0.3 }).head({ yaw: 10 + 26 * tw, roll: 5 * tw, pitch: -4 + 8 * sq }).tail({ lift: -60, curl: 10 }).hide('tail', 'f_tail', 'foot', 'lv', 'ku', 'hupi', 'hupiF', 'f_head').tint(0x02050e, 1).u('uRim', 0.10);
    }
    if (t >= POP - 0.4) { // 一甩头，花瓣炸开，坐在那儿的是一匹小胖马：正对着小猴，一脸莫名其妙，打了个喷嚏
      const g = c.actor('pangma').look('braided'), pop = at(t, POP + 0.02, POP + 0.18, 'back'), inh = at(t, SN - 0.18, SN - 0.02, 'io') * (1 - at(t, SN - 0.02, SN + 0.04)), sn = at(t, SN - 0.02, SN + 0.05, 'out') * (1 - at(t, SN + 0.16, SN + 0.42, 'io')), dk = 1 - wake, tw = win(t, POP, POP + 0.22, 0.03, 0.12) * sin((t - POP) * 44); g.root.visible = t >= POP;
      g.at(PS.x, PS.y + 0.16 - 0.03 * sn, PS.z).face(-24).pose('sit').mood('困惑').alive({ blink: 0 }).ears({ fwd: lerp(-0.6, 0.45, pop) - 0.9 * sn, droop: lerp(0.8, 0.05, pop) }).pose({ earL: [0, 0, 18 * tw], earR: [0, 0, -18 * tw] }).gaze(V(X, G + 0.6, Z), 1).head({ roll: 10 * tw - 5 * at(t, SN + 0.2, SN + 0.42), pitch: -20 * inh + 26 * sn }).expr({ blink: max(inh, sn), open: 0.7 * inh }).pulse(0, 0, 0, 14, wake).u('uGlow', 0.60 * wake + 0.25 * hit(t, SN, 6) * (t > SN ? 1 : 0));
      if (sn > 0) g.pose({ neck: [16 * sn, 0, 0] }); g.tint(0x02050e, dk).u('uRim', lerp(0.5, 0.12, dk)); if (wake > 0) g.lamp(c, 2, 0.7 * wake);
    }
    if (t > 3.1) c.fx('huaguo_dian', { p: t < D2 ? pp.clone().add(V(0, 0, t < D1 ? -1.0 : 0.6)) : V(PS.x, PS.y + 0.95, PS.z + lerp(0.8, -1.3, at(t, 4.63, 4.67))), r: t < D2 ? lerp(1.2, 0.8, h) : lerp(0.9, 1.75, open), k: t < D2 ? 1.0 : lerp(1.6, 0.80, open) * (1 - 0.5 * wake), col: [0.45, 0.75, 1] });
    // 流星雨就是那一万匹马：从左上往右下，和 3-3、3-4 一个方向
    c.fx('tianmaqun', { path: [[-300, 210, -260], [0, 120, -300], [300, 10, -330]], dist: 330 + t * 90, n: t < D2 ? 1100 : 240 /* 镜头已经收到花堆跟前，天只剩一角；正好在落地那一闪里换 */, len: 640, spread: [190, 100], tail: 52, width: 3.4, body: false, glow: 2.8 * at(t, -0.5, 0.5) });
    if (t > D1) c.light(0, t < D2 ? [pp.x, pp.y + 0.6, pp.z + 0.8] : [PS.x, PS.y + 1.7, PS.z - 0.7], 0x7fb8ff, t < D2 ? 30 * hit(t, D1, 5) + 16 * h : 34 * hit(t, D2, 4) + 13 * (1 - 0.35 * wake), 14);
    c.shake(0.04 * hit(t, D1, 5) + 0.05 * hit(t, D2, 6));
    if (near) { // 近景：那盏冰蓝的光跟着每一颗流星，从左上掠到右边
      const e = V(X, G + lerp(0.5, 0.72, up), Z); c.light(1, [X + lerp(-1.9, 0.2, mt.x), e.y + 1.05 - 0.35 * mt.x, Z + 0.55], 0xa6d4ff, 23 * fl, 7);
      cv(c, { p: [X - 0.45, G + 0.42, Z + 1.35], l: [e.x, e.y + 0.02, e.z], fov: 26 }); c.clip(0.06, 1500); c.focus(x.point('eye'), 0.35); c.shadow([X, G + 0.5, Z], 0.8);
    } else { const q = at(t, C1 - 0.4, 5.4, 'io'), z = at(t, D1 - 0.25, D2 + 0.12, 'io'), y = at(t, EAR + 0.02, SN + 0.02, 'io'); cv(c, mixCam({ p: [1.5, s.height(1.5, 4.0) + lerp(0.36, 0.62, q), lerp(3.7, 4.2, q)], l: [1.3, lerp(1.55, 2.6, q), -4], fov: 50 }, mixCam({ p: [1.35, s.height(1.35, 4.6) + 0.98, 4.6], l: [1.62, PS.y + 0.80, -2.0], fov: 25 }, { p: [0.95, s.height(1.35, 4.6) + 0.84, 4.35], l: [1.70, PS.y + 0.66, -2.0], fov: 18.8 }, y), z)); c.clip(0.06, 1500); c.shadow([1.0, 0.6, 0.0], lerp(5, 3.6, z)); c.focus(t < D1 - 0.25 ? x.point('eye') : V(PS.x, PS.y + 0.8, PS.z), 0.1); }
    c.post({ exposure: near ? 1.45 : 1.5, mblur: near ? 0.5 : 0.25 });
  },
};
