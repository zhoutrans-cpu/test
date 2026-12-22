// 播放器：两条轨（score 配乐+音效，voice 配音）配一个钟。影片以 now() 为准，声音永远不许卡住画面。
// 只用 <audio> 元素、不接 WebAudio：双击打开的 file:// 页面里，接进 WebAudio 的媒体会被当作跨域而静音；整片解码成 PCM 也要 200MB 内存。
// 钟有两种：'audio'（跟着 score 走，用本机时钟内插，避免 currentTime 一格一格跳）和 'system'（没加载好、被禁止自动播放、断流时）。
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), wall = () => performance.now() / 1000;
const playable = (u) => {
  // data: 先转成 Blob，拖动定位才快、才准（Safari 对 data: 音频几乎不能定位）
  const m = /^data:([^;,]+)[^,]*;base64,/.exec(u || ''); if (!m) return u;
  const b = atob(u.slice(m[0].length)), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
  return URL.createObjectURL(new Blob([a], { type: m[1] }));
};

export class Sound {
  /**
   * new Sound({ score, voice }, total)
   * @param {{score?:string, voice?:string, total?:number, volume?:number, muted?:boolean, voiceOn?:boolean, onState?:(s)=>void}} o
   * score/voice 可为相对路径、http(s)、blob: 或 data:；缺哪条就只放另一条，都缺就是无声放映。
   */
  constructor({ score, voice, total = Infinity, volume = 1, muted = false, voiceOn = true, onState } = {}, len) {
    this.total = len ?? total; this.volume = volume; this.muted = muted; this.voiceOn = voiceOn; this.onState = onState;
    this.playing = false; this.clock = 'system'; this.blocked = false; this.pos = 0; this.w = wall(); this.seekW = -9; this.fixW = 0; this.stallW = 0;
    this.gain = 0; this.goal = 0; this.score = this._track(score); this.voice = this._track(voice); this.tracks = [this.score, this.voice].filter(Boolean);
    // 两条轨都能播（或确定不能播、或等太久）就放行，绝不无限等声音
    const one = (t) => new Promise((r) => { if (t.el.readyState >= 3 || t.bad) return r(); for (const e of ['canplay', 'canplaythrough', 'error']) t.el.addEventListener(e, () => r(), { once: true }); });
    this.ready = Promise.race([Promise.all(this.tracks.map(one)), new Promise((r) => setTimeout(r, 9000))]).then(() => this);
    this._gesture = () => { if (this.blocked) { this.blocked = false; if (this.playing) this._start(); this._emit(); } };
    for (const e of ['pointerup', 'keydown', 'touchend']) addEventListener(e, this._gesture, { passive: true });
    this._apply();
  }

  _track(url) {
    if (!url) return null;
    const el = new Audio(), t = { el, bad: false, want: false }; el.preload = 'auto'; el.playsInline = true; if ('preservesPitch' in el) el.preservesPitch = true;
    el.addEventListener('error', () => { t.bad = true; this._emit(); });
    el.addEventListener('playing', () => { if (this.playing && this.clock === 'system') this._adopt(); });
    try { el.src = playable(url); el.load(); } catch { t.bad = true; }
    return t;
  }
  /** 等两条轨能播（最多 9 秒，失败也算完成，绝不抛错） */
  load() { return this.ready; }
  _emit() { this.onState?.(this.state); }
  /** 给界面用的状态：{ playing, clock, blocked, muted, voiceOn, hasScore, hasVoice } */
  get state() { return { playing: this.playing, clock: this.clock, blocked: this.blocked, muted: this.muted, voiceOn: this.voiceOn, hasScore: !!this.score && !this.score.bad, hasVoice: !!this.voice && !this.voice.bad }; }
  /** 当钟用的那条轨：优先 score */
  get lead() { return this.tracks.find((t) => !t.bad && !(t.el.ended || this.pos > (t.el.duration || Infinity) - 0.05)) || null; }

  // —— 钟
  /** 影片当前秒数。每帧调用一次；单调不倒退（除非 seek）。 */
  now() {
    const w = wall(), dt = w - this.w; this.w = w;
    this._fade(w);
    if (!this.playing) return this.pos;
    const L = this.lead;
    if (this.clock === 'audio') {
      if (!L || L.el.paused) { this._toSystem(); this.pos += Math.min(dt, 0.25); }
      else {
        const e = L.el.currentTime - (this.pos + dt);
        if (L.el.readyState < 3 || e < -0.35) { // 断流：先原地等一小会儿，等不来就让画面先走，声音回来再追上
          this.stallW ||= w; if (w - this.stallW > 0.8) this._toSystem();
        } else { this.stallW = 0; if (e > 0.35) this.pos = L.el.currentTime; else this.pos += Math.max(0, dt + clamp(e, -0.08, 0.08) * Math.min(1, dt * 4)); }
      }
    } else {
      this.pos += Math.min(dt, 0.25); // 页面切到后台时 dt 会很大：不跳，从原处接着放
      if (L && !this.blocked && !L.el.paused && L.el.readyState >= 3 && w - this.seekW > 0.3 && !L.el.seeking) this._adopt();
    }
    if (this.pos >= this.total) { this.pos = this.total; this.pause(); this.ended = true; return this.pos; }
    if (w - this.fixW > 0.4) { this.fixW = w; this._align(w); }
    return this.pos;
  }
  _toSystem() { if (this.clock !== 'system') { this.clock = 'system'; this.stallW = 0; this._emit(); } }
  /** 声音追上了：把轨道对到画面的时间，再把钟交还给声音 */
  _adopt() {
    const L = this.lead; if (!L || L.el.paused || L.el.seeking) return;
    if (Math.abs(L.el.currentTime - this.pos) > 0.3) { // 差得不多就不跳，让 now() 慢慢追平
      if (wall() - (this.adoptW || -9) < 0.6) return; this.adoptW = wall(); this._jump(L, this.pos); return; }
    this.clock = 'audio'; this.stallW = 0; this.goal = 1; this._emit();
  }
  /** 其余轨道对齐到主轨：偏 60ms 以上先微调速度悄悄追，偏太多才硬跳 */
  _align(w) {
    const L = this.lead; if (!L || L.el.paused || L.el.seeking || w - this.seekW < 0.5) return;
    for (const t of this.tracks) {
      if (t === L || t.bad || t.el.ended) continue;
      if (t.el.paused) { if (t.want && !this.blocked && this.pos < (t.el.duration || Infinity) - 0.1) this._playEl(t); continue; }
      if (t.el.seeking || t.el.readyState < 3) continue;
      const d = t.el.currentTime - L.el.currentTime, a = Math.abs(d);
      if (a > 0.3) { t.el.playbackRate = 1; this._jump(t, L.el.currentTime + 0.03); } else if (a > 0.06) t.el.playbackRate = d > 0 ? 0.94 : 1.06; else if (a < 0.02 && t.el.playbackRate !== 1) t.el.playbackRate = 1;
    }
  }
  /** 两轨偏差（秒），调试用 */
  get drift() { return this.score && this.voice && !this.score.bad && !this.voice.bad ? this.voice.el.currentTime - this.score.el.currentTime : 0; }

