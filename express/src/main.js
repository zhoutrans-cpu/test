// 筋斗云快递：主循环、输入、界面。
import { LEVELS, CHAPTERS } from './levels.js';
import { compile, newState, step, burn, preview, fly, bodyAt, EV, DT, DV_MAX, SOFT_PICK, SOFT_GATE } from './physics.js';
import { Renderer } from './render.js';
import { Sound } from './audio.js';

const $ = (id) => document.getElementById(id);
const KEY = 'jindouyun-express-v1';
const SPEED = 1.3, FAST = 4.5; // 平时比模拟时间快一点；快进时更快
const DEAD = 14; // 拖得比这还短就算没拉
const CURVE = 1.4; // 拉的长度 → 力度：轻的一头更细
const GOLD = '226,182,87', PAPER = '239,230,210', CIN = '200,50,30', JADE = '105,210,200';
const PEACH = (cls = '') => `<svg class="peach ${cls}" viewBox="0 0 24 24"><use href="#peach"/></svg>`;
const cn = (n) => (n <= 10 ? '一二三四五六七八九十'[n - 1] : n < 20 ? '十' + '一二三四五六七八九'[n - 11] : '二十');
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

// ── 存档：只存在这台设备的浏览器里 ──
function load() {
  try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); return { stars: o.stars || {}, best: o.best || {}, muted: !!o.muted, direct: !!o.direct }; }
  catch (e) { return { stars: {}, best: {}, muted: false, direct: false }; }
}
const save = load();
function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* 存不了就不存 */ } }
const done = (i) => (save.stars[LEVELS[i].id] | 0) > 0;
function openUpTo() { let hi = -1; for (let i = 0; i < LEVELS.length; i++) if (done(i)) hi = i; return Math.min(LEVELS.length - 1, hi + 2); }
function nextUndone() { for (let i = 0; i < LEVELS.length; i++) if (!done(i)) return i; return -1; }

const cv = $('cv'), R = new Renderer(cv), snd = new Sound();
snd.muted = save.muted;
const PTS = new Float32Array(800), TMP = newState({ sx: 0, sy: 0, fuel: 0 }), P = { x: 0, y: 0 };

// 片头背景：一朵云绕着花果山转
const ATTRACT = compile({ attract: true, size: [1600, 900], start: [0, 0], fuel: 1e9, drain: 0, items: [
  { kind: 'planet', name: '花果山', x: 800, y: 470, r: 70, mu: 6e6, style: 'jade', seed: 4242 },
  { kind: 'moon', name: '', cx: 800, cy: 470, orbit: 520, period: 60, phase: 5.2, r: 22, mu: 3e5, style: 'moon', seed: 77 },
] });

const G = {
  screen: 'title', li: 0, L: null, w: ATTRACT, s: newState(ATTRACT),
  mode: 'demo', // demo | aim | fly | plan | won | dead
  acc: 0, fast: false, hold: false, token: 0,
  ship: { x: 0, y: 0, hx: 1, hy: 0, show: true }, px: 0, py: 0,
  trail: [], trailFrom: 0, lastTrail: null, marks: [],
  drag: null, aim: null, lastAim: null, maxDrag: 160,
  hint: null, attempts: 0, fails: 0, flips: 0, rec: null,
};

// ── 界面小件 ──
let toastT = 0;
function toast(text, ms = 1300) { const t = $('toast'); t.textContent = text; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms); }
function say(text) { $('sayTxt').textContent = text; $('say').classList.toggle('on', !!text); }
function setFast(on) { G.fast = on; $('fast').setAttribute('aria-pressed', on ? 'true' : 'false'); }
function setMode(m) {
  G.mode = m;
  const flying = m === 'fly' || m === 'plan';
  document.body.classList.toggle('flying', flying);
  document.body.classList.toggle('still', m === 'plan');
  snd.flying = m === 'fly';
}
function insets() { return G.screen === 'play' ? [Math.max(40, $('hud').offsetHeight - 14), 50] : [0, 0]; }
function layout() {
  const [top, bot] = insets();
  R.resize(top, bot);
  G.maxDrag = clamp(Math.min(R.view.W, R.view.H) * 0.38, 110, 230);
}

