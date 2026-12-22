"""乐器库。两类接口：
  弹拨/打击：note 函数，返回单声道一个音的完整余音，如 guzheng(m, vel, dur, ...)、dagu(vel)
  线性乐器（笛箫二胡唢呐人声）：line(name, notes)，把整个乐句当一条连续曲线来合成，滑音、揉弦、换气才像人
谱面用简谱小语言 parse("6,:1 1:.5 2:.5~ 3:2v", key='D4', bpm=72)：
  度数 1–7（0 休止，- 延长上一音）；' 高八度 , 低八度；# b 升降；:拍数
  记号 ~ 滑到下一音  v 揉弦/颤音加深  ^ 重音  t 颤音(上方二度)  f 花舌  * 轮指/摇指  o 泛音  / 从下滑入  \\ 句末下滑  gN 倚音(度数)  . 断奏  !gliss 刮奏
"""
import sys, os, re, ctypes as C
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dsp import *
NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}; MAJ = [0, 2, 4, 5, 7, 9, 11]
def midi(s):
    if not isinstance(s, str): return s
    m = re.match(r'([A-G])([#b]?)(-?\d)', s); return NOTE[m[1]] + {'#': 1, 'b': -1, '': 0}[m[2]] + 12 * (int(m[3]) + 1)
def deg(tok, key):
    m = re.match(r"([#b]?)([1-7])([',]*)", tok); return midi(key) + MAJ[int(m[2]) - 1] + {'#': 1, 'b': -1, '': 0}[m[1]] + 12 * (m[3].count("'") - m[3].count(','))
def parse(s, key='D4', bpm=72, t0=0., vel=.7):
    o, t = [], t0; b = 60 / bpm
    for tok in s.replace('|', ' ').split():
        m = re.match(r"([#b]?[0-7][',]*|-)(?::(\d*\.?\d+))?(.*)", tok); d = float(m[2] or 1) * b; fl = m[3]
        if m[1] == '-': o[-1]['d'] += d
        elif m[1][0] != '0':
            g = re.search(r"g([#b]?[1-7][',]*)", fl); o.append(dict(t=t, d=d, m=deg(m[1], key), v=min(1, vel * (1.25 if '^' in fl else 1)), fl=re.sub(r"g[#b]?[1-7][',]*", '', fl), g=deg(g[1], key) if g else None))
        t += d
    return o
def tempo(notes, rubato=0., seed=0, tight=.008):
    """人性化：时值微偏 + 句内渐慢渐快"""
    r = rng(seed); T_ = notes[-1]['t'] + notes[-1]['d'] if notes else 1
    for n in notes: n['t'] = max(0, n['t'] + r.normal(0, tight) + rubato * np.sin(2 * np.pi * n['t'] / T_)); n['v'] = float(np.clip(n['v'] * (1 + r.normal(0, .06)), .05, 1))
    return notes

# ———————————————————————————— 弹拨：波导弦 + 琴身
_bod = {}
def body(name):
    """琴身冲激响应：木质面板的密集模态。guzheng 长而空，pipa 小而脆，qin 厚"""
    if name in _bod: return _bod[name]
    lo, hi, n, rt, pk, tilt = {'guzheng': (90, 5200, 90, .10, [(190, 5), (420, 4), (980, 3), (2400, 2)], -3.2), 'pipa': (180, 7000, 80, .045, [(480, 6), (720, 5), (1500, 4), (3200, 5)], -2.2), 'qin': (70, 3200, 70, .13, [(140, 6), (290, 5), (610, 3)], -5.)}[name]
    r = rng(('body', name)); f = np.sort(np.exp(r.uniform(np.log(lo), np.log(hi), n))); g = tilt * np.log2(f / 500)
    for c, b in pk: g = g + b * 1.6 * np.exp(-(np.log2(f / c) / .25) ** 2)
    x = np.zeros(N(.35), np.float32); x[0] = 1; ir = modal(x, f, rt * (500 / f) ** .5 * r.uniform(.7, 1.4, n) * 4, db(g) * r.choice([-1, 1], n)); ir /= np.sqrt((ir ** 2).sum()); _bod[name] = ir; return ir
def _pluck(n, f, bright, pos, nail, seed):
    """拨弦激励：三角位移的速度脉冲（低通）→ 拨点梳状 → 甲片噪声"""
    x = np.zeros(n, np.float32); x[2] = 1; x = eq(x, ('lp', min(16000, bright), .6)); k = max(1, int(SR / f * pos)); y = x.copy(); y[k:] -= x[:-k] * .92
    m = N(.006); nz = band(pad(white(m, seed) * np.exp(-T(m) / .0012), n), 1800, 9000); return y + nz * nail
STR = {  # 衰减秒(在 D4) 环路暗度 亮度 拨点 甲片噪声 琴身干湿 色散 张力
 'guzheng': dict(t60=5.2, dark=.16, bright=5200, pos=.13, nail=.10, wet=.75, disp=.10, bend=.0035, body='guzheng'),
 'pipa':    dict(t60=2.3, dark=.15, bright=11000, pos=.09, nail=.30, wet=.85, disp=.05, bend=.006, body='pipa'),
 'guqin':   dict(t60=7.5, dark=.22, bright=3600, pos=.16, nail=.045, wet=.7, disp=.04, bend=.004, body='qin')}
