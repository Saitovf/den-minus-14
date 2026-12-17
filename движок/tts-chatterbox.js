// Озвучка серии голосом Chatterbox (MIT), тембр — образец ref-narrator.wav. Реплики персонажей (поле "voice") — отдельно.
// Запуск:  $env:EP='10'; node tts-chatterbox.js [эмоциональность 0.25–1.0, по умолчанию 0.7]
// Работает на процессоре: серия озвучивается 10–20 минут.
const fs = require('fs'), path = require('path'), os = require('os'), { spawnSync } = require('child_process');
const { save, loadScenes } = require('./align');
const EP = +(process.env.EP || 1);
const base = path.join(process.env.USERPROFILE, '.den14-tts');
const py = path.join(base, 'chatterbox', 'Scripts', 'python.exe');
const ref = path.join(base, 'ref-narrator.wav');
const exag = process.argv[2] || '0.7';
const scenesFile = path.join(__dirname, EP > 1 ? `scenes-${EP}.json` : 'scenes.json');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cb-'));
const wav = path.join(tmp, 'v.wav'), wj = path.join(tmp, 'w.json');
const r = spawnSync(py, ['-I', path.join(__dirname, 'tts-chatterbox.py'), scenesFile, ref, wav, wj, exag],
  { stdio: ['ignore', 'inherit', 'inherit'], env: { ...process.env, HF_HOME: path.join(base, 'hf'), PYTHONIOENCODING: 'utf-8' } });
if (r.status !== 0) process.exit(r.status || 1);
const scenes = loadScenes().filter(s => !s.voice);
save(scenes, JSON.parse(fs.readFileSync(wj, 'utf8')), fs.readFileSync(wav), { voice: 'chatterbox:ref-narrator', rate: exag, pitch: '' }, '', 'wav');
fs.rmSync(tmp, { recursive: true, force: true });
