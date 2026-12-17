// Локальный сервер для сборки видео. Запуск: node server.js, потом открыть http://localhost:8766
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
const dirs = { engine: __dirname, audio: path.join(root, 'озвучка'), video: path.join(root, 'видео'), sfx: path.join(root, 'звуки') };
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml' };

http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (req.method === 'POST' && u.pathname === '/save') {
    const name = path.basename(u.searchParams.get('name') || 'video.webm');
    const ws = fs.createWriteStream(path.join(dirs.video, name));
    req.pipe(ws);
    ws.on('finish', () => { console.log('saved', name); res.end('ok'); });
    return;
  }
  let file;
  if (u.pathname === '/') file = path.join(dirs.engine, 'render.html');
  else if (u.pathname.startsWith('/audio/')) file = path.join(dirs.audio, path.basename(u.pathname));
  else if (u.pathname.startsWith('/sfx/')) file = path.join(dirs.sfx, path.basename(u.pathname));
  else if (u.pathname.startsWith('/chars/')) file = path.join(root, 'персонажи', path.basename(u.pathname));
  else if (u.pathname === '/lib/mp4-muxer.js') file = path.join(__dirname, 'node_modules', 'mp4-muxer', 'build', 'mp4-muxer.js');
  else file = path.join(dirs.engine, path.basename(u.pathname));
  if (!fs.existsSync(file)) { res.statusCode = 404; return res.end('not found'); }
  res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
  res.setHeader('Cache-Control', 'no-store');
  fs.createReadStream(file).pipe(res);
}).listen(8766, () => console.log('http://localhost:8766'));
