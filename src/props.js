// 场景与特效：星空、师驼岭、狮驼国、灵山、如来掌、宝瓶、狮腹，以及粒子。
import * as THREE from 'three';
import { TAU, V, rng, taperedTube, GLSL_NOISE } from './util.js';
import { std, basic, add, col, M, aim, glowSprite, fresnelMat, beamMat } from './base.js';

const PR = () => Math.min(window.devicePixelRatio || 1, 2);

// ───────────────────────── 星空与天幕 ─────────────────────────
export function buildStars() {
  const n = 7000, r = rng(7);
  const pos = new Float32Array(n * 3), colr = new Float32Array(n * 3), size = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const z = r() * 2 - 1, a = r() * TAU, s = Math.sqrt(1 - z * z);
    pos.set([Math.cos(a) * s * 5000, z * 5000, Math.sin(a) * s * 5000], i * 3);
    const b = 0.3 + Math.pow(r(), 5) * 2.4, t = r();
    const c = t < 0.3 ? [0.7, 0.82, 1] : t < 0.75 ? [1, 1, 1] : [1, 0.84, 0.62];
    colr.set([c[0] * b, c[1] * b, c[2] * b], i * 3);
    size[i] = 1.3 + Math.pow(r(), 9) * 5;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aCol', new THREE.BufferAttribute(colr, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uFade: { value: 1 }, uTime: { value: 0 }, uPR: { value: PR() } },
    vertexShader: /* glsl */`
      attribute vec3 aCol; attribute float aSize; uniform float uFade,uTime,uPR; varying vec3 vC;
      void main(){ gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.);
        float tw = .82+.18*sin(uTime*(1.+aSize*.4)+position.x*.01);
        gl_PointSize = aSize*uPR*tw; vC = aCol*uFade; }`,
    fragmentShader: /* glsl */`
      varying vec3 vC; void main(){ float d = length(gl_PointCoord-.5); float a = (1.-smoothstep(.05,.5,d)); gl_FragColor = vec4(vC*a*a,1.); }`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const p = new THREE.Points(geo, mat);
  p.frustumCulled = false; p.renderOrder = -9;
  return p;
}

