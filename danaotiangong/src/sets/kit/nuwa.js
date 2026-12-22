// 女娲的侧影。
// 她在这部片里只是“星云里看得出的一个人”：一张画在天上的影，有起伏（法线）、有星，不是一具实体。画布只画形，光在着色器里算。
import * as THREE from 'three';
import { fx, mesh } from '../../engine/mat.js';
import { NEBULA, nebulaU } from '../../cast/xingchen.js';
import { V, rng, lerp, smooth } from '../../lib/util.js';

const NEB = NEBULA + /* glsl */`
vec3 dustStars(vec3 q, float f, float k){ vec3 x=q*f, i=floor(x); vec3 o=h33(i); float d=length(fract(x)-.25-.5*o); float m=step(1.-k,h31(i+7.)); return mix(vec3(.7,.85,1.),vec3(1.,.9,.75),o.x)*m*(exp(-d*d*520.)*(1.2+1.4*o.y)+exp(-d*d*60.)*.05)*(.75+.25*sin(uTime*(1.+3.*o.z)+o.x*30.)); }
`;

// —— 画布上的她。画布坐标以手长为 1；(0,0) 是耳前，脸朝左
const HEAD = { x0: -1.15, y0: -1.35, w: 2.6, px: 760 }, BODY = { x0: -3.6, y0: -10.6, w: 15.2, px: 900 };
function pen(R) { const c = document.createElement('canvas'); c.width = c.height = R.px; const g = c.getContext('2d', { willReadFrequently: true }), s = R.px / R.w; g.setTransform(s, 0, 0, -s, -R.x0 * s, R.px + R.y0 * s); g.lineCap = g.lineJoin = 'round'; return [c, g]; }
const curve = (g, P) => { g.moveTo(P[0][0], P[0][1]); for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); } };
const FACE = [[-0.20, 0.72], [-0.33, 0.60], [-0.415, 0.44], [-0.44, 0.30], [-0.432, 0.215], [-0.412, 0.155], [-0.428, 0.10], [-0.468, 0.02], [-0.512, -0.052], [-0.528, -0.082], [-0.515, -0.108], [-0.474, -0.122], [-0.455, -0.138], [-0.458, -0.166], [-0.478, -0.196], [-0.487, -0.216], [-0.472, -0.234], [-0.452, -0.243], [-0.468, -0.256], [-0.474, -0.280], [-0.456, -0.304], [-0.432, -0.322], [-0.430, -0.350], [-0.440, -0.385], [-0.432, -0.425], [-0.395, -0.462], [-0.335, -0.478], [-0.25, -0.462], [-0.165, -0.448], [-0.115, -0.50], [-0.10, -0.62], [-0.115, -0.80], [-0.16, -0.98], [-0.30, -1.12], [-0.55, -1.25]];
const taper = (g, P, w0, w1, n = 26) => { // 由粗到细的一笔
  const Q = []; for (let i = 0; i <= n; i++) { const u = i / n * (P.length - 1), k = Math.min(P.length - 2, Math.floor(u)), f = u - k, a = P[Math.max(0, k - 1)], b = P[k], c = P[k + 1], d = P[Math.min(P.length - 1, k + 2)], h = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f ** 3); Q.push([h(0), h(1)]); }
  const L = [], R = []; Q.forEach((q, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, u = i / n, w = (typeof w0 === 'function' ? w0(u) : lerp(w0, w1, u)) / 2; L.push([q[0] - dy / l * w, q[1] + dx / l * w]); R.push([q[0] + dy / l * w, q[1] - dx / l * w]); }); g.beginPath(); curve(g, L); R.reverse(); g.lineTo(...R[0]); curve2(g, R); g.closePath(); g.fill(); return Q; };
