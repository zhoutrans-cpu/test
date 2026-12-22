// 水下大殿的零件：定海神针（金柱）、珊瑚柱、玉石地、贝壳灯、水母、鱼群、宝座、盘绕的龙身、水面天光。
import * as THREE from 'three';
import { mat, fx, mesh } from '../../engine/mat.js';
import { V, rng, lerp, smooth, clamp, hash, TAU, noise3 } from '../../lib/util.js';
import { merge, M4, setBake, bakeAO, instanced, geoOf, CAUSTIC } from './nature/core.js';
import { limb } from './nature/plants.js';
import { ZHU_GLSL, zhuTex, hoopGeo, FOOT } from './dinghai.js';
import { coralGeo, coralMat, brainGeo } from './nature/sea.js';

const C = (x) => ({ value: new THREE.Color(x) }), F = (x) => ({ value: x });

// —————————————————————————————————————————— 金柱
/**
 * 定海神针。暗金浮雕（kit/dinghai.js）：柱脚一圈海水江崖，往上每隔一段一道箍环、两带云雷纹夹着卷云捧珠。纹样以柱半径为单位，从地面量起：柱子缩一圈，满身的纹跟着缩一圈。
 * 单位半径、高 1 的柱面拉到真实尺寸；箍环另有一份立体的（剪影上看得见），整体等比缩放。
 */
export function pillar(stage) {
  const g = new THREE.CylinderGeometry(1, 1, 1, 160, 1, true); g.translate(0, 0.5, 0); g.setAttribute('bake', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 4).map((_, i) => (i % 4 ? 0 : 1)), 4));
  const u = { uZhu: { value: zhuTex(stage.r, 0) }, uZhuF: { value: zhuTex(stage.r, 1) }, uSz: { value: new THREE.Vector2(30, 90) }, uGl: F(1), uHot: F(0), uFr: F(0.055), uFt: { value: new THREE.Vector4(0, 1.2, 0, 0) } };
  const m = mat({ color: 0xffffff, metalness: 1, roughness: 0.4, envMapIntensity: 0.7, rim: 0.3, bake: true, uniforms: u, decl: CAUSTIC + ZHU_GLSL + 'uniform sampler2D uZhu,uZhuF; uniform vec2 uSz; uniform float uGl,uHot,uFr; uniform vec4 uFt;',
    surf: `float R=uSz.x, v=wp.y/R, hoop=step(1.5,bk.z); vec3 o=vec3(p.x,0.,p.z); float fv=v/${FOOT.toFixed(4)};
      vec4 za=zhu(uZhu,o,v-${FOOT.toFixed(4)}), zb=zhuAt(uZhuF,o,fv,vec2(1.,0.)); vec4 z=mix(za,zb,1.-step(1.,fv)); if(hoop>.5) z=vec4(0.,0.,1.,.12+.5*smoothstep(.0,.03,length(p.xz)-1.));
      vec3 mc; float mr; zhuCol(z,.12,mc,mr); float g1=vnoise(vec3(normalize(o.xz+1e-6)*9.,v*9.)), g2=vnoise(vec3(normalize(o.xz+1e-6)*70.,v*70.)); s.col=mc*(.72+.5*g1)*(.86+.28*g2)*mix(.72,1.,smoothstep(1.5,9.,R)); /* 细到贴着人的时候压暗一点，别抢他一身金毛 */ s.metal=1.; s.rough=mr+.12*(g1-.5); s.ao=mix(.45,1.,smoothstep(-.35,.1,z.w)); if(hoop<.5) s.g=zhuG(z,o,R,uSz.y,zhuKs(wp,p));
      /* 站在柱脚的人跟前有一团光：用浮雕自己的起伏接它，凸的迎光、凹的背光 */
      vec2 dn=normalize(o.xz+1e-6); vec3 T=vec3(dn.y,0.,-dn.x), nb=normalize(vec3(dn.x,0.,dn.y)-T*z.x-vec3(0.,z.y,0.)); if(hoop>.5) nb=n; float hi=smoothstep(.22,.95,z.z);
      vec3 fq=wp-uFt.xyz; float fd=dot(fq,fq); vec3 fl=normalize(uFt.xyz+vec3(.5,1.2,2.2)/sqrt(max(uFr,1e-3))*.45-wp); float fb=clamp(dot(nb,fl),0.,1.); vec3 hv=normalize(fl+normalize(cameraPosition-wp)); float sp=pow(clamp(dot(nb,hv),0.,1.),24.);
      s.emit+=vec3(1.,.80,.44)*uFt.w*(exp(-fd*uFr)*.95+exp(-fd*uFr*.16)*.34)*s.ao*(mc*1.6*fb+vec3(.55,.42,.2)*sp*(.25+hi));
      /* 暗金的光顺着凸纹往上淌：看得出是金属在发热，不是贴花在亮 */
      float wv=smoothstep(.46,.74,vnoise(vec3(dn*2.2,v*2.4-uTime*.30))); vec3 gc=vec3(1.,.72,.28); float hz=exp(-pow(max(v-.3,0.)/.5,2.)); vec3 cv=normalize(vec3(cameraPosition.x-wp.x,(cameraPosition.y-wp.y)*.35,cameraPosition.z-wp.z)+1e-4); float lam=clamp(dot(nb,cv),0.,1.); lam=.12+.88*lam*lam;
      s.emit+=gc*uGl*lam*s.ao*hi*(.030+.30*wv*wv)*(.20+.80*hz); s.emit+=gc*uHot*(.35+.9*hi); s.emit+=uKeyCol*(s.col+.01)*caustic(vec3(wp.x+wp.z*.5,0.,wp.y),uTime)*.35*smoothstep(-.4,.6,dot(nb,uKeyDir)); s.rim=.3;` });
  const root = new THREE.Group(), body = mesh(g, m, { cast: false, receive: true, cull: false }), hoops = mesh(hoopGeo(14, { seg: 96 }), m, { cast: false, receive: true, cull: false }); root.add(body, hoops);
  return { root, u, set({ r, h = 90, y = -4, x = 0, z = 0, glow = 1, hot = 0, foot = 0, footR = 4.2, zf = 0 }) { u.uFr.value = 1 / (footR * footR); u.uFt.value.set(0, 1.1, zf, foot); body.position.set(x, y, z); body.scale.set(r, h, r); hoops.position.set(x, r * FOOT, z); hoops.scale.setScalar(r); hoops.visible = y <= 0; u.uSz.value.set(r, h); u.uGl.value = glow; u.uHot.value = hot; } };
}

