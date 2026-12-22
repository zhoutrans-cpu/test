"""把开源毛笔/宋体字体裁成只含剧本用字的小文件。
用法: python -I danaotiangong/tools/fonts.py <字体目录> <全文字符文件>
字体（均为 SIL OFL 1.1）：志莽行书 Zhi Mang Xing（片名、幕名）、站酷小薇 ZCOOL XiaoWei（标题）、思源宋体 Noto Serif SC（字幕）"""
import sys, os
from fontTools.ttLib import TTFont
from fontTools import subset
src, chars = sys.argv[1], set(open(sys.argv[2], encoding='utf8').read())
here = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'assets', 'fonts')
base = set(chr(i) for i in range(32, 127)) | set('　，。、；：？！“”‘’（）《》〈〉—…·～「」『』')
jobs = {
  'brush': (['zhi-mang-xing/package/files/zhi-mang-xing-chinese-simplified-400-normal.woff2'], chars),
  'head': (['zcool-xiaowei/package/files/zcool-xiaowei-chinese-simplified-400-normal.woff2'], chars | base),
  'text': (['noto-serif-sc/package/files/noto-serif-sc-chinese-simplified-500-normal.woff2'], chars | base),
}
for name, (files, want) in jobs.items():
    f = TTFont(os.path.join(src, files[0])); have = set(chr(c) for c in f.getBestCmap())
    o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['kern', 'palt', 'vert', 'halt']; o.hinting = False; o.desubroutinize = True; o.drop_tables += ['DSIG']
    s = subset.Subsetter(o); s.populate(unicodes=[ord(c) for c in want & have]); s.subset(f); f.flavor = 'woff2'
    p = os.path.join(here, name + '.woff2'); f.save(p); miss = ''.join(sorted(c for c in want - have if c.strip()))
    print(name, os.path.getsize(p) // 1024, 'KB', '缺字:', miss[:80])
