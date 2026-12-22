// 播放器：正片两条轨（score 配乐+音效，voice 配音）配一个钟，外加片尾一条 end。影片以 now() 为准，声音永远不许卡住画面。
// 只用 <audio> 元素、不接 WebAudio：双击打开的 file:// 页面里，接进 WebAudio 的媒体会被当作跨域而静音；整片解码成 PCM 也要 200MB 内存。
// 钟有三种状态：
//   'wait'    刚按下播放或刚跳过来：画面先原地等声音真的响起来（最多半秒），免得一上来就差一截
//   'audio'   跟着 score 走，用本机时钟内插，避免 currentTime 一格一格跳
//   'system'  没有声音文件、没加载好、断流、被禁止自动播放时，画面自己走，声音回来再对上
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), wall = () => performance.now() / 1000;
const playable = (u) => {
  // data: 先转成 Blob，拖动定位才快、才准（Safari 对 data: 音频几乎不能定位），也省得浏览器一直攥着十几兆的字符串
  const m = /^data:([^;,]+)[^,]*;base64,/.exec(u || ''); if (!m) return u;
  const b = atob(u.slice(m[0].length)), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
  return URL.createObjectURL(new Blob([a], { type: m[1] }));
};
const UP = 0.09, DOWN = 0.045, TAIL = 1; // 渐强、渐弱各几秒（防“啪”声）；正片收尾后静一秒才起片尾曲

export class Sound {
  /**
   * new Sound({ score, voice, end }, total)
   * @param {{score?:string, voice?:string, end?:string, total?:number, volume?:number, muted?:boolean, voiceOn?:boolean, onState?:(s)=>void}} o
   * 地址可为相对路径、http(s)、blob: 或 data:；缺哪条就只放另一条，都缺就是无声放映。
   * els：正片脚本还没到时观众就点过“开演”，页面在那一下里已经建好并点过火的 { score, voice, end }（见 index.html 的 __prime），直接接着用
   */
  constructor({ score, voice, end, total = Infinity, volume = 1, muted = false, voiceOn = true, onState } = {}, len, els = {}) {
    this.total = len ?? total; this.volume = volume; this.muted = muted; this.voiceOn = voiceOn; this.onState = onState;
    this.playing = false; this.clock = 'system'; this.blocked = false; this.pos = 0; this.w = wall(); this.seekW = -9; this.fixW = 0; this.stallW = 0; this.goal = 0;
    this.score = this._track(score, 'auto', els.score); this.voice = this._track(voice, 'auto', els.voice); this.tail = this._track(end, 'metadata', els.end); this.tracks = [this.score, this.voice].filter(Boolean); this.all = [...this.tracks, this.tail].filter(Boolean);
    this.endPos = 0; this.ending = false; this.hops = 0; this.ahead = 0.05;
    // 两条轨都能播（或确定不能播、或等太久）就放行，绝不无限等声音
    const one = (t) => new Promise((r) => { if (t.el.readyState >= 3 || t.bad) return r(); for (const e of ['canplay', 'canplaythrough', 'error']) t.el.addEventListener(e, () => r(), { once: true }); });
    this.ready = Promise.race([Promise.all(this.tracks.map(one)), new Promise((r) => setTimeout(r, 9000))]).then(() => this);
    this._ramp();
  }

