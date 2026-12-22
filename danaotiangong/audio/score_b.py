"""作曲乙：M12–M21，第四幕《再吃一颗》与第五幕《让让，我回家》。
这一段的弧线：美（4-1）→ 欢（4-2）→ 观众先于他感到的一丝不对（4-3、4-4）→ 体面地停住（4-5）→ 横（鼓）→ 形（琴）→ 竖（合唱）→ 像关门一样收住。
调性的账：家、星、他都在 D；天庭在 F 宫。5-10 从 #F 起，每撞一层升一个全音：#F #G #A C，第五层正好回到 D —— 他是一路往家的调上冲的；最后停在导音上，“到家”那个音留给 6-1 去要，它也没给。
静默前收得干净的地方各自成条（M18 / M18b / M18c …），一条里只有一种响度、一种房间。
"""
from score import *
from score_a import kou, ya, fog, spans   # 扣子、“压着就亮”全片只有一种声音；雾也用同一层
BT = 60 / 126                     # 吃桃的拍长，与 common.js 的 BEAT 同
def xiao_(A): A[0]['fl'] += '^'; A[2]['g'] = A[2]['m'] + 2; A[8]['fl'] = ''; A[9]['g'] = A[9]['m'] + 2; return A        # 笑主题的倚音全片一个样：还是那个小孩
nt = lambda t, d, m, v=.7, fl='': dict(t=t, d=d, m=midi(m), v=v, fl=fl, g=None)
fade_in = lambda a, b, lo=0., hi=1.: [(0, lo), (a, lo), (b, hi)]

# ———————————————————————————— 小工具
def near(c, shot, keys, x, lo=-1e9, hi=1e9):
    """导演写的声音点里，落在 [lo, hi]（段内秒）之内、最靠近预想时刻的那一个；都没有就用预想的（x 也是段内秒）"""
    q = [h for k in keys.split() for h in c.hits(shot, k) if lo <= h <= hi]; return min(q, key=lambda h: abs(h - x)) if q else c.missed(shot, keys, float(np.clip(x, lo, hi)))
def series(c, shot, keys, xs, tol=.6):
    """一串落点（撞穿五层、一次次变化）：逐个去认领声音点，认不到的用预想"""
    return [near(c, shot, keys, x, x - tol, x + tol) for x in xs]
def sing(n, parts, voices=4, seed=0):
    """合唱分句：parts=[(起, 长, [音], 元音, 到, 力度, 起音秒)]"""
    o = np.zeros((n, 2), np.float32)
    for i, (t, d, ms, a, b, v, att) in enumerate(parts): place(o, choir(ms, d, a, b, v, voices, att, min(.9, .35 + d * .25), seed=seed + i), t)
    return o
def bus(M, spans, a=.035, b=.004, to=0.):
    """把到此为止加进来的声部在几段时间里按住（混响照样飘着）：给人让出空当"""
    g = np.ones(M.n, np.float32)
    for t0, t1 in spans: i, j, k, q = N(t0), N(t1), N(a), N(b); e = np.full(max(0, j - i), to, np.float32); e[:k] = np.linspace(1, to, k)[:len(e)]; e[-q:] = np.linspace(to, 1, q)[-len(e):] if len(e) else e[-q:]; g[i:j] = np.minimum(g[i:j], e[:len(g[i:j])])
    M.dry *= g[:, None]
    for r in M.send: M.send[r] *= g[:, None]
tutti = lambda *ys: lay(max(map(len, ys)), *[(y, 0) for y in ys])      # 几个声部并成一轨（长短不一也行）
def lay(n, *ys):
    """几段各自定好响度的声音叠在一起"""
    o = np.zeros((n, 2), np.float32); [place(o, y, t) for y, t in ys]; return o
def shut(y, t, a=.05): i, k = N(t - a), N(a); y = y.copy(); y[i:i + k] *= np.linspace(1, 0, k)[:len(y[i:i + k]), None] ** 1.5; y[i + k:] = 0; return y
def koushao(notes, length, seed=0):
    """口哨：几乎只有一根纯音，加一缕气。吹得不经心，音头从底下溜上去"""
    p = dict(harm=[0, -27, -38], fmt=[(1500, 0, 1.)], dyn=3, vib=(5.3, .17, .3), am=.16, att=.05, rel=.12, port=.11, breath=0, hop=128); LINE['koushao'] = p; y = line('koushao', notes, length, seed); mi, amp, ons, _ = curves(notes, p, len(y), seed)
    f = mtof(mi).astype(np.float32); w = pink(len(y), (seed, 'ks'), -1); return y + svf(w, f, 9., 'bp') * amp * .22 + band(w, 2500, 8000) * amp * .02 + band(w, 900, 4000) * ons * .10
ZHU = [('hs', 3600, -3.5), ('peak', 5200, -4.5, .9)]                   # 笛膜收一收：亮，但不扎
wu = lambda c, y, *shots: fog(y, spans(c, *shots), 0., -4.)              # 台词底下让开 1–4 kHz（让几个 dB 由各条自己的 arc 管）

