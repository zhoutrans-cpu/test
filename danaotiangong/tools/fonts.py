"""把开源毛笔/宋体字体裁成只含剧本用字的小文件。
用法: python -I danaotiangong/tools/fonts.py <字体目录>      （用字自动从 src 里的剧本与界面收集，台词改了就重跑一次）
字体（均为 SIL OFL 1.1）：志莽行书 Zhi Mang Xing（片名、幕名）、马善政楷书 Ma Shan Zheng（幕名里的“就”）、站酷小薇 ZCOOL XiaoWei（标题）、思源宋体 Noto Serif SC（字幕）"""
import sys, os
from fontTools.ttLib import TTFont
from fontTools import subset
src, root = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src')
read = lambda f: open(os.path.join(root, f), encoding='utf8').read()
chars = set(c for f in ('script.js', 'ui.js', 'credits.js', 'main.js', 'index.html', 'export/panel.js', 'export/reel.js', 'export/yuv.js', 'export/mp4.js') for c in read(f) if ord(c) > 0x2e7f)
import re
acts = read('script.js').split('export const SHOTS')[0]; brush = set(c for c in '太空西游记之大闹天宫剧终' + ''.join(re.findall(r"name: '([^']+)'", acts)) if ord(c) > 0x2e7f)
here = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'assets', 'fonts')
base = set(chr(i) for i in range(32, 127)) | set('　，。、；：？！“”‘’（）《》〈〉—…·～「」『』')
jobs = {
  'brush': (['zhi-mang-xing/package/files/zhi-mang-xing-chinese-simplified-400-normal.woff2'], brush),
  'brush2': (['ma-shan-zheng/package/files/ma-shan-zheng-chinese-simplified-400-normal.woff2'], set('就')),  # 志莽行书的“就”草得像“我”，幕名里单换这一个字（build.mjs 用 unicode-range 盖上去）
  'head': (['zcool-xiaowei/package/files/zcool-xiaowei-chinese-simplified-400-normal.woff2'], chars | base),
  'text': (['noto-serif-sc/package/files/noto-serif-sc-chinese-simplified-500-normal.woff2'], chars | base),
}
for name, (files, want) in jobs.items():
    f = TTFont(os.path.join(src, files[0])); have = set(chr(c) for c in f.getBestCmap())
    o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['kern', 'palt', 'vert', 'halt']; o.hinting = False; o.desubroutinize = True; o.drop_tables += ['DSIG']
    s = subset.Subsetter(o); s.populate(unicodes=[ord(c) for c in want & have]); s.subset(f); f.flavor = 'woff2'
    p = os.path.join(here, name + '.woff2'); f.save(p); miss = ''.join(sorted(c for c in want - have if c.strip()))
    print(name, os.path.getsize(p) // 1024, 'KB', '缺字:', miss[:80])
