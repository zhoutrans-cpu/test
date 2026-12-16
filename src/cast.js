// 角色：白龙号、悟空、筋斗云、小妖、青狮、白象、大鹏、禅舱、太白金星全息。
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { TAU, V, rng, taperedTube } from './util.js';
import { std, basic, add, col, M, aim, glowSprite, beamMat } from './base.js';

const tri = (a, b, c) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([...a, ...b, ...c]), 3));
  g.computeVertexNormals();
  return g;
};

// ───────────────────────── 白龙号 ─────────────────────────
export function buildShip() {
  const g = new THREE.Group();
  const white = std(0xe9eef5, { roughness: 0.35, metalness: 0.25 });
  const pearl = std(0xbfcbdc, { roughness: 0.4, metalness: 0.35 });
  const gold = std(0xd9aa3c, { roughness: 0.35, metalness: 0.7, emissive: 0x5a3a05, emissiveIntensity: 0.7 });
  const fin = std(0xe9eef5, { roughness: 0.4, metalness: 0.2, side: THREE.DoubleSide });
  const P = [[0.5, -15], [1.6, -12], [2.3, -7], [2.7, 0], [2.5, 6], [1.9, 11], [1.35, 14.5], [1.15, 16]];
  const hullR = (z) => { for (let i = 0; i < P.length - 1; i++) if (z <= P[i + 1][1]) { const t = (z - P[i][1]) / (P[i + 1][1] - P[i][1]); return P[i][0] + (P[i + 1][0] - P[i][0]) * t; } return 1.1; };
  const hull = M(new THREE.LatheGeometry(P.map(([r, y]) => new THREE.Vector2(r, y)), 10), white, g);
  hull.rotation.x = Math.PI / 2; hull.scale.set(1.1, 1, 0.82);
  for (const z of [-7, 6]) { const b = M(new THREE.TorusGeometry(hullR(z) + 0.04, 0.1, 5, 20), gold, g, 0, 0, z); b.scale.set(1.1, 0.82, 1); }
  // 龙首
  const head = new THREE.Group(); head.position.set(0, 0.2, 16); g.add(head);
  const skull = M(new THREE.ConeGeometry(1.9, 6.5, 5), white, head, 0, 0, 2.6);
  skull.rotation.x = Math.PI / 2; skull.scale.set(1.15, 1, 0.75);
  const jaw = M(new THREE.ConeGeometry(1.3, 5, 4), pearl, head, 0, -0.8, 2.1);
  jaw.rotation.x = Math.PI / 2; jaw.scale.set(1.1, 1, 0.4);
  const eyeMat = basic('#7ff3ff', 2.4);
  for (const s of [1, -1]) {
    aim(M(new THREE.ConeGeometry(0.26, 5, 5), gold, head, 1.3 * s, 2.2, -0.8), V(0.22 * s, 0.5, -0.84));
    aim(M(new THREE.ConeGeometry(0.16, 2.4, 5), gold, head, 1.7 * s, 1.0, -0.6), V(0.5 * s, 0.25, -0.83));
    M(new THREE.SphereGeometry(1, 8, 6), eyeMat, head, 1.02 * s, 0.42, 2.3).scale.set(0.16, 0.26, 0.62);
    M(taperedTube([V(0.7 * s, -0.2, 5), V(2.2 * s, -0.7, 4), V(3.2 * s, -1.5, 1), V(3.7 * s, -1.0, -3)], 0.09, 0.012, 18, 5), gold, head);
    // 前鳍、后鳍
    M(tri([2.6 * s, 0, 4], [2.5 * s, 0, -1], [9.5 * s, 0.6, -5]), fin, g);
    M(tri([2.4 * s, 0, -6], [1.9 * s, 0, -10], [7 * s, 0.4, -13]), fin, g);
    M(tri([2.6 * s, 0.05, 3], [2.55 * s, 0.05, 1.5], [8.6 * s, 0.6, -4.4]), std(0xd9aa3c, { side: THREE.DoubleSide, emissive: 0x5a3a05 }), g);
  }
  for (let i = 0; i < 14; i++) {
    const z = 12 - i * 2, f = M(new THREE.ConeGeometry(0.7, 1.6, 3), gold, g, 0, hullR(z) * 0.82 + 0.45, z);
    f.scale.set(0.2, 1, 1); f.rotation.x = -0.5;
  }
  // 龙尾
  const tail = []; let parent = g;
  for (let i = 0; i < 10; i++) {
    const seg = new THREE.Group(); seg.position.set(0, 0, i === 0 ? -15 : -2.4); parent.add(seg);
    const r0 = 0.62 * (1 - i / 11.5), r1 = 0.62 * (1 - (i + 1) / 11.5);
    M(new THREE.CylinderGeometry(r0, r1, 2.4, 7), white, seg, 0, 0, -1.2).rotation.x = Math.PI / 2;
    const f = M(new THREE.ConeGeometry(0.5, 1.1, 3), gold, seg, 0, r0 + 0.3, -1.2);
    f.scale.set(0.2, 1, 1); f.rotation.x = -0.5;
    tail.push(seg); parent = seg;
  }
  const flame = std(0xe8b84a, { side: THREE.DoubleSide, emissive: 0xb06a10, emissiveIntensity: 1 });
  M(tri([0, 0, -2.2], [0, 2.4, -6.5], [0, -1.6, -5.5]), flame, parent);
  M(tri([0, 0, -2.2], [1.8, 0, -5.8], [-1.8, 0, -5.8]), flame, parent);
  // 引擎
  const exhaust = [];
  for (const s of [1, -1]) {
    M(new THREE.CylinderGeometry(0.75, 0.9, 5, 8), pearl, g, 2.9 * s, -0.2, -9).rotation.x = Math.PI / 2;
    M(new THREE.CircleGeometry(0.7, 12), basic('#8ff0ff', 3), g, 2.9 * s, -0.2, -11.55).rotation.y = Math.PI;
    const ex = M(new THREE.ConeGeometry(0.72, 1, 10, 1, true), add('#58d8ff', 1.1), g, 2.9 * s, -0.2, -11.6);
    ex.geometry.translate(0, 0.5, 0); ex.rotation.x = -Math.PI / 2;
    exhaust.push(ex);
    glowSprite('#58d8ff', 0.8, 5, g, 2.9 * s, -0.2, -12);
    for (let i = 0; i < 9; i++) M(new THREE.SphereGeometry(0.09, 5, 4), basic('#ffd9a0', 2), g, hullR(8 - i * 1.6) * 1.1 * s, 0.25, 8 - i * 1.6);
  }
  M(new THREE.TorusGeometry(1.1, 0.1, 5, 16), gold, g, 0, 2.15, 7).rotation.x = Math.PI / 2;
  const st = { thrust: 0.3, eye: 1 };
  return {
    g, st, dock: V(0, 3.05, 7), bow: V(0, 2.3, 16.6),
    tick(T) {
      tail.forEach((s, i) => { s.rotation.y = Math.sin(T * 1.6 - i * 0.55) * 0.085; s.rotation.x = Math.cos(T * 1.1 - i * 0.5) * 0.04; });
      const f = 0.85 + 0.15 * Math.sin(T * 40);
      exhaust.forEach((e) => { e.scale.set(1, Math.max(0.01, st.thrust * 13 * f), 1); e.visible = st.thrust > 0.01; });
      eyeMat.color.copy(col('#7ff3ff', 2.4 * st.eye));
    },
  };
}

