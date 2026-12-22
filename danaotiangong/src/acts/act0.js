// 序幕　点不亮的石头　0-1 至 0-4
import * as THREE from 'three';
import '../fx/index.js';
import '../sets/butian.js';
import '../sets/huaguo.js';
import '../cast/nvwa.js';
import '../cast/foshou.js';
import '../cast/wukong.js';
import '../cast/xiaohou.js';
import { defineFx } from '../engine/registry.js';
import { fx as fxMat, mesh } from '../engine/mat.js';
import { at, kf, clamp, lerp, V, hit, win, wob, hash, smooth } from '../lib/util.js';
import { cells } from '../sets/kit/wushi.js';
import { cragH, weave } from '../sets/kit/crag.js';
import { giggle, mixCam, cv, wk, sneeze, SNEEZE, blink } from './common.js';

/** 镜内换景的那一格：关掉运动模糊的历史，免得两个世界糊在一起 */
const cutHere = (c, t, T) => { if (t >= T && t - T < 1 / 20 && c.stage?.post) c.stage.post.hasPrev = false; };

// ———————————————————————————————— 小零件
const BILL = 'vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), u1=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);';
/** 石缝深处那盏灯：没有轮廓的一团光，中间烫、边上软，像有人用手拢着。c.fx('a0_deng', { pos, r 光团半径(米), k 亮度, core 芯的大小 }) */
defineFx('a0_deng', () => {
  const u = { uR: { value: 1 }, uB: { value: 1 }, uCo: { value: 1 } }, m = fxMat({ fog: 0, uniforms: u, vdecl: 'uniform float uR;', vs: `vec3 c0=(modelMatrix*vec4(0.,0.,0.,1.)).xyz; ${BILL} p=(rt*position.x+u1*position.y)*uR;`, decl: 'uniform float uB,uCo;',
    fs: `vec2 q=(vUv-.5)*2.; float r=length(q), an=atan(q.y,q.x+1e-5); vec2 d=q/max(r,1e-3); float n=vnoise(vec3(d*1.6,r*2.2-uTime*.22)), n2=vnoise(vec3(d*3.4+7.,r*3.-uTime*.35));
      float core=exp(-r*r*900./(uCo*uCo)), body=exp(-r*r*70./(uCo*uCo))*(.75+.5*n), halo=exp(-r*5.2)*(.7+.6*n2);
      col=(vec3(1.,.56,.24)*core*5.+vec3(1.,.27,.065)*body*1.15+vec3(1.,.195,.045)*halo*.16)*uB*(1.-smoothstep(.6,1.,r)); a=1.;` });
  const o = mesh(new THREE.PlaneGeometry(2, 2), m, { cast: false, receive: false, cull: false, order: 5 }), root = new THREE.Group(); root.add(o);
  return { root, set({ pos = [0, 0, 0], r = 1, k = 1, core = 1 } = {}) { root.position.copy(pos.isVector3 ? pos : V(...pos)); u.uR.value = r; u.uB.value = k; u.uCo.value = core; root.visible = k > 0.0005; } };
});

/**
 * 石缝的两壁（0-1）：和五行山同一套岩板劈理（kit/crag.js 的 cragH），同一种青黛石。每一壁是一张网：外立面 → 缝口 → 往里两米多慢慢合上。灯卡在半深处，前面的缝口被它勾边，后面的石壁被它照透。
 * 灯光自己算（点光没有影子，凸棱背面会漏光）；凹凸走解析梯度，近看不碎成方格。c.fx('a0_feng', { L 灯的位置, k 灯亮度, amb 外面那点夜色 })
 */
const SLIT = (y, s) => 0.20 + 0.055 * Math.sin(y * 2.3 + s * 1.9 + 0.6) + 0.03 * Math.sin(y * 5.1 + s * 3.1), MID = (y) => 0.055 * Math.sin(y * 1.7 + 0.4) + 0.10 * y; // 缝的半宽、中线：略略斜着走，不是一根直棍
defineFx('a0_feng', () => {
  const u = { uL: { value: V() }, uB: { value: 1 }, uAm: { value: 1 } }, m = fxMat({ add: false, transparent: false, depthWrite: true, bake: true, fog: 0, uniforms: u, decl: 'uniform vec3 uL; uniform float uB,uAm; float hg(vec3 q){ return vnoise(q*vec3(7.,15.,7.))*.55+vnoise(q*31.)*.30+vnoise(q*67.)*.15; }',
    fs: `vec3 q=vPos; float h0=hg(q); vec3 e=vec3(.012,0.,0.), g=vec3(hg(q+e.xyy),hg(q+e.yxy),hg(q+e.yyx))-h0; vec3 N=normalize(vNW); g-=N*dot(g,N); N=normalize(N-g*1.15);
      float m=fbm3(q*3.1), cv=smoothstep(.25,.75,vBake.y), st=vnoise(vec3(q.x*2.,q.y*19.+m*5.,q.z*2.)); vec3 c=mix(vec3(.060,.070,.088),vec3(.27,.29,.30),clamp(m*.55+st*.25+h0*.35-.1,0.,1.))*mix(.16,1.5,cv)*vBake.x; c=mix(c,vec3(.34,.22,.14),smoothstep(.55,.8,vnoise(q*2.1+7.))*.35);
      vec3 l=uL-vWPos; float d=length(l); l/=d; float nl=max(dot(N,l),0.), wr=max(dot(N,l)*.6+.4,0.); float o=smoothstep(-.12,.22,dot(normalize(vNW),l))*smoothstep(-.42,-.06,(vUv.x-.42)*6.2); // 大面背着灯的、缝外头的，一律不亮
      vec3 lamp=mix(vec3(1.,.36,.11),vec3(1.,.17,.030),smoothstep(.15,1.1,d))*uB*(nl*o+wr*o*.07)*2.3*exp(-d*1.15)/(d*d*1.1+.12); col=c*lamp; float hv=pow(max(dot(N,normalize(l+vView)),0.),26.); col+=vec3(1.,.42,.15)*uB*hv*o*.12*(.3+st)*exp(-d)/(d*d*.7+.2);
      col+=vec3(1.,.5,.2)*uB*o*pow(vnoise(q*vec3(120.,130.,125.)),34.)*4.*exp(-d)/(d*d+.4); /* 石英屑，一粒一粒的亮 */
      col+=c*vec3(.055,.070,.120)*uAm*(.25+.75*max(dot(N,normalize(vec3(.75,.55,.5))),0.))*smoothstep(-.9,.1,vPos.z); a=1.;` });
  const wall = (sd) => weave(210, 200, (a, v) => {
    const y = lerp(-1.9, 1.9, v), w = SLIT(y, sd), S = (a - 0.42) * 6.2, th = smooth((S + 0.16) / 0.32) * Math.PI / 2, cs = Math.cos(th), sn = Math.sin(th); // S 沿剖面的弧长：负＝外立面，正＝往缝里
    const out = Math.max(0, -S), inn = Math.max(0, S), x0 = w + out, z0 = -inn - 0.10 * smooth((S + 0.2) / 0.4), open = 0.12 * smooth(inn / 0.7) - (w + 0.16) * smooth((inn - 0.75) / 1.5) ** 1.2 + 0.07 * Math.sin(inn * 5.2 + sd * 2.6 + y * 1.9) * smooth(inn / 0.4);
    const h = (cragH(S / 0.55 + sd * 7, y / 0.55, 3 + sd * 5) - 0.55) * 0.20 + (cragH(S / 0.19 + sd * 3, y / 0.21, 9 + sd) - 0.55) * 0.055;
    return [sd * (x0 + open - sn * h) + MID(y), y, z0 + cs * h * 1.5 - 0.35 * out * 0.2];
  }, { su: (k) => { const x = (k - 0.42) / 0.58; return k < 0.42 ? 0.42 - 0.42 * ((0.42 - k) / 0.42) ** 1.8 : 0.42 + 0.58 * x ** 1.25; }, curv: 1.5, flip: sd > 0 });
  const root = new THREE.Group(); for (const sd of [-1, 1]) root.add(mesh(wall(sd), m, { cast: false, receive: false, cull: false }));
  return { root, set({ L = [0, 0, -2], k = 1, amb = 1 } = {}) { u.uL.value.copy(L.isVector3 ? L : V(...L)); u.uB.value = k; u.uAm.value = amb; } };
});

