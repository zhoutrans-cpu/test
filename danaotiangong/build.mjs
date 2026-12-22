// 打包：node danaotiangong/build.mjs
//   danaotiangong/dist/            网页版（index.html + app.js + 两条音轨），可直接放到任何静态站点
//   太空西游记之大闹天宫.html         单文件版，双击即可离线观看
//   大闹天宫-剧本.md                 剧本全文
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync, statSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url)), top = resolve(root, '..'), src = join(root, 'src'), dist = join(root, 'dist');
mkdirSync(dist, { recursive: true });
const read = (p) => readFileSync(p), b64 = (p) => read(p).toString('base64'), mb = (p) => (statSync(p).size / 1048576).toFixed(2) + ' MB';

await build({ entryPoints: [join(src, 'main.js')], bundle: true, minify: true, target: 'es2021', format: 'iife', outfile: join(dist, 'app.js'), loader: { '.bin': 'binary' }, legalComments: 'none', logLevel: 'warning' });
const { SHOTS, ACTS, META } = await import(pathToFileURL(join(src, 'script.js')).href);

const fonts = [['DNbrush', 'brush'], ['DNhead', 'head'], ['DNtext', 'text']].map(([n, f]) => { const p = join(src, 'assets/fonts', f + '.woff2'); return existsSync(p) ? `@font-face{font-family:"${n}";src:url(data:font/woff2;base64,${b64(p)}) format("woff2");font-display:block}` : ''; }).join('\n');
const css = readFileSync(join(src, 'style.css'), 'utf8').replace(/\/\*[^*]*\*\//g, '').replace(/\n\s*/g, '\n').trim();
const html = readFileSync(join(src, 'index.html'), 'utf8').replace('<!--SEARCH-->', `<meta name="claude:search" content="${META.search}">\n<meta name="description" content="${META.search}">`).replace('/*FONTS*/', () => fonts).replace('/*CSS*/', () => css);
const audio = ['score', 'voice'].map((n) => [n, join(src, 'assets/audio', n + '.mp3')]).filter(([, p]) => existsSync(p));

for (const [n, p] of audio) copyFileSync(p, join(dist, n + '.mp3'));
writeFileSync(join(dist, 'index.html'), html.replace('<!--DATA-->', () => `<script>window.__AUDIO=${JSON.stringify(Object.fromEntries(audio.map(([n]) => [n, n + '.mp3'])))}</script>`).replace('<!--APP-->', '<script src="app.js"></script>'));
const single = join(top, '太空西游记之大闹天宫.html'), app = readFileSync(join(dist, 'app.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
writeFileSync(single, html.replace('<!--DATA-->', () => `<script>window.__AUDIO=${JSON.stringify(Object.fromEntries(audio.map(([n, p]) => [n, 'data:audio/mpeg;base64,' + b64(p)])))}</script>`).replace('<!--APP-->', () => `<script>${app}</script>`));

let md = `# 太空西游记之大闹天宫\n\n${META.logline}\n`, act = null, no = 0;
for (const s of SHOTS) {
  if (s.act !== act) { act = s.act; const a = ACTS.find((x) => x.id === act); md += `\n## ${[a.no, a.name].filter(Boolean).join('　')}\n\n${a.syn ? `*${a.syn}*\n\n` : ''}`; }
  md += `**${++no}**　${s.desc || ''}（${s.dur} 秒）\n`; for (const l of s.lines || []) md += `> ${l.who}：${l.text}\n`; md += '\n';
}
writeFileSync(join(top, '大闹天宫-剧本.md'), md);
console.log('app.js', mb(join(dist, 'app.js')), '| index.html', mb(join(dist, 'index.html')), ...audio.map(([n]) => `| ${n}.mp3 ${mb(join(dist, n + '.mp3'))}`), '| 单文件', mb(single));
