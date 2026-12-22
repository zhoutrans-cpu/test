// 重重天（5-10）：一口望不到顶的天井。正中是猛长的擎天金柱，五层宫阙一层一色（青 紫 绛 金 白），依次被棍梢顶穿、从身边往下掠过，最后迎面压下来的是凌霄殿的地砖。
// 高度全部由 yOf(t) 一个函数定（悟空所在高度），楼板的位置＝棍梢在 BREAK[i] 秒到达的高度，所以“破”的瞬间永远与镜头对得上。
import * as THREE from 'three';
import { defineSet } from '../engine/registry.js';
import { mat, fx, mesh } from '../engine/mat.js';
import { makeRuyi } from '../cast/wukong_gear.js';
import { V, clamp, lerp, smooth, rng, TAU } from '../lib/util.js';
import { Geo, box, lathe, sweep, prism, M4, memo } from './kit/arch/prim.js';
import { gongdeng, DENG_SURF, HANG } from './kit/gongdeng.js';
import { hoopGeo, CELL } from './kit/dinghai.js';

export const DUR = 9.5, ROD = 1.55;
/** 悟空的高度（米）随镜头秒数；开头还有劲儿没使完，越到后面越快 */
export const yOf = (t) => { const x = Math.max(t, 0); return 9 * t + 2.0 * Math.pow(x, 2.35); };
/** 棍梢领先悟空多少米 */
export const leadOf = (t) => 15 + 3.4 * clamp(t, 0, 10) - 1.55 * Math.pow(Math.max(0, t - 6), 2);
/** 五层楼板各在第几秒被顶穿 */
export const BREAK = [0.6, 2.05, 3.45, 4.85, 6.25];
const yb = BREAK.map((t) => yOf(t) + leadOf(t)); export const SLAB = [...yb, yOf(DUR) + leadOf(DUR) + 1];   // 六块楼板的高度，末一块是凌霄殿地砖
export const NAMES = ['底', '青', '紫', '绛', '金', '白'];
/** 每层的主色（线性前的十六进制）：0 是最底下还没进天宫的石井 */
export const COLS = [0x24405c, 0x1f8a84, 0x5b3fae, 0x9c1c4c, 0xe2c24c, 0xf3ead6];
/** 悟空绕柱的方位角、镜头的方位角（弧度，0 = +Z） */
export const phiOf = (t) => 0.2 + 0.85 * t + 0.045 * t * t, camPhi = (t) => phiOf(t) - 0.20;
/** 悟空踩在柱壁上的位置 */
export const footAt = (t) => { const a = phiOf(t); return [Math.sin(a) * ROD, yOf(t), Math.cos(a) * ROD]; };
/** 5-10 的机位：贴在悟空身后偏下，随他螺旋上升 → { p, l, fov, roll } */
export const camAt = (t) => { const y = yOf(t), a = phiOf(t), ca = camPhi(t), r = lerp(3.55, 3.9, t / DUR); return { p: [Math.sin(ca) * r, y - 2.9, Math.cos(ca) * r], l: [Math.sin(a) * 1.5, y + 4.6, Math.cos(a) * 1.5], fov: lerp(48, 56, smooth(clamp((t - 4) / 5))), roll: 0.1 * Math.sin(t * 0.9) + 0.05 }; };
/** 三位仙官：第 i 位的廊台（p 台心，stand 台口站人处）方位 a 与高度，让他在台词开口后不久从镜头边上掠过 */
export const GUAN = [1.1, 2.5, 3.9].map((ta, i) => { const t = ta + 0.8, a = camPhi(t) + (i === 1 ? -0.46 : 0.46), at = (r, dy) => [Math.sin(a) * r, yOf(t) + dy, Math.cos(a) * r]; return { t, a, p: at(6.7, -0.2), stand: at(5.75, -0.05) }; });

