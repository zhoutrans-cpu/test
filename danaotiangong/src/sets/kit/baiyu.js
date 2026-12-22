// 白金天庭的公用零件：象牙白玉与白金的配色、云阶、巨柱、远处的白色宫阙、彗星天马与众仙的替身。
// 南天门、天马监、瑶池三处布景共用；全部沿用营造库的着色程序（tint 只换颜色，不新编译）。
import * as THREE from 'three';
import { mat, mesh, fx } from '../../engine/mat.js';
import { archMats, tint, Kit, Geo, box, prism, lathe, sweep, nets, M4, M4e } from './arch.js';
import { fixWinding, smin, sdCap, sdEll, memo } from './arch/prim.js';
import { PAINT } from './arch/mats.js';
import { rng, TAU, V, clamp } from '../../lib/util.js';

// 象牙白玉：温润、不反光斑。纹样编号与营造库的 jade 一致（1 云海花板 2 莲瓣 3 流云浮雕 4 回纹 5 石缝），浮雕的沟里擦了一层淡金。
const YU = /* glsl */`
  BEGIN
  float m=bk.y; vec3 q=wp*uVein; float a=fbm3(q*.9), b=vnoise(q*vec3(2.3,1.1,2.3)+a*4.); float ve=(1.-smoothstep(.0,.10,abs(b-.5)))*smoothstep(.40,.66,a);
  vec3 base=s.col; s.col=mix(base*vec3(.86,.90,.91),base*1.05,a); s.col=mix(s.col,base*vec3(.66,.78,.78),ve*.35); s.rough=mix(.34,.52,a); float cav=smoothstep(.95,.3,bk.x);
  float h=0.,k=1.,rel=0.,gd=0.;
  if(m>.5&&m<1.5){ float H=max(bk.w,.05); k=LW(3./H); vec2 z=uv/H; float d=min(bk.z/H-abs(z.x),1.-abs(z.y)); float ins=smoothstep(.10,.16,d); h=mix(.8,yunqi(vec2(z.x,z.y)*.62+vec2(.2,.45)),ins)*H*.13; rel=ins; gd=(1.-smoothstep(.015,.04,abs(d-.12)))*.9; }
  else if(m>1.5&&m<2.5){ float l=lianban(uv); h=l*uRel; rel=1.; k=1.-smoothstep(.06,.25,gU.x); gd=(1.-smoothstep(.04,.13,l))*.55; }
  else if(m>2.5&&m<3.5){ k=1.-smoothstep(.05,.16,max(gU.x,gU.y)); float y=yunqi(uv); h=y*uRel; rel=1.; gd=(1.-smoothstep(.02,.30,y))*.13; }
  else if(m>3.5&&m<4.5){ k=1.-smoothstep(.05,.16,max(gU.x,gU.y)); float y=huiwen(uv); h=y*.02; rel=1.; gd=(1.-y)*.45; }
  s.h=h*k; if(rel>0.){ float t=1.-smoothstep(.0,.5,h/max(uRel,.01)); cav=max(cav,t*.55*k*rel); }
  float seam=0.; if(m>4.5&&m<5.5){ float kk=LW(1.); vec2 z=vec2(uv.x/2.8+.5*mod(floor(uv.y/1.3),2.),uv.y/1.3); vec2 f=abs(fract(z)-.5); seam=max(smoothstep(.488,.496,f.x),smoothstep(.476,.492,f.y))*kk; s.col*=(.96+.06*rnd(floor(z)))*(1.-.22*seam); s.h-=seam*.01; }
  s.col*=mix(vec3(1.),vec3(.70,.77,.80),cav); gd*=mix(.25,1.,k); s.col=mix(s.col,uGild,gd); s.metal=gd*.85; s.rough=mix(s.rough+cav*.2,.34,gd); s.sss=uSss*(1.-cav*.6)*(1.-gd); s.rim=uRimS;
`;
export const yu = (color, { vein = 0.42, rel = 0.09, rim = 0.5, sss = 0x8a8674, gild = 0xc9ab66 } = {}) => mat({ color, bake: true, sss, decl: PAINT + 'uniform float uVein,uRel,uRimS; uniform vec3 uGild;', uniforms: { uVein: { value: vein }, uRel: { value: rel }, uRimS: { value: rim }, uGild: { value: new THREE.Color(gild) } }, surf: YU });

