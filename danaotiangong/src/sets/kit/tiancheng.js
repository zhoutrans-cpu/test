// 天城：一圈套一圈的白金光城（2-4）。大形是九重莲座与倒垂的莲蓬，中形是门阙、楼、塔、桥、瀑布、长幡、天舟，小形是栏杆、窗、瓦垄、灯火、树。
// 原点＝最外一环的圆心。城的一切共用一个材质，靠 bake.y 的编号分质感；被顶那一下的颤动在顶点着色器里由圆心向外传。
// 光的逻辑：太阳在左后方。受光面是白的，背光面靠云海的反光和天光，是带青的冷影；金只在瓦、边线、脊饰上；青绿朱只在屋脊与斗拱。
import * as THREE from 'three';
import { mat, fx, mesh } from '../../engine/mat.js';
import { V, clamp, lerp, rng, smooth, hash, TAU } from '../../lib/util.js';
import { Geo, box, lathe, sweep, grid, M4, memo } from './arch/prim.js';

/** 六环：[半径, 半宽, 高]，由外到内 */
export const RINGS = [[1000, 34, 0], [868, 40, 26], [728, 42, 62], [590, 42, 108], [456, 42, 164], [330, 40, 232]];
export const BOTTOM = [0, -420, 0];         // 城底正中：棒尖顶上去的一点
const PY = (y) => 224 + (y - 224) * 1.4;    // 垂莲往下拉长，好让外环挡不住它
const M = { wall: 0, roof: 1, jade: 2, gold: 3, petal: 4, under: 5, ship: 6, win: 7, sail: 8, ridge: 9, flag: 10, flag2: 11, flag3: 12, tree: 13, rail: 14, body: 15 };

// —— 小楼：台基 + 墙身 + 翘角庑殿顶。bake.z 记从屋脊中线到戗脊的 -1..1，着色器在那里描出戗脊
function roofLow(G, A, B, H, rd, y0) {
  const L = [0, 0.42, 1], US = [-1, -0.68, 0.68, 1], nu = 3, P = (sx, u, v, side) => { const a = lerp(A, rd, v), b = lerp(B, 0, v), lift = 0.2 * H * Math.pow(Math.abs(u), 3) * (1 - v) ** 2, y = y0 + H * Math.pow(v, 1.45) + lift; return side ? V(sx * a, y, u * b) : V(u * a, y, sx * b); };
  for (const side of [0, 1]) for (const s of [1, -1]) for (let j = 0; j < 2; j++) for (let i = 0; i < nu; i++) {
    const u0 = US[i], u1 = US[i + 1], a = P(s, u0, L[j], side), b = P(s, u1, L[j], side), c = P(s, u1, L[j + 1], side), d = P(s, u0, L[j + 1], side), n = V().crossVectors(b.clone().sub(a), d.clone().sub(a)); if (n.lengthSq() < 1e-8) n.set(0, 1, 0); n.normalize(); if (n.y < 0) n.negate();
    const flat = (p, w, u) => G.v(p.x, p.y, p.z, n.x, n.y, n.z, side ? p.z : p.x, w * H * 1.3, 1, M.roof, u, H), q = [flat(a, L[j], u0), flat(b, L[j], u1), flat(c, L[j + 1], u1), flat(d, L[j + 1], u0)]; const cr = V().crossVectors(b.clone().sub(a), c.clone().sub(a)).dot(n) >= 0; cr ? G.q(q[0], q[1], q[2], q[3]) : G.q(q[0], q[3], q[2], q[1]);
  }
  G.add(box(A * 1.72, 0.26 * H, B * 1.72, 0, M.under), M4(0, y0 - 0.10 * H, 0)); if (rd > 0) { G.add(box(rd * 2.1, 0.2 * H, 0.13 * H, 0, M.ridge), M4(0, y0 + H * 1.05, 0)); for (const s of [1, -1]) G.add(box(0.12 * H, 0.42 * H, 0.16 * H, 0, M.gold), M4(s * rd * 1.04, y0 + H * 1.14, 0)); }
}
const bx = (G, w, h, d, x, y, z, m) => G.add(box(w, h, d, 0, m), M4(x, y, z));
const hallLow = (tiers = 1, A = 9, B = 6) => memo(`tc|${tiers}|${A}|${B}`, () => { const G = new Geo(); bx(G, A * 2.7, 2.4, B * 3, 0, 1.2, 0, M.jade); let y = 2.4, a = A, b = B; for (let i = 0; i < tiers; i++) { const h = i ? 3.6 : 5.8; bx(G, a * 2, h, b * 2, 0, y + h / 2, 0, M.wall); y += h; const last = i === tiers - 1; roofLow(G, a * 1.5, b * 1.6, last ? 6.2 : 3.6, a * 0.62, y - 0.2); y += last ? 5 : 2.2; a *= 0.76; b *= 0.74; } return G; });
const towerLow = () => memo('tctower', () => { const G = new Geo(); let y = 0, r = 4.6; G.add(lathe([[7, 0], [7, 2.2], [0.001, 2.2]], 8, { facet: true, mode: M.jade })); y = 2.2; for (let i = 0; i < 7; i++) { G.add(lathe([[r, y], [r, y + 3.8]], 8, { facet: true, mode: M.wall })); G.add(lathe([[r * 1.72, y + 3.9], [r * 1.1, y + 4.7], [r * 0.8, y + 5.6]], 8, { facet: true, mode: M.roof })); G.add(lathe([[r * 0.9, y + 3.5], [r * 1.72, y + 3.9]], 8, { facet: true, mode: M.under })); y += 5.2; r *= 0.88; } G.add(lathe([[0.9, 0], [1.3, 1.2], [0.4, 3], [0.9, 4], [0.2, 6], [0.001, 13]], 6, { mode: M.gold }), M4(0, y, 0)); for (let j = 0; j < G.count; j++) if (G.b[j * 4 + 1] === M.roof) G.b[j * 4 + 2] = 0; return G; });
const gateLow = () => memo('tcgate', () => { const G = new Geo(); for (const s of [1, -1]) { bx(G, 7, 15, 9, s * 11, 7.5, 0, M.wall); G.add(hallLow(1, 4.4, 4), M4(s * 11, 14, 0)); } bx(G, 15, 6, 6.5, 0, 12.4, 0, M.wall); G.add(hallLow(2, 8, 4.4), M4(0, 14.6, 0)); return G; });
/** 莲瓣：根在原点，向 +Z 伸出并向上翘 */
const petalGeo = (nu = 6, nv = 8) => memo('tcpetal' + nu, () => grid(nu, nv, (u, v) => { const w = Math.pow(Math.sin(Math.PI * Math.pow(clamp(v * 0.94 + 0.06), 0.72)), 0.8) * (1 - 0.15 * v), x = (u - 0.5) * 2 * w * 0.5, z = Math.sin(v * 1.25), y = -0.34 + 0.42 * v * v + 0.30 * v * v * v + 0.55 * x * x * (1 - v * 0.5); return { p: V(x, y, z), u: [(u - 0.5) * 2, v], ao: 0.45 + 0.55 * v }; }, { mode: M.petal }));
/** 长幡：旗杆 + 横担 + 三丈长的一幅 */
const flagGeo = (k) => memo('tcflag' + k, () => { const G = new Geo(); bx(G, 0.55, 40, 0.55, 0, 20, 0, M.gold); G.add(lathe([[0.001, 0], [1.1, 1], [0.5, 2.4], [0.001, 5]], 6, { mode: M.gold }), M4(0, 40, 0)); bx(G, 6.4, 0.5, 0.5, 3.0, 37.5, 0, M.gold); G.add(grid(1, 7, (u, v) => ({ p: V(0.8 + u * 5, 37 - v * 29, 0), u: [u * 2 - 1, v], ao: 1 }), { mode: M.flag + k })); return G; });
/** 一小丛树：三团压扁的六面球，像盆景里的松 */
const treeGeo = () => memo('tctree', () => { const G = new Geo(); for (const [x, y, z, s] of [[0.6, 4.2, 0, 3.6], [-2.2, 2.9, -0.6, 2.7]]) G.add(lathe([[0.001, -0.42 * s], [0.9 * s, -0.12 * s], [0.62 * s, 0.34 * s], [0.001, 0.62 * s]], 5, { mode: M.tree, phase: x }), M4(x, y, z)); return G; });
/** 白色的天舟 */
const boatGeo = () => memo('tcboat', () => { const G = new Geo(); G.add(grid(8, 4, (u, v) => { const a = (v * 2 - 1) * Math.PI / 2, b = 2.6 * Math.pow(Math.sin(Math.PI * (0.12 + u * 0.88)), 0.8), k = 6 * Math.pow(Math.abs(u - 0.45) * 1.7, 3); return { p: V(Math.sin(a) * b, k + 3.2 * (1 - Math.cos(a)), lerp(-12, 13, u)), u: [u * 25, v], ao: 1 }; }, { mode: M.ship, flip: true })); for (const [z, hh, w] of [[2.4, 13, 9.5], [8, 8, 6]]) { G.add(grid(5, 5, (u, v) => { const ww = w * (0.72 + 0.42 * Math.sin(v * 2.2)) * (1 - 0.28 * v * v), x = (u - 0.5) * ww; return { p: V(x, 5 + v * hh, z + 1.5 * (1 - (u * 2 - 1) ** 2) * Math.sin(v * 2.4)), u: [u * 2 - 1, v], ao: 1 }; }, { mode: M.sail, hs: [1, 1] })); bx(G, 0.35, hh + 4, 0.35, 0, 4 + hh / 2, z - 0.4, M.gold); } G.add(box(0.5, 0.9, 27, 0, M.gold), M4(0, 5.6, 0.5, 0, 1, 0.3, 0.55)); bx(G, 3.2, 2.6, 5, 0, 5, -7.5, M.wall); { const q = new Geo(); roofLow(q, 2.6, 3.4, 1.6, 0.6, 6.3); G.add(q, M4(0, 0, -7.5)); } bx(G, 1.1, 1.1, 1.1, 0, 7.4, 13.4, M.win); return G; });
/** 米粒大的小舟：一片船身一片帆 */
const moteGeo = () => memo('tcmote', () => { const G = new Geo(); G.add(lathe([[0.001, -12], [2.4, -6], [2.6, 4], [0.001, 14]], 4, { mode: M.ship }), new THREE.Matrix4().makeRotationX(Math.PI / 2).multiply(M4(0, 0, 0, 0, 1, 1, 0.8))); G.add(grid(1, 2, (u, v) => ({ p: V((u - 0.5) * 9 * (1 - 0.3 * v), 2 + v * 14, 1.5), u: [u * 2 - 1, v], ao: 1 }), { mode: M.sail, hs: [1, 1] })); return G; });

