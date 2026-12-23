"""注音：把台词变成发音模型训练时见过的那种音素串（变调、轻声、儿化、词界），不靠合成引擎自带的词典。
引擎的词典会把“大王”读成 dài wáng、“要长的”读成 zhǎng，也不管“一盏”“你找”要变调，词和词之间没有分隔，听起来一个字一个字往外蹦。

encode(text) → 一串“代码字”（每个代码字 = 一个音节，词尾音节多带一个词界记号），配合 lexicon() 写出的私有词典交给引擎。
台词里可以就地改读音：长{常} = 照“常”念；瞧瞧{5} = 只改声调（5 是轻声）；词界可用空格强制断开、用 _ 强制连上。
用法: python -I zhuyin.py 台词…   打印拼音供核对
"""
import re, os, math
MODELS = os.environ.get('DNTG_MODELS') or os.path.join(os.path.dirname(os.path.abspath(__file__)), 'models'); D = MODELS + '/kokoro/kokoro-multi-lang-v1_1/'
_L = None
# 词典里读错的、口语里该读轻声的；写法同 {…}：字后面跟着“照谁念”或声调
FIX = {'大王': '大王', '长': '长{常}', '多长': '多长{常}', '东西': '东西{5}', '眼睛': '眼睛{5}', '石头': '石头{5}', '家里': '家里{5}', '手里': '手里{5}', '里头': '里头{5}', '山上': '山上{5}', '天上': '天上{5}', '地上': '地上{5}', '灯上': '灯上{5}', '顶上': '顶上{5}',
       '关上': '关上{5}', '谁': '谁{+ㄕㄟ2}', '谁家': '谁{+ㄕㄟ2}家', '小点儿': '小点儿', '瞧瞧': '瞧瞧{5}', '让让': '让让{5}', '走走': '走走{5}', '地方': '地方{5}', '咱们': '咱们{5}', '不住': '不{5}住', '坐不住': '坐不{5}住', '照不到': '照不{5}到', '够不到': '够不{5}到', '要不要': '要不{5}要', '人家': '人家{5}', '底下': '底下{5}', '打上来': '打上来{5}', '出来': '出来{5}'}
WORDS = {'顶上': 9e3, '小点儿': 9e3, '够不到': 9e3, '照不到': 9e3, '坐不住': 9e3, '要不要': 9e3, '石心': 1e3, '让让': 5e3, '瞧瞧': 5e3, '走走': 5e3, '大王': 9e4, '灯上': 1e3, '踩着': 9e3, '压着': 9e3, '等着': 9e3, '飞着': 5e3, '那颗': 9e3, '这颗': 9e3, '站齐': 3e3, '怕黑': 1e3, '熏的': 1e2}
def load():
    global _L
    if _L: return _L
    lex, freq = {}, {}
    for l in open(D + 'lexicon-zh.txt', encoding='utf8'):
        w = l.split()
        if len(w) > 1: lex.setdefault(w[0], syl(w[1:]))
    for l in open(D + 'dict/jieba.dict.utf8', encoding='utf8'):
        w = l.split()
        if len(w) > 1: freq[w[0]] = float(w[1])
    freq.update(WORDS); _L = (lex, freq, math.log(sum(freq.values()))); return _L
def syl(t):
    """音素列表 → 音节列表 [(声韵, 调)]，儿化 R 并在声韵里"""
    o, c = [], []
    for x in t:
        if x in '12345': o.append((' '.join(c), int(x))); c = []
        else: c.append(x)
    return o
def seg(s):
    lex, freq, tot = load(); n = len(s); best = [0.] + [-1e18] * n; back = [0] * (n + 1)
    for i in range(n):
        for j in range(i + 1, min(n, i + 8) + 1):
            p = math.log(freq[s[i:j]]) - tot if s[i:j] in freq else -20 if j == i + 1 else None
            if p is not None and best[i] + p > best[j]: best[j] = best[i] + p; back[j] = i
    o, k = [], n
    while k: o.append(s[back[k]:k]); k = back[k]
    return o[::-1]
def parse(t):
    """'长{常}的' → 字表、改读表"""
    ch, ov = [], {}
    for m in re.finditer(r'\{([^}]*)\}|(.)', t):
        if m[1] is not None: ov[len(ch) - 1] = m[1]
        else: ch.append(m[2])
    return ch, ov
def apply(s, o):
    lex = load()[0]
    if o in '12345': return (s[0], int(o))
    if o[0] == '+': return (' '.join(o[1:-1]), int(o[-1]))
    return lex[o][0]
def read(w):
    """一个词的本音"""
    lex = load()[0]
    if w in FIX:
        ch, ov = parse(FIX[w]); r = [lex.get(c, [('', 5)])[0] for c in ch] if w == '大王' or w not in lex else list(lex[w])
        if '儿' in ch and len(r) == len(ch) and ch[-1] == '儿': r = r[:-2] + [(r[-2][0] + ' R', r[-2][1])]
        for i, o in ov.items(): r[i] = apply(r[i], o)
        return r
    if w in lex: return list(lex[w])
    return [s for c in w for s in lex.get(c, [('', 5)])[:1]]
