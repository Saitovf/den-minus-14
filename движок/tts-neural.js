// Озвучка всей серии нейро-голосом Microsoft одним запросом + тайминги слов.
// Запуск: node tts-neural.js [голос] [скорость] [высота]
// Пример: node tts-neural.js en-US-AndrewMultilingualNeural +22% -4Hz
const { synthRetry } = require('./edge-voice');
const { save, clean, loadScenes } = require('./align');

const VOICE = process.argv[2] || 'en-US-AndrewMultilingualNeural';
const RATE = process.argv[3] || '+22%';
const PITCH = process.argv[4] || '-4Hz';
const scenes = loadScenes();

(async () => {
  const text = scenes.map(s => clean(s.say)).join(' ');
  console.log(`Голос ${VOICE}, скорость ${RATE}, высота ${PITCH}, символов ${text.length}`);
  const { mp3, words } = await synthRetry(text, { voice: VOICE, rate: RATE, pitch: PITCH, timeout: 120000, log: m => console.log('  ' + m) }, 40);
  save(scenes, words, mp3, { voice: VOICE, rate: RATE, pitch: PITCH });
})().catch(e => { console.error('Ошибка:', e.message); process.exit(1); });
