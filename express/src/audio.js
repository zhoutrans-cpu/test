// 声音：全部用 WebAudio 现场合成，不带任何音频文件。
// 底下一层很轻的五声拨弦（四程各一段），上面是发射、筋斗、签收这些动作的声效。

const _ = null;
const MAJ = [0, 2, 4, 7, 9], MIN = [0, 3, 5, 7, 10];
const MOODS = [
  { bpm: 66, scale: MAJ, oct: 2, vel: 0.085, decay: 1.7, drone: 0.05, cut: 300,
    mel: [0, _, _, 2, _, _, 4, _, _, 2, _, _, 1, _, _, _], mel2: [0, _, _, 2, _, _, 4, _, 5, _, 4, _, 2, _, _, _] },
  { bpm: 60, scale: MAJ, oct: 2, vel: 0.08, decay: 2.1, drone: 0.06, cut: 260,
    mel: [4, _, _, _, 2, _, _, 1, _, _, 0, _, _, _, _, _], mel2: [4, _, _, _, 5, _, _, 4, _, _, 2, _, _, 1, _, _] },
  { bpm: 76, scale: MIN, oct: 1, vel: 0.1, decay: 0.9, drone: 0.08, cut: 240,
    mel: [0, _, 0, _, _, 2, _, _, 3, _, 2, _, _, 0, _, _], mel2: [0, _, 0, _, _, 2, _, _, 4, _, 3, _, 2, _, _, _] },
  { bpm: 56, scale: MAJ, oct: 2, vel: 0.085, decay: 2.4, drone: 0.07, cut: 420, bell: true,
    mel: [_, _, 5, _, _, _, 7, _, _, _, 4, _, _, _, 2, _], mel2: [_, _, 5, _, _, _, 7, _, _, _, 9, _, _, _, 7, _] },
];
const D3 = 146.83;
const hz = (scale, d, oct) => D3 * oct * Math.pow(2, (scale[((d % 5) + 5) % 5] + 12 * Math.floor(d / 5)) / 12);
const N = (d, oct = 2) => hz(MAJ, d, oct);

export class Sound {
  constructor() { this.ctx = null; this.muted = false; this.mood = 0; this.flying = false; this.nextT = 0; this.beat = 0; this.lastTick = -1; }

