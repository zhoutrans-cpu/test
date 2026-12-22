"""配乐甲：M1–M11，序幕到第三幕（0-1 至 3-5）。这一段只有一个任务：让人喜欢上他。
喜剧的规矩：音乐永远一本正经，好笑的是它认真的时候出了岔子。笑点之前收住，笑点之后别急着回来。
别处可以借用的：kou()=玉帝的扣子　ya()=压着就亮　dihei()=低音单簧管　sanxian=三弦（3-2 那一把，8-5 还是它）　LONGGONG=龙宫的体面（8-4 低音提琴哼的就是这一句）
"""
from score import *
import sfx as X
# ———————————————————————————— 工具
class Tai(Mix):
    """录音台：比 Mix 多一步 wet()，先出不压不限的干湿总和，几段各自收尾、各自切断之后再合起来做一次总响度"""
    def wet(s):
        o = s.dry.copy()
        for r, b in s.send.items(): o += conv(eq(b, ('hp', 180)), room_ir(r))[:s.n]
        return o
def H(c, shot, keys, d, w=1.3):
    """落点：导演写了就用离默认时刻最近的那个（差得太远的不认，免得误抓别处的备注），没写就用默认。d 是段内秒"""
    h = [x for k in keys.split('|') for x in c.hits(shot, k) if abs(x - d) < w]; return min(h, key=lambda x: abs(x - d)) if h else c.missed(shot, keys, d)
def has(c, shot, name): return any(q['s'] == shot and q.get('sfx') == name for q in c.TL['cues'])   # 这一声音效里已经有了，配乐就不再敲
def spans(c, *shots): return [(l.t, l.end) for s in shots for l in (c.line(s, i) for i in range(len(c.TL['shots'][s]['lines'])))]
def fog(o, sp, dep=-3., mid=-4.):
    """台词处退成一层雾：自己先让 3 dB，并让开 1–4 kHz；挨得近的两句之间不抬头"""
    m = []
    for a, b in sorted(sp): (m.__setitem__(-1, [m[-1][0], max(b, m[-1][1])]) if m and a - m[-1][1] < .7 else m.append([a, b]))
    w = np.zeros(len(o), np.float32)
    for a, b in m: w[max(0, N(a - .15)):max(0, N(b + .05))] = 1
    w = smooth(w, .28)[:, None]; return (o * (1 - w) + eq(o, ('peak', 2100, mid, .6)) * w) * db(dep * w)
def arc(o, pts, k=.12): q = np.array(pts, float); return o * db(smooth(np.interp(T(len(o)), q[:, 0], q[:, 1]).astype(np.float32), k))[:, None]
def hush(o, a, b=None, k=.03):
    """从 a 起收到绝对的零（到 b 为止）"""
    o = o.copy(); i, j = N(a), len(o) if b is None else min(len(o), N(b)); m = min(N(k), len(o) - i)
    if m > 0: o[i:i + m] *= np.linspace(1, 0, m)[:, None] ** 1.5; o[i + m:j] = 0
    return o
def join(n, *parts):
    o = np.zeros((N(n), 2), np.float32)
    for x, t in parts: place(o, x, t)
    return o
def curve(x, pts):
    """整段变调（半音曲线），乐队一起滑"""
    r = 2 ** (np.interp(T(len(x)), *np.array(pts, float).T) / 12); f = lambda m: pad(warp(m, r), len(x)); return f(x) if x.ndim == 1 else np.stack([f(x[:, i]) for i in range(2)], 1)
def lpf(x, pts, q=.7): return svf(x, np.exp(np.interp(T(len(x)), [p[0] for p in pts], [np.log(p[1]) for p in pts])).astype(np.float32), q)
def fin(o, target, tail=1.2): return master(fade(o, .002, tail), target)      # 尾巴自己走完，不让文件的边把它剪断
def hum(notes, seed=0, k=.006, v=.08): r = rng(('hum', seed)); return [{**n, 't': max(0, n['t'] + r.normal(0, k)), 'v': float(np.clip(n['v'] * (1 + r.normal(0, v)), .05, 1))} for n in notes]
def at_(s, key, t, vel=.6): return [{**n, 't': t + n['t']} for n in parse(s, key, 60, vel=vel)]      # 按秒写谱：时值就是秒
def chord(ms, t, d, v=.6, fl=''): return [dict(t=t, d=d, m=midi(m), v=v, fl=fl, g=None) for m in ms]
lin = lambda name, notes, *a, **k: fade(line(name, notes, *a, **k), .002, .3)      # 句尾连气声一起收干净
orc = lambda prog, notes, length=None, dyn=None, **k: orch(prog, notes, length=length, dyn=dyn, **k)
def drums(ev, n):
    """[(秒, 名字, 力度, 声像)…]：手写的鼓，一下是一下"""
    o = np.zeros((N(n), 2), np.float32)
    for i, (t, nm, v, p) in enumerate(ev): place(o, st(hit(nm, v, i), p), t)
    return o
def bells(ev, n, kind='bianzhong'):
    o = np.zeros((N(n), 2), np.float32)
    for i, (t, m, v, p) in enumerate(ev): place(o, st(bell(m, v, kind, seed=i % 5), p), t)
    return o
# ———————————————————————————— 这几幕自己的音色
FANYIN = dict(harm=[0, -15, -24, -26, -36, -40, -46, -50], fmt=[(900, 2, .8)], dyn=5, vib=(4.2, .06, .5), am=.05, att=.26, rel=.10, port=.5, breath=.05, hop=128)   # 大提琴泛音：几乎只有基音，弓毛贴着弦
def ya(d, reach=1., seed=0):
    """压着就亮：D 顶到 A 的五度，像一口气。reach<1 就是还没顶上去便松了手"""
    LINE['fanyin'] = FANYIN; n = N(d); t = T(n); up = 7 * reach * np.clip((t - .22 * d) / (.62 * d), 0, 1) ** 1.5; o = np.zeros((n, 2), np.float32); e = np.clip(t / min(.5, d * .7), 0, 1) ** 1.3
    for m, g, p in ((62, 1., -.12), (50, .5, .1), (74, .16, .25)): x = lin('fanyin', [dict(t=0, d=d + .4, m=m, v=.7, fl='', g=None)], d + .5, seed + m); place(o, st(warp(np.pad(x, (0, n)), 2 ** (up / 12)).astype(np.float32)[:n], p), 0, g)
    q = bell('A5', .4, 'qing', 3.2, 0)[N(.05):N(.05) + n][::-1]; place(o, st(q * np.linspace(.1, 1, len(q)) ** 2, .15), max(0, d - len(q) / SR), .35 * reach); return o * e[:, None]
SANXIAN = dict(t60=1.25, dark=.20, bright=7600, pos=.07, nail=.34, wet=.95, disp=.05, bend=.009, body='pipa')
def sanxian(notes, seed=0, length=None, pan=0.):
    """三弦：蛇皮蒙的小鼓腔，干、扁、爱说话。滑音记号 / ~ 照用"""
    STR['sanxian'] = SANXIAN; return eq(plucked('sanxian', notes, pan, length, seed, .15), ('hp', 70), ('peak', 320, 3, .9), ('peak', 850, 4, 1.), ('hs', 5000, -5))
def dihei(notes, length, dyn, pts=None):
    """低音单簧管：单簧管放慢一倍低八度，腔体也跟着变大"""
    x = orc('clarinet', [{**n, 't': n['t'] / 2, 'd': n['d'] / 2, 'm': n['m'] + 12} for n in notes], length / 2 + .2, [(a / 2, b) for a, b in dyn], human=0); x = np.stack([warp(x[:, i], np.full(N(length), .5)) for i in range(2)], 1); x = eq(x, ('peak', 240, 2.5, .8), ('lp', 5200)); return curve(x, pts) if pts else x
DI = [('peak', 4800, -4, .9), ('hs', 8000, -3)]   # 笛膜收一收：亮，但不扎
SHENG = (17, 20)   # 簧片风琴当笙：低低的，不摇
def kou(t, gap=.17, n=2.5, key='F4', vel=.55):
    """玉帝的扣子「3 2 6,」：编钟加拨弦，三颗，礼貌、干脆，像给官服扣上扣子。第三颗略等半口气再按下去。返回立体声，t 是第一颗的时刻"""
    ts = [t, t + gap, t + gap * 2.12]; ms = [deg(x, key) for x in ('3', '2', '6,')]; o = bells([(a, m, v, p) for a, m, v, p in zip(ts, ms, (vel, vel * .8, vel * 1.12), (-.25, 0, .22))], n + t)
    p = orc('pizz', [dict(t=a, d=.2, m=m, v=v, fl='') for a, m, v in zip(ts, ms, (.6, .5, .72))], n + t, human=0) + orc('celli_pizz', [dict(t=ts[2], d=.3, m=ms[2] - 12, v=.6, fl='')], n + t, human=0); return eq(o * .55 + p * (np.abs(o).max() / (np.abs(p).max() + 1e-9)) * .8, ('hs', 6000, -2)), ts
LONGGONG = "6,:2 3:2 | 2:1.5 3:.5 6,:2"      # 龙宫的体面：天庭主题的穷亲戚，低八度，慢，拿腔拿调（F 宫）
PEN = lambda lo, hi: penta(lo, hi, 'D4')

