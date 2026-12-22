// 桃核里的芽。c.fx('peachsprout', { pos 桃核中心, k 0..1, size 桃核长(米, .034), rot:[x,y,z] 桃核躺姿, up:[x,y,z] 芽往哪边长, yaw 绕茎转(弧度，决定子叶朝谁张开), glow 1 })
//   k 0–.22 裂一道细缝、缝里透光；.2–.75 芽弯着腰钻出来；.55–1 两片子叶张开、腰直起来；芽尖一粒米大的橘红从 .5 起点亮
// 返回 .tip(out) 芽尖世界坐标，给对焦与点光用。
import * as THREE from 'three';
import { defineFx } from '../../engine/registry.js';
import { mat, fx, mesh } from '../../engine/mat.js';
import { V, clamp, lerp, smooth, noise3, fbm3, TAU } from '../../lib/util.js';
import { geoOf, bakeCurv } from './nature/core.js';

const HOMEC = 'vec3(1.,.195,.045)', sm = (a, b, x) => smooth((x - a) / (b - a));
/** 全片只有这一颗核：表面一点。a 0..π 绕长轴走半圈（两头是合缝），v 0..1 从钝头到尖头，sg 哪一瓣。x ≤ .74 y ≤ 1.1 z ≤ .56 */
export function pitAt(a, v, sg) {
  const th = v * Math.PI, y = -Math.cos(th), pr = Math.sin(th) ** 0.82 * (1 - 0.16 * y * Math.abs(y) - 0.10 * smooth((y - 0.5) * 2)), x = Math.cos(a) * pr * 0.74, z = Math.sin(a) * pr * 0.56, Y = y * (1 + 0.10 * smooth((y - 0.75) * 4));
  // 沟：顺长轴的弯曲深纹，断断续续；近缝处平下来，像一道唇
  const w = (noise3(x * 3 + 5, Y * 2.2, z * 3 + sg * 7) - 0.5) * 1.3, g1 = Math.abs(noise3(a * 2.6 + w * 1.4 + sg * 9, Y * 1.25 + w, 3.3) * 2 - 1), g2 = Math.abs(noise3(a * 5.2 + w * 2 + sg * 5, Y * 3.1 - w, 8.8) * 2 - 1), pit = smooth((noise3(x * 8, Y * 7, z * 8 + sg * 3) - 0.62) * 6), lip = smooth(Math.min(a, Math.PI - a) / 0.16), d = 1 - lip * (0.13 * Math.exp(-g1 * 7) + 0.065 * Math.exp(-g2 * 6) + 0.05 * pit) + 0.03 * (1 - lip);
  return [x * d, Y * (0.97 + 0.03 * d), z * d * sg];
}
/** 合着的一整颗核（不带内壁）。nu 绕一圈的格数 */
export function pitWhole(nu = 144, nv = 110, curv = true) { const P = [], I = [], T = [], h = nu >> 1, w = h + 1; for (const sg of [1, -1]) { const b = P.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= h; i++) { P.push(...pitAt((i / h) * Math.PI, j / nv, sg)); T.push(i / h, j / nv); } for (let j = 0; j < nv; j++) for (let i = 0; i < h; i++) { const a = b + j * w + i; sg > 0 ? I.push(a, a + w, a + 1, a + 1, a + w, a + w + 1) : I.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); } } const g = geoOf(P, I, { uv: T }); if (curv) { bakeCurv(g, 2.6, 1); const B = g.attributes.bake.array; for (let i = 0; i < P.length / 3; i++) B[i * 4 + 2] = 0; } return g; }
/** 桃核的料。uGl 核里的光（缝里透出来） uSz 半长（米） uGc 光色 uWet 刚吐出来的水光 */
export const pitMat = () => mat({ color: 0x7a4a2a, roughness: 0.72, bake: true, uniforms: { uGl: { value: 0 }, uSz: { value: 0.017 }, uEm: { value: 0 }, uWet: { value: 0 } }, decl: 'uniform float uGl,uSz,uEm,uWet;', surf: `float cv=smoothstep(.25,.75,bk.y), nz=fbm3(p*vec3(9.,4.,9.)), g=vnoise(p*46.); vec3 c=mix(vec3(.045,.018,.009),vec3(.36,.19,.095),cv*(.55+.6*nz)); c*=.75+.5*g; c=mix(c,vec3(.26,.24,.20),smoothstep(.55,.95,nz+cv*.35)*.22); s.col=mix(c,vec3(.20,.09,.04),bk.z); s.rough=.74-.14*cv; s.h=(nz*.05+g*.012)*uSz; s.rim=.6; s.sss=vec3(.05,.015,.005);
    float sl=exp(-abs(p.z)*22.); s.emit+=${HOMEC}*uGl*(bk.z*.9*smoothstep(1.,.2,p.y*p.y+abs(p.x))+sl*.05*(1.-bk.z));
    if(uEm>0.) s.emit+=mix(${HOMEC},vec3(1.,.36,.09),.4)*uEm*((1.-cv)*.55*smoothstep(1.15,.2,abs(p.y))+sl*.30+.05); s.rough=mix(s.rough,.26,uWet*.8); s.col*=1.-.25*uWet;` }); // uEm：沟底还留着的一点余光
