// 画面：Canvas 2D。星图做底，木版画风的星球，金线轨迹。
// 所有东西直接画在屏幕坐标里；竖屏时把星图转 90°（世界的 +x 朝上），文字始终是正的。
import { bodyAt, EV } from './physics.js';

const TAU = Math.PI * 2;
const GOLD = '226,182,87', PAPER = '239,230,210', CIN = '200,50,30', JADE = '105,210,200', ROSE = '240,150,150';
const DISPLAY = '"Ma Shan Zheng","STKaiti","KaiTi","Kaiti SC",serif';
const BODY = '"Noto Serif SC","Songti SC","STSong","SimSun",serif';
const XIU = '角亢氐房心尾箕斗牛女虚危室壁奎娄胃昴毕觜参井鬼柳星张翼轸';

const STYLES = {
  jade: { base: '#3f9c8a', dark: '#1d5550', lite: '#a8e6cf', glow: JADE, pat: 'cont' },
  earth: { base: '#c59a4e', dark: '#7a5524', lite: '#f0d691', glow: GOLD, pat: 'band' },
  sand: { base: '#b9a27a', dark: '#6c5a3c', lite: '#e8d9b0', glow: '205,185,145', pat: 'band' },
  rose: { base: '#d98a8f', dark: '#8a3f4d', lite: '#f8cfc6', glow: ROSE, pat: 'band' },
  ice: { base: '#8fc3d6', dark: '#3c6f8a', lite: '#e6f6f8', glow: '150,210,235', pat: 'cap' },
  bone: { base: '#b8b2a3', dark: '#5d584e', lite: '#ece7d9', glow: '205,200,185', pat: 'crater' },
  ink: { base: '#565c78', dark: '#262a3d', lite: '#9aa1bd', glow: '130,140,185', pat: 'crater' },
  moon: { base: '#d8d2c0', dark: '#8d8778', lite: '#f8f3e4', glow: '232,226,206', pat: 'crater' },
  fire: { base: '#d9502a', dark: '#7a1d10', lite: '#ffb85c', glow: '255,110,50', pat: 'flame' },
  gold: { base: '#e2b657', dark: '#96691e', lite: '#fff1bd', glow: '255,215,120', pat: 'halo' },
  tang: { base: '#c8321e', dark: '#701408', lite: '#f6c47a', glow: '235,90,60', pat: 'grid' },
};

const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const frac = (x) => x - Math.floor(x);
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

function blob(x, cx, cy, rad, r) {
  const n = 8, p = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU, d = rad * (0.6 + r() * 0.6); p.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]); }
  x.beginPath();
  x.moveTo((p[n - 1][0] + p[0][0]) / 2, (p[n - 1][1] + p[0][1]) / 2);
  for (let i = 0; i < n; i++) { const q = p[(i + 1) % n]; x.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + q[0]) / 2, (p[i][1] + q[1]) / 2); }
}

// 星球表面的几种纹样，都画在已经裁成圆的画布里
const PAT = {
  band(x, R, st, r) {
    x.rotate((r() - 0.5) * 0.5);
    let y = -R * (0.8 + r() * 0.2);
    for (let i = 0; y < R; i++) {
      const h = R * (0.1 + r() * 0.22), bow = R * 0.16;
      x.fillStyle = i % 2 ? st.dark : st.lite; x.globalAlpha = 0.26 + r() * 0.3;
      x.beginPath(); x.moveTo(-R, y); x.quadraticCurveTo(0, y + bow, R, y); x.lineTo(R, y + h); x.quadraticCurveTo(0, y + h + bow, -R, y + h); x.closePath(); x.fill();
      y += h + R * (0.06 + r() * 0.16);
    }
  },
  crater(x, R, st, r) {
    const n = 5 + Math.floor(r() * 4);
    for (let i = 0; i < n; i++) {
      const a = r() * TAU, d = Math.sqrt(r()) * R * 0.78, cr = R * (0.07 + r() * 0.15), cx = Math.cos(a) * d, cy = Math.sin(a) * d;
      x.fillStyle = st.dark; x.globalAlpha = 0.5; x.beginPath(); x.arc(cx, cy, cr, 0, TAU); x.fill();
      x.strokeStyle = st.lite; x.globalAlpha = 0.55; x.lineWidth = Math.max(1, R * 0.03); x.beginPath(); x.arc(cx, cy, cr, 0.2, 1.9); x.stroke();
    }
  },
  cont(x, R, st, r) {
    for (let i = 0; i < 6; i++) {
      const a = r() * TAU, d = Math.sqrt(r()) * R * 0.8, dk = i % 3 === 2;
      x.fillStyle = dk ? st.dark : st.lite; x.globalAlpha = dk ? 0.45 : 0.5;
      blob(x, Math.cos(a) * d, Math.sin(a) * d, R * (0.2 + r() * 0.28), r); x.fill();
    }
  },
  cap(x, R, st, r) {
    x.rotate((r() - 0.5) * 0.4);
    x.fillStyle = st.lite; x.globalAlpha = 0.85; x.beginPath(); x.ellipse(0, -R * 0.86, R * 0.8, R * 0.34, 0, 0, TAU); x.fill();
    x.globalAlpha = 0.5; x.beginPath(); x.ellipse(0, R * 0.95, R * 0.6, R * 0.2, 0, 0, TAU); x.fill();
    for (let i = 0; i < 3; i++) {
      const y = -R * 0.3 + i * R * 0.34 + r() * R * 0.1;
      x.strokeStyle = i % 2 ? st.dark : st.lite; x.globalAlpha = 0.4; x.lineWidth = R * (0.04 + r() * 0.05);
      x.beginPath(); x.moveTo(-R, y); x.quadraticCurveTo(0, y + R * 0.18, R, y); x.stroke();
    }
  },
  flame(x, R, st, r) {
    const g = x.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, st.lite); g.addColorStop(0.45, st.base); g.addColorStop(1, st.dark);
    x.fillStyle = g; x.fillRect(-R, -R, 2 * R, 2 * R);
    x.strokeStyle = st.lite; x.lineCap = 'round'; x.lineJoin = 'round';
    for (let i = 0; i < 9; i++) {
      let a = r() * TAU, d = R * (0.15 + r() * 0.2), px = Math.cos(a) * d, py = Math.sin(a) * d;
      x.globalAlpha = 0.55; x.lineWidth = Math.max(1, R * 0.035); x.beginPath(); x.moveTo(px, py);
      for (let j = 0; j < 4; j++) { a += (r() - 0.5) * 1.1; px += Math.cos(a) * R * 0.2; py += Math.sin(a) * R * 0.2; x.lineTo(px, py); }
      x.stroke();
    }
  },
  halo(x, R, st) {
    const g = x.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, st.lite); g.addColorStop(0.6, st.base); g.addColorStop(1, st.dark);
    x.fillStyle = g; x.fillRect(-R, -R, 2 * R, 2 * R);
    x.strokeStyle = st.lite; x.lineWidth = Math.max(1, R * 0.03); x.globalAlpha = 0.6;
    for (const k of [0.3, 0.62, 0.82]) { x.beginPath(); x.arc(0, 0, R * k, 0, TAU); x.stroke(); }
    x.globalAlpha = 0.55; // 一圈莲瓣
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; x.beginPath(); x.ellipse(Math.cos(a) * R * 0.46, Math.sin(a) * R * 0.46, R * 0.13, R * 0.055, a, 0, TAU); x.stroke(); }
  },
  grid(x, R, st) { // 长安的里坊
    x.rotate(-0.16);
    x.strokeStyle = st.lite; x.globalAlpha = 0.5; x.lineWidth = Math.max(1, R * 0.03);
    const d = R * 0.3;
    x.beginPath();
    for (let k = -3; k <= 3; k++) { x.moveTo(k * d, -R); x.lineTo(k * d, R); x.moveTo(-R, k * d); x.lineTo(R, k * d); }
    x.stroke();
    x.fillStyle = st.lite; x.globalAlpha = 0.8; x.fillRect(-d * 0.5, -d * 1.5, d, d);
  },
};

