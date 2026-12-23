// 尾声（下）　五百年：8-5 至 8-8。补完的动作：问完的话、按下的手、挥完的手、睁开的眼。比第一幕沉，但是暖的
import * as THREE from 'three';
import { V, at, kf, hit, win, lerp, clamp, smooth, wob, hash } from '../lib/util.js';
import { U } from '../engine/globals.js';
import { INDEX } from '../lib/skeleton.js';
import { defineFx } from '../engine/registry.js';
import { fx } from '../engine/mat.js';
import { branch } from '../sets/kit/branch.js';
import '../sets/yinzhi.js';
import '../sets/huaguo.js';
import '../fx/index.js';
import '../cast/wukong.js';
import '../cast/tangseng.js';
import '../cast/baima.js';
import '../cast/xiaohou.js';
import { cold, wk, wave, WAVE_STOP, giggle, idle, blink, cv, mixCam, bareHands, nieA, FACE_PARTS, huiA, ORANGE, ORANGE_LIT } from './common.js';
import { CUP } from './act6a.js';
import { DARK, kidNie } from './act1.js';

/** 满天的灯：一次绘制的一群光点，每盏底下拖一小截光锥。list [{ p, s 像素(720p), c 颜色, k }]，k 总亮度。只给米白、淡粉、淡青，橘红留给家和他 */
const LC = [[1, 0.90, 0.74], [1, 0.80, 0.80], [0.74, 0.90, 1], [0.80, 1, 0.86], [1, 0.95, 0.86]].map((q) => new THREE.Color(...q));
defineFx('a8b_deng', () => {
  const N = 220, g = new THREE.BufferGeometry(), P = new Float32Array(N * 3), C = new Float32Array(N * 3), S = new Float32Array(N * 2); let key = '';
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(N * 2), 2)); g.setAttribute('aC', new THREE.BufferAttribute(C, 3)); g.setAttribute('aS', new THREE.BufferAttribute(S, 2));
  const m = fx({ fog: 0, vdecl: 'uniform float uResH; attribute vec3 aC; attribute vec2 aS; varying vec3 vC; varying float vK;', decl: 'varying vec3 vC; varying float vK;', vs: 'gl_PointSize=aS.x*uResH/720.*8.; vC=aC; vK=aS.y*(.85+.15*sin(uTime*(.7+aS.y)+aS.x*40.));', fs: 'vec2 q=(gl_PointCoord-vec2(.5,.36))*vec2(2.,2.); float d=length(q); float cn=smoothstep(.0,.05,q.y)*(1.-smoothstep(.2,1.2,q.y))*(1.-smoothstep(.10,.75,abs(q.x)/(.06+q.y*.42))); float ed=1.-smoothstep(.55,.72,d); col=vC*vK*(exp(-d*d*420.)*5.+exp(-d*16.)*.55*ed+cn*.07); a=1.;' });
  const q = new THREE.Points(g, m); q.frustumCulled = false; q.renderOrder = -440;
  return { root: q, set({ list = [], id = 'x', k = 1 }) { m.uniforms.uK.value = k; q.visible = k > 0.003; if (key !== id + list.length) { key = id + list.length; list.slice(0, N).forEach((o, i) => { P.set([o.p.x, o.p.y, o.p.z], i * 3); C.set([o.c.r, o.c.g, o.c.b], i * 3); S.set([o.s, o.k], i * 2); }); for (const a of ['position', 'aC', 'aS']) g.attributes[a].needsUpdate = true; g.setDrawRange(0, Math.min(N, list.length)); } } };
});
/** 眼前虚着的一截银枝：前景用。原点在枝条中段，x 朝画面右 */
defineFx('a8b_zhi', () => { const b = branch({ pts: [[-1.5, 0.75, 0.1], [-0.8, 0.45, 0], [-0.1, 0.32, 0.05], [0.7, 0.10, 0], [1.4, -0.30, -0.05]], r0: 0.075, r1: 0.018, seed: 6, twigs: 7, detail: 10, shadow: false }), root = new THREE.Group(); root.add(b.root); return { root, set({ p, yaw = 0, s = 1, k = 1 }) { root.position.copy(p); root.rotation.set(0, yaw, 0); root.scale.setScalar(s); b.set({ k, aura: 0.5 * k }); } }; });
/** 天上清出来的一小片黑：衬最后那颗星。盖在星星上面、压在枝条后面 */
defineFx('a8b_hei', () => { const m = fx({ add: false, fog: 0, vs: 'vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); p=(rt*position.x+up*position.y);', fs: 'float d=length(vUv-.5)*2.; float b=(1.-smoothstep(.30,1.,d))*uK*.94; col=vec3(.0035,.0060,.0165)*b; a=b;' }), q = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); q.frustumCulled = false; q.renderOrder = -430; return { root: q, set({ p, r = 1, k = 1 }) { q.position.copy(p); q.scale.setScalar(r * 2); m.uniforms.uK.value = k; q.visible = k > 0.003; } }; });
/** 8-6 的银枝路，和 8-8 落幅是同一条：近粗远细，几个大小不等的弯，几根小杈，梢头淡进夜空。形写在机位里（横、竖、多远），set({ cm }) 摆到镜头前；at(u) 路面上的点，tips 小杈的梢（挂灯） */
defineFx('a8b_lu', () => {
  const th = Math.tan(8 * Math.PI / 180), W = [[-1.42, -0.46, 24], [-1.12, -0.24, 29], [-0.78, -0.02, 37], [-0.62, 0.22, 47], [-0.76, 0.42, 58], [-0.72, 0.60, 70], [-0.44, 0.67, 84], [-0.16, 0.70, 100], [-0.05, 0.84, 118], [-0.13, 0.97, 138]], pts = W.map(([a, b, d]) => [a * th * d * 2.2, b * th * d, -d]);
  const b = branch({ pts, radii: [0.40, 0.38, 0.35, 0.31, 0.27, 0.23, 0.19, 0.15, 0.10, 0.03], seed: 5, flat: 0.8, gnarl: 0.10, twigs: 5, twigLen: 0.10, droop: 0.5, detail: 12, seg: 150, shadow: false }), root = new THREE.Group(), q = new THREE.Matrix4(); root.add(b.root);
  return { root, set({ cm, k = 1 }) { root.position.set(...cm.p); q.lookAt(V(...cm.p), V(...cm.l), V(0, 1, 0)); root.quaternion.setFromRotationMatrix(q); root.updateMatrixWorld(true); b.set({ k, aura: 0.6 * k }); }, at: (u) => root.localToWorld(b.at(u).clone()), tips: () => b.tips.map((p) => root.localToWorld(p.clone())) };
});
/** 路上走着的那个人：极小的一个影子，只认得出头、身子、两条腿，手里没有灯，亮的是眼睛。ph 迈步的相位，go 0 站定 1 走着 */
defineFx('a8b_ren', () => { const m = fx({ add: false, fog: 0, uniforms: { uPh: { value: 0 }, uGo: { value: 1 }, uLt: { value: 1 } }, decl: 'uniform float uPh,uGo,uLt; float cap(vec2 q, vec2 a, vec2 b, float r0, float r1){ vec2 e=b-a, w=q-a; float h=clamp(dot(w,e)/dot(e,e),0.,1.); return length(w-e*h)-mix(r0,r1,h); }', vs: 'vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); p=(rt*position.x+up*(position.y+.5));', fs: 'vec2 q=vec2(vUv.x-.5,vUv.y); float s=sin(uPh)*.11*uGo; float d=cap(q,vec2(0.,.60),vec2(-.01,.36),.075,.105); d=min(d,length(q-vec2(.015,.79))-.105); d=min(d,cap(q,vec2(-.02,.34),vec2(-.02+s,.04),.05,.032)); d=min(d,cap(q,vec2(.02,.34),vec2(.02-s,.04),.05,.032)); float e=fwidth(d)+.004; a=(1.-smoothstep(-e,e,d))*uK; float up1=smoothstep(.35,.85,q.y); col=(mix(vec3(.16,.19,.27),vec3(.34,.30,.30),up1)+vec3(1.,.42,.16)*uLt*exp(-dot(q-vec2(.05,.80),q-vec2(.05,.80))*16.)*.9)*a;' }), q = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); q.frustumCulled = false; q.renderOrder = 5; return { root: q, set({ p, h = 0.5, ph = 0, go = 1, lt = 1, k = 1 }) { q.position.copy(p); q.scale.setScalar(h); const u = m.uniforms; u.uPh.value = ph; u.uGo.value = go; u.uLt.value = lt; u.uK.value = k; } }; });
/** 在一份机位的画面里撒灯：n 盏，d 米远，keep(sx, sy) 返回这里留多少（0 空着）。同一个种子永远撒在同一处 */
const sow = (cm, n, d, seed, keep = () => 1) => { const L = []; for (let i = 0; L.length < n && i < n * 6; i++) { const h = (j) => hash(seed + i * 7.13 + j * 3.77), a = h(1) * 2.5 - 1.25, b = h(2) * 2.5 - 1.25; if (h(3) > keep(a, b)) continue; const z = h(4) ** 3; L.push({ p: scr(cm, a, b, d), s: lerp(3.2, 9.5, z), c: LC[Math.floor(h(5) * LC.length)], k: lerp(0.35, 1.1, h(6)) }); } return L; };

const D = Math.PI / 180, A22 = 2.2, UP = V(0, 1, 0), { sin, cos, max, min, abs, exp, atan2 } = Math;
/** 机位里的画面点（sx sy 为 -1..1，离镜头 d 米）→ 世界坐标：摆“家”、摆远处那颗星用 */
const scr = (k, sx, sy, d) => { const p = V(...k.p), f = V(...k.l).sub(p).normalize(), r = V().crossVectors(f, UP).normalize(), v = V().crossVectors(r, f), h = Math.tan(k.fov * D / 2) * d; return p.addScaledVector(f, d).addScaledVector(r, sx * h * A22).addScaledVector(v, sy * h); };
/** 正对着拍：看点 (x,y,0)、画面在那里有 H 米高、镜头退 d 米 */
const front = (x, y, H, d, dy = 0) => ({ p: [x, y + dy, d], l: [x, y, 0], fov: 2 * Math.atan(H / 2 / d) / D });

/** 匀速走一段，只有起停两头软（各占五分之一）：慢慢推近用，不许有“冲过去”的感觉 */
const glide = (t, a, b, e = 0.2) => { const x = clamp((t - a) / (b - a)), v = 1 / (1 - e); return x < e ? v * x * x / (2 * e) : x > 1 - e ? 1 - v * (1 - x) ** 2 / (2 * e) : v * (x - e / 2); };
/** 镜 8-5 的几个时刻：声音点也照这张表写 */
const T5 = (c) => { const [A, B] = [c.line(0), c.line(1)]; return { A, B, OUT: 0.85, HEAR: A.at + 1.50, HOP: A.end + 0.02, LAND: A.end + 0.40, THERE: B.at - 0.06, FLASH: B.at + 0.12, AWAY: B.end + 0.02, SMILE: B.end + 0.14, HANG: B.end + 0.40, HUNG: B.end + 1.02, YES: B.end + 1.17 }; };

/** 插在马背上的灯笼：竿子斜插进行囊，灯笼挑在马的左后侧。8-5 插上去以后，每一镜都在这儿。k 从手里到马背 */
const hang = (m, h, k, e = 1) => { const S = h.point('saddle').clone(), q = h.w.yaw, F = V(sin(q), 0, cos(q)), L = V(cos(q), 0, -sin(q)), y0 = h.w.p.y, B = S.clone().addScaledVector(F, -0.13).addScaledVector(L, 0.33 * e), E = S.clone().addScaledVector(F, 0.04).addScaledVector(L, 0.64 * e); B.y = y0 + 1.36; E.y = y0 + 1.86; let hb = B, he = E; if (k < 1) { hb = m.tip(0).clone().lerp(B, k); he = m.tip(1).clone().lerp(E, k).add(V(0, 0.16 * sin(k * Math.PI), 0)); } const dir = he.clone().sub(hb).normalize(); m.hold('gan', 'R', { mode: 'free', pos: hb, dir }); if (k >= 1 && h.S) m.lantern({ lit: 0, smoke: 0, swing: 0.5 }); return hb.clone().addScaledVector(dir, 0.16); };

