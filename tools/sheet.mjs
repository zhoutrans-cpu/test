// 把若干截图拼成一张：node tools/sheet.mjs out.png cols a.png b.png …
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, cols, ...files] = process.argv.slice(2);
const n = +cols, w = n * 800, rows = Math.ceil(files.length / n);
const html = `<body style="margin:0;background:#222;display:grid;grid-template-columns:repeat(${n},1fr);gap:4px;font:16px sans-serif;color:#fff">` +
  files.map((f) => `<div style="position:relative"><img src="${pathToFileURL(resolve(f)).href}" style="width:100%;display:block"><b style="position:absolute;left:4px;top:2px;background:#000a;padding:0 4px">${f.split('/').pop()}</b></div>`).join('') + '</body>';
writeFileSync('shots/_sheet.html', html);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: w, height: rows * 454 } });
await p.goto(pathToFileURL(resolve('shots/_sheet.html')).href);
await p.screenshot({ path: out });
await b.close();
