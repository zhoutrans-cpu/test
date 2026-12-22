// 特效实验台公用布景：夜色石台 + 披袍石像（代替角色，有头有肩有衣褶，便于判断特效的大小与遮挡）。
import * as THREE from 'three';
import { defineSet } from '../src/engine/registry.js';
import { mat, mesh } from '../src/engine/mat.js';
import { makeSky } from '../src/engine/sky.js';

export const NIGHT = { key: { dir: [0.55, 0.5, -0.75], col: 0xffdcb8, int: 2.0 }, fill: { dir: [-0.8, 0.3, 0.4], col: 0x4f7cc0, int: 0.3 }, hemi: { sky: 0x5a78b8, gnd: 0x2a2020, int: 0.22 }, env: { id: 'studio', k: 0.16 }, fog: { col: 0x0c1626, sun: [0.05, 0.035, 0.02], dens: 0.09, hk: 0.16, hy: 0 }, rim: { col: 0xffd8b0, int: 2.2, p: 2.4 } };
const DAY = { key: { dir: [0.5, 0.55, -0.6], col: 0xffe6bc, int: 4.5 }, fill: { dir: [-0.8, 0.3, 0.4], col: 0x9cc0e8, int: 0.8 }, hemi: { sky: 0xa8c4e0, gnd: 0x6a5a44, int: 0.7 }, env: { id: 'studio', k: 0.5 }, fog: { col: 0x6f93a4, sun: [0.7, 0.5, 0.25], dens: 0.03, hk: 0.08, hy: 0 }, rim: { col: 0xffe8c0, int: 1.2 } };
const SEA = { key: { dir: [0.2, 0.9, -0.4], col: 0x8fd6d0, int: 2.6 }, fill: { dir: [-0.8, 0.3, 0.4], col: 0x2a6f8a, int: 0.6 }, hemi: { sky: 0x3f8f9a, gnd: 0x0a2230, int: 0.5 }, env: { id: 'studio', k: 0.2 }, fog: { col: 0x0c3a4a, sun: [0.1, 0.3, 0.28], dens: 0.09, hk: 0, hy: 0 }, rim: { col: 0xa0f0e0, int: 0.8 } };
export function stageSet() {
  defineSet('fxstage', (stage) => {
    const root = new THREE.Group();
    const sky = makeSky(stage, { top: 0x04070f, mid: 0x0f1a2c, bot: 0x070a12, nebula: { c1: 0x1c3f66, c2: 0x5a3026, c3: 0xffc890 }, nebK: 0.3, sun: { dir: [0.55, 0.35, -1], col: 0xffdcb0, int: 3, size: 0.012, halo: 0.25 } }); root.add(sky.root);
    const stone = mat({ color: 0x4a5360, roughness: 0.6, surf: 'float nn=fbm(wp*1.1); vec3 wo=worley(vec3(wp.xz*.55,1.)); float c=wo.y-wo.x; float cr=1.-smoothstep(.0,.05,c); s.col*=.45+.9*nn; s.col*=1.-.6*cr; s.h=fbm3(wp*7.)*.02-cr*.02; s.rough=mix(.38,.8,nn); s.rim=0.;' });
    const fl = mesh(new THREE.PlaneGeometry(90, 90, 1, 1), stone); fl.rotation.x = -Math.PI / 2; root.add(fl);
    const robe = mat({ color: 0x8a5a3c, roughness: 0.75, surf: 'float a=atan(p.x,p.z); s.col=mix(vec3(.16,.05,.03),vec3(.5,.34,.16),smoothstep(.86,.9,fract(p.y*1.7))); s.col*=.7+.5*fbm3(p*6.); s.h=.012*sin(a*17.+2.*fbm3(p*3.));' });
    const prof = [[0.36, 0], [0.33, 0.25], [0.25, 0.65], [0.19, 0.95], [0.2, 1.08], [0.235, 1.28], [0.2, 1.4], [0.09, 1.47], [0.062, 1.52]].map((p) => new THREE.Vector2(...p)), g = new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(60), 72), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(x, z), f = 1 + 0.07 * Math.sin(a * 9 + y * 2) * Math.max(0, 1 - y / 1.1); P.setXYZ(i, x * f * 1.12, y, z * f * 0.78); } g.computeVertexNormals();
    const fig = new THREE.Group(); fig.add(mesh(g, robe)); const hd = mesh(new THREE.SphereGeometry(0.115, 40, 30), mat({ color: 0x9a8468, roughness: 0.6 })); hd.scale.set(0.9, 1.18, 0.98); hd.position.y = 1.62; fig.add(hd);
    const arm = (s) => { const c = new THREE.CatmullRomCurve3([[0.2 * s, 1.33, 0], [0.33 * s, 1.1, 0.06], [0.3 * s, 0.92, 0.22]].map((q) => new THREE.Vector3(...q))); fig.add(mesh(new THREE.TubeGeometry(c, 20, 0.062, 14), robe)); }; arm(1); arm(-1); root.add(fig);
    const col = mat({ color: 0x7a2a1c, roughness: 0.5, surf: 's.col*=.6+.6*fbm3(wp*3.); s.h=.004*fbm3(wp*20.);' }), cg = new THREE.CylinderGeometry(0.32, 0.36, 9, 28), pil = new THREE.Group();
    for (const [x, z] of [[-3.0, -3], [3.3, -3.8], [-6.0, -9], [6.4, -9.8], [-10.5, -17], [11, -18]]) pil.add(mesh(cg, col, { pos: [x, 4.5, z] })); root.add(pil);
    const e = { root, fig, look: NIGHT, set(o, c) { fig.visible = o.fig !== false; pil.visible = o.pil !== false; fl.visible = o.floor !== false; if (o.day) { c.look(DAY); sky.u.uTop.value.set(0x3f6f94); sky.u.uMid.value.set(0x9fb6b0); sky.u.uBot.value.set(0x5a6a68); sky.u.uNebK.value = 0; sky.u.uStarK.value = 0; } else if (o.sea) { c.look(SEA); sky.u.uTop.value.set(0x0e4a58); sky.u.uMid.value.set(0x0c3a4a); sky.u.uBot.value.set(0x061c28); sky.u.uNebK.value = 0; sky.u.uStarK.value = 0; } else { sky.u.uTop.value.set(0x04070f); sky.u.uMid.value.set(0x0f1a2c); sky.u.uBot.value.set(0x070a12); sky.u.uNebK.value = 0.3; sky.u.uStarK.value = 1; } } };
    return e;
  });
}
