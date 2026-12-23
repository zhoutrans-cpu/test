// 第七幕（下）　没主的灯：7-3 至 7-7。几乎没有音乐，每一次停顿都是台词。机位少、动得慢、动得有理由
import * as THREE from 'three';
import { V, at, kf, hit, win, lerp, clamp, smooth, wob, rng } from '../lib/util.js';
import { defineFx } from '../engine/registry.js';
import { fx, mesh } from '../engine/mat.js';
import { PALM } from '../sets/zhangxin.js';
import '../fx/index.js';
import '../cast/wukong.js';
import '../cast/foshou.js';
import '../cast/rulai.js';
import { wk, kid, idle, blink, cv, mixCam, bareHands, giggle, ORANGE, ORANGE_LIT } from './common.js';
import '../sets/huaguo.js';
import '../sets/kit/wuxingshan.js';
import '../sets/kit/peachbite.js';
import '../cast/xiaohou.js';
import '../cast/pangma.js';

const wu = (c, id) => bareHands(wk(c, id));
const yawTo = (a, b) => (Math.atan2(b.x - a.x, b.z - a.z) * 180) / Math.PI;

/** 眼里的光朝镜头漏出来的那一小团：光从眼睛来，要看得见是从哪儿来。{ e:[左眼,右眼], r 米, k } 被手挡住就看不见（开着深度测试） */
defineFx('a7b_yan', () => {
  const m = fx({ fog: 0, uniforms: { uB: { value: 0 }, uR: { value: 0.1 } }, vdecl: 'uniform float uR;', vs: 'vec3 c0=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz; vec3 v=normalize(cameraPosition-c0); c0+=v*.030; vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), u1=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); p=(c0-(instanceMatrix*vec4(0.,0.,0.,1.)).xyz)+(rt*position.x*1.25+u1*position.y)*uR;', decl: 'uniform float uB;', fs: 'float r=length(vUv-.5)*2.; col=(vec3(1.,.36,.10)*exp(-r*r*26.)*.9+vec3(1.,.21,.05)*(exp(-r*6.)*.5+exp(-r*2.6)*.07))*uB*(1.-smoothstep(.6,1.,r)); a=1.;' });
  const o = mesh(new THREE.PlaneGeometry(2, 2), m, { count: 2, cast: false, receive: false, cull: false, order: 8 }), M = new THREE.Matrix4();
  return { root: o, set({ e, r = 0.1, k = 1 }) { for (let i = 0; i < 2; i++) o.setMatrixAt(i, M.makeTranslation(e[i].x, e[i].y, e[i].z)); o.instanceMatrix.needsUpdate = true; m.uniforms.uB.value = k; m.uniforms.uR.value = r; o.visible = k > 0.003; } };
});
/** 只投影、不现身的一块板，中间开几道缝：主光从缝里漏过去，就是落在脸上的“一线”。{ at 板心, dir 朝光的方向, n 几道, w 每道宽(米), gap 间距 } */
defineFx('a7b_feng', () => {
  const m = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }), root = new THREE.Group(), bars = [...Array(8)].map(() => { const b = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); b.castShadow = true; b.userData.lod = false; b.userData.keep = true; b.frustumCulled = false; root.add(b); return b; }), up = V(0, 1, 0), M = new THREE.Matrix4();
  return { root, set({ at, dir, n = 1, w = 0.03, gap = 0.3, tilt = 0, size = 7 }) { root.position.copy(at); M.lookAt(V(dir[0], dir[1], dir[2]), V(), up); root.quaternion.setFromRotationMatrix(M); root.rotateZ(tilt); // 板的两边铺满，缝在当中一字排开
    const E = [-size]; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * gap; E.push(x - w / 2, x + w / 2); } E.push(size); bars.forEach((b, i) => { const a = E[i * 2], z = E[i * 2 + 1]; b.visible = i <= n && z > a; if (b.visible) { b.position.x = (a + z) / 2; b.scale.set(z - a, size * 2, 1); } }); } };
});
/** 近处一道压暗、虚着的坡：小猴脚底下得有地，不然就是一只巨猴悬在群山边上。挂在镜头跟前。{ o 坡顶中点, r 画面右, up 画面上, w 半宽, warm 灯照在坡沿上的那一线 } */
defineFx('a7b_po', () => {
  const m = fx({ add: false, fog: 0, uniforms: { uB: { value: 0 } }, decl: 'uniform float uB;', fs: 'float x=vUv.x*6.-3., n=vnoise(vec3(x*2.1,3.,1.))*.5+vnoise(vec3(x*5.3,7.,2.))*.22+vnoise(vec3(x*13.,1.,5.))*.10, top=.80-.045*x-.012*x*x+(n-.4)*.10, d=top-vUv.y; a=smoothstep(-.006,.030,d); float rim=exp(-pow(max(d-.012,0.)*26.,1.))*smoothstep(-.004,.016,d); col=(mix(vec3(.0075,.0125,.0225),vec3(.0022,.0038,.0075),smoothstep(0.,.35,d))+vec3(.008,.016,.030)*rim*(.5+n)+vec3(1.,.30,.09)*rim*uB*smoothstep(-2.2,1.2,x)*(.35+n))*a;' });
  const o = mesh(new THREE.PlaneGeometry(2, 1), m, { cast: false, receive: false, cull: false, order: 20 }), M = new THREE.Matrix4(); o.matrixAutoUpdate = false;
  return { root: o, set({ o: p, r, up, w = 2.2, h = 1.4, warm = 0 }) { M.makeBasis(r.clone().multiplyScalar(w), up.clone().multiplyScalar(h), V().crossVectors(r, up)).setPosition(p.clone().addScaledVector(up, -0.30 * h)); o.matrix.copy(M); o.matrixWorldNeedsUpdate = true; m.uniforms.uB.value = warm; } };
});
/** 夜的底子：由下往上从蓝到黑，远处一棵暗下去的银河树，枝上零星几盏灯。立在镜头前很远的地方，山才有东西可剪。{ d 多远, at 画面里的横向偏移, k, tree } */
defineFx('a7b_ye', () => {
  const root = new THREE.Group(), r = rng(19), P = [], T = [], I = [], L = [];
  const limb = (x, y, a, len, w, dep) => { const kidz = [], n = 9, b = P.length / 3; let px = x, py = y, q = a; const bend = (r() - 0.5) * 0.9 + (dep ? -0.25 * Math.sign(Math.cos(a)) : 0.10); for (let i = 0; i <= n; i++) { const u = i / n, ww = w * (1 - 0.72 * u), nx = -Math.sin(q), ny = Math.cos(q); P.push(px - nx * ww, py - ny * ww, 0, px + nx * ww, py + ny * ww, 0); T.push(0, dep + u * 0.9, 1, dep + u * 0.9); if (i < n) { const a0 = b + i * 2; I.push(a0, a0 + 1, a0 + 2, a0 + 1, a0 + 3, a0 + 2); }
      if (dep < 3 && i > (dep ? 1 : 3) && r() < (dep ? 0.72 : 0.9)) kidz.push([px, py, q + (r() < 0.5 ? 1 : -1) * (0.45 + 0.55 * r()), len * (0.40 + 0.25 * r()), ww * 0.55, dep + 1]); if (dep >= 2 && i > 5 && r() < 0.10) L.push([px, py - 0.012 - 0.012 * r(), 0.5 + 0.5 * r(), r()]); q += (bend + (r() - 0.5) * 0.5) / n; px += Math.cos(q) * len / n; py += Math.sin(q) * len / n; } for (const b2 of kidz) limb(...b2); };
  limb(-0.62, -0.86, 1.32, 1.35, 0.050, 0);
  const sky = fx({ add: false, transparent: false, fog: 0, uniforms: { uV: { value: 1 } }, decl: 'uniform float uV;', fs: `vec2 q=vUv*2.-1.; q.y*=uV; float n=fbm3(vec3(q.x*1.4,q.y*2.3,5.)), y=q.y+.20*(n-.5); vec3 lo=vec3(.022,.050,.112), mi=vec3(.0105,.0245,.062), hi=vec3(.0040,.0098,.0265); col=mix(lo,mi,smoothstep(-.95,-.1,y)); col=mix(col,hi,smoothstep(-.1,.9,y)); col*=.86+.42*n; col+=vec3(.010,.022,.045)*exp(-pow((q.x+.35)*1.5,2.)-pow((q.y-.05)*1.3,2.))*(.5+n);
    vec2 sc=(vUv+vec2(0.,(vUv.y-.5)*(uV-1.)))*vec2(190.,86.), ci=floor(sc), cf=fract(sc)-.5; float h=h21(ci+3.7), hh=h21(ci*1.7+9.); vec2 o=vec2(h21(ci+21.),h21(ci+47.))*.6-.3; col+=vec3(.55,.7,1.)*step(.962,h)*(.04+.20*hh*hh)*smoothstep(.12,.0,length(cf-o)); a=1.;` });
  const bark = fx({ add: true, fog: 0, side: THREE.DoubleSide, uniforms: { uT: { value: 1 } }, decl: 'uniform float uT;', fs: 'float x=abs(vUv.x*2.-1.); col=vec3(.048,.076,.135)*(1.-smoothstep(.55,1.,x))*(.55+.75*vnoise(vec3(vPos.xy*26.,1.)))*mix(1.,.42,clamp(vUv.y/4.,0.,1.))*uT*smoothstep(-.90,.05,vPos.y); a=1.;' });
  const dots = fx({ add: true, fog: 0, iid: true, uniforms: { uT: { value: 1 } }, decl: 'uniform float uT;', fs: 'float r=length(vUv-.5)*2.; col=mix(vec3(1.,.90,.70),vec3(.72,.88,1.),step(.72,vId))*(exp(-r*r*40.)*1.5+exp(-r*5.)*.16)*(1.-smoothstep(.7,1.,r))*uT*(.75+.25*sin(uTime*(.6+vId)+vId*30.)); a=1.;' });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(P.length).fill(0).map((_, i) => (i % 3 === 2 ? 1 : 0)), 3)); g.setIndex(I);
  const n = Math.min(46, L.length), dg = new THREE.PlaneGeometry(0.05, 0.05); dg.setAttribute('iid', new THREE.InstancedBufferAttribute(new Float32Array(L.slice(0, n).map((x) => x[3])), 1)); const M = new THREE.Matrix4(), dm = mesh(dg, dots, { count: n, cast: false, receive: false, cull: false, order: -897 }); L.sort((a, b) => a[3] - b[3]).slice(0, n).forEach((x, i) => dm.setMatrixAt(i, M.makeScale(x[2], x[2], 1).setPosition(x[0], x[1], 0)));
  const a = mesh(new THREE.PlaneGeometry(2, 2), sky, { cast: false, receive: false, cull: false, order: -900 }), b = mesh(g, bark, { cast: false, receive: false, cull: false, order: -898 }), tree = new THREE.Group(); tree.add(b, dm); root.add(a, tree); for (const x of [a, b, dm]) { x.userData.lod = false; x.userData.cull = false; } sky.depthTest = false; let q = null;
  return { root, set(o) { q = o; }, commit(t, c) { const { d = 2400, k = 1, tree: tk = 1, x = 0, y = 0, s = 1 } = q, st = c.stage, f = st.camLook.clone().sub(st.camPos).normalize(), h = d * Math.tan((st.fov * Math.PI) / 360) * 1.06; root.position.copy(st.camPos).addScaledVector(f, d); root.lookAt(st.camPos); const uv = st.win ? 4 : 1; /* 竖屏的窗比原画幅高得多：幕布往上下接出去，颜色和星点都接着原来的算 */ sky.uniforms.uV.value = uv; a.scale.set(h * 2.3, h * uv, 1); tree.position.set(x * h, y * h, 0); tree.scale.setScalar(h * s); sky.uniforms.uK.value = k; bark.uniforms.uT.value = dots.uniforms.uT.value = tk; } };
});
/** 瘫坐：两膝支着，小臂搭在膝上，手耷拉着。7-3 坐下、7-4 一直是它。sigh 叹气往下塌，lean 往前凑 */
const TAN = (sigh, lean) => ({ base: 'stand', hips: [0, -0.885, -0.24], lean: [8 + 4 * sigh, 0, 0], spine: [24 + 15 * sigh + 10 * lean, 3, 2], head: [4, 0, 0], legL: { p: [0.17, 0, 0.50], pole: [0.35, 1, 0.5], foot: [0, 16] }, legR: { p: [0.19, 0, 0.36], pole: [0.45, 1, 0.5], foot: [0, 20] }, armL: { p: [0.22, -0.46, 0.66], pole: [1, -0.2, 0], fingers: [-0.35, -0.75, 0.45], palm: [-0.2, -0.45, -0.8], hand: 'relax' }, armR: { p: [0.20, -0.54, 0.56], pole: [1, -0.2, 0], fingers: [-0.5, -0.8, 0.3], palm: [-0.2, -0.4, -0.8], hand: 'relax' }, tail: { lift: -30, curl: 150, side: 70 } });
/** 某人声音的慢包络 0..1：他说话时，周围的光跟着亮一亮，不是跟着字眼闪 */
const voice = (c, who) => { let v = 0; for (const l of c.shot.lines || []) if (l.who === who) { const x = c.t - l.at; if (x < -0.3 || x > (l.dur ?? 1) + 0.6) continue; const e = l.env, p = Math.floor(x * 25); let s = 0, n = 0; for (let i = -6; i <= 6; i++) { const g = Math.exp(-i * i / 14), q = p + i; n += g; s += g * (q < 0 ? 0 : e ? (q < e.length ? +e[q] / 9 : 0) : q < l.dur * 25 ? 0.5 : 0); } v = Math.max(v, s / n); } return clamp(v * 1.7); };
/** 夜里照在脸上的那一小片暖光：只有光斑，没有灯。from 光从哪儿来，to 落在哪儿，deg 张角 */
const ban = (c, from, to, k, deg = 9, beam = 0) => c.fx('yanguang', { from: [from, from.clone().add(V(0.0005, 0, 0))], to, k: 1, spot: k, beam, glow: 0, spread: deg, len: 6 });
/** 把脸摆到指定的朝向：fwd 脸朝哪儿（世界方向），roll 头歪多少（度，0 = 头顶朝天）。趴着、俯着的人，脸歪成什么样全由身子带，写角度写不准，所以量一次、补一次。eye 眼珠另外看哪儿（世界点），不写就顺着脸。替代 gaze，写在 at 之后 */
const tou = (w, fwd, { roll = 0, eye = null, k = 1, chest = 0, max = [22, 13], side = 0 } = {}) => {
  const F = V(...fwd).normalize(), R = V().crossVectors(V(0, 1, 0), F).normalize(), U = V().crossVectors(F, R).applyAxisAngle(F, (roll * Math.PI) / 180), D = 57.2958; w.gaze(w.point('eye').clone().addScaledVector(F, 8), k, { head: 1, chest });
  for (let i = 0; i < 4; i++) { const f = w.dir('head').clone(), u = w.dir('head', [0, 1, 0]).clone(); w.head({ roll: (-D * V().crossVectors(u, U).dot(f)) / 0.62 }); }
  if (eye) { const d = eye.clone().sub(w.point('eye')).normalize(), x = d.dot(w.dir('head', [1, 0, 0])), y = d.dot(w.dir('head', [0, 1, 0])), z = d.dot(w.dir('head')); w.eyes({ yaw: clamp(Math.atan2(x, Math.max(z, 0.05)) * D * 0.8, -max[0], max[0]) + side, pitch: clamp(-Math.asin(clamp(y, -1, 1)) * D * 0.8, -max[1], max[1]) }); } return w;
};
const eyesOf = (w) => [w.point('eyeL').clone(), w.point('eyeR').clone()];

