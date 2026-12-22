// 八卦炉的零件：卦纹青铜环、白焰（火墙、火球、一床火被）、炉门、炭床。
// 白焰的颜色只在 白 / 浅青 / 淡金 里走，一丝橙都不许有——整部片子的橘红只留给他身上的裂纹。
import * as THREE from 'three';
import { mat, fx, mesh } from '../../engine/mat.js';
import { V, TAU, rng, lerp } from '../../lib/util.js';
import { prism, lathe, M4 } from './arch/prim.js';

const F = (x) => ({ value: x });
export const heatU = { uHeat: F(1), uFlick: F(1) }; // 全炉共用：火有多旺

// 八卦：0..7 的三个二进制位就是三爻，1 阳（整）0 阴（断）
const GUA = `float gua(vec2 q,float code,float px){ /* q.x 沿爻长 -1..1，q.y 三爻叠放 -1..1 */ float k=clamp(floor((q.y+1.)*1.5),0.,2.); float b=mod(floor(code/exp2(k)),2.); float yy=abs(fract((q.y+1.)*1.5)-.5); float h=1.-smoothstep(.24-px,.24+px,yy); float w=1.-smoothstep(.94-px,.94+px,abs(q.x)); float gap=mix(smoothstep(.13-px,.13+px,abs(q.x)),1.,b); return h*w*gap; }`;
const BRONZE = `vec3 brz(vec3 p,float n1,float n2){ vec3 c=mix(vec3(.105,.070,.030),vec3(.34,.235,.10),n1); return mix(c,vec3(.05,.085,.070),smoothstep(.62,.86,n2)*.45); }`;

/** 青铜巨环的材质：外面刻卦，两缘走回纹，里圈被火烤得发白 */
const ringMat = (id) => mat({ color: 0xffffff, metalness: 0.95, roughness: 0.42, envMapIntensity: 0.9, bake: true, uniforms: { ...heatU, uId: F(id), uHot: F(0) }, decl: GUA + BRONZE + 'uniform float uHeat,uFlick,uId,uHot;',
  surf: `float n1=vnoise(p*2.3+uId*5.), n2=vnoise(p*5.1+uId), n3=vnoise(p*23.); s.col=brz(p,n1,n2); s.rough=.34+.3*n3; float cel=uv.x*8., c=floor(cel); vec2 q=vec2((fract(cel)-.5)*2.,uv.y); float px=length(fwidth(vec2(uv.x*16.,uv.y*1.5)))*.7;
    if(bk.z>.5&&bk.z<1.5){ float code=mod(c+uId*3.,8.); float g=gua(vec2(q.x/.52,q.y/.58),code,min(px*1.6,.2)); float bd=abs(abs(q.y)-.80); float edge=1.-smoothstep(.02,.02+px*2.,bd); vec2 r=vec2(uv.x*96.,0.); float hw=step(.5,fract(r.x))*step(.70,abs(q.y))*0.; float cl=yunwen(vec2(uv.x*48.,q.y*2.2))*step(.60,abs(q.x))*step(abs(q.y),.66)*lod(40.); float ln=max(max(g,edge),cl*.6); s.h=(g*.030+edge*.012+cl*.010)*1.; s.col=mix(s.col*(1.-.45*(1.-g)*step(abs(q.y),.7)),vec3(.70,.52,.24)*(.7+.5*n2),ln*.8); s.rough=mix(s.rough,.26,ln); s.emit+=vec3(1.,.90,.66)*g*(uHeat*.10+uHot*2.2)*uFlick; }
    if(bk.z>1.5){ s.emit+=vec3(.92,1.,1.)*uHeat*uFlick*(.34+.5*n1)*(.6+.8*n2); s.col*=.6; }
    s.col*=mix(.6,1.,bk.x); s.rim=.8;` });
