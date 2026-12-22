// 桃灯与小世界：全片唯一的规矩都在这一个文件里。桃在，底下亮；桃没了，底下黑。
//   lamps  桃形发光体 + 朝下的光锥 + 光晕，三次绘制，几千颗也一样
//   worlds 光锥尽头的沙盘小世界，每种样子一次绘制，另加一次炊烟
// 所有实例共用同一份逐实例属性；明灭、飞行、光锥下落都写在属性里，每帧由 set 决定，不累加。
import * as THREE from 'three';
import { fx } from '../../engine/mat.js';
import { V, TAU, clamp, smooth, hash, rng } from '../../lib/util.js';
import { peachGeo } from './nature/flora.js';
import { miniGeo, PART } from './mini.js';

/** 桃的颜色（线性）。home 只给家里那一盏，别处不许用 */
export const TINT = { bai: 0xffefc4, qing: 0xb9e6df, fen: 0xffc3d0, home: 0xff7a3c };
const tcol = (t) => (Array.isArray(t) ? new THREE.Color(...t) : new THREE.Color(TINT[t] ?? t ?? TINT.bai));

// ———————————————————————————————————————————————— 桃
/** 桃身（不带柄叶），半径约 1，桃沟朝 +z，尖朝 -y。被咬过的那颗也从这张皮上刻，形才一样 */
export function taoGeo(c, r, fine = true) {
  const g = peachGeo(c, r), P = [...g.attributes.position.array].map((v, i, a) => (i % 3 === 1 && v > 0 ? v + 0.2 * smooth(v * 1.6) * Math.exp(-(((Math.hypot(a[i - 1], a[i + 1]) - 0.5) / 0.3) ** 2)) * (0.45 + 0.55 * Math.min(1, Math.abs(a[i - 1]) * 2.2)) : v)), N = [...g.attributes.normal.array], B = [], T = [...g.attributes.uv.array], I = [...g.index.array], b = g.attributes.bake;
  if (fine) { // 光滑圆球就是气球。沟要刻进去、两瓣鼓起来，尖要拉长、还歪着一点
    const W = c + 1; for (let k = 0; k < b.count; k++) { const v = b.getW(k), ph = ((k % W) / c) * TAU - Math.PI, st = Math.sin(v * Math.PI), e = Math.exp(-((ph / 0.13) ** 2)), lobe = Math.exp(-(((Math.abs(ph) - 0.52) / 0.34) ** 2)), back = Math.exp(-(((Math.PI - Math.abs(ph)) / 0.5) ** 2)), f = 1 - 0.085 * e * st ** 0.6 + 0.045 * lobe * st - 0.035 * back * st + 0.03 * smooth((v - 0.35) / 0.3) * (1 - smooth((v - 0.72) / 0.2)), t = Math.exp(-(((1 - v) / 0.085) ** 2)); P[k * 3] = P[k * 3] * f + 0.045 * t; P[k * 3 + 2] = P[k * 3 + 2] * f + 0.02 * t; P[k * 3 + 1] -= 0.075 * t; }
    const t = new THREE.BufferGeometry(); t.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); t.setIndex([...g.index.array]); t.computeVertexNormals(); const A = t.attributes.normal.array; for (let i = 0; i < A.length; i++) N[i] = A[i]; for (let j = 0; j <= r; j++) { const a = j * W * 3, d = a + c * 3; for (let q = 0; q < 3; q++) N[a + q] = N[d + q] = (N[a + q] + N[d + q]) / 2; } for (let i = 0; i <= c; i++) { N.splice(i * 3, 3, 0, 1, 0); N.splice((r * W + i) * 3, 3, 0.2, -0.98, 0); }
  }
  for (let i = 0; i < b.count; i++) B.push(b.getX(i), 0, b.getZ(i), b.getW(i)); return { P, N, B, T, I };
}
/** 桃 + 果柄 + 两片叶（+ 断枝），part 写在 bake.y：0 桃身 1 柄 2 叶 3 断枝 */
const bodyCache = {};
function bodyGeo(detail, twig) {
  const key = detail + '|' + twig; if (bodyCache[key]) return bodyCache[key];
  const [c, r] = [[8, 6], [30, 22], [72, 52]][detail], { P, N, B, T, I } = taoGeo(c, r, detail > 0);
  const grid = (nu, nv, f, part, flip, ring = false) => { /* ring：首尾相接的管子，法线绕着圈取，不然接缝上露一道亮线 */ const s = P.length / 3, W = nu + 1, q = [], x = V(), y = V(); for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) q.push(V(...f(i / nu, j / nv))); const at = (i, j) => q[clamp(j, 0, nv) * W + (ring ? (i + nu) % nu : clamp(i, 0, nu))]; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { x.subVectors(at(i + 1, j), at(i - 1, j)); y.subVectors(at(i, j + 1), at(i, j - 1)); x.cross(y); if (flip) x.negate(); if (x.lengthSq() < 1e-14) x.set(0, 1, 0); x.normalize(); P.push(...at(i, j).toArray()); N.push(x.x, x.y, x.z); T.push(i / nu, j / nv); B.push(1, part, 0, j / nv); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = s + j * W + i; flip ? I.push(k, k + W, k + 1, k + 1, k + W, k + W + 1) : I.push(k, k + 1, k + W, k + 1, k + W + 1, k + W); } };
  const pipe = (pts, r0, r1, part) => { const cv = new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), nv = [2, 5, 14][detail], nu = [4, 7, 14][detail], fr = cv.computeFrenetFrames(nv); grid(nu, nv, (u, v) => { const j = Math.round(v * nv), a = u * TAU, w = (r0 + (r1 - r0) * v) * (1 + (detail ? 0.16 * Math.sin(a * 3 + v * 9) + 0.12 * Math.sin(v * 31) : 0) + (part === 3 && detail > 1 ? 0.45 * Math.exp(-(((v - 0.24) / 0.035) ** 2)) + 0.35 * Math.exp(-(((v - 0.76) / 0.03) ** 2)) - 0.10 * Math.sin(a * 5 + v * 40) : 0)), p = cv.getPoint(v); return p.addScaledVector(fr.normals[j], Math.cos(a) * w).addScaledVector(fr.binormals[j], Math.sin(a) * w).toArray(); }, part, true, part === 3 && detail > 1); };
  pipe([[0, 0.66, 0], [0.02, 0.95, 0.02], [-0.03, 1.2, 0], [0.02, 1.46, -0.02]], 0.075, 0.06, 1);
  const nl = [2, 2, 3][detail]; for (let i = 0; i < nl; i++) { const a = [0.5, 2.9, 4.6][i], L = [1.35, 1.15, 0.8][i], o = [0, 1.02 + i * 0.09, 0]; grid([1, 2, 10][detail], [3, 6, 18][detail], (u, v) => { const s = (u - 0.5) * 2, w = 0.27 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(v, 0.8))), 0.85), x = v * L, y = 0.42 * v - 0.95 * v * v * L * 0.6 + Math.abs(s) * w * 0.35 + 0.03 * Math.sin(v * 17) * s; return [o[0] + Math.sin(a) * x + Math.cos(a) * s * w, o[1] + y, Math.cos(a) * x - Math.sin(a) * s * w]; }, 2, true); }
  // 断口：不是锯平的，是掰断的。一圈木茬参差地撕出来，里头露着浅色的木芯
  //   一侧撕得长、一侧齐根断，茬子有粗有细：一圈一样长的尖角会像爪子
  const snap = (c, d, r, len, sd) => { const D = V(...d).normalize(), X = V(0, 1, 0).cross(D).normalize(), Y = D.clone().cross(X), n = 28, fr = (x) => x - Math.floor(x), hs = (i) => fr(Math.sin(i * 12.9898 + sd * 78.233) * 43758.5453), H = Array.from({ length: n }, (_, i) => len * (0.10 + 1.25 * (0.5 + 0.5 * Math.cos((i / n) * TAU - sd * 2.0)) ** 2 * (0.45 + 0.75 * hs(i)) + (i % 2 ? 0.10 : 0.42) * hs(i + 40))); grid(n, 5, (u, v) => { const a = u * TAU, j = Math.round(v * 5), h = H[Math.round(u * n) % n], [w, e] = [[1, -0.02], [0.97, h * 0.35], [0.90, h * 0.8], [0.80, h], [0.50, h * 0.42], [0, len * 0.16]][j]; return V(...c).addScaledVector(X, Math.cos(a) * r * w).addScaledVector(Y, Math.sin(a) * r * w).addScaledVector(D, e).toArray(); }, 4, true, true); };
  if (twig && detail > 1) { // 特写：一枝弯弯的断枝，粗细有起伏，分一根翘起来的小杈，两头都是撕开的茬
    const A = [[-1.42, 1.02, 0.24], [-1.10, 1.30, 0.16], [-0.62, 1.50, 0.02], [0.02, 1.47, -0.02], [0.52, 1.54, -0.10], [0.98, 1.80, -0.16], [1.30, 2.16, -0.10]], C = [[0.50, 1.55, -0.09], [0.78, 1.52, 0.16], [1.06, 1.36, 0.34], [1.24, 1.38, 0.52]], E = [[-0.70, 1.49, 0.03], [-0.86, 1.76, -0.10], [-0.82, 2.06, -0.22]], dir = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    pipe(A, 0.135, 0.075, 3); pipe(C, 0.062, 0.030, 3); pipe(E, 0.055, 0.032, 3); snap(A[0], dir(A[0], A[1]), 0.135, 0.20, 1.1); snap(A[6], dir(A[6], A[5]), 0.075, 0.16, 2.7); snap(E[2], dir(E[2], E[1]), 0.032, 0.07, 0.4);
  } else if (twig) { pipe([[-1.25, 1.12, 0.14], [-0.6, 1.5, 0.02], [0.05, 1.46, -0.02], [0.75, 1.66, -0.14], [1.32, 1.98, -0.1]], 0.13, 0.08, 3); pipe([[0.34, 1.52, -0.05], [0.72, 1.60, 0.20], [1.0, 1.50, 0.36]], 0.07, 0.035, 3); }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); q.setAttribute('bake', new THREE.Float32BufferAttribute(B, 4)); q.setIndex(I); return (bodyCache[key] = q);
}
/** 光锥外壳：略大于真锥的棱台，真正的形状在片元里解析求 */
const shell = (() => { let g; return (n = 8) => { if (g) return g; const P = [], N = [], T = [], I = [], k = 1 / Math.cos(Math.PI / n) * 1.02; for (const y of [0, 1]) for (let i = 0; i < n; i++) { const a = (i / n) * TAU; P.push(Math.sin(a) * k, -y, Math.cos(a) * k); N.push(0, 1, 0); T.push(0, 0); } for (let i = 0; i < n; i++) { const j = (i + 1) % n; I.push(i, n + i, j, j, n + i, n + j); if (i > 1) { I.push(0, i - 1, i); I.push(n, n + i, n + i - 1); } } g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); return g; }; })();

