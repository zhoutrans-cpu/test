"""声音系统的底层：读写、滤波、动态、空间、测量、画图。全片统一 44.1kHz、float32；立体声形状为 (n,2)。"""
import os, sys, ctypes, hashlib, subprocess, tempfile
import numpy as np, soundfile as sf
from scipy import signal
SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
WORK = os.environ.get('DNTG_AUDIO_WORK') or os.path.join(tempfile.gettempdir(), 'dntg-audio')   # 中间结果与缓存放这里，删了可以重算
os.makedirs(WORK + '/cache', exist_ok=True); os.makedirs(WORK + '/png', exist_ok=True); os.makedirs(WORK + '/wav', exist_ok=True)

# —— C 内核
def _lib():
    src = open(HERE + '/native.c', 'rb').read(); so = f'{WORK}/cache/native_{hashlib.md5(src).hexdigest()[:10]}.so'
    if not os.path.exists(so):
        subprocess.check_call(['gcc', '-O3', '-march=native', '-ffast-math', '-shared', '-fPIC', '-o', so + f'.{os.getpid()}', HERE + '/native.c', '-lm']); os.replace(so + f'.{os.getpid()}', so)
    return ctypes.CDLL(so)
_L = _lib(); _d = ctypes.c_double
_f = lambda a: np.ascontiguousarray(a, dtype=np.float32)
_p = lambda a: a.ctypes.data_as(ctypes.c_void_p)
def full(v, n):
    """标量或曲线 → 长度 n 的 float32 控制信号"""
    v = np.asarray(v, np.float32)
    if v.ndim == 0: return np.full(n, v, np.float32)
    return _f(v if len(v) == n else np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(v)), v))
def env_ar(x, att, rel): x = _f(x); o = np.empty_like(x); _L.env_ar(_p(x), len(x), _d(np.exp(-1 / (att * SR))), _d(np.exp(-1 / (rel * SR))), _p(o)); return o
def gain_ar(g, att, rel): g = _f(g); o = np.empty_like(g); _L.gain_ar(_p(g), len(g), _d(np.exp(-1 / (att * SR))), _d(np.exp(-1 / (rel * SR))), _p(o)); return o
def svf(x, fc, q=0.707, mode='lp'):
    """时变滤波，fc/q 可为曲线"""
    if x.ndim == 2: return np.stack([svf(x[:, i], fc, q, mode) for i in range(x.shape[1])], 1)
    x = _f(x); o = np.empty_like(x); a, b = full(fc, len(x)), full(q, len(x))
    _L.svf(_p(x), len(x), _p(a), _p(b), _d(SR), {'lp': 0, 'hp': 1, 'bp': 2, 'notch': 3}[mode], _p(o)); return o
def string_ks(x, f, t60, dark, disp=0., bend=0.):
    n = len(x); f = full(f, n); g = np.power(10., -3. / (np.maximum(full(t60, n), .01) * f)).astype(np.float32)
    x = _f(x); o = np.empty_like(x); lp = full(dark, n); _L.string_ks(_p(x), n, _p(f), _p(g), _p(lp), _d(disp), _d(bend), _d(SR), _p(o)); return o
def modal(x, freqs, t60, amps, glide=1.):
    x = _f(x); n = len(x); o = np.zeros_like(x); a, b, c, g = _f(freqs), _f(t60), _f(amps), full(glide, n)
    _L.modal(_p(x), n, len(a), _p(a), _p(b), _p(c), _p(g), _d(SR), _p(o)); return o
def addsyn(f0, amp, hop, seed=0, mult=None, phase0=None):
    """f0 逐样本频率；amp 形状 (谐波数, 控制帧数)"""
    f0 = _f(f0); n = len(f0); m, nc = amp.shape; amp = _f(amp); ph = np.cumsum(f0.astype(np.float64)) / SR
    r = _f(np.random.default_rng(seed).random(m) if phase0 is None else phase0); mu = _f(np.arange(1, m + 1) if mult is None else mult)
    o = np.zeros(n, np.float32); _L.addsyn(_p(ph), _p(f0), n, m, hop, nc, _p(amp), _p(r), _p(mu), _d(SR), _p(o)); return o

# —— 基础
db = lambda x: 10 ** (x / 20)
todb = lambda x: 20 * np.log10(np.maximum(np.abs(x), 1e-9))
mtof = lambda m: 440. * 2 ** ((np.asarray(m, float) - 69) / 12)
N = lambda s: int(round(s * SR))
rng = lambda seed: np.random.default_rng(seed if isinstance(seed, int) else int(hashlib.md5(str(seed).encode()).hexdigest()[:8], 16))
def T(n): return np.arange(n) / SR
def kf(n, pts, curve=1.):
    """关键帧曲线：pts=[(秒,值)…]"""
    a = np.array(pts, float); return np.interp(np.arange(n) / SR, a[:, 0], a[:, 1]).astype(np.float32)
