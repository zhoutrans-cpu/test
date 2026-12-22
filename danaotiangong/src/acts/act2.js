// 第二幕　借根杆子
// 全幕一条心法：越大的事越不当回事。海没了、殿黑了、天庭被捅了一下，三次都是他没注意、观众注意到了。
import * as THREE from 'three';
import '../fx/index.js';
import '../sets/longgong.js';
import '../cast/wukong.js';
import '../cast/longwang.js';
import '../cast/yu.js';
import '../cast/yuqun.js';
import '../cast/xiabing.js';
import { BOTTOM } from '../sets/tianting.js';
import { gear } from '../cast/wukong_gear.js';
import { Actor } from '../engine/actor.js';
import { defineActor, defineFx } from '../engine/registry.js';
import { fx } from '../engine/mat.js';
import { INDEX, humanoid } from '../lib/skeleton.js';
import { kf, hit, wob } from '../lib/util.js';
import { wk, mixCam, idle, blink, V, at, clamp, lerp, smooth, win } from './common.js';

const { abs, max, min, sin, cos, exp, log, PI } = Math, D = PI / 180;
/** 停下来的动作：冲过一点再回来。t0 起，d 秒到位 */
const over = (t, t0, d, k = 0.12) => { const x = (t - t0) / d; return x <= 0 ? 0 : x < 1 ? smooth(x) * (1 + k * smooth(x)) : 1 + k * exp(-(x - 1) * 3.2) * cos((x - 1) * 3.6); };
/** 弹一下：t0 起，幅度 1，频率 f（弧度/秒），k 衰减 */
const boing = (t, t0, f = 16, k = 7) => (t < t0 ? 0 : sin((t - t0) * f) * exp(-(t - t0) * k));

// ———————————————————————————————————————————— 这一幕自己的小零件
/**
 * 漂着的凤翅紫金冠，连两根翎子。单独做成一个“只有一颗看不见的头”的小演员，翎子才有真的柔体：漂的时候一颤一颤，扣上去那一下会甩。
 *   g.free([x,y,z], [俯仰,转,侧], 大小)   冠心放在世界点上
 *   g.wear(w, k)                         从此刻的位置走到 w 头顶上该戴的地方；k=1 与他自己那顶严丝合缝
 *   g.rim(外, 上, 前)                     冠上一点的世界坐标（手去够这里）
 */
let GEAR; const suit = (stage) => { const J = humanoid({ H: 1.5 }); return (GEAR ??= { J, d: gear(stage, { J }) }); }; // 冠和甲出自同一份料，只算一次
defineActor('a2_guan', (stage) => {
  const { J, d } = suit(stage), w = new Actor(stage, { name: 'a2_guan', joints: J, height: 1.5, geos: { guan: d.geos.guan, zhu: d.geos.zhu }, mats: d.mats, strands: { lingL: d.strands.lingL, lingR: d.strands.lingR } });
  const I = INDEX.head, N = V(...w.rest[I]), bb = new THREE.Box3().setFromBufferAttribute(d.geos.guan.attributes.position), C = bb.getCenter(V()), P0 = d.geos.guan.attributes.position, id = new THREE.Matrix4(), L = new THREE.Matrix4(), M = new THREE.Matrix4(), A = new THREE.Matrix4(), T = (v) => new THREE.Matrix4().makeTranslation(v.x, v.y, v.z);
  const p = V(), q = new THREE.Quaternion(), s = V(), p2 = V(), q2 = new THREE.Quaternion(), s2 = V();
  /** M：把冠的模型坐标直接搬进世界的矩阵。头骨此刻在哪先抵消掉 */
  const put = (m) => { M.copy(m); w.alive(0); w.w.m = id; w.dirty = true; w.resolve(); L.compose(p.set(...w.pos[I]), q.set(...w.rot[I]), s.set(1, 1, 1)); w.w.m = m.clone().multiply(T(N)).multiply(L.invert()); w.w.sc = m.getMaxScaleOnAxis(); w.dirty = true; return w; };
  w.free = (c, r = [0, 0, 0], k = 1.35) => put(T(V(...c)).multiply(A.makeRotationFromEuler(new THREE.Euler(r[0] * D, r[1] * D, r[2] * D, 'YXZ'))).multiply(new THREE.Matrix4().makeScale(k, k, k)).multiply(T(C.clone().negate())));
  w.wear = (x, k = 1) => {
    const g = x.parts.guan.geometry.attributes.position, R = V(...x.rest[I]), i = 3 * 50, hk = R.distanceTo(V(g.array[i], g.array[i + 1], g.array[i + 2])) / max(1e-6, R.distanceTo(V(P0.array[i], P0.array[i + 1], P0.array[i + 2]))); // 他的头比雕刻时放大过一点，冠跟着放
    const m = x.matrix('head').multiply(new THREE.Matrix4().makeScale(hk, hk, hk)).multiply(T(R.clone().negate())); if (k >= 1) return put(m);
    const cc = C.clone(); M.decompose(p, q, s); m.decompose(p2, q2, s2); const a = cc.clone().applyMatrix4(M), b = cc.clone().applyMatrix4(m); q.slerp(q2, k); s.lerp(s2, k); const c = a.lerp(b, k); return put(T(c).multiply(new THREE.Matrix4().makeRotationFromQuaternion(q)).multiply(new THREE.Matrix4().makeScale(s.x, s.x, s.x)).multiply(T(cc.negate())));
  };
  w.rim = (x, y, z) => C.clone().add(V(x, y, z)).applyMatrix4(M);
  return w;
});
/** 漂着的一副空甲：锁子甲、护心、护肩、护腕、红围巾，里头没有人。照普通角色摆：at / face / flip / scale */
defineActor('a2_jia', (stage) => {
  const { J, d } = suit(stage), G = {}; for (const k of ['jia', 'jin', 'jian', 'jinzi']) if (d.geos[k]) G[k] = d.geos[k];
  const w = new Actor(stage, { name: 'a2_jia', joints: J, height: 1.5, geos: G, mats: d.mats, strands: { jinL: { ...d.strands.jinL, gravity: 0.02, stiff: [7, 1.6] }, jinR: { ...d.strands.jinR, gravity: 0.02, stiff: [7, 1.6] } } });
  for (const k in G) w.parts[k].userData.lod = false; return w;
});
/** 2-2 他身后那几盏活的灯：发光的水母，一层一层排到深处。items [[x,y,z,大小]…]，each(i) 亮度 0..1；face 镜头位置。灭的时候先闪一下再黑，只剩一点轮廓 */
defineFx('a2_shuimu', () => {
  const root = new THREE.Group(), g = new THREE.PlaneGeometry(2, 2), L = Array.from({ length: 12 }, (_, i) => { const m = new THREE.Mesh(g, fx({ fog: 0.35, uniforms: { uSd: { value: i * 1.7 } }, decl: 'uniform float uSd;', fs: `vec2 q=(vUv*2.-1.)*1.25; q.y-=.22; float b=sin(uTime*1.9+uSd)*.07; vec2 e=q/vec2(.46+b,.40-b*.6); float r=length(e), dm=(1.-smoothstep(.90,1.,r))*smoothstep(-.16,-.04,q.y+.03*sin(q.x*26.)); float rib=.72+.28*cos(atan(e.x,e.y+.35)*13.); float body=dm*(.30+.85*pow(r,3.))*rib+dm*.55*exp(-dot(e-vec2(0.,.1),e-vec2(0.,.1))*7.);
      float tn=0.; for(int k=0;k<6;k++){ float f=float(k), x=(f-2.5)*.125, w=.05*sin(q.y*6.+uTime*1.6+f*1.9+uSd)*(-q.y+.1); tn+=exp(-abs(q.x-x-w)*70.)*step(q.y,.0)*smoothstep(-1.0,-.05,q.y)*(.55+.45*sin(f*2.4)); }
      float d=length(vUv*2.-1.), h=exp(-dot(q,q)*3.2)*.20*(1.-smoothstep(.6,1.,d)); col=(vec3(.55,.98,1.)*body*1.25+vec3(.45,.9,.95)*tn*.5)*uK+vec3(.16,.62,.70)*h*uK*uK; col+=vec3(.012,.05,.06)*(body+tn*.5)*(1.-uK); col*=1.-smoothstep(.85,1.,d); a=1.;` })); m.frustumCulled = false; m.renderOrder = 2; root.add(m); return m; });
  return { root, set({ items, each = () => 1, face }) { L.forEach((m, i) => { const o = items[i]; m.visible = !!o; if (!o) return; m.position.set(o[0], o[1], o[2]); m.scale.setScalar(o[3]); m.lookAt(face[0], face[1], face[2]); m.material.uniforms.uK.value = each(i); }); } };
});
/** 天舟：借天庭布景里现成的船，另挂几艘在镜头跟前当浮标。items [[x,y,z,大小,朝向]…]，bob(i) 上下多少米，roll(i) 左右晃多少度；dy 整座城再往上抬多少米（第二声“咚”） */
defineFx('a2_zhou', () => {
  const root = new THREE.Group(), m = new THREE.Matrix4(), e = new THREE.Euler(), q = new THREE.Quaternion(); let I, city, O = {};
  return { root, reset() { if (city) city.position.y = 0; }, set(o) { O = o; if (!I) { const b = o.from.city.children.filter((x) => x.isInstancedMesh && x.count === 150)[0]; I = new THREE.InstancedMesh(b.geometry, b.material, 8); I.frustumCulled = false; I.userData.cull = false; I.castShadow = false; root.add(I); } city = o.from.city; city.position.y = o.dy || 0;
    I.count = o.items.length; o.items.forEach(([x, y, z, s, a], i) => { e.set((o.roll?.(i) || 0) * 0.5 * D, a * D, (o.roll?.(i) || 0) * D, 'YXZ'); I.setMatrixAt(i, m.compose(V(x, y + (o.bob?.(i) || 0), z), q.setFromEuler(e), V(s, s, s))); }); I.instanceMatrix.needsUpdate = true; } };
});