/** 一道环：半径 R，宽 w，厚 th。轴沿 +Y */
export function band(R, w, th, id) {
  const b = th * 0.28, pr = [[R + th * 0.72, -w / 2, 0], [R + th, -w / 2 + b, 0], [R + th, -w * 0.41, 0], [R + th * 0.80, -w * 0.385, 1], [R + th * 0.80, w * 0.385, 1], [R + th, w * 0.41, 0], [R + th, w / 2 - b, 0], [R + th * 0.72, w / 2, 0], [R + b, w / 2, 0], [R, w / 2 - b, 2], [R, -w / 2 + b, 2], [R + b, -w / 2, 0]], N = 128, P = [], NN = [], T = [], B = [], I = [], n = pr.length;
  for (let k = 0; k < n; k++) { const a = pr[k], c = pr[(k + 1) % n], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy), nx = dy / l, ny = -dx / l, face = a[2] === 1 && c[2] === 1 ? 1 : a[2] === 2 && c[2] === 2 ? 2 : 0, b0 = P.length / 3; for (let i = 0; i <= N; i++) { const t = (i / N) * TAU, co = Math.cos(t), si = Math.sin(t); for (const q of [a, c]) { P.push(co * q[0], q[1], si * q[0]); NN.push(co * nx, ny, si * nx); T.push(i / N, (q[1] / w) * 2); B.push(face === 1 ? 0.8 : 1, 0.5, face, 0); } } for (let i = 0; i < N; i++) { const o = b0 + i * 2; I.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(NN, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setAttribute('bake', new THREE.Float32BufferAttribute(B, 4)); g.setIndex(I);
  const m = ringMat(id); m.side = THREE.DoubleSide; return mesh(g, m, { receive: false });
}

// —————————————————————————————————————————— 白焰
const FLAMECOL = `vec3 wf(float b,float st){ vec3 c=mix(vec3(.10,.42,.58),vec3(.50,.86,.95),smoothstep(.02,.22,b)); c=mix(c,vec3(1.,.90,.66),smoothstep(.20,.46,b)*(.55+.45*st)); return mix(c,vec3(1.,.985,.94),smoothstep(.42,.80,b+st*.22)); }`;
/** 一堵火墙：x 中间矮、两边高（给中间留出戏）。lo/hi 火高，in/out 从哪到哪升起来；水平弯成弧，中间远两边近 */
export function fireSheet({ w = 6, h = 3.4, lo = 0.3, hi = 2.6, inn = 0.5, out = 1.6, freq = 1.5, speed = 1.5, seed = 0, bend = 0.12, dens = 1, order = 4 } = {}) {
  const g = new THREE.PlaneGeometry(w, h, 40, 1); g.translate(0, h / 2, 0); { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, bend * p.getX(i) ** 2); }
  const u = { ...heatU, uSh: F(new THREE.Vector4(lo, hi, inn, out)), uFl: F(new THREE.Vector4(freq, speed, seed, dens)), uKk: F(1), uHh: F(h) };
  const m = fx({ transparent: true, add: false, side: THREE.DoubleSide, uniforms: u, decl: 'uniform vec4 uSh,uFl; uniform float uKk,uHh,uHeat,uFlick;' + FLAMECOL,
    fs: `float x=vPos.x,y=vPos.y,t=uTime*uFl.y; float jag=.72+.56*vnoise2(vec2(x*.9+uFl.z,t*.35)); float H=mix(uSh.x,uSh.y,smoothstep(uSh.z,uSh.w,abs(x)))*jag*(.75+.25*uHeat); float v=y/max(H,.04);
      vec2 q=vec2(x,y*.42-t)*uFl.x+uFl.z*7.; float w1=vnoise2(q*vec2(1.6,1.)), w2=vnoise2(q*vec2(3.4,2.1)+vec2(w1*2.2,-t*.6)), w3=vnoise2(q*vec2(7.6,4.2)+vec2(w2*2.4,-t*1.3)); float n=w1*.40+w2*.36+w3*.24; float gap=smoothstep(.18,.62,vnoise2(vec2(x*uFl.x*1.15+uFl.z*3.,t*.45))); float b=(n-.25)*1.55-(v-.34)*(.60+.5*(1.-gap))-.16*(1.-gap); b*=smoothstep(1.35,.9,y/uHh*1.3);
      float st=1.-abs(vnoise2(vec2(x*uFl.x*5.+w2*2.6,y*.85-t*1.9)+uFl.z)*2.-1.); st=pow(st,2.5); float ed=smoothstep(.0,.030,b); float I=ed*(.10+.80*smoothstep(.10,.55,b)*(.35+.65*w3)+1.25*st*smoothstep(.03,.30,b)); col=wf(b,st)*I*2.6*uKk*uHeat*mix(1.,uFlick,.6); a=clamp(ed*(.10+.80*smoothstep(.05,.42,b))*uFl.w*uKk,0.,.94)*smoothstep(0.,.22,y); col*=smoothstep(0.,.22,y);` });
  const root = mesh(g, m, { cast: false, receive: false, cull: false, order }); return { root, u, set({ k = 1, lo: a, hi: b } = {}) { u.uKk.value = k; if (a !== undefined) u.uSh.value.x = a; if (b !== undefined) u.uSh.value.y = b; root.visible = k > 0.002; } };
}

/** 一团白火：实心的亮芯 + 两层往上舔的火皮 + 晕。半径 1，整体缩放 */
export function fireBall() {
  const root = new THREE.Group(), g = new THREE.IcosahedronGeometry(1, 30), L = [];
  const shell = (s, amp, a, order) => { const u = { ...heatU, uS: F(new THREE.Vector4(s, amp, a, order)), uKk: F(1), uOp: F(0) };
    const m = fx({ transparent: a < 1, add: false, side: THREE.FrontSide, depthWrite: a >= 1, uniforms: u, vdecl: 'uniform vec4 uS; uniform float uOp;', decl: 'uniform vec4 uS; uniform float uKk,uHeat,uFlick,uOp;' + FLAMECOL,
      vs: 'float t=uTime*1.25; vec3 o=p*1.5-vec3(0.,t,0.)+uS.w*4.; float q=vnoise(o)*.62+vnoise(o*2.3-vec3(0.,t*.8,0.))*.38; float up=smoothstep(-.7,.95,p.y); p*=uS.x*(1.+uOp*(.6+q)); p+=normalize(p+vec3(0.,.55*up,0.))*pow(q,1.5)*uS.y*(.25+1.3*up);',
      fs: `vec3 d=normalize(vPos); float t=uTime; vec3 o=d*vec3(4.2,1.7,4.2)-vec3(0.,t*1.5,0.)+uS.w*4.; o.xz+=(vnoise(d*3.-vec3(0.,t,0.))-.5)*1.4; float w1=vnoise(o), w2=vnoise(o*2.2+w1*1.7-vec3(0.,t*1.1,0.)), w3=vnoise(o*4.9+w2*2.-vec3(0.,t*1.9,0.)); float st=pow(1.-abs(w2*2.-1.),3.); float fine=pow(1.-abs(w3*2.-1.),2.); float nv=clamp(dot(normalize(vNW),vView),0.,1.); float b=w1*.55+w2*.30+w3*.15;
        if(uS.z>=1.){ col=mix(vec3(.62,.86,.94),vec3(1.,.93,.76),smoothstep(.24,.46,b)); col=mix(col,vec3(1.,.985,.95),smoothstep(.34,.62,b*.75+st*.35)); col*=(.55+2.6*smoothstep(.28,.62,b)+1.6*st*fine)*(.62+.45*nv)*uKk*uHeat*uFlick; a=1.; }
        else { float e=smoothstep(.40,.60,b*.8+st*.25); float lim=smoothstep(0.,.35,nv)*(.35+.65*(1.-nv)); col=wf(b*.75,st)*e*lim*(1.0+1.6*fine)*uKk*uHeat*uFlick; a=e*lim*uS.z*uKk; }` });
    const o = mesh(g, m, { cast: false, receive: false, cull: false, order }); root.add(o); L.push([o, u]); };
  shell(1, 0.10, 1, 0); shell(1.13, 0.30, 0.55, 3); shell(1.27, 0.62, 0.35, 4);
  const hl = mesh(new THREE.PlaneGeometry(2, 2), corona(), { cast: false, receive: false, cull: false, order: 2 }); hl.scale.setScalar(2.3); root.add(hl);
  hl.onBeforeRender = (r, s, cam) => { hl.quaternion.copy(cam.quaternion); hl.updateMatrixWorld(); hl.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, hl.matrixWorld); }; // 始终正对镜头
  return { root, set({ k = 1, open = 0 } = {}) { for (const [o, u] of L) { u.uKk.value = k * (1 + 1.6 * open); u.uOp.value = open; o.visible = k > 0.002 && open < 0.92; } hl.material.uniforms.uKk.value = k * (1 - open); hl.visible = k > 0.002 && open < 0.999; } };
}
/** 火冠：正对镜头的一片，火舌贴着球往外、往上舔（单位：球半径 = 1，片半宽 2.3） */
const corona = () => fx({ uniforms: { ...heatU, uKk: F(1) }, decl: 'uniform float uKk,uHeat,uFlick;' + FLAMECOL, fs: `vec2 q=(vUv-.5)*4.6; float t=uTime*1.15; float r=length(q); vec2 d=q/max(r,1e-3); float up=d.y*.5+.5; vec2 o=vec2(q.x*(1.-.18*max(q.y,0.)),q.y); float w1=vnoise2(o*vec2(1.9,1.1)-vec2(0.,t*1.1)), w2=vnoise2(o*vec2(4.4,2.3)+vec2(w1*2.4,-t*2.0)), w3=vnoise2(o*vec2(10.,4.8)+vec2(w2*2.6,-t*3.4)); float n=w1*.42+w2*.35+w3*.23; float H=.10+.95*up*up; float v=(r-.96)/H; float b=(n-.30)*1.5-(v-.28)*.75; float st=1.-abs(w3*2.-1.); st=pow(st,2.5); float ed=smoothstep(0.,.07,b)*smoothstep(.80,1.0,r); col=wf(b,st)*ed*(.22+.9*smoothstep(.08,.5,b)+1.1*st)*1.5*uKk*uHeat*uFlick; float g=max(1.-r/2.3,0.); col+=(vec3(.62,.90,1.)*pow(g,2.2)*.30+vec3(1.,.93,.78)*pow(g,5.)*.35)*uKk*uHeat*uFlick; a=1.;` });

