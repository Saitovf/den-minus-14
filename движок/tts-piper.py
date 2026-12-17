# Озвучка диктора бесплатным голосом Piper (github.com/OHF-Voice/piper1-gpl), голос ru_RU-dmitri-medium (лицензия CC0).
# Даёт WAV и тайминги каждого слова: выравнивание фонем модели → границы слов.
# Запуск: tts-piper.js (он вызывает этот скрипт и сохраняет результат в озвучка/).
import json, re, sys, wave
import numpy as np
from piper import PiperVoice, SynthesisConfig

scenes_path, model_path, out_wav, out_words, length_scale = sys.argv[1:6]
SR_PAUSE_SENT, SR_PAUSE_SCENE = 0.28, 0.4
voice = PiperVoice.load(model_path, include_alignments=True)
cfg = SynthesisConfig(length_scale=float(length_scale), noise_scale=0.6, noise_w_scale=0.7)
SR = voice.config.sample_rate

data = json.load(open(scenes_path, encoding='utf-8'))
scenes = [s for s in data['scenes'] if 'voice' not in s]
WORD_RE = re.compile(r"[^\W_]+(?:-[^\W_]+)*")
SKIP = set(' ,.!?;:—–-…"«»()^$_')

audio, words, pos = [], [], 0
def add_silence(sec):
    global pos
    n = int(sec * SR); audio.append(np.zeros(n, dtype=np.float32)); pos += n

for s in scenes:
    text = re.sub(r'[*#«»"]', '', s.get('tts') or s['say'])
    sentences = [x for x in re.split(r'(?<=[.!?…])\s+', text.strip()) if WORD_RE.search(x)]
    for sent in sentences:
        tw = WORD_RE.findall(sent)
        segs, buf = [], []
        for ch in voice.synthesize(sent, syn_config=cfg, include_alignments=True):
            a = ch.audio_float_array.astype(np.float32)
            start = pos
            if ch.phoneme_alignments:
                cur, off = None, 0
                for al in ch.phoneme_alignments:
                    ph = al.phoneme
                    if ph in SKIP or not ph.strip():
                        if cur: segs.append(cur); cur = None
                    else:
                        cur = [start + off, start + off + al.num_samples] if cur is None else [cur[0], start + off + al.num_samples]
                    off += al.num_samples
                if cur: segs.append(cur)
            audio.append(a); pos += len(a); buf.append((start, pos))
        if len(segs) != len(tw):
            # запасной вариант: делим звучащую часть фразы пропорционально длине слов
            s0, s1 = buf[0][0], buf[-1][1]
            arr = np.concatenate([audio[-len(buf) + i] for i in range(len(buf))])
            loud = np.where(np.abs(arr) > 0.02)[0]
            if len(loud): s1 = s0 + loud[-1]; s0 = s0 + loud[0]
            tot = sum(len(w) + 1 for w in tw); acc = 0; segs = []
            for w in tw:
                a0 = s0 + (s1 - s0) * acc / tot; acc += len(w) + 1; segs.append([a0, s0 + (s1 - s0) * acc / tot])
            print('  пропорционально:', sent, file=sys.stderr)
        for w, (a0, a1) in zip(tw, segs):
            words.append({'w': w, 't': round(a0 / SR, 3), 'd': round((a1 - a0) / SR, 3)})
        add_silence(SR_PAUSE_SENT)
    add_silence(SR_PAUSE_SCENE - SR_PAUSE_SENT)

pcm = np.concatenate(audio); pcm = pcm / max(1e-6, np.abs(pcm).max()) * 0.9
with wave.open(out_wav, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((pcm * 32767).astype(np.int16).tobytes())
json.dump(words, open(out_words, 'w', encoding='utf-8'), ensure_ascii=False)
print(f'{len(pcm) / SR:.1f} c, слов {len(words)}')