// ───────────────────────── 禅舱（唐僧） ─────────────────────────
export function buildPod() {
  const g = new THREE.Group();
  M(new THREE.SphereGeometry(1.0, 14, 10), new THREE.MeshStandardMaterial({ color: 0xfff1cc, transparent: true, opacity: 0.22, roughness: 0.1, metalness: 0.2, emissive: 0xffc870, emissiveIntensity: 0.5 }), g);
  M(new THREE.TorusGeometry(1.0, 0.06, 5, 20), basic('#ffd070', 1.8), g).rotation.x = Math.PI / 2;
  M(new THREE.ConeGeometry(0.42, 0.8, 8), std(0xc03a1e, { emissive: 0x501008 }), g, 0, -0.25, 0);
  M(new THREE.SphereGeometry(0.2, 8, 6), std(0xf2c79e), g, 0, 0.3, 0);
  M(new THREE.ConeGeometry(0.24, 0.26, 5), std(0xe0b040, { metalness: 0.6 }), g, 0, 0.55, 0);
  glowSprite('#ffd9a0', 0.5, 4.5, g);
  return { g };
}

// ───────────────────────── 悟空 ─────────────────────────
function tigerTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const x = c.getContext('2d'), r = rng(5);
  x.fillStyle = '#e0891d'; x.fillRect(0, 0, 256, 64);
  x.fillStyle = '#1c1208';
  for (let i = 0; i < 18; i++) {
    const px = i * 14.2 + r() * 5;
    x.beginPath(); x.moveTo(px, 0); x.lineTo(px + 5 + r() * 4, 0); x.lineTo(px + 2 + r() * 5, 38 + r() * 22); x.closePath(); x.fill();
  }
  x.fillStyle = '#f6e6c8'; x.fillRect(0, 58, 256, 6);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t;
}

const POSE_DEF = { armL: [0.05, 0.18, 0.25], armR: [0.05, 0.18, 0.25], legL: [0, 0.06, 0, 0], legR: [0, 0.06, 0, 0], head: [0, 0, 0], torso: [0, 0, 0], flip: 0, staff: null };
export const POSE = {
  stand: { armL: [0.1, 0.28, 0.35], armR: [0.55, 0.3, 0.9], legL: [0.05, 0.12, 0], legR: [-0.05, 0.12, 0], staff: { pos: [-0.66, 0.3, 0.34], rot: [0, 0, 0.04] } },
  bare: { armL: [0.1, 0.28, 0.35], armR: [0.1, 0.28, 0.35], legL: [0.05, 0.12, 0], legR: [-0.05, 0.12, 0] },
  fly: { torso: [0.55, 0, 0], head: [-0.45, 0, 0], armL: [2.15, 0.25, 2.0], armR: [-0.7, 0.3, 0.2], legL: [0.75, 0.1, 1.3], legR: [-0.45, 0.05, 0.6], staff: { pos: [-0.6, 0.35, -0.55], rot: [1.25, 0, 0] } },
  sit: { legL: [1.35, 0.85, 2.3], legR: [1.35, 0.85, 2.3], armL: [0.55, 0.3, 1.2], armR: [0.55, 0.3, 1.2], staff: { pos: [0, 0.1, 0.55], rot: [0, 0, Math.PI / 2], len: 0.8 } },
  hug: { torso: [0.42, 0, 0], head: [0.3, 0, 0], legL: [1.85, 0.1, 2.2], legR: [1.85, 0.1, 2.2], armL: [1.25, -0.1, 1.0], armR: [1.25, -0.1, 1.0] },
  lie: { armL: [2.85, 0.75, 2.3], armR: [2.85, 0.75, 2.3], legL: [1.0, 0.1, 1.75], legR: [0.45, -0.25, 1.1], head: [0.25, 0, 0] },
  akimbo: { armL: [-0.35, 0.85, 1.7], armR: [-0.35, 0.85, 1.7], legL: [0, 0.22, 0], legR: [0, 0.22, 0], staff: { pos: [-0.2, 1.02, -0.22], rot: [0, 0, 1.25] } },
  point: { armL: [-0.3, 0.8, 1.6], armR: [1.45, 0.1, 0.15], legL: [0.15, 0.2, 0.1], legR: [-0.25, 0.2, 0], staff: { pos: [-0.5, 0.78, 1.5], rot: [1.5, 0, 0] } },
  arms: { armL: [0.2, 1.5, 0.2], armR: [0.2, 1.5, 0.2], legL: [0.1, 0.3, 0.2], legR: [-0.1, 0.3, 0.2] },
  up: { armL: [2.9, 0.3, 0.2], armR: [2.9, 0.3, 0.2], legL: [0.3, 0.15, 0.7], legR: [0.3, 0.15, 0.7] },
};