# ———————————————————————————— 序幕
@cue('M1', '0-2', end=('0-3', None))
def M1(c):
    """0-2：一粒石子 → 满天的星。要起鸡皮疙瘩，靠的是一直不给，然后一口气全给。　0-3：只剩一条线，两次点亮，两次落空，然后一支箫把它放到最偏的山上"""
    E = c.at('0-3'); hs = [x for x in c.hits('0-2', '磬') if x < E]; p0 = H(c, '0-2', '磬|按进|第一声', c.at('0-2', 3.42)); own = not has(c, '0-2', '磬')
    ps = sorted(hs) if len(hs) >= 3 else [p0 + (E - p0) / 4.58 * x for x in (0, .8, 1.3, 1.66, 1.94, 2.16)]; O = H(c, '0-2', '打开|拉到最开', E - 1.25, .9); n = E + 2.2
    M = Tai(n, 'cosmos'); c.mark(p0, '拇指按下·磬', not own); c.mark(O, '全打开')
    # 低处一根 D，从听不见开始
    M.add('低弦', orc('basses', chord(['D2'], 0, O - .05, .5), n, [(0, .05), (1.2, .22), (p0, .30), (O - .1, .62)]), 0, -31, .15, [('lp', 900)]); M.add('低鸣', drone('D3', O + .6, .5, 4), 0, -37, .2, [('hp', 110)])
    # 箫：「6, 3 2」。2 落下去的那一刻，拇指按下
    f = bend([(0, .5), (1, 1.32), (4, p0)]); A = onto(parse("6,:1 3:1.7~ 2:1.3", 'D4', 60, vel=.6), f); A[-1]['d'] = p0 + .55 - A[-1]['t']; M.add('箫', lin('xiao', A, seed=2, expr=[(0, .5), (1.6, .95), (p0 - .3, .8), (p0 + .5, .3)]), 0, -25, .42, pan=-.1)
    # 磬接过这句话：她亲手按下的六块，正好是「(5) 6, 3 2 1 2」；此后石头自己长，铃由疏到密、由近到远
    if own: M.add('磬', X.get('磬'), p0, -23, .2)
    ms = ['A5', 'B5', 'F#6', 'E6', 'D6', 'E6', 'F#6', 'A6']; M.add('六石', bells([(t, ms[i % 8], .62 - .03 * i, (.35, -.4, .5, -.55, .2, -.2)[i % 6]) for i, t in enumerate(ps) if i], n, 'qing') + bells([(t + .004, midi(ms[i % 8]) - 12, .4, (.3, -.35)[i % 2]) for i, t in enumerate(ps) if i], n, 'chime') * .5, 0, -26, .5)
    r = rng('天'); near, far = [], []; t = ps[-1] * .6 + ps[1 if len(ps) > 1 else 0] * .4; end = E + .1; a = t
    while t < end:
        u = (t - a) / (end - a); t += r.exponential(1 / (2.2 + 34 * u ** 2.2)); hi_ = min(107, 84 + int(23 * u) + 4); k = near if r.random() > .25 + .6 * u else far; k.append((t, int(r.choice(PEN('D5', 'D8')[int(3 * (1 - u)):max(6, int(len(PEN('D5', 'D8')) * (.35 + .65 * u)))])), r.uniform(.18, .5) * (1 - .35 * u), r.uniform(-1, 1) * (.35 + .6 * u)))
    M.add('铃近', bells(near, n, 'chime'), 0, -28, .6, [('hs', 7000, -3)]); M.add('铃远', bells(far, n, 'chime'), 0, -31, 1.1, [('hp', 900), ('lp', 7500)])
    # 弦乐一层五度叠一层五度往上长（D A E B F#，恰好就是 D 宫五声），低音从 D 让到 B，憋着；打开时低音才回到 D
    ly = ['A2', 'E3', 'B3', 'F#4', 'A4', 'B4']; vs = []; 
    for i, m in enumerate(ly): a = ps[min(i, len(ps) - 1)] + .12 * i * (len(ps) <= i); vs.append((a, m))
    for nm, sel, lu in (('celli', vs[:2], -29), ('violas', vs[2:4], -28), ('violins2', vs[4:], -28)): M.add(nm, orc(nm, [x for a, m in sel for x in chord([m], a, O - a - .06, .6)], n, [(sel[0][0], .12), ((sel[0][0] + O) / 2, .35), (O - .12, .85), (O, .5)]), 0, lu, .4, [('hp', 95)])
    # 打开：天自己把「6 3 2」唱了一遍，全体弦乐与人声，一口气
    b = min(.5, (O - ps[-1]) * .45); x = O + (E - O) * .6; D = [(0, .5), (O - b, .55), (O, .95), (O + .35, 1.), (x, .7), (E + .25, .16), (E + .6, .03)]
    O -= .04; top = [dict(t=O - b, d=b, m=83, v=.7, fl=''), dict(t=O, d=x - O, m=90, v=.95, fl=''), dict(t=x, d=E + .45 - x, m=88, v=.85, fl='')]; M.add('高弦', orc('violins', top + mv(top, -12), n, D), 0, -18, .42, [('hp', 260), ('hs', 5000, 2.5)])
    M.add('弦开', orc('violins2', chord(['A4', 'D5', 'A5'], O, E + .4 - O, .8), n, D) + orc('violas', chord(['F#4', 'B4'], O, E + .4 - O, .8), n, D) + orc('celli', chord(['D3', 'A3'], O, E + .4 - O, .85), n, D), 0, -19, .4, [('hp', 95)]); M.add('低开', orc('basses', chord(['D2'], O, E + .3 - O, .9), n, D), 0, -24, .1)
    M.add('人声', join(E - O + 1.6, (choir(['D4', 'A4', 'D5', 'F#5'], x - O + .32, 'o', 'a', .8, 5, .42, .3, seed=5), 0), (choir(['D4', 'A4', 'D5', 'E5'], E - x + .1, 'a', 'o', .7, 5, .2, .9, seed=6) * .8, x - O + .3)), O - .3, -20, .55); M.add('钟开', bells([(O + .03, 'D4', .5, 0), (O + .06, 'A4', .35, .2)], 6., 'temple')[:N(n)], 0, -25, .35, [('hp', 130)]); M.add('筝洒', gliss('guzheng', PEN('D4', 'D7'), b + .15, .55, acc=1.6), O - b - .1, -28, .5)
    up = arc(fog(M.wet(), spans(c, '0-2')), [(0, -2), (p0, 0), (ps[-1], .5), (O - .3, 0), (O, .5), (x, -.5), (E, -7), (E + .5, -16), (n, -26)], .2)
    # 0-3：按着亮，松手灭。音乐和光一起断，连满天的余音都断；第三次偷袭，只来得及冒一个头
    S3 = lambda x: c.at('0-3', x); off = [x for x in c.hits('0-3', '熄灯') if x < c.line('0-3', 1).t]; off = off if len(off) >= 2 else [S3(1.32), S3(2.2), S3(2.82)]; on = []; nn = [x for x in c.hits('0-3', '按') if x < off[-1]]
    for i, x in enumerate(off): p = off[i - 1] + .12 if i else S3(.12); on.append(min((q for q in nn if p <= q < x), default=max(p, x - (1.1, .48, .32)[min(i, 2)])))
    out = [(hush(up, off[0]), 0.)]
    for i, (a, z) in enumerate(zip(on, off)): Y = Tai(z - a + .1, 'cosmos'); Y.add('亮', ya(z - a, (1., .8, .15)[min(i, 2)], i), 0, (-24, -23.5, -25)[min(i, 2)], .5); out.append((hush(Y.wet(), z - a), a)); c.mark(z, f'松手{i + 1}·断')
    # 放下石头：一支箫，「6, 3」，石头磕在山顶时「2」刚好到，悬着
    k = H(c, '0-3', '石磕|磕', S3(6.95)); a = max(off[-1] + .9, min(H(c, '0-3', '落下|下落', S3(4.75)), k - 1.9)); g = bend([(0, a), (1, a + (k - a) * .42), (2, k)]); end3 = c.end('0-3'); B = onto(parse("6,:1 3:1~ 2:1", 'D4', 60, vel=.6), g); B[2]['d'] = max(1.2, end3 - .55 - k)
    Z = Tai(c.len + 2.5, 'cosmos'); Z.add('独箫', lin('xiao', B, seed=9, expr=[(0, .4), (a, .75), (k - .4, 1.), (k + .5, .7), (end3 - .5, .28)]), 0, -24, .5, pan=.12); c.mark(k, '石头落定', True); out.append((fog(Z.wet(), spans(c, '0-3')), 0.))
    return fin(join(c.len + 2.5, *out), -22.5)

