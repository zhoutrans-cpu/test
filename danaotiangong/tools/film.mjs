// 整片验收：打开打包好的页面（和观众看到的一模一样），等它预热完，逐镜渲一帧，报告耗时、内存、绘制量、报错。
// 另报：片头多久出来、多久可以开演、后台备片时哪些小段超过 16 毫秒（放映时会卡一下）、有没有漏编译的着色程序。
//   node danaotiangong/tools/film.mjs [--page dist|single] [--w 640 --h 292] [--q draft|mid|high] [--only 3-2,5-1] [--at 0.5] [--png] [--out 目录] [--nowarm 只看能否启动] [--play 试放]
//   --play  不等全片备好就开演：先放几秒，再跳到最后一幕（应停在黑场“布景中”，备好自己接着放），再跳回开头。低档（--q low）还会核对：睡过一觉的布景叫醒后画面与原来一致。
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
  const T = Date.now(); let last = Date.now(), seen = false;
  for (;;) {
    const s = await p.evaluate('({ view: document.body.classList.contains("has-view"), ok: !!window.__ui?.isReady, fail: !document.getElementById("fail")?.hidden, txt: document.getElementById("load")?.textContent })').catch(() => ({}));
    if (s.view && !seen) { seen = true; lap('片头画面出来了'); } if (s.ok || s.fail) { rep.fail = s.fail; break; }
    if (Date.now() - T > 1500000) { errs.push('前两幕一直没备好'); break; } if (Date.now() - last > 30000) { last = Date.now(); lap('… ' + (s.txt || '').trim().slice(0, 60)); } await new Promise((r) => setTimeout(r, 300));
  }
  lap('可以开演了'); const alive = !rep.fail && !errs.includes('前两幕一直没备好');
  if (alive && has('play')) {
    const ev = (f, x) => p.evaluate(f, x), wait = async (what, f, ms = 900000) => { const a = Date.now(); while (!(await ev(f))) { if (Date.now() - a > ms) { errs.push('等不到：' + what); return false; } await new Promise((r) => setTimeout(r, 200)); } lap(`${what}（${((Date.now() - a) / 1000).toFixed(1)}s）`); return true; };
    const grab = (id) => ev((id) => { const f = __ui.film, s = f.shots.find((x) => x.id === id); const R = f.stage.r, sz = [R.domElement.width, R.domElement.height]; R.setSize(480, 216, false); f.stage.resize(480, 216); f.frame(s, s.dur * 0.5); const c = document.createElement('canvas'); c.width = 160; c.height = 72; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(f.stage.r.domElement, 0, 0, 160, 72); R.setSize(...sz, false); f.stage.resize(...sz); return [...g.getImageData(0, 0, 160, 72).data]; }, id);
    const diff = (a, b) => a.reduce((s, x, i) => s + Math.abs(x - b[i]), 0) / a.length, shots = await ev('__ui.film.shots.map((s) => [s.id, s.start])'), far = shots[shots.length - 3], pick = shots.find((x) => x[0] === '1-1') || shots[0], ref = await grab(pick[0]);
    await ev('void __ui.play()'); await wait('开演，时间在走', '__ui.mode === "play" && __ui.T > 1', 120000); rep.slow = await ev('__ui.film.prep.slow.splice(0).length');
    await ev((t) => __ui.seek(t + 0.3), far[1]); await wait(`跳到 ${far[0]}，停在黑场`, 'document.body.classList.contains("is-hold")', 60000); await new Promise((r) => setTimeout(r, 700)); await p.screenshot({ path: join(out, '_hold.png') });
    const T1 = await ev('__ui.T'); await wait('备好，黑场撤掉', '!document.body.classList.contains("is-hold")'); await wait('接着放', `__ui.T > ${T1} + 0.3 && __ui.mode === "play"`, 120000); await ev('__ui.pause()'); await p.screenshot({ path: join(out, '_resume.png') });
    if (await ev('__ui.film.prep.save')) { await wait('远处的布景睡下', '(__ui.film.prep.asleep?.size || 0) > 3'); rep.sleep = await ev('({ asleep: __ui.film.prep.asleep.size, tex: __ui.film.stage.r.info.memory.textures, geo: __ui.film.stage.r.info.memory.geometries })'); console.log('  ', JSON.stringify(rep.sleep)); }
    await ev(`__ui.seek(${pick[1] + 0.1})`); await wait('跳回开头备好', '!document.body.classList.contains("is-hold") && !__ui.held && __ui.film.prep.ready(__ui.film.at(__ui.T))'); const d = diff(ref, await grab(pick[0])); console.log(`   回到 ${pick[0]}，与第一次的画面均差 ${d.toFixed(2)} 灰阶`); if (d > 1.5) errs.push(`叫醒后画面不一样：${d.toFixed(2)}`);
  } else if (alive && !has('nowarm')) { // 后面的镜头平时是边放边备；这里不放，专心备完，顺便记下每一小段花了多久
    await p.evaluate('__ui.mode = "check"; void __ui.film.prep.all().then(() => (window.__all = true))'); last = Date.now();
    while (!(await p.evaluate('!!window.__all'))) { if (Date.now() - T > 3e6) { errs.push('后台备片一直没完'); break; } if (Date.now() - last > 30000) { last = Date.now(); lap(`… 备好 ${Math.round((await p.evaluate('__ui.film.prep.part()')) * 100)}%`); } await new Promise((r) => setTimeout(r, 500)); }
    rep.warm = await p.evaluate(() => { const P = __ui.film.prep, by = {}; for (const [w, d] of P.slow) { const k = w.split(' ')[0]; (by[k] ??= []).push([w, d]); } for (const k in by) { const v = by[k]; by[k] = { n: v.length, sum: v.reduce((s, x) => s + x[1], 0), top: v.sort((a, b) => b[1] - a[1]).slice(0, 12) }; } return { ...P.log, build: P.log.build.sort((a, b) => b[1] - a[1]), ents: Object.entries(__ui.film.pool.cost).map(([k, [s, m]]) => [k, Math.round(s), Math.round(m)]).sort((a, b) => b[1] - a[1]), slow: by }; });
  }
  rep.mem = await p.evaluate('({ heap: Math.round((performance.memory?.usedJSHeapSize || 0) / 1048576), ...(window.__ui ? { geo: __ui.film.stage.r.info.memory.geometries, tex: __ui.film.stage.r.info.memory.textures, programs: __ui.film.stage.r.info.programs.length } : {}) })');
  rep.vram = await p.evaluate(() => { // 显存估算：几何与贴图各多少兆，谁最占地方
    const seen = new Set(), geo = {}, tex = {}, BY = { 1009: 1, 1016: 2, 1015: 4 }, CH = { 1028: 1, 1030: 2 }; let G = 0, T = 0; if (!window.__ui) return null;
    for (const [id, e] of __ui.film.pool.live) { let g = 0, t = 0; const eat = (x) => { if (!x?.isTexture || seen.has(x)) return; seen.add(x); const im = Array.isArray(x.image) ? x.image[0] : x.image, w = im?.width || 0, h = im?.height || 0, d = im?.depth || 1; t += w * h * d * (BY[x.type] || 1) * (CH[x.format] || 4) * (x.isCubeTexture ? 6 : 1) * (x.generateMipmaps ? 1.33 : 1); };
      e.root?.traverse((o) => { if (!o.geometry) return; for (const a of [...Object.values(o.geometry.attributes), o.geometry.index, o.instanceMatrix]) { const b = a?.array || a?.data?.array; if (b && !seen.has(b)) { seen.add(b); g += b.byteLength; } } for (const m of [o.material].flat()) if (m) for (const q of [m, m.uniforms, m.userData?.u]) if (q) for (const k in q) { const v = q[k]; eat(v?.isTexture ? v : v?.value); } }); geo[id] = g; tex[id] = t; G += g; T += t; }
    const top = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${k} ${(v / 1048576).toFixed(1)}`).join('  '); return { geoMB: Math.round(G / 1048576), texMB: Math.round(T / 1048576), geoTop: top(geo), texTop: top(tex) };
  }); if (rep.vram) console.log(`  显存估算：几何 ${rep.vram.geoMB} MB（${rep.vram.geoTop}）；贴图 ${rep.vram.texMB} MB（${rep.vram.texTop}）`);
  lap('全片备齐 ' + JSON.stringify(rep.mem)); if (rep.warm) { const w = rep.warm; console.log(`  片头 ${w.title} ms，可以开演 ${w.first} ms；建模合计 ${w.ents.reduce((s, x) => s + x[1], 0)} ms，最慢（合计/最长一段）：${w.ents.slice(0, 12).map((x) => `${x[0]} ${x[1]}/${x[2]}`).join('  ')}`); for (const k in w.slow) console.log(`  超过 16 ms 的“${k}”：${w.slow[k].n} 次共 ${w.slow[k].sum} ms，最长 ${w.slow[k].top.slice(0, 6).map((x) => x.join(' ')).join('，')}`); }
  if (has('png')) await p.screenshot({ path: join(out, '_title.png') });
  if (rep.warm) {
    const ids = await p.evaluate('__ui.film.shots.map((s) => s.id)');
    for (const id of ids) { if (only && !only.includes(id)) continue; const r = await p.evaluate(([id, at]) => { const f = __ui.film, s = f.shots.find((x) => x.id === id), a = performance.now(), n0 = f.stage.r.info.programs.length; f.frame(s, s.dur * at); const i = f.stage.r.info.render; return { id, ms: Math.round(performance.now() - a), tri: i.triangles, calls: i.calls, late: f.stage.r.info.programs.length - n0, who: f.stage.r.info.programs.slice(n0).map((x) => x.name + ' ' + String(x.cacheKey).slice(-160)), err: f.errors[id] ? String(f.errors[id]).slice(0, 200) : undefined }; }, [id, at]); rep.shots.push(r); if (has('png')) await p.screenshot({ path: join(out, id + '.png') }); }
    const big = rep.shots.filter((s) => s.tri > 1.3e6 || s.calls > 250 || s.err), late = rep.shots.filter((s) => s.late); if (late.length) console.log(`  备片时漏编译的着色程序：${late.map((s) => `${s.id}(${s.late})`).join(' ')}（是哪几个：report.json 的 who）`); lap(`${rep.shots.length} 镜渲完；超预算或出错 ${big.length}：${big.map((s) => `${s.id}(${(s.tri / 1e6).toFixed(2)}M/${s.calls}${s.err ? ' ' + s.err : ''})`).join(' ')}`);
  }
} catch (e) { errs.push(String(e.stack || e)); console.log('[工具]', String(e.stack || e).slice(0, 800)); } finally { await b.close(); }
writeFileSync(join(out, 'report.json'), JSON.stringify(rep, null, 1)); lap(`报错 ${errs.length} 条；${join(out, 'report.json')}`); process.exit(errs.length ? 1 : 0);