export function buildWukong() {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const fur = std(0x9a6a32), furD = std(0x6f4620), peach = std(0xf2c79e, { roughness: 0.6 });
  const red = std(0xb3261e, { roughness: 0.55 }), black = std(0x17171d), yellow = std(0xd9a72b);
  const gold = std(0xe0b040, { metalness: 0.75, roughness: 0.3, emissive: 0x6a4406, emissiveIntensity: 0.8 });
  // 躯干
  M(new THREE.CylinderGeometry(0.36, 0.27, 0.72, 8), red, body, 0, 0.42, 0);
  M(new THREE.OctahedronGeometry(0.2), gold, body, 0, 0.56, 0.27).scale.set(1.2, 1, 0.35);
  M(new THREE.TorusGeometry(0.29, 0.045, 6, 12), gold, body, 0, 0.08, 0).rotation.x = Math.PI / 2;
  M(new THREE.CylinderGeometry(0.29, 0.52, 0.5, 12, 1, true), new THREE.MeshStandardMaterial({ map: tigerTex(), side: THREE.DoubleSide, flatShading: true, roughness: 0.8 }), body, 0, -0.16, 0);
  for (const s of [1, -1]) M(new THREE.SphereGeometry(0.17, 6, 4, 0, TAU, 0, Math.PI / 2), gold, body, 0.42 * s, 0.74, 0);
  // 头
  const head = new THREE.Group(); head.position.set(0, 0.98, 0); body.add(head);
  M(new THREE.IcosahedronGeometry(0.33, 1), fur, head, 0, 0.25, 0);
  M(new THREE.SphereGeometry(0.26, 10, 8), peach, head, 0, 0.2, 0.17).scale.set(0.95, 1.05, 0.62);
  M(new THREE.SphereGeometry(0.15, 8, 6), std(0xf7d7b5), head, 0, 0.09, 0.3).scale.set(1.1, 0.78, 0.8);
  M(new THREE.BoxGeometry(0.14, 0.015, 0.02), furD, head, 0, 0.06, 0.42);
  const eyeMat = basic('#ffc93a', 2.2), flares = [];
  for (const s of [1, -1]) {
    M(new THREE.SphereGeometry(0.043, 6, 5), eyeMat, head, 0.105 * s, 0.27, 0.335);
    M(new THREE.BoxGeometry(0.15, 0.036, 0.05), furD, head, 0.115 * s, 0.34, 0.325).rotation.z = -0.38 * s;
    M(new THREE.SphereGeometry(0.1, 6, 5), peach, head, 0.33 * s, 0.24, 0).scale.set(0.5, 1, 1);
    M(new THREE.TorusGeometry(0.05, 0.018, 5, 10), gold, head, 0.07 * s, 0.43, 0.3);
    flares.push(glowSprite('#ffb52a', 0.9, 0.01, head, 0.105 * s, 0.27, 0.4));
  }
  const band = M(new THREE.TorusGeometry(0.325, 0.03, 6, 18), basic('#ffcc55', 1.25), head, 0, 0.4, 0);
  band.rotation.x = Math.PI / 2 - 0.16;
  M(new THREE.ConeGeometry(0.09, 0.18, 6), gold, head, 0, 0.62, 0);
  const feathers = [];
  for (const s of [1, -1]) {
    const fg = new THREE.Group(); fg.position.set(0.09 * s, 0.55, 0.02); head.add(fg);
    M(taperedTube([V(0, 0, 0), V(0.12 * s, 0.55, -0.1), V(0.3 * s, 1.0, -0.5), V(0.42 * s, 1.15, -1.15), V(0.5 * s, 0.95, -1.75)], 0.032, 0.008, 20, 5), std(0xd42a2a, { emissive: 0x6a0c0c, emissiveIntensity: 0.8 }), fg);
    feathers.push(fg);
  }
  const hairs = new THREE.Group(); head.add(hairs);
  const hairMat = basic('#fff2c0', 3);
  for (let i = 0; i < 3; i++) M(new THREE.CylinderGeometry(0.01, 0.01, 0.26, 4), hairMat, hairs, (i - 1) * 0.07, 0.2, -0.38).rotation.x = -0.95;
  const hairGlow = glowSprite('#ffe9a0', 0.6, 0.3, hairs, 0, 0.2, -0.42);
  hairs.visible = false;
  // 四肢
  const arm = (s) => {
    const sh = new THREE.Group(); sh.position.set(0.44 * s, 0.72, 0); body.add(sh);
    M(new THREE.CylinderGeometry(0.1, 0.085, 0.42, 6), red, sh, 0, -0.21, 0);
    const el = new THREE.Group(); el.position.y = -0.42; sh.add(el);
    M(new THREE.CylinderGeometry(0.085, 0.075, 0.4, 6), fur, el, 0, -0.2, 0);
    M(new THREE.CylinderGeometry(0.097, 0.09, 0.16, 6), gold, el, 0, -0.27, 0);
    M(new THREE.SphereGeometry(0.095, 6, 5), peach, el, 0, -0.44, 0);
    return { sh, el, s };
  };
  const leg = (s) => {
    const hip = new THREE.Group(); hip.position.set(0.16 * s, -0.02, 0); body.add(hip);
    M(new THREE.CylinderGeometry(0.13, 0.1, 0.45, 6), yellow, hip, 0, -0.22, 0);
    const kn = new THREE.Group(); kn.position.y = -0.45; hip.add(kn);
    M(new THREE.CylinderGeometry(0.1, 0.085, 0.4, 6), black, kn, 0, -0.2, 0);
    M(new THREE.CylinderGeometry(0.105, 0.1, 0.07, 6), gold, kn, 0, -0.04, 0);
    M(new THREE.BoxGeometry(0.15, 0.1, 0.3), black, kn, 0, -0.42, 0.06);
    return { hip, kn, s };
  };
  const armL = arm(1), armR = arm(-1), legL = leg(1), legR = leg(-1);
  const tailG = new THREE.Group(); tailG.position.set(0, 0.02, -0.24); body.add(tailG);
  M(taperedTube([V(0, 0, 0), V(0, -0.15, -0.35), V(0, 0.1, -0.7), V(0, 0.5, -0.8), V(0, 0.75, -0.6)], 0.05, 0.02, 18, 5), fur, tailG);
  // 披风
  const ROWS = 12;
  const scarfGeo = new THREE.PlaneGeometry(0.5, 1.5, 1, ROWS);
  const scarf = M(scarfGeo, std(0xc8281e, { side: THREE.DoubleSide, emissive: 0x4a0a06, emissiveIntensity: 0.6 }), body);
  // 金箍棒
  const staff = new THREE.Group(); body.add(staff);
  M(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 8), std(0x4a1512, { emissive: 0x9a1a08, emissiveIntensity: 0.3, metalness: 0.6, roughness: 0.4 }), staff);
  for (const s of [1, -1]) M(new THREE.CylinderGeometry(0.054, 0.054, 0.3, 8), basic('#ffc84a', 1.35), staff, 0, 1.45 * s, 0);

  const st = { eye: 0, hairs: 0, wind: 1 };
  function pose(p = POSE.stand, over = {}) {
    const q = { ...POSE_DEF, ...p, ...over };
    for (const [a, v] of [[armL, q.armL], [armR, q.armR]]) { a.sh.rotation.set(-v[0], 0, a.s * v[1]); a.el.rotation.set(-v[2], 0, 0); }
    for (const [l, v] of [[legL, q.legL], [legR, q.legR]]) { l.hip.rotation.set(-v[0], l.s * (v[3] || 0), l.s * v[1]); l.kn.rotation.set(v[2], 0, 0); }
    head.rotation.set(q.head[0], q.head[1], q.head[2] || 0);
    body.rotation.set(q.torso[0] + q.flip, q.torso[1], q.torso[2]);
    if (q.staff) {
      staff.visible = true;
      staff.position.set(...q.staff.pos); staff.rotation.set(...q.staff.rot);
      const L = q.staff.len ?? 1, K = q.staff.thick ?? 1;
      staff.scale.set(K, L, K);
    } else staff.visible = false;
  }
  function tick(T) {
    const p = scarfGeo.attributes.position, w = st.wind;
    for (let i = 0; i <= ROWS; i++) {
      const k = i / ROWS;
      const z = -0.3 - k * 1.25, y = 0.84 + Math.sin(T * 5 - i * 0.7) * 0.13 * k * w + k * 0.12 - k * k * 0.5 * (1 - w);
      const xw = Math.sin(T * 3.3 - i * 0.5) * 0.12 * k * w, half = 0.24 * (1 - k * 0.35);
      p.setXYZ(i * 2, -half + xw, y, z); p.setXYZ(i * 2 + 1, half + xw, y, z);
    }
    p.needsUpdate = true; scarfGeo.computeVertexNormals();
    feathers.forEach((f, i) => { f.rotation.x = Math.sin(T * 2.2 + i) * 0.1 * w; f.rotation.z = (i ? -1 : 1) * (0.04 + Math.sin(T * 1.7 + i * 2) * 0.06); });
    tailG.rotation.y = Math.sin(T * 2.6) * 0.4; tailG.rotation.x = Math.sin(T * 1.9) * 0.12;
    eyeMat.color.copy(col('#ffc93a', 1.7 + st.eye * 1.8));
    flares.forEach((f) => f.scale.setScalar(0.01 + st.eye * 0.24));
    hairs.visible = st.hairs > 0;
    hairMat.color.copy(col('#fff2c0', 1 + st.hairs * 2));
    hairGlow.scale.setScalar(0.05 + st.hairs * 0.32);
  }
  pose();
  return { g, body, head, staff, st, pose, tick };
}

