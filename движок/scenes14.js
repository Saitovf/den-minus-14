// ДЕНЬ МИНУС 14 — Сезон 2 · Серия 6: «Нас заметили» (как не выдать убежище: дым, свет, шум, следы + сигнализация из банок)

// карточка ошибки (как stepCard, но «ОШИБКА n»)
function errCard(n, title, sub, t) { const k = ease(t / 0.35); g.save(); g.globalAlpha = k; rr(60, 180, 600, 120, 22, 'rgba(0,0,0,.6)'); txt(`ОШИБКА ${n} · ${title}`, 360, 226, '900 40px Arial Black, Arial', '#ff6a5a'); txt(sub, 360, 272, '700 26px Segoe UI, Arial', '#e8dcc4'); g.restore(); }
// арбалет (x, y — приклад, a — наклон)
function crossbow(x, y, a, s = 1) { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); outlined(() => { rr(-20, -10, 260, 20, 8, '#6b4a30'); g.strokeStyle = '#2a2a2e'; g.lineWidth = 12; g.beginPath(); g.moveTo(200, -90); g.quadraticCurveTo(240, 0, 200, 90); g.stroke(); }, 4); line(200, -86, 120, 0, '#ddd', 3); line(200, 86, 120, 0, '#ddd', 3); g.restore(); }
// след сапога сверху
function bootPrint(x, y, a, s = 1, al = 0.75) { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); const c = `rgba(52,34,22,${al})`; ell(0, -16, 17, 28, c); ell(0, 30, 14, 15, c); for (let i = -2; i <= 2; i++) rect(-12, -20 + i * 9, 24, 3, `rgba(30,20,12,${al})`); g.restore(); }
// консервная банка на леске
function tinCan(x, y, s, a = 0) { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); line(0, -40, 0, -6, '#ddd', 2); outlined(() => { rr(-22, -6, 44, 60, 6, '#a9b0b6'); }, 3); for (let i = 0; i < 4; i++) rect(-22, 4 + i * 13, 44, 3, '#7d858c'); rr(-22, 18, 44, 18, 2, '#c0392b'); g.restore(); }
// ночной двор: небо, лес, забор
function nightYard(fy = 1000) { rect(0, 0, W, H, vgrad(0, H, ['#070914', '#141a2c'])); circ(590, 220, 46, '#e8e2c8'); glow(590, 220, 200, 'rgba(230,225,200,.15)'); for (let i = 0; i < 10; i++) pine(i * 80 + 20, fy - 140 + (i % 3) * 20, 1.1, '#0c140e'); rect(0, fy - 40, W, H - fy + 40, '#0e130c'); }
// мальчик (x — центр, by — стопы); handsUp — руки вверх
function kidFig(x, by, s, t, handsUp = 1) {
  g.save(); g.translate(x, by); g.scale(s, s); g.rotate(Math.sin(t * 9) * 0.015); // дрожит
  outlined(() => {
    rr(-40, -200, 34, 200, 14, '#2c3652'); rr(6, -200, 34, 200, 14, '#2c3652');
    rr(-70, -430, 140, 250, 40, '#7a2a24'); rr(-56, -450, 112, 60, 30, '#6a221c');
    const up = handsUp; [-1, 1].forEach(sd => { g.save(); g.translate(sd * 60, -410); g.rotate(-sd * lerp(0.35, 2.5, up)); rr(-15, 0, 30, 150, 14, '#7a2a24'); circ(0, 158, 20, '#e9b48c'); g.restore(); }); // руки вверх и в стороны
    ell(0, -500, 76, 82, '#6a221c'); // капюшон позади головы
    ell(0, -495, 56, 62, '#e9b48c'); g.fillStyle = '#6a221c'; g.beginPath(); g.arc(0, -500, 76, Math.PI * 1.08, Math.PI * 1.92); g.lineTo(44, -540); g.lineTo(-44, -540); g.closePath(); g.fill(); // козырёк над лбом
  }, 5);
  circ(-20, -500, 8, '#1c1512'); circ(20, -500, 8, '#1c1512'); circ(-17, -503, 3, '#fff'); circ(23, -503, 3, '#fff'); ell(0, -462, 11, 9, '#4a1d17'); // испуганный рот
  g.restore();
}

