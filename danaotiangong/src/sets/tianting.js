// 天庭全貌（2-4）：一圈套一圈的白金光城，像一朵托在光里的九重莲座。中心最高处是凌霄殿，城底一朵倒垂的莲蓬，金箍棒的尖头就顶在它的正中。
// 原点＝最外一环的圆心。城的一切（环、楼、莲瓣、桥、天舟）共用一个材质，靠 bake.y 的编号分质感；被顶那一下的颤动在顶点着色器里由圆心向外传。
import * as THREE from 'three';
import { defineSet } from '../engine/registry.js';
import { mat, fx, mesh } from '../engine/mat.js';
import { makeSky } from '../engine/sky.js';
import { V, rng, TAU } from '../lib/util.js';
import { M4 } from './kit/arch/prim.js';
import { buildCity, BOTTOM } from './kit/tiancheng.js';

/** 太阳在左后方、不到三十度高：台面和屋顶全亮，朝镜头的墙都在冷影里，影子一圈压一圈地拖过来 */
export const SUN = [-0.90, 0.46, 0.20];
export const LOOK = {
  key: { dir: SUN, col: 0xfff0d6, int: 12, shadow: 0.97, soft: 1.6 }, fill: { dir: [0.7, 0.05, 0.7], col: 0x6fb2e4, int: 0.2 }, hemi: { sky: 0x4a90c8, gnd: 0x9cc4dc, int: 0.43 }, env: { id: 'tian', k: 0.3 },
  fog: { col: 0x86b6e0, sun: [0.55, 0.44, 0.24], dir: SUN, dens: 0.00007, hk: 0, hy: 0, max: 0.9 }, rim: { col: 0xfff2d8, int: 0.9, dir: [-0.6, 0.5, -1], p: 3 }, bg: 0x7fb0dc,
  post: { exposure: 1.22, ca: 0.1, bloom: 0.5, bloomThr: 1.35, bloomWide: 0.55, bloomTint: [1, 0.95, 0.84], sat: 1.22, con: 1.3, vig: 0.3, grain: 0.02 },
};
export { RINGS, BOTTOM } from './kit/tiancheng.js';

