// 出片：不录屏，按每秒三十格把整部片子一格一格重画一遍，画多久都行，画完是多少就是多少，不会掉帧。
//   const reel = new Reel(film, 字幕时间表);
//   const blob = await reel.run({ tall, credits, ...spec({...}), conf: await encoder(...), sound: await track() }, (进度) => {…});   reel.stop() 半路停下
// 画面每格：三维画一遍 → paint.js 压上字幕幕名 → yuv.js 转颜色 → 浏览器自带的 H.264 编码器 → mp4.js 收进盒子。声音是事先压好的整条（track.js），原样放进去。
import { unpack } from '../lib/abc91.js';
import { Q, TIERS } from '../engine/globals.js';
import { lodEager } from '../engine/passes.js';
import { hop } from '../engine/jobs.js';
import { tallWin } from '../shuping.js';
import { Mp4, Track } from './mp4.js';
import { Paint } from './paint.js';
import { Yuv, COLOR } from './yuv.js';

export const FPS = 30, STOP = Symbol('观众叫停'), END = 72; // 片尾：静一秒，曲子七十秒，再留一秒收黑
const now = () => performance.now();
/** 等屏幕刷新一次，预览和进度条才画得出来；页面在后台时不等 */
const show = () => (document.hidden ? hop() : new Promise((r) => { const t = setTimeout(r, 250); requestAnimationFrame(() => { clearTimeout(t); r(); }); }));
const wait = (el, ev, ms) => new Promise((r) => { const t = setTimeout(f, ms); function f() { clearTimeout(t); el.removeEventListener(ev, f); r(); } el.addEventListener(ev, f); });

/** 两种画幅、两档清晰度各是多大、多少码率、大概多少兆。手机上（save）压得小一点：有的应用存不下两百兆以上的文件 */
export function spec({ tall, hi, credits = true, total, save }) { const [a, b] = hi ? [1920, 1080] : [1280, 720], rate = hi ? 8e6 : save ? 2.4e6 : 4.2e6, secs = total + (credits ? END : 0); return { w: tall ? b : a, h: tall ? a : b, rate, secs, bytes: (secs * (rate + 131000)) / 8 }; }

// —— 编码器
const CODECS = ['avc1.640028', 'avc1.4d0028', 'avc1.42e028', 'avc1.64001f', 'avc1.42001f'];
/** 光问它“行不行”不够，有的显卡嘴上答应、一开工就报错：真压两格试试 */
async function tryout(c) {
  let ok = false, bad = false; const { width: w, height: h } = c, e = new VideoEncoder({ output: (k) => { ok ||= k.byteLength > 0; }, error: () => { bad = true; } });
  try { e.configure(c); for (let i = 0; i < 3; i++) { const f = new VideoFrame(new Uint8Array((w * h * 3) / 2).fill(90 + i * 30), { format: 'I420', codedWidth: w, codedHeight: h, timestamp: Math.round((i * 1e6) / FPS), colorSpace: COLOR }); e.encode(f, { keyFrame: !i }); f.close(); } await Promise.race([e.flush(), new Promise((r) => setTimeout(r, 6000))]); } catch { bad = true; } try { e.close(); } catch { /* 已经关了 */ } return ok && !bad;
}
/** 找一个真能用的 H.264 编码器；没有就返回 null */
export async function encoder({ w, h, rate }) {
  if (!window.VideoEncoder || !window.VideoFrame) return null;
  for (const hardwareAcceleration of ['no-preference', 'prefer-software']) for (const codec of CODECS) {
    const c = { codec, width: w, height: h, bitrate: rate, framerate: FPS, bitrateMode: 'variable', latencyMode: 'quality', hardwareAcceleration, avc: { format: 'avc' } };
    try { if ((await VideoEncoder.isConfigSupported(c)).supported && (await tryout(c))) return c; } catch { /* 换下一个 */ }
  } return null;
}

// —— 声音：配音、配乐、片尾曲已经混好压好，导出时才去取
let mem = null;
export const track = () => (mem ??= load().then((b) => new Track(b), (e) => { mem = null; throw e; }));
async function load() {
  const tag = document.getElementById('aac'); if (tag) return unpack(tag.textContent, +tag.dataset.n); // 单文件版里就在页面上
  const take = (t) => unpack(t.slice(t.indexOf('"') + 1, t.lastIndexOf('"')), +t.slice(t.lastIndexOf(',') + 1, t.lastIndexOf(')')));
  try { const r = await fetch('track.js'); if (r.ok) return take(await r.text()); } catch { /* 双击打开的本地页面不许自己取文件，换下面的办法 */ }
  return new Promise((ok, no) => { window.__aac = (s, n) => ok(unpack(s, n)); const e = document.createElement('script'); e.src = 'track.js'; e.onerror = () => no(new Error('声音没取到')); document.body.append(e); });
}