/**
 * 0-1　黑里一条缝（7 秒）　—— 就是 8-2 那道石缝，全片头尾是同一座山
 *  0.0–0.9　缝极窄，只漏出一线暖光，光在呼吸。看：那条亮线
 *  0.9–3.7　「我家山顶上，有一盏灯」：机位从缝的侧面慢慢移到正面，光越来越宽，照出两壁一层层的粗石
 *  4.2–5.06「它会笑」：光稳稳的，一动不动（装没事）
 *  5.0–6.5　笑抖（giggle），三四下，越憋越快
 *  6.5–6.75 停。死静
 *  6.75–7.0 光一暗，收成正中一点 —— 下一镜石子就在这里
 */
function s01(t, u, c) {
  c.set('butian', { mode: 'sky' }); const T0 = c.line(1).end - 0.06, g = giggle(t, T0), env = giggle.env(t, T0), dim = at(t, 6.70, 7.0, 'in');
  // 呼吸：三秒半一口气；笑之前屏住
  const br = 0.5 + 0.5 * Math.sin(t * 1.75 - 0.6), hold = at(t, 4.0, 4.4) * (1 - at(t, 6.6, 6.8)), k = (lerp(0.62 + 0.60 * br, 0.95, hold) + 0.42 * g + 0.10 * env) * (1 - 0.985 * dim);
  const L = V(0.02 + 0.020 * g, 0.018 * Math.abs(g), -0.95), q = at(t, -1.0, 5.6, 'io'), ang = lerp(0.62, 0.02, q), D = lerp(7.6, 5.6, q);
  c.fx('a0_feng', { L: L.clone().add(V(0, 0, 0.10)), k, amb: lerp(0.8, 0.25, dim) }); c.fx('a0_deng', { pos: L, r: lerp(1.3, 0.6, dim), k: k * lerp(0.85, 5, dim), core: lerp(0.80 + 0.14 * br + 0.10 * g, 0.34, dim) });
  c.cam([L.x + Math.sin(ang) * D, -0.10, L.z + Math.cos(ang) * D], [lerp(0.02, L.x, 1), 0, L.z], 15).hand(0.004, 0.35); c.clip(0.5, 60); c.focus(D - 0.8, 0.12);
  c.fx('motes', { pos: [0, 0, -0.6], area: [0.6, 1.6, 2.2], n: 240, colors: [0xffc090, 0xff8a50, 0x803010], int: 0.9 * k, size: [0.0025, 0.008] });
  c.rays(L, 0.12 * k, [1, 0.42, 0.16], 0.9, 1.2); c.post({ exposure: 1.1, bloom: 0.55 }); c.fadeIn(0.22);
}

/** 石子周围的一圈薄云和几只鹤：它们一出现，石子就成了山（0-2 第一秒）。c.fx('a0_shanyun', { pos 石心, r 石半径, t, k }) */
defineFx('a0_shanyun', () => {
  const root = new THREE.Group(), N = 44, g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('normal', q.attributes.normal); g.setAttribute('uv', q.attributes.uv);
  const A = new Float32Array(N * 4); for (let i = 0; i < N; i++) A.set([i / N * 6.283 * 3 + hash(i) * 0.5, 1.02 + 0.55 * hash(i + 9) ** 1.5, [-0.52, -0.30, -0.40, 0.12][i % 4] + 0.16 * (hash(i + 31) - 0.5), 0.45 + 0.7 * hash(i + 77)], i * 4); g.setAttribute('aC', new THREE.InstancedBufferAttribute(A, 4)); g.instanceCount = N;
  const u = { uKc: { value: 1 }, uTt: { value: 0 } }, m = fxMat({ add: false, fog: 0, uniforms: u, vdecl: 'attribute vec4 aC; uniform float uTt; varying vec3 vC;', vs: `${BILL} float an=aC.x+uTt*.10; vec3 ct=vec3(cos(an)*aC.y,aC.z,sin(an)*aC.y); vC=vec3(dot(normalize(ct),normalize(vec3(-.6,.7,.45))),fract(aC.x*3.7),ct.z); p=ct+rt*position.x*aC.w*1.7+u1*position.y*aC.w*.42;`, decl: 'varying vec3 vC; uniform float uKc,uTt;',
    fs: `vec2 q=(vUv-.5)*2.; float n=fbm3(vec3(q.x*2.2+vC.y*30.,q.y*1.3+uTt*.05,uTt*.10+vC.y*9.)), n2=vnoise(vec3(q.x*7.+vC.y*50.,q.y*4.,uTt*.2)); float d=max(1.-dot(q,q),0.); float e=smoothstep(.18,1.05,d*.85+(n-.5)*1.2+(n2-.5)*.25)*smoothstep(0.,.5,d); float up=smoothstep(-.7,.7,q.y+(n-.5)); col=mix(vec3(.030,.042,.085),vec3(.36,.43,.62),clamp(vC.x*.5+.32+up*.35-.2,0.,1.)); a=e*.42*uKc;` });
  const cl = new THREE.Mesh(g, m); cl.frustumCulled = false; cl.renderOrder = 12; root.add(cl);
  // 鹤：一片三角翅一扇，一队七只
  const B = 7, bp = [], ba = [], bi = []; for (let i = 0; i < B; i++) { const o = bp.length / 3; for (const [x, z, w] of [[0, 0.55, 0], [0, -0.55, 0], [-1, -0.22, 1], [1, -0.22, 1], [0, 0.95, 0], [0.07, 0.3, 0], [-0.07, 0.3, 0]]) { bp.push(x, 0, z); ba.push(i, w, 0, 0); } bi.push(o, o + 1, o + 2, o, o + 3, o + 1, o + 4, o + 6, o + 5); }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3)); bg.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(bp.length).fill(0.57), 3)); bg.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(bp.length / 3 * 2), 2)); bg.setAttribute('aB', new THREE.Float32BufferAttribute(ba, 4)); bg.setIndex(bi);
  const bm = fxMat({ add: false, fog: 0, side: THREE.DoubleSide, uniforms: u, vdecl: 'attribute vec4 aB; uniform float uTt;', vs: `float i=aB.x, row=ceil(i*.5), sd=mod(i,2.)*2.-1.; float x=uTt*1.15-2.35-row*.21, an=x*.62; vec3 ct=vec3(sin(an)*1.62,.30+.10*x+.05*sin(uTt*1.7+i),cos(an)*1.62)+vec3(0.,sd*row*.055,sd*row*.05); vec3 fw=normalize(vec3(cos(an),.12,-sin(an))), sdv=normalize(cross(fw,vec3(0.,1.,0.))), upv=cross(sdv,fw); float fl=sin(uTt*9.-i*.9)*.55+.18; p=ct+(sdv*position.x*cos(fl*aB.y)+fw*position.z+upv*abs(position.x)*sin(fl*aB.y)*aB.y)*.075;`, fs: 'col=vec3(.74,.80,.95)*.85; a=uK;' });
  const bo = new THREE.Mesh(bg, bm); bo.frustumCulled = false; bo.renderOrder = 13; root.add(bo);
  return { root, set({ pos = [0, 0, 0], r = 1, t = 0, k = 1 } = {}) { root.position.copy(pos.isVector3 ? pos : V(...pos)); root.scale.setScalar(r); u.uTt.value = t; u.uKc.value = k; bm.uniforms.uK.value = k; root.visible = k > 0.002; } };
});

