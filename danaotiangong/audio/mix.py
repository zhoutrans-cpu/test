"""混音与母带。用法: python -I mix.py 总表.json 输出目录 [--wav] [--from 秒 --to 秒] [--again]
输出目录里只放 score.mp3 voice.mp3 mix.json；试听合成、wav、频谱图放 WORK/mix/。--again：只重做平衡与母带，用上次存下的分轨（总表里的声音没动、只调闪避和响度时用，省十分钟）
网页里两条轨同时放、直接相加，所以响度和真峰值一律按“相加以后”算：总限幅器看着和声压，同一条增益曲线乘到两条轨上（线性的，等于压在和声上），编码以后再解出来量一遍，超了就降一点重来
timeline.json:
{ "total": 390,
  "scenes": [{"t":0, "room":"cosmos", "wet":.2}],            // 每场的空间：音效与配音共用同一个房间（studio hall palace cave canyon cosmos plate）
  "music":  [{"t":0, "src":"theme:wukong" | "cue:名字" | "/绝对路径.wav", "gain":-2, "in":0.5, "out":2, "from":0, "dur":20, "args":{…}, "env":[[0,0],[4,-6]]}],
  "sfx":    [{"t":3.2, "name":"雷", "gain":0, "pan":-.3, "pitch":0, "dur":6, "seed":1, "in":0, "out":0, "wet":.1, "duck":false, "bare":true}   ← duck 默认 true；false = 这一声不为台词让路；bare = 不进静默闸门，静默里唯一允许响的声音],
  "hush":   [{"t":281.2, "end":283.4, "in":0.04, "out":0.15}],   // 静默闸门：配乐、环境、音效连同它们的混响，从 t 起 in 秒内收到绝对的零，到 end 再用 out 秒打开。人声与 bare 不受影响
  "voice":  [{"t":12.0, "id":"w1", "gain":0, "file":"…可省", "dig":3, "mid":-4, "duck":{"music":-4,"rel":0.15}}], "voiceDir": "…",   ← dig = 这一句底下配乐与音效再多让几分贝；mid = 只在 1–4 kHz 再让几分贝（先用 mid，再用 dig，最后才动 gain）；duck = 这一句有自己的让法（盖掉 DUCK 里的同名项），并且不跟前后句连成一片；until = 让到哪一秒（省略就到配音文件的尾巴）
  "near":   [{"t":42.8, "end":53.3, "gain":-3, "in":1.0, "out":0.05}],   // 该让人往前凑的几镜：台词总线压完、配平之后，两条轨一起再低几分贝。放在压缩之前没用，压缩机会把它抬回来
  "lufs": -16, "over": 1.0 }                                     // 整体响度（两轨相加以后）；over = 人声比声轨高几 LU（各自的门限响度）
theme:名字 调用 themes.py 的函数；cue:名字 调用 score.py（剧本定稿后写的正式配乐）的函数；env 为“段内秒→dB”。
score.mp3 = 音乐+音效（配音处已闪避），voice.mp3 = 单声道人声，mix.json = 响度、峰值、每句起止时刻"""
import sys, os, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dsp import *
DUCK = dict(music=-9., sfx=-6.5, pre=.18, hold=.25, rel=.7)
def music(src, args):
    k, _, v = src.partition(':')
    if k in ('theme', 'cue'):
        import hashlib
        mod = __import__('themes' if k == 'theme' else 'score'); h = hashlib.md5(b''.join(open(f'{HERE}/{f}', 'rb').read() for f in ('inst.py', 'dsp.py', 'native.c', mod.__name__ + '.py') if os.path.exists(f'{HERE}/{f}')) + json.dumps([src, args], sort_keys=True).encode()).hexdigest()[:12]; p = f'{WORK}/cache/mus_{h}.npy'
        if os.path.exists(p): return np.load(p)
        y = getattr(mod, v)(**args); y = y[0] if isinstance(y, tuple) else y; np.save(p, y.astype(np.float32)); return y
    return load(src)