def string(kind, m, vel=.7, dur=None, slide=None, vib=0., harm=False, seed=0, damp=False, curve=None):
    """slide=(到半音差, 起始秒, 用时)  vib 吟揉深度(半音)  harm 泛音  curve=[(秒,半音)] 任意滑音"""
    p = STR[kind]; f = float(mtof(m)); r = rng((kind, m, seed)); t_ = p['t60'] * (293 / f) ** .55 * (.8 + .4 * r.random()) * (1.25 if harm else 1); n = N(min(max(dur or 0, 0) + (.18 if damp else t_ * .75), 9)); n = max(n, N(.25)); t = T(n)
    c = np.zeros(n)
    if curve: q = np.array(curve, float); c = c + smooth(np.interp(t, q[:, 0], q[:, 1]), .05)
    if slide: s, a, d = slide; u = np.clip((t - a) / max(d, .02), 0, 1); c = c + s * u * u * (3 - 2 * u)
    if vib: c = c + vib * np.clip((t - .12) / .25, 0, 1) * np.exp(-np.maximum(t - 1.6, 0) / 1.2) * (.5 - .5 * np.cos(2 * np.pi * (5.1 + .3 * r.random()) * np.maximum(t - .12, 0)))
    b = p['bright'] * (.35 + .95 * vel ** 1.3) * (f / 293) ** .35; tt = full(t_, n).copy()
    if damp or (dur and kind == 'pipa'): tt = tt * np.where(t < (dur or .2), 1, .06)
    x = _pluck(n, f, b, .5 if harm else p['pos'] * r.uniform(.85, 1.15), p['nail'] * vel * (.3 if harm else 1), (kind, seed, m))
    if harm:  # 泛音：左手轻触节点，只留偶次分音，更纯更久
        y = string_ks(x, f * 2 ** (c / 12), tt, min(.6, p['dark'] * 1.7), p['disp'], 0)
    else:  # 两个振动平面：略失谐、衰减不同，得到“先快后慢”的双段余音
        dt = 2 ** (r.uniform(.5, 1.3) / 1200); y = string_ks(x, f * 2 ** (c / 12), tt, p['dark'] * (1.25 - .3 * vel), p['disp'], p['bend'] * vel) + .42 * string_ks(x, f * dt * 2 ** (c / 12), tt * .45, p['dark'] * .8, p['disp'], p['bend'] * vel)
    w = conv(y, body(p['body']))[:n]; y = y * (1 - p['wet']) * .8 + w * p['wet'] * 1.5; y = eq(y, ('hp', max(40, f * .55))); y = y / (np.abs(y).max() + 1e-9) * (.25 + .75 * vel) * .8; return fade(y, .0005, min(.25, n / SR / 4))
def guzheng(m, vel=.7, dur=None, **k): return string('guzheng', midi(m), vel, dur, **k)
def pipa(m, vel=.7, dur=None, **k): return string('pipa', midi(m), vel, dur, **k)
def guqin(m, vel=.7, dur=None, **k): return string('guqin', midi(m), vel, dur, **k)
def plucked(kind, notes, pan=0., length=None, seed=0, spread=.5):
    """把谱面交给弹拨乐器。* = 轮指（琵琶）/摇指（古筝），~ = 按弦滑到下一音，v = 吟，o = 泛音"""
    L = length or (max(n['t'] + n['d'] for n in notes) + 4.); buf = np.zeros((N(L), 2), np.float32)
    skip = set()
    for i, n in enumerate(notes):
        if i in skip: continue
        nx = notes[i + 1] if i + 1 < len(notes) else None; pn = pan + spread * (n['m'] - 69) / 40; fl = n['fl']
        if n['g'] is not None: place(buf, st(string(kind, n['g'], n['v'] * .6, .07, damp=True, seed=seed + i), pn), max(0, n['t'] - .07)); 
        if '*' in fl:
            rate = 12.5 if kind == 'pipa' else 13.5; k = int(n['d'] * rate); r = rng((seed, i))
            for j in range(k):
                u = j / max(1, k - 1); a = .62 + .38 * np.sin(np.pi * min(1, u * 1.15)) if n['d'] > .5 else 1
                place(buf, st(string(kind, n['m'], n['v'] * a * (1 if j % 5 == 0 else .72 + .16 * r.random()), 1 / rate * 1.2, damp=j < k - 1, seed=seed + j % 7), pn), n['t'] + (j + r.normal(0, .07)) / rate if j else n['t'], .75)
            continue
        kw = {}
        if '~' in fl and nx and abs(nx['m'] - n['m']) <= 4: kw['slide'] = (nx['m'] - n['m'], n['d'] * .72, min(.22, n['d'] * .4)); skip.add(i + 1); n = {**n, 'd': n['d'] + nx['d']}
        if '/' in fl: kw['curve'] = [(0, -2), (.05, -2), (.2, 0)]
        if 'v' in fl: kw['vib'] = .55
        place(buf, st(string(kind, n['m'], n['v'], n['d'] if kind == 'pipa' and '.' not in fl else (n['d'] * .5 if '.' in fl else None), harm='o' in fl, seed=seed + i, damp='.' in fl, **kw), pn), n['t'])
    return buf
def gliss(kind, notes_m, dur, vel=.6, pan=(-.4, .4), acc=1.4, seed=0):
    """刮奏/历音：音列在 dur 秒内扫过，先慢后快"""
    k = len(notes_m); buf = np.zeros((N(dur + 4), 2), np.float32)
    for i, m in enumerate(notes_m): u = i / max(1, k - 1); place(buf, st(string(kind, midi(m), vel * (.55 + .45 * u) * rng((seed, i)).uniform(.85, 1.1), seed=seed + i), pan[0] + (pan[1] - pan[0]) * u), dur * u ** (1 / acc), .8)
    return buf
def penta(lo, hi, key='D4'): k = midi(key) % 12; return [m for m in range(midi(lo), midi(hi) + 1) if (m - k) % 12 in (0, 2, 4, 7, 9)]

# ———————————————————————————— 线性乐器：谐波加法 + 噪声，整句连续
def _fmt(f, table):
    """共振峰曲线：(频率, dB, 宽度八度) 之和，返回线性增益"""
    f = np.asarray(f, float); g = np.zeros_like(f)
    for c, b, w in table: g += b * np.exp(-(np.log2(np.maximum(f, 20) / c) / w) ** 2)
    return db(g)
