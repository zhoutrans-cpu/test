// 天舟：铁灰、修长的神舟，船首是一只昂首的鹢鸟，喙下挂一盏冷白灯，桅上是一面立着的硬帆（立牌一样，所以倒起来像骨牌）。
// 一份几何三档精度：detail 2 特写（单艘） / 1 近处实例 / 0 中远实例 / -1 极远剪影。船头朝 +Z，龙骨底在原点，长约 26 米，桅高 21 米。
import * as THREE from 'three';
import { mat } from '../../engine/mat.js';
import { V, clamp, lerp, smooth, TAU } from '../../lib/util.js';
import { DENG_SURF } from './gongdeng.js';
import { Geo, box, lathe, sweep, grid, nets, M4, M4e, memo } from './arch/prim.js';

// 纹样编号（写进 bake.y）
export const SM = { hull: 0, trim: 1, sail: 2, head: 3, lamp: 4, deck: 5, roof: 6, flag: 7, win: 8, rope: 9, silk: 10, tassel: 11, stump: 12 };
/** 喙尖与船灯在船自身坐标里的位置：手指就抵在喙尖上 */
export const BEAK = [0, 10.02, 16.95], LAMP = [0, 8.55, 15.3];

const Z = (t) => lerp(-11, 11.6, t);
const beam = (t) => 2.35 * (1 - Math.pow(clamp((t - 0.42) / 0.58), 2.3)) * (0.7 + 0.3 * smooth(t / 0.35));
const keel = (t) => 4.9 * Math.pow(clamp((t - 0.7) / 0.3), 2) + 1.7 * Math.pow(clamp((0.22 - t) / 0.22), 1.8);
const gun = (t) => 3.0 + 3.9 * Math.pow(clamp((t - 0.6) / 0.4), 2.0) + 2.0 * Math.pow(clamp((0.34 - t) / 0.34), 1.6);

/** 鹢首：流线的鹰形头，钩喙，向后掠的翎冠。隐式曲面塑形。局部原点在颅心，朝 +Z。 */
function yishou(cell) {
  return memo('yi|' + cell, () => {
    const len = Math.hypot, sm = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; }, sx = (a, b, k) => -sm(-a, -b, k);
    const cap = (x, y, z, a, b, ra, rb, fx = 1) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], h = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz)); return len((px - bx * h) * fx, py - by * h, pz - bz * h) - lerp(ra, rb, h); };
    const f = (X, y, z) => {
      const x = Math.abs(X);
      let d = (len(x / 0.5, y / 0.56, z / 0.82) - 1) * 0.5;                                   // 颅
      d = sm(d, cap(x, y, z, [0, -0.5, -0.5], [0, -1.5, -1.3], 0.52, 0.62), 0.5);               // 颈
      let bk = cap(x, y, z, [0, 0.02, 0.62], [0, -0.1, 1.35], 0.33, 0.2, 1.25); bk = sm(bk, cap(x, y, z, [0, -0.1, 1.35], [0, -0.52, 1.82], 0.2, 0.035, 1.3), 0.16); // 上喙带钩
      bk = sm(bk, cap(x, y, z, [0, -0.34, 0.55], [0, -0.44, 1.36], 0.2, 0.07, 1.1), 0.03);        // 下喙
      d = sm(d, bk, 0.14);
      d = sx(d, -(len(x - 0.5, (y - 0.12) * 1.3, z - 0.42) - 0.2), 0.06);                         // 眼窝
      d = sm(d, cap(x, y, z, [0.2, 0.3, 0.78], [0.56, 0.42, -0.1], 0.1, 0.13), 0.08);              // 眉棱
      d = sm(d, len(x - 0.4, y - 0.12, z - 0.42) - 0.13, 0.015);                                   // 眼珠
      for (let i = 0; i < 3; i++) d = sm(d, cap(x, y, z, [0, 0.42 - i * 0.02, 0.3 - i * 0.35], [0, 1.25 - i * 0.24, -1.25 - i * 0.5], 0.17, 0.03, 2.2), 0.06); // 正中翎冠
      for (let i = 0; i < 3; i++) d = sm(d, cap(x, y, z, [0.42, 0.18 - i * 0.26, -0.1 - i * 0.12], [0.95 - i * 0.1, 0.52 - i * 0.42, -1.4 - i * 0.1], 0.17, 0.03, 1.5), 0.06); // 两颊飞翎
      return d;
    };
    return nets(f, [-1.25, -2.0, -2.5], [1.25, 1.5, 2.05], cell, { mode: SM.head, aoR: cell < 0.09 ? 0.18 : 0, uvf: (x, y, z) => [z, y] });
  }, true);
}

