// 《大闹天空》的布景与道具：花果山、东海龙宫、天庭、御马监、蟠桃园、瑶池、兜率宫与八卦炉、斩妖台、五行山。
import * as THREE from 'three';
import { TAU, V, rng, taperedTube, GLSL_NOISE } from './util.js';
import { std, basic, add, col, M, aim, glowSprite, fresnelMat, beamMat } from './base.js';
import { Flames } from './props.js';

const PR = () => Math.min(window.devicePixelRatio || 1, 2);
const FONT = '"Ma Shan Zheng","STKaiti","KaiTi","Kaiti SC","Noto Serif SC","Songti SC",serif';
const FLAT = /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`;

// ───────────────────────── 字：匾额、旗、符 ─────────────────────────
/** 把一行字画到画布上；字体晚到时会重画一遍。 */
export function textTex(text, { w = 256, h = 512, vertical = true, color = '#ffd070', bg = null, border = null, size = 0.82 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const chars = [...text];
  const draw = () => {
    const x = c.getContext('2d'); x.clearRect(0, 0, w, h);
    if (bg) { x.fillStyle = bg; x.fillRect(0, 0, w, h); }
    if (border) { const lw = Math.min(w, h) * 0.06; x.strokeStyle = border; x.lineWidth = lw; x.strokeRect(lw / 2, lw / 2, w - lw, h - lw); }
    const cell = (vertical ? h : w) / chars.length, fs = Math.min(cell, vertical ? w : h) * size;
    x.font = `${fs}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = color;
    chars.forEach((ch, i) => (vertical ? x.fillText(ch, w / 2, cell * (i + 0.5)) : x.fillText(ch, cell * (i + 0.5), h / 2)));
    tex.needsUpdate = true;
  };
  draw();
  try { document.fonts?.load?.('40px "Ma Shan Zheng"', text).then(draw, () => {}); } catch { /* 没有字体接口就用后备字体 */ }
  return tex;
}

const board = (text, W, H, o = {}, k = 1.1) => new THREE.Mesh(new THREE.PlaneGeometry(W, H),
  new THREE.MeshBasicMaterial({ map: textTex(text, o), color: col('#ffffff', k), side: THREE.DoubleSide, transparent: !o.bg }));

/** 只有笔画发光的字；uReveal 自上而下「写」出来。 */
export function inkMat(text, o = {}, k = 2.2) {
  return new THREE.ShaderMaterial({
    uniforms: { map: { value: textTex(text, { ...o, color: '#ffffff', bg: null }) }, uReveal: { value: 1 }, uColor: { value: col(o.color || '#ffd070', k) } },
    vertexShader: FLAT,
    fragmentShader: /* glsl */`uniform sampler2D map; uniform float uReveal; uniform vec3 uColor; varying vec2 vUv;
      void main(){ float a = texture2D(map, vUv).a * step(1.-uReveal, vUv.y); if (a < .02) discard; gl_FragColor = vec4(uColor*a, a); }`,
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
  });
}

// ───────────────────────── 飘浮的微粒：星潮、花瓣、雪 ─────────────────────────
export function buildMotes({ n = 1200, color = [0.5, 1.2, 1.6], box = [400, 200, 400], vel = [0, 3, 0], size = 1.6, sway = 4, seed = 61 } = {}) {
  const r = rng(seed), sd = new Float32Array(n * 4);
  for (let i = 0; i < n * 4; i++) sd[i] = r();
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(sd, 4));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uPR: { value: PR() }, uBox: { value: V(...box) }, uVel: { value: V(...vel) }, uColor: { value: V(...color) }, uSize: { value: size }, uSway: { value: sway }, uAlpha: { value: 1 } },
    vertexShader: /* glsl */`
      attribute vec4 aSeed; uniform float uTime,uPR,uSize,uSway,uAlpha; uniform vec3 uBox,uVel; varying float vA;
      void main(){ vec3 p = aSeed.xyz*uBox + uVel*uTime*(.5+aSeed.w); p = mod(p, uBox) - uBox*.5;
        p.x += sin(uTime*.6+aSeed.w*30.)*uSway; p.z += cos(uTime*.5+aSeed.x*30.)*uSway;
        vec3 e = 1.-abs(p)/(uBox*.5); float edge = smoothstep(0.,.12,min(e.x,min(e.y,e.z)));
        vec4 mv = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv;
        gl_PointSize = clamp((1.+aSeed.w*2.)*uSize*uPR*300./max(-mv.z,1.),1.,18.*uPR); vA = (.35+.65*aSeed.y)*edge*uAlpha; }`,
    fragmentShader: /* glsl */`uniform vec3 uColor; varying float vA; void main(){ float d = length(gl_PointCoord-.5); float a = (1.-smoothstep(0.,.5,d)); gl_FragColor = vec4(uColor*a*a*vA,1.); }`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const obj = new THREE.Points(geo, mat); obj.frustumCulled = false;
  const st = { alpha: 1 };
  return { g: obj, st, tick(T) { mat.uniforms.uTime.value = T; mat.uniforms.uAlpha.value = st.alpha; } };
}

/** 一座塔：sea 与 heaven 共用。 */
function pagoda(parent, x, y, z, s, tiers, wall, roof, lamp) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
  let yy = 0;
  for (let i = 0; i < tiers; i++) {
    const r = 5 - i * 0.7, h = 7 - i * 0.5;
    M(new THREE.CylinderGeometry(r, r * 1.06, h, 8), wall, g, 0, yy + h / 2, 0);
    M(new THREE.TorusGeometry(r * 1.02, 0.22, 4, 8), lamp, g, 0, yy + h * 0.55, 0).rotation.x = Math.PI / 2;
    M(new THREE.ConeGeometry(r * 1.75, h * 0.45, 8), roof, g, 0, yy + h + h * 0.2, 0);
    yy += h + h * 0.28;
  }
  M(new THREE.ConeGeometry(0.5, 5, 5), lamp, g, 0, yy + 2, 0);
  return g;
}

