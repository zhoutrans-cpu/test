// 桃林。枝干、花团、花、叶各合成一个网格，整片林子只有几次绘制；花叶多少、树长到多大，全由 hg_state 的 uniform 推着走。
import * as THREE from 'three';
import { mat, mesh } from '../../engine/mat.js';
import { run } from '../../engine/jobs.js';
import { Q } from '../../engine/globals.js';
import { lite } from '../../engine/passes.js';
import { V, clamp, lerp, rng, hash, noise3, ridge3, TAU } from '../../lib/util.js';
import { merge, M4, bakeAO, setBake, geoOf, growLimb, blossomGeo, leafGeo, blob } from './nature.js';
import { HG, HG_PARS, weather } from './hg_state.js';

const upTo = (p, up, s, yaw) => new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), up.clone().normalize()).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw)), V(s, s, s));
const put4 = (g, name, arr, inst) => g.setAttribute(name, new (inst ? THREE.InstancedBufferAttribute : THREE.BufferAttribute)(new Float32Array(arr), 4));

/** 变径枝干（同山水零件库的 limb，只是弧长表按段数取，几百根细枝时快一倍） */
function limb(pts, radii, { rad = 8, per = 3, gnarl = 0.12, seed = 1, close = true } = {}) {
  const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), n = Math.max(4, (pts.length - 1) * per); c.arcLengthDivisions = n * 3; const L = c.getLength(), f = c.computeFrenetFrames(n), P = [], T = [], I = [], W = rad + 1, p = V(), N = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n; c.getPointAt(u, p); let R = radii(u); if (close && i === n) R *= 0.2; const s = u * L;
    for (let j = 0; j <= rad; j++) { const a = (j % rad) / rad * TAU, co = Math.cos(a), si = Math.sin(a), g = gnarl ? 1 + gnarl * ((noise3(co * 1.4 + seed * 3, s / (R * 5 + 0.02), si * 1.4) - 0.5) * 2.2 + (ridge3(co * 2.2 + seed, s / (R * 14 + 0.05), si * 2.2, 2) - 0.45) * 1.2) : 1, x = f.normals[i].x * co + f.binormals[i].x * si, y = f.normals[i].y * co + f.binormals[i].y * si, z = f.normals[i].z * co + f.binormals[i].z * si; P.push(p.x + x * R * g, p.y + y * R * g, p.z + z * R * g); N.push(x, y, z); T.push(j / rad * TAU * Math.max(R, 0.01), s); }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < rad; j++) { const a = i * W + j; I.push(a, a + 1, a + W, a + 1, a + W + 1, a + W); }
  if (gnarl < 0.02 || rad < 6) return geoOf(P, I, { uv: T, nor: N });
  const g = geoOf(P, I, { uv: T }), M = g.attributes.normal.array; for (let i = 0; i <= n; i++) { const a = i * W * 3, b = (i * W + rad) * 3; for (let k = 0; k < 3; k++) M[a + k] = M[b + k] = (M[a + k] + M[b + k]) / 2; } return g;
}

