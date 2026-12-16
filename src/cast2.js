// 《大闹天空》的角色：天将（哪吒、二郎神、玉帝共用一副骨架）、天兵舰、天马、七仙女、东海龙王。
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { TAU, V } from './util.js';
import { std, basic, col, M, aim, glowSprite } from './base.js';
import { buildShip } from './cast.js';

const GOLD = () => std(0xe0b040, { metalness: 0.75, roughness: 0.3, emissive: 0x6a4406, emissiveIntensity: 0.8 });
const POSE_DEF = { armL: [0.05, 0.18, 0.25], armR: [0.05, 0.18, 0.25], legL: [0, 0.06, 0, 0], legR: [0, 0.06, 0, 0], head: [0, 0, 0], torso: [0, 0, 0], flip: 0, staff: null };

/**
 * 天将：与悟空同一套姿势约定（POSE 可以通用），兵器挂在 staff 位。
 * kind: 'nezha' | 'erlang' | 'jade'
 */
export function buildGod(kind) {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const look = {
    nezha: { robe: 0xd8402a, skirt: 0xf2b84a, sleeve: 0xd8402a, limb: 0xf2c79e, leg: 0xd8402a },
    erlang: { robe: 0xc4cedd, skirt: 0x2a4a8a, sleeve: 0xc4cedd, limb: 0xaab6c8, leg: 0x2a3a5a },
    jade: { robe: 0xe8b52e, skirt: 0xc8321e, sleeve: 0xe8b52e, limb: 0xe8b52e, leg: 0xc8321e },
  }[kind];
  const metal = kind === 'erlang' ? { metalness: 0.6, roughness: 0.35 } : { roughness: 0.6 };
  const robe = std(look.robe, metal), sleeve = std(look.sleeve, metal), limb = std(look.limb, kind === 'erlang' ? metal : {});
  const skin = std(0xf2c79e, { roughness: 0.6 }), dark = std(0x17171d), gold = GOLD();
  // 躯干
  M(new THREE.CylinderGeometry(0.36, 0.27, 0.72, 8), robe, body, 0, 0.42, 0);
  M(new THREE.TorusGeometry(0.29, 0.045, 6, 12), gold, body, 0, 0.08, 0).rotation.x = Math.PI / 2;
  M(new THREE.CylinderGeometry(0.29, kind === 'jade' ? 0.7 : 0.5, kind === 'jade' ? 0.9 : 0.5, 12, 1, true), std(look.skirt, { side: THREE.DoubleSide, roughness: 0.7 }), body, 0, kind === 'jade' ? -0.36 : -0.16, 0);
  for (const s of [1, -1]) M(new THREE.SphereGeometry(0.17, 6, 4, 0, TAU, 0, Math.PI / 2), gold, body, 0.42 * s, 0.74, 0);
  // 头
  const head = new THREE.Group(); head.position.set(0, 0.98, 0); body.add(head);
  M(new THREE.SphereGeometry(0.3, 12, 10), skin, head, 0, 0.24, 0).scale.set(0.95, 1.05, 0.95);
  for (const s of [1, -1]) {
    M(new THREE.SphereGeometry(0.035, 6, 5), dark, head, 0.105 * s, 0.27, 0.27);
    M(new THREE.BoxGeometry(0.13, 0.03, 0.04), dark, head, 0.11 * s, 0.345, 0.26).rotation.z = -0.3 * s;
  }
  M(new THREE.BoxGeometry(0.1, 0.014, 0.02), dark, head, 0, 0.1, 0.285);
  const st = { eye3: 0, spin: 1 };
  const extra = {};
  if (kind === 'nezha') {
    for (const s of [1, -1]) {
      M(new THREE.SphereGeometry(0.13, 8, 6), dark, head, 0.2 * s, 0.52, -0.02);
      M(new THREE.TorusGeometry(0.07, 0.025, 5, 10), basic('#ff4a2a', 1.4), head, 0.2 * s, 0.44, -0.02).rotation.x = Math.PI / 2;
    }
    M(new THREE.SphereGeometry(0.3, 10, 6, 0, TAU, 0, Math.PI * 0.42), dark, head, 0, 0.26, -0.02);
    M(new THREE.SphereGeometry(0.03, 6, 5), basic('#ff3a2a', 2), head, 0, 0.36, 0.285);
    // 乾坤圈斜挎，混天绫绕肩
    const ring = M(new THREE.TorusGeometry(0.5, 0.045, 6, 20), basic('#ffd070', 1.6), body, 0, 0.42, 0); ring.rotation.set(0.3, 0, 0.75);
    const silk = M(new THREE.TorusGeometry(0.62, 0.05, 5, 20, Math.PI * 1.25), basic('#ff3a2a', 1.3), body, 0, 0.82, -0.12); silk.rotation.set(Math.PI / 2 - 0.25, 0, -0.6);
    extra.silk = silk;
    // 风火轮
    const wheels = [];
    for (const s of [1, -1]) {
      const w = new THREE.Group(); w.position.set(0.3 * s, -1.05, 0); body.add(w);
      const rim = new THREE.Group(); rim.rotation.y = Math.PI / 2; w.add(rim);
      M(new THREE.TorusGeometry(0.42, 0.06, 6, 20), basic('#ffb040', 2), rim);
      for (let i = 0; i < 4; i++) M(new THREE.BoxGeometry(0.8, 0.035, 0.035), basic('#ffd070', 1.5), rim).rotation.z = (i / 4) * Math.PI;
      for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; const f = M(new THREE.ConeGeometry(0.09, 0.4, 4), basic('#ff6a1a', 2.2), rim, Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0); f.rotation.z = a - 0.5; }
      glowSprite('#ff7a1a', 0.7, 1.7, w);
      wheels.push(rim);
    }
    extra.wheels = wheels;
  } else if (kind === 'erlang') {
    M(new THREE.SphereGeometry(0.33, 10, 6, 0, TAU, 0, Math.PI * 0.45), std(0xaab6c8, metal), head, 0, 0.27, -0.02);
    M(new THREE.ConeGeometry(0.1, 0.42, 5), gold, head, 0, 0.72, -0.05);
    for (const s of [1, -1]) aim(M(new THREE.ConeGeometry(0.07, 0.5, 4), gold, head, 0.28 * s, 0.52, -0.08), V(0.55 * s, 0.8, -0.2));
    // 第三只眼
    const eyeMat = basic('#7fe9ff', 0.3);
    const eye = M(new THREE.SphereGeometry(1, 8, 6), eyeMat, head, 0, 0.42, 0.265); eye.scale.set(0.028, 0.06, 0.02);
    const flare = glowSprite('#7fe9ff', 1.0, 0.01, head, 0, 0.42, 0.33);
    extra.eye = { eye, eyeMat, flare };
    const cape = M(new THREE.PlaneGeometry(0.9, 1.7, 1, 4), std(0x1f3f8a, { side: THREE.DoubleSide, emissive: 0x0a1a4a, emissiveIntensity: 0.6 }), body, 0, 0.0, -0.36);
    cape.rotation.x = 0.22;
  } else {
    // 冕旒：一块前后垂珠的平板
    const crown = new THREE.Group(); crown.position.set(0, 0.6, 0); crown.rotation.x = 0.12; head.add(crown);
    M(new THREE.CylinderGeometry(0.2, 0.24, 0.16, 8), gold, crown, 0, -0.06, 0);
    M(new THREE.BoxGeometry(0.62, 0.035, 0.95), std(0x1c1c22, { metalness: 0.4 }), crown, 0, 0.05, 0);
    M(new THREE.BoxGeometry(0.64, 0.02, 0.97), gold, crown, 0, 0.025, 0);
    const beads = [];
    for (const z of [0.46, -0.46]) for (let i = 0; i < 6; i++) {
      const b = new THREE.Group(); b.position.set(-0.26 + i * 0.104, 0.03, z); crown.add(b);
      M(new THREE.CylinderGeometry(0.014, 0.014, 0.3, 4), basic(i % 2 ? '#ffd070' : '#7fe9c8', 1.5), b, 0, -0.15, 0);
      beads.push(b);
    }
    extra.beads = beads;
    M(new THREE.ConeGeometry(0.1, 0.42, 5), dark, head, 0, -0.12, 0.2).rotation.x = Math.PI - 0.25;
    for (const s of [1, -1]) M(new THREE.ConeGeometry(0.03, 0.3, 4), dark, head, 0.1 * s, 0.02, 0.28).rotation.set(Math.PI, 0, 0.9 * s);
  }
  // 四肢
  const arm = (s) => {
    const sh = new THREE.Group(); sh.position.set(0.44 * s, 0.72, 0); body.add(sh);
    M(new THREE.CylinderGeometry(0.1, kind === 'jade' ? 0.15 : 0.085, 0.42, 6), sleeve, sh, 0, -0.21, 0);
    const el = new THREE.Group(); el.position.y = -0.42; sh.add(el);
    M(new THREE.CylinderGeometry(kind === 'jade' ? 0.14 : 0.085, kind === 'jade' ? 0.2 : 0.075, 0.4, 6), limb, el, 0, -0.2, 0);
    if (kind !== 'jade') M(new THREE.CylinderGeometry(0.097, 0.09, 0.14, 6), gold, el, 0, -0.27, 0);
    M(new THREE.SphereGeometry(0.095, 6, 5), skin, el, 0, -0.44, 0);
    return { sh, el, s };
  };
  const leg = (s) => {
    const hip = new THREE.Group(); hip.position.set(0.16 * s, -0.02, 0); body.add(hip);
    M(new THREE.CylinderGeometry(0.13, 0.1, 0.45, 6), std(look.leg), hip, 0, -0.22, 0);
    const kn = new THREE.Group(); kn.position.y = -0.45; hip.add(kn);
    M(new THREE.CylinderGeometry(0.1, 0.085, 0.4, 6), dark, kn, 0, -0.2, 0);
    M(new THREE.BoxGeometry(0.15, 0.1, 0.3), dark, kn, 0, -0.42, 0.06);
    return { hip, kn, s };
  };
  const armL = arm(1), armR = arm(-1), legL = leg(1), legR = leg(-1);
  // 兵器：火尖枪 / 三尖两刃刀
  const staff = new THREE.Group(); body.add(staff); staff.visible = false;
  if (kind === 'nezha') {
    M(new THREE.CylinderGeometry(0.03, 0.03, 2.8, 6), std(0x8a2a1a, { emissive: 0x4a0a05 }), staff);
    M(new THREE.ConeGeometry(0.09, 0.5, 4), basic('#ffe2a0', 2.2), staff, 0, 1.62, 0);
    M(new THREE.TorusGeometry(0.07, 0.03, 5, 10), basic('#ff3a2a', 1.6), staff, 0, 1.36, 0).rotation.x = Math.PI / 2;
    glowSprite('#ff7a1a', 0.8, 1.1, staff, 0, 1.6, 0);
  } else if (kind === 'erlang') {
    M(new THREE.CylinderGeometry(0.035, 0.035, 3.0, 6), std(0x39414f, { metalness: 0.7, roughness: 0.35 }), staff);
    const blade = basic('#dff4ff', 1.5);
    M(new THREE.ConeGeometry(0.1, 0.7, 4), blade, staff, 0, 1.85, 0).scale.z = 0.3;
    for (const s of [1, -1]) { const b = M(new THREE.ConeGeometry(0.07, 0.5, 4), blade, staff, 0.16 * s, 1.66, 0); b.scale.z = 0.3; b.rotation.z = -0.5 * s; }
    M(new THREE.TorusGeometry(0.08, 0.03, 5, 10), gold, staff, 0, 1.46, 0).rotation.x = Math.PI / 2;
  }
  function pose(p = {}, over = {}) {
    const q = { ...POSE_DEF, ...p, ...over };
    for (const [a, v] of [[armL, q.armL], [armR, q.armR]]) { a.sh.rotation.set(-v[0], 0, a.s * v[1]); a.el.rotation.set(-v[2], 0, 0); }
    for (const [l, v] of [[legL, q.legL], [legR, q.legR]]) { l.hip.rotation.set(-v[0], l.s * (v[3] || 0), l.s * v[1]); l.kn.rotation.set(v[2], 0, 0); }
    head.rotation.set(q.head[0], q.head[1], q.head[2] || 0);
    body.rotation.set(q.torso[0] + q.flip, q.torso[1], q.torso[2]);
    if (q.staff && kind !== 'jade') {
      staff.visible = true; staff.position.set(...q.staff.pos); staff.rotation.set(...q.staff.rot);
      staff.scale.set(1, q.staff.len ?? 1, 1);
    } else staff.visible = false;
  }
  pose();
  return {
    g, body, head, st, pose,
    tick(T) {
      if (extra.wheels) extra.wheels.forEach((w, i) => (w.rotation.z = T * 14 * st.spin * (i ? 1 : -1)));
      if (extra.silk) extra.silk.rotation.z = -0.6 + Math.sin(T * 3) * 0.15;
      if (extra.eye) {
        const k = st.eye3;
        extra.eye.eyeMat.color.copy(col('#7fe9ff', 0.3 + 3.2 * k)); extra.eye.eye.scale.y = 0.02 + 0.06 * k;
        extra.eye.flare.scale.setScalar(0.01 + 0.5 * k * (0.85 + 0.15 * Math.sin(T * 17)));
      }
      if (extra.beads) extra.beads.forEach((b, i) => (b.rotation.x = Math.sin(T * 2.3 + i * 0.7) * 0.12));
    },
  };
}

