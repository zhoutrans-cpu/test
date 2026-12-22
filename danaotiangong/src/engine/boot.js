// 最小启动：建渲染器、舞台、影片。正片页面 main.js 与截图工具都从这里开始。
import { createRenderer } from './gl.js';
import { Stage } from './stage.js';
import { Film } from './director.js';
import { Volume } from './volume.js';

export function boot(shots, { canvas = document.getElementById('view'), tier, setup } = {}) {
  const tool = window.__TOOL, r = createRenderer(canvas, tool?.q || tier || new URLSearchParams(location.search).get('q'));
  if (!r) { window.__fail = 'no-webgl2'; return null; }
  const stage = new Stage(r); stage.post.vol = new Volume(r); setup?.(stage);
  const film = new Film(stage, shots);
  if (tool) { const w = innerWidth, h = innerHeight, d = devicePixelRatio; r.setSize(w * d, h * d, false); canvas.style.width = w + 'px'; canvas.style.height = h + 'px'; stage.resize(w * d, h * d); window.__film = film; }
  return film;
}
