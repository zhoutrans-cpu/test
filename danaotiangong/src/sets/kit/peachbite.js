// 咬得动的桃，和全片那唯一的一颗核。
//   c.fx('yaotao', { p 桃心世界点, s 半径(米), rot:[x,y,z], tint, bite 0..4, k 亮度, halo 光晕, juice 0..1 挂汁 })
//     bite 连续：0 整颗 · 1 缺一口 · 2 剩一半，核露出来 · 3 只剩贴着核的一条 · 4 只剩核。中间值就是牙正咬进去；一口用 .08–.15 秒推过去最脆。
//     缺口默认朝桃的本地 +z（桃沟那面）；把 +z 转向他的嘴。返回 .pit(out) 核心、.lip(out) 第一口的缺口中心，给火星与汁水定位。
//   c.fx('taohezi', { p, s 半长(米), rot, glow 0..1 沟底的余光, wet 0..1 刚吐出来的水光 })  与镜 8-3 冒芽的那颗同形同料。尖头朝本地 +y，合缝在本地 z=0 一圈
// 桃是真的被挖掉一块：牙印是一个个球，片元里顺着视线走进缺口，走到哪颗牙的弧面就停在哪儿，走穿了就露出后面的景。
// 所以牙印的边是一颗颗圆齐的弧，不受网格粗细的限制；果肉、核、手指前后遮挡都对（自己写深度）。
import * as THREE from 'three';
import { defineFx } from '../../engine/registry.js';
import { fx, mesh } from '../../engine/mat.js';
import { V, clamp, lerp, smooth } from '../../lib/util.js';
import { SKIN, TINT, taoGeo } from './lamp.js';
import { pitWhole, pitMat } from './peachsprout.js';

/** 一口一口的次序。d 牙从哪边咬（单位方向，本地） r 牙弓半径 t 咬完还剩多厚（到桃心） w 在 bite 的哪一段咬下去 */
const BITES = [
  { d: [0.06, 0.18, 1.0], r: 0.56, t: 0.56, w: [0, 0.7] }, { d: [0.46, 0.38, 0.84], r: 0.38, t: 0.66, w: [0.45, 1] },
  { d: [-0.50, 0.02, 0.86], r: 0.60, t: 0.17, w: [1, 1.35] }, { d: [0.22, -0.52, 0.82], r: 0.62, t: 0.18, w: [1.25, 1.6] }, { d: [0.34, 0.40, 0.80], r: 0.66, t: 0.14, w: [1.5, 1.85] }, { d: [-0.42, 0.66, 0.60], r: 0.58, t: 0.30, w: [1.7, 2] },
  { d: [0.94, -0.06, -0.30], r: 0.92, t: 0.30, w: [2, 2.4] }, { d: [-0.94, -0.10, -0.33], r: 0.92, t: 0.29, w: [2.3, 2.7] }, { d: [0.90, 0.04, 0.44], r: 0.84, t: 0.24, w: [2.1, 2.5] }, { d: [-0.90, -0.02, 0.44], r: 0.84, t: 0.24, w: [2.4, 2.8] }, { d: [0.14, -0.98, 0.30], r: 0.80, t: 0.54, w: [2.5, 2.9] }, { d: [0.30, 0.90, 0.40], r: 0.80, t: 0.52, w: [2.6, 3] },
  { d: [0.10, 0.50, -0.86], r: 0.66, t: 0.33, w: [3, 3.45] }, { d: [-0.05, -0.55, -0.84], r: 0.66, t: 0.33, w: [3.3, 3.75] },
].map((o) => ({ ...o, d: V(...o.d).normalize() }));
const NB = BITES.length;
/** 桃的外形按方向查半径（横 方位 -π..π，竖 离柄的极角 0..π）：片元里顺着视线走，要知道什么时候已经走出桃外 */
function radiusMap(P, c, r) {
  const W = 128, H = 64, D = new Uint16Array(W * H), col = []; for (let i = 0; i <= c; i++) { const L = []; for (let j = 0; j <= r; j++) { const k = (j * (c + 1) + i) * 3, x = P[k], y = P[k + 1], z = P[k + 2], R = Math.hypot(x, y, z); L.push([Math.acos(clamp(y / R, -1, 1)), R]); } col.push(L); }
  const look = (L, a) => { let j = 1; while (j < L.length - 1 && L[j][0] < a) j++; const [a0, r0] = L[j - 1], [a1, r1] = L[j]; return lerp(r0, r1, clamp((a - a0) / Math.max(1e-5, a1 - a0))); };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const f = ((i + 0.5) / W) * c, q = Math.min(c - 1, Math.floor(f)), a = ((j + 0.5) / H) * Math.PI; D[j * W + i] = THREE.DataUtils.toHalfFloat(lerp(look(col[q], a), look(col[q + 1], a), f - q)); }
  const t = new THREE.DataTexture(D, W, H, THREE.RedFormat, THREE.HalfFloatType); t.wrapS = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