// ───────────────────────── 花果山 ─────────────────────────
export const PEAK = V(0, 24, 0);
export function buildHuaguo() {
  const g = new THREE.Group(), R = 300, r = rng(101);
  const mat = new THREE.ShaderMaterial({
    uniforms: { uL: { value: V(0.45, 0.75, 0.5).normalize() } },
    vertexShader: /* glsl */`varying vec3 vP,vN; void main(){ vP = normalize(position); vN = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: /* glsl */`
      ${GLSL_NOISE}
      uniform vec3 uL; varying vec3 vP,vN;
      void main(){ float n = fbm(vP*3.2+1.5); float land = smoothstep(.44,.5,n);
        vec3 sea = vec3(.015,.12,.24) + vec3(.04,.42,.5)*pow(noise3(vP*16.),3.);
        vec3 grn = mix(vec3(.04,.2,.09), vec3(.22,.4,.12), fbm(vP*9.+4.));
        grn = mix(grn, vec3(.5,.48,.4), smoothstep(.62,.72,n));
        float bl = step(.86, hash31(floor(vP*70.)))*land*(1.-smoothstep(.6,.66,n));
        vec3 c = mix(sea, grn, land) + vec3(.95,.4,.55)*bl*.55 + vec3(.2,.7,.8)*(1.-land)*smoothstep(.4,.44,n)*.5;
        float dif = max(dot(normalize(vN),uL),0.);
        gl_FragColor = vec4(c*(.2+dif*1.1),1.); }`,
  });
  M(new THREE.SphereGeometry(R, 96, 64), mat, g, 0, -R, 0);
  M(new THREE.SphereGeometry(R * 1.035, 48, 32), fresnelMat('#5ad8c0', { base: 0, rim: 0.55, pow: 3.2, additive: true }), g, 0, -R, 0);
  glowSprite('#3ac8b0', 0.28, R * 4.4, g, 0, -R, 0);
  // 山巅：一根石柱似的孤峰，顶上是平的
  const rock = std(0x6c726a, { roughness: 0.95 }), rockD = std(0x4a5048, { roughness: 0.95 });
  M(new THREE.CylinderGeometry(9, 17, 44, 7), rock, g, 0, 2, 0);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + r() * 0.4, d = 13 + r() * 9, h = 14 + r() * 22;
    M(new THREE.ConeGeometry(4 + r() * 4, h, 5), i % 2 ? rock : rockD, g, Math.cos(a) * d, -14 + h / 2, Math.sin(a) * d).rotation.y = r() * 3;
  }
  for (let i = 0; i < 7; i++) { const a = r() * TAU, d = 6.5 + r() * 2; M(new THREE.DodecahedronGeometry(0.5 + r() * 0.7), rockD, g, Math.cos(a) * d, 24.2, Math.sin(a) * d).rotation.set(r() * 3, r() * 3, 0); }
  // 水帘
  const fallMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } }, vertexShader: FLAT,
    fragmentShader: /* glsl */`
      ${GLSL_NOISE}
      uniform float uTime; varying vec2 vUv;
      void main(){ float n = fbm(vec3(vUv.x*9., vUv.y*5.+uTime*1.6, 1.)); float e = 1.-abs(vUv.x-.5)*2.;
        gl_FragColor = vec4(vec3(.55,.95,1.15)*pow(n,1.6)*2.2*smoothstep(0.,.5,e)*smoothstep(0.,.12,vUv.y),1.); }`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  });
  M(new THREE.CylinderGeometry(9.25, 17.25, 44, 10, 1, true, -0.32, 0.64), fallMat, g, 0, 2, 0);
  glowSprite('#9fe9ff', 0.35, 26, g, 0, -19, 18);
  // 桃林
  const n = 300, trees = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), std(0xffffff, { roughness: 0.8 }), n);
  const o = new THREE.Object3D(), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const th = 0.07 + Math.pow(r(), 0.7) * 0.75, ph = r() * TAU, s = 2 + r() * 4;
    o.position.set(Math.sin(th) * Math.cos(ph) * (R + s * 0.5), Math.cos(th) * (R + s * 0.5) - R, Math.sin(th) * Math.sin(ph) * (R + s * 0.5));
    o.scale.set(s, s * 0.8, s); o.rotation.set(r() * 3, r() * 3, 0); o.updateMatrix(); trees.setMatrixAt(i, o.matrix);
    if (r() < 0.5) c.setRGB(0.95, 0.5 + r() * 0.15, 0.62); else c.setRGB(0.16, 0.42 + r() * 0.2, 0.2);
    trees.setColorAt(i, c);
  }
  trees.frustumCulled = false; g.add(trees);
  return { g, tick(T) { fallMat.uniforms.uTime.value = T; } };
}

/** 仙石 */
export function buildEgg() {
  const g = new THREE.Group();
  const mat = new THREE.ShaderMaterial({
    uniforms: { uCrack: { value: 0 } },
    vertexShader: /* glsl */`varying vec3 vP,vN; void main(){ vP = position; vN = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: /* glsl */`
      ${GLSL_NOISE}
      uniform float uCrack; varying vec3 vP,vN;
      void main(){ float n = fbm(vP*2.2); vec3 c = mix(vec3(.2,.21,.2), vec3(.5,.5,.46), n)*(.25+max(dot(normalize(vN),normalize(vec3(.4,.8,.5))),0.));
        float v = abs(noise3(vP*1.7+2.)-.5);
        c += vec3(3.2,2.1,.7)*(1.-smoothstep(0.,.004+.07*uCrack,v))*step(.01,uCrack)*(.3+uCrack*1.2);
        gl_FragColor = vec4(c,1.); }`,
  });
  M(new THREE.IcosahedronGeometry(1.5, 2), mat, g).scale.set(1, 1.2, 1);
  const st = { crack: 0 };
  return { g, st, tick() { mat.uniforms.uCrack.value = st.crack; } };
}

/** 「齐天大圣」大旗 */
export function buildBanner() {
  const g = new THREE.Group(), FW = 4.6, FH = 9.6, SX = 4, SY = 8;
  M(new THREE.CylinderGeometry(0.12, 0.16, 15, 6), std(0x6a4426), g, 0, 7.5, 0);
  M(new THREE.ConeGeometry(0.3, 0.9, 5), basic('#ffd070', 1.6), g, 0, 15.4, 0);
  const geo = new THREE.PlaneGeometry(FW, FH, SX, SY); geo.translate(FW / 2, -FH / 2, 0);
  const base = geo.attributes.position.array.slice();
  const flag = M(geo, new THREE.MeshBasicMaterial({ map: textTex('齐天大圣', { w: 256, h: 512, bg: '#b3261e', border: '#ffd070' }), side: THREE.DoubleSide }), g, 0.14, 14.6, 0);
  const st = { unfurl: 1 };
  return {
    g, st,
    tick(T) {
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = base[i * 3], y = base[i * 3 + 1]; p.setZ(i, Math.sin(T * 3.2 + x * 1.3 - y * 0.5) * 0.11 * x); }
      p.needsUpdate = true;
      flag.scale.y = Math.max(0.02, st.unfurl);
    },
  };
}