def fit(x, e):
    if e.get('from'): x = x[N(e['from']):]
    if e.get('dur'): x = x[:N(e['dur'])]
    if e.get('env'): q = np.array(e['env'], float); g = db(np.interp(T(len(x)), q[:, 0], q[:, 1])); x = x * (g if x.ndim == 1 else g[:, None])
    return fade(x, e.get('in', .003), e.get('out', .02)) * db(e.get('gain', 0))
def ducker(n, spans, depth):
    """配音前 pre 秒开始让位，说完 hold 秒后再慢慢回来；句间短于 0.8 秒不抬头（避免“抽气”）。
    自己带让法的句子（spans 第三项）单独算、不并句：三声“请留步”只隔半秒多，并在一起就会从第一声一直闷到最后一声，中间的冲刺全没了。depth 是 'music'/'sfx'（各句按自己的深度）或一个数"""
    g = np.ones(n, np.float32); G = {}
    for a, b, *o in sorted(spans, key=lambda x: x[:2]): G.setdefault(json.dumps(o[0] if o and o[0] else {}, sort_keys=True), []).append([a, b])
    for k, m0 in G.items():
        o = {**DUCK, **json.loads(k)}; m = []; w = np.zeros(n, np.float32)
        for a, b in m0:
            if k == '{}' and m and a - m[-1][1] < .8: m[-1][1] = max(b, m[-1][1])
            else: m.append([a, b])
        for a, b in m: w[max(0, N(a - o['pre'])):max(0, N(b + o['hold']))] = 1
        s = gain_ar(1 - w, o['pre'] / 3, o['rel'] / 2.2); g = np.minimum(g, db((o[depth] if isinstance(depth, str) else depth) * (1 - smooth(s, .05))))
    return g
def gate(n, W):
    g = np.ones(n, np.float32)
    for w in W:
        a, b, k, q = N(w['t']), N(w['end']), max(1, N(w.get('in', .04))), max(1, N(w.get('out', .15))); h = np.ones(n, np.float32); h[a:min(n, a + k)] = np.linspace(1, 0, k)[:max(0, min(n, a + k) - a)] ** 1.5; h[a + k:b] = 0; m = max(0, min(n, b + q) - b); h[b:b + m] = np.linspace(0, 1, q)[:m] ** 1.5; g = np.minimum(g, h)
    return g
def mp3(x, path, kbps, mono=False):
    """编码器按码率档位会自作主张把音量乘 0.9 几（两条轨乘的还不一样）：编完解出来量一下，差多少补多少再编一次"""
    def go(g):
        w = path[:-4] + '.tmp.wav'; sf.write(w, x * g, SR, subtype='FLOAT')
        subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', w, '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', f'{kbps}k', '-compression_level', '0'] + (['-ac', '1'] if mono else ['-joint_stereo', '1']) + [path]); os.remove(w)
    go(1.); y = dec(path); u = (x if x.ndim == 2 else x[:, None]).astype(np.float64); m = min(len(u), len(y)); q = float((u[:m] * y[:m]).sum() / max(1e-9, (u[:m] ** 2).sum()))
    if .5 < q < 1.5 and abs(q - 1) > .003: go(1 / q)
def effect(X, name, dur, seed, a):
    """取一个音效，存一份：几百声每次现合成要好几分钟，改一两条的时候只该重做那一两条"""
    import hashlib
    if not hasattr(effect, 'kit'): effect.kit = b''.join(open(f'{HERE}/{f}', 'rb').read() for f in ('sfx.py', 'inst.py', 'dsp.py', 'native.c', 'themes.py')); os.makedirs(WORK + '/cache/sfx', exist_ok=True)
    p = f"{WORK}/cache/sfx/{hashlib.md5(effect.kit + json.dumps([name, dur, seed, a], sort_keys=True, ensure_ascii=False).encode()).hexdigest()[:16]}.npy"
    if os.path.exists(p): return np.load(p)
    y = X.get(name, dur, seed, **a); np.save(p, y.astype(np.float32)); return y
