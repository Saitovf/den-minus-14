// Озвучка серии бесплатным голосом Piper Dmitri (CC0). Реплики персонажей (поле "voice") — отдельно, через tts-eleven.js PART=alt.
// Запуск:  $env:EP='10'; node tts-piper.js [скорость речи, 1.0 = обычная, меньше = быстрее]
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const { save, loadScenes } = require('./align');
const EP = +(process.env.EP || 1);
const base = path.join(process.env.LOCALAPPDATA, 'den-minus-14-tts');
const py = path.join(base, 'Scripts', 'python.exe');
const model = path.join(base, 'voices', 'ru_RU-dmitri-medium.onnx');
const ls = process.argv[2] || '0.95';
const scenesFile = path.join(__dirname, EP > 1 ? `scenes-${EP}.json` : 'scenes.json');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'piper-'));
const wav = path.join(tmp, 'v.wav'), wj = path.join(tmp, 'w.json');
console.log(execFileSync(py, ['-I', path.join(__dirname, 'tts-piper.py'), scenesFile, model, wav, wj, ls], { encoding: 'utf8' }).trim());
const scenes = loadScenes().filter(s => !s.voice);
save(scenes, JSON.parse(fs.readFileSync(wj, 'utf8')), fs.readFileSync(wav), { voice: 'piper:ru_RU-dmitri-medium', rate: ls, pitch: '' }, '', 'wav');
fs.rmSync(tmp, { recursive: true, force: true });
