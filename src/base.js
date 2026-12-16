import * as THREE from 'three';

export const Y_AXIS = new THREE.Vector3(0, 1, 0);
export const col = (hex, k = 1) => new THREE.Color(hex).multiplyScalar(k);

/** Flat-shaded lit material: the house style for every solid. */
export const std = (hex, o = {}) =>
  new THREE.MeshStandardMaterial({ color: hex, flatShading: true, roughness: 0.72, metalness: 0.05, ...o });

/** Unlit material; k > 1 pushes it over the bloom threshold. */
export const basic = (hex, k = 1, o = {}) => new THREE.MeshBasicMaterial({ color: col(hex, k), ...o });

/** Additive light material for beams, halos, exhausts. */
export const add = (hex, k = 1, o = {}) =>
  new THREE.MeshBasicMaterial({
    color: col(hex, k), transparent: true, blending: THREE.AdditiveBlending,
    depthWrite: false, side: THREE.DoubleSide, ...o,
  });

export function M(geo, mat, parent, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  if (parent) parent.add(m);
  return m;
}

/** Point an object's +Y axis along dir. */
export function aim(obj, dir) {
  obj.quaternion.setFromUnitVectors(Y_AXIS, dir.clone().normalize());
  return obj;
}

let _glow;
export function glowTex() {
  if (_glow) return _glow;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.2, 'rgba(255,255,255,.6)');
  gr.addColorStop(0.55, 'rgba(255,255,255,.13)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  _glow = new THREE.CanvasTexture(c);
  return _glow;
}

export function glowSprite(hex, k, size, parent, x = 0, y = 0, z = 0) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex(), color: col(hex, k), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true,
  }));
  s.scale.setScalar(size);
  s.position.set(x, y, z);
  s.userData.size = size;
  if (parent) parent.add(s);
  return s;
}

/** Soft-edged light volume: brightest where the surface faces the camera, fading to nothing at the silhouette. */
export function beamMat(hex, k = 1, pow = 2) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: col(hex) }, uK: { value: k }, uPow: { value: pow } },
    vertexShader: /* glsl */`
      varying vec3 vN; varying vec3 vV;
      void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: /* glsl */`
      uniform vec3 uColor; uniform float uK,uPow; varying vec3 vN; varying vec3 vV;
      void main(){ float f = pow(abs(dot(normalize(vN),normalize(vV))), uPow); gl_FragColor = vec4(uColor*f*uK,1.); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
}

/** Rim-lit "made of light" material. */
export function fresnelMat(hex, { base = 0.2, rim = 1.6, pow = 2, additive = false, alpha = 1 } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: col(hex) }, uBase: { value: base }, uRim: { value: rim }, uPow: { value: pow }, uAlpha: { value: alpha } },
    vertexShader: /* glsl */`
      varying vec3 vN; varying vec3 vV;
      void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: /* glsl */`
      uniform vec3 uColor; uniform float uBase,uRim,uPow,uAlpha; varying vec3 vN; varying vec3 vV;
      void main(){ float f = pow(1.-abs(dot(normalize(vN),normalize(vV))), uPow); gl_FragColor = vec4(uColor*(uBase+uRim*f)*uAlpha, uAlpha); }`,
    transparent: additive, depthWrite: !additive,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    side: additive ? THREE.DoubleSide : THREE.FrontSide,
  });
}