STEMS = ('mu', 'fx', 'keep', 'bare', 'vo')
def stems(TL):
    """把总表里的声音全部摆到时间线上：配乐 mu、音效连混响 fx、不让路的 keep、静默里放行的 bare、人声 vo。这里不做任何闪避"""
    n = N(TL['total']); mu, fx, keep, bare = (np.zeros((n, 2), np.float32) for _ in range(4)); vo = np.zeros(n, np.float32); sends = {}; sc = sorted(TL.get('scenes') or [{'t': 0, 'room': 'hall', 'wet': .12}], key=lambda s: s['t'])
    where = lambda t: [s for s in sc if s['t'] <= t + 1e-6][-1] if t >= sc[0]['t'] else sc[0]
    def send(room, x, t, g): b = sends.setdefault(room, np.zeros((n, 2), np.float32)); place(b, st(x) if x.ndim == 1 else x, t, g)
    for e in TL.get('music', []): place(mu, fit(music(e['src'], e.get('args', {})), e), e['t'])
    if TL.get('sfx'):
        import sfx as X
        for e in TL['sfx']:
            a = dict(e.get('args') or {}); x = effect(X, e['name'], a.pop('dur', e.get('dur')), a.pop('seed', e.get('seed', 0)), a)
            if e.get('pitch'): x = shift(x, e['pitch'])
            x = fit(x, {k: v for k, v in e.items() if k not in ('dur',)}); x = st(x, e['pan']) if e.get('pan') else x; s = where(e['t']); w = e.get('wet', s.get('wet', .12))
            if e.get('bare'): place(bare, reverb(x, s['room'], w, tail=False) if w else x, e['t']); continue
            place(fx if e.get('duck', True) else keep, x, e['t']); send(s['room'], x, e['t'], w) if w else None
        X._c.clear()
    for r, b in sends.items(): fx += conv(eq(b, ('hp', 160)), room_ir(r))[:n]
    spans = []
    for e in TL.get('voice', []):
        x = load(e.get('file') or f"{TL['voiceDir']}/{e['id']}.wav"); x = fade(x.mean(1) if x.ndim == 2 else x, .008, .012) * db(e.get('gain', 0)); place(vo, x, e['t']); spans.append((e['t'], e['t'] + len(x) / SR))
        # 配音的房间声只留极轻的一层，跟着人声轨走：关掉配音时不会露馅
    vroom = np.zeros(n, np.float32)
    for a, b in spans:
        s = where(a); i, j = N(a), min(n, N(b)); w = eq(conv(vo[i:j], room_ir(s['room']).mean(1)), ('hp', 250), ('lp', 6500)); place(vroom, w[:n - i], a, s.get('wet', .12) * .55)
    return dict(mu=mu, fx=fx, keep=keep, bare=bare, vo=vo + vroom)
def spans_of(TL): return [(e['t'], e['until'] if e.get('until') else e['t'] + sf.info(e.get('file') or f"{TL['voiceDir']}/{e['id']}.wav").duration, e.get('duck')) for e in TL.get('voice', [])]      # 天庭的人自带殿里的回声，文件比话长出三四成；要卡着话音松开的句子用 until（话说完的时刻）
def bus(TL, S):
    """闪避、让频段、静默闸门，合成声轨与人声轨（还没上母带）"""
    n = len(S['vo']); mu, fx, keep = S['mu'].copy(), S['fx'].copy(), S['keep'].copy(); spans = spans_of(TL)
    if spans:
        mu *= ducker(n, spans, 'music')[:, None]; fx *= ducker(n, spans, 'sfx')[:, None]; mu = midcut(mu, n, spans)
        for k in ('dig', 'mid'):                       # 个别背景太满的台词，单独再让
            for v in sorted({e[k] for e in TL['voice'] if e.get(k)}):
                sp = [s for s, e in zip(spans, TL['voice']) if e.get(k) == v]
                if k == 'dig': g = ducker(n, sp, -abs(v))[:, None]; mu *= g; fx *= g; keep *= g
                else: mu, fx, keep = (midcut(x, n, sp, -abs(v)) for x in (mu, fx, keep))
    if TL.get('hush'): g = gate(n, TL['hush'])[:, None]; mu *= g; fx *= g; keep *= g
    return eq(mu + fx + keep + S['bare'], ('hp', 26)), eq(S['vo'], ('hp', 70))
