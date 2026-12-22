// 咬得动的桃，和全片那唯一的一颗核。
//   c.fx('yaotao', { p 桃心世界点, s 半径(米), rot:[x,y,z], tint, bite 0..4, k 亮度, halo 光晕, juice 0..1 挂汁 })
//     bite 连续：0 整颗 · 1 缺一口 · 2 剩一半，核露出来 · 3 只剩贴着核的一条 · 4 只剩核。中间值就是牙正咬进去；一口用 .08–.15 秒推过去最脆。
//     缺口默认朝桃的本地 +z（桃沟那面）；把 +z 转向他的嘴。返回 .pit(out) 核心、.lip(out) 第一口的缺口中心，给火星与汁水定位。
//   c.fx('taohezi', { p, s 半长(米), rot, glow 0..1 沟底的余光, wet 0..1 刚吐出来的水光 })  与镜 8-3 冒芽的那颗同形同料。尖头朝本地 +y，合缝在本地 z=0 一圈
// 桃是真的被挖掉一块：每个顶点沿半径往里退到牙印的球面上，所以缺口有厚度、有弧、转着看都成立，不是在皮上贴一块颜色。
import * as THREE from 'three';
import { defineFx } from '../../engine/registry.js';
import { fx, mesh } from '../../engine/mat.js';
import { V, clamp, lerp, smooth } from '../../lib/util.js';
import { SKIN, TINT, taoGeo } from './lamp.js';
import { pitWhole, pitMat } from './peachsprout.js';

/** 一口一口的次序。d 牙从哪边咬（单位方向，本地） r 牙弓半径 t 咬完还剩多厚（到桃心） w 在 bite 的哪一段咬下去 */
const BITES = [
  { d: [0.06, 0.18, 1.0], r: 0.56, t: 0.60, w: [0, 0.7] }, { d: [0.42, 0.34, 0.86], r: 0.40, t: 0.66, w: [0.45, 1] },
  { d: [-0.50, 0.02, 0.86], r: 0.60, t: 0.27, w: [1, 1.35] }, { d: [0.22, -0.52, 0.82], r: 0.64, t: 0.27, w: [1.25, 1.6] }, { d: [0.30, 0.42, 0.80], r: 0.70, t: 0.22, w: [1.5, 1.85] }, { d: [-0.42, 0.66, 0.60], r: 0.62, t: 0.34, w: [1.7, 2] },
  { d: [0.98, -0.12, 0.18], r: 0.74, t: 0.34, w: [2, 2.4] }, { d: [-0.98, -0.18, 0.12], r: 0.74, t: 0.34, w: [2.3, 2.7] }, { d: [0.10, -0.98, 0.12], r: 0.60, t: 0.56, w: [2.5, 2.9] },
].map((o) => ({ ...o, d: V(...o.d).normalize() }));
const NB = BITES.length;