// ───────────────────────── 筋斗云 ─────────────────────────
export function buildCloud() {
  const g = new THREE.Group();
  const mat = basic('#ffe6a8', 0.95, { transparent: true, opacity: 0.92 });
  const r = rng(13);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU, m = M(new THREE.IcosahedronGeometry(0.42 + r() * 0.22, 1), mat, g, Math.cos(a) * 0.62, r() * 0.12, Math.sin(a) * 0.5 - 0.15);
    m.scale.y = 0.55;
  }
  M(new THREE.IcosahedronGeometry(0.6, 1), mat, g, 0, 0.02, 0).scale.set(1.3, 0.55, 1.2);
  M(new THREE.TorusGeometry(0.3, 0.12, 6, 12, Math.PI * 1.5), mat, g, 0, 0.05, 0.85).rotation.x = Math.PI / 2;
  const trail = M(new THREE.ConeGeometry(0.75, 1, 10, 1, true), add('#ffcf70', 0.3), g, 0, 0, -0.3);
  trail.geometry.translate(0, 0.5, 0); trail.rotation.x = -Math.PI / 2;
  glowSprite('#ffcf70', 0.2, 3.4, g);
  const st = { trail: 0 };
  return { g, st, tick(T) { trail.visible = st.trail > 0.01; trail.scale.set(1, Math.max(0.01, st.trail * (0.9 + 0.1 * Math.sin(T * 30))), 1); } };
}