function demoInit() {
  const s = (G.s = newState(ATTRACT));
  s.x = 1130; s.y = 470; s.vx = 0; s.vy = -101;
  G.w = ATTRACT; G.trail = [s.x, s.y]; G.trailFrom = 0; G.lastTrail = null; G.marks = []; G.aim = null; G.hint = null; G.drag = null;
  G.px = s.x; G.py = s.y; G.acc = 0; G.ship.show = true;
  setMode('demo');
}

function showTitle() {
  G.screen = 'title'; G.token++;
  document.body.classList.remove('play');
  $('title').classList.remove('gone'); $('bill').hidden = true; $('book').hidden = true;
  say('');
  const n = LEVELS.filter((_, i) => done(i)).length, peaches = LEVELS.reduce((a, L) => a + (save.stars[L.id] | 0), 0);
  $('progress').textContent = n ? `　已送达 ${n} 单 · 蟠桃 ${peaches} 颗` : '';
  $('start').textContent = n === 0 ? '开始派送' : n === LEVELS.length ? '再送一遍' : '继续派送';
  demoInit();
  R.setWorld(ATTRACT, 1, 0, 0);
}

function resetRun(keepTrail) {
  const w = G.w; G.token++;
  if (keepTrail && G.trail.length > 3) G.lastTrail = G.trail;
  G.s = newState(w); G.acc = 0; setFast(false);
  G.trail = []; G.trailFrom = 0; G.marks = []; G.flips = 0; G.rec = { dv: null, burns: [] };
  G.drag = null; G.aim = null; snd.lastTick = -1;
  G.px = G.ship.x = w.sx; G.py = G.ship.y = w.sy; G.ship.show = true;
  bodyAt(w.target, 0, P);
  const [hx, hy] = R.dirS(P.x - w.sx, P.y - w.sy), m = Math.hypot(hx, hy) || 1;
  G.ship.hx = hx / m; G.ship.hy = hy / m;
  setMode('aim');
  say(hintOn() ? hintText() : G.L.note);
}

function startLevel(i) {
  const L = (G.L = LEVELS[i]);
  G.li = i; G.w = compile(L); G.screen = 'play';
  G.lastTrail = null; G.lastAim = null; G.attempts = 0; G.fails = 0; G.hint = null;
  document.body.classList.add('play');
  $('title').classList.add('gone'); $('bill').hidden = true; $('book').hidden = true;
  $('hNo').textContent = `第${cn(i + 1)}单`; $('hName').textContent = L.name; $('hRoute').textContent = `${L.from} → ${L.to}`;
  $('n3').style.left = (1 - L.par[0] / L.fuel) * 100 + '%'; $('n3').firstElementChild.innerHTML = PEACH() + PEACH() + PEACH();
  $('n2').style.left = (1 - L.par[1] / L.fuel) * 100 + '%'; $('n2').firstElementChild.innerHTML = PEACH() + PEACH();
  $('bHint').classList.remove('glow'); $('bHint').setAttribute('aria-pressed', 'false');
  hud.fuel = -1;
  resetRun(false);
  const [top, bot] = insets();
  R.setWorld(G.w, i + 2, top, bot);
  G.maxDrag = clamp(Math.min(R.view.W, R.view.H) * 0.38, 110, 230);
  resetRun(false); // 画面方向定了之后，云头再朝一次收件星
  snd.mood = L.chapter;
  const pl = $('place');
  pl.querySelector('.pl').textContent = L.to; pl.querySelector('.sub').textContent = `第${cn(i + 1)}单 · 送往`;
  pl.classList.remove('on'); void pl.offsetWidth; pl.classList.add('on');
}

