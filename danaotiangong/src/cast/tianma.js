// 天马：马形的彗星。冰蓝半透明的身子，光从胸膛里流出来；鬃与尾是流动的光。尾巴平时编成辫子、打着蝴蝶结，扯开就炸成十丈光尾。
import * as THREE from 'three';
import { defineActor } from '../engine/registry.js';
import { decodeMesh } from '../lib/meshbin.js';
import { clamp, smooth, hash } from '../lib/util.js';
import bytes from '../assets/mesh/tianma.bin';
import * as K from './kit.js';
import { Quad } from './quad.js';
import { iceMat, LightHair, depthTwin } from './_ice.js';

const _f = new THREE.Vector3();
defineActor('tianma', (stage) => {
  const d = decodeMesh(bytes), J = d.joints, M = d.meta, core = [...M.core, 0.62];
  const body = iceMat({ body: true, color: 0x3f78cc, ice: 0xb4e0ff, deep: 0x2a72f0, glow: 0.8, vein: [2.6, 0.55], core, alpha: 0.42, rough: 0.62, rim: 1.4, fres: 1.15 }), hoof = iceMat({ color: 0xbfe0ff, glow: 0.9, rough: 0.2, core: [0, 0, 0, 2] }), lid = iceMat({ color: 0x14244c, bare: 0x86b4ee, glow: 0.4, thick: 0.4, alpha: 0.999 }), hair = iceMat({ color: 0xcfe8ff, ice: 0xe2f4ff, deep: 0x4f98f0, glow: 0.9, rough: 0.4, core: [0, 1, -1, 1.2] }), eye = K.eyeMat({ iris: 0x8fd0ff, r: 0.92, pupil: 0.5, sclera: 0xbcd4f0, scleraRim: [0.5, 0.7, 1] });
  eye.transparent = true; const base = ['tail', 'pre', 'body', 'hooves', 'eyeL', 'eyeR', 'lidUL', 'lidUR', 'lidDL', 'lidDR'];
  const w = new Quad(stage, {
    joints: J, name: 'tianma', height: 2.35, headH: M.headH, eyeYaw: M.eyeYaw, breath: 0.012, glowAt: ['chest', [0, 1.2, 0.1]], geos: { pre: depthTwin(d.geos.body), ...d.geos }, parts: { body: { order: 2 }, pre: { order: 1 }, eyeL: { order: 1.5 }, eyeR: { order: 1.5 }, lidUL: { order: 1.6 }, lidUR: { order: 1.6 }, lidDL: { order: 1.6 }, lidDR: { order: 1.6 } },
    mats: { body, hooves: hoof, braid: hair, bow: K.clothMat({ color: 0x1f5f8b, trim: 0xefe6d2, silk: 0.9 }), eyeL: eye, eyeR: eye, lidUL: lid, lidUR: lid, lidDL: lid, lidDR: lid }, face: { lidClose: 64, lidCloseD: 16, brow: 8, jaw: 16, eyeMax: 14, smile: 0.03 },
    strands: { tail: { bones: [1, 2, 3, 4, 5, 6, 7, 8].map((i) => 'tail' + i), stiff: [16, 6], gravity: 0.45 } }, looks: { full: [...base, 'braid', 'bow'], bare: base }, defaultLook: 'full', tail: { lift: -52, curl: -38 },
    sockets: { bow: { bone: 'tail6' }, back: { bone: 'spine', pos: [0, 1.52, -0.1] }, crownTop: { bone: 'head', pos: M.fore } },
    moods: { 平静: { lid: 0.16 }, 木然: { lid: 0.38, brow: 0.1, ears: { fwd: -0.1, droop: 0.12 } }, 愣: { wide: 0.7, brow: 0.6, ears: { fwd: 0.9 } }, 醒: { wide: 0.45, brow: 0.3, open: 0.15, smile: 0.4, ears: { fwd: 0.8 } }, 狂喜: { wide: 0.3, open: 0.6, smile: 0.8, ears: { fwd: -0.35 } }, 惊: { wide: 1, brow: 0.8, open: 0.5, ears: { fwd: -0.7 } } },
  });
  const cr = M.crest, at = (t) => { const f = t * (cr.length - 1), i = Math.min(cr.length - 2, Math.floor(f)), k = f - i; return cr[i].map((x, q) => x + (cr[i + 1][q] - x) * k); }, L = [];
  for (let i = 0; i < 54; i++) { const t = (i + 0.5 * hash(i)) / 54, p = at(t), s = hash(i + 7) - 0.5; L.push({ bone: t < 0.36 ? 'neck' : t < 0.8 ? 'fingL1' : 'head', p: [p[0] + s * 0.05, p[1], p[2]], dir: [s * 1.3, 0.55, -0.85], len: 0.5 + 0.42 * hash(i + 3), w: 0.05 + 0.035 * hash(i + 5), k: 0.95 }); }
  for (let i = 0; i < 9; i++) { const s = hash(i + 41) - 0.5; L.push({ bone: 'head', p: [M.fore[0] + s * 0.07, M.fore[1], M.fore[2]], dir: [s * 1.1, -0.22, 0.95], len: 0.24 + 0.14 * hash(i), w: 0.03, k: 0.12 }); }
  const mane = new LightHair(w, { bones: ['neck', 'fingL1', 'head'], locks: L, int: 1.7, seg: 18, name: 'manelight' });
  const T = []; for (let i = 0; i < 46; i++) { const a = i * 2.4, r = 0.045 * Math.sqrt(hash(i + 0.3)); T.push({ bone: 'hips', p: [J.tail1[0] + Math.cos(a) * r, J.tail1[1] + Math.sin(a) * r, J.tail1[2] + 0.06], dir: [Math.cos(a) * 0.5, 0.35 + Math.sin(a) * 0.5, -0.8], len: 0.7 + 0.45 * hash(i + 9), w: 0.07 + 0.05 * hash(i + 4), k: 0.96 }); }
  for (let i = 0; i < 9; i++) { const a = i * 0.7; T.push({ bone: 'hips', p: [J.tail1[0], J.tail1[1], J.tail1[2] - 0.02], dir: [Math.cos(a) * 0.3, 0.2 + Math.sin(a) * 0.35, -0.85], len: 0.75 + 0.3 * hash(i + 60), w: 0.38, k: 0.96 }); }
  const tail = new LightHair(w, { bones: ['hips'], locks: T, int: 1.9, seg: 44, name: 'taillight' });
  // —— 专属方法
  const S = {}, reset = w.reset.bind(w), commit = w.commit.bind(w), gait = w.gait.bind(w), zero = () => Object.assign(S, { flow: 0, braid: 1, len: 1.7, amp: 1, wide: 1, vec: null });
  w.reset = () => { zero(); reset(); mane.reset(); tail.reset(); return w; };
  /** 1 编成辫子打着结 … 0 散成光尾；中间是炸开的过程。len 散开后的光尾长度（米，十丈≈30） */
  w.braid = (k, len) => { S.braid = clamp(k); if (len) S.len = len; return w; };
  /** 一句话扯开蝴蝶结：t 本镜秒数，t0 扯开的时刻，len 光尾长度。先胀一下再甩开，身子跟着亮 */
  w.unbraid = (t, t0, len = 9) => { const x = t - t0; if (x < 0) return w; S.braid = 1 - clamp(x / 0.16); const g = 1 - Math.exp(-x * 5.5) * Math.cos(x * 9); S.len = Math.max(0.3, len * g); S.amp = 1 + 1.6 * Math.exp(-x * 2.4); S.wide = 1 + 1.4 * Math.exp(-x * 3) + len * 0.05; S.flow = Math.max(S.flow, 0.75 * Math.exp(-x * 0.5)); w.u('uGlow', 0.7 + 1.1 * Math.exp(-x * 2.2)); return w; };
  w.tailLen = (m, wide) => { S.len = m; if (wide) S.wide = wide; return w; };
  /** 光鬃光尾被风带走的程度 0 静静浮着 … 1 笔直向后；dir 可给世界方向（默认身后） */
  w.flow = (k, dir) => { S.flow = k; S.vec = dir || null; return w; };
  w.gait = (n, dist, o, k = 1) => { S.flow = Math.max(S.flow, (n === 'gallop' ? 1 : n === 'trot' ? 0.6 : 0.2) * k); return gait(n, dist, o, k); };
  w.commit = () => {
    const b = S.braid, bk = w.parts.braid, on = bk.visible; hair.userData.u.uShow.value = clamp(b * 1.05); if (on) { bk.visible = b > 0.02; w.parts.bow.visible &&= b > 0.6; /* 镜头里 hide('bow') 了就别再放出来 */ }
    commit(); const y = w.w.yaw, k = S.flow, m = 0.3 + 0.75 * k; S.vec ? _f.set(...S.vec).normalize().multiplyScalar(m) : _f.set(-Math.sin(y) * m, -0.2 + 0.24 * k, -Math.cos(y) * m); mane.u.uLh.value.y = 0.9; mane.commit(_f);
    const o = smooth((1 - b) / 0.8); tail.mesh.visible = o > 0.01; const q = tail.u.uLh.value; q.x = Math.max(0.05, S.len * o); q.y = S.amp; q.z = S.wide * (0.6 + 0.5 * o); if (!S.vec) _f.y = -0.5 * (1 - k) + 0.02; tail.commit(_f);
  };
  w.maneLight = mane; w.tailLight = tail; w.headH = 0.8; w.reset(); return w;
});