// ———————————————————————————————— 女娲的手（1 个单位 = 1 厘米，所以 scale 100；她朝画面右边，家在右下）
const O3 = { thumb: [36, 12, 8], index: [47, 36, 14], mid: [18, 24, 12], ring: [8, 28, 14], pinky: [-4, 24, 14], spread: 0.4 }; // 拈花指：拇食二指拈石，余三指舒开
/** 一只手拈着石头送到 p：两指尖的正中就是石头 */
const hold = (n, side, p, o = {}) => { n.reach(side, p, side === 'R' ? { tips: true, fingers: [0.55, 0.8, 0.2], palm: [0.8, -0.3, 0.5], pole: [-0.2, -1, 0.25], ...o } : { tips: true, fingers: [0.6, 0.75, -0.3], palm: [0.7, -0.5, 0.6], pole: [-0.2, -1, -0.2], ...o }); n.hand(side).pose('pinch').pose5(O3); return n.hand(side); };

/**
 * 0-2　四次“原来”（8 秒），一口气指数后拉，每秒退远 1.62 倍，中途不停
 *  0.0–0.7　正中一粒灰石子（上一镜的光点就灭在这里）。看：石子
 *  0.4–1.3　薄云缠在它腰上，一队鹤从山前飞过 —— 原来它有一座山大
 *  0.9–1.75 五根星云的手指从左下拢上来，两指一拈 —— 原来是她指尖的一粒。「女娲补天」
 *  2.3–3.2　「一块石头」手带着石头往右上送，左边暗里浮出半张脸的边；黑幕上等着它的那道缝亮起来
 *  3.2–3.5　手停住，往回收一点：吸一口气
 *  3.72　　 拇指按进去。磬。光先擦亮拇指的边，三分之一秒后才照到她的脸。「点成一颗星」
 *  4.42 4.86 5.18 5.42 5.62　两只手轮流，越按越快；头跟着手，慢半拍
 *  5.7–7.2　石子自己从暗处飞起来，一圈圈往外嵌：石青、石绿、朱砂、泥金、蛤白，缝是烧化的金 —— 原来满天都是
 *  6.75　　 天全打开
 *  7.0–8.0　嵌稳的石头一块块隐进夜里，只剩星；她小成一弯弓着的剪影，长发是银河
 */