/** 镜 8-6 的几个时刻：NIP NIP2 两次捏空 IN 老手进画 TOUCH 整只手盖上 PRESS 按下 OPEN 摊开 LIFT 举高 WAVE 摇 RACK 焦点交给天 */
const T6 = (c) => { const q = c.line(1); return { NIP: 0.42, NIP2: 0.98, IN: q.at - 0.96, TOUCH: q.at - 0.36, PRESS: q.at - 0.02, OPEN: q.at + 0.42, LIFT: q.at + 0.80, WAVE: q.at + 1.24, RACK: q.end - 0.04 }; };
/** 只留小臂的身子：coat() 之后调用。镜头就在脑袋后面，躯干和头会横在画面里；真毛底下又得有肉垫着，不能整个藏掉 */
const ARMG = new WeakMap(), onlyArm = (w, S) => {
  const g = w.parts.body.geometry; let q = ARMG.get(g); if (!q) { const F = INDEX['fore' + S], H = INDEX['hand' + S], si = g.attributes.skinIndex, sw = g.attributes.skinWeight, ix = g.index.array, L = [], on = (i) => { let a = 0; for (let j = 0; j < 4; j++) { const b = si.array[i * 4 + j]; if (b === F || b === H) a += sw.array[i * 4 + j]; } return a > (sw.normalized ? 0.35 * 255 : 0.35); }; for (let i = 0; i < ix.length; i += 3) if (on(ix[i]) && on(ix[i + 1]) && on(ix[i + 2])) L.push(ix[i], ix[i + 1], ix[i + 2]); q = new THREE.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(L); q.boundingSphere = g.boundingSphere; if (g.userData.pose) { const o = new THREE.BufferGeometry(); for (const k in g.userData.pose.attributes) o.setAttribute(k, g.userData.pose.attributes[k]); o.setIndex(q.index); q.userData.pose = o; } ARMG.set(g, q); ARMG.set(q, q); } w.parts.body.geometry = q; return w; };
/** 老手的三种手形：四指并着伸过来、托住了拢一拢、举高时扶着小手腕 */
const LAO2 = [4, 4, 8, 8, 10, 10, 12, 1], LAO4 = [12, 8, 16, 18, 20, 22, 24, 1], LAO5 = [18, 10, 20, 16, 20, 22, 26, 9];
/** 镜 8-7 的几个时刻：STOP 停（与 6-1 第 6 秒同一格）IN 吸气 N1 N2 两下大挥各起于竹笛的一个音 END 挥到头 A1 A2 家里的灯抖两下 MOON 眼睛笑合上 DROP 放手 TURN 转身 RUN 小跑 */
const T7 = { STOP: 2.4, IN: 3.4, N1: 3.74, N2: 4.30, END: 4.80, A1: 4.98, A2: 5.30, MOON: 5.20, DROP: 5.36, TURN: 5.92, RUN: 6.46 };
/** 脚钉在地上转身：一步一步写，步与步之间脚不动。list [左右, 落脚朝向（离 base 多少度）, 站位, 起, 落]，没写起落的是一开始就站在那儿；now 身子此刻转到多少度，wd 半步宽，k 权重 */
const HANG_ = [0.2, -0.93, 0.08], bow = (a, b, c, k) => a.map((v, i) => (1 - k) ** 2 * v + 2 * k * (1 - k) * b[i] + k * k * c[i]); // 垂手；三点弧线：手臂起落都走弧，不抄近道
const feet = (w, t, list, base, now, wd, k = 1, kL = 1) => { if (k <= 0) return; const O = {}; for (const [s, a, P, t0, t1] of list) { const y = (base + a) * D, e = s === 'L' ? 1 : -1, q = V(P.x + e * wd * cos(y), P.y, P.z - e * wd * sin(y)), o = O[s]; if (t0 === undefined) O[s] = { q, a, up: 0 }; else { const x = at(t, t0, t1); if (x > 0) O[s] = { q: o.q.clone().lerp(q, x), a: lerp(o.a, a, x), up: sin(clamp((t - t0) / (t1 - t0)) * Math.PI) }; } }
  for (const s of ['L', 'R']) { const o = O[s]; if (o) w.leg(s, { space: 'world', p: o.q.add(V(0, ANK(w) + 0.07 * o.up, 0)), foot: [10 * o.up, (s === 'L' ? 1 : -1) * (o.a - now) + 8], air: o.up > 0.02 ? 1 : 0 }, s === 'L' ? k * kL : k); } };
/** 起步时腿要立刻踩实，胳膊慢慢才甩开：先记下手在哪儿，迈步以后再一点点放开 */
const softArms = (w, k, go) => { if (k <= 0) return go(); const q = ['L', 'R'].map((s) => w.point('hand' + s).clone()); go(); ['L', 'R'].forEach((s, i) => w.arm(s, { p: q[i], space: 'world' }, k)); };
const ANK = (w) => (w.J.footL[1] - 0) * w.w.sc;

/** 镜 8-8 的几个时刻：STEP TREAD 探一步、踩下去 OPEN 睁眼 LIFT 抬脚 RISE 镜头起 GONE 停到枝头 GIG 噗 STILL 整个画面定住 */
const T8 = (c) => { const [Q0, Q1, Q2] = [0, 1, 2].map((i) => c.line(i)), OPEN = Q2.end + 0.46; return { Q0, Q1, Q2, STEP: Q1.end + 0.08, TREAD: Q1.end + 0.50, OPEN, LIFT: OPEN + 0.14, PAT1: Q2.at + 0.38, PAT2: Q2.at + 0.80, PAT3: Q2.end - 0.10, RISE: 7.5, GONE: 10.8, GIG: c.dur - 2.45, STILL: c.dur - 0.95 }; };
/** 两个朝向之间匀着转 */
const slerp = (a, b, k) => { const w = Math.acos(clamp(a.dot(b), -1, 1)); if (w < 1e-4) return b.clone(); return a.clone().multiplyScalar(sin((1 - k) * w) / sin(w)).addScaledVector(b, sin(k * w) / sin(w)).normalize(); };

