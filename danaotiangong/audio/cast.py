"""选角表：每个角色的主/备音色与处理链参数。

pitch   整体移调（半音，保持共振峰）        formant 共振峰移动（半音；正=声道短=年轻/瘦小，负=高大）
range   语调起伏放大倍数（1=原样，1.3=更有戏，.8=冷淡）  speed 语速
eq      均衡；comp 压缩(阈值, 比)；rasp 沙哑(0..1)；breath 气声；air 24k 源补的 9k 以上空气感
layer   叠层 [(半音, 共振峰, 增益 dB, 延时 s, 低通)]；room/wet 自带空间（只给“神”用，平时留给混音）
gain    相对统一响度的偏置 dB
"""
HP = ('hp', 80)
CAST = {
 '旁白':     dict(sid=46, alt=57, pitch=-1.0, formant=-1.2, range=1.12, speed=.88, breath=.12, eq=[('hp', 85), ('ls', 220, 1.5), ('peak', 420, -1.5, 1.), ('peak', 2800, 1.5, .8), ('hs', 7500, -1.5)], comp=(-24, 2.2), room='plate', wet=.05, gain=0.),
 '孙悟空':   dict(sid=98, alt=92, pitch=2.8, formant=1.5, range=1.32, speed=1.04, rasp=.34, air=.25, eq=[('hp', 110), ('peak', 300, -2.5, 1.), ('peak', 1500, 1.5, 1.), ('peak', 3200, 3.2, 1.), ('hs', 8000, 1.5)], comp=(-22, 3.2), gain=.8),
 '小猴':     dict(sid=41, alt=44, pitch=1.6, formant=2.4, range=1.3, speed=1.06, rasp=.06, eq=[('hp', 200), ('peak', 700, -1.5, 1.), ('peak', 2600, 2., 1.), ('hs', 8500, -1.)], comp=(-22, 2.6), gain=-.5),
 '玉帝':     dict(sid=100, alt=90, pitch=-1.4, formant=-1.4, range=.84, speed=.88, eq=[('hp', 70), ('ls', 180, 1.), ('peak', 350, -2.5, 1.), ('peak', 1700, 2., .9), ('hs', 5500, 3.)], comp=(-24, 3.), room='palace', wet=.11, gain=0.),
 '太白金星': dict(sid=93, alt=96, pitch=1.6, formant=.5, range=1.36, speed=1.0, breath=.1, rasp=.08, eq=[('hp', 110), ('ls', 200, -1.5), ('peak', 1100, 1.8, 1.), ('peak', 3000, 1.5, 1.), ('hs', 7000, -1.)], comp=(-24, 2.4), gain=-.3),
 '太上老君': dict(sid=101, alt=79, pitch=-.6, formant=-.4, range=.92, speed=.9, breath=.14, rasp=.12, eq=[('hp', 85), ('peak', 280, -2., 1.), ('peak', 1900, 2.2, .9), ('hs', 6500, .5)], comp=(-24, 2.4), gain=0.),
 '哪吒':     dict(sid=75, alt=85, pitch=1.2, formant=1.2, range=1.25, speed=1.08, eq=[('hp', 150), ('peak', 400, -1.5, 1.), ('peak', 2800, 3., 1.), ('hs', 7500, 3.)], comp=(-22, 3.), gain=0.),
 '二郎神':   dict(sid=91, alt=97, pitch=-1.2, formant=-.4, range=.9, speed=.97, eq=[('hp', 85), ('peak', 320, -2.5, 1.), ('peak', 2100, 1.5, 1.), ('peak', 4200, 2.5, 1.2), ('hs', 9000, 1.)], comp=(-24, 3.4), gain=0.),
 '东海龙王': dict(sid=71, alt=62, pitch=-1.4, formant=-2.4, range=1.3, speed=.98, rasp=.12, eq=[('hp', 65), ('ls', 160, 2.), ('peak', 380, -2., 1.), ('peak', 1600, 4., .8), ('hs', 3200, 9.)], comp=(-24, 2.8), layer=[(-12, -3, -17, .0, 420)], gain=.2),
 '如来':     dict(sid=68, alt=60, pitch=-2.2, formant=-1.8, range=.95, speed=.82, eq=[('hp', 62), ('peak', 240, -2.5, .9), ('peak', 450, -1.5, 1.), ('peak', 1800, 2., .8), ('hs', 6000, 2.)], comp=(-26, 2.6), layer=[(-12, -2, -15, .0, 380), (0, .4, -14, .017, 9000), (0, -.4, -14, .029, 9000)], room='cosmos', wet=.13, gain=.6),
 '唐僧':     dict(sid=99, alt=89, pitch=.4, formant=.3, range=1.02, speed=.92, eq=[('hp', 95), ('peak', 300, -1.5, 1.), ('peak', 2500, 2.2, .8), ('hs', 6500, 4.)], comp=(-24, 2.2), gain=0.),
 '女娲':     dict(sid=47, alt=50, pitch=-.8, formant=-.6, range=.98, speed=.86, breath=.3, air=.35, eq=[('hp', 130), ('peak', 380, -1.5, 1.), ('peak', 3000, 1.5, .8), ('hs', 8500, 2.5)], comp=(-26, 2.4), layer=[(12, 2, -24, .03, 9000), (0, .5, -13, .021, 10000)], room='cosmos', wet=.2, gain=0.),
 '仙官':     dict(sid=81, alt=79, pitch=1.2, formant=.6, range=.95, speed=1., eq=[('hp', 130), ('peak', 300, -2., 1.), ('peak', 2600, 2., 1.)], comp=(-24, 3.), many=1, gain=-1.),
 '小毛猴':   dict(sid=54, alt=11, pitch=3.2, formant=4.2, range=1.25, speed=.9, eq=[('hp', 240), ('peak', 700, -1.5, 1.), ('peak', 3000, 2., 1.)], comp=(-22, 2.6), gain=-1.),
 '天将':     dict(many=1, sid=70, alt=59, pitch=-.6, formant=-1.0, range=1.2, speed=1.06, rasp=.45, eq=[('hp', 95), ('peak', 300, -2., 1.), ('peak', 1300, 2., 1.), ('peak', 2700, 3.5, 1.), ('hs', 6000, 3.)], comp=(-22, 4.), gain=.6),
}
# 老猴就是旁白：全片从头到尾是他在讲，8-1、8-6 才让人听出来，所以必须同一副嗓子
ALIAS = {'悟空': '孙悟空', '石猴': '孙悟空', '猴王': '孙悟空', '齐天大圣': '孙悟空', '玉皇大帝': '玉帝', '金星': '太白金星', '老君': '太上老君', '杨戬': '二郎神', '龙王': '东海龙王', '佛祖': '如来', '天兵': '天将', '老猴': '旁白', '众猴': '小猴', '群猴': '小猴'}
def role(w): return CAST[ALIAS.get(w, w)]
# 情绪预设：叠加在角色参数上（pitch 加、range/speed 乘、其余覆盖）
EMOTION = {
 '平': {}, '低语': dict(whisper=.75, speed=.92, pitch=-.5, gain=-3.5), '呐喊': dict(shout=.8, pitch=2.6, range=1.15, speed=1.02, gain=2.),
 '怒': dict(shout=.45, pitch=1.2, range=1.2, speed=1.06, rasp=.25, gain=1.), '笑': dict(pitch=1.2, range=1.3, speed=1.05, contour=[(0, 0), (.6, .8), (1, 1.6)]),
 '傲': dict(pitch=.6, range=1.2, speed=.97, contour=[(0, .6), (.5, 0), (1, .9)]), '叹': dict(pitch=-1., range=.85, speed=.86, breath=.25, contour=[(0, .8), (1, -1.6)], gain=-1.5),
 '悲': dict(pitch=-.6, range=.9, speed=.84, breath=.2, contour=[(0, .5), (1, -1.2)], tremble=.25, gain=-1.5), '惊': dict(pitch=2., range=1.3, speed=1.12, contour=[(0, -1), (1, 1.5)]),
 '威': dict(pitch=-.8, range=.9, speed=.92, gain=.8), '问': dict(contour=[(0, 0), (.7, 0), (1, 1.8)]), '柔': dict(pitch=-.2, range=.95, speed=.92, breath=.15, gain=-1.),
}
