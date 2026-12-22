// 悟空定稿脸的考场（与三个备选同一套镜头，另加十六种神态的全表）。登记名 wkD。
import { defineActor } from '../src/engine/registry.js';
import { makeWukong } from '../src/cast/wukong.js';
import { FACE_D } from '../src/cast/wk_d.js';
import { faceLab } from './wkface.js';
defineActor('wkD', (stage) => { const w = makeWukong(stage, FACE_D); return w.faceRig ? w : FACE_D.rig(w); });
export default faceLab('wkD');
