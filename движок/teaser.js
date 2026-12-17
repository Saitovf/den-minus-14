// Тизер «В СЛЕДУЮЩЕЙ СЕРИИ»: быстрые кадры-спойлеры после финальной заставки.
// В scenes-N.json: "teaser": { "next": 2, "shots": [ {"draw": "cottages", "cap": "ИХ СЪЕЛИ ПЕРВЫМИ"}, ... ] }
const TEASER_INTRO = 0.8, TEASER_SHOT = 0.95, TEASER_OUTRO = 1.1;
// спойлеры по умолчанию для каждой серии (можно переопределить полем "teaser" в scenes-N.json)
const TEASERS = {
  1: { next: 2, shots: [{ draw: 'cottages', cap: 'ИХ СЪЕЛИ ПЕРВЫМИ' }, { draw: 'dacha', cap: '6 ПРАВИЛ ДОМА' }, { draw: 'hatch', cap: 'ЗАКОЛОЧЕНО ИЗНУТРИ?!' }] },
  2: { next: 3, shots: [{ draw: 'hydrant', cap: 'ДРАКА ЗА ВОДУ' }, { draw: 'palychTalk', cap: '«ТЫ ИЗ НЕГО НЕ ПЕЙ»' }, { draw: 'pit', cap: 'ЧТО В ПОГРЕБЕ?' }] },
  3: { next: 4, shots: [{ draw: 'truck', cap: 'ГРУЗОВИК ЕДЫ' }, { draw: 'pantry', cap: 'ГОД ЕДЫ — КАК?' }, { draw: 'eyesFence', cap: 'ЗА НАМИ СЛЕДЯТ' }] },
};
function teaserDuration(tz) { return TEASER_INTRO + tz.shots.length * TEASER_SHOT + TEASER_OUTRO; }

function drawTeaser(lt, tz) {
  rect(0, 0, W, H, '#000');
  const shots = tz.shots, n = shots.length;
  if (lt < TEASER_INTRO) {
    const k = ease(lt / 0.25), j = (Math.random() - 0.5) * 6;
    g.save(); g.translate(360 + j, 600); g.scale(0.8 + 0.2 * k, 0.8 + 0.2 * k); g.globalAlpha = k;
    txt('В СЛЕДУЮЩЕЙ', 0, -50, '900 70px Arial Black, Arial', '#fff'); txt('СЕРИИ…', 0, 40, '900 70px Arial Black, Arial', '#ff4a3d');
    g.restore(); g.globalAlpha = 1;
    for (let i = 0; i < 6; i++) rect(0, Math.random() * H, W, 2 + Math.random() * 6, 'rgba(255,255,255,.12)');
    return;
  }
  const i = Math.min(n - 1, Math.floor((lt - TEASER_INTRO) / TEASER_SHOT)), st = lt - TEASER_INTRO - i * TEASER_SHOT;
  if (lt < TEASER_INTRO + n * TEASER_SHOT) {
    const sh = shots[i];
    // кадр следующей серии: резкий наезд, красноватый тон
    g.save(); const z = 1.18 - 0.12 * ease(st / TEASER_SHOT); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2, -H / 2);
    try { if (sh.draw === 'desk') drawDesk(0, 99, 99); else DRAW[sh.draw](1.6 + st * 1.5, 3, 2.2); } catch (e) { }
    g.restore();
    g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#d9a0a0'; g.fillRect(0, 0, W, H); g.restore();
    // глитч на смене кадра
    if (st < 0.12) { g.save(); g.globalAlpha = 0.5; g.globalCompositeOperation = 'screen'; g.drawImage(cv, 14, 0); g.drawImage(cv, -14, 0); g.restore(); g.fillStyle = `rgba(255,255,255,${0.6 * (1 - st / 0.12)})`; g.fillRect(0, 0, W, H); }
    rect(0, 0, W, 90, '#000'); rect(0, H - 90, W, 90, '#000');
    txt('▶ ' + (tz.label || `ЧАСТЬ ${tz.next}`), 30, 48, '800 30px Consolas, monospace', '#ff4a3d', 'left');
    txt(`${i + 1}/${n}`, 690, 48, '800 30px Consolas, monospace', '#fff', 'right');
    // подпись кадра
    const k = ease(st / 0.15);
    g.save(); g.translate(360, 980); g.scale(0.85 + 0.15 * k, 0.85 + 0.15 * k); g.globalAlpha = k;
    let fs = 56; g.font = `900 ${fs}px Arial Black, Arial`; while (g.measureText(sh.cap).width > 620 && fs > 26) { fs -= 2; g.font = `900 ${fs}px Arial Black, Arial`; }
    const w = Math.min(690, g.measureText(sh.cap).width + 50);
    rr(-w / 2, -50, w, 100, 14, 'rgba(0,0,0,.75)'); txt(sh.cap, 0, 3, `900 ${fs}px Arial Black, Arial`, '#ffd43b');
    g.restore(); g.globalAlpha = 1;
    return;
  }
  // финал тизера
  const k = ease((lt - TEASER_INTRO - n * TEASER_SHOT) / 0.3);
  g.globalAlpha = k;
  txt(tz.label || `ЧАСТЬ ${tz.next}`, 360, 560, '900 110px Arial Black, Arial', '#fff');
  txt('УЖЕ СКОРО', 360, 660, '900 52px Arial Black, Arial', '#ff4a3d');
  rr(160, 760, 400, 90, 45, '#ff2d55'); txt('ПОДПИШИСЬ', 360, 806, '900 42px Arial Black, Arial', '#fff');
  g.globalAlpha = 1;
}

