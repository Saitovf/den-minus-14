# Озвучка диктора голосом Vosk TTS (github.com/alphacep/vosk-tts, лицензия Apache 2.0) — родная русская модель, без акцента.
# Каждая фраза проверяется распознаванием (faster-whisper); тайминги слов для субтитров берутся оттуда же.
import json, os, re, sys, tempfile, wave
import numpy as np
from vosk_tts import Model, Synth
from faster_whisper import WhisperModel

scenes_path, out_wav, out_words, speaker = sys.argv[1:5]
SPK = int(speaker)
PAUSE_SENT, PAUSE_SCENE = 0.25, 0.4
WORD_RE = re.compile(r"[^\W_]+(?:-[^\W_]+)*")
norm = lambda s: s.lower().replace('ё', 'е').replace('-', '')

synth = Synth(Model(model_name='vosk-model-tts-ru-0.9-multi'))
asr = WhisperModel('small', device='cpu', compute_type='int8')
tmpf = os.path.join(tempfile.mkdtemp(), 's.wav')
SR = None

def say(text, rate):
    global SR
    synth.synth(text, tmpf, speaker_id=SPK, speech_rate=rate)
    with wave.open(tmpf) as w:
        SR = w.getframerate()
        return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768

def recognize(a):
    a16 = np.interp(np.arange(0, len(a), SR / 16000), np.arange(len(a)), a).astype(np.float32)
    segs, _ = asr.transcribe(a16, language='ru', word_timestamps=True, beam_size=5)
    return [(norm(t), w.start, w.end) for s in segs for w in (s.words or []) for t in WORD_RE.findall(w.word)]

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
    return a if not len(idx) else a[max(0, idx[0] - int(0.05 * SR)): idx[-1] + int(0.12 * SR)]

data = json.load(open(scenes_path, encoding='utf-8'))
audio, words, pos = [], [], 0
for s in [s for s in data['scenes'] if 'voice' not in s]:
    text = re.sub(r'[*#«»"]', '', s.get('tts') or s['say'])
    for sent in [x for x in re.split(r'(?<=[.!?…])\s+', text.strip()) if WORD_RE.search(x)]:
        script = WORD_RE.findall(sent)
        # несколько попыток с чуть разным темпом: оставляем ту, где распознано больше слов
        base = float(s.get('rate', 1.0)); best = None
        for k, r in enumerate([base, base * 0.94, base * 1.04, base * 0.9, base]):
            a = trim(say(sent, r)); rec = recognize(a); pairs = match(script, rec)
            if best is None or len(pairs) > len(best[2]): best = (a, rec, pairs, k + 1)
            if len(pairs) == len(script): break
        a, rec, pairs, tries = best
        print(f'  [{s["id"]}] совпало {len(pairs)}/{len(script)} (попыток {tries}): {sent}', file=sys.stderr, flush=True)
        t = [None] * len(script)
        for i, j in pairs.items(): t[i] = [rec[j][1], rec[j][2]]
        dur = len(a) / SR
        i = 0
        while i < len(script):   # несовпавшие слова — равномерно между соседями
            if t[i] is None:
                k = i
                while k < len(script) and t[k] is None: k += 1
                p = t[i - 1][1] if i else 0.0
                nx = t[k][0] if k < len(script) else dur
                step = (nx - p) / (k - i)
                for q in range(i, k): t[q] = [p + step * (q - i), p + step * (q - i + 1)]
                i = k
            else: i += 1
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
