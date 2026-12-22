"""正片配乐总装。作曲甲写 score_a.py（M1–M11，序幕至第三幕），乙写 score_b.py（M12–M21，第四、五幕），丙写 score_c.py（M22–M32，第六幕至尾声，外加片尾），都用这里的 @cue 和时钟；配器用 themes.py / inst.py。
用法: python -I score.py timeline.json [M3 M4 …] [--png] [--force]   （WORK 由环境变量 DNTG_AUDIO_WORK 指定）
  → 逐条合成 WORK/score/<名>.wav（24 位），打印落点核对表；--png 另出频谱图（竖线=落点）。没改过的条目直接用缓存。
  → WORK/score/music.json：给混音用的清单 [{ t, src, name, len }]

写法（score_a.py）：
  from score import *
  @cue('M3', '1-1', end=('1-2', 1.2))            # 起点：镜号（可带镜内秒数 ('1-1', .4)）；end 给作曲自己参考，c.len = end-起点
  def M3(c):
      M = Mix(c.len + 3, 'hall'); …              # 段内时间一律从 c 取：
      t = c.at('1-1', 2.5)                       #   某镜第几秒（段内秒）    c.end('1-1') 镜尾    c.dur('1-1')
      l = c.line('1-1', 0)                       #   第几句台词 → l.t l.end l.dur l.text（段内秒）
      h = c.hit('1-2', '黑影', 0.0)              #   导演写的声音点：在 sfx / music / note 里找这个词，返回段内秒；还没有就用默认的镜内秒数
      c.mark(h, '抹掉')                          #   登记一个落点，合成后自动核对起音对不对得上（±40 毫秒）
      c.stop(h)                                  #   到这里全部切断：连混响一起，40 毫秒内收净
      n, bpm = fit(t, h, 126, unit=4)            #   让音乐恰好走到落点：t 到 h 之间放 n 拍（unit 的整数倍），速度取最接近 126 的
      f = bend([(0, t), (8, l.t), (16, h)])      #   几个落点间距不匀时用弹性拍子：f(拍) → 段内秒，平滑经过每个落点；notes = onto(parse(…, bpm=60), f) 把按 60 拍写的谱贴上去
      return M.out(-20)                          # 返回立体声（或 (立体声, 随便什么)）
静默由框架保证：五处静默和所有声音点里 music:'停' 的时刻，跨过去的配乐一律在那里切断，直到下一条配乐开始。
"""
import sys, os, json, inspect, hashlib, time, types
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from themes import *
CUES = {}
def cue(name, start, end=None, **o):
    def deco(f): CUES[name] = dict(name=name, start=start if isinstance(start, tuple) else (start, 0.), end=end if isinstance(end, tuple) or end is None else (end, None), fn=f, **o); return f
    return deco
class Clock:
    """段内时钟。每次查询都记下来：时间表变了只重做受影响的条目"""
    def __init__(s, TL, q): s.TL = TL; s.S = TL['shots']; s.t0 = s.S[q['start'][0]]['t'] + q['start'][1]; e = q['end']; s.stops = []; s.marks = []; s.asked = []; s.len = None if e is None else round((s.S[e[0]]['end'] if e[1] is None else s.S[e[0]]['t'] + e[1]) - s.t0, 3); s.asked.append(['len', [], s.len])
    def _r(s, k, a, v): s.asked.append([k, list(a), v]); return v
    def _at(s, shot, x=0.): return round(s.S[shot]['t'] + x - s.t0, 3)
    def _end(s, shot, x=0.): return round(s.S[shot]['end'] + x - s.t0, 3)
    def _dur(s, shot): return s.S[shot]['dur']
    def _line(s, shot, i=0): l = s.S[shot]['lines'][i]; return dict(t=round(l['t'] - s.t0, 3), end=round(l['end'] - s.t0, 3), dur=l['dur'], text=l['text'], who=l['who'])
    def _hits(s, shot, key): return [round(q['abs'] - s.t0, 3) for q in s.TL['cues'] if q['s'] == shot and key in ' '.join(str(q.get(k, '')) for k in ('sfx', 'music', 'note'))]
    def at(s, *a): return s._r('_at', a, s._at(*a))
    def end(s, *a): return s._r('_end', a, s._end(*a))
    def dur(s, *a): return s._r('_dur', a, s._dur(*a))
    def line(s, *a): return types.SimpleNamespace(**s._r('_line', a, s._line(*a)))
    def hits(s, *a): return s._r('_hits', a, s._hits(*a))
    def hit(s, shot, key, default=None, i=0):
        h = s.hits(shot, key)
        if len(h) > i: return h[i]
        if default is None: raise KeyError(f'{shot} 没有带「{key}」的声音点，也没给默认时刻')
        return s.at(shot, default)
    def mark(s, t, name=''): s.marks.append((round(float(t), 3), name)); return t
    def stop(s, t): s.stops.append(round(float(t), 3)); return t
