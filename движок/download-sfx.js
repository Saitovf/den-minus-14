// Скачивает звуки с zvukipro.com по списку sfx.json в папку «звуки». Запуск: node download-sfx.js
const fs = require('fs'), path = require('path');
const list = JSON.parse(fs.readFileSync(path.join(__dirname, 'sfx.json'), 'utf8'));
const dir = path.join(__dirname, '..', 'звуки'); fs.mkdirSync(dir, { recursive: true });
(async () => {
  for (const [name, url] of Object.entries(list)) {
    const f = path.join(dir, name + '.mp3');
    if (fs.existsSync(f)) { console.log(name, 'уже есть'); continue; }
    const r = await fetch(url, { headers: { Referer: 'https://zvukipro.com/' } });
    if (!r.ok) { console.log(name, 'ошибка', r.status); continue; }
    const b = Buffer.from(await r.arrayBuffer()); fs.writeFileSync(f, b); console.log(name, Math.round(b.length / 1024) + ' КБ');
  }
})();