# ———————————————————————————— 第四幕　再吃一颗
@cue('M12', '4-1', end='4-1')
def M12(c):
    """银河是一棵树。先是一颗桃的一丝哼；镜头停在小村子上，箫只吹一个音，像村里谁在哼；升回枝上，这个音跃上五度，开了半扇窗。
    两只猴子斗嘴的时候底下只留一层会动的雾；太白那句“哪有主人”还没说完，镜头一口气拉开，第二句的「6, 3」才真正跃上去，满天都接住它：要观众先笑，再忘了呼吸"""
    E = c.end('4-1'); L = [c.line('4-1', i) for i in range(4)]; v = near(c, '4-1', '村 犬吠 狗', 1.5, .8, 2.4); up = near(c, '4-1', '升回 枝上', L[0].t - .45, v + .6, L[0].t - .1); out = near(c, '4-1', '一口气 全景 推起来', min(L[3].t + (L[3].end - L[3].t) * .52, E - 1.75), L[2].end, E - 1.2); op = min(up + .25, L[0].t - .15)
    f = bend([(0, v), (1, op), (4.5, L[1].end), (8, out - .55), (9, out + .02), (12, E)]); M = Mix(E + 3.5, 'cosmos'); c.mark(op, '升回枝上', True); c.mark(out + .02, '一口气拉开')
    # 哼：一颗、两颗、几颗；拉开以后才是一片
    hum = [(0., E + .8, ['F#4'], 'm', None, .34, .5), (.55, E + .2, ['A4'], 'm', None, .3, .7), (v - .2, E - v + .8, ['D4', 'E5'], 'm', 'u', .3, .8)]
    M.add('哼', sing(M.n, hum, 3, 11), 0, -31, .4)
    M.add('众声', sing(M.n, [(op - .28, f(4.5) - op + .3, ['A3', 'D4', 'F#4', 'A4'], 'u', 'o', .5, .34), (f(4.4), f(8) - f(4.4), ['G3', 'D4', 'F#4', 'B4'], 'o', 'u', .4, .8)], 3, 21), 0, -30, .45)
    M.add('满天', sing(M.n, [(out - .26, f(11) - out + .3, ['D3', 'A3', 'D4', 'F#4', 'A4', 'D5', 'F#5'], 'u', 'a', .85, .3), (f(11) - .1, E - f(11) + .7, ['G3', 'B3', 'D4', 'F#4', 'B4', 'D5'], 'a', 'o', .75, .35)], 4, 25), 0, -22, .5)
    S = onto(parse(STAR_A, 'D5', 60, vel=.7), f)[:10]; S[5]['d'] = min(S[5]['d'], f(7.6) - S[5]['t']); S[-1]['d'] = E + .9 - S[-1]['t']; k = next(i for i, n in enumerate(S) if n['t'] > f(7.9))      # 第二句停在「6」上：下一镜他正好从半空里落在枝头
    M.add('箫', line('xiao', S, seed=2, expr=[(0, .8), (op - .1, .75), (op + .1, 1), (L[0].t, .8), (f(5.5), .5), (f(7.8), .6), (out, 1.05), (E, 1.05), (E + .8, .3)]), 0, -19, .36, pan=-.06)
    D = [(0, 0), (op - .35, 0), (op + .12, .6), (op + .5, .5), (L[0].t + .25, .38), (f(6.5), .3), (out - .5, .34), (out + .06, 1.), (out + 1., .95), (E, 1.), (E + .9, .1)]      # 拉开以后只许往上长，不许回落：全片第一次美得让人不说话，就在这三秒
    ch = onto(chords("- D3,A3,D4,F#4:3 G2,D3,B3,F#4:2 E2,B2,G3,D4:2 A2,E3,A3,D4:1 D3,A3,D4,F#4:2 G2,D3,B3,F#4:1", 60), f); top = [x for x in ch if x['t'] > out - .1]; ch_ = [{**x, 'd': min(x['d'], E + .7 - x['t'])} for x in ch]
    M.add('高弦', orch('violins', [{**n, 'fl': ''} for n in S[1:k]] + [{**n, 'm': n['m'] + 12} for n in hi([x for x in ch if x['t'] < f(3.9)], 1)], dyn=D), 0, -27, .45, [('hp', 250)])
    M.add('高弦开', orch('violins', [{**n, 'fl': ''} for n in S[k:]] + mv([{**n, 'fl': ''} for n in S[k:]], 12), dyn=D), 0, -20.5, .42, [('hp', 250), ('hs', 5000, 2)])
    M.add('弦乐', tutti(orch('violas', hi(ch_, 2), dyn=D), orch('celli', low(ch_, 2), dyn=D), orch('violins2', mv(hi(top, 2), 12), dyn=D)), 0, -22.5, .32); M.add('低弦', orch('basses', low(ch_, 1, -12), dyn=D), 0, -26, .1); M.add('圆号', orch('horns', [{**x, 'd': min(x['d'], E + .5 - x['t'])} for x in hi(top, 3)], dyn=[(0, .4), (out, .5), (out + .5, .75), (E, .8), (E + .6, .1)]), 0, -25, .35)
    # 竖琴（古筝）：升回枝上只撩一下；一口气拉开才是一把琶音把整个画面掀起来，之后每拍两三颗，像光往下落
    M.add('撩', gliss('guzheng', penta('A3', 'A5'), .3, .45, (-.4, .4), 1.25, 3), op - .3, -28, .4); M.add('掀', gliss('guzheng', penta('D3', 'D7'), .56, .72, (-.7, .7), 1.35, 4), out - .52, -21, .4); M.add('落', plucked('guzheng', [nt(out + .02 + i * .012, 3, m, .8) for i, m in enumerate(('D3', 'A3', 'F#4', 'D5'))], spread=1.2), 0, -21.5, .4); M.add('地', lay(M.n, (st(bell('D3', .6, 'temple', 4.)), out + .02), (st(dagu(.55, 1)) * .6, out + .02)), 0, -26, .3)
    r = rng('m12'); q = [nt(f(b), 1., m, r.uniform(.3, .5)) for b, m in ((1.5, 'A5'), (2, 'F#5'), (2.5, 'E5'), (3, 'D5'), (3.5, 'A4'), (4.5, 'B4'), (5.25, 'D5'), (6, 'B4'), (6.5, 'G4'), (7.25, 'E4'))] + [nt(f(b), 1., m, r.uniform(.5, .7)) for b, m in ((9.25, 'A4'), (9.5, 'D5'), (9.75, 'F#5'), (10, 'A5'), (10.25, 'F#5'), (10.5, 'D5'), (10.75, 'A5'), (11, 'B4'), (11.25, 'D5'), (11.5, 'F#5'), (11.75, 'B5'))]
    M.add('筝', plucked('guzheng', q, 0., spread=1.4), 0, -26, .45)
    tw = np.zeros((M.n, 2), np.float32); [place(tw, st(bell(int(r.choice(penta('D6', 'A7'))), r.uniform(.2, .45), 'chime', seed=i), r.uniform(-.9, .9)), t0 + r.exponential(1.3)) for i in range(26) for t0 in (op if i < 6 else out,)]; M.add('星点', tw, 0, -33, .7)
    return wu(c, M.out(-18, arc=[(0, -5), (v, -4), (op - .1, -2.5), (op + .15, -.5), (L[0].t - .1, -2), (L[0].t + .4, -5), (out - .6, -5), (out + .05, 2), (L[3].end + .1, 4.5), (E - .3, 6.5), (E + .1, 5), (E + .6, -5), (E + 2.5, -16)]), '4-1')      # 话一说完就推开，一直推到镜尾

@cue('M13', '4-2', end='4-2')
def M13(c):
    """吃桃。前半是揣着宝贝踮脚要走；回头一眼，全停，只剩那片哼声还在 —— 岔路口。然后开吃：竹笛、拨弦、骨碌碌的低拨，咔嚓和噗由动作自己打。
    底下那片哼声有六个人，后景断一道光，就少一个人；到最后一声“叮”，笛子底下是空的。没有人会注意"""
    E = c.end('4-2'); l = c.line('4-2', 0); t0 = near(c, '4-2', '咔嚓 开吃', c.at('4-2', 2.9), l.end + .1, E - 7 * BT); pk = near(c, '4-2', '摘 最亮', c.at('4-2', .87), .3, 1.8); f = lambda b: t0 + b * BT; M = Mix(E + 3, 'hall')
    for b, n in ((0, '开吃'), (6, '叮「5,」'), (7, '叮「1」')): c.mark(f(b), n)
    stp = near(c, '4-2', '停一拍 停住', max(l.end - .1, t0 - .78), pk + .8, t0 - .3)     # 停住、回头、咽口水：岔路口，从这里到开吃只剩那片哼
    # 哼：六个声部，一个一个不见
    gone = sorted(h for h in c.hits('4-2', '光锥') if h > t0) or [f(b) for b in (.4, 2.3, 3.4, 4.3, 5.1, 6.2)]; gone = (gone + [gone[-1] + .5 * i for i in range(1, 7)])[:6]
    for i, (m, g) in enumerate(zip(('A4', 'D3', 'F#4', 'B3', 'D4', 'A3'), gone)): M.add(f'哼{i}', choir([m], max(.6, min(g, E) + .1), 'u', None, .45, 3, .5, .55, seed=40 + i), 0, -32.5, .3)
    # 揣桃要走：拍子从开吃那一下倒着数回来，前面空出一拍半
    k = int((t0 - .1) / BT * 2); cell = ['1,', '5,', '3', '5,', '6,', '3', '1', '5,']; w = [nt(t0 - j * BT / 2, .3, deg(cell[(-j) % 8], 'D4'), .42 + .12 * (j % 4 == 0), '.') for j in range(k, 2, -1) if t0 - j * BT / 2 < stp - .06]
    M.add('踮脚', plucked('pipa', w, -.2, length=t0 + 1), 0, -25, .2); M.add('踮脚低', orch('celli_pizz', [{**n, 'm': n['m'] - 12} for n in w[::2]], length=t0 + 1), 0, -27, .15)
    M.add('暖', tutti(orch('celli', [nt(pk, 1.5, 'D3'), nt(pk + .05, 1.5, 'A3')], dyn=[(0, .1), (pk, .25), (pk + .55, .62), (pk + 1.5, .1)]), orch('violas', [nt(pk + .03, 1.45, 'F#4'), nt(pk + .1, 1.4, 'D4')], dyn=[(0, .1), (pk, .25), (pk + .6, .6), (pk + 1.5, .1)])), 0, -25, .3)
    # 开吃
    mel = [{**n, 't': n['t'] + t0} for n in tempo(xiao_(parse(LAUGH, 'D5', 126, vel=.78)), 0, 3, .004)]; mel[-1]['d'] = .42; mel[-2]['d'] = .4
    M.add('笛', line('dizi', mel, seed=6, expr=[(0, 1), (f(3.9), .85), (f(4), 1), (f(7), .9)]), 0, -15, .18, ZHU, pan=-.12)
    M.add('低拨', orch('celli_pizz', [nt(f(b), .3, m, v) for b, m, v in ((0, 'D3', .9), (1, 'A2', .6), (2, 'B2', .8), (3, 'F#2', .6), (4, 'G2', .9), (4.5, 'G3', .45), (5, 'E2', .7), (6, 'A2', .8), (7, 'D2', .95))], length=M.n / SR), 0, -22.5, .12)
    off = [nt(f(b), .2, m, v, '.') for b, ms, v in ((.5, ('F#4', 'A4'), .5), (1.5, ('D4', 'A4'), .42), (2.5, ('D4', 'F#4'), .5), (3.5, ('A3', 'F#4'), .4), (5.5, ('B3', 'G4'), .5), (6.5, ('C#4', 'E4'), .4)) for m in ms]
    M.add('掰', plucked('pipa', off, .25, length=M.n / SR), 0, -26, .18)
    M.add('板', beats('..o...o...x.o...' + '..x...o...o.....', 1.7, 126, 'bangu', .5, 5, (.35,)), t0, -33, .1)
    dt = [near(c, '4-2', '叮', f(x[0]), f(x[0]) - .13, f(x[0]) + .13) for x in BITE if x[1] == '叮']; blk = near(c, '4-2', '全黑 灯灭 窗黑 窗全', f(3.5), t0 + BT, f(5)); i_ = min(range(len(dt)), key=lambda i: abs(dt[i] - blk)); dt[i_] = blk if abs(dt[i_] - blk) < .5 * BT else dt[i_]; c.mark(dt[i_], '叮·灯全黑')     # 核打在哪儿就在哪儿响；窗一扇扇全黑的那一帧，正好有一声「叮」压在上头
    ding = np.zeros((M.n, 2), np.float32); [place(ding, st(bell(deg(str(e[2]), 'D6'), .5, 'chime', seed=3), .3 * (-1) ** i), dt[i]) for i, e in enumerate(x for x in BITE if x[1] == '叮')]; M.add('叮', ding, 0, -25.5, .25)   # 固定音型 5 3 6 5 3 2 1：8-1、8-4 要让人认得出来
    return wu(c, M.out(-19.5, arc=[(0, -5), (pk + .5, -3.5), (t0 - .3, -4), (t0, 0), (f(7), .5)]), '4-2')

