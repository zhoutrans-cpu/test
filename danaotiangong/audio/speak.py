"""离线配音（定稿版）。用法: python -I speak.py 输出目录 [--only id,id] [--takes 6] [--json src/voice.json] [--list]

和 voice.py 的分工：voice.py 管变声、混响、听写校对；这里管“怎么念出来”。
整句一次合成（语气连贯），按音素时长精确切段，停顿由 carry.json 的 |秒| 指定；短句前后有垫话陪着念，切掉以后不留鬼音。
每句录若干条（换风格向量、语速、标点），按 读音 > 句尾走向 > 起伏 选一条。顺带写出逐帧口型 vis（字母见 kokoro.VIS）。
carry.json 里还可以写 take:[风格偏移, 语速倍率, 句末标点]（指定用哪一条，不再挑）、fit:秒（这句的说话时长定死：画面已经照旧时长排好，重录也不许挪）。
"""
import sys, os, json, re, time, hashlib, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import kokoro as K, zhuyin as Z, voice as V
from voice import SR, N, asr, cer, hz, merge, role, process, rubber, mouth, loud, limiter, f0c, clicks, save, lufs, truepeak, todb, eq, reverb, gain_ar, env_ar, fade, pad, signal
from dsp import resamp
HERE = os.path.dirname(os.path.abspath(__file__)); V.trim = lambda x, *a, **k: x  # 已经按音素切好，不许再裁
PAUSE = set(',.!?:;…—'); NOT = set(',.!?:;…—/ 12345')
UP = {'问', '惊'}  # 句尾该扬的情绪；其余句尾该落

def lines():
    """剧本 + direction.json(style) + carry.json(say, carry)"""
    o = subprocess.run(['node', HERE + '/lines.mjs', V.WORK + '/lines_speak.json'], check=True, capture_output=True); L = json.load(open(V.WORK + '/lines_speak.json', encoding='utf8')); C = json.load(open(HERE + '/carry.json', encoding='utf8'))
    for l in L: l.pop('say', None); l.update(C.get(l['id'], {}))
    return L

def head(y, t0, back=.16):
    """这句话的声音其实从哪儿开始。模型给的时长表常常比声音晚：「我」「压」「五」「请」这类软起头的字，表上还没轮到它，气已经出来一百毫秒了，
    照表切就把字头切掉一半，开口还带一声“嗒”。从表上的起点往回找：找到静下来的地方，或者（跟前文连着念的）找能量最低的那个谷"""
    h = K.SR // 200; lo = max(0, int((t0 - back) * K.SR)); e = np.array([np.sqrt((y[i:i + h] ** 2).mean() + 1e-12) for i in range(lo, int(t0 * K.SR), h)]); 
    if len(e) < 4: return t0
    e = np.convolve(np.pad(e, 1, 'edge'), np.ones(3) / 3, 'valid'); pk = np.sqrt((y[int(t0 * K.SR):int((t0 + .25) * K.SR)] ** 2).mean()) + 1e-9; i = len(e) - 1
    while i > 0 and e[i] > pk * .03: i -= 1
    return (lo + (i if i > 0 else int(np.argmin(e[:-6]))) * h) / K.SR
