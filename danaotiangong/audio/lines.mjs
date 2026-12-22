// 剧本 → 配音清单：读 src/script.js 的台词，并上 audio/direction.json 里的导演提示，写出 voice.py 要的 lines.json。
// 用法: node danaotiangong/audio/lines.mjs 输出.json
import { build } from 'esbuild'; import { readFileSync, writeFileSync, rmSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { tmpdir } from 'node:os'; import { fileURLToPath, pathToFileURL } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), tmp = join(tmpdir(), `dntg-script-${process.pid}.mjs`);
await build({ entryPoints: [join(here, '../src/script.js')], bundle: true, format: 'esm', outfile: tmp, logLevel: 'error' });
const { SHOTS } = await import(pathToFileURL(tmp).href); rmSync(tmp);
const D = JSON.parse(readFileSync(join(here, 'direction.json'), 'utf8')), out = [];
for (const s of SHOTS) s.lines.forEach((l, i) => { const id = `${s.id}/${i}`; out.push({ id, who: l.who, text: l.text, ...(D[id] || {}) }); });
writeFileSync(process.argv[2], JSON.stringify(out, null, 1)); console.log(out.length + ' 句 → ' + process.argv[2]);