// ───────────────────────── 小妖 ─────────────────────────
function impGeo() {
  const body = new THREE.OctahedronGeometry(1); body.scale(0.75, 0.48, 1.6);
  const horn = (s) => { const c = new THREE.ConeGeometry(0.16, 0.9, 4).toNonIndexed(); c.rotateZ(-0.5 * s); c.translate(0.42 * s, 0.55, -0.4); return c; };
  const wing = (s) => { const c = new THREE.ConeGeometry(0.3, 1.5, 3).toNonIndexed(); c.scale(1, 1, 0.2); c.rotateZ(-1.2 * s); c.translate(1.0 * s, 0.05, -0.5); return c; };
  return mergeGeometries([body, horn(1), horn(-1), wing(1), wing(-1)]);
}

export function buildImps(n = 220) {
  const g = new THREE.Group();
  const body = new THREE.InstancedMesh(impGeo(), std(0x5a5268, { roughness: 0.55, metalness: 0.3 }), n);
  const lg = new THREE.SphereGeometry(0.2, 6, 5); lg.translate(0, -0.15, 1.75);
  const lamp = new THREE.InstancedMesh(lg, basic('#ff3a18', 3), n);
  body.frustumCulled = lamp.frustumCulled = false;
  g.add(body, lamp);
  const o = new THREE.Object3D(), zero = new THREE.Matrix4().makeScale(0, 0, 0);
  return {
    g, n,
    /** fn(i, o) positions the dummy and returns false to hide. */
    set(fn) {
      for (let i = 0; i < n; i++) {
        o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1);
        const on = fn(i, o);
        if (on === false) { body.setMatrixAt(i, zero); lamp.setMatrixAt(i, zero); continue; }
        o.updateMatrix(); body.setMatrixAt(i, o.matrix); lamp.setMatrixAt(i, o.matrix);
      }
      body.instanceMatrix.needsUpdate = lamp.instanceMatrix.needsUpdate = true;
    },
  };
}

/** 小钻风，以及悟空变的那一艘（多一条尾巴）。 */
export function buildBoat(fake = false) {
  const g = new THREE.Group();
  M(impGeo(), std(0x5a5268, { roughness: 0.55, metalness: 0.3 }), g).scale.setScalar(1.5);
  const lampMat = basic('#ff3a18', 3);
  M(new THREE.SphereGeometry(0.34, 8, 6), lampMat, g, 0, -0.25, 2.6);
  const glow = glowSprite('#ff3a18', 0.5, 3.0, g, 0, -0.25, 2.6);
  M(new THREE.CylinderGeometry(0.02, 0.02, 1.6, 4), std(0x8a8a90), g, 0, 1.3, -1.2);
  M(tri([0, 2.1, -1.2], [0, 1.5, -1.2], [0, 1.8, -2.2]), basic('#d8341c', 1.2, { side: THREE.DoubleSide }), g);
  const wood = std(0xb07a3a);
  const clap = [M(new THREE.BoxGeometry(0.5, 0.14, 0.24), wood, g, 0, 0.95, 0.5), M(new THREE.BoxGeometry(0.06, 0.06, 0.7), wood, g, 0.1, 1.3, 0.5)];
  let tail = null;
  if (fake) {
    M(new THREE.TorusGeometry(0.95, 0.07, 5, 16), basic('#ffcc55', 1.6), g, 0, 0, 0.6).scale.set(1, 0.62, 1);
    tail = new THREE.Group(); tail.position.set(0, 0.1, -2.3); g.add(tail);
    M(taperedTube([V(0, 0, 0), V(0, 0.1, -0.7), V(0, 0.7, -1.3), V(0, 1.4, -1.2), V(0, 1.7, -0.8)], 0.11, 0.045, 18, 5), std(0x9a6a32), tail);
    clap.forEach((c) => (c.visible = false));
  }
  const st = { lamp: 1, clap: 0 };
  return {
    g, st,
    tick(T) {
      lampMat.color.copy(col('#ff3a18', 3 * st.lamp)); glow.scale.setScalar(Math.max(0.01, 3.2 * st.lamp));
      if (tail) tail.rotation.y = Math.sin(T * 5) * 0.5;
      clap[1].rotation.x = -0.5 * st.clap; clap[1].position.y = 1.3 - 0.22 * st.clap;
    },
  };
}

