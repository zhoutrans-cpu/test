// 凌霄殿的外形（7-1 收尾、6-7 大远景）：只在一两百米外看几秒，不求细，求剪影。
// 重檐庑殿顶、檐角高高翘起，正脊当中被捅出一个豁口，光从里头透上来；两侧矮殿一层层退远，台基下半截沉在云里。
// 颜色全压成深蓝，只有脊和檐口有一线边光：7-1 是如来那一侧的暗金，6-7 是星光的冷蓝。
import * as THREE from 'three';
import { mat, mesh, fx } from '../../engine/mat.js';
import { Geo, box, sweep, prism, grid, M4, M4e } from './arch/prim.js';
import { D, LX, BREAK } from './lx_mats.js';
import { clamp, lerp, hash, TAU } from '../../lib/util.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), ZC = (D.zf + D.zw) / 2, HZ = (D.zf - D.zw) / 2;
// 纹样：1 瓦面 2 脊与檐口（吃边光） 3 台基 4 梁柱斗拱（近黑） 5 断瓦断椽（在破口里，不再被洞裁掉） 6 灯屏窗（uLant 才亮）
const W = { tile: 1, ridge: 2, base: 3, wood: 4, snap: 5, win: 6 };

/** 一层坡顶：檐口矩形 → 上口矩形（或一条正脊）。四角起翘、往外伸，坡面下缓上陡。返回按 (面, u, b) 取点的函数 */
function slope(G, { x0, z0, y0, x1, z1, y1, zc = ZC, zt = zc, up, out = 1.6, nu = 28, nv = 9 }) {
  const f = (b) => 0.42 * b + 0.58 * Math.pow(b, 2.1), at = (s, ax, u, b) => { const k = Math.pow(Math.abs(u), 4.5) * (1 - b) ** 2.2, X = lerp(x0, x1, b), Z = lerp(z0, z1, b), zz = lerp(zc, zt, b), e = out * k, y = lerp(y0, y1, f(b)) + up * k; return ax ? V(s * (X + e), y, zz - s * u * (Z + e)) : V(s * u * (X + e), y, zz + s * (Z + e)); };
  for (let i = 0; i < 4; i++) { const s = i < 2 ? 1 : -1, ax = i % 2; G.add(grid(nu, nv, (a, b) => ({ p: at(s, ax, a * 2 - 1, b), u: [(a * 2 - 1) * (ax ? z0 : x0), b * 12] }), { mode: W.tile }));
    G.add(grid(nu, 1, (a, b) => { const p = at(s, ax, a * 2 - 1, 0); p.y += 0.12 - b * 0.62; return { p, u: [a, b] }; }, { mode: W.ridge })); // 檐口的厚边：剪影里那条弯弯的亮线
  }
  return { at, eave: (s, ax, u) => at(s, ax, u, 0) };
}
const bar = (G, pts, w, h, mode = W.ridge, scale) => G.add(sweep([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], pts, { mode, ...(scale ? { scale } : {}) }));
/** 四条垂脊：顺着屋角往下走，到檐角再往上挑一截；脊上几只小兽只是几粒凸起 */
function hips(G, R, w, h, beasts = 0, tip = 1.5) {
  for (const s of [1, -1]) for (const q of [1, -1]) { const P = []; for (let i = 0; i <= 14; i++) { const b = 1 - i / 14; P.push(R.at(s, 0, q, b)); } const a = P[14], d = a.clone().sub(P[12]).setY(0).normalize(); P.push(a.clone().addScaledVector(d, tip * 0.7).add(V(0, tip * 0.55, 0)), a.clone().addScaledVector(d, tip * 1.05).add(V(0, tip * 1.35, 0))); bar(G, P, w, h, W.ridge, (k) => 1 - 0.75 * Math.max(0, k - 0.86) / 0.14);
    if (s > 0) for (let i = 0; i < beasts; i++) { const p = R.at(s, 0, q, 0.03 + i * 0.045); G.add(box(0.42, 1.15, 0.42, 0, W.ridge), M4(p.x, p.y + h + 0.45, p.z)); } }
}
/** 鸱吻：正脊两头，尾巴往里卷 */
const wen = (G, x, y, z, s, k) => G.add(prism([[-0.9, 0], [0.9, 0], [1.25, 0.9], [1.0, 1.9], [1.35, 2.7], [0.9, 3.5], [0.0, 3.75], [-0.75, 3.3], [-0.55, 2.8], [0.05, 2.95], [0.35, 2.45], [-0.15, 1.8], [-0.95, 1.2]].map(([a, b]) => [a * s, b]), 1.0, 0.08, { mode: W.ridge }), M4(x, y, z, 0, k));

