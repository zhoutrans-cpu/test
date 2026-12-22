// 两位王者共用的零件：须发束。
import { tubeMesh, merge } from '../lib/mesh.mjs';
/** 一束束须发：roots [{ pts 控制点…, w 宽, t 厚, prof 沿长度的粗细 }] → 一个网格（uv.y 沿长度 0 根 1 梢，uv.x 每束错开，出丝不重样） */
export const locks = (list, { seg = 14, rad = 6 } = {}) => merge(list.map((q, i) => { const m = tubeMesh(q.pts, (q.prof || [0.5, 1, 0.95, 0.7, 0.35, 0.04]).map((k) => [q.w * k, q.t * k]), { seg: q.seg || seg, rad: q.rad || rad, up: q.up || [0, 0, 1], roll: q.roll || 0 }); for (let k = 0; k < m.uv.length; k += 2) m.uv[k] = m.uv[k] * 0.4 + (i * 0.37) % 1; return m; }));
