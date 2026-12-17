# «Уши» на PANNs (github.com/qiuqiangkong/panns_inference, MIT): нейросеть узнаёт 527 видов звуков AudioSet.
#   tag  <файл> [файл…]          — что это за звук (топ-5), например проверить скачанный эффект
#   when <видео/аудио> [шаг, с]  — что слышно по времени: где голос, музыка, удары, звон…
#   find <видео/аудио> <слово>   — в какие секунды звучит класс (Speech, Music, Clang, Glass, Engine…)
# Запуск: & "$env:USERPROFILE\.den14-tts\panns\Scripts\python.exe" -I ears.py when ..\видео\серия.mp4
import os, subprocess, sys, tempfile
import numpy as np, soundfile as sf
import torch
from panns_inference import AudioTagging, SoundEventDetection, labels

SR = 32000
DATA = os.path.join(os.path.expanduser('~'), 'panns_data')
torch.set_num_threads(max(1, os.cpu_count() or 1))

def load(path):
    tmp = os.path.join(tempfile.mkdtemp(), 'a.wav')  # любой формат → моно 32 кГц через ffmpeg
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', path, '-ac', '1', '-ar', str(SR), tmp], check=True)
    a, _ = sf.read(tmp, dtype='float32'); return a

def tag(files):
    at = AudioTagging(checkpoint_path=os.path.join(DATA, 'Cnn14_mAP=0.431.pth'), device='cpu')
    for f in files:
        a = load(f); p, _ = at.inference(a[None, :])
        top = np.argsort(p[0])[::-1][:5]
        print(f'{os.path.basename(f)} ({len(a) / SR:.1f} с): ' + ', '.join(f'{labels[i]} {p[0][i]:.2f}' for i in top))

def events(path):
    sed = SoundEventDetection(checkpoint_path=os.path.join(DATA, 'Cnn14_DecisionLevelMax.pth'), device='cpu')
    a = load(path); out = []
    step = SR * 30  # кусками по 30 с, чтобы не съесть память
    for i in range(0, len(a), step):
        chunk = a[i:i + step]
        if len(chunk) < SR: chunk = np.pad(chunk, (0, SR - len(chunk)))
        out.append(sed.inference(chunk[None, :])[0])
    fw = np.concatenate(out); return fw, len(a) / SR  # кадры по 10 мс

def when(path, hop=1.0):
    fw, dur = events(path); fps = 100; n = int(np.ceil(dur / hop))
    for k in range(n):
        seg = fw[int(k * hop * fps):int((k + 1) * hop * fps)]
        if not len(seg): break
        m = seg.max(0); top = [i for i in np.argsort(m)[::-1][:4] if m[i] > 0.15]
        print(f'{k * hop:6.1f} с  ' + ' · '.join(f'{labels[i]} {m[i]:.2f}' for i in top))

def find(path, word):
    fw, dur = events(path); idx = [i for i, l in enumerate(labels) if word.lower() in l.lower()]
    if not idx: return print('нет такого класса; примеры: Speech, Music, Clang, Glass, Engine, Footsteps, Heart, Thunder')
    s = fw[:, idx].max(1); on = s > 0.3; t = 0
    print('классы: ' + ', '.join(labels[i] for i in idx))
    while t < len(on):
        if on[t]:
            e = t
            while e < len(on) and on[e]: e += 1
            print(f'  {t / 100:6.2f}–{e / 100:6.2f} с  (макс. {s[t:e].max():.2f})'); t = e
        else: t += 1

if __name__ == '__main__':
    cmd, args = (sys.argv[1], sys.argv[2:]) if len(sys.argv) > 2 else ('', [])
    if cmd == 'tag': tag(args)
    elif cmd == 'when': when(args[0], float(args[1]) if len(args) > 1 else 1.0)
    elif cmd == 'find': find(args[0], args[1])
    else: print(__doc__ or 'команды: tag | when | find')
