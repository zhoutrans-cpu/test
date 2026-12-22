// 截图工具：把镜头或实验台渲染成 PNG 与拼图，供肉眼检查。只打包用到的模块，多个进程之间排队，避免把机器压垮。
//
//   node danaotiangong/tools/shot.mjs --lab wukong            渲染 labs/wukong.js 里全部镜头的中点
//   node danaotiangong/tools/shot.mjs --lab wukong a@1.2 b     指定镜头与镜内秒数（省略 @ 取 55% 处）
//   node danaotiangong/tools/shot.mjs 3-2@1.5 3-4 act:2        正片镜头（来自 src/acts），act:2 = 第二幕全部
//   选项：--w 960（宽，高按 2.2:1）  --h 436  --q draft|low|mid|high  --out 目录  --cols 3  --frames 3-2:6（一个镜头均匀取 6 帧）  --one（不拼图） --dsf 1
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync, openSync, closeSync, unlinkSync, statSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), root = resolve(here, '..');
const av = process.argv.slice(2), opt = {}, ids = [];
for (let i = 0; i < av.length; i++) { const a = av[i]; if (a === '--one') opt.one = true; else if (a.startsWith('--')) opt[a.slice(2)] = av[++i]; else ids.push(a); }
const w = +(opt.w || 960), h = +(opt.h || Math.round(w / 2.2)), q = opt.q || 'draft', out = resolve(opt.out || join(root, 'shots', opt.lab || 'film'));
mkdirSync(out, { recursive: true });

// —— 排队：同时最多 SLOTS 个 Chromium
const SLOTS = +(process.env.SHOT_SLOTS || 3), lockDir = join(tmpdir(), 'dntg-slots'); mkdirSync(lockDir, { recursive: true });
let lock = null;
async function acquire() {
  for (;;) {
    for (let i = 0; i < SLOTS; i++) {
      const f = join(lockDir, 'slot' + i);
      try { closeSync(openSync(f, 'wx')); writeFileSync(f, String(process.pid)); lock = f; return; } catch { /* 被占 */ }
      try { const pid = +readFileSync(f, 'utf8'); let alive = true; try { process.kill(pid, 0); } catch { alive = false; } if ((pid && !alive) || Date.now() - statSync(f).mtimeMs > 600000) unlinkSync(f); } catch { /* 别的进程刚处理过 */ }
    }
    await new Promise((r) => setTimeout(r, 400 + Math.random() * 400));
  }
}
const release = () => { if (lock) { try { unlinkSync(lock); } catch { /* 已删 */ } lock = null; } };
process.on('exit', release); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { release(); process.exit(1); });

