// 导演的通用家当：机位、灯光气氛、闪白、速度线、摆放角色。各出戏的镜头表在 film*.js。
import * as THREE from 'three';
import { V, lerp } from './util.js';

export const P = (base, x, y, z) => V(base.x + x, base.y + y, base.z + z);
export const bez = (a, b, c, t) => V(
  (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * b.x + t * t * c.x,
  (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * b.y + t * t * c.y,
  (1 - t) * (1 - t) * a.z + 2 * (1 - t) * t * b.z + t * t * c.z);

export function blendPose(a, b, k) {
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

/**
 * W 需要有：groups、sky、stars、key、rim、hemi、wk、cloud、groups.speed、tick(T)。
 * NEB 是「名字 → [色A, 色B, 强度]」的星云色表，LOOK_DEF 是每个镜头的默认气氛。
 */
export function createCore(W, camera, NEB, LOOK_DEF) {
  const out = { flash: 0, flashColor: '#ffffff', fov: 42, bloom: 0.8 };
  const tmpV = new THREE.Vector3();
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
    wl(x, y, z) { W.wk.g.updateMatrixWorld(true); return W.wk.g.localToWorld(V(x, y, z)); },
    /** 悟空踏筋斗云 */
    onCloud(pos, yaw, pose, over, trail = 0) {
      c.put(W.wk, pos, yaw); W.wk.pose(pose, over);
      c.put(W.cloud, P(pos, 0, -1.02, 0), yaw); W.cloud.st.trail = trail;
    },
    light(l, pos, color, intensity) { l.position.copy(pos); l.color.set(color); l.intensity = intensity; },
    face(obj, target) { (obj.g || obj).lookAt(target); },
  };

  return {
    c, out,
    begin(time) { T = time; out.flash = 0; },
    /** 主光、轮廓光相对镜头布置：每个镜头都能把主体打亮 */
    finish() {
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
    },
  };
}