// —————————————————————————————————————————— 珊瑚柱
/** 五股拧成一束往上长，过半高开成伞骨一样的枝，像水下的拱券。高 H */
export function coralColumn({ H = 44, R = 1.5, seed = 1, arms = 11 } = {}) {
  const r = rng(seed * 17 + 3), L = [];
  for (let s = 0; s < 5; s++) { const a0 = (s / 5) * TAU + r() * 0.4, tw = 1.1 + r() * 0.5, pts = []; for (let i = 0; i <= 12; i++) { const v = i / 12, a = a0 + v * tw * 2.6 + Math.sin(v * 9 + s) * 0.12, d = R * (0.62 + 0.9 * Math.pow(1 - v, 5) + 0.10 * Math.sin(v * 13 + s * 2)) * (1 + 0.5 * smooth((v - 0.8) / 0.2)); pts.push(V(Math.cos(a) * d, v * H * 0.66 - 0.4, Math.sin(a) * d)); } const g = limb(pts, (u) => R * (0.60 + 0.55 * Math.pow(1 - u, 6)) * (1 - 0.25 * u) * (1 + 0.09 * Math.sin(u * 46 + s * 1.7)), { rad: 10, per: 3, gnarl: 0.16, seed: seed + s }); L.push(g); }
  for (let i = 0; i < arms; i++) { const a = (i / arms) * TAU + r() * 0.35, y0 = H * (0.42 + 0.2 * r()), rr = H * (0.16 + 0.12 * r()), up = H * (0.34 + 0.1 * r()), pts = []; for (let j = 0; j <= 6; j++) { const v = j / 6, d = R * 0.5 + rr * Math.pow(v, 1.7), b = a + Math.sin(v * 4 + i) * 0.13; pts.push(V(Math.cos(b) * d, y0 + up * (1 - Math.pow(1 - v, 1.5)), Math.sin(b) * d)); } L.push(limb(pts, (u) => R * 0.46 * (1 - 0.6 * u), { rad: 8, per: 2, gnarl: 0.14, seed: seed + 20 + i }));
    for (let k = 0; k < 4; k++) { const o = pts[2 + k], b = a + (r() - 0.5) * 2, l = H * (0.06 + 0.07 * r()); const q = [o.clone(), o.clone().add(V(Math.cos(b) * l * 0.4, l * 0.35, Math.sin(b) * l * 0.4)), o.clone().add(V(Math.cos(b) * l * 0.55, l, Math.sin(b) * l * 0.55))]; L.push(limb(q, (u) => R * 0.24 * (1 - 0.45 * u), { rad: 6, per: 2, gnarl: 0.1, seed: k })); } }
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + r(), l = R * (1.6 + 1.6 * r()), pts = [V(Math.cos(a) * R * 0.7, R * 1.4, Math.sin(a) * R * 0.7), V(Math.cos(a) * R * 1.3, R * 0.5, Math.sin(a) * R * 1.3), V(Math.cos(a + 0.2) * (R * 0.8 + l), -0.35, Math.sin(a + 0.2) * (R * 0.8 + l))]; L.push(limb(pts, (u) => R * 0.42 * (1 - 0.55 * u), { rad: 7, per: 3, gnarl: 0.2, seed: seed + 60 + i })); }
  const g = merge(L); setBake(g, 3, (x, y) => clamp(0.05 + 0.18 * (y / H) + 0.6 * smooth((Math.hypot(x, 0) - 0) / 40) + 0.55 * smooth((y / H - 0.62) / 0.35))); return bakeAO(g, { res: 56, k: 0.75 });
}