const ATTR = /* glsl */`attribute vec4 aP; attribute vec4 aC; attribute vec4 aL; attribute vec4 aS; uniform float uBreath; varying vec4 vC; varying vec4 vL;
float breath(float s){ return 1.-uBreath*(.30+.30*sin(uTime*(.7+.7*s)+s*40.)); }
vec3 swing(float s, float y){ return vec3(sin(uTime*.6+s*50.),0.,cos(uTime*.47+s*31.))*y*.05; }
`;
const PX = 'float wpp=2.*max(length(cameraPosition-(modelMatrix*vec4(aP.xyz,1.)).xyz),1e-3)/(projectionMatrix[1][1]*max(uRes.y,1.))/max(length(modelMatrix[0].xyz),1e-6);';

/** 桃皮：不透明的一层皮，里头一粒核在发光。光聚在核的位置，透过果肉散出来；皮上有两三块色晕、深深的桃沟、发红的桃尖、一圈绒毛亮边。
 *  q 桃的本地坐标（半径 1） qw 同一点、按世界朝向摆（求“这条视线离核多远”用） N 朝外的法线 T 灯色 v 0 柄 … 1 尖 sm 桃沟 sd 种子 px 一像素多大。被咬过的那颗（peachbite.js）也用它，两颗才是同一颗桃 */
export const SKIN = /* glsl */`float taoSat(vec3 T){ return smoothstep(.75,.95,1.-min(T.r,min(T.g,T.b))/max(T.r,max(T.g,T.b))); }
vec3 taoBlush(vec3 T){ float cool=smoothstep(.0,.15,T.b-T.r), pk=smoothstep(.05,.3,T.b-T.g)*(1.-cool); return mix(mix(mix(vec3(1.,.50,.45),vec3(.94,.24,.46),pk),vec3(.50,.50,.86),cool),vec3(1.,.055,.008),taoSat(T)); }
vec3 taoSkin(vec3 q, vec3 qw, vec3 N, vec3 V, vec3 T, float v, float sm, float sd, float px){
  float nv=clamp(dot(N,V),0.,1.), home=taoSat(T); vec3 qs=q+sd*17.; float f=vnoise(q*1.45+sd*31.), f2=vnoise(q*2.9+sd*11.+4.), st=vnoise(vec3(q.x*9.,q.y*1.7,q.z*9.)+f*2.); float az=atan(q.x,q.z)+sd*6.2831;
  // 色晕：向阳的一大片、肩上一块、桃尖一点；边上顺着果肉的筋散开
  float bl=smoothstep(.32,.80,f*.62+.30*(.5+.5*cos(az-1.1))+.16*v+(st-.5)*.22); bl=max(bl,.6*smoothstep(.52,.86,f2+(st-.5)*.2)*smoothstep(.12,.3,v)); float tip=smoothstep(.78,.97,v+(st-.5)*.06); bl=clamp(max(bl,tip),0.,1.);
  float cool0=smoothstep(.0,.15,T.b-T.r); float pk0=smoothstep(.05,.3,T.b-T.g)*(1.-cool0); vec3 base=mix(mix(T*mix(vec3(.95,.86,.72),vec3(.95,.92,1.12),max(pk0,cool0*.5)),vec3(1.,.36,.055),home),T*T,.25), rose=mix(taoBlush(T),base,.26); vec3 sk=mix(base,rose,bl*mix(.86,.62,cool0)); sk=mix(sk,mix(vec3(.60,.72,.24),base,.35),(1.-smoothstep(.03,.17,v))*.65);
  sk*=.86+.26*st; float sp=smoothstep(.74,.90,vnoise(qs*46.))*(1.-smoothstep(.006,.018,px)); sk*=1.-.15*sp*(1.-.4*bl); // 雀斑
  // 核在里头：视线离核越近，走出来的光越多；色晕厚的地方透得少、也更红
  float tt=dot(qw,V), dd=dot(qw-V*tt,qw-V*tt)+.10*(f-.5); float core=exp(-dd*3.4), wide=exp(-dd*1.15); vec3 inner=mix(mix(T,vec3(1.,.90,.66),.35),vec3(1.,.34,.06),home);
  vec3 c=sk*(.085+.20*pow(nv,.8)); c+=mix(sk,sk*sk,.35)*inner*(wide*.34+core*.62)*mix(1.,.72,bl)*(.35+.65*nv); c+=inner*core*core*.20*(1.-.5*bl);
  // 外面的天光：上头冷、底下暗，皮才有了“面”
  vec3 L=normalize(vec3(-.45,.75,.48)); c+=sk*vec3(.62,.74,1.)*pow(clamp(dot(N,L)*.6+.4,0.,1.),2.)*.17; c+=vec3(.75,.85,1.)*pow(clamp(dot(reflect(-L,N),V),0.,1.),9.)*.05; c*=.74+.26*smoothstep(-.9,.35,N.y);
  float cr=smoothstep(.45,1.,sm)*smoothstep(.03,.16,v)*(1.-.5*smoothstep(.93,1.,v)); c*=1.-.78*cr; c=mix(c,c*mix(rose,base,.4)*1.35,.6*smoothstep(.08,.6,sm)*(1.-cr)*smoothstep(.05,.2,v)); c*=mix(.34,1.,smoothstep(.0,.14,v));
  float fz=vnoise(q*88.)*(1.-smoothstep(.004,.014,px)), ed=1.-nv; c*=.93+.14*fz; c+=mix(mix(T,vec3(1.),.45),vec3(1.,.50,.22),home)*(pow(ed,4.2)*(.24+.50*fz)+.055*pow(ed,2.)); return c; }`;