@cue('M2', '0-4', end=('0-4', None))
def M2(c):
    """全片的门面。喷嚏滚出去，云海让开，回音里蹦出一个小孩：八拍，两脚着地。速度永远是 126，6-1 和 8-7 要靠它认出来"""
    B = H(c, '0-4', '喷嚏', c.at('0-4', 4.0 - .86)) + .86; ti = H(c, '0-4', '片名', c.at('0-4', 5.0)); t0 = max(B + .75, ti); E = c.end('0-4'); bpm = max(126, 60 * 7 / max(1.5, E - .78 - t0)); b = 60 / bpm; M = Tai(c.len + 2.2, 'canyon'); q = lambda x: t0 + x * b
    c.mark(t0, '笑主题'); c.mark(q(4), '第五拍·片名'); c.mark(q(6), '5,'); c.mark(q(7), '1·落稳')
    # 云海推开：很薄的弦乐空五度从喷嚏里漾出来，筝往上一撩
    M.add('云开', orc('violins', chord(['D5', 'A5', 'E6'], B + .1, q(4) - B, .5), M.n / SR, [(B, .05), (t0 - .3, .55), (t0 + .1, .3), (q(3), .15), (q(4.2), .04)]) + orc('violas', chord(['D4', 'A4'], B + .1, q(4) - B, .5), M.n / SR, [(B, .1), (t0 - .3, .6), (t0 + .1, .3), (q(3), .15), (q(4.2), .04)]), 0, -28, .5, [('hp', 220)]); M.add('撩', gliss('guzheng', PEN('A3', 'A6'), max(.3, t0 - B - .45), .55, acc=1.5), B + .22, -28, .4)
    # 回音：山那头先应了一声，又近一声，第三声才是他自己
    for k, (g, lp) in ((2, (-33, 1500)), (1, (-28, 2800))):
        if q(-.75 * k) > B + .2: M.add(f'回{k}', lin('dizi', parse('5,:.2.', 'D5', 60, vel=.6), .5, seed=k), q(-.75 * k), g, .9, [('hp', 300), ('lp', lp)], pan=(-.6, .5)[k - 1])
    A = parse(LAUGH, 'D5', bpm, vel=.7); A[0]['fl'] += '^'; A[2]['g'] = A[2]['m'] + 2; A[8]['fl'] = ''; A[9]['g'] = A[9]['m'] + 2; A[-3]['d'] -= .08; A[-2]['fl'] = '^'; A[-1]['d'] = 1.7 * b; A[-1]['fl'] = 'v'; A = hum(A, 1, .004)
    M.add('笛', lin('dizi', A, seed=3, expr=[(0, .9), (2 * b, 1.), (4 * b, .92), (5.5 * b, 1.05), (7 * b, 1.), (8.6 * b, .5)]), t0, -17, .2, DI, pan=-.08)
    # 板鼓像在旁边蹦，不是在数拍子；最后两拍谁都别出声
    M.add('板鼓', drums([(q(x), 'bangu', v, .22) for x, v in ((0, .7), (.75, .35), (1, .6), (1.5, .4), (2.5, .45), (2.75, .3), (3, .75), (3.5, .35), (3.75, .45), (4.5, .6), (5, .4), (5.25, .3), (5.5, .65))], M.n / SR), 0, -27, .16)
    M.add('低拨', orc('celli_pizz', [dict(t=q(x), d=.3, m=midi(m), v=v, fl='') for x, m, v in ((1, 'D3', .5), (3, 'A2', .5), (4, 'B2', .8), (4.75, 'F#3', .5), (5, 'E3', .7), (5.5, 'A2', .75))], M.n / SR), 0, -24, .14)
    M.add('拨', orc('pizz', [x for t, ms, v in ((4, ('F#4', 'B4', 'D5'), .8), (4.5, ('F#4', 'D5'), .5), (5, ('G4', 'B4', 'E5'), .7), (5.5, ('G4', 'C#5', 'E5'), .6)) for x in chord(ms, q(t), .25, v)], M.n / SR), 0, -23, .2, pan=.15); M.add('琵琶', plucked('pipa', hum([{**n, 't': n['t'] + q(4)} for n in parse("6,:.25 3:.25 6:.25 3:.25 2:.25 5:.25 7:.125 2':.375", 'D4', bpm, vel=.5)], 4), -.3), 0, -26, .2)
    M.add('小锣', st(xiaoluo(.62, 1), -.3), q(4), -25, .3); M.add('小堂鼓', st(tanggu(.62, 2, 150), .05), q(7), -23, .22); return fin(arc(M.wet(), [(0, 0), (q(3.5), -.5), (q(4), 1), (q(6), .5), (c.len, 0)]), -18)

# ———————————————————————————— 第一幕
def wipe(o, a, b):
    """黑影从左到右盖过去：每个声道轮到自己时先闷后没，左边先黑"""
    t = T(len(o)); y = o.copy()
    for ch in range(2): t0 = a + (b - a) * (.0, .45)[ch]; u = np.clip((t - t0) / ((b - a) * .55), 0, 1); y[:, ch] = svf(o[:, ch], (15000 * (110 / 15000) ** (u ** .7)).astype(np.float32), .8) * (1 - u) ** 1.4
    return y
@cue('M3', '1-1', end=('1-2', 1.6))
def M3(c):
    """晒太阳。笛子懒洋洋地晃，听见“够不到”之前自己先踮脚够了一下，差半个音。说到灯，音乐让开；刚重新高兴起来，黑影就把它抹掉了。这里不给「5, 1」"""
    L0, L1 = c.line('1-1', 0), c.line('1-1', 1); r = min(H(c, '1-1', '捏', c.at('1-1', 3.45)) - .08, L0.t - .02); a = H(c, '1-2', '黑影|扫过', c.at('1-2', .3)); z = min(a + 1.24, c.line('1-2', 0).t - .15); n = c.len + 1; M = Tai(n, 'canyon'); c.mark(r, '够了一下')
    f = bend([(0, .1), (4, .1 + (r - .1) * .675), (6, r)]); A = onto(parse("5,:.5 1:.5 5:.75g6 3:.25 6:.5~ 5:.25 3:.25 2:.5. 3:.5 5:.5. 6:.5. 5:.5. 6:.5. 7:1", 'D5', 60, vel=.62), f); A[-1].update(d=.52, fl='/\\', v=.66)
    M.add('笛', lin('dizi', hum(A, 2, .005), seed=5, expr=[(0, .8), (f(2), 1.), (f(4), .85), (f(5), .6), (r, .95), (r + .5, .4)]), 0, -19, .24, DI, pan=-.12)
    # 筝：一低一高，低的踩实，高的只是蹭一下；踮脚的时候它停下来看
    G = [(0, 'D3', .55), (.5, 'A3', .3), (.75, 'D4', .25), (1, 'F#4', .4), (1.75, 'A3', .28), (2, 'B2', .5), (2.5, 'F#3', .3), (3, 'D4', .42), (3.5, 'B3', .25), (4, 'G2', .5), (4.5, 'D4', .2), (5, 'A2', .35)]; M.add('筝', hush(plucked('guzheng', hum([dict(t=f(x), d=.6, m=midi(m), v=v, fl='', g=None) for x, m, v in G], 3), .25, n), r + .12, None, .45), 0, -25, .25)
    # 没够到：半拍空白，筝用泛音掉下来三颗，像拍拍手上的灰
    M.add('泛音', plucked('guzheng', hum(at_("5:.17o 3:.2o 2:.5o", 'D5', L0.end + .02, .45), 4), .1, n), 0, -30, .5)
    # “就这一盏”：雾。两个和弦，一呼一吸
    h = (L1.t + L1.end) / 2; e = L1.end + .02; D = [(L1.t - .5, .05), (L1.t + .3, .4), (h, .28), (h + .6, .42), (e, .3), (e + .4, .1)]
    M.add('暖', orc('violas', chord(['F#3', 'A3', 'D4'], L1.t - .4, h - L1.t + .4, .5) + chord(['G3', 'B3', 'D4'], h, e + .3 - h, .5), n, D) + orc('celli', chord(['D3'], L1.t - .4, h - L1.t + .4, .5) + chord(['G2'], h, e + .3 - h, .5), n, D), 0, -29, .35)
    M.add('筝点', plucked('guzheng', [dict(t=L1.t + (L1.end - L1.t) * u, d=1, m=midi(m), v=v, fl='o', g=None) for u, m, v in ((.02, 'A4', .4), (.3, 'D5', .3), (.52, 'B4', .4), (.8, 'G5', .3))], -.2, n), 0, -31, .5)
    # 又高兴起来：这回大家都来了，才蹦了几步
    b = 60 / 116; B = parse("5,:.5. 1:.5. 5:.5.g6 3:.5. 6:.25 5:.25 3:.25 2:.25 3:.75 5:.25 | 5:.5. 3:.25 2:.25 1:.25. 2:1", 'D5', 116, e, .72); q = lambda x: e + x * b
    M.add('笛2', lin('dizi', hum(B, 7, .004), seed=6), 0, -16.5, .22, DI, pan=-.1); M.add('拨', orc('celli_pizz', [dict(t=q(x), d=.3, m=midi(m), v=v, fl='') for x, m, v in ((0, 'D3', .7), (1, 'A3', .5), (1.5, 'F#3', .5), (2, 'B2', .75), (3, 'F#3', .5), (4, 'G2', .7))], n) + orc('pizz', [x for u, ms in ((.5, ('F#4', 'A4')), (1.5, ('A4', 'D5')), (2.5, ('F#4', 'B4')), (3.5, ('D4', 'B4')), (4.5, ('D4', 'G4'))) for x in chord(ms, q(u), .2, .5)], n), 0, -22, .2); M.add('筝2', plucked('guzheng', hum([dict(t=q(x), d=.4, m=midi(m), v=v, fl='', g=None) for x, m, v in ((0, 'D4', .6), (.25, 'F#4', .35), (.5, 'A4', .45), (1, 'D5', .5), (1.75, 'A4', .3), (2, 'B3', .6), (2.25, 'D4', .35), (2.5, 'F#4', .45), (3, 'B4', .5), (4, 'G3', .6))], 8), .3, n), 0, -24, .25)
    M.add('板', drums([(q(x), 'bangu', v, .3) for x, v in ((0, .5), (.75, .3), (1.5, .45), (2.5, .5), (3.25, .3), (3.5, .45), (4, .4))], n), 0, -30, .1); c.stop(z)
    return master(wipe(fog(M.wet(), spans(c, '1-1')), a, z), -20)

