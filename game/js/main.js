'use strict';
/* 总管：开张、主循环、输入、存档，把玩法、画面、声音、界面接到一起。 */
(() => {
  const $ = (id) => document.getElementById(id), stage = $('stage'), { min, max, hypot } = Math;
  // ═════════ 存档：只存在这台机器的浏览器里，存不了也不碍事 ═════════
  const KEY = 'si-wan-ba-qian', read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const rec = { best: null, wins: 0, runs: 0, run: null, opt: {}, ...read() };
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(rec)); } catch { /* 无痕模式之类，算了 */ } };

  // title 片头 / play 开打 / pick 选神通 / intro 魔头亮相 / pause / fall 倒下 / final 最后一只 / epilogue 收场 / report 战报
  let state = 'boot', stateT = 0, prev = 0, T = 0, stopT = 0, slowT = 0, saveT = 0, newBoss = null, hinted = {};
  const go = (s) => { state = s; stateT = 0; document.body.dataset.s = s; };
  const alive = () => ['play', 'pick', 'intro', 'pause'].includes(state);
  function save() { if (alive() && !Sim.st.over && !Sim.st.final) { rec.run = Sim.save(); keep(); } }

  // ═════════ 一局的起落 ═════════
  function begin(hard, saved) {
    Sound.start(); Sound.sfx('pick'); const v = { vw: window.innerWidth / Scene.base(), vh: window.innerHeight / Scene.base() };
    if (saved) Sim.load(saved, v); else { Sim.reset({ ...v, hard }); rec.runs++; rec.run = null; }
    Scene.reset('play'); UI.start(); newBoss = null; hinted = {}; stopT = slowT = 0; saveT = 8; go('play'); Sound.mood(Sim.st.boss >= 3 ? 'last' : 'fight'); keep(); clearInput();
    if (saved) UI.say(['悟空', '方才打到哪儿了？接着来！', 2]); else DATA.SAY.open.forEach((l) => UI.say(l));
  }
  function home() { save(); UI.report && $('report').setAttribute('hidden', ''); $('pause').hidden = true; UI.hideIntro(); Scene.look(null); Scene.reset('title'); go('title'); UI.title(rec, rec.run); Sound.mood('title'); }
  function openPick() { go('pick'); UI.pick(Sim.offer(), Sim.st.rerolls, Sim.st.lv); Sound.sfx('level'); }
  function picked(card) { Sim.take(card); Sound.sfx('pick'); UI.kit(); if (Sim.st.pending) openPick(); else { go('play'); stopT = 0.12; save(); } }
  function pause() { if (state !== 'play') return; go('pause'); UI.pause(true, rec.opt); clearInput(); save(); }
  function unpause() { if (state !== 'pause') return; UI.pause(false); go('play'); clearInput(); }
  function introDone() { if (state !== 'intro' || stateT < 0.6) return; UI.hideIntro(); Scene.look(null); go('play'); UI.say(['太白金星', newBoss.tip, 4.6], true); newBoss = null; }
  function judge(spare) {
    if (state !== 'final') return; UI.final(false); Sim.judge(spare); Scene.end(); Scene.look(null); go('epilogue'); UI.hush(); if (!spare) Sound.sfx('big'); Sound.sfx('win');
    (spare ? [['旁白', '从此，师驼岭夜夜有人打更。', 3], ['小钻风', '天干物燥，小心火烛——', 3]] : [['旁白', '师驼岭上，再没有梆子声。', 3.4]]).forEach((l) => UI.say(l)); UI.say(['八戒', '猴哥！星星出来了！', 2.4]); setTimeout(() => state === 'epilogue' && UI.say(['悟空', '灯灭了，天才亮。走，取经去。', 3]), 1500);
  }
  function settle() { // 记账，出战报
    const st = Sim.st, r = { k: st.kills, t: st.t, won: st.won, hard: st.hard }, b = rec.best, better = !b || (r.won && !b.won) || (r.won && b.won && r.t < b.t) || (!r.won && !b.won && r.k > b.k);
    const news = r.won && !rec.wins ? '「大圣」已解锁：下回开打前，在片头选。' : better && b ? '破了自己的纪录。' : ''; if (better) rec.best = r; if (r.won) rec.wins++; rec.run = null; keep(); UI.hush(); UI.report(news); go('report');
  }

  // ═════════ 输入：键盘、鼠标、触屏 ═════════
  const keys = new Set(), mouse = { on: false, x: 0, y: 0 }, tp = { id: null, x: 0, y: 0, dx: 0, dy: 0, t: 0, far: 0 }; let dashT = 0;
  const dash = () => { dashT = 0.3; }; // 按早了一点点也算数
  function clearInput() { keys.clear(); mouse.on = false; tp.id = null; tp.dx = tp.dy = 0; dashT = 0; UI.stick(null); }
  const down = (...c) => c.some((k) => keys.has(k));
  function input() {
    let x = (down('KeyD', 'ArrowRight') ? 1 : 0) - (down('KeyA', 'ArrowLeft') ? 1 : 0), y = (down('KeyS', 'ArrowDown') ? 1 : 0) - (down('KeyW', 'ArrowUp') ? 1 : 0);
    if (tp.id !== null) { x = tp.dx / 48; y = tp.dy / 48; } else if (mouse.on) { const [px, py] = Scene.toScreen(Sim.P.x, Sim.P.y - 24), dx = mouse.x - px, dy = mouse.y - py, d = hypot(dx, dy); if (d > 16) { const k = min(1, d / 80) / d; x = dx * k; y = dy * k; } }
    const m = hypot(x, y); if (m > 1) { x /= m; y /= m; } const go = dashT > 0 && Sim.P.dcd <= 0; if (go) dashT = 0; return { x, y, dash: go };
  }
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; Sound.start(); const c = e.code; keys.add(c); // 选神通时也记着，选完还按着就接着走
    if (state === 'pick' || state === 'final') { if (UI.key(c)) e.preventDefault(); return; }
    if (state === 'title' && c === 'Enter' && document.activeElement === document.body) { $('btnStart').click(); return; }
    if (c === 'KeyM') { toggleMute(); return; }
    if (state === 'intro' && !e.repeat) { introDone(); e.preventDefault(); return; }
    if (state === 'epilogue' && stateT > 3 && !e.repeat) { settle(); return; }
    if (c === 'Escape' || c === 'KeyP') { if (state === 'play') pause(); else unpause(); e.preventDefault(); return; }
    if (state !== 'play') return;
    if (['Space', 'ShiftLeft', 'ShiftRight', 'KeyJ', 'KeyK'].includes(c)) { if (!e.repeat) dash(); e.preventDefault(); return; }
    if (c.startsWith('Arrow')) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  stage.addEventListener('contextmenu', (e) => e.preventDefault());
  stage.addEventListener('pointerdown', (e) => {
    Sound.start(); if (state === 'epilogue' && stateT > 3) { settle(); return; } if (state !== 'play') return; e.preventDefault();
    if (e.pointerType === 'mouse') { if (e.button === 2) dash(); else { mouse.on = true; mouse.x = e.clientX; mouse.y = e.clientY; } }
    else if (tp.id === null) Object.assign(tp, { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0, t: T, far: 0 }); else dash(); // 第二根手指点一下，翻筋斗
    try { stage.setPointerCapture(e.pointerId); } catch { /* 有的浏览器不让 */ }
  });
  stage.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') { mouse.x = e.clientX; mouse.y = e.clientY; return; } if (e.pointerId !== tp.id) return;
    let dx = e.clientX - tp.x, dy = e.clientY - tp.y; const d = hypot(dx, dy); tp.far = max(tp.far, d); if (d > 48) { tp.x += dx * (1 - 48 / d); tp.y += dy * (1 - 48 / d); dx *= 48 / d; dy *= 48 / d; } // 摇杆跟着手指走
    if (d < 7) dx = dy = 0; tp.dx = dx; tp.dy = dy; if (tp.far > 7) UI.stick(tp);
  });
  const lift = (e) => { if (e.pointerType === 'mouse') { mouse.on = false; return; } if (e.pointerId !== tp.id) return; if (tp.far < 12 && T - tp.t < 0.24) dash(); tp.id = null; tp.dx = tp.dy = 0; UI.stick(null); };
  stage.addEventListener('pointerup', lift); stage.addEventListener('pointercancel', lift);
  UI.dashButton.addEventListener('pointerdown', (e) => { e.preventDefault(); dash(); });
  const away = () => { clearInput(); if (state === 'play') pause(); };
  window.addEventListener('blur', away); window.addEventListener('pagehide', save); document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); away(); } Sound.suspend(document.hidden); });

  function toggleMute() { rec.opt.mute = !rec.opt.mute; Sound.mute(rec.opt.mute); UI.toggles(rec.opt); keep(); }
  function toggleCalm() { rec.opt.calm = !rec.opt.calm; Scene.calm = rec.opt.calm; UI.toggles(rec.opt); keep(); }

  // ═════════ 掉帧就降一点清晰度；降了也没用，说明不是画面的事，再升回来 ═════════
  const perf = { sum: 0, n: 0, last: 0, wait: 0, calm: 0 };
  function tune(ms) {
    perf.sum += ms; if (++perf.n < 40) return; const avg = perf.sum / perf.n; perf.sum = perf.n = 0; if (perf.wait > 0) { perf.wait--; return; }
    if (perf.last) { const helped = avg < perf.last * 0.92; perf.last = 0; if (!helped) { GFX.setRatio(1); perf.wait = 30; return; } }
    if (avg > 21 && GFX.ratio > 0.5) { perf.last = avg; perf.calm = 0; GFX.setRatio(GFX.ratio * 0.82); } else if (avg < 17.4 && GFX.ratio < 1 && ++perf.calm > 14) { perf.calm = 0; GFX.setRatio(GFX.ratio * 1.12); }
  }

  // ═════════ 主循环 ═════════
  function advance(real) {
    let dt = real; if (slowT > 0) { slowT -= real; dt *= 0.32; } if (stopT > 0) { stopT -= real; dt *= 0.06; }
    dashT -= real; const inp = input(), n = dt > 0.021 ? 2 : 1; for (let i = 0; i < n; i++) { Sim.step(dt / n, inp); inp.dash = false; if (state !== 'play' || newBoss) break; }
    const st = Sim.st, P = Sim.P; Sound.heat(min(1, st.kills / 14000 + Sim.E.n / 2600), P.hp < P.mhp * 0.35 ? 1 : 0);
    if ((saveT -= real) <= 0) { saveT = 8; save(); }
    if (rec.runs <= 1) { // 头一回来的，提点几句
      if (!hinted.a && st.t > 4) { hinted.a = 1; UI.note('走位躲开妖怪就行，棒子自己会打', 3.6); } if (!hinted.b && st.t > 9) { hinted.b = 1; UI.say(['太白金星', '地上的小金莲是功德，攒够了就能学神通。', 3.8]); }
      if (!hinted.c && P.hp < P.mhp * 0.75) { hinted.c = 1; UI.say(['八戒', UI.touch ? '猴哥，被围住了就点一下，翻个筋斗！' : '猴哥，被围住了就按空格，翻个筋斗！', 3.4]); }
    }
    if (state !== 'play') return dt;
    if (newBoss && !Sim.B) newBoss = null;
    if (newBoss) { go('intro'); UI.intro(newBoss); UI.hush(); Scene.look({ x: Sim.B.x, y: Sim.B.y - 10, k: 1.3 }); Sound.mood('boss'); Sound.sfx('entrance'); } else if (st.pending && !st.over && !st.final) openPick();
    return dt;
  }
  function frame(now) {
    requestAnimationFrame(frame); const ms = now - prev; prev = now; if (GFX.lost || document.hidden) return; const real = min(0.05, max(0.001, ms / 1000)), wall = min(0.5, ms / 1000); T += real; stateT += wall; let dt = 0; // 场上最多一步 0.05 秒；字幕、过场按真实时间走
    if (state === 'play') { dt = advance(real); if (ms < 200) tune(ms); }
    else if (state === 'fall') { dt = real * (stateT < 1.4 ? 0.3 : 0.7); Sim.step(dt, { x: 0, y: 0 }); if (stateT > 2.6) settle(); }
    else if (state === 'final') { dt = real; Sim.step(dt, { x: 0, y: 0 }); if ($('final').hidden && stateT > 2.4) { UI.hush(); UI.final(true); } }
    else if (state === 'epilogue') { dt = real; if (Sim.st.spared && stateT % 3.6 < wall) Sound.sfx('clap'); if (stateT > 12.5) settle(); }
    else if (state === 'intro') { dt = real; if (stateT > 3.4) introDone(); }
    else if (state === 'pick') dt = real * 0.5;
    else if (state === 'title' || state === 'report') dt = real;
    if (state === 'title') UI.hero.draw(T);
    Scene.update(dt, real); Scene.draw(T, dt); if (!$('hud').hidden) UI.hud(state === 'pause' ? 0 : wall); else UI.talk(wall); Sound.tick();
  }

  // ═════════ 开张 ═════════
  function wire() {
    Sim.listen('boss', (d) => { newBoss = d; }); Sim.listen('stop', (t) => { stopT = max(stopT, t); }); Sim.listen('swing', (n) => { if (n >= 40) stopT = max(stopT, 0.045); }); Sim.listen('fx', (k) => { if (k === 'bossdie') slowT = 0.9; if (k === 'revive') slowT = 0.35; });
    Sim.listen('act', (k) => Sound.mood(k >= 3 ? 'last' : 'fight')); Sim.listen('over', (won) => { if (!won) { go('fall'); UI.hush(); Sound.mood('calm'); clearInput(); } });
    Sim.listen('final', (l) => { go('final'); Scene.shakeBy(6); clearInput(); UI.hush(); UI.say(['悟空', '……还有一只？', 1.8]); Sound.mood('calm'); Scene.look({ x: (Sim.P.x + l.x) / 2, y: Sim.P.y - 10, k: 1.45 }); });
  }
  const resize = () => { GFX.resize(window.innerWidth, window.innerHeight); UI.hero.size(); };
  async function boot(data) {
    if (data && data.run) rec.run = data.run; if (data && data.opt) Object.assign(rec.opt, data.opt);
    if (rec.opt.calm === undefined && window.matchMedia('(prefers-reduced-motion: reduce)').matches) rec.opt.calm = true;
    UI.init({ start: (hard) => begin(hard), resume: () => rec.run && begin(false, rec.run), picked, reroll() { Sim.st.rerolls--; UI.pick(Sim.offer(), Sim.st.rerolls, Sim.st.lv); Sound.sfx('card'); }, pause, unpause, mute: toggleMute, calm: toggleCalm, again: () => begin(!!Sim.st.hard), home, judge, skip: introDone }, rec.opt);
    Sound.mute(!!rec.opt.mute); Scene.calm = !!rec.opt.calm;
    // 字体异步取：取得到就用书法字，等不到先用系统的楷体、宋体开张，晚到了再把图集重烘一遍
    const brush = '"Ma Shan Zheng"', serif = '"Noto Serif SC"', fonts = document.fonts, late = new Promise((r) => { setTimeout(r, 3500, 'late'); }), css = document.createElement('link');
    css.rel = 'stylesheet'; css.href = 'https://fonts.googleapis.com/css2?family=Ma+Shan+Zheng&family=Noto+Serif+SC:wght@400;600;900&display=swap';
    const faces = new Promise((r) => { css.onload = r; css.onerror = r; }).then(() => Promise.all([fonts.load(`40px ${brush}`, '0123456789功德+定丹令四万八千余妖齐天大圣不绕开打'), fonts.load(`600 20px ${serif}`, '唵嘛呢叭咪吽如意金箍棒')])).catch(() => {});
    document.head.append(css); const tardy = (await Promise.race([faces, late])) === 'late';
    const bake = () => { GFX.bake(spriteList()); Scene.ready(); };
    let ok = false; try { ok = GFX.init(stage, bake); if (ok) bake(); } catch (e) { console.error(e); ok = false; }
    if (tardy) faces.then(() => { if (!GFX.lost) bake(); });
    if (!ok) { UI.fail('这台设备打不开 WebGL2，戏台搭不起来。换个新一点的浏览器再来吧。'); return; }
    Sim.reset(); wire(); Scene.listen(); Sound.listen(); window.addEventListener('resize', resize); resize(); $('fail').hidden = true;
    Scene.reset('title'); go('title'); UI.title(rec, rec.run); prev = performance.now(); requestAnimationFrame(frame);
    await faces; // 其余要用的字，趁片头悄悄取来
    const names = [...Object.values(DATA.SKILLS).flatMap((s) => [s.name, ...s.lv.map((l) => l[0])]), ...Object.values(DATA.PASSIVES).map((p) => p.name), ...DATA.BOSSES.map((b) => b.rank + b.name), ...DATA.RANKS.map((r) => r[1]), ...Object.values(DATA.SAY.marks)].join('');
    try { fonts.load(`30px ${brush}`, names + '功德圆满歇口气捷报战报一棒接着打再来一局送走放他一马行者'); fonts.load(`600 16px ${serif}`, '道行挑一样换批还能次新神通修行第重圆满'); } catch { /* 同上 */ }
  }
  const hot = window.claude && window.claude.hot; // 页面更新时，把没打完的一局带过去
  if (hot && hot.snapshot) hot.snapshot(() => ({ run: alive() && !Sim.st.over && !Sim.st.final ? Sim.save() : rec.run, opt: rec.opt }));
  if (hot && hot.ready) hot.ready(boot); else boot((hot && hot.data) || {});
})();