// ───────────────────────── 东海龙宫 ─────────────────────────
export const PIN = V(0, 0, -60);
export function buildSea() {
  const g = new THREE.Group(), r = rng(51);
  M(new THREE.CircleGeometry(900, 48), std(0x06242e, { roughness: 0.95 }), g).rotation.x = -Math.PI / 2;
  const n = 520, rocks = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), std(0xffffff, { roughness: 0.9 }), n);
  const o = new THREE.Object3D(), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    let x, z; do { x = (r() - 0.5) * 900; z = (r() - 0.5) * 900 - 80; } while (Math.hypot(x, z + 60) < 26 || (Math.abs(x) < 40 && z > -40 && z < 120));
    const s = 2 + Math.pow(r(), 3) * 16;
    o.position.set(x, s * 0.3, z); o.scale.set(s, s * (0.6 + r() * 1.6), s); o.rotation.set(r() * 3, r() * 3, r() * 3); o.updateMatrix(); rocks.setMatrixAt(i, o.matrix);
    c.setRGB(0.05 + r() * 0.05, 0.22 + r() * 0.2, 0.26 + r() * 0.2); rocks.setColorAt(i, c);
  }
  rocks.frustumCulled = false; g.add(rocks);
  // 宫阙
  const towers = new THREE.Group(); g.add(towers);
  const wall = std(0x1f7a72, { roughness: 0.5, metalness: 0.3, emissive: 0x05302c, emissiveIntensity: 0.8 }), roof = std(0x0c3b44, { roughness: 0.5, metalness: 0.4 }), lamp = basic('#ffd98a', 1.9);
  for (const [x, z, s, t] of [[-150, -190, 3.2, 4], [-78, -250, 4.2, 5], [0, -300, 5.4, 6], [78, -250, 4.2, 5], [150, -190, 3.2, 4], [-230, -120, 2.4, 3], [230, -120, 2.4, 3]]) pagoda(towers, x, 0, z, s, t, wall, roof, lamp);
  // 海草一样的光带
  const kelp = basic('#1fd0a8', 0.55);
  for (let i = 0; i < 46; i++) {
    const a = r() * TAU, d = 40 + r() * 320, x = Math.cos(a) * d, z = Math.sin(a) * d - 60, h = 18 + r() * 50;
    if (Math.abs(x) < 36 && z > -40) continue;
    M(taperedTube([V(x, 0, z), V(x + 3, h * 0.35, z + 2), V(x - 3, h * 0.7, z - 1), V(x + 2, h, z + 2)], 0.6, 0.08, 10, 4), kelp, g);
  }
  for (let i = 0; i < 7; i++) {
    const s = M(new THREE.ConeGeometry(46 + r() * 30, 620, 16, 1, true), beamMat('#6fe0ff', 0.16, 2), g, (r() - 0.5) * 560, 300, -60 + (r() - 0.5) * 420);
    s.rotation.z = (r() - 0.5) * 0.2;
  }
  const motes = buildMotes({ n: 1600, color: [0.45, 1.1, 1.5], box: [520, 240, 520], vel: [1.5, 4, 0], size: 1.5, sway: 5 });
  motes.g.position.set(0, 110, 0); g.add(motes.g);
  return { g, towers, tick(T) { motes.tick(T); } };
}

/** 定海神针：底在原点，直插天顶。缩到百分之一，就是金箍棒。 */
export function buildPin() {
  const g = new THREE.Group(), H = 260, R = 5;
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uGlow: { value: 0.15 } },
    vertexShader: /* glsl */`varying vec2 vUv; varying vec3 vN,vV; void main(){ vUv = uv; vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: /* glsl */`
      ${GLSL_NOISE}
      uniform float uTime,uGlow; varying vec2 vUv; varying vec3 vN,vV;
      void main(){ float f = pow(1.-abs(dot(normalize(vN),normalize(vV))),2.);
        vec2 q = vec2(vUv.x*28., vUv.y*240. - uTime*1.5); float h = hash31(vec3(floor(q),3.));
        float glyph = step(.55,h)*step(.2,fract(q.x))*step(.25,fract(q.y))*step(.3,fract(vUv.y*8.))*step(fract(vUv.y*8.),.8);
        float band = pow(abs(sin(vUv.y*3.14159*16.)),60.);
        vec3 c = vec3(.1,.03,.025)*(.5+f*1.6) + vec3(2.4,1.5,.45)*(glyph*uGlow + band*(.25+uGlow*.5));
        gl_FragColor = vec4(c,1.); }`,
  });
  const geo = new THREE.CylinderGeometry(R, R, H, 28, 1, true); geo.translate(0, H / 2, 0);
  M(geo, mat, g);
  for (const y of [4, H - 4]) M(new THREE.CylinderGeometry(R * 1.14, R * 1.14, 8, 28), basic('#ffc84a', 1.3), g, 0, y, 0);
  const st = { glow: 0.15 };
  return { g, st, H, tick(T) { mat.uniforms.uTime.value = T; mat.uniforms.uGlow.value = st.glow; } };
}

// ───────────────────────── 天庭 ─────────────────────────
export const GATE = V(0, 23, 0), HALL = V(0, 40, -360);
export function buildHeaven() {
  const g = new THREE.Group(), r = rng(71);
  const seaMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: /* glsl */`varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: /* glsl */`
      ${GLSL_NOISE}
      uniform float uTime; varying vec2 vUv; varying vec3 vW;
      void main(){ float rr = length(vUv-.5)*2.; float n = fbm(vec3(vW.xz*.004, uTime*.03));
        gl_FragColor = vec4(mix(vec3(.55,.7,1.), vec3(1.,.8,.5), n)*pow(n,1.7)*1.15*(1.-smoothstep(.2,1.,rr)),1.); }`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  });
  M(new THREE.CircleGeometry(3200, 48), seaMat, g).rotation.x = -Math.PI / 2;
  const jade = std(0xe6e2d6, { roughness: 0.55 }), red = std(0xb3261e, { roughness: 0.5 }), gold = std(0xe0b040, { metalness: 0.7, roughness: 0.3, emissive: 0x6a4406, emissiveIntensity: 0.8 });
  const tile = std(0xd9a520, { metalness: 0.5, roughness: 0.4, emissive: 0x5a3a05, emissiveIntensity: 0.6 }), teal = std(0x1f5a7a, { roughness: 0.5, emissive: 0x06202e, emissiveIntensity: 0.7 });
  const roofOn = (parent, x, y, z, w, h, d) => {
    const m = M(new THREE.ConeGeometry(1, 1, 4), tile, parent, x, y + h / 2, z); m.rotation.y = Math.PI / 4; m.scale.set(w * 0.72, h, d * 0.72);
    M(new THREE.BoxGeometry(w * 1.04, h * 0.08, d * 1.06), gold, parent, x, y, z);
    return m;
  };
  // 南天门
  const gate = new THREE.Group(); g.add(gate);
  M(new THREE.BoxGeometry(150, 6, 70), jade, gate, 0, 20, 0);
  for (let i = 0; i < 4; i++) M(new THREE.BoxGeometry(64 - i * 4, 1.5, 9), jade, gate, 0, 21.2 - i * 1.5, 39 + i * 8);
  const pillar = (parent) => {
    const geo = new THREE.CylinderGeometry(6, 6.6, 100, 14); geo.translate(0, 50, 0);
    M(geo, red, parent);
    for (const y of [3, 34, 66, 97]) M(new THREE.TorusGeometry(6.5, 0.9, 5, 16), gold, parent, 0, y, 0).rotation.x = Math.PI / 2;
  };
  const pilL = new THREE.Group(); pilL.position.set(-38, 23, 0); gate.add(pilL); pillar(pilL);
  const pilR = new THREE.Group(); pilR.position.set(38, 23, 0); gate.add(pilR); pillar(pilR);
  const top = new THREE.Group(); top.position.set(-38, 123, 0); gate.add(top);
  M(new THREE.BoxGeometry(112, 10, 13), teal, top, 38, 5, 0);
  roofOn(top, 38, 10.5, 0, 132, 26, 30);
  for (const s of [1, -1]) aim(M(new THREE.ConeGeometry(2.4, 14, 5), gold, top, 38 + 66 * s, 15, 0), V(0.8 * s, 0.6, 0));
  const plq = board('南天门', 34, 12, { w: 768, h: 256, vertical: false, bg: '#12356a', border: '#ffd070' }); plq.position.set(38, -6.5, 6.8); top.add(plq);
  // 凌霄殿：露天的殿台
  const hall = new THREE.Group(); hall.position.copy(HALL); g.add(hall);
  M(new THREE.CylinderGeometry(120, 128, 6, 48), std(0xdfe6e0, { roughness: 0.4, metalness: 0.1 }), hall, 0, -3, 0);
  M(new THREE.TorusGeometry(117, 1.1, 5, 64), basic('#ffd070', 1.3), hall, 0, 0.3, 0).rotation.x = Math.PI / 2;
  M(new THREE.BoxGeometry(20, 0.3, 190), std(0xa0221a, { roughness: 0.8 }), hall, 0, 0.15, 20);
  for (const s of [1, -1]) {
    for (const z of [-50, -10, 30, 70]) {
      M(new THREE.CylinderGeometry(3, 3.3, 56, 10), red, hall, 40 * s, 28, z);
      M(new THREE.BoxGeometry(9, 3, 9), gold, hall, 40 * s, 57.5, z);
      M(new THREE.TorusGeometry(3.3, 0.5, 5, 12), gold, hall, 40 * s, 4, z).rotation.x = Math.PI / 2;
    }
    M(new THREE.BoxGeometry(5, 4, 136), teal, hall, 40 * s, 61, 10);
  }
  M(new THREE.BoxGeometry(76, 4, 34), jade, hall, 0, 2, -62);
  M(new THREE.BoxGeometry(54, 4, 26), jade, hall, 0, 6, -64);
  M(new THREE.BoxGeometry(24, 34, 2), gold, hall, 0, 25, -76);
  M(new THREE.BoxGeometry(17, 5, 10), red, hall, 0, 10.5, -67);
  const haloMat = add('#ffd070', 0.35);
  M(new THREE.CircleGeometry(26, 40), haloMat, hall, 0, 34, -78);
  M(new THREE.TorusGeometry(26, 0.6, 5, 48), basic('#ffd070', 1.8), hall, 0, 34, -78);
  // 御案
  M(new THREE.BoxGeometry(30, 1.2, 8), std(0x7a1a14, { roughness: 0.4 }), hall, 0, 15, -52);
  M(new THREE.BoxGeometry(30.4, 0.3, 8.4), gold, hall, 0, 15.7, -52);
  M(new THREE.BoxGeometry(30, 6.4, 0.3), std(0xc8321e, { roughness: 0.7 }), hall, 0, 11.4, -48.1);
  M(new THREE.BoxGeometry(12, 4.4, 0.34), gold, hall, 0, 11.4, -48.05);
  for (const sx of [1, -1]) for (const sz of [1, -1]) M(new THREE.BoxGeometry(1, 6.4, 1), std(0x5a120e), hall, 14 * sx, 11.2, -52 + 3.3 * sz);
  // 远处的浮岛楼阁
  const iw = std(0xcfd6e2, { roughness: 0.6 }), ir = std(0x9a2a20, { roughness: 0.6 }), il = basic('#ffe2a0', 1.6), irock = std(0x8a8f9c, { roughness: 0.9 });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + r() * 0.3, d = 620 + r() * 900, x = Math.cos(a) * d, z = Math.sin(a) * d - 200, y = 40 + r() * 260, s = 3 + r() * 5;
    const rk = M(new THREE.ConeGeometry(14 * s, 16 * s, 7), irock, g, x, y - 8 * s, z); rk.rotation.x = Math.PI;
    pagoda(g, x, y, z, s, 3 + Math.floor(r() * 3), iw, ir, il);
  }
  const st = { fall: 0 };
  return {
    g, st,
    tick(T) {
      seaMat.uniforms.uTime.value = T;
      const f = st.fall;
      pilR.rotation.z = -f * 1.25; pilR.rotation.x = f * 0.35; top.rotation.z = -f * 0.2;
      haloMat.color.copy(col('#ffd070', 0.3 + 0.08 * Math.sin(T * 1.3)));
    },
  };
}

