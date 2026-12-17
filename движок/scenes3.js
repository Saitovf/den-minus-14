// ДЕНЬ МИНУС 14 — сцены серии 3 «Вода, которой не будет»
const WATER = '#4fa3dc', WATER_D = '#2f7fb8', METAL = '#8d969b', METAL_D = '#5f686d', BARREL = '#2f6fb0';

// Сосед Палыч: кепка, седая борода, очки, телогрейка. Губы двигаются под голос, если o.talk
function drawPalych(cx, by, s, o = {}) { outlined(() => palychBody(cx, by, s, o), Math.max(3, 6 * s)); }
function palychBody(cx, by, s, o) {
  // Цельная фигура за забором: моделька Avataaars (голова + плечи), продолжение свитера вниз, руки из плеч, ладони на заборе
  const t = o.t || 0, lvl = o.talk ? talkLevel() : 0;
  const K = 1.25, B = -450, TOP = B - 280 * K, SW = '#3c4f5c', SW_D = '#2f3f4a', SKP = '#edb98a';
  g.save(); g.translate(cx, by); g.scale(s, s); g.rotate(Math.sin(t * 1.1) * 0.01);
  const br = Math.sin(t * 2) * 2; g.translate(0, -br);
  const arm = (sx, sy, ex, ey, hx, hy) => {
    g.strokeStyle = INK; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 54;
    g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.lineTo(hx, hy); g.stroke();
    g.strokeStyle = SW; g.lineWidth = 44; g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.lineTo(hx, hy); g.stroke();
    circ(hx, hy + 4, 27, INK); circ(hx, hy + 4, 23, SKP); for (let f = -1; f <= 1; f++) rr(hx + f * 11 - 5, hy + 10, 10, 20, 5, SKP);
  };
  // руки: от плеч вниз-в стороны, ладони лежат на заборе
  arm(-104, B - 50, -158, -340, -126, -246);
  arm(104, B - 50, 158, -340, 126, -246);
  // туловище: свитер уходит за забор
  g.fillStyle = SW; g.beginPath(); g.moveTo(-122, B - 30); g.lineTo(-122, B); g.lineTo(-110, 0); g.lineTo(110, 0); g.lineTo(122, B); g.lineTo(122, B - 30); g.closePath(); g.fill();
  inkLine([-60, B + 40, -60, -120], 3, SW_D); inkLine([60, B + 40, 60, -120], 3, SW_D);
  // моделька: голова, борода, очки, воротник
  const img = charImg('palych', o.face || (o.suspicious ? 'determined' : 'calm'), blinkNow(3), o.talk && lvl > 0.12);
  if (img) g.drawImage(img, -140 * K, TOP - lvl * 2, 280 * K, 280 * K);
  g.restore();
}
function fence(y, col = '#a88a62') { for (let x = -10; x < W; x += 46) { rr(x, y, 34, 220, 6, col); poly([x, y + 2, x + 17, y - 20, x + 34, y + 2], col); } rect(0, y + 40, W, 14, '#8a6e4a'); rect(0, y + 140, W, 14, '#8a6e4a'); }
function rainLines(t, a = 0.6, n = 90) { g.strokeStyle = `rgba(200,225,255,${a})`; g.lineWidth = 2; for (let i = 0; i < n; i++) { const x = (i * 97 + t * 120) % (W + 60) - 30, y = (i * 211 + t * 1500) % (H + 80) - 40; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 8, y + 44); g.stroke(); } }

// 1. Драка за воду у гидранта (флешбек)
DRAW.hydrant = (t) => {
  rect(0, 0, W, H, vgrad(0, 900, ['#2b2a33', '#4a3a36', '#6a4a3a']));
  skyline(61, 760, '#2a2428', '#6b5b4a');
  rect(0, 760, W, 520, '#3c3a3a'); rect(0, 760, W, 12, '#555');
  // гидрант со струёй
  g.save(); g.translate(360, 1000);
  rr(-40, -150, 80, 150, 14, '#c0392b'); rr(-55, -170, 110, 34, 12, '#a83224'); rr(-70, -100, 140, 34, 12, '#a83224');
  const fl = Math.sin(t * 20) * 6;
  g.fillStyle = 'rgba(140,200,255,.8)'; g.beginPath(); g.moveTo(60, -90); g.quadraticCurveTo(200, -150 + fl, 300, -20); g.lineTo(280, -10); g.quadraticCurveTo(200, -120 + fl, 60, -70); g.closePath(); g.fill();
  g.restore();
  ell(560, 1010, 140, 24, 'rgba(120,180,230,.5)');
  // толпа дерётся за воду
  for (let i = 0; i < 9; i++) { const x = 90 + i * 70 + Math.sin(t * 6 + i) * 12; silhouette(x, 1060 + (i % 2) * 30, 2.0 - (i % 3) * 0.2, '#1a1414', t * 8 + i); }
  for (let i = 0; i < 4; i++) { const x = ((i * 190 + t * 50) % (W + 200)) - 100; zombie(x, 800, 0.5, t, i + 5); }
};