const S1 = V(17, 21, 2), UN = 4.4, S0 = V(9, 13.5, 12); // S1 第一块石头嵌进去的地方；UN 一格的世界尺度；S0 石子浮着的地方
const PRESS = [[3.72, 'R'], [4.42, 'L'], [4.86, 'R'], [5.18, 'L'], [5.42, 'R'], [5.62, 'L']], PZ = 5.62;
const fill02 = (t) => { const C = cells(); if (t < PRESS[0][0]) return -1; for (let i = 1; i < PRESS.length; i++) if (t < PRESS[i][0]) return C[i - 1].ord + 1e-3 + (C[i].ord - C[i - 1].ord - 2e-3) * ((t - PRESS[i - 1][0]) / (PRESS[i][0] - PRESS[i - 1][0])); return C[5].ord + (t - PZ) * 1.6 + 46 * ((t - PZ) / 2.2) ** 2.4; };
function s02(t, u, c) {
  c.set('butian', { mode: 'sky' }); const C = cells(), T0 = PRESS[0][0], far = at(t, 4.4, 8, 'lin'), D = 13 * Math.exp(0.509 * t), unit = UN * lerp(1, 2.5, at(t, 4.7, 7.9));
  const cell = (i) => V(S1.x + C[i].q[0] * unit, S1.y + C[i].q[1] * unit, S1.z), n = c.actor('nvwa').scale(100).at(-38, -52, 0), lit = at(t, T0 + 0.10, T0 + 0.8, 'io'), bow = at(t, 5.6, 7.8);
  // 头跟着手里那块走，慢半拍；最后整个人弓成一道弯
  const up = at(t, 2.6, 3.5); n.face(80, 4 + 6 * bow, 0).torso(6 + 9 * bow, 6, 0).head(12 - 7 * up - 3 * hit(t, T0, 3) * at(t, T0, T0 + 0.16) - 14 * bow, 8, 4);
  n.wind([-1, 0.12 + 0.10 * far, -0.25], { len: lerp(1.9, 11, at(t, 4.4, 7.8)), spread: lerp(1, 6.5, at(t, 4.6, 7.8)), gain: lerp(0.10, 1, at(t, 2.6, 4.2)) * lerp(1, 0.7, at(t, 5, 7)), river: 5 * at(t, 5, 7.6), sway: lerp(1, 3, at(t, 5, 8)) }).tail([lerp(-0.5, 0.62, bow), -1, -0.3], { len: lerp(3.4, 2.7, bow), curl: lerp(1.3, 0.75, bow) });
  // 两只手轮流：取石 → 送到 → 一按
  let star = S1, sk = 0;
  for (const side of ['R', 'L']) {
    const mine = PRESS.map((p, i) => [p[0], p[1], i]).filter((p) => p[1] === side), rest = side === 'R' ? V(2, 0, 20) : V(20, -4, -4), K = [];
    if (side === 'R') K.push([0.6, V(-7, -5, 17)], [1.72, S0, 'out3'], [2.15, S0], [3.15, V(13.2, 19.4, 8.5)], [3.50, V(11.9, 18.9, 9.8)]); else K.push([-1, V(6, -24, -8)]); // 右手第一下：拢上来拈住，送上去，停一口气，往回收，再按
    for (const [T, , i] of mine) { if (i) { const pv = mine[mine.findIndex((q) => q[2] === i) - 1], a = pv ? pv[0] : 3.4, gap = T - a; K.push([a + Math.min(0.12, gap * 0.2), pv ? cell(pv[2]) : V(6, -24, -8)], [a + gap * 0.5, rest]); } K.push([T, cell(i), i ? 'io' : 'in']); }
    K.push([mine[mine.length - 1][0] + 0.12, cell(mine[mine.length - 1][2])], [7.2, side === 'R' ? V(26, 36, 8) : V(26, 4, 12)]);
    const p = kf(t, K), h = hold(n, side, p); h.breathe(t, 0.5); const next = mine.find((q) => t < q[0] + 0.02); // 手里的下一块
    let on = 0, show = 0, idx = 0, sp = p;
    if (next) { idx = next[2]; if (idx) { const a = mine[mine.findIndex((q) => q[2] === idx) - 1]?.[0] ?? 3.4; on = at(t, a + (next[0] - a) * 0.45, next[0] - 0.05); show = at(t, a + (next[0] - a) * 0.4, a + (next[0] - a) * 0.6); } else { show = 1; on = at(t, T0 - 0.05, T0 + 0.02); if (t < 1.72) sp = S0.clone().add(V(0, 0.10 * Math.sin(t * 1.3), 0)); h.pose('release', 0.9 * (1 - at(t, 1.25, 1.75))); } if (on > sk) { sk = on; star = p; } }
    else h.pose('release', at(t, mine[mine.length - 1][0], mine[mine.length - 1][0] + 0.5) * 0.8);
    c.fx('shitou', { key: side, pos: sp, r: next ? 2.0 * show + 1e-3 : 1e-3, rot: [0.5 + idx * 1.3, 0.6 + t * 0.12, 0.2], gem: next ? at(on, 0.6, 1) * 0.8 : 0, lit: on, col: [2.6, 2.35, 1.95], star: 0.35 * on, glow: 7, halo: 0.34 * on });
  }
  // 按进去的那一下：第一下最重。光是走过来的，先到手，再到脸
  let ding = 0; PRESS.forEach(([T], i) => { const k = hit(t, T, i ? 5 : 2.2) * (i ? 0.6 : at(t, T + 0.08, T + 0.42, 'in')); if (k > ding) ding = k; if (k > sk) { sk = k; star = cell(i).add(V(0, 0, 5)); } });
  const amb = at(t, T0 + 0.12, T0 + 1.0), early = at(t, T0 - 0.03, T0 + 0.05) * 0.42 * (1 - at(t, T0 + 0.9, T0 + 1.4)); n.star(star, Math.max(sk * lerp(1.0, 2.8, ding) * at(t, T0 + 0.05, T0 + 0.4), early, 0.55 * amb) * (1 - 0.5 * far), 0xffe9c4).k(1, { dark: Math.max(0.90 * (1 - lit), 0.9 * at(t, 5.4, 7.1)), edge: lerp(0.45, 1, at(t, 0.8, 2.4)), solid: 0.97, stars: lerp(0.5, 1, at(t, 4.4, 7)), skin: lerp(0.08, 0.8, at(t, 4.6, 6.6)) });
  // 机位：目标从石子慢慢让向她，偏移量按画幅算，后拉才像一条直线
  const l = V(S0.x - 0.17 * D * at(t, 1.0, 3.4), S0.y + 0.012 * D * at(t, 1.0, 3.4) - 0.085 * D * at(t, 5.2, 8, 'in'), lerp(S0.z, 0, at(t, 1, 4))), cp = V(l.x + 0.03 * D, l.y - 0.02 * D, D + l.z);
  c.cam(cp, l, 36).hand(0.0025 * D, 0.3); c.clip(D * 0.05, 9000);
  const dir = S1.clone().sub(cp), Ds = dir.length();
  c.fx('tianque', { dir, size: unit / Ds, fill: fill02(t), crack: 0.55 * at(t, 2.3, 3.2) * (1 - at(t, 5.1, 6)), star: 1, seam: kf(t, [[3.7, 1], [7.0, 0.95], [8, 0.24]]), reach: kf(t, [[5, 7], [8, 26]]), settle: 0.075, gem: kf(t, [[3.7, 0.7], [7.1, 0.85], [8, 0.26]]), glow: 0.35, k: at(t, 2.2, 3.0) });
  c.fx('wushi', { t, fill: fill02, at: S1.toArray(), unit, from: 6, fly: 0.9, src: [-10, -90 - 160 * far, 60 + 80 * far], spread: lerp(40, 200, far), r: lerp(1.0, 2.4, far) });
  c.fx('a0_shanyun', { pos: S0, r: 2.05, t, k: at(t, 0.05, 0.4) * (1 - at(t, 1.25, 1.75)) });
  c.key({ dir: [-0.75, 0.75, 0.25], col: 0xbcd0ff, int: lerp(2.6, 0.7, at(t, 1.6, 3.4)) }).fill({ dir: [0.8, 0.1, 0.3], col: 0x5a4a9a, int: 0.4 }); c.shadow(S0, 30);
  c.fx('motes', { pos: [0, 10, 10], area: [60, 40, 40], n: 140, colors: [0xbfd4ff, 0x9aaaf0, 0x303a70], int: 0.4 * at(t, 1.2, 2.4), size: [0.08, 0.25] });
  c.post({ bloom: 0.7, bloomThr: 0.8 }); c.fade(1 - at(t, -0.10, 0.12), [0, 0, 0]);
}

/**
 * 0-3　一松手，就灭（10 秒）
 *  0.45　　 郑重地按下去：亮了。她等着，端详。「最后剩下——」
 *  1.50　　 松手，手往后让半寸：灭。第一次，愣一下
 *  1.68–2.0 「……一块」：以为是灰，低头轻轻一吹，灰飞了
 *  2.25　　 再按：又亮。这回按得短
 *  2.85　　 「一松手」：手指一根根张开 —— 就灭。两个人（她和石头）都不动，静 0.35 秒
 *  3.2–3.7　她歪过头看它。「就灭」。嘴角慢慢起来：全片第一个轻轻的笑
 *  3.85–4.4 翻过掌，从底下把它托住，拢起指头
 *  4.45–4.98 托着它往镜头前一送，手掌盖满画面 …… 掌影里换景
 *  4.98–6.6 同一只手从镜头前退出去，越过云海，落向最偏的那座山顶（镜头跟着飞）。「她就把它，放在了……」
 *  7.05　　 「最偏的」：离地一尺停一停，轻轻一搁 —— 石磕。像放一只睡着的小鸟
 *  7.5–9.0　手指一根一根松开，再等一等，才往上收走
 *  9.3–10　 风吹草。石头在前，小太阳在后，隔空相望。静
 */