  _track(url, preload = 'auto', had = null) {
    if (!url) return null;
    const el = had || new Audio(), t = { el, bad: false, want: false, gain: 0 }; el.preload = preload; el.playsInline = true; el.volume = 0;
    // iPhone 遇上不支持“从中间取”的站点会直接报错：先整条取下来试一次，还不行才算没有这条轨
    el.addEventListener('error', () => { if (!t.whole && /^http/.test(el.currentSrc || el.src)) return void this._whole(t, el.currentSrc || el.src); t.bad = true; this._emit(); });
    // 有的站点不支持“从中间取”，进度条一拖声音就回到开头：发现了就在后台整条取下来，换成内存里的那份再放
    const look = () => { const s = el.seekable; if (!t.whole && /^http/.test(el.currentSrc) && !(s.length && s.end(s.length - 1) > el.duration * 0.5)) this._whole(t, el.currentSrc); }; el.addEventListener('loadedmetadata', look);
    // 不是我们让它停的：耳机摘了、按了媒体键、来电话、别的应用抢走了声音。告诉界面，让画面一起停下来等人，别自己哑着往下走
    el.addEventListener('pause', () => { if (t.mine) return void (t.mine = false); if (t === this.lead && t.want && this.playing && el.paused && !el.ended && !this.seekT && !this.stopT && !this.blocked && el.currentTime < (el.duration || Infinity) - 0.4) this.onHalt?.(); });
    if (had) { t.primed = true; if (el.error) { if (/^http/.test(el.src)) this._whole(t, el.src); else t.bad = true; } else if (el.readyState >= 1) look(); el.__lit?.then(() => this._lit(t), () => { t.primed = false; el.muted = false; }); return t; }
    try { el.src = playable(url); el.load(); } catch { t.bad = true; }
    return t;
  }
  async _whole(t, url) {
    t.whole = t.fetching = true; try { const r = await fetch(url); if (!r.ok) throw 0; const b = await r.blob(), on = !t.el.paused; t.gain = 0; this._vol(t); t.el.src = URL.createObjectURL(b.type ? b : new Blob([b], { type: 'audio/mpeg' })); t.el.load(); t.fetching = false; t.ds = undefined;
      t.el.addEventListener('canplay', () => { if (t !== this.tail) this._jump(t, this.pos + (on ? 0.05 : 0)); if (t.want && (on || this.playing)) this._playEl(t); this._ramp(); }, { once: true }); } catch { t.fetching = false; if (t.el.error) { t.bad = true; this._emit(); } else t.stuck = true; /* 取不到：还能从头放，只是跳转以后没有声音（见 _jump） */ }
  }
  /** 我们自己让它停 */
  _halt(t) { if (!t.el.paused) { t.mine = true; t.el.pause(); } }
  /** 等两条轨能播（最多 9 秒，失败也算完成，绝不抛错） */
  load() { return this.ready; }
  /** 在点击里调用：把三条轨各“点一下火”。有的浏览器只认手指按下那一刻的播放，而正片要等一秒半才开声、片尾曲要等八分钟 */
  prime() {
    if (navigator.userActivation?.isActive === false) return; // 不在手势里：静音着也能放得起来，看着像点着了，其实没有
    for (const t of this.all) {
      if (t.bad || t.primed) continue; t.primed = true; t.el.muted = true;
      t.el.play()?.then(() => this._lit(t), () => { t.primed = false; t.el.muted = false; });
    }
  }
  _lit(t) { if (!t.want) { this._halt(t); if (t !== this.tail) this._jump(t, this.pos); } t.el.muted = false; this._ramp(); }
  _emit() { this.onState?.(this.state); }
  /** 给界面用的状态：{ playing, clock, blocked, muted, voiceOn, hasScore, hasVoice } */
  get state() { return { playing: this.playing, clock: this.clock, blocked: this.blocked, muted: this.muted, voiceOn: this.voiceOn, hasScore: !!this.score && !this.score.bad, hasVoice: !!this.voice && !this.voice.bad, hasEnd: !!this.tail && !this.tail.bad }; }
  /** 当钟用的那条轨：优先 score */
  get lead() { return this.tracks.find((t) => !t.bad && !(t.el.ended || this.pos > (t.el.duration || Infinity) - 0.05)) || null; }

