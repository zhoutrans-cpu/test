// 草木。
import { THREE, V, clamp, lerp, smooth, rng, hash, noise3, fbm3, ridge3, TAU, geoOf, merge, M4, bakeAO, bakeCurv, instanced, INK, ensureBake, setBake } from './core.js';
import { mat, mesh } from '../../../engine/mat.js';

/** 被噪声揉过的低面团块，远树的云片用 */
export function blob(seed = 1, detail = 1, flat = 0.4, rough = 0.35) {
  const g = new THREE.IcosahedronGeometry(1, detail), P = g.attributes.position; const v = V(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const n = 1 + (fbm3(v.x * 1.7 + seed * 9, v.y * 1.7, v.z * 1.7, 3) - 0.5) * 2 * rough; v.multiplyScalar(n); v.y *= v.y < 0 ? flat * 0.35 : flat; P.setXYZ(i, v.x, v.y, v.z); }
  // 焊接重合顶点，得到平滑法线
  const ix = [], pos = [], map = new Map(); for (let i = 0; i < P.count; i++) { const k = Math.round(P.getX(i) * 1e4) + '_' + Math.round(P.getY(i) * 1e4) + '_' + Math.round(P.getZ(i) * 1e4); let j = map.get(k); if (j === undefined) { j = pos.length / 3; map.set(k, j); pos.push(P.getX(i), P.getY(i), P.getZ(i)); } ix.push(j); }
  return geoOf(pos, ix);
}
/** 远景小松：几片云状树冠 + 一根歪干，约 300 三角（lite:true 约 90，画面里小于 25 像素时用），1 个单位高。给峰顶石台点景用（strew 撒） */
export function farTreeGeo(seed = 1, { lite = false } = {}) {
  const r = rng(seed * 19 + 1), L = [], n = 3 + Math.floor(r() * 2); let x = 0, z = 0; const tr = [V(0, -0.1, 0)];
  for (let i = 0; i < n; i++) { const u = i / (n - 1); x += (r() - 0.5) * 0.35; z += (r() - 0.5) * 0.35; const s = lerp(0.42, 0.22, u) * (0.8 + r() * 0.5); const b = blob(seed * 7 + i, lite ? 0 : 1, lite ? 0.55 : 0.42, 0.45); L.push({ geo: setBake(b, 2, () => 1), m: M4([x, 0.42 + u * 0.55, z], [0, r() * 6, (r() - 0.5) * 0.3], [s, s, s * 0.8]) }); tr.push(V(x * 0.7, 0.4 + u * 0.5, z * 0.7)); }
  const t = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tr), lite ? 3 : 6, 0.035, lite ? 3 : 5); L.push(setBake(t, 2, () => 0)); const g = merge(L); bakeAO(g, { res: 16, k: 0.8 }); return g;
}
export const farTreeMat = () => (farTreeMat.m ??= mat({ color: 0xffffff, roughness: 0.9, bake: true, iid: true, envMapIntensity: 0.5, sss: 0x1c3a16, surf: 'float nz=vnoise(p*14.+id*9.); vec3 leaf=mix(vec3(.035,.13,.075),vec3(.09,.2,.07),id)*(.45+1.1*nz); s.col=mix(vec3(.12,.07,.045),leaf,bk.z); s.h=nz*.05*bk.z*lod(10.); s.sss*=bk.z;' }));