const curve2 = (g, P) => { for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); } };
const TAIL = [[0.05, -3.3], [0.25, -4.4], [0.95, -5.7], [2.3, -6.9], [4.3, -7.6], [6.3, -7.2], [7.6, -5.9], [7.5, -4.4], [6.3, -3.8], [5.3, -4.4], [5.4, -5.3], [6.1, -5.5]];
/** 躯干、蛇尾、手臂 */
function body(g, arm) {
  g.beginPath(); curve(g, [[-0.08, -0.55], [-0.12, -0.95], [-0.42, -1.28], [-0.52, -1.75], [-0.62, -2.12], [-0.50, -2.42], [-0.34, -2.85], [-0.30, -3.3], [-0.42, -3.9], [-0.30, -4.7], [0.3, -5.6]]); g.lineTo(1.5, -5.4); curve2(g, [[1.5, -5.4], [1.05, -4.5], [0.85, -3.7], [0.62, -3.1], [0.62, -2.5], [0.78, -1.9], [0.72, -1.35], [0.40, -1.05], [0.24, -0.75], [0.24, -0.4]]); g.closePath(); g.fill();
  taper(g, TAIL, (u) => (1.28 * (1 - u) ** 0.8 + 0.05) * (0.62 + 0.38 * smooth(u / 0.10)), 0, 60); if (arm) taper(g, arm, 0.46, 0.27, 24);
}
const HAIR = (r, i) => { const a = r(), b = r(); const y0 = 0.62 - 1.0 * a; return [[0.0 + 0.1 * b, 0.55 - 0.55 * a], [0.34 + 0.12 * b, y0], [1.0 + 0.7 * a, 0.42 - 0.9 * a + 0.3 * b], [2.4 + 0.9 * a, 0.75 - 1.0 * a + 0.8 * (b - 0.5)], [4.4 + 1.2 * a, 1.35 - 1.7 * a + 1.2 * (b - 0.5)], [6.8 + 2.4 * b, 0.9 - 2.6 * a + 2.0 * (b - 0.5)], [9.5 + 1.5 * b, 1.8 - 3.0 * a + 2.6 * (r() - 0.5)]]; };
/** 把画好的形（R 通道=形，G=发与尘，B=刻线）算成贴图：rg 法线 b 形 a 发尘 */
function relief(cv, blurs, gain) {
  const n = cv.width, D = cv.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, n, n).data, N = n * n, m = new Float32Array(N), H = new Float32Array(N); for (let i = 0; i < N; i++) m[i] = D[i * 4] / 255;
  const box = (src, r) => { const a = new Float32Array(N), b = new Float32Array(N), w = 1 / (2 * r + 1); for (let y = 0; y < n; y++) { let s = 0; const o = y * n; for (let x = -r; x <= r; x++) s += src[o + Math.min(n - 1, Math.max(0, x))]; for (let x = 0; x < n; x++) { a[o + x] = s * w; s += src[o + Math.min(n - 1, x + r + 1)] - src[o + Math.max(0, x - r)]; } } for (let x = 0; x < n; x++) { let s = 0; for (let y = -r; y <= r; y++) s += a[Math.min(n - 1, Math.max(0, y)) * n + x]; for (let y = 0; y < n; y++) { b[y * n + x] = s * w; s += a[Math.min(n - 1, y + r + 1) * n + x] - a[Math.max(0, y - r) * n + x]; } } return b; };
  for (const [r, w] of blurs) { const b = box(box(m, r), r); for (let i = 0; i < N; i++) H[i] += w * Math.sqrt(Math.max(0, (b[i] - 0.45) / 0.55)) * r; } const g = new Float32Array(N); for (let i = 0; i < N; i++) g[i] = D[i * 4 + 2] / 255; const gb = box(g, 2); for (let i = 0; i < N; i++) H[i] += gb[i] * gain;
  const Hs = box(H, 1), T = new Uint8Array(N * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, nx = Hs[y * n + Math.max(0, x - 1)] - Hs[y * n + Math.min(n - 1, x + 1)], ny = Hs[Math.min(n - 1, y + 1) * n + x] - Hs[Math.max(0, y - 1) * n + x], l = Math.hypot(nx, ny, 1), j = ((n - 1 - y) * n + x) * 4; T[j] = (nx / l * 0.5 + 0.5) * 255; T[j + 1] = (ny / l * 0.5 + 0.5) * 255; T[j + 2] = D[i * 4]; T[j + 3] = D[i * 4 + 1]; }
  const t = new THREE.DataTexture(T, n, n); t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