// —————————————————————————————————————————— 炉门（从里往外看的那一面，也用在炉外）
/** 圆炉门：门洞半径 1（整体缩放）。门圈、八块刻卦的扇形铁箍、两扇对开的半圆门。朝 +Z 是炉内。
 *  set({ open 0..1 门开多大, ring 0..1 箍紧（往里收一格）, hot 卦纹亮起 }) */
export function furnaceDoor({ outer = 2.05, leaves = true } = {}) {
  const root = new THREE.Group(), u = { ...heatU, uRing: F(0), uHot: F(0) };
  const rim = lathe([[1.0, -0.20], [1.0, 0.10], [1.03, 0.16], [1.12, 0.19], [1.20, 0.16], [1.22, 0.08], [1.25, 0.06], [1.25, -0.2]], 96, { sharp: 40 }).build(); rim.rotateX(Math.PI / 2);
  const rm = mat({ color: 0xffffff, metalness: 0.9, roughness: 0.4, uniforms: heatU, decl: BRONZE + 'uniform float uHeat,uFlick;', surf: 'float a=atan(p.y,p.x+1e-5), r=length(p.xy); float n1=vnoise(p*4.), n2=vnoise(p*11.), n3=vnoise(p*40.); s.col=brz(p,n1,n2)*1.1; float stud=1.-smoothstep(.030,.042,length(vec2((fract(a/6.2831853*32.)-.5)*r*.196,r-1.115))); s.h=stud*.02; s.col=mix(s.col,vec3(.66,.50,.24),stud*.8); s.rough=.3+.3*n3; s.emit+=vec3(.9,.98,1.)*uHeat*uFlick*.10*smoothstep(1.06,1.0,r)*step(0.,p.z+.3);' }); root.add(mesh(rim, rm));
  const a = TAU / 16 - 0.030, ri = 1.29, pts = []; for (let i = 0; i <= 10; i++) { const q = lerp(-a, a, i / 10); pts.push([Math.sin(q) * outer, Math.cos(q) * outer]); } for (let i = 10; i >= 0; i--) { const q = lerp(-a, a, i / 10); pts.push([Math.sin(q) * ri, Math.cos(q) * ri]); }
  const sg = prism(pts.reverse(), 0.26, 0.022, { smoothDeg: 30 }).build(), id = new Float32Array([0, 1, 2, 3, 4, 5, 6, 7].map((i) => i / 8 + 0.01)); sg.setAttribute('iid', new THREE.InstancedBufferAttribute(id, 1));
  const sm = mat({ color: 0xffffff, metalness: 0.92, roughness: 0.4, iid: true, uniforms: u, decl: GUA + BRONZE + 'uniform float uHeat,uFlick,uHot;', vdecl: 'uniform float uRing;', vert: 'p.y-=uRing*.085;', surf: `float n1=vnoise(p*3.+id*9.), n2=vnoise(p*8.+id*5.), n3=vnoise(p*34.); s.col=brz(p,n1,n2)*1.05; s.rough=.32+.3*n3; float r=length(p.xy); float an=atan(p.x,p.y); float mid=(${ri.toFixed(3)}+${outer.toFixed(3)})*.5, hf=(${outer.toFixed(3)}-${ri.toFixed(3)})*.5; vec2 q=vec2(an/.215,(r-mid)/(hf*.56)); float px=length(fwidth(q)); float g=step(.05,n.z)*gua(q,mod(floor(id*8.),8.),min(px,.2)); vec2 e=abs(vec2(an/.340,(r-mid)/(hf*.86))); float bx=max(e.x,e.y); float ln=(1.-smoothstep(.02,.02+px*1.4,abs(bx-1.)))*step(.05,n.z); s.h=g*.03+ln*.008; s.col=mix(s.col,vec3(.72,.54,.25),max(g,ln*.7)*.85); s.rough=mix(s.rough,.25,g); s.emit+=vec3(1.,.93,.72)*g*(.16*uHeat+uHot*3.2)*uFlick;` });
  const seg = mesh(sg, sm, { count: 8 }); for (let i = 0; i < 8; i++) seg.setMatrixAt(i, new THREE.Matrix4().makeRotationZ(-(i / 8) * TAU)); seg.frustumCulled = false; root.add(seg);
  const L = []; if (leaves) { const hp = []; for (let i = 0; i <= 30; i++) { const q = lerp(-Math.PI / 2, Math.PI / 2, i / 30); hp.push([Math.cos(q) * 0.985 - 0.985, Math.sin(q) * 0.985]); } const lg = prism(hp, 0.10, 0.012, { smoothDeg: 30 }).build(); const lm = mat({ color: 0xffffff, metalness: 0.9, roughness: 0.42, side: THREE.DoubleSide, uniforms: heatU, decl: BRONZE + 'uniform float uHeat,uFlick;', surf: 'vec2 c=vec2(p.x+.985,p.y); float r=length(c); float n1=vnoise(p*4.), n2=vnoise(p*9.), n3=vnoise(p*36.); s.col=brz(p,n1,n2); float yw=yunwen(c*4.2+.3)*step(r,.80)*step(.06,c.x); float rg=1.-smoothstep(.008,.02,abs(r-.86)); s.h=yw*.02+rg*.012; s.col=mix(s.col,vec3(.62,.46,.22),max(yw*.7,rg*.8)); s.rough=.34+.25*n3;' });
    for (const s of [1, -1]) { const piv = new THREE.Group(), o = mesh(lg, lm); if (s < 0) o.rotation.z = Math.PI; piv.position.set(s * 0.985, 0, -0.02); piv.add(o); root.add(piv); L.push([piv, s]); } }
  return { root, set({ open = 1, ring = 0, hot = 0 } = {}) { u.uRing.value = ring; u.uHot.value = hot; for (const [p, s] of L) p.rotation.y = -s * open * 1.95; } };
}