/** 珊瑚柱的皮：竖向的筋、一粒粒虫孔、梢头透白。c1 根部色 c2 梢色 */
export const columnMat = (c1, c2, sss) => mat({ color: 0xffffff, roughness: 0.55, bake: true, iid: true, sss, uniforms: { uC1: C(c1), uC2: C(c2) }, decl: CAUSTIC + 'uniform vec3 uC1,uC2;', surf: `float n1=vnoise(p*vec3(.55,.22,.55)+id*20.); vec3 wc=worley(p*vec3(3.4,2.8,3.4)+id*7.); vec3 w2=worley(p*8.7); float l1=lod(3.4),l2=lod(8.7); float rb=1.-abs(vnoise(vec3(p.x*1.6,p.y*.16+n1,p.z*1.6))*2.-1.); float pit=(1.-smoothstep(.08,.26,wc.x))*step(.35,wc.z); float bump=(1.-wc.x);
      s.col=mix(uC1,uC2,clamp(bk.w*.9+(n1-.45)*.7+rb*.22,0.,1.)); s.col*=mix(.75,.42+1.05*bump,l1)*mix(1.,.7+.55*(1.-w2.x),l2); s.col=mix(s.col,uC2*1.15,(1.-smoothstep(.05,.13,abs(wc.x-.27)))*.30*l1*step(.35,wc.z)); s.col*=1.-pit*.65*l1; s.h=(bump*.055*l1+rb*.12+(1.-w2.x)*.012*l2-pit*.045*l1); s.rough=.42+.3*w2.x; s.sss*=.25+bk.w; s.emit+=uKeyCol*s.col*caustic(vec3(wp.x+wp.y*.3,0.,wp.z+wp.y*.45),uTime)*.38*(.3+.7*clamp(dot(n,uKeyDir),0.,1.)); s.rim=.8;` });

// —————————————————————————————————————————— 地面
export function floorMat() {
  return mat({ color: 0x0c3038, roughness: 0.42, metalness: 0, rim: 0, envMapIntensity: 0.7, decl: CAUSTIC + `uniform vec3 uGc; uniform vec4 uPl; uniform float uCau;
    /* 水底的光网：细而亮，慢慢晃 */
    float wang(vec2 q,float t){ vec2 p=mod(q,6.2831853)-250.; vec2 i=p; float c=0.; for(int n=0;n<4;n++){ float k=t*(1.-3.5/float(n+1)); i=p+vec2(cos(k-i.x)+sin(k+i.y),sin(k-i.y)+cos(k+i.x)); vec2 g=vec2(sin(i.x+k),cos(i.y+k)); g+=vec2(g.x<0.?-1e-3:1e-3,g.y<0.?-1e-3:1e-3); c+=1./max(length(p*.005/g),1e-3); } c*=.25; c=1.17-pow(max(c,1e-4),1.4); return min(pow(abs(c),7.),1.6); }`,
    uniforms: { uGc: C(0xc9a24a), uPl: { value: new THREE.Vector4(0, 0, 0, 0) }, uCau: F(1) },
    surf: `vec2 q=wp.xz; float r=length(q); float l=lodw(.9); float n1=fbm2(q*.21), n2=vnoise2(q*2.3), n3=vnoise2(q*vec2(.9,.55)+7.);
      /* 磨光的墨玉地：石脉隐隐 */ float ve=1.-abs(vnoise2(q*.33+n1*3.)*2.-1.); s.col*=.35+1.1*n1; s.col=mix(s.col,vec3(.03,.16,.16),pow(ve,7.)*.6*lodw(1.2)); s.rough=mix(.16,.34,n2); s.h=n2*.004*lodw(2.);
      float ring=aaline(abs(fract(r/6.8)-.5),.010)*step(r,24.); s.col=mix(s.col,uGc*.55,ring*l*.8); s.metal=ring*l*.8;
      /* 白沙从边角漫进来，被水流推成一道道细浪 */ float sd=smoothstep(.50,.66,fbm2(q*.075+3.)+.10*(n2-.5)+.16*smoothstep(14.,46.,r)-.05); float rp=sin(q.x*2.2+q.y*4.6+n1*15.)*.5+.5; s.col=mix(s.col,vec3(.12,.21,.20)*(.55+.6*rp*lodw(1.2)+.2*n3),sd); s.rough=mix(s.rough,.95,sd); s.h+=sd*(.06+.035*rp*lodw(1.2)); s.metal*=1.-sd;
      float cw=wang(q*.62+n3*.5,uTime*.55+4.), patchy=smoothstep(.30,.72,vnoise2(q*.085+vec2(uTime*.05,2.))); s.emit+=uKeyCol*vec3(.55,1.,.95)*(s.col*1.1+.006)*cw*uCau*(.25+1.5*patchy)*mix(1.,.35,smoothstep(20.,80.,distance(cameraPosition,wp)));
      /* 金柱倒在地上的影：反射线与柱面求交 */
      if(uPl.w>0.){ vec3 vv=normalize(wp-cameraPosition); vec3 nn=normalize(vec3((n2-.5)*.10+(vnoise2(q*vec2(5.,1.3)-uTime*.2)-.5)*.10,1.,(n3-.5)*.05)); vec3 rr=reflect(vv,nn); vec2 o=wp.xz-uPl.xy, d=rr.xz; float A=max(dot(d,d),1e-5),B=dot(o,d),D=B*B-A*(dot(o,o)-uPl.z*uPl.z); float hit=smoothstep(-.02,.06,D/(A*uPl.z*uPl.z+1e-4))*step(B,0.); float tt=(-B-sqrt(max(D,0.)))/A; float yy=wp.y+max(tt,0.)*max(rr.y,0.); float fr=.10+.90*pow(1.-clamp(-vv.y,0.,1.),4.); vec2 hp=wp.xz+rr.xz*max(tt,0.); float bnd=.35+1.1*smoothstep(.3,.75,vnoise(vec3(hp*.42,yy*.30-uTime*.05))); s.emit+=vec3(1.,.66,.22)*uPl.w*hit*fr*bnd*exp(-yy*.055)*.20*(1.-sd*.92); }
      s.emit+=mirror(wp,n,.5)*(1.-sd*.8)*.9; s.rim=0.;` });
}