export function buildSky() {
  const mat = new THREE.ShaderMaterial({
    uniforms: { uA: { value: col('#1a2a6c') }, uB: { value: col('#4a1d6a') }, uK: { value: 0.5 }, uOff: { value: V(0, 0, 0) } },
    vertexShader: /* glsl */`varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: /* glsl */`
      ${GLSL_NOISE}
      uniform vec3 uA,uB,uOff; uniform float uK; varying vec3 vD;
      void main(){ vec3 d = normalize(vD);
        float n = fbm(d*2.1+uOff); float m = fbm(d*4.6+n*2.+uOff);
        float band = exp(-pow((d.y-.18*sin(d.x*2.+uOff.x))*2.4,2.));
        vec3 c = uA*pow(n,2.4)*1.3 + uB*pow(m,3.)*(.25+band)*1.7;
        gl_FragColor = vec4(c*uK,1.); }`,
    side: THREE.BackSide, depthWrite: false,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(9000, 32, 20), mat);
  m.frustumCulled = false; m.renderOrder = -10;
  return m;
}

/** 速度线：沿物体 +Z 流动，朝向由镜头设置。 */
export function buildSpeed() {
  const n = 700, r = rng(11);
  const pos = new Float32Array(n * 6), end = new Float32Array(n * 2), seed = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    const a = r() * TAU, rad = 4 + Math.pow(r(), 0.7) * 70, z = r() * 300 - 150, s = r();
    const x = Math.cos(a) * rad, y = Math.sin(a) * rad;
    pos.set([x, y, z, x, y, z], i * 6);
    end.set([0, 1], i * 2); seed.set([s, s], i * 2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aEnd', new THREE.BufferAttribute(end, 1));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uSpeed: { value: 300 }, uLen: { value: 40 }, uAlpha: { value: 0 }, uColor: { value: col('#cfe0ff') } },
    vertexShader: /* glsl */`
      attribute float aEnd,aSeed; uniform float uTime,uSpeed,uLen,uAlpha; varying float vA;
      void main(){ vec3 p = position; p.z = mod(p.z + uTime*uSpeed*(.5+aSeed) + 150., 300.) - 150.;
        p.z -= aEnd*uLen*(.4+aSeed); vA = (1.-aEnd)*uAlpha*(1.-abs(p.z)/150.);
        gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
    fragmentShader: /* glsl */`uniform vec3 uColor; varying float vA; void main(){ gl_FragColor = vec4(uColor*vA,1.); }`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const l = new THREE.LineSegments(geo, mat);
  l.frustumCulled = false;
  return l;
}

// ───────────────────────── 粒子 ─────────────────────────
/** 解析式爆散粒子：位置只取决于进度 p，可任意拖动时间轴。 */
export class Burst {
  constructor(n, { color = '#ffffff', k = 2, size = 1, flower = false, seed = 3 } = {}) {
    const r = rng(seed);
    const dir = new Float32Array(n * 3), spd = new Float32Array(n), sd = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      let x, y, z, s;
      if (flower) {
        // 六瓣两层：外层大瓣，内层小瓣错开三十度
        const inner = r() < 0.3, a = r() * TAU;
        const petal = Math.pow(Math.abs(Math.cos(a * 3 + (inner ? Math.PI / 2 : 0))), 2.2);
        s = (0.08 + 0.92 * petal) * Math.pow(r(), 0.35) * (inner ? 0.5 : 1);
        x = Math.cos(a); y = Math.sin(a); z = (r() - 0.5) * 0.1 + (inner ? 0.12 : 0);
      } else {
        z = r() * 2 - 1; const a = r() * TAU, q = Math.sqrt(1 - z * z);
        x = Math.cos(a) * q; y = Math.sin(a) * q; s = 0.25 + 0.75 * r();
      }
      dir.set([x, y, z], i * 3); spd[i] = s; sd[i] = r();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(dir, 3));
    geo.setAttribute('aSpd', new THREE.BufferAttribute(spd, 1));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(sd, 1));
    this.mat = new THREE.ShaderMaterial({
      uniforms: { uP: { value: 0 }, uR: { value: 10 }, uColor: { value: col(color, k) }, uSize: { value: size }, uPR: { value: PR() }, uH: { value: 500 } },
      vertexShader: /* glsl */`
        attribute float aSpd,aSeed; uniform float uP,uR,uSize,uPR,uH; varying float vA;
        void main(){ float e = 1.-pow(1.-uP,3.); vec3 p = position*aSpd*uR*e;
          vec4 mv = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv;
          gl_PointSize = clamp(uSize*(.5+aSeed)*(1.-uP*.6)*uPR*uH/max(-mv.z,1.), 1., 26.*uPR);
          vA = (1.-uP)*(.5+.5*aSeed); }`,
      fragmentShader: /* glsl */`uniform vec3 uColor; varying float vA;
        void main(){ float d = length(gl_PointCoord-.5); float a = (1.-smoothstep(.0,.5,d)); gl_FragColor = vec4(uColor*a*a*vA,1.); }`,
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    });
    this.obj = new THREE.Points(geo, this.mat);
    this.obj.frustumCulled = false;
    this.obj.visible = false;
  }
  /** p in (0,1) shows the burst; pos = centre; radius = reach. */
  set(p, pos, radius, size) {
    const on = p > 0 && p < 1;
    this.obj.visible = on;
    if (!on) return;
    this.mat.uniforms.uP.value = p;
    this.mat.uniforms.uR.value = radius;
    if (size) this.mat.uniforms.uSize.value = size;
    this.obj.position.copy(pos);
  }
}

/** 环形火焰：一半橙（阳）一半青（阴）。 */
export class Flames {
  constructor(n, { radius = 9, height = 6, size = 1.4, seed = 5 } = {}) {
    const r = rng(seed), sd = new Float32Array(n * 4), pos = new Float32Array(n * 3);
    for (let i = 0; i < n * 4; i++) sd[i] = r();
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(sd, 4));
    this.mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 }, uLevel: { value: 0 }, uR: { value: radius }, uH: { value: height }, uIn: { value: 0.7 },
        uSize: { value: size }, uPR: { value: PR() }, uAllYang: { value: 0 }, uScr: { value: 600 },
      },
      vertexShader: /* glsl */`
        attribute vec4 aSeed; uniform float uTime,uLevel,uR,uH,uIn,uSize,uPR,uAllYang,uScr; varying float vLife; varying float vYang;
        void main(){ float a = aSeed.x*6.2831853; float life = fract(aSeed.y + uTime*(.35+aSeed.z*.5));
          float r = uR*(1.-uIn*aSeed.w*uLevel);
          vec3 p = vec3(cos(a)*r, life*uH*(.35+.65*aSeed.z), sin(a)*r);
          p.x += sin(uTime*3.+aSeed.w*20.)*.07*uR*life; p.z += cos(uTime*2.7+aSeed.x*20.)*.07*uR*life;
          vYang = max(uAllYang, step(0., sin(a+uTime*.35))); vLife = life;
          vec4 mv = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv;
          gl_PointSize = clamp(uSize*(1.2-life)*uPR*uScr/max(-mv.z,1.), 1., 46.*uPR); }`,
      fragmentShader: /* glsl */`
        uniform float uLevel; varying float vLife; varying float vYang;
        void main(){ float d = length(gl_PointCoord-.5); float a = (1.-smoothstep(.0,.5,d));
          vec3 c = mix(vec3(.15,.75,1.7), vec3(1.8,.55,.1), vYang); c = mix(vec3(1.7,1.6,1.4), c, smoothstep(0.,.3,vLife));
          gl_FragColor = vec4(c*a*a*(1.-vLife)*uLevel*.3,1.); }`,
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    });
    this.obj = new THREE.Points(geo, this.mat);
    this.obj.frustumCulled = false;
  }
}

