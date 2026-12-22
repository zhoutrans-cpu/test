// 第五幕（下）让让，我回家　5-7 至 5-11
import * as THREE from 'three';
import '../fx/index.js';
import '../cast/wukong.js';
import '../cast/erlang.js';
import '../cast/laojun.js';
import '../cast/xianguan.js';
import '../cast/tianbing.js';
import '../cast/taibai.js';
import '../cast/yudi.js';
import '../sets/yunyuan.js';
import '../sets/bagualu.js';
import { yOf, phiOf, camPhi, camAt, footAt, BREAK, SLAB, GUAN, COLS, ROD } from '../sets/cengtian.js';
import { tileToss } from '../sets/lingxiao.js';
import { defineFx } from '../engine/registry.js';
import { fx as fxMat, mesh } from '../engine/mat.js';
import { at, kf, clamp, lerp, V, hit, win, wob, hash, DEG } from '../lib/util.js';
import { wk, blink, idle, sneeze, DIAN_A, cv, mixCam, taibai } from './common.js';

// ———————————————————————————————— 小工具
/** 速度表积分：speed = [[秒, 速度], …] 折线，返回从第一格到 t 走过的量。坠落的快慢、变速的时间都靠它，既连续又是纯函数 */
const travel = (t, ks) => { let s = 0; if (t < ks[0][0]) return (t - ks[0][0]) * ks[0][1]; for (let i = 1; i < ks.length; i++) { const [a, va] = ks[i - 1], [b0, vb] = ks[i], q = Math.min(t, b0) - a; if (q <= 0) return s; s += q * (va + ((vb - va) * q) / (b0 - a) / 2); } const n = ks.length - 1; return s + Math.max(0, t - ks[n][0]) * ks[n][1]; };
/** 不管身子怎么翻，把“两眼之间”搬到世界点 p（先摆好姿势再调用） */
const eyeTo = (w, p) => { const e = w.point('eye'), q = w.w.p; return w.at(q.x + p.x - e.x, q.y + p.y - e.y, q.z + p.z - e.z); };

/** 过点且每点指定斜率的平滑曲线：ks = [[秒, 值, 斜率], …]。5-10 的变速时间用它：说话时慢，三句之间猛冲，速度始终连续 */
const herm = (t, ks) => { let i = 0; while (i < ks.length - 2 && t >= ks[i + 1][0]) i++; const [a, p0, m0] = ks[i], [b0, p1, m1] = ks[i + 1], h = b0 - a, x = (t - a) / h; if (x <= 0) return p0 + (t - a) * m0; if (x >= 1) return p1 + (t - b0) * m1; const x2 = x * x, x3 = x2 * x; return (2 * x3 - 3 * x2 + 1) * p0 + (x3 - 2 * x2 + x) * h * m0 + (3 * x2 - 2 * x3) * p1 + (x3 - x2) * h * m1; };
/** 镜内硬切：人从一处跳到另一处，飘带和尾巴会被拉成一条长线，运动模糊也会糊一帧。切过来的头一两帧把软体重新摆好、把模糊关掉。所有姿势写完再调用 */
const cutHere = (c, t, T, ...ws) => { if (t < T || t > T + 0.045) return; c.stage.post.hasPrev = false; for (const w of ws) { w.resolve(); for (const o of [...Object.values(w.strands), ...Object.values(w.cloths)]) o.simReset?.(); } };
/** 5-7 下坠的快慢：选择那一刻慢下来，扑出去又快，抱住时整个世界停住 */
const FALL = [[0, 15], [0.7, 13], [1.0, 5], [1.62, 4], [1.95, 17], [2.4, 20], [2.6, 0.5], [3.3, 0.3]];
const travelV = (t) => kf(t, FALL.map(([a, v]) => [a, v, 'lin']));

/** 风线：钉在世界里的一场细尘，人飞过去就拉成竖线。p 镜头位置，r [内,外] 半径，h 盒高，v 竖直速度（米/秒，决定拉多长），k 强弱 */
defineFx('a5b_fengxian', () => {
  const N = 340, g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 2), A = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) A[i] = hash(i * 1.7 + 3); g.index = q.index; for (const k in q.attributes) g.setAttribute(k, q.attributes[k]); g.setAttribute('aA', new THREE.InstancedBufferAttribute(A, 4)); g.instanceCount = N;
  const u = { uP: { value: V() }, uR: { value: new THREE.Vector4(1, 5, 16, 0) }, uC: { value: new THREE.Color() } };
  const m = fxMat({ add: true, side: THREE.DoubleSide, fog: 0, uniforms: u, vdecl: 'attribute vec4 aA; uniform vec3 uP; uniform vec4 uR; varying float vD;', decl: 'uniform vec3 uC; varying float vD;',
    vs: 'float a=aA.x*6.2831853, rr=mix(uR.x,uR.y,sqrt(aA.y)); float y=mod(aA.z*uR.z-uP.y,uR.z)-uR.z*.5; vec3 c=uP+vec3(sin(a)*rr,y,cos(a)*rr); vec3 v=normalize(cameraPosition-c); vec3 sd=normalize(cross(vec3(0.,1.,0.),v)+vec3(1e-4,0.,0.)); float L=.012+abs(uR.w)*.017*(.5+aA.w); p=c+sd*position.x*(.0022+.0018*aA.w)*(.6+rr*.35)+vec3(0.,1.,0.)*position.y*L; vD=smoothstep(uR.z*.5,uR.z*.3,abs(y))*smoothstep(uR.x*.6,uR.x*1.3,length(cameraPosition-c))*(.35+.65*aA.w);',
    fs: 'vec2 q=vUv*2.-1.; col=uC; a=vD*(1.-q.x*q.x)*(1.-smoothstep(.2,1.,abs(q.y)));' }), o3 = mesh(g, m, { cast: false, receive: false, cull: false, order: 7 });
  return { root: o3, reset() {}, set({ p, r = [1, 5], h = 16, v = 10, k = 1, col = 0xffffff }) { u.uP.value.copy(p); u.uR.value.set(r[0], r[1], h, v); u.uC.value.set(col).multiplyScalar(k); o3.visible = k > 0.003; } };
});

/**
 * 捆仙索：一根细光绳，从天上垂下来，绕着身子一圈圈缠紧，来回两道交叉。pos 腰心，up 身体朝上，yaw 度，r [左右,前后]，h 捆多高，k 0..1 缠到哪儿，jerk 勒紧时亮一下，sky 天上那头的世界点
 */
defineFx('a5b_suo', () => {
  const NU = 420, NV = 6, P = [], N = [], T = [], I = []; for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) { P.push(i / NU, j / NV, 0); N.push(0, 1, 0); T.push(i / NU, j / NV); } for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b0 = a + NV + 1; I.push(a, a + 1, b0, a + 1, b0 + 1, b0); }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); g.setAttribute('aI', new THREE.InstancedBufferAttribute(new Float32Array([0, 1]), 1)); g.instanceCount = 2;
  const u = { uG: { value: new THREE.Vector4() }, uKK: { value: 0 }, uJ: { value: 0 }, uS: { value: V() } };
  const m = fxMat({ add: true, side: THREE.DoubleSide, fog: 0, uniforms: u, vdecl: `attribute float aI; uniform vec4 uG; uniform float uKK,uJ; uniform vec3 uS; varying float vS; varying float vIn;
      vec3 rope(float s){ if(s<.16){ float q=s/.16; vec3 e; float a0=2.2; e=vec3(cos(a0)*uG.x*1.05,uG.z*.5,sin(a0)*uG.y*1.05); vec3 o=mix(uS,e,q); o+=vec3(sin(q*9.+1.),0.,cos(q*7.))*.05*sin(q*3.14159); return o; }
        float q=(s-.16)/.84; float turn=q<.62?q/.62*4.2:4.2+(q-.62)/.38*2.6; float dir=1.; float yy=q<.62?mix(.5,-.5,q/.62):mix(-.5,.46,(q-.62)/.38); float a=2.2+turn*6.2831853*(q<.62?1.:-1.)+(q<.62?0.:2.*4.2*6.2831853); float loose=1.+1.6*pow(clamp(1.-(uKK*1.25-s)*4.,0.,1.),2.); float R=(1.02-.30*yy*yy)*loose*(1.-.035*uJ);
        return vec3(cos(a)*uG.x*R, yy*uG.z+.035*sin(a+q*5.)*uG.z*2.+(loose-1.)*.5, sin(a)*uG.y*R); }`, decl: 'uniform float uJ; varying float vS; varying float vIn;',
    vs: 'float s=position.x; vec3 c0=rope(s), c1=rope(min(s+.002,1.)); vec3 tn=normalize(c1-c0+vec3(1e-5)); vec3 sd=normalize(cross(tn,vec3(.13,1.,.21))); vec3 u2=cross(sd,tn); float b=position.y*6.2831853; float on=step(s,uKK*1.02); p=c0+(sd*cos(b)+u2*sin(b))*mix(.0042,.017,aI)*on; vS=s; vIn=aI;',
    fs: 'float tw=.5+.5*sin(vUv.x*900.+vUv.y*6.2831853); float run=pow(.5+.5*sin(vUv.x*40.-uTime*6.),14.); float sky=smoothstep(.0,.13,vS); vec3 c0=vec3(.50,.74,1.); col=vIn>.5?c0*.045*(1.+2.*uJ):c0*(.34+.42*tw+1.3*run+.9*uJ); col*=mix(.25,1.,sky); a=1.;' });
  const o3 = mesh(g, m, { cast: false, receive: false, cull: false, order: 8 }), Q = new THREE.Quaternion(), Y = V(0, 1, 0), q2 = new THREE.Quaternion();
  return { root: o3, reset() {}, set({ pos, up = Y, yaw = 0, r = [0.2, 0.18], h = 0.4, k = 1, jerk = 0, sky = null, int = 1 }) { o3.position.copy(pos); Q.setFromUnitVectors(Y, up.clone().normalize()); q2.setFromAxisAngle(Y, yaw * DEG); o3.quaternion.copy(Q).multiply(q2); o3.updateMatrixWorld(); u.uS.value.copy(sky || V(pos.x - 0.6, pos.y + 6, pos.z - 1)); o3.worldToLocal(u.uS.value); u.uG.value.set(r[0], r[1], h, 0); u.uKK.value = clamp(k); u.uJ.value = jerk; m.uniforms.uK.value = int; o3.visible = k > 0; } };
});