// —————————————————————————————————————————— 贝壳
/** 扇贝半壳：铰链在原点，向 +y 张开，凹面朝 +z；宽约 2 */
export function shellGeo({ ribs = 13, nu = 14, nv = 40, cup = 0.42, span = 1.16 } = {}) {
  const P = [], T = [], B = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = (j / nv - 0.5) * 2, a = v * span * (0.55 + 0.45 * Math.min(1, u * 2.2)), rb = Math.cos(v * ribs * Math.PI), rr = u * (1.02 + 0.055 * rb * u * u) * (1 - 0.10 * v * v), d = -cup * Math.sin(Math.PI * Math.pow(u, 0.8)) * (1 - 0.55 * v * v) - cup * 0.25 * u + 0.05 * rb * u; P.push(Math.sin(a) * rr * 1.08, Math.cos(a) * rr, d + 0.12 * u ** 5); T.push(v * 0.5 + 0.5, u); B.push(0.45 + 0.55 * smooth(u * 1.4) * (0.75 + 0.25 * rb), 0.5 + 0.5 * rb * u, u, 0); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i; I.push(a, a + nu + 1, a + 1, a + 1, a + nu + 1, a + nu + 2); } return geoOf(P, I, { uv: T, bake: B });
}
export const shellMat = (inst = false) => mat({ color: 0xcfe0dc, roughness: 0.34, bake: true, iid: inst, side: THREE.DoubleSide, sss: 0x2a6a70, uniforms: { uLit: F(1), uLc: C(0xf2f4dc) }, decl: 'uniform float uLit; uniform vec3 uLc;', surf: `float u=bk.z; float g=sin(u*46.+vnoise(p*6.)*3.)*.5+.5; vec3 na=.5+.5*cos(6.283*(u*1.3+uv.x*.6+vec3(0.,.33,.62))); s.col*=(.55+.35*g)*mix(vec3(.55,.72,.74),vec3(1.),bk.y); s.col=mix(s.col,s.col*(.6+.9*na),gl_FrontFacing?.45:.12); s.col=mix(s.col,vec3(.10,.24,.26),(1.-u)*.6); s.rough=mix(.28,.55,g); s.h=g*.012; float L=uLit*(gl_FrontFacing?1.:.42)*exp(-pow((u-.38)*1.7,2.)); s.emit+=uLc*s.col*L*1.5; s.rim=.8;` });
const pearlMat = (inst) => fx({ add: false, transparent: false, depthWrite: true, iid: inst, uniforms: { uLit: F(1), uLc: C(0xfaf6dc) }, decl: 'uniform float uLit; uniform vec3 uLc;', fs: 'float nv=max(dot(normalize(vNW),vView),0.); vec3 na=.5+.5*cos(6.283*(nv*.9+vec3(0.,.33,.62))); col=uLc*(.35+2.6*pow(nv,1.4))*uLit+na*.10*(.3+uLit); a=1.;' });
/** 朝镜头的光晕面片（灯、珍珠的柔光）。items [[x,y,z,半径,相位]] */
export function halos(items, color = 0xbfeee6) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(12).fill(0.577), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = items.length;
  g.setAttribute('aH', new THREE.InstancedBufferAttribute(new Float32Array(items.flatMap((x) => x.slice(0, 4))), 4)); g.setAttribute('iid', new THREE.InstancedBufferAttribute(new Float32Array(items.map((x, i) => x[4] ?? hash(i))), 1));
  const m = fx({ iid: true, uniforms: { uC: C(color), uI: F(1) }, vdecl: 'attribute vec4 aH;', decl: 'uniform vec3 uC; uniform float uI;', vs: 'vec3 f=cameraPosition-aH.xyz; f/=max(length(f),1e-3); vec3 X=normalize(cross(vec3(0.,1.,.01),f)),Y=cross(f,X); p=aH.xyz+f*aH.w*.25+(X*position.x+Y*position.y)*aH.w;', fs: 'float r=length(vUv*2.-1.); a=pow(max(1.-r,0.),2.6)*(.85+.15*sin(uTime*1.3+vId*40.)); col=uC*uI*a*smoothstep(.3,2.5,length(cameraPosition-vWPos));' });
  const root = new THREE.Mesh(g, m); root.frustumCulled = false; root.renderOrder = 7; return { root, u: m.uniforms };
}
/** 一批贝壳灯：两片张开的贝托一颗发光的珍珠。items [{p,s,yaw,tilt,open,glowZ}]，glowZ：光晕单独往 z 挪几米（灯底下有人时挪到人身后，免得面片切在身上） */
export function shellLamps(items) {
  const root = new THREE.Group(), sg = shellGeo(), sm = shellMat(true), pm = pearlMat(false), A = [], B = [], Pp = [], H = [], m0 = new THREE.Matrix4();
  for (const it of items) { const b = M4(it.p, [it.tilt || 0, it.yaw || 0, it.roll || 0], it.s), op = it.open ?? 0.85; A.push(b.clone().multiply(m0.makeRotationX(-op * 0.62))); B.push(b.clone().multiply(new THREE.Matrix4().makeRotationY(Math.PI)).multiply(new THREE.Matrix4().makeRotationX(-op * 0.62))); const q = V(0, 0.42, 0).applyMatrix4(b); Pp.push(b.clone().multiply(M4([0, 0.42, 0], [0, 0, 0], 0.27))); H.push([q.x, q.y, q.z + (it.glowZ || 0), it.s * 3.4]); }
  root.add(instanced(sg, sm, [...A, ...B], { cast: false })); const pl = instanced(new THREE.IcosahedronGeometry(1, 3), pm, Pp, { cast: false, receive: false }); root.add(pl); const ha = halos(H); root.add(ha.root);
  return { root, set({ k = 1 }) { sm.userData.u.uLit.value = k; pm.uniforms.uLit.value = k; ha.u.uI.value = 0.9 * k; }, pearls: H };
}

