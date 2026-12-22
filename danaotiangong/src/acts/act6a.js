// 第六幕（上）　这儿高：6-1 至 6-5。笑停在 6-1 的第 6 秒；从那一刻起，所有人的动作量只剩平时的三分之一
import * as THREE from 'three';
import { V, at, kf, hit, win, lerp, clamp, smooth, wob, hash, path } from '../lib/util.js';
import { defineFx } from '../engine/registry.js';
import { fx } from '../engine/mat.js';
import { worlds } from '../sets/kit/lamp.js';
import { pitGeo } from '../sets/kit/yinhe.js';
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
import { wk, taibai, kid, wave, CUP, WAVE_STOP, huiA, idle, blink, onScreen, cv, mixCam, bareHands, night } from './common.js';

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

/** 太阳熄了以后留在原地的一小圈冷雾：没有芯，中间是空的。{ p, r 半径, k 浓淡, t } */
defineFx('a6_lengwu', () => {
  const m = fx({ side: THREE.DoubleSide, fog: 0, uniforms: { uT: { value: 0 }, uO: { value: 0 } }, decl: 'uniform float uT,uO;',
    fs: 'vec2 q=vUv*2.-1.; float r=length(q), n=fbm3(vec3(q*2.1,uT*.13)), e=fbm3(vec3(q*4.3+7.,uT*.21)); float ring=exp(-pow(max(abs(r-(.34+.32*uO)-(n-.5)*.42),0.)*(5.6-2.4*uO),2.)); float a0=(ring*smoothstep(.22,.75,e+.25*n)+.04*exp(-r*r*5.))*smoothstep(1.,.45,r); col=vec3(.42,.60,.86)*a0; a=1.;' }), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; q.renderOrder = 8;
  return { root: q, set({ p, r = 5, k = 1, t = 0 }, c) { q.visible = k > 0.003; q.position.set(...(p.toArray?.() ?? p)); q.lookAt(c.stage.camPos); q.scale.setScalar(r * (1.5 - 0.35 * k)); m.uniforms.uT.value = t; m.uniforms.uO.value = 1 - k; m.uniforms.uK.value = 0.12 * k; } };
});

/** 远景背后的夜天：从山脚往上由浅到深的墨蓝，山才有一整块连着的剪影。立在镜头前 d 米处。{ d, k, stars } */
defineFx('a6_yetian', () => {
  const m = fx({ add: false, transparent: false, depthWrite: false, side: THREE.DoubleSide, fog: 0, uniforms: { uS: { value: 1 } }, decl: 'uniform float uS;',
    fs: `vec2 q=vUv*2.-1.; float n=fbm3(vec3(q.x*1.3,q.y*2.1,3.)), y=q.y+.16*(n-.5); vec3 lo=vec3(.030,.058,.128), mi=vec3(.0135,.028,.070), hi=vec3(.0048,.0118,.030); float g=exp(-pow(max(abs(y+.24)*1.55,.0001),1.6)); col=mix(hi,mi,smoothstep(.95,.05,y)); col=mix(col,lo,g*exp(-q.x*q.x*1.1)*(.75+.5*n)); col*=smoothstep(-1.15,-.35,q.y)*.75+.25;
      vec2 sc=vUv*vec2(150.,68.), ci=floor(sc), cf=fract(sc)-.5; float h=h21(ci+3.7), hh=h21(ci*1.7+9.); vec2 o=vec2(h21(ci+21.),h21(ci+47.))*.6-.3; float d=length(cf-o); col+=vec3(.55,.7,1.)*uS*step(.955,h)*(.05+.22*hh*hh)*smoothstep(.10,.0,d)*smoothstep(-.35,.25,q.y); a=1.;` }), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; q.renderOrder = -900;
  return { root: q, set({ d = 1200, k = 1, stars = 1, fov = 45 }, c) { const st = c.stage, f = st.camLook.clone().sub(st.camPos).normalize(), h = d * Math.tan((fov * Math.PI) / 360) * 1.08; q.position.copy(st.camPos).addScaledVector(f, d); q.lookAt(st.camPos); q.scale.set(h * 2.25, h, 1); m.uniforms.uK.value = k; m.uniforms.uS.value = stars; } };
});

/** 第六幕的殿内：比前五幕压下来一档，灯河更亮，人才站得住（与下半幕一致） */
const DUSKY = { hemi: { int: 0.95 }, key: { int: 1.1, shadow: 0.7 }, fill: { int: 0.2 }, env: { k: 0.4 }, post: { exposure: 1.05, con: 1.16 } };
/** 悟空：手和尾巴都要露出来 */
const wu = (c, id) => bareHands(wk(c, id)).alive(0);

