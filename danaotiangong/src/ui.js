// 放映厅：片头、控制条、字幕、幕名、剧本抽屉、片尾、画面布局与自适应清晰度。
import { Q } from './engine/globals.js';
import { clamp, smooth } from './lib/util.js';

const $ = (id) => document.getElementById(id), B = document.body, mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const store = { get(k) { try { return localStorage.getItem('dntg.' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('dntg.' + k, v); } catch { /* 沙盒或隐私模式里存不了，就当没有 */ } } };
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches, hovers = () => matchMedia('(hover: hover)').matches; // 手指点过的东西 :hover 会粘住，不能当作“正悬在上面”
const LIVE = { live: true }; // 真的在放：见 engine/director.js 的 frame
const IDLE = 3000, GO = 1500; // 控制条几毫秒不动就藏；点下“开演”到正片第 0 秒

// 职员表：只写角色与分工
const CAST = [['孙悟空', '最后那块点不亮的石头'], ['小猴', '怕黑的那一个，后来讲了这个故事'], ['玉皇大帝', '只管亮的地方'], ['太白金星', '一路扶着帽子'], ['东海龙王', '家里的海，飞过一次'], ['哪吒', '叫大家站齐的'], ['二郎神', '看出那颗星在笑'], ['太上老君', '就差一口劲'], ['如来', '一直都在'], ['女娲', '把他放在了最偏的那座山上'], ['唐僧', '缺一盏灯'], ['小毛猴', '够不到，就挥挥手'], ['小胖马', '五百年后，更胖了'], ['满殿仙官', '抬头看天花板']];
const CREW = [['故事', '取自《西游记》前七回'], ['造型', '没有现成的模型，一刀一刀算出来'], ['布景', '山、海、天宫，打开网页时现搭'], ['灯光', '橘红色，只留给家里那一盏'], ['画面', '不是录像，每一帧现画'], ['配音', '合成人声，逐句导演', 'k-voice'], ['音乐', '程序谱写，一支竹笛领着走', 'k-sound'], ['放映', '你面前的这台机器']];

export class UI {
  constructor({ film, sound, acts, fail }) {
    Object.assign(this, { film, sound, acts, fail }); this.mode = 'title'; this.T = 0; this.t0 = performance.now(); this.scale = 1; this.dirty = true; this.lastMove = 0; this.total = film.total;
    this.back = clamp(+store.get('at') || +/at=([\d.]+)/.exec(location.hash)?.[1] || 0, 0, this.total - 1); store.set('at', ''); if (/^#at=/.test(location.hash)) try { history.replaceState(null, '', location.pathname + location.search); } catch { /* 有的框架不许改 */ } // 显卡断过：从断开的那一秒接着看
    this.hear(sound.state); this.buildTrack(); this.buildScript(); this.buildLines(); this.buildCredits(); this.bind(); this.layout();
    this.setVoice(store.get('voice') !== '0', true); if (store.get('muted') === '1') this.setMuted(true, true);
    sound.onState = (s) => { this.hear(s); if (s.blocked && !this.told) { this.told = true; this.toast('浏览器先把声音关上了，点一下就响', 6000); } };
    sound.onHalt = () => this.pause(true); sound.onStuck = () => this.toast('这个网站不让声音跳着放，接下来看字幕就好', 5000);
    // 键盘和耳机上的播放键：直接管整部片子，而不是只管其中一条音轨
    try { const S = navigator.mediaSession; if (S) { if (window.MediaMetadata) S.metadata = new MediaMetadata({ title: '太空西游记之大闹天宫' }); S.setActionHandler('play', () => (this.mode === 'pause' ? this.play() : 0)); S.setActionHandler('pause', () => this.pause(true)); } } catch { /* 不支持就算了 */ }
    if (window.__wish) this.open(true); // 正片脚本还在路上时就点过了
  }
  /** 哪条轨没有（没做好、没取到），就把和它有关的开关、提示、职员都收起来：别让人以为是自己的设备坏了 */
  hear(s) { B.classList.toggle('no-voice', !s.hasVoice); B.classList.toggle('no-sound', !s.hasVoice && !s.hasScore); this.dumb = !s.hasVoice && !s.hasScore; this.mute1 = !s.hasVoice; }
  // —— 画面布局：2.2:1 画幅，黑边里放字幕；竖屏改成高一些的画框；横着的手机太矮，画面占满、字幕压在下沿
  layout() {
    const W = B.clientWidth || innerWidth, H = B.clientHeight || innerHeight, a = W / H, short = a >= 1.5 && H < 520; let w = W, h, top;
    if (short) { h = Math.min(W / 2.2, H); w = Math.min(W, h * 2.4); top = (H - h) / 2; }
    else if (a >= 1.5) { h = Math.min(W / 2.2, H - Math.max(96, H * 0.13)); w = Math.min(W, h * 2.4); top = (H - h) * 0.32; }
    else if (a >= 0.85) { h = Math.min(W / 1.55, H * 0.8); top = (H - h) * 0.42; }
    else { h = Math.min(W / 0.86, H * 0.66); top = (H - h) * 0.32; }
    if (this.mode === 'title' || this.mode === 'end') { w = W; h = H; top = 0; }
    this.box = [Math.round(w), Math.round(h)];
    // 剧本抽屉：横着从右边出来，竖着从底下上来。画面不裁、只整个缩小让出地方，黑边多一点没关系。画布的像素不变，由样式去缩，所以收放都是顺的
    const side = a >= 1, dw = side ? Math.min(420, Math.round(W * 0.46)) : W, dh = side ? H : Math.round(H * 0.42), on = B.classList.contains('has-drawer'), vw = on && side ? W - dw : W, tight = short || !side; // 窄处放不下控制条，抽屉开着时就收起来，点画面照样能停能放
    B.style.setProperty('--dw', dw + 'px'); B.style.setProperty('--dh', dh + 'px'); B.classList.toggle('is-tight', tight);
    if (on) { const k = side ? Math.min(1, vw / w) : Math.min(1, (H - dh - 96) / h); w *= k; h *= k; top = side ? (H - h) * (short ? 0.36 : 0.4) : 0; }
    w = Math.round(w); h = Math.round(h); top = Math.round(top); const f = $('film').style, left = Math.round((vw - w) / 2);
    f.left = left + 'px'; f.top = top + 'px'; f.width = w + 'px'; f.height = h + 'px'; f.setProperty('--fh', h + 'px'); f.setProperty('--fw', w + 'px');
    // 字幕：黑边够高就放进黑边（紧挨画面、躲开控制条），不够就压在画面下沿，这时控制条出来字幕要往上让
    const s = $('sub'), bar = H - top - h - (on && !side ? dh : 0), barH = on && tight ? 0 : a < 1 ? 96 : 48, room = bar - barH * 0.62, inside = room < 50; s.classList.toggle('over', inside); s.style.right = (on && side ? dw : 0) + 'px';
    s.style.fontSize = clamp(w * (a < 1 ? 0.049 : 0.0205), 18, 36) + 'px'; s.style.setProperty('--up', Math.max(0, barH - bar) + 'px');
    if (inside) { s.style.top = 'auto'; s.style.height = 'auto'; s.style.bottom = Math.max(bar, 0) + Math.round(h * 0.045) + 'px'; } else { s.style.bottom = 'auto'; s.style.top = top + h + 'px'; s.style.height = Math.min(room, 132) + 'px'; }
    { const q = Math.min(h, w / 1.584); this.mid = [left + w / 2 - q * 0.158, top + h / 2 - q * 0.05]; } /* 0-1 那道石缝在画面里的位置；窄画幅引擎会把视野放宽，偏移跟着收 */ this.applySize();
  }
  applySize() {
    this.resize = false; const [w, h] = this.box, d = Math.min(devicePixelRatio || 1, Q.dprMax), k = d * Math.min(1, Math.sqrt(Q.maxPx / (w * h * d * d))) * this.scale; // 先封顶再打折：不然高分屏上头几次降档只是在降那些本来就画不到的像素
    const x = Math.max(16, Math.round(w * k)), y = Math.max(16, Math.round(h * k)), r = this.film.stage.r, c = r.domElement;
    if (c.width !== x || c.height !== y) { r.setSize(x, y, false); this.film.stage.resize(x, y); } this.dirty = true;
  }
  /**
   * 自适应清晰度。每攒够约一秒看一次帧间隔的中位数：慢了就降，稳稳跑满六十帧七秒再试着升回去（换镜头时升，全片最多两次）。
   * 降了要看有没有用：连降两次帧率都没变，说明卡的不是显卡——省电模式、节能模式把帧率锁在三十，或是脚本慢——那就还原，别白白糊着。
   * 这里只改数字、记一笔 resize，真正换画布放在下一帧开画之前：换尺寸会清空画布，画完再换就闪一下黑。
   */
  adapt(dt, cut) {
    const A = (this.ad ??= { w: [], sum: 0, lim: 25, until: 0, good: 0, ups: 0, upAt: -1e9 }), now = performance.now(), long = dt > 1000; if ((long && !A.long) || (cut && dt < 400)) { A.long = long; return; } A.long = long; // 切走又回来的那一帧、换镜头预滚的那一帧不算数
    A.w.push(dt); A.sum += dt; if (A.sum < 900 || A.w.length < 4) return;
    const m = A.w.sort((a, b) => a - b)[A.w.length >> 1], sum = A.sum; A.w = []; A.sum = 0; if (A.until && now > A.until) { A.lim = 25; A.until = 0; }
    const set = (k) => { this.scale = k; this.resize = true; }, T = A.trial;
    if (T) { if (m < T.m * 0.92) A.trial = null; else if (T.n >= 2 || this.scale <= 0.5) { set(T.from); A.trial = null; A.lim = T.m * 1.3; A.until = Math.abs(T.m - 33.3) < 2.5 ? 0 : now + 45000; return; } } // 锁在三十帧就一直记着；别的情形过一阵再看
    if (m > Math.max(A.lim, this.busy ? 36 : 0)) { // 后台还在备片时帧会抖一些，门槛放宽
      A.good = 0; if (now - A.upAt < 6000) A.ups = 9; // 刚升上去就慢了：这台机器就到这儿
      if (this.scale > 0.5) { A.trial = { m: A.trial?.m ?? m, from: A.trial?.from ?? this.scale, n: (A.trial?.n ?? 0) + 1 }; set(Math.max(0.5, this.scale * (m > 100 ? 0.62 : m > 60 ? 0.72 : 0.85))); }
      else if (Q.volSteps > 26) { Q.volSteps = Math.round(Q.volSteps * 0.7); Q.dofTaps = 0.5; }
    } else { A.trial = null; A.good = m < 17.6 && !this.busy ? A.good + sum : 0; this.rise = A.good > 7000 && this.scale < 1 && A.ups < 2; }
  }
  /** 换镜头的那一刻才把清晰度升上去，看不出接缝 */
  lift1() { const A = this.ad; this.rise = false; A.ups++; A.upAt = performance.now(); A.good = 0; A.w = []; A.sum = 0; this.scale = Math.min(1, this.scale / 0.85); this.resize = true; }

  // —— 搭界面
  nameOf(a) { return a ? [a.no, a.name].filter(Boolean).join('　') : ''; }
  actAt(T) { let r = this.acts[0]; for (const a of this.acts) if (a.start <= T + 0.01) r = a; return r; }
  buildTrack() {
    const t = $('track').querySelector('.ticks'); $('track').setAttribute('aria-valuemax', Math.round(this.total));
    for (const a of this.acts) { const s = this.film.shots.find((x) => x.act === a.id); a.start = s?.start ?? 0; if (a.start > 0) { const i = el('i'); i.style.left = (a.start / this.total) * 100 + '%'; t.append(i); } }
  }
  buildScript() {
    const root = $('script'); let act = null; this.rows = [];
    for (const s of this.film.shots) {
      if (s.act !== act) { act = s.act; const a = this.acts.find((x) => x.id === act); root.append(el('h3', '', this.nameOf(a))); if (a?.syn) root.append(el('p', 'syn', a.syn)); }
      const add = (who, text, at, cls) => { const b = el('button', cls); b.type = 'button'; if (who) b.append(el('i', '', who)); b.append(el('span', '', text)); b.addEventListener('click', () => { this.seek(at + 0.02); this.play(); }); root.append(b); this.rows.push({ at, b, say: !cls }); };
      if (s.desc) add('', s.desc, s.start, 'act'); for (const l of s.lines) add(l.who, l.text, s.start + l.at);
    }
  }
  /** 字幕时间表。起点照剧本；一个字的“在。”只响半秒，眼睛来不及，所以至少留够读完的时间，但不许拖进下一句、也不许拖过下一镜 */
  buildLines() {
    const L = []; for (const s of this.film.shots) for (const l of s.lines) L.push({ l, at: s.start + l.at, end: Math.min(s.start + s.dur, s.start + Math.max(l.at + l.dur + 0.3, l.at + 0.9 + [...(l.sub || l.text)].length * 0.09)) });
    L.forEach((x, i) => { const n = L[i + 1]; if (n) x.end = Math.min(x.end, n.at - 0.02); }); this.lines = L;
  }
  buildCredits() {
    const r = $('roll'), box = el('div', 'in'), list = (h, L) => { box.append(el('h2', '', h)); const d = el('dl'); for (const [a, b, k] of L) d.append(el('dt', k, a), el('dd', k, b)); box.append(d); };
    box.append(el('p', 'fin', '剧终')); list('出场', CAST); list('分工', CREW);
    const last = el('p', 'last'); last.append(el('span', '', '你还在吗？'), el('span', '', '在。')); box.append(last); r.append(box); this.roll = { box, max: 0 };
    // 观众自己滚过，就先让给他；松手五秒后从那儿接着慢慢升
    const mine = () => { this.roll.hand = performance.now(); }; for (const e of ['wheel', 'touchstart', 'touchmove', 'pointerdown', 'keydown']) r.addEventListener(e, mine, { passive: true });
  }
  rollTo(t) {
    const R = this.roll, r = $('roll'), max = r.scrollHeight - r.clientHeight, end = Math.max(40, (this.sound.endLen || 62) + 1 - 9); if (max <= 0 || calm()) return;
    if (R.hand) { if (performance.now() - R.hand < 5000) { R.box.style.transform = ''; return; } R.hand = 0; R.from = [t, r.scrollTop]; }
    R.from ??= [4.5, 0]; const [ta, ya] = R.from, dur = Math.max(end - ta, (max - ya) / 60, 1), u = clamp((t - ta) / dur), e = 0.06, k = u < e ? (u * u) / (2 * e) : u > 1 - e ? 1 - e - ((1 - u) * (1 - u)) / (2 * e) : u - e / 2, y = ya + (max - ya) * (k / (1 - e)); // 匀速，起步和停下各缓一缓
    const n = Math.floor(y); if (r.scrollTop !== n) r.scrollTop = n; R.box.style.transform = `translate3d(0,${(n - y).toFixed(2)}px,0)`; // 滚动条只认整像素，零头用位移补上，慢速才不抖
  }
  toast(t, ms = 1700) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(this.tt); this.tt = setTimeout(() => e.classList.remove('on'), ms); }

  // —— 备片与开演
  progress(k) {
    window.__load = k; $('start').querySelector('.arc').style.strokeDasharray = `${(20 + k * 80).toFixed(1)} 100`;
    if (!this.wish) $('loadB').textContent = `点亮 ${Math.round(k * 36500)} 颗星　${Math.floor((0.2 + k * 0.8) * 100)}%`; else $('loadB').textContent = `${Math.floor((0.2 + k * 0.8) * 100)}%`;
  }
  ready() {
    this.isReady = true; window.__load = 1; B.classList.add('is-ready'); $('loadA').textContent = this.back ? '接着看' : '开演'; $('loadB').textContent = ''; $('start').setAttribute('aria-label', '开演');
    if (this.film.prep) this.t0 = this.film.prep.t0; else this.t0 = performance.now(); // 片头的时间接着备片时的走，画面不跳
    if (this.wish) this.open(true);
  }
  /** 点下“开演”：字与按钮先退场，画面往灯里推，一秒半以后正片从头开始，声音也从那一刻起 */
  open(auto) {
    if (!auto) this.sound.prime(); /* 只有真的在点击里才算数 */ if (!this.isReady) { this.wish = true; $('loadA').textContent = '备好就开演'; $('loadB').textContent = ''; B.classList.add('is-wish'); return; }
    if (this.going) return; this.going = true; window.__go = performance.now(); B.classList.add('is-go'); $('title').inert = true;
  }

  bind() {
    addEventListener('resize', () => { this.layout(); if (B.classList.contains('has-drawer')) this.near(); }); document.addEventListener('fullscreenchange', () => { this.layout(); $('full').setAttribute('aria-label', document.fullscreenElement ? '退出全屏' : '全屏'); });
    $('start').onclick = () => this.open(); $('again').onclick = () => this.again(); $('play').onclick = () => this.toggle();
    $('mute').onclick = () => this.setMuted(!this.muted); $('vo').onclick = () => this.setVoice(!this.voice); $('voice0').onchange = (e) => this.setVoice(e.target.checked, true);
    $('open').onclick = () => this.drawer(); $('close').onclick = () => this.drawer(false); $('full').onclick = () => this.fullscreen();
    if (!document.fullscreenEnabled) $('full').hidden = true;
    // 用鼠标点过的按钮不留焦点，不然接着按空格会再按一次它，而不是暂停
    for (const b of document.querySelectorAll('#bar button, #script button')) b.addEventListener('click', (e) => { if (e.detail) b.blur(); });
    const tr = $('track'), at = (e) => { const r = tr.getBoundingClientRect(); return clamp((e.clientX - r.left) / r.width) * this.total; };
    const tip = (T) => { const o = tr.querySelector('output'); o.replaceChildren(el('b', '', mmss(T)), this.nameOf(this.actAt(T))); const w = tr.clientWidth, x = clamp(T / this.total) * w, half = o.offsetWidth / 2; o.style.left = clamp(x, half, Math.max(half, w - half)) + 'px'; };
    tr.addEventListener('pointermove', (e) => { const T = at(e); tip(T); if (tr.classList.contains('drag')) this.seek(T, true); });
    tr.addEventListener('pointerdown', (e) => { if (e.button) return; tr.setPointerCapture(e.pointerId); tr.classList.add('drag'); this.wasPlaying = this.mode === 'play'; if (this.wasPlaying) this.sound.pause(); tip(at(e)); this.seek(at(e), true); });
    // 时间提示和字幕在同一处：手在进度条上时字幕先让开
    tr.addEventListener('pointerenter', () => B.classList.add('is-scrub')); tr.addEventListener('pointerleave', () => { if (!tr.classList.contains('drag')) B.classList.remove('is-scrub'); });
    const up = (e) => { if (!tr.classList.contains('drag')) return; tr.classList.remove('drag'); tr.blur(); if (e.pointerType === 'touch' || !tr.matches(':hover')) B.classList.remove('is-scrub'); this.sound.seek(this.T); if (this.wasPlaying && !this.held) this.sound.play(); }; tr.addEventListener('pointerup', up); tr.addEventListener('pointercancel', up);
    // 画面：单击暂停/继续；暂停时拖动环视。触屏上第一下只唤出控制条，再点才暂停
    const v = $('view'); let d = null;
    v.addEventListener('pointerdown', (e) => { if (e.button) return; d = { x: e.clientX, y: e.clientY, m: 0, yaw: this.film.stage.peek.yaw, pitch: this.film.stage.peek.pitch, quiet: B.classList.contains('is-quiet'), touch: e.pointerType === 'touch', saved: e.pointerType !== 'touch' && this.unblock() }; try { v.setPointerCapture(e.pointerId); } catch { /* 手指已经抬起 */ } });
    v.addEventListener('pointermove', (e) => { if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; d.m = Math.max(d.m, Math.hypot(dx, dy)); if (this.mode === 'pause' && d.m > 6) { const p = this.film.stage.peek; p.yaw = clamp(d.yaw - dx * 0.0022, -0.5, 0.5); p.pitch = clamp(d.pitch - dy * 0.0016, -0.22, 0.22); this.dirty = true; this.looked = true; B.classList.add('is-look'); } });
    v.addEventListener('pointerup', () => { if (d?.touch) d.saved = this.unblock(); /* 手指按下那一刻不算“点过”，抬起来才算，早了声音还是放不出来 */ if (d && d.m <= 6 && !d.saved && (this.mode === 'play' || this.mode === 'pause')) { if (d.touch && d.quiet && this.mode === 'play') this.wake(); else this.toggle(); } d = null; }); v.addEventListener('pointercancel', () => { d = null; });
    addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch' || !B.classList.contains('is-quiet')) this.wake(); }, { passive: true });
    addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(), film = this.mode === 'play' || this.mode === 'pause', on = e.target.closest?.('button, input, #roll'); this.unblock();
      if (k === ' ' || k === 'k' || (k === 'enter' && this.mode === 'title')) { if (on && k !== 'k') return this.wake(); e.preventDefault(); if (e.repeat) return; this.mode === 'end' ? this.again() : this.mode === 'title' ? !$('start').disabled && this.open() : this.toggle(); }
      else if (k === 'arrowright' && film) { e.preventDefault(); this.seek(this.T + 5); } else if (k === 'arrowleft' && film) { e.preventDefault(); this.seek(this.T - 5); }
      else if (k === 'home' && film && e.target === tr) this.seek(0); else if (k === 'end' && film && e.target === tr) this.seek(this.total);
      else if (k === 'm') this.setMuted(!this.muted); else if (k === 'v') this.setVoice(!this.voice); else if (k === 's' && film) this.drawer(); else if (k === 'f') this.fullscreen(); else if (k === 'escape') this.drawer(false);
      this.wake();
    });
    addEventListener('focusin', () => this.wake());
    // 切到后台：正片暂停；片尾没有暂停键，所以曲子自己停、回来自己接着走
    document.addEventListener('visibilitychange', () => { if (!document.hidden) return; if (this.mode === 'play') this.pause(true); else if (this.mode === 'end') this.sound.endNow(true); });
    $('view').addEventListener('webglcontextlost', (e) => {
      e.preventDefault(); const mid = (this.mode === 'play' || this.mode === 'pause') && this.T > 3; this.pause(); this.sound.stopEnd();
      if (mid) { store.set('at', this.T.toFixed(1)); if (!store.get('at')) try { history.replaceState(null, '', '#at=' + this.T.toFixed(1)); } catch { /* 记不住就从头 */ } } // 手机切走再回来，系统常把显卡收走：记住看到哪儿
      this.fail?.('显卡断开了', '多半是别的程序占满了显卡，或者离开得久了。重新备一下片就能接着看。', mid ? '从刚才那里接着看' : true);
    });
  }
  /** 声音被浏览器拦下之后，在观众的下一次点击里救回来；又没救成就再提示一次 */
  unblock() { const ok = this.sound.unblock(); if (ok) this.told = false; return ok; }
  fullscreen() { if (document.fullscreenElement) return void document.exitFullscreen(); if (!document.fullscreenEnabled) return this.toast('这里不能全屏'); document.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(() => screen.orientation?.lock?.('landscape').catch(() => {})).catch(() => this.toast('这里不能全屏')); }
  drawer(on = !$('drawer').classList.contains('open')) {
    const d = $('drawer'), was = d.classList.contains('open'); if (on === was) return; d.classList.toggle('open', on); d.inert = !on; $('open').setAttribute('aria-expanded', on); B.classList.toggle('has-drawer', on); B.classList.add('is-slide'); this.layout(); clearTimeout(this.sl); this.sl = setTimeout(() => B.classList.remove('is-slide'), 560);
    if (on) this.near().focus({ preventScroll: true }); else if (d.contains(document.activeElement) || document.activeElement === B) $('open').focus({ preventScroll: true });
  }
  /** 剧本滚到正在演的那一句 */
  near() { let r = this.rows[0]; for (const x of this.rows) if (x.at <= this.T + 0.05) r = x; this.lift(r.b, 0.5); return r.b; }
  /** 只滚剧本自己。scrollIntoView 会连整张页面一起推：抽屉还在画外往里滑的那一刻，会把画面顶歪一截 */
  lift(b, k) { const r = $('script'), y = b.offsetTop - r.offsetTop, lo = r.scrollTop + 24, hi = r.scrollTop + r.clientHeight - b.offsetHeight - 24; if (k !== undefined || y < lo || y > hi) r.scrollTop = y - (r.clientHeight - b.offsetHeight) * (k ?? (y < lo ? 0.2 : 0.8)); }
  setMuted(v, quiet) { if (this.dumb && !quiet) return this.toast('这一版没有声音'); this.muted = v; this.sound.setMuted(v); $('mute').setAttribute('aria-pressed', v); store.set('muted', v ? '1' : '0'); if (!quiet) this.toast(v ? '已静音' : '声音已打开'); }
  setVoice(v, quiet) { if (this.mute1 && !quiet) return this.toast('这一版没有配音，看字幕就好'); this.voice = v; this.sound.setVoice(v); $('vo').setAttribute('aria-pressed', v); $('voice0').checked = v; store.set('voice', v ? '1' : '0'); if (!quiet) this.toast(v ? '配音已打开' : '配音已关上，看字幕就好'); }
  setMode(m) {
    const was = this.mode; if (was === m) return; this.mode = m; for (const k of ['title', 'end']) B.classList.toggle('is-' + k, m === k); B.classList.toggle('is-paused', m === 'pause'); B.classList.remove('is-look', 'is-away'); if (m !== 'play') this.veil(1); this.wake(); /* 一停下来控制条就得在：不然画面定住了，屏幕上一点交代都没有 */ $('end').inert = m !== 'end'; $('play').setAttribute('aria-label', m === 'pause' ? '播放' : '暂停');
    if (was === 'title') { B.classList.remove('is-go'); this.going = false; } if (['title', 'end'].includes(was) !== ['title', 'end'].includes(m)) this.layout();
  }

  // —— 走带
  play() { if (!this.isReady) return; if (this.mode === 'title' && !this.going) window.__go ??= performance.now(); if (this.T >= this.total - 0.1) this.seek(0); this.setMode('play'); if (!this.held) this.sound.play(); this.wake(); }
  /** away：不是观众自己停的（切走了、来电话了），回来要让他一眼看见是停着的 */
  pause(away) { if (this.mode !== 'play') return; this.sound.pause(); this.setMode('pause'); this.dirty = true; if (away) return void B.classList.add('is-away'); if (!this.looked && !this.taught) { this.taught = true; this.toast('按住画面拖一拖，可以转着看', 2600); } }
  toggle() { this.mode === 'play' ? this.pause() : this.play(); }
  seek(T, soft) { this.T = clamp(T, 0, this.total - 0.05); this.film.stage.peek.yaw = this.film.stage.peek.pitch = 0; if (!soft) this.sound.seek(this.T); if (this.mode === 'end' || this.mode === 'title') this.setMode('pause'); this.dirty = true; this.hud(); }
  /** 开演的接缝：片头推到满屏暖光，这里接着同一个颜色，让它往回收，收进石缝里那一点光；上下黑边跟着从四角露出来。k 走到 1 就没了。照影片时间走，第一帧卡住它也等着 */
  veil(k) {
    const v = $('veil'); if (k >= 1) { v.style.opacity = 0; v.style.visibility = 'hidden'; this.veiled = false; return; }
    const e = k * k * (3 - 2 * k), s = calm() ? 1 : Math.exp(-3.9 * e); v.style.visibility = 'visible'; v.style.opacity = (calm() ? 1 - e : 1 - smooth((k - 0.55) / 0.45)).toFixed(3); v.style.setProperty('--x', this.mid[0].toFixed(1) + 'px'); v.style.setProperty('--y', this.mid[1].toFixed(1) + 'px'); v.style.setProperty('--r', (200 * s).toFixed(2) + 'vmax');
  }
  end() { this.sound.pause(); this.drawer(false); this.setMode('end'); this.sound.playEnd(); this.roll.from = undefined; this.roll.hand = 0; $('roll').scrollTop = 0; this.roll.box.style.transform = ''; $('sub').replaceChildren(); this.line = null; B.classList.remove('is-quiet'); }
  again() { this.sound.stopEnd(); this.seek(0); this.play(); this.lastMove = 0; }
  wake() { this.lastMove = performance.now(); if (this.quiet) { this.quiet = false; B.classList.remove('is-quiet'); } }
  /** 该不该藏控制条：正在用它（拖着、悬着、键盘停在上面、抽屉开着）就不藏 */
  hush(now) { if (this.quiet || now - this.lastMove < IDLE || B.classList.contains('has-drawer') || $('track').classList.contains('drag') || (hovers() && $('bar').matches(':hover')) || $('bar').querySelector(':focus-visible')) return; this.quiet = true; B.classList.add('is-quiet'); }

  hud() {
    const T = this.T, p = (T / this.total) * 100 + '%', t = $('track'); t.querySelector('.done').style.width = p; t.querySelector('.knob').style.left = p;
    const sec = Math.floor(T); if (sec !== this.sec) { this.sec = sec; t.setAttribute('aria-valuenow', sec); t.setAttribute('aria-valuetext', `${Math.floor(sec / 60)} 分 ${sec % 60} 秒，${this.nameOf(this.actAt(T))}`); const c = $('clock'); c.replaceChildren(el('b', '', mmss(T)), ` / ${mmss(this.total)}`); }
    // 字幕：淡入 0.16 秒，淡出 0.22 秒，都由影片时间算，拖到哪儿都对
    let x = null; for (const q of this.lines) { if (q.at > T) break; if (T < q.end) x = q; } const s = $('sub');
    if (x !== this.line) {
      this.line = x; s.replaceChildren(); if (x) { const l = x.l, q = el('p'); if (l.who && l.who !== '旁白') q.append(el('i', '', l.who)); q.append(el('span', '', l.sub || l.text)); s.append(q); }
      let on = null; for (const r of this.rows) { const y = !!x && r.say && Math.abs(r.at - x.at) < 0.01; r.b.classList.toggle('on', y); if (y) { on = r.b; r.b.setAttribute('aria-current', 'true'); } else r.b.removeAttribute('aria-current'); } if (on && B.classList.contains('has-drawer') && !(hovers() && $('script').matches(':hover'))) this.lift(on);
    }
    if (x) s.firstChild.style.opacity = Math.min(smooth((T - x.at + 0.05) / 0.16), smooth((x.end - T) / 0.22)).toFixed(3);
    // 幕名：像毛笔从上往下写出来，停一会儿，再淡掉
    const shot = this.film.at(T), c = shot.card, e = $('card'), u = T - shot.start; if (!c) { if (this.cardOf) { this.cardOf = null; e.style.opacity = 0; } return; }
    if (this.cardOf !== shot) { this.cardOf = shot; e.querySelector('b').textContent = c.name; e.querySelector('span').textContent = c.no || ''; e.classList.toggle('small', !!c.small); }
    const a = c.at ?? 0.7, w = u - a, len = c.dur ?? 3.2; e.style.opacity = (w < 0 || w > len ? 0 : smooth((len - w) / 0.8)).toFixed(3); e.style.setProperty('--w', (smooth(w / 1.25) * 118).toFixed(1) + '%'); e.style.setProperty('--n', smooth((w - 0.15) / 0.7).toFixed(3));
  }
  /** 进度条上淡淡标出已经备好的镜头：跳到那里立刻就放，不用等 */
  got() {
    const P = this.film.prep; if (!P || this.allGot) return; const f = [], n = this.film.shots; let all = true; for (const s of n) { const k = P.ready(s) || P.shots.get(s)?.st === 4; all &&= k; const a = (s.start / this.total) * 100, b = ((s.start + s.dur) / this.total) * 100, c = k ? 'var(--got)' : 'transparent'; f.push(`${c} ${a.toFixed(2)}% ${b.toFixed(2)}%`); }
    $('track').querySelector('.got').style.background = all ? 'var(--got)' : `linear-gradient(90deg,${f.join(',')})`; this.allGot = all && !P.save;
  }
  /** 要放的镜头还没备好：停在黑场，备好了再接着放。等的时候五色石一颗颗亮起来 */
  waiting() {
    const P = this.film.prep; if (!P) return false; const s = this.film.at(this.T); P.focus(s); const no = !P.ready(s);
    if (no !== !!this.held) {
      this.held = no; B.classList.toggle('is-hold', no); $('wait').setAttribute('aria-label', no ? '正在布景，马上就好' : '');
      if (no) { if (this.mode === 'play') this.sound.pause(); } else { if (this.mode === 'play' && !$('track').classList.contains('drag')) { this.sound.seek(this.T); this.sound.play(); } this.dirty = true; }
    }
    if (no) { const k = Math.floor(P.part([P.shots.get(s)]) * 5 + 0.3); [...$('wait').children].forEach((i, n) => i.classList.toggle('on', n < k)); }
    return no;
  }
  start() {
    let last = performance.now(), cost = 8, gotAt = 0;
    const tick = (now) => {
      requestAnimationFrame(tick); const dt = now - last, a = performance.now(), P = this.film.prep; last = now; let drew = true, cut = this.film.rolled; // cut：上一帧换了镜头
      if (this.mode === 'title') {
        if (this.going && a - window.__go >= GO && this.back) { this.T = this.back; this.back = 0; this.sound.seek(this.T); this.play(); this.lastMove = 0; this.hud(); return; }
        if (this.going && a - window.__go >= GO) { this.T = 0; this.play(); this.lastMove = 0; this.veiled = true; this.veil(0); this.film.show(0, LIVE); this.hud(); return; } // 换画幅与第一帧在同一拍里做完，中间不露黑
        if (this.isReady) this.film.extra('title', Math.max(0, now - this.t0) / 1000, LIVE);
      } else if (this.mode === 'play') {
        const k = this.film.stage.peek; if (k.yaw || k.pitch) { const f = Math.exp(-dt * 0.009); k.yaw = Math.abs(k.yaw) < 0.002 ? 0 : k.yaw * f; k.pitch = Math.abs(k.pitch) < 0.002 ? 0 : k.pitch * f; } // 环视过再继续放：镜头自己转回来，不是一下跳回去
        if (!$('track').classList.contains('drag') && !this.held) this.T = this.sound.now(); if (this.T >= this.total - 0.005 && !this.held) return this.end();
        if (this.waiting()) { drew = false; this.hud(); } else { if (this.rise && this.film.at(this.T) !== this.film.cur) this.lift1(); if (this.resize) this.applySize(); this.film.show(this.T, LIVE); this.hud(); if (this.veiled) this.veil(this.T / 0.8); this.adapt(dt, cut); }
        this.hush(now);
      }
      else if (this.mode === 'pause') { if (this.waiting()) { drew = false; this.hud(); } else if (this.dirty) { this.dirty = false; if (this.resize) this.applySize(); this.dirty = false; this.film.show(this.T, $('track').classList.contains('drag') ? LIVE : undefined); this.hud(); } else drew = false; }
      else if (this.mode === 'end') { const e = this.film.extras.end, no = e && P && !P.ready(e), t = this.sound.endNow(!!no); if (no) { P.focus(e); drew = false; } else { this.film.extra('end', t, LIVE); this.rollTo(t); } }
      // 剩下的时间接着备后面的镜头：正在放就只取一点零头，停着、黑着就放开手脚；开演那一推要顺，先不备
      if (P) { const used = performance.now() - a; if (drew) cost += (used - cost) * 0.1; this.busy = !(this.going && this.mode === 'title') && P.step(!drew ? 40 : this.mode === 'play' ? (P.save && P.late ? 10 : Math.min(6, Math.max(2, 13 - cost))) : Math.max(4, 14 - cost)); }
      if (now - gotAt > 700 && this.mode !== 'title') { gotAt = now; this.got(); }
    };
    requestAnimationFrame(tick);
  }
}