  // —— 钟
  /** 影片当前秒数。每帧调用一次；单调不倒退（除非 seek）。 */
  now() {
    const w = wall(), dt = w - this.w; this.w = w; if (!this.playing) return this.pos;
    const L = this.lead, live = L && !L.el.paused && !L.el.seeking && L.el.readyState >= 3;
    if (this.clock === 'wait') {
      if (!L || this.blocked || w - this.waitW > 0.5) this._to('system');
      else if (live && !this.seekT && L.el.currentTime > this.pos + 0.004) { this.pos = Math.min(L.el.currentTime, this.pos + 0.12); this._to('audio'); }
    } else if (this.clock === 'audio') {
      if (!L || L.el.paused) { this._to('system'); this.pos += Math.min(dt, 0.25); }
      else {
        const e = L.el.currentTime - (this.pos + dt);
        if (!live || e < -0.35) { // 断流：先原地等一小会儿，等不来就让画面先走，声音回来再追上
          this.stallW ||= w; if (w - this.stallW > 0.8) this._to('system');
        } else { this.stallW = 0; if (e > 0.35) this.pos = L.el.currentTime; else this.pos += Math.max(0, dt + clamp(e, -0.08, 0.08) * Math.min(1, dt * 4)); }
      }
    } else {
      this.pos += Math.min(dt, 0.25); // 页面切到后台时 dt 会很大：不跳，从原处接着放
      if (live && !this.blocked && w - this.seekW > 0.3) this._adopt(L);
    }
    if (this.pos >= this.total) { this.pos = this.total; this.pause(); this.ended = true; return this.pos; }
    if (w - this.fixW > 0.2) { this.fixW = w; this._align(w); }
    return this.pos;
  }
  _to(c) { if (this.clock !== c) { this.clock = c; this.stallW = 0; this._emit(); } }
  /** 声音追上了：把轨道对到画面的时间，再把钟交还给声音 */
  _adopt(L) {
    const gap = this.pos - L.el.currentTime;
    if (Math.abs(gap) > 0.3) { // 差得不多就不跳，让 now() 慢慢追平
      const w = wall(), ago = w - (this.adoptW ?? -99); if (ago < 0.8) return; this.adoptW = w;
      // 有的手机定位一次要大半秒，跳过去画面又走远了：记住要提前多少，下次就准；连跳两次还差一点，就让画面等声音
      if (ago < 3) { this.hops++; this.ahead = clamp(this.ahead + gap, 0.05, 1.5); if (this.hops > 2 && gap > 0 && gap < 1.1) { this.hops = 0; return this._to('audio'); } } else this.hops = 0;
      for (const t of this.tracks) if (!t.bad && t.want) { t.gain = 0; this._vol(t); this._jump(t, this.pos + this.ahead); } // 两条轨一起跳：只跳主轨的话，配音会错位响上一小会儿
      this._ramp(); return; }
    this._to('audio');
  }
  /** 配音对齐到主轨。两个 <audio> 各走各的钟，开头总会差几毫秒到几十毫秒：小差用一点点快慢追平（听不出来），差得离谱才静音硬跳 */
  _align(w) {
    const L = this.lead, iv = Math.min(5, w - (this.alignW ?? w)); this.alignW = w; if (!L || L.el.paused || L.el.seeking || L.el.readyState < 3 || this.seekT) return;
    for (const t of this.tracks) {
      if (t === L || t.bad || t.el.ended) continue;
      if (t.el.paused) { if (t.want && !this.blocked && this.pos < (t.el.duration || Infinity) - 0.1) { this._jump(t, L.el.currentTime + 0.05); this._playEl(t); } continue; }
      if (t.el.seeking || t.el.readyState < 3) continue;
      const d = t.el.currentTime - L.el.currentTime, a = Math.abs(d), last = t.ds ?? 0, s = last * d > 0 ? (a < Math.abs(last) ? d : last) : 0, b = Math.abs(s); t.ds = d; // 单独一次读数会跳，连着两次都偏才算真偏
      if (a > 0.15) { if (w - (t.hopW || -9) < 1) continue; t.hopW = w; this._rate(t, 1); t.gain = 0; this._vol(t); this._jump(t, L.el.currentTime + (t.lag ?? 0.03)); this._ramp(); t.hop = true; }
      else {
        if (t.hop) { t.hop = false; t.lag = clamp((t.lag ?? 0.03) - d, 0, 0.3); } // 记住这台机器跳一次要耽搁多久，下次提前量就准了
        if (b > 0.012 || ((t.rate ?? 1) !== 1 && b > 0.004)) this._rate(t, 1 - Math.sign(s) * clamp((b * 0.6) / Math.max(iv, 0.5), 0.004, 0.05)); else this._rate(t, 1); // 按多久才来看一次定快慢：帧很慢的机器上不会追过头
      }
    }
  }
  _rate(t, r) { if ((t.rate ?? 1) === r) return; t.rate = r; t.el.playbackRate = r; }
  /** 两轨偏差（秒），调试用 */
  get drift() { return this.score && this.voice && !this.score.bad && !this.voice.bad ? this.voice.el.currentTime - this.score.el.currentTime : 0; }

