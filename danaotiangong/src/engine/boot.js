// 最小启动：建渲染器、舞台、影片。正片页面 main.js 与截图工具都从这里开始。
import { createRenderer } from './gl.js';
import { Stage } from './stage.js';
import { Film } from './director.js';
import { Volume } from './volume.js';
import { initMesh } from '../lib/meshbin.js';
import { initSimplifier, lodEager } from './passes.js';

/**
 * 立刻返回 film（可同步使用），但第一次 film.show() 之前必须等雕刻网格的解码器就绪：
 *   const film = await boot(shots)   或   const film = boot(shots); await film.ready;
 */
export function boot(shots, { canvas = document.getElementById('view'), tier, setup, extras } = {}) {
  const tool = window.__TOOL, r = createRenderer(canvas, tool?.q || tier || new URLSearchParams(location.search).get('q'));
  if (!r) { window.__fail = 'no-webgl2'; return null; }
  const stage = new Stage(r); stage.post.vol = new Volume(r); setup?.(stage);
  const film = new Film(stage, shots, extras);
  if (tool) lodEager(true); // 截图要求同样的时刻得到同样的画面：减面网格当场算好
  if (tool) { const w = innerWidth, h = innerHeight, d = devicePixelRatio; r.setSize(w * d, h * d, false); canvas.style.width = w + 'px'; canvas.style.height = h + 'px'; stage.resize(w * d, h * d); }
  film.ready = Promise.all([initMesh(), initSimplifier()]).then(() => { delete film.then; if (tool) window.__film = film; return film; }); // 截图工具见到 __film 就开始渲染，所以要等解码器
  film.then = (res, rej) => film.ready.then(res, rej); // 让 await boot() 也能用；就绪时上面会先摘掉 then，免得 Promise 无限套娃
  return film;
}
