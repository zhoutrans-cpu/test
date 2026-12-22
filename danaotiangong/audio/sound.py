"""声音总装：把剧本时间、导演写的声音点、配乐清单、环境床、静默、配音，合成给 mix.py 的总表。声音设计师维护这个文件里的几张表。
用法: python -I sound.py timeline.json 配音目录 输出.json [--music 清单.json] [--check]      （随后 python -I mix.py 输出.json 成品目录）
时间一律写成 (镜号, 镜内秒) 或 (镜号, 'end') / (镜号, 'line0') / (镜号, 'line0end') / (镜号, '停')——最后一种是导演写的 music:'停' 那一刻；都可再加偏移：('6-1', '停', .3)。
"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
# ——— 1 场景声学：从某镜起换房间（studio hall palace cave canyon cosmos plate）
ROOMS = {'0-1': ('canyon', .04), '0-2': ('cosmos', .22), '0-3': ('cosmos', .16), '0-4': ('canyon', .14), '1-1': ('canyon', .07), '2-1': ('cave', .2), '2-3': ('cosmos', .14), '2-4': ('cosmos', .14), '3-1': ('palace', .16), '3-2': ('hall', .10), '3-3': ('canyon', .08), '3-4': ('palace', .16), '3-5': ('canyon', .09), '4-1': ('cosmos', .16), '4-4': ('hall', .08), '4-5': ('palace', .14), '5-1': ('canyon', .12), '5-5': ('cosmos', .18), '5-7': ('cosmos', .14), '5-8': ('cave', .22), '5-10': ('cosmos', .14), '5-11': ('palace', .16), '6-1': ('palace', .15), '6-2': ('cosmos', .12), '6-3': ('palace', .12), '6-4': ('canyon', .06), '6-5': ('palace', .15), '6-7': ('cosmos', .16), '6-8': ('palace', .18), '6-9': ('cosmos', .12), '7-1': ('cosmos', .14), '7-3': ('cosmos', .05), '7-6': ('canyon', .05), '7-7': ('canyon', .10), '8-1': ('canyon', .12), '8-2': ('canyon', .05), '8-4': ('canyon', .12), '8-5': ('canyon', .05), '8-8': ('canyon', .08)}
# ——— 2 环境床：(声音, 从, 到, 增益dB, {in, out, pan, seed, args, env})。同一条床跨镜连续，不在剪辑点断开
BEDS = []
# ——— 3 别名：导演起的名字 → (音效库里的名字, 默认参数)
ALIAS = {}
# ——— 4 静默闸门：(从, 到[, 参数])
HUSH = []
# ——— 5 补声：设计师自己加的声音点，与 cues 同格式，t 可用上面的时间写法
EXTRA = []
def when(TL, w):
    s = TL['shots'][w[0]]; x = w[1]; off = w[2] if len(w) > 2 else 0.
    if x == 'end': return s['end'] + off
    if x == '停': c = [q['abs'] for q in TL['cues'] if q['s'] == w[0] and '停' in str(q.get('music', ''))]; assert c, f'{w[0]} 没有 music:停 的声音点'; return c[0] + off
    if isinstance(x, str) and x.startswith('line'): l = s['lines'][int(x[4:].replace('end', ''))]; return (l['end'] if x.endswith('end') else l['t']) + off
    return s['t'] + float(x) + off
def build(TL, voice, music=None):
    import sfx as X
    out = dict(total=TL['total'], scenes=[dict(t=TL['shots'][k]['t'], room=r, wet=w) for k, (r, w) in ROOMS.items()], music=[], sfx=[], voice=[], voiceDir=voice, hush=[]); miss = {}
    for b in BEDS:
        n, a, z, g = b[:4]; o = b[4] if len(b) > 4 else {}; t0, t1 = when(TL, a), when(TL, z); i, q = o.get('in', .8), o.get('out', .8); out['sfx'].append({**o, 'name': n, 't': round(t0, 3), 'dur': round(t1 - t0 + q, 3), 'gain': g, 'in': i, 'out': q, 'wet': o.get('wet', 0), 'bed': True})
    for q in TL['cues'] + [{**e, 'abs': when(TL, (e['s'], *(e['t'] if isinstance(e['t'], (list, tuple)) else (e['t'],))))} for e in EXTRA]:
        if not q.get('sfx'): continue
        n, d = q['sfx'], {}
        if n in ALIAS: a = ALIAS[n]; n, d = (a, {}) if isinstance(a, str) else a
        if n is None: continue
        if n not in X.F: miss.setdefault(q['sfx'], []).append(f"{q['s']}@{q.get('t')}"); continue
        e = {**d, **{k: v for k, v in q.items() if k in ('pan', 'pitch', 'dur', 'seed', 'in', 'out', 'wet', 'duck', 'bare', 'args')}}; e['gain'] = d.get('gain', 0) + (q.get('gain') or 0); out['sfx'].append({**e, 'name': n, 't': round(max(0, q['abs'] - d.get('lead', 0)), 3), 's': q['s']}); out['sfx'][-1].pop('lead', None)
    for k, s in TL['shots'].items():
        for i, l in enumerate(s['lines']): out['voice'].append(dict(t=l['t'], id=f'{k}/{i}'))
    for a, z, *o in HUSH: out['hush'].append({**(o[0] if o else {}), 't': round(when(TL, a), 3), 'end': round(when(TL, z), 3)})
    if music:
        for m in json.load(open(music, encoding='utf8')): out['music'].append(m)
    out['music'].sort(key=lambda m: m['t']); return out, miss
if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]; TL = json.load(open(a[0], encoding='utf8')); mu = sys.argv[sys.argv.index('--music') + 1] if '--music' in sys.argv else None; o, miss = build(TL, os.path.abspath(a[1]), mu); json.dump(o, open(a[2], 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    print(f"配乐 {len(o['music'])} 条　音效 {len([x for x in o['sfx'] if not x.get('bed')])} 声　床 {len(BEDS)} 条　台词 {len(o['voice'])} 句　静默 {len(o['hush'])} 处 → {a[2]}")
    for n, w in miss.items(): print(f'  没有这个声音：{n}　（{"、".join(w)}）')
