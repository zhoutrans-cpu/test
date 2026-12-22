// 常驻截图进程（由 shot.mjs 自动拉起，不用手动运行）。软件渲染时，一次截图八成时间花在编译着色器上；页面不关、渲染器不换，编译结果就一直留着。
// 用法: node shotd.mjs <编号>。空闲 8 分钟自己退出；占内存太多就换一个新浏览器。
import net from 'node:net';
import { createRequire } from 'node:module';
import { build } from 'esbuild';
import { mkdirSync, writeFileSync, readFileSync, rmSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ARGS, KEEP_JS, page0, listen, runJobs } from './shot-run.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..'), id = process.argv[2], dir = join(tmpdir(), 'dntg-srv'), sock = join(dir, id + '.sock'), state = join(dir, id + '.json'), work = join(tmpdir(), 'dntg-srv-' + id);
mkdirSync(work, { recursive: true }); mkdirSync(dir, { recursive: true }); rmSync(sock, { force: true });
const { chromium } = createRequire(import.meta.url)('playwright');
let browser, page, spy, p2, pageQ, keys = [], busy = false, last = Date.now(), runs = 0;
const save = () => writeFileSync(state, JSON.stringify({ pid: process.pid, keys, last, busy }));
const bye = async () => { try { await browser?.close(); } catch { /* 已经没了 */ } for (const f of [sock, state]) rmSync(f, { force: true }); rmSync(work, { recursive: true, force: true }); process.exit(0); };
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, bye);
await build({ stdin: { contents: KEEP_JS, resolveDir: root, loader: 'js' }, bundle: true, format: 'iife', outfile: join(work, 'base.js'), logLevel: 'error' });
/** 本浏览器一家子占的内存 MB */
function rss() { const kids = {}, mem = {}; for (const p of readdirSync('/proc')) if (/^\d+$/.test(p)) try { const s = readFileSync(`/proc/${p}/stat`, 'utf8').split(') ')[1].split(' '); (kids[s[1]] ||= []).push(p); mem[p] = (+s[21] * 4096) / 1048576; } catch { /* 刚退出 */ } let sum = 0; const walk = (p) => { for (const k of kids[p] || []) { sum += mem[k]; walk(k); } }; walk(String(process.pid)); return Math.round(sum); }
async function open(q, dsf, w, h) { // 画质档会改渲染目标格式，倍率要在建页面时定，所以这两样变了就换新页面
  await page?.close().catch(() => {}); if (!browser?.isConnected()) browser = await chromium.launch({ args: ARGS });
  page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dsf }); spy = listen(page, () => {}); writeFileSync(join(work, 'index.html'), page0(q, 'base.js')); await page.goto('file://' + join(work, 'index.html')); await page.waitForFunction('window.__sweep', null, { timeout: 25000 }); pageQ = q + dsf; runs = 0;
}
async function handle(req, log) {
  const t0 = Date.now(), lap = (s) => log(`${((Date.now() - t0) / 1000 + (req.t || 0)).toFixed(1)}s ${s}`), dsf = +(req.dsf || 1); let bad = 0;
  try {
    if (!page || page.isClosed() || !browser?.isConnected() || pageQ !== req.q + dsf || req.fresh) await open(req.q, dsf, req.w, req.h); else await page.setViewportSize({ width: req.w, height: req.h });
    Object.assign(spy, { bad: 0, seen: new Set(), log }); await page.evaluate(() => window.__sweep()); await page.addScriptTag({ path: req.app });
    await runJobs(page, req, lap, async () => (p2 && !p2.isClosed() ? p2 : (p2 = await browser.newPage()))); bad = spy.bad;
  } catch (e) { bad = 1; log('[失败] ' + e.message); await page?.close().catch(() => {}); page = null; }
  p2?.close().catch(() => {}); p2 = null; // 拼图页每次塞进几十兆图片，留着会一直涨到近 1 GB
  log('输出目录 ' + req.out); return bad ? 1 : 0;
}
const server = net.createServer((c) => {
  let buf = ''; c.on('error', () => {});
  c.on('data', async (d) => {
    buf += d; const i = buf.indexOf('\n'); if (i < 0) return; const req = JSON.parse(buf.slice(0, i)); buf = '';
    if (req.quit) { c.end(); return bye(); }
    if (busy) { c.end('B\n'); return; }
    busy = true; keys = [req.key, ...keys.filter((k) => k !== req.key)].slice(0, 6); last = Date.now(); save(); c.write('G\n'); let dead = false; c.on('close', () => { dead = true; });
    const code = await Promise.race([handle(req, (s) => { if (!dead) c.write('L' + JSON.stringify(s) + '\n'); }), new Promise((r) => setTimeout(() => r(9), 420000))]);
    if (code === 9 || ++runs >= 40 || rss() > 1700) { const b = browser; browser = page = p2 = null; keys = []; b?.close().catch(() => {}); } // 太久没回来、用得太多，换一个干净的
    busy = false; last = Date.now(); save(); if (!dead) c.end('X' + code + '\n');
  });
});
server.listen(sock, save);
setInterval(() => { if (!busy && Date.now() - last > 480000) bye(); }, 15000);