const TRY = [[0.45, 1.50], [2.25, 2.85]], SWAP = 4.98; // 两次按下/松开的时刻；换景的时刻
const SUN0 = [40, 14, -60]; // 序幕清晨的小太阳：低低挂在山的右后方，石头望得见它（0-3 落幅到 0-4 片名都是这一处）
const HAZE = { col: 0x44606c, dens: 0.0062, max: 0.6 }; // 山顶看后山：空气里一层水色，远峰才退得开
function s03a(t, u, c) {
  c.set('butian', { mode: 'sky' }); const G = V(17, 9.5, 0), unit = 5.6, cup = at(t, 3.70, 4.38), send = at(t, 4.32, SWAP, 'in');
  let on = 0, pr = 0, sag = 0; TRY.forEach(([a, b], i) => { pr = Math.max(pr, at(t, a - 0.26, a - 0.02) * (1 - at(t, b, b + (i ? 0.40 : 0.22)))); on = Math.max(on, at(t, a, a + (i ? 0.08 : 0.24)) * (t < b ? 1 : 0), t >= b ? Math.max(0, 0.7 * Math.exp(-(t - b) * 16), 0.30 * win(t, b + 0.12, b + 0.22, 0.04)) : 0); sag = Math.max(sag, at(t, b + 0.1, b + 0.4) * (1 - at(t, (TRY[i + 1]?.[0] ?? 99) - 0.2, TRY[i + 1]?.[0] ?? 99))); });
  const warm = Math.max(on, cup * (0.40 + 0.08 * Math.sin(t * 5)) * at(t, 4.0, 4.35)), S = G.clone().add(V(0, -0.9 * sag * (1 - cup), 0.4 * pr)), blow = at(t, 1.52, 1.82) * (1 - at(t, 1.90, 2.30)), lean = at(t, 1.46, 1.84) * (1 - at(t, 1.92, 2.45));
  S.lerp(V(10.5, 12.6, 12), at(t, 3.95, 4.5)).lerp(V(5.4, 18.6, 58.0), send); // 末了掌根正好堵住镜头
  const n = c.actor('nvwa').scale(100).at(-38, -52, 0).face(80, 5 + 2.0 * lean, 0).torso(6 + 3 * lean + 0.8 * Math.sin(t * 1.5), 6, 0).wind([-1, 0.14, -0.25], { gain: 0.8 }), tl = at(t, 3.15, 3.65), wait = at(t, 0.5, 0.9) * (1 - at(t, 1.45, 1.6)), stun = win(t, 2.86, 3.12, 0.14, 0.3);
  n.head(13 + 3 * wait + 6 * blow - 3 * stun - 4 * tl - 5 * cup, 8 + 2 * tl, 4 - 4 * wait + 23 * tl - 8 * cup).smile(at(t, 3.35, 3.85) * 2.0);
  // 手：拇食二指按住它；一松开就退半寸，指头张着等它自己亮；最后翻过掌来从底下托住
  const away = 1 - pr, mix = (a, b) => a.map((v, i) => lerp(v, b[i], cup)), back = V(-3.4, 0.4, 3.2).multiplyScalar(away * (1 - cup)).add(V(-1.2, 1.0, 1.5).multiplyScalar(blow)), h = n.hand('R'), FN = V(...mix([0.55, 0.8, 0.2], [0.85, 0.12, 0.35])), PN = V(...mix([0.8, -0.3, 0.5], [-0.25, 0.95, 0.1])).add(V(0.1, 0, 0.9).multiplyScalar(Math.sin(Math.PI * cup))); // 掌心朝着镜头翻过来
  h.pose('pinch').pose5(O3).pose('release', 0.6 * away * (1 - cup)).pose('cup', cup * 0.42).breathe(t, 0.6);
  // 从“指尖捏着”到“掌心托着”：两种量法各算一个掌心位置再混，手才不会在半路跳一下
  h.scale(0.187 * 100).aim(FN, PN).palmAt(S); const tipOff = h.point('tip0').add(h.point('tip1')).multiplyScalar(0.5).sub(S);
  n.reach('R', S.clone().add(back).addScaledVector(tipOff, -(1 - cup)).add(V(-1.0, -4.4, 0.4).multiplyScalar(cup)), { fingers: FN, palm: PN, pole: [-0.2, -1, 0.25] });
  const mc = (a, b, k) => [0, 1, 2].map((i) => lerp(a[i], b[i], k)), cl = mc([0.62, 0.74, 1], [1, 0.36, 0.14], at(warm, 0, 0.3)); n.star(S.clone().add(V(0, 0, 1)), (0.30 * (1 - at(warm, 0, 0.3)) + 0.95 * warm) * (1 - 0.8 * send), new THREE.Color(...cl)).k(1, { solid: 0.97, stars: 0.6, skin: 0.10, dark: 0.8 * at(t, 4.7, SWAP - 0.05) });
  c.fx('shitou', { pos: S, r: 2.5, rot: [0.5, 0.9 + 0.3 * cup, 0.2 + 0.25 * sag], lit: warm, star: 0, glow: 6, halo: 0.75 * warm * (1 - send), dust: 1 - 0.7 * at(t, 1.72, 1.9) });
  const cp = V(3, 14, 64), dir = G.clone().sub(cp), q = at(t, -0.5, 4.4, 'io'); cp.z -= 3 * q; c.cam(cp, [-0.6, 12.6, 0], 29).hand(0.10, 0.3); c.clip(1, 9000);
  c.fx('tianque', { dir, size: unit / dir.length(), seam: kf(t, [[-0.5, 0.62], [3.6, 0.16]]), reach: 9, star: 0.8, gem: 0.045, glow: 0.3, k: 1 - 0.7 * send });
  // 她吹的那口气：从嘴边走到石头上，灰一团飞开
  const m = n.point('mouth'), bd = G.clone().sub(m).normalize();
  c.fx('emitter', { key: '灰', pos: [S.x + 1.0, S.y + 0.6, S.z + 1.0], at: 1.74, over: 0.22, burst: false, until: 1.96, n: 190, dir: [bd.x, bd.y + 0.35, 0.25], cone: 24, speed: [16, 44], drag: 3.4, life: [0.8, 1.7], size: [0.6, 2.0], grow: [0.4, 1, 2.0], colors: [0xa8a49a, 0x7e7a72, 0x4a4a4c], sprite: 'smoke', add: 0, lit: 1, k: 0.95, curl: 5, grav: 2 });
  c.fx('emitter', { key: '灰粒', pos: [S.x + 0.6, S.y + 0.8, S.z + 1.4], at: 1.74, over: 0.2, burst: false, until: 1.94, n: 160, dir: [bd.x, bd.y + 0.3, 0.25], cone: 30, speed: [20, 60], drag: 2.6, life: [0.6, 1.5], size: [0.06, 0.16], colors: [0xe8e2d4, 0xb0aaa0], k: 0.8, grav: 4 });
  c.key({ dir: [-0.5, 0.8, 0.7], col: 0xbcd0ff, int: 1.0 * (1 - 0.6 * send) }).fill({ dir: [0.8, 0.1, 0.3], col: 0x5a4a9a, int: 0.4 }); c.shadow(S, 14); c.focus(S.clone().lerp(V(-10, 15, 6), 0.4), 0.10); c.post({ bloom: 0.7, bloomThr: 0.8 }); c.fadeIn(0.12);
}
const PINCH3 = { thumb: [40, 16, 14], index: [50, 34, 20], mid: [26, 26, 14], ring: [14, 28, 16], pinky: [2, 24, 16], spread: 0.3 }; // 巨手捏石头：两指间的空当正好是石头的腰
const FALL3 = 6.95; // 石头着地
function s03b(t, u, c) {
  const T = Math.max(t, SWAP), kt = clamp((T - SWAP) / 2.35), k = 1 - (1 - smooth(kt)) ** 1.6, CA = { p: [-104, 16, 58], l: [-10, 6, -14], fov: 40 }, CB = { p: [-3.5, 0.95, 5.3], l: [-1.15, 1.72, 0.6], fov: 43 }, s = c.set('huaguo', { burst: -1, petals: 0.6 * k, sunAt: SUN0 }), O = s.anchors.stone;
  const cam = mixCam(CA, CB, k), cp = V(...cam.p), f = V(...cam.l).sub(cp).normalize(), touch = at(T, 6.55, FALL3, 'io'), away = at(T, 7.75, 9.35, 'in'), fly = at(T, SWAP, 6.45, 'io');
  // 手：两指从左右捏着石头腰，腕子在上 —— 捏的地方是最低点，掌不碰地
  const h = c.actor('foshou').scale(9).pose('pinch').pose5(PINCH3).pose('release', at(T, 7.22, 7.75) * 0.45).aim([-0.85, -0.5, 0.25], [0.45, -0.9, 0]).at(0, 0, 0).mode('nebula'), g = h.point('tip0').add(h.point('tip1')).multiplyScalar(0.5), pm = h.point('palm').sub(g); h.nu.uSolid.value = 0.97; h.nu.uDim.value = lerp(0.22, 1, at(T, SWAP + 0.02, SWAP + 0.35));
  // 石头的路：掌心先贴着镜头（接上一镜的掌影），退出去，越过云海飞到山顶上空一尺，停一停，落下
  const S = cp.clone().addScaledVector(f, 2.75).sub(pm).add(V(0.15, -1.0 - 0.35, 0.25)).lerp(V(O.x, O.y + 0.62 * (1 - touch), O.z), fly); S.y += 10 * Math.sin(fly * Math.PI) * (1 - fly);
  s.egg.root.position.copy(S); s.egg.root.rotation.set(0.10 * (1 - fly), 0, 0.08 * (1 - touch) * Math.sin(T * 2.2));
  h.at(S.clone().add(V(0, 1.0, 0)).sub(g).add(V(away * 5, away * 22 + 0.10 * at(T, 7.22, 7.75), -away * 12)));
  cv(c, cam); c.hand(0.008 + 0.25 * (1 - k)); c.clip(lerp(0.3, 0.08, k), 1500); c.fog(HAZE);
  c.key({ dir: V(...s.FAR_KEY).lerp(V(...SUN0).normalize(), k).toArray(), int: 5.4 }); c.shadow([O.x + 0.8, lerp(-10, 1, k), O.z], lerp(60, 6, at(T, 5.8, 6.8))); c.focus([O.x, O.y + 0.9, O.z], 0.12 * k);
  if (t > FALL3 - 0.1) c.fx('dust', { pos: [O.x, O.y + 0.05, O.z], at: FALL3, n: 26, size: [0.2, 0.5], colors: [0xb09a7a, 0x9a8a72, 0x8a8074], k: 0.28 });
}