// 4. Открытый погреб: пусто, царапины
DRAW.pit = (t) => {
  rect(0, 0, W, H, '#0b0907');
  g.save(); g.translate(360, 640);
  rr(-260, -300, 520, 600, 10, '#2a1f16');
  g.save(); g.beginPath(); g.rect(-230, -270, 460, 540); g.clip();
  rect(-230, -270, 460, 540, vgrad(-270, 270, ['#3b2d20', '#050403']));
  // лестница вниз
  for (let i = 0; i < 6; i++) { const y = -220 + i * 80, w = 140 - i * 12; rect(-w / 2, y, w, 14, '#6b4c36'); }
  rect(-80, -270, 14, 540, '#5b4230'); rect(66, -270, 14, 540, '#5b4230');
  // царапины на стенах
  const k = ease((t - 0.6) / 0.8);
  g.strokeStyle = 'rgba(220,200,170,.75)'; g.lineWidth = 4; g.lineCap = 'round';
  for (let s = 0; s < 2; s++) for (let i = 0; i < 4; i++) { const x = (s ? 120 : -200) + i * 18; g.beginPath(); g.moveTo(x, -120 + i * 6); g.lineTo(x + 10, -120 + i * 6 + 220 * k); g.stroke(); }
  g.restore();
  // откинутая крышка
  g.save(); g.translate(0, -300); g.scale(1, 0.25); rr(-260, -520, 520, 520, 8, '#5b4230'); g.restore();
  g.restore();
  glow(360, 520, 300, 'rgba(255,240,200,.16)');
};

// 5. Амир у колодца
DRAW.wellAmir = (t, d) => { DRAW.well(t, d); drawKir(590, 1290, 0.85, { face: 'determined', t }); };

// 6. Разрез колодца: электронасос без света
DRAW.pumpcut = (t, d) => {
  rect(0, 0, W, H, '#7a5a3c'); for (let i = 0; i < 60; i++) { const r = rng(i); circ(r() * W, 300 + r() * 980, 6 + r() * 12, 'rgba(0,0,0,.12)'); }
  rect(0, 0, W, 300, vgrad(0, 300, ['#b9e0f2', '#e9f4f0'])); rect(0, 280, W, 30, GRASS);
  rect(260, 300, 200, 980, '#3a2a1e'); rect(270, 300, 180, 980, '#1e1712');
  const lvl = 760; rect(270, lvl, 180, 520, WATER_D); for (let i = 0; i < 5; i++) line(280 + i * 36, lvl + 8 + Math.sin(t * 3 + i) * 3, 300 + i * 36, lvl + 8 + Math.sin(t * 3 + i) * 3, 'rgba(255,255,255,.5)', 3);
  // насос на дне, кабель вверх
  rr(320, 1050, 80, 140, 16, METAL); rect(350, 300, 8, 760, '#222'); rect(330, 300, 8, 760, '#666');
  // розетка/молния перечёркнута
  const k = ease((t - d * 0.4) / 0.3);
  g.save(); g.translate(130, 170); circ(0, 0, 70, '#ffd43b'); poly([-10, -45, 20, -45, 0, -5, 25, -5, -15, 50, 0, 5, -25, 5], '#222');
  if (k > 0) { g.strokeStyle = '#e2362b'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(-60, -60); g.lineTo(-60 + 120 * k, -60 + 120 * k); g.stroke(); }
  g.restore();
  if (k >= 1) { g.globalAlpha = 0.55; rect(270, 300, 180, lvl - 300, '#000'); g.globalAlpha = 1; txt('НЕТ ВОДЫ', 360, 560, '900 40px Arial Black, Arial', '#ff5a4e'); }
};

