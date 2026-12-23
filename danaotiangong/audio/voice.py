"""离线配音。用法: python -I voice.py lines.json 输出目录 [--only id,id] [--fast] [--json src/voice.json]

lines.json: [{id, who, text, say?, style?}]
  text  字幕原文；say 念法（可换同音字；可含停顿标记 “|0.4|” 表示静音 0.4 秒）
  style { emotion:'怒'(见 cast.EMOTION)，speed(倍)，pitch(半音)，range(倍)，contour:[[0,0],[1,2]](归一化时间→半音)，
          env:[[0,0],[1,-3]](dB)，whisper/shout/rasp/breath/tremble:0..1，gain(dB)，room, wet, sid, segs:[{speed,pitch,gain}…](逐停顿段), tail(句尾留白秒) }
输出: <id>.wav（44.1k 单声道，去首尾静音，统一响度）、cues.json（时长、停顿、口型包络）、report.json/.md
"""
import sys, os, json, re, time, hashlib, subprocess, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dsp import *
from cast import CAST, EMOTION, role
MODELS = os.environ.get('DNTG_MODELS') or os.path.join(os.path.dirname(os.path.abspath(__file__)), 'models')
D = MODELS + '/kokoro/kokoro-multi-lang-v1_1/'; A = MODELS + '/sense/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2024-07-17/'
_tts = _asr = _lex = None
def tts():
    global _tts
    if not _tts:
        import sherpa_onnx as so
        _tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=so.OfflineTtsKokoroModelConfig(model=D + 'model.onnx', voices=D + 'voices.bin', tokens=D + 'tokens.txt', data_dir=D + 'espeak-ng-data', dict_dir=D + 'dict', lexicon=D + 'lexicon-us-en.txt,' + D + 'lexicon-zh.txt'), num_threads=int(os.environ.get('DNTG_THREADS', 2))), rule_fsts=','.join(D + x for x in ('phone-zh.fst', 'date-zh.fst', 'number-zh.fst'))))
    return _tts
def raw(text, sid, speed):
    p = f"{WORK}/cache/tts_{hashlib.md5(f'{text}|{sid}|{speed:.3f}'.encode()).hexdigest()[:16]}.npy"
    if os.path.exists(p): return np.load(p)
    r = tts().generate(text, sid=sid, speed=speed); x = np.array(r.samples, np.float32); np.save(p, x); return x  # 24kHz