/** 御马监的门楼：匾额会掉。 */
export function buildStable() {
  const g = new THREE.Group();
  const red = std(0xb3261e, { roughness: 0.5 }), gold = std(0xe0b040, { metalness: 0.7, roughness: 0.3, emissive: 0x6a4406, emissiveIntensity: 0.8 });
  for (const s of [1, -1]) { M(new THREE.CylinderGeometry(0.5, 0.6, 11, 8), red, g, 8 * s, 5.5, 0); M(new THREE.SphereGeometry(0.75, 8, 6), basic('#ffd98a', 2), g, 8 * s, 11.6, 0); }
  M(new THREE.BoxGeometry(19, 1.1, 1.3), std(0x1f5a7a, { roughness: 0.5 }), g, 0, 10.6, 0);
  M(new THREE.BoxGeometry(21, 0.3, 2.2), gold, g, 0, 11.3, 0);
  const plq = new THREE.Group(); plq.position.set(0, 10, 0.75); g.add(plq);
  const b = board('御马监', 10.5, 3.6, { w: 768, h: 256, vertical: false, bg: '#12356a', border: '#ffd070' }); b.position.y = -1.9; plq.add(b);
  M(new THREE.TorusGeometry(60, 0.25, 5, 80), basic('#ffd070', 1.2), g, 0, 0, -66).rotation.x = Math.PI / 2;
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; M(new THREE.SphereGeometry(0.7, 6, 5), basic('#8fe9ff', 2), g, Math.cos(a) * 60, 0.8, Math.sin(a) * 60 - 66); }
  const st = { fall: 0 };
  return { g, st, tick() { const f = st.fall; plq.position.set(f * 2.5, 10 - f * f * 16, 0.75 + f * 3); plq.rotation.set(f * 1.4, 0, f * 1.9); } };
}