// 7. Ручная колонка
DRAW.handpump = (t) => {
  rect(0, 0, W, H, vgrad(0, 700, ['#b9e0f2', '#eef6f2'])); rect(0, 760, W, 520, GRASS);
  pine(80, 780, 1.2); dachaHouse(600, 800, 0.55, {});
  g.save(); g.translate(330, 1100);
  rr(-40, -420, 80, 420, 12, '#2f5a3a'); rr(-60, -440, 120, 50, 14, '#264a30'); rr(-70, -20, 140, 30, 10, '#264a30');
  rr(30, -330, 120, 34, 12, '#2f5a3a');
  // рычаг качается
  const a = Math.sin(t * 5) * 0.35;
  g.save(); g.translate(-20, -430); g.rotate(-0.4 + a); rr(-200, -12, 210, 24, 12, '#264a30'); circ(-200, 0, 18, '#1d3a25'); g.restore();
  // струя воды
  const flow = 0.5 + 0.5 * Math.sin(t * 5 - 1);
  g.fillStyle = `rgba(110,180,240,${0.5 + flow * 0.4})`; rr(128, -296, 18 + flow * 6, 280, 9, g.fillStyle);
  ell(150, -10, 70, 16, 'rgba(110,180,240,.6)');
  g.restore();
  rr(410, 1030, 120, 90, 10, METAL_D); ell(470, 1030, 60, 14, METAL); ell(470, 1032, 50, 10, WATER);
  tick(560, 520, 1.1, true, ease((t - 0.8) / 0.3));
};

// 8. Дождь по крыше: формула 1 мм × 1 м² = 1 л
DRAW.rainroof = (t, d) => {
  rect(0, 0, W, H, vgrad(0, 800, ['#5f6f7d', '#a9b7c2'])); rect(0, 860, W, 420, GRASS_D);
  dachaHouse(360, 900, 1.05, {});
  rainLines(t, 0.65);
  const k = ease((t - 0.5) / 0.4);
  if (k > 0) { g.save(); g.translate(360, 300); g.scale(0.8 + 0.2 * k, 0.8 + 0.2 * k); g.globalAlpha = k;
    rr(-300, -70, 600, 140, 30, 'rgba(255,255,255,.95)'); txt('1 мм × 1 м² = 1 л', 0, 4, '900 56px Arial Black, Arial', '#1f5f9a'); g.restore(); g.globalAlpha = 1; }
};

// 9. Бочка наполняется: счётчик до 800 л
DRAW.barrel = (t, d) => {
  rect(0, 0, W, H, vgrad(0, 800, ['#6f7f8c', '#b6c3cc'])); rect(0, 900, W, 380, GRASS_D);
  rainLines(t, 0.4, 60);
  // водосток с крыши
  rect(0, 300, 420, 30, '#5b3a2a'); rect(380, 300, 30, 300, METAL_D);
  const p = ease(t / (d * 0.9));
  g.save(); g.translate(400, 1050);
  rr(-150, -380, 300, 380, 30, BARREL); for (const y of [-330, -190, -50]) rr(-155, y, 310, 20, 10, '#24578c');
  g.save(); g.beginPath(); g.roundRect(-140, -370, 280, 360, 24); g.clip(); rect(-140, -10 - 360 * p, 280, 360 * p, 'rgba(120,190,250,.55)'); g.restore();
  g.restore();
  g.fillStyle = 'rgba(140,200,255,.85)'; rr(386, 600, 16, 90, 8, g.fillStyle);
  const L = Math.round(800 * p);
  rr(40, 420, 250, 120, 24, 'rgba(255,255,255,.95)'); txt(`${L} л`, 165, 482, '900 60px Arial Black, Arial', '#1f5f9a');
  txt('крыша 80 м² · дождь 10 мм', 360, 1180, '700 30px Segoe UI, Arial', '#fff');
};