function ringHalf(x, R, st, front) {
  x.save(); x.rotate(-0.35); x.strokeStyle = st.lite; x.lineCap = 'butt';
  for (const [k, lw, al] of [[1.72, 0.1, 0.6], [1.45, 0.04, 0.4]]) {
    x.globalAlpha = al; x.lineWidth = Math.max(1, R * lw);
    x.beginPath(); x.ellipse(0, 0, R * k, R * k * 0.28, 0, front ? 0 : Math.PI, front ? Math.PI : TAU); x.stroke();
  }
  x.restore();
}

function makePlanet(b, s, dpr) {
  const R = b.r * s * dpr, half = Math.ceil(R * (b.ring ? 2.0 : 1.75) + 3), c = document.createElement('canvas');
  c.width = c.height = half * 2;
  const x = c.getContext('2d'), st = STYLES[b.style] || STYLES.ink, r = rng(b.seed);
  x.translate(half, half);
  const g = x.createRadialGradient(0, 0, R * 0.9, 0, 0, R * 1.72);
  g.addColorStop(0, `rgba(${st.glow},.36)`); g.addColorStop(1, `rgba(${st.glow},0)`);
  x.fillStyle = g; x.beginPath(); x.arc(0, 0, R * 1.72, 0, TAU); x.fill();
  if (b.ring) ringHalf(x, R, st, false);
  x.save();
  x.beginPath(); x.arc(0, 0, R, 0, TAU); x.clip();
  x.fillStyle = st.base; x.fillRect(-R, -R, 2 * R, 2 * R);
  x.save(); (PAT[st.pat] || PAT.crater)(x, R, st, r); x.restore();
  // 暗面：一弯平涂的月牙
  x.globalAlpha = 1; x.fillStyle = 'rgba(8,8,22,.44)';
  x.beginPath(); x.rect(-R, -R, 2 * R, 2 * R); x.arc(-R * 0.34, -R * 0.34, R * 1.12, 0, TAU); x.fill('evenodd');
  x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = Math.max(1, R * 0.05); x.lineCap = 'round';
  x.beginPath(); x.arc(0, 0, R * 0.8, Math.PI * 1.08, Math.PI * 1.38); x.stroke();
  x.restore();
  x.strokeStyle = st.lite; x.globalAlpha = 0.85; x.lineWidth = Math.max(1, R * 0.045);
  x.beginPath(); x.arc(0, 0, R - x.lineWidth / 2, 0, TAU); x.stroke(); x.globalAlpha = 1;
  if (b.ring) ringHalf(x, R, st, true);
  return { c, half: half / dpr, glow: st.glow };
}

function rockPoly(seed) {
  const r = rng(seed), n = 7 + Math.floor(r() * 3), p = [];
  for (let i = 0; i < n; i++) { const a = ((i + r() * 0.5) / n) * TAU, d = 0.8 + r() * 0.28; p.push(Math.cos(a) * d, Math.sin(a) * d); }
  return p;
}

export class Renderer {
  constructor(cv) {
    this.cv = cv; this.ctx = cv.getContext('2d');
    this.bg = document.createElement('canvas'); this.st = document.createElement('canvas');
    this.view = { W: 1, H: 1, dpr: 1, s: 1, rot: false, ox: 0, oy: 0, top: 0, bot: 0 };
    this.world = null; this.sprites = new Map(); this.orbits = []; this.tw = [];
    this.parts = []; this.rings = [];
    this.reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    this.tmp = { x: 0, y: 0 }; this.seed = 1; this.last = 0;
  }