/** 一棵树的骨架：老桩主干，几根大枝平着探出去，枝梢结成花团 */
function skeleton({ p, H, S = H * 0.75, seed = 1, det = 1, lean = [0.2, 0], boughs = 6, strands = 2, low = 0.26, bare = 0 }) {
  const r = rng(seed * 211 + 5), wood = [], puffs = [], R0 = H * 0.052, forkY = H * low, D = V(lean[0], 1, lean[1]);
  const cen = growLimb(r, { p: V(0, -H * 0.05, 0), d: D, len: forkY * 1.4, n: 5, wander: 0.4, kink: 0.45 }), cc = new THREE.CatmullRomCurve3(cen, false, 'centripetal'), fork = cen[cen.length - 1], K = det < 0.7 ? 1 : strands;
  for (let i = 0; i < boughs; i++) {
    const a0 = (i / boughs) * TAU + r() * 0.6, isS = i < K, pts = [], tw = 2 + r() * 0.6;
    if (isS) for (let j = 0; j <= 5; j++) { const u = j / 5, q = cc.getPointAt(u), a = a0 + u * tw, d = (K > 1 ? R0 * 0.7 : 0) * (1.4 - 0.7 * u + Math.exp(-u * 7)); pts.push(q.add(V(Math.cos(a) * d, 0, Math.sin(a) * d))); } else pts.push(fork.clone().add(V(0, -forkY * 0.1, 0)));
    const az = a0 + (isS ? tw : 0), rise = i === 0 ? 1.1 : 0.3 + r() * 0.55, len = S * (0.82 + r() * 0.35) * (i === 0 ? 0.8 : 1), bl = growLimb(r, { p: pts[pts.length - 1], d: V(Math.cos(az) + lean[0], rise, Math.sin(az) + lean[1]), len, n: 8, wander: 0.55, lift: 0.1, horiz: i ? 0.12 : 0, kink: 0.42 }); pts.push(...bl.slice(1));
    const base = isS ? (K > 1 ? R0 * 0.74 : R0) : R0 * 0.55, uF = isS ? 5 / pts.length : 0;
    wood.push(limb(pts, (u) => { const k = u < uF ? 0 : (u - uF) / (1 - uF); return base * lerp(1, 0.13, k ** 0.75) + (isS ? base * 0.8 * Math.exp(-u * 16) : 0); }, { rad: Math.round((isS ? 6 : 4) * det) + 2, per: det < 0.7 ? 1 : 2, gnarl: 0.36, seed: seed + i * 3 }));
    const nt = det < 0.7 ? 3 : 6, dir = bl[bl.length - 1].clone().sub(bl[0]).normalize();
    for (let t = 0; t < nt; t++) {
      const u = lerp(0.3, 1, t / (nt - 1)), q = bl[Math.min(bl.length - 1, Math.round(u * (bl.length - 1)))], s = t % 2 ? 1 : -1, L = len * lerp(0.42, 0.26, u) * (0.75 + r() * 0.5);
      const tt = growLimb(r, { p: q, d: V(-dir.z * s, 0.35 + r() * 0.5, dir.x * s).addScaledVector(dir, 0.55 + r() * 0.4), len: L, n: 4, wander: 0.55, lift: 0.12, kink: 0.35 });
      wood.push(limb(tt, (k) => base * lerp(0.36, 0.2, u) * lerp(1, 0.2, k), { rad: det < 0.7 ? 3 : 4, per: det < 0.7 ? 1 : 2, gnarl: 0.1, seed: t }));
      puffs.push({ c: tt[4], s: S * lerp(0.21, 0.16, u) * (0.75 + r() * 0.5) * (det < 0.7 ? 1.35 : 1) }); if (det >= 0.7) puffs.push({ c: tt[2].clone().add(V(0, S * 0.03, 0)), s: S * 0.12 });
      if (det >= 0.7) for (let k = 0; k < 3; k++) { const t2 = growLimb(r, { p: tt[1 + k], d: V(r() - 0.5, 0.35 + r() * 0.4, r() - 0.5), len: L * 0.55, n: 3, wander: 0.5 }); wood.push(limb(t2, (z) => base * 0.12 * (1 - z * 0.7), { rad: 3, per: 1, gnarl: 0 })); puffs.push({ c: t2[3], s: S * (0.08 + r() * 0.07) }); }
    }
  }
  return { wood, puffs, r, S, H, fork };
}

const GROW_V = /* glsl */`
float hgGrow(float born){ return mix(.62, 1., smoothstep(0., 1., uHgL.w)) * smoothstep(born - .001, born + .3, uHgL.w + step(born, 0.) * 1.5); }
`;
const leafyVert = /* glsl */`
	float aid = fract(id * 7.773); float melt = hgMelt(wp0, fract(id * 3.71) - .5); float warm = 1. - uHgF.x * (1. - melt);
	float amt = (uKind > .5 ? uHgL.y : uHgL.x) * warm; float g = smoothstep(aid - .1, aid + .04, amt * 1.1) * step(.002, amt);
	float gr = hgGrow(tr.w); mat3 im = mat3(instanceMatrix); float i2 = max(dot(im[0], im[0]), 1e-6); vec3 ip = instanceMatrix[3].xyz;
	float ph = uTime * 1.9 + dot(ip, vec3(.45, .2, .33)) + id * 5.; vec3 dd = uWind.xyz * (sin(ph) * .5 + .3 + .25 * sin(ph * 2.3 + 1.)) * .035 * uWind.w * bk.z + vec3(0., sin(ph * 1.7) * .008, 0.);
	dd += (gr - 1.) * (ip - tr.xyz); p = p * g * uBig * mix(.5, 1., gr) + (dd * im) / i2;`;
