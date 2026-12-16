import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
// 'episode' 由 build.mjs 指到 ep1.js 或 ep2.js：同一个放映器，换一出戏
import { buildWorld, createDirector, ACTS, SHOTS, TOTAL, CAST, shotAt, scriptMarkdown } from 'episode';
import { Sound } from './audio.js';
import { ramp, win } from './util.js';

const $ = (s) => document.querySelector(s);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function boot(saved = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: false, powerPreference: 'high-performance' });
  } catch (e) {
    $('#nogl').hidden = false; $('#title').hidden = true;
    return;
  }
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.3, 30000);
  scene.add(camera);
  const W = buildWorld(scene);
  const dir = createDirector(W, camera);

  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.65, 0.5, 1.0);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  const sound = new Sound((t) => shotAt(Math.min(Math.max(t, 0), TOTAL - 0.01)).mood);

  // ── 状态 ──
  let mode = 'title', playing = false, T = 0, idleT = 0, last = performance.now(), lb = 0;
  let pr = Math.min(window.devicePixelRatio || 1, 2), slow = 0;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setPixelRatio(pr); renderer.setSize(w, h, false);
    composer.setPixelRatio(pr); composer.setSize(w, h);
    camera.aspect = w / h;
    lb = mode === 'film' ? Math.round(Math.min(h * 0.12, Math.max(h * 0.055, (h - w / 2.35) / 2))) : 0;
    document.documentElement.style.setProperty('--lb', lb + 'px');
  }
  addEventListener('resize', resize);

  function applyFov(fov) {
    const vis = innerHeight - 2 * lb, asp = innerWidth / vis;
    let half = Math.tan((fov * Math.PI) / 360);
    if (asp < 16 / 9) half = Math.min((half * (16 / 9)) / asp, 1.25); // 竖屏时保住横向取景
    camera.fov = (2 * Math.atan((half * innerHeight) / vis) * 180) / Math.PI;
    camera.updateProjectionMatrix();
  }

  // ── 界面 ──
  const dom = {
    fade: $('#fade'), flash: $('#flash'), act: $('#actcard'), place: $('#place'), intel: $('#intel'), end: $('#end'),
    line: $('#sub .line'), who: $('#sub .who'), txt: $('#sub .txt'), fill: $('.fill'), knob: $('.knob'), time: $('#time'),
    play: $('#play'), track: $('#track'), drawer: $('#drawer'), shots: $('#shots'),
    eyebrow0: $('#intel .eyebrow').textContent,
  };
  $('#runtime').textContent = `${Math.floor(TOTAL / 60)} 分 ${Math.round(TOTAL % 60)} 秒`;
  dom.track.setAttribute('aria-valuemax', Math.round(TOTAL));

  const segs = $('.segs');
  ACTS.forEach((a) => {
    const i = el('i'); i.style.flex = `${a.end - a.start} 1 0`;
    i.append(el('span', null, a.no === '序幕' || a.no === '尾声' ? a.no : `${a.no.slice(1, 2)} ${a.title}`));
    i.title = `${a.no} · ${a.title}`;
    segs.append(i);
  });

  // 剧本抽屉
  const cast = el('ul', 'cast');
  CAST.forEach(([n, d]) => { const li = el('li'); li.append(el('b', null, n), document.createTextNode('　' + d)); cast.append(li); });
  dom.shots.append(cast);
  const shotEls = {};
  ACTS.forEach((a, i) => {
    const h = el('h3'); h.append(el('small', null, a.no), document.createTextNode(a.title)); dom.shots.append(h);
    SHOTS.filter((s) => s.act === i).forEach((s) => {
      const b = el('button', 'shot'); b.type = 'button';
      const hd = el('div', 'hd'); hd.append(el('b', null, `镜 ${s.id}`), el('span', null, s.size), el('span', null, `${s.dur}″`), el('span', null, fmt(s.start)));
      b.append(hd, el('p', 'ds', s.desc));
      s.lines.forEach((l) => {
        const p = el('p', l.who ? 'ln' : 'ln narr');
        if (l.who) p.append(el('b', null, l.who + '　'), document.createTextNode(l.text)); else p.textContent = l.text;
        b.append(p);
      });
      b.addEventListener('click', () => { seek(s.start + 0.01); setPlaying(true); });
      dom.shots.append(b); shotEls[s.id] = b;
    });
  });

  const cache = {};
  const set = (key, val, fn) => { if (cache[key] !== val) { cache[key] = val; fn(val); } };
  const op = (node, key, v) => set(key, Math.round(v * 50) / 50, (x) => { node.style.opacity = x; });

  function hud(shot, t) {
    // 幕与镜的黑场
    let f = 0;
    if (shot.first) f = Math.max(f, 1 - ramp(t, 0.15, shot.act === 0 ? 1.8 : 1.0));
    if (shot.last) f = Math.max(f, ramp(t, shot.dur - (shot.end ? 2.4 : 0.6), shot.dur - 0.05));
    op(dom.fade, 'fade', f);
    // 幕名
    const a = ACTS[shot.act];
    op(dom.act, 'act', shot.first && shot.act > 0 ? win(t, 0.05, 2.7, 0.5) : 0);
    set('actName', shot.act, () => { dom.act.querySelector('.no').textContent = a.no.split('').join(' '); dom.act.querySelector('.name').textContent = a.title; });
    // 地名
    op(dom.place, 'place', shot.place ? win(t, 0.9, shot.dur - 0.5, 0.7) : 0);
    if (shot.place) set('placeName', shot.place, (v) => { dom.place.querySelector('.pl').textContent = v; });
    // 妖情档案
    op(dom.intel, 'intel', shot.intel ? win(t, 0.35, shot.dur - 0.25, 0.4) : 0);
    if (shot.intel) set('intelName', shot.intel.name, () => {
      const d = dom.intel; d.querySelector('.nm').textContent = shot.intel.name; d.querySelector('.rank').textContent = shot.intel.rank;
      d.querySelector('p').textContent = shot.intel.text;
      d.querySelector('.eyebrow').textContent = shot.intel.eyebrow || dom.eyebrow0;
      const lv = d.querySelector('.lv'); lv.textContent = shot.intel.meter || '威胁 ';
      for (let i = 0; i < 5; i++) lv.append(el('i', i < shot.intel.level ? 'on' : ''));
    });
    // 字幕
    const l = shot.lines.find((x) => t >= x.at && t < x.at + x.dur);
    set('line', l ? shot.id + l.at : '', () => {
      if (l) { dom.who.textContent = l.who; dom.who.hidden = !l.who; dom.txt.textContent = l.text; dom.line.className = 'line on' + (l.who ? '' : ' narr'); }
      else dom.line.className = dom.line.className.replace(' on', '');
    });
    // 终
    const endAt = shot.endAt ?? 3.6, e = shot.end ? ramp(t, endAt, endAt + 1.6) : 0;
    op(dom.end, 'end', e);
    set('endOn', e > 0.5, (v) => dom.end.classList.toggle('off', !v));
    // 进度
    const p = T / TOTAL;
    dom.fill.style.width = p * 100 + '%'; dom.knob.style.left = p * 100 + '%';
    set('time', Math.floor(T), (v) => { dom.time.textContent = `${fmt(v)} / ${fmt(TOTAL)}`; dom.track.setAttribute('aria-valuenow', v); });
    set('shot', shot.id, (id) => {
      for (const k in shotEls) shotEls[k].classList.toggle('now', k === id);
      if (dom.drawer.classList.contains('open')) shotEls[id].scrollIntoView({ block: 'center', behavior: 'smooth' });
    });
  }

  function setPlaying(p) {
    if (p && T >= TOTAL - 0.05) T = 0;
    playing = p; dom.play.textContent = p ? '暂停' : '播放';
    if (p) sound.start();
    poke();
  }
  function seek(t) { T = Math.min(TOTAL - 0.01, Math.max(0, t)); sound.nextT = null; }
  function enterFilm(at = 0, play = true) {
    mode = 'film'; document.body.classList.add('film'); $('#title').classList.add('gone');
    document.activeElement?.blur?.(); // 否则焦点留在已隐去的「开始放映」上，按空格会从头重放
    seek(at); resize(); setPlaying(play);
  }

  let quietTimer;
  function poke() {
    document.body.classList.remove('quiet'); clearTimeout(quietTimer);
    if (mode === 'film' && playing && !dom.drawer.classList.contains('open')) quietTimer = setTimeout(() => document.body.classList.add('quiet'), 2600);
  }
  addEventListener('pointermove', poke); addEventListener('pointerdown', poke);
  // 鼠标点过的按钮不留焦点，空格键始终是「播放 / 暂停」；用 Tab 键走到按钮上时仍按原生方式触发
  addEventListener('click', (e) => { if (e.detail > 0) e.target.closest?.('button')?.blur(); });

  $('#start').addEventListener('click', () => { sound.start(); enterFilm(0, true); });
  dom.play.addEventListener('click', () => setPlaying(!playing));
  $('#again').addEventListener('click', () => { seek(0); setPlaying(true); });
  $('#mute').addEventListener('click', (e) => { sound.setMuted(!sound.muted); e.currentTarget.textContent = sound.muted ? '开声' : '静音'; });
  const toggleDrawer = (open) => {
    dom.drawer.classList.toggle('open', open); poke();
    if (dom.drawer.classList.contains('open')) shotEls[shotAt(T).id].scrollIntoView({ block: 'center' });
  };
  $('#openScript').addEventListener('click', () => toggleDrawer());
  $('#closeScript').addEventListener('click', () => toggleDrawer(false));
  $('#copy').addEventListener('click', async (e) => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText(scriptMarkdown()); b.textContent = '已复制'; } catch { b.textContent = '复制失败'; }
    setTimeout(() => (b.textContent = '复制全文'), 1800);
  });
  $('#fs').addEventListener('click', () => {
    try { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen())?.catch?.(() => {}); } catch { /* 宿主不允许全屏 */ }
  });
  $('#gl').addEventListener('click', () => { if (mode === 'film') setPlaying(!playing); });

  const scrub = (e) => { const r = dom.track.getBoundingClientRect(); seek(((e.clientX - r.left) / r.width) * TOTAL); };
  dom.track.addEventListener('pointerdown', (e) => { dom.track.setPointerCapture(e.pointerId); scrub(e); });
  dom.track.addEventListener('pointermove', (e) => { if (dom.track.hasPointerCapture(e.pointerId)) scrub(e); });

  const step = (d) => { const i = SHOTS.indexOf(shotAt(T)); const j = Math.min(SHOTS.length - 1, Math.max(0, i + d)); seek(SHOTS[d < 0 && T - SHOTS[i].start > 1.2 ? i : j].start + 0.01); };
  addEventListener('keydown', (e) => {
    if (e.target.closest?.('button') && (e.key === ' ' || e.key === 'Enter')) return;
    if (mode !== 'film') { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('#start').click(); } return; }
    if (e.key === ' ') { e.preventDefault(); setPlaying(!playing); }
    else if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'm' || e.key === 'M') $('#mute').click();
    else if (e.key === 's' || e.key === 'S') toggleDrawer();
    else if (e.key === 'f' || e.key === 'F') $('#fs').click();
    else if (e.key === 'Escape') toggleDrawer(false);
    poke();
  });

  // ── 主循环 ──
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (mode === 'title') { if (!still) idleT += dt; dir.idle(idleT); }
    else {
      if (playing) {
        const prev = T; T = Math.min(TOTAL - 0.001, T + dt);
        const s = shotAt(T);
        if (s.sfx) for (const [at, name] of s.sfx) { const g = s.start + at; if (prev < g && T >= g) sound.sfx(name); }
        if (T >= TOTAL - 0.002) setPlaying(false);
      }
      const shot = dir.frame(T);
      hud(shot, T - shot.start);
    }
    sound.tick(T, mode === 'film' && playing);
    applyFov(dir.out.fov);
    bloom.strength = dir.out.bloom;
    composer.render();
    const fl = mode === 'film' ? dir.out.flash : 0;
    op(dom.flash, 'flash', fl);
    if (fl > 0) set('flashColor', dir.out.flashColor, (c) => { dom.flash.style.background = c; dom.flash.style.mixBlendMode = c === '#000000' ? 'normal' : 'screen'; });
    // 跑不动就降分辨率
    if (dt > 0.045) { if (++slow > 40 && pr > 0.8) { pr = Math.max(0.75, pr - 0.25); slow = 0; resize(); } } else slow = Math.max(0, slow - 1);
  }

  resize();
  if (saved.started) enterFilm(saved.T || 0, false);
  requestAnimationFrame(frame);

  window.claude?.hot?.snapshot?.(() => ({ started: mode === 'film', T }));
  // 供调试与截图用
  window.__film = {
    SHOTS, TOTAL, W, camera,
    show(t) { if (mode !== 'film') enterFilm(t, false); else { seek(t); setPlaying(false); } },
    get T() { return T; },
  };
}

if (window.claude?.hot?.ready) window.claude.hot.ready(boot);
else boot(window.claude?.hot?.data ?? {});
