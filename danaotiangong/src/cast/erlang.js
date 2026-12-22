// 二郎神：雕刻部件接材质，披风、战袍、发尾、冠带交给柔体，天眼开合与发光在这里。
import * as THREE from 'three';
import { defineActor } from '../engine/registry.js';
import { Actor, CH } from '../engine/actor.js';
import { decodeMesh } from '../lib/meshbin.js';
import { INDEX } from '../lib/skeleton.js';
import { mat, mesh, fx } from '../engine/mat.js';
import { clamp, lerp, smooth } from '../lib/util.js';
import bytes from '../assets/mesh/erlang.bin';
import * as K from './kit.js';

const SILVER = 0xd2dae4, TRIM = 0xeef1f4, AZURE = 0x1d4e78, INK = 0x0d1118;

/** 引擎的飘带三角绕向与法线相反：双面材质会把法线翻进去，整条被轮廓光点亮。这里只翻自己角色的索引；引擎若已修正则不动 */
export const fixStrands = (w) => { for (const k in w.strands) { const g = w.strands[k].mesh?.geometry, a = g?.index?.array; if (!a || a[1] !== 1) continue; for (let i = 0; i < a.length; i += 3) { const x = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = x; } } return w; };

/** 天眼：额头上贴着的一片曲面，开合全在着色器里画。闭着只有一道极细的银线；睁开时两道银边让开，里面是冷光。
 *  uv 0..1 铺满那一片，先换算成以眼心为原点；uO 张开 0..1，uEye 发光。线宽用屏幕导数兜底：远景里也不断不闪 */
const eye3Mat = () => mat({ color: 0xd5deea, roughness: .22, metalness: 1, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, rim: 0, uniforms: { uO: { value: 0 }, uEye: { value: 0 } }, decl: 'uniform float uO, uEye;', surf: /* glsl */`
  float X=(uv.x*2.-1.)*1.5, Y=(uv.y*2.-1.)*1.25, aX=fwidth(X)*.75+.012, y1=clamp(1.-pow(abs(Y)+1e-4,1.8),0.,1.), w=uO*pow(y1+1e-4,.85);
  float lw=(.125+.005*uO)*sqrt(y1+1e-4)+.004, ln=(1.-smoothstep(lw-aX*.3,lw+aX,abs(abs(X)-w)))*smoothstep(0.,.1,y1), ins=1.-smoothstep(-aX,aX,abs(X)-w);
  vec2 q=vec2(X*.46,Y); float r=length(q), ir=1.-smoothstep(.36,.4,r), pu=1.-smoothstep(.0,.045,abs(q.x)-.035*sqrt(clamp(1.-abs(q.y)*2.9,0.,1.)+1e-4)+.01);
  vec3 in3=mix(vec3(.05,.09,.16),vec3(.36,.6,.95)*(.5+.8*smoothstep(.12,.36,r)),ir); in3*=mix(1.,.04,pu*ir);
  s.col=mix(in3,s.col,ln); s.metal=ln; s.rough=mix(.12,.24,ln); s.emit+=vec3(.62,.76,1.)*ln*(.5+.6*uEye)+vec3(.5,.74,1.)*ins*(1.-ln)*uEye*(.35+2.6*ir*(1.-pu)+1.2*exp(-r*r*14.)*(1.-pu)); s.a=max(ln,ins*smoothstep(0.,.06,uO)); s.rim=0.;` });