// —————————————————————————————————————————— 水母
/** items [{p, s, seed}]。伞盖一张一缩，触手拖在后头；整体缓缓上下浮 */
export function jellies(items) {
  const P = [], N = [], T = [], B = [], I = [], nu = 9, nv = 18; // bake.x: 0 伞 1 触手 2 口腕
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, a = (j / nv) * TAU, r = Math.sin(u * 1.72) * (1 - 0.06 * u), y = Math.cos(u * 1.72) * 0.72, sc = 1 + 0.05 * Math.cos(a * 9) * u * u; P.push(Math.cos(a) * r * sc, y, Math.sin(a) * r * sc); N.push(Math.cos(a) * Math.sin(u * 1.6), Math.cos(u * 1.6), Math.sin(a) * Math.sin(u * 1.6)); T.push(j / nv, u); B.push(0, u, 0, 0); if (i < nu && j < nv) { const k = j * (nu + 1) + i; I.push(k, k + 1, k + nu + 1, k + 1, k + nu + 2, k + nu + 1); } }
  const strip = (a, rad, len, w, kind, sd) => { const b0 = P.length / 3, n = 12, c = Math.cos(a), s = Math.sin(a); for (let i = 0; i <= n; i++) for (const e of [-1, 1]) { const v = i / n; P.push(c * rad - s * e * w * (1 - v * 0.8), -0.08 - v * len, s * rad + c * e * w * (1 - v * 0.8)); N.push(c, 0, s); T.push(e * 0.5 + 0.5, v); B.push(kind, v, sd, 0); if (i < n && e < 0) { const k = b0 + i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } };
  for (let i = 0; i < 12; i++) strip((i / 12) * TAU, 0.92, 2.6 + 1.6 * hash(i), 0.018, 1, hash(i + 9)); for (let i = 0; i < 4; i++) strip((i / 4) * TAU + 0.4, 0.2, 1.7 + 0.5 * hash(i + 3), 0.11, 2, hash(i + 5));
  const g = geoOf(P, I, { uv: T, bake: B, nor: N });
  const m = fx({ iid: true, bake: true, side: THREE.DoubleSide, uniforms: { uC: C(0x6fe0dc), uC2: C(0xcfeee8), uI: F(1) }, decl: 'uniform vec3 uC,uC2; uniform float uI;',
    vs: 'float t=uTime*(.75+.35*id)+id*37.; float pu=sin(t*1.9); float k=bake.x; if(k<.5){ float e=bake.y*bake.y; p.xz*=1.+.17*pu*e; p.y+=.12*pu*(1.-e)-.10*pu*e; } else { float v=bake.y; float f=t*1.5-v*4.5+bake.z*6.; p.xz*=1.+.17*pu*(1.-v); p.x+=sin(f)*.30*v; p.z+=cos(f*.9+1.)*.26*v; p.y+=.1*pu*(1.-v)+v*.25*sin(t*1.9-1.5); } p.y+=sin(t*.35)*1.1; p.x+=sin(t*.21+2.)*.7;',
    fs: 'float nv=abs(dot(normalize(vNW),vView)); float hue=vId; vec3 c1=mix(uC,vec3(.42,.55,1.),smoothstep(.55,.9,hue)); if(vBake.x<.5){ float rb=.6+.4*cos(vUv.x*6.2832*16.); float fr=pow(1.-nv,1.7); col=c1*(.13+.95*fr)+uC2*exp(-vUv.y*vUv.y*7.)*(.55+.25*sin(uTime*1.9*(.75+.35*vId)+vId*37.))+c1*rb*.22*smoothstep(.35,1.,vUv.y)+uC2*smoothstep(.93,.99,vUv.y)*.5; a=.85; } else { float v=vBake.y; float x=abs(vUv.x*2.-1.); a=(1.-v)*(1.-x*.7)*(vBake.x>1.5?.55:.8); col=mix(uC2,c1,v)*(vBake.x>1.5?.6+.5*vnoise(vPos*9.):.75); } col*=uI;' });
  const root = instanced(g, m, items.map((o) => M4(o.p, [0.12, o.seed * 6, 0.1], o.s)), { ids: items.map((o) => o.seed), cast: false, receive: false }); root.renderOrder = 6; root.frustumCulled = false;
  const ha = halos(items.map((o) => [o.p[0], o.p[1], o.p[2], o.s * 3.6, o.seed]), 0x4fc8cc), grp = new THREE.Group(); grp.add(root, ha.root); return { root: grp, set({ k = 1 }) { m.uniforms.uI.value = k; ha.u.uI.value = 0.38 * k; } };
}

