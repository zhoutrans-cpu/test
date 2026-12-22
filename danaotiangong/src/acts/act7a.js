// 第七幕（上）　没主的灯：7-1、7-2。几乎没有音乐，每一次停顿都是台词
import * as THREE from 'three';
import { V, at, kf, hit, win, lerp, clamp, smooth, wob } from '../lib/util.js';
import { pullBack } from '../sets/lingxiao.js';
import '../sets/pantao.js';
import { defineFx } from '../engine/registry.js';
import { fx } from '../engine/mat.js';
import '../fx/index.js';
import '../cast/wukong.js';
import '../cast/rulai.js';
import { wk, idle, blink, cv, mixCam, bareHands } from './common.js';

/** 小村屋顶上的一缕炊烟：越往上越散、越歪。{ p 烟囱口, h 高, w 顶上的宽, k, seed } */
defineFx('a7_yan', () => {
  const m = fx({ add: false, side: THREE.DoubleSide, uniforms: { uA: { value: new THREE.Vector4() }, uW: { value: new THREE.Vector2() } }, vdecl: 'uniform vec4 uA; uniform vec2 uW; varying float vY;', decl: 'uniform vec2 uW; varying float vY;',
    vs: '{ float y=uv.y; vY=y; vec3 q=uA.xyz+vec3(uA.w*(.16*sin(y*5.-uTime*.5+uW.y)*y+.22*y*y),uA.w*y,0.); vec3 v=cameraPosition-q; vec3 sd=normalize(vec3(v.z,0.,-v.x)+vec3(1e-5,0.,0.)); p=q+sd*(uv.x-.5)*2.*uW.x*(.18+.82*y); }',
    fs: 'float x=(vUv.x-.5)*2.; float n=fbm3(vec3(x*1.6+uW.y,vY*4.-uTime*.35,uW.y)); float e=1.-x*x; a=smoothstep(.0,.8,e*(.45+n))*smoothstep(0.,.05,vY)*pow(1.-vY,1.3)*.75; col=mix(vec3(.95,.86,.70),vec3(.42,.50,.66),vY);' }), q = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 1, 30), m); q.frustumCulled = false; q.renderOrder = 7;
  return { root: q, set({ p, h = 0.5, w = 0.06, k = 1, seed = 0 }) { m.uniforms.uA.value.set(p.x, p.y, p.z, h); m.uniforms.uW.value.set(w, seed * 7.3); m.uniforms.uK.value = k; } };
});

const COLD = 0xbcd2ff, WARM = 0xfff0cf;
const wu = (c) => bareHands(wk(c));

