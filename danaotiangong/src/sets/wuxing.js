// 五行山近景。mode: 'far' 8-2 起幅（一面滚烫的岩壁，右下角一粒灯）、'near' 8-2 石缝前、'macro' 8-3 微距石缝
import * as THREE from 'three';
import { defineSet, defineFx } from '../engine/registry.js';
import { makeSky, SKIES } from '../engine/sky.js';
import { mat, fx, mesh } from '../engine/mat.js';
import { V, clamp, lerp, smooth, rng, noise3, fbm3, ridge3, hash, TAU } from '../lib/util.js';
import { hotRock, weave, weaveG, cragH, plates } from './kit/crag.js';
import { pebbleGeo } from './kit/shitou.js';
import './kit/peachsprout.js';
import { stoneSkin } from './kit/stonehand.js';
export { stoneSkin };

/** 石缝黑影里的一双眼：c.fx('fengyan', { pos 两眼中间, dir 朝向, gap 瞳距, r 眼宽的一半, open 0..1 睁开, look:[x,y] 眼神, k 亮度 }) */
defineFx('fengyan', () => {
  const root = new THREE.Group(), m = fx({ add: false, fog: 0, uniforms: { uOp: { value: 0 }, uLk: { value: new THREE.Vector2() } }, decl: 'uniform float uOp; uniform vec2 uLk;', iid: true,
    fs: `float sg=vId*2.-1.; vec2 q=(vUv-.5)*2.; q.x*=sg; q.y+=q.x*.07; float x=clamp(q.x,-1.,1.), arc=1.-x*x; float up=(.10+.62*uOp)*arc-.06, dn=-(.05+.40*uOp)*arc-.06; float aa=.03+fwidth(q.y); float in_=smoothstep(0.,aa,up-q.y)*smoothstep(0.,aa,q.y-dn)*smoothstep(.02,.16,uOp); vec2 c=uLk*vec2(.28*sg,.22)+vec2(-.04,.04); float r=length((q-c)*vec2(1.,.9)); float an=atan(q.y-c.y,q.x-c.x);
      float fib=.75+.4*vnoise(vec3(an*7.,r*4.,1.)); vec3 ir=mix(vec3(1.,.40,.13)*2.4,vec3(1.,.255,.068)*1.6,smoothstep(.12,.46,r))*fib; float pu=smoothstep(.10,.15,r); col=mix(vec3(.10,.038,.014),ir,1.-smoothstep(.50,.58,r))*mix(.12,1.,pu); col*=1.-.55*smoothstep(up-.26,up,q.y); col+=vec3(1.,.92,.8)*1.8*exp(-dot(q-c-vec2(-.14*sg,.17),q-c-vec2(-.14*sg,.17))*180.); a=in_;` });
  const g = new THREE.PlaneGeometry(2, 2); g.setAttribute('iid', new THREE.InstancedBufferAttribute(new Float32Array([0, 1]), 1)); const o = mesh(g, m, { count: 2, cast: false, receive: false, order: 4 }); root.add(o);
  const gm = fx({ fog: 0, uniforms: { uB: { value: 0 } }, decl: 'uniform float uB;', fs: `float r=length(vUv-.5)*2.; float i=exp(-r*5.)*.15+exp(-r*2.4)*.025; col=mix(vec3(1.,.42,.17),vec3(1.,.28,.08),smoothstep(.01,.12,i))*i*uB*(1.-smoothstep(.7,1.,r)); a=1.;` /* 外圈往金里走：橘红一暗就成了深红 */ }), gl = mesh(new THREE.PlaneGeometry(2, 2), gm, { count: 2, cast: false, receive: false, order: 5 }); root.add(gl); const M = new THREE.Matrix4();
  return { root, set({ pos = [0, 0, 0], dir = [0, 0, 1], gap = 0.085, r = 0.03, open = 1, look = [0, 0], k = 1 }) { const P = pos.isVector3 ? pos : V(...pos); root.position.copy(P); root.lookAt(P.clone().add(V(...dir))); m.uniforms.uOp.value = open; m.uniforms.uLk.value.set(...look); m.uniforms.uK.value = k; gm.uniforms.uB.value = k * smooth(open * 1.4); for (let i = 0; i < 2; i++) { const x = (i - 0.5) * gap; o.setMatrixAt(i, M.makeScale(r, r, r).setPosition(x, 0, 0)); const R2 = r * 5; gl.setMatrixAt(i, M.makeScale(R2, R2, R2).setPosition(x, 0, 0.004)); } o.instanceMatrix.needsUpdate = gl.instanceMatrix.needsUpdate = true; } };
});

