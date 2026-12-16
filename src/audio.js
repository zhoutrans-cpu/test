// 配乐与音效：全部用 WebAudio 现场合成，不依赖任何音频文件。
// 节拍由影片时间推导，所以暂停、拖动之后仍然对得上画面。

const MIN = [0, 3, 5, 7, 10], MAJ = [0, 2, 4, 7, 9], _ = null;
const MOODS = {
  void: { bpm: 60, drone: 0.1, cut: 220, scale: MIN, oct: 2, mel: [0, _, _, _, _, _, 4, _, _, _, 2, _, _, _, _, _], vel: 0.1, decay: 2.4 },
  ridge: { bpm: 66, drone: 0.15, cut: 320, scale: MIN, oct: 0.5, mel: [0, _, _, _, _, _, _, _, 3, _, _, _, _, _, _, _], vel: 0.22, decay: 2.5, drum: [1, 0, 0, 0, 0, 0, 0.6, 0] },
  sneak: { bpm: 104, drone: 0.04, cut: 200, scale: MIN, oct: 1, mel: [0, _, 2, _, 0, _, 3, 2, 0, _, 2, _, 4, _, 3, _], vel: 0.16, decay: 0.25, block: [1, 0, 0.6, 1, 0, 0.6, 0, 0] },
  intel: { bpm: 80, drone: 0.15, cut: 280, scale: MIN, oct: 0.5, mel: [0, _, _, 0, _, _, 1, _, 0, _, _, 0, _, _, 3, _], vel: 0.22, decay: 0.9, drum: [1, 0, 0, 0, 0.7, 0, 0, 0] },
  battle: { bpm: 138, drone: 0.12, cut: 520, scale: MIN, oct: 1, mel: [0, 0, 4, 0, 3, 0, 2, 3, 0, 0, 4, 0, 5, 4, 3, 2], vel: 0.15, decay: 0.3, drum: [1, 0, 0.5, 0, 1, 0, 0.6, 0.6] },
  trapped: { bpm: 54, drone: 0.13, cut: 170, scale: MIN, oct: 2, mel: [_, _, _, _, 4, _, _, _, _, _, _, _, 3, _, _, _], vel: 0.07, decay: 2.5, drum: [0.7, 0.4, 0, 0, 0, 0, 0, 0] },
  silence: { bpm: 60, drone: 0, cut: 150 },
  comic: { bpm: 112, drone: 0.03, cut: 240, scale: MAJ, oct: 1, mel: [0, 2, 4, _, 2, 4, 5, _, 4, 2, 0, _, 2, _, 0, _], vel: 0.16, decay: 0.22, block: [1, 0, 0, 0.6, 0, 0.8, 0, 0] },
  chase: { bpm: 152, drone: 0.13, cut: 620, scale: MIN, oct: 1, mel: [0, 2, 4, 5, 4, 2, 4, 5, 7, 5, 4, 2, 4, 5, 7, 9], vel: 0.14, decay: 0.25, drum: [1, 0.5, 0, 0.6, 1, 0, 0.6, 0.4] },
  grief: { bpm: 52, drone: 0.08, cut: 240, scale: MIN, oct: 2, erhu: [7, _, _, _, 5, _, 4, _, 2, _, _, _, 4, _, 2, _], vel: 0.13 },
  rise: { bpm: 96, drone: 0.1, cut: 400, scale: MAJ, oct: 1, mel: [0, 2, 4, 5, 7, 9, 10, 12, 14, 15, 17, 19, 20, 22, 24, 25], vel: 0.14, decay: 0.8 },
  lingshan: { bpm: 60, drone: 0.12, cut: 520, major: true, scale: MAJ, oct: 2, mel: [_, _, 5, _, _, _, 7, _, _, _, 4, _, _, _, 2, _], vel: 0.1, decay: 2.2, bell: [1, 0, 0, 0, 0, 0, 0, 0, 0.6, 0, 0, 0, 0, 0, 0, 0] },
  heaven: { bpm: 72, drone: 0.1, cut: 460, major: true, scale: MAJ, oct: 1, mel: [0, _, 2, _, 4, _, _, _, 7, _, 5, _, 4, _, _, _], mel2: [4, _, 5, _, 7, _, _, _, 9, _, 7, _, 5, _, _, _], vel: 0.13, decay: 1.6, drum: [1, 0, 0, 0, 0.5, 0, 0, 0], bell: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  sea: { bpm: 66, drone: 0.11, cut: 260, scale: MIN, oct: 2, mel: [0, _, _, 2, _, _, 4, _, _, 3, _, _, 2, _, _, _], vel: 0.1, decay: 2.2 },
  home: { bpm: 84, drone: 0.07, cut: 320, major: true, scale: MAJ, oct: 2, mel: [4, _, 5, 4, 2, _, 0, _, 2, _, 4, 2, 0, _, _, _], mel2: [4, _, 5, 7, 9, _, 7, _, 5, _, 4, 2, 4, _, _, _], vel: 0.15, decay: 1.4, drum: [0.5, 0, 0, 0, 0, 0, 0.3, 0] },
};
const D3 = 146.83;
const freq = (m, d) => D3 * m.oct * Math.pow(2, (m.scale[((d % 5) + 5) % 5] + 12 * Math.floor(d / 5)) / 12);

export class Sound {
  constructor(moodAt) { this.moodAt = moodAt; this.ctx = null; this.muted = false; this.nextT = null; this.lastT = 0; }

  start() {
    if (this.ctx) { this.ctx.resume?.(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = (this.ctx = new AC());
    this.master = ctx.createGain(); this.master.gain.value = this.muted ? 0 : 0.85;
    const comp = ctx.createDynamicsCompressor();
    this.master.connect(comp); comp.connect(ctx.destination);
    const len = ctx.sampleRate * 3, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.8); }
    const rev = ctx.createConvolver(); rev.buffer = ir;
    const rg = ctx.createGain(); rg.gain.value = 0.42; rev.connect(rg); rg.connect(this.master);
    this.bus = ctx.createGain(); this.bus.connect(this.master); this.bus.connect(rev);
    const nb = (this.noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)), nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    // 长音铺底
    this.droneG = ctx.createGain(); this.droneG.gain.value = 0;
    this.droneF = ctx.createBiquadFilter(); this.droneF.type = 'lowpass'; this.droneF.frequency.value = 200; this.droneF.Q.value = 1.2;
    this.droneF.connect(this.droneG); this.droneG.connect(this.bus);
    const osc = (type, f, g) => { const o = ctx.createOscillator(), gg = ctx.createGain(); o.type = type; o.frequency.value = f; gg.gain.value = g; o.connect(gg); gg.connect(this.droneF); o.start(); return gg; };
    osc('sawtooth', 73.42, 0.5); osc('sawtooth', 73.42 * 1.006, 0.5); osc('sine', 36.71, 0.9); osc('sawtooth', 110, 0.22);
    this.third = osc('sine', 185.0, 0); // 大三度，只在灵山和尾声出现
  }

  setMuted(m) { this.muted = m; if (this.ctx) this.master.gain.setTargetAtTime(m ? 0 : 0.85, this.ctx.currentTime, 0.05); }

  tick(T, playing) {
    const ctx = this.ctx; if (!ctx) return;
    const now = ctx.currentTime, mood = MOODS[this.moodAt(T)] || MOODS.void;
    this.droneG.gain.setTargetAtTime(playing ? mood.drone : 0, now, 0.5);
    this.droneF.frequency.setTargetAtTime(mood.cut, now, 0.6);
    this.third.gain.setTargetAtTime(mood.major ? 0.35 : 0, now, 0.8);
    if (!playing) { this.nextT = null; return; }
    if (this.nextT == null || Math.abs(T - this.lastT) > 0.5) this.nextT = T;
    this.lastT = T;
    let guard = 0;
    while (this.nextT < T + 0.14 && guard++ < 8) {
      const m = MOODS[this.moodAt(this.nextT)] || MOODS.void, step = 30 / m.bpm;
      const n = Math.ceil(this.nextT / step - 1e-6), at = n * step;
      if (at < T + 0.14) this.step(m, n, now + Math.max(0, at - T));
      this.nextT = at + step * 0.999;
    }
  }

  step(m, n, when) {
    const i8 = n % 8, i16 = n % 16;
    if (m.drum && m.drum[i8]) this.drum(when, m.drum[i8]);
    if (m.block && m.block[i8]) this.block(when, m.block[i8]);
    if (m.bell && m.bell[i16]) this.bell(when, m.bell[i16] * 0.2, 293.66 * (n % 32 < 16 ? 1 : 1.5));
    const mel = m.mel2 && n % 32 >= 16 ? m.mel2 : m.mel;
    if (mel && mel[i16] != null) this.pluck(freq(m, mel[i16]), when, m.vel, m.decay);
    if (m.erhu && m.erhu[i16] != null) this.erhu(freq(m, m.erhu[i16]), when, (30 / m.bpm) * 2.6, m.vel);
  }

  env(g, when, peak, attack, decay) {
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), when + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, when + attack + decay);
  }
  src(when) { const s = this.ctx.createBufferSource(); s.buffer = this.noise; s.loop = true; s.start(when, Math.random()); return s; }

  pluck(f, when, vel = 0.15, decay = 1) {
    const ctx = this.ctx, g = ctx.createGain(), o = ctx.createOscillator(), o2 = ctx.createOscillator(), g2 = ctx.createGain();
    o.type = 'triangle'; o2.type = 'sine'; g2.gain.value = 0.3;
    o.frequency.setValueAtTime(f * 1.025, when); o.frequency.exponentialRampToValueAtTime(f, when + 0.05);
    o2.frequency.value = f * 2;
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(this.bus);
    this.env(g, when, vel, 0.004, decay);
    o.start(when); o2.start(when); o.stop(when + decay + 0.1); o2.stop(when + decay + 0.1);
  }
  erhu(f, when, dur, vel = 0.12) {
    const ctx = this.ctx, o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 0.97, when); o.frequency.linearRampToValueAtTime(f, when + 0.12);
    lp.type = 'lowpass'; lp.frequency.value = 1700; lp.Q.value = 2;
    lfo.frequency.value = 5.6; lg.gain.setValueAtTime(0, when); lg.gain.linearRampToValueAtTime(f * 0.012, when + 0.4);
    lfo.connect(lg); lg.connect(o.frequency);
    o.connect(lp); lp.connect(g); g.connect(this.bus);
    g.gain.setValueAtTime(0.0001, when); g.gain.linearRampToValueAtTime(vel, when + 0.16);
    g.gain.setValueAtTime(vel, when + dur - 0.25); g.gain.linearRampToValueAtTime(0.0001, when + dur);
    o.start(when); lfo.start(when); o.stop(when + dur + 0.05); lfo.stop(when + dur + 0.05);
  }
  drum(when, vel = 1) {
    const ctx = this.ctx, o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(120, when); o.frequency.exponentialRampToValueAtTime(44, when + 0.2);
    o.connect(g); g.connect(this.bus); this.env(g, when, 0.5 * vel, 0.004, 0.42);
    o.start(when); o.stop(when + 0.6);
    const s = this.src(when), f = ctx.createBiquadFilter(), ng = ctx.createGain();
    f.type = 'lowpass'; f.frequency.value = 900; s.connect(f); f.connect(ng); ng.connect(this.bus);
    this.env(ng, when, 0.16 * vel, 0.002, 0.07); s.stop(when + 0.15);
  }
  block(when, vel = 1, f0 = 1150) {
    const ctx = this.ctx, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = f0; o.connect(g); g.connect(this.bus);
    this.env(g, when, 0.22 * vel, 0.001, 0.07); o.start(when); o.stop(when + 0.12);
    const s = this.src(when), f = ctx.createBiquadFilter(), ng = ctx.createGain();
    f.type = 'bandpass'; f.frequency.value = f0 * 1.6; f.Q.value = 6; s.connect(f); f.connect(ng); ng.connect(this.bus);
    this.env(ng, when, 0.3 * vel, 0.001, 0.035); s.stop(when + 0.08);
  }
  bell(when, vel = 0.2, f = 293.66) {
    const ctx = this.ctx;
    [[1, 1, 4.5], [2.76, 0.5, 3], [5.4, 0.25, 1.8], [8.93, 0.12, 1.0]].forEach(([r, a, d]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = f * r; o.connect(g); g.connect(this.bus);
      this.env(g, when, vel * a, 0.005, d); o.start(when); o.stop(when + d + 0.1);
    });
  }
  sweep(when, dur, f0, f1, vel, q = 1.5, type = 'bandpass') {
    const ctx = this.ctx, s = this.src(when), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, when); f.frequency.exponentialRampToValueAtTime(f1, when + dur);
    s.connect(f); f.connect(g); g.connect(this.bus);
    g.gain.setValueAtTime(0.0001, when); g.gain.linearRampToValueAtTime(vel, when + dur * 0.35); g.gain.linearRampToValueAtTime(0.0001, when + dur);
    s.stop(when + dur + 0.05);
  }
  tone(when, dur, type, f0, f1, vel, tremolo = 0) {
    const ctx = this.ctx, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, when); o.frequency.exponentialRampToValueAtTime(f1, when + dur);
    o.connect(g); g.connect(this.bus);
    g.gain.setValueAtTime(0.0001, when); g.gain.linearRampToValueAtTime(vel, when + Math.min(0.1, dur * 0.3)); g.gain.linearRampToValueAtTime(0.0001, when + dur);
    if (tremolo) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = tremolo; lg.gain.value = vel * 0.6; l.connect(lg); lg.connect(g.gain); l.start(when); l.stop(when + dur); }
    o.start(when); o.stop(when + dur + 0.05);
  }

  sfx(name) {
    const ctx = this.ctx; if (!ctx || this.muted) return;
    const t = ctx.currentTime + 0.02;
    switch (name) {
      case 'whoosh': this.sweep(t, 1.1, 300, 3200, 0.3); break;
      case 'boom': this.sweep(t, 1.4, 500, 60, 0.6, 0.7, 'lowpass'); this.tone(t, 1.2, 'sine', 70, 28, 0.6); break;
      case 'bell': this.bell(t, 0.3, 220); break;
      case 'shimmer': [0, 2, 4, 5, 7, 9].forEach((d, i) => this.pluck(587.33 * Math.pow(2, MAJ[d % 5] / 12 + Math.floor(d / 5)), t + i * 0.055, 0.09, 1.2)); break;
      case 'zap': this.sweep(t, 0.3, 6000, 900, 0.3, 4); this.tone(t, 0.35, 'square', 1800, 200, 0.06); break;
      case 'roar': this.tone(t, 1.8, 'sawtooth', 95, 48, 0.3, 23); this.sweep(t, 1.8, 700, 180, 0.35, 0.8, 'lowpass'); break;
      case 'beam': this.tone(t, 1.6, 'sine', 300, 900, 0.14, 14); break;
      case 'fire': this.sweep(t, 1.8, 900, 2600, 0.22, 0.8); break;
      case 'drill': this.tone(t, 2.0, 'sawtooth', 380, 520, 0.07, 38); break;
      case 'gong': this.bell(t, 0.5, 98); this.tone(t, 2.2, 'sine', 98, 92, 0.25); break;
      case 'thunder': this.sweep(t, 0.12, 5000, 900, 0.5, 0.7); this.sweep(t + 0.05, 1.8, 420, 50, 0.6, 0.6, 'lowpass'); break;
      case 'clang': this.block(t, 1.2, 1900); this.bell(t, 0.12, 1244); break;
      case 'bonk': this.block(t, 1.4, 820); this.drum(t, 0.7); break;
    }
  }
}