  // —— 走带
  play() { if (this.playing) return; if (this.pos >= this.total - 0.05) this.seek(0); this.ended = false; this.playing = true; this.w = wall(); this._start(); this._emit(); }
  pause() {
    if (!this.playing) return; this.playing = false; this.goal = 0; this._toSystem(); this._emit();
    // 先收音再停，免得“啪”一声；这期间又按了播放就不停了
    clearTimeout(this.stopT); this.stopT = setTimeout(() => { if (!this.playing) for (const t of this.tracks) { t.want = false; t.el.pause(); if (!t.bad) this._jump(t, this.pos); } }, 70); this._ramp();
  }
  toggle() { this.playing ? this.pause() : this.play(); }
  /** 跳到 T 秒。拖动进度条时可以每次 pointermove 都调：声音先静下来，手停 0.15 秒后才重新响起。 */
  seek(T) {
    T = clamp(T, 0, this.total); this.pos = T; this.w = this.seekW = wall(); this.ended = false; this.stallW = 0; this.goal = 0; this.gain = 0; this._apply(); this.clock = 'system';
    clearTimeout(this.seekT); this.seekT = 0;
    if (!this.playing) { for (const t of this.tracks) if (!t.bad) { t.el.playbackRate = 1; t.el.pause(); this._jump(t, T); } return; } // 停着的时候立刻定位，接着按播放就不会再跳一次
    this.seekT = setTimeout(() => { for (const t of this.tracks) if (!t.bad) { t.el.playbackRate = 1; this._jump(t, this.pos); } if (this.playing) this._start(); }, 150);
  }
  _jump(t, T) { try { if (T < (t.el.duration || Infinity)) t.el.currentTime = Math.max(0, T); } catch { /* 元数据还没到：playing 事件里会再对一次 */ } }
  _start() {
    clearTimeout(this.stopT);
    for (const t of this.tracks) { t.want = true; if (t.bad) continue; if (Math.abs(t.el.currentTime - this.pos) > 0.05) this._jump(t, this.pos); if (this.pos < (t.el.duration || Infinity) - 0.05) this._playEl(t); }
    this.goal = 1; this._ramp();
  }
  _playEl(t) {
    const p = t.el.play(); if (!p) return;
    p.catch((e) => { if (e?.name === 'NotAllowedError') { if (!this.blocked) { this.blocked = true; this._toSystem(); this._emit(); } } else if (e?.name === 'NotSupportedError') { t.bad = true; this._emit(); } }); // AbortError 是正常的“播放被暂停打断”
  }

  // —— 音量
  setMuted(m) { this.muted = !!m; this._apply(); this._emit(); }
  setVoice(on) { this.voiceOn = !!on; this._apply(); this._emit(); }
  setVolume(v) { this.volume = clamp(v, 0, 1); this._apply(); }
  _apply() { const v = clamp(this.gain * this.volume, 0, 1); for (const t of this.tracks || []) { t.el.volume = v; t.el.muted = this.muted || (t === this.voice && !this.voiceOn); } }
  _fade(w) { const k = Math.min(0.1, w - (this.fw ?? w)); this.fw = w; if (this.gain === this.goal) return; this.gain = this.goal > this.gain ? Math.min(this.goal, this.gain + k / 0.09) : Math.max(this.goal, this.gain - k / 0.05); this._apply(); }
  /** 暂停后 now() 可能不再被调用，淡变自己跑完 */
  _ramp() { clearInterval(this.rampT); this.fw = wall(); this.rampT = setInterval(() => { this._fade(wall()); if (this.gain === this.goal) clearInterval(this.rampT); }, 12); }
  dispose() { for (const e of ['pointerup', 'keydown', 'touchend']) removeEventListener(e, this._gesture); clearInterval(this.rampT); clearTimeout(this.seekT); clearTimeout(this.stopT); for (const t of this.tracks) { t.el.pause(); t.el.removeAttribute('src'); t.el.load(); } this.tracks = []; this.playing = false; }
}