def smooth(x, sec): k = max(1, N(sec)); w = np.hanning(k + 2)[1:-1]; w /= w.sum(); return signal.fftconvolve(np.pad(x, (k, k), 'edge'), w, 'same')[k:-k].astype(np.float32)
def wobble(n, rate, seed=0):
    """慢速随机起伏，约 -1..1，rate 为 Hz"""
    r = rng(seed); m = int(n / SR * rate) + 6; y = r.standard_normal(m); 
    from scipy.interpolate import CubicSpline
    return np.clip(CubicSpline(np.arange(m), y)(np.arange(n) / SR * rate + 1) * .6, -1.6, 1.6).astype(np.float32)
def white(n, seed=0, ch=None): return rng(seed).standard_normal(n if ch is None else (n, ch)).astype(np.float32) * .3
def pink(n, seed=0, tilt=-3., ch=None):
    """有色噪声：每倍频程 tilt dB"""
    if ch: return np.stack([pink(n, f'{seed}/{c}', tilt) for c in range(ch)], 1)
    X = np.fft.rfft(rng(seed).standard_normal(n)); f = np.maximum(np.fft.rfftfreq(n, 1 / SR), 20.); X *= (f / 1000) ** (tilt / 6.02); X[0] = 0
    y = np.fft.irfft(X, n); return (y / (y.std() + 1e-9) * .3).astype(np.float32)
def fade(x, a=.005, b=.02):
    x = x.copy(); na, nb = min(N(a), len(x)), min(N(b), len(x)); s = (slice(None),) + (None,) * (x.ndim - 1)
    if na: x[:na] *= (.5 - .5 * np.cos(np.linspace(0, np.pi, na)))[s]
    if nb: x[-nb:] *= (.5 + .5 * np.cos(np.linspace(0, np.pi, nb)))[s]
    return x
def st(x, pan=0., width=0., seed=0):
    """单声道 → 立体声：等功率声像 pan∈[-1,1]；width 用短延时去相关"""
    if x.ndim == 2: x_l, x_r = x[:, 0], x[:, 1]; g = (pan + 1) / 2; return np.stack([x_l * min(1, 2 * (1 - g)), x_r * min(1, 2 * g)], 1) if pan else x
    a = (pan + 1) * np.pi / 4; o = np.stack([x * np.cos(a), x * np.sin(a)], 1) * 1.0
    if width:
        r = rng(('w', seed)); 
        for c in range(2):
            ir = np.zeros(N(.018)); ir[0] = 1
            for k in range(7): ir[r.integers(N(.002), len(ir))] += r.choice([-1, 1]) * .38 * width
            o[:, c] = signal.fftconvolve(o[:, c], ir / np.sqrt((ir ** 2).sum()))[:len(o)]
    return o.astype(np.float32)
def norm(x, peak=.9): return x * (peak / (np.abs(x).max() + 1e-9))
def place(buf, x, t, g=1.):
    """把 x 叠进 buf 的 t 秒处（自动裁剪）"""
    i = N(t); 
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), len(buf) - i)
    if n > 0: buf[i:i + n] += (x[:n] if x.ndim == buf.ndim else st(x[:n])) * g
    return buf
def pad(x, n): return x[:n] if len(x) >= n else np.concatenate([x, np.zeros((n - len(x),) + x.shape[1:], x.dtype)])
def warp(x, ratio):
    """变速重采样（音高随之改变）；ratio 为逐输出样本的播放速率"""
    pos = np.cumsum(ratio) - ratio[0]; pos = pos[pos < len(x) - 2]; i = pos.astype(int); fr = (pos - i)
    xp = np.pad(x, (1, 3)); a, b, c, d = xp[i], xp[i + 1], xp[i + 2], xp[i + 3]
    return (b + .5 * fr * (c - a + fr * (2 * a - 5 * b + 4 * c - d + fr * (3 * (b - c) + d - a)))).astype(np.float32)