let MATS;
function mats() {
  if (MATS) return MATS;
  const body = () => fx({ add: false, transparent: false, depthWrite: true, side: THREE.DoubleSide, bake: true, fog: 1, uniforms: { uBreath: { value: 1 }, uInt: { value: 1 }, uWarm: { value: 0 }, uStem: { value: 0 }, uMu: { value: 0 } }, vdecl: ATTR + 'uniform float uStem; varying vec3 vN0; varying vec3 vQw;', decl: 'varying vec4 vC; varying vec4 vL; varying vec3 vN0; varying vec3 vQw; uniform float uInt,uWarm,uStem,uMu;' + SKIN,
    vs: `if(uStem>0.&&bake.y>.5&&bake.y<2.5){ float k=min(uStem,1.), e=k*smoothstep(.98,1.16,p.y); if(bake.y<1.5){ p.xz*=1.-.5*e; p.y-=.20*k*smoothstep(1.05,1.46,p.y); } else p=mix(p,vec3(0.,.98,0.),clamp(uStem-1.,0.,1.)); } vC=vec4(aC.rgb,aC.a*breath(aS.x)); vL=aS; float sc=aP.w*smoothstep(0.,.22,aC.a); float ya=aS.x*43.7; mat2 R=mat2(cos(ya),-sin(ya),sin(ya),cos(ya)); { vec2 tl=aS.yz; p.y-=1.4; float c1=cos(tl.x), s1=sin(tl.x), c2=cos(tl.y), s2=sin(tl.y); mat2 A1=mat2(c1,s1,-s1,c1), A2=mat2(c2,s2,-s2,c2); p.yz=A1*p.yz; n.yz=A1*n.yz; p.xy=A2*p.xy; n.xy=A2*n.xy; p.y+=1.4; } p.xz=R*p.xz; n.xz=R*n.xz; vQw=mat3(modelMatrix)*p/max(length(modelMatrix[0].xyz),1e-6); p+=swing(aS.x,p.y-1.5); ${PX} if(sc<wpp*.7) sc=0.; p=aP.xyz+p*sc; vN0=n;`,
    fs: /* glsl */`vec3 N=normalize(vNW); if(dot(N,vView)<0.) N=-N; float nv=clamp(dot(N,vView),0.,1.); float part=vBake.y; vec3 T=vC.rgb; float k=vC.a; vec3 q=vPos; float px=length(fwidth(vPos));
      if(part<.5) col=taoSkin(q,vQw,N,vView,T,vBake.w,vBake.z,vL.x,px)*k*mix(1.75,1.45,taoSat(T));
      else if(part<2.5&&part>1.5){ float e=abs(vUv.x-.5)*2.; float mid=exp(-e*e*160.); float side=pow(max(0.,.5+.5*sin((vUv.y*13.-e*2.6)*6.2831)),6.)*(1.-smoothstep(.01,.05,px)); float fr=.5+.5*dot(N,vec3(0.,-1.,0.)); float ds=vnoise(q*3.+vL.x*9.); vec3 lf=mix(vec3(.055,.15,.045),vec3(.27,.44,.14),clamp(fr*.75+.25*ds,0.,1.)); lf=mix(lf,vec3(.42,.20,.07),smoothstep(.80,1.,vUv.y+ds*.2)*.6); col=(lf*mix(vec3(1.),T,.45)*(.20+.85*fr*fr)+lf*(mid*.55+side*.22))*k*.95*(.55+.45*smoothstep(0.,.25,vUv.y))+vec3(.55,.68,.9)*pow(clamp(N.y,0.,1.),3.)*.05+pow(1.-nv,3.)*.10*mix(T,vec3(1.),.3); }
      else { float s=vnoise(vec3(q.x*2.2,q.y*9.,q.z*9.))*.7+.3*vnoise(vec3(q.x*7.,q.y*30.,q.z*30.)); vec3 b=mix(vec3(.42,.46,.56),vec3(.86,.89,.95),smoothstep(.2,.8,s)); b=mix(b,mix(vec3(.150,.105,.072),vec3(.52,.385,.27),smoothstep(.2,.8,s)),uMu); /* uMu：灯柄上的断枝要不要是真木头的暖褐（6-5 近景用，默认 0 = 银白） */ if(part<1.5) b=mix(b,vec3(.24,.205,.17)*(.55+.7*s),min(uStem,1.)); float under=.5-.5*N.y; col=b*(.16+.5*under*k+.2*pow(1.-nv,2.))*mix(vec3(1.),T,.6); if(part>3.5){ float ri=vnoise(vec3(q.xy*26.,q.z*26.)); vec3 xin=mix(vec3(.40,.255,.115),vec3(.80,.575,.300),smoothstep(.2,.8,vnoise(vec3(vUv.x*34.,vBake.w*2.6,vL.x*9.))))*(.42+.40*nv)*mix(.50,1.,smoothstep(.98,.55,vBake.w))*mix(b*.9+.1,vec3(1.),smoothstep(.10,.42,vBake.w)); /* 木芯：浅黄褐，纹路顺着茬子走，芯子里头暗 */ col=mix(mix(vec3(.62,.50,.34),vec3(.98,.90,.72),ri)*(.40+.55*nv),xin,uMu); } else if(part>2.5){ float e=smoothstep(.93,1.,max(vBake.w,1.-vBake.w)); col+=mix(vec3(.9,.95,1.),vec3(.34,.25,.16),uMu)*e*(.5+.6*s); col+=b*.22+vec3(.7,.8,1.)*pow(s,8.)*.8*(1.-uMu); col*=1.-.55*uMu*smoothstep(.42,.24,s); } }
      if(part>.5&&uWarm>0.){ float dl=max(length(vQw),.3); float nl=clamp(dot(N,-vQw/dl)*.75+.25,0.,1.); float lw=nl/(.25+dl*dl); col=col*(1.-.55*uWarm*smoothstep(.9,2.2,dl))+(part<2.5&&part>1.5?vec3(.42,.55,.16):vec3(.95,.80,.62))*mix(T,vec3(1.,.72,.38),.45)*lw*1.5*uWarm*k; } // uWarm：枝和叶被自己这盏灯照亮，近的一面暖，远的一头沉下去（6-5 近景用，默认 0）
      col*=uInt;` });
  const halo = () => fx({ uniforms: { uBreath: { value: 1 }, uHalo: { value: 1 }, uGrain: { value: 1 }, uSolo: { value: 0 } }, fog: 1, vdecl: ATTR + 'uniform float uGrain,uSolo;', decl: 'varying vec4 vC; varying vec4 vL; uniform float uHalo;',
    vs: `${PX} float k=aC.a*breath(aS.x); float R=aP.w; float g=max(R,wpp*1.15*uGrain); vec4 mv=viewMatrix*modelMatrix*vec4(aP.xyz,1.); float S=g*5.5; vC=vec4(aC.rgb,k); vL=vec4(g/S, clamp(R/g,0.,1.), smoothstep(.7,3.,R/wpp)*(1.-uSolo), aS.x); if(aC.a<.004) S=0.; vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); vec3 fw=normalize(cameraPosition-(modelMatrix*vec4(aP.xyz,1.)).xyz); mat3 im=transpose(mat3(modelMatrix)); float ms=length(modelMatrix[0].xyz); p=aP.xyz+im*(r*position.x+u*position.y)/ms*S+im*fw/ms*R*1.3;`,
    fs: `float d=length(vPos.xy); if(d>1.) discard; float e=1.-d; e*=e; float g=vL.x; float gl=(exp(-d*7.)*e*.30+exp(-d*2.6)*e*.045)*mix(1.,mix(.12,1.,smoothstep(.45,1.15,d/g)),vL.z); float grain=exp(-d*d/(g*g)*1.1)*(1.-vL.z)*(.5+.5*vL.y)*2.6; vec3 T=vC.rgb; T=mix(T,vec3(1.,.34,.10),.7*smoothstep(.75,.95,1.-min(T.r,min(T.g,T.b))/max(T.r,max(T.g,T.b)))); col=(T*gl*1.5*uHalo+mix(T,vec3(1.),.35)*grain)*vC.a; a=1.;` });
  const cone = () => fx({ side: THREE.BackSide, fog: 1, uniforms: { uBreath: { value: 1 }, uCone: { value: 1 }, uDust: { value: 1 } }, vdecl: ATTR + 'varying vec3 vQ; varying vec3 vO; varying vec4 vG;', decl: 'varying vec4 vC; varying vec4 vL; varying vec3 vQ; varying vec3 vO; varying vec4 vG; uniform float uCone,uDust;',
    vs: /* glsl */`{ ${PX} float len=aL.x, w=max(aL.y,wpp*1.5), r0=max(aL.z,wpp*.45); float on=aC.a*aL.w; vC=vec4(aC.rgb,aC.a*breath(aS.x)*mix(1.,(aL.y+wpp*.5)/(w+wpp*.5),.6)); float s0=r0/w; float y=-position.y; float r=mix(s0,1.,y); p=vec3(position.x*r,y,position.z*r); vQ=p; vec3 o=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-aP.xyz; vO=vec3(o.x/w,-o.y/len,o.z/w); vG=vec4(s0,len/w,aL.w*1.12,aS.x);
      p=aP.xyz+vec3(p.x*w,-y*len,p.z*w); if(on<.004) p=aP.xyz; vL=vec4(w/wpp,aP.w,aS.w,0.); }`,
    fs: /* glsl */`float s0=vG.x, s=1.-s0; vec3 ro=vO, rd=vQ-vO; float A=dot(rd.xz,rd.xz)-s*s*rd.y*rd.y, R0=s0+s*ro.y, B=dot(ro.xz,rd.xz)-s*rd.y*R0, C=dot(ro.xz,ro.xz)-R0*R0; if(abs(A)<1e-6) A=A<0.?-1e-6:1e-6;
      float D=B*B-A*C; if(A>0.&&D<=0.) discard; float sq=sqrt(max(D,0.)); float ta=(-B-sq)/A, tb=(-B+sq)/A; float t0=min(ta,tb), t1=max(ta,tb); if(A<0.){ if(rd.y>0.){ t0=t1; t1=1e4; } else { t1=t0; t0=-1e4; } }
      float iy=abs(rd.y)<1e-6?1e6:1./rd.y; float c0=(0.-ro.y)*iy, c1=(1.-ro.y)*iy; t0=max(max(t0,min(c0,c1)),0.); t1=min(t1,max(c0,c1)); if(t1<=t0) discard;
      float ch=length(rd*vec3(1.,vG.y,1.))*(t1-t0); ch=ch/(1.+ch*.55); float sum=0.; float mo=0.; float near=smoothstep(30.,140.,vL.x)*uDust;
      for(int i=0;i<5;i++){ float t=mix(t0,t1,(float(i)+.5)/5.); vec3 q=ro+rd*t; float y=clamp(q.y,0.,1.); float R=s0+s*y; vec2 e=q.xz/R; float r2=min(dot(e,e),1.); float ax=(.42+.58*pow(1.-y,1.5))/pow(R+.05,.55)*.72; ax*=1.+.7*smoothstep(.80,.98,y); ax*=1.-smoothstep(vG.z-.12,vG.z,y); ax*=1.-vL.z*smoothstep(.52,.97,y); float body=(1.-r2); body*=body; float d=body*.62+exp(-r2*7.)*.75;
        float sh=1.; if(near>0.) sh=mix(1.,.55+.9*vnoise2(e*2.6+vG.w*70.+uTime*.05),near*.8); sum+=d*sh*ax; }
      if(near>0.){ float t=mix(t0,t1,.5); vec3 q=ro+rd*t; float R=s0+s*q.y; vec3 g=vec3(q.x*7.,q.y*vG.y*7.-uTime*.12+vG.w*9.,q.z*7.); vec3 id=floor(g); vec3 h=h33(id+vG.w*13.); vec3 f=fract(g)-.5-(h-.5)*.7; float dd=length(cross(f,normalize(rd*vec3(1.,vG.y,1.)))); mo=exp(-dd*dd*420.)*step(.80,h.x)*(.4+.6*sin(uTime*1.3+h.y*30.)); mo*=max(0.,1.-dot(q.xz,q.xz)/(R*R))*(1.-vL.z*smoothstep(.52,.97,q.y)); }
      float sat=smoothstep(.75,.95,1.-min(vC.r,min(vC.g,vC.b))/max(vC.r,max(vC.g,vC.b))); vec3 T=mix(mix(vC.rgb,vec3(dot(vC.rgb,vec3(.33))),.30),vec3(1.,.33,.10),sat); col=T*(sum/5.*ch*.42+max(mo,0.)*near*1.1)*vC.a*uCone; a=1.;` });
  return (MATS = { body, halo, cone });
}
/** 桃沟的朝向由种子定（着色器里 yaw = seed·43.7）。倒着求一个种子，让沟正好朝着 face */
const seedFor = (o, i) => { const [x, , z] = o.p.isVector3 ? o.p.toArray() : o.p, a = Math.atan2(o.face[0] - x, o.face[2] - z) + (o.turn ?? 0); return ((((a % TAU) + TAU) % TAU) + TAU * (1 + (i % 5))) / 43.7; };
const quad = (() => { let g; return () => (g ??= new THREE.PlaneGeometry(2, 2)); })();
const inst = (g, at) => { const q = new THREE.InstancedBufferGeometry(); q.index = g.index; for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); for (const k in at) q.setAttribute(k, at[k]); return q; };