/** 眼珠上映着的小太阳：一枚暖白的圆，底下一道地平线，外面一圈晕。贴在眼睛前面、随镜头转。c.fx('a0_ying', { pos, r, k }) */
defineFx('a0_ying', () => {
  const m = fxMat({ fog: 0, vs: `vec3 c0=(modelMatrix*vec4(0.,0.,0.,1.)).xyz; float sc=length(modelMatrix[0].xyz); ${BILL} p=(rt*position.x+u1*position.y); `, fs: `vec2 q=(vUv-.5)*2.; q.x*=.92; float r=length(q); float hz=smoothstep(-.20,-.12,q.y+.05*q.x*q.x+.03*sin(q.x*21.)); float d=1.-smoothstep(.20,.25,r); col=vec3(1.,.80,.46)*d*7.*hz+vec3(1.,.42,.12)*(exp(-r*5.5)*1.6+exp(-r*2.2)*.25)*(.35+.65*hz)*(1.-smoothstep(.75,1.,r)); a=uK;` });
  const o = mesh(new THREE.PlaneGeometry(2, 2), m, { cast: false, receive: false, cull: false, order: 14 }); m.depthTest = false; const root = new THREE.Group(); root.add(o);
  return { root, set({ pos = [0, 0, 0], r = 0.02, k = 1 } = {}) { root.position.copy(pos.isVector3 ? pos : V(...pos)); root.scale.setScalar(r); m.uniforms.uK.value = k; root.visible = k > 0.002; } };
});

/** 石壳上那个小洞（镜头贴着它往里看）：四周是暗石头，洞口参差，边上一线天光。盖在镜头前 0.3 米。c.fx('a0_dong', { pos, look, r 洞口半径(米), k }) */
defineFx('a0_dong', () => {
  const u = { uR: { value: 0.03 } }, m = fxMat({ add: false, fog: 0, uniforms: u, decl: 'uniform float uR;', fs: `vec2 q=(vUv-.5)*.6; float an=atan(q.y,q.x), r=length(q*vec2(.80,1.)); vec2 d=vec2(cos(an),sin(an)); float fac=abs(fract(an*1.115+.2)-.5)*.34+abs(fract(an*2.07+.6)-.5)*.16; float e=uR*(.86+fac+.22*(vnoise(vec3(d*3.1,2.))-.5)); float x=(r-e)/uR; float n=fbm3(vec3(q*46.,1.)), n2=vnoise(vec3(q*210.,3.));
    vec3 c=mix(vec3(.018,.014,.013),vec3(.085,.066,.054),n*n*1.3+n2*.12)*smoothstep(1.9,.1,x); float lit=.5+.5*dot(d,normalize(vec2(-.55,-.8))); c+=vec3(.95,.46,.17)*exp(-pow((x-.05)/.055,2.))*(.10+.75*lit*lit)*(.45+n); c+=vec3(.30,.13,.05)*exp(-max(x-.05,0.)*7.)*lit*n; col=c; a=smoothstep(-.012,.03,x)*uK;` });
  const o = mesh(new THREE.PlaneGeometry(0.6, 0.6), m, { cast: false, receive: false, cull: false, order: 20 }), root = new THREE.Group(); m.depthTest = false; root.add(o);
  return { root, set({ pos = V(), look = V(0, 0, 1), r = 0.03, k = 1 } = {}) { root.position.copy(pos); root.lookAt(look); u.uR.value = r; m.uniforms.uK.value = k; root.visible = k > 0.002; } };
});

