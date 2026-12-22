// 白马：普通、干净、温顺。驮着行囊，被人牵着走夜路。鬃尾是一片片真的毛；缰绳一头在下巴，一头在牵它的人手里。
import * as THREE from 'three';
import { defineActor } from '../engine/registry.js';
import { decodeMesh } from '../lib/meshbin.js';
import { mat } from '../engine/mat.js';
import bytes from '../assets/mesh/baima.bin';
import * as K from './kit.js';
import { Quad, QPOSES, QGAITS } from './quad.js';
import { coatMat } from './_coat.js';

const A = new THREE.Vector3(), B = new THREE.Vector3();
defineActor('baima', (stage) => {
  const d = decodeMesh(bytes), coat = coatMat({ color: 0xe8e2d6, shade: 0x857a70, bare: 0x8c6f69, sheen: 0xffffff, gloss: 0.35, rough: 0.6, low: [0.02, 0.42], lowCol: 0xa59a8c, sss: 0x2a1c14 }), lid = K.lidMat({ color: 0xb8aca0, line: 0x1a1210, sss: 0x20100a }), eye = K.eyeMat({ iris: 0x3a2416, r: 0.94, pupil: 0.42, sclera: 0xcfc4b8 }), hair = K.hairMat({ color: 0xcfc6b8, tip: 0xf4efe6, gloss: 0.5, bake: true, streak: 22, sss: 0x2c241c });
  const cloth = K.clothMat({ color: 0x8a7a62, trim: 0x8a7a62, lining: 0xb09a6a, silk: 0.05, hemGold: 0 }), leather = K.metalMat({ color: 0x3a261a, trim: 0x3a261a, inlay: 0x3a261a, rough: 0.6 }); leather.metalness = 0;
  const w = new Quad(stage, {
    ...d, name: 'baima', height: 2.0, headH: 0.36, eyeYaw: d.meta.eyeYaw, seed: 9, breath: 0.012, defaultLook: 'pack', tail: { lift: -66, curl: -18 },
    mats: { default: cloth, body: coat, hooves: K.jadeMat({ color: 0x5a4c40, rough: 0.45, sss: 0x1a120c }), eyeL: eye, eyeR: eye, lidUL: lid, lidUR: lid, lidDL: lid, lidDR: lid, mane: hair, tailhair: hair, halter: leather, girth: leather, blanket: K.clothMat({ color: 0x5a6a78, trim: 0x2f3b48, hemGold: 0, silk: 0.1, pat: K.PAT.hui, freq: 9 }), ropes: K.hairMat({ color: 0x9a845c, tip: 0x9a845c, bake: true }), gourd: K.jadeMat({ color: 0x9a7c4c, rough: 0.5, sss: 0x3a2008 }) },
    looks: { pack: ['tail', ...Object.keys(d.geos)], bare: ['tail', 'body', 'hooves', 'eyeL', 'eyeR', 'lidUL', 'lidUR', 'lidDL', 'lidDR', 'mane', 'tailhair', 'halter'] }, face: { lidClose: 64, lidCloseD: 16, brow: 7, jaw: 14, eyeMax: 14, smile: 0.03 },
    strands: { tail: { bones: [1, 2, 3, 4, 5, 6, 7, 8].map((i) => 'tail' + i), stiff: [12, 5], gravity: 0.6 } }, sockets: { chin: { bone: 'jaw', pos: d.meta.chin }, saddle: { bone: 'spine', pos: [0, 1.72, -0.1] } },
    moods: { 温顺: { lid: 0.28, smile: 0.2, ears: { fwd: 0.1, droop: 0.08 } }, 困: { lid: 0.6, ears: { fwd: -0.2, droop: 0.3 } }, 留神: { lid: 0.05, wide: 0.2, ears: { fwd: 0.9 } } },
    gaits: { walk: { ...QGAITS.walk, nod: 6, stride: 1.45 } }, poses: { graze: { ...QPOSES.stand, lean: [5, 0, 0], neck: [86, 0, 0], head: [-46, 0, 0], FL: { p: [0, 0, 0.2] }, FR: { p: [0, 0, -0.14] } }, follow: { ...QPOSES.stand, neck: [14, 0, 0], head: [2, 0, 0] } },
  });
  // 缰绳：两端给定，中间按松紧自然下垂，全在顶点着色器里
  const u = { uA: { value: new THREE.Vector3() }, uC: { value: new THREE.Vector3() }, uSag: { value: 0.3 } }, tube = new THREE.CylinderGeometry(1, 1, 1, 6, 28, true), rm = mat({ color: 0x8a744e, roughness: 0.9, uniforms: u, vdecl: 'uniform vec3 uA,uC; uniform float uSag;', vert: 'float s=uv.y; vec2 q=p.xz; vec3 c=mix(uA,uC,s); c.y-=uSag*4.*s*(1.-s); vec3 T=normalize(uC-uA+vec3(0.,-uSag*4.*(1.-2.*s),1e-4)); vec3 X=normalize(cross(T,vec3(.13,.2,1.))+1e-5), Y=cross(X,T); n=X*q.x+Y*q.y; p=c+n*.0085;', surf: 's.col*=.7+.5*step(.5,fract(uv.y*40.+uv.x*2.));' });
  const rope = new THREE.Mesh(tube, rm); rope.frustumCulled = false; rope.castShadow = true; rope.matrixAutoUpdate = false; const grp = new THREE.Group(); grp.add(rope); w.root.add(rope); rope.matrixWorldAutoUpdate = false; w.track?.(rm);
  let R = null; const reset = w.reset.bind(w), commit = w.commit.bind(w);
  w.reset = () => { R = null; reset(); return w; };
  /** 牵：to 世界点或演员的手（如 [x,y,z]、monk.point('handL')）；sag 下垂的米数 */
  w.rein = (to, sag = 0.22) => { R = { to, sag }; return w; };
  w.commit = () => { commit(); rope.visible = !!R; if (R) { u.uA.value.copy(w.point('chin', A)); const t = R.to; t.isVector3 ? u.uC.value.copy(t) : u.uC.value.set(...t); u.uSag.value = R.sag; rope.matrixWorld.identity(); } };
  w.headH = 0.62; w.reset(); return w;
});
