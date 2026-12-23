// 合成：把三维画面、字幕、幕名、片尾职员表画到同一张画布上，一帧一张，交给编码器。
// 尺寸、颜色、淡入淡出都照放映厅的样式（style.css、ui.js 的 hud），只是改用画布来写，这样哪个浏览器导出来都一样。
import { clamp, smooth } from '../lib/util.js';
import { CAST, CREW, FILM, LAST } from '../credits.js';

const INK = '8,7,12', GOLD = '#dfb566', HI = '#f8e6b8', SHELL = '#efe6d2', FONT = { brush: '"DNbrush","Xingkai SC","STXingkai","KaiTi","Kaiti SC",serif', head: '"DNhead","Songti SC","STSong","SimSun",serif', text: '"DNtext","Songti SC","STSong","SimSun",serif' };
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return [c, c.getContext('2d')]; };
/** 一行字的宽。gap 是字距（em） */
const wide = (g, s, size, gap) => { let w = 0; for (const c of s) w += g.measureText(c).width + gap * size; return w; };
/** 逐字写一行，字距自己算：画布自带的 letterSpacing 老一点的浏览器没有 */
function row(g, s, x, y, { font, size, gap = 0, color }) { g.font = `${size}px ${FONT[font]}`; g.fillStyle = color; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; for (const c of s) { g.fillText(c, x, y); x += g.measureText(c).width + gap * size; } return x; }
/** 竖着写：一字一格往下排。y 是头一格的上沿，cx 是中线 */
function column(g, s, cx, y, { font, size, gap = 0, color }) { g.font = `${size}px ${FONT[font]}`; g.fillStyle = color; g.textBaseline = 'alphabetic'; g.textAlign = 'center'; for (const c of s) { g.fillText(c, cx, y + size * 0.88); y += size * (1 + gap); } return y; }
/** 影子叠在字底下：L = [[模糊, 下移, 颜色], …]，模糊照 CSS 的 text-shadow 算法 */
function shaded(src, L) { const [c, g] = sheet(src.width, src.height); for (const [b, dy, col] of L) { g.shadowBlur = b; g.shadowOffsetY = dy; g.shadowColor = col; g.drawImage(src, 0, 0); } g.shadowColor = 'transparent'; g.drawImage(src, 0, 0); return c; }
/** 毛笔字的毛边：把轮廓轻轻揉毛，同页面上的 #rough 滤镜 */
function rough(c, k) {
  const g = c.getContext('2d'), { width: w, height: h } = c, a = g.getImageData(0, 0, w, h), o = g.createImageData(w, h), A = a.data, O = o.data, rnd = (x, y, s) => { let n = Math.imul(x * 374761393 + y * 668265263 + s * 974711, 1274126177); n ^= n >>> 15; n = Math.imul(n, 2246822519); return ((n ^ (n >>> 13)) >>> 0) / 4294967295; };
  const noise = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v), m = rnd(i, j, s), n = rnd(i, j + 1, s); return m + (rnd(i + 1, j, s) - m) * p + (n + (rnd(i + 1, j + 1, s) - n) * p - m - (rnd(i + 1, j, s) - m) * p) * q; }, f = 0.09 / k, amp = 2.6 * k;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const d = (s) => (noise(x * f, y * f, s) * 2 + noise(x * f * 2, y * f * 2, s + 9)) / 3 - 0.5, X = clamp(x + d(1) * amp, 0, w - 1.001), Y = clamp(y + d(2) * amp, 0, h - 1.001), i = X | 0, j = Y | 0, u = X - i, v = Y - j, n = (y * w + x) * 4, m = (j * w + i) * 4;
    for (let q = 0; q < 4; q++) O[n + q] = q < 3 ? A[(Math.round(Y) * w + Math.round(X)) * 4 + q] || A[m + q] : A[m + 3] * (1 - u) * (1 - v) + A[m + 7] * u * (1 - v) + A[m + w * 4 + 3] * (1 - u) * v + A[m + w * 4 + 7] * u * v;
  } g.putImageData(o, 0, 0); return c;
}