const cardMat = (tex, R) => fx({
  add: false, depthWrite: false, fog: 0, uniforms: { tT: { value: tex }, uS: { value: V() }, uSC: { value: new THREE.Color(0, 0, 0) }, uSR: { value: 0.5 }, uG: { value: 1 }, uRimK: { value: 1 }, uHk: { value: 1 }, uArm: { value: 1 }, ...nebulaU({ freq: 1.5 }), uCut: { value: -99 } },
  decl: `uniform sampler2D tT; uniform vec3 uS,uSC; uniform float uSR,uG,uRimK,uCut,uHk,uArm; ${NEB}`,
  fs: `vec4 x=texture2D(tT,vUv); float m=smoothstep(.35,.62,x.b); vec2 nn=x.rg*2.-1.; vec3 N=vec3(nn,sqrt(max(0.,1.-dot(nn,nn)))); vec3 q=vec3(vPos.xy,0.); float al; vec3 c=nebulaBody(vec3(q.xy,.7),N,vec3(0.,0.,1.),.5,1.,al);
    float top=smoothstep(-.7,1.,dot(N,normalize(vec3(-.35,.85,.25)))); vec3 l=uS-vWPos; float d=length(l); l/=d; float nl=max(dot(N,normalize(l+vec3(0.,0.,.12)))*.9+.1,0.);
    vec3 b=c*(.12+.55*top)*uRimK+uSC*nl*(uSR*uSR)/(d*d+uSR*uSR*.3)*(c*.5+.11);
    /* 发：一条流动的尘带，沿发丝方向缓缓淌 */
    float wv=vnoise(vec3(q.x*.6-uTime*.2,q.y*.8,3.)); vec2 fq=vec2(q.x*.55-uTime*.22,q.y*3.2+wv*2.2+q.x*.35); float fl=vnoise(vec3(fq,1.))*.6+vnoise(vec3(fq*vec2(2.,3.1),5.))*.4; float st=pow(1.-abs(vnoise(vec3(fq*vec2(.9,4.5),8.))*2.-1.),4.);
    float h=smoothstep(.02,.7,x.a*(.35+1.3*fl)-.05)*smoothstep(11.,3.,q.x+wv*4.)*(1.-m*.8)*uHk*mix(1.,smoothstep(1.4,.5,vPos.x),step(-50.,uCut)); vec3 hc=mix(uNA*.55,uNB*.8,smoothstep(.3,.7,wv))*(.06+.55*fl*fl)+uNC*st*.10; hc+=dustStars(vec3(q.x-uTime*.1,q.y,8.),13.,.20)*1.3+dustStars(vec3(q.x-uTime*.16,q.y,3.),29.,.16)*.6; hc+=uSC*(uSR*uSR)/(d*d+uSR*uSR)*.05*fl;
    float fade=smoothstep(uCut-.45,uCut+.12,vPos.y); fade*=mix(smoothstep(-.70,-.60,vPos.x+step(-.42,vPos.y)),1.,uArm); col=mix(hc,b,m); a=max(m*.985,min(h*1.15,.92))*fade; col*=uG;`,
});
export class Nuwa {
  /** arm：手臂的走向（以头为原点、手长为 1） */
  constructor(arm = [[-0.02, -1.42], [-0.42, -2.0], [-0.72, -2.32], [-1.02, -1.9], [-1.20, -1.2], [-1.15, -0.72], [-1.10, -0.5]]) {
    this.root = new THREE.Group(); this.root.name = 'nuwa'; this.head = new THREE.Group(); const r = rng(7);
    // 身：R 形
    const [cb, b] = pen(BODY); b.globalCompositeOperation = 'lighter'; b.fillStyle = '#f00'; body(b, arm); for (let i = 0; i < 210; i++) { const H = HAIR(r, i); b.beginPath(); b.strokeStyle = `rgba(0,255,0,${0.03 + 0.07 * r()})`; b.lineWidth = 0.03 + 0.16 * r() ** 3; curve(b, H); b.stroke(); }
    // 披帛：从臂弯绕过头后，再飘出去
    for (const [P, w] of [[[[-0.9, -2.2], [-0.2, -2.9], [1.4, -2.6], [2.6, -1.2], [2.3, 0.9], [1.2, 2.1], [2.2, 3.0], [4.6, 2.7], [6.6, 3.3], [9.4, 2.7]], 0.42], [[[0.7, -1.7], [1.8, -3.2], [3.6, -3.0], [5.4, -1.8], [7.4, -2.2], [10.4, -0.9]], 0.36]]) for (let j = 0; j < 12; j++) { b.strokeStyle = `rgba(0,255,0,${0.09 + 0.05 * (j % 3)})`; b.lineWidth = 0.05; b.beginPath(); curve(b, P.map(([x, y], i) => [x + Math.sin(i * 1.3) * w * (j / 11 - 0.5), y + Math.cos(i * 1.7) * w * (j / 11 - 0.5) * 1.6])); b.stroke(); }
    // 头：侧脸、发髻、耳、合着的眼
    const [ch, h] = pen(HEAD); h.globalCompositeOperation = 'lighter'; h.fillStyle = '#f00'; h.beginPath(); curve(h, FACE); h.lineTo(0.55, -1.3); h.lineTo(0.30, -0.9); curve2(h, [[0.30, -0.9], [0.17, -0.62], [0.16, -0.36], [0.30, -0.05], [0.36, 0.25], [0.26, 0.55], [0.02, 0.76], [-0.20, 0.72]]); h.closePath(); h.fill();
    h.beginPath(); h.ellipse(0.02, 0.40, 0.42, 0.40, 0.25, 0, 7); h.fill(); h.beginPath(); h.ellipse(0.20, 0.90, 0.25, 0.20, 0.5, 0, 7); h.fill(); h.beginPath(); h.ellipse(0.02, 0.98, 0.17, 0.13, 0.9, 0, 7); h.fill();
    const dk = (a, w, P) => { h.globalCompositeOperation = 'lighter'; h.strokeStyle = `rgba(0,0,255,${a})`; h.lineWidth = w; h.beginPath(); curve(h, P); h.stroke(); };
    // 刻线（B 通道是“高”，所以这里画的是凸起：眼睑、眉骨、唇、颧、耳）
    dk(0.5, 0.05, [[-0.40, 0.155], [-0.345, 0.185], [-0.27, 0.165], [-0.215, 0.12]]); dk(0.75, 0.075, [[-0.385, 0.075], [-0.33, 0.10], [-0.27, 0.085]]); dk(0.45, 0.05, [[-0.47, -0.205], [-0.43, -0.215], [-0.385, -0.228]]); dk(0.4, 0.05, [[-0.455, -0.275], [-0.42, -0.268], [-0.385, -0.245]]); dk(0.6, 0.03, [[0.015, 0.06], [0.055, 0.12], [0.035, -0.02], [-0.005, -0.10]]); dk(0.35, 0.05, [[-0.50, -0.075], [-0.455, -0.075], [-0.44, -0.105]]);
    // 发丝：从额际向后拢进发髻
    for (let i = 0; i < 90; i++) { const u = i / 89, a = lerp(2.55, -0.55, u), P = [[-0.03 + Math.cos(a) * 0.40, 0.30 + Math.sin(a) * 0.44], [0.06 + Math.cos(a) * 0.30, 0.46 + Math.sin(a) * 0.36], [0.14 + Math.cos(a) * 0.14, 0.74 + Math.sin(a) * 0.12], [0.20, 0.86]]; h.lineWidth = 0.012; h.strokeStyle = `rgba(0,40,${i % 2 ? 230 : 90},.55)`; h.beginPath(); curve(h, P); h.stroke(); }
    for (let i = 0; i < 80; i++) { const H = HAIR(r, i); h.beginPath(); h.strokeStyle = `rgba(0,255,0,${0.05 + 0.08 * r()})`; h.lineWidth = 0.014 + 0.06 * r() ** 3; curve(h, H); h.stroke(); } h.globalCompositeOperation = 'source-over';
    const card = (cv, R, bl, gain, z) => { const t = relief(cv, bl, gain), m = cardMat(t, R), g = new THREE.PlaneGeometry(R.w, R.w).translate(R.x0 + R.w / 2, R.y0 + R.w / 2, 0); const o = mesh(g, m, { cast: false, receive: false, cull: false, order: z }); return o; };
    this.body = card(cb, BODY, [[26, 0.9], [9, 0.5]], 0, 6); this.face = card(ch, HEAD, [[60, 0.75], [22, 0.5], [7, 0.4]], 5.5, 7); this.face.position.z = 0.02; this.head.add(this.face); this.root.add(this.body, this.head); this.mats = [this.body.material, this.face.material]; this.mats[1].uniforms.uCut.value = -0.95;
  }
  /** o: { pos 耳前那一点, scale, tilt 整体倾, nod 头再低多少(弧度), star:[世界点], col, r 光的半径, gain 0..1 显形, rim } */
  set({ pos = [0, 0, 0], scale = 1, tilt = 0, nod = 0, star = [0, 0, 0], col = [0, 0, 0], r = 0.5, gain = 1, rim = 1, arm = 1, hair = 1 } = {}) {
    this.root.position.set(...pos); this.root.scale.setScalar(scale); this.root.rotation.z = tilt; this.head.rotation.z = nod; for (const m of this.mats) { m.uniforms.uS.value.set(...star); m.uniforms.uSC.value.setRGB(...col); m.uniforms.uSR.value = r * scale; m.uniforms.uG.value = gain; m.uniforms.uK.value = smooth(gain * 9); m.uniforms.uRimK.value = rim; m.uniforms.uArm.value = arm; m.uniforms.uHk.value = hair; } this.root.visible = gain > 0.002;
  }
}