const M = { col: 0, wall: 1, rail: 2, slab: 3, ceil: 4, lamp: 5, eave: 6, gold: 7, edge: 8, silk: 10, tassel: 11 };
const N = 8, A8 = (k) => ((k + 0.5) / N) * TAU, HS = 20; // 一个楼层模块高 20 米（实例里再按层拉伸）
const box8 = (G, r, y0, y1, rr, mode, inward = true) => { for (let k = 0; k < N; k++) { const a0 = A8(k), a1 = A8(k + 1), p = (a, q, y) => V(Math.sin(a) * q, y, Math.cos(a) * q), am = (a0 + a1) / 2, n = V(-Math.sin(am), (r - rr) / Math.max(y1 - y0, 0.01) * 0, -Math.cos(am)); const w = 2 * r * Math.sin(Math.PI / N), q = [[a0, r, y0, -1, -1], [a1, r, y0, 1, -1], [a1, rr, y1, 1, 1], [a0, rr, y1, -1, 1]].map(([a, rq, y, u, v]) => { const P = p(a, rq, y); return G.v(P.x, P.y, P.z, n.x, n.y, n.z, (u * w) / 2, (v * (y1 - y0)) / 2, 0.8, mode, w / 2, (y1 - y0) / 2); }); G.q(q[0], q[3], q[2], q[1]); } };
/** 八角环形平板：内径 r0 外径 r1（半径按角点算），上下两面 */
const plate = (G, r0, r1, y, th, top, bot) => { for (let k = 0; k < N; k++) { const a0 = A8(k), a1 = A8(k + 1), S = 6; for (const [yy, ny, m] of [[y, 1, top], [y - th, -1, bot]]) for (let j = 0; j < S; j++) { const e = (a, r) => V(Math.sin(a) * r, yy, Math.cos(a) * r), q = [[a0, r0], [a1, r0], [a1, r1], [a0, r1]], P = (u, v) => { const i = e(a0, 1).lerp(e(a1, 1), u).multiplyScalar(1), rr = lerp(r0, r1, v); return V(i.x * rr, yy, i.z * rr); }; const vv = [[j / S, 0], [(j + 1) / S, 0], [(j + 1) / S, 1], [j / S, 1]].map(([u, v]) => { const p = P(u, v); return G.v(p.x, p.y, p.z, 0, ny, 0, u * 2 - 1, lerp(r0, r1, v), 0.9, m, r0, r1); }); ny > 0 ? G.q(vv[0], vv[3], vv[2], vv[1]) : G.q(vv[0], vv[1], vv[2], vv[3]); } } };