/** 花与叶同一个着色程序：uKind 0 花 1 叶 */
const leafyMat = (kind, uBig) => mat({
  color: 0xffffff, roughness: 0.55, side: THREE.DoubleSide, bake: true, iid: true, envMapIntensity: 0.4, rim: 0.28, sss: kind ? 0x3f6a20 : 0x8a4058,
  uniforms: { ...HG, uBig, uKind: { value: kind } }, vdecl: `attribute vec4 tr; uniform float uKind, uBig; ${HG_PARS}${GROW_V}`, vert: leafyVert, decl: `uniform float uKind; ${HG_PARS}`,
  surf: /* glsl */`
	if (uKind < .5) { vec3 k = mix(vec3(.55, .07, .16), mix(vec3(.83, .26, .36), vec3(.98, .74, .74), id * id), smoothstep(0., .8, bk.w)); s.col = k * (.86 + .3 * fract(id * 13.7)); }
	else { vec3 k = mix(vec3(.03, .12, .05), mix(vec3(.08, .30, .10), vec3(.30, .42, .10), id * id), smoothstep(0., .85, bk.w)); vec3 au = mix(vec3(.30, .20, .03), vec3(.62, .46, .08), fract(id * 5.1)); s.col = mix(k, au * (.6 + .6 * bk.w), uHgL.z) * (.8 + .4 * fract(id * 13.7)); }
	s.sss *= (.6 + .8 * fract(id * 5.3)) * bk.x;`,
});
const growVert = 'p = mix(tr.xyz, p, hgGrow(tr.w));';
const barkM = () => weather(mat({ color: 0xffffff, roughness: 0.92, bake: true, envMapIntensity: 0.5, uniforms: { ...HG }, vdecl: `attribute vec4 tr; ${HG_PARS}${GROW_V}`, vert: growVert, decl: HG_PARS,
  surf: 'float wv=vnoise(p*2.6); float rd=1.-abs(vnoise(vec3(uv.x*11.,uv.y*1.8+wv*2.,wv*3.))*2.-1.); float fine=vnoise(vec3(uv.x*46.,uv.y*13.,1.)); float l1=lodw(6.), l2=lodw(26.); s.col=mix(vec3(.022,.014,.014),vec3(.17,.085,.055)*(.6+.7*wv),mix(.55,1.-pow(rd,3.),l1))*(.7+.6*mix(.5,fine,l2)); float ms=smoothstep(.45,.85,n.y*.6+wv*.6)*.5; s.col=mix(s.col,vec3(.07,.15,.05)*(.5+fine),ms); s.h=((1.-pow(rd,3.))*.02*l1+fine*.004*l2); s.ao=.5+.5*bk.x;' }));
const coreM = () => weather(mat({ color: 0xffffff, roughness: 0.95, bake: true, envMapIntensity: 0.2, rim: 0.3, sss: 0x5a2a3a, uniforms: { ...HG }, vdecl: `attribute vec4 tr; ${HG_PARS}${GROW_V}`, vert: growVert, decl: HG_PARS,
  surf: /* glsl */`float a=vnoise(p*bk.z), b=vnoise(p*bk.z*2.7+4.); float warm=1.-uHgF.x*(1.-hgMelt(wp,a-.5)); float fl=uHgL.x*warm, lf=uHgL.y*.75*warm; if(a*.72+b*.28>max(fl,lf)*1.25) discard;
	vec3 pk=mix(vec3(.46,.07,.15),vec3(.93,.52,.55),smoothstep(.25,.8,b*.6+a*.2+n.y*.25+.1)); vec3 gn=mix(vec3(.02,.09,.04),vec3(.12,.30,.09),b); gn=mix(gn,vec3(.5,.36,.07)*(.5+b),uHgL.z); s.col=mix(gn,pk,smoothstep(-.1,.25,fl-lf)); s.sss*=smoothstep(-.1,.25,fl-lf); s.h=(a*.1+b*.05)*lodw(bk.z*2.); s.ao=bk.x;` }));