/** 半片桃核：y 为长轴（尖头朝 +y），z≥0 的一半；密密的沟与坑 */
function half(sg) {
  const nu = 96, nv = 150, P = [], I = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(...pitAt((i / nu) * Math.PI, j / nv, sg));
  const w = nu + 1; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * w + i; sg > 0 ? I.push(a, a + w, a + 1, a + 1, a + w, a + w + 1) : I.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); }
  // 内壁：一张略凹的面，封住里头
  const b0 = P.length / 3; for (let j = 0; j <= nv; j++) { const l = j * w, r = l + nu; for (let q = 0; q <= 6; q++) { const u = q / 6, x = lerp(P[l * 3], P[r * 3], u), y = P[l * 3 + 1]; P.push(x, y, sg * (0.30 * Math.sqrt(Math.max(0, 1 - y * y)) * (1 - (2 * u - 1) ** 2) * 0.9)); } } for (let j = 0; j < nv; j++) for (let q = 0; q < 6; q++) { const a = b0 + j * 7 + q; sg > 0 ? I.push(a, a + 1, a + 7, a + 1, a + 8, a + 7) : I.push(a, a + 7, a + 1, a + 1, a + 7, a + 8); }
  const g = geoOf(P, I); bakeCurv(g, 2.6, 1); const B = g.attributes.bake.array; for (let i = b0; i < P.length / 3; i++) B[i * 4 + 2] = 1; for (let i = 0; i < b0; i++) B[i * 4 + 2] = 0; return g;
}
/** 子叶：厚厚的一小片，中脉下凹 */
function leaf() { const nu = 16, nv = 22, P = [], I = [], T = []; for (const s of [1, -1]) for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const v = j / nv, u = i / nu * 2 - 1, w = 0.40 * Math.sin(Math.PI * Math.min(1, v * 0.96 + 0.02) ** 0.72) ** 0.85; P.push(u * w, v, 0.10 * u * u * w * 2 + 0.05 * s * (1 - u * u) * Math.sin(Math.PI * v) - 0.02 * Math.exp(-u * u * 60) * s); T.push(i / nu, v); } const W = nu + 1; for (let k = 0; k < 2; k++) for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = k * W * (nv + 1) + j * W + i; k ? I.push(a, a + W, a + 1, a + 1, a + W, a + W + 1) : I.push(a, a + 1, a + W, a + 1, a + W + 1, a + W); } return geoOf(P, I, { uv: T }); }