/** 一层楼的模块：八根盘龙大柱、后退一步的槅扇墙、半腰一圈回廊（栏杆、挂灯、垂檐） */
const storey = () => memo('ct-storey', () => {
  const G = new Geo(), R0 = 14.5, R1 = 20;
  box8(G, R1, 0, HS, R1, M.wall);
  for (let k = 0; k < N; k++) { const a = A8(k), x = Math.sin(a), z = Math.cos(a); G.add(lathe([[1.5, 0], [1.6, 0.5], [1.25, 1.0], [1.0, 1.3], [0.98, HS - 2.2], [1.25, HS - 1.8], [1.5, HS - 1.0], [1.7, HS]], 14, { mode: M.col }), M4(x * (R0 + 0.8), 0, z * (R0 + 0.8)));
    // 柱上一条盘着的金带
    const p = []; for (let i = 0; i <= 28; i++) { const u = i / 28, b = u * TAU * 1.6 + k; p.push(V(x * (R0 + 0.8) + Math.cos(b) * 1.12, 2 + u * (HS - 5), z * (R0 + 0.8) + Math.sin(b) * 1.12)); } G.add(sweep([[0.2, 0], [0, 0.26], [-0.2, 0], [0, -0.2]], p, { mode: M.gold, scale: (u) => 0.5 + Math.sin(u * Math.PI) * 0.8 })); }
  for (const y of [HS * 0.42]) {
    plate(G, R0 - 1.4, R1, y, 0.7, M.slab, M.ceil); box8(G, R0 - 1.4, y - 0.75, y + 0.05, R0 - 1.4, M.edge); box8(G, R0 - 1.2, y + 0.75, y + 1.0, R0 - 1.2, M.gold); box8(G, R0 - 1.2, y + 0.05, y + 0.75, R0 - 1.2, M.rail);
    // 垂檐：回廊下一圈向内探的琉璃小檐
    box8(G, R0 + 0.4, y - 3.0, y - 0.8, R0 - 2.6, M.eave); { const g = new Geo(); box8(g, R0 - 2.6, y - 3.4, y - 3.0, R0 - 2.6, M.gold); G.add(g, M4(0, 0, 0)); }
  }
  return G;
});
/** 楼里挂的宫灯：每两根大柱之间一盏，从垂檐底下用一截红绳吊着（kit/gongdeng.js，和战船上的是同一种）。单独一批实例，楼层拉高时灯不跟着变形 */
const DR = 0.62, deng = (r = DR, cord = 0.55) => memo(`ct-deng|${r}`, () => { const G = gongdeng(r, { silk: M.silk, trim: M.gold, tassel: M.tassel, len: 1.7, fine: 0.5 }); G.add(lathe([[0.02, HANG * r - 0.02], [0.02, HANG * r + cord]], 5, { mode: M.tassel })); return G; });
/** 楼板：上面是地砖，底下是层层内收的藻井；中间一个豁口，豁口里填着会炸开的碎块 */
const HOLE = 5.6;
const slabGeo = (RO = 20.5) => memo(`ct-slab|${RO}`, () => {
  const G = new Geo(), jag = (a) => HOLE + 0.7 * Math.sin(a * 5 + 1) * Math.sin(a * 3) + 0.45 * Math.sin(a * 11 + 2) + 0.3 * Math.sin(a * 23), na = 96;
  const annu = (y0f, y1f, ra, rb, m, up, nr = 3) => { for (let i = 0; i < na; i++) for (let j = 0; j < nr; j++) { const c = (ii, jj) => { const a = (ii / na) * TAU, v = jj / nr, r0 = typeof ra === 'function' ? ra(a) : ra, r1 = typeof rb === 'function' ? rb(a) : rb, r = lerp(r0, r1, v); return G.v(Math.sin(a) * r, lerp(y0f, y1f, v), Math.cos(a) * r, 0, up ? 1 : -1, 0, a, r, 1, m, HOLE, 20); }; const q = [c(i, j), c(i + 1, j), c(i + 1, j + 1), c(i, j + 1)]; up ? G.q(q[0], q[3], q[2], q[1]) : G.q(q[0], q[1], q[2], q[3]); } };
  annu(0, 0, jag, RO, M.slab, true, 5);
  // 藻井：由外向内一级级往上收
  annu(-2.6, -2.6, 13.4, RO, M.ceil, false, RO > 30 ? 8 : 3); annu(-1.7, -1.7, 9.6, 13.4, M.ceil, false); annu(-0.9, -0.9, jag, 9.6, M.ceil, false, 4);
  const ringw = (r, y0, y1, m) => { for (let i = 0; i < na; i++) { const c = (ii, y) => { const a = (ii / na) * TAU, rr = typeof r === 'function' ? r(a) : r; return G.v(Math.sin(a) * rr, y, Math.cos(a) * rr, -Math.sin(a), 0, -Math.cos(a), a * rr, y, 1, m, 0, 0); }; G.q(c(i, y0), c(i, y1), c(i + 1, y1), c(i + 1, y0)); } };
  ringw(13.4, -2.6, -1.7, M.gold); ringw(9.6, -1.7, -0.9, M.gold); ringw(jag, -0.9, 0, M.edge);
  return G;
});
/** 天兵的剪影：盔、甲、张开的四肢、一杆枪；几十个三角 */
const bingGeo = () => memo('ct-bing', () => { const G = new Geo(), c = (a, b, r0, r1) => { const A = V(...a), B = V(...b); G.add(sweep([0, 1, 2, 3, 4].map((i) => [Math.cos((i / 5) * TAU), Math.sin((i / 5) * TAU)]), [A, B], { up: V(0.1, 0.2, 1).normalize(), scale: (k) => lerp(r0, r1, k), mode: M.col })); };
  c([0, 0.1, 0], [0, 0.75, 0], 0.17, 0.27); c([0, 0.1, 0], [0, -0.28, 0], 0.18, 0.30); c([0, 0.85, 0], [0, 1.18, 0], 0.15, 0.11); c([0, 1.15, 0], [0.02, 1.55, -0.1], 0.05, 0.01);
  c([0.24, 0.7, 0], [0.55, 0.95, 0.15], 0.1, 0.07); c([0.55, 0.95, 0.15], [0.62, 1.3, 0.25], 0.07, 0.05); c([-0.24, 0.7, 0], [-0.5, 0.45, 0.2], 0.1, 0.07); c([-0.5, 0.45, 0.2], [-0.75, 0.6, 0.35], 0.07, 0.05);
  c([0.12, -0.2, 0], [0.3, -0.6, 0.25], 0.13, 0.09); c([0.3, -0.6, 0.25], [0.28, -1.0, -0.05], 0.09, 0.06); c([-0.12, -0.2, 0], [-0.26, -0.65, 0.02], 0.13, 0.09); c([-0.26, -0.65, 0.02], [-0.3, -1.02, -0.25], 0.09, 0.06);
  c([-1.35, 0.1, 0.35], [0.95, 1.0, 0.35], 0.025, 0.02); c([0.95, 1.0, 0.35], [1.35, 1.16, 0.35], 0.07, 0.005); return G; });