// ── 瞄准与发力 ──
function dragFor(dvx, dvy) { // 想要这个速度改变量，该怎么拖（测试和教学用）
  const mag = Math.hypot(dvx, dvy), len = G.maxDrag * Math.pow(mag / DV_MAX, 1 / CURVE), sign = save.direct ? 1 : -1;
  const [sx, sy] = R.dirS(dvx, dvy), m = Math.hypot(sx, sy) || 1;
  return [(sx / m) * len * sign, (sy / m) * len * sign];
}
function setAim(dx, dy, ghost) {
  const len = Math.hypot(dx, dy), max = G.maxDrag, f = Math.min(1, len / max);
  const cap = Math.max(0, Math.min(DV_MAX, G.s.fuel - 0.5));
  const mag = Math.min(cap, DV_MAX * Math.pow(f, CURVE));
  const ok = len >= DEAD && mag >= 3, sign = save.direct ? 1 : -1;
  const ux = len ? dx / len : 0, uy = len ? dy / len : 0;
  const [wx, wy] = R.dirW(ux * sign, uy * sign);
  const a = G.aim || (G.aim = { pts: PTS });
  const shown = ok ? max * Math.pow(mag / DV_MAX, 1 / CURVE) : Math.min(len, max);
  a.px = ux * shown; a.py = uy * shown; a.dvx = wx * mag; a.dvy = wy * mag; a.cost = mag; a.frac = mag / DV_MAX;
  a.ok = ok; a.direct = save.direct; a.ghost = !!ghost; a.alpha = 1; a.finger = null;
  a.pv = ok ? preview(G.w, G.s, a.dvx, a.dvy, G.w.preview, PTS, TMP) : null;
  return a;
}
function release(apply) {
  const a = G.aim, plan = G.mode === 'plan';
  G.drag = null; G.aim = null; snd.lastTick = -1;
  if (!apply || !a || !a.ok) { if (plan) setMode('fly'); return; }
  const s = G.s;
  burn(s, a.dvx, a.dvy);
  R.burst(s.x, s.y, PAPER, 12, 70, 0.55, 2.4);
  if (plan) { G.flips++; G.marks.push(s.x, s.y); G.rec.burns.push([s.n, a.dvx, a.dvy]); snd.flip(a.frac); R.ring(s.x, s.y, GOLD, 6, 34, 0.45); }
  else {
    G.attempts++; G.lastAim = { px: a.px, py: a.py }; G.rec.dv = [a.dvx, a.dvy]; G.trail = [s.x, s.y];
    snd.launch(a.frac); R.ring(s.x, s.y, GOLD, 10, 60, 0.6); say('');
  }
  G.acc = 0; setMode('fly');
}

cv.addEventListener('pointerdown', (e) => {
  snd.start();
  if (e.button > 0) { if (G.drag) release(false); return; }
  if (G.screen !== 'play' || G.drag || (G.mode !== 'aim' && G.mode !== 'fly')) return;
  try { cv.setPointerCapture(e.pointerId); } catch (err) { /* 有的环境不支持 */ }
  G.drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY };
  if (G.mode === 'fly') { setMode('plan'); snd.still(); }
});
cv.addEventListener('pointermove', (e) => { const d = G.drag; if (d && e.pointerId === d.id) { d.x = e.clientX; d.y = e.clientY; } });
cv.addEventListener('pointerup', (e) => { snd.start(); const d = G.drag; if (d && e.pointerId === d.id) { d.x = e.clientX; d.y = e.clientY; setAim(d.x - d.x0, d.y - d.y0); release(true); } });
cv.addEventListener('pointercancel', (e) => { if (G.drag && e.pointerId === G.drag.id) release(false); });
cv.addEventListener('contextmenu', (e) => e.preventDefault());