/** 看着 T、离它 D 远，同时让近处的 K 正好落在画面的 (sx, sy)：反推机位。返回 { p, l, fov } */
const jia = (T, D, fov, K, sx, sy) => {
  const h = Math.tan((fov * Math.PI) / 360), P = V(), f = V(), r = V(), u = V(), at2 = (a, e) => { f.set(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)); P.copy(T).addScaledVector(f, -D); r.crossVectors(f, V(0, 1, 0)).normalize(); u.crossVectors(r, f); const d = K.clone().sub(P), z = d.dot(f); return [d.dot(r) / (z * h * 2.2) - sx, d.dot(u) / (z * h) - sy]; };
  let a = 0.2, e = 0.2; for (let i = 0; i < 12; i++) { const q = at2(a, e), A = at2(a + 1e-3, e), E = at2(a, e + 1e-3), m = [(A[0] - q[0]) * 1e3, (E[0] - q[0]) * 1e3, (A[1] - q[1]) * 1e3, (E[1] - q[1]) * 1e3], det = m[0] * m[3] - m[1] * m[2] || 1; a -= clamp((q[0] * m[3] - q[1] * m[1]) / det, -0.2, 0.2); e -= clamp((q[1] * m[0] - q[0] * m[2]) / det, -0.2, 0.2); } at2(a, e); return { p: P.toArray(), l: T.toArray(), fov };
};
/** 7-6 末段：五根手指当着观众的面化成五行山，全片最大的一个动作。k 0..1，T0 起头的时刻，v 走了几秒。
 *  机位在家的后头：第一格起，右下角就是家里那片雪、雪上仰着头的小猴；手在她头顶，顶天立地。先用长焦把手压到跟前，一边往后退一边放宽，手由满画幅退成五座峰，家一直压在右下角。
 *  他先还侧着身、低头朝她看，慢慢坐正；手是冷青铜，暖只有他眼光照到的那一小圈，合拢以后才从指缝里往外透 */
function huaShan(c, k, T0, v) {
  k = clamp(k); const t = T0 + v, at0 = [-26, 116, -215], s = c.set('huaguo', { mode: 'frost', twig: 0, orb: false, key: false, near: false, stars: 0, air: 1.0 }), HX = [-1, 8.2], G = s.height(...HX), hk = k; c.look({ bg: 0x0a1426 });
  // an：五峰合拢，灯芯、手前的暖雾、照在山壁上的暖一起压下去，只剩缝里一点橘；头一回看见整座亮山，得是 7-7
  const an = 1 - 0.90 * smooth((k - 0.56) / 0.36), q = smooth((k - 0.30) / 0.66), y = clamp((k - 0.62) / 0.3), P = V(...at0), HOME = V(HX[0], G, HX[1]);
  // 距离走指数，手在画面里的大小由视角补着：前半几乎不变，后半才退成一座山。手掌一直正对着机位
  const camAt = (q) => { const D = Math.exp(lerp(Math.log(330), Math.log(640), q)), HH = lerp(100, 245, q); return jia(V(P.x + lerp(3, 26, q), P.y + lerp(13, 2, q), P.z), D, (Math.atan(HH / 2 / D) * 360) / Math.PI, HOME.clone().add(V(0, 3.5, 0)), lerp(0.76, 0.72, q), lerp(-0.72, -0.74, q)); }, a = camAt(q), AZ = (Math.atan2(a.p[0] - a.l[0], a.p[2] - a.l[2]) * 180) / Math.PI - 4.6 * q;
  const h = c.actor('wuxingshan').stand({ at: at0, A: AZ, tilt: 38 - 30 * smooth(k / 0.95) }), pp = h.point('palm').clone(), sitUp = at(v, 0.25, 1.05, 'io'), w = wu(c).scale(PALM.manFor(150)).at(pp.clone().add(V(0, -0.4, 0))).face(AZ + lerp(38, 4, sitUp)).pose('lotus').lean([lerp(20, 0, sitUp), 0, 0]).spine([lerp(16, 0, sitUp), 0, lerp(-6, 0, sitUp)]).gaze(HOME, 1, { head: 0.95, chest: 0.2 }); w.u('uEye', 0.3);
  h.hua(hk, { eyes: eyesOf(w), moss: 0.12, pines: 0.25, lamp: lerp(0.35, 1, an), r: lerp(0.006, 0.036, an), halo: lerp(4, 13, an), mist: 0.7, haze: 0.75 * an, lit: lerp(0.045, 1.15, smooth((k - 0.34) / 0.22)) * an }); if (k > 0.66) w.root.visible = false;
  const LP = h.point('lamp').clone();
  // 石头一节节长出来：碎石往下滚，石粉和云气往外涌
  for (const [i, d, n] of [[2, 0.34, 26], [1, 0.60, 22], [3, 0.86, 22], [0, 1.10, 18]]) if (v > d) { const p = h.point('tip' + i).clone().lerp(h.point((['thumb', 'index', 'mid', 'ring', 'pinky'][i]) + '1'), 0.45).add(V(0, 0, 9)); c.fx('debris', { key: i, kind: 'stone', pos: p, at: T0 + d, n, speed: [3, 16], cone: 80, size: [0.35, 1.7], grav: 26, floor: -400, area: 6, life: [2, 3] }); c.fx('smoke', { key: i, pos: p, at: T0 + d, n: 14, area: 9, speed: [3, 9], size: [6, 14], life: [1.4, 2.8], colors: [0x5a6f90, 0x42566f, 0x36465e], k: 0.34 }); }
  c.fx('wuxing_yun', { at: at0, k: 0.42 * y, fall: 0.35 * y, amb: 0.7 }); c.fx('motes', { pos: [P.x, P.y + 10, P.z + 70], area: [260, 140, 150], n: 320, colors: [0x9fb4d0, 0x6f86a8, 0x3a4a66], int: 0.36, size: [0.3, 0.9] });
  c.fx('a7b_ye', { d: 2600, k: 0.58, tree: 0.55, x: lerp(0.95, 1.05, q), y: lerp(0.02, 0.12, q), s: lerp(1.25, 1.05, q) });
  c.actor('xiaohou').u('uFrost', 0.4).scale(7).at(HX[0], G, HX[1]).face([LP.x, 0, LP.z]).pose('houLookup').gaze(LP); c.actor('pangma').scale(4.5).at(8.5, s.height(8, 5), 5).face(-60).pose('side').pulse(t, 0.3, 0.6, 12);
  cv(c, a); c.clip(4, 3600); c.fog({ dens: 0.00035 }); c.shadow([P.x, P.y + 14, P.z], 130); c.key({ dir: [-0.72, 0.60, 0.22], col: 0xa8c4ec, int: lerp(1.7, 2.2, q) }).fill({ dir: [0.5, 0.2, 0.8], col: 0x3f6a9c, int: lerp(0.35, 0.65, q) }).hemi({ int: lerp(0.32, 0.5, q) }).rim({ col: 0x9cc0f0, int: 0.8, dir: [-0.5, 0.7, -0.5], p: 2.6 }); c.post({ exposure: 1.25 });
  c.light(1, [HX[0] + 3, G + 16, HX[1] + 8], 0xa8c8f4, 900, 60).rays(LP, 0.11 * smooth((k - 0.35) / 0.25) * an, [1, 0.42, 0.16], 0.95, 1.2);
}
/** 小猴的脸。7-6 最后一秒和 7-7 开头三秒是同一个镜头，中间那一刀看不见：同一个机位、同一片天、胖马还卧在左后头。v 从 7-6 切到她脸上算起；7-7 的第 0 秒是 v = LIAN。
 *  0–0.8     山合上了。那片暖没灭，只是小了：从额头滑到鼻子，滑到下巴，停在胸口，她手心里
 *  1.05–2.05 （7-7 的 0.1–1.1）它慢慢暗下去；她望着上头的眼睛也跟着慢慢落下来；胖马身上的光闪了两下，也没了
 *  2.21      （7-7 的 1.25）一线橘红落在脸颊上，磬。她抬手去摸；顺着光抬起头 */