def limgain(xs, ceil, look=.004, rel=.09):
    """前视真峰值限幅的增益曲线：4 倍过采样找峰，几路信号取最高的那一路"""
    from scipy.ndimage import maximum_filter1d
    n = len(xs[0]); pk = np.zeros(n, np.float32); H = SR; m = 64
    for x in xs:
        for a in range(0, n, H):          # 一秒一秒看：离上限还差 3 dB 以上的，采样之间也冒不过去，不必过采样
            if np.abs(x[a:a + H]).max() < db(ceil - 3): continue
            i, j = max(0, a - m), min(n, a + H + m)
            for c in range(x.shape[1]): u = np.abs(signal.resample_poly(x[i:j, c], 4, 1))[:(j - i) * 4].reshape(-1, 4).max(1); pk[a:min(n, a + H)] = np.maximum(pk[a:min(n, a + H)], u[a - i:a - i + min(H, n - a)])
    L = N(look); g = np.minimum(1, db(ceil) / np.maximum(maximum_filter1d(pk, 2 * L + 1), 1e-6)).astype(np.float32); g = np.minimum(gain_ar(g, 1e-6, rel), 1); w = np.hanning(L + 2)[1:-1]
    return signal.fftconvolve(np.pad(g, L, 'edge'), w / w.sum(), 'same')[L:-L].astype(np.float32)
def nearby(n, W):
    """往前凑的那几镜，整体低几分贝的曲线"""
    d = np.zeros(n, np.float32); t = T(n)
    for w in W: d = np.minimum(d, np.interp(t, [w['t'] - 1e-4, w['t'] + w.get('in', .3), w['end'] - w.get('out', .3), w['end'] + 1e-4], [0, w['gain'], w['gain'], 0]).astype(np.float32))
    return db(d).astype(np.float32)
def master(o, vo, target, over, ceil, near=None):
    """声轨与人声各自先收一收大峰，按 over 摆好高低，再一起推到整体响度，最后同一条限幅曲线压在两条轨上。
    压缩只碰 −12 dBFS 以上的大声（1.4:1），不设自动补偿；静处与响处的距离留着"""
    o = fade(o, .01, .02); o = comp(o * db(target - lufs(o)), -12, 1.4, .015, .25, 8); o = o * db(target - lufs(o)); has_ = np.abs(vo).max() > 0
    if has_: vo = comp(vo * db(target - lufs(vo)), -16, 2., .004, .12, 8); vo = vo * db(target + over - lufs(vo))
    if near is not None: o, vo = o * near[:, None], vo * near      # 压完、配平之后才低下去，余量一分不变
    G = 0.
    for _ in range(4):
        a, b = o * db(G), vo * db(G); g = limgain([a + b[:, None], a], ceil); a *= g[:, None]; b *= g; d = target - lufs(a + b[:, None]); G += d
        if abs(d) < .05: break
    return a, b, g