// ---------- кадры-спойлеры к серии 4 «Год еды в одной кладовке» ----------
// Грузовик с мешками у ворот
DRAW.truck = (t) => {
  rect(0, 0, W, H, vgrad(0, 700, ['#bcdcec', '#eef0e6'])); rect(0, 760, W, 520, '#8fa865');
  dachaHouse(560, 780, 0.6, {});
  outlined(() => {
    g.save(); g.translate(260, 1000);
    rr(-230, -260, 300, 220, 10, '#e9e4d8'); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) rr(-210 + i * 90, -240 + j * 95, 80, 85, 14, '#d9c08a');
    rr(70, -200, 160, 160, 18, '#c0392b'); rr(110, -185, 100, 70, 10, '#bfe0f0');
    circ(-150, -30, 44, '#222'); circ(-150, -30, 18, '#aaa'); circ(150, -30, 44, '#222'); circ(150, -30, 18, '#aaa');
    g.restore();
  }, 5);
  txt('РИС 25 кг', 140, 820, '900 26px Arial Black, Arial', '#7a5a2a');
};
// Кладовка с вёдрами и мешками
DRAW.pantry = (t) => {
  room('#d9c7a6', '#8a6544');
  for (let s = 0; s < 3; s++) { const y = 420 + s * 260; rect(60, y, 600, 16, '#6b4c36');
    for (let i = 0; i < 5; i++) { const x = 90 + i * 115; outlined(() => { rr(x, y - 140, 95, 140, 14, ['#f2f2f2', '#e8d6a8', '#cfe3ea'][(i + s) % 3]); rr(x - 4, y - 150, 103, 18, 8, '#d0d0d0'); }, 3);
      txt(['РИС', 'ФАСОЛЬ', 'СОЛЬ', 'МЁД', 'МАСЛО'][(i + s) % 5], x + 47, y - 70, '800 18px Arial Black, Arial', '#444'); } }
  glow(360, 300, 400, 'rgba(255,220,150,.25)');
};
// Глаза в щелях забора ночью
DRAW.eyesFence = (t) => {
  rect(0, 0, W, H, vgrad(0, H, ['#0c0f1e', '#1b1a2a']));
  for (let x = -10; x < W; x += 60) { rr(x, 380, 48, 700, 6, '#3a3026'); }
  for (let i = 0; i < 6; i++) { const x = 54 + i * 120 + (i % 2) * 60; const k = ease((t - 1.6 - i * 0.08) / 0.2); if (k > 0) { g.globalAlpha = k; zEyes(x, 600 + (i % 3) * 120, 0.55, t, i, '255,230,120'); g.globalAlpha = 1; } }
};
