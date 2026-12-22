// 小胖马：圆滚滚、短腿、一脸不情愿。冰蓝的光从身子里透出来，像呼吸一样一明一暗。五百年后长成大胖马（fat）。
import * as THREE from 'three';
import { defineActor } from '../engine/registry.js';
import { decodeMesh } from '../lib/meshbin.js';
import { clamp, smooth, hash } from '../lib/util.js';
import bytes from '../assets/mesh/pangma.bin';
import * as K from './kit.js';
import { Quad, QPOSES, QGAITS } from './quad.js';
import { iceMat, iceFur, LightHair } from './_ice.js';

const _f = new THREE.Vector3();
defineActor('pangma', (stage) => {
  const d = decodeMesh(bytes), J = d.joints, CORE = [0, 0.5, -0.05, 0.42], body = iceMat({ glow: 0.5, color: 0x86b2e6, core: CORE, vein: [3.2, 0.1] }), lid = iceMat({ color: 0x101c3c, bare: 0x6f9ce0, glow: 0.25, thick: 0.4 }), mane = iceMat({ color: 0xdcefff, ice: 0xe6f6ff, deep: 0x5aa0f0, glow: 0.95, rough: 0.4, thick: 1.3, core: [0, 1.1, 0.4, 0.6] }), hoof = iceMat({ color: 0x3a64a8, glow: 0.35, core: [0, 0, 0, 1], rough: 0.25, thick: 0.5 }), eye = K.eyeMat({ iris: 0x5aa6f0, r: 0.84, pupil: 0.46, sclera: 0xdce8f4, scleraRim: [0.6, 0.75, 1] });
  const { pelt, ...geos } = d.geos, f = iceFur(pelt, body, { length: 0.015, density: 330 });
  const w = new Quad(stage, {
    joints: J, name: 'pangma', height: 1.24, headH: d.meta.headH, eyeYaw: d.meta.eyeYaw, seed: 5, breath: 0.022, glowAt: ['spine', [0, 0.5, -0.05]],
    geos: { ...geos, fur: f }, mats: { body, hooves: hoof, mane, braid: mane, bow: K.clothMat({ color: 0x1f5f8b, trim: 0xefe6d2, silk: 0.9, pat: K.PAT.none }), eyeL: eye, eyeR: eye, lidUL: lid, lidUR: lid, lidDL: lid, lidDR: lid },
    face: { lidClose: 66, lidCloseD: 16, brow: 10, jaw: 16, eyeMax: 22 }, ball: { c: [0, 0.6, 0], r: [0.44, 0.47, 0.56] }, legK: { F: [0.7, 1.2], H: [1, 1.1] },
    strands: { tail: { bones: [1, 2, 3, 4, 5, 6, 7, 8].map((i) => 'tail' + i), stiff: [20, 8], gravity: 0.3 } }, defaultLook: 'loose',
    looks: { loose: ['tail', 'body', 'fur', 'hooves', 'mane', 'eyeL', 'eyeR', 'lidUL', 'lidUR', 'lidDL', 'lidDR'], braided: ['tail', 'body', 'fur', 'hooves', 'mane', 'braid', 'bow', 'eyeL', 'eyeR', 'lidUL', 'lidUR', 'lidDL', 'lidDR'] },
    sockets: { nose: { bone: 'head', pos: [0, J.mouthL[1] + 0.09, J.mouthL[2] + 0.12] }, rump: { bone: 'hips', pos: [0, 0.6, -0.62] }, belly: { bone: 'spine', pos: [0.38, 0.45, -0.05] }, bow: { bone: 'tail6' } },
    moods: { 不情愿: { lid: 0.42, brow: 0.35, browIn: -0.2, smile: -0.6, ears: { fwd: -0.25, droop: 0.55 } }, 困惑: { lid: 0.1, brow: 0.6, wide: 0.3, smile: -0.2, ears: { fwd: 0.5, droop: 0.1 } }, 疲倦: { lid: 0.62, brow: 0.45, browIn: 0.35, smile: -0.12, ears: { fwd: -0.2, droop: 0.75 } }, 温柔: { lid: 0.45, brow: 0.4, browIn: 0.2, smile: 0.5, ears: { fwd: 0.1, droop: 0.5 } }, 惊: { wide: 1, brow: 0.8, open: 0.55, ears: { fwd: 1 } }, 睡: { lid: 1, brow: 0.2, smile: 0.25, blink: false, ears: { fwd: -0.2, droop: 0.85 } }, 平静: { lid: 0.3, smile: -0.25, ears: { droop: 0.25 } } },
    gaits: { walk: { ...QGAITS.walk, stride: 1.25, lift: 0.14, roll: 4.5, sway: 0.05, bounce: 0.02 }, trot: { ...QGAITS.trot, stride: 1.9, lift: 0.24, bounce: 0.09, crouch: 0.03, roll: 4 }, gallop: { ...QGAITS.gallop, stride: 3.2, lift: 0.3, crouch: 0.06, bounce: 0.14, pitch: 11, spine: 8, fly: 0.3 } },
    poses: {
      sit: { ...QPOSES.stand, hips: [0, -0.3, -0.05], lean: [-30, 0, 0], neck: [16, 0, 0], head: [12, 0, 0], F: { p: [0.02, 0, -0.1] }, HL: { fk: [-78, 44, -30, 60, 16] }, HR: { fk: [-78, 44, -30, 60, 16] }, tail: { lift: -10, curl: -10 } },
      lie: { ...QPOSES.stand, hips: [0, -0.42, 0], lean: [2, 0, 0], F: { fk: [-74, -8, 12, 66, 2] }, H: { fk: [-80, 44, -30, 60, 20] }, neck: [8, 0, 0], head: [6, 0, 0], tail: { lift: -20 } },
      ball: { ...QPOSES.square, spine: [32, 0, 0], neck: [56, 0, 0], head: [30, 0, 0], F: { fk: [-40, -80, 130, 30, -8] }, H: { fk: [-96, 96, -90, 50, -6] }, ears: [-40, 0, 40] },
      side: { ...QPOSES.square, lift: -0.34, flip: [0, 0, 76], spine: [10, 0, 0], neck: [10, 30, 0], head: [8, 16, 0], FL: { fk: [-34, -24, 52, 20, -4] }, FR: { fk: [-52, -16, 60, 20, -34] }, HL: { fk: [-30, 26, -22, 24, -4] }, HR: { fk: [-44, 30, -28, 24, -34] } },
    },
  });
  // 尾巴的光：散开时是一把短短的光穗；脑后几缕飘着的光丝
  const locks = []; for (let i = 0; i < 22; i++) { const a = (i / 22) * 6.283, r = 0.03 * hash(i); locks.push({ bone: 'hips', p: [J.tail1[0] + Math.cos(a) * r, J.tail1[1] + Math.sin(a) * r - 0.02, J.tail1[2] + 0.1], dir: [Math.cos(a) * 0.45, 0.25 + Math.sin(a) * 0.4, -0.75], len: 0.55 + 0.25 * hash(i + 9), w: 0.045 + 0.03 * hash(i + 4), k: 0.85 }); }
  const tail = new LightHair(w, { bones: ['hips'], locks, int: 1.4, name: 'tailLight' });
  const wl = []; for (let i = 0; i < 16; i++) { const t = i / 15, b = t > 0.5 ? 'head' : 'fingL1', A = [0, 1.16 - 0.0 * t, 0.42], y = 0.93 + t * 0.26, z = 0.13 + t * 0.32; wl.push({ bone: b, p: [(hash(i) - 0.5) * 0.09, y, z], dir: [(hash(i + 3) - 0.5) * 0.9, 0.8, -0.7], len: 0.2 + 0.14 * hash(i + 7), w: 0.022, k: 0.6 }); }
  const wisp = new LightHair(w, { bones: ['fingL1', 'head'], locks: wl, int: 1.2, name: 'wisp' });
  // —— 专属方法
  let S = { fat: 0, flow: 0, pulse: null }; const reset = w.reset.bind(w), commit = w.commit.bind(w), look = w.look.bind(w), gait = w.gait.bind(w);
  w.look = (n) => { look(n); w.loose = n !== 'braided'; return w; };
  w.reset = () => { reset(); S.fat = 0; S.flow = 0; S.pulse = null; w.fatS = null; w.glowK = 0.5; tail.reset(); wisp.reset(); return w; };
  /** 0 小胖马 … 1 五百年后的大胖马：整体长大、肚子与屁股更圆、腮更鼓 */
  w.fat = (k) => { S.fat = k; w.scale(1 + 0.62 * k); const q = (x, y, z) => [1 + x * k, 1 + y * k, 1 + z * k]; w.fatS = { spine: q(0.42, 0.24, 0.08) }; w.bone('spine', ...w.fatS.spine).bone('hips', ...q(0.36, 0.2, 0.1)).bone('chest', ...q(0.28, 0.16, 0.06)); return w; };
  /** 光随呼吸一明一暗：t 秒，base 平均亮度 0..1，amp 起伏，rate 每分钟次数。也可直接 w.u('uGlow', k) */
  w.pulse = (t, base = 0.5, amp = 0.5, rate = 14) => { const x = (t * rate) / 60 % 1, y = (x + 1) % 1, e = y < 0.42 ? smooth(y / 0.42) : 1 - smooth((y - 0.42) / 0.58); w.glowK = base * (1 - amp + amp * e * 1.6); return w.u('uGlow', w.glowK); };
  /** 鬃尾的光被风带走的程度 0..1 */
  w.flow = (k) => { S.flow = k; return w; };
  w.gait = (n, dist, o, k = 1) => { S.flow = Math.max(S.flow, (n === 'gallop' ? 1 : n === 'trot' ? 0.6 : 0.25) * k); return gait(n, dist, o, k); };
  w.commit = () => { commit(); const y = w.w.yaw, k = S.flow; _f.set(-Math.sin(y) * (0.12 + k), 0.12 - 0.5 * (1 - k) * 0.7, -Math.cos(y) * (0.12 + k)); tail.commit(_f); wisp.commit(_f.setY(0.3 + 0.1 * k)); tail.mesh.visible = !!w.loose; };
  /** 让它真的照亮四周：占用第 i 盏点光源，放在肚皮外侧，亮度跟着身上的光走 */
  w.lamp = (c, i = 0, k = 1) => { const p = w.point('spine'); c.light(i, [p.x, p.y + 0.12 * w.w.sc, p.z], 0x9fd0ff, 2.6 * k * (w.glowK ?? 0.5) * w.w.sc ** 2, 0); return w; };
  w.tailLight = tail; w.headH = 0.6; w.reset(); return w;
});