const HOMEC = 'vec3(1.,.195,.045)';
/** 近壁石缝的中线与半宽（米），y 离地 */
const CL = (y) => -0.62 + 0.16 * Math.sin(y * 1.15 + 0.5) + 0.05 * Math.sin(y * 4.1), CW = (y) => 0.36 + 0.07 * Math.sin(y * 1.7 + 2) + 0.02 * Math.sin(y * 7) - 0.10 * smooth((y - 1.7) / 2.2);

defineSet('wuxing', function* (stage) {
  const T0 = performance.now(), root = new THREE.Group(), R = rng(11);
  const sky = makeSky(stage, { top: 0x04060f, mid: 0x0c1630, bot: 0x0a0c14, midH: 0.25, gain: 0.9, stars: 5200, starK: 0.9, seed: 9 }); root.add(sky.root);
  yield;
  // —— 远：整面岩壁。右边收在画外不远处，露一条夜空
  const far = new THREE.Group(); root.add(far); const farM = hotRock({ fq: 0.17, tone: 1.15, heat: 1, center: [10, 9, 0], radius: 24, bump: 1.3, moss: 0.9, ash: 1, rim: 0.25 });
  const farG = yield* weaveG(300, 210, (u, v) => { const x = lerp(-78, 46, u), y = lerp(-6, 74, v), edge = smooth((x - 24 - 7 * noise3(y * 0.06, 1, 2) - y * 0.10) / 17); const h = cragH(x / 9, y / 9, 4) * 6.5 + ridge3(x * 0.035 + 3, y * 0.012, 1, 3) * 11 - 34 * edge * edge - y * 0.05 + 3.5 * smooth(1 - y / 9); return [x, y, h]; }, { curv: 2.0 }); far.add(mesh(farG, farM, {}));
  const ground = hotRock({ fq: 0.5, tone: 0.7, moss: 1, bump: 1, rim: 0 }); const GY = (x, z) => 0.55 * (fbm3(x * 0.16, z * 0.16, 7, 3) - 0.5) + 0.22 * (fbm3(x * 0.9, z * 0.9, 2, 3) - 0.5);
  yield;
  const gG = yield* weaveG(150, 100, (u, v) => { const x = lerp(-60, 60, u), z = lerp(52, 2, v); return [x, GY(x, z) - 0.2, z]; }, { curv: 1.5 }); far.add(mesh(gG, ground, {}));
  yield;
  // —— 近：石缝两侧加密，缝往里深两米多
  const near = new THREE.Group(); root.add(near); const nearM = hotRock({ fq: 1.05, tone: 1.35, heat: 0.8, center: [-0.7, 1.1, -0.5], radius: 1.55, fis: [{ at: [-1.30, 0.62], tilt: -9, len: 0.95, w: 0.075 }, { at: [1.66, 0.55], tilt: 13, len: 0.80, w: 0.060 }], bare: [1.08, 1.62, 0.62], moss: 1, ash: 1, bump: 1, rim: 0.3 });
  const su = (u) => { const k = 2 * u - 1; return 0.5 + 0.5 * Math.sign(k) * Math.abs(k) ** 1.9; };
  const nearZ = (x, y) => { const c = CL(y), d = Math.abs(x - c), w = CW(y); const wall = cragH(x / 1.5 + 3, y / 1.5, 8) * 0.62 + ridge3(x * 0.3, y * 0.1, 5, 3) * 0.7 - 0.5 + 0.35 * smooth(1 - y / 0.7), k = smooth((w * 1.35 - d) / (w * 0.75)); return lerp(wall, -2.3, k ** 0.8) + 0.10 * Math.exp(-(((d - w * 1.5) / 0.16) ** 2)); };
  yield;
  const nearG = yield* weaveG(216, 122, (u, v) => { const y = -0.25 + 5.6 * v, x = CL(y) + (u - 0.5) * 11.5; return [x, y, nearZ(x, y)]; }, { su, curv: 1.2 }); { const P = nearG.attributes.position.array, B = nearG.attributes.bake.array; for (let i = 0; i < P.length / 3; i++) B[i * 4] = 0.04 + 0.96 * smooth((P[i * 3 + 2] + 1.0) / 0.95); } near.add(mesh(nearG, nearM, {}));
  yield;
  const ngM = hotRock({ fq: 1.4, tone: 0.95, moss: 1, bump: 0.8, rim: 0 }), nG = yield* weaveG(170, 120, (u, v) => { const x = lerp(-7, 9, u), z = lerp(7, -2.5, v); return [x, 0.4 * GY(x * 1.3 + 9, z * 1.3), z]; }, { curv: 1.6 }); near.add(mesh(nG, ngM, { cast: false }));
  yield;
  const pebM = hotRock({ fq: 3, tone: 1.2, moss: 0.7, bump: 0.7, rim: 0.2 }), pg = pebbleGeo(9, 5, 0.2), peb = mesh(pg, pebM, { count: 110 }); { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); for (let i = 0; i < 110; i++) { const x = -3.5 + 8 * R(), z = 0.45 + 3.4 * R() ** 1.6, s = 0.02 + 0.13 * R() ** 4; m.compose(V(x, 0.4 * GY(x * 1.3 + 9, z * 1.3) + s * 0.3, z), q.setFromEuler(e.set(R() * 6, R() * 6, R() * 6)), V(s, s * 0.7, s)); peb.setMatrixAt(i, m); } } near.add(peb);
  yield;
  // 草：石脚下几丛
  const gm = mat({ color: 0x3a4a1c, side: THREE.DoubleSide, roughness: 0.9, iid: true, sss: 0x202c08, vert: 'float b=uv.y*uv.y; p.x+=b*(.35*sin(id*31.)+.10*sin(uTime*1.3+wp0.x*2.+id*9.)); p.z+=b*.3*cos(id*17.);', surf: 's.col=mix(vec3(.030,.040,.012),vec3(.16,.17,.05),uv.y)*(.7+.6*id); s.rim=.3;' }), bl = new THREE.PlaneGeometry(0.014, 1, 1, 4).translate(0, 0.5, 0); { const p = bl.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (1 - p.getY(i) * 0.92)); }
  const NG = 900, ids = new Float32Array(NG); const grass = mesh(bl, gm, { count: NG, cast: false }); { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = V(0, 1, 0); for (let i = 0; i < NG; i++) { const cl = Math.floor(R() * 26), cx = -3.2 + 7.6 * hash(cl + 3), cz = 0.35 + 2.6 * hash(cl + 41) ** 1.7, a = R() * TAU, r = 0.22 * Math.sqrt(R()), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, s = 0.10 + 0.22 * R(); ids[i] = R(); m.compose(V(x, 0.4 * GY(x * 1.3 + 9, z * 1.3) - 0.01, z), q.setFromAxisAngle(up, R() * TAU), V(1, s, 1)); grass.setMatrixAt(i, m); } } bl.setAttribute('iid', new THREE.InstancedBufferAttribute(ids, 1)); near.add(grass);
  yield;
  // 缝里的暖气：石头自己的体温
  const hazeM = fx({ fog: 0, uniforms: { uB: { value: 1 } }, decl: 'uniform float uB;', fs: `vec2 q=(vUv-.5)*2.; float n=fbm2(vec2(q.x*1.4,q.y*2.4-uTime*.16)); float m=exp(-q.x*q.x*4.)*exp(-q.y*q.y*2.4); col=${HOMEC}*m*n*n*.028*uB; a=1.;` }), haze = mesh(new THREE.PlaneGeometry(1.5, 3.6), hazeM, { cast: false, receive: false, pos: [-0.62, 1.2, -1.2], order: 3 }); near.add(haze);
  yield;
  // —— 微距：石缝口。单位是米，整块不过一米
  const mac = new THREE.Group(); root.add(mac); const macM = hotRock({ fq: 9, tone: 1.5, heat: 0.5, center: [-0.10, 0, -0.06], radius: 0.20, fis: [{ at: [0.186, 0.030], tilt: 14, len: 0.150, w: 0.0105 }], bare: [0.014, 0.060, 0.078], moss: 0.6, ash: 1, bump: 1, rim: 0.35 });
  const macG = yield* weaveG(190, 110, (u, v) => { const y = lerp(-0.26, 0.26, v), c = -0.150 + 0.02 * Math.sin(y * 9), x = c + (u - 0.5) * 1.25, d = Math.abs(x - c), w = 0.062 + 0.016 * Math.sin(y * 17); const wall = cragH(x * 5.2 + 9, y * 5.2, 5) * 0.075 - 0.075 + 0.05 * smooth(-y * 6 - 0.4) + 0.05 * Math.max(0, x - 0.1), k = smooth((w * 1.4 - d) / (w * 0.8)); return [x, y, lerp(wall, -0.36, k ** 0.8)]; }, { su, curv: 1.4 }); { const P = macG.attributes.position.array, B = macG.attributes.bake.array; for (let i = 0; i < P.length / 3; i++) B[i * 4] = 0.05 + 0.95 * smooth((P[i * 3 + 2] + 0.26) / 0.2); } const macW = mesh(macG, macM, {}); mac.add(macW);
  yield;
  // 缝可以打开（set({ hole: true })），好让石头深处真坐着个人。两边各织一片：外头是同一面石壁（一毫米不差），到了洞边崩成一截一截的石茬，再往里翻。
  // 从前是把整面墙沿一个深度裁开，翻进去的那一圈被天光照成一条艳蓝的窄边，边上还有一排细齿，像拉链；左边则被岩壁切成一条直线。
  const macO = new THREE.Group(); mac.add(macO); const mw = (x, y) => cragH(x * 5.2 + 9, y * 5.2, 5) * 0.075 - 0.075 + 0.05 * smooth(-y * 6 - 0.4) + 0.05 * Math.max(0, x - 0.1);
  /** 石茬：长短不一的折线，不是波浪 */ const cha = (y, f, sd) => { const q = y * f + 0.35 * Math.sin(y * f * 1.7 + sd), i = Math.floor(q), k = q - i; return (lerp(hash(i + sd), hash(i + 1 + sd), clamp(k * 1.6 - 0.3)) - 0.5) * (1 - 0.75 * smooth((y - 0.12) / 0.06)); /* 8-4 开头镜头抬上去时，洞顶不许垂着一颗大牙 */ };
  const XR = (y) => -0.150 + 0.02 * Math.sin(y * 9) + 0.090 + 0.026 * cha(y, 17, 31) + 0.010 * cha(y, 47, 57), XL = (y) => -0.150 + 0.02 * Math.sin(y * 9) - 0.066 + 0.050 * cha(y, 13, 77) + 0.022 * cha(y, 39, 91), LIP = 0.13;
  for (const [sd, X, end, nu] of [[1, XR, 0.475, 132], [-1, XL, -0.775, 64]]) {
    const f = (k, y) => { const e = X(y); if (k < LIP) { const q = k / LIP; return [e + sd * 0.040 * (1 - q), y, lerp(-0.25, mw(e, y) - 0.016, q ** 0.6)]; } const d = ((k - LIP) / (1 - LIP)) ** 1.7 * Math.abs(end - e), x = e + sd * d; return [x, y, mw(x, y) - 0.016 * Math.exp(-d / (0.007 + 0.010 * hash(Math.floor(y * 40) + 5)))]; };
    const g = yield* weaveG(nu, 150, (u, v) => f(sd > 0 ? u : 1 - u, lerp(-0.26, 0.26, v)), { curv: 1.4 }), P = g.attributes.position.array, B = g.attributes.bake.array, w = nu + 1;
    for (let i = 0; i < P.length / 3; i++) { const u = (i % w) / nu, k = sd > 0 ? u : 1 - u; B[i * 4] = (0.05 + 0.95 * smooth((P[i * 3 + 2] + 0.26) / 0.2)) * (k < LIP ? 0.03 : lerp(0.12, 1, smooth((((k - LIP) / (1 - LIP)) ** 1.7 * Math.abs(end - X(P[i * 3 + 1]))) / 0.016))); } /* 洞沿压暗：朝洞里翻的那一窄条正对着天光，不压就是一道蓝边 */ macO.add(mesh(g, macM, {})); yield;
  }
  { // 洞里靠石壁的一圈黑：光只够照到中间，脸是从黑里慢慢浮出来的，不是被石头一刀切开的
    const NU = 40, NV = 60, P = [], T = [], I = []; for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const y = lerp(-0.30, 0.30, j / NV), yc = clamp(y, -0.25, 0.25), a = XL(yc) - 0.05, b = XR(yc) + 0.05, x = lerp(a, b, i / NU); P.push(x, y, -0.19); T.push(x - a - 0.05, b - 0.05 - x); if (i < NU && j < NV) { const q = j * (NU + 1) + i; I.push(q, q + 1, q + NU + 1, q + 1, q + NU + 2, q + NU + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I);
    macO.add(mesh(g, fx({ add: false, fog: 0, fs: 'float n=(vnoise(vPos*38.)-.5)*.012; col=vec3(.0030,.0024,.0022); a=1.-smoothstep(-.004,.046,vUv.x+n)*smoothstep(-.004,.040,vUv.y+n); a*=a*.35+.65;' }), { cast: false, receive: false, order: 3 }));
  }
  const macB = mesh(new THREE.PlaneGeometry(6, 4), new THREE.MeshBasicMaterial({ color: 0x040302 }), { cast: false, receive: false, pos: [-0.6, 0, -2.4] }); mac.add(macB); // 缝的尽头是黑的，别看见天
  const chip = mesh(pg, macM, { count: 26 }); { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); for (let i = 0; i < 26; i++) { const s = 0.003 + 0.010 * R() ** 2; m.compose(V(-0.26 + 0.6 * R(), -0.128 + 0.01 * R(), 0.02 + 0.10 * R()), q.setFromEuler(e.set(R() * 6, R() * 6, R() * 6)), V(s, s, s)); chip.setMatrixAt(i, m); } } mac.add(chip);
  yield;
  // 灯笼与微距的部件在镜头里另取：fx 'denglong'、'peachsprout'
  console.log(`# 构建 五行山 ${(performance.now() - T0).toFixed(0)} ms`);
  let o = {};
  return {
    root, GY, wallZ: nearZ, anchors: { eyes: V(CL(1.15) + 0.05, 1.15, -0.55), touch: V(0.30, 1.30, 0), farMonk: V(30.5, 0, 30), crack: V(CL(1.1), 1.1, 0.1), monk: V(0.86, 0.02, 0.62), hand: V(0.32, 1.12, 0.28), lamp: V(0.30, 0.03, 0.95), pit: V(0.005, 0.0, 0.05), farLamp: V(33.5, 1.2, 30) },
    cams: { '8-3': { p: [0.055, 0.115, 0.80], l: [0.012, 0.016, 0.03], fov: 14 }, '8-2': { a: { p: [6, 9, 92], l: [-3, 23.0, 0], fov: 37 }, a2: { p: [5.4, 9, 90], l: [-3, 23.0, 0], fov: 37 }, b: { p: [1.15, 1.12, 5.3], l: [0.14, 1.02, 0], fov: 27 }, b2: { p: [0.95, 1.02, 5.0], l: [0.12, 0.92, 0], fov: 27 } } },
    look: { key: { dir: [0.55, 0.6, 0.55], col: 0x8fa8e0, int: 0.55 }, fill: { dir: [-0.6, 0.3, 0.5], col: 0x40508a, int: 0.16 }, hemi: { sky: 0x2a3a66, gnd: 0x1a0c08, int: 0.32 }, env: { id: 'studio', k: 0.03 }, fog: { col: 0x0a0d18, sun: [0, 0, 0], dens: 0.002, hk: 0, hy: 0, max: 0.6 }, rim: { col: 0x7f9ad8, int: 0.35, dir: [0.3, 0.7, -0.4], p: 3 }, bg: 0x02030a, post: { exposure: 1.12, bloom: 0.62, bloomThr: 0.8, bloomWide: 0.5, vig: 0.36, grain: 0.03, ca: 0.12, sat: 1.06 } },
    reset() { o = {}; },
    /** heat 0..1 石纹里的橘红；breath 0..1 它随呼吸起伏；laugh 笑抖 -1..1（common.js 的 giggle），缝里的红跟着一亮一亮 */
    set(q) { Object.assign(o, q); },
    commit(t) { const { mode = 'near', heat = 1, breath = 1, laugh = 0, hole = false } = o, b = heat * (1 + 0.16 * breath * Math.sin(t * 1.5)) * (1 + 0.6 * laugh); far.visible = mode === 'far'; near.visible = mode === 'near'; mac.visible = mode === 'macro'; macW.visible = !hole; macO.visible = macB.visible = hole; macM.userData.u.uHeat.value = b * 0.5; farM.userData.u.uHeat.value = b * 0.24; nearM.userData.u.uHeat.value = b * 0.75; hazeM.uniforms.uB.value = b; },
  };
});

