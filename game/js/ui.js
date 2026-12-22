'use strict';
/* 界面：片头、余妖计数、选神通、魔头亮相、字幕、战报。画面在画布上，字都在网页里。 */
const UI = (() => {
  const $ = (id) => document.getElementById(id), D = DATA, { min, max, floor, round } = Math;
  const show = (n, on = true) => { n.hidden = !on; };
  const el = (tag, cls, ...kids) => { const n = document.createElement(tag); if (cls) n.className = cls; n.append(...kids.filter((k) => k !== null && k !== undefined)); return n; };
  const NUM = '零一二三四五六七八九十', cn = (n) => (n <= 10 ? NUM[n] : String(n));
  const comma = (n) => String(round(n)).replace(/\B(?=(\d{3})+$)/g, ',');
  const clock = (s) => (s < 60 ? `${floor(s)} 秒` : `${floor(s / 60)} 分 ${String(floor(s % 60)).padStart(2, '0')} 秒`);
  /** 把皮影铺里的图标画成一张小画布 */
  function icon(key, px, scale = 1) {
    const c = document.createElement('canvas'), k = min(3, window.devicePixelRatio || 1), g = c.getContext('2d'); c.width = c.height = round(px * k); c.style.width = c.style.height = px + 'px'; c.setAttribute('aria-hidden', 'true');
    g.scale((px * k) / 118, (px * k) / 118); g.translate(59, 59); g.scale(scale, scale); Art.icon[key](g); return c;
  }
  const SVG = { on: '<path d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>', off: '<path d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="m17 9.5 5 5m0-5-5 5"/>', pause: '<path d="M8.5 5v14M15.500 5v14"/>' };
  const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${SVG[k]}</svg>`;
  const touch = window.matchMedia('(pointer: coarse)').matches;
  let act = {}; // main.js 交进来的回调

  // ═════════ 打起来时 ═════════
  const cells = []; let shown = D.TOTAL, lastText = '', cache = {};
  const put = (n, key, v) => { if (cache[key] !== v) { cache[key] = v; n.textContent = v; } };
  const bar = (n, key, v) => { v = round(max(0, min(1, v)) * 500) / 500; if (cache[key] !== v) { cache[key] = v; n.style.transform = `scaleX(${v})`; } };
  function count(v) {
    const t = comma(v).padStart(6, ' '); if (t === lastText) return;
    for (let i = 0; i < 6; i++) if (t[i] !== lastText[i]) { cells[i].textContent = t[i]; cells[i].hidden = t[i] === ' '; } lastText = t;
  }
  const replay = (n, cls = 'on') => { n.classList.remove(cls); void n.offsetWidth; n.classList.add(cls); };
  function hud(dt) {
    const st = Sim.st, P = Sim.P, B = Sim.B, left = D.TOTAL - st.kills;
    shown += (left - shown) * min(1, dt * 10); if (Math.abs(shown - left) < 0.6) shown = left; count(Math.ceil(shown)); bar($('road'), 'road', left / D.TOTAL);
    bar($('xp'), 'xp', st.pending ? 1 : st.xp / st.need); put($('lv'), 'lv', String(st.lv)); bar($('hp'), 'hp', P.hp / P.mhp); bar($('hpGhost'), 'ghost', P.hp / P.mhp); put($('hpText'), 'hpText', `${Math.ceil(max(0, P.hp))} / ${P.mhp}`);
    const low = P.hp < P.mhp * 0.32 && P.hp > 0; if (cache.low !== low) { cache.low = low; $('hp').parentNode.classList.toggle('low', low); }
    if (cache.lives !== st.lives) { cache.lives = st.lives; [...$('lives').children].forEach((c, i) => c.classList.toggle('off', i >= st.lives)); $('lives').setAttribute('aria-label', `救命毫毛还剩 ${st.lives} 根`); }
    if (cache.act !== st.boss) { cache.act = st.boss; [...$('road').parentNode.querySelectorAll('u')].forEach((u, i) => u.classList.toggle('done', i < st.boss)); }
    const boss = !!B && B.s !== 'enter'; if (cache.boss !== boss) { cache.boss = boss; show($('bossBar'), boss); if (boss) $('bossName').textContent = `${B.d.rank} · ${B.d.name}`; } if (boss) bar($('bossHp'), 'bossHp', B.hp / B.mhp);
    if (touch) { const cd = max(0, P.dcd / st.dashCd), q = round(cd * 50) * 2; if (cache.cd !== q) { cache.cd = q; $('btnDash').style.setProperty('--cd', q + '%'); } }
    bubble(dt); talk(dt); if (noteT > 0 && (noteT -= dt) <= 0) $('note').classList.remove('on');
  }
  const pips = (lv, n) => el('span', 'pips', ...Array.from({ length: n }, (_, i) => el('i', i < lv ? 'on' : '')));
  function kitList(px, small) {
    const st = Sim.st, out = [];
    for (const k in st.skills) { const li = el('li', st.skills[k] === 5 ? 'max' : '', icon(D.SKILLS[k].icon, px), pips(st.skills[k], 5)); li.title = `${D.SKILLS[k].name} ${cn(st.skills[k])}重`; out.push(li); }
    for (const k in st.passives) { const li = el('li', 'p', icon(D.PASSIVES[k].icon, small), pips(st.passives[k], 3)); li.title = `${D.PASSIVES[k].name} ${cn(st.passives[k])}重`; out.push(li); } return out;
  }
  const kit = () => $('kit').replaceChildren(...kitList(44, 30));

  // 小钻风头上的话
  let scoutText = null, scoutT = 0;
  function bubble(dt) {
    const b = $('bubble'), s = Scene.scout; if (!scoutText || !s) { if (!b.hidden) show(b, false); return; }
    const near = Math.hypot(s[0] - Sim.P.x, s[1] - Sim.P.y) < 270; if (near && !cache.ran) { cache.ran = 1; scoutText = D.SAY.scout[Math.random() < 0.5 ? 3 : 4]; scoutT = 0; } else if ((scoutT += dt) > 3.4) { scoutT = 0; scoutText = D.SAY.scout[near ? 3 + floor(Math.random() * 2) : floor(Math.random() * 3)]; }
    const [x, y] = Scene.toScreen(s[0], s[1] - 66), w = window.innerWidth, h = window.innerHeight, off = x < -20 || x > w + 20 || y < 78 || y > h + 40; if (b.hidden !== off) show(b, !off); if (off) return;
    if (b.textContent !== scoutText) { b.textContent = scoutText; cache.bw = b.offsetWidth; } const half = (cache.bw || 160) / 2 + 8; b.style.transform = `translate(${round(max(half, min(w - half, x)))}px, ${round(y)}px) translate(-50%, -100%)`;
  }

  // ═════════ 字幕：排队，一句一句来 ═════════
  let queue = [], line = null, lineT = 0;
  function say(l, urgent) { if (!l) return; if (urgent) { queue = []; lineT = 0; line = null; } if (queue.length < 3) queue.push(l); }
  function talk(dt) {
    if (line && (lineT -= dt) > 0) return; if (line && lineT > -0.22) { $('sub').classList.remove('on'); return; }
    line = queue.shift() || null; if (!line) { if ($('sub').classList.contains('on')) $('sub').classList.remove('on'); return; }
    const [who, text, sec] = line; $('sub').replaceChildren(...(who === '旁白' ? [text] : [el('b', '', who), text])); $('sub').classList.add('on'); lineT = sec || 1.5 + text.length * 0.13;
  }
  const hush = () => { queue = []; line = null; lineT = 0; $('sub').classList.remove('on'); };
  let noteT = 0; const note = (t, sec = 2) => { $('note').textContent = t; $('note').classList.add('on'); noteT = sec; };

  const NOTES = { peach: '蟠桃：气血回了三成半', fish: '木鱼一响，满地功德都来了', pill: '九转金丹：身长三丈，撞谁谁飞', mirror: '照妖镜：眼前的妖怪，全照化了' };
  function listen() {
    Sim.listen('say', (l) => say(l)); Sim.listen('item', (k) => note(NOTES[k])); Sim.listen('scout', (t) => { scoutText = t && D.SAY.scout[floor(Math.random() * 3)]; scoutT = 0; cache.ran = 0; if (t) note('小钻风来巡山了，追上他有好东西', 3); });
    Sim.listen('swing', (n) => { if (n < 12) return; const c = $('combo'); c.textContent = `一棒 ${n}`; c.style.setProperty('--n', min(1, n / 160).toFixed(2)); replay(c); });
    Sim.listen('mark', (m) => { $('mark').textContent = `余 ${D.SAY.marks[m]}`; replay($('mark')); });
    Sim.listen('act', (k) => { const t = D.SAY['act' + k]; if (t) t.forEach((l) => say(l)); });
  }

  // ═════════ 片头：一张会动的海报 ═════════
  const hero = (() => {
    const cv = $('hero'), g = cv.getContext('2d'); let last = 0, W = 0;
    const { at, wk, ribbon, C, blot, ell, halo, skin, cut, glyph } = Art;
    const strand = (x, y, n, len, dir) => { const p = [[x, y]]; let a = 0; for (let i = 1; i < n; i++) { a = dir(i); x += Math.cos(a) * len; y += Math.sin(a) * len; p.push([x, y]); } return p; };
    const tall = window.matchMedia('(max-width: 760px) and (max-aspect-ratio: 5/4), (max-aspect-ratio: 1/1)');
    /** 竖屏时先量字占了多高，剩下的地方全给悟空 */
    function size() { if (tall.matches) { const room = window.innerHeight - cv.nextElementSibling.offsetHeight, w = min(window.innerWidth * 1.18, room + 10); cv.style.width = `${w}px`; cv.style.top = `${room - w * 0.985}px`; } else cv.style.width = cv.style.top = '';
      const r = cv.getBoundingClientRect(), k = min(2, window.devicePixelRatio || 1); W = round(r.width * k); if (W && cv.width !== W) cv.width = cv.height = W; }
    function draw(t, force) {
      if (!force && t - last < 1 / 26) return; last = t; if (!W) size(); if (!W) return; const s = Math.sin, bob = s(t * 1.7) * 2.4, sway = s(t * 0.9) * 0.02;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, W); g.scale(W / 222, W / 222); g.translate(115, 189 + bob);
      halo(g, 0, -72, 104, [[0, 'rgba(255,170,70,.5)'], [0.45, 'rgba(255,110,40,.2)'], [1, 'rgba(255,80,20,0)']]);
      at(g, 0, 0, sway, 1, () => {
        // 披帛从身后飘起来
        ribbon(g, strand(-6, -84, 15, 7.4, (i) => 3.35 - i * 0.05 + s(t * 2.6 - i * 0.55) * 0.3), 11, 4, C.jade, C.ink, { col: 'rgba(16,70,64,.6)', w: 1.2, from: 2, step: 2 }); ribbon(g, strand(4, -50, 13, 7, (i) => 2.75 - i * 0.03 + s(t * 2.3 - i * 0.6 + 2) * 0.3), 9, 3.4, C.jade, C.ink, { col: 'rgba(16,70,64,.6)', w: 1.2, from: 2, step: 2 });
        at(g, 2, 4, -sway, 1.12, () => wk.cloud(g));
        for (const [dx, dl] of [[-4, 0], [7, 0.16]]) ribbon(g, strand(dx, -130, 23, 5.6, (i) => -1.95 - dl - i * 0.082 + s(t * 1.9 - i * 0.24 + dx) * 0.05), 5.6, 2.2, '#e9b04a', C.ink, { col: '#7a3f1a', w: 2.6, from: 1, step: 2 });
        // 横棒在肩，两手一搭：绕路？
        wk.figure(g, { hk: 1.34, head: -0.03 + s(t * 0.9 + 1) * 0.035, lean: 0.03, legF: [0.62, -0.86], legB: [-0.14, -0.06], armF: null, armB: null, staff: () => { const up = 2.12 + s(t * 1.7) * 0.02, arm = (x, a, fn) => at(g, x, -34, -a, 1, () => fn(a)); arm(11, up, () => wk.upper(g)); arm(-10, -up, () => wk.upper(g)); at(g, 1, -45, -0.1 + s(t * 1.7) * 0.012, 1, () => {
          skin(g, 'M-96,-5.6 H96 V5.6 H-96 Z', '#c22c1c', { sh: 3.6, li: 1.6, w: 1.8 }); for (const e of [-1, 1]) at(g, e * 88, 0, 0, [e, 1], () => { skin(g, 'M-15,-7.400 H13 C17,-6 17,6 13,7.400 H-15 Z', C.gold, { sh: 3, li: 1.6, w: 1.8 }); cut(g, 'M-9,-6.600 V6.600 M6,-6.600 V6.600', C.redD, 1.6); });
          [...'如意金箍棒'].forEach((c, i) => glyph(g, c, 38.6 + i * 7.5, 0.4, 7, '#ffe9a6', null, 0, '"Noto Serif SC",serif'));
        }); for (const [x, a, r] of [[11, up, 0.16], [-10, -up, -0.1]]) at(g, x + Math.sin(a) * 20, -34 + Math.cos(a) * 20, r + s(t * 1.7 + x) * 0.05, 1, () => wk.fore(g)); } });
      });
      blot(g, ell(0, 0, 0.01), '#000');
    }
    return { draw, size() { W = 0; } };
  })();
  function title(rec, save) {
    show($('title')); $('hud').hidden = true; hush(); const b = rec.best;
    $('how').innerHTML = touch ? '按住屏幕拖着走，点一下翻筋斗。棒子自己会打。' : '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> 或方向键走位，<kbd>空格</kbd> 翻筋斗。棒子自己会打。';
    show($('best'), !!b); if (b) $('best').textContent = b.won ? `最好的一回：四万八千清干净，用了 ${clock(b.t)}` : `最好的一回：打掉 ${comma(b.k)} 只，封号${rankOf(b.k)[1]}`;
    show($('btnResume'), !!save); if (save) $('btnResume').textContent = `接着上一局，余 ${comma(D.TOTAL - save.kills)}`; show($('level'), !!rec.wins); $('title').classList.toggle('back', !!(save || rec.wins)); hero.size();
  }
  const hard = () => $('level').querySelector('input:checked').value === '1' && !$('level').hidden;
  const rankOf = (k) => D.RANKS.filter((r) => k >= r[0]).pop();

  // ═════════ 三张黄符 ═════════
  let picking = null;
  function pick(cards, rerolls, lv) {
    const box = $('cards'); box.classList.remove('done');
    box.replaceChildren(...cards.map((c, i) => {
      const s = c.kind === 'skill' ? D.SKILLS[c.key] : c.kind === 'passive' ? D.PASSIVES[c.key] : D.FILLER, full = c.kind === 'skill' ? 5 : 3, top = c.lv === full, t = c.kind === 'skill' ? s.lv[c.lv - 1] : null, has = c.kind !== 'filler';
      const tag = c.kind === 'filler' ? s.from : top ? '圆满' : c.lv === 1 ? (c.kind === 'skill' ? '新神通' : '新修行') : `第${cn(c.lv)}重`, b = el('button', `card${top ? ' top' : ''}${has ? ' has' : ''}`, el('span', 'tag', tag), el('span', 'pic', icon(s.icon, 88)), el('h3', '', s.name), t && t[0] !== s.name ? el('h4', '', t[0]) : null, el('p', 'desc', t ? t[1] : s.desc), has ? pips(c.lv, full) : null, el('p', 'quip', s.quip), el('span', 'key', String(i + 1)));
      b.style.setProperty('--i', i); b.addEventListener('click', () => choose(i)); return b;
    }));
    $('pickSub').textContent = `道行 ${lv}，挑一样`; $('btnReroll').textContent = `换一批（还能换 ${rerolls} 次）`; show($('btnReroll'), rerolls > 0); picking = { cards, t: performance.now() }; show($('pick'));
  }
  function choose(i) { if (!picking || !picking.cards[i] || performance.now() - picking.t < 260) return; const c = picking.cards[i]; picking = null; const box = $('cards'); box.classList.add('done'); box.children[i].classList.add('chosen'); setTimeout(() => { show($('pick'), false); act.picked(c); }, 230); }
  const reroll = () => { if (picking && !$('btnReroll').hidden && performance.now() - picking.t > 260) { picking = null; act.reroll(); } };

  // ═════════ 魔头亮相、最后一只、暂停 ═════════
  function intro(d) { $('introName').textContent = d.name; $('introRank').textContent = d.rank; $('introLine').textContent = d.line; $('introTip').textContent = d.tip; show($('intro')); }
  function final(on) { show($('final'), on); if (on) $('finalText').lastElementChild.textContent = '孙、孙外公……大王没了，弟兄们也没了。我就是个敲梆子的。'; }
  function pause(on, opt) { show($('pause'), on); if (!on) return; const st = Sim.st; $('pauseInfo').textContent = `打了 ${clock(st.t)}，还剩 ${comma(D.TOTAL - st.kills)} 只`; $('pauseBuild').replaceChildren(...kitList(48, 48)); toggles(opt); $('btnGo').focus({ preventScroll: true }); }
  function toggles(opt) { $('optMute').setAttribute('aria-checked', String(!opt.mute)); $('optCalm').setAttribute('aria-checked', String(!opt.calm)); $('btnMute').innerHTML = svg(opt.mute ? 'off' : 'on'); $('btnMute').setAttribute('aria-label', opt.mute ? '打开声音' : '关掉声音'); }

  // ═════════ 战报 ═════════
  const SRC = { hair: ['救命毫毛', 'hair'], light: ['魔头陪葬', 'mountain'], mirror: ['照妖镜', 'mirror'], giant: ['九转金丹', 'pill'], dash: ['筋斗', 'cloud'], lion: ['青狮误吞', 'arm'], elephant: ['白象误踩', 'arm'], roc: ['大鹏误撞', 'arm'] };
  let shareText = '';
  function report(news) {
    const st = Sim.st, [, rank, words] = rankOf(st.won ? D.TOTAL : st.kills), left = D.TOTAL - st.kills;
    $('repTitle').textContent = st.won ? '捷报' : '战报'; $('repSeal').replaceChildren(...[0, 2].map((i) => el('b', '', (rank.length === 4 ? rank : rank.length === 3 ? rank + '印' : rank + '之印').slice(i, i + 2)))); $('repLeft').textContent = st.won ? (st.spared ? '还有一只，在打更' : '一只不剩') : `还剩 ${comma(left)} 只`;
    $('repRank').textContent = rank; $('repSay').textContent = st.spared ? '四万七千九百九十九，放了一只。' : words;
    const hairs = (st.hard ? D.HARD.lives : 3) - st.lives; $('repStats').replaceChildren(...[['用时', clock(st.t)], ['道行', String(st.lv)], ['最狠一棒', `${st.best} 只`], ['拔了毫毛', hairs ? `${cn(hairs)}根` : '一根没拔']].map(([a, b]) => el('div', '', el('dt', '', a), el('dd', '', b))));
    const tot = Object.values(st.dmg).reduce((a, b) => a + b, 0) || 1, rows = Object.entries(st.dmg).sort((a, b) => b[1] - a[1]).filter(([, v]) => v / tot > 0.008).slice(0, 6), top = rows.length ? rows[0][1] : 1;
    $('repShare').replaceChildren(...rows.map(([k, v]) => { const s = D.SKILLS[k], i = el('i'); i.style.width = `${max(2, (v / top) * 100)}%`; return el('li', '', icon(s ? s.icon : SRC[k][1], 28), el('span', '', s ? (s.name.length > 5 ? s.name.slice(-3) : s.name) : SRC[k][0]), el('u', '', i), el('em', '', `${round((v / tot) * 100)}%`)); }));
    $('repNews').textContent = news || ''; let n = 0; const t0 = performance.now(), num = $('repKills'); num.textContent = '0'; (function roll() { n = min(1, (performance.now() - t0) / 900); num.textContent = comma(st.kills * (1 - (1 - n) ** 3)); if (n < 1) requestAnimationFrame(roll); })();
    shareText = st.won ? (st.spared ? `我在师驼岭打掉了 47,999 只小妖，放了最后一只。用时 ${clock(st.t)}，最狠一棒 ${st.best} 只。` : `师驼岭四万八千只小妖，一只不剩。用时 ${clock(st.t)}，最狠一棒 ${st.best} 只。`) : `我在师驼岭打掉了 ${comma(st.kills)} 只小妖，封号「${rank}」，最狠一棒 ${st.best} 只。还剩 ${comma(left)} 盏灯，谁来？`;
    $('btnCopy').textContent = '复制战报'; show($('report')); $('report').scrollTop = 0; $('hud').hidden = true; setTimeout(() => { if (!$('report').hidden) $('btnAgain').focus({ preventScroll: true }); }, 1500); // 晚一点再给焦点，免得连按空格把战报按没了
  }
  /** 不让自动复制，就把话摊开、选中，请人动手 */
  function copy() { const ok = (y) => { $('btnCopy').textContent = y ? '复制好了' : '请手动复制'; if (!y) { const n = $('repNews'); n.textContent = shareText; getSelection().selectAllChildren(n); } }; try { navigator.clipboard.writeText(shareText).then(() => ok(true), () => ok(false)); } catch { ok(false); } }

  // ═════════ 开张 ═════════
  function start() { show($('title'), false); show($('report'), false); show($('pause'), false); show($('final'), false); show($('hud')); shown = D.TOTAL - Sim.st.kills; cache = {}; scoutText = null; kit(); $('mark').classList.remove('on'); $('combo').classList.remove('on'); $('note').classList.remove('on'); hush(); show($('btnDash'), touch); }
  /** 键盘在各个面板里的用法；吃掉了就返回 true */
  function key(code) {
    if (!$('pick').hidden) { const i = ['Digit1', 'Digit2', 'Digit3', 'Numpad1', 'Numpad2', 'Numpad3'].indexOf(code); if (i >= 0) { choose(i % 3); return true; } if (code === 'KeyR') { reroll(); return true; } const go = { ArrowLeft: -1, KeyA: -1, ArrowUp: -1, ArrowRight: 1, KeyD: 1, ArrowDown: 1 }[code]; if (go) { const c = [...$('cards').children], n = c.indexOf(document.activeElement); c[(n + go + c.length + (n < 0 && go < 0 ? 1 : 0)) % c.length].focus(); return true; } }
    if (!$('final').hidden && /^(Arrow|Key[WASD]$)/.test(code)) { (document.activeElement === $('btnKill') ? $('btnSpare') : $('btnKill')).focus(); return true; }
    return false;
  }
  function init(cb, opt) {
    act = cb; for (let i = 0; i < 6; i++) { const s = el('span', i === 2 ? 'c' : ''); cells.push(s); $('count').append(s); } for (const b of D.BOSSES) { const u = el('u'); u.style.left = `${(1 - b.at / D.TOTAL) * 100}%`; $('road').after(u); } // 从右往左走，所以倒着插
    const us = [...$('road').parentNode.querySelectorAll('u')]; us.reverse().forEach((u) => $('road').parentNode.append(u));
    for (let i = 0; i < 3; i++) $('lives').append(icon('hair', 26)); $('btnPause').innerHTML = svg('pause'); const dc = icon('cloud', 60); $('btnDash').firstElementChild.replaceWith(dc);
    const on = (id, fn) => $(id).addEventListener('click', () => { Sound.sfx('tap'); fn(); });
    $('btnStart').addEventListener('click', () => cb.start(hard())); $('btnResume').addEventListener('click', () => cb.resume()); on('btnReroll', reroll); on('btnPause', cb.pause); on('btnGo', cb.unpause); on('btnMute', cb.mute); on('optMute', cb.mute); on('optCalm', cb.calm); on('btnAgainP', cb.again); on('btnHomeP', cb.home); on('btnAgain', cb.again); on('btnHome', cb.home); $('btnCopy').addEventListener('click', copy);
    on('btnKill', () => cb.judge(false)); on('btnSpare', () => cb.judge(true)); $('intro').addEventListener('pointerdown', cb.skip); toggles(opt); listen();
  }
  const stick = (p) => { const s = $('stick'); if (!p) { if (!s.hidden) show(s, false); return; } if (s.hidden) show(s); s.style.left = p.x + 'px'; s.style.top = p.y + 'px'; s.firstElementChild.style.transform = `translate(${p.dx}px, ${p.dy}px)`; };
  const fail = (t) => { $('fail').textContent = t; show($('fail')); };

  return { init, hud, title, hero, start, pick, intro, hideIntro() { show($('intro'), false); }, final, pause, toggles, report, say, hush, note, kit, key, stick, fail, talk, touch, dashButton: $('btnDash'), get picking() { return !!picking; } };
})();