  // —— 走带
  play() { if (this.playing) return; if (this.pos >= this.total - 0.05) this.seek(0); this.stopEnd(); this.ended = false; this.playing = true; this.w = wall(); if (this.seekT) this._to('wait'); else this._start(); this._emit(); }
  pause() {
    if (!this.playing) return; this.playing = false; this.goal = 0; this._to('system'); this._ramp(); this._emit(); if (this.seekT) return;
    // 先收音再停，免得“啪”一声；这期间又按了播放就不停了
    clearTimeout(this.stopT); this.stopT = setTimeout(() => { this.stopT = 0; if (!this.playing) this._park(); }, 80);
  }
  /** 停住并定位到画面的时间：下次按播放就不用再跳 */
  _park() { for (const t of this.tracks) { t.want = false; this._halt(t); this._rate(t, 1); if (!t.bad && Math.abs(t.el.currentTime - this.pos) > 0.002) this._jump(t, this.pos); } }
  toggle() { this.playing ? this.pause() : this.play(); }
  /** 跳到 T 秒。拖动进度条时可以每次 pointermove 都调：声音先收掉，手停 0.12 秒后才重新定位、响起。 */
  seek(T) {
    T = clamp(T, 0, this.total); this.pos = T; this.w = this.seekW = wall(); this.ended = false; this.stallW = 0; this.goal = 0; this._ramp(); if (this.playing) { this.waitW = wall() + 0.2; this._to('wait'); }
    clearTimeout(this.seekT); clearTimeout(this.stopT); this.stopT = 0;
    this.seekT = setTimeout(() => { this.seekT = 0; this._park(); if (this.playing) this._start(); }, 120);
  }
  _jump(t, T) { t.ds = undefined; if (t.stuck && Math.abs(T - t.el.currentTime) > 0.3) { t.bad = true; this._halt(t); this.onStuck?.(); return this._emit(); } try { if (T < (t.el.duration || Infinity)) t.el.currentTime = Math.max(0, T); } catch { /* 元数据还没到：放起来以后会再对一次 */ } }
  /** 两条轨都定好位、都攒够了数据再一起放，差得最少；等不齐就不等了 */
  _start() {
    clearTimeout(this.stopT); this.stopT = 0; const id = (this.startId = (this.startId || 0) + 1), t0 = wall(); this.waitW = t0; this._to('wait');
    const L = this.tracks.filter((t) => !t.bad); for (const t of L) { t.want = true; if (Math.abs(t.el.currentTime - this.pos) > 0.02 && !t.el.seeking) this._jump(t, this.pos); }
    const go = () => {
      if (id !== this.startId || !this.playing || this.seekT) return;
      if (wall() - t0 < 0.35 && L.some((t) => t.el.seeking || t.el.readyState < 3)) return void setTimeout(go, 8);
      for (const t of L) if (this.pos < (t.el.duration || Infinity) - 0.05) this._playEl(t); this.goal = 1; this._ramp();
    }; go();
  }
  _playEl(t) {
    t.el.muted = false; const p = t.el.play(); if (!p) return;
    p.then(() => { if (this.blocked) { this.blocked = false; this._emit(); } }, (e) => { if (e?.name === 'NotAllowedError') { if (!this.blocked) { this.blocked = true; this._to('system'); this._emit(); } } else if (e?.name === 'NotSupportedError' && !t.fetching) { t.bad = true; this._emit(); } /* 正在整条取的不算坏，取到了会自己接上 */ }); // AbortError 是正常的“播放被暂停打断”
  }
  /** 自动播放被拦下之后，在下一次点击或按键里调用；真的救回来了返回 true */
  unblock() { if (!this.blocked) return false; this.blocked = false; if (this.playing) this._start(); else if (this.ending) this._playEl(this.tail); this._emit(); return true; }