// ───────────────────────── 蟠桃园 ─────────────────────────
export const LIE = V(7, 12.05, 0.1);
export function buildGarden() {
  const g = new THREE.Group(), r = rng(81);
  M(new THREE.CylinderGeometry(76, 70, 6, 40), std(0x3f7a44, { roughness: 0.9 }), g, 0, -3, 0);
  const under = M(new THREE.ConeGeometry(70, 80, 9), std(0x6a6f78, { roughness: 0.95 }), g, 0, -46, 0); under.rotation.x = Math.PI;
  const trunk = std(0x5a3a22, { roughness: 0.9 }), pink = std(0xf0a0b8, { roughness: 0.8, emissive: 0x7a2a45, emissiveIntensity: 0.35 }), green = std(0x5fa055, { roughness: 0.8 });
  const peachMat = basic('#ffb69a', 1.7);
  const canopy = (parent, x, y, z, s) => {
    for (let i = 0; i < 6; i++) {
      const b = M(new THREE.IcosahedronGeometry(1, 1), i % 3 === 2 ? green : pink, parent, x + (r() - 0.5) * 3.4 * s, y + (r() - 0.3) * 2.2 * s, z + (r() - 0.5) * 3.4 * s);
      b.scale.setScalar(s * (1.5 + r() * 0.9)); b.rotation.set(r() * 3, r() * 3, 0);
    }
    for (let i = 0; i < 7; i++) { const a = r() * TAU, d = (1.4 + r() * 1.6) * s; M(new THREE.SphereGeometry(0.42, 8, 6), peachMat, parent, x + Math.cos(a) * d, y - (0.9 + r() * 0.8) * s, z + Math.sin(a) * d); }
    glowSprite('#ff9a8a', 0.22, 9 * s, parent, x, y - s, z);
  };
  const tree = (x, z, s) => {
    const t = new THREE.Group(); t.position.set(x, 0, z); t.rotation.y = r() * TAU; t.scale.setScalar(s); g.add(t);
    M(taperedTube([V(0, 0, 0), V(0.5, 2.5, 0.2), V(-0.3, 5, -0.2), V(0.2, 7, 0)], 0.7, 0.3, 10, 6), trunk, t);
    canopy(t, 0.2, 8, 0, 1);
  };
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.3; tree(Math.cos(a) * 30, Math.sin(a) * 30, 1.1 + r() * 0.5); }
  for (let i = 0; i < 13; i++) { const a = (i / 13) * TAU; if (Math.abs(Math.sin(a) - 1) < 0.12) continue; tree(Math.cos(a) * 54, Math.sin(a) * 54, 1 + r() * 0.7); }
  // 正中那棵老树，横出一根枝杈
  M(taperedTube([V(0, 0, 0), V(1, 6, 0.5), V(-0.6, 12, -0.4), V(0.4, 18, 0)], 1.7, 0.8, 14, 7), trunk, g);
  M(taperedTube([V(0, 10, 0), V(4, 11.5, 0.4), V(9, 11.4, 0.1), V(13.5, 12.6, -0.5)], 0.8, 0.28, 12, 6), trunk, g);
  canopy(g, 0, 21, 0, 2.6); canopy(g, 13.5, 15, -0.5, 1.2);
  // 园门
  const red = std(0xb3261e, { roughness: 0.5 });
  for (const s of [1, -1]) M(new THREE.CylinderGeometry(0.7, 0.8, 13, 8), red, g, 9 * s, 6.5, 66);
  M(new THREE.BoxGeometry(22, 1.4, 1.6), std(0x1f5a7a), g, 0, 13, 66);
  const b = board('蟠桃园', 12, 4.2, { w: 768, h: 256, vertical: false, bg: '#12356a', border: '#ffd070' }); b.position.set(0, 10, 66.9); g.add(b);
  const petals = buildMotes({ n: 500, color: [1.5, 0.7, 0.9], box: [150, 60, 150], vel: [2, -2.5, 1], size: 1.3, sway: 3, seed: 83 });
  petals.g.position.y = 26; g.add(petals.g);
  return { g, tick(T) { petals.tick(T); } };
}

/** 一颗桃、一枚桃核 */
export const buildPeach = () => { const g = new THREE.Group(); M(new THREE.SphereGeometry(0.2, 10, 8), basic('#ffb69a', 1.5), g).scale.set(1, 1.08, 1); M(new THREE.ConeGeometry(0.07, 0.14, 4), std(0x4f8a3a), g, 0.05, 0.22, 0).rotation.z = -0.6; return g; };
export const buildPit = () => { const g = new THREE.Group(); M(new THREE.SphereGeometry(0.08, 6, 5), std(0x7a4a22), g).scale.set(1, 1.4, 0.8); return g; };

// ───────────────────────── 瑶池 ─────────────────────────
const jarProfile = [[0.01, 0], [0.34, 0], [0.5, 0.3], [0.52, 0.62], [0.36, 0.9], [0.22, 1.0], [0.26, 1.12]].map(([r, y]) => new THREE.Vector2(r, y));
export function buildJar() {
  const g = new THREE.Group();
  M(new THREE.LatheGeometry(jarProfile, 12), std(0x8a2a1e, { roughness: 0.45, side: THREE.DoubleSide }), g);
  M(new THREE.TorusGeometry(0.5, 0.03, 5, 14), basic('#ffd070', 1.5), g, 0, 0.5, 0).rotation.x = Math.PI / 2;
  const tag = board('酒', 0.36, 0.36, { w: 128, h: 128, bg: '#c8321e', color: '#ffe9b0' }); tag.position.set(0, 0.5, 0.525); g.add(tag);
  return g;
}
export function buildFeast() {
  const g = new THREE.Group(), r = rng(91);
  M(new THREE.CylinderGeometry(44, 46, 3, 40), std(0xb9c4c6, { roughness: 0.95 }), g, 0, -1.5, 0);
  M(new THREE.CircleGeometry(30, 40), basic('#3ad8c8', 0.5), g, 0, 0.05, -10).rotation.x = -Math.PI / 2;
  M(new THREE.TorusGeometry(30, 0.7, 5, 48), std(0xe6e2d6), g, 0, 0.2, -10).rotation.x = Math.PI / 2;
  glowSprite('#3ad8c8', 0.25, 70, g, 0, 2, -10);
  const jade = std(0x9fd8c0, { roughness: 0.3, metalness: 0.2, emissive: 0x0a3a2a, emissiveIntensity: 0.5 }), gold = std(0xe0b040, { metalness: 0.7, roughness: 0.3, emissive: 0x6a4406, emissiveIntensity: 0.8 });
  M(new THREE.BoxGeometry(40, 0.5, 6), jade, g, 0, 3.05, 6);
  M(new THREE.BoxGeometry(40.4, 0.14, 6.4), gold, g, 0, 3.34, 6);
  for (const sx of [-1, -0.33, 0.33, 1]) for (const sz of [1, -1]) M(new THREE.CylinderGeometry(0.3, 0.3, 2.8, 6), jade, g, 18.5 * sx, 1.4, 6 + 2.4 * sz);
  for (let i = 0; i < 13; i++) {
    const x = -18 + i * 3, z = 6 + (r() - 0.5) * 3.4;
    if (Math.abs(x + 3) < 2.6) continue;
    if (i % 3 === 0) { const j = buildJar(); j.position.set(x, 3.41, z); g.add(j); }
    else if (i % 3 === 1) {
      M(new THREE.CylinderGeometry(0.75, 0.5, 0.16, 12), gold, g, x, 3.5, z);
      for (let k = 0; k < 3; k++) M(new THREE.SphereGeometry(0.24, 8, 6), basic('#ffb69a', 1.5), g, x + Math.cos(k * 2.1) * 0.3, 3.8, z + Math.sin(k * 2.1) * 0.3);
    } else { const j = buildJar(); j.position.set(x, 3.92, z); j.rotation.set(Math.PI / 2, 0, r() * 3); g.add(j); }
  }
  for (const s of [1, -1]) pagoda(g, 34 * s, 0, -30, 1.3, 3, std(0xcfd6e2), std(0x9a2a20), basic('#ffe2a0', 1.6));
  return { g };
}