def mix(TL, dst, wav=False, rng_=None, again=False):
    os.makedirs(dst, exist_ok=True); os.makedirs(WORK + '/mix', exist_ok=True); p = lambda k: f'{WORK}/mix/stem_{k}.npy'
    if again: S = {k: np.load(p(k)) for k in STEMS}
    else: S = stems(TL); [np.save(p(k), v) for k, v in S.items()]
    spans = spans_of(TL); cues = [dict(id=e['id'], t=e['t'], end=round(b, 3)) for e, (a, b) in zip(TL.get('voice', []), [s[:2] for s in spans])]; o0, vo0 = bus(TL, S); del S
    target, over, ceil = TL.get('lufs', -16.), TL.get('over', 1.), -1.4      # 先留 0.4 dB 给 mp3 编码过冲，不够下面再降
    while True:
        o, vo, g = master(o0, vo0, target, over, ceil, nearby(len(vo0), TL['near']) if TL.get('near') else None)
        if rng_: a, b = N(rng_[0]), N(rng_[1]); o, vo, g = o[a:b], vo[a:b], g[a:b]
        mp3(o, dst + '/score.mp3', TL.get('kbps', 160)); mp3(vo, dst + '/voice.mp3', TL.get('voiceKbps', 64), True); y, z = dec(dst + '/score.mp3'), dec(dst + '/voice.mp3'); m = min(len(y), len(z)); tp = max(truepeak(y[:m] + z[:m]), truepeak(y), truepeak(z))
        if tp <= -1.02 or ceil < -3: break
        ceil -= tp + 1.08
    y, z = y[:m], z[:m]; mp3(y + z, WORK + '/mix/preview.mp3', 160)
    if wav: sf.write(WORK + '/mix/score.wav', o, SR, subtype='FLOAT'); sf.write(WORK + '/mix/voice.wav', vo, SR, subtype='FLOAT')
    rep = dict(total=round(len(o) / SR, 3), 两轨相加=dict(lufs=round(lufs(y + z), 1), 真峰值=round(tp, 2), 限幅上限=round(ceil, 2), 限幅最深=round(float(todb(g.min())), 1), 限幅超过1dB的时间占比=round(float((g < db(-1)).mean()), 4)), score=dict(lufs=round(lufs(o), 1)), voice=dict(lufs=round(lufs(vo), 1) if np.abs(vo).max() else None), cues=cues)
    for k, v in (('score', y), ('voice', z)): rep[k].update(tp_mp3=round(truepeak(v), 2), lufs_mp3=round(lufs(v), 1), kB=os.path.getsize(f'{dst}/{k}.mp3') // 1024, sec=round(len(v) / SR, 3))
    if spans: n = N(TL['total']); inv = np.zeros(n, bool); [inv.__setitem__(slice(N(a), N(b)), True) for a, b, _ in spans]; inv = inv[N(rng_[0]):N(rng_[1])] if rng_ else inv; rep['人声高出配乐_LU'] = round(lufs(vo[inv]) - lufs(o[inv]), 1)
    json.dump(rep, open(dst + '/mix.json', 'w'), ensure_ascii=False, indent=1); return o, vo, rep
def midcut(mu, n, spans, cut=-3.5):
    """配音时再把配乐的 1–4k 让开几分贝，语音清晰度的要害频段"""
    w = 1 - ducker(n, spans, -20.); w = np.clip(w / .9, 0, 1)[:, None]; return mu * (1 - w) + eq(mu, ('peak', 2200, cut, .6)) * w
def dec(p): o = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ar', str(SR), '-'], capture_output=True, check=True).stdout; ch = 1 if 'voice' in os.path.basename(p) else 2; return np.frombuffer(o, np.float32).reshape(-1, ch).copy()
if __name__ == '__main__':
    a = sys.argv[1:]; g = lambda k, d=None: float(a[a.index(k) + 1]) if k in a else d; TL = json.load(open(a[0], encoding='utf8')); t = time.time(); o, vo, rep = mix(TL, a[1], '--wav' in a, (g('--from'), g('--to')) if '--from' in a else None, '--again' in a); print(json.dumps(rep, ensure_ascii=False)); spec_png([('score', o), ('voice', vo), ('合成', o + vo[:, None])], WORK + '/mix/mix.png', w=1500, h=300); print(f'{time.time() - t:.0f}s')
