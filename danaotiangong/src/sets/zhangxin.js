// 如来掌心。宇宙尽头，没有星。mode:
//   'near' 7-3 用：悟空脚边的一片掌纹地与一根大得看不见边的“柱子”（带指纹的手指），眼光能投在上面
//   'hand' 7-4 7-5 用：只剩黑、微尘、极淡的天；整只手掌请用 c.actor('foshou')，这里给站位与眼光
import * as THREE from 'three';
import { defineSet } from '../engine/registry.js';
import { yanStrip } from '../fx/yanguang.js';
import { makeSky } from '../engine/sky.js';
import { mat, fx, mesh } from '../engine/mat.js';
import { V, clamp, lerp, smooth, noise3, fbm3, TAU } from '../lib/util.js';
import { weave, weaveG, CREV } from './kit/crag.js';

/**
 * 投射光斑：两只眼睛的光落在任何受光材质上。用法：
 *   uniforms: { ...EYE_U }, decl: EYE_GLSL, surf 末尾: s.emit += eyeSpot(wp, n) * (s.col*2.4+.05);
 * 每帧由 aimEyes({ from 两眼中间, to 看着的点, k 0..1, gap 瞳距, spread 发散 }) 改共用 uniform。
 */
export const EYE_U = { uEyA: { value: V() }, uEyB: { value: V() }, uEyD: { value: V(0, 0, -1) }, uEyK: { value: new THREE.Vector4(0, 0.10, 0.10, 0) } };
export const EYE_GLSL = /* glsl */`uniform vec3 uEyA,uEyB,uEyD; uniform vec4 uEyK; /* 亮度, 近处半径, 发散, 0 */
float eye1(vec3 wp, vec3 e){ vec3 v=wp-e; float d=dot(v,uEyD); if(d<.02) return 0.; float r=length(v-uEyD*d)/(uEyK.y+d*uEyK.z); return (exp(-r*r*2.6)+.20*exp(-r*r*.55))*exp(-d*.035); }
vec3 eyeSpot(vec3 wp, vec3 n){ if(uEyK.x<=0.) return vec3(0.); float nl=max(dot(n,-uEyD),0.)*.85+.15*smoothstep(-.3,.3,dot(n,-uEyD)); float e=(eye1(wp,uEyA)+eye1(wp,uEyB))*nl; return mix(vec3(1.,.52,.23),vec3(1.,.29,.085),smoothstep(.03,.7,e))*(e*uEyK.x); }`; // 越淡越往金里走，外圈才不会显成深红;
export function aimEyes({ from, to, k = 1, gap = 0.12, spread = 0.10, near = 0.05 }) { const f = from.isVector3 ? from : V(...from), d = (to.isVector3 ? to.clone() : V(...to)).sub(f).normalize(), s = V().crossVectors(d, V(0, 1, 0)).normalize().multiplyScalar(gap / 2); EYE_U.uEyA.value.copy(f).add(s); EYE_U.uEyB.value.copy(f).sub(s); EYE_U.uEyD.value.copy(d); EYE_U.uEyK.value.set(k, near, spread, 0); return d; }

/**
 * 佛掌的皮：冷青铜，两层色——凹处青绿、凸处暗铜，凸棱上有一道窄高光；暖色只有铜本身那一点，他的眼睛照到哪里，哪里才真的暖。uv.x=指纹的相位（几何里算好）。
 * 认得出是手掌，靠三样：两三道又长又深的大掌纹（几何里压下去的，bk.z）、近处一道道的皮棱（指纹）、皮棱之间横七竖八的细皮纹。小皱褶一多就成了布，所以只留很少几处。
 */