LINE = {
 'dizi': dict(harm=[0, 2.5, 1, -2, -4, -5, -8, -10, -12, -13, -15, -17, -19, -21, -23, -25, -27, -30, -33, -36], fmt=[(1800, 3, .8), (5200, 5, .55)], dyn=9, vib=(5.4, .16, .22), am=.06, att=.045, rel=.07, port=.05, breath=.028, hop=128),
 'xiao': dict(harm=[0, -7, -13, -21, -27, -33, -38, -43, -48, -53], fmt=[(900, 2, .8)], dyn=7, vib=(4.6, .20, .26), am=.22, att=.11, rel=.16, port=.11, breath=.10, hop=128),
 'erhu': dict(harm=None, slope=-3.6, nh=44, fmt=[(300, -7, .6), (760, 7, .42), (1250, -5, .30), (2300, 6, .38), (3600, 3, .35), (6500, -7, .7)], dyn=6, vib=(6.0, .34, .28), am=.05, att=.07, rel=.10, port=.10, breath=.035, hop=128),
 'suona': dict(harm=None, slope=-1.6, nh=40, fmt=[(520, -5, .7), (1250, 6, .5), (2900, 8, .45), (5200, 2, .5), (9000, -10, .8)], dyn=5, vib=(5.8, .30, .25), am=.08, att=.028, rel=.05, port=.06, breath=.018, hop=128),
 'solo': dict(harm=None, slope=-9., nh=36, fmt=[(820, 11, .30), (1250, 9, .28), (2900, 9, .22), (3700, 5, .2), (2000, -8, .3)], dyn=6, vib=(5.3, .42, .35), am=.06, att=.14, rel=.22, port=.13, breath=.02, hop=128)}
def curves(notes, p, n, seed=0, expr=None):
    """谱面 → 逐样本的半音曲线、响度曲线、花舌/亮度曲线"""
    r = rng(('ln', seed)); t = T(n); mi = np.full(n, notes[0]['m'], np.float64); amp = np.zeros(n); flut = np.zeros(n); onset = np.zeros(n); vb = np.zeros(n); prev = None
    for i, q in enumerate(notes):
        a, b = N(q['t']), min(n, N(q['t'] + q['d'])); nx = notes[i + 1] if i + 1 < len(notes) else None; leg = nx is not None and abs(nx['t'] - q['t'] - q['d']) < .03 and '.' not in q['fl']; con = prev is not None and abs(q['t'] - prev['t'] - prev['d']) < .03 and '.' not in prev['fl']
        if b <= a: continue
        k = b - a; u = np.arange(k) / SR; seg = np.full(k, float(q['m'])); d = k / SR
        if q['g'] is not None: gl = min(.09, d * .3); seg += (q['g'] - q['m']) * (1 - 1 / (1 + np.exp(-(u - gl) / .008)))
        if '/' in q['fl']: seg += -2.2 * np.exp(-(u / .11) ** 1.6)
        elif not con: seg += -.45 * np.exp(-u / .035)  # 起音从略低处够上来
        if 't' in q['fl']: rt = 7.6 + 1.2 * np.minimum(1, u / .6); s = np.sin(2 * np.pi * np.cumsum(rt) / SR - .5); seg += 2 * np.clip(.5 + s * 1.8, 0, 1) * (u > .08)
        if '\\' in q['fl']: z = np.clip((u - d * .72) / (d * .28), 0, 1); seg += -4.5 * z ** 1.8
        mi[a:] = q['m']; mi[a:b] = seg
        if con and '^' not in q['fl']:  # 连音：从上一音滑过来；带 ~ 的滑得更早更长
            w = p['port'] * (2.4 if '~' in prev['fl'] else 1) * (1 if abs(q['m'] - prev['m']) < 8 else .7); w = min(w, d * .6); a2 = max(0, a - N(w * .45)); k2 = min(N(w), n - a2); s = np.linspace(0, 1, k2); s = s * s * (3 - 2 * s); base = mi[a2:a2 + k2].copy(); dev = np.where(np.arange(k2) + a2 >= a, base - q['m'], 0); mi[a2:a2 + k2] = prev['m'] + (q['m'] - prev['m']) * s + dev * s
        # 响度：起、轻微收、再推（每个长音都有生命）；连音只轻轻凹一下
        sh = np.minimum(1, (u / p['att'])) if not con else 1 - .35 * np.exp(-(u / .03) ** 2) * (1 if '~' not in prev['fl'] else .3); sh = sh * (1 - .18 * np.sin(np.pi * np.clip(u / max(d, .01), 0, 1)) * (d > .8) + .16 * np.sin(np.pi * np.clip(u / max(d, .01), 0, 1) ** 1.6) * (d > .5) * 2)
        if '^' in q['fl']: sh = sh * (1 + .5 * np.exp(-u / .07))
        if not leg: rl = min(p['rel'], d * .4); sh = sh * np.clip((d - u) / rl, 0, 1) ** 1.3
        amp[a:b] = sh * q['v']
        vd = np.clip((u - .16) / p['vib'][2], 0, 1) * (1.7 if 'v' in q['fl'] else 1. if d > .45 else .35) * (0 if 't' in q['fl'] else 1); vb[a:b] = vd
        if 'f' in q['fl']: flut[a:b] = 1
        if not con: onset[a:min(n, a + N(.07))] = np.maximum(onset[a:min(n, a + N(.07))], np.exp(-np.arange(min(n, a + N(.07)) - a) / SR / .02))
        prev = q
    vb = smooth(vb, .06); rate = p['vib'][0] * (1 + .07 * wobble(n, 1.7, (seed, 'vr'))); ph = 2 * np.pi * np.cumsum(rate) / SR
    mi = mi + p['vib'][1] * vb * (1 + .25 * wobble(n, 2, (seed, 'vd'))) * np.sin(ph) + .035 * wobble(n, 6, (seed, 'j')) + .012 * wobble(n, 45, (seed, 'j2'))
    amp = smooth(amp, .012) * (1 + p['am'] * vb * np.sin(ph + .6)) * (1 + .05 * wobble(n, 5, (seed, 'a')))
    if flut.any(): amp = amp * (1 - smooth(flut, .03) * (.42 + .42 * np.sin(2 * np.pi * np.cumsum(23 + 2 * wobble(n, 4, 'fl')) / SR)))
    if expr is not None: q = np.array(expr, float); amp = amp * np.interp(t, q[:, 0], q[:, 1])
    return mi, amp.astype(np.float32), onset.astype(np.float32), flut