let pal = null;
/** 白金配色：键名与营造库一致，可直接传给 Kit / hall / gate / railing… 的 mats */
export function baiyu() {
  if (pal) return pal; const m = archMats();
  const ivory = yu(0xf1eadb), gold = tint(m.gold, 0xdcbf80); gold.userData.u.uRim.value = 0.7;
  return (pal = { ...m, jade: ivory, jadeDim: yu(0xc9d2d0), gold, lac: tint(m.lac, 0xfff8ea, { uGlow: 0 }), lacDark: tint(m.lac, 0xc9c3b2, { uGlow: 0 }), jadeFloor: tint(m.jadeFloor, 0xaebfc2, { uInlay: 0xb99f66, uTile: 2.2, uRough: 0.3 }), brick: tint(m.jadeFloor, 0xc3c9c4, { uInlay: 0xb99f66, uTile: 2.2, uRough: 0.3 }) });
}

/**
 * 擎天玉柱：八瓣莲座（可搁东西的平台面在 y=ledge）+ 金箍 + 云纹柱脚 + 光洁柱身，一直高出画面。
 * R 柱身半径，H 高，ledge 莲座台面高，fine 近景
 */
export function giantColumn(k, x, z, { R = 1.5, H = 60, ledge = 0.92, fine = true, y = 0 } = {}) {
  const s = R / 1.5, q = ledge, seg = fine ? 72 : 28, key = `gc${R}|${H}|${q}|${fine}`;
  const lotus = (r0, y0, r1, y1, bulge) => { const p = []; for (let i = 0; i <= 8; i++) { const u = i / 8; p.push([r0 + (r1 - r0) * u + Math.sin(u * Math.PI) * bulge, y0 + (y1 - y0) * u]); } const g = lathe(p, seg, { mode: 2, rep: fine ? 16 : 12, sharp: 80 }); let L = 0; for (let j = 1; j < g.u.length; j += 2) L = Math.max(L, g.u[j]); const up = r1 > r0; for (let j = 0; j < g.count; j++) { const v = g.u[j * 2 + 1] / L; g.u[j * 2 + 1] = up ? v : 1 - v; g.b[j * 4] = 0.7 + 0.3 * (up ? v : 1 - v); } return g; };
  k.inst('jade', key + 'a', () => { const g = new Geo();
    g.add(prism(Array.from({ length: 8 }, (_, i) => [Math.cos((i + 0.5) / 8 * TAU) * 2.72 * s, Math.sin((i + 0.5) / 8 * TAU) * 2.72 * s]), 0.3 * q, 0.03, { mode: 0 }), M4e([0, 0.15 * q, 0], [-Math.PI / 2, 0, 0]));
    g.add(lotus(2.5 * s, 0.3 * q, 2.08 * s, 0.62 * q, 0.1 * s)); g.add(lathe([[2.08 * s, 0.62 * q], [2.0 * s, 0.66 * q], [2.02 * s, 0.7 * q]], seg)); g.add(lotus(2.02 * s, 0.7 * q, 2.3 * s, 0.94 * q, 0.09 * s));
    g.add(lathe([[2.3 * s, 0.94 * q], [2.34 * s, 0.96 * q], [2.34 * s, 0.99 * q], [2.31 * s, q], [1.78 * s, q]], seg)); return g; }, M4(x, y, z));
  k.inst('gold', key + 'b', () => { const t = (Y, r, h) => lathe([[r, Y], [r + 0.05, Y + h * 0.12], [r + 0.075, Y + h * 0.5], [r + 0.05, Y + h * 0.88], [r, Y + h]], seg, { mode: 0, sharp: 80 }); return new Geo().add(t(q, 1.72 * s, 0.13)).add(t(q + 0.5 * s, 1.56 * s, 0.09)).add(t(q + 3.4 * s, 1.5 * s, 0.12)).add(t(q + 9 * s, 1.5 * s, 0.4)).add(t(q + 9.8 * s, 1.5 * s, 0.14)); }, M4(x, y, z));
  k.inst('jade', key + 'c', () => { const g = new Geo(), w = (r, y0, y1, r1 = r) => lathe([[r, y0], [r1, y1]], seg, { mode: 0 });
    g.add(lathe([[1.74 * s, q + 0.1], [1.66 * s, q + 0.22], [1.56 * s, q + 0.5 * s]], seg, { sharp: 80 }));
    const c = lathe([[1.5 * s, q + 0.55 * s], [1.5 * s, q + 3.45 * s]], seg, { mode: 3 }), n = Math.round(TAU * 1.5 / 0.62); for (let j = 0; j < c.count; j++) { c.u[j * 2] *= n; c.u[j * 2 + 1] /= 0.62 * s; } g.add(c); // 柱脚一圈流云浮雕
    g.add(w(1.5 * s, q + 3.45 * s, q + 9 * s)).add(w(1.5 * s, q + 9.3 * s, H, 1.42 * s)); return g; }, M4(x, y, z));
}