// ———— 枝干
/** 随机游走长出一根枝：起点 p、方向 d、长 len，wander 弯折，lift 向上(+)/下垂(-)的趋势，horiz 压平成横枝的程度，kink 顿挫（老桩的急弯） */
export function growLimb(r, { p, d, len, n = 10, wander = 0.35, lift = 0, horiz = 0, kink = 0.2 }) {
  const pts = [p.clone()], dir = d.clone().normalize(), q = p.clone(), st = len / n;
  for (let i = 0; i < n; i++) { const w = V(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(wander * 2); if (r() < kink) w.multiplyScalar(2.6); dir.add(w.multiplyScalar(0.55)); dir.y += lift * 0.3; if (horiz) dir.y *= 1 - horiz * 0.55; dir.normalize(); q.addScaledVector(dir, st); pts.push(q.clone()); }
  return pts;
}
/** 变径枝干网格。radii(u)→半径；gnarl 表面起伏；uv = (绕周米数, 沿长米数) */
export function limb(pts, radii, { rad = 8, per = 3, gnarl = 0.12, seed = 1, close = true } = {}) {
  const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), n = Math.max(4, (pts.length - 1) * per), L = c.getLength(), f = c.computeFrenetFrames(n), P = [], T = [], I = [], W = rad + 1, p = V(), N = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n; c.getPointAt(u, p); let R = radii(u); if (close && i === n) R *= 0.2; const s = u * L;
    for (let j = 0; j <= rad; j++) { const a = (j % rad) / rad * TAU, co = Math.cos(a), si = Math.sin(a), g = gnarl ? 1 + gnarl * ((noise3(co * 1.4 + seed * 3, s / (R * 5 + 0.02), si * 1.4) - 0.5) * 2.2 + (ridge3(co * 2.2 + seed, s / (R * 14 + 0.05), si * 2.2, 2) - 0.45) * 1.2) : 1, x = f.normals[i].x * co + f.binormals[i].x * si, y = f.normals[i].y * co + f.binormals[i].y * si, z = f.normals[i].z * co + f.binormals[i].z * si; P.push(p.x + x * R * g, p.y + y * R * g, p.z + z * R * g); N.push(x, y, z); T.push(j / rad * TAU * Math.max(R, 0.01), s); }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < rad; j++) { const a = i * W + j; I.push(a, a + 1, a + W, a + 1, a + W + 1, a + W); }
  if (gnarl < 0.02 || rad < 6) return geoOf(P, I, { uv: T, nor: N });
  const g = geoOf(P, I, { uv: T }), M = g.attributes.normal.array; for (let i = 0; i <= n; i++) { const a = i * W * 3, b = (i * W + rad) * 3; for (let k = 0; k < 3; k++) M[a + k] = M[b + k] = (M[a + k] + M[b + k]) / 2; } return g;
}
/** 树皮。plate 鳞片状（松）0..1，gold 泥金纹（神树），c1 亮 c2 暗 */
export function barkMat({ c1 = 0x7a5138, c2 = 0x1f1613, plate = 1, gold = 0, scale = 1, moss = 0.3 } = {}) {
  const key = [c1, c2, plate, gold, scale, moss].join(); return ((barkMat.c ??= {})[key] ??= mat({ color: 0xffffff, roughness: 0.9, bake: true, envMapIntensity: 0.6, decl: 'uniform vec3 uB1,uB2; uniform vec4 uBk; uniform float uMs;', uniforms: { uB1: { value: new THREE.Color(c1) }, uB2: { value: new THREE.Color(c2) }, uBk: { value: new THREE.Vector4(plate, gold, scale, 0) }, uMs: { value: moss } },
    surf: /* glsl */`vec3 q=p*uBk.z; float wv=vnoise(q*3.); vec3 wo=worley2(vec2(uv.x*15.,uv.y*5.5)*uBk.z+vec2(wv*1.6,fbm2(uv*vec2(22.,9.)*uBk.z)*1.1)); float gap=smoothstep(.0,.3,wo.y-wo.x); float rd=1.-abs(vnoise(vec3(uv.x*13.*uBk.z,uv.y*1.7*uBk.z+wv*2.,wv*3.))*2.-1.); float fine=vnoise(vec3(uv.x*60.,uv.y*16.,1.)*uBk.z); float l1=lod(9.*uBk.z), l2=lod(40.*uBk.z);
      float g=mix(1.-pow(rd,3.),gap*(.75+.25*wo.z),uBk.x); s.col=mix(uB2,uB1*(.6+.5*wo.z*uBk.x+.5*wv),mix(.6,.25+.75*g,l1)*(.6+.6*fine*l2+.2*(1.-l2))); s.col=mix(s.col,vec3(.34,.33,.31)*(.4+fine),smoothstep(.55,.8,vnoise(q*7.+5.))*.35); s.h=(g*.018*l1+fine*.004*l2)/uBk.z; float ms=smoothstep(.45,.85,n.y*.6+wv*.6)*uMs; s.col=mix(s.col,vec3(.10,.2,.06)*(.5+fine),ms);
      float gl=smoothstep(.945,.99,rd)*smoothstep(.4,.6,vnoise(q*2.3+8.))*uBk.y*l1; s.col=mix(s.col,vec3(.72,.42,.12),gl); s.metal=gl*.8; s.rough=mix(.9,.35,gl); s.emit+=vec3(1.,.55,.16)*gl*uBk.y*.12; s.ao=mix(1.,.45+.55*g,l1);` }));
}