// ───────────────────────── 成群的东西：天兵舰、天马 ─────────────────────────
export function buildSwarm(geo, mat, lampGeo, lampMat, n) {
  const g = new THREE.Group();
  const body = new THREE.InstancedMesh(geo, mat, n), lamp = new THREE.InstancedMesh(lampGeo, lampMat, n);
  body.frustumCulled = lamp.frustumCulled = false;
  g.add(body, lamp);
  const o = new THREE.Object3D(), zero = new THREE.Matrix4().makeScale(0, 0, 0);
  return {
    g, n,
    /** fn(i, o) 摆好 o；返回 false 则隐藏这一只。 */
    set(fn) {
      for (let i = 0; i < n; i++) {
        o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1);
        if (fn(i, o) === false) { body.setMatrixAt(i, zero); lamp.setMatrixAt(i, zero); continue; }
        o.updateMatrix(); body.setMatrixAt(i, o.matrix); lamp.setMatrixAt(i, o.matrix);
      }
      body.instanceMatrix.needsUpdate = lamp.instanceMatrix.needsUpdate = true;
    },
  };
}

const part = (geo, fn) => { const c = geo.index ? geo.toNonIndexed() : geo; fn?.(c); return c; };

/** 天兵的战舰：飞檐一样的两翼，舰首一盏金灯。 */
export function buildFleet(n = 320) {
  const geo = mergeGeometries([
    part(new THREE.OctahedronGeometry(1), (c) => c.scale(0.7, 0.42, 2.2)),
    part(new THREE.ConeGeometry(0.34, 1.1, 4), (c) => c.translate(0, 0.7, -0.5)),
    part(new THREE.BoxGeometry(3.2, 0.07, 0.9), (c) => { c.rotateZ(0.16); c.translate(0.9, 0.12, -0.6); }),
    part(new THREE.BoxGeometry(3.2, 0.07, 0.9), (c) => { c.rotateZ(-0.16); c.translate(-0.9, 0.12, -0.6); }),
    part(new THREE.ConeGeometry(0.3, 1.2, 3), (c) => { c.scale(0.2, 1, 1); c.rotateX(-0.6); c.translate(0, 0.5, -1.7); }),
  ]);
  const lg = new THREE.SphereGeometry(0.22, 6, 5); lg.translate(0, 0.05, 2.15);
  return buildSwarm(geo, std(0xe6d8b4, { roughness: 0.35, metalness: 0.55, emissive: 0x5a3a05, emissiveIntensity: 0.35 }), lg, basic('#ffe2a0', 3), n);
}

