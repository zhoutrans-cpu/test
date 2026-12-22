// 五行山的石头：玄武岩似的深色岩板，一块块劈裂，缝里透出家里那盏灯的橘红。
// 补天 0-1 的黑影、五行山远壁、石缝、微距都用这一套几何与材质，只换尺度。
import * as THREE from 'three';
import { mat } from '../../engine/mat.js';
import { run } from '../../engine/jobs.js';
import { clamp, lerp, smooth, noise3, fbm3, ridge3, hash2 } from '../../lib/util.js';
import { geoOf, bakeCurv, bakeAO } from './nature/core.js';

const CELL = new Map(); // 相邻顶点大多落在同一格：九宫格里的散点只在换格时重算（按 seed 各记一份）
/** 劈裂的岩板：每个单元是一片倾斜的平面，交界处一道缝。返回 [高度, 到缝的距离] */
export function plates(x, y, seed = 0, warp = 0.45) {
  x += (noise3(x * 0.9 + seed, y * 0.9, 3.1) - 0.5) * warp * 2; y += (noise3(x * 0.9, y * 0.9 + seed, 9.7) - 0.5) * warp * 2;
  const X = Math.floor(x), Y = Math.floor(y); let C = CELL.get(seed); if (!C) CELL.set(seed, (C = { X: NaN, Y: 0, h: new Float64Array(18) })); const H = C.h; if (C.X !== X || C.Y !== Y) { C.X = X; C.Y = Y; for (let j = -1, k = 0; j <= 1; j++) for (let i = -1; i <= 1; i++) { H[k++] = hash2(X + i + seed, Y + j); H[k++] = hash2(X + i + 31.7, Y + j + seed); } }
  let k = 0, d1 = 9, d2 = 9, cx = 0, cy = 0, rx = 0, ry = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const a = X + i, b = Y + j, px = a + H[k++] - x, py = b + H[k++] - y, d = px * px + py * py; if (d < d1) { d2 = d1; d1 = d; cx = a; cy = b; rx = px; ry = py; } else if (d < d2) d2 = d; }
  const h = hash2(cx + 5.5 + seed, cy + 2.2), tx = hash2(cx + 1.1, cy + 8.8) - 0.5, ty = hash2(cx + 9.1, cy + 4.4) - 0.5; return [h + (rx * tx + ry * ty) * 1.5, Math.sqrt(d2) - Math.sqrt(d1)];
}
/** 岩面起伏（单位尺度下约 0..1）：大块劈面 + 小块劈面 + 竖向沟壑 + 剥蚀 */
export function cragH(x, y, seed = 0) {
  const [a, ea] = plates(x * 0.8, y * 0.42, seed), [b, eb] = plates(x * 2.3 + 7, y * 1.5, seed + 3), g = ridge3(x * 0.55 + seed, y * 0.16, 2.2, 3);
  return a * 0.52 + b * 0.17 + g * 0.42 + (fbm3(x * 3.1, y * 3.1, seed + 4, 3) - 0.5) * 0.12 - 0.2 * Math.exp(-ea * 13) - 0.07 * Math.exp(-eb * 12);
}
/** 由 f(u,v)→[x,y,z] 织一张网格；su/sv 可给不均匀的采样函数，让要紧的地方更密 */
export const weave = (...a) => run(weaveG(...a));
/** 分段版：布景的 function* 里写 yield* weaveG(...) */
export function* weaveG(nu, nv, f, { su = (u) => u, sv = (v) => v, close = false, curv = 2.2, ao = null, flip = false } = {}) {
  const P = new Float32Array((nu + 1) * (nv + 1) * 3), I = [], T = new Float32Array((nu + 1) * (nv + 1) * 2); let k = 0;
  for (let j = 0; j <= nv; j++, j % 24 === 0 && (yield)) for (let i = 0; i <= nu; i++) { const u = su(i / nu), v = sv(j / nv), p = f(close && i === nu ? su(0) : u, v); P[k * 3] = p[0]; P[k * 3 + 1] = p[1]; P[k * 3 + 2] = p[2]; T[k * 2] = u; T[k * 2 + 1] = v; k++; }
  const w = nu + 1; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * w + i, b = a + 1, c = a + w, d = c + 1; flip ? I.push(a, c, b, b, c, d) : I.push(a, b, c, b, d, c); }
  const g = geoOf(P, I, { uv: T }); yield; if (curv) bakeCurv(g, curv, 1); if (ao) yield; if (ao) bakeAO(g, ao); return g;
}

