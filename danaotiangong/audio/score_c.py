"""配乐丙：M22–M32，第六幕、第七幕、尾声（6-1 至 8-8），外加片尾曲。用 score.py 的 @cue 与时钟。
单独渲染片尾曲: python -I score_c.py [秒数=70]  → WORK/final/end.wav（−16 LUFS，不进正片清单；另存一份在 WORK/score/）
看分轨: DNTG_STEMS=1 时每条另存 WORK/stems/<条目>.npz（只在检查时用）

这一段的路：最满的一刻断掉 → 几乎没有音乐 → 还灯（最辉煌）→ 越来越少，少到一声磬 → 光漏下来 → 五百年 → 日出 → 手落下，「5, 1」→ 回家。
「5, 1」在这里只响两回：8-7 手落下，和片尾。其余的地方走到「2」就停，或者用星空主题绕开。
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from score import *
from score_a import kou, ya, bells, lin, sanxian, FANYIN, DI, LONGGONG, at_   # 扣子、“压着就亮”、三弦、笛膜、龙宫的体面：全片只有一种声音
_TL = globals().get('TL')                # 总装先读时间表再载入本文件。两条配乐之间隔着一个“停”时，后一条的起点要跟着导演走，不能写死
BT = 60 / 126                            # 与 src/acts/common.js 的 BEAT 同一个数
GAP = parse(LAUGH, 'D5', 60)[-2]['t']; TWO = parse(LAUGH, 'D5', 60)[-3]['t']   # GAP = 笑主题里「5,」本该落下的拍位（第 7 拍），切断永远切在这里；TWO =「2」到的拍位

# ———————————————————————————— 时刻：导演写了就听导演的，没写用分镜估的
def near(c, shot, keys, default, tol=1.3):
    """离默认时刻最近的声音点；keys 用 | 隔开，靠前的优先"""
    d = c.at(shot, default)
    for k in keys.split('|'):
        q = [h for h in c.hits(shot, k) if abs(h - d) < tol]
        if q: return min(q, key=lambda h: abs(h - d))
    return c.missed(shot, keys, d)
def ext(c, shot, name): c.hits(shot, name); return [round(q['abs'] - c.t0, 3) for q in c.TL['cues'] if q['s'] == shot and q.get('sfx') == name]   # 导演已经写了这个音效：配乐不再重复
def halt(c, shot, default): c.hits(shot, '停'); q = [round(q['abs'] - c.t0, 3) for q in c.TL['cues'] if q['s'] == shot and '停' in str(q.get('music') or '')]; return q[0] if q else c.missed(shot, '停', c.at(shot, default))
def enter(c, shot, default, lo=-1e9):
    """导演写的 music:'进…'：配乐在这一刻进来"""
    c.hits(shot, '进'); q = [round(q['abs'] - c.t0, 3) for q in c.TL['cues'] if q['s'] == shot and str(q.get('music') or '').startswith('进')]; q = [x for x in q if x - c._at(shot) >= lo]; return q[0] if q else c.missed(shot, '进', c.at(shot, default))
def t_stop61(c): return halt(c, '6-1', 6.)
def t_hang(c): return near(c, '6-9', '嗒|挂', max(6., c.line('6-9', 0).end - c.at('6-9') + .5))
def t_qing83(c): return near(c, '8-3', '磬|芽尖', max(5.4, c.dur('8-3') - 1.9))
def t_stop87(c): return halt(c, '8-7', 2.)
def t_fall(c): return max(t_stop87(c) + .9, near(c, '8-7', '落下|挥完|补上', t_stop87(c) - c.at('8-7') + 1.05))
def since(shot, fn, off=0., default=0.):
    """@cue 的起点：(镜号, 由 fn 算出的镜内秒 + off)"""
    if not _TL: return shot, default
    c = Clock(_TL, dict(start=(shot, 0.), end=None)); return shot, round(float(fn(c)) + off, 3)

# ———————————————————————————— 写谱
def tune(s, key, f, at=0., vel=.7, seed=None, plain=False):
    """按“拍”写的一句，交给 f(拍)→秒 摆到画面上。plain 去掉断奏"""
    n = parse(s, key, 60, at, vel); n = [{**q, 'fl': q['fl'].replace('.', '')} for q in n] if plain else n
    if seed is not None: r = rng(('tune', seed)); n = [{**q, 'v': float(np.clip(q['v'] * (1 + r.normal(0, .06)), .05, 1))} for q in n]
    return onto(n, f)
def harm(s, f, at=0., v=.7): return onto([{**n, 'g': None} for n in chords(s, 60, at, v)], f)
def dy(f, *p): return [(max(0., f(b)), x) for b, x in p]
def drums(pat, f, fn, at=0., vel=.8, seed=0, pans=(0,), step=.25, **k):
    """鼓谱：一字符 = step 拍，X 强 x 中 o 弱 - 极弱；逐格交给 f，所以跟着弹性拍子走"""
    pat = pat.replace(' ', '').replace('|', ''); buf = np.zeros((N(f(at + len(pat) * step) + 2.8), 2), np.float32); r = rng(('dm', getattr(fn, '__name__', fn), seed)); V = {'X': 1., 'x': .72, 'o': .45, '-': .25}
    for i, ch in enumerate(pat):
        if ch in V: v = V[ch] * vel * r.uniform(.9, 1.06); place(buf, st(fn(round(v, 1), i % 4) if callable(fn) else hit(fn, v, i, **k), pans[i % len(pans)]), max(0, f(at + i * step) + r.normal(0, .003) * (i > 0)))
    return buf
def ting(m, v, s=0):
    """一盏灯归位：小铃，磨掉 6k 以上的针尖"""
    k = (m, round(v, 1), s % 3)
    if k not in ting.c: ting.c[k] = eq(bell(m, max(.15, k[1]), 'chime', 2.4, k[2]), ('lp', 7000), ('hs', 4200, -5.))
    return ting.c[k]
ting.c = {}
def cloud(n, rate, lo='A5', hi='B6', vel=(.15, .5), seed=0, wide=.9, first=()):
    """铃的星云：rate=[(秒, 每秒几声)]；first=[(秒, 音)] 先一颗一颗地给"""
    o = np.zeros((N(n), 2), np.float32); r = rng(('cl', seed)); q = np.array(rate, float); P = penta(lo, hi); t = q[0, 0]; rm = max(q[:, 1].max(), .1)
    for i, (a, m) in enumerate(first): place(o, st(ting(midi(m), vel[1], i), (-.4, .35, -.1, .55, -.6)[i % 5]), a)
    while t < q[-1, 0]:
        t += r.exponential(1 / rm)
        if r.random() * rm < np.interp(t, q[:, 0], q[:, 1]): place(o, st(ting(int(r.choice(P)), r.uniform(*vel), int(r.integers(3))), r.uniform(-wide, wide)), t, r.uniform(.5, 1.))
    return o
def voices(M_n, ch, a='o', b=None, vel=.6, nv=4, att=.5, rel=1.1, seed=0, top=3):
    """按和弦走的合唱"""
    o = np.zeros((M_n, 2), np.float32); g = {}
    for n in ch: g.setdefault((round(n['t'], 3), round(n['d'], 3)), []).append(n['m'])
    for i, ((t, d), ms) in enumerate(sorted(g.items())): place(o, choir([m if m > 47 else m + 12 for m in sorted(ms)[-top:]], d + .15, a, b, vel, nv, att, rel, seed=(seed, i)), max(0, t - .1))
    return o
def lift(n, t0, t1, hold, low=0, seed=0):
    """「压着就亮」的下半句：和 0-3、5-8 的 ya() 同一把大提琴泛音，这回 t0 起升、t1 顶到 A 就站住，hold 才慢慢放手"""
    LINE['fanyin'] = FANYIN; k = N(n); t = T(k); u = np.clip((t - t0) / max(.1, t1 - t0), 0, 1); up = 7 * u * u * (3 - 2 * u); e = np.clip((t - t0 + .25) / .5, 0, 1) ** 1.3 * (.4 + .6 * u) * np.clip((hold - t) / 1.2, 0, 1) ** 1.5; o = np.zeros((k, 2), np.float32)
    for m, g, p in ((62, 1., -.12), (50, .5, .1), (74, .16, .25)): x = lin('fanyin', [dict(t=0, d=n, m=m - low, v=.7, fl='', g=None)], n + .4, seed + m); place(o, st(warp(np.pad(x, (0, k)), 2 ** (up / 12)).astype(np.float32)[:k], p), 0, g)
    q = bell(81 - low, .4, 'qing', 3.2, 0)[N(.05):N(.05 + t1 - t0)][::-1]; place(o, st(q * np.linspace(.1, 1, len(q)) ** 2, .15), t1 - len(q) / SR, .35); return o * e[:, None]
def glow(n, a, b, seed=0):
    """怀里的铃音：一颗桃子轻轻响着。没有敲击，只有一明一暗的余音（A5 与 D6、E6）"""
    k = N(n); t = T(k); o = np.zeros((k, 2), np.float32); e = np.clip((t - a) / .7, 0, 1) * np.clip((b - t) / .02, 0, 1)
    for i, (m, g, p) in enumerate((('D6', 1., -.2), ('A5', .6, .25), ('E6', .35, -.45), ('A6', .22, .5))): f = float(mtof(midi(m))); w = .55 + .45 * np.sin(2 * np.pi * t / (2.1 + .37 * i) + i * 1.7); place(o, st((np.sin(2 * np.pi * f * t + .4 * np.sin(2 * np.pi * .8 * t + i)) * w + .18 * np.sin(2 * np.pi * f * 2.004 * t) * w ** 2).astype(np.float32) * e, p), 0, g)
    return o * .3
class Desk(Mix):
    """混音台外加两件事：台词处自己先退成一层雾（−3 dB，并让开 1–4 kHz）；检查时留下分轨"""
    def __init__(s, sec, room='hall'): super().__init__(sec, room); s.stem = {}; Desk.sec = sec
    def add(s, name, *a, **k):
        b = s.dry.copy() if os.environ.get('DNTG_STEMS') else None; super().add(name, *a, **k)
        if b is not None: s.stem[name] = s.stem.get(name, 0) + s.dry - b
        return s
    def out(s, target=-16., arc=None, tone=(), say=(), depth=-3.):
        t = np.arange(0, s.n / SR + .05, .05); g = np.interp(t, *np.array(arc or [(0, 0)], float).T); w = np.zeros_like(t)
        for l in say: w = np.maximum(w, np.interp(t, [l.t - .4, l.t - .05, l.end + .1, l.end + .7], [0, 1, 1, 0]))
        y = super().out(target, list(zip(t, g + depth * w)), tone); k = np.interp(T(len(y)), t, w).astype(np.float32)[:, None]
        if len(say): y = y * (1 - k) + eq(y, ('peak', 2000, -4.5, .55)) * k
        if os.environ.get('DNTG_STEMS'): os.makedirs(WORK + '/stems', exist_ok=True); s.stem['_out'] = y; np.savez(f"{WORK}/stems/{sys._getframe(1).f_code.co_name}.npz", **s.stem)
        return y
def since0(y, t): y = y.copy(); y[:max(0, N(t - .012))] = 0; return y   # 静默就是绝对的零：滤波器的毛边也不许漏
def orch(prog, notes, length=None, **k): return Orch.get().part(prog, notes, length=length or Desk.sec, **k)   # 这一条有多长，每件乐器就录多长，好叠在一起
def upto(y, t, rel=.03): i = N(t); k = N(rel); y = y.copy(); y[i:i + k] *= np.linspace(1, 0, len(y[i:i + k]))[:, None] ** 2; y[i + k:] = 0; return y   # 干声在 t 收住，房间照样响完

# ———————————————————————————— 6-1 与 8-7 是同一支乐队、同一份谱：先断在半空，五百年后补上
def band_(M, f):
    """笑主题全编制，0 拍到 GAP 拍，每一样都在往「5,」上奔：低音走到属音、弦乐把 sus4 解开、堂鼓给出最后一步的起脚——然后什么也没有"""
    g = GAP; w = (g - TWO) / 2; A = tune(LAUGH, 'D5', f, vel=.74, seed=1)[:-2]; A[0]['fl'] += '^'; A[2]['g'] = A[2]['m'] + 2; A[8]['fl'] = ''; A[9]['g'] = A[9]['m'] + 2   # 倚音和 0-4 一个样：还是那个小孩
    H = harm(f"D3,A3,D4,F#4:2 B2,F#3,B3,D4:2 G2,D3,B3,E4:{TWO - 4} A2,E3,A3,D4:{w} A2,E3,A3,C#4:{w}", f)
    M.add('旋笛', lin('dizi', A, seed=3, expr=[(f(0), .85), (f(4), .95), (f(g), 1.15)]), 0, -15.5, .15, DI, pan=-.1)
    M.add('琵琶', plucked('pipa', mv(A, -12), .25, seed=5), 0, -26.5, .14)
    M.add('短笛', orch('piccolo', tune("0:2 6:.25 5:.25 3:.25 2:.25 3:.75", 'D5', f, vel=.55), dyn=[(0, .6), (f(g), .8)]), 0, -31, .22, pan=.35)
    M.add('低拨', orch('celli_pizz', harm(f"D3:1 A2:1 B2:1 F#3:.5 A2:.5 G2:.75 E3:{TWO - 4.75} A2:.25 E3:.25 A2:{max(.1, g - TWO - .5)}", f)), 0, -24, .1); M.add('低音', orch('basses_pizz', harm(f"D2:2 B1:2 G1:{TWO - 4} A1:.5", f)), 0, -25.5, .05)
    off = [{**n, 't': f(k + .5), 'd': .16, 'v': .62 if k % 2 else .5} for k in range(int(g)) for n in H if n['m'] > 56 and n['t'] - .01 <= f(k + .5) < n['t'] + n['d'] - .01]; M.add('拨弦', orch('pizz', off), 0, -27.5, .16, [('hp', 180)], pan=.15)
    s = [(f(0), .1), (f(3.5), .2), (f(TWO), .5), (f(g), 1.)]; M.add('弦乐', orch('violins', harm(f"-:3.5 F#4,B4:.5 G4,B4:{TWO - 4} A4,D5:{w} A4,C#5:{w}", f), dyn=s) + orch('violas', hi(H, 2), dyn=s), 0, -26, .22, [('hp', 200), ('peak', 1500, -3, .7)])
    M.add('板鼓', drums('x..ox.o.x.oox.o.x.oox...'[:int(g * 4)], f, 'bangu', vel=.7, seed=3, pans=(.2,)), 0, -28, .08); M.add('小锣', drums('....' * 4 + 'x....o', f, 'xiaoluo', vel=.55), 0, -29, .15, pan=-.3)
    M.add('堂鼓', drums('X...o...x...o...x..ox.xX'[:int(g * 4)], f, 'tanggu', vel=.55, pans=(.1, -.1)), 0, -25.5, .1)
@cue('M22', '6-1', end='6-1')
def M22(c):
    """他一路笑着上来的。这里不许有一点悲的苗头：越高兴，断得越疼。最后一下正好缺在「5,」该落地的地方"""
    S = t_stop61(c); l = c.line('6-1', 0); t0 = S - GAP * BT; f = lambda x: t0 + x * BT; k = max(1, int((t0 - .06) / BT)); M = Desk(S + .3, 'hall')
    # 引子：拍腿（木板两下一组）、三弦学着哼半句，窗子一转过来，筝上去一把
    cell = ["5,:.5. 1:.5. 5:.5. 3:.5.", "5,:.5. 1:.5. 6,:.5. 5,:.5."]; I = []
    for j in range(k // 2 + 1): I += [n for n in tune(cell[j % 2], 'D4', f, -1 - 2 * (j + 1), .6 - .06 * j, j) if n['t'] > .02]
    M.add('三弦', sanxian(I, 0, S, -.15), 0, -23, .14); M.add('板', drums(('x.o.' * k)[:k * 4 - 1], f, 'ban', -k, .7, pans=(.3, .15)), 0, -28, .1); M.add('垫低', orch('celli_pizz', harm(' '.join(('D3:1', 'A2:1')[(k - i) % 2] for i in range(k)), f, -k)), 0, -26, .08)
    r = N(1.9 * BT); M.add('上窗', gliss('guzheng', penta('A3', 'D6'), 1.6 * BT, .5), f(-1.75), -26.5, .25); M.add('起脚', drums('..o.x.o-', f, 'bangu', -2, .5, pans=(.2,)), 0, -31, .08)
    band_(M, f); c.mark(t0, '笑主题'); c.stop(S); return M.out(-17, [(0, -3), (t0, -1), (l.end, .5), (S, 2)], say=[l])

# ———————————————————————————— 还灯
@cue('M23', ('6-6', 3.6), end=('6-8', 2))
def M23(c):
    """一掷是怒，穹顶一开就不是了：怒的和弦（F 宫，天庭的颜色）在空中裂成 D 宫。灯一盏、三盏、漫天地回去；星空在圆号与二胡，悟空在笛与唢呐，同一片和声里。金线落进冰环，低音第一次站稳"""
    T0 = near(c, '6-6', '脱手|掷', enter(c, '6-6', c.dur('6-6') - 3.43) - c.at('6-6')); D0 = max(T0 + .3, near(c, '6-6', '撞上穹顶|穹顶|裂', T0 - c.at('6-6') + .45)); l = c.line('6-7', 0); Z = c.end('6-7'); E0 = max(l.end, enter(c, '6-7', 2.)); P0 = max(E0 + 2., near(c, '6-7', '冰环|扎', 5.6, 1.6)); L8 = c.line('6-8', 0).t
    n = max(5, round((E0 - D0) / .78)); f = bend([(-n, D0), (0, E0), (4, P0), (8, P0 + max(2.6, Z - P0 + .1))]); M = Desk(L8 + 3.5, 'hall')
    for t, x in ((T0, '掷棒'), (D0, '穹顶裂开'), (E0, '灯流散开'), (P0, '扎进冰环')): c.mark(t, x)
    # 一掷：唢呐把「5, 1 5」喊出去，弦乐一路蹿上穹顶
    q = D0 - T0; cry = [dict(t=T0 + a * q, d=d * q, m=midi(m), v=v, fl=fl, g=None) for a, d, m, v, fl in ((0, .2, 'A4', .8, '^'), (.2, .2, 'D5', .85, '^'), (.4, 1.35, 'A5', 1., '^v'))]
    M.add('怒唢呐', line('suona', cry, seed=2), 0, -19, .25, [('peak', 3200, -2, .8)], pan=.12); M.add('怒铜', orch('horns', [dict(t=T0, d=q * .95, m=midi(m), v=.95, fl='') for m in ('D3', 'A3', 'D4', 'F4')], dyn=[(T0, .85), (T0 + .2, .6), (D0, 1.)]) + orch('trombone', [dict(t=T0, d=q * .95, m=midi(m), v=.95, fl='') for m in ('D3', 'A3')], dyn=[(T0, .9), (D0, 1.)]), 0, -18.5, .2)
    run = [midi(x) for x in ('D4', 'E4', 'F4', 'G4', 'A4', 'C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'C6')]; M.add('蹿', orch('violins_fast', [dict(t=T0 + .12 * q + .86 * q * i / 12, d=q / 11, m=m, v=.6 + .03 * i, fl='') for i, m in enumerate(run)], dyn=[(T0, .6), (D0, 1.)]), 0, -22, .2)
    big = lambda t, v, s=0: M.add('大鼓', dagu(v, s), t, -15.5 + 6 * (v - 1), .14); big(T0, 1.); big(T0 + q * .5, .7, 1); big(D0, 1., 2); M.add('锣', pad(st(naobo(.95, 1), .2), N(2.6)) * .7 + st(daluo(.9, 1), -.1), T0, -20, .16); M.add('锣2', pad(st(naobo(1., 2), -.2), N(6)) * .8 + st(tamtam(.9, 2, 6.)), D0, -18.5, .3)
    # 穹顶：天庭的和弦（降 B、C）悬着，碎玉和一千盏灯在里头乱响；然后圆号从低处把星空主题托起来，正好垫在他那句话底下
    a = n - 5; ch = f"A#2,F3,A#3,D4,F4:{a - 1} C3,G3,C4,E4,G4:1 E3,B3,D4,G4:3 A3,D4,E4,G4:1 G3,B3,D4,F#4:2 G3,B3,D4,G4:1.4 A3,B3,D4,G4:.6 F#3,A3,D4,F#4:2 G3,B3,D4,F#4:1 F#3,A3,D4,F#4:2" if a > 1 else f"C3,G3,C4,E4,G4:{a} E3,B3,D4,G4:4 A3,D4,E4,G4:1 G3,B3,D4,F#4:2 G3,B3,D4,G4:1.4 A3,B3,D4,G4:.6 F#3,A3,D4,F#4:2 G3,B3,D4,F#4:1 F#3,A3,D4,F#4:2"
    H = harm(ch, f, -n, .8); D = dy(f, (-n, 1.), (-n + .8, .62), (-3.5, .34), (-.6, .55), (0, .92), (3.7, 1.), (4, 1.), (5.2, .7), (8, .22), (9, .05)); pre = lambda q: [x for x in q if x['t'] < E0 - .05]; post = lambda q: [x for x in q if x['t'] >= E0 - .05]
    M.add('弦乐', orch('violas', hi(H, 3), dyn=D) + orch('violins2', mv(hi(H, 2), 12), dyn=D) + orch('trem', mv(pre(hi(H, 2)), 12), dyn=[(D0, 1.), (f(-3), .25), (E0, .5)]) * .7, 0, -20.5, .3, [('hp', 200)])
    M.add('铜底', orch('trombone', [x for x in H if x['m'] < 60 and x['m'] > 46], dyn=[(t, v * .85) for t, v in D]), 0, -23.5, .22, [('hp', 120)])
    bs = f"A#1:{a - 1} C2:1 " if a > 1 else f"C2:{a} "; M.add('低弦', orch('basses', harm(bs + "E2:3 A1:1 G1:2 G1:1.4 A1:.6 D2,D1:4.6", f, -n, .85), dyn=dy(f, (-n, .9), (-n + 1, .6), (-3, .4), (0, .85), (3.9, .9), (4, 1.), (6, .8), (8, .4), (9, .1))), 0, -19.5, .1)
    S1 = tune("6,:1 3:2~ 2:1", 'D4', f, -4, .62); S2 = tune("6:1 1':2 6:1~", 'D4', f, 0, .95) + tune("5:1~ 3:3.6", 'D4', f, 4, .92); SD = dy(f, (-4, .5), (-1, .62), (0, .95), (3.9, 1.), (5, .85), (7, .45), (8.6, .1))
    M.add('旋星', orch('horns', S1 + S2, dyn=SD) + orch('trumpet', S2, dyn=[(t, v * .8) for t, v in SD]) * .55, 0, -16.2, .28, [('peak', 1500, 2., .8)]); M.add('旋星弦', line('erhu', S1 + S2, seed=5, expr=dy(f, (-4, .6), (0, 1.), (5, .9), (8, .3))), 0, -20, .3, [('hp', 180)], pan=.12); M.add('旋星大', orch('celli', S1 + S2, dyn=SD) + orch('violins', mv(S2, 12), dyn=SD) * .7, 0, -20, .26)
    f2 = lambda x: f(x / 2); W = tune("0:7.25 5:.25 6:.25 1':.25", 'D5', f2, -8, .7) + tune(' '.join(WUKONG_B.split('|')[:2]), 'D5', f2, 0, .85, 2) + tune("5,:.5 1:.5 5:1^ 6:.25 5:.25 3:.5 5:1.6v", 'D5', f2, 8, .72, 3); WE = dy(f, (-1, .8), (0, 1.), (4, 1.), (5.5, .7), (7, .3))
    M.add('旋悟', line('dizi', W, seed=3, expr=WE), 0, -18.5, .25, DI, pan=-.25); M.add('唢呐', line('suona', mv([x for x in W if E0 - .1 < x['t'] < P0 - .05], -12), seed=6), 0, -23, .28, [('peak', 3000, -2, .8)], pan=.3)
    M.add('合唱', voices(M.n, post([x for x in H if x['t'] < f(6.9)]), 'o', 'a', .85, 4, .35, 1.4, 3) * 1., 0, -20.5, .5); M.add('合唱前', voices(M.n, [x for x in H if x['t'] < f(-n) + .1], 'a', 'o', .8, 3, .12, 1.8, 4), 0, -23, .5)
    G = [x for x in H if f(-.05) < x['t'] < f(6.9)]; hp = []
    for i, x in enumerate(np.arange(0, 6.9, .25)): ms = sorted(y['m'] for y in G if y['t'] - .02 <= f(x) < y['t'] + y['d']); ms = ms + [m + 12 for m in ms] + [m + 24 for m in ms]; hp += [dict(t=f(x), d=.6, m=ms[min(len(ms) - 1, (0, 2, 4, 6, 8, 10, 9, 7, 5, 7, 9, 11, 10, 8, 6, 4)[i % 16])], v=.55 if i % 4 else .75, fl='', g=None)] if ms else []
    M.add('筝浪', plucked('guzheng', hp, -.3, seed=3, spread=.9), 0, -23.5, .28); M.add('上灯', gliss('guzheng', penta('D4', 'D7'), f(0) - f(-.9), .6), f(-.9), -24, .3)
    M.add('堂鼓', drums('....X..xX.ooxoxXX..ox.oxx.xoxxXX', f2, 'tanggu', -2, .7, 1, (.1, -.1)), 0, -21.5, .14)
    for x, v in ((0, .85), (2, .65), (3.5, .6), (4, 1.)): big(f(x), v, int(x) % 3)
    M.add('吊钹', pad(st(naobo(.8, 3), .3), N(3)) + st(tamtam(.7, 4, 6.))[:N(3)], E0, -22, .3); M.add('立住', st(fade(bell('D3', .8, 'temple', 6), 0, 3.)), P0, -23, .4); M.add('定音', orch('timpani', [dict(t=f(3) + i * (P0 - f(3)) / 10, d=.3, m=45, v=.35 + .05 * i, fl='') for i in range(10)] + [dict(t=P0, d=2, m=38, v=.95, fl='')]), 0, -22, .15)
    # 铃：穹顶开时是乱的、挤的；归位时一盏一盏，最后散进 6-8 的黑里
    M.add('灯晃', cloud(M.n / SR, [(D0, 70), (D0 + .8, 55), (f(-3.5), 16), (f(-1), 8), (E0, 3)], 'E6', 'D7', (.15, .4), 1), 0, -23, .3); M.add('归位', cloud(M.n / SR, [(E0 + .5, 2), (f(2), 12), (P0, 30), (f(6), 26), (Z, 9), (Z + .8, 3), (Z + 1.8, 1), (Z + 3.6, 0)], 'A5', 'D7', (.15, .55), 2, first=[(E0, 'D6'), (f(.5), 'A6'), (f(.75), 'F#6')]), 0, -22, .3, room='cosmos')
    return M.out(-12.5, [(0, 0), (D0, .5), (f(-n + 1.2), -2.), (f(-3.5), -5), (f(-.7), -3), (E0, 0), (P0, 2.2), (f(5.2), .5), (Z - .9, -4), (Z - .1, -11), (Z + .5, -24), (Z + 1.8, -30), (Z + 3.6, -52)], say=[l], depth=-2.)      # 6-8 没有音乐：一切进殿里，大合奏就只剩窗外几声越来越远的细铃
@cue('M23b', '6-8', end='6-8')
def M23b(c):
    """扣子回来了：低八度，慢一倍，只有一口钟。这回是真的"""
    l = c.line('6-8', 1); t = max(l.end + .3, near(c, '6-8', '低八度|扣', l.end - c.at('6-8') + .3, .6)); b = .36; M = Desk(t + 7, 'palace'); ts = [t, t + b, t + b * 2.12]
    M.add('钟', bells([(x, m, v, p) for x, m, v, p in zip(ts, ('A3', 'G3', 'D3'), (.5, .42, .62), (-.08, 0, .06))], t + 6.5), 0, -24, .3); [c.mark(x, f'扣子{i + 1}') for i, x in enumerate(ts)]; return M.out(-24, tone=[('ls', 200, 2)])
@cue('M24', '6-9', end='6-9')
def M24(c):
    """只剩怀里那声铃。二胡远远地拉半句星空，看见底下那个小影子就不敢出声了"""
    h = t_hang(c); l = c.line('6-9', 0); a = .8; b = max(a + 2., l.t - .1); f = bend([(0, a), (1, a + (b - a) * .23), (3, a + (b - a) * .72), (4, b)]); M = Desk(h + .3, 'cosmos')
    M.add('铃音', glow(h + .1, 0, h), 0, -33, .25); M.add('旋胡', line('erhu', tune("6,:1/ 3:2~ 2:1.", 'D5', f, 0, .55), seed=8, expr=[(a, .55), (f(1.6), 1.), (f(3), .75), (b, .25)], bright=-1.5), 0, -28, .32, [('peak', 2600, -2, 1.)], pan=.08)
    c.mark(a, '二胡'); c.stop(h); return M.out(-29, say=[l])
@cue('M24b', since('6-9', t_hang, .1, 6.9), end='6-9')
def M24b(c):
    """“嗒”之后空半秒，小岛亮了：弦乐一个和弦，像窗子推开又轻轻掩上"""
    t = max(t_hang(c) + .22, near(c, '6-9', '岛亮|亮起', t_hang(c) - c.at('6-9') + .45, 1.)); Z = c.end('6-9'); M = Desk(t + 4.5, 'cosmos'); D = [(t, .15), (t + .45, .62), (t + .9, .5), (t + 1.7, .0)]
    for p, ms, lu, v in (('violas', ('D4', 'A4'), -27, 1), ('celli', ('D3', 'A3'), -28, 1), ('violins', ('F#5', 'D5'), -27, .8)): M.add(p, orch(p, [dict(t=t, d=1.55, m=midi(m), v=.6, fl='') for m in ms], dyn=[(x, y * v) for x, y in D], human=.004), 0, lu, .3)
    M.add('一点', st(ting(midi('A5'), .5)), t, -34, .4); c.mark(t, '小岛亮'); return upto(since0(M.out(-26), t), Z - .5, .5)      # 7-1 开头只有星空自己

# ———————————————————————————— 第七幕
@cue('M25', '7-1', end='7-1')
def M25(c):
    """星空自己在呼吸。观众不该发觉音乐开始了；说话时它屏住不动"""
    L = [c.line('7-1', i) for i in range(3)]; Z = c.end('7-1'); a = min(max(.05, enter(c, '7-1', 1.4) - .3), L[0].t - .1); d = Z - .1 - a; M = Desk(Z + .3, 'cosmos')
    v = choir(['D2', 'A2'], d, 'm', 'u', .35, 6, 1.6, 1.1, 5, False) + pad(choir(['D3'], d, 'm', None, .3, 4, 2.2, 1., 6, False) * .35, N(d + 1.1)); e = [(0, .55), (L[0].t - a, .75), (L[1].t - a, .85), (L[2].t - a - .2, 1.), (L[2].end - a, .8), (min(Z - .5, L[2].end + .5) - a, 1.), (Z - .5 - a, .9), (Z + .1 - a, .0)]
    M.add('哼', v * np.interp(T(len(v)), *np.array(e).T).astype(np.float32)[:, None], a, -30, .35, [('ls', 160, 2), ('peak', 420, 3, .8)]); M.add('底', fade(drone('D2', d + .2, .5, 9), 1.5, .4), a, -40, .1); return M.out(-27, [(0, 0), (Z - .4, 0), (Z + .1, -20)], say=L, depth=-1.)      # 人耳对 100Hz 以下不敏感：把哼鸣的第二层共振抬起来一点，小音箱上才听得见
@cue('M25b', '7-4', end='7-4')
def M25b(c):
    """“压着，就亮”：最低处的五度动了一下。听见的人会以为是自己的错觉"""
    l = c.line('7-4', 2); n = c.line('7-4', 3); a = l.t + .15; M = Desk(n.t + 1.2, 'cosmos'); M.add('顶', lift(n.t + 1, a, l.end + .1, n.t + .3, 12) + lift(n.t + 1, a, l.end + .1, n.t + .3, 0) * .35, 0, -34, .3); return M.out(-32)
@cue('M26', '7-7', end='7-7')
def M26(c):
    """黑里只有一声磬。光漏下来，这口气终于顶上去、站住了，化成满弦的 D 大和弦；笛子把笑主题慢慢吹一遍，走到「2」，等着。灯一抖，全都退开：他在笑"""
    l = c.line('7-7', 0); Q = near(c, '7-7', '磬|脸颊', 1.4); G = min(l.t - .6, near(c, '7-7', '笑抖|灯抖|抖起来', 8., 1.5)); A2 = G - .6; G1 = near(c, '7-7', '第一道光|进', Q - c.at('7-7') + 1.6, 1.2); S = max(G1 + .85, A2 - TWO * .92); Z = c.end('7-7'); b = (A2 - S) / TWO; f = bend([(0, S), (2, S + 2.03 * b), (4, S + 3.97 * b), (TWO, A2)]); M = Desk(Z + 3, 'hall')
    if not ext(c, '7-7', '磬'):
        from sfx import get
        M.add('磬', get('磬'), Q, -25, .1); c.mark(Q, '磬')
    c.mark(S, '光站住', True); c.mark(A2, '走到2', True)
    M.add('顶', lift(Z, G1 - .05, S - .05, f(2)), 0, -23.5, .35)
    H = harm("D3,A3,D4,F#4:2 B2,F#3,B3,D4:1 F#3,A3,D4,A4:1 G3,B3,D4,F#4:.75 G3,B3,D4,E4:.5 A3,B3,D4,E4:1.3", f, 0, .7); X = G + .7; D = [(S, .16), (S + .7, .55), (f(2), .5), (f(4), .78), (f(TWO), .9), (G, .6), (X, .0)]
    lo_ = lambda q: [{**n, 'd': min(n['d'], X - n['t'])} for n in q]; tail = lambda y: upto(y, X, .12)
    M.add('旋笛', line('dizi', tune("5,:.5 1:.5~ 5:.5 3:.5 6:.25 5:.25 3:.25 2:.25~ 3:1v | 5:.5 3:.25 2:.25 1:.25~", 'D5', f, 0, .62, 4, True) + [dict(t=A2, d=Z + 1.2 - A2, m=midi('E5'), v=.66, fl='v', g=None)], seed=11, expr=[(S, .7), (f(2), .85), (f(3), 1.), (f(4), 1.), (f(5), 1.1), (A2 + .3, 1.), (G, .8), (X, .42), (l.end, .3), (Z, .2), (Z + 1.2, .0)]), 0, -17, .32, DI, pan=-.05)
    M.add('旋箫', line('xiao', tune("5,:.5 1:.5~ 5:.5 3:.5 6:.25 5:.25 3:.25 2:.25~ 3:1v | 5:.5 3:.25 2:.25 1:.25~ 2:1", 'D4', f, 0, .5, 4, True), seed=12, expr=[(S, .7), (f(5), 1.), (G, .5), (X, 0.)]), 0, -25, .4, pan=.12)
    M.add('弦乐', tail(orch('violas', hi(H, 3), dyn=D) + orch('violins', harm("A4,D5:2 F#4,B4:1 A4,D5:1 B4,F#5:.75 B4,G5:.5 A4,D5:1.3", f, 0, .7), dyn=[(t, v * .85) for t, v in D])), 0, -24.5, .34, [('hp', 170), ('peak', 1200, -2, .7)]); M.add('大提', tail(orch('celli', harm("D3,A3:2 F#3,B2:1 D3,A3:1 D3,G3:.75 E3,B3:.5 E3,A3:1.3", f, 0, .7), dyn=D)), 0, -25, .25, [('hp', 110)]); M.add('低弦', tail(orch('basses', harm("D2:2 B1:1 A1:1 G1:.75 E2:.5 A1:1.3", f, 0, .7), dyn=D)), 0, -24.5, .1)
    v = voices(M.n, lo_([n for n in H if n['t'] > f(1.9)]), 'u', 'o', .55, 4, .7, 1., 6); M.add('人声', tail(v), 0, -27, .5); M.add('人声2', tail(voices(M.n, harm("-:4 F#4,A4,D5:.75 G4,B4,E5:.5 A4,B4,E5:1.3", f), 'o', 'a', .7, 4, .4, .8, 7)), 0, -27, .5)
    hp = [dict(t=f(x) + .01, d=.9, m=midi(m), v=v, fl='', g=None) for x, m, v in ((0, 'D3', .55), (.03, 'A3', .4), (.06, 'D4', .4), (.1, 'F#4', .45), (2, 'B3', .4), (2.5, 'F#4', .35), (3, 'A3', .4), (3.5, 'D5', .35), (4, 'G3', .55), (4.25, 'D4', .4), (4.5, 'B4', .45), (4.75, 'F#5', .45), (4.98, 'G4', .45), (TWO - .04, 'A3', .4), (TWO, 'E4', .5), (TWO + .05, 'B4', .4))]; M.add('筝', plucked('guzheng', hp, 0, seed=4, spread=.8), 0, -27, .35)
    M.add('水光', cloud(M.n / SR, [(S, 0), (f(1.5), 2), (f(4), 7), (f(TWO), 5), (G, 0)], 'D6', 'B6', (.15, .35), 6), 0, -36, .5, room='cosmos'); M.add('悬', orch('violin', [dict(t=A2 + .1, d=Z + 1 - A2, m=midi('E5'), v=.45, fl='')], dyn=[(A2, .1), (G, .4), (l.end, .32), (Z, .25), (Z + 1.1, 0)]), 0, -31, .4)
    return M.out(-18.5, [(0, 0), (S, -1.5), (f(2), -1), (f(4), 1.5), (f(TWO), 2), (G, 0), (X, -1), (Z, -4), (Z + 2, -9)], say=[l], depth=-1.)

# ———————————————————————————— 尾声
@cue('M27', '8-1', end='8-1')
def M27(c):
    """五百年是一只猴子坐在同一个地方。低音一年一年往下走，吃桃的节奏放慢了，一颗核一声“叮”，东一声西一声。安静下来，远处有箫问了半句"""
    a, l = c.line('8-1', 0), c.line('8-1', 1); Z = c.end('8-1'); Y = near(c, '8-1', '停在|清静|枝条', max(6., l.end + .35)); M = Desk(Z + 2.6, 'cosmos'); f = bend([(0, 0.), (4, Y), (8, Z + .6)])
    H = harm("G3,B3,D4,E4:1 F#3,A3,D4,E4:1 E3,G3,B3,F#4:1 D3,F#3,B3,E4:1 A3,D4,E4:2 G3,B3,D4,E4:2", f, 0, .55); D = dy(f, (0, .3), (.5, .42), (1, .3), (1.5, .44), (2, .32), (2.5, .46), (3, .34), (3.5, .42), (4, .26), (6, .34), (7.4, .18), (8.2, .0))
    M.add('弦乐', orch('violas', hi(H, 3), dyn=D) + orch('violins', harm("E5:4 D5:2 B4:2", f, 0, .5), dyn=D), 0, -26.5, .4, [('hp', 170)]); M.add('低弦', orch('celli', harm("G2:1 F#2:1 E2:1 D2:1 A2:2 G2:2", f, 0, .6), dyn=D), 0, -29, .2)
    tk = [a_ for a_ in ext(c, '8-1', '叮')]; b = (min(Z - .9, Y + 2.) - .5) / 7; P = {0: 'B5', 1: 'A5', 2: 'B5', 3: 'A5', 4: 'F#5', 5: 'E5', 6: 'D6'}; i = 0
    for e in BITE:
        t = .5 + e[0] * b
        if e[1] == '叮':
            if not tk: M.add('核', st(bell(midi(P[i]) + (12 if i % 3 == 1 else 0), .5, 'chime', seed=i), (-.7, .5, -.25, .75, -.5, .2, -.8)[i]), t, -30 - (i % 2) * 2, .5); c.mark(t, f'叮{i + 1}')
            i += 1
        else: M.add('年', orch('harp' if e[1] == '吐核' else 'celli_pizz', [dict(t=.01, d=.5, m=midi('D4' if e[1] == '吐核' else 'D3') + (-3 if t > Y * .55 else 0), v=.4, fl='')], length=1.6, human=0), t, -36, .4)
    for j, t in enumerate(tk): M.add('核', orch('celesta', [dict(t=0.01, d=1, m=midi(P[j % 7]), v=.45, fl='')], length=2.5, human=0), t, -34, .5); c.mark(t, f'叮{j + 1}')   # 导演已经摆好了每颗核：在他的叮底下添一点音高
    x0 = max(Y, l.end + .3); g = bend([(0, x0), (4, max(x0 + 2.6, Z - .3))]); M.add('旋箫', line('xiao', tune("6,:1 3:2~v 2:1.5", 'D5', g, 0, .5), seed=9, expr=[(x0, .7), (g(2), 1.), (g(4), .6), (g(5), .1)]), 0, -23.5, .45, pan=-.35)   # 箫是渐入的，不登记落点
    return upto(M.out(-25, say=[a, l]), Z - .7, .75)      # 8-2 没有音乐：虫声里自己散掉，不让剪辑去切它
def fifth(c): return near(c, '8-4', '拉开|急速|后拉', 3.2)
def spot(c, shot, keys, n, dflt, lo=-1., hi=1e9):
    """一串同类的落点（五座峰、三节骨头）：按先后取前 n 个；画面上少了就用默认补"""
    for k in keys.split('|'):
        h = sorted(x for x in c.hits(shot, k) if lo < x - c._at(shot) < hi)
        if len(h) >= n: return h[:n]
    return [c.missed(shot, keys, c.at(shot, x)) for x in dflt]
@cue('M28', since('8-3', t_qing83, .1, 5.7), end='8-4')
def M28(c):
    """接着那声磬长起来：一根弦上的 A，五根手指张开就是五个音往上走，伸个懒腰，骨头响三下也在调上。镜头一拉，吃桃的节奏回来了，这回是钟琴；星空主题第一次这么高兴。
    海自己圆住了，低音提琴得意地哼一句。金线进了耳朵，落在「2」上，不回家：还差一个挥手。最后一下拨弦是他掏耳朵"""
    O = c.at('8-4'); Z = c.end('8-4'); Zm = fifth(c); PK = spot(c, '8-4', '让开|峰', 5, (1.4, 1.6, 1.8, 2., 2.2)); BN = spot(c, '8-4', '骨头', 3, (2.52, 2.7, 2.88)); FU = near(c, '8-4', '全亮着|点亮|银河树', Zm - O + .35, .9); SEA = near(c, '8-4', '东海|抽出', 4.9, 1.6); RD = near(c, '8-4', '圆住|圆了', SEA - O + .86, 1.); E = max(Zm + 2.4, near(c, '8-4', '入耳', 7., 1.6)); IT = near(c, '8-4', '掏耳朵|掏', E - O + .32, 1.2)
    # 拍子：后拉到入耳正好放得下吃桃的八拍（126）。画面上的几下就近吸到最近的四分之一拍，拍子跟着松紧一点；差得太远的不迁就
    b0 = (E - Zm) / 8; q = [(0, Zm)]
    for t in (FU, SEA, RD):
        x = round((t - Zm) / b0 * 4) / 4
        if x - q[-1][0] >= .5 and 7.5 >= x and .8 < (t - q[-1][1]) / (x - q[-1][0]) / b0 < 1.25: q.append((x, t))
    f = bend(q + [(8, E)]); bt = lambda t: float(np.interp(t, [f(x / 8) for x in range(72)], [x / 8 for x in range(72)])); M = Desk(Z + 3, 'hall')
    M.add('一根弦', orch('violins', [dict(t=.05, d=Zm - .05, m=81, v=.4, fl='')], dyn=[(0, .02), (O - .2, .26), (O + .8, .4), (Zm - .1, .8)]), 0, -27, .4); M.add('山底', orch('celli', [dict(t=O - .6, d=Zm - O + .55, m=midi(m), v=.5, fl='') for m in ('D3', 'A3')], dyn=[(O - .6, .02), (O + .8, .4), (Zm, .85)]) + orch('basses', [dict(t=O, d=Zm - O - .05, m=38, v=.5, fl='')], dyn=[(O, .05), (Zm, .8)]), 0, -25, .25)
    # 五峰：6, 1 2 3 5，一根手指一件乐器，张开了就不收回去。三节骨头接着往上：6 2 3（绕开「1」：到家的那个音不给）
    pl = lambda m, v, i, p: lay_(N(3.5), (st(guzheng(midi(m) + 12, v, seed=i), p), 0), (st(guzheng(m, v * .9, seed=i + 9), p), 0))
    for i, (t, m, p) in enumerate(zip(PK, ('B3', 'D4', 'E4', 'F#4', 'A4'), ('violas', 'horns', 'violas', 'horns', 'violins'))):
        M.add('指', orch(p, [dict(t=t, d=Zm - t, m=midi(m), v=.6, fl='')], dyn=[(t, .3), (Zm, .9)], human=.003), 0, -25.5, .3); M.add('指筝', pl(m, .6 + .05 * i, i, -.6 + .3 * i), t, -23.5 + .7 * i, .3); c.mark(t, f'峰{i + 1}')
    for i, (t, m) in enumerate(zip(BN, ('B4', 'E5', 'F#5'))): M.add('骨', lay_(N(1.6), (st(string('pipa', midi(m), .75, .3, seed=i), .2 * (i - 1)), 0), (st(sanxian([dict(t=0., d=.2, m=midi(m) - 12, v=.7, fl='.', g=None)], i, .3), .2 * (i - 1)), 0)), t, -21.5 + .5 * i, .2); c.mark(t, f'骨头{i + 1}')
    M.add('铺开', gliss('guzheng', penta('A3', 'D7'), max(.2, Zm - BN[-1] - .04), .7, (-.7, .7)), BN[-1] + .06, -23, .3); M.add('滚', orch('timpani', [dict(t=Zm - .9 + i * .09, d=.2, m=45, v=.2 + .06 * i, fl='') for i in range(10)]), 0, -25, .2)
    ch = "G3,B3,D4,F#4:3 G3,B3,D4,G4:1 F#3,A3,D4,F#4:1.5 E3,G3,B3,D4:.5 G3,B3,E4:1 A3,C#4,E4,A4:1 A3,C#4,E4,A4:.5"; H = harm(ch, f, 0, .8); D = dy(f, (0, .9), (3, .8), (5, .9), (8, 1.), (8.5, .7)); S1 = tune("6:1^ 1':2v 6:1~ | 5:1.5^ 3:.5~ 2:2.4v", 'D4', f, 0, .9)
    M.add('旋弦', orch('violins', mv(S1, 12), dyn=D) + orch('violins2', S1, dyn=D) * .8, 0, -16.5, .28, [('peak', 2500, 1.5, .8)]); M.add('旋铜', orch('horns', S1, dyn=D) + orch('trumpet', S1, dyn=[(t, v * .7) for t, v in D]) * .5, 0, -18.5, .28); M.add('旋笛', line('dizi', tune("6:1^ 1':1 3':.5 2':.5 6:1~ | 5:.75^ 6:.25 5:.5 3:.5~ 2:1.25 3:.25 5:.25 6:.25 2':.45^", 'D5', f, 0, .75, 3), seed=6), 0, -21, .25, DI, pan=-.3)
    M.add('和弦', orch('violas_fast', [x for x in stab_(hi(H, 3), f, 'x.xxo.xo', 8)]), 0, -26.5, .18, [('hp', 180)]); M.add('合唱', voices(M.n, H, 'o', 'a', .8, 4, .3, 1.1, 8), 0, -25, .45); M.add('低拨', orch('celli_pizz', harm("G2:1 D3:.5 G2:.5 B2:1 G2:.5 A2:.5 D3:1 F#3:.5 E3:.5 B2:1 E3:.5 A2:.5 A2:.5", f, 0, .8)), 0, -23.5, .12)
    # 吃桃的节奏，一拍不差，换成钟琴和拨弦；当年的“咔嚓、噗、叮”，这回是一颗颗亮起来
    n8 = {'咔嚓': [], '吐核': [], '叮': []}; hh = lambda x: sorted(y['m'] for y in H if y['t'] - .02 <= f(x) < y['t'] + y['d'])
    for e in BITE: s = hh(e[0]); n8[e[1]].append(dict(t=f(e[0]), d=.5, m=(s[-1] + 24 if e[1] == '咔嚓' else s[1] + 12 if e[1] == '吐核' else deg(str(e[2]), 'D6') if e[0] < 7 else deg("2", 'D6')), v=.85 if e[1] == '咔嚓' else .7, fl=''))
    M.add('旋钟琴', orch('glock', n8['咔嚓'] + n8['叮'], human=.002), 0, -23.5, .25, [('hs', 6000, -4)], pan=.2); M.add('噗拨', orch('pizz', n8['吐核'] + mv(n8['咔嚓'], -12), human=.003), 0, -26, .15, pan=-.2)
    # 银河点亮：满把铃洒开。金线抽出、海圆住：各一把拨弦按在画面上
    M.add('点亮', cloud(FU + 1.8, [(FU, 40), (FU + .5, 22), (FU + 1.6, 0)], 'A5', 'D7', (.2, .5), 28, first=[(FU, 'D6'), (FU + .02, 'A6'), (FU + .04, 'F#6')]), 0, -22.5, .4, room='cosmos'); M.add('按', lay_(M.n, *[(pl(m, .8, i + 3, p), t + .010 * j) for i, (t, ms, p) in enumerate(((FU, ('D4', 'A4', 'D5'), 0), (SEA, ('G3', 'D4', 'B4'), .3), (RD, ('E4', 'B4', 'E5'), -.3))) for j, m in enumerate(ms)]), 0, -19.5, .25)
    s0 = max(1, min(4, bt(SEA))); hum = onto([{**x, 't': s0 + x['t'] / 2, 'd': x['d'] / 2} for x in parse(LONGGONG, 'D3', 60, 0, .85)], f); M.add('龙王', orch('basses', hum, dyn=dy(f, (s0, .9), (s0 + 4, 1.))) + orch('bassoon', hum, dyn=dy(f, (s0, .9), (s0 + 4, 1.))) * .9, 0, -21, .12, [('peak', 260, 2, .8)], pan=.25); M.add('低弦', orch('basses', harm(f"G1:{s0}", f, 0, .8), dyn=D), 0, -23, .1)
    M.add('堂鼓', drums('X..ox.o.x.oxx.x.X..ox.o.xxoxxxXX', f, 'tanggu', 0, .65, 1, (.1, -.1)), 0, -23.5, .14); M.add('大鼓', drums('X...............X.............x.X', f, 'dagu', 0, .8), 0, -20, .12); M.add('钹', drums('X...............o.......o.......', f, 'naobo', 0, .6, 1, (.35,)), 0, -26, .2)
    M.add('收', orch('horns', harm("A3,C#4,E4:.6", f, 8, .95)) + orch('violins', harm("E5,A5:.6", f, 8, .95)) + orch('basses_pizz', harm("A1:.5", f, 8, .95)), 0, -20, .3); M.add('入耳', pl('E4', .75, 2, -.1), E, -21, .25)
    M.add('余光', orch('violins', [dict(t=E + .2, d=Z - E - .3, m=midi(m), v=.4, fl='') for m in ('E5', 'A4')], dyn=[(E, .1), (E + .6, .35), (Z - .5, .15), (Z, .0)]), 0, -31, .5); M.add('掏耳朵', sanxian(at_("2:.09 3:.09 2:.5.", 'D4', 0, .7), 3, 1.2), IT, -23, .15)
    if not ext(c, '8-4', '叮'): M.add('叮', st(bell('E6', .7, 'chime', seed=1)), E, -25, .35)
    for t, x in ((Zm, '后拉'), (FU, '银河点亮'), (SEA, '金线抽出'), (RD, '海圆住'), (E, '金线入耳'), (IT, '掏耳朵')): c.mark(t, x)
    return M.out(-15.5, [(0, -8), (O, -7), (PK[0], -5.5), (Zm - .5, -3), (Zm, 0), (f(4), .3), (E, 1.), (E + .8, -4), (Z - .4, -11), (Z + .5, -20), (Z + 1.5, -40)])
def lay_(n, *ys): o = np.zeros((n, 2), np.float32); [place(o, y, t) for y, t in ys]; return o
def stab_(ch, f, pat, n, d=.13):
    """和弦切成节奏，跟着弹性拍子"""
    return [{**x, 't': f(i * .25), 'd': d, 'v': {'X': .95, 'x': .7, 'o': .5}[pat[i % len(pat)]]} for i in range(int(n * 4)) if pat[i % len(pat)] in 'Xxo' for x in ch if x['t'] - .01 <= f(i * .25) < x['t'] + x['d'] - .01]
WALK = "1,:.5 5,:.5 3:.5. 5,:.5 | 6,:.5 5,:.5 2:.5. 5,:.5"
@cue('M29', '8-5', end=('8-6', 4.))
def M29(c):
    """上路：三弦起了个走路的节奏，马铃打拍子。他问“要不要”，音乐停下来等。接着又走起来——这就是答应了。走远了，满天星底下还听得见一点"""
    a, q, k, w = c.line('8-5', 0), c.line('8-5', 1), c.line('8-6', 0), c.line('8-6', 1); X = c.at('8-6'); b = 60 / 92; t0 = near(c, '8-5', '噗|熄灯|烧尽', .85) + .55; M = Desk(w.end + 3, 'hall')
    n1 = max(2, int((q.t - .3 - t0) / b)); t0 = q.t - .3 - n1 * b if n1 * b > q.t - .3 - t0 else t0; f = lambda x: t0 + x * b; R = max(q.end + .2, near(c, '8-5', '拍子从这儿回来|走路的拍子', q.end - c.at('8-5') + .42, .8)); O7 = c.at('8-7', -.9); n2 = max(4, int((min(w.end + .1, O7) - R) / b)); g = lambda x: R + x * b
    s1 = [n for r in range(n1 // 4 + 1) for n in tune(WALK, 'D3', f, 4 * r, .5, r) if n['t'] < f(n1) - .05]; s1 = [n for n in s1 if n['t'] < f(n1 - .5) - .01] + [dict(t=f(n1 - .5), d=.4, m=midi('A2'), v=.4, fl='', g=None)]
    M.add('三弦', sanxian(s1, 0, None, -.1), 0, -26, .1); M.add('铃1', drums('x...o...' * (n1 // 2 + 1), f, jing, 0, .5)[:N(f(n1) - .05)], 0, -36, .2, pan=.4); c.mark(t0, '起步')
    s2 = [n for r in range(n2 // 4 + 1) for n in tune(WALK, 'D3', g, 4 * r, .62, 10 + r) if n['t'] < g(n2) - .05]; near_ = [n for n in s2 if n['t'] < X]; far = [n for n in s2 if n['t'] >= X]
    M.add('三弦2', sanxian(near_, 0, None, -.1), 0, -23.5, .1); M.add('旋琵', plucked('pipa', tune("5,:.5 1:.5 5:1.5 0:.5 6:.25 5:.25 3:.5 | 0:1 3:.5~ 2:.5 1:.5 2:1.5", 'D4', g, 0, .6, 3), .2, seed=3)[:N(X + 3)], 0, -23, .18); c.mark(R, '又走起来')
    pat = 'x...o...' * (n2 // 2 + 1); j = drums(pat, g, jing, 0, .6); i = N(X); M.add('铃2', j[:i], 0, -34, .2, pan=.4)
    if far: M.add('远三弦', eq(sanxian(far, 0, None, .1), ('lp', 2200), ('hp', 160)), 0, -31, .4, room='canyon'); M.add('远铃', eq(np.concatenate([np.zeros((i, 2), np.float32), j[i:N(g(n2))]]), ('lp', 5000)), 0, -38, .5, room='canyon', pan=.3)
    M.add('暖', orch('violas', harm("D4,A4:4 D4,F#4:4 A3,D4:6", g, 0, .4), dyn=[(R, .05), (g(2), .3), (X, .22), (w.end, .1), (w.end + 1.5, 0)]), 0, -31, .35)
    return M.out(-25, [(0, 0), (q.t, 0), (R, 1), (X - .3, 0), (X + .5, -4), (O7 - .2, -6), (O7 + .5, -16), (O7 + 1.6, -40)], say=[a, q, k, w])
def jing(vel=.6, seed=0):
    """马铃：一只小铜铃，里头的珠子晃两下"""
    y = np.zeros(N(.9), np.float32)
    for t, v in ((0, 1.), (.085, .45), (.15, .22)): place(y, bell(98 + (seed % 2) * .3, .45 * v + .1, 'chime', .7, seed), t, v)
    return eq(y, ('lp', 7500)) * vel
@cue('M30', since('8-7', t_stop87, -(GAP + 1) * BT - .1, -2.), end='8-7')
def M30(c):
    """和 6-1 一模一样：同一支乐队、同一份谱。观众的手也停在半空"""
    S = t_stop87(c); f = lambda x: S - GAP * BT + x * BT; M = Desk(S + .3, 'hall'); band_(M, f); M.add('起脚', drums('x.o-', f, 'bangu', -1, .5, pans=(.2,)), 0, -31, .08); c.mark(f(0), '笑主题'); c.stop(S); return M.out(-17, [(0, -3), (f(3), 0), (S, 2)])
@cue('M30b', since('8-7', t_stop87, .3, 2.3), end='8-7')
def M30b(c):
    """手落下。竹笛，「5, 1」，就这两个音。底下的弦乐薄得像天刚亮"""
    F = t_fall(c); h2 = [h for k in ('第二', '挥到头', '大挥') for h in c.hits('8-7', k) if F + .3 < h < F + 1.]; b = h2[0] - F if h2 else .56;      # 两下大挥，各踩一个音
    Z = c.end('8-7'); e = max(F + 2.6, Z - .1); M = Desk(Z + 3, 'hall'); c.mark(F, '5,'); c.mark(F + b, '1')
    M.add('旋笛', lin('dizi', [dict(t=F, d=b, m=midi('A4'), v=.62, fl='', g=None), dict(t=F + b, d=e - F - b, m=midi('D5'), v=.72, fl='v', g=None)], seed=3, expr=[(F, .85), (F + b, 1.), (F + b + .7, .9), (e - .8, .5), (e, .1)]), 0, -21, .28, DI, pan=-.1)
    D = [(F, .06), (F + b, .2), (F + 2, .42), (Z, .5), (Z + .8, .3), (Z + 2.2, 0)]
    M.add('弦乐', orch('violins', [dict(t=F + b - .05, d=Z + 1.8 - F - b, m=midi(m), v=.4, fl='') for m in ('F#4', 'A4')] + [dict(t=F + 1.9, d=Z + .4 - F, m=midi('D5'), v=.35, fl='')], dyn=D) + orch('violas', [dict(t=F, d=b, m=midi('E4'), v=.4, fl=''), dict(t=F + b, d=Z + 1.7 - F - b, m=midi('D4'), v=.4, fl=''), dict(t=F, d=Z + 1.8 - F, m=midi('A3'), v=.4, fl='')], dyn=D), 0, -29, .42, [('hp', 170)]); M.add('底', orch('celli', [dict(t=F + b, d=Z + 1.6 - F - b, m=50, v=.4, fl='')], dyn=D), 0, -32, .2)
    return since0(M.out(-23), F)
@cue('M31', '8-8', end='8-8')
def M31(c):
    """黑里睁开两只弯眼睛，一声很小的拨弦。镜头升起来，星空主题终于落到宫音；它没有停在那儿，跟着两点光越走越轻，轻到分不出哪一颗是他"""
    l = c.line('8-8', 2); Z = c.end('8-8'); O = near(c, '8-8', '睁开|拨弦|眼睛', l.end - c.at('8-8') + .35); G = near(c, '8-8', '噗笑|抖|噗', c.dur('8-8') - 1.8, 2.); X = min(Z - .3, max(G + 1.05, near(c, '8-8', '切黑|停', G - c.at('8-8') + 1.15))); a = O + .55; b = min(.86, max(.6, (G - 2.35 - a) / 4)); f = bend([(0, a), (3, a + 2.95 * b), (4, a + 4.05 * b), (6, max(a + 6 * b, G))]); M = Desk(X + .3, 'cosmos')
    M.add('拨', st(string('guqin', midi('D4'), .5, harm=True, seed=2)), O, -28, .35); M.add('拨2', st(guzheng('A4', .35, seed=3), .15), O + .03, -33, .35); c.mark(O, '睁眼'); c.mark(a, '箫起')
    # “噗”之前全静留满一秒（H_ 起），其余都给“走远”：从 8.9 秒起自己一路轻下去，不靠静默闸门去关它
    H_ = G - 1.; W = lambda t: c.at('8-8', t); e = [(a, .8), (f(2), 1.), (f(4), .85), (f(5), .5), (H_ - .15, .15), (H_, 0.)]; M.add('旋箫', line('xiao', tune("3:1~ 5:1v 2:1.5 3:.5~ | 1:6v", 'D5', f, 0, .62), seed=14, expr=e), 0, -22, .42, pan=-.05)
    H = harm("F#3,A3,C#4:1.98 A3,C#4,E4:1.98 A3,D4,F#4:2.6", f, 0, .55); D = [(a, .12), (f(2), .4), (f(4), .45), (f(5), .25), (H_ - .15, .08), (H_, 0)]; M.add('弦乐', orch('violas', H, dyn=D) + orch('violins', harm("C#5:2 E5:2 D5,A5:2.6", f, 0, .5), dyn=D), 0, -26.5, .42, [('hp', 170)]); M.add('低弦', orch('celli', harm("F#2:2 A2:2 D3,D2:2.4", f, 0, .55), dyn=D), 0, -28, .2)
    M.add('远声', voices(M.n, [{**n, 'd': min(n['d'], H_ - .1 - n['t'])} for n in harm("-:2 A3,C#4,E4:2 A3,D4,F#4:2.4", f) if n['t'] < H_ - .5], 'u', None, .4, 3, .8, .9, 9), 0, -31, .6); M.add('星', cloud(M.n / SR, [(f(1), 0), (f(3), 5), (f(4.3), 6), (H_ - .4, 1), (H_ - .2, 0)], 'D6', 'B6', (.15, .35), 12), 0, -37, .6)
    c.stop(X); return upto(since0(M.out(-24, [(0, 0), (W(8.9), 0), (W(9.4), -2.5), (W(9.8), -5), (W(10.3), -13), (W(10.6), -23), (H_, -40), (X, -60)]), O), H_, .1)      # 星抖起来之前全空了：那一声“噗”要落在什么都没有的地方

# ———————————————————————————— 片尾曲：取经路上
def end_credits(sec=70):
    """走路的速度。三弦琵琶马铃起头（一个人、一匹马），竹笛吹悟空，弦乐接星空，两条旋律并排走一段；最后剩竹笛一个人，把笑主题从头到尾吹一遍，两个音落得踏踏实实。再加一声“噗”"""
    from sfx import get
    tail = 5.; bl = .56; b = (sec - tail - 8 * bl - 1.7) / 80; f = lambda x: .25 + x * b; f2 = lambda x: f(2 * x); M = Desk(sec, 'hall'); A, B, C, Z = 16, 32, 48, 80; D1 = f(Z) + 1.3; lf = lambda x: D1 + x * bl
    n0 = parse(LAUGH, 'D5', 60); tot = n0[-1]['t'] + n0[-1]['d']
    # 底：三弦走路，低拨弦踩着脚印，马铃一步两响
    ch = "D3,A3,D4,F#4:4 G2,D3,B3,D4:4 D3,A3,D4,F#4:4 A2,E3,A3,C#4:4 | " + WUKONG_CH.split('|')[0].split('G2,D3,A3,B3')[0] + "| " + "B2,F#3,D4,F#4:4 G2,D3,A3,B3:4 D3,A3,E4,F#4:4 A2,E3,A3,C#4:4 | G2,D3,B3,F#4:8 E2,B2,G3,D4:8 F#2,D3,A3,C#4:4 A2,E3,A3,C#4:4 D3,A3,D4,F#4:6 D3,A3,D4,F#4:2"; H = harm(ch, f, 0, .7); at = lambda x: sorted(y['m'] for y in H if y['t'] - .02 <= f(x) < y['t'] + y['d'] - .02)
    w = []; r = rng('walk'); G_ = ('x.xxx.xx', 'xxx.x.xx', 'x.xxxxx.', 'x.x.x...'); GB = ('x..xx.x.', 'x...x.xx', 'x..xx.x.', 'x.x.x...')   # 走路不是数拍子：四小节一口气，末一小节总要歇歇脚；弦乐接过去时三弦让出一半
    for i in range(int(Z / .5) - 2):
        x = i * .5; m = at(x); bar = i // 8; k = i % 8; p = (0, 1, 2, 1, 0, 1, 3 if bar % 2 else 2, 1)[k]
        if m and (GB if B <= x < C else G_)[bar % 4][k] == 'x': w.append(dict(t=f(x) + r.normal(0, .007), d=b * .5, m=m[min(p, len(m) - 1)], v=(.68 if k == 0 else .56 if k == 4 else .42 if i % 2 else .5) * r.uniform(.86, 1.1), fl='~' if (bar % 4, k) == (1, 6) else '.' if k == 2 else '', g=m[1] - 2 if (bar % 4, k) == (2, 4) and len(m) > 1 else None))
    e = lambda y, *p: y * np.interp(T(len(y)), *np.array(p, float).T).astype(np.float32)[:, None]
    M.add('三弦', e(sanxian(w, 0, None, -.25), (0, 1.), (f(A - .5), 1.), (f(A + 1), .68), (f(C), .62), (f(Z), .6)), 0, -23.5, .1); M.add('马铃', e(drums('x...o...' * 38, f, jing, 0, .6), (0, 1.), (f(A), .8), (f(C), .55), (f(Z), .5)), 0, -33, .2, pan=.45); M.add('蹄', drums('.' * 32 + ('..o...o-' * 3 + '..o.....') * 3 + '.' * 64 + ('..o...o-' * 3 + '..o.o...') * 3 + '..o...o-' * 5, f, 'ban', 0, .5, pans=(.3, .4)), 0, -33, .15)
    M.add('低拨', orch('basses_pizz', [{**x, 'm': x['m'] - 12, 'd': b} for x in low(H) if x['t'] > f(3)] + [{**x, 'm': x['m'] - 5, 't': x['t'] + 2 * b, 'd': b, 'v': .5} for x in low(H) if x['d'] > 3 * b and (f(A - .1) < x['t'] < f(B - 4.1) or x['t'] > f(C - .1))]), 0, -24.5, .08)
    # 琵琶先哼个头：悟空的「5, 1 5」，走着走着自己笑一下
    M.add('旋琵', plucked('pipa', tune("0:4 5,:.5 1:.5 5:1.5v 3:.5 2:.5 3:.5 | 5,:.5 1:.5 6:.5 5:.5 3:1 2:.5 1:.5 | 2:1.5 3:.25 2:.25 5,:2v", 'D4', f, 0, .66, 1), .15, seed=2), 0, -19, .16)
    W1 = tune(WUKONG_A.replace('5:2t', '5:1.7'), 'D5', f, A, .68, 3); M.add('旋笛', line('dizi', W1, seed=3, expr=[(f(A), .8), (f(A + 9), 1.), (f(B), .85)]), 0, -16, .2, DI, pan=-.12); M.add('琵琶和', plucked('pipa', [x for x in stab_(hi([y for y in H if f(A) - .05 < y['t'] < f(C)], 2), f, '..o...x.', C) if x['t'] > f(A)], .3, seed=6), 0, -31, .15)
    # 弦乐把星空接过去：一步一个音，从容
    SA = tune(STAR_A, 'D4', f, B, .7); DS = dy(f, (B, .4), (B + 6, .7), (B + 13, .85), (C, .6)); M.add('旋弦', orch('violins', mv(SA, 12), dyn=DS) + orch('violas', SA, dyn=DS), 0, -17.5, .28); M.add('旋胡', line('erhu', [{**x, 'fl': x['fl'].replace('v', '')} for x in SA], seed=5, expr=dy(f, (B, .6), (B + 10, 1.), (C, .7))), 0, -22.5, .28, pan=.15)
    M.add('答笛', line('dizi', tune("0:3.5 5:.25 6:.25 | 0:3 3:.25 5:.25 6:.5 | 0:6 0:.5 1':.5 6:.5 5:.5", 'D5', f, B, .5, 7), seed=9), 0, -25.5, .3, pan=-.35)
    # 两条旋律并排走：悟空在上，星空在下，一拍对两拍，一起到家
    W2 = tune(WUKONG_A + ' | ' + WUKONG_B.replace('1:2^', '1:1.8v'), 'D5', f, C, .74, 4); S2 = tune(STAR_HOME, 'D4', f2, C / 2, .85); DC = dy(f, (C, .55), (C + 12, .75), (C + 25, 1.), (Z - 3, .9), (Z, .35)); M.add('旋笛2', line('dizi', W2, seed=13, expr=dy(f, (C, .8), (C + 16, .9), (C + 27, 1.1), (Z, .8))), 0, -16.5, .2, DI, pan=-.2); M.add('旋弦2', orch('celli', S2, dyn=DC) + orch('violins', mv(S2, 12), dyn=DC) * .9 + orch('horns', [x for x in S2 if x['t'] > f(C + 15.5)], dyn=DC) * .7, 0, -17.5, .28); M.add('旋胡2', line('erhu', [{**x, 'fl': x['fl'].replace('v', '')} for x in S2], seed=15, expr=dy(f, (C, .7), (C + 25, 1.), (Z, .6))), 0, -21.5, .28, pan=.2)
    HC = [x for x in H if x['t'] > f(B) - .05]; M.add('铺弦', orch('violas', hi(HC, 3), dyn=dy(f, (B, .3), (C, .45), (C + 24, .8), (Z, .2))), 0, -27, .3, [('hp', 180)]); M.add('筝', plucked('guzheng', [{**x, 'fl': '', 'g': None} for x in [dict(t=f(C + i * .5) + r.normal(0, .005), d=b, m=(at(C + i * .5) + [m + 12 for m in at(C + i * .5)])[(0, 2, 4, 6, 5, 7, 6, 3)[i % 8]], v=.5 * r.uniform(.85, 1.1)) for i in range(int((Z - C) * 2) - 4)]], -.35, seed=8), 0, -27, .22)
    M.add('人声', voices(M.n, [x for x in H if f(C + 15) < x['t'] < f(Z - 2.5)], 'u', 'o', .6, 4, .8, 1.4, 20), 0, -27, .45); M.add('堂鼓', drums('X.......o.....x.X.......o...o.x.' * 4, f, 'tanggu', C, .5, 1, (.1, -.1)), 0, -26, .12); M.add('大鼓', drums('X...............' * 7, f, 'dagu', C + 4, .6, 2)[:N(f(Z))], 0, -24.5, .1)
    # 只剩竹笛一个人。从头到尾，一个音也不缺
    lg = [{**x, 't': lf(x['t']), 'd': x['d'] * bl} for x in parse(LAUGH, 'D5', 60, 0, .72)]; lg[0]['fl'] += '^'; lg[2]['g'] = lg[2]['m'] + 2; lg[8]['fl'] = ''; lg[9]['g'] = lg[9]['m'] + 2; lg[-2]['t'] += .03; lg[-1].update(t=lg[-1]['t'] + .07, d=1.5, fl='v'); M.add('旋独笛', lin('dizi', lg, seed=21, expr=[(D1, .9), (lf(4), 1.), (lf(tot - 1), 1.), (lf(tot) + .5, .7), (lf(tot) + 1.1, .3)]), 0, -18.5, .2, DI)
    e1 = lg[-1]['t']; M.add('落地', st(guzheng('D3', .5, seed=1)) + pad(st(guzheng('A3', .35, seed=2), .1), len(guzheng('D3', .5, seed=1))), e1, -28, .2); M.add('落地鼓', st(tanggu(.4, 1)), e1, -31, .15)
    y = M.out(-16, [(0, -2.5), (f(A), -1), (f(B), -.5), (f(C), 0), (f(C + 24), 2), (f(Z - 1), 1), (D1, -1.5), (sec, -1.5)]); p = get('噗笑', None, 0); p = loud(st(p) if p.ndim == 1 else p, -24); z = min(sec - 1.5, e1 + 2.75); y = fade(place(y, p, z), .01, .3); end_credits.marks = [(f(0), '起步'), (f(A), '悟空'), (f(B), '星空'), (f(C), '两条旋律'), (D1, '独笛'), (lg[-2]['t'], '5,'), (e1, '1'), (z, '噗')]; return y
if __name__ == '__main__':
    import time
    t = time.time(); s = float(sys.argv[1]) if len(sys.argv) > 1 else 70.; [os.makedirs(WORK + d, exist_ok=True) for d in ('/score', '/final')]; y = end_credits(s); y = limiter(y * db(-16 - lufs(y)), -1.5); [sf.write(WORK + d + '/end.wav', y, SR, subtype='PCM_24') for d in ('/score', '/final')]; print(f'end.wav {len(y) / SR:.1f}s {lufs(y):.1f} LUFS 峰 {truepeak(y):.1f} 用时 {time.time() - t:.0f}s　' + ' '.join(f'{b}@{a:.2f}' for a, b in end_credits.marks)); spec_png([('end', y)], WORK + '/score/end.png', w=1600, h=380)