// ———— 叶、针、瓣：共用一个着色程序。bake = (遮蔽, 0, 随风柔度, 0 根..1 梢)；uv.x 横向 0..1，uv.y 纵向
const FOL_V = /* glsl */`
	float ph = uTime * uFl.y + dot(wp0, vec3(.45, .2, .33)) + id * 5.; float gu = .55 + .45 * sin(uTime * .7 + wp0.x * .11 + wp0.z * .07);
	vec3 dd = uWind.xyz * (sin(ph) * .5 + .35 + .25 * sin(ph * 2.3 + 1.)) * gu + vec3(0., sin(ph * 1.7) * .3, 0.); dd *= uFl.x * uWind.w * bk.z;
#ifdef USE_INSTANCING
	mat3 im = mat3(instanceMatrix); float i2 = max(dot(im[0], im[0]), 1e-6); dd = (dd * im) / i2;
#endif
	p += dd;`;
export function foliageMat({ a = 0x1c4a30, b = 0x3f8f5e, c = 0x6f9f4a, sss = 0x3a6a20, vein = 0, sway = 0.03, freq = 1.8, rough = 0.6, side = THREE.DoubleSide, spec = 0.5, emit = 0, inst = true, rim = 0.45 } = {}) {
  const key = [rim, a, b, c, sss, vein, sway, freq, rough, side, spec, emit, inst].join(); return ((foliageMat.c ??= {})[key] ??= mat({ color: 0xffffff, roughness: rough, side, bake: true, iid: inst, envMapIntensity: spec, sss, rim, vdecl: 'uniform vec4 uFl;', vert: FOL_V, decl: 'uniform vec3 uFa,uFb,uFc; uniform vec4 uFl;',
    uniforms: { uFa: { value: new THREE.Color(a) }, uFb: { value: new THREE.Color(b) }, uFc: { value: new THREE.Color(c) }, uFl: { value: new THREE.Vector4(sway, freq, vein, emit) } },
    surf: `vec3 k=mix(uFa,mix(uFb,uFc,id*id),smoothstep(0.,.85,bk.w)); float mid=abs(uv.x-.5)*2.; float vn=pow(1.-min(1.,mid*7.),2.)*1.3+.55*smoothstep(.7,1.,sin(uv.y*62.-mid*16.)*.5+.5)*(1.-mid*.5)*lod(30.); s.col=k*(.82+.36*fract(id*13.7))*(1.+vn*.5*uFl.z); s.h=-vn*.0025*uFl.z; s.sss*=(.6+.8*fract(id*5.3))*(1.-vn*.4*uFl.z)*bk.x; s.emit+=k*uFl.w*(.4+.6*bk.x);` }));
}
// 三角扇组装小工具
class Tri { constructor() { this.P = []; this.N = []; this.T = []; this.B = []; this.I = []; } v(p, n, u, v, ao, fl, w) { this.P.push(p.x, p.y, p.z); this.N.push(n.x, n.y, n.z); this.T.push(u, v); this.B.push(ao, 0, fl, w); return this.P.length / 3 - 1; } geo() { return geoOf(this.P, this.I, { uv: this.T, bake: this.B, nor: this.N }); } }

