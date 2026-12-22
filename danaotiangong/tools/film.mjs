// 整片验收：打开打包好的页面（和观众看到的一模一样），等它预热完，逐镜渲一帧，报告耗时、内存、绘制量、报错。
//   node danaotiangong/tools/film.mjs [--page dist|single] [--w 640 --h 292] [--q draft|mid|high] [--only 3-2,5-1] [--at 0.5] [--png] [--out 目录] [--nowarm 只看能否启动]
// 软件渲染很慢（几分钟到十几分钟），请放后台跑；结果写在 输出目录/report.json。
import { createRequire } from 'node:module'; import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs'; import { resolve, dirname, join } from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..'), A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A[i + 1]; }, has = (k) => A.includes('--' + k);
const W = +opt('w', 640), H = +opt('h', 292), q = opt('q', 'draft'), out = resolve(opt('out', join(root, 'shots/film_check'))), only = opt('only')?.split(','), at = +opt('at', 0.5); mkdirSync(out, { recursive: true });
const page = opt('page', 'dist') === 'single' ? resolve(root, '../太空西游记之大闹天宫.html') : join(root, 'dist/index.html'); if (!existsSync(page)) { console.error('先 node danaotiangong/build.mjs'); process.exit(2); }
const { chromium } = createRequire('/opt/node-tools/node_modules/')('playwright'), t0 = Date.now(), lap = (s) => console.log(`${((Date.now() - t0) / 1000).toFixed(0)}s ${s}`), errs = [], rep = { errs, shots: [] };
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-precise-memory-info', '--js-flags=--max-old-space-size=3500'] });
try {
  const p = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })).newPage();
  p.on('console', (m) => { const s = m.text(); if (/GPU stall|swiftshader|Automatic fallback/i.test(s)) return; if (m.type() === 'error' || m.type() === 'warning') { errs.push(s.slice(0, 600)); console.log(`[${m.type()}]`, s.slice(0, 400)); } else if (/^# /.test(s)) (rep.build ??= []).push(s); });
  p.on('pageerror', (e) => { errs.push(String(e.stack).slice(0, 900)); console.log('[pageerror]', String(e.stack).slice(0, 900)); });
  await p.goto(pathToFileURL(page).href + '?q=' + q, { waitUntil: 'commit' }); await p.waitForSelector('#start', { state: 'attached', timeout: 60000 }); lap('页面出来了');
  let last = -1; const T = Date.now(); for (;;) { const s = await p.evaluate('({ ok: !!window.__ui, fail: !document.getElementById("fail")?.hidden, txt: document.getElementById("load")?.textContent || document.body.className })').catch(() => ({})); if (s.ok || s.fail) { rep.fail = s.fail; break; } if (Date.now() - T > 1500000) { errs.push('预热超时'); break; } if (Date.now() - last > 30000) { last = Date.now(); lap('… ' + (s.txt || '').trim().slice(0, 60)); } await new Promise((r) => setTimeout(r, 700)); }
  rep.warm = await p.evaluate('window.__ui && __ui.film.warmLog'); rep.mem = await p.evaluate('({ heap: Math.round((performance.memory?.usedJSHeapSize || 0) / 1048576), ...(window.__ui ? { geo: __ui.film.stage.r.info.memory.geometries, tex: __ui.film.stage.r.info.memory.textures, programs: __ui.film.stage.r.info.programs.length } : {}) })');
  lap('预热完 ' + JSON.stringify(rep.mem)); if (rep.warm) console.log(`  建模 ${rep.warm.build.reduce((s, x) => s + x[1], 0)} ms（最慢 ${rep.warm.build.slice(0, 10).map((x) => x.join(':')).join(' ')}）  编译 ${rep.warm.compile} ms  合计 ${rep.warm.total} ms`);
  if (has('png')) await p.screenshot({ path: join(out, '_title.png') });
  if (rep.warm && !has('nowarm')) {
    await p.evaluate('__ui.pause?.(); __ui.mode = "check"'); const ids = await p.evaluate('__ui.film.shots.map((s) => s.id)');
    for (const id of ids) { if (only && !only.includes(id)) continue; const r = await p.evaluate(([id, at]) => { const f = __ui.film, s = f.shots.find((x) => x.id === id), a = performance.now(); f.frame(s, s.dur * at); const i = f.stage.r.info.render; return { id, ms: Math.round(performance.now() - a), tri: i.triangles, calls: i.calls, err: f.errors[id] ? String(f.errors[id]).slice(0, 200) : undefined }; }, [id, at]); rep.shots.push(r); if (has('png')) await p.screenshot({ path: join(out, id + '.png') }); }
    const big = rep.shots.filter((s) => s.tri > 1.2e6 || s.calls > 250 || s.err); lap(`${rep.shots.length} 镜渲完；超预算或出错 ${big.length}：${big.map((s) => `${s.id}(${(s.tri / 1e6).toFixed(2)}M/${s.calls}${s.err ? ' ' + s.err : ''})`).join(' ')}`);
  }
} catch (e) { errs.push(String(e.stack || e)); console.log('[工具]', String(e.stack || e).slice(0, 800)); } finally { await b.close(); }
writeFileSync(join(out, 'report.json'), JSON.stringify(rep, null, 1)); lap(`报错 ${errs.length} 条；${join(out, 'report.json')}`); process.exit(errs.length ? 1 : 0);