  // —— 片尾曲
  /** 正片放完后调用：静一秒，再起片尾曲。没有这条轨就只走钟 */
  playEnd() { this.ending = true; this.endPos = 0; this.endW = wall(); const t = this.tail; if (t && !t.bad) { t.want = false; this._jump(t, 0); t.el.preload = 'auto'; } this._ramp(); }
  /** 片尾走到第几秒（从剧终那一刻算起，片尾曲在第 1 秒响）；hold 时停住 */
  endNow(hold = false) {
    const w = wall(), dt = Math.min(0.25, w - this.endW); this.endW = w; const t = this.tail; if (!this.ending) return this.endPos;
    if (hold) { if (t) this._halt(t); return this.endPos; } this.endPos += dt;
    if (t && !t.bad && !t.el.ended && !this.blocked) {
      if (this.endPos >= TAIL && t.el.paused && w - (t.tryW || -9) > 0.5) { t.tryW = w; t.want = true; this._playEl(t); this._ramp(); }
      else if (!t.el.paused && t.el.readyState >= 3 && t.el.currentTime > 0) { const e = t.el.currentTime + TAIL - this.endPos; this.endPos += Math.abs(e) > 0.5 ? e : clamp(e, -0.08, 0.08) * Math.min(1, dt * 4); }
    }
    return this.endPos;
  }
  /** 片尾曲多长（秒）；没有就返回 0 */
  get endLen() { const t = this.tail; return t && !t.bad && t.el.duration < 1e5 ? t.el.duration : 0; }
  stopEnd() { if (!this.ending) return; this.ending = false; const t = this.tail; if (!t) return; t.want = false; this._ramp(); setTimeout(() => { if (!this.ending) this._halt(t); }, 700); }

  // —— 音量：每条轨自己渐强渐弱，静音、关配音、暂停、跳转都走这一条路，所以都不会“啪”
  setMuted(m) { this.muted = !!m; this._ramp(); this._emit(); }
  setVoice(on) { this.voiceOn = !!on; this._ramp(); this._emit(); }
  setVolume(v) { this.volume = clamp(v, 0, 1); this._ramp(); }
  _goal(t) { return this.muted || (t === this.voice && !this.voiceOn) ? 0 : t === this.tail ? +this.ending : this.goal; }
  /** 手机上 volume 改不动，所以到底了再把 muted 也合上 */
  _vol(t) { t.el.volume = clamp(t.gain * this.volume, 0, 1); if (!t.primed || t.want) t.el.muted = t.gain <= 0 && this._goal(t) <= 0; }
  _ramp() {
    clearInterval(this.rampT); let w = wall();
    const f = () => { const k = Math.min(0.03, wall() - w); w = wall(); let busy = false; for (const t of this.all) { const g = this._goal(t), up = g > t.gain, s = k / (t === this.tail ? (up ? 0.25 : 0.6) : up ? UP : DOWN); if (t.gain !== g) { t.gain = up ? Math.min(g, t.gain + s) : Math.max(g, t.gain - s); busy = true; } this._vol(t); } if (!busy) clearInterval(this.rampT); };
    this.rampT = setInterval(f, 10); f();
  }
  dispose() { clearInterval(this.rampT); clearTimeout(this.seekT); clearTimeout(this.stopT); for (const t of this.all) { this._halt(t); t.el.removeAttribute('src'); t.el.load(); } this.all = this.tracks = []; this.playing = false; }
}