export function makeErlang(stage) {
  const d = splitFingers(decodeMesh(bytes)), J = d.joints, H = 2.05, { u: hd, cy, eye3: e } = d.meta, st = { chestP: [0, 1.46, .16] };
  const h = (x, y, z) => [x * hd, cy + y * hd, z * hd + .008];
  const skin = K.skinMat({ ...st, color: 0xf6eff1, lip: 0x7d4a5a, hair: 0x101117, sss: 0x341c26, rim: .6 });
  const metal = (o = {}) => K.metalMat({ ...st, color: SILVER, trim: TRIM, inlay: AZURE, rough: .38, wear: .6, mottle: .15, ...o });
  const armor = metal(), lame = metal({ etch: 'lin', freq: 26, rough: .34 }), scale = metal({ color: 0x8f9cab, etch: 'lin', freq: 42, rough: .36 }), boot = metal({ inlay: 0x10141d, inlayRough: .5 }), eye = K.eyeMat({ iris: 0x2a3c58, r: .52, pupil: .28, sclera: 0xe4e2e2, scleraRim: [.86, .74, .78], spark: .8 }), eye3 = eye3Mat();
  const robe = K.clothMat({ ...st, color: 0x20304a, trim: 0xb9c4d2, gold: 0xc9d2dc, pat: K.PAT.gui, freq: 16, gilt: .12, silk: .6 }), white = K.clothMat({ ...st, color: 0xdfe3e8, silk: .4 }), apron = K.clothMat({ ...st, color: AZURE, trim: 0xd5dbe2, gold: 0xd9e0e8, pat: K.PAT.yun, freq: 9, gilt: .55, silk: .9 });
  const hair = K.hairMat({ ...st, color: 0x0c0d12, tip: 0x1a1d28, gloss: .75, sss: 0x0a0c12, rim: 1.1, bake: true }), tail = K.hairMat({ ...st, color: 0x0c0d12, tip: 0x20242f, gloss: .75, sss: 0x0a0c12, rim: 1.1, rest: true });
  const lockM = K.hairMat({ ...st, color: 0x0c0d12, tip: 0x181b24, gloss: .6, sss: 0x0a0c12, rim: .35, bake: true });
  const cape = K.clothMat({ ...st, color: INK, silk: .85, pat: K.PAT.yun, freq: 5, bake: false, rest: true, rim: 1.3 }), skirt = K.clothMat({ ...st, color: 0x1a2740, silk: .7, pat: K.PAT.none, bake: false, rest: true }), rib = K.gauzeMat({ ...st, color: 0xcfd8e2, gold: 0x8fa3b8, sss: 0x5a6a80, rest: true, alpha: .96 });
  const gem = K.jadeMat({ color: 0xa8d4ff, sss: 0x4a7ab0, rough: .12, glow: .25 }), teeth = K.mouthMat(0xd2d6dc);
  const { dao, ...geos } = d.geos, dg = new THREE.Group(); dg.add(mesh(dao, metal({ inlay: 0x182a44, rough: .24, wear: .9 }), { cull: false })); dg.userData.len = d.meta.dao;
  const tubeR = (k) => (u) => k * (1 - .15 * u) * Math.sqrt(Math.max(.002, 1 - Math.pow(u, 5))) * (0.75 + .45 * Math.sin(Math.PI * Math.min(1, u * 1.15 + .12)));
  const pony = (x, z, L, k) => ({ bone: 'head', pts: [h(x * .3, .55, -.2), h(x * .6, .6, -.42), h(x * 1.1, .3, -.66), h(x * 1.6, -.35 * L, -.74 + z), h(x * 2, -1.15 * L, -.7 + z), h(x * 2.2, -2.05 * L, -.62 + z)], n: 13, kind: 'tube', sides: 7, r: tubeR(k), stiff: [22, 5], gravity: .5, drag: 1.4, flutter: .4, pad: .03, mat: tail });
  // 鬓边长绺：一侧两缕，左长右短。只跟胸甲碰撞：跟头碰会被撑离脸侧。根在耳前；几乎不受重力、弹簧很硬，等于一直顺着脸侧：5-7 深弯腰时才不会垂下来横在脸颊上
  const lockS = K.hairMat({ ...st, color: 0x0c0d12, tip: 0x181b24, gloss: .6, sss: 0x0a0c12, rim: .35, rest: true }), side = (m, L, k, dz) => ({ bone: 'head', pts: [h(m * .29, .17, .075 + dz), h(m * .33, .03, .088 + dz), h(m * .326, -.14, .075 + dz), h(m * .3, -.34 * L, .088 + dz), h(m * .306, -.62 * L, .1 + dz)], n: 10, kind: 'tube', sides: 6, r: (u) => k * (.45 + 1.1 * Math.sin(Math.PI * Math.min(1, u * .75 + .1))) * Math.sqrt(Math.max(.006, 1 - Math.pow(u, 4))), stiff: [60, 34], gravity: .05, drag: .9, flutter: .25, pad: .02, skip: ['head', 'neck', 'armL', 'armR', 'foreL', 'foreR', 'spine', 'hips'], mat: lockS });
  const ribbon = (m) => ({ bone: 'head', pts: [h(m * .3, .36, -.2), h(m * .42, .3, -.5), h(m * .5, -.2, -.8), h(m * .62, -1.1, -.95), h(m * .7, -2.1, -.9)], n: 13, kind: 'ribbon', width: (u) => .03 + .012 * u, stiff: [12, 2.4], gravity: .5, drag: 3, flutter: .9, mat: rib });
  const ink = K.hairMat({ color: 0x0b0b10, gloss: .3, rim: .1, sss: 0 }), browM = K.hairMat({ color: 0x2a1e1b, tip: 0x33251f, gloss: .15, rim: 0, sss: 0 }); // 眉不吃轮廓光：侧脸上一道带白边的黑弧会被看成一缕头发
  const w = new Actor(stage, {
    ...d, name: 'erlang', geos, height: H, headH: hd, seed: 21,
    mats: { default: armor, head: skin, hands: skin, eyeL: eye, eyeR: eye, eye3, lash: ink, brows: browM, teethU: teeth, teethD: teeth, tongue: K.mouthMat(), hair, locks: lockM, crown: armor, mount: armor, wing: armor, gem, under: white, robe, cuirass: armor, belly: scale, belt: armor, tasset: lame, apron, pauldron: armor, bracer: armor, boots: boot },
    parts: { lash: { cast: false }, brows: { cast: false }, locks: { cast: false }, eyeL: { cast: false }, eyeR: { cast: false }, eye3: { cast: false, order: 3 } },
    face: { lidClose: 37, lidCloseD: 5, brow: 11, jaw: 13 }, body: { chest: .088, spine: .072, hips: .082, arm: .036, fore: .03, leg: .037, shin: .041 },
    sockets: { eye3: { bone: 'head', pos: [e.c[0], e.c[1], e.c[2] + .004] } },
    props: { dao: dg },
    strands: { ponyA: pony(0, 0, 1, .036), ponyB: pony(.055, .03, .9, .026), ponyC: pony(-.06, .02, .84, .026), ribL: ribbon(1), ribR: ribbon(-1), lockL: side(1, 1, .0036, 0), lockL2: side(1, .78, .0025, -.028), lockR: side(-1, .86, .0036, 0), lockR2: side(-1, .66, .0025, -.028) },
    cloths: {
      cape: { nu: 21, nv: 17, bone: 'chest', at: (a, v) => { const X = a * 2 - 1, ax = Math.abs(X), wd = lerp(.205, .5, Math.pow(v, .75)); return [X * wd, lerp(1.735 - .055 * ax * ax, .07, v), -.085 - .06 * (1 - ax * ax) * (1 - v) - .02 * Math.sin(Math.PI * v) - .13 * v + .1 * ax * ax * v + Math.cos(a * Math.PI * 10) * (.006 + .034 * v)]; }, hold: [6, .4], gravity: 1, drag: 1.7, pad: .03, bend: .2, skip: ['foreL', 'foreR', 'head', 'armL', 'armR'], mat: cape },
      skirt: { nu: 36, nv: 9, wrap: true, at: (a, v) => { const q = a * Math.PI * 2, r = lerp(.13, .25, Math.pow(v, .85)) + .014 * v * Math.cos(q * 11); return [Math.sin(q) * r, 1.115 - .8 * v, Math.cos(q) * r * .88 - .006]; }, bone: (a, v) => { const x = Math.sin(a * Math.PI * 2), k = .6 * v; return [['hips', 1 - k], ['legL', k * (.5 + .5 * x)], ['legR', k * (.5 - .5 * x)]]; }, hold: [26, 7], gravity: .8, drag: 1.1, pad: .006, skip: ['chest', 'spine', 'hips', 'armL', 'armR', 'foreL', 'foreR', 'head'], mat: skirt },
    },
    // 眼皮平时就垂着四成（见 reset）。每种神态都写明 lid，导演叠别的表情时才不会忽然瞪圆
    moods: {
      平静: { lid: .42, brow: .16 }, 冷: { lid: .42, brow: -.12, browIn: -.04, smile: -.08 }, 审视: { lid: .28, brow: -.32, browIn: -.12, squint: .16, smile: -.06 }, 不屑: { lid: .56, brow: .12, smile: -.22 }, 不耐烦: { lid: .52, brow: -.5, browIn: -.3, squint: .12, smile: -.4 },
      认真: { lid: .06, brow: -.55, browIn: -.25, smile: -.1 }, 怒: { lid: 0, brow: -.95, browIn: -.4, squint: .3, smile: -.4 }, 若有所思: { lid: .5, brow: .2, browIn: .25, smile: -.02 }, 淡笑: { lid: .44, brow: .12, smile: .4, squint: .12 },
      软: { lid: .36, brow: .32, browIn: .34, smile: .16 }, 听见: { lid: .12, brow: .18, browIn: .05, wide: .1, smile: 0 },
    },
  });
  // 不笑的时候两边嘴角是平的（以前左高右低，仰拍里成了撇嘴）；笑起来才稍稍偏向他自己的左边。引擎的嘴角左右对称，这里在解算完五官以后再挪一点
  const F0 = w.faceUp.bind(w), iH = INDEX.head, q3 = new THREE.Quaternion(), v3 = new THREE.Vector3(); w.faceUp = (...a) => { F0(...a); const sm = w.S[CH.expr + 5]; for (const [b, k] of [['mouthL', -.0025 + .02 * Math.max(0, sm)], ['mouthR', .001 - .004 * Math.max(0, sm)]]) { const P = w.pos[INDEX[b]], Q = w.rot[iH]; v3.set(b === 'mouthL' ? k * .35 : 0, k, -k * .2).multiplyScalar(hd).applyQuaternion(q3.set(Q[0], Q[1], Q[2], Q[3])); P[0] += v3.x; P[1] += v3.y; P[2] += v3.z; } };
  // —— 天眼：冷光从竖缝里透出来
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), fx({ side: THREE.DoubleSide, fs: 'vec2 q=vUv*2.-1.; float r=length(q*vec2(2.2,1.)); float e=1.-smoothstep(.6,1.,length(q)); col=vec3(.5,.74,1.)*(exp(-r*4.2)*.9+exp(-abs(q.x)*46.)*exp(-abs(q.y)*6.)*1.2+exp(-abs(q.y)*60.)*exp(-abs(q.x)*5.)*.5)*e; a=1.;' }));
  halo.scale.set(hd * .8, hd * 1.05, 1); halo.position.set(e.c[0], e.c[1], e.c[2] + .012); halo.renderOrder = 12; w.attach('head', halo);
  const e3u = eye3.userData.u; w.k3 = 0;
  /** 睁天眼：k 0 闭（一道极细的银线）..1 全睁；glow 光强倍率 */
  w.eye3 = (k = 1, glow = 1) => { k = clamp(k); w.k3 = k; e3u.uO.value = k; e3u.uEye.value = smooth(k * 2) * glow; halo.visible = k * glow > .004; halo.material.uniforms.uK.value = smooth(k * 1.6) * glow * .6; return w; };
  // 开口的幅度：他嘴薄、下颌又窄，照通用的张法远看等于没张。只放大“说话”，不动神态表里的 open
  const L0 = w.lips.bind(w); w.lips = (open, round = 0, wide = 0) => L0(Math.min(.78, open * 1.55), Math.min(1, round * 1.15), Math.min(1.6, wide * 1.6));
  for (const k of ['cuirass', 'pauldron', 'belt']) w.parts[k].userData.lod = false; // 硬甲不减面：平面与棱一减，明暗就碎成三角
  fixStrands(w); for (const k of ['lockL', 'lockL2', 'lockR', 'lockR2']) w.strands[k].mesh.castShadow = false; // 细发丝的影子落在脸上像划痕
  const all = [...Object.keys(w.parts), ...Object.keys(w.strands), ...Object.keys(w.cloths)]; w.def.looks = { 披挂: all, 卸披风: all.filter((k) => k !== 'cape') };
  const R0 = w.reset.bind(w); w.reset = () => { R0(); w.expr({ lid: .42, brow: .16 }); w.eye3(0); return w; }; w.eye3(0);
  /** 一指抵物：side 手，p 世界点（指尖停在这里），k 权重；手臂伸直、食指立起 */
  w.poke = (side, p, k = 1) => { const q = w.pt(p).clone(), s = w.w.p, dx = new THREE.Vector3(q.x - s.x, 0, q.z - s.z).normalize(); q.addScaledVector(dx, -.215); return w.arm(side, { p: q, space: 'world', pole: [.5, -1, -.1], fingers: [0, .06, 1], palm: [0, -1, .06], hand: 'point' }, k); };
  /** 背手：另一只手收在腰后 */
  w.handBehind = (side, k = 1) => w.arm(side, { p: [-.12, -.62, -.34], pole: [1, -.15, -.75], fingers: [-.8, .1, -.25], palm: [0, .1, -1], hand: 'fist' }, k);
  return w;
}
const tail2 = (m) => m;
/** 雕刻时按最近的骨头绑权重，中指被算到了食指名下：一伸食指就变成两根。按手指的左右位置重新分：食指归食指，其余三指归三指；指节以远的部分跟末节走，弯得下去 */
function splitFingers(d) {
  const g = d.geos.hands; if (g.userData.split) return d; g.userData.split = true; const { position: P, skinIndex: I, skinWeight: W } = g.attributes, J = d.joints, side = new Int8Array(P.count);   // side：1 食指 2 其余三指（只记手指根以外的部分）
  for (const s of 'LR') { const m = s === 'L' ? 1 : -1, B = (n) => INDEX[n.replace('#', s)], [i1, i2, f1, f2] = [B('index#1'), B('index#2'), B('fing#1'), B('fing#2')], a = J['hand' + s], b = J['fing' + s + '1'], u = b.map((x, q) => x - a[q]), L = Math.hypot(...u), k = Math.hypot(...J['fing' + s + '2'].map((x, q) => x - b[q]));
    for (let i = 0; i < P.count; i++) { if (P.getX(i) * m < 0) continue; const z = P.getZ(i), al = ((P.getX(i) - b[0]) * u[0] + (P.getY(i) - b[1]) * u[1] + (z - b[2]) * u[2]) / L, idx = z > 0.054, w = [0, 1, 2, 3].map((c) => [I.getComponent(i, c), W.getComponent(i, c)]); let q = 0; const o = []; for (const [n, v] of w) if (n === i1 || n === i2 || n === f1 || n === f2) q += v; else if (v > 0) o.push([n, v]); if (q <= 0.001) continue; if (al > -0.004) side[i] = idx ? 1 : 2;
      const t = clamp((al - k + 0.012) / 0.024), e = t * t * (3 - 2 * t); o.push([idx ? i1 : f1, q * (1 - e)], [idx ? i2 : f2, q * e]); o.sort((x, y) => y[1] - x[1]); const r = o.slice(0, 4), S = r.reduce((x, y) => x + y[1], 0); for (let c = 0; c < 4; c++) { I.setComponent(i, c, r[c]?.[0] ?? 0); W.setComponent(i, c, (r[c]?.[1] ?? 0) / S); } } }
  // 两指之间在雕刻时是连着的，一分开会扯出一片膜：跨两指的三角面整片归多数那一指，另一指的顶点另复制一份、权重抄多数方的
  const X = g.index.array, add = []; let nx = P.count; const ix = Array.from(X);
  for (let f = 0; f < ix.length; f += 3) { const t = [ix[f], ix[f + 1], ix[f + 2]], k = t.map((v) => side[v]); if (!k.includes(1) || !k.includes(2)) continue; const maj = k.filter((x) => x === 1).length >= 2 ? 1 : 2, src = t[k.indexOf(maj)]; for (let c = 0; c < 3; c++) if (k[c] && k[c] !== maj) { add.push([t[c], src]); ix[f + c] = nx++; } }
  if (add.length) { for (const [name, a] of Object.entries(g.attributes)) { const n = a.itemSize, o = new a.array.constructor(nx * n); o.set(a.array.subarray(0, P.count * n)); add.forEach(([v, src], i) => { const from = name === 'skinIndex' || name === 'skinWeight' ? src : v; for (let c = 0; c < n; c++) o[(P.count + i) * n + c] = a.array[from * n + c]; }); g.setAttribute(name, new THREE.BufferAttribute(o, n, a.normalized)); } g.setIndex(ix); }
  return d;
}

defineActor('erlang', makeErlang);