// ───────────────────────── 兜率宫与八卦炉 ─────────────────────────
const TRIGRAMS = [[1, 1, 1], [0, 1, 1], [1, 0, 1], [0, 0, 1], [1, 1, 0], [0, 1, 0], [1, 0, 0], [0, 0, 0]]; // 乾兑离震巽坎艮坤，自上而下
function baguaTex(ring) {
  const c = document.createElement('canvas'), x = c.getContext('2d');
  c.width = ring ? 1024 : 2048; c.height = ring ? 1024 : 256;
  const tri = (bits, w) => bits.forEach((b, i) => { const y = (i - 1) * w * 0.34; if (b) x.fillRect(-w / 2, y - w * 0.1, w, w * 0.2); else { x.fillRect(-w / 2, y - w * 0.1, w * 0.42, w * 0.2); x.fillRect(w * 0.08, y - w * 0.1, w * 0.42, w * 0.2); } });
  x.fillStyle = ring ? '#000' : '#3a2408'; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = '#ffd070';
  TRIGRAMS.forEach((bits, i) => {
    x.save();
    if (ring) { x.translate(512, 512); x.rotate((i / 8) * TAU); x.translate(0, -390); tri(bits, 150); } else { x.translate(128 + i * 256, 128); tri(bits, 130); }
    x.restore();
  });
  if (ring) { x.strokeStyle = '#ffd070'; x.lineWidth = 8; for (const R of [250, 500]) { x.beginPath(); x.arc(512, 512, R, 0, TAU); x.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function buildGourd() {
  const g = new THREE.Group();
  const mat = std(0xe0a030, { roughness: 0.35, metalness: 0.3, emissive: 0x7a4a05, emissiveIntensity: 0.7 });
  M(new THREE.SphereGeometry(0.34, 10, 8), mat, g, 0, 0.34, 0);
  M(new THREE.SphereGeometry(0.22, 10, 8), mat, g, 0, 0.8, 0);
  M(new THREE.CylinderGeometry(0.06, 0.09, 0.2, 6), mat, g, 0, 1.06, 0);
  M(new THREE.TorusGeometry(0.16, 0.03, 5, 10), basic('#c8321e', 1.3), g, 0, 0.6, 0).rotation.x = Math.PI / 2;
  const pills = [];
  for (let i = 0; i < 5; i++) pills.push(M(new THREE.SphereGeometry(0.05, 6, 5), basic('#ffe9a0', 3), g));
  const st = { pour: 0 };
  return { g, st, tick(T) { pills.forEach((p, i) => { const k = (T * 2.2 + i / 5) % 1; p.visible = st.pour > 0.5; p.position.set(Math.sin(i * 2.4) * 0.03, 1.15 + k * 0.75, Math.cos(i * 2.4) * 0.03); }); } };
}

export const FURN = V(0, 0, -6);
export function buildTushita() {
  const g = new THREE.Group();
  M(new THREE.CylinderGeometry(34, 36, 3, 40), std(0x2a3348, { roughness: 0.6 }), g, 0, -1.5, 0);
  const floor = M(new THREE.CircleGeometry(30, 48), new THREE.MeshBasicMaterial({ map: baguaTex(true), color: col('#ffd9a0', 0.5), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), g, 0, 0.06, -6);
  floor.rotation.x = -Math.PI / 2;
  // 炉
  const furnace = new THREE.Group(); furnace.position.copy(FURN); g.add(furnace);
  const bronze = std(0x7a5a2a, { metalness: 0.7, roughness: 0.4, emissive: 0x3a1a05, emissiveIntensity: 0.6, side: THREE.DoubleSide });
  const prof = [[4.5, 3], [8, 5], [9.4, 9], [9.4, 13], [8, 16.5], [6, 18]].map(([r, y]) => new THREE.Vector2(r, y));
  M(new THREE.LatheGeometry(prof, 24), bronze, furnace);
  M(new THREE.CircleGeometry(4.5, 20), bronze, furnace, 0, 3, 0).rotation.x = Math.PI / 2;
  const bandMat = new THREE.MeshBasicMaterial({ map: baguaTex(false), color: col('#ffffff', 1.2) });
  M(new THREE.CylinderGeometry(9.55, 9.55, 3.2, 32, 1, true), bandMat, furnace, 0, 11, 0);
  M(new THREE.TorusGeometry(6.1, 0.4, 6, 24), basic('#ffc84a', 1.3), furnace, 0, 18, 0).rotation.x = Math.PI / 2;
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.5; const l = M(new THREE.CylinderGeometry(0.9, 0.6, 5.5, 6), bronze, furnace, Math.cos(a) * 6, 2.4, Math.sin(a) * 6); l.rotation.set(-Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3); }
  const lid = new THREE.Group(); lid.position.set(0, 18, -6.2); furnace.add(lid);
  M(new THREE.SphereGeometry(6.4, 20, 8, 0, TAU, 0, Math.PI / 2), bronze, lid, 0, 0, 6.2).scale.y = 0.6;
  M(new THREE.SphereGeometry(0.9, 8, 6), basic('#ffc84a', 1.3), lid, 0, 4.2, 6.2);
  const mouth = M(new THREE.CircleGeometry(5.9, 24), basic('#ff8a2a', 1), furnace, 0, 17.6, 0); mouth.rotation.x = -Math.PI / 2;
  const fire = new Flames(260, { radius: 4.6, height: 7, size: 0.9, seed: 71 });
  fire.mat.uniforms.uAllYang.value = 1; fire.mat.uniforms.uIn.value = 0.9; fire.obj.position.y = 0.2; furnace.add(fire.obj);
  const glow = glowSprite('#ff7a1a', 0.8, 1, furnace, 0, 3, 0);
  // 丹架
  const wood = std(0x4a2a18, { roughness: 0.8 });
  M(new THREE.BoxGeometry(9, 0.3, 2), wood, g, 15, 2.2, 6); for (const s of [1, -1]) M(new THREE.BoxGeometry(0.3, 2.2, 2), wood, g, 15 + 4.2 * s, 1.1, 6);
  for (let i = 0; i < 3; i++) { const gd = buildGourd(); gd.g.position.set(12.6 + i * 2.4, 2.35, 6); g.add(gd.g); }
  for (const [x, z, a] of [[6.5, 9, 0.4], [11.5, 9.8, 2.2], [5.4, 4.6, 4.1]]) { const gd = buildGourd(); gd.g.position.set(x, 0.34, z); gd.g.rotation.set(Math.PI / 2, 0, a); g.add(gd.g); }
  const st = { lid: 0, fire: 0.25, tip: 0 };
  return {
    g, st, furnace,
    tick(T) {
      lid.rotation.x = -st.lid * 1.35;
      fire.mat.uniforms.uTime.value = T; fire.mat.uniforms.uLevel.value = st.fire;
      glow.scale.setScalar(1 + st.fire * 26 * (0.9 + 0.1 * Math.sin(T * 23)));
      mouth.material.color.copy(col('#ff8a2a', 0.3 + st.fire * 2.2)); mouth.visible = st.lid > 0.02;
      furnace.rotation.z = st.tip * 1.5; furnace.position.set(FURN.x - st.tip * 9, st.tip * 2, FURN.z);
    },
  };
}

/** 炉内 */
export const XUN = V(-6.4, 0, 6.4);
export function buildFurnaceIn() {
  const g = new THREE.Group();
  const wallMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uK: { value: 1 } }, vertexShader: FLAT,
    fragmentShader: /* glsl */`
      ${GLSL_NOISE}
      uniform float uTime,uK; varying vec2 vUv;
      void main(){ float n = fbm(vec3(vUv.x*14., vUv.y*5.-uTime*.9, uTime*.2)); float h = 1.-vUv.y;
        vec3 c = mix(vec3(.5,.03,.0), vec3(2.2,.85,.12), pow(n,1.6)*h*1.6) * (.25+h*.9) * uK;
        c += vec3(1.6,.9,.3)*pow(abs(sin(vUv.x*6.2831853*4.)),80.)*.25;
        gl_FragColor = vec4(c,1.); }`,
    side: THREE.BackSide,
  });
  M(new THREE.CylinderGeometry(14, 14, 34, 48, 1, true), wallMat, g, 0, 17, 0);
  M(new THREE.CircleGeometry(14, 48), std(0x1a0a06, { roughness: 0.9 }), g).rotation.x = -Math.PI / 2;
  const ring = M(new THREE.CircleGeometry(13.4, 64), new THREE.MeshBasicMaterial({ map: baguaTex(true), color: col('#ffb060', 1.5), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), g, 0, 0.05, 0);
  ring.rotation.x = -Math.PI / 2;
  const fire = new Flames(1100, { radius: 12.6, height: 11, size: 0.7, seed: 73 });
  fire.mat.uniforms.uAllYang.value = 1; fire.mat.uniforms.uIn.value = 0.72; g.add(fire.obj);
  // 巽位的烟
  const smoke = new Flames(220, { radius: 2.4, height: 9, size: 1.1, seed: 79 });
  smoke.mat.uniforms.uIn.value = 1; smoke.mat.uniforms.uLevel.value = 0.55;
  smoke.mat.fragmentShader = smoke.mat.fragmentShader.replace('vec3 c = mix(vec3(.15,.75,1.7), vec3(1.8,.55,.1), vYang);', 'vec3 c = vec3(.75,.8,.9);');
  smoke.obj.position.copy(XUN); g.add(smoke.obj);
  const mark = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), inkMat('巽', { w: 256, h: 256, color: '#bfe9ff' }, 2.6));
  mark.position.set(XUN.x * 1.42, 0.09, XUN.z * 1.42); mark.rotation.set(-Math.PI / 2, 0, Math.PI / 4); g.add(mark);
  const st = { spin: 0, fire: 1 };
  return { g, st, tick(T) { wallMat.uniforms.uTime.value = T; fire.mat.uniforms.uTime.value = T; fire.mat.uniforms.uLevel.value = st.fire; smoke.mat.uniforms.uTime.value = T * 0.6; ring.rotation.z = st.spin; } };
}

