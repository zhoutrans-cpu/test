// 风火轮 huolun：单独的一只轮子。火只用金白，不许橘红。哪吒脚下那两只也用这里的几何与材质。
import * as THREE from 'three';
import { defineFx } from '../engine/registry.js';
import { decodeMesh } from '../lib/meshbin.js';
import { mesh } from '../engine/mat.js';
import { Emitter, Fire } from '../fx/index.js';
import { clamp, lerp, smooth } from '../lib/util.js';
import bytes from '../assets/mesh/huolun.bin';
import * as K from './kit.js';

export const FLAME = { hot: 0xffffff, mid: 0xffe9b4, edge: 0xb09a62 }, D = Math.PI / 180;
/** 火苗贴近地面时渐隐：引擎的火是朝向相机的面片，直接插进地面会切出一条硬边。gy(y) 设地面高度，不设则不受影响 */
export function softGround(F) { const m = F.mat, a = 'float F=field(q);'; m.uniforms.uGy = { value: -1e4 }; m.fragmentShader = 'uniform float uGy;\n'.concat(m.fragmentShader).replace(a, 'float F=field(q)-1.8*(1.-smoothstep(uGy-.01,uGy+.01+.2*fS.x,fPos.y+(fB*(q*fS)).y));'); if (!m.fragmentShader.includes('uGy-.01')) console.error('风火轮：火的着色器改了写法，落地渐隐失效'); F.gy = (y) => { m.uniforms.uGy.value = y ?? -1e4; return F; }; return F; }
let geo; export const wheelGeo = () => { if (!geo) { geo = decodeMesh(bytes).geos.lun; geo.deleteAttribute('skinIndex'); geo.deleteAttribute('skinWeight'); } return geo; };
export const wheelMat = () => K.metalMat({ color: 0xe0b765, trim: 0xf6e2ac, inlay: 0x8a1a1c, rough: .3, wear: .5 });
const Z = new THREE.Vector3(0, 0, 1), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), m4 = new THREE.Matrix4(), vx = new THREE.Vector3(), vy = new THREE.Vector3(), vz = new THREE.Vector3(), n = new THREE.Vector3();