// —————————————————————————————————————————— 鱼群（绕柱）
/** 一圈圈绕着原点游的小鱼。rings [{r,y,n,s,h 厚,dir}]，位置全由顶点着色器按时间算 */
export function fishSchool(rings) {
  const P = [], I = [], T = []; const st = [[-0.5, 0.0, 0.0], [-0.34, 0.10, 0.045], [-0.05, 0.17, 0.075], [0.22, 0.10, 0.045], [0.38, 0.03, 0.012]]; st.forEach(([z, h, w], i) => { for (const [x, y] of [[0, h], [w, 0], [0, -h * 0.85], [-w, 0]]) { P.push(x, y, -z); T.push(y > 0 ? 1 : 0, i / 4); } if (i) for (let j = 0; j < 4; j++) { const a = (i - 1) * 4 + j, b = (i - 1) * 4 + ((j + 1) % 4); I.push(a, a + 4, b, b, a + 4, b + 4); } }); const k = P.length / 3; P.push(0, 0, -0.34, 0, 0.17, -0.62, 0, 0.02, -0.52, 0, -0.17, -0.62); T.push(0, 1, 0, 1, 0, 1, 0, 1); I.push(k, k + 1, k + 2, k, k + 2, k + 3, k, k + 2, k + 1, k, k + 3, k + 2);
  const M = [], id = []; let s = 0; for (const q of rings) for (let i = 0; i < q.n; i++, s++) { const a = hash(s * 1.3) * (q.arc ?? 1.1) + (q.a ?? 0), rr = q.r + (hash(s + 0.5) - 0.5) * 3, y = q.y + (hash(s * 2.7) - 0.5) * (q.h ?? 3); M.push(new THREE.Matrix4().makeRotationY(a).multiply(M4([rr, y, 0], [0, Math.PI, 0], q.s * (0.7 + 0.6 * hash(s + 9))))); id.push((q.dir ?? 1) * (0.5 + 0.5 * hash(s + 4))); }
  const m = mat({ color: 0x8fb6bc, metalness: 0.75, roughness: 0.3, iid: true, vdecl: 'uniform float uSp;', uniforms: { uSp: F(0.10) }, vert: 'float w=sin(uTime*9.*(.8+.4*abs(id))+p.z*6.+id*40.); p.x+=w*.07*smoothstep(.25,-.6,p.z);', surf: 's.col=mix(vec3(.05,.16,.2),s.col,smoothstep(.05,-.08,p.y)); s.rim=1.2;' }), root = instanced(geoOf(P, I, { uv: T }), m, M, { ids: id, cast: false, receive: false }); root.frustumCulled = false; return { root, set(t) { root.rotation.y = t * 0.09; } };
}

