// 第六幕（上）　这儿高：6-1 至 6-5。笑停在 6-1 的第 6 秒；从那一刻起，所有人的动作量只剩平时的三分之一
import * as THREE from 'three';
import { V, at, kf, hit, win, lerp, clamp, smooth, wob, hash, path, rng } from '../lib/util.js';
import { defineFx } from '../engine/registry.js';
import { fx } from '../engine/mat.js';
import { lamps, worlds } from '../sets/kit/lamp.js';
import A1 from './act1.js';
import A4 from './act4.js';
import { pitGeo, galaxy, mist, stardust } from '../sets/kit/yinhe.js';
import { spine, twigsOf } from '../sets/kit/branch.js';
import '../sets/lingxiao.js';
import '../sets/longgong.js';
import '../sets/pantao.js';
import '../sets/huaguo.js';
import '../fx/index.js';
import '../cast/wukong.js';
import '../cast/taibai.js';
import '../cast/yudi.js';
import '../cast/xianguan.js';
import '../cast/longwang.js';
import '../cast/xiaohou.js';
import '../cast/pangma.js';
import '../cast/houqun.js';
import '../cast/straw.js';
import { wk, taibai, kid, wave, CUP, WAVE_STOP, huiA, idle, blink, onScreen, cv, mixCam, bareHands, night, nieA, nieTao, padOf, FACE_PARTS, ORANGE, ORANGE_LIT } from './common.js';

// ———————————————————————————————— 本幕的小道具
/**
 * 目光飞过去时擦身而过的线。{ p 镜头位置, d 飞行方向, run 已经飞过的米数, len 线长, k 浓淡, warm 掺多少暖色 }
 * 换景就藏在线最密的那一格里：前后两个布景用同一份线，眼睛跟着线走，看不见接缝
 */
