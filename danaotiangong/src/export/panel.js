// 导出面板：选画幅和清晰度 → 一格一格出片（看得见画面、进度、还要多久，随时能停）→ 存到本地。
// 开着的时候放映停住，三维画布借给出片用；关上就还回去，从停的地方接着看。
import { Q } from '../engine/globals.js';
import { Reel, STOP, spec, encoder, track } from './reel.js';

const $ = (id) => document.getElementById(id), B = document.body, NAME = '太空西游记之大闹天宫', nap = (ms) => new Promise((r) => setTimeout(r, ms));
const MB = (n) => `约 ${Math.round(n / 1e7) * 10} MB`, long = (s) => (s < 55 ? '不到一分钟' : s < 3570 ? `约 ${Math.max(1, Math.round(s / 60))} 分钟` : `约 ${Math.floor(s / 3600 + 0.02)} 小时 ${Math.floor((s % 3600) / 60)} 分`);
/** 嵌在 claude.ai 里：页面自己不能下载，存文件要请外面的应用代劳，由它弹出来问一句 */
const inside = () => typeof window.claude?.use === 'function';
// 代存没存成，它会给出原因
const WHY = { declined: '没有存。想存的时候再按一次', rate_limited: '刚问过一次，稍等几秒再按', too_large: '这个应用存不下这么大的文件。换成 720p 再导一次，或者在电脑的浏览器里打开', host_unavailable: '这个应用存不了文件，请在浏览器里打开这个页面', unavailable: '这个页面现在存不了文件，请在电脑的浏览器里打开' };

export class Panel {
  constructor(ui) {
    Object.assign(this, { ui, on: false, busy: false, tall: false, hi: !Q.mobile, tail: true, file: null, url: null, kept: false, say: '', st: 'set' }); this.reel = new Reel(ui.film, ui.lines); const q = this.q = (s) => $('out').querySelector(s), all = (s) => $('out').querySelectorAll(s);
    for (const [id, tall] of [['outH', false], ['outV', true], ['keepH', false], ['keepV', true], ['endH', false], ['endV', true]]) $(id).onclick = () => this.open(tall);
    for (const b of all('[data-tall]')) b.onclick = () => { this.tall = b.dataset.tall === '1'; this.sync(); this.still(); }; for (const b of all('[data-hi]')) b.onclick = () => { this.hi = b.dataset.hi === '1'; this.sync(); };
    q('#tail').onchange = (e) => { this.tail = e.target.checked; this.sync(); }; q('.go').onclick = () => this.go(); q('.save').onclick = () => this.save(); q('.back').onclick = () => this.close();
    addEventListener('beforeunload', (e) => { if (this.busy || (this.file && !this.kept)) e.preventDefault(); }); // 出到一半，或者出好了还没存，关页面前问一声
  }
  /** 要等外面答话，所以面板一开就先问；别等片子出完了才知道存不了 */
  ask() { if (!inside() || this.asking || this.host?.save) return; this.asking = true; this.host = null; const end = (d) => { this.asking = false; this.host = d?.save ? d : 'no'; this.sync(); }; Promise.resolve().then(() => window.claude.use('downloads')).then(end, () => end(null)); }
  open(tall) {
    const { ui } = this; if (this.on || !ui.isReady) return; if (ui.mode === 'play') ui.pause(true); else if (ui.mode === 'end') ui.sound.endNow(true); ui.drawer(false); ui.wake();
    this.on = true; this.t0 = performance.now(); this.from = document.activeElement; B.classList.add('is-out'); this.shut = ['title', 'bar', 'end', 'drawer', 'film'].map((id) => [$(id), $(id).inert]); for (const [e] of this.shut) e.inert = true; $('out').inert = false; this.ask();
    if (this.file && !this.kept && this.tall !== tall) this.state('done', `这一份${this.word()}的还没存，先存了它，再导${tall ? '竖屏' : '横屏'}的`); else if (!this.file || this.tall !== tall) { this.drop(); this.tall = tall; this.state('set'); this.still(); } else this.sync();
    this.q(this.st === 'done' ? '.save' : '.go').focus({ preventScroll: true });
  }
  close() {
    if (!this.on || this.busy) return; const { ui } = this; this.on = false; this.no++; B.classList.remove('is-out'); $('out').inert = true; this.q('video')?.pause(); for (const [e, v] of this.shut) e.inert = v;
    ui.t0 += performance.now() - this.t0; if (ui.mode === 'pause') B.classList.add('is-away'); ui.layout(); ui.wake(); this.from?.focus?.({ preventScroll: true });
  }
  key(e) { if (e.key === 'Escape') this.close(); }
  word() { return this.tall ? '竖屏' : '横屏'; }
  /** 扔掉上一份 */
  drop() { if (this.url) URL.revokeObjectURL(this.url); this.url = this.file = null; this.kept = false; }
  /** set 选 → run 出片 → done 好了／bad 没成 */
  state(s, say = '') { this.st = s; $('out').dataset.st = s; this.say = say; this.sync(); }
  spec(hi = this.hi) { return spec({ tall: this.tall, hi, credits: this.tail, total: this.ui.film.total, save: Q.mobile }); }
  sync() {
    const { q, st } = this, run = st === 'run'; for (const b of $('out').querySelectorAll('.pick button')) { const k = b.dataset; b.setAttribute('aria-pressed', k.tall ? (k.tall === '1') === this.tall : (k.hi === '1') === this.hi); b.disabled = run; if (k.hi) b.querySelector('small').textContent = MB(this.spec(k.hi === '1').bytes); } q('#tail').disabled = run; q('#tail').checked = this.tail;
    const no = !window.VideoEncoder ? '这个浏览器不会压视频。请用新一点的 Chrome、Edge 或 Safari 打开' : this.host === 'no' ? '现在这个页面还不能存文件。登录 Claude，用电脑的浏览器打开它再导' : '';
    q('.go').textContent = run ? '停下' : st === 'done' ? '重新导出' : st === 'bad' ? '再试一次' : '开始导出'; q('.go').disabled = !run && st !== 'done' && !!no; q('.back').hidden = run; q('.save').hidden = st !== 'done'; q('.save').textContent = this.kept ? '再存一次' : '存到本地';
    q('.say').setAttribute('aria-live', run ? 'off' : 'polite'); /* 出片时百分比一直在跳，读屏软件不必句句念 */ q('.say').textContent = this.say || no || (st !== 'set' ? '' : this.hi && Q.mobile && inside() ? '1080p 的文件很大，手机应用里多半存不下，选 720p 更稳' : '每一格都重新画，声音、字幕全带上。' + (Q.mobile ? '手机上会很慢，先插上电；导出时别切走，也别锁屏' : '快的电脑十来分钟，慢的要更久。导出时别关这个页面'));
  }
  /** 先看一眼这个画幅长什么样：正看着哪儿就是哪儿；从片头片尾进来，就用第一幕指着灯的那一格 */
  async still() {
    const id = (this.no = (this.no || 0) + 1), { ui } = this, { film } = ui, P = film.prep, mid = ui.mode === 'pause', s = mid ? film.at(ui.T) : film.shots.find((x) => x.id === '1-1'), stale = () => id !== this.no || this.busy || !this.on;
    do { await nap(30); if (stale()) return; P?.focus(s); } while (P && !P.ready(s)); const c = await this.reel.still(this.tall, mid ? ui.T : s.start + 6, stale); if (c && !stale()) this.see(c);
  }
  see(e) { const v = this.q('.see'); if (v.firstChild !== e) v.replaceChildren(e); }