  /** 必须由一次点击或按键触发。 */
  start() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    let ctx;
    try { ctx = this.ctx = new AC(); } catch (e) { this.ctx = null; return; }
    this.master = ctx.createGain(); this.master.gain.value = this.muted ? 0 : 0.8;
    const comp = ctx.createDynamicsCompressor();
    this.master.connect(comp); comp.connect(ctx.destination);
    const len = Math.floor(ctx.sampleRate * 2.4), ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    const rev = ctx.createConvolver(); rev.buffer = ir;
    const rg = ctx.createGain(); rg.gain.value = 0.34; rev.connect(rg); rg.connect(this.master);
    this.bus = ctx.createGain(); this.bus.connect(this.master); this.bus.connect(rev);
    const nb = (this.noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)), nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    // 长音铺底
    this.droneG = ctx.createGain(); this.droneG.gain.value = 0;
    this.droneF = ctx.createBiquadFilter(); this.droneF.type = 'lowpass'; this.droneF.frequency.value = 260; this.droneF.Q.value = 1;
    this.droneF.connect(this.droneG); this.droneG.connect(this.bus);
    for (const [type, f, g] of [['sawtooth', 73.42, 0.4], ['sawtooth', 73.42 * 1.005, 0.4], ['sine', 36.71, 0.8], ['sine', 110, 0.25]]) {
      const o = ctx.createOscillator(), gg = ctx.createGain(); o.type = type; o.frequency.value = f; gg.gain.value = g; o.connect(gg); gg.connect(this.droneF); o.start();
    }
    this.nextT = ctx.currentTime + 0.3;
  }

  setMuted(m) { this.muted = m; if (this.ctx) this.master.gain.setTargetAtTime(m ? 0 : 0.8, this.ctx.currentTime, 0.04); }
  get on() { return !!this.ctx && !this.muted && this.ctx.state === 'running'; }

  /** 每帧调一次：把接下来两百毫秒内的拨弦排上。 */
  tick() {
    const ctx = this.ctx; if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime, m = MOODS[this.mood] || MOODS[0], step = 30 / m.bpm;
    this.droneG.gain.setTargetAtTime(m.drone, now, 0.8); this.droneF.frequency.setTargetAtTime(m.cut, now, 0.8);
    if (this.nextT < now - 0.5) this.nextT = now + 0.05;
    let guard = 0;
    while (this.nextT < now + 0.2 && guard++ < 6) {
      const i = this.beat % 16, mel = this.beat % 32 >= 16 ? m.mel2 : m.mel;
      if (mel[i] != null) this.pluck(hz(m.scale, mel[i], m.oct), this.nextT, m.vel, m.decay);
      if (m.bell && i === 0) this.bell(hz(m.scale, 0, 2), this.nextT, 0.05);
      if (this.flying && (i % 8 === 0 || i % 8 === 5)) this.drum(this.nextT, 0.32);
      this.nextT += step; this.beat++;
    }
  }

  env(g, when, peak, attack, decay) {
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), when + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, when + attack + decay);
  }
  pluck(f, when, vel = 0.12, decay = 1) {
    const ctx = this.ctx, g = ctx.createGain(), o = ctx.createOscillator(), o2 = ctx.createOscillator(), g2 = ctx.createGain();
    o.type = 'triangle'; o2.type = 'sine'; g2.gain.value = 0.3;
    o.frequency.setValueAtTime(f * 1.025, when); o.frequency.exponentialRampToValueAtTime(f, when + 0.05);
    o2.frequency.value = f * 2;
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(this.bus);
    this.env(g, when, vel, 0.004, decay);
    o.start(when); o2.start(when); o.stop(when + decay + 0.1); o2.stop(when + decay + 0.1);
  }
  bell(f, when, vel = 0.1) {
    const ctx = this.ctx;
    for (const [k, v, d] of [[1, 1, 2.6], [2.76, 0.4, 1.6], [5.4, 0.18, 0.9]]) {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f * k;
      o.connect(g); g.connect(this.bus); this.env(g, when, vel * v, 0.003, d); o.start(when); o.stop(when + d + 0.1);
    }
  }
  drum(when, vel = 1) {
    const ctx = this.ctx, o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(118, when); o.frequency.exponentialRampToValueAtTime(42, when + 0.2);
    o.connect(g); g.connect(this.bus); this.env(g, when, 0.5 * vel, 0.004, 0.4);
    o.start(when); o.stop(when + 0.6);
  }
  block(when, vel = 1, f0 = 1150) {
    const ctx = this.ctx, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = f0; o.connect(g); g.connect(this.bus);
    this.env(g, when, 0.2 * vel, 0.001, 0.07); o.start(when); o.stop(when + 0.12);
  }
  /** 一阵带通噪声，中心频率从 f0 扫到 f1。 */
  whoosh(when, dur, f0, f1, vel = 0.2, q = 1.4) {
    const ctx = this.ctx, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = this.noiseBuf; s.loop = true; f.type = 'bandpass'; f.Q.value = q;
    f.frequency.setValueAtTime(f0, when); f.frequency.exponentialRampToValueAtTime(f1, when + dur);
    s.connect(f); f.connect(g); g.connect(this.bus);
    this.env(g, when, vel, dur * 0.25, dur * 0.75);
    s.start(when, Math.random()); s.stop(when + dur + 0.05);
  }
  glide(when, dur, f0, f1, vel = 0.1, type = 'sine') {
    const ctx = this.ctx, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, when); o.frequency.exponentialRampToValueAtTime(f1, when + dur);
    o.connect(g); g.connect(this.bus); this.env(g, when, vel, 0.01, dur); o.start(when); o.stop(when + dur + 0.1);
  }

  // ── 动作的声效 ──
  /** 拉皮筋：每过一格力度响一下，越满越高。 */
  ratchet(frac) {
    const k = Math.floor(frac * 12);
    if (k === this.lastTick) return;
    this.lastTick = k;
    if (this.on && k > 0) this.block(this.ctx.currentTime, 0.28, 620 + k * 70);
  }
  launch(p) { if (!this.on) return; const t = this.ctx.currentTime; this.whoosh(t, 0.42, 320, 2300, 0.16 + 0.16 * p); this.drum(t, 0.6 + 0.5 * p); this.pluck(N(0), t, 0.16, 1.2); }
  flip(p) { if (!this.on) return; const t = this.ctx.currentTime; this.whoosh(t, 0.26, 700, 2800, 0.12 + 0.12 * p); this.block(t, 0.9); this.pluck(N(3), t + 0.02, 0.13, 0.8); }
  still() { if (this.on) this.glide(this.ctx.currentTime, 0.16, 1320, 700, 0.06); }
  pick() { if (!this.on) return; const t = this.ctx.currentTime; this.pluck(N(2, 4), t, 0.14, 0.6); this.pluck(N(4, 4), t + 0.09, 0.14, 0.9); }
  gate() { if (!this.on) return; const t = this.ctx.currentTime; this.whoosh(t, 0.36, 2600, 320, 0.16, 3); this.glide(t, 0.3, 900, 230, 0.07); }
  crash() { if (!this.on) return; const t = this.ctx.currentTime; this.drum(t, 1.1); this.whoosh(t, 0.3, 500, 120, 0.3, 0.7); }
  lost() { if (!this.on) return; const t = this.ctx.currentTime; this.pluck(N(2), t, 0.13, 1.4); this.pluck(N(0), t + 0.22, 0.13, 1.8); }
  empty() { if (!this.on) return; const t = this.ctx.currentTime; this.glide(t, 0.7, 420, 105, 0.1, 'triangle'); this.whoosh(t, 0.7, 900, 200, 0.07); }
  deliver() {
    if (!this.on) return; const t = this.ctx.currentTime;
    this.bell(N(0, 4), t, 0.13);
    for (let i = 0; i < 5; i++) this.pluck(N(i, 2), t + 0.05 + i * 0.075, 0.13, 1.3);
  }
  stamp() { if (!this.on) return; const t = this.ctx.currentTime; this.glide(t, 0.12, 160, 48, 0.55); this.whoosh(t, 0.06, 1800, 600, 0.2, 0.8); }
  peach(i) { if (!this.on) return; const t = this.ctx.currentTime; this.pluck(N(i * 2, 4), t, 0.16, 1); if (i === 2) this.bell(N(5, 4), t + 0.05, 0.09); }
  ui() { if (this.on) this.block(this.ctx.currentTime, 0.4, 900); }
}