@cue('M4', '1-3', end=('1-3', None))
def M4(c):
    """叠猴子。每两拍上来一只（一件乐器），越叠越快越歪，笑主题爬到「2」站住发抖；竹竿一断，全体静住，左、右、左；该落「5, 1」的地方，落的是锣"""
    S = H(c, '1-3', '竹竿断|啪|竿断', c.at('1-3', 5.0)); C = max(S + .55, H(c, '1-3', '塌', c.at('1-3', 6.0))); LE = c.line('1-3', 2); n = max(c.len, LE.end) + 2.; M = Tai(n, 'canyon'); c.mark(S, '竿断·收', True); c.mark(C, '塌')
    nb, R = 12, 2.1; f = lambda x: .12 + (S - .12) * (1 - R ** (-x / nb)) / (1 - 1 / R); P = lambda s, k, x0, v: onto([{**m, 't': m['t'] + x0} for m in parse(s, k, 60, vel=v)], f); Sx = S + .02
    lean = lambda u: .55 * np.sin(u * 2.1) * np.clip(u / S, 0, 1)      # 塔往哪边歪，声像就往哪边歪
    M.add('板鼓', drums([(f(x), 'bangu', v, float(lean(f(x)))) for x, v in [(0, .6), (1, .4), (1.5, .3), (2, .6), (3, .35), (3.5, .45)] + [(4 + i * .5, (.65, .3, .45, .3)[i % 4] * (1 if i % 5 else .6)) for i in range(8)] + [(8 + i * .25, .3 + .35 * (i % 4 == 0) + .02 * i) for i in range(16) if i % 7 != 5]], n), 0, -26, .12)
    def up(nm, x, lu, pan, det=0, **k): x = hush(x if x.ndim == 2 else st(x), Sx, None, .02); M.add(nm, curve(x, [(0, det), (S * .6, det), (S, det * 3)]) if det else x, 0, lu, .16, pan=pan, **k)
    up('三弦', sanxian(hum(P("1,:.5. 5,,:.5. 1,:.5. 3,:.5. " * 6, 'D4', 0, .5), 1, .006, .15), 1, n), -27, -.1)                                              # 最底下那只，脸被踩歪了还在使劲
    up('巴松', orc('bassoon', P("5,,:.5. 1,:.5. 5,:.5. 3,:.5. " * 2 + "6,,:.5. 3,:.5. 6,:.5. 5,:.5. 2,:.5. 5,:.5. 7,:.5. 2:.5.", 'D4', 2, .65)[:20], n, [(0, .55), (S, .9)]), -26, .25, -.06)
    up('低拨', orc('celli_pizz', P("0:.5 1:.5. 0:.5 5,:.5. 0:.5 6,:.5. 0:.5 3,:.5. 0:.5 2:.5. 0:.5 5,:.5. 0:.5 2:.5. 0:.25 5,:.25. 2:.25. 5,:.25.", 'D3', 4, .7), n), -27, -.3)
    up('单簧管', orc('clarinet', P("5,:.5. 1:.5. 5:.5. 3:.5. 6:.25 5:.25 3:.25 2:.25 3:1 | 2:.25 3:.25 2:.25 3:.25 5:.25 3:.25 5:.25 6:.25", 'D4', 6, .7), n, [(f(6), .6), (S, .8)], human=.02), -25.5, .35, .10)
    up('笛', lin('dizi', P("5:.5. 3:.25 2:.25 1:.25. 2:2.85t", 'D5', 8, .75), n, seed=4, expr=[(f(8), .8), (f(9.5), .7), (S, 1.25)]), -16, -.15, .05, bands=DI)                         # 最顶上那只：踮着脚，2 上打颤，下不来
    up('碎弓', orc('violins_fast', [x for i in range(16) for x in chord(['E5' if i % 2 else 'B4'], f(10 + i / 8), .06, .5)], n, [(f(10), .25), (S, .95)]), -28, .1, 0, bands=[('hp', 300)]); up('小锣', drums([(f(10), 'xiaoluo', .4, -.4), (f(11), 'xiaoluo', .55, .4), (f(11.5), 'tanggu', .5, .1), (f(11.75), 'tanggu', .65, -.1)], n), -27, 0)
    # 半拍的静（全塔一起往下看），然后左……右……左
    ex = [S + (C - S) * x for x in (.147, .441, .647, .816)]      # 塔晃到头的三个时刻（act1 里 5.94 6.22 6.45，断在 5.34、塌在 6.70），滑音滑到头正好是它
    for i, (m0, k, p) in enumerate(((57, 4, -.7), (62, -5, .7), (55, 10, -.85))):
        s0, w = ex[i], (ex[i + 1] - ex[i]) / .85; c.mark(s0, '左右左'[i] + '晃'); cv = [(0, 0), (.03, 0), (w * .85, k), (3, k)]; M.add(f'晃{i}', st(string('guqin', m0, .75, curve=cv, seed=i)[:N(w * 1.25)], p) * .8, s0, -23 + i, .15); M.add(f'晃弦{i}', st(lin('erhu', [dict(t=0, d=w * .3, m=m0 + 12, v=.6, fl='~', g=None), dict(t=w * .3, d=w * .75, m=m0 + 12 + k, v=.75, fl='', g=None)], w * 1.2, seed=i), p), s0, -25 + i, .2)
    # 塌：一记闷锣，再一记（最后那只才掉下来）。盖着被子敲的
    g = eq(daluo(.9, 1, 176, 1.1), ('lp', 1100), ('peak', 300, 3, .8)) * np.exp(-T(N(1.1)) / .30); M.add('闷锣', st(g, -.05) + pad(st(dagu(.8, 1), 0), N(1.1)) * .5, C, -17, .2); g2 = eq(daluo(.6, 2, 220, .8), ('lp', 1300)) * np.exp(-T(N(.8)) / .18); M.add('闷锣二', st(g2, .3) + pad(st(tanggu(.5, 1, 120), .3), N(.8)) * .5, H(c, '1-3', '第二记|最后掉下来', C + min(.46, (LE.t - C) * .5), .3), -22, .2)
    # “就是缺根杆子。”——句号。猴堆里竖起来的那只手跟着这一下；写在台词里头的时刻不认，要等他说完
    k = max(LE.end + .05, H(c, '1-3', '竖起|句号', LE.end + .07, .6)); c.mark(k, '句号'); M.add('句号', sanxian(at_("1,:.5.", 'D4', 0, .7), 5, 1.2), k, -23, .2)
    o = M.wet(); i, j = N(S + .012), N(ex[0] - .004); o[i:j] *= np.maximum(db(-26), np.linspace(1, 0, j - i) ** 4)[:, None]; k_ = N(.03); o[j:j + k_] *= np.linspace(db(-26), 1, k_)[:, None]      # 竿子一折，连山谷的回声都憋住半拍
    return fin(arc(fog(o, spans(c, '1-3')[:2]), [(0, -2), (f(6), -1), (f(9), 1), (S, 4.5), (S + .1, 2), (C, 2), (C + 1, 0), (n, 0)], .15), -20)

# ———————————————————————————— 第二幕
@cue('M5', '2-1', end=('2-2', None))
def M5(c):
    """一头扎进水里，世界变闷；龙宫端着架子慢吞吞地敲钟。倒挂那一下，一个滑音停在半空。然后柱子缩三次，低音被整个抽走：观众该觉得脚底下空了一块，悟空没觉得"""
    W = H(c, '2-1', '水花|入水', c.at('2-1', 1.05)); U = max(W + .2, H(c, '2-1', '水下|进殿', c.at('2-1', 2.0))); HG = max(U + .4, H(c, '2-1', '倒挂', c.at('2-1', 3.0))); L = [c.line('2-1', i) for i in range(4)]; K = [c.line('2-2', i) for i in range(2)]; T2 = c.at('2-2'); n = c.len + 2.2
    M = Tai(n, 'cave'); c.mark(W, '入水'); c.mark(HG, '倒挂·滑音')
    # 俯冲：弦乐一路往下跑，胃里一轻
    run = PEN('D4', 'D7')[::-1]; k = len(run); ts = [.05 + (W - .05) * (i / k) ** .8 for i in range(k)]; M.add('俯冲', orc('violins_fast', [dict(t=a, d=.09, m=m, v=.6 + .3 * i / k, fl='') for i, (a, m) in enumerate(zip(ts, run))], n, [(0, .45), (W, .95), (W + .4, .2)], human=.003) + orc('violas_fast', [dict(t=a, d=.09, m=m - 12, v=.6, fl='') for a, m in zip(ts, run)], n, [(0, .3), (W, .9), (W + .4, .2)], human=.003), 0, -20, .2, [('hp', 180)]); M.add('筝泻', gliss('guzheng', PEN('D3', 'D6')[::-1], W * .8, .6, (.5, -.3), 1.3), W * .2, -23, .25)
    M.add('扎', drums([(W, 'dagu', .75, 0)], n) + pad(st(tamtam(.35, 3, 3.)), N(n))[:N(n)] * 0, 0, -23, .3); M.add('沉', orc('celli', chord(['D3', 'A3'], W, U - W + .5, .6), n, [(W, .6), (U, .25), (U + .5, .05)]), 0, -27, .3)
    # 龙宫：低音笙一口长气，编钟端着。钟点踩在话缝里，低音提琴每次都比它晚一点点，像在点头
    s0 = U + .12; B0 = HG + .55; f = bend([(0, B0), (8, max(B0 + 3, L[3].end + .02))]); A = onto(parse(LONGGONG, 'F3', 60, vel=.6), f); D = [(0, 0), (s0, .3), (HG - .1, .5), (HG, .08), (HG + .4, .12), (B0 + .5, .42), (f(4), .5), (f(8), .35), (f(8) + .4, .04)]
    M.add('钟', bells([(s0, 'D3', .6, -.2), (s0 + .03, 'A3', .5, .2)] + [(x['t'], x['m'] + 12, .55 - .08 * (i % 2), (-.3, .3, 0, .35, -.25)[i]) for i, x in enumerate(A)] + [(x['t'] + .02, x['m'], .42, (-.25, .25, 0, .3, -.2)[i]) for i, x in enumerate(A)], n), 0, -22, .4)
    M.add('低笙', orc(SHENG, chord(['D3', 'A3'], s0, HG - s0, .6) + chord(['D3', 'A3', 'D4'], B0, f(4) - B0, .6) + chord(['G3', 'D4'], f(4), f(6) - f(4), .6) + chord(['D3', 'A3'], f(6), f(8) + .1 - f(6), .6), n, D), 0, -28, .25, [('lp', 2400), ('hp', 120)])
    M.add('点头', orc('basses_pizz', [dict(t=f(x) + .06, d=.5, m=midi(m), v=v, fl='') for x, m, v in ((0, 'D2', .7), (2, 'A2', .45), (4, 'G2', .65), (6, 'D2', .6))], n), 0, -27, .1)
    M.add('倒挂', lin('erhu', at_("6,:.14~ 3:.46", 'F4', 0, .7), .75, seed=3, expr=[(0, .7), (.25, 1), (.55, .5)]), HG - .17, -21, .35, pan=.25)
    # “够得到天。”低音往上走了两步，没当回事
    g = min(.3, (K[0].t - L[3].end) / 3.4); M.add('两步', orc('basses_pizz', [dict(t=L[3].end + .06 + g * i, d=.2, m=midi(m), v=v, fl='') for i, (m, v) in enumerate((('A2', .65), ('C3', .6), ('D3', .72)))], n) + orc('bassoon', [dict(t=L[3].end + .06 + g * i, d=.1, m=midi(m), v=.6, fl='.') for i, m in enumerate(('A2', 'C3', 'D3'))], n, [(0, .6), (n, .6)]), 0, -23, .15); c.mark(L[3].end + .06, '低音两步')
    a1 = H(c, '2-2', '缩|变小', K[0].end + .05, .5); a2 = max(a1 + .5, H(c, '2-2', '缩|变小', K[1].t + .75, .7)); a3 = max(a2 + .5, H(c, '2-2', '收成|变小|缩', max(K[1].end + .1, T2 + 4.75), .8)); dg = max(a3 + .3, H(c, '2-2', '叮', a3 + .62, .8))
    for x, s in zip((a1, a2, a3, dg), ('缩一', '缩二', '缩三', '叮')): c.mark(x, s)
    # 柱子在的时候，大殿底下一直有它；缩一圈，低音就升一截
    pl = orc('basses', chord(['D2'], T2 - .4, a3 + .6 - T2 + .4, .7), n, [(T2 - .4, .03), (T2 + .5, .5), (a1, .5), (a1 + .2, .8), (a1 + .7, .5), (a2, .5), (a2 + .2, .85), (a2 + .6, .5), (a3, .6), (a3 + .4, 1.)]); M.add('柱', hush(curve(pl, [(0, 0), (a1, 0), (a1 + .42, 5), (a2, 5), (a2 + .36, 12), (a3, 12), (a3 + .5, 34)]), a3 + .5), 0, -26, .15)
    for i, (a, d, ms, k, lu) in enumerate(((a1, .55, ('D3', 'A3', 'D4'), 5, -23), (a2, .40, ('G3', 'D4', 'G4'), 9, -21), (a3, .52, ('D4', 'A4', 'D5'), 24, -18.5))):
        x = orc('celli_trem' if i == 0 else 'violas_trem' if i == 1 else 'trem', chord(ms, 0, 2 * d, .8), 2 * d + .3, [(0, .75), (d, 1.)], human=.002); x = hush(curve(x, [(0, 0), (.06, 0), (d, k), (3, k)]), d, None, .04); M.add(f'滑{i + 1}', x, a, lu, .22, pan=(-.2, .2, 0)[i]); M.add(f'顿{i + 1}', st((dagu, tanggu, tanggu)[i]((.8, .7, .6)[i], i), 0), a, (-22, -24, -26)[i], .15)
    o = M.wet(); o = lpf(o, [(0, 16000), (W, 14000), (W + .12, 3200), (U, 650), (U + .5, 800), (HG + .4, 3000), (n, 3600)])   # 耳朵进了水，过一会儿才习惯
    t = T(len(o)); u = np.clip((t - a3) / .5, 0, 1); o = np.where((t > a3)[:, None], svf(o, (22 * (3500 / 22) ** (u ** .7)).astype(np.float32), .7, 'hp'), o); o = hush(o, a3 + .54)                      # 低频一口气抽走，然后是空的
    Q = Tai(n - dg + .1, 'cosmos'); x = pad(bells([(0, 'D7', .5, .15), (.002, 'D6', .35, .1)], 3., 'chime'), N(3)) 
    if not has(c, '2-2', '叮'): Q.add('叮', x, 0, -25, .4)
    Q.add('叮筝', st(string('guzheng', 86, .5, harm=True, seed=2), -.1), 0, -29, .5)
    # 大殿暗下来：很低很低的一声，不安。他在掏耳朵
    dk = .75; m = n - dg - dk - .2; gr = orc('basses_trem', chord(['D2'], 0, m, .7), m, [(0, 0), (.7, .55), (1.4, .75), (m - .3, .05)]) + orc('celli', chord(['D#2'], .3, m - .3, .5), m, [(0, 0), (.9, .3), (1.5, .4), (m - .3, .02)]); Q.add('呻吟', curve(gr, [(0, .4), (.8, 0), (1.7, -1.6), (m, -1.2)]), dk, -29, .25, [('lp', 500)])
    return fin(arc(fog(join(n, (o, 0), (Q.wet(), dg)), spans(c, '2-1', '2-2')), [(0, 3), (W, 4), (U, 0), (HG, 1), (B0, 0), (a1 - .2, 0), (a1, 2), (a2, 2.5), (a3, 4), (a3 + .5, 5), (dg, 1), (n, 0)]), -22)