/** 天马：会吃草的曲率艇。 */
export function buildHorses(n = 80) {
  const leg = (x, z, r) => part(new THREE.BoxGeometry(0.11, 0.95, 0.11), (c) => { c.translate(0, -0.47, 0); c.rotateX(r); c.translate(x, -0.3, z); });
  const geo = mergeGeometries([
    part(new THREE.OctahedronGeometry(1), (c) => c.scale(0.42, 0.48, 1.25)),
    part(new THREE.BoxGeometry(0.28, 1.0, 0.36), (c) => { c.rotateX(0.7); c.translate(0, 0.62, 1.0); }),
    part(new THREE.BoxGeometry(0.24, 0.3, 0.72), (c) => { c.rotateX(0.35); c.translate(0, 1.08, 1.55); }),
    part(new THREE.ConeGeometry(0.1, 1.2, 3), (c) => { c.scale(0.3, 1, 1); c.rotateX(0.7 - Math.PI); c.translate(0, 0.86, 0.72); }),
    part(new THREE.ConeGeometry(0.16, 1.4, 4), (c) => { c.rotateX(-2.2); c.translate(0, 0.0, -1.7); }),
    leg(0.2, 0.75, 0.55), leg(-0.2, 0.7, 0.2), leg(0.2, -0.7, -0.5), leg(-0.2, -0.75, -0.2),
  ]);
  const lg = new THREE.SphereGeometry(0.16, 6, 5); lg.scale(1, 1, 2.4); lg.translate(0, 0.02, -2.2);
  return buildSwarm(geo, std(0xf1f3f8, { roughness: 0.3, metalness: 0.3, emissive: 0x30404a, emissiveIntensity: 0.5 }), lg, basic('#8fe9ff', 2.6), n);
}