// ── 一趟飞行的结局 ──
function finish(ev) {
  const s = G.s, w = G.w, L = G.L, b = s.hit >= 0 ? w.solids[s.hit] : null, token = ++G.token;
  G.px = G.ship.x = s.x; G.py = G.ship.y = s.y; G.ship.show = false;
  G.trail.push(s.x, s.y);
  if (ev === EV.DELIVER) {
    setMode('won');
    const used = w.fuel - s.fuel, stars = used <= L.par[0] ? 3 : used <= L.par[1] ? 2 : 1, prev = save.best[L.id];
    if (stars > (save.stars[L.id] | 0)) save.stars[L.id] = stars;
    if (prev == null || used < prev) save.best[L.id] = Math.round(used * 10) / 10;
    persist();
    bodyAt(b, s.t, P);
    R.ring(P.x, P.y, GOLD, b.r, b.r + 90, 0.9, 3); R.ring(P.x, P.y, PAPER, b.r, b.r + 50, 0.6, 2);
    R.burst(s.x, s.y, GOLD, 30, 150, 1.1, 2.6); R.burst(s.x, s.y, PAPER, 14, 90, 0.8, 2);
    snd.deliver();
    setTimeout(() => { if (G.token === token) showBill(used, stars, s.t, G.flips, prev); }, 1050);
    return;
  }
  setMode('dead'); G.fails++;
  if (ev === EV.HIT) {
    toast(b.kind === 'hole' ? `叫${b.name}吞了` : b.kind === 'rock' ? '撞上乱石' : `撞上了${b.name || '月亮'}`);
    R.burst(s.x, s.y, b.kind === 'hole' ? '255,170,80' : PAPER, 22, 130, 0.8, 2.4); R.ring(s.x, s.y, CIN, 4, 40, 0.5); snd.crash();
  } else if (ev === EV.EARLY) { toast('空着手到了'); R.ring(s.x, s.y, '154,149,138', 4, 40, 0.5); snd.lost(); }
  else if (ev === EV.LOST) { toast('飞出星图了'); snd.lost(); }
  else { toast('仙气用尽，云散了'); R.burst(s.x, s.y, PAPER, 26, 60, 1.2, 3); snd.empty(); }
  if (G.fails >= 3 && L.sol) $('bHint').classList.add('glow');
  setTimeout(() => { if (G.token === token) resetRun(true); }, 950);
}
function soft(s) {
  if (s.soft & SOFT_GATE) { G.trail.push(G.px, G.py, NaN, NaN, s.x, s.y); R.ring(G.px, G.py, JADE, 26, 6, 0.35); R.ring(s.x, s.y, JADE, 6, 40, 0.45); G.px = s.x; G.py = s.y; snd.gate(); }
  if (s.soft & SOFT_PICK) { R.ring(s.x, s.y, GOLD, 32, 8, 0.4, 2.5); R.burst(s.x, s.y, GOLD, 16, 90, 0.7); snd.pick(); toast(s.picked === G.w.allPicked ? '取到了' : '还差一件', 900); }
}

// ── 签收运单 ──
function gua(n) { // 卦码：拿六个三爻卦当条码
  let h = Math.imul(n + 7, 2654435761) >>> 0, out = '';
  for (let c = 0; c < 6; c++) for (let r = 0; r < 3; r++) {
    const x = c * 11, y = 2 + r * 9;
    out += (h >> (c * 3 + r)) & 1 ? `<rect x="${x}" y="${y}" width="8" height="5"/>` : `<rect x="${x}" y="${y}" width="3.2" height="5"/><rect x="${x + 4.8}" y="${y}" width="3.2" height="5"/>`;
  }
  return `<g fill="#1d1812">${out}</g>`;
}
function showBill(used, stars, time, flips, prev) {
  const L = G.L, last = G.li === LEVELS.length - 1, token = G.token;
  $('bNo').textContent = `运单 JDY-${String(G.li + 1).padStart(4, '0')}`;
  $('bName').textContent = L.name; $('bFrom').textContent = L.from; $('bTo').textContent = L.to; $('bItem').textContent = L.item;
  $('bUsed').textContent = Math.ceil(used); $('bTime').textContent = time.toFixed(1); $('bFlips').textContent = flips;
  $('bGua').innerHTML = gua(G.li);
  const u = Math.ceil(used);
  let v = stars === 3 ? '一点没浪费。' : stars === 2 ? `再省 ${Math.max(1, u - L.par[0])} 点仙气，就是三颗蟠桃。` : `送到了。再省 ${Math.max(1, u - L.par[1])} 点，多一颗蟠桃。`;
  if (prev != null && used < prev - 0.5) v += `比上回省了 ${Math.max(1, Math.round(prev - used))} 点。`;
  if (last) v += '二十单，单单送达。';
  $('bVerdict').textContent = v;
  $('next').textContent = last ? '回片头' : '下一单';
  const pe = $('bPeaches'); pe.innerHTML = PEACH() + PEACH() + PEACH();
  const st = $('bStamp'); st.classList.remove('in');
  $('bill').hidden = false;
  setTimeout(() => { if (G.token === token) { st.classList.add('in'); snd.stamp(); } }, 280);
  [...pe.children].forEach((el, i) => setTimeout(() => { if (G.token !== token) return; el.classList.add('in'); if (i < stars) snd.peach(i); else el.classList.add('off'); }, 620 + i * 240));
  $('next').focus({ preventScroll: true });
}