def shui(m, v, seed=0): f = float(mtof(midi(m))); n = N(.9); t = T(n); return ((np.sin(2 * np.pi * np.cumsum(f * (1 - .10 * np.exp(-t / .012))) / SR) * np.exp(-t / .16) + .25 * np.sin(2 * np.pi * f * 2.01 * t) * np.exp(-t / .05)) * np.minimum(1, t / .0015) * v).astype(np.float32) + pad(bell(m, .3, 'chime', .9, seed % 4), n) * .10 * v
@cue('M6', '2-3', end=('2-3', None))
def M6(c):
    """全片最安静的笑话。水珠碰水珠，叮，咚。低音单簧管陪着笑了半声，歪了；龙王说好看，它又来一声，更歪。谁也不许催"""
    b0 = H(c, '2-3', '离开|散开|鼓', c.at('2-3', 1.2)); L0, L1 = c.line('2-3', 0), c.line('2-3', 1); E = c.end('2-3'); n = c.len + 2.5; M = Tai(n, 'cosmos'); r = rng('海'); g0 = L0.end + .04; g1 = L1.end + .10; ev = []; t = b0; i = 0
    seq = [x['m'] for x in parse("6,:1 3 2 1 2 6, 6, 3 5 6 5 3 6 1' 6 5 3 2 3 2 1 5, 6,", 'D5', 60)]   # 一颗颗连起来，其实是星空那一句，只是谁也听不出来
    while t < E + .8:
        u = (t - b0) / (E - b0); 
        if not (g0 - .35 < t < L1.t + .35 or g1 - .35 < t < g1 + 1.): ev.append((t, seq[i % len(seq)] + int(r.choice([0, 0, 12])), r.uniform(.25, .9) * (1 - .3 * u), r.uniform(-.9, .9))); i += 1
        if r.random() < .22 and ev: ev.append((t + r.uniform(.06, .12), ev[-1][1] + int(r.choice([7, 12, 5])) , .35, ev[-1][3]))
        t += r.exponential(.09 + .55 * min(1, u * 2.2)) + .06
    x = np.zeros((N(n), 2), np.float32); [place(x, st(shui(min(m, 98), v, k), p), a) for k, (a, m, v, p) in enumerate(ev)]; M.add('水珠', x, 0, -31, .6); c.mark(ev[0][0], '海离开了自己')
    gap = L1.t - g0; k = .15 if gap < 1. else .24   # 话缝只有四百毫秒时，三个音就够丢脸了；宽的话吹满半句
    A = [dict(t=0, d=k * .7, m=45, v=.7, fl=''), dict(t=k, d=k * .7, m=50, v=.65, fl='')] + ([dict(t=2 * k, d=.34, m=56, v=.8, fl='')] if gap < 1. else [dict(t=2 * k, d=k * .7, m=57, v=.7, fl=''), dict(t=3 * k, d=k * .8, m=54, v=.6, fl=''), dict(t=4 * k, d=.4, m=58, v=.8, fl='')])
    M.add('低单', dihei(A, 1.6, [(0, .75), (1.6, .75)], [(0, 0), (A[-1]['t'] + .06, 0), (A[-1]['t'] + .3, -.35), (1.6, -.4)]), g0, -24, .16, pan=.12); c.mark(g0, '歪了', True)
    M.add('低单二', dihei([dict(t=0, d=.13, m=50, v=.6, fl=''), dict(t=.2, d=.62, m=56, v=.8, fl='')], 1.6, [(0, .7), (.3, .85), (.8, .35)], [(0, 0), (.24, .5), (.42, -.7), (.8, -2.3), (1.6, -2.3)]), g1, -24.5, .16, pan=.12); c.mark(g1, '更歪', True)
    k = H(c, '2-3', '冠|扣上', c.at('2-3', 8.42)); M.add('小锣边', st(eq(xiaoluo(.35, 2), ('hp', 900))[:N(.5)] * np.exp(-T(N(.5)) / .12) + pad(rim(.35, 1), N(.5)) * .4, .4), k, -30, .25); c.mark(k, '冠'); return fin(fog(M.wet(), spans(c, '2-3'), -2.), -30)