/**
 * 一批桃灯。items: [{ p:[x,y,z], s 桃的半径（米）, tint, len 光锥长, w 锥底半宽, k 亮度倍率, seed }]
 * body:false 只留光晕与光锥（几百米外的大批灯用它，省面）
 * detail 0 远（几十面）1 中（默认）2 特写；twig 带一小截断枝；cone 是否投光锥
 * set({ k 总亮度, cone 光锥强度 0..1, breath 呼吸 0..1, halo 光晕 0..2, dust 锥内尘埃, stem 0..1 刚摘下的蒂：断口细一半、灰褐（特写用，默认 0），1..2 再把叶子拢回蒂根（手指正盖着的时候用，叶子不从指头里穿出来）, each:(i)=>0..1 逐颗在不在, drop:(i)=>0..1 光锥落下多少, width:(i)=>光锥收窄几成, fade:(i)=>0..1 光锥下半截渐隐到零（底下没有人家接着的用它，免得露出一圈平口；默认 0）, move:(i,out)=>{} 改位置, count })
 * item 另可写 face:[x,y,z] = 桃沟朝着哪一点（世界坐标，近景给镜头位置，再加 turn 偏几弧度），tilt:[前后,左右] 歪几弧度
 * lod:false 这一批不减面（近景的十几二十颗才用；detail 2 且不足三颗时自动如此）
 */