// ───────────────────────── 七仙女 ─────────────────────────
export function buildFairies() {
  const g = new THREE.Group(), list = [], rings = [];
  const hues = ['#ff5a5a', '#ff9a3a', '#ffd84a', '#5ad87a', '#4ad0e0', '#5a8aff', '#b06aff'];
  const skin = std(0xf7d7b5), dark = std(0x17171d), wood = std(0xa87a3a);
  hues.forEach((h) => {
    const f = new THREE.Group(); g.add(f);
    const c = new THREE.Color(h);
    const robe = std(c.getHex(), { emissive: c.getHex(), emissiveIntensity: 0.35, roughness: 0.6 });
    M(new THREE.ConeGeometry(0.6, 1.7, 8), robe, f, 0, -0.25, 0);
    M(new THREE.CylinderGeometry(0.2, 0.17, 0.5, 6), robe, f, 0, 0.62, 0);
    M(new THREE.SphereGeometry(0.2, 8, 6), skin, f, 0, 1.05, 0);
    M(new THREE.SphereGeometry(0.21, 8, 5, 0, TAU, 0, Math.PI * 0.5), dark, f, 0, 1.07, -0.03);
    for (const s of [1, -1]) M(new THREE.TorusGeometry(0.09, 0.03, 5, 8), dark, f, 0.1 * s, 1.3, -0.03);
    const sash = M(new THREE.TorusGeometry(0.78, 0.035, 5, 20, Math.PI * 1.3), basic(h, 1.6), f, 0, 0.75, -0.1); sash.rotation.set(Math.PI / 2 - 0.5, 0, -0.65);
    M(new THREE.CylinderGeometry(0.2, 0.15, 0.2, 7, 1, true), wood, f, 0.5, 0.2, 0.2);
    M(new THREE.SphereGeometry(0.11, 6, 5), basic('#ffb0a0', 1.6), f, 0.5, 0.28, 0.2);
    const ring = M(new THREE.TorusGeometry(0.95, 0.03, 5, 24), basic('#ffd070', 2.4), f, 0, 0.3, 0); ring.rotation.x = Math.PI / 2;
    glowSprite(h, 0.35, 2.6, f, 0, 0.4, 0);
    list.push(f); rings.push(ring);
  });
  const st = { frozen: 0 };
  return { g, list, st, tick(T) { rings.forEach((r, i) => { r.visible = st.frozen > 0.01; r.scale.setScalar(st.frozen); r.rotation.z = T * 2 + i; }); } };
}

// ───────────────────────── 东海龙王：一艘青鳞老龙舰 ─────────────────────────
export function buildDragon() {
  const ship = buildShip(), seen = new Set();
  ship.g.traverse((m) => {
    const mat = m.material;
    if (!mat || !mat.isMeshStandardMaterial || seen.has(mat)) return;
    seen.add(mat);
    const c = mat.color;
    if (Math.min(c.r, c.g, c.b) > 0.4) { // 白龙的白鳞与珠光，换成青鳞
      c.set(c.r > 0.7 ? 0x1f8f7a : 0x146a66);
      mat.emissive.set(0x04302a); mat.emissiveIntensity = 0.6; mat.metalness = 0.45;
    }
  });
  ship.st.thrust = 0;
  return ship;
}
