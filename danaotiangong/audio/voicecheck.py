"""配音验收：读 voice.py 的输出目录，给出每个角色的声学画像与两两“像不像”的距离。用法: python -I voicecheck.py 目录"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from voice import *
def feat(x):
    """长时平均梅尔谱（去电平）+ log F0 + 起伏"""
    f, t, Z = signal.stft(x, SR, nperseg=2048, noverlap=1024); P = (np.abs(Z) ** 2); P = P[:, P.sum(0) > np.percentile(P.sum(0), 40)].mean(1); e = np.geomspace(150, 9000, 21); L = np.array([10 * np.log10(P[(f >= a) & (f < b)].mean() + 1e-12) for a, b in zip(e, e[1:])]); L -= L.mean(); c, m = f0c(x); v = c[c > 0]; return np.r_[L / 4., 12 * np.log2(m / 150) / 2.5, 12 * np.std(np.log2(v / m)) / 3 if len(v) else 0]
d = sys.argv[1]; R = json.load(open(d + '/report.json')); G = {}
for r in R: G.setdefault(r['who'], []).append((feat(load(f"{d}/{r['id']}.wav")), r))
C = {k: np.mean([a for a, _ in v], 0) for k, v in G.items()}; K = list(C)
for k in K: rs = [r for _, r in G[k]]; print(f"{k:<5} sid{rs[0]['sid']:<3} F0 {np.mean([r['f0'] for r in rs]):.0f}Hz ±{np.mean([r['sd'] for r in rs]):.1f}st 高频{np.mean([r['hf'] for r in rs]):.0f}dB 读音错 {np.mean([r['per'] for r in rs]):.3f} 字错 {np.mean([r['cer'] for r in rs]):.3f}")
P = sorted((float(np.linalg.norm(C[a] - C[b])), a, b) for i, a in enumerate(K) for b in K[i + 1:]); print('最像的几对:', ' '.join(f'{a}/{b}={x:.1f}' for x, a, b in P[:6]), ' 中位距离 %.1f' % np.median([p[0] for p in P]))
w = [np.linalg.norm(f - C[k]) for k in K for f, _ in G[k] if len(G[k]) > 1]; print('同一角色内部离散 %.1f' % np.mean(w)); print('全部句子: 读音错误率 %.3f  字错误率 %.3f  爆音 %d  响度 %.1f..%.1f' % (np.mean([r['per'] for r in R]), np.mean([r['cer'] for r in R]), sum(r['click'] for r in R), min(r['lufs'] for r in R), max(r['lufs'] for r in R)))