// ── 运单簿 ──
function openBook() {
  const open = openUpTo(), nu = nextUndone();
  let html = '', total = 0;
  CHAPTERS.forEach((c, ci) => {
    html += `<h3><small>${c.no}</small>${c.name}</h3><div class="row">`;
    LEVELS.filter((L) => L.chapter === ci).forEach((L) => {
      const n = save.stars[L.id] | 0; total += n;
      html += `<button class="stub${L.index === nu ? ' next' : ''}" type="button" data-i="${L.index}"${L.index > open ? ' disabled' : ''}><span class="no">${String(L.index + 1).padStart(2, '0')}</span><b>${L.name}</b>` +
        `<span class="to">${L.index > open ? '前面的还没送到' : L.from + ' → ' + L.to}</span><span class="pe">${[0, 1, 2].map((k) => PEACH(k < n ? '' : 'off')).join('')}</span></button>`;
    });
    html += '</div>';
  });
  $('stubs').innerHTML = html;
  $('tally').innerHTML = `${PEACH()}${total} / ${LEVELS.length * 3}`;
  $('aimMode').textContent = save.direct ? '瞄准：往前指' : '瞄准：往后拉';
  $('book').hidden = false;
}
$('stubs').addEventListener('click', (e) => { const b = e.target.closest('.stub'); if (b && !b.disabled) { snd.ui(); startLevel(+b.dataset.i); } });
$('closeBook').addEventListener('click', () => { snd.ui(); $('book').hidden = true; });
$('aimMode').addEventListener('click', () => { save.direct = !save.direct; persist(); snd.ui(); $('aimMode').textContent = save.direct ? '瞄准：往前指' : '瞄准：往后拉'; });

const hintOn = () => !!G.hint && !G.hint.off;
const hintText = () => (G.hint.marks.length ? '照这条青线走。画圈的地方，翻一个筋斗。' : '照这条青线的走法，拉出一样的弧来。');
/** 指路：画出一条走得通的路。再点一次收起；换单之前一直留着。 */
function showHint() {
  const L = G.L; if (!L || !L.sol || G.screen !== 'play') return;
  const b = $('bHint'); b.classList.remove('glow');
  if (hintOn()) { G.hint.off = true; b.setAttribute('aria-pressed', 'false'); if (G.mode === 'aim') say(L.note); return; }
  const path = [], marks = [];
  fly(G.w, L.sol, path, 4, marks);
  G.hint = { path, marks, a: G.hint ? G.hint.a : 0, off: false };
  b.setAttribute('aria-pressed', 'true');
  say(hintText());
}
function retry() { if (G.screen !== 'play' || G.mode === 'won') return; if (G.mode === 'fly' || G.mode === 'plan') G.fails++; resetRun(G.mode !== 'aim'); }
function toggleMute() { save.muted = !save.muted; persist(); snd.setMuted(save.muted); $('bMute').textContent = save.muted ? '开声' : '静音'; }
function begin() { const n = nextUndone(); startLevel(n < 0 ? 0 : n); }
function nextLevel() { if (G.li >= LEVELS.length - 1) showTitle(); else startLevel(G.li + 1); }
function again() { $('bill').hidden = true; resetRun(true); }