export class Reel {
  constructor(film, lines) { this.film = film; this.lines = lines; this.off = false; }
  stop() { this.off = true; }
  /** 架机器：观众转着看过的角度先归零；竖屏换一扇窗来看（见 shuping.js），跳切到另一段窗的那一格不带运动模糊 */
  frame(tall) { let pad = null; const k = this.film.stage.peek; k.yaw = k.pitch = 0; this.film.cur = null; this.film.framing = tall ? (s, t) => { const x = tallWin(s, t); if (x && (pad?.s !== s || pad.seg !== x.seg)) { pad = { s, seg: x.seg }; this.film.stage.post.hasPrev = false; } return x; } : null; }
  /** 影片第 T 秒画一格，合成好。三维画布和合成必须在同一拍里做完，晚一步那张画布就空了 */
  one(paint, T) {
    const { film } = this, st = film.stage, view = st.r.domElement, [a, b] = paint.size(T), tail = T >= paint.end, shot = tail ? film.extras.end : film.at(T);
    if (view.width !== a || view.height !== b || st.post.w !== a || st.post.h !== b) { st.post.hh = paint.tall && !tail ? 1.96 : 1; st.r.setSize(a, b, false); st.resize(a, b); }
    if (tail) film.extra('end', T - paint.end); else film.show(T); return paint.draw(view, T, shot, tail ? 0 : T - shot.start);
  }
  /** 开工前先看一眼这个画幅长什么样。等字体的工夫观众可能又改了主意，stale 说一声就不画了 */
  async still(tall, T, stale) { await Paint.ready(); if (stale?.()) return null; const p = new Paint({ w: tall ? 540 : 960, h: tall ? 960 : 540, lines: this.lines }); this.frame(tall); try { return this.one(p, T); } finally { this.film.framing = null; this.film.cur = null; this.film.stage.post.hh = 1; } }
  /**
   * o：{ tall, w, h, credits, conf 编码器, sound 声音 }；验收用的三样：from、to 只出其中一段（秒），skip 隔几格取一格，快快地把全片过一遍（没有声音）
   * on({ k 第几格, n 共几格, T 影片第几秒, left 还要几秒, c 合成好的画布 })
   */
  async run({ tall, w, h, credits = true, conf, sound, from = 0, to, skip = 1 }, on) {
    const { film } = this, P = film.prep, view = film.stage.r.domElement, end = credits ? film.total : Infinity, all = film.total + (credits ? END : 0), i0 = Math.round(from * FPS), n = Math.ceil((Math.round(Math.min(to ?? all, all) * FPS) - i0) / skip);
    const yuv = new Yuv(w, h), paint = new Paint({ w, h, lines: this.lines, end, total: all }), mp4 = new Mp4({ w, h, fps: FPS, name: '太空西游记之大闹天宫', color: COLOR }), keep = [Q.volSteps, Q.dofTaps], tier = TIERS[Q.name]; let err = null, last = null, lock = null; if (sound && skip === 1) mp4.audio(sound.cut(i0 / FPS, (i0 + n) / FPS)); await Paint.ready();
    const enc = new VideoEncoder({ output: (c, m) => { try { mp4.video(c, m); } catch (e) { err ??= e; } }, error: (e) => { err ??= e; } }), lost = () => { err ??= new Error('显卡断开了'); }, awake = async () => { try { if (!document.hidden) lock = await navigator.wakeLock?.request('screen'); } catch { /* 不让就算了 */ } };
    view.addEventListener('webglcontextlost', lost); document.addEventListener('visibilitychange', awake); awake(); lodEager(true); Q.volSteps = tier.volSteps; Q.dofTaps = tier.dofTaps; this.frame(tall); // 放映时为了流畅降下去的几样，这里不赶时间，都用足
    try {
      enc.configure(conf); let t0 = now(), seen = 0, pace = 0;
      const send = async () => { const { data, tag } = await yuv.take(), f = new VideoFrame(data, { format: 'I420', codedWidth: w, codedHeight: h, timestamp: Math.round((tag.k * 1e6) / FPS), duration: Math.round(1e6 / FPS), colorSpace: COLOR }); try { if (!err) enc.encode(f, tag); } finally { f.close(); } while (enc.encodeQueueSize > 4 && !err && !this.off) await wait(enc, 'dequeue', 60); }; // 编码器跟不上就等它，不往内存里堆
      for (let k = 0; k < n; k++) {
        if (this.off) throw STOP; if (err) throw err; const T = (i0 + k * skip) / FPS, a = now(), shot = T >= end ? film.extras.end : film.at(T), cut = shot !== last;
        if (cut) { last = shot; if (P) { P.focus(shot); if (!P.ready(shot)) { await P.need(shot); if (this.off) throw STOP; } if (P.save) P.tidy(); } }
        yuv.put(this.one(paint, T), { k, keyFrame: cut || k % (FPS * 2) === 0 }); if (yuv.q.length > 2) await send();
        const d = now() - a; pace += (d - pace) / Math.min(k + 1, 240); if (now() - seen > 110 || k === n - 1) { seen = now(); on?.({ k: k + 1, n, T, left: ((0.5 * pace + (0.5 * (now() - t0)) / (k + 1)) * (n - k - 1)) / 1000, c: paint.c }); await show(); } else await hop();
      }
      while (yuv.q.length) await send(); await enc.flush(); if (err) throw err; return mp4.finish();
    } finally {
      try { enc.close(); } catch { /* 已经关了 */ } yuv.close(); view.removeEventListener('webglcontextlost', lost); document.removeEventListener('visibilitychange', awake); lock?.release?.().catch(() => {}); lodEager(false); film.framing = null; film.cur = null; [Q.volSteps, Q.dofTaps] = keep; film.stage.post.hh = 1;
    }
  }
}
