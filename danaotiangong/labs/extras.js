// 片头页、片尾页的实验台。t 片头，t:l@0.4 备片进度，t:g@0.8 点开演以后第几秒，e@35 片尾
import '../src/fx/index.js';
import { runTitle, runEnd, endX } from '../src/acts/extras.js';
const set = (k, v) => { if (v === undefined) delete window[k]; else window[k] = v; };
export default { shots: [
  { id: 't', dur: 60, run(t, u, c) { set('__load'); set('__go'); runTitle(t, u, c); } },
  { id: 'load', dur: 1, preroll: 0.05, run(t, u, c) { set('__load', t); set('__go'); runTitle(3, u, c); } },
  { id: 'go', dur: 1.6, run(t, u, c) { set('__load'); set('__go', Math.max(1e-3, t)); runTitle(8 + t, u, c); } },
  { id: 'e', dur: 80, run: runEnd, endX },
  { id: 'ez', dur: 80, run(t, u, c) { runEnd(t, u, c); const x = endX(t); c.cam([x + 0.4, 2.2, 13], [x + 0.4, 1.5, 0], 24); } },
  { id: 'near', dur: 60, run(t, u, c) { set('__load'); set('__go'); runTitle(t, u, c); c.cam([-0.6, 1.1, 4.6], [0, 0.8, 0], 34); } },
  { id: 'side', dur: 60, run(t, u, c) { set('__load'); set('__go'); runTitle(t, u, c); c.cam([-5, 2.6, -5], [0, 0.4, 0], 40); } },
] };