// ───────────────────────── 斩妖台 ─────────────────────────
export function buildAltar() {
  const g = new THREE.Group();
  M(new THREE.CylinderGeometry(13, 15, 3, 8), std(0x3a3f4c, { roughness: 0.8 }), g, 0, -1.5, 0);
  M(new THREE.TorusGeometry(12.4, 0.3, 5, 8), basic('#8fd0ff', 1.4), g, 0, 0.1, 0).rotation.x = Math.PI / 2;
  M(new THREE.CylinderGeometry(0.55, 0.7, 7, 8), std(0x23252c, { metalness: 0.6, roughness: 0.4 }), g, 0, 3.5, 0);
  M(new THREE.ConeGeometry(0.9, 1.6, 6), basic('#ffd070', 1.4), g, 0, 7.8, 0);
  const chains = [];
  for (let i = 0; i < 4; i++) { const c = M(new THREE.TorusGeometry(0.78, 0.035, 5, 20), basic('#8fe9ff', 1.0), g, 0, 1.0 + i * 0.42, 0.35); c.rotation.x = Math.PI / 2 + (i % 2 ? 0.12 : -0.12); chains.push(c); }
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.78; M(new THREE.CylinderGeometry(0.3, 0.4, 5, 6), std(0x23252c, { metalness: 0.6 }), g, Math.cos(a) * 11, 2.5, Math.sin(a) * 11); M(new THREE.SphereGeometry(0.6, 6, 5), basic('#8fd0ff', 2.2), g, Math.cos(a) * 11, 5.4, Math.sin(a) * 11); }
  const fire = new Flames(320, { radius: 2.6, height: 5.5, size: 0.7, seed: 87 });
  fire.mat.uniforms.uAllYang.value = 1; fire.mat.uniforms.uIn.value = 0.8; g.add(fire.obj);
  const st = { fire: 0 };
  return { g, st, tick(T) { fire.mat.uniforms.uTime.value = T; fire.mat.uniforms.uLevel.value = st.fire; chains.forEach((c, i) => (c.rotation.z = T * (i % 2 ? 1.5 : -1.5))); } };
}

// ───────────────────────── 五行山 ─────────────────────────
export const BURY = V(0, -0.35, -9.4), SEAL = V(0, 72, -22.5);
export function buildWuxing() {
  const g = new THREE.Group(), r = rng(111);
  M(new THREE.IcosahedronGeometry(600, 6), std(0x4a4038, { roughness: 1 }), g, 0, -600, 0);
  const tints = [0xb0a070, 0x56785a, 0x4f6a80, 0x8e4c3a, 0x7c6648]; // 金木水火土
  const hs = [62, 92, 112, 88, 58], peaks = [];
  hs.forEach((h, i) => {
    const p = new THREE.Group(); p.position.set((i - 2) * 23, 0, -30 - Math.abs(i - 2) * 3); g.add(p);
    const m = std(tints[i], { roughness: 0.95 });
    M(new THREE.ConeGeometry(19, h, 6), m, p, 0, h / 2 - 2, 0).rotation.y = r() * 2;
    M(new THREE.ConeGeometry(11, h * 0.6, 5), m, p, 9 * (r() - 0.5) * 2, h * 0.3 - 2, 7).rotation.y = r() * 2;
    M(new THREE.ConeGeometry(8, h * 0.45, 5), m, p, 12 * (r() - 0.5) * 2, h * 0.22 - 2, -8).rotation.y = r() * 2;
    peaks.push(p);
  });
  const rub = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), std(0x5a5048, { roughness: 1 }), 220);
  const o = new THREE.Object3D();
  for (let i = 0; i < 220; i++) {
    let x, z; do { x = (r() - 0.5) * 150; z = -24 + (r() - 0.3) * 60; } while (Math.hypot(x, z + 9.4) < 2.6 || (Math.abs(x) < 3 && z > -9));
    const s = 0.4 + Math.pow(r(), 2.5) * 4.5;
    o.position.set(x, s * 0.25 - (x * x + z * z) / 1200, z); o.scale.set(s, s * 0.7, s); o.rotation.set(r() * 3, r() * 3, r() * 3); o.updateMatrix(); rub.setMatrixAt(i, o.matrix);
  }
  rub.frustumCulled = false; g.add(rub);
  M(new THREE.CylinderGeometry(34, 80, 5, 32), std(0x4a4038, { roughness: 1 }), g, 0, -2.56, -12); // 星体面片太粗，山脚垫一块平地
  // 压住他的那几块
  const hold = new THREE.Group(); hold.position.copy(BURY); g.add(hold);
  const stone = std(0x6a5f54, { roughness: 1 });
  for (const [x, y, z, s] of [[-0.95, 0.5, -0.1, 0.75], [0.95, 0.5, -0.1, 0.75], [0, 0.42, -1.0, 1.0], [-0.6, 0.3, 0.55, 0.42], [0.72, 0.28, 0.5, 0.4], [0, 1.9, -1.9, 1.5]]) {
    const b = M(new THREE.DodecahedronGeometry(s, 0), stone, hold, x, y, z); b.rotation.set(x * 2, y * 3, z);
  }
  const st = { split: 0 };
  return {
    g, st,
    tick() {
      const k = st.split;
      peaks.forEach((p, i) => { const d = i - 2; p.position.x = d * 23 + (d || 0.4) * 22 * k; p.position.y = -k * k * 30; p.rotation.z = -(d || 0.4) * 0.22 * k; p.rotation.x = -0.25 * k * (i % 2 ? 1 : -1); });
      hold.scale.setScalar(Math.max(0.001, 1 - k * 3)); hold.visible = k < 0.33;
    },
  };
}

