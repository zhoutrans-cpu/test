"""导出视频用的整条声音：配音、配乐按放映厅里的响度直接相加，正片完静一秒，接片尾曲，压成 AAC。
用法: python3 danaotiangong/tools/track.py      （三条 mp3 换过、或者片长改过，就重跑一次，再打包）
浏览器里大多压不了 AAC（只会压 Opus，苹果的播放器不认），所以声音事先压好，导出时整条放进 MP4（见 src/export/mp4.js）。"""
import json, os, subprocess, sys, tempfile
import numpy as np
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); aud = os.path.join(root, 'src', 'assets', 'audio'); R = 44100
total = float(subprocess.run(['node', '--input-type=module', '-e', f"import {{ SHOTS }} from {json.dumps('file://' + os.path.abspath(os.path.join(root, 'src', 'script.js')))}; console.log(SHOTS.reduce((s, x) => s + x.dur, 0))"], capture_output=True, text=True, check=True).stdout)
def load(n): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(aud, n + '.mp3'), '-f', 'f32le', '-ac', '2' if n != 'voice' else '1', '-ar', str(R), '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2 if n != 'voice' else 1)
film, tail = round(total * R), round(72 * R); out = np.zeros((film + tail, 2), np.float32) # 片尾 72 秒：静一秒、曲子七十秒、再静一秒（见 src/export/reel.js 的 END）
for n in ('score', 'voice'): a = load(n)[:film]; out[:len(a)] += a
a = load('end')[:tail - R]; out[film + R:film + R + len(a)] += a
peak = float(np.abs(out).max()); print(f'片长 {total:.2f} 秒，连片尾 {len(out) / R:.2f} 秒，峰值 {peak:.3f}'); assert peak < 1, '相加以后削顶了'
with tempfile.TemporaryDirectory() as d:
    raw = os.path.join(d, 'mix.f32'); out.tofile(raw); dst = sys.argv[1] if len(sys.argv) > 1 else os.path.join(aud, 'film.aac')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(R), '-i', raw, '-c:a', 'aac', '-b:a', '128k', '-f', 'adts', dst], check=True); print(dst, os.path.getsize(dst), '字节')