const LIAN = 0.96;
function lian(c, v) {
  const t = v - LIAN, T0 = 1.25, s = c.set('huaguo', { mode: 'lamp', lamp: 0, thaw: 0.001, orb: false, twig: 0, key: false, near: false, grove: false }), g = s.height(0, 0.4), dk = at(t, 0.10, 1.10, 'io'), on = at(t, T0, T0 + 0.10), up = at(t, 2.15, 2.75, 'io'), touch = at(t, 1.62, 2.08, 'io'), sink = at(t, 0.30, 1.10, 'io') * (1 - up);
  c.look({ bg: 0x070d1a }); c.fx('a7b_ye', { d: 10.4, k: lerp(0.50, 0.16, dk), tree: 0.55 * (1 - 0.8 * dk), x: -0.62, y: 0.02, s: 1.0 });
  const x = kid(c, '7-6').u('uFrost', lerp(0.55, 0.5, dk) * (1 - at(t, 2.2, 3.4))).at(0, g, 0.4).face([0.9, 0, 3]).pose('houLookup').alive({ blink: 0 }); idle(x, t, 0.5);
  x.mood('盼').mood('怕', 0.7 * dk).mood('盼', at(t, 1.9, 2.5)).expr({ brow: 0.6, wide: 0.35 }, 0.8 * (1 - dk)).expr({ wide: 0.6, brow: 0.6 }, at(t, T0 + 0.2, T0 + 0.45) * 0.8);
  const e0 = V(0.06, g + 0.66, 0.6), dir = [0.30, 0.12, 0.92], UP = V(3.5, g + 4.2, 4.0); x.gaze(UP, 1).gaze([0.8, g + 0.55, 3], sink).expr({ blink: Math.max(blink(v, 0.62, 0.17), blink(t, 0.6, 0.2), blink(t, T0 + 0.10, 0.16), blink(t, 2.2, 0.18)) });
  const e = x.point('eye').clone(), el = x.point('eyeL').clone(), D = V(...dir).normalize(), ck = el.clone().add(V(0.036, -0.06, 0.04)), ch = x.point('neck').clone().add(V(0.02, -0.085, 0.13)); // ck 他左脸，镜头右边；ch 胸口
  // 手一直捂在胸口那点暖上；暖没了，它还在那儿捂着；然后去摸脸上那一线
  x.arm('L', { p: ch.clone().add(V(0.055, -0.015, 0.015)), space: 'world', pole: [1, -1, 0.2], fingers: [-0.85, 0.45, 0.1], palm: [-0.1, 0.1, -1], hand: 'relax' }, 1 - touch); if (touch > 0) x.arm('L', { p: ch.clone().add(V(0.055, -0.015, 0.015)).lerp(ck.clone().add(V(0.05, -0.075, 0.03)), touch * (1 - 0.35 * up)).add(V(0.03, 0, 0.05).multiplyScalar(Math.sin(touch * Math.PI))), space: 'world', pole: [1, -1, 0.2], fingers: [-0.35, 0.8, -0.1], palm: [-0.6, 0.1, -0.7], hand: 'relax' }, 1);
  const o = (a) => ({ p: [e.x + a[0], e.y + a[1], e.z + a[2]], l: [e.x + a[3], e.y + a[4], e.z], fov: a[5] }); cv(c, mixCam(mixCam(o([0.44, -0.10, 1.56, 0.08, -0.085, 21]), o([0.30, -0.16, 1.35, 0.12, -0.01, 19]), at(v, -0.6, 2.2, 'io')), o([0.32, -0.24, 1.40, 0.12, 0.02, 19]), at(t, 0.8, 2.95, 'io'))); c.clip(0.06, 11); c.focus(e, 0.35); c.hand(0.003, 0.35);
  const fl = t < 0 ? 0.55 : (t < 1.15 ? 0.55 + 0.45 * hit(t, 0.28, 6) - 0.5 * win(t, 0.12, 0.27, 0.05, 0.03) - 0.45 * win(t, 0.62, 0.80, 0.05, 0.05) : 0.5) * (1 - 0.8 * at(t, 0.85, 1.15)), PM = [-1.30, -2.6], pm = c.actor('pangma').scale(0.86).at(PM[0], s.height(...PM) - 0.03, PM[1]).face(40).pose('sleep').tint(0x3a4a64, 0.62).mood('睡').pulse(t, 0.4 * fl, 0.2); pm.lamp(c, 0, 0.5 * fl); pm.ground(s.height, { shade: 0.8, glow: 0.8 });
  // —— 光。前一半是那片暖，后一半是那一线；中间一眨眼的工夫什么都没有，只剩雪自己的一点蓝
  const sl = at(v, -0.06, 0.74, 'io'), wm = 1 - at(t, 0.15, 1.05, 'io'), to = e.clone().add(V(0.02, 0.09, 0.05)).lerp(e.clone().add(V(0.015, -0.10, 0.08)), clamp(sl * 1.7)).lerp(ch, smooth(clamp(sl * 1.9 - 0.9))), fr = to.clone().addScaledVector(V(0.45, 0.55, 0.85).normalize(), 2.2);
  if (wm > 0.003) ban(c, fr, to, wm, 5.2); c.light(1, wm > 0.003 ? to.clone().add(fr.clone().sub(to).setLength(0.13)) : ck.clone().addScaledVector(D, 0.12), ORANGE_LIT, wm > 0.003 ? 0.020 * wm : 0.0018 * on, wm > 0.003 ? 0.36 : 0.3);
  c.light(2, e.clone().add(V(0.35, 0.55, -0.6)).lerp(e.clone().add(V(-0.7, 0.35, 0.5)), on), on > 0.5 ? 0x7fa0e0 : 0x9fc4ff, lerp(lerp(1.3, 0.30, dk), 0.22, on), 1.8).light(3, e.clone().add(V(-0.75, 0.5, 0.75)), 0x9cbcf0, 0.85 * (1 - 0.88 * dk) * (1 - on), 1.9); x.tint(0x8a6650, 0.4 * dk + 0.28 * on * (1 - 0.6 * up));
  c.fill({ int: lerp(0.18, 0.05, dk) }).hemi({ int: lerp(0.14, 0.05, dk) }).rim({ col: 0x8fb4ff, int: 0.57, dir: [lerp(0.5, -0.8, on), lerp(0.6, 0.4, on), -0.6], p: 2.6 }); c.post({ exposure: lerp(1.25, 1.12, dk) });
  if (t < T0) { c.key({ dir: [0.45, 0.62, -0.62], col: 0x9cc0f0, int: 0.75 * (1 - 0.85 * dk) }); c.shadow([0, g + 0.5, 0.4], 1.0); return; }
  // 主光尽量正对着脸：皮肉透光不认影子，光一斜整张脸都会泛红；缝板挡住主光，只漏一线
  c.key({ dir, col: 0xffa468, int: 2.9 * on }); c.shadow(e0, 3.4); c.fx('a7b_feng', { at: ck.clone().addScaledVector(D, 1.0), dir, n: 1, w: lerp(0.026, 0.085, at(t, 1.9, 2.9)), tilt: 0.22, size: 6 });
}
/** 7-5 后半：a 起近处看手心，b 起升到高处。人还是坐着、手还是托着那颗核，两个画面里是同一个姿势 */
function he(t, c, a, b) {
  const wide = t >= b, S = wide ? 8 : 15, s = c.set('zhangxin', { mode: 'hand' });
  const TL = (22 * Math.PI) / 180, gr = at(t, b + 0.15, c.dur + 0.3, 'io'), FL = 52;
  if (!wide) c.actor('foshou').scale(S).pose('hold').pose5({ index: [20, 14, 8], mid: [17, 14, 8], ring: [18, 14, 9], pinky: [22, 16, 10], thumb: [10, 12, 16] }).aim([0, 0.05, 1], [0, 1, -0.05]).palmAt(V(0, 0, 0)).forearm([0, -0.8, -0.6]).fade(1);
  else c.actor('foshou').scale(S).pose('hold').pose5({ index: [FL + 5 * gr, 22, 12], mid: [FL + 3 + 5 * gr, 22, 12], ring: [FL + 6 + 5 * gr, 24, 13], pinky: [FL + 9 + 5 * gr, 26, 14], thumb: [18, 16 + 4 * gr, 22] }).aim([0.10, Math.sin(TL), -Math.cos(TL)], [0, Math.cos(TL), Math.sin(TL)]).palmAt(V(0, -0.05, 0)).forearm([0, -1, -0.15]).fade(1); // 手腕在下、五指朝上，掌心朝着我们，微微往里拢：和 7-4、7-6 是同一只手
  const turn = at(t, a + 0.50, a + 0.80, 'io'), k0 = at(t, a + 0.52, a + 0.84, 'io'), k1 = at(t, a + 0.66, a + 0.94, 'io'), k2 = at(t, a + 0.78, a + 1.06, 'io'), sq = win(t, a + 1.0, b + 0.5, 0.10, 0.3), HM = V(-2.2, 0.35, 1.9);
  const w = wu(c).at(0, 0, 0).floor(0).face(0).pose('lotus').pose({ legR: { p: [-0.16, 0.02, 0.66], pole: [1, 0.05, 0.75], foot: [-8, -8], air: 1 }, legL: { p: [-0.36, 0.02, 0.36], pole: [1, 0.05, 0.75], foot: [18, 0], air: 1 } });
  w.arm('L', { p: [0.20, -0.60, 0.50], pole: [1, -0.2, -0.4], fingers: [-0.15, -0.35, 0.9], palm: [0, -1, 0.1], hand: 'relax' }); w.alive({ breathe: 0.8, drift: 0, blink: 0 }).spine([4 * sq, 0, 0]).tailTo([[0.10, 0.09, -0.24], [0.26, 0.07, -0.26], [0.42, 0.07, -0.14], [0.50, 0.08, 0.02]]);
  const up = at(t, a - 0.3, a + 0.2), HP = V(-0.12, 0.62, 0.50).lerp(V(-0.10, 0.70, 0.46), wide ? 1 - 0.6 * at(t, b, b + 1.2) : up).add(V(0, 0.012 * sq, -0.02 * k2)); w.arm('R', { p: HP, space: 'world', pole: [1, -1, -0.1], fingers: [0.62, 0.02, 0.78], palm: [0.0, 0.93, 0.36], hand: 'palm' }, 1);
  const O = [2, 2, 4, 4, 8, 8, 12, 6], F = [58, 26, 40, 82, 96, 84, 98, 0], K = [k2, k2, k2, k1, k1, k0, k0, k0]; w.hand('R', O.map((v, i) => lerp(v, F[i], K[i])), 1); w.he(false);
  const pl = w.point('palmR').clone(), nU = V(0, 1, 0), core = pl.clone().addScaledVector(nU, 0.020).add(V(0.010, 0, 0.018));
  w.mood('平静').expr({ browIn: 0.75, brow: 0.45, smile: 0.06 }, 1).mood('舍不得', 0.75 * at(t, a + 0.15, a + 0.55)).gaze(core, 1 - turn, { head: 0.72, chest: 0.2 }).gaze(HM, turn, { head: 0.55, chest: 0.05 }).expr({ blink: Math.max(blink(t, a + 0.42, 0.22), blink(t, b + 0.62, 0.2)) }).head({ pitch: wide ? 3 : 0, roll: -4 * turn });
  c.say(w, '悟空');
  const e = w.point('eye').clone(), see = win(t, a + 0.10, a + 0.62, 0.20, 0.20);
  if (k1 < 0.9) c.fx('taohezi', { p: core, s: 0.025, rot: [1.20, 0.9, 0.5], glow: 0.30 + 0.5 * see, wet: 0.2 });
  s.set({ eyes: { from: e, to: e.clone().addScaledVector(w.dir('head'), 3), k: 0 } }); w.u('uEye', 0.24);
  c.fx('yanguang', { from: w, to: core, k: wide ? 0.5 : 0.30 + 0.45 * see, beam: wide ? 0 : 0.35 * see, spot: 0.9 * see, glow: 0.45, len: 0.75, spread: 20 });
  c.key({ dir: [-0.35, 0.8, 0.55], col: 0xf0dcb8, int: wide ? 1.0 : 1.45 }).fill({ dir: [0.7, 0.2, 0.6], col: 0x5468a8, int: 0.14 }).hemi({ int: wide ? 0.13 : 0.10 }).rim({ col: 0x8fb4ff, int: wide ? 0.9 : 0.35, dir: [0.8, 0.1, -0.7], p: 3 }).light(3, w.point('head').clone().add(V(-0.45, 0.35, 0.85)), 0xece8f2, wide ? 3.4 : 1.5, 1.7);
  if (!wide) { c.light(0, core.clone().add(V(-0.13, 0.085, 0.02)), 0xffc49a, 0.030 + 0.030 * see, 0.30).light(2, [0.55, 1.45, -0.75], 0x8fb4ff, 5, 2.0); c.cam([0.02 - 0.02 * (t - a), 1.24, 1.18], [-0.045, 0.735, 0.24], 28); c.clip(0.05, 400); c.shadow([0, 0.6, 0.2], 1.0); c.focus(core.clone().lerp(e, 0.30 + 0.5 * at(t, a + 0.45, a + 0.75)), 0.22); }
  else { const q = at(t, b - 0.2, c.dur + 0.6, 'out'), cp = [-1.3, 3.5, 14], cl = [0.30, 1.1, 0], f5 = 22.6;
    c.look({ bg: 0x070d1a }); c.fx('a7b_ye', { d: 300, k: 0.55, tree: 0, x: 0, y: 0, s: 1 }); c.light(1, [0.8, 2.3, 1.7], 0xe8dcc4, 4.5, 3.6).light(2, [0.5, 1.5, -0.7], 0x8fb4ff, 1.6, 1.5); cv(c, mixCam({ p: V(...cp).lerp(V(...cl), 0.18), l: cl, fov: f5 }, { p: cp, l: cl, fov: f5 }, q)); c.clip(0.2, 600); c.shadow([0, 0.5, 0], 6); }
  c.fx('motes', wide ? { pos: [0, 1, -3], area: [26, 12, 14], n: 260, colors: [0x9ab0e0, 0xd8c090, 0x4a5a90], int: 1.6, size: [0.015, 0.05] } : { pos: [0, 1.2, 0], area: [3, 1.5, 3], n: 110, colors: [0xd8c090, 0x8a80a0, 0x303a60], int: 0.3, size: [0.003, 0.008] });
}