let PITG; const pitGeo = () => (PITG ??= pitWhole(160, 124)); // 嘴里露出来的、捏在指间的、镜 8-3 冒芽的，是同一颗

defineFx('yaotao', () => {
  const root = new THREE.Group(), uB = BITES.map(() => new THREE.Vector4(0, 9, 0, 0)), col = new THREE.Color(), NC = 128, NR = 100;
  const { P, N, B, T, I } = taoGeo(NC, NR), g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', P, 3], ['normal', N, 3], ['uv', T, 2], ['bake', B, 4]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); g.setIndex(I);
  const m = fx({ add: false, transparent: false, depthWrite: true, bake: true, fog: 0, side: THREE.FrontSide, uniforms: { uB: { value: uB }, uT: { value: col }, uShrink: { value: 0 }, uPit: { value: 0 }, uJ: { value: 1 }, uBt: { value: 0 }, uR: { value: radiusMap(P, NC, NR) }, uDn: { value: V(0, -1, 0) }, uLip: { value: V(0, 0, 1) } },
    vdecl: 'varying vec3 vQw; varying vec3 vO; flat varying vec4 vRz; flat varying vec4 vRw; flat varying mat3 vM;', decl: /* glsl */`uniform vec4 uB[${NB}]; uniform vec3 uT, uDn, uLip; uniform float uJ,uBt,uShrink,uPit; uniform sampler2D uR; varying vec3 vQw; varying vec3 vO; flat varying vec4 vRz; flat varying vec4 vRw; flat varying mat3 vM; ${SKIN}
      // 离牙印的壁还有多远：正 = 已经被咬掉的空处，负 = 果肉。沿牙弓的边是一颗颗牙的弧，弧与弧之间留一道尖棱；弓底只有门牙刮过的浅槽
      float bitten(vec3 p){ float f=length(p)-mix(1.7,.26,uShrink); if(uPit>.01){ vec3 e=p/vec3(.425,.615,.335); f=max(f,(uPit-length(e))*.33); }
        for(int i=0;i<${NB};i++){ vec4 b=uB[i]; if(b.w<.01) continue; vec3 e=p-b.xyz; float d=length(e); if(b.w*1.08<d-.35){ f=max(f,b.w-d); continue; } vec3 ax=normalize(b.xyz), s=normalize(cross(ax,vec3(.13,1.,.21))), u=cross(s,ax); float x=dot(e,s), an=atan(x,dot(e,u)), rim=smoothstep(.93,.60,-dot(e,ax)/max(d,1e-4)); float t=abs(sin(an*(b.w>.7?8.5:5.5)+float(i))); f=max(f,b.w*(1.+.085*(sqrt(t)-.7)*rim+.012*abs(sin(x*13.+float(i)))*(1.-rim))-d); }
        // 第三段剩下的是贴着核背的一条：核后头那一层，前几口怎么咬都碰不穿，核才有东西托着、不漏洞
        { vec3 e=(p+vec3(0.,0.,.10))/vec3(.47,.68,.42); f=min(f,max((length(e)-1.)*.36,p.z-.03+.05*sin(p.y*9.))+uShrink*2.); } return f; }
      float peachR(vec3 p){ float l=length(p); return texture2D(uR,vec2(atan(p.x,p.z)/6.2831853+.5,acos(clamp(p.y/l,-1.,1.))/3.1415927)).r; }`,
    vs: /* glsl */`mat4 im=inverse(modelMatrix); vO=(im*vec4(cameraPosition,1.)).xyz; vQw=mat3(modelMatrix)*p/max(length(modelMatrix[0].xyz),1e-6); { mat4 M=transpose(projectionMatrix*viewMatrix*modelMatrix); vRz=M[2]; vRw=M[3]; vM=mat3(modelMatrix)/max(length(modelMatrix[0].xyz),1e-6); }`,
    fs: /* glsl */`vec3 q=vPos, V=vView, N=normalize(vNW); float px=length(fwidth(q)); vec3 T=uT; float home=taoSat(T); gl_FragDepth=gl_FragCoord.z; vec3 K=normalize(vec3(-.45,.75,.48));
      float f0=uBt>.001?bitten(q):-9.;
      if(f0<=0.){ // 皮还在
        vec3 c=taoSkin(q,vQw,N,V,T,vBake.w,vBake.z,.2,px)*mix(1.75,1.45,home); float e=-f0;
        if(uBt>.001){ c*=1.-.30*exp(-e*26.); c+=mix(T,vec3(1.,.42,.10),home)*exp(-e*95.)*.55; // 咬断的皮沿：先暗一线，最边上薄得透光
          float dn=dot(normalize(q-uLip),uDn); float st=vnoise(vec3(dot(q,cross(uDn,vec3(.3,.1,.9)))*15.,dot(q,uDn)*1.6-uTime*.05,3.)); float wet=uJ*smoothstep(.0,.5,dn)*smoothstep(.42*st+.02,.0,e); // 汁顺着皮往下淌，一道一道
          vec3 Nw=normalize(N+(vec3(st)-.5)*.35); c=mix(c,c*vec3(1.12,.95,.80),wet*.7); c+=vec3(1.,.93,.82)*wet*(pow(clamp(dot(reflect(-K,Nw),V),0.,1.),42.)*1.3+.10*pow(1.-clamp(dot(N,V),0.,1.),2.)); }
        col=c;
      } else { vec3 rd=normalize(q-vO), p=q; float f=f0; bool out1=false; for(int i=0;i<34;i++){ p+=rd*max(f*.88,.0016); if(length(p)>peachR(p)+.004){ out1=true; break; } f=bitten(p); if(f<.0012) break; } if(out1) discard;
        vec2 h=vec2(1.,-1.)*.0035; vec3 n=normalize(h.xyy*bitten(p+h.xyy)+h.yyx*bitten(p+h.yyx)+h.yxy*bitten(p+h.yxy)+h.xxx*bitten(p+h.xxx)); N=normalize(vM*n);
        float r=length(p), R0=peachR(p), dep=R0-r; vec3 d=p/r; float np=length(p/vec3(.40,.585,.31)); // np 1 = 贴着核
        // 果肉：细细的筋从核往外放射，贴核处渗着红，越往皮越淡、越亮
        float fb=vnoise(d*vec3(26.,20.,26.)+r*1.5), f2=vnoise(d*vec3(58.,44.,58.)+r*3.), cl=vnoise(p*7.); float fine=1.-smoothstep(.006,.022,px);
        vec3 pale=mix(mix(T,vec3(1.,.86,.56),.62),vec3(1.,.47,.13),home), warm=mix(T*vec3(1.,.74,.44),vec3(1.,.25,.035),home), red=mix(vec3(.78,.13,.12),vec3(.56,.03,.010),home);
        vec3 c=mix(warm,pale,clamp(smoothstep(.0,.30,dep)*.55+smoothstep(1.0,1.7,np)*.35+(cl-.5)*.3,0.,1.)); c=mix(c,red,smoothstep(1.55,1.02,np)*(.45+.45*fb)); c*=.86+.22*fb+.16*(f2-.5)*fine; c+=pale*pow(max(fb*1.25-.35,0.),3.)*.14;
        float line=smoothstep(.040,.012,dep); c=mix(c,mix(taoBlush(T),vec3(.95,.10,.02),home)*.8,line*.75); // 皮的断面：缺口外沿一圈红线
        float nv=clamp(dot(N,V),0.,1.), dif=clamp(dot(N,K)*.55+.45,0.,1.), ao=mix(.62,1.,smoothstep(.62,.05,dep))*mix(.70,1.,smoothstep(1.0,1.30,np)); // 果肉透光：暗处也泛着自己的颜色
        c*=(.34+.62*dif*dif+.16*nv)*ao; vec3 bn=normalize(N+(vec3(vnoise(p*24.),vnoise(p*24.+7.),vnoise(p*24.+13.))-.5)*.42); c+=vec3(1.,.94,.84)*uJ*(pow(clamp(dot(reflect(-K,bn),V),0.,1.),46.)*.85+pow(clamp(dot(reflect(-K,N),V),0.,1.),9.)*.07); c+=pale*pow(1.-nv,3.)*.16*ao;
        col=c*mix(1.75,1.62,home); vec4 z=vec4(p,1.); gl_FragDepth=clamp(dot(vRz,z)/dot(vRw,z)*.5+.5,0.,1.); }
      a=1.;` });
  const body = new THREE.Mesh(g, m); body.frustumCulled = false; g.userData.dyn = true; body.userData.lod = false; root.add(body); // 外形就是整桃，咬痕全在片元里
  const pm = pitMat(), pit = mesh(pitGeo(), pm, { receive: false, cast: false }), PS = 0.52; pit.rotation.set(Math.PI, 0, 0); pit.scale.setScalar(PS); pit.userData.lod = false; root.add(pit); // 减了面沟纹就糊成斑
  // 汁：缺口下缘挂着几滴，慢慢坠长，掉下去一滴又聚起一滴
  const dg = new THREE.SphereGeometry(1, 14, 12), A = dg.attributes.position; for (let i = 0; i < A.count; i++) { const y = A.getY(i); if (y > 0) { const k = 1 - 0.75 * y * y; A.setXYZ(i, A.getX(i) * k, y * 1.7, A.getZ(i) * k); } } dg.computeVertexNormals();
  const dm = fx({ add: false, transparent: false, depthWrite: true, fog: 0, uniforms: { uT: { value: col } }, decl: 'uniform vec3 uT;' + SKIN, fs: 'vec3 N=normalize(vNW); float nv=clamp(dot(N,vView),0.,1.); vec3 c=mix(mix(uT,vec3(1.,.86,.5),.4),vec3(1.,.42,.09),taoSat(uT)); col=c*(.35+.9*pow(1.-nv,1.5))+vec3(1.,.97,.9)*pow(clamp(dot(reflect(-normalize(vec3(-.45,.75,.48)),N),vView),0.,1.),30.)*2.2+c*smoothstep(0.,-1.,N.y)*.7; a=1.;' }), drops = [0, 1, 2, 3, 4].map(() => { const o = new THREE.Mesh(dg, dm); o.frustumCulled = false; root.add(o); return o; });
  const hm = fx({ fog: 0, uniforms: { uT: { value: col } }, vs: 'vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), u1=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); mat3 im=transpose(mat3(modelMatrix)); float s2=dot(modelMatrix[0].xyz,modelMatrix[0].xyz); p=im*((rt*position.x+u1*position.y)*sqrt(s2))/s2*5.;', decl: 'uniform vec3 uT;' + SKIN, fs: 'float d=length(vUv-.5)*2.; if(d>1.) discard; float e=1.-d; e*=e; vec3 T=mix(uT,vec3(1.,.34,.10),.7*taoSat(uT)); col=T*(exp(-d*7.)*e*.30+exp(-d*2.6)*e*.045)*mix(.25,1.,smoothstep(.12,.24,d)); a=1.;' }), halo = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), hm); halo.frustumCulled = false; halo.renderOrder = 6; root.add(halo);
  // 桃皮到桃心的距离（按方向查），给汁滴找缺口的下缘
  const R0 = (d) => { let b = 1, k = -2; for (let i = 0; i < P.length; i += 21) { const l = Math.hypot(P[i], P[i + 1], P[i + 2]), c = (P[i] * d.x + P[i + 1] * d.y + P[i + 2] * d.z) / l; if (c > k) { k = c; b = l; } } return b; };
  const lipC = V(), q = V(), dn = V(), e1 = V(), e2 = V(), QI = new THREE.Quaternion(), memo = {};
  const edge = (i, a) => { const o = BITES[i], b = uB[i]; if (b.w < 0.05) return null; e1.crossVectors(o.d, dn).normalize(); e2.crossVectors(e1, o.d).normalize(); if (e2.dot(dn) < 0) e2.negate(); const key = i + ',' + a + ',' + [e2.x, e2.y, e2.z, b.w].map((x) => x.toFixed(2)); if (memo[key]) return memo[key]; let best = null; for (let k = 4; k < 60; k++) { const th = k * 0.022; q.copy(o.d).multiplyScalar(Math.cos(th)).addScaledVector(e2, Math.sin(th) * Math.cos(a)).addScaledVector(e1, Math.sin(th) * Math.sin(a)); const h = q.dot(b), D = h * h - (b.x * b.x + b.y * b.y + b.z * b.z) + b.w * b.w, r = R0(q); if (D <= 0 || h - Math.sqrt(D) > r) { best = q.clone().multiplyScalar(r * 0.99); break; } } return (memo[key] = best || q.clone()); };
  return { root, pit: (out = V()) => out.copy(root.position), lip: (out = V()) => out.copy(lipC),
    set({ p, s = 0.06, rot = [0, 0, 0], tint = 'home', bite = 0, k = 1, halo: hk = 0.8, juice = 1 }, c) {
      root.visible = s > 1e-3; root.position.set(...(p.isVector3 ? p.toArray() : p)); root.rotation.set(...rot); root.scale.setScalar(Math.max(s, 1e-4)); Array.isArray(tint) ? col.setRGB(...tint) : col.set(TINT[tint] ?? tint); const t = c?.t || 0;
      BITES.forEach((o, i) => { const u = smooth((bite - o.w[0]) / (o.w[1] - o.w[0])), dist = o.t + o.r; if (u <= 0) return uB[i].set(0, 9, 0, 0); uB[i].set(o.d.x * dist, o.d.y * dist, o.d.z * dist, 0).add(new THREE.Vector4(o.d.x, o.d.y, o.d.z, 0).multiplyScalar(0.7 * (1 - u))); uB[i].w = o.r; });
      const sh = smooth((bite - 3.4) / 0.58); m.uniforms.uShrink.value = sh; m.uniforms.uPit.value = smooth((bite - 1) / 0.35); m.uniforms.uK.value = k; m.uniforms.uJ.value = juice; m.uniforms.uBt.value = bite; body.visible = bite < 3.98; pit.visible = bite > 1; pm.userData.u.uEm.value = 0.22 * k * (1 - 0.4 * sh); pm.userData.u.uWet.value = juice; pm.userData.u.uSz.value = PS * s;
      hm.uniforms.uK.value = hk * k * lerp(1, 0.12, smooth((bite - 1) / 3)); halo.visible = hk > 0.01; lipC.copy(BITES[0].d).multiplyScalar(0.8).applyQuaternion(root.quaternion).multiplyScalar(s).add(root.position);
      dn.set(0, -1, 0).applyQuaternion(QI.copy(root.quaternion).invert()); m.uniforms.uDn.value.copy(dn); m.uniforms.uLip.value.copy(BITES[0].d).multiplyScalar(0.8); const act = bite >= 2 ? [2, 3, 3, 3, 2] : bite > 1.3 ? [0, 0, 3, 3, 3] : [0, 0, 1, 0, 0]; drops.forEach((o, i) => { const e = juice > 0.01 && bite > 0.5 && bite < 3 ? edge(act[i], [-0.42, 0.30, 0.1, -0.12, 0.62][i]) : null; o.visible = !!e; if (!e) return; const u = (t * [0.42, 0.33, 0.5, 0.27, 0.38][i] + [0.35, 0.8, 0.1, 0.55, 0.2][i]) % 1, g1 = smooth(u / 0.7), f = Math.max(0, u - 0.8) / 0.2, z = 0.066 * [1, 0.75, 0.6, 0.85, 0.5][i] * juice * (0.35 + 0.65 * g1) * (1 - 0.4 * f); o.scale.set(z, z * (1 + 0.5 * g1), z); o.quaternion.copy(QI); o.position.copy(e).addScaledVector(dn, z * (0.6 + 0.6 * g1) + f * f * 1.4); if (f > 0.9) o.visible = false; });
    } };
});

defineFx('taohezi', () => {
  const pm = pitMat(), root = mesh(pitGeo(), pm, { receive: true }); root.frustumCulled = false; root.userData.lod = false;
  return { root, set({ p, s = 0.02, rot = [0, 0, 1.45], glow = 0.25, wet = 0 }) { root.visible = s > 1e-4; root.position.set(...(p.isVector3 ? p.toArray() : p)); root.rotation.set(...rot); root.scale.setScalar(Math.max(s, 1e-5)); pm.userData.u.uEm.value = 0.55 * clamp(glow, 0, 4); pm.userData.u.uWet.value = wet; pm.userData.u.uSz.value = s; } };
});