const click = (id, fn) => $(id).addEventListener('click', (e) => { snd.start(); snd.ui(); e.currentTarget.blur(); fn(); });
click('start', begin); click('openBook', openBook); click('bBook', openBook); click('toBook', openBook);
click('bHint', showHint); click('bRetry', retry); click('bMute', toggleMute);
click('next', nextLevel); click('again', again);
click('fast', () => setFast(!G.fast));
$('bMute').textContent = save.muted ? '开声' : '静音';

addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key.toLowerCase(), space = e.code === 'Space';
  if (e.repeat) { if (space) e.preventDefault(); return; }
  snd.start();
  if (!$('book').hidden) { if (k === 'escape') $('book').hidden = true; return; }
  if (!$('bill').hidden) { if (k === 'enter' || k === 'n') { e.preventDefault(); nextLevel(); } else if (k === 'r') again(); return; }
  if (G.screen === 'title') { if (k === 'enter' || space) { e.preventDefault(); begin(); } return; }
  if (k === 'r') retry(); else if (k === 'h') showHint(); else if (k === 'm') toggleMute();
  else if (k === 'escape') { if (G.drag) release(false); else openBook(); } else if (space) { G.hold = true; e.preventDefault(); }
});
addEventListener('keyup', (e) => { if (e.code === 'Space') G.hold = false; });
addEventListener('blur', () => { G.hold = false; });
addEventListener('resize', layout);
document.addEventListener('visibilitychange', () => { if (snd.ctx) (document.hidden ? snd.ctx.suspend() : snd.ctx.resume()).catch(() => {}); });

// ── 仙气条 ──
const hud = { fuel: -1, cost: -1, n3: null, n2: null, low: null };
function updateHud() {
  const w = G.w, L = G.L, fuel = Math.max(0, G.s.fuel), cost = G.aim && G.aim.ok && !G.aim.ghost ? G.aim.cost : 0;
  if (fuel !== hud.fuel || cost !== hud.cost) {
    hud.fuel = fuel; hud.cost = cost;
    $('gFill').style.transform = `scaleX(${Math.max(0, fuel - cost) / w.fuel})`;
    const gc = $('gCost'); gc.style.left = (Math.max(0, fuel - cost) / w.fuel) * 100 + '%'; gc.style.width = (Math.min(cost, fuel) / w.fuel) * 100 + '%';
    const num = String(Math.ceil(fuel - cost)); if ($('gNum').textContent !== num) $('gNum').textContent = num;
    const used = w.fuel - fuel + cost, a = used <= L.par[0], b = used <= L.par[1], low = (fuel - cost) / w.fuel < 0.14;
    if (a !== hud.n3) { hud.n3 = a; $('n3').style.opacity = a ? '' : '.3'; }
    if (b !== hud.n2) { hud.n2 = b; $('n2').style.opacity = b ? '' : '.3'; }
    if (low !== hud.low) { hud.low = low; $('gauge').classList.toggle('low', low); }
  }
}

