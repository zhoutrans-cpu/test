// 截图的公共部分：在一个已经打开的页面里装载打好的包，按任务单逐张渲染。shot.mjs（一次性）和 shotd.mjs（常驻）都用它。
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
/** 常驻页面的底：three 与渲染器只此一份。换代码时旧几何、贴图、渲染目标全部释放，材质不释放，编译好的着色程序就能接着用 */
export const KEEP_JS = `import * as T from 'three';
window.__T3 = T; window.__KEEP = {}; T.Material.prototype.dispose = function () {}; const live = new Set(), add = T.EventDispatcher.prototype.addEventListener;
T.EventDispatcher.prototype.addEventListener = function (type, fn) { if (type === 'dispose' && !this.isMaterial) live.add(this); return add.call(this, type, fn); };
window.__sweep = () => { for (const o of [...live]) { live.delete(o); try { o.dispose && o.dispose(); } catch (e) {} } live.clear(); for (const k of ['__film', '__fail', '__go', '__ui']) window[k] = undefined; };`;
export const page0 = (q, js) => `<!doctype html><meta charset="utf-8"><style>html,body{margin:0;background:#000;overflow:hidden}canvas{display:block}</style><canvas id="view"></canvas><script>window.__TOOL={q:${JSON.stringify(q)}};onerror=onunhandledrejection=()=>{window.__fail=window.__fail||'脚本出错'}</script><script src="${js}"></script>`;

/** 页面控制台 → 日志。错误计数在返回对象的 bad 里 */
export function listen(page, log) {
  const S = { bad: 0, seen: new Set(), log };
  page.on('console', (m) => { const s = m.text(); if (/GPU stall|swiftshader/i.test(s)) return; if (m.type() === 'error' || m.type() === 'warning') { const k = s.slice(0, 160); if (S.seen.has(k)) return; S.seen.add(k); if (m.type() === 'error') S.bad++; S.log(`[${m.type()}] ${s.slice(0, 2600)}`); } else if (s.startsWith('#')) S.log(s); });
  page.on('pageerror', (e) => { S.bad++; S.log('[pageerror] ' + String(e.stack || e).slice(0, 1500)); });
  return S;
}

/** req = { ids, frames, w, h, cols, one, sheet, out }；sheetPage() 给出拼图用的第二个页面 */
export async function runJobs(page, req, lap, sheetPage) {
  await page.waitForFunction('window.__film||window.__fail', null, { timeout: 40000 });
  if (!(await page.evaluate('!!window.__film'))) { await new Promise((r) => setTimeout(r, 300)); throw new Error('页面没启动起来：' + (await page.evaluate('window.__fail'))); }
  const list = await page.evaluate(() => {
    const g = window.__film.stage.r.getContext(); if (!g.__spy) { g.__spy = new Set(); const u = g.useProgram.bind(g); g.useProgram = (p) => { if (p) g.__spy.add(p); u(p); }; } window.__all = new Set();
    return window.__film.shots.map((s) => ({ id: s.id, start: s.start, dur: s.dur, missing: s.missing }));
  });
  lap('载入');
  const { ids, w, h, out } = req, jobs = [], add = (s, t) => jobs.push({ id: s.id, t, T: s.start + t }), find = (id) => { const s = list.find((x) => x.id === id); if (!s) throw new Error(`没有镜头 ${id}；有：${list.map((x) => x.id).join(' ')}`); return s; };
  if (req.frames) for (const f of String(req.frames).split(',')) { const [id, n] = f.split(':'), s = find(id); for (let i = 0; i < +n; i++) add(s, s.dur * ((i + 0.5) / +n)); }
  if (!ids.length && !req.frames) list.filter((s) => !s.missing).forEach((s) => add(s, s.dur * 0.55));
  for (const id of ids) { if (id.startsWith('act:')) { list.filter((s) => s.id.startsWith(id.slice(4) + '-')).forEach((s) => add(s, s.dur * 0.55)); continue; } const [n, t] = id.split('@'), s = find(n); add(s, t !== undefined ? +t : s.dur * 0.55); }
  await page.evaluate(({ win, tall }) => { const w = win && String(win).split(',').map(Number); window.__film.framing = w ? () => ({ x: w[0], y: w[1], k: w[2] }) : tall ? window.__tall : null; }, { win: req.win, tall: req.tall }); // 竖屏取景
  const pics = [];
  for (const j of jobs) {
    const s0 = Date.now();
    const info = await page.evaluate((T) => { const F = window.__film, R = F.stage.r, g = R.getContext(); g.__spy.clear(); F.show(T); for (const p of g.__spy) window.__all.add(p); return { tri: R.info.render.triangles, calls: R.info.render.calls, prog: g.__spy.size, all: window.__all.size, png: document.getElementById('view').toDataURL('image/png') }; }, j.T);
    const buf = Buffer.from(info.png.slice(22), 'base64'), name = `${j.id}_${j.t.toFixed(1)}.png`; writeFileSync(join(out, name), buf); pics.push({ name, buf });
    lap(`${name}  渲染 ${((Date.now() - s0) / 1000).toFixed(1)}s  ${(info.tri / 1000).toFixed(0)}k 三角 ${info.calls} 次绘制 ${info.prog} 个着色程序`);
  }
  if (!req.one && pics.length > 1) {
    const cols = +(req.cols || Math.min(3, Math.ceil(Math.sqrt(pics.length)))), cw = Math.min(w, Math.floor(1920 / cols)), rows = Math.ceil(pics.length / cols), p2 = await sheetPage();
    await p2.setViewportSize({ width: cols * (cw + 4), height: rows * (Math.round((cw * h) / w) + 22) });
    await p2.setContent(`<style>body{margin:0;background:#111;color:#ccc;font:12px sans-serif;display:grid;grid-template-columns:repeat(${cols},${cw}px);gap:0 4px}figure{margin:0}img{width:100%;display:block}</style>` + pics.map((p) => `<figure><img src="data:image/png;base64,${p.buf.toString('base64')}">${p.name}</figure>`).join(''));
    await p2.waitForTimeout(150); const sheet = join(out, req.sheet || '_sheet.png'); await p2.screenshot({ path: sheet, fullPage: true }); lap('拼图 ' + sheet);
  }
}