export class Paint {
  /** lines：ui.js 排好的字幕时间表；end：片尾从第几秒起（没有片尾就给 Infinity）；total：视频多长 */
  constructor({ w, h, lines, end = Infinity, total = Infinity }) {
    this.tall = h > w; this.lines = lines; this.end = end; this.total = total; this.c = document.createElement('canvas'); this.c.width = this.w = w; this.c.height = this.h = h; this.g = this.c.getContext('2d', { alpha: false }); this.cards = new Map();
    // 横屏照放映厅：2.2:1 的画幅，上边留窄一点，下边的黑边写字幕。竖屏画面铺满
    const ph = this.tall ? h : 2 * Math.round(w / 4.4); this.box = [0, this.tall ? 0 : Math.round((h - ph) * 0.32), w, ph]; this.g.fillStyle = '#000'; this.g.fillRect(0, 0, w, h);
  }
  /** 三维画面这一刻该画多大：正片是画幅的大小，片尾铺满 */
  size(T) { return T >= this.end ? [this.w, this.h] : [this.box[2], this.box[3]]; }
  /** 字体在页面里内嵌着，先叫它们就位，不然头几句会用系统字体写出来 */
  static ready() { return Promise.all([['brush', '大'], ['brush', '就'], ['head', '第'], ['text', '灯']].map(([f, s]) => document.fonts?.load(`40px ${FONT[f].split(',')[0]}`, s))).catch(() => {}); }

  // —— 字幕：一句画好一张小图，淡入淡出时只改透明度
  sub(x) {
    if (this.now?.x === x) return this.now; const { tall, w } = this, l = x.l, text = l.sub || l.text, who = l.who && l.who !== '旁白' ? l.who : '', [t, g] = sheet(1, 1);
    // 横屏：名字在前、台词在后，写在下边的黑边里。竖屏：名字单独一行，在台词上头
    const lay = (z) => { const n = z * 0.7; g.font = `${z}px ${FONT.text}`; const tw = wide(g, text, z, 0.045) - 0.045 * z; g.font = `${n}px ${FONT.head}`; const nw = who ? wide(g, who, n, 0.14) - 0.14 * n : 0; return { z, n, tw, nw, W: tall ? Math.max(tw, nw) : tw + (who ? nw + n * 1.14 : 0), H: z * 1.42 + (tall && who ? n * 1.42 : 0) }; }; let q = lay(w * (tall ? 0.052 : 0.0225)); const max = w * (tall ? 0.89 : 0.8); if (q.W > max) q = lay((q.z * max) / q.W);
    const { z, n, tw, nw, W, H } = q, pad = z * 1.6, base = pad + H - z * 0.42; t.width = Math.ceil(W + pad * 2); t.height = Math.ceil(H + pad * 2);
    if (who) row(g, who, pad + (tall ? (W - nw) / 2 : 0), tall ? pad + n * 1.06 : base - z * 0.063, { font: 'head', size: n, gap: 0.14, color: tall ? '#f0cf92' : '#d9b877' }); row(g, text, pad + (tall ? (W - tw) / 2 : W - tw), base, { font: 'text', size: z, gap: 0.045, color: '#f6efdf' });
    const k = z / 36, B = 'rgba(0,0,0,'; let c = shaded(t, tall ? [[24 * k, 0, B + '.9)'], [11 * k, 0, B + '1)'], [4 * k, 1.2 * k, B + '1)'], [2.4 * k, 0, B + '1)']] : [[8 * k, 0, B + '.8)'], [2 * k, k, B + '1)']]);
    if (tall) { // 画面铺满，字压在画上：白玉大殿那样的亮处，底下垫一团淡淡的暗影
      const [d, p] = sheet(w, H + pad * 4), R = w * 0.62, f = p.createRadialGradient(0, 0, 0, 0, 0, R); for (const [o, a] of [[0, 0.46], [0.5, 0.3], [1, 0]]) f.addColorStop(o, `rgba(${INK},${a})`);
      p.save(); p.translate(w / 2, d.height / 2); p.scale(1, (H / 2 + pad * 1.6) / R); p.fillStyle = f; p.fillRect(-R, -R, R * 2, R * 2); p.restore(); p.drawImage(c, (w - c.width) / 2, (d.height - c.height) / 2); c = d;
    }
    const y = tall ? this.h * 0.775 : this.box[1] + this.box[3] + (this.h - this.box[1] - this.box[3]) * 0.47; return (this.now = { x, c, px: Math.round((w - c.width) / 2), py: Math.round(y - c.height / 2) });
  }

