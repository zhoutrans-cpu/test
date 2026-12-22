"""音效库。S = {名字: 说明}；get(名字, dur=None, seed=0, **参数) → 立体声 (n,2)，已按“离镜头一米”的合理响度归好。
人声、猴群、呐喊取自语音合成的真人声底再加工；掌声、部分铜器取自采样；其余为模态/颗粒/湍流合成。
命令行: python -I sfx.py [名字…]  → WORK/wav/sfx_*.wav 与 WORK/png/sfx_*.png"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from inst import *
from inst import _fmt
S, F, LU = {}, {}, {}
def sfx(name, desc, dur, lu=-20.):
    def w(f): S[name] = desc; F[name] = (f, dur); LU[name] = lu; return f
    return w
_c = {}
def mom(x):
    """最响的 400ms 的响度：短音效用整体响度会失真"""
    y = pad(x, max(len(x), N(.9))); y = eq(y, ('hs', 1500, 4), ('hp', 45)); k = N(.2); e = signal.fftconvolve((y ** 2).sum(1) if y.ndim == 2 else y ** 2, np.ones(k) / k, 'same').max(); return float(10 * np.log10(e + 1e-12) - .7)
def get(name, dur=None, seed=0, **k):
    key = (name, dur, seed, tuple(sorted(k.items())))
    if key not in _c:
        f, d = F[name]; y = f(dur or d, seed, **k); y = st(y) if y.ndim == 1 else y; y = eq(y, ('hp', 24)); _c[key] = np.clip(limiter(y * db(LU[name] - mom(y)), -1.), -1, 1)
    return _c[key]
# ——— 小工具
def exp_(n, t60_): return np.exp(-6.9 * T(n) / t60_).astype(np.float32)
def burst(n, lo, hi, t60_, seed, att=.0005): return band(white(n, seed), lo, hi) * exp_(n, t60_) * np.minimum(1, T(n) / att)
def swell(n, a, peak, b=None):
    """a 秒升到 peak 位置(0..1) 再落下的包络"""
    u = np.linspace(0, 1, n); return (np.where(u < peak, (u / peak) ** a, np.maximum(0, (1 - u) / (1 - peak)) ** (b or a))).astype(np.float32)
def grains(dur, rate, fn, seed=0, rate_env=None, wide=.8, tail=.5):
    """泊松颗粒：rate 每秒个数，rate_env(u)→倍率；fn(r)→(单声道, 增益)"""
    r = rng(('gr', seed)); buf = np.zeros((N(dur + tail), 2), np.float32); t = 0.
    while True:
        t += r.exponential(1 / rate)
        if t >= dur: break
        k = rate_env(t / dur) if rate_env else 1
        if r.random() < k: x, g = fn(r); place(buf, st(x, r.uniform(-wide, wide)), t, g * (.4 + .6 * k))
    return buf
def turb(n, seed, fc, q=1.2, tilt=-3., gust=.5, rate=.4, mode='bp'):
    """湍流：有色噪声 + 随阵风漂移的共振"""
    o = []; mid = pink(n, (seed, 'm'), tilt)  # 左右留一半相关，免得“空心”
    for c in range(2): g = wobble(n, rate, (seed, 'g')) * .8 + wobble(n, rate * 3, (seed, c)) * .35; o.append(svf(pink(n, (seed, 'n', c), tilt) * .75 + mid * .66, full(fc, n) * 2 ** (g * gust), q, mode) * np.clip(1 + g * .75 * min(1, gust * 1.4), .08, 3))
    return np.stack(o, 1)
def sub(f0, f1, dur, t60_=None, curve=.06): n = N(dur); f = f1 + (f0 - f1) * np.exp(-T(n) / curve); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * exp_(n, t60_ or dur) * np.minimum(1, T(n) / .002)).astype(np.float32)
def panmove(x, a, b, curve=None): p = (np.linspace(a, b, len(x)) if curve is None else curve); g = (p + 1) * np.pi / 4; return np.stack([x * np.cos(g), x * np.sin(g)], 1).astype(np.float32)
def bar(f, t60_, seed, m=9, vel=1., dens=1., dur=None):
    """金属杆/刃：自由杆模态 + 扭转模态成对出现"""
    r = rng(('bar', seed)); b = np.array([1, 2.756, 5.404, 8.933, 13.34, 18.64, 24.8, 31.9])[:m]; fr = np.r_[f * b, f * b[:-1] * 1.47 * r.uniform(.97, 1.03, len(b) - 1), f * b * 1.004]; a = np.r_[np.ones(len(b)), .6 * np.ones(len(b) - 1), .6 * np.ones(len(b))] * (fr / f) ** (-.35 + .2 * vel) * r.uniform(.5, 1.2, len(fr)); n = N(dur or t60_ * 1.2); x = np.zeros(n, np.float32); x[0] = 1; k = N(.004); x[1:k] += white(k - 1, seed) * .5 * np.exp(-T(k - 1) / .001); y = modal(x, fr, t60_ * (fr / f) ** -.5, a, 1 + .004 * np.exp(-T(n) / .05)); return y / (np.abs(y).max() + 1e-9)
def stone(f, t60_, seed, dur=.5):
    r = rng(('stn', seed)); fr = f * np.array([1, 1.43, 1.98, 2.6, 3.7, 5.2, 7.7]) * r.uniform(.93, 1.07, 7); n = N(dur); x = pad(white(N(.008), (seed, 1)) * np.exp(-T(N(.008)) / .0018), n); y = modal(x, fr, t60_ * (fr / f) ** -.6, np.array([1, .8, .7, .6, .4, .3, .2])); return y / (np.abs(y).max() + 1e-9)
def bubble(f, r): d = r.uniform(.03, .09) * (800 / f) ** .4; n = N(d * 2.4); t = T(n); return (np.sin(2 * np.pi * np.cumsum(f * (1 + 2.2 * t / d * r.uniform(.1, .5))) / SR) * np.exp(-t / (d * .4)) * np.minimum(1, t / .002)).astype(np.float32)
def crowd(texts, sids, count, dur, seed, pitch=(-2, 2), form=(0, 0), speed=(.95, 1.15), shout=.5, spread=.35, room='canyon', wet=.35, mono=None):
    """真人声底的人群：很多人各喊各的，音高、时刻、远近都不同"""
    from voice import raw, rubber, sat as _s
    r = rng(('cr', seed)); pool = []
    for i, s in enumerate(sids):
        x = resamp(raw(texts[i % len(texts)], s, 1.12), 24000); x = eq(x, ('hp', 120)); e = np.nonzero(np.abs(x) > .02 * np.abs(x).max())[0]; x = x[e[0]:e[-1]]; x = x / (np.abs(x).max() + 1e-6)
        for j in range(2): y = rubber(x, r.uniform(*pitch), r.uniform(*form), np.linspace(1.5, -1, 64) * shout); y = eq(sat(y * 1.6, 1 + 2 * shout), ('peak', 1200, 3, .8), ('peak', 2800, 4 * shout, .8)); pool.append(y / (np.sqrt((y ** 2).mean()) + 1e-6) * .1)
    buf = np.zeros((N(dur + .5), 2), np.float32)
    for i in range(count):
        d = r.beta(1.2, 2.2); x = pool[int(r.integers(len(pool)))]; x = shift(x, r.uniform(-.8, .8)); x = eq(x, ('lp', 11000 * (1 - .75 * d) + 600)); t = max(0, r.normal(.12, spread) if mono is None else r.random() * max(.1, dur - len(x) / SR)); place(buf, st(x, r.uniform(-.95, .95)), min(t, dur - .1), 1 - .75 * d)
    return reverb(buf, room, wet, .8)[:N(dur + 1.)]
MALE = [60, 70, 76, 77, 78, 80, 81, 88, 96, 100, 59, 61]; KID = [41, 44, 54, 11, 39, 43, 40, 48]

# ——— 自然
@sfx('风', '山风，阵阵起伏（可循环 loop）', 10, -25)
def _(d, s): n = N(d); return fade(turb(n, s, 420, .9, -3.5, .8, .35) + turb(n, (s, 1), 1500, 2.2, -3, .7, .5) * .28 + eq(pink(n, (s, 2), -6, 2), ('lp', 140)) * .35, .8, .9)
@sfx('雪风', '高处的雪风：细、冷、带哨音和冰粒', 10, -25)
def _(d, s): n = N(d); w = turb(n, s, 1250, 7., -2, .5, .5) * .9 + turb(n, (s, 3), 2350, 11., -2, .45, .7) * .45; ice = grains(d, 60, lambda r: (burst(N(.02), 4000, 13000, .012, int(r.integers(99))), r.uniform(.02, .12)), s, tail=0); return fade(turb(n, (s, 1), 700, .8, -3, .7, .3) * .8 + w + pad(ice, n) * .5, 1, 1.2)
@sfx('海', '海浪：涌起、碎开、退回沙砾', 14, -24)
def _(d, s):
    n = N(d); o = eq(pink(n, (s, 'b'), -5, 2), ('lp', 260), ('hp', 55)) * .3; r = rng(('sea', s)); t = -2.
    while t < d:
        L = r.uniform(6, 8.5); m = N(L); u = np.linspace(0, 1, m); e = np.where(u < .38, (u / .38) ** 2.4, np.exp(-(u - .38) * 4.2)); fc = 380 + 3600 * np.where(u < .40, (u / .4) ** 3, np.exp(-(u - .4) * 3.)); x = np.stack([svf(pink(m, (s, t, c), -2.), fc, .6, 'lp') for c in range(2)], 1) * e[:, None]; foam = band(white(m, (s, t, 9), 2), 2500, 12000) * (np.exp(-((u - .55) / .2) ** 2) * .24 * (1 + .6 * wobble(m, 22, (s, t))))[:, None]; q = (x + foam) * fade(np.ones(m, np.float32), .5, 1.)[:, None]; place(o, q * np.array([r.uniform(.6, 1), r.uniform(.6, 1)], np.float32), t, r.uniform(.7, 1.1)); t += L * r.uniform(.55, .8)
    return fade(o, 1, 1.5)
@sfx('瀑布', '瀑布：厚重的水幕 + 细碎水珠', 10, -23)
def _(d, s): n = N(d); b = turb(n, s, 700, .5, -2.5, .12, 1.) + turb(n, (s, 1), 2600, .6, -1.5, .15, 2.) * .5 + eq(pink(n, (s, 2), -5, 2), ('lp', 200)) * .7; g = grains(d, 130, lambda r: (bubble(r.uniform(500, 2600), r), r.uniform(.03, .14)), s, tail=0); return fade(b + pad(g, n), .8, .9)
@sfx('溪水', '小溪潺潺（水帘洞内外）', 10, -27)
def _(d, s): n = N(d); g = grains(d, 210, lambda r: (bubble(np.exp(r.uniform(np.log(350), np.log(2800))), r), r.uniform(.05, .35) ** 1.5), s, tail=0); return fade(pad(g, n) + turb(n, s, 1800, .7, -2, .25, 1.5) * .07, .6, .8)
@sfx('滴水', '洞中一滴水，带回声（山下五百年）', 3, -26)
def _(d, s): r = rng(('dr', s)); x = np.zeros(N(.3), np.float32); place(x, bubble(r.uniform(900, 1300), r), 0, 1); place(x, bubble(r.uniform(1500, 2100), r), .035, .5); x[:N(.004)] += burst(N(.004), 2000, 9000, .003, s) * .3; return pad(reverb(x, 'cave', .5, .7), N(d))
@sfx('洞', '洞穴底噪：空腔共鸣 + 远处滴水', 10, -29)
def _(d, s):
    n = N(d); o = turb(n, s, 95, 5, -4, .15, .3) + turb(n, (s, 1), 170, 7, -4, .15, .25) * .6 + turb(n, (s, 2), 340, 5, -4, .2, .3) * .22; r = rng(('cv', s))
    for i in range(int(d / 2.3)): place(o, get('滴水', None, s + i) * .35, r.uniform(0, max(.1, d - 2)))
    return fade(o, 1, 1.)
@sfx('雷', '近雷：撕裂、炸响、滚远', 6, -14)
def _(d, s):
    n = N(d); r = rng(('th', s)); o = np.zeros((n, 2), np.float32); cr = grains(.45, 90, lambda q: (burst(N(.05), 300, 9000, .03, int(q.integers(999))), q.uniform(.3, 1.)), s, lambda u: 1 - u * .5, .6, 0); place(o, cr, .02, 2.4); place(o, st(burst(N(.7), 60, 3500, .5, s) * 1.6 + pad(sub(95, 34, .7, .7), N(.7)) * 1.5), .16)
    for i in range(16): t = .3 + r.random() ** 1.5 * (d - 1.8); L = r.uniform(.4, 1.3); m = N(L); place(o, st(eq(pink(m, (s, i), -5), ('lp', max(90, 700 * np.exp(-t * .55)))) * swell(m, .6, .15, 1.4), r.uniform(-.8, .8)), t, 1.7 * np.exp(-t * .42) * r.uniform(.4, 1.1))
    return fade(reverb(sat(o, 1.5), 'canyon', .35)[:n], 0, 1.5)
@sfx('远雷', '天边闷雷', 6, -22)
def _(d, s): return fade(eq(get('雷', d, s + 5), ('lp', 260), ('lp', 420)), .5, 2)
@sfx('云', '云海掠过：柔软的低频气流', 7, -27)
def _(d, s): n = N(d); return turb(n, s, 240, .7, -4, .5, .4) * swell(n, 1.2, .5)[:, None] + turb(n, (s, 1), 900, .8, -4, .5, .4) * .22 * swell(n, 1.6, .5)[:, None]
@sfx('鸟鸣', '花果山清晨的鸟', 8, -30)
def _(d, s):
    r = rng(('bd', s)); o = np.zeros((N(d + 1), 2), np.float32); t = r.uniform(0, .6)
    while t < d - .6:
        k = int(r.integers(2, 7)); f = r.uniform(2300, 4600); pn = r.uniform(-.9, .9); g = r.uniform(.2, 1); sh = r.integers(3); gap = r.uniform(.07, .16)
        for i in range(k): L = r.uniform(.04, .11); m = N(L); u = np.linspace(0, 1, m); c = {0: 1 + .28 * np.sin(np.pi * u), 1: 1.25 - .4 * u, 2: 1 + .06 * np.sin(2 * np.pi * 38 * u * L * 1.)}[int(sh)] * (1 + .05 * i * (-1) ** int(sh)); p = 2 * np.pi * np.cumsum(f * c) / SR; place(o, st(((np.sin(p) + .12 * np.sin(2 * p)) * np.sin(np.pi * u) ** 1.3).astype(np.float32), pn), t + i * gap, g)
        t += k * gap + r.exponential(.7) + .15
    return reverb(o, 'canyon', .3, .7)[:N(d + 1)]
@sfx('虫鸣', '夜里的虫', 10, -34)
def _(d, s):
    n = N(d); t = T(n); o = np.zeros((n, 2), np.float32); r = rng(('cr', s))
    for i in range(6): f = r.uniform(3400, 5600); pr = r.uniform(.45, 1.1); g = (np.sin(2 * np.pi * r.uniform(26, 40) * t) > -.2) * (((t + r.random()) % pr) < pr * r.uniform(.3, .6)); g = smooth(g.astype(np.float32), .006); place(o, st((np.sin(2 * np.pi * f * t + .3 * wobble(n, 3, (s, i))) * g).astype(np.float32), r.uniform(-1, 1)), 0, r.uniform(.15, .8))
    return fade(o, 1.5, 1.5)
# ——— 宇宙与神性
@sfx('星空', '星空低鸣：很深的空，偶有微光', 14, -29)
def _(d, s):
    o = drone('A0', d, .7, s, .15) + pad(pad_(['E3', 'B3'], d - 3, .3, s, .5, 3, 3, .8), N(d)) * .35; r = rng(('sp', s))
    for i in range(int(d / 2.4)): place(o, get('星星叮铃', None, s + i) * .10, r.uniform(0, max(.1, d - 3)))
    return fade(o, 2, 2.5)
@sfx('星星叮铃', '一颗星亮起', 3.5, -27)
def _(d, s): r = rng(('st', s)); o = np.zeros((N(.8 + 2.5), 2), np.float32); m = int(r.choice(penta('A6', 'E7'))); [place(o, st(bell(m + x, .5 - .1 * i, 'chime', seed=s + i), r.uniform(-.5, .5)), .055 * i, .8 ** i) for i, x in enumerate((0, 7, 12))]; return pad(reverb(o, 'cosmos', .55, .7), N(d))
@sfx('星星熄灭', '一颗星熄灭：倒放的铃 → 忽然空掉 → 极轻的一声闷响', 3, -25)
def _(d, s): b = get('星星叮铃', None, s)[:N(1.1)][::-1] * np.linspace(0, 1, N(1.1))[:, None] ** 2; b = eq(np.stack([svf(b[:, c], np.linspace(9000, 700, len(b)), .8) for c in range(2)], 1), ('hp', 200)); o = np.zeros((N(d), 2), np.float32); place(o, fade(b, .02, .012), 0, 9.); place(o, st(sub(120, 42, .7, .6, .05)), 1.1, .16); return reverb(o, 'cosmos', .14)[:N(d)]
@sfx('佛光', '佛光：合唱泛音自下而上展开，带钟磬微光', 7, -20)
def _(d, s):
    n = N(d); o = pad(choir(['D3', 'A3', 'D4', 'F#4', 'A4', 'E5'], d - 1.6, 'u', 'a', .7, 3, 1.8, 1.5, s), n) + pad(pad_(['D4', 'A4', 'E5', 'A5'], d - 2.5, .5, s, 1.3, 1.6, 2.4, .9), n) * .5; [place(o, st(bell(m, .45, 'qing', seed=i), (-1) ** i * .5), .5 + i * .42, .16) for i, m in enumerate((74, 81, 86, 90, 93))]; place(o, st(bell('D3', .5, 'temple'), 0), .1, .35); return reverb(o, 'cosmos', .35)[:N(d + 1)]
@sfx('念咒', '念咒嗡鸣：众僧低诵，音高钉在 D 上', 8, -23)
def _(d, s):
    from voice import raw, rubber, expand, f0c
    n = N(d); o = np.zeros((n + N(1), 2), np.float32); r = rng(('zh', s))
    for i, sid in enumerate((68, 72, 101, 71, 60, 63)):
        x = resamp(raw('安嘛呢叭咪哄，安嘛呢叭咪哄。', sid, .92), 24000); x = x[N(.1):-N(.1)]; f, m = f0c(x); tgt = (73.42, 110., 146.83)[i % 3]; semi = 12 * np.log2(tgt / m); y = rubber(x, semi, -.8, expand(x, .06), 1.); y = y / (np.sqrt((y ** 2).mean()) + 1e-6) * .1; t = r.uniform(0, .12)
        while t < d: place(o, st(fade(y, .03, .1), r.uniform(-.8, .8)), t); t += len(y) / SR * .97
    n2 = len(o); return fade(reverb(eq(o, ('lp', 3800)), 'palace', .55, .6)[:n2] + drone('D1', n2 / SR, .5, s) * .25, .5, 1.)
@sfx('紧箍', '金箍收紧：高频金属应力，越来越紧', 3.5, -22)
def _(d, s): n = N(d); u = np.linspace(0, 1, n); o = sum(st((np.sin(2 * np.pi * np.cumsum(f * (1 + .10 * u ** 2)) / SR + .8 * wobble(n, 9, (s, i))) * (.3 + .7 * np.abs(wobble(n, 13 + 20 * u.mean(), (s, i, 1))))).astype(np.float32), p) * g for i, (f, p, g) in enumerate(((1180, -.6, .5), (1777, .5, .5), (2650, -.2, .35), (3970, .3, .22)))); return reverb(o * swell(n, 1.8, .82, .8)[:, None] + turb(n, s, 180, 3, -4, .1) * .5 * swell(n, 2, .8)[:, None], 'plate', .3)[:n]
@sfx('时间流逝', '时间流逝：四季从耳边一层层掠过，底下是走秒般的木声', 8, -24)
def _(d, s):
    n = N(d); o = np.zeros((n + N(1), 2), np.float32); k = int(d / .5)
    for i in range(k): u = i / k; m = N(1.1); x = pink(m, (s, i), -2) * swell(m, 2.2, .7, 1.2); x = svf(x, 500 * 2 ** (rng((s, i)).uniform(0, 2.4)) * (1 + np.linspace(0, .8, m)), 1.4, 'bp'); place(o, panmove(x, *((-.9, .9) if i % 2 else (.9, -.9))), i * d / k * .9, .8 + .4 * np.sin(np.pi * u)); place(o, st(ban(.4, i), .1 * (-1) ** i), i * d / k * .9 + .3, .16)
    return fade(reverb(o, 'cosmos', .3)[:len(o)], .8, 1.5)
# ——— 火
@sfx('火焰', '火焰：呼呼的低频 + 噼啪', 8, -25)
def _(d, s): n = N(d); f = turb(n, s, 260, .6, -4, .5, 3.) * (1 + .5 * wobble(n, 9, (s, 'f')))[:, None]; c = grains(d, 26, lambda r: (burst(N(.03), r.uniform(700, 2500), r.uniform(4000, 12000), r.uniform(.004, .02), int(r.integers(999))), r.exponential(.35)), s, tail=0); return fade(f + pad(c, n) * .8 + turb(n, (s, 1), 1800, .7, -3, .5, 4.) * .12, .5, .7)
@sfx('炉火', '八卦炉轰鸣：巨大的抽风与炉膛共振', 10, -20)
def _(d, s): n = N(d); r1 = turb(n, s, 75, 2.5, -5, .2, 1.5) * 1.2 + turb(n, (s, 1), 150, 3, -4, .2, 2.) * .8 + turb(n, (s, 2), 480, .7, -4, .4, 4) * .6; r1 = r1 * (1 + .28 * np.sin(2 * np.pi * np.cumsum(11 + 2 * wobble(n, 1, s)) / SR))[:, None]; return fade(sat(r1, 1.6) + get('火焰', d, s)[:n] * .8 + turb(n, (s, 3), 2600, .8, -3, .4, 5) * .12, .8, 1.)
@sfx('火眼金睛', '火眼：点燃 + 两束光的震颤', 2.6, -19)
def _(d, s): n = N(d); u = np.linspace(0, 1, n); x = burst(n, 200, 6000, .5, s, .03) * .7; f = 330 * 2 ** (np.minimum(1, u * 5) * 1.0); b = addsyn(np.full(n, 1.) * f, np.array([1, .7, .5, .4, .3, .2, .15, .1])[:, None] * np.ones((8, n // 256 + 2)), 256, 3) * (.6 + .4 * np.sin(2 * np.pi * 31 * T(n))) * swell(n, 1.5, .2, 1.4); return reverb(st(x) + st(b, 0, .8) * .4 + turb(n, s, 1200, 2, -3, .4, 6) * swell(n, 1, .15, 1.6)[:, None] * .8 + st(pad(sub(110, 50, .6, .5), n)) * .6, 'plate', .3)[:n]
# ——— 打斗
def _clang(f, t6, w, body_): 
    def g(d, s): x = pad(bar(f * rng(('cl', s)).uniform(.96, 1.05), t6, s, 7, 1.), N(d)); y = pad(bar(f * 1.31, t6 * .7, s + 50, 6, .8), N(d)); z = pad(burst(N(.05), 1500, 14000, .02, s), N(d)); b = pad(sub(body_, body_ * .5, .25, .2, .03), N(d)); return reverb(st(x, -.12) * .8 + st(y, .15) * .55 * w + st(z) * 1.3 + st(b) * .35, 'plate', .14)[:N(d)]
    return g
sfx('金铁1', '兵器相交：枪尖擦过，清脆', 1.6, -17)(_clang(1150, 1.0, 1, 220)); sfx('金铁2', '兵器相交：刀剑硬磕', 1.8, -16)(_clang(720, 1.3, 1, 180)); sfx('金铁3', '金箍棒重砸：低沉厚实，余音长', 3., -14)(_clang(235, 2.8, .9, 120))
@sfx('金铁4', '兵刃相抵、拖磨', 1.8, -19)
def _(d, s):
    n = N(d); u = np.linspace(0, 1, n); e = band(white(n, s), 800, 12000) * (.5 + .5 * np.abs(wobble(n, 70, s))) * swell(n, .5, .25, 1.6); fr = np.array([1430, 2210, 3170, 4480, 5900, 7600]); y = modal(e * .02, fr, [.25, .2, .16, .12, .1, .08], [1, .9, .8, .6, .5, .4], 1 + .05 * u); return reverb(st(y / np.abs(y).max() * .8 + e * .25, 0, .7) + pad(get('金铁2', None, s + 3), n) * .5, 'plate', .15)[:n]
def _whoosh(f0, f1, tone, w):
    def g(d, s):
        n = N(d); u = np.linspace(0, 1, n); b = np.exp(-((u - .52) / .17) ** 2) ** w; fc = f0 + (f1 - f0) * b; x = svf(pink(n, s, -1.5), fc, 1.6, 'bp') + svf(pink(n, (s, 1), -2), fc * .45, 1., 'bp') * .9; x = x * b * (1 + .3 * wobble(n, 26, s)); th = np.sin(2 * np.pi * np.cumsum(tone * (.75 + .5 * b)) / SR) * b ** 2 * .06; q = -1 if s % 2 else 1; return panmove((x + th).astype(np.float32), -.85 * q, .85 * q)
    return g
sfx('棍风1', '棍风：轻快掠过', .45, -21)(_whoosh(500, 2600, 420, .8)); sfx('棍风2', '棍风：抡圆', .7, -19)(_whoosh(260, 1700, 260, .8)); sfx('棍风3', '棍风：重劈，低沉有压迫感', .9, -17)(_whoosh(120, 900, 130, .9))
@sfx('棍风4', '舞棍成轮：一圈圈呼呼作响，越转越快', 2.6, -20)
def _(d, s):
    o = np.zeros((N(d + .3), 2), np.float32); t, i = 0., 0
    while t < d - .3: p = .34 * (1 - .55 * t / d); place(o, get('棍风1' if t > d * .5 else '棍风2', None, s + i), t, .6 + .4 * t / d); t += p; i += 1
    return o
def _impact(f, t6, crack, deb):
    def g(d, s):
        n = N(d); y = pad(sub(f * 3.2, f, min(d, t6 * 1.4), t6, .035), n) * .75 + burst(n, 110, 1100, min(.5, t6 * .45), s) * 4.2 + burst(n, 900, 9000, .07, (s, 1)) * crack * 3.; o = st(eq(sat(y, 2.4), ('peak', 180, 3, .8), ('peak', 1600, 2, .7)))  # 小喇叭听不见次低音，拳头的“肉”在 110–1100Hz; 
        if deb: place(o, grains(min(d - .3, .9), 70, lambda r: (stone(r.uniform(500, 2400), .05, int(r.integers(40)), .15), r.uniform(.03, .3)), s, lambda u: (1 - u) ** 2), .05, deb)
        return reverb(o, 'plate', .12)[:n]
    return g
sfx('重击1', '拳脚闷击', .8, -16)(_impact(62, .35, .5, 0)); sfx('重击2', '重击：砸进石地', 1.8, -13)(_impact(52, .7, .9, .9)); sfx('重击3', '决定性一击：极低的下坠 + 长尾', 3.5, -11)(_impact(40, 1.6, 1.1, 1.))
@sfx('爆炸', '爆炸：闷响、火球、碎屑、滚远', 5, -11)
def _(d, s):
    n = N(d); x = pad(sub(140, 27, 1.8, 1.6, .09), n) * 1.5; b = np.stack([svf(pink(n, (s, c), -2), 150 + 5500 * np.exp(-T(n) / .22), .7) for c in range(2)], 1) * (exp_(n, 1.8) * np.minimum(1, T(n) / .003))[:, None] * 2.4; o = sat(b + st(x), 2.6); place(o, get('雷', d, s + 2)[:n] * .5, .25); place(o, grains(1.8, 55, lambda r: (stone(r.uniform(300, 1800), .07, int(r.integers(60)), .2), r.uniform(.05, .5)), s, lambda u: np.exp(-3 * u)), .25, .8); return fade(reverb(o, 'canyon', .3)[:n], 0, 1.2)
@sfx('冲击波', '冲击波：吸气般的静 → 环形扩散', 3.2, -14)
def _(d, s): n = N(d); a = N(.35); e = np.zeros(n); e[:a] = np.linspace(0, 1, a) ** 3 * .35; e[a:] = np.exp(-T(n - a) / .5); fc = np.r_[np.linspace(300, 5000, a), 200 + 5200 * np.exp(-T(n - a) / .35)]; o = np.stack([svf(pink(n, (s, c), -2), fc, .8) for c in range(2)], 1) * e[:, None] * 2; place(o, st(sub(120, 30, 1.8, 1.7, .12)), .35, 1.4); return reverb(sat(o, 1.7), 'canyon', .3)[:n]
@sfx('石裂', '石头开裂：一连串干脆的爆裂与碎落', 2.6, -16)
def _(d, s):
    o = np.zeros((N(d + .5), 2), np.float32); r = rng(('sl', s)); t = 0.
    for i in range(9): f = r.uniform(180, 700); place(o, st(stone(f, .13, (s, i), .5) + pad(burst(N(.02), 900, 13000, .009, (s, i)), N(.5)) * 1.3, r.uniform(-.5, .5)), t, r.uniform(.4, 1) * (1.4 if i in (0, 5) else .8)); t += r.exponential(.09) + .015 + (.35 if i == 4 else 0)
    place(o, grains(d - .7, 60, lambda q: (stone(q.uniform(700, 3200), .035, int(q.integers(60)), .12), q.exponential(.13)), s, lambda u: (1 - u) ** 1.5), .2); place(o, st(sub(90, 45, .5, .4)), .0, .6); return reverb(o, 'cave', .14)[:N(d + .4)]
@sfx('山崩', '山崩地裂：地底轰鸣、巨石滚落', 8, -13)
def _(d, s):
    n = N(d); e = swell(n, .7, .25, 1.1); o = (turb(n, s, 55, 1.2, -5, .3, 3) * 1.8 + turb(n, (s, 1), 190, .8, -4, .4, 6) * 1.1) * e[:, None]; o = o * (1 + .5 * wobble(n, 12, s))[:, None]; g = grains(d - 1., 34, lambda r: (stone(np.exp(r.uniform(np.log(70), np.log(900))), .16, int(r.integers(90)), .6), r.uniform(.15, 1)), s, lambda u: np.sin(np.pi * min(1, u * 1.1)) ** .7); g2 = grains(d - .8, 110, lambda r: (stone(r.uniform(900, 4000), .03, int(r.integers(60)), .1), r.uniform(.03, .2)), (s, 2), lambda u: np.sin(np.pi * u) ** .6); o = sat(o + pad(g, n) + pad(g2, n) * .7, 1.8); place(o, get('重击3', None, s) * .7, .0); return fade(reverb(o, 'canyon', .25)[:n], .02, 1.5)
@sfx('战鼓', '战鼓齐擂：几十面大鼓，层层推进', 6, -15)
def _(d, s):
    o = np.zeros((N(d + 1.5), 2), np.float32); r = rng(('wd', s)); b = 60 / 108
    for i in range(int(d / (b / 2))):
        v = (1, .45, .6, .5, .9, .45, .7, .7)[i % 8]
        for k in range(5): place(o, st(hit('dagu' if k < 3 else 'tanggu', v * r.uniform(.8, 1), k), (-.8, .8, 0, -.45, .5)[k]), i * b / 2 + abs(r.normal(0, .011)), .5)
    return reverb(o, 'canyon', .3)[:N(d + 1.2)]
@sfx('呐喊', '战阵呐喊：数百天兵“杀——”', 3.2, -16)
def _(d, s): return crowd(['杀！', '杀啊！', '冲啊！', '喝！'], MALE, 90, d, s, (-2, 3), (-1, 1), shout=.9, spread=.16)
@sfx('锁链', '锁链哗啦', 2.2, -21)
def _(d, s): o = grains(max(.12, d - .4), 34, lambda r: (bar(r.uniform(1400, 3300), .16, int(r.integers(30)), 5, .8, dur=.22), r.uniform(.1, .9)), s, lambda u: .35 + .65 * np.abs(np.sin(2.6 * np.pi * u)), .5); return reverb(o, 'plate', .1)[:N(d)]
@sfx('剑出鞘', '兵刃出鞘', 1.3, -21)
def _(d, s): n = N(d); m = N(.32); e = pad(band(white(m, s), 2000, 13000) * np.linspace(.1, 1, m) ** 1.5, n); y = modal(e * .02, [2130, 3240, 4710, 6350, 8800], [.9, .8, .6, .45, .3], [1, .8, .8, .6, .4], 1 + .1 * np.minimum(1, T(n) / .32)); return reverb(st(y / np.abs(y).max() + e * .25, 0, .6), 'plate', .22)[:n]
# ——— 生灵
def _mk(kind, s):
    """一声猴叫：高而圆的喉音，快速滑音，带一点毛边"""
    r = rng(('mk', kind, s)); base = r.uniform(430, 600); L = {'呜': .17, '啊': .14, '吱': .1, '咿': .28}[kind] * r.uniform(.85, 1.2); n = N(L); u = np.linspace(0, 1, n); c = {'呜': .8 + .35 * np.sin(np.pi * u ** .7), '啊': 1.15 + .5 * np.sin(np.pi * u ** .6), '吱': 1.9 + .5 * np.sin(np.pi * u), '咿': 1.1 + .75 * u ** .6 + .05 * np.sin(2 * np.pi * 17 * u * L * 3)}[kind]; f0 = (base * c * (1 + .012 * wobble(n, 60, s))).astype(np.float32); hop = 64; nc = n // hop + 2; f = f0[np.minimum(np.arange(nc) * hop, n - 1)]; k = np.arange(1, 15)[:, None]; V = {'呜': [(620, 12, .5), (1500, 4, .5)], '啊': [(1250, 13, .5), (2300, 10, .4), (4300, 6, .4)], '吱': [(2400, 10, .6), (4800, 8, .5)], '咿': [(700, 8, .5), (2900, 12, .4), (4600, 6, .4)]}[kind]; e = np.sin(np.pi * np.linspace(0, 1, nc) ** .55) ** .8; G = db(-7 * np.log2(k)) * _fmt(k * f, V) * e; y = addsyn(f0, G, hop, s); y = y / (np.abs(y).max() + 1e-9); return (y * (1 + .25 * wobble(n, 90, (s, 2))) + band(white(n, (s, 1)), 900, 6000) * np.interp(np.arange(n), np.arange(nc) * hop, e) * .22).astype(np.float32)
@sfx('猴叫', '一只小猴：呜呜啊啊，活泼', 1.5, -21)
def _(d, s):
    r = rng(('mc', s)); o = np.zeros(N(d + .2), np.float32); t = .02; pat = [('呜', '呜', '啊', '啊'), ('咿', '啊', '啊'), ('呜', '啊', '吱', '吱'), ('吱', '吱', '吱', '咿')][s % 4]
    for i, k in enumerate(pat): x = _mk(k, s * 10 + i); place(o, x, t, r.uniform(.7, 1)); t += len(x) / SR + r.uniform(.03, .09)
    return reverb(st(o, 0, .3), 'studio', .15)[:N(d)]
@sfx('猴群', '群猴欢呼：满山的猴子一起喊“大王”', 4.5, -17)
def _(d, s):
    o = crowd(['大王！', '大王万岁！', '好！', '哦！'], KID, 60, d - .5, s, (1, 6), (2, 4), shout=.6, spread=.5, wet=.25); o = pad(o, N(d + .5)); r = rng(('mq', s))
    for i in range(34): place(o, st(get('猴叫', None, 20 + i % 12).mean(1), r.uniform(-.95, .95)), r.uniform(0, d - 1.4), r.uniform(.12, .5))
    return fade(o, .01, .8)
@sfx('猴戏', '猴群嬉闹：远远近近的叫声、树叶响', 8, -27)
def _(d, s):
    n = N(d + 1); o = np.zeros((n, 2), np.float32); r = rng(('my', s))
    for i in range(int(d * 2.2)): x = get('猴叫', None, 40 + i % 14).mean(1); k = r.random(); place(o, st(eq(x, ('lp', 9000 - 6500 * k)), r.uniform(-.95, .95)), r.uniform(0, d - 1.5), .7 - .55 * k)
    lv = band(white(n, (s, 'lv'), 2), 2500, 9000) * np.maximum(0, wobble(n, 1.6, s))[:, None] * .05; return fade(reverb(o + lv, 'canyon', .2)[:n], .3, 1)
@sfx('掌声', '鼓掌（小猴们的）', 5, -21)
def _(d, s): x = orch((0, 126), [dict(t=0, d=d, m=64, v=.9, fl='')], length=d + 1, human=0); r = rng(('cl', s)); c = grains(d - .6, 150, lambda q: (burst(N(.05), q.uniform(500, 1100), q.uniform(3000, 7000), q.uniform(.012, .03), int(q.integers(200))), q.uniform(.1, .9)), s, lambda u: np.sin(np.pi * u ** .6) ** .5); return fade(pad(c, N(d)) * .5 + pad(np.stack([norm(x, .5)[:, 0], np.roll(norm(x, .5)[:, 0], N(.83))], 1), N(d)) * .7, .05, 1.2)
@sfx('哮天犬', '哮天犬：低吼转吠', 2.2, -18)
def _(d, s):
    n = N(d); o = np.zeros(n, np.float32); m = N(.95); t = T(m); f0 = (74 + 14 * np.linspace(0, 1, m) + 4 * wobble(m, 12, s)).astype(np.float32); nc = m // 128 + 2; k = np.arange(1, 46)[:, None]; g = addsyn(f0, db(-4 * np.log2(k)) * _fmt(k * 82., [(420, 12, .5), (1150, 9, .5), (2500, 6, .5)]) * np.ones(nc), 128, s); g = g / np.abs(g).max() * (1 + .7 * np.sign(np.sin(2 * np.pi * np.cumsum(f0 / 2) / SR)) * .5) * swell(m, .8, .75, .7); g = g + band(white(m, s), 500, 5000) * swell(m, 1, .8, .6) * .35; place(o, sat(g * .9, 2), 0)
    for i, tb in enumerate((1.02, 1.48)):
        L = .19 + .03 * i; q = N(L); u = np.linspace(0, 1, q); f = (190 + 260 * np.sin(np.pi * u ** .5) ** 1.5).astype(np.float32); nc = q // 64 + 2; k = np.arange(1, 24)[:, None]; fc = f[np.minimum(np.arange(nc) * 64, q - 1)]; e = np.sin(np.pi * np.linspace(0, 1, nc) ** .4) ** .7; b = addsyn(f, db(-4.5 * np.log2(k)) * _fmt(k * fc, [(780, 13, .45), (1700, 9, .4), (3300, 5, .4)]) * e, 64, s + i); b = b / np.abs(b).max() + band(white(q, (s, i)), 600, 6500) * np.interp(np.arange(q), np.arange(nc) * 64, e) * .6; place(o, sat(b * 1.1, 2.2), tb, 1.15)
    return reverb(st(o, 0, .2), 'plate', .12)[:n]
@sfx('翅膀', '大鸟振翅', 2.4, -22)
def _(d, s):
    o = np.zeros((N(d + .3), 2), np.float32)
    for i in range(int(d / .36)): m = N(.3); x = svf(pink(m, (s, i), -3), 260 + 700 * swell(m, 1, .35), .9) * swell(m, 1.3, .35, 1.8) + band(white(m, (s, i, 1)), 1500, 7000) * swell(m, 2, .45, 2) * .10; place(o, st(x, 0, .8, i), i * .36, .8 + .2 * (i % 2))
    return o
@sfx('布料', '披风战袍翻飞', 2.4, -25)
def _(d, s): n = N(d); e = np.maximum(0, wobble(n, 17, s) + .25) ** 1.5 * (.4 + .6 * np.maximum(0, wobble(n, 2.4, (s, 1)) + .5)) + .12; x = np.stack([band(pink(n, (s, c), -2), 350, 6500) * e for c in range(2)], 1); return fade(x + eq(turb(n, s, 300, .8, -4, .5, 3), ('hp', 160)) * .06, .05, .3)
def _step(lo, hi, grit, heavy):
    def g(d, s): n = N(d); r = rng(('stp', s)); o = pad(sub(heavy, heavy * .55, .16, .12, .02), n) * .42 + burst(n, lo, hi, .045, s) * 1.9; o2 = np.zeros(n, np.float32); place(o2, burst(N(.2), lo * 1.3, hi * 1.2, .07, (s, 1)), .075, 1.1); gr = np.zeros(n, np.float32); [place(gr, burst(N(.02), 2000, 11000, .008, int(r.integers(500))), r.uniform(0, .16), r.uniform(.15, .9)) for _ in range(grit)]; return reverb(st(o + o2 + gr, r.uniform(-.1, .1)), 'studio', .12)[:n]
    return g
sfx('脚步', '脚步：石板地', .4, -26)(_step(250, 2600, 3, 95)); sfx('脚步草', '脚步：草地沙土', .4, -28)(_step(400, 5000, 16, 80)); 
@sfx('甲胄脚步', '披甲重步，甲叶轻响', .7, -21)
def _(d, s): o = pad(get('脚步', None, s), N(d)) * 1.6; r = rng(('ar', s)); [place(o, st(bar(r.uniform(2100, 4200), .1, i + s, 4, .7, dur=.14), r.uniform(-.4, .4)), r.uniform(.02, .22), r.uniform(.05, .16)) for i in range(7)]; place(o, st(sub(80, 42, .25, .2)), 0, .25); return o
@sfx('大军行进', '天兵列阵行进', 6, -19)
def _(d, s):
    o = np.zeros((N(d + 1), 2), np.float32); r = rng(('mr', s))
    for i in range(int(d / .56)): [place(o, st(get('甲胄脚步', None, k % 8).mean(1), r.uniform(-.95, .95)), i * .56 + abs(r.normal(0, .028)), r.uniform(.2, .7)) for k in range(int(12))]
    return reverb(o, 'canyon', .3)[:N(d + .8)]
# ——— 器物与变化
@sfx('铜锣', '一声大锣', 6, -15)
def _(d, s): o = np.zeros((N(d), 2), np.float32); place(o, st(tamtam(.95, s, d)), 0, .8); place(o, st(daluo(1., s, f=196)), 0, .55); return reverb(o, 'hall', .2)[:N(d)]
@sfx('钟声', '古寺/天庭大钟', 12, -18)
def _(d, s): return reverb(st(bell('A2', .85, 'temple', min(d, 13), s)), 'palace', .3)[:N(d)]
@sfx('桃子', '仙桃的脉动：温暖、柔软，像小小的心跳', 4, -26)
def _(d, s):
    o = np.zeros((N(d + 1), 2), np.float32); p = 1.05
    for i in range(int(d / p)):
        place(o, st(sub(86, 62, .45, .4, .05)), i * p, .55); place(o, st(sub(78, 60, .35, .3, .05)), i * p + .24, .3); [place(o, st(pad(bell(m, .3, 'chime', seed=j), N(1.4)) * swell(N(1.4), .8, .12, 1.6), (-.5, .5, 0)[j]), i * p + .03 * j, .12) for j, m in enumerate((81, 86, 90))]
    return reverb(o + pad(pad_(['D4', 'A4'], d - 1, .4, s, .7, .6, 1.2, .5), len(o)) * .3, 'hall', .3)[:N(d + .8)]
@sfx('心跳', '心跳：胸腔里的两下（loop，bpm 可调）', 4, -20)
def _(d, s, bpm=62):
    o = np.zeros(N(d + .5), np.float32); p = 60 / bpm
    for i in range(int(d / p + .01)): place(o, sub(98, 44, .24, .2, .03) + burst(N(.24), 60, 320, .07, (s, i)) * .5, i * p, 1); place(o, sub(118, 56, .18, .15, .025) + burst(N(.18), 90, 420, .05, (s, i, 1)) * .4, i * p + .27, .62)
    return reverb(st(eq(sat(o, 1.8), ('lp', 700))), 'cave', .08)[:N(d + .4)]
@sfx('针变柱', '定海神针由针长成巨柱：细鸣一路沉下去，最后大地一震', 5, -14)
def _(d, s):
    L = d - 1.4 if d > 1.9 else d * .7; n = N(max(d, L + 1.6)); m = N(L); u = np.linspace(0, 1, m); f = 2400 * (62 / 2400) ** (u ** .8); o = np.zeros((n, 2), np.float32); B = np.array([1, 2.756, 5.404, 8.933]); 
    for j, q in enumerate(B): x = np.sin(2 * np.pi * np.cumsum(f * q * (1 + .002 * wobble(m, 8, (s, j)))) / SR) * (f * q < 15000) * (.3 + .7 * u) / (j + 1) ** .8; place(o, st((x * (1 + .4 * np.sin(2 * np.pi * np.cumsum(6 + 18 * u) / SR))).astype(np.float32), (-.3, .4, -.5, .6)[j]), 0, .35)
    place(o, turb(m, s, 60 + 160 * u, 1.2, -5, .2, 3) * (u ** 2)[:, None] * 2., 0); place(o, grains(L, 30, lambda r: (stone(r.uniform(300, 2000), .06, int(r.integers(60)), .2), r.uniform(.1, .5)), s, lambda v: v ** 2), 0, .7); place(o, get('重击3', None, s) * 1.1, L); place(o, st(bar(92, 3.5, s, 7, .7, dur=1.4)), L, .5); return fade(reverb(sat(o, 1.3), 'cave', .2)[:n], .1, .5)
@sfx('变小', '巨柱缩回绣花针：一路尖上去，叮', 1.6, -20)
def _(d, s): n = N(d); m = N(.7); u = np.linspace(0, 1, m); f = 110 * 34 ** (u ** 1.3); x = (np.sin(2 * np.pi * np.cumsum(f) / SR) + .4 * np.sin(2 * np.pi * np.cumsum(f * 2.756) / SR)) * (1 - .5 * u) * np.minimum(1, u * 12); o = np.zeros((n, 2), np.float32); place(o, st(x.astype(np.float32)), 0, .5); place(o, turb(m, s, 300 + 3500 * u, 1.4, -2, .2, 4), 0, .6); place(o, st(bell(103, .7, 'chime', seed=s)), .7, .7); return reverb(o, 'plate', .25)[:n]
@sfx('分身', '拔毫毛一吹，“噗”地变出一个', .9, -20)
def _(d, s): n = N(d); r = rng(('pf', s)); x = svf(pink(n, s, -2), 260 + 2600 * np.exp(-T(n) / .05), .8) * exp_(n, .32) * np.minimum(1, T(n) / .006) * 2 + pad(sub(210 * r.uniform(.9, 1.2), 90, .12, .1, .02), n) * .9; o = st(x, 0, .7, s); [place(o, st(bell(int(r.choice(penta('A6', 'E7'))), .3, 'chime', seed=i), r.uniform(-.7, .7)), .04 + .035 * i, .10) for i in range(4)]; return reverb(o, 'plate', .16)[:n]
@sfx('百变分身', '漫山分身接连“噗噗噗”冒出来', 2.6, -17)
def _(d, s): o = grains(d - .8, 26, lambda r: (get('分身', None, int(r.integers(12))).mean(1), r.uniform(.3, .9)), s, lambda u: .25 + .75 * u); return o
@sfx('变身', '七十二变：气息一收，身形一换', 1.4, -19)
def _(d, s): n = N(d); a = N(.38); x = np.zeros((n, 2), np.float32); r1 = get('分身', None, s)[:a][::-1]; place(x, r1 * np.linspace(0, 1, len(r1))[:, None] ** 2, 0, .8); place(x, get('分身', None, s + 1), .38, 1.1); u = np.linspace(0, 1, N(.5)); place(x, st((np.sin(2 * np.pi * np.cumsum(420 * 2 ** (1.6 * np.sin(np.pi * u))) / SR) * np.sin(np.pi * u) ** 2).astype(np.float32), 0, .6), .12, .16); return reverb(x, 'plate', .2)[:n]
@sfx('筋斗云', '筋斗云：一蹬、一卷、掠空而去', 2.4, -16)
def _(d, s): n = N(d); u = np.linspace(0, 1, n); b = np.exp(-((u - .22) / .10) ** 2) + .55 * np.exp(-np.maximum(u - .22, 0) * 5) * (u > .22); fc = 250 + 3600 * np.exp(-((u - .2) / .13) ** 2) + 500 * (1 - u); x = svf(pink(n, s, -2), fc, 1.1, 'bp') * b * 2; o = panmove(x, 0, 0, np.clip((u - .15) * 2.2, -.6, .95)); place(o, st(sub(130, 40, .6, .5, .06)), .06, .9); return reverb(sat(o, 1.3), 'canyon', .35)[:n]
@sfx('飞掠', '战云、天马、法宝呼啸而过', 1.6, -17)
def _(d, s): n = N(d); u = np.linspace(-1, 1, n); v = 7.; ds = 1 - .32 * np.tanh(u * v); g = 1 / (1 + (u * v) ** 2) ** .7; x = turb(n, s, 520, 1.1, -2.5, .2, 6)[:, 0]; x = warp(np.r_[x, x], ds.astype(np.float32))[:n]; return panmove(eq(pad(x, n), ('ls', 160, 5)) * g * fade(np.ones(n, np.float32), .1, .3), 0, 0, np.tanh(u * v * .8) * .95)
@sfx('水花', '入水：砸开、溅起、冒泡', 2.4, -17)
def _(d, s): n = N(d); o = np.stack([svf(pink(n, (s, c), -1.5), 500 + 5000 * np.exp(-T(n) / .12), .6) for c in range(2)], 1) * (exp_(n, .9) * np.minimum(1, T(n) / .006))[:, None] * 1.8; place(o, st(sub(130, 50, .4, .35)), 0, 1.); place(o, grains(d - .5, 90, lambda r: (bubble(np.exp(r.uniform(np.log(300), np.log(2600))), r), r.uniform(.1, .6)), s, lambda u: np.exp(-2.4 * u)), .1, .8); return reverb(o, 'hall', .1)[:n]
@sfx('气泡', '水下气泡', 4, -26)
def _(d, s): return eq(reverb(grains(d - .5, 22, lambda r: (bubble(np.exp(r.uniform(np.log(180), np.log(1100))), r), r.uniform(.15, .9)), s, lambda u: .3 + .7 * abs(np.sin(5 * u))), 'cave', .2), ('lp', 3200))[:N(d)]
@sfx('水下', '龙宫水下环境：闷、暗流、偶有气泡', 10, -27)
def _(d, s): n = N(d); return fade(turb(n, s, 110, 1.4, -5, .3, .4) * 1.3 + turb(n, (s, 1), 330, 3, -4, .3, .5) * .3 + pad(get('气泡', d, s), n) * .45, 1, 1.2)
@sfx('翻书', '生死簿翻页', .7, -27)
def _(d, s): n = N(d); x = band(white(n, s), 900, 9000) * swell(n, 1.2, .4, 1.6) * (.4 + np.abs(wobble(n, 45, s))); return st(x, 0, .5)
@sfx('花瓣', '花瓣纷落、极轻的风铃', 5, -32)
def _(d, s): return pad(grains(d - 1.5, 5, lambda r: (bell(int(r.choice(penta('D6', 'A7'))), r.uniform(.15, .35), 'chime', seed=int(r.integers(20))), r.uniform(.1, .4)), s), N(d)) + turb(N(d), s, 2600, .8, -3, .5, .8) * .02 * swell(N(d), 1, .4)[:, None]
@sfx('金箍棒落地', '金箍棒往地上一顿', 2.5, -15)
def _(d, s): o = st(pad(bar(210, 2.2, s, 7, .8), N(d))) * .6; place(o, get('重击2', None, s), 0, .9); return o
@sfx('碎裂', '凌霄宝殿琉璃、玉器碎裂', 2.2, -17)
def _(d, s): o = grains(d - .5, 130, lambda r: (bar(r.uniform(1900, 6500), .12, int(r.integers(80)), 4, .8, dur=.2), r.uniform(.05, .6) ** 1.4), s, lambda u: np.exp(-3.2 * u)); place(o, st(burst(N(.4), 1200, 14000, .12, s)), 0, .9); place(o, st(sub(120, 60, .2, .18)), 0, .5); return reverb(o, 'plate', .14)[:N(d)]
@sfx('卷轴', '圣旨展开', 1.2, -27)
def _(d, s): n = N(d); x = band(pink(n, s, -1), 600, 7000) * swell(n, .8, .6, 1.4) * (.5 + .5 * np.abs(wobble(n, 30, s))); o = st(x, 0, .5); place(o, st(ban(.4, s)), .95, .3); return o
@sfx('压山', '五行山缓缓落下、合拢', 6, -12)
def _(d, s): n = N(d); u = np.linspace(0, 1, n); o = (turb(n, s, 44, 1.1, -5, .2, 3) * 2 + turb(n, (s, 1), 130, .9, -4, .3, 7)) * np.minimum(1, (u / .75) ** 2.2)[:, None] * np.where(u > .78, np.exp(-(u - .78) * 9), 1)[:, None]; o = pad(o, n + N(1.5)); place(o, pad(get('山崩', d * .75, s), N(d * .75)) * np.linspace(.1, .8, N(d * .75))[:, None], 0); place(o, get('重击3', None, s) * 1.6, d * .77); return fade(reverb(sat(o, 1.4), 'canyon', .25)[:len(o)], .3, 1.)
# ——— 按分镜添的小声音（多数是喜剧和“家”的记号，要小、要准、要干净）
def _air(n, seed, fs, q=3.): x = pink(n, seed, -1); return sum(svf(x, f, q, 'bp') * g for f, g in fs)
@sfx('喷嚏', '悟空的喷嚏：长长一吸 → 停半拍 → 炸开。big=1 时放大十倍、回音极长（0-4 用默认，5-9 用 big=1）', 3.2, -14)
def _(d, s, big=0):
    n = N(d + 3 * big); o = np.zeros(n, np.float32); m = N(.72); u = np.linspace(0, 1, m); ih = _air(m, s, [(900 + 500 * u, 1), (2400 + 900 * u, .8), (4200, .4)], 2.5) * (u ** 1.6) * (1 + .5 * (np.abs(((u * 3.2) % 1) - .5) < .32)) * np.minimum(1, (1 - u) * 14); place(o, ih, 0, .5)
    k = N(.42); v = np.linspace(0, 1, k); f = (210 + 260 * np.exp(-v * 5)).astype(np.float32); nc = k // 64 + 2; h = np.arange(1, 28)[:, None]; fc = f[np.minimum(np.arange(nc) * 64, k - 1)]; e = np.exp(-np.linspace(0, 1, nc) * 4.5) * np.minimum(1, np.arange(nc) / 6); g = addsyn(f, db(-4 * np.log2(h)) * _fmt(h * fc, [(560, 12, .5), (1900, 10, .4), (3100, 7, .4)]) * e, 64, s); g = g / (np.abs(g).max() + 1e-9)
    b = _air(k, (s, 1), [(1600, .8), (3300, 1.2), (6200, 1.)], 1.4) * np.exp(-v * 7) * 5; hit_ = sat(g * .9 + b + pad(sub(170, 70, .3, .2, .04), k) * .8, 2.2); place(o, hit_, .86, 1.); w = st(o)
    if big: place(w, get('爆炸', None, s) * .8, .90); place(w, get('冲击波', None, s) * .5, .56)
    return fade(reverb(w, 'canyon', .55 + .35 * big)[:n], 0, .8)
@sfx('吸鼻子', '吸鼻子，一下（seed 换一种）', .5, -27)
def _(d, s): n = N(d); u = np.linspace(0, 1, n); return st(_air(n, s, [(1500 + 1500 * u, 1), (3800, .8), (6500, .4)], 3) * np.sin(np.pi * u ** .8) ** 1.5 * (1 + .5 * wobble(n, 45, s)))
@sfx('噗笑', '“噗”——没憋住的笑（1-2、5-6、8-8 是同一个，永远用 seed 0）', 1.1, -27)
def _(d, s):
    o = np.zeros(N(d), np.float32); m = N(.10); place(o, _air(m, s, [(380, 1.4), (1300, .8), (3000, .4)], 1.) * exp_(m, .09) * 3, 0)
    for i, (t, L, f0) in enumerate(((.16, .10, 330), (.31, .09, 350), (.45, .09, 320), (.60, .08, 290))):
        k = N(L); v = np.linspace(0, 1, k); nc = k // 64 + 2; h = np.arange(1, 14)[:, None]; f = (f0 * (1.12 - .25 * v)).astype(np.float32); e = np.sin(np.pi * np.linspace(0, 1, nc) ** .6) ** 1.2; g = addsyn(f, db(-7 * np.log2(h)) * _fmt(h * f0, [(420, 10, .5), (1300, 5, .4), (2600, 3, .4)]) * e, 64, i); place(o, g / (np.abs(g).max() + 1e-9) * .5 + _air(k, (s, i), [(1100, 1), (2700, .7)], 2) * np.sin(np.pi * v) * .9, t, .8 * .82 ** i)
    return reverb(st(o), 'studio', .12)[:N(d)]
@sfx('磬', '点亮一次、响一声的那个磬（0-2、7-3、7-7、8-3 同一个；m 可改音高）', 6, -23)
def _(d, s, m=81): return reverb(st(bell(m, .55, 'qing', 3.2, 0)) + st(bell(m - 12, .3, 'qing', 3.2, 1)) * .35, 'cosmos', .5, .75)[:N(d)]
@sfx('嗒', '桃离枝/上枝：很轻、很干净的一声（4-3、6-3、6-9 同一个采样）', .5, -25)
def _(d, s): n = N(d); x = np.zeros(n, np.float32); x[:2] = 1; y = modal(x, [1320, 2210, 3480, 5150], [.05, .035, .025, .02], [1, .6, .4, .25]); y = y / np.abs(y).max() + pad(sub(420, 300, .05, .04, .01), n) * .5; return reverb(st(y), 'plate', .07)[:n]
@sfx('咔嚓', '咬桃：脆', .45, -22)
def _(d, s): n = N(d); r = rng(('bite', s)); o = np.zeros(n, np.float32); [place(o, burst(N(.03), r.uniform(700, 1800), r.uniform(4000, 11000), r.uniform(.006, .02), int(r.integers(999))), abs(r.normal(0, .035)) + (.10 if i > 13 else 0), r.uniform(.3, 1)) for i in range(20)]; place(o, burst(N(.08), 250, 1400, .05, (s, 'w')), .01, 1.1); return st(o, 0, .15)
@sfx('吐核', '“噗”，吐桃核', .3, -25)
def _(d, s): n = N(d); return st(_air(n, s, [(520 + 900 * np.exp(-T(n) / .02), 1.5), (2400, .5)], 1.5) * exp_(n, .11) * np.minimum(1, T(n) / .003) * 3 + pad(sub(260, 140, .06, .05, .012), n) * .6)
@sfx('叮', '一声铃，m=MIDI 音高（吃桃节奏、桃核亮起、灯归位）', 2.2, -26)
def _(d, s, m=86): return reverb(st(bell(m, .6, 'chime', seed=s)), 'hall', .22)[:N(d)]
@sfx('呼噜', '均匀的小呼噜（悟空在炉里）', 5.2, -26)
def _(d, s):
    o = np.zeros(N(d), np.float32)
    for i in range(max(1, int(d / 2.6))): m = N(1.05); u = np.linspace(0, 1, m); f = 52 + 6 * u; p = np.cumsum(f) / SR; g = (np.maximum(0, np.sin(2 * np.pi * p)) ** 6).astype(np.float32); place(o, (_air(m, (s, i), [(330, 1.2), (900, .7), (2100, .25)], 2) * (.25 + g * 2.2)) * np.sin(np.pi * u ** .8) ** 1.2, i * 2.6, 1); m = N(.8); u = np.linspace(0, 1, m); place(o, _air(m, (s, i, 1), [(1300 - 300 * u, 1), (2800, .4)], 3) * np.sin(np.pi * u) ** 2, i * 2.6 + 1.35, .35)
    return st(o)
def _spin(modes, t6, r0, r1, amp, tail):
    """落地打转（欧拉圆盘）：越转越快、越来越低平，最后戛然而止"""
    def g(d, s):
        L = d - tail; o = np.zeros((N(d + .3), 2), np.float32); t = 0.; r = rng(('spin', s)); i = 0
        while t < L:
            u = t / L; k = N(max(t6) * 1.2); x = np.zeros(k, np.float32); x[:3] = (.5, 1, .5); y = modal(x, np.array(modes) * r.uniform(.985, 1.015), t6, [1, .8, .6, .45, .3][:len(modes)]); place(o, st(y / np.abs(y).max(), .5 * np.sin(2 * np.pi * i / 2.)), t, amp * (1 - u) ** .8 * (1 if i % 2 else .7) + .05); t += 1 / (r0 * (r1 / r0) ** (u ** 1.6)) ; i += 1
        return reverb(o, 'palace', .10)[:N(d + .3)]
    return g
sfx('地砖打转', '玉地砖滴溜溜转，dur 秒时停住（3-1、5-11）', 3.4, -23)(_spin([1650, 2740, 4120, 6050, 8300], [.05, .045, .03, .025, .02], 5, 34, 1, .15)); sfx('头盔打转', '头盔落地打转', 2.4, -23)(_spin([640, 1010, 1730, 2650, 3900], [.22, .18, .12, .09, .06], 4, 26, 1, .3)); sfx('火轮落地', '火轮“当啷啷啷”', 3., -20)(_spin([410, 1130, 1890, 3100, 4700], [.5, .35, .25, .18, .1], 3.2, 24, 1, .5))
@sfx('多米诺', '木牌/战船一个碰一个：哒、哒、哒，由慢到快汇成暴雨', 6, -17)
def _(d, s):
    o = np.zeros((N(d + .6), 2), np.float32); r = rng(('dm', s)); t = .05
    while t < d - .3: u = t / d; k = 1 + int(u ** 2 * 5); [place(o, st(norm(stone(r.uniform(330, 620), .06, int(r.integers(40)), .2) + pad(ban(.6, int(r.integers(9))), N(.2)), .8), np.clip(-.8 + 1.6 * u + r.normal(0, .3), -1, 1)), t + r.uniform(0, .03) * (j > 0), (.8 if k < 3 else .45) * r.uniform(.6, 1)) for j in range(k)]; t += .42 * np.exp(-3.4 * u) + .012
    u = np.linspace(0, 1, len(o)); return reverb(o + turb(len(o), s, 90, 1.2, -5, .2, 4) * (u ** 3)[:, None] * .5, 'canyon', .2)[:N(d + .6)] * fade(np.ones(N(d + .6), np.float32), 0, .7)[:, None]
def _hoof(r, i): return stone(r.uniform(210, 330) * (1, 1.12, .92)[i % 3], .07, int(r.integers(40)), .16) * .7 + pad(sub(110, 62, .12, .1, .02), N(.16)) + pad(burst(N(.03), 900, 5000, .015, int(r.integers(99))), N(.16)) * .35
@sfx('马蹄', '一匹马小跑（夜空里远远听是雨）', 3, -24)
def _(d, s):
    o = np.zeros(N(d + .2), np.float32); r = rng(('hf', s)); t = 0.; i = 0
    while t < d - .1: place(o, _hoof(r, i), t + r.normal(0, .004) * (i > 0), (1, .7, .85)[i % 3]); t += (.105, .115, .2)[i % 3]; i += 1
    return st(o, 0, .3)
@sfx('万马', '彗星马群奔腾而过：由远到近再远', 6, -14)
def _(d, s):
    o = np.zeros((N(d + .6), 2), np.float32); r = rng(('hh', s))
    for k in range(26):
        t = r.uniform(0, .4); i = 0; q = r.uniform(.85, 1.2); g = r.uniform(.25, .8)
        while t < d - .2: u = t / d; e = np.sin(np.pi * u) ** 1.5; place(o, st(_hoof(r, i), np.clip(np.tanh((u - .5) * 4) + r.normal(0, .3), -1, 1)), t, g * e); t += (.105, .115, .2)[i % 3] * q; i += 1
    n = len(o); return reverb(sat(o * .5, 1.5) + turb(n, s, 480, .8, -3, .3, 3) * (np.sin(np.pi * np.linspace(0, 1, n)) ** 2)[:, None] * .7, 'canyon', .25)[:n]
@sfx('马息', '小胖马的呼吸，喷一下鼻', 3.2, -30)
def _(d, s): o = np.zeros(N(d), np.float32); m = N(1.1); u = np.linspace(0, 1, m); place(o, _air(m, s, [(420, 1), (1100, .5)], 1.6) * np.sin(np.pi * u) ** 2, 0, .7); m = N(1.2); u = np.linspace(0, 1, m); place(o, _air(m, (s, 1), [(300, 1.3), (850, .6)], 1.4) * np.sin(np.pi * u ** .6) ** 2 * (1 + .55 * np.sin(2 * np.pi * np.cumsum(24 - 8 * u) / SR) * (u < .5)), 1.5, 1); return st(o)
@sfx('呼哨', '两指呼哨，招呼马群', 1.1, -20)
def _(d, s): n = N(d); u = np.linspace(0, 1, n); f = np.interp(u, [0, .12, .3, .45, .6, .8, 1], [1500, 2500, 2650, 1900, 2050, 3200, 2900]) * (1 + .004 * wobble(n, 30, s)); e = np.interp(u, [0, .06, .38, .45, .52, .9, 1], [0, 1, .9, .35, 1, .8, 0]); p = 2 * np.pi * np.cumsum(f) / SR; return reverb(st(((np.sin(p) + .1 * np.sin(2 * p)) * e + svf(white(n, s), f, 9, 'bp') * e * .8).astype(np.float32)), 'canyon', .35)[:n + N(.4)]
@sfx('咻', '胖马滚落云沿：长长的滑哨往下掉，越来越远', 2.6, -24)
def _(d, s): n = N(d); u = np.linspace(0, 1, n); f = 2300 * (330 / 2300) ** (u ** 1.1) * (1 + .012 * np.sin(2 * np.pi * 7 * T(n))); p = 2 * np.pi * np.cumsum(f) / SR; e = np.minimum(1, u * 20) * (1 - .75 * u) * np.minimum(1, (1 - u) * 12); return reverb(st(((np.sin(p) + .22 * np.sin(2 * p) + .1 * np.sin(3 * p)) * e + svf(pink(n, s, -1), f, 5, 'bp') * e * 1.2).astype(np.float32)), 'canyon', .3)[:n]
@sfx('咚', '圆滚滚的东西闷闷落地', .7, -20)
def _(d, s): n = N(d); return st(pad(sub(150, 62, .4, .3, .035), n) + burst(n, 90, 480, .09, s) * 1.6 + pad(sub(120, 80, .2, .14, .03), n) * 0)
@sfx('铁环', '炉外铁环收紧：沉重的一声“咔”', 1.4, -16)
def _(d, s): n = N(d); o = np.zeros(n, np.float32); place(o, pad(bar(138, .8, s, 7, .5), N(1.2)), .05, .8); place(o, burst(N(.05), 250, 6000, .025, s), 0, 1.); place(o, burst(N(.09), 160, 3000, .05, (s, 1)), .055, 1.5); place(o, sub(100, 50, .3, .22), .05, .9); return reverb(st(sat(o, 1.6)), 'cave', .16)[:n]
@sfx('关门', '山岩合拢，轻轻一声闷响，像关上一扇门（7-6）', 2.2, -21)
def _(d, s): n = N(d); m = N(.55); u = np.linspace(0, 1, m); o = np.zeros((n, 2), np.float32); place(o, turb(m, s, 160, .9, -4, .2, 8) * (u ** 1.5)[:, None], 0, .7); place(o, st(pad(sub(98, 46, .7, .6, .05), N(1.)) * 1.1 + burst(N(1.), 80, 600, .12, s) * 1.3), .55); return reverb(o, 'cave', .3)[:n]
@sfx('抖脚', '脚尖嗒嗒嗒嗒，坐不住', 2.2, -26)
def _(d, s):
    o = np.zeros(N(d + .1), np.float32); r = rng(('ft', s)); t = 0.
    while t < d - .1: place(o, burst(N(.05), 300, 3200, .03, int(r.integers(99))) + pad(stone(520, .03, 3, .1), N(.1))[:N(.05)] * .5, t, r.uniform(.6, 1)); t += r.normal(.118, .008)
    return st(o)
@sfx('珠帘', '冕旒珠串细碎相碰，慢慢停下', 3, -27)
def _(d, s): return reverb(grains(d - .6, 34, lambda r: (bar(r.uniform(3300, 6200), .05, int(r.integers(40)), 3, .5, dur=.09), r.uniform(.05, .8)), s, lambda u: np.exp(-3.4 * u), .4), 'palace', .1)[:N(d)]
@sfx('珠子', '一颗珠子碰珠子', .8, -28)
def _(d, s): o = np.zeros(N(d), np.float32); place(o, bar(4300, .07, 7 + s, 3, .5, dur=.12), 0, 1); place(o, bar(4650, .06, 9 + s, 3, .5, dur=.12), .045, .4); return reverb(st(o), 'palace', .16)[:N(d)]
@sfx('水泡叮咚', '水球轻碰，叮叮咚咚', 5, -27)
def _(d, s):
    o = np.zeros((N(d + .5), 2), np.float32); r = rng(('wb', s)); t = .1
    while t < d - .8: m = r.choice(penta('D5', 'A6')); f = float(mtof(m)); k = N(.4); y = np.sin(2 * np.pi * np.cumsum(f * (1 + .06 * np.exp(-T(k) / .02) - .02 * T(k))) / SR) * exp_(k, .3) * np.minimum(1, T(k) / .003); place(o, st(y.astype(np.float32), r.uniform(-.8, .8)), t, r.uniform(.3, 1)); place(o, st(bubble(f * .5, r), 0), t + .03, .3); t += r.exponential(.42) + .08
    return reverb(o, 'hall', .4)[:N(d + .5)]
@sfx('马铃', '白马颈铃，走一步响两下', 3, -30)
def _(d, s):
    o = np.zeros(N(d + .4), np.float32); r = rng(('jb', s)); t = .05
    while t < d - .3: [place(o, bar(r.uniform(2350, 2500), .28, 3 + j, 4, .5, dur=.4), t + j * .09, (.8, .4)[j]) for j in range(2)]; t += r.normal(.62, .02)
    return reverb(st(o), 'canyon', .15)[:N(d + .3)]
@sfx('熄灯', '“噗”，火苗没了（0-3、8-5；7-3 灯灭）', 1, -26)
def _(d, s): n = N(d); return reverb(st(_air(n, s, [(300 + 500 * np.exp(-T(n) / .04), 1.6), (1500, .5)], 1.2) * exp_(n, .28) * np.minimum(1, T(n) / .008) * 2 + pad(sub(130, 70, .15, .12, .03), n) * .35), 'cave', .08)[:n]
@sfx('倒吸气', '满殿仙官一起倒吸一口气', 1.2, -24)
def _(d, s):
    n = N(d); o = np.zeros((n, 2), np.float32); r = rng(('gs', s))
    for i in range(16): m = N(r.uniform(.45, .7)); u = np.linspace(0, 1, m); q = r.uniform(.85, 1.2); place(o, st(_air(m, (s, i), [(700 * q + 500 * u, 1), (1900 * q, .8), (3600 * q, .4)], 3) * u ** .7 * np.minimum(1, (1 - u) * 8), r.uniform(-.9, .9)), abs(r.normal(0, .06)), r.uniform(.3, 1))
    return reverb(o, 'palace', .3)[:n]
@sfx('桃鸣', '一树桃子极轻的嗡鸣，像很远处许多人在哼歌', 10, -30)
def _(d, s): o = choir(['D4', 'F#4', 'A4', 'B4', 'E5'], d - 1.5, 'm', None, .4, 3, 2.5, 1.5, s); return reverb(pad(o, N(d)) + pad(pad_(['D5', 'A5'], d - 2, .3, s, .6, 2, 2, .6), N(d)) * .25, 'cosmos', .5)[:N(d)]
@sfx('石磕', '小石头轻轻一磕', .5, -26)
def _(d, s): return reverb(st(stone(620, .06, s, d) + pad(sub(180, 110, .08, .06, .015), N(d)) * .4), 'cave', .08)[:N(d)]
@sfx('石屑', '石屑落地，细得像沙漏', 3, -31)
def _(d, s): return pad(grains(d - .3, 170, lambda r: (burst(N(.012), r.uniform(2500, 5000), 14000, r.uniform(.002, .006), int(r.integers(500))), r.exponential(.25)), s, lambda u: .3 + .7 * np.sin(np.pi * u), tail=.1), N(d))
@sfx('石噼啪', '石头被烤热的细微噼啪（0-1）', 6, -33)
def _(d, s): return pad(grains(d - .3, 7, lambda r: (pad(stone(r.uniform(1500, 3600), .018, int(r.integers(60)), .05), N(.05)), r.exponential(.4)), s, tail=.2), N(d))
@sfx('冰松', '冻住的瀑布“咔”地松开', 1.6, -20)
def _(d, s): o = np.zeros((N(d), 2), np.float32); [place(o, st(bar(f, .09, i, 4, .8, dur=.14) + pad(burst(N(.03), 1500, 14000, .012, i), N(.14)) * 1.3, p), t, g) for i, (t, f, p, g) in enumerate(((0, 1700, 0, 1), (.05, 2600, -.4, .5), (.13, 2100, .5, .6), (.31, 3200, .2, .3)))]; place(o, get('瀑布', None, s)[:N(1.4)] * np.linspace(0, 1, N(1.4))[:, None] ** 1.5, .15, 2.); return fade(reverb(o, 'canyon', .2)[:N(d)], 0, .35)
@sfx('远犬', '人间的狗，隔着很远叫两声', 2.2, -32)
def _(d, s): x = get('哮天犬', None, s + 1)[N(1.0):]; return eq(reverb(x, 'canyon', .5, .6), ('lp', 1800), ('hp', 250))[:N(d)]
@sfx('草声', '风吹草', 4, -31)
def _(d, s): n = N(d); return fade(turb(n, s, 3200, .9, -2, .5, 1.2) * np.maximum(.1, .6 + .6 * wobble(n, 1.1, s))[:, None], .5, .8)
@sfx('帽落', '大官帽扣到肩：软软一声“噗”', .6, -21)
def _(d, s): n = N(d); return st(burst(n, 120, 900, .13, s, .004) * 1.8 + pad(sub(140, 85, .14, .11, .02), n) * .6 + _air(n, s, [(700, 1)], 1) * exp_(n, .22) * .9, 0, .2)
@sfx('令旗', '一片整齐的收势：衣甲齐响一下', .8, -20)
def _(d, s): o = np.zeros((N(d), 2), np.float32); r = rng(('lq', s)); [place(o, st(get('甲胄脚步', None, i % 8).mean(1), r.uniform(-.95, .95)), abs(r.normal(0, .012)), r.uniform(.2, .6)) for i in range(26)]; return reverb(o, 'canyon', .3)[:N(d)]
if __name__ == '__main__':
    import time
    A_ = sys.argv[1:] or list(S); it = []
    for i, k in enumerate(A_):
        t = time.time(); y = get(k); save(f'{WORK}/wav/sfx_{k}.wav', y); it.append((k, y)); print(f'{k:<6} {len(y) / SR:5.2f}s 峰{np.abs(y).max():.2f} 起音{attack(y) * 1000:6.0f}ms 重心{centroid(y):6.0f} 宽{1 - np.corrcoef(y[:, 0], y[:, 1])[0, 1]:.2f} NaN{int(np.isnan(y).any())} 用时{time.time() - t:.1f}s', flush=True)
    for j in range(0, len(it), 18): spec_png(it[j:j + 18], f'{WORK}/png/sfx_{j // 18}.png', cols=3, w=480, h=210)