@cue('M14', '4-3', end='4-3')
def M14(c):
    """踮脚。同一个笑主题，只剩脚尖：五个音一级一级往上够，一个比一个迟，第六个没来，来的是“嗒”。
    底下有一个很低的音，从头就在，低到没有人听见它在；“嗒”的那一刻它没了，观众只觉得哪里凉了一下。然后那两个音，最后一次"""
    E = c.end('4-3'); l0, l1 = c.line('4-3', 0), c.line('4-3', 1); pk = near(c, '4-3', '嗒 捏 拧 摘', c.at('4-3', 5.), l0.end + 1.2, l1.t - .15); M = Mix(E + 1, 'hall')
    hd = near(c, '4-3', '屏住 停', pk - .9, pk - 1.3, pk - .5); lo = min(pk - 1.05, hd - .22); f = bend([(0, .12), (4.5, .12 + (lo - .12) * .44), (8.5, lo)])   # 越靠近越慢
    P = "5,:.5. 1:.5. 5:.5. 3:.5. 0:1 5,:.5. 1:.5. | 0:.5 6:.25. 5:.25. 3:.5. 0:.5 5,:.5. 1:.5. 2:.75. 3:.75. 5:1"; a = onto(parse(P, 'D4', 60, vel=.5), f)
    for i, n in enumerate(a): n['v'] *= 1 - .025 * i; n['fl'] = '.'
    a[-1]['fl'] = ''; M.add('尖', plucked('pipa', a, .05, length=E), 0, -23, .2); M.add('拨', orch('pizz', [{**n, 'm': n['m'] + 12, 'v': n['v'] * .8} for n in a], length=E), 0, -27, .25)
    M.add('跟', orch('celli_pizz', [nt(f(b), .3, m, v) for b, m, v in ((0, 'D3', .5), (2, 'A2', .4), (4, 'D3', .45), (6, 'F#2', .4), (7, 'G2', .4), (7.75, 'A2', .4))], length=E), 0, -28, .12)
    c.mark(lo, '够'); y = shut(M.out(-25), hd + .06, .16)      # 他屏住气，音乐也屏住；到“嗒”之前是空的
    n = N(pk); t = T(n); g = np.minimum(1, t / 1.6) * (1 + .06 * np.sin(2 * np.pi * .4 * t)); d = sum(np.sin(2 * np.pi * h * t + p) * k for h, p, k in ((36.71, 0, .5), (73.42, .4, 1.), (110.3, 1., .10), (146.83, 2., .16), (220.4, .3, .07))) * g; low_ = st(fade(d.astype(np.float32), .4, .045), 0, 0) * db(-32.5)   # 那个低音：D，全片的地
    G = Mix(2.6 + 2, 'hall'); e = near(c, '4-3', '两个音', l1.end + .12, l1.end - .02, l1.end + .5) - .02; h = .56; G.add('五一', plucked('guzheng', [nt(0, h, 'A3', .44), nt(h, 1.4, 'D4', .32, 'v')], -.1, length=4.5), .02, -30, .4)
    c.mark(e + .02, '「5,」'); c.mark(e + .02 + h, '「1」'); return shut(lay(N(max(E, e + h) + 3), (wu(c, y, '4-3'), 0), (low_, 0), (G.out(-33), e)), E + 1., 1.)      # 尾巴只许拖进下一镜一秒：4-4 屏住的时候，连上一条的余响都不能剩

@cue('M15', '4-4', end='4-4')
def M15(c):
    """家里的味道。第一口，弦乐从后面抱了他一下（笑主题的头三个音，慢下来就是一个怀抱）；嚼着嚼着，音乐自己屏住了，水声进来又走了。
    他说“家里的味道”的时候，笑主题已经在底下蹦回来了，催他别想；蹦到“2”，他看见了那颗核，笛子忘了往下吹"""
    E = c.end('4-4'); l = c.line('4-4', 0); bt = near(c, '4-4', '第一口 咔嚓', c.at('4-4', .24), .08, 1.); b2 = near(c, '4-4', '第二口', bt + .94, bt + .4, 2.1); ho = near(c, '4-4', '瀑布 慢', c.at('4-4', 2.5), bt + 1, l.t); no = near(c, '4-4', '核 停', max(c.at('4-4', 7.), l.end + 1.1), l.end + .6, E - .35); M = Mix(E + 3, 'hall')
    # 抱：D 大和弦从中间往两边打开
    u = ho - bt; D = [(0, .12), (max(.02, bt - .12), .2), (bt + .32, .8), (b2 - .05, .66), (b2 + .3, .95), (b2 + (ho - b2) * .55, .8), (ho - .05, .3), (ho + .22, .03), (ho + 1, .0)]
    M.add('抱低', orch('celli', [nt(max(0, bt - .5), ho - bt + .6, 'D3'), nt(bt, ho - bt + .1, 'A3')], dyn=D), 0, -23, .3); M.add('抱中', tutti(orch('violas', [nt(bt, ho - bt + .05, 'D4'), nt(bt, ho - bt + .05, 'F#4')], dyn=D), orch('violins2', [nt(bt + .05, ho - bt, 'A4')], dyn=[(t, x * .7) for t, x in D])), 0, -24, .35)
    M.add('抱唱', line('erhu', [nt(bt, u * .2, 'A3', .7), nt(bt + u * .2, u * .22, 'D4', .75), nt(bt + u * .42, u * .58, 'A4', .85, 'v')], length=ho + .6, seed=4, expr=[(0, .8), (bt + u * .6, 1), (ho, .35)], bright=-1.2), 0, -18.5, .3, [('hp', 160), ('peak', 2400, -2, 1.)])
    M.add('拥', plucked('guzheng', [nt(bt + i * .035, 1.5, m, .5) for i, m in enumerate(('D3', 'A3', 'F#4'))], length=bt + 4), 0, -26, .35); c.mark(bt, '第一口'); c.mark(no, '停在「2」')
    hug = shut(M.out(-20.5, arc=[(0, -1), (bt, 1), (b2 + .3, 2), (ho, 0)]), ho, .03); M = Mix(E + 3, 'hall')      # 屏住：抱着他的那一下整个没了，连房间都没了，好让那一秒瀑布进来
    # 蹦回来：先是拨弦在话底下探头，话一完竹笛盖上去
    b = BT * np.clip((no - l.t) / (5.25 * BT + .9), .85, 1.12); s0 = no - 5.25 * b; A = [{**n, 't': s0 + n['t'] * b, 'd': n['d'] * b} for n in xiao_(parse(LAUGH, 'D5', 60, vel=.72))[:-2]]; A[-1]['d'] = .85; sw = l.end - .12
    M.add('探头', plucked('pipa', [{**n, 'm': n['m'] - 12} for n in A], -.2, length=E + 1), 0, -26.5, .18)
    d = [n for n in A if n['t'] >= sw - .08] or A[-3:]; M.add('笛', line('dizi', d, length=E + 1, seed=8, expr=[(0, 1), (no, 1), (no + .25, .8), (no + .85, .12)]), 0, -16.5, .2, ZHU, pan=-.08)
    ac = [nt(s0 + x * b, .3, m, v) for x, m, v in ((0, 'D3', .6), (1, 'A2', .4), (2, 'B2', .6), (3, 'F#2', .5), (4, 'G2', .8), (5, 'A2', .6))]; M.add('低拨', orch('celli_pizz', ac, length=E + 1), 0, -25, .12)
    M.add('板', lay(M.n, *[(st(hit('bangu', v, i), .3), s0 + x * b) for i, (x, v) in enumerate(((3.5, .3), (4, .55), (4.5, .35), (4.75, .4)))]), 0, -33, .1)
    y = M.out(-21, arc=[(0, 0), (l.end - .2, -3.5), (l.end + .1, 0), (no, 0), (E, -2)]); return lay(len(y), (wu(c, y, '4-4'), 0), (hug, 0))