export function lamps({ items = [], twig = false, cone = true, detail = 1, body = true, lod } = {}) {
  const n = Math.max(1, items.length), M = mats(), root = new THREE.Group(), dyn = (k) => new THREE.InstancedBufferAttribute(new Float32Array(n * k), k).setUsage(THREE.DynamicDrawUsage), at = { aP: dyn(4), aC: dyn(4), aL: dyn(4), aS: dyn(4) }, R = rng(items.length * 7 + 3);
  items.forEach((o, i) => { if (o.face) o = { ...o, seed: seedFor(o, i) }; const c = tcol(o.tint), s = o.s ?? 0.15, j = 0.92 + R() * 0.16; at.aP.setXYZW(i, ...(o.p.isVector3 ? o.p.toArray() : o.p), s); at.aC.setXYZW(i, c.r * j, c.g, c.b * (2 - j), o.k ?? 1); at.aL.setXYZW(i, o.len ?? 10, o.w ?? 1, s * 0.55, 1); at.aS.setXYZW(i, o.seed ?? R(), o.tilt?.[0] ?? 0, o.tilt?.[1] ?? 0, 0); });
  const mb = M.body(), mh = M.halo(), mc = cone ? M.cone() : null, add = (g, m, order) => { const q = new THREE.Mesh(inst(g, at), m); q.geometry.instanceCount = items.length; q.frustumCulled = false; q.castShadow = q.receiveShadow = false; q.renderOrder = order; root.add(q); return q; }; mh.uniforms.uSolo.value = body ? 0 : 1;
  const B = body ? add(bodyGeo(detail, twig), mb, 0) : null; if (B) B.userData.inst = { attr: 'aP', r: twig ? 2.6 : 1.3 }; if (B && (lod === false || (lod === undefined && detail > 1 && items.length < 3))) B.userData.lod = false; // 贴脸看的一两颗不减面，轮廓才圆
  // 逐盏剔除、按远近减面，见 engine/passes.js
  const H = add(quad(), mh, 6), K = cone ? add(shell(), mc, 5) : null, out = V(), base = items.map((o) => o.k ?? 1);
  let dirtyP = false, dirtyF = false, last = '';
  const api = {
    root, items, mats: { body: mb, halo: mh, cone: mc },
    reset() { root.visible = true; last = ''; for (const m of [mb, mh, mc]) if (m) m.uniforms.uBreath.value = 0.6; mb.uniforms.uK.value = mh.uniforms.uK.value = 1; mb.uniforms.uStem.value = 0; mh.uniforms.uHalo.value = 1; if (mc) { mc.uniforms.uK.value = 1; mc.uniforms.uCone.value = 1; mc.uniforms.uDust.value = 1; } api.apply({}); },
    apply(o) {
      const A = at.aC.array, L = at.aL.array; for (let i = 0; i < items.length; i++) { A[i * 4 + 3] = base[i] * (o.each ? clamp(o.each(i)) : 1); L[i * 4 + 3] = o.drop ? clamp(o.drop(i)) : 1; L[i * 4 + 1] = (items[i].w ?? 1) * (o.width ? o.width(i) : 1); }
      at.aC.needsUpdate = at.aL.needsUpdate = true; if (o.fade || dirtyF) { const S = at.aS.array; for (let i = 0; i < items.length; i++) S[i * 4 + 3] = o.fade ? clamp(o.fade(i)) : 0; at.aS.needsUpdate = true; dirtyF = !!o.fade; }
      if (o.move || dirtyP) { const P = at.aP.array; for (let i = 0; i < items.length; i++) { const q = items[i].p; q.isVector3 ? out.copy(q) : out.set(q[0], q[1], q[2]); o.move?.(i, out); P[i * 4] = out.x; P[i * 4 + 1] = out.y; P[i * 4 + 2] = out.z; } at.aP.needsUpdate = true; dirtyP = !!o.move; }
    },
    set(o = {}) {
      if (o.k !== undefined) { mb.uniforms.uK.value = o.k; mh.uniforms.uK.value = o.k; if (mc) mc.uniforms.uK.value = o.k; root.visible = o.k > 0.002; }
      if (o.cone !== undefined && K) { mc.uniforms.uCone.value = o.cone; } if (K) K.visible = mc.uniforms.uCone.value > 0.003;
      if (o.breath !== undefined) for (const m of [mb, mh, mc]) if (m) m.uniforms.uBreath.value = o.breath;
      if (o.stem !== undefined) mb.uniforms.uStem.value = o.stem; if (o.halo !== undefined) mh.uniforms.uHalo.value = o.halo; if (o.dust !== undefined && mc) mc.uniforms.uDust.value = o.dust; if (o.grain !== undefined) mh.uniforms.uGrain.value = o.grain;
      if (o.count !== undefined) for (const q of [B, H, K]) if (q) q.geometry.instanceCount = Math.min(items.length, o.count);
      if (o.each || o.drop || o.move || o.width || o.fade) api.apply(o); return api;
    },
  };
  return api;
}

// ———————————————————————————————————————————————— 小世界
const WATTR = 'attribute vec4 aP; attribute vec4 aT; attribute vec4 aW; attribute vec3 aC; attribute vec3 aB; varying vec3 vCol; varying vec4 vW; varying vec3 vT; varying vec3 vN1; varying float vR;';
/** 站在沙盘上的真人投下的影子。沙盘不吃引擎的阴影图（光是从那颗桃上来的，不是主光），所以把人拆成十来节胶囊，顺着桃光解析地投下去：
 *  贴地时又实又准，跳起来就越高越淡、越虚；脚底另有一小团接触暗。uShN=0 时整段跳过 */