/** 碎片：实例化的小块，解析式飞散。 */
export class Shards {
  constructor(n, mat, seed = 9) {
    this.n = n;
    this.mesh = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1), mat, n);
    this.mesh.frustumCulled = false;
    const r = rng(seed);
    this.d = [];
    for (let i = 0; i < n; i++) {
      const z = r() * 2 - 1, a = r() * TAU, q = Math.sqrt(1 - z * z);
      this.d.push({ dir: V(Math.cos(a) * q, z, Math.sin(a) * q), spd: 0.25 + r() * 0.75, s: 0.3 + r() * 1.1, ax: V(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), sp: 1 + r() * 5 });
    }
    this.o = new THREE.Object3D();
    this.mesh.visible = false;
  }
  set(p, origin, radius, scale = 1) {
    const on = p > 0;
    this.mesh.visible = on;
    if (!on) return;
    const e = 1 - Math.pow(1 - Math.min(p, 1), 2.2), o = this.o;
    for (let i = 0; i < this.n; i++) {
      const d = this.d[i];
      o.position.copy(origin).addScaledVector(d.dir, d.spd * radius * e);
      o.quaternion.setFromAxisAngle(d.ax, d.sp * (p * 3 + i));
      o.scale.setScalar(d.s * scale);
      o.updateMatrix();
      this.mesh.setMatrixAt(i, o.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

// ───────────────────────── 师驼岭 ─────────────────────────
export function ridgeHeight(th) {
  const a = 0.5 + 0.5 * Math.sin(3 * th + 1.0), b = 0.5 + 0.5 * Math.sin(7 * th + 2.3), c = 0.5 + 0.5 * Math.sin(17 * th + 0.4);
  return 14 + 62 * a * a + 30 * b + 16 * c;
}

export function buildRidge() {
  const g = new THREE.Group();
  // 褐矮星
  const dwarfMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: /* glsl */`varying vec3 vP,vN,vV; void main(){ vP = normalize(position); vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: /* glsl */`
      ${GLSL_NOISE}
      uniform float uTime; varying vec3 vP,vN,vV;
      void main(){ float n = fbm(vec3(vP.x*1.6+uTime*.01, vP.y*7., vP.z*1.6));
        float bands = sin(vP.y*15.+n*6.)*.5+.5;
        vec3 c = mix(vec3(.16,.02,.015), vec3(1.25,.36,.07), bands*n*1.5);
        float limb = pow(max(dot(normalize(vN),normalize(vV)),0.), .55);
        gl_FragColor = vec4(c*limb*1.25,1.); }`,
  });
  const dwarf = M(new THREE.SphereGeometry(90, 48, 32), dwarfMat, g);
  glowSprite('#ff4a1a', 0.55, 520, g);
  // 残骸带
  const r = rng(21);
  const mk = (geo, n, seed) => {
    const mesh = new THREE.InstancedMesh(geo, std(0xffffff, { roughness: 0.85 }), n);
    const o = new THREE.Object3D(), c = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const th = r() * TAU, H = ridgeHeight(th);
      const rad = 330 + (r() + r() + r() - 1.5) * 46;
      const fall = Math.max(0, 1 - Math.abs(rad - 330) / 60);
      const y = -14 + Math.pow(r(), 1.7) * H * (0.25 + 0.75 * fall) + (r() - 0.5) * 6;
      o.position.set(Math.cos(th) * rad, y, Math.sin(th) * rad);
      o.rotation.set(r() * 6, r() * 6, r() * 6);
      const s = 1.2 + Math.pow(r(), 3.5) * 9;
      o.scale.set(s * (0.6 + r()), s * (0.4 + r() * 0.8), s * (0.6 + r()));
      o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
      const t = r();
      if (t < 0.45) c.setRGB(0.62, 0.58, 0.5); else if (t < 0.8) c.setRGB(0.22, 0.22, 0.25); else c.setRGB(0.38, 0.17, 0.1);
      c.multiplyScalar(0.55 + r() * 0.6);
      mesh.setColorAt(i, c);
    }
    mesh.frustumCulled = false;
    g.add(mesh);
  };
  mk(new THREE.TetrahedronGeometry(1), 2600);
  mk(new THREE.BoxGeometry(1.4, 1.4, 1.4), 1800);
  mk(new THREE.OctahedronGeometry(1), 900);
  // 肋骨拱
  const bone = std(0xd9d2bd, { roughness: 0.9 });
  for (let k = 0; k < 64; k++) {
    const th = (k / 64) * TAU + (r() - 0.5) * 0.03, H = ridgeHeight(th);
    if (H < 46 && r() < 0.6) continue;
    const arc = Math.PI * (0.62 + r() * 0.38);
    const rib = M(new THREE.TorusGeometry(H * 0.72 + 8, 1.4 + r() * 1.4, 5, 14, arc), bone, g, Math.cos(th) * 330, -12, Math.sin(th) * 330);
    rib.rotation.y = -th + (r() - 0.5) * 0.25;
    rib.rotation.z = (Math.PI - arc) * r();
  }
  // 山门：巨兽颅骨 + 骨峰
  const skull = new THREE.Group();
  skull.position.set(0, 55, 345); skull.scale.setScalar(38);
  g.add(skull);
  M(new THREE.IcosahedronGeometry(1, 1), bone, skull).scale.set(1, 0.85, 1.2);
  M(new THREE.BoxGeometry(0.72, 0.46, 1.05), bone, skull, 0, -0.24, 1.12);
  const jaw = M(new THREE.BoxGeometry(0.6, 0.14, 0.95), bone, skull, 0, -0.86, 0.9);
  jaw.rotation.x = 0.32;
  for (const s of [1, -1]) {
    M(new THREE.SphereGeometry(0.27, 8, 6), basic(0x000000), skull, 0.4 * s, 0.1, 0.84);
    M(new THREE.SphereGeometry(0.07, 6, 5), basic('#ff3a1a', 3), skull, 0.4 * s, 0.1, 0.95);
    M(taperedTube([V(0.7 * s, 0.4, 0.2), V(1.35 * s, 0.85, 0), V(1.6 * s, 1.5, 0.3), V(1.3 * s, 2.0, 0.8)], 0.2, 0.03, 16, 6), bone, skull);
    for (let i = 0; i < 4; i++) {
      const t = M(new THREE.ConeGeometry(0.06, 0.26, 4), bone, skull, (0.1 + i * 0.07) * s, -0.58, 1.6 - i * 0.2);
      t.rotation.x = Math.PI;
    }
  }
  M(new THREE.ConeGeometry(9, 100, 6), bone, g, 0, 130, 372);
  // 妖火
  const ln = 420, lp = new Float32Array(ln * 3);
  for (let i = 0; i < ln; i++) {
    const th = r() * TAU, rad = 330 + (r() - 0.5) * 70;
    lp.set([Math.cos(th) * rad, -5 + r() * ridgeHeight(th) * 0.8, Math.sin(th) * rad], i * 3);
  }
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.BufferAttribute(lp, 3));
  const lanterns = new THREE.Points(lg, new THREE.PointsMaterial({
    color: col('#ff3214', 2.4), size: 5, sizeAttenuation: true, map: null, transparent: true,
    blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  g.add(lanterns);
  return { g, dwarfMat, lanterns, tick(T) { dwarfMat.uniforms.uTime.value = T; dwarf.rotation.y = T * 0.01; } };
}

// ───────────────────────── 狮驼国 ─────────────────────────
export function buildPlanet() {
  const g = new THREE.Group();
  const outer = new THREE.ShaderMaterial({
    uniforms: { uL: { value: V(0.5, 0.6, 0.6).normalize() } },
    vertexShader: /* glsl */`varying vec3 vP,vN; void main(){ vP = normalize(position); vN = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: /* glsl */`
      ${GLSL_NOISE}
      uniform vec3 uL; varying vec3 vP,vN;
      void main(){ float n = fbm(vP*2.3+3.); if(n>.56) discard;
        float edge = smoothstep(.49,.56,n);
        vec3 q = vP*42.; float h = hash31(floor(q)); float dot_ = (1.-smoothstep(.1,.45,length(fract(q)-.5)));
        float region = smoothstep(.35,.6,noise3(vP*5.+7.));
        float dif = max(dot(normalize(vN),uL),0.);
        vec3 c = vec3(.07,.06,.065)*(.25+dif*1.3) + vec3(2.2,.3,.08)*step(.84,h)*dot_*region + vec3(1.7,.22,.05)*edge;
        gl_FragColor = vec4(c,1.); }`,
  });
  M(new THREE.SphereGeometry(200, 96, 64), outer, g);
  const inner = new THREE.ShaderMaterial({
    vertexShader: /* glsl */`varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: /* glsl */`
      ${GLSL_NOISE}
      varying vec3 vP; void main(){ float n = fbm(vP*5.); gl_FragColor = vec4(vec3(.62,.05,.02)*(.25+n*1.5),1.); }`,
    side: THREE.BackSide,
  });
  M(new THREE.SphereGeometry(194, 48, 32), inner, g);
  M(new THREE.SphereGeometry(206, 48, 32), fresnelMat('#ff2a10', { base: 0, rim: 0.7, pow: 3.5, additive: true }), g);
  glowSprite('#ff2a10', 0.35, 900, g);
  return { g, tick(T) { g.rotation.y = T * 0.02; } };
}

// ───────────────────────── 莲台 ─────────────────────────
export function buildLotus(radius, hexA, hexB, k = 1.2) {
  const g = new THREE.Group();
  const geo = new THREE.SphereGeometry(1, 6, 5);
  geo.scale(0.34, 1, 0.09); geo.translate(0, 1, 0);
  const rings = [{ n: 16, tilt: 1.2, s: 0.58, r: 0.5 }, { n: 12, tilt: 0.8, s: 0.5, r: 0.36 }, { n: 8, tilt: 0.42, s: 0.4, r: 0.2 }];
  rings.forEach((R, k2) => {
    const mat = std(k2 === 0 ? hexA : hexB, { emissive: k2 === 0 ? hexA : hexB, emissiveIntensity: 0.55 * k, roughness: 0.5, side: THREE.DoubleSide });
    for (let i = 0; i < R.n; i++) {
      const h = new THREE.Group();
      h.rotation.y = (i / R.n) * TAU + k2 * 0.3;
      const p = M(geo, mat, h, 0, 0, radius * R.r);
      p.rotation.x = R.tilt; p.scale.setScalar(radius * R.s);
      g.add(h);
    }
  });
  M(new THREE.CylinderGeometry(radius * 0.22, radius * 0.3, radius * 0.12, 12), basic('#ffd980', 1.5), g, 0, radius * 0.05, 0);
  return g;
}

// ───────────────────────── 灵山 ─────────────────────────
export function buildLingshan() {
  const g = new THREE.Group();
  const light = fresnelMat('#ffc65a', { base: 0.22, rim: 2.0, pow: 1.8 });
  const fig = new THREE.Group(); g.add(fig);
  M(new THREE.SphereGeometry(1, 20, 14), light, fig, 0, 6, 0).scale.set(96, 26, 66);       // 盘坐的双腿
  M(new THREE.SphereGeometry(1, 20, 14), light, fig, 0, 46, 0).scale.set(52, 50, 36);      // 躯干
  M(new THREE.SphereGeometry(1, 16, 12), light, fig, 0, 80, 0).scale.set(62, 16, 30);      // 肩
  M(new THREE.SphereGeometry(20, 20, 16), light, fig, 0, 108, 0);                           // 头
  M(new THREE.SphereGeometry(8.5, 12, 10), light, fig, 0, 128, -1);                         // 肉髻
  for (const s of [1, -1]) {
    M(new THREE.SphereGeometry(1, 8, 8), light, fig, 20 * s, 104, 0).scale.set(3, 9, 4);    // 耳
    M(taperedTube([V(56 * s, 78, 0), V(64 * s, 46, 12), V(44 * s, 24, 40), V(10 * s, 22, 50)], 13, 9, 18, 8), light, fig);
  }
  M(new THREE.SphereGeometry(1, 10, 8), light, fig, 0, 22, 52).scale.set(16, 7, 9);         // 禅定印
  const mandalaMat = (n, k) => new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uK: { value: k }, uN: { value: n }, uColor: { value: col('#ffbf50') } },
    vertexShader: /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: /* glsl */`
      uniform float uTime,uK,uN; uniform vec3 uColor; varying vec2 vUv;
      void main(){ vec2 p = vUv-.5; float r = length(p)*2.; float a = atan(p.y,p.x);
        float rays = pow(abs(sin(a*uN+uTime*.15)),10.)*smoothstep(.2,.5,r)*(1.-smoothstep(.55,1.,r));
        float rings = pow(abs(sin(r*34.-uTime*.8)),24.)*(1.-smoothstep(.25,1.,r));
        float core = exp(-r*3.2);
        gl_FragColor = vec4(uColor*(rays*.7+rings*.55+core*1.3)*uK,1.); }`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  });
  const halo = M(new THREE.CircleGeometry(62, 64), mandalaMat(18, 1.5), g, 0, 108, -26);
  const ring = M(new THREE.TorusGeometry(62, 1.4, 6, 64), basic('#ffd070', 2.2), g, 0, 108, -26);
  const mandala = M(new THREE.CircleGeometry(330, 96), mandalaMat(36, 0.55), g, 0, 90, -90);
  const lotus = buildLotus(150, 0xf2a0b8, 0xf7d28a, 1.3);
  lotus.position.y = -34; g.add(lotus);
  // 云海
  const seaMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: /* glsl */`varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: /* glsl */`
      ${GLSL_NOISE}
      uniform float uTime; varying vec2 vUv; varying vec3 vW;
      void main(){ float r = length(vUv-.5)*2.; float n = fbm(vec3(vW.xz*.006, uTime*.04));
        gl_FragColor = vec4(vec3(1.,.72,.32)*pow(n,1.8)*1.1*(1.-smoothstep(.15,1.,r)),1.); }`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  });
  const sea = M(new THREE.CircleGeometry(1600, 48), seaMat, g, 0, -30, 0);
  sea.rotation.x = -Math.PI / 2;
  // 浮光
  const n = 1400, r = rng(33), sd = new Float32Array(n * 4);
  for (let i = 0; i < n * 4; i++) sd[i] = r();
  const mg = new THREE.BufferGeometry();
  mg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  mg.setAttribute('aSeed', new THREE.BufferAttribute(sd, 4));
  const motesMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uPR: { value: PR() } },
    vertexShader: /* glsl */`
      attribute vec4 aSeed; uniform float uTime,uPR; varying float vA;
      void main(){ float a = aSeed.x*6.2831853; float rad = 60.+aSeed.y*520.; float life = fract(aSeed.z+uTime*(.02+aSeed.w*.03));
        vec3 p = vec3(cos(a)*rad, -30.+life*330., sin(a)*rad*.9+120.);
        p.x += sin(uTime*.6+aSeed.w*30.)*6.;
        vec4 mv = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv;
        gl_PointSize = clamp((1.+aSeed.w*2.2)*uPR*420./max(-mv.z,1.),1.,14.*uPR); vA = sin(life*3.14159)*(.4+.6*aSeed.y); }`,
    fragmentShader: /* glsl */`varying float vA; void main(){ float d = length(gl_PointCoord-.5); float a = (1.-smoothstep(0.,.5,d)); gl_FragColor = vec4(vec3(1.6,1.15,.5)*a*a*vA,1.); }`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const motes = new THREE.Points(mg, motesMat);
  motes.frustumCulled = false; g.add(motes);
  glowSprite('#ffb040', 0.5, 900, g, 0, 100, -60);
  return {
    g, halo, ring,
    tick(T) {
      halo.material.uniforms.uTime.value = T; mandala.material.uniforms.uTime.value = T;
      mandala.rotation.z = T * 0.02; seaMat.uniforms.uTime.value = T; motesMat.uniforms.uTime.value = T;
      lotus.rotation.y = T * 0.015;
    },
  };
}

// ───────────────────────── 如来掌 ─────────────────────────
export function buildHand() {
  const g = new THREE.Group();
  const mat = fresnelMat('#ffbe55', { base: 0.035, rim: 1.1, pow: 2.2, additive: true });
  M(new THREE.SphereGeometry(1, 24, 16), mat, g).scale.set(300, 46, 330);
  const finger = (x, z, len, rad, yaw, curl0) => {
    let parent = new THREE.Group();
    parent.position.set(x, 0, z); parent.rotation.y = yaw; g.add(parent);
    for (let i = 0; i < 3; i++) {
      const j = new THREE.Group();
      j.rotation.x = -(curl0 + i * 0.5);
      parent.add(j);
      const L = len * (1 - i * 0.16), R = rad * (1 - i * 0.12);
      const c = M(new THREE.CapsuleGeometry(R, L, 4, 10), mat, j, 0, 0, L / 2 + R * 0.4);
      c.rotation.x = Math.PI / 2;
      parent = new THREE.Group(); parent.position.set(0, 0, L + R * 0.8); j.add(parent);
    }
  };
  finger(-205, 250, 150, 44, -0.16, 0.3);
  finger(-70, 300, 180, 47, -0.05, 0.34);
  finger(70, 305, 190, 48, 0.05, 0.36);
  finger(200, 260, 165, 44, 0.16, 0.32);
  finger(300, -40, 150, 52, 1.0, 0.2);
  return { g };
}

// ───────────────────────── 阴阳二气瓶 ─────────────────────────
function taijiTex() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const x = c.getContext('2d'), R = 250, C = 256;
  x.fillStyle = '#000'; x.fillRect(0, 0, 512, 512);
  x.fillStyle = '#e8eef8'; x.beginPath(); x.arc(C, C, R, 0, TAU); x.fill();
  x.fillStyle = '#0a0c12'; x.beginPath(); x.arc(C, C, R, -Math.PI / 2, Math.PI / 2); x.fill();
  x.beginPath(); x.arc(C, C - R / 2, R / 2, 0, TAU); x.fill();
  x.fillStyle = '#e8eef8'; x.beginPath(); x.arc(C, C + R / 2, R / 2, 0, TAU); x.fill();
  x.beginPath(); x.arc(C, C - R / 2, R / 7, 0, TAU); x.fill();
  x.fillStyle = '#0a0c12'; x.beginPath(); x.arc(C, C + R / 2, R / 7, 0, TAU); x.fill();
  x.strokeStyle = '#e8eef8'; x.lineWidth = 5; x.beginPath(); x.arc(C, C, R, 0, TAU); x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function buildVase() {
  const g = new THREE.Group();
  const prof = [[0.01, 0], [1.6, 0], [2.4, 1.4], [2.8, 3.4], [2.45, 5.4], [1.3, 6.9], [0.95, 7.9], [1.3, 8.9], [1.55, 9.3]].map(([r, y]) => new THREE.Vector2(r, y));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uCrack: { value: 0 } },
    vertexShader: /* glsl */`varying vec2 vUv; varying vec3 vN,vV,vP; void main(){ vUv = uv; vP = position; vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: /* glsl */`
      ${GLSL_NOISE}
      uniform float uTime,uCrack; varying vec2 vUv; varying vec3 vN,vV,vP;
      void main(){ float sw = sin(vUv.x*6.2831853 + vUv.y*5. - uTime*1.5);
        vec3 base = mix(vec3(.04,.3,.95), vec3(1.05,.34,.04), smoothstep(-.25,.25,sw));
        float f = pow(1.-abs(dot(normalize(vN),normalize(vV))),2.);
        vec3 c = base*(.3+f*1.7) + pow(abs(sin(vUv.y*36.)),40.)*vec3(1.2,.9,.4)*.5;
        float v = abs(noise3(vP*1.25)-.5);
        c += vec3(3.4)*(1.-smoothstep(0.,.006+.05*uCrack,v))*step(.01,uCrack)*(.4+uCrack);
        gl_FragColor = vec4(c,1.); }`,
    side: THREE.DoubleSide,
  });
  M(new THREE.LatheGeometry(prof, 28), mat, g);
  const gold = basic('#ffcf66', 1.5);
  M(new THREE.TorusGeometry(1.0, 0.12, 6, 20), gold, g, 0, 7.9, 0).rotation.x = Math.PI / 2;
  M(new THREE.TorusGeometry(1.62, 0.12, 6, 24), gold, g, 0, 0.05, 0).rotation.x = Math.PI / 2;
  // 瓶口光柱
  const beam = M(new THREE.ConeGeometry(3.2, 11, 20, 1, true), beamMat('#8fd8ff', 1.2, 1.5), g, 0, 9.3 + 5.5, 0);
  beam.rotation.x = Math.PI; // 尖端朝瓶口，口朝外张开
  return { g, mat, beam, tick(T) { mat.uniforms.uTime.value = T; } };
}

export function buildVaseInside() {
  const g = new THREE.Group();
  const wallMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uGlow: { value: 0 } },
    vertexShader: /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: /* glsl */`
      uniform float uTime,uGlow; varying vec2 vUv;
      void main(){ float s = sin(vUv.x*6.2831853*3. + vUv.y*16. - uTime*.7);
        float line = smoothstep(.93,1.,abs(s));
        vec3 c = mix(vec3(.08,.4,1.), vec3(1.,.4,.08), step(0.,s))*line*(.12+uGlow*.5);
        c += vec3(.012,.014,.02) + mix(vec3(.02,.1,.3), vec3(.3,.1,.02), step(0.,s))*uGlow*.35*(1.-smoothstep(0.,.5,vUv.y));
        gl_FragColor = vec4(c,1.); }`,
    side: THREE.BackSide,
  });
  M(new THREE.CylinderGeometry(9, 9, 34, 48, 1, true), wallMat, g, 0, 17, 0);
  const floorMat = new THREE.MeshBasicMaterial({ map: taijiTex(), color: col('#8fa2c8', 0.5) });
  const floor = M(new THREE.CircleGeometry(9, 48), floorMat, g);
  floor.rotation.x = -Math.PI / 2;
  const flames = new Flames(900, { radius: 8.7, height: 7, size: 0.5 });
  g.add(flames.obj);
  // 钻、弓、弦
  const drill = new THREE.Group(); g.add(drill);
  const bit = M(new THREE.ConeGeometry(0.16, 1.5, 6), basic('#ffe9a8', 2.4), drill);
  bit.rotation.z = -Math.PI / 2; // 尖端指向 +X
  const bow = new THREE.Group(); drill.add(bow);
  M(new THREE.TorusGeometry(0.75, 0.035, 5, 14, Math.PI), basic('#ffd070', 2), bow).rotation.z = Math.PI / 2;
  M(new THREE.CylinderGeometry(0.012, 0.012, 1.5, 4), basic('#ffffff', 2.5), bow);
  const ray = M(new THREE.CylinderGeometry(0.05, 0.05, 1, 6), add('#ffffff', 1.8), g);
  ray.rotation.z = Math.PI / 2;
  const sparks = new Burst(120, { color: '#ffe2a0', k: 3, size: 0.07, seed: 41 });
  g.add(sparks.obj);
  return { g, wallMat, floorMat, flames, drill, bit, bow, ray, sparks, tick(T) { wallMat.uniforms.uTime.value = T; flames.mat.uniforms.uTime.value = T; } };
}

// ───────────────────────── 狮腹 ─────────────────────────
export function buildBelly() {
  const g = new THREE.Group();
  const caveMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uHit: { value: 0 } },
    vertexShader: /* glsl */`varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: /* glsl */`
      ${GLSL_NOISE}
      uniform float uTime,uHit; varying vec3 vP;
      void main(){ float n = fbm(vP*4.); float v = abs(noise3(vP*8.+3.)-.5); float vein = (1.-smoothstep(0.,.05,v));
        float beat = pow(.5+.5*sin(uTime*5.2),6.);
        vec3 c = vec3(.085,.012,.02)*(.3+n*1.1) + vec3(.75,.06,.05)*vein*(.1+.4*beat) + vec3(1.2,.5,.3)*uHit*(.3+n);
        gl_FragColor = vec4(c,1.); }`,
    side: THREE.BackSide,
  });
  M(new THREE.SphereGeometry(1, 40, 28), caveMat, g).scale.set(26, 16, 48);
  const bone = std(0xb98f84, { roughness: 0.9 });
  for (let i = 0; i < 9; i++) {
    const z = -36 + i * 9, k = Math.sqrt(Math.max(0.05, 1 - (z / 48) * (z / 48)));
    const rib = M(new THREE.TorusGeometry(1, 0.035, 5, 28), bone, g, 0, 0, z);
    rib.scale.set(25 * k, 15.4 * k, 14);
  }
  M(new THREE.SphereGeometry(1, 14, 8), std(0x5a1420, { roughness: 0.95 }), g, 0, -5.2, 0).scale.set(9, 2.6, 8);
  // 心、肺
  const heart = M(new THREE.IcosahedronGeometry(2.4, 1), std(0xc81e2a, { emissive: 0xff1a1a, emissiveIntensity: 0.8 }), g, 7, 6.5, -9);
  const heartGlow = glowSprite('#ff2a20', 0.45, 16, g, 7, 6.5, -9);
  const lungMat = std(0xd9828c, { emissive: 0x7a1a2a, emissiveIntensity: 0.6 });
  const lungs = [M(new THREE.IcosahedronGeometry(2.2, 1), lungMat, g, -8, 7, -12), M(new THREE.IcosahedronGeometry(2.0, 1), lungMat, g, -3.5, 8.2, -14)];
  lungs[0].scale.set(1, 1.5, 0.9); lungs[1].scale.set(1, 1.4, 0.9);
  const liver = M(new THREE.IcosahedronGeometry(2.1, 1), std(0x7a2a1e, { emissive: 0x4a0f08, emissiveIntensity: 0.7 }), g, 12, 3.5, -5);
  liver.scale.set(1.5, 0.8, 1);
  for (const [x, y, z] of [[7, 6.5, -9], [-8, 7, -12], [-3.5, 8.2, -14], [12, 3.5, -5]]) {
    M(new THREE.CylinderGeometry(0.2, 0.3, 9, 5), std(0x8a2a34), g, x, y + 5.5, z);
  }
  // 锅
  const pot = new THREE.Group(); pot.position.set(0, -2.1, 0); g.add(pot);
  const iron = std(0x1c1c22, { metalness: 0.6, roughness: 0.5 });
  M(new THREE.SphereGeometry(1.15, 14, 8, 0, TAU, Math.PI / 2, Math.PI / 2), iron, pot, 0, 0.9, 0);
  M(new THREE.TorusGeometry(1.15, 0.07, 6, 20), basic('#e9b64f', 1.3), pot, 0, 0.9, 0).rotation.x = Math.PI / 2;
  const soup = M(new THREE.CircleGeometry(1.08, 16), basic('#ffb347', 1.4), pot, 0, 0.82, 0);
  soup.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU, leg = M(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 4), iron, pot, Math.cos(a) * 0.9, -0.3, Math.sin(a) * 0.9);
    leg.rotation.z = Math.cos(a) * 0.35; leg.rotation.x = -Math.sin(a) * 0.35;
  }
  const fire = new Flames(140, { radius: 0.55, height: 1.3, size: 0.2, seed: 77 });
  fire.mat.uniforms.uAllYang.value = 1; fire.mat.uniforms.uLevel.value = 1; fire.mat.uniforms.uIn.value = 1;
  fire.obj.position.y = -0.95; pot.add(fire.obj);
  const steam = new Flames(60, { radius: 0.5, height: 5, size: 0.4, seed: 78 });
  steam.mat.uniforms.uLevel.value = 0.35; steam.mat.uniforms.uIn.value = 1;
  steam.mat.fragmentShader = steam.mat.fragmentShader.replace('vec3 c = mix(vec3(.15,.75,1.7), vec3(1.8,.55,.1), vYang);', 'vec3 c = vec3(1.2,1.1,1.);');
  steam.obj.position.y = 0.9; pot.add(steam.obj);
  return {
    g, caveMat, heart, pot,
    tick(T) {
      caveMat.uniforms.uTime.value = T; fire.mat.uniforms.uTime.value = T; steam.mat.uniforms.uTime.value = T * 0.5;
      const b = 1 + 0.16 * Math.pow(0.5 + 0.5 * Math.sin(T * 5.2), 6);
      heart.scale.setScalar(b); heartGlow.scale.setScalar(16 * b * b);
      lungs.forEach((l, i) => { const s = 1 + 0.06 * Math.sin(T * 1.6 + i); l.scale.set(s, 1.45 * s, 0.9 * s); });
    },
  };
}

// ───────────────────────── 漂浮舰壳 ─────────────────────────
export function buildSlab() {
  const g = new THREE.Group();
  const hull = std(0x3a3d46, { metalness: 0.5, roughness: 0.6 }), dark = std(0x23252c, { metalness: 0.4 });
  M(new THREE.BoxGeometry(9, 0.45, 6), hull, g);
  M(new THREE.BoxGeometry(3, 0.3, 2), dark, g, -2, 0.3, 1.2);
  M(new THREE.BoxGeometry(1.2, 0.8, 1.2), dark, g, 3, 0.5, -1.6);
  M(new THREE.CylinderGeometry(0.25, 0.25, 4, 6), dark, g, 1.5, -0.4, 2.2).rotation.z = Math.PI / 2;
  const t = M(new THREE.TetrahedronGeometry(2.4), hull, g, -4.8, -0.3, -1);
  t.rotation.set(0.4, 0.3, 0.2);
  M(new THREE.BoxGeometry(0.1, 0.06, 4), basic('#3a6a8a', 0.8), g, 4.2, 0.26, 0.4);
  return g;
}
