// Мини-клиент нейро-голосов Microsoft Edge (Read Aloud). Отдаёт mp3 и тайминги каждого слова.
const WebSocket = require('ws');
const crypto = require('crypto');
const { hashSecMsGecV2 } = require('msedge-tts/dist/SecMsGec');

const TOKEN = '6A5AA1D4EAFF4E9FB37E23D68491D6F4';
const WSS = 'wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0';
let clockOffset = 0;

async function gec() {
  const ticks = Math.floor((Date.now() + clockOffset) / 1000) + 11644473600;
  return hashSecMsGecV2(`${(ticks - ticks % 300) * 10000000}${TOKEN}`);
}
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

async function synth(text, { voice = 'ru-RU-DmitryNeural', rate = '+0%', pitch = '+0Hz', volume = '+0%', timeout = 60000, log = () => {} } = {}) {
  const url = `${WSS}?TrustedClientToken=${TOKEN}&Sec-MS-GEC=${await gec()}&Sec-MS-GEC-Version=2-143.0.3650.96&ConnectionId=${crypto.randomUUID().replace(/-/g, '')}`;
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url, { headers: { 'User-Agent': UA, Origin: 'chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold', Pragma: 'no-cache', 'Cache-Control': 'no-cache' } });
    const audio = [], words = []; let done = false;
    const timer = setTimeout(() => { ws.terminate(); reject(new Error('таймаут')); }, timeout);
    ws.on('unexpected-response', (req, res) => {
      const d = Date.parse(res.headers.date); if (Number.isFinite(d)) clockOffset = d - Date.now();
      clearTimeout(timer); reject(new Error('HTTP ' + res.statusCode)); req.destroy();
    });
    ws.on('open', () => {      const ts = new Date().toString();
      ws.send(`X-Timestamp:${ts}\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n` +
        JSON.stringify({ context: { synthesis: { audio: { metadataoptions: { sentenceBoundaryEnabled: 'false', wordBoundaryEnabled: 'true' }, outputFormat: 'audio-24khz-96kbitrate-mono-mp3' } } } }));
      const ssml = `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='ru-RU'><voice name='${voice}'><prosody pitch='${pitch}' rate='${rate}' volume='${volume}'>${esc(text)}</prosody></voice></speak>`;
      ws.send(`X-RequestId:${crypto.randomUUID().replace(/-/g, '')}\r\nContent-Type:application/ssml+xml\r\nX-Timestamp:${ts}Z\r\nPath:ssml\r\n\r\n${ssml}`);
    });
    ws.on('message', (data, isBinary) => {
      if (isBinary) {
        const hl = data.readUInt16BE(0), head = data.subarray(2, 2 + hl).toString();
        if (head.includes('Path:audio')) audio.push(data.subarray(2 + hl));
        return;
      }
      const s = data.toString(), body = s.slice(s.indexOf('\r\n\r\n') + 4);      if (s.includes('Path:audio.metadata')) {
        try { for (const m of JSON.parse(body).Metadata || []) if (m.Type === 'WordBoundary') words.push({ t: m.Data.Offset / 1e7, d: m.Data.Duration / 1e7, w: m.Data.text.Text }); } catch (e) { }
      } else if (s.includes('Path:turn.end')) { done = true; clearTimeout(timer); ws.close(); resolve({ mp3: Buffer.concat(audio), words }); }
    });
    ws.on('close', (code, reason) => { if (!done) { clearTimeout(timer); log(`закрыто ${code} ${reason}`); reject(new Error(`соединение закрыто ${code} ${reason || ''}`)); } });
    ws.on('error', e => { clearTimeout(timer); reject(e); });
  });
}

async function synthRetry(text, opts = {}, tries = 25) {
  let last;
  for (let i = 1; i <= tries; i++) {
    try { return await synth(text, opts); }
    catch (e) { last = e; (opts.log || (() => {}))(`попытка ${i}: ${e.message}`); await new Promise(r => setTimeout(r, 800 + i * 300)); }
  }
  throw last;
}
module.exports = { synth, synthRetry };
