"""混音与母带。用法: python -I mix.py timeline.json 输出目录 [--wav] [--from 秒 --to 秒]
输出目录里只放 score.mp3 voice.mp3 mix.json；试听合成、wav、频谱图放 WORK/mix/
timeline.json:
{ "total": 390,
  "scenes": [{"t":0, "room":"cosmos", "wet":.2}],            // 每场的空间：音效与配音共用同一个房间（studio hall palace cave canyon cosmos plate）
  "music":  [{"t":0, "src":"theme:wukong" | "cue:名字" | "/绝对路径.wav", "gain":-2, "in":0.5, "out":2, "from":0, "dur":20, "args":{…}, "env":[[0,0],[4,-6]]}],
  "sfx":    [{"t":3.2, "name":"雷", "gain":0, "pan":-.3, "pitch":0, "dur":6, "seed":1, "in":0, "out":0, "wet":.1, "duck":false, "bare":true}   ← duck 默认 true；false = 这一声不为台词让路；bare = 不进静默闸门，静默里唯一允许响的声音],
  "hush":   [{"t":281.2, "end":283.4, "in":0.04, "out":0.15}],   // 静默闸门：配乐、环境、音效连同它们的混响，从 t 起 in 秒内收到绝对的零，到 end 再用 out 秒打开。人声与 bare 不受影响
  "voice":  [{"t":12.0, "id":"w1", "gain":0, "file":"…可省"}], "voiceDir": "…" }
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
    """配音前 pre 秒开始让位，说完 hold 秒后再慢慢回来；句间短于 0.8 秒不抬头（避免“抽气”）"""
    g = np.zeros(n, np.float32); m = []
    for a, b in sorted(spans): 
        if m and a - m[-1][1] < .8: m[-1][1] = max(b, m[-1][1])
        else: m.append([a, b])
    for a, b in m: g[max(0, N(a - DUCK['pre'])):N(b + DUCK['hold'])] = 1
    k = N(.05); s = gain_ar(1 - g, DUCK['pre'] / 3, DUCK['rel'] / 2.2); return db(depth * (1 - smooth(s, .05)))
def gate(n, W):
    g = np.ones(n, np.float32)
    for w in W:
        a, b, k, q = N(w['t']), N(w['end']), max(1, N(w.get('in', .04))), max(1, N(w.get('out', .15))); h = np.ones(n, np.float32); h[a:min(n, a + k)] = np.linspace(1, 0, k)[:max(0, min(n, a + k) - a)] ** 1.5; h[a + k:b] = 0; m = max(0, min(n, b + q) - b); h[b:b + m] = np.linspace(0, 1, q)[:m] ** 1.5; g = np.minimum(g, h)
    return g
def mp3(x, path, kbps, mono=False):
    w = path[:-4] + '.tmp.wav'; sf.write(w, x, SR, subtype='PCM_24')
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', w, '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', f'{kbps}k', '-compression_level', '0'] + (['-ac', '1'] if mono else ['-joint_stereo', '1']) + [path]); os.remove(w)
def mix(TL, dst, wav=False, rng_=None):
    os.makedirs(dst, exist_ok=True); n = N(TL['total']); mu = np.zeros((n, 2), np.float32); fx = np.zeros((n, 2), np.float32); keep = np.zeros((n, 2), np.float32); vo = np.zeros(n, np.float32); bare = np.zeros((n, 2), np.float32); sends = {}; sc = sorted(TL.get('scenes') or [{'t': 0, 'room': 'hall', 'wet': .12}], key=lambda s: s['t'])
    where = lambda t: [s for s in sc if s['t'] <= t + 1e-6][-1] if t >= sc[0]['t'] else sc[0]
    def send(room, x, t, g): b = sends.setdefault(room, np.zeros((n, 2), np.float32)); place(b, st(x) if x.ndim == 1 else x, t, g)
    for e in TL.get('music', []): place(mu, fit(music(e['src'], e.get('args', {})), e), e['t'])
    if TL.get('sfx'):
        import sfx as X
        for e in TL['sfx']:
            a = dict(e.get('args') or {}); x = X.get(e['name'], a.pop('dur', e.get('dur')), a.pop('seed', e.get('seed', 0)), **a); 
            if e.get('pitch'): x = shift(x, e['pitch'])
            x = fit(x, {k: v for k, v in e.items() if k not in ('dur',)}); x = st(x, e['pan']) if e.get('pan') else x; s = where(e['t']); w = e.get('wet', s.get('wet', .12))
            if e.get('bare'): place(bare, reverb(x, s['room'], w, tail=False) if w else x, e['t']); continue
            place(fx if e.get('duck', True) else keep, x, e['t']); send(s['room'], x, e['t'], w)
    spans = []; cues = []
    for e in TL.get('voice', []):
        x = load(e.get('file') or f"{TL['voiceDir']}/{e['id']}.wav"); x = x.mean(1) if x.ndim == 2 else x; x = x * db(e.get('gain', 0)); place(vo, x, e['t']); spans.append((e['t'], e['t'] + len(x) / SR)); cues.append(dict(id=e['id'], t=e['t'], end=round(e['t'] + len(x) / SR, 3))); s = where(e['t'])
        # 配音的房间声只送进配乐轨一点点（立体声），人声轨保持干净单声道；关掉配音时空间声也极轻，不会露馅
    vroom = np.zeros(n, np.float32)
    for e, (a, b) in zip(TL.get('voice', []), spans):
        s = where(a); i, j = N(a), min(n, N(b)); w = eq(conv(vo[i:j], room_ir(s['room']).mean(1)), ('hp', 250), ('lp', 6500)); place(vroom, w[:n - i], a, s.get('wet', .12) * .55)
    vo = vo + vroom
    for r, b in sends.items(): fx += conv(eq(b, ('hp', 160)), room_ir(r))[:n]
    if spans: mu *= ducker(n, spans, DUCK['music'])[:, None]; fx *= ducker(n, spans, DUCK['sfx'])[:, None]; mu = midcut(mu, n, spans)
    if TL.get('hush'): g = gate(n, TL['hush'])[:, None]; mu *= g; fx *= g; keep *= g
    o = eq(mu + fx + keep + bare, ('hp', 26)); o = fade(o, .01, .3); l0 = lufs(o); target = TL.get('lufs', -16.); o = o * db(target - l0); o = comp(o, -12, 1.6, .015, .25, 8)
    for _ in range(3): o = limiter(o * db(target - lufs(o)), -1.9)  # 留 0.4dB 给 mp3 编码过冲
    vo = comp(eq(vo, ('hp', 70)), -16, 2., .004, .12, 8); 
    if np.abs(vo).max() > 0:
        for _ in range(3): vo = limiter(vo * db(TL.get('voiceLufs', -15.) - lufs(vo)), -1.9)
    if rng_: a, b = N(rng_[0]), N(rng_[1]); o, vo = o[a:b], vo[a:b]
    mp3(o, dst + '/score.mp3', TL.get('kbps', 128)); mp3(vo, dst + '/voice.mp3', TL.get('voiceKbps', 72), True); os.makedirs(WORK + '/mix', exist_ok=True); mp3(limiter(o + vo[:, None], -1.), WORK + '/mix/preview.mp3', 160)
    if wav: save(WORK + '/mix/score.wav', o); save(WORK + '/mix/voice.wav', vo)
    rep = dict(total=len(o) / SR, score=dict(lufs=round(lufs(o), 1)), voice=dict(lufs=round(lufs(vo), 1) if np.abs(vo).max() else None), cues=cues)
    for k in ('score', 'voice'): y = dec(f'{dst}/{k}.mp3'); rep[k].update(tp_mp3=round(truepeak(y), 2), lufs_mp3=round(lufs(y), 1), kB=os.path.getsize(f'{dst}/{k}.mp3') // 1024, sec=round(len(y) / SR, 3))
    if spans: inv = np.zeros(n, bool); [inv.__setitem__(slice(N(a), N(b)), True) for a, b in spans]; inv = inv[N(rng_[0]):N(rng_[1])] if rng_ else inv; rep['人声高出配乐_LU'] = round(lufs(vo[inv]) - lufs(o[inv]), 1)
    json.dump(rep, open(dst + '/mix.json', 'w'), ensure_ascii=False, indent=1); return o, vo, rep
def midcut(mu, n, spans):
    """配音时再把配乐的 1–4k 让开 3dB，语音清晰度的要害频段"""
    w = 1 - ducker(n, spans, -20.); w = np.clip(w / .9, 0, 1)[:, None]; return mu * (1 - w) + eq(mu, ('peak', 2200, -3.5, .6)) * w
def dec(p): o = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ar', str(SR), '-'], capture_output=True, check=True).stdout; ch = 1 if 'voice' in p else 2; return np.frombuffer(o, np.float32).reshape(-1, ch).copy()
if __name__ == '__main__':
    a = sys.argv[1:]; g = lambda k, d=None: float(a[a.index(k) + 1]) if k in a else d; TL = json.load(open(a[0], encoding='utf8')); t = time.time(); o, vo, rep = mix(TL, a[1], '--wav' in a, (g('--from'), g('--to')) if '--from' in a else None); print(json.dumps(rep, ensure_ascii=False)); spec_png([('score', o), ('voice', vo), ('合成', o + vo[:, None])], WORK + '/mix/mix.png', w=1500, h=300); print(f'{time.time() - t:.0f}s')