/** 一面硬帆：立着的长方，微微鼓起；ys 为横竹数 */
function sail(G, z, y0, w, h, fine) {
  const nu = fine > 1 ? 14 : fine ? 5 : 1, nv = fine > 1 ? 18 : fine ? 5 : 1, bow = fine ? 0.9 : 0.3;
  G.add(grid(nu, nv, (u, v) => { const x = (u - 0.5) * w * (1 - 0.1 * v), a = Math.sin(u * Math.PI), b = Math.sin(v * Math.PI); return { p: V(x, y0 + v * h + (fine ? 0.35 * Math.abs(u - 0.5) * v : 0), z + bow * a * (0.4 + 0.6 * b)), u: [x, (v - 0.5) * h], ao: 0.75 + 0.25 * v }; }, { mode: SM.sail, hs: [w / 2, h / 2] }));
  if (!fine) return;
  const n = fine > 1 ? 7 : 3; for (let i = 0; i <= n; i++) { const v = i / n, ww = w * (1 - 0.1 * v) * 1.04, pts = []; const s = fine > 1 ? 10 : 2; for (let k = 0; k <= s; k++) { const u = k / s; pts.push(V((u - 0.5) * ww, y0 + v * h + 0.35 * Math.abs(u - 0.5) * v, z + bow * Math.sin(u * Math.PI) * (0.4 + 0.6 * Math.sin(v * Math.PI)) + 0.06)); } G.add(sweep(ring(0.09, fine > 1 ? 6 : 3), pts, { mode: SM.trim, caps: false })); }
}
const ring = (r, n, ry = r) => Array.from({ length: n }, (_, i) => [Math.cos((i / n) * TAU) * r, Math.sin((i / n) * TAU) * ry]);

