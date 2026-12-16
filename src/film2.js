// 导演（大闹天空）：每个镜头是一个关于时间的纯函数 run(t, u)。
// t = 镜头内秒数，u = 0..1 进度。每帧先 W.reset()，所以时间轴可以任意拖动。
import * as THREE from 'three';
import { TAU, V, lerp, smooth, easeOut, easeIn, easeInOut, ramp, sramp, win, mix3, hash } from './util.js';
import { col, aim } from './base.js';
import { POSE } from './cast.js';
import { STAGE } from './world2.js';
import { PEAK, PIN, HALL, FURN, XUN, BURY, SEAL } from './sets2.js';
import { shotAt } from './script2.js';
import { createCore, blendPose, P, bez } from './director.js';

const { STB, GAR, FE, TU, AL } = STAGE;
const at = (base) => (x, y, z) => P(base, x, y, z);
const HG = at(PEAK), HA = at(HALL), GA = at(GAR), FEp = at(FE), TUp = at(TU), ALp = at(AL), BU = at(BURY);
const PC = V(0, -300, 0); // 花果山星体的球心
const yawTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
const NS = { staff: null };

const NEB = {
  void: ['#1a2a6c', '#4a1d6a', 0.5],
  dawn: ['#1c5a6a', '#b0507a', 0.7],
  sea: ['#06344a', '#0a6a6a', 0.9],
  heaven: ['#27408f', '#d9a04a', 0.8],
  peach: ['#7a2a5a', '#e08a70', 0.8],
  war: ['#5a1a14', '#3a1d5a', 0.6],
  storm: ['#141a3a', '#3a2a5a', 0.5],
  fire: ['#7a1a05', '#e0701a', 0.8],
  dark: ['#000000', '#000000', 0],
  chase: ['#1b2f7a', '#6a3fb0', 0.8],
  gold: ['#a8701a', '#e2b657', 0.95],
  edge: ['#0a4a3a', '#1a6a7a', 0.75],
  stone: ['#1a2233', '#3a2a4a', 0.45],
  home: ['#124a5a', '#a8701a', 0.8],
};
const LOOK_DEF = { neb: 'void', nebK: null, stars: 0.9, key: ['#fff1dc', 2.4], rim: ['#ffb060', 1.5], hemi: 0.4, bloom: 0.65 };
const LK = {
  dawn: { neb: 'dawn', key: ['#fff1dc', 2.3], rim: ['#5ad8c0', 1.5] },
  sea: { neb: 'sea', stars: 0.12, key: ['#bfe8ff', 1.9], rim: ['#3ad0c0', 1.7], hemi: 0.55 },
  heaven: { neb: 'heaven', stars: 0.5, key: ['#fff4dc', 2.5], rim: ['#ffc060', 1.6], hemi: 0.6, bloom: 0.7 },
  peach: { neb: 'peach', stars: 0.4, key: ['#fff0e0', 2.4], rim: ['#ff9ab0', 1.5], hemi: 0.6 },
  war: { neb: 'war', stars: 0.8, key: ['#ffe9d0', 2.3], rim: ['#ff5a2a', 1.8] },
  storm: { neb: 'storm', stars: 0.3, key: ['#cfd8ff', 1.8], rim: ['#6a8aff', 1.6], hemi: 0.35 },
  gold: { neb: 'gold', stars: 0.25, key: ['#ffe2a8', 2.2], rim: ['#ffb040', 2.4], hemi: 0.6, bloom: 0.8 },
};
const SEATED = { armL: [1.15, 0.3, 1.1], armR: [1.15, 0.3, 1.1], legL: [1.5, 0.15, 1.5], legR: [1.5, 0.15, 1.5] };
const DUEL = (s, sw) => ({ armL: [1.2, 0.4, 0.6], armR: [1.4, 0.2, 0.5], legL: [0.3, 0.3, 0.4], legR: [-0.3, 0.3, 0.2], torso: [0.15, 0, 0], staff: { pos: [-0.2, 0.95, 0.75], rot: [0.5, 0, s * sw * 1.25], len: 1.15 } });