const NSH = 11, SHADE = /* glsl */`uniform vec4 uSh[${NSH * 2}]; uniform int uShN;
float shade(vec3 q, vec3 L){ float o=1.; for(int i=0;i<uShN;i++){ vec4 A=uSh[i*2], B=uSh[i*2+1]; vec3 a=A.xyz-q, b=B.xyz-q; float ta=dot(a,L), tb=dot(b,L); vec3 pa=a-L*ta, pb=b-L*tb, ab=pb-pa; float h=clamp(-dot(pa,ab)/max(dot(ab,ab),1e-7),0.,1.); float t=mix(ta,tb,h), r=mix(A.w,B.w,h), d=length(pa+ab*h); if(t<-r) continue; float pn=r*.22+max(t,0.)*.16; float c=smoothstep(r+pn,r-pn,d)*r/(r+pn*.45); o*=1.-.86*clamp(c,0.,1.); vec3 m=mix(a,b,h); float dd=dot(m,m)/(r*r*3.4); o*=1.-.34*exp(-dd); } return o; }`;
// 没有俯视图的粗模用这一粒：全是太阳、没有窗光、没有路、没有浪
const blank = (() => { let t; return () => { if (!t) { t = new THREE.DataTexture(new Uint8Array([255, 0, 0, 0]), 1, 1); t.needsUpdate = true; } return t; }; })();
const worldMat = () => fx({ add: false, transparent: false, depthWrite: true, side: THREE.DoubleSide, bake: true, uniforms: { uFrost: { value: 0 }, uCold: { value: 1 }, uPool: { value: 1 }, uGain: { value: 1 }, uBelow: { value: 0 }, uSpot: { value: new THREE.Vector2(0, 0.55) }, uWin: { value: -1 }, uMap: { value: blank() }, uSh: { value: Array.from({ length: NSH * 2 }, () => new THREE.Vector4()) }, uShN: { value: 0 } }, vdecl: WATTR + 'uniform float uBelow;', decl: 'varying vec3 vCol; varying vec4 vW; varying vec3 vT; varying vec3 vN1; varying float vR; uniform float uFrost,uPool,uGain,uCold,uWin; uniform vec2 uSpot; uniform sampler2D uMap;' + SHADE,
  vs: /* glsl */`vCol=aC; vT=aT.rgb; vW=vec4(aW.x,aW.y,aT.a,bake.z); float cs=cos(aW.z), sn=sin(aW.z); mat2 R=mat2(cs,sn,-sn,cs); vR=length(p.xz); float P=bake.y;
    if(P>4.5&&P<5.5) p.xz+=vec2(sin(uTime*1.1+p.x*9.+aW.y*40.),cos(uTime*.9+p.z*8.))*.006*smoothstep(0.,.3,p.y); if(P>7.5&&P<8.5){ float h=max(0.,p.y); p.x+=sin(uTime*.9)*.03*h*h; p.z+=sin(uTime*.7+1.)*.02*h*h; } if(P>3.5&&P<4.5) p.y+=.004*sin(p.x*14.+uTime*1.2)*sin(p.z*11.-uTime*.9)*step(length(p.xz),.94);
    // 衣裳被风掀着；小人在两个姿势之间来回；灯一灭人就回屋（缩没）
    if(P>9.5&&P<10.5){ float w=bake.w, ph=bake.z*20.; p.x+=w*(.006*sin(uTime*1.3+ph+w*2.)+.005); p.z+=w*w*(.012*sin(uTime*1.7+ph+w*2.6+p.x*30.)+.010); }
    if(P>12.5&&P<13.5){ float s=.5-.5*cos(uTime*bake.w*6.2831+bake.z*40.); p+=aB*s; p=mix(vec3(0.,-.1,0.),p,step(.03,aT.a)); }
    vPos=p; vN1=n; p.xz=R*p.xz; n.xz=R*n.xz; { vec3 cq=cameraPosition-(modelMatrix*vec4(aP.xyz,1.)).xyz; float sk=mix(1.,smoothstep(-.10,.03,cq.y/max(length(cq),1e-3)),uBelow); p=aP.xyz+p*aP.w*step(-.5,aT.w)*sk; }`,
  fs: /* glsl */`vec4 mp=texture2D(uMap,vUv*.5+.5); vec3 N=normalize(vN1), NW=normalize(vNW); float P=vBake.y; bool sprig=abs(P-5.)<.5&&vBake.w>.5; if(dot(NW,vView)<0.&&!sprig){ N=-N; NW=-NW; } float ao=vBake.x, rn=vBake.z, lit=vW.z; vec3 q=vPos; float fw=length(fwidth(q)); vec2 fu=fwidth(vUv); float nv=clamp(dot(NW,vView),0.,1.); if(sprig) nv=max(nv,.35);
    // 一张片子里镂出一小枝叶子：中间一根梗，两边错开着长，梢头一片。退远了（一片叶不到两像素）就收成一个圆角菱形，不闪
    float vein0=1.; if(sprig){ vec2 u=vUv; float nd=step(1.5,vBake.w), sd=sign(u.x-.5), x=abs(u.x-.5)*2.; float cnt=mix(3.6,6.5,nd), s=u.y*cnt-x*mix(1.25,2.6,nd)+.25*sd+rn*3.; float f=abs(fract(s)-.5)*2.; float len=.98*sqrt(clamp(1.15-u.y,0.,1.))*smoothstep(-.05,.18,u.y); float w=mix(.86*pow(clamp(sin(3.1416*clamp(x/max(len,.01),0.,1.)),0.,1.),.62),.42*(1.-x/max(len,.01)),nd); float in1=w-f; float tip=.13*sin(3.1416*clamp((u.y-.62)/.38,0.,1.))-abs(u.x-.5); float in2=max(in1*step(x,len),max(tip*6.,(.035-abs(u.x-.5))*step(u.y,.75)*8.)); float far=smoothstep(.26,.62,max(fu.x,fu.y)*cnt*.8); float di=1.-(x*mix(1.,2.1,nd)+abs(u.y-.5)*2.)*.86; if(mix(in2,di,far)<0.) discard; vein0=mix(mix(.72,1.14,smoothstep(.0,.55,in1))*(1.-.22*smoothstep(.10,.0,f)),1.,far); }
    float roof=step(.5,P)*step(P,1.5), wall=step(1.5,P)*step(P,2.5), win=step(2.5,P)*step(P,3.5), grd=step(P,.5), wat=max(step(3.5,P)*step(P,4.5),grd*smoothstep(.45,.55,vBake.w)), lef=step(4.5,P)*step(P,5.5), spr=step(7.5,P)*step(P,8.5), bir=step(6.5,P)*step(P,7.5), clo=step(9.5,P)*step(P,10.5), drp=step(10.5,P)*step(P,11.5), tha=step(11.5,P)*step(P,12.5), fol=step(12.5,P)*step(P,13.5), jar=step(13.5,P)*step(P,14.5); float top=max(grd,wat*step(3.5,P)); float plain=max(max(lef,fol),clo);
    vec3 b=vCol; float tex=vnoise(q*22.)*(1.-smoothstep(.015,.05,fw)); float fine=vnoise(q*85.)*(1.-smoothstep(.004,.014,fw)); b*=mix(.72+.36*tex+.24*fine,1.02,plain*.8); b=mix(vec3(dot(b,vec3(.3,.55,.15))),b,.94)*.95;
    b*=vein0; if(lef>.5&&rn<.15){ float lf=vnoise(q*vec3(120.,90.,120.)); b*=mix(.85,.40+1.0*smoothstep(.35,.75,lf),1.-smoothstep(.006,.018,fw)); } // 树心那团托底的，也得像一片片叶子
    float sun=mix(1.,mp.r,top), glow=mp.g*1.66*top; vec3 L=normalize(vec3(-.85,2.1,.45)-q*.6); if(uShN>0&&plain<.5){ float hs=shade(q,L); sun*=mix(1.,hs,.92); ao*=mix(1.,hs,.45); }
    if(grd>.5&&mp.b>.004){ // 小路：一块块踩圆了的石板，缝里是土
      vec3 wo=worley2(q.xz*30.); float st=smoothstep(.05,.20,wo.y-wo.x)*(1.-smoothstep(.012,.035,fw)); vec3 pc=mix(vec3(.30,.235,.165),vec3(.66,.60,.49)*(.75+.4*wo.z),mix(.75,st,1.-smoothstep(.012,.035,fw))); b=mix(b,pc*(.80+.3*tex),smoothstep(.12,.62,mp.b+(tex-.5)*.35)); }
    float nl=dot(N,L); float wrap=mix(0.,.35,plain); float dif=pow(clamp((nl+wrap)/(1.+wrap),0.,1.),1.25-.35*plain)*.95+.07*smoothstep(-.6,.6,nl); dif*=sun; float pool=mix(1.,(.05+.95*smoothstep(1.06,.12,vR)),uPool); float spt=mix(1.,smoothstep(uSpot.y+.10,uSpot.y-.13,length(q.xz)+(tex-.5)*.03),uSpot.x); pool*=spt; float lw=uWin<0.?lit:uWin; float up=clamp(N.y,0.,1.);
    float spec=0.;
    if(roof>.5){ float tl=(.5+.5*sin(vUv.x*6.2831*1.2))*(1.-smoothstep(.10,.32,fu.x*1.2)); float rw=fract(vUv.y*2.4+rn), rf=1.-smoothstep(.12,.40,fu.y*2.4); b*=.74+.42*tl; b*=mix(.96,.66+.40*smoothstep(0.,.35,rw)-.14*smoothstep(.85,1.,rw),rf); b*=.86+.28*h21(vec2(floor(vUv.x*1.2-.25),floor(vUv.y*2.4+rn))+rn*9.)*rf; spec=pow(clamp(dot(reflect(-L,N),vec3(vView.x*.0+0.,1.,0.)),0.,1.),6.)*.05; }
    if(tha>.5){ float sf=1.-smoothstep(.0025,.008,fw); float s1=vnoise(vec3(vUv.x*520.,vUv.y*26.,rn*9.)), s2=vnoise(vec3(vUv.x*190.,vUv.y*11.,rn*9.+4.)), s3=vnoise(vec3(vUv.x*70.,vUv.y*7.,rn*9.+8.)); b*=mix(1.,(.52+.62*s1),sf)*mix(1.,.66+.62*s2,1.-smoothstep(.006,.02,fw))*(.74+.46*s3); }
    if(wall>.5){ float e=smoothstep(1.02,.55,vUv.y); ao*=mix(.30,1.,e)*mix(.62,1.,smoothstep(.02,.32,vUv.y)); b=mix(b,vec3(.30,.24,.18),(1.-smoothstep(.1,.45,vUv.y+(tex-.5)*.3))*.35); dif=dif*.8+.16; }
    if(jar>.5) spec=pow(clamp(N.y*.6+nl*.5,0.,1.),14.)*.9;
    if(bir>.5){ vec2 g=vUv; vec3 fe=lin(g*vec2(1.,1.)); float ld=1.-smoothstep(.15,.5,length(fu)); if(rn<.9){ b*=mix(1.,.72+.42*fe.x,ld*.8); b=mix(b,b*.55,fe.y*ld*.5); } }
    if(spr>.5){ float md=abs(vUv.x-.5); float vn=exp(-md*md*900.)+.5*pow(max(0.,sin((vUv.y*9.-md*5.)*6.2831)),8.)*(1.-smoothstep(.004,.02,fw)); if(rn>.5) b*=1.+.5*vn; }
    float foam=0.; if(wat>.5){ float w1=vnoise(vec3(q.xz*9.,uTime*.35)), w2=vnoise(vec3(q.xz*23.,uTime*.6)); float gl=pow(clamp(1.-abs(w1+w2*.5-.75)*2.6,0.,1.),7.); vec3 hw=normalize(L+vec3(vView.x,vView.y,vView.z)); spec=gl*.20+pow(1.-nv,4.)*.35+pow(clamp(hw.y+(w2-.5)*.10,0.,1.),60.)*.9; b*=.7+.6*w1;
      // 浪花：贴岸一道白边，外头两道往岸上推，被噪声撕碎
      float s=mp.a, nz=vnoise(vec3(q.xz*34.,uTime*.5)); float ed=smoothstep(.70,.90,s+(nz-.5)*.22+.05*sin(uTime*1.1+q.x*6.)); float ph=fract(-log(max(s,.02))*.62+uTime*.16+w1*.25); float bd=smoothstep(.0,.10,ph)*smoothstep(.34,.10,ph)*smoothstep(.22,.62,s)*smoothstep(.36,.62,nz+.25*w2); foam=clamp(max(ed*(.55+.6*nz),bd*.8),0.,1.); b=mix(b,vec3(.92,.96,.93),foam); spec*=1.-foam; }
    vec3 Lc=vT*lit; vec3 c=b*Lc*dif*pool*ao*2.35*uGain; c+=b*Lc*pool*.07*ao; c+=b*lit*vec3(.034,.058,.105)*(.45+.65*up)*ao*uGain*mix(1.,1.5,1.-sun); c+=Lc*spec*pool*mix(wat,1.,max(roof,jar)); if(spr>.5) c+=b*Lc*pool*(.45+.9*clamp(-nl+.3,0.,1.)); if(lef>.5) c+=b*(.10+b)*Lc*pool*(.34+.9*clamp(.35-nl,0.,1.))*ao*1.6; if(clo>.5) c+=b*Lc*pool*(.35+.8*clamp(-nl+.2,0.,1.))*.8; if(fol>.5) c+=b*Lc*pool*.20;
    // 窗里的灯：各家不在同一刻熄。整村的光往下退的时候，一扇一扇地黑
    float th=.05+.50*fract(rn*7.7+vW.y); float wl=smoothstep(.10,.45,lw); vec3 warm=vec3(1.,.74,.36); c+=b*warm*glow*wl*1.25*ao; if(wall>.5) c+=b*warm*.05*wl;
    c+=vT*lit*pool*pow(1.-nv,3.)*.10*step(P,7.5)*(1.-win)*mix(.25,1.,spt);
    float cold=1.-clamp(lit*1.3,0.,1.);
    if(win>.5){ float on=step(.12,rn)*smoothstep(th-.05,th+.05,lw), fl=.92+.08*sin(uTime*(1.1+rn*2.)+rn*60.), df=smoothstep(.10,.40,length(fu)*3.), kind=step(.5,fract(rn*13.)); vec2 u=vUv; bool door=u.x<-.5; vec2 g=abs(fract(u*mix(vec2(4.,4.),vec2(3.,5.),kind))-.5); float bar=smoothstep(.47,.40,max(g.x,g.y)); vec2 fr=abs(u-.5); bar*=smoothstep(.49,.45,max(fr.x,fr.y)); vec2 mid=abs(u-vec2(.5,.52))-vec2(.20,.17); bar=mix(bar,1.,kind*smoothstep(.02,-.02,max(mid.x,mid.y))); bar=mix(bar,.80,df); vec2 e=u-vec2(.5,.38); float hot=exp(-dot(e,e)*4.5);
      // 窗纸上偶尔有个人影，慢慢晃
      float who=step(.62,fract(rn*5.3))*(1.-df); vec2 h=(u-vec2(.5+.16*sin(uTime*.23+rn*40.),.44))*vec2(1.15,1.); float sh=max(smoothstep(.155,.125,length(h)),smoothstep(.03,-.02,max(abs(h.x)-.24+.5*max(0.,h.y+.16),h.y+.13))); if(door){ bar=1.; who=0.; hot=.6+.5*(1.-u.y); }
      vec3 on3=mix(vec3(1.,.60,.20),vec3(1.,.83,.50),hot)*(.55+2.0*hot)*fl*mix(1.,.42,sh*who); c=mix(vec3(.030,.020,.012)*(.4+lit),on3,bar)*on+(1.-on)*mix(b*.012,vec3(.036,.050,.080)*(.35+.65*cold*mix(1.,uCold,.6)),bar*.55)*(door?.25:1.); }
    c+=vT*lit*(.035+.10*pow(1.-nv,2.))*smoothstep(.1,-.5,N.y)*mix(.6,1.,ao)*(1.-plain);
    if(drp>.5){ float vv=vUv.y, rb=vnoise(vec3(atan(q.x,q.z)*7.,vv*2.-uTime*.05,1.)); c=vCol*(vT*lit*(.55*pow(1.-vv,2.)+.16)*(.55+.8*rb)+vec3(.05,.09,.13)*cold*(.5+.8*rb)*(1.-.6*vv))+(vT*lit*.5+vec3(.10,.17,.26)*cold)*pow(1.-nv,2.6)*(.35+.5*rb); }
    // 灯灭之后：星光从背后斜过来，屋脊、树冠、山头各剩一道边；霜落在朝天的面上，顺着瓦垄、草茎积着，不是一张白纸
    float fr=mix(.35,1.,uFrost)*cold; float roofs=max(roof,tha); float cap=smoothstep(.25,.85,N.y+.35*(tex-.4))*(.30+.70*fine)*mix(1.,.45+.9*tex,top); vec3 ice=vec3(.34,.50,.74); float star=clamp(dot(NW,vec3(.36,.70,-.62)),0.,1.);
    c+=cold*uCold*mix(2.6,1.,uFrost)*b*vec3(.040,.060,.105)*(.30+.45*up+1.3*star)*ao*mix(uShN>0?.35:.65,1.,sun); c+=ice*fr*mix(1.,uCold,.4)*cap*(.040+.115*roofs*dot(b,vec3(1.1)))*ao*mix(.35,1.,uFrost)*(1.-wat*.7)*(1.-win); c+=ice*fr*uCold*mix(2.4,1.,uFrost)*pow(1.-nv,2.5)*(.07+.12*roofs+.05*lef)*ao*(1.-win)*(1.-top*.75); c+=ice*cold*foam*.05;
    col=c;` });