// 10. Первый смыв мимо бочки
DRAW.firstflush = (t, d) => {
  rect(0, 0, W, H, '#e9eef0');
  g.strokeStyle = 'rgba(0,0,0,.05)'; g.lineWidth = 2; for (let x = 0; x < W; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  // крыша и труба
  poly([0, 220, 460, 220, 520, 160, 0, 160], '#6e4733'); rect(440, 220, 40, 260, METAL_D);
  // развилка: грязная вниз, чистая в бочку
  rect(440, 480, 40, 300, METAL_D); rect(480, 480, 120, 40, METAL_D); rect(560, 520, 40, 140, METAL_D);
  rr(500, 660, 160, 300, 20, BARREL); rr(380, 780, 160, 100, 12, '#8a6e4a');
  const p = (t * 0.8) % 1, dirty = t < d * 0.5;
  for (let i = 0; i < 6; i++) { const q = (p + i / 6) % 1; if (dirty) circ(460, 230 + q * 560, 9, 'rgba(120,90,50,.9)'); else { const y = 230 + q * 290; circ(y < 500 ? 460 : 460 + (y - 500) * 4, y < 500 ? y : 500, 9, 'rgba(90,170,240,.9)'); } }
  txt(dirty ? 'ГРЯЗЬ · ПЫЛЬ · ПОМЁТ' : 'ЧИСТАЯ — В БОЧКУ', 360, 1060, '900 38px Arial Black, Arial', dirty ? '#8a5a2a' : '#1f5f9a');
  tick(dirty ? 460 : 580, dirty ? 930 : 600, 1, !dirty, 1);
};

// 11. Кипячение: таймер 1:00
DRAW.boil = (t) => {
  room('#d8c3a0', '#8a6544');
  rr(140, 760, 440, 220, 16, '#ececec'); circ(360, 770, 90, '#333');
  glow(360, 780, 120, 'rgba(255,120,40,.5)');
  rr(230, 600, 260, 170, 20, METAL); rr(210, 600, 300, 26, 12, METAL_D); rect(490, 630, 70, 16, METAL_D);
  for (let i = 0; i < 12; i++) { const k = ((t * 1.2 + i / 12) % 1); circ(250 + (i * 23) % 220, 600 - k * 280, 10 + k * 26, `rgba(255,255,255,${0.5 * (1 - k)})`); }
  for (let i = 0; i < 8; i++) circ(260 + i * 28, 610 + Math.sin(t * 15 + i) * 4, 8, 'rgba(160,210,255,.9)');
  // таймер
  const sec = Math.min(60, Math.floor(t * 20));
  g.save(); g.translate(360, 300); circ(0, 0, 110, '#fff'); g.strokeStyle = '#e2362b'; g.lineWidth = 14; g.beginPath(); g.arc(0, 0, 96, -Math.PI / 2, -Math.PI / 2 + (sec / 60) * 6.283); g.stroke();
  txt(`0:${String(sec).padStart(2, '0')}`, 0, 6, '900 54px Consolas, monospace', '#222'); g.restore();
  txt('≥ 1 МИНУТЫ', 360, 470, '900 40px Arial Black, Arial', '#e2362b');
};

// 12. Отбеливатель: капли + 30 минут
DRAW.bleach = (t, d) => {
  rect(0, 0, W, H, vgrad(0, H, ['#dfe9ee', '#c9d6dc']));
  // бутылка
  g.save(); g.translate(230, 760); g.rotate(-0.6);
  rr(-70, -220, 140, 260, 30, '#f4f4f4'); rr(-30, -270, 60, 60, 10, '#3a7bd5'); rr(-60, -150, 120, 80, 10, '#3a7bd5'); txt('БЕЗ ЗАПАХА', 0, -110, '700 18px Segoe UI, Arial', '#fff');
  g.restore();
  // капли в банку
  for (let i = 0; i < 2; i++) { const k = ((t * 0.9 + i * 0.5) % 1); circ(380, 700 + k * 260, 9, 'rgba(240,240,200,.95)'); }
  rr(300, 900, 180, 230, 20, 'rgba(180,220,255,.55)'); rect(300, 940, 180, 190, 'rgba(110,180,240,.5)'); txt('1 Л', 390, 1050, '900 44px Arial Black, Arial', '#1f5f9a');
  rr(120, 260, 480, 110, 24, '#fff'); txt('2 КАПЛИ НА ЛИТР*', 360, 316, '900 42px Arial Black, Arial', '#1f5f9a');
  txt('*смотри % на этикетке', 360, 400, '600 24px Segoe UI, Arial', '#555');
  const k = ease((t - d * 0.55) / 0.3);
  if (k > 0) { g.save(); g.translate(580, 600); g.scale(k, k); circ(0, 0, 80, '#fff'); g.strokeStyle = '#222'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 80, 0, 7); g.stroke(); line(0, 0, 0, -55, '#222', 6); line(0, 0, Math.cos(t * 4) * 40, Math.sin(t * 4) * 40, '#e2362b', 5); txt('30 мин', 0, 120, '900 34px Arial Black, Arial', '#222'); g.restore(); }
};

