// 云层边缘：九天之上，云到这里就断了，底下是没有灯的黑。镜 5-7。
// 云本身由导演用 c.vol 铺（参数在 cams.sea / cams.shelf），这里给天、桃、井壁一样的坠落云絮、远处的冷光。
import * as THREE from 'three';
import { defineSet, defineFx } from '../engine/registry.js';
import { makeSky, SKIES } from '../engine/sky.js';
import { fx, mesh } from '../engine/mat.js';
import { lamps } from './kit/lamp.js';
import { V, clamp, rng, TAU } from '../lib/util.js';

defineSet('yunyuan', (stage) => {
  const T0 = performance.now(), root = new THREE.Group();
  const sky = makeSky(stage, { ...SKIES['寒夜'], top: 0x050a16, mid: 0x48658e, bot: 0x02040a, midH: 0.11, stars: 4200, starK: 0.8, starHor: 0.16, moon: null, seed: 71, glow: { col: 0x9fc0ea, int: 0.55, h: 0.10, w: 0.5 } }); root.add(sky.root);
  // 坠落时从身边往上掠过的云絮：一张张软片，亮边朝着天光；位置只由“相机落到哪”决定
  const n = 150, r = rng(9), P = new Float32Array(n * 4), S = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const a = r() * TAU, d = 2.6 + 9 * r() ** 1.3; P.set([Math.cos(a) * d, r(), Math.sin(a) * d, r()], i * 4); S.set([1.4 + 3.4 * r() * (d / 7), r(), r(), r()], i * 4); }
  const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 2); g.index = q.index; for (const k in q.attributes) g.setAttribute(k, q.attributes[k]); g.setAttribute('aP', new THREE.InstancedBufferAttribute(P, 4)); g.setAttribute('aS', new THREE.InstancedBufferAttribute(S, 4)); g.instanceCount = n;
  const m = fx({ add: false, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: 0, uniforms: { uSpan: { value: new THREE.Vector4(0, 60, 0, 0) }, uSt: { value: 1 } }, vdecl: 'attribute vec4 aP; attribute vec4 aS; uniform vec4 uSpan; uniform float uSt; varying vec4 vS; varying float vD;',
    vs: 'float y=uSpan.x+(uSpan.y-uSpan.x)*aP.y; vec3 c0=vec3(aP.x+uSpan.z,y,aP.z+uSpan.w); vec3 v=normalize(cameraPosition-c0); vec3 sd=normalize(cross(vec3(0.,1.,0.),v)+vec3(1e-4,0.,0.)); vec3 u1=normalize(cross(v,sd)); p=c0+sd*position.x*aS.x+u1*position.y*aS.x*(.7+uSt); vS=aS; vD=distance(cameraPosition,c0);', decl: 'varying vec4 vS; varying float vD;',
    fs: 'vec2 q=vUv*2.-1.; float e=1.-smoothstep(.15,1.,length(q)); vec3 z=vec3(q*vec2(1.5,.9)+vS.yz*20.,vS.w*9.); float f=fbm3(z)+.35*(vnoise(z*4.)-.5); float d=smoothstep(.42,.80,f)*e*e; col=mix(vec3(.05,.075,.13),vec3(.55,.68,.90),smoothstep(-.4,1.,q.y*.5+f))*.5; a=d*.42*smoothstep(.8,3.2,vD)*(1.-smoothstep(16.,34.,vD));' }), wisps = mesh(g, m, { cast: false, receive: false, cull: false, order: 5 }); root.add(wisps);
  const L = lamps({ items: [{ p: [0, 0, 0], s: 0.085, tint: 'bai', seed: 0.31 }], detail: 2, cone: false }); root.add(L.root);
  console.log(`# 构建 云缘 ${(performance.now() - T0).toFixed(0)} ms`);
  let o = {};
  return {
    root, anchors: { erlang: V(-0.50, 0, 0), wukong: V(0.60, 0, 0), peach: V(0.22, 0.86, 0.06), dive: V(0, 0, 0) },
    cams: { '5-7': { a: { p: [0.0, 0.98, 7.6], l: [0.02, 1.02, 0], fov: 19.5 }, a2: { p: [0.0, 0.98, 7.35], l: [0.02, 1.02, 0], fov: 19.5 } },
      /** c.vol('sea', cams.sea)：远处的云海；c.vol('puff', cams.shelf)：两人脚下的云台 */
      sea: { y: -15, h: 11, size: 15, cover: 0.70, lit: 0xcfe0ff, ambT: 0x47639a, ambB: 0x090e1e, amb: 0.42, silver: 2.0, far: 900, flow: [0.5, 0, 0.1] }, shelf: { e0: [-1.2, -1.05, -0.2, 2.1], e1: [1.5, -1.0, -0.1, 1.7], e2: [-3.8, -1.0, -0.6, 1.9], e3: [3.6, -1.45, -0.5, 1.2], flat: 0.5, curl: 0.5, lit: 0xcfe0ff, ambT: 0x3d5890, ambB: 0x090e1e, amb: 0.42, silver: 1.7, dens: 1.8 } },
    look: { key: { dir: [0.18, 0.42, -1], col: 0xc4dcff, int: 2.6 }, fill: { dir: [-0.4, 0.2, 1], col: 0x30466e, int: 0.05 }, hemi: { sky: 0x4a6694, gnd: 0x080a12, int: 0.07 }, env: { id: 'studio', k: 0.035 }, fog: { col: 0x2c4266, sun: [0.30, 0.38, 0.55], dens: 0.004, hk: 0, hy: 0, max: 0.8 }, rim: { col: 0xcfe2ff, int: 1.6, dir: [0.1, 0.5, -1], p: 2.4 }, bg: 0x04070e, post: { exposure: 1.0, bloom: 0.55, bloomThr: 0.85, bloomWide: 0.45, vig: 0.34, grain: 0.024, ca: 0.12, sat: 1.0 } },
    reset() { o = {}; L.reset(); },
    /** peach:{ p 世界坐标, k 亮度 0..2, s 半径（米，默认 .085）, halo 光晕 }；wisp:{ k 0..1, y0, y1 云絮铺在哪段高度, x, z 轴心, st 拉长 } */
    set(p) { Object.assign(o, p); },
    commit() {
      const p = o.peach, w = o.wisp; L.root.visible = !!p; if (p) { const at = L.items[0]; at.p = p.p.isVector3 ? p.p.toArray() : p.p; for (const c of L.root.children) c.geometry.attributes.aP.setW(0, p.s ?? 0.085); L.set({ k: p.k ?? 1, breath: 0.15, halo: p.halo ?? 1, move: () => {} }); }
      wisps.visible = !!w && (w.k ?? 1) > 0.003; if (wisps.visible) { m.uniforms.uSpan.value.set(w.y0 ?? 0, w.y1 ?? 60, w.x ?? 0, w.z ?? 0); m.uniforms.uSt.value = w.st ?? 0.8; m.uniforms.uK.value = clamp(w.k ?? 1); }
    },
  };
});