// ———————————————————————————————————————————— 布光
/** 2-1 照面：头顶侧后一束青白，两张脸各有一条冷轮廓；正前方一点暖白把神情托出来 */
function face21(c, y, hand = 0) {
  c.key({ dir: [-0.30, 0.82, -0.50], col: 0xc4f6ff, int: 3.6 }).fill({ dir: [0.1, 0.15, 1], col: 0x9fd4d8, int: 1.2 }).rim({ col: 0xaef6f4, int: 1.3, p: 2.6 });
  c.light(0, [-0.05, y - 0.10 - 0.1 * hand, 31.0 - 0.35 * hand], 0xfff0d2, 1.9 - 0.45 * hand).light(1, [-1.9, 2.3, 28.8], 0x8ff0f0, 7).light(2, [1.9 - 0.75 * hand, y + 0.1 * hand - 0.4 * (1 - hand), 28.8 + 2.3 * hand], hand > 0.5 ? 0xfff0dc : 0x8ff0f0, 7 * abs(1 - 2 * hand) * (hand > 0.5 ? 0.16 : 1)); // 右边那盏冷轮廓光在他伸手时转到前面来，照那根手指
  c.light(3, [0.42, y - 0.72, 31.15], 0xffe4c4, 1.7 + 0.5 * hand); // 倒着的脸从下面托一盏，眼窝和嘴才亮
  c.shadow([0, 1.8, 30], 1.6).focus([-0.05, y, 30.15], 0.24).fx('motes', { pos: [0, 2, 30], area: [6, 4, 5], n: 160, k: 0.7 });
}
/** 失了海以后只剩星光：左后上方一束冷白逆光，把每颗水珠与两个人都剪出来 */
function near23(c, k = 1) {
  c.key({ dir: [-0.50, 0.55, -0.62], col: 0xe8f8ff, int: 5.4 }).fill({ dir: [0.55, 0.05, 0.8], col: 0x3f8fb8, int: 0.8 }).hemi({ sky: 0x6fb8d0, gnd: 0x1a2a48, int: 0.55 }).rim({ col: 0xb8f0ff, int: 1.5, p: 2.5 });
  c.light(0, [-0.2, 1.3, 3.4], 0xbfeef0, 7 * k).light(1, [2.3, 2.4, 0.3], 0xdff0ff, 4.5 * k); c.shadow([0, 0, 1.2], 3.2).post({ bloom: 0.55 });
}
const SEA = { y: -640, h: 170, size: 190, far: 9000, cover: 0.78, lit: [1.15, 1.06, 0.92], ambT: 0x9cc6ee, ambB: 0x5a92cc, amb: 0.95, flow: [6, 0, 2] };
const PUFF = { flat: 0.55, billow: 1.15, softness: 1.3, curl: 0, lit: [1.15, 1.06, 0.92], ambT: 0x9cc6ee, ambB: 0x6fa4d8, amb: 1.0 };
/** 世界方向 → 某只手的“指向/掌心”该填的数（人倒挂着、歪着时用，免得自己换算） */
const own = (w, s, v) => { const d = V(...v).transformDirection(w.matrix('chest').clone().invert()); return [s === 'L' ? d.x : -d.x, d.y, d.z]; };
/** 画面坐标 (x,y：-1..1，右上为正) 与距离 d → 世界点 */
const scr = ({ p, l, fov }, x, y, d) => { const P = V(...p), f = V(...l).sub(P).normalize(), s = V().crossVectors(f, V(0, 1, 0)).normalize(), u = V().crossVectors(s, f), k = Math.tan((fov * PI) / 360); return P.addScaledVector(f, d).addScaledVector(s, x * k * 2.2 * d).addScaledVector(u, y * k * d); };

const ENTRY = V(-0.2, 0.93, 0.31).normalize().multiplyScalar(100); // 他扎进海里的那一点