/** 石柱（0-1 的黑影、镜 7-7 的手指山若要占位也可用）：绕 y 轴，R 半径，H 高；略收分，有两道像指节的鼓起 */
export function pillarGeo(R = 3, H = 26, { nu = 128, nv = 230, seed = 1, amp = 0.5 } = {}) {
  return weave(nu, nv, (u, v) => { const a = u * Math.PI * 2, y = (v - 0.5) * H, k = 1 + 0.05 * Math.sin(v * 9 + 1) - 0.12 * v * v, per = (h) => h; let h; const L = Math.PI * 2 * R / 2.6, ux = u * L; const w = smooth((u - 0.9) / 0.1); h = lerp(cragH(ux, y / 2.6, seed), cragH(ux - L, y / 2.6, seed), w); const r = R * k + (per(h) - 0.5) * amp * 2; return [Math.cos(a) * r, y, -Math.sin(a) * r]; }, { close: true, curv: 2.4 });
}

/** 共用一份顶点、各自一份遮蔽：把“朝着灯的那一侧”写进 bake.w（点光没有影子，背着灯的凸棱不许亮） */
export function lampSide(g, m4, lamp, soft = [0.0, 0.55]) {
  const o = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'uv']) o.setAttribute(k, g.attributes[k]); o.setIndex(g.index); const B = g.attributes.bake.array.slice(), P = g.attributes.position.array, v = new THREE.Vector3(), c = new THREE.Vector3().setFromMatrixPosition(m4);
  for (let i = 0; i < P.length / 3; i++) { v.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]).applyMatrix4(m4); const rx = v.x - c.x, rz = v.z - c.z, lx = lamp[0] - v.x, lz = lamp[2] - v.z; B[i * 4 + 3] = smooth(((rx * lx + rz * lz) / (Math.hypot(rx, rz) * Math.hypot(lx, lz) + 1e-6) - soft[0]) / (soft[1] - soft[0])); }
  o.setAttribute('bake', new THREE.BufferAttribute(B, 4)); o.boundingSphere = g.boundingSphere; return o;
}

/**
 * 凹缝（GLSL）。crev(p, g)：p 是已经缩放、扭过的坐标；返回 x 离缝心多远（格） y 这道缝的号 0..1 z 两头收尖 0..1 w 这块石头的号；g 指向离开缝的方向。
 * 石块交界处每一段缝有自己的号：只开其中一部分，缝就不会首尾相接围成一圈圈，像地图上的等高线；两头在三块石头相遇的地方收尖，才有宽有窄。
 */
export const CREV = /* glsl */`
vec4 crev(vec3 p, out vec3 g){ vec3 b=floor(p), f=fract(p), r1=vec3(9.), r2=vec3(9.), i1=vec3(0.), i2=vec3(0.); float d1=99., d2=99., d3=99.;
  for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ vec3 o=vec3(i,j,k), r=o+h33(b+o)-f; float d=dot(r,r); if(d<d1){ d3=d2; d2=d1; r2=r1; i2=i1; d1=d; r1=r; i1=b+o; } else if(d<d2){ d3=d2; d2=d; r2=r; i2=b+o; } else if(d<d3) d3=d; }
  vec3 e=r2-r1; float L=max(length(e),1e-3); g=-e/L; return vec4(dot(r1+r2,e)*.5/L, h31((i1+i2)*.731+vec3(3.1,7.7,1.3)), smoothstep(.015,.20,sqrt(d3)-sqrt(d2)), h31(i1*1.37+5.)); }`;

/**
 * 点名开的热缝（GLSL）。随处乱长的热缝会长到人脑后、芽背后去，所以里头有火的缝一道道写明在哪：uFi[i] = [x, y, 斜几弧度, 半长]，uFw.xyz = 最宽处的半宽。
 * 缝是真往里凹的：按视线在一道 V 形沟里求交，看见的是沟壁，越深越黑，只有沟底断断续续一线暗红；走近、挪动时沟壁会跟着错位，不是贴在石面上的色带。
 * fissure() 返回 [露出来几成 0..1, 看进去多深 0..1, 沿缝的位置 -1..1, 缝口外侧的距离(以半宽计)]，e 是横过缝的方向，sg 是看见的那面沟壁朝哪边
 */