const palmSkin = () => mat({
  color: 0x6a6c64, roughness: 0.5, metalness: 0.4, bake: true, envMapIntensity: 0.7, rim: 0, uniforms: { ...EYE_U }, decl: EYE_GLSL + CREV,
  surf: /* glsl */`float cv=smoothstep(.30,.70,bk.y), v=vnoise(p*.9)*.55+vnoise(p*3.1)*.45, g=vnoise(p*11.)*.6+vnoise(p*27.)*.4*lod(27.)+.2*(1.-lod(27.)); float dn=smoothstep(3.2,1.2,wp.y), far=length(cameraPosition-wp);
    float ph=uv.x+(vnoise(p*.55)-.5)*.9, aw=fwidth(ph), keep=(1.-smoothstep(.16,.50,aw))*(1.-.80*smoothstep(7.,24.,far))*mix(1.-.75*smoothstep(4.,17.,wp.y),1.05*(.62+.38*smoothstep(.30,.60,vnoise(p*.16+4.))),dn); float sr=sin(ph*6.2831853), rd=.5+.5*sr*keep; { float gv=(fract(ph)-.75+floor(1.25-fract(ph)))/(.15+.10*g); rd=mix(rd,1.-exp(-gv*gv)*keep*.9,dn); } /* 皮棱：脚下的是宽棱、细沟（起伏匀了就成了沙滩上的水波） */
    vec3 wq=vec3(vnoise(wp*1.7),vnoise(wp*1.7+9.),vnoise(wp*1.7+21.))-.5, n1; const vec3 S1=vec3(1.9,.9,1.25); vec4 k1=crev(wp*S1+wq*.7+3.,n1); vec3 G1=n1*S1; float a1=max(length(G1-n*dot(G1,n)),.3), hz=dn*(1.-smoothstep(6.,16.,far));
    float w1=.030+.035*g, x1=k1.x/a1/w1, c1=exp(-x1*x1)*smoothstep(.30,.55,k1.y)*k1.z*hz, big=smoothstep(.04,.85,bk.z); /* 细皮纹：浅，只在近处看得见 */
    float leaf=smoothstep(.22,.74,v*.46+rd*.24+cv*.44); vec3 c=mix(vec3(.018,.044,.042),mix(vec3(.300,.232,.132),vec3(.190,.170,.108),dn),leaf); c=mix(c,vec3(.036,.108,.094),mix(.60,.80,dn)*smoothstep(.42,.72,vnoise(p*1.3+40.)*.7+g*.3)*(1.-.75*cv)); /* 凹处的铜绿 */
    c*=mix(.42,1.12,cv)*(mix(.72,.56,dn)+mix(.42,.50,dn)*rd)*(.88+.22*g); c=mix(c,vec3(.010,.022,.022),.90*big)*(1.-.45*c1); c*=mix(.35,1.,bk.x); s.col=c; s.metal=mix(.08,.72,leaf)*(1.-big); s.rough=mix(.68,mix(.40,.42,dn),leaf)+.12*(g-.5)+.25*big; s.ao=1.-.6*max(c1*.5,big); s.rim=0.; s.sss=vec3(.012,.014,.012);
    s.h=(rd*mix(.030,.011,dn)*mix(1.,keep,dn)+v*.04)*(1.-bk.z*.8); s.g+=n1*S1/length(S1*n1)*c1*x1*.30;
    float lum=dot(c,vec3(.33)); s.emit+=eyeSpot(wp,n)*(lum*mix(3.0,3.9,dn)+.045)*(.72+.56*rd)*(1.-.5*max(c1*.5,big));`,
});
/**
 * 人和佛掌的比例，7-4、7-5 共用这一份：手长 = 11.5 × 人的 scale。坐着时两膝之间约是掌宽的五分之一，站着的他将近指节那么高——大全里读得出人形，近了也仍是“坐在一只手里”。
 *   7-4：c.actor('foshou').scale(150)、wk(c).scale(PALM.manFor(150))；7-5：wk(c)（原大）、c.actor('foshou').scale(PALM.handFor(1))
 *   cam5 是 7-5 升起来以后的落幅（人原大、掌心在原点、手照 7-5 的 aim）：斜俯，五根手指全在画里；light5 是他身后掌面上那块亮底，托出剪影：c.light(1, ...PALM.light5)
 */