def fit(t0, t1, around, unit=1): n = max(unit, round((t1 - t0) * around / 60 / unit) * unit); return n, 60 * n / (t1 - t0)
def bend(pts):
    """弹性拍子：过每个 (拍, 秒) 落点的单调平滑曲线，段外按端点速度延长"""
    from scipy.interpolate import PchipInterpolator
    b, s = np.array(pts, float).T; p = PchipInterpolator(b, s) if len(b) > 2 else None; v0, v1 = (s[1] - s[0]) / (b[1] - b[0]), (s[-1] - s[-2]) / (b[-1] - b[-2])
    if p is not None: v0, v1 = max(float(p(b[0], 1)), v0 * .5), max(float(p(b[-1], 1)), v1 * .5)
    return lambda x: float(s[0] + (x - b[0]) * v0 if x < b[0] else s[-1] + (x - b[-1]) * v1 if x > b[-1] else (p(x) if p is not None else s[0] + (x - b[0]) * v0))
def onto(notes, f): return [{**n, 't': f(n['t']), 'd': f(n['t'] + n['d']) - f(n['t'])} for n in notes]
def _src(f, seen=None):
    """函数自己和它用到的、同一个文件里的东西的源码：改了哪条只重做哪条"""
    seen = {} if seen is None else seen; m = sys.modules[f.__module__]; names = []
    def walk(co): names.extend(co.co_names); [walk(k) for k in co.co_consts if isinstance(k, types.CodeType)]
    walk(f.__code__); seen[f.__name__] = inspect.getsource(f)
    for n in names:
        if n in seen: continue
        v = vars(m).get(n)
        if isinstance(v, types.FunctionType) and v.__module__ == m.__name__: _src(v, seen)
        elif isinstance(v, (str, int, float, list, tuple, dict)) and not n.startswith('__') and n not in ('CUES', 'WORK', 'HERE'): seen[n] = repr(v)[:4000]
    return seen
_kit = None
def kit():
    global _kit
    if _kit is None: _kit = hashlib.md5(b''.join(open(f'{HERE}/{f}', 'rb').read() for f in ('inst.py', 'dsp.py', 'native.c', 'themes.py'))).hexdigest()
    return _kit