// 13. Расчёт: 2 × 4 л × 365
DRAW.math = (t, d) => {
  rect(0, 0, W, H, vgrad(0, H, ['#1e2a3a', '#0f1622']));
  g.strokeStyle = 'rgba(255,255,255,.06)'; g.lineWidth = 2; for (let x = 0; x < W; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  const step = (i) => ease((t - 0.3 - i * d * 0.17) / 0.25);
  const items = [['👤👤', '2 человека'], ['💧', '× 4 литра'], ['📅', '× 365 дней']];
  items.forEach(([ic, lb], i) => { const k = step(i); if (k <= 0) return; g.globalAlpha = k; rr(110, 200 + i * 150, 500, 120, 24, 'rgba(255,255,255,.1)'); txt(ic, 200, 262 + i * 150, '54px Segoe UI Emoji', '#fff'); txt(lb, 430, 262 + i * 150, '900 40px Arial Black, Arial', '#cfe6ff'); g.globalAlpha = 1; });
  const k = step(3.2); if (k > 0) { g.save(); g.translate(360, 760); g.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); g.globalAlpha = k; txt('= 2 920 Л', 0, 0, '900 100px Arial Black, Arial', '#ffd43b'); g.restore(); g.globalAlpha = 1; }
};

// 14. Много бочек
DRAW.barrels = (t, d) => {
  rect(0, 0, W, H, vgrad(0, 700, ['#b9e0f2', '#eef6f2'])); rect(0, 700, W, 580, GRASS);
  dachaHouse(360, 720, 0.7, {});
  for (let i = 0; i < 9; i++) { const k = ease((t - 0.2 - i * 0.12) / 0.25); if (k <= 0) continue; const x = 110 + (i % 3) * 250, y = 900 + Math.floor(i / 3) * 140; g.save(); g.translate(x, y + (1 - k) * -300); outlined(() => { rr(-70, -150, 140, 150, 20, BARREL); rr(-74, -120, 148, 12, 6, '#24578c'); rr(-74, -45, 148, 12, 6, '#24578c'); ell(0, -150, 70, 16, '#3a82c8'); }, 4); g.restore(); }
};

// 15. Палыч заглядывает через забор (вечер)
DRAW.palych = (t) => {
  rect(0, 0, W, H, vgrad(0, 900, ['#2c2f55', '#b5675a', '#e6a36a']));
  circ(560, 640, 70, '#ffcf8a'); glow(560, 640, 220, 'rgba(255,190,120,.4)');
  rect(0, 820, W, 460, '#4f6a3e');
  const k = ease((t - 0.3) / 0.6);
  drawPalych(360, 1060 + (1 - k) * 260, 1.0, { t, look: -4 });
  fence(860, '#7d6548');
};
// 16. Палыч говорит
DRAW.palychTalk = (t) => {
  rect(0, 0, W, H, vgrad(0, 900, ['#2c2f55', '#b5675a', '#e6a36a'])); rect(0, 920, W, 360, '#4f6a3e');
  drawPalych(360, 1360, 1.45, { t, talk: true, suspicious: true });
  fence(1080, '#7d6548');
};
// 17. Палыч смотрит на колодец; колодец мрачнеет
DRAW.palychWell = (t, d) => {
  rect(0, 0, W, H, vgrad(0, 900, ['#141631', '#3a2a40', '#5a3a3a'])); rect(0, 820, W, 460, '#33452a');
  // колодец
  g.save(); g.translate(250, 1050);
  rr(-130, -150, 260, 150, 18, '#6f6f6f'); rect(-130, -360, 20, 220, WOOD_D); rect(110, -360, 20, 220, WOOD_D); poly([-170, -350, 0, -450, 170, -350], ROOF);
  ell(0, -150, 120, 26, '#0c0c0c'); glow(0, -150, 140 + Math.sin(t * 3) * 20, 'rgba(120,255,140,.22)');
  g.restore();
  drawPalych(560, 1220, 0.95, { t, look: -8, suspicious: true });
  fence(1000, '#5d4b37');
  const k = ease((t - d * 0.6) / 0.4); if (k > 0) { g.globalAlpha = k * 0.8; zEyes(250, 905, 0.6, t, 7, '160,255,160'); g.globalAlpha = 1; }
};
