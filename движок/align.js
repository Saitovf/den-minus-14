// Сопоставление слов, которые реально прозвучали, со словами сценария.
// Лишние слова (повторы, глюки синтеза) отбрасываются, сцена получает время своего первого слова.
const fs = require('fs'), path = require('path');

const letters = s => s.toLowerCase().replace(/ё/g, 'е').replace(/[^\p{L}\p{N}]/gu, '');
const clean = s => s.replace(/[*#]/g, '');

function scriptTokens(scenes) {
  const tokens = [];
  scenes.forEach(s => {
    let color = null;
    for (const part of s.say.split(/([*#])/)) {
      if (part === '*' || part === '#') { const c = part === '*' ? 'red' : 'yellow'; color = color === c ? null : c; continue; }
      for (const w of part.match(/[\p{L}\p{N}-]+/gu) || []) if (letters(w)) tokens.push({ scene: s.id, color, l: letters(w) });
    }
  });
  return tokens;
}

// words: [{t, d, w}] — тайминги от синтезатора
function align(scenes, words) {
  const tk = scriptTokens(scenes), sp = words.map(w => letters(w.w));
  const n = sp.length, m = tk.length;
  // наибольшая общая подпоследовательность
  const L = Array.from({ length: n + 1 }, () => new Int16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
    L[i][j] = sp[i] && sp[i] === tk[j].l ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = []; let i = 0, j = 0;
  while (i < n && j < m) {
    if (sp[i] && sp[i] === tk[j].l) { out.push({ ...words[i], scene: tk[j].scene, color: tk[j].color }); i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++;
  }
  const skipped = n - out.length;
  const sc = scenes.map(s => { const f = out.find(w => w.scene === s.id); const ws = out.filter(w => w.scene === s.id); const last = ws[ws.length - 1];
    return { id: s.id, first: f ? f.t : null, lastEnd: last ? last.t + last.d : null }; });
  return { words: out, scenes: sc, skipped, missing: m - out.length };
}

// номер серии: переменная окружения EP (1 по умолчанию)
const EP = +(process.env.EP || 1);
const sfx = EP > 1 ? '-' + EP : '';

function save(scenes, words, audio, meta, part = '', ext = 'mp3') {
  const outDir = path.join(__dirname, '..', 'озвучка');
  const r = align(scenes, words);
  fs.writeFileSync(path.join(outDir, `voice${sfx}${part}.${ext}`), audio);
  fs.writeFileSync(path.join(outDir, `timings${sfx}${part}.json`), JSON.stringify({ ...meta, scenes: r.scenes, words: r.words }, null, 1));
  console.log(`Серия ${EP}: озвучка/voice${sfx}${part}.${ext}`);
  console.log(`Готово: ${(audio.length / 1024).toFixed(0)} КБ, слов ${r.words.length}, лишних (выкинуто) ${r.skipped}, не найдено ${r.missing}, сцен без слов: ${r.scenes.filter(s => s.first === null).map(s => s.id).join(',') || 'нет'}`);
}

const loadScenes = () => {
  const j = JSON.parse(fs.readFileSync(path.join(__dirname, EP > 1 ? `scenes-${EP}.json` : 'scenes.json'), 'utf8'));
  return Array.isArray(j) ? j : j.scenes;
};
module.exports = { align, save, clean, loadScenes };
