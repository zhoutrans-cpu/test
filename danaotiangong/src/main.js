// 正片入口：登记角色/布景/特效 → 引擎启动 → 预热 → 片头。
import './cast/index.js';
import './sets/index.js';
import './fx/index.js';
import { SHOTS, ACTS, META } from './script.js';
import { RUNS, EXTRAS } from './acts/index.js';
import { boot } from './engine/boot.js';
import { Sound } from './engine/audio.js';
import { UI } from './ui.js';

const fail = (h, p) => { const f = document.getElementById('fail'); f.hidden = false; f.innerHTML = `<b>${h}</b><p>${p}</p>`; };
(async () => {
  const film = await boot(SHOTS.map((s) => ({ ...s, run: RUNS[s.id] || (() => {}) })), { extras: EXTRAS });
  if (!film) return fail('这台设备打不开三维画面', '需要支持 WebGL 2 的浏览器。换一个新一点的 Chrome、Edge、Safari 或 Firefox，或者在电脑上打开。');
  const sound = new Sound(window.__AUDIO || {}, film.total);
  const ui = new UI({ film, sound, acts: ACTS, credits: META.credits, minutes: `${Math.floor(film.total / 60)} 分 ${Math.round(film.total % 60)} 秒` });
  let last = 0; ui.progress(0); window.__ui = ui;
  const audio = sound.load?.(), say = (k) => { if (performance.now() - last > 60 || k === 1) { last = performance.now(); ui.progress(k, META.loading ? META.loading(k) : undefined); } };
  // 片头画面先出来，前两幕备齐就能开演；其余的由 ui 的播放循环接着备（见 engine/prep.js）
  await film.warm({ on: say, onTitle: () => document.body.classList.add('has-view') });
  await Promise.race([audio, new Promise((r) => setTimeout(r, 4000))]).catch(() => {});
  ui.ready(); ui.start();
  // 页面被热更新时，回到原来的位置
  const hot = window.claude?.hot; try { const s = hot?.data?.T; if (typeof s === 'number') ui.seek(s); hot?.snapshot?.(() => ({ T: ui.T })); } catch { /* 没有热更新环境 */ }
})().catch((e) => { console.error(e); fail('放映机卡住了', '刷新页面再试一次。如果一直这样，请换个浏览器。'); });