const SURF = /* glsl */`
  float m=bk.y; vec3 IV=vec3(.82,.82,.80), GD=vec3(.86,.50,.12), QING=vec3(.020,.135,.27), LV=vec3(.05,.25,.17), ZHU=vec3(.50,.045,.02); s.rim*=.55; s.sss=vec3(.05,.07,.09);
  float big=vnoise(wp*.013), sm=vnoise(wp*.11);
  if(m<.5){ // 墙：白柱、槛窗透出灯火，额枋一道青绿、一道金
    float k=lod(.45); float x=abs(fract(uv.x*.38)-.5)*2.; float col=smoothstep(.62,.72,x); float wy=uv.y/max(bk.w,.1); float win=(1.-col)*smoothstep(-.75,-.6,wy)*(1.-smoothstep(.42,.52,wy)); float lat=mix(1.,step(.22,abs(fract(uv.x*2.3)-.5))*step(.2,abs(fract(uv.y*1.6)-.5)),lod(2.3));
    s.col=mix(IV*.94,mix(IV,ZHU*1.3,.55),col*k); s.col=mix(s.col,vec3(.13,.10,.08),win*mix(.45,.9,k)); s.emit+=vec3(1.,.76,.40)*win*lat*mix(.35,1.1,k)*uGlow; float bd=smoothstep(.58,.62,wy); float al=step(.5,fract(uv.x*.19)); s.col=mix(s.col,mix(QING,LV,al*k+.4*(1.-k)),bd*.92); s.col=mix(s.col,GD,smoothstep(.90,.94,wy)); s.rough=.6; }
  else if(m<1.5){ // 琉璃金瓦：瓦垄、檐口滴水、戗脊
    float k=lod(.7); float x=abs(fract(uv.x*.7)-.5)*2.; float v=uv.y/max(bk.w*1.3,.1); s.col=mix(vec3(.70,.36,.075),vec3(.95,.64,.22),smoothstep(0.,1.,v))*(.8+.4*sm); s.col*=mix(1.,.55+.6*(1.-x*x),k); s.h=(1.-x*x)*.22*k; s.metal=.55; s.rough=.34; s.col=mix(s.col,vec3(.95,.80,.50),smoothstep(.09,.05,v)*.8); float hip=smoothstep(.90,.95,abs(bk.z)); s.col=mix(s.col,QING*1.4,hip*.9); s.metal*=1.-hip; }
  else if(m<2.5){ // 白玉：砌缝、一道道金线；台面上铺着辐射的石板
    float R=length(p.xz), A=atan(p.x,p.z), arc=A*R; float up=smoothstep(.75,.9,n.y); float k=lodw(.10); vec2 g=abs(fract(vec2(arc*.055,R*.055))-.5); float jt=smoothstep(.475,.5,max(g.x,g.y))*k; float ln=smoothstep(.455,.49,abs(fract(uv.y*.14)-.5));
    s.col=IV*(.90+.14*sm)*(.95+.10*big); s.col*=1.-jt*.22*up; float rl=yunwen(vec2(arc*.05,uv.y*.10))*lodw(.12); s.col*=1.-(1.-up)*rl*.22; s.col=mix(s.col,GD,ln*(1.-up)*.75*lodw(.14)); s.rough=.42; }
  else if(m<3.5){ s.col=GD; s.metal=.9; s.rough=.30; s.emit+=GD*.08*uGlow; }
  else if(m<4.5){ // 莲瓣：叠晕，根上石青、尖上雪白，一道金边
    float v=uv.y; float e=clamp(smoothstep(.80,.93,abs(uv.x))+smoothstep(.93,.985,v),0.,1.); float ve=pow(abs(sin(uv.x*7.+v*1.2*sign(uv.x))),14.)*(1.-v)*lod(.9); float st=floor(clamp(v*1.25+.18*(1.-uv.x*uv.x),0.,1.)*4.)/3.; vec3 yun=mix(vec3(.20,.42,.52),vec3(.90,.90,.88),smoothstep(0.,.85,mix(v,st,.45)));
    s.col=mix(yun,GD*1.05,e*.9); s.col=mix(s.col,GD,ve*.4); s.metal=e*.8; s.rough=.36; s.sss=vec3(.42,.46,.44)*(.3+.7*v); s.emit+=vec3(1.,.82,.52)*pow(max(1.-v,0.),3.)*.10*uGlow; }
  else if(m<5.5){ // 檐下斗拱：青绿相间，朱红点心
    float k=lod(.5); vec2 q=vec2(uv.x*.5,uv.y); float a=step(.5,fract(q.x*.5)); vec2 f=vec2(fract(q.x)-.5,0.); float dg=1.-smoothstep(.16,.22,abs(f.x)); vec3 pa=mix(QING*1.2,LV*1.2,a); pa=mix(pa,GD,smoothstep(.40,.47,abs(f.x))); pa=mix(pa,ZHU,dg*.8); s.col=mix(mix(QING*1.3,GD,.42),pa,k); s.col*=1.2; s.rough=.55; }
  else if(m<6.5){ s.col=vec3(.66,.66,.64)*(.85+.3*vnoise(p*.6)); s.col=mix(s.col,GD,smoothstep(.40,.46,abs(fract(uv.y*3.)-.5))*.6); s.rough=.45; s.sss=vec3(.2,.2,.18); }
  else if(m<7.5){ s.col=vec3(1.); s.emit+=vec3(1.,.90,.70)*5.; }
  else if(m<8.5){ float k=lod(1.); float bt=smoothstep(.40,.5,abs(fract(uv.y*6.)-.5))*k; float ed=smoothstep(.86,.94,max(abs(uv.x),abs(uv.y*2.-1.))); s.col=mix(vec3(.90,.89,.85),GD,max(bt*.75,ed)); s.rough=.6; s.sss=vec3(.75,.68,.55); }
  else if(m<9.5){ s.col=mix(QING*1.5,GD,smoothstep(.30,.42,abs(uv.y)/max(bk.w,.01)*.5)*.0+.12); s.rough=.35; }
  else if(m<12.5){ vec3 fc=m<10.5?QING*1.6:m<11.5?ZHU*1.15:LV*1.5; float ed=smoothstep(.70,.78,abs(uv.x)); float tail=step(.84,uv.y); float md=1.-smoothstep(.30,.36,length(vec2(uv.x,(fract(uv.y*4.)-.5)*1.45))); s.col=mix(fc,vec3(.88,.70,.34),clamp(ed+md*.8*lod(.8),0.,1.)); s.col=mix(s.col,vec3(.86,.84,.78),tail*.8); s.sss=s.col*1.4; s.rough=.8; }
  else if(m<13.5){ s.col=mix(vec3(.035,.13,.08),vec3(.16,.34,.17),sm*.8+.35*n.y)*(.7+.6*vnoise(p*1.3)); s.sss=vec3(.10,.22,.08); s.rough=.9; }
  else if(m<14.5){ // 白玉栏杆：望柱、寻杖、镂空的栏板
    float R=length(p.xz), arc=atan(p.x,p.z)*R*.2; float k=lodw(.35); float x=abs(fract(arc)-.5)*2.; float y=uv.y/max(bk.w,.1); float post=smoothstep(.76,.80,x); float hole=(1.-post)*smoothstep(.46,.50,y)*(1.-smoothstep(.74,.78,y))*step(x,.70); if(hole*k>.5) discard; s.col=IV*(.95+.1*sm); s.col=mix(s.col,GD,post*smoothstep(.88,.9,y)*k); s.col*=1.-.35*(1.-k)*smoothstep(.4,.5,y)*(1.-smoothstep(.74,.8,y)); s.rough=.45; }
  else if(p.y>-60.&&length(p.xz)<299.){ // 全貌里看得见的台身：一层层回廊与小窗，窗里亮着灯
    float A=atan(p.x,p.z), R=max(length(p.xz),1.); float n1=floor(R*.55)+4.; float hh=p.y*.075; float row=floor(hh); float cu=A*.15915*n1*2.+.5*mod(row,2.); vec2 q=vec2(fract(cu)-.5,fract(hh)-.5); float k=lodw(.11); float rib=smoothstep(.40,.47,abs(q.y)); float w0=(1.-smoothstep(.17,.21,abs(q.x)))*(1.-smoothstep(.22,.26,abs(q.y)))*step(.35,h21(vec2(floor(cu),row)));
    s.col=IV*(.80+.25*sm); s.col=mix(s.col,GD*.95,rib*mix(.35,.8,k)); s.col=mix(s.col,vec3(.10,.09,.09),w0*k); s.emit+=vec3(1.,.84,.56)*w0*mix(.5,1.6,k)*uGlow; s.rough=.5; }
  else { // 仰拍才看得见的：莲蓬下半截与各环的底面。棍尖就往这里顶，窗要整整齐齐：同一排窗的个数按这一排的半径定死（跟着每一点的半径走，窗会一格格错开成锯齿）；一扇窗不到三像素宽时，整排并成一条匀净的光带，不闪
    float R=max(length(p.xz),1.), A=atan(p.x,p.z), fl=smoothstep(.80,.90,abs(n.y)); float v=mix(p.y,R*.8,step(.5,fl)), hh=v*.075, row=floor(hh); vec2 T=vec2(p.z,-p.x)/R;
    float Rr=p.y<205.?podR((row+.5)/.075):exp2(floor(log2(R)*2.)*.5); if(fl>.5) Rr=exp2(floor(log2(R)*2.)*.5); float N=(floor(Rr*.55)+4.)*2., cu=A*.15915494*N+.5*mod(row,2.); vec2 q=vec2(fract(cu)-.5,fract(hh)-.5);
    vec2 fw=vec2((abs(dot(dFdx(p.xz),T))+abs(dot(dFdy(p.xz),T)))/R*.15915494*N,.075*mix(fwidth(p.y),.8*fwidth(R),step(.5,fl)))+1e-4; vec2 cv=clamp((vec2(.19,.24)-abs(q))/max(fw,.03)+.5,0.,1.)*min(vec2(1.),vec2(.38,.48)/fw);
    float far=smoothstep(.12,.24,fw.x), fy=smoothstep(.3,.7,fw.y); cv.x=mix(cv.x,.40,far); cv.y=mix(cv.y,1.15*exp(-q.y*q.y*16.),far*(1.-fy)); /* 光带中间亮、上下边软 */ cv.y=mix(cv.y,.40,fy); float one=.72+.28*h21(vec2(floor(cu),row)), w0=cv.x*cv.y*mix(one,.86,far); float rib=mix(smoothstep(.40,.47,abs(q.y)),.13,fy);
    s.col=IV*(.80+.25*sm); s.col=mix(s.col,GD*.95,rib*.8); s.col=mix(s.col,vec3(.10,.09,.09),w0); s.emit+=mix(vec3(1.,.82,.52),vec3(1.,.74,.38),far)*w0*mix(1.15,.7,step(299.,R))*uGlow; s.rough=.5; }
  s.col=mix(s.col,s.col*vec3(.66,.84,1.12),.55*smoothstep(.25,-.5,dot(n,uKeyDir))); // 背光面往青里走
  float tq=uTap.x-max(length(wp.xz),length(wp-vec3(0.,-420.,0.))*.9)/uTap.z; s.emit+=vec3(1.,.80,.42)*exp(-abs(tq)*(tq>0.?15.:50.))*step(0.,uTap.x)*exp(-uTap.x*1.1)*1.5; // 被顶那一下：一圈金光从城底往外荡
`;
/** 莲蓬身的侧影 [半径, 高]。建模和窗格共用：着色器里要知道每一排窗所在的半径 */
const POD = [[0.01, -236], [5, -233], [9, -224], [7, -215], [16, -205], [44, -186], [96, -146], [168, -92], [236, -34], [270, 20], [296, 120], [292, 224]].map(([r, y]) => [r, PY(y)]);
const POD_R = `float podR(float y){ float r=${POD[0][0].toFixed(2)}; ${POD.slice(1).map(([r, y], i) => `r=mix(r,${r.toFixed(2)},clamp((y-(${POD[i][1].toFixed(2)}))/${(y - POD[i][1]).toFixed(2)},0.,1.));`).join(' ')} return r; }`;
const VDECL = 'uniform vec4 uTap;';
const VERT = `vec3 w0=wp0; float dy=0.; float tau=uTap.x-length(w0.xz)/uTap.z; if(tau>0.) dy=uTap.y*exp(-tau*2.6)*sin(tau*15.)*(1.-exp(-tau*20.));
if(bk.y>9.5&&bk.y<12.5){ float wv=uv.y; p.z+=sin(uv.y*4.5-uTime*2.6+w0.x*.31)*wv*3.4+wv*wv*3.; p.x+=sin(uv.y*3.-uTime*1.7+w0.z*.2)*wv*1.2+wv*2.; }
p.y+=dy/max(length(vec3(modelMatrix[1])),1e-3)
#ifdef USE_INSTANCING
  /max(length(instanceMatrix[1].xyz),1e-3)
#endif
;`;

