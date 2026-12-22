// 放映厅：片头、控制条、字幕、幕名、剧本抽屉、片尾、画面布局与自适应清晰度。
import { Q } from './engine/globals.js';
import { clamp } from './lib/util.js';

const $ = (id) => document.getElementById(id), B = document.body, mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const store = { get(k) { try { return localStorage.getItem('dntg.' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('dntg.' + k, v); } catch { /* 隐私模式 */ } } };

export class UI {
  constructor({ film, sound, acts, credits, minutes }) {
    Object.assign(this, { film, sound, acts }); this.mode = 'title'; this.T = 0; this.t0 = performance.now(); this.scale = 1; this.slow = 0; this.fast = 0; this.dirty = true; this.lastMove = 0; this.total = film.total;
    this.buildTrack(); this.buildScript(); this.bind(); this.layout();
    $('credits').innerHTML = credits; $('hint').textContent = `${minutes}，建议横屏、戴上耳机`;
    const vo = store.get('voice') !== '0'; this.setVoice(vo, true); if (store.get('muted') === '1') this.setMuted(true, true);
  }
  // —— 画面布局：2.2:1 画幅，黑边里放字幕；竖屏改成高一些的画框
  layout() {
    const W = B.clientWidth || innerWidth, H = B.clientHeight || innerHeight, a = W / H; let w = W, h, top;
    if (a >= 1.5) { h = Math.min(W / 2.2, H - Math.max(96, H * 0.13)); w = Math.min(W, h * 2.4); top = (H - h) * 0.3; }
    else if (a >= 0.85) { h = Math.min(W / 1.55, H * 0.8); top = (H - h) * 0.42; }
    else { h = Math.min(W / 0.86, H * 0.66); top = (H - h) * 0.3; }
    if (this.mode === 'title' || this.mode === 'end') { w = W; h = H; top = 0; }
    w = Math.round(w); h = Math.round(h); top = Math.round(top); const f = $('film').style, left = Math.round((W - w) / 2);
    f.left = left + 'px'; f.top = top + 'px'; f.width = w + 'px'; f.height = h + 'px'; f.setProperty('--fh', h + 'px');
    const s = $('sub').style, bar = H - top - h, barH = a < 1 ? 62 : 46;
    if (bar > 78) { s.top = `${top + h}px`; s.bottom = `${Math.min(barH * 0.8, bar * 0.34)}px`; } else { s.top = 'auto'; s.bottom = `${Math.max(bar, barH) + 8}px`; }
    this.box = [w, h]; this.applySize();
  }
  applySize() {
    const [w, h] = this.box, d = Math.min(devicePixelRatio || 1, Q.dprMax); let k = d * this.scale; const px = w * h * k * k; if (px > Q.maxPx) k *= Math.sqrt(Q.maxPx / px);
    const x = Math.max(16, Math.round(w * k)), y = Math.max(16, Math.round(h * k)), r = this.film.stage.r, c = r.domElement;
    if (c.width !== x || c.height !== y) { r.setSize(x, y, false); this.film.stage.resize(x, y); } this.dirty = true;
  }
  /** 帧时间过长就降分辨率，有余量再升回来 */
  adapt(dt) {
    if (dt > 100) return; if (dt > 25) { this.slow++; this.fast = 0; } else if (dt < 17.6) { this.fast++; this.slow = Math.max(0, this.slow - 0.5); } else this.slow = Math.max(0, this.slow - 0.25);
    if (this.slow > 28) { this.slow = 0; if (this.scale > 0.52) { this.scale = Math.max(0.5, this.scale * 0.85); this.cap = this.scale; this.applySize(); } else if (Q.volSteps > 26) { Q.volSteps = Math.round(Q.volSteps * 0.7); Q.dofTaps = 0.5; } }
    if (this.fast > 420 && this.scale < 1 && this.scale < (this.cap || 1) * 1.01) { this.fast = 0; } // 降过一次就不再来回跳
  }
  // —— 控件
  buildTrack() { const t = $('track').querySelector('.ticks'); $('track').setAttribute('aria-valuemax', Math.round(this.total)); for (const a of this.acts) { const s = this.film.shots.find((x) => x.act === a.id); if (s && s.start > 0) { const i = document.createElement('i'); i.style.left = (s.start / this.total) * 100 + '%'; t.append(i); } a.start = s?.start ?? 0; } }
  buildScript() {
    const root = $('script'); let act = null; this.rows = [];
    for (const s of this.film.shots) {
      if (s.act !== act) { act = s.act; const a = this.acts.find((x) => x.id === act); const h = document.createElement('h3'); h.textContent = [a?.no, a?.name].filter(Boolean).join('　'); root.append(h); if (a?.syn) { const p = document.createElement('p'); p.className = 'syn'; p.textContent = a.syn; root.append(p); } }
      const add = (who, text, at, cls) => { const b = document.createElement('button'); b.type = 'button'; if (cls) b.className = cls; if (who) { const i = document.createElement('i'); i.textContent = who; b.append(i); } b.append(text); b.addEventListener('click', () => { this.seek(at + 0.02); if (this.mode !== 'play') this.play(); }); root.append(b); this.rows.push({ at, b }); };
      if (s.desc) add('', s.desc, s.start, 'act'); for (const l of s.lines) add(l.who, l.text, s.start + l.at);
    }
  }
  fullText() { let act = null, o = '《太空西游记之大闹天宫》\n'; for (const s of this.film.shots) { if (s.act !== act) { act = s.act; const a = this.acts.find((x) => x.id === act); o += `\n${[a?.no, a?.name].filter(Boolean).join(' ')}\n`; } if (s.desc) o += `（${s.desc}）\n`; for (const l of s.lines) o += `${l.who}：${l.text}\n`; } return o; }
  toast(t) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(this.tt); this.tt = setTimeout(() => e.classList.remove('on'), 1700); }
  progress(k, label) { $('start').querySelector('.arc').style.strokeDasharray = `${(k * 100).toFixed(1)} 100`; $('loadB').textContent = label ?? Math.round(k * 100) + '%'; }
  ready() { this.isReady = true; B.classList.add('is-ready'); $('start').disabled = false; $('loadA').textContent = '开演'; $('loadB').textContent = ''; this.t0 = performance.now(); }
  bind() {
    addEventListener('resize', () => this.layout()); document.addEventListener('fullscreenchange', () => this.layout());
    $('start').onclick = () => this.play(); $('again').onclick = () => { this.seek(0); this.play(); }; $('play').onclick = () => this.toggle();
    $('mute').onclick = () => this.setMuted(!this.muted); $('vo').onclick = () => this.setVoice(!this.voice); $('voice0').onchange = (e) => this.setVoice(e.target.checked, true);
    $('open').onclick = () => this.drawer(); $('close').onclick = () => this.drawer(false); $('full').onclick = () => this.fullscreen();
    if (!document.fullscreenEnabled) $('full').hidden = true;
    $('copy').onclick = async () => { const t = this.fullText(); try { await navigator.clipboard.writeText(t); this.toast('剧本已复制'); } catch { const a = document.createElement('textarea'); a.value = t; B.append(a); a.select(); const ok = document.execCommand?.('copy'); a.remove(); this.toast(ok ? '剧本已复制' : '浏览器不允许复制，请手动选取'); } };
    const tr = $('track'), at = (e) => { const r = tr.getBoundingClientRect(); return clamp((e.clientX - r.left) / r.width) * this.total; };
    const tip = (T) => { const a = [...this.acts].reverse().find((x) => x.start <= T + 0.01), o = tr.querySelector('output'); o.textContent = `${mmss(T)}　${a ? [a.no, a.name].filter(Boolean).join(' ') : ''}`; const w = tr.clientWidth, x = clamp(T / this.total) * w, half = o.offsetWidth / 2; o.style.left = clamp(x, half, Math.max(half, w - half)) + 'px'; };
    tr.addEventListener('pointermove', (e) => { const T = at(e); tip(T); if (tr.classList.contains('drag')) this.seek(T, true); });
    tr.addEventListener('pointerdown', (e) => { tr.setPointerCapture(e.pointerId); tr.classList.add('drag'); this.wasPlaying = this.mode === 'play'; if (this.wasPlaying) this.sound.pause(); this.seek(at(e), true); });
    const up = () => { if (!tr.classList.contains('drag')) return; tr.classList.remove('drag'); this.sound.seek(this.T); if (this.wasPlaying) this.sound.play(); }; tr.addEventListener('pointerup', up); tr.addEventListener('pointercancel', up);
    // 画面：单击暂停/继续；暂停时拖动环视
    const v = $('view'); let d = null;
    v.addEventListener('pointerdown', (e) => { d = { x: e.clientX, y: e.clientY, m: 0, yaw: this.film.stage.peek.yaw, pitch: this.film.stage.peek.pitch, quiet: B.classList.contains('is-quiet'), touch: e.pointerType === 'touch' }; v.setPointerCapture(e.pointerId); });
    v.addEventListener('pointermove', (e) => { if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; d.m = Math.max(d.m, Math.hypot(dx, dy)); if (this.mode === 'pause' && d.m > 6) { const p = this.film.stage.peek; p.yaw = clamp(d.yaw - dx * 0.0022, -0.5, 0.5); p.pitch = clamp(d.pitch - dy * 0.0016, -0.22, 0.22); this.dirty = true; } });
    v.addEventListener('pointerup', () => { if (d && d.m <= 6 && (this.mode === 'play' || this.mode === 'pause')) { if (d.touch && d.quiet && this.mode === 'play') this.wake(); else this.toggle(); } d = null; });
    addEventListener('pointermove', () => this.wake(), { passive: true });
    addEventListener('keydown', (e) => {
      if (e.target.closest?.('input,textarea') || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(), film = this.mode === 'play' || this.mode === 'pause';
      if (k === ' ' || k === 'k') { if (e.target.closest?.('button') && e.target.id !== 'play') return; e.preventDefault(); this.mode === 'end' ? $('again').click() : !$('start').disabled && this.toggle(); }
      else if (k === 'arrowright' && film) this.seek(this.T + 5); else if (k === 'arrowleft' && film) this.seek(this.T - 5); else if (k === 'm') this.setMuted(!this.muted); else if (k === 'v') this.setVoice(!this.voice); else if (k === 's') this.drawer(); else if (k === 'f') this.fullscreen(); else if (k === 'escape') this.drawer(false); else return; this.wake();
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden && this.mode === 'play') this.pause(); });
    this.film.stage.r.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.pause(); this.toast('显卡断开了，请刷新页面继续'); });
  }
  fullscreen() { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).then(() => screen.orientation?.lock?.('landscape').catch(() => {})).catch(() => this.toast('这里不能全屏')); }
  drawer(on = !$('drawer').classList.contains('open')) { $('drawer').classList.toggle('open', on); $('drawer').inert = !on; $('open').setAttribute('aria-expanded', on); if (on) this.rows.find((r) => r.b.classList.contains('on'))?.b.scrollIntoView({ block: 'center' }); }
  setMuted(v, quiet) { this.muted = v; this.sound.setMuted(v); $('mute').setAttribute('aria-pressed', v); store.set('muted', v ? '1' : '0'); if (!quiet) this.toast(v ? '已静音' : '声音已打开'); }
  setVoice(v, quiet) { this.voice = v; this.sound.setVoice(v); $('vo').setAttribute('aria-pressed', v); $('voice0').checked = v; store.set('voice', v ? '1' : '0'); if (!quiet) this.toast(v ? '配音已打开' : '配音已关闭，看字幕即可'); }
  setMode(m) { const was = this.mode; this.mode = m; B.classList.toggle('is-title', m === 'title'); B.classList.toggle('is-paused', m === 'pause'); B.classList.toggle('is-end', m === 'end'); $('end').inert = m !== 'end'; if ((was === 'title') !== (m === 'title') || (was === 'end') !== (m === 'end')) this.layout(); }
  play() { if (!this.isReady) return; this.film.stage.peek.yaw = this.film.stage.peek.pitch = 0; if (this.T >= this.total - 0.1) this.seek(0); this.setMode('play'); this.sound.play(); this.wake(); }
  pause() { if (this.mode !== 'play') return; this.sound.pause(); this.setMode('pause'); this.dirty = true; }
  toggle() { this.mode === 'play' ? this.pause() : this.play(); }
  seek(T, soft) { this.T = clamp(T, 0, this.total - 0.05); this.film.stage.peek.yaw = this.film.stage.peek.pitch = 0; if (!soft) this.sound.seek(this.T); if (this.mode === 'end' || this.mode === 'title') this.setMode('pause'); this.dirty = true; this.hud(); }
  end() { this.sound.pause(); this.setMode('end'); this.t0 = performance.now(); $('sub').replaceChildren(); this.line = null; B.classList.remove('is-quiet'); $('again').focus({ preventScroll: true }); }
  wake() { this.lastMove = performance.now(); B.classList.remove('is-quiet'); }
  hud() {
    const T = this.T, p = (T / this.total) * 100 + '%'; const t = $('track'); t.querySelector('.done').style.width = p; t.querySelector('.knob').style.left = p; t.setAttribute('aria-valuenow', Math.round(T)); $('clock').textContent = `${mmss(T)} / ${mmss(this.total)}`;
    const l = this.film.lineAt(T); if (l !== this.line) { this.line = l; const s = $('sub'); s.replaceChildren(); if (l) { const q = document.createElement('p'); q.className = 'fade'; if (l.who && l.who !== '旁白') { const i = document.createElement('i'); i.textContent = l.who; q.append(i); } q.append(l.sub || l.text); s.append(q); } let on = null; const abs = l ? this.film.at(T).start + l.at : -1; for (const r of this.rows) { const y = Math.abs(r.at - abs) < 0.01 && !r.b.classList.contains('act'); r.b.classList.toggle('on', y); if (y) on = r.b; } if (on && $('drawer').classList.contains('open')) on.scrollIntoView({ block: 'nearest' }); }
    const s = this.film.at(T), c = s.card, el = $('card'); const u = T - s.start; if (c && this.cardOf !== s) { this.cardOf = s; el.replaceChildren(); const b = document.createElement('b'); b.textContent = c.name; el.append(b); if (c.no) { const i = document.createElement('span'); i.textContent = c.no; el.prepend(i); } }
    const at0 = c?.at ?? 0.7, len = c?.dur ?? 3.2; el.style.opacity = c ? clamp((u - at0) / 0.7) * clamp((at0 + len - u) / 0.7) : 0;
  }
  /** 要放的镜头还没备好：停在黑场，备好了再接着放 */
  waiting() {
    const P = this.film.prep; if (!P) return false; const s = this.film.at(this.T); P.focus(s); const no = !P.ready(s);
    if (no !== !!this.held) { this.held = no; B.classList.toggle('is-hold', no); if (no) { this.heldAt = performance.now(); if (this.mode === 'play') this.sound.pause(); } else { if (this.mode === 'play' && !$('track').classList.contains('drag')) { this.sound.seek(this.T); this.sound.play(); } this.dirty = true; } }
    return no;
  }
  start() {
    let last = performance.now(), cost = 8;
    const tick = (now) => {
      requestAnimationFrame(tick); const dt = now - last, a = performance.now(), P = this.film.prep; last = now; let drew = true;
      if (this.mode === 'title') { if (B.classList.contains('is-ready')) this.film.extra('title', (now - this.t0) / 1000); }
      else if (this.mode === 'play') {
        if (!$('track').classList.contains('drag') && !this.held) this.T = this.sound.now(); if (this.T >= this.total - 0.06) return this.end();
        if (this.waiting()) { drew = false; this.hud(); } else { this.film.show(this.T); this.hud(); if (!this.busy) this.adapt(dt); }
        if (now - this.lastMove > 2600 && !$('drawer').classList.contains('open')) B.classList.add('is-quiet');
      }
      else if (this.mode === 'pause') { if (this.waiting()) { drew = false; this.hud(); } else if (this.dirty) { this.dirty = false; this.film.show(this.T); this.hud(); } else drew = false; }
      else if (this.mode === 'end') { const e = this.film.extras.end; if (e && P && !P.ready(e)) { P.focus(e); drew = false; } else this.film.extra('end', (now - this.t0) / 1000); }
      // 剩下的时间接着备后面的镜头：正在放就只取一点零头，停着、黑着就放开手脚
      if (P) { const used = performance.now() - a; if (drew) cost += (used - cost) * 0.1; this.busy = P.step(!drew ? 40 : this.mode === 'play' ? Math.min(6, Math.max(2, 13 - cost)) : Math.max(4, 14 - cost)); }
    };
    requestAnimationFrame(tick);
  }
}
