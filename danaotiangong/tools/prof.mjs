// 绘制量体检：不真画、不编译着色器，只数每一遍（阴影 / 倒影 / 主画面 / 后期）各画了多少，按物件排出最贵的。几秒就能数完一座布景，整片一两分钟。
//   node danaotiangong/tools/prof.mjs --lab s_lingxiao [3-1@2 5-11 …] [--q high] [--top 12] [--n 5 每镜均匀取几个时刻，报最重的一个]
//   node danaotiangong/tools/prof.mjs [镜号…]                 正片（来自 src/acts/index.js），不写镜号就是全片
//   --json 文件    把表存下来    --prog 文件  顺便统计有多少种不同的着色程序（按源码去重）    --time 列出每镜第一次搭建的耗时
import { build } from 'esbuild'; import { createRequire } from 'node:module'; import { mkdirSync, writeFileSync, rmSync, readFileSync, unlinkSync, openSync, closeSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join, dirname, resolve } from 'node:path'; import { fileURLToPath } from 'node:url';
import { ARGS, listen } from './shot-run.mjs';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..'), av = process.argv.slice(2), opt = {}, ids = [];
for (let i = 0; i < av.length; i++) { const a = av[i]; if (a === '--time' || a === '--mem') opt[a.slice(2)] = true; else if (a.startsWith('--')) opt[a.slice(2)] = av[++i]; else ids.push(a); }
const q = opt.q || 'high', top = +(opt.top ?? (ids.length && ids.length < 9 ? 14 : 0)), N = +(opt.n || 3), w = +(opt.w || 1600), h = Math.round(w / 2.2), work = join(tmpdir(), 'dntg-prof-' + process.pid); mkdirSync(work, { recursive: true });
const P = (f) => JSON.stringify(join(root, f));
const entry = (opt.lab ? `import lab from ${P('labs/' + opt.lab + '.js')}; const shots = lab.shots, more = lab;` : `import { SHOTS } from ${P('src/script.js')}; import { RUNS, EXTRAS } from ${P('src/acts/index.js')}; const shots = SHOTS.map((s) => ({ ...s, run: RUNS[s.id] || (() => {}) })), more = {};`)
  + `import { boot } from ${P('src/engine/boot.js')}; import { profInstall, lodTable } from ${P('tools/prof-page.js')}; window.__go = boot(shots, more); profInstall(window.__go); window.__lodTable = (id) => lodTable(__film, id);`;
await build({ stdin: { contents: entry, resolveDir: root, loader: 'js' }, bundle: true, format: 'iife', outfile: join(work, 'app.js'), loader: { '.bin': 'binary', '.mp3': 'empty', '.woff2': 'empty' }, logLevel: 'error' });
writeFileSync(join(work, 'index.html'), `<!doctype html><meta charset="utf-8"><canvas id="view"></canvas><script>window.__TOOL={q:${JSON.stringify(q)}};onerror=onunhandledrejection=(e)=>{window.__fail=window.__fail||String(e.reason?.stack||e)}</script><script src="app.js"></script>`);
const { chromium } = createRequire(import.meta.url)('playwright'), b = await chromium.launch({ args: ARGS }); const M = (x) => (x / 1e4).toFixed(1) + '万';
try {
  const page = await b.newPage({ viewport: { width: w, height: h } }), S = listen(page, (s) => (/^# /.test(s) && !opt.time ? 0 : console.log(s))); await page.goto('file://' + join(work, 'index.html'));
  await page.waitForFunction('window.__film||window.__fail', null, { timeout: 60000 }); if (await page.evaluate('window.__fail')) throw new Error(await page.evaluate('window.__fail'));
  const list = await page.evaluate('__film.shots.map((s) => ({ id: s.id, dur: s.dur }))'), jobs = (ids.length ? ids : list.map((s) => s.id)).map((x) => { const [id, t] = x.split('@'), s = list.find((o) => o.id === id); if (!s) throw new Error('没有镜头 ' + id + '；有 ' + list.map((o) => o.id).join(' ')); return { id, ts: t !== undefined ? [+t] : Array.from({ length: N }, (_, i) => (s.dur * (i + 0.5)) / N) }; }), rows = [];
  console.log('镜头      时刻    合计          阴影          倒影          主画面        其余');
  for (const j of jobs) {
    const r = await page.evaluate(({ id, ts, top }) => window.__prof(id, ts, top), { ...j, top }); rows.push({ id: j.id, ...r }); const c = (k) => `${M(r.sum[k][0])}/${r.sum[k][1]}`.padEnd(13);
    console.log(`${j.id.padEnd(9)} ${r.t.toFixed(1).padEnd(6)} ${`${M(r.tri)}/${r.calls}`.padEnd(13)} ${c('shadow')} ${c('mirror')} ${c('main')} ${c('rest')}${r.err ? '  报错 ' + r.err : ''}${opt.time ? `  首次 ${r.first}ms` : ''}`);
    for (const x of r.top) console.log(`      ${M(x.tri).padStart(8)} ${String(x.calls).padStart(4)}次  ${x.pass.padEnd(7)} ${x.name}`);
  }
  if (opt.prog) { const x = await page.evaluate('window.__progs()'); console.log(`着色程序（按源码去重，不含三维库内部的）：${x.n}`); writeFileSync(opt.prog, JSON.stringify(x, null, 1)); }
  if (opt.lod) for (const id of opt.lod.split(',')) console.log(await page.evaluate((i) => window.__lodTable(i), id));
  if (opt.mem) console.log(JSON.stringify(await page.evaluate('window.__mem()'), null, 1));
  if (opt.json) writeFileSync(opt.json, JSON.stringify(rows, null, 1)); process.exitCode = S.bad ? 1 : 0;
} catch (e) { console.log('[失败]', e.message); process.exitCode = 1; } finally { await b.close(); rmSync(work, { recursive: true, force: true }); }