// ── 主循环 ──
let last = 0;
function advance(dt) {
  const w = G.w, s = G.s;
  if (G.mode === 'fly') {
    G.acc += dt * (G.fast || G.hold ? FAST : SPEED);
    let ev = 0;
    while (G.acc >= DT) {
      G.acc -= DT; G.px = s.x; G.py = s.y;
      ev = step(w, s);
      if (s.soft) soft(s);
      else if ((s.n & 3) === 0) G.trail.push(s.x, s.y);
      if (ev) break;
    }
    if (ev) finish(ev);
  } else if (G.mode === 'demo') {
    G.acc += dt;
    while (G.acc >= DT) {
      G.acc -= DT; G.px = s.x; G.py = s.y;
      if (step(w, s)) { demoInit(); return; }
      if ((s.n & 3) === 0) G.trail.push(s.x, s.y);
    }
    if (G.trail.length > 3000) G.trail.splice(0, 600);
  }
}
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
  snd.tick();
  if ($('book').hidden) advance(dt);
  const s = G.s, sh = G.ship;
  if (G.mode === 'fly' || G.mode === 'plan' || G.mode === 'demo') {
    const k = G.acc / DT;
    sh.x = G.px + (s.x - G.px) * k; sh.y = G.py + (s.y - G.py) * k;
    const [hx, hy] = R.dirS(s.vx, s.vy), m = Math.hypot(hx, hy);
    if (m > 4) { sh.hx = hx / m; sh.hy = hy / m; }
  }
  if (G.drag) { const a = setAim(G.drag.x - G.drag.x0, G.drag.y - G.drag.y0); snd.ratchet(a.ok ? a.frac : 0); }
  else if (G.screen === 'play' && G.mode === 'aim' && G.li === 0 && G.attempts === 0 && G.L.sol && $('bill').hidden) {
    // 头一单：演示一遍怎么拉
    const u = (now % 3600) / 3600, e = u < 0.12 ? 0 : u < 0.62 ? (u - 0.12) / 0.5 : 1, ee = e * e * (3 - 2 * e);
    const [dx, dy] = dragFor(G.L.sol.dv[0], G.L.sol.dv[1]);
    const a = setAim(dx * Math.max(0.12, ee), dy * Math.max(0.12, ee), true);
    const fx = R.view.W * 0.5, fy = R.view.H * 0.56;
    a.alpha = u < 0.06 ? u / 0.06 : u > 0.9 ? Math.max(0, (1 - u) / 0.1) : 1;
    a.finger = [fx + dx * ee, fy + dy * ee, fx, fy, u > 0.62 ? '松手' : '按住，往后拉'];
  } else if (G.aim && G.aim.ghost) G.aim = null;
  if (G.hint) { const h = G.hint; h.a = clamp(h.a + (h.off ? -dt : dt) * 3, 0, 1); if (h.off && h.a <= 0) G.hint = null; }
  if (G.screen === 'play') updateHud();
  R.draw(G, now);
}

// ── 开张 ──
// 页面被新版本替换时，回到原来那一单（存档本身在 localStorage 里）
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ screen: G.screen, li: G.li }));
function boot(d) {
  layout();
  if (d && d.screen === 'play' && LEVELS[d.li | 0]) startLevel(d.li | 0); else showTitle();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => R.buildStatic());
  requestAnimationFrame(frame);
}
if (hot && hot.ready) hot.ready(boot); else boot((hot && hot.data) || {});

// 自动测试和调关卡用
window.__game = {
  G, R, LEVELS, save, startLevel, showTitle, dragFor, DT,
  audio: () => (snd.ctx ? snd.ctx.state : 'none'),
  /** 不经渲染循环，把一条路线在真游戏里跑完。 */
  play(sol) {
    resetRun(false);
    const a = { ok: true, dvx: sol.dv[0], dvy: sol.dv[1], frac: 0.5, px: 0, py: 0, cost: Math.hypot(sol.dv[0], sol.dv[1]) };
    G.aim = a; release(true);
    const burns = (sol.burns || []).slice(); let guard = 0;
    while (G.mode === 'fly' && guard++ < 2e5) {
      if (burns.length && burns[0][0] === G.s.n) { const b = burns.shift(); setMode('plan'); G.aim = { ok: true, dvx: b[1], dvy: b[2], frac: 0.3, px: 0, py: 0, cost: Math.hypot(b[1], b[2]) }; release(true); continue; }
      G.acc = DT; advance(0);
    }
    return { mode: G.mode, used: G.w.fuel - G.s.fuel, t: G.s.t, flips: G.flips, stars: save.stars[G.L.id] | 0 };
  },
};