def clause(t):
    """一个分句 → [[(声韵, 调) …每词]]"""
    raw, ov = parse(t); s, cut, join, idx, k = '', set(), set(), {}, 0
    for i, c in enumerate(raw):
        if c == ' ': cut.add(len(s))
        elif c == '_': join.add(len(s))
        else: idx[i] = len(s); s += c
    ov = {idx[i]: o for i, o in ov.items()}; words, b = [], 0
    for e in sorted(cut | {len(s)}): words += seg(s[b:e]) if e > b else []; b = e
    W, pos = [], 0
    for w in words: # “_” 处与前一个词并成一个
        if pos in join and W: W[-1] = (W[-1][0] + w, W[-1][1])
        else: W.append((w, pos))
        pos += len(w)
    # 一、不 并到后一个词；“了着的吗呢”等轻声字并到前一个词；这样词界更像人说话
    M = []
    for w, p in W:
        if M and (M[-1][0] in ('一', '不') or w in ('了', '着', '的', '吗', '呢', '个') and len(M[-1][0]) < 4): M[-1] = (M[-1][0] + w, M[-1][1])
        else: M.append((w, p))
    R = []
    for w, p in M:
        r = read(w) if w in FIX or w in load()[0] else [s for x in seg(w) for s in read(x)]
        for i in range(len(w)):
            if p + i in ov and i < len(r): r[i] = apply(r[i], ov[p + i])
        R.append([w, r, {i for i in range(len(w)) if p + i in ov}])
    F = [(a, i) for a, x in enumerate(R) for i in range(len(x[1]))]; C = lambda q: R[F[q][0]][0][F[q][1]] if len(R[F[q][0]][0]) == len(R[F[q][0]][1]) else '?'
    T = lambda q: R[F[q][0]][1][F[q][1]][1]; free = lambda q: F[q][1] not in R[F[q][0]][2]
    def put(q, t): a, i = F[q]; R[a][1][i] = (R[a][1][i][0], t)
    orig = [T(q) for q in range(len(F))]
    for q in range(len(F)): # 一、不 的变调看后一个字的本调
        if q + 1 < len(F) and free(q) and T(q) != 5:
            if C(q) == '一': put(q, 2 if orig[q + 1] == 4 else 4)
            if C(q) == '不': put(q, 2 if orig[q + 1] == 4 else 4)
    q = 0
    while q < len(F): # 上声连读：一串三声，除最后一个都念二声；跨词时只在“词内”或“单字词贴着后词”处变，长串隔开
        e = q
        while e + 1 < len(F) and T(q) == 3 and T(e + 1) == 3: e += 1
        for k in range(q, e):
            same = F[k][0] == F[k + 1][0]; near = len(R[F[k][0]][1]) == 1 or len(R[F[k + 1][0]][1]) <= 2
            if free(k) and (same or near): put(k, 2)
        q = e + 1
    return [x[1] for x in R], [x[0] for x in R]
PUN = {'，': ',', '。': '.', '！': '!', '？': '?', '、': ',', '：': ':', '；': ';', '…': '…', '—': '—'}
def phones(text):
    """整句 → [('w', [(声韵, 调)…]) | ('p', 标点)]"""
    o = []
    for part in re.findall(r'[，。！？、：；…—]|[^，。！？、：；…—]+', text):
        if part in PUN:
            if not (part == '…' and o and o[-1] == ('p', '…')): o.append(('p', part))
        elif part.strip(' _'): o += [('w', w) for w in clause(part)[0]]
    return o
_code = None
def codes():
    """每个（音节, 是否带词界）分到一个代码字"""
    global _code
    if _code is None:
        S = sorted({s for r in load()[0].values() for s in r} | {(a, t) for r in load()[0].values() for a, _ in r for t in (1, 2, 3, 4, 5)} | {('ㄉ 言 R', t) for t in range(1, 6)} | {('ㄕ ㄟ', 2)}); _code = {}; c = 0x5000
        for s in S:
            for b in (0, 1): _code[(s, b)] = chr(c); c += 1
        assert c < 0x9fff, c
    return _code
def lexicon(path):
    with open(path, 'w', encoding='utf8') as f:
        for ((a, t), b), c in codes().items(): f.write(f"{c} {a} {t}{' /' if b else ''}\n")
    return path
def encode(text):
    o, P = '', phones(text)
    for i, (k, v) in enumerate(P):
        if k == 'p': o += v; continue
        nxt = i + 1 < len(P) and P[i + 1][0] == 'w'
        for j, s in enumerate(v): o += codes()[(s, int(nxt and j == len(v) - 1))]
    return o
SYM = dict(zip('ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄐㄑㄒㄓㄔㄕㄖㄗㄘㄙㄚㄛㄜㄝㄞㄟㄠㄡㄢㄣㄤㄥㄦㄧㄨㄩㄭR', 'b p m f d t n l g k h j q x zh ch sh r z c s a o e ie ai ei ao ou an en ang eng er i u ü i r'.split())) | {'十': 'i', '言': 'ian', '月': 'üe', '阳': 'iang', '王': 'uang', '中': 'ong', '应': 'ing', '云': 'ün', '用': 'iong', '万': 'uan', '我': 'uo', '为': 'ui', '外': 'uai', '元': 'üan', '要': 'iao', '又': 'iu', '压': 'ia', '穵': 'ua', '阴': 'in', '文': 'un', '瓮': 'ueng'}
def pinyin(text): return ' '.join(v if k == 'p' else ''.join(''.join(SYM.get(x, x) for x in a.split()) + str(t) for a, t in v) for k, v in phones(text))
if __name__ == '__main__':
    import sys, json
    if sys.argv[1].endswith('.json'):
        for l in json.load(open(sys.argv[1], encoding='utf8')): t = re.sub(r'\|[\d.]+\|', '', l.get('say') or l['text']); print(f"{l['id']:>7} {t}  →  {pinyin(t)}")
    else:
        for t in sys.argv[1:]: print(t, '→', pinyin(t))
