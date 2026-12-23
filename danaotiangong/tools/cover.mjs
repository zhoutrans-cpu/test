// 封面图：4-4 他咬下那一口的一刻，配上片头页的片名。产物 src/assets/thumb.jpg（1800×945），打包时抄进 dist/，页面列表和链接预览用它。
// 用法: node danaotiangong/tools/cover.mjs [底图.png]      不给底图就现渲一张（最高画质，约一两分钟）
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..'), out = join(root, 'src/assets/thumb.jpg');
let base = process.argv[2];
if (!base) { const d = join(tmpdir(), 'dntg-cover'); execFileSync('node', [join(root, 'tools/shot.mjs'), '4-4@1.0', '--w', '1600', '--h', '630', '--dsf', '2', '--q', 'high', '--one', '--out', d], { stdio: 'inherit' }); base = join(d, '4-4_1.0.png'); }
if (!existsSync(join(root, 'dist/index.html'))) throw new Error('先打一次包：片名的字从 dist/index.html 里取');
const html = readFileSync(join(root, 'dist/index.html'), 'utf8'), pick = (re) => html.match(re)[0];
const page = `<!doctype html><meta charset="utf-8">${pick(/<style>[\s\S]*?<\/style>/)}<style>
html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; background: #05060c; }
#bg { position: absolute; inset: 0; background: url(data:image/png;base64,${readFileSync(base).toString('base64')}) -352px 0 / 1600px 630px no-repeat; }
#dim { position: absolute; inset: 0; background: radial-gradient(120% 130% at 34% 40%, rgba(4,6,16,0) 38%, rgba(4,6,16,.42) 78%, rgba(4,6,16,.72) 100%), linear-gradient(90deg, rgba(4,6,18,0) 56%, rgba(4,6,18,.62) 78%, rgba(4,6,18,.72) 100%); }
#title { background: none; } #title::before { display: none; } #title h1 { --h: 574px; right: 66px; top: 50%; transform: translateY(-50%); }
</style><body class="is-title">${pick(/<svg width="0"[\s\S]*?<\/svg>/)}<div id="bg"></div><div id="dim"></div><div id="title">${pick(/<h1[\s\S]*?<\/h1>/)}</div>`;
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1.5 });
await p.setContent(page, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
await p.screenshot({ path: out, type: 'jpeg', quality: 90 }); await b.close(); console.log('封面', out);
