// 临时：把定稿脸顶到“wukong”的名下，跑总验收台的全部镜头（换进正片之前的总排练）
import lab from './c_wukong.js';
import { defineActor } from '../src/engine/registry.js';
import { makeWukong } from '../src/cast/wukong.js';
import { FACE_D } from '../src/cast/wk_d.js';
defineActor('wukong', (stage) => { const w = makeWukong(stage, FACE_D); return w.faceRig ? w : FACE_D.rig(w); });
export default lab;