/** 一簇松针（朝 +y，长约 1 单位）。正反两面都给同一条“团簇法线”，整片云就有柔和的体积明暗，不会一根根乱闪 */
export function tuftGeo(n = 13, seed = 1, open = 0.95) {
  const r = rng(seed * 11 + 2), t = new Tri(); for (let i = 0; i < n; i++) { const a = i * 2.39996, e = open * Math.sqrt((i + 0.5) / n) * (0.85 + r() * 0.3), d = V(Math.sin(e) * Math.cos(a), Math.cos(e), Math.sin(e) * Math.sin(a)), s = V(-Math.sin(a), (r() - 0.5) * 0.6, Math.cos(a)).normalize(), L = 0.75 + r() * 0.35, w = 0.034, nn = V(d.x * 0.5, 1, d.z * 0.5).normalize(); const o = d.clone().multiplyScalar(0.04);
    for (const f of [0, 1]) { const A = t.v(o.clone().addScaledVector(s, -w), nn, 0, 0, 0.45, 0.1, 0), B = t.v(o.clone().addScaledVector(s, w), nn, 1, 0, 0.45, 0.1, 0), C = t.v(d.clone().multiplyScalar(L).add(V(0, -0.12 * e * e, 0)), nn, 0.5, 1, 1, 1, 1); f ? t.I.push(A, C, B) : t.I.push(A, B, C); } }
  return t.geo();
}
/** 一片叶（沿 +y 长 1，宽 w，沿中脉对折并下弯） */
export function leafGeo({ w = 0.3, bend = 0.5, fold = 0.3, seg = 4, shape = 0.42 } = {}) {
  const t = new Tri(), R = []; for (let i = 0; i <= seg; i++) { const v = i / seg, a = v * bend * 1.6, y = Math.sin(a) / Math.max(1.6 * bend, 1e-3), z = (1 - Math.cos(a)) / Math.max(1.6 * bend, 1e-3), hw = w * 0.5 * (Math.sin(Math.PI * v ** (shape * 1.6)) ** 0.8 || 0) * (i === seg ? 0 : 1), n = V(0, -Math.sin(a), Math.cos(a)); const zz = -z; const nn = V(0, Math.sin(a), Math.cos(a)); R.push([t.v(V(-hw, y, zz + hw * fold), V(-fold, nn.y, nn.z).normalize(), 0, v, 1, v, v), t.v(V(0, y, zz), nn, 0.5, v, 0.85, v, v), t.v(V(hw, y, zz + hw * fold), V(fold, nn.y, nn.z).normalize(), 1, v, 1, v, v)]); }
  for (let i = 0; i < seg; i++) for (let k = 0; k < 2; k++) { const a = R[i][k], b = R[i][k + 1], c = R[i + 1][k], d = R[i + 1][k + 1]; t.I.push(a, b, d); if (i < seg - 1 || k >= 0) t.I.push(a, d, c); } return t.geo();
}
/** 一朵桃花（朝 +y，直径约 1）。open 0 花苞..1 盛开；petals 瓣数，rows 层数（重瓣） */
export function blossomGeo({ open = 0.8, petals = 5, rows = 1, seed = 1, stamen = true, lite = false } = {}) {
  const r = rng(seed * 5 + 3), t = new Tri(); for (let q = 0; q < rows; q++) for (let i = 0; i < petals; i++) {
    const a = (i + q * 0.5 + r() * 0.12) / petals * TAU, el = lerp(1.35, 0.28, open) + q * 0.4 + (r() - 0.5) * 0.2, L = 0.5 * (1 - q * 0.2), ca = Math.cos(a), sa = Math.sin(a), w = 0.27 * (1 - q * 0.15), X = (u, v) => { const e = el - v * v * 0.55, d = v * L, h = Math.sin(e) * d + 0.02 + Math.abs(u) * 0.05, o = Math.cos(e) * d; return V(ca * o - sa * u * w, h, sa * o + ca * u * w); }, nn = V(-ca * Math.sin(el), Math.cos(el), -sa * Math.sin(el)).normalize();
    if (lite) { t.I.push(t.v(X(0, 0), nn, 0.5, 0, 0.55, 0.2, 0.1), t.v(X(-1.05, 0.66), nn, 0, 0.6, 0.95, 0.8, 0.75), t.v(X(1.05, 0.66), nn, 1, 0.6, 0.95, 0.8, 0.75)); const k = t.P.length / 3; t.I.push(k - 2, t.v(X(0, 1.05), nn, 0.5, 1, 1, 1, 1), k - 1); continue; }
    const c = t.v(X(0, 0), nn, 0.5, 0, 0.5, 0.2, 0), l = t.v(X(-1, 0.62), nn, 0, 0.6, 0.9, 0.8, 0.6), m = t.v(X(0, 0.55), nn, 0.5, 0.55, 0.8, 0.7, 0.45), s = t.v(X(1, 0.62), nn, 1, 0.6, 0.9, 0.8, 0.6), e1 = t.v(X(-0.42, 1), nn, 0.2, 1, 1, 1, 1), e2 = t.v(X(0.42, 1), nn, 0.8, 1, 1, 1, 1), e0 = t.v(X(0, 0.9), nn, 0.5, 0.9, 1, 0.9, 0.9); t.I.push(c, l, m, c, m, s, l, e1, m, m, e1, e0, m, e0, e2, m, e2, s);
  }
  if (stamen) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3, d = V(Math.cos(a) * 0.12, 0.2, Math.sin(a) * 0.12), o = V(-Math.sin(a), 0, Math.cos(a)).multiplyScalar(0.012), n = V(0, 1, 0); t.I.push(t.v(V(0, 0.02, 0), n, 0.5, 0, 0.6, 0, -0.2), t.v(d.clone().add(o), n, 0.5, 0.1, 1, 0.5, -0.2), t.v(d.clone().sub(o), n, 0.5, 0.1, 1, 0.5, -0.2)); }
  return t.geo();
}
const Mx = (p, up, s, yaw, r) => { const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), up.clone().normalize()), y = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw); return new THREE.Matrix4().compose(p, q.multiply(y), V(s, s, s)); };