const work = join(tmpdir(), `dntg-${process.pid}`); mkdirSync(work, { recursive: true });
let entry;
if (opt.lab) entry = `import lab from ${JSON.stringify(join(root, 'labs', opt.lab + '.js'))}; import { boot } from ${JSON.stringify(join(root, 'src/engine/boot.js'))}; window.__go = boot(lab.shots, lab);`;
else {
  const files = readdirSync(join(root, 'src/acts')).filter((f) => /^act\w+\.js$/.test(f));
  const wantActs = new Set(ids.map((x) => (x.startsWith('act:') ? x.slice(4) : x.split('@')[0].split(':')[0].split('-')[0])));
  const use = files.filter((f) => !ids.length || wantActs.has(f.replace(/^act|\.js$/g, '')));
  entry = `import { SHOTS } from ${JSON.stringify(join(root, 'src/script.js'))}; import { boot } from ${JSON.stringify(join(root, 'src/engine/boot.js'))};
${use.map((f, i) => `import a${i} from ${JSON.stringify(join(root, 'src/acts', f))};`).join('\n')}
const R = Object.assign({}, ${use.map((_, i) => 'a' + i).join(', ') || '{}'}); window.__go = boot(SHOTS.map((s) => ({ ...s, run: (R[s.id]?.run || R[s.id]) || (() => {}) , missing: !R[s.id] })), {});`;
}
const t0 = Date.now(), lap = (s) => console.log(`${((Date.now() - t0) / 1000).toFixed(1)}s ${s}`);
await build({ stdin: { contents: entry, resolveDir: root, loader: 'js' }, bundle: true, format: 'iife', outfile: join(work, 'app.js'), loader: { '.bin': 'binary', '.mp3': 'empty', '.woff2': 'empty' }, logLevel: 'error', sourcemap: 'inline', minify: false });
writeFileSync(join(work, 'index.html'), `<!doctype html><meta charset="utf-8"><style>html,body{margin:0;background:#000;overflow:hidden}canvas{display:block}</style><canvas id="view"></canvas><script>window.__TOOL={q:${JSON.stringify(q)}};onerror=onunhandledrejection=()=>{window.__fail=window.__fail||'脚本出错'}</script><script src="app.js"></script>`);
await acquire(); lap('轮到');
let browser, bad = 0;
try {
  const { chromium } = createRequire(import.meta.url)('playwright');
  browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: +(opt.dsf || 1) });
  const seen = new Set();
  page.on('console', (m) => { const s = m.text(); if (/GPU stall|swiftshader/i.test(s)) return; if (m.type() === 'error' || m.type() === 'warning') { const k = s.slice(0, 160); if (seen.has(k)) return; seen.add(k); if (m.type() === 'error') bad++; console.log(`[${m.type()}]`, s.slice(0, 2600)); } else if (s.startsWith('#')) console.log(s); });
  page.on('pageerror', (e) => { bad++; console.log('[pageerror]', String(e.stack || e).slice(0, 1500)); });
  await page.goto('file://' + join(work, 'index.html')); await page.waitForFunction('window.__film||window.__fail', null, { timeout: 25000 });
  if (!(await page.evaluate('!!window.__film'))) { await new Promise((r) => setTimeout(r, 300)); throw new Error('页面没启动起来：' + (await page.evaluate('window.__fail'))); }
  const list = await page.evaluate(() => window.__film.shots.map((s) => ({ id: s.id, start: s.start, dur: s.dur, missing: s.missing })));
  lap('载入');
  let jobs = [];
  const add = (s, t) => jobs.push({ id: s.id, t, T: s.start + t });
  if (opt.frames) for (const f of String(opt.frames).split(',')) { const [id, n] = f.split(':'); const s = list.find((x) => x.id === id); if (!s) throw new Error('没有镜头 ' + id); for (let i = 0; i < +n; i++) add(s, s.dur * ((i + 0.5) / +n)); }
  if (!ids.length && !opt.frames) list.filter((s) => !s.missing).forEach((s) => add(s, s.dur * 0.55));
  for (const id of ids) { if (id.startsWith('act:')) { list.filter((s) => s.id.startsWith(id.slice(4) + '-')).forEach((s) => add(s, s.dur * 0.55)); continue; } const [n, t] = id.split('@'); const s = list.find((x) => x.id === n); if (!s) throw new Error(`没有镜头 ${n}；有：${list.map((x) => x.id).join(' ')}`); add(s, t !== undefined ? +t : s.dur * 0.55); }
  const pics = [];
  for (const j of jobs) {
    const s0 = Date.now(); const info = await page.evaluate((T) => { window.__film.show(T); const r = window.__film.stage.r.info; return { tri: r.render.triangles, calls: r.render.calls, prog: r.programs.length }; }, j.T);
    const buf = await page.screenshot({ type: 'png' }); const name = `${j.id}_${j.t.toFixed(1)}.png`; writeFileSync(join(out, name), buf); pics.push({ name, buf });
    lap(`${name}  渲染 ${((Date.now() - s0) / 1000).toFixed(1)}s  ${(info.tri / 1000).toFixed(0)}k 三角 ${info.calls} 次绘制 ${info.prog} 个着色程序`);
  }
  if (!opt.one && pics.length > 1) {
    const cols = +(opt.cols || Math.min(3, Math.ceil(Math.sqrt(pics.length)))), cw = Math.min(w, Math.floor(1920 / cols)), rows = Math.ceil(pics.length / cols);
    const p2 = await browser.newPage({ viewport: { width: cols * (cw + 4), height: rows * (Math.round((cw * h) / w) + 22) } });
    await p2.setContent(`<style>body{margin:0;background:#111;color:#ccc;font:12px sans-serif;display:grid;grid-template-columns:repeat(${cols},${cw}px);gap:0 4px}figure{margin:0}img{width:100%;display:block}</style>` + pics.map((p) => `<figure><img src="data:image/png;base64,${p.buf.toString('base64')}">${p.name}</figure>`).join(''));
    await p2.waitForTimeout(150); const sheet = join(out, opt.sheet || '_sheet.png'); await p2.screenshot({ path: sheet, fullPage: true }); lap('拼图 ' + sheet);
  }
  console.log('输出目录 ' + out);
} catch (e) { bad++; console.log('[失败]', e.message); } finally { await browser?.close(); rmSync(work, { recursive: true, force: true }); release(); }
process.exit(bad ? 1 : 0);