/** 5-3 的整段走位：u 0..1。from 滚来的起点，feet 太白脚边的圆心，R 圈半径，turns 圈数。返回 huolun 的参数 */
export function rollPath({ from = [-4, 0, .6], feet = [0, 0, 0], R = .62, turns = 2, u = 0, r = .24 }) {
  const a0 = Math.atan2(from[0] - feet[0], from[2] - feet[2]), dx = Math.hypot(from[0] - feet[0], from[2] - feet[2]), b = a0 + Math.acos(clamp(R / Math.max(dx, R + .01))), tan = [feet[0] + Math.sin(b) * R, feet[2] + Math.cos(b) * R], L = Math.hypot(tan[0] - from[0], tan[1] - from[2]), arc = (x) => turns * 2 * Math.PI * R * x;
  // 三段：直线滚来 → 绕圈（越绕越慢、越往里歪、半径收小）→ 原地打晃躺平
  const k1 = clamp(u / .34), k2 = clamp((u - .34) / .4), k3 = clamp((u - .74) / .2), g = 1 - (1 - k2) ** 1.7, sgn = -1, th = b + sgn * g * turns * 2 * Math.PI, Rr = R * (1 - .22 * g); let x, z, yaw, lie = 0;
  if (u < .34) { x = lerp(from[0], tan[0], k1); z = lerp(from[2], tan[1], k1); yaw = Math.atan2(tan[0] - from[0], tan[1] - from[2]); } else { x = feet[0] + Math.sin(th) * Rr; z = feet[2] + Math.cos(th) * Rr; yaw = th + sgn * Math.PI / 2; }
  const wob = Math.sin(k3 * Math.PI * 7) * (1 - k3) * .16 * smooth(k3 * 5); lie = clamp(.2 * smooth(k2 * 1.2) + (k3 ** 1.6) * .8 + wob); if (k3 >= 1) lie = 1;
  return { pos: [x, from[1], z], yaw: yaw / D, dist: L * k1 + arc(g) + k3 * .3, lie, side: sgn, r, flame: 1 - smooth((u - .6) / .32), smoke: smooth((u - .9) / .08) };
}
defineFx('huolun', (stage) => {
  const root = new THREE.Group(), M = mesh(wheelGeo(), wheelMat(), { cull: false }), F = softGround(new Fire(11)); M.matrixAutoUpdate = false;
  const E = new Emitter(stage, { n: 70, shape: 'ring', life: [.3, .9], speed: [.4, 1.6], cone: 90, radial: .8, grav: 1.2, drag: 1, curl: .1, curlF: 2, sprite: 'spark', stretch: .03, size: [.003, .009], colors: [0xffffff, 0xffe9b4, 0xa89260], int: 8, fade: [.02, .5], twinkle: .5 });
  const W = new Emitter(stage, { n: 22, shape: 'disc', life: [1.6, 2.8], speed: [.16, .3], cone: 5, grav: -.12, drag: .3, curl: .09, curlF: 2.4, curlS: .5, sprite: 'smoke', add: 0, lit: .9, colors: [0xd8d8dc, 0xb4b6be, 0x9a9ca6], grow: [.35, 1, 2.2], fade: [.2, .7], spin: .5, order: 12, noise: [1.8, .5, .4] });
  root.add(M, F.root, E.root, W.root);
  const e = {
    root, M, center: new THREE.Vector3(), axis: new THREE.Vector3(),
    /**
     * pos 着地点（轮缘压着地面的那一点）；yaw 滚动方向（度，0=+Z）；r 半径；dist 已滚过的米数（转角自动算）或 spin 圈数；
     * lie 0 竖直..1 躺平，side ±1 向左/右倒；flame 火 0..1.5；embers 火星；smoke 烟 0..1；air 离地高度；
     * path: { from, feet, R, turns, u } 走 5-3 的整段走位（其余参数可再覆盖）；spinY 竖立原地旋转的圈数
     */
    set(o = {}, c) {
      if (o.path) o = { ...rollPath({ r: o.r ?? .24, ...o.path }), ...o }; const { r = .24, lie = 0, side = 1, flame = 1, smoke = 0, air = 0 } = o, y = (o.yaw || 0) * D + (o.spinY || 0) * Math.PI * 2, p = o.pos?.isVector3 ? [o.pos.x, o.pos.y, o.pos.z] : o.pos || [0, 0, 0], a = lie * Math.PI / 2, half = .075 * r;
      vz.set(Math.sin(y), 0, Math.cos(y)); vx.set(Math.cos(y), 0, -Math.sin(y)).multiplyScalar(side); // 前进方向、倒向
      vy.set(0, Math.cos(a), 0).addScaledVector(vx, Math.sin(a)); n.crossVectors(vz, vy).normalize(); // 轮面里“朝上”的半径方向；轮轴
      const R = r * 1.08; // 轮缘外还有一圈金焰齿
      e.center.set(p[0], p[1] + air + half * Math.sin(a), p[2]).addScaledVector(vy, R); e.axis.copy(n);
      m4.makeBasis(vy.clone().cross(n), vy, n); q1.setFromRotationMatrix(m4); const roll = o.spin !== undefined ? o.spin * Math.PI * 2 : (o.dist || 0) / R; q2.setFromAxisAngle(Z, roll); q1.multiply(q2); M.matrix.compose(e.center, q1, vx.set(r, r, r)); M.matrixWorldNeedsUpdate = true;
      const s = (o.dir ?? 1) * (o.whirl ?? 7); F.set({ shape: 'wheel', pos: e.center, dir: n, size: r * 1.02, lift: r * 2, spin: s, col: FLAME, int: 1.15, cov: .25, k: Math.min(1, flame), dens: 16 * Math.max(.3, flame), seed: o.seed || 0, t: o.t }, c); F.gy(air > .5 * r ? undefined : p[1]);
      E.set({ pos: e.center, dir: n, area: r, tube: r * .08, k: flame * (o.embers ?? 1), size: [.01 * r, .03 * r], speed: [1 * r, 5 * r], seed: o.seed || 0, t: o.t }, c); E.root.visible = flame > .01;
      W.set({ pos: [e.center.x, e.center.y + .03, e.center.z], area: .1 * r, k: .55 * smoke, size: [.16 * r, .34 * r], seed: (o.seed || 0) + 2, t: o.t }, c); W.root.visible = smoke > .003; return e;
    },
    commit() { E.commit?.(); W.commit?.(); },
  };
  return e;
});
