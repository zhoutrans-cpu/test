// 截图工具：把镜头或实验台渲染成 PNG 与拼图，供肉眼检查。只打包用到的模块，多个进程之间排队，避免把机器压垮。
//
//   node danaotiangong/tools/shot.mjs --lab wukong            渲染 labs/wukong.js 里全部镜头的中点
//   node danaotiangong/tools/shot.mjs --lab wukong a@1.2 b     指定镜头与镜内秒数（省略 @ 取 55% 处）
//   node danaotiangong/tools/shot.mjs 3-2@1.5 3-4 act:2 act:5a 正片镜头（来自 src/acts），act:2 = act2.js 里全部，act:5a = act5a.js 里全部；只打包写着这些镜号的文件
//   node danaotiangong/tools/shot.mjs --motion 4-3,6-1          动作体检：不渲染，查跳变、脚滑、死住、镜头急转、台词时人在不在画面里（见 motion-run.mjs）
//   选项：--w 960（宽，高按 2.2:1）  --h 436  --q draft|low|mid|high  --out 目录  --cols 3  --frames 3-2:6（一个镜头均匀取 6 帧）  --one（不拼图） --dsf 1  --raw（关掉自动减面与合并，做画面对照用）
//   竖屏：--tall 按导出竖屏视频时的取景（src/shuping.js）渲染 9:16，这时 --w 是竖屏的宽；--win 0.1,-0.2,0.5 试一扇窗：窗心 x、y 和窗宽占原画幅的几成
//   默认交给常驻的截图进程（shotd.mjs，自动拉起）：第一次慢，之后改代码再看只要几秒。--fresh 另开一个全新的浏览器。
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import net from 'node:net';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync, rmSync, openSync, closeSync, unlinkSync, statSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ARGS, page0, listen, runJobs } from './shot-run.mjs';
import { motionJobs } from './motion-run.mjs';

const here = dirname(fileURLToPath(import.meta.url)), root = resolve(here, '..');
const av = process.argv.slice(2), opt = {}, ids = [];
if (av.includes('--help') || av.includes('-h')) { console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\nimport ')[0].replace(/^\/\/ ?/gm, '')); process.exit(0); }
for (let i = 0; i < av.length; i++) { const a = av[i]; if (a === '--one' || a === '--fresh' || a === '--raw' || a === '--tall') opt[a.slice(2)] = true; else if (a.startsWith('--')) opt[a.slice(2)] = av[++i]; else ids.push(a); }
if (opt.motion) { ids.push(...opt.motion.split(',')); opt.fresh = true; }
const w = +(opt.w || 960), h = +(opt.h || Math.round(opt.tall ? (w * 16) / 9 : w / 2.2)), q = opt.q || 'draft', out = resolve(opt.out || join(root, 'shots', opt.lab || 'film'));
mkdirSync(out, { recursive: true });

// —— 排队：同时最多 SLOTS 个 Chromium
const SLOTS = +(process.env.SHOT_SLOTS || 4), lockDir = join(tmpdir(), 'dntg-slots'); mkdirSync(lockDir, { recursive: true });
let lock = null;
// 先来后到，小活略优先：每人进门先领一张号（排队时刻 + 每格 4 秒的折算），空位只给号最小的几位。以前是谁碰巧先看见谁占，十几个人同时用时有人会一直等到超时
const wait0 = Date.now() + 4000 * (opt.motion ? 12 : opt.frames ? +(opt.frames.split(':')[1] || 6) * Math.max(1, opt.frames.split(',').length) : ids.length || 6), ticket = join(lockDir, `t${wait0}-${process.pid}`);
const queue = () => readdirSync(lockDir).filter((f) => f[0] === 't').map((f) => { const [t, pid] = f.slice(1).split('-').map(Number); return { f, t, pid }; }).sort((x, y) => x.t - y.t || x.pid - y.pid);
async function acquire() {
  writeFileSync(ticket, '');
  for (;;) {
    let free = 0; const mine = queue().filter((x) => { try { process.kill(x.pid, 0); return true; } catch { try { unlinkSync(join(lockDir, x.f)); } catch { /* 已删 */ } return false; } }).findIndex((x) => x.pid === process.pid);
    for (let i = 0; i < SLOTS; i++) {
      const f = join(lockDir, 'slot' + i); let held = true;
      try { const pid = +readFileSync(f, 'utf8'); let alive = true; try { process.kill(pid, 0); } catch { alive = false; } if ((pid && !alive) || Date.now() - statSync(f).mtimeMs > 600000) { unlinkSync(f); held = false; } } catch { held = false; }
      if (held || mine > free++) continue; // 空位不够轮到我
      try { closeSync(openSync(f, 'wx')); writeFileSync(f, String(process.pid)); lock = f; unlinkSync(ticket); return; } catch { /* 被占 */ }
    }
    await new Promise((r) => setTimeout(r, 300 + Math.random() * 200));
  }
}
const release = () => { try { unlinkSync(ticket); } catch { /* 没在排队 */ } if (lock) { try { unlinkSync(lock); } catch { /* 已删 */ } lock = null; } };
process.on('exit', release); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { release(); process.exit(1); });