defineFx('peachsprout', () => {
  const root = new THREE.Group(), pit = new THREE.Group(), grow = new THREE.Group(); root.add(pit, grow);
  const pm = pitMat();
  const hs = [1, -1].map((s) => { const p = new THREE.Group(); p.position.y = -1; const o = mesh(half(s), pm, { pos: [0, 1, 0] }); p.add(o); pit.add(p); return p; });
  // 茎：每帧在 CPU 上弯
  const NS = 40, NR = 12, sg = new THREE.BufferGeometry(), sp = new Float32Array((NS + 1) * NR * 3), sn = new Float32Array(sp.length), su = new Float32Array((NS + 1) * NR * 2), si = []; for (let i = 0; i <= NS; i++) for (let j = 0; j < NR; j++) { su.set([i / NS, j / NR], (i * NR + j) * 2); if (i < NS) { const a = i * NR + j, b = i * NR + (j + 1) % NR; si.push(a, b, a + NR, b, b + NR, a + NR); } }
  for (const [k, a, n] of [['position', sp, 3], ['normal', sn, 3], ['uv', su, 2]]) sg.setAttribute(k, new THREE.BufferAttribute(a, n)); sg.setIndex(si); sg.attributes.position.setUsage(THREE.DynamicDrawUsage); sg.attributes.normal.setUsage(THREE.DynamicDrawUsage);
  const stM = mat({ color: 0xffffff, roughness: 0.42, sss: 0x4a5a18, uniforms: { uGl: { value: 0 }, uOp: { value: 0 } }, decl: 'uniform float uGl,uOp;', surf: `float s0=uv.x; vec3 c=mix(vec3(.60,.62,.30),vec3(.27,.46,.07),smoothstep(.12,.7,s0)); c=mix(c,vec3(.50,.16,.10),smoothstep(.35,.0,s0)*.35); c*=.86+.22*vnoise(vec3(s0*9.,uv.y*22.,1.)); s.col=c; s.emit+=c*vec3(1.,.42,.14)*uGl*exp(-(1.-s0)*7.)*1.1; s.rim=.35;` });
  const stem = mesh(sg, stM, { receive: false }); stem.frustumCulled = false; grow.add(stem);
  const lfM = mat({ color: 0xffffff, roughness: 0.40, side: THREE.DoubleSide, sss: 0x5a7a1c, uniforms: { uGl: stM.userData.u.uGl }, decl: 'uniform float uGl;', surf: `float mid=exp(-pow((uv.x-.5)*26.,2.)), vn=pow(1.-abs(fract(uv.y*7.-abs(uv.x-.5)*3.)*2.-1.),6.); vec3 c=mix(vec3(.20,.34,.055),vec3(.50,.62,.17),uv.y*.55+.25*vnoise(p*9.)); c=mix(c,vec3(.62,.66,.30),mid*.6+vn*.18); c=mix(c,vec3(.55,.20,.10),smoothstep(.82,1.,uv.y)*.4); s.col=c; s.emit+=c*vec3(1.,.36,.11)*uGl*exp(-uv.y*2.2)*.9; s.rim=1.;` });
  const lg = leaf(), lv = [0, 1].map(() => { const o = mesh(lg, lfM, {}); grow.add(o); return o; });
  // 芽尖：一粒米
  const bm = fx({ fog: 0, add: false, transparent: false, depthWrite: true, uniforms: { uB: { value: 0 } }, decl: 'uniform float uB;', fs: `float f=max(dot(normalize(vNW),vView),0.); col=mix(vec3(.30,.36,.10)*.4,mix(${HOMEC}*1.5,vec3(1.,.50,.18)*4.2,f*f),uB); a=1.;` }), bud = mesh(new THREE.SphereGeometry(1, 20, 24).scale(0.55, 1.15, 0.55), bm, { cast: false }); grow.add(bud);
  const gm = fx({ fog: 0, uniforms: { uB: { value: 0 }, uR: { value: 1 } }, vdecl: 'uniform float uR;', vs: 'vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), u1=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); mat3 im=transpose(mat3(modelMatrix)); float s2=dot(modelMatrix[0].xyz,modelMatrix[0].xyz); p=im*((rt*position.x+u1*position.y)*uR)/s2;', decl: 'uniform float uB;', fs: `float r=length(vUv-.5)*2.; col=${HOMEC}*(exp(-r*7.)*1.0+exp(-r*3.)*.13)*uB*(1.-smoothstep(.7,1.,r)); a=1.;` }), gl = mesh(new THREE.PlaneGeometry(2, 2), gm, { cast: false, receive: false, cull: false, order: 6 }); grow.add(gl);
  const tipP = V(), q = new THREE.Quaternion(), Y = V(0, 1, 0), M = new THREE.Matrix4();
  return { root, tip: (out = V()) => out.copy(tipP), set({ pos = [0, 0, 0], k = 0, size = 0.034, rot = [0, 0, 1.45], up = [0.1, 1, 0.1], glow = 1, sway = 1, yaw = 0.95 }, c) {
    const S = size / 2, t = c?.t || 0, crack = sm(0, 0.22, k), g = sm(0.16, 0.86, k), op = sm(0.55, 1, k), lit = sm(0.45, 0.72, k) * glow; root.position.copy(pos.isVector3 ? pos : V(...pos)); pit.scale.setScalar(S); pit.rotation.set(...rot); hs[0].rotation.x = 0.060 * crack + 0.055 * g; hs[1].rotation.x = -0.060 * crack - 0.055 * g; pm.userData.u.uGl.value = (0.9 * crack * (1 - 0.65 * g) + 0.15 * lit) * glow; pm.userData.u.uSz.value = S;
    grow.visible = g > 0.001; if (!grow.visible) { tipP.copy(root.position).addScaledVector(V(...up).normalize(), S * 0.6); return; }
    grow.quaternion.copy(q.setFromUnitVectors(Y, V(...up).normalize())).multiply(q.setFromAxisAngle(Y, yaw)); const L = S * 3.5 * (0.12 + 0.88 * g) * smooth(g * 6), hook = lerp(3.0, 0.38, op), sw = 0.05 * sway * Math.sin(t * 2.3) + 0.03 * Math.sin(t * 3.7 + 1); let x = 0, y = -S * 0.1, an = -0.22; const ds = L / NS, C = [];
    for (let i = 0; i <= NS; i++) { const u = i / NS; C.push([x, y, an]); an += (hook * (u ** 3) * 4 + (0.42 - 0.9 * u) * (1 - 0.3 * op) + sw * u * 2) / NS; x += Math.sin(an) * ds; y += Math.cos(an) * ds; }
    for (let i = 0; i <= NS; i++) { const u = i / NS, [cx, cy, a] = C[i], r = S * (0.125 - 0.045 * u) * smooth(g * 4), tx = Math.sin(a), ty = Math.cos(a); for (let j = 0; j < NR; j++) { const b = j / NR * TAU, cb = Math.cos(b), sb = Math.sin(b), o = (i * NR + j) * 3; sn[o] = ty * cb; sn[o + 1] = -tx * cb; sn[o + 2] = sb; sp[o] = cx + sn[o] * r; sp[o + 1] = cy + sn[o + 1] * r; sp[o + 2] = sb * r; } }
    sg.attributes.position.needsUpdate = sg.attributes.normal.needsUpdate = true; const [ex, ey, ea] = C[NS], tx = Math.sin(ea), ty = Math.cos(ea), lk = S * (0.6 + 1.25 * op) * sm(0.4, 0.95, k);
    lv.forEach((o, i) => { const s = i ? -1 : 1, open = lerp(0.10, 1.02, op) + 0.03 * Math.sin(t * 1.9 + i); o.visible = lk > 1e-5; o.scale.setScalar(Math.max(lk, 1e-6)); const e = ea + s * open; o.position.set(ex - tx * S * 0.22, ey - ty * S * 0.22, 0); o.rotation.set(0, 0, 0); o.quaternion.setFromRotationMatrix(M.makeBasis(V(0, 0, s), V(Math.sin(e), Math.cos(e), 0), V(-Math.cos(e) * s, Math.sin(e) * s, 0))); });
    const bs = S * 0.175 * smooth(g * 4), bx = ex + tx * bs * 1.35, by = ey + ty * bs * 1.35; bud.position.set(bx, by, 0); bud.rotation.z = -ea; bud.scale.setScalar(bs); bm.uniforms.uB.value = lit * (1 + 0.06 * Math.sin(t * 5.1)); gl.position.copy(bud.position); gm.uniforms.uB.value = lit; gm.uniforms.uR.value = S * 2.6; stM.userData.u.uGl.value = lit; tipP.set(bx, by, 0).applyQuaternion(grow.quaternion).add(root.position);
  } };
});