defineFx('a6_xiansu', () => {
  const N = 620, P = [], T = [], I = [], L = 90, g = new THREE.BufferGeometry(), A = [];
  for (let i = 0; i < N; i++) { const a = hash(i * 1.7) * 6.283, r = 1.6 + 15 * Math.pow(hash(i * 3.1), 1.7), z = hash(i * 5.3) * L; for (let j = 0; j < 4; j++) { P.push(a, r, z); T.push(j & 1, j >> 1); A.push(hash(i * 7.7), 0.4 + 0.6 * hash(i * 9.1)); } const o = i * 4; I.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setAttribute('aS', new THREE.Float32BufferAttribute(A, 2)); g.setIndex(I);
  const U = { uC: { value: V() }, uD: { value: V(0, 0, -1) }, uR: { value: V(1, 0, 0) }, uU: { value: V(0, 1, 0) }, uQ: { value: new THREE.Vector3() } };
  const m = fx({ side: THREE.DoubleSide, fog: 0, uniforms: U, vdecl: 'attribute vec2 aS; uniform vec3 uC,uD,uR,uU,uQ; varying vec3 vQ;', decl: 'varying vec3 vQ;',
    vs: `{ float z=mod(position.z-uQ.x*(.75+.5*aS.y),${L.toFixed(1)}); float hl=uQ.y*(.4+aS.y); vec3 c=uC+(uR*cos(position.x)+uU*sin(position.x))*position.y; vec3 q=c+uD*(z+(uv.y-.5)*hl); vec3 v=cameraPosition-q; vec3 sd=normalize(cross(uD,v)+vec3(1e-5)); float wpp=2.*length(v)/(projectionMatrix[1][1]*max(uRes.y,1.)); p=q+sd*(uv.x-.5)*2.*max(.005+.010*aS.x*aS.x,wpp*.8); vQ=vec3(aS.x,smoothstep(0.,6.,z)*smoothstep(${L.toFixed(1)},${(L * 0.55).toFixed(1)},z),aS.y); }`,
    fs: 'float x=abs(vUv.x-.5)*2.; float y=smoothstep(0.,.35,vUv.y)*smoothstep(1.,.75,vUv.y); vec3 c=mix(vec3(.55,.72,1.),vec3(1.,.90,.70),step(.82,vQ.x)); col=c*exp(-x*x*3.)*y*vQ.y*(.25+.75*vQ.z); a=1.;' }), q = new THREE.Mesh(g, m); q.frustumCulled = false; q.renderOrder = 12;
  return { root: q, set({ p, d, run = 0, len = 6, k = 1 }) { q.visible = k > 0.003; U.uC.value.copy(p); U.uD.value.copy(d).normalize(); U.uR.value.crossVectors(U.uD.value, V(0, 1, 0)).normalize(); U.uU.value.crossVectors(U.uR.value, U.uD.value); U.uQ.value.set(run, len, 0); m.uniforms.uK.value = k; } };
});
/** 他乱吐的一颗核，和它底下黑掉的一户人家（近看用，两户）。屋顶、田埂上全是霜，没有一扇窗亮着。{ i, p 核的位置, spin } */
defineFx('a6_hejia', () => {
  const root = new THREE.Group(), pm = fx({ add: false, transparent: false, depthWrite: true, fs: 'vec3 N=normalize(vNW); float nv=clamp(dot(N,vView),0.,1.); float cav=smoothstep(.72,1.02,length(vPos/vec3(.8,1.12,.62))); float t=vnoise(vPos*13.); vec3 b=vec3(.26,.14,.085)*(.18+.82*cav)*(.7+.5*t); col=b*(.10+.75*clamp(dot(N,normalize(vec3(-.45,.75,.45))),0.,1.)); col+=vec3(.42,.58,.85)*(pow(1.-nv,2.4)*.55+smoothstep(.45,1.,N.y+t*.3)*.30)*cav; col*=.26;' });
  const H = [['cun', 1.55, 2], ['dao', 1.5, 1]].map(([kind, s, seed], i) => { const g = new THREE.Group(), pit = new THREE.Mesh(pitGeo(), pm), w = worlds({ items: [{ p: V(0, -2.15, 0), s, kind, seed, yaw: 0.6 + i }], detail: 2, smoke: false }); pit.scale.setScalar(0.30); pit.frustumCulled = false; g.add(pit, w.root); root.add(g); return { g, pit, w }; });
  root.traverse((o) => { o.castShadow = o.receiveShadow = false; });
  return { root, reset() { for (const h of H) h.g.visible = false; }, set({ list, t = 0 }) { list.forEach((p, i) => { if (!p) return; const h = H[i]; h.g.visible = true; h.g.position.set(...p); h.pit.rotation.set(0.4 + t * 0.5, 0.7 * i + t * 0.8, 0.35); h.w.set({ lit: 0, frost: 1, gain: 1 }); }); } };
});

/** 太阳熄了以后留在原地的一小团残光：正圆，中心略亮，往外匀匀地淡下去，没有洞也没有毛边（有洞就像镜头上的水渍）。{ p, r 半径, k 浓淡 } */
defineFx('a6_lengwu', () => {
  const m = fx({ side: THREE.DoubleSide, fog: 0, fs: 'float r=length(vUv*2.-1.), e=smoothstep(1.,0.,r); col=vec3(.42,.60,.86)*e*e*(.55+.45*e); a=1.;' }), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; q.renderOrder = 8;
  return { root: q, set({ p, r = 5, k = 1 }, c) { q.visible = k > 0.003; q.position.set(...(p.toArray?.() ?? p)); q.lookAt(c.stage.camPos); q.scale.setScalar(r * (1.5 - 0.35 * k)); m.uniforms.uK.value = 0.068 * k; } };
});

/** 一团没有边的薄影：把后头一小块背景压下去，前头的东西才站得出来。会被更近的东西挡住，不写深度。{ p, s:[半宽, 半高], k 浓淡 0..1, col 影子的颜色 } */
defineFx('a6_an', () => {
  const m = fx({ add: false, side: THREE.DoubleSide, fog: 0, uniforms: { uCol: { value: new THREE.Color() } }, decl: 'uniform vec3 uCol;', fs: 'float r=length(vUv*2.-1.); a=smoothstep(1.,.30,r); col=uCol;' }), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; q.renderOrder = 8;
  return { root: q, set({ p, s = [1, 1], k = 1, col = 0x000000 }, c) { q.visible = k > 0.003; q.position.set(...(p.toArray?.() ?? p)); q.lookAt(c.stage.camPos); q.scale.set(s[0], s[1], 1); m.uniforms.uK.value = k; m.uniforms.uCol.value.set(col); } };
});

/** 远景背后的夜天：从山脚往上由浅到深的墨蓝，山才有一整块连着的剪影。立在镜头前 d 米处。{ d, k, stars } */
defineFx('a6_yetian', () => {
  const m = fx({ add: false, transparent: false, depthWrite: false, side: THREE.DoubleSide, fog: 0, uniforms: { uS: { value: 1 }, uV: { value: 1 } }, decl: 'uniform float uS, uV;',
    fs: `vec2 q=vUv*2.-1.; q.y*=uV; float n=fbm3(vec3(q.x*1.3,q.y*2.1,3.)), y=q.y+.16*(n-.5); vec3 lo=vec3(.030,.058,.128), mi=vec3(.0135,.028,.070), hi=vec3(.0048,.0118,.030); float g=exp(-pow(max(abs(y+.24)*1.55,.0001),1.6)); col=mix(hi,mi,smoothstep(.95,.05,y)); col=mix(col,lo,g*exp(-q.x*q.x*1.1)*(.75+.5*n)); col*=smoothstep(-1.15,-.35,q.y)*.75+.25;
      vec2 sc=(vUv+vec2(0.,(vUv.y-.5)*(uV-1.)))*vec2(150.,68.), ci=floor(sc), cf=fract(sc)-.5; float h=h21(ci+3.7), hh=h21(ci*1.7+9.); vec2 o=vec2(h21(ci+21.),h21(ci+47.))*.6-.3; float d=length(cf-o); col+=vec3(.55,.7,1.)*uS*step(.955,h)*(.05+.22*hh*hh)*smoothstep(.10,.0,d)*smoothstep(-.35,.25,q.y); a=1.;` }), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; q.renderOrder = -900;
  return { root: q, set({ d = 1200, k = 1, stars = 1, fov = 45 }, c) { const st = c.stage, f = st.camLook.clone().sub(st.camPos).normalize(), h = d * Math.tan((fov * Math.PI) / 360) * 1.08; q.position.copy(st.camPos).addScaledVector(f, d); q.lookAt(st.camPos); const uv = st.win ? 4 : 1; /* 竖屏的窗更高：幕布往上下接出去 */ m.uniforms.uV.value = uv; q.scale.set(h * 2.25, h * uv, 1); m.uniforms.uK.value = k; m.uniforms.uS.value = stars; } };
});

/**
 * 圆窗外的银河树，近看版。布景自带的那棵是实心枝，挨着殿里的强光就成了刷白漆的水管；这一棵和蟠桃园同一套做法：枝是一条条星河，暗尘从当中穿过，边上散着星屑。
 * 每盏灯底下一道长光，往下越来越淡，尽头都有一户人家。骨架与布景那棵同一份控制点，位置对得上。set({ k 枝, lit 灯, cone })。用它时把布景的 treeK、tree、cone 都关掉
 */
defineFx('a6_yinhe', () => {
  const root = new THREE.Group(), R = rng(31), Z = -330, P = (x, y, z = 0) => [x, y, Z + z], list = [], mains = [], tw = [], lone = (o, n, len, droop, k = 1) => { const sp = spine(o), t = twigsOf(sp, { n, seed: o.seed, len, droop, r: 0.4 }); list.push({ sp, seg: o.seg || 26, k }, ...t.map((q) => ({ sp: q, seg: 9, k: 0.8 * k }))); tw.push(...t); return sp; };
  const trunk = lone({ pts: [P(-900, -330, 160), P(-560, -150, 90), P(-330, -34, 40), P(-190, 26, 20), P(-96, 58), P(-30, 74), P(34, 96), P(120, 104), P(230, 150, -30), P(330, 214, -60)], radii: [46, 36, 26, 19, 11, 8, 7, 7, 5, 2], seed: 3, seg: 84 }, 10, 0.09, 0.4);
  const limb = (u0, d, r, seed, n) => { const p = trunk.center(0.475 + 0.525 * u0), pts = [p.toArray()]; for (const q of d) pts.push([p.x + q[0], p.y + q[1], p.z + (q[2] || 0)]); mains.push({ sp: lone({ pts, r0: r, r1: r * 0.14, seed }, n, 0.34, 0.75) }); };
  limb(0.30, [[24, 26], [66, 40], [104, 33], [128, 14]], 3.4, 5, 7); limb(0.43, [[14, -12], [42, -22], [74, -40], [92, -64]], 2.6, 8, 6); limb(0.36, [[-14, 30], [-40, 62], [-78, 84], [-120, 88]], 3.4, 12, 6); limb(0.22, [[30, -16], [58, -40], [66, -70]], 2.6, 15, 5); limb(0.60, [[30, 40], [70, 70], [120, 84]], 3.4, 18, 6); limb(0.52, [[26, -10], [70, -14], [124, -40], [160, -82]], 3.6, 22, 6);
  const KD = ['cun', 'tian', 'dao', 'cun', 'an'], TT = ['bai', 'bai', 'qing', 'fen'], L = [], W = [], put = (p, s, len, w, d) => { const tint = TT[Math.floor(R() * 4)]; L.push({ p, s, len, w, tint, k: 0.8 + R() * 0.5 }); W.push({ p: p.clone().add(V(0, -len + w * 0.03, 0)), s: w * 0.94, kind: KD[Math.floor(R() * 5)], tint, seed: d ? 1 + Math.floor(R() * 2) : Math.floor(R() * 9), yaw: R() * 6.283 }); };
  for (const t of tw) for (const u of [0.5, 0.86, 1]) { if (R() < 0.34) continue; const p = t.center(u), len = 44 + R() * 56; if (p.x < -240) continue; put(p.add(V((R() - 0.5) * 5, -2 - R() * 3, (R() - 0.5) * 6)), 1.0 + R() * 0.7, len, len * lerp(0.085, 0.115, R())); }
  const nFar = L.length, FL = L.splice(0), FW = W.splice(0);
  for (const [x, y, z, len] of [[-44, 40, -128, 60], [-25, 54, -176, 80], [16, 46, -150, 72], [37, 32, -112, 56], [58, 58, -190, 86], [-72, 62, -205, 84]]) put(V(x, y, z), len * 0.014, len, len * 0.092, 1); // 近一点的几盏：看得清灯下那户人家
  const gal = galaxy(list), dust = stardust(list.filter((o) => o.sp.rad(0) > 2.2), 6000, 5), fog = mist({ trunk, mains }, 22), Lf = lamps({ items: FL, detail: 0, body: false }), Wf = worlds({ items: FW, detail: 0, smoke: false }), Ln = lamps({ items: L, detail: 1 }), Wn = worlds({ items: W, detail: 1, smoke: false }); void nFar;
  root.add(gal.root, dust.root, fog.root, Lf.root, Wf.root, Ln.root, Wn.root); const nofog = { value: new THREE.Vector4(0, 0, 0, 1) }; root.traverse((o) => { if (o.material?.uniforms?.uFogK) o.material.uniforms.uFogK = nofog; o.castShadow = o.receiveShadow = false; o.layers.set(1); }); // 窗外是虚空，不吃殿里的雾；也不进地面的倒影
  return { root, reset() { for (const q of [Lf, Ln, Wf, Wn]) q.reset?.(); }, set({ k = 1, lit = 1, cone = 1 } = {}) { gal.set({ gone: 0, k }); dust.set({ k: 0.8 * k }); fog.set({ k }); Lf.set({ k: lit, cone: 0.9 * cone, breath: 0.3, halo: 0.9 }); Ln.set({ k: 1.1 * lit, cone, breath: 0.25, halo: 1 }); for (const q of [Wf, Wn]) q.set({ lit: Math.min(1, lit), gain: 1.4, smoke: 0 }); } };
});

/** 第六幕的殿内：比前五幕压下来一档，灯河更亮，人才站得住（与下半幕一致） */
const DUSKY = { hemi: { int: 0.95 }, key: { int: 1.1, shadow: 0.7 }, fill: { int: 0.2 }, env: { k: 0.4 }, post: { exposure: 1.05, con: 1.16 } };
/** 悟空：手和尾巴都要露出来 */
const wu = (c, id) => bareHands(wk(c, id)).alive(0).show('lingL').hide('lingLw'); // 两根翎子一样长

/** 两个看点之间转头：按方向插值，不按位置，近的看点和几百米外的看点之间才不会猛地一甩 */
const turnTo = (p, a, b, k) => { const u = V(...a.toArray()).sub(p).normalize(), v = V(...b.toArray()).sub(p).normalize(); return u.lerp(v, k).normalize().multiplyScalar(10).add(p); };
/** 拢嘴的左手：姿势写在 common.js，6-1 与 8-7 同一份 */
export { CUP };

export default {
  // 6-1 动作单（9 秒，一口气）
  // 0.00 一路笑着上来的，弯着腰拍腿，还在喘；0.86 蹦起来转身；1.38 落地，两臂还张着——整个宇宙。眼睛亮了
  // 1.80“这儿高。”；2.40 目光从天上落到右下方，家在那边；2.66 举手，3.14 开始挥，三次半
  // 4.36 左手拢到嘴边；5.65 气已经吸满，嘴张开要喊
  // 6.00 手停在半空，镜头同一帧停死。表情不换：笑还挂着，眼里的光还亮着。6–9 秒只有风在动他的耳毛、翎子、飘带
  '6-1': (t, u, c) => {
    const STOP = 6.0, T = Math.min(t, STOP), L = c.line(0), s = c.set('lingxiao', { cut: 1, lampK: lerp(1.15, 0.55, at(T, 1.9, 3.4)), halo: 1.1, tree: 0, cone: 0, treeK: 0.01, seatLamp: 0, glow: lerp(1, 0.5, at(T, 1.5, 2.7)) }), W = s.anchors.sill, H = huiA([W.x, W.y, W.z], Math.PI); c.look(DUSKY); if (T < 4.6) c.fx('a6_yinhe', { k: 0.9 });
    // —— 人。手停以后 T 不再往前走，姿态、表情、眼神全部钉死；还在动的只有风
    const J0 = 0.86, J1 = 1.38, up = clamp((T - J0) / (J1 - J0)), air = up > 0 && up < 1 ? Math.sin(up * Math.PI) : 0, crouch = win(T, J0 - 0.20, J0 + 0.06, 0.13, 0.08), land = T < J1 - 0.02 ? 0 : smooth(clamp((T - J1 + 0.02) / 0.12)) * Math.exp(-(T - J1) * 6) * Math.cos((T - J1) * 9), w = wu(c);
    const lau = 1 - at(T, 0.50, 0.90), slap = (x) => { const q = (T - x) / 0.26; return q > 0 && q < 1 ? Math.sin(q * Math.PI) ** 2 : 0; }, sl = Math.max(slap(-0.30), slap(0.02), slap(0.32)), chk = Math.sin(T * 25) * lau, pant = Math.sin(T * 9.5) * (1 - 0.7 * at(T, 2.4, 4.4));
    idle(w.pose('stand'), T, 0.5); w.at(W.x, W.y + 0.20 * air, W.z).floor(W.y).turn(lerp(30, 180, at(T, J0 + 0.02, J1, 'io')));
    const t0 = STOP - 2.857, x = clamp((T - t0) / 2.857), y = x < 0.94 ? x * 1.0309 : 1 - 0.0309 * (1 - (x - 0.94) / 0.06) ** 2, raise = at(T, 2.66, 3.22, 'io'), wav = at(T, t0, t0 + 0.6), a = Math.sin(Math.asin(WAVE_STOP) - 7 * Math.PI * (1 - y)) * lerp(0.7, 1, wav); // 三次半，停在正中偏里一点
    w.hips([0.02 * chk - 0.035 * a * wav, -0.09 * lau - 0.13 * crouch - 0.12 * land + 0.012 * pant, -0.05 * lau]).spine([22 * lau + 3 * chk + 9 * land - 5 * win(T, 1.5, 2.8, 0.3) + 1.2 * pant, 0, 4 * a * wav]).lean([10 * lau + 8 * crouch + 5 * at(T, 2.3, 3.0) * (1 - at(T, L.end, STOP)), 0, 0]);
    w.arm('R', { p: [0.16, -0.72 + 0.40 * (1 - sl), 0.44], pole: [1, 0.1, -0.5], fingers: [-0.25, -0.35, 0.9], palm: [0, -1, -0.2], hand: 'flat' }, lau).arm('L', { p: [-0.02, -0.52, 0.42], pole: [1, -0.3, 0], fingers: [-0.9, 0.1, 0.3], palm: [0, 0, -1], hand: 'relax' }, lau);
    w.arm('LR', { p: [0.74, -0.30 + 0.35 * air, 0.10], pole: [1, -0.3, -0.5], fingers: [0.9, -0.2, 0.3], palm: [0, -1, 0.2], hand: 'palm' }, 0.8 * win(T, J0 - 0.05, J1 + 0.95, 0.24, 0.6));
    wave(w, { cup: 0, up: raise, a }); w.arm('L', CUP, at(T, L.end - 0.10, L.end + 0.42));
    // 脸：先是笑得睁不开眼 → 看见了，眼睛和嘴一起张开 → 找着家的方向，笑
    const awe = win(T, J1 - 0.05, 2.62, 0.16, 0.45), glad = at(T, 0.6, 1.2), ready = at(T, L.end + 0.35, STOP - 0.35);
    w.mood('大笑').mood('平静', glad).expr({ smile: lerp(1, 0.55, awe), open: lerp(lerp(0.75 + 0.2 * Math.sin(T * 25), 0.08, glad), 0.34, awe), brow: lerp(0.6, 0.9, awe), browIn: 0.55 * glad, wide: 0.22 * glad + 0.5 * awe, blink: Math.max(blink(T, 0.93, 0.2), blink(T, 2.60), blink(T, 4.72)) }).crescent(lerp(0.80, 0.16, glad) * (1 - awe));
    c.say(w, '悟空'); if (T > L.end - 0.1) w.expr({ open: 0.10 + 0.30 * ready });
    // 眼睛：满殿的人 → 整个宇宙 → 右下方，家
    const SKY = V(W.x + 2, W.y + 7, W.z - 20), HOME = V(W.x - 6, W.y - 1.6, W.z - 15);
    w.gaze(SKY, at(T, 0.96, 1.2)).gaze(HOME, at(T, 2.40, 2.72)); w.head({ pitch: -24 * lau + 3 * pant * lau, yaw: 0, roll: 6 * lau - 4 * a * wav }); w.tail({ lift: -28, curl: 96, side: -62 + 8 * Math.sin(T * 5), wave: 0.3 }, at(T, 0.3, 0.8)).tail({ lift: 55, curl: 120, side: 16 * Math.sin(T * 6) * (1 - at(T, STOP - 0.3, STOP)) }, at(T, 2.9, 4.0, 'io')); /* 背对镜头时尾巴甩在身侧，搭在背上像多出一条胳膊 */ w.u('uEye', lerp(0.12, 0.24, at(T, 1.35, 1.8)));
    // —— 镜头：身前 → 他一转身，退到背后，把整个宇宙让出来 → 甩过他身侧、绕出窗外，落在挥A。末了那点蹭动和手一起停死
    const end = Math.atan2(H.p[0] - W.x, H.p[2] - W.z), r1 = Math.hypot(H.p[0] - W.x, H.p[2] - W.z), k1 = at(T, 0.62, 1.72, 'io'), q = 0.95 * at(T, 1.62, 4.55, 'io') + 0.05 * clamp((T - 3.6) / (STOP - 3.6)), mix = (A, B, C) => lerp(lerp(A, B, k1), C, q), near = Math.sin(Math.PI * clamp(q)); // 绕身前这一程走三秒，中途往里收一点，擦着他的侧脸过去
    const az = mix(0.62, 0.44, end), r = mix(2.15, 4.7, r1) - 0.75 * near; c.cam([W.x + Math.sin(az) * r, mix(W.y + 1.10, W.y + 1.00, H.p[1]) + 0.10 * near, W.z + Math.cos(az) * r], [mix(W.x + 0.20, W.x + 0.42, H.l[0]), mix(W.y + 1.08, W.y + 1.72, H.l[1]), W.z], mix(27, 40, H.fov)); c.clip(0.1, 3000);
    const out = k1 * (1 - at(T, 1.9, 2.9)); c.focus(w.point('eye'), lerp(0.55, 0.05, out));
    // —— 光：大殿此刻还亮着，和 5-11、6-5 是同一个时辰；“天黑了”要留到 6-8 才说。人不靠压黑背景站出来，靠三样：背景虚着、背景比脸低不到一档、脸上有一块面光
    const q2 = at(T, 1.9, 3.6), hx = (a, b) => Math.round(lerp(a, b, q2)); c.fog({ col: (hx(0xf2, 0x9a) << 16) | (hx(0xec, 0x95) << 8) | hx(0xe2, 0x8b) }); // 白雾沉到暖灰白，墙柱还是白玉，只比脸暗
    c.key({ dir: [0.55, 0.6, 0.75], col: 0xfff0d8, int: lerp(2.3, 0.30, q2) }); c.fill({ dir: [0.3, 0.2, -1], col: 0xfff0de, int: 0.55 * at(T, 1, 2) + 0.2 }); c.rim({ col: 0xfff0d4, int: 1.5, dir: [0.2, 0.5, -1], p: 2.6 }); c.hemi({ int: lerp(0.80, 0.42, q2) }); c.look({ env: { k: lerp(0.34, 0.20, q2) } }); c.post({ con: 1.2, vig: lerp(0.34, 0.46, q2), hiTint: [0.03, 0.012, -0.03] }); // 主光压到一成多，殿靠天光和环境光亮着：它从殿里头照出来，再亮御座左边那块地就要白掉
    c.light(0, [W.x - 1.6, W.y + 2.3, W.z - 2.2], 0xfff2de, 26 * at(T, 1.0, 2.8), 5.5); c.shadow([W.x, W.y + 0.9, W.z], 1.8);
    // 举着的右手：背后高处一道冷白的边，把手指一根根从灯花里剪出来；身前再补一小块，掌心提一档。两盏都跟着手走，手停它们也停
    const hd = w.point('handR').clone(); c.light(2, hd.clone().add(V(0.16, 0.10, 0.42)), 0xdce8ff, 8 * raise, 1.7); c.light(3, hd.clone().add(V(-0.06, 0.06, -0.50)), 0xfff2e4, 1.7 * raise, 1.1);
    c.fx('a6_an', { p: hd.clone().sub(c.stage.camPos).setLength(5).add(hd), s: [2.6, 2.0], k: 0.42 * at(T, 3.3, 4.6), col: 0x3a3632 }); // 手后面那片灯花和墙压暗四成；离手五米，手自己不受影响
    // 怀里那颗桃：4-2 摘的白金桃，和 6-9 捧出来的是同一颗，不是家里那盏灯；橘红要留给他发现灯灭以后。从领口甲缝里透出来，一小团
    const ch = w.point('chest').clone().addScaledVector(w.dir('chest', [0, 0, 1]), 0.17), fr = clamp(w.dir('chest', [0, 0, 1]).dot(c.stage.camPos.clone().sub(ch).normalize()) * 1.6 - 0.2), cp = 1 + 0.10 * Math.sin(t * 2.1); w.u('uChest', 0.05); c.light(1, ch.clone().add(V(0, 0.10, -0.06)), 0xfff0cc, 0.20 * cp, 0.9); c.fx('lidian', { key: 'xiong', p: ch, col: 0xfff0cc, k: 0.21 * cp * fr, px: 34 });
    // 停住以后只许两样东西还活着：耳边、耳后桃核旁边的毛被风吹着；6.4 秒瞳孔缩一圈，看见了，然后再也不变
    c.wind(-0.7, 0.05, 0.75, lerp(0.8, 1.9, at(t, STOP - 0.5, STOP + 0.9))); w.u('uPu', lerp(0.36, 0.23, at(t, STOP + 0.40, STOP + 0.50)));
  },
  // 6-2 动作单（7.3 秒，目光飞出去。只飞一次线，别处都是硬切）
  // 0.00 硬切东海：冰上龙王盘成一团，两爪合拢，托着一颗蓝水球（6-7 救回来的就是它），水光映在下巴上；0.40 打个哆嗦；0.62 抬起头，往上找
  // 1.22 硬切：他乱吐的一颗核漂在黑里，底下一座小村，黑的，屋顶结着霜；远处还有好几颗，一样
  // 2.36 线起，X2 换景藏在最密的一格；3.12 急刹，停死——正是 1-1 第 0.3 秒那个远景。山还在，桥还在，灯不在了
  // 原来太阳的地方剩一小团残光，3.4 起散，4.9 散尽；5.00“灯呢？”（画外，很小）
  '6-2': (t, u, c) => {
    const X1 = 1.22, X2 = 2.72, STOP = 3.12, L = c.line(0), rush = at(t, 2.36, X2, 'in') * (1 - at(t, X2, STOP));
    if (t < X1) {
      // —— 东海。冻成一圈灰白的冰环，海没了；最后一颗水球在他手里
      const cold1 = win(t, 0.38, 0.72, 0.08, 0.16), jit = (a, b) => Math.sin(t * a + b) * Math.sin(t * a * 0.37 + b) * cold1, up = at(t, 0.60, 0.98, 'io'), lw = c.actor('longwang').at(0.012 * jit(83, 0), 6.45, 151.95).face(24).huddle(1).mood('护着'), sc = lw.point('scoop').clone();
      lw.gaze(sc, 0.8 * (1 - up), { head: 0.25 }).gaze(V(-9, 26, 190), up, { head: 0.55 }).head({ pitch: -16 * (1 - up) - 4 + 3 * jit(71, 1), yaw: 4, roll: 5 * (1 - up) + 4 * jit(90, 2) }).expr({ lid: 0.22, wide: 0.25 * up, blink: Math.max(cold1 * 0.9, blink(t, 0.98, 0.14)) });
      c.set('longgong', { ring: 1, pillar: 0, perch: true, wave: 1.2, near: true, nearGo: 0, heroes: [[sc.x, sc.y + 0.02, sc.z, 0.2]] });
      const k = 1 - Math.exp(-Math.max(0, t + 0.12) * 5.5), q = V(1.9, 8.3, 158.2).lerp(V(1.02, 7.56, 155.35), k); c.cam(q, [0.08, lerp(7.9, 8.06, k), 152], lerp(34, 25.6, k), 0); c.clip(0.1, 6000);
      c.key({ dir: [-0.55, 0.62, -0.38], int: 2.4 }).rim({ col: 0xbfeef8, int: 1.2, p: 2.6 }).fill({ dir: [0.6, 0.2, 0.8], col: 0x2c4a60, int: 0.35 }).shadow([0, 8, 152], 4);
      c.light(0, [sc.x + 0.10, sc.y + 0.16, sc.z + 0.42], 0x58c4f4, 1.5 * (1 - 0.25 * cold1), 2.4).light(1, [2.2, 9, 154.5], 0xa8d4e8, 9); c.focus(lw.point('eye'), 0.3); c.post({ sat: 0.95, exposure: 0.95, mblur: 0.5 });
      c.fx('lidian', { p: V(sc.x, sc.y + 0.02, sc.z).lerp(q, 0.06), col: 0x2f9cf0, k: 1.1 * (1 - 0.2 * cold1), px: 110, top: true }); // 水球自己含着一点蓝光
      c.fx('motes', { pos: [0, 8, 153], area: [8, 5, 8], n: 140, k: 0.6, col: 0xcfe4f0 });
    } else if (t < X2) {
      // —— 他吐掉的核。每一颗底下都有一座黑掉的小村，屋顶上的霜是唯一看得见的东西
      c.set('taohe'); const q = t - X1, go = at(t, 2.34, X2 + 0.05, 'in'), J1 = [-0.45, 1.75, -19.2], J2 = [4.6, 2.9, -40]; c.fx('a6_hejia', { list: [J1, J2], t });
      const eye = V(0.55 - 0.10 * q, 1.30 + 0.05 * q, -13.6 - 0.42 * q - 26 * go), look = turnTo(eye, V(J1[0] + 0.35, J1[1] - 0.86, J1[2]), V(4, 0.8, -90), at(t, 2.2, 2.6, 'io')); c.cam(eye, look, lerp(39, 56, go), 0); c.clip(0.1, 900);
      c.post({ mblur: 0.7, radial: 0.05 * rush, radialC: [0.56, 0.44], exposure: 2.4, sat: 0.72 });
    } else {
      // —— 到了。急刹。机位就是 1-1 开头那个远景，一毫米不差：那时候山顶上有一颗小太阳
      const s = c.set('huaguo', { mode: 'frost', mist: 0.12, near: false, petals: 0 }), M = mixCam({ p: [-98, -4, 47], l: [0, -6, -25], fov: 46 }, { p: [-62, 3, 34], l: [-7, -1.5, -18], fov: 45 }, at(0.3, -0.2, 1.9, 'out')), P = V(...M.p), D = V(...M.l), br = 1 - Math.exp(-Math.max(0, t - X2) * 9), k = t > STOP ? 1 : br / (1 - Math.exp(-(STOP - X2) * 9));
      const f = D.clone().sub(P).normalize(); c.cam(P.clone().addScaledVector(f, -420 * (1 - k)), D, lerp(58, M.fov, k)); c.clip(2, 2000); c.shadow([2, -25, -5], 62);
      const see = at(t, STOP - 0.15, STOP + 1.1); // 眼睛慢慢适应了黑，山才浮出来
      night(c, { wide: true, lv: lerp(0.35, 1, see), deep: f.toArray() });
      c.fx('a6_yetian', { d: 1500, k: lerp(0.45, 1, see), fov: lerp(60, M.fov, k) }); // 天比山亮一点，山就是一整块连着的影子
      c.rim({ int: 0.10 }).key({ int: 0.30 * lerp(0.3, 1, see) }); // 通体的细边收掉，只留三处柔的冷光：最高的尖峰、石桥、瀑布口
      const r = V().crossVectors(f, V(0, 1, 0)).normalize(), uu = V().crossVectors(r, f), ray = (x, y, d) => P.clone().addScaledVector(f, d).addScaledVector(r, x * d * 0.93).addScaledVector(uu, y * d * 0.4245);
      c.light(0, ray(-0.17, 0.97, 94), 0x9cc4ff, 900 * see, 80).light(1, ray(-0.06, -0.10, 74), 0x9cc4ff, 130 * see, 40).light(2, ray(0.04, 0.34, 88), 0xa8d4ff, 150 * see, 40);
      c.fx('a6_lengwu', { p: s.anchors.sun, r: 9, k: at(t, STOP - 0.2, STOP + 0.4) * (1 - at(t, STOP + 0.5, L.at - 0.05, 'io')) });
      c.post({ mblur: t < STOP ? 0.7 : 0, radial: 0.05 * rush, radialC: [0.56, 0.44] });
    }
    // —— 线：只有这一次
    if (t > 2.3 && t < STOP) { const st = c.stage, d = st.camLook.clone().sub(st.camPos).normalize(); c.fx('a6_xiansu', { p: st.camPos, d, run: 60 * t, len: 9 + 16 * rush, k: 0.8 * rush * rush }); }
  },
  // 6-3 动作单（7 秒）
  // 0.00 太白仰头看着那只停在半空的手；0.90“大圣，”；1.75 眼睛先落下来，“那颗桃……”，1.85 起头慢慢跟着低，低了一秒半，到话说完才低到底。帽子歪着，手没有抬
  // 2.79 焦点离开他的脸，画框收向那只手；2.96 那只手开始往下落。3.14 硬切到悟空面前：同一只手接着落，落到自己眼前停住，两指还张着一颗桃的宽，像捏着什么；他盯着指缝，笑没了
  // 3.92 硬切：小时候，两根小手指去捏太阳。（整颗太阳都在画里）4.40 硬切：树上，两根手指捏着那颗橘红的桃。4.88 切回来：他眼前，同一个构图，两指之间什么也没有
  // 5.02 两根手指慢慢合拢，不抖；5.84 捏上了，捏了个空。停满一秒多，直到切走
  '6-3': (t, u, c) => {
    const X = 3.14, C1 = 3.92, C2 = 4.40, C3 = 4.88, N0 = 5.02, N1 = 5.84;
    if (t >= C1 && t < C2) return c.peek(A1['1-1'], '1-1', 2.54 + t - C1);
    if (t >= C2 && t < C3) return c.peek(A4['4-3'], '4-3', 6.20 + t - C2);
    const L = c.line(0), F0 = L.end - 0.22, F1 = F0 + 0.32, s = c.set('lingxiao', { cut: 1, lampK: t >= X && t < C1 ? 0.4 : 1.4, treeK: 0.01, tree: 0, cone: 0, ...(t >= X && t < C1 ? { seatLamp: 0, glow: 0.06 } : {}) }), W = s.anchors.sill, T = V(-0.46, s.anchors.taibaiBack.y, -20.75); c.look(DUSKY); if (t < X) c.fx('a6_yinhe', { k: 0.55, lit: 0.7, cone: 0.7 }); // 切回来以后只剩黑，指缝里才真是空的
    const w = wu(c).at(W).floor(W.y).turn(180).pose('stand').mood('平静'), OPEN = [6, 2, 2, 12, 24, 34, 42, 8];
    if (t >= C3) {
      // —— 他自己的眼睛看出去：和 1-1、4-3 的捏一模一样的构图（d 取 4-3 的方向：nieTao 的手形认身子朝哪边）。那两回指头中间有光，这回没有。人摆到窗外的空处，殿里什么都不进画
      const E = V(W.x, W.y + 14, W.z - 60), d = V(0.95, -1.25, -3.0).normalize(), HOME = E.clone().addScaledVector(d, 160), r = V().crossVectors(d, V(0, 1, 0)).normalize(), v = V().crossVectors(r, d), K = nieA(E.clone().addScaledVector(d, 0.6), HOME), KP = V(...K.p), g = HOME.clone().sub(KP).setLength(0.30).add(KP);
      w.scale(0.76).at(E.x, E.y - 1.03, E.z).face(HOME).pose({ base: 'stand' }).alive(0.3); const e = w.point('eyeR'); w.at(E.x * 2 - e.x + 0.17 * d.x, E.y - 1.03 + E.y - e.y + 0.17 * d.y, E.z * 2 - e.z + 0.17 * d.z);
      const n = at(t, N0, N1, 'io'), still = 1 - at(t, N0 - 0.05, N0 + 0.2), R0 = 0.0091; g.addScaledVector(r, 0.0010 * wob(t * 0.9, 1) * still).addScaledVector(v, 0.0010 * wob(t * 0.8, 2) * still);
      nieTao(w, g, d, { r: lerp(R0, 0.0011, n), roll: 0.40 }); w.hide(...FACE_PARTS.filter((k) => w.parts?.[k] || w.strands?.[k])); cv(c, K); c.clip(0.19, 3000); c.focus(g, 0.3); c.shadow([E.x, E.y - 0.1, E.z - 0.3], 1.2);
      c.key({ dir: [-0.6, 0.7, -0.35], col: 0xcfdcff, int: 1.1 }); c.fill({ dir: [0.6, 0.1, 0.8], col: 0xffe2bc, int: 0.16 }); c.hemi({ int: 0.20 }); c.look({ env: { k: 0.05 } }); c.rim({ col: 0xbcd0ff, int: 1.9, dir: [-0.4, 0.6, -0.8], p: 2.2 }); c.post({ exposure: 0.95, vig: 0.50 }); c.wind(-0.7, 0.05, 0.75, 0.9); return;
    }
    if (t >= X) {
      // —— 转到他面前：那只手已经落下来，两根指头捏着什么似的停在眼前。手形就是待会儿他自己看出去的那一只（nieTao 同一份），这里从对面看
      const d = V(0.30, -0.16, -1).normalize(), rr = V().crossVectors(d, V(0, 1, 0)).normalize(), vv = V().crossVectors(rr, d), k = at(t, X - 0.18, X + 0.52, 'io'); w.turn(-16).alive({ blink: 0, breathe: 0.3, drift: 0.2 }); wave(w, { cup: 0, up: 1, a: WAVE_STOP });
      const e = w.point('eye').clone(), g = e.clone().addScaledVector(d, 0.27).addScaledVector(rr, 0.02), dir = (x, y, z) => V().addScaledVector(rr, x).addScaledVector(vv, y).addScaledVector(d, z).toArray(), o = { space: 'world', pole: [0.9, -0.8, 0], fingers: dir(0.05, 0.95, 0.35), palm: dir(0.16, 0.25, -0.95), hand: 'pinch2' }, Q = g.clone().addScaledVector(vv, -0.10); let mid = V();
      for (let i = 0; i < 6; i++) { w.arm('R', { ...o, p: Q }, 1); mid = padOf(w, 'thumb').add(padOf(w, 'index')).multiplyScalar(0.5); if (i < 5) Q.add(g).sub(mid); } w.arm('R', { ...o, p: Q.addScaledVector(vv, 0.30 * (1 - k)).addScaledVector(rr, 0.10 * (1 - k)) }, 1); // 两块指腹正中对准他的眼睛前面
      w.arm('L', { p: [0.24, -0.84, 0.16], hand: 'relax' }).tail({ lift: -50, curl: 20, side: -10 }).gaze(mid, 1, { head: 0.35 }).mood('平静').mood('怔', at(t, X + 0.05, X + 0.45)).expr({ smile: lerp(0.45, -0.6, at(t, X, X + 0.5, 'io')), blink: 0 });
      c.cam(e.clone().addScaledVector(d, 1.35).addScaledVector(rr, 2.1).add(V(0, 0.02, 0)), e.clone().addScaledVector(d, 0.13).add(V(0, -0.02, 0)), lerp(12.4, 11.6, at(t, X, C1, 'lin'))); c.clip(0.1, 3000); c.focus(e.clone().lerp(g, 0.5), 0.25); c.shadow([W.x, W.y + 1.2, W.z], 1.4);
      c.key({ dir: [0.55, 0.6, 0.75], col: 0xfff0d8, int: 0.18 }); c.fill({ dir: [0.3, 0.2, -1], col: 0xcfdcff, int: 0.21 }); c.rim({ col: 0xfff0d4, int: 1.5, dir: [0.2, 0.5, -1], p: 2.6 }); c.hemi({ int: 0.075 }); c.look({ env: { k: 0.03 } }); c.post({ con: 1.2, vig: 0.46, hiTint: [0.03, 0.012, -0.03] }); c.fog({ col: 0x262c46 }); c.light(0, [W.x + 1.2, W.y + 2.3, W.z - 2.2], 0xfff2de, 19, 5.5); // 贴脸的特写，殿只剩一角：比 6-1 压得低，好让眼前那只手跳出来
      c.wind(-0.7, 0.05, 0.75, 0.9); return;
    }
    // —— 悟空：还是那个姿势，一动没动。只有手掌不知什么时候侧过来了；太白说完，那只手才慢慢往下落
    const fall = at(t, X - 0.18, X + 0.52, 'io'); wave(w, { cup: 0, up: 1, a: WAVE_STOP }); w.arm('R', { p: [0.34, 0.76, 0.16], pole: [1, -0.1, 0], fingers: [-0.18, 1, 0.12], palm: [-0.92, 0.05, 0.38], hand: OPEN }).arm('R', { p: [0.16, 0.24, 0.62], pole: [1, -0.5, 0], fingers: [-0.32, 0.86, 0.40], palm: [-0.90, -0.20, 0.38], hand: OPEN }, fall).arm('L', { p: [0.24, -0.84, 0.16], hand: 'relax' }).tail({ lift: -50, curl: 20, side: -10 });
    // —— 太白：看着那只手，叫了他一声。话到“桃”字，眼睛先落下去，头才跟着低。帽子歪着，手没有抬
    const m = taibai(c).at(T).turn(24), down = at(t, L.at + 0.95, L.end + 0.35, 'io'), hand = w.point('handR').clone();
    m.hang(1.0 * down).mood('难过', 0.45 + 0.55 * down).gaze(hand, 1, { head: 0.34, chest: 0.05 }).gaze(V(T.x + 0.55, T.y + 0.1, T.z + 0.95), at(t, L.at + 0.70, L.at + 2.05, 'lin'), { head: 0.35, chest: 0.05 }).expr({ blink: Math.max(blink(t, 0.42, 0.2), blink(t, L.at + 1.0, 0.24)) }); m.hat?.(0.6 + 0.12 * down); idle(m, t, 0.5); c.say(m, '太白金星', 0.65, 0.5);
    // —— 机位钉死。焦点从他脸上移到那只手，画框同时收过去，跟着手往下
    const P = V(0.05, 2.12, -17.1), z = 0.55 * at(t, F0 + 0.05, 3.60, 'io'), A = V(-0.03, 2.12 + 5 * Math.tan(0.372), -22.1), B = V(hand.x - 0.13, hand.y - 0.005, hand.z); c.cam(P, A.lerp(B, z), lerp(9.6, 4.6, z)); c.clip(0.1, 3000);
    const f0 = P.distanceTo(m.point('eye')), f1 = P.distanceTo(hand); c.focus(lerp(f0, f1, at(t, F0, F1, 'io')), 2.0);
    // —— 光：他背着窗外的星光，脸从下面补一点，眼睛才看得见；那只手的边要亮
    c.key({ dir: [-0.5, 0.75, 0.6], col: 0xfff2de, int: 1.3 }); c.hemi({ int: 0.6 }); c.rim({ col: 0xbcd0ff, int: 1.6, dir: [0.5, 0.4, -1], p: 2.4 }); c.light(0, [T.x + 0.75, T.y + 1.05, T.z + 0.75], 0xffe9cc, 0.7, 3); c.light(1, [hand.x - 0.7, hand.y + 0.1, hand.z + 0.7], 0xfff0da, 1.7, 2.2); c.shadow([T.x + 0.3, T.y + 1.7, T.z - 1], 1.9); c.wind(-0.7, 0.05, 0.75, 0.9);
  },
  // 6-4 动作单（9.2 秒，一个机位：远处慢慢靠到他脸上，再顺着他低头往下摇）
  // 0.00 胖马趴在雪里打瞌睡，头搁在雪地上，肚子那点冰蓝只照亮一小圈雪；一大家子挤在它身边，大的搂着小的，抖。小猴在它背后，把唯一的草毯铺上去；0.62 拍两下，掖实
  // 1.35 他绕过马头走出来；1.62 旁边那只马上挪进他空出来的位子。2.35 站定，两手从肚子那儿抬起来，各抓住另一边的胳膊，肩膀缩到耳朵边；2.55 起尾巴从身后绕过左脚，搭在脚前头
  // 2.62 抬头；2.98 嘴唇抖一下；3.20“大王，你还在吗？”；4.80 问完，不动，等。5.25 侧过一只耳朵对着天，5.85 又转一点。没有人答
  // 6.50 低头，镜头跟着往下；7.24 右脚抬起来挪开，7.80 落地。原来踩着的地方，什么也没有。7.95 起他抱着自己慢慢蹲下去，脸凑近那一小块雪，看着
  '6-4': (t, u, c) => {
    const L = c.line(0), s = c.set('huaguo', { mode: 'frost', moteAt: [0.4, 0.9, 1.2] }), PX = 1.0, PZ = 1.6, P = V(PX, s.height(PX, PZ), PZ), YW = -60, fw = V(Math.sin(YW / 57.3), 0, Math.cos(YW / 57.3)), nn = V(-fw.z, 0, fw.x).multiplyScalar(-1), loc = (l, n, up = 0) => { const q = P.clone().addScaledVector(fw, l).addScaledVector(nn, n); q.y = s.height(q.x, q.z) + up; return q; };
    // —— 胖马：一口气一口气地暗下去，一次比一次亮不起来。眼皮一沉一沉
    const g = kf(t, [[-1, 0.14], [0.1, 0.40, 'io'], [1.15, 0.15, 'io'], [1.95, 0.32, 'io'], [2.75, 0.06, 'io'], [3.25, 0.06, 'lin'], [4.5, 0.26, 'io'], [5.9, 0.08, 'io'], [7.0, 0.19, 'io'], [8.6, 0.05, 'io']]), lid = kf(t, [[-1, 0.20], [0.35, 0.62, 'io'], [0.8, 0.22, 'io'], [1.6, 0.78, 'io'], [2.1, 0.40, 'io'], [3.0, 1, 'io']]);
    const m = c.actor('pangma').scale(0.80).at(P).face(YW).pose('lie').pose('sleep').pose({ neck: [74 + 2 * g, 6, 8], head: [-30, 8, 6] }).alive({ blink: 0, breathe: 2 }).mood('疲倦').expr({ lid }).pulse(t, 0.42, 0.0, 13, 2.2); m.u('uGlow', g); m.glowK = g; m.ground(s.height, { shade: 0.9, glow: 0.5 }).lamp(c, 0, 0.9);
    // —— 一大家子：l 沿着马身（正 = 马头那边），n 离脊梁多远（正 = 镜头这边）。各抖各的，抖一阵就往里拱一下
    const face = (l, n, d = 0) => (Math.atan2(nn.x * Math.sign(n), nn.z * Math.sign(n)) * 57.3) + d, fill = at(t, 1.62, 2.10, 'io'), hop = 0.07 * Math.sin(Math.PI * clamp((t - 1.62) / 0.48));
    c.fx('houqun', { frost: 0.45, list: [
      [-0.16, 0.56, 'cuddle', 1.00, -14], [-0.10, 0.86, 'hug', 0.58, -16], [-0.56, 0.60, 'hug', 0.88, 10], [-0.42, 0.92, 'nod', 0.64, 12], // 镜头这边，背靠着马肚子、脸朝外：大的搂着小的
      [-0.92, 0.40, 'hug', 0.74, 34], [-1.02, 0.02, 'cuddle', 0.92, 62], [-1.22, 0.34, 'hug', 0.60, 30], // 屁股后头
      [lerp(-0.40, 0.12, fill), -0.50, fill > 0.02 && fill < 0.98 ? 'squat' : 'hug', 1.0, 180 + 40 * Math.sin(Math.PI * fill), 0.30 + hop], [-0.80, -0.50, 'sit', 0.96, 186, 0.24], [0.52, -0.62, 'hug', 0.90, 172, 0.10], // 背后：越过马背看得见脸
    ].map(([l, n, clip, scale, d, up = 0], i) => { const q = Math.max(0, Math.sin(t * (0.9 + 0.13 * i) + i * 2.1)) ** 6; return { pos: loc(l, n * (1 - 0.07 * q), up).toArray(), yaw: Math.abs(d) > 90 ? face(l, 1, d - 180) : face(l, 1, d), clip, scale, phase: hash(i + 2), rate: 0.8 + 0.5 * hash(i * 3 + 1), tilt: [6 + 5 * q, 5 * (hash(i + 9) - 0.5)] }; }) });
    // —— 小猴
    const K0 = loc(0.16, -0.47), K1 = loc(1.72, -0.10), WP = [K0, loc(0.72, -0.82), loc(1.28, -0.76), loc(1.64, -0.48), K1], PT = path(WP), T0 = 1.24, T1 = 1.50, T2 = 2.30, T3 = 2.52, tab = [0]; // 够不着，脚底下踩着块石头。铺好了跳下来，绕过马头小跑几步，两脚一并蹦到位：离地的时候才换腿，脚就不滑
    for (let i = 1, a = PT(0).clone(); i <= 48; i++) { const b = PT(i / 48).clone(); tab.push(tab[i - 1] + Math.hypot(b.x - a.x, b.z - a.z)); a = b; }
    const S = tab[48], RP = 0.18, VV = S / (T3 - T0 - RP / 2), tq = clamp(t - T0, 0, T3 - T0), go = VV * (tq < RP ? (tq * tq) / (2 * RP) : tq - RP / 2), uOf = (q) => { let i = 1; while (i < 48 && tab[i] < q) i++; return (i - 1 + clamp((q - tab[i - 1]) / Math.max(1e-6, tab[i] - tab[i - 1]))) / 48; }, wk0 = uOf(go), h1 = clamp((t - T0) / (T1 - T0)), h2 = clamp((t - T2) / (T3 - T2)), K = PT(wk0).clone(), G = s.height(K.x, K.z); K.y = G + 0.34 * (1 - h1 * h1) + 0.10 * h1 * (1 - h1) + 0.30 * h2 * (1 - h2);
    const x = kid(c).at(K).floor(K.y), pat = Math.max(0, Math.sin((t - 0.62) * 13)) * win(t, 0.62, 1.12, 0.08), stand = at(t, 1.25, 1.5), hug = at(t, 2.42, 2.92, 'io'), foot = at(t, T2 + 0.03, T3 - 0.03, 'io'), dip = win(t, T3 - 0.02, T3 + 0.26, 0.07, 0.20), look = at(t, L.at - 0.62, L.at - 0.10, 'io'), dn = at(t, 6.46, 7.05, 'io'), M0 = 7.20, st = clamp((t - M0) / 0.60), sh = smooth(st), sq = at(t, 7.95, 9.0, 'io'), wait = at(t, L.end + 0.1, L.end + 0.5);
    const ta = PT(clamp(wk0 - 0.02)).clone(), tb = PT(clamp(wk0 + 0.02)).clone(), yF = face(0, 1), near180 = (a, b) => b + ((((a - b) % 360) + 540) % 360) - 180, yW = near180(Math.atan2(tb.x - ta.x, tb.z - ta.z) * 57.3, yF), yaw = lerp(lerp(yF, yW, at(t, T0, T1 - 0.02, 'io')), near180(24, yW), at(t, T2 + 0.02, T3, 'io')), yF2 = 24 / 57.3, lip = win(t, L.at - 0.24, L.at - 0.03, 0.05, 0.05), ear1 = at(t, 5.20, 5.52, 'io'), ear2 = at(t, 5.84, 6.10, 'io');
    x.turn(yaw).pose('houStand').mood('冷').lean([8 * (1 - stand), 0, 0]).spine([12 * (1 - stand), 0, 0], 1 - stand);
    if (t > T0 && t < T3) { const v = VV; x.gait('run', 0, { phase: (1.36 * (t - T1)) / (T2 - T1), stride: (v * (T2 - T1)) / 1.36 / (x.LL * x.w.sc), lift: 0.34, lean: 14, head: -12, arms: 1 - 0.75 * at(t, T2 - 0.25, T2 + 0.05) }, Math.min(at(t, T0 + 0.05, T1 - 0.03), 1 - at(t, T2 + 0.03, T3 - 0.03))); }
    const off0 = at(t, 1.10, 1.27, 'io'); for (const h of 'LR') { const e = h === 'L' ? 1 : -1; if (off0 < 1) x.arm(h, { p: loc(0.16 + 0.17 * e, -0.02 - 0.06 * at(t, 0.1, 0.6), 0.70 - 0.05 * pat), space: 'world', pole: [1, -0.2, 0], fingers: [0, -0.35, 0.9], palm: [0, -1, -0.2], hand: 'relax' }, 1 - off0); } // 手先离开草毯，人再跳
    // 抱住自己：两手各抓着另一边的胳膊，肩膀耸到耳朵边，尾巴绕过左脚搭在脚前头
    x.arm('L', { p: [-0.31, -0.14, 0.33], pole: [1, -0.40, 0.1], fingers: [-0.95, -0.25, -0.15], palm: [0, -0.35, -1], hand: [20, 16, 34, 30, 38, 32, 40, 0] }, hug).arm('R', { p: [-0.34, -0.28, 0.34], pole: [1, -0.40, 0.1], fingers: [-0.95, 0.15, -0.3], palm: [-0.25, 0, -1], hand: [20, 16, 34, 30, 38, 32, 40, 0] }, hug).pose({ clavL: [58, 16], clavR: [58, 16] }, hug).tail({ lift: -80, curl: 34, side: 40, wave: 0.05 }, hug);
    if (foot > 0) {
      x.leg('L', { p: [0.03, 0, 0.02], pole: [0.3, 0, 1], foot: [0, 12] }, foot).leg('R', { p: [lerp(0.04, 0.40, sh), 0.10 * Math.sin(Math.PI * st), lerp(0.05, 0.14, sh)], pole: [0.3 + 0.4 * sh, 0, 1], foot: [10 * Math.sin(Math.PI * st), 14 + 22 * sh] }, foot);
      x.hips([lerp(0.03, 0.10, at(t, M0 - 0.25, M0)) + 0.05 * sh, -0.13 - 0.50 * sq - 0.12 * dip, -0.05 - 0.10 * sq], foot).lean([8 + 14 * sq, 2 * (1 - sh), -3 + 5 * sh], hug).spine([25 + 5 * dn + 6 * sq, -4 * dn, 3], hug);
    }
    x.wrapTail(at(t, 2.55, 3.35, 'io'), 'L'); // 尾巴绕过左脚，搭在脚前头：把自己围起来
    const e0 = V(K1.x, G + 0.84, K1.z), eyY = G + lerp(0.80, 0.56, sq), low = V(K1.x + 2 * Math.sin(yF2), eyY - 2 * Math.tan(28 / 57.3), K1.z + 2 * Math.cos(yF2)), sky = V(e0.x + 2.4, e0.y + 2.4, e0.z + 2.5);
    x.gaze(loc(0.1, 0.05, 0.7), 0.9 * (1 - stand)).gaze([e0.x + 1.5, e0.y - 0.1, e0.z + 2], at(t, 2.2, 2.6) * (1 - look)).gaze(sky, look * (1 - dn)).gaze(low, dn, { head: 1 }).eyes({ pitch: 13 * dn });
    x.head({ yaw: 1.2 * wob(t * 0.5, 5) + 13 * ear1 * (1 - dn) + 7 * ear2 * (1 - dn), roll: 1.2 * wob(t * 0.36, 11) + (13 * ear1 - 24 * ear2) * (1 - dn) }); // 猴子的耳朵长死在头上：转头，把一只耳朵朝天送过去，再换另一只
    x.shiver(0.5 * (0.5 + 0.5 * hug) * (1 - 0.75 * win(t, L.at - 0.1, 6.4, 0.3)) * (1 - 0.6 * dn));
    x.mood('盼', 0.65 * look * (1 - dn)).expr({ browIn: 0.75 * hug, smile: -0.32 * hug, blink: Math.max(blink(t, 2.50, 0.2), blink(t, L.end + 0.75, 0.2), blink(t, 6.2, 0.22), blink(t, 7.02, 0.16), blink(t, 8.7, 0.3)) }).expr({ lid: 0.18 + 0.30 * at(t, 8.15, 8.9, 'io') }, at(t, 8.1, 8.15)); // 先看清脚下什么也没有，眼皮才垂下来
    c.say(x, '小猴'); if (lip > 0) x.expr({ open: 0.05 + 0.05 * Math.sin(t * 60) * lip, smile: -0.35 * lip }); if (wait > 0 && dn < 1) x.expr({ open: 0.07 * wait * (1 - dn) });
    x.u('uPale', 0xb88654); // 肚子上那片浅黄在蓝光里像穿了件小背心：压成毛色
    // 草毯：他够得着的那一角先是翘着的，拍下去就服帖了
    c.fx('tanzi', { over: { c: P.toArray(), r: [0.48, 0.64, 0.66], yaw: YW }, size: [1.22, 1.0], shift: [lerp(-0.16, -0.02, at(t, 0.0, 0.7, 'io')) + 0.012 * pat, -0.16], lift: lerp(0.10, 0.05, at(t, 0.3, 1.05)), k: 1, frost: 0.22 });
    // —— 镜头：贴着雪地靠过去，3.2 秒到胸像，5 秒脸占半个画面，停住陪他等；他一低头，跟着往下
    const FV = 22, hh = kf(t, [[-0.4, 1.86], [1.2, 1.80, 'lin'], [4.5, 0.72, 'io'], [6.5, 0.70, 'lin'], [7.7, 1.02, 'io'], [9.2, 0.98, 'lin']]), d = hh / (2 * Math.tan((FV * Math.PI) / 360)), az = kf(t, [[-0.4, 16], [1.3, 17, 'lin'], [3.2, 24, 'io'], [9.2, 27, 'lin']]) / 57.3, cy = kf(t, [[-0.4, 0.60], [1.2, 0.58, 'lin'], [4.5, 0.70, 'io'], [6.5, 0.69, 'lin'], [7.7, 0.36, 'io'], [9.2, 0.34, 'lin']]), off = kf(t, [[-0.4, 1.72], [1.2, 1.42, 'lin'], [4.2, 0.27, 'io'], [6.5, 0.26, 'lin'], [7.7, 0.28, 'io'], [9.2, 0.22, 'lin']]), el = kf(t, [[-0.4, 0.24], [1.3, 0.21, 'lin'], [3.2, 0.02, 'io'], [6.5, -0.02, 'lin'], [7.7, 0.20, 'io']]);
    const G1 = s.height(K1.x, K1.z), LK = V(K1.x + off * Math.cos(az), G1 + cy, K1.z - off * Math.sin(az)); c.cam([LK.x + Math.sin(az) * d * Math.cos(el), LK.y + d * Math.sin(el), LK.z + Math.cos(az) * d * Math.cos(el)], LK, FV); c.clip(Math.max(0.5, d * 0.45), 900);
    if (t < 1.9) c.focus(loc(0.4, 0), 0.25); else c.focus(x.point('eye'), 0.45); c.shadow([P.x - 0.7 * at(t, 1.8, 3), P.y + 0.4, P.z + 0.2], 1.9);
    c.fx('a6_an', { p: [-3.5, 0.6, -10.7], s: [3.6, 7.0], k: 0.98, col: 0x0b1120 }); // 他望天的那条线上正好有一座石峰，单边挂着冷光，像一道探照灯：压成一块安静的山影。中心放得低、往上拉得长，贴着雪线那一截才盖得住；前头的雪和石头比它近，不受影响
    // —— 光：同一个夜。背后一道冷边；马肚子那点光从右边扫到他半张脸上，跟着马的呼吸一明一暗
    night(c, { at: [x], deep: [0.2, 0, -1], right: [1, 0, 0.2], lights: [1], face: 0, lv: 1.1, hero: 0 });
    c.light(2, loc(-0.10, 2.0, 0.95), 0xa8ccff, (3.0 + 2.2 * g) * (1 - at(t, 2.8, 3.6)), 4.2); c.light(3, [K1.x + 0.75, G1 + 0.72, K1.z + 0.55], 0xa8d4ff, (0.45 + 1.3 * g) * at(t, 1.8, 2.5), 2.6); // 二号给一大家子，三号给他
  },
  // 6-5 动作单（10.5 秒，五个机位）
  // 0.00 悟空站在殿中央，低机位仰拍；0.28 眼睛先起、头跟着抬，说“这些灯”
  // 1.78 切：他看见的。一盏一盏过去，每根柄上一小截断口；看点落在 2.8 秒右边那盏淡青的灯
  // 3.08 切：越过他的肩推向御座。“朕，只管亮的地方。”珠子一颗没动，人也没动
  // 5.74 切：悟空，平视。“暗的地方呢？”哑的，平的，没有质问。眉心收着，眼睑压低；说完嘴闭上，还盯着他
  // 7.32 切：风来，珠帘往画面右边掀开；7.84 他眨了一下眼，眼睛看着别处；8.10“是朕……”；说完嘴还张着
  // 9.11 风停，9.57 珠帘落回来遮住脸，剩一点余晃。该响的扣子没有响
  '6-5': (t, u, c) => {
    const L1 = c.line(0), L2 = c.line(1), L3 = c.line(2), L4 = c.line(3), cB = 1.78, cC = L1.end + 0.14, cD = L2.end + 0.26, cE = L3.end + 0.18, sh = t < cB ? 0 : t < cC ? 1 : t < cD ? 2 : t < cE ? 3 : 4;
    const s = c.set('lingxiao', { cut: 1, near: sh === 1 ? 1 : 0, halo: sh === 1 ? 1.6 : 0.9, lampK: sh === 1 ? 1.5 : sh === 3 ? 0.85 : 1.2, seatLamp: sh === 1 ? 0 : 0.8, glow: sh === 1 ? 0.02 : sh === 2 || sh === 4 ? 0.45 : 0.8, treeK: 0.01, tree: 0, cone: 0 }), A = s.anchors; c.look(DUSKY); c.mirror(0, 1); if (sh !== 1) { c.key({ int: [0.50, 0, 0.36, 0.26, 0.28][sh] }); c.hemi({ int: [0.44, 0, 0.22, 0.20, 0.20][sh] }); } if (sh === 2 || sh === 4) c.post({ con: 1.2, vig: 0.52 }); // 玉帝身后的墙往下沉一点，亮只亮在他脸上
    // —— 悟空：站在殿中央，头一回从底下往上看。手垂着，还松松捏着那一点空
    const W = A.wukongLow, w = wu(c); idle(w.pose('stand'), t, 0.4); w.at(W.x, W.y, W.z).turn(172).alive(1); w.arm('R', { p: [0.24, -0.84, 0.20], hand: 'pinchShut' }).arm('L', { p: [0.24, -0.86, 0.12], hand: 'relax' });
    w.mood('平静').mood('心疼', 0.22).expr({ smile: -0.55, brow: 0.3, browIn: 0.7, wide: sh === 3 ? 0.3 : 0.2, blink: Math.max(blink(t, 0.34, 0.2), blink(t, cD + 0.12, 0.2)) }).tail({ lift: 0, curl: 60, side: -20 }); w.u('uEye', 0.18); if (sh === 3) { const af = at(t, L3.end - 0.04, L3.end + 0.14); w.mood('平静').expr({ brow: -0.38, browIn: 0.75, innerUp: 0, lid: 0.20, squint: 0.28, wide: 0, smile: -0.82, teeth: 0, press: 0.2 + 0.6 * af, chin: 4 }).hide('teethU', 'teethD'); } // 压着问的：眉心收紧，眼睑压低，盯着他；说完嘴闭上
    const up = at(t, 0.28, 1.05, 'io') * (1 - at(t, cC - 0.3, cC + 0.3)), e0 = w.point('eye').clone();
    // —— 玉帝：前半场隔着珠子，一动不动；后半场风来，帘子开了，里头只是个很累的人，眼睛看着别处
    const y = c.actor('yudi').at(A.throne), open = kf(t, [[cE - 0.05, 0], [cE + 0.75, 0.42, 'io'], [L4.end + 0.32, 0.38, 'lin'], [L4.end + 0.78, 0, 'in']]), gust = win(t, cE - 0.05, cE + 0.5, 0.2, 0.3), settle = t > L4.end + 0.76 ? Math.exp(-(t - L4.end - 0.76) * 3.2) : 0, yn = y.point('eye').clone();
    y.mood('倦', sh === 4 ? 1 : 0.6).curtain(sh < 4 ? { calm: 1, sway: 0.03 } : { open, side: 1, sway: 0.05 + 0.10 * gust + 0.18 * settle, gust: 0.07 * gust });
    if (sh < 4) y.gaze(e0, 0.5); else y.gaze([yn.x + 2.6, yn.y - 1.5, yn.z + 3.0], 1, { head: 0.3 }).head({ pitch: 5 + 3 * at(t, L4.end, L4.end + 1), yaw: 0, roll: -2 }).expr({ wide: 0.45, blink: blink(t, cE + 0.52, 0.3) });
    w.gaze([e0.x + lerp(-0.6, 1.0, at(t, 0.9, 1.75, 'io')), e0.y + 5, e0.z - 5.5], up).gaze(yn, 1 - up); c.say(w, '悟空', sh === 3 ? 0.30 : 0.4); c.say(y, '玉帝', sh === 4 ? 0.28 : 0.6); if (sh === 4) y.hide('teethU', 'teethD'); /* 嘴只开一条缝，牙在缝里是几块碎白片：收进暗处 */ if (sh === 4 && t > L4.end - 0.06) y.expr({ open: 0.09 * (1 - 0.35 * at(t, L4.end + 0.8, c.dur)) }); // 嘴还张着，没有下文了
    if (sh === 0) { // 低机位仰着拍他：满殿的灯都在他头顶上，他的脸慢慢抬起来
      const hd = w.point('handR').clone(), rise = at(t, 0.30, 0.98, 'io'); c.cam(V(hd.x + 0.10, hd.y - 0.16, hd.z - 1.30).lerp(V(e0.x + 0.92, e0.y - 0.34, e0.z - 1.75), rise), V(hd.x + 0.02, hd.y - 0.02, hd.z).lerp(V(e0.x + 0.16, e0.y + 0.13, e0.z), rise), lerp(17, lerp(29, 27, at(t, 0, cB, 'lin')), rise)); c.focus(rise < 0.5 ? hd : e0, 0.5); c.light(1, [hd.x - 0.45, hd.y + 0.25, hd.z - 0.55], 0xfff0da, 0.9 * (1 - rise), 1.6); c.light(0, [e0.x + 0.6, e0.y + 1.3, e0.z - 1.1], 0xfff2de, 2.6, 4); c.shadow([W.x, 0.8, W.z], 1.8);
    } else if (sh === 1) { // 他看见的：一盏一盏过去，每根柄上都有一小截折断的枝
      const q = s.cams['6-5'], k = at(t, cB - 0.2, cC + 0.3, 'lin'), p0 = V(...q.deng.p), p1 = V(...q.deng2.p), l0 = V(...q.deng.l), l1 = V(...q.deng2.l); c.cam(p0.lerp(p1, k), l0.add(V(0.62, 0.25, 0)).lerp(l1.add(V(-0.02, 0.30, 0)), at(t, cB, cC - 0.25, 'io')), 15); c.focus(s.NEAR, 0.4); c.key({ int: 0.05 }); c.fill({ int: 0.03, col: 0x8fa4d8 }); c.hemi({ int: 0.035, sky: 0x7f98d8, gnd: 0x2a2438 }); c.look({ env: { k: 0.01 } }); c.fog({ col: 0x070d22, dens: 0.07 }); c.post({ exposure: 0.86, con: 1.22, vig: 0.46, bloom: 0.42, sat: 1.14 });
      s.lampsKit.at(-1).items.forEach((o, i) => { const p = V(...o.p), z = onScreen(c, p), r = o.s / p.distanceTo(c.stage.camPos) / Math.tan(7.5 / 57.3) * 360; if (Math.abs(z.x) < 1.25 && Math.abs(z.y) < 1.6 && z.z < 1 && r > 14) c.fx('lidian', { key: 'he' + i, p, col: 0xffcf8c, k: 0.62, px: 1.5 * r, top: true }); }); // 每盏灯里头那粒核：亮在肉里，边上才是皮
      s.lampsKit.at(-1).mats.body.uniforms.uWarm.value = 1; // 枝和叶也被自己那盏灯照亮
      c.shadow([0, 2, -2], 9); // 殿里沉到暗处，灯才像灯
    } else if (sh === 2) { // 越过他的肩：高处那个人答了一句。珠子一颗也没有动
      const k = at(t, cC - 0.5, L2.at + 1.5, 'io'); c.cam(V(e0.x + 0.55, e0.y - 0.10, e0.z + 1.9).lerp(V(e0.x + 0.62, e0.y - 0.02, e0.z + 1.0), k), V(-0.18, yn.y - 0.20, yn.z).lerp(V(-0.02, yn.y - 0.05, yn.z), k), lerp(8.4, 3.9, k)); c.focus(yn, 0.45); c.shadow([0, 3, -7.5], 2.6);
    } else if (sh === 3) { c.cam([e0.x + 0.50, e0.y - 0.16, e0.z - 1.75], [e0.x + 0.10, e0.y + 0.03, e0.z], lerp(22, 20.5, at(t, cD, cE, 'lin'))); c.focus(e0, 0.6); c.light(0, [e0.x + 0.9, e0.y + 0.8, e0.z - 1.0], 0xfff2de, 3.0, 4); c.fog({ col: 0x4a4a58 }); c.post({ con: 1.2, vig: 0.5 }); c.shadow([W.x, 0.8, W.z], 1.8);
    } else { c.cam([yn.x + 0.95, yn.y - 0.30, yn.z + 3.6], [yn.x - 0.04, yn.y - 0.01, yn.z], lerp(9.6, 7.8, at(t, cE, c.dur, 'io'))); c.focus(yn, 0.6); c.shadow([0, 3, -7.5], 1.6); }
    if (sh === 2 || sh === 4) { c.light(0, [yn.x + 1.0, yn.y + 0.25, yn.z + 1.3], 0xffe2b8, sh === 4 ? 2.6 : 2.4, 2.2); c.light(1, [yn.x - 0.4, yn.y - 0.7, yn.z + 0.8], 0xffe9cc, 0.5, 3); }
    c.wind(0.8, 0.05, 0.4, 0.3 + 1.2 * gust);
  },
};