const FIS = /* glsl */`uniform vec4 uFi[3]; uniform vec4 uFw;
vec4 fissure(vec3 p, vec3 v, out vec2 e, out float sg, out float ww){ e=vec2(1.,0.); sg=1.; ww=1.; vec4 o=vec4(0.,0.,0.,9.);
  for(int i=0;i<3;i++){ float W=i==0?uFw.x:i==1?uFw.y:uFw.z; if(W<=0.) continue; vec4 F=uFi[i]; float c=cos(F.z), n=sin(F.z); vec2 d=p.xy-F.xy, ea=vec2(c,n); float s=dot(d,vec2(-n,c))/F.w; if(abs(s)>=1.) continue; float sd=float(i)*7.3+F.x*3.;
    float x=dot(d,ea)-F.w*((vnoise(vec3(s*1.6,sd,1.))-.5)*.34+(vnoise(vec3(s*5.2,sd,4.))-.5)*.11+(vnoise(vec3(s*15.,sd,9.))-.5)*.030); float tp=1.-s*s, sde=sign(x), rg=(vnoise(vec3(s*24.,sd+sde*3.,2.))-.5)*.55+(vnoise(vec3(s*61.,sd+sde*5.,6.))-.5)*.30;
    float w=W*tp*sqrt(tp)*(.22+1.25*vnoise(vec3(s*2.6,sd,12.)))*(1.+rg)+1e-6, a=abs(x)/w; if(a<o.w||a<1.){ e=ea; ww=w; float zf=0.; sg=sde;
      if(a<1.){ float sl=clamp(dot(v.xy,ea)/max(v.z,.25),-.9,.9), k=1./2.6, dr=k-sl, dl=k+sl, zr=dr>1e-3?(w-x)/dr:1e6, zl=dl>1e-3?(w+x)/dl:1e6; sg=zr<zl?1.:-1.; zf=clamp(min(zr,zl)/(w*2.6),0.,1.); }
      o=vec4(1.-smoothstep(.90,1.04,a),zf,s,a); if(a<1.) break; } }
  return o; }`;

/**
 * 滚烫岩石材质。fq 纹理频率（1/米：大山 .25，近壁 1，微距 14）；heat 缝里的橘红；moss 青苔；tone 底色明度
 * uHeat 可每帧改；uHeatP.xyz 热源（局部坐标）、w 半径（米），越远越暗
 */