@cue('M7', '2-4', end=('2-4', None))
def M7(c):
    """一根棍子把画面从深蓝顶成雪白。三秒里一直往上提着一口气；冲出云海，天庭主题大合奏，辉煌得有点过头。棍尖轻轻一顶：上半个乐队齐齐高了半音，下半个没有。静。定音鼓没看指挥"""
    X0 = H(c, '2-4', '冲出|出云', c.at('2-4', 3.0)); Y = max(X0 + 1., H(c, '2-4', '顶：|顶上|一顶', c.end('2-4', -.9))); n = Y + .8; M = Tai(n, 'palace'); nb, bpm = fit(.05, X0, 132, 2); b = 60 / bpm; q = lambda x: .05 + x * b; ln = M.n / SR; c.mark(X0, '冲出云海'); c.mark(Y, '错了一个音')
    seg = nb / 3; CH = [('D2', 'A2', 'D3', 'A3', 'D4'), ('A#1', 'F2', 'A#2', 'F3', 'D4'), ('C2', 'G2', 'C3', 'G3', 'E4')]; cr = [(0, .2), (q(nb * .5), .5), (X0 - .08, 1.)]; Z = X0 - .07   # 出云前收掉 70 毫秒：吸一口气
    lo_, saw, vi = [], [], []; 
    for i in range(nb * 4):
        k = min(2, int(i / 4 / seg)); a = q(i / 4); m = [midi(x) for x in CH[k]]
        if a > Z - .05: break
        if i % 4 in (0, 2, 3): lo_.append(dict(t=a, d=b * .2, m=m[1] if i % 4 else m[0] + 12, v=(.9, 0, .55, .65)[i % 4], fl=''))
        saw.append(dict(t=a, d=b * .22, m=[m[2], m[3], m[4], m[3]][i % 4] + 12 * (i >= nb * 1.4), v=.55 + .3 * (i % 4 == 0), fl='')); vi.append(dict(t=a, d=b * .22, m=[m[4], m[4] + 7, m[4] + 12, m[4] + 7][i % 4] + 12 * (i >= nb * 2.6), v=.5 + .3 * (i % 4 == 0), fl=''))
    M.add('低锯', orc('celli_fast', lo_, ln, cr), 0, -22, .12); M.add('中锯', orc('violas_fast', saw, ln, cr), 0, -23, .15, [('hp', 150)]); M.add('高锯', orc('violins_fast', [x for x in vi if x['t'] > q(seg) - .01], ln, cr), 0, -22, .2, [('hp', 250)])
    M.add('圆号远', orc('horns', [x for k in range(3) for x in (dict(t=q(k * seg), d=b * seg * .5, m=midi(('D3', 'A#2', 'C3')[k]) + 0, v=.7, fl=''), dict(t=q(k * seg + seg * .5), d=b * seg * .5 - (.08 if k == 2 else 0), m=midi(('A3', 'F3', 'G3')[k]), v=.8, fl=''))], ln, cr), 0, -21, .3)                       # 天庭那粒种子「6, 3」，一级一级往上递
    g = curve(orc('trem', chord(['D4', 'A4'], 0, 2 * X0, .7), 2 * X0, [(0, .15), (X0, 1.)]), [(0, 0)] + [(X0 * u, 24 * u ** 2.2) for u in (.2, .4, .6, .8, 1.)]); M.add('金线', hush(g, Z), 0, -24, .3, [('hp', 300)])
    vs = np.zeros((M.n, 2), np.float32); [place(vs, choir(ms, b * seg - (.08 if k == 2 else -.1), 'u', 'a', .45 + .2 * k, 3, .3, .12, seed=k), q(k * seg)) for k, ms in enumerate((('D4', 'A4'), ('F4', 'A#4'), ('G4', 'C5', 'E5')))]; M.add('人声升', vs, 0, -23, .4)
    dr = [(q(k * seg), 'dagu', .55 + .15 * k, 0) for k in range(3)] + [(q(i / 4), 'tanggu', .15 + .75 * (i / 4 / nb) ** 1.3 * (1 if i % 4 == 0 else .62 + .1 * (i % 3)), .15 * (-1) ** i) for i in range(int(seg * 4), nb * 4) if q(i / 4) < Z - .05]; M.add('鼓升', drums(dr, ln), 0, -22, .15, [('ls', 90, -3)]); rv = eq(naobo(.8, 1), ('hp', 500))[:N(1.1)][::-1] * np.linspace(0, 1, N(1.1)) ** 2; M.add('倒钹', st(rv, 0, .4), Z - 1.1, -25, .1)
    o = hush(M.wet(), X0 - .045, None, .035)   # ← 出云：先把前面的全收了，再砸下来
    # 天庭主题。拍数随这几秒的长短变：短就只来得及唱一个头
    F = Tai(n, 'palace'); k, bp = fit(X0, Y, 126); k = max(3, k); w = (Y - X0) / k; S = {3: "6,:1 3:1 2:.6 3:.4", 4: "6,:1 3:1.5 2:1 3:.5"}.get(k, f"6,:2 3:{k - 3.5} 2:1 3:.5"); A = [{**x, 't': X0 + x['t'] * w, 'd': x['d'] * w} for x in parse(S, 'F4', 60, vel=.85)]
    t2 = A[2]['t']; W = .30; up = lambda ms, v=.95: chord(ms, Y, W, v); D = [(X0, 1.), (X0 + .3, .82), (Y - .1, 1.), (Y + .02, 1.)]; G = lambda ms, a, z, v=.85: chord(ms, a, z - a, v)
    F.add('圆号', orc('horns', A + up(['D4', 'D#4']), n, D), 0, -17, .3); F.add('小号', orc('trumpet', mv(A, 12) + up(['D#5', 'A#5']), n, D), 0, -18, .3, [('peak', 2500, 1.5, .8)]); F.add('长号', orc('trombone', mv(A, -5) + mv(A, -12) + up(['A3', 'D3']), n, D), 0, -18, .25)
    F.add('低铜', orc('tuba', G(['D2'], X0, t2) + G(['A#1'], t2, Y - .5 * w * .8) + G(['C2'], Y - .4 * w, Y) + up(['D2']), n, D), 0, -23, .12); F.add('高弦', orc('trem', G(['D6', 'A5', 'D5'], X0, t2) + G(['G5', 'D6', 'G6'], t2, Y) + up(['D#6', 'A#5', 'D#5']), n, D) + orc('violas', G(['D4', 'A4'], X0, t2) + G(['D4', 'G4'], t2, Y) + up(['D#4', 'A4']), n, D), 0, -19, .3, [('hp', 200)])
    vs = np.zeros((F.n, 2), np.float32)
    for i, (ms, a, z) in enumerate(((('D4', 'A4', 'D5'), X0, X0 + w), (('D4', 'A4', 'D5', 'A5'), X0 + w, t2), (('D4', 'G4', 'D5', 'G5'), t2, Y), (('D#4', 'A#4', 'D#5', 'A#5'), Y, Y + W))): place(vs, choir(ms, z - a, 'a', None, .9, 4, .05, .07, seed=i + 5), a)
    F.add('人声', vs, 0, -18.5, .35); F.add('钟', bells([(x['t'], x['m'], .8, (-.3, .3, 0, .2)[i % 4]) for i, x in enumerate(A)] + [(x['t'] + .004, x['m'] + 12, .55, (.4, -.4)[i % 2]) for i, x in enumerate(A)] + [(Y, 'D#5', .8, 0)], n) , 0, -21, .3); F.add('大钟', st(bell('D3', .9, 'temple', 4.)), X0, -23, .3, [('hp', 110)])
    F.add('大鼓', drums([(X0, 'dagu', 1., 0), (X0 + .004, 'naobo', .9, .2), (t2, 'dagu', .7, 0), (Y - w * .5, 'dagu', .55, .1), (Y - w * .25, 'dagu', .7, -.1), (Y, 'dagu', .9, 0)], n), 0, -19.5, .2, [('ls', 90, -3)]); F.add('抄锣', tamtam(.75, 2, 3.)[:N(Y - X0 + .1)], X0, -23, .25)
    F.add('定音鼓', orc('timpani', [dict(t=X0 + w * x, d=.4, m=38, v=v, fl='') for x, v in [(0, .95)] + [(1 + i / 4, .4 + .1 * (i % 4 == 0) + .1 * i / k) for i in range(int((k - 1.1) * 4))]] + [dict(t=Y, d=.4, m=38, v=.95, fl='')], n, human=.003), 0, -21.5, .2, [('hp', 70)])
    y = arc(F.wet(), [(0, 0), (Y + W, 0), (Y + W + .10, -13), (Y + W + .45, -34), (n, -50)], .05)     # 尴尬：没有人敢让余音留着
    # 又“咚”了一下
    k = H(c, '2-4', '又咚|忘了停', Y + max(.62, 1.35 * w), .9); Q = Tai(3.2, 'palace'); Q.add('咚', orc('timpani', [dict(t=0, d=.8, m=38, v=.62, fl='')], 3., human=0), 0, -21, .3, pan=.3); c.mark(k, '定音鼓忘了停')
    return master(join(max(c.len, k) + 2.2, (o, 0), (y, 0), (Q.wet(), k)), -16.5)

# ———————————————————————————— 第三幕
@cue('M8', '3-1', end=('3-1', 1.5))
def M8(c):
    """隔壁传来的宫廷雅乐，小小的，一丝不苟。地砖一跳，全体噤声"""
    z = H(c, '3-1', '地砖顶开|顶开|啵', c.at('3-1', 1.5)); n = z + .6; M = Tai(n, 'palace'); k, bpm = fit(0, z, 100, 1); b = z / max(2, k); A = parse("6,:1 3:1 2:.75 3:.25 6,:1 6 5 3", 'F4', 60 / b, .0, .6); c.stop(z)
    M.add('笙', orc(SHENG, mv(A, 12) + mv(A, 7), n, [(0, .5), (n, .6)], human=.004), 0, -26, .3); M.add('钟', bells([(x['t'], x['m'], .5, .25 * (-1) ** i) for i, x in enumerate(A)], n), 0, -27, .3); M.add('拨', orc('pizz', [dict(t=i * b / 2, d=.15, m=midi(('D5', 'A4', 'A5', 'D5', 'G5', 'D5', 'A5', 'A4')[i % 8]), v=(.6, .4)[i % 2], fl='') for i in range(int(n / b * 2))], n, human=.004), 0, -26, .25)
    return master(eq(M.wet(), ('lp', 3000), ('hp', 220)), -27)
@cue('M8b', ('3-1', 5.), end=('3-1', None))
def M8b(c):
    """朕请他来的。——扣上扣子"""
    k = c.line('3-1', 1).end + .10; M = Tai(c.len + 2., 'palace'); x, ts = kou(0, min(.17, max(.12, (c.len - k) / 3.2))); [c.mark(k + t, f'扣{i + 1}') for i, t in enumerate(ts)]; M.add('扣', x, k, -24, .3); return fin(M.wet(), -25)