// ───────────────────────── 青狮 ─────────────────────────
export function buildLion() {
  const g = new THREE.Group(), u = new THREE.Group(); g.add(u);
  const skin = std(0x1d6a86, { roughness: 0.6 }), light = std(0x2c8fb0, { roughness: 0.6 }), dark = std(0x0d2c44), tooth = std(0xf1efe6, { emissive: 0x555550 });
  M(new THREE.IcosahedronGeometry(1, 2), skin, u).scale.set(1.05, 0.95, 1.0);
  M(new THREE.BoxGeometry(0.92, 0.46, 0.8), light, u, 0, -0.04, 0.86);
  M(new THREE.BoxGeometry(0.36, 0.2, 0.2), dark, u, 0, 0.14, 1.28);
  M(new THREE.BoxGeometry(0.5, 0.5, 0.5), skin, u, 0, 0.42, 0.72).rotation.x = 0.5;
  const eyeMat = basic('#d8ff3a', 2.6), eyes = [];
  for (const s of [1, -1]) {
    const e = M(new THREE.SphereGeometry(1, 8, 6), eyeMat, u, 0.44 * s, 0.3, 0.86);
    e.scale.set(0.19, 0.075, 0.1); e.rotation.z = 0.35 * s; eyes.push(e);
    M(new THREE.BoxGeometry(0.44, 0.13, 0.2), dark, u, 0.44 * s, 0.45, 0.86).rotation.z = 0.42 * s;
    M(new THREE.ConeGeometry(0.22, 0.4, 4), skin, u, 0.72 * s, 0.82, 0.15).rotation.z = -0.4 * s;
    M(new THREE.ConeGeometry(0.085, 0.36, 5), tooth, u, 0.33 * s, -0.42, 1.14).rotation.x = Math.PI;
    for (let i = 0; i < 3; i++) M(new THREE.ConeGeometry(0.045, 0.16, 4), tooth, u, (0.06 + i * 0.09) * s, -0.33, 1.22).rotation.x = Math.PI;
  }
  // 下颌
  const jaw = new THREE.Group(); jaw.position.set(0, -0.3, 0.3); u.add(jaw);
  M(new THREE.BoxGeometry(0.8, 0.2, 0.98), dark, jaw, 0, -0.1, 0.48);
  M(new THREE.BoxGeometry(0.5, 0.22, 0.3), skin, jaw, 0, -0.24, 0.4);
  for (const s of [1, -1]) {
    M(new THREE.ConeGeometry(0.075, 0.3, 5), tooth, jaw, 0.3 * s, 0.12, 0.9);
    for (let i = 0; i < 3; i++) M(new THREE.ConeGeometry(0.04, 0.13, 4), tooth, jaw, (0.05 + i * 0.08) * s, 0.06, 0.94);
  }
  // 口中的引力阱
  const maw = new THREE.Group(); maw.position.set(0, -0.34, 0.62); u.add(maw);
  M(new THREE.SphereGeometry(0.3, 12, 10), basic(0x000000), maw, 0, 0, -0.1);
  const discMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uK: { value: 0 } },
    vertexShader: /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: /* glsl */`
      uniform float uTime,uK; varying vec2 vUv;
      void main(){ vec2 p = vUv-.5; float r = length(p)*2.; float a = atan(p.y,p.x);
        float sw = sin(a*3. + log(r+.04)*7. - uTime*5.)*.5+.5;
        float ring = smoothstep(.2,.3,r)*(1.-smoothstep(.5,1.,r));
        vec3 c = mix(vec3(2.,.75,.18), vec3(.25,1.2,2.), r)*(.25+sw*1.3)*ring;
        c += vec3(2.6,2.,1.3)*(1.-smoothstep(.27,.34,r))*smoothstep(.2,.26,r);
        gl_FragColor = vec4(c*uK,1.); }`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  });
  const disc = M(new THREE.CircleGeometry(0.62, 48), discMat, maw, 0, 0, 0.12);
  disc.rotation.x = -0.25;
  const mawGlow = glowSprite('#6ad8ff', 0.3, 0.01, maw, 0, 0, 0.3);
  // 鬃毛
  const mane = [], r = rng(17);
  for (let k = 0; k < 3; k++) {
    const n = 14 + k * 3, c = new THREE.Color().lerpColors(new THREE.Color(0x49d6f2), new THREE.Color(0x0c3b63), k / 2);
    const mat = std(c.getHex(), { emissive: c.getHex(), emissiveIntensity: 0.25 - k * 0.08, roughness: 0.5 });
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + k * 0.2, len = 0.85 + k * 0.28 + r() * 0.2;
      if (k === 0 && Math.abs(Math.sin(a) + 0.95) < 0.25) continue; // 下巴处留口
      const d = V(Math.cos(a), Math.sin(a), -0.25 - k * 0.4).normalize();
      const cone = M(new THREE.ConeGeometry(0.2 + k * 0.03, len, 4), mat, u);
      cone.geometry.translate(0, len / 2, 0);
      cone.position.set(Math.cos(a) * (0.8 - k * 0.04), Math.sin(a) * (0.74 - k * 0.04), 0.3 - k * 0.38);
      aim(cone, d); mane.push({ cone, i, k });
    }
  }
  const st = { jaw: 0.08, eye: 1, mane: 1, disc: 0 };
  return {
    g, u, st, mouth: V(0, -0.34, 0.8),
    tick(T) {
      jaw.rotation.x = st.jaw * 0.95;
      discMat.uniforms.uTime.value = T; discMat.uniforms.uK.value = st.disc;
      maw.visible = st.jaw > 0.25;
      mawGlow.scale.setScalar(0.01 + st.disc * 0.8);
      eyes.forEach((e) => (e.scale.y = 0.075 * st.eye));
      eyeMat.color.copy(col('#d8ff3a', 0.5 + 2.1 * st.eye));
      mane.forEach(({ cone, i, k }) => cone.scale.set(1, st.mane * (1 + 0.07 * Math.sin(T * 2.4 + i * 1.7 + k)), 1));
    },
  };
}