const PAL = 'uniform vec3 uPal[6]; vec3 pal(float i){ vec3 c=uPal[0]; c=mix(c,uPal[1],step(.5,i)); c=mix(c,uPal[2],step(1.5,i)); c=mix(c,uPal[3],step(2.5,i)); c=mix(c,uPal[4],step(3.5,i)); return mix(c,uPal[5],step(4.5,i)); }\n';
const SURF = /* glsl */`
  float m=bk.y; vec3 T=pal(id); vec3 GD=vec3(.78,.56,.22); float wt=step(4.5,id); vec3 dk=mix(T*.30,vec3(.62,.58,.50),wt); float n1=vnoise(wp*.9); s.rim=0.;
  if(m<.5){ s.col=mix(T*.55,vec3(.80,.76,.68),wt)*(.75+.4*n1); s.rough=.32; s.rim=.8; float b=smoothstep(.05,.0,abs(abs(p.y-10.)-8.2)-.35); s.col=mix(s.col,GD,b*.8); s.metal=b*.7; }
  else if(m<1.5){ // 槅扇墙：一格格亮窗，光从外面透进来
    float k=lod(1.3); vec2 q=uv*vec2(.5,.32); vec2 g=abs(fract(q)-.5); float fr=max(smoothstep(.40,.43,g.x),smoothstep(.42,.45,g.y)); vec2 l=abs(fract(uv*1.5)-.5); vec2 l2=abs(fract(vec2(uv.x+uv.y,uv.x-uv.y)*.75)-.5); float lat=max(smoothstep(.40,.46,max(l2.x,l2.y)),fr); float rr=h21(floor(q)+floor(wp.y*.02)*7.);
    float pane=(1.-lat*mix(.6,1.,k)); s.col=dk*(.8+.4*n1); s.col=mix(s.col,GD*.7,fr*.5); s.emit+=(T*1.5+vec3(.10,.08,.05)+wt*.3)*pane*(.35+.95*rr)*uLit*(.55+.45*smoothstep(-10.,8.,uv.y)); s.rough=.5; }
  else if(m<2.5){ float k=lod(1.5); vec2 g=abs(fract(uv*vec2(1.1,1.35)+vec2(0.,.5))-.5); s.col=mix(dk,GD,.25)*(.6+.8*smoothstep(.40,.46,max(g.x,g.y))*k); s.rough=.4; }
  else if(m<3.5){ // 地砖：同心的莲瓣与回纹
    float r=length(p.xz), a=atan(p.x,p.z); float k=lod(.8); float t=abs(fract(r*.42)-.5), t2=abs(fract(a*r*.38)-.5); float gr=max(smoothstep(.46,.5,t),smoothstep(.47,.5,t2)); s.col=mix(T*.55,vec3(.82,.79,.72),wt)*(.7+.5*vnoise(vec3(floor(r*.42),floor(a*r*.38),id)))*(1.-gr*.5*k); s.rough=.25+.2*n1; s.h=-gr*.03*k; }
  else if(m<4.5){ // 藻井与廊底：八瓣彩画，金线勾边；被顶穿前裂缝里先透出上一层的光
    float r=length(p.xz), a=atan(p.x,p.z+1e-5); float k=lod(.7); float pt=abs(sin(a*12.)); float w=abs(fract(r*.55+pt*.22)-.5); float ln=smoothstep(.40,.47,w)*k; float dot1=smoothstep(.75,.9,pt)*smoothstep(.2,.1,w)*k; vec3 nx=pal(min(id+1.,5.)); s.col=mix(T*.50,nx*.32+T*.15,step(.5,fract(r*.275+pt*.11))); s.col=mix(s.col,GD,ln*.85+dot1*.4); s.metal=ln*.6; s.rough=.45; s.col*=.7+.5*n1; s.emit+=T*.10*uLit+GD*ln*.10*uLit;
    if(id>4.5){ vec2 q=p.xz*.36, g=abs(fract(q)-.5); float sm=max(smoothstep(.435,.47,g.x),smoothstep(.435,.47,g.y)); float dg=smoothstep(.02,.0,abs(abs(g.x)+abs(g.y)-.30)); s.col=mix(vec3(.84,.80,.72)*(.75+.35*h21(floor(q))),GD,dg*.8); s.metal=dg*.5; s.emit=vec3(.34,.32,.27)*(1.-sm)+vec3(1.,.74,.34)*sm*(2.4+4.*exp(-r*.14)); } } // 凌霄殿的地砖从背面看：砖缝里漏下金光
  else if(m<6.5){ float k=lod(1.2); float x=abs(fract(uv.x*1.2)-.5)*2.; s.col=mix(T*.75,vec3(.86,.80,.66),wt)*(.55+.6*(1.-x*x*k)); s.h=(1.-x*x)*.12*k; s.rough=.28; s.metal=.25; s.rim=.4; }
  else if(m<7.5){ s.col=GD*(.7+.5*n1); s.metal=.9; s.rough=.30; s.rim=.6; }
  else if(m<8.5){ s.col=mix(T*.35,vec3(.5,.46,.4),.4)*(.6+.7*vnoise(wp*3.)); s.rough=.8; s.emit+=pal(min(id+1.,5.))*.05; }
  else { vec3 lamT=mix(vec3(1.,.95,.84),T/max(max(T.r,T.g),max(T.b,.05)),.34*(1.-wt)); float lamK=.36*uLit; /* 宫灯：米白的绢，只沾一点这一层的颜色 */
${DENG_SURF(10, 11).replaceAll('uLampC', 'lamT').replaceAll('uLampK', 'lamK')}  }
`;