@cue('M9', '3-2', end=('3-2', None))
def M9(c):
    """一把三弦说两个人的话：太白问，规规矩矩，是天庭那粒种子；悟空答，往上一滑，是笑主题的头。帽子扣下来，音乐也被扣进去了"""
    L = [c.line('3-2', i) for i in range(5)]; hd = c.at('3-2'); K = H(c, '3-2', '帽落|扣下|噗', L[3].t - .3, 1.6); Q = max(K + .5, H(c, '3-2', '扒开', L[4].t + (L[4].end - L[4].t) * .5, 2.)); lk = max(K + .3, H(c, '3-2', '往左', L[3].end + .05, .8)); rk = max(lk + .2, H(c, '3-2', '往右', lk + .36, .5)); n = c.len + 1.8; ev = []; c.mark(K, '帽子扣下')
    def say(s, a, z, v=.55): nt = parse(s, 'D3', 60, vel=v); T1 = nt[-1]['t'] + nt[-1]['d']; ev.extend([{**x, 't': a + x['t'] * (z - a) / T1, 'd': x['d'] * (z - a) / T1} for x in nt])
    say("6,:.5. 3:.5.", .08, L[0].t - .02, .62)                                      # 抬手，请
    say("6,:1. 0:1 3:1. 0:1 2:.75. 3:.25. 6,:1. 0:.6", L[0].t, L[1].t - .02, .42)    # 上天来，求什么
    say("5,:.5. 1:.5. 5:1/ 0:1 3:.5. 2:.5. 5:1/ 0:.6", L[1].t, L[2].t - .02, .46)    # 求盏灯，不走的
    say("6,:1. 3:1. 2:.75. 3:.25. 6:1.", L[2].t, L[2].end + .05, .42); g = K - L[2].end - .08   # 有。先做官
    if g > .3: say("5:1. 6:1. 5:1. 3:1.", K - min(g, .72), K, .62)                   # 双手把帽子举过来，四步
    ev.append(dict(t=K, d=.5, m=midi('D3'), v=.8, fl='.', g=None))
    ev += [dict(t=lk, d=.3, m=midi('A3'), v=.6, fl='/', g=None), dict(t=rk - .13, d=.1, m=midi('F#3'), v=.5, fl='.', g=None), dict(t=rk, d=.3, m=midi('A3'), v=.62, fl='/', g=None)]; c.mark(lk, '往左找'); c.mark(rk, '往右找'); c.mark(Q, '扒开·亮一半')   # 左转转，右转转
    ask = "6,:1. 0:1 3:1. 0:1.2 2:1. 0:.6"
    if Q > L[4].t + .5: say(ask, L[4].t + .12, Q - .06, .46); say("5,:.5. 1:.5. 5:1.4/", Q, min(Q + .62, c.len - .02), .56)      # 以镜尾为限，不以台词尾为限：扒帽檐可以比太白说完还晚，拿台词尾去减会得出负时长。他解释他的，帽子里头听着；一扒开，悟空那半句「往上够」正好露出来
    else: say("5,:.5. 1:.5. 5:1/ ", Q, L[4].t + .1, .6); say("0:.5 " + ask, L[4].t, L[4].end, .4)
    if Q < L[4].end - .1: ev += [dict(t=L[4].end + .14, d=.12, m=midi('F#3'), v=.6, fl='.', g=None), dict(t=L[4].end + .36, d=.5, m=midi('E3'), v=.66, fl='', g=None)]   # 是您小了。——嗯。扒开若在话音之后，那半句「往上够」就是回答，两个人不能抢同一口气，“嗯”便不要了
    x = sanxian(hum(sorted(ev, key=lambda e: e['t']), 3, .005, .1), 2, n); t = T(len(x)); p = np.interp(t, [0, K, lk - .06, lk + .06, rk + .06, Q, Q + .3], [0, 0, 0, -.75, .75, .2, 0]); x = X.panmove(x.mean(1), 0, 0, p.astype(np.float32)) * 1.2
    x = lpf(x, [(0, 15000), (K - .012, 15000), (K + .008, 330), (Q, 360), (Q + .10, 1500), (n, 1500)], .9); x = x * np.interp(t, [0, K - .01, K + .01, Q, Q + .1, n], [1, 1, 1.5, 1.5, 1.15, 1.15])[:, None]   # 毡子里头
    M = Tai(n, 'studio'); M.add('三弦', x.astype(np.float32), 0, -24, .12); M.add('门廊', x.astype(np.float32), 0, -36, .6, room='hall'); return master(fog(M.wet(), spans(c, '3-2'), -2.), -25)

BIANZI = "3':.5. 2':.5. 1':.5. 6:.5. 1':.5. 5:.5. | 6:.5. 5:.5. 3:.5. 2:.5. 3:.5. 5:.5. | 2':.5. 1':.5. 6:.5. 5:.5. 3:.5. 5:.5. | 6:.5. 5:.5. 3:.5. 2:.5. 3:.5. 1:.5."   # 悟空主题乙段，一根一根编成辫子：同样的音，全剪成一样长，三拍一结
def pao(n, bpm, ch, seed=0, tail=.3):
    """万马：悟空主题乙段全奏，n 拍。马蹄是「哒·哒哒」，不是机关枪：四拍一口气，每口气都往前栽"""
    b = 60 / bpm; ln = n * b + tail; M = Tai(ln, 'hall'); A = [x for x in parse(WUKONG_B, 'D5', bpm, vel=.85) if x['t'] < n * b - .02]; A[-1]['d'] = min(A[-1]['d'], n * b + tail - A[-1]['t']); C_ = [x for x in chords(ch, bpm, v=.8) if x['t'] < n * b - .02]; lo_ = low(C_); D = [(0, .95), (b, .8), (n * b, 1.)]
    M.add('唢呐', lin('suona', mv(A, -12), ln, seed=seed + 7), 0, -15.5, .16, pan=.08); M.add('笛', lin('dizi', A, ln, seed=seed + 4), 0, -18, .2, DI, pan=-.25); M.add('小提琴', orc('violins_fast', mv(A, -12) + A, ln, D), 0, -18.5, .25, [('hp', 220)])
    M.add('圆号', orc('horns', stab(hi(C_, 3), bpm, 'X..x..x.X..x.xx.', b * .3), ln, D), 0, -21.5, .22); M.add('长号', orc('trombone', [{**x, 'm': x['m'] + 12 if x['m'] < 43 else x['m']} for x in stab(lo_, bpm, 'X.......X.....x.', b * .4)], ln, D), 0, -22, .15, [('hp', 110)])
    M.add('马蹄弦', orc('violas_fast', stab(hi(C_, 2), bpm, 'X.xxo.xxX.xxo.xx', b * .2), ln, D), 0, -24, .1, [('hp', 180)]); M.add('低弦', orc('celli_fast', stab(lo_, bpm, 'X.xxo.xxX.xxo.xx', b * .2), ln, D), 0, -22, .08, [('hp', 120)]); M.add('低音', orc('basses_pizz', stab(low(C_), bpm, 'X.....x.X.......', .25), ln), 0, -25, .05)
    M.add('堂鼓', beats('X.oxo.xxX.oxx.xo', n / 4, bpm, 'tanggu', .8, seed + 1, (.12, -.12))[:M.n], 0, -20.5, .12); M.add('大鼓', beats('X.....x.x.......', n / 4, bpm, 'dagu', .95, seed + 2)[:M.n], 0, -21, .12, [('ls', 90, -3)]); M.add('琵琶扫', plucked('pipa', [x for i in range(0, n, 2) for j, m in enumerate(PEN('D4', 'D5')) for x in chord([m], i * b + .012 * j, .3, .6)], .35, ln), 0, -27, .15); M.add('钹', st(naobo(.7, seed), .3), 0, -26, .2); return M.wet()