export default {
  // ———————————————————————————————————————————————————————————————— 2-1　一头扎进海里，两张脸一正一倒（10 秒）
  // 秒　　　　　谁在做什么　　　　　　　　　　　　　　　　　　　　　　　　　　　　观众看哪里
  // 0–0.25　　 太空，一颗蓝水球。镜头先往上飘一丁点（胃里一轻的那一轻）　　　　　水球
  // 0.1–1.05　 悟空从镜头左上角翻着扎出去，越来越小，成一粒金星　　　　　　　　　他，然后那粒金星
  // 1.05　　　 入水，水冠慢悠悠炸开；镜头跟着往下掉　　　　　　　　　　　　　　　落点
  // 2.0　　　　镜头自己也扎进去：青白一片，气泡，大殿，一路不减速　　　　　　　　殿心越来越大的那颗龙头
  // 2.70–2.92　悟空从画面上沿倒着落下来，镜头同时钉死，冲过头三十厘米再弹回来　　两张脸
  // 2.95–3.5　 龙王眼珠一瞪，珠冠跳一下；半秒之内把脸端回去　　　　　　　　　　　龙王
  // 话1　　　　龙王“上仙，要点什么？”，“上仙”欠一欠身。悟空倒着荡，听着听着挠起了肚皮（镜头松一档，手和肚皮都在画里）　龙王，然后那只挠痒的手
  // 话2　　　　荡回来，鼻尖对鼻尖：“杆子。”两掌相对，一上一下比出一小截；“要长的。”随“长”字两头猛地拉开，拉过头一点再收回。龙王点点头　悟空的两只手
  // 话3　　　　龙王“多长？”眼珠自己往上估，估完收回来，笑僵在脸上　　　　　　　　龙王
  // 话4　　　　悟空先往头顶瞟一眼，一根手指朝画面上方竖起来，“天”字往上一顶　　　　手指
  // +0.15　　　龙王的眼珠跟着往上翻，头不动　　　　　　　　　　　　　　　　　　　　龙王的眼睛
  // 9.08–10　　两个人都不动。只有气泡在升　　　　　　　　　　　　　　　　　　　　　这一停就是笑点
  '2-1': (t, u, c) => {
    const L = [0, 1, 2, 3].map((k) => c.line(k)), CUT = 2.0, HIT = 1.05, STOP = 2.92;
    if (t < CUT) {
      // 离落点的远近按倍数缩：每一刻都像在往下掉，越掉越快
      const e = clamp((t - 0.12) / (CUT - 0.12)) ** 1.55, far = 1 + 0.035 * sin(PI * clamp(t / 0.5)), dr = V(-0.07, 0.10, 1).normalize().lerp(V(0.05, 0.86, 0.75).normalize(), smooth(e)).normalize(), p = ENTRY.clone().addScaledVector(dr, exp(lerp(log(350), log(4), e)) * far), l = V(lerp(6, ENTRY.x, at(e, 0, 0.45)), lerp(22, ENTRY.y, at(e, 0, 0.45)), lerp(0, ENTRY.z, at(e, 0, 0.45))), fov = lerp(40, 62, e);
      c.cam(p, l, fov, -0.10 * (1 - e) - 0.16 * sin(PI * at(t, 0.3, CUT, 'lin'))); c.clip(0.3, 6000);
      // 悟空：从镜头左上角扎出去。远近按“每一刻缩小同样倍数”走，落点准准地是 ENTRY
      const pose = (x) => { const f = l.clone().sub(p).normalize(), s = V().crossVectors(f, V(0, 1, 0)).normalize(), up = V().crossVectors(s, f), tn = Math.tan((fov * PI) / 360), E = ENTRY.clone().sub(p), dE = E.dot(f), ex = E.dot(s) / dE / tn / 2.2, ey = E.dot(up) / dE / tn, k = clamp((x + 0.05) / (HIT + 0.05)), d = exp(lerp(log(1.7), log(dE), k ** 0.95)), h = 1 - (1 - k) ** 2.2, sx = lerp(-1.02, ex, h), sy = lerp(0.95, ey, h) + 0.10 * sin(PI * h); return p.clone().addScaledVector(f, d).addScaledVector(s, sx * tn * 2.2 * d).addScaledVector(up, sy * tn * d); };
      const q = pose(t), dq = q.distanceTo(p), fly = t < HIT, a = pose(t - 0.05), b = pose(t + 0.05), dir = b.clone().sub(a).normalize();
      c.set('longgong', { mode: 'out', splash: at(t, HIT - 0.03, HIT + 2.0, 'lin'), lance: fly ? { a: q.clone().addScaledVector(dir, -min(dq * 1.1, 130)).toArray(), b: q.toArray(), w: 0.0011 * dq + 0.05, k: 1.5 * at(t, 0.12, 0.5), halo: 6, fade: [0.95, 0], tip: 2 + 2 * at(t, 0.4, 0.8), speed: 6 } : null });
      if (t < 0.72) { const w = wk(c), yaw = Math.atan2(dir.x, dir.z), pit = Math.asin(clamp(-dir.y, -1, 1)); w.at(q.x, q.y - 0.75, q.z).face(yaw / D).pose('dive').tilt([pit / D - 90 + 38, 0, 0]).flip([0, 0, 0]).mood('大笑').alive(0); c.shadow(q, 3).light(0, [p.x - 1, p.y + 1.2, p.z - 0.4], 0xdff2ff, 14); }
      if (t > HIT - 0.04) c.shake(0.35 * hit(t, HIT, 4)); c.flash(at(t, 1.86, CUT, 'in') * 0.5, [0.45, 0.95, 1]);
      return;
    }
    // 水下：速度一路拎着不放，撞到两张脸跟前才钉死
    const x = t - CUT, S = STOP - CUT, A = 2.5, r = clamp(1 - x / S), far = 40 * (exp(A * r) - 1) / (exp(A) - 1), k = 1 - far / 40, ov = 0.34 * boing(t, STOP, 15, 7.5), fin = L[3];
    // 手指的钟点：瞟一眼、竖起、“天”字一顶、龙王看上去、全停
    const E0 = L[2].end + 0.14, F0 = fin.at + 0.02, F1 = F0 + 0.36, SKY = fin.at + 0.62, G0 = F1 + 0.02, HOLD = 9.08, ta = min(t, HOLD), still = 1 - at(t, fin.at - 0.1, HOLD - 0.1), pt = over(ta, F0, 0.34, 0.05), gap = at(t, F0 - 0.7, F1, 'io');
    c.set('longgong', { mode: 'in', pr: 12, coil: true, t: t + 3, shafts: 1 - at(t, 2.6, 3.1) /* 有一片光柱正好横在他肘前，把人蒙成一层灰绿 */, bub: bub21(t, L) });
    const lw = c.actor('longwang'), w = wk(c);
    // —— 龙王
    const spook = win(t, 2.86, 3.32, 0.07, 0.22), jump = boing(t, 2.93, 19, 8), bow = win(t, L[0].at - 0.08, L[0].at + 0.86, 0.30, 0.36), duck = win(t, L[1].at + 0.66, L[2].at + 0.1, 0.22, 0.4), gu = at(t, G0, G0 + 0.16), stiff = at(t, L[2].end - 0.06, L[2].end + 0.10);
    lw.at(-0.60 - 0.02 * gap - 0.012 * duck, 0.012 * wob(ta * 0.5, 3), 30).face(47 - 3 * gap).proper().body(false).mood('端着').mood('吃惊', spook); idle(lw, ta, 0.8 * still, 2); lw.alive({ breathe: still, drift: still, blink: 0 }).u('uSpark', 1.8).expr({ lid: 0.03, squint: 0.08 });
    lw.spine([9 * bow - 6 * duck, 0, 2 * bow], 1).head({ pitch: 9 * bow - 4 * duck, roll: 3 * bow - 2 * duck });
    lw.crown({ lift: 0.055 * max(0, jump), tilt: 4 * jump + 2.5 * bow });
    // —— 悟空：脚在画外勾着贝壳灯，整个人是一口慢钟：荡开去，荡回来，“杆子”两个字正好荡到人家鼻尖上；听到最后一句才停
    const amp = kf(t, [[2.95, 1], [5.2, 1], [6.3, 0.34, 'io'], [8.0, 0.22]]) * still, sway = (1 - cos((ta - 2.95) * 2.371)) / 2 * at(t, 2.95, 3.3), sw = 9.5 * amp * sway + 1.6 * boing(t, 2.92, 13, 4), drop = t < 2.90 ? at(t, 2.60, 2.90, 'in') : 1 + 0.07 * boing(t, 2.90, 17, 6), near = 0.05 * at(t, L[1].at + 0.62, L[1].at + 0.95) * (1 - at(t, L[2].at, L[2].at + 0.5));
    const SC = L[0].at + 0.28, scr1 = win(t, SC, L[1].at - 0.02, 0.28, 0.24), rub = sin((t - SC - 0.26) * 20) * win(t, SC + 0.26, L[1].at - 0.24, 0.08); // 听着听着，挠肚皮
    w.scale(1.24).at(0, 0, 0).face(-10 + 4 * gap).pose('neutral').flip([0, 0, 180 + sw]).ears(-10 + 14 * win(t, L[2].at + 0.1, L[2].end + 0.3, 0.12)).alive({ breathe: still, drift: still, blink: 0 }).u('uArmF', 0.08).u('uPuff', 0.72);
    const fold = at(t, 3.12, 3.62); // 刚落下来时两条胳膊还甩在头顶外头，然后才抱起来
    w.arm('LR', { p: [0.20, 0.90, 0.30 - 0.25 * boing(t, 2.92, 9, 4)], pole: [1, 0, -0.4], fingers: [0.1, 1, 0.15], palm: [-0.2, 0, 1], hand: 'relax' });
    for (const s of 'LR') w.arm(s, { space: 'mid', p: [-0.04, s === 'L' ? -0.12 : -0.02, 0.42], pole: [1, -0.5, 0], fingers: [-1, 0.12, 0.1], palm: [0, -0.2, -1], hand: [44, 20, 30, 52, 58, 56, 60, 2] }, fold); // 抱着胳膊，手指拢着，自在得很
    w.arm('R', { space: 'mid', p: [0.06 + 0.035 * rub, -0.40 + 0.09 * rub, 0.37], pole: [1, 0.35, -0.1], fingers: [-0.75, -0.62, 0.05], palm: [0.1, -0.1, -1], hand: 'claw' }, scr1);
    w.mood('坏笑').mood('得意', 0.75 * at(t, L[1].at, L[1].at + 0.2)).expr({ lid: 0.04 + 0.12 * scr1, squint: 0.08 + 0.4 * scr1, wide: 0.22 }, 0.9).u('uPu', 0.37).u('uSpark', 1.9);
    const le = lw.point('eye'), e0 = w.point('eye'), wx = 0.13 + 0.07 * gap - near; w.at(wx - e0.x + 1.6 * sin(sw * D), le.y - 0.05 - e0.y + 1.9 * (1 - drop) + 0.4 * (1 - cos(sw * D)), 30.08 - e0.z);
    // —— “杆子”：两只手掌心对着掌心，一上一下，比出一头来宽；“要长的”：先往里一凑，再随“长”字向两头猛地拉开，拉过头一点又收回来
    // 腕子跟着前臂走：先摆好胳膊，量出前臂此刻的朝向，手指再从那个朝向往“想指的方向”偏，最多偏 42 度——手永远不会折到前臂里去
    const hang = (s, p, pole, want, palm, k) => { w.arm(s, { space: 'world', p, pole }, k); const e = w.point('fore' + s).clone(), f = p.clone().sub(e).normalize(), g = V(...want).normalize(), a = f.angleTo(g), m = 42 * D, x = a > m ? V().crossVectors(f, g).normalize() : null; const d = x ? f.applyAxisAngle(x, m) : g; w.arm(s, { fingers: own(w, s, d.toArray()), palm: own(w, s, palm), hand: 'flat' }, k); };
    const ex = w.point('eye').x, MA = L[1].at - 0.10, PU = L[1].at + 0.68, pull = over(t, PU, 0.52, 0.12), near1 = win(t, PU - 0.24, PU + 0.10, 0.16, 0.12), mid = le.y + 0.24, up = V(ex + 0.42, mid + 0.135 - 0.03 * near1 + 0.24 * pull, 30.44), lowY = mid - 0.135 + 0.03 * near1 - 0.29 * pull, mR = at(t, MA, MA + 0.30), mL = mR * (1 - at(t, L[2].at + 0.05, L[2].at + 0.5));
    if (mL > 0) hang('L', up.clone().add(V(-0.08, 0, -0.02)), [0.6, -0.8, 0.5], [1, 0.12, 0.3], [0.1, -1, 0.05], mL);
    const low = V(up.x + 0.04 - 0.08 * at(t, 7.3, 8.1), lowY, 30.42); if (mR > 0) hang('R', low, [0.1 - 0.5 * pull, 1, 0.1], [1, 0.12, 0.3], [-0.1, 1, 0.1], mR);
    // —— 那根手指：在他脸的外侧、画面右边的空处竖起来，指着画面上方（他是倒着的，指的却是真的天）。肘在下、前臂竖着，手指和毛分得开
    const C = V(0.62, le.y + 0.13, 30.46), rise = lerp(-0.14, 0, pt), jab = 0.045 * hit(ta, SKY, 7) * at(ta, SKY - 0.05, SKY + 0.02), wr = V(C.x, C.y + rise + jab, C.z), tip = V(C.x, C.y + 0.23 + rise + jab, C.z);
    if (pt > 0) w.arm('R', { space: 'world', p: low.clone().lerp(wr, pt).add(V(-0.02 * sin(PI * clamp(pt)), 0, 0)) }, 1).arm('R', { pole: [0.35, 1, 0.15], fingers: own(w, 'R', [-0.04, 1, 0.06]), palm: own(w, 'R', [-0.55, 0, 0.8]), hand: 'point' }, min(1, pt));
    // —— 眼神：先眼后头
    const eye = w.point('eye'), glance = win(t, E0, F1 + 0.1, 0.10, 0.2), est = win(t, L[2].at + 0.10, L[2].end + 0.34, 0.16, 0.14), hR = V(up.x + 0.10, lowY, 30.46), foll = win(t, L[1].at + 0.92, L[2].at + 0.2, 0.16, 0.12);
    lw.gaze(eye, 1, { head: 0.2, chest: 0 }).gaze(hR, foll, { head: 0.22, chest: 0 }).gaze(V(le.x + 0.55, le.y + 0.62, le.z + 0.25), est, { head: 0.10, chest: 0 }).gaze(tip, at(t, F0 + 0.12, F0 + 0.26), { head: 0.10, chest: 0 }).gaze(V(le.x + 0.5, le.y + 1.3, le.z + 0.45), gu, { head: 0.06, chest: 0 });
    lw.head({ pitch: 5 * win(t, L[1].end - 0.12, L[1].end + 0.22, 0.12, 0.16) }); // 听懂了，点点头
    lw.eyes({ pitch: -7 * max(gu, 0.6 * est) }).expr({ smile: 0.8, squint: 0, brow: 0.75, lid: 0, wide: 0.35 }, max(stiff, 0.6 * est)).expr({ wide: 1, brow: 1 }, gu); lw.expr({ blink: max(blink(t, 3.44, 0.14), blink(t, L[1].at + 0.5, 0.15), blink(t, L[2].end + 0.30, 0.13)) });
    w.gaze(le, 1, { head: 0.26 }).gaze(hR, win(t, L[1].at + 0.86, L[1].end + 0.05, 0.14, 0.16), { head: 0.2 }).gaze(V(eye.x - 0.35, eye.y + 1.4, eye.z + 0.5), glance, { head: 0.14 }).eyes({ pitch: 7 * glance }).head({ pitch: 13 + 4 * win(t, L[1].at + 0.6, L[2].at, 0.15), yaw: 0 }).expr({ blink: max(blink(t, L[0].at + 0.5), blink(t, L[1].end + 0.12), blink(t, F0 + 0.02, 0.14)) });
    // —— 胡子：水托着它，一呼一吸地漂，不抢戏
    const upB = kf(t, [[3.0, 0.5], [3.5, 0.15], [5.7, 0.8, 'io'], [7.2, 0.2, 'io'], [9.0, 0.5, 'io']]); lw.strand('beardS').shape({ lift: -28 * upB, curl: -12 * upB, side: 8 * sin(ta * 1.7) * upB });
    c.say(lw, '龙王', 1.75); c.say(w, '悟空', 0.95);
    // —— 镜头
    const push = at(t, 5.5, HOLD, 'io'), wide = 1 - at(t, 6.7, 8.1, 'io'), to = V(-0.02 + 0.06 * push, le.y + 0.10 - 0.02 * push, 33.2), dirp = V(7.3, 23.5, 27).normalize(), p = to.clone().addScaledVector(dirp, far), look = V(lerp(-6, -0.03 + 0.07 * push + 0.06 * wide, k), lerp(4, le.y + 0.035 + 0.02 * push + 0.135 * wide, k), lerp(20, 30.1, k)), fv = 16.8 - 1.2 * push + 4.6 * wide; // 先松一档，看得见他挠的那块肚皮、两只手拉开有多长；比划完了再凑到两张鼻尖上
    p.x += -5 * sin(k * PI) * (far > 0 ? 1 : 0); p.z -= ov; c.cam(p, look, t < STOP ? lerp(62, fv, k ** 1.5) : fv + 0.5 * boing(t, STOP, 15, 7), 0.24 * (1 - k)); c.clip(0.1, 900); c.shake(0.05 * hit(t, STOP, 7)); if (t > STOP) c.hand(0.008 * still);
    c.flash((1 - at(t, CUT, CUT + 0.26, 'out')) * 0.5, [0.45, 0.95, 1]); face21(c, le.y, gap);
    c.fx('bubbles', { key: 'way', pos: [0, 0.2, 27.9], area: 2.2, n: 40, k: 0.7 }); c.fx('bubbles', { key: 'rush', pos: [p.x * 0.6, p.y - 6, p.z - 7], area: 3.5, n: 160, speed: [3, 9], size: [0.03, 0.22], k: 1 - at(t, 2.6, 3.4) });
  },

  // ———————————————————————————————————————————————————————————————— 2-2　三声“小点儿”（7 秒）
  // 秒　　　　　谁在做什么　　　　　　　　　　　　　　　　　　　　　　　　　　　　观众看哪里
  // 0–0.8　　　先看清是谁：一只小猴侧着身，抬手叩两下一面金墙　　　　　　　　　　　他
  // 话1　　　　仰头，摇头，“太大。”镜头一口气往后退，墙弯成了柱子，两边都快出画；手掌往下压一压，“小点儿。”　他，然后柱子有多粗
  // a1　　　　 轰。整殿震，柱子猛缩一圈，镜头一口气扑到他脸前；他被颠得离了地，落下来已经转过身　柱子
  // 话2　　　　背对着柱子，看都不看，手背往后一扇：“再小点儿。”　　　　　　　　　他的脸
  // a2　　　　 快一点，又缩一圈，就在他脑袋后面　　　　　　　　　　　　　　　　　　柱子
  // a3-0.4　　 他竖起一根手指，吸一口气，嘴刚张开　　　　　　　　　　　　　　　　　他的嘴
  // a3　　　　 身后那根柱子抢着缩：一根线，自己跳进他垂着的左手。叮　　　　　　　　手
  // DG（5.16）　嘴还张着，眼珠子先过去，头再过去；笑了　　　　　　　　　　　　　脸
  // 5.45–5.65　掂一下　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　棍
  // 5.65–6.15　手臂往外一伸，手腕一带，转个花：半圈上松开手指，棍自己转过去，再接住　棍
  // 6.21　　　 棍尾顿地，肩膀跟着一沉　　　　　　　　　　　　　　　　　　　　　　　他
  // 5.22–6.16　身后，从远到近，水母、珊瑚、光柱，一层一层黑下来。他没回头　　　　　观众的余光
  // 6.16–7.0　 全黑里只剩他一个人得意，足足八成秒　　　　　　　　　　　　　　　　　他的脸
  '2-2': (t, u, c) => {
    const L0 = c.line(0), L1 = c.line(1), a1 = L0.end + 0.05, a2 = L1.at + 0.75, a3 = max(L1.end + 0.1, 4.58), DG = a3 + 0.58, Z = DG - 5.37, OUT0 = L0.at - 0.12, OUT1 = L0.at + 1.0, STAMP = 6.42 + Z; // Z：接到棍子以后那一串动作整体早了多少，省下来的都留给全黑里的得意
    const pil = kf(t, [[a1, 1], [a1 + 0.42, 0.6666, 'out5'], [a2, 0.6666], [a2 + 0.34, 0.3333, 'out5'], [a3, 0.3333], [a3 + 0.40, 0, 'in']]), kick = (a) => exp(-max(0, t - a) * 5) * (t > a), nr = at(t, a3 + 0.2, a3 + 0.8), off = [DG + 0.06, DG + 0.36, DG + 0.64], dk = off.map((x) => at(t, x, x + 0.36)), dark = (dk[0] + dk[1] + dk[2]) / 3;
    c.set('longgong', { mode: 'in', throne: false, pr: 28, dim: 0.15 * dk[0] + 0.35 * dk[1] + 0.5 * dk[2], lamps: 1 - 0.85 * dk[1], jelly: 1 - 0.85 * dk[0], shafts: 1 - 0.85 * dk[1], lineK: 1 - at(t, a3 + 0.45, DG, 'out'), pillar: pil, foot: kf(t, [[a1, 0.12], [a1 + 0.5, 0.35], [a2, 0.35], [a2 + 0.4, 0.45], [a3, 0.55], [DG, 0.0]]), footR: kf(t, [[a1, 6.5], [a1 + 0.5, 2.9], [a2 + 0.1, 2.9], [a2 + 0.5, 1.5]]), glow: (lerp(0.22, 0.42, at(t, OUT0, OUT1)) * (1 - at(t, a1, a1 + 0.1)) + at(t, a1, a1 + 0.1)) * (1 - 0.78 * win(t, a1 + 0.2, a3, 0.4, 0.4)) * (1 + 1.6 * (kick(a1) + kick(a2))), hot: pil < 0.3 ? 0.5 * (1 - pil / 0.3) : 0, span: [lerp(-4, 0.35, at(t, a3 + 0.38, DG, 'out')), lerp(92, 2.25, at(t, a3 + 0.38, DG, 'out'))] });
    // 黑从最远处往前漫：雾先吃掉深处，再吃掉近处的珊瑚
    c.fog({ dens: 0.0125 + 0.014 * dk[0] + 0.03 * dk[1] + 0.07 * dk[2], col: 0x03171e });
    // 机位：远 → 中 → 近 → 贴脸，每缩一次扑近一截；始终在绕
    const az = kf(t, [[0, -0.10], [a1, 0.05, 'lin'], [a2, 0.30, 'lin'], [a3, 0.44, 'lin'], [a3 + 0.8, 0.66, 'io'], [c.dur, 0.76, 'lin']]);
    const TALK = L1.at + 0.22, R = kf(t, [[0, 3.1], [OUT0, 2.95, 'lin'], [OUT1, 10.2, 'io'], [a1 + 0.05, 10.8, 'lin'], [a1 + 0.52, 2.7, 'out3'], [TALK, 2.02], [a2 + 0.02, 1.98, 'lin'], [a2 + 0.45, 2.36, 'out'], [a3 + 0.1, 2.5, 'lin'], [a3 + 0.8, 2.35, 'io'], [5.9 + Z, 2.32, 'lin'], [6.2 + Z, 2.5], [6.95 + Z, 1.92], [c.dur, 1.82, 'out']]); // 先看清是谁在敲，再一口气拉开给人看它有多大：说话的人从头到尾没离开过观众的眼睛
    const y = kf(t, [[0, 0.95], [OUT0, 0.95], [OUT1, 1.3, 'io'], [a1, 1.3], [a1 + 0.52, 1.30], [a2 + 0.6, 1.24], [a3 + 0.8, 1.26]]), ly = kf(t, [[0, 1.06], [OUT0, 1.12, 'lin'], [OUT1, 3.35, 'io'], [a1, 3.5], [a1 + 0.52, 1.36, 'out3'], [TALK, 1.33], [a2 + 0.6, 1.27, 'out3'], [a3 + 0.8, 1.22, 'out'], [c.dur, 1.25]]), fov = kf(t, [[a1, 44], [a1 + 0.52, 33], [a2 + 0.6, 33], [a3 + 0.8, 26]]);
    const cam = { p: [sin(az) * R, y, cos(az) * R], l: [0.10 * at(t, a2, a3), ly, -0.12], fov }; c.cam(cam.p, cam.l, fov); c.clip(clamp(R - 29, 0.1, 6), 900); // 近裁面让开上一镜倒挂的那盏贝壳灯，它正好横在镜头跟前
    c.shake(0.26 * hit(t, a1, 4.5)); c.shake(0.09 * hit(t, a2, 6)); c.shake(0.035 * hit(t, a3 + 0.4, 7));
    // 身后三排活的灯：先灭最远的
    const F = { p: [sin(0.72) * 2.1, 1.26, cos(0.72) * 2.1], l: [0.1, 1.24, -0.12], fov: 26 }, J = [[-0.86, 0.50, 17, 0], [-0.30, 0.80, 19, 0], [0.42, 0.62, 18, 0], [0.88, 0.22, 16, 0], [-0.62, 0.05, 10.5, 1], [0.66, 0.70, 11, 1], [0.80, -0.30, 9.5, 1], [-0.92, 0.42, 6.2, 2], [0.94, 0.05, 6.0, 2]];
    c.fx('a2_shuimu', { items: J.map(([x, yy, d], i) => { const q = scr(F, x, yy, d); return [q.x, max(0.8, q.y) + 0.12 * sin(t * 0.8 + i * 2), q.z, (0.26 + 0.05 * (i % 3)) * d ** 0.55 * 0.9]; }), face: cam.p, each: (i) => { const k = J[i][3], x = t - off[k] - 0.07 * (i % 4); return x < 0 ? 1 : max(0, 1 - x / 0.30) * (x < 0.05 ? 1.7 : x < 0.12 ? 0.35 : 0.9); } });

    // —— 悟空
    const hop = clamp((t - a1 - 0.06) / 0.46), turn = smooth(hop), up2 = clamp((t - a2 - 0.03) / 0.26);
    const w = wk(c).at(0.08 * turn, 0, 0.12 * turn).face(lerp(80, 44 + 28 * at(t, a2, a3), turn)).pose('relaxed').floor(0).up(0.20 * 4 * hop * (1 - hop) + 0.05 * 4 * up2 * (1 - up2)); idle(w, t, 0.8, 4);
    w.hips([0, -0.12 * hit(t, a1 + 0.52, 7) * at(t, a1 + 0.52, a1 + 0.56), 0]);
    // 叩两下
    const kn = [0.34, 0.56], ku = win(t, 0.08, 0.85, 0.16, 0.2); if (ku > 0) { const kz = kn.reduce((q, a) => q + win(t, a - 0.07, a + 0.07, 0.07), 0); w.arm('L', { space: 'world', p: [0.42, 1.18, -0.40 + 0.14 * (1 - kz)], pole: [0.4, -1, 0], fingers: [0.75, 0.5, 0.45], palm: [0.2, -0.8, 0.4], hand: 'fist' }, ku).lean([7, 0, 0], ku); }
    // 仰头看顶，摇头；手掌往下压
    const top = at(t, 0.55, 0.95) * (1 - at(t, a1 + 0.05, a1 + 0.4)), no = win(t, L0.at + 0.05, L0.at + 0.75, 0.1) * sin((t - L0.at) * 15) * 9, press = win(t, L0.at + 0.95, a1 + 0.2, 0.22, 0.25);
    w.head({ pitch: -24 * top, yaw: no }); w.arm('R', { p: [0.30, 0.12 - 0.34 * at(t, L0.at + 1.15, L0.end - 0.1), 0.72], pole: [1, -0.4, -0.2], fingers: [-0.1, 0.1, 1], palm: [0, -1, 0.1], hand: 'flat' }, press);
    // 第二声：左手往身后柱子那边一扇，眼睛懒得过去
    const sh = win(t, L1.at + 0.12, a2 + 0.30, 0.2, 0.28), fl = over(t, a2 - 0.17, 0.17, 0.2); w.arm('L', { p: [lerp(0.10, 0.72, fl), lerp(0.02, 0.10, fl), lerp(0.52, 0.18, fl)], pole: [0.8, -0.8, -0.2], fingers: [lerp(-0.7, 0.85, fl), 0.45, lerp(0.5, 0.2, fl)], palm: [lerp(0.2, -0.3, fl), -0.6, lerp(-0.6, -0.3, fl)], hand: 'relax' }, sh);
    // 第三次：竖起手指、吸了口气，话没出口
    const ih = at(t, a2 + 0.20, a3 - 0.06), sur = win(t, a3 + 0.16, DG + 0.36, 0.10, 0.18), smug = at(t, DG + 0.22, DG + 0.5), got = t >= DG, hip = { p: [0.10, -0.64, 0.12], pole: [1, 0.05, -0.55], fingers: [-0.45, -0.75, 0.42], palm: [-0.8, 0.35, -0.3], hand: 'fist' };
    w.arm('R', { p: [0.52, 0.12, 0.50], pole: [1, -0.9, -0.2], fingers: [0.10, 1, 0.12], palm: [-0.25, -0.1, 1], hand: 'point' }, ih * (1 - at(t, DG + 0.18, DG + 0.5))).arm('R', hip, at(t, DG + 0.2, DG + 0.55));
    w.head({ pitch: -5 * ih * (1 - at(t, a3 + 0.1, a3 + 0.3)) }).spine([-5 * ih * (1 - smug), 0, 0]);
    const front = V(sin(az + 0.24) * 6, 1.75, cos(az + 0.24) * 6), tipG = V(0.42, 1.46, -0.22); // 不看柱子的时候看着空处；看棍子就看棍身上半截
    w.gaze(front, turn * 0.85, { head: 0.6 }).gaze(tipG, at(t, a3 + 0.22, a3 + 0.34) * (1 - at(t, STAMP - 0.02, STAMP + 0.14)), { head: at(t, a3 + 0.36, a3 + 0.62) * 0.26, chest: 0 }).gaze(V(sin(0.72) * 3, 1.5, cos(0.72) * 3), at(t, STAMP - 0.02, STAMP + 0.14), { head: 0.5, chest: 0 });
    if (t < DG + 0.7) w.expr({ open: 0.42 * ih, brow: 0.7 }, ih * (1 - smug)); w.mood('愣', sur).mood('得意', smug).expr({ blink: max(blink(t, a1 + 0.42, 0.14), blink(t, a2 + 0.10, 0.12), blink(t, DG + 0.16, 0.13), blink(t, STAMP - 0.04, 0.15)) }); w.alive({ blink: 0 }); // 眨眼都由这里安排，免得“再小点儿”三个字正好赶上闭眼
    // 落进手里：左手本来就垂在那边，线自己找过来
    const G = V(0.02, 1.02, -0.44); if (t > a3 + 0.10 && !got) w.arm('L', { p: [0.4, -0.2, 0] }, at(t, a3 + 0.1, a3 + 0.4)).arm('L', { space: 'world', p: G, grip: true, pole: [0.7, -0.8, -0.2], hand: t > DG - 0.07 ? 'grip' : 'palm' }, at(t, a3 + 0.12, DG - 0.08));
    if (got) {
      // 掂一下；手臂往外伸出去，棍在身体外侧那个竖直平面里转一圈：手腕先带，过了半圈松开手指让它自己转，再接住；棍尾顿地
      const x = t - Z, wt = kf(x, [[5.60, 0], [5.68, -0.45], [5.78, 1, 'out'], [5.88, 0, 'in']]), out = at(x, 5.78, 5.98) * (1 - at(x, 6.30, 6.44, 'in')), dn = at(x, 6.28, 6.42, 'in'), PH = [[5.88, 0], [5.96, -0.05], [6.36, 1, 'io']], ph = kf(x, PH) * 2 * PI, spin = x > 5.89 && x < 6.36, let_ = win(x, 6.05, 6.23, 0.05); // x：这一串动作自己的钟
      const LEN = 1.9, GR = 0.44, hp = V(0.02 + 0.16 * at(x, 5.42, 5.70) + 0.27 * out, 1.02 + 0.09 * wt - 0.02 * hit(t, DG, 6) + 0.10 * out - 0.175 * dn + 0.012 * boing(t, STAMP, 30, 12), -0.44 - 0.02 * out), rock = spin ? kf(x, [[5.88, 0], [6.08, 78, 'io'], [6.20, -70, 'io'], [6.36, 0, 'out']]) * D : 0;
      w.arm('L', { p: [0.4, -0.2, 0.3] }).arm('L', { space: 'world', p: hp.clone().add(V(0, -0.03 * let_, 0)), grip: true, pole: [0.8, -0.7, -0.2], hand: 'grip' });
      const dirOf = (a) => V(sin(a) * 0.90, cos(a), sin(a) * 0.44).normalize(); // 转的平面朝镜头斜着：前半圈的梢头从画面右边冲着镜头过来，后半圈整个藏在他背后，离脑袋半米
      if (spin) { const d = dirOf(ph), ctr = hp.clone().add(V(0, 0.05 * let_, 0)); w.arm('L', { fingers: own(w, 'L', [cos(rock), -sin(rock), 0.35]), palm: own(w, 'L', [0.2, 0, 1]) }, win(x, 5.88, 6.36, 0.07)).hand('L', 'palm', let_).hold('staff', 'L', { mode: 'free', open: true, pos: ctr.addScaledVector(d, -GR * LEN), dir: d }); { const P = (q, l) => { const a = kf(q - Z, PH) * 2 * PI; return hp.clone().addScaledVector(dirOf(a), l); }; c.fx('slash', { tip: (q) => P(q, 1.04), root: (q) => P(q, 0.45), hold: 0.09, k: 0.10, col: 'azure', int: 1.5 }); } if (let_ < 0.05) w.hand('L', 'grip'); }
      else w.hold('staff', 'L', { grip: GR, aimW: [0.03 + 0.08 * wt, 1, 0.02] });
      { const k = hit(t, STAMP, 7) * at(t, STAMP - 0.01, STAMP + 0.08); w.hips([0, -0.055 * k, 0]).spine([5 * k, 0, 4 * k]).head({ roll: 9 * out + 3 * k, yaw: -5 * out, pitch: 5 * k }); }
      w.def.props.staff.userData.set({ hot: 0.12 + 0.7 * exp(-(t - DG) * 2.2) });
    }
    c.say(w, '悟空');
    // —— 光：殿里的光一层层灭，他身上这一束不灭
    c.rim({ col: 0xa8f4f4, int: 1.2 + 0.8 * nr + 3.0 * (1 - at(t, a1, a1 + 0.35)), p: 2.6 - 0.8 * (1 - at(t, a1, a1 + 0.35)) }).shadow([0, 0.9, 0], lerp(14, 1.6, at(t, a2, a3 + 0.6)));
    c.key({ col: [lerp(0.45, 0.78, nr), lerp(0.88, 0.95, nr), 1], int: lerp(3.4, 2.6, dark) }); const mid = at(t, a1, a1 + 0.6), fx0 = V(sin(az + 0.55) * 2.0, 1.75, cos(az + 0.55) * 2.0);
    const ant = 1 - at(t, a1, a1 + 0.35); // 远景里他只有一只蚂蚁大：整圈冷边交给材质的轮廓光（只吃侧边，不在正对镜头的金柱上落光斑），身后两盏灯各补一点
    c.light(0, [-1.5 + 0.8 * ant, 2.0 - 0.5 * ant, -0.6 + 1.2 * ant], 0xbff4f6, 7 * nr + 4.5 * ant).light(1, [0.45 + 0.45 * ant, 1.25 + 0.55 * ant, -0.75 + 1.0 * ant], ant > 0.5 ? 0xbff4f6 : 0xffe2a0, 1.3 * nr + 4 * ant).light(2, [lerp(1.3, fx0.x, nr), 1.7, lerp(1.6, fx0.z, nr)], 0xf6efe2, lerp(lerp(7.5 - 3 * at(t, OUT0, OUT1), 5.5, mid), 6.5, nr)); if (nr > 0.3) c.focus([0.05, 1.3, 0], 0.4 * nr);
    c.fx('motes', { pos: [0, 2, 2], area: [9, 5, 9], n: 200, k: 0.7 });
  },

  // ———————————————————————————————————————————————————————————————— 2-3　海飞了（10 秒）
  // 秒　　　　　谁在做什么　　　　　　　　　　　　　　　　　　　　　　　　　　　　观众看哪里
  // 0–0.9　　　没了柱子的海，整整齐齐，一声不响　　　　　　　　　　　　　　　　　海
  // 0.9　　　　鼓一个泡，然后像松了口气，散了　　　　　　　　　　　　　　　　　　海
  // 1.35–3.2　 一条鱼飘到镜头前：左看看，右看看，嘴一张一合，看镜头　　　　　　　鱼
  // 3.15–4.15　后拉。左边龙王四爪离地，尾巴徒劳勾着珊瑚；右边悟空在水球上倒着小碎步　两个人
  // 话1　　　　“你家海，飞了。”像告诉人家没关门。开口之前镜头已经凑到他脸上。鱼看他　　　　　悟空的脸
  // 5.45–　　　一顶凤翅紫金冠从上头晃晃悠悠漂下来，两根翎子一颤一颤　　　　　　　　冠
  // 5.95–6.70　悟空眼睛看着龙王，手自己伸上去，捞住，扣上。噗　　　　　　　　　　　那只手，然后他头顶
  // 6.75–6.9 　龙王看看他头上那顶，这才想起自己的也漂着　　　　　　　　　　　　　　龙王的眼珠
  // 话2“不碍事”　一边说一边伸爪把自己的珠冠按回去，微笑。右边的人和东西都停下来，只有翎子轻轻颤　龙王
  // 　 “飞着，好看。”　看着他头上那顶　　　　　　　　　　　　　　　　　　　　　　龙王
  // 7.3–9.4　　两个人中间，又漂过来一副金甲、红围巾，里头没有人　　　　　　　　　　甲
  // +0.22　　　悟空还是没看，手自己伸过去，揪住领子　　　　　　　　　　　　　　　　那只手
  // +0.36　　　龙王的胡子抖了一下。悟空咧嘴。停（下一镜他已经穿上了）　　　　　　　胡子
  '2-3': (t, u, c) => {
    const L0 = c.line(0), L1 = c.line(1), b0 = 0.9, pull = at(t, 3.15, 4.15, 'io');
    const REACH = L0.end + 0.02, GRAB = L0.end + 0.30, ON = L0.end + 0.79, REA = L1.end - 0.04, TAK = L1.end + 0.22, TW = L1.end + 0.36; // 伸手、捞住、扣上（都赶在他说完、龙王开口之前）、第二回伸手、又捞住一样、胡子
    const PR = L1.at + 0.08, q0 = clamp((t - ON + 0.12) / 0.55), calm = smooth(q0), step = t - 0.55 * (q0 ** 3 - q0 ** 4 / 2) - max(0, t - ON - 0.43); // 冠一扣上，他就站住了：龙王说话的时候右边不许有动静
    const HG = V(0.42 + 0.03 * t, 1.02 + 0.03 * sin(t), -1.4), push = at(t, 3.95, L0.end + 0.35, 'io') * 0.85 + 0.15 * at(t, L0.end + 0.35, 10, 'lin'), near_ = at(t, 3.75, L0.at + 0.12, 'io') * (1 - at(t, L0.end - 0.10, L0.end + 0.55, 'io')), LW = V(lerp(-1.34, -1.02, push), 0.02, 1.35), WK = V(lerp(1.26, 0.92, push), -0.42 + 0.02 * sin(t * 1.1), 1.35), bs = 0.62, by = WK.y - bs * 0.95;
    const CAM = mixCam({ p: [lerp(0, 0.04, pull), lerp(0.05, 0.42, pull) + 0.36 * push, lerp(2.6, 7.4, pull) - 0.5 * push], l: [lerp(-0.1, 0.0, pull), lerp(0.05, 0.42, pull) + 0.46 * push, -2], fov: lerp(36, 25.5, pull) - 9.3 * push }, { p: [0.22, 0.92, 6.5], l: [WK.x - 0.34, WK.y + 1.40, 1.35], fov: 15.5 }, near_); // 先看见全身和水球；他开口之前凑到他脸上；说完退出来，好看见那只手和那顶冠
    const a = at(t, 1.25, 1.95, 'out3'), b = at(t, 3.2, 4.4), f1 = scr(CAM, -0.10 - 0.34 * near_, -0.80 - 0.10 * push + 0.12 * near_, 5.2 - 0.6 * push - 0.5 * near_), fp = [lerp(lerp(2.6, 0.02, a), f1.x, b) + 0.05 * sin(t * 0.7) * (1 - 0.6 * b), lerp(lerp(-1.6, 0.03, a), f1.y, b) + 0.03 * sin(t * 0.9), lerp(lerp(-1.5, 0.15, a), f1.z, b)], fr = 0.6 - 0.16 * b - 0.10 * push - 0.08 * near_;
    c.set('longgong', { near: true, at: [-46, 10, -400], pillar: 0, jig: 0.02 * at(t, 0, b0, 'in') * (1 - at(t, b0 + 0.6, b0 + 1)), float: at(t, b0, 8.2, 'lin') ** 0.72, nearGo: at(t, 1.5, 5.4, 'lin'), treas: at(t, 2.4, 4.6, 'out'), seaTint: 0x33557c,
      fish: t > 1.2 ? { p: fp, r: fr } : null, hug: { p: HG.toArray(), rot: [0.25 + 0.1 * t, 0.6 + 0.16 * t, 0.3 + 0.07 * t], s: 0.62 },
      heroes: [[WK.x, by, WK.z, bs], [lerp(-1.9, -3.0, pull), lerp(0.9, 1.25, pull), 1.2, 0.26], [lerp(2.2, 2.95, pull), lerp(-0.9, -1.0, pull), lerp(0, 3.9, at(t, 3.3, 5.0, 'lin')), 0.36], [-2.6, -1.25, 2.9, 0.42], [2.95, 1.1, 1.2, 0.26], [1.75, 0.95, -0.6, 0.16]] });
    c.cam(CAM.p, CAM.l, CAM.fov); c.clip(0.1, 4000); c.focus([0, 0, lerp(0.4, 1.4, pull)], lerp(0.25, 0.22, pull)); c.hand(0.018, 0.35);
    // 鱼：左、右、嘴、镜头。拉开以后它也听着，谁说话看谁
    if (t > 1.2) {
      const y = c.actor('yu').scale(2.3 * fr).at(fp[0], fp[1] - 1.15 * fr + 0.02 * sin(t * 1.1), fp[2]).face(12); const e = (p, q) => at(t, p, q), yaw = 36 * e(1.72, 1.98) - 74 * e(2.24, 2.54) + 38 * e(2.86, 3.08), look = 26 * e(1.62, 1.74) - 52 * e(2.12, 2.24) + 26 * e(2.78, 2.9);
      const who = e(L0.at + 0.25, L0.at + 0.55) - 2 * e(L0.end + 0.35, L0.end + 0.65) + 2 * e(ON + 0.05, ON + 0.32) - e(TW + 0.25, TW + 0.5); // 1 看悟空，-1 看龙王，0 看镜头
      y.mood('困惑').expr({ wide: 0.35 + 0.35 * win(t, ON, ON + 0.8, 0.1), open: 0.10 + 0.20 * max(0, sin(t * 5.4)) ** 2, brow: 0.4 + 0.4 * e(2.9, 3.1), blink: max(blink(t, 2.1, 0.16), blink(t, 3.06, 0.14), blink(t, L0.end + 0.3), blink(t, TW + 0.5)) }).eyes({ yaw: look + 24 * who, pitch: -3 - 6 * Math.abs(who) }).head({ yaw: yaw + 30 * who, roll: 9 * e(1.8, 2.1) - 18 * e(2.4, 2.7) + 9 * e(2.9, 3.1) });
    }
    if (t > 2.9) { const x = c.actor('xiabing').scale(0.92).at(HG.x - 0.16, HG.y - 0.80, HG.z + 0.12).face(38).panic(t * 0.6, 0.6, { fork: [HG.x + 1.15, HG.y - 0.35 + 0.05 * sin(t), HG.z - 0.4], dir: [0.6, 0.7, 0.3] }).mood('慌'); for (const [q, dy, dz] of [['L', 0.10, 0.16], ['R', -0.08, 0.20]]) x.arm(q, { space: 'world', p: [HG.x + (q === 'L' ? 0.12 : -0.02), HG.y + dy, HG.z + dz], hand: 'grip' }, 1); x.head({ yaw: 24 * sin(t * 1.3), pitch: -6 }); }
    c.fx('yuqun', { center: [0.3, 0.3, -5.5], r: [2.6, 6.5], h: 1.7, n: 130, size: 0.17, speed: 0.8, burst: 0.35 * at(t, 1.0, 2.0) * (1 - at(t, 3, 6)), glow: 0.10 });
    if (t > 2.7) {
      const lw = c.actor('longwang'), w = wk(c), gu = c.actor('a2_guan');
      // —— 悟空：倒着小碎步，水球在脚底下滚；上身稳得像在自己家
      const st = step * 0.46, bal = 1 - 0.85 * calm; w.scale(1.18).at(WK).face(-38).pose('relaxed').walk(-st, { stride: 0.30, lift: 0.4, bounce: 0.5, arms: 0 }).lean([4 * sin(t * 3.3) * bal, 0, 5 * sin(t * 2.6) * bal], 0.6).floor(WK.y).hold('staff', 'L', { mode: 'hand', grip: 0.30, aim: [0.10, 0.42, -0.9] }).arm('L', { p: [0.14, -0.10, 0.44], pole: [0.8, -1, 0], hand: 'grip' }).arm('R', { p: [0.52, -0.62 + 0.04 * sin(t * 3.3) * bal, 0.30], pole: [1, -0.4, -0.3], hand: 'relax' });
      const lwEye = lw.at(LW.x, LW.y - 1.02, LW.z).face(lerp(36, 24, push)).floaty(t).flip([0, 0, lerp(-7, 30, at(t, 3.0, 9.8, 'io'))]).hook([-2.55, -0.55, 0.5], { t, r: 0.22, slack: 0.9 }).mood('强撑').point('eye').clone();
      w.gaze(lwEye.clone().add(V(0.25, 0, 0.45)), 1, { head: 0.62, chest: 0.05 }).mood('平静').expr({ smile: 0.35, brow: 0.35 }).mood('得意', at(t, TW + 0.1, TW + 0.45)); idle(w, t, 0.6, 7);
      // —— 冠：从画面上沿慢慢漂下来，漂到他手边
      const q = at(t, 5.38, GRAB, 'lin'), gp = V(WK.x - lerp(0.68, 0.50, q), lerp(2.42, 1.33, 1 - (1 - q) ** 1.6), lerp(1.35, 1.66, q)), rot = [10 * sin(t * 1.1) - 6, lerp(-46, 10, q), 22 * sin(t * 1.5 + 0.6) * (1 - 0.6 * q)];
      gu.free(gp.toArray(), rot, 1.32); const hold = at(t, GRAB + 0.06, ON, 'in'), arc = sin(PI * hold) * 0.27;
      if (hold > 0) { gu.wear(w, hold); if (hold < 1 && arc > 0) { /* 举过头顶再扣下来 */ gu.w.m.premultiply(new THREE.Matrix4().makeTranslation(-0.3 * arc, arc, 0.03)); gu.dirty = true; } }
      const on = t >= ON; if (on) { gu.wear(w, 1); w.hide('tuft', 'f_tuft'); }
      // 那只手：自己伸出去的。他从头到尾没看
      const rk = over(t, REACH, GRAB - REACH, 0.03) * (1 - at(t, ON + 0.05, ON + 0.36)); if (rk > 0) { const m = gu.rim(-0.13, -0.03, 0.03).add(V(on ? 0 : -0.3 * arc, on ? 0 : arc, 0)); w.arm('R', { space: 'world', p: m, grip: true, pole: [1, -0.5, 0.2], hand: t > GRAB - 0.05 ? 'grip' : 'claw' }, min(1, rk)); }
      w.head({ pitch: 7 * hit(t, ON, 9), roll: 3 * boing(t, ON, 16, 7) }); if (t > ON) w.squash(-0.03 * hit(t, ON, 10));
      // —— 龙王：微笑，按冠，微笑
      const pr = at(t, PR - 0.16, PR + 0.22), rl = at(t, PR + 0.62, PR + 1.12), lift = 0.24 * at(t, 3.4, L0.end + 0.1) * (1 - at(t, PR + 0.18, PR + 0.46)) + 0.07 * hit(t, PR + 0.02, 9) * at(t, PR - 0.10, PR + 0.02); lw.crown({ tilt: 24 * (lift / 0.24) + 4, lift, x: 0.4 * lift }); // 爪子先把它碰得一跳，再按回去
      lw.cuff('R', 0.72 * at(t, PR - 0.45, PR - 0.10) * (1 - 0.6 * at(t, PR + 0.75, PR + 1.3))).press(pr * (1 - rl), 'R', { p: [0.30, 1.30 + 1.6 * lift, 0.02], pole: [1, 0.35, -0.5], fingers: [-0.8, -0.35, 0.45], palm: [-0.25, -1, 0], hand: 'claw' });
      const see = at(t, GRAB - 0.05, GRAB + 0.15) - 0.8 * win(t, PR - 0.08, PR + 0.85, 0.14, 0.2), tg = lw.point('eye').clone().lerp(gu.rim(0, 0.05, 0), 1); const aw = at(t, ON - 0.3, PR + 0.5, 'io'); lw.head({ roll: -20 * aw, pitch: -7 * aw, yaw: -9 * aw }); for (const q of ['whiskL', 'whiskR']) lw.strand(q).shape({ lift: 34 + 5 * sin(t * 0.9) - 60 * boing(t, TW, 24, 6) }); lw.gaze(w.point('eye'), 1, { head: 0.5, chest: 0.05 }).gaze(tg, see, { head: 0.35, chest: 0 }).expr({ blink: max(blink(t, L0.at + 0.62), blink(t, ON + 0.12, 0.2)) }).expr({ smile: 1.05, brow: 1.0, browIn: 0.85 }, at(t, ON, ON + 0.2));
      lw.strand('beardS').shape({ lift: -34 - 10 * sin(t * 0.8) - 90 * boing(t, TW, 20, 6), curl: 40 * sin(t * 0.7) - 70 * boing(t, TW + 0.04, 20, 6), side: 10 * sin(t * 0.6) }).stiff(1 + 3 * win(t, TW - 0.02, TW + 0.6, 0.05, 0.2)); // 平时软，抖的那一下听使唤
      // —— 还是那只手：眼睛看着龙王，又从旁边漂过去的宝贝里捞住一副金甲。下一镜他就穿着它
      if (t > 7.2) {
        const jk = at(t, 7.3, TAK, 'lin'), q1 = 1 - (1 - jk) ** 1.5, tk = at(t, TAK, TAK + 0.35, 'io'), J = c.actor('a2_jia').scale(1.12).at(lerp(-0.28, WK.x - 0.66, q1) + 0.05 * tk, lerp(1.05, -0.62, q1) + 0.05 * tk, lerp(-0.6, 1.28, q1)).face(lerp(-30, 16, q1)).pose('neutral').arm('LR', { p: [0.62, -0.42 + 0.08 * sin(t * 1.2), 0.30], pole: [0.8, -0.4, -0.4], hand: 'relax' }).flip([6 * sin(t * 0.9), 0, lerp(34, -9, q1) - 6 * boing(t, TAK, 13, 5)]).alive(0); void J;
        const nk = J.point('neck').clone().add(V(0.10, 0.03, 0.05)), r2 = over(t, REA, TAK - REA, 0.03); if (r2 > 0) w.arm('R', { space: 'world', p: nk, grip: true, pole: [1, -0.6, 0], hand: t > TAK - 0.05 ? 'grip' : 'claw' }, min(1, r2));
      }
      c.say(lw, '龙王'); c.say(w, '悟空'); if (t < 5.42) gu.hide('guan', 'zhu', 'lingL', 'lingR');
    }
    near23(c, pull); if (pull > 0) c.light(2, [-0.9, 0.9, 3.4], 0xd8f0ee, 5.5 * pull).light(3, [0.5, 0.9, 3.7], 0xf4ead8, 4.5 * pull);
  },

  // ———————————————————————————————————————————————————————————————— 2-4　够得着天（6.6 秒）
  // 秒　　　　　谁在做什么　　　　　　　　　　　　　　　　　　　　　　　　　　　　观众看哪里
  // 0–0.50　　 刚穿上：一手扶棍，一手拽住护心镜往下扯两下，低头看看自己；龙王在身后按着自己那顶冠，笑着　他身上
  // 0.45–0.86　满意，抬头，眼睛先上去　　　　　　　　　　　　　　　　　　　　　　　棍梢
  // 0.86　　　 窜。镜头被它拽上去　　　　　　　　　　　　　　　　　　　　　　　　　棍尖那点亮
  // 0.86–2.6　 水珠、星云、星线，越来越快，越来越白　　　　　　　　　　　　　　　　正中
  // 2.85　　　 冲出云海：正午　　　　　　　　　　　　　　　　　　　　　　　　　　　一座托在光里的城
  // 3.35–5.0　 全貌。停住，让人看够：一圈套一圈，鹤、天舟，都是米粒。一根棍子也看不见　　城
  // 5.0　　　　切到城底下。静。云海里冒出一根针，不紧不慢往上　　　　　　　　　　　针尖
  // 5.72　　　 轻轻一顶。整座城极轻地一颤，掉几片瓦；跟前几艘天舟像浮标一样起伏　　那一点，然后船
  // 6.6　　　　碎屑一散开，切走　　　　　　　　　　　　　　　　　　　　　　　　　　
  '2-4': (t, u, c) => {
    const BR = 2.85, CUT = 5.0, HIT = 5.72, GO = 0.86, now = t, KN = [0.15, 0.36];
    if (t < BR) {
      t = t < GO ? 0.42 * (t / GO) : 0.42 + (t - GO) * (2.48 / (BR - GO)); // 冲天这一段按自己的钟走：起跳前多留一口气给新行头，后面照旧越窜越快
      const W = [1.62, -0.35, 1.1], X = [W[0] - 0.34, W[2] + 0.18], x = max(0, t - 0.42), y = 1.45 + 7 * x + 150 * x ** 2.6, sp = clamp((t - 0.42) / 1.5), e = sp * sp, rad = lerp(0.032, 0.17, at(t, 0.38, 1.7, 'io'));
      c.set('longgong', { near: true, at: [-46, 10, -400], pillar: 0, float: 1, treas: 1 - at(t, 1.2, 1.4), nearGo: 1, column: 1, columnAt: [X[0], 0, X[1]], climb: t > 0.7 ? { at: X, y, k: at(t, 0.7, 1.4), stretch: 1 + 60 * e, neb: 0.75 } : null, glowAt: [X[0], y, X[1], 0.6], heroes: [[W[0], W[1] - 0.58, W[2], 0.62]],
        rush: { at: X, y0: W[1] - 0.3, y1: y, r: rad, scroll: -(1.5 * x + 26 * x ** 2.2), sp: at(t, 0.5, 1.8), k: at(t, 0.42, 0.9) }, lance: { a: [X[0] + 46, y - 8 - 10, X[1] + 400], b: [X[0] + 46, y - 10, X[1] + 400], w: rad * 0.8, k: 0.62 * at(t, 0.26, 0.5), halo: lerp(1.7, 6, at(t, 0.40, 0.95)), fade: [0.95, 0], tip: 3, speed: 9, soft: lerp(1, 0.25, at(t, 0.8, 1.4)) } }); // 棍子刚亮时晕只有棍那么宽，窜起来才散开；末端是圆的，不露片子的直边
      const az = lerp(0.02, 1.9, at(t, 0, 3, 'lin')), op = 1 - at(t, 0.20, 0.44), d = kf(t, [[0, 2.15], [0.2, 2.12], [0.45, 2.4], [1.2, 1.9], [2.9, 2.3]]), lag = kf(t, [[0, 1.0], [0.5, 1.6], [1.5, 13], [2.9, 20]]), cy = max(y - lag, 0.35 + 0.5 * t);
      c.cam([X[0] + sin(az) * d + 0.12 * op, cy + 0.55 * op, X[1] + cos(az) * d], [X[0] - cos(az) * 0.5 * sp + 0.20 * op, cy + 0.10 * op + lerp(0.52 + 1.2 * at(t, 0.3, 0.7), 4.6, sp), X[1] + sin(az) * 0.5 * sp], lerp(44, 66, sp), lerp(0, 0.42, sp)); c.clip(0.1, 6000); c.shake(0.05 * hit(t, 0.44, 5) + 0.03 * sp); c.post({ radial: 0.05 * sp, mblur: lerp(0.6, 0, at(t, 0.8, 1.1)), bloom: 0.62 });
      if (t < 1.2) { // 龙宫给的这一身：低头瞧瞧，扯扯护腕，抬头
        const w = wk(c, '3-2').scale(1.18).at(...W).face(-6).pose('relaxed').floor(W[1]), g = lerp(0.98, 1.22, at(now, 0.62, GO)), fit = 1 - at(now, 0.50, 0.70), kz = KN.reduce((q, a) => q + win(now, a - 0.08, a + 0.09, 0.08), 0), up = at(now, 0.40, 0.62);
        w.arm('R', { space: 'world', p: [X[0], W[1] + g, X[1]], pole: [1, -0.7, -0.3], fingers: [0.15, 0.05, 1], palm: [-1, 0, 0.12], hand: 'grip', grip: true }); const cp = w.point('chestF').clone(); // 棍子在掌心里，五指合拢
        w.arm('L', { space: 'world', p: cp.clone().add(V(0.13, -0.03 - 0.03 * (1 - kz), 0.10 + 0.075 * (1 - kz))), pole: [1, -0.5, 0.2], fingers: own(w, 'L', [-0.75, 0.35, -0.35]), palm: own(w, 'L', [-0.35, -0.2, -1]), hand: 'fist' }, fit).spine([5 * fit - 2 * up, 0, 0]);
        w.mood('得意', 0.75).expr({ lid: 0.05, smile: 0.9, brow: 0.35 * fit }, 0.8).gaze(cp.clone().add(V(0, -0.02, 0.10)), 1, { head: 0.42 }).gaze([X[0] + 0.15, 3.6, X[1] + 1.5], up, { head: 0.42, chest: 0 }).expr({ lid: 0, wide: 0.35 }, up).head({ roll: 6 * fit }).expr({ blink: 0 }).alive({ blink: 0 }); c.focus(w.point('eye'), 0.12); // 抬头这一下眼睛睁着往上看，不许眨
        // 身后远一点：龙王还端着笑，一只爪子按着自己那顶
        const lw = c.actor('longwang'); lw.at(X[0] - 1.55, -0.95, X[1] - 2.3).face(34).floaty(t + 9).flip([0, 0, 14]).drift(t + 9).mood('强撑').crown({ tilt: 6 }).cuff('R', 1).press(1, 'R', { p: [0.30, 1.30, 0.02], pole: [1, 0.35, -0.5], fingers: [-0.8, -0.35, 0.45], palm: [-0.25, -1, 0], hand: 'claw' }).gaze(w.point('eye'), 1, { head: 0.4 }).alive({ blink: 0 });
      }
      near23(c, 0.45); c.light(2, [X[0] + 0.5, min(y, cy + 6) - 0.5, X[1] + 0.8], 0xffdf9a, 5); c.fx('motes', { pos: [X[0], cy + 3, X[1]], area: [10, 14, 10], n: 160, k: 0.8 });
      c.fade(at(t, 2.45, 2.9, 'in'), [1, 0.96, 0.88]); return;
    }
    const low = t >= CUT, s = c.set('tianting', { mode: 'city', rod: low ? 1 : 0, tip: low ? lerp(-690, BOTTOM[1], at(t, CUT - 0.05, HIT, 'out')) : -900, rodR: 3.6, tap: t - HIT, tapAmp: 4.5, debris: 0.3 }); // 全貌里没有棍子；它只在城底下露一次面
    c.clip(4, 14000); c.shadow([0, 60, 0], 1250); c.vol('sea', SEA);
    if (!low) {
      // 冲出来的惯性：先快后慢，一直到看得见整座城
      const x = t - BR, o = 2.9 + 0.93 * (1 - exp(-x * 4.2)) + 0.115 * x, k = at(o, 2.78, 4.55, 'out3'), cam = { p: [lerp(70, 235, k), lerp(-455, 330, at(o, 2.9, 4.4, 'out')), lerp(640, 1660, k)], l: [0, lerp(-150, 66, at(o, 2.9, 4.2, 'io')), 0], fov: lerp(58, 43, k) }; // o：半秒冲到看得见整座城的地方，然后几乎停住，只留一点点余速
      c.cam(cam.p, cam.l, cam.fov, 0.10 * (1 - k));
      const A = { p: [150, 60, 1250], l: [0, -30, 0], fov: 46 }, W = (x, y, d) => scr(A, x, y, d).toArray(); c.vol('puff', { ...PUFF, e0: [...W(-0.95, -0.55, 250), 60], e1: [...W(1.0, 0.1, 270), 62], e2: [...W(0.62, -0.95, 220), 46], e3: [...W(-0.8, 0.85, 310), 60] });
      const E = { p: [235, 330, 1660], l: [0, 66, 0], fov: 43 }; c.set('tianting', { cranes: { c: scr(E, -0.45, 0.55, 190).toArray(), dir: [-1, -0.3], s: 3.4, spread: 46, speed: 11 } });
      c.fade(1 - at(t, BR, BR + 0.55, 'out'), [1, 0.96, 0.88]); c.shake(1.2 * hit(t, BR, 3)); return;
    }
    // 城底下：机位钉死。上面压着一整座城，下面是云，中间一根针
    const B = { p: [128, -452, 560], l: [6, -372, 0], fov: 40 }; c.cam(B.p, B.l, B.fov); c.hand(0.25, 0.25); c.shake(0.35 * hit(t, HIT, 5));
    const q = (x, y, d, sz, yaw) => [...scr(B, x, y, d).toArray(), sz, yaw], items = [q(-0.62, -0.30, 150, 0.95, 62), q(0.66, 0.02, 230, 1.0, -58), q(-0.26, -0.52, 330, 1.0, 100), q(0.36, -0.44, 420, 1.1, -80)], dl = [0.16, 0.24, 0.30, 0.38];
    const wave = (i) => { let v = 0; for (const [h, g] of [[HIT, 1]]) { const x = t - h - dl[i]; if (x > 0) v += g * sin(x * 5.2) * exp(-x * 1.0) * min(1, x * 6); } return v; };
    c.fx('a2_zhou', { from: s, items, bob: (i) => 0.5 * sin(t * 0.9 + i * 2) + 7.5 * wave(i) * items[i][3], roll: (i) => 7 * wave(i) });
    const W = (x, y, d) => scr(B, x, y, d).toArray(); c.vol('puff', { ...PUFF, e0: [...W(-1.0, -1.0, 260), 58], e1: [...W(1.05, -0.95, 300), 66], e2: [...W(0.55, -1.25, 280), 46], e3: [...W(-0.5, -1.3, 300), 46] });
  },
};
/** 2-1 夹在两张鼻尖中间、不紧不慢往上升的那一颗气泡：每两句话之间升一颗，手指出来以后不再升 */
function bub21(t, L) { for (const [a, r] of [[3.10, 0.042], [L[0].end + 0.1, 0.034]]) { const u = (t - a) / 2.2; if (u > 0 && u < 1) return [-0.075 + 0.012 * sin(t * 3.1), 1.45 + 0.95 * u, 30.16, r * min(1, u * 8) * (1 + 0.15 * u)]; } return null; }
