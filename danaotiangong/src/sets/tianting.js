// 天庭全貌（2-4）：一圈套一圈的白金光城，像一朵托在光里的九重莲座。中心最高处是凌霄殿，城底一朵倒垂的莲蓬，金箍棒的尖头就顶在它的正中。
// 原点＝最外一环的圆心。城的一切（环、楼、莲瓣、桥、天舟）共用一个材质，靠 bake.y 的编号分质感；被顶那一下的颤动在顶点着色器里由圆心向外传。
import * as THREE from 'three';
import { defineSet } from '../engine/registry.js';
import { mat, fx, mesh } from '../engine/mat.js';
import { makeSky } from '../engine/sky.js';
import { V, clamp, lerp, rng, TAU } from '../lib/util.js';
import { Geo, box, lathe, sweep, grid, M4, memo } from './kit/arch/prim.js';

const SUN = [0.0, 0.13, -1];
export const LOOK = {
  key: { dir: [-0.75, 0.5, 0.18], col: 0xffe6b8, int: 4.4 }, fill: { dir: [0.8, 0.1, 0.5], col: 0x7fb0f4, int: 0.6 }, hemi: { sky: 0xc4dafc, gnd: 0xf4c884, int: 0.62 }, env: { id: 'tian', k: 0.6 },
  fog: { col: 0xb4cce4, sun: [0.34, 0.28, 0.16], dir: SUN, dens: 0.00008, hk: 0, hy: 0, max: 0.9 }, rim: { col: 0xfff0d0, int: 0.8, dir: [0, 0.6, -1], p: 3 }, bg: 0xe8e4da,
  post: { exposure: 1.5, bloom: 0.55, bloomThr: 1.5, bloomWide: 0.35, bloomTint: [1, 0.93, 0.78], sat: 1.3, con: 1.28, vig: 0.25, grain: 0.02 },
};
/** 九环：[半径, 半宽, 高]，由外到内 */
export const RINGS = [[1000, 34, 0], [868, 40, 26], [728, 42, 62], [590, 42, 108], [456, 42, 164], [330, 40, 232]];
export const BOTTOM = [0, -420, 0];         // 城底正中：棒尖顶上去的一点
const PY = (y) => 224 + (y - 224) * 1.4; // 垂莲往下拉长，好让外环挡不住它
const M = { wall: 0, roof: 1, jade: 2, gold: 3, petal: 4, under: 5, ship: 6, win: 7, sail: 8 };