export default {
  // 7-3　解谜，全片最重要的“啊”。10.8 秒，三个机位：正面 → 背后 → 正面。橘红只有一个来处：他的眼睛；可是在 7.9 秒以前，谁也看不见那道光，只看得见它落在哪儿
  //  0–0.8      两只靴子落进画面，踉跄半步，一屁股坐下来，脸跟着落进画面里，喘                先是脚，然后是脸
  //  1.0–1.4    “没有。”说完头就垂下去，眼也闭上了，一口气叹到底                              脸
  //  2.24       他睁开眼 —— 面前地上有一片光，跟家里一个颜色                                 那片光
  //  2.5–2.9    愣，顺着它抬起头：光爬上了柱子。人已经弹起来了
  //  2.86–5.7   背后近处。一柱子的橘红。猛回头找灯，左看，右看，没有；转回去，光在左；往右，光在右；他停，光停。愣住        墙上那片光
  //  5.7–6.9    抬手捂住眼 —— 灭（6.04）。半秒。松开 —— 亮，磬（6.54）                        墙上那片光
  //  6.9–       正面近景，愣着。再捂，灭（7.36）。先张开手指缝，两道光从缝里漏出来：这才第一次看见它，磬（7.94）      他的眼睛
  //  8.2–10.8   两只手慢慢放下来，光跟着手走，手心亮堂堂的。看了一会儿，松一口气：哦，在这儿呢。手指拢了拢，像怕它洒了；然后抬起头      手心，然后脸
  '7-3': (t, u, c) => {
    const L = c.line(0), C1 = 2.86, C2 = 6.90, sh = t < C1 ? 0 : t < C2 ? 1 : 2, S = V(1.2, 0, 0);
    const s = c.set('zhangxin'), W = s.wallAt(30, 2.1), F = V(W.x - S.x, 0, W.z - S.z).normalize(), R = V(-F.z, 0, F.x), front = yawTo(S, W); // F 朝柱子，R 他的右手边
    const lids = win(t, L.end + 0.30, 2.30, 0.26, 0.12), dark = Math.max(lids, win(t, 5.98, 6.68, 0.12, 0.20), win(t, 7.28, 8.16, 0.12, 0.40)), lit = 1 - dark;
    const cov = Math.max(win(t, 5.70, 6.90, 0.42, 0.40), at(t, 7.02, 7.44)), part = at(t, 7.84, 8.12), low = at(t, 8.18, 9.02, 'io');
    // 回身找灯，再转回来。眼先到，头跟上，身子最后
    const spin = (x) => kf(t + x, [[3.24, 0], [3.60, 1.04, 'out'], [3.72, 1], [4.02, 1], [4.38, -0.02, 'io'], [4.46, 0]]), side = (x) => kf(t + x, [[4.02, 13], [4.38, 19, 'out'], [4.68, 19], [4.98, -20, 'io'], [5.08, -18], [5.20, -18], [5.48, 0, 'io']]);
    const back = spin(0), up = kf(t, [[2.64, 0], [3.02, 1, 'out']]), sitK = (1 - up) * at(t, 0.14, 0.66, 'in'), land = kf(t, [[-0.3, 1.5], [0.13, 0, 'in']]);
    const jump = (a, b, h) => (t > a && t < b ? h * Math.sin(((t - a) / (b - a)) * Math.PI) : 0), hop = jump(2.70, 3.02, 0.10) + jump(3.24, 3.58, 0.15) + jump(4.04, 4.36, 0.07), FP = S.clone().addScaledVector(F, sh === 0 ? 0.42 : 0.04), GD = s.GY(FP.x, FP.z) - 0.045, w = wu(c).at(S.x, land + hop + GD, S.z).floor(GD).face(front + (sh === 0 ? 14 : side(-0.12) * 0.75 * (1 - at(t, 4.04, 4.36))) + back * 168);
    w.pose('stand'); if (t < 0.7) w.pose('land', 0.8 * win(t, 0.02, 0.8, 0.12, 0.4)); if (t < 0.2) w.pose('fall', 0.7 * (1 - at(t, 0.0, 0.16)));
    if (up > 0) w.pose('guard', 0.75 * up * (1 - at(t, 4.05, 4.35)));
    // 瘫坐：两膝支着，小臂搭在膝上，手耷拉着
    const sigh = win(t, L.end + 0.02, 2.28, 0.55, 0.5), lean = at(t, 2.40, 2.64) * (1 - at(t, 2.64, 2.78));
    if (sh === 0) w.pose({ legL: TAN(0, 0).legL, legR: TAN(0, 0).legR }, 1).hips([0, -0.12 * win(t, 0.02, 0.6, 0.11, 0.3), 0.40]); // 两脚一沾地就钉住：是屁股往后坐下去，不是脚往前蹭出去
    if (sitK > 0) w.pose(TAN(sigh, lean), sitK);
    w.alive({ breathe: lerp(2.6, 1, at(t, 1.6, 2.6)), rate: lerp(1.7, 1, at(t, 1.4, 2.4)), blink: 0 }); if (sh) w.alive(cov > 0.5 || (t > 5.3 && t < 5.7) ? 0.25 : 0.9);
    // 眼看哪儿，光就在哪儿
    const G = S.clone().addScaledVector(F, 0.74 + 0.10 * lean).addScaledVector(R, -0.30).setY(0.02), sd = side(0.05), P = s.wallAt(30 + sd * (sd > 0 ? 1.05 : 0.85), 2.75 + 0.08 * Math.sin(t * 1.3)), seek = kf(t, [[3.52, 0], [3.64, -1, 'out'], [3.76, -1], [3.92, 1, 'io'], [4.04, 1]]);
    const T = P.clone().lerp(S.clone().addScaledVector(F, -5).addScaledVector(R, 3.2 * seek).setY(1.9), clamp(back * 1.6 - 0.3)); const far0 = S.clone().addScaledVector(F, 30).addScaledVector(R, -14).setY(5); let to = sh === 0 ? (t < 2 ? far0 : G.clone().lerp(T, at(t, 2.48, 2.76, 'io'))) : T; // 闭眼以前他望着远处，光照进黑里，什么也没照着
    if (sh === 0) {
      w.gaze(S.clone().addScaledVector(F, 3).addScaledVector(R, -2.0).setY(1.15), at(t, 0.35, 0.7) * (1 - at(t, L.end + 0.05, L.end + 0.5))).gaze(G, at(t, L.end + 0.5, 2.2)).gaze(T, at(t, 2.48, 2.72)); w.head({ pitch: 24 * sigh, roll: 9 * at(t, 2.42, 2.62) - 3 });
      w.mood('困', 0.55 * win(t, 0.2, 2.35, 0.3, 0.2)).mood('愣', at(t, 2.28, 2.44) * 0.85); w.expr({ blink: Math.max(lids, blink(t, 0.62, 0.2)) });
    } else {
      w.gaze(T, 1).mood('怔', 0.85 * (1 - at(t, 8.3, 9.0))); w.head({ roll: 7 * win(t, 5.2, 5.76, 0.2, 0.3) }); w.expr({ blink: Math.max(blink(t, 3.98, 0.18), blink(t, 5.52, 0.16), blink(t, 6.94, 0.15), blink(t, 8.84, 0.2), blink(t, 10.22, 0.18), sh === 2 ? 0.96 * at(t, 7.20, 7.40) * (1 - at(t, 7.74, 7.92)) : 0) });
    }
    c.say(w, '悟空');
    // 两只手：捂上去（慢，像怕打翻）→ 指缝先开 → 放下来，手心一直朝着自己的脸，光就一直在手心里
    if (cov > 0) for (const h of 'LR') { w.arm(h, { space: 'head', p: [0.50 + 0.12 * part, -0.66, 0.90 + 0.16 * part], pole: sh === 1 ? [1, 0.15, -0.1] : [1, -0.9, 0.2], fingers: [-0.34 + 0.30 * part, 0.94, 0], palm: [-0.1, -0.05, -1], hand: 'flat' }, cov); }
    const gather = at(t, 9.75, 10.65), lift = at(t, 10.14, 10.72); // 拢一拢，抬起头
    if (low > 0) {
      // 捂着 → 摊在胸前：两头的手位各摆一次量出来，中间在世界里走一条往前鼓的弧线，手不甩出去
      for (const h of 'LR') {
        const o = h === 'L' ? -1 : 1, I = R.clone().multiplyScalar(-o), P0 = w.point('hand' + h).clone(); w.arm(h, { space: 'mid', p: [0.19 - 0.025 * gather, -0.02 + 0.03 * gather, 0.56 - 0.03 * gather], pole: [1, -0.7, -0.2], fingers: [-0.40, 0.10 + 0.12 * gather, 0.9], palm: [-0.22 - 0.16 * gather, 0.95, 0.10 * (1 - gather) + 0.12], hand: 'palm' }, 1); const P1 = w.point('hand' + h).clone();
        if (low < 1) { const mixV = (a, b) => V(...a).lerp(V(...b), low).normalize().toArray(); const G2 = P0.lerp(P1, low).addScaledVector(F, 0.10 * Math.sin(low * Math.PI)).addScaledVector(I, -0.05 * Math.sin(low * Math.PI)), X = G2.clone(); for (let i = 0; i < 3; i++) { if (i) X.add(G2).sub(w.point('hand' + h)); w.arm(h, { space: 'world', p: X.clone(), pole: [1, -0.7, -0.2], fingers: mixV([-0.1, 0.94, 0], [-0.40, 0.10, 0.9]), palm: mixV([-0.1, -0.05, -1], [-0.22, 0.95, 0.22]), hand: 'palm' }, 1); } }
        w.hand(h, 'relax', 0.9 * (h === 'R' ? gather : at(t, 9.90, 10.80))); // 两只手不一齐动
      }
    }
    const palms = low > 0 ? w.point('palmL').clone().add(w.point('palmR')).multiplyScalar(0.5) : null, ha = at(t, 8.32, 8.94) * (1 - lift), warm = low * lit;
    if (palms) { w.gaze(palms, ha, { head: 0.62 }); w.head({ pitch: 6 * ha - 6 * lift, roll: 4 * at(t, 9.3, 9.9) }).expr({ brow: 0.35, browIn: 0.35 }, ha).expr({ smile: 0.55, squint: 0.2 }, at(t, 9.35, 9.95)).crescent(0.30 * at(t, 9.35, 9.95)); w.relief(t - 8.95, 0.55); to = T.clone().lerp(palms, ha); }
    const e = w.point('eye').clone();
    s.set({ eyes: { from: e, to, k: lit, power: sh === 0 ? 2.6 : 1.15, gap: 0.12, spread: sh ? 0.15 : 0.24, beam: 0, fall: 1 } }); // 只出光斑
    c.fx('yanguang', { from: w, to, k: lit * (1 - 0.30 * ha), beam: 0.62 * at(t, 7.80, 8.10) * (1 - 0.55 * lift), len: lerp(3.4, 1.4, ha), spot: sh === 2 ? 0.40 : 0, glow: sh === 1 ? 0.35 : 0.8 });
    // —— 光：掌心是冷青铜的地，人身上一圈冷边；暖的只有他看着的地方
    w.u('uEye', (sh === 1 ? 0.16 : 0.30) * lit).tail({ lift: -34, curl: 150, side: 40 }, up); // 尾巴搭着，别竖成一根棍。回头那一眼只是眼睛亮着，还看不出是一盏灯
    c.key({ dir: sh === 0 ? [0.75, 0.62, -0.05] : [0.35, 0.55, sh === 1 ? 0.8 : -0.5], col: 0xd8a45c, int: sh === 1 ? 0.42 : sh ? 0.85 : 0.62 }).fill({ dir: [F.x, 0.05, F.z + 0.6], col: 0x5a70b0, int: 0.12 }).hemi({ int: 0.11 }).rim({ col: 0x9cc0ff, int: sh === 1 ? 1.5 : 0.25, dir: [0.85, -0.05, -0.6], p: 2.6 });
    const hd = w.point('head').clone(); c.light(2, hd.clone().addScaledVector(F, -1.3).addScaledVector(R, 0.9).add(V(0, 0.9, 0)), 0x8fb4ff, sh === 1 ? 6 : 5, 2.2); // 背后高处一盏冷光，勾头发和肩
    if (sh !== 1) c.light(3, hd.clone().addScaledVector(F, 1.0).addScaledVector(R, 0.95).add(V(0, 0.35, 0)), 0xf0eaf0, sh ? 4.4 : 2.8, 2.6); // 正面侧上方一点月色，脸才有肉色
    if (sh === 0) c.light(0, G.clone().setY(0.22), ORANGE_LIT, 0.16 * lit * at(t, 2.2, 2.44) * (1 - at(t, 2.5, 2.7)), 2); else if (palms) for (const [i, h] of [[0, 'L'], [1, 'R']]) c.light(i, w.point('palm' + h).clone().add(V(0, 0.075, 0)).addScaledVector(F, 0.01), 0xffb48a, 0.075 * warm, 0.32); // 两粒贴着手心的小灯：够照亮手，够不着脸
    c.fx('motes', { pos: [S.x + F.x * 1.2, 1.2, 0.5], area: [4, 2, 4], n: 150, colors: [0x9ab0e0, 0x6a7ab0, 0x303a60], int: 0.35, size: [0.004, 0.010] });
    // —— 机位
    const at3 = (f, r, y) => S.clone().addScaledVector(F, f).addScaledVector(R, r).setY(y);
    if (sh === 0) { cv(c, mixCam({ p: at3(3.1, -1.35, 1.05), l: at3(0.25, -0.12, 0.46), fov: 25 }, { p: at3(2.95, -1.25, 1.18), l: at3(0.35, -0.15, 0.36), fov: 25 }, at(t, 0.8, 2.9))); c.focus(w.point('head'), 0.25); }
    else if (sh === 1) { cv(c, mixCam({ p: at3(-3.0, -0.62, 1.16), l: at3(3, 0.10, 1.70), fov: 29 }, { p: at3(-2.65, -0.55, 1.18), l: at3(3, 0.10, 1.76), fov: 28 }, at(t, 4.9, 6.9))); }
    else { cv(c, mixCam({ p: at3(1.88, -1.28, 1.40), l: at3(0.10, -0.02, 1.26), fov: 21.5 }, { p: at3(1.92, -0.78, 1.62), l: at3(0.12, -0.02, 1.13), fov: 19 }, at(t, 7.9, 10.2))); c.focus(w.point('eye'), 0.4); }
    c.hand(0.004, 0.4); c.clip(0.1, 400); c.shadow(S.clone().add(V(0, 0.8, 0)), 2.2); c.fadeIn(0.18);
  },
  // 7-4　柱子是手指。12.8 秒，两个画面来回：大全（掌与佛）／他的脸。不晃，不提示
  //  0–0.3      他仰着头，还在看那根柱子
  //  0.3–3.2    一口气往后退，每秒退远一样的倍数：柱子有了指节，有了指尖，五根，连着一只手掌；手掌后头，一张垂着眼的脸      让人自己数到五
  //  1.7–2.4    他腿一软，坐下了：看得出那是个人
  //  2.6–3.5    “找到了？”
  //  3.62–      他的脸，仰着。“找到了。”点一下头  “小了点，”两根手指比了比，就这么点（和捏桃、捏太阳是同一双手指）
  //  5.6–7.2    “照不到家。”转头往右下看，睁大眼睛使劲照：光走出去三四个身位，散了，前头还是黑的。他看着那片黑
  //  7.2–9.1    如来：停。“压着，就亮。”掌心与星光随着声音亮一亮                            那张脸
  //  9.15–      他已经回过头来了。“要压多久？”像问路。停。“五百年。”                           他听的那张脸
  //  11.4–12.8  没动，只有眼里的光晃着，肩膀往下沉。11.5 咽了一口。11.7 眼睛先往右下角家那边去，头跟着转一点，停一停，回来；末了点一下头     点得几乎看不见
  '7-4': (t, u, c) => {
    const [l0, l1, l2, l3, l4] = [0, 1, 2, 3, 4].map((i) => c.line(i)), A = l1.at - 0.28, B = l2.at - 0.28, C = l3.at - 0.22, near = (t >= A && t < B) || t >= C, vo = voice(c, '如来');
    if (!near) {
      const s = c.set('zhangxin', { mode: 'hand' }), RU = V(215, 118, -420), q = t < A ? at(t, 0.25, 3.15, 'io') : 1;
      const h = c.actor('foshou').scale(150).pose('hold').pose5({ index: [44, 20, 10], mid: [48, 20, 10], ring: [50, 22, 12], pinky: [52, 24, 14], thumb: [16, 14, 22] }).aim([-0.42, 0.16, -1], [0.16, 1, 0.22]).palmAt(V(0, 0, 0)).fade(0.9), pp = h.point('palm').clone();
      const M = PALM.manFor(150), D0 = 46, sit = at(t, 1.72, 2.30, 'in'), w = wu(c).scale(M).at(pp).face(172).pose('stand'); idle(w, t, 0.5); if (sit > 0) w.pose(TAN(0.15 * win(t, 2.2, 2.9, 0.15, 0.4), 0), sit); w.gaze([10, 60, -90]).head({ pitch: -10 * sit }).tail({ lift: -34, curl: 150, side: 40 }); const e = w.point('eye').clone(), far = at(t, 1.0, 2.4);
      s.set({ eyes: { from: e, to: e.clone().add(V(4, 5, -9)), k: 1, power: 0.6, gap: 0.115 * M, spread: 0.1, beam: 0, dot: 0.010 * far, dotGap: 1 } });
      c.fx('rulai', { at: RU, scale: 230, look: [40, 40, 260], rot: [10, 0, 2], eyes: 0.40, k: at(t, 0.2, 2.2), say: vo });
      // 退：距离走指数，每一瞬退远的倍数一样；抬头的角度跟着手长高
      const D = Math.exp(kf(q, [[0, Math.log(D0)], [1, Math.log(172)]])), k = Math.log(D / D0) / Math.log(172 / D0), el = lerp(11, 17, smooth(k * 1.5)) - 3 * smooth(k * 2 - 1), up = D * lerp(0.115, 0.215, smooth(k * 1.6)), a = el * Math.PI / 180, az = lerp(0.12, 0.0, k), push = t >= B ? at(t, B - 0.6, C + 1.2) : 0, D2 = D * (1 - 0.10 * push);
      c.cam([pp.x + D2 * Math.sin(az) * Math.cos(a), pp.y + 7 + D2 * Math.sin(a), pp.z + D2 * Math.cos(az) * Math.cos(a)], [pp.x + lerp(0, 34, smooth(k * 1.6 - 0.6)), pp.y + lerp(7, 3, k) + up, pp.z], lerp(34, 38, k)); c.clip(lerp(0.3, 3, k), 3000);
      c.fog({ col: 0x020308, dens: lerp(0.0022, 0.0009, k), max: 0.9 }); c.key({ dir: [0.55, 0.62, -0.45], col: 0xe0b070, int: 1.35 * (1 + 0.22 * vo) }).fill({ dir: [-0.5, 0.3, 0.8], col: 0x4a5c9a, int: 0.34 * (1 + 0.5 * vo) }).rim({ col: 0x8fb4ff, int: 0.45, dir: [-0.6, 0.4, -0.7], p: 3 }); c.shadow(V(0, 0, 0), 110);
      // 地上那团橘红是全场唯一的暖；背后偏上一盏冷光、侧面一盏月色，把他从手掌里剪出来
      c.light(0, e.clone().add(V(0, 0.4, -0.9).multiplyScalar(M)), ORANGE, 2.0 * M * M * far, 5 * M).light(2, e.clone().add(V(-0.9, 1.1, 0.5).multiplyScalar(M)), 0xa8c8ff, 3.4 * M * M, 3.2 * M).light(3, e.clone().add(V(1.1, 0.5, 1.5).multiplyScalar(M)), 0xe8e4dc, lerp(4, 2.2, far) * M * M * (1 + 0.5 * vo), 4 * M);
      c.fx('motes', { pos: [40, 40, 90], area: [170, 90, 110], n: 220, colors: [0xd8b880, 0x8a7a60, 0x302818], int: 0.30 * (1 + 0.8 * vo), size: [0.3, 0.8] }); return;
    }
    // —— 他的脸。如来在画面左上方（镜头背后），家在右下方。他坐着，机位比坐着的他还低一点
    const LOW = -0.56, s = c.set('zhangxin'), S = V(1.2, 0, 0), v = V(0.5, 0, 0.866), r = V(-0.866, 0, 0.5), RU = S.clone().addScaledVector(v, -16).addScaledVector(r, -11.5).setY(10.5 + LOW), HM = S.clone().addScaledVector(v, -3.6).addScaledVector(r, 9).setY(-3.6 + LOW);
    const go = l1.at + 1.72, z = l4.end; // z：“五百年”说完
    const home = t < C ? at(t, go, go + 0.42, 'io') * (1 - 0.55 * at(t, B - 0.22, B + 0.25, 'io')) : kf(t, [[11.80, 0], [12.10, 1, 'io'], [12.24, 1], [12.58, 0, 'io']]), look = t < C ? at(t, go - 0.10, go + 0.12) : kf(t, [[11.66, 0], [11.78, 1, 'out'], [12.22, 1], [12.34, 0, 'io']]);
    const nod = hit(t, l1.at + 0.20, 5) * at(t, l1.at + 0.08, l1.at + 0.2) + kf(t, [[12.55, 0], [12.70, 0.85, 'io'], [12.86, 0.1, 'io']]), quiet = at(t, l4.at - 0.6, l4.at - 0.1) * (1 - at(t, 11.75, 12.05)), LV = lerp(1, 0.8, quiet), ask = 5 * at(t, l3.at - 0.25, l3.at + 0.45, 'io') * (1 - at(t, l4.at + 0.2, l4.at + 1.0, 'io')) + 6 * at(t, l4.at + 0.35, l4.at + 1.5, 'io'); // 问的时候往前探一点，听见“五百年”，肩膀慢慢沉下去。 // 静，不是定住：呼吸照旧，翎子跟着颤
    const w = wu(c).at(S).floor(0).face(yawTo(S, RU) - 16 * home + 26).pose('stand').pose(TAN(0, 0), 1).spine([4 + ask - 0.6 + 2.6 * LV * Math.sin(t * 2.1), 1.8 * LV * wob(t * 0.5, 3), 1.2 * LV * wob(t * 0.42, 6)]).tail({ lift: -34, curl: 150, side: 40 }).alive({ breathe: lerp(1, 1.25, quiet), drift: 0.6 * LV, blink: 0 });
    w.mood('平静').gaze(RU, 1).gaze(HM, t < C ? home : 0.30 * home, { head: 0.8, chest: t < C ? 0.3 : 0.05 }); if (t >= C) w.eyes({ yaw: 16 * look, pitch: 9 * look }); w.head({ pitch: 9 * nod, roll: 6 * win(t, l3.at - 0.05, l4.end + 0.2, 0.3, 0.4) });
    { const q = lerp(1.3, 0.8, quiet); w.head({ yaw: 1.6 * q * wob(t * 0.55, 5), pitch: 1.2 * q * wob(t * 0.5, 8), roll: 1.1 * q * wob(t * 0.4, 11) }); }
    w.expr({ brow: 0.45, browIn: 0.35 }, 0.8).mood('心疼', 0.45 * at(t, go + 0.2, go + 0.9) * (t < C ? 1 : 0)).expr({ wide: 0.8, brow: 0.8 }, t < C ? at(t, go + 0.15, go + 0.5) * 0.8 : 0).mood('听懂了', at(t, l4.at + 0.35, l4.at + 0.95)).expr({ blink: Math.max(blink(t, A + 0.12, 0.15), blink(t, go - 0.08, 0.16), blink(t, C + 0.75, 0.16), blink(t, 12.30, 0.20)) });
    // “小了点”：拇指和食指比出一粒米
    const tiny = win(t, l1.at + 0.86, l1.at + 2.25, 0.26, 0.55); w.arm('R', { space: 'head', p: [0.35, -0.95, 1.75], pole: [1, -0.8, 0], fingers: [-0.25, 0.9, 0.3], palm: [-0.9, 0.0, 0.3], hand: [34, 22, 40, 44, 78, 74, 4, 12] }, tiny);
    c.say(w, '悟空'); if (t > C) w.gulp(t - 11.5, 1);
    // 光：使劲往外够，够到头颤一下，再够不动了；走不出三四个身位就散尽，前头还是黑的
    const e = w.point('eye').clone(), f = w.dir('head').clone(), out = at(t, go + 0.18, go + 0.95, 'out') * (t < C ? 1 - 0.35 * at(t, l1.end - 0.25, B, 'io') : 0), strain = 1 + 0.07 * Math.sin(t * 9) * at(t, go + 0.8, go + 1.2) * (t < C ? 1 : 0), aim = e.clone().addScaledVector(f, 8).lerp(HM, 0.65 * home);
    const hush = win(t, l4.at + 0.70, z + 0.50, 0.12, 0.3), flick = 1 - hush * (0.20 + 0.20 * Math.sin(t * 23) * Math.sin(t * 7.3)); // “五百年”落下来：人没动，只有眼里的灯晃
    c.fx('yanguang', { from: w, to: aim, k: (0.55 + 0.45 * out) * flick, beam: (t < C ? 0.95 : 0.0) * out, len: 2.7 * lerp(0.35, 1, out) * strain, spot: 0.8 * out }); w.u('uEye', 0.30 * flick);
    // 星光从左上来，照着半张脸；右后一圈冷边；右半边画面留给黑
    c.key({ dir: RU.clone().sub(S).normalize().add(V(0, 0.15, 0)).toArray(), col: 0xf4e2c4, int: 1.9 * (1 + 0.18 * vo) }).fill({ dir: [-v.x - r.x, 0.1, -v.z - r.z], col: 0x5a70b0, int: 0.16 }).hemi({ int: 0.12 }).rim({ col: 0x8fb4ff, int: 0.8, dir: [0.9, 0.1, -0.6], p: 2.6 });
    c.light(3, w.point('head').clone().addScaledVector(v, -1.0).addScaledVector(r, 0.45 - 0.9 * (1 - home)).add(V(0, 0.35, 0)), 0xe8e6f0, 1.5 * (1 + 0.35 * vo), 2.6); // 脸上一点没有颜色的光，不然红脸配红眼就糊了
    c.light(2, w.point('head').clone().addScaledVector(v, 1.1).addScaledVector(r, -0.6).add(V(0, 0.7, 0)), 0x8fb4ff, 4.5, 2.4); // 背后的冷光放在他左后：翎子从右后垂下来，灯在那边就贴着它，翎梢烧白了像一道划痕
    const P0 = S.clone().addScaledVector(v, -2.7).addScaledVector(r, 0.35), Lk = S.clone().addScaledVector(r, 0.42), y = (a) => a + LOW;
    cv(c, t < C ? mixCam({ p: P0.clone().setY(y(1.12)), l: Lk.clone().setY(y(1.27)), fov: 22 }, { p: P0.clone().addScaledVector(v, -0.75).addScaledVector(r, 0.22).setY(y(1.12)), l: Lk.clone().addScaledVector(r, 0.30).setY(y(1.20)), fov: 22 }, at(t, go - 0.1, B, 'io')) : mixCam({ p: P0.clone().addScaledVector(v, 0.35).setY(y(1.14)), l: Lk.clone().addScaledVector(r, -0.78).setY(y(1.28)), fov: 21 }, { p: P0.clone().addScaledVector(v, 0.62).setY(y(1.14)), l: Lk.clone().addScaledVector(r, -0.76).setY(y(1.27)), fov: 20.5 }, at(t, C, c.dur + 0.5, 'io')));
    c.fx('motes', { pos: [S.x + 0.6, 1.3 + LOW, 1], area: [3, 1.6, 3], n: 120, colors: [0xd8c090, 0x8a80a0, 0x303a60], int: 0.35 * (1 + 0.8 * vo), size: [0.003, 0.008] });
    c.hand(0.003, 0.35); c.clip(0.1, 400); c.shadow(S.clone().add(V(0, 0.9 + LOW * 0.6, 0)), 1.6); c.focus(e, 0.4);
  },
  // 7-5　唯一的换气口。8.5 秒，前面一个死机位；然后切进去看手，再切出来看手托着他
  //  0–0.95     端坐。腰板笔直，目视前方，特别正经                                       整个人
  //  0.95–1.4   脚尖自己抖起来了：嗒嗒嗒嗒。他眼睛往下一瞟，“啪”按住                         脚
  //  1.4–1.65   又端正了。半秒
  //  1.65–2.15  尾巴从身后竖起来，左摆右摆。他眼睛往旁边一瞟，一把揪住，摁在膝上               尾巴
  //  2.35–2.8   两只耳朵扇起来。眼睛往上翻，两只手腾出来，捂住耳朵                             耳朵
  //  2.95–3.4   脚又抖了，尾巴也晃着。他就那么捂着耳朵坐着，一动不动，认命了                    脚，和那张脸
  //  3.4–3.75   叹口气，手放下来，什么都停了。抬头
  //  3.8–6.1    “我坐不住。”笑着；“你压紧点。”笑着笑着就不是味儿了。手摸到耳后，取下那颗核
  //  5.98–7.10  近处：核躺在手心里，他眼里的橘红落上去，沟纹一道道亮起来。他看了一眼，别开脸，看家那边；手指自己攥紧，先是后面几根，再食指，最后拇指压上来（4-3 是拿，这回是留）      手心，然后他的脸
  //  7.10–8.5   退远：他攥着拳头搁在胸口，底下那只大手托着他，手腕在下、五指朝上，微微拢着，一个姿势；背后一片深蓝的夜          两只手
  '7-5': (t, u, c) => {
    const L = c.line(0), half = L.at + 1.24, P = V(0, 0, 0), cA = 5.98, cB = 7.10; if (t >= cA) return he(t, c, cA, cB);
    const s = c.set('zhangxin', { mode: 'hand' }); c.actor('foshou').scale(15).pose('hold').pose5({ index: [20, 14, 8], mid: [17, 14, 8], ring: [18, 14, 9], pinky: [22, 16, 10], thumb: [10, 12, 16] }).aim([0, 0.05, 1], [0, 1, -0.05]).palmAt(P).forearm([0, -0.8, -0.6]).fade(1);
    const foot = win(t, 0.95, 1.42, 0.06, 0.05) + win(t, 2.95, 3.52, 0.10, 0.10), tailK = win(t, 1.62, 2.24, 0.14, 0.10), tailB = win(t, 2.88, 3.55, 0.2, 0.2), ear = win(t, 2.34, 2.92, 0.05, 0.10);
    const tap = foot * Math.max(0, Math.sin((t - 0.95) * Math.PI * 2 * 7.0)), prim = 1 - at(t, 3.38, 3.8); // 每秒七下
    const w = wu(c).at(0, 0, 0).floor(0).face(0).pose('lotus').pose({ legR: { p: [-0.16, 0.02, 0.66], pole: [1, 0.05, 0.75], foot: [-8 - 30 * tap, -8], air: 1 }, legL: { p: [-0.36, 0.02, 0.36], pole: [1, 0.05, 0.75], foot: [18, 0], air: 1 } }).toes({ R: -20 * tap });
    const KNEE = { p: [0.20, -0.60, 0.50], pole: [1, -0.2, -0.4], fingers: [-0.15, -0.35, 0.9], palm: [0, -1, 0.1], hand: 'relax' }; w.arm('LR', KNEE);
    const guai = 1 - at(t, 1.28, 1.44); w.lean([-3 * prim, 0, 0]).spine([-3 * prim, 0, 0]).alive({ breathe: 0.5 * (1 - guai), drift: 0, blink: 0 });
    const sigh = win(t, 3.38, 3.98, 0.22, 0.34); w.spine([12 * sigh, 0, 0]);
    // 眼先瞟过去，头不动，手才动
    const lkF = win(t, 1.06, 1.50, 0.06, 0.10), lkT = win(t, 1.78, 2.30, 0.06, 0.10), lkE = win(t, 2.44, 2.86, 0.06, 0.12), up = at(t, 3.55, 3.84) * (1 - at(t, half + 0.10, half + 0.55)); w.gaze([0, 1.05, 6], 1, { head: 1, chest: 0 }); w.eyes({ pitch: 26 * lkF - 26 * lkE + 5 * sigh, yaw: 30 * lkT - 10 * lkF });
    // 三次按：每次都是“啪”一下，手到，东西就停
    const slap = (a, b, x, y = 0.10) => kf(t, [[a, 0], [a + 0.11, 1, 'in'], [b, 1], [b + 0.24, 0, 'io']]);
    const ft = w.point('footR').clone().add(V(0, 0.10, 0.06)), a1 = slap(1.33, 2.62); w.arm('R', { p: ft, space: 'world', pole: [1, 0, -0.3], fingers: [0.35, -0.35, 0.8], palm: [0, -1, 0.1], hand: 'relax' }, a1);
    const tg = V(0.33, 0.30, 0.30), a2 = slap(2.10, 2.62); w.arm('L', { p: tg, space: 'world', pole: [1, 0, -0.6], fingers: [0.1, -0.4, 0.8], palm: [0.1, -1, 0], hand: 'fist' }, a2);
    const a3 = kf(t, [[2.70, 0], [2.90, 1, 'in'], [3.44, 1], [3.86, 0, 'io']]); w.arm('LR', { space: 'head', p: [1.06, -0.42, 0.18], pole: [1, -0.5, 0.1], fingers: [-0.12, 0.98, -0.12], palm: [-1, 0, -0.1], hand: 'flat' }, a3);
    // 尾巴：平时搭在身后；抖起来像根不服管的旗杆；被揪住就顺着膝盖躺平，只剩尖尖还在挣
    const wag = Math.max(tailK, 0.9 * tailB), sway = Math.sin((t - 1.62) * Math.PI * 2 * 3.4), tx = 0.10 * sway * wag, mix3 = (a, b, k) => a.map((x, i) => lerp(x, b[i], k)), held = a2 * (1 - tailB);
    const REST = [[0.10, 0.09, -0.24], [0.26, 0.07, -0.26], [0.42, 0.07, -0.14], [0.50, 0.08, 0.02]], FLAG = [[0.14, 0.10, -0.24], [0.33, 0.24, -0.22], [0.38 + tx * 0.5, 0.50, -0.16], [0.44 + tx * 1.7, 0.74, -0.12]], LAP = [[0.18, 0.12, -0.20], [0.36, 0.20, -0.02], [0.33, 0.27, 0.24], [0.27, 0.27 + 0.05 * Math.abs(Math.sin(t * 17)) * win(t, 2.2, 2.62, 0.05, 0.1), 0.42]];
    w.tailTo(REST.map((p, i) => mix3(mix3(p, FLAG[i], wag), LAP[i], held)));
    w.ears({ L: ear * 26 * Math.sin(t * 46), R: ear * 24 * Math.sin(t * 46 + 0.9) });
    // 脸：好学生（眉平、眼睁圆、嘴抿成一条线，收着下巴，头一秒什么都不动；借“听懂了”的抿唇，不然唇缝里透一线牙，又成坏笑；脚尖抖了也只有眼珠往下瞟）→ 憋着 → 认命 → 抬头，笑着；笑一点点没了
    w.mood('平静').expr({ smile: -0.15, brow: 0.2, lid: 0.02 }, 1).expr({ brow: 0.7, wide: 0.4 }, Math.max(lkF * (1 - guai), lkT, lkE)).mood('听懂了', guai).expr({ brow: 0.45, browIn: -0.12, smile: -0.42, flat: 0.9, wide: 0.75, squint: 0, lid: 0 }, guai).side('L', { smile: 0, brow: 0 }, guai).expr({ lid: 0.34, brow: 0.5, smile: -0.4 }, win(t, 2.98, 3.7, 0.18, 0.2)); w.mood('强笑', at(t, 3.62, 3.92) * (1 - 0.92 * at(t, half - 0.15, half + 0.40))).expr({ smile: 0.10, browIn: 0.75, brow: 0.45 }, at(t, half + 0.45, L.end + 0.2)).expr({ blink: Math.max(blink(t, 1.52, 0.13), blink(t, 2.30, 0.12), blink(t, 3.5, 0.28), blink(t, half - 0.06, 0.18)) });
    w.head({ pitch: -20 * up + 7 * sigh + 6 * guai, roll: 5 * at(t, L.at + 0.1, L.at + 0.5) * (1 - at(t, half, half + 0.5)) });
    // 取核：手从膝上摸到耳后（不用看），捏下来，拿到面前，摊开
    const T1 = half + 0.02, T2 = T1 + 0.42, T3 = T2 + 0.62, hold = at(t, T2 + 0.06, T3, 'io'); w.arm('R', { space: 'head', p: [1.0, 0.02, -0.34], pole: [1, -0.3, -0.2], fingers: [-0.5, 0.7, -0.4], palm: [-0.9, 0, 0.2], hand: 'pinch2' }, at(t, T1, T2, 'io') * (1 - hold));
    const HP = V(-0.12, 0.62, 0.50); if (hold > 0) { w.arm('R', { p: HP.clone(), space: 'world', pole: [1, -1, -0.1], fingers: [0.10, 0.06, 1], palm: [0.05, 1, -0.06], hand: 'palm' }, hold); w.hand('R', 'relax', hold * 0.35); }
    const off = t > T2 + 0.02; w.he(off ? 'palmR' : 'ear'); if (hold > 0) w.gaze(w.point('palmR').clone(), at(t, T2 + 0.25, T3 + 0.05), { head: 0.8, chest: 0.2 });
    c.say(w, '悟空');
    const e = w.point('eye').clone(), pl = w.point('palmR').clone(); s.set({ eyes: { from: e, to: e.clone().addScaledVector(w.dir('head'), 3), k: 0 } }); c.fx('a7b_yan', { e: eyesOf(w), r: 0.09, k: 0.4 * (1 - 0.5 * hold) });
    c.key({ dir: [-0.35, 0.8, 0.55], col: 0xf0dcb8, int: 2.0 }).fill({ dir: [0.7, 0.2, 0.6], col: 0x5468a8, int: 0.12 }).hemi({ int: 0.10 }).rim({ col: 0x8fb4ff, int: 0.35, dir: [0.8, 0.1, -0.7], p: 3 }).light(3, w.point('head').clone().add(V(-0.45, 0.35, 0.85)), 0xece8f2, 1.7, 1.7);
    c.light(0, pl.clone().add(V(0.0, 0.085, -0.02)), 0xffb48a, 0.07 * hold, 0.36).light(2, [0.55, 1.45, -0.75], 0x8fb4ff, 5, 2.0);
    c.cam([0.10, 0.86, 3.35], [0.02, 0.555, 0], 22.5); c.clip(0.05, 400); c.shadow([0, 0.5, 0], 1.4); c.focus(e, 0.3);
    c.fx('motes', { pos: [0, 1.2, 0], area: [3, 1.5, 3], n: 110, colors: [0xd8c090, 0x8a80a0, 0x303a60], int: 0.3, size: [0.003, 0.008] });
  },
  // 7-6　整部片子为这四句话存在。14.8 秒，一个机位，一上一下两张脸，当中一臂的黑；然后那只手当着我们的面化成山；最后落在小猴脸上
  //  0–0.9      雪地。小猴坐着等，仰着头，脸上有一片很淡的暖。上头一只大手托着他，他从指缝里探下身来               小猴
  //  0.75–2.7   “大王？”边说边站起来。停。“在。”小猴往前挪了两步                                 两张脸
  //  4.3–5.8    “灯，”眼睛躲开了一下，又看回来，“是我吃的。”说完彻底躲开了，光跟着晃开，小猴脸上一暗。过一会儿，又移回来       光
  //  7.15–8.4   小猴伸手去够他垂下来的手指，差一点点。“甜吗？”是真想知道                          那条缝
  //  8.4–10.4   悟空愣住，眼里的光晃了一下。抿了抿嘴。“甜。”                                     悟空
  //  10.4–11.0  光轻轻晃。他看着她，舍不得（4.3 秒起镜头一直在匀速往前挪，这时两张脸最近）
  //  11.0–11.4  托着他的手开始收，五指往里拢。他最后看她一眼，身子往掌心里缩回去。小猴往前追了半步，又站住
  //  11.4–13.84 切到低处仰看：整只手顶天立地，拢成一盏灯笼，从指尖往掌根化成山岩（huaShan）；五峰一合，灯跟着暗下去，亮的山留给 7-7。家在右下角，小小一片雪
  //  13.84–     小猴的脸，仰着。暖色从额头滑到鼻子，滑到下巴，停在胸口。灯没走。7-7 从这一格接着往下（lian）
  '7-6': (t, u, c) => {
    const [a0, a1, a2, a3, a4] = [0, 1, 2, 3, 4].map((i) => c.line(i)), cl = c.dur - 3.8, H0 = cl + 0.42, H1 = c.dur - 0.96; if (t >= H1) return lian(c, t - H1); if (t >= H0) return huaShan(c, (t - H0) / (H1 - H0 - 0.10), H0, t - H0);
    const s = c.set('huaguo', { mode: 'frost', moteAt: [0, 2, 2], near: false, grove: false }), ZZ = -1.0, q = at(t, a2.at, cl + 0.42, 'lin'), CZ = lerp(6.05, 5.02, q), FAR = CZ + ZZ + 9.4, FD = V(0.60, 0, 0.80).normalize(), Kx = (m) => V(-0.47 + FD.x * m, 0, ZZ + 0.36 + FD.z * m), m1 = 0.17 * at(t, 2.74, 3.74, 'io'), m2 = 0.09 * at(t, cl + 0.10, cl + 0.40, 'io'), KP = Kx(m1 + m2), g = s.height(-0.34, ZZ + 0.45); KP.y = s.height(KP.x, KP.z);
    c.look({ bg: 0x070d1a }); c.fx('a7b_ye', { d: FAR - 0.6, k: 0.50, tree: 0.55, x: -0.55, y: 0.02, s: 1.0 });
    // —— 小猴
    const up = at(t, 0.68, 1.18, 'io'), rc = at(t, 7.12, 7.74, 'io') * (1 - 0.55 * at(t, a3.end + 0.5, a3.end + 1.3)), chase = at(t, cl + 0.08, cl + 0.34), x = kid(c).scale(1.2).at(KP.x, KP.y + 0.045 * (up > 0 && up < 1 ? Math.sin(up * Math.PI) : 0), KP.z).face(V(KP.x + FD.x, 0, KP.z + FD.z)).pose('houStand').alive({ blink: 0 });
    if (m1 > 0 && m1 < 0.17) x.walk(m1, { arms: 0, stride: 0.42, lift: 0.05 }, win(t, 2.74, 3.80, 0.10, 0.12)); if (m2 > 0 && m2 < 0.09) x.walk(m2, { arms: 0, stride: 0.36 }, 0.8 * win(t, cl + 0.10, cl + 0.42, 0.08, 0.08)); idle(x, t, 0.6); if (up < 1) x.pose('houSit', 1 - up);
    x.mood('盼').mood('好奇', at(t, a2.end + 1.1, 7.3) * (1 - at(t, cl, cl + 0.3))).expr({ browIn: 0.7, brow: 0.35 }, 0.85).lean([(up > 0 && up < 1 ? 12 * Math.sin(up * Math.PI) : 0) + 7 * rc + 8 * chase, 0, 0]);
    // —— 他，和托着他的那只手。掌根在画外右上，手心斜朝天：食指平伸在他胸口底下，小臂就搭在它上头；中指、无名指从掌缘翘起来，像两根栏杆，他从栏杆缝里探出上半身；拇指在他背后，虚着。11 秒往后五指往里拢，接下一个画面那只竖着的手
    const cu = (d, a, b) => { const k = at(t, cl + d, cl + d + 0.95, 'io'); return a.map((v, i) => lerp(v, b[i], k)); };
    const E = V(0.20, g + 1.115, ZZ + 0.72), h = c.actor('foshou').scale(3.5).pose('flat').pose5({ thumb: cu(0.2, [6, 40, 35], [18, 46, 38]), index: cu(0.15, [24.3, 3.1, -0.7], [32, 14, 8]), mid: cu(0, [29.1, 64.4, 12], [38, 72, 22]), ring: cu(0.06, [27, 58, 18], [36, 66, 24]), pinky: cu(0.1, [46, 56, 22], [54, 62, 26]), yaw: [0, 1, 2.5, -6.3, -4] }).aim([-0.765, -0.386, 0.516], [-0.348, 0.921, 0.173]).fade(1); h.at(0, 0, 0); const o = h.point('tip1').clone(); h.at(V(0.16, g + 0.64, ZZ + 0.66).sub(o)); h.lampColor(0xc8b088).lamp(0.13, { r: 0, at: V(0.30, g + 1.95, ZZ + 1.5) }); // 只照这只手的一点暗金：甲片、指节的横褶、指沿靠它读出来，仍比两张脸暗
    // 眼睛：看她 →“灯，”躲开一下 → 看回来认了 → 躲开（光晃到雪地上）→ 回到她脸上
    const dodge = win(t, a2.at + 0.26, a2.at + 0.78, 0.09, 0.11), away = win(t, a2.end + 0.10, a2.end + 1.35, 0.30, 0.45), sorry = at(t, a2.at - 0.10, a2.at + 0.45) * (1 - at(t, 6.95, 7.75)), fl = Math.sin(t * 21) * Math.sin(t * 7.7), f1 = win(t, a3.end + 0.22, a3.end + 0.85, 0.12, 0.3), f2 = win(t, a4.end + 0.10, cl + 0.05, 0.12, 0.12), flick = 1 - 0.30 * f1 * (0.6 + 0.6 * fl) - 0.26 * f2 * (0.6 + 0.6 * fl);
    // 脸一直摆平了给人看（头顶朝天，只歪一点点）：他俯着身子，脸要是也跟着扣下去，眉梢就翻到天上，认错也成了坏笑。看她，主要是眼珠在看
    const say4 = win(t, a4.at - 0.05, a4.end + 0.2, 0.15, 0.4), last = at(t, cl + 0.02, cl + 0.24), back = at(t, cl + 0.12, cl + 0.46, 'io'), still = Math.max(win(t, a3.end + 0.05, a4.at, 0.1, 0.2), f2), wb = 1 - still, EK = x.point('eye').clone();
    const w = wu(c).scale(1.12).at(E.x + 0.6, E.y - 0.2, E.z - 0.4).face([-4, 0, 3.4]).pose('prone').spine([-20 * back, 0, 0]); w.alive({ blink: 0 }).u('uSoot', 0.10).nightFur?.(0.3); w.hide('taoA', 'taoB', 'hupiF'); // 趴着时腰上那两条丝绦直直垂在暗处，像两根黑杆子，收起来；虎皮裙上那层毛埋在指头后头的暗处，看不见，也省下。脸上的炉灰也擦到只剩一点：冷光底下它是一圈灰紫，成了另一个人
    const FX = -0.83 + 0.48 * away + 0.08 * dodge - 0.05 * last + 0.016 * wb * wob(t * 0.5, 2), FY = -0.26 - 0.05 * sorry - 0.06 * away - 0.04 * say4 + 0.012 * wb * wob(t * 0.43, 7), SN = V(0.55, g + 0.02, ZZ + 1.15); // SN：躲开她的时候，眼睛落在手边的雪上
    tou(w, [FX, FY, 0.55], { roll: -4 + 3 * sorry - 5 * last + 1.0 * wb * wob(t * 0.4, 5), eye: EK.clone().lerp(SN, Math.max(0.8 * dodge, away)), max: [20, 13] });
    for (let i = 0; i < 2; i++) w.at(w.w.p.clone().add(E.clone().add(V(0.17, 0.09, -0.12).multiplyScalar(back)).sub(w.point('eye')))); // 最后回头看她一眼，身子往掌心里收
    // 心疼 → “灯，是我吃的”：嘴角平着、略往下 → 她问甜吗，愣一下，抿住 → “甜。”是哄孩子的：两边嘴角各抬起来一点，下眼皮托上来，眉头还是难过的 → 山要合上了，才收掉
    const pre = at(t, a4.at - 0.85, a4.at - 0.30), tian = at(t, a4.at - 0.02, a4.at + 0.45, 'io') * (1 - 0.8 * at(t, cl + 0.02, cl + 0.40));
    w.mood('心疼', 0.6).expr({ smile: -0.70, flat: 1.7, browIn: 0.85, squint: 0.12 }, 0.9).mood('认错', 0.45 * sorry).expr({ smile: -0.85, flat: 2.3, lid: 0.10 }, 0.95 * sorry).expr({ wide: 0.45, brow: 0.7 }, 0.8 * win(t, a3.at + 0.3, a4.at - 0.60, 0.15, 0.35)).mood('舍不得', 0.95 * pre).expr({ smile: -0.55, flat: 1.7 }, pre).expr({ smile: 0.42, flat: 0.1, lid: 0.04 }, tian).side('L', { smile: -0.55 * (1 - tian) }).crescent(0.32 * pre + 0.14 * tian).expr({ blink: Math.max(blink(t, 1.75, 0.18), blink(t, a2.at + 0.24, 0.18), blink(t, a2.end + 0.12, 0.3), blink(t, a4.at - 0.80, 0.2), blink(t, cl + 0.12, 0.20)) });
    // 靠镜头的小臂平搭在那根食指上，手从指尖外头垂下去；她伸手的时候，他往下又够了一寸。另一只手按在指头上撑着，不挡眼里的光
    const gou = at(t, a3.at - 0.10, a3.at + 0.55, 'io') * (1 - at(t, a3.end + 0.7, a3.end + 1.6, 'io')), hk = V(0.10 - 0.035 * gou, g + 0.795 + 0.005 * Math.sin(t * 1.1) - 0.045 * gou, ZZ + 0.70); w.arm('L', { p: hk, space: 'world', pole: [0.6, -1, 0.1], fingers: [-0.75, -0.80 - 0.45 * gou, 0], palm: [-0.7, 0.5, 0.4], hand: 'relax' }, 1).arm('R', { p: V(0.42, g + 0.76, ZZ + 0.30), space: 'world', pole: [0.6, 0.2, -1], fingers: [-1, -0.15, 0.1], palm: [-0.1, -1, 0], hand: 'relax' }, 1);
    // 尾巴从腰后绕过那根中指，梢搭在指头前面：他自己也勾着点儿什么
    const mc = h.point('mid1').clone().lerp(h.point('mid2'), 0.72), hp = w.point('hips').clone(), tp = (a, y, R = 0.235) => mc.clone().add(V(Math.sin(a) * R, y, Math.cos(a) * R)); w.tailTo([hp.clone().add(V(-0.02, 0.26, 0.02)), hp.clone().add(V(0.03, 0.27, 0.28)), tp(-0.75, 0.10), tp(0, 0.0), tp(0.75, -0.05), tp(1.5, -0.06), tp(2.3, -0.05)]);
    w.strand('lingL')?.shape({ lift: -84, curl: -36, side: -6 }); w.strand('lingRw')?.shape({ lift: -74, curl: -36, side: 8 });
    const ek = w.point('eye').clone();
    x.gaze(ek).head({ roll: -9 * win(t, a2.end + 1.2, a3.at + 0.1, 0.35, 0.3) + 5 * at(t, a3.at, a3.at + 0.3) * (1 - chase) }).expr({ blink: Math.max(blink(t, 0.45, 0.18), blink(t, a1.end + 0.5, 0.2), blink(t, a2.end + 0.55, 0.22), blink(t, a2.end + 1.35, 0.18), blink(t, a4.end + 0.2, 0.22)) }).expr({ wide: 0.6, brow: 0.7 }, at(t, a3.at - 0.2, a3.at + 0.1) * (1 - 0.4 * chase));
    // 去够那根手指：指尖停在他指尖底下三指宽的地方
    const ex = x.point('eye').clone(), sh = x.point('armL').clone(), i2 = w.point('indexL2').clone(), tip = i2.clone().add(i2.clone().sub(w.point('indexL1')).multiplyScalar(0.75)), rd = tip.clone().sub(sh).normalize(), k3 = Math.max(rc, 0.7 * chase); if (k3 > 0) x.arm('L', { p: sh.clone().addScaledVector(rd, Math.min(0.40, tip.distanceTo(sh) - 0.205)), space: 'world', pole: [0, -1, 0.5], fingers: [rd.x, rd.y, rd.z], palm: [0.5, 0.2, 0.8], hand: [4, 6, 10, 10, 26, 24, 30, 8] }, k3);
    const PM = [-3.05, -8.2], pm = c.actor('pangma').scale(0.86).at(PM[0], s.height(...PM) - 0.03, PM[1]).face(40).pose('sleep').tint(0x26344a, 0.82).mood('睡').pulse(t, 0.13, 0.6, 12); pm.ground(s.height, { shade: 0.8, glow: 0.5 }); // 卧在远处的雪窝里，小小一团，暗下去：画面里只有两张脸
    c.say(x, '小猴'); c.say(w, '悟空');
    // —— 光。小猴脸上唯一的暖，是他眼里来的：他看哪儿，暖就在哪儿
    const off = Math.max(away, 0.30 * dodge), aim = ex.clone().add(V(0, -0.02, 0)).lerp(SN, off), reach = aim.distanceTo(ek); c.fx('yanguang', { from: w, to: aim, k: 0.85 * flick * (1 - 0.18 * away), beam: 0.75, spot: 0.55, glow: 0.8, len: 2.3, stop: reach + 0.10, spread: 21, floor: g });
    const f = V(ek.x - ex.x, ek.y - ex.y, 0.6).normalize(); c.light(1, ex.clone().addScaledVector(f, 0.36).add(V(0.45 * away, -0.02, 0.06)), ORANGE_LIT, 0.11 * (1 - 0.85 * away) * flick, 0.8);
    const wf = w.dir('head').clone(), nz = w.point('nose').clone(); c.light(0, nz.clone().addScaledVector(wf, 0.42).add(V(0.10, -0.12, 0.10)), 0xffc9a0, 0.60, 0.9); // 他口鼻前头一盏很弱的暖光，跟着头走：嘴在鼻子的影子里，没有它嘴角翘没翘都看不见
    c.light(2, ek.clone().add(V(-0.45, 0.30, 0.85)), 0xe8e4ec, 2.6, 1.8).light(3, ex.clone().add(V(-0.75, 0.5, 0.75)), 0x9cbcf0, 0.75, 1.9);
    c.key({ dir: [0.45, 0.62, -0.62], col: 0x9cc0f0, int: 0.75 }).fill({ int: 0.16 }).hemi({ int: 0.13 }).rim({ int: 0.7, dir: [0.5, 0.6, -0.6] }); c.post({ exposure: 1.25 });
    c.cam([-0.02, g + 0.92, ZZ + CZ], [0.01, lerp(g + 0.955, g + 0.965, q), ZZ + 0.5], 14.2); c.hand(0.003, 0.3); c.clip(CZ - 1.95, FAR); c.shadow([0, g + 0.9, ZZ + 0.4], 2.0); c.focus(ex.clone().lerp(ek, 0.5), 0.05);
  },
  // 7-7　全片最重要的一格。11.5 秒，三段：脸上一线 → 山上一道两道五道 → 全貌，就是第一个画面
  //  0–1.2      接着 7-6 的最后一格：胸口那片暖慢慢暗下去，胖马身上的光闪了两下，灭了      她胸口
  //  1.25       一线橘红落在小猴脸颊上，磬                                              那一线
  //  1.7–2.9    他抬手去摸。光落在手背上，手心接不着；顺着光抬起头，眼睛亮了                手，然后眼睛
  //  2.95–4.6   山上：一道、两道、五道光柱落下来。照到哪儿哪儿化：霜成了汽，瀑布“咔”，枝头冒绿    光柱脚下
  //  4.6–5.7    黑里一条亮缝，一粒灯 —— 0-1 的构图；往后退，缝是指缝，山是手
  //  5.7–8.7    全貌，一动不动三秒。灯亮稳的那一下（5.8）一圈泥金石缝从山后荡开，扫过全天，隐去
  //  8.1–9.6    灯抖起来，三四下，越憋越快，收住（同 0-1）；光柱、小猴脸上的光一起跳                灯
  //  7.0–11.5   左下角的坡镜头退开时就在了；坡后头冒出小猴的侧影，7.8 站定，看那盏灯抖，歪头，9.1 嘴角先上去，9.3 眼睛弯了，然后才说：“他在笑。”笃定。说完也不低头，笑着看到切      他的脸
  '7-7': (t, u, c) => {
    const L = c.line(0), C1 = 2.95, C2 = 4.6;
    if (t < C1) return lian(c, t + LIAN);
    if (t < C2) {
      // —— 光落到的地方，活过来。从山外头看：一道、两道、五道，霜从光脚下往外退，瀑布松开，枝头冒绿
      const n = [0.08, 0.42, 0.72, 0.84, 0.96].map((d) => C1 + d), th = kf(t, [[C1, 0.06], [C1 + 0.72, 0.155, 'lin'], [C1 + 0.80, 0.21], [C2 + 0.1, 0.62, 'lin']]), s = c.set('huaguo', { mode: 'lamp', lamp: 0.35 * at(t, C1, C2), thaw: th, thawFrom: [-9, 1, -4], orb: false, twig: 0, key: false }), all = at(t, n[0], n[4] + 0.5);
      const P = [[-0.6, 1.0], [-17, -11], [8, -7], [-22, 9], [2, -20]], x = kid(c).at(-0.6, s.height(-0.6, 1.0), 1.0).face([1.2, 0, -4]).pose('houLookup'); x.u('uFrost', 0.2); c.actor('pangma').at(0.75, s.height(0.75, 0.4), 0.4).face(-60).pose('side').pulse(t, 0.4, 0.3).lamp(c, 0, 0.8);
      P.forEach(([a, b], i) => { const k = at(t, n[i], n[i] + 0.10), y = i === 0 ? s.height(a, b) : i === 1 ? -14 : -2, rise = at(t, n[i], n[i] + 1.7, 'out'); c.fx('wuxing_guang', { key: i, a: V(a * 0.3 + 6, 52, b * 0.3 - 26), b: V(a, y, b), w0: 1.6, w1: 4.6, k: (0.50 + 0.35 * hit(t, n[i], 5)) * k }); c.fx('motes', { key: i, pos: [a, (i === 1 ? -4 : y) + 1.5 + 3.0 * rise, b], area: [7, 3.5, 7], n: 260, colors: [0xffd8c0, 0xffece0, 0xc8b8b8], int: 1.0 * k, size: [0.05, 0.22] }); });
      c.light(1, [-2, 4, 3], ORANGE_LIT, 60 * at(t, n[0], n[0] + 0.12), 16).light(2, [-21, 0, -4], ORANGE_LIT, 170 * at(t, n[1], n[1] + 0.12), 22).light(3, [10, 7, -3], ORANGE_LIT, 120 * at(t, n[2], n[2] + 0.12), 20);
      const q = at(t, C1 - 0.5, C2 + 0.3, 'io'); cv(c, { p: [lerp(-41, -44, q), lerp(7.5, 9, q), lerp(15, 17, q)], l: [-10, lerp(1.0, 2.2, q), -7], fov: 33 }); c.clip(0.5, 2500); c.shadow([-8, 0, -6], 22); c.key({ dir: [-0.25, 0.75, 0.35], col: 0xff9a68, int: 1.5 * all }).fill({ int: 0.40 }).hemi({ int: 0.18 }); c.post({ exposure: 1.3 }); return;
    }
    // —— 全貌
    const q = at(t, C2, 5.75, 'io'), J0 = L.at - 1.5, gg = giggle(t, J0), env = giggle.env(t, J0), k = lerp(0.75, 1, at(t, C2, 5.8)), s = c.set('huaguo', { mode: 'lamp', lamp: 0.55, thaw: lerp(0.55, 1, at(t, C2, 6)), thawFrom: [-6, 16, 2], twig: 0, orb: false, key: false, near: false, air: 1.0 }), G = s.height(-1, 8.2);
    const h = c.actor('wuxingshan').stand().age({ moss: 0.12, heat: 0.14, pines: 0.25 }), LP = h.point('lamp').clone(); h.lamp(0.8 * k * (1 + 0.35 * env), { r: lerp(0.016, 0.036, q), at: LP, halo: 13, haze: 0.9, laugh: gg }); s.set({ sunAt: LP }, c);
    c.fx('wuxing_yun', { k: 0.34 * q, fall: 0, amb: 0.55 }).root; c.fx('wuxing_guang', { a: LP.clone().add(V(-1, -4, 6)), b: V(-1, G - 1, 8.2), w0: 5, w1: 20, k: 0.5 * (1 + 0.55 * gg) });
    // 一起头外头是黑的，只有一条亮缝、一粒灯，跟 0-1 一个样；退开了，夜色才把山和手照出来
    const DD = Math.exp(lerp(Math.log(150), Math.log(500), q)), N = V(-0.13, -0.10, 1).normalize(), F1 = V(LP.x - 6, 74, -80), lk = LP.clone().lerp(F1, smooth(q * 1.2 - 0.2)), cam = { p: lk.clone().addScaledVector(N, DD).toArray(), l: lk.toArray(), fov: lerp(15, 23, q) };
    cv(c, cam); c.clip(4, 3500); c.fog({ dens: 0.00045 }); c.shadow([10, 20, -80], 130); c.key({ dir: [-0.62, 0.62, 0.45], col: 0xa8c0e4, int: lerp(0.12, 2.1, q) }).fill({ dir: [0.6, 0.3, 0.7], col: 0x4f86b8, int: lerp(0.05, 0.75, q) }).hemi({ int: lerp(0.05, 0.5, q) }).rim({ col: 0xffa060, int: 0.6, dir: [0.2, 0.9, -0.5], p: 2.6 }); c.post({ exposure: 1.25 }); c.rays(LP, 0.13 * k * (1 + 0.5 * gg), [1, 0.42, 0.16], 0.95, 1.4);
    const sw = at(t, 5.8, 8.2, 'lin'); if (sw > 0 && sw < 1) c.fx('tianque', { dir: LP.clone().sub(V(...cam.p)).toArray(), size: 0.034, fill: 99, gem: 0, glow: 0, star: 0, seam: 0.030 * Math.sin(Math.PI * sw), reach: lerp(1, 22, sw) });
    c.light(1, [-1, G + 13, 12], ORANGE_LIT, 150, 40); c.actor('xiaohou').scale(7).at(-1, G, 8.2).face([LP.x, 0, LP.z]).pose('houLookup'); c.actor('pangma').scale(4.5).at(7.5, s.height(7.2, 6), 6).face(-60).pose('side');
    // 近处的她：真按远近拍不下两个人，所以把她放到镜头跟前。坡是镜头退出来时就露出来的；她 7.0 秒从坡后头冒出头，7.8 站定，往后只看那盏灯。侧着脸，嘴看得见
    if (t > 5.0) {
      const f = V(...cam.l).sub(V(...cam.p)).normalize(), r = V().crossVectors(f, V(0, 1, 0)).normalize(), up = V().crossVectors(r, f), C0 = V(...cam.p), land = at(t, 5.0, 5.95, 'io');
      c.fx('a7b_po', { o: C0.clone().addScaledVector(f, 1.75).addScaledVector(r, -0.18).addScaledVector(up, lerp(-0.62, -0.265, land)), r, up, w: 1.25, h: 0.62, warm: 0.10 * (1 + 0.8 * gg) }); c.clip(0.4, 3500);
      if (t > 6.9) {
        const B = C0.clone().addScaledVector(f, 2.35), rise = kf(t, [[7.0, 0], [7.42, 0.62, 'io'], [7.52, 0.62], [7.8, 1, 'io']]), glad = at(t, 9.08, 9.38, 'io'), wan = at(t, 9.28, 9.60, 'io'), tilt = at(t, 8.42, 8.95, 'io') * (1 - 0.55 * at(t, L.at - 0.10, L.at + 0.3)), yang = at(t, 7.85, 8.30, 'io');
        const P = B.clone().addScaledVector(r, -0.66).addScaledVector(up, lerp(-1.40, -0.86, rise)), x = c.actor('xiaohou', '近').at(P).face(P.clone().addScaledVector(r, 1).addScaledVector(f, -0.24)).pose('houStand').alive({ blink: 0 }); idle(x, t, 0.5);
        // 眼睛钉在灯上：在画面里从他的眼睛朝那粒灯连一条线（灯在右上三十几度），往镜头这边偏一点，两只眼、半张嘴都看得见。说完也不低头，笑着看到切
        const e0 = x.point('eye').clone(), pr = (q) => { const d = q.clone().sub(C0), z = d.dot(f); return [d.dot(r) / z, d.dot(up) / z]; }, a = pr(e0), b = pr(LP), z0 = e0.clone().sub(C0).dot(f), EY = e0.clone().addScaledVector(r, (b[0] - a[0]) * z0 * 3).addScaledVector(up, (b[1] - a[1]) * z0 * 3).addScaledVector(f, -(b[0] - a[0]) * z0 * 3 * 0.22);
        x.mood('好奇', 1 - 0.8 * glad).gaze(EY, 0.5 + 0.5 * yang, { head: 0.80 }).head({ roll: 13 * tilt }).expr({ blink: Math.max(blink(t, 7.46, 0.16), blink(t, 8.36, 0.18)) }).expr({ smile: 1.9, brow: 0.3 }, glad).expr({ crescent: 0.48, squint: 0.25 }, wan).u('uMei', 0.85).tail({ lift: -75, curl: 30, side: 0 }); const e = x.point('eye').clone();
        c.light(2, e.clone().addScaledVector(r, 0.55).addScaledVector(up, 0.25).addScaledVector(f, -0.10), ORANGE_LIT, 0.60 * (1 + 1.0 * gg), 1.8).light(3, e.clone().addScaledVector(r, -0.5).addScaledVector(f, -0.6).addScaledVector(up, 0.4), 0x8fb0f0, 0.26, 1.8); c.say(x, '小猴');
      }
    }
  },
};
