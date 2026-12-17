// Озвучка серии голосом Vosk TTS (Apache 2.0, родная русская модель). Реплики персонажей (поле "voice") — отдельно.
// Запуск:  $env:EP='10'; node tts-vosk.js [номер голоса, по умолчанию 3 — мужской «голос 1» из образцов]
const fs = require('fs'), path = require('path'), os = require('os'), { spawnSync } = require('child_process');
const { save, loadScenes } = require('./align');
const EP = +(process.env.EP || 1);
const base = path.join(process.env.USERPROFILE, '.den14-tts');
const py = path.join(base, 'vosk', 'Scripts', 'python.exe');
const spk = process.argv[2] || '3';
const scenesFile = path.join(__dirname, EP > 1 ? `scenes-${EP}.json` : 'scenes.json');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vk-'));
const wav = path.join(tmp, 'v.wav'), wj = path.join(tmp, 'w.json');
const r = spawnSync(py, ['-I', path.join(__dirname, 'tts-vosk.py'), scenesFile, wav, wj, spk],
  { stdio: ['ignore', 'inherit', 'inherit'], cwd: path.join(base, 'vosk-models'),
    env: { ...process.env, HF_HOME: path.join(base, 'hf'), PYTHONIOENCODING: 'utf-8' } });
if (r.status !== 0) process.exit(r.status || 1);
const scenes = loadScenes().filter(s => !s.voice);
save(scenes, JSON.parse(fs.readFileSync(wj, 'utf8')), fs.readFileSync(wav), { voice: 'vosk:' + spk, rate: '', pitch: '' }, '', 'wav');
fs.rmSync(tmp, { recursive: true, force: true });