def flux(y):
    """起音强度曲线（每 5 毫秒一格）"""
    x = y.mean(1); h = N(.005); w = 1024; F = np.lib.stride_tricks.sliding_window_view(np.pad(x, (w // 2, w)), w)[::h] * np.hanning(w); S = np.log1p(200 * np.abs(np.fft.rfft(F, axis=1))[:, 2:]); return np.maximum(0, np.diff(S, axis=0, prepend=S[:1])).sum(1)
def check(c, y):
    o = []; fx = flux(y); med = np.median(fx) + 1e-6
    for t, n in c.marks:
        a, b = int((t - .12) / .005), int((t + .12) / .005)
        if a < 0 or b >= len(fx): o.append(f'    落点 {n} {t:.2f}s 在段外'); continue
        k = a + int(np.argmax(fx[a:b])); d = k * .005 - t; r = fx[k] / med; o.append(f"    落点 {n} {t:.2f}s　起音偏差 {d * 1000:+.0f} 毫秒　强度 {r:.1f}{'' if abs(d) < .045 and r > 2 else '　←对不上'}")
    for s in c.stops:
        z = y[N(s + .045):N(s + .5)]; p = todb(np.sqrt((z ** 2).mean()) + 1e-12) if len(z) else -200; o.append(f"    切断 {s:.2f}s 之后 {p:.0f} dB{'' if p < -75 else '　←没收净'}")
    return o
def render(TL, q, force=False):
    d = WORK + '/score'; os.makedirs(d, exist_ok=True); p, m = f"{d}/{q['name']}.wav", f"{d}/{q['name']}.json"; key = hashlib.md5((kit() + json.dumps(_src(q['fn']), sort_keys=True, ensure_ascii=False)).encode()).hexdigest(); c = Clock(TL, q)
    if not force and os.path.exists(p) and os.path.exists(m):
        j = json.load(open(m, encoding='utf8'))
        try: same = j['key'] == key and all((c.len if k == 'len' else getattr(c, k)(*a)) == v for k, a, v in j['asked'])
        except Exception: same = False
        if same: return dict(t=c.t0, src=p, name=q['name'], len=j['len'], cached=True), None, None
    y = q['fn'](c); y = y[0] if isinstance(y, tuple) else y; y = st(y) if y.ndim == 1 else y.astype(np.float32).copy()
    for s in c.stops: i = N(s); k = N(.03); y[i:] = 0 if i >= len(y) else np.concatenate([y[i:i + k] * np.linspace(1, 0, len(y[i:i + k]))[:, None] ** 2, np.zeros_like(y[i + k:])])
    if c.stops: y = y[:N(max(c.stops) + .6)] if not np.abs(y[N(max(c.stops) + .05):]).max(initial=0) else y
    y = fade(y, .002, .05); sf.write(p, y, SR, subtype='PCM_24'); json.dump(dict(key=key, asked=c.asked, len=round(len(y) / SR, 3), marks=c.marks, stops=c.stops), open(m, 'w', encoding='utf8'), ensure_ascii=False)
    return dict(t=c.t0, src=p, name=q['name'], len=round(len(y) / SR, 3)), y, c
def load_all():
    for n in ('score_a', 'score_b', 'score_c'):
        if os.path.exists(f'{HERE}/{n}.py'): __import__(n)
    return CUES
if __name__ == '__main__':
    sys.modules['score'] = sys.modules['__main__']; a = sys.argv[1:]; TL = json.load(open(a[0], encoding='utf8')); want = [x for x in a[1:] if not x.startswith('--')]; load_all(); out = []
    miss = [w for w in want if w not in CUES]; assert not miss, f'没有这几条：{miss}；有 {list(CUES)}'
    for n, q in CUES.items():
        if want and n not in want: continue
        t = time.time(); r, y, c = render(TL, q, '--force' in a); out.append(r)
        if y is None: print(f"{n:<5} {r['t']:7.2f}s 起　{r['len']:.1f}s　缓存"); continue
        L = [round(lufs(y[i:i + N(3)]), 1) if len(y[i:i + N(3)]) > N(.5) and np.abs(y[i:i + N(3)]).max() > 1e-4 else -99 for i in range(0, len(y), N(3))]
        print(f"{n:<5} {r['t']:7.2f}s 起　{r['len']:.1f}s　{lufs(y):.1f} LUFS　峰 {truepeak(y):.1f}　重心 {centroid(y):.0f}Hz　每 3 秒响度 {L}　用时 {time.time() - t:.0f}s"); [print(x) for x in check(c, y)]
        if '--png' in a: spec_png([(f'{n}  落点 ' + ' '.join(f'{b}@{t:.2f}' for t, b in c.marks), y)], f"{WORK}/score/{n}.png", w=1400, h=360)
    if not want: json.dump([{k: v for k, v in r.items() if k != 'cached'} for r in out], open(WORK + '/score/music.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1); print(f'清单 {WORK}/score/music.json　{len(out)} 条')