@cue('M10', '3-3', end=('3-4', 2.5))
def M10(c):
    """辫子扯开的那一下，观众要跟那匹马一起醒过来。前面越规矩越好；然后一声呼哨，悟空主题全片第一次放开唱。音乐跑远了，留下一只低音单簧管陪胖马坐着；再一转眼，整支队伍从左耳轰到右耳"""
    L0, L1 = c.line('3-3', 0), c.line('3-3', 1); J = H(c, '3-3', '蝴蝶结|扯开|炸开', L1.end - .25, 1.2); V = max(J + .3, H(c, '3-3', '呼哨', J + .62, 1.2)); F = max(V + .8, H(c, '3-3', '胖马', V + 2., 1.5)); G2 = max(F + .3, H(c, '3-3', '咻|滚出', F + 1.4, 1.6)); E = c.at('3-4'); Z = H(c, '3-4', '过完|收净', c.at('3-4', 2.4)); n = max(c.len, Z) + .8
    for t, s in ((J, '蝴蝶结·刮奏'), (V, '呼哨·悟空主题'), (E, '穿殿'),): c.mark(t, s)
    # 编成辫子的小步舞：同一条旋律，每个音剪得一样长，两股一前一后绞着
    M = Tai(n, 'hall'); k, bpm = fit(.05, J, 130, 3); b = 60 / bpm; bar = lambda i: .05 + i * 3 * b; A = [x for x in parse(' '.join([BIANZI] * 2), 'D5', bpm, .05, .5) if x['t'] < J - .03]; ln = n
    for i, x in enumerate(A): x['v'] = (.62, .4, .48, .4, .5, .4)[i % 6]
    M.add('辫一', orc('celesta', A, ln, human=.003), 0, -24, .2, pan=-.25); M.add('辫二', orc('pizz', [{**x, 't': x['t'] + b, 'm': x['m'] - 12} for x in A if x['t'] + b < J - .03], ln, human=.003), 0, -24, .15, pan=.3); BS = ('G2', 'D3', 'E3', 'A2'); M.add('步', orc('celli_pizz', [y for i in range(k // 3) for y in chord([BS[i % 4]], bar(i), .3, .65)], ln) + orc('violas_fast', [y for i in range(k // 3) for j in (1, 2) for y in chord(('B3', 'D4') if i % 2 == 0 else ('A3', 'D4'), bar(i) + j * b, .1, .45, '.')], ln, [(0, .5), (n, .5)]), 0, -25, .15)
    # 扯开：刮奏炸成十丈长，弦乐屏着一口气，等那声呼哨
    M.add('刮', gliss('guzheng', PEN('D3', 'D7'), .42, .85, (-.8, .8), 1.7), J, -17, .35); M.add('竖琴', orc('harp', [dict(t=J + .02 + .40 * (i / 22) ** .75, d=.8, m=m, v=.6 + .35 * i / 22, fl='') for i, m in enumerate(PEN('A3', 'B7')[:22])], ln, human=.002), 0, -19, .35); M.add('光', bells([(J + .30 + .05 * i + .01 * (i % 3), m, .5 - .03 * i, (-1) ** i * .6) for i, m in enumerate(('D7', 'A6', 'E7', 'B6', 'F#7', 'A7'))], ln, 'chime'), 0, -27, .5)
    M.add('屏息', hush(orc('trem', chord(['E4', 'A4', 'D5', 'E5'], J + .08, V - J, .7), ln, [(J, .15), (V, 1.)]) + orc('celli_trem', chord(['A2', 'E3'], J + .08, V - J, .7), ln, [(J, .15), (V, .9)]), V - .045), 0, -21, .2)
    pre = arc(fog(M.wet(), [(L0.t, L0.end), (L1.t, min(L1.end, J - .1))]), [(0, 0), (J, 0), (V, 1), (V + .1, -3), (V + .8, -30), (n, -40)], .06)
    # 放开跑
    k1, bp1 = fit(V, E, 134, 2); R1 = pao(k1, bp1, "G2,D3,B3,D4:4 F#2,D3,A3,D4:4 E2,B2,G3,D4:4 A2,E3,A3,C#4:4", 0); t = T(len(R1)); f = F - V; w = smooth(np.interp(t, [0, f - .1, f + .45], [0, 0, 1]).astype(np.float32), .1)[:, None]
    far = reverb(eq(R1, ('lp', 900), ('hp', 240), ('hs', 700, -4)) * np.array([.45, 1.]), 'canyon', .9, .7)[:len(R1)]; far = arc(far, [(0, -9), (f + .4, -11), (E - V - .5, -19), (E - V, -26)]); run = R1 * (1 - w) + far * w; run = hush(run, E - V, None, .05)
    # 胖马：我就不去了
    S = Tai(n, 'canyon'); u = G2 - F; gu = [x - F for x in c.hits('3-3', '骨碌') if F + .7 < x < G2 - .05]; s1 = (gu[0] - .12) if gu else u
    sit = [dict(t=0, d=min(.26, u * .5), m=54, v=.7, fl=''), dict(t=min(.30, u * .55), d=max(.12, min(.62, s1 - min(.30, u * .55))), m=52, v=.6, fl='')] + [dict(t=x, d=.13, m=(54, 57)[i % 2], v=.6, fl='') for i, x in enumerate(gu)]; fall_ = min(1.5, E - G2 - .05); sit.append(dict(t=u, d=fall_ + .05, m=50, v=.75, fl='')); S.add('低单', dihei(sit, u + fall_ + .3, [(0, .7), (u, .8), (u + fall_ * .5, .5), (u + fall_, .08)], [(0, 0), (u + .1, 0), (u + fall_, -15), (9, -15)]), F, -22, .25, pan=.15)
    # 穿殿：从左耳到右耳，擦过去时调门往下一沉
    k2, bp2 = fit(E, Z, 142, 1); R2 = pao(k2, bp2, "D2,D3,A3,D4,F#4:4 B1,B2,F#3,D4,F#4:2 E2,B2,G3,D4:4 A2,E3,A3,C#4:4", 3, .3); R2 = curve(R2, [(0, .45), ((Z - E) * .42, .4), ((Z - E) * .62, -.45), (9, -.5)]); t = T(len(R2)); v = np.clip(t / (Z - E), 0, 1); p = -1.5 + 3. * v; mid = R2.mean(1, keepdims=True); sd = R2 - mid; q = np.clip(np.tanh(p * 1.4), -.92, .92); a = ((q + 1) * np.pi / 4)[:, None]; near = np.exp(-(p / 1.15) ** 2)[:, None]
    R2 = (mid * np.concatenate([np.cos(a), np.sin(a)], 1) * 1.3 + sd * near * .9) * (.40 + .60 * near); c.stop(Z)
    o = join(n, (pre, 0), (run * db(4.), V), (S.wet(), 0), (R2 * db(6.5), E)); return master(o, -16)
@cue('M10b', ('3-4', 3.0), end=('3-5', 1.0))
def M10b(c):
    """两颗扣子。第二颗带一条小小的礼炮尾巴，礼炮的火星飘出去，就成了下一镜的流星"""
    a, z = c.line('3-4', 1), c.line('3-4', 2); g = z.t - a.end; M = Tai(c.len + 2.4, 'palace'); k1 = a.end + (.08 if g > .5 else .02); x, ts = kou(0, .17 if g > .7 else .13); M.add('扣一', x, k1, -25, .25); c.mark(k1, '扣一')
    k2 = z.end + .06; x, ts = kou(0, .14); M.add('扣二', x, k2, -22, .3); c.mark(k2, '扣二'); s = k2 + ts[2] + .16; A = at_("6,:.09. 6,:.09. 3:.17. 6:.42", 'F5', 0, .7); M.add('礼乐', orc((17, 59), A, 1.6, [(0, .75), (.36, .9), (.75, .3)], human=.003), s, -21, .4, pan=.2); M.add('礼乐和', orc('horns', at_("0:.18 6,:.17. 3:.42", 'F4', 0, .6), 1.6, [(0, .6), (.8, .3)], human=.004), s, -25, .35, pan=-.2); c.mark(s, '礼乐')
    p = s + .35; M.add('礼炮', st(eq(dagu(.5, 1), ('lp', 800), ('hp', 95))[:N(.8)], .1), p, -29, .5); r = rng('礼炮'); M.add('火星', bells([(p + .05 + .75 * r.random() ** .7, int(r.choice(PEN('A6', 'D8'))), r.uniform(.15, .4), r.uniform(-.8, .8)) for _ in range(9)], c.len + 2.4, 'chime'), 0, -31, .8, room='cosmos'); return fin(M.wet(), -23)
@cue('M11', '3-5', end=('3-5', None))
def M11(c):
    """小猴没见过这么多灯，以为是大王寄回来的。笑主题轻轻地、完整地唱一遍；最后那两个音，是小胖马替他们落的地：咚，咚"""
    a = H(c, '3-5', '流星', c.at('3-5', .45), .8); L = c.line('3-5', 0); h1 = H(c, '3-5', '咚|落地', c.at('3-5', 3.7)); E = c.end('3-5'); h2 = [x for x in c.hits('3-5', '咚') if .25 < x - h1 < 1.]; h2 = h2[0] if h2 else h1 + .55; t0 = max(.12, a - .08); n = c.len + 4.; M = Tai(n, 'canyon')
    fast = (h1 - t0) / 6 < .43   # 落地太早，就让他先唱完，马落在「2」上
    f = bend([(0, t0), (4.5, h1), (5.5, h2), (7, h2 + .95)]) if fast else bend([(0, t0), (4, t0 + (h1 - t0) * .645), (6, h1), (7, max(h2, h1 + .5))]); e = f(7); c.mark(f(0), '笑主题', True); c.mark(L.t, '大王·暖', True); c.mark(f(6), '5,·咚', True); c.mark(f(7), '1·咚', True)
    A = onto([{**x, 'fl': x['fl'].replace('.', '')} for x in parse("5,:.5 1:.5 5:.5 3:.5 6:.25~ 5:.25 3:.25~ 2:.25 3:1 | 5:.5 3:.25~ 2:.25 1:.25 2:.75 5,:1~ 1:1", 'D5', 60, vel=.58)], f); A[-1].update(d=1.5, fl='v'); A[4]['v'] *= .9
    M.add('箫', lin('xiao', A, seed=3, expr=[(t0, .7), (f(2.5), 1.), (f(4), .75), (f(5.2), .95), (f(6), .85), (e + .4, .8), (e + 1.4, .3)]), 0, -20, .34, pan=-.08)
    G = [(0, 'D4', .4), (.5, 'A4', .3), (1, 'F#5', .4), (1.5, 'A4', .25), (2, 'B3', .4), (2.5, 'F#4', .3), (3, 'D5', .4), (3.5, 'F#5', .25), (4, 'G3', .42), (4.5, 'D4', .3), (5, 'B4', .4), (5.5, 'E5', .3), (6, 'A3', .4), (6.5, 'E4', .25), (7, 'D3', .45), (7.35, 'A3', .3), (7.7, 'D4', .3), (8.1, 'F#4', .28), (8.6, 'A4', .25), (9.2, 'D5', .22)]; M.add('筝泛', plucked('guzheng', hum([dict(t=f(x), d=1., m=midi(m), v=v, fl='o', g=None) for x, m, v in G], 5, .01), .15, n), 0, -25, .45)
    # “大王！”弦乐暖一下，像有人应了一声
    D = [(t0, .08), (L.t - .1, .15), (L.t + .15, .55), (L.end + .2, .42), (f(5), .3), (f(6.6), .35), (e + .4, .35), (e + 1.8, .02)]; q = [f(2), f(4), f(6), e]; prg = [(t0, ('D4', 'F#4', 'A4'), 'D3'), (min(L.t, q[1] - .4), ('D4', 'G4', 'B4'), 'G2'), (q[1], ('D4', 'E4', 'B4'), 'E3'), (q[2], ('C#4', 'E4', 'A4'), 'A2'), (e, ('D4', 'F#4', 'A4'), 'D3')]
    ends = [p[0] for p in prg[1:]] + [e + 1.7]; M.add('弦', orc('violas', [x for (a, ms, _), z in zip(prg, ends) for x in chord(ms[:2], a, z - a, .55)], n, D) + orc('violins2', [x for (a, ms, _), z in zip(prg, ends) for x in chord(ms[2:], a, z - a, .5)], n, D), 0, -26, .4, [('hp', 180)]); M.add('低', orc('celli', [x for (a, _, m), z in zip(prg, ends) for x in chord([m], a, z - a, .5)], n, D), 0, -28, .25)
    r = rng('流星'); M.add('星', bells([(a + .03 + (E - a) * r.random() ** 1.3, int(r.choice(PEN('A6', 'D8'))), r.uniform(.12, .32), r.uniform(-.9, .9)) for _ in range(12)], n, 'chime'), 0, -34, .8, room='cosmos'); M.add('落地', drums([(h1, 'tanggu', .35, -.45), (h2, 'tanggu', .22, -.5)], n), 0, -30, .3, [('lp', 600)]); return fin(arc(fog(M.wet(), [(L.t, L.end)], -1.5, -4), [(0, -4), (a, -3.5), (L.t, -1.5), (h1 - .4, 1), (e, 0), (e + 1.2, -4), (n, -6)], .4), -24.5, 2.)