/** 炉膛内壁：背面朝里的蛋形，铸着大朵云纹与一道道箍 */
export function chamber(R = 3.2, hole = 0.8, z0 = -2.6) {
  const g = new THREE.SphereGeometry(R, 96, 64); const m = mat({ color: 0xffffff, metalness: 0.75, roughness: 0.5, side: THREE.BackSide, rim: 0, uniforms: { ...heatU, uHl: F(new THREE.Vector4(hole, z0, 0, 0)) }, decl: BRONZE + 'uniform float uHeat,uFlick; uniform vec4 uHl;', surf: `float r=length(p.xy); if(r<uHl.x&&p.z<0.) discard; float n1=vnoise(p*1.7), n2=vnoise(p*3.9), n3=vnoise(p*15.); s.col=brz(p,n1,n2)*.30; float a=atan(p.y,p.x+1e-5)/6.2831853; float rr=r*1.35; vec2 q=vec2(a*12.*floor(1.+rr),rr*2.2); float yw=yunwen(q)*lod(9.); float bd=1.-smoothstep(.02,.05,abs(fract(rr*1.1)-.5)); s.h=yw*.035+bd*.03; s.col=mix(s.col,vec3(.30,.22,.105),max(yw*.6,bd*.6)); s.rough=.40+.3*n3; float lick=vnoise(vec3(p.xy*1.3,uTime*1.4)); s.emit+=s.col*vec3(.78,.96,1.)*uHeat*uFlick*(.10+.75*lick*lick)*smoothstep(1.6,-1.2,p.y); s.col*=1.-uHl.z; s.emit*=1.-uHl.z; s.rim=0.;` });
  return mesh(g, m, { cast: false });
}