export const PALM = { hand: 11.5, handFor: (man = 1) => 11.5 * man, manFor: (hand) => hand / 11.5, cam5: { p: [-0.6, 12.2, 11.4], l: [0.15, -0.1, 1.80], fov: 31.5 }, light5: [[0.2, 2.6, -2.2], 0xd8d2bc, 15, 7] };
/** 掌纹：三道大纹 + 干裂般的细纹。返回 [凹深 0..1, 裂纹 0..1] */
function creases(x, z) {
  const wx = x + 2.4 * (noise3(x * 0.09, z * 0.09, 1) - 0.5) + 0.7 * (noise3(x * 0.5, z * 0.5, 5) - 0.5), wz = z + 2.4 * (noise3(x * 0.09, z * 0.09, 8) - 0.5) + 0.7 * (noise3(x * 0.5, z * 0.5, 9) - 0.5);
  const L = [[wz - 5.2 - 0.013 * (wx - 4) ** 2, 0.9], [wz + 6.5 + 0.35 * wx - 0.01 * wx * wx, 1.0], [wx - 9 - 0.03 * (wz + 4) ** 2, 0.85], [wx * 0.8 + wz * 0.6 + 14, 0.7]]; let d = 0; for (const [q, w] of L) d = Math.max(d, w * Math.exp(-((q / 0.42) ** 2)), 0.45 * w * Math.exp(-((q / 1.7) ** 2)));
  const n1 = Math.abs(noise3(wx * 0.33 + 3, wz * 0.33, 2.2) * 2 - 1), n2 = Math.abs(noise3(wx * 0.8 + 13, wz * 0.62, 4.2) * 2 - 1), m = smooth((noise3(x * 0.12 + 7, z * 0.12, 3) - 0.34) * 3.5); return [d, Math.max(Math.exp(-n1 * 22) * 0.8, Math.exp(-n2 * 17) * 0.5) * m];
}
const BRONZE = new THREE.Color();
/** 柱子在哪：轴心 (x,z)、半径 */
export const PILLAR = { x: -13.6, z: -6.4, r: 9.4 };