/** 六字真言的符 */
export function buildSeal() {
  const g = new THREE.Group();
  M(new THREE.PlaneGeometry(5.2, 15), new THREE.MeshBasicMaterial({ map: textTex('唵嘛呢叭咪吽', { w: 256, h: 768, bg: '#e8c04a', color: '#8a1a10', border: '#8a1a10' }), color: col('#ffffff', 1.7), side: THREE.DoubleSide }), g);
  glowSprite('#ffd070', 0.5, 30, g);
  return { g };
}

/** 头顶的一丛草、一朵花 */
export function buildSprout() {
  const g = new THREE.Group(), grass = std(0x5fae4a, { emissive: 0x1a4a12, emissiveIntensity: 0.5 });
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; const b = M(new THREE.ConeGeometry(0.025, 0.3, 4), grass, g, Math.cos(a) * 0.06, 0.12, Math.sin(a) * 0.06); b.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); }
  M(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 4), grass, g, 0, 0.18, 0);
  const fl = new THREE.Group(); fl.position.y = 0.38; g.add(fl);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; M(new THREE.SphereGeometry(0.045, 6, 5), basic('#ffb0c8', 1.6), fl, Math.cos(a) * 0.06, 0, Math.sin(a) * 0.06).scale.y = 0.5; }
  M(new THREE.SphereGeometry(0.03, 6, 5), basic('#ffe070', 2), fl);
  return { g, flower: fl };
}

/** 土地庙：门是嘴，窗是眼，旗杆竖在后头。 */
export function buildTemple() {
  const g = new THREE.Group();
  M(new THREE.BoxGeometry(3, 2, 2.4), std(0xe6dcc6, { roughness: 0.8 }), g, 0, 1, 0);
  const roof = M(new THREE.ConeGeometry(1, 1, 4), std(0x8a2a20, { roughness: 0.6 }), g, 0, 2.6, 0); roof.rotation.y = Math.PI / 4; roof.scale.set(2.7, 1.3, 2.3);
  M(new THREE.BoxGeometry(0.9, 1.1, 0.1), std(0x2a120c), g, 0, 0.55, 1.2);
  for (const s of [1, -1]) { M(new THREE.CircleGeometry(0.26, 12), basic('#ffc93a', 2.2), g, 0.85 * s, 1.35, 1.21); M(new THREE.BoxGeometry(0.5, 0.07, 0.06), std(0x6f4620), g, 0.85 * s, 1.72, 1.22).rotation.z = -0.3 * s; }
  M(new THREE.TorusGeometry(1.0, 0.05, 5, 16), basic('#ffcc55', 1.6), g, 0, 2.05, 0).rotation.x = Math.PI / 2;
  const pole = new THREE.Group(); pole.position.set(0.5, 1.4, -1.5); g.add(pole);
  M(taperedTube([V(0, 0, 0), V(0, 1.2, -0.1), V(0, 2.4, 0.05), V(0, 3.4, 0)], 0.1, 0.06, 12, 5), std(0x9a6a32), pole);
  M(new THREE.SphereGeometry(0.13, 6, 5), std(0x6f4620), pole, 0, 3.45, 0);
  const fl = new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([V(0, 3.3, 0), V(0, 2.6, 0), V(0.9, 2.95, 0)]), basic('#d8341c', 1.2, { side: THREE.DoubleSide })); pole.add(fl);
  const st = { wag: 1 };
  return { g, st, pole, tick(T) { pole.rotation.z = Math.sin(T * 4 * st.wag) * 0.07 * st.wag; pole.rotation.x = Math.sin(T * 2.7 * st.wag) * 0.04 * st.wag; } };
}

/** 金刚琢 */
export function buildRing() {
  const g = new THREE.Group();
  M(new THREE.TorusGeometry(1, 0.13, 8, 32), basic('#f4f8ff', 2.6), g).rotation.x = Math.PI / 2;
  glowSprite('#cfe8ff', 0.7, 4.5, g);
  return { g };
}

/** 眼冒的金星 */
export function buildDizzy() {
  const g = new THREE.Group(), stars = [];
  for (let i = 0; i < 5; i++) { const s = glowSprite('#ffe070', 2.2, 0.22, g); M(new THREE.OctahedronGeometry(0.06), basic('#fff2b0', 3), s); stars.push(s); }
  return { g, tick(T) { stars.forEach((s, i) => { const a = T * 5 + (i / 5) * TAU; s.position.set(Math.cos(a) * 0.55, Math.sin(a * 2) * 0.06, Math.sin(a) * 0.55); }); } };
}

/** 天罗地网 */
export function buildNet() {
  const mat = new THREE.LineBasicMaterial({ color: col('#ffd070', 1.3), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const g = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1, 3)), mat);
  g.frustumCulled = false;
  const st = { on: 0 };
  return { g, st, tick(T) { mat.opacity = st.on * (0.42 + 0.12 * Math.sin(T * 2)); g.rotation.y = T * 0.02; } };
}

/** 雷 */
export function buildBolt() {
  const g = new THREE.Group(), r = rng(131), pts = [];
  for (let i = 0; i <= 12; i++) pts.push(V(i === 0 ? 0 : (r() - 0.5) * 5 * Math.min(1, i / 3), i * 7, i === 0 ? 0 : (r() - 0.5) * 3));
  for (let i = 0; i < 12; i++) {
    const a = pts[i], b = pts[i + 1], d = b.clone().sub(a), seg = M(new THREE.CylinderGeometry(0.16, 0.16, d.length(), 5), basic('#dff0ff', 5), g, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
    aim(seg, d);
  }
  glowSprite('#bfe0ff', 1.6, 14, g, 0, 1, 0);
  return { g };
}
