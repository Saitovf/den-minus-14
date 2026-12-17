// Атмосфера: настроение сцены, цветокоррекция, частицы, лучи, туман, блики переднего плана, переходы.
// Настроение берётся из поля "mood" сцены, а если его нет — из типа картинки (draw).
const MOOD_BY_DRAW = {
  dark: ['cottages', 'flow', 'hydrant', 'pit', 'cellar', 'hatch', 'palychWell', 'end', 'end2', 'jam', 'glass', 'asphalt', 'faucet', 'store', 'fridge', 'eyesFence', 'deadfield', 'cellarTemp', 'wellKnock', 'generator', 'newsPhone', 'garageCO', 'houseCO', 'zombiesTurn', 'solar', 'doorFly', 'strikeTorn', 'cansAlarm', 'porch', 'gateKnock', 'zeroTimer', 'curtains', 'roofView', 'amirSad', 'notHer', 'armory', 'armoredCar', 'pharmacy', 'gateLunge', 'batSwing', 'gateSafe', 'wNoGun', 'supermarketHorde', 'shopDoor', 'darkRacks', 'tahminaRadio', 'alarmTrip', 'hordeTurn', 'trapped'],
  warm: ['kirtimer', 'phone', 'rewind', 'reflect', 'calendar', 'desk', 'check2', 'kitchen', 'keys', 'stove', 'boil', 'photo'],
  day: ['carsale', 'map50', 'hill', 'well', 'wellAmir', 'walls', 'garden', 'forsale', 'dacha', 'keysgate', 'handpump', 'barrels', 'map', 'shops', 'truck', 'f1grow', 'heirloom', 'greens', 'palychSmile', 'wellBoard', 'genIntro', 'genDistance', 'schedule', 'yardClear', 'oneEntry', 'routePlan', 'armoryStreet', 'walkSilent', 'lBinoculars'],
  rain: ['rainroof', 'barrel'],
  dusk: ['palych', 'palychTalk', 'taxi', 'gateTahmina', 'tahminaGate', 'dawnDrive'],
  info: ['rules', 'math', 'firstflush', 'bleach', 'pumpcut', 'kcal', 'weight', 'fatswarn', 'x2', 'fuelGas', 'fuelDiesel', 'fuelGasCyl', 'strikeScrews', 'longScrews', 'offlinePhone', 'airplane', 'weaponsIntro'],
};
function moodOf(s) { if (s.mood) return s.mood; for (const [m, list] of Object.entries(MOOD_BY_DRAW)) if (list.includes(s.draw)) return m; return 'warm'; }

const MOODS = {
  //        цвет коррекции, сила,  частицы,     лучи, туман, блики, виньетка
  warm: { grade: '#ffb070', ga: 0.22, parts: 'dust', rays: true, fog: 0, bokeh: '255,210,150', vig: 0.45 },
  day: { grade: '#fff0c0', ga: 0.12, parts: 'leaves', rays: true, fog: 0, bokeh: '255,255,220', vig: 0.35 },
  dark: { grade: '#2a3f8f', ga: 0.28, parts: 'embers', rays: false, fog: 0.16, bokeh: null, vig: 0.75 },
  rain: { grade: '#5a7a9a', ga: 0.25, parts: 'mist', rays: false, fog: 0.12, bokeh: '200,220,255', vig: 0.55 },
  dusk: { grade: '#ff7a50', ga: 0.2, parts: 'fireflies', rays: true, fog: 0.08, bokeh: '255,180,120', vig: 0.55 },
  info: { grade: '#7fb0ff', ga: 0.08, parts: 'dust', rays: false, fog: 0, bokeh: null, vig: 0.4 },
};

// цветокоррекция мягким светом
function grade(col, a) { g.save(); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = a; g.fillStyle = col; g.fillRect(0, 0, W, H); g.restore(); }