export function createDirector(W, camera) {
  const core = createCore(W, camera, NEB, LOOK_DEF), { c, out, finish } = core;
  const tmpQ = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0);
  const fx = W.fx;
  let T = 0;

  Object.assign(c, {
    /** 摆一位天将 */
    god(obj, pos, yaw, pose, over, scale) { const g = c.put(obj, pos, yaw, scale); obj.pose(pose, over); return g; },
    /** 悟空仰面躺着，头朝 yaw 所指的方向 */
    lie(pos, yaw, pose, over) {
      const g = W.wk.g; g.visible = true; g.position.copy(pos);
      g.quaternion.setFromAxisAngle(Y, yaw).multiply(tmpQ.setFromAxisAngle(X, -Math.PI / 2));
      W.wk.pose(pose, over);
    },
    /** 悟空和云一起放大（远景里免得看不见） */
    big(s) { W.wk.g.scale.setScalar(s); W.cloud.g.scale.setScalar(s); W.cloud.g.position.y = W.wk.g.position.y - 1.02 * s; },
  });

  // ── 成群的布置 ──
  const fleet = (n, fn) => { W.groups.fleet.visible = true; W.fleet.set((i, o) => (i < n ? fn(i, o) : false)); };
  /** 天穹上的十万天兵 */
  const skyFleet = (t, grow = 1) => fleet(320, (i, o) => {
    if (i / 320 >= grow) return false;
    const h1 = hash(i), h2 = hash(i + 50), h3 = hash(i + 99);
    const yy = -0.25 + 1.2 * h1, a = h2 * TAU + t * 0.015, rad = 440 + h3 * 150, q = Math.sqrt(Math.max(0, 1 - yy * yy));
    o.position.set(q * Math.cos(a) * rad, PC.y + yy * rad, q * Math.sin(a) * rad);
    o.lookAt(PC); o.scale.setScalar(4 + h3 * 3);
  });
  const netOn = (k = 1) => { c.put(W.net, PC, 0, 432); W.net.st.on = k; };
  const banner = (k = 1) => { c.put(W.banner, HG(-3.6, 0, -2.2), 0.35); W.banner.st.unfurl = k; };
  /** 凌霄殿两厢的仪仗 */
  const court = (t) => fleet(12, (i, o) => {
    const s = i % 2 ? 1 : -1, k = i >> 1;
    o.position.set(HALL.x + 25 * s, HALL.y + 7 + Math.sin(t * 1.2 + i) * 0.4, HALL.z - 30 + k * 18);
    o.rotation.y = -s * Math.PI / 2; o.scale.setScalar(1.6);
  });
  /** 天马奔成一圈；flee > 0 时四散 */
  const herd = (t, C, w, flee = 0) => {
    W.groups.horses.visible = true;
    W.horses.set((i, o) => {
      const h1 = hash(i), h2 = hash(i + 50);
      const r = (i === 0 ? 36 : 30 + h1 * 22) + flee * (40 + h2 * 110);
      const a = i === 0 ? -t * w : i * 2.399 - t * w * (0.8 + h1 * 0.4);
      const y = i === 0 ? Math.sin(t * 6) * 0.5 : (h2 - 0.5) * 12 + Math.sin(t * 6 + i) * 0.5;
      o.position.set(C.x + Math.cos(a) * r, C.y + y + flee * (h1 - 0.3) * 40, C.z + Math.sin(a) * r);
      o.rotation.set(Math.sin(t * 8 + i) * 0.1, Math.atan2(Math.sin(a), -Math.cos(a)), 0); o.scale.setScalar(1.5);
    });
  };
  const fairies = (t, frozen) => {
    W.groups.fairies.visible = true; W.fairies.st.frozen = frozen;
    W.fairies.list.forEach((f, i) => {
      const drop = 1 - easeOut(ramp(t, 0.2 + i * 0.12, 1.8 + i * 0.12));
      f.position.copy(GA(-7.5 + i * 2.5, 9.6 + (frozen ? 0 : Math.sin(t * 2 + i) * 0.25) + drop * 18, 15 - Math.abs(i - 3) * 0.9));
      f.rotation.set(0, Math.PI - (3 - i) * 0.12, 0);
    });
  };
  /** 兵器相交的火星：取最近的一次 */
  const clash = (t, times, pos, k = 1) => {
    const last = times.filter((s) => s <= t).pop();
    if (last === undefined) return 0;
    fx.red[0].set((t - last) / 0.55, pos, 5 * k, 0.22);
    c.flash(win(t, last, last + 0.25, 0.06) * 0.25, '#ffd9a0');
    return win(t, last, last + 0.3, 0.06);
  };
  const buried = (over) => {
    c.put(W.wk, BURY, 0); W.wk.st.wind = 0; W.wk.st.eye = 0.6;
    W.wk.pose({ armL: [0.1, 0.2, 0.2], armR: [1.25, 0.3, 0.35], legL: [0, 0.05, 0], legR: [0, 0.05, 0], head: [-0.3, 0, 0], ...over });
    W.wk.g.updateMatrixWorld(true);
  };
  const sprout = (k, fl) => {
    const g = c.put(W.sprout, W.wk.head.localToWorld(V(0.06, 0.55, 0.02)));
    W.wk.head.getWorldQuaternion(g.quaternion); g.scale.setScalar(0.01 + 1.3 * k); W.sprout.flower.scale.setScalar(Math.max(0.001, fl));
  };
  const seal = () => { const g = c.put(W.seal, SEAL); g.rotation.x = -0.17; return g; };
  /** 中指上那行字的位置与朝向 */
  const graf = () => {
    W.hand.g.updateMatrixWorld(true);
    const m = W.graf.matrixWorld;
    return { C: V().setFromMatrixPosition(m), U: V(0, 1, 0).transformDirection(m), N: V(0, 0, 1).transformDirection(m) };
  };

  // ════════════════════════ 镜头表 ════════════════════════
  const R = {
    // ───────── 序幕 ─────────
    '0-1'(t, u) {
      c.look(LK.dawn); c.only('huaguo'); c.put(W.egg, HG(0, 1.7, 0));
      c.cam(mix3(V(300, 210, 820), V(220, 150, 640), smooth(u)), V(80, -170, 0), 40);
    },
    '0-2'(t, u) {
      const crack = ramp(t, 0.6, 4.3), boom = 4.4, c0 = HG(0, 1.7, 0);
      c.look(LK.dawn); c.only('huaguo');
      if (t < boom) { const j = crack * crack * 0.05; c.put(W.egg, P(c0, Math.sin(t * 53) * j, Math.sin(t * 41) * j, 0)); W.egg.st.crack = crack; }
      else { c.put(W.wk, HG(0, 0.55, 0), 0.3); W.wk.pose(POSE.hug); }
      c.light(W.pl1, P(c0, 0, 0.5, 2.5), '#ffd070', 30 * crack * crack * (t < boom ? 1 : Math.max(0, 1 - (t - boom))));
      fx.shards.set((t - boom) / 4, c0, 16, 0.45); fx.gold.set((t - boom) / 1.4, c0, 9, 0.3);
      const sh = fx.shell, e = ramp(t, boom, boom + 1.2); sh.visible = t > boom && e < 1; sh.position.copy(c0); sh.scale.setScalar(1 + 14 * easeOut(e));
      sh.material.uniforms.uAlpha.value = 1 - e;
      c.flash(t > boom ? 1 - ramp(t, boom + 0.05, boom + 0.9) : 0, '#ffe9b0');
      c.cam(mix3(HG(7, 2.4, 11.5), HG(4.6, 1.9, 7.6), smooth(u)), c0, 38);
      c.shake(crack * crack * 0.35 + win(t, boom, boom + 0.8, 0.1) * 0.9);
    },
    '0-3'(t, u) {
      c.look(LK.dawn); c.only('huaguo');
      const k1 = sramp(t, 0.3, 1.4), k2 = sramp(t, 2.0, 2.9), e = sramp(t, 2.7, 3.4);
      const stretch = { armL: [2.9, 0.6, 0.2], armR: [2.9, 0.6, 0.2], legL: [0.05, 0.2, 0], legR: [-0.05, 0.2, 0], head: [-0.3, 0, 0], torso: [-0.15, 0, 0] };
      const gaze = { ...POSE.bare, head: [-0.75, 0, 0], torso: [-0.1, 0, 0] };
      c.put(W.wk, HG(0, 0.55 + 0.35 * k1, 0), 0.3); W.wk.pose(blendPose(blendPose(POSE.hug, stretch, k1), gaze, k2));
      W.wk.st.eye = e;
      fx.shards.set(0.4 + t * 0.02, HG(0, 1.7, 0), 16, 0.45);
      const len = 2600 * easeOut(ramp(t, 3.2, 4.4));
      W.wk.g.updateMatrixWorld(true);
      fx.eyes.forEach((b, i) => {
        const s = i ? 1 : -1, a = W.wk.head.localToWorld(V(0.105 * s, 0.27, 0.36)), d = W.wk.head.localToWorld(V(0.105 * s, 0.27, 10)).sub(a);
        b.visible = len > 1; b.position.copy(a); aim(b, d); b.scale.set(0.045, Math.max(len, 0.01), 0.045);
      });
      c.light(W.pl1, c.wl(0, 1.6, 1.2), '#ffc93a', 6 * e);
      c.flash(win(t, 3.2, 3.8, 0.15) * 0.35, '#ffd070');
      c.cam(mix3(HG(-3.4, 0.9, 6.6), HG(-5, 0.2, 9), smooth(u)), mix3(HG(0, 1.5, 0), HG(0.6, 5.5, 2.5), sramp(t, 2.8, 5)), 42);
    },
    '0-4'(t, u) {
      c.look(LK.heaven); c.only('heaven'); court(t);
      const talk = (t > 1.4 && t < 4) || (t > 4.4 && t < 6.2);
      c.god(W.jade, HA(0, 14, -66), 0, SEATED, { head: [0.12 + (talk ? 0.05 * Math.sin(t * 8) : 0), 0, 0] }, 5);
      const k = win(t, 0.3, 4.8, 0.8);
      fx.eyes.forEach((b, i) => { b.visible = k > 0; b.position.copy(HA(-92 - i * 6 + t * 4, -80, -14 + t * 5)); b.rotation.set(0, 0, -0.05); b.scale.set(1.3 * k, 2600, 1.3 * k); });
      c.cam(mix3(HA(-15, 7, 58), HA(-10, 8.5, 40), smooth(u)), HA(8, 20, -60), 44);
    },

    // ───────── 第一幕 ─────────
    '1-1'(t, u) {
      c.look(LK.sea); c.only('sea'); c.put(W.pin, PIN);
      const p = mix3(V(70, 210, 300), V(12, 44, 84), easeInOut(u));
      c.onCloud(p, Math.PI + 0.28, POSE.fly, NS, 7);
      c.speed(V(0.25, -0.5, -0.83).normalize(), 0.35 * (1 - u), 60, '#9fe9ff', 200);
      c.cam(P(p, 5.5, 3, 11.5), P(p, -3, -3.5, -40), 50); c.shake(0.15);
    },
    '1-2'(t, u) {
      c.look(LK.sea); c.only('sea'); c.put(W.pin, PIN);
      c.put(W.dragon, V(-14, 26 + Math.sin(t * 0.8) * 0.6, 30), 0.9, 1.6);
      W.dragon.st.eye = t > 3.2 && t < 6.1 ? 1 + 0.7 * Math.sin(t * 14) : 1;
      const Wp = V(17, 27.6, 60);
      c.onCloud(Wp, yawTo(Wp, V(10, 0, 49)), POSE.akimbo, { staff: null, head: [-0.05, Math.sin(t * 1.3) * 0.15, 0] });
      c.cam(mix3(V(25, 29.8, 73), V(23, 29.2, 69.5), smooth(u)), V(11.5, 27.2, 53), 40);
    },
    '1-3'(t, u) {
      c.look({ ...LK.sea, rim: ['#ffc84a', 1.2] }); c.only('sea'); c.put(W.pin, PIN);
      const gl = sramp(t, 1.8, 4.6); W.pin.st.glow = 0.15 + 1.5 * gl;
      const p = mix3(V(34, 50, 70), V(15, 46, -30), smooth(u));
      c.onCloud(p, yawTo(p, PIN), POSE.fly, NS, 3);
      c.light(W.pl1, P(PIN, 0, 50, 14), '#ffc84a', 500 * gl);
      c.cam(mix3(V(74, 12, 96), V(56, 9, 66), smooth(u)), V(-34, 112, -60), 52);
    },
    '1-4'(t, u) {
      c.look({ ...LK.sea, rim: ['#ffc84a', 1.6] }); c.only('sea');
      const Wp = V(0, 30, -53.4), k = sramp(t, 1.7, 4.6), done = t >= 4.6;
      const hug = { armL: [1.4, -0.15, 0.3], armR: [1.4, -0.15, 0.3], torso: [0.12, 0, 0], legL: [0.3, 0.15, 0.5], legR: [-0.2, 0.15, 0.2], head: [-0.5 * (1 - k), 0, 0] };
      const hold = { armL: [0.2, 0.3, 0.5], armR: [1.5, 0.1, 0.25], legL: [0.1, 0.2, 0.1], legR: [-0.15, 0.2, 0], head: [-0.15, 0, 0], staff: { pos: [-0.5, 0.8, 0.62], rot: [0, 0, 0] } };
      c.onCloud(Wp, Math.PI, done ? hold : blendPose(hug, { ...hold, staff: null }, sramp(t, 3.6, 4.6)));
      const hand = c.wl(-0.5, 0.8, 0.62);
      if (!done) { const s = Math.pow(0.01, k), kk = smooth(k); c.put(W.pin, mix3(PIN, P(hand, 0, -1.3, 0), kk * kk), 0, s); W.pin.st.glow = 1.6; }
      fx.gold.set((t - 4.6) / 1.0, hand, 5, 0.1);
      c.flash(win(t, 4.5, 5.1, 0.12) * 0.5, '#ffd070');
      c.light(W.pl1, P(Wp, 0, 2, 3), '#ffc84a', 40);
      c.cam(mix3(V(15, 34, -40), V(8, 31.6, -45), smooth(u)), mix3(V(-2, 48, -62), P(Wp, -0.4, 0.8, -0.5), sramp(t, 0.8, 2.8)), 46);
    },
    '1-5'(t, u) {
      c.look({ ...LK.sea, rim: ['#ffc84a', 1.5] }); c.only('sea');
      const w = 8.195, tau = Math.min(Math.max(t - 2, 0), 0.6), ang = t < 2 ? w * t : w * (2 + tau - (tau * tau) / 1.2), stop = sramp(t, 2.0, 2.6);
      c.onCloud(V(0, 30, -50), 0, { armL: [0.3, 0.5, 0.6], armR: [1.35, 0.15, 0.3], legL: [0.15, 0.25, 0.2], legR: [-0.2, 0.25, 0.1], staff: { pos: [-0.5, 0.85, 0.62], rot: [0, 0, ang], len: 1.15 } });
      const sc = c.wl(-0.5, 0.85, 0.62);
      fx.ripples.forEach((r, i) => { const p = (t * 0.8 + i / 3) % 1; r.visible = stop < 1; r.position.copy(sc); r.scale.setScalar(1.6 + p * 7); r.material.color.copy(col('#8fe9ff', 1.6 * (1 - p) * (1 - stop))); });
      c.cam(mix3(V(2.6, 31, -43), V(1.9, 30.8, -44.2), smooth(u)), V(-0.3, 30.75, -50), 38);
    },
    '1-6'(t, u) {
      c.look(LK.sea); c.only('sea');
      W.sea.towers.rotation.z = Math.sin(t * 7) * 0.035; W.sea.towers.rotation.x = Math.sin(t * 5.3) * 0.025;
      const dg = c.put(W.dragon, V(-14, 26 + Math.sin(t * 6) * 1.2, 30), 0.9, 1.6); dg.rotation.z = Math.sin(t * 5) * 0.16; W.dragon.st.eye = 1 + 0.8 * Math.sin(t * 20);
      const p = bez(V(18, 30, 56), V(40, 60, 40), V(150, 250, -160), easeIn(ramp(t, 1.6, 6)));
      if (t < 2.2) c.onCloud(p, 2.6, POSE.akimbo, { head: [0, -0.5, 0] }); else c.onCloud(p, yawTo(V(18, 0, 56), V(150, 0, -160)), POSE.fly, null, 8);
      fx.blue.set((t * 0.55) % 1, PIN, 240, 2.6);
      c.cam(V(64, 20, 122), mix3(V(0, 36, -20), p, 0.3 * ramp(t, 2, 6)), 52); c.shake(0.55);
    },

    // ───────── 第二幕 ─────────
    '2-1'(t, u) {
      c.look(LK.heaven); c.only('heaven');
      fleet(24, (i, o) => { const s = i % 2 ? 1 : -1, k = i >> 1; o.position.set(58 * s, 34 + Math.sin(t + i) * 0.8, 60 + k * 24); o.rotation.y = -s * Math.PI / 2; o.scale.setScalar(3); });
      const p = mix3(V(16, -6, 330), V(5, 34, 74), smooth(u));
      c.onCloud(p, Math.PI, POSE.akimbo, { head: [-0.3, Math.sin(t * 1.1) * 0.5, 0] }, 2);
      c.put(W.holo, P(p, -2.6, 1.3, -5.5)); W.holo.st.on = 0.9;
      c.cam(mix3(V(-90, 16, 430), V(-56, 30, 300), smooth(u)), V(34, 74, 0), 46);
    },
    '2-2'(t, u) {
      c.look(LK.heaven); c.only('heaven'); court(t);
      const talk = (t > 0.8 && t < 3.4) || (t > 4 && t < 6);
      c.god(W.jade, HA(0, 14, -66), 0, SEATED, { head: [0.1 + (talk ? 0.05 * Math.sin(t * 8) : 0), 0, 0], armR: t > 4 ? [1.5, 0.2, 0.5] : SEATED.armR }, 5);
      c.put(W.wk, HA(0, 0.9, 6), Math.PI); W.wk.pose(POSE.akimbo, { head: [-0.25, Math.sin(t * 1.6) * 0.9, 0] });
      c.cam(mix3(HA(3.2, 2.4, 13.5), HA(2.5, 2.2, 12), smooth(u)), HA(-1, 13, -60), 44);
    },
    '2-3'(t, u) {
      c.look(LK.heaven); c.only('heaven', 'stable');
      const C = P(STB, 0, 8, -66), a0 = -t * 0.75, hp = (a, r, y) => V(C.x + Math.cos(a) * r, C.y + y, C.z + Math.sin(a) * r);
      herd(t, C, 0.75);
      const lead = hp(a0, 36, Math.sin(t * 6) * 0.5);
      const g = c.put(W.wk, P(lead, 0, 1.15, 0), Math.atan2(Math.sin(a0), -Math.cos(a0)));
      W.wk.pose({ legL: [0.95, 0.55, 1.3], legR: [0.95, 0.55, 1.3], armL: [2.7 + Math.sin(t * 9) * 0.2, 0.5, 0.3], armR: [1.2, 0.2, 0.5], head: [-0.2, 0, 0], torso: [Math.sin(t * 8) * 0.1, 0, 0] });
      g.updateMatrixWorld(true);
      c.cam(hp(a0 + 0.42, 23, 2.2), P(lead, 0, 1.6, 0), 50);
    },
    '2-4'(t, u) {
      c.look(LK.heaven); c.only('heaven', 'stable');
      const C = P(STB, 0, 8, -66);
      W.groups.horses.visible = true;
      W.horses.set((i, o) => {
        o.scale.setScalar(1.5);
        if (i === 0) { o.position.copy(P(C, 0, Math.sin(t * 1.4) * 0.12, 0)); o.rotation.set(0, Math.PI / 2, Math.sin(t * 1.9) * 0.03); return true; }
        const h1 = hash(i), h2 = hash(i + 50), a = i * 2.399 + t * 0.04, r = 24 + h1 * 30;
        o.position.set(C.x + Math.cos(a) * r, C.y + (h2 - 0.5) * 10 - 2, C.z + Math.sin(a) * r - 12); o.rotation.y = a * 3;
        return o.position.z < C.z - 4;
      });
      const sp = (t > 3 && t < 4.1) || (t > 5.7 && t < 7.2);
      fleet(1, (i, o) => { o.position.copy(P(C, 5.6, 1.3 + Math.sin(t * (sp ? 16 : 2)) * (sp ? 0.12 : 0.2), 3.2)); o.lookAt(P(C, -0.3, 1.3, 2.4)); o.scale.setScalar(0.9); });
      const turn = sramp(t, 2.5, 3.0), stop = ramp(t, 5.6, 6.0), br = Math.sin(t * 6) * 0.28 * (1 - stop);
      c.onCloud(P(C, -0.2, 0.55, 2.5), 2.5, { armL: [0.1, 0.3, 0.4], armR: [1.25 + br, 0.1, 0.55], legL: [0.05, 0.15, 0], legR: [-0.05, 0.15, 0], head: [0, -0.9 * turn, 0], torso: [0, -0.15 * turn, 0] });
      c.cam(mix3(P(C, 3.4, 1.9, 9.4), P(C, 2.7, 1.7, 8), smooth(u)), P(C, 1.6, 1.2, 2.2), 38);
    },
    '2-5'(t, u) {
      c.look({ ...LK.heaven, rim: ['#ff5a2a', 2.0] }); c.only('heaven', 'stable');
      const C = P(STB, 0, 8, -66), hit = 2.95;
      herd(t, C, 0.2 + 2 * ramp(t, hit, hit + 0.5), easeOut(ramp(t, hit, 5.5)));
      const grow = easeOut(ramp(t, 2.4, hit)), len = 0.12 + 1.95 * grow, a = -1.0;
      c.onCloud(P(STB, 0, 5, 4.5), 0, {
        armL: [0.2, 0.9, 1.5], armR: [1.9, 0.2, 0.4], legL: [0.1, 0.3, 0.1], legR: [-0.1, 0.3, 0], head: [-0.2 * grow, 0, Math.sin(t * 40) * 0.03 * ramp(t, 0.3, 2.4)],
        staff: t > 2.2 ? { pos: [-0.5, 0.8 + Math.cos(a) * 1.3 * len, 0.45 + Math.sin(a) * 1.3 * len], rot: [a, 0, 0], len } : null,
      });
      W.stable.st.fall = easeIn(ramp(t, hit, 4.6));
      fx.red[0].set((t - hit) / 1.0, P(STB, 0, 8.4, 0.8), 9, 0.4); fx.gold.set((t - 2.3) / 0.8, c.wl(-0.3, 1.3, 0.1), 2, 0.06);
      c.flash(win(t, hit, hit + 0.4, 0.08) * 0.6, '#ffb060');
      c.cam(mix3(P(STB, 3.2, 6.0, 18.5), P(STB, 2.4, 6.2, 16.5), smooth(u)), P(STB, 0, 7.0, 3), 42);
      c.shake(ramp(t, 0.4, 2.4) * 0.12 + win(t, hit, hit + 0.6, 0.1) * 0.9);
    },
    '2-6'(t, u) {
      c.look(LK.dawn); c.only('huaguo'); banner(easeOut(ramp(t, 1.2, 2.8)));
      c.put(W.wk, HG(1.8, 0.9, 1.2), 0.45); W.wk.pose(POSE.akimbo, { head: [-0.2, 0.5 * sramp(t, 3.8, 4.6), 0] });
      c.cam(mix3(HG(8.5, 0.8, 12.5), HG(6.4, 0.5, 9.8), smooth(u)), HG(-1.2, 6.0, -1), 46);
    },

    // ───────── 第三幕 ─────────
    '3-1'(t, u) {
      c.look(LK.peach); c.only('heaven', 'garden');
      const st = Math.sin(t * 5);
      c.put(W.wk, GA(0, 0.9 + Math.abs(st) * 0.08, 74 - 20 * smooth(u)), Math.PI);
      W.wk.pose({ armL: [-0.5, 0.3, 0.9], armR: [-0.5, 0.3, 0.9], legL: [st * 0.4, 0.1, 0.2], legR: [-st * 0.4, 0.1, 0.2], head: [-0.3, Math.sin(t * 0.9) * 0.6, 0] });
      c.cam(mix3(GA(40, 26, 112), GA(26, 18, 92), smooth(u)), GA(0, 9, 10), 44);
    },
    '3-2'(t, u) {
      c.look(LK.peach); c.only('heaven', 'garden');
      const bite = Math.max(0, Math.sin(t * 4.2));
      c.lie(GA(7, 12.3, 0.1), -Math.PI / 2, POSE.lie, { armL: [1.5 + 0.35 * bite, 0.15, 2.2 + 0.25 * bite], legR: [0.45, -0.25, 1.1 + Math.sin(t * 2.4) * 0.25] });
      c.put(W.peach, c.wl(0.2, 1.08, 0.44 + 0.1 * bite));
      const m = c.wl(0.1, 1.1, 0.5);
      W.pits.forEach((pt, k) => {
        const s = t - (0.9 + k * 1.25); if (s < 0) return;
        pt.g.visible = true; pt.g.position.set(m.x - s * 2.2, m.y + s * 2.4 - s * s * 0.4, m.z + 1 + s * 1.6); pt.g.rotation.set(s * 6, s * 4, 0); pt.g.scale.setScalar(1.6);
      });
      c.cam(mix3(GA(10.8, 13.9, 7.6), GA(9.8, 13.5, 6.2), smooth(u)), GA(7.5, 12.6, 0), 38);
    },
    '3-3'(t, u) {
      c.look(LK.peach); c.only('heaven', 'garden'); fairies(t, 0);
      c.put(W.wk, GA(7, 12.4, 0.1), 0);
      W.wk.pose(POSE.sit, { staff: null, head: [0.25, -0.45, 0], armR: t > 4.2 && t < 5.8 ? [1.2, 0.3, 1.9] : [0.55, 0.3, 1.2] });
      c.cam(mix3(GA(1, 17.5, 36), GA(1.5, 15.5, 31), smooth(u)), GA(2, 10.6, 4), 44);
    },
    '3-4'(t, u) {
      c.look(LK.peach); c.only('heaven', 'garden');
      const fz = t > 1.0; fairies(fz ? 11 : t + 10, fz ? easeOut(ramp(t, 1, 1.35)) : 0);
      const go = Math.max(0, t - 2.7);
      c.put(W.wk, GA(7, 12.4 + go * go * 9, 0.1 - go * 3), 0);
      W.wk.pose(go > 0 ? POSE.up : { ...POSE.sit, armR: [1.3, 0.05, 0.15], head: [0.2, -0.35, 0] }, { staff: null, flip: go * 7 });
      fx.gold.set((t - 1) / 0.9, GA(0, 10, 14.5), 11, 0.25); c.flash(win(t, 1, 1.45, 0.1) * 0.45, '#ffd070');
      c.cam(GA(9.2, 14.2, -3.6), GA(1, 10.2, 13), 48);
    },
    '3-5'(t, u) {
      c.look({ ...LK.peach, neb: 'heaven' }); c.only('heaven', 'feast');
      const sway = Math.sin(t * 1.5) * 0.2, hic = win(t, 4.4, 4.9, 0.12), tip = 0.5 + 0.5 * Math.sin(t * 1.1);
      const g = c.put(W.wk, FEp(-3, 3.83 + hic * 0.25, 6), -0.6); g.rotation.z = sway;
      W.wk.pose(POSE.sit, { staff: null, armL: [1.5 + 0.5 * tip, 0.1, 1.3], armR: [1.5 + 0.5 * tip, 0.1, 1.3], head: [-0.35 * tip + 0.2 * hic, 0, sway * 0.5] });
      const j = c.put(W.jar, c.wl(0, 0.5 + 0.5 * tip, 0.66)); j.quaternion.copy(g.quaternion); j.rotateX(-1.1 * tip - 0.2); j.scale.setScalar(0.55);
      c.cam(mix3(FEp(-8.5, 5.8, 12.5), FEp(-7, 5.3, 10.6), smooth(u)), FEp(-2.9, 4.8, 6), 42);
    },
    '3-6'(t, u) {
      c.look({ ...LK.heaven, neb: 'storm', key: ['#ffe2c0', 2.0] }); c.only('heaven', 'tushita');
      W.tushita.st.fire = 0.3;
      const g = c.put(W.wk, TUp(8.6, 0.47, 7.2), 0.15);
      W.wk.pose(POSE.sit, { staff: null, head: [-0.62, 0, 0], armL: [0.5, 0.3, 1.2], armR: [2.6, 0.1, 0.6], torso: [-0.12, 0, Math.sin(t * 1.3) * 0.06] });
      const gd = c.put(W.gourd, c.wl(-0.12, 2.85, 0.42)); gd.quaternion.copy(g.quaternion); gd.rotateZ(Math.PI - 0.12);
      W.gourd.st.pour = t > 0.6 ? 1 : 0;
      c.light(W.pl1, c.wl(0, 1.2, 1), '#ffd070', 6 + 4 * Math.sin(t * 9));
      c.cam(mix3(TUp(13.6, 2.6, 16.5), TUp(11.6, 2.1, 13), smooth(u)), TUp(8.4, 1.7, 6.5), 40);
    },
    '3-7'(t, u) {
      c.look({ ...LK.heaven, neb: 'storm', key: ['#ffe2c0', 2.0] }); c.only('heaven', 'tushita'); W.tushita.st.fire = 0.3;
      const go = easeIn(ramp(t, 3.9, 5.5)), p = TUp(8.6 + go * 60, 0.92 + go * 30, 7.2 - go * 50);
      if (t < 3.9) {
        c.put(W.wk, p, 0.15);
        W.wk.pose({ armL: [0.1, 0.3, 0.4], armR: [2.75 + Math.sin(t * 15) * 0.1, 0.45, 2.3], legL: [0.05, 0.15, 0], legR: [-0.05, 0.15, 0], head: [0.25, Math.sin(t * 2.2) * 0.7, 0] });
      } else c.onCloud(p, yawTo(V(), V(60, 0, -50)), POSE.fly, null, 9);
      c.cam(mix3(TUp(11.4, 1.9, 11.6), TUp(10.8, 1.75, 10.6), smooth(u)), mix3(TUp(8.7, 1.6, 7.2), p, 0.5), 38);
    },

    // ───────── 第四幕 ─────────
    '4-1'(t, u) {
      c.look(LK.war); c.only('huaguo'); banner();
      skyFleet(t, ramp(t, 0.2, 3.6)); netOn(sramp(t, 3.2, 5.6));
      c.cam(mix3(V(440, 280, 940), V(340, 210, 780), smooth(u)), V(0, -190, 0), 46);
    },
    '4-2'(t, u) {
      c.look(LK.war); c.only('huaguo'); banner(); skyFleet(t); netOn();
      const N = HG(0, 14, 16), ent = 1 - easeOut(ramp(t, 0, 1.3));
      c.god(W.nezha, P(N, ent * 16, ent * 7 + Math.sin(t * 2.2) * 0.15, -ent * 12), -0.35,
        { armL: [-0.3, 0.8, 1.6], armR: [1.45, 0.1, 0.15], legL: [0.15, 0.2, 0.1], legR: [-0.25, 0.2, 0], staff: { pos: [-0.5, 0.78, 1.1], rot: [1.5, 0, 0] } });
      c.light(W.pl1, P(N, 0, -1, 1.5), '#ff7a1a', 14);
      c.cam(mix3(P(N, -2.6, -0.5, 6.4), P(N, -2.0, -0.3, 5.2), smooth(u)), P(N, -1.3, 0.35, 0), 40);
    },
    '4-3'(t, u) {
      c.look(LK.war); c.only('huaguo'); skyFleet(t); netOn();
      const mid = HG(0, 12.6, 0), hit = 3.9, tb = Math.max(0, t - hit), lunge = tb ? 0 : Math.sin(t * 7) * 0.35, sw = Math.sin(t * 10.5);
      c.onCloud(P(mid, -2.0 + lunge, 0, 0), Math.PI / 2, blendPose(DUEL(1, sw), POSE.akimbo, sramp(t, hit + 0.3, hit + 0.8)));
      const ng = c.god(W.nezha, P(mid, 2.0 - lunge + tb * 24, tb * 7 + tb * tb * 5, -tb * 15), -Math.PI / 2, DUEL(-1, sw));
      ng.rotation.z = tb * 13;
      const k = clash(t < hit ? t : 0, [0.6, 1.5, 2.4, 3.2], P(mid, 0, 0.9, 0.3));
      fx.gold.set(tb / 0.9, P(mid, 1.5, -0.6, 0), 8, 0.3); c.flash(win(t, hit, hit + 0.4, 0.08) * 0.6, '#ffb060');
      const a = 0.5 + t * 0.45; c.cam(P(mid, Math.sin(a) * 9.5, 1.6 + Math.sin(t * 0.8) * 0.6, Math.cos(a) * 9.5), P(mid, 0, 0.7, 0), 50);
      c.shake(k * 0.5 + win(t, hit, hit + 0.6, 0.1) * 0.9);
    },
    '4-4'(t, u) {
      c.look({ ...LK.war, rim: ['#7fb8ff', 1.8] }); c.only('huaguo'); skyFleet(t); netOn();
      const E = HG(0, 22 + Math.sin(t * 1.1) * 0.12, -6), e3 = sramp(t, 2.3, 3.5);
      c.god(W.erlang, E, -0.3, POSE.stand, { head: [0.18, 0.1, 0] }); c.put(W.cloud2, P(E, 0, -1.02, 0), -0.3);
      W.erlang.st.eye3 = e3;
      c.light(W.pl1, P(E, 0, 1.6, 1.5), '#7fe9ff', 5 * e3);
      c.cam(mix3(P(E, 2.4, -2.8, 5.8), P(E, 1.7, -2.1, 4.7), smooth(u)), P(E, -0.9, 0.75, 0), 40);
    },
    '4-5'(t, u) {
      c.look(LK.war); c.only('huaguo'); skyFleet(t); netOn(); banner();
      const Tp = HG(2.6, 0, 1.6), morph = 1.4;
      if (t < morph) { c.put(W.wk, P(Tp, 0, 0.9, 0), 0.4); W.wk.pose({ armR: [2.5, 0.25, 2.1], armL: [0.3, 0.3, 0.7], legL: [0.1, 0.2, 0.1], legR: [-0.1, 0.2, 0], head: [-0.1, 0.6, 0] }); }
      else c.put(W.temple, Tp, 0.4, 0.55 + 0.45 * easeOut(ramp(t, morph, morph + 0.45)));
      fx.gold.set((t - morph + 0.1) / 1.0, P(Tp, 0, 1.4, 0), 6, 0.1); c.flash(win(t, morph - 0.1, morph + 0.5, 0.12) * 0.55, '#ffd070');
      c.cam(mix3(HG(8.4, 2.4, 11.2), HG(7.2, 2.1, 9.6), smooth(u)), P(Tp, -0.3, 1.9, 0), 38);
    },
    '4-6'(t, u) {
      c.look({ ...LK.war, rim: ['#7fb8ff', 1.8] }); c.only('huaguo'); skyFleet(t); netOn(); banner();
      const Tp = HG(2.6, 0, 1.6), caught = sramp(t, 3.3, 3.9), E = HG(-6.5, 7.4, 6.5);
      c.put(W.temple, Tp, 0.4); W.temple.st.wag = 1 + 2.6 * caught;
      c.god(W.erlang, E, yawTo(E, Tp), POSE.stand, { head: [0.5, 0, 0] }); c.put(W.cloud2, P(E, 0, -1.02, 0)); W.erlang.st.eye3 = 1;
      W.temple.g.updateMatrixWorld(true); W.erlang.g.updateMatrixWorld(true);
      const eye = W.erlang.head.localToWorld(V(0, 0.42, 0.3));
      const door = W.temple.g.localToWorld(V(0, 0.6, 1.2)), ridge = W.temple.g.localToWorld(V(0, 3.0, 0)), pole = W.temple.pole.localToWorld(V(0, 2.9, 0));
      const tgt = mix3(mix3(door, ridge, sramp(t, 0.9, 2.0)), pole, sramp(t, 2.2, 3.3)), on = sramp(t, 0.7, 1.1);
      const sc = fx.scan, d = tgt.clone().sub(eye), len = d.length();
      sc.visible = on > 0; sc.position.copy(eye); aim(sc, d.clone().negate()); sc.scale.set(len * 0.035, len, len * 0.035);
      sc.material.uniforms.uK.value = 1.3 * on * (0.85 + 0.15 * Math.sin(t * 30));
      c.light(W.pl1, tgt, '#7fe9ff', 8 * on);
      c.cam(mix3(HG(-10.5, 9.0, 17.5), HG(-9.3, 8.4, 16), smooth(u)), HG(0.6, 3.6, 3.5), 40);
    },
    '4-7'(t, u) {
      c.look(LK.war); c.only('huaguo'); skyFleet(t); netOn(); banner();
      const Tp = HG(2.6, 0, 1.6), pop = 0.8, mid = HG(0, 13, 0), E0 = HG(-6.5, 7.4, 6.5);
      if (t < pop) { c.put(W.temple, Tp, 0.4); W.temple.st.wag = 4; }
      fx.gold.set((t - pop) / 1.1, P(Tp, 0, 1.5, 0), 12, 0.3); c.flash(win(t, pop, pop + 0.5, 0.1) * 0.7, '#ffd070');
      const up = easeOut(ramp(t, pop, 1.7)), sw = Math.sin(t * 10.5), lunge = Math.sin(t * 7) * 0.35 * up;
      if (t >= pop) c.onCloud(mix3(P(Tp, 0, 1.2, 0), P(mid, -2.1 + lunge, 0, 0), up), Math.PI / 2, DUEL(1, sw), { flip: (1 - up) * 9 });
      const eg = c.god(W.erlang, mix3(E0, P(mid, 2.1 - lunge, 0, 0), up), lerp(yawTo(E0, Tp), -Math.PI / 2, up), t < pop ? POSE.stand : DUEL(-1, sw)); W.erlang.st.eye3 = 1;
      c.put(W.cloud2, P(eg.position, 0, -1.02, 0), eg.rotation.y);
      const k = clash(t, [1.9, 2.8, 3.7, 4.9, 5.8], P(mid, 0, 0.9, 0.3));
      if (t > 3.2) { const r = c.put(W.ring, P(mid, -2.1, 2.4 + 52 * (1 - easeIn(ramp(t, 3.2, 7.5))), 0), 0, 0.55); r.rotation.set(t * 3, 0, t * 2.2); }
      c.cam(mix3(HG(-3, 9, 19), HG(-2, 11, 14.5), smooth(u)), mix3(HG(0, 13.5, 0), HG(-1, 16.5, 0), sramp(t, 3, 5.5)), 54);
      c.shake(win(t, pop, pop + 0.5, 0.1) * 0.7 + k * 0.3);
    },
    '4-8'(t, u) {
      c.look(LK.war); c.only('huaguo'); skyFleet(t); netOn();
      const A = HG(-2.1, 13, 0), hit = 0.35, tb = Math.max(0, t - hit), fall = easeIn(ramp(t, 2.0, 3.8));
      const g = c.put(W.wk, P(A, 0, -fall * fall * 5, -fall * 1.2), 0.35); g.rotation.x = -fall * 1.45;
      const dazed = { armL: [0.1, 0.5, 0.2], armR: [0.1, 0.5, 0.2], legL: [0.05, 0.1, 0.1], legR: [-0.05, 0.1, 0.1], head: [0.1, 0, Math.sin(t * 5) * 0.25], torso: [0, 0, Math.sin(t * 2.5) * 0.12] };
      W.wk.pose(blendPose(DUEL(1, 0.5), dazed, ramp(t, hit, hit + 0.3)));
      if (t < 2.0) c.put(W.cloud, P(A, 0, -1.02, 0), 0.35);
      if (tb < 2.4) { const r = c.put(W.ring, P(A, tb * 1.6, t < hit ? 1.95 + (hit - t) * 9 : 1.95 + tb * 3.2 - tb * tb * 1.2, tb * 0.4), 0, 0.5); r.rotation.set(tb * 7, 0, tb * 5); }
      if (t > hit && t < 3.6) c.put(W.dizzy, c.wl(0, 1.85, 0));
      fx.gold.set(tb / 0.6, P(A, 0, 1.8, 0.2), 3, 0.12);
      c.flash(win(t, hit, hit + 0.3, 0.06) * 0.6, '#ffffff'); c.shake(win(t, hit, hit + 0.5, 0.08) * 0.9);
      c.cam(mix3(P(A, 1.5, 0.9, 4.9), P(A, 1.0, 0.6, 4.1), smooth(u)), P(A, 0, 1.05 - fall * fall * 4.4, -fall), 36);
    },

    // ───────── 第五幕 ─────────
    '5-1'(t, u) {
      c.look({ ...LK.storm, hemi: 0.7, bloom: 0.3 }); c.only('heaven', 'altar');
      const strikes = [1.0, 2.3, 3.4], sk = strikes.reduce((m, s) => Math.max(m, win(t, s, s + 0.24, 0.04)), 0), which = strikes.findIndex((s) => t >= s && t < s + 0.24);
      const yawn = win(t, 4.6, 6.8, 0.5), fire = sramp(t, 3.9, 5.0);
      c.put(W.wk, ALp(0, 0.9, 0.42), 0);
      W.wk.pose({ armL: [0, 0.06, 0.1], armR: [0, 0.06, 0.1], legL: [0, 0.05, 0], legR: [0, 0.05, 0], head: [-0.4 * yawn, Math.sin(t * 0.7) * 0.25 * (1 - yawn), 0] });
      W.wk.st.wind = 0.3;
      if (which >= 0) c.put(W.bolt, ALp(0, 8.4, 0), which * 2.1);
      W.altar.st.fire = fire;
      fleet(10, (i, o) => { const a = (i / 10) * TAU + t * 0.1; o.position.copy(ALp(Math.cos(a) * 17, 7 + Math.sin(t + i) * 0.5, Math.sin(a) * 17)); o.lookAt(ALp(0, 3, 0)); o.scale.setScalar(1.3); });
      c.light(W.pl1, ALp(0, 6, 3), '#cfe0ff', 300 * sk); c.light(W.pl2, ALp(0, 1, 2.5), '#ff8a30', 40 * fire);
      c.flash(sk * 0.55, '#cfe0ff');
      c.cam(mix3(ALp(3.6, 2.6, 8), ALp(2.4, 2.2, 5.4), smooth(u)), ALp(0, 2.1, 0.4), 42); c.shake(sk * 0.7);
    },
    '5-2'(t, u) {
      c.look({ ...LK.storm, key: ['#ffe2c0', 2.0], rim: ['#ff7a2a', 1.8] }); c.only('heaven', 'tushita');
      const F = P(TU, FURN.x, 0, FURN.z), fire = 0.15 + 0.85 * sramp(t, 2.6, 4.4);
      W.tushita.st.lid = 1 - sramp(t, 1.5, 2.4); W.tushita.st.fire = fire;
      if (t < 1.5) {
        const k = easeIn(ramp(t, 0, 1.5)), g = c.put(W.wk, bez(P(F, -16, 30, 6), P(F, -4, 36, 2), P(F, 0, 15, 0), k), 0, 1.6 - 0.8 * k);
        g.rotation.x = t * 9; W.wk.pose(POSE.hug);
      }
      c.light(W.pl1, P(F, 0, 1, 9), '#ff7a1a', 120 * fire);
      c.cam(mix3(TUp(22, 7.5, 22), TUp(16, 6.5, 15), smooth(u)), P(F, -2, 9.5, 0), 46); c.shake(win(t, 2.2, 2.6, 0.08) * 0.5);
    },
    '5-3'(t, u) {
      c.look({ neb: 'dark', stars: 0, key: ['#ffb070', 1.2], rim: ['#ff4a1a', 1.4], hemi: 0.25, bloom: 0.3 }); c.only('furnaceIn'); W.furnaceIn.st.fire = 0.45;
      const run = sramp(t, 0.9, 2.6), moving = run > 0 && run < 1, st = Math.sin(t * 12);
      c.put(W.wk, mix3(V(0, 0.9, 0), P(XUN, 0, 0.5, 0), run).add(V(0, moving ? Math.abs(st) * 0.3 : 0, 0)), yawTo(V(), XUN) + Math.PI * sramp(t, 2.6, 3.3));
      W.wk.pose(run < 1 ? { armL: [0.6, 1.2, 0.9], armR: [0.6, 1.2, 0.9], legL: [st * 0.8, 0.2, 0.8], legR: [-st * 0.8, 0.2, 0.8], head: [-0.2, 0, 0] } : POSE.hug);
      W.wk.st.wind = 0.3;
      c.light(W.pl1, V(0, 5, 0), '#ff8a30', 40 * (0.85 + 0.15 * Math.sin(t * 23))); c.light(W.pl2, P(XUN, 0, 3, 0), '#bfe0ff', 26 * run);
      c.cam(mix3(V(1, 27, -3), V(-1.5, 15.5, -6.5), smooth(u)), mix3(V(), P(XUN, 0, 0.5, 0), sramp(t, 0.8, 3)), 48); c.shake(0.1);
    },
    '5-4'(t, u) {
      c.look({ neb: 'dark', stars: 0, key: ['#ffc090', 1.5], rim: ['#ff5a1a', 1.6], hemi: 0.3, bloom: 0.3 }); c.only('furnaceIn'); W.furnaceIn.st.fire = 0.45;
      const lower = sramp(t, 3.2, 4.0), rub = Math.sin(t * 9) * 0.12, e = sramp(t, 3.5, 5.2), Wp = P(XUN, 0, 0.45, 0);
      c.put(W.wk, Wp, yawTo(XUN, V()));
      W.wk.pose(blendPose({ ...POSE.sit, staff: null, armL: [2.3, -0.25, 2.5 + rub], armR: [2.3, -0.25, 2.5 - rub], head: [0.15, 0, 0] }, { ...POSE.sit, staff: null, head: [-0.1, 0, 0] }, lower));
      W.wk.st.eye = e * (0.85 + 0.15 * Math.sin(t * 9)); W.wk.st.wind = 0.2;
      c.light(W.pl1, P(Wp, 2, 2, -2), '#ffd0a0', 14); c.light(W.pl2, V(0, 5, 0), '#ff8a30', 30);
      c.cam(mix3(P(Wp, 2.6, 1.5, -1.9), P(Wp, 1.9, 1.35, -1.45), smooth(u)), P(Wp, 0, 1.22, 0), 30);
    },
    '5-5'(t, u) {
      c.look({ ...LK.storm, key: ['#ffe2c0', 2.2], rim: ['#ff7a2a', 2.0] }); c.only('heaven', 'tushita');
      const F = P(TU, FURN.x, 0, FURN.z), go = 1.2, kick = 2.9;
      W.tushita.st.lid = 0.25 * sramp(t, 0.5, 1.0) + 0.75 * easeOut(ramp(t, go, go + 0.25));
      W.tushita.st.fire = 1 - 0.6 * ramp(t, kick, kick + 1.5); W.tushita.st.tip = easeIn(ramp(t, kick, 4.5));
      const sf = fx.shaft; sf.visible = t > go && t < kick; sf.position.copy(P(F, 0, 17, 0)); sf.scale.set(5, 900, 5); sf.material.uniforms.uK.value = 1.2 * (1 - ramp(t, go + 0.4, kick));
      if (t > go) {
        const p = t < kick ? bez(P(F, 0, 18, 0), P(F, 3, 52, 2), P(F, 9.5, 13, 1), easeInOut(ramp(t, go, kick))) : mix3(P(F, 9.5, 13, 1), P(F, 13, 15, 4), easeOut(ramp(t, kick, kick + 0.8)));
        const k2 = sramp(t, kick + 0.3, kick + 1.0);
        c.onCloud(p, -Math.PI / 2 + 1.2 * k2, blendPose({ armL: [0.4, 1.2, 0.5], armR: [0.4, 1.2, 0.5], legL: [1.5, 0.05, 0.05], legR: [0.2, 0.2, 1.6], torso: [-0.2, 0, 0] }, POSE.akimbo, k2), { flip: (1 - ramp(t, go, kick - 0.5)) * -10 });
        if (t < kick) W.groups.cloud.visible = false;
      }
      fx.bricks.set((t - kick) / 3.4, P(F, -6, 9, 0), 30, 0.7); fx.red[0].set((t - kick) / 1.2, P(F, 5, 11, 0), 16, 0.6); fx.gold.set((t - go) / 1.0, P(F, 0, 19, 0), 14, 0.3);
      c.flash(Math.max(win(t, go, go + 0.5, 0.08) * 0.8, win(t, kick, kick + 0.35, 0.06) * 0.5), '#ffe2a0');
      c.cam(mix3(TUp(24, 9, 27), TUp(29, 12.5, 32), smooth(u)), P(F, 1, 13, 0), 48); c.shake(win(t, go, go + 0.6, 0.1) * 0.8 + win(t, kick, kick + 0.7, 0.1));
    },
    '5-6'(t, u) {
      c.look({ neb: 'heaven', nebK: 0.5, stars: 0.6, key: ['#ffe2c0', 1.8], rim: ['#ff7a2a', 1.6] }); c.only('huaguo');
      c.put(W.huaguo, V(TU.x - 200, -2500, TU.z), 0, 2.6); // 下界
      const ctr = P(TU, -40, 60 - t * 95, 20);
      fx.bricks.set(0.2 + t * 0.04, ctr, 46, 2.2); fx.red[0].set((t * 0.9) % 1, P(ctr, 0, 20, 0), 40, 2.4); fx.red[1].set((t * 0.9 + 0.5) % 1, P(ctr, 0, 26, 0), 34, 2.0);
      c.cam(P(TU, 60, 170 - t * 60, 150), P(ctr, 0, -60, 0), 46);
    },

    // ───────── 第六幕 ─────────
    '6-1'(t, u) {
      c.look({ ...LK.war, neb: 'fire', key: ['#ffe9d0', 2.5] }); c.only('heaven');
      const M0 = V(0, 70, -170), sweeps = [1.0, 2.5, 3.9];
      c.put(W.wk, M0, t * 5.4); W.wk.pose(POSE.arms, { staff: { pos: [0, 0.78, 0.1], rot: [0, 0, Math.PI / 2], len: 4.8, thick: 2 } });
      fleet(200, (i, o) => {
        const h1 = hash(i), h2 = hash(i + 50), ts = sweeps[i % 3] + hash(i + 3) * 0.5, dn = Math.max(0, t - ts);
        const a = i * 2.399 + Math.min(t, ts) * (0.4 + h1 * 0.5) * (i % 2 ? 1 : -1), r = Math.max(10, 18 + h1 * 50 - Math.min(t, ts) * 2.2) + dn * 26;
        o.position.set(M0.x + Math.cos(a) * r, M0.y + (h2 - 0.5) * 22 + Math.sin(t * 3 + i) * 1.2 - dn * dn * 14, M0.z + Math.sin(a) * r);
        o.lookAt(M0); if (dn > 0) { o.rotateX(dn * 5); o.rotateZ(dn * 7); } o.scale.setScalar(1.4);
      });
      sweeps.forEach((s, k) => { const a = k * 2.2 + 0.5; fx.red[k].set((t - s) / 1.4, P(M0, Math.cos(a) * 14, (k - 1) * 3, Math.sin(a) * 14), 30, 0.5); c.flash(win(t, s, s + 0.5, 0.1) * 0.3, '#ffb060'); });
      const a = 0.5 + t * 0.42; c.cam(P(M0, Math.sin(a) * 11.5, 3.4 + Math.sin(t) * 1.2, Math.cos(a) * 11.5), P(M0, 0, 0.9, 0), 56);
      c.shake(sweeps.reduce((m, s) => Math.max(m, win(t, s, s + 0.5, 0.1)), 0) * 0.8);
    },
    '6-2'(t, u) {
      c.look({ ...LK.war, neb: 'fire', key: ['#ffe9d0', 2.5] }); c.only('heaven');
      const hit = 1.7, k = sramp(t, hit + 0.9, hit + 1.6);
      const p = t < hit ? bez(V(-70, 96, 90), V(-10, 70, 50), V(30, 78, 14), easeIn(t / hit)) : bez(V(30, 78, 14), V(72, 92, 40), V(4, 60, 60), easeOut(ramp(t, hit, hit + 1.3)));
      const swing = { ...POSE.arms, staff: { pos: [0, 0.78, 0.6], rot: [0, 0, Math.PI / 2 + t * 6], len: 3.4, thick: 2 } };
      const boast = { armL: [-0.35, 0.85, 1.7], armR: [2.7, 0.2, 0.1], legL: [0.1, 0.25, 0.1], legR: [-0.15, 0.25, 0], head: [-0.25, 0, 0], staff: { pos: [-0.5, 2.5, 0.2], rot: [0.12, 0, 0], len: 1.3 } };
      c.onCloud(p, lerp(2.2, -0.25, k), blendPose(swing, boast, k), null, t < hit ? 8 : 0); c.big(2.4);
      W.heaven.st.fall = easeIn(ramp(t, hit, 5.6));
      fx.rock[0].set((t - hit) / 1.6, V(38, 84, 2), 40, 2.2); fx.red[0].set((t - hit) / 1.0, V(36, 80, 6), 22, 0.9);
      c.flash(win(t, hit, hit + 0.4, 0.08) * 0.6, '#ffb060');
      c.cam(mix3(V(-30, 30, 128), V(-6, 58, 84), sramp(t, hit + 0.5, hit + 2.2)), mix3(V(12, 76, 0), P(p, 4, 3, 0), sramp(t, hit + 0.5, hit + 2.2)), 50); c.shake(win(t, hit, hit + 0.9, 0.1));
    },
    '6-3'(t, u) {
      c.look({ ...LK.heaven, rim: ['#ff5a2a', 2.2] }); c.only('heaven');
      c.god(W.jade, HA(1.5 + Math.sin(t * 31) * 0.05, 9.3, -51.5), 2.3, POSE.hug, { head: [0.25, Math.sin(t * 3) * 0.3, 0] }, 3.3);
      fleet(40, (i, o) => { const h1 = hash(i), h2 = hash(i + 50), s = (t * 0.25 + h1) % 1; o.position.copy(HA(-120 + 240 * h2 + s * 40, 70 - s * 90 + h1 * 30, 40 + h1 * 120)); o.rotation.set(s * 9 + i, s * 7, i); o.scale.setScalar(2.2); });
      fx.red.forEach((b, k) => b.set((t * 0.6 + k / 3) % 1, HA((k - 1) * 60, 30, 150 + k * 40), 70, 4));
      c.light(W.pl1, HA(0, 20, 60), '#ff7a2a', 900 * (0.7 + 0.3 * Math.sin(t * 9)));
      c.cam(mix3(HA(16.5, 12.4, -63), HA(13.5, 11.8, -60.5), smooth(u)), HA(-1.5, 10.6, -44), 44); c.shake(win(t, 2.6, 3.3, 0.1) * 0.5);
    },
    '6-4'(t, u) {
      c.look(LK.gold); c.only('heaven');
      c.put(W.ling, V(-1500, -560 + 380 * easeOut(ramp(t, 0, 3.4)), -360), Math.PI / 2, 5);
      if (t > 1.8 && t < 4.2) W.ling.halo.material.uniforms.uK.value = 1.9 + 0.7 * Math.sin(t * 5);
      const Wp = HA(-70, 52 + Math.abs(Math.sin(t * 7)) * (t > 4.8 ? 0.3 : 0), 0);
      c.onCloud(Wp, -Math.PI / 2, POSE.point, { torso: [-0.25, 0, 0], armR: [2.0, 0.15, 0.15], staff: { pos: [-0.5, 1.8, 1.0], rot: [0.8, 0, 0] } });
      W.cloud.g.position.y = HALL.y + 52 - 1.02;
      c.flash(1 - ramp(t, 0, 1.2), '#ffe2a0');
      c.cam(mix3(P(Wp, 7, 1.2, 3.4), P(Wp, 5.2, 0.9, 2.6), smooth(u)), V(-1500, 330, -360), 50);
    },
    '6-5'(t, u) {
      c.look(LK.gold); c.only('ling');
      const HP = V(6, 17, 326), Ws = P(HP, 0, 3.7, 0); c.put(W.hand, HP, 0, 0.06);
      if ((t > 0.4 && t < 1.8) || (t > 2.1 && t < 4.8)) W.ling.halo.material.uniforms.uK.value = 1.9 + 0.7 * Math.sin(t * 5);
      const peer = win(t, 3.4, 5.4, 0.5);
      c.put(W.wk, P(Ws, 0, Math.abs(Math.sin(t * 3)) * 0.1, 0), Math.PI); W.wk.pose(POSE.akimbo, { head: [-0.5 + 0.9 * peer, 0, 0] });
      c.cam(mix3(P(Ws, -5.5, 1.6, 12), P(Ws, -4.2, 1.2, 9.5), smooth(u)), V(0, 62, 0), 46);
    },
    '6-6'(t, u) {
      c.look({ neb: 'chase', stars: 0.6 });
      const E0 = V(1500, 300, 1500), k = easeInOut(ramp(t, 0.15, 1.3)), fly = sramp(t, 1.1, 1.6);
      c.onCloud(P(E0, 0, Math.sin(k * Math.PI) * 2.4, 0), Math.PI / 2, blendPose(POSE.up, POSE.fly, fly), { flip: k * TAU * 2 }, 10 * fly);
      W.cloud.g.position.y = E0.y - 1.02 + Math.sin(k * Math.PI) * 1.2;
      c.speed(V(1, 0, 0), sramp(t, 0.9, 1.7), 100, '#dfe8ff', 420);
      c.cam(mix3(P(E0, 6.5, 1.3, 7.6), P(E0, 4.6, 1.0, 6.4), smooth(u)), P(E0, 0.6, 0.8, 0), 42); c.shake(0.25 * fly);
    },
    '6-7'(t, u) {
      c.look({ neb: 'edge', stars: 0.55, key: ['#e8fff4', 2.2], rim: ['#ffb060', 2.0], hemi: 0.5 }); c.only('hand');
      const { C, U, N } = graf(), wr = ramp(t, 3.6, 7.4);
      W.grafMat.uniforms.uReveal.value = wr;
      const nib = C.clone().addScaledVector(U, 66 - 132 * wr), hov = mix3(V(70, 150, 250), V(70, 196, 440), easeOut(ramp(t, 0, 1.8)));
      const p = mix3(hov, nib.clone().addScaledVector(N, 5), sramp(t, 3.1, 3.6)), writing = t > 3.3;
      c.onCloud(p, 0, writing ? { armL: [0.2, 0.4, 0.5], armR: [1.5 + Math.sin(t * 13) * 0.25, 0.1 + Math.cos(t * 11) * 0.15, 0.3], legL: [0.1, 0.2, 0.2], legR: [-0.1, 0.2, 0], head: [-0.2, 0, 0] } : POSE.akimbo, writing ? null : { head: [-0.5, 0, 0] });
      c.big(6);
      const sp = fx.spark; sp.visible = t > 3.6; sp.position.copy(nib).addScaledVector(N, 0.8); sp.scale.setScalar(9);
      c.cam(mix3(V(30, 128, 150), V(46, 236, 342), smooth(ramp(t, 0, 3.4))), mix3(V(70, 205, 520), C, sramp(t, 2.2, 4.2)), 50);
    },
    '6-8'(t, u) {
      c.look({ neb: 'gold', nebK: 0.45, stars: 0.75, key: ['#ffe2a8', 2.4], rim: ['#ffb040', 2.6] }); c.only('hand');
      const { C, U, N } = graf(), k = easeInOut(ramp(t, 0.3, 5.8));
      W.grafMat.uniforms.uReveal.value = 1;
      const p = C.clone().addScaledVector(U, -70).addScaledVector(N, 6);
      c.onCloud(p, Math.PI, POSE.akimbo); c.big(6 + 4 * k);
      const sp = fx.spark; sp.visible = true; sp.position.copy(p); sp.scale.setScalar(8 + 50 * k);
      c.cam(mix3(V(46, 236, 342), V(460, 820, -1150), k), mix3(C, V(0, 40, 120), k), 50);
    },
    '6-9'(t, u) {
      c.look({ neb: 'gold', nebK: 0.6, stars: 0.6, key: ['#ffe2a8', 2.4], rim: ['#ffb040', 2.6], bloom: 0.8 });
      const k = easeInOut(ramp(t, 1.6, 4.6));
      const hg = c.put(W.hand, V(0, -k * 260, 0)); hg.rotation.z = k * Math.PI; hg.updateMatrixWorld(true);
      W.grafMat.uniforms.uReveal.value = 1;
      const run = easeOut(ramp(t, 0.2, 1.8)), p = mix3(V(40 + run * 260, 70 + run * 120, 200 - run * 80), V(160, -330, 160), easeIn(ramp(t, 2.6, 4.6)));
      c.onCloud(p, 1.3, POSE.fly, null, 8); c.big(10);
      const sp = fx.spark; sp.visible = true; sp.position.copy(p); sp.scale.setScalar(60);
      const tips = [[-205, 150, 520], [-70, 190, 600], [70, 200, 610], [200, 160, 540], [430, 60, 80]];
      fx.five.forEach((s, i) => { s.visible = k > 0.05; s.position.copy(hg.localToWorld(V(...tips[i]))); s.scale.setScalar(380 * k); });
      c.flash(ramp(t, 4.3, 5.3), '#ffe2a0');
      c.cam(mix3(V(-520, 560, -980), V(-600, 380, -1100), smooth(u)), V(0, -60 - k * 120, 150), 50); c.shake(k * 0.8);
    },

    // ───────── 尾声 ─────────
    '7-1'(t, u) {
      c.look({ neb: 'stone', stars: 1.0, key: ['#dfe6ff', 2.0], rim: ['#8a9aff', 1.2], hemi: 0.35 }); c.only('wuxing');
      buried(); seal();
      c.cam(mix3(V(70, 30, 170), V(40, 15, 100), smooth(u)), V(14, 40, -30), 46);
    },
    '7-2'(t, u) {
      const warm = sramp(t, 4.2, 6);
      c.look({ neb: 'stone', stars: 1.0 + 0.2 * warm, key: warm > 0.5 ? ['#fff1dc', 2.2] : ['#cfd8ff', 1.9], rim: warm > 0.5 ? ['#ffb060', 1.3] : ['#8a9aff', 1.3], hemi: 0.35 }); c.only('wuxing');
      buried({ head: [-0.3 - 0.3 * smooth(u), 0, 0] });
      c.put(W.snow, BU(0, 6, 2)); W.snow.st.alpha = win(t, 0.3, 4.6, 1);
      c.put(W.petals, BU(0, 6, 2)); W.petals.st.alpha = win(t, 4.6, 9.4, 1);
      const cp = fx.cap, ck = win(t, 1.2, 4.8, 0.9); cp.visible = ck > 0.01; cp.position.copy(W.wk.head.localToWorld(V(0, 0.25, 0))); W.wk.head.getWorldQuaternion(cp.quaternion); cp.scale.set(1, Math.max(0.01, ck), 1);
      sprout(sramp(t, 4.8, 6.6), sramp(t, 6.4, 7.6));
      c.cam(mix3(BU(1.7, 1.5, 4.4), BU(1.2, 1.35, 3.3), smooth(u)), BU(0, 1.25, 0), 34);
    },
    '7-3'(t, u) {
      c.look({ neb: 'home', nebK: 0.5, stars: 1.1, key: ['#fff1dc', 2.2], rim: ['#ffc070', 1.5], hemi: 0.4 }); c.only('wuxing');
      const pk = easeOut(ramp(t, 0, 3.6)), pp = mix3(BU(14, 30, 30), BU(1.7, 1.75, 3.0), pk).add(V(0, Math.sin(t * 1.5) * 0.08, 0));
      buried({ head: [-0.45 + 0.3 * pk, 0.55 * sramp(t, 1.2, 3.0), 0] }); sprout(1, 1);
      c.put(W.pod, pp); c.light(W.pl1, pp, '#ffd9a0', 12);
      c.cam(mix3(BU(-1.5, 1.5, 8.6), BU(-1.1, 1.3, 6.8), smooth(u)), BU(0.7, 1.3, 1.5), 40);
    },
    '7-4'(t, u) {
      c.look({ neb: 'home', nebK: 0.6, stars: 1.1, key: ['#fff1dc', 2.4], rim: ['#ffc070', 1.8] }); c.only('wuxing');
      const peel = easeIn(ramp(t, 1.0, 2.6)), crack = 3.5, split = easeIn(ramp(t, crack - 0.3, 6.2));
      if (peel < 1) { const sg = c.put(W.seal, P(SEAL, peel * 6, peel * 40, peel * 26)); sg.rotation.set(-0.17 - peel * 2, peel * 3, peel * 1.5); sg.scale.setScalar(1 - 0.6 * peel); }
      c.put(W.pod, mix3(P(SEAL, 3.6, -1 + Math.sin(t * 2) * 0.1, 4), V(40, 50, 60), easeInOut(ramp(t, 1.4, 3.4))));
      W.wuxing.st.split = split;
      const sf = fx.shaft, sh = sramp(t, 2.6, crack); sf.visible = sh > 0; sf.position.copy(BU(0, -10, 0)); sf.scale.set(3 + 20 * split, 1600, 3 + 20 * split); sf.material.uniforms.uK.value = 1.1 * sh;
      if (t < crack) { buried({ head: [-0.6, 0, 0] }); sprout(1, 1); }
      else { const j = t - crack; c.put(W.wk, BU(0, 0.35 + j * j * 26 + j * 8, j * 3), 0); W.wk.pose(POSE.up, { flip: j * 8 }); }
      const cp = mix3(V(46, 20, 118), V(60, 28, 142), smooth(u));
      fx.rock.forEach((b, k) => b.set((t - crack - k * 0.25) / 1.8, V((k - 1) * 30, 30, -26), 70, 2.4));
      fx.shards.set((t - crack) / 4, V(0, 30, -24), 90, 2.2);
      fx.flower.set((t - crack) / 3, V(0, 36, -20), 60, 2); fx.flower.obj.lookAt(cp);
      c.flash(t > crack ? 1 - ramp(t, crack + 0.1, crack + 1.2) : 0, '#ffe9b0');
      c.cam(cp, V(4, 42, -25), 48); c.shake(ramp(t, 2.6, crack) * 0.3 + win(t, crack, crack + 1.4, 0.1));
    },
    '7-5'(t, u) {
      c.look({ neb: 'home', nebK: 0.9, stars: 1.3, key: ['#fff1dc', 2.4], rim: ['#58d8ff', 1.6] });
      const d = V(0.8, 0.12, -0.6).normalize(), C0 = V(600, 150, -420), s = 4 + 1.2 * t + 0.35 * t * t;
      const base = P(C0, 2.2, -1.6, 0).addScaledVector(d, s);
      c.onCloud(base, Math.atan2(d.x, d.z), POSE.fly, null, 6);
      c.put(W.pod, P(base, -1.9, 0.9, 1.2).addScaledVector(d, 1.5));
      c.cam(C0, P(C0, 2, -1, 0).addScaledVector(d, 100), 42);
    },
  };

  return {
    out,
    /** 渲染影片时间 time 处的画面状态，返回当前镜头。 */
    frame(time) {
      T = time; core.begin(time);
      const shot = shotAt(time), t = time - shot.start;
      W.reset(T); c.look();
      W.wk.st.eye = shot.gold ? 0.8 : 0;
      R[shot.id](t, t / shot.dur);
      finish();
      return shot;
    },
    /** 片头待机画面 */
    idle(time) {
      T = time; core.begin(time);
      W.reset(T); c.look(LK.dawn); c.only('huaguo'); banner();
      c.put(W.wk, HG(1.8, 0.9, 1.2), 0.45); W.wk.pose(POSE.akimbo, { head: [-0.3, 0, 0] });
      const a = -0.5 + Math.sin(time * 0.05) * 0.1;
      c.cam(HG(Math.sin(a) * 25, 2.5 + Math.sin(time * 0.07), Math.cos(a) * 25), HG(4, 6.8, 0), 44);
      finish();
    },
    has: (id) => !!R[id],
  };
}