export function hotRock({ fq = 1, heat = 0, moss = 0, tone = 1, center = [0, 0, 0], radius = 1e4, bump = 1, rim = 0.5, emitK = 1, ash = 0, fis = null, bare = null, ...p } = {}) { // fis 点名开的热缝 [{ at:[x,y], tilt 度, len 全长, w 最宽 }]（最多三道，墙面朝 +Z）：给了它，别处的缝就都是冷的黑缝；bare [x, y, 半径] 这一片不开大缝（正好是人的后脑、芽的背后）。ash 1 = 暖山：只有两三道主缝的深处透出暗橘红，像炉灰底下的火；石面偏冷、长青苔（五行山用）。0 = 处处细裂都着火
  return mat({
    color: 0x3a3330, roughness: 0.92, bake: true, rim: 1, envMapIntensity: 0.5, ...p,
    uniforms: { uFq: { value: fq }, uHeat: { value: heat }, uHeatP: { value: new THREE.Vector4(...center, radius) }, uMoss: { value: moss }, uTone: { value: tone }, uBp: { value: bump }, uRk: { value: rim }, uEk: { value: emitK }, uAsh: { value: ash }, uFi: { value: [0, 1, 2].map((i) => { const f = fis?.[i]; return f ? new THREE.Vector4(f.at[0], f.at[1], (-(f.tilt || 0) * Math.PI) / 180, f.len / 2) : new THREE.Vector4(0, 0, 0, 1); }) }, uFw: { value: new THREE.Vector4(...[0, 1, 2].map((i) => (fis?.[i]?.w || 0) / 2), fis ? 0 : 1) }, uBare: { value: new THREE.Vector3(...(bare || [0, 0, 0])) } },
    decl: 'uniform float uFq,uHeat,uMoss,uTone,uBp,uRk,uEk,uAsh; uniform vec4 uHeatP; uniform vec3 uBare;' + CREV + FIS,
    surf: /* glsl */`
    vec3 q=p*uFq; float fz=uFq*length(fwidth(p)), ft=1.-smoothstep(.22,.6,9.*fz), f2=1.-smoothstep(.22,.6,42.*fz);
    float m=fbm3(q*2.6), g0=vnoise(q*7.3+5.), st=vnoise(vec3(q.x*.7,q.y*7.5+m*2.4,q.z*.7)), g1=vnoise(q*9.), g2=mix(.5,vnoise(q*23.)*.55+vnoise(q*49.)*.45,f2); float cv=smoothstep(.28,.72,bk.y);
    /* 两级凹缝：大缝少而深，沿着石头的竖势走；小缝短、浅。缝沿崩掉一角一角，缝里全黑 */
    const vec3 S1=vec3(1.5,.62,1.5), S2=vec3(3.9,2.3,3.9); vec3 wq=vec3(vnoise(q*.8+3.),vnoise(q*.8+17.),vnoise(q*.8+31.))-.5, n1, n2; vec4 k1=crev(q*S1+wq*.75+(m-.5)*.16,n1), k2=crev(q*S2+wq*1.4+(g0-.5)*.30,n2);
    /* 缝是一片面，石面斜着切它就会摊成一大块黑：换算成沿石面走的距离，切得太斜的干脆不开 */ vec3 G1=n1*S1, G2=n2*S2; float l1=length(G1), l2=length(G2), a1=length(G1-n*dot(G1,n)), a2=length(G2-n*dot(G2,n)); k1.x/=max(a1,.12*l1); k2.x/=max(a2,.12*l2); k1.z*=smoothstep(.42,.70,a1/l1); k2.z*=smoothstep(.42,.70,a2/l2);
    vec2 fe; float fs, fw; vec4 fi=fissure(p,normalize(cameraPosition-wp),fe,fs,fw); float fin=fi.x, flip=exp(-max(fi.w-1.,0.)*1.6)*(1.-fin)*step(fi.w,8.); if(uBare.z>0.) k1.z*=smoothstep(.62,1.15,length(p.xy-uBare.xy)/uBare.z+(m-.5)*.3); k1.z*=smoothstep(3.,9.,fi.w); k2.z*=smoothstep(1.5,4.,fi.w); /* 热缝旁边不再另开别的缝 */
    float chip=(g1-.5)*.052+(g0-.5)*.040+(vnoise(q*19.+2.)-.5)*.022*ft, on1=smoothstep(.50,.62,k1.y)*k1.z, on2=smoothstep(.66,.76,k2.y)*k2.z*smoothstep(.40,.62,vnoise(q*1.1+77.));
    float w1=(.016+.070*smoothstep(.25,.75,vnoise(q*1.9+51.)))*on1, w2=(.008+.018*g0)*on2, z1=fz, z2=fz;
    float d1=k1.x+chip*on1, d2=k2.x+chip*.22*on2, c1=(1.-smoothstep(w1*.45,w1+z1+.004,d1))*clamp(w1/(z1+.006),0.,1.), c2=(1.-smoothstep(w2*.3,w2+z2+.006,d2))*clamp(w2/(z2+.010),0.,1.)*.8;
    float r1=smoothstep(w1*.5,w1+1e-5,d1)*(1.-smoothstep(w1,w1*2.3+.014,d1))*on1, r2=smoothstep(w2*.5,w2+1e-5,d2)*(1.-smoothstep(w2,w2*2.2+.006,d2))*on2, ck=max(c1,c2);
    vec3 c=mix(vec3(.022,.021,.025),vec3(.105,.092,.086),clamp(m*.62+st*.28+g2*.25-.08,0.,1.)); c=mix(c,vec3(.13,.060,.040),smoothstep(.52,.8,vnoise(q*1.3+7.))*.55); c*=.80+.35*k1.w;
    c*=mix(.34,1.35,cv)*mix(.72,1.25,g2); c+=vec3(.16,.15,.14)*(smoothstep(.72,.95,bk.y+(g1-.5)*.25)*.35+(r1*.16+r2*.08)*g1); /* 崩口是新茬，比老石面浅一点 */
    float up=smoothstep(.05,.75,n.y+(m-.5)*.9+(.5-cv)*.35); float ms=uMoss*up*smoothstep(.36,.6,vnoise(q*3.3+3.)*.6+g1*.4)*(1.-c1); vec3 mc=mix(vec3(.020,.040,.014),vec3(.085,.125,.030),g2); c=mix(c,mc,ms); c*=bk.x*bk.x;
    if(uAsh>.5){ float lm=dot(c,vec3(.33)); vec3 cold=mix(vec3(.030,.044,.062),vec3(.125,.175,.200),clamp(lm*9.,0.,1.))*(.55+.9*cv)*mix(vec3(1.),vec3(.85,1.12,.92),smoothstep(.45,.75,vnoise(q*.8+50.))); c=mix(mix(c,cold*bk.x,.80),c,ms); /* 青黛石 */
      float ms2=uMoss*smoothstep(.50,.68,vnoise(q*1.7+90.)*.55+g1*.25+m*.30+up*.16)*(1.-.5*smoothstep(.6,.9,cv))*(1.-c1); c=mix(c,mix(vec3(.018,.046,.026),vec3(.066,.112,.046),g2)*bk.x,ms2*.85); ms=max(ms,ms2); c+=vec3(.42,.29,.11)*smoothstep(.70,.92,bk.y+(g1-.5)*.2)*.10*(1.-ms); }
    c*=(1.-.93*c1)*(1.-.80*c2); c*=mix(1.,.62*pow(1.-fi.y,1.7)+.006,fin)*(1.-.35*flip); s.col=c*uTone; s.rough=mix(.94,.74,cv*(1.-ms))-.1*g2*(1.-ms); s.ao=(1.-.8*ck)*mix(1.,mix(.8,.1,fi.y),fin);
    /* 凹凸全走解析梯度：s.h 按 2×2 像素一组求导，缝沿会碎成锯齿、砂粒会碎成横平竖直的小方格 */
    s.g+=uBp*(n1*S1*(c1*.55+r1*.30)+n2*S2*(c2*.16+r2*.09))+vec3(fe*fs*(fin*1.5+flip*.45),0.); if(f2>.01){ vec3 k=q*23.; float v0=vnoise(k); s.g+=uBp*f2*(.007+.02*ms)*14.*(vec3(vnoise(k+vec3(.22,0.,0.)),vnoise(k+vec3(0.,.22,0.)),vnoise(k+vec3(0.,0.,.22)))-v0)/.22; }
    s.h=uBp*(m*.055+st*.016+g1*.020*ft+ms*.03)/uFq; s.rim=uRk*(1.-ck)*bk.x*(1.-fin); s.sss=vec3(0.);
    float hd=length((p-uHeatP.xyz)*vec3(1.,.8,1.))/uHeatP.w, hm=uHeat*exp(-hd*hd*1.3)*bk.x; if(hm>.001){ float br=.80+.20*vnoise(q*.5+vec3(0.,-uTime*.12,0.));
      if(uAsh>.5){ /* 炉灰底下的火：只有少数几道大缝最深处还红着，光从缝底漫上来，把两边的石头焐暖一点 */
        float hot=smoothstep(.745,.80,k1.y)*k1.z*smoothstep(.22,.55,vnoise(q*.9+12.)), wh=max(w1,.014); s.emit+=(vec3(1.,.250,.060)*(1.-smoothstep(0.,wh*.55,d1))*(.05+1.9*g1*g1*g0)*2.+vec3(1.,.215,.050)*(exp(-max(d1,0.)*32.)*.13+exp(-max(d1,0.)*9.)*.022))*hot*uFw.w*hm*br*uEk*1.35;
        /* 点名的热缝：沟底一线，时断时续，两壁只被焐暖一点；亮度压着，别跟他的眼睛、芽尖抢 */
        if(uFw.w<.5&&fi.w<9.){ float br2=smoothstep(.34,.66,vnoise(vec3(fi.z*3.4,uFi[0].x*9.,uTime*.10))*.7+vnoise(vec3(fi.z*13.,3.,uTime*.16))*.3)*(1.-smoothstep(.55,.95,abs(fi.z))); s.emit+=(vec3(1.,.235,.055)*(smoothstep(.70,1.,fi.y)*.30*(.4+1.2*g1)+pow(fi.y,3.)*.045)*fin+vec3(1.,.36,.13)*c*flip*.55)*br2*uHeat*br*bk.x; } }
      else { float hot=smoothstep(.40,.72,vnoise(q*.45+40.)*.55+vnoise(q*2.1+61.)*.45); s.emit+=(mix(vec3(.80,.060,.010),vec3(1.,.21,.050),c1)*(c1+c2*.5)*1.1+vec3(.8,.1,.02)*exp(-max(d1,0.)*21.)*.12)*hot*hm*br*uEk+c*vec3(1.,.13,.03)*hm*.35; } }`,
  });
}
export { clamp, smooth, geoOf };