// —— 小楼：台基 + 墙身 + 翘角庑殿顶；一座约百来个三角
function roofLow(G, A, B, H, rd, y0, nu = 4) {
  const L = [0, 0.42, 1], P = (sx, u, v, side) => { const a = lerp(A, rd, v), b = lerp(B, 0, v), lift = 0.16 * H * Math.pow(Math.abs(u), 3) * (1 - v) ** 2, y = y0 + H * Math.pow(v, 1.45) + lift; return side ? V(sx * a, y, u * b) : V(u * a, y, sx * b); };
  for (const side of [0, 1]) for (const s of [1, -1]) for (let j = 0; j < 2; j++) for (let i = 0; i < nu; i++) {
    const u0 = (i / nu) * 2 - 1, u1 = ((i + 1) / nu) * 2 - 1, a = P(s, u0, L[j], side), b = P(s, u1, L[j], side), c = P(s, u1, L[j + 1], side), d = P(s, u0, L[j + 1], side), n = V().crossVectors(b.clone().sub(a), d.clone().sub(a)); if (n.lengthSq() < 1e-8) n.set(0, 1, 0); n.normalize(); if (n.y < 0) n.negate();
    const flat = (p, w) => G.v(p.x, p.y, p.z, n.x, n.y, n.z, side ? p.z : p.x, w * H * 1.3, 1, M.roof, side ? B : A, H), q = [flat(a, L[j]), flat(b, L[j]), flat(c, L[j + 1]), flat(d, L[j + 1])]; const cr = V().crossVectors(b.clone().sub(a), c.clone().sub(a)).dot(n) >= 0; cr ? G.q(q[0], q[1], q[2], q[3]) : G.q(q[0], q[3], q[2], q[1]);
  }
  G.add(box(A * 2, 0.04 * H, B * 2, 0, M.under), M4(0, y0, 0)); if (rd > 0) G.add(box(rd * 2, 0.16 * H, 0.10 * H, 0, M.gold), M4(0, y0 + H * 1.03, 0));
}
const bx = (G, w, h, d, x, y, z, m) => G.add(box(w, h, d, 0, m), M4(x, y, z));
const hallLow = (tiers = 1, A = 9, B = 6) => memo(`ting|${tiers}|${A}|${B}`, () => { const G = new Geo(); bx(G, A * 2.7, 2.4, B * 3, 0, 1.2, 0, M.jade); let y = 2.4, a = A, b = B; for (let i = 0; i < tiers; i++) { const h = i ? 3.4 : 5.6; bx(G, a * 2, h, b * 2, 0, y + h / 2, 0, M.wall); y += h; const last = i === tiers - 1; roofLow(G, a * 1.42, b * 1.5, last ? 5.6 : 3.4, a * 0.62, y - 0.4); y += last ? 5 : 1.9; a *= 0.76; b *= 0.74; } return G; });
const towerLow = () => memo('tower', () => { const G = new Geo(); let y = 0, r = 4.6; G.add(lathe([[7, 0], [7, 2.2], [0.001, 2.2]], 8, { facet: true, mode: M.jade })); y = 2.2; for (let i = 0; i < 6; i++) { G.add(lathe([[r, y], [r, y + 3.8]], 8, { facet: true, mode: M.wall })); G.add(lathe([[r * 1.62, y + 3.9], [r * 1.1, y + 4.8], [r * 0.8, y + 5.6]], 8, { facet: true, mode: M.roof })); G.add(lathe([[r * 0.9, y + 3.6], [r * 1.62, y + 3.9]], 8, { facet: true, mode: M.under })); y += 5.2; r *= 0.88; } G.add(lathe([[0.9, 0], [1.2, 1.2], [0.3, 3], [0.001, 9]], 6, { mode: M.gold }), M4(0, y, 0)); return G; });
const gateLow = () => memo('gateL', () => { const G = new Geo(); for (const s of [1, -1]) { bx(G, 7, 15, 9, s * 11, 7.5, 0, M.jade); G.add(hallLow(1, 4.4, 4), M4(s * 11, 14, 0)); } bx(G, 15, 6, 6.5, 0, 12.4, 0, M.jade); G.add(hallLow(2, 8, 4.4), M4(0, 14.6, 0)); return G; });
/** 莲瓣：根在原点，向 +Z 伸出并向上翘 */
const petalGeo = () => memo('petal', () => grid(6, 9, (u, v) => { const w = Math.pow(Math.sin(Math.PI * Math.pow(clamp(v * 0.94 + 0.06), 0.72)), 0.8) * (1 - 0.15 * v), x = (u - 0.5) * 2 * w * 0.5, z = 1.0 * Math.sin(v * 1.25) , y = -0.34 + 0.42 * v * v + 0.30 * v * v * v + 0.55 * x * x * (1 - v * 0.5); return { p: V(x, y, z), u: [(u - 0.5) * 2, v], ao: 0.55 + 0.45 * v }; }, { mode: M.petal }));
/** 白色的小天舟 */
const boatGeo = () => memo('boatW', () => { const G = new Geo(); G.add(grid(8, 4, (u, v) => { const a = (v * 2 - 1) * Math.PI / 2, b = 2.6 * Math.pow(Math.sin(Math.PI * (0.12 + u * 0.88)), 0.8), k = 6 * Math.pow(Math.abs(u - 0.45) * 1.7, 3); return { p: V(Math.sin(a) * b, k + 3.2 * (1 - Math.cos(a)), lerp(-12, 13, u)), u: [u * 25, v], ao: 1 }; }, { mode: M.ship, flip: true })); for (const [z, hh, w] of [[2.4, 13, 9.5], [8, 8, 6]]) { G.add(grid(5, 5, (u, v) => { const ww = w * (0.72 + 0.42 * Math.sin(v * 2.2)) * (1 - 0.28 * v * v), x = (u - 0.5) * ww; return { p: V(x, 5 + v * hh, z + 1.5 * (1 - (u * 2 - 1) ** 2) * Math.sin(v * 2.4)), u: [u * 2 - 1, v], ao: 1 }; }, { mode: M.sail, hs: [1, 1] })); bx(G, 0.35, hh + 4, 0.35, 0, 4 + hh / 2, z - 0.4, M.gold); } G.add(box(0.5, 0.9, 27, 0, M.gold), M4(0, 5.6, 0.5, 0, 1, 0.3, 0.55)); bx(G, 3.2, 2.6, 5, 0, 5, -7.5, M.wall); { const q = new Geo(); roofLow(q, 2.6, 3.4, 1.6, 0.6, 6.3, 2); G.add(q, M4(0, 0, -7.5)); } bx(G, 1.1, 1.1, 1.1, 0, 7.4, 13.4, M.win); return G; });