  // —— 幕名：像毛笔从上往下写出来，停一会儿，再淡掉
  card(c) {
    let s = this.cards.get(c); if (s) return s; const { tall, w } = this, [, by, , bh] = this.box, u = tall ? w / 390 : this.h / 1080, S = tall ? w * 0.13 : clamp(bh * 0.122, 34 * u, 128 * u), L = clamp(w * 0.062, 22 * u, 130 * u), I = `rgba(${INK},1)`, pad = S * 0.6;
    const no = c.no || '', ns = c.small ? Math.max(18 * u, S * 0.34) : Math.max(17 * u, S * 0.28), nh = [...no].length * ns * 1.42, [n, a] = sheet(ns + pad * 2, nh + pad * 2); column(a, no, n.width / 2, pad, { font: 'head', size: ns, gap: 0.42, color: HI }); const num = shaded(n, [[14 * u, 0, I], [6 * u, 0, I], [3 * u, u, I]]);
    if (c.small) s = { num, nx: w - L - ns / 2 - n.width / 2, ny: by + clamp(bh * 0.1, 20 * u, tall ? 1e9 : 110 * u) - pad };
    else {
      const k = [...c.name].length, ph = S * (0.18 + k * 1.02 + 0.2), all = nh + ns * 0.7 + ph, y0 = by + bh * (tall ? 0.42 : 0.5) - all / 2, cx = L + S * 0.53, [b, g] = sheet(S * 1.06 + pad * 2, ph + pad * 2); column(g, c.name, b.width / 2, pad + S * 0.08, { font: 'brush', size: S, gap: 0.02, color: '#fbf0d8' }); rough(b, S / 106);
      s = { num, nx: cx - n.width / 2, ny: y0 - pad, ink: shaded(b, [[S * 0.32, 0, 'rgba(6,5,10,.85)'], [8 * u, 2 * u, 'rgba(6,5,10,.7)']]), ix: cx - b.width / 2, iy: y0 + nh + ns * 0.7 - pad, ph, pad, veil: L + S * (tall ? 3.4 : 4.6) };
      s.tmp = sheet(b.width, b.height);
    } this.cards.set(c, s); return s;
  }
  drawCard(shot, u) {
    const c = shot.card; if (!c) return; const w = u - (c.at ?? 0.7), len = c.dur ?? 3.2; if (w < 0 || w > len) return; const { g } = this, s = this.card(c), a = smooth((len - w) / 0.8), [bx, by, bw, bh] = this.box; g.save(); g.beginPath(); g.rect(bx, by, bw, bh); g.clip(); g.globalAlpha = a;
    if (s.ink) { // 背后一条从左边漫出来的暗影：白金大殿上，浅字才站得住
      const q = g.createLinearGradient(0, 0, s.veil, 0); for (const [p, k] of [[0, 0.86], [0.34, 0.74], [0.68, 0.3], [1, 0]]) q.addColorStop(p, `rgba(${INK},${k})`); g.fillStyle = q; g.fillRect(0, by, s.veil, bh);
      const [t, m] = s.tmp, e = smooth(w / 1.25) * 1.18; m.globalCompositeOperation = 'copy'; m.drawImage(s.ink, 0, 0); m.globalCompositeOperation = 'destination-in'; const y0 = s.pad + (e - 0.18) * s.ph, y1 = s.pad + e * s.ph, k = m.createLinearGradient(0, y0, 0, y1); k.addColorStop(0, '#000'); k.addColorStop(1, 'transparent'); m.fillStyle = k; m.fillRect(0, 0, t.width, t.height); g.drawImage(t, s.ix, s.iy);
    }
    g.globalAlpha = a * smooth((w - 0.15) / 0.7); g.drawImage(s.num, s.nx, s.ny); g.restore();
  }