/** 远处的白色宫阙：叠檐楼台的剪影，一层雾一层楼。items:[{p:[x,y,z], s, n 层数, w 宽窄, ry}]，一次绘制一种楼 */
export function farPalaces(items, { col = 0xf7f2e6, lit = 1.1 } = {}) {
  const root = new THREE.Group(), kinds = {}; for (const o of items) (kinds[o.n ?? 3] ??= []).push(o);
  const eave = (g, a, b, y, h, lift) => { // 四坡反宇的屋面：檐口在角上起翘
    const N = 8, P = [], ring = (u) => { const r = []; const A = a * (1 - u * 0.72), B = b * (1 - u * 0.86), Y = y + h * Math.pow(u, 1.7); for (let e = 0; e < 4; e++) for (let i = 0; i < N; i++) { const t = (i / N) * 2 - 1, c = [[t * A, B], [A, -t * B], [-t * A, -B], [-A, t * B]][e], q = Math.pow(Math.abs(t), 4) * lift * (1 - u) ** 2; r.push([c[0] * (1 + q * 0.012), Y + q, c[1] * (1 + q * 0.012)]); } return r; };
    const M = 6; for (let i = 0; i <= M; i++) P.push(ring(i / M)); const at = (i, j) => P[i][(j + 4 * N) % (4 * N)];
    for (let i = 0; i < M; i++) for (let j = 0; j < 4 * N; j++) { const A = at(i, j), B = at(i, j + 1), C = at(i + 1, j + 1), D = at(i + 1, j); const n = new THREE.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]).cross(new THREE.Vector3(D[0] - A[0], D[1] - A[1], D[2] - A[2])).normalize(); if (n.y < 0) n.negate(); const v = [A, B, C, D].map((p) => g.v(p[0], p[1], p[2], n.x, n.y, n.z, 0, 0, 0.95)); g.q(...v); }
    const u = at(0, 0); void u; g.add(box(a * 1.9, h * 0.1, b * 1.9, 0), M4(0, y - h * 0.03, 0), { ao: 0.45 }); g.add(box(a * 0.62, h * 0.14, b * 0.2, 0), M4(0, y + h * 1.02, 0)); };
  const build = (n) => { const g = new Geo(); let y = 0, a = 10, b = 7; g.add(box(26, 2.2, 18, 0.1), M4(0, 1.1, 0), { ao: 0.9 }); g.add(box(22, 1.6, 15, 0.1), M4(0, 3, 0), { ao: 0.8 }); y = 3.8;
    for (let i = 0; i < n; i++) { const h = 4.6 - i * 0.35; for (let j = -3; j <= 3; j++) for (const s of [1, -1]) g.add(box(0.55, h, 0.55, 0), M4(j * a * 0.27, y + h / 2, s * b * 0.8), { ao: 0.9 }); g.add(box(a * 1.5, h, b * 1.4, 0), M4(0, y + h / 2, 0), { ao: 0.6, mode: 1 }); eave(g, a * 1.12, b * 1.18, y + h, i === n - 1 ? 5.2 : 2.6, 1.3); y += h + (i === n - 1 ? 0 : 2.0); a *= 0.8; b *= 0.8; }
    g.add(lathe([[0.5, 0], [0.8, 0.6], [0.3, 1.2], [0.5, 1.7], [0.02, 3.2]], 8), M4(0, y + 5.2, 0)); return g.build(); };
  const m = mat({ color: col, roughness: 0.75, bake: true, uniforms: { uLit: { value: lit } }, decl: 'uniform float uLit;', surf: `s.rim=.35; s.col*=mix(.55,1.,bk.x)*(.93+.1*vnoise(p*.6)); s.ao=mix(.55,1.,bk.x);
    if(bk.y>.5){ float k=lod(1.2); float w=mix(.55,step(.22,abs(fract(uv.x*.62)-.5)*2.)*step(.25,abs(fract(uv.x*2.5)-.5)*2.+.1),k); s.emit+=uLit*vec3(1.,.93,.76)*w*(.6+.4*smoothstep(bk.w,-bk.w,uv.y)); } else if(n.y>.25){ s.col*=vec3(1.,.95,.84); s.emit+=uLit*.10*vec3(1.,.92,.74); }` });
  for (const n in kinds) { const L = kinds[n], x = mesh(build(+n), m, { count: L.length, cast: false, receive: false }); L.forEach((o, i) => x.setMatrixAt(i, new THREE.Matrix4().compose(V(...o.p), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), o.ry || 0), V(o.s * (o.w ?? 1), o.s, o.s)))); root.add(x); }
  root.userData.mat = m; return root;
}