def line(name, notes, length=None, seed=0, expr=None, bright=0.):
    """连续演奏一句。expr=[(秒,倍)] 表情曲线。返回单声道"""
    p = LINE[name]; n = N(length or notes[-1]['t'] + notes[-1]['d'] + .4); mi, amp, ons, flut = curves(notes, p, n, seed, expr); f0 = mtof(mi).astype(np.float32); hop = p['hop']; nc = n // hop + 2; ci = np.minimum(np.arange(nc) * hop, n - 1); f = f0[ci]; a = amp[ci]
    nh = len(p['harm']) if p['harm'] else p['nh']; k = np.arange(1, nh + 1)[:, None]; g = np.interp(k[:, 0], np.arange(1, nh + 1), p['harm']) if p['harm'] else p['slope'] * np.log2(k[:, 0])
    # 强弱改变音色：弱奏时高次谐波先消失
    dyn = np.clip(a, 1e-4, 1.2); G = db(g[:, None] + bright * np.log2(k) + p['dyn'] * np.log2(np.maximum(dyn, .02) / .7) * np.log2(k) / 4.) * _fmt(k * f[None], p['fmt']); r = rng((name, seed)); wob = np.stack([wobble(nc * 8, 3.5 * hop * 0 + 40, (seed, i))[:nc] for i in range(nh)]) * .10; G = G * (1 + wob)
    if name in ('dizi', 'xiao'): G *= 1  # 开管，奇偶都有
    y = addsyn(f0, G * a[None], hop, seed=r.integers(1 << 30)); ref = np.sqrt((y ** 2).mean()) + 1e-9
    if name in ('dizi', 'xiao'):
        br = pink(n, (seed, 'br'), -1.5); b1 = svf(br, f0 * 1.0, 6., 'bp') * 1.4 + svf(br, f0 * 2, 7., 'bp') + band(br, 1500, 8000) * (.55 if name == 'dizi' else .22); lvl = np.maximum(amp, 0) ** .7 * (1 + ons * 5) * (1 + .25 * wobble(n, 9, (seed, 'bw'))); y = y + b1 * lvl * p['breath'] * (ref / .1) * 2.2 + band(br, 700, 3500) * ons * ref * (.5 if name == 'dizi' else .35)
        if name == 'dizi':  # 笛膜：带阻尼的非线性，只染 3k 以上，跟着响度走
            h = eq(y, ('hp', 500)); e = env_ar(h, .002, .03) + 1e-4; z = np.maximum(h / e, .15) ** 2 * e; y = y + eq(z, ('hp', 3200), ('peak', 5600, 6, .9), ('lp', 11000)) * .32
    if name == 'erhu':  # 弓毛噪声：随弦的粘滑周期被斩波
        ph = np.cumsum(f0.astype(np.float64)) / SR; ch = (ph % 1) ** 2.; nz = pink(n, (seed, 'bow'), -1.); y = y + (band(nz, 900, 7500) * (.35 + ch) * _d(amp) * p['breath'] * 3.2 + band(nz, 1500, 6000) * ons * .10 * amp.max()) * ref / .1
    if name == 'suona': y = signal.resample_poly(sat(signal.resample_poly(eq(y / (np.abs(y).max() + 1e-9), ('lp', 9000)), 4, 1) * 1.2, 1.5, .12), 1, 4)[:n].astype(np.float32); y = eq(y, ('hp', 180)); y = y + band(pink(n, (seed, 'rd'), 0), 1500, 7000) * amp * .012
    if name == 'erhu': y = conv(y, _skin())[:n] * .8 + y * .35
    return eq(y / (np.abs(y).max() + 1e-9) * .7, ('hp', 90)).astype(np.float32)
def _d(a): return np.sqrt(np.maximum(a, 0))
def _skin():
    if 'skin' not in _bod:
        r = rng('skin'); f = np.exp(r.uniform(np.log(260), np.log(6000), 46)); g = -2.5 * np.log2(f / 600) + 5 * np.exp(-(np.log2(f / 780) / .3) ** 2) + 4 * np.exp(-(np.log2(f / 2300) / .3) ** 2); x = np.zeros(N(.12), np.float32); x[0] = 1; ir = modal(x, f, .05 * (800 / f) ** .4 * r.uniform(.7, 1.4, 46), db(g) * r.choice([-1, 1], 46)); _bod['skin'] = ir / np.sqrt((ir ** 2).sum())
    return _bod['skin']

# ———————————————————————————— 人声合唱（声门谐波 + 元音共振峰 + 多人失谐）
VOW = {'a': [(800, 14), (1180, 11), (2800, 7), (3600, 3)], 'o': [(480, 14), (820, 9), (2600, 2), (3300, 0)], 'u': [(330, 13), (680, 5), (2300, -4), (3200, -6)], 'm': [(260, 12), (900, -6), (2200, -10), (3000, -14)], 'e': [(480, 13), (1800, 9), (2550, 8), (3500, 3)]}
def choir(ms, dur, vowel='a', to=None, vel=.6, voices=6, att=.9, rel=1.6, seed=0, female=None):
    """ms: 和弦音列表；vowel→to 元音渐变。返回立体声"""
    n = N(dur + rel); buf = np.zeros((n, 2), np.float32); hop = 256; nc = n // hop + 2; tc = np.arange(nc) * hop / SR; r = rng(('ch', seed)); u = np.clip(tc / dur, 0, 1); w2 = (u if to else 0 * u)
    for m in [midi(x) for x in ms]:
        fem = m > 57 if female is None else female; sc = 1.16 if fem else 1.
        for v in range(voices):
            dt = r.normal(0, .07); vr, vd = r.uniform(4.7, 5.9), r.uniform(.12, .3); t = T(n); on = r.uniform(0, .12); mi = m + dt + vd * np.clip((t - .5) / .8, 0, 1) * np.sin(2 * np.pi * vr * t + r.random() * 6.28) + .06 * wobble(n, 2.2, (seed, m, v)); f0 = mtof(mi).astype(np.float32); f = f0[np.minimum(np.arange(nc) * hop, n - 1)]
            k = np.arange(1, int(min(34, 5200 / f.max())) + 1)[:, None]; ff = k * f[None]; q = r.uniform(.96, 1.05) * sc
            def fm(V): return db(np.stack([b * np.exp(-(np.log2(ff / (c * q)) / (.26 if c < 1500 else .16)) ** 2) for c, b in VOW[V]]).max(0) * 1.35)
            G = fm(vowel) * (1 - w2) + (fm(to) * w2 if to else 0); G = G * db(-8.5 * np.log2(k)) * (1 if vel > .5 else db(-3 * np.log2(k) * (.5 - vel) * 2)); e = np.clip((tc - on) / att, 0, 1) ** 1.5 * np.clip((dur + rel - tc) / rel, 0, 1) ** 1.8 * (1 + .12 * np.interp(tc, t[::997], wobble(n, .8, (seed, m, v, 1))[::997]))
            y = addsyn(f0, G * e[None], hop, seed=int(r.integers(1 << 30))); y = y + band(pink(n, (seed, m, v, 2), -2), 600, 6000) * np.interp(t, tc, e) * .012 * y.std() / .05; place(buf, st(y, r.uniform(-.85, .85)), 0, 1 / np.sqrt(voices))
    return norm(eq(buf, ('hp', 90)), .5 * (.4 + vel))

