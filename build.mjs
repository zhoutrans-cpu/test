// 构建：同一个放映器（main.js）配不同的戏（ep1.js / ep2.js）。
// 每出戏产出：dist 下的页面 + 脚本、一个可双击打开的单文件版、一份剧本 Markdown。
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const EPISODES = [
  { mod: 'ep1.js', script: 'script.js', html: 'index.html', js: 'app.js', single: '太空西游记-单文件版.html', md: '剧本.md' },
  { mod: 'ep2.js', script: 'script2.js', html: 'danao.html', js: 'danao.js', single: '太空西游记·大闹天空-单文件版.html', md: '剧本·大闹天空.md' },
];

const CN = '零一二三四五六七八九';
const cn = (n) => (n < 10 ? CN[n] : (n < 20 ? '' : CN[Math.floor(n / 10)]) + '十' + (n % 10 ? CN[n % 10] : ''));
const fill = (tpl, map) => tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => { if (!(k in map)) throw new Error('模板缺少 ' + k); return map[k]; });

mkdirSync('dist', { recursive: true });
const tpl = readFileSync('src/index.html', 'utf8');
for (const ep of EPISODES) Object.assign(ep, await import('./src/' + ep.script));

for (const [i, ep] of EPISODES.entries()) {
  await build({
    entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2020', legalComments: 'none',
    outfile: 'dist/' + ep.js, alias: { episode: resolve('src', ep.mod) },
  });
  const other = EPISODES[1 - i], m = ep.META;
  const page = (js, otherHref) => {
    const link = (label) => (otherHref ? `<a class="other" href="${encodeURI(otherHref)}">${label} · ${other.META.subtitle}</a>` : '');
    return fill(tpl, {
      TITLE: m.title, SUB: m.subtitle, SEARCH: m.search, INTEL: m.intel,
      SLATE: `${cn(ep.ACTS.length)}场 · ${cn(ep.SHOTS.length)}镜`,
      QUOTE_WHO: m.quoteWho, QUOTE: m.quote, REPLY: m.reply, JS: js,
      OTHER_TITLE: link('另一出'), OTHER_END: link(i === 0 ? '前传' : '下一出'),
    });
  };
  writeFileSync('dist/' + ep.html, page(ep.js, other.html));
  const js = readFileSync('dist/' + ep.js, 'utf8').replace(/<\/script/gi, '<\\/script');
  const inline = (html) => html.replace(`<script src="${ep.js}"></script>`, () => `<script>${js}</script>`);
  writeFileSync(ep.single, inline(page(ep.js, other.single)));
  // 发布成单页时用：不带指向另一出的相对链接
  writeFileSync('dist/' + ep.html.replace('.html', '.solo.html'), inline(page(ep.js, '')));
  writeFileSync(ep.md, ep.scriptMarkdown());
  console.log(ep.META.subtitle, (js.length / 1024).toFixed(0) + ' KB', ep.SHOTS.length + ' 镜', Math.floor(ep.TOTAL / 60) + ':' + String(Math.floor(ep.TOTAL % 60)).padStart(2, '0'));
}