/** 两个看点之间转头：按方向插值，不按位置，近的看点和几百米外的看点之间才不会猛地一甩 */
const turnTo = (p, a, b, k) => { const u = V(...a.toArray()).sub(p).normalize(), v = V(...b.toArray()).sub(p).normalize(); return u.lerp(v, k).normalize().multiplyScalar(10).add(p); };
/** 镜内硬切的头一帧：清掉上一帧的画面，运动模糊才不会把两个机位糊在一起 */
const cutHere = (c, t, T) => { if (t >= T && t <= T + 0.045) c.stage.post.hasPrev = false; };

/** 拢嘴的左手：姿势写在 common.js，6-1 与 8-7 同一份 */
export { CUP };

export default {
  // 6-1 动作单（9 秒，一口气）
  // 0.00 一路笑着上来的，弯着腰拍腿，还在喘；0.86 蹦起来转身；1.38 落地，两臂还张着——整个宇宙。眼睛亮了
  // 1.80“这儿高。”；2.40 目光从天上落到右下方，家在那边；2.66 举手，3.14 开始挥，三次半
  // 4.36 左手拢到嘴边；5.65 气已经吸满，嘴张开要喊
  // 6.00 手停在半空，镜头同一帧停死。表情不换：笑还挂着，眼里的光还亮着。6–9 秒只有风在动他的耳毛、翎子、飘带
  '6-1': (t, u, c) => {
    const STOP = 6.0, T = Math.min(t, STOP), L = c.line(0), s = c.set('lingxiao', { cut: 1, lampK: 1.7, halo: 1.5, tree: 1, cone: 1 }), W = s.anchors.sill, H = huiA([W.x, W.y, W.z], Math.PI); c.look(DUSKY);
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
    w.gaze(SKY, at(T, 0.96, 1.2)).gaze(HOME, at(T, 2.40, 2.72)); w.head({ pitch: -24 * lau + 3 * pant * lau, yaw: 0, roll: 6 * lau - 4 * a * wav }); w.tail({ lift: 55, curl: 120, side: 16 * Math.sin(T * 6) * (1 - at(T, STOP - 0.3, STOP)) }, at(T, J1, 2)); w.u('uEye', lerp(0.12, 0.24, at(T, 1.35, 1.8)));
    // —— 镜头：身前 → 他一转身，退到背后，把整个宇宙让出来 → 甩过他身侧、绕出窗外，落在挥A。末了那点蹭动和手一起停死
    const end = Math.atan2(H.p[0] - W.x, H.p[2] - W.z), r1 = Math.hypot(H.p[0] - W.x, H.p[2] - W.z), k1 = at(T, 0.62, 1.72, 'io'), q = 0.95 * at(T, 1.78, 3.5, 'io') + 0.05 * clamp((T - 2.8) / (STOP - 2.8)), mix = (A, B, C) => lerp(lerp(A, B, k1), C, q);
    const az = mix(0.62, 0.44, end), r = mix(2.15, 4.7, r1); c.cam([W.x + Math.sin(az) * r, mix(W.y + 1.10, W.y + 1.00, H.p[1]), W.z + Math.cos(az) * r], [mix(W.x + 0.20, W.x + 0.42, H.l[0]), mix(W.y + 1.08, W.y + 1.72, H.l[1]), W.z], mix(27, 40, H.fov)); c.clip(0.1, 3000);
    const out = k1 * (1 - at(T, 2.0, 2.7)); c.focus(w.point('eye'), lerp(0.55, 0.05, out));
    // —— 光：殿里的灯压半档，人才从那片灯河前头站出来；脸由窗外那一片星光照亮
    c.key({ dir: [0.55, 0.6, 0.75], col: 0xfff0d8, int: lerp(2.3, 1.1, at(T, 2.2, 3.4)) }); c.fill({ dir: [0.3, 0.2, -1], col: 0xcfdcff, int: 0.8 * at(T, 1, 2) + 0.2 }); c.rim({ col: 0xfff0d4, int: 1.5, dir: [0.2, 0.5, -1], p: 2.6 });
    c.light(0, [W.x - 1.6, W.y + 2.3, W.z - 2.2], 0xfff2de, 9 * at(T, 1.0, 2.6), 7); c.shadow([W.x, W.y + 0.9, W.z], 1.8);
    { const q2 = at(T, 2.2, 3.4); c.hemi({ int: lerp(0.95, 0.62, q2) }); c.look({ env: { k: lerp(0.4, 0.26, q2) } }); c.post({ con: 1.2, hiTint: [0.03, 0.012, -0.03] }); }
    c.wind(-0.7, 0.05, 0.75, lerp(0.8, 1.35, at(t, STOP - 0.5, STOP + 1.2)));
  },
  // 6-2 动作单（7.3 秒，目光飞出去。只飞一次线，别处都是硬切）
  // 0.00 硬切东海：冰上龙王盘成一团，两爪合拢，托着一颗蓝水球（6-7 救回来的就是它），水光映在下巴上；0.40 打个哆嗦；0.62 抬起头，往上找
  // 1.22 硬切：他乱吐的一颗核漂在黑里，底下一座小村，黑的，屋顶结着霜；远处还有好几颗，一样
  // 2.36 线起，X2 换景藏在最密的一格；3.12 急刹，停死——正是 1-1 第 0.3 秒那个远景。山还在，桥还在，灯不在了
  // 原来太阳的地方剩一小圈冷雾，3.4 起散，4.9 散尽；5.00“灯呢？”（画外，很小）
  '6-2': (t, u, c) => {
    const X1 = 1.22, X2 = 2.72, STOP = 3.12, L = c.line(0), rush = at(t, 2.36, X2, 'in') * (1 - at(t, X2, STOP));
    if (t < X1) {
      // —— 东海。冻成一圈灰白的冰环，海没了；最后一颗水球在他手里
      const cold1 = win(t, 0.38, 0.72, 0.08, 0.16), jit = (a, b) => Math.sin(t * a + b) * Math.sin(t * a * 0.37 + b) * cold1, up = at(t, 0.60, 0.98, 'io'), lw = c.actor('longwang').at(0.012 * jit(83, 0), 6.45, 151.95).face(24).huddle(1).mood('护着'), sc = lw.point('scoop').clone();
      lw.gaze(sc, 0.8 * (1 - up)).gaze(V(-9, 26, 190), up, { head: 0.55 }).head({ pitch: -4 + 3 * jit(71, 1), yaw: 4, roll: 5 * (1 - up) + 4 * jit(90, 2) }).expr({ blink: Math.max(cold1 * 0.9, blink(t, 0.98, 0.14)) });
      c.set('longgong', { ring: 1, pillar: 0, perch: true, wave: 1.2, near: true, nearGo: 0, heroes: [[sc.x, sc.y + 0.02, sc.z, 0.2]] });
      const k = 1 - Math.exp(-Math.max(0, t + 0.12) * 5.5), q = V(1.9, 8.3, 158.2).lerp(V(1.02, 7.56, 155.35), k); c.cam(q, [0.08, lerp(7.9, 8.06, k), 152], lerp(34, 25.6, k), 0); c.clip(0.1, 6000);
      c.key({ dir: [-0.55, 0.62, -0.38], int: 2.4 }).rim({ col: 0xbfeef8, int: 1.2, p: 2.6 }).fill({ dir: [0.6, 0.2, 0.8], col: 0x2c4a60, int: 0.35 }).shadow([0, 8, 152], 4);
      c.light(0, [sc.x + 0.04, sc.y + 0.26, sc.z + 0.12], 0x58c4f4, 2.0 * (1 - 0.25 * cold1), 2.4).light(1, [2.2, 9, 154.5], 0xa8d4e8, 9); c.focus(lw.point('eye'), 0.3); c.post({ sat: 0.95, exposure: 0.95, mblur: 0.5 });
      c.fx('lidian', { p: [sc.x + 0.03, sc.y + 0.03, sc.z + 0.24], col: 0x2f9cf0, k: 1.5 * (1 - 0.2 * cold1), px: 110, top: true }); // 水球自己含着一点蓝光
      c.fx('motes', { pos: [0, 8, 153], area: [8, 5, 8], n: 140, k: 0.6, col: 0xcfe4f0 });
    } else if (t < X2) {
      // —— 他吐掉的核。每一颗底下都有一座黑掉的小村，屋顶上的霜是唯一看得见的东西
      c.set('taohe'); const q = t - X1, go = at(t, 2.34, X2 + 0.05, 'in'), J1 = [-0.45, 1.75, -19.2], J2 = [4.6, 2.9, -40]; c.fx('a6_hejia', { list: [J1, J2], t });
      const eye = V(0.55 - 0.10 * q, 1.30 + 0.05 * q, -13.6 - 0.42 * q - 26 * go), look = turnTo(eye, V(J1[0] + 0.35, J1[1] - 0.86, J1[2]), V(4, 0.8, -90), at(t, 2.2, 2.6, 'io')); c.cam(eye, look, lerp(39, 56, go), 0); c.clip(0.1, 900);
      c.post({ mblur: 0.7, radial: 0.05 * rush, radialC: [0.56, 0.44], exposure: 2.6 });
    } else {
      // —— 到了。急刹。机位就是 1-1 开头那个远景，一毫米不差：那时候山顶上有一颗小太阳
      const s = c.set('huaguo', { mode: 'frost', mist: 0.12, near: false, petals: 0 }), M = mixCam({ p: [-98, -4, 47], l: [0, -6, -25], fov: 46 }, { p: [-62, 3, 34], l: [-7, -1.5, -18], fov: 45 }, at(0.3, -0.2, 1.9, 'out')), P = V(...M.p), D = V(...M.l), br = 1 - Math.exp(-Math.max(0, t - X2) * 9), k = t > STOP ? 1 : br / (1 - Math.exp(-(STOP - X2) * 9));
      const f = D.clone().sub(P).normalize(); c.cam(P.clone().addScaledVector(f, -420 * (1 - k)), D, lerp(58, M.fov, k)); c.clip(2, 2000); c.shadow([2, -25, -5], 62);
      const see = at(t, STOP - 0.15, STOP + 1.1); // 眼睛慢慢适应了黑，山才浮出来
      night(c, { wide: true, lv: lerp(0.35, 1, see), deep: f.toArray() });
      c.fx('a6_yetian', { d: 1500, k: lerp(0.45, 1, see), fov: lerp(60, M.fov, k) }); // 天比山亮一点，山就是一整块连着的影子
      c.rim({ int: 0.10 }).key({ int: 0.30 * lerp(0.3, 1, see) }); // 通体的细边收掉，只留三处柔的冷光：最高的尖峰、石桥、瀑布口
      const r = V().crossVectors(f, V(0, 1, 0)).normalize(), uu = V().crossVectors(r, f), ray = (x, y, d) => P.clone().addScaledVector(f, d).addScaledVector(r, x * d * 0.93).addScaledVector(uu, y * d * 0.4245);
      c.light(0, ray(-0.40, 0.92, 104), 0x9cc4ff, 260 * see, 60).light(1, ray(-0.06, -0.10, 74), 0x9cc4ff, 130 * see, 40).light(2, ray(0.04, 0.34, 88), 0xa8d4ff, 150 * see, 40);
      c.fx('a6_lengwu', { p: s.anchors.sun, r: 9, k: at(t, STOP - 0.2, STOP + 0.4) * (1 - at(t, STOP + 0.5, L.at - 0.05, 'io')), t });
      c.post({ mblur: t < STOP ? 0.7 : 0, radial: 0.05 * rush, radialC: [0.56, 0.44] });
    }
    // —— 线：只有这一次
    if (t > 2.3 && t < STOP) { const st = c.stage, d = st.camLook.clone().sub(st.camPos).normalize(); c.fx('a6_xiansu', { p: st.camPos, d, run: 60 * t, len: 9 + 16 * rush, k: 0.8 * rush * rush }); }
  },
  // 6-3 动作单（5.5 秒，一个机位，一次移焦）
  // 0.00 太白仰头看着那只停在半空的手；0.90“大圣，”；1.75 眼睛先落下来，“那颗桃……”，头跟着低。帽子歪着，手没有抬
  // 2.96 焦点离开他的脸，画框一起收向那只手，4.00 停稳。拇指和食指张着，正好一颗桃的宽
  // 4.05 两根手指自己合拢，慢，不抖；4.72 捏住了，什么也没有。之后不动
  '6-3': (t, u, c) => {
    const L = c.line(0), F0 = L.end - 0.05, F1 = F0 + 0.65, N0 = 4.05, N1 = 4.72, s = c.set('lingxiao', { cut: 1, lampK: 1.4, treeK: 0.42, tree: 0.5 }), W = s.anchors.sill, T = V(-0.46, s.anchors.taibaiBack.y, -20.75); c.look(DUSKY);
    // —— 悟空：还是那个姿势，一动没动。只有手掌不知什么时候侧过来了，五指松着，拇指和食指之间正好是一颗桃的宽
    const w = wu(c).at(W).floor(W.y).turn(180).pose('stand').mood('平静'), n = at(t, N0, N1, 'io5'), OPEN = [6, 2, 2, 12, 24, 34, 42, 8], SHUT = [28, 28, 20, 46, 62, 40, 48, 8];
    wave(w, { cup: 0, up: 1, a: WAVE_STOP }); w.arm('R', { p: [0.34, 0.76, 0.16], pole: [1, -0.1, 0], fingers: [-0.18, 1, 0.12], palm: [-0.92, 0.05, 0.38], hand: OPEN }).hand('R', SHUT, n).arm('L', { p: [0.24, -0.84, 0.16], hand: 'relax' }).tail({ lift: -50, curl: 20, side: -10 });
    // —— 太白：看着那只手，叫了他一声。话到“桃”字，眼睛先落下去，头才跟着低。帽子歪着，手没有抬
    const m = taibai(c).at(T).turn(46), down = at(t, L.at + 1.05, L.end + 0.7, 'io'), hand = w.point('handR');
    m.hang(1.0 * down).mood('难过', 0.45 + 0.55 * down).gaze(hand, 1 - at(t, L.at + 0.85, L.at + 1.35), { head: 0.42, chest: 0.05 }).gaze(V(T.x + 0.55, T.y + 0.1, T.z + 0.95), at(t, L.at + 0.85, L.at + 1.4), { head: 0.35 }).expr({ blink: Math.max(blink(t, 0.42, 0.2), blink(t, L.at + 1.0, 0.24)) }); m.hat?.(0.6 + 0.12 * down); idle(m, t, 0.5); c.say(m, '太白金星', 0.65, 0.5);
    // —— 机位钉死。焦点从他脸上移到那只手，画框同时慢慢收过去，手停在右三分，他低着的头化在左边；手指动的时候画框已经不动了
    const P = V(0.05, 2.12, -17.1), z = at(t, F0 + 0.05, 4.0, 'io'), A = V(-0.03, 2.12 + 5 * Math.tan(0.372), -22.1), B = V(hand.x - 0.13, hand.y - 0.005, hand.z); c.cam(P, A.lerp(B, z), lerp(9.6, 4.1, z)); c.clip(0.1, 3000);
    const f0 = P.distanceTo(m.point('eye')), f1 = P.distanceTo(hand); c.focus(lerp(f0, f1, at(t, F0, F1, 'io')), 2.0);
    // —— 光：他背着窗外的星光，脸从下面补一点，眼睛才看得见；那只手的边要亮
    c.key({ dir: [-0.5, 0.75, 0.6], col: 0xfff2de, int: 1.3 }); c.hemi({ int: 0.6 }); c.rim({ col: 0xbcd0ff, int: 1.6, dir: [0.5, 0.4, -1], p: 2.4 }); c.light(0, [T.x + 0.75, T.y + 1.05, T.z + 0.75], 0xffe9cc, 1.0, 3); c.light(1, [hand.x - 0.7, hand.y + 0.1, hand.z + 0.7], 0xfff0da, 1.7, 2.2); c.shadow([T.x + 0.3, T.y + 1.7, T.z - 1], 1.9); c.wind(-0.7, 0.05, 0.75, 0.9);
  },
  // 6-4 动作单（8.5 秒，一个机位慢慢靠近）
  // 0.00 小猴跪在胖马身边，把唯一的草毯拽过来；0.62 按着毯角拍两下，掖实；1.40 往后一蹦缩回来，自己抱住自己
  // 1.95 胖马的光往下走，2.75 几乎灭了，停半秒——观众和小猴都在等——3.25 又慢慢亮起来
  // 2.6 他抬起头；3.20“大王，你还在吗？”和镜 1-2 一个字不差；4.80 问完，还仰着头等
  // 5.85 没有人答，头低下来看自己的脚；6.42 右脚抬起来往旁边挪开，7.04 落地；身子探过去，看看刚才踩着的地方有没有什么
  // 7.4 到末尾：就那么看着。画面里脸和脚都在
  '6-4': (t, u, c) => {
    const L = c.line(0), s = c.set('huaguo', { mode: 'frost', moteAt: [0.4, 0.9, 1.2] }), PX = 1.9, PZ = 0.2, P = V(PX, s.height(PX, PZ), PZ), YW = -28;
    // —— 胖马：一吸一呼，灯就一亮一暗。第三口气之后暗下去，暗得有点久——他会不会就不亮了——然后又慢慢回来
    const g = kf(t, [[-1, 0.30], [0.1, 0.80, 'io'], [1.15, 0.34, 'io'], [1.95, 0.70, 'io'], [2.75, 0.05, 'io'], [3.25, 0.05, 'lin'], [4.5, 0.72, 'io'], [5.9, 0.32, 'io'], [7.0, 0.74, 'io'], [8.6, 0.30, 'io']]), m = c.actor('pangma').at(P).face(YW).pose('side').mood('疲倦').pulse(t, 0.42, 0.0, 13); m.u('uGlow', g); m.glowK = g; m.lamp(c, 0, 1.6);
    c.fx('houqun', { mode: 'huddle', c: P.toArray(), yaw: YW, ground: s.height, gap: [318, 104], frost: 0.45 });
    // —— 小猴：把草毯的角掖进去，拍实；缩回来，抱住自己；抬头问；没有人答；低下头，挪一挪脚，看看踩到什么没有
    const back = at(t, 1.40, 1.96, 'io'), K0 = V(P.x - 0.98, 0, P.z - 0.42), K1 = V(P.x - 1.02, 0, P.z + 0.02), K = K0.clone().lerp(K1, back); const G = s.height(K.x, K.z); K.y = G + 0.10 * Math.sin(Math.PI * back); const x = kid(c).at(K).floor(G), pat = Math.max(0, Math.sin((t - 0.62) * 13)) * win(t, 0.62, 1.12, 0.08);
    const yaw0 = Math.atan2(P.x - K0.x, P.z + 0.15 - K0.z) * 57.3, yaw1 = -24, look = at(t, L.at - 0.62, L.at - 0.08, 'io'), dn = at(t, L.end + 1.05, L.end + 1.5, 'io'), M0 = L.end + 1.62, sh = at(t, M0, M0 + 0.62, 'io'), peek = at(t, M0 + 0.45, M0 + 0.95, 'io');
    x.turn(lerp(yaw0, yaw1, back)).pose('houCover').pose('houStand', back).mood('冷').shiver(0.55 * (0.4 + 0.6 * back) * (1 - 0.8 * win(t, L.at - 0.2, L.end + 1.0, 0.3)) * (1 - 0.7 * dn)).head({ yaw: 1.2 * wob(t * 0.5, 5), roll: 1.2 * wob(t * 0.36, 11) });
    for (const h of 'LR') x.arm(h, { p: [-0.24, h === 'L' ? -0.22 : -0.34, h === 'L' ? 0.44 : 0.36], pole: [0.8, -0.8, 0.1], fingers: [-0.85, 0.35, 0], palm: [0, 0, -1], hand: 'relax' }, back); 
    x.leg('L', { p: [0.03, 0, 0.02], pole: [0.3, 0, 1], foot: [0, 12] }, back).leg('R', { p: [0.04, 0, 0.05], pole: [0.3, 0, 1], foot: [0, 14] }, back);
    x.leg('R', { p: [lerp(0.04, 0.36, sh), 0.09 * Math.sin(Math.PI * clamp((t - M0) / 0.62)), lerp(0.05, 0.16, sh)], pole: [0.3 + 0.4 * sh, 0, 1], foot: [10 * Math.sin(Math.PI * clamp((t - M0) / 0.62)), 12 + 22 * sh] }, at(t, M0 - 0.05, M0));
    if (t > 2.3) x.lean([10 + 6 * peek, 3 * (1 - peek), -3 + 9 * peek]).spine([18 + 3 * peek, -4 - 6 * peek, 4]).hips([0.03 + 0.07 * at(t, M0 - 0.25, M0), -0.12 - 0.05 * peek, -0.05]);
    const e0 = x.point('eye').clone(), ft = V(K1.x + 0.05, G, K1.z + 0.62); x.gaze(V(P.x - 0.4, P.y + 0.45, P.z + 0.1), (1 - back) * 0.9).gaze([e0.x - 0.6, e0.y + 0.02, e0.z + 2], back * (1 - look)).gaze([e0.x - 1.7, e0.y + 2.6, e0.z + 3.4], look * (1 - dn)).gaze(ft, dn);
    x.mood('盼', 0.6 * look * (1 - dn)).expr({ blink: Math.max(blink(t, 2.42, 0.22), blink(t, L.end + 0.62, 0.26), blink(t, M0 + 0.2, 0.16)) }).tail({ side: -100, lift: -20 }); c.say(x, '小猴');
    // 草毯：他够得着的那一角先是翘着的，掖下去就服帖了
    c.fx('tanzi', { over: { c: P.toArray(), r: [0.64, 1.0, 0.84], yaw: YW }, size: [1.35, 1.5], shift: [lerp(-0.12, -0.42, at(t, 0.05, 0.95, 'io')) + 0.012 * pat, 0.12], lift: lerp(0.12, 0.06, at(t, 0.3, 1.05)), k: 1, frost: 0.45 });
    // —— 镜头：贴着雪地，极慢地靠过去。最后一格里既有他的脸，也有他的脚
    const F = V(K1.x, s.height(K1.x, K1.z), K1.z), q = at(t, -0.5, 5.6, 'io'); c.cam(V(F.x - 1.35, F.y + 1.05, F.z + 3.7).lerp(V(F.x - 0.75, F.y + 0.40, F.z + 2.45), q), V(F.x + 0.55, F.y + 0.44, F.z).lerp(V(F.x + 0.22, F.y + 0.40, F.z + 0.05), q), lerp(27, 24, q)); c.clip(0.72, 900); c.focus(x.point('eye'), 0.35); c.shadow([P.x - 0.7, P.y + 0.4, P.z + 0.1], 1.7);
    c.light(1, [F.x + 0.55, F.y + 0.42, F.z + 0.55], 0x9fd0ff, 0.75 * g + 0.04, 2.4); c.light(2, [F.x - 0.5, F.y + 0.62, F.z + 1.0], 0xbcd4f4, 0.62 + 0.2 * g, 2.6);
  },
  // 6-5 动作单（10.5 秒，五个机位）
  // 0.00 悟空站在殿中央，低机位仰拍；0.28 眼睛先起、头跟着抬，说“这些灯”
  // 1.78 切：他看见的。一盏一盏过去，每根柄上一小截断口；看点落在 2.8 秒右边那盏淡青的灯
  // 3.08 切：越过他的肩推向御座。“朕，只管亮的地方。”珠子一颗没动，人也没动
  // 5.74 切：悟空，平视。“暗的地方呢？”哑的，平的，没有质问
  // 7.32 切：风来，珠帘往画面右边掀开；7.84 他眨了一下眼，眼睛看着别处；8.10“是朕……”；说完嘴还张着
  // 9.11 风停，9.57 珠帘落回来遮住脸，剩一点余晃。该响的扣子没有响
  '6-5': (t, u, c) => {
    const L1 = c.line(0), L2 = c.line(1), L3 = c.line(2), L4 = c.line(3), cB = 1.78, cC = L1.end + 0.14, cD = L2.end + 0.26, cE = L3.end + 0.18, sh = t < cB ? 0 : t < cC ? 1 : t < cD ? 2 : t < cE ? 3 : 4; for (const T of [cB, cC, cD, cE]) cutHere(c, t, T);
    const s = c.set('lingxiao', { cut: 1, near: sh === 1 ? 1 : 0, halo: sh === 1 ? 0.7 : 0.9, lampK: sh === 1 ? 1.45 : 1.2, seatLamp: 0.8 }), A = s.anchors; c.look(DUSKY); c.mirror(0, 1); if (sh !== 1) { c.key({ int: sh === 4 ? 0.42 : 0.72 }); c.hemi({ int: sh === 4 ? 0.5 : 0.7 }); }
    // —— 悟空：站在殿中央，头一回从底下往上看。手垂着，还松松捏着那一点空
    const W = A.wukongLow, w = wu(c); idle(w.pose('stand'), t, 0.4); w.at(W.x, W.y, W.z).turn(172).alive(1); w.arm('R', { p: [0.24, -0.84, 0.20], hand: 'pinchShut' }).arm('L', { p: [0.24, -0.86, 0.12], hand: 'relax' });
    w.mood('平静').mood('心疼', 0.22).expr({ smile: -0.85, brow: 0.3, browIn: 0.7, wide: sh === 3 ? 0.3 : 0.2, blink: Math.max(blink(t, 0.34, 0.2), blink(t, cD + 0.12, 0.2)) }).tail({ lift: 0, curl: 60, side: -20 }); w.u('uEye', 0.18);
    const up = at(t, 0.28, 1.05, 'io') * (1 - at(t, cC - 0.3, cC + 0.3)), e0 = w.point('eye').clone();
    // —— 玉帝：前半场隔着珠子，一动不动；后半场风来，帘子开了，里头只是个很累的人，眼睛看着别处
    const y = c.actor('yudi').at(A.throne), open = kf(t, [[cE - 0.05, 0], [cE + 0.75, 0.42, 'io'], [L4.end + 0.32, 0.38, 'lin'], [L4.end + 0.78, 0, 'in']]), gust = win(t, cE - 0.05, cE + 0.5, 0.2, 0.3), settle = t > L4.end + 0.76 ? Math.exp(-(t - L4.end - 0.76) * 3.2) : 0, yn = y.point('eye').clone();
    y.mood('倦', sh === 4 ? 1 : 0.6).curtain(sh < 4 ? { calm: 1, sway: 0.03 } : { open, side: 1, sway: 0.05 + 0.10 * gust + 0.18 * settle, gust: 0.07 * gust });
    if (sh < 4) y.gaze(e0, 0.5); else y.gaze([yn.x + 2.6, yn.y - 1.5, yn.z + 3.0], 1, { head: 0.3 }).head({ pitch: 5 + 3 * at(t, L4.end, L4.end + 1), yaw: 0, roll: -2 }).expr({ wide: 0.45, blink: blink(t, cE + 0.52, 0.3) });
    w.gaze([e0.x + lerp(-0.6, 1.0, at(t, 0.9, 1.75, 'io')), e0.y + 5, e0.z - 5.5], up).gaze(yn, 1 - up); c.say(w, '悟空', 0.4); c.say(y, '玉帝', 0.6); if (sh === 4 && t > L4.end - 0.06) y.expr({ open: 0.20 * (1 - 0.35 * at(t, L4.end + 0.8, c.dur)) }); // 嘴还张着，没有下文了
    if (sh === 0) { // 低机位仰着拍他：满殿的灯都在他头顶上，他的脸慢慢抬起来
      c.cam([e0.x + 0.92, e0.y - 0.34, e0.z - 1.75], [e0.x + 0.16, e0.y + 0.13, e0.z], lerp(29, 27, at(t, 0, cB, 'lin'))); c.focus(e0, 0.5); c.light(0, [e0.x + 0.6, e0.y + 1.3, e0.z - 1.1], 0xfff2de, 2.6, 4); c.shadow([W.x, 0.8, W.z], 1.8);
    } else if (sh === 1) { // 他看见的：一盏一盏过去，每根柄上都有一小截折断的枝
      const q = s.cams['6-5'], k = at(t, cB - 0.2, cC + 0.3, 'lin'), p0 = V(...q.deng.p), p1 = V(...q.deng2.p), l0 = V(...q.deng.l), l1 = V(...q.deng2.l); c.cam(p0.lerp(p1, k), l0.add(V(0.62, 0.25, 0)).lerp(l1.add(V(-0.02, 0.30, 0)), at(t, cB, cC - 0.25, 'io')), 15); c.focus(s.NEAR, 0.4); c.post({ exposure: 0.74, con: 1.22 }); c.shadow([0, 2, -2], 9);
    } else if (sh === 2) { // 越过他的肩：高处那个人答了一句。珠子一颗也没有动
      const k = at(t, cC - 0.4, cD + 0.5, 'io'); c.cam(V(e0.x + 0.55, e0.y - 0.10, e0.z + 1.9).lerp(V(e0.x + 0.62, e0.y - 0.02, e0.z + 1.0), k), V(-0.42, yn.y - 0.45, yn.z).lerp(V(-0.10, yn.y - 0.20, yn.z), k), lerp(17, 9.5, k)); c.focus(yn, 0.45); c.shadow([0, 3, -7.5], 2.6);
    } else if (sh === 3) { c.cam([e0.x + 0.50, e0.y - 0.16, e0.z - 1.75], [e0.x + 0.10, e0.y + 0.03, e0.z], lerp(22, 20.5, at(t, cD, cE, 'lin'))); c.focus(e0, 0.6); c.light(0, [e0.x + 0.6, e0.y + 1.1, e0.z - 1.1], 0xfff2de, 2.2, 4); c.shadow([W.x, 0.8, W.z], 1.8);
    } else { c.cam([yn.x + 0.95, yn.y - 0.30, yn.z + 3.6], [yn.x - 0.04, yn.y - 0.01, yn.z], lerp(9.6, 7.8, at(t, cE, c.dur, 'io'))); c.focus(yn, 0.6); c.shadow([0, 3, -7.5], 1.6); }
    if (sh === 2 || sh === 4) { c.light(0, [yn.x + 1.0, yn.y + 0.25, yn.z + 1.3], 0xffe2b8, sh === 4 ? 2.0 : 1.5, 2.2); c.light(1, [yn.x - 0.4, yn.y - 0.7, yn.z + 0.8], 0xffe9cc, 0.5, 3); }
    c.wind(0.8, 0.05, 0.4, 0.3 + 1.2 * gust);
  },
};