export default {
  // 7-1　那不是夜空，是一张脸。7.5 秒
  //  0–1.6      悟空坐在窗沿，脚悬着，轻轻晃。侧背近景。身后满天的星，好像有几颗挪了挪   他的侧脸
  //  1.6–2.8    “你找什么？”像邻居隔着墙问话。他没有回头，脚停了，耳朵动了一下；星星聚成一道弧，像眉   耳朵，然后是那道弧
  //  3.2–4.8    “一盏没主的灯。”还是看着外头答                                    嘴和侧脸
  //  4.8–5.2    静。星光慢慢勾出眼睑
  //  5.2–7.5    切到殿里往后退：圆窗里嵌着一张大得装不下的脸，垂着眼；他是窗沿上一个小黑点。“找到了，归你。”
  //  （镜头够长——说完还有两秒以上——才一路退出殿门，看见整座殿像一只小灯笼；不够就停在殿里，不赶）
  '7-1': (t, u, c) => {
    const a = c.line(0), b = c.line(1), d = c.line(2), cutT = b.end + 0.38, B = t >= cutT;
    const room = c.dur > d.end + 2.2, k = !B ? 0 : room ? kf(t, [[cutT, 0.30], [d.end + 0.2, 0.46, 'io'], [c.dur + 0.3, 1, 'io']]) : lerp(0.30, 0.56, at(t, cutT, c.dur + 0.5, 'io')), v = pullBack(k), z = B ? v.p[2] : -21, out = at(z, 26, 60), form = B ? lerp(0.80, 1, at(t, cutT, d.end + 0.4)) : kf(t, [[-1, 0.02], [a.at, 0.16, 'lin'], [b.at, 0.50, 'lin'], [cutT, 0.80, 'lin']]);
    const s = c.set('lingxiao', { broken: 1, flow: 1, seatLamp: 0, dark: 1, cut: 1, roof: z > 24 ? 1 : 0, lantern: 1, zhi: 1, tao: { cone: 0.4 * (1 - out), p: [0.58, 3.98, -22.83] }, tree: B ? 0 : 1 - at(t, 0.3, a.end), treeK: B ? 0 : 1 - at(t, 0.3, b.at), home: B ? 0 : 1 - at(t, 0.3, b.at) }), A = s.anchors, W = A.sill;
    const w = wu(c).at(W.x, W.y, W.z).turn(180).pose('sit'), sw = 9 * (1 - at(t, a.at + 0.1, a.at + 0.6)) + 3 * at(t, b.end + 0.2, b.end + 1.2); w.head({ pitch: 6, yaw: -20 }).eyes({ yaw: -6, pitch: 4 }).mood('平静'); idle(w, t, 0.5); for (const h of 'LR') w.arm(h, { p: [0.25, -0.50, 0.02], space: 'chest', pole: [0.6, -0.1, -1], fingers: [0.3, -0.3, 1], palm: [0, -1, 0], hand: 'relax' }); // 两手撑着窗沿
    w.ears({ L: 0, R: 14 * win(t, a.at + 0.35, a.end + 0.5, 0.14) }).expr({ blink: Math.max(blink(t, a.end + 0.12, 0.2), blink(t, b.end + 0.5, 0.2)) }); c.say(w, '悟空');
    c.key({ int: 0.12 * (1 - 0.75 * out) }); c.look({ env: { k: 0.12 } }, out); c.shadow([0, 3, -21], 4); c.fill({ dir: [-0.4, 0.5, 1], col: 0x7f9ad8, int: 0.30 * (1 - out) });
    if (!B) {
      cv(c, mixCam({ p: [2.45, 3.12, -21.95], l: [0.0, 3.14, -22.85], fov: 43 }, { p: [1.74, 3.52, -22.02], l: [0.0, 3.56, -22.90], fov: 35 }, at(t, -0.2, b.at + 0.2))); // 先看见悬着的脚，再推到他答话的嘴 c.clip(0.1, 9000); c.focus(w.point('eye'), 0.25);
      c.rim({ col: COLD, int: 2.6, dir: [0.4, 0.4, -1], p: 2.0 }); c.light(0, A.tao.clone().add(V(-0.05, 0.05, 0.12)), WARM, 2.6, 5); c.light(2, [1.6, 3.9, -24.2], 0xa9c0ff, 5, 7);
      c.fx('rulai', { at: [-1500, 290, -700], scale: 1000, rot: [4, 65, 0], form, eyes: 0.25, k: 0.85, sky: 1 });
    } else {
      c.cam(v.p, v.l, v.fov); c.clip(0.3, 9000); c.light(0, A.tao, WARM, 6, 14); c.light(1, [0, 22, -5.5], 0xffdca8, 5 * out, 34); c.rim({ col: COLD, int: 2.6 * (1 - 0.8 * out), dir: [0.1, 0.5, -1], p: 2.0 });
      if (z < 26) c.fx('motes', { pos: [0, 5, -6], area: [16, 9, 30], n: 260, colors: [0xcfdcff, 0xe8ecff, 0xcfdcff], int: 0.9 });
      c.fx('rulai', { at: [lerp(-40, -590, out), lerp(150, 285, out), -1500], scale: lerp(900, 1040, out), rot: [lerp(0, 10, out), lerp(0, 16, out), 2], form, eyes: 0.3 + 0.25 * at(t, d.at - 0.2, d.end), k: lerp(0.7, 1, out) });
    }
  },

  // 7-2　三次冲，三次停，三次缩手。7.5 秒，没有一句话
  //  0–0.8      冲：星光拉成长线
  //  0.8–1.95   停。小村，屋顶冒着烟。手已经伸到灯边了，看见了，停住，缩回来，在裤子上擦了擦
  //  2.45–3.85  停，久一点。石头上独坐的一只鸟，仰头晒着。手伸了一半，慢慢收回来
  //  4.35–6.1   停得最久。一株刚冒头的草。手背在身后没动。他凑近，影子落在草上，草暗了；他赶紧往旁边让，草又亮了
  //  6.1–7.5    倒着退出去，眼睛没离开它，怕挡了它的光。镜头不动，画面里只剩那株草
  '7-2': (t, u, c) => {
    const D = [[0, 0.8], [1.95, 2.45], [3.85, 4.35]], i = t < D[1][0] ? 0 : t < D[2][0] ? 1 : 2, q = clamp((t - D[i][0]) / (D[i][1] - D[i][0])), k = 1 - Math.pow(1 - q, 4), x = t - D[i][1], spd = q < 1 ? (1 - q) ** 1.5 : 0, end = i < 2 ? D[i + 1][0] : 99, leave = i < 2 ? at(t, end - 0.20, end, 'in') : 0, away = i === 2 ? at(t, 6.1, 8.1, 'io') : 0;
    const shade = i === 2 ? at(t, D[2][1] + 0.35, D[2][1] + 0.85) * (1 - at(t, D[2][1] + 1.15, D[2][1] + 1.65)) : 0;
    const s = c.set('pantao', { visit: {}, near: false, far: 0.6, dash: 0 }), A = s.anchors, K = s.cams['7-2'], Z = A.visit[i], G = A.visitWorld[i], cam = i ? K[i] : { p: Z.clone().add(V(0.95, -0.85, 4.05)).toArray(), l: Z.clone().add(V(-0.16, -1.13, 0)).toArray(), fov: 44 };
    const dir = V(-0.92, 0.28, 0.2).normalize(), off = dir.clone().multiplyScalar(-60 * (1 - k)); s.set({ dash: Math.max(spd, 0.9 * leave), dashDir: dir, dashAt: V(...cam.p).add(off) }, c); s.visit?.W?.set({ each: (j) => (j === 2 ? 1 - 0.78 * shade : 1) });
    c.cam(V(...cam.p).add(off), V(...cam.l).add(off), cam.fov + 14 * spd); c.clip(0.05, 4000); if (spd > 0.02) c.post({ mblur: 0.06, radial: 0.1 * spd });
    const lag = 1 - Math.pow(1 - clamp(q * 1.06), 5), P = Z.clone().add(V(...K.stand[i])).add(dir.clone().multiplyScalar(-46 * (1 - lag) + 30 * leave)), aside = i === 2 ? at(t, D[2][1] + 1.1, D[2][1] + 1.7) : 0;
    if (i === 0) P.add(V(0.12, -0.22, 0.1)); if (i === 2) P.add(V(-0.16 * aside - 1.5 * away, 0.7 * away * away, -0.1 * aside - 2.6 * away)); // 让开光；再倒着退出去
    const w = wu(c).at(P).face([Z.x + (i === 1 ? 0.5 : 0), 0, Z.z + (i === 1 ? 1.2 : 0)]).pose(i === 2 ? 'squat' : 'stand'); if (i < 2) w.pose('float', [0.6, 0.35][i]); w.pose('fly', Math.max(spd, leave)); if (away > 0) w.pose('float', at(away, 0.15, 0.7)); w.mood('平静').expr({ browIn: 0.5, squint: 0.15 }, 0.8);
    if (i === 0) [[-0.22, 0.10, 0.12], [0.16, 0.14, -0.10], [0.42, 0.09, 0.16]].forEach((o, j) => c.fx('a7_yan', { key: 'yan' + j, p: G.clone().add(V(...o)), h: 0.62 + 0.14 * j, w: 0.07, seed: j, k: 1 - spd })); // 有人在做饭
    if (i === 1) w.lean([7 * at(x, 0.1, 0.55), 0, -3]);
    // 三次伸手：第一次已经快碰到了；第二次伸到一半；第三次没有伸
    const wipe = (p0, n) => { const y = Math.sin((x - p0) * Math.PI * 2 * 2.6) * win(x, p0, p0 + n, 0.1); return { p: [0.16, -0.60 + 0.055 * y, 0.17], space: 'chest', pole: [1, -0.2, -0.8], fingers: [0, -1, 0.15], palm: [-0.8, 0, -0.6], hand: 'relax' }; };
    if (i === 0) { const r = at(x, -0.25, 0.05, 'out') * (1 - at(x, 0.36, 0.62)); w.arm('L', { p: Z.clone().add(V(-0.13, -0.05, 0.03)), space: 'world', pole: [1, -0.6, 0], fingers: [0.1, 0.2, 1], palm: [-1, 0, 0.1], hand: 'open' }, r); w.arm('L', wipe(0.62, 0.5), at(x, 0.42, 0.64)); w.gaze(Z, 1 - at(x, 0.12, 0.26)).gaze(G, at(x, 0.12, 0.26)); w.expr({ blink: blink(x, 0.3) }); }
    if (i === 1) { const r = at(x, 0.12, 0.5) * (1 - at(x, 0.72, 1.12)); w.arm('L', { p: G.clone().add(V(-0.20, 0.36, -0.05)), space: 'world', pole: [1, -0.7, 0], fingers: [0.2, 0.1, 1], palm: [-0.3, -0.9, 0.2], hand: 'open' }, 0.8 * r); w.arm('L', wipe(1.02, 0.45), at(x, 0.82, 1.06)); w.gaze(G.clone().add(V(0, 0.15, 0))); w.expr({ smile: 0.25 * at(x, 0.3, 0.7), blink: blink(x, 0.62) }); }
    if (i === 2) { w.gaze(G.clone().add(V(0, 0.12, 0))); w.head({ yaw: 0, pitch: 0, roll: -7 * aside }); w.expr({ smile: 0.3 * at(x, 0.25, 0.7) * (1 - 0.8 * shade) + 0.3 * aside, wide: 0.5 * shade, blink: Math.max(blink(x, 0.95), blink(x, 2.2, 0.25)) }); for (const s of 'LR') w.arm(s, { p: [0.04, -0.40, 0.36], space: 'chest', pole: [0.5, -1, -0.2], fingers: [-0.7, -0.5, 0.4], palm: [0, -0.6, -0.8], hand: 'relax' }, 1 - at(away, 0.1, 0.6)); } // 两手抱着膝，没有伸
    c.light(0, Z.clone().add(V(0.05, -0.05, 0.35)), [0xffe8b8, 0xbfe4ff, 0xffd0dc][i], 1.5 * (1 - spd), 4); c.fill({ int: 0.8 }); c.rim({ int: 1.5 }); c.shadow([P.x, P.y + 0.6, P.z], 2.4); c.focus(w.point('head'), [0.12, 0.15, 0.2][i]); c.light(2, w.point('head').clone().add(V(0.6, 0.25, 0.9)), 0xffe9c8, [3, 2.2, 1.7][i] * (1 - spd), 3);
  },
};