// лучи света из верхнего угла, слегка покачиваются
function godRays(T, warm) {
  g.save(); g.globalCompositeOperation = 'screen';
  for (let i = 0; i < 4; i++) {
    const sw = Math.sin(T * 0.4 + i * 1.7) * 40, x0 = -60 + i * 70, w = 60 + i * 30;
    const gr = g.createLinearGradient(x0, 0, x0 + 500, H * 0.9);
    gr.addColorStop(0, warm ? 'rgba(255,220,160,.20)' : 'rgba(255,250,220,.14)'); gr.addColorStop(1, 'rgba(255,220,160,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(x0, -20); g.lineTo(x0 + w, -20); g.lineTo(x0 + w + 520 + sw, H); g.lineTo(x0 + 380 + sw, H); g.closePath(); g.fill();
  }
  g.restore();
}

// низкий туман: большие мягкие пятна плывут по низу кадра
function fog(T, a) {
  g.save(); g.globalCompositeOperation = 'screen';
  for (let i = 0; i < 7; i++) {
    const x = ((i * 260 + T * (18 + i * 4)) % (W + 600)) - 300, y = H * 0.72 + Math.sin(T * 0.3 + i) * 40 + (i % 3) * 70, r = 260 + (i % 3) * 80;
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(200,210,230,${a})`); gr.addColorStop(1, 'rgba(200,210,230,0)');
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  g.restore();
}

// частицы (без состояния: позиция считается из времени)
function particles(T, kind) {
  const r = rng(kind.length * 977);
  g.save();
  if (kind === 'dust') { g.globalCompositeOperation = 'screen';
    for (let i = 0; i < 45; i++) { const sx = r() * W, sy = r() * H, sp = 6 + r() * 14; const x = (sx + Math.sin(T * 0.5 + i) * 30 + T * sp) % W, y = (sy - T * sp * 0.6 + H * 10) % H; const a = 0.25 + 0.35 * Math.abs(Math.sin(T * 0.8 + i)); circ(x, y, 1.5 + r() * 2.5, `rgba(255,240,210,${a})`); } }
  if (kind === 'embers') { g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 35; i++) { const sx = r() * W, sp = 40 + r() * 70; const y = H - ((T * sp + r() * H) % (H + 100)); const x = sx + Math.sin(T * 1.3 + i) * 30; const a = 0.4 + 0.5 * Math.abs(Math.sin(T * 6 + i)); circ(x, y, 1.5 + r() * 2.5, `rgba(255,${120 + Math.floor(r() * 80)},40,${a})`); glow(x, y, 10, `rgba(255,120,40,${a * 0.3})`); } }
  if (kind === 'leaves') {
    for (let i = 0; i < 12; i++) { const sx = r() * W, sp = 50 + r() * 50; const y = ((T * sp + r() * H) % (H + 100)) - 50; const x = (sx + T * 25 + Math.sin(T * 1.5 + i) * 50) % (W + 40) - 20;
      g.save(); g.translate(x, y); g.rotate(T * 2 + i); g.globalAlpha = 0.8; ell(0, 0, 11, 5, i % 3 ? '#8fbf4e' : '#e0b03a'); line(-10, 0, 10, 0, 'rgba(0,0,0,.25)', 1.5); g.restore(); } }
  if (kind === 'fireflies') { g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 18; i++) { const x = r() * W + Math.sin(T * 0.7 + i) * 40, y = H * 0.45 + r() * H * 0.45 + Math.cos(T * 0.9 + i) * 30; const a = Math.max(0, Math.sin(T * 2 + i * 1.3)); circ(x, y, 3, `rgba(220,255,140,${a})`); glow(x, y, 22, `rgba(200,255,120,${a * 0.35})`); } }
  if (kind === 'mist') { g.globalCompositeOperation = 'screen';
    for (let i = 0; i < 30; i++) { const x = (r() * W + T * 60) % W, y = (r() * H + T * 400) % H; circ(x, y, 1.2, 'rgba(220,235,255,.5)'); } }
  g.restore();
}

// размытые блики переднего плана: двигаются против камеры — даёт глубину (параллакс)
function bokeh(T, p, col) {
  if (!col) return;
  g.save(); g.globalCompositeOperation = 'screen'; const r = rng(4242);
  for (let i = 0; i < 6; i++) { const x = r() * W - p * 120 * (1 + i % 3), y = r() * H, rad = 50 + r() * 90; const a = 0.06 + 0.05 * Math.sin(T * 0.6 + i);
    const gr = g.createRadialGradient(x, y, rad * 0.6, x, y, rad); gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  g.restore();
}

// всё вместе — вызывается после рисования сцены
function atmosphere(T, s, lt, p) {
  const m = MOODS[moodOf(s)] || MOODS.warm;
  grade(m.grade, m.ga);
  if (m.rays) godRays(T, moodOf(s) !== 'day');
  if (m.fog) fog(T, m.fog);
  particles(T, m.parts);
  bokeh(T, p, m.bokeh);
  return m.vig;
}

// ---------- переходы между сценами ----------
const TRANS = ['iris', 'wipe', 'zoom', 'flash'];
function transitionOf(s, i) { if (s.trans) return s.trans; return TRANS[i % TRANS.length]; }
// доп. приближение камеры для перехода «zoom» (вызывается до рисования сцены)
function transZoom(type, lt) { return type === 'zoom' && lt < 0.35 ? 1 + 0.18 * (1 - ease(lt / 0.35)) : 1; }
// маска/вспышка поверх кадра
function transOverlay(type, lt) {
  const D = 0.38; if (lt >= D) return; const k = ease(lt / D);
  g.save();
  if (type === 'iris') { g.fillStyle = '#000'; g.beginPath(); g.rect(0, 0, W, H); g.arc(W / 2, H * 0.45, 30 + k * 950, 0, Math.PI * 2, true); g.fill('evenodd'); }
  else if (type === 'wipe') { g.fillStyle = '#000'; const x = k * (W + 500); g.beginPath(); g.moveTo(x, 0); g.lineTo(W + 600, 0); g.lineTo(W + 600, H); g.lineTo(x - 400, H); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,212,59,.9)'; g.beginPath(); g.moveTo(x - 12, 0); g.lineTo(x, 0); g.lineTo(x - 400, H); g.lineTo(x - 412, H); g.closePath(); g.fill(); }
  else if (type === 'zoom') { g.fillStyle = `rgba(255,255,255,${0.5 * (1 - k)})`; g.fillRect(0, 0, W, H); }
  else if (type === 'flash') { const gr = g.createRadialGradient(W * 0.8, H * 0.2, 0, W * 0.8, H * 0.2, H); gr.addColorStop(0, `rgba(255,230,180,${0.9 * (1 - k)})`); gr.addColorStop(1, `rgba(255,120,60,${0.4 * (1 - k)})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  g.restore();
}
