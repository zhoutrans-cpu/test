// 构建：src → dist（index.html + app.js），外加一个可双击打开的单文件版，以及 剧本.md。
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { scriptMarkdown } from './src/script.js';

mkdirSync('dist', { recursive: true });
await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2020', outfile: 'dist/app.js', legalComments: 'none' });
const html = readFileSync('src/index.html', 'utf8');
writeFileSync('dist/index.html', html);
const js = readFileSync('dist/app.js', 'utf8').replace(/<\/script/gi, '<\\/script');
writeFileSync('太空西游记-单文件版.html', html.replace('<script src="app.js"></script>', () => `<script>${js}</script>`));
writeFileSync('剧本.md', scriptMarkdown());
console.log('built', (js.length / 1024).toFixed(0) + ' KB');
