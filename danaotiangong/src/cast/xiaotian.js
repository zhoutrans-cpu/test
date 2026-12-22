// 哮天犬：黑亮、修长、坐得端正。基本不动，只转一下头，耳尖一动，眼里一点冷光。
import { defineActor } from '../engine/registry.js';
import { decodeMesh } from '../lib/meshbin.js';
import bytes from '../assets/mesh/xiaotian.bin';
import * as K from './kit.js';
import { Quad, QPOSES, QGAITS } from './quad.js';
import { coatMat } from './_coat.js';

defineActor('xiaotian', (stage) => {
  const d = decodeMesh(bytes), coat = coatMat({ color: 0x15171d, shade: 0x050608, bare: 0x0d0c0f, sheen: 0x5a6c8c, gloss: 0.95, rough: 0.42, rim: 1.8, sss: 0x04060a }), lid = K.lidMat({ color: 0x101116, line: 0x020203, sss: 0x020204 }), eye = K.eyeMat({ iris: 0xa8c4d8, r: 0.8, pupil: 0.34, sclera: 0x6c7078, scleraRim: [0.5, 0.5, 0.55] });
  const w = new Quad(stage, {
    ...d, name: 'xiaotian', height: 1.25, headH: d.meta.headH, eyeYaw: d.meta.eyeYaw, seed: 3, breath: 0.01, legK: { F: [0.55, 0.9], H: [1, 1.05] }, defaultLook: 'full', tail: { lift: -52, curl: 8 },
    mats: { default: coat, eyeL: eye, eyeR: eye, lidUL: lid, lidUR: lid, lidDL: lid, lidDR: lid, collar: K.metalMat({ color: 0xaab4c0, inlay: 0x9fc0c8, inlayRough: 0.15, rough: 0.28 }) }, looks: { full: ['tail', ...Object.keys(d.geos)] }, face: { lidClose: 52, lidCloseD: 18, brow: 8, jaw: 24, eyeMax: 20 },
    strands: { tail: { bones: [1, 2, 3, 4, 5, 6, 7, 8].map((i) => 'tail' + i), stiff: [22, 8], gravity: 0.4 } }, gaze: { yaw: 85, pitch: 40, head: 0.85 },
    moods: { 冷: { lid: 0.2, brow: -0.35, browIn: -0.4, ears: { fwd: 0.35 } }, 警觉: { lid: 0, wide: 0.25, brow: -0.2, ears: { fwd: 0.8 } }, 凶: { lid: 0.12, brow: -0.8, browIn: -0.7, open: 0.35, ears: { fwd: -0.5 } }, 松: { lid: 0.35, ears: { fwd: -0.2, droop: 0.12 } } },
    poses: {
      sit: { ...QPOSES.square, hips: [0, -0.54, 0], lean: [-63, 0, 0], neck: [32, 0, 0], head: [30, 0, 0], F: { p: [0, 0, 0.0] }, H: { fk: [-8, 94, -94, 71, 12] }, tail: { lift: -6, curl: 8, side: 42 } },
      lie: { ...QPOSES.square, hips: [0, -0.68, 0], lean: [-14, 0, 0], neck: [0, 0, 0], head: [12, 0, 0], F: { fk: [22, -88, 0, 76, 2] }, H: { fk: [-46, 88, -98, 68, 14] }, tail: { lift: -8, curl: 6, side: 30 } },
    }, gaits: { walk: { ...QGAITS.walk, stride: 1.6, lift: 0.11 }, trot: { ...QGAITS.trot, stride: 2.4 }, gallop: { ...QGAITS.gallop, stride: 5.6, spine: 26 } },
  });
  /** 坐着缓缓转头：k 0 正前 … ±1 朝左右约 70 度，耳朵先转半拍 */
  w.lookSide = (k) => { w.head({ yaw: 70 * k, pitch: -2, roll: -3 * k }); return w.ears({ fwd: 0.3, turn: 18 * Math.abs(k) }, k > 0 ? 'L' : 'R'); };
  /** 眼里的冷光 0..1 */
  w.coldEye = (k) => w.u('uEye', k * 0.55);
  w.reset(); return w;
});
