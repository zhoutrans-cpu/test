// 海底：沙、焦散、珊瑚、海草、光柱；以及五行山。
import { THREE, V, clamp, lerp, smooth, rng, hash, noise3, fbm3, ridge3, TAU, geoOf, merge, M4, bakeAO, bakeCurv, setBake, rockMat, instanced, sstep } from './core.js';
import { CAUSTIC } from './core.js';
import { mat, fx, mesh } from '../../../engine/mat.js';
import { limb, growLimb, foliageMat } from './plants.js';
import { scatter, placed } from './scatter.js';
import { rockGeo } from './land.js';
import { column, peakGeo } from './rock.js';
import { KEY } from './water.js';

const SAND = `vec3 q=wp; float w=fbm2(q.xz*.22); float rp=sin((q.x*.8+q.z*2.4)*2.2+w*13.+vnoise2(q.xz*1.3)*2.2)*.5+.5; float l=lodw(2.2), g=vnoise2(q.xz*46.); s.col*=(.72+.5*w)*(.86+.2*rp*l)*(.9+.2*g*lodw(46.)); s.h=rp*rp*.05*l*(1.-smoothstep(.12,.4,1.-n.y))+g*.004*lodw(46.); s.ao=.75+.25*rp; s.emit+=uKeyCol*s.col*caustic(wp,uTime)*uCau*smoothstep(-.1,.5,n.y);`;
const CORAL = `float nz=vnoise(p*uCo.x), dots=worley(p*uCo.x*2.2).x; s.col=mix(uC1,uC2,clamp(bk.w+ (nz-.5)*.4,0.,1.))*(.65+.6*dots); s.h=(1.-dots)*.02*lod(uCo.x*2.2); s.emit+=uKeyCol*s.col*caustic(wp,uTime)*uCau*(.35+.65*clamp(n.y,0.,1.)); s.sss*=bk.w;`;
export const coralMat = ({ c1 = 0x8a2030, c2 = 0xf08a6a, freq = 9, caustic = 0.5, sss = 0x803020 } = {}) => { const k = [c1, c2, freq, caustic, sss].join(); return ((coralMat.c ??= {})[k] ??= mat({ color: 0xffffff, roughness: 0.6, bake: true, sss, decl: CAUSTIC + 'uniform vec3 uC1,uC2; uniform vec2 uCo; uniform float uCau;', surf: CORAL, uniforms: { uC1: { value: new THREE.Color(c1) }, uC2: { value: new THREE.Color(c2) }, uCo: { value: new THREE.Vector2(freq, 0) }, uCau: { value: caustic } } })); };