// ───────────────────────── 白象 ─────────────────────────
export function buildElephant() {
  const g = new THREE.Group(), u = new THREE.Group(); g.add(u);
  const ivory = std(0xe9e4d8, { roughness: 0.55 }), grey = std(0xc9bfb4), pink = std(0xd8a8a0, { side: THREE.DoubleSide });
  const gold = std(0xe0b040, { metalness: 0.75, roughness: 0.3, emissive: 0x6a4406, emissiveIntensity: 0.8 });
  M(new THREE.IcosahedronGeometry(1, 2), ivory, u).scale.set(1, 1.1, 0.95);
  const ears = [];
  const eyeMat = basic('#ff4a2a', 2.5);
  for (const s of [1, -1]) {
    M(new THREE.SphereGeometry(0.55, 8, 6), ivory, u, 0.36 * s, 0.66, 0.14);
    const ep = new THREE.Group(); ep.position.set(0.82 * s, 0.25, -0.1); u.add(ep);
    M(new THREE.SphereGeometry(0.95, 9, 7), grey, ep, 0.82 * s, -0.1, 0).scale.set(1, 1.22, 0.1);
    M(new THREE.SphereGeometry(0.7, 9, 7), pink, ep, 0.82 * s, -0.12, 0.08).scale.set(1, 1.2, 0.06);
    ears.push({ ep, s });
    M(taperedTube([V(0.42 * s, -0.55, 0.6), V(0.62 * s, -1.25, 1.35), V(0.52 * s, -1.25, 2.1), V(0.34 * s, -0.55, 2.6)], 0.15, 0.02, 20, 7), std(0xfffbf0, { emissive: 0x2a2820 }), u);
    M(new THREE.TorusGeometry(0.16, 0.04, 5, 10), gold, u, 0.47 * s, -0.72, 0.78).rotation.set(1.0, 0, 0.2 * s);
    M(new THREE.SphereGeometry(0.06, 6, 5), eyeMat, u, 0.5 * s, 0.16, 0.82);
    M(new THREE.SphereGeometry(0.11, 6, 5), std(0x3a3030), u, 0.5 * s, 0.16, 0.77);
  }
  M(new THREE.ConeGeometry(0.34, 0.6, 3), gold, u, 0, 0.6, 0.86).rotation.set(Math.PI + 0.35, Math.PI, 0);
  M(new THREE.SphereGeometry(0.08, 6, 5), basic('#ff2a3a', 2.5), u, 0, 0.7, 0.95);
  // 象鼻
  const joints = []; let parent = u; const N = 16, SL = 0.2;
  for (let i = 0; i < N; i++) {
    const j = new THREE.Group();
    if (i === 0) j.position.set(0, -0.3, 0.86); else j.position.y = -SL;
    parent.add(j);
    const r0 = 0.3 - i * 0.012, r1 = 0.3 - (i + 1) * 0.012;
    M(new THREE.CylinderGeometry(r0, r1, SL * 1.15, 8), i % 2 ? ivory : grey, j, 0, -SL / 2, 0);
    joints.push(j); parent = j;
  }
  const tip = parent;
  M(new THREE.TorusGeometry(0.12, 0.03, 5, 12), basic('#7ff3ff', 1.6), tip, 0, -SL, 0).rotation.x = Math.PI / 2;
  const beam = M(new THREE.ConeGeometry(0.55, 1, 16, 1, true), beamMat('#7ff3ff', 1, 1.5), tip, 0, -SL, 0);
  beam.geometry.translate(0, -0.5, 0); // 尖端在鼻尖，向 -Y 张开
  const st = { curl: 0.16, reach: 0, beam: 0, beamLen: 3 };
  return {
    g, u, st, tip,
    tick(T) {
      joints.forEach((j, i) => {
        const hang = i === 0 ? -0.25 : 0;
        const curl = st.curl * (0.4 + i / N) + Math.sin(T * 1.3 - i * 0.4) * 0.03;
        j.rotation.x = hang + curl * (1 - st.reach) - st.reach * (i < 6 ? 0.2 : 0.02);
        j.rotation.z = Math.sin(T * 0.9 - i * 0.35) * 0.03;
      });
      ears.forEach(({ ep, s }) => (ep.rotation.y = s * (-0.25 + Math.sin(T * 1.4) * 0.22)));
      beam.visible = st.beam > 0.01;
      beam.scale.set(st.beamLen * 0.5, st.beamLen, st.beamLen * 0.5);
      beam.material.uniforms.uK.value = 0.9 * st.beam * (0.85 + 0.15 * Math.sin(T * 30));
    },
  };
}

