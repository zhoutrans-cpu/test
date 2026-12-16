// 构建：src → dist（index.html + app.js），外加仓库根目录下一个可双击打开的单文件版。
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const at = (p) => fileURLToPath(new URL(p, import.meta.url));
mkdirSync(at('dist'), { recursive: true });
await build({ entryPoints: [at('src/main.js')], bundle: true, minify: true, format: 'iife', target: 'es2020', outfile: at('dist/app.js'), legalComments: 'none' });
const html = readFileSync(at('src/index.html'), 'utf8');
writeFileSync(at('dist/index.html'), html);
const js = readFileSync(at('dist/app.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
writeFileSync(at('../筋斗云快递-单文件版.html'), html.replace('<script src="app.js"></script>', () => `<script>${js}</script>`));
console.log('built', (js.length / 1024).toFixed(0) + ' KB');
