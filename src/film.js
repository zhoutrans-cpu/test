// 导演：每个镜头是一个关于时间的纯函数 run(t, u, c)。
// t = 镜头内秒数，u = 0..1 进度。每帧先 W.reset()，所以时间轴可以任意拖动。
import * as THREE from 'three';
import { TAU, V, lerp, smooth, easeOut, easeIn, easeInOut, ramp, sramp, win, mix3, hash } from './util.js';
import { col } from './base.js';
import { POSE } from './cast.js';
import { STAGE } from './world.js';
import { SHOTS, shotAt } from './script.js';

const { A, SHIP0, WM, W2, LION0, ELE0, PENG0, LC, VIN, BELLY, PLANET, GRIEF, LING, HAND } = STAGE;
const P = (base, x, y, z) => V(base.x + x, base.y + y, base.z + z);
const bez = (a, b, c, t) => V(
  (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * b.x + t * t * c.x,
  (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * b.y + t * t * c.y,
  (1 - t) * (1 - t) * a.z + 2 * (1 - t) * t * b.z + t * t * c.z);

const NEB = {
  void: ['#1a2a6c', '#4a1d6a', 0.5],
  ridge: ['#5a1a14', '#3a1d5a', 0.55],
  dark: ['#000000', '#000000', 0],
  chase: ['#1b2f7a', '#6a3fb0', 0.8],
  red: ['#5a0d0d', '#2a1030', 0.6],
  gold: ['#a8701a', '#e2b657', 0.95],
  home: ['#124a5a', '#a8701a', 0.8],
};
const LOOK_DEF = { neb: 'ridge', nebK: null, stars: 0.9, key: ['#fff1dc', 2.4], rim: ['#ff6a3a', 1.6], hemi: 0.4, bloom: 0.65 };

function blendPose(a, b, k) {
  if (k <= 0) return a; if (k >= 1) return b;
  const out = {};
  for (const f of ['armL', 'armR', 'legL', 'legR', 'head', 'torso']) {
    const x = a[f] || (f[0] === 'a' ? [0.05, 0.18, 0.25] : f[0] === 'l' ? [0, 0.06, 0, 0] : [0, 0, 0]);
    const y = b[f] || (f[0] === 'a' ? [0.05, 0.18, 0.25] : f[0] === 'l' ? [0, 0.06, 0, 0] : [0, 0, 0]);
    out[f] = [0, 1, 2, 3].map((i) => lerp(x[i] || 0, y[i] || 0, k));
  }
  out.staff = k < 0.5 ? a.staff : b.staff;
  return out;
}

export function createDirector(W, camera) {
  const out = { flash: 0, flashColor: '#ffffff', fov: 42, bloom: 0.8 };
  const tmpQ = new THREE.Quaternion(), tmpV = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0);
  let T = 0, keyDir = null;

  const c = {
    W, out,
    only(...names) { for (const n of names) W.groups[n].visible = true; },
    cam(pos, look, fov = 42, roll = 0) {
      camera.position.copy(pos); camera.up.set(0, 1, 0); camera.lookAt(look);
      if (roll) camera.rotateZ(roll);
      out.fov = fov;
    },
    shake(k) {
      if (k <= 0) return;
      camera.position.x += (Math.sin(T * 37.1) + Math.sin(T * 23.3)) * 0.12 * k;
      camera.position.y += (Math.sin(T * 41.7) + Math.sin(T * 19.9)) * 0.12 * k;
      camera.rotateZ(Math.sin(T * 29.3) * 0.006 * k);
    },
    look(o = {}) {
      const L = { ...LOOK_DEF, ...o };
      const n = typeof L.neb === 'string' ? NEB[L.neb] : L.neb;
      const u = W.sky.material.uniforms;
      u.uA.value.set(n[0]); u.uB.value.set(n[1]); u.uK.value = L.nebK ?? n[2];
      W.stars.material.uniforms.uFade.value = L.stars;
      W.key.color.set(L.key[0]); W.key.intensity = L.key[1] * 0.8;
      W.rim.color.set(L.rim[0]); W.rim.intensity = L.rim[1];
      W.hemi.intensity = L.hemi;
      out.bloom = L.bloom;
      keyDir = L.keyDir || null;
    },
    flash(k, color = '#ffffff') { if (k > out.flash) { out.flash = k; out.flashColor = color; } },
    speed(dir, alpha, len = 50, color = '#cfe0ff', speed = 320) {
      const s = W.groups.speed; s.visible = alpha > 0.01;
      const u = s.material.uniforms; u.uAlpha.value = alpha; u.uLen.value = len; u.uColor.value.set(color); u.uSpeed.value = speed;
      c._speedDir = dir;
    },
    put(obj, pos, yaw = 0, scale) {
      const g = obj.g || obj; g.position.copy(pos); g.rotation.set(0, yaw, 0);
      if (scale !== undefined) g.scale.setScalar(scale);
      g.visible = true; return g;
    },
    ship(pos = SHIP0, yaw = Math.PI) { const g = c.put(W.ship, pos, yaw); g.updateMatrixWorld(true); return g; },
    sl(x, y, z) { return W.ship.g.localToWorld(V(x, y, z)); },
    /** 悟空立于龙首 */
    rideBow(pose = POSE.stand, over) {
      const g = W.wk.g; g.visible = true;
      g.position.copy(W.ship.g.localToWorld(W.ship.bow.clone()));
      g.quaternion.copy(W.ship.g.quaternion); g.scale.setScalar(1);
      W.wk.pose(pose, over); g.updateMatrixWorld(true);
    },
    wl(x, y, z) { W.wk.g.updateMatrixWorld(true); return W.wk.g.localToWorld(V(x, y, z)); },
    /** 悟空踏筋斗云 */
    onCloud(pos, yaw, pose = POSE.fly, over, trail = 0) {
      c.put(W.wk, pos, yaw); W.wk.pose(pose, over);
      c.put(W.cloud, P(pos, 0, -1.02, 0), yaw); W.cloud.st.trail = trail;
    },
    pod(pos) { c.put(W.pod, pos); },
    light(l, pos, color, intensity) { l.position.copy(pos); l.color.set(color); l.intensity = intensity; },
    face(obj, target) { (obj.g || obj).lookAt(target); },
  };

  const swarm = (center, t, mode = 'idle') => {
    W.groups.imps.visible = true;
    W.imps.set((i, o) => {
      const h1 = hash(i), h2 = hash(i + 50), h3 = hash(i + 99);
      const a = i * 2.399 + t * (0.15 + h1 * 0.3) * (i % 2 ? 1 : -1);
      if (mode === 'flee') {
        const r = 26 + h1 * 70 + t * 46 * (0.5 + h2), d = V(Math.cos(a), (h2 - 0.4) * 0.8, Math.sin(a));
        o.position.copy(center).addScaledVector(d, r);
        o.lookAt(tmpV.copy(o.position).add(d));
        return;
      }
      const r = 34 + h1 * 90;
      o.position.set(center.x + Math.cos(a) * r, center.y + (h2 - 0.45) * 60 + Math.sin(t * 2 + i) * 1.5, center.z + Math.sin(a) * r * 0.6 + 10);
      o.rotation.y = -a + (i % 2 ? 0 : Math.PI); o.scale.setScalar(0.8 + h3 * 0.7);
    });
  };
  const trio = (t) => {
    c.put(W.lion, LION0, 0.12, 22); c.put(W.ele, ELE0, -0.12, 20); c.put(W.peng, PENG0);
    W.lion.g.position.y += Math.sin(t * 0.9) * 1.5; W.ele.g.position.y += Math.sin(t * 0.8 + 1) * 1.5;
  };
  const mouthW = () => { W.lion.g.updateMatrixWorld(true); return W.lion.u.localToWorld(W.lion.mouth.clone()); };

  // ════════════════════════ 镜头表 ════════════════════════
  const R = {
    // ───────── 序幕 ─────────
    '0-1'(t, u) {
      c.look({ neb: 'void', rim: ['#6aa8ff', 1.4] });
      const z = 900 + 2600 * Math.pow(1 - ramp(t, 0, 4.4), 3);
      c.ship(V(0, 100, z)); W.ship.st.thrust = 1.6 * (1 - u) + 0.2;
      c.rideBow();
      c.speed(V(0, 0, -1), 1 - ramp(t, 0.4, 2.4), 80);
      c.flash(win(t, 0.15, 1.3, 0.3) * 0.55, '#bcd8ff');
      c.cam(V(44, 113, 842), V(0, 101, z - 8), 44);
      c.shake(0.5 * (1 - u));
    },
    '0-2'(t, u) {
      c.look({ neb: 'void', nebK: 0.06, stars: 0.02, rim: ['#ff5a2a', 1.0], key: ['#dfe8ff', 1.7] });
      c.ship(); c.rideBow();
      c.cam(c.sl(...mix3(V(-1.9, 4.5, 12.2), V(-1.4, 4.1, 13.5), smooth(u)).toArray()), c.sl(0.9, 3.5, 40), 40);
    },
    '0-3'(t, u) {
      const e = sramp(t, 1.3, 2.8);
      c.look({ neb: 'void', nebK: 0.15, stars: 0.12, key: ['#ffe2b0', 1.5 + e * 0.5], rim: ['#ff5a2a', 1.2] });
      c.ship(); c.rideBow(POSE.stand, { head: [0.05, 0, 0] });
      W.wk.st.eye = e * (0.85 + 0.15 * Math.sin(t * 9));
      c.cam(c.wl(...mix3(V(0.8, 1.42, 3.4), V(0.52, 1.34, 2.5), smooth(u)).toArray()), c.wl(0, 1.22, 0), 30);
      c.flash(ramp(t, 4.5, 5) * 0.9, '#ffd070');
    },
    '0-4'(t, u) {
      c.look({ neb: 'ridge' });
      c.only('ridge'); c.ship(); c.rideBow();
      c.flash(1 - ramp(t, 0, 0.9), '#ffd070');
      c.cam(mix3(V(36, 142, 992), V(125, 255, 1125), smooth(u)), V(0, 35, 150), 34);
    },
    '0-5'(t, u) {
      c.look({ neb: 'ridge' });
      c.only('ridge'); c.ship();
      const draw = sramp(t, 4.5, 5.3), aimK = sramp(t, 5.9, 6.6);
      const staffLen = 0.12 + 0.88 * easeOut(ramp(t, 4.7, 5.5)) + 0.7 * sramp(t, 6.4, 7.6);
      const drawn = { armL: [0.1, 0.3, 0.4], armR: [2.5, 0.35, 0.5], head: [-0.1, 0, 0], legL: [0.05, 0.14, 0], legR: [-0.05, 0.14, 0], staff: { pos: [-0.62, 1.75, 0.2], rot: [0.25, 0, -0.3], len: staffLen } };
      const aimed = { ...POSE.point, staff: { pos: [-0.5, 0.78, 0.6 + staffLen * 1.2], rot: [1.5, 0, 0], len: staffLen, thick: 1 + aimK * 0.4 } };
      const base = { ...POSE.bare, head: [-0.12, 0, 0] };
      c.rideBow(blendPose(blendPose(base, drawn, draw), aimed, aimK));
      c.put(W.holo, c.sl(0.15, 3.95, 18.9)); W.holo.g.quaternion.copy(W.ship.g.quaternion);
      W.holo.st.on = 1 - ramp(t, 3.9, 4.3);
      c.flash(win(t, 4.7, 5.3, 0.15) * 0.25, '#ffd070');
      c.cam(c.sl(...mix3(V(-5.6, 3.8, 21.8), V(-4.6, 3.6, 20.5), smooth(u)).toArray()), c.sl(0.1, 3.6, 17.7), 36);
    },

    // ───────── 第一幕 ─────────
    '1-1'(t, u) {
      c.look({ neb: 'ridge' }); c.only('ridge', 'imps');
      const B0 = V(-205, 104, 455), dx = t * 6;
      W.imps.set((i, o) => {
        if (i >= 8) return false;
        o.position.set(B0.x + dx - i * 6 + 14, B0.y + Math.sin(i * 1.3 + t * 1.5) * 0.5, B0.z - (i % 2) * 2.4);
        o.rotation.y = Math.PI / 2; o.scale.setScalar(1.5);
      });
      const xx = B0.x + dx - 35;
      c.put(W.xzf, V(xx, B0.y + Math.sin(t * 1.7) * 0.3, B0.z + 0.8), Math.PI / 2);
      W.xzf.st.clap = (t * 2) % 1 < 0.22 ? 1 : 0;
      c.cam(V(-233 + dx * 0.55, 105.5, 468.5), V(xx + 5.5, B0.y + 0.5, B0.z), 40);
    },
    '1-2'(t, u) {
      c.look({ neb: 'ridge' }); c.only('ridge', 'imps');
      const Q = V(-262 + t * 5, 104.5, 461), morph = 2.05;
      W.imps.set((i, o) => { if (i >= 8) return false; o.position.set(Q.x + 78 - i * 6, 104 + Math.sin(i * 1.3 + t * 1.5) * 0.5, 455 - (i % 2) * 2.4); o.rotation.y = Math.PI / 2; o.scale.setScalar(1.5); });
      c.put(W.xzf, P(Q, 30, -0.4, -5), Math.PI / 2);
      if (t < morph) {
        c.onCloud(Q, Math.PI / 2, { armR: [2.5, 0.25, 2.1], armL: [0.3, 0.3, 0.7], legL: [0.2, 0.15, 0.3], legR: [-0.1, 0.15, 0.1], head: [-0.1, 0, 0] });
      } else {
        const go = easeIn(ramp(t, 3.3, 5)) * 34;
        c.put(W.fake, P(Q, go, Math.sin(t * 4) * 0.2, 0), Math.PI / 2);
        W.fake.g.rotation.z = Math.sin(t * 6) * 0.12 * (1 - ramp(t, 2.1, 3.4));
        W.fake.g.scale.setScalar(0.6 + 0.4 * easeOut(ramp(t, morph, morph + 0.4)));
      }
      W.fx.gold.set((t - morph + 0.1) / 1.0, Q, 6, 0.1);
      c.flash(win(t, morph - 0.1, morph + 0.5, 0.12) * 0.55, '#ffd070');
      c.cam(P(Q, 3.8, 1.1, 7.2), P(Q, 1.0, 0.3, 0), 36);
    },
    '1-3'(t, u) {
      c.look({ neb: 'ridge' }); c.only('ridge');
      const B = V(-200 + t * 5, 104, 455);
      c.put(W.xzf, P(B, 0, Math.sin(t * 1.7) * 0.3, 0), Math.PI / 2);
      c.put(W.fake, P(B, -1.4 + sramp(t, 0, 1.2) * 0.8, 0.3 + Math.sin(t * 2.1 + 1) * 0.3, 6 - sramp(t, 0, 1.5) * 1.2), Math.PI / 2 + 0.14);
      W.fake.g.rotation.z = 0.12;
      W.fake.st.lamp = t > 0.2 && t < 2.7 ? 1 + 0.5 * Math.sin(t * 22) : 1;
      W.xzf.st.lamp = t > 2.9 && t < 4.9 ? 1 + 0.5 * Math.sin(t * 22) : 1;
      W.xzf.st.clap = t > 2.9 ? ((t * 3) % 1 < 0.3 ? 1 : 0) : 0;
      c.cam(P(B, 8.2, 1.5, 9.2), P(B, 0, 0.2, 3.0), 34);
    },
    '1-4'(t, u) {
      c.look({ neb: 'ridge', rim: ['#3ad0ff', 2.2] }); c.only('ridge');
      c.put(W.lion, LION0, 0.22, 22);
      const open = sramp(t, 0.8, 2.3);
      Object.assign(W.lion.st, { jaw: 0.1 + 0.86 * open, disc: sramp(t, 1.2, 2.6) * 1.4, mane: 1 + 0.2 * open + 0.03 * Math.sin(t * 30) * open });
      const m = mouthW();
      W.fx.suck.forEach((b, k) => b.set(open > 0.4 ? 1 - ((t * 0.5 + k * 0.5) % 1) : 0, m, 90));
      c.cam(mix3(P(LION0, 36, -15, 104), P(LION0, 25, -10, 86), smooth(u)), P(LION0, -24, -5, 8), 40);
      c.shake(0.3 * open);
    },
    '1-5'(t, u) {
      c.look({ neb: 'ridge', rim: ['#7ff3ff', 1.8] }); c.only('ridge');
      c.put(W.ele, ELE0, -0.22, 20);
      Object.assign(W.ele.st, { reach: sramp(t, 0.5, 1.9), beam: sramp(t, 1.5, 2.1), beamLen: 3.2 });
      W.ele.tick(T); W.ele.g.updateMatrixWorld(true);
      const d = 3.0 - 2.0 * sramp(t, 2.2, 4.8);
      c.put(W.slab, W.ele.tip.localToWorld(V(0, -d, 0)), 0, 0.8);
      W.slab.g.rotation.set(t * 0.9, t * 0.6, 0.4);
      c.cam(mix3(P(ELE0, -36, -18, 108), P(ELE0, -24, -13, 90), smooth(u)), P(ELE0, -26, -12, 10), 40);
    },
    '1-6'(t, u) {
      c.look({ neb: 'ridge', rim: ['#ffb040', 2.4] }); c.only('ridge');
      c.put(W.peng, PENG0, 0.2);
      const flap = win(t, 2.7, 4.7, 0.5);
      Object.assign(W.peng.st, { fold: 1 - sramp(t, 0.4, 2.0), phase: Math.PI / 2 + Math.max(0, t - 2.9) * 4.6, amp: 0.1 + 0.7 * flap, lift: 0.15 });
      W.fx.gold.set((t - 3.25) / 1.8, PENG0, 90, 0.9);
      c.cam(mix3(P(PENG0, -27, -23, 86), P(PENG0, -19, -16, 72), smooth(u)), P(PENG0, -19, 1, 0), 44);
    },
    '1-7'(t, u) {
      c.look({ neb: 'ridge' }); c.only('ridge');
      const B = V(-140, 104, 455), hit = 1.75, w = P(B, -1.6, 0.6, 0.4);
      const tb = Math.max(0, t - hit);
      c.put(W.xzf, P(B, 2.0 + tb * 2.6, -tb * tb * 1.7, tb * 1.1), Math.PI / 2);
      W.xzf.g.rotation.z = tb * 5; W.xzf.g.rotation.x = tb * 3;
      W.xzf.st.lamp = 1 - ramp(t, hit, hit + 0.15);
      if (t < 0.75) c.put(W.fake, P(B, -1.6, 0.3, 0.4), Math.PI / 2);
      else {
        const k = easeIn(ramp(t, 1.3, hit)), back = sramp(t, 2.2, 2.8);
        const swing = { armL: [-0.35, 0.85, 1.7], armR: [2.7 - 1.5 * k, 0.2, 0.3], legL: [0.2, 0.2, 0.2], legR: [-0.2, 0.2, 0], torso: [0.25 * k, 0, 0], staff: { pos: [-0.45, 1.5 - 0.6 * k, 0.3 + 1.2 * k], rot: [-0.4 + 1.9 * k, 0, 0], len: 1.2 } };
        c.onCloud(w, Math.PI / 2, blendPose(swing, POSE.akimbo, back));
      }
      W.fx.gold.set((t - 0.65) / 1.0, w, 5, 0.1);
      c.flash(win(t, 0.6, 1.2, 0.12) * 0.5, '#ffd070');
      c.cam(P(B, -4.4, 1.3, 7.8), P(B, 0.4, 0.6, 0), 34);
      c.shake(win(t, hit, hit + 0.4, 0.1) * 0.5);
    },

    // ───────── 第二幕 ─────────
    '2-1'(t, u) {
      c.look({ neb: 'ridge' }); c.only('ridge'); trio(t);
      W.lion.st.jaw = 0.3 + 0.25 * Math.sin(t * 3); W.lion.st.disc = 0.4;
      Object.assign(W.peng.st, { phase: t * 2, amp: 0.22 });
      swarm(A, t);
      const p = mix3(V(0, 104, 850), V(0, 111, 580), easeInOut(u));
      c.onCloud(p, Math.PI, POSE.fly, null, 7);
      c.speed(V(0, 0, -1), 0.5, 40);
      c.cam(P(p, 5.5, 2.7, 10.5), P(p, -1, 3.4, -60), 50);
      c.shake(0.2);
    },
    '2-2'(t, u) {
      c.look({ neb: 'ridge' }); c.only('ridge', 'imps'); trio(t);
      const sweeps = [1.2, 2.7, 4.1];
      c.put(W.wk, WM, t * 5.4);
      W.wk.pose(POSE.arms, { staff: { pos: [0, 0.78, 0.1], rot: [0, 0, Math.PI / 2], len: 4.6, thick: 2 } });
      W.imps.set((i, o) => {
        const h1 = hash(i), h2 = hash(i + 50), ts = sweeps[i % 3] + hash(i + 3) * 0.45;
        if (hash(i + 9) < 0.88 && t > ts) return false;
        const a = i * 2.399 + t * (0.5 + h1 * 0.6) * (i % 2 ? 1 : -1), r = Math.max(9, 16 + h1 * 46 - t * 2.2);
        o.position.set(WM.x + Math.cos(a) * r, WM.y + (h2 - 0.5) * 18 + Math.sin(t * 3 + i) * 1.2, WM.z + Math.sin(a) * r);
        o.lookAt(WM);
      });
      sweeps.forEach((s, k) => {
        const a = k * 2.2 + 0.5;
        W.fx.red[k].set((t - s) / 1.4, P(WM, Math.cos(a) * 14, (k - 1) * 3, Math.sin(a) * 14), 30, 0.5);
        c.flash(win(t, s, s + 0.5, 0.1) * 0.3, '#ffb060');
      });
      const a = 0.5 + t * 0.42;
      c.cam(P(WM, Math.sin(a) * 10.5, 3.2 + Math.sin(t) * 1.2, Math.cos(a) * 10.5), P(WM, 0, 0.9, 0), 56);
      c.shake(sweeps.reduce((m, s) => Math.max(m, win(t, s, s + 0.5, 0.1)), 0) * 0.8);
    },
    '2-3'(t, u) {
      c.look({ neb: 'ridge', rim: ['#8fd8ff', 1.8] }); c.only('ridge'); trio(t);
      const pp = V(0, 172, 506);
      c.put(W.peng, pp); W.peng.g.rotation.x = 0.35;
      Object.assign(W.peng.st, { phase: t * 5, amp: 0.45, talon: 0.6 });
      const k1 = sramp(t, 1.0, 2.6), top = P(W2, 0, 8.4, 0);
      const vg = c.put(W.vase, mix3(P(pp, 0, -6, 2), top, k1), 0, lerp(0.22, 1.8, k1));
      vg.rotation.x = Math.PI * k1; vg.rotation.z = (1 - k1) * 2;
      W.vase.beam.visible = t > 2.5;
      W.vase.beam.material.uniforms.uK.value = 1.3 * sramp(t, 2.5, 3.0) * (0.85 + 0.15 * Math.sin(t * 40));
      const k = easeIn(ramp(t, 3.3, 5.3));
      if (t < 5.3) {
        c.put(W.wk, P(WM, 0, 17.2 * k, 0), Math.PI + k * 14, 1 - 0.82 * k);
        W.wk.pose(k > 0 ? POSE.up : POSE.stand, k > 0 ? { flip: Math.sin(t * 9) * 0.4 } : { head: [-0.55, 0, 0] });
      }
      c.flash(ramp(t, 5.2, 6) * 1.0, '#ffffff');
      c.cam(mix3(P(WM, -13, -5.5, 21), P(WM, -10, -4.6, 17), smooth(u)), mix3(P(WM, 0, 10, 0), P(WM, 0, 15, 0), smooth(u)), 52);
    },
    '2-4'(t, u) {
      c.look({ neb: 'dark', stars: 0, key: ['#9fb8ff', 1.0], rim: ['#4060ff', 0.5], hemi: 0.14 });
      c.only('vin');
      c.put(W.wk, P(VIN, 0, 0.42, 0)); W.wk.pose(POSE.sit); W.wk.st.wind = 0;
      c.light(W.pl1, P(VIN, 0, 9, 0), '#aab8ff', 46);
      c.flash(1 - ramp(t, 0, 1.2), '#ffffff');
      c.cam(mix3(P(VIN, 0, 20, 0.8), P(VIN, 0, 8.5, 7.8), smooth(u)), P(VIN, 0, 1, 0), 44);
    },
    '2-5'(t, u) {
      const fire = sramp(t, 1.7, 3.3), fl = 0.8 + 0.2 * Math.sin(t * 31);
      c.look({ neb: 'dark', stars: 0, key: ['#ffd0a0', 0.9 + fire * 0.8], rim: ['#40c0ff', 0.5 + fire * 1.4], hemi: 0.14 });
      c.only('vin');
      W.vin.flames.mat.uniforms.uLevel.value = fire; W.vin.wallMat.uniforms.uGlow.value = fire;
      if (t < 2.3) { c.put(W.wk, P(VIN, 0, 0.42, 0)); W.wk.pose(POSE.sit, { head: [-0.2, Math.sin(t * 2) * 0.4, 0] }); }
      else {
        const h = Math.sin((t - 2.3) * 9);
        c.put(W.wk, P(VIN, 0, 0.94 + Math.abs(h) * 0.5, 0), Math.sin(t * 5) * 0.4);
        W.wk.pose(POSE.arms, { legL: [Math.max(0, h) * 1.3, 0.2, Math.max(0, h) * 1.6], legR: [Math.max(0, -h) * 1.3, 0.2, Math.max(0, -h) * 1.6], armL: [0.6, 1.2 + h * 0.3, 0.9], armR: [0.6, 1.2 - h * 0.3, 0.9] });
      }
      W.wk.st.wind = 0.3;
      c.light(W.pl1, P(VIN, 6, 2.5, 0), '#ff8a30', 90 * fire * fl);
      c.light(W.pl2, P(VIN, -6, 2.5, 0), '#30b0ff', 90 * fire * fl);
      c.cam(mix3(P(VIN, 3.7, 2.1, 6.7), P(VIN, 2.9, 2.0, 5.7), smooth(u)), P(VIN, 0, 1.4, 0), 40);
      c.shake(0.12 * fire);
    },
    '2-6'(t, u) {
      const fl = 0.8 + 0.2 * Math.sin(t * 31);
      c.look({ neb: 'dark', stars: 0, key: ['#ffd0a0', 1.4], rim: ['#40c0ff', 1.8], hemi: 0.16 });
      c.only('vin');
      W.vin.flames.mat.uniforms.uLevel.value = 1; W.vin.wallMat.uniforms.uGlow.value = 1;
      c.put(W.wk, P(VIN, 0, 0.94, 0));
      const reach = sramp(t, 0.3, 1.3);
      W.wk.pose(POSE.bare, { armR: [0.1 + 2.75 * reach, 0.28 + 0.3 * reach, 0.35 + 2.0 * reach], head: [0.22 * reach, 0, 0] });
      W.wk.st.hairs = sramp(t, 1.0, 3.0); W.wk.st.wind = 0.3;
      c.light(W.pl1, P(VIN, 6, 2.5, 0), '#ff8a30', 90 * fl); c.light(W.pl2, P(VIN, -6, 2.5, 0), '#30b0ff', 90 * fl);
      c.cam(mix3(P(VIN, -1.8, 2.6, -3.5), P(VIN, -1.2, 2.5, -2.7), smooth(u)), P(VIN, 0, 2.16, 0), 30);
    },
    '2-7'(t, u) {
      const fl = 0.8 + 0.2 * Math.sin(t * 31), hole = ramp(t, 3.5, 4.0);
      c.look({ neb: 'dark', stars: 0, key: ['#ffd0a0', 1.4], rim: ['#40c0ff', 1.6], hemi: 0.16 });
      c.only('vin');
      W.vin.flames.mat.uniforms.uLevel.value = 1; W.vin.wallMat.uniforms.uGlow.value = 1;
      c.put(W.wk, P(VIN, 3.4, 0.94, 0), Math.PI / 2);
      W.wk.pose(POSE.bare, { armL: [1.4, -0.1, 0.25], armR: [1.4, -0.1, 0.25], torso: [0.22, 0, 0], legL: [0.4, 0.15, 0.4], legR: [-0.3, 0.15, 0.1] });
      W.wk.st.wind = 0.3;
      const { drill, bit, bow, ray, sparks } = W.vin, y = 1.72;
      drill.visible = true; drill.position.set(5.3 + 3.2 * sramp(t, 0.3, 1.6), y, 0);
      bit.rotation.x = t * 34; bow.rotation.x = Math.PI / 2; bow.position.set(-0.3, 0, Math.sin(t * 15) * 0.42);
      sparks.set(t > 1.6 && t < 3.8 ? ((t - 1.6) * 2.4) % 1 : 0, V(8.9, y, 0), 2.4);
      ray.visible = hole > 0; const Lr = 15 * easeOut(ramp(t, 3.5, 4.3)); ray.scale.set(1 + hole, Math.max(0.01, Lr), 1 + hole); ray.position.set(9 - Lr / 2, y, 0);
      c.light(W.pl1, P(VIN, 7.5, y, 0), '#ffffff', 60 * fl * (1 - hole) + 90 * hole);
      c.light(W.pl2, P(VIN, -6, 2.5, 0), '#30b0ff', 90 * fl);
      c.flash(ramp(t, 4.9, 5.5) * 0.9, '#ffffff');
      c.cam(mix3(P(VIN, 1.0, 2.7, 5.4), P(VIN, 2.4, 2.3, 4.2), smooth(u)), P(VIN, 6.4, 1.85, 0), 40);
      c.shake(win(t, 1.6, 3.8, 0.2) * 0.1);
    },
    '2-8'(t, u) {
      c.look({ neb: 'ridge' }); c.only('ridge'); trio(t);
      const boom = 2.2, e = easeOut(ramp(t, boom, boom + 1.4));
      const pp = V(0, 172 + 22 * e, 506 - 44 * e);
      c.put(W.peng, pp); W.peng.g.rotation.x = 0.3 - 0.5 * e; Object.assign(W.peng.st, { phase: t * 5, amp: 0.45 });
      W.lion.g.position.z -= 14 * e; W.ele.g.position.z -= 14 * e; W.lion.st.eye = 1 - 0.6 * e;
      const top = P(W2, 0, 8.4, 0);
      if (t < boom) {
        const j = ramp(t, 0.8, boom) * 0.25;
        const vg = c.put(W.vase, P(top, Math.sin(t * 61) * j, Math.sin(t * 47) * j, 0), 0, 1.8);
        vg.rotation.x = Math.PI; W.vase.mat.uniforms.uCrack.value = ramp(t, 0.2, boom - 0.05);
      } else {
        c.put(W.wk, W2, Math.PI);
      }
      const cp = mix3(P(W2, 10, 3, 62), P(W2, 5, 6, 84), smooth(u));
      W.fx.flower.set((t - boom) / 3.6, W2, 31, 1.7); W.fx.flower.obj.lookAt(cp);
      W.fx.shards.set((t - boom) / 5, W2, 48, 1);
      const sh = W.fx.shell; sh.visible = t > boom && t < boom + 1.9; sh.position.copy(W2); sh.scale.setScalar(1 + 44 * e);
      sh.material.uniforms.uAlpha.value = 1 - ramp(t, boom + 0.2, boom + 1.9);
      c.flash(t > boom ? 1 - ramp(t, boom + 0.08, boom + 0.95) : 0, '#ffffff');
      c.cam(cp, P(W2, 0, 5, 0), 46);
      c.shake(ramp(t, 1.0, boom) * 0.25 + win(t, boom, boom + 1.2, 0.1) * 0.9);
    },
    '2-9'(t, u) {
      c.look({ neb: 'void', nebK: 0.7, key: ['#fff6e6', 2.6], rim: ['#ffffff', 2.6] });
      const k = sramp(t, 1.7, 2.4);
      const dust = { ...POSE.stand, armL: [0.25 + 0.3 * Math.sin(t * 13), 0.4, 0.55], head: [0.3, 0.2, 0] };
      c.put(W.wk, W2, Math.PI - 0.25); W.wk.pose(blendPose(dust, POSE.point, k));
      W.fx.shards.set((3.3 + t) / 5, W2, 48, 1);
      W.fx.flower.set(0.9 + t * 0.03, W2, 31, 0.5);
      c.cam(mix3(P(W2, 2.7, -1.1, -4.7), P(W2, 2.0, -0.95, -3.8), smooth(u)), P(W2, 0, 0.5, 0), 40);
    },

    // ───────── 第三幕 ─────────
    '3-1'(t, u) {
      c.look({ neb: 'ridge', rim: ['#3ad0ff', 2.4] }); c.only('ridge');
      c.put(W.ele, P(ELE0, 34, 0, -24), -0.2, 20); c.put(W.peng, PENG0);
      const open = easeOut(ramp(t, 0.3, 1.4));
      c.put(W.lion, LC, 0, 22); W.lion.g.rotation.z = Math.sin(t * 40) * 0.012 * open;
      Object.assign(W.lion.st, { jaw: 0.15 + 0.83 * open, disc: 1.6 * open, mane: 1 + 0.35 * open + 0.04 * Math.sin(t * 34) });
      const m = mouthW();
      W.fx.suck.forEach((b, k) => b.set(1 - ((t * 0.7 + k * 0.5) % 1), m, 100));
      c.cam(mix3(P(LC, 10, -9, 76), P(LC, 5, -7, 54), smooth(u)), P(LC, 0, -5, 12), 44);
      c.shake(0.6 * open);
    },
    '3-2'(t, u) {
      c.look({ neb: 'ridge', rim: ['#3ad0ff', 2.2] }); c.only('ridge');
      c.put(W.lion, LC, 0, 22);
      const shut = ramp(t, 4.7, 4.92);
      Object.assign(W.lion.st, { jaw: 0.98 * (1 - shut) + 0.02, disc: 1.6 * (1 - shut), mane: 1.3 });
      const m = mouthW(), s = easeIn(ramp(t, 0.2, 4.6)), dive = sramp(t, 2.5, 3.1);
      W.fx.suck.forEach((b, k) => b.set(shut < 1 ? 1 - ((t * 0.7 + k * 0.5) % 1) : 0, m, 100));
      if (t < 4.62) {
        const p = mix3(W2, m, s); p.x += Math.sin(t * 3) * 5 * (1 - s); p.y += Math.cos(t * 2.3) * 3 * (1 - s);
        const g = c.put(W.wk, p, 0, 1 - 0.55 * s);
        g.lookAt(m);
        W.wk.pose(blendPose(POSE.arms, { ...POSE.up, torso: [1.45, 0, 0], staff: { pos: [-0.3, 1.9, 0.3], rot: [0, 0, 0] } }, dive), { flip: (1 - dive) * t * 7 });
      }
      c.flash(ramp(t, 4.72, 4.92), '#000000');
      const along = m.clone().sub(W2).normalize(), cp = mix3(W2, m, Math.min(s, 0.9));
      cp.addScaledVector(along, -(7.5 - 3 * s)).add(V(2.8 * (1 - s * 0.7), 1.9 * (1 - s * 0.5), 0));
      c.cam(cp, mix3(cp, m, 0.999), 50);
      c.shake(0.25 + s * 0.6);
    },
    '3-3'(t, u) {
      c.look({ neb: 'void', rim: ['#ff6a3a', 1.2] });
      const g = c.ship(); g.rotation.z = Math.sin(t * 7) * 0.02; g.updateMatrixWorld(true);
      c.flash(1 - ramp(t, 0.1, 0.8), '#000000');
      c.pod(c.sl(...W.ship.dock.toArray()));
      const talk = (t > 0.3 && t < 3.3) || (t > 3.6 && t < 6.2);
      W.ship.st.eye = talk ? 1 + 0.7 * Math.sin(t * (t < 3.4 ? 26 : 12)) : 1;
      c.cam(c.sl(...mix3(V(-10.5, 6.2, 29.5), V(-8.5, 5.4, 26.5), smooth(u)).toArray()), c.sl(0, 2.5, 13), 40);
    },
    '3-4'(t, u) {
      const beat = Math.pow(0.5 + 0.5 * Math.sin(T * 5.2), 6), fl = 0.8 + 0.2 * Math.sin(t * 29);
      c.look({ neb: 'dark', stars: 0, key: ['#ff9a6a', 0.9], rim: ['#ff2a2a', 1.3], hemi: 0.3 });
      c.only('belly');
      c.put(W.wk, P(BELLY, -2.35, -2.2, 0.2), Math.PI / 2);
      W.wk.pose(POSE.sit, { armR: [1.2, 0.05, 0.45], head: [0.1, Math.sin(t * 0.8) * 0.3, 0], staff: { pos: [-0.3 + Math.sin(t * 3) * 0.12, 1.32, 1.55 + Math.cos(t * 3) * 0.12], rot: [1.95, 0, 0.1], len: 0.5 } });
      W.wk.st.wind = 0.15;
      c.light(W.pl1, P(BELLY, 0, -2.4, 0.6), '#ff8a30', 30 * fl);
      c.light(W.pl2, P(BELLY, 6, 5, -6), '#ff2020', 60 + 140 * beat);
      c.cam(mix3(P(BELLY, 8.5, 2.6, 13), P(BELLY, 3.9, 0.0, 6.6), smooth(u)), mix3(P(BELLY, 1, 1.5, -3), P(BELLY, -1.0, -1.1, 0), smooth(u)), 44);
    },
    '3-5'(t, u) {
      const up = easeOut(ramp(t, 1.6, 2.1)), hit = win(t, 2.03, 3.0, 0.12), fl = 0.8 + 0.2 * Math.sin(t * 29);
      c.look({ neb: 'dark', stars: 0, key: ['#ff9a6a', 1.0 + hit], rim: ['#ff2a2a', 1.3], hemi: 0.3 });
      c.only('belly');
      W.belly.caveMat.uniforms.uHit.value = hit;
      if (t < 1.6) {
        c.put(W.wk, P(BELLY, Math.sin(t * 4) * 4, -1 + Math.abs(Math.sin(t * 3.9)) * 7, 2), Math.PI / 2);
        W.wk.pose(POSE.up, { flip: t * 9 });
      } else {
        const a = t * 5, wy = -0.5 + Math.sin(t * 5) * 0.8;
        c.put(W.wk, P(BELLY, Math.cos(a) * 0.75, wy, 2 + Math.sin(a) * 0.75), Math.PI * 1.5 - a);
        W.wk.pose(POSE.bare, { armL: [1.45, -0.2, 0.3], armR: [1.45, -0.2, 0.3], legL: [0.9, 0.3, 1.5], legR: [0.7, 0.3, 1.3], staff: { pos: [0, -wy, 0.75], rot: [0, 0, 0], len: 0.3 + 9.2 * up, thick: 2.4 } });
      }
      c.light(W.pl1, P(BELLY, 0, -2.4, 0.6), '#ff8a30', 30 * fl);
      c.light(W.pl2, P(BELLY, 6, 5, -6), '#ff2020', 120);
      c.cam(mix3(P(BELLY, 11, -3, 17), P(BELLY, 9, -2, 14), smooth(u)), P(BELLY, 0, 0.5, 2), 56);
      c.shake(hit * 1.2);
    },
    '3-6'(t, u) {
      c.look({ neb: 'ridge' }); c.only('ridge');
      c.put(W.ele, P(ELE0, 34, 0, -24), -0.2, 20); c.put(W.peng, PENG0);
      const lp = (x) => P(LC, Math.sin(x * 1.9) * 36, -x * 7 + Math.sin(x * 4) * 5, -x * 9);
      const g = c.put(W.lion, lp(t), 0, 22); g.rotation.z = t * 4.4; g.rotation.x = Math.sin(t * 5) * 0.5;
      Object.assign(W.lion.st, { jaw: 0.5 + 0.4 * Math.sin(t * 10), eye: 0.25, mane: 1.15 });
      const hits = [0.7, 1.9, 3.0];
      hits.forEach((h, k) => W.fx.rock[k].set((t - h) / 1.3, P(lp(h), 0, -14, 6), 50, 1.6));
      c.cam(V(66, 152, 568), mix3(LC, lp(t), 0.85), 44);
      c.shake(hits.reduce((m, h) => Math.max(m, win(t, h, h + 0.5, 0.1)), 0) * 0.9);
    },
    '3-7'(t, u) {
      c.look({ neb: 'ridge' }); c.only('ridge');
      c.put(W.ele, P(ELE0, 34, 0, -24), -0.2, 20); c.put(W.peng, PENG0);
      const g = c.put(W.lion, LC, 0, 22); g.rotation.x = 0.3;
      const talk = t > 2.6 && t < 6.2;
      Object.assign(W.lion.st, { jaw: 0.1 + 0.7 * win(t, 0.4, 2.6, 0.5) + (talk ? 0.12 + 0.1 * Math.sin(t * 13) : 0), eye: 0.42, mane: 0.85 });
      const m = mouthW(), hv = P(LC, 11, 5, 48), k = easeOut(ramp(t, 1.1, 2.4));
      if (t > 1.1) {
        c.onCloud(mix3(m, hv, k), 2.45, POSE.akimbo, { flip: (1 - k) * 9, head: [0.1, -0.5, 0] });
        W.wk.g.scale.setScalar(0.35 + 0.65 * k); W.cloud.g.scale.setScalar(0.35 + 0.65 * k);
      }
      c.cam(mix3(P(LC, 15.5, 5.9, 59.5), P(LC, 14.2, 5.6, 56.5), smooth(u)), P(LC, 7.5, 4.4, 38), 42);
    },

    // ───────── 第四幕 ─────────
    '4-1'(t, u) {
      c.look({ neb: 'ridge', rim: ['#ffb040', 2.6] }); c.only('ridge');
      const g = c.put(W.lion, LC, 0, 22); g.rotation.x = 0.3; Object.assign(W.lion.st, { eye: 0.42, mane: 0.85 });
      c.put(W.peng, PENG0);
      Object.assign(W.peng.st, { fold: 1 - sramp(t, 0.5, 2.6), amp: 0.08, lift: 0.2 });
      W.peng.head.rotation.x = 0.4;
      c.cam(mix3(P(PENG0, 11, -26, 62), P(PENG0, 6, -18, 48), smooth(u)), P(PENG0, 0, 3, 0), 50);
    },
    '4-2'(t, u) {
      c.look({ neb: 'chase', stars: 0.6 });
      const E0 = V(1500, 300, 1500), k = easeInOut(ramp(t, 0.15, 1.3)), fly = sramp(t, 1.1, 1.6);
      const p = P(E0, 0, Math.sin(k * Math.PI) * 2.4, 0);
      c.onCloud(p, Math.PI / 2, blendPose(POSE.up, POSE.fly, fly), { flip: k * TAU * 2 }, 10 * fly);
      W.cloud.g.position.y = E0.y - 1.02 + Math.sin(k * Math.PI) * 1.2;
      c.speed(V(1, 0, 0), sramp(t, 0.9, 1.7), 100, '#dfe8ff', 420);
      c.cam(mix3(P(E0, 6.5, 1.3, 7.6), P(E0, 4.6, 1.0, 6.4), smooth(u)), P(E0, 0.6, 0.8, 0), 42);
      c.shake(0.25 * fly);
    },
    '4-3'(t, u) {
      const E = V(3000, 400, 3000), k = smooth(ramp(t, 1.0, 6.2)), turn = sramp(t, 1.0, 2.1);
      c.look({ neb: 'chase', stars: 0.9, rim: ['#ffb040', 1.5 + 2.2 * k], key: ['#fff1dc', 2.0] });
      c.onCloud(E, 0.25 + 2.55 * turn, blendPose(POSE.fly, { ...POSE.bare, torso: [-0.12, 0, 0], head: [-0.35, 0, 0] }, sramp(t, 0.2, 1.0)));
      c.put(W.peng, P(E, 0, lerp(330, 62, k), lerp(-2700, -290, k)), 0, 2.4);
      Object.assign(W.peng.st, { phase: t * 2.3, amp: 0.32, lift: 0.22 });
      c.cam(mix3(P(E, 2.0, 1.1, 5.8), P(E, 1.5, 0.9, 4.8), smooth(u)), P(E, -0.5, 2.3, -8), 46);
    },
    '4-4'(t, u) {
      const E = V(4000, 500, 3500), grab = 5.3, held = t > grab;
      c.look({ neb: 'chase', stars: 0.6, rim: ['#ffb040', 3.0] });
      const d = -260 + 150 * sramp(t, 0.3, 2.4) + 109.4 * sramp(t, 2.8, 5.2);
      c.put(W.peng, P(E, d, 11 - 5.6 * sramp(t, 4.5, grab), 0.3), Math.PI / 2);
      Object.assign(W.peng.st, { phase: t * 2.7 + 0.6, amp: held ? 0.28 : 0.62, lift: 0.18, talon: sramp(t, 4.3, 5.2) });
      const j = held ? Math.sin(t * 28) * 0.06 * (1 - ramp(t, grab, grab + 1.5)) : 0;
      const flail = { armL: [1.2 + Math.sin(t * 11) * 0.8, 0.9, 0.6], armR: [1.2 - Math.sin(t * 11) * 0.8, 0.9, 0.6], legL: [Math.sin(t * 9) * 0.7, 0.2, 0.6], legR: [-Math.sin(t * 9) * 0.7, 0.2, 0.6], head: [-0.4, 0, 0] };
      const glance = { head: [-0.45, 0.9 * sramp(t, 2.6, 3.2), 0] };
      if (held) { c.put(W.wk, P(E, j, -0.25 + j, 0), Math.PI / 2); W.wk.pose(flail); }
      else c.onCloud(E, Math.PI / 2, POSE.fly, glance, 10);
      const sp = held ? 1 - 0.75 * ramp(t, grab, grab + 0.8) : 1;
      c.speed(V(1, 0, 0), sp, 100, '#ffe9c0', 420);
      c.cam(mix3(P(E, 13.5, -0.8, 4.4), P(E, 11.5, -0.4, 3.6), smooth(u)), P(E, -6, 3.6, 0.2), 50);
      c.shake(0.25 + win(t, grab, grab + 0.7, 0.1));
    },
    '4-5'(t, u) {
      c.look({ neb: 'void', rim: ['#ffb040', 2.4] });
      const g = c.ship(), grab = 2.6, after = Math.max(0, t - grab);
      g.rotation.z = Math.sin(after * 6) * 0.13 * Math.exp(-after) * (t > grab ? 1 : 0); g.updateMatrixWorld(true);
      const dock = c.sl(...W.ship.dock.toArray()), hold = P(dock, 0, 4.7, 0);
      const f = (x) => (x < grab ? bez(V(-150, 250, 1040), V(-50, 130, 950), hold, easeIn(x / grab) * 0.4 + (x / grab) * 0.6)
        : bez(hold, V(70, 120, 800), V(240, 250, 600), easeOut((x - grab) / (6 - grab))));
      const pp = f(t), pg = c.put(W.peng, pp); pg.lookAt(f(t + 0.06));
      Object.assign(W.peng.st, { phase: t * 4.2, amp: 0.5, talon: sramp(t, 1.8, 2.5) });
      c.pod(t < grab ? dock : P(pp, 0, -4.7, 0));
      c.cam(V(38, 120, 858), mix3(dock, pp, sramp(t, grab, grab + 2.0) * 0.4), 54);
      c.shake(win(t, grab, grab + 0.7, 0.1) * 0.9);
    },
    '4-6'(t, u) {
      c.look({ neb: 'red', stars: 0.7, key: ['#ffd0c0', 1.3], rim: ['#ff2a10', 2.0] });
      c.only('planet');
      const f = (x) => mix3(P(PLANET, -300, 130, 660), P(PLANET, 20, 30, 212), smooth(x));
      const pp = f(u), pg = c.put(W.peng, pp); pg.lookAt(f(u + 0.01));
      Object.assign(W.peng.st, { phase: t * 4, amp: 0.45 });
      c.pod(P(pp, 0, -4.7, 0));
      c.cam(mix3(P(PLANET, -120, 76, 810), P(PLANET, -64, 46, 660), smooth(u)), P(PLANET, 70, -6, 0), 46);
    },
    '4-7'(t, u) {
      c.look({ neb: 'red', stars: 0.5, key: ['#ffd8d0', 1.5], rim: ['#ff3a20', 2.2] });
      c.only('planet');
      const sg = c.put(W.slab, P(GRIEF, 0.6, -0.6, 0.2), 0.4); sg.rotation.x = 0.04;
      c.put(W.wk, GRIEF, 2.85);
      W.wk.pose(POSE.hug, { head: [0.3 + 0.06 * Math.sin(t * 0.9), 0, 0], staff: { pos: [0.95, -0.3, 0.3], rot: [Math.PI / 2, 0, 0.3] } });
      W.wk.st.wind = 0.25;
      const tk = win(t, 4.2, 8.6, 0.8), tear = W.fx.tear;
      tear.visible = tk > 0; tear.position.copy(c.wl(-0.3, 1.25 + (t - 4.2) * 0.2, 0.3)); tear.scale.setScalar(0.32 * tk);
      c.cam(mix3(P(GRIEF, -3.6, 1.7, 7.6), P(GRIEF, -2.4, 1.25, 5.3), smooth(u)), P(GRIEF, 1.0, 0.8, 0), 38);
    },

    // ───────── 第五幕 ─────────
    '5-1'(t, u) {
      const sh = sramp(t, 1.6, 3.0);
      c.look({ neb: 'red', stars: 0.5, key: ['#ffe2b0', 1.5 + sh * 1.5], rim: ['#ffb040', 2.2] });
      c.only('planet');
      const sg = c.put(W.slab, P(GRIEF, 0.6, -0.6, 0.2), 0.4); sg.rotation.x = 0.04;
      const stand = sramp(t, 1.5, 2.3), crouch = win(t, 2.3, 2.9, 0.25), jump = Math.max(0, t - 2.85);
      const wipe = { ...POSE.hug, armR: [2.3 + 0.25 * Math.sin(t * 9), -0.35, 2.3], head: [-0.05, 0, 0] };
      const y = 0.58 * stand - 0.22 * crouch + 42 * jump * jump;
      c.put(W.wk, P(GRIEF, 0, y, 0), 2.85);
      W.wk.pose(blendPose(blendPose(wipe, POSE.stand, stand), POSE.up, sramp(t, 2.8, 3.1)), { flip: jump * 9 });
      const sf = W.fx.shaft; sf.visible = sh > 0; sf.position.copy(P(GRIEF, 0, -40, 0)); sf.scale.set(5, 1400, 5);
      sf.material.uniforms.uK.value = 0.9 * sh;
      c.flash(ramp(t, 3.9, 4.9), '#ffe2a0');
      c.cam(mix3(P(GRIEF, 5.6, 2, 9.6), P(GRIEF, 6.6, 0.4, 11.2), smooth(u)), P(GRIEF, 0, 1.2 + Math.min(y, 60) * 0.55, 0), 44);
    },
    '5-2'(t, u) {
      c.look({ neb: 'gold', stars: 0.25, key: ['#ffe2a8', 2.2], rim: ['#ffb040', 2.4], hemi: 0.6, bloom: 0.8 });
      c.only('ling');
      const Ws = P(LING, 6, 22, 330), hop = Math.abs(Math.sin(t * 7)) * 0.3;
      c.onCloud(P(Ws, 0, hop, 0), Math.PI, POSE.point, { torso: [-0.3, 0, 0], armR: [2.2, 0.15, 0.15], staff: { pos: [-0.5, 1.9, 0.9], rot: [0.75, 0, 0] } });
      W.cloud.g.position.y = Ws.y - 1.02;
      c.flash(1 - ramp(t, 0, 1.1), '#ffe2a0');
      c.cam(mix3(P(LING, 0, -10, 485), P(LING, 3.4, 24.6, 346.5), smooth(u)), P(LING, 0, 72, 0), 46);
    },
    '5-3'(t, u) {
      c.look({ neb: 'gold', stars: 0.25, key: ['#ffe2a8', 2.2], rim: ['#ffb040', 2.4], hemi: 0.6, bloom: 0.8 });
      c.only('ling');
      const Ws = P(LING, 6, 22, 330), mad = t > 4.3, hop = mad ? Math.abs(Math.sin((t - 4.3) * 8)) * 0.6 : 0;
      c.onCloud(P(Ws, 0, hop, 0), Math.PI, mad ? POSE.up : POSE.akimbo, mad ? { armL: [2.7, 0.5 + Math.sin(t * 16) * 0.3, 0.3], armR: [2.7, 0.5 - Math.sin(t * 16) * 0.3, 0.3] } : { head: [-0.5, 0, 0] });
      W.cloud.g.position.y = Ws.y - 1.02;
      if (t > 0.5 && t < 3.9) W.ling.halo.material.uniforms.uK.value = 1.9 + 0.7 * Math.sin(t * 5);
      c.cam(mix3(P(Ws, -1.9, -0.7, 4.9), P(Ws, -1.6, -0.6, 4.3), smooth(u)), P(LING, 0, 100, 0), 46);
    },
    '5-4'(t, u) {
      const k = sramp(t, 0, 2.6);
      c.look({ neb: 'gold', nebK: 0.3 + 0.5 * k, key: ['#ffd890', 2.2 + 1.4 * k], rim: ['#ffb040', 2.0], bloom: 0.8 });
      c.only('ridge'); trio(t);
      W.lion.g.rotation.x = 0.3; Object.assign(W.lion.st, { eye: 0.42, mane: 0.85 });
      W.peng.head.rotation.x = -0.5; Object.assign(W.peng.st, { phase: t * 6, amp: 0.2 });
      swarm(A, t, 'flee');
      const sf = W.fx.shaft; sf.visible = true; sf.position.copy(P(A, 0, -160, -30)); sf.scale.set(40 + 150 * k, 3000, 40 + 150 * k);
      sf.material.uniforms.uK.value = 0.5 * k;
      c.flash((1 - ramp(t, 0, 1)) * 0.8, '#ffe2a0');
      c.cam(mix3(P(A, 175, 52, 305), P(A, 140, 36, 250), smooth(u)), P(A, 0, 45, -40), 50);
    },
    '5-5'(t, u) {
      c.look({ neb: 'gold', nebK: 0.8, key: ['#ffd890', 3.4], rim: ['#ffb040', 2.0], bloom: 0.8 });
      c.only('ridge');
      const sf = W.fx.shaft; sf.visible = true; sf.position.copy(P(A, 0, -160, -30)); sf.scale.set(190, 3000, 190); sf.material.uniforms.uK.value = 0.42;
      const rise = 46 * easeIn(ramp(t, 5.2, 7));
      const one = (beast, home, lotus, burst, d, scale0) => {
        const lp = P(home, 0, 96 - 56 * sramp(t, d, d + 1.8) + rise, 0);
        c.put(lotus, lp, t * 0.4);
        const k = sramp(t, d + 1.9, d + 3.5);
        const g = c.put(beast, mix3(home, P(lp, 0, 6, 0), k), k * 6, scale0 * (1 - 0.87 * k));
        if (beast === W.lion) { g.rotation.x = 0.3 * (1 - k); Object.assign(W.lion.st, { eye: 0.42 + 0.4 * k, mane: 0.85 }); }
        burst.set((t - d - 3.3) / 1.3, lp, 44, 2.2);
      };
      one(W.lion, LION0, W.lotusA, W.fx.blue, 0, 22);
      one(W.ele, ELE0, W.lotusB, W.fx.white, 0.7, 20);
      const pk = easeIn(ramp(t, 3, 6.4));
      c.put(W.peng, P(PENG0, 0, 4 + 150 * pk, -160 * pk)); W.peng.g.rotation.x = -0.6 * pk;
      Object.assign(W.peng.st, { phase: t * 7, amp: 0.25 + 0.35 * sramp(t, 2.4, 3.2) });
      c.cam(mix3(P(A, 0, 6, 218), P(A, 0, 15, 192), smooth(u)), P(A, 0, 24, -30), 50);
    },
    '5-6'(t, u) {
      c.look({ neb: 'chase', stars: 0.6, key: ['#ffe2a8', 2.4], rim: ['#ffb040', 2.6] });
      const pp = P(HAND, 0, 260, -200 + t * 6);
      c.put(W.peng, pp); Object.assign(W.peng.st, { phase: t * 9.5, amp: 0.62, lift: 0.1 });
      const h = W.fx.haloRing; h.visible = true; h.position.copy(P(pp, 0, 30, 0));
      c.speed(V(0, 0, 1), 0.9, 90, '#ffe9c0', 420);
      c.cam(mix3(P(pp, 17, -8, 66), P(pp, 11, -5, 52), smooth(u)), P(pp, 0, 4, 0), 48);
      c.shake(0.25);
    },
    '5-7'(t, u) {
      c.look({ neb: 'gold', nebK: 0.45, stars: 0.75, key: ['#ffe2a8', 2.4], rim: ['#ffb040', 2.6] });
      c.only('hand');
      const pp = P(HAND, 0, 260, -164 + t * 6);
      c.put(W.peng, pp); Object.assign(W.peng.st, { phase: t * 9.5, amp: 0.62, lift: 0.1 });
      const k = easeInOut(ramp(t, 0.2, 5.4));
      const h = W.fx.haloRing; h.visible = true; h.position.copy(P(pp, 0, 30, 0)); h.scale.setScalar(1 + 1.2 * k);
      W.peng.g.scale.setScalar(1 + 0.8 * k); // 拉远后稍稍放大，免得看不见
      c.speed(V(0, 0, 1), 0.9 * (1 - ramp(t, 0, 2.2)), 90, '#ffe9c0', 420);
      c.cam(mix3(P(pp, 26, 16, -84), P(HAND, 430, 760, -1150), k), mix3(pp, P(HAND, 0, 40, 120), k), 50);
    },
    '5-8'(t, u) {
      c.look({ neb: 'gold', stars: 0.25, key: ['#ffe2a8', 2.2], rim: ['#ffb040', 2.4], hemi: 0.6, bloom: 0.8 });
      c.only('ling');
      const perch = P(LING, 0, 174, -24);
      const f = (x) => { const k = smooth(ramp(x, 0, 5.2)), a = (1 - k) * 5.2, r = (1 - k) * 250; return P(perch, Math.sin(a) * r, (1 - k) * 150, Math.cos(a) * r + (1 - k) * 60); };
      const pp = f(t), g = c.put(W.peng, pp), settle = sramp(t, 4.6, 5.4);
      g.lookAt(f(t + 0.08)); tmpQ.copy(g.quaternion); g.rotation.set(0, 0, 0); g.quaternion.slerpQuaternions(tmpQ, g.quaternion.clone(), settle);
      Object.assign(W.peng.st, { phase: t * 4, amp: 0.4 * (1 - settle) + 0.04, fold: sramp(t, 5.2, 6.6), talon: settle * 0.4 });
      if (t > 0.5 && t < 4.5) W.ling.halo.material.uniforms.uK.value = 1.9 + 0.7 * Math.sin(t * 5);
      c.cam(mix3(P(LING, 60, 150, 190), P(LING, 0, 96, 445), smooth(u)), mix3(P(perch, 0, 10, 0), P(LING, 0, 92, 0), smooth(u)), 46);
    },

    // ───────── 尾声 ─────────
    '6-1'(t, u) {
      c.look({ neb: 'ridge', key: ['#ffe9c8', 2.6], rim: ['#ffb060', 1.8] }); c.only('ridge');
      const go = easeIn(ramp(t, 2.3, 7.5));
      c.ship(V(0, 100 + 24 * go, 900 - 340 * go)); W.ship.st.thrust = 0.15 + 1.4 * sramp(t, 2.0, 3.0);
      c.rideBow(POSE.akimbo);
      const dock = c.sl(...W.ship.dock.toArray());
      c.pod(mix3(P(dock, 0, 46, -70), dock, sramp(t, 0, 2.1)));
      c.cam(c.sl(...mix3(V(-13, 12, -58), V(-8, 9.5, -49), smooth(u)).toArray()), c.sl(0, 4, 40), 50);
    },
    '6-2'(t, u) { lying(t, u, false); },
    '6-3'(t, u) { lying(t, u, true); },
    '6-4'(t, u) {
      c.look({ neb: 'home', nebK: 0.9, stars: 1.3, key: ['#fff1dc', 2.4], rim: ['#58d8ff', 1.6] });
      const d = V(0.8, 0.1, -0.6).normalize(), C0 = V(600, 150, -420);
      const s = -24 + 46 * t + 13 * t * t;
      const g = c.ship(P(C0, 7, -5, 0).addScaledVector(d, s), 0); g.lookAt(P(C0, 7, -5, 0).addScaledVector(d, s + 10)); g.updateMatrixWorld(true);
      W.ship.st.thrust = 1.3;
      c.rideBow(POSE.akimbo); c.pod(c.sl(...W.ship.dock.toArray()));
      c.cam(C0, P(C0, 2, -1, 0).addScaledVector(d, 100), 42);
    },
  };

  function lying(t, u, bonk) {
    c.look({ neb: 'home', nebK: 0.6, stars: 1.1, key: ['#fff1dc', 2.3], rim: ['#58d8ff', 1.4] });
    c.only('ridge');
    const g = c.ship(V(420, 130, -260), 2.214); W.ship.st.thrust = 0.8;
    c.pod(c.sl(...W.ship.dock.toArray()));
    const w = W.wk.g; w.visible = true;
    w.position.copy(c.sl(0, 1.74, 16.35)); w.quaternion.copy(g.quaternion).multiply(tmpQ.setFromAxisAngle(X, -Math.PI / 2));
    const k = bonk ? win(t, 1.05, 1.9, 0.22) : 0, len = 1 + 2.5 * k;
    W.wk.pose(POSE.lie, {
      legR: [0.45, -0.25, 1.1 + Math.sin(t * 2.4) * 0.25],
      armR: bonk && t > 0.7 && t < 2.3 ? [2.85 - 1.3 * k, 0.75, 2.3 - 1.6 * k] : POSE.lie.armR,
      staff: { pos: [-0.62, 0.3 + (len - 1) * 1.6, 0.02], rot: [0, 0, 0], len },
    });
    W.wk.st.wind = 0.2;
    if (bonk) {
      W.fx.gold.set((t - 1.3) / 0.8, c.sl(-0.6, 3.2, 7.4), 3, 0.06);
      W.ship.st.eye = 1 + 1.5 * win(t, 1.3, 1.9, 0.15);
      c.cam(c.sl(...mix3(V(-5.6, 4.9, 25.5), V(-4.6, 4.4, 23.6), smooth(u)).toArray()), c.sl(0, 2.6, 11), 40);
      c.shake(win(t, 1.3, 1.7, 0.1) * 0.5);
    } else {
      c.cam(c.sl(...mix3(V(3.6, 5.6, 19.9), V(2.8, 5.0, 18.9), smooth(u)).toArray()), c.sl(0, 2.3, 16.7), 38);
    }
  }

  function finish() {
    // 主光、轮廓光相对镜头布置：每个镜头都能把主体打亮
    const q = camera.quaternion;
    const right = V(1, 0, 0).applyQuaternion(q), up = V(0, 1, 0).applyQuaternion(q), back = V(0, 0, 1).applyQuaternion(q);
    const kd = keyDir || right.clone().multiplyScalar(0.55).addScaledVector(up, 0.7).addScaledVector(back, 0.6);
    W.key.target.position.copy(camera.position).addScaledVector(back, -50);
    W.key.position.copy(W.key.target.position).addScaledVector(kd, 100);
    W.rim.target.position.copy(W.key.target.position);
    W.rim.position.copy(W.rim.target.position).addScaledVector(right, -55).addScaledVector(up, 35).addScaledVector(back, -100);
    W.stars.position.copy(camera.position); W.sky.position.copy(camera.position);
    const sp = W.groups.speed;
    if (sp.visible) { sp.position.copy(camera.position); sp.lookAt(tmpV.copy(camera.position).sub(c._speedDir)); }
    W.tick(T);
  }

  return {
    out,
    /** 渲染影片时间 time 处的画面状态，返回当前镜头。 */
    frame(time) {
      T = time; out.flash = 0;
      const shot = shotAt(time), t = time - shot.start;
      W.reset(T); c.look();
      R[shot.id](t, t / shot.dur);
      finish();
      return shot;
    },
    /** 片头待机画面 */
    idle(time) {
      T = time; out.flash = 0;
      W.reset(T); c.look({ neb: 'ridge' }); c.only('ridge');
      c.ship(); c.rideBow(); W.ship.st.thrust = 0.25;
      const a = -0.62 + Math.sin(time * 0.05) * 0.08;
      c.cam(P(SHIP0, Math.sin(a) * 78, 16 + Math.sin(time * 0.07) * 3, Math.cos(a) * 78 + 14), V(90, 62, 420), 44);
      finish();
    },
    has: (id) => !!R[id],
  };
}

export { SHOTS };