/** 一轮柔白的大圆光：dir 固定在世界里的一张圆片，边缘带一圈圈极淡的光晕。u: uK 亮度 */
export function lightDisc({ pos = [0, 4, -60], r = 12, col = 0xfff8ea, halo = 0xdfeaf0, k = 3.2, ext = 3.2 } = {}) {
  const m = fx({ add: true, fog: 0, uniforms: { uCol: { value: new THREE.Color(col) }, uHalo: { value: new THREE.Color(halo) }, uK2: { value: k }, uE: { value: ext } }, decl: 'uniform vec3 uCol,uHalo; uniform float uK2,uE;', fs: `
    float r=length(vUv-.5)*2.*uE; float w=fwidth(r)*1.2; float in1=1.-smoothstep(1.-w-.004,1.+w+.004,r);
    float soft=.80+.20*smoothstep(1.,.1,r); float rim=exp(-abs(r-.985)*46.)*.22; float ring=0.; for(int i=1;i<4;i++){ float R=1.+float(i)*.26; ring+=exp(-abs(r-R)*(150.-float(i)*22.))*.12/float(i); }
    float h=exp(-max(r-1.,0.)*2.1)*.30+exp(-max(r-1.,0.)*.8)*.16; float fade=1.-smoothstep(uE*.55,uE*.98,r);
    col=uCol*uK2*(in1*soft+rim)+uHalo*uK2*(h+ring)*(1.-in1)*fade; a=1.;` });
  const g = new THREE.PlaneGeometry(2 * r * ext, 2 * r * ext), d = mesh(g, m, { cast: false, receive: false, pos, order: -800 }); d.frustumCulled = false; return d;
}