/** trees: [{ p, H, S, seed, det 1 近 .5 中远, born 0..1 哪一年长出来（0 一直在） }] → { root, twigs: 每棵树的枝梢 } */
export const grove = (...a) => run(groveG(...a));
/** 分段版：布景的 function* 里写 yield* groveG(...)，每长完一棵歇一下 */
export function* groveG(trees, { fs = 0.11, dens = 1 } = {}) {
  const W = [], C = [], F = [[], [], []], L = [[], [], []], wt = [], ct = [], tips = [], BL = {}; let q = 0;
  for (const t of trees) {
    yield; const k = skeleton(t), P = Array.isArray(t.p) ? V(...t.p) : t.p, m = new THREE.Matrix4().makeTranslation(P.x, P.y, P.z), far = (t.det ?? 1) < 0.7, tr = [P.x, P.y, P.z, t.born ?? 0], f = t.fs ?? (far ? fs * 3.6 : fs);
    for (const g of k.wood) { W.push({ geo: g, m }); for (let i = 0; i < g.attributes.position.count; i++) wt.push(...tr); }
    tips.push(k.puffs.map((o) => o.c.clone().add(P)));
    for (const o of k.puffs) {
      const c = o.c.clone().add(P); if (o.s > f * (far ? 1.9 : 2.3)) { const dt = far ? 1 : o.s > 0.62 ? 2 : 1, key = (q++ % 7) + '|' + dt + '|' + f; let g = BL[key]; if (!g) { g = BL[key] = blob(q, dt, 0.66, 0.5); setBake(g, 2, () => 1 / (f * 1.5)); setBake(g, 0, (x, y) => clamp(0.55 + y * 0.6)); } C.push({ geo: g, m: M4(c, [0, k.r() * 6, 0], [o.s * (far ? 0.86 : 0.6), o.s * (far ? 0.8 : 0.6), o.s * (far ? 0.86 : 0.6)]) }); for (let i = 0; i < g.attributes.position.count; i++) ct.push(...tr); }
      const n = Math.round((far ? 3.4 : 3.3) * dens * (t.bloom ?? 1) * (o.s / f) ** 2);
      for (let i = 0; i < n; i++) {
        const y = 1 - (i + 0.5) / n * 1.9, a = i * 2.39996 + k.r() * 0.8, w = Math.sqrt(Math.max(0, 1 - y * y)), d = V(Math.cos(a) * w, y, Math.sin(a) * w), R = o.s * (0.66 + 0.6 * noise3(d.x * 1.8 + c.x * 5, d.y * 1.8 + c.y, d.z * 1.8 + c.z)) * (i % 4 ? 0.84 + k.r() * 0.3 : 0.6 + k.r() * 0.2), p = c.clone().add(V(d.x * R, d.y * R * 0.7, d.z * R)); d.add(V(k.r() - 0.5, k.r() * 0.4, k.r() - 0.5));
        const id = k.r(); F[0].push(upTo(p, d, f * (0.8 + k.r() * 0.5), k.r() * 6)); F[1].push(id); F[2].push(...tr);
        if (i % 3 === 0) { L[0].push(upTo(p.clone().addScaledVector(d, -f * 0.3), d.add(V(0, -0.25, 0)), f * (far ? 1.2 : 1.7) * (0.8 + k.r() * 0.6), k.r() * 6)); L[1].push(k.r()); L[2].push(...tr); }
      }
    }
  }
  yield;
  const uBig = { value: 1 }, root = new THREE.Group(), w = merge(W); yield; bakeAO(w, { res: 40, k: 0.5 }); put4(w, 'tr', wt); { const o = mesh(w, barkM()); o.castShadow = false; root.add(o); }
  yield; if (C.length) { const c = merge(C); put4(c, 'tr', ct); yield; c.userData.shadow = lite(c, 0.4); /* 花团芯子的影子用四成面 */ root.add(mesh(Q.lod > 1.5 ? lite(c, 0.45) : c, coreM())); }
  const inst = (geo, kind, [M, ids, tr]) => { const hk = Float32Array.from(M, (_, i) => hash(i * 1.31 + 0.7)), pr = M.map((_, i) => i).sort((a, b) => hk[a] - hk[b]), t2 = new Float32Array(tr.length); M = pr.map((i) => M[i]); ids = pr.map((i) => ids[i]); pr.forEach((i, k) => { for (let j = 0; j < 4; j++) t2[k * 4 + j] = tr[i * 4 + j]; }); tr = t2; const g = geo.clone(), m = leafyMat(kind, uBig), o = new THREE.InstancedMesh(g, m, M.length); g.setAttribute('iid', new THREE.InstancedBufferAttribute(new Float32Array(ids), 1)); put4(g, 'tr', tr, true); M.forEach((x, i) => o.setMatrixAt(i, x)); o.castShadow = false; o.receiveShadow = true; o.computeBoundingSphere(); root.add(o); return o; };
  yield; const fo = inst(blossomGeo({ open: 0.75, seed: 3, stamen: false, lite: true }), 0, F); yield; const lo = inst(leafGeo({ w: 0.34, bend: 0.5, seg: 2 }), 1, L);
  return { root, tips, count: F[0].length, /** far 0 近看 1 从外面看整座山：花少画一些、每朵放大一些，轮廓不变 */
    sync(far = 0, k = 1) { const q = k * (1 - far * 0.72) * Math.min(0.88, Q.crowd); /* 中低档少画几朵、每朵略大 */ uBig.value = 1 / Math.sqrt(q); fo.count = Math.round(F[0].length * q); lo.count = Math.round(L[0].length * q); fo.visible = HG.uHgL.value.x > 0.005 && (HG.uHgF.value.x < 0.99 || HG.uHgF.value.y > 0); lo.visible = HG.uHgL.value.y > 0.005 && (HG.uHgF.value.x < 0.99 || HG.uHgF.value.y > 0); } };
}