/** 返回 { root, u, boats, motes, falls, chips, commit(t, st) } */
export function buildCity({ seed = 9 } = {}) {
  const city = new THREE.Group(), R = rng(seed), u = { uGlow: { value: 1 }, uTap: { value: new THREE.Vector4(-1, 0, 900, 0) } };
  const mk = (extra = {}) => mat({ color: 0xffffff, bake: true, side: THREE.DoubleSide, decl: 'uniform float uGlow; uniform vec4 uTap;' + POD_R, vdecl: VDECL, vert: VERT, uniforms: { ...u, ...extra }, surf: SURF, rim: 0.6 }), mt = mk();
  const G = new Geo(), inst = {}, put = (k, m) => (inst[k] ??= []).push(m), falls = [];
  const place = (r, a, y, s, face = 1, sy = s) => M4(Math.sin(a) * r, y, Math.cos(a) * r, face > 0 ? a : a + Math.PI, s, sy, s);
  const rail = (r, y, h, seg) => G.add(lathe([[r, y], [r, y + h]], seg, { mode: M.rail }));
  // —— 环：玉台 + 底面 + 外沿莲瓣 + 栏杆 + 楼阁 + 树
  RINGS.forEach(([r, w, y], i) => {
    const seg = Math.max(96, Math.round(r / 6));
    G.add(lathe([[r + w * 0.55, y - 15], [r + w * 1.06, y - 5], [r + w * 1.08, y], [r - w, y], [r - w, y - 9]], seg, { mode: M.jade, sharp: 30 })); G.add(lathe([[r - w, y - 9], [r - w * 0.5, y - 17], [r + w * 0.55, y - 15]], seg, { mode: M.body, sharp: 60 }));
    G.add(lathe([[r + w * 1.09, y - 2.4], [r + w * 1.15, y - 0.4], [r + w * 1.09, y + 1.4]], seg, { mode: M.gold })); rail(r + w * 1.05, y, 5, seg); rail(r - w * 0.96, y, 5, seg);
    const np = Math.round((TAU * r) / (i < 2 ? 46 : 38)); for (let k = 0; k < np; k++) { const a = ((k + 0.5) / np) * TAU, S = (TAU * r) / np * 1.35; put('petal', M4(Math.sin(a) * (r + w * 0.55), y - 4, Math.cos(a) * (r + w * 0.55), a, S * 1.0, S * 0.95, S)); }
    // 八方大门阙、四隅高塔；门阙两侧立长幡
    for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; put('gate', place(r + w * 0.15, a, y, i > 3 ? 1.25 : 1.6)); for (const s of [-1, 1]) for (const d of [34, 48]) put('flag' + ((k + (d > 40)) % 3), M4(Math.sin(a + (s * d) / r) * (r + w * 0.82), y, Math.cos(a + (s * d) / r) * (r + w * 0.82), a + (s < 0 ? Math.PI : 0), 1.15)); const b = a + TAU / 16; for (const s of [-1, 1]) put('tower', place(r + w * 0.1, b + (s * 17) / r, y, 1.45 + 0.4 * R())); put('hall3', place(r - w * 0.1, b, y, 1.35)); }
    const gap = 31, nb = Math.round((TAU * r) / gap); for (let k = 0; k < nb; k++) { const a = (k / nb) * TAU, near = Math.abs(((a / TAU) * 16 + 0.5) % 1 - 0.5) * (TAU * r) / 16; if (near < 27) continue; const q = R(); if (q < 0.14) { for (let j = 0; j < 3; j++) put('tree', place(r + w * (0.7 - 0.5 * R()), a + ((R() - 0.5) * 22) / r, y, 1.1 + 0.8 * R())); } else put(q < 0.62 ? 'hall1' : 'hall2', place(r + w * 0.36, a, y, 0.92 + 0.2 * R())); if (q > 0.35) put('hall1', place(r - w * 0.42, a + 0.4 * gap / r, y, 0.8 + 0.2 * R(), -1)); else put('tree', place(r - w * 0.4, a, y, 1 + 0.9 * R())); if (q > 0.93) put('tower', place(r - 2, a, y, 0.9 + 0.7 * R())); }
    // 飞桥：内环接外环，三孔拱桥
    if (i) { const [r0, w0, y0] = RINGS[i - 1]; for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU, p = []; for (let j = 0; j <= 8; j++) { const v = j / 8, rr = lerp(r + w * 0.95, r0 - w0 * 0.95, v); p.push(V(Math.sin(a) * rr, lerp(y, y0, v) + 9 * Math.sin(v * Math.PI), Math.cos(a) * rr)); } G.add(sweep([[-6, -1.4], [6, -1.4], [6, 3], [5, 3], [5, 1.2], [-5, 1.2], [-5, 3], [-6, 3]], p, { mode: M.jade })); } }
    // 瀑布：从外沿的两瓣莲花之间挂下来
    const nf = [9, 5, 5, 4, 4, 3][i]; for (let k = 0; k < nf; k++) { const a = ((Math.round(((k + 0.3 + 0.45 * R()) / nf) * np)) / np) * TAU, H = i ? (y - RINGS[i - 1][2]) + 260 + 160 * R() : 430 + 160 * R(); falls.push({ a, r: r + w * 1.02, y: y - 1, w: (i ? 20 : 30) * (0.6 + 0.8 * R()), h: H }); }
  });
  // —— 中央：四重圆台托起凌霄殿
  const top = [[236, 262], [178, 306], [124, 356], [78, 412]]; top.forEach(([r, y], i) => {
    const y0 = i ? top[i - 1][1] : 232; G.add(lathe([[r * 0.965, y0 - 16], [r * 0.975, y - 14]], 96, { mode: M.body })); G.add(lathe([[r * 0.975, y - 14], [r * 1.04, y - 7], [r * 1.05, y], [0.01, y]], 96, { mode: M.jade, sharp: 30 })); G.add(lathe([[r * 1.055, y - 1.6], [r * 1.08, y + 0.4], [r * 1.055, y + 2]], 96, { mode: M.gold })); rail(r * 1.035, y, 5, 96);
    const np = Math.round((TAU * r) / 27); for (let k = 0; k < np; k++) { const a = ((k + 0.5) / np) * TAU, S = (TAU * r) / np * 1.35; put('petal', M4(Math.sin(a) * r * 0.99, y - 6, Math.cos(a) * r * 0.99, a, S)); }
    if (i < 3) { const n = Math.round((TAU * r) / 27); for (let k = 0; k < n; k++) { const a = (k / n) * TAU; put(k % 4 === 0 ? 'tower' : k % 2 ? 'hall2' : 'hall3', place(r * 0.86, a, y, 0.95 + (k % 4 === 0 ? 0.5 : 0) + i * 0.05)); if (k % 4 === 2) put('flag' + (k % 3), place(r * 0.98, a + 7 / r, y, 0.9)); } }
    for (let k = 0; k < 3; k++) falls.push({ a: 0.7 + k * 2.1 + i * 0.9, r: r * 1.05, y: y - 1, w: 9, h: 60 + 30 * R() });
  });
  G.add(hallLow(3, 14, 10), M4(0, 412, 0, 0, 3.3)); for (const s of [1, -1]) { G.add(towerLow(), M4(s * 60, 412, 6, 0, 2.1)); G.add(hallLow(2), M4(s * 44, 412, 34, 0, 0.9)); } G.add(gateLow(), M4(0, 412, 62, 0, 0.8));
  // —— 城底：倒垂的莲蓬，一层层回廊小窗收到一枚金脐
  G.add(lathe(POD, 128, { mode: M.body, sharp: 60 })); G.add(lathe([[0.01, -238], [6, -235], [10, -226], [7.5, -216], [12, -208]].map(([r, y]) => [r, PY(y)]), 32, { mode: M.gold }));
  for (const [r, y] of [[96, -146], [168, -92], [236, -34], [271, 24], [290, 92], [297, 150]]) { G.add(lathe([[r * 0.96, PY(y) - 5], [r + 9, PY(y) - 2], [r + 9, PY(y) + 1], [r * 0.95, PY(y) + 1]], 128, { mode: M.jade, sharp: 30 })); rail(r + 8, PY(y) + 1, 6, 128); G.add(lathe([[r + 9, PY(y) - 2.4], [r + 10.6, PY(y) - 0.8], [r + 9, PY(y) + 0.8]], 128, { mode: M.gold })); }
  for (const [r, y, n, S, tl] of [[34, -186, 12, 62, 0.75], [92, -140, 20, 78, 0.62], [168, -86, 28, 92, 0.5], [236, -22, 36, 100, 0.4], [282, 74, 44, 96, 0.3], [292, 160, 48, 86, 0.25]]) for (let k = 0; k < n; k++) { const a = ((k + (n % 8 ? 0.5 : 0)) / n) * TAU; const mm = new THREE.Matrix4().makeRotationY(a).setPosition(Math.sin(a) * r * 0.8, PY(y), Math.cos(a) * r * 0.8).multiply(new THREE.Matrix4().makeRotationX(-tl * 0.6)).multiply(new THREE.Matrix4().makeScale(S * 0.66, S * 1.15, S * 1.1)); put('petalL', mm); }
  city.add(mesh(G.build(), mt));
  const lib = { petal: petalGeo(4, 6), petalL: petalGeo(6, 8), gate: gateLow(), tower: towerLow(), hall1: hallLow(1), hall2: hallLow(2, 8, 5.4), hall3: hallLow(3, 10, 7), flag0: flagGeo(0), flag1: flagGeo(1), flag2: flagGeo(2), tree: treeGeo() }, tri = {};
  for (const k in inst) { const im = mesh(lib[k].build(), mt, { count: inst[k].length, cast: !/tree|flag/.test(k), receive: true }); tri[k] = Math.round((lib[k].i.length / 3) * inst[k].length / 1000); inst[k].forEach((q, i) => im.setMatrixAt(i, q)); city.add(im); }

  // —— 更远处的仙山：隔着几十里空气，只剩一个大形。不用真的几何体——远了边上全是锯齿和台阶，像剪纸；一座山一张片子，山脊直接在着色器里画，边是软的，越往下越化进天色里
  for (let k = 0; k < 600; k++) R(); // 原先摆远城的房子用掉六百个随机数；照数空抽掉，后面的天舟才停在原来的位置上，全貌的构图一条船都不挪
  { const P = [[-3300, 420, -4700, 0.95], [3100, 880, -5600, 1.0], [5200, -80, -4100, 0.85], [-6200, 1000, -6800, 1.3], [900, 1500, -9200, 1.5], [-5200, -260, -3000, 0.6], [7600, 1300, -8000, 1.5]];
    const isle = mesh(new THREE.PlaneGeometry(2, 2), fx({ add: false, fog: 0, vdecl: 'varying float vS;', decl: `varying float vS;
        float pk(float x,float c,float w,float h){ float d=(x-c)/w; d=d>0.?d*.86:-d*1.2; d=sqrt(d*d+.012)-.10; return h*exp(-d*(.62+.60*d)); }`,
      vs: `vec3 o=instanceMatrix[3].xyz; float sc=length(instanceMatrix[0].xyz); vS=fract(o.x*.00137+o.z*.00071)*37.; vec3 vw=normalize(vec3(cameraPosition.x-o.x,0.,cameraPosition.z-o.z)); vec3 S=normalize(cross(vec3(0.,1.,0.),vw)); p=(S*position.x*1100.+vec3(0.,1.,0.)*(position.y*620.+60.))*sc; p=vec3(p.x,p.y,p.z)/sc;`,
      fs: `vec2 q=vUv*2.-1.; q.y=q.y*.5636; float x=q.x, y=q.y, sd=vS, e=.022+1.5*fwidth(x); float fl=fract(sd*3.1)>.5?-1.:1.; x*=fl;
        float rg=(vnoise2(vec2(x*8.+sd,sd))-.5)*.13+(vnoise2(vec2(x*21.+sd,2.))-.5)*.055, lim=1.-smoothstep(.42,.70,abs(x));
        float j1=fract(sd*1.7)*.12, j2=fract(sd*2.9)*.12; float H1=(max(pk(x,-.05+j1,.15,.46),max(pk(x,-.30+j2,.13,.27),pk(x,.27-j1,.17,.31)))+rg)*lim, H2=(max(pk(x,-.17+j2,.17,.21),pk(x,.12+j1,.20,.18))+.03+rg*.8)*lim;
        float U=-(.30*pow(max(1.-abs(x)/.62,0.),1.25)+(vnoise2(vec2(x*9.+sd,7.))-.5)*.08*lim);
        float up=smoothstep(U-e*3.,U+e*3.,y), m1=smoothstep(H1+e,H1-e,y)*up*lim, m2=smoothstep(H2+e,H2-e,y)*up*lim;
        float s1=clamp((y-.02)/.40,0.,1.), s2=clamp((y+.02)/.22,0.,1.); float lit=.5+.5*clamp((-q.x+.05*fl)*2.6+rg*6.,-1.,1.);
        vec3 air=vec3(.30,.52,.78), sun=vec3(.66,.72,.78); float a1=m1*mix(.12,.34,s1), a2=m2*mix(.10,.30,s2); a2*=smoothstep(-.30,.04,y); a1*=smoothstep(-.16,.10,y); a=1.-(1.-a1)*(1.-a2); col=mix(air,sun,lit*mix(.35,.8,s1));`,
    }), { count: P.length, cast: false, receive: false, order: 0 }); P.forEach(([x, y, z, s], i) => isle.setMatrixAt(i, new THREE.Matrix4().makeScale(s, s, s).setPosition(x, y, z))); city.add(isle); }

  // —— 瀑布：一幅幅白练，往下越散越薄，化进云里
  const fm = fx({ add: false, side: THREE.DoubleSide, fog: 0.8, uniforms: { uTap: u.uTap, uKeyDir0: { value: 0 } }, vs: `vec4 a0=instanceMatrix[3]; float v=uv.y; p.y=-v; p.x*=.55+.9*pow(v,.7); p.z=.10*sqrt(v)+.035*sin(uTime*1.7+a0.x+v*5.)*v; n=vec3(0.,0.,1.);`, fs: `float v=vUv.y, x=vUv.x; float L=length(vec3(vWPos-cameraPosition)); float s1=vnoise2(vec2(x*17.+vWPos.x*.003,v*5.-uTime*.85)), s2=vnoise2(vec2(x*43.,v*13.-uTime*1.7)); float st=s1*.65+s2*.45; float e=smoothstep(0.,.16,x)*smoothstep(1.,.84,x); a=e*smoothstep(0.,.012,v)*smoothstep(1.,.35,v)*smoothstep(.12+.45*v,.75,st+.18)*.95; col=mix(vec3(.46,.70,.95),vec3(1.9,1.8,1.6),smoothstep(.35,.9,st)*(1.-.4*v));` });
  { const g = new THREE.PlaneGeometry(1, 1, 3, 16), im = mesh(g, fm, { count: falls.length, cast: false, receive: false, order: 2 }); falls.forEach((f, i) => im.setMatrixAt(i, M4(Math.sin(f.a) * f.r, f.y, Math.cos(f.a) * f.r, f.a, f.w, f.h, f.h * 0.55))); city.add(im); }

  // —— 光环：城外一圈一圈极薄的光尘；背光：凌霄殿背后一轮圆光
  const halo = mesh(new THREE.RingGeometry(1080, 1900, 160, 1), fx({ add: false, side: THREE.DoubleSide, fog: 0.4, fs: `float r=length(vPos.xy); float q=(r-1080.)/820.; float b=.5+.5*sin(r*.055); float b2=vnoise(vec3(r*.09,1.,3.)); float gp=smoothstep(.02,.05,abs(q-.42))*smoothstep(.01,.03,abs(q-.71)); a=smoothstep(0.,.05,q)*(1.-smoothstep(.75,1.,q))*(.15+.85*b2)*(.4+.6*b)*gp; float an=atan(vPos.y,vPos.x); float sp=pow(vnoise(vec3(vPos.xy*.16,0.)),7.)*5.; col=mix(vec3(1.,.95,.84),vec3(.95,.80,.50),b2)*(1.0+sp); a*=.42*smoothstep(90.,280.,cameraPosition.y);` }), { cast: false, receive: false, order: 1 }); halo.rotation.x = -Math.PI / 2; halo.position.y = -6; city.add(halo);
  const glory = mesh(new THREE.CircleGeometry(1500, 128), fx({ add: false, fog: 0, uniforms: { uH: { value: 1 } }, decl: 'uniform float uH;', fs: `float r=length(vPos.xy)/1500., an=atan(vPos.y,vPos.x); float rg=0.; rg+=exp(-pow((r-.40)*110.,2.))+.8*exp(-pow((r-.43)*160.,2.))+.45*exp(-pow((r-.62)*140.,2.)); float pt=abs(sin(an*18.)); float pet=smoothstep(.018,.0,abs(r-.485-.085*sqrt(pt)))*.34; float ray=pow(vnoise(vec3(cos(an)*9.,sin(an)*9.,uTime*.05)),2.)*1.5+.35; float gl=exp(-r*r*9.)*.40+exp(-r*4.2)*.35; float g1=clamp((rg*1.1+pet*.9)*(1.-smoothstep(.5,.95,r)),0.,1.)*.85, g2=clamp(gl*(.25+1.1*ray),0.,.8); a=(1.-(1.-g1)*(1.-g2))*uH*(1.-smoothstep(.7,1.,r)); col=mix(vec3(1.25,1.12,.86),vec3(1.5,1.02,.40),clamp(g1/(g1+g2*.6+.02),0.,1.));` }), { cast: false, receive: false, order: 1 }); glory.position.set(-150, 500, -1300); city.add(glory);

  // —— 天舟：三个量级。大船几十艘，寻常的一百多艘，米粒似的几百粒
  const NB = 150, boats = mesh(boatGeo().build(), mt, { count: NB, receive: false }), bo = Array.from({ length: NB }, (_, i) => { const lane = i % 7, r = [1090, 1230, 935, 800, 1420, 1650, 520][lane] + R.range(-24, 24); return { r, y: R.range(18, 110) + (lane === 6 ? 190 : lane === 2 ? 40 : 0) - (lane > 3 && lane < 6 ? 60 : 0), a: R() * TAU, w: (lane % 2 ? 1 : -1) * R.range(16, 30) / r, s: i % 9 === 0 ? R.range(1.8, 2.6) : R.range(0.7, 1.4) }; }); city.add(boats);
  const NM = 420, motes = mesh(moteGeo().build(), mt, { count: NM, cast: false, receive: false }), mo = Array.from({ length: NM }, (_, i) => { const far = i % 3 === 0, r = far ? R.range(1500, 3600) : R.range(330, 1700); return { r, y: far ? R.range(-160, 620) : R.range(-120, 330) + 260 * smooth((700 - r) / 500), a: R() * TAU, w: (R() < 0.5 ? 1 : -1) * R.range(14, 34) / r, s: R.range(0.28, 0.6) }; }); city.add(motes);
  const glints = mesh(new THREE.PlaneGeometry(2, 2), fx({ vs: `vec3 o=instanceMatrix[3].xyz; float sc=length(instanceMatrix[0].xyz); vec3 vw=cameraPosition-o; float d=length(vw); vw/=d; vec3 S=normalize(cross(vec3(0.,1.,0.),vw)), T=cross(vw,S); float R=max(6.*sc,2.2*2.*d/(projectionMatrix[1][1]*uRes.y)); p=sc>1e-3?inverse(mat3(instanceMatrix))*(S*position.x*R+T*position.y*R):vec3(0.);`, fs: 'float d=length(vUv*2.-1.); col=vec3(1.,.88,.62)*(exp(-d*d*9.)*2.2+exp(-d*3.)*.2*(1.-d)); a=step(d,1.);', fog: 0.5 }), { count: NB, cast: false, receive: false, order: 3 }); city.add(glints);

  // —— 白鹤：离镜头近的几只，用来量城有多大
  const cg = new THREE.BufferGeometry(); { const P = [], U = [], q = (a, b, c, uu) => { P.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) U.push(...uu[i]); }; const W = [[0, 0.10, 0.42], [0, 0.02, -0.55], [0.75, 0.10, 0.30], [0.75, 0.05, -0.30], [1.7, 0.02, -0.05], [1.35, 0.03, -0.42]]; for (const s of [1, -1]) { const w = W.map(([x, y, z]) => [x * s, y, z]), h = (x) => [Math.abs(x[0]) / 1.7, 0]; for (const [a, b, c] of [[0, 1, 2], [1, 3, 2], [2, 3, 4], [3, 5, 4]]) q(w[a], w[b], w[c], [h(w[a]), h(w[b]), h(w[c])]); } for (const [a, b, c] of [[[-0.12, 0, 0.5], [0.12, 0, 0.5], [0, 0.05, -1.0]], [[-0.05, 0.02, 0.45], [0.05, 0.02, 0.45], [0, 0.12, 1.45]], [[-0.04, 0, -0.9], [0.04, 0, -0.9], [0, -0.05, -1.7]]]) q(a, b, c, [[0, 1], [0, 1], [0, 1]]); cg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); cg.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); cg.computeVertexNormals(); }
  const NC = 16, crane = mesh(cg, mat({ color: 0xffffff, side: THREE.DoubleSide, roughness: 0.8, vert: `float fl=uv.x; float ph=uTime*5.2+wp0.x*.07+wp0.y*.05; float a=sin(ph)*.55*fl+.18*fl; p.y+=abs(p.x)*sin(a)*1.1; p.x*=1.-.25*abs(sin(a)); n=vec3(0.,1.,0.);`, surf: 's.col=mix(vec3(.86,.87,.88),vec3(.03,.035,.05),smoothstep(.72,.80,uv.x)); s.sss=vec3(.5,.55,.6); s.rim=.5;' }), { count: NC, cast: false, receive: false }); city.add(crane);

  // —— 被顶那一下：瓦片、碎玉、灰从城底与环沿簌簌往下掉
  const NT = 460, chips = mesh(box(1, 0.28, 1.5, 0, M.roof).build(), mt, { count: NT, cast: false, receive: false }), ch = Array.from({ length: NT }, (_, i) => { const lo = i < NT * 0.62, j = Math.floor(R() * 4), a = R() * TAU, q = lo ? R() : 0, r = lo ? 10 + 290 * Math.sqrt(q) : RINGS[j][0] + RINGS[j][1] * 1.2; return { x: Math.sin(a) * r, z: Math.cos(a) * r, y: lo ? PY(lerp(-205, 60, Math.pow(q, 0.8))) : RINGS[j][2] - 6, d: r / 1100 + 0.03 + 0.7 * R() * R(), s: R.range(1.6, 6.5), vx: R.range(-6, 6), vz: R.range(-6, 6), w: R.range(1.5, 5), ax: R.sphere() }; }); city.add(chips);
  const ND = 190, dust = mesh(new THREE.PlaneGeometry(2, 2), fx({ add: false, fog: 0.6, uniforms: { uTap: u.uTap }, vdecl: 'uniform vec4 uTap; varying vec2 vD;', decl: 'varying vec2 vD;', vs: `vec3 o=instanceMatrix[3].xyz; float sd=instanceMatrix[0].x, dl=instanceMatrix[1].x; float q=max(uTap.x-dl,0.); float R=(10.+26.*sd)*(1.-exp(-q*2.2))*(1.-.45*uTap.w); vec3 vw=normalize(cameraPosition-o); vec3 S=normalize(cross(vec3(0.,1.,0.),vw)), T=cross(vw,S); float len=1.+2.6*(1.-exp(-q*1.4)); vec3 c=o+vec3(sin(sd*40.)*q*5.,-34.*q*q*(.5+.5*sd)-8.*q,cos(sd*31.)*q*5.); vec3 w1=c+S*position.x*R+T*position.y*R*len; p=w1-o; p.x=dot(w1-o,vec3(1.,0.,0.)); vD=vec2(q>0.?exp(-q*.85)*smoothstep(0.,.12,q)*step(uTap.w,fract(sd*7.31))*(1.-.4*uTap.w):0.,sd); p=inverse(mat3(instanceMatrix))*p;`, fs: `vec2 q=vUv*2.-1.; float r=length(q); float ns=vnoise(vec3(q*2.2,vD.y*30.+uTime*.3)); a=(1.-smoothstep(.15,1.,r+ns*.45))*vD.x*.95; col=mix(vec3(.75,.82,.88),vec3(1.9,1.7,1.35),smoothstep(-.4,.6,q.y-q.x*.6))*(.7+.4*ns);` }), { count: ND, cast: false, receive: false, order: 4 }); for (let i = 0; i < ND; i++) { const c = ch[(i * 7) % NT], m = new THREE.Matrix4(), e = m.elements; e[0] = 0.05 + 0.95 * hash(i * 1.7); e[4] = c.d * 0.8; e[1] = 0; e[5] = 1; e[10] = 1; e[12] = c.x; e[13] = c.y; e[14] = c.z; dust.setMatrixAt(i, m); } city.add(dust);

  const mm = new THREE.Matrix4(), Q0 = new THREE.Quaternion(), P0 = V(), S0 = V(), UP = V(0, 1, 0);
  /** cam 镜头位置：离镜头太近的船收掉，免得一条船糊满画面；cranes 鹤群参照点 { c:[x,y,z], dir:[x,z], spread } */
  const commit = (t, { cam, tap = -1, cranes = null, debris = 1 }) => {
    const sail = (im, list, near, g2) => { list.forEach((b, i) => { const a = b.a + b.w * (t + 20); P0.set(Math.sin(a) * b.r, b.y + Math.sin(t * 0.6 + i) * 2, Math.cos(a) * b.r); const d = P0.distanceTo(cam), k = b.s * smooth((d - near) / (near * 0.4)); mm.compose(P0, Q0.setFromAxisAngle(UP, a + (b.w > 0 ? Math.PI / 2 : -Math.PI / 2)), S0.set(k, k, k)); im.setMatrixAt(i, mm); g2?.setMatrixAt(i, mm); }); im.instanceMatrix.needsUpdate = true; if (g2) g2.instanceMatrix.needsUpdate = true; };
    sail(boats, bo, 330, glints); sail(motes, mo, 160);
    chips.visible = dust.visible = tap > 0; if (tap > 0) { ch.forEach((c, i) => { const q = tap - c.d; if (q <= 0 || (i * 0.618034) % 1 >= debris) { mm.makeScale(0, 0, 0); } else mm.compose(P0.set(c.x + c.vx * q, c.y - 26 * q * q - 4 * q, c.z + c.vz * q), Q0.setFromAxisAngle(c.ax, c.w * q + i), S0.setScalar(c.s)); chips.setMatrixAt(i, mm); }); chips.instanceMatrix.needsUpdate = true; }
    crane.visible = !!cranes; if (cranes) { const { c, dir, spread = 60, s = 5, speed = 26 } = cranes, L = Math.hypot(...dir), dx = dir[0] / L, dz = dir[1] / L, yaw = Math.atan2(dx, dz); for (let i = 0; i < NC; i++) { const row = Math.ceil(i / 2), sd = i % 2 ? 1 : -1, off = (row * 0.16 + 0.1 * hash(i)) * spread, back = row * 0.2 * spread + 6 * hash(i + 3); P0.set(c[0] + dx * (speed * (t - 6.4) - back) - dz * sd * off, c[1] + Math.sin(t * 0.9 + i) * 2.5 + (hash(i + 9) - 0.5) * spread * 0.18, c[2] + dz * (speed * (t - 6.4) - back) + dx * sd * off); mm.compose(P0, Q0.setFromAxisAngle(UP, yaw), S0.setScalar(s * (0.85 + 0.3 * hash(i + 5)))); crane.setMatrixAt(i, mm); } crane.instanceMatrix.needsUpdate = true; }
  };
  return { root: city, u, glory, commit, tri: { ...tri, G: Math.round(G.i.length / 3000) } };
}