  sx(x, y) { const v = this.view; return v.rot ? v.ox + y * v.s : v.ox + x * v.s; }
  sy(x, y) { const v = this.view; return v.rot ? v.oy - x * v.s : v.oy + y * v.s; }
  /** 屏幕上的位移 → 世界里的方向（不带缩放）。 */
  dirW(dx, dy) { return this.view.rot ? [-dy, dx] : [dx, dy]; }
  /** 世界里的方向 → 屏幕上的方向。 */
  dirS(dx, dy) { return this.view.rot ? [dy, -dx] : [dx, dy]; }

  /** 窗口变了：重设画布，重排星图。top/bot 是界面占掉的高度。 */
  resize(top, bot) {
    const v = this.view;
    v.W = Math.max(1, window.innerWidth); v.H = Math.max(1, window.innerHeight);
    // 清晰度最多两倍；大屏高分屏上再按总像素封顶，免得画布太大掉帧
    v.dpr = Math.min(2, window.devicePixelRatio || 1, Math.max(1, Math.sqrt(6.5e6 / (v.W * v.H))));
    v.top = top; v.bot = bot;
    this.cv.width = Math.round(v.W * v.dpr); this.cv.height = Math.round(v.H * v.dpr);
    this.fit(); this.buildBg(); this.buildAll();
  }

  setWorld(w, seed, top, bot) {
    this.world = w; this.seed = seed; this.parts.length = 0; this.rings.length = 0;
    if (top != null) { this.view.top = top; this.view.bot = bot; }
    for (const b of w.solids) if (b.kind === 'rock' && !b.poly) b.poly = rockPoly(b.seed);
    for (const z of w.winds) if (!z.str) {
      const r = rng(z.seed * 31 + 5), n = Math.round(((z.x1 - z.x0) * (z.y1 - z.y0)) / 12000);
      z.str = []; for (let i = 0; i < n; i++) z.str.push([r(), r(), r()]);
    }
    const seen = new Set(); this.orbits = [];
    for (const m of w.movers) { const k = `${m.cx},${m.cy},${m.orbit}`; if (!seen.has(k)) { seen.add(k); this.orbits.push([m.cx, m.cy, m.orbit]); } }
    this.fit(); this.buildBg(); this.buildAll();
    // 标签用的毛笔字体可能还没到，到了再画一遍
    const names = w.solids.map((b) => b.name).join('') + w.picks.map((p) => p.name + p.glyph).join('') + w.winds.map((z) => z.name).join('') + (w.def.from || '') + (w.def.depot || '') + '收筋斗还没取件出界气尽按住往后拉松手';
    if (document.fonts && document.fonts.load) document.fonts.load(`20px ${DISPLAY}`, names).then(() => { if (this.world === w) this.buildStatic(); }, () => {});
  }

  fit() {
    const v = this.view, w = this.world; if (!w) return;
    const pad = 12, aw = v.W - pad * 2, ah = v.H - v.top - v.bot;
    const sL = Math.min(aw / w.W, ah / w.H), sP = Math.min(aw / w.H, ah / w.W);
    v.rot = sP > sL * 1.12;
    v.s = Math.max(0.05, v.rot ? sP : sL);
    if (!v.rot) { v.ox = (v.W - w.W * v.s) / 2; v.oy = v.top + (ah - w.H * v.s) / 2; }
    else { v.ox = (v.W - w.H * v.s) / 2; v.oy = v.top + (ah + w.W * v.s) / 2; }
    this.fs = clamp(21 * v.s, 12, 21);
  }

  buildAll() {
    const w = this.world, v = this.view; this.sprites.clear();
    if (w) for (const b of w.solids) if (b.kind === 'planet' || b.kind === 'moon') this.sprites.set(b.idx, makePlanet(b, v.s, v.dpr));
    this.buildStatic();
  }