/** 一条条横陈的云：竖直的软片，上缘是鼓鼓的云头，往下淡进雾里。items:[{p:[x,y,z] 下缘中点, w, h, seed}]，一次绘制 */
export function cloudBands(items, { top = 0xfffaf0, bot = 0xa9c4d4, gain = 1, flow = 0.12 } = {}) {
  const n = items.length, g = new THREE.PlaneGeometry(1, 1, 1, 1); g.translate(0, 0.5, 0); const id = new Float32Array(n), m = new THREE.InstancedMesh(g, fx({ add: false, iid: true, side: THREE.DoubleSide, fog: 0.85, uniforms: { uTopC: { value: new THREE.Color(top) }, uBotC: { value: new THREE.Color(bot) }, uFl: { value: flow } }, vdecl: 'varying vec2 vS;', vs: 'vS=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));', decl: 'uniform vec3 uTopC,uBotC; uniform float uFl; varying vec2 vS;', fs: `
    vec2 q=vec2((vUv.x-.5)*vS.x/vS.y,vUv.y); float x=q.x*.9+vId*37.+uTime*uFl; vec2 w=vec2(vnoise2(vec2(x*.7,vId*9.)),vnoise2(vec2(x*.7+7.,vId*5.)));
    float hd=.30+.42*vnoise2(vec2(x*.55,vId*13.))+.14*w.x; float b=fbm2(vec2(x*1.5+w.y,q.y*2.4-w.x*.7+vId*7.)); float d=hd+(b-.5)*.62-q.y; float al=smoothstep(.0,.16,d)*smoothstep(0.,.20,q.y)*smoothstep(0.,.08,min(vUv.x,1.-vUv.x));
    float lit=smoothstep(.42,.0,d)*.75+.25*smoothstep(.35,.7,b); col=mix(uBotC,uTopC*1.15,lit); a=al*.94;` }), n);
  items.forEach((o, i) => { id[i] = (o.seed ?? i * 0.37) % 1; m.setMatrixAt(i, M4(o.p[0], o.p[1], o.p[2], o.ry || 0, o.w, o.h, 1)); }); g.setAttribute('iid', new THREE.InstancedBufferAttribute(id, 1)); for (const q of ['uTopC', 'uBotC']) m.material.uniforms[q].value.multiplyScalar(gain); m.frustumCulled = false; m.renderOrder = 2; return m;
}

// ———————————————— 替身：彗星天马
const maSdf = (x, y, z) => { // 面朝 +z，肩高约 1.45 米
  const a = Math.abs(x); let d = sdEll(x, y, z, [0, 1.18, 0.02], [0.27, 0.31, 0.62]); d = smin(d, sdEll(x, y, z, [0, 1.2, -0.46], [0.27, 0.3, 0.3]), 0.12); d = smin(d, sdEll(x, y, z, [0, 1.17, 0.46], [0.25, 0.33, 0.26]), 0.12);
  let n = sdCap(x * 1.35, y, z, [0, 1.28, 0.5], [0, 1.78, 0.86], 0.215, 0.125); n = smin(n, sdCap(x * 1.15, y, z, [0, 1.86, 0.88], [0, 1.6, 1.24], 0.125, 0.072), 0.05); n = smin(n, sdEll(x, y, z, [0, 1.58, 1.26], [0.066, 0.068, 0.08]), 0.04); d = smin(d, n, 0.12);
  d = smin(d, sdCap(a, y, z, [0.055, 1.93, 0.85], [0.08, 2.09, 0.83], 0.036, 0.008), 0.02); // 耳
  let l = sdCap(a, y, z, [0.15, 1.05, 0.46], [0.15, 0.66, 0.5], 0.125, 0.062); l = smin(l, sdCap(a, y, z, [0.15, 0.66, 0.5], [0.15, 0.2, 0.46], 0.058, 0.036), 0.03); l = smin(l, sdCap(a, y, z, [0.15, 0.2, 0.46], [0.15, 0.05, 0.52], 0.036, 0.058), 0.03);
  let h = sdCap(a, y, z, [0.16, 1.1, -0.48], [0.16, 0.7, -0.52], 0.17, 0.07); h = smin(h, sdCap(a, y, z, [0.16, 0.7, -0.52], [0.16, 0.22, -0.66], 0.062, 0.037), 0.03); h = smin(h, sdCap(a, y, z, [0.16, 0.22, -0.66], [0.16, 0.05, -0.6], 0.036, 0.058), 0.03);
  return smin(d, Math.min(l, h), 0.07); };