# ———————————————————————————— 编钟、磬、大钟
def bell(m, vel=.7, kind='bianzhong', dur=None, seed=0, side=False):
    """bianzhong 编钟（合瓦形，一钟双音，衰减快、无长尾）；qing 石磬；temple 寺钟（慢拍频、极长）；chime 小铃"""
    f = float(mtof(midi(m))); r = rng(('bell', kind, m, seed))
    T_ = {'bianzhong': ([1, 1.0035, 1.205, 1.93, 2.02, 2.63, 2.87, 3.35, 4.12, 4.95, 5.6, 6.8, 8.1], [1, .5, .16, .30, .22, .42, .2, .18, .15, .12, .08, .06, .04], 3.4, .75), 'qing': ([1, 1.004, 1.52, 2.46, 3.3, 3.98, 5.1, 6.4, 7.9], [1, .4, .5, .42, .3, .24, .15, .12, .07], 1.7, .8),
          'temple': ([.5, .5021, 1, 1.0031, 1.183, 1.506, 2.0, 2.0045, 2.51, 2.67, 3.01, 4.17, 5.43, 6.8, 8.2], [.7, .45, 1, .6, .38, .3, .5, .3, .2, .18, .16, .12, .09, .06, .04], 16., .9), 'chime': ([1, 1.002, 2.76, 5.40, 8.93], [1, .5, .8, .5, .2], 3.2, .4)}[kind]
    fr, am = np.array(T_[0]) * f, np.array(T_[1]); fr = fr * (1 + r.normal(0, .0012, len(fr)))
    if side: fr[:3] *= [1.2, 1.2, .85]
    t_ = T_[2] * (400 / f) ** .4 * (fr / f) ** -T_[3]; n = N(dur or min(t_.max() * 1.1, 14)); hard = 1500 + 9000 * vel ** 1.5; am = am * vel ** (.25 * np.log2(np.maximum(fr / f, 1))) ; x = np.zeros(n, np.float32); k = max(3, N({'bianzhong': .0009, 'qing': .0004, 'temple': .0022, 'chime': .0001}[kind] * (1.6 - .9 * vel))); x[:k] = np.hanning(k + 2)[1:-1] * 2 / (k + 1)
    y = modal(x, fr, t_, am, 1.) ; nz = band(white(N(.05), (seed, 'st')), 700, hard) * np.exp(-T(N(.05)) / .006); y[:len(nz)] += nz * y.std() * (.8 if kind != 'temple' else 1.6); return norm(fade(eq(y, ('hp', fr[0] * .55)), .0003, .4), .85) * (.3 + .7 * vel)

# ———————————————————————————— 鼓与锣钹
_smp = {}
def samp(prog, m, vel=.9, dur=3., speed=1.):
    """从音色库取一声真实采样（单声道），可变速；与物理模型混合，补上真实材质的毛边"""
    k = (prog, m, round(vel, 1))
    if k not in _smp: _smp[k] = norm(orch(prog, [dict(t=0, d=4., m=m, v=max(.1, round(vel, 1)), fl='')], length=5., human=0).mean(1), .9)
    y = _smp[k]; y = warp(y, np.full(int(len(y) / speed), speed)) if speed != 1 else y; return fade(pad(y, N(dur)), 0, min(.3, dur / 4))
MEM = np.array([1, 1.594, 2.136, 2.296, 2.653, 2.918, 3.156, 3.501, 3.6, 3.652, 4.06, 4.154, 4.6, 4.9, 5.3, 5.9])
def drum(f0, vel=.8, t60_=.8, glide=.22, stick=.35, body_=(180, 420), tight=.04, bright=2600, seed=0, dur=None):
    """鼓皮：圆膜模态 + 张力下滑 + 槌头 + 木腔"""
    r = rng(('drum', f0, seed)); n = N(dur or t60_ * 1.6 + .15); t = T(n); f = f0 * MEM * (1 + r.normal(0, .012, len(MEM))); am = 1 / MEM ** (1.55 - .55 * vel) * r.uniform(.7, 1.2, len(MEM)); am[0] = 1.15; tt = t60_ / MEM ** .85
    x = np.zeros(n, np.float32); k = N(.0045 - .0025 * vel); x[:k] = np.hanning(k) * 2 / k; y = modal(x, f, tt, am, 1 + glide * vel * np.exp(-t / tight)); y /= np.abs(y).max() + 1e-9
    m = N(.09); s = band(white(m, (seed, 's')), 250, bright * (.5 + vel)) * np.exp(-T(m) / .009); w = np.zeros(m, np.float32); w[:k] = 1; bd = modal(w * white(m, (seed, 'b')), [body_[0], body_[0] * 1.46, body_[1], body_[1] * 1.7], [.12, .1, .07, .05], [1, .7, .8, .5]); y[:m] += s * stick * 1.6 + bd / (np.abs(bd).max() + 1e-9) * stick * .5
    return norm(sat(y, 1.15), .95) * (.2 + .8 * vel)
