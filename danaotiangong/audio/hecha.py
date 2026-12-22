"""配乐核查：谁也不能用耳朵听，所以把“听”拆成能量的东西，一次查完。先跑 score.py，再跑它。
用法: python -I hecha.py timeline.json [--png] [--all]
  落点：每条登记过的落点，合成出来的起音差多少毫秒（只列超过 ±40 的与「估」的；--all 全列）
  静默：总谱点名的骤停，切断 40 毫秒之后剩多少（按进混音台的增益把全部配乐叠起来量，量的是真会听到的）
  无乐：总谱写“无”的镜头里，配乐漏进去多少
  两个音：从叠好的配乐里追旋律，看「5, 1」（A→D，后一个站得住）落在哪儿；不该落的地方列出最后几个音
  让话：台词那几秒，配乐 1–4kHz 比同一条不说话的时候低多少
  WORK/score/xiangdu.png：全片响度曲线（400 毫秒细线、3 秒粗线，带镜号）
"""
import sys, os, json, types
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import score as S
from dsp import *
NAMES = 'C C# D D# E F F# G G# A A# B'.split(); nm = lambda m: f'{NAMES[int(m) % 12]}{int(m) // 12 - 1}'
rms = lambda z: todb(np.sqrt((np.asarray(z, float) ** 2).mean()) + 1e-10) if len(z) else -200.
WU = '0-1 5-3 5-9 6-2 6-3 6-4 6-5 7-2 7-3 7-5 7-6 8-2 8-3'.split()      # 总谱写“无”、且里头一声配乐都不该有的（5-9 只有后半的和弦，8-3 只有末尾接着磬长出来的那根弦，单独说明）
def when(TL, shot, key):
    q = [q['abs'] for q in TL['cues'] if q['s'] == shot and key in f"{q.get('music', '')} {q.get('note', '')} {q.get('sfx', '')}"]; return q[0] if q else None