/**
 * 光索：从天上落下来，一圈一圈套住人、收紧。c.fx('guangsuo', { pos 腰心, up 身体朝上的方向, h 捆多高, r:[左右半径, 前后半径], yaw 度, k 0..1 一圈圈落完, n 圈数(≤9), int 亮度, tight 0..1 勒紧时亮一下 })
 */
defineFx('guangsuo', () => {
  const NU = 72, NV = 6, P = [], I = []; for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) P.push(i / NU, j / NV, 0); for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(P.filter((_, i) => i % 3 !== 2), 2)); g.setIndex(I); g.setAttribute('aI', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: 18 }, (_, i) => i)), 1)); g.instanceCount = 14;
  const u = { uG: { value: new THREE.Vector4(0.2, 0.2, 0.5, 7) }, uKK: { value: 0 }, uTi: { value: 0 } };
  const m = fx({ add: true, side: THREE.DoubleSide, fog: 0, uniforms: u, vdecl: 'attribute float aI; uniform vec4 uG; uniform float uKK; varying float vQ; varying float vIn;', decl: 'uniform float uTi; varying float vQ; varying float vIn;',
    vs: /* glsl */`float hal=mod(aI,2.), i=floor(aI*.5); float q=clamp(uKK*(uG.w+1.6)-i,0.,1.6); float s=clamp(q/1.0,0.,1.); s=1.-pow(1.-s,3.); float a=position.x*6.2831853, b=position.y*6.2831853; float h1=fract(sin(i*12.9)*437.5), h2=fract(sin(i*78.2)*117.3);
      float y0=(i+.5)/uG.w-.5; float tl=(h1-.5)*.75; float loose=mix(3.4,1.,s); float bulge=1.-.32*y0*y0*2.; vec2 R=uG.xy*loose*bulge*(1.+.03*sin(a*5.+h2*9.));
      vec3 c=vec3(cos(a)*R.x, y0*uG.z+sin(a+h2*6.)*tl*uG.z*.42*mix(2.2,1.,s)+(1.-s)*(1.5+.6*h1), sin(a)*R.y); vec3 o1=normalize(vec3(cos(a),0.,sin(a))); float wd=mix(.0075,.032,hal)*step(.001,q); p=c+(o1*cos(b)+vec3(0.,1.,0.)*sin(b))*wd; n=o1; vQ=q; vIn=hal;`,
    fs: 'float tw=.5+.5*sin(vUv.x*6.2831853*22.+vUv.y*6.2831853); float run=pow(.5+.5*sin(vUv.x*6.2831853*2.-uTime*5.),12.); vec3 c0=vec3(.62,.80,1.); col=vIn>.5?c0*.085:c0*(.55+.55*tw+1.6*run)+vec3(.5)*uTi; col*=smoothstep(0.,.25,vQ)*(1.+2.2*exp(-pow((vQ-1.05)*6.,2.))+uTi); a=1.;' });
  const o3 = mesh(g, m, { cast: false, receive: false, cull: false, order: 8 }), Q = new THREE.Quaternion(), Y = V(0, 1, 0), q2 = new THREE.Quaternion();
  return { root: o3, set(o = {}) { const p = o.pos; o3.position.set(...(p.isVector3 ? p.toArray() : p)); const up = o.up ? (o.up.isVector3 ? o.up.clone() : V(...o.up)).normalize() : Y; Q.setFromUnitVectors(Y, up); q2.setFromAxisAngle(Y, (o.yaw ?? 0) * Math.PI / 180); o3.quaternion.copy(Q).multiply(q2); const r = o.r ?? [0.2, 0.18]; u.uG.value.set(r[0], r[1], o.h ?? 0.5, Math.min(9, o.n ?? 7)); g.instanceCount = Math.min(9, o.n ?? 7) * 2; u.uKK.value = clamp(o.k ?? 1); u.uTi.value = o.tight ?? 0; m.uniforms.uK.value = o.int ?? 1; o3.visible = (o.k ?? 1) > 0; } };
});
