// 悟空的脸·乙：换头版演员。身体、披挂、本事都用 wukong.js 的，这里只给头部网格与皮毛、眼睛、须发、神态的参数。
import { defineActor } from '../engine/registry.js';
import { makeWukong } from './wukong.js';
import head from '../assets/mesh/wk_b.bin';

defineActor('wkB', (stage) => makeWukong(stage, {
  head,
  skin: {},      // 盖掉 bodyMat 的 color pale skin blush …
  eye: {},       // 盖掉 eyeMat 的 iris r pupil sclera …
  lid: {}, brow: {}, tuft: {},
  // headFur: [0.02, 700, { clump: 0.35 }],
  moods: {},     // 盖掉同名神态
  // headK: 1.13,
}));
