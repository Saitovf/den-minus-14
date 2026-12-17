// Таймлайн по таймингам нейро-голоса, субтитры по словам, обработка голоса, эффекты и запись.
const cv = document.getElementById('c'); cv.width = W; cv.height = H; g = cv.getContext('2d');
const $ = id => document.getElementById(id);
const status = m => { $('status').textContent = m; };
let SC = [], WORDS = [], TOTAL = 0, actx, VOICE; const SFX = {};
const LEAD = 0.08; // запас перед первым словом сцены
// номер серии: ?ep=2. Серия 1 — scenes.json, остальные — scenes-N.json
const EP = +(new URLSearchParams(location.search).get('ep') || 1), SUF = EP > 1 ? '-' + EP : '';
let CFG = { ep: 1, title: 'СЕРИЯ 1', timerStart: [14, 6, 12], timerFrom: 5, impact: { 1: 0.35, 5: 0.1, 6: 0.15, 21: 0.6 } };

// Ускорение речи без изменения высоты тона (WSOLA): rate 1.25 = на 25% быстрее, голос тот же
function timeStretch(buf, rate) {
  if (!rate || rate === 1) return buf;
  const sr = buf.sampleRate, x = buf.getChannelData(0), N = Math.round(sr * 0.04) & ~1, Hs = N / 2, delta = Math.round(Hs * 0.5);
  const outLen = Math.floor(x.length / rate), y = new Float32Array(outLen + N), wsum = new Float32Array(outLen + N), win = new Float32Array(N);
  for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N);
  let expected = 0;
  for (let k = 0; k * Hs < outLen; k++) {
    const target = Math.round(k * Hs * rate); let pos = target;
    if (k > 0) {
      let best = -Infinity; const lo = Math.max(0, target - delta), hi = Math.min(x.length - N - 1, target + delta);
      for (let p = lo; p <= hi; p += 2) { let c = 0; for (let i = 0; i < N; i += 4) c += x[p + i] * x[expected + i]; if (c > best) { best = c; pos = p; } }
    }
    if (pos + N >= x.length) break;
    const o = k * Hs;
    for (let i = 0; i < N; i++) { y[o + i] += x[pos + i] * win[i]; wsum[o + i] += win[i]; }
    expected = Math.min(x.length - N - 1, pos + Hs);
  }
  const out = actx.createBuffer(1, outLen, sr), d = out.getChannelData(0);
  for (let i = 0; i < outLen; i++) d[i] = wsum[i] > 1e-3 ? y[i] / wsum[i] : 0;
  return out;
}

async function load() {  const raw = await (await fetch(`scenes${SUF}.json`)).json();
  const list = Array.isArray(raw) ? raw : raw.scenes; if (!Array.isArray(raw)) CFG = { ...CFG, ...raw };
  window.END_CFG = CFG.end; document.title = 'ДЕНЬ МИНУС 14 — ' + CFG.title;
  const tm = await (await fetch(`/audio/timings${SUF}.json`)).json();
  actx = new AudioContext();
  VOICE = await actx.decodeAudioData(await (await fetch(`/audio/voice${SUF}.${CFG.voiceExt || 'mp3'}`)).arrayBuffer());
  // ускорение серии (поле "speed" в scenes-N.json): речь сжимается без смены тона, тайминги слов — пропорционально
  const SPEED = CFG.speed || 1;
  if (SPEED !== 1) { VOICE = timeStretch(VOICE, SPEED); tm.words.forEach(w => { w.t /= SPEED; w.d /= SPEED; }); }
  // модельки персонажей
  { const faces = ['calm', 'determined', 'sad', 'scared', 'gasp', 'smile'], jobs = [];
    for (const n of ['amir', 'tahmina', 'palych']) for (const f of faces) for (const e of 'oc') for (const m of 'co') {
      const key = `${n}_${f}_${e}${m}`, im = new Image(); im.src = `/chars/${key}.svg`; jobs.push(im.decode().then(() => { CHAR_IMG[key] = im; }).catch(() => {})); }
    await Promise.all(jobs); }
  // звуки с zvukipro.com: начало (первый громкий момент) и пик для выравнивания громкости
  const sfxList = await (await fetch('sfx.json')).json();
  for (const name of Object.keys(sfxList)) {
    try {
      const b = await actx.decodeAudioData(await (await fetch(`/sfx/${name}.mp3`)).arrayBuffer());
      const d = b.getChannelData(0); let peak = 0; for (let i = 0; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i]));
      let on = 0; while (on < d.length && Math.abs(d[on]) < peak * 0.08) on++;
      SFX[name] = { buf: b, peak: peak || 1, onset: on / b.sampleRate };
    } catch (e) { console.warn('нет звука', name); }
  }
  // источники голоса: основной (рассказчик) и реплики других персонажей (поле "voice" у сцены)
  const mkSrc = buf => { const d = buf.getChannelData(0), hop = Math.floor(buf.sampleRate / 100), env = new Float32Array(Math.ceil(d.length / hop));
    for (let i = 0; i < env.length; i++) { let e = 0; for (let j = i * hop; j < Math.min(d.length, (i + 1) * hop); j++) e += d[j] * d[j]; env[i] = Math.sqrt(e / hop); }
    const srt = [...env].sort((a, b) => a - b); return { buf, env, norm: srt[Math.floor(srt.length * 0.95)] || 1 }; };
  const MAIN = mkSrc(VOICE);
  // Голос режется на куски по фразам; длинные паузы внутри сцены сжимаются до MAXGAP
  const MAXGAP = 0.22 / SPEED, TAIL = 0.14 / SPEED;
  let T = 0.25; WORDS = [];
  for (const s of list) {
    s.altVoice = typeof s.voice === 'string' ? s.voice : null;
    s.chunks = [];
    if (s.altVoice) {
      // реплика персонажа целиком (вместе со смехом/вдохом до первого слова)
      const atm = await (await fetch(`/audio/timings${SUF}-sc${s.id}.json`)).json();
      const ab = timeStretch(await actx.decodeAudioData(await (await fetch(`/audio/voice${SUF}-sc${s.id}.mp3`)).arrayBuffer()), SPEED);
      atm.words.forEach(w => { w.t /= SPEED; w.d /= SPEED; });
      s.src = mkSrc(ab);
      s.chunks.push({ a0: 0, a1: ab.duration, words: atm.words.filter(w => w.scene === s.id) });
    } else {
      s.src = MAIN;
      // границы кусков режем посередине паузы между словами (в том числе на стыке сцен),
      // иначе хвост одного куска захватывает начало следующего слова и оно звучит дважды
      const all = tm.words, idx = new Map(all.map((w, i) => [w, i]));
      const cutBefore = w => { const i = idx.get(w), p = all[i - 1]; if (!p) return Math.max(0, w.t - LEAD); const pe = p.t + p.d; return Math.max(w.t - LEAD, (pe + w.t) / 2); };
      const cutAfter = w => { const i = idx.get(w), n = all[i + 1]; if (!n) return Math.min(VOICE.duration, w.t + w.d + TAIL); return Math.min(w.t + w.d + TAIL, (w.t + w.d + n.t) / 2); };
      const ws = all.filter(w => w.scene === s.id).slice(s.from || 0); let cur = null; // from: пропустить первые N слов сцены (сокращение без новой озвучки)
      ws.forEach((w, k) => {
        const prevEnd = k ? ws[k - 1].t + ws[k - 1].d : -1;
        if (!cur || w.t - prevEnd > MAXGAP + TAIL) { cur = { a0: cutBefore(w), words: [] }; s.chunks.push(cur); }
        cur.words.push(w); cur.a1 = cutAfter(w);
      });
    }
    let off = 0;
    s.chunks.forEach((c, k) => { if (k) off += MAXGAP; c.off = off; c.words.forEach(w => WORDS.push({ ...w, T: T + off + (w.t - c.a0), sc: s.id })); off += c.a1 - c.a0; });
    s.pad = (s.pad || 0) / SPEED; s.voice = off; s.start = T; s.dur = s.voice + s.pad; T += s.dur;
  }
  // тизер следующей серии после финальной заставки
  TZ = CFG.teaser || (typeof TEASERS !== 'undefined' && TEASERS[EP]) || null;
  if (TZ) {
    const last = list[list.length - 1], cut = Math.max(0, (last.pad || 0) - 2.2); last.pad -= cut; last.dur -= cut; T -= cut;
    list.push({ id: 999, draw: 'teaser', chunks: [], voice: 0, pad: 0, start: T, dur: teaserDuration(TZ) }); T += teaserDuration(TZ);
  }
  TOTAL = T;
  // группы слов для субтитров: до 3 слов, новая группа после паузы
  let grp = 0, n = 0, prev = null;
  WORDS.forEach(w => { if (!prev || prev.sc !== w.sc || n >= 3 || w.T - (prev.T + prev.d) > 0.28) { grp++; n = 0; } w.grp = grp; n++; prev = w; });
  ENV = true;
  SC = list; $('scrub').max = TOTAL.toFixed(2);
  status(`Готово. ${TOTAL.toFixed(1)} с, ${SC.length} сцен, голос ${tm.voice} ${tm.rate} ${tm.pitch}, скорость ×${SPEED}`);
  drawFrame(0.6);
}