@cue('M16', '4-5', end='4-5')
def M16(c):
    """瑶池。一小班丝竹，斯斯文文，吃空气用的音乐：天庭主题加了花，板子落在筷子上。“您那颗”，所有人停在半空 —— 连同那个还没解决的音"""
    l0, l1, l2, l3 = (c.line('4-5', i) for i in range(4)); z = .1; sp = near(c, '4-5', '停 筷子停 半空', l2.t + .7, l2.t + .05, l3.t - 1.2); M = Mix(sp + 1, 'palace'); n, bpm = fit(z, sp, 104, 1); b = 60 / bpm; f = lambda x: z + x * b
    G = parse("6,:1 3:.75 5:.25 2:.5 1:.25 2:.25 3:.5 5:.5 6:.75 5:.25 3:.5 2:.5 1:.25 2:.25 3:.5 6,:1 1:.5 2:.5 3:.75 5:.25 6:.5 1':.5 2':1", 'F4', bpm, z, .5); G = [x for x in G if x['t'] < sp - .1]
    k = l1.end + .07; gp = min(.17, (l2.t - k + .22) / 3.1); fl = [x for x in G if not k - .12 < x['t'] < k + 3.1 * gp - .02]   # 扣子响的时候，别人都让
    q = k + 3.1 * gp; up = [nt(q + i * b / 4, b / 4, deg(d, 'F4'), .5 + .06 * i, '.') for i, d in enumerate("3 5 6 1' 2' 3' 5' 6'".split()) if q + i * b / 4 < sp - .07]; fl = [x for x in fl if x['t'] < k] + up   # 扣子一完，大家齐齐往上跑 —— 跑到一半
    M.add('箫', line('xiao', [x for x in tempo([dict(x) for x in G if x['d'] > .3 * b and x['t'] < k - .3], 0, 3)] + [{**x, 'fl': ''} for x in up] + ([] if up else [nt(k - .28, .26, 'D5', .45), nt(k + .02, sp - k + .3, 'E5', .5, 'v')]), length=sp, seed=3), 0, -23, .28, [('hs', 4000, -9)], pan=-.25)
    M.add('琵琶', plucked('pipa', [{**x, 'fl': '.'} for x in fl], .2, length=sp + .5), 0, -23, .2)
    M.add('扬琴', orch('dulcimer', [nt(x['t'] + b / 2, .2, x['m'] - (0 if i % 2 else 5), .35) for i, x in enumerate(fl) if x['d'] > .7 * b], length=sp + .5), 0, -28, .25)
    # 离得近、来不及往上跑的时候，就让箫把一个还没解决的音吹着，一起停在半空
    q0 = q; sh = [nt(f(q), min(4 * b, sp - f(q)) * .96, m, .5) for q, ms in ((0, ('D4', 'A4', 'D5')), (4, ('C4', 'G4', 'D5')), (8, ('D4', 'A4', 'E5'))) if f(q) < sp for m in ms]; sh = [y for x in sh for y in ([{**x, 'd': min(x['d'], k - .06 - x['t'])}] if x['t'] < k - .1 else [])] + [nt(k + .03, sp - k - .03, m, .6) for m in ('D4', 'A4', 'E5')]; M.add('笙', orch((17, 20), sh, dyn=[(0, .3), (sp * .5, .45), (sp, .6)]), 0, -29, .3, [('hp', 220), ('lp', 4500)])
    M.add('板', lay(M.n, *[(st(hit('ban', .5 if q % 4 else .7, q), .1), f(q)) for q in range(0, n, 2) if not k - .15 < f(q) < k + 3.1 * gp]), 0, -31, .2)
    M.add('钟', lay(M.n, *[(st(bell(m, .4, 'bianzhong', seed=i), -.35 + .5 * i), f(q)) for i, (q, m) in enumerate(((0, 'D4'), (4, 'G4'))) if f(q) < sp - .3]), 0, -29, .35)
    kz, ks = kou(.02, gp); M.add('扣子', kz, k - .02, -19.5, .3); [c.mark(k - .02 + x, '扣' + '一二三'[i]) for i, x in enumerate(ks)]; c.stop(sp); return wu(c, M.out(-23), '4-5')

# ———————————————————————————— 第五幕　让让，我回家
@cue('M17', ('5-1', -1.2), end='5-1')
def M17(c):
    """十万天兵。“发兵”两个字的尾巴上一记大鼓，滚着就砸进剪辑点；天庭主题披着甲，两小节一步，每一步都一样重 —— 整齐得可怕。该落主音的那一拍，鼓没了，一只猴子说：让让"""
    z = c.at('5-1', 0); l0, l1 = c.line('5-1', 0), c.line('5-1', 1); s = near(c, '5-1', '停 骤停', l1.t - .35, l0.end + .5, l1.t - .02); go = near(c, '4-5', '大鼓', c.line('4-5', 3).end, c.line('4-5', 3).t + .2, z - .15); M = Mix(s + 1, 'canyon'); c.mark(go, '发兵·大鼓'); n, bpm = fit(z, s, 100, 2); b = 60 / bpm; c.mark(z, '砸'); c.stop(s)
    H = parse("6,:1^ 3:1^ 2:.75 3:.25 6,:1 | 6:1^ 5:.5 3:.5 2:.75 3:.25 5:1^ | 6:1^ 1':1 6:.5 5:.5 3:1", 'F3', bpm, z, .85); H = [x for x in H if x['t'] < s - .05]; D = [(0, .7), (z + 4 * b, .8), (s, 1)]
    M.add('号', orch('horns', mv(H, 12), dyn=D), 0, -17, .3, [('peak', 1700, 3, .8)]); M.add('长号', orch('trombone', H + mv(H, 7), dyn=D), 0, -19, .25, [('peak', 1700, 3, .8)]); M.add('小号', orch('trumpet', [x for x in mv(H, 12) if x['t'] > z + 3.9 * b], dyn=D), 0, -21, .3)
    os = [nt(z + i * b / 4, b / 4 * .8, ('D2', 'D2', 'D3', 'D2', 'A2', 'D2', 'D3', 'C3')[i % 8] if i % 16 < 12 else ('C2', 'C2', 'C3', 'G2')[i % 4], .95 if i % 4 == 0 else .6 + .1 * (i % 4 == 2)) for i in range(int(n * 4))]
    M.add('低弦', tutti(orch('celli_fast', os, dyn=D), orch('violas_fast', mv(os, 12), dyn=D) * .7), 0, -22, .16, [('hp', 95)])
    M.add('大鼓', beats('X.....x.X...x...X.....x.X..xx.xx', n / 4, bpm, 'dagu', .95, 1), z, -18.5, .2); M.add('堂鼓', beats('..xoX.xo..xoX.xx', n / 4, bpm, 'tanggu', .75, 2, (.35, -.35)), z, -22, .2)
    k_ = max(3, round((z - go) / .1)); M.add('发兵', lay(M.n, (st(dagu(1., 3)), go), *[(st(hit('tanggu', .15 + .6 * (i / k_) ** 1.5, i), .2 * (-1) ** i) * .6, go + (z - go) * i / k_) for i in range(2, k_)]), 0, -21, .3)
    M.add('砸', lay(M.n, (st(dagu(1., 0)), z), (st(tamtam(.7, 3, 6)) * .5, z), (braam('D1', 2.2, .8, 2) * .45, z)), 0, -20.5, .3)
    M.add('甲', beats('....X.......X.x.', n / 4, bpm, 'naobo', .5, 6, (.5,)), z, -29, .2)   # 甲片一起响
    return wu(c, M.out(-15.5, arc=[(0, 0), (z, 1.5), (l0.t - .35, .5), (l0.t - .02, -7.5), (l0.end - .1, -7), (l0.end + .4, .5), (s, 2)]), '5-1')