  /** 开始、停下、重来，都是这一个按钮。o 只给验收用：改尺寸、只出其中一段 */
  async go(o) {
    if (this.busy) { this.reel.stop(); this.say = '正在停下'; return this.sync(); } if (this.st === 'done' && !o) { this.drop(); this.state('set'); return this.still(); }
    this.busy = true; this.no++; this.drop(); this.reel.off = false; this.state('run', '正在准备'); const s = { ...this.spec(), tall: this.tall, credits: this.tail, ...o }, bar = this.q('.run i'), title = document.title; bar.style.width = 0;
    const on = ({ k, n, left, c }) => { if (this.reel.off) return; this.see(c); const p = Math.floor((k / n) * 100) + '%'; bar.style.width = ((k / n) * 100).toFixed(2) + '%'; document.title = `${p}　${NAME}`; const say = k < 45 ? '开工了，正在估时间' : `${p}　还要${long(left)}`; if (say !== this.say) this.q('.say').textContent = this.say = say; };
    try {
      const [conf, sound] = await Promise.all([encoder(s), track()]); if (!conf) throw new Error('编码器'); const blob = await this.reel.run({ ...s, conf, sound }, on);
      this.busy = false; this.file = blob; this.url = URL.createObjectURL(blob); const v = document.createElement('video'); v.controls = v.playsInline = true; v.onerror = () => v.remove(); v.src = this.url; this.see(v); this.state('done', `好了，${Math.round(blob.size / 1e6)} MB。${inside() ? '按“存到本地”收下它' : ''}`); if (!inside()) this.save(); this.q('.save').focus({ preventScroll: true });
    } catch (e) {
      this.busy = false; if (e === STOP) { this.state('set'); return void this.still(); } console.error(e); const m = e?.message || e?.name || String(e);
      this.state('bad', /编码器/.test(m) ? '这个浏览器压不了 H.264 视频。请用新一点的 Chrome、Edge 或 Safari 打开' : /声音/.test(m) ? '声音没取到，看看网络再试一次' : `没导成：${m}`);
    } finally { document.title = title; }
  }
  /** 存到本地。claude.ai 里请外面的应用代存；别处直接下载 */
  async save() {
    if (!this.file || this.saving) return; const name = `${NAME}-${this.word()}.mp4`;
    if (inside()) {
      if (!this.host?.save) { this.ask(); this.say = this.asking ? '正在和外面的应用接头，等几秒再按' : WHY.unavailable; return this.sync(); }
      this.saving = true; try { await this.host.save({ filename: name, data: this.file }); this.kept = true; this.say = '存好了'; } catch (e) { this.say = WHY[e?.code] || WHY.unavailable; } finally { this.saving = false; } return this.sync();
    }
    const a = document.createElement('a'); a.href = this.url; a.download = name; a.hidden = true; B.append(a); a.click(); a.remove(); this.kept = true; this.say = `好了，${Math.round(this.file.size / 1e6)} MB，已经放进下载文件夹`; this.sync();
  }
}