/** 纸灯笼：米黄偏白。c.fx('denglong', { pos 底心, k, h 高(米) }) */
defineFx('denglong', () => {
  const root = new THREE.Group(), pm = mat({ color: 0xe8dcc0, roughness: 0.8, side: THREE.DoubleSide, uniforms: { uB: { value: 1 } }, decl: 'uniform float uB;', surf: 'float a=atan(p.z,p.x); float rib=smoothstep(.75,1.,cos(a*10.)*.5+.5); float g=exp(-pow((p.y-.44)*2.6,2.)); float pp=.86+.14*vnoise(p*26.); s.col=vec3(.62,.55,.42)*(1.-rib*.5); s.emit+=vec3(1.,.80,.50)*(.35+1.5*g)*pp*(1.-rib*.55)*uB; s.rim=.2;' });
  const pr = []; for (let i = 0; i <= 18; i++) { const u = i / 18; pr.push(new THREE.Vector2(0.27 * Math.sin(Math.PI * (0.18 + 0.64 * u)) ** 0.7 + 0.02, 0.10 + 0.72 * u)); } root.add(mesh(new THREE.LatheGeometry(pr, 40), pm, { cast: false }));
  const wm = mat({ color: 0x3a281a, roughness: 0.7 }); root.add(mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.10, 24).translate(0, 0.05, 0), wm), mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.05, 24).translate(0, 0.845, 0), wm), mesh(new THREE.TorusGeometry(0.15, 0.010, 8, 24, Math.PI).translate(0, 0.86, 0), wm));
  const hm = fx({ fog: 0, uniforms: { uB: { value: 1 } }, vs: 'vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), u1=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); p=rt*position.x+u1*position.y;', decl: 'uniform float uB;', fs: 'float r=length(vUv-.5)*2.; col=vec3(1.,.80,.50)*(exp(-r*5.)*.42+exp(-r*r*60.)*.5)*uB*(1.-smoothstep(.7,1.,r)); a=1.;' }), hl = mesh(new THREE.PlaneGeometry(4.4, 4.4), hm, { cast: false, receive: false, cull: false, order: 5, pos: [0, 0.45, 0] }); root.add(hl);
  return { root, set({ pos = [0, 0, 0], k = 1, h = 0.42 }, c) { root.position.copy(pos.isVector3 ? pos : V(...pos)); root.scale.setScalar(h); const f = k * (1 + 0.05 * Math.sin((c?.t || 0) * 7.3) * Math.sin((c?.t || 0) * 3.1)); pm.userData.u.uB.value = f; hm.uniforms.uB.value = f; } };
});
