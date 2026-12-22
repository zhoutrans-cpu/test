"""三个主题动机与编配。用法: python -I themes.py [wukong|heaven|star|final …] → WORK/wav/th_*.wav

动机关系（之后所有变奏的根）——全片只有一粒种子：上行五度再退一步  「6, 3 2」
  星空/女娲  6, 3 2      慢，箫/二胡，D 宫系统里的羽调（B D E F# A），句尾悬着，不落主音
  天庭       6, 3 2 3 6, 同一粒种子被“冻住”：节奏方正、平行五度、改到 F 宫（D 羽，小调色彩），铜管与编钟
  悟空       5, 1 5      把五度拆成四度+五度一跃八度，再翻跟头落下来：D 宫，附点、切分、句句抬头
  笑主题     5, 1 5      悟空动机的小孩版：八拍，跳音，最后两个音「5, 1」落稳；拿掉它们，句子就悬在 2 上（6-1、7-7 缺，8-7 补）
  对位       悟空 132 拍、星空 66 拍，音列相同：星空一拍 = 悟空两拍，八小节对四小节，可直接叠放（见 final）
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from inst import *
# ——— 谱面（简谑记号见 inst.parse；1 = 各自的宫音）
WUKONG_A = "5,:.5 1:.5 5:1^ 6:.25 5:.25 3:.5 5:1 | 6:.5^ 1':.5 5:.5 3:.25 2:.25 1:.5 2:.5 5,:1 | 5,:.5 1:.5 5:1^ 6:.25 1':.25 2':.5 1':1 | 2':.5^ 3':.25 2':.25 1':.5 6:.5 5:2t"
WUKONG_B = "3':1^ 2':.5 1':.5 6:.5 1':.5 5:1 | 6:.5 5:.25 3:.25 2:.5 3:.5 5:1 1':1/ | 2':.5^ 1':.5 6:.5 5:.5 3:.5 5:.5 6:.25 5:.25 3:.5 | 2:.5 3:.25 2:.25 5,:.5 2:.5 1:2^"
WUKONG_CH = "D3,A3,D4,F#4:4 B2,F#3,B3,D4:4 G2,D3,B3,D4:4 A2,E3,A3,C#4:4 G2,D3,A3,B3:4 F#2,D3,A3,D4:4 E2,B2,G3,D4:4 A2,E3,A3,C#4:2 D3,A3,D4,F#4:2"
HEAVEN = "6,:2 3:2 | 2:1.5 3:.5 6,:2 | 6:2 5:1 3:1 | 2:3 0:1 | 6,:2 3:2 | 5:1.5 6:.5 3:2 | 2:1 1:1 6,:1 5,:1 | 6,:4"
HEAVEN_CH = "D3,A3,D4,A4:4 G2,D3,A3,D4:4 A#2,F3,A3,D4:4 G2,D3,G3,A3:4 D3,A3,D4,A4:4 C3,G3,D4,E4:4 A#2,F3,C4,D4:2 C3,G3,D4:2 D3,A3,D4,E4,A4:4"
STAR_A = "6,:1 3:2~ 2:1 | 1:1.5 2:.5 6,:2v | 6,:1 3:1.5 5:.5~ 6:1 | 5:1~ 3:3v"
STAR_B = "6:1 1':2v 6:1~ | 5:1.5 3:.5~ 2:2 | 3:1~ 2:1 1:1 5,:1 | 6,:4v"
STAR_HOME = "6:1 1':2v 6:1~ | 5:1.5 3:.5~ 2:2 | 3:1~ 5:1 2:1.5 3:.5~ | 1:4v"   # 结尾版：终于落到宫音
STAR_CH = "B2,F#3,D4:4 G2,D3,A3,B3:4 D3,A3,E4,F#4:4 A2,E3,D4:4 G2,D3,B3,F#4:4 E2,B2,G3,D4:4 F#2,C#3,A3:2 A2,E3,B3:2 B2,F#3,C#4,D4:4"

LAUGH = "5,:.5. 1:.5. 5:.5. 3:.5. 6:.25 5:.25 3:.25 2:.25 3:1. | 5:.5. 3:.25 2:.25 1:.5. 2:1.5 5,:1 1:1"   # 最后两个音 = 「5, 1」（第 7、8 拍）
LAUGH_END = "5,:1 1:2"
BITE = [(0, '咔嚓'), (1, '吐核'), (1.5, '叮', 5), (2, '咔嚓'), (2.75, '叮', 3), (3, '吐核'), (3.5, '叮', 6), (4, '咔嚓'), (4.5, '咔嚓'), (5, '吐核'), (5.5, '叮', 5), (6, '叮', 3), (6.5, '叮', 2), (7, '叮', 1)]  # 吃桃的固定节奏（拍, 声, 度数）：4-2 原速，8-1 放慢许多倍，8-4 换钟琴
class Mix:
    """按响度（LUFS）摆每条分轨的混音台：听不到，所以用响度而不是推子说话"""
    def __init__(s, sec, room='hall'): s.n = N(sec); s.dry = np.zeros((s.n, 2), np.float32); s.send = {}; s.room = room; s.log = []
    def add(s, name, x, t=0., lu=-24, send=.18, bands=(), pan=0., room=None, width=0.):
        x = st(x, pan, width, name) if x.ndim == 1 or pan else x; x = eq(x, *bands) if bands else x; l = lufs(x); g = db(lu - l) if l > -70 else 0; y = np.zeros((s.n, 2), np.float32); place(y, x, t, g); s.dry += y; r = room or s.room; s.send.setdefault(r, np.zeros((s.n, 2), np.float32)); s.send[r] += y * send; s.log.append((name, round(lu, 1), round(centroid(x)))); return s
    def out(s, target=-16., arc=None, tone=()):
        """arc=[(秒, dB)]：整段的起伏。电影配乐要有呼吸，不能一条平线"""
        o = s.dry.copy()
        for r, b in s.send.items(): o += conv(eq(b, ('hp', 180)), room_ir(r))[:s.n]
        if arc: q = np.array(arc, float); o = o * db(smooth(np.interp(T(s.n), q[:, 0], q[:, 1]).astype(np.float32), .4))[:, None]
        return master(eq(o, *tone) if tone else o, target)
def master(o, target=-16., ceil=-1.5):
    """轻压、粘合、限幅到目标响度"""
    o = eq(o, ('hp', 26), ('peak', 280, -1., .8), ('hs', 9000, 1.)); o = loud(o, target); o = comp(o, -16, 1.8, .02, .2, 8); 
    for _ in range(3): o = o * db(target - lufs(o)); o = limiter(o, ceil)
    return o
def beats(pat, bars, bpm, fn, vel=.8, seed=0, pans=(0,), swing=0.):
    """节奏型：'x..o' 一字符=十六分音符；X 强 x 中 o 弱"""
    s = 15 / bpm; pat = pat.replace(' ', '').replace('|', ''); L = len(pat); buf = np.zeros((N(bars * 16 * s + 3), 2), np.float32); r = rng(('bt', seed, fn)); V = {'X': 1., 'x': .72, 'o': .45, '-': .25}
    for i in range(int(bars * 16)):
        c = pat[i % L]
        if c in V: v = V[c] * vel * r.uniform(.92, 1.05); place(buf, st(hit(fn, v, i), pans[i % len(pans)]), i * s + (swing * s if i % 2 else 0) + r.normal(0, .004) * (i > 0))
    return buf
def arp(kind, ch, bpm, pat, rate=.25, vel=.5, seed=0, pan=0., oct=0):
    """按和弦分解：pat 为和弦音序号串"""
    o = []; bars = {}; 
    for n in ch: bars.setdefault(round(n['t'], 3), []).append(n)
    r = rng(('arp', seed))
    for t, ns in sorted(bars.items()):
        ms = sorted(n['m'] for n in ns); ms = ms + [m + 12 for m in ms] + [m + 24 for m in ms]; d = ns[0]['d']; k = int(round(d / (60 / bpm) / rate))
        for i in range(k):
            c = pat[i % len(pat)]
            if c != '.': o.append(dict(t=t + i * rate * 60 / bpm + r.normal(0, .005) * (i + t > 0), d=rate * 60 / bpm * 1.5, m=ms[int(c)] + 12 * oct, v=vel * (1.15 if i % 4 == 0 else .85) * r.uniform(.9, 1.1), fl='', g=None))
    return plucked(kind, o, pan, seed=seed, spread=.9)
def low(ch, k=1, up=0): 
    """取每个和弦最低的第 k 个音做低音声部"""
    b = {}; 
    for n in ch: b.setdefault(round(n['t'], 3), []).append(n)
    return [{**sorted(v, key=lambda n: n['m'])[k - 1], 'm': sorted(n['m'] for n in v)[k - 1] + up} for _, v in sorted(b.items())]
def hi(ch, k): 
    b = {}; 
    for n in ch: b.setdefault(round(n['t'], 3), []).append(n)
    return [n for v in b.values() for n in sorted(v, key=lambda n: -n['m'])[:k]]
def stab(ch, bpm, pat, d=.22):
    """把和弦切成节奏"""
    o = []; b = {}; s = 15 / bpm
    for n in ch: b.setdefault(round(n['t'], 3), []).append(n)
    for t, v in b.items():
        for i in range(int(round(v[0]['d'] / s))):
            c = pat[(int(round(t / s)) + i) % len(pat)]
            if c in 'Xxo': o += [{**n, 't': t + i * s, 'd': d, 'v': {'X': .95, 'x': .7, 'o': .5}[c]} for n in v]
    return o
def aug(notes, k): return [{**n, 't': n['t'] * k, 'd': n['d'] * k} for n in notes]                    # 放宽/压缩时值
def inv(notes, axis=None): a = notes[0]['m'] if axis is None else midi(axis); return [{**n, 'm': 2 * a - n['m']} for n in notes]  # 倒影
def cut(notes, a, b): return [{**n, 't': n['t'] - a} for n in notes if a - 1e-6 <= n['t'] < b - 1e-6]           # 取片段（秒）
def snap(notes, key='D4', scale=(0, 2, 4, 7, 9)):
    """把音吸附到某个调式（倒影、转调之后收回五声）"""
    k = midi(key) % 12; f = lambda m: min((m + d for d in (0, -1, 1, -2, 2)), key=lambda x: ((x - k) % 12 not in scale, abs(x - m))); return [{**n, 'm': f(n['m'])} for n in notes]
mv = lambda notes, dm=0, dt=0.: [{**n, 'm': n['m'] + dm, 't': n['t'] + dt, 'g': None if n.get('g') is None else n['g'] + dm} for n in notes]

def wukong(bpm=132, lead='dizi', full=True):
    """悟空主题：四击头亮相 → A 段笛与琵琶 → B 段唢呐加入、鼓全开 → 一锣收"""
    b = 60 / bpm; I = 8 * b; M = Mix(I + 32 * b + 3.2, 'hall'); A = tempo(parse(WUKONG_A, 'D5', bpm, vel=.75), 0, 1, .005); B = tempo(parse(WUKONG_B, 'D5', bpm, 16 * b, .85), 0, 2, .005); ch = chords(WUKONG_CH, bpm, v=.75); chB = [n for n in ch if n['t'] >= 16 * b - .01]
    lg, _ = luogu("多:.25 多:.25 大:.5 台:1 仓:1.5 才:.5 仓:1 才:.5 台:.5 仓:2", bpm, seed=3); M.add('四击头', lg, 0, -17, .16)
    M.add('扫弦', gliss('guzheng', penta('A3', 'D6'), 2.2 * b, .7), I - 2.3 * b, -24, .25)
    ld = line(lead, A + B, seed=4); M.add('笛', ld, I, -17.5, .22, [('peak', 3000, 1.5, 1.)], pan=-.12)
    M.add('琵琶', plucked('pipa', tempo(mv([{**n, 'fl': n['fl'].replace('t', '*')} for n in A + B], -12), 0, 5, .006), .3), I, -21.5, .14)
    M.add('唢呐', line('suona', mv(B, -12), seed=7), I, -22.5, .24, pan=.2)
    M.add('筝', arp('guzheng', ch, bpm, '0214325413524312', .25, .5, 3, -.35), I, -25, .2)
    M.add('低拨', orch('celli_pizz', stab(low(ch), bpm, 'x.....x.x..x..x.')), I, -24, .1)
    M.add('低音', orch('basses_pizz', stab(low(ch, 1, -12), bpm, 'x.....x.x.......')), I, -24, .06)
    M.add('中弦', orch('violas_fast', stab(hi(ch, 3), bpm, 'x.xxo.xoX.xxo.xo', .12), dyn=[(0, .5), (16 * b, .7), (32 * b, .95)]), I, -25, .16, [('hp', 180)])
    M.add('小提琴', orch('violins_fast', mv(hi(chB, 2), 12), dyn=[(0, .4), (16 * b, .5), (30 * b, 1)]), I, -26, .25, [('hp', 250)])
    M.add('圆号', orch('horns', stab(hi(chB, 2), bpm, 'X.....x.X.......', .38), dyn=[(0, .8), (32 * b, 1.)]), I, -24.5, .25)
    dr = 'X..ox.o.X.oox.x.'; M.add('堂鼓', beats(dr, 7.5, bpm, 'tanggu', .75, 1, (.1, -.1)), I, -21.5, .14); M.add('大鼓', beats('X.......x..x....', 7.5, bpm, 'dagu', .85, 2), I, -20, .12); M.add('板', beats('..o.x.o...o.x.oo', 7.5, bpm, 'bangu', .6, 3, (.35,)), I, -29, .1); M.add('钹', beats('....o.......x...', 3.5, bpm, 'naobo', .5, 4, (.4,)), I + 16 * b, -28, .16)
    e, _ = luogu("仓:.5 才:.5 仓:3", bpm, seed=9); M.add('收', e, I + 30 * b, -17, .2); return M.out(arc=[(0, 1), (I, -2.5), (I + 15 * b, -1.5), (I + 16.5 * b, 1), (I + 32 * b, 1.5)]), M
def laugh(bpm=126, whole=True, soft=False, key=None, drum=True):
    """笑主题。whole=False 缺最后两个音，第六拍处干净切断、没有余响；soft=True 慢板温柔版（箫+筝）"""
    b = 60 / bpm; k = key or ('D4' if soft else 'D5'); A = parse(LAUGH, k, bpm, vel=.7); A = A if whole else A[:-2]; M = Mix(8 * b + (3.5 if whole else 0) if whole else 6 * b, 'canyon' if soft else 'hall')
    M.add('笛', line('xiao' if soft else 'dizi', [{**n, 'fl': n['fl'].replace('.', '')} for n in A] if soft else A, length=M.n / SR, seed=3), 0, -18, .3 if soft else .16)
    acc = parse("1,:.5 5,:.5 3:.5 5,:.5 6,,:.5 3,:.5 1:.5 3,:.5 | 5,,:.5 2,:.5 5,:.5 2,:.5 6,,:.5 3,:.5" + (" 5,,:.5 5,:.5 1,:1" if whole else ""), 'D4', bpm, vel=.45)
    M.add('拨', plucked('guzheng' if soft else 'pipa', acc, -.2, length=M.n / SR), 0, -25, .2)
    if drum and not soft: M.add('板鼓', beats('x..ox.o.x.oox.' + ('..X...X.' if whole else ''), .75 if not whole else 1.9, bpm, 'bangu', .7, 3, (.2,)), 0, -27, .1); M.add('低拨', orch('celli_pizz', [n for n in mv(acc, 0) if abs((n['t'] / b) % 2) < .01], length=M.n / SR), 0, -26, .1)
    y = M.out(-18); return (fade(y, .003, 1.2) if whole else fade(y, .003, .03)), M
def bite(bpm=126, bells=False, key='D6', bars=1):
    """吃桃节奏。bells=True 换成钟琴+拨弦（8-4）"""
    from sfx import get; b = 60 / bpm; o = np.zeros((N(8 * b * bars + 3), 2), np.float32)
    for k in range(bars):
        for i, e in enumerate(BITE):
            t = (e[0] + 8 * k) * b
            if e[1] == '叮': place(o, get('叮', None, 0, m=deg(str(e[2]), key)), t, 1.)
            elif bells: place(o, orch('glock' if e[1] == '咔嚓' else 'pizz', [dict(t=0, d=.4, m=deg('1' if e[1] == '咔嚓' else '5,', key) - (0 if e[1] == '咔嚓' else 12), v=.6, fl='')], length=1.5, human=0), t, 1.2)
            else: place(o, st(get(e[1], None, i % 5).mean(1), .3 * (-1) ** i), t, 1.)
    return master(o, -20), None
def heaven(bpm=64):
    """天庭主题：编钟定时、铜管平行五度、合唱冷光；没有一个完整的三度和弦是暖的"""
    b = 60 / bpm; M = Mix(32 * b + 6, 'palace'); A = parse(HEAVEN, 'F4', bpm, vel=.75); ch = chords(HEAVEN_CH, bpm, v=.6); D = [(0, .35), (8 * b, .6), (12 * b, .75), (16 * b, .5), (24 * b, .95), (28 * b, 1.), (32 * b, .5)]
    M.add('抄锣', tamtam(.55, 1, 9.), 0, -23, .3); M.add('抄锣2', tamtam(.8, 2, 8.), 16 * b, -21, .3)
    bz = np.zeros((N(33 * b + 4), 2), np.float32); pt = [('D4', 0), ('A4', 1), ('D5', 1.5), ('G4', 2.5), ('E5', 3)]
    for bar in range(8):
        for j, (m, q) in enumerate(pt):
            if bar == 7 and j: break
            sh = {2: -4 if j == 3 else 0, 6: -2 if j == 1 else 0}.get(bar, 0); place(bz, st(bell(midi(m) + sh, (.75, .5, .55, .45, .6)[j], 'bianzhong', seed=j), (-.5, -.15, .2, .45, .6)[j]), (bar * 4 + q) * b)
    M.add('编钟', bz, 0, -21, .35)
    q = np.zeros((N(33 * b + 3), 2), np.float32)
    for bar, m in ((1, 'A5'), (3, 'D6'), (5, 'E6'), (7, 'A6')): place(q, st(bell(m, .5, 'qing', seed=bar), .6 * (-1) ** (bar // 2)), (bar * 4 + 3) * b); 
    M.add('石磬', q, 0, -30, .5)
    M.add('圆号', orch('horns', A, dyn=D), 0, -19, .34); M.add('长号五度', orch('trombone', mv(A, -5) + mv(A, -12), dyn=[(t, v * .85) for t, v in D]), 0, -22, .3); M.add('小号', orch('trumpet', [n for n in A if n['t'] >= 16 * b - .01], dyn=[(t, v * .7) for t, v in D]), 0, -25, .4); M.add('大号', orch('tuba', low(ch, 1, -12), dyn=D), 0, -26, .2)
    M.add('低弦', orch('basses', low(ch, 1, -12), dyn=D) + orch('celli', low(ch), dyn=D), 0, -23, .2); M.add('高弦', orch('violins', mv(hi(ch, 2), 12), dyn=[(t, v * .6) for t, v in D]), 0, -26, .4, [('hp', 300), ('hs', 4000, 3)])
    vs = np.zeros((M.n, 2), np.float32); g = {}
    for n in ch: g.setdefault((n['t'], n['d']), []).append(n['m'])
    for i, ((t, d), ms) in enumerate(g.items()): place(vs, choir([m if m > 49 else m + 12 for m in ms[-3:]], d + .2, 'u' if i < 4 else 'o', None if i < 4 else 'a', .55 if i < 4 else .8, 4, .5, 1.1, seed=i), t)
    M.add('合唱', vs, 0, -23, .5)
    ti = [dict(t=x * b, d=1.5, m=38 if x % 8 < 6 else 43, v=v, fl='') for x, v in ((0, .6), (4, .5), (8, .6), (12, .5), (15, .4), (15.5, .5), (16, .85), (20, .6), (24, .7), (27, .5), (27.5, .6), (28, .9))]; M.add('定音鼓', orch('timpani', ti), 0, -24, .3); M.add('大鼓', beats('X...............', 7.1, bpm, 'dagu', .7, 2), 0, -23, .3); return M.out(arc=[(0, -4), (15 * b, -2), (17 * b, 0), (28 * b, 2), (33 * b, 0)], tone=[('peak', 3200, 4, .6), ('hs', 7000, 4)]), M
def star(bpm=66, home=False):
    """星空/女娲主题：箫先问，二胡接；底下只有慢慢呼吸的弦乐与星点"""
    b = 60 / bpm; M = Mix(32 * b + 6, 'cosmos'); A = tempo(parse(STAR_A, 'D4', bpm, vel=.62), .03, 1, .012); B = tempo(parse(STAR_HOME if home else STAR_B, 'D4', bpm, 16 * b, .75), .03, 2, .012); ch = chords(STAR_CH, bpm, v=.5); g = {}
    for n in ch: g.setdefault((round(n['t'], 3), n['d']), []).append(n['m'])
    M.add('低鸣', drone('B1', 34 * b + 2, .5, 3), 0, -34, .1); pd = np.zeros((M.n, 2), np.float32)
    for i, ((t, d), ms) in enumerate(g.items()): place(pd, pad_([m + 12 if m < 48 else m for m in ms], d + .6, .5, i, .8, 1.3, 2.4), max(0, t - .4))
    M.add('铺底', pd, 0, -26, .4)
    M.add('箫', line('xiao', A, seed=2), 0, -19, .34, pan=-.08); M.add('二胡', line('erhu', B, seed=5), 0, -19, .32, [('hp', 180), ('peak', 2600, -1.5, 1.)], pan=.08); M.add('箫和', line('xiao', [n for n in mv(parse("0:16 3:3 5:1 | 5,:4 | 1:2 2:2 | 3:4", 'D4', bpm, vel=.4), 0)], seed=8), 0, -26, .45, pan=-.35)
    D = [(0, .15), (12 * b, .3), (16 * b, .35), (22 * b, .7), (27 * b, .45), (32 * b, .2)]; M.add('弦乐', orch('violas', hi(ch, 2), dyn=D) + orch('celli', low(ch, 2), dyn=D), 0, -25, .35); M.add('高弦', orch('violins', mv(hi([n for n in ch if n['t'] > 15.5 * b], 1), 12), dyn=D), 0, -29, .5); M.add('低弦', orch('basses', low(ch, 1, -12), dyn=D), 0, -28, .15)
    hp = arp('guqin', ch, bpm, '02.4.3..', .5, .4, 3, .2); M.add('古琴', hp, 0, -27, .3)
    tw = np.zeros((M.n, 2), np.float32); r = rng('tw')
    for i in range(26): place(tw, st(bell(int(r.choice(penta('D6', 'B7'))), r.uniform(.2, .5), 'chime', seed=i), r.uniform(-.9, .9)), r.uniform(.5, 32 * b))
    M.add('星点', tw, 0, -34, .7); return M.out(-18, [(0, -6), (8 * b, -4), (16 * b, -2.5), (22 * b, 1), (26 * b, 1.5), (30 * b, -2), (34 * b, -4)], tone=[('peak', 3000, 3, .6), ('hs', 7000, 3)]), M
def final(bpm=132):
    """两个主题的对位：悟空在上（笛/唢呐），星空在下（二胡+大提琴+圆号），同一片和声，一起回家"""
    b = 60 / bpm; b2 = 2 * b; L = 32 * b2; M = Mix(L + 6, 'hall'); W1 = parse(WUKONG_A, 'D5', bpm, 0, .55) + parse(WUKONG_B, 'D5', bpm, 16 * b, .65); W2 = mv(W1, 0, 32 * b); S1 = parse(STAR_A, 'D4', 66, 0, .7) + parse(STAR_HOME, 'D4', 66, 16 * b2, .9)
    ch = chords("D3,A3,D4,F#4:4 G2,D3,A3,B3:4 D3,A3,D4,F#4:4 A2,E3,A3,D4:4 G2,D3,B3,F#4:4 E2,B2,G3,D4:4 F#2,D3,A3,C#4:2 A2,E3,A3,C#4:2 D3,A3,D4,F#4:4", 66, v=.7); D = [(0, .3), (L / 2, .6), (L * .85, 1), (L, .7)]
    M.add('笛', line('dizi', W1 + W2, seed=3, expr=[(0, .7), (L, 1)]), 0, -20, .28, pan=-.2); M.add('二胡', line('erhu', S1, seed=5), 0, -18.5, .28, pan=.1); M.add('大提琴', orch('celli', S1 and mv(S1, 0), dyn=D), 0, -22, .25); M.add('圆号', orch('horns', [n for n in S1 if n['t'] > L / 2 - .1], dyn=D), 0, -22, .35); M.add('唢呐', line('suona', mv([n for n in W2 if n['t'] > 48 * b - .1], -12), seed=6), 0, -25, .3, pan=.3)
    M.add('筝', arp('guzheng', ch, bpm, '0123456542345321', .25, .45, 3, -.3), 0, -25, .25); M.add('弦乐', orch('violins', mv(hi(ch, 3), 12), dyn=D) + orch('violas', hi(ch, 3), dyn=D), 0, -23, .35, [('hp', 200)]); M.add('低弦', orch('basses', low(ch, 1, -12), dyn=D), 0, -24, .15)
    M.add('堂鼓', beats('X..ox.o.x.oox.x.', 8, bpm, 'tanggu', .6, 1, (.1, -.1)), 32 * b, -25, .15); M.add('大鼓', beats('X.......x.......', 15.5, bpm, 'dagu', .7, 2), 0, -23, .15); vs = np.zeros((M.n, 2), np.float32); g = {}
    for n in ch: g.setdefault((n['t'], n['d']), []).append(n['m'])
    for i, ((t, d), ms) in enumerate(g.items()):
        if t > L / 2 - .1: place(vs, choir(ms[1:], d + .2, 'o', 'a', .8, 4, .4, 1., seed=i), t)
    M.add('合唱', vs, 0, -23, .5); M.add('收钟', bell('D3', .7, 'temple'), L - 4 * b2, -26, .5); return M.out(arc=[(0, -5), (L / 2 - b2, -2.5), (L / 2, 0), (L * .9, 2), (L, 0)]), M
if __name__ == '__main__':
    import time
    for k in sys.argv[1:] or ['wukong', 'heaven', 'star', 'final']:
        t = time.time(); y, M = globals()[k](); y = fade(y, .005, 2.) if k in ('wukong', 'heaven', 'star', 'final') else y; save(f'{WORK}/wav/th_{k}.wav', y); print(k, f'{len(y) / SR:.1f}s 用时{time.time() - t:.0f}s LUFS {lufs(y):.1f} TP {truepeak(y):.1f}', '分轨:', ' '.join(f'{a}{b}/{c}Hz' for a, b, c in M.log) if M else '', flush=True); np.save(f'{WORK}/cache/th_{k}.npy', y)