defineSet('zhangxin', function* (stage) {
  const T0 = performance.now(), root = new THREE.Group(), near = new THREE.Group(); root.add(near);
  const sky = makeSky(stage, { top: 0x010207, mid: 0x04060f, bot: 0x010104, midH: 0.35, gain: 0.8, stars: 0, seed: 55, nebK: 0.10, nebula: { c1: 0x1a2a68, c2: 0x20305c, c3: 0x6a7ab0, c4: 0x2a2a60, base: 0x000002, band: [0.1, 1, 0.15], width: 0.3, amount: 0.5, dust: 0.8, scale: 1.8, fill: 0.05, rim: 0.5, coreGlow: 0.05, cores: [[0.3, 0.02, -1, 0.7, 0.36]] } }); root.add(sky.root);
  const M = palmSkin(), gy = (x, z) => { const [a, b] = creases(x, z), f = smooth((Math.hypot(x - PILLAR.x, z - PILLAR.z) - PILLAR.r) / 7); return 0.9 * (fbm3(x * 0.05 + 2, z * 0.05, 1, 3) - 0.5) + 0.10 * (fbm3(x * 0.4, z * 0.4, 6, 3) - 0.5) - 0.95 * a - 0.035 * b + 0.0009 * (x * x + z * z) * 0.6 + 1.5 * (1 - f) ** 2.6; }, y0 = gy(1.2, 0);
  const sq = (u) => { const k = 2 * u - 1; return 0.5 + 0.5 * Math.sign(k) * (0.35 * Math.abs(k) + 0.65 * Math.abs(k) ** 2.4); };
  yield;
  const gG = yield* weaveG(176, 176, (u, v) => { const x = (u - 0.5) * 130, z = (0.5 - v) * 130; return [x, gy(x, z) - y0, z]; }, { su: sq, sv: sq, curv: 1.8 }); { const P = gG.attributes.position.array, T = gG.attributes.uv.array, B = gG.attributes.bake.array; for (let i = 0; i < P.length / 3; i++) { const x = P[i * 3], z = P[i * 3 + 2], [a, b] = creases(x, z); T[i * 2] = Math.hypot(x + 26, (z - 30) * 0.8) / 0.34; T[i * 2 + 1] = Math.atan2(z - 30, x + 26) * 60; B[i * 4 + 2] = clamp(Math.max(a * a * 0.95, b * 0.22)); } }
  near.add(mesh(gG, M, { cast: false }));
  yield;
  // 柱：指腹朝着悟空。棱是一圈圈的箕纹；高处有一道指节横纹
  const pf = (u, v) => { const a = u * TAU, y = -2 + 118 * v ** 1.35, bulge = 0.95 * Math.exp(-(((y - 17) / 11) ** 2)) + 0.7 * Math.exp(-(((y - 62) / 15) ** 2)) - 1.3 * Math.exp(-(((y - 39) / 2.2) ** 2)) - 0.7 * Math.exp(-(((y - 42.5) / 1.4) ** 2)), r = PILLAR.r * (1 + 0.10 * smooth(1 - (y + 2) / 9) - 0.0016 * y) + bulge + 0.5 * (fbm3(Math.cos(a) * 2.2 + 5, y * 0.06, Math.sin(a) * 2.2, 3) - 0.5); return [Math.cos(a) * r, y, -Math.sin(a) * r]; }, pG = weave(170, 190, pf, { close: true, curv: 1.4 }), fG = weave(40, 60, pf, { close: true, curv: 1.4 });
  yield;
  for (const G of [pG, fG]) { const P = G.attributes.position.array, T = G.attributes.uv.array, B = G.attributes.bake.array; for (let i = 0; i < P.length / 3; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; let a = Math.atan2(z, x) - 0.38; a = Math.atan2(Math.sin(a), Math.cos(a)); const sx = a * PILLAR.r, dy = y - 15.5; const wh = Math.hypot(sx * 0.95, dy > 0 ? dy * 0.62 : dy * (0.85 + 0.02 * sx)); T[i * 2] = lerp(wh, Math.abs(dy) * 0.9 + Math.abs(sx) * 0.12, smooth((Math.abs(sx) - 9) / 9)) / 0.46; T[i * 2 + 1] = a * 44 + y * 0.3; const b = Math.exp(-(((y - 39) / 0.8) ** 2)) + 0.7 * Math.exp(-(((y - 42.5) / 0.6) ** 2)); B[i * 4 + 2] = clamp(b); } }
  const pil = mesh(pG, M, { pos: [PILLAR.x, 0, PILLAR.z] }); near.add(pil); for (const [x, z, s, r] of [[-42, -58, 1.15, 1.1], [16, -92, 1.3, 2.2], [66, -70, 1.1, 3.4]]) near.add(mesh(fG, M, { pos: [x, -4, z], rot: [0, r, 0], scale: [s, s * 1.2, s], cast: false }));
  yield;
  // 眼里的光：两道淡到几乎没有的光丝；照不远就被黑吞掉
  const beams = [0, 1].map(() => { const o = yanStrip(); root.add(o); return o; }); // 与 c.fx('yanguang') 同一种光
  yield;
  // 远看时两点眼睛：再小也不低于一粒的大小
  const dm = fx({ fog: 0, uniforms: { uB: { value: 0 }, uPx: { value: 0.002 } }, vdecl: 'uniform float uPx;', vs: 'vec3 c0=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz; float ds=distance(cameraPosition,c0); vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), u1=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); p=(rt*position.x+u1*position.y)*uPx*ds;', decl: 'uniform float uB;', fs: 'float r=length(vUv-.5)*2.; col=(vec3(1.,.42,.14)*exp(-r*r*90.)*4.+vec3(1.,.225,.056)*exp(-r*7.)*.9+vec3(1.,.40,.15)*exp(-r*3.)*.07)*uB*(1.-smoothstep(.7,1.,r)); a=1.;' }), dots = mesh(new THREE.PlaneGeometry(2, 2), dm, { count: 2, cast: false, receive: false, order: 7 }); root.add(dots);
  console.log(`# 构建 掌心 ${(performance.now() - T0).toFixed(0)} ms`);
  let o = {}; const m4 = new THREE.Matrix4(), m0 = V();
  return {
    root, GY: (x, z) => gy(x, z) - y0, PILLAR, anchors: { stand: V(1.2, 0, 0), wall: V(-4.9, 3.7, -1.0) },
    /** 柱面上的点：deg 绕柱角度（32 正对悟空与镜头，越大越靠左近，越小越靠右远），y 高度 */
    wallAt: (deg, y = 3.7) => { const a = deg * Math.PI / 180; return V(PILLAR.x + 10.3 * Math.cos(a), y, PILLAR.z + 10.3 * Math.sin(a)); },
    cams: { '7-3': { a: { p: [6.2, 1.15, 15.5], l: [-2.9, 4.3, -2], fov: 40 }, b: { p: [1.8, 1.25, 6.2], l: [-1.9, 1.75, -1.6], fov: 36 }, c: { p: [-0.35, 1.00, 1.52], l: [0.98, 1.00, 0.02], fov: 30 } } },
    look: { key: { dir: [0.5, 0.75, 0.35], col: 0xb8c4c0, int: 0.50 }, fill: { dir: [-0.6, 0.3, 0.5], col: 0x4a5c9a, int: 0.12 }, hemi: { sky: 0x2a3848, gnd: 0x0c1010, int: 0.16 }, env: { id: 'studio', k: 0.05 }, fog: { col: 0x030409, sun: [0, 0, 0], dens: 0.011, hk: 0, hy: 0, max: 0.985 }, rim: { col: 0x9fb4c0, int: 0.4, dir: [0.2, 0.8, -0.5], p: 3 }, bg: 0x010104, post: { exposure: 1.08, bloom: 0.6, bloomThr: 0.75, bloomWide: 0.55, vig: 0.42, grain: 0.034, ca: 0.12, sat: 1.02 } },
    reset() { o = {}; EYE_U.uEyK.value.x = 0; },
    /** mode; cool 0..1（默认 .82）把镜头里写的暖主光压成冷青铜，0 = 主光写什么是什么；eyes: { from 两眼中间, to 看着的点, k 0..1 (捂眼=0), gap 瞳距, spread 光斑发散, beam 光丝亮度, len 光丝长(米), fall 衰减, dot 远看时两点的大小(弧度) 0 不画 } */
    set(q) { Object.assign(o, q); },
    commit(t, c) {
      const { mode = 'near', eyes: e, cool = 0.82 } = o; if (cool > 0) { const K = stage.key, l = K.color.r * 0.2126 + K.color.g * 0.7152 + K.color.b * 0.0722; K.color.lerp(BRONZE.setRGB(0.76 * l, 1.0 * l, 1.05 * l), cool); } // 掌心里除了他的眼睛，谁也不许带暖色
      near.visible = mode === 'near'; const k = e ? e.k ?? 1 : 0; for (const b of beams) b.visible = k > 0.003 && (e.beam ?? 0.12) > 0; dots.visible = k > 0.003 && (e.dot || 0) > 0; if (!e) return;
      const y0f = mode === 'near' ? -0.25 : -1e6, f = e.from.isVector3 ? e.from : V(...e.from), d = aimEyes({ ...e, spread: e.beam > 0 ? Math.max(0.15, e.spread ?? 0.1) : e.spread, k: k * Math.max(e.power ?? 1, 1.1 * (e.beam || 0)) }), s = V().crossVectors(d, V(0, 1, 0)).normalize().multiplyScalar((e.gap ?? 0.12) / 2);
      // 旧参数照收：spread 再小也不窄过二十五度的锥，不然就成了激光；w0、fall 不再起作用
      beams.forEach((b, i) => b.aim(m0.copy(f).addScaledVector(s, i ? -1 : 1).addScaledVector(d, e.start ?? 0.04), d, { len: (e.len ?? 5) * 1.35, slope: Math.max(0.22, e.spread ?? 0.22) * 2.5, w0: 0.022, floor: y0f, k: k * ((e.beam ?? 0.12) * 0.62 + 0.09 * smooth((e.beam ?? 0.12) / 0.03)) })); // 给一点点也要认得出是一道光，不许只剩一团暗红
      if (dots.visible) { for (let i = 0; i < 2; i++) dots.setMatrixAt(i, m4.makeTranslation(f.x + s.x * (i ? -1 : 1) * (e.dotGap ?? 1), f.y, f.z + s.z * (i ? -1 : 1) * (e.dotGap ?? 1))); dots.instanceMatrix.needsUpdate = true; dm.uniforms.uB.value = k; dm.uniforms.uPx.value = e.dot; }
    },
  };
});