  buildBg() {
    const v = this.view, c = this.bg, W = v.W, H = v.H;
    c.width = this.cv.width; c.height = this.cv.height;
    const x = c.getContext('2d'), R = rng(this.seed * 7 + 3);
    x.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);
    let g = x.createLinearGradient(0, 0, W * 0.3, H);
    g.addColorStop(0, '#090b18'); g.addColorStop(0.55, '#06070f'); g.addColorStop(1, '#0b0811');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (const [col, a] of [[JADE, 0.06], [CIN, 0.055], [GOLD, 0.04], ['90,110,200', 0.07], [JADE, 0.04]]) { // 水墨晕染
      const cx = R() * W, cy = R() * H, r = (0.35 + R() * 0.4) * Math.max(W, H);
      g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
      x.fillStyle = g; x.fillRect(0, 0, W, H);
    }
    // 星图的经纬圈
    const ccx = W * (0.15 + R() * 0.7), ccy = -H * (0.25 + R() * 0.5), far = Math.hypot(W, H) * 1.6;
    x.strokeStyle = `rgba(${GOLD},.05)`; x.lineWidth = 1;
    for (let r = 170; r < far; r += 130) { x.beginPath(); x.arc(ccx, ccy, r, 0, TAU); x.stroke(); }
    x.beginPath();
    for (let a = 0; a < 24; a++) { const an = (a / 24) * TAU; x.moveTo(ccx + Math.cos(an) * 170, ccy + Math.sin(an) * 170); x.lineTo(ccx + Math.cos(an) * far, ccy + Math.sin(an) * far); }
    x.stroke();
    const n = Math.round((W * H) / 2300);
    for (let i = 0; i < n; i++) {
      const m = R();
      x.fillStyle = `rgba(${R() > 0.75 ? GOLD : PAPER},${0.2 + R() * 0.6})`;
      x.beginPath(); x.arc(R() * W, R() * H, m > 0.985 ? 1.6 : m > 0.9 ? 1.1 : 0.6, 0, TAU); x.fill();
    }
    // 星宿：几串连线的星，标上宿名
    const k0 = Math.floor(R() * 28);
    for (let c2 = 0; c2 < 5; c2++) {
      let px = R() * W, py = R() * H, an = R() * TAU;
      const pts = [[px, py]], m = 3 + Math.floor(R() * 4);
      for (let j = 0; j < m; j++) { an += (R() - 0.5) * 1.9; const d = 34 + R() * 60; px += Math.cos(an) * d; py += Math.sin(an) * d; pts.push([px, py]); }
      x.strokeStyle = `rgba(${GOLD},.17)`; x.beginPath(); pts.forEach((p, j) => (j ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.stroke();
      for (const p of pts) { x.fillStyle = '#06070f'; x.strokeStyle = `rgba(${GOLD},.5)`; x.beginPath(); x.arc(p[0], p[1], 2.2, 0, TAU); x.fill(); x.stroke(); }
      x.fillStyle = `rgba(${GOLD},.3)`; x.font = `11px ${BODY}`; x.fillText(XIU[(k0 + c2 * 5) % 28] + '宿', pts[0][0] + 7, pts[0][1] - 6);
    }
    this.tw = []; for (let i = 0; i < 24; i++) this.tw.push([R() * W, R() * H, R() * TAU, 0.6 + R() * 1.4]);
  }

  label(x, text, X, Y, px, color, base = 'top') {
    x.font = `${px}px ${DISPLAY}`; x.textAlign = 'center'; x.textBaseline = base; x.lineJoin = 'round';
    x.lineWidth = 3.5; x.strokeStyle = 'rgba(6,7,15,.82)'; x.strokeText(text, X, Y); x.fillStyle = color; x.fillText(text, X, Y);
  }

  rock(x, b, X, Y) {
    const p = b.poly, k = b.r * this.view.s;
    x.beginPath(); x.moveTo(X + p[0] * k, Y + p[1] * k);
    for (let i = 2; i < p.length; i += 2) x.lineTo(X + p[i] * k, Y + p[i + 1] * k);
    x.closePath();
    x.fillStyle = '#262a3b'; x.fill(); x.strokeStyle = 'rgba(152,160,194,.62)'; x.lineWidth = 1; x.stroke();
    x.beginPath(); x.moveTo(X + p[0] * k * 0.55, Y + p[1] * k * 0.55); x.lineTo(X + p[4] * k * 0.5, Y + p[5] * k * 0.5); x.strokeStyle = 'rgba(152,160,194,.3)'; x.stroke();
  }

  sprite(x, b, X, Y) { const sp = this.sprites.get(b.idx); if (sp) x.drawImage(sp.c, X - sp.half, Y - sp.half, sp.half * 2, sp.half * 2); }

  /** 不动的东西（乱石、星球、驿站、名字）画一次存起来。 */
  buildStatic() {
    const v = this.view, w = this.world, c = this.st;
    c.width = this.cv.width; c.height = this.cv.height;
    const x = c.getContext('2d'); x.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);
    if (!w) return;
    for (const b of w.solids) if (b.kind === 'rock' && !b.moving) this.rock(x, b, this.sx(b.x, b.y), this.sy(b.x, b.y));
    for (const b of w.solids) if (b.kind === 'planet' && !b.moving) {
      const X = this.sx(b.x, b.y), Y = this.sy(b.x, b.y);
      this.sprite(x, b, X, Y);
      if (b.name) this.label(x, b.name, X, Y + b.r * v.s + 7, this.fs, `rgba(${PAPER},.82)`);
    }
    for (const b of w.solids) if (b.kind === 'hole' && b.name) this.label(x, b.name, this.sx(b.x, b.y), this.sy(b.x, b.y) + b.r * v.s * 2.5 + 4, this.fs, `rgba(${PAPER},.82)`);
    for (const p of w.picks) if (p.name) this.label(x, p.name, this.sx(p.x, p.y), this.sy(p.x, p.y) + p.r * v.s + 6, this.fs * 0.9, `rgba(${GOLD},.85)`);
    if (!w.def.attract) { // 发件的驿站
      const X = this.sx(w.sx, w.sy), Y = this.sy(w.sx, w.sy), r = Math.max(15, 24 * v.s);
      x.strokeStyle = `rgba(${GOLD},.6)`; x.lineWidth = 1; x.setLineDash([3, 4]); x.beginPath(); x.arc(X, Y, r, 0, TAU); x.stroke(); x.setLineDash([]);
      x.beginPath();
      for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.785; x.moveTo(X + Math.cos(a) * r, Y + Math.sin(a) * r); x.lineTo(X + Math.cos(a) * (r + 5), Y + Math.sin(a) * (r + 5)); }
      x.stroke();
      const dn = w.def.depot || w.def.from;
      if (dn) this.label(x, dn, X, Y + r + 9, this.fs * 0.9, `rgba(${GOLD},.78)`);
    }
  }

  // ── 特效 ──
  burst(x, y, col, n = 14, spd = 90, life = 0.7, size = 2.2) {
    if (this.reduce) n = Math.ceil(n / 3);
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = spd * (0.25 + Math.random()); this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: life * (0.6 + Math.random() * 0.7), col, size: size * (0.6 + Math.random() * 0.8) }); }
  }
  ring(x, y, col, r0, r1, life = 0.6, lw = 2) { this.rings.push({ x, y, col, r0, r1, t: 0, life, lw }); }

  poly(arr, from, to, tailX, tailY) {
    const c = this.ctx; let pen = false;
    c.beginPath();
    for (let i = from; i < to; i += 2) {
      const x = arr[i]; if (x !== x) { pen = false; continue; }
      const X = this.sx(x, arr[i + 1]), Y = this.sy(x, arr[i + 1]);
      if (pen) c.lineTo(X, Y); else { c.moveTo(X, Y); pen = true; }
    }
    if (tailX != null && pen) c.lineTo(tailX, tailY);
    c.stroke();
  }

  /** 画一帧。G 是 main.js 里的游戏状态。 */
  draw(G, now) {
    const c = this.ctx, v = this.view, w = this.world, s = v.s;
    const dt = Math.min(0.05, (now - (this.last || now)) / 1000); this.last = now;
    c.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);
    c.globalAlpha = 1; c.setLineDash([]);
    c.drawImage(this.bg, 0, 0, v.W, v.H);
    const anim = this.reduce ? 0 : now;
    for (const t of this.tw) { // 几颗会眨的星
      const a = 0.3 + 0.3 * Math.sin(anim * 0.001 * t[3] + t[2]);
      c.strokeStyle = `rgba(${PAPER},${a})`; c.lineWidth = 1; c.beginPath(); c.moveTo(t[0] - 3, t[1]); c.lineTo(t[0] + 3, t[1]); c.moveTo(t[0], t[1] - 3); c.lineTo(t[0], t[1] + 3); c.stroke();
    }
    if (!w) return;
    const st = G.s, T = st.t, P = this.tmp;
    c.lineCap = 'round'; c.lineJoin = 'round';

    // 风带
    for (const z of w.winds) {
      const Xa = this.sx(z.x0, z.y0), Ya = this.sy(z.x0, z.y0), Xb = this.sx(z.x1, z.y1), Yb = this.sy(z.x1, z.y1);
      const X0 = Math.min(Xa, Xb), Y0 = Math.min(Ya, Yb), X1 = Math.max(Xa, Xb), Y1 = Math.max(Ya, Yb);
      c.fillStyle = `rgba(${JADE},.05)`; c.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
      const [fx, fy] = this.dirS(z.ax, z.ay), m = Math.hypot(fx, fy) || 1, ux = fx / m, uy = fy / m;
      const spd = Math.sqrt(m) * 13 * s, len = 30 * s, span = Math.abs(ux) > Math.abs(uy) ? X1 - X0 : Y1 - Y0;
      c.strokeStyle = `rgba(${JADE},.3)`; c.lineWidth = 1; c.beginPath();
      for (const q of z.str) {
        const d = frac(q[2] + (anim * 0.001 * spd) / span) * span;
        let X = X0 + q[0] * (X1 - X0), Y = Y0 + q[1] * (Y1 - Y0);
        if (Math.abs(ux) > Math.abs(uy)) X = ux > 0 ? X0 + d : X1 - d; else Y = uy > 0 ? Y0 + d : Y1 - d;
        c.moveTo(X - ux * len, Y - uy * len); c.lineTo(X, Y);
        c.moveTo(X - ux * 5 - uy * 3, Y - uy * 5 + ux * 3); c.lineTo(X, Y); c.lineTo(X - ux * 5 + uy * 3, Y - uy * 5 - ux * 3);
      }
      c.stroke();
      if (z.name) { const mx = (z.x0 + z.x1) / 2, my = Math.min(w.H - 60, z.y1 - 60); this.label(c, z.name, this.sx(mx, my), this.sy(mx, my), this.fs * 0.9, `rgba(${JADE},.7)`, 'middle'); }
      c.strokeStyle = `rgba(${JADE},.2)`; c.setLineDash([2, 6]); c.strokeRect(X0, Y0, X1 - X0, Y1 - Y0); c.setLineDash([]);
    }

    // 引力的波纹：吸的往里收，推的往外荡
    for (const b of w.gravs) {
      bodyAt(b, T, P);
      const X = this.sx(P.x, P.y), Y = this.sy(P.x, P.y), R0 = b.r * s, hole = b.kind === 'hole';
      const Ro = clamp(Math.sqrt(Math.abs(b.mu) / 28), b.r + 50, 460) * s, n = hole ? 4 : 3;
      const col = hole ? '255,170,80' : (STYLES[b.style] || STYLES.ink).glow;
      c.lineWidth = 1;
      for (let i = 0; i < n; i++) {
        const p = this.reduce ? (i + 0.5) / n : frac(now * (hole ? 0.00022 : 0.00012) + i / n);
        const rad = b.mu > 0 ? Ro - (Ro - R0) * p : R0 + (Ro - R0) * p;
        c.strokeStyle = `rgba(${col},${Math.sin(Math.PI * p) * (hole ? 0.24 : 0.17)})`;
        c.beginPath(); c.arc(X, Y, rad, 0, TAU); c.stroke();
      }
    }

    // 卫星的轨道
    c.strokeStyle = `rgba(${PAPER},.13)`; c.lineWidth = 1; c.setLineDash([2, 7]);
    for (const o of this.orbits) { c.beginPath(); c.arc(this.sx(o[0], o[1]), this.sy(o[0], o[1]), o[2] * s, 0, TAU); c.stroke(); }
    c.setLineDash([]);

    // 传送洞之间的连线
    for (const q of w.gates) if (!(q.idx & 1)) {
      const o = w.gates[q.pair];
      c.strokeStyle = `rgba(${q.hue ? ROSE : JADE},.13)`; c.setLineDash([1, 9]); c.beginPath(); c.moveTo(this.sx(q.x, q.y), this.sy(q.x, q.y)); c.lineTo(this.sx(o.x, o.y), this.sy(o.x, o.y)); c.stroke(); c.setLineDash([]);
    }

    // 上一趟的轨迹、悟空指的路
    if (G.lastTrail && G.lastTrail.length > 3) { c.strokeStyle = `rgba(${PAPER},.2)`; c.lineWidth = 1; c.setLineDash([4, 6]); this.poly(G.lastTrail, 0, G.lastTrail.length); c.setLineDash([]); }
    if (G.hint && G.hint.a > 0) {
      const a = Math.min(1, G.hint.a);
      c.strokeStyle = `rgba(${JADE},${0.75 * a})`; c.lineWidth = 1.6; c.setLineDash([2, 7]); this.poly(G.hint.path, 0, G.hint.path.length); c.setLineDash([]);
      for (let i = 0; i < G.hint.marks.length; i += 2) {
        const X = this.sx(G.hint.marks[i], G.hint.marks[i + 1]), Y = this.sy(G.hint.marks[i], G.hint.marks[i + 1]);
        c.beginPath(); c.arc(X, Y, 9, 0, TAU); c.stroke();
        this.label(c, '筋斗', X, Y - 13, 13, `rgba(${JADE},${a})`, 'bottom');
      }
    }

    c.drawImage(this.st, 0, 0, v.W, v.H);

    // 传送洞
    for (const q of w.gates) {
      const X = this.sx(q.x, q.y), Y = this.sy(q.x, q.y), r = q.r * s, col = q.hue ? ROSE : JADE, dir = q.idx & 1 ? -1 : 1;
      const g = c.createRadialGradient(X, Y, 0, X, Y, r * 1.5); g.addColorStop(0, `rgba(${col},.3)`); g.addColorStop(1, `rgba(${col},0)`);
      c.fillStyle = g; c.beginPath(); c.arc(X, Y, r * 1.5, 0, TAU); c.fill();
      c.fillStyle = 'rgba(6,7,15,.75)'; c.beginPath(); c.arc(X, Y, r, 0, TAU); c.fill();
      c.strokeStyle = `rgba(${col},.95)`; c.lineWidth = 1.6;
      for (let k = 0; k < 3; k++) { const a0 = anim * 0.0022 * dir + (k * TAU) / 3; c.beginPath(); c.arc(X, Y, r * (0.42 + 0.26 * k), a0, a0 + 2.3); c.stroke(); }
    }

    // 取件圈
    for (let i = 0; i < w.picks.length; i++) {
      if (st.picked & (1 << i)) continue;
      const p = w.picks[i], X = this.sx(p.x, p.y), Y = this.sy(p.x, p.y), r = p.r * s;
      c.save(); c.translate(X, Y); c.rotate(anim * 0.0005);
      c.strokeStyle = `rgba(${GOLD},.9)`; c.lineWidth = 1.5; c.setLineDash([6, 5]); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); c.restore();
      c.setLineDash([]);
      this.label(c, p.glyph, X, Y + 1, Math.max(13, r * 1.05), `rgba(${GOLD},.95)`, 'middle');
    }

    // 会动的天体
    for (const m of w.movers) {
      bodyAt(m, T, P); const X = this.sx(P.x, P.y), Y = this.sy(P.x, P.y);
      if (m.kind === 'rock') this.rock(c, m, X, Y);
      else { this.sprite(c, m, X, Y); if (m.name) this.label(c, m.name, X, Y + m.r * s + 5, this.fs * 0.9, `rgba(${PAPER},.82)`); }
    }

    // 黑洞
    for (const b of w.solids) if (b.kind === 'hole') {
      const X = this.sx(b.x, b.y), Y = this.sy(b.x, b.y), r = b.r * s;
      const g = c.createRadialGradient(X, Y, r * 0.8, X, Y, r * 3.2); g.addColorStop(0, 'rgba(255,170,80,.5)'); g.addColorStop(1, 'rgba(255,170,80,0)');
      c.fillStyle = g; c.beginPath(); c.arc(X, Y, r * 3.2, 0, TAU); c.fill();
      c.lineWidth = 1.6;
      for (let k = 0; k < 4; k++) { const a0 = (-anim * 0.0019) / (1 + k * 0.5) + k * 1.7; c.strokeStyle = `rgba(${k % 2 ? CIN : GOLD},.85)`; c.beginPath(); c.arc(X, Y, r * (1.22 + k * 0.4), a0, a0 + 2.6); c.stroke(); }
      c.fillStyle = '#000'; c.beginPath(); c.arc(X, Y, r * 0.97, 0, TAU); c.fill();
      c.strokeStyle = `rgba(${GOLD},.9)`; c.lineWidth = 1.2; c.stroke();
    }

    // 收件星的标记
    const tb = w.target;
    if (tb && !w.def.attract) {
      bodyAt(tb, T, P);
      const X = this.sx(P.x, P.y), Y = this.sy(P.x, P.y), R = tb.r * s, ready = st.picked === w.allPicked;
      const hot = G.aim && G.aim.pv && G.aim.pv.ev === EV.DELIVER, pulse = 0.5 + 0.5 * Math.sin(anim * 0.004);
      c.strokeStyle = ready ? `rgba(${GOLD},${hot ? 0.95 : 0.3 + 0.35 * pulse})` : 'rgba(154,149,138,.45)'; c.lineWidth = hot ? 2.5 : 1.5;
      c.beginPath(); c.arc(X, Y, R + 6 + pulse * 5, 0, TAU); c.stroke();
      const q = clamp(15 * s, 8.5, 13), bx = X + R * 0.74, by = Y - R * 0.74;
      c.fillStyle = ready ? `rgb(${CIN})` : '#5d5852'; c.beginPath(); c.roundRect(bx - q, by - q, q * 2, q * 2, 3); c.fill();
      c.strokeStyle = 'rgba(255,235,210,.4)'; c.lineWidth = 1; c.stroke();
      c.font = `${q * 1.55}px ${DISPLAY}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff3e0'; c.fillText('收', bx, by + 1);
    }

    // 这一趟的轨迹
    const sh = G.ship, SX = this.sx(sh.x, sh.y), SY = this.sy(sh.x, sh.y), tr = G.trail, n = tr ? tr.length : 0;
    if (n > 3) {
      const live = G.mode === 'fly' || G.mode === 'plan' || G.mode === 'demo';
      const tx = live ? SX : null, ty = live ? SY : null;
      c.strokeStyle = `rgba(${GOLD},.42)`; c.lineWidth = 1.3; this.poly(tr, G.trailFrom || 0, n, tx, ty);
      if (live) for (let k = 0; k < 3; k++) {
        const a = Math.max(G.trailFrom || 0, (n - 60 + k * 20) & ~1);
        c.strokeStyle = `rgba(255,236,170,${0.2 + 0.22 * k})`; c.lineWidth = 2 + k; this.poly(tr, a, n, tx, ty);
      }
    }
    if (G.marks) for (let i = 0; i < G.marks.length; i += 2) {
      c.strokeStyle = `rgba(${PAPER},.75)`; c.lineWidth = 1.2; c.beginPath(); c.arc(this.sx(G.marks[i], G.marks[i + 1]), this.sy(G.marks[i], G.marks[i + 1]), 4.5, 0, TAU); c.stroke();
    }

    // 粒子与光圈
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i]; r.t += dt; const u = r.t / r.life;
      if (u >= 1) { this.rings.splice(i, 1); continue; }
      c.strokeStyle = `rgba(${r.col},${(1 - u) * 0.9})`; c.lineWidth = r.lw; c.beginPath();
      c.arc(this.sx(r.x, r.y), this.sy(r.x, r.y), (r.r0 + (r.r1 - r.r0) * (1 - (1 - u) * (1 - u))) * s, 0, TAU); c.stroke();
    }
    for (let i = this.parts.length - 1; i >= 0; i--) {
      const p = this.parts[i]; p.t += dt;
      if (p.t >= p.life) { this.parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 1.6; p.vy *= 1 - dt * 1.6;
      c.fillStyle = `rgba(${p.col},${1 - p.t / p.life})`; c.beginPath(); c.arc(this.sx(p.x, p.y), this.sy(p.x, p.y), p.size, 0, TAU); c.fill();
    }

    if (sh.show) this.ship(SX, SY, sh.hx, sh.hy, G.mode === 'plan');
    if (G.aim) this.aim(G, G.aim, SX, SY);

    // 飞出画面时，在边上指一下
    if (sh.show && (SX < 0 || SX > v.W || SY < v.top * 0.4 || SY > v.H)) {
      const X = clamp(SX, 18, v.W - 18), Y = clamp(SY, v.top * 0.4 + 18, v.H - 18), a = Math.atan2(SY - Y, SX - X);
      c.save(); c.translate(X, Y); c.rotate(a); c.fillStyle = `rgb(${GOLD})`; c.beginPath(); c.moveTo(10, 0); c.lineTo(-6, -7); c.lineTo(-6, 7); c.closePath(); c.fill(); c.restore();
    }
  }

  /** 筋斗云和它驮的包裹。云身始终是正的，云尾拖在飞行方向的后面。 */
  ship(X, Y, hx, hy, held) {
    const c = this.ctx, k = clamp(this.view.s * 1.9, 1.3, 2.2);
    c.save(); c.translate(X, Y); c.scale(k, k);
    if (held) { c.strokeStyle = `rgba(${GOLD},.8)`; c.lineWidth = 1; c.setLineDash([2, 3]); c.beginPath(); c.arc(0, 0, 17, 0, TAU); c.stroke(); c.setLineDash([]); }
    c.fillStyle = '#f4ecd8';
    for (let i = 4; i >= 1; i--) { c.globalAlpha = 1 - i * 0.17; c.beginPath(); c.arc(-hx * (3 + i * 5.6), -hy * (3 + i * 5.6) + 4, 5.6 - i * 0.95, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
    c.beginPath(); c.arc(-6, 5, 5.2, 0, TAU); c.arc(0.5, 6, 6.2, 0, TAU); c.arc(6.5, 5, 4.8, 0, TAU); c.fill();
    c.strokeStyle = `rgba(${GOLD},.95)`; c.lineWidth = 1.1; c.lineCap = 'round';
    c.beginPath(); c.arc(-5.6, 5.4, 2.6, 0.4, 4.9); c.stroke();
    c.beginPath(); c.arc(6.2, 5.2, 2.2, -1.9, 2.6); c.stroke();
    // 包裹：一只扎了红绳的匣子
    c.fillStyle = '#c9a063'; c.strokeStyle = '#6d4a1c'; c.lineWidth = 0.9;
    c.beginPath(); c.rect(-5, -8, 10, 9); c.fill(); c.stroke();
    c.strokeStyle = `rgb(${CIN})`; c.lineWidth = 1.3; c.beginPath(); c.moveTo(0, -8); c.lineTo(0, 1); c.moveTo(-5, -3.5); c.lineTo(5, -3.5); c.stroke();
    c.restore();
  }

  /** 瞄准：皮筋、预览点、结局标记、卫星的虚影。 */
  aim(G, a, X, Y) {
    const c = this.ctx, s = this.view.s, A = a.alpha == null ? 1 : a.alpha, w = this.world, P = this.tmp;
    if (a.px || a.py) { const an = Math.atan2(a.py, a.px); c.strokeStyle = `rgba(${PAPER},${0.4 * A})`; c.lineWidth = 1; c.beginPath(); c.arc(X, Y, G.maxDrag, an - 0.14, an + 0.14); c.stroke(); }
    if (G.lastAim && G.mode === 'aim' && !a.ghost) {
      c.strokeStyle = `rgba(${PAPER},.3)`; c.setLineDash([3, 4]); c.beginPath(); c.moveTo(X, Y); c.lineTo(X + G.lastAim.px, Y + G.lastAim.py); c.stroke(); c.setLineDash([]);
      c.beginPath(); c.arc(X + G.lastAim.px, Y + G.lastAim.py, 4, 0, TAU); c.stroke();
    }
    const pv = a.pv;
    if (pv && a.ok) {
      c.fillStyle = `rgb(${GOLD})`;
      for (let i = 0; i < pv.n; i++) {
        const wx = a.pts[2 * i]; if (wx !== wx) continue;
        const u = i / Math.max(1, pv.n - 1);
        c.globalAlpha = (1 - u * 0.78) * 0.92 * A;
        c.beginPath(); c.arc(this.sx(wx, a.pts[2 * i + 1]), this.sy(wx, a.pts[2 * i + 1]), 2.4 - u * 1.2, 0, TAU); c.fill();
      }
      c.globalAlpha = A;
      const EX = this.sx(pv.x, pv.y), EY = this.sy(pv.x, pv.y);
      if (pv.ev === EV.HIT || pv.ev === EV.EARLY) {
        c.strokeStyle = pv.ev === EV.HIT ? `rgb(${CIN})` : 'rgb(154,149,138)'; c.lineWidth = 2.5;
        c.beginPath(); c.moveTo(EX - 6, EY - 6); c.lineTo(EX + 6, EY + 6); c.moveTo(EX + 6, EY - 6); c.lineTo(EX - 6, EY + 6); c.stroke();
        if (pv.ev === EV.EARLY) this.label(c, '还没取件', EX, EY - 12, 13, `rgba(${PAPER},.9)`, 'bottom');
      } else if (pv.ev === EV.DELIVER) {
        c.strokeStyle = `rgb(${GOLD})`; c.lineWidth = 2; c.beginPath(); c.arc(EX, EY, 7, 0, TAU); c.stroke(); c.beginPath(); c.arc(EX, EY, 12, 0, TAU); c.stroke();
      } else if (pv.ev === EV.LOST) this.label(c, '出界', EX, EY, 13, `rgb(${CIN})`, 'middle');
      else if (pv.ev === EV.EMPTY) this.label(c, '气尽', EX, EY - 8, 13, `rgb(${CIN})`, 'bottom');
      // 预览尽头那一刻，会动的天体在哪儿
      if (w.movers.length && pv.t - G.s.t > 0.2) {
        c.strokeStyle = `rgba(${PAPER},.5)`; c.lineWidth = 1; c.setLineDash([3, 3]);
        for (const m of w.movers) { bodyAt(m, pv.t, P); c.beginPath(); c.arc(this.sx(P.x, P.y), this.sy(P.x, P.y), m.r * s, 0, TAU); c.stroke(); }
        c.setLineDash([]);
      }
    }
    // 皮筋
    c.globalAlpha = A;
    const HX = X + a.px, HY = Y + a.py;
    c.strokeStyle = a.ok ? `rgb(${CIN})` : 'rgba(154,149,138,.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(X, Y); c.lineTo(HX, HY); c.stroke();
    if (a.direct && a.ok) {
      const an = Math.atan2(a.py, a.px);
      c.fillStyle = `rgb(${CIN})`; c.beginPath(); c.moveTo(HX + Math.cos(an) * 9, HY + Math.sin(an) * 9); c.lineTo(HX + Math.cos(an + 2.5) * 7, HY + Math.sin(an + 2.5) * 7); c.lineTo(HX + Math.cos(an - 2.5) * 7, HY + Math.sin(an - 2.5) * 7); c.closePath(); c.fill();
    } else { c.fillStyle = `rgb(${PAPER})`; c.beginPath(); c.arc(HX, HY, 4.5, 0, TAU); c.fill(); c.stroke(); }
    if (a.ok && !a.ghost) {
      c.font = `600 13px ${BODY}`; c.textAlign = 'center'; c.textBaseline = 'middle';
      const m = Math.hypot(a.px, a.py) || 1, lx = HX + (a.px / m) * 20, ly = HY + (a.py / m) * 20, txt = '−' + Math.round(a.cost);
      c.lineWidth = 3; c.strokeStyle = 'rgba(6,7,15,.85)'; c.strokeText(txt, lx, ly); c.fillStyle = `rgb(${PAPER})`; c.fillText(txt, lx, ly);
    }
    if (a.ghost && a.finger) { // 教学：一根手指的示意
      c.globalAlpha = A * 0.9; c.strokeStyle = `rgb(${PAPER})`; c.lineWidth = 1.5;
      c.beginPath(); c.arc(a.finger[0], a.finger[1], 15, 0, TAU); c.stroke();
      c.fillStyle = `rgba(${PAPER},.35)`; c.beginPath(); c.arc(a.finger[0], a.finger[1], 9, 0, TAU); c.fill();
      c.setLineDash([2, 5]); c.beginPath(); c.moveTo(a.finger[2], a.finger[3]); c.lineTo(a.finger[0], a.finger[1]); c.stroke(); c.setLineDash([]);
      this.label(c, a.finger[4], a.finger[0], a.finger[1] + 22, 15, `rgb(${PAPER})`);
    }
    c.globalAlpha = 1;
  }
}