/**
 * 0-4　喷嚏（10 秒，没有台词）　眼睛先找到光，再看见世界
 *  0.00–0.40　石头贴脸，近得只剩石皮。里头「咔」一声，裂纹走开
 *  0.40　　　 一片石皮崩掉，露出一个黑洞。静
 *  0.62–0.88　黑里睁开一只眼。看：眼睛
 *  0.88–1.10　小太阳映进瞳孔 —— 瞳孔一缩，眼皮一挤
 *  1.55　　　 石壳哗地落下，光涌进来；镜头急退到全身
 *  1.75–2.75　他一屁股坐在碎石里，抬手挡光，眼睛从指缝里往外找那个太阳
 *  2.20 2.95　两下小吸（手慢慢放下来，鼻子一皱）
 *  3.64–4.36　长吸，越仰越高
 *  4.36–4.50　憋住。风也停，花瓣也停
 *  4.50　　　 炸。石粉喷成逆光的金环，云海让开一圈，镜头被吹得往后一仰
 *  5.25–6.6 　片名在金粉里一个字一个字烧出来；第五拍（7.155）烧透，再不动
 *  5.0–7.4　　他愣愣地坐在字底下，看自己喷出来的场面。头跟着金粉慢慢抬
 *  7.6–8.7　　手背揉揉鼻子（嗯？是我干的？）
 *  8.7–10.0　 又看一眼。静
 */