/** 建外形。返回 { root, set({ gold }) } */
export function exterior() {
  const root = new THREE.Group(), G = new Geo(); root.name = 'wai';
  // —— 台基三层（尺寸和 6-7 的栏杆对着）、殿身的柱子
  const bx = (w, h, d, x, y, z, m) => G.add(box(w, h, d, 0, m), M4(x, y, z));
  bx(44, 3, HZ * 2 + 18, 0, -1.6, ZC, W.base); bx(52, 3.4, HZ * 2 + 26, 0, -4.8, ZC, W.base); bx(62, 4, HZ * 2 + 36, 0, -8.5, ZC, W.base);
  for (let i = -4; i <= 3; i++) bx(0.9, 13.5, 0.9, (i + 0.5) * 4.4, 6.7, D.zf + 1.5, W.wood); for (const s of [-1, 1]) for (let i = 0; i <= 9; i++) bx(0.9, 13.5, 0.9, s * (D.wx + 1.5), 6.7, D.zf - i * 5.33, W.wood);
  // 窗：通长灯屏，像灯笼的绢面；当中一间空着，是殿门
  const pane = (c, X, h) => { const g = new Geo(), n = X.clone().cross(V(0, h, 0)).normalize(), hx = X.length(), q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => g.v(c.x + X.x * a, c.y + h * b, c.z + X.z * a, n.x, n.y, n.z, a * hx, b * h, 1, W.win, hx, h)); g.q(...q); G.add(g); };
  for (let i = -3; i <= 3; i++) if (i) pane(V(i * 4.4, 6.9, D.zf + 1.2), V(2.0, 0, 0), 6.1); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) pane(V(s * (D.wx + 1.2), 6.9, D.zf - 2.6 - i * 5.4), V(0, 0, -s * 2.45), 6.1);
  // —— 下檐、两层檐之间的斗拱墙、上檐与正脊
  const lo = slope(G, { x0: 22.6, z0: HZ + 8.5, y0: 12.9, x1: 17.2, z1: HZ + 1.6, y1: 18.4, up: 3.4 }); hips(G, lo, 0.75, 0.6, 5, 1.6);
  bx(33.6, 3.8, HZ * 2 + 2.6, 0, 19.2, ZC, W.wood); for (let i = -7; i <= 7; i++) bx(0.9, 1.5, 1.6, i * 2.35, 20.4, ZC + HZ + 1.9, W.wood);
  bx(4.4, 13, 0.4, 0, 6.6, D.zf + 0.9, W.wood); bx(31, 2, 0.4, 0, 0.2, D.zf + 0.9, W.wood); /* 殿门关着：开着会露出里头一块灰白的地 */ bx(2 * D.wx + 5, 1.6, 1.0, 0, 13.4, D.zf + 1.6, W.wood);
  const RL = 12.2, RY = 33.6, hi = slope(G, { x0: 20.6, z0: HZ + 6.2, y0: 21.4, x1: RL, z1: 0.02, y1: RY, zt: D.dz, up: 4.0, out: 2.0, nv: 14 }); hips(G, hi, 0.9, 0.7, 7, 1.9);
  bar(G, Array.from({ length: 13 }, (_, i) => V(lerp(-RL, RL, i / 12), RY - 0.35 + 0.5 * Math.abs(i / 6 - 1) ** 3, D.dz)), 1.3, 1.9); for (const s of [-1, 1]) wen(G, s * RL, RY + 0.6, D.dz, s, 1.35);
  // —— 破口：一圈断椽斜斜支棱着，几片断瓦翻起来，长短高低都不一样
  for (let i = 0; i < 22; i++) { const a = ((i + 0.7 * (hash(i * 1.9) - 0.5)) / 22) * TAU, R0 = 9.0, R1 = R0 - 1.8 - 3.2 * hash(i * 3.3), o = V(Math.cos(a), 0, Math.sin(a)), y = (r) => RY - 0.42 * r * Math.abs(o.z) - 0.75, dy = -0.5 - 1.5 * hash(i * 7.1); bar(G, [o.clone().multiplyScalar(R0).add(V(0, y(R0), D.dz)), o.clone().multiplyScalar(R1).add(V(0, y(R1) + dy * 0.6, D.dz))], 0.34, 0.42, W.snap); }
  for (let i = 0; i < 17; i++) { const a = (i / 17) * TAU + 0.5 * hash(i * 5.7), r = 7.0 + 1.6 * hash(i * 2.3), z = Math.sin(a) * r, y = RY - 0.40 * Math.abs(z) - 0.2, w = 0.9 + 1.0 * hash(i * 4.1), h = 1.0 + 2.1 * hash(i * 6.3) ** 1.5, tw = (hash(i * 8.9) - 0.5) * 0.8; G.add(prism([[-w, -0.6], [w, -0.6], [w * 0.75, h * 0.55], [w * 0.2, h * 0.45], [tw, h], [-w * 0.55, h * 0.4], [-w * 0.9, h * 0.7]], 0.3, 0, { mode: W.snap }), M4e([Math.cos(a) * r, y, D.dz + z], [0.35 * (hash(i * 3.7) - 0.2), Math.PI / 2 - a, 0.5 * (hash(i * 9.7) - 0.5)])); }
  // —— 两侧矮殿：一对近的、一对远的，檐口都低过主殿的下檐，把主殿托高
  const side = (x, z, k, y) => { const g = new Geo(), q = (w, h, d, a, b, c, m) => g.add(box(w, h, d, 0, m), M4(a, b, c)); q(20, 11, 17, 0, -0.5, 0, W.wood); q(28, 7, 25, 0, -9, 0, W.base); q(32, 46, 29, 0, -35, 0, W.base); /* 台基一直扎进云底：只做到云面，云薄的地方会露出一道悬空的平底 */ const r = slope(g, { x0: 14.2, z0: 11.8, y0: 5.2, x1: 7.2, z1: 0.02, y1: 12.4, zc: 0, up: 2.2, out: 1.2, nu: 16, nv: 6 }); hips(g, r, 0.8, 0.65, 0, 1.2); bar(g, [V(-7.2, 12.25, 0), V(0, 12.05, 0), V(7.2, 12.25, 0)], 0.9, 1.2); for (const s of [-1, 1]) wen(g, s * 7.2, 12.8, 0, s, 0.85); G.add(g, M4(x, y, z, 0, k)); };
  side(-41, 6, 0.94, -4.4); side(43, 4, 1, -2.2); side(-67, -34, 0.9, -9.5); side(71, -34, 0.95, -5.5); // 左边两座压低一点：如来的下巴在那上头

  const uHole = { value: 0 }; // 外头看的洞比殿里那个大一圈，正脊上的豁口才够深
  const u = { uEdge: { value: new THREE.Color() }, uEdgeD: { value: new THREE.Vector3(-0.72, 0.42, -0.55).normalize() }, uIn: { value: 1 } };
  const m = mat({ color: 0xffffff, bake: true, roughness: 0.75, rim: 0.25, side: THREE.DoubleSide, envMapIntensity: 0.4, uniforms: { uHole, uLant: LX.uLant, uHoleC: LX.uHoleC, uCrk: LX.uCrk, uNight: LX.uNight, ...u }, decl: 'uniform float uNight,uIn,uLant; uniform vec3 uEdge,uEdgeD;' + BREAK, surf: /* glsl */`
    float m=bk.y; float nz=vnoise(wp*.35)*.6+vnoise(wp*1.3)*.4; float hd=length(wp.xz-uHoleC); vec3 deep=vec3(.020,.036,.074); s.col=deep; s.rim=.25; s.metal=0.;
    /* 边光只落在朝着光的一侧，离光越远越淡 */ float side=smoothstep(34.,-26.,wp.x)*mix(.62,1.,smoothstep(-14.,-20.,wp.x)); side=max(side,.10+.24*min(uLant,1.));  float to=clamp(dot(n,uEdgeD)*.75+.35,0.,1.);
    if(uHole>.01&&m<2.5&&wp.y>20.){ vec2 b=broken(wp,vec3(0.,1.,0.)); /* 破口边上的瓦被里头的光照透 */ s.emit+=vec3(1.,.66,.30)*b.y*.30*uIn; }
    if(m<1.5){ float x=abs(fract(uv.x*.9)-.5)*2., k=lod(.9); s.col=mix(deep*.95,deep*(.55+.9*smoothstep(1.,.25,x)),k)*(.75+.5*nz); s.rough=.62; if(!gl_FrontFacing) s.emit+=vec3(1.,.62,.27)*.80*uIn*exp(-max(hd-6.,0.)*.22)*step(20.,wp.y); }
    else if(m<2.5){ s.col=deep*1.25; s.emit+=uEdge*(.22+.78*to)*side*(.55+.9*nz*nz*1.4); s.rim=.8; }
    else if(m<3.5){ float up=smoothstep(.4,.9,n.y); s.col=mix(deep*.75,deep*1.7,up)*(.8+.4*nz); s.rim=0.; }
    else if(m<4.5){ s.col=vec3(.010,.015,.030); s.rim=.12; }
    else if(m>5.5){ s.col=deep*1.35; s.rim=0.; s.emit+=vec3(.89,.70,.44)*uLant*2.3*(.62+.38*vnoise(vec3(uv*.22,1.)))*smoothstep(-1.15,.1,uv.y/bk.w+.15); }
    else { s.col=vec3(.050,.042,.040); float inr=smoothstep(9.6,5.2,hd); s.emit+=vec3(1.,.64,.29)*uIn*(.07+1.1*inr*inr)*(.45+.55*clamp(-n.y*.5+.6-dot(n.xz,normalize(wp.xz-uHoleC+1e-4))*.4,0.,1.)); s.emit+=uEdge*to*.25*side; s.rim=.4; }
    s.ao=1.;` });
  root.add(mesh(G.build(), m, { cast: false, receive: false, cull: false }));
  // —— 云：一片片朝着镜头的云头，下半截台基沉在里面。顶上借一点光，底下化进夜色
  const L = [[-27, -3.5, 52, 40, 11], [22, -5, 50, 42, 10], [-62, -5, 47, 50, 13], [74, -5, 47, 50, 13], [2, -9, 64, 66, 12], [-50, -13, 58, 60, 14], [56, -12, 56, 60, 14], [-104, -13, 24, 46, 15], [112, -14, 24, 44, 15]], cg = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(2, 2)), aC = new Float32Array(L.length * 4), aD = new Float32Array(L.length * 2); L.forEach(([x, y, z, w, h], i) => { aC.set([x, y, z, w], i * 4); aD.set([h, i * 3.71], i * 2); }); cg.setAttribute('aC', new THREE.InstancedBufferAttribute(aC, 4)); cg.setAttribute('aD', new THREE.InstancedBufferAttribute(aD, 2)); cg.instanceCount = L.length;
  const cm = fx({ add: false, fog: 0, uniforms: { uTop: { value: new THREE.Color() }, uBot: { value: new THREE.Color(0.012, 0.022, 0.048) } }, vdecl: 'attribute vec4 aC; attribute vec2 aD; varying vec3 vQ;', decl: 'varying vec3 vQ; uniform vec3 uTop,uBot; float cl(vec3 q){ return fbm3(q*.8)*.55+.45*(1.-worley(q*vec3(1.1,1.0,1.)+fbm3(q*1.7)*.6).x); }',
    vs: 'vec2 vw=cameraPosition.xz-aC.xz; vec2 sd=normalize(vec2(vw.y,-vw.x)); p=vec3(aC.x+sd.x*position.x*aC.w,aC.y+position.y*aD.x,aC.z+sd.y*position.x*aC.w); vQ=vec3(position.x*aC.w,position.y*aD.x,aD.y);',
    fs: /* glsl */`vec2 e=vUv*2.-1.; vec3 q=vec3(vQ.x*.075,vQ.y*.125,vQ.z+uTime*.012); float n0=cl(q), n1=cl(q+vec3(-.10,.16,0.)); float env=.86-1.0*max(e.y,-.35)-.75*pow(abs(e.x),3.); float d=env+(n0-.5)*2.2; a=smoothstep(.10,.75,d)*smoothstep(1.,.72,abs(e.x))*smoothstep(1.,.7,e.y); float lt=clamp((n0-n1)*3.2+.30,0.,1.)*smoothstep(-.9,.7,e.y); lt*=lt; col=mix(uBot,uTop,lt)*(1.-.35*smoothstep(-30.,70.,vWPos.x)); a*=uK; col*=a;` });
  const cloud = new THREE.Mesh(cg, cm); cloud.frustumCulled = false; cloud.renderOrder = 4; root.add(cloud);
  return { root, m, set({ gold = 1 }) { // gold 1：如来在一旁（7-1）；0：灯河刚涌出去、满天星光（6-7）
    uHole.value = LX.uHole.value * 1.28; u.uEdge.value.setRGB(lerp(0.11, 0.62, gold), lerp(0.16, 0.36, gold), lerp(0.30, 0.13, gold)); cm.uniforms.uTop.value.setRGB(lerp(0.075, 0.135, gold), lerp(0.105, 0.105, gold), lerp(0.185, 0.110, gold)); } };
}