def record(parts, sid, speed, before, after, dstyle=0, end=None):
    """整句念一条 → [(该段 24k 声音, [(起, 止, 音素)…])…]。parts 是按停顿分好的各段"""
    if end: parts = parts[:-1] + [re.sub(r'[。！？…]*$', '', parts[-1]) + end]
    key = hashlib.md5(json.dumps([parts, sid, round(speed, 3), before, after, dstyle], ensure_ascii=False).encode()).hexdigest()[:16]; p = f'{V.WORK}/cache/k_{key}.npz'
    T = [K.tokens(before) if before else []] + [K.tokens(x) for x in parts] + [K.tokens(after) if after else []]; ph = [q for t in T for q in t]
    if os.path.exists(p): z = np.load(p); y, d = z['y'], z['d']
    else: y, d = K.run(ph, sid, speed, style=max(6, len(ph) + dstyle)); np.savez(p, y=y, d=d)
    t = np.concatenate([[0], np.cumsum(d)]) * K.HOP / K.SR; seg = [(float(t[i + 1]), float(t[i + 2]), q) for i, q in enumerate(ph)]; o = []; i = len(T[0])
    for tk in T[1:-1]:
        me = [(j, seg[j]) for j in range(i, i + len(tk)) if seg[j][2] not in NOT]; a, b = me[0][0], me[-1][0]; i += len(tk)
        while b + 1 < len(seg) and seg[b + 1][2] in '12345/ ': b += 1  # 声调标在韵母后面，算这个字的
        pre = seg[a - 1] if a else (0., seg[0][0], '。'); nxt = seg[b + 1] if b + 1 < len(seg) else (seg[b][1], len(y) / K.SR, '。')
        k0 = max(seg[a][0] - .07, pre[0] + .3 * (pre[1] - pre[0]) if pre[2] in PAUSE or not a else seg[a][0] - .012, 0.); k0 = k0 if i > len(T[0]) + len(tk) else min(k0, head(y, seg[a][0])); room = nxt[1] - nxt[0]
        k1 = min(seg[b][1] + (min(.16, .75 * room) if nxt[2] in PAUSE or b + 1 >= len(seg) else .015), len(y) / K.SR); x = y[int(k0 * K.SR):int(k1 * K.SR)].astype(np.float32).copy()
        x = tidy(x, seg[a][0] - k0, seg[b][1] - k0); o.append((x, [(q[0] - k0, q[1] - k0, q[2]) for _, q in me]))
    return o