const SURF = /* glsl */`
  float m=bk.y; float sh=.5+.5*n.y; vec3 IV=vec3(.86,.83,.77), GD=vec3(.90,.56,.15), CO=vec3(.52,.62,.80); s.rim*=.6;
  float big=vnoise(wp*.013); 
  if(m<.5){ float k=lod(.5); float x=abs(fract(uv.x*.38)-.5)*2.; float col=smoothstep(.62,.72,x); float wy=uv.y/max(bk.w,.1); float win=(1.-col)*smoothstep(-.75,-.55,wy)*(1.-smoothstep(.45,.6,wy)); s.col=mix(IV*.92,IV*1.1,col*k); s.col=mix(s.col,vec3(.50,.42,.30),win*mix(.35,.8,k)); s.emit+=vec3(1.,.80,.46)*win*mix(.18,.55,k)*uGlow; s.col=mix(s.col,GD,smoothstep(.72,.86,wy)*.8); s.rough=.6; }
  else if(m<1.5){ float k=lod(.8); float x=abs(fract(uv.x*.8)-.5)*2.; s.col=mix(vec3(.80,.52,.17),vec3(.92,.72,.36),smoothstep(0.,1.,uv.y/max(bk.w*1.3,.1)))*(.86+.24*big); s.col*=mix(1.,.72+.4*(1.-x*x),k); s.h=(1.-x*x)*.18*k; s.metal=.35; s.rough=.36; s.col=mix(s.col,GD*1.1,smoothstep(.10,.0,uv.y/max(bk.w,.1))*.7); }
  else if(m<2.5){ float k=lod(.12); float a=atan(p.x,p.z); float ln=smoothstep(.46,.5,abs(fract(uv.y*.16)-.5)); s.col=IV*(.96+.12*big); s.col=mix(s.col,GD*.95,ln*.55*k); s.rough=.42; s.sss=vec3(.18,.16,.12); }
  else if(m<3.5){ s.col=GD; s.metal=.85; s.rough=.32; s.emit+=GD*.10*uGlow; }
  else if(m<4.5){ float v=uv.y; float e=smoothstep(.80,.98,abs(uv.x))+smoothstep(.93,1.,v); float ve=pow(abs(sin(uv.x*9.+v*1.5*sign(uv.x))),12.)*(1.-v)*lod(1.); s.col=mix(vec3(.88,.80,.66),vec3(.93,.92,.88),smoothstep(.0,.8,v)); s.col=mix(s.col,GD*1.15,clamp(e,0.,1.)*.85); s.col=mix(s.col,GD,ve*.35); s.metal=clamp(e,0.,1.)*.5; s.rough=.38; s.sss=vec3(.42,.34,.22); s.emit+=vec3(1.,.86,.62)*(1.-v)*.16*uGlow; }
  else if(m<5.5){ float a5=atan(p.x,p.z); float ln5=smoothstep(.42,.5,abs(fract(a5*7.639+length(p.xz)*.004)-.5))*lod(.05); s.col=mix(IV*.62,GD*.9,.25+.5*ln5); s.rough=.5; s.emit+=vec3(1.,.80,.46)*(.08+.10*ln5)*uGlow; }
  else if(m<6.5){ s.col=vec3(.62,.60,.56)*(.8+.4*vnoise(p*.6)); s.rough=.5; s.sss=vec3(.3,.28,.22); }
  else if(m<7.5){ s.col=vec3(1.); s.emit+=vec3(1.,.92,.75)*5.; }
  else { float k=lod(1.); float bt=smoothstep(.40,.5,abs(fract(uv.y*6.)-.5))*k; float ed=smoothstep(.86,.94,max(abs(uv.x),abs(uv.y*2.-1.))); s.col=mix(vec3(.93,.89,.80),GD,max(bt*.75,ed)); s.rough=.6; s.emit+=vec3(1.,.90,.72)*.16; }
  float tq=uTap.x-length(wp.xz)/uTap.z; s.emit+=vec3(1.,.80,.42)*exp(-abs(tq)*(tq>0.?5.:26.))*step(0.,uTap.x)*exp(-uTap.x*.9)*1.5; // 被顶那一下：一圈金光从城底往外荡
  s.col=mix(s.col*mix(CO*1.15,vec3(1.),clamp(sh*1.35,0.,1.)),s.col,.35);
`;
const VDECL = 'uniform vec4 uTap; uniform float uFlyT;';
const TAP = 'float tau=uTap.x-length(w0.xz)/uTap.z; if(tau>0.) dy=uTap.y*exp(-tau*2.6)*sin(tau*15.)*(1.-exp(-tau*20.));';
const VERT = `vec3 w0=wp0; float dy=0.; ${TAP} p.y+=dy/max(length(vec3(modelMatrix[1])),1e-3)
#ifdef USE_INSTANCING
  /max(length(instanceMatrix[1].xyz),1e-3)
#endif
;`;