// —————————————————————————————————————————— 宝座
export function throne() {
  const L = [], add = (g, m) => L.push({ geo: g, m }), step = (r, y, h) => { const pr = [[0, h], [r - 0.10, h], [r - 0.03, h - 0.02], [r, h - 0.09], [r - 0.06, h - 0.15], [r - 0.07, 0.1], [r + 0.03, 0.03], [r + 0.03, 0]].map(([a, b]) => new THREE.Vector2(a, b)).reverse(), g = new THREE.LatheGeometry(pr, 72); setBake(g, 0, (x, yy) => clamp(0.55 + yy / h * 0.45)); add(g, M4([0, y, 0])); };
  step(5.6, 0, 0.32); step(4.6, 0.32, 0.32); step(3.6, 0.64, 0.36);
  const seat = new THREE.SphereGeometry(1, 40, 20); setBake(seat, 0, (x, y) => clamp(0.35 + 0.65 * smooth((y + 0.9) / 1.2))); add(seat, M4([0, 1.32, -0.1], [0, 0, 0], [1.25, 0.42, 0.95]));
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const b = V(s * (1.15 + i * 0.12), 1.0, 0.3 - i * 0.5), pts = [b, b.clone().add(V(s * 0.35, 0.55 + i * 0.2, 0.15)), b.clone().add(V(s * 0.2, 1.05 + i * 0.5, 0.35 - i * 0.2)), b.clone().add(V(s * (0.55 + i * 0.1), 1.5 + i * 0.8, 0.1 - i * 0.2))]; add(limb(pts, (u) => 0.16 * (1 - 0.65 * u), { rad: 9, per: 5, gnarl: 0.12, seed: i + s * 5 })); }
  const jade = merge(L); bakeAO(jade, { res: 48, k: 0.7 }); const root = new THREE.Group(), jm = mat({ color: 0x3f8f86, roughness: 0.32, bake: true, sss: 0x1f6a60, surf: 'float g=vnoise(p*3.),v=1.-abs(vnoise(p*vec3(2.,5.,2.)+g*3.)*2.-1.); s.col*=(.45+.55*g); s.col=mix(s.col,vec3(.55,.70,.62),pow(v,7.)*.55); s.rough=mix(.22,.5,g); s.rim=.5;' });
  root.add(mesh(jade, jm)); const back = shellGeo({ ribs: 17, nu: 22, nv: 84, cup: 0.34, span: 1.25 }), bm = shellMat(false); const sh = mesh(back, bm, { pos: [0, 1.15, -0.95], scale: [3.0, 3.6, 2.4], rot: [-0.10, 0, 0] }); root.add(sh); const pearl = mesh(new THREE.IcosahedronGeometry(0.42, 5), pearlMat(false), { pos: [0, 5.05, -1.35], cast: false }); root.add(pearl); const ha = halos([[0, 5.05, -1.35, 2.6]]); root.add(ha.root);
  bm.userData.u.uLit.value = 0.55; return { root, seat: V(0, 1.72, 0) };
}

/** 龙王的长身子：一根带鳞的粗管子，绕着原点盘 turns 圈，从尾到颈；角色组的龙身没到位时先用它 */
export function dragonCoil({ path, R = 0.62, seg = 260, neck = 0.18, scale = 4.6 }) {
  const curve = new THREE.CatmullRomCurve3(path, false, 'centripetal'), L = curve.getLength(), rad = 18, P = [], T = [], B = [], I = [], c = V(), t = V(), up = V(0, 1, 0), X = V(), Y = V();
  for (let i = 0; i <= seg; i++) { const u = i / seg; curve.getPointAt(u, c); curve.getTangentAt(u, t); X.crossVectors(up, t).normalize(); Y.crossVectors(t, X).normalize(); const r = R * (0.12 + 0.88 * Math.pow(Math.sin(Math.min(1, u / 0.42) * Math.PI * 0.5), 0.8)) * (1 - neck * smooth((u - 0.80) / 0.2)); for (let j = 0; j <= rad; j++) { const a = (j / rad) * TAU, ridge = 1 + 0.10 * Math.pow(Math.max(0, Math.cos(a)), 12); P.push(c.x + (X.x * Math.sin(a) + Y.x * Math.cos(a) * ridge) * r, c.y + (X.y * Math.sin(a) + Y.y * Math.cos(a) * ridge) * r, c.z + (X.z * Math.sin(a) + Y.z * Math.cos(a) * ridge) * r); T.push(j / rad, u * L); B.push(0.55 + 0.45 * (Math.cos(a) * 0.5 + 0.5), 0.5, -Math.cos(a) * 0.5 + 0.5, u); } }
  for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j; I.push(a, a + 1, a + rad + 1, a + 1, a + rad + 2, a + rad + 1); }
  // 背鳍：一片片往后倒的软骨刺
  const nf = Math.floor(L / 0.55); for (let i = 3; i < nf - 1; i++) { const u = i / nf; curve.getPointAt(u, c); curve.getTangentAt(u, t); X.crossVectors(up, t).normalize(); Y.crossVectors(t, X).normalize(); const r = R * (0.12 + 0.88 * Math.pow(Math.sin(Math.min(1, u / 0.42) * Math.PI * 0.5), 0.8)) * (1 - neck * smooth((u - 0.80) / 0.2)), b0 = P.length / 3, h = r * (0.62 + 0.16 * Math.sin(i * 1.9)); const q = c.clone().addScaledVector(Y, r * 0.9); for (const [f, y, w] of [[0.34, 0, 0.05], [-0.34, 0, 0.05], [-0.85, h, 0.004]]) for (const s of [-1, 1]) { P.push(q.x + t.x * f + Y.x * y + X.x * w * s, q.y + t.y * f + Y.y * y + X.y * w * s, q.z + t.z * f + Y.z * y + X.z * w * s); T.push(2, u * L); B.push(0.5 + 0.5 * (y > 0 ? 1 : 0), 0.5, 2, u); } I.push(b0, b0 + 4, b0 + 2, b0 + 1, b0 + 3, b0 + 5, b0, b0 + 1, b0 + 4, b0 + 1, b0 + 5, b0 + 4, b0 + 3, b0 + 2, b0 + 4, b0 + 3, b0 + 4, b0 + 5); }
  const m = mat({ color: 0x1f7a78, roughness: 0.34, metalness: 0.15, bake: true, side: THREE.DoubleSide, sss: 0x0f4a4a, uniforms: { uSf: F(scale), uB: C(0xcfd8b8), uG: C(0xb8923c) }, decl: 'uniform vec3 uB,uG; uniform float uSf;', surf: `float f=1.-smoothstep(.25,.8,length(fwidth(vec2(uv.x*22.,uv.y*uSf)))); if(bk.z>1.5){ s.col=mix(vec3(.02,.12,.16),vec3(.25,.55,.5),bk.x*bk.x); s.rough=.5; } else { vec3 l=lin(vec2(uv.x*22.,uv.y*uSf)); float belly=smoothstep(.72,.86,bk.z); float seg=abs(fract(uv.y*2.2)-.5); s.col=mix(vec3(.010,.075,.085),vec3(.075,.34,.25),mix(.45,l.x,f))*(.8+.5*l.z*f); s.col=mix(s.col,uG*.55,l.y*.6*f*(1.-belly)); s.metal=mix(.15,.6,l.y*f*(1.-belly)); s.h=l.x*.030*f*(1.-belly)+belly*smoothstep(0.,.12,seg)*.02; s.col=mix(s.col,uB*(.35+.45*smoothstep(0.,.14,seg)),belly); } s.rim=.9;` });
  return mesh(geoOf(P, I, { uv: T, bake: B }), m, { receive: true });
}