/**
 * 迎客松。H 高（米），lean [x,z] 主干倾向（单位=高），reach 迎客长枝长度，side 长枝朝向角（弧度，0=+x），pads 云片数倍率，detail .5–1.5，
 * 返回 { root, anchors:{ tip 长枝梢, top, fork } }；脚在原点，根略入土
 */
export function pine({ H = 6, seed = 1, lean = [0.18, 0], reach = 0.75, side = 0, detail = 1, pads = 1, c1 = 0x8a5638, green = {}, roots = true } = {}) {
  const r = rng(seed * 401 + 9), root = new THREE.Group(), wood = [], pad = [], R0 = H * 0.05;
  // 主干：几段折线式的顿挫，越往上越横
  const tp = [V(0, -H * 0.05, 0)]; { const d = V(lean[0] * 1.6, 1, lean[1] * 1.6).normalize(), q = V(); const n = 8; for (let i = 0; i < n; i++) { const w = i % 2 ? 1 : -1; d.x += (0.25 + r() * 0.75) * 0.75 * w + lean[0] * 0.1; d.z += (r() - 0.5) * 1.0; d.y = Math.max(0.35, d.y - 0.03 + (r() - 0.5) * 0.2); d.normalize(); q.addScaledVector(d, (H * 0.92) / n / Math.max(0.6, d.y)); if (q.y > H * 0.95) q.y = H * 0.95; tp.push(q.clone()); } }
  wood.push(limb(tp, (u) => R0 * (1.25 - 0.95 * u) + R0 * 0.9 * Math.exp(-u * 16), { rad: Math.round(16 * detail) + 2, per: 8, gnarl: 0.42, seed }));
  const tc = new THREE.CatmullRomCurve3(tp, false, 'centripetal');
  if (roots) for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + r(), L = H * (0.1 + r() * 0.12); wood.push(limb([V(Math.cos(a) * R0 * 0.6, R0 * 2.4, Math.sin(a) * R0 * 0.6), V(Math.cos(a) * R0 * 1.7, R0 * 0.7, Math.sin(a) * R0 * 1.7), V(Math.cos(a + 0.2) * L, -R0 * 0.1, Math.sin(a + 0.2) * L), V(Math.cos(a + 0.3) * L * 1.5, -R0 * 1.4, Math.sin(a + 0.3) * L * 1.5)], (u) => R0 * 0.6 * (1 - u * 0.75), { rad: 7, per: 3, gnarl: 0.18, seed: seed + i })); }
  const addPad = (c, s, tilt) => pad.push({ c, s, tilt: tilt || V(0, 1, 0) }); let tip = V();
  const branch = (f, az, len, rr, main) => {
    const p = tc.getPointAt(f), d = V(Math.cos(az), main ? 0.18 : 0.35 + r() * 0.2, Math.sin(az)), pts = growLimb(r, { p, d, len, n: main ? 9 : 6, wander: 0.34, horiz: 0.7, lift: main ? -0.06 : 0.1, kink: 0.25 }); wood.push(limb(pts, (u) => rr * (1 - u * 0.82), { rad: Math.round(7 * detail) + 1, per: 4, gnarl: 0.18, seed: seed * 3 + f * 9 }));
    const n = main ? 7 : 4; for (let i = 1; i <= n; i++) { const u = lerp(main ? 0.28 : 0.4, 1, i / n), q = pts[Math.min(pts.length - 1, Math.round(u * (pts.length - 1)))], s = i % 2 ? 1 : -1, d2 = pts[pts.length - 1].clone().sub(p).setY(0).normalize(), sd = V(-d2.z * s, 0.35, d2.x * s).addScaledVector(d2, 0.7), L = i === n ? 0.001 : len * (0.2 + r() * 0.16) * (1.1 - u * 0.4);
      const e = q.clone().addScaledVector(sd.normalize(), L); if (L > 0.01) wood.push(limb([q, q.clone().lerp(e, 0.5).add(V(0, -L * 0.12 * r(), 0)), e], (k) => rr * 0.34 * (1 - k * 0.7), { rad: 5, per: 3, gnarl: 0 })); addPad(e.add(V(0, H * 0.012, 0)), H * (0.1 + r() * 0.05) * (main ? 1.05 : 1) * (1.05 - u * 0.15)); }
    if (main) tip = pts[pts.length - 1].clone();
  };
  branch(0.52, side, H * reach, R0 * 0.62, true); branch(0.4, side + Math.PI + 0.5 + r() * 0.5, H * 0.34, R0 * 0.42); branch(0.66, side + 2.2 + r(), H * 0.36, R0 * 0.42); branch(0.72, side - 1.5 + r() * 0.6, H * 0.34, R0 * 0.4); branch(0.84, side + 0.4 + r() * 0.7, H * 0.36, R0 * 0.34); branch(0.88, side + 3.4 + r(), H * 0.3, R0 * 0.3);
  const top = tp[tp.length - 1]; for (let i = 0; i < 4; i++) { const a = r() * TAU; addPad(top.clone().add(V(Math.cos(a) * H * 0.09 * (i ? 1 : 0), H * (0.02 - i * 0.022), Math.sin(a) * H * 0.09 * (i ? 1 : 0))), H * (0.13 + r() * 0.04)); }
  const w = merge(wood); bakeAO(w, { res: 44, k: 0.8 }); root.add(mesh(w, barkMat({ c1, plate: 1, scale: 6 / H * 1.1 })));
  // 云片：上面铺松针簇，下面垫一片暗绿的低面团块，既有厚度又不透天光
  const tufts = [], ids = [], core = [], cnt = Math.round(150 * detail * pads), nl = 0.034 * H * (detail < 0.8 ? 1.25 : 1);
  for (const o of pad) { const n = Math.round(cnt * (o.s / (H * 0.12)) ** 2 * 0.9), hue = r(); core.push({ geo: blob(seed + core.length, 2, 0.26, 0.4), m: M4(o.c.clone().add(V(0, o.s * 0.05, 0)), [0, r() * 6, 0], [o.s * 0.5, o.s * 0.55, o.s * 0.5]) });
    for (let i = 0; i < n; i++) { const a = i * 2.39996 + r() * 0.5, q = Math.sqrt((i + 0.5) / n), lob = 0.78 + 0.34 * noise3(Math.cos(a) * 1.6 + o.c.x * 3, o.c.y, Math.sin(a) * 1.6 + o.c.z * 3) * 1.4, d = q * o.s * lob, dn = r() < 0.4 ? 1 : 0, h = dn ? -o.s * (0.05 + 0.07 * r()) * (1 - q * 0.6) : o.s * 0.3 * (1 - q * q) * (0.8 + r() * 0.35), up = V(Math.cos(a) * q * 1.3, dn ? -0.25 + q * 0.5 : 1.05 - q * 0.5, Math.sin(a) * q * 1.3).add(V(r() - 0.5, 0, r() - 0.5).multiplyScalar(0.5)); tufts.push(Mx(o.c.clone().add(V(Math.cos(a) * d, h, Math.sin(a) * d)), up, nl * (0.75 + r() * 0.5), r() * 6)); ids.push(clamp(hue * 0.5 + r() * 0.5)); } }
  const cg = merge(core); bakeAO(cg, { res: 30, k: 0.9 }); setBake(cg, 2, () => 0.1); setBake(cg, 3, () => 0.15);
  const G = { a: 0x0f3324, b: 0x2c7a55, c: 0x5e8f3e, sss: 0x35561a, ...green }; root.add(mesh(cg, foliageMat({ ...G, a: 0x0b2419, b: 0x14402c, c: 0x1f4a24, sss: 0x0a1405, inst: false, side: THREE.FrontSide })));
  root.add(instanced(tuftGeo(detail < 0.8 ? 9 : 13, seed), foliageMat({ ...G, side: THREE.FrontSide, rough: 0.55, sway: 0.012 * H / 6, freq: 2.2 }), tufts, { ids }));
  return { root, anchors: { tip, top: top.clone(), fork: tc.getPointAt(0.52) } };
}
