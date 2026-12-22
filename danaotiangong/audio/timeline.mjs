// 全片时间表导出：给作曲、音效、混音用。所有绝对时间都从 src/script.js 算出来，谁也不许在别处写死秒数。
// 用法: node danaotiangong/audio/timeline.mjs 输出.json
// { total, acts:[{id,no,name,t}], shots:{ "3-1": { t 起点, dur, end, lines:[{who,text,t 绝对,at 镜内,dur,end}] } }, order:["0-1",…], cues:[…src 各幕导演写的声音点，已换算成绝对秒 abs…] }
import { build } from 'esbuild'; import { existsSync, readdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { tmpdir } from 'node:os'; import { fileURLToPath, pathToFileURL } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), tmp = join(tmpdir(), `dntg-tl-${process.pid}.mjs`), r3 = (x) => Math.round(x * 1000) / 1000;
await build({ entryPoints: [join(here, '../src/script.js')], bundle: true, format: 'esm', outfile: tmp, logLevel: 'error' });
const { SHOTS, ACTS } = await import(pathToFileURL(tmp).href); rmSync(tmp);
let T = 0; const shots = {}, order = [], acts = [], cues = [];
for (const s of SHOTS) {
  if (!acts.some((a) => a.id === s.act)) { const a = ACTS.find((x) => x.id === s.act); acts.push({ id: a.id, no: a.no, name: a.name, t: r3(T) }); }
  shots[s.id] = { t: r3(T), dur: s.dur, end: r3(T + s.dur), lines: s.lines.map((l) => ({ who: l.who, text: l.text, t: r3(T + l.at), at: l.at, dur: r3(l.dur), end: r3(T + l.at + l.dur) })) }; order.push(s.id); T += s.dur;
}
const dir = join(here, 'cues'); // 每位导演一个文件：act0.json act5a.json …
for (const f of existsSync(dir) ? readdirSync(dir).filter((x) => x.endsWith('.json')).sort() : []) for (const q of JSON.parse(readFileSync(join(dir, f), 'utf8'))) { const s = shots[q.s]; if (!s) { console.error('没有这个镜头', f, q); continue; } cues.push({ ...q, abs: r3(s.t + q.t) }); }
cues.sort((a, b) => a.abs - b.abs);
writeFileSync(process.argv[2], JSON.stringify({ total: r3(T), acts, order, shots, cues }, null, 1)); console.log(`总长 ${(T / 60) | 0}:${(T % 60).toFixed(1).padStart(4, '0')}　${order.length} 镜　声音点 ${cues.length} → ${process.argv[2]}`);