def melody(x, t0, t1, lo=57, hi=93):
    """谐波叠加求每一帧最突出的音，再并成音符：[(秒, 长, MIDI)]。合奏里只当线索看，独奏处很准"""
    y = x[N(t0):N(t1)].mean(1); w, h = 4096, N(.02); 
    if len(y) < w or np.abs(y).max() < 1e-5: return []
    F = np.lib.stride_tricks.sliding_window_view(np.pad(y, (w // 2, w // 2)), w)[::h] * np.hanning(w); A = np.abs(np.fft.rfft(F, 16384, axis=1)); fr = np.fft.rfftfreq(16384, 1 / SR); ms = np.arange(lo, hi + 1, .5); sal = np.zeros((len(A), len(ms)))
    for k, g in enumerate((1., .8, .6, .45, .3)):
        f = mtof(ms) * (k + 1); i = np.clip(np.searchsorted(fr, f), 1, len(fr) - 2); sal += g * np.sqrt(np.maximum(np.maximum(A[:, i - 1], A[:, i]), A[:, i + 1]))
    e = np.sqrt((F ** 2).mean(1)); v = e > max(1e-4, e.max() * .03); m = np.round(ms[sal.argmax(1)] - .01).astype(int); o = []; i = 0
    while i < len(m):
        j = i
        while j < len(m) and v[j] and abs(m[j] - m[i]) < 1: j += 1
        if v[i] and (j - i) * .02 >= .08: o.append((round(t0 + i * .02, 2), round((j - i) * .02, 2), int(m[i])))
        i = max(j, i + 1)
    return o
def chroma(z):
    F = np.abs(np.fft.rfft(z.mean(1) * np.hanning(len(z)), 1 << 17)); fr = np.fft.rfftfreq(1 << 17, 1 / SR); o = np.zeros(12); i = (fr > 60) & (fr < 1500); np.add.at(o, np.round(69 + 12 * np.log2(fr[i] / 440)).astype(int) % 12, F[i] ** 2); return o
if __name__ == '__main__':
    a = sys.argv[1:]; TL = json.load(open(a[0], encoding='utf8')); sh = TL['shots']; q = json.load(open(WORK + '/score/music.json', encoding='utf8')); n = N(TL['total']); mix = np.zeros((n, 2), np.float32); each = {}; bad = tot = 0
    print('———— 落点')
    for m in q:
        y, _ = sf.read(m['src'], dtype='float32'); j = json.load(open(m['src'][:-4] + '.json', encoding='utf8')); each[m['name']] = (m, y); place(mix, y * db(m.get('gain', 0)), m['t'])
        c = types.SimpleNamespace(marks=[(*k, False)[:3] for k in j['marks']], stops=j['stops'], own=j.get('own', []), guess=j.get('guess', [])); r = S.check(c, y); tot += sum('落点' in x and '不判' not in x for x in r); bad += sum('←' in x for x in r)
        for x in r:
            if '--all' in a or '←' in x or '估' in x: print(f"  {m['name']:<5}{x.strip()}")
    print(f'  共 {tot} 个落点，对不上的（含没收净的）{bad} 处')
    print('———— 骤停之后（全部配乐叠起来，切断后 40–340 毫秒的峰值 dBFS；要低于 −70）')
    for shot, key, what in (('3-1', '戛然而止', '地砖顶开'), ('4-4', '屏住', '屏住'), ('4-5', '全体停在半空', '停在半空'), ('5-1', '骤停', '开口前'), ('5-7', '抱住的一瞬', '抱住'), ('5-11', '骤收', '急停'), ('6-1', '停', '手停'), ('6-9', '一起停', '嗒'), ('8-7', '手停', '手停')):
        t = when(TL, shot, key) or when(TL, shot, '停')
        if t is None: print(f'  {shot} {what}：找不到声音点'); continue
        z = mix[N(t + .04):N(t + (.2 if shot == '6-9' else .34))]; p = float(todb(np.abs(z).max())); b = rms(mix[N(t - .4):N(t)]); print(f"  {shot} {what} {t:.2f}s　之前 {b:.0f} dB → 之后 {p:.0f} dBFS{'' if p < -70 else '　←没收净'}")
    e = max((m['t'] + len(y) / SR for m, y in each.values()), default=0); k = when(TL, '8-8', '噗'); z = mix[N(k + .9):]; print(f"  8-8 切黑（噗之后 0.9 秒到片尾）　{todb(np.abs(z).max()):.0f} dBFS；噗之前半秒 {todb(np.abs(mix[N(k - .5):N(k)]).max()):.0f} dBFS")
    print('———— 写着“无”的镜头里漏进来的配乐（最响的 0.4 秒，dB）')
    for s in WU:
        z = mix[N(sh[s]['t']):N(sh[s]['end'])]; w = N(.4); v = [(rms(z[i:i + w]), i / SR) for i in range(0, len(z) - w + 1, w // 2)]; p, at = max(v); last = max([t for r, t in v if r > -60], default=0); first = min([t for r, t in v if r > -60], default=0); print(f"  {s}　{'干净' if p < -70 else f'{p:.0f} dB @{at:.1f}s（高于 −60 的一段 {first:.1f}–{last + .4:.1f}s）'}")
    print('———— 两个音')
    for s, t0, t1 in [(s, sh[s]['t'], sh[s]['end'] + .3) for s in ('0-4', '3-5', '4-2', '4-3', '8-7')]:
        mel = [x for x in melody(mix, t0, t1)]; hit = [f"{nm(x[2])}@{x[0] - t0:.2f}→{nm(y[2])}@{y[0] - t0:.2f}" for x, y in zip(mel, mel[1:]) if x[2] % 12 == 9 and y[2] - x[2] == 5 and y[1] > .25]; print(f"  该有 {s}　末五音 {' '.join(f'{nm(m)}({d:.2f})' for _, d, m in mel[-5:])}　A→D：{hit or '没追到'}")
    for s, z in (('4-4', 0), ('6-1', 0), ('7-7', 1.), ('8-1', 0), ('8-4', 0)):
        t0 = sh[s]['t']; mel = melody(mix, t0, sh[s]['end'] + z); hit = [f"{nm(x[2])}@{x[0] - t0:.2f}→{nm(y[2])}@{y[0] - t0:.2f}({y[1]:.2f})" for x, y in zip(mel, mel[1:]) if x[2] % 12 == 9 and y[2] - x[2] == 5 and y[1] > .25]; print(f"  不该落 {s}　末六音 {' '.join(f'{nm(m)}@{t - t0:.2f}({d:.2f})' for t, d, m in mel[-6:])}　站住的 A→D：{hit or '无'}")
    print('———— 接缝（相邻两条：中间空几秒／叠几秒，前一条最后 1.2 秒与后一条头 1.2 秒最响的三个音级）')
    PC = lambda z: ' '.join(NAMES[i] for i in np.argsort(-chroma(z))[:3]); act = {}
    for k, (m, y) in each.items(): w = N(.05); e = np.array([rms(y[i:i + w]) for i in range(0, len(y) - w, w)]) + m.get('gain', 0); i = np.flatnonzero(e > -50); act[k] = (i[0] * .05, i[-1] * .05 + .05) if len(i) else (0, 0)
    ks = sorted(each, key=lambda k: each[k][0]['t'])
    for u, v in zip(ks, ks[1:]):
        (mu, yu), (mv_, yv) = each[u], each[v]; g = mv_['t'] + act[v][0] - mu['t'] - act[u][1]
        if g < 2.5: ua, va = act[u][1], act[v][0]; print(f"  {u}→{v}　{'空' if g > 0 else '叠'} {abs(g):.2f}s　[{PC(yu[N(max(0, ua - 1.2)):N(ua)])}] → [{PC(yv[N(va):N(va + 1.2)])}]　响度差 {rms(yv[N(va):N(va + 1.2)]) + mv_.get('gain', 0) - rms(yu[N(max(0, ua - 1.2)):N(ua)]) - mu.get('gain', 0):+.0f} dB")
    print('———— 台词处让开（配乐 1–4kHz，说话时 − 同一条不说话时，dB；整体同理）')
    bp = band(mix, 1000, 4000); sp = np.zeros(n, bool); [sp.__setitem__(slice(N(l['t']), N(l['end'])), True) for s in sh.values() for l in s['lines']]
    o = []
    for name, (m, y) in each.items():
        i, j = N(m['t']), min(n, N(m['t']) + len(y)); g = np.abs(mix[i:j]).max(1) > 1e-4; u, v = sp[i:j] & g, ~sp[i:j] & g
        if u.sum() > N(.4) and v.sum() > N(.4): o.append(f"{name} {rms(bp[i:j][u]) - rms(bp[i:j][v]):+.0f}/{rms(mix[i:j][u]) - rms(mix[i:j][v]):+.0f}（{rms(bp[i:j][u]):.0f}）")
    print('  ' + '　'.join(o)); print('  格式：1–4kHz 差/整体差（说话时 1–4kHz 的绝对电平）。混音时还会再闪避一层')
    import pyloudnorm as pyln
    k = eq(mix, ('hs', 1500, 4.), ('hp', 38, .5)); p = (k ** 2).sum(1); cs = np.r_[0, np.cumsum(p.astype(np.float64))]; L = lambda w: np.array([-.691 + 10 * np.log10((cs[min(n, i + N(w / 2))] - cs[max(0, i - N(w / 2))]) / N(w) + 1e-10) for i in range(0, n, N(.1))]); fast, slow = L(.4), L(3.)
    print('———— 各镜配乐响度（LUFS，三档：≤−30 凑近，−30…−20 说话，≥−17 往后靠）'); row = []
    for s in TL['order']: i, j = int(sh[s]['t'] * 10), int(sh[s]['end'] * 10); e_ = 10 * np.log10(np.mean(10 ** (fast[i:j] / 10))); row.append(f"{s} {'—' if e_ < -60 else f'{e_:.0f}'}／峰{fast[i:j].max():.0f}" if e_ > -60 else f'{s} —')
    [print('  ' + '　'.join(row[i:i + 8])) for i in range(0, len(row), 8)]; print(f'  全片配乐整体 {lufs(mix):.1f} LUFS　真峰值 {truepeak(mix[:N(120)]):.1f} …')
    low_ = eq(mix, ('lp', 100), ('lp', 100)); print(f'  100Hz 以下左右差：{rms(low_[:, 0]) - rms(low_[:, 1]):+.1f} dB')
    if '--png' in a:
        from PIL import Image, ImageDraw, ImageFont
        W, Hh, R_ = 2200, 330, 3; im = Image.new('RGB', (W, Hh * R_), (12, 12, 18)); d = ImageDraw.Draw(im); ft = ImageFont.truetype(FONT, 13) if FONT else None; per = TL['total'] / R_; Y = lambda r, v: r * Hh + 24 + (Hh - 54) * (1 - (np.clip(v, -60, -6) + 60) / 54)
        for r in range(R_):
            X = lambda t: 40 + (t - r * per) / per * (W - 50)
            for v in (-50, -40, -30, -20, -10): d.line([(40, Y(r, v)), (W - 10, Y(r, v))], fill=(44, 46, 58)); d.text((8, Y(r, v) - 8), str(v), fill=(150, 150, 160), font=ft)
            for s in TL['order']:
                t = sh[s]['t']
                if r * per - 1e-6 <= t < (r + 1) * per: d.line([(X(t), r * Hh + 20), (X(t), (r + 1) * Hh - 28)], fill=(60, 62, 80)); d.text((X(t) + 2, (r + 1) * Hh - 26), s, fill=(200, 196, 180), font=ft)
                for l in sh[s]['lines']:
                    if r * per <= l['t'] < (r + 1) * per: d.rectangle([X(l['t']), (r + 1) * Hh - 34, X(l['end']), (r + 1) * Hh - 30], fill=(110, 150, 200))
            for m, _ in each.values():
                if r * per <= m['t'] < (r + 1) * per: d.text((X(m['t']) + 2, r * Hh + 4), m['name'], fill=(217, 164, 65), font=ft); d.line([(X(m['t']), r * Hh + 4), (X(m['t']), r * Hh + 22)], fill=(217, 164, 65))
            for c, wd, col in ((fast, 1, (120, 130, 150)), (slow, 3, (240, 180, 80))): i = [k for k in range(len(c)) if r * per <= k / 10 < (r + 1) * per]; d.line([(X(k / 10), Y(r, c[k])) for k in i], fill=col, width=wd)
        im.save(WORK + '/score/xiangdu.png'); print(f'  {WORK}/score/xiangdu.png（粗：3 秒；细：0.4 秒；蓝条：台词；黄字：配乐起点）')
