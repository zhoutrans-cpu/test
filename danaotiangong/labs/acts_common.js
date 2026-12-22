// 导演公用件实验台：连戏表里悟空的每一种状态、挥手、笑抖。
import '../src/cast/wukong.js';
import '../src/cast/xiaohou.js';
import '../src/fx/index.js';
import { wk, wave, WAVE_STOP, WUKONG, idle } from '../src/acts/common.js';
import { LIGHTS } from './cast_kit.js';
const one = (id, run) => ({ id, dur: 4, lines: [], run });
const face = (sid) => one('f' + sid, (t, u, c) => { const w = wk(c, sid).at(0, 0, 0).pose('stand').floor(0); idle(w, t); LIGHTS.hall(c); const e = w.point('eye'); c.cam([e.x + 0.5, e.y + 0.02, e.z + 1.5], [e.x, e.y - 0.12, e.z - 0.1], 24); });
const waving = (sid) => one('w' + sid, (t, u, c) => { const w = wk(c, sid).at(0, 0, 0).pose('stand').floor(0).mood(sid === '6-1' ? '大笑' : '得意'); wave(w, { a: Math.sin((t - 1) * 5) }); LIGHTS.hall(c); c.cam([-0.62, 1.02, 4.35], [-0.10, 1.22, 0], 19); });
export default { shots: [...Object.keys(WUKONG).filter((k) => ['0-4', '1-1', '3-2', '4-3', '4-5', '5-8', '5-9', '7-1', '7-3', '8-4'].includes(k)).map(face), waving('6-1'), waving('8-7'),
  ...[['a', 0.12, 0.3], ['b', 0.25, 0.5], ['c', 0.4, 0.7], ['d', 0.5, 1], ['e', 0.8, 1]].map(([n, a, b]) => one('e' + n, (t, u, c) => { const w = wk(c, '5-10').at(0, 0, 0).pose('stand').floor(0).mood('得意').u('uEye', a).u('uCore', b); LIGHTS.hall(c); const e = w.point('eye'); c.cam([e.x + 0.28, e.y + 0.02, e.z + 0.95], [e.x, e.y - 0.05, e.z - 0.1], 24); })),
  one('stop', (t, u, c) => { const w = wk(c, '6-1').at(0, 0, 0).pose('stand').floor(0).mood('愣'); wave(w, { a: WAVE_STOP }); LIGHTS.hall(c); c.cam([-0.62, 1.02, 4.35], [-0.10, 1.22, 0], 19); }),
  one('full', (t, u, c) => { [['1-1', -1.5], ['3-2', -0.5], ['5-10', 0.5], ['8-4', 1.5]].forEach(([id, x], i) => { wk(c, id, i).at(x, 0, 0).pose('stand').floor(0).mood('得意').face(10); }); LIGHTS.day(c); c.cam([0, 0.9, 7.2], [0, 0.86, 0], 17); }),
  one('duo', (t, u, c) => { const w = wk(c, '1-1').at(-0.42, -0.62, 0).face(12).pose('stand').mood('平静').gaze([0.3, 0.9, 4]), x = c.actor('xiaohou').at(0.36, 0, 0.1).face(-14).pose('stand').mood('好奇').gaze([0, 0.9, 4]); LIGHTS.day(c); c.cam([0, 0.76, 2.9], [0, 0.66, 0], 19); void x; void w; }),
  one('duo2', (t, u, c) => { const w = wk(c, '1-1').at(-0.42, -0.62, 0).face(38).pose('stand').mood('坏笑').gaze([0.6, 0.6, 0.4]), x = c.actor('xiaohou').at(0.36, 0, 0.1).face(-50).pose('stand').mood('盼').gaze([-0.4, 0.75, 0]); LIGHTS.day(c); c.cam([0, 0.76, 2.9], [0, 0.66, 0], 19); void x; void w; }),
] };