def dagu(vel=.8, seed=0): y = eq(drum(62 + seed % 3, vel, 1.15, .30, .38, (110, 260), .05, 2600, seed), ('ls', 80, 2)); y = pad(y, N(2.4)); return norm(y + samp('taiko', 43 + seed % 3, vel, 2.4) * .55 * vel + samp('bassdrum', 40, vel, 2.4) * .25 * vel, .95) * (.2 + .8 * vel)  # 大鼓
def tanggu(vel=.8, seed=0, f=138): return drum(f * (1 + .004 * (seed % 5)), vel, .5, .20, .6, (240, 560), .03, 5000, seed)  # 堂鼓
def rim(vel=.8, seed=0): return norm(drum(420, vel, .06, .05, .9, (780, 1650), .01, 6500, seed), .8) * vel  # 鼓边
def bangu(vel=.8, seed=0):
    n = N(.16); x = np.zeros(n, np.float32); x[:N(.0008)] = 1; r = rng(('bg', seed)); y = modal(x, np.array([910, 1420, 1985, 2700, 3560, 4800]) * (1 + r.normal(0, .006, 6)), [.07, .06, .045, .035, .03, .02], [1, .9, .6, .5, .35, .2], 1 + .06 * np.exp(-T(n) / .006)); y = y / np.abs(y).max() + pad(band(white(N(.03), seed), 1200, 9000) * np.exp(-T(N(.03)) / .003), n) * .9; return norm(y, .9) * vel  # 板鼓：干、脆、极短
def ban(vel=.8, seed=0):
    n = N(.12); x = np.zeros(n, np.float32); x[0] = 1; x[N(.004)] = .7; y = modal(x, [1180, 1870, 2650, 3900, 5600], [.045, .04, .03, .025, .015], [1, .8, .7, .4, .25]); return norm(y, .85) * vel  # 拍板/木鱼
def _plate(n, lo, hi, m, t60_, tilt, seed, vel, glide=None, build=0., strike=.8):
    """薄板类（锣钹）：上百个非谐模态；大力时能量从低频向高频“涌”上去（build 秒）"""
    r = rng(('pl', seed)); f = np.sort(np.where(r.random(m) < .45, np.exp(r.uniform(np.log(lo), np.log(hi), m)), r.uniform(lo, hi, m))); a = db(tilt * np.log2(f / lo)) * r.uniform(.3, 1., m) * r.choice([-1, 1], m); tt = t60_ * (lo * 2 / (f + lo)) ** .42 * r.uniform(.7, 1.3, m); x = np.zeros(n, np.float32); x[0] = 1; t = T(n); g = np.ones(n) if glide is None else glide
    y = np.zeros(n, np.float32); B = [(f < 900), (f >= 900) & (f < 3500), f >= 3500]
    for j, b in enumerate(B):
        if b.any(): z = modal(x, f[b], tt[b], a[b], g); y += z * (1 - np.exp(-t / (build * (.15 + j * .55)))) if build else z
    s = pad(band(white(N(.06), (seed, 'k')), lo * 1.5, 12000) * np.exp(-T(N(.06)) / .008), n); return y / (np.abs(y).max() + 1e-9) + s * strike * vel * .5
def daluo(vel=.8, seed=0, f=292, dur=2.6):
    """京剧大锣：低音成分明确，敲后音高急速下滑，尾音“匡——”"""
    n = N(dur); t = T(n); g = 1 + (.035 + .115 * vel) * np.exp(-t / .16); r = rng(('dl', seed)); fr = f * np.array([1, 1.48, 1.93, 2.41, 2.98, 3.52, 4.3, 5.1, 6.2, 7.4, 8.9]) * (1 + r.normal(0, .004, 11)); x = np.zeros(n, np.float32); k = N(.0008); x[:k] = np.hanning(k) * 2 / k
    y = modal(x, fr, 1.5 * (fr / f) ** -.55, np.array([1, .75, .8, .5, .55, .35, .3, .22, .16, .1, .07]) * vel ** (np.arange(11) * .12), g); y /= np.abs(y).max(); z = _plate(n, f * 1.6, 10500, 260, 1.0, -.9, ('dl', seed), vel, g, .03); c = eq(samp('kit', 57, vel, dur, .62), ('hp', 500)) * np.exp(-t / .45); return norm(y * .7 + z * (.4 + .5 * vel) + c * .28 * vel, .95) * (.25 + .75 * vel)
def xiaoluo(vel=.8, seed=0, f=760, dur=1.1):
    """小锣：敲后音高上扬，“台”"""
    n = N(dur); t = T(n); g = 1 + .13 * (1 - np.exp(-t / .07)) * (.4 + .6 * vel) ; r = rng(('xl', seed)); fr = f * np.array([1, 1.52, 2.09, 2.71, 3.4, 4.3, 5.6, 7.1]); x = np.zeros(n, np.float32); k = N(.0005); x[:k] = np.hanning(k) * 2 / k; y = modal(x, fr, .62 * (fr / f) ** -.6, [1, .55, .6, .35, .3, .2, .12, .08], g); y /= np.abs(y).max(); return norm(y + _plate(n, 1500, 10000, 90, .35, -.5, ('xl', seed), vel, g) * .42, .9) * (.25 + .75 * vel)
def naobo(vel=.8, seed=0, choke=None, size=1.):
    """铙钹：密集高频，“才”；choke 秒后闷住"""
    n = N(1.7 if not choke else choke + .12); y = _plate(n, 330 / size, 15000, 320, 1.1 * size, .5, ('nb', seed), vel, build=.012, strike=1.2) + samp('kit', (57, 59, 55, 57)[seed % 4], vel, n / SR, (1.08, 1.0, .8, 1.16)[seed % 4] / size) * .9; y = eq(y, ('hp', 260), ('peak', 900, 3, .8))
    if choke: t = T(n); y = y * np.where(t < choke, 1, np.exp(-(t - choke) / .02))
    return norm(y, .85) * (.25 + .75 * vel)
def tamtam(vel=.8, seed=0, dur=7.):
    """大抄锣：先低沉，再涌起一片金属的海"""
    n = N(dur); t = T(n); g = 1 + .03 * vel * np.exp(-t / .5); y = _plate(n, 58, 12000, 420, 7.5, -.9, ('tt', seed), vel, g, .30 - .12 * vel, .25); c = samp('kit', 57, vel, dur, .36) * (1 - np.exp(-t / .22)); y = y + eq(c, ('hp', 300)) * .7 * vel; return norm(eq(y, ('hp', 40)), .95) * (.25 + .75 * vel)