const smokeMat = () => fx({ add: false, uniforms: { uSmoke: { value: 1 } }, vdecl: 'attribute vec4 aP; attribute vec4 aT; attribute float aLit; varying vec4 vT; varying float vLit;', decl: 'varying vec4 vT; varying float vLit; uniform float uSmoke;',
  vs: 'vT=aT; vLit=aLit; { vec3 c=aP.xyz; vec3 toC=cameraPosition-(modelMatrix*vec4(c,1.)).xyz; vec3 sd=normalize(vec3(toC.z,0.,-toC.x)+vec3(1e-5,0.,0.)); float y=uv.y; float w=aP.w*(.012+.085*y); float sw=sin(uTime*.5+aT.w*30.+y*3.)*.10*y*y+.22*y*y+.045*y*sin(y*8.-uTime*.8+aT.w*50.); p=c+vec3(0.,y*aP.w*1.15,0.)+vec3(sw,0.,sw*.4)*aP.w+sd*(uv.x-.5)*2.*w; }',
  fs: 'float y=vUv.y, x=(vUv.x-.5)*2.; float n=vnoise(vec3(x*1.3+vT.w*40.,y*5.-uTime*.55,uTime*.12)), m=vnoise(vec3(x*3.+n*2.,y*12.-uTime*.9,vT.w*9.)); float e=x+(n-.5)*1.1*y; float d=exp(-e*e*4.5)*smoothstep(0.,.08,y)*pow(1.-y,1.3)*(.45+.8*m); a=d*.27*vLit*uSmoke*(.55+.9*m); col=vT.rgb*vLit*.55;' });