  // —— 片尾：左边（竖屏在上边）职员表慢慢升，走路的人在旁边
  roll() {
    if (this.R) return this.R; const { tall, w, h } = this, u = tall ? w / 390 : h / 1080, vh = h / 100, t = (tall ? 14 : 22.14) * u, W = tall ? Math.min(w - 40 * u, 440 * u) : clamp(t * 27, 300 * u, w * 0.4), x = tall ? (w - W) / 2 : clamp(w * 0.05, 20 * u, 96 * u), view = h * (tall ? 0.58 : 0.71), I = `rgba(${INK},1)`, side = 24 * u;
    const fin = clamp(12.6 * vh, 58 * u, 118 * u), rows = CREW.map(([a, b]) => [a, FILM[a] || b]), hh = t * 1.16 * 1.6, dt = t * 1.03, rh = dt * 1.6, col = t * 5.6, tot = (n) => hh + 22 * u + n * rh + (n - 1) * 13 * u + 88 * u, pad = (tall ? 22 : 30) * vh, H = pad + fin + pad + tot(CAST.length) + tot(rows.length) + 10 * vh + t * 1.34 * 3.2 + 14 * u + (tall ? 29 : 27) * vh;
    const [c, g] = sheet(W + side * 2, H), mid = side + W / 2, center = (s, y, o) => { g.font = `${o.size}px ${FONT[o.font]}`; const n = wide(g, s, o.size, o.gap) - o.gap * o.size; row(g, s, mid - n / 2, y, o); }; let y = pad;
    { const [f, q] = sheet(W, fin * 1.3); q.font = `${fin}px ${FONT.brush}`; const n = wide(q, '剧终', fin, 0.1) - 0.1 * fin; row(q, '剧终', (W - n) / 2, fin * 1.03, { font: 'brush', size: fin, gap: 0.1, color: '#fbf0d8' }); rough(f, fin / 106); g.drawImage(f, side, y - fin * 0.15); } y += fin + pad;
    for (const [name, L] of [['出场', CAST], ['分工', rows]]) { center(name, y + hh / 2 + t * 0.42, { font: 'head', size: t * 1.16, gap: 0.6, color: GOLD }); y += hh + 22 * u; for (const [a, b] of L) { g.font = `${dt}px ${FONT.head}`; row(g, a, side + col - wide(g, a, dt, 0.1), y + rh / 2 + dt * 0.36, { font: 'head', size: dt, gap: 0.1, color: HI }); row(g, b, side + col + 24 * u, y + t * 0.775 + t * 0.36, { font: 'text', size: t, color: SHELL }); y += rh + 13 * u; } y += 75 * u; }
    y += 10 * vh; LAST.forEach((s, i) => { center(s, y + t * 1.34 * 1.16, { font: 'text', size: t * 1.34, gap: 0.12, color: i ? HI : SHELL }); y += t * 1.34 * 1.6 + 14 * u; });
    const M = sheet(c.width, view); return (this.R = { c: shaded(c, [[8 * u, 0, I], [3 * u, u, I]]), M, x: x - side, view, max: H - view });
  }
  /** 片尾走到第 t 秒，表滚到哪儿：匀速，起步和停下各缓一缓（同 ui.js 的 rollTo） */
  static scroll(t, len = 70) { const e = 0.06, u = clamp((t - 4.5) / (Math.max(40, len + 1 - 9) - 4.5)); return (u < e ? (u * u) / (2 * e) : u > 1 - e ? 1 - e - ((1 - u) * (1 - u)) / (2 * e) : u - e / 2) / (1 - e); }
  drawEnd(t) {
    const { g, w, h, tall } = this, R = this.roll(), a = smooth((t - 1) / 2.4); if (a <= 0) return; g.save(); g.globalAlpha = a;
    if (!this.dim) { const [d, q] = sheet(w, h), f = tall ? q.createLinearGradient(0, 0, 0, h) : q.createLinearGradient(0, 0, w, 0); for (const [p, k] of tall ? [[0, 0.8], [0.4, 0.72], [0.54, 0.3], [0.64, 0]] : [[0, 0.88], [0.22, 0.78], [0.35, 0.42], [0.5, 0]]) f.addColorStop(p, `rgba(${INK},${k})`); q.fillStyle = f; q.fillRect(0, 0, w, h); if (!tall) { q.globalCompositeOperation = 'destination-in'; const m = q.createLinearGradient(0, 0, 0, h); m.addColorStop(0.48, '#000'); m.addColorStop(0.68, 'rgba(0,0,0,.25)'); q.fillStyle = m; q.fillRect(0, 0, w, h); } this.dim = d; } // 字底下的暗影，到路面以上为止
    g.drawImage(this.dim, 0, 0); const [c, m] = R.M; m.globalCompositeOperation = 'copy'; m.drawImage(R.c, 0, -R.max * Paint.scroll(t)); m.globalCompositeOperation = 'destination-in'; const k = m.createLinearGradient(0, 0, 0, R.view); for (const [p, o] of [[0.04, 0], [0.26, 1], [0.78, 1], [0.99, 0]]) k.addColorStop(p, `rgba(0,0,0,${o})`); m.fillStyle = k; m.fillRect(0, 0, c.width, c.height); g.drawImage(c, R.x, 0); g.restore();
  }

  /** 画一帧：view 是三维画布，shot、u 是正在演的镜头和镜内秒数 */
  draw(view, T, shot, u) {
    const { g, w, h } = this, [x, y, bw, bh] = this.box; if (T >= this.end) { g.drawImage(view, 0, 0, w, h); this.drawEnd(T - this.end); const k = smooth((T - this.total + 1.3) / 1.1); if (k > 0) { g.fillStyle = `rgba(0,0,0,${k})`; g.fillRect(0, 0, w, h); } return this.c; }
    if (!this.tall) { g.fillStyle = '#000'; g.fillRect(0, y + bh, w, h - y - bh); } g.drawImage(view, x, y, bw, bh); this.drawCard(shot, u);
    let q = null; for (const l of this.lines) { if (l.at > T) break; if (T < l.end) q = l; } if (q) { const s = this.sub(q); g.globalAlpha = Math.min(smooth((T - q.at + 0.05) / 0.16), smooth((q.end - T) / 0.22)); g.drawImage(s.c, s.px, s.py); g.globalAlpha = 1; } return this.c;
  }
}