/** 珊瑚丛与脑珊瑚，撒在柱脚。spots [[x,z,半径]] */
export function reef(spots, { n = 7, seed = 1 } = {}) {
  const root = new THREE.Group(), r = rng(seed * 5 + 1), pal = [{ c1: 0x4a0a24, c2: 0xd2688a, sss: 0x501028 }, { c1: 0x0c4a4c, c2: 0x9fe0cc, sss: 0x206050 }, { c1: 0x2c2060, c2: 0xa09ae0, sss: 0x302060 }], M = [[], [], []], Bn = [];
  spots.forEach(([x, z, rad], i) => { for (let j = 0; j < n; j++) { const a = r() * TAU, d = rad * (0.85 + 0.75 * r()); M[Math.floor(r() * 3)].push(M4([x + Math.cos(a) * d, -0.05, z + Math.sin(a) * d], [0, r() * 6, (r() - 0.5) * 0.3], 0.7 + 2.3 * r() ** 2)); if (j < 4) Bn.push(M4([x + Math.cos(a + 1) * d * 0.9, -0.1, z + Math.sin(a + 1) * d * 0.9], [0, r() * 6, 0], 0.35 + 0.9 * r())); } });
  M.forEach((m, k) => m.length && root.add(instanced(coralGeo({ seed: seed + k, fan: k === 2 ? 1 : 0, levels: 3 }), coralMat({ ...pal[k], freq: 9, caustic: 0.4 }), m, { cast: false }))); root.add(instanced(brainGeo(seed), coralMat({ c1: 0x123c40, c2: 0x7fb8a0, freq: 14, caustic: 0.5, sss: 0x103030 }), Bn, { cast: false })); return root;
}

/** 顶上的水面天光（一大片晃动的亮斑）与四周的水色渐变 */
export function waterDome() {
  const root = new THREE.Group(), u = { uA: C(0x1f8f9c), uB: C(0x083642), uD: C(0x010b12), uK2: F(1), uSun: { value: new THREE.Vector3(-0.3, 0.9, -0.3).normalize() } };
  const d = new THREE.Mesh(new THREE.SphereGeometry(600, 40, 24), fx({ add: false, transparent: false, side: THREE.BackSide, fog: 0, uniforms: u, decl: 'uniform vec3 uA,uB,uD,uSun; uniform float uK2;', fs: 'vec3 d=normalize(vWPos-cameraPosition); float y=d.y; col=y>0.?mix(uB,uA,smoothstep(0.,.95,y)):mix(uB,uD,smoothstep(0.,.5,-y)); float s=max(dot(d,uSun),0.); vec2 q=d.xz/max(d.y+.25,.1); float w=vnoise(vec3(q*5.,uTime*.3))*.6+vnoise(vec3(q*13.,uTime*.5))*.4; col+=uA*(pow(s,7.)*1.1*(.5+w)+pow(s,60.)*3.*w); col*=uK2; a=1.;' })); d.renderOrder = -1000; d.material.depthWrite = false; d.frustumCulled = false; root.add(d); return { root, u };
}
