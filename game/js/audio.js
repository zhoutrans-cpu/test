'use strict';
/* 锣鼓班子：配乐和音效全部用 WebAudio 现场合成，没有任何音频文件。
   配乐分层：鼓一直在；妖越多，琵琶越急；魔头出场换调，加锣、加唢呐；打完只剩一把二胡。 */
const Sound = (() => {
  const MIN = [0, 3, 5, 7, 10], D3 = 146.83, _ = null;
  const note = (d, oct = 1, sc = MIN) => D3 * oct * 2 ** ((sc[((d % 5) + 5) % 5] + 12 * Math.floor(d / 5)) / 12);
  let ctx = null, master, bus, music, noise, comp, muted = false, vol = 0.9, playing = false, step = 0, nextT = 0, mood = 'title', heat = 0, tense = 0;

  /** 必须由一次点击或按键触发，浏览器才许出声 */
  function start() {
    if (ctx) { if (ctx.state !== 'running') ctx.resume().catch(() => {}); return; } // iPhone 切出去再回来，状态是 interrupted
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { ctx = new AC({ latencyHint: 'interactive' }); } catch { return; }
    master = ctx.createGain(); master.gain.value = muted ? 0 : vol; comp = ctx.createDynamicsCompressor(); comp.threshold.value = -20; comp.knee.value = 16; comp.ratio.value = 6; comp.attack.value = 0.003; comp.release.value = 0.16;
    // 收一点低音、提一点高音（手机喇叭放不出低音），压一压，最后软限幅，几百只妖怪一起响也不会爆
    const eq = (type, f, g, q = 0.8) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.gain.value = g; b.Q.value = q; return b; }, trim = ctx.createGain(), clip = ctx.createWaveShaper(), cv = new Float32Array(2049);
    for (let i = 0; i < 2049; i++) { const u = (i / 1024 - 1) * 2, a = Math.abs(u); cv[i] = Math.sign(u) * (a < 0.65 ? a : 0.65 + 0.32 * Math.tanh((a - 0.65) / 0.32)); } clip.curve = cv; trim.gain.value = 0.45;
    [master, eq('lowshelf', 170, -7), eq('peaking', 1700, 3), eq('highshelf', 3600, 6), comp, trim, clip, ctx.destination].reduce((a, b) => (a.connect(b), b));
    const n = ctx.sampleRate * 1.8 | 0, ir = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; }
    const rev = ctx.createConvolver(), rg = ctx.createGain(); rev.buffer = ir; rg.gain.value = 0.26; rev.connect(rg); rg.connect(master); bus = ctx.createGain(); bus.connect(master); bus.connect(rev); music = ctx.createGain(); music.gain.value = 0.9; music.connect(master); music.connect(rev);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    nextT = ctx.currentTime + 0.08; step = 0; playing = true;
  }
  const mute = (m) => { muted = m; if (ctx) master.gain.setTargetAtTime(m ? 0 : vol, ctx.currentTime, 0.04); };

  // ───────── 家伙什 ─────────
  function env(when, peak, attack, decay, out) { const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, when); g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), when + attack); g.gain.exponentialRampToValueAtTime(0.0001, when + attack + decay); g.connect(out); return g; }
  function osc(type, f, when, dur, to) { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, when); o.connect(to); o.start(when); o.stop(when + dur); return o; }
  function hiss(when, dur, type, f0, f1, q, peak, attack, out) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(); s.buffer = noise; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, when); if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, when + dur); s.connect(f); f.connect(env(when, peak, attack, dur, out)); s.start(when, Math.random() * 0.9); s.stop(when + dur + attack + 0.05); }
  function tone(when, dur, type, f0, f1, peak, attack = 0.008, out = bus) { const o = osc(type, f0, when, dur + attack + 0.05, env(when, peak, attack, dur, out)); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, when + dur); return o; }
  const drum = (t, v = 1, f = 118, out = bus) => { tone(t, 0.34, 'sine', f, f * 0.37, 0.62 * v, 0.003, out); hiss(t, 0.06, 'lowpass', 1100, 500, 0.7, 0.26 * v, 0.002, out); };
  const block = (t, v = 1, f = 1150, out = bus) => { tone(t, 0.06, 'sine', f, f * 0.96, 0.3 * v, 0.001, out); hiss(t, 0.03, 'bandpass', f * 1.7, f * 1.7, 6, 0.5 * v, 0.001, out); };
  /** 小锣、大锣、铙钹：一把不和谐的泛音，音高会往上或往下滑 */
  function gong(t, v, f, len, bend = 1.05, out = bus) { for (const [r, a, d] of [[1, 1, 1], [1.47, 0.7, 0.8], [2.09, 0.55, 0.62], [2.76, 0.4, 0.44], [3.9, 0.25, 0.28]]) { const o = osc(r > 2 ? 'square' : 'triangle', f * r, t, len * d + 0.1, env(t, v * a * (r > 2 ? 0.12 : 0.4), 0.004, len * d, out)); o.frequency.exponentialRampToValueAtTime(f * r * bend, t + len * d * 0.5); } hiss(t, 0.1, 'highpass', 3200, 3200, 0.5, 0.16 * v, 0.002, out); }
  const cymbal = (t, v = 1, len = 0.16, out = bus) => { hiss(t, len, 'highpass', 5200, 4200, 0.8, 0.3 * v, 0.001, out); hiss(t, len * 0.6, 'bandpass', 2700, 2500, 3, 0.24 * v, 0.001, out); };
  const bell = (t, v = 0.2, f = 293.66, len = 3) => { for (const [r, a, d] of [[1, 1, 1], [2.76, 0.5, 0.6], [5.4, 0.25, 0.36]]) tone(t, len * d, 'sine', f * r, f * r, v * a, 0.004); };
  function pluck(f, t, v, len, out = music) { const g = env(t, v, 0.003, len, out), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(5200, t); lp.frequency.exponentialRampToValueAtTime(700, t + len); lp.connect(g); const o = osc('sawtooth', f * 1.018, t, len + 0.05, lp); o.frequency.exponentialRampToValueAtTime(f, t + 0.03); osc('triangle', f * 2, t, len + 0.05, lp); }
  function bow(f, t, dur, v, reed = false, out = music) { // 二胡；reed 时更尖，当唢呐用
    const g = ctx.createGain(), lp = ctx.createBiquadFilter(), o = ctx.createOscillator(), l = ctx.createOscillator(), lg = ctx.createGain();
    o.type = reed ? 'square' : 'sawtooth'; o.frequency.setValueAtTime(f * (reed ? 0.94 : 0.97), t); o.frequency.linearRampToValueAtTime(f, t + 0.07); lp.type = reed ? 'bandpass' : 'lowpass'; lp.frequency.value = reed ? 1500 : 1800; lp.Q.value = reed ? 0.9 : 1.6;
    l.frequency.value = 6; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.013, t + dur * 0.6); l.connect(lg); lg.connect(o.frequency); o.connect(lp); lp.connect(g); g.connect(out);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.06); g.gain.setValueAtTime(v, t + dur * 0.75); g.gain.linearRampToValueAtTime(0.0001, t + dur); o.start(t); l.start(t); o.stop(t + dur + 0.02); l.stop(t + dur + 0.02);
  }

  // ───────── 曲子 ───────── 每行十六个十六分音符，数字是五声音阶的第几个音
  const RIFF = [[0, _, 0, 2, _, 0, 3, _, 0, _, 0, 4, 3, _, 2, _], [0, _, 0, 2, _, 0, 5, _, 4, _, 3, 4, 2, _, 0, _], [2, _, 2, 4, _, 2, 5, _, 4, 5, 4, 3, 2, _, 3, _], [0, 0, 3, 0, 4, 0, 3, 0, 5, 0, 4, 3, 2, 3, 2, -1]];
  const HOT = [0, 5, 3, 5, 4, 5, 3, 5, 2, 5, 3, 5, 4, 3, 2, 3], LEAD = [7, _, _, 5, 7, _, 8, _, 9, _, 8, 7, 5, _, _, _, 5, _, _, 4, 5, _, 7, _, 8, _, 7, 5, 4, _, _, _];
  const BASS = [0, _, _, 0, _, _, 0, _, -2, _, _, -2, _, _, -1, _], SOFT = [5, _, _, _, 7, _, _, _, 8, _, 7, _, 5, _, _, _, 4, _, _, _, 5, _, _, 4, 2, _, _, _, _, _, _, _];
  const BPM = { title: 84, fight: 134, boss: 150, last: 156, calm: 66 };
  function beat(t) {
    const s = step % 16, bar = Math.floor(step / 16), len = 15 / BPM[mood], acc = s % 4 === 0;
    if (mood === 'title') { if (s === 0) drum(t, 0.5, 92, music); if (s === 10) drum(t, 0.3, 92, music); if (s % 8 === 4) block(t, 0.2, 940, music); const m = RIFF[bar % 3][s]; if (m !== _ && s % 2 === 0) pluck(note(m, 1), t, 0.1, 0.9); if (bar % 4 === 3 && s === 0) bow(note(4, 2), t, len * 14, 0.035); return; }
    if (mood === 'calm') { const m = SOFT[step % 32]; if (m !== _) bow(note(m, 1), t, len * 5, 0.09); if (s === 0) pluck(note(bar % 2 ? -2 : 0, 0.5), t, 0.14, 2.6); if (s === 8) pluck(note(2, 1), t, 0.07, 1.8); return; }
    const boss = mood !== 'fight', h = boss ? 1 : heat;
    if (s === 0 || s === 6 || s === 8 || (h > 0.5 && s === 14) || (boss && s === 11)) drum(t, s === 0 ? 0.62 : 0.44, 104, music);
    if (s === 4 || s === 12) { drum(t, 0.26, 190, music); hiss(t, 0.09, 'bandpass', 1900, 1500, 1.2, 0.18, 0.002, music); }
    if (s % 2 === 0 || h > 0.7) block(t, acc ? 0.17 : 0.08, 1500, music); if (h > 0.35 && s % 4 === 2) cymbal(t, 0.16, 0.05, music);
    const b = BASS[s]; if (b !== _) tone(t, 0.16, 'triangle', note(b, 0.5), note(b, 0.5) * 0.995, 0.3, 0.004, music);
    const up = boss ? 1 : 0, m = RIFF[(bar + (h > 0.6 ? 1 : 0)) % (h > 0.3 ? 4 : 2)][s]; if (m !== _) pluck(note(m + up, 1), t, 0.13 + h * 0.03, 0.22);
    if (h > 0.62 && (s % 2 || boss)) pluck(note(HOT[s] + up, 2), t, 0.045 + tense * 0.02, 0.13);
    if (boss && bar % 4 > 1) { const q = LEAD[(bar % 2) * 16 + s]; if (q !== _) bow(note(q + up, 1), t, len * 2.6, 0.075, true); }
    if (s === 0 && bar % 4 === 0) { cymbal(t, 0.4, 0.4, music); if (boss) gong(t, 0.2, 196, 1.3, 0.9, music); }
  }
  /** 每帧叫一次：提前排好一小段；dt 之外的卡顿不会让它追着补拍子 */
  function tick() {
    if (!ctx || !playing || ctx.state !== 'running') return; const now = ctx.currentTime; if (nextT < now - 0.25) nextT = now + 0.05;
    while (nextT < now + 0.13) { if (!muted) beat(nextT); nextT += 15 / BPM[mood]; step++; }
  }
  function setMood(m) { if (m === mood) return; mood = m; step = 0; if (ctx) { nextT = Math.max(nextT, ctx.currentTime + 0.05); music.gain.setTargetAtTime(m === 'calm' ? 1.05 : 0.9, ctx.currentTime, 0.3); } }

  // ───────── 音效 ───────── 每种都限流：一棒打掉一百只，也只响该响的那几声
  const lastAt = {}, GAP = { swing: 0.07, bark: 0.22, fan: 0.12, thunder: 0.12, slam: 0.08, hurt: 0.12, screech: 0.2, dive: 0.1, wood: 0.055, pop: 0.045, hit: 0.05 };
  let combo = 0, comboT = 0;
  const FXS = {
    swing: (t, v) => { hiss(t, 0.17, 'bandpass', 420, 2300, 1.1, 0.42 * v, 0.03, bus); tone(t, 0.12, 'triangle', 130, 74, 0.16 * v); },
    pop: (t, v) => { hiss(t, 0.05, 'bandpass', 700 + Math.random() * 900, 380, 1.4, 0.34 * v, 0.001, bus); tone(t, 0.07, 'square', 210 + Math.random() * 90, 80, 0.06 * v); },
    hit: (t, v) => hiss(t, 0.04, 'bandpass', 1500, 700, 1.4, 0.2 * v, 0.001, bus),
    /** 木鱼：连着捡功德，音越来越高 */
    wood: (t) => { if (t - comboT > 0.7) combo = 0; comboT = t; block(t, 0.42, 520 * 2 ** (Math.min(14, combo++) / 24)); },
    big: (t, v) => { drum(t, 1.1 * v, 96); cymbal(t, 0.7 * v, 0.3); hiss(t, 0.35, 'lowpass', 1600, 160, 0.6, 0.5 * v, 0.004, bus); },
    hurt: (t) => { tone(t, 0.18, 'sawtooth', 300, 110, 0.2); drum(t, 0.7, 150); }, dash: (t) => { hiss(t, 0.28, 'bandpass', 500, 4200, 0.9, 0.4, 0.05, bus); tone(t, 0.2, 'sine', 320, 760, 0.1); },
    revive: (t) => { bell(t, 0.26, 587); [0, 2, 4, 5, 7, 9].forEach((d, i) => pluck(note(d, 2), t + i * 0.05, 0.16, 0.8, bus)); gong(t, 0.5, 220, 1.4); },
    dead: (t) => { gong(t, 0.8, 110, 3, 0.7); drum(t, 1, 80); bow(note(4, 1), t + 0.5, 1.6, 0.1, false, bus); bow(note(2, 1), t + 2, 2.2, 0.09, false, bus); },
    bossdie: (t) => { drum(t, 1.2, 80); cymbal(t, 1, 0.8); tone(t, 1.3, 'sawtooth', 210, 40, 0.24); hiss(t, 1.4, 'lowpass', 2600, 90, 0.7, 0.6, 0.01, bus); }, gong: (t) => { gong(t, 1, 130, 3.4, 0.82); drum(t, 1.2, 70); hiss(t, 1.2, 'lowpass', 900, 60, 0.6, 0.7, 0.01, bus); },
    peach: (t) => [0, 2, 4, 7].forEach((d, i) => pluck(note(d, 2), t + i * 0.055, 0.17, 0.5, bus)), fish: (t) => [0, 0.09, 0.18, 0.3].forEach((d, i) => block(t + d, 0.8, 500 + i * 70)), pill: (t) => { tone(t, 0.7, 'sawtooth', 70, 300, 0.2, 0.05); gong(t + 0.12, 0.6, 180, 1.2, 1.2); drum(t + 0.5, 1.1, 76); }, mirror: (t) => { bell(t, 0.3, 1174, 1.6); hiss(t, 0.7, 'highpass', 3000, 8000, 0.7, 0.3, 0.02, bus); },
    beam: (t) => { tone(t, 0.7, 'sawtooth', 180, 720, 0.09, 0.02); tone(t, 0.7, 'sine', 900, 1500, 0.08, 0.02); }, freeze: (t) => { bell(t, 0.24, 880, 1.2); hiss(t, 0.3, 'highpass', 6000, 2500, 0.8, 0.22, 0.004, bus); block(t, 0.8, 700); }, fan: (t) => hiss(t, 0.5, 'bandpass', 260, 1300, 0.7, 0.6, 0.12, bus),
    thunder: (t, v) => { hiss(t, 0.05, 'highpass', 4000, 2000, 0.6, 0.5 * v, 0.001, bus); hiss(t, 0.5, 'lowpass', 1500, 110, 0.5, 0.55 * v, 0.004, bus); }, slam: (t, v) => { drum(t, 1.1 * v, 88); hiss(t, 0.3, 'lowpass', 1300, 120, 0.6, 0.5 * v, 0.003, bus); }, bark: (t, v) => { tone(t, 0.08, 'sawtooth', 520, 260, 0.16 * v); tone(t + 0.1, 0.07, 'sawtooth', 470, 240, 0.12 * v); },
    clap: (t) => [0, 0.16, 0.42].forEach((d) => { block(t + d, 0.9, 1650); block(t + d + 0.012, 0.5, 1480); }), horn: (t) => { bow(note(0, 0.5), t, 0.5, 0.17, true, bus); bow(note(2, 0.5), t + 0.42, 0.9, 0.17, true, bus); }, shatter: (t) => { hiss(t, 0.4, 'highpass', 5200, 3200, 0.6, 0.4, 0.002, bus); [0, 0.04, 0.1].forEach((d, i) => tone(t + d, 0.24, 'sine', 2100 + i * 640, 1900, 0.09)); },
    roar: (t) => { tone(t, 0.9, 'sawtooth', 120, 58, 0.34, 0.05); hiss(t, 0.95, 'lowpass', 900, 260, 1.4, 0.5, 0.06, bus); }, suck: (t) => { hiss(t, 2.8, 'bandpass', 180, 900, 1.6, 0.42, 0.5, bus); tone(t, 2.8, 'sine', 48, 78, 0.3, 0.4); }, spit: (t) => { tone(t, 0.16, 'square', 170, 70, 0.14); hiss(t, 0.14, 'bandpass', 900, 380, 1, 0.4, 0.003, bus); }, choke: (t) => [0, 0.28, 0.5].forEach((d) => { tone(t + d, 0.13, 'sawtooth', 190, 120, 0.2); hiss(t + d, 0.09, 'bandpass', 760, 500, 2, 0.3, 0.003, bus); }),
    trumpet: (t) => { bow(233, t, 0.28, 0.16, true, bus); bow(350, t + 0.2, 0.7, 0.18, true, bus); }, pull: (t) => { tone(t, 1.6, 'sine', 210, 640, 0.17, 0.1); tone(t, 1.6, 'sawtooth', 105, 160, 0.07, 0.1); }, hook: (t) => { block(t, 1, 420); tone(t, 0.6, 'square', 520, 120, 0.12); }, screech: (t, v) => { const o = tone(t, 0.42, 'sawtooth', 1500, 900, 0.1 * v, 0.02); o.detune.setValueAtTime(0, t); o.detune.linearRampToValueAtTime(300, t + 0.1); hiss(t, 0.35, 'bandpass', 3200, 2000, 3, 0.2 * v, 0.02, bus); }, bell: (t) => bell(t, 0.36, 196, 3.4), dive: (t) => hiss(t, 0.42, 'bandpass', 3000, 400, 0.9, 0.55, 0.02, bus),
    /** 京剧里角儿亮相的「四击头」 */
    entrance: (t) => { const H = (d, v, f) => { drum(t + d, v, 100); gong(t + d, v * 0.62, f, 0.5, 1.12); cymbal(t + d, v * 0.7, 0.18); }; block(t - 0.02, 0.8, 1300); H(0.12, 0.8, 330); H(0.42, 0.8, 330); H(0.62, 0.66, 300); H(0.98, 1.2, 246); gong(t + 0.98, 0.6, 123, 2.6, 0.84); },
    level: (t) => { [0, 2, 4, 5].forEach((d, i) => pluck(note(d, 2), t + i * 0.045, 0.15, 0.6, bus)); bell(t + 0.12, 0.13, 880, 1.4); }, card: (t) => { block(t, 0.5, 860); hiss(t, 0.08, 'highpass', 2600, 1800, 0.7, 0.12, 0.004, bus); }, pick: (t) => { drum(t, 0.8, 130); gong(t, 0.34, 440, 0.6, 1.08); pluck(note(7, 2), t + 0.03, 0.14, 0.7, bus); }, mark: (t) => { gong(t, 0.7, 165, 2.2, 0.88); drum(t, 0.9, 86); }, tap: (t) => block(t, 0.4, 980), win: (t) => { [0, 2, 4, 5, 7, 9, 10].forEach((d, i) => pluck(note(d, 1), t + i * 0.09, 0.15, 1.4, bus)); bell(t + 0.6, 0.24, 293.66, 4); },
  };
  function sfx(name, v = 1) { if (!ctx || muted || ctx.state !== 'running' || !FXS[name]) return; const t = ctx.currentTime + 0.004; if (t - (lastAt[name] || -9) < (GAP[name] || 0.03)) return; lastAt[name] = t; FXS[name](t, v); }

  function listen() {
    Sim.listen('sfx', sfx); Sim.listen('kill', () => sfx('pop', 0.8)); Sim.listen('hit', (x, y, d, big) => { if (big) sfx('hit'); }); Sim.listen('merit', () => sfx('wood')); Sim.listen('swing', (n) => { if (n >= 24) sfx('big', Math.min(1, 0.55 + n / 300)); }); Sim.listen('mark', () => sfx('mark'));
  }
  return { start, mute, tick, sfx, listen, mood: setMood, heat(h, t = 0) { heat = h; tense = t; }, suspend(s) { if (ctx) (s ? ctx.suspend() : ctx.resume()).catch(() => {}); }, get muted() { return muted; }, get on() { return !!ctx; } };
})();