defineSet('tianting', (stage) => {
  const T0 = performance.now(), root = new THREE.Group(), city = new THREE.Group(), R = rng(9);
  stage.defEnv('tian', { top: 0xdfe8f2, mid: 0xfff3df, bot: 0xd8c39a, gain: 1.0, soft: [{ dir: [-0.5, 0.7, 0.4], col: 0xfff6e6, int: 4, size: 0.5 }, { dir: SUN, col: 0xffe8c0, int: 5, size: 0.35 }] });
  const sky = makeSky(stage, { top: 0x1f5fb0, mid: 0xb9d6f0, bot: 0xffe6b4, midH: 0.34, stars: 6000, starK: 1, seed: 5, sun: { dir: SUN, col: 0xfff3da, int: 5, size: 0.0001, halo: 2.2 }, nebula: { c1: 0x3f86ab, c2: 0x7a5a9e, c3: 0xf6e2b8, c4: 0x6a7ab0, c5: 0x2f6f7a, base: 0x010208, band: [-0.5, 1, 0.45], width: 0.4, amount: 1.4, dust: 0.9, scale: 1.6, fill: 0.15, rim: 1, cores: [[0.15, 1, -0.1, 1.1, 0.6], [-0.75, 0.5, -0.6, 0.6, 0.4], [0.6, 0.5, 0.7, 0.6, 0.5]] } });
  root.add(sky.root, city);
  const u = { uGlow: { value: 1 }, uTap: { value: new THREE.Vector4(-1, 0, 900, 0) }, uFlyT: { value: 0 } };
  const mt = mat({ color: 0xffffff, bake: true, side: THREE.DoubleSide, decl: 'uniform float uGlow; uniform vec4 uTap;', vdecl: VDECL, vert: VERT, uniforms: u, surf: SURF, rim: 0.6 });
  const G = new Geo(), inst = {}, put = (k, m) => (inst[k] ??= []).push(m);
  // —— 环：玉台 + 底面 + 外沿莲瓣 + 楼阁
  const place = (r, a, y, s, face = 1, sy = s) => M4(Math.sin(a) * r, y, Math.cos(a) * r, face > 0 ? a : a + Math.PI, s, sy, s);
  RINGS.forEach(([r, w, y], i) => {
    const seg = Math.max(72, Math.round(r / 7)); 
    G.add(lathe([[r - w, y - 9], [r - w * 0.5, y - 17], [r + w * 0.55, y - 15], [r + w * 1.06, y - 5], [r + w * 1.08, y], [r + w, y + 3], [r + w * 0.94, y + 3], [r + w * 0.94, y], [r - w * 0.94, y], [r - w * 0.94, y + 3], [r - w, y + 3], [r - w, y - 9]], seg, { mode: M.jade, sharp: 30 }));
    G.add(lathe([[r + w * 1.09, y - 1.2], [r + w * 1.14, y + 0.6], [r + w * 1.09, y + 2.2]], seg, { mode: M.gold }));
    const np = Math.round((TAU * r) / (i < 2 ? 46 : 38)); for (let k = 0; k < np; k++) { const a = ((k + 0.5) / np) * TAU, S = (TAU * r) / np * 1.35; put('petal', M4(Math.sin(a) * (r + w * 0.55), y - 4, Math.cos(a) * (r + w * 0.55), a, S * 1.0, S * 0.95, S)); }
    // 楼：外排沿、内排；八方大门阙；四隅高塔
    const n8 = 8; for (let k = 0; k < n8; k++) { const a = (k / n8) * TAU; put('gate', place(r + w * 0.15, a, y, i > 3 ? 1.15 : 1.35)); const b = a + TAU / 16; for (const s of [-1, 1]) put('tower', place(r + w * 0.1, b + (s * 16) / r, y, 1.25 + 0.3 * R())); put('hall3', place(r - w * 0.1, b, y, 1.15)); }
    const gap = 30, nb = Math.round((TAU * r) / gap); for (let k = 0; k < nb; k++) { const a = (k / nb) * TAU, near = Math.abs(((a / TAU) * 16 + 0.5) % 1 - 0.5) * (TAU * r) / 16; if (near < 26) continue; const q = R(); put(q < 0.62 ? 'hall1' : 'hall2', place(r + w * 0.36, a, y, 0.92 + 0.16 * R())); if (q > 0.35) put('hall1', place(r - w * 0.42, a + 0.4 * gap / r, y, 0.8 + 0.2 * R(), -1)); if (q > 0.93) put('tower', place(r - 2, a, y, 0.8 + 0.4 * R())); }
    // 飞桥：内环接外环
    if (i) { const [r0, w0, y0] = RINGS[i - 1]; for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU, p = []; for (let j = 0; j <= 8; j++) { const v = j / 8, rr = lerp(r + w * 0.95, r0 - w0 * 0.95, v); p.push(V(Math.sin(a) * rr, lerp(y, y0, v) + 9 * Math.sin(v * Math.PI), Math.cos(a) * rr)); } G.add(sweep([[-6, 0], [6, 0], [6, 2.4], [5, 2.4], [5, 1.2], [-5, 1.2], [-5, 2.4], [-6, 2.4]], p, { mode: M.jade })); } }
  });
  // —— 中央：四重圆台托起凌霄殿
  const top = [[236, 262], [178, 306], [124, 356], [78, 412]]; top.forEach(([r, y], i) => {
    const y0 = i ? top[i - 1][1] : 232; G.add(lathe([[r * 0.9, y0 - 16], [r * 0.93, y - 14], [r * 1.04, y - 7], [r * 1.05, y], [r * 1.05, y + 2.4], [r * 1.02, y + 2.4], [r * 1.02, y], [0.01, y]], 96, { mode: M.jade, sharp: 30 })); G.add(lathe([[r * 1.055, y - 1.6], [r * 1.075, y + 0.4], [r * 1.055, y + 2]], 96, { mode: M.gold }));
    const np = Math.round((TAU * r) / 27); for (let k = 0; k < np; k++) { const a = ((k + 0.5) / np) * TAU, S = (TAU * r) / np * 1.35; put('petal', M4(Math.sin(a) * r * 0.99, y - 6, Math.cos(a) * r * 0.99, a, S)); }
    if (i < 3) { const n = Math.round((TAU * r) / 27); for (let k = 0; k < n; k++) { const a = (k / n) * TAU, c4 = Math.round((k / n) * 8 * 1e3) / 1e3 % 1; put(k % 4 === 0 ? 'tower' : k % 2 ? 'hall2' : 'hall3', place(r * 0.86, a, y, 0.95 + (k % 4 === 0 ? 0.35 : 0) + i * 0.05)); } }
  });
  G.add(hallLow(3, 13, 9), M4(0, 412, 0, 0, 3.1)); for (const s of [1, -1]) { G.add(towerLow(), M4(s * 58, 412, 6, 0, 1.7)); G.add(hallLow(2), M4(s * 44, 412, 34, 0, 0.9)); } G.add(gateLow(), M4(0, 412, 62, 0, 0.8));
  // —— 城底：倒垂的莲蓬，三重仰莲收到一枚金脐
  G.add(lathe([[0.01, -236], [5, -233], [9, -224], [7, -215], [16, -205], [44, -186], [96, -146], [168, -92], [236, -34], [270, 20], [296, 120], [292, 224]].map(([r, y]) => [r, PY(y)]), 96, { mode: M.under, sharp: 60 })); G.add(lathe([[0.01, -238], [6, -235], [10, -226], [7.5, -216], [12, -208]].map(([r, y]) => [r, PY(y)]), 32, { mode: M.gold }));
  for (const [r, y, n, S, tl] of [[34, -186, 12, 62, 0.75], [92, -140, 20, 78, 0.62], [168, -86, 28, 92, 0.5], [236, -22, 36, 100, 0.4], [282, 74, 44, 96, 0.3], [292, 160, 48, 86, 0.25]]) for (let k = 0; k < n; k++) { const a = ((k + (n % 8 ? 0.5 : 0)) / n) * TAU; const mm = new THREE.Matrix4().makeRotationY(a).setPosition(Math.sin(a) * r * 0.8, PY(y), Math.cos(a) * r * 0.8).multiply(new THREE.Matrix4().makeRotationX(-tl * 0.6)).multiply(new THREE.Matrix4().makeScale(S * 0.66, S * 1.15, S * 1.1)); put('petal', mm); }
  city.add(mesh(G.build(), mt, { cast: false, receive: false }));
  const lib = { petal: petalGeo(), gate: gateLow(), tower: towerLow(), hall1: hallLow(1), hall2: hallLow(2, 8, 5.4), hall3: hallLow(3, 10, 7) };
  for (const k in inst) { const im = mesh(lib[k].build(), mt, { count: inst[k].length, cast: false, receive: false }); inst[k].forEach((q, i) => im.setMatrixAt(i, q)); city.add(im); }
  // —— 光环：城外一圈一圈极薄的光尘，像土星环
  const halo = mesh(new THREE.RingGeometry(1080, 1900, 160, 1), fx({ add: false, side: THREE.DoubleSide, fog: 0.4, decl: 'uniform float uH;', uniforms: { uH: { value: 1 } }, fs: `float r=length(vPos.xy); float q=(r-1080.)/820.; float b=.5+.5*sin(r*.055); float b2=vnoise(vec3(r*.09,1.,3.)); float gp=smoothstep(.02,.05,abs(q-.42))*smoothstep(.01,.03,abs(q-.71)); a=smoothstep(0.,.05,q)*(1.-smoothstep(.75,1.,q))*(.25+.75*b2)*(.5+.5*b)*gp*uH; float an=atan(vPos.y,vPos.x); float sp=pow(vnoise(vec3(vPos.xy*.16,0.)),7.)*4.; col=mix(vec3(1.,.93,.78),vec3(.95,.84,.60),b2)*(.95+sp); a*=.8*smoothstep(.015,.10,abs(cameraPosition.y+6.)/length(cameraPosition));` }), { cast: false, receive: false, order: 1 }); halo.rotation.x = -Math.PI / 2; halo.position.y = -6; city.add(halo);
  // —— 背光：凌霄殿背后一轮极大的圆光，细金圈套着细金圈，光芒一根根散出去
  const glory = mesh(new THREE.CircleGeometry(1500, 128), fx({ fog: 0, uniforms: { uH: { value: 1 } }, decl: 'uniform float uH;', fs: `float r=length(vPos.xy)/1500., an=atan(vPos.y,vPos.x); float rg=0.; rg+=exp(-pow((r-.40)*110.,2.))+.8*exp(-pow((r-.43)*160.,2.))+.55*exp(-pow((r-.62)*140.,2.))+.35*exp(-pow((r-.645)*200.,2.)); float pt=abs(sin(an*18.)); float pet=smoothstep(.018,.0,abs(r-.485-.085*sqrt(pt)))*.40; float ray=pow(vnoise(vec3(cos(an)*9.,sin(an)*9.,uTime*.05)),2.)*1.5+.35; float gl=exp(-r*r*7.)*.55+exp(-r*3.2)*.55; col=vec3(1.,.84,.50)*(rg+pet)*(1.-smoothstep(.5,.95,r))*.62+vec3(1.,.90,.70)*gl*(.5+.7*ray); col*=uH*(1.-smoothstep(.7,1.,r)); a=1.;` }), { cast: false, receive: false, order: 1 }); glory.position.set(0, 430, -1300); city.add(glory);
  // —— 往来天舟：沿着各环之间的圆弧航行
  const NB = 150, boats = mesh(boatGeo().build(), mt, { count: NB, cast: false, receive: false }), bo = Array.from({ length: NB }, (_, i) => { const lane = i % 7, r = [1090, 1230, 935, 800, 1420, 1650, 520][lane] + R.range(-24, 24); return { r, y: R.range(18, 110) + (lane === 6 ? 190 : lane === 2 ? 40 : 0) - (lane > 3 && lane < 6 ? 60 : 0), a: R() * TAU, w: (lane % 2 ? 1 : -1) * R.range(16, 30) / r, s: R.range(0.8, 1.5) }; }); city.add(boats);
  const glints = mesh(new THREE.PlaneGeometry(2, 2), fx({ vs: `vec4 c0=toWorld(vec3(0.)); vec3 vw=cameraPosition-c0.xyz; float d=length(vw); vw/=d; vec3 S=normalize(cross(vec3(0.,1.,0.),vw)), T=cross(vw,S); float R=max(7.,2.6*2.*d/(projectionMatrix[1][1]*uRes.y)); vec3 w1=c0.xyz+S*position.x*R+T*position.y*R; p=(inverse(modelMatrix*instanceMatrix)*vec4(w1,1.)).xyz;`, fs: 'float d=length(vUv*2.-1.); col=vec3(1.,.90,.68)*(exp(-d*d*9.)*3.+exp(-d*3.)*.25*(1.-d)); a=step(d,1.);', fog: 0 }), { count: NB, cast: false, receive: false, order: 3 }); city.add(glints);
  // —— 金箍棒：一道金线，尖头带一圈白热
  const rodM = mat({ color: 0xd9a441, metalness: 0.9, roughness: 0.3, decl: 'uniform float uHot;', uniforms: { uHot: { value: 1 } }, surf: 's.rim=0.; float y=fract(wp.y*.02-uTime*0.); s.emit+=vec3(1.,.74,.30)*uHot*(.55+.5*smoothstep(.985,1.,p.y+.5));' });
  const rod = mesh(new THREE.CylinderGeometry(1, 1, 1, 24, 1), rodM, { cast: false }), tip = mesh(new THREE.SphereGeometry(1, 24, 14), rodM, { cast: false }); root.add(rod, tip);
  // —— 太空段：掠过的水球与星（只在前三秒用）
  const space = new THREE.Group(); root.add(space);
  const drops = mesh(new THREE.IcosahedronGeometry(1, 4), mat({ color: 0x0b3a48, roughness: 0.06, metalness: 0.1, rim: 2.4, surf: `float f=pow(1.-clamp(dot(n,normalize(cameraPosition-wp)),0.,1.),2.5); s.col=mix(vec3(.01,.07,.10),vec3(.05,.35,.40),f); vec3 q=refract(normalize(wp-cameraPosition),n,.75); float st=pow(vnoise(q*22.),14.)*30.; float nb=fbm3(q*2.3+3.); s.emit+=mix(vec3(.01,.10,.14),vec3(.10,.42,.46),smoothstep(.35,.75,nb))*.55+vec3(.7,.9,1.)*st+vec3(.35,.8,.85)*f*.7;`, vert: 'float k=vnoise(position*2.+wp0*.2+uTime*1.5)-.5; p+=normal*k*.16;' }), { count: 70, cast: false, receive: false }); space.add(drops);
  const dp = Array.from({ length: 70 }, (_, i) => { const a = R() * TAU, r = i < 6 ? R.range(5, 9) : R.range(8, 46); return { x: Math.cos(a) * r, z: Math.sin(a) * r, y: R.range(-30, 260), s: (i < 6 ? R.range(1.2, 3) : R.range(0.4, 6) * (r > 18 ? 1.4 : 0.6)) }; }); dp.forEach((o, i) => drops.setMatrixAt(i, M4(o.x, o.y, o.z, 0, o.s)));
  const NS = 3200, st = mesh(new THREE.PlaneGeometry(2, 2), fx({ iid: false, uniforms: { uS: { value: new THREE.Vector4(0, 10, 1, 0) } }, vdecl: 'uniform vec4 uS; varying vec3 vS;', decl: 'varying vec3 vS;', vs: `vec3 o=instanceMatrix[3].xyz; float y=mod(o.y-uS.x,600.)-120.+uS.x; vec3 A=vec3(o.x,y,o.z), B=A+vec3(0.,uS.y,0.); vec3 mid=.5*(A+B); vec3 vw=normalize(cameraPosition-mid); vec3 S=normalize(cross(vec3(0.,1.,0.),vw)+1e-4); float d=length(cameraPosition-mid); float R=max(.013*instanceMatrix[0].x,.9*d/(projectionMatrix[1][1]*uRes.y)); p=mid+S*position.x*R+vec3(0.,1.,0.)*position.y*(uS.y*.5+R)-o; p/=1.; vS=vec3(instanceMatrix[1].x,smoothstep(3.,14.,d)*uS.z,0.);`, fs: 'vec2 q=vUv*2.-1.; float g=exp(-q.x*q.x*5.)*(1.-smoothstep(.2,1.,abs(q.y))); col=mix(vec3(.7,.85,1.),vec3(1.,.9,.7),vS.x)*g*vS.y*4.5; a=1.;', fog: 0 }), { count: NS, cast: false, receive: false, order: 2 });
  for (let i = 0; i < NS; i++) { const a = R() * TAU, r = 6 + 120 * Math.pow(R(), 0.8), m = new THREE.Matrix4(); m.elements[12] = Math.cos(a) * r; m.elements[13] = R() * 600; m.elements[14] = Math.sin(a) * r; m.elements[0] = 0.6 + R() * R() * 5; m.elements[1] = 0; m.elements[4] = R(); m.elements[5] = 1; m.elements[10] = 1; st.setMatrixAt(i, m); } space.add(st);

  const C = (h) => new THREE.Color(h), day = { top: sky.u.uTop.value.clone(), mid: sky.u.uMid.value.clone(), bot: sky.u.uBot.value.clone(), sun: sky.u.uSunCol.value.clone() }, NT = { top: C(0x03060f), mid: C(0x0b1a30), bot: C(0x04101a) };
  let O; const mm = new THREE.Matrix4();
  const set = {
    root, look: LOOK, sky, city, anchors: { bottom: V(...BOTTOM), lingxiao: V(0, 412, 0), top: V(0, 470, 0) }, cams: { '2-4': { burst: { p: [70, -455, 640], l: [0, -160, 0], fov: 56 }, hit: { p: [160, -60, 1800], l: [0, 20, 0], fov: 41 }, end: { p: [260, 350, 2060], l: [0, 46, 0], fov: 37.5 } } },
    reset() { O = { mode: 'city', tap: -1, tapAmp: 5, tip: -400, rodR: 4.5, hot: 1.4, fly: 0, warp: 0, glow: 1.5, y: 0, rod: 1, glory: 1 }; },
    /** mode 'space' 太空段（y 为镜头高度，warp 星光拉丝长度米） | 'city'；tip 棒尖高度；tap 顶上去之后过了几秒 */
    set(q, c) { Object.assign(O, q); if (O.mode === 'space') c.look({ key: { dir: [0.4, 0.5, 0.6], col: 0xcfe4ff, int: 1.6 }, fill: { int: 0.2 }, hemi: { sky: 0x3f6a90, gnd: 0x101820, int: 0.4 }, env: { id: 'studio', k: 0.3 }, fog: { col: 0x04101c, sun: [0, 0, 0], dens: 0.004, max: 1 }, rim: { col: 0x9fdcff, int: 1 }, bg: 0x02040a, post: { exposure: 1, bloom: 0.8, bloomThr: 0.9, bloomTint: [1, 1, 1], sat: 1.15, con: 1.08, vig: 0.4 } }); },
    commit(t) {
      const sp = O.mode === 'space'; city.visible = !sp; space.visible = sp; const N = sp ? NT : day; sky.u.uTop.value.copy(N.top); sky.u.uMid.value.copy(N.mid); sky.u.uBot.value.copy(N.bot); sky.u.uSunCol.value.copy(day.sun).multiplyScalar(sp ? 0 : 1); sky.u.uNebK.value = sp ? 1.9 : 0; sky.u.uStarK.value = sp ? 1.2 : 0;
      rod.visible = tip.visible = !!O.rod; rod.scale.set(O.rodR, 3000, O.rodR); rod.position.set(0, O.tip - 1500, 0); tip.scale.set(O.rodR, O.rodR * 0.8, O.rodR); tip.position.set(0, O.tip, 0); rodM.userData.u.uHot.value = O.hot;
      u.uTap.value.set(O.tap, O.tapAmp, 1100, 0); u.uGlow.value = O.glow; glory.material.uniforms.uH.value = O.glory; if (sp) { st.material.uniforms.uS.value.set(O.y, O.warp, 1, 0); return; }
      bo.forEach((b, i) => { const a = b.a + b.w * (t + 20), y = b.y + Math.sin(t * 0.6 + i) * 2; mm.compose(V(Math.sin(a) * b.r, y, Math.cos(a) * b.r), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), a + (b.w > 0 ? Math.PI / 2 : -Math.PI / 2)), V(b.s, b.s, b.s)); boats.setMatrixAt(i, mm); glints.setMatrixAt(i, mm); }); boats.instanceMatrix.needsUpdate = glints.instanceMatrix.needsUpdate = true;
    },
  };
  console.log(`# 构建 tianting ${(performance.now() - T0).toFixed(0)} ms，楼 ${Object.entries(inst).map(([k, v]) => k + v.length).join(' ')}`); return set;
});