def shift(x, st_): r = 2 ** (st_ / 12); return warp(x, np.full(int(len(x) / r), r)) if x.ndim == 1 else np.stack([shift(x[:, i], st_) for i in range(2)], 1)
def resamp(x, a, b=SR): 
    if a == b: return x
    g = np.gcd(int(a), int(b)); return signal.resample_poly(x, b // g, a // g, axis=0).astype(np.float32)
def conv(x, ir):
    if x.ndim == 1 and ir.ndim == 1: return signal.fftconvolve(x, ir).astype(np.float32)
    if x.ndim == 1: x = np.stack([x, x], 1)
    if ir.ndim == 1: ir = np.stack([ir, ir], 1)
    return np.stack([signal.fftconvolve(x[:, c], ir[:, c]) for c in range(2)], 1).astype(np.float32)

# —— 均衡
def biquad(kind, f, g=0., q=.707):
    A = 10 ** (g / 40); w = 2 * np.pi * min(f, SR * .48) / SR; c, s = np.cos(w), np.sin(w); al = s / (2 * q)
    if kind == 'peak': b = [1 + al * A, -2 * c, 1 - al * A]; a = [1 + al / A, -2 * c, 1 - al / A]
    elif kind == 'lp': b = [(1 - c) / 2, 1 - c, (1 - c) / 2]; a = [1 + al, -2 * c, 1 - al]
    elif kind == 'hp': b = [(1 + c) / 2, -(1 + c), (1 + c) / 2]; a = [1 + al, -2 * c, 1 - al]
    else:
        r = 2 * np.sqrt(A) * al; m = -1 if kind == 'hs' else 1
        b = [A * ((A + 1) - m * (A - 1) * c + r), m * 2 * A * ((A - 1) - m * (A + 1) * c), A * ((A + 1) - m * (A - 1) * c - r)]
        a = [(A + 1) + m * (A - 1) * c + r, -m * 2 * ((A - 1) + m * (A + 1) * c), (A + 1) + m * (A - 1) * c - r]
    return np.r_[np.array(b) / a[0], 1, np.array(a[1:]) / a[0]]
def eq(x, *bands):
    """eq(x, ('hp',80), ('peak',3000,3,1.2), ('ls',200,-2), ('hs',8000,4), ('lp',12000))"""
    sos = []
    for b in bands:
        k, f = b[0], b[1]
        sos.append(biquad(k, f, 0, b[2] if len(b) > 2 else .707) if k in ('lp', 'hp') else biquad(k, f, b[2], b[3] if len(b) > 3 else .707))
    return signal.sosfilt(np.array(sos), x, axis=0).astype(np.float32)
def band(x, lo, hi, order=2): return signal.sosfilt(signal.butter(order, [lo, min(hi, SR * .47)], 'band', fs=SR, output='sos'), x, axis=0).astype(np.float32)
def matcheq(x, f, g_db):
    """按 (频率, dB) 折线做线性相位均衡"""
    h = signal.firwin2(2047, np.r_[0, np.array(f) / (SR / 2), 1], db(np.r_[g_db[0], g_db, g_db[-1]])); return signal.fftconvolve(x, h if x.ndim == 1 else h[:, None], 'same').astype(np.float32)

# —— 动态
def comp(x, thr=-20, ratio=3, att=.005, rel=.12, knee=6, makeup=0., key=None):
    k = np.abs(x if key is None else key); k = k.max(1) if k.ndim == 2 else k
    e = todb(env_ar(k, .001, .03)); o = e - thr; gr = np.where(o < -knee / 2, 0, np.where(o > knee / 2, o, (o + knee / 2) ** 2 / (2 * knee))) * (1 / ratio - 1)
    g = gain_ar(db(gr), att, rel) * db(makeup); return (x * (g if x.ndim == 1 else g[:, None])).astype(np.float32)
def sat(x, drive=1.5, bias=.0): return ((np.tanh(x * drive + bias) - np.tanh(bias)) / np.tanh(drive)).astype(np.float32)
def limiter(x, ceil_db=-1.5, look=.004, rel=.09):
    """前视真峰值限幅：在 4 倍过采样上找峰"""
    c = db(ceil_db); y = x if x.ndim == 2 else x[:, None]; pk = np.zeros(len(y), np.float32)
    for ch in range(y.shape[1]): u = np.abs(signal.resample_poly(y[:, ch], 4, 1)); pk = np.maximum(pk, u[:len(y) * 4].reshape(-1, 4).max(1))
    L = N(look); from scipy.ndimage import maximum_filter1d
    pk = maximum_filter1d(pk, 2 * L + 1); g = np.minimum(1, c / np.maximum(pk, 1e-6)); g = gain_ar(g, 1e-6, rel); w = np.hanning(L + 2)[1:-1]; g = np.minimum(g, 1); g = signal.fftconvolve(np.pad(g, L, 'edge'), w / w.sum(), 'same')[L:-L]
    o = (y * g[:, None]).astype(np.float32); return o if x.ndim == 2 else o[:, 0]

# —— 空间：由噪声合成的房间响应（分频段衰减 + 早期反射 + 左右去相关）
ROOMS = {  # rt 低/中/高频混响时间，pre 预延时，er 早反射量，lo/hi 频带，width 声场宽度
  'studio': dict(rt=(.35, .3, .2), pre=.004, er=.9, lo=150, hi=9000),
  'hall':   dict(rt=(2.4, 2.1, 1.1), pre=.022, er=.5, lo=120, hi=8500),
  'palace': dict(rt=(3.6, 3.2, 1.7), pre=.034, er=.55, lo=130, hi=9500),
  'cave':   dict(rt=(1.9, 1.6, .7), pre=.012, er=1.0, lo=140, hi=6000),
  'canyon': dict(rt=(2.6, 1.8, .7), pre=.09, er=.8, lo=160, hi=5000),
  'cosmos': dict(rt=(6.5, 6., 3.2), pre=.05, er=.15, lo=160, hi=10000),
  'plate':  dict(rt=(1.4, 1.5, 1.2), pre=.002, er=.0, lo=200, hi=12000)}
_irs = {}
def room_ir(name):
    if name in _irs: return _irs[name]
    p = ROOMS[name]; r = rng(('ir', name)); n = N(max(p['rt']) * 1.15 + p['pre']); t = T(n); o = np.zeros((n, 2), np.float32)
    for c in range(2):
        w = r.standard_normal(n); y = np.zeros(n)
        bands = [(40, 300), (300, 2500), (2500, 16000)]
        for (a, b), rt in zip(bands, p['rt']): y += signal.sosfilt(signal.butter(2, [a, b], 'band', fs=SR, output='sos'), w) * np.exp(-6.9 * t / rt)
        y *= np.minimum(1, t / (.012 + .02 * (p['rt'][1] > 3)))  # 扩散渐起
        o[:, c] = np.roll(y, N(p['pre'])); o[:N(p['pre']), c] = 0
        for k in range(10):
            i = N(p['pre'] * .4 + .004 + r.random() ** 1.4 * .065 * (1 + p['pre'] * 12)); 
            if i < n: o[i, c] += r.choice([-1, 1]) * p['er'] * 9 * np.exp(-i / SR / .05)
    o = eq(o, ('hp', p['lo']), ('lp', p['hi'])); o /= np.sqrt((o ** 2).sum(0)).mean(); _irs[name] = o; return o
def reverb(x, room='hall', wet=.25, dry=1., tail=True):
    x = st(x) if x.ndim == 1 else x; w = conv(x, room_ir(room)) * wet; w = w if tail else w[:len(x)]; w[:len(x)] += x * dry; return w
def echo(x, t=.32, fb=.35, n=4, lp=3500):
    x = st(x) if x.ndim == 1 else x; o = pad(x, len(x) + N(t * n)).copy(); d = x
    for k in range(1, n + 1): d = eq(d, ('lp', lp), ('hp', 250)) * fb; place(o, d[:, ::(-1 if k % 2 else 1)] * np.array([1., .55]), t * k)
    return o

# —— 测量
def lufs(x, sr=SR):
    import pyloudnorm as pyln
    if len(x) < sr * .42: x = np.concatenate([x, np.zeros((int(sr * .42) - len(x) + 1,) + x.shape[1:])])
    return float(pyln.Meter(sr).integrated_loudness(np.asarray(x, np.float64)))
def loud(x, target=-18.): 
    l = lufs(x); return x * db(target - l) if np.isfinite(l) and l > -65 else x
def truepeak(x): x = x if x.ndim == 2 else x[:, None]; return float(todb(max(np.abs(signal.resample_poly(x[:, c], 4, 1)).max() for c in range(x.shape[1]))))
def f0track(x, sr=SR, lo=65, hi=900, thr=.45):
    y = signal.resample_poly(x, 1, 2) if sr > 30000 else x; s = sr / 2 if sr > 30000 else sr; fr = int(max(.04, 3 / lo) * s); hop = int(.01 * s); o = []
    pk = np.sqrt((y ** 2).mean()) + 1e-9
    for i in range(0, len(y) - fr, hop):
        w = y[i:i + fr] * np.hanning(fr)
        if np.sqrt((w ** 2).mean()) < pk * .12: o.append(0); continue
        a = np.fft.irfft(np.abs(np.fft.rfft(w, 2 * fr)) ** 2)[:fr]; h = np.hanning(fr); n_ = np.fft.irfft(np.abs(np.fft.rfft(h, 2 * fr)) ** 2)[:fr]; a = a / (a[0] + 1e-12) / (n_ / n_[0] + 1e-3)
        l0, l1 = int(s / hi), int(s / lo); seg = a[l0:l1]; m = seg.max(); k = l0 + int(np.argmax(seg > m * .92)); 
        while k + 1 < l1 and a[k + 1] > a[k]: k += 1
        if m < thr: o.append(0); continue
        d = (a[k - 1] - a[k + 1]) / (2 * (a[k - 1] - 2 * a[k] + a[k + 1]) - 1e-12) if 0 < k < fr - 1 else 0; o.append(s / (k + np.clip(d, -.5, .5)))
    return np.array(o)
def centroid(x, sr=SR): x = x if x.ndim == 1 else x.mean(1); S = np.abs(np.fft.rfft(x)) ** 2; f = np.fft.rfftfreq(len(x), 1 / sr); return float((S * f).sum() / (S.sum() + 1e-12))
def attack(x): x = x if x.ndim == 1 else np.abs(x).max(1); e = env_ar(x, .001, .01); p = e.max(); a = np.argmax(e > .1 * p); return float((np.argmax(e > .9 * p) - a) / SR)
def t60(x):
    x = x if x.ndim == 1 else x.mean(1); e = todb(env_ar(x, .002, .03)); i = e.argmax(); a = e[i]; j = np.argmax(e[i:] < a - 25) or len(e) - i - 1; return float(j / SR * 60 / max(1, a - e[i + j]))

# —— 画图
def _cmap(v):
    c = np.array([[10, 9, 20], [40, 22, 82], [120, 30, 110], [200, 60, 70], [245, 150, 50], [255, 245, 190]], float); v = np.clip(v, 0, 1) * 5; i = np.minimum(v.astype(int), 4); return c[i] + (c[i + 1] - c[i]) * (v - i)[..., None]
def spec_png(items, path, w=900, h=230, fmin=40, fmax=18000, rng_db=75, cols=1):
    """items: [(标题, 信号)] → 每条一格：对数频谱图 + 波形"""
    from PIL import Image, ImageDraw, ImageFont
    font = ImageFont.truetype(FONT, 13) if FONT else None; rows = -(-len(items) // cols); im = Image.new('RGB', (w * cols, h * rows), (8, 8, 14)); d = ImageDraw.Draw(im)
    for k, (name, x) in enumerate(items):
        ox, oy = (k % cols) * w, (k // cols) * h; sp = h - 62; m = x.mean(1) if x.ndim == 2 else x; hop = max(64, len(m) // w); f, t, S = signal.stft(m, SR, nperseg=2048, noverlap=2048 - min(hop, 1024), nfft=4096); S = todb(S); S -= S.max()
        fy = np.geomspace(fmax, fmin, sp); fi = np.clip(np.interp(fy, f, np.arange(len(f))), 0, len(f) - 1); ti = np.linspace(0, len(t) - 1, w - 50); lo = fi.astype(int); G = S[np.round(fi).astype(int)][:, np.round(ti).astype(int)]
        im.paste(Image.fromarray(_cmap(1 + G / rng_db).astype(np.uint8)), (ox + 44, oy + 18))
        for fr in (100, 300, 1000, 3000, 10000): y = oy + 18 + int(np.interp(-np.log(fr), -np.log(fy), np.arange(sp))); d.line([(ox + 40, y), (ox + 44, y)], fill=(150, 150, 150)); d.text((ox + 4, y - 8), f'{fr / 1000:g}k' if fr >= 1000 else str(fr), fill=(150, 150, 150), font=font)
        W = w - 50; q = len(m) // W + 1; e = np.abs(pad(m, q * W)).reshape(W, q).max(1); e = e / (e.max() + 1e-9) * 19
        for i in range(W): d.line([(ox + 44 + i, oy + h - 22 - e[i]), (ox + 44 + i, oy + h - 22 + e[i])], fill=(217, 164, 65))
        d.text((ox + 46, oy + 1), f'{name}   {len(m) / SR:.2f}s  重心{centroid(m):.0f}Hz', fill=(239, 230, 210), font=font)
    im.save(path); return path
FONT = next((p for p in (subprocess.run(['fc-match', '-f', '%{file}', 'sans:lang=zh-cn'], capture_output=True, text=True).stdout,) if p and os.path.exists(p)), None)
def load(p): x, sr = sf.read(p, dtype='float32'); return resamp(x, sr)
def save(p, x): os.makedirs(os.path.dirname(p) or '.', exist_ok=True); sf.write(p, np.clip(x, -1, 1), SR, subtype='PCM_16'); return p