export default {
  // 8-5　问完就看别处，尾巴出卖了他
  // 看得见脚下：一根银枝做的路，从眼前往左后方弯进黑里。白马站在前头几步远，虚着
  // 0.00　灯笼里的火苗一跳一跳。和尚举着它凑近看；悟空蹲在路边石头上仰脸看右边那盏新灯，手没处搁：挠挠耳朵，搭在膝上，又揣进怀里
  // 0.85　灯灭了，一缕烟。和尚愣愣看着，再看看西边的黑路（0.90–3.05 “我往西走，缺盏灯。”）
  // 2.40　耳朵先转过来，眼睛跟着，头最后。假装没听见
  // 3.07　从石头上出溜下来，背着手晃过去
  // 4.35　停在和尚跟前，手指点点颧骨：“会走的，”——两眼一亮，橘红的光落在路上，顺着路铺出去三四步；马吓得一抬头。和尚低头看那段亮起来的路，不由自主跟着它挪了两步，再抬头看他
  // 5.50　“要不要？”手放下，6.17 眼睛瞟到右上方去，吹着不出声的口哨；背后的尾巴摇得停不住
  // 6.29　和尚看见那条尾巴，笑了。6.31 不说话，转身走四步，7.17 把灭了的灯笼往马背上一插（走路的拍子又响了：这就是答应）
  // 7.32　悟空偷眼回来一看，尾巴“唰”地竖直，咧嘴，蹦了一下，就那么竖着停住。和尚回过头来笑
  '8-5': (t, u, c) => {
    const s = c.set('yinzhi'), A = s.anchors, { A: L0, B: L1, OUT, HEAR, HOP, LAND, THERE, FLASH, AWAY, SMILE, HANG, HUNG, YES } = T5(c);
    // 两个人、机位、灯整套绕着站位转过 DA 度：镜头才顺着路看进去，路在他们身后往左后弯进黑里，马也有地方退远。gV 把这一套里的坐标转到路上
    const DA = 21, cD = cos(DA * D), sD = sin(DA * D), gV = (x, y, z) => V(x * cD + z * sD, y, -x * sD + z * cD);
    const push = at(t, HOP, THERE + 0.15, 'io'), near = glide(t, LAND + 0.40, 5.30) * (1 - at(t, 6.40, 7.42, 'io')), /* 他站到和尚跟前，镜头慢慢走近，落到膝上双人；答案揭晓以前再退开，尾巴竖起来才装得下 */ foll = at(t, HANG - 0.1, HUNG + 0.5, 'io'), FL = A.onRoad(0.6, 0).y, az = (lerp(29, 26, push) + DA) * D, el = lerp(8.5, 7.5, push) * D, T0 = gV(lerp(-0.06, -0.34, push) - 0.16 * foll + 0.16 * near, FL + lerp(0.95, 0.89, push) + 0.25 * near, 0), Hv = lerp(2.28, 2.06, push), RD = 7.6 - 2.05 * near, C = { p: T0.clone().add(V(sin(az) * cos(el), sin(el), cos(az) * cos(el)).multiplyScalar(RD)).toArray(), l: T0.toArray(), fov: 2 * Math.atan(Hv / 2 / 7.6) / D }; cv(c, C); c.clip(0.2, 3000); c.hand(0.003);
    s.set({ sunAt: scr(C, lerp(0.86, 0.84, push), lerp(0.66, 0.50, push), 20), sunR: lerp(0.86, 0.74, push) * 20 / 130, breath: 0.4, glow: 0.24 }, c); c.fog({ dens: 0.013 }); /* 路越远越沉进黑里；家挪近了等比缩小，雾不吃它 */ const LAMP = gV(8, 4.6, 2.6);
    const HD = 3.95, HP = A.onRoad(HD, 0.50).setY(A.onRoad(HD, 0).y - 0.03), h = c.actor('baima').at(HP).face(A.yawAt(HD) / D + 4).pose('follow').alive(1), m = c.actor('tangseng'), w = bareHands(wk(c));

    // —— 悟空
    const jig = 0.13 * sin(clamp((t - YES) / 0.36) * Math.PI), hop = at(t, HOP, LAND), go = at(t, LAND + 0.02, THERE + 0.02, 'io'), S0 = A.stone.clone().add(V(-0.02, 0.10, 0)), G0 = V(1.30, FL, 0.22), G1 = gV(0.46, FL, -0.12), on = 1 - at(t, LAND - 0.02, LAND + 0.24), P = S0.clone().lerp(G0, hop).lerp(G1, go); P.y = lerp(S0.y, FL, at(t, HOP + 0.16, LAND, 'in')) + 0.12 * win(t, HOP + 0.02, LAND, 0.14, 0.2) + jig;
    const notice = at(t, HEAR + 0.30, HEAR + 0.62), land = hit(t, LAND, 6) * at(t, LAND, LAND + 0.04), away = at(t, AWAY, AWAY + 0.22) * (1 - at(t, HUNG - 0.12, HUNG + 0.06)), yes = at(t, YES, YES + 0.26, 'out'), peek = at(t, HUNG - 0.12, HUNG + 0.06);
    const y1 = -52 + DA, y2 = -2 + DA, yk = at(t, THERE - 0.30, THERE + 0.02), wy = lerp(lerp(72 + DA, 34 + DA, notice), lerp(y1, y2, yk), at(t, HOP, LAND + 0.02)); w.at(P).face(wy).pose('stand').pose('squat', on).leg('LR', { p: [0.02, 0, 0.16], pole: [0.8, 0.2, 1], foot: [0, 24] }, 0.8 * on).floor(on > 0.5 ? P.y : FL); // 石头不大：两脚收拢了蹲，别踩空
    // 脚：出溜下来两脚一齐落地，晃三步过去，一步一步踩实
    if (t > LAND - 0.02) { const q = (k) => G0.clone().lerp(G1, k).add(V(0, jig, 0)); feet(w, t, [['L', 0, q(0)], ['R', 0, q(0)], ['R', 0, q(0.45), LAND + 0.05, LAND + 0.32], ['L', 0, q(0.85), LAND + 0.30, LAND + 0.60], ['R', y2 - y1, q(1), LAND + 0.56, LAND + 0.82], ['L', y2 - y1, q(1), LAND + 0.80, THERE + 0.10]], y1, wy - y1, 0.14, at(t, LAND - 0.02, LAND + 0.03)); }
    // 手：挠耳朵 → 搭膝 → 揣起来 → （听见了）又放下 → 背到身后
    const scr1 = win(t, 0.05, 1.10, 0.22, 0.28), tuck = win(t, 1.45, 2.55, 0.28, 0.25), back = at(t, LAND - 0.08, LAND + 0.25) * (1 - at(t, THERE - 0.20, THERE + 0.16));
    w.arm('LR', { p: [0.10, -0.30, 0.66], pole: [1, -0.3, 0], fingers: [-0.35, -0.75, 0.55], palm: [-0.3, -0.7, -0.5], hand: 'relax' }, on).arm('L', { space: 'mid', p: [-0.12, 0.02, 0.36], pole: [1, -0.5, 0.2], fingers: [-1, 0.05, 0.05], palm: [0, 0, -1], hand: 'fist' }, tuck).arm('R', { space: 'mid', p: [-0.12, -0.12, 0.42], pole: [1, -0.5, 0.2], fingers: [-1, 0.05, 0.05], palm: [0, 0, -1], hand: 'fist' }, tuck);
    w.arm('L', { space: 'head', p: [1.22, 0.22 + 0.10 * sin(t * 21), -0.10], pole: [1, -0.5, 0], fingers: [-0.5, 0.75, -0.35], palm: [-0.8, -0.2, 0], hand: 'claw' }, scr1);
    w.arm('LR', { p: [0.05, -0.72, -0.40], pole: [0.8, 0.1, -0.8], fingers: [-0.7, -0.6, -0.1], palm: [0.1, 0.1, -1], hand: 'relax' }, back);
    // 指眼睛：手指点两下，“要不要”之后若无其事地抱起胳膊；一听答应了，胳膊一下松开，攥成两个小拳头
    const pt = win(t, THERE - 0.26, L1.at + 1.30, 0.40, 0.42), tap = max(win(t, FLASH - 0.12, FLASH + 0.12, 0.10), win(t, FLASH + 0.26, FLASH + 0.50, 0.10)), rest = at(t, L1.at + 0.98, AWAY + 0.12), fst = at(t, YES, YES + 0.42, 'io'); // 指的是颧骨，不是眼睛：两只眼都得露着
    w.arm('L', { space: 'head', p: [1.60 - 0.13 * tap, -0.92, 0.50], pole: [1, -0.9, 0.1], fingers: [-0.66, 0.74, 0.10], palm: [-0.5, -0.4, -0.75], hand: 'point' }, pt);
    w.arm('R', { p: [0.26, -0.80, 0.10], pole: [0.9, 0, -0.6], fingers: [0, -1, 0.1], palm: [-1, 0, 0], hand: 'relax' }, at(t, THERE - 0.12, THERE + 0.12)).arm('L', { space: 'mid', p: [-0.12, 0.02, 0.36], pole: [1, -0.5, 0.2], fingers: [-1, 0.05, 0.05], palm: [0, 0, -1], hand: 'fist' }, rest * (1 - fst)).arm('R', { space: 'mid', p: [-0.12, -0.12, 0.42], pole: [1, -0.5, 0.2], fingers: [-1, 0.05, 0.05], palm: [0, 0, -1], hand: 'fist' }, rest * (1 - fst)).arm('LR', { p: [0.16, -0.40, 0.50], pole: [1, -0.4, -0.5], fingers: [-0.3, 0.8, 0.4], palm: [-0.8, 0, -0.4], hand: 'fist' }, fst);
    // 身子：凑过去时往前探；瞟开时重心换到脚跟，一颠一颠；答应了，往上一蹿
    const lean = win(t, THERE - 0.15, L1.end + 0.05, 0.25, 0.25), bob = away * abs(sin((t - AWAY) * 6.2));
    w.lean([10 * lean - 5 * away, 0, 4 * lean - 4 * away]).spine([4 + 9 * land - 5 * away - 6 * yes, 0, 0]).hips([0.02 * lean, -0.10 * land - 0.02 * away + 0.012 * bob + 0.02 * yes, 0], 1 - on);
    const mE = gV(-0.72, FL + 1.55, -0.15), glowK = at(t, FLASH - 0.03, FLASH + 0.12), RUNL = lerp(1.25, 3.0, at(t, FLASH, FLASH + 0.80, 'out')), LIT = A.onRoad(RUNL, 0.86), onRd = win(t, FLASH - 0.12, L1.at + 0.92, 0.14, 0.26); // LIT：他的眼光落在路上的那一片，往前铺出去三四步
    const FAR = gV(5.2, 3.0, 2.2); w.gaze(LAMP, on * (1 - notice), { chest: 0.05 }); w.gaze(mE, notice * (1 - away), { chest: 0, head: lerp(0.52, 0.24, yk) }).gaze(LIT.clone().add(gV(-0.6, 1.05, 0)), 0.8 * at(t, FLASH + 0.16, FLASH + 0.42) * onRd, { head: 0.26, chest: 0 }).gaze(FAR, away, { head: 0.62, chest: 0.05 });
    w.mood('平静').mood('愣', win(t, HEAR, HEAR + 0.6, 0.15, 0.2) * 0.5).mood('坏笑', at(t, HOP + 0.2, THERE)).mood('得意', at(t, THERE, FLASH) * 0.6).mood('盼', win(t, FLASH - 0.08, AWAY + 0.05, 0.12, 0.12) * 0.9).expr({ wide: 0.75, lid: 0, squint: 0, brow: 0.75 }, win(t, FLASH - 0.06, AWAY, 0.10, 0.16)).expr({ brow: 1, smile: 0.5, wide: 0.7 }, win(t, L1.end - 0.24, AWAY + 0.03, 0.10, 0.10)).mood('平静', away).expr({ pucker: 0.95, open: 0.10, brow: 0.75, smile: 0 }, away).mood('大笑', yes).expr({ open: 0.34 }, yes); if (yes > 0) w.crescent(0.55 * yes);
    w.expr({ blink: max(blink(t, 1.32), blink(t, HEAR + 0.28), blink(t, AWAY + 0.01), blink(t, AWAY + 0.46, 0.13), blink(t, HUNG - 0.14, 0.10)) }).head({ roll: -7 * scr1 + 6 * lean - 5 * away, pitch: -5 * on * (1 - notice) + 3 * tuck });
    w.ears({ L: 14 - 40 * at(t, HEAR, HEAR + 0.12) + 24 * at(t, HOP, LAND) - 22 * yes, R: 14 - 40 * at(t, HEAR + 0.06, HEAR + 0.2) + 24 * at(t, HOP, LAND) - 22 * yes });
    // 尾巴：蹲着时无精打采拖在石头后面 → 走过来一甩一甩 → 嘴上无所谓，它摇得飞快 → 答应了，唰地竖直
    const wagK = at(t, AWAY - 0.10, AWAY + 0.12) * (1 - at(t, YES - 0.10, YES)), wag = sin((t - AWAY) * 17) * wagK; w.tail({ lift: lerp(lerp(lerp(-20, 30, at(t, HEAR, HEAR + 0.4)), 42, go), 86, yes), curl: lerp(lerp(70, 62, go), 6, yes), side: 14 * go + 50 * wag + 16 * sin(t * 5) * go * (1 - wagK) * (1 - yes) + 5 * sin(t * 30) * win(t, YES + 0.12, YES + 0.6, 0.1), stiff: 1 + wagK + yes });
    if (yes > 0) { const b = w.point('hips').clone(); w.tailTo([b.clone().add(gV(0.17, 0.04, -0.14)), b.clone().add(gV(0.27, 0.34, -0.17)), b.clone().add(gV(0.31, 0.72, -0.15)), b.clone().add(gV(0.32 + 0.012 * sin(t * 34) * (1 - at(t, YES + 0.3, YES + 0.8)), 1.15, -0.14))], yes); }
    // 眼睛：平时有神；说“会走的”那一下，亮成一盏灯
    const eye = 0.12 + 0.88 * at(t, FLASH - 0.05, FLASH + 0.08) * (1 - 0.72 * at(t, L1.at + 0.92, AWAY)); w.u('uEye', eye).u('uCore', 1);

    // —— 和尚：举灯凑近 → 灭了 → 往西看一眼 → 有人过来 → 被照得一眯眼 → 看见尾巴，笑了 → 转身把灯笼插上马背
    const GOM = HANG - 0.24, peer = at(t, -0.6, 0.0) * (1 - at(t, L1.at - 0.9, L1.at - 0.3)), west = win(t, L0.at + 0.30, L0.at + 1.45, 0.3, 0.35), turn = at(t, LAND, THERE), hk = at(t, HANG + 0.02, HUNG, 'io'), ret = at(t, HUNG + 0.10, HUNG + 0.60), dz = win(t, FLASH, FLASH + 0.75, 0.10, 0.35);
    const N0 = gV(-0.72, FL, -0.16), NB = A.onRoad(1.50, 0.02).setY(FL), N1 = A.onRoad(HD - 1.10, -0.42).setY(A.onRoad(HD - 1.10, 0).y), lure = at(t, FLASH + 0.62, FLASH + 1.42, 'io'), mv = at(t, GOM, HUNG - 0.02, 'io'), ya = -14 + DA, yb = 58 + DA, yc = -58 + DA, yd = 34 + DA, my = lerp(lerp(lerp(ya, yb, turn), yc, at(t, GOM - 0.04, HANG + 0.16, 'io')), yd, at(t, HUNG + 0.14, HUNG + 0.66, 'io')), N = (k) => NB.clone().lerp(N1, k);
    m.at(N0.clone().lerp(NB, lure).lerp(N1, mv)).face(my).pose('sengStand').pose('sengPeer', peer).floor(FL);
    feet(m, t, [['L', 0, N0], ['R', 0, N0], ['L', yb - ya, N0, LAND + 0.05, LAND + 0.40], ['R', yb - ya, N0, LAND + 0.38, LAND + 0.72], ['R', yb - ya, NB, FLASH + 0.62, FLASH + 1.04], ['L', yb - ya, NB, FLASH + 1.02, FLASH + 1.42], ['R', yc - ya, N(0.38), GOM, GOM + 0.26], ['L', yc - ya, N(0.74), GOM + 0.22, GOM + 0.48], ['R', yc - ya, N1, GOM + 0.44, GOM + 0.68], ['L', yc - ya, N1, GOM + 0.64, HUNG], ['R', yd - ya, N1, HUNG + 0.16, HUNG + 0.42], ['L', yd - ya, N1, HUNG + 0.40, HUNG + 0.66]], ya, my - ya, 0.11, 1);
    m.lean([-5 * dz, 0, 0]).gaze(m.lampAt().add(gV(0.04, 0.14, 0.22)), peer * (1 - west) * (1 - turn), { chest: 0.05 }).gaze(A.onRoad(26, 0).setY(2.6), west, { chest: 0.1 });
    const wE = w.point('eye').clone(), seeTail = win(t, SMILE - 0.10, HANG + 0.12, 0.16, 0.2);
    m.gaze(m.lampAt().add(gV(0.10, 0.22, 0.35)), at(t, L0.at + 1.4, L0.at + 1.75) * (1 - turn), { chest: 0.04 }).gaze(wE, at(t, LAND - 0.12, LAND + 0.25) * (1 - at(t, HANG - 0.1, HANG + 0.1) * (1 - ret)), { chest: 0.08 }).gaze(LIT, win(t, FLASH + 0.14, L1.at + 1.05, 0.20, 0.28), { chest: 0.06 }).gaze(gV(0.95, FL + 0.95, -0.45), seeTail, { head: 0.6, chest: 0.05 });
    m.mood('好奇', 0.7).mood('呆', at(t, OUT, OUT + 0.1)).mood('问', west * 0.8).mood('歉意', at(t, L0.at + 1.4, L0.at + 1.8)).mood('愣', at(t, LAND, THERE) * 0.7).mood('吃惊', dz * 0.45).mood('好奇', at(t, FLASH + 0.55, AWAY) * 0.8).mood('温和', at(t, SMILE - 0.05, SMILE + 0.1)).mood('笑', at(t, SMILE + 0.05, SMILE + 0.42)); m.expr({ squint: 0.6 * dz, blink: max(blink(t, OUT + 0.10), blink(t, L0.at + 0.36), blink(t, FLASH + 0.04, 0.14), blink(t, SMILE - 0.06)) });
    m.arm('L', { p: [0.10, -0.86, 0.14], pole: [0.8, 0, -0.9], roll: 10, hand: 'relax' }, 1 - peer * 0.3);
    // 插灯笼：竿子从手里一路送到行囊的绳扣里，手松开，灯笼自己晃
    m.lantern({ lit: 1 - at(t, OUT, OUT + 0.05), flick: at(t, -0.2, 0.5) * 0.9, smoke: at(t, OUT, OUT + 2.8, 'lin'), swing: 0.25 + 1.6 * exp(-max(0, t - HUNG) * 1.4) * at(t, HANG, HUNG) });
    if (hk > 0) { const grab = hang(m, h, min(hk, 0.9999), -1); m.arm('R', { space: 'world', p: grab, pole: [1, -0.5, -0.2], fingers: [0.1, 0.5, 0.8], palm: [-0.8, -0.2, 0.3], hand: 'grip' }, at(t, HANG, HANG + 0.22) * (1 - ret)).arm('R', { p: [0.10, -0.62, 0.36], pole: [0.9, -0.5, -0.4], fingers: [-0.4, -0.3, 0.8], palm: [-0.7, -0.5, 0], hand: 'relax' }, ret); }
    // —— 马：点头、甩尾巴、转耳朵，听人说话，眼睛一亮时吓得一抬头，灯笼插上来又回头闻一下
    const start = hit(t, FLASH + 0.05, 4) * at(t, FLASH, FLASH + 0.08); h.gaze(wE, 0.35 * turn); h.neck([24 - 26 * start + 5 * sin(t * 1.15) + 9 * win(t, HUNG, HUNG + 0.9, 0.12, 0.6), 6 * sin(t * 0.7 + 1), 0]).ears({ fwd: lerp(-0.2, 1, at(t, FLASH, FLASH + 0.1)), turn: 14 * sin(t * 1.9) }, 'LR').tail({ side: 7 * sin(t * 1.7) + 4 * sin(t * 2.9) }); h.mood('困', 0.6 * (1 - at(t, FLASH, FLASH + 0.1))).mood('留神', at(t, FLASH, FLASH + 0.1)); h.rein(m.point('handL'), 0.18).tint(0x26385c, 0.50);

    // —— 光：灯笼灭以前和尚身上是米黄的，灭了就只剩路上的银光；悟空一亮，和尚脸上整个暖过来
    c.key({ dir: gV(-0.50, 0.42, 0.75), col: 0xcfe0ff, int: 1.2 }); c.fill({ dir: gV(0.5, -0.5, 0.8), col: 0x7fa0e0, int: 0.55 }); c.rim({ col: 0xaecbff, int: 1.5, dir: gV(0.4, 0.6, -0.8) }); m.lamp(c, 1, 1.7, 4);
    const k = max(0, eye - 0.12); if (k > 0) c.fx('yanguang', { from: w, to: LIT, k: 0.85 * k, beam: 0, spot: 2.6 * onRd, spread: 25, glow: 0.8 }); c.light(0, mE.clone().lerp(wE, 0.42).add(V(0, 0.10, 0)), ORANGE_LIT, 0.09 * k, 2.2); c.light(2, A.onRoad(RUNL * 0.92, 1.0).add(V(0, 0.32, 0)), 0xff7a3c, 1.5 * k * max(onRd, 0.35) * (1 - at(t, AWAY, HANG + 0.1)), 3.0); c.light(3, gV(2.9, 2.0, -1.4), ORANGE_LIT, 2.2, 6);
    c.shadow([-0.9, 0.8, 0], 3.4); { const f = at(t, HUNG - 0.1, HUNG + 0.5, 'io'); c.focus(lerp(7.4, 8.4, f) - 7.6 + RD, lerp(lerp(0.75, 0.42, near), 0.42, f)); } // 他回过头来笑的时候，焦点往他那边让一点；走近了光圈收一点，两个人都要清楚
    c.say(m, '唐僧'); c.say(w, '悟空');
  },

  // 8-6　不用够
  // 0.00　又是那根手指头，又是那个机位（捏A，1-1、4-3 之后第三次）：两根小手指之间夹着最亮的那颗白星。这一回满天都是；橘红的小太阳挂在手掌外头，右边
  // 0.42　捏拢，捏了个空。松开，不服气，往前一够，又捏一下（0.98），还是空的。1.30 手蔫下来
  // 1.44　右边伸进来一只老手，手背朝着我们，腕上的毛全白了，不着急：2.04 整只手盖到小手背上，停一拍；2.38 才轻轻按下去（“不用够。”）
  // 2.85　小手被按得摊开了；3.20 老手托着手腕把它举高，举进星星里
  // 3.62　“挥挥手。”慢慢摇了三个来回，越摇越轻
  // 4.45　焦点从手上松开，移到天上：满天星一颗颗清楚起来；两只手慢慢放下去，把天让出来。左上那根银枝上，有一颗正一颠一颠地走
  '8-6': (t, u, c) => {
    const { NIP, NIP2, IN, TOUCH, PRESS, OPEN, LIFT, WAVE, RACK } = T6(c), Q0 = c.line(0), s = c.set('huaguo', { mode: 'stars', stars: 3, seeds: 1, wish: 0, years: 1, air: 0.22, sunR: 1.15 }), A = s.anchors, W = A.wish, SC = 0.74;
    // 小手：和 1-1 是同一只手、同一个捏法，只是更小
    const x = c.actor('xiaohou', '小手').scale(SC).at(A.seat.x, A.seat.y + 0.30, A.seat.z).face([W.x, 0, W.z]).pose('houSit').gaze(W).alive({ breathe: 0.3, drift: 0 }), sh = x.point('armR').clone(), d = W.clone().sub(sh).normalize(), r0 = V().crossVectors(d, UP).normalize(), G = sh.addScaledVector(d, 0.20 * SC / 0.86).addScaledVector(r0, 0.09 * SC / 0.86).addScaledVector(V().crossVectors(r0, d), 0.10 * SC / 0.86);
    const cm = nieA(G, W), f = V(...cm.l).sub(V(...cm.p)).normalize(), r = V().crossVectors(f, UP).normalize(), v = V().crossVectors(r, f), w3 = (a, b, e) => V().addScaledVector(r, a).addScaledVector(v, b).addScaledVector(f, e), body = (w, q, side) => { const m = side === 'L' ? 1 : -1; return [m * q.dot(w.dir('chest', [1, 0, 0])), q.dot(w.dir('chest', [0, 1, 0])), q.dot(w.dir('chest', [0, 0, 1]))]; };
    x.hide(...FACE_PARTS.filter((q) => x.parts?.[q])); onlyArm(x.coat('R').hide('fur', 'nails', 'tail'), 'R'); cv(c, cm); /* 只留小臂和手：身子、脑袋离镜头太近，会横在画面里 */ c.clip(0.17, 3000); s.set({ sunAt: scr(cm, 0.76, 0.42, 62), sunR: 1.15, twig: 0 }, c);
    const n1 = at(t, NIP - 0.10, NIP, 'in') * (1 - at(t, NIP + 0.12, NIP + 0.28)), n2 = at(t, NIP2 - 0.08, NIP2, 'in') * (1 - at(t, NIP2 + 0.14, NIP2 + 0.36)), shut = max(n1, n2), rch = at(t, NIP + 0.22, NIP2 - 0.10, 'out') * (1 - at(t, NIP2 + 0.2, NIP2 + 0.5)), sad = at(t, NIP2 + 0.22, NIP2 + 0.62), come = 1 - at(t, -0.35, 0.16, 'out3'), jab = 0.0016 * (hit(t, NIP, 9) * at(t, NIP - 0.03, NIP) + hit(t, NIP2, 9) * at(t, NIP2 - 0.03, NIP2));
    kidNie(x, G, d, { D: lerp(lerp(0.031, 0.002, shut), 0.034, sad), slip: w3(0.020 * come + 0.0010 * wob(t * 2.1, 3) + 0.0048 * (1 - shut) - 0.004 * rch + 0.008 * sad, -0.030 * come + 0.0010 * wob(t * 1.8, 5) + 0.005 * rch - 0.026 * sad + jab, 0.016 * rch - 0.004 * sad) });
    x.hand('R', [30, 8, 14, 30, 34, 34, 40, 5], 0.85 * sad); // 够不着，手指头一根根蔫下来：另外三根也别再翘着，老手盖上来才不穿过去
    // 被按下、摊开、举高、摇、放下
    const tap = hit(t, TOUCH, 7) * at(t, TOUCH - 0.03, TOUCH + 0.03), pr = at(t, OPEN - 0.10, LIFT + 0.30, 'io'), nest = at(t, PRESS, PRESS + 0.34, 'io'), op = at(t, OPEN, OPEN + 0.50, 'io'), up = at(t, LIFT - 0.40, LIFT + 0.62, 'io'), wx = t - WAVE, wv = sin(max(0, wx) * 5.6) * at(t, WAVE, WAVE + 0.25) * exp(-max(0, wx) * 0.42), down = at(t, RACK + 0.10, c.dur + 0.1, 'io'), H0 = x.point('handR').clone();
    const lay = V(...cm.p).add(w3(0.012, -0.052, 0.385)), high = V(...cm.p).add(w3(0.008 + 0.028 * wv, -0.052 - 0.125 * down, 0.385)), Pw = H0.clone().addScaledVector(v, 0.002 * tap - 0.004 * nest).lerp(lay, pr).lerp(high, up);
    x.at(x.w.p.clone().addScaledVector(f, 0.11 * up).addScaledVector(v, 0.02 * up)); if (pr > 0) { const lean = lerp(-0.30, -0.02, up) - 0.42 * wv * up; x.hand('R', 'palm', op); x.arm('R', { p: Pw, space: 'world', pole: body(x, w3(0.4, -1, -0.2), 'R'), fingers: body(x, w3(lean, lerp(0.55, 1, up), lerp(0.75, 0.12, up)), 'R'), palm: body(x, w3(0.06, -lerp(0.75, 0.12, up), lerp(0.55, 1, up)), 'R') }, max(0.55 * pr, op)); } x.arm('R', { p: Pw, space: 'world' }, 1);
    // 老手：另请一位只出一条胳膊的老猴，身子坐在画外；长须长眉收掉。毛腕离镜头太近，壳层毛会露出鳞片，换真毛
    const Hk = x.point('handR').clone(), hd = at(t, OPEN, LIFT + 0.50, 'io'), inn = at(t, IN, TOUCH, 'out'), lz = c.actor('xiaohou', '老手').age(1).alive(0).pose('houSit').hide('tuft', 'tail', 'eyeL', 'eyeR', 'lidUL', 'lidUR', 'lidDL', 'lidDR', 'teethU', 'teethD', 'tongue');
    // 他坐在孩子右边，伸过来的是左手。从底下进来，四指并拢托住小手腕，拇指轻轻搭在上面；小手指头一根都不挡。往上一托，小手自己张开
    const cup = w3(0.067, -0.055, -0.024), hold = w3(0.074, -0.020, -0.036), off = cup.lerp(hold, hd).addScaledVector(r, 0.07 * (1 - inn)).addScaledVector(v, -0.10 * (1 - inn)), Tw = Hk.clone().add(off);
    lz.at(A.seat).face(V(...cm.p).addScaledVector(f, 9)); const arm = { space: 'world', pole: body(lz, w3(0.6, -1, -0.2), 'L'), fingers: body(lz, w3(-1, lerp(0.32, 0.22, hd) + 0.10 * wv, lerp(0.25, 0.10, hd)), 'L'), palm: body(lz, w3(0.05, lerp(1.9, -0.1, hd), 1), 'L') };
    for (let i = 0; i < 2; i++) lz.at(lz.w.p.clone().add(Tw).add(w3(0.22, -0.16, -0.05)).sub(lz.point('armL')));
    lz.hide(...FACE_PARTS.filter((q) => lz.parts?.[q])).coat('L').hide('fur', 'nails').hand('L', LAO2.map((q, i) => lerp(lerp(q, LAO4[i], nest), LAO5[i], hd))).tint(0x5e574a, 0.58); lz.arm('L', { ...arm, p: Tw }, 1); for (let i = 0; i < 2; i++) lz.at(lz.w.p.clone().add(Tw).sub(lz.point('handL')));
    onlyArm(lz, 'L'); lz.root.visible = t > IN - 0.05;
    // 银枝路上走着的那个人：一粒米白里带橘的光，稳稳地走。小手举起来一摇，他站住了，亮一下——下一镜就从他站住的地方接
    const HALT = 4.30, br = c.fx('a8b_lu', { cm, k: 1.5 }), wk1 = min(t, HALT) + 0.10 * at(t, HALT, HALT + 0.3), go = lerp(0.105, 0.232, wk1 / HALT), stp = at(t, HALT, HALT + 0.16), ding = win(t, HALT + 0.10, HALT + 0.75, 0.16, 0.40), rack = at(t, RACK, RACK + 0.85, 'io'), him = br.at(go), hh = 0.85;
    c.fx('a8b_deng', { id: '8-6', list: [...br.tips().slice(0, 3).map((p, i) => ({ p: p.addScaledVector(v, -0.10), s: [8.5, 7, 6][i], c: LC[[0, 2, 1][i]], k: 1.0 })), ...sow(cm, 200, 150, 11, (a, b) => (a * a + (b - 0.2) ** 2 < 0.06 ? 0 : 0.35 + 0.65 * smooth(b + 0.6)))], k: 1 });
    c.fx('a8b_ren', { p: him.clone().addScaledVector(v, -0.02), h: hh, ph: t * 7.4, go: 1 - stp, lt: 1 + 0.8 * ding }); c.fx('huaguo_dian', { key: '他', p: him.clone().addScaledVector(v, hh * (0.82 + 0.05 * abs(sin(t * 7.4)) * (1 - stp))).addScaledVector(f, -0.3).toArray(), r: 0.55 * (1 + 0.35 * ding), k: 1.7 * (1 + 0.9 * ding), col: [1, 0.62, 0.36] });
    c.fx('huaguo_dian', { key: '捏', p: W, r: 0.46, k: 2.6 * (1 - 0.35 * rack), col: [0.95, 0.97, 1] }); // 要捏的那颗：全天最亮，正在两指当中
    // 光：小手被右边那颗小太阳照暖，边上透红；老手在冷光里，一白一暖，分得开
    c.shadow([A.seat.x, A.seat.y + 0.6, A.seat.z], 0.9); c.focus(lerp(0.30, 60, rack), lerp(0.24, 0.10, at(t, RACK, RACK + 0.5))); c.post({ ca: 0 }); /* 星空不要边缘色散 */ const kd = w3(0.75, 0.45, 0.35); const ks = at(t, OPEN, LIFT + 0.4); c.key({ dir: kd.toArray(), int: lerp(0.72, 1.35, ks) }); /* 捏着的时候指头挤在一起，主光从背后透过来，指缝里一片湿红：先压一半，手张开了再给足 */ if (sad < 0.6) { const Lk = kd.clone().normalize(), q = 1 - sad / 0.6; c.fx('a1_dang', { key: '虎口', at: x.point('indexR1').clone().lerp(x.point('fingR1'), 0.35).addScaledVector(Lk, 0.045), dir: Lk, r: 0.013 * q }); c.fx('a1_dang', { key: '掌根', at: x.point('handR').clone().lerp(x.point('fingR1'), 0.35).addScaledVector(Lk, 0.045), dir: Lk, r: 0.020 * q }); } c.rim({ int: 0.22 }); c.light(0, V(...cm.p).addScaledVector(r, -0.10).addScaledVector(v, 0.16), 0xffd8b8, lerp(0.112, 0.100, ks), 0); c.light(1, V(...cm.p).addScaledVector(r, 0.16).addScaledVector(v, 0.12).addScaledVector(f, 0.10), 0xbcd0ff, 0.030 * inn, 0); { const q = 0.030 * sad * (1 - up); if (q > 0) c.light(2, V(...cm.p).addScaledVector(r, 0.10).addScaledVector(v, -0.12).addScaledVector(f, 0.10), 0xffd8b8, q, 0); } /* 手蔫下去以后手背翻到暗处，指根下露出一道脏黑：从底下托一点暖光 */ c.post({ mblur: 0.5 });
  },

  // 8-7　挥完
  // 0.00　走在银枝路上，前面是和尚和马。他站住了，回过头来；两步转回身（0.30、0.54 两只脚先后落地），右手跟着举起，左手拢到嘴边：五百年前那个姿势
  // 1.55　开始往里挥，一下比一下慢，和 6-1 一模一样
  // 2.40　停。手就在当年停住的地方。风还在吹，别的都不动，满满一秒没有声音
  // 3.40　吸一口气，手往回收了一点；左手从嘴边放下来：这回不喊了
  // 3.74　竹笛第一个音：手越过头顶，向外大摆；4.30 第二个音：再向内摆回来，肩、胸、头跟着走
  // 4.80　在高处停住。眼睛弯了。右下角亮进来一团橘红，轻轻抖两下（4.98、5.30），他脸上、手心里也跟着亮两下：家里听见了
  // 5.36　手自己放下来；5.92 两步转身，6.46 颠着小步跟上去；前头那两位一直等着他
  '8-7': (t, u, c) => {
    const { STOP, IN, N1, N2, END, A1, A2, MOON, DROP, TURN, RUN } = T7, s = c.set('yinzhi'), A = s.anchors, T = min(6, t + 6 - STOP), d0 = 34, W = A.onRoad(d0, 0), ang = A.yawAt(d0) / D, Y = ang + 180 + 24, yaw = Y * D, H = huiA([W.x, W.y, W.z], yaw), loc = (x, y, z) => V(x * cos(yaw) + z * sin(yaw), y, -x * sin(yaw) + z * cos(yaw));
    // 机位停死在挥A，直到那一秒的静过去。第一下大挥开了，镜头才跟着松一口气：退一点、抬一点，手举到最高时头顶还有天；挥完再轻轻退一点，右下角的家就进来了
    const e1 = at(t, N1 + 0.20, END + 0.02, 'io'), e2 = at(t, END - 0.10, END + 0.55, 'io'), Hl = V(...H.l), Hf = V(...H.p).sub(Hl).normalize(), lift = V(0, 0.045 * e1, 0), M = { ...H, p: V(...H.p).addScaledVector(Hf, 0.26 * e1 + 0.10 * e2).add(lift).toArray(), l: Hl.add(lift).toArray() }; cv(c, M); c.clip(0.2, 3000);
    // 家不进画：8-6 刚给过、8-8 还会给。这里只有它的光，从右下角外头照上来；他挥完，那片光轻轻抖两下：听见了
    const hit2 = (a) => win(t, a - 0.04, a + 0.26, 0.09, 0.19), ans = hit2(A1) + hit2(A2), jia = at(t, 1.55, 2.35, 'io'); s.set({ sun: 0, stone: false, breath: 0.3 }, c);
    // —— 站住，两步转回来；最后又是两步转回去，颠着跟上
    const back = at(t, 0.02, 0.56), off = at(t, TURN, TURN + 0.60), come = 0.62 * (1 - at(t, -1.0, 0.02, 'out')), x0 = max(0, t - RUN), dist = 2.6 * (x0 < 0.4 ? x0 * x0 / 0.8 : x0 - 0.2), P = A.onRoad(d0 - come + dist, 0.55 * at(t, RUN + 0.1, 7.2)), w = bareHands(wk(c)); w.at(P);
    w.pose('stand'); idle(w, T, 0.5 * (1 - at(t, IN, IN + 0.2))); w.floor(P.y).face(Y).turn(156 * (1 - back) + 156 * off); if (t < 0.12) w.gait('walk', -come, { arms: 0.8 }, 1 - at(t, -0.10, 0.10)); if (x0 > 0) softArms(w, 1 - at(t, RUN + 0.02, RUN + 0.34), () => w.gait('run', dist, { stride: 2.0, lean: 11, crouch: -0.07, head: -8, fly: 0.05 }, at(t, RUN, RUN + 0.07)));
    feet(w, t, [['L', 156, W], ['R', 156, W], ['R', 60, W, 0.04, 0.30], ['L', 0, W, 0.28, 0.54], ['R', 0, W, 0.50, 0.66], ['L', 70, W, TURN + 0.02, TURN + 0.30], ['R', 156, W, TURN + 0.26, TURN + 0.54]], Y, 156 * (1 - back) + 156 * off, 0.128, at(t, 0.0, 0.1) * (1 - at(t, RUN, RUN + 0.07)));
    // —— 停住以前，一笔不差照 6-1 的钟走
    const stay = 1 - off, t0 = 6 - 2.857, x = clamp((T - t0) / 2.857), y = x < 0.94 ? x * 1.0309 : 1 - 0.0309 * (1 - (x - 0.94) / 0.06) ** 2, raise = at(t, 0.18, 0.84, 'io'), wav = at(T, t0, t0 + 0.6) * at(t, 0.60, 1.05), drop = at(t, DROP, DROP + 0.62, 'io');
    const a = sin(Math.asin(WAVE_STOP) - 7 * Math.PI * (1 - y)) * wav + (1 - wav) * -0.2, pant = sin(T * 9.5) * 0.3 * at(t, 0.5, 1.0) * (1 - at(t, IN, IN + 0.3)); wave(w, { cup: 0, up: raise >= 1 && t < DROP + 0.4 ? 1 : 0, a }); if (raise > 0 && raise < 1) { const s = a * 0.30; w.arm('R', { p: bow(HANG_, [0.85, 0.05, 0.55], [0.40 - s, 0.86 - 0.05 * abs(a), 0.18], raise), pole: [1, -0.1, lerp(-0.7, 0, raise)], fingers: bow([0, -1, 0.12], [0.5, 0, 0.9], [-a * 0.42, 1, 0.08], raise), palm: bow([-1, 0, 0], [-0.3, -0.9, 0.3], [0, 0.08, 1], raise), hand: 'wave' }, at(t, 0.20, 0.32)); }
    // —— 停住以后：先吸一口气，手往回收一点；向外大摆，再向内摆回来，在高处停住。th 是整条胳膊离正上方多少度，手掌慢它三格，胸和头慢两格
    const swing = (x) => kf(x, [[IN, 19.3], [N1 - 0.02, 9, 'io'], [N2 - 0.05, 55, 'io'], [END - 0.02, 0, 'io'], [END + 0.20, 7, 'io'], [END + 0.36, 6, 'io']]), th = swing(t), hd = swing(t - 0.10), bd = (swing(t - 0.07) - 19.3) / 42, sway = clamp((th - 10) / 45, -1, 1), inh = win(t, IN, N1 + 0.18, 0.28, 0.26), own = t > IN ? 1 - at(t, DROP + 0.60, DROP + 0.72) : 0, len = lerp(kf(t, [[IN, 0.893], [N1 - 0.02, 0.855, 'io'], [N1 + 0.26, 0.985, 'io'], [END, 0.925, 'io']]), 0.9, 0);
    if (own > 0) { const q = th * D, f = (-8.4 + (hd - 19.3) * 1.12 + (hd - th) * 0.5) * D, d1 = at(t, DROP, DROP + 0.70, 'io'), d2 = at(t, DROP + 0.08, DROP + 0.70, 'io'); // 放下来走一条弧：手从高处落到肩前，再垂到身侧，手掌拖在后头
      w.arm('R', { p: bow([len * sin(q), len * cos(q), 0.18 + 0.05 * at(t, IN, N1)], [0.62, 0.05, 0.75], HANG_, d1), pole: [1, lerp(-0.1, 0, d1) - 1.3 * sin(d1 * Math.PI), lerp(0, -0.7, d1)], fingers: bow([sin(f), cos(f), 0.08], [0, 0.9, 0.7], [0, -1, 0.12], d2), palm: bow([0, 0.08, 1], [-0.3, -0.4, 0.8], [-1, 0, 0], d2), hand: d1 < 0.5 ? 'wave' : 'relax' }, own * stay); }
    const aw = a * wav * (1 - at(t, IN, N1)) * stay, big = at(t, IN, N1) * (1 - drop) * stay; void sway;
    w.hips([-0.035 * aw + 0.050 * bd * big, 0.012 * pant + 0.016 * inh, 0], 1).spine([1.2 * pant - 7 * inh - 3 * big, -7 * bd * big, 4 * aw - 9 * bd * big], stay).lean([5 * at(T, 2.3, 3.0) * (1 - at(T, 4.46, 6)) * at(t, 0.4, 0.9), 0, -2.5 * bd * big], stay);
    w.arm('L', CUP, at(T, 4.36, 4.88) * (1 - at(t, IN + 0.06, N1 + 0.42, 'io')));
    // 脸：和 6-1 同一张笑脸（那时候嘴张着，等回音）→ 吸气，嘴合上 → 挥开了，咧嘴 → 挥完，松下来，眼睛弯成月牙
    // 笑合眼那一下当成眨眼来做：眼珠留在正中，上眼皮三格落到底；合严了才换成月牙。半睁半弯时下眼皮会把眼珠盖住、只剩眼白，那几格不许有
    const ready = at(T, 4.81, 5.65), shut = at(t, IN + 0.04, N1 - 0.04), wideS = win(t, N1 + 0.02, END + 0.18, 0.28, 0.4), glad = at(t, END - 0.22, END + 0.12), joy = at(t, MOON - 0.16, MOON + 0.26), fall = at(t, MOON, MOON + 0.10), moon = t >= MOON + 0.10 ? 1 : 0;
    w.mood('平静').expr({ smile: 1, open: lerp(0.10 + 0.30 * ready, 0.05, shut) + 0.26 * wideS, brow: lerp(0.6, 0.85, shut), browIn: 0.55, wide: 0.22 }).mood('释然', 0.8 * glad).mood('笑眼', joy);
    w.crescent(moon ? 1 : lerp(0.16, 0.42, glad)).expr({ lid: moon ? 0.55 : 0.04 * glad, blink: max(blink(t, 0.30), blink(T, 4.72), blink(t, N1 - 0.12, 0.18), fall * (1 - at(t, MOON + 0.10, MOON + 0.22)), blink(t, TURN - 0.06, 0.2)) }).u('uEye', 0.24 * (1 - 0.5 * glad)); // 自动眨眼关掉：停住的那一秒，连眼皮都不能动
    const HOME = W.clone().add(loc(6, -1.6, 15)); /* 家在右下角外头：眼珠过去，头只跟十来度 */ w.gaze(HOME, at(t, 0.0, 0.34) * (1 - at(t, TURN - 0.08, TURN + 0.16))).head({ roll: -4 * aw + (5 * bd * big + 7 * glad * at(t, END, END + 0.4)) * stay, pitch: (-5 * inh + 3 * glad) * stay });
    w.tail({ lift: lerp(55, 4, at(t, IN + 0.1, N1 + 0.3)), curl: 120, side: 16 * sin(T * 6) * (1 - at(T, 5.7, 6)) + 22 * sin((t - N1) * 7) * at(t, N1, N1 + 0.4) });
    // —— 前头那两位：听见他站住了，也站住，和尚两步转过来等着。他挥完了，他们还在等
    const G = A.onRoad(d0 + 6.2, 0.75), gy = A.yawAt(d0 + 6.2) / D, Hh = A.onRoad(d0 + 8.9, -0.35), m = c.actor('tangseng'), h = c.actor('baima').at(Hh).face(A.yawAt(d0 + 8.9) / D + 30).pose('follow').alive(0.6), mt = -128 * at(t, 0.30, 1.16); m.at(G).face(gy).turn(mt).pose('stand').floor(G.y);
    feet(m, t, [['L', 0, G], ['R', 0, G], ['R', -70, G, 0.30, 0.64], ['L', -128, G, 0.60, 0.94], ['R', -128, G, 0.90, 1.18]], gy, mt, 0.155, 1);
    m.gaze(W.clone().add(V(0, 1.2, 0)), at(t, 0.2, 0.7)).mood('温和').mood('笑', at(t, END, END + 0.5)); hang(m, h, 1); m.arm('R', { p: [0.12, -0.84, 0.16], pole: [0.8, 0, -0.9], hand: 'relax' }); h.gaze?.(W.clone().add(V(0, 1.2, 0)), 0.6 * at(t, 0.5, 1.3)); { const lv = 1 - at(t, STOP - 0.5, STOP) + at(t, N1, N1 + 0.6); h.neck([4 * lv * sin(t * 1.3) - 9 * at(t, END + 0.3, END + 0.8), 0, 0]).ears({ turn: 12 * lv * sin(t * 2.1) }, 'LR').tail({ side: 7 * lv * sin(t * 1.9) }); } /* 那一秒里马也不许动；笑过以后它也抬起头 */ h.rein(m.point('handL'), 0.25).tint(0x26385c, 0.35);
    // —— 前景：眼前横着一截银枝，虚的
    { c.fx('a8b_zhi', { p: scr(H, -0.96, -0.98, 1.6), yaw, s: 0.22, k: 0.5 }); }
    // —— 光照 6-1 的摆法：主光从侧后，脸由正面一片冷光托着；家的那点橘红落在他右脸上。挥起来以后它越来越亮，照着脸、掌心、胸前
    const warm = at(t, N1 - 0.1, END), k0 = lerp(1.6, lerp(3.6, 5.4, warm), jia) * (1 + 0.75 * ans), leave = 1 - 0.6 * off; c.key({ dir: loc(-0.55, 0.6, -0.55), col: 0xe6ecff, int: 1.5 }); c.fill({ dir: loc(-0.35, 0.25, 1), col: 0xdfe2f4, int: 0.8 }); c.rim({ col: 0xc4d6ff, int: 1.5, dir: loc(-0.2, 0.5, -1), p: 2.6 }); c.light(0, W.clone().add(loc(1.5, 0.62, 1.7)), ORANGE_LIT, k0, 5);
    c.light(1, w.point('handR').clone().add(loc(0.20, -0.10, 0.55)), ORANGE_LIT, lerp(0.30 * jia, 0.55, warm) * (1 + 1.1 * ans) * leave, 1.6); c.light(2, A.onRoad(d0 + 4.2, -1.8).add(V(0, 0.75, 0)), ORANGE, 4.0 * jia * lerp(0.55, 0.75, warm) * (1 + 1.1 * ans), 4.2); // 掌心、雪坡：同一盏灯照的，一起亮两下
    c.shadow([W.x, W.y + 0.9, W.z], 2.2); c.focus(w.point('eye'), lerp(0.30, 0.16, off)); { const g = loc(0.7, 0.05, -0.75); c.wind(g.x, g.y, g.z, lerp(0.8, 1.35, at(t, STOP - 0.5, STOP + 1.2))); } c.post({ mblur: 0.55 });
  },

  // 8-8　分不出哪颗是他（机位、两道轮廓都从 1-2 来：左边蹲着的还是他，右边站着摸黑的换成了和尚）
  // 0.00　黑。和尚两只手伸在前头，蹭一步，又蹭一步。左边地上蹲着一团，一动不动，憋着
  // 1.20　“悟空，你还在吗？”歪着头朝黑里听。3.40“在。”循着声音探出一步，4.16 踩下去——鞋头压着一截毛尾巴，尾巴尖抖了两下。左边那一团猛地一缩，没出声
  // 4.50　“您踩着我尾巴呢。”尾巴尖从鞋那边翘起来，啪、啪拍两下地；和尚一僵，慢慢低头，什么也看不见
  // 6.80　黑里弯弯地睁开两只眼睛。光照见一小段路，和一只慌忙抬起来的脚；尾巴“嗖”地抽走，和尚单脚蹦了两下，站住，笑了
  // 7.50　镜头慢慢升上去。两点光一颠一颠往前走，越走越小；路亮了，灯一盏盏亮了，满天都是
  // 10.7　两点并成一点，停在银枝末端那个弯头上，和别的星一样白，一样静
  // 11.85　噗。它抖了一下，又一下……抖一下红一下，四下，又装作没事。13.35 整个画面定住，一秒。右边那座小青山上，灯一直稳稳亮着。切黑
  '8-8': (t0, u, c) => {
    const { STEP, TREAD, PAT1, PAT2, PAT3, OPEN, LIFT, RISE, GONE, GIG, STILL, Q0, Q1, Q2 } = T8(c), t = min(t0, STILL); if (t0 > STILL) U.uTime.value -= t0 - STILL; // 最后一格是真的停住：连星星都不眨
    const s0 = c.set('yinzhi'), A = s0.anchors;
    // 1-2 的整套站位原样搬过来，放大一点五五倍（和尚比小猴高一倍），转到路上：画面左边是前路
    const SC = 1.55, d0 = 66, O = A.onRoad(d0, 0), yw = A.yawAt(d0), th = atan2(-sin(yw), -cos(yw)) - atan2(DARK.right[0], DARK.right[2]), ct = cos(th), st = sin(th), tr = (x, z, y = 0) => { const a = (x - 1.0) * SC, b = (z - 1.25) * SC; return V(O.x + a * ct + b * st, O.y + y * SC, O.z - a * st + b * ct); }, dir = (v) => V(v[0] * ct + v[2] * st, v[1], -v[0] * st + v[2] * ct), R = dir(DARK.right), Z = dir(DARK.deep), TH = th / D;
    const kp = tr(DARK.cam.p[0], DARK.cam.p[2], DARK.cam.p[1]), kl0 = tr(DARK.cam.l[0], DARK.cam.l[2], DARK.cam.l[1]); kp.sub(kl0).multiplyScalar(1.05).add(kl0); kp.y -= 0.36; kl0.y -= 0.36; const K0 = { p: kp.toArray(), l: kl0.toArray(), fov: DARK.cam.fov }; // 低一点：和尚的脚要在画面里
    // —— 结尾的机位：在路的上方，顺着路往前看；路自己走进了星星里
    const E0 = A.onRoad(106, 0), aim = A.onRoad(420, 0).sub(E0).setY(0).normalize(), Ep = E0.clone().add(V(0, 30, 0)).addScaledVector(V(aim.z, 0, -aim.x), 10), K1 = { p: Ep.toArray(), l: Ep.clone().addScaledVector(aim, 100).addScaledVector(V(-aim.z, 0, aim.x), -14).add(V(0, 5, 0)).toArray(), fov: 42 }, k = at(t, RISE, 11.6, 'io');
    const HOME = scr(K1, 0.07, -0.43, 300), TIP = A.onRoad(1e6, 0), lit = at(t, RISE + 0.4, RISE + 2.6), K1f = V(...K1.l).sub(V(...K1.p)).normalize(), K1r = V().crossVectors(K1f, UP).normalize(), K1v = V().crossVectors(K1r, K1f), STAR = TIP.clone().addScaledVector(K1v, 0.030 * TIP.distanceTo(Ep));
    const q0 = STAR.clone().sub(Ep), tz = q0.dot(K1f) * Math.tan(21 * D), SX = q0.dot(K1r) / tz / A22, SY = q0.dot(K1v) / tz;
    s0.set({ gorge: true, glow: lerp(0.16, 1, lit), halo: max(1 - at(t, 7.7, 8.3), at(t, 10.2, 11.2)), night: 1 - 0.8 * lit, sunAt: HOME, sunR: 5.4, sun: at(t, RISE + 0.3, RISE + 1.4), lamps: 0.95 * at(t, RISE + 0.3, RISE + 2.4), stars: lerp(0.06, 1.15, at(t, RISE, RISE + 2.6)), stone: false }, c);
    c.fx('a8b_deng', { id: '8-8', k: lit, list: sow(K1, 150, 900, 29, (a, b) => (b < -0.75 || ((a - SX) * A22) ** 2 + (b - SY) ** 2 < 0.11 ? 0 : 0.8)) });
    c.fx('a8b_hei', { p: STAR.clone().sub(Ep).multiplyScalar(1.15).add(Ep), r: 0.42 * tz * 1.15, k: at(t, 9.4, GONE) }); for (const [i, a, b] of [[1, -0.475, 0.015], [2, -0.415, 0.134], [3, -0.11, -0.42]]) c.fx('a8b_hei', { key: 'n' + i, p: scr(K1, a, b, 1500), r: 0.075 * 1500 * Math.tan(21 * D), k: 0.9 * at(t, 9.8, GONE) }); // 它身边清出一小片干净的黑，谁都看得见是哪一颗

    // —— 往前走：dd 是他们沿路走出去的米数。先是真的走，升高以后越走越快，走进天里；ft 只管迈步，远了还是一步一步走，腿不跟着飞
    const GO = 8.62, walk = max(0, t - GO), ddAt = (x) => 1.25 * max(0, x - GO) + 330 * clamp((x - 9.2) / (GONE - 9.2)) ** 2.2, dd = ddAt(t), ft = 1.25 * walk, near = t < 10.15 /* 人小到十来个像素才收走 */, y0 = O.y;
    const w = bareHands(wk(c)), m = c.actor('tangseng'), h = c.actor('baima'), rd = A.yawAt(d0 + dd) / D, stand = at(t, 7.72, 8.22), B0 = tr(DARK.big[0], DARK.big[1]), Fw = V(sin(yw), 0, cos(yw)), Sd = A.onRoad(d0, 1).sub(O), along = (P) => d0 + P.clone().sub(O).dot(Fw), offs = (P) => P.clone().sub(O).dot(Sd);
    const M0 = tr(DARK.small0[0], DARK.small0[1]), M1 = tr(DARK.small[0] + 0.05, DARK.small[1]).addScaledVector(R, -0.15), dMv = M1.clone().sub(M0), hop1 = at(t, LIFT + 0.12, LIFT + 0.43), hop2 = at(t, LIFT + 0.43, LIFT + 0.74), M2 = M1.clone().addScaledVector(R, 0.16), floorAt = (P) => A.onRoad(along(P), offs(P)).y;
    const adv = 0.30 * at(t, -0.40, 0.12) + 0.30 * at(t, 0.52, 1.02) + 0.40 * at(t, STEP, TREAD + 0.22), M = walk > 0 ? A.onRoad(along(M2) + dd, offs(M2)) : M0.clone().addScaledVector(dMv, adv).addScaledVector(R, 0.08 * (hop1 + hop2)), B = walk > 0 ? A.onRoad(along(B0) + dd, offs(B0)) : B0.clone(); if (!walk) { M.y = floorAt(M); B.y = floorAt(B0); }
    w.root.visible = m.root.visible = h.root.visible = near;
    if (near) {
      // 悟空：蹲着，闭着眼，嘴角压不住
      const ouch = hit(t, TREAD, 6) * at(t, TREAD, TREAD + 0.05), wide = at(t, OPEN - 0.02, OPEN + 0.20, 'out'), glee = win(t, OPEN + 0.5, 8.1, 0.2, 0.3), sh = sin(t * 26) * glee, wy = lerp(DARK.bigYaw + TH, rd, at(t, 7.86, 8.60, 'io'));
      w.at(B).face(DARK.bigYaw + TH).pose('stand').pose('houSit').floor(B.y); const sL = t > 7.6 && !walk ? w.point('footL').clone() : B, sR = t > 7.6 && !walk ? w.point('footR').clone() : B; w.face(wy).pose('stand').pose('houSit', 1 - stand).floor(B.y); if (walk > 0) softArms(w, 1 - at(t, GO, GO + 0.55), () => w.gait('swagger', ft, {}, at(t, GO, GO + 0.07)));
      const wb0 = (DARK.bigYaw + TH), tw = rd - wb0, WP = B0.clone().setY(B.y), un = (q, e) => V(q.x - e * 0.15 * cos(wb0 * D), B.y, q.z + e * 0.15 * sin(wb0 * D)); feet(w, t, [['L', 0, un(sL, 1)], ['R', 0, un(sR, -1)], ['R', tw * 0.55, WP, 7.92, 8.16], ['L', tw * 0.8, WP, 8.14, 8.38], ['R', tw, WP, 8.36, 8.56], ['L', tw, WP, 8.54, 8.68]], wb0, wy - wb0, 0.15, (t > 7.70 ? 1 : 0) * (1 - at(t, GO + 0.06, GO + 0.14)));
      w.lean([6 - 12 * ouch + 5 * win(t, Q2.at - 0.1, OPEN, 0.3, 0.3), 0, -3], 1 - stand).spine([22 - 10 * ouch + 1.2 * sh, 0, 0], 1 - stand); if (stand < 0.5) w.alive({ breathe: 0.5, drift: 0.3 });
      w.arm('L', { p: [-0.10, -0.34, 0.60], pole: [1, -0.2, -0.2], fingers: [-0.75, -0.45, 0.4], palm: [-0.1, -0.9, -0.2], hand: 'relax' }, 1 - stand); // 挨着尾巴的那只手收到膝头上，地上只留尾巴
      w.gaze(M.clone().add(V(0, 1.30, 0)).lerp(kp, 0.46), at(t, Q1.at - 0.3, Q1.at) * (1 - at(t, 7.8, 8.2)), { head: 0.8, chest: 0.05 }); // 脸朝着镜头和和尚当中：睁开的是两只眼，不是一只
      w.mood('平静').expr({ smile: 0.35 }).mood('愣', win(t, TREAD, TREAD + 0.35, 0.04, 0.2)).mood('笑眼', at(t, OPEN - 0.4, OPEN - 0.05)).expr({ blink: 1 - wide }); w.crescent(0.55 * wide).ears(-6 + 30 * ouch).u('uEye', wide).u('uCore', 1);
      // 和尚的脚：蹭一步是一只脚先探、一只脚跟上；第三步踩在尾巴上；抬起左脚，右脚单脚蹦两下；站稳；转向前路
      const my0 = DARK.smallYaw + TH, my = lerp(my0, rd, at(t, 7.95, 8.55, 'io')), mt = rd - my0, F = V(sin(my0 * D), 0, cos(my0 * D)), mp = (a, f = 0) => { const q = M0.clone().addScaledVector(dMv, a).addScaledVector(F, f); q.y = floorAt(q); return q; }, me = (e) => { const q = M1.clone().addScaledVector(R, e); q.y = floorAt(q); return q; }, WD = 0.115;
      const treadP = mp(1, 0.30), foot = treadP.clone().add(V(WD * cos(my0 * D), 0, -WD * sin(my0 * D))).addScaledVector(F, 0.05); // 鞋底正下方那一点：尾巴从这儿过
      const oo = at(t, LIFT, LIFT + 0.13, 'out') * (1 - at(t, 7.68, 7.95)), hopy = 0.07 * (sin(hop1 * Math.PI) + sin(hop2 * Math.PI));
      // 尾巴：摊在路上，正好伸到和尚脚底下，尖儿从鞋这边露出来；踩下去尖儿抖两下 → 眼睛一睁，他脚一抬，“嗖”地抽回来
      const g = (v, y) => { const q = v.clone(); q.y = floorAt(q) + y; return q; }, side = B0.clone().addScaledVector(R, 0.16).addScaledVector(Z, 0.06), tx = t - TREAD, tw2 = tx > 0 ? abs(sin(tx * 13)) * exp(-tx * 3.2) * (1 - at(t, TREAD + 0.48, TREAD + 0.56)) : 0.06 * max(0, wob(t * 0.8, 6)), pat = (a) => { const q = clamp((t - a) / 0.34); return q > 0 && q < 1 ? sin(q * Math.PI) ** 0.8 : 0; }, flick = max(0.55 * tw2, pat(PAT1), pat(PAT2), 0.45 * pat(PAT3)), sw = pat(PAT1) - pat(PAT2), spr = at(t, TREAD - 0.03, TREAD + 0.16, 'out'), /* 没踩着时梢头懒懒地弯回来搁着，一踩，绷直了从鞋那边弹出来 */ tipAt = (f, z, y, f0 = f, z0 = z) => g(foot.clone().addScaledVector(R, lerp(f0, f, spr)).addScaledVector(Z, lerp(z0, z, spr)), y),
        lay = [g(side.clone().lerp(foot, 0.30), 0.06), g(side.clone().lerp(foot, 0.70), 0.04), g(foot.clone().addScaledVector(R, -0.02).addScaledVector(Z, -0.02), 0.03), tipAt(0.13, -0.20, 0.035 + 0.03 * flick, 0.08, -0.17), tipAt(0.33 + 0.04 * sw, -0.40, 0.04 + 0.20 * flick, 0.05, -0.36), tipAt(0.57 + 0.03 * sw, -0.50, 0.07 + 0.62 * flick, -0.20, -0.44)], tq = pat(LIFT + 0.36) + pat(LIFT + 0.70), rt = (a, y) => g(side.clone().addScaledVector(R, a), y), up = [rt(0.02, 0.10), rt(0.22, 0.16), rt(0.34, 0.36), rt(0.33, 0.62), rt(0.36 + 0.02 * tq, 0.82), rt(0.46 + 0.10 * tq, 0.98 - 0.10 * tq)] /* 抽回来竖在他和和尚当中，叫眼光照着，尖儿心疼地抖两下 */, ky = at(t, LIFT + 0.05, LIFT + 0.22, 'out'); w.tailTo(lay.map((v, i) => v.lerp(up[i], ky)), 1 - at(t, 7.72, 8.2), lerp(1.75, 1, at(t, LIFT + 0.05, LIFT + 0.6)));
      // 和尚：两手摸黑 → 听 → 探一步 → 僵住 → 抬脚蹦 → 笑
      const jolt = at(t, PAT2 + 0.06, PAT2 + 0.14, 'out'), grope = at(t, -0.6, -0.2) * (1 - 0.45 * at(t, TREAD + 0.3, TREAD + 0.6)) * (1 - jolt), stiff = jolt * (1 - at(t, LIFT, LIFT + 0.05)), peek = at(t, PAT2 + 0.42, PAT2 + 0.82, 'io') * (1 - at(t, LIFT, LIFT + 0.2)), glad = at(t, 7.6, 7.95);
      m.at(M.clone().add(V(0, hopy - 0.035 * win(t, STEP - 0.05, TREAD + 0.15, 0.2, 0.2), 0))).face(my).pose('stand').lantern({ lit: 0 }).floor(M.y);
      feet(m, t, [['L', 0, mp(-0.05)], ['R', 0, mp(0.02)], ['L', 0, mp(0.36), -0.42, -0.14], ['R', 0, mp(0.30), -0.15, 0.13], ['L', 0, mp(0.68), 0.52, 0.78], ['R', 0, mp(0.60), 0.80, 1.05], ['L', 0, treadP, STEP, TREAD], ['R', 0, mp(0.90), TREAD + 0.02, TREAD + 0.36], ['R', 0, me(0.08), LIFT + 0.12, LIFT + 0.43], ['R', 0, me(0.16), LIFT + 0.43, LIFT + 0.74], ['L', 0, me(0.16), 7.66, 7.96], ['R', mt, me(0.16), 8.02, 8.28], ['L', mt, me(0.16), 8.26, 8.50]], my0, my - my0, WD, 1 - at(t, GO, GO + 0.07), 1 - oo);
      m.arm('L', { p: [0.10, 0.06 + 0.09 * sin(t * 3.1), 0.84], pole: [1, -0.6, 0], fingers: [0, 0.25, 1], palm: [0, -0.9, 0.5], hand: 'sengPalm' }, grope).arm('R', { p: [0.22, -0.12 + 0.09 * sin(t * 3.1 + 2.2), 0.74], pole: [1, -0.6, 0], fingers: [0, 0.2, 1], palm: [0, -0.9, 0.4], hand: 'sengPalm' }, grope);
      m.lean([5 * grope, 0, 0], 1).mood('温和').mood('问', at(t, Q0.at - 0.1, Q0.at + 0.2)).mood('好奇', at(t, Q1.at - 0.05, Q1.at + 0.15)).mood('愣', jolt); m.arm('LR', { p: [0.30, -0.34, 0.42], pole: [1, -0.6, -0.4], fingers: [0.2, 0.7, 0.5], palm: [0, -0.4, 0.9], hand: 'sengOut' }, stiff); if (oo > 0) { m.oops(oo, 'L'); m.leg('L', { p: [0.08, 0.17 + 0.015 * sin(t * 15), 0.44], pole: [0.1, 0.3, 1], foot: [-30, 8], air: 1 }, oo); } m.mood('温和', glad).mood('笑', at(t, 7.75, 8.1));
      const eyeW = w.point('eye').clone(); m.gaze(eyeW.clone().add(V(0, 0.55, 0)), at(t, Q1.at + 0.02, Q1.at + 0.25) * (1 - at(t, 8.1, 8.5)), { chest: 0.1 }).gaze(foot, at(t, PAT2 + 0.32, PAT2 + 0.72) * (1 - at(t, 7.18, 7.42)), { chest: 0.1 }).gaze(eyeW, at(t, 7.18, 7.42) * (1 - at(t, 8.1, 8.5))); m.spine([-7 * jolt * (1 - peek) * (1 - at(t, LIFT, LIFT + 0.1)) + 15 * peek, 0, 0]).head({ roll: 7 * win(t, Q0.at + 1.2, Q1.at + 0.1, 0.3, 0.2), pitch: -5 * jolt * (1 - peek) + 20 * peek }); // 先浑身一僵、往上一挺，再慢慢低头去看脚
      if (walk > 0) softArms(m, 1 - at(t, GO, GO + 0.55), () => m.stroll(ft, { k: at(t, GO, GO + 0.07) })); const Hh = A.onRoad(along(M1) - 3.1 + dd, 0.15); h.at(Hh).face(rd).pose('follow').walk?.(ft); hang(m, h, 1); h.rein(m.point('handL'), 0.2).tint(0x26385c, 0.5); if (walk <= 0) m.arm('R', { p: [0.22, -0.12 + 0.09 * sin(t * 3.1 + 2.2), 0.74], pole: [1, -0.6, 0], fingers: [0, 0.2, 1], palm: [0, -0.9, 0.4], hand: 'sengPalm' }, grope * (1 - oo));
      // 光：睁眼以前，只有鞋头和鞋底下那截尾巴的毛边上有一星半点的亮；睁眼以后是他眼睛里的那一束
      const e = at(t, OPEN + 0.04, OPEN + 0.30) * (1 - at(t, 8.9, 9.6)), pre = at(t, 0.1, 0.8) * (1 - at(t, OPEN - 0.05, OPEN + 0.05)), hint = pre * (0.12 + 0.55 * at(t, STEP, TREAD) + 0.5 * hit(t, TREAD, 2.5) * at(t, TREAD - 0.02, TREAD + 0.04)), ey = eyeW.clone();
      if (e > 0) { const F1 = m.point('footL').clone(); c.fx('yanguang', { from: w, to: m.point('chest').clone().lerp(F1, 0.86).lerp(A.onRoad(along(B) + 2.6, offs(B)), at(t, 7.85, 8.5)), k: 0.95 * e, beam: 0.9 * (1 - at(t, 8.35, 8.75)), spot: 0.9, glow: 0.45 }); c.light(0, ey.clone().lerp(m.point('chest').clone(), 0.55).addScaledVector(Z, -0.45).add(V(0, -0.25, 0)), ORANGE_LIT, 0.60 * e, 4); }
      if (pre > 0) c.light(3, foot.clone().addScaledVector(Z, 0.34).addScaledVector(R, 0.10).add(V(0, 0.22, 0)), 0xb4ccff, 0.38 * hint, 0.75); else c.light(3, foot.clone().addScaledVector(Z, -0.55).addScaledVector(R, -0.30).add(V(0, 0.30, 0)), ORANGE_LIT, 0.45 * e * (1 - at(t, 8.0, 8.7)), 3);
    }
    cold(0.8 * (1 - at(t, OPEN - 0.10, OPEN + 0.30)));
    // —— 眼睛的光：近处是两只弯弯的眼，远了是并排两粒，最后并成一粒，停在银枝末端的弯头上，颜色也褪成和别的星一样
    const show = at(t, 9.5, 9.8) /* 等人小到只剩一点才亮：这两粒是盖在最上层的，早了镜头正在他背后，会像后脑勺上长了两只眼 */, merge = at(t, 9.7, GONE), fade = at(t, 10.2, GONE + 0.3), bob = abs(sin(dd < 3 ? dd * 3 : (t - 8) * 6.5)) * (1 - at(t, GONE - 0.4, GONE)), road = A.onRoad(d0 + 1.2 + dd, 0.1).add(V(0, 1.25, 0)), eye = near ? w.point('eye').clone() : road, cp = V(...K1.p).lerp(V(...K0.p), 1 - k), sk = at(t, 9.95, GONE, 'io') /* 眼光先跟着人走，人小得看不清了才离开路面、往枝头那颗星去；早了会看见两粒光丢下人自己跑 */, P = eye.clone().lerp(STAR, sk), D1 = P.distanceTo(cp), gv = giggle(t, GIG), ge = giggle.env(t, GIG);
    const col = new THREE.Color(ORANGE).lerp(LC[4], fade).lerp(new THREE.Color(ORANGE_LIT), 0.95 * ge); if (show > 0) for (const i of [-1, 1]) c.fx('lidian', { key: 'y' + i, p: P.clone().addScaledVector(K1r, i * 0.0095 * D1 * (1 - merge) + 0.042 * D1 * gv).add(V(0, 0.010 * D1 * bob * at(t, 8.8, 9.5) + 0.018 * D1 * abs(gv), 0)), col, k: show * (merge > 0.98 && i > 0 ? 0 : 1) * lerp(1, 1.5, fade) * (1 - 0.30 * ge), px: lerp(13, 19, fade) * (1 + 0.6 * ge), top: k > 0.2 });

    c.hemi({ int: lerp(0.03, 0.4, lit) }); c.look({ env: { k: lerp(0.012, 0.05, lit) } }); // 两边的山压到几乎看不见，只剩人的边；镜头一起，山就让开
    { const hp = HOME.clone().add(V(0, -0.5 * 3.4 * 5.4, 0)); hp.lerp(V(...K1.p), 0.08); c.fx('lidian', { key: 'home', p: hp, col: ORANGE, k: 0.75 * lit, px: 46, top: false }); }
    // —— 镜头：盯着他们慢慢升起来，退到路的正上方，两边的山让开；两点光越走越远，目光一直跟到天上才停。转头匀着转，不许甩
    // 走法是算出来的：先从侧面绕到他们身后，再贴着路升起来、越过他们头顶出谷。朝向盯着人，再交给前路，前后四分之三秒里抹匀
    { const a = V(...K0.p), b = V(...K1.p), G = (f, h, z) => O.clone().addScaledVector(Fw, f).addScaledVector(Z, -z).add(V(0, h - O.y, 0)), OY = O.y, C1 = G(-13.67, OY + 3.20, 6.71), C2 = G(0.57, OY + 6.04, -5.88), pAt = (x) => { const e = at(x, RISE, 11.6, 'io'), q = 1 - e; return a.clone().multiplyScalar(q ** 3).addScaledVector(C1, 3 * q * q * e).addScaledVector(C2, 3 * q * e * e).addScaledVector(b, e ** 3); };
      const f0 = V(...K0.l).sub(a).normalize(), who = (x) => { const e = at(x, 8.3, 8.9), q = M2.clone().add(V(0, 0.75, 0)); return e > 0 ? q.lerp(A.onRoad(d0 + ddAt(x), 0).add(V(0, 0.9, 0)), e) : q; }, look = (x) => slerp(slerp(f0, who(x).sub(pAt(x)).normalize(), at(x, 7.4, 8.1)), K1f, at(x, 9.25, 11.58)), f = V(); if (t < 6.4) f.copy(f0); else for (let i = -10; i <= 10; i++) f.addScaledVector(look(t + i * 0.1), exp(-0.5 * (i * 0.1 / 0.256) ** 2)); f.normalize(); const p = pAt(t); c.cam(p, p.clone().add(f), lerp(K0.fov, K1.fov, k)); c.clip(0.15, 3500); c.hand(0.004 * (1 - k)); }

    // —— 光：和 1-2 一样，黑里只有两道背光，把两个人的边描出来
    const dk = 1 - lit; c.rim({ col: 0x9fc0f0, int: 0.28, dir: dir([-0.55, 0.7, -0.7]), p: 2.2 }); c.key({ dir: dir([-0.75, 0.55, -0.6]), int: lerp(0.05, 0.8, lit) }); c.light(1, B0.clone().addScaledVector(Z, 1.15 * SC).add(V(0, 1.45 * SC, 0)), 0x9fc4ff, 10 * dk, 5); c.light(2, M1.clone().addScaledVector(Z, 0.95 * SC).addScaledVector(R, 0.35 * SC).add(V(0, 1.45 * SC, 0)), 0x9fc4ff, 7 * dk, 4.6);
    c.fade(0.55 * (1 - at(t, -0.1, 0.7))); c.shadow(t < 7.7 ? [M1.x, M1.y + 0.9, M1.z] : [M1.x, M1.y + 9000, M1.z], 2.6); /* 7.7 秒起不要影子：石壁的大影子到了取景框边上会齐齐断掉，人一走远，路上就露出直边直角的一块。这时主光还只有一成，收掉看不出跳 */ if (k < 0.08) c.focus(tr(1.05, 1.2, 0.9), 0.10); c.post({ exposure: lerp(1.2, 1.0, lit), ca: 0 }); c.say(m, '唐僧'); c.say(w, '悟空');
  },
};
