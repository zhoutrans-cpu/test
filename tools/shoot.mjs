// 逐镜截图：node tools/shoot.mjs [frac=0.5] [ids...]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { pathToFileURL } from 'node:url';
import { writeFileSync } from 'node:fs';
const frac = parseFloat(process.argv[2] || '0.5');
const only = process.argv.slice(3);
const W = 800, H = 450;
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
const errs = [];
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
page.on('pageerror', (e) => errs.push('PAGEERROR: ' + e.message + '\n' + e.stack));
await page.goto(pathToFileURL(process.cwd() + '/dist/' + (process.env.PAGE || 'index.html')).href);
await page.waitForTimeout(2500);
const ok = await page.evaluate(() => !!window.__film);
if (!ok) { console.log('NO __film'); console.log(errs.join('\n')); await browser.close(); process.exit(1); }
if (only[0] === 'title') { await page.screenshot({ path: 'shots/title.png' }); console.log(errs.slice(0, 20).join('\n')); await browser.close(); process.exit(0); }
const shots = await page.evaluate(() => window.__film.SHOTS.map((s) => ({ id: s.id, start: s.start, dur: s.dur })));
const files = [];
for (const s of shots) {
  const pick = only.find((o) => o.split('@')[0] === s.id);
  if (only.length && !pick) continue;
  const fr = pick && pick.includes('@') ? parseFloat(pick.split('@')[1]) : frac;
  await page.evaluate((t) => window.__film.show(t), s.start + s.dur * fr);
  await page.waitForTimeout(450);
  const f = `shots/${s.id}_${String(Math.round(frac * 100)).padStart(3, '0')}.png`;
  await page.screenshot({ path: f });
  files.push({ f, id: s.id });
}
// 拼成联系表
const per = 12;
for (let i = 0; i < files.length; i += per) {
  const part = files.slice(i, i + per);
  const html = `<body style="margin:0;background:#222;display:grid;grid-template-columns:repeat(3,1fr);gap:4px;font:14px sans-serif;color:#fff">` +
    part.map((p) => `<div style="position:relative"><img src="${pathToFileURL(process.cwd() + '/' + p.f).href}" style="width:100%;display:block"><b style="position:absolute;left:4px;top:2px;background:#000a;padding:0 4px">${p.id}</b></div>`).join('') + '</body>';
  writeFileSync('shots/_sheet.html', html);
  const p2 = await browser.newPage({ viewport: { width: 1500, height: 1130 } });
  await p2.goto(pathToFileURL(process.cwd() + '/shots/_sheet.html').href);
  await p2.screenshot({ path: `shots/sheet_${String(Math.round(frac * 100)).padStart(3, '0')}_${i / per}.png` });
  await p2.close();
}
console.log([...new Set(errs)].slice(0, 25).join('\n') || 'no console errors');
await browser.close();