_heard = {}
def asr(x, sr=24000):
    global _asr
    if not _asr:
        import sherpa_onnx as so
        _asr = so.OfflineRecognizer.from_sense_voice(model=A + 'model.int8.onnx', tokens=A + 'tokens.txt', num_threads=2, language='zh', use_itn=False)
    y = signal.resample_poly(np.pad(x, sr // 5), 16000 // np.gcd(sr, 16000), sr // np.gcd(sr, 16000)).astype(np.float32); k = hash(y.tobytes())
    if k in _heard: return _heard[k]
    s = _asr.create_stream(); s.accept_waveform(16000, y); _asr.decode_stream(s); _heard[k] = s.result.text.strip(); return _heard[k]

# —— 校对：字错误率 + 读音错误率（同音字不算错，声调错算半个）
def lex():
    global _lex
    if _lex is None:
        _lex = {}
        for l in open(D + 'lexicon-zh.txt', encoding='utf8'):
            w = l.split()
            if len(w) > 1 and len(w[0]) == 1: _lex.setdefault(w[0], []).append((' '.join(w[1:-1]), w[-1]))
    return _lex
hanzi = lambda s: re.sub(r'\|[\d.]+\|', '', re.sub(r'[^\u4e00-\u9fff|\d.]', '', s))
hz = lambda s: re.sub(r'[^\u4e00-\u9fff]', '', s)
def _cost(a, b):
    if a == b: return 0.
    A_, B_ = lex().get(a, [(a, 0)]), lex().get(b, [(b, 0)]); return 0. if any(p in B_ for p in A_) else .34 if any(p[0] == q[0] for p in A_ for q in B_) else 1.
def cer(ref, hyp, phon=False):
    r, h = hz(ref), hz(hyp); c = _cost if phon else (lambda a, b: float(a != b)); d = np.arange(len(h) + 1, dtype=float)
    for i, a in enumerate(r):
        e = [d[0] + 1]
        for j, b in enumerate(h): e.append(min(d[j + 1] + 1, e[-1] + 1, d[j] + c(a, b)))
        d = np.array(e)
    return float(d[-1] / max(1, len(r)))

# —— 变声
def rubber(x, semis=0., formant=0., curve=None, tempo=1.):
    """semis 总移调；formant 共振峰移动；curve 逐样本半音曲线（叠加）"""
    if abs(semis) < .02 and abs(formant) < .02 and curve is None and abs(tempo - 1) < .005: return x
    y = warp(x, np.full(int(len(x) / 2 ** (formant / 12)), 2 ** (formant / 12))) if abs(formant) > .02 else x  # 重采样：音高与共振峰一起动
    rem = semis - formant
    with tempfile.TemporaryDirectory() as d:
        sf.write(d + '/a.wav', y, SR, subtype='FLOAT'); cmd = ['rubberband', '-q', '-3', '-F', '-D', f'{len(x) / SR / tempo:.6f}', '-p', f'{rem if curve is None else 0:.4f}']
        if curve is not None:
            c = np.interp(np.linspace(0, 1, max(2, len(y) // 512)), np.linspace(0, 1, len(curve)), curve) + rem
            open(d + '/p.txt', 'w').write('\n'.join(f'{i * 512} {v:.4f}' for i, v in enumerate(c))); cmd += ['--pitchmap', d + '/p.txt']
        subprocess.run(cmd + [d + '/a.wav', d + '/b.wav'], check=True, stderr=subprocess.DEVNULL); z = sf.read(d + '/b.wav', dtype='float32')[0]
    return pad(z, int(len(x) / tempo))
def f0c(x, lo=65, hi=520):
    """清理过倍频错误的 F0 曲线（10ms 一帧，静音/清音为 0）"""
    f = f0track(x, SR, lo, hi); v = f[f > 0]
    if len(v) < 5: return f, 150.
    m = np.median(v); m = np.median(v[np.abs(np.log2(v / m)) < .75]); return np.where(np.abs(np.log2(np.maximum(f, 1) / m)) < .95, f, 0), float(m)
def expand(x, k):
    """语调放大：以中位音高为轴，把起伏乘 k；清音处平滑过渡"""
    f, m = f0c(x); i = np.nonzero(f)[0]
    if len(i) < 8: return np.zeros(len(x), np.float32)
    s = 12 * np.log2(f[i] / m); s = signal.medfilt(s, 5); c = np.interp(np.arange(len(f)), i, np.clip(s, -9, 9)) * (k - 1); c = signal.savgol_filter(np.pad(c, 8, 'edge'), 9, 2)[8:-8]; return np.interp(np.arange(len(x)) / N(.01), np.arange(len(c)) + 2, c).astype(np.float32)
def whisperize(x, k):
    """耳语：用噪声激励原来的频谱包络（STFT 上对数平滑包络 × 随机相位），与原声按 k 混合"""
    f, t, S = signal.stft(x, SR, nperseg=1024, noverlap=768); M = np.log(np.abs(S) + 1e-7); w = np.hanning(15)[:, None]; E = np.exp(signal.fftconvolve(np.pad(M, ((7, 7), (0, 0)), 'edge'), w / w.sum(), 'valid')); r = rng('whisper'); E[:4] *= .1
    y = signal.istft(E * np.exp(2j * np.pi * r.random(E.shape)) * 1.6, SR, nperseg=1024, noverlap=768)[1]; y = eq(pad(y.astype(np.float32), len(x)), ('hp', 350), ('hs', 3000, 4)); y *= np.sqrt((x ** 2).mean() / ((y ** 2).mean() + 1e-12)); return x * np.sqrt(1 - k) * .8 + y * np.sqrt(k)
def raspify(x, k):
    """沙哑：不规则的次谐波调幅 + 只在中高频加的非线性，低频保持干净，字头不糊"""
    f, m = f0c(x); i = np.nonzero(f)[0]; fc = np.interp(np.arange(len(x)) / N(.01), i, f[i]) if len(i) > 3 else np.full(len(x), m)
    ph = np.cumsum(fc / 2) / SR + .1 * wobble(len(x), 28, 'r1'); j = np.clip(.55 + .45 * wobble(len(x), 7, 'r2'), 0, 1); am = 1 - k * .5 * j * (.5 + .5 * np.sin(2 * np.pi * ph))
    hi = eq(x, ('hp', 900)); e = env_ar(x, .002, .02); g = sat(hi / (e + .02) * 2.2, 2.) * e * .5; g = eq(g, ('hp', 1200), ('lp', 7500)); return ((x - hi) * (1 - k * .12 * (1 - am)) + hi * am + g * k * .55).astype(np.float32)
def airy(x, k):
    """24k 音源在 12k 以上是空的：用 5–10k 的能量倍频出一层极轻的空气感"""
    h = band(x, 4500, 9500); e = env_ar(h, .001, .008); n_ = band(white(len(x), 'air'), 8500, 17000); return x + n_ * e * 1.6 * k + eq(np.abs(h) * h / (e + 1e-4), ('hp', 9000)) * .25 * k
def breathy(x, k):
    e = env_ar(band(x, 200, 3000), .004, .03); n_ = eq(white(len(x), 'br'), ('hp', 900), ('peak', 1800, 3, .8), ('lp', 7000)); return x + n_ * e * k * .3
def deess(x, thr=-26):
    h = band(x, 5200, 10500); e = todb(env_ar(h, .0008, .03)); r = todb(np.sqrt((x ** 2).mean()) + 1e-9); g = db(-np.clip((e - (r - 3)) * .55, 0, 9)); g = gain_ar(g, .001, .02); return x - h * (1 - g)
def trim(x, thr=-46, a=.012, b=.06):
    e = todb(env_ar(eq(x, ('hp', 90)), .001, .02)); p = np.percentile(e, 97); i = np.nonzero(e > p + thr)[0]; i0, i1 = max(0, i[0] - N(a)), min(len(x), i[-1] + N(b)); return fade(x[i0:i1], .006, .04)
def clicks(x):
    """爆音：二阶差分的尖峰相对局部能量过大"""
    d = np.diff(x, 2); l = np.sqrt(signal.fftconvolve(d ** 2, np.ones(N(.012)) / N(.012), 'same').clip(0)) + 2e-3; h = np.abs(d) / l; i = np.nonzero(h > 9.5)[0]; return int((np.diff(np.r_[-9999, i]) > N(.002)).sum())
def merge(R, st_):
    """角色参数 + 情绪预设 + 行内 style"""
    P = dict(R)
    for s in (EMOTION.get(st_.get('emotion', '平'), {}), {k: v for k, v in st_.items() if k != 'emotion'}):
        for k, v in s.items(): P[k] = P.get(k, 0) + v if k in ('pitch', 'gain') else P.get(k, 1) * v if k in ('range', 'speed') else v
    return P
def process(x24, P, seg=None):
    """单段原声 → 角色声（不含空间）"""
    seg = seg or {}; x = resamp(x24, 24000); x = eq(x, ('hp', 55)); x = trim(x); n = len(x)
    c = expand(x, P.get('range', 1)) if abs(P.get('range', 1) - 1) > .03 else np.zeros(n, np.float32)
    if P.get('contour'): q = np.array(P['contour'], float); c = c + np.interp(np.linspace(0, 1, n), q[:, 0], q[:, 1])
    if P.get('shout'): c = c + P['shout'] * 1.2 * np.sin(np.pi * np.linspace(0, 1, n)) ** .6
    if P.get('tremble'): c = c + P['tremble'] * .7 * np.sin(2 * np.pi * np.cumsum(5.6 + .8 * wobble(n, 3, 'tr')) / SR)
    pt = P.get('pitch', 0) + seg.get('pitch', 0); fo = P.get('formant', 0); y = rubber(x, pt, fo, c)
    if P.get('whisper'): y = whisperize(y, P['whisper'])
    if P.get('breath'): y = breathy(y, P['breath'])
    if P.get('rasp', 0) + P.get('shout', 0) * .5 > .02: y = raspify(y, min(1, P.get('rasp', 0) + P.get('shout', 0) * .5))
    y = eq(y, *P.get('eq', [('hp', 80)]))
    if P.get('shout'): k = P['shout']; y = eq(y, ('peak', 1100, 2.5 * k, .9), ('peak', 2900, 4 * k, .9), ('ls', 250, -3 * k)); y = y / (np.abs(y).max() + 1e-6); y = y * (1 - k * .5) + sat(y, 1 + 2.2 * k) * k * .5
    y = deess(y); y = loud(y, -20); th, ra = P.get('comp', (-24, 2.5)); y = comp(y, th, ra, .004, .11, 8)
    if P.get('air'): y = airy(y, P['air'])
    for st_, fo2, g, dl, lp in P.get('layer', []):
        z = rubber(y, st_, fo2) if abs(st_) + abs(fo2) > .02 else y; z = eq(z, ('lp', lp), ('hp', 40 if st_ < -5 else 150)); z = np.concatenate([np.zeros(N(dl), np.float32), z])[:n]; y = y + pad(z, len(y)) * db(g)
    if P.get('env'): q = np.array(P['env'], float); y = y * db(np.interp(np.linspace(0, 1, len(y)), q[:, 0], q[:, 1]))
    return y * db(seg.get('gain', 0))
def score(x24, ref):
    """候选打分：读音 > 语调起伏 > 无爆音 > 语速自然"""
    x = resamp(x24, 24000); h = asr(x24); ph, ch = cer(ref, h, True), cer(ref, h); f, m = f0c(x); v = f[f > 0]; sd = 12 * np.std(np.log2(v / m)) if len(v) > 5 else 0; act = trim(x); rate = len(hz(ref)) / max(.2, len(act) / SR); ck = clicks(x)
    return dict(hyp=h, per=round(ph, 3), cer=round(ch, 3), f0=round(m), sd=round(float(sd), 2), rate=round(rate, 2), click=ck, s=round(-10 * ph - 1.5 * ch + .35 * min(sd, 5) - .5 * min(ck, 6) - .4 * max(0, rate - 5.5), 3))
def deghost(x, ref):
    """短句的头尾常带半个“鬼音节”（很轻、像“啊/哦/子”）。在能量低谷处试切，听写不变差才真的切掉"""
    if len(hz(ref)) > 7: return x
    hop = 240; e = np.sqrt(np.convolve(x ** 2, np.ones(480) / 480, 'same')[::hop] + 1e-12); e = np.convolve(todb(e), np.ones(3) / 3, 'same'); top = np.percentile(e, 96); on = np.nonzero(e > top - 34)[0]
    if len(on) < 12: return x
    a, b = on[0], on[-1]; best = cer(ref, asr(x), True); low = [i for i in range(a + 4, b - 3) if e[i] <= e[i - 4:i + 5].min() + 1e-6 and e[i] < top - 5]; need = .11 * len(hz(ref)) * 100  # 每个字至少留 110ms
    def ok(i, j, loud_):  # 很轻的一截：不变差就切；够响的一截：听写必须明显变好才切
        nonlocal best
        if j - i < need or (loud_ and best < .05): return False
        h = asr(fade(x[i * hop:j * hop].copy(), .003, .01)); c = cer(ref, h, True) if len(hz(h)) >= len(hz(ref)) else 9.
        if c <= best - .05 or (not loud_ and c <= best + 1e-6): best = c; return True
        return False
    i, j = 0, len(e)
    for k in low:       # 尾巴：从最早的低谷试起，切得越干净越好
        if k > (a + b) * .4 and (best > 0 or e[k] < top - 11) and ok(i, k, e[k:b + 1].max() > top - 7): j = k; break
    for k in low[::-1]:  # 开头
        if k > a and centroid(x[a * hop:k * hop]) > 1900: continue  # 这截是擦音/送气的声母（x sh f t…），不是鬼音节，不能切
        if k < (a + b) * .6 and k < j and (best > 0 or e[k] < top - 11) and ok(k, j, e[a:k + 1].max() > top - 7): i = k; break
    if (i, j) == (0, len(e)): return x
    y = x[i * hop:j * hop].copy(); m = min(len(y) // 4, 720); y[-m:] *= np.linspace(1, 0, m) ** 1.5; y[:72] *= np.linspace(0, 1, 72); return np.r_[np.zeros(480, np.float32), y, np.zeros(1200, np.float32)].astype(np.float32)
def carry(text, sid, speed, lead='你听，', ref=None):
    """垫字法：一两个字的句子单独念，开头容易糊。前面垫一句话一起念，再在能量低谷处把垫的切掉（哪个低谷由听写裁决）"""
    ref = ref or text; x = raw(lead + text, sid, speed); hop = 120; e = todb(np.convolve(np.sqrt(np.convolve(x ** 2, np.ones(240) / 240, 'same')[::hop] + 1e-12), np.ones(3) / 3, 'same')); n = len(e); f = len(hz(lead)) / len(hz(lead + text)); C = []
    for k in range(int(n * max(.2, f - .28)), int(n * min(.85, f + .25))):
        if e[k] <= e[max(0, k - 6):k + 7].min() + 1e-6:
            y = x[k * hop:].copy(); y[:192] *= np.linspace(0, 1, 192); h = asr(y); C.append((cer(ref, h, True) + .3 * abs(len(hz(h)) - len(hz(ref))), e[k], y))
    return np.r_[np.zeros(480, np.float32), min(C, key=lambda c: c[:2])[2]].astype(np.float32) if C else None
FIX = {'大王': '大亡'}  # 词典把“大王”念成 dài wáng，听着像“代王”；改成观众熟的 dà wáng
def variants(t):
    t = t.strip(); base = t if re.search(r'[。！？…]$', t) else t + '。'; o = [base]
    if base[-1] == '。': o.append(base[:-1] + '！')
    elif base[-1] == '！': o.append(base[:-1] + '。')
    else: o.append(base + '。' if base[-1] == '？' else base[:-1] + '。')
    if '，' in base: o.append(base.replace('，', '。', 1))
    return o
_fr = None
def homo(text, k=4):
    """同音改写：把多音字、生僻字换成同音同调的常用字，逼模型念对"""
    global _fr
    if _fr is None:
        _fr = {}
        for l in open(D + 'dict/jieba.dict.utf8', encoding='utf8'):
            w = l.split()
            if len(w[0]) == 1 and len(w) > 1: _fr[w[0]] = float(w[1])
    inv = {}
    for c, rs in lex().items():
        if len(rs) == 1 and _fr.get(c, 0) > 800: inv.setdefault(rs[0], []).append(c)
    o = []
    for i, c in enumerate(text):
        rs = lex().get(c)
        if not rs or (len(rs) == 1 and _fr.get(c, 0) > 3000): continue
        for r in rs[:2]:
            q = [x for x in sorted(inv.get(r, []), key=lambda x: -_fr[x]) if x != c][:1]
            if q: o.append(text[:i] + q[0] + text[i + 1:])
    return o[:k]
def take(text, ref, sids, speed, want=4, most=10, many=False):
    """多候选，直到至少 want 个且有读音全对的；仍不对就换语速/标点/备选音色"""
    for k, v in FIX.items(): text = text.replace(k, v)
    C = []; V = variants(text)
    plan = [(sids[0], V[0], 1.), (sids[0], V[1], 1.), (sids[0], V[0], .95), (sids[0], V[-1], 1.04), (sids[0], V[0], 1.08), (sids[0], V[1], .9), (sids[0], V[-1], .86)] + [(s, V[k % len(V)], q) for s in sids[1:] for k, q in enumerate((1., .93, 1.05))]
    for h in homo(text): plan.append((sids[0], h, 1.))
    if len(hz(ref)) <= 3: plan[2:2] = [(sids[0], c + V[k], q) for c, k, q in (('老人家，，@', 0, .97), ('这个桃子，，@', 0, .95), ('我说，，@', 0, 1.), ('这个桃子，，@', 1, .9))]  # @ 之前是垫字
    for i, (sid, v, q) in enumerate(plan[:most + 6]):
        x = carry(v.split('@')[1], sid, speed * q, v.split('@')[0], ref) if '@' in v else raw(v, sid, speed * q)
        if x is None: continue
        x = deghost(x, ref); r = score(x, ref); r.update(sid=sid, v=v, q=q); r['s'] -= (1.2 if many else 4.) * (sid != sids[0]); C.append((r['s'], i, r, x))  # 有名有姓的角色轻易不换嗓子
        if i + 1 >= want and C and min(c[2]['per'] for c in C) < .02: break
    C.sort(key=lambda c: (-c[0], c[1])); return C[0][2], C[0][3], [c[2] for c in C]
def mouth(x, fps=25):
    """口型包络：每帧 0–9（响度，已按句归一），给动画的嘴用"""
    e = env_ar(band(x, 250, 3500), .008, .05); h = SR / fps; v = np.array([e[int(i * h):int((i + 1) * h)].mean() for i in range(max(1, int(len(x) / h)))]); v = np.clip(v / (np.percentile(v, 95) + 1e-6), 0, 1) ** .7; return ''.join(str(int(round(q * 9))) for q in v)
def render(L, want=4):
    who = L['who']; R = role(who); S = L.get('style') or {}; P = merge(R, S); sids = [S['sid']] if S.get('sid') is not None else [R['sid'], R['alt']]
    parts = re.split(r'\|([\d.]+)\|', L.get('say') or L['text']); refs = [p for p in re.split(r'\|[\d.]+\|', L.get('say') or L['text'])]; segs = S.get('segs') or []; out = []; info = []; cur = 0.; spans = []
    # 分段生成：同一句各段锁定同一个音色
    for k in range(0, len(parts), 2):
        g = segs[k // 2] if k // 2 < len(segs) else {}
        r, x, al = take(parts[k], parts[k], [info[0]['sid']] if info else sids, P.get('speed', 1) * g.get('speed', 1), want, many=bool(P.get('many'))); info.append(r)
        # 语调放大过头会把声调推错：处理后再听写一遍，变差就收小起伏
        best = None
        for q in (1., .5, 0.):
            z = process(x, {**P, 'range': 1 + (P.get('range', 1) - 1) * q}, g); e = cer(parts[k], asr(signal.resample_poly(z, 160, 441), 16000), True)
            if best is None or e < best[0] - .01: best = (e, z)
            if e <= r['per'] + .03: break
        y = best[1]
        gap = float(parts[k + 1]) if k + 1 < len(parts) else 0; spans.append([round(cur, 3), round(cur + len(y) / SR, 3)]); cur += len(y) / SR + gap; out += [y, np.zeros(N(gap), np.float32)]
    y = np.concatenate(out); y = loud(y, -20.)
    if P.get('room') and P.get('wet'):
        w = eq(reverb(y, P['room'], 1., 0.).mean(1), ('hp', 220), ('lp', 7000)); d = pad(y, len(w)); w *= gain_ar(1 - .55 * np.minimum(1, env_ar(d, .01, .25) * 6), .02, .3); y = d + w * P['wet'] * 2.2  # 字间才让混响冒出来，字上让开
        e = np.nonzero(env_ar(y, .001, .05) > 10 ** -2.6)[0]; y = fade(y[:min(len(y), e[-1] + 1)], 0, .25)
    y = loud(y, -20 + P.get('gain', 0)); y = limiter(y, -2.5); dry = spans[-1][1]; y = pad(y, max(len(y), N(dry + P.get('tail', 0))))
    fin = asr(signal.resample_poly(y, 160, 441), 16000); ref = ''.join(parts[::2]); f, m = f0c(y); v = f[f > 0]
    rep = dict(id=L['id'], who=who, text=L['text'], sid=info[0]['sid'], alt=info[0]['sid'] != R['sid'], per=round(cer(ref, fin, True), 3), cer=round(cer(L['text'], fin), 3), raw_per=max(i['per'] for i in info), hyp=fin, f0=round(m), sd=round(float(12 * np.std(np.log2(v / m))), 1) if len(v) > 5 else 0, lufs=round(lufs(y), 1), tp=round(truepeak(y), 1), click=clicks(y), hf=round(float(todb(np.sqrt((eq(y, ('hp', 4000)) ** 2).mean() / (y ** 2).mean()))), 1), dur=round(len(y) / SR, 3))
    return y, rep, dict(id=L['id'], who=who, text=L['text'], dur=round(len(y) / SR, 3), speech=round(dry, 3), segs=spans, mouth=mouth(y[:N(dry)]))
def main():
    a = sys.argv[1:]; opt = {a[i]: a[i + 1] for i in range(len(a) - 1) if a[i] in ('--only', '--json')}; src, dst = a[0], a[1]; os.makedirs(dst, exist_ok=True); L = json.load(open(src, encoding='utf8'))
    old = {}; cp = dst + '/cues.json'; rp = dst + '/report.json'
    if os.path.exists(rp): old = {r['id']: (r, c) for r, c in zip(json.load(open(rp)), json.load(open(cp)))}
    if '--only' in opt: ids = opt['--only'].split(','); L_ = [l for l in L if l['id'] in ids]
    else: L_ = L
    for l in L_:
        key = hashlib.md5((json.dumps([l, merge(role(l['who']), l.get('style') or {})], ensure_ascii=False, sort_keys=True) + 'v8').encode()).hexdigest()[:10]
        if l['id'] in old and old[l['id']][0].get('key') == key and os.path.exists(f"{dst}/{l['id']}.wav") and '--only' not in opt: continue
        t = time.time(); y, r, c = render(l, 2 if '--fast' in a else 4); r['key'] = key; save(f"{dst}/{l['id']}.wav", y); old[l['id']] = (r, c)
        print(f"{r['id']:>6} {r['who']:<5} sid{r['sid']}{'*' if r['alt'] else ' '} 读音错{r['per']:.2f} 字错{r['cer']:.2f} F0 {r['f0']}±{r['sd']} {r['dur']:.2f}s hf{r['hf']} 爆{r['click']}  {r['text']} → {r['hyp']}  ({time.time() - t:.0f}s)", flush=True)
        K = [old[x['id']] for x in L if x['id'] in old]; json.dump([k[0] for k in K], open(rp, 'w'), ensure_ascii=False, indent=1); json.dump([k[1] for k in K], open(cp, 'w'), ensure_ascii=False, indent=1)
    if '--json' in opt:  # 影片要的表：{ '镜头/第几句': { dur, env } }，env 每秒 25 帧、每帧一位数字 0–9
        json.dump({l['id']: dict(dur=old[l['id']][1]['speech'], env=old[l['id']][1]['mouth']) for l in L if l['id'] in old}, open(opt['--json'], 'w'), ensure_ascii=False, separators=(',', ':'))
if __name__ == '__main__': main()

