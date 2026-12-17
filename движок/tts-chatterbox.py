# Озвучка диктора голосом Chatterbox Multilingual (github.com/resemble-ai/chatterbox, лицензия MIT).
# Тембр задаётся образцом ref-narrator.wav (голос Piper Dmitri, CC0), подача — exaggeration.
# Каждая фраза проверяется распознаванием речи (faster-whisper): если синтез съел или повторил слова — перегенерация.
# Тайминги слов берутся из распознавания и привязываются к словам сценария.
import json, re, sys, wave
import numpy as np, torch
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
from faster_whisper import WhisperModel

scenes_path, ref, out_wav, out_words, exag = sys.argv[1:6]
EXAG = float(exag)
PAUSE_SENT, PAUSE_SCENE = 0.25, 0.4
WORD_RE = re.compile(r"[^\W_]+(?:-[^\W_]+)*")
norm = lambda s: s.lower().replace('ё', 'е').replace('-', '')

tts = ChatterboxMultilingualTTS.from_pretrained(device='cpu')
SR = tts.sr
asr = WhisperModel('small', device='cpu', compute_type='int8')

def recognize(a):
    a16 = np.interp(np.arange(0, len(a), SR / 16000), np.arange(len(a)), a).astype(np.float32)
    segs, _ = asr.transcribe(a16, language='ru', word_timestamps=True, beam_size=5)
    out = []
    for s in segs:
        for w in s.words or []:
            for t in WORD_RE.findall(w.word): out.append((norm(t), w.start, w.end))
    return out

def match(script, rec):
    n, m = len(script), len(rec)
    L = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(n - 1, -1, -1):
        for j in range(m - 1, -1, -1):
            L[i][j] = L[i + 1][j + 1] + 1 if norm(script[i]) == rec[j][0] else max(L[i + 1][j], L[i][j + 1])
    pairs, i, j = {}, 0, 0
    while i < n and j < m:
        if norm(script[i]) == rec[j][0]: pairs[i] = j; i += 1; j += 1
        elif L[i + 1][j] >= L[i][j + 1]: i += 1
        else: j += 1
    return pairs

def trim(a, thr=0.01):
    idx = np.where(np.abs(a) > thr)[0]
    if not len(idx): return a
    return a[max(0, idx[0] - int(0.05 * SR)): idx[-1] + int(0.12 * SR)]

data = json.load(open(scenes_path, encoding='utf-8'))
scenes = [s for s in data['scenes'] if 'voice' not in s]
audio, words, pos = [], [], 0
for s in scenes:
    text = re.sub(r'[*#«»"]', '', s.get('tts') or s['say'])
    for sent in [x for x in re.split(r'(?<=[.!?…])\s+', text.strip()) if WORD_RE.search(x)]:
        script = WORD_RE.findall(sent)
        best = None
        for attempt in range(4):
            torch.manual_seed(1000 * attempt + len(words))
            a = tts.generate(sent, language_id='ru', audio_prompt_path=ref, exaggeration=EXAG, cfg_weight=0.5).squeeze().numpy().astype(np.float32)
            a = trim(a); rec = recognize(a); pairs = match(script, rec)
            extra = len(rec) - len(pairs)   # лишние / повторённые слова
            score = len(pairs) / len(script) - 0.15 * extra
            if best is None or score > best[0]: best = (score, a, rec, pairs)
            print(f'  [{s["id"]}] попытка {attempt + 1}: совпало {len(pairs)}/{len(script)}, лишних {extra}', file=sys.stderr, flush=True)
            if len(pairs) == len(script) and extra == 0: break
        _, a, rec, pairs = best
        # тайминги: совпавшие слова — из распознавания, остальные — между соседями
        t = [None] * len(script)
        for i, j in pairs.items(): t[i] = [rec[j][1], rec[j][2]]
        dur = len(a) / SR
        for i in range(len(script)):
            if t[i] is None:
                p = next((t[k][1] for k in range(i - 1, -1, -1) if t[k]), 0.0)
                nx = next((t[k][0] for k in range(i + 1, len(script)) if t[k]), dur)
                gap = [k for k in range(i, len(script)) if t[k] is None and all(t[q] is None for q in range(i, k + 1))]
                cnt = len(gap); step = (nx - p) / (cnt + 0)
                for q, k in enumerate(gap): t[k] = [p + step * q, p + step * (q + 1)]
        for w, (a0, a1) in zip(script, t):
            words.append({'w': w, 't': round(pos / SR + a0, 3), 'd': round(max(0.05, a1 - a0), 3)})
        audio.append(a); pos += len(a)
        n = int(PAUSE_SENT * SR); audio.append(np.zeros(n, np.float32)); pos += n
    n = int((PAUSE_SCENE - PAUSE_SENT) * SR); audio.append(np.zeros(n, np.float32)); pos += n

pcm = np.concatenate(audio); pcm = pcm / max(1e-6, np.abs(pcm).max()) * 0.9
with wave.open(out_wav, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((pcm * 32767).astype(np.int16).tobytes())
json.dump(words, open(out_words, 'w', encoding='utf-8'), ensure_ascii=False)
print(f'{len(pcm) / SR:.1f} c, слов {len(words)}')