export const maGeo = (cell = 0.05) => memo('ma' + cell, () => nets(maSdf, [-0.4, 0, -0.95], [0.4, 2.18, 1.42], cell, { uvf: (x, y, z) => [z, y] }).build());
/** 鬃毛：一排向后飘的光刃 */
export const maneGeo = () => memo('mane', () => { const g = new Geo(), R = rng(4); for (let i = 0; i < 15; i++) { const u = i / 14, y0 = 1.95 - u * 0.62, z0 = 0.84 - u * 0.44, L = 0.3 + 0.16 * Math.sin(u * 3.1) + R() * 0.06, w = 0.07, sx = (R() - 0.5) * 0.12; const P = (v, s) => V(sx * v * 2 + s * 0.02, y0 + 0.02 + 0.05 * Math.sin(v * 2.4) - v * v * L * 0.55 + s * w * (1 - v) * 0.9, z0 - 0.05 - v * L * 0.95 + s * w * (1 - v) * 0.5); for (let j = 0; j < 5; j++) { const a = P(j / 5, -1), b = P(j / 5, 1), c = P((j + 1) / 5, 1), e = P((j + 1) / 5, -1); const v = [a, b, c, e].map((p, q) => g.v(p.x, p.y, p.z, 1, 0.05, 0, q === 1 || q === 2 ? 1 : 0, (j + (q > 1 ? 1 : 0)) / 5)); g.q(...v); } } return g.build(); });
/** 编得整整齐齐的光尾：三股辫，末端留一绺 */
const TAIL = [[0, 1.32, -0.7], [0, 1.6, -0.86], [0, 1.68, -1.08], [0, 1.5, -1.25], [0, 1.2, -1.28]];
export const braidGeo = (fine = true) => memo('braid' + fine, () => { const c = new THREE.CatmullRomCurve3(TAIL.map((p) => V(...p))), g = new Geo(); for (let s = 0; s < 3; s++) { const path = [], n = fine ? 40 : 14, m = fine ? 6 : 3; for (let i = 0; i <= n; i++) { const u = i / n, a = u * 26 + (s * TAU) / 3, r = 0.04 * (1 - u * 0.35), p = c.getPoint(u), T = c.getTangent(u), S = V(1, 0, 0), B = T.clone().cross(S).normalize(); path.push(p.addScaledVector(S, Math.cos(a) * r).addScaledVector(B, Math.sin(2 * a) * r * 0.5)); } g.add(sweep(Array.from({ length: m }, (_, i) => [Math.cos((i / m) * TAU) * 0.036, Math.sin((i / m) * TAU) * 0.036]), path, { up: V(1, 0, 0), scale: (u) => 1 - 0.35 * u })); }
  g.add(nets((x, y, z) => { const t = clamp((1.2 - y) / 0.4); return (Math.hypot(x, (z + 1.27)) - (0.02 + 0.055 * Math.sin(Math.PI * Math.pow(t, 0.6)))) * 0.7 + (y > 1.23 || y < 0.78 ? 0.05 : 0); }, [-0.12, 0.76, -1.4], [0.12, 1.26, -1.14], fine ? 0.035 : 0.06)); return g.build(); });
/** 蝴蝶结：两只饱满的环、两条燕尾、一颗结 */
export const bowGeo = () => memo('bow', () => { const g = new Geo(); for (const s of [1, -1]) { const loop = []; for (let i = 0; i <= 20; i++) { const a = (i / 20) * TAU, r = 0.25 * (0.5 - 0.5 * Math.cos(a)); loop.push(V(0, Math.sin(a) * 0.13 * (0.35 + 0.65 * (r / 0.25)) + r * 0.22, s * r)); } const w = [[-0.06, -0.006], [0.06, -0.006], [0.06, 0.006], [-0.06, 0.006]]; g.add(sweep(w, loop, { up: loop.map((p) => V(0, p.y, p.z).normalize().lengthSq() > 0.1 ? V(0, p.y, p.z).normalize() : V(0, 1, 0)), caps: false })); g.add(sweep(w, [V(0, 0, 0), V(0.01, -0.12, s * 0.08), V(0.0, -0.24, s * 0.09), V(0.02, -0.36, s * 0.16)], { up: V(0, 0, 1) })); }
  g.add(lathe([[0.001, -0.045], [0.035, -0.03], [0.046, 0], [0.035, 0.03], [0.001, 0.045]].map(([a, b]) => [a * 1.35, b * 1.35]), 12, { sharp: 80 })); const o = new Geo(); o.add(fixWinding(g), M4(0, 1.2, -1.28)); return o.build(); });