/**
 * 女娲的星云手（foshou 的 nebula 质地）补两件事，每次 c.actor('foshou','女娲') 之后调一次，返回 h：
 *  1. 手前的星尘跟着骨头走（点云没有更新蒙皮的逆绑定矩阵，手一离开原点星尘就飞到别处）
 *  2. 垫一层暗底，天幕的泥金缝不会从手背里透出来
 */
export function nuwaHand(h, dense = 0.97) {
  if (h.dust && !h.dust.userData.bound) { const o = h.dust, up = o.updateMatrixWorld; o.userData.bound = true; o.updateMatrixWorld = function (f) { up.call(this, f); this.bindMatrixInverse.copy(this.matrixWorld).invert(); }; }
  if (h.neb && !h.neb.userData.block) { const s = h.neb.children.find((x) => x.isSkinnedMesh && x.isMesh), m = fx({ add: false, transparent: true, depthWrite: false, bake: true, fog: 0, uniforms: { uFade: h.sk.uFade, uNk: h.nu.uNk, uDn: { value: dense } }, decl: 'uniform float uFade,uDn; uniform vec4 uNk;', fs: 'col=vec3(.004,.006,.014); a=uDn*uNk.x*(uFade>0.?smoothstep(-.42,-.42+uFade*.6,vPos.y):1.);' }); const b = new THREE.SkinnedMesh(s.geometry, m); b.bind(h.skel, new THREE.Matrix4()); b.frustumCulled = false; b.castShadow = b.receiveShadow = false; b.renderOrder = 7.5; h.neb.add(b); h.neb.userData.block = m; }
  return h;
}