/** 炭床：一捧烧透的白炭，缝里透白光。上表面大致在 y=0 */
export function emberBed(R = 1.5) {
  const g = new THREE.CircleGeometry(R, 90, 0, TAU), gg = new THREE.PlaneGeometry(R * 2, R * 1.5, 110, 80); gg.rotateX(-Math.PI / 2); g.dispose();
  return mesh(gg, mat({ color: 0xffffff, roughness: 0.85, uniforms: heatU, decl: 'uniform float uHeat,uFlick;', vdecl: '', vert: 'vec3 w0=worley(vec3(p.xz*5.2,1.)); vec3 w1=worley(vec3(p.xz*12.,3.)); float dome=-.34*dot(p.xz,p.xz)*vec3(1.).x; p.y+=dome+(.10*(1.-w0.x)+.03*(1.-w1.x))*smoothstep(.0,.5,length(p.xz*vec2(1.,1.6)))+.02*(1.-w0.x);', surf: `vec3 q=vec3(p.xz*5.2,1.), q1=vec3(p.xz*12.,3.); vec3 w0=worley(q), w1=worley(q1); float cr=1.-smoothstep(.02,.20,w0.y-w0.x), c1=1.-smoothstep(.02,.16,w1.y-w1.x); float ash=vnoise(vec3(p.xz*26.,2.)); s.col=mix(vec3(.10,.115,.13),vec3(.62,.65,.66),smoothstep(.25,.7,ash*.5+(1.-w0.x)*.6)); s.h=(1.-w1.x)*.02+ash*.006; float pu=.55+.45*sin(uTime*1.7+w0.z*40.); s.emit+=mix(vec3(.45,.80,.95),vec3(1.,.95,.82),cr)*uHeat*uFlick*(cr*(1.1+1.2*pu)+c1*.35*pu+.05); s.rim=0.;` }), { cast: false });
}