/** deng=false 时特写档不带喙下的灯：换成单独挂上去、会垂会晃的宫灯（kit/gongdeng.js，挂点 HOOK） */
export const HOOK = [0, 9.72, 15.72];
export function shipGeo(detail = 1, { deng = true } = {}) {
  return memo('ship|' + detail + deng, () => {
    const G = new Geo(), D = detail;
    if (D < 0) { // 剪影：两片船舷 + 一面帆 + 船首一片
      const P = [[0, 0, 0], [2.3, 3.2, -2], [-2.3, 3.2, -2], [1.6, 4.6, -11], [-1.6, 4.6, -11], [0, 9.6, 14.5]].map(([x, y, z]) => G.v(x, y, z, Math.sign(x) * 0.9, x ? 0.35 : -0.4, 0.2, z, y, 0.8, SM.hull));
      G.t(P[0], P[1], P[5]); G.t(P[0], P[5], P[2]); G.t(P[0], P[3], P[1]); G.t(P[0], P[2], P[4]); G.t(P[0], P[4], P[3]); G.t(P[1], P[3], P[4]); G.q(P[1], P[4], P[2], P[5]);
      sail(G, 0.4, 6.4, 8.2, 12, 0); sail(G, 6.4, 6.4, 5.2, 6.8, 0); return G;
    }
    const nu = [10, 24, 72][D], nv = [4, 12, 26][D];
    // 船壳：两舷一张网
    G.add(grid(nu, nv, (u, v) => { const t = u, a = (v * 2 - 1) * Math.PI / 2, s = Math.sin(a), b = beam(t), k = keel(t), g = gun(t), y = Math.pow(1 - Math.cos(a), 0.86); return { p: V(Math.sign(s) * Math.pow(Math.abs(s), 0.82) * b * (0.86 + 0.14 * y), k + (g - k) * y, Z(t)), u: [Z(t), (g - k) * y], ao: 0.55 + 0.45 * y }; }, { mode: SM.hull, flip: true }));
    // 甲板
    G.add(grid([6, 12, 24][D], 1, (u, v) => { const t = u * 0.93, b = beam(t) * 0.97; return { p: V((v * 2 - 1) * b, gun(t) - 0.75, Z(t)), u: [(v * 2 - 1) * b, Z(t)], ao: 0.6 }; }, { mode: SM.deck }));
    if (D) for (const s of [1, -1]) { const p = []; const n = D > 1 ? 40 : 12; for (let i = 0; i <= n; i++) { const t = (i / n) * 0.985; p.push(V(s * beam(t) * 1.02, gun(t) + 0.04, Z(t))); } G.add(sweep(ring(0.14, D > 1 ? 8 : 4, 0.2), p, { mode: SM.trim })); }
    // 船首颈与鹢首
    const nk = [V(0, 3.2, 9.0), V(0, 5.6, 10.6), V(0, 7.4, 11.9), V(0, 8.7, 12.9), V(0, 9.7, 13.9)], c = new THREE.CatmullRomCurve3(nk), m = [4, 9, 22][D];
    G.add(sweep(ring(0.62, [4, 8, 16][D], 1.05), c.getPoints(m), { up: V(0, 0, 1), scale: (k) => lerp(1.05, 0.62, k), mode: SM.head, caps: false }));
    G.add(D ? yishou([0, 0.2, 0.062][D]) : beakLow(), M4(0, 10.62, 14.95, 0, 1.1));
    // 桅、帆
    G.add(lathe([[0.26, 0], [0.2, 16.6], [0.1, 18]], [3, 6, 12][D], { mode: SM.rope }), M4(0, 2.4, 0)); if (D) G.add(lathe([[0.001, 0], [0.32, 0.25], [0.18, 0.6], [0.3, 0.95], [0.001, 1.6]], D > 1 ? 14 : 6, { mode: SM.trim }), M4(0, 20.2, 0));
    G.add(lathe([[0.18, 0], [0.12, 11]], [3, 5, 10][D], { mode: SM.rope }), M4(0, 3, 6)); sail(G, 0.45, 6.4, 8.2, 12, D); sail(G, 6.4, 6.4, 5.2, 6.8, D);
    // 尾楼
    const bx = (w, h, d, x, y, z, mm, b = 0.05) => G.add(box(w, h, d, D ? b : 0, mm), M4(x, y, z));
    bx(3.3, 2.3, 4.2, 0, 5.0, -7.9, SM.win); 
    const rf = [[-2.6, -0.1], [-2.3, 0.22], [-1.2, 0.75], [0, 1.35], [1.2, 0.75], [2.3, 0.22], [2.6, -0.1], [2.2, -0.02], [0, 0.6], [-2.2, -0.02]]; G.add(sweep(rf, [V(0, 6.2, -10.7), V(0, 6.05, -8.4), V(0, 6.2, -5.2)], { mode: SM.roof }));
    if (D) { G.add(sweep(ring(0.1, 5), [V(0, 7.55, -10.9), V(0, 7.45, -8.4), V(0, 7.6, -5.0)], { mode: SM.trim })); }
    // 船尾一对长幡
    for (const s of [1, -1]) { if (D) G.add(lathe([[0.07, 0], [0.05, 8]], 5, { mode: SM.rope }), M4(s * 1.55, 4.2, -10.6)); const fu = D > 1 ? 6 : 1, fv = D > 1 ? 14 : D ? 5 : 1; G.add(grid(fu, fv, (u, v) => ({ p: V(s * 1.55, 11.9 - v * 6.2, -10.7 - u * 1.25 * (1 - 0.35 * v)), u: [(u - 0.5) * 1.2, v * 6.2], ao: 1 }), { mode: SM.flag, hs: [0.6, 3.1] })); }
    if (!D) return G;
    // 灯：喙下一盏
    if (deng) G.add(sweep(ring(0.03, 4), [V(0, 9.75, 15.75), V(0, 9.3, 15.4), V(0, 9.02, 15.3)], { mode: SM.trim }));
    if (deng) G.add(lathe([[0.001, -0.42], [0.2, -0.4], [0.34, -0.12], [0.34, 0.14], [0.2, 0.4], [0.001, 0.42]], D > 1 ? 20 : 8, { mode: SM.lamp }), M4(...LAMP));
    if (D > 1 && deng) { for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; G.add(sweep(ring(0.022, 5), [-0.44, -0.2, 0, 0.2, 0.44].map((y) => V(Math.cos(a) * (0.37 - Math.pow(Math.abs(y), 2) * 0.75), y, Math.sin(a) * (0.37 - Math.pow(Math.abs(y), 2) * 0.75))), { mode: SM.trim }), M4(...LAMP)); } for (const y of [-0.46, 0.46]) G.add(lathe([[0.001, -0.05], [0.24, -0.04], [0.26, 0.03], [0.001, 0.07]], 16, { mode: SM.trim }), M4(LAMP[0], LAMP[1] + y, LAMP[2])); }
    // 舷侧：一排圆盾
    const n = D > 1 ? 11 : 6; for (const s of [1, -1]) for (let i = 0; i < n; i++) { const t = 0.2 + (0.46 * i) / (n - 1); G.add(lathe([[0.001, 0.13], [0.12, 0.1], [0.16, 0.03], [0.36, 0.05], [0.42, 0]], D > 1 ? 18 : 6, { mode: SM.trim }), M4e([s * beam(t) * 1.03, gun(t) - 0.42, Z(t)], [0, 0, -s * Math.PI / 2])); }
    if (D > 1) { // 斜拉的缆索、绞盘、甲板箱
      for (const s of [1, -1]) for (const [a, b] of [[[0, 18.5, 0], [s * 2.1, 3.1, -5]], [[0, 18.5, 0], [s * 2.0, 3.3, 4]], [[0, 12.8, 6], [s * 1.0, 5, 8.8]]]) G.add(sweep(ring(0.03, 4), [V(...a), V((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.3, (a[2] + b[2]) / 2), V(...b)], { mode: SM.rope, caps: false }));
      G.add(lathe([[0.34, 0], [0.3, 0.15], [0.2, 0.3], [0.2, 0.6], [0.36, 0.72], [0.001, 0.76]], 16, { mode: SM.rope }), M4(0, 2.6, 3.2));
      for (const s of [1, -1]) { const p = []; for (let i = 0; i <= 18; i++) { const k = i / 18; p.push(V(s * lerp(1.15, 0.55, k), lerp(4.6, 9.2, Math.pow(k, 1.2)), lerp(9.1, 13.3, k))); } G.add(sweep(ring(0.07, 6, 0.16), p, { mode: SM.trim })); } // 颈侧一道银棱
    }
    return G;
  }, true);
}
const beakLow = () => memo('yi|low', () => { const g = new Geo(); g.add(sweep([[0.45, 0], [0, 0.5], [-0.45, 0], [0, -0.45]], [V(0, 0.2, -0.9), V(0, 0.1, 0.3), V(0, -0.15, 1.2), V(0, -0.5, 1.82)], { mode: SM.head, scale: (k) => 1.1 - 1.05 * k })); g.add(sweep([[0.12, 0], [0, 0.3], [-0.12, 0], [0, -0.3]], [V(0, 0.5, 0), V(0, 1.0, -1.0), V(0, 1.1, -2.2)], { mode: SM.head, scale: (k) => 1 - 0.8 * k })); return g; });

