// 时间表体检：台词有没有互相压住、有没有说出镜头外；报全片总长、字数、各段镜头数与秒数。
// 用法: node danaotiangong/tools/timing.mjs
import { SHOTS, ACTS } from '../src/script.js';
let total = 0, chars = 0; const act = {};
for (const s of SHOTS) {
  let last = 0;
  for (const l of s.lines) {
    if (l.at < last - .01) console.log('重叠', s.id, l.text, l.at, last.toFixed(2));
    last = l.at + l.dur + .12; chars += l.text.replace(/[^\u4e00-\u9fff]/g, '').length;
  }
  if (last > s.dur + .1) console.log('超出', s.id, last.toFixed(2), s.dur);
  const a = act[s.act] ??= { n: 0, d: 0 }; a.n++; a.d += s.dur; total += s.dur;
}
console.log(`总长 ${total / 60 | 0}:${(total % 60).toFixed(1).padStart(4, '0')}　镜头 ${SHOTS.length}　台词 ${chars} 字`);
for (const a of ACTS) console.log(a.no, a.name, `${act[a.id].n} 镜`, `${act[a.id].d.toFixed(1)} 秒`);