/** 盖在他身上的一层火被：贴着一个小土包起伏。set({k, t, rise}) */
export function fireQuilt() {
  const g = new THREE.SphereGeometry(1, 64, 32, 0, TAU, 0, Math.PI * 0.5), u = { ...heatU, uKk: F(1), uRi: F(0) };
  const m = fx({ transparent: true, add: true, side: THREE.DoubleSide, uniforms: u, vdecl: 'uniform float uRi;', decl: 'uniform float uKk,uHeat,uFlick;' + FLAMECOL, vs: 'float t=uTime; float q=vnoise(vec3(p.x*2.6,p.z*2.6,t*.8)); p*=1.+uRi*.10; p.y+=pow(q,1.4)*.55*smoothstep(-.1,.6,p.y); ', fs: `vec3 q=vPos*vec3(2.6,1.7,2.6)-vec3(0.,uTime*1.2,0.); float w1=vnoise(q), w2=vnoise(q*2.4+w1*2.), st=pow(1.-abs(w2*2.-1.),3.); float b=w1*.6+w2*.4; float nv=abs(dot(normalize(vNW),vView)); float e=smoothstep(.44,.66,b)*smoothstep(.0,.45,nv); col=wf(b*.8,st)*e*(.30+1.2*st)*uKk*uHeat*uFlick; a=1.;` });
  const root = mesh(g, m, { cast: false, receive: false, cull: false, order: 6 }); return { root, set({ k = 1, rise = 0 }) { u.uKk.value = k; u.uRi.value = rise; root.visible = k > 0.002; } };
}