defineSet('cengtian', function* (stage) {
  const T0 = performance.now(), root = new THREE.Group(), R = rng(21);
  const pal = { value: COLS.map((h) => new THREE.Color(h)) }, uT = { value: 0 }, uLit = { value: 1 };
  stage.defEnv('ceng', { top: 0x9a9488, mid: 0x4a4650, bot: 0x14121a, soft: [{ dir: [0, 1, 0.1], col: 0xfff2d8, int: 6, size: 0.6 }, { dir: [0.8, 0.1, 0.4], col: 0xffe6b8, int: 3, size: 0.4 }, { dir: [-0.8, 0.0, -0.4], col: 0xc8d4ff, int: 2, size: 0.4 }] });
  const mt = mat({ color: 0xffffff, bake: true, iid: true, side: THREE.DoubleSide, decl: PAL + 'uniform float uLit;', uniforms: { uPal: pal, uLit }, surf: SURF });
  yield;
  // —— 擎天金柱：真的如意金箍棒，按细棒的花纹尺度建好再整体放大，云头才不会糊成木纹
  const RK = ROD / 0.42, rod = makeRuyi(stage); rod.scale.setScalar(RK); root.add(rod);
  const HN = 26, hoops = mesh(hoopGeo(HN, { seg: 64 }), rod.userData.mat, { cast: false, receive: true, cull: false }); hoops.scale.setScalar(0.42); rod.add(hoops); // 立体的箍环只套镜头前后这一段，按格子跳着跟，看不出在挪
  yield;
  // —— 楼层实例：每层按高度分成若干模块
  const L = [], bottoms = [SLAB[0] - 44, ...SLAB.slice(0, 5)], tops = SLAB; for (let i = 0; i < 6; i++) { const h = tops[i] - bottoms[i], n = Math.max(1, Math.round(h / 24)); for (let k = 0; k < n; k++) { if (i === 5 && k >= n - 2) continue; L.push([i, bottoms[i] + (h * k) / n, h / n / HS]); } }
  const inst = (G, list, f, id) => { const g = G.build(), im = mesh(g, mt, { count: list.length, cast: false, receive: false }); g.setAttribute('iid', new THREE.InstancedBufferAttribute(new Float32Array(list.map(id)), 1)); list.forEach((x, i) => im.setMatrixAt(i, f(x, i))); root.add(im); return im; };
  inst(storey(), L, (x, i) => M4(0, x[1], 0, (i % 2) * (Math.PI / N), 1, x[2], 1), (x) => x[0]);
  inst(deng(), L.flatMap((x, i) => Array.from({ length: N }, (_, k) => [x[0], x[1] + (HS * 0.42 - 3.35) * x[2] - DR * HANG - 0.5, A8(k + 0.5) + (i % 2) * (Math.PI / N)])), (q) => M4(Math.sin(q[2]) * 12.3, q[1], Math.cos(q[2]) * 12.3, q[2]), (q) => q[0]);
  inst(slabGeo(), SLAB.slice(0, 5), (y, i) => M4(0, y, 0, i * 0.7), (y) => SLAB.indexOf(y)); inst(slabGeo(90), [SLAB[5]], (y) => M4(0, y, 0, 3.5), () => 5);
  yield;
  // —— 豁口里的碎块：炸开前严丝合缝，炸开后向外向上抛再落下，全在顶点着色器里算
  const CH = []; for (let s = 0; s < 6; s++) for (let ring = 0; ring < 5; ring++) { const r0 = [0, 1.3, 2.6, 3.9, 5.1][ring], r1 = [1.3, 2.6, 3.9, 5.1, 6.6][ring], n = [4, 9, 14, 19, 24][ring]; for (let k = 0; k < n; k++) CH.push({ s, a: ((k + 0.5 * (ring % 2)) / n) * TAU + s * 0.7, r: (r0 + r1) / 2, w: (TAU * ((r0 + r1) / 2)) / n, d: r1 - r0 }); }
  const cg = box(1, 1, 1, 0.06, M.slab).build(), cu = { uT, uBr: { value: [...BREAK, DUR + 0.25] } }; cg.setAttribute('iid', new THREE.InstancedBufferAttribute(new Float32Array(CH.map((c) => c.s)), 1)); cg.setAttribute('cA', new THREE.InstancedBufferAttribute(new Float32Array(CH.flatMap((c) => [c.a, c.r, R(), R()])), 4));
  const chunkM = mat({ color: 0xffffff, bake: true, iid: true, decl: PAL, uniforms: { uPal: pal, ...cu }, vdecl: `attribute vec4 cA; uniform float uT; uniform float uBr[6]; mat3 rot(vec3 k,float a){ float c=cos(a),s=sin(a),t=1.-c; return mat3(t*k.x*k.x+c,t*k.x*k.y+s*k.z,t*k.x*k.z-s*k.y,t*k.x*k.y-s*k.z,t*k.y*k.y+c,t*k.y*k.z+s*k.x,t*k.x*k.z+s*k.y,t*k.y*k.z-s*k.x,t*k.z*k.z+c); }`,
    vert: `float tb=id<.5?uBr[0]:id<1.5?uBr[1]:id<2.5?uBr[2]:id<3.5?uBr[3]:id<4.5?uBr[4]:uBr[5]; float e=uT-tb; float pre=smoothstep(-.10,0.,e); vec2 rd=vec2(sin(cA.x),cos(cA.x)); vec3 sc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz)); vec3 off=vec3(0.,pre*.5*(1.-cA.y/7.),0.);
      if(e>0.){ vec3 k=normalize(vec3(cA.z-.5,cA.w-.5,.35)); mat3 Q=rot(k,e*(5.+13.*cA.w)); vec3 cq=sign(p); p+=cq*.17*sin(cq.zxy*vec3(12.3,7.1,9.7)+cq.yzx*5.+cA.z*40.)-cq*.08; p=Q*(p*sc*vec3(1.,.55+.6*cA.w,.5+.6*cA.z))/sc; n=Q*n; float sp=(5.+11.*cA.z)*(1.2-cA.y*.09); float dr=(1.-exp(-e*1.6))/1.6; off+=vec3(0.,(16.+26.*cA.w)*dr-11.*e*e,0.)+vec3(0.,0.,sp*dr*1.2)+vec3((cA.w-.5)*9.*dr,0.,0.); }
      p+=off/sc;`,
    surf: 'vec3 T=pal(id), nx=pal(min(id+1.,5.)); float wt=step(4.5,id); float top=step(.5,abs(bk.y-3.)<.5?abs(n.y):0.); s.col=mix(mix(T,vec3(.55,.53,.50),.45)*.7,vec3(.8,.76,.68),wt)*(.6+.6*vnoise(p*4.+id)); s.col=mix(s.col,vec3(.78,.56,.22),step(.42,abs(p.x))*.6); s.rough=.55; s.sss=nx*.2;' });
  const chunks = mesh(cg, chunkM, { count: CH.length, cast: false, receive: false }); CH.forEach((c, i) => chunks.setMatrixAt(i, new THREE.Matrix4().makeRotationY(c.a).setPosition(Math.sin(c.a) * c.r, SLAB[c.s] - 0.45, Math.cos(c.a) * c.r).multiply(new THREE.Matrix4().makeScale(c.w * 0.985, 0.88, c.d * 0.985)))); root.add(chunks);
  yield;
  // —— 金色螺旋：悟空踩过的地方留下一道光
  let helix = null; const HX = 700, hp = []; const hu = { uY: { value: 0 }, uLen: { value: 60 } };
  { const g = new Geo(), pts = []; for (let i = 0; i <= HX; i++) { const t = lerp(-0.4, DUR + 0.4, i / HX), a = phiOf(t); pts.push([Math.sin(a) * (ROD + 0.06), yOf(t), Math.cos(a) * (ROD + 0.06), t]); } pts.forEach((p, i) => { for (const s of [-1, 1]) g.v(p[0], p[1] + s * 0.55, p[2], p[0] / ROD, 0, p[2] / ROD, p[3], s, 1, 0); if (i) { const k = i * 2; g.q(k - 2, k, k + 1, k - 1); } });
    const hel = mesh(g.build(), fx({ uniforms: { uT }, decl: 'uniform float uT;', side: THREE.DoubleSide, fog: 0.3, fs: 'float e=uT-vUv.x; float on=smoothstep(0.,.03,e)*exp(-e*1.35); float v=vUv.y; float f=vnoise(vec3(vUv.x*26.,v*3.,uTime*2.)); float core=exp(-v*v*16.), gl=exp(-v*v*3.5)*(.3+.9*f); col=(vec3(1.,.93,.70)*core*2.4+vec3(.95,.72,.26)*gl*1.3)*on*(1.-smoothstep(.8,1.,abs(v))); a=1.;' }), { cast: false, receive: false, order: 3 }); root.add(hel); helix = hel; }
  yield;
  // —— 天兵瀑布的远处：几十个三角一个的剪影，近处由 fx('tianbing') 的真兵接上
  const NB = 420, bu = { uT, uYw: { value: 0 }, uPhi: { value: 0 }, uK: { value: 0 }, uNr: { value: -20 } }, bg = bingGeo().build(); bg.setAttribute('iid', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: NB }, (_, i) => i)), 1)); bg.setAttribute('cA', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: NB * 4 }, () => R())), 4));
  const bing = mesh(bg, mat({ color: 0x5c6674, bake: true, iid: true, roughness: 0.45, metalness: 0.5, rim: 1.3, uniforms: { ...bu }, vdecl: `attribute vec4 cA; uniform float uT,uYw,uPhi,uK,uNr; mat3 rot(vec3 k,float a){ float c=cos(a),s=sin(a),t=1.-c; return mat3(t*k.x*k.x+c,t*k.x*k.y+s*k.z,t*k.x*k.z-s*k.y,t*k.x*k.y-s*k.z,t*k.y*k.y+c,t*k.y*k.z+s*k.x,t*k.x*k.z+s*k.y,t*k.y*k.z-s*k.x,t*k.z*k.z+c); }`,
    vert: `float L=95.; float fall=22.+10.*cA.w; float y=mod(cA.x*L-uT*fall-uYw+20.,L)-20.; float a=uPhi+(cA.y-.5)*6.2831853; float da=(cA.y-.5)*2.; float r=mix(2.3,8.5,sqrt(cA.z)); float near=smoothstep(26.,1.,y); float w=exp(-da*da*9.); a+=sign(da+1e-4)*near*w*.9; r+=near*w*2.6; float spn=near*w*3.+uT*(1.5+4.*cA.w); vec3 k=normalize(vec3(cA.z-.5,.25,cA.y-.5)); float sz=1.*smoothstep(0.,.25,uK-cA.w*.75)*(smoothstep(uNr,uNr+6.,y)*smoothstep(75.,66.,y)); mat3 Q=rot(k,spn+cA.x*40.); p=Q*(p*sz); n=Q*n; p+=vec3(sin(a)*r,y+uYw,cos(a)*r);`, surf: 's.col*=.8+.5*vnoise(p*6.); s.sss=vec3(0.);' }), { count: NB, cast: false, receive: false }); const id4 = new THREE.Matrix4(); for (let i = 0; i < NB; i++) bing.setMatrixAt(i, id4); root.add(bing);
  yield;
  // —— 廊台：伸到柱子跟前的三座小台
  const tg = new Geo(), semi = (r, z0) => { const o = []; for (let i = 0; i <= 12; i++) { const q = Math.PI * (i / 12); o.push([Math.cos(q) * r, z0 - Math.sin(q) * r]); } return o; }; // 台口朝柱子鼓出去半圆
  { const lay = (r, y, h, m) => { const p = semi(r, 0.6).concat([[-r, 12], [r, 12]]).map(([x, z]) => [x, -z]); const g = new Geo(); g.add(prism(p, h, 0.05, { mode: m })); tg.add(g, new THREE.Matrix4().makeRotationX(-Math.PI / 2).setPosition(0, y - h / 2, 0)); }; lay(1.9, 0, 0.22, M.slab); lay(2.05, -0.22, 0.16, M.gold); lay(1.7, -0.38, 0.3, M.eave); lay(1.35, -0.68, 0.16, M.gold); lay(1.0, -0.84, 0.4, M.eave);
    const e = semi(1.85, 0.6).map(([x, z]) => V(x, 0.55, z)); e.unshift(V(1.85, 0.55, 9)); e.push(V(-1.85, 0.55, 9)); tg.add(sweep([[0.09, 0], [0, 0.08], [-0.09, 0], [0, -0.08]], e, { mode: M.gold })); for (const y of [0.2, 0.38]) tg.add(sweep([[0.03, 0], [0, 0.03], [-0.03, 0], [0, -0.03]], e.map((q) => V(q.x, y, q.z)), { mode: M.gold }));
    const post = (x, z) => tg.add(lathe([[0.08, 0], [0.08, 0.55], [0.14, 0.6], [0.12, 0.72], [0.02, 0.84]], 8, { mode: M.gold }), M4(x, 0, z)); semi(1.85, 0.6).forEach(([x, z], i) => { if (i % 2 === 0) post(x, z); }); for (const x of [-1.85, 1.85]) for (let i = 1; i < 6; i++) post(x, 0.6 + i * 1.6);
    for (const x of [-1.6, 1.6]) tg.add(deng(0.36, 0.5), M4(x, -1.55, 0.2)); }
  inst(tg, GUAN, (g) => M4(g.p[0], g.p[1], g.p[2], g.a), (g) => GUAN.indexOf(g) + 1);

  let O; const C = new THREE.Color(), mixC = (f) => { const i = clamp(Math.floor(f), 0, 5), j = Math.min(i + 1, 5); return C.copy(pal.value[i]).lerp(pal.value[j], clamp(f - i)); };
  const set = {
    root, look: { key: { dir: [0.35, 1, 0.25], col: 0xfff0d8, int: 2.2 }, fill: { dir: [-0.6, -0.2, 0.6], col: 0x8fa0ff, int: 0.35 }, hemi: { sky: 0xffffff, gnd: 0x303040, int: 0.55 }, env: { id: 'ceng', k: 0.55 }, fog: { col: 0x203040, dens: 0.011, hk: 0, hy: 0, max: 0.92 }, rim: { col: 0xfff2d8, int: 1.1, dir: [0, 1, -0.4], p: 2.6 }, bg: 0x101018, post: { exposure: 1.05, bloom: 0.75, bloomThr: 1.0, bloomWide: 0.6, sat: 1.15, con: 1.1, vig: 0.45 } },
    anchors: { slabs: SLAB, guan: GUAN }, cams: { '5-10': camAt }, yOf, BREAK, GUAN,
    /** 镜头此刻处在第几层（带小数的过渡，换色只用 .12 秒）：0 底 1 青 2 紫 3 绛 4 金 5 白 */
    layerAt(t) { const y = yOf(t) - 3; let f = 0; for (let i = 0; i < 5; i++) f += smooth((y - SLAB[i] + 2.5) / 5); return f; },
    reset() { O = { k: 0, t: null, bing: 0, bingFrom: -20, lit: 1, rod: true, helix: true, hot: 0.1, gold: 0.8 }; },
    /** k 0..1 攀升进度（＝镜头秒数/9.5），bing 0..1 剪影天兵瀑布的疏密，bingFrom 只画悟空头顶多少米以上的，lit 灯火 */
    set(q, c) {
      Object.assign(O, q); const t = O.t ?? O.k * DUR, f = this.layerAt(t); uT.value = t; rod.visible = !!O.rod; helix.visible = O.helix !== false; /* helix:false 不画柱上那道脚印光（他已经离开柱子的时候） */ { const y1 = yOf(t) + leadOf(t), y0 = yOf(t) - 160; rod.position.y = (y0 + y1) / 2; rod.userData.setSize((y1 - y0) / RK, 0.84 / 0.045); rod.userData.set({ flow: 1, hot: O.hot, gold: O.gold, slide: rod.position.y / RK }); /* 铸纹钉在世界里：他在柱上跑，纹就从脚下过去 */
        const P = CELL * 0.42, k0 = Math.floor((yOf(t) - 6) / RK / P); hoops.position.y = k0 * P - rod.position.y / RK; } uLit.value = O.lit; bu.uYw.value = yOf(t); bu.uPhi.value = phiOf(t); bu.uK.value = O.bing; bu.uNr.value = O.bingFrom; bing.visible = O.bing > 0;
      const T = mixC(f).clone(), up = mixC(Math.min(5, f + 1)).clone(), w = clamp(f - 4), g = clamp(f - 3) * (1 - w);
      c.fog({ col: T.clone().multiplyScalar(lerp(0.34, 0.62, w) + 0.1 * g).addScalar(0.012 + 0.10 * w), dens: lerp(0.013, 0.0055, w), max: 0.94 }); c.hemi({ sky: up.clone().lerp(new THREE.Color(1, 1, 1), 0.35), gnd: T.clone().multiplyScalar(0.5), int: 0.5 + 0.6 * w }); c.fill({ col: T.clone().lerp(new THREE.Color(1, 1, 1), 0.2), int: 0.9 }); c.key({ col: up.clone().lerp(new THREE.Color(1, 0.96, 0.86), 0.6), int: 2.2 + 0.6 * w }); const bg = T.clone().multiplyScalar(0.12).lerp(new THREE.Color(0.80, 0.76, 0.66), w); c.look({ bg, post: { exposure: 1.05 + 0.35 * w } }); c.rim({ col: up.clone().lerp(new THREE.Color(1, 1, 1), 0.5), int: 1.1 });
    },
  };
  console.log(`# 构建 cengtian ${(performance.now() - T0).toFixed(0)} ms，楼板高 ${SLAB.map((y) => y.toFixed(0)).join(' ')}，模块 ${L.length}`); return set;
});