@cue('M18', '5-2', end='5-2')
def M18(c):
    """多米诺。急急风催着火环冲过来 → 一根棍尖，“叮”，全没了 → 哪吒打着旋倒回去 → 哒。…… 哒。…… 然后不可收拾：锣鼓越赶越密，弦乐骑在浪尖上，圆号替他喊名字。
    拔到顶视，锣鼓忽然在很远的楼下；有人蹲在正中间，托着腮，吹了半句口哨"""
    E = c.end('5-2'); p = near(c, '5-2', '点中 棍尖', c.at('5-2', 1.25), .8, 2.4); w = near(c, '5-2', '砸凹 撞上', c.at('5-2', 2.2), p + .6, p + 2); top = near(c, '5-2', '顶视 拔 忽然远', c.at('5-2', 6.2), w + 2, E - 2.2); M = Mix(p + 1, 'canyon')
    for t, n in ((p, '棍尖点中'), (w, '第一艘')): c.mark(t, n)
    # 甲　火环：急急风，一口气收在棍尖上
    k = max(6, round(p / .155)); x = np.cumsum(np.r_[0, np.linspace(1.25, .8, k)]); x = x / x[-1] * (p - .05); j = np.zeros((N(p + 3), 2), np.float32); pat = '匡七台七'
    for i in range(k):
        for nm, v, pn in SYL[pat[i % 4]]: place(j, st(fade(hit(nm, min(1, v * (.5 + .5 * i / k)), i)[:N(.2)], .0005, .05), pn), x[i], .8)
    M.add('急急风', j, 0, -18, .14); M.add('火', tutti(orch('celli_trem', [nt(0, p, m) for m in ('D3', 'G#3')], dyn=[(0, .3), (p, 1)]), orch('violins', [nt(q * p, p / 4, m, .8, '') for q, m in ((0, 'D5'), (.25, 'E5'), (.5, 'F5'), (.75, 'G#5'))], dyn=[(0, .4), (p, 1)])), 0, -22, .2)
    A = shut(M.out(-15.5, arc=[(0, -4), (p, 1)]), p - .012, .02); M = Mix(E + 2.5, 'canyon')
    M.add('棍尖', lay(M.n, (st(bell('D7', .55, 'chime')), p), (st(guzheng('D6', .5, harm=True)) * .5, p)), 0, -23, .45)
    sp = [nt(p + .26 + (w - p - .34) * (1 - (1 - i / 11) ** 1.5), .12, 86 - (0, 2, 5, 7, 9)[i % 5] - 12 * (i // 5), .5 - .02 * i, '.') for i in range(11)]; M.add('倒转', plucked('pipa', sp, .3, length=E), 0, -27, .3)
    # 乙　倒：拍子按等比加快；第二艘犹豫了一下
    T1 = top + 1.5 - w; q = .945; n = 1
    while .50 * (1 - q ** n) / (1 - q) < T1 and n < 40: n += 1
    d = .50 * q ** np.arange(n + 1); g = np.r_[0, np.cumsum(d)]
    hs = sorted({round(h, 3) for h in c.hits('5-2', '咚') + c.hits('5-2', '号船') if w + .3 < h < w + 2.6})[:3]       # 画面上第二、三艘和方阵第一声：前几下跟着船走，之后才由音乐自己赶上去
    if len(hs) == 3 and hs[2] < top - 1.: m_ = round((top + 1.5 - hs[2]) / .27); r_ = np.geomspace(1.25, .72, max(6, m_)); r_ = r_ / r_.sum() * (top + 1.5 - hs[2]); g = np.r_[0, np.array(hs) - w, hs[2] - w + np.cumsum(r_)]; n = len(g) - 1
    [c.mark(w + float(g[i]), f'第{"零一二三四"[i + 1]}艘', i == 1 and len(hs) < 3) for i in (1, 2, 3)]; F = lambda b: w + float(np.interp(b, np.arange(len(g)), g)); nb = n
    V = lambda t: .45 + .55 * np.clip((t - w) / (top - w), 0, 1)
    lg = np.zeros((M.n, 2), np.float32); ev = [(w, '嘣扎', 1.), (F(1) + (0 if len(hs) == 3 else .07), '扎隆', .6), (F(2), '匡', .7)]; i = 0
    for h in np.arange(2.5, nb, .5):
        ev.append((F(h), pat[(i + 1) % 4], V(F(h)))); i += 1
    for i, (t, s, v) in enumerate(ev):
        nx = ev[i + 1][0] - t if i + 1 < len(ev) else .5
        for ch in s:
            for nm, a, pn in SYL[ch]: y = hit(nm, max(.15, min(1, a * v * (1.1 if (i % 8) == 2 else .9))), i); y = fade(y[:N(max(.09, nx * 1.5))], .0005, .05) if nm in ('naobo', 'daluo') else y; place(lg, st(y, np.clip(pn - .5 + (t - w) / (top - w), -1, 1)), t, .8)
    for h in np.arange(4, nb, 1.): place(lg, st(hit('dagu', float(V(F(h))), int(h))), F(h), .55)
    # 弦乐骑在浪上：悟空主题拆碎了往上滚，每两拍高一级
    cell = ["5, 1 5 3", "6 5 3 5", "1 5 6 5", "1' 6 5 6", "5 1' 2' 1'", "3' 2' 1' 6", "1' 2' 3' 5'", "3' 2' 1' 2'"]; run = [nt(F(3 + i + j / 4), (F(4 + i) - F(3 + i)) / 4 * .9, deg(s, 'D4'), .65 + .3 * (j == 0)) for i in range(nb - 3) for j, s in enumerate(cell[min(i, 5) if i < 8 else 5 + i % 3].split())]
    Dy = [(0, .3), (F(3), .45), (top, 1), (top + 1.5, .8)]; R = tutti(orch('violins_fast', mv(run, 12), length=M.n / SR, dyn=Dy), orch('violas_fast', run, length=M.n / SR, dyn=Dy))
    bs = [nt(F(b), .25, m, .9) for b, m in zip(range(3, nb), (['D2', 'A2', 'D2', 'A2', 'G2', 'D3', 'A2', 'E3', 'B2', 'F#2', 'G2', 'A2', 'D2', 'A2'] * 3))]; Bs = orch('celli_pizz', bs, length=M.n / SR)
    h0 = 4; call = [nt(F(h0), F(h0 + 1) - F(h0), 'A3', .8), nt(F(h0 + 1), F(h0 + 2) - F(h0 + 1), 'D4', .85), nt(F(h0 + 2), F(h0 + 4) - F(h0 + 2), 'A4', 1.), nt(F(h0 + 4), F(h0 + 4.5) - F(h0 + 4), 'B4', .9), nt(F(h0 + 4.5), F(h0 + 5) - F(h0 + 4.5), 'A4', .9), nt(F(h0 + 5), F(h0 + 6) - F(h0 + 5), 'F#4', .9), nt(F(h0 + 6), max(.3, top + .3 - F(h0 + 6)), 'A4', 1.)]; Hn = orch('horns', [x for x in call if x['t'] < top - .1], length=M.n / SR, dyn=Dy)
    near_ = kf(M.n, [(0, 1), (top - .02, 1), (top + .30, 0), (M.n / SR, 0)])[:, None]; far = kf(M.n, [(0, 0), (top - .05, 0), (top + .25, 1), (top + 1.5, .25), (top + 2.2, 0), (M.n / SR, 0)])[:, None]
    for nm, y, lu in (('锣鼓', lg, -17), ('奔弦', R, -20), ('低拨', Bs, -23), ('圆号', Hn, -17.5)):
        y = loud(pad(y, M.n), lu); M.add(nm, y * near_, 0, lufs(y * near_), .14); z = eq(y * far, ('lp', 520), ('lp', 900), ('hp', 110)); M.add(nm + '远', z, 0, max(-60, lufs(z) - 3), .5, room='cosmos')
    # 丙　高处的风与半句口哨
    M.add('高处', pad_(['D4', 'A4', 'E5'], E - top, .4, 5, .8, .8, 1.6, .5), top + .1, -34, .4, room='cosmos')
    ks = top + .62; b = min(60 / 112, (E - .12 - ks) / 4.4); W = tempo(parse("5,:.5 1:.5 5:1 6:.25 5:.25 3:.5 5:1.1", 'D6', 60 / b, vel=.7), .02, 5, .012); M.add('口哨', koushao(W, E - ks + 1, 7), ks, -24, .4, room='cosmos', pan=.04); c.mark(ks, '口哨', True)
    return lay(M.n, (A, 0), (shut(M.out(-15.8, arc=[(0, 0), (w, -1), (F(3), -2.5), (top, 2), (top + .5, 0), (E + 2, 0)]), E + .8, 1.1), 0))   # 尾巴在太白开口之前散尽：5-3 没有音乐

@cue('M18b', '5-4', end='5-4')
def M18b(c):
    """山崩涌到脸前，然后一根手指。音乐是山崩里面的那一层：越来越高、越来越挤；“嗒”，连空气都没了"""
    s = near(c, '5-4', '嗒 抵 停', c.at('5-4', 1.8), .9, c.line('5-4', 0).t - .6); M = Mix(s + 1, 'canyon'); c.stop(s); n = 26; x = s * (1 - (1 - np.arange(n) / n) ** 1.7)
    up = [nt(s * i / 9, s / 9 * 1.05, 38 + (0, 2, 5, 7, 9, 12, 14, 17, 19)[i], .8) for i in range(9)]; D = [(0, .15), (s * .5, .45), (s, 1)]
    M.add('滚鼓', lay(M.n, *[(st(hit('dagu', float(.25 + .75 * (i / n) ** 1.2), i), .25 * (-1) ** i), x[i]) for i in range(n)]), 0, -18, .18); M.add('低弦', tutti(orch('celli_trem', up, dyn=D), orch('violas_trem', mv(up, 7), dyn=D)), 0, -20, .2, [('hp', 90)])
    M.add('号', tutti(orch('trombone', [nt(s * .35, s * .65, 'D3'), nt(s * .5, s * .5, 'G#3'), nt(s * .65, s * .35, 'D4')], dyn=D), orch('horns', [nt(s * .72, s * .28, 'A4'), nt(s * .72, s * .28, 'G#4')], dyn=D)), 0, -20, .2)
    M.add('镲', st(tamtam(.8, 5, 5))[:N(s + .5)] * np.linspace(.1, 1, N(s + .5))[:, None] ** 2, 0, -23, .2); return M.out(-16.5, arc=[(0, -11), (s * .5, -5), (s, 2)])

@cue('M18c', ('5-4', 1.9), end='5-4')
def M18c(c):
    """来了个真人物。一声古琴空弦，很低，像他还没开口先看了你一眼"""
    l = c.line('5-4', 0); t = l.t - .55; M = Mix(max(c.len, t) + 6, 'cosmos'); M.add('空弦', guqin('D2', .72, 6., seed=2), t, -26, .3); c.mark(t, '空弦'); return M.out(-28)

@cue('M19', '5-5', end='5-5')
def M19(c):
    """七十二变。水墨：一次变化一笔。金的问，银的答；六笔连起来，正是星空主题的第一句「6 3 2 1 2 6,」—— 没有人会听出来，只会觉得天在说话。
    雀扑棱，鹰俯冲，鱼摆尾，鹭伸颈，蛇盘绕，鹤展翅，都在左手的走音里。碎的时候，一把泛音撒出去，越撒越稀，最后几粒落进下一镜的寂静"""
    E = c.end('5-5'); T_ = series(c, '5-5', '变 雀 鹰 鱼 鹭 蛇 鹤', [c.at('5-5', x) for x in (.7, 1.9, 3., 4.05, 5., 6.1)], .45); T_ = [max(.05, t) for t in T_]; x = near(c, '5-5', '碎 散', c.at('5-5', 7.), T_[-1] + .5, E - .8); M = Mix(E + 5, 'cosmos')
    q = lambda m, v, pn, crv, s, h=False: st(string('guqin', midi(m), v, 5., curve=crv, seed=s, harm=h), pn); sn = [(i * .055, 1.1 * np.exp(-i * .05) * np.sin(i * .055 * 2 * np.pi * 2.3) - 0) for i in range(48)]
    ink = [(T_[0], q('B4', .55, -.4, [(0, 0), (.10, 0), (.17, 3), (.24, 0), (.31, 3), (.40, 0), (6, 0)], 1), 2.3),                      # 雀：扑棱两下
           (T_[1], q('F#3', .85, .4, [(0, 5), (.03, 5), (.30, 0), (.9, 0), (1.05, -.5), (1.2, 0), (6, 0)], 2), 1.1),                      # 鹰：自高处敛翅落下
           (T_[2], q('E4', .6, -.3, [(0, -2), (.05, -2), (.22, 0), (.55, 0), (.70, 2), (.86, 0), (1., 1), (1.15, 0), (6, 0)], 3), 1.7),  # 鱼：上滑，摆尾
           (T_[3], q('D3', .7, .35, [(0, 0), (6, 0)], 4), .8), (T_[3] + .012, q('A3', .6, .45, [(0, 0), (.35, 0), (.95, 2), (6, 2)], 5), 1.2),  # 鹭：一撮，慢慢伸长脖子
           (T_[4], q('E4', .7, -.25, sn + [(6, 0)], 6), 1.6),                                                                            # 蛇：猱
           (T_[5], q('B2', .75, .3, [(0, 0), (6, 0)], 7), .8), (T_[5] + .012, q('F#4', .6, .5, None, 8, True), 1.2), (T_[5] + .025, q('B4', .5, .6, None, 9, True), 1.2)]  # 鹤：展开
    M.add('琴', lay(M.n, *[(y * g, t) for t, y, g in ink]), 0, -22, .34); [c.mark(t, n) for t, n in zip(T_, '雀鹰鱼鹭蛇鹤')]
    pd = [(T_[0], T_[2] + .4, ('B5', 'F#6')), (T_[2], T_[4] + .4, ('E5', 'B5')), (T_[4], x + .5, ('F#5', 'C#6'))]; M.add('冰', tutti(*[orch('violins', [nt(a, b - a, m, .3) for m in ms], length=M.n / SR, dyn=[(0, 0), (a, .02), (a + (b - a) * .5, .2), (b, .02)], human=0) for a, b, ms in pd]), 0, -39, .7, [('hp', 500), ('lp', 5000)])
    r = rng('sui'); P = penta('A4', 'E6'); K = 22; tt = x + 1.75 * (np.arange(K) / K) ** 1.55; sc = np.zeros((M.n, 2), np.float32)
    for i, t in enumerate(tt): place(sc, st(string('guqin' if i % 3 else 'guzheng', int(P[int(r.integers(len(P)))]) if i else 86, (.62 - .42 * i / K) * r.uniform(.8, 1.1), 3., harm=True, seed=i), r.uniform(-1, 1) if i else 0), t + (r.uniform(-.02, .02) if i else 0), .8)
    M.add('撒', sc, 0, -23, .5); c.mark(x, '碎'); return M.out(-24, arc=[(0, 0), (x, 0), (x + .4, 0), (E, -3)])

@cue('M19b', '5-6', end='5-6')
def M19b(c):
    """只有一丝弦，细得像那道光：跟着光束走，光停它停，几乎没了；光又退回来，贴住那颗星，收到最细，然后断。剩下的全是憋着的气"""
    l = c.line('5-6', 0); a = near(c, '5-6', '光束停 停住', c.at('5-6', 2.95), 1.5, l.t - .7); rt = near(c, '5-6', '回到', l.t + .1, a + .3, l.end - .4); b = max(l.t - .3, rt + .55); n = N(b + .3); t = T(n); e = np.interp(t, [0, .5, a - .06, a + .02, rt - .3, rt, b - .1, b + .2], [0, .8, 1, .22, .2, .4, .22, 0]); f = mtof(98 + .05 * wobble(n, 3, 'g')) * (1 + .0016 * np.sin(2 * np.pi * 5.2 * t) * np.clip(t - .8, 0, 1))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) + .12 * np.sin(4 * np.pi * np.cumsum(f) / SR) + .5 * np.sin(np.pi * np.cumsum(f * 1.0007) / SR); y = (y * .2 + svf(pink(n, 'hair', -1), 2350, 14., 'bp') * .35) * smooth(e.astype(np.float32), .05); pn = np.interp(t, [0, a, rt - .3, rt + .05, b], [-.85, .65, .65, .4, .4]); g = (pn + 1) * np.pi / 4; y = np.stack([y * np.cos(g), y * np.sin(g)], 1).astype(np.float32)
    M = Mix(b + 1.2, 'plate'); M.add('丝', y, 0, -36, .25); return shut(M.out(-38), min(b + .9, c.end('5-6')), .5)

@cue('M20', '5-7', end='5-7')
def M20(c):
    """就为一颗桃（上）。弦乐往下奔，永远在往下，永远没到底；他看一眼棍子看一眼桃，整个乐队悬在半空等他选 —— 松手，一头扎下去。抱住：世界没了"""
    s = near(c, '5-7', '抱 接住', c.at('5-7', 2.62), 1.8, c.line('5-7', 0).t - .5); go = near(c, '5-7', '松 棍子 扑', c.at('5-7', 1.5), .8, s - .5); look = go - .62; M = Mix(s + 1, 'cosmos'); c.stop(s); c.mark(go, '松手')
    casc = lambda t0, t1, top, k, v: [nt(t0 + (t1 - t0) * i / k, (t1 - t0) / k * 1.1, top - 12 * (i // 5) - (0, 3, 5, 7, 10)[i % 5], v * (.75 + .25 * (i % 5 == 0))) for i in range(k)]   # 「5 3 2 1 6,」一级级掉
    a, b = casc(.02, look, 81, max(8, round(look / .085)), .85), casc(go, s, 93, max(10, round((s - go) / .066)), 1.); D = [(0, 1), (look - .05, .75), (look + .1, .35), (go - .05, .55), (go + .03, .9), (s, 1)]
    M.add('奔', tutti(orch('violins_fast', [x for x in a + b if x['m'] > 57], dyn=D), orch('celli_fast', [x for x in a + b if x['m'] <= 62], dyn=D)), 0, -19, .22, [('hp', 80)])
    b2 = [{**x, 't': x['t'] + (s - go) / 6, 'm': x['m'] - 7} for x in b if x['t'] < s - (s - go) / 6 - .05]; M.add('追', orch('violas_fast', [x for x in b2 if x['m'] > 48], dyn=D), 0, -23, .22)
    M.add('悬', orch('trem', [nt(look - .05, go - look + .05, m, .7) for m in ('E5', 'G#5', 'D6')], dyn=[(0, .2), (look, .3), (go, .75)]), 0, -23, .3); M.add('坠', orch('basses_trem', [nt(go + (s - go) * i / 4, (s - go) / 4 * 1.1, 38 - (0, 2, 5, 8)[i], .9) for i in range(4)], dyn=[(0, .4), (go, .5), (s, 1)]), 0, -23, .15)
    M.add('炸', lay(M.n, (st(dagu(.9, 1)), .015), (st(naobo(.8, 1)) * .5, .015), (st(dagu(.75, 2)), go)), 0, -20, .3)
    return M.out(-17, arc=[(0, 0), (look, -3), (go - .05, -6), (go + .05, -1), (s, 2)])

@cue('M20b', ('5-7', 1.7), end='5-7')
def M20b(c):
    """就为一颗桃（下）。一支箫，两个音，长长的「3 2」：问的人不是嘲笑，答的人有点不好意思。桃被推回怀里，弦乐薄薄地暖一层 —— 敌人也懂了，只是不说"""
    l0, l1 = c.line('5-7', 0), c.line('5-7', 1); g = c.at('5-7', 2.62); ca = near(c, '5-7', '抱 接住', g, 0., l0.t - .5); E = c.end('5-7'); pu = near(c, '5-7', '推', l1.end + .2, l1.end - .1, E - .4); M = Mix(E + 5, 'cosmos')
    a = min(ca + .75, l0.t - 1.05); h = max(.95, l0.t - .12 - a); M.add('箫', line('xiao', [nt(a, h, 'F#4', .6, '~'), nt(a + h, 1.75, 'E4', .5, 'v')], length=E, seed=9, expr=[(0, 1), (a, .7), (a + h * .6, 1), (a + h, .8), (a + h + 1.75, .25)]), 0, -23, .5); c.mark(a, '箫')
    D = [(0, 0), (pu - .1, .04), (pu + .75, .42), (pu + 1.5, .36), (pu + 3, .02)]; M.add('暖', tutti(orch('celli', [nt(pu, 2.6, 'G3', .5), nt(pu + .04, 2.6, 'D4', .5)], dyn=D), orch('violas', [nt(pu + .08, 2.5, 'F#4', .5), nt(pu + .12, 2.5, 'B4', .45)], dyn=D)), 0, -27, .45)   # G 大九：暖，但不是到家
    return wu(c, shut(M.out(-27), E + .15, .6), '5-7')   # 炉子里不许有弦乐

@cue('M20c', ('5-8', 1.), end='5-8')
def M20c(c):
    """铁环“咔”地一紧，裂纹亮了一下：和开场那块石头被按住时，是同一口气。一共两紧，第二回更响，正踩在“越压越亮”上；都只一闪，来不及站住"""
    l0 = c.line('5-8', 0); t1 = near(c, '5-8', '咔 收紧 箍', max(c.at('5-8', 4.5), l0.end + .4), l0.end + .02, c.at('5-8', 5.4)); ts = [t1, near(c, '5-8', '咔 收紧 箍', max(c.at('5-8', 6.1), t1 + 1.2), t1 + .6, c.at('5-8', 7.6))]; M = Mix(max(c.len, ts[-1]) + 1.5, 'cave')
    for i, t in enumerate(ts): M.add('亮', fade(ya(1. + .25 * i, 1., 4 + i)[N(.15):], .004, .2), t, -28 + 2.5 * i, .4); c.mark(t, f'一闪{i + 1}')
    return M.out(-27)

@cue('M20d', ('5-9', 2.2), end='5-9')
def M20d(c):
    """烟里睁开两只金色的眼睛：一个悬着的和弦，两只眼睛两次叠上去，越撑越高，等一个天神开口。他说：烟熏的。噔"""
    l0, l1 = c.line('5-9', 0), c.line('5-9', 1); a = near(c, '5-9', '第一只眼 眼睛 睁', c.at('5-9', 3.8), 0.3, l0.t - .2); a2 = near(c, '5-9', '第二只眼', a + .42, a + .2, a + .9); z = l1.t - .12; M = Mix(max(c.len, l1.end) + 3, 'palace')
    D = [(0, 0), (a - .05, .15), (a + .5, .5), (l0.t, .5), (l0.end, .62), (z - .1, .85), (z + .1, 0)]; M.add('悬低', tutti(orch('celli', [nt(a, z - a, 'D3', .6), nt(a, z - a, 'A3', .6)], dyn=D), orch('horns', [nt(a2, z - a2, 'G3', .5), nt(l0.end, z - l0.end, 'C4', .6)], dyn=D)), 0, -24, .35)
    M.add('悬高', orch('trem', [nt(a, z - a, 'E5', .6), nt(a2, z - a2, 'B5', .6), nt(l0.end, z - l0.end, 'D6', .7)], dyn=D), 0, -22, .4); M.add('金', lay(M.n, (st(bell('E6', .5, 'qing', 3, 1), -.3), a), (st(bell('B6', .5, 'qing', 3, 2), .3), a2)), 0, -29, .5)
    M.add('众', sing(M.n, [(a + .1, z - a - .1, ['E4', 'A4', 'D5'], 'u', 'o', .5, .8)], 3, 70), 0, -28, .4); y = wu(c, shut(M.out(-23.5), z + .14, .16), '5-9'); c.mark(a, '一只'); c.mark(a2, '另一只')
    G = Mix(3, 'hall'); G.add('噔', tutti(plucked('pipa', [nt(.02, .5, 'D3', .8)], 0, length=2.5), orch('celli_pizz', [nt(.02, .4, 'D3', .8)], length=2.5, human=0)), 0, -24, .15); t = l1.end + .14; c.mark(t + .02, '噔'); return lay(M.n, (y, 0), (G.out(-25), t))

KEYS = (6, 8, 10, 12, 14)         # 五层：#F #G #A C D（相对 C4）
@cue('M21', '5-10', end=('5-11', .7))
def M21(c):
    """往上。全片最满。每撞穿一层就高一个调；前三层，乐队刚喊出「5, 1 5！」就被一句“请留步”礼貌地打断，只有编钟陪他说完，鼓点再从新的调里撞出来。
    第四层起没有人拦得住：男声女声像人瀑从两边压下来，悟空主题在正中间逆着唱上去。看见地砖以后全体上行，一口气不换，停在导音上 —— 差半个音，关门"""
    B = series(c, '5-10', '撞 破 穿', [c.at('5-10', x) for x in (.6, 2.05, 3.45, 4.85, 6.25)], .5); L = [c.line('5-10', i) for i in range(3)]; S = near(c, '5-11', '骤收 急停', c.at('5-11', .42), c.at('5-11', .15), c.at('5-11', 1.6)); ti = near(c, '5-10', '钻头 逼近', c.at('5-10', 7.7), B[4] + 1.2, S - 1.)
    M = Mix(S + 1, 'hall'); c.stop(S); [c.mark(b, f'破{i + 1}') for i, b in enumerate(B)]; c.mark(ti, '上行'); b4 = (B[4] - B[3]) / 4; r1 = max(4, round((ti - B[4]) / b4)); r2 = max(5, round((S - ti) / .34)); F = bend([(0, B[3]), (4, B[4]), (4 + r1, ti), (4 + r1 + r2, S)]); pre = lambda i: min(.36, (B[i] - (B[i - 1] if i else 0.)) * .3)
    RANG = [('peak', 1600, -6.5, .6)]   # 四周一起给正中间逆着往上的那一个人让路
    # 旋律：前三层各一声呐喊；后两层整句
    cry = [x for i in range(4) for p in (pre(i),) for x in (nt(B[i] - p, p / 2, 60 + KEYS[i] - 5, .85), nt(B[i] - p / 2, p / 2, 60 + KEYS[i], .9), nt(B[i], (L[i].t - B[i] + .1) if i < 3 else b4, 60 + KEYS[i] + 7, 1., '^'))]
    K3, K4 = 60 + KEYS[3], 60 + KEYS[4]; A = onto(parse("6:.25 5:.25 3:.5 5:1", K3, 60, 1, .9), F) + onto(parse("5,:.5 1:.5 | 5:1^ 6:.25 1':.25 2':.5 1':1 2':.5 3':.5 | 2':.5^ 1':.25 6:.25 5:.5 6:.5 1':1 5:1", K4, 60, 3, .95), F); A = [x for x in A if x['t'] < ti - .02]; A[-1]['d'] = ti - A[-1]['t']; mel = cry + A
    sc = [0, 2, 4, 5, 7, 9, 11]; stp = lambda j: 62 + 12 * (j // 7) + sc[j % 7]; j0 = 14 - r2; R = [F(4 + r1 + j) for j in range(r2 + 1)]; asc = [nt(R[j], R[j + 1] - R[j], stp(j0 + j), .6 + .4 * j / r2) for j in range(r2)]   # 上行的骨架：末了停在 #C
    M.add('唢呐', line('suona', mel + asc, length=S + .3, seed=3, expr=[(0, .85), (B[3], 1), (S, 1.1)]), 0, -11.3, .22, [('peak', 3000, -2, 1.)], pan=.12); M.add('笛', line('dizi', mv(A + asc, 12), length=S + .3, seed=5), 0, -18.5, .25, [('peak', 4800, -4, .9), ('hs', 8000, -3)], pan=-.2)
    Dy = [(0, .8), (B[3], .75), (B[4] - .05, .85), (B[4], 1), (ti - .05, .9), (ti + .03, .45), (S, 1)]; M.add('小号', orch('trumpet', mel + asc, dyn=Dy), 0, -13.5, .25)
    # 和声：每层一个三和弦，后两层走起来；上行段每拍一个平行三和弦
    tri = lambda k, *iv: [48 + k + i for i in iv]; H = [(B[i], (L[i].t - B[i] + .06), tri(KEYS[i], 0, 7, 12, 16)) for i in range(3)] + [(F(a), F(b) - F(a), tri(k, *iv)) for a, b, k, iv in ((0, 2, KEYS[3], (0, 7, 12, 16)), (2, 3, KEYS[3], (-3, 4, 9, 12)), (3, 4, KEYS[4], (-5, 2, 7, 11)), (4, 6, KEYS[4], (0, 7, 12, 16)), (6, 8, KEYS[4], (-5, 2, 7, 14)))]; rest = [(8, KEYS[4], (-3, 4, 9, 12)), (10, KEYS[4], (-7, 0, 5, 9))]
    H = [h for h in H if h[0] < ti - .05] + [(F(a), min(F(a + 2), ti) - F(a), tri(k, *iv)) for a, k, iv in rest if F(a) < ti - .1]; H = [(t, min(d, ti - t), ms) if t < ti else (t, d, ms) for t, d, ms in H]; Up = [(x['t'], x['d'], [stp(j0 + j - q) - 12 for q in (0, 3, 5)] + [stp(j0 + j) - 36]) for j, x in enumerate(asc)]
    Hn = [nt(t, d, m, .95) for t, d, ms in H + Up for m in ms]; M.add('铜管', tutti(orch('trombone', [x for x in Hn if x['m'] < 62], dyn=Dy), orch('horns', [x for x in Hn if x['m'] >= 55], dyn=Dy)), 0, -22, .22, [('hp', 70)] + RANG)
    # 合唱：前三层一声“啊”；人瀑里男女对唱，一问一答；最后一口气
    V = [(t - .03, d, [m + 12 if m < 55 else m for m in ms[1:]] + [ms[2] + 12], 'a', None, .95, .09) for t, d, ms in H[:3]]; 
    for t, d, ms in H[3:]: h = d / 2; V += [(t - .03, h * 1.02, [ms[0] if ms[0] > 45 else ms[0] + 12, ms[1], ms[2]], 'o', 'a', .95, .08), (t + h - .03, h * 1.02, [ms[1] + 12, ms[2] + 12, ms[3] + 12], 'a', None, .95, .08)]
    V += [(t - .03, d * 1.1, [ms[0] + 12, ms[0], ms[1], ms[2]], 'a', 'e' if j > r2 - 3 else None, .95, .07) for j, (t, d, ms) in enumerate(Up)]; M.add('合唱', sing(M.n, V, 4, 90), 0, -21, .34, RANG)
    # 奔：十六分音符的弦乐，跟着和弦走
    os = [];
    for t, d, ms in H + Up: k = max(2, round(d / .088)); os += [nt(t + d * j / k, d / k * .85, sorted(ms)[(0, 2, 1, 2, 3, 2, 1, 2)[j % 8] % len(ms)] + 12, .95 if j % 4 == 0 else .62) for j in range(k)]
    M.add('奔弦', tutti(orch('violins_fast', mv(os, 12), dyn=Dy), orch('violas_fast', os, dyn=Dy)), 0, -23.5, .18, [('hp', 200)] + RANG)
    M.add('大提琴', orch('celli_fast', [{**x, 'm': x['m'] - 24 if x['m'] - 24 >= 36 else x['m'] - 12} for x in os[::2]], dyn=Dy), 0, -23.5, .1, [('hp', 110)])
    # 鼓：破一层一记，破之前半拍滚上来；后两层密起来，末段一路滚到停
    dk = [(b, 1., 'dagu') for b in B] + [(b - pre(i) * q, v, 'tanggu') for i, b in enumerate(B[:4]) for q, v in ((1, .5), (.75, .55), (.5, .7), (.25, .85))] + [(F(q), v, 'dagu') for q, v in ((1.5, .8), (2.5, .7), (3, .85), (5.5, .8), (6.5, .7), (7, .85), (7.5, .8), (9, .85), (9.5, .7)) if F(q) < ti - .05] + [(F(q / 2), .8 if q % 2 else .5, 'tanggu') for q in range(1, 2 * (4 + r1)) if q % 8 and F(q / 2) < ti - .02] + [(t, .45 + .5 * j / r2, 'dagu') for j, t in enumerate(R[:-1])] + [(R[j] + (R[j + 1] - R[j]) * k / 4, .25 + .6 * j / r2, 'tanggu') for j in range(r2) for k in (1, 2, 3)]
    M.add('鼓', lay(M.n, *[(st(hit(nm, float(v), i), 0 if nm == 'dagu' else .4 * (-1) ** i) * (1 if nm == 'dagu' else .6), max(0, t)) for i, (t, v, nm) in enumerate(dk)]), 0, -17.3, .14, [('peak', 900, -4, .7)])
    M.add('锣', lay(M.n, *[(st(daluo(1., i, dur=1.3)) * .7 + pad(st(naobo(.8, i, size=1.1)) * .6, N(1.3)), b) for i, b in enumerate(B)], (st(naobo(.6, 7, size=1.3))[::-1] * np.linspace(0, 1, N(1.7))[:, None] ** 2, S - 1.7)), 0, -23.5, .2)
    gap = [(L[i].t - .02, B[i + 1] - pre(i + 1) - .01) for i in range(3)]; bus(M, gap, .07, .004)
    pol = lay(M.n, *[(st(bell(m, .5, 'bianzhong', 1.4, seed=j), .3 * (-1) ** i), L[i].t + .10 + j * .15) for i in range(3) for j, m in enumerate((81, 74)) if L[i].t + .1 + j * .15 < gap[i][1] - .1]); M.add('请留步', pol, 0, -29, .4)   # 天庭的调，一点没变
    return M.out(-12.6, arc=[(0, -3), (B[0], -1), (B[1], 0), (B[2], .5), (B[3], 0), (B[4] - .1, -.5), (B[4], 1.5), (ti - .15, 1), (ti + .15, -4), (S - .5, 1.5), (S, 3)])

@cue('M21b', ('5-11', 1.5), end='5-11')
def M21b(c):
    """地砖转完，话说完，扣子扣上。观众笑出来的就是这三个音"""
    l = c.line('5-11', 1); t = near(c, '5-11', '扣子', l.end + .16, l.end + .02, l.end + .5); M = Mix(t + 4, 'palace'); kz, ks = kou(.02); M.add('扣子', kz, t - .02, -24, .32); [c.mark(t - .02 + x, '扣' + '一二三'[i]) for i, x in enumerate(ks)]; return M.out(-25)