def tidy(x, on, off):
    """头尾淡化；尾巴里若又冒出一截声音（下一个字的起头），从低谷处剪掉"""
    f = min(len(x) // 4, int(.01 * K.SR)); x[:f] *= np.linspace(0, 1, f); h = 120; i = int((off - .03) * K.SR) // h; e = np.convolve(np.sqrt(np.convolve(x ** 2, np.ones(240) / 240, 'same')[::h] + 1e-12), np.ones(3) / 3, 'same')
    tail = e[i:]; cut = len(x)
    if len(tail) > 6:
        k = int(np.argmin(tail[:max(4, len(tail))]))
        if tail[k:].max() > max(tail[k] * 2.5, e.max() * .02): cut = (i + k) * h
    x[cut:] = 0; g = min(cut // 3, int(.045 * K.SR)); x[cut - g:cut] *= np.linspace(1, 0, g) ** 1.4; return x

def slope(x):
    """句尾走向：最后 0.28 秒的音高斜率（半音/秒），正为扬"""
    f, m = f0c(x); i = np.nonzero(f > 0)[0]
    if len(i) < 8: return 0.
    j = i[i > i[-1] - 28]; return float(np.polyfit(j * .01, 12 * np.log2(f[j] / m), 1)[0]) if len(j) > 5 else 0.
def judge(S, parts, speed, up):
    x = np.concatenate([resamp(s[0], 24000) for s in S]); ref = ''.join(re.sub(r'\{[^}]*\}', '', p) for p in parts); h = ' '.join(asr(s[0]) for s in S); per, ch = cer(ref, h, True), cer(ref, h); f, m = f0c(x); v = f[f > 0]
    sd = 12 * float(np.std(np.log2(v / m))) if len(v) > 5 else 0.; sl = slope(x); ck = clicks(x); rate = len(hz(ref)) / max(.15, sum(s[1][-1][1] - s[1][0][0] for s in S))
    return dict(hyp=h, per=round(per, 3), cer=round(ch, 3), sd=round(sd, 2), slope=round(sl, 1), click=ck, rate=round(rate, 2), s=round(-10 * per - 1.5 * ch + .3 * min(sd, 5) - .5 * min(ck, 6) - .4 * max(0, rate - 6) + (.05 if up else -.03) * np.clip(sl, -20, 20), 3))

TAKES = [(0, 1., None), (14, 1., None), (30, .97, None), (-6, 1., None), (0, .93, None), (22, 1.05, None), (45, 1., None), (8, .97, '！'), (8, 1., '。'), (0, .88, None)]
def render(L, takes=6):
    who = L['who']; R = role(who); S = L.get('style') or {}; P = merge(R, S); sid = S.get('sid', R['sid']); before, after = L.get('carry') or ['', '']; raw = re.split(r'\|([\d.]+)\|', L.get('say') or L['text']); parts, gaps = raw[::2], [float(g) for g in raw[1::2]]
    up = S.get('emotion') in UP or L['text'].endswith('？') and '谁' not in L['text']; C = []
    T_ = [tuple(L['take'])] if L.get('take') else TAKES; takes = min(takes, len(T_))
    for i, (ds, q, end) in enumerate(T_):
        if i >= takes and min(c[1]['per'] for c in C) < .02: break
        if end and L['text'][-1] in '？…': continue
        try: Sg = record(parts, sid, P.get('speed', 1) * q, before, after, ds, end)
        except Exception as e: print('  这一条没录成', L['id'], ds, q, repr(e)[:160]); continue
        r = judge(Sg, parts, q, up); r['take'] = [ds, q, end]; C.append((r['s'], r, Sg))
    C.sort(key=lambda c: -c[0]); best = None
    for c in C[:3]:  # 变声之后再听一遍；听不清就换下一条
        z = finish(L, P, S, parts, gaps, c[1], c[2])
        if L.get('fit'):      # 说话时长定死：量出差多少，整句匀着快一点或慢一点，再念一遍；剩下的零头不到半帧，直接按定的算
            for _ in range(3):
                S = {**S, 'segs': [{**(g := (S.get('segs') or [{}] * len(parts))[j]), 'speed': g.get('speed', 1) * z[2]['speech'] / L['fit']} for j in range(len(parts))]}; z = finish(L, P, S, parts, gaps, c[1], c[2])
                if abs(z[2]['speech'] - L['fit']) < .012: z[2]['speech'] = L['fit']; break
        if best is None or z[1]['per'] < best[1]['per'] - .05: best = z
        if best[1]['per'] <= c[1]['per'] + .05: break
    y, rep, cue = best; rep.update(sid=sid, others=[[c[1]['take'], c[0], c[1]['hyp']] for c in C[:4]]); return y, rep, cue

def finish(L, P, S, parts, gaps, r, Sg):
    """一条录音 → 角色声 + 停顿 + 空间 + 响度 + 口型"""
    segs = S.get('segs') or []; ph = []; spans = []; clean = lambda t: re.sub(r'\{[^}]*\}', '', t)
    for k, (x, me) in enumerate(Sg):
        g = segs[k] if k < len(segs) else {}; tp = g.get('speed', 1); best = None
        for w in (1., .5, 0.):  # 起伏放大过头会把声调推错：处理后再听写一遍，变差就收小
            z = process(x, {**P, 'range': 1 + (P.get('range', 1) - 1) * w}, g); e = cer(clean(parts[k]), asr(signal.resample_poly(z, 160, 441), 16000), True)
            if best is None or e < best[0] - .01: best = (e, z)
            if e <= r['per'] + .03: break
        z = best[1]; z = rubber(z, tempo=tp) if abs(tp - 1) > .01 else z; on, off = me[0][0] / tp, me[-1][1] / tp
        if k: # 停顿从上一段的收声量到这一段的起声
            have = len(y) / SR - last + on; need = gaps[k - 1] - have; y = np.concatenate([y, np.zeros(max(0, N(need)), np.float32), z]); base = (len(y) - len(z)) / SR
        else: y = z; base = 0.
        last = base + off; spans.append([base + on, last]); ph += [(base + a / tp, base + b / tp, q) for a, b, q in me]
    y = loud(y, -20.); d0 = max(0., ph[0][0] - .05)   # d0：表上的起点之前，声音多出来的一截（字头）。留在文件里，记进 cues.json 的 head，混音时提前这么多放，口型与台词时刻都不动
    ph = [(a - d0, b - d0, q) for a, b, q in ph]; spans = [[round(a - d0, 3), round(b - d0, 3)] for a, b in spans]; dry = min(ph[-1][1] + .06, len(y) / SR - d0)
    if not P.get('wet') and len(y) > N(d0 + dry + .3): y = fade(y[:N(d0 + dry + .3)], 0, .1)      # 句末拖着的半秒底噪不要：混音按文件长度让位，拖多久配乐就多压多久
    if P.get('room') and P.get('wet'):
        w = eq(reverb(y, P['room'], 1., 0.).mean(1), ('hp', 220), ('lp', 7000)); d = pad(y, len(w)); w *= gain_ar(1 - .55 * np.minimum(1, env_ar(d, .01, .25) * 6), .02, .3); y = d + w * P['wet'] * 2.2; e = np.nonzero(env_ar(y, .001, .05) > 10 ** -2.6)[0]; y = fade(y[:min(len(y), e[-1] + 1)], 0, .25)
    y = loud(y, -20 + P.get('gain', 0)); y = limiter(y, -2.5); y = pad(y, max(len(y), N(d0 + dry + P.get('tail', 0)))); fin = asr(signal.resample_poly(y, 160, 441), 16000); f, m = f0c(y); v = f[f > 0]
    rep = dict(id=L['id'], who=L['who'], text=L['text'], per=round(cer(clean(''.join(parts)), fin, True), 3), cer=round(cer(L['text'], fin), 3), raw=r['per'], heard=r['hyp'], hyp=fin, take=r['take'], slope=r['slope'], sd=round(float(12 * np.std(np.log2(v / m))), 1) if len(v) > 5 else 0, f0=round(m), lufs=round(lufs(y), 1), tp=round(truepeak(y), 1), click=clicks(y), dur=round(len(y) / SR, 3))
    return y, rep, dict(id=L['id'], who=L['who'], text=L['text'], dur=round(len(y) / SR, 3), head=round(d0, 3), speech=round(dry, 3), segs=spans, mouth=mouth(y[N(d0):N(d0 + dry)]), vis=K.vis(ph, dry))

def main():
    a = sys.argv[1:]; opt = {a[i]: a[i + 1] for i in range(len(a) - 1) if a[i].startswith('--')}; dst = a[0]; os.makedirs(dst, exist_ok=True); os.makedirs(V.WORK + '/cache', exist_ok=True); L = lines(); rp, cp = dst + '/report.json', dst + '/cues.json'
    if '--list' in a:
        for l in L: print(f"{l['id']:>7} {l['who']} {l.get('say') or l['text']}   {l.get('carry') or ''}  →  {Z.pinyin(re.sub(r'[|][0-9.]+[|]', '', l.get('say') or l['text']))}")
        return
    old = {r['id']: r for r in json.load(open(rp))} if os.path.exists(rp) else {}; cue = {r['id']: r for r in json.load(open(cp))} if os.path.exists(cp) else {}; only = opt['--only'].split(',') if '--only' in opt else None; tk = int(opt.get('--takes', 6))
    for l in L:
        if only and l['id'] not in only: continue
        key = hashlib.md5((json.dumps([l, merge(role(l['who']), l.get('style') or {}), tk], ensure_ascii=False, sort_keys=True) + 's1').encode()).hexdigest()[:10]
        if not only and old.get(l['id'], {}).get('key') == key and os.path.exists(f"{dst}/{l['id']}.wav"): continue
        t = time.time(); y, r, c = render(l, tk); r['key'] = key; save(f"{dst}/{l['id']}.wav", y); old[l['id']] = r; cue[l['id']] = c
        print(f"{r['id']:>6} {r['who']:<5} sid{r['sid']} 读音错{r['per']:.2f}(原声{r['raw']:.2f}) F0 {r['f0']}±{r['sd']} 尾{r['slope']:+.0f} {c['speech']:.2f}s 条{r['take']}  {r['text']} → {r['hyp']} 〔{r['heard']}〕 {c['vis']} ({time.time() - t:.0f}s)", flush=True)
        json.dump([old[x['id']] for x in L if x['id'] in old], open(rp, 'w'), ensure_ascii=False, indent=1); json.dump([cue[x['id']] for x in L if x['id'] in cue], open(cp, 'w'), ensure_ascii=False, indent=1)
    if '--json' in opt: json.dump({i: dict(dur=c['speech'], env=c['mouth'], vis=c['vis']) for i, c in cue.items()}, open(opt['--json'], 'w'), ensure_ascii=False, separators=(',', ':'))
if __name__ == '__main__': main()