defineSet('tianting', function* (stage) {
  const T0 = performance.now(), root = new THREE.Group(), R = rng(9);
  stage.defEnv('tian', { top: 0x3f7fc4, mid: 0xa8cdea, bot: 0xb9d2e6, gain: 0.9, soft: [{ dir: SUN, col: 0xfff0d2, int: 14, size: 0.4 }, { dir: [0.8, 0.5, 0.4], col: 0xcfe6ff, int: 1.6, size: 0.5 }] });
  const sky = makeSky(stage, { top: 0x052352, mid: 0x5f9fd4, bot: 0xd6e8f4, midH: 0.30, stars: 6000, starK: 1, seed: 5, sun: { dir: SUN, col: 0xfff3da, int: 9, size: 0.035, halo: 1.1 }, nebula: { c1: 0x3f86ab, c2: 0x7a5a9e, c3: 0xf6e2b8, c4: 0x6a7ab0, c5: 0x2f6f7a, base: 0x010208, band: [-0.5, 1, 0.45], width: 0.4, amount: 1.4, dust: 0.9, scale: 1.6, fill: 0.15, rim: 1, cores: [[0.15, 1, -0.1, 1.1, 0.6], [-0.75, 0.5, -0.6, 0.6, 0.4], [0.6, 0.5, 0.7, 0.6, 0.5]] } });
  yield;
  const T = buildCity(), city = T.root, u = T.u; root.add(sky.root, city);
  yield;
  // —— 金箍棒：一道金线，尖头带一圈白热
  const rodM = mat({ color: 0xd9a441, metalness: 0.9, roughness: 0.3, decl: 'uniform float uHot;', uniforms: { uHot: { value: 1 } }, surf: 's.rim=0.; float y=fract(wp.y*.02-uTime*0.); s.emit+=vec3(1.,.74,.30)*uHot*(.55+.5*smoothstep(.985,1.,p.y+.5));' });
  const rod = mesh(new THREE.CylinderGeometry(1, 1, 1, 24, 1), rodM, { cast: false }), tip = mesh(new THREE.SphereGeometry(1, 24, 14), rodM, { cast: false }); root.add(rod, tip);
  yield;
  // —— 太空段：掠过的水球与星（只在前三秒用）
  const space = new THREE.Group(); root.add(space);
  const drops = mesh(new THREE.IcosahedronGeometry(1, 4), mat({ color: 0x0b3a48, roughness: 0.06, metalness: 0.1, rim: 2.4, surf: `float f=pow(1.-clamp(dot(n,normalize(cameraPosition-wp)),0.,1.),2.5); s.col=mix(vec3(.01,.07,.10),vec3(.05,.35,.40),f); vec3 q=refract(normalize(wp-cameraPosition),n,.75); float st=pow(vnoise(q*22.),14.)*30.; float nb=fbm3(q*2.3+3.); s.emit+=mix(vec3(.01,.10,.14),vec3(.10,.42,.46),smoothstep(.35,.75,nb))*.55+vec3(.7,.9,1.)*st+vec3(.35,.8,.85)*f*.7;`, vert: 'float k=vnoise(position*2.+wp0*.2+uTime*1.5)-.5; p+=normal*k*.16;' }), { count: 70, cast: false, receive: false }); space.add(drops);
  const dp = Array.from({ length: 70 }, (_, i) => { const a = R() * TAU, r = i < 6 ? R.range(5, 9) : R.range(8, 46); return { x: Math.cos(a) * r, z: Math.sin(a) * r, y: R.range(-30, 260), s: (i < 6 ? R.range(1.2, 3) : R.range(0.4, 6) * (r > 18 ? 1.4 : 0.6)) }; }); dp.forEach((o, i) => drops.setMatrixAt(i, M4(o.x, o.y, o.z, 0, o.s)));
  const NS = 3200, st = mesh(new THREE.PlaneGeometry(2, 2), fx({ iid: false, uniforms: { uS: { value: new THREE.Vector4(0, 10, 1, 0) } }, vdecl: 'uniform vec4 uS; varying vec3 vS;', decl: 'varying vec3 vS;', vs: `vec3 o=instanceMatrix[3].xyz; float y=mod(o.y-uS.x,600.)-120.+uS.x; vec3 A=vec3(o.x,y,o.z), B=A+vec3(0.,uS.y,0.); vec3 mid=.5*(A+B); vec3 vw=normalize(cameraPosition-mid); vec3 S=normalize(cross(vec3(0.,1.,0.),vw)+1e-4); float d=length(cameraPosition-mid); float R=max(.013*instanceMatrix[0].x,.9*d/(projectionMatrix[1][1]*uRes.y)); p=mid+S*position.x*R+vec3(0.,1.,0.)*position.y*(uS.y*.5+R)-o; p/=1.; vS=vec3(instanceMatrix[1].x,smoothstep(3.,14.,d)*uS.z,0.);`, fs: 'vec2 q=vUv*2.-1.; float g=exp(-q.x*q.x*5.)*(1.-smoothstep(.2,1.,abs(q.y))); col=mix(vec3(.7,.85,1.),vec3(1.,.9,.7),vS.x)*g*vS.y*4.5; a=1.;', fog: 0 }), { count: NS, cast: false, receive: false, order: 2 });
  for (let i = 0; i < NS; i++) { const a = R() * TAU, r = 6 + 120 * Math.pow(R(), 0.8), m = new THREE.Matrix4(); m.elements[12] = Math.cos(a) * r; m.elements[13] = R() * 600; m.elements[14] = Math.sin(a) * r; m.elements[0] = 0.6 + R() * R() * 5; m.elements[1] = 0; m.elements[4] = R(); m.elements[5] = 1; m.elements[10] = 1; st.setMatrixAt(i, m); } space.add(st);

  const C = (h) => new THREE.Color(h), day = { top: sky.u.uTop.value.clone(), mid: sky.u.uMid.value.clone(), bot: sky.u.uBot.value.clone(), sun: sky.u.uSunCol.value.clone() }, NT = { top: C(0x03060f), mid: C(0x0b1a30), bot: C(0x04101a) };
  let O;
  const set = {
    root, look: LOOK, sky, city, anchors: { bottom: V(...BOTTOM), lingxiao: V(0, 412, 0), top: V(0, 470, 0) }, cams: { '2-4': { burst: { p: [70, -455, 640], l: [0, -160, 0], fov: 56 }, hit: { p: [115, -240, 1090], l: [0, -120, 0], fov: 46 }, end: { p: [230, 300, 1620], l: [0, 62, 0], fov: 43 } } },
    reset() { O = { mode: 'city', tap: -1, tapAmp: 5, tip: -400, rodR: 4.5, hot: 1.4, fly: 0, warp: 0, glow: 1.5, y: 0, rod: 1, glory: 1, cranes: null, debris: 1 }; },
    /** mode 'space' 太空段（y 为镜头高度，warp 星光拉丝长度米） | 'city'；tip 棒尖高度；tap 顶上去之后过了几秒；debris 0..1 落瓦与落灰的多少（1 = 满城簌簌往下掉，轻轻一碰给 .2–.3） */
    set(q, c) { Object.assign(O, q); if (O.mode === 'space') c.look({ key: { dir: [0.4, 0.5, 0.6], col: 0xcfe4ff, int: 1.6 }, fill: { int: 0.2 }, hemi: { sky: 0x3f6a90, gnd: 0x101820, int: 0.4 }, env: { id: 'studio', k: 0.3 }, fog: { col: 0x04101c, sun: [0, 0, 0], dens: 0.004, max: 1 }, rim: { col: 0x9fdcff, int: 1 }, bg: 0x02040a, post: { exposure: 1, bloom: 0.8, bloomThr: 0.9, bloomTint: [1, 1, 1], sat: 1.15, con: 1.08, vig: 0.4 } }); },
    commit(t) {
      const sp = O.mode === 'space'; city.visible = !sp; space.visible = sp; const N = sp ? NT : day; sky.u.uTop.value.copy(N.top); sky.u.uMid.value.copy(N.mid); sky.u.uBot.value.copy(N.bot); sky.u.uSunCol.value.copy(day.sun).multiplyScalar(sp ? 0 : 1); sky.u.uNebK.value = sp ? 1.9 : 0; sky.u.uStarK.value = sp ? 1.2 : 0;
      rod.visible = tip.visible = !!O.rod; rod.scale.set(O.rodR, 3000, O.rodR); rod.position.set(0, O.tip - 1500, 0); tip.scale.set(O.rodR, O.rodR * 0.8, O.rodR); tip.position.set(0, O.tip, 0); rodM.userData.u.uHot.value = O.hot;
      u.uTap.value.set(O.tap, O.tapAmp, 1100, 1 - O.debris); u.uGlow.value = O.glow; T.glory.material.uniforms.uH.value = O.glory * Math.min(1, Math.max(0, (stage.camPos.y + 120) / 220)); if (sp) { st.material.uniforms.uS.value.set(O.y, O.warp, 1, 0); return; }
      T.commit(t, { cam: stage.camPos, tap: O.tap, cranes: O.cranes, debris: O.debris });
    },
  };
  console.log(`# 构建 tianting ${(performance.now() - T0).toFixed(0)} ms，千三角 ${Object.entries(T.tri).map(([k, v]) => k + ':' + v).join(' ')}`); return set;
});
