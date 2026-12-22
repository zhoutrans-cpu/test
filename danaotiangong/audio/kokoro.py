"""合成引擎：直接驱动声学模型，不经过引擎自带的切句。
为什么不用现成的封装：它遇到标点就切开、逐段单独合成，短词（“甜。”“发兵。”）前后会多出鬼音，整句的语气也断了。
直接喂模型还能拿到每个音素的时长，于是：① 短词可以放在长句里念，再按音素边界精确裁出来；② 知道每一刻在发哪个元音，嘴型可以跟着变。

say(text, sid, speed, before='', after='') → (声音 24k, 音素表 [(起, 止, 音素)…])   before/after 是垫话，只陪着念，不留下
"""
import os, sys, hashlib
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import zhuyin as Z
D, SR, HOP = Z.D, 24000, 600
_S = _V = _T = None
def _load(threads=2):
    global _S, _V, _T
    if _S is None:
        import onnxruntime as ort
        o = ort.SessionOptions(); o.intra_op_num_threads = threads; o.log_severity_level = 3
        _S = ort.InferenceSession(D + 'model.onnx', o, providers=['CPUExecutionProvider']); _V = np.memmap(D + 'voices.bin', np.float32, 'r').reshape(-1, 510, 256)
        _T = {}
        for l in open(D + 'tokens.txt', encoding='utf8'):
            l = l.rstrip('\n'); k, v = l.rsplit(' ', 1); _T[k if k else ' '] = int(v)
        _T.setdefault(' ', 16)
    return _S, _V, _T
def tokens(text):
    """→ [音素…]，词与词之间有 '/'"""
    o, P = [], Z.phones(text)
    for i, (k, v) in enumerate(P):
        if k == 'p': o.append({'，': ',', '。': '.', '！': '!', '？': '?', '、': ',', '：': ':', '；': ';', '…': '…', '—': '—'}[v]); continue
        nxt = i + 1 < len(P) and P[i + 1][0] == 'w'
        for a, t in v: o += a.split() + [str(t)]
        if nxt: o.append('/')
    return o
def run(ph, sid, speed=1., style=None):
    s, V, T = _load(); ids = [T[p] for p in ph if p in T]; miss = [p for p in ph if p not in T]
    if miss: raise KeyError(f'没有这个音素: {miss}')
    n = len(ids); st = np.array(V[sid, min(max((style or n) - 1, 0), 509)], np.float32)[None]
    a, d = s.run(None, {'tokens': np.array([[0, *ids, 0]], np.int64), 'style': st, 'speed': np.array([speed], np.float32)})
    return np.asarray(a, np.float32).ravel(), np.asarray(d).ravel()
def say(text, sid, speed=1., before='', after='', pad=(.06, .09)):
    b, m, e = tokens(before), tokens(text), tokens(after); y, d = run(b + m + e, sid, speed); t = np.concatenate([[0], np.cumsum(d)]) * HOP / SR
    # d[0] 是开头的静音；第 i 个音素占 t[i+1]..t[i+2]
    seg = [(float(t[i + 1]), float(t[i + 2]), p) for i, p in enumerate(b + m + e)]; me = seg[len(b):len(b) + len(m)]
    k0, k1 = (0., len(y) / SR); W = [x for x in me if x[2] not in Z_PUN]
    if before: k0 = max(W[0][0] - pad[0], seg[len(b) - 1][0])
    if after: k1 = min(W[-1][1] + pad[1], seg[len(b) + len(m)][0] if len(seg) > len(b) + len(m) else k1)
    if before or after:
        y = y[int(k0 * SR):int(k1 * SR)].copy(); f = int(.012 * SR); y[:f] *= np.linspace(0, 1, f); g = int(min(.05, pad[1]) * SR); y[-g:] *= np.linspace(1, 0, g) ** 1.5
    return y, [(a - k0, c - k0, p) for a, c, p in me]
Z_PUN = set(',.!?:;…—/ 12345')
# ——— 嘴型：a 大张 o 圆 u 撮 i 扁 e 半开 m 闭 . 停
# 复合韵母按顺序写两三个字母，时长均分
VIS = {**dict.fromkeys('ㄅㄆㄇ', 'm'), 'ㄈ': 'f', **dict.fromkeys('ㄉㄊㄋㄌㄍㄎㄏ', 'c'), **dict.fromkeys('ㄐㄑㄒㄓㄔㄕㄖㄗㄘㄙ', 's'),
       'ㄚ': 'a', 'ㄛ': 'o', 'ㄜ': 'e', 'ㄝ': 'e', 'ㄞ': 'aae', 'ㄟ': 'ei', 'ㄠ': 'aao', 'ㄡ': 'ou', 'ㄢ': 'aae', 'ㄣ': 'e', 'ㄤ': 'a', 'ㄥ': 'e', 'ㄦ': 'ae', 'ㄧ': 'i', 'ㄨ': 'u', 'ㄩ': 'u', 'ㄭ': 'i', '十': 'i', 'R': 'e',
       '压': 'ia', '要': 'iao', '言': 'iae', '阳': 'iaa', '用': 'uo', '又': 'iou', '也': 'ie', '阴': 'i', '应': 'ie', '外': 'uae', '穵': 'ua', '万': 'uae', '王': 'uaa', '为': 'uei', '文': 'ue', '中': 'oo', '瓮': 'ue', '我': 'uo', '月': 'ue', '元': 'uae', '云': 'u'}
def vis(ph, dur, fps=25):
    """音素表 [(起, 止, 音素)…] → 每帧一个字母"""
    o = []
    for i in range(max(1, int(np.ceil(dur * fps)))):
        t = (i + .5) / fps; c = '.'
        for a, b, q in ph:
            if a <= t < b: v = VIS.get(q, '.'); c = v[min(len(v) - 1, int((t - a) / max(1e-6, b - a) * len(v)))]; break
        o.append(c)
    return ''.join(o)