/** 枝状珊瑚，高约 1。fan 0 丛生..1 扇面 */
export function coralGeo({ seed = 1, fan = 0, levels = 4, thick = 0.05 } = {}) {
  const r = rng(seed * 41 + 3), L = []; const go = (p, d, len, w, lv) => { const pts = growLimb(r, { p, d, len, n: 3, wander: 0.35, lift: 0.25 }); if (fan) pts.forEach((q) => { q.z *= 1 - fan * 0.8; }); const g = limb(pts, (u) => w * (1 - 0.25 * u), { rad: lv > 2 ? 5 : lv > 0 ? 4 : 3, per: 1, gnarl: 0.1, seed: lv + seed }); setBake(g, 3, (x, y) => clamp(y)); L.push(g); if (lv <= 0) return; const k = lv > 2 ? 3 : 2; for (let i = 0; i < k; i++) { const a = r() * TAU; go(pts[pts.length - 1 - (i === 2 ? 1 : 0)], d.clone().add(V(Math.cos(a), 0.15 + r() * 0.3, Math.sin(a) * (1 - fan * 0.9)).multiplyScalar(0.85)), len * 0.72, w * 0.72, lv - 1); } };
  const n = fan ? 2 : 4; for (let i = 0; i < n; i++) { const a = i / n * TAU + r(); go(V(0, -0.05, 0), V(Math.cos(a) * 0.6, 1, Math.sin(a) * 0.6 * (1 - fan)), 0.3, thick, levels - 1); } const g = merge(L); bakeAO(g, { res: 26, k: 0.8 }); return g;
}
/** 脑珊瑚/桌珊瑚用的团块 */
export function brainGeo(seed = 1) { const g = rockGeo({ seed, detail: 12, planes: 0, rough: 0.05, strata: 0, flat: 0.75 }), P = g.attributes.position, N = g.attributes.normal; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = Math.abs(noise3(x * 5 + seed, y * 5, z * 5) - 0.5) * 0.35; P.setXYZ(i, x * (0.9 + k), y * (0.9 + k), z * (0.9 + k)); } g.computeVertexNormals(); return setBake(g, 3, (x, y) => clamp(0.3 + y * 0.6)); }
/** 海带：高约 1 的丛 */
export function kelpGeo({ n = 5, seed = 1, seg = 12, wide = 0.03 } = {}) { const r = rng(seed * 3 + 11), P = [], N = [], T = [], B = [], I = []; for (let q = 0; q < n; q++) { const a = r() * TAU, ox = (r() - 0.5) * 0.18, oz = (r() - 0.5) * 0.18, h = 0.6 + r() * 0.45, d = V(Math.cos(a), 0, Math.sin(a)), s = V(-d.z, 0, d.x); for (let j = 0; j <= seg; j++) { const v = j / seg, w = wide * Math.sin(Math.PI * (0.12 + 0.86 * v)) * (1 + 0.25 * Math.sin(v * 30 + q)), tw = v * 2.4 + q, sd = s.clone().multiplyScalar(Math.cos(tw)).addScaledVector(d, Math.sin(tw)), c = V(ox, v * h, oz).addScaledVector(d, 0.1 * Math.sin(v * 5 + q) * v), nn = V(-sd.z, 0.25, sd.x).normalize(), k = P.length / 3; for (const e of [-1, 1]) { P.push(c.x + sd.x * w * e, c.y, c.z + sd.z * w * e); N.push(nn.x, nn.y, nn.z); T.push(e * 0.5 + 0.5, v); B.push(0.4 + 0.6 * v, 0, v * v, v); } if (j) I.push(k - 2, k - 1, k, k - 1, k + 1, k); } } return geoOf(P, I, { uv: T, bake: B, nor: N }); }
/** 光柱：从上方斜射下来的几道体积光（加色）。dir 指向光源；box [宽,深]，h 高 */
export function shafts({ n = 9, box = [24, 14], h = 16, w = [0.9, 3.4], dir = [0.25, 1, -0.2], col = 0x9fe8ff, k = 0.35, seed = 1, y = 0 } = {}) {
  const r = rng(seed * 61 + 1), P = [], T = [], B = [], I = [], d = V(...dir).normalize(); for (let i = 0; i < n; i++) { const c = V((r() - 0.5) * box[0], y, (r() - 0.5) * box[1]), ww = lerp(w[0], w[1], r()), id = r(); for (const e of [0, 1]) for (const s of [-1, 1]) { const q = c.clone().addScaledVector(d, e * h / d.y); P.push(q.x + s * ww * (0.8 - 0.35 * e), q.y, q.z); T.push(s * 0.5 + 0.5, e); B.push(1, 0, 0, id); } const o = i * 4; I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
  const m = fx({ side: THREE.DoubleSide, bake: true, uniforms: { uC: { value: new THREE.Color(col) }, uS: { value: k } }, decl: 'uniform vec3 uC; uniform float uS;', fs: 'float x=abs(vUv.x-.5)*2.; float st=vnoise2(vec2(vUv.x*5.+vBake.w*30.,uTime*.35+vBake.w*9.)); a=pow(1.-x,1.6)*smoothstep(0.,.45,vUv.y)*(.35+.9*st)*(1.-smoothstep(.85,1.,vUv.y))*smoothstep(1.,4.,distance(cameraPosition,vWPos)); col=uC*uS*(.6+.4*sin(uTime*.5+vBake.w*40.));' }); const root = mesh(geoOf(P, I, { uv: T, bake: B }), m, { cast: false, receive: false, cull: false, order: 6 }); return { root, set(o) { if (o.k !== undefined) m.uniforms.uS.value = o.k; } };
}
/**
 * 海底一片：沙地起伏 + 礁石 + 珊瑚 + 海草 + 光柱 + 焦散。r 半径，clear 中央留空半径（站人），coral/kelp 数量倍率，caustic 焦散强度
 * 返回 { root, height }
 */
export function seabed({ r = 26, seed = 1, clear = 5, coral = 1, kelp = 1, caustic = 0.9, relief = 1.6, sand = 0xa8936a, shaftK = 0.3, light = [0.25, 1, -0.2] } = {}) {
  const root = new THREE.Group(), height = (x, z) => { const d = Math.hypot(x, z); return (fbm3(x * 0.09 + seed, 1, z * 0.09, 4) - 0.5) * 2 * relief * (0.35 + 0.65 * smooth((d - clear) / 8)) + smooth((d - r * 0.55) / (r * 0.45)) * relief * 1.6 * noise3(x * 0.1, seed, z * 0.1); };
  const P = [], I = [], seg = 110, W = seg + 1; for (let j = 0; j <= seg; j++) for (let i = 0; i <= seg; i++) { const x = (i / seg - 0.5) * r * 2.4, z = (j / seg - 0.5) * r * 2.4; P.push(x, height(x, z), z); } for (let j = 0; j < seg; j++) for (let i = 0; i < seg; i++) { const a = j * W + i; I.push(a, a + W, a + 1, a + 1, a + W, a + W + 1); }
  root.add(mesh(geoOf(P, I), mat({ color: sand, roughness: 0.95, decl: CAUSTIC + 'uniform float uCau;', surf: SAND, uniforms: { uCau: { value: caustic } } }), { cast: false }));
  const A = { c: [0, 0], r, r0: clear }, at = (n, o) => scatter({ height, area: A, n: Math.round(n), clump: 0.7, clumpSize: 6, seed, ...o });
  const rk = at(26, { minDist: 2.4, seed: seed + 1 }); for (let s = 0; s < 3; s++) root.add(instanced(rockGeo({ seed: seed + s, detail: 14, flat: 0.8, planes: 20, rough: 0.2 }), rockMat({ scale: 2.6, inst: true, hue: 0, pig: 0.8, moss: 0.8, gold: 0.1, lv: 0x2f6a5a, qing: 0x1f4a6a, caustic: caustic * 0.7 }), placed(rk.filter((_, i) => i % 3 === s), { scale: [0.6, 2.4], sink: 0.1, tilt: 0.5, seed: s })));
  const pal = [{ c1: 0x7a1420, c2: 0xf0705a }, { c1: 0x7a4a14, c2: 0xf2c07a }, { c1: 0x5a2060, c2: 0xe08ac0, sss: 0x602050 }, { c1: 0x0f5a5a, c2: 0x7ad8c0, sss: 0x206050 }];
  for (let s = 0; s < 4; s++) { const p = rk.flatMap((q, i) => (i % 4 !== s && i % 3 !== s ? [] : Array.from({ length: Math.round(6 * coral) }, (_, j) => { const a = j * 2.4 + i, d = 0.5 + 1.1 * hash(i * 7 + j) * (0.6 + 1.6 * q.k), x = q.p.x + Math.cos(a) * d, z = q.p.z + Math.sin(a) * d; return { p: V(x, height(x, z), z), n: V(0, 1, 0), k: hash(i + j * 3.3) }; }))).concat(at(20 * coral, { seed: seed + 10 + s, minDist: 0.6, clump: 0.9, clumpSize: 5 })); for (const far of [0, 1]) { const q = p.filter((o) => (Math.hypot(o.p.x, o.p.z) > clear + 6 ? 1 : 0) === far); if (q.length) root.add(instanced(coralGeo({ seed: seed + s, fan: s % 2, levels: far ? 3 : 4 }), coralMat({ ...pal[s], caustic: caustic * 0.6 }), placed(q, { scale: [0.7, 2.3], sink: 0.02, tilt: 0.3, seed: s }), { cast: !far })); } }
  const bp = at(22 * coral, { seed: seed + 30 }); root.add(instanced(brainGeo(seed), coralMat({ c1: 0x5a3a20, c2: 0xd8a860, freq: 14, caustic: caustic * 0.6, sss: 0x302010 }), placed(bp, { scale: [0.25, 0.9], sink: -0.2, seed: 5 })));
  const kp = at(170 * kelp, { seed: seed + 40, clump: 0.95, clumpSize: 9 }); if (kp.length) root.add(instanced(kelpGeo({ seed }), foliageMat({ a: 0x16301a, b: 0x4a6a24, c: 0x8a8a34, sss: 0x5a6a18, sway: 0.5, freq: 0.9, rough: 0.45 }), placed(kp, { scale: [1.5, 7], sink: 0.02, tilt: 0.12, seed: 7 }), { ids: kp.map((p) => p.k) }));
  const sh = shafts({ box: [r * 1.4, r], h: 18, dir: light, k: shaftK, seed }); root.add(sh.root); return { root, height, shafts: sh };
}

/**
 * 五行山：五座连在一起、形如手指的山峰。H 中指高（米），curl 指尖向 +z 弯的程度，cold 霜冷程度 0..1。掌心朝 +z。
 * 返回 { root, anchors:{ under 掌根压人处, tips:[5], palm } }
 */
export function fivePeaks({ H = 240, seed = 1, curl = 0.16, cold = 0.75, detail = 2, scale, look = {} } = {}) {
  const r = rng(seed * 7 + 1), L = [], tips = [], X = [-0.42, -0.2, 0.0, 0.195, 0.37], K = [0.6, 0.9, 1, 0.92, 0.73], W = [0.12, 0.11, 0.115, 0.108, 0.092], q0 = H * 0.02;
  for (let i = 0; i < 5; i++) { const h = H * K[i], R = H * W[i], g = fingerGeo({ h, R, seed: seed * 11 + i, detail, tone: 0.55 + (r() - 0.5) * 0.4 }), P = g.attributes.position, sp = [-1.1, -0.2, 0, 0.18, 0.42][i]; for (let k = 0; k < P.count; k++) { const y = P.getY(k), v = y / H; P.setX(k, P.getX(k) + sp * v * v * H * 0.45); P.setZ(k, P.getZ(k) + curl * H * v ** 2.2 - (i === 0 ? -0.06 * H : 0)); } g.computeVertexNormals(); const x = X[i] * H * 0.92, z = -Math.abs(X[i]) * H * 0.05; L.push({ geo: g, m: M4([x, -q0, z]) }); tips.push(V(x + sp * K[i] ** 2 * H * 0.45, h, z + curl * H * K[i] ** 2.2)); }
  // 掌根：低矮的乱石坡把五指连成一座山
  for (let i = 0; i < 46; i++) { const u = r(), a = r(), x = lerp(-0.74, 0.66, u) * H, z = lerp(-0.2, 0.34, a) * H, h = H * (0.44 - a * 0.36) * (0.6 + r() * 0.55) * (1 - Math.abs(u - 0.5) * 0.7), g = column({ H: h, R: H * (0.06 + r() * 0.06), seed: seed * 5 + i + 60, cols: 22, rows: 24, foot: 0.7, taper: 0.45, top: 1.1, joint: 0.4, tone: r() }); setBake(g, 2, (x2, y) => clamp(y / H * 1.6)); L.push({ geo: g, m: M4([x, -q0, z]) }); }
  const g = merge(L); bakeCurv(g, 1.8, 1); bakeAO(g, { res: 64 }); const root = mesh(g, rockMat({ scale: scale ?? 26 / H, hue: 0.25, pig: 0.72, snow: cold, moss: 0, gold: 0.25, qing: 0x27506e, lv: 0x35645a, zhe: 0x54423a, ...look }));
  return { root, geo: g, anchors: { under: V(0, 0, H * 0.36), tips, palm: V(0, H * 0.3, H * 0.08) } };
}
function fingerGeo({ h, R, seed, detail, tone }) {
  const r = rng(seed * 3 + 1), L = [], dt = detail >= 3 ? 1 : 0.65, joint = r() * TAU; L.push(column({ H: h, R, seed, joint, square: 0.35, top: 1, taper: 0.74, chop: 0, flute: 0.07, block: 0.07, foot: 0.05, cols: Math.round(64 * dt), rows: Math.round(110 * dt), tone, layers: 14, knuckles: [0.36, 0.68] }));
  for (let i = 0; i < 12; i++) { const a = i * 2.4 + r(), u = i / 12, hh = h * lerp(0.8, 0.25, u) * (0.85 + r() * 0.2), rr = R * lerp(0.4, 0.3, u), d = R * lerp(0.62, 0.95, u); L.push({ geo: column({ H: hh, R: rr, seed: seed * 9 + i, joint, top: 1, taper: 0.55, chop: 0.4, cols: Math.round(26 * dt), rows: Math.round(56 * dt), tone: clamp(tone + (r() - 0.5) * 0.6), layers: 9 }), m: M4([Math.cos(a) * d, 0, Math.sin(a) * d]) }); }
  return merge(L);
}