defineFx('yaotao', () => {
  const root = new THREE.Group(), uB = BITES.map(() => new THREE.Vector4(0, 9, 0, 0)), col = new THREE.Color();
  const { P, N, B, T, I } = taoGeo(128, 100), g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', P, 3], ['normal', N, 3], ['uv', T, 2], ['bake', B, 4]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); g.setIndex(I);
  // 牙印：牙弓是个球，沿边分成一颗颗牙，每颗往外拱一点。r 随绕轴的角度起伏
  const TOOTH = /* glsl */`float toothR(vec3 e, vec4 b){ vec3 ax=normalize(b.xyz), s=normalize(cross(ax,vec3(.13,1.,.21))), u=cross(s,ax); float an=atan(dot(e,s),dot(e,u)); float t=abs(sin(an*4.5)); return b.w*(1.+.05*(sqrt(t)-.6)*smoothstep(.75,.55,b.w)); }`;
  const m = fx({ add: false, transparent: false, depthWrite: true, bake: true, fog: 0, side: THREE.DoubleSide, uniforms: { uB: { value: uB }, uT: { value: col }, uShrink: { value: 0 }, uStrip: { value: 0 }, uPit: { value: 0 }, uJ: { value: 1 }, uBt: { value: 0 } },
    vdecl: `uniform vec4 uB[${NB}]; uniform float uShrink,uStrip,uPit; varying float vR0; varying vec3 vQ; varying vec3 vQw; ${TOOTH}`, decl: `uniform vec4 uB[${NB}]; uniform vec3 uT; uniform float uJ,uBt; varying float vR0; varying vec3 vQ; varying vec3 vQw; ${SKIN}${TOOTH}`,
    vs: /* glsl */`float R0=length(p); vec3 d=p/max(R0,1e-4); float r=R0; for(int i=0;i<${NB};i++){ vec4 b=uB[i]; if(b.w<.01) continue; for(int k=0;k<2;k++){ float w=k==0?b.w:toothR(d*r-b.xyz,b); float h=dot(d,b.xyz), D=h*h-dot(b.xyz,b.xyz)+w*w; if(D>0.&&h>0.){ float t=h-sqrt(D); if(t<r||k==1&&t<R0){ r=k==1?min(R0,max(t,0.)):t; } } } }
      // 核露出来：牙印挨着核的地方，果肉干净地退到核的背后，露出一枚完整的核，而不是几个破洞
      float hug=1./sqrt(d.x*d.x/.150+d.y*d.y/.330+d.z*d.z/.085); if(uPit>0.) r=mix(r,min(r,hug*.80),uPit*step(r,R0*.97)*max(smoothstep(1.35,1.2,r/hug)*step(0.,d.z),smoothstep(.30,.46,d.z+.10*(vnoise(d*4.)-.5))));
      // 第三段：只留背后从柄到尖的一条，其余啃到核边上
      if(uStrip>0.){ float az=abs(atan(d.x,-d.z)); float bump=.03*vnoise(d*7.)+.02*abs(sin(atan(d.x,d.z)*7.+d.y*9.)); float keep=smoothstep(.95,.62,az+.18*sin(d.y*5.)+.10*vnoise(d*5.)); float shred=smoothstep(1.9,1.3,az)*smoothstep(.62,.74,vnoise(vec3(d.x*4.,d.y*1.5,d.z*4.)+2.)); r=min(r,mix(R0,mix(hug*mix(.80,1.06,shred),min(R0,.80+bump),keep),uStrip)); }
      r=min(r,mix(R0,.24,uShrink)); p=d*r; vR0=R0; vQ=p; vQw=mat3(modelMatrix)*p/max(length(modelMatrix[0].xyz),1e-6);`,
    fs: /* glsl */`vec3 q=vQ, V=vView, N=normalize(vNW); float r=length(q), px=length(fwidth(q)); vec3 T=uT; float home=taoSat(T); float dep=vR0-r; mat3 M=mat3(1.);
      // 这一点落在哪个牙印里
      float best=9.; vec4 bb=vec4(0.); for(int i=0;i<${NB};i++){ vec4 b=uB[i]; if(b.w<.01) continue; vec3 e=q-b.xyz; float w=abs(length(e)-toothR(e,b)); if(w<best){ best=w; bb=b; } }
      float pulp=smoothstep(.004,.014+px,dep); if(dot(N,V)<0.) N=-N; vec3 skin=taoSkin(q*(vR0/max(r,1e-3)),vQw,N,V,T,vBake.w,vBake.z,.2,px);
      vec3 fl=vec3(0.); if(pulp>0.){ vec3 e=bb.xyz-q, n0=normalize(e), dx=dFdx(vWPos), dy=dFdy(vWPos), Ng=normalize(cross(dx,dy)); if(dot(Ng,V)<0.) Ng=-Ng;
        // 本地法线转到世界：q 与 vQw 是同一点的两种摆法，用几何法线兜底，两者折中，牙棱才圆
        N=normalize(mix(Ng,N,.25)); float nv=clamp(dot(N,V),0.,1.);
        vec3 ax=normalize(bb.xyz), s=normalize(cross(ax,vec3(.13,1.,.21))), u=cross(s,ax); vec3 ee=q-bb.xyz; float an=atan(dot(ee,s),dot(ee,u)); float rid=pow(1.-abs(sin(an*4.5)),4.); // 牙与牙之间那道棱
        float fib=vnoise(vec3(q.x*30.,q.y*8.,q.z*30.))*.55+vnoise(q*13.)*.45, vein=pow(1.-abs(vnoise(q*vec3(16.,5.,16.)+3.)*2.-1.),7.)*(1.-smoothstep(.01,.04,px));
        vec3 pale=mix(mix(T,vec3(1.,.88,.60),.65),vec3(1.,.56,.17),home), warm=mix(T*vec3(1.,.80,.52),vec3(1.,.30,.045),home), red=mix(vec3(.80,.16,.13),vec3(.62,.045,.012),home);
        float nearPit=smoothstep(.62,.40,r); vec3 c=mix(warm,pale,smoothstep(.0,.22,dep))*(.80+.34*fib); c=mix(c,red,nearPit*.62*(.55+.6*vein)); c+=pale*vein*.10; c*=.86+.34*rid; 
        float lit=.40+.42*smoothstep(1.,.45,r)+.25*nv; c*=lit; vec3 L=normalize(vec3(-.45,.75,.48)); c*=.80+.35*clamp(dot(N,L),0.,1.);
        float wet=pow(clamp(dot(reflect(-L,normalize(N+(vec3(vnoise(q*22.),vnoise(q*22.+7.),vnoise(q*22.+13.))-.5)*.5)),V),0.,1.),26.); c+=vec3(1.,.95,.85)*wet*.65*uJ; // 汁水的亮
        fl=c; }
      col=mix(skin*mix(1.75,1.45,home),fl*1.55,pulp);
      float rim=smoothstep(.0,.006,dep)*smoothstep(.05,.014,dep); col=mix(col,mix(T,vec3(1.,.95,.82),.4)*mix(vec3(1.),vec3(1.,.52,.18),home)*1.25,rim*.55*step(.01,uBt)); a=1.;` });
  const body = new THREE.Mesh(g, m); body.frustumCulled = false; g.userData.dyn = true; body.userData.lod = false; root.add(body); // 减面会把牙印削掉
  const pm = pitMat(), pit = mesh(pitWhole(96, 74), pm, { receive: false, cast: false }), PS = 0.52; pit.rotation.set(Math.PI, 0, 0); pit.scale.setScalar(PS); root.add(pit);
  // 汁：缺口下缘挂着三滴，慢慢坠长，掉下去一滴又聚起一滴
  const dg = new THREE.SphereGeometry(1, 14, 12), A = dg.attributes.position; for (let i = 0; i < A.count; i++) { const y = A.getY(i); if (y > 0) { const k = 1 - 0.75 * y * y; A.setXYZ(i, A.getX(i) * k, y * 1.7, A.getZ(i) * k); } } dg.computeVertexNormals();
  const dm = fx({ add: false, transparent: false, depthWrite: true, fog: 0, uniforms: { uT: { value: col } }, decl: 'uniform vec3 uT;' + SKIN, fs: 'vec3 N=normalize(vNW); float nv=clamp(dot(N,vView),0.,1.); vec3 c=mix(mix(uT,vec3(1.,.86,.5),.4),vec3(1.,.42,.09),taoSat(uT)); col=c*(.35+.9*pow(1.-nv,1.5))+vec3(1.,.97,.9)*pow(clamp(dot(reflect(-normalize(vec3(-.45,.75,.48)),N),vView),0.,1.),30.)*2.2+c*smoothstep(0.,-1.,N.y)*.7; a=1.;' }), drops = [0, 1, 2].map(() => { const o = new THREE.Mesh(dg, dm); o.frustumCulled = false; root.add(o); return o; });
  const hm = fx({ fog: 0, uniforms: { uT: { value: col } }, vs: 'vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), u1=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); mat3 im=transpose(mat3(modelMatrix)); float s2=dot(modelMatrix[0].xyz,modelMatrix[0].xyz); p=im*((rt*position.x+u1*position.y)*sqrt(s2))/s2*5.;', decl: 'uniform vec3 uT;' + SKIN, fs: 'float d=length(vUv-.5)*2.; if(d>1.) discard; float e=1.-d; e*=e; vec3 T=mix(uT,vec3(1.,.34,.10),.7*taoSat(uT)); col=T*(exp(-d*7.)*e*.30+exp(-d*2.6)*e*.045)*mix(.25,1.,smoothstep(.12,.24,d)); a=1.;' }), halo = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), hm); halo.frustumCulled = false; halo.renderOrder = 6; root.add(halo);
  // 桃皮到桃心的距离（按方向查），给汁滴找缺口的下缘
  const R0 = (d) => { let b = 1, k = -2; for (let i = 0; i < P.length; i += 21) { const l = Math.hypot(P[i], P[i + 1], P[i + 2]), c = (P[i] * d.x + P[i + 1] * d.y + P[i + 2] * d.z) / l; if (c > k) { k = c; b = l; } } return b; };
  const lipC = V(), q = V(), dn = V(), e1 = V(), e2 = V(), QI = new THREE.Quaternion(), memo = {};
  const edge = (i, a) => { const o = BITES[i], b = uB[i]; if (b.w < 0.05) return null; e1.crossVectors(o.d, dn).normalize(); e2.crossVectors(e1, o.d).normalize(); if (e2.dot(dn) < 0) e2.negate(); const key = i + ',' + a + ',' + [e2.x, e2.y, e2.z, b.w].map((x) => x.toFixed(2)); if (memo[key]) return memo[key]; let best = null; for (let k = 4; k < 60; k++) { const th = k * 0.022; q.copy(o.d).multiplyScalar(Math.cos(th)).addScaledVector(e2, Math.sin(th) * Math.cos(a)).addScaledVector(e1, Math.sin(th) * Math.sin(a)); const h = q.dot(b), D = h * h - (b.x * b.x + b.y * b.y + b.z * b.z) + b.w * b.w, r = R0(q); if (D <= 0 || h - Math.sqrt(D) > r) { best = q.clone().multiplyScalar(r * 0.99); break; } } return (memo[key] = best || q.clone()); };
  return { root, pit: (out = V()) => out.copy(root.position), lip: (out = V()) => out.copy(lipC),
    set({ p, s = 0.06, rot = [0, 0, 0], tint = 'home', bite = 0, k = 1, halo: hk = 0.8, juice = 1 }, c) {
      root.visible = s > 1e-3; root.position.set(...(p.isVector3 ? p.toArray() : p)); root.rotation.set(...rot); root.scale.setScalar(Math.max(s, 1e-4)); Array.isArray(tint) ? col.setRGB(...tint) : col.set(TINT[tint] ?? tint); const t = c?.t || 0;
      BITES.forEach((o, i) => { const u = smooth((bite - o.w[0]) / (o.w[1] - o.w[0])), dist = o.t + o.r; if (u <= 0) return uB[i].set(0, 9, 0, 0); uB[i].set(o.d.x * dist, o.d.y * dist, o.d.z * dist, 0).add(new THREE.Vector4(o.d.x, o.d.y, o.d.z, 0).multiplyScalar(0.7 * (1 - u))); uB[i].w = o.r; });
      const sh = smooth((bite - 3) / 1); m.uniforms.uShrink.value = sh; m.uniforms.uStrip.value = smooth((bite - 2) / 1); m.uniforms.uPit.value = smooth((bite - 1.3) / 0.6); m.uniforms.uK.value = k; m.uniforms.uJ.value = juice; m.uniforms.uBt.value = bite; body.visible = bite < 3.98; pit.visible = bite > 1; pm.userData.u.uEm.value = 0.22 * k * (1 - 0.4 * sh); pm.userData.u.uWet.value = juice; pm.userData.u.uSz.value = PS * s;
      hm.uniforms.uK.value = hk * k * lerp(1, 0.12, smooth((bite - 1) / 3)); halo.visible = hk > 0.01; lipC.copy(BITES[0].d).multiplyScalar(0.8).applyQuaternion(root.quaternion).multiplyScalar(s).add(root.position);
      dn.set(0, -1, 0).applyQuaternion(QI.copy(root.quaternion).invert()); const act = bite >= 2 ? [2, 3, 3] : [0, 0, 1]; drops.forEach((o, i) => { const e = juice > 0.01 && bite > 0.5 && bite < 3 ? edge(act[i], [-0.42, 0.30, 0.1][i]) : null; o.visible = !!e; if (!e) return; const u = (t * [0.42, 0.33, 0.5][i] + [0.35, 0.8, 0.1][i]) % 1, g1 = smooth(u / 0.7), f = Math.max(0, u - 0.8) / 0.2, z = 0.052 * [1, 0.75, 0.6][i] * juice * (0.35 + 0.65 * g1) * (1 - 0.4 * f); o.scale.set(z, z * (1 + 0.5 * g1), z); o.quaternion.copy(QI); o.position.copy(e).addScaledVector(dn, z * (0.6 + 0.6 * g1) + f * f * 1.4); if (f > 0.9) o.visible = false; });
    } };
});

defineFx('taohezi', () => {
  const pm = pitMat(), root = mesh(pitWhole(192, 150), pm, { receive: true }); root.frustumCulled = false;
  return { root, set({ p, s = 0.02, rot = [0, 0, 1.45], glow = 0.25, wet = 0 }) { root.visible = s > 1e-4; root.position.set(...(p.isVector3 ? p.toArray() : p)); root.rotation.set(...rot); root.scale.setScalar(Math.max(s, 1e-5)); pm.userData.u.uEm.value = 0.55 * clamp(glow, 0, 4); pm.userData.u.uWet.value = wet; pm.userData.u.uSz.value = s; } };
});