const CRACK = 0.40, FALL4 = 1.55, BOOM = 4.50, TITLE = 5.25;
function s04(t, u, c) {
  const S = sneeze(t, BOOM), s = c.set('huaguo', { crack: at(t, 0.05, 1.5), pop: t - CRACK, burst: t < FALL4 ? -1 : (t - FALL4) * 1.7, heart: 0.03 * (1 - at(t, 1.2, 2.2)), petals: 0.5 * (1 - S.hold), sunAt: t < BOOM ? SUN0 : [38, 19, -60] }), O = s.anchors.stone, F = V(0.80, 0, 0.60).normalize(), H = V(s.egg.hole.x, 0, s.egg.hole.z).normalize(), SIT = V(O.x + 0.80, 0, O.z + 0.42), SUN = V(...SUN0); SIT.y = s.height(SIT.x, SIT.z) + 0.05; // 壳一裂他就滚了出来，坐在碎石前头
  const w = wk(c).scale(0.62), hole = V(O.x, O.y + 0.8, O.z).addScaledVector(s.egg.hole, 0.93);
  if (t < FALL4) {
    // 壳里：把一只眼凑到洞口上（位置跟着眼睛量，脸型换了也对得上）
    const p0 = V(O.x, O.y + 0.5, O.z).addScaledVector(H, 0.5), open = at(t, 0.60, 0.86, 'out'), wince = win(t, 0.98, 1.22, 0.06, 0.25); w.at(p0).face(p0.clone().add(H)).pose('houStand').alive(0).mood('愣', 0.6).expr({ blink: 1 - open + 0.62 * wince, wide: 0.5 * win(t, 0.85, 0.98, 0.1, 0.08), squint: 0.35 * at(t, 1.0, 1.15) });
    for (let i = 0; i < 3; i++) { p0.add(hole.clone().addScaledVector(H, -0.24).sub(w.point('eyeL'))); w.at(p0); }
    w.u('uPu', lerp(0.42, 0.17, at(t, 0.97, 1.10, 'out3')));
  } else {
    const q = t - BOOM, sit = SIT.clone(), shade = at(t, 1.72, 2.05, 'back') * (1 - at(t, 2.55, 3.05)), rub = win(t, 7.6, 8.55, 0.32, 0.4), look = at(t, 4.95, 5.6), rise = at(t, 5.2, 7.2), back = at(t, 8.6, 9.2);
    sit.lerp(V(O.x, O.y + 0.30, O.z).addScaledVector(H, 0.12), 1 - at(t, FALL4, FALL4 + 0.42, 'out')); sit.y += 0.16 * Math.sin(Math.PI * at(t, FALL4, FALL4 + 0.42, 'lin')); // 连滚带跌坐到地上
    w.at(sit).face(sit.clone().add(F)).pose('houSit').alive(0.35 * (1 - S.hold));
    w.mood('愣', (1 - at(t, 3.5, 3.9)) + at(t, BOOM + 0.45, BOOM + 0.8));
    if (S.inhale > 0 || S.burst > 0) w.mood('喷嚏', Math.max(S.inhale, 1 - at(q, 0.35, 0.75)) * (q < 0.8 ? 1 : 0));
    const bl = Math.max(blink(t, [2.62, 5.9, 6.05, 7.5, 9.35]), rub * 0.8, 0.96 * S.hold, q > 0 ? 1 - at(q, 0.35, 0.55) : 0, 0.55 * S.inhale);
    w.expr({ squint: 0.45 * shade + 0.5 * S.sniff, pucker: 0.5 * S.sniff, ...(bl > 0.01 ? { blink: bl } : {}) });
    w.lean([-16 * S.inhale - 3 * S.sniff + 34 * S.burst + 3 * rub, 0, 0]).head({ pitch: -20 * S.inhale + 26 * S.burst - 6 * S.sniff + 4 * shade - 9 * rise * (1 - rub) + 10 * rub, yaw: 6 * shade, roll: 5 * shade - 7 * rub + 4 * back });
    if (shade > 0) w.arm('R', { space: 'head', p: [0.12, -0.30, 1.30], pole: [1, -0.6, 0.2], fingers: [-0.15, 1, 0.1], palm: [0, -0.1, 1], hand: 'wave' }, shade);
    if (rub > 0) w.arm('R', { space: 'head', p: [0.02 + 0.10 * Math.sin((t - 7.6) * 17), -0.30, 0.98], pole: [1, -0.8, 0.1], fingers: [-0.9, 0.35, 0.1], palm: [0, 0.3, 1], hand: 'relax' }, rub);
    if (S.inhale > 0) w.arm('LR', { p: [0.32, 0.10, 0.42], pole: [1, -0.4, -0.3], fingers: [0.3, 0.7, 0.6], palm: [0, -0.6, 0.8], hand: 'wave' }, S.inhale * 0.8);
    w.gaze(t < BOOM ? V(SIT.x + 4.2, SIT.y + 1.5, SIT.z - 2.0) : V(O.x + 7, O.y + 1.4 + 2.6 * rise, O.z + 3.2), t < BOOM ? at(t, FALL4, FALL4 + 0.3) * (1 - S.inhale) : look * (1 - 0.7 * rub));
  }
  const e = w.point('eye'), eL = w.point('eyeL');
  // —— 机位：贴着石皮 → 洞里那只眼 → 急退成全身 → 被喷嚏吹得后仰，落成片名构图
  const cu = at(t, 0.30, 0.80, 'io') * 0.85 + 0.15 * at(t, 0.8, 1.5, 'lin'), aim = hole.clone().addScaledVector(H, -0.1).lerp(eL, at(t, 0.20, 0.50)), a = { p: aim.clone().addScaledVector(H, lerp(0.95, 0.66, cu)).add(V(0.05, 0.02, 0.05)).toArray(), l: aim.toArray(), fov: lerp(22, 5.6, cu) };
  const rel = (p) => [SIT.x + p[0], SIT.y + p[1], SIT.z + p[2]], b = { p: rel([1.62, 0.52, 1.25]), l: rel([0.02, 0.50, -0.05]), fov: 27 }, d = { p: rel([0.38, 0.38, 1.95]), l: rel([0.38, 0.715, 0]), fov: 38 };
  let m = mixCam(a, b, at(t, FALL4, FALL4 + 0.5, 'expo')); m = mixCam(m, d, at(t, BOOM, BOOM + 1.3, 'out5')); const kick = hit(t, BOOM, 5) * at(t, BOOM, BOOM + 0.08); m.l[1] += 0.45 * kick; m.p[1] -= 0.05 * kick; cv(c, { ...m, roll: -0.05 * kick }); c.hand(t < FALL4 ? 0.0012 : 0.008).shake(0.05 * hit(t, FALL4, 6) + 0.07 * hit(t, BOOM, 4)); c.clip(0.04, 1500);
  if (t > CRACK && t < FALL4 + 0.12) { const v = V(...m.l).sub(V(...m.p)).normalize(), P = V(...m.p); c.fx('a0_dong', { pos: P.clone().addScaledVector(v, 0.3), look: P, r: 0.3 * Math.tan(m.fov * Math.PI / 360) * lerp(0.74, 0.86, cu) * (1 + 14 * at(t, FALL4 - 0.03, FALL4 + 0.12, 'in')), k: at(t, CRACK, CRACK + 0.04, 'lin') }); }
  c.post({ exposure: t < FALL4 ? lerp(0.62, 1.15, at(t, 0.60, 1.0)) : lerp(1.7, 1.08, at(t, FALL4, FALL4 + 0.5)) }); // 壳里先暗着，光一到才亮；壳落的一刻晃眼
  c.fog(HAZE); const inn = 1 - at(t, FALL4 - 0.02, FALL4 + 0.2); c.fill({ int: lerp(1.1, 0.12, inn) }); c.hemi({ int: lerp(1, 0.18, inn) }); c.shadow([O.x + 0.4, O.y + 0.6, O.z], t < FALL4 ? 1.3 : 2.8); c.focus(t < FALL4 ? eL : e, t < FALL4 ? 0.25 : lerp(0.25, 0.08, at(t, BOOM, TITLE)));
  const cp = V(...m.p);
  if (t < FALL4) { const k = at(t, 0.90, 1.0); c.fx('a0_ying', { pos: eL.clone().addScaledVector(cp.clone().sub(eL).normalize(), 0.055), r: 0.015, k: k * 0.75 }); c.light(0, hole.clone().addScaledVector(H, 0.5).add(V(0.1, 0.15, 0.1)), 0xffb070, 1.5 * at(t, 0.86, 1.02), 2); } else c.light(0, SIT.clone().add(V(1.5, 1.0, 1.7)), 0xffc79a, 6.5, 6).light(2, SIT.clone().add(V(0.9, 1.5, -1.6)), 0xffb060, 7, 5); // 前面一点反光照脸，后上方一盏替太阳勾边
  c.fx('emitter', { key: '石皮', pos: hole.clone().addScaledVector(H, 0.02), at: CRACK, n: 40, dir: [H.x, -0.2, H.z], cone: 50, speed: [0.1, 0.7], life: [0.3, 0.8], size: [0.002, 0.007], colors: [0xb0a894, 0x8a8478], add: 0, lit: 1, k: 0.9, grav: 3, spread: 0.12 });
  // 云海：喷嚏把它推开一圈
  c.vol('sea', { y: -6, h: 10, size: 16, lit: 0xffc898, ambT: 0x8a94bc, ambB: 0x4a4068, holes: [[O.x, -5, O.z, 15 + 42 * at(t, BOOM + 0.1, BOOM + 2.8, 'out')]] });
  if (t > BOOM) {
    const x = t - BOOM, R = at(x, 0, 1.7, 'out3'), mo = e.clone().add(V(0, -0.06, 0)), D = F.clone().add(V(0, 0.16, -0.25)).normalize();
    // 金环朝着镜头扩开，扫过画框就没了 —— 不留在画面里挡片名
    const N = V(0.42, 0.10, 0.90).normalize();
    for (const [i, dl, rr, kk] of [[0, 0, 1.9, 1.5], [1, 0.13, 1.1, 1.0]]) { const y = x - dl; if (y < 0) continue; const Q = at(y, 0, 1.4, 'out3'), g = c.fx('huaguo_huan', { key: '环' + i, t: y * 0.8, r: 0.08 + rr * Q, k: kk * (1 - at(y, 0.35, 1.05)) }); g.root.position.copy(mo).addScaledVector(D, 0.08 + 0.45 * Q); g.root.lookAt(g.root.position.clone().add(N)); }
    c.fx('emitter', { key: '金粉', pos: mo.clone().addScaledVector(D, 0.06), at: BOOM, n: 2200, dir: D.toArray(), cone: 34, speed: [1.0, 8], drag: 2.6, life: [1.4, 5.0], size: [0.008, 0.030], colors: [0xffe0a0, 0xffb050, 0xc87828], k: 1.4, curl: 0.7, grav: -0.05, spread: 0.02 });
    c.fx('emitter', { key: '石粉', pos: mo.clone().addScaledVector(D, 0.06), at: BOOM, over: 0.12, n: 1, dir: D.toArray(), cone: 22, speed: [2, 8], drag: 3.2, life: [0.5, 1.3], size: [0.08, 0.26], grow: [0.4, 1, 1.7], colors: [0xe8c898, 0xc8a070, 0x8a7458], sprite: 'smoke', add: 0, lit: 1, k: 0.20, curl: 0.5, grav: -0.05 });
    c.bang(BOOM, 0.10, 6, [1, 0.7, 0.4]);
  }
  // —— 片名：挂在他头顶上方的天里，八拍笑主题第五拍烧透
  if (t > TITLE) {
    const T = c.fx('title', { burn: at(t, TITLE, TITLE + 1.905, 'lin'), heat: 1 - 0.80 * at(t, TITLE + 1.4, TITLE + 2.9) }), P = V(...d.p), dir = V(...d.l).sub(P).normalize(), rt = V().crossVectors(dir, V(0, 1, 0)).normalize(), up = V().crossVectors(rt, dir);
    T.root.position.copy(P).addScaledVector(dir, 6).addScaledVector(up, 0.80); T.root.lookAt(P); T.root.scale.setScalar(1.42);
    c.light(1, T.root.position.clone().addScaledVector(dir, -1.8).addScaledVector(up, 0.5).addScaledVector(rt, 0.4), 0xffdca8, 24 * at(t, TITLE + 0.6, TITLE + 2), 8);
  }
}

export default {
  '0-1': (t, u, c) => {
    s01(t, u, c);
  },
  '0-2': (t, u, c) => {
    s02(t, u, c);
  },
  '0-3': (t, u, c) => {
    if (t < SWAP) s03a(t, u, c); else { cutHere(c, t, SWAP); s03b(t, u, c); }
  },
  '0-4': (t, u, c) => {
    s04(t, u, c);
  },
};