// 1. Полночь: фонарь шарит по окнам (видно с первого кадра)
DRAW.nightLight = (t) => {
  nightYard(1000);
  dachaHouse(380, 900, 1.3, {});
  const wx = 380 - 125 * 1.3 + 39, wy = 900 - 170 * 1.3 + 39; // левое окно
  const a = Math.atan2(wy - 1080, wx - 70) + Math.sin(t * 2.2) * 0.12;
  const hitK = Math.max(0, 1 - Math.abs(Math.sin(t * 2.2)) * 3);
  headlampBeam(70, 1080, a, 900);
  if (hitK > 0) { glow(wx, wy, 160, `rgba(255,250,220,${0.75 * hitK})`); }
  fence(1040, '#2a2218');
  circ(70, 1080, 14, '#fff8d8'); glow(70, 1080, 70, 'rgba(255,250,220,.7)');
  badge('КТО ТАМ?', 260, '#e2362b', '#fff', ease((t - 0.3) / 0.25));
};
// 2. У окна: Амир с битой, Тахмина с арбалетом. Фонарь гаснет
DRAW.windowWatch = (t, d) => {
  room('#141620', '#0c0d12');
  const off = t > d * 0.45, f = off ? Math.max(0, 1 - (t - d * 0.45) / 0.3) : 1;
  outlined(() => { rr(180, 260, 360, 380, 8, '#0a0e1c'); }, 6); rect(356, 260, 8, 380, '#3a3026'); rect(180, 446, 360, 8, '#3a3026');
  circ(470, 340, 26, '#e8e2c8');
  if (f > 0) { const sw = Math.sin(t * 3) * 60; g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,245,210,${0.22 * f})`; g.beginPath(); g.moveTo(200 + sw, 280); g.lineTo(520 + sw, 280); g.lineTo(720, 1280); g.lineTo(0, 1280); g.closePath(); g.fill(); g.restore(); glow(360 + sw, 450, 200, `rgba(255,250,220,${0.5 * f})`); }
  drawTahmina(190, 1250, 0.7, { t, look: 2 }); crossbow(250, 1250 - 600 * 0.7, -0.35, 0.8);
  amirSmall(520, 1250, 0.72, t, { arm: 'up', face: 'scared' }); nailBat(520 + 178 * 0.72, 1250 - 780 * 0.72 + 8, 0.9, -0.4);
  if (off) badge('ТИШИНА', 180, 'rgba(0,0,0,.7)', '#7cf2ff', ease((t - d * 0.5) / 0.2));
};
// 3. Утро: следы сапог — трое
DRAW.bootPrints = (t, d) => {
  rect(0, 0, W, H, vgrad(0, H, ['#7a6448', '#5a4632']));
  const r = rng(14); for (let i = 0; i < 60; i++) ell(r() * W, r() * H, 20 + r() * 40, 6 + r() * 8, 'rgba(40,28,18,.18)');
  for (let i = 0; i < 26; i++) { const x = r() * W, y = r() * H; poly([x, y, x + 6, y - 30, x + 12, y], '#5e7a3e'); }
  // три цепочки следов, к воротам (вверх)
  const k = ease(t / Math.max(0.6, d * 0.6));
  [[200, -0.15], [360, 0], [520, 0.15]].forEach(([x0, dx], j) => {
    for (let i = 0; i < 8; i++) { if (i / 8 > k) break; const y = 1230 - i * 140, x = x0 + dx * (1230 - y) + (i % 2 ? 26 : -26); bootPrint(x, y, dx * 0.8, 1.15); }
  });
  outlined(() => { for (let i = 0; i < 9; i++) rr(30 + i * 76, -40, 50, 150, 6, '#5a4430'); rr(0, 70, W, 24, 6, '#4a3a2a'); }, 5);
  if (t > d * 0.35) badge('ТРОЕ', 300, '#e2362b', '#fff', ease((t - d * 0.35) / 0.2));
};
// 4. Записка на заборе (и для тизера)
DRAW.noteGate = (t) => {
  rect(0, 0, W, H, vgrad(0, H, ['#9ab0c4', '#d8c8a8']));
  for (let x = -10; x < W; x += 92) outlined(() => { rr(x, 160, 80, 1160, 8, '#8a6a46'); poly([x, 162, x + 40, 120, x + 80, 162], '#8a6a46'); }, 4);
  rect(0, 300, W, 30, '#6e5234'); rect(0, 1060, W, 30, '#6e5234');
  g.save(); g.translate(360, 680); g.rotate(-0.05 + Math.sin(t * 1.7) * 0.025);
  outlined(() => { rr(-250, -260, 500, 520, 6, '#f3ecd8'); }, 5);
  for (let i = 0; i < 9; i++) rect(-230, -190 + i * 52, 460, 2, 'rgba(90,120,170,.35)');
  const hand = '700 42px "Segoe Print", "Comic Sans MS", cursive';
  txt('ВИДЕЛИ', 0, -170, hand, '#1c2a5a'); txt('ВАШ ДЫМ.', 0, -110, hand, '#1c2a5a');
  txt('ЗАВТРА', 0, -10, hand, '#1c2a5a'); txt('В 12:00', 0, 52, '700 58px "Segoe Print", "Comic Sans MS", cursive', '#b0201a');
  txt('ЗА МАШИНОЙ.', 0, 150, hand, '#1c2a5a');
  circ(0, -232, 12, '#5a5e66'); circ(-3, -235, 4, '#c9ced3');
  g.restore();
};
// 5. Палыч считает ошибки
DRAW.palychCount = (t, d) => {
  room('#c9b48e', '#7a5a3c'); glow(360, 380, 420, 'rgba(255,220,150,.25)');
  rr(60, 170, 600, 130, 22, 'rgba(0,0,0,.55)'); txt('КАК НАС НАШЛИ?', 360, 236, '900 46px Arial Black, Arial', '#ffd43b');
  drawPalych(360, 1380, 1.4, { t, talk: true });
  const n = Math.min(4, Math.floor(t / Math.max(0.4, d * 0.18)));
  for (let i = 0; i < 4; i++) { const x = 150 + i * 140; if (i < n) { tick(x, 400, 1.4, false); } else circ(x, 400, 40, 'rgba(0,0,0,.2)'); }
};
// 6. Ошибка 1: дым — сырые дымят столбом, сухие почти нет
DRAW.errSmoke = (t, d) => {
  infoBack(); errCard(1, 'ДЫМ', 'сырые дрова → белый столб', t);
  for (const [x, wet] of [[200, 1], [520, 0]]) {
    outlined(() => { rr(x - 60, 820, 120, 260, 10, '#4a4e56'); rr(x - 18, 640, 36, 190, 6, '#5a5e66'); }, 5);
    const n = wet ? 10 : 4;
    for (let i = 0; i < n; i++) { const q = (t * 0.45 + i / n) % 1; const rad = wet ? 26 + q * 80 : 14 + q * 30; circ(x + Math.sin(q * 5 + i) * (wet ? 20 : 40), 630 - q * 330, rad, `rgba(235,235,240,${(wet ? 0.85 : 0.22) * (1 - q)})`); }
    txt(wet ? '💧 СЫРЫЕ' : '🪵 СУХИЕ', x, 1130, '900 34px Arial Black, Arial', wet ? '#7cf2ff' : '#ffd43b');
    tick(x, 1200, 1.2, !wet);
  }
  const k = ease((t - d * 0.62) / 0.25); if (k > 0) badge('🌆 В СУМЕРКАХ', 400, '#2fb65a', '#fff', k);
};
// 7. Ошибка 2: свет — щель в шторе видна издалека
DRAW.errLight = (t, d) => {
  nightYard(1050); errCard(2, 'СВЕТ', 'щель в шторе — маяк', t);
  const fixed = t > d * 0.6;
  dachaHouse(360, 980, 1.2, {});
  const wx = 360 - 125 * 1.2, wy = 980 - 170 * 1.2; // окно слева
  rr(wx, wy, 72, 72, 4, '#0a0c14');
  if (!fixed) { rect(wx + 32, wy, 9, 72, '#ffe39a'); const p = 0.7 + 0.3 * Math.sin(t * 6); glow(wx + 36, wy + 36, 260, `rgba(255,220,130,${0.45 * p})`); }
  else { rr(wx - 6, wy - 6, 84, 84, 6, '#5a3a3a'); for (let i = 0; i < 4; i++) rect(wx - 6, wy + 8 + i * 18, 84, 4, '#4a2a2a'); badge('ОДЕЯЛА НА ОКНА', 470, '#2fb65a', '#fff', ease((t - d * 0.6) / 0.2)); }
  if (!fixed) { g.save(); g.globalAlpha = 0.9; txt('👁', 620, 470, '70px Segoe UI Emoji', '#000'); g.restore(); g.setLineDash([12, 12]); g.strokeStyle = 'rgba(255,220,130,.6)'; g.lineWidth = 4; g.beginPath(); g.moveTo(wx + 40, wy + 30); g.lineTo(600, 500); g.stroke(); g.setLineDash([]); }
};
// 8. Ошибка 3: шум мотора на весь лес
DRAW.errNoise = (t, d) => {
  rect(0, 0, W, H, vgrad(0, H, ['#1a2030', '#26302a'])); errCard(3, 'ШУМ', 'мотор слышно на весь лес', t);
  for (let i = 0; i < 9; i++) pine(i * 86 + 10, 1000 + (i % 2) * 30, 1.5, '#1c2c1c');
  rect(0, 1000, W, 280, '#2a3424');
  const quiet = t > d * 0.62, sh = quiet ? 0 : Math.sin(t * 60) * 2;
  vanSide(360 + sh, 1180, 0.75, { lights: !quiet });
  if (!quiet) { for (let i = 0; i < 4; i++) { const q = (t * 0.7 + i / 4) % 1; g.strokeStyle = `rgba(255,212,59,${0.8 * (1 - q)})`; g.lineWidth = 8; g.beginPath(); g.arc(360, 1050, 120 + q * 520, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); }
    for (let i = 0; i < 5; i++) zEyes(60 + i * 150, 820 + (i % 2) * 60, 0.6, t, i + 140, '255,225,90'); }
  else badge('🔑 ТОЛЬКО В ПУТЬ', 420, '#2fb65a', '#fff', ease((t - d * 0.62) / 0.2));
};
// 9. Ошибка 4: колея к воротам — заметаем ветками
DRAW.errTracks = (t, d) => {
  rect(0, 0, W, H, '#6a7a4a'); errCard(4, 'СЛЕДЫ', 'колея ведёт к воротам', t);
  const r = rng(9); for (let i = 0; i < 40; i++) { const x = r() * W, y = 330 + r() * 950; poly([x, y, x + 6, y - 26, x + 12, y], '#56693a'); }
  outlined(() => { rr(170, 340, 380, 70, 8, '#5a4430'); for (let i = 0; i < 6; i++) rr(190 + i * 60, 330, 30, 90, 4, '#6a5038'); }, 4);
  const sweep = clamp((t - d * 0.45) / (d * 0.45)); // ветка идёт снизу вверх
  const by = lerp(1300, 380, sweep);
  for (const off of [-70, 70]) for (let y = 420; y < 1280; y += 26) { if (y > by) continue; rect(360 + off - 18 + Math.sin(y * 0.01) * 20, y, 36, 16, 'rgba(60,44,28,.8)'); }
  if (sweep > 0 && sweep < 1) { g.save(); g.translate(360 + Math.sin(t * 10) * 40, by); g.rotate(Math.sin(t * 10) * 0.3); txt('🌿', 0, 0, '120px Segoe UI Emoji', '#000'); g.restore(); }
  if (sweep >= 1) badge('НЕТ СЛЕДОВ', 640, '#2fb65a', '#fff', 1);
};
// 10. Тахмина: выйду и посмотрю снаружи
DRAW.tahminaCheck = (t) => {
  rect(0, 0, W, H, vgrad(0, H, ['#2c2f55', '#b5675a'])); glow(360, 520, 420, 'rgba(255,220,170,.22)');
  drawAnya(360, 560, 2.3, { talk: true });
  txt('🔦', 590, 980, '80px Segoe UI Emoji', '#000');
};
// 11. Банки на леске вокруг забора
DRAW.canAlarm = (t, d) => {
  rect(0, 0, W, H, vgrad(0, 900, ['#3a3f6a', '#b5675a', '#e6a36a'])); rect(0, 900, W, 380, '#4f5e3a');
  fence(700, '#7d6548');
  const ly = 760; g.strokeStyle = 'rgba(240,240,240,.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, ly); for (let x = 0; x <= W; x += 40) g.lineTo(x, ly + Math.sin(x * 0.02) * 8); g.stroke();
  for (let i = 0; i < 6; i++) { const x = 60 + i * 120; tinCan(x, ly + 40 + Math.sin(x * 0.02) * 8, 1.2, Math.sin(t * 2 + i) * 0.06); }
  const k = ease((t - d * 0.55) / 0.25); if (k > 0) badge('ЗАДЕЛ — ДЗЫНЬ!', 330, '#ffd43b', '#222', k);
};
// 12. Дежурство по 2 часа
DRAW.watchShift = (t) => {
  room('#141620', '#0c0d12');
  outlined(() => rr(400, 260, 260, 300, 8, '#0a0e1c'), 5); circ(560, 330, 24, '#e8e2c8'); glow(530, 400, 220, 'rgba(200,210,255,.12)');
  // спальник с Тахминой (Zzz)
  outlined(() => { rr(40, 1080, 360, 120, 50, '#3a5a7a'); ell(110, 1100, 52, 46, '#f5c08e'); rr(60, 1055, 110, 40, 20, '#6e4529'); }, 4);
  for (let i = 0; i < 3; i++) { const q = (t * 0.6 + i / 3) % 1; g.globalAlpha = 1 - q; txt('Z', 180 + q * 60 + i * 10, 1020 - q * 160, `900 ${30 + i * 10}px Arial Black, Arial`, '#7cf2ff'); g.globalAlpha = 1; }
  amirSmall(540, 1260, 0.62, t, { face: 'determined' }); nailBat(540 + 178 * 0.62, 1260 - 780 * 0.62 + 8, 0.8, -0.2);
  g.save(); g.translate(170, 420); outlined(() => circ(0, 0, 110, '#e8dcc4'), 5); g.strokeStyle = '#1c1512'; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, 80, -Math.PI / 2, -Math.PI / 2 + Math.PI / 3); g.lineTo(0, 0); g.closePath(); g.fillStyle = 'rgba(226,54,43,.6)'; g.fill(); g.stroke(); line(0, 0, Math.cos(-Math.PI / 2 + t * 0.6) * 70, Math.sin(-Math.PI / 2 + t * 0.6) * 70, '#1c1512', 6); g.restore();
  txt('2 ЧАСА', 170, 580, '900 44px Arial Black, Arial', '#ffd43b');
};
// 13. Банки зазвенели
DRAW.cansRing = (t, d) => {
  nightYard(800);
  fence(560, '#2a2218');
  const ly = 640, hit = d * 0.65, on = t > hit, amp = on ? Math.max(0.15, 1 - (t - hit) / 2) : 0;
  g.strokeStyle = 'rgba(220,220,220,.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, ly); for (let x = 0; x <= W; x += 30) g.lineTo(x, ly + Math.sin(x * 0.05 + t * 30) * 10 * amp); g.stroke();
  for (let i = 0; i < 6; i++) { const x = 60 + i * 120; tinCan(x, ly + 40, 1.3, Math.sin(t * 28 + i * 1.7) * 0.5 * amp); if (on) { g.strokeStyle = `rgba(255,212,59,${amp})`; g.lineWidth = 4; for (const s of [-1, 1]) { g.beginPath(); g.arc(x, ly + 70, 50, s > 0 ? -0.6 : Math.PI - 0.6, s > 0 ? 0.6 : Math.PI + 0.6); g.stroke(); } } }
  if (on) { const f = Math.max(0, 1 - (t - hit) / 0.3); if (f > 0) rect(0, 0, W, H, `rgba(226,54,43,${0.35 * f})`); badge('ДЗЫНЬ!', 330, '#e2362b', '#fff', ease((t - hit) / 0.15)); }
};
// 14. Тахмина целится в темноту — детский голос
DRAW.crossbowDark = (t, d) => {
  rect(0, 0, W, H, vgrad(0, H, ['#05060c', '#121624']));
  for (let i = 0; i < 7; i++) ell(80 + i * 100, 820 + (i % 2) * 40, 90, 70, '#0a120c');
  drawTahmina(200, 1260, 0.78, { t, look: 4 }); crossbow(250, 1260 - 600 * 0.78, -0.12, 1);
  const ax = 560 + Math.sin(t * 1.3) * 30, ay = 780 + Math.cos(t * 1.1) * 20; g.strokeStyle = 'rgba(255,60,60,.8)'; g.lineWidth = 3; g.beginPath(); g.arc(ax, ay, 46, 0, 6.283); g.moveTo(ax - 64, ay); g.lineTo(ax + 64, ay); g.moveTo(ax, ay - 64); g.lineTo(ax, ay + 64); g.stroke();
  const k = ease((t - d * 0.55) / 0.2); if (k > 0) { g.save(); g.translate(540, 560); g.scale(k, k); rr(-150, -60, 300, 110, 30, '#f3ecd8'); poly([-20, 48, 20, 48, 10, 90], '#f3ecd8'); txt('🧒 «НЕ…»', 0, -4, '900 40px Arial Black, Arial', '#1c1512'); g.restore(); }
};
// 15. За воротами — мальчик с поднятыми руками, а вдали огни (и для тизера)
DRAW.kidGate = (t, d) => {
  rect(0, 0, W, H, vgrad(0, H, ['#05060c', '#141a2c'])); rect(0, 940, W, 340, '#0e130c');
  for (let i = 0; i < 9; i++) pine(i * 85 + 10, 900 + (i % 3) * 16, 1.0, '#0b120c');
  // огни на холме — «их не трое»
  const n = Math.min(9, Math.floor(clamp((t - (d || 3) * 0.45) / ((d || 3) * 0.4)) * 9) + (t > (d || 3) * 0.45 ? 1 : 0));
  for (let i = 0; i < n; i++) { const r = rng(i + 50); const x = 60 + r() * 600, y = 600 + r() * 170; circ(x, y, 5, '#fff2c0'); glow(x, y, 26 + Math.sin(t * 5 + i) * 6, 'rgba(255,240,190,.45)'); }
  glow(360, 980, 380, 'rgba(255,245,210,.28)');
  kidFig(360, 1120, 0.95, t, 1);
  // решётка ворот: тонкие прутья, мальчик виден сквозь них
  outlined(() => { rr(20, 470, 680, 22, 6, '#4a3a2a'); rr(20, 1000, 680, 22, 6, '#4a3a2a'); for (let i = 0; i < 9; i++) rr(40 + i * 80, 420, 14, 640, 5, '#5a4430'); }, 4);
  if (n >= 5) badge('ИХ НЕ ТРОЕ', 300, '#e2362b', '#fff', 1);
};