export default {
  // —————————————————————————————————————————————————————————————————————————————— 5-7　就为一颗桃
  // 0.00–0.60　金光炸开，现了原形；桃从怀里甩出去　｜看：右下那颗桃
  // 0.62–1.02　左手摸一把怀里：空的　　　　　　　　　｜看：他的眼睛
  // 0.92–1.24　看一眼棍子　1.24–1.62 看一眼桃　　　　｜看：眼睛（世界慢下来）
  // 1.62–1.78　右手五指张开，棍子在掌心停半拍，往上飘走｜看：手
  // 1.78–2.42　人往下扑，两只手先到　2.42 搂住，闭眼　｜看：桃 → 脸
  // 2.60–2.90　全静　2.90–3.30 头顶亮起来，光索落下　｜看：他抬起的眼睛
  // 3.30　切侧面，一立一跪。3.40–4.35 一圈圈勒紧，桃滑出半截
  // 话0　二郎神低头问；悟空抬头看他，又把眼睛躲到桃上
  // 话1　悟空答，耳朵软下来；说完偷偷瞄一眼
  // 话1止-.42　二郎神弯腰，掌心托着桃底推回他怀里；手指停住 .4 秒，才收　｜看：那只手
  '5-7': (t, u, c) => {
    const CUT = 3.3, s = c.set('yunyuan'), w = wk(c).u('uChest', 0);
    if (t < CUT) {
      // 镜头和他们一起往下掉，斜着往上看：桃在右下近处，人在左上，他看见的每一样东西我们都看得见
      const y = 120 - travel(t, FALL);
      const A = lerp(20, 27, at(t, 0.3, 1.2)) * DEG, C = V(0, y, 0), F = V(0, Math.sin(A), -Math.cos(A)), U = V(0, Math.cos(A), Math.sin(A)), W = (r, h, f) => V(C.x + r, C.y + U.y * h + F.y * f, C.z + U.z * h + F.z * f);
      const REL = 1.62, dive = at(t, REL + 0.16, 2.36, 'in'), hug = at(t, 2.36, 2.62, 'out');
      // 桃：从怀里甩出来，翻着跟头落到右下；最后被他一把搂回胸口
      const free = kf(t, [[0.10, [-0.10, 0.0, 2.9]], [0.72, [0.46, -0.25, 1.42], 'out'], [1.6, [0.55, -0.28, 1.50]], [2.36, [0.22, -0.20, 1.40], 'io']]);
      const head = kf(t, [[0, [-0.10, 0.30, 4.0]], [0.75, [-0.13, 0.14, 1.95], 'out'], [1.62, [-0.10, 0.12, 1.72], 'io'], [1.86, [-0.17, 0.20, 1.92], 'io'], [2.40, [0.02, 0.08, 1.48], 'in'], [2.7, [0.0, 0.12, 1.36], 'out'], [3.3, [0.0, 0.11, 1.28]]]);
      w.face(0).pose('float').pose({ lean: [0, 0, 0], spine: [-22, 0, 0], head: [-24, 0, 0], legL: { p: [0.10, 0.42, -0.34], pole: [0.3, 0.2, 1], foot: [50, 0], air: 1 }, legR: { p: [0.16, 0.16, -0.10], pole: [0.3, 0.2, 1], foot: [50, 0], air: 1 }, tail: { lift: 10, curl: 60, side: 20 } }).pose('tuck', win(t, -0.5, 0.55, 0.3));
      const roll = 1 - at(t, -0.3, 0.66, 'out'), lean = kf(t, [[0.5, 74], [1.62, 80], [1.88, 64, 'io'], [2.36, 108, 'in'], [2.7, 30, 'out']]);
      w.flip([lean - 520 * roll, 0, 26 * roll + lerp(-9, 4, at(t, 1.6, 2.3)) + 2 * wob(t * 2, 3)]);
      if (hug > 0) w.pose('tuck', 0.8 * hug).pose({ spine: [26, 0, 0], head: [-10, 0, 0] }, hug);
      const HD = W(...head); w.head({ pitch: -30 }); eyeTo(w, HD);
      const pf = W(...free), G = HD.clone().add(V(-0.36 + 0.012 * wob(t * 1.7, 5), -0.06, 0.05)), k0 = at(t, 0.35, 0.72);
      // 右手握棍，横在脸旁；松开：先是手指张开，棍子还停在掌心半拍，然后才轻轻往上飘走
      const open = at(t, REL, REL + 0.14, 'out'), dirS = V(0.42, 0.86, -0.28).normalize(), near = at(t, REL + 0.22, 2.3, 'io'), P = pf.clone(); if (hug > 0) P.lerp(W(0.01, -0.165, 1.17), hug);
      if (t < REL + 0.05) w.hold('staff', 'R', { len: 1.9, aimW: dirS, grip: 0.42 });
      else { const q = t - REL - 0.05, d = dirS.clone().applyAxisAngle(F, 0.5 * q * q * 2.2), o = G.clone().addScaledVector(U, 0.30 * q + 3.2 * q * q).addScaledVector(V(1, 0, 0), -0.25 * q); w.hold('staff', 'R', { len: 1.9, mode: 'free', open: true, pos: o.addScaledVector(d, -1.9 * 0.42), dir: d }); }
      // 扑：两手先出去，左右夹过来，搂到胸口。一只手只钉一个目标，前后两段用插值接，中间不松
      // 搂住以后两手错开：左手在下托着底，右手在上从旁边拢着，只有指尖一节交叠；桃从指缝和两手之间透出光来
      const HUG = { 1: [0.080, -0.095, 0.035], [-1]: [-0.120, -0.015, 0.045] }, go = (m) => P.clone().add(V(m * lerp(0.20, 0.13, at(t, 2.2, 2.42)), -0.03, 0.02)).lerp(P.clone().addScaledVector(V(1, 0, 0), HUG[m][0]).addScaledVector(U, HUG[m][1]).addScaledVector(F, -HUG[m][2]), hug);
      w.arm('L', { p: [0.46, 0.26, 0.36], pole: [0.8, -0.4, -0.4], hand: 'palm' }, at(t, 0.35, 0.7)).arm('L', { p: [-0.28, -0.42, 0.34], pole: [1, -0.5, 0], fingers: [-1, 0.1, 0.1], palm: [0, 0, -1], hand: 'flat' }, win(t, 0.62, 1.02, 0.13)); // 摸一把怀里：空的
      const want = at(t, 1.18, 1.46), sh = P.clone().sub(HD).setLength(0.17).negate().add(P).add(V(0.02, 0.05, 0)); // 左手够着它，指尖就差那么一截
      if (want > 0) w.arm('L', { p: sh.lerp(go(1), near), space: 'world', pole: [1, -0.6, 0], fingers: [lerp(0.15, -0.92, hug), lerp(0.5, 0.12, hug), lerp(0.8, 0.30, hug)], palm: [lerp(lerp(-0.4, -1, near), -0.25, hug), lerp(lerp(-0.6, 0, near), 0.9, hug), lerp(0.5, -0.35, hug)], hand: 'palm' }, want).hand('L', [10, 10, 10, 14, 18, 16, 22, 5], hug);
      w.arm('R', { p: G.clone().lerp(go(-1), near).addScaledVector(U, -0.20 * Math.sin(Math.PI * near)).addScaledVector(V(1, 0, 0), -0.10 * Math.sin(Math.PI * near)), space: 'world', grip: near <= 0, pole: [1, -0.6, 0] }, k0).hand('R', 'grip', k0).hand('R', 'palm', open);
      if (near > 0) w.arm('R', { keepPole: true, fingers: [lerp(-0.35, -0.62, hug), lerp(0.5, 0.62, hug), lerp(0.8, 0.42, hug)], palm: [lerp(-1, -0.72, hug), lerp(0, -0.15, hug), lerp(0.15, -0.68, hug)] }, near).hand('R', [6, 12, 14, 20, 24, 22, 28, 6], hug);
      // 眼睛：桃（空了！）→ 棍子 → 桃。只看一眼
      const hand = G.clone().addScaledVector(dirS, 0.10).add(V(0, 0, 0.10)); w.gaze(P, at(t, 0.6, 0.78), { head: 0.6 }).gaze(hand, at(t, 0.92, 1.08), { head: 0.45, chest: 0 }).gaze(P, at(t, 1.24, 1.38), { head: lerp(0.6, 0.12, hug), chest: 0 }).gaze(W(-0.1, 0.9, 0.9), at(t, 3.0, 3.18), { head: 0.35, chest: 0 });
      w.alive({ blink: 0 }).mood('愣', at(t, 0.6, 0.75)).mood('心疼', 0.5 * at(t, 1.25, 1.5)).mood('用力', at(t, 1.8, 2.0) * (1 - hug)).mood('安心', at(t, 2.75, 3.0)).expr({ wide: 0.35 * win(t, 1.2, 1.85, 0.12), blink: Math.max(blink(t, 1.16), at(t, 2.42, 2.52) * (1 - at(t, 2.8, 2.95))) });
      s.set({ peach: { p: P, k: 1.25, s: 0.085, halo: 1.3 }, wisp: { k: 1, y0: y - 30, y1: y + 60, st: 1.2 } });
      c.cam(C, C.clone().add(F), 32, 0.10 * Math.sin(t * 1.1 + 0.6) * (1 - hug)); c.shake(0.10 * hit(t, 0, 3) + 0.05 * hit(t, 2.42, 7)); c.clip(0.05, 3000); c.shadow(W(...head), 1.5);
      c.key({ dir: [-0.55, 0.9, -0.55], col: 0xbcd6ff, int: 3.4 }).fill({ dir: [0.6, 0.3, 0.8], col: 0x39527c, int: 0.25 }).hemi({ int: 0.22 }).fog({ dens: 0.002 });
      c.light(0, P.clone().addScaledVector(F, -0.05), 0xfff0cc, clamp(1.5 * HD.distanceToSquared(P), 0.05, 0.75), 6).light(1, W(-0.2, 0.3, 3.2), 0xffd98a, 9 * hit(t, 0, 4), 8);
      c.focus(W(...head), 0.18); c.post({ mblur: 0 }); // 运动模糊只认镜头：镜头跟着人一起掉，会把人也拉糊。速度感交给风线
      c.fx('a5b_fengxian', { p: C, r: [1.8, 6], h: 16, v: -travelV(t), k: 0.55, col: 0xa8c4f0 });
      const net = at(t, 2.86, 3.6, 'lin'); if (net > 0) { c.fx('a5b_suo', { pos: W(0, -0.10, 1.45), yaw: 60, r: [0.40, 0.30], h: 0.46, k: net, int: 1.1 }); c.light(2, W(-0.1, 0.75, 1.15), 0xa8ccff, 1.3 * at(t, 2.95, 3.25), 3); } // 静了半秒，头顶亮起来：光索下来了
      c.vol('sea', { ...s.cams.sea, y: y - 40, h: 90, size: 30, cover: 0.62, holes: [[0, y - 60, 0, 13, 0, y + 80, 0]] });
      c.flash(0.7 * hit(t, 0, 22), [1, 0.86, 0.5]);
      c.fx('emitter', { key: 'xing', burst: true, at: 0, over: 0.08, n: 260, pos: W(-0.05, 0.1, 3.0), shape: 'ball', area: 0.35, dir: [0, 1, 0], cone: 180, speed: [1.5, 9], drag: 1.5, grav: 0, life: [0.5, 1.5], sprite: 'star', size: [0.012, 0.05], stretch: 0.02, colors: [0xffffff, 0xffe2a0, 0xb8862c], int: 7 });
      return;
    }
    // —— 后半：侧面，一立一跪，两个剪影，一点光
    const q0 = c.line(0), q1 = c.line(1), A = s.anchors, e = c.actor('erlang'), T = t - CUT, TIE = [CUT + 0.10, CUT + 1.05], bk = at(t, TIE[0], TIE[1], 'lin'); let jerk = 0; for (let i = 0; i < 7; i++) jerk += 0.8 ** i * hit(t, lerp(TIE[0], TIE[1], (i + 1) / 8.6), 13);
    const PUSH = Math.max(q1.end - 0.42, c.dur - 1.6), slip = kf(t, [[TIE[1] - 0.25, 0], [TIE[1] + 0.12, 0.62, 'out'], [q0.at - 0.05, 0.70], [q0.end + 0.2, 1, 'io']]), rc = at(t, PUSH, PUSH + 0.42, 'io'), pin = at(t, PUSH + 0.36, PUSH + 0.64, 'io'), back = at(t, PUSH + 1.08, PUSH + 1.6, 'io');
    // 二郎神：刀拄在身后那只手里，站得像一座碑；只有头低下来看那颗桃
    e.at(A.erlang).face(90).pose('neutral').floor(0).alive(0.45).mood('冷').mood('审视', at(t, q0.at - 0.3, q0.at)).mood('软', at(t, q1.at + 0.7, q1.end + 0.1));
    e.pose({ hips: [0, -0.26, 0.04], legL: { p: [0.04, 0, -0.16] }, legR: { p: [0.04, 0, 0.26] } }, rc * (1 - 0.35 * back)).lean([25 * rc, 0, 0]).spine([4 + 21 * rc, 0, 0]);
    // 悟空：扑在地上护着桃，光索一圈圈把他勒直；跪着，仍然把桃拢在胸前
    w.at(A.wukong).face(-90).floor(0).pose('kneelBoth').lean([kf(t, [[CUT, 40], [TIE[1], 9, 'io'], [q0.end, 6], [PUSH + 1, 5]]) - 7 * jerk, 0, 2 * jerk]).spine([kf(t, [[CUT, 34], [TIE[1], 6, 'io']]) - 5 * jerk, 0, 0]).alive({ breathe: 1.5, drift: 0.8, rate: lerp(2, 1.1, at(t, CUT, 6)) }).tail({ lift: -20, curl: 60, side: 10 });
    w.mood('用力', (1 - at(t, TIE[1], TIE[1] + 0.4)) * 0.8).mood('心疼', 0.55 * at(t, TIE[1], TIE[1] + 0.4)).ears(14 * at(t, q1.at - 0.5, q1.at));
    for (const n of ['lingL', 'lingR']) w.strand(n)?.stiff(1.7);
    const ch = w.point('chestF').clone(), pc = ch.clone().add(V(-0.085, -0.045, 0.035)), out = pc.clone().add(V(-0.125, -0.075, 0.025)), P = pc.clone().lerp(out, slip * (1 - pin));
    w.arm('L', { p: pc.clone().add(V(0.00, -0.085, -0.06)), space: 'world', pole: [0.7, -1, -0.2], fingers: [-0.5, 0.2, 1], palm: [-0.4, 1, 0], hand: 'relax' }).arm('R', { p: pc.clone().add(V(0.02, -0.095, 0.075)), space: 'world', pole: [0.7, -1, -0.2], fingers: [-0.4, 0.1, 1], palm: [-0.4, 1, 0], hand: 'relax' });
    // 视线：问的时候抬头看他，答的时候眼睛躲到桃上去，说完偷偷瞄一眼
    const ey = e.point('eye').clone(); w.gaze(P, 1, { head: 0.55 }).gaze(ey, at(t, q0.at + 0.25, q0.at + 0.6), { head: 0.6 }).gaze(P.clone().add(V(-0.1, -0.25, 0.35)), at(t, q1.at - 0.45, q1.at - 0.15), { head: 0.6 }).gaze(ey, at(t, q1.end + 0.02, q1.end + 0.28), { head: 0.4 }).gaze(P, at(t, PUSH + 0.3, PUSH + 0.5), { head: 0.5 });
    w.expr({ blink: Math.max(blink(t, q1.at - 0.38), blink(t, q1.at + 0.85), blink(t, PUSH + 0.75, 0.22)) }); c.say(w, '悟空');
    e.gaze(P, 1, { head: 0.6, chest: 0.05 }).gaze(w.point('eye').clone(), at(t, q1.at - 0.1, q1.at + 0.25), { head: 0.6, chest: 0.05 }).gaze(P, at(t, q1.end + 0.05, q1.end + 0.3), { head: 0.6, chest: 0.05 }).expr({ blink: Math.max(blink(t, q0.at - 0.4), blink(t, q1.end + 0.02, 0.26)) }); c.say(e, '二郎神');
    e.hold('dao', 'L', { plant: 1, aim: [0.10, 1, -0.05] }).arm('L', { p: [0.42, -0.42, 0.12], pole: [1, -0.4, -0.4], hand: 'grip' });
    // 推回去：掌心托着桃底，送进他怀里；手指停在上面，没有马上收回来
    if (rc > 0) e.arm('R', { p: P.clone().add(V(-0.155 - 0.16 * back, -0.045 - 0.05 * back, 0.02)), space: 'world', pole: [0.3, -1, 0.1], fingers: [0.1, 0.25, 1], palm: [-0.35, 1, 0.35], hand: 'palm' }, rc);
    s.set({ peach: { p: P, k: 1.0 + 0.15 * pin, s: 0.08, halo: 0.9 } });
    const up = w.dir('chest', [0, 1, 0]); c.fx('a5b_suo', { pos: w.point('chest').clone().addScaledVector(up, 0.0), up, h: 0.30, r: [0.222, 0.165], yaw: -90, k: bk, jerk: 0.8 * jerk, int: 1.15, sky: V(1.5, 7, -1.5) });
    const k1 = 0.22 * at(t, TIE[1], PUSH - 0.4, 'lin') + 0.78 * at(t, PUSH - 0.4, PUSH + 0.55, 'io'), C = s.cams['5-7']; cv(c, mixCam({ p: [0.05, 0.98, 6.7], l: [0.05, 1.06, 0], fov: 19.5 }, { p: [0.12, 0.94, 5.0], l: [0.15, 0.98, 0], fov: 18.5 }, k1)); c.hand(0.002, 0.3).shake(0.03 * jerk); c.clip(0.5, 3000); c.shadow([0.1, 0.9, 0], 2.2);
    c.light(0, P.clone().add(V(-0.05, 0.05, 0.14)), 0xfff0cc, 0.30, 3).light(1, [0.9, 1.9, -1.4], 0xbcd6ff, 3.2, 5).light(2, [-1.4, 2.4, -1.2], 0xbcd6ff, 3.0, 5); c.focus(lerp(6.7, 4.95, k1), 0.22);
    c.vol('sea', s.cams.sea); c.vol('puff', s.cams.shelf);
    c.fx('motes', { pos: [0, 1, 0.3], area: [2.4, 1.2, 1.0], n: 60, colors: [0xdfeaff, 0x8fb0e0, 0x24344e], int: 0.35, size: [0.002, 0.006] });
    cutHere(c, t, CUT, w, e);
  },
  // 0.00–0.15　门关着，他蜷着睡，桃搂在下巴底下，火苗跟着呼噜起伏　｜看：他
  // 0.15–1.15　门开，老君探头　0.50 冷风进来，火苗往里倒　　　　　　｜看：圆框里那张脸
  // 0.95–1.25　悟空皱眉，不睁眼　话0“关上。漏风。”　止后尾巴往上掖一掖
  // 话0止+.72　“咔”：八道卦铁往里一箍，裂纹亮一下又暗，镜头推半步　　｜看：裂纹
  // +.25–1.2　老君脖子越伸越长，眼睛跟着亮　话1“越压越亮……”　　　　｜看：老君的眼睛
  // 话1止　悟空在梦里咂摸出一点笑
  '5-8': (t, u, c) => {
    const q0 = c.line(0), q1 = c.line(1), RING = q0.end + 0.72, op = at(t, 0.15, 1.15, 'io'), x = t - RING, k = x > 0 ? 1 : 0, jolt = k * Math.exp(-x * 4.5), wake = at(t, 0.95, 1.25), calm = at(t, q0.end + 0.25, q0.end + 0.7);
    // 呼噜的拍子：吸一口火苗矮下去，呼一口火苗鼓起来。冷风一进来断了一下，箍紧之后又接上
    const br = 0.5 + 0.5 * Math.sin(t * 2.3 - 1.2), gust = at(t, 0.5, 0.9) * (1 - at(t, 2.2, 3.0));
    const s = c.set('bagualu', { mode: 'in', door: op, ring: k ? 1 + 0.25 * jolt * Math.cos(x * 38) : 0, hot: jolt, heat: 0.86 - 0.22 * gust + 0.8 * jolt + 0.14 * k, breath: br, back: 0.9, quilt: 0.62 - 0.3 * jolt }), fl = s.flick ?? 1;
    c.cam([0, 1.35, 3.35 - 0.30 * at(t, RING, RING + 0.32, 'out5')], [0, 1.20, -2.6], 21.5); c.shake(0.035 * jolt); c.clip(0.1, 60);
    // 老君：先探头，再凑近，箍完一圈更近，像看一锅快熟的饭
    const near = at(t, RING + 0.25, RING + 1.2, 'io');
    const lao = c.actor('laojun').scale(1.22).at(0, -0.24, -3.16 + 0.10 * near).face(0).peer(0.45 + 0.35 * at(t, 1.0, 1.7) + 0.25 * near).mood('好奇').mood('贪看', at(t, RING + 0.15, RING + 0.6)).gaze([0, 0.95, 0.2]).tilt([0, 0, -2 + 5 * near]); lao.alive({ blink: 0 }).expr({ blink: Math.max(blink(t, 1.5), blink(t, RING - 0.5), blink(t, q1.end + 0.35)), wide: 0.7 * at(t, RING + 0.05, RING + 0.2), brow: 0.6 * at(t, RING + 0.05, RING + 0.25), open: 0.18 * at(t, RING + 0.2, RING + 0.5) * (1 - at(t, q1.at - 0.3, q1.at)) }); c.say(lao, '太上老君');
    // 悟空：蜷着，桃在怀里，尾巴当被角
    const w = wk(c).u('uChest', 0).at(-0.36, 0.64, -0.12).face(4).pose('curlUp').pose({ lean: [-14, 0, 86], spine: [44 + 8 * br, 0, -10], head: [-6, 0, -8] }).mood('睡').alive({ breathe: 1.6, drift: 0.3, rate: 0.7, blink: 0 });
    // 桃搂在下巴底下，两只手抱着；尾巴从背后绕到身前，尾梢当被角。冷风来了，尾巴往上掖一掖
    const no = w.point('nose').clone(), ch = w.point('chestF').clone(), P = ch.clone().lerp(no, 0.42).add(V(-0.03, -0.075, 0.115)), tk = at(t, q0.end + 0.05, q0.end + 0.55, 'io');
    w.arm('R', { p: P.clone().add(V(-0.015, 0.075, 0.045)), space: 'world', pole: [0.1, -0.6, 1], fingers: [0.75, -0.55, 0.25], palm: [-0.1, -0.8, -0.6], hand: 'relax' }).arm('L', { p: P.clone().add(V(-0.05, -0.02, 0.06)), space: 'world', pole: [0, -1, 0.6], fingers: [0.8, 0.45, 0.1], palm: [0.1, 0.7, -0.7], hand: 'relax' });
    w.tailTo?.([[-0.47, 0.98, -0.24], [-0.42, 1.13, -0.06], [-0.34, 1.11, 0.14], [-0.20, 1.00 + 0.02 * br, 0.30], [no.x - 0.10, no.y + lerp(-0.03, 0.03, tk) + 0.015 * br, no.z + 0.10], [no.x + 0.03, no.y + lerp(-0.07, -0.01, tk) + 0.015 * br, no.z + 0.09], [no.x + 0.12, no.y - 0.10, no.z + 0.10]].map((q) => V(...q)), 1);
    c.fx('tao', { p: P, s: 0.072, tint: 'bai', k: 1.3, halo: 1.1 });
    w.expr({ blink: 1, browIn: 0.8 * wake * (1 - calm), brow: -0.6 * wake * (1 - calm), smile: 0.5 * at(t, q1.end, q1.end + 0.5) }); c.say(w, '悟空');
    w.u('uCrack', 1.0 * at(t, RING, RING + 0.12) * (1 - at(t, RING + 0.45, RING + 1.6)));
    for (const n of ['lingL', 'lingR']) w.strand(n)?.stiff(0.8);
    c.light(0, [1.05, 1.42, -0.55], 0xe6fbff, 5.5 * fl).light(1, [-1.05, 1.42, -0.55], 0xfff3d6, 5.0 * fl).light(2, [0, 0.72, -2.25], 0xf4fcff, (5 + 2 * near) * fl).light(3, [0.35, 1.75, 1.5], 0xcfeaf2, 1.4);
    c.shadow([0, 1.0, 0], 1.6).focus([0, 1.0, 0.1], 0.10);
    c.fx('emitter', { key: 'spk', n: 90, pos: [0, 0.7, -0.6], shape: 'disc', area: 1.7, dir: [0, 1, 0], speed: [0.3, 1.1], cone: 24, life: [1.2, 3], sprite: 'spark', size: [0.003, 0.008], colors: [0xffffff, 0xdff6ff, 0x8fd0e4], int: 7, grav: -0.4, curl: 0.2 });
  },
  // X = 炸的那一刻（2.60），节奏与 0-4 同一份（common.sneeze）
  // X-2.3、X-1.55　炉缝里的烟往回缩一下、两下；老君凑近一截、又一截　｜看：老君与炉缝之间
  // X-.86　长长一吸　X-.14 憋住　X 炸：八道铁环飞向八方，镜头被掀回去　｜看：满天的环
  // X+.62　硬切：一张脸，一脸胡子。静　　　　　　　　　　　　　　　　｜看：胡子缝里的两只眼
  // 话0起-.62　双人，烟里：先亮一只眼，隔 .44 秒再亮一只　　　　　　　｜看：那双眼
  // 话0　老君说到一半，胡子才慢慢滑下来
  // 话1起-.42　特写，看得见瞳仁　话1“烟熏的。”说完眨两下　　　　　　｜看：瞳心那点橘红
  '5-9': (t, u, c) => {
    const q0 = c.line(0), q1 = c.line(1), X = Math.min(2.6, q0.at - 1.7), x = t - X, z = sneeze(t, X), b = x > 0 ? 1 - Math.exp(-x * 0.9) : 0;
    const C1 = X + 0.62, C2 = q0.at - 0.62, C3 = q1.at - 0.42, E1 = C2 + 0.12, E2 = C2 + 0.56, two = t >= C2, close = t >= C3;
    const in1 = Math.max(z.sniff * 0.7, z.inhale), s = c.set('bagualu', { mode: 'out', door: 0.10 + 0.06 * in1, inhale: x < 0 ? in1 : 0, burst: b, heat: x < 0 ? 1 + 0.35 * z.inhale - 0.5 * z.hold : 1, vol: !two }), D = s.DAIS;
    // 老君：每吸一下他就凑近一截；炸开时整个人往后栽，胡子翻上来贴了一脸
    const step = 0.35 * at(t, X - 2.05, X - 1.7, 'io') + 0.35 * at(t, X - 1.3, X - 0.95, 'io') + 0.30 * at(t, X - 0.75, X - 0.2, 'io'), blow = at(x, 0.02, 0.28, 'out'), peel = at(t, q0.at - 0.35, q0.at + 0.9, 'io');
    const lz = two ? 4.15 : lerp(4.62 - 0.55 * step, 5.05, blow), lx = two ? 0.52 : 0;
    const lao = c.actor('laojun').at(lx, D, lz).floor(D).face(two ? 200 : 180).servePlate(1).alive({ blink: 0 }); if (x < 0) lao.peer(0.15 + 0.95 * step); else lao.peer(two ? 0.35 * at(t, q0.at - 0.2, q0.at + 0.6) : 0);
    lao.mood('好奇').mood('贪看', x < 0 ? 0.8 * step : 0).mood('愣', at(x, 0, 0.05)).beard(at(x, 0.03, 0.22, 'out') * (1 - peel)).tilt([x > 0 ? -16 * blow + 13 * at(x, 0.34, 0.75, 'io') : 0, 0, 0]);
    const wp = V(0, D + 0.18, 2.35), ey = wp.clone().add(V(0, 1.26, 0.1)); lao.gaze(x < 0 ? s.anchors.doorOut : two ? ey : [0, D + 1.6, 1]).expr({ blink: x < 0 ? blink(t, 0.7) : Math.max(1 - at(x, 0.72, 0.8), blink(t, X + 1.0, 0.14)) }); c.say(lao, '太上老君');
    if (!two && t < C1) { // 侧面：他往前凑，炉子往里吸；气浪把镜头也掀回去
      const back = at(x, 0, 0.34, 'out3'), A = { p: [6.0, 2.9, 7.6], l: [0.1, 3.0, 2.1], fov: 31 }, B = { p: [4.3, 2.75, 5.5], l: [0.1, 2.85, 3.25], fov: 24 }, W = { p: [8.0, 3.2, 13.2], l: [0.1, 4.3, 0.8], fov: 46 };
      cv(c, mixCam(mixCam(A, B, at(t, 0, X - 0.1, 'io')), W, back)); c.clip(0.1, 4000); c.shake(x > 0 ? 0.25 * Math.exp(-x * 4) : 0.012 * z.inhale); if (x > 0) c.flash(0.55 * Math.exp(-x * 9), [0.95, 1, 1]);
    } else if (!two) { // 全安静了。一张脸，一脸胡子
      const q = at(t, C1, C2); cv(c, { p: [0.30, D + 1.60, lerp(3.22, 3.34, q)], l: [0.0, D + 1.57, lz], fov: 17.5 }); c.clip(0.1, 4000); c.focus([0, D + 1.6, lz], 0.2);
    } else {
      const w = wk(c).at(wp).floor(D + 0.18).face(close ? 6 : -4).pose('stand').pose({ lean: [6, 0, 0], spine: [8, 0, 0] }).mood('困', 0.35 * (1 - at(t, C3, q1.at))).alive({ blink: 0 }).u('uSoot', 0.6), op = at(t, E1, E1 + 0.12, 'out');
      idle(w, t, 0.6); const L0 = lao.point('eye').clone();
      // 先一只，再一只；看清了是谁，说完眨了眨
      w.expr({ blink: Math.max(1 - op, blink(t, q0.at + 0.7), blink(t, q1.end + 0.12, 0.2), blink(t, q1.end + 0.42, 0.2)), smile: 0.3 * at(t, q1.at, q1.end) }).wink?.('L', 1 - at(t, E2, E2 + 0.12, 'out'));
      w.gaze(close ? L0.clone().add(V(-0.9, -0.05, 0.3)) : L0.clone().add(V(-0.75, 0.02, 0.6)), 1, { head: 0.6 }).u('uEye', lerp(0.42, 0.13, at(t, C3 - 0.5, C3 + 0.05))).u('uCore', 0.55).u('uChest', lerp(0.12, 1, at(t, C3 - 0.6, C3 + 0.2))); c.say(w, '悟空');
      if (!close) { cv(c, mixCam({ p: [-1.50, D + 1.46, 5.45], l: [0.33, D + 1.46, 3.0], fov: 21 }, { p: [-1.42, D + 1.46, 5.30], l: [0.31, D + 1.46, 3.0], fov: 20 }, at(t, C2, C3))); c.focus(ey, 0.3); }
      else { cv(c, mixCam({ p: [0.10, D + 1.46, 3.75], l: [0.01, D + 1.40, 2.4], fov: 21 }, { p: [0.09, D + 1.45, 3.66], l: [0.01, D + 1.40, 2.4], fov: 21 }, at(t, C3, c.dur))); c.focus(ey, 0.12); lao.hide?.(); }
      c.clip(0.05, 2000); c.hand(0.004, 0.4);
      const rv = at(t, C3 - 0.3, C3 + 0.2); c.light(2, [-0.9, D + 2.2, 1.6], 0xe8f6ff, 0.9 + 5 * rv).light(3, close ? [0.8, D + 1.5, 4.2] : [-0.25, D + 1.75, 4.15], 0xfff0d8, lerp(0.42, 1.6, rv), close ? 0 : 1.6); c.look({ key: { int: lerp(0.10, 1.3, rv) }, fill: { int: 0.08 + 0.3 * rv }, hemi: { int: lerp(0.07, 0.3, rv) }, env: { k: lerp(0.09, 0.5, rv) } });
      c.fx('smoke', { key: 'veil', pos: [0, D + 0.5, close ? 0.2 : 1.6], area: close ? 1.2 : 1.6, n: 26, size: [0.5, 1.4], speed: [0.12, 0.4], col: 0x6f7c84, k: 0.6 });
      if (!close) c.fx('smoke', { key: 'mian', pos: [-0.10, D + 0.55, 2.85], area: 0.5, n: 22, size: [0.35, 0.9], speed: [0.10, 0.35], col: 0x4c5860, k: 0.55 * (1 - 0.6 * at(t, E2, C3)) });
    }
    if (x > 0) {
      const zb = two ? -2.6 : 0; // 近景里这团烟得整个退到他身后：烟的边缘切过胸甲、围巾，就是一道硬弧
      const G9 = t >= C1 ? 1 : 1 + 0.75 * at(x, 0, 0.3, 'out'); // 炸开的头半秒把烟撑大，镜头拉远了也压得住
      c.vol('puff', { e0: [0, D + 1.2 + 0.5 * b, -0.9 + zb, (1.5 + 2.2 * b) * G9], e1: [1.6 + 1.6 * b, D + 1.3 + 0.8 * b, -0.6 + zb, (1.2 + 1.9 * b) * G9], e2: [-1.6 - 1.6 * b, D + 1.2 + b, -0.7 + zb, (1.2 + 2.0 * b) * G9], e3: [0.2, D + 3.0 + 1.6 * b, -1.0 + zb, (1.3 + 2.2 * b) * G9], flat: 0.98, softness: two ? 2.6 : 1.9, curl: 0.25, dens: 1.3, flow: [0.1, 0.45, 0.05], lit: two ? 0x8fa0aa : 0xffffff, ambT: two ? 0x5a6a74 : 0xf0f6fa, ambB: two ? 0x2a343c : 0xb4c4ce, amb: two ? 0.5 : 1.7 });
      if (!two) { c.fx('shock', { pos: [0, s.FC.y, 0], at: X, r: 9, dur: 0.8, ground: 0, dust: 0.6, sparks: 0, dustCol: 0xf4f6f4 }); c.fx('debris', { kind: 'jade', pos: [0, s.FC.y, 0], at: X, n: 90, speed: [6, 24], size: 0.12, floor: 0, glow: 0.8, glowCol: 0xeafcff }); }
      c.fx('emitter', { key: 'sparks', burst: true, at: X, over: 0.1, n: 420, pos: [0, s.FC.y, 0], shape: 'ball', area: 1.6, dir: [0, 0.4, 1], cone: 180, speed: [5, 26], drag: 1.6, grav: 3, life: [0.5, 1.8], sprite: 'spark', size: [0.01, 0.03], stretch: 0.05, colors: [0xffffff, 0xeafcff, 0x9fd8ea], int: 9 });
    }
    // 炉缝里那缕烟：吸的时候往里缩，松了又飘出来
    if (x < 0.06) c.fx('smoke', { key: 'wisp', pos: [s.anchors.doorOut.x + 0.1, s.anchors.doorOut.y + 0.35, s.anchors.doorOut.z + 0.25], t: t + 1.6, n: 26, size: [0.10, 0.45], speed: [0.25, 0.7], col: 0xd8dee0, k: 1 - 0.8 * in1 });
    c.shadow([0, 2, 2.6], 6); cutHere(c, t, C1, lao); cutHere(c, t, C2, lao);
  },
  // 0.00–0.46　一招手，棍子从下面飞上来，钻到脚底长成擎天柱　　　　　｜看：他的手 → 脚下
  // 0.46　切身后仰拍，踩着柱壁跑；0.63 顶穿第一层
  // 话0　慢下来：青天，月牙台上的仙官伸手一拦；悟空从他鼻子前面掠过，冲他挥手　｜看：仙官的脸
  // 1.75 破　话1　紫天，远一点：翻个跟头过去　3.31 破　话2　绛天，更远：话没说完人已经没了
  // 4.70 破　5.0–7.6　金天、白天：离柱旋身，从他头顶往下看，天兵从我们身边落下去，被他劈成两半　｜看：迎着镜头的拳头
  // 7.6–8.4　他从镜头边上擦过去　8.4–9.5 回到身后，直直撞向地砖的背面　｜看：正中那一点
  '5-10': (t, u, c) => {
    // 三声“请留步”里世界慢下来，三声之间猛冲。τ 是塔里的时间：楼板、柱子、人的高度全跟它走
    const Q = [0, 1, 2].map((i) => c.line(i)), vY = (T) => (yOf(T + 0.01) - yOf(T - 0.01)) / 0.02, PASS = [0.45, 0.36, 0.20], RISE = [2.1, 2.6, 3.2], ks = [[0, -0.55, 0.9], [0.46, 0.12, 1.5]];
    GUAN.forEach((g, i) => { const v = vY(g.t), up = RISE[i] / v / 0.5, m = Q[i].at + PASS[i] * Q[i].dur, T = g.t + 1.35 / v; ks.push([Q[i].at - 0.04, T - up * (m - Q[i].at + 0.04), up], [Q[i].end - 0.08, T + up * (Q[i].end - 0.08 - m), up]); });
    ks.push([Q[2].end + 0.9, 5.75, 0.85], [c.dur, c.dur, 1.12]);
    const tau = (x) => herm(x, ks), T = tau(t), inv = (v) => { let a = 0, b = c.dur; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; tau(m) < v ? (a = m) : (b = m); } return a; };
    const y = yOf(T), a = phiOf(T), ca = camPhi(T), JUMP = 0.46, OFF = Q[2].end + 0.12, fly = at(t, OFF, OFF + 0.5, 'io'), pour = at(t, OFF - 0.2, OFF + 0.7);
    c.set('cengtian', { t: T, rod: t >= JUMP, bing: pour * (1 - at(t, 8.3, 8.8)), bingFrom: 24 });
    const w = wk(c); let P;
    if (t < JUMP) {
      // 一招手，棍子从下面飞上来，钻到脚底，猛地长成柱子，把他顶起来
      const g = at(t, 0.20, 0.44, 'in'), top = lerp(-9, 0, at(t, 0.04, 0.24, 'out')); P = V(0, y + 0.10 * hit(t, 0.24, 9), 0);
      w.at(P).face(18).floor(null).pose('float', 1 - at(t, 0.18, 0.28)).pose('surf', at(t, 0.18, 0.28)).mood('得意').arm('R', { p: [0.30, 0.62 - 0.35 * at(t, 0.03, 0.13), 0.55], pole: [1, -0.5, 0], fingers: [-0.1, lerp(1, -0.3, at(t, 0.03, 0.13)), 0.6], palm: [0, 0.3, 1], hand: 'point' }).gaze([0.3, y + 1.2, 6]);
      c.fx('ruyi', { from: [0, y - 34, 0], to: [0, y + top - 0.02, 0], thick: lerp(1, 18.7, g), flow: g, gold: 0.8 * g, hot: 0.15 * hit(t, 0.24, 5), spin: t * 2 });
      { const o = at(t, 0.16, 0.40, 'io'); cv(c, { p: [0.55, y + lerp(0.95, 0.30, o), lerp(2.1, 3.3, o)], l: [0, y + lerp(1.02, 0.80, o), 0], fov: 38, roll: -0.05 }); } c.clip(0.1, 900); c.shake(0.06 * hit(t, 0.24, 6)); c.flash(0.04 * hit(t, 0.24, 20), [1, 0.95, 0.82]);
      c.light(0, [1.2, y + 1.6, 2.6], 0xffe8c0, 9, 9).light(1, [-1.6, y + 0.2, -1.4], 0xffd890, 8, 9); c.shadow([0, y + 0.8, 0], 3); c.post({ mblur: 0 }); return;
    }
    // —— 踩着柱壁跑：身体的“上”朝外，脸朝天；第三声之后纵身离柱，旋成一枚钻头
    const SPIN = [[OFF, 0], [OFF + 0.5, 1.5], [7.4, 1.7], [8.4, 0.8], [c.dur, 0.4]], RF = lerp(3.3, 2.5, at(t, 7.6, 8.4)), f = footAt(T), stepV = [[JUMP, 9], [Q[0].at - 0.05, 7], [Q[0].at + 0.1, 2.6], [Q[0].end - 0.1, 2.6], [Q[0].end + 0.05, 10], [Q[1].at - 0.05, 10], [Q[1].at + 0.1, 2.8], [Q[1].end - 0.1, 2.8], [Q[1].end + 0.05, 10], [Q[2].at - 0.05, 10], [Q[2].at + 0.1, 3], [Q[2].end, 6], [c.dur, 9]], run = travel(t, stepV);
    // 经过仙官时他蹬离柱子，从人家鼻子前面翻过去：一位给个笑脸，一位翻个跟头，一位只来得及看见脚底
    const ci = [0, 1, 2].find((i) => t > Q[i].at - 0.10 && t < Q[i].end + 0.02), by = ci === undefined ? null : { g: GUAN[ci], m: Q[ci].at + PASS[ci] * Q[ci].dur, er: V(Math.sin(GUAN[ci].a), 0, Math.cos(GUAN[ci].a)), sd: ci === 1 ? 1 : -1 };
    if (by) { const q = (t - by.m) / Q[ci].dur, et = V(by.er.z, 0, -by.er.x).multiplyScalar(by.sd), pp = V(...by.g.stand).addScaledVector(by.er, [-1.75, -2.0, -2.5][ci] - 1.2 * q * q).addScaledVector(et, 0.25);
      w.at(pp.x, y - 0.75, pp.z).face(by.g.a / DEG + [18, 0, 40][ci] * by.sd).pose('float').pose({ spine: [6, 0, 0], legL: { p: [0.10, 0.34, -0.18], foot: [40, 0], air: 1 }, legR: { p: [0.12, 0.10, -0.30], foot: [50, 0], air: 1 }, tail: { lift: -40, curl: 40, side: 0 } }).mood('得意');
      if (ci === 0) w.lean([10, 0, 14 * q]).arm('R', { p: [0.42, 0.50, 0.42], pole: [1, -0.5, 0], fingers: [0.1, 1, 0.1], palm: [0, 0.05, 1], hand: 'wave' }).arm('L', { p: [0.5, -0.5, -0.2], hand: 'relax' }); if (ci === 1) w.pose('tuck').flip([-30 - 330 * at(q, -0.42, 0.42, 'io'), 0, 0]); if (ci === 2) w.pose({ armR: { p: [0.05, 0.98, 0.10], hand: 'fist' }, armL: { p: [0.3, -0.8, -0.2], hand: 'fist' } }).lean([-6, 0, 0]);
    } else if (fly < 1) { w.at(...f).face(a / DEG + 180).tilt([-90, 0, 0]).run(run); }
    if (fly > 0 && !by) { const q = travel(t, SPIN), R = lerp(ROD + 0.4, RF, fly);
      w.at(Math.sin(a) * R, y - 0.4, Math.cos(a) * R).face(a / DEG + 180 + 360 * q).tilt([-90 * (1 - fly), 0, 0]).pose('fly', fly).pose({ lean: [4, 0, 0], spine: [-4, 0, 0], head: [-34, 0, 0], armR: { p: [0.02, 0.98, 0.12], pole: [1, 0, 0], hand: 'fist' }, armL: { p: [0.30, -0.86, -0.22], pole: [1, 0, -0.6], hand: 'fist' }, legL: { p: [0.02, 0.02, -0.12], foot: [60, 0], air: 1 }, legR: { p: [0.0, 0.34, 0.12], foot: [60, 0], air: 1 } }, fly).mood('用力', fly); }
    P = V(Math.sin(a) * lerp(ROD + 0.7, RF, fly), y + 0.4 * fly, Math.cos(a) * lerp(ROD + 0.7, RF, fly));
    // 仙官：站在台口，端着茶，该伸手伸手，该欠身欠身。一滴没洒
    let CM = null, kk = 0; const chase = camAt(T);
    GUAN.forEach((g, i) => {
      const L0 = Q[i]; if (t < L0.at - 0.5 || t > L0.end + 0.45) return; const x = c.actor('xianguan', i), er = V(Math.sin(g.a), 0, Math.cos(g.a)), sd = i === 1 ? 1 : -1, et = V(Math.cos(g.a), 0, -Math.sin(g.a)).multiplyScalar(sd), m = L0.at + PASS[i] * L0.dur;
      x.look(['qing', 'yuebai', 'jin'][i]).at(...g.stand).floor(g.stand[1]).face(g.a / DEG + 180 + sd * -16).offerTea(at(t, L0.at - 0.3, L0.at + 0.02, 'io')).mood('客气').alive({ blink: 0 }).expr({ blink: blink(t, m + 0.12) });
      x.head({ pitch: 9 * win(t, L0.at + 0.1, L0.end + 0.05, 0.16) }); c.say(x, '仙官', i);
      const E = V(...g.stand).add(V(0, 1.62, 0)), d = [2.35, 3.0, 4.3][i], th = [58, 54, 50][i] * DEG, q = at(t, L0.at - 0.1, L0.end);
      const cp = E.clone().addScaledVector(er, -d * Math.cos(th) - 0.25).addScaledVector(et, d * Math.sin(th)).add(V(0, -0.10, 0)), cl = E.clone().addScaledVector(er, lerp([-1.05, -1.2, -1.5][i], [-0.35, -0.7, -1.3][i], q)).add(V(0, -0.12, 0));
      const k = at(t, L0.at - 0.20, L0.at - 0.02, 'out') * (1 - at(t, L0.end - 0.02, L0.end + 0.2, 'in')); if (k > kk) { kk = k; CM = { p: cp.toArray(), l: cl.toArray(), fov: [34, 34, 33][i], roll: 0.03 * sd }; }
      c.light(1, E.clone().addScaledVector(er, -1.5).addScaledVector(et, 1.0).add(V(0, 0.5, 0)), 0xfff2dc, 3.2, 7); c.light(2, E.clone().addScaledVector(er, 0.9).addScaledVector(et, -0.8).add(V(0, 0.9, 0)), COLS[i + 1], 6, 6);
      if (i < 2 && by) w.gaze(E, 1, { head: 0.7 });
    });
    // 机位：追 → 停在仙官身边等他经过 → 再追；离柱以后翻到他头顶上往下看：拳头冲着镜头来，人瀑从我们身边落下去，在他面前劈成两半；最后回到他身后，一头撞上去
    const wideK = at(t, OFF, OFF + 0.7, 'io') * (1 - at(t, 7.6, 8.4, 'io')), wk0 = at(t, 5.4, 7.6), wa = a - 0.34 + 0.10 * wk0, wr = lerp(5.3, 4.9, wk0), WD = { p: [Math.sin(wa) * wr, y + lerp(3.6, 2.9, wk0), Math.cos(wa) * wr], l: [Math.sin(a - 0.06) * RF, y + 0.75, Math.cos(a - 0.06) * RF], fov: 42, roll: 0.16 - 0.26 * wk0 };
    let M = wideK > 0 ? mixCam(chase, WD, wideK) : chase; if (CM && kk > 0) M = mixCam(M, CM, kk); cv(c, M); c.clip(0.1, 900);
    BREAK.forEach((bT, i) => { const b0 = inv(bT); if (t > b0 && t < b0 + 1.4) c.fx('debris', { key: i, kind: i < 3 ? 'wood' : 'jade', pos: [0, SLAB[i], 0], dir: [0, 1, 0], at: b0, n: 90, area: 3, cone: 80, speed: [6, 26], size: [0.1, 0.5], grav: 14 }); c.flash(0.07 * hit(t, b0, 18), new THREE.Color(COLS[i + 1]).lerp(new THREE.Color(1, 0.97, 0.9), 0.7).toArray()); c.shake(0.20 * hit(t, b0, 6)); });
    if (pour > 0) c.fx('tianbing', { mode: 'pour', n: Math.round(170 * pour * (1 - at(t, 8.2, 8.7))), pos: [0, y, 0], top: 30, bottom: -14, r: [1.9, 7.0], speed: 24, scale: 1.15, cleave: { y: 0.6, az: a / DEG, lead: 4.5 }, cast: false });
    if (fly > 0) { const pt = (x) => { const TT = tau(x), aa = phiOf(TT), q = travel(x, SPIN) * 6.283; return V(Math.sin(aa) * RF + Math.cos(q) * 0.55, yOf(TT) + 0.6, Math.cos(aa) * RF + Math.sin(q) * 0.55); }; c.fx('trail', { path: pt, width: 0.07 * fly, hold: 0.16, strands: 4, head: 0 }); }
    c.light(0, [Math.sin(ca + 1) * 4, y + 3, Math.cos(ca + 1) * 4], 0xffe8c0, 40, 30); if (fly > 0) c.light(3, [Math.sin(a - 0.4) * 5.0, y + 2.4, Math.cos(a - 0.4) * 5.0], 0xffe2a8, 8 * fly, 7); c.shadow([f[0], y, f[2]], 7);
    c.fx('a5b_fengxian', { p: V(...M.p), r: [1.2, 9], h: 40, v: vY(T) * Math.min(1.6, (tau(t + 0.01) - tau(t - 0.01)) / 0.02) * 0.6, k: 0.5 * (1 - 0.8 * kk), col: 0xffe9c0 });
    c.post({ radial: (0.035 + 0.035 * u) * (1 - kk), radialC: [0.5, 0.6], mblur: 0.9 * kk * (1 - kk) }); // 人和镜头一起往上冲，整片开运动模糊会把人拉糊；只在甩镜头的那几格开，其余靠径向模糊
  },
  // 0.05　殿A。地砖顶飞　0.42 金柱停在玉帝鼻尖前，满殿袖子往后一掀　　｜看：柱头
  // 0.92　切近：珠帘掀起一缕，玉帝眼睛都没眨　　　　　　　　　　　　　｜看：他的眼睛
  // 1.26　悟空落座，跷腿，1.8 起抖脚尖　　　　　　　　　　　　　　　　｜看：脚尖
  // 2.18　回殿A：满殿抬头看天花板；地砖转停　话0 太白　止-.95 慢的那一位才抬头｜看：右前第一位
  // 话1起-.55　切近：玉帝先不说话　话1“朕请他来的。”悟空脚尖停住，扭头，愣，嘴角压不住（接 6-1 大笑）
  '5-11': (t, u, c) => {
    const q0 = c.line(0), q1 = c.line(1), T0 = 0.05, STOP = 0.42, C1 = 0.92, C2 = Math.max(2.12, q0.at - 0.62), C3 = Math.max(q0.end + 0.05, q1.at - 0.55), talk = t >= C3, near = (t >= C1 && t < C2) || talk, LAND = C1 + 0.34;
    const s = c.set('lingxiao', { tile: tileToss(t, T0, q0.at - 0.32, { to: [-2.0, 2.4], up: 2.4 }), sway: 0.6 * hit(t, STOP, 0.9), wind: 0.8 * hit(t, STOP, 2.2), cut: 1 }), A = s.anchors, p = { ...A.pillar, b: A.pillar.b.clone().add(V(0, 0.235, -0.09)), sit: A.pillar.sit.clone().add(V(0, 0.19, 0)) }; // 布景给的柱端对着胸口，抬到鼻尖前面
    // 金柱：冲得飞快，说停就停，只剩柱身嗡嗡地颤
    const ext = at(t, T0, STOP, 'in'), buzz = t > STOP ? 0.012 * Math.exp(-(t - STOP) * 5) * Math.sin((t - STOP) * 95) : 0, tip = p.a.clone().lerp(p.b, ext).add(V(buzz, 0, 0));
    if (t > T0) c.fx('ruyi', { from: p.a, to: tip, thick: p.r / 0.0225, gold: 1 }); c.shake(0.14 * hit(t, T0, 6) + 0.10 * hit(t, STOP, 8));
    // 满殿仙官：先被风吹歪了袖子，再整整齐齐抬头。慢的还是那一位，太白话都快说完了他才想起来
    const up = at(t, C2 - 0.10, C2 + 0.32), SLOW = 39; c.fx('xianguan', { places: A.officials.map((o, i) => (i === SLOW ? { ...o, clip: 'up', phase: at(t, q0.end - 0.95, q0.end - 0.35, 'io') } : o)), look: up, wind: 0.9 * hit(t, STOP - 0.1, 1.6) * at(t, 0.1, STOP), windDir: [0, 0.2, 1] });
    // 玉帝：纹丝不动。棍风掀起一缕珠子，刚够看见他眼睛都没眨
    const y = c.actor('yudi').at(A.throne).mood('倦').alive({ blink: 0, drift: 0.2 }), g = Math.min(1, 1.25 * hit(t, STOP, 0.75)) * at(t, STOP - 0.06, STOP + 0.08); y.curtain({ sway: 0.18 + 0.5 * hit(t, STOP, 1.2), lift: g, gust: 1.6 * g, only: [5.5, 3] }); y.gaze?.(near ? [0.2, 3.2, -5.5] : [0, 2.4, 6], 1, { head: 0.1 }); c.say(y, '玉帝');
    const tb = taibai(c).at(A.taibai).face(30).alive({ blink: 0 }).expr({ blink: Math.max(blink(t, 1.2), blink(t, q0.end + 0.5), blink(t, q1.at - 0.5)) }); idle(tb, t, 0.6); c.say(tb, '太白金星');
    // 悟空：顺着柱子窜上来，一屁股坐稳，跷腿，抖脚尖
    const seen = t > LAND - 0.36, w = seen ? wk(c) : null, j = at(t, LAND - 0.34, LAND, 'out'), sat = at(t, LAND, LAND + 0.16), sq = hit(t, LAND, 9) * (t > LAND ? 1 : 0), leg = at(t, LAND + 0.22, LAND + 0.55, 'io');
    if (seen) {
      const from = p.sit.clone().add(V(0.5, -1.6, 1.6)), P = from.lerp(p.sit, j); P.y += 0.75 * Math.sin(Math.PI * j) * (1 - sat) - 0.03 * sq;
      w.at(P).floor(null).face(24).pose('leap').pose('sit', at(t, LAND - 0.14, LAND + 0.04)).lean([-6 + 12 * sq, 0, 0]).mood('得意').alive({ breathe: 1.2, blink: 0 });
      w.leg('R', { p: [-0.20, 0.42, 0.52], pole: [0.3, 0.6, 1], foot: [10, 0], air: 1 }, leg).toes({ R: 22 * Math.sin(t * 24) * leg * (1 - at(t, q1.at + 0.15, q1.at + 0.35)) }).arm('L', { p: [0.42, -0.62, -0.12], hand: 'relax' }, sat).arm('R', { p: [0.10, -0.42, 0.42], hand: 'relax' }, leg);
      w.gaze(A.nose.clone().add(V(0, 0.05, 0)), at(t, LAND + 0.5, LAND + 0.8), { head: 0.7 }).mood('坏笑', at(t, LAND + 0.6, LAND + 0.9)); if (t > C2) w.gaze([0.6, 2.2, 6], 1 - at(t, q1.at + 0.18, q1.at + 0.42), { head: 0.6 }); // 正得意地看满殿的人，听见这句，脚尖停了，扭头看他；愣一下，嘴角压不住
      w.mood('愣', win(t, q1.at + 0.2, q1.end + 0.25, 0.12)).mood('憋笑', at(t, q1.end + 0.2, q1.end + 0.55)).expr({ blink: Math.max(blink(t, q1.at + 0.18), blink(t, q1.end + 0.1)) }); c.say(w, '悟空');
    }
    if (near) { const k = at(t, LAND - 0.28, LAND + 0.16, 'io'); if (talk) cv(c, mixCam({ p: [2.95, 3.36, -5.55], l: [0.06, 3.33, -7.02], fov: 25.5 }, { p: [2.8, 3.38, -5.6], l: [0.05, 3.35, -7.05], fov: 24.5 }, at(t, C3, c.dur))); else cv(c, mixCam({ p: [2.7, 3.38, -7.0], l: [0, 3.34, -7.56], fov: 17 }, mixCam({ p: [3.1, 3.12, -5.6], l: [0.05, 3.22, -6.95], fov: 31 }, { p: [2.95, 3.12, -5.6], l: [0.05, 3.22, -6.95], fov: 30 }, at(t, LAND, C2)), k)); c.clip(0.1, 2000); c.focus(talk && w ? A.nose.clone().lerp(w.point('eye'), at(t, q1.end + 0.05, q1.end + 0.4)) : A.nose, 0.35); c.shadow([0.2, 3, -7], 2.2); c.light(0, [1.3, 3.9, -6.0], 0xffe2a8, 2.2, 5); }
    else { c.view(s.cams['殿A'], s.cams['殿A推'], at(t, c.dur - 2.2, c.dur + 0.4)); c.mirror(0, 1); c.shadow([0, 2, 0], 16); c.light(0, [1.6, 3.2, -4.2], 0xffe2a8, 9 * at(t, T0, 0.5), 8); }
    if (t > T0) c.fx('debris', { kind: 'jade', pos: [0, 0.1, 0], dir: [0, 1, 0], at: T0, n: 60, area: 0.5, cone: 50, speed: [2, 9], size: [0.03, 0.14], grav: 12, floor: 0 });
    cutHere(c, t, C1, y, tb); for (const T of [C2, C3]) cutHere(c, t, T, ...(w ? [w] : []), y, tb);
  },
};
