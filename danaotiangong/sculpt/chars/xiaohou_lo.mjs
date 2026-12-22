// 群猴低模：小猴那套雕刻减到两千多面。bodyN、peltN 是给贴到镜头跟前那几只换上的细身子与毛皮（houqun.js 按远近挑）。身体一件；眼是两片贴面的小圆盖，上眼睑另做，睡着的猴能闭眼。遮罩同小猴。
import { make } from './xiaohou.mjs';
import * as S from '../lib/sdf.mjs';
import * as M from '../lib/mesh.mjs';
const { B } = M;
export default ({ fast } = {}) => {
  const k = make({ lo: true, fat: 1.12, earK: 1.12 })({ fast }), { u, cy } = k.meta, eL = k.joints.eyeL, eR = k.joints.eyeR, er = k.meta.eyeR;
  const uv = (c) => (x, y) => [(x - c[0]) / er, (y - c[1]) / er];
  return {
    H: k.H, joints: k.joints, meta: k.meta,
    parts: {
      body: { sdf: k.body, voxel: 0.0024, tris: 2130, dense: [{ at: (x, y, z) => (k.faceBox(x, y, z) || k.handBox(x, y, z) || y > cy - 0.35 * u && z > -0.56 * u ? 0 : 1), tris: 760 }], m1: k.m1, m2: k.m2, skin: { bones: B.all, over: k.over } },
      bodyN: { sdf: k.body, voxel: 0.0017, tris: 7200, dense: [{ at: k.handBox, tris: 3200 }, { at: k.faceBox, tris: 900 }], m1: k.m1, m2: k.m2, skin: { bones: B.all, over: k.over } },
      peltN: { sdf: k.body, voxel: 0.0024, tris: 3000, m1: k.furLen, m2: k.m2, skin: { bones: B.all, over: k.over }, occlude: false },
      eyeL: { sdf: k.eye.at(eL).inter(S.plane([0, 0, -1], -eL[2] + er * 0.1), 0), voxel: 0.003, tris: 84, skin: 'eyeL', uv: uv(eL), ao: false }, eyeR: { sdf: k.eye.at(eR).inter(S.plane([0, 0, -1], -eR[2] + er * 0.1), 0), voxel: 0.003, tris: 84, skin: 'eyeR', uv: uv(eR), ao: false },
      lidL: { sdf: k.side(k.lidU, 1), voxel: 0.0016, tris: 100, skin: 'lidUL', ao: false }, lidR: { sdf: k.side(k.lidU, -1), voxel: 0.0016, tris: 100, skin: 'lidUR', ao: false },
    },
  };
};