/**
 * 光锥尽头的小世界。items: [{ p, kind:'cun'|'tian'|'dao'|'an'|'niao'|'cao', s 半径（米）, seed, yaw, tint 照它那颗桃的颜色 }]
 * body:false 只留光晕与光锥（几百米外的大批灯用它，省面）
 * detail 0 远（一两百面）1 中 2 特写；variants 每种样子做几个不同的造型
 * set({ lit 总亮 0..1, frost 屋顶结霜, smoke 炊烟, pool 光池收边 0..1, gain, below 1=高过镜头的世界缩没（只会看见黑底，难看）, cold 灭灯后天光的倍数（默认 1；below 的世界挂在亮树底下，默认 5，不然背景一亮它就成了一片黑荷叶）, each:(i)=>0..1 逐个亮暗（负数=整个不画）,
 *       spot 0..1 只照亮光柱脚下 spotR（占半径几成）那一圈、圈外沉进暗蓝, win 窗里的灯单独一个亮度（不写就跟着 lit） })
 */
export function worlds({ items = [], detail = 0, variants = detail ? 1 : 2, smoke = true } = {}) {
  const root = new THREE.Group(), groups = {}, mat = worldMat(), R = rng(items.length + 11); if (detail === 1 && items.length === 1 && /^(cun|dao|tian|an)$/.test(items[0].kind || 'cun')) detail = 2; // 单独摆一座，都是要凑近看的
  items.forEach((o, i) => { const kind = o.kind || 'cun', v = detail ? o.seed ?? 1 : ((o.seed ?? i) % variants) + 1, k = kind + '|' + v; (groups[k] ??= { kind, seed: v, ids: [] }).ids.push(i); });
  const P3 = (p) => (p.isVector3 ? p.toArray() : p), parts = [], SP = [], ST = [], SI = [], yaws = [];
  for (const k in groups) {
    const G = groups[k], g = miniGeo(G.kind, G.seed, detail), n = G.ids.length, aP = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), aT = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage), aW = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    G.ids.forEach((i, j) => { const o = items[i], c = tcol(o.tint || 'bai').lerp(new THREE.Color(1, 0.97, 0.9), o.tint === 'home' ? 0 : 0.35), s = o.s ?? 1.5, yaw = (yaws[i] = o.yaw ?? R() * TAU); aP.setXYZW(j, ...P3(o.p), s); aT.setXYZW(j, c.r, c.g, c.b, 1); aW.setXYZW(j, s, R(), yaw, 0);
      for (const q of (g.userData.smoke || []).slice(0, detail ? 3 : 1)) { const cs = Math.cos(yaw), sn = Math.sin(yaw), [x, y, z] = P3(o.p); SP.push(x + (q[0] * cs - q[2] * sn) * s, y + q[1] * s, z + (q[0] * sn + q[2] * cs) * s, s * (detail ? 0.6 : 1)); ST.push(0.72, 0.8, 0.9, R()); SI.push(i); } });
    let mt = mat; if (g.userData.map) { mt = worldMat(); for (const q in mat.uniforms) if (q !== 'uMap') mt.uniforms[q] = mat.uniforms[q]; mt.uniforms.uMap.value = g.userData.map; } // 同一段程序，只是俯视图各用各的
    const m = new THREE.Mesh(inst(g, { aP, aT, aW }), mt); if (detail) m.userData.inst = { attr: 'aP', r: 1.25 }; m.geometry.instanceCount = n; m.frustumCulled = false; root.add(m); parts.push({ m, aT, ids: G.ids });
  }
  let sm = null, sa = null; if (smoke && SI.length) { sa = new THREE.InstancedBufferAttribute(new Float32Array(SI.length), 1).setUsage(THREE.DynamicDrawUsage); const mt = smokeMat(); sm = new THREE.Mesh(inst(new THREE.PlaneGeometry(1, 1, 1, 8), { aP: new THREE.InstancedBufferAttribute(new Float32Array(SP), 4), aT: new THREE.InstancedBufferAttribute(new Float32Array(ST), 4), aLit: sa }), mt); sm.geometry.instanceCount = SI.length; sm.frustumCulled = false; sm.renderOrder = 4; root.add(sm); }
  let each = null, lit = 1; const val = (i) => { const e = each ? each(i) : 1; return e < 0 ? -1 : clamp(lit * clamp(e)); };
  const push = () => { for (const p of parts) { p.ids.forEach((i, j) => { p.aT.array[j * 4 + 3] = val(i); }); p.aT.needsUpdate = true; } if (sm) { SI.forEach((i, j) => { sa.array[j] = Math.max(0, val(i)); }); sa.needsUpdate = true; } };
  /** 把活人投到第 i 座沙盘上：每帧姿态定了以后调用（布景的 commit 里最稳）。actors 角色数组 */
  const BONES = [['chest', 'hips', 0.085, 0.080], ['head', 'head', 0.165, 0.165, 0.07], ['armL', 'foreL', 0.036, 0.032], ['foreL', 'handL', 0.032, 0.036], ['armR', 'foreR', 0.036, 0.032], ['foreR', 'handR', 0.032, 0.036], ['legL', 'shinL', 0.056, 0.046], ['shinL', 'footL', 0.044, 0.050], ['legR', 'shinR', 0.056, 0.046], ['shinR', 'footR', 0.044, 0.050]], wa = V();
  const cast = (actors, i = 0) => { const U = mat.uniforms, S = U.uSh.value, o = items[i], P0 = P3(o.p), s = o.s ?? 1.5, y = yaws[i], cs = Math.cos(y), sn = Math.sin(y); let n = 0; const put = (w, r, up, H) => { const x = (w.x - P0[0]) / s, z = (w.z - P0[2]) / s; S[n++].set(cs * x + sn * z, (w.y - P0[1]) / s + up * H, -sn * x + cs * z, r * H); };
    for (const a of actors) { if (!a?.root?.visible || !a.point || a.busy) continue; const H = (a.H ?? 1.08) * a.root.scale.y / s; for (const [p, q, r0, r1, up = 0] of BONES) { if (n > NSH * 2 - 2) break; put(a.point(p, wa), r0, up, H); put(a.point(q, wa), r1, up, H); } } U.uShN.value = n >> 1; return api; };
  const api = {
    root, items, mat, cast,
    reset() { lit = 1; each = null; const q = mat.uniforms; q.uShN.value = 0; q.uFrost.value = 0.6; q.uPool.value = 1; q.uGain.value = 1; q.uBelow.value = 0; q.uCold.value = 1; q.uK.value = 1; q.uSpot.value.set(0, 0.55); q.uWin.value = -1; if (sm) { sm.material.uniforms.uSmoke.value = 1; sm.visible = true; } root.visible = true; push(); },
    set(o = {}) { const q = mat.uniforms; if (o.spot !== undefined) q.uSpot.value.x = o.spot; if (o.spotR !== undefined) q.uSpot.value.y = o.spotR; if (o.win !== undefined) q.uWin.value = o.win; if (o.frost !== undefined) q.uFrost.value = o.frost; if (o.pool !== undefined) q.uPool.value = o.pool; if (o.gain !== undefined) q.uGain.value = o.gain; if (o.below !== undefined) { q.uBelow.value = o.below; if (o.cold === undefined) q.uCold.value = o.below ? 5 : 1; } if (o.cold !== undefined) q.uCold.value = o.cold; if (o.smoke !== undefined && sm) { sm.material.uniforms.uSmoke.value = o.smoke; sm.visible = o.smoke > 0.01; } if (o.lit !== undefined) lit = o.lit; if (o.each) each = o.each; if (o.lit !== undefined || o.each) push(); return api; },
  };
  return api;
}
export { miniGeo, PART };