// ───────────────────────── 大鹏 ─────────────────────────
export function buildPeng() {
  const g = new THREE.Group();
  const gold = std(0xd9a520, { metalness: 0.65, roughness: 0.35, emissive: 0x7a4a05, emissiveIntensity: 0.55 });
  const bronze = std(0x9a6814, { metalness: 0.6, roughness: 0.4, emissive: 0x4a2a03, emissiveIntensity: 0.5, side: THREE.DoubleSide });
  const bright = std(0xffd24a, { metalness: 0.5, roughness: 0.3, emissive: 0xffa010, emissiveIntensity: 0.85, side: THREE.DoubleSide });
  const dark = std(0x2a1c0a, { metalness: 0.4 });
  M(new THREE.IcosahedronGeometry(1, 2), gold, g).scale.set(2.2, 2.0, 6);
  M(new THREE.IcosahedronGeometry(1, 1), gold, g, 0, 1.0, 4.6).scale.set(1.5, 1.6, 2.4);
  const head = new THREE.Group(); head.position.set(0, 1.9, 6.6); g.add(head);
  M(new THREE.IcosahedronGeometry(1.5, 1), gold, head);
  const beak = M(new THREE.ConeGeometry(0.8, 3, 5), dark, head, 0, -0.25, 2.2); beak.rotation.x = Math.PI / 2 + 0.12;
  M(new THREE.ConeGeometry(0.35, 1.1, 4), dark, head, 0, -1.0, 3.3).rotation.x = Math.PI;
  for (const s of [1, -1]) {
    M(new THREE.SphereGeometry(0.2, 6, 5), basic('#ff3a2a', 3), head, 0.95 * s, 0.4, 1.0);
    M(new THREE.BoxGeometry(0.7, 0.16, 0.5), dark, head, 0.95 * s, 0.65, 1.0).rotation.z = 0.35 * s;
  }
  for (let i = 0; i < 5; i++) aim(M(new THREE.ConeGeometry(0.22, 2.6 - Math.abs(i - 2) * 0.4, 4), bright, head, (i - 2) * 0.45, 1.5, -0.9), V((i - 2) * 0.15, 0.55, -0.8));
  // 羽
  const feather = (L, w, mat) => {
    const geo = new THREE.ConeGeometry(w, L, 4); geo.translate(0, L / 2, 0); geo.scale(1, 1, 0.07);
    const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2;
    const h = new THREE.Group(); h.add(m); return h;
  };
  const wings = [];
  for (const s of [1, -1]) {
    const root = new THREE.Group(); root.position.set(1.6 * s, 1.0, 1.5); g.add(root);
    const inner = new THREE.Group(); root.add(inner);
    M(new THREE.CylinderGeometry(0.5, 0.36, 13.5, 6), gold, inner, 6.75 * s, 0, 0).rotation.z = Math.PI / 2 * s;
    for (let i = 0; i < 9; i++) {
      const f = feather(9 + i * 0.9, 1.25, bronze); f.position.set((1.2 + i * 1.45) * s, -0.05, -0.2); f.rotation.y = -s * (0.05 + i * 0.03); inner.add(f);
      const c = feather(4.5 + i * 0.4, 1.1, gold); c.position.set((1.2 + i * 1.45) * s, 0.22, 0.1); c.rotation.y = -s * (0.05 + i * 0.03); inner.add(c);
    }
    const outer = new THREE.Group(); outer.position.set(13.5 * s, 0, 0); inner.add(outer);
    M(new THREE.CylinderGeometry(0.34, 0.14, 14, 6), gold, outer, 7 * s, 0, 0).rotation.z = Math.PI / 2 * s;
    for (let i = 0; i < 11; i++) {
      const f = feather(14 + i * 1.1 - Math.max(0, i - 7) * 1.6, 1.35, bright); f.position.set((0.5 + i * 1.35) * s, -0.05, -0.2); f.rotation.y = -s * (0.3 + i * 0.11); outer.add(f);
      const c = feather(6 + i * 0.3, 1.1, gold); c.position.set((0.5 + i * 1.35) * s, 0.22, 0.1); c.rotation.y = -s * (0.3 + i * 0.1); outer.add(c);
    }
    wings.push({ inner, outer, s });
  }
  for (let i = 0; i < 9; i++) { const f = feather(13 + (4 - Math.abs(i - 4)) * 1.2, 1.3, i % 2 ? bright : bronze); f.position.set((i - 4) * 0.3, 0.1, -5); f.rotation.y = (i - 4) * 0.13; g.add(f); }
  // 爪
  const legs = [];
  for (const s of [1, -1]) {
    const hip = new THREE.Group(); hip.position.set(1.1 * s, -1.4, 0.4); g.add(hip);
    M(new THREE.CylinderGeometry(0.5, 0.28, 2.2, 6), gold, hip, 0, -1.1, 0);
    const foot = new THREE.Group(); foot.position.y = -2.2; hip.add(foot);
    for (const [a, len] of [[0, 1.9], [0.7, 1.7], [-0.7, 1.7], [Math.PI, 1.3]]) {
      const c = M(new THREE.ConeGeometry(0.2, len, 4), dark, foot, Math.sin(a) * len * 0.42, -0.35, Math.cos(a) * len * 0.42);
      aim(c, V(Math.sin(a), -0.75, Math.cos(a)));
    }
    legs.push(hip);
  }
  const aura = glowSprite('#ffb030', 0.2, 60, g, 0, 1, 0);
  const st = { phase: 0, amp: 0.35, fold: 0, talon: 0, lift: 0.12 };
  return {
    g, head, st,
    tick() {
      const f = st.fold;
      for (const { inner, outer, s } of wings) {
        inner.rotation.z = s * ((st.lift + st.amp * Math.sin(st.phase)) * (1 - f) - 0.25 * f);
        outer.rotation.z = s * (st.amp * 0.9 * Math.sin(st.phase - 1.0) * (1 - f));
        inner.rotation.y = s * f * 1.15; outer.rotation.y = s * f * 1.1;
      }
      legs.forEach((l) => (l.rotation.x = -0.5 + st.talon * 1.1));
      aura.scale.setScalar(60 * (1 - f * 0.5));
    },
  };
}

// ───────────────────────── 太白金星（全息） ─────────────────────────
export function buildHolo() {
  const g = new THREE.Group();
  const mat = new THREE.LineBasicMaterial({ color: col('#8fe9ff', 1.6), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const L = (geo, x, y, z, rx = 0) => { const l = new THREE.LineSegments(new THREE.EdgesGeometry(geo), mat); l.position.set(x, y, z); l.rotation.x = rx; g.add(l); return l; };
  L(new THREE.IcosahedronGeometry(0.26, 1), 0, 0.3, 0);
  L(new THREE.CylinderGeometry(0.16, 0.2, 0.14, 8), 0, 0.62, 0);
  L(new THREE.CylinderGeometry(0.34, 0.34, 0.02, 10), 0, 0.54, 0);
  L(new THREE.ConeGeometry(0.15, 0.75, 6), 0, -0.2, 0.14, Math.PI);
  L(new THREE.ConeGeometry(0.6, 1.0, 8, 2), 0, -0.6, 0);
  const cone = M(new THREE.ConeGeometry(0.7, 1.9, 16, 1, true), add('#58c8ff', 0.16), g, 0, -0.25, 0);
  const st = { on: 1 };
  return {
    g, st,
    tick(T) {
      const fl = 0.55 + 0.45 * Math.sin(Math.floor(T * 22) * 12.9898) ** 2;
      mat.opacity = st.on * fl; cone.material.color.copy(col('#58c8ff', 0.16 * st.on * fl));
      g.scale.set(1 + (1 - st.on) * 1.5, Math.max(0.001, st.on), 1);
      g.position.x += Math.floor(T * 9) % 5 === 0 ? 0.03 : 0;
    },
  };
}