SYL = {'仓': [('daluo', 1, 0), ('naobo', .75, .15), ('xiaoluo', .5, -.25)], '匡': [('daluo', .8, 0), ('naobo', .5, .15)], '才': [('naobo', .8, .15)], '七': [('naobo', .45, .15), ('tanggu', .25, 0)], '台': [('xiaoluo', .85, -.25)], '令': [('xiaoluo', .45, -.25)], '大': [('bangu', .9, .08)], '八': [('bangu', .7, .08)], '多': [('bangu', .5, .08)], '咚': [('tanggu', .85, 0)], '隆': [('tanggu', .5, 0)], '嘣': [('dagu', 1, 0)], '扎': [('ban', .8, .1)]}
_hc = {}
def hit(name, vel, i=0, **k):
    key = (name, round(vel, 1), i % 4, tuple(k.items())); 
    if key not in _hc: _hc[key] = globals()[name](vel=max(.1, min(1, round(vel, 1))), seed=i % 4, **k)
    return _hc[key]
def luogu(s, bpm=120, acc=None, vel=.85, seed=0, tail=2.5):
    """锣鼓经。"大:.5 八:.5 台 仓:2 …"，(大仓) 同时敲。acc=(起始bpm, 终止bpm) 渐快。返回 (立体声, 每击时间)"""
    toks = [re.match(r'(\(?[^\s:]+\)?)(?::([\d.]+))?$', x).groups() for x in s.replace('|', ' ').split()]; r = rng(('lg', seed)); t = 0.; ev = []; tot = len(toks)
    for i, (c, d) in enumerate(toks):
        b = 60 / (bpm if not acc else acc[0] * (acc[1] / acc[0]) ** (i / max(1, tot - 1))); 
        for ch in c.strip('()'):
            if ch in SYL: ev.append((t + r.normal(0, .004), ch, r.uniform(.9, 1.06)))
        t += float(d or 1) * b
    buf = np.zeros((N(t + tail), 2), np.float32)
    for i, (tt, ch, a) in enumerate(ev):
        nxt = min([e[0] for e in ev if e[0] > tt + .02], default=9)
        for nm, v, pn in SYL[ch]:
            y = hit(nm, min(1, v * vel * a), i); 
            if nm in ('naobo', 'daluo') and nxt - tt < .45: y = fade(y[:N(max(.09, (nxt - tt) * (1.05 if nm == 'naobo' else 1.8)))], .0005, .05)  # 快锣要闷住
            place(buf, st(y, pn), max(0, tt), .8 if nm != 'bangu' else .55)
    return buf, [e[0] for e in ev]
JIJIFENG = ' '.join(['匡:.5 七:.5 台:.5 七:.5'] * 8) + ' 仓:2'         # 急急风：由慢渐快，最后一锣收住
SIJITOU = '多:.25 多:.25 大:.5 台:1 | 仓:2 | 仓:1 才:1 | 台:.5 才:.5 仓:3'  # 四击头：亮相

# ———————————————————————————— 低频与铺底
def braam(m='D1', dur=4., vel=1., seed=0):
    """低铜咆哮：多把失谐铜管 + 随响度打开的滤波 + 次低音"""
    m = midi(m); n = N(dur + 1.2); t = T(n); e = np.minimum(1, t / .035) * np.exp(-np.maximum(t - dur * .25, 0) / (dur * .42)); o = np.zeros((n, 2), np.float32); r = rng(('br', seed))
    for k, (iv, g) in enumerate([(0, 1), (0, 1), (12, .8), (12, .7), (19, .45), (24, .35), (7, .3)]):
        f = mtof(m + iv + r.normal(0, .07) - .5 * np.exp(-t / .05)) * (1 + .002 * wobble(n, 5, (seed, k))); ph = np.cumsum(f) / SR; s = 2 * (ph % 1) - 1; s = svf(s.astype(np.float32), 90 + 2600 * vel * e ** 1.6 * (1 + .1 * wobble(n, 14, (seed, k, 1))), .9); place(o, st(s * e, r.uniform(-.8, .8)), 0, g)
    o = sat(o * .55, 1.8) + st((np.sin(2 * np.pi * np.cumsum(np.full(n, float(mtof(m)) if m > 24 else float(mtof(m + 12)))) / SR) * e * .5).astype(np.float32)); return norm(fade(eq(o, ('hp', 28), ('lp', 7500)), 0, .5), .95) * (.3 + .7 * vel)