/** 船身材质。同一份着色源码：单艘与方阵只差 uniform，共用一个程序。 */
const SURF = /* glsl */`
  float m=bk.y; float n1=vnoise(p*vec3(1.3,1.3,.5)+3.); float up=clamp(n.y*.5+.5,0.,1.); s.ao=mix(1.,.55+.45*up,.5);
  vec3 iron=vec3(.105,.125,.150); vec3 sil=vec3(.50,.53,.56);
  if(m<.5){ // 船壳：错缝铁板、铆钉、水线以下略深
    float k=lod(1.6); float row=uv.y*1.9; float ri=floor(row); float cx=uv.x*.42+.5*mod(ri,2.); vec2 q=abs(fract(vec2(cx,row))-.5); float seam=max(smoothstep(.485,.5,q.x),smoothstep(.45,.495,q.y))*k; float id2=h21(vec2(floor(cx),ri));
    vec2 rv=vec2(fract(uv.x*2.6)-.5,fract(row)-.86); float riv=(1.-smoothstep(.05,.09,length(rv*vec2(.38,.53))))*lod(5.); 
    s.col=iron*(.62+.55*id2*k+.35*n1); s.col=mix(s.col,sil*.55,smoothstep(.62,.9,n1*.7+id2*.35)*.35*k); s.col*=1.-seam*.6; s.metal=.72; s.rough=.40+.25*n1; s.h=(-seam*.02+riv*.02);
    float bnd=smoothstep(.06,.03,abs(uv.y-bnY)); s.col=mix(s.col,sil*.8,bnd*.7);
  } else if(m<1.5){ s.col=sil*(.72+.5*n1); s.metal=.95; s.rough=.30+.2*n1; }
  else if(m<2.5){ // 硬帆：灰白的帆布，横竹、补缀的长条、一团祥云
    float v=uv.y/max(bk.w,.1); float h=uv.x/max(bk.z,.1); float k=lod(3.); float st=abs(fract(uv.x*.9)-.5); s.col=mix(vec3(.17,.19,.215),vec3(.30,.325,.35),.5+.5*v)*(.74+.42*vnoise(vec3(uv*vec2(.8,.35),3.))); s.col*=1.-.18*smoothstep(.46,.5,st)*k;
    float cl=yunwen(vec2(h*1.3+.5,v*1.55+.42)*1.); s.col=mix(s.col,vec3(.10,.12,.15),cl*.30*lod(.9)); s.col=mix(s.col,sil*.5,smoothstep(.90,.93,max(abs(h),abs(v)))*.7); s.metal=0.; s.rough=.8; s.sss=vec3(.20,.25,.31); s.h=(vnoise(vec3(uv*vec2(.7,2.6),7.))-.5)*.10;
  } else if(m<3.5){ float w=vnoise(p*vec3(4.,4.,1.6)); s.col=mix(iron*.95,sil*.7,smoothstep(.5,.95,w*.6+bk.x*.45)*.6); s.col*=.35+.75*bk.x; s.metal=.85; s.rough=.34+.2*w; vec2 fq=vec2(atan(p.x,p.y-9.5)*2.2+p.z*.0,(p.z*1.1+p.y)*1.5); vec3 ft=lin(fq); float nk=1.-smoothstep(12.6,14.6,p.z); s.h=ft.x*.045*lod(2.)*nk; s.col*=mix(1.,.55+.6*ft.x,nk*lod(2.)); 
    vec3 e=vec3(abs(p.x)-.46,p.y-10.77,p.z-15.42); float ey=1.-smoothstep(.11,.14,length(e)); s.emit+=uLampC*ey*1.6*uLampK; }
  else if(m<4.5){ s.col=vec3(.9); s.emit+=uLampC*uLampK*(5.+3.*n1); s.rough=.6; }
  else if(m<5.5){ float k=lod(2.4); float b=abs(fract(uv.x*2.4)-.5); s.col=vec3(.10,.105,.115)*(.6+.8*h11(floor(uv.x*2.4)+7.))*(.7+.6*n1); s.col*=1.-.6*smoothstep(.44,.5,b)*k; s.rough=.7; s.metal=.1; s.h=-smoothstep(.44,.5,b)*.02*k; }
  else if(m<6.5){ float k=lod(2.6); float x=abs(fract(uv.y*2.6)-.5)*2.; s.col=vec3(.09,.115,.15)*(.5+.8*(1.-x*k)); s.h=(1.-x*x)*.07*k; s.metal=.5; s.rough=.36; }
  else if(m<7.5){ float h=uv.x/max(bk.z,.1); s.col=vec3(.045,.085,.17)*(.7+.6*n1); s.col=mix(s.col,sil*.75,smoothstep(.72,.8,abs(h))*.8); s.col=mix(s.col,sil*.6,yunwen(vec2(uv.x*.9+.5,uv.y*.8))*.6*lod(1.4)); s.rough=.75; s.sss=vec3(.05,.10,.2); }
  else if(m<8.5){ float k=lod(1.8); vec2 g=abs(fract(uv*vec2(.95,.7)+vec2(0.,.12))-.5); float pane=(1.-smoothstep(.34,.38,g.x))*(1.-smoothstep(.36,.40,g.y)); float lat=step(.12,abs(fract(uv.x*5.7)-.5))*step(.12,abs(fract(uv.y*5.7)-.5)); s.col=iron*.8*(.7+.5*n1); s.emit+=uLampC*pane*mix(.5,lat,lod(5.7))*.42*uLampK*step(abs(n.y),.5); s.metal=.4; s.rough=.5; }
  else { s.col=vec3(.075,.08,.09)*(.6+.8*n1); s.rough=.6; s.metal=.2; }
${DENG_SURF(10, 11)}  if(m>11.5){ // 老树墩：上面是年轮和裂口，边上是一道道竖着的树皮
    vec2 q=uv; float r=length(q); if(n.y>.6){ float rg=r*46.+vnoise(vec3(q*7.,2.))*3.2; float ln=.5+.5*sin(rg*3.14159); float an=atan(q.x,q.y); float ck=smoothstep(.035,.0,abs(fract(an*1.115+.18*vnoise(vec3(r*9.,an,1.)))-.5)*r*2.2)*smoothstep(.02,.3,r)*step(.35,h11(floor(an*1.115)+4.)); s.col=mix(vec3(.23,.165,.105),vec3(.135,.090,.055),ln*.75*lod(24.)+.2)*(.75+.5*vnoise(vec3(q*5.,8.))); s.col*=1.-.8*ck; s.col=mix(s.col,vec3(.07,.05,.036),smoothstep(.40,.425,r)); s.h=-ck*.006-ln*.0012; s.rough=.7; }
    else { float an=atan(q.x,q.y); float b=vnoise(vec3(an*9.,p.y*2.5,3.)); float rd=smoothstep(.35,.65,b); s.col=mix(vec3(.040,.032,.026),vec3(.125,.098,.074),rd)*(.7+.5*vnoise(p*22.)); s.h=rd*.012; s.rough=.85; } s.metal=0.; s.rim=.7; }
`.replace('bnY', '.62');
export function shipMat({ vert = '', vdecl = '', uniforms = {} } = {}) {
  return mat({ color: 0xffffff, bake: true, side: THREE.DoubleSide, rim: 0.9, vert, vdecl, decl: 'uniform vec3 uLampC; uniform float uLampK;', uniforms: { uLampC: { value: new THREE.Color(0.80, 0.90, 1.0) }, uLampK: { value: 1 }, ...uniforms }, surf: SURF });
}
