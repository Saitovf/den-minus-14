// Звуки из Openverse (api.openverse.org): миллионы записей под открытыми лицензиями (Freesound, Jamendo, Wikimedia…).
// Ищем только то, что можно использовать с монетизацией (license_type=commercial): CC0, CC BY, CC BY-SA.
//
//   node openverse.js search "tin cans rattle" [сколько, по умолчанию 10] [макс. секунд, по умолчанию 20]
//   node openverse.js get <id из поиска> <имя_звука>     → звуки/<имя>.mp3 + запись в sfx.json + титры
//
// Титры для описания ролика копятся в звуки/CREDITS-openverse.md (для CC BY автор указывается обязательно).
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const API = 'https://api.openverse.org/v1/audio/';
const ROOT = path.join(__dirname, '..'), SFX_DIR = path.join(ROOT, 'звуки');
const CRED_JSON = path.join(SFX_DIR, 'openverse-credits.json'), CRED_MD = path.join(SFX_DIR, 'CREDITS-openverse.md');
const UA = { 'User-Agent': 'den-minus-14-sfx/1.0' };
const sec = ms => (ms ? (ms / 1000).toFixed(1) + ' с' : '?');

async function api(url) {
  const r = await fetch(url, { headers: UA });
  if (!r.ok) throw new Error(`Openverse: HTTP ${r.status} ${(await r.text()).slice(0, 200)}`);
  return r.json();
}

async function search(q, n = 10, maxSec = 20) {
  const u = `${API}?q=${encodeURIComponent(q)}&license_type=commercial&page_size=${Math.min(50, n * 3)}`;
  const j = await api(u);
  const list = j.results.filter(r => !r.duration || r.duration <= maxSec * 1000).slice(0, n);
  console.log(`Найдено всего ${j.result_count}, показываю ${list.length} (до ${maxSec} с, можно с монетизацией):\n`);
  for (const r of list) console.log(`${r.id}\n   «${r.title}» · ${sec(r.duration)} · ${r.license.toUpperCase()} ${r.license_version || ''} · ${r.creator || '?'} · ${r.source}\n   слушать: ${r.url}\n`);
}

async function get(id, name) {
  if (!/^[a-z0-9_]+$/.test(name || '')) throw new Error('имя звука — латиница, цифры и _, например cans_rattle');
  const r = await api(`${API}${encodeURIComponent(id)}/`);
  if (!['cc0', 'by', 'by-sa', 'pdm'].includes(r.license)) throw new Error(`лицензия ${r.license} не подходит для монетизации`);
  const res = await fetch(r.url, { headers: UA }); if (!res.ok) throw new Error('не скачался: HTTP ' + res.status);
  const tmp = path.join(SFX_DIR, `_ov_${name}.${r.filetype || 'bin'}`), out = path.join(SFX_DIR, `${name}.mp3`);
  fs.writeFileSync(tmp, Buffer.from(await res.arrayBuffer()));
  // всё приводим к mp3 44.1 кГц: так звук одинаково грузится в main.js
  const f = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmp, '-ac', '2', '-ar', '44100', '-codec:a', 'libmp3lame', '-b:a', '160k', out], { stdio: 'inherit' });
  fs.rmSync(tmp, { force: true }); if (f.status !== 0) throw new Error('ffmpeg не смог перекодировать');
  // sfx.json: имя → адрес (download-sfx.js сможет скачать заново)
  const sj = path.join(__dirname, 'sfx.json'), list = JSON.parse(fs.readFileSync(sj, 'utf8'));
  list[name] = r.url; fs.writeFileSync(sj, JSON.stringify(list, null, 4));
  // титры
  const cred = fs.existsSync(CRED_JSON) ? JSON.parse(fs.readFileSync(CRED_JSON, 'utf8')) : {};
  cred[name] = { id: r.id, title: r.title, creator: r.creator, license: r.license, version: r.license_version, license_url: r.license_url, page: r.foreign_landing_url, source: r.source };
  fs.writeFileSync(CRED_JSON, JSON.stringify(cred, null, 1));
  const lines = Object.values(cred).filter(c => c.license !== 'cc0' && c.license !== 'pdm')
    .map(c => `"${c.title}" by ${c.creator} (${c.page}), CC ${c.license.toUpperCase()} ${c.version}`);
  fs.writeFileSync(CRED_MD, `# Звуки из Openverse — строки для описания ролика\n\nCC0 указывать не обязательно. Для CC BY / BY-SA добавь в описание:\n\n${lines.map(l => '- ' + l).join('\n') || '(пока только CC0)'}\n`);
  console.log(`Готово: звуки/${name}.mp3 — «${r.title}», ${r.license.toUpperCase()} ${r.license_version || ''}, автор ${r.creator}`);
  console.log(r.license === 'cc0' ? 'CC0: автора можно не указывать.' : 'CC BY: строка для описания добавлена в звуки/CREDITS-openverse.md');
}

const [cmd, a, b, c] = process.argv.slice(2);
(cmd === 'search' ? search(a, +b || 10, +c || 20) : cmd === 'get' ? get(a, b) : Promise.reject(new Error('команды: search "запрос" | get <id> <имя>')))
  .catch(e => { console.error('Ошибка: ' + e.message); process.exit(1); });
