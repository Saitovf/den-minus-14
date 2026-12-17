// Озвучка через ElevenLabs (самые живые голоса, без акцента) + тайминги слов.
// Ключ API: движок/elevenlabs-key.txt (одной строкой) или переменная ELEVENLABS_API_KEY.
// Запуск: node tts-eleven.js [voice_id] [скорость 0.7–1.2] [модель]
// Сцены с полем "voice" (id другого голоса) озвучиваются отдельно — это реплики других персонажей.
// Поле "tts" — текст для синтеза, если он отличается от субтитров (например, с тегом [laughs]).
// Переменная PART=main|alt|all — что озвучивать (по умолчанию all).
const fs = require('fs'), path = require('path');
const { save, clean, loadScenes } = require('./align');

const keyFile = path.join(__dirname, 'elevenlabs-key.txt');
const KEY = process.env.ELEVENLABS_API_KEY || (fs.existsSync(keyFile) ? fs.readFileSync(keyFile, 'utf8').trim() : '');
const VOICE = process.argv[2] || 'nPczCjzI2devNBz1zQrb'; // Brian — глубокий мужской голос
const SPEED = +(process.argv[3] || 1.1);
const MODEL = process.argv[4] || 'eleven_v3';
const PART = process.env.PART || 'all';
if (!KEY) { console.error('Нет ключа: создай движок/elevenlabs-key.txt с ключом API ElevenLabs'); process.exit(1); }

async function synth(text, voice) {
  const body = MODEL === 'eleven_v3'
    ? { text, model_id: MODEL, language_code: 'ru', voice_settings: { stability: 0.5, speed: SPEED } }
    : { text, model_id: MODEL, voice_settings: { stability: 0.45, similarity_boost: 0.8, style: 0.35, use_speaker_boost: true, speed: SPEED } };
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}/with-timestamps?output_format=mp3_44100_128`, {
    method: 'POST', headers: { 'xi-api-key': KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const j = await res.json();
  const a = j.alignment, words = []; let cur = null;
  a.characters.forEach((ch, i) => {
    if (/[\p{L}\p{N}-]/u.test(ch)) { if (!cur) cur = { w: '', t: a.character_start_times_seconds[i] }; cur.w += ch; cur.end = a.character_end_times_seconds[i]; }
    else if (cur) { words.push({ w: cur.w, t: cur.t, d: cur.end - cur.t }); cur = null; }
  });
  if (cur) words.push({ w: cur.w, t: cur.t, d: cur.end - cur.t });
  return { audio: Buffer.from(j.audio_base64, 'base64'), words };
}
const ttsText = s => s.tts || clean(s.say);

(async () => {
  const scenes = loadScenes();
  const main = scenes.filter(s => !s.voice), alt = scenes.filter(s => s.voice);
  if (PART !== 'alt') {
    const text = main.map(ttsText).join(' ');
    console.log(`ElevenLabs, голос ${VOICE}, модель ${MODEL}, скорость ${SPEED}, символов ${text.length}`);
    const r = await synth(text, VOICE);
    save(main, r.words, r.audio, { voice: 'elevenlabs:' + VOICE + ':' + MODEL, rate: String(SPEED), pitch: '' });
  }
  if (PART !== 'main') for (const s of alt) {
    const text = ttsText(s);
    console.log(`Реплика сцены ${s.id}: голос ${s.voice}, «${text}»`);
    const r = await synth(text, s.voice);
    save([s], r.words, r.audio, { voice: 'elevenlabs:' + s.voice + ':' + MODEL, rate: String(SPEED), pitch: '' }, `-sc${s.id}`);
  }
})().catch(e => { console.error('Ошибка:', e.message); process.exit(1); });
