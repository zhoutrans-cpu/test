"""把毛笔字体里的几个字转成轮廓数据，供片名立体字使用。用法: python -I tools/glyphs.py <字体.woff2> <文字> <输出.json>"""
import sys, json
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
font = TTFont(sys.argv[1]); gs = font.getGlyphSet(); cmap = font.getBestCmap(); upm = font['head'].unitsPerEm; out = {}
for ch in sys.argv[2]:
    name = cmap[ord(ch)]; pen = DecomposingRecordingPen(gs); gs[name].draw(pen); cs, cur = [], None
    r = lambda p: [round(p[0] / upm, 4), round(p[1] / upm, 4)]
    for op, a in pen.value:
        if op == 'moveTo': cur = [['M', *r(a[0])]]; cs.append(cur)
        elif op == 'lineTo': cur.append(['L', *r(a[0])])
        elif op == 'curveTo': cur.append(['C', *r(a[0]), *r(a[1]), *r(a[2])])
        elif op == 'qCurveTo':
            pts = list(a)  # TrueType：连续控制点之间补中点
            for i in range(len(pts) - 1):
                c = pts[i]; e = pts[i + 1] if i == len(pts) - 2 else ((pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2)
                cur.append(['Q', *r(c), *r(e)])
    out[ch] = {'adv': round(gs[name].width / upm, 4), 'c': cs}
json.dump(out, open(sys.argv[3], 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print({k: sum(len(c) for c in v['c']) for k, v in out.items()})