const work = join(tmpdir(), `dntg-${process.pid}`); mkdirSync(work, { recursive: true });
let entry;
if (opt.lab) entry = `import lab from ${JSON.stringify(join(root, 'labs', opt.lab + '.js'))}; import { boot } from ${JSON.stringify(join(root, 'src/engine/boot.js'))}; window.__go = boot(lab.shots, lab);`;
else {
  // 每位导演一个文件（act3.js、act5a.js…）；只打包写着这个镜号的那一份，别人的半成品不会拖累你。act5.js 这类只负责合并的文件跳过
  const files = readdirSync(join(root, 'src/acts')).filter((f) => /^act\w+\.js$/.test(f)).map((f) => ({ f, ids: [...readFileSync(join(root, 'src/acts', f), 'utf8').matchAll(/^\s*'(\d+-\d+)'\s*[:(]/gm)].map((m) => m[1]) })).filter((x) => x.ids.length);
  const want = ids.map((x) => (x.startsWith('act:') ? x : x.split('@')[0].split(':')[0])), hit = (x) => want.some((w) => (w.startsWith('act:') ? x.f.replace(/^act|\.js$/g, '').startsWith(w.slice(4)) : x.ids.includes(w)));
  const use = files.filter((x) => (ids.length ? hit(x) : !opt.frames || x.ids.includes(opt.frames.split(':')[0]))).map((x) => x.f); opt.acts = use.map((f) => f.replace(/^act|\.js$/g, ''));
  const all = files.filter((x) => use.includes(x.f)); for (let i = ids.length - 1; i >= 0; i--) if (ids[i].startsWith('act:')) ids.splice(i, 1, ...all.filter((x) => x.f.replace(/^act|\.js$/g, '').startsWith(ids[i].slice(4))).flatMap((x) => x.ids));
  entry = `import { SHOTS } from ${JSON.stringify(join(root, 'src/script.js'))}; import { boot } from ${JSON.stringify(join(root, 'src/engine/boot.js'))}; import { tallWin } from ${JSON.stringify(join(root, 'src/shuping.js'))}; window.__tall = tallWin;
${use.map((f, i) => `import a${i} from ${JSON.stringify(join(root, 'src/acts', f))};`).join('\n')}
const R = Object.assign({}, ${use.map((_, i) => 'a' + i).join(', ') || '{}'}); window.__go = boot(SHOTS.map((s) => ({ ...s, run: (R[s.id]?.run || R[s.id]) || (() => {}) , missing: !R[s.id] })), {});`;
}
entry = `window.__RAW = ${!!opt.raw};\n` + entry;
const t0 = Date.now(), lap = (s) => console.log(`${((Date.now() - t0) / 1000).toFixed(1)}s ${s}`);
// 常驻进程里 three 只有一份（window.__T3），代码包里不再带
const share = { name: 'three', setup(b) { b.onResolve({ filter: /^three$/ }, () => ({ path: 'three', namespace: 't3' })); b.onLoad({ filter: /.*/, namespace: 't3' }, () => ({ contents: 'module.exports = window.__T3', loader: 'js' })); } };
const pack = (file, plugins) => build({ stdin: { contents: entry, resolveDir: root, loader: 'js' }, bundle: true, format: 'iife', outfile: join(work, file), loader: { '.bin': 'binary', '.mp3': 'empty', '.woff2': 'empty' }, logLevel: 'error', sourcemap: 'inline', minify: false, plugins });
const req = { key: opt.lab ? 'lab:' + opt.lab : 'act:' + opt.acts.join(), ids, frames: opt.frames, w, h, q, dsf: +(opt.dsf || 1), win: opt.win, tall: opt.tall, cols: opt.cols, one: opt.one, sheet: opt.sheet, out };

// —— 常驻进程：优先找上次给同一份代码截过图的，其次新开一个，再其次借用最久没用的
const MAXD = +(process.env.SHOT_SERVERS || 8), sdir = join(tmpdir(), 'dntg-srv'), alive = (p) => { try { process.kill(p, 0); return true; } catch { return false; } }, nap = (ms) => new Promise((r) => setTimeout(r, ms));
const servers = () => { const o = []; for (let i = 0; i < MAXD; i++) try { const s = JSON.parse(readFileSync(join(sdir, `s${i}.json`), 'utf8')); if (alive(s.pid)) o.push({ i, ...s }); else rmSync(join(sdir, `s${i}.json`), { force: true }); } catch { /* 没有 */ } return o; };
const freeMB = () => +/MemAvailable:\s+(\d+)/.exec(readFileSync('/proc/meminfo', 'utf8'))[1] / 1024;
async function hatch(have) { for (let i = 0; i < MAXD; i++) { if (have.some((s) => s.i === i)) continue; const l = join(sdir, `s${i}.lock`); try { closeSync(openSync(l, 'wx')); } catch { try { if (Date.now() - statSync(l).mtimeMs > 30000) unlinkSync(l); } catch { /* 刚好被删 */ } continue; }
  spawn(process.execPath, [join(here, 'shotd.mjs'), 's' + i], { detached: true, stdio: 'ignore' }).unref(); for (let k = 0; k < 100; k++) { await nap(200); const s = servers().find((x) => x.i === i); if (s) { rmSync(l, { force: true }); return s; } } rmSync(l, { force: true }); return null; } return null; }
const ask = (s) => new Promise((res) => { // 返回退出码；null = 没接上或正忙
  let buf = '', got = false, code = null; const c = net.connect(join(sdir, `s${s.i}.sock`), () => c.write(JSON.stringify({ ...req, app: join(work, 'app.js'), t: (Date.now() - t0) / 1000 }) + '\n'));
  c.on('error', () => res(got ? 1 : null)); c.on('close', () => res(code ?? (got ? 1 : null)));
  c.on('data', (d) => { buf += d; for (let i; (i = buf.indexOf('\n')) >= 0; buf = buf.slice(i + 1)) { const l = buf.slice(0, i); if (l[0] === 'G') got = true; else if (l[0] === 'L') console.log(JSON.parse(l.slice(1))); else if (l[0] === 'X') code = +l.slice(1); } });
});
const quit = (s) => net.connect(join(sdir, `s${s.i}.sock`), function () { this.end('{"quit":1}\n'); }).on('error', () => {});
async function viaServer() {
  mkdirSync(sdir, { recursive: true });
  for (let k = 0; k < 6; k++) {
    const all = servers(), idle = all.filter((s) => !s.busy).sort((a, b) => a.last - b.last), same = idle.find((s) => s.keys.includes(req.key));
    if (freeMB() < 2200) { const x = idle.find((s) => s !== same); if (x) { quit(x); idle.splice(idle.indexOf(x), 1); all.splice(all.indexOf(x), 1); await nap(700); } } // 内存吃紧，先请走最久没用的
    const s = same || (all.length < MAXD && freeMB() > 4000 ? await hatch(all) : null) || idle[0]; if (s) { const code = await ask(s); if (code !== null) return code; } await nap(300 + 400 * k);
  } return null;
}
let bad = 0, code = null;
if (!opt.fresh) { await pack('app.js', [share]); await acquire(); lap('轮到'); code = await viaServer(); }
if (code === null) { // 一次性：全新的浏览器，最干净
  await pack('app.js', []); writeFileSync(join(work, 'index.html'), page0(q, 'app.js')); if (!lock) { await acquire(); lap('轮到'); } let browser;
  try {
    const { chromium } = createRequire(import.meta.url)('playwright'); browser = await chromium.launch({ args: ARGS }); const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: req.dsf }), S = listen(page, (s) => console.log(s));
    await page.goto('file://' + join(work, 'index.html')); opt.motion ? await motionJobs(page, ids, out, lap) : await runJobs(page, req, lap, () => browser.newPage()); bad = S.bad;
  } catch (e) { bad++; console.log('[失败]', e.message); } finally { await browser?.close(); }
  console.log('输出目录 ' + out); code = bad ? 1 : 0;
}
rmSync(work, { recursive: true, force: true }); release(); process.exit(code);
