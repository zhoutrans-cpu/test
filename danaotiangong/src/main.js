// 正片入口：登记角色/布景/特效 → 引擎启动 → 预热 → 片头。
import './cast/index.js';
import './sets/index.js';
import './fx/index.js';
import { SHOTS, ACTS } from './script.js';
import { RUNS, EXTRAS } from './acts/index.js';
import { boot } from './engine/boot.js';
import { Sound } from './engine/audio.js';
import { UI } from './ui.js';

window.__app = true; // 告诉页面里的装片脚本：真的跑起来了，不用再走退路
document.getElementById('fail').hidden = true; // 装片时误报过的错收掉
window.__load = 0;   // 备片进度 0–1，片头画面照着它一盏一盏亮灯；window.__go 是点下“开演”的时刻（见 ui.js）
const fail = (h, p, again) => { const f = document.getElementById('fail'); f.hidden = false; f.innerHTML = `<b>${h}</b><p>${p}</p>`; if (again) { const b = document.createElement('button'); b.type = 'button'; b.textContent = again === true ? '重新放映' : again; b.onclick = () => location.reload(); f.append(b); } };
(async () => {
  const film = await boot(SHOTS.map((s) => ({ ...s, run: RUNS[s.id] || (() => {}) })), { extras: EXTRAS });
  if (!film) return fail('这台设备打不开三维画面', '需要支持 WebGL 2 的浏览器。换一个新一点的 Chrome、Edge、Safari 或 Firefox，或者在电脑上打开。');
  const src = window.__AUDIO || {}; window.__AUDIO = null; // 单文件版里这是十几兆的字符串，交出去就放手
  const sound = new Sound(src, film.total, window.__els || {}), ui = new UI({ film, sound, acts: ACTS, fail }); window.__ui = ui;
  let last = 0; ui.progress(0);
  const audio = sound.load(), say = (k) => { if (performance.now() - last > 60 || k === 1) { last = performance.now(); ui.progress(k); } };
  // 片头画面先出来，前两幕备齐就能开演；其余的由 ui 的播放循环接着备（见 engine/prep.js）
  await film.warm({ from: ui.back ? film.at(ui.back) : null, on: say, onTitle: () => document.body.classList.add('has-view') });
  await Promise.race([audio, new Promise((r) => setTimeout(r, 4000))]).catch(() => {});
  if (!film.stage.post.check()) return fail('这块显卡画不出这部片子', '显卡驱动编译不了画面最后那几步。更新一下显卡驱动，或者换一个浏览器、换一台设备再试。', true);
  ui.start(); ui.ready();
  // 页面被热更新时，回到原来的位置
  const hot = window.claude?.hot; try { const s = hot?.data?.T; if (typeof s === 'number') ui.seek(s); hot?.snapshot?.(() => ({ T: ui.T })); } catch { /* 没有热更新环境 */ }
})().catch((e) => { console.error(e); fail('放映机卡住了', '重新放映一次试试。如果一直这样，请换个浏览器。', true); });
