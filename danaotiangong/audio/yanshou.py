"""成品验收。谁也不能用耳朵听，所以把“好不好”拆成能量的几条，全部对着解码以后的成品 mp3 量（不是对着合成中途的分轨），两条轨按网页里那样直接相加。
用法: python -I yanshou.py 时间表.json 总表.json 成品目录 配音目录 [--png] [--asr] [--json 输出.json]
  总账：长度、码率、整体响度、响度范围、真峰值、直流、左右、混成单声道
  台词：每句比背景高几 LU（全频、1–4 kHz），--asr 再把每句从成品里切出来听写，与干声、与切掉 200 Hz 以下（手机小喇叭）各比一次
  静默：每个窗口里最响的一点，刨掉有意放行的
  落点：每镜一个最要紧的动作，成品里的起音（或收声）离声音点差多少
  咔嗒：波形上不该有的折角，刨掉跟声音起头重合的
"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dsp import *
# 每镜最要紧的一个动作：(说明里的词, 起|收[, 听哪条轨])。收 = 量声音什么时候断；渐起的、没有音头的动作不选
KEY = {'0-1': '光笑着抖', '0-2': '第一块', '0-3': '石磕', '0-4': '喷嚏炸开', '1-1': '捏：', '1-2': '没憋住', '1-3': '竹竿断', '2-1': '入水', '2-2': '落进手心', '2-3': '冠扣上', '2-4': '顶：', '3-1': '地砖顶开，', '3-2': '帽落', '3-3': '呼哨', '3-4': '一只官靴落地', '3-5': '咚：第一下',
       '4-1': '推开窗', '4-2': '吃桃节奏起', '4-3': '捏住', '4-4': '第一口', '4-5': '几十双筷子', '5-1': '战鼓骤停-', '5-2': '棍尖点中', '5-3': '躺平', '5-4': '抵住', '5-5': '雀变鱼', '5-6': '没憋住', '5-7': '一把搂住-', '5-8': '圆门合死', '5-9': '炉子炸了', '5-10': '第 1 层', '5-11': '说停就停',
       '6-1': '一颗珠子', '6-2': '飞线-', '6-3': '捏空', '6-4': '挪了挪脚', '6-5': '落回来', '6-6': '撞上穹顶', '6-7': '扎进冰环', '6-8': '殿门一层', '6-9': '坐上断枝', '7-2': '一声狗叫', '7-3': '第一声', '7-4': '咽了一口', '7-5': '按住脚', '7-6': '关门', '7-7': '一线橘红',
       '8-1': '第 1 颗核', '8-2': '灯笼落地', '8-3': '芽尖亮', '8-4': '入耳', '8-5': '光脚落地', '8-6': '捏拢', '8-7': '颠着小步', '8-8': '噗笑'}
rms = lambda z: float(todb(np.sqrt((np.asarray(z, np.float64) ** 2).mean()) + 1e-10)) if len(z) else -200.
def dec(p, ch): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ar', str(SR), '-ac', str(ch), '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, ch).copy()
def kw(x): return eq(x, ('hs', 1500, 4.), ('hp', 38, .5))
class Loud:
    """K 计权能量的累加和：任意一段的响度随取随有"""
    def __init__(s, x): p = kw(x) ** 2; p = p.sum(1) if p.ndim == 2 else 2 * p; s.n = len(p); s.c = np.r_[0, np.cumsum(p.astype(np.float64))]
    def __call__(s, a, b): i, j = max(0, min(s.n, N(a))), max(0, min(s.n, N(b))); return -.691 + 10 * np.log10((s.c[j] - s.c[i]) / max(1, j - i) + 1e-12)
    def curve(s, w, hop=.1): return np.array([s(t - w / 2, t + w / 2) for t in np.arange(0, s.n / SR, hop)])
def lra(L):
    """响度范围（EBU 3342）：3 秒窗，−70 绝对门限、−20 相对门限，10% 到 95%"""
    v = np.array([L(t, t + 3) for t in np.arange(0, L.n / SR - 3, .1)]); v = v[v > -70]; v = v[v > 10 * np.log10(np.mean(10 ** (v / 10))) - 20]; return float(np.percentile(v, 95) - np.percentile(v, 10))
def flux(m, a, b):
    """a..b 秒的起音强度，每 2.5 毫秒一格"""
    h = N(.0025); w = 512; y = m[max(0, N(a)):N(b)]; F = np.lib.stride_tricks.sliding_window_view(np.pad(y, (w // 2, w)), w)[::h] * np.hanning(w); S = np.log1p(300 * np.abs(np.fft.rfft(F, axis=1))[:, 1:]); return np.maximum(0, np.diff(S, axis=0, prepend=S[:1])).sum(1)
def onset(m, t):
    """离 t 最近的够强的音头 → (差几毫秒, 比平时强几倍)"""
    f = smooth(flux(m, t - .5, t + .5), .006 * 400 / SR); k0 = 200; med = np.median(f) + 1e-6; w = f[k0 - 48:k0 + 49]; pk = [i for i in range(1, len(w) - 1) if w[i] >= w[i - 1] and w[i] >= w[i + 1] and w[i] > max(1.6 * med, .3 * w.max())]
    if not pk: return None, float(w.max() / med)
    i = min(pk, key=lambda i: abs(i - 48)); return (i - 48) * 2.5, float(w[i] / med)
def matched(m, e, t):
    """埋在配乐里、看不出音头的那些：拿总表里这一声的原样（种子固定，每次都一模一样）去成品里找。
    → (落点差毫秒, 找得有多准：峰比底噪高几倍, 这一声占当时全部声音的几 dB)。落点 = 找到的位置 + 这一声自己的起音"""
    import sfx as X
    a = dict(e.get('args') or {}); a.pop('rv_', None); y = X.get(e['name'], a.pop('dur', e.get('dur')), a.pop('seed', e.get('seed', 0)), **a); y = y[N(e.get('from', 0)):][:N(e.get('dur') or 9)]; y = y.mean(1)
    k = N(.01); q = np.sqrt(np.convolve(y ** 2, np.ones(k) / k, 'same')); o = int(np.argmax(q[:N(1.)] > .35 * q[:N(1.)].max())); y = y[max(0, o - N(.02)):o + N(.35)]; o0 = max(0, o - N(.02)); pre = lambda z: np.diff(z, prepend=z[:1]); r = N(.15); i = N(e['t']) + o0; z = pre(m[max(0, i - r):i + r + len(y)]); y = pre(y); c = signal.fftconvolve(z, y[::-1], 'valid'); j = int(np.abs(c).argmax()); g = c[j] / (y ** 2).sum(); w = z[j:j + len(y)]
    return (i - r + j + (o - o0)) / SR * 1000 - t * 1000, float(np.abs(c[j]) / (np.sqrt((c ** 2).mean()) + 1e-12)), float(10 * np.log10(g * g * (y ** 2).sum() / ((w ** 2).sum() + 1e-12) + 1e-9))
def offset(m, t):
    """声音在 t 附近什么时候断：5 毫秒格子里，落差最大的那一处"""
    h = N(.005); y = m[N(t - .2):N(t + .3)]; e = np.array([rms(y[i:i + h]) for i in range(0, len(y) - h, h)]); d = np.array([e[max(0, i - 6):i].mean() - e[i:i + 6].mean() for i in range(6, len(e) - 6)]); i = int(d.argmax()); return (i + 6) * 5 - 200, float(d[i])
def corners(x):
    """波形折角：一个采样之内的跳变，比前后 6 毫秒的寻常变化大出很多倍"""
    d = np.abs(np.diff(x, 2)); l = np.sqrt(signal.fftconvolve(d ** 2, np.ones(N(.012)) / N(.012), 'same').clip(0)) + 1.5e-3; i = np.flatnonzero(d / l > 9.5); i = i[np.r_[True, np.diff(i) > N(.004)]] if len(i) else i; return i / SR, (d / l)[i] if len(i) else []
def main():
    a = [x for x in sys.argv[1:] if not x.startswith('--')]; TL, TB = json.load(open(a[0], encoding='utf8')), json.load(open(a[1], encoding='utf8')); D, V = a[2], a[3]; sh = TL['shots']; R = {}
    s, v = dec(D + '/score.mp3', 2), dec(D + '/voice.mp3', 1); L_ = (len(s) / SR, len(v) / SR); n = min(len(s), len(v)); s, v = s[:n], v[:n]; x = s + v; m = x.mean(1); LX, LS, LV = Loud(x), Loud(s), Loud(np.repeat(v, 2, 1)); at = lambda t: next((k for k in TL['order'] if sh[k]['t'] <= t < sh[k]['end']), '尾'); rel = lambda t: f'{at(t)}@{t - sh[at(t)]["t"]:.2f}' if at(t) in sh else f'{t:.2f}'
    kB = [os.path.getsize(f'{D}/{k}.mp3') for k in ('score', 'voice')]; mono = Loud(np.stack([m, m], 1)); li, lm = lufs(x), lufs(np.stack([m, m], 1))
    print(f"长度 score {L_[0]:.3f}　voice {L_[1]:.3f}　全片 {TL['total']}　大小 {kB[0] / 1e6:.2f}+{kB[1] / 1e6:.2f}={sum(kB) / 1e6:.2f} MB")
    print(f"相加后：{li:.1f} LUFS　响度范围 {lra(LX):.1f} LU　真峰值 {truepeak(x):.2f} dBTP（score 单放 {truepeak(s):.2f}，voice {truepeak(v):.2f}）　采样触顶 {int((np.abs(x) >= .999).sum())}")
    print(f"直流 左 {x[:, 0].mean():.1e} 右 {x[:, 1].mean():.1e}　左右响度差 {lufs(x[:, :1]) - lufs(x[:, 1:]):+.2f} LU　混成单声道 {lm - li:+.2f} LU")
    R['总'] = dict(lufs=round(li, 2), lra=round(lra(LX), 1), tp=round(truepeak(x), 2), mono=round(lm - li, 2))
    bad = []
    for t in np.arange(0, n / SR - 3, 1.):
        i, j = N(t), N(t + 3); 
        if LS(t, t + 3) > -40: bad.append((mono(t, t + 3) - LX(t, t + 3), LS(t, t + 3), Loud1(s[i:j, 0]) - Loud1(s[i:j, 1]), t))
    print('  单声道掉得最多的三秒：' + '　'.join(f'{rel(t)} {d:+.1f}（{l:.0f}）' for d, l, _, t in sorted(bad)[:6])); print('  左右最偏的三秒：' + '　'.join(f'{rel(t)} {b:+.1f}（{l:.0f}）' for d, l, b, t in sorted(bad, key=lambda q: -abs(q[2]))[:8]))
    # —— 各镜
    row = [f"{k} {LX(sh[k]['t'], sh[k]['end']):.0f}" for k in TL['order']]; print('各镜平均响度：'); [print('  ' + '　'.join(row[i:i + 14])) for i in range(0, len(row), 14)]
    # —— 静默
    print('静默（窗口里最响一点 dBFS；台词与放行的声音刨开）'); ln = [(l['t'] - .01, l['t'] + sf.info(f"{V}/{k}/{i}.wav").duration + .9) for k in TL['order'] for i, l in enumerate(sh[k]['lines'])]; R['静默'] = {}
    for h in TB['hush']:
        p, q = h['t'] + h.get('in', .04) + .012, h['end'] - .012; g = np.ones(N(q) - N(p), bool); let = []
        for u, w, nm in [(u, w, '台词') for u, w in ln] + [(e['t'] - .02, e['t'] + (e.get('dur') or 2.) + .25, e['name']) for e in TB['sfx'] if e.get('bare')]:
            if w > p and u < q: g[max(0, N(u) - N(p)):max(0, N(w) - N(p))] = False; let.append(nm)
        z = np.abs(s[N(p):N(q)]).max(1); pk = todb(z[g].max() + 1e-7) if g.any() else None; hh = todb(np.abs(x[N(p):N(q)]).max() + 1e-7); R['静默'][h['s'] + f"@{h['t'] - sh[h['s']]['t']:.2f}"] = None if pk is None else round(float(pk), 1)
        print(f"  {rel(h['t'])}　{q - p:.2f} 秒　{'全程有放行的声音' if pk is None else f'{pk:.0f}'}{'' if pk is None or pk < -60 else '　←漏'}　可查 {g.mean() * 100:.0f}%　含放行 {hh:.0f}　放行：{'、'.join(sorted(set(let))) or '无'}")
    # —— 咔嗒
    ev = np.sort(np.array([e['t'] for e in TB['sfx']] + [c['abs'] for c in TL['cues']])); hits = []
    for ch in (0, 1):
        for t, k in zip(*corners(x[:, ch])): hits.append((float(t), float(k)))
    hits = sorted({round(t, 2): (t, k) for t, k in hits}.values()); far = [(t, k) for t, k in hits if np.abs(ev - t).min() > .03]; print(f"折角 {len(hits)} 处，离任何声音起头 30 毫秒以上的 {len(far)} 处：" + '　'.join(f'{rel(t)}×{k:.0f}' for t, k in far[:40])); R['折角'] = [rel(t) for t, _ in far]
    # —— 落点
    print('落点（每镜一个最要紧的动作）'); R['落点'] = {}; ms = s.mean(1)
    for k in TL['order']:
        w = KEY.get(k); 
        if not w: continue
        off = w.endswith('-'); q = [c for c in TL['cues'] if c['s'] == k and w.rstrip('-') in ' '.join(str(c.get(u) or '') for u in ('note', 'sfx', 'music'))]
        if not q: print(f'  {k} 找不到「{w}」'); continue
        q = q[0]; t = q['abs']; how = ''
        if k == '6-2': t = next(h['t'] for h in TB['hush'] if h['s'] == k)      # 声音点只写了飞线从哪儿起；急刹那一刻由静默窗管
        d, r = (offset if off else onset)(ms, t)
        if not off and (d is None or abs(d) > 40):
            ee = [e for e in TB['sfx'] if e['s'] == k and not e.get('bed') and e.get('from_') == q.get('sfx') and abs(e['t'] - t) < .8]
            if ee: d, z, u = matched(ms, min(ee, key=lambda e: abs(e['t'] - t)), t); how = f'　（音头被盖着，按原样去找：准度 {z:.1f} 倍，占当时声音 {u:.0f} dB）'; r = z
        R['落点'][k] = (q.get('sfx') or q.get('music'), q['t'], d, round(r, 1)); print(f"  {k} {w.rstrip('-')} {q['t']:.2f}　{'断开' if off else '起音'} {'量不出' if d is None else f'{d:+.0f} 毫秒'}　{r:.1f}{how}{'' if d is not None and abs(d) <= 40 else '　←'}")
    # —— 台词
    B14 = Loud(band(s, 1000, 4000)); V14 = Loud(band(np.repeat(v, 2, 1), 1000, 4000)); R['台词'] = {}
    if '--asr' in sys.argv:
        from voice import asr, cer; h2 = eq(m, ('hp', 200), ('hp', 200)); res = lambda z: signal.resample_poly(z, 160, 441)
    for k in TL['order']:
        for i, l in enumerate(sh[k]['lines']):
            t, e = l['t'], l['end']; g = np.array([LV(u, u + .05) for u in np.arange(t, e, .05)]); ac = np.arange(t, e, .05)[g > g.max() - 22]; mean = lambda L: 10 * np.log10(np.mean([10 ** (L(u, u + .05) / 10) for u in ac])); worst = float(min(LV(u - .05, u + .15) - LS(u - .05, u + .15) for u in ac)); r = dict(人声=round(mean(LV), 1), 背景=round(mean(LS), 1), 余量=round(mean(LV) - mean(LS), 1), 余量1_4k=round(mean(V14) - mean(B14), 1))
            if '--asr' in sys.argv:
                y, _ = sf.read(f'{V}/{k}/{i}.wav', dtype='float32'); c = lambda z: z[N(max(0, t - .1)):N(e + .25)]
                for nm, z in (('干声', y), ('成品', m), ('小喇叭', h2), ('人声轨', v[:, 0])):      # 短句听写很挑裁口，每样都裁三种宽窄，取听得最好的一次，干声也一样，这样才公平
                    if nm == '人声轨' and r['成品'][1] <= r['干声'][1] + .02 and r['成品'][0] <= r['干声'][0] + .02: continue
                    q = [asr(res(np.pad(z, (N(p), N(w))) if nm == '干声' else z[N(max(0, t - .1 - p)):N(e + w)]).astype(np.float32), 16000) for p, w in ((0, .25), (.15, .4), (.02, .1))]; r[nm] = min((round(cer(l['text'], u), 3), round(cer(l['text'], u, True), 3), u) for u in q)
            R['台词'][f'{k}/{i}'] = r
    for id_, r in sorted(R['台词'].items(), key=lambda q: q[1]['余量']): print(f"  {id_:<7}人声 {r['人声']:6.1f}　背景 {r['背景']:6.1f}　余量 {r['余量']:5.1f}　1–4k {r['余量1_4k']:5.1f}" + (f"　字错 干{r['干声'][0]:.2f} 成{r['成品'][0]:.2f} 喇叭{r['小喇叭'][0]:.2f}　读音错 干{r['干声'][1]:.2f} 成{r['成品'][1]:.2f} 喇叭{r['小喇叭'][1]:.2f}{'　←' if r['成品'][1] > r['干声'][1] + .02 or r['成品'][0] > r['干声'][0] + .02 else ''}{'　喇叭←' if r['小喇叭'][1] > r['干声'][1] + .02 else ''}　{r['成品'][2]}{'　人声轨单放听成：' + r['人声轨'][2] if '人声轨' in r else ''}" if '成品' in r else ''))
    if '--png' in sys.argv: chart(TL, LX, LV, x, D)
    if '--json' in sys.argv: json.dump(R, open(sys.argv[sys.argv.index('--json') + 1], 'w', encoding='utf8'), ensure_ascii=False, indent=1)
def Loud1(z): return rms(eq(z, ('hs', 1500, 4.), ('hp', 38, .5)))
def chart(TL, LX, LV, x, D):
    """响度曲线（细 0.4 秒、粗 3 秒，蓝条台词，下方镜号）与全片频谱，各分四行"""
    from PIL import Image, ImageDraw, ImageFont
    ft = ImageFont.truetype(FONT, 13) if FONT else None; W, H, RW = 2200, 300, 4; per = TL['total'] / RW; sh = TL['shots']; fast, slow = LX.curve(.4, .05), LX.curve(3.); out = WORK + '/mix'; os.makedirs(out, exist_ok=True)
    im = Image.new('RGB', (W, H * RW), (14, 14, 20)); d = ImageDraw.Draw(im); X = lambda t, r: 44 + (t - r * per) / per * (W - 54); Y = lambda r, v: r * H + 12 + (H - 52) * (np.clip(v, -66, 0) / -66)
    def marks(d, r, top, bot):
        for s in TL['order']:
            t = sh[s]['t']
            if r * per - 1e-6 <= t < (r + 1) * per: d.line([(X(t, r), top), (X(t, r), bot)], fill=(74, 76, 96)); d.text((X(t, r) + 3, bot - 1), s, fill=(214, 208, 190), font=ft)
    for r in range(RW):
        for v in range(-60, 0, 10): d.line([(44, Y(r, v)), (W - 10, Y(r, v))], fill=(40, 42, 54)); d.text((8, Y(r, v) - 8), str(v), fill=(150, 150, 160), font=ft)
        marks(d, r, r * H + 12, (r + 1) * H - 24)
        for s in sh.values():
            for l in s['lines']:
                if r * per <= l['t'] < (r + 1) * per: d.rectangle([X(l['t'], r), (r + 1) * H - 34, X(l['end'], r), (r + 1) * H - 29], fill=(92, 150, 214))
        for c, st_, wd, col in ((fast, .05, 1, (128, 138, 160)), (slow, .1, 3, (240, 180, 80))): p = [(X(k * st_, r), Y(r, c[k])) for k in range(len(c)) if r * per <= k * st_ < (r + 1) * per]; d.line(p, fill=col, width=wd)
    im.save(out + '/响度.png'); im = Image.new('RGB', (W, H * RW), (8, 8, 14)); d = ImageDraw.Draw(im); from dsp import _cmap; m = x.mean(1); ref = None
    for r in range(RW):
        y = m[N(r * per):N((r + 1) * per)]; hop = max(1, len(y) // (W - 54)); f, t, S = signal.stft(y, SR, nperseg=4096, noverlap=4096 - hop // 2 if hop // 2 < 4096 else 0, nfft=4096); S = todb(np.abs(S) + 1e-9); ref = 0. if ref is None else ref; h_ = H - 36; fi = np.clip(np.interp(np.geomspace(18000, 30, h_), f, np.arange(len(f))), 0, len(f) - 1).round().astype(int); w_ = W - 54; b = np.linspace(0, S.shape[1], w_ + 1).astype(int); G = np.stack([S[fi][:, b[k]:max(b[k] + 1, b[k + 1])].max(1) for k in range(w_)], 1)
        im.paste(Image.fromarray(_cmap(np.clip(1 + (G + 20) / 80, 0, 1)).astype(np.uint8)), (44, r * H + 10))
        for q in (50, 100, 200, 500, 1000, 2000, 5000, 10000): yy = r * H + 10 + h_ * np.log(18000 / q) / np.log(18000 / 30); d.text((4, yy - 7), f'{q // 1000}k' if q >= 1000 else str(q), fill=(170, 170, 170), font=ft)
        marks(d, r, r * H + 10, (r + 1) * H - 24)
    im.save(out + '/频谱.png'); print(out + '/响度.png　' + out + '/频谱.png')
if __name__ == '__main__': main()