def pad_(ms, dur, vel=.5, seed=0, bright=1., att=2.2, rel=3., shimmer=.35):
    """空灵铺底：带通噪声弦 + 失谐正弦群 + 高八度微光，缓慢呼吸"""
    n = N(dur + rel); t = T(n); o = np.zeros((n, 2), np.float32); r = rng(('pad', seed)); e = np.clip(t / att, 0, 1) ** 1.4 * np.clip((dur + rel - t) / rel, 0, 1) ** 1.6; nz = pink(n, ('p', seed), -2)
    for m in [midi(x) for x in ms]:
        f = float(mtof(m))
        for j in range(4): d = r.normal(0, .05); pn = r.uniform(-.9, .9); ff = np.full(n, f * 2 ** (d / 12)) * (1 + .0015 * wobble(n, .7, (seed, m, j))); s = addsyn(ff, np.array([1, .32 * bright, .14 * bright, .07 * bright, .03 * bright])[:, None] * np.ones((5, n // 1024 + 2)), 1024, seed=int(r.integers(1 << 30))); place(o, st(s * (.75 + .25 * wobble(n, .25, (seed, m, j, 2))) * .12, pn), 0)
        place(o, st(svf(nz, f, 40., 'bp') * .5 + svf(nz, f * 2, 50., 'bp') * .3 * bright, r.uniform(-.5, .5)), 0)
        if shimmer: s = np.sin(2 * np.pi * f * 4 * 1.001 * t) * np.maximum(0, wobble(n, .5, (seed, m, 9))) * .03; place(o, st(s.astype(np.float32), r.uniform(-1, 1)), 0, shimmer * 2)
    return norm(o * e[:, None], .5 * (.4 + vel))
def drone(m='D1', dur=10., vel=.6, seed=0, move=.3):
    """星空低鸣：基音与五度泛音缓缓此消彼长"""
    m = midi(m); n = N(dur); o = np.zeros((n, 2), np.float32); r = rng(('dr', seed)); nz = pink(n, ('dn', seed), -5, 2)
    for k in range(1, 13): f = float(mtof(m)) * k * (1 + r.normal(0, .0012)); s = np.sin(2 * np.pi * f * T(n) + 2 * wobble(n, .3, (seed, k))) * np.maximum(0, .55 + .6 * wobble(n, move, (seed, k, 1))) / k ** .95; place(o, st(s.astype(np.float32), r.uniform(-.7, .7) * (k > 2)), 0, .3)
    return norm(fade(o + eq(nz, ('lp', 160)) * .5, 1.5, 2.), .6 * (.4 + vel))

# ———————————————————————————— 管弦乐：直接调用 fluidsynth 库，一件乐器一条轨
PROG = {'violins': (21, 49), 'violins2': (26, 49), 'violas': (31, 49), 'celli': (41, 49), 'basses': (51, 49), 'violins_fast': (21, 48), 'celli_fast': (41, 48), 'violas_fast': (31, 48), 'basses_fast': (51, 48), 'trem': (21, 44), 'violas_trem': (31, 44), 'celli_trem': (41, 44), 'basses_trem': (51, 44), 'pizz': (20, 45), 'celli_pizz': (40, 45), 'basses_pizz': (50, 45),
        'violin': (17, 40), 'cello': (17, 42), 'horns': (17, 60), 'trumpet': (17, 56), 'trombone': (17, 57), 'tuba': (17, 58), 'brass': (17, 61), 'flute': (17, 73), 'oboe': (17, 68), 'clarinet': (17, 71), 'bassoon': (17, 70), 'piccolo': (17, 72), 'harp': (0, 46), 'celesta': (0, 8), 'glock': (0, 9), 'timpani': (0, 47), 'choir': (17, 52), 'oohs': (17, 53), 'tubular': (0, 14), 'bassdrum': (8, 116), 'taiko': (0, 116), 'piano': (0, 0), 'dulcimer': (0, 15), 'shenai': (17, 111), 'halo': (17, 94), 'kit': (128, 48)}
class Orch:
    _i = None
    def __init__(s, font='/usr/share/sounds/sf3/MuseScore_General_Full.sf3'):
        L = s.L = C.CDLL('libfluidsynth.so.3'); v = C.c_void_p; L.new_fluid_settings.restype = L.new_fluid_synth.restype = v; s.st = v(L.new_fluid_settings()); S = lambda k, x: L.fluid_settings_setnum(s.st, k, C.c_double(x)) if isinstance(x, float) else L.fluid_settings_setint(s.st, k, C.c_int(x))
        S(b'synth.sample-rate', float(SR)); S(b'synth.dynamic-sample-loading', 1); S(b'synth.reverb.active', 0); S(b'synth.chorus.active', 0); S(b'synth.gain', .6); S(b'synth.polyphony', 400); s.y = v(L.new_fluid_synth(s.st)); s.sf = L.fluid_synth_sfload(s.y, font.encode(), 1); L.fluid_synth_set_interp_method(s.y, -1, 7)
    @classmethod
    def get(cls): cls._i = cls._i or cls(); return cls._i
    def part(s, prog, notes, length=None, dyn=None, pan=0., seed=0, human=.012, legato=1.03, gain=1.):
        """notes: [{t,d,m,v}]；dyn=[(秒, 0..1)] 连续力度（弦乐铜管走 CC2/CC11，和真演奏一样边拉边推）"""
        L = s.L; y = s.y; L.fluid_synth_system_reset(y); b, p = PROG[prog] if isinstance(prog, str) else prog; ch = 9 if b == 128 else 0; L.fluid_synth_program_select(y, ch, s.sf, b, p); r = rng((str(prog), seed)); ev = []
        ln = length or max(n['t'] + n['d'] for n in notes) + 2.5; cc = lambda c, x: L.fluid_synth_cc(y, ch, c, int(np.clip(x, 0, 127)))
        for n in notes:
            t = max(0, n['t'] + r.normal(0, human)); v = int(np.clip((n.get('v', .7) * (1 + r.normal(0, .05))) * 127, 1, 127)); m = int(round(midi(n['m']))); d = n['d'] * (.5 if '.' in n.get('fl', '') else legato); ev += [(t, 1, m, v), (t + d, 0, m, 0)]
        ev.sort(key=lambda e: (e[0], e[1])); D_ = np.array(dyn if dyn else [(0, .7), (ln, .7)], float); q = 256; total = N(ln); out = np.zeros((total, 2), np.float32); i = 0; k = 0
        cc(7, 110); cc(10, 64 + 50 * pan)
        while i < total:
            t = i / SR; x = float(np.interp(t, D_[:, 0], D_[:, 1])) * (1 + .025 * np.sin(t * 2.1 + seed)); cc(2, 127 * x); cc(11, 60 + 67 * min(1, x)) 
            while k < len(ev) and ev[k][0] <= t + q / SR: (L.fluid_synth_noteon(y, ch, ev[k][2], ev[k][3]) if ev[k][1] else L.fluid_synth_noteoff(y, ch, ev[k][2])); k += 1
            m = min(q, total - i); a = np.zeros(m * 2, np.float32); pt = a.ctypes.data; L.fluid_synth_write_float(y, m, C.c_void_p(pt), 0, 2, C.c_void_p(pt), 1, 2); out[i:i + m] = a.reshape(-1, 2); i += m
        L.fluid_synth_all_sounds_off(y, ch); a = np.zeros(8192, np.float32); pt = a.ctypes.data   # 合成器只有一台：上一件乐器的余音要在这里放完，否则会漏进下一轨的开头
        for _ in range(25):
            L.fluid_synth_write_float(y, 4096, C.c_void_p(pt), 0, 2, C.c_void_p(pt), 1, 2)
            if np.abs(a).max() < 1e-7: break
        return out * gain
def orch(prog, notes, **k): return Orch.get().part(prog, notes, **k)
def chords(s, bpm, t0=0., v=.7):
    """'D3,A3,F#4:4 …' → 音符列表；- 休止"""
    o, t = [], t0
    for tok in s.replace('|', ' ').split():
        a, d = (tok.split(':') + ['1'])[:2]; d = float(d) * 60 / bpm
        if a != '-': o += [dict(t=t, d=d, m=midi(x), v=v, fl='') for x in a.split(',')]
        t += d
    return o