// ---------- кадр ----------
const sceneAt = T => SC.find(s => T < s.start + s.dur) || SC[SC.length - 1];
let ENV = null, ENV_NORM = 1, TZ = null;
// громкость голоса в момент T таймлайна (0..1)
function voiceLevel(T) {
  if (!ENV) return 0; const s = sceneAt(T);
  for (const c of s.chunks || []) { const st = s.start + c.off, len = c.a1 - c.a0;
    if (T >= st && T < st + len) { const E = s.src.env, i = Math.floor((c.a0 + T - st) * 100); const v = ((E[i - 1] || 0) + (E[i] || 0) + (E[i + 1] || 0)) / 3; return clamp(v / s.src.norm); } }
  return 0;
}
function drawFrame(T) {
  const s = sceneAt(T), lt = Math.max(0, T - s.start), p = lt / s.dur;
  window.CUR_T = T;
  if (s.draw === 'teaser') { drawTeaser(lt, TZ); grain(T, 0.06); vignette(0.6); txt('@den_minus_14', 22, 40, '600 22px Segoe UI, Arial', 'rgba(255,255,255,.55)', 'left'); return; }
  g.save();
  // встряска камеры: сцена -> момент удара
  const IMPACT = CFG.impact;
  if (IMPACT[s.id] !== undefined) { const k = lt - IMPACT[s.id]; if (k > 0 && k < 0.45) { const a = (1 - k / 0.45) * 18; g.translate((Math.random() - 0.5) * a, (Math.random() - 0.5) * a); } }
  // переход: у каждой новой картинки свой (шторка, круг, приближение, вспышка)
  const idx = SC.indexOf(s), prev = SC[idx - 1];
  const tr = idx > 0 && (!prev || prev.draw !== s.draw) ? transitionOf(s, idx) : null;
  // наезд камеры
  const z = (1 + 0.06 * ease(p)) * (tr ? transZoom(tr, lt) : 1), dir = s.id % 2 ? 1 : -1;
  g.translate(W / 2 + dir * 12 * p, H / 2); g.scale(z, z); g.translate(-W / 2, -H / 2);
  if (s.draw === 'desk') drawDesk(T, s.id, lt); else DRAW[s.draw](lt, s.dur, s.voice + 0.2);
  g.restore();
  // атмосфера: цвет, лучи, туман, частицы, блики
  const vig = atmosphere(T, s, lt, p);
  if (s.fb) flashback(T, lt);
  grain(T, s.fb ? 0.09 : 0.03);
  vignette(s.fb ? 0.8 : vig);
  if (tr) transOverlay(tr, lt);
  if (s.id >= CFG.timerFrom && !s.draw.startsWith('end')) timer(T, s, lt);
  subtitles(T, s);
  txt('@den_minus_14', 22, 40, '600 22px Segoe UI, Arial', 'rgba(255,255,255,.55)', 'left');
  // хук-плашка в самом начале
  if (s.id === 1 && lt < 2.2) hookBadge(lt);
}
function hookBadge(lt) {
  const k = ease(lt / 0.25) * (1 - ease((lt - 1.9) / 0.3));
  g.save(); g.globalAlpha = k; g.translate(360, CFG.clock ? 1130 : 260); g.rotate(-0.04); g.scale(0.9 + 0.1 * k, 0.9 + 0.1 * k);
  rr(-260, -50, 520, 100, 14, '#e2362b'); txt('ИСТОРИЯ ВЫЖИВАНИЯ · ' + CFG.title, 0, 2, '900 30px Arial Black, Arial', '#fff');
  g.restore();
}
function flashback(T, lt) {
  g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#c98a84'; g.fillRect(0, 0, W, H); g.restore();
  g.fillStyle = 'rgba(120,10,10,.12)'; g.fillRect(0, 0, W, H);
  // глитч: цветной сдвиг вспышками
  const gl = Math.sin(T * 13) > 0.93 || lt < 0.12;
  if (gl) { g.save(); g.globalAlpha = 0.35; g.globalCompositeOperation = 'screen'; g.drawImage(cv, 8, 0); g.drawImage(cv, -8, 0); g.restore();
    for (let i = 0; i < 4; i++) { const y = Math.random() * H, h = 10 + Math.random() * 40; g.drawImage(cv, 0, y, W, h, (Math.random() - 0.5) * 50, y, W, h); } }
  // киношные полосы
  rect(0, 0, W, 64, '#000'); rect(0, H - 64, W, 64, '#000');
  if (Math.floor(T * 2) % 2) circ(36, 100, 9, '#ff3b30');
  txt('ПРОШЛАЯ ЖИЗНЬ', 54, 101, '800 24px Segoe UI, Arial', 'rgba(255,255,255,.85)', 'left');
}
// плёночное зерно: 6 заранее нарисованных текстур, на кадр — одна отрисовка
const GRAIN_TEX = [];
function grain(T, a) {
  if (!GRAIN_TEX.length) for (let k = 0; k < 6; k++) { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), r = rng(1000 + k);
    for (let i = 0; i < 900; i++) { x.fillStyle = r() < 0.5 ? '#fff' : '#000'; x.fillRect(r() * W, r() * H, 2, 2); } GRAIN_TEX.push(c); }
  g.save(); g.globalAlpha = a; g.drawImage(GRAIN_TEX[Math.floor(T * 30) % 6], 0, 0); g.restore();
}
function vignette(a) { const gr = g.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${a})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
function timer(T, s, lt) {
  const tf = CFG.timerFrom, s5 = SC.find(x => x.id === tf).start;
  let str;
  if (CFG.clock) { // сезон 2: счётчик дней выживания, время идёт вперёд
    // "at": {"12": [7,40,0]} — с этой сцены часы прыгают на новое время суток (утро, вечер)
    let base = CFG.clock.start, from = s5;
    for (const [id, hms] of Object.entries(CFG.clock.at || {})) { const sc = SC.find(x => x.id === +id); if (sc && s.id >= +id && sc.start >= from) { base = hms; from = sc.start; } }
    const up = base[0] * 3600 + base[1] * 60 + base[2] + Math.max(0, T - from), p2 = v => String(Math.floor(v)).padStart(2, '0');
    str = `ДЕНЬ ${CFG.clock.day} · ${p2(up / 3600 % 24)}:${p2(up % 3600 / 60)}:${p2(up % 60)}`;
  } else {
    const [D0, H0, M0] = CFG.timerStart, left = D0 * 86400 + H0 * 3600 + M0 * 60 - (T - s5);
    const d = Math.floor(left / 86400), h = Math.floor(left % 86400 / 3600), m = Math.floor(left % 3600 / 60), sec = Math.floor(left % 60);
    str = `${d} Д ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  }
  // в сцене 5 таймер сначала огромный по центру, потом улетает в угол
  let k = 1; if (s.id === tf) k = ease((lt - Math.max(1.2, s.dur - 0.7)) / 0.6);
  const cx = lerp(360, 565, k), cy = lerp(300, 116, k), sc = lerp(2.1, 1, k);
  g.save(); g.translate(cx, cy); g.scale(sc, sc);
  if (s.id === tf && k < 1) glow(0, 0, 260, `rgba(255,40,40,${0.35 * (1 - k)})`);
  rr(-135, -46, 270, 92, 16, 'rgba(10,10,14,.78)'); g.strokeStyle = 'rgba(255,70,70,.85)'; g.lineWidth = 2; g.beginPath(); g.roundRect(-135, -46, 270, 92, 16); g.stroke();
  txt(CFG.clock ? 'ДЕНЬ ВЫЖИВАНИЯ' : 'ДО ЗАРАЖЕНИЯ', 0, -20, '700 19px Segoe UI, Arial', '#ff9a9a');
  txt(str, 0, 19, CFG.clock ? '800 27px Consolas, monospace' : '800 34px Consolas, monospace', '#fff');
  g.restore();
}
// субтитры по словам: группа до 3 слов, текущее слово подпрыгивает
function subtitles(T, s) {
  const cur = WORDS.filter(w => w.sc === s.id && w.T <= T + 0.02).pop();
  if (!cur || T > cur.T + cur.d + 0.6) return;
  const grp = WORDS.filter(w => w.grp === cur.grp);
  const font = '900 60px Arial Black, Arial'; g.font = font;
  const words = grp.map(w => w.w.toUpperCase());
  const widths = words.map(w => g.measureText(w).width + 30); // пробел шире обводки (13 px), иначе слова слипаются
  let total = widths.reduce((a, b) => a + b, 0); const scale = Math.min(1, 660 / total);
  const firstT = grp[0].T, inK = ease((T - firstT) / 0.12);
  g.save(); g.translate(W / 2, 960); g.scale(scale * (0.9 + 0.1 * inK), scale * (0.9 + 0.1 * inK)); g.globalAlpha = inK;
  g.textBaseline = 'middle'; g.textAlign = 'left'; g.lineJoin = 'round';
  let x = -total / 2;
  grp.forEach((w, i) => {
    const active = w === cur, said = w.T <= T + 0.02;
    const col = w.color === 'red' ? '#ff4a3d' : w.color === 'yellow' ? '#ffd43b' : (active ? '#7cf2ff' : '#ffffff');
    const pop = active ? 1 + 0.07 * (1 - ease((T - w.T) / 0.18)) : 1;
    g.save(); g.translate(x + widths[i] / 2, 0); g.scale(pop, pop);
    g.font = font; g.strokeStyle = '#000'; g.lineWidth = 13; g.strokeText(words[i], -widths[i] / 2, 0);
    g.fillStyle = col; g.fillText(words[i], -widths[i] / 2, 0);
    g.restore(); x += widths[i];
  });
  g.restore();
}

// ---------- звук ----------
function impulse(A, sec, decay) {
  const len = A.sampleRate * sec, b = A.createBuffer(2, len, A.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay); }
  return b;
}
function buildAudio(t0, out) {
  const A = (out && out.context) || actx, at = s => t0 + s;
  // мастер: компрессор → лимитер → общий уровень (без перегруза)
  const master = A.createDynamicsCompressor(); master.threshold.value = -14; master.ratio.value = 3; master.attack.value = 0.003; master.release.value = 0.2;
  const lim = A.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.1;
  const outG = A.createGain(); outG.gain.value = 0.85;
  master.connect(lim).connect(outG).connect(out);
  // --- цепочка голоса: срез низа, тело, присутствие, компрессия, лёгкий зал
  const hp = A.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 75;
  const body = A.createBiquadFilter(); body.type = 'lowshelf'; body.frequency.value = 170; body.gain.value = 4;
  const mud = A.createBiquadFilter(); mud.type = 'peaking'; mud.frequency.value = 400; mud.Q.value = 1; mud.gain.value = -2;
  const pres = A.createBiquadFilter(); pres.type = 'peaking'; pres.frequency.value = 3200; pres.Q.value = 0.8; pres.gain.value = 3;
  const comp = A.createDynamicsCompressor(); comp.threshold.value = -22; comp.ratio.value = 4; comp.attack.value = 0.005; comp.release.value = 0.15;
  const vGain = A.createGain(); vGain.gain.value = 1.3;
  hp.connect(body).connect(mud).connect(pres).connect(comp).connect(vGain).connect(master);
  const rev = A.createConvolver(); rev.buffer = impulse(A, 1.6, 3); const revG = A.createGain(); revG.gain.value = 0.06;
  comp.connect(revG).connect(rev).connect(master);
  SC.forEach(s => {
    s.chunks.forEach(c => {
      const st = s.start + c.off, len = c.a1 - c.a0;
      const src = A.createBufferSource(); src.buffer = s.src.buf;
      const env = A.createGain(); env.gain.setValueAtTime(0, at(st)); env.gain.linearRampToValueAtTime(1, at(st + 0.02));
      env.gain.setValueAtTime(1, at(st + len - 0.05)); env.gain.linearRampToValueAtTime(0, at(st + len));
      src.connect(env).connect(hp); src.start(at(st), c.a0, len);
    });
    // во флешбеках больше зала
    revG.gain.setValueAtTime(s.fb ? 0.22 : 0.06, at(s.start));
  });
  // --- фоновая музыка (Kevin MacLeod — The Pit, CC BY 4.0), тише под голосом
  const S = id => SC.find(s => s.id === id);
  const mus = A.createGain(); mus.gain.value = 0; const musLp = A.createBiquadFilter(); musLp.type = 'lowpass'; musLp.frequency.value = 6000; musLp.connect(mus).connect(master);
  if (SFX.music) {
    const src = A.createBufferSource(); src.buffer = SFX.music.buf; src.loop = true; src.connect(musLp);
    src.start(at(0), 20); src.stop(at(TOTAL + 1));
    const base = 0.55 / SFX.music.peak;
    mus.gain.setValueAtTime(0, at(0)); mus.gain.linearRampToValueAtTime(base * 0.35, at(1.0));
    // приглушаем музыку под каждым куском голоса
    SC.forEach(s => s.chunks.forEach(c => { const st = s.start + c.off, en = st + (c.a1 - c.a0);
      mus.gain.setTargetAtTime(base * (s.fb ? 0.22 : 0.16), at(st - 0.05), 0.08); mus.gain.setTargetAtTime(base * (s.fb ? 0.4 : 0.32), at(en), 0.25); }));
    // тихие моменты (фото / погреб), в финале громче
    const quiet = EP === 1 ? [18, 19] : EP === 3 ? [16, 17] : EP === 4 ? [15, 16] : EP === 5 ? [16, 17] : EP === 6 ? [16, 17] : EP === 7 ? [13, 15] : EP === 8 ? [9, 13] : EP === 9 ? [14, 16] : EP === 10 ? [5, 7] : EP === 11 ? [5, 6] : EP === 12 ? [3, 4] : EP === 13 ? [5, 9] : EP === 14 ? [6, 9] : [17, 18];
    mus.gain.setTargetAtTime(base * 0.06, at(S(quiet[0]).start), 0.2); mus.gain.setTargetAtTime(base * 0.3, at(S(quiet[1]).start + 0.8), 0.3);
    if (EP === 14) { const r = S(13).start + S(13).dur * 0.65; mus.gain.setTargetAtTime(base * 0.04, at(r - 0.1), 0.05); mus.gain.setTargetAtTime(base * 0.3, at(r + 1.8), 0.3); } // банки звенят в тишине
    const last = SC[SC.length - 1];
    mus.gain.setTargetAtTime(base * 0.55, at(last.start + last.voice), 0.3); mus.gain.setTargetAtTime(0, at(TOTAL - 0.4), 0.15);
  }
  // --- синтез (резерв и мелочи)
  const noiseBuf = A.createBuffer(1, A.sampleRate * 2, A.sampleRate); const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const noise = (time, dur, vol, type, f1, f2) => { const src = A.createBufferSource(); src.buffer = noiseBuf; src.loop = true; const f = A.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(f1, at(time)); if (f2) f.frequency.exponentialRampToValueAtTime(f2, at(time + dur)); const gn = A.createGain(); gn.gain.setValueAtTime(0.0001, at(time)); gn.gain.exponentialRampToValueAtTime(vol, at(time + Math.min(0.05, dur / 3))); gn.gain.exponentialRampToValueAtTime(0.0001, at(time + dur)); src.connect(f).connect(gn).connect(master); src.start(at(time)); src.stop(at(time + dur + 0.05)); };
  const tone = (time, f, dur, vol, type = 'sine', f2) => { const o = A.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, at(time)); if (f2) o.frequency.exponentialRampToValueAtTime(f2, at(time + dur)); const gn = A.createGain(); gn.gain.setValueAtTime(0.0001, at(time)); gn.gain.exponentialRampToValueAtTime(vol, at(time + 0.01)); gn.gain.exponentialRampToValueAtTime(0.0001, at(time + dur)); o.connect(gn).connect(master); o.start(at(time)); o.stop(at(time + dur + 0.05)); };
  // --- звуки с zvukipro.com: play(имя, когда, громкость, длительность, сдвиг от начала звука)
  const play = (name, time, vol, dur, from = 0, rate = 1) => {
    const x = SFX[name]; if (!x || time < -0.5) return;
    const src = A.createBufferSource(); src.buffer = x.buf; src.playbackRate.value = rate;
    const gn = A.createGain(), v = vol * 0.9 / x.peak, off = x.onset + from, len = Math.min(dur || 99, x.buf.duration - off);
    gn.gain.setValueAtTime(v, at(time)); gn.gain.setValueAtTime(v, at(time + Math.max(0.05, len - 0.25))); gn.gain.linearRampToValueAtTime(0, at(time + len));
    src.connect(gn).connect(master); src.start(at(Math.max(0, time)), off, len + 0.05);
  };
  // переходы: «вжух» перед каждой сменой картинки
  const wh = ['whoosh1', 'whoosh2', 'whoosh3']; let wi = 0;
  SC.forEach((s, i) => { if (i && s.draw !== SC[i - 1].draw) play(wh[wi++ % 3], s.start - 0.2, 0.28, 0.9); });
  // тизер: нарастающий гул, удар и глитч на каждом кадре, финальный удар
  const tzs = SC.find(s => s.draw === 'teaser');
  if (tzs) { tone(tzs.start, 80, TEASER_INTRO + 0.2, 0.15, 'sawtooth', 400); play('glitch1', tzs.start, 0.3, 0.5);
    tzs.dur && TZ.shots.forEach((_, i) => { const at2 = tzs.start + TEASER_INTRO + i * TEASER_SHOT; play('hit_small', at2, 0.55, 0.9); play('glitch2', at2, 0.3, 0.3); });
    play('hit_big', tzs.start + TEASER_INTRO + TZ.shots.length * TEASER_SHOT, 0.8, 1.2); }
  if (EP === 2) return cues2(S, play, tone, noise);
  if (EP === 3) return cues3(S, play, tone, noise);
  if (EP === 4) return cues4(S, play, tone, noise);
  if (EP === 5) return cues5(S, play, tone, noise);
  if (EP === 6) return cues6(S, play, tone, noise);
  if (EP === 7) return cues7(S, play, tone, noise);
  if (EP === 8) return cues8(S, play, tone, noise);
  if (EP === 9) return cues9(S, play, tone, noise);
  if (EP === 10) return cues10(S, play, tone, noise);
  if (EP === 11) return cues11(S, play, tone, noise);
  if (EP === 12) return cues12(S, play, tone, noise);
  if (EP === 13) return cues13(S, play, tone, noise);
  if (EP === 14) return cues14(S, play, tone, noise);
  // 1: удар в стекло — трейлерный удар, стук по стеклу, крик зомби, сердце
  play('hit_big', S(1).start + 0.35, 0.85, 3); play('glass_knock', S(1).start + 0.3, 0.6, 0.8); noise(S(1).start + 0.35, 0.7, 0.3, 'highpass', 3000);
  play('zombie_scream', S(1).start + 0.45, 0.4, 1.6); play('heartbeat', S(1).start + 1.0, 0.55, S(2).start - S(1).start);
  // 2: сирена, паника, толпа зомби
  play('siren', S(2).start - 0.1, 0.22, S(2).dur + 0.4); play('crowd_panic', S(2).start, 0.28, S(2).dur + 0.2); play('zombie_crowd', S(2).start, 0.22, S(2).dur + 0.3);
  // 3: перемотка VHS, глитч, вдох
  const sp = Math.max(1.6, S(3).dur * 0.55);
  play('rewind', S(3).start, 0.45, sp); play('glitch1', S(3).start, 0.25, 0.5); play('glitch2', S(3).start + sp - 0.3, 0.3, 0.4);
  noise(S(3).start + sp + 0.05, 0.6, 0.12, 'bandpass', 1200);
  // 4: будильник
  for (let i = 0; i < 4; i++) tone(S(4).start + 0.5 + i * 0.18, 1760, 0.1, 0.05, 'square');
  // 5: удар + тиканье таймера
  play('hit_big', S(5).start + 0.1, 0.75, 3);
  for (let x = S(5).start + 0.6; x < S(6).start; x += 1) tone(x, 2400, 0.03, 0.04);
  play('hit_mid', S(6).start + 0.15, 0.45, 2);
  // флешбеки: глитч на входе
  SC.forEach(s => { if (s.fb && s.id > 2) play('glitch2', s.start, 0.2, 0.35); });
  // 8: паника в магазине
  play('crowd_panic', S(8).start, 0.18, S(8).dur);
  // 9: свет гаснет
  play('power_off', S(9).start + S(9).dur * 0.6, 0.5, 2);
  // 10: календарь срывают
  play('calendar', S(10).start + 0.25, 0.5, 1.5);
  // чек-лист: ручка пишет + «дзынь»
  [12, 13, 14, 15, 16].forEach((id, k) => { play('pen', S(id).start + 0.02, 0.4, 0.75, (k % 4) * 0.8); tone(S(id).start + 0.05, 1320, 0.5, 0.08); tone(S(id).start + 0.05, 1980, 0.4, 0.03); });
  // 17→18: подъём и пианино
  tone(S(17).start, 200, S(17).dur, 0.04, 'triangle', 400);
  [523, 659, 784].forEach((f, i) => tone(S(18).start + 0.1 + i * 0.25, f, 2.2, 0.09, 'triangle'));
  // 19: вибрация телефона на асфальте
  play('vibration', S(19).start + 0.05, 0.5, S(19).dur);
  // 20: грустный бип
  tone(S(20).start + S(20).dur * 0.62, 440, 0.18, 0.07, 'square'); tone(S(20).start + S(20).dur * 0.62 + 0.2, 330, 0.3, 0.07, 'square');
  // 21: удар
  play('hit_small', S(21).start + 0.6, 0.6, 2);
  // финал: удары + рык зомби из темноты
  const e = S(22); play('hit_mid', e.start + 0.1, 0.55, 2); play('hit_big', e.start + e.voice + 0.2, 0.9, 3.2);
  play('zombie_growl', e.start + e.voice + 0.5, 0.55, 3); play('zombie_crowd', e.start + e.voice + 0.6, 0.25, 2.6);
}

// звуки серии 2
function cues2(S, play, tone, noise) {
  // 1: коттеджи у трассы — удар, крики, толпа зомби, сердце
  play('hit_big', S(1).start + 0.4, 0.8, 3); play('zombie_crowd', S(1).start, 0.3, S(1).dur + 0.3); play('crowd_panic', S(1).start + 0.3, 0.25, S(1).dur);
  play('zombie_scream', S(1).start + S(1).dur * 0.7, 0.4, 1.5); play('heartbeat', S(2).start, 0.45, S(2).dur);
  // 2: поток по трассе — сирена вдали
  play('siren', S(2).start, 0.15, S(2).dur + 0.3); play('zombie_growl', S(2).start + S(2).dur * 0.75, 0.45, 2);
  // 3: таймер — удар и тиканье
  play('hit_big', S(3).start + 0.1, 0.75, 3);
  for (let x = S(3).start + 0.6; x < S(4).start; x += 1) tone(x, 2400, 0.03, 0.04);
  // 4: деньги — касса
  tone(S(4).start + 1.2, 1568, 0.12, 0.08, 'square'); tone(S(4).start + 1.32, 2093, 0.35, 0.08, 'square');
  // 5: флешбек пробки
  play('glitch2', S(5).start, 0.25, 0.35); play('siren', S(5).start, 0.15, S(5).dur); play('crowd_panic', S(5).start, 0.15, S(5).dur);
  // 6: правила — удар
  play('hit_mid', S(6).start + 0.2, 0.5, 2);
  // 7–12: каждое правило — «дзынь» карточки
  [7, 8, 9, 10, 11, 12].forEach(id => { tone(S(id).start + 0.05, 1320, 0.45, 0.07); tone(S(id).start + 0.05, 1980, 0.35, 0.03); });
  // 10: треск печи
  for (let i = 0; i < 14; i++) noise(S(10).start + 0.3 + i * 0.22 + Math.random() * 0.1, 0.05, 0.05, 'highpass', 2500);
  // 11: «каждое окно — дверь»: удар
  play('hit_small', S(11).start + S(11).voice - 0.4, 0.5, 2);
  // 15: ключи
  for (let i = 0; i < 3; i++) tone(S(15).start + 0.4 + i * 0.07, 3500 + i * 400, 0.08, 0.03, 'triangle');
  // 16: ручка ставит галочку
  play('pen', S(16).start + 0.3, 0.4, 0.8); tone(S(16).start + 0.9, 1320, 0.5, 0.08);
  // 17: погреб — гул, сердце
  play('heartbeat', S(17).start + 0.3, 0.5, S(17).dur + S(18).dur); noise(S(17).start, S(17).dur, 0.03, 'lowpass', 200);
  // 18: «изнутри» — удар, скрип
  play('hit_big', S(18).start + 0.5 + S(18).voice * 0.4, 0.85, 3); play('glitch1', S(18).start + S(18).voice * 0.5, 0.2, 0.5);
  // финал: удар + рык из-под пола
  const e = S(19); play('hit_mid', e.start + 0.1, 0.5, 2); play('hit_big', e.start + e.voice + 0.2, 0.9, 3.2);
  play('zombie_growl', e.start + e.voice + 0.5, 0.6, 3);
}

// звуки серии 3
function cues3(S, play, tone, noise) {
  // 1: драка у гидранта — удар, паника, струя воды
  play('hit_big', S(1).start + 0.3, 0.8, 3); play('crowd_panic', S(1).start, 0.3, S(1).dur + 0.2); play('fill_vat', S(1).start, 0.35, S(1).dur);
  play('zombie_crowd', S(1).start + 0.5, 0.18, S(1).dur);
  // 2: кран хрипит, свет гаснет
  play('drip', S(2).start + 0.3, 0.4, 1); play('power_off', S(2).start + S(2).dur * 0.6, 0.5, 2); noise(S(2).start + S(2).dur * 0.75, 0.8, 0.12, 'bandpass', 300, 120);
  // 3: таймер
  play('hit_big', S(3).start + 0.1, 0.75, 3); for (let x = S(3).start + 0.6; x < S(4).start; x += 1) tone(x, 2400, 0.03, 0.04);
  // 4: погреб — скрип крышки, удар на «царапины»
  play('wood_creak', S(4).start + 0.1, 0.5, 1.4); play('hit_mid', S(4).start + 0.9, 0.5, 2); play('heartbeat', S(4).start + 0.5, 0.35, S(4).dur);
  // 5–7: колодец, насос, колонка
  play('drip', S(5).start + 0.4, 0.3, 1);
  play('elec_pump', S(6).start, 0.25, S(6).dur * 0.45); play('power_off', S(6).start + S(6).dur * 0.42, 0.5, 2);
  play('hand_pump2', S(7).start + 0.2, 0.5, S(7).dur); play('pour', S(7).start + 0.6, 0.3, S(7).dur - 0.6);
  // 8–10: дождь
  play('thunder', S(8).start + 0.1, 0.45, 3); play('roof_rain', S(8).start, 0.4, S(8).dur + S(9).dur + S(10).dur, 2);
  play('fill_vat', S(9).start + 0.2, 0.3, S(9).dur);
  // 11: кипячение — чайник
  play('kettle', S(11).start + 0.1, 0.35, S(11).dur);
  // 12: капли
  for (let i = 0; i < 2; i++) tone(S(12).start + 0.8 + i * 0.55, 1400, 0.08, 0.06, 'sine', 700);
  // 13: расчёт — «дзынь» на каждой строке и удар на итоге
  for (let i = 0; i < 3; i++) tone(S(13).start + 0.3 + i * S(13).dur * 0.17, 1320, 0.4, 0.07);
  play('hit_small', S(13).start + 0.3 + 3.2 * S(13).dur * 0.17, 0.5, 2);
  // 14: бочки падают
  for (let i = 0; i < 9; i++) play('barrel_hit', S(14).start + 0.4 + i * 0.12, 0.25, 0.4);
  // 15–17: вечер, сверчки, Палыч
  play('crickets', S(15).start, 0.3, S(15).dur + S(16).dur + S(17).dur + 1);
  play('wood_creak', S(15).start + 0.3, 0.3, 1);
  play('hit_mid', S(16).start + S(16).voice * 0.75, 0.45, 2);
  play('heartbeat', S(17).start, 0.45, S(17).dur);
  // финал: удар + рык из колодца
  const e = S(18); play('hit_mid', e.start + 0.1, 0.5, 2); play('hit_big', e.start + e.voice + 0.2, 0.9, 3.2);
  play('zombie_growl', e.start + e.voice + 0.5, 0.55, 3); play('drip', e.start + e.voice + 1.5, 0.4, 1);
}

// звуки серии 4
function cues4(S, play, tone, noise) {
  // 1–2: пустой холодильник, гул; драка в магазине
  play('hit_big', S(1).start + 0.3, 0.75, 3); noise(S(1).start, S(1).dur, 0.05, 'lowpass', 120); play('power_off', S(1).start + S(1).dur * 0.7, 0.4, 2);
  play('crowd_panic', S(2).start, 0.3, S(2).dur + 0.2); play('glitch2', S(2).start, 0.25, 0.4);
  // 3: таймер
  play('hit_big', S(3).start + 0.1, 0.75, 3); for (let x = S(3).start + 0.6; x < S(4).start; x += 1) tone(x, 2400, 0.03, 0.04);
  // 4: счётчик калорий — «дзынь» и щёлканье цифр
  [0.2, 0.4, 0.62].forEach(f => tone(S(4).start + S(4).dur * f, 1320, 0.4, 0.07));
  for (let i = 0; i < 12; i++) tone(S(4).start + S(4).dur * 0.62 + i * 0.05, 2600, 0.02, 0.03);
  // 5: мешки падают, удар на «200 кг»
  for (let i = 0; i < 9; i++) play('barrel_hit', S(5).start + i * S(5).dur * 0.7 / 9, 0.2, 0.3);
  play('hit_mid', S(5).start + 0.8, 0.5, 2);
  // 6: три мешка круп
  for (let i = 0; i < 3; i++) play('barrel_hit', S(6).start + 0.4 + i * 0.3, 0.3, 0.4);
  // 7: рис сыплется + штамп
  noise(S(7).start, S(7).dur * 0.5, 0.05, 'highpass', 5000); play('hit_small', S(7).start + S(7).dur * 0.5, 0.5, 1.5);
  // 8: консервы
  for (let i = 0; i < 8; i++) tone(S(8).start + 0.4 + i * 0.1, 1800 - i * 60, 0.08, 0.05, 'triangle');
  // 9: кипение, вода
  play('kettle', S(9).start, 0.2, S(9).dur * 0.6); play('pour', S(9).start + 0.3, 0.3, 1.5); tone(S(9).start + S(9).dur * 0.55, 1320, 0.4, 0.07);
  // 10–11: бутылки, тиканье
  for (let i = 0; i < 3; i++) tone(S(10).start + 0.2 + i * 0.2, 900 + i * 120, 0.12, 0.06, 'triangle');
  for (let x = S(11).start + 0.3; x < S(12).start; x += 0.5) tone(x, 2400, 0.03, 0.05); play('hit_small', S(11).start + S(11).dur * 0.4, 0.45, 1.5);
  // 12: ×2 — удар и тёплая нота
  play('hit_mid', S(12).start + 0.4, 0.5, 2); [523, 659].forEach((f, i) => tone(S(12).start + 0.6 + i * 0.25, f, 1.8, 0.07, 'triangle'));
  // 13: магазины — пиканье кассы
  [0.25, 0.45, 0.65, 0.85].forEach(f => { tone(S(13).start + S(13).dur * f, 2093, 0.08, 0.06, 'square'); });
  // 14: кладовка — «дзынь»
  tone(S(14).start + 0.2, 1320, 0.6, 0.09); tone(S(14).start + 0.2, 1980, 0.5, 0.04);
  // 15: грузовик — гул мотора, тормоза
  noise(S(15).start, S(15).dur, 0.12, 'lowpass', 180); tone(S(15).start, 45, S(15).dur, 0.12, 'sawtooth', 38); noise(S(15).start + S(15).dur * 0.6, 0.6, 0.15, 'bandpass', 2500, 900);
  // 16: глаза за забором
  play('crickets', S(16).start, 0.25, S(16).dur + 1); play('heartbeat', S(16).start + 0.3, 0.45, S(16).dur); play('hit_big', S(16).start + 1.6, 0.6, 2);
  // финал
  const e = S(17); play('hit_mid', e.start + 0.1, 0.5, 2); play('hit_big', e.start + e.voice + 0.2, 0.9, 3.2); play('zombie_growl', e.start + e.voice + 0.5, 0.45, 3);
}

// звуки серии 5
function cues5(S, play, tone, noise) {
  // 1: мёртвое поле — удар, ветер, толпа
  play('hit_big', S(1).start + 0.4, 0.8, 3); noise(S(1).start, S(1).dur, 0.07, 'bandpass', 400, 900); play('zombie_crowd', S(1).start + 0.3, 0.2, S(1).dur);
  // 2: таймер
  play('hit_big', S(2).start + 0.1, 0.75, 3); for (let x = S(2).start + 0.6; x < S(3).start; x += 1) tone(x, 2400, 0.03, 0.04);
  // 3: пакетики падают
  for (let i = 0; i < 6; i++) noise(S(3).start + 0.1 + i * 0.12, 0.12, 0.12, 'highpass', 3500);
  // 4–5: F1 — «ошибка» и рост
  play('hit_small', S(4).start + S(4).dur * 0.45, 0.5, 1.5); tone(S(5).start + 0.3, 300, S(5).dur * 0.35, 0.05, 'triangle', 900);
  tone(S(5).start + S(5).dur * 0.55, 400, 0.3, 0.08, 'square', 150); play('hit_mid', S(5).start + 1.2, 0.4, 1.5);
  // 6: цикл — «дзынь»
  tone(S(6).start + S(6).dur * 0.4, 1320, 0.5, 0.08); tone(S(6).start + S(6).dur * 0.4, 1980, 0.4, 0.04);
  // 7: картошка сыплется
  for (let i = 0; i < 12; i++) play('barrel_hit', S(7).start + 0.4 + i * 0.12, 0.12, 0.25);
  // 8: фасоль в банку
  for (let i = 0; i < 16; i++) tone(S(8).start + 0.2 + i * 0.07, 2200 + (i % 4) * 300, 0.03, 0.03, 'triangle');
  // 9: тыква — галочки месяцев
  for (let i = 0; i < 6; i++) tone(S(9).start + 0.4 + i * 0.2, 1100 + i * 80, 0.12, 0.05);
  // 10: рост зелени — шорох
  noise(S(10).start, S(10).dur * 0.7, 0.04, 'highpass', 4000);
  // 11: погреб — скрип, сердце
  play('wood_creak', S(11).start + 0.2, 0.4, 1.4); play('heartbeat', S(11).start + S(11).dur * 0.6, 0.35, S(11).dur * 0.4);
  // 12: Палыч — сверчки днём нет, просто тёплая нота
  [392, 523].forEach((f, i) => tone(S(12).start + 0.5 + i * 0.25, f, 1.2, 0.06, 'triangle'));
  // 13: такси уезжает, сверчки
  noise(S(13).start, S(13).dur, 0.08, 'lowpass', 200); play('crickets', S(13).start, 0.25, S(13).dur + S(14).dur + S(15).dur + S(16).dur);
  // 15: Тахмина — удар-акцент на «секту»
  play('hit_small', S(15).start + S(15).voice * 0.7, 0.35, 1.2);
  // 17: стук из колодца — три удара
  [0.6, 1.1, 1.6].forEach(k => { play('glass_knock', S(17).start + k, 0.7, 0.4); tone(S(17).start + k, 70, 0.4, 0.4, 'sine', 40); });
  play('heartbeat', S(17).start + 1.8, 0.5, S(17).dur);
  // финал: «Тук. Тук. Тук.» + удар + рык
  const e = S(18); [0.05, 0.55, 1.05].forEach(k => tone(e.start + k, 70, 0.35, 0.35, 'sine', 40));
  play('hit_big', e.start + e.voice + 0.2, 0.9, 3.2); play('zombie_growl', e.start + e.voice + 0.5, 0.5, 3); play('drip', e.start + e.voice + 1.5, 0.4, 1);
}

// звуки серии 6
function cues6(S, play, tone, noise) {
  // 1: генератор в гараже гудит, удар на «не проснулись»
  play('engine', S(1).start, 0.25, S(1).dur + S(2).dur); play('hit_big', S(1).start + S(1).voice * 0.85, 0.7, 3);
  play('heartbeat', S(2).start, 0.4, S(2).dur);
  // 3: таймер
  play('hit_big', S(3).start + 0.1, 0.75, 3); for (let x = S(3).start + 0.6; x < S(4).start; x += 1) tone(x, 2400, 0.03, 0.04);
  // 4: доски на колодец — стук молотка
  for (let i = 0; i < 4; i++) play('barrel_hit', S(4).start + 0.4 + i * 0.25, 0.35, 0.25);
  // 5–6: генератор запускается и работает
  play('engine', S(5).start + 0.3, 0.3, S(5).dur + S(6).dur - 0.3, 5);
  tone(S(6).start + S(6).dur * 0.5, 1320, 0.4, 0.06);
  // 7: датчик пищит
  play('smoke_alarm', S(7).start + 0.4, 0.3, Math.min(2.5, S(7).dur));
  // 8–10: канистры
  play('barrel_hit', S(8).start + 0.2, 0.3, 0.4); tone(S(8).start + S(8).dur * 0.55, 1320, 0.4, 0.06);
  play('drip', S(9).start + 0.4, 0.4, 1); play('hit_small', S(9).start + S(9).dur * 0.5, 0.4, 1.2);
  noise(S(10).start + 0.2, 0.8, 0.06, 'highpass', 3000); tone(S(10).start + 0.4, 1320, 0.5, 0.07); tone(S(10).start + 0.4, 1980, 0.4, 0.03);
  // 11–12: рёв генератора ночью, зомби идут
  play('engine', S(11).start, 0.45, S(11).dur + S(12).dur, 12); play('hit_mid', S(11).start + 0.5, 0.5, 2);
  play('zombie_crowd', S(12).start, 0.35, S(12).dur); play('zombie_growl', S(12).start + S(12).dur * 0.6, 0.4, 2);
  // 13: днём — генератор тише, «дзынь» зарядки
  play('engine', S(13).start, 0.15, S(13).dur, 20); tone(S(13).start + S(13).dur * 0.8, 1568, 0.3, 0.06); tone(S(13).start + S(13).dur * 0.8 + 0.12, 2093, 0.4, 0.06);
  // 14: ночь, тишина, сверчки
  play('crickets', S(14).start, 0.3, S(14).dur + S(15).dur + S(16).dur);
  // 16: удар на «кусаются»
  play('hit_mid', S(16).start + S(16).voice * 0.85, 0.5, 2); play('heartbeat', S(16).start + S(16).voice * 0.5, 0.35, S(16).dur);
  // 17: новость — глитч и удар
  play('glitch1', S(17).start, 0.3, 0.5); play('hit_big', S(17).start + 0.8, 0.7, 3); play('siren', S(17).start + 0.5, 0.12, S(17).dur);
  // финал
  const e = S(18); play('hit_mid', e.start + 0.1, 0.5, 2); play('hit_big', e.start + e.voice + 0.2, 0.9, 3.2); play('zombie_growl', e.start + e.voice + 0.5, 0.5, 3);
}

// звуки серии 7
function cues7(S, play, tone, noise) {
  // 1–2: удар в дверь, треск дерева
  play('hit_big', S(1).start + 0.6, 0.85, 3); play('wood_creak', S(1).start + 0.6, 0.5, 1); noise(S(1).start + 0.6, 0.5, 0.3, 'bandpass', 900, 300);
  play('zombie_crowd', S(1).start + 0.8, 0.3, S(1).dur); play('hit_small', S(2).start + S(2).voice * 0.6, 0.4, 1.2);
  // 3: таймер
  play('hit_big', S(3).start + 0.1, 0.75, 3); for (let x = S(3).start + 0.6; x < S(4).start; x += 1) tone(x, 2400, 0.03, 0.04);
  // 4–6: шурупы и шуруповёрт
  tone(S(4).start + S(4).dur * 0.5, 440, 0.2, 0.06, 'square');
  for (let i = 0; i < 2; i++) { tone(S(5).start + 0.2 + i * 0.6, 180, 0.5, 0.08, 'sawtooth', 420); }
  tone(S(5).start + S(5).dur * 0.7, 1320, 0.4, 0.07);
  tone(S(6).start + 0.4, 140, 1.2, 0.07, 'sawtooth', 220);
  // 7: стекло трескается
  play('glass_knock', S(7).start + S(7).dur * 0.35, 0.6, 0.5); noise(S(7).start + S(7).dur * 0.35, 0.4, 0.25, 'highpass', 3500);
  // 8: доски прибиваются
  for (let i = 0; i < 4; i++) play('barrel_hit', S(8).start + 0.3 + i * 0.2, 0.35, 0.25);
  // 9–10: галочки
  for (let i = 0; i < 3; i++) tone(S(9).start + 0.4 + i * 0.4, 700, 0.12, 0.06, 'square');
  play('hit_small', S(10).start + 0.3, 0.45, 1.2);
  // 11: банки звенят
  play('crickets', S(11).start, 0.25, S(11).dur); for (let k = 0; k < 2; k++) for (let i = 0; i < 6; i++) tone(S(11).start + k * 2 + i * 0.05, 2600 + i * 180, 0.12, 0.05, 'triangle');
  // 12–14: звонок без ответа, сверчки
  for (let i = 0; i < 3; i++) { tone(S(12).start + 0.3 + i * 1.0, 425, 0.6, 0.05); }
  play('crickets', S(12).start, 0.2, S(12).dur + S(13).dur + S(14).dur); play('heartbeat', S(14).start, 0.3, S(14).dur);
  play('siren', S(14).start, 0.08, S(14).dur);
  // 15: записка — удар
  play('hit_big', S(15).start + 0.6, 0.7, 3); noise(S(15).start + 0.2, 0.4, 0.1, 'highpass', 3000);
  // 16: карта красных дорог
  play('siren', S(16).start, 0.15, S(16).dur); play('heartbeat', S(16).start, 0.45, S(16).dur);
  // финал
  const e = S(17); play('hit_mid', e.start + 0.1, 0.5, 2); play('hit_big', e.start + e.voice + 0.2, 0.9, 3.2); play('zombie_growl', e.start + e.voice + 0.5, 0.5, 3);
}

// звуки серии 8 (финал сезона)
function cues8(S, play, tone, noise) {
  // 1: тиканье 3-2-1, взрыв таймера
  for (let i = 0; i < 3; i++) tone(S(1).start + i * 0.3, 2400, 0.05, 0.07);
  play('hit_big', S(1).start + 1.0, 0.9, 3); play('glitch1', S(1).start + 1.0, 0.4, 0.5); play('siren', S(1).start + 1.2, 0.18, S(1).dur + S(2).dur);
  // 2: сообщения не доходят
  for (let i = 0; i < 3; i++) tone(S(2).start + 0.3 + i * 0.35, 880, 0.08, 0.06, 'square');
  // 3: флешбек пробки
  play('glitch2', S(3).start, 0.25, 0.4); play('crowd_panic', S(3).start, 0.3, S(3).dur); play('zombie_crowd', S(3).start, 0.2, S(3).dur);
  // 4–7: правила — «дзынь»
  [4, 5, 6, 7].forEach(id => tone(S(id).start + 0.05, 1320, 0.4, 0.07));
  play('fill_vat', S(5).start + 0.2, 0.3, S(5).dur); play('pour', S(5).start + 0.4, 0.2, S(5).dur - 0.4);
  noise(S(6).start + S(6).dur * 0.4, 0.5, 0.08, 'highpass', 2500);
  tone(S(7).start + 0.35, 1568, 0.12, 0.06, 'square'); tone(S(7).start + 0.5, 2093, 0.2, 0.06, 'square');
  // 8: зарево — сирены и далёкий гул
  play('siren', S(8).start, 0.2, S(8).dur + S(9).dur); noise(S(8).start, S(8).dur, 0.06, 'lowpass', 300); play('zombie_crowd', S(8).start + 0.4, 0.15, S(8).dur);
  // 9: тихое пианино
  [440, 523, 392].forEach((f, i) => tone(S(9).start + 0.2 + i * 0.4, f, 1.8, 0.07, 'triangle'));
  // 10: решение — удар
  play('hit_mid', S(10).start + S(10).dur * 0.6, 0.45, 2);
  // 11: банки звенят в полночь
  play('crickets', S(11).start, 0.25, S(11).dur + S(12).dur); for (let i = 0; i < 6; i++) tone(S(11).start + 0.3 + i * 0.05, 2600 + i * 180, 0.12, 0.05, 'triangle');
  // 12: три стука
  [0.5, 0.9, 1.3].forEach(k => { play('glass_knock', S(12).start + k, 0.7, 0.35); tone(S(12).start + k, 70, 0.4, 0.4, 'sine', 40); });
  play('heartbeat', S(12).start + 1.4, 0.5, S(12).dur + S(13).dur);
  // 13: ворота, рык
  play('wood_creak', S(13).start + 0.1, 0.5, 1.2); play('hit_big', S(13).start + 0.6, 0.9, 3); play('zombie_scream', S(13).start + 0.8, 0.5, 2);
  // финал сезона
  const e = S(14); play('hit_mid', e.start + 0.1, 0.5, 2); play('hit_big', e.start + e.voice + 0.2, 0.9, 3.2); play('zombie_growl', e.start + e.voice + 0.5, 0.5, 3);
}
function cues9(S, play, tone, noise) {
  // 1: бросок на ворота — удар, рык
  play('hit_big', S(1).start + 0.5, 0.9, 3); play('wood_creak', S(1).start + 0.5, 0.5, 1); play('zombie_scream', S(1).start + 0.55, 0.5, 1.8);
  play('heartbeat', S(1).start + 1.2, 0.5, S(1).dur + S(2).dur - 1.2);
  // 2: замах битой — свист и удар
  const sw = S(2).start + S(2).dur * 0.5; play('whoosh3', sw, 0.6, 0.6); play('hit_mid', sw + 0.15, 0.8, 2); noise(sw + 0.15, 0.25, 0.3, 'lowpass', 600); play('zombie_growl', sw + 0.2, 0.35, 1);
  // 3: тишина, сверчки
  play('crickets', S(3).start, 0.25, S(3).dur);
  // 4: правило — «дзынь»
  tone(S(4).start + 0.2, 1320, 0.4, 0.07); tone(S(4).start + S(4).dur * 0.5, 1568, 0.4, 0.07);
  // 5–10: карточки оружия — свист появления
  [5, 6, 7, 8, 9, 10].forEach((id, i) => play(i % 2 ? 'whoosh1' : 'whoosh2', S(id).start, 0.35, 0.6));
  play('hit_small', S(7).start + 0.3, 0.4, 1); play('barrel_hit', S(9).start + 0.4, 0.4, 1); play('hit_mid', S(10).start + S(10).dur * 0.6, 0.45, 2);
  // 11: выстрел и толпа на звук
  play('hit_big', S(11).start + 0.2, 0.9, 3); noise(S(11).start + 0.2, 0.4, 0.5, 'highpass', 800); play('zombie_crowd', S(11).start + 0.6, 0.3, S(11).dur);
  // 12–13: связь и сообщение
  play('vibration', S(12).start + 0.7, 0.6, 1.2); tone(S(13).start + 0.1, 1046, 0.15, 0.06); tone(S(13).start + 0.25, 1318, 0.25, 0.06);
  // 14: вечер, три стука
  play('crickets', S(14).start, 0.2, S(14).dur + S(15).dur);
  [0.4, 0.8, 1.2].forEach(k => { play('glass_knock', S(14).start + k, 0.7, 0.35); tone(S(14).start + k, 70, 0.4, 0.4, 'sine', 40); });
  play('wood_creak', S(14).start + S(14).dur * 0.5, 0.45, 1.2);
  // 15: тёплый аккорд
  [523, 659, 784].forEach((f, i) => tone(S(15).start + 0.1 + i * 0.12, f, 2.2, 0.06, 'triangle'));
  // финал
  const e = S(16); play('hit_mid', e.start + 0.1, 0.5, 2); play('hit_big', e.start + e.voice + 0.2, 0.9, 3.2);
}

function cues10(S, play, tone, noise) {
  // 1: толпа у супермаркета
  play('zombie_crowd', S(1).start, 0.4, S(1).dur); play('siren', S(1).start, 0.12, S(1).dur); play('hit_mid', S(1).start + 0.8, 0.6, 2);
  // 2: «1. защита, 2. еда» — дзынь
  tone(S(2).start + S(2).dur * 0.45, 1320, 0.4, 0.07); tone(S(2).start + S(2).dur * 0.7, 1568, 0.4, 0.07);
  // 3: мотор, потом тишина
  play('engine', S(3).start, 0.35, S(3).dur * 0.6); play('power_off', S(3).start + S(3).dur * 0.6, 0.4, 1);
  // 4–6: тишина, сердце, хруст стекла
  play('heartbeat', S(4).start, 0.35, S(4).dur + S(5).dur); noise(S(5).start + 0.3, 0.3, 0.15, 'highpass', 4000); play('glass_knock', S(5).start + 0.3, 0.3, 0.4);
  play('hit_small', S(6).start + 0.2, 0.4, 1);
  // 7–11: находки
  [7, 8, 9, 10, 11].forEach((id, i) => play(i % 2 ? 'whoosh1' : 'whoosh2', S(id).start, 0.35, 0.6));
  for (let i = 0; i < 3; i++) tone(S(9).start + 0.5 + i * 0.12, 1800, 0.06, 0.04, 'square');
  // 12: рация — шипение
  noise(S(12).start, 0.35, 0.12, 'bandpass', 2500); noise(S(12).start + S(12).dur - 0.4, 0.3, 0.12, 'bandpass', 2500);
  // 13–14: сигнализация, толпа поворачивается
  const al = S(13).start + S(13).dur * 0.45; play('hit_big', al, 0.8, 3); play('smoke_alarm', al, 0.35, S(13).start + S(13).dur - al + S(14).dur + S(15).dur);
  play('zombie_scream', S(14).start + 0.4, 0.5, 2); play('zombie_crowd', S(14).start, 0.5, S(14).dur + S(15).dur);
  play('heartbeat', S(15).start, 0.6, S(15).dur + 1);
  // финал
  const e = S(16); play('hit_big', e.start + e.voice + 0.2, 0.9, 3.2); play('zombie_growl', e.start + e.voice + 0.5, 0.5, 3);
}
function cues11(S, play, tone, noise) {
  // 1–2: толпа идёт на нас, сердце
  play('zombie_crowd', S(1).start, 0.5, S(1).dur + S(2).dur); play('hit_mid', S(1).start + 0.5, 0.6, 2); play('heartbeat', S(1).start + 0.6, 0.5, S(1).dur + S(2).dur);
  play('hit_small', S(2).start + S(2).dur * 0.4, 0.5, 1);
  // 3: идея — дзынь
  tone(S(3).start + S(3).dur * 0.35, 1320, 0.4, 0.07); tone(S(3).start + S(3).dur * 0.5, 1568, 0.4, 0.07);
  // 4: громкость — щелчки
  for (let i = 0; i < 6; i++) tone(S(4).start + 0.4 + i * 0.15, 1200 + i * 150, 0.05, 0.04, 'square');
  // 5–6: тишина за баками, рация
  play('heartbeat', S(5).start, 0.35, S(5).dur + S(6).dur); noise(S(6).start, 0.3, 0.1, 'bandpass', 2500);
  // 7: рация орёт — шипение и треск
  noise(S(7).start, S(7).dur, 0.35, 'bandpass', 2200); play('glitch1', S(7).start + 0.1, 0.4, 0.6); play('glitch2', S(7).start + S(7).dur * 0.5, 0.35, 0.5);
  // 8: толпа поворачивает
  noise(S(8).start, S(8).dur * 0.7, 0.18, 'bandpass', 2200); play('zombie_crowd', S(8).start, 0.45, S(8).dur); play('hit_big', S(8).start + 0.3, 0.7, 3);
  // 9: бег — сердце и свист
  play('heartbeat', S(9).start, 0.6, S(9).dur, 0, 1.3); play('whoosh3', S(9).start + 0.2, 0.4, 0.6);
  // 10: ключ, мотор не заводится
  const key = S(10).start + S(10).dur * 0.3; tone(key, 2400, 0.05, 0.08, 'square');
  for (let i = 0; i < 3; i++) noise(key + 0.15 + i * 0.22, 0.16, 0.18, 'lowpass', 400);
  // 11: удар в стекло
  const hit = S(11).start + S(11).dur * 0.5; play('hit_big', hit, 0.9, 3); play('glass_knock', hit, 0.8, 0.5); noise(hit, 0.5, 0.4, 'highpass', 3500); play('zombie_scream', S(11).start + 0.2, 0.5, 1.8);
  // 12: мотор завёлся
  play('engine', S(12).start + S(12).dur * 0.3, 0.55, S(12).dur * 0.7 + S(13).dur);
  // 13–14: вырвались
  play('zombie_crowd', S(13).start, 0.15, S(13).dur); tone(S(14).start + 0.1, 1320, 0.4, 0.07); play('hit_mid', S(14).start + S(14).dur * 0.3, 0.5, 2);
  // 15: гараж — тревожный гул
  tone(S(15).start, 55, S(15).dur, 0.12, 'sawtooth', 70);
  // финал
  const e = S(16); play('hit_big', e.start + e.voice + 0.2, 0.9, 3.2); play('zombie_growl', e.start + e.voice + 0.5, 0.5, 3);
}
function cues12(S, play, tone, noise) {
  // 1: гараж, глаза
  play('wood_creak', S(1).start + 0.2, 0.5, 1.2); play('hit_mid', S(1).start + S(1).dur * 0.6, 0.6, 2); play('zombie_growl', S(1).start + S(1).dur * 0.6, 0.35, 1.5);
  // 2: броневик — дзынь
  tone(S(2).start + S(2).dur * 0.3, 1320, 0.4, 0.07); tone(S(2).start + S(2).dur * 0.55, 1568, 0.4, 0.07);
  // 3–4: тишина, сердце
  play('heartbeat', S(3).start, 0.35, S(3).dur + S(4).dur + S(5).dur); play('drip', S(4).start + 0.3, 0.3, S(4).dur);
  // 5: охранник
  play('zombie_growl', S(5).start + 0.3, 0.5, 2); play('hit_mid', S(5).start + S(5).dur * 0.7, 0.6, 2);
  // 6: удар биты по броне
  const sw = S(6).start + S(6).dur * 0.4; play('whoosh3', sw - 0.2, 0.5, 0.5); play('barrel_hit', sw, 0.6, 1);
  // 7: выстрел арбалета и тишина
  const f = S(7).start + S(7).dur * 0.5; play('whoosh1', f, 0.5, 0.4); play('hit_small', f + 0.15, 0.5, 1);
  // 8: пустой щит
  play('hit_small', S(8).start + S(8).dur * 0.5, 0.4, 1);
  // 9: ключи звенят
  for (let i = 0; i < 5; i++) tone(S(9).start + 0.2 + i * 0.07, 2600 + i * 200, 0.12, 0.04, 'triangle');
  // 10: мотор
  play('engine', S(10).start + S(10).dur * 0.3, 0.6, S(10).dur * 0.7 + S(11).dur + S(12).dur + S(13).dur);
  // 11: толпа бежит
  play('zombie_crowd', S(11).start, 0.45, S(11).dur + S(12).dur); play('heartbeat', S(11).start, 0.5, S(11).dur, 0, 1.3);
  // 12: сквозь ворота
  const hit = S(12).start + S(12).dur * 0.35; play('hit_big', hit, 0.95, 3); play('barrel_hit', hit, 0.7, 1); noise(hit, 0.6, 0.45, 'lowpass', 900);
  // 13: отскакивают
  [0.3, 0.8, 1.3].forEach(k => play('hit_small', S(13).start + k, 0.45, 0.6));
  // 14: вечер, сверчки, тёплый аккорд
  play('crickets', S(14).start, 0.25, S(14).dur); [523, 659, 784].forEach((fq, i) => tone(S(14).start + 0.2 + i * 0.12, fq, 2, 0.06, 'triangle'));
  // 15: тревога — бак
  tone(S(15).start + S(15).dur * 0.5, 55, S(15).dur * 0.5, 0.12, 'sawtooth', 45); play('hit_mid', S(15).start + S(15).dur * 0.7, 0.5, 2);
  // финал
  const e = S(16); play('hit_big', e.start + e.voice + 0.2, 0.9, 3.2); play('zombie_growl', e.start + e.voice + 0.5, 0.5, 3);
}
function cues13(S, play, tone, noise) {
  // 1–2: заправка занята — напряжение, уезжаем
  play('hit_mid', S(1).start + 0.4, 0.7, 2); play('heartbeat', S(1).start + 0.5, 0.45, S(1).dur + S(2).dur); play('engine', S(2).start + S(2).dur * 0.4, 0.35, S(2).dur * 0.6);
  // 3: стрелка на четверти — тревожный писк
  for (let i = 0; i < 3; i++) tone(S(3).start + 0.4 + i * 0.4, 880, 0.12, 0.05, 'square');
  // 4: Палыч — воспоминание
  play('glitch1', S(4).start, 0.2, 0.4); [392, 523, 659].forEach((f, i) => tone(S(4).start + 0.3 + i * 0.15, f, 1.4, 0.05, 'triangle'));
  // 5–9: шаги — дзынь и потрескивание огня
  [5, 6, 7, 8, 9].forEach(id => tone(S(id).start + 0.1, 1320, 0.35, 0.06));
  noise(S(5).start, S(5).dur, 0.06, 'bandpass', 3000); noise(S(7).start, S(7).dur, 0.08, 'bandpass', 3000);
  play('pour', S(8).start + 0.3, 0.15, S(8).dur - 0.3);
  // 11: угарный газ — удар и гул
  play('hit_big', S(11).start + S(11).dur * 0.4, 0.8, 3); tone(S(11).start, 60, S(11).dur, 0.1, 'sawtooth', 50);
  // 12: дзынь
  tone(S(12).start + S(12).dur * 0.3, 1568, 0.4, 0.06);
  // 13: стройка
  [0.3, 0.6, 1.2, 1.5, 2.1].forEach(k => play('barrel_hit', S(13).start + k, 0.3, 0.4));
  // 14: розжиг и мотор
  noise(S(14).start, S(14).dur * 0.5, 0.1, 'bandpass', 2500); play('engine', S(14).start + S(14).dur * 0.5, 0.6, S(14).dur * 0.5 + 0.5);
  // 15: ночь, кто-то смотрит
  play('crickets', S(15).start, 0.2, S(15).dur); play('hit_mid', S(15).start + S(15).dur * 0.7, 0.55, 2);
  // финал
  const e = S(16); play('hit_big', e.start + e.voice + 0.2, 0.9, 3.2); play('zombie_growl', e.start + e.voice + 0.5, 0.4, 3);
}
function cues14(S, play, tone, noise) {
  // 1–2: ночь, фонарь шарит по окнам, потом гаснет
  play('crickets', S(1).start, 0.25, S(1).dur + S(2).dur); play('hit_mid', S(1).start + 0.3, 0.7, 2); play('heartbeat', S(1).start + 0.6, 0.45, S(1).dur + S(2).dur);
  play('flashlight_click', S(2).start + S(2).dur * 0.45 - 0.05, 0.5, 0.6); play('power_off', S(2).start + S(2).dur * 0.45, 0.25, 1.5);
  // 3–4: следы и записка
  play('hit_big', S(3).start + S(3).dur * 0.35, 0.75, 3); play('pen', S(4).start + 0.2, 0.35, 1); play('hit_small', S(4).start + S(4).dur * 0.75, 0.5, 1.5);
  // 5: Палыч ставит крестики
  for (let i = 1; i <= 4; i++) tone(S(5).start + i * Math.max(0.4, S(5).dur * 0.18), 880, 0.12, 0.05, 'square');
  // 6–9: ошибки — дзынь на каждой, исправление — мажорный аккорд
  [6, 7, 8, 9].forEach(id => { tone(S(id).start + 0.1, 1320, 0.35, 0.06); [523, 659].forEach((f, i) => tone(S(id).start + S(id).dur * 0.6 + i * 0.12, f, 0.9, 0.05, 'triangle')); });
  play('engine', S(8).start + 0.2, 0.35, S(8).dur * 0.55); play('zombie_growl', S(8).start + S(8).dur * 0.3, 0.25, 1.2);
  noise(S(9).start + S(9).dur * 0.45, S(9).dur * 0.45, 0.06, 'bandpass', 2500);
  // 10: Тахмина щёлкает фонарём (Openverse, CC0)
  play('flashlight_click', S(10).start + S(10).dur * 0.5 - 0.05, 0.55, 0.6);
  // 11: банки на леске — палка задевает одну (Openverse: банки CC0 + ключи CC BY)
  play('cans_rattle', S(11).start + S(11).dur * 0.55, 0.3, 0.9); play('keys_jangle', S(11).start + S(11).dur * 0.55, 0.18, 0.7, 0.4);
  // 12–13: дежурство, тишина — и банки звенят
  play('crickets', S(12).start, 0.25, S(12).dur + S(13).dur);
  const ring = S(13).start + S(13).dur * 0.65;
  // банки должны пробиваться сквозь голос: громко и с ярким верхом (проверено PANNs: в миксе слышно «Keys jangling / Chink»)
  play('hit_big', ring, 0.45, 2.5); play('cans_rattle', ring, 1.3, 2.4); play('keys_jangle', ring + 0.02, 1.1, 2.0); play('cans_rattle', ring + 0.4, 0.8, 1.8, 1.2); noise(ring, 0.4, 0.12, 'highpass', 5000);
  play('heartbeat', ring + 0.4, 0.55, S(13).start + S(13).dur - ring + S(14).dur, 0, 1.3);
  // 14–15: прицел в темноту, мальчик, огни на холме
  play('wood_creak', S(14).start + 0.3, 0.35, 1); play('bush_rustle', S(14).start + S(14).dur * 0.4, 0.6, 1.4); play('hit_mid', S(14).start + S(14).dur * 0.55, 0.5, 2);
  play('crickets', S(15).start, 0.2, S(15).dur); play('hit_big', S(15).start + S(15).dur * 0.5, 0.8, 3); tone(S(15).start + S(15).dur * 0.45, 55, S(15).dur * 0.55, 0.12, 'sawtooth', 45);
  // финал
  const e = S(16); play('hit_big', e.start + e.voice + 0.2, 0.9, 3.2); play('zombie_growl', e.start + e.voice + 0.5, 0.4, 3);
}
// ---------- воспроизведение и запись ----------
function run(record) {
  return new Promise(async resolve => {
    await actx.resume();
    const dest = actx.createMediaStreamDestination();
    const t0 = actx.currentTime + 0.3;
    buildAudio(t0, record ? dest : actx.destination);
    let rec, chunks = [], mime = '';
    if (record) {
      const stream = cv.captureStream(30); dest.stream.getAudioTracks().forEach(tr => stream.addTrack(tr));
      mime = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find(m => MediaRecorder.isTypeSupported(m));
      rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 8e6, audioBitsPerSecond: 192000 });
      rec.ondataavailable = e => e.data.size && chunks.push(e.data);
      rec.start(1000);
    }
    const END = window.LIMIT || TOTAL;
    const worker = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),1000/30)'], { type: 'text/javascript' })));
    let finished = false;
    worker.onmessage = () => {
      if (finished) return;
      const T = actx.currentTime - t0;
      if (T >= 0) drawFrame(Math.min(T, TOTAL - 0.01));
      $('tl').textContent = Math.max(0, T).toFixed(1);
      if (T < END + 0.3) return;
      finished = true; worker.terminate();
      if (!record) return resolve();
      rec.onstop = async () => {
        const ext = mime.startsWith('video/mp4') ? 'mp4' : 'webm', name = (window.LIMIT ? '_test.' : `seriya-${EP}-den-minus-14.`) + ext;
        status('Сохраняю…'); await fetch('/save?name=' + name, { method: 'POST', body: new Blob(chunks, { type: mime }) });
        status('Сохранено: видео/' + name + ' (' + mime + ')'); window.DONE = name; resolve();
      };
      rec.stop();
    };
  });
}

// Лист кадров для проверки: /?sheet=1
async function sheet() {
  const cols = 6, tw = 180, th = 320, rows = Math.ceil(SC.length / cols);
  const c2 = document.createElement('canvas'); c2.width = cols * tw; c2.height = rows * th; const x2 = c2.getContext('2d');
  SC.forEach((s, i) => { drawFrame(s.start + Math.min(s.dur * 0.7, s.voice * 0.8)); x2.drawImage(cv, (i % cols) * tw, Math.floor(i / cols) * th, tw, th); x2.fillStyle = '#ff0'; x2.font = 'bold 18px Arial'; x2.fillText(s.id, (i % cols) * tw + 6, Math.floor(i / cols) * th + 20); });
  await fetch('/save?name=_proverka_kadrov.jpg', { method: 'POST', body: await new Promise(r => c2.toBlob(r, 'image/jpeg', 0.85)) });
  status('Лист кадров сохранён'); window.SHEET = true;
}
// Отдельные кадры: /?frames=0.3,1.0,...
async function frames(list) {
  const ts = list.split(',').map(Number), tw = 240, th = 427;
  const c2 = document.createElement('canvas'); c2.width = ts.length * tw; c2.height = th; const x2 = c2.getContext('2d');
  ts.forEach((t, i) => { drawFrame(t); x2.drawImage(cv, i * tw, 0, tw, th); x2.fillStyle = '#ff0'; x2.font = 'bold 18px Arial'; x2.fillText(t + 's', i * tw + 6, 20); });
  await fetch('/save?name=_kadry.jpg', { method: 'POST', body: await new Promise(r => c2.toBlob(r, 'image/jpeg', 0.85)) });
  window.SHEET = true;
}

// ---------- покадровая сборка MP4 (без реального времени: ровно 30 кадров/с, без подвисаний) ----------
async function renderOffline() {
  const FPS = 30, SR = 48000, frames = Math.ceil((TOTAL + 0.3) * FPS);
  status('Звук: рендер…');
  // 1) звук целиком в OfflineAudioContext
  const off = new OfflineAudioContext(2, Math.ceil((TOTAL + 0.5) * SR), SR);
  buildAudio(0, off.destination);
  const audio = await off.startRendering();
  // 2) мультиплексор MP4
  const muxer = new Mp4Muxer.Muxer({ target: new Mp4Muxer.ArrayBufferTarget(), fastStart: 'in-memory',
    video: { codec: 'avc', width: W, height: H, frameRate: FPS }, audio: { codec: 'aac', sampleRate: SR, numberOfChannels: 2 } });
  let err = null;
  const venc = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error: e => { err = e; } });
  venc.configure({ codec: 'avc1.640028', width: W, height: H, bitrate: 9e6, framerate: FPS, avc: { format: 'avc' } });
  const aenc = new AudioEncoder({ output: (c, m) => muxer.addAudioChunk(c, m), error: e => { err = e; } });
  aenc.configure({ codec: 'mp4a.40.2', sampleRate: SR, numberOfChannels: 2, bitrate: 192000 });
  // 3) звук порциями по 1024 сэмпла
  const L = audio.getChannelData(0), R = audio.getChannelData(1), BL = 1024;
  for (let i = 0; i < audio.length; i += BL) {
    const n = Math.min(BL, audio.length - i), data = new Float32Array(n * 2); data.set(L.subarray(i, i + n), 0); data.set(R.subarray(i, i + n), n);
    const ad = new AudioData({ format: 'f32-planar', sampleRate: SR, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(i / SR * 1e6), data });
    aenc.encode(ad); ad.close();
  }
  // 4) видео кадр за кадром
  for (let i = 0; i < frames; i++) {
    if (err) throw err;
    drawFrame(Math.min(i / FPS, TOTAL - 0.01));
    const vf = new VideoFrame(cv, { timestamp: Math.round(i * 1e6 / FPS), duration: Math.round(1e6 / FPS) });
    venc.encode(vf, { keyFrame: i % (FPS * 2) === 0 }); vf.close();
    while (venc.encodeQueueSize > 8) await new Promise(r => setTimeout(r, 2));
    if (i % 30 === 0) { status(`Кадры: ${i} / ${frames}`); $('tl').textContent = (i / FPS).toFixed(1); await new Promise(r => setTimeout(r, 0)); }
  }
  await venc.flush(); await aenc.flush(); if (err) throw err;
  muxer.finalize();
  const name = CFG.file || `seriya-${EP}-den-minus-14.mp4`;
  status('Сохраняю…'); await fetch('/save?name=' + name, { method: 'POST', body: new Blob([muxer.target.buffer], { type: 'video/mp4' }) });
  status(`Сохранено покадрово: видео/${name} (${frames} кадров, 30 к/с)`); window.DONE = name;
}

$('scrub').oninput = e => { const T = +e.target.value; $('tl').textContent = T.toFixed(1); drawFrame(T); };
$('play').onclick = () => run(false);
$('offline').onclick = async () => { $('offline').disabled = true; try { await renderOffline(); } catch (e) { status('Ошибка: ' + e); } $('offline').disabled = false; };
$('rec').onclick = async () => { $('rec').disabled = true; status('Идёт запись… не сворачивай окно'); await run(true); $('rec').disabled = false; };
load().then(() => { const q = new URLSearchParams(location.search); if (q.has('sheet')) sheet(); if (q.has('frames')) frames(q.get('frames')); }).catch(e => status('Ошибка: ' + e));