/** 烟里的两只金眼（占位；瞳心那点橘红归导演加）。位置给两只眼的世界坐标 */
export function goldEyes() {
  const u = { uKk: F(1), uOpn: F(1) }, root = new THREE.Group(), L = []; const m = fx({ uniforms: u, decl: 'uniform float uKk,uOpn;', fs: 'vec2 q=(vUv-.5)*2.; float r=length(q); float al=1.-smoothstep(.86,1.,length(vec2(q.x*2.1,q.y*2.6/max(uOpn,.05)+q.x*q.x*1.2))); float ir=1.-smoothstep(.20,.24,length(q*vec2(1.,1.))); float pu=1.-smoothstep(.055,.085,length(q)); float ray=.6+.4*vnoise2(vec2(atan(q.y,q.x+1e-5)*7.,3.)); col=al*(vec3(1.,.76,.26)*.45+vec3(1.,.74,.20)*ir*2.6*ray)*(1.-pu*.85)+vec3(1.,.72,.22)*(exp(-r*r*9.)*.30+exp(-abs(q.y)*26.)*exp(-abs(q.x)*2.8)*.40); col*=uKk*(1.-smoothstep(.8,1.,r)); a=1.;' });
  for (let i = 0; i < 2; i++) { const o = mesh(new THREE.PlaneGeometry(1, 1), m, { cast: false, receive: false, cull: false, order: 9 }); o.onBeforeRender = (r, s, cam) => { o.quaternion.copy(cam.quaternion); o.updateMatrixWorld(); o.matrixWorld.elements[12] += (cam.matrixWorld.elements[12] - o.matrixWorld.elements[12]) * 0.07; o.matrixWorld.elements[13] += (cam.matrixWorld.elements[13] - o.matrixWorld.elements[13]) * 0.07; o.matrixWorld.elements[14] += (cam.matrixWorld.elements[14] - o.matrixWorld.elements[14]) * 0.07; o.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, o.matrixWorld); }; root.add(o); L.push(o); }
  return { root, set({ k = 0, at = null, size = 0.3, open = 1 } = {}) { root.visible = k > 0.002 && !!at; if (!root.visible) return; u.uKk.value = k; u.uOpn.value = open; at.forEach((p, i) => { p.isVector3 ? L[i].position.copy(p) : L[i].position.set(...p); L[i].scale.setScalar(size); }); } };
}
