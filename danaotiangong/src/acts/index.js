// 正片镜头总表：{ 镜号: run }，外加片头、片尾两张“活的海报”
import a0 from './act0.js';
import a1 from './act1.js';
import a2 from './act2.js';
import a3 from './act3.js';
import a4 from './act4.js';
import a5 from './act5.js';
import a6 from './act6.js';
import a7 from './act7.js';
import a8 from './act8.js';

export const RUNS = Object.assign({}, a0, a1, a2, a3, a4, a5, a6, a7, a8);
const hold = (id, at) => (t, u, c) => RUNS[id](at + (t % 600) * 0.02, u, c);
export const EXTRAS = { title: { run: hold('8-4', 6.8), dur: 60 }, end: { run: hold('8-8', 11), dur: 60 } };
