// ДЕНЬ МИНУС 14 — сцены серии 6 «Генератор, который тебя выдаст» (+ кадры тизера серии 7)
function genBox(x, by, s, run, t = 0) {
  const j = run ? Math.sin(t * 40) * 2 : 0;
  outlined(() => { g.save(); g.translate(x + j, by); g.scale(s, s);
    rr(-150, -190, 300, 170, 16, '#e2362b'); rr(-130, -170, 170, 120, 10, '#2c2c30'); for (let i = 0; i < 5; i++) rect(-120, -160 + i * 22, 150, 8, '#444');
    circ(85, -110, 34, '#9aa0a6'); circ(85, -110, 14, '#555'); rr(-170, -24, 340, 26, 10, '#222'); rr(-160, -6, 30, 12, 4, '#222'); rr(130, -6, 30, 12, 4, '#222');
    rr(60, -230, 70, 40, 10, '#888');  // бак
    g.restore(); }, Math.max(3, 5 * s));
  if (run) for (let i = 0; i < 5; i++) { const k = ((t * 1.4 + i / 5) % 1); circ(x + 150 * s + k * 120 * s, by - 60 * s - k * 60 * s, (10 + k * 30) * s, `rgba(120,120,120,${0.45 * (1 - k)})`); }
}
function canister(x, by, s, col, label) {
  outlined(() => { g.save(); g.translate(x, by); g.scale(s, s);
    rr(-80, -220, 160, 220, 18, col); rr(-60, -250, 70, 40, 12, col); rr(30, -250, 34, 46, 8, '#333');
    rect(-60, -160, 120, 70, 'rgba(255,255,255,.85)'); g.restore(); }, Math.max(3, 5 * s));
  txt(label, x, by - 125 * s, `900 ${Math.round(26 * s)}px Arial Black, Arial`, '#222');
}
function houseSection(t, fogK) {
  // дом в разрезе: гараж слева, комнаты справа
  rect(0, 0, W, H, '#151821'); poly([40, 420, 360, 200, 680, 420], '#3a2d2a');
  rr(40, 420, 640, 640, 6, '#e6dccb'); rect(300, 420, 12, 640, '#8a7a6a'); rect(312, 740, 368, 12, '#8a7a6a');
  rect(40, 1060, 640, 30, '#555');
  // кровати и спящие
  rr(360, 640, 260, 80, 16, '#7a9cc6'); circ(390, 630, 26, '#edb98a'); rr(360, 960, 260, 80, 16, '#c67a8a'); circ(390, 950, 26, '#edb98a');
  for (const y of [600, 920]) { txt('z', 450 + Math.sin(t * 2) * 6, y - 20 - (t * 20 % 40), '900 30px Arial', '#556'); }
  // туман угарного газа
  if (fogK > 0) { g.save(); g.globalAlpha = 0.65 * fogK; for (let i = 0; i < 16; i++) { const x = 60 + ((i * 97 + t * 30) % 600), y = 480 + (i * 61) % 560; glow(x, y, 90 + (i % 3) * 30, 'rgba(150,150,160,.7)'); } g.restore(); }
}

// 1. Генератор в гараже (флешбек)
DRAW.garageCO = (t, d) => {
  houseSection(t, ease(t / d));
  genBox(170, 1040, 0.55, true, t);
  outlined(() => { rr(60, 760, 220, 280, 8, '#9aa3a8'); for (let i = 0; i < 6; i++) rect(60, 780 + i * 44, 220, 6, '#7d868b'); }, 4);
  g.globalAlpha = 0.3; rr(60, 760, 220, 280, 8, '#9aa3a8'); g.globalAlpha = 1;
  txt('ГАРАЖ', 170, 730, '900 30px Arial Black, Arial', '#c0392b');
};
// 2. Угарный газ невидим
DRAW.houseCO = (t, d) => {
  houseSection(t, 1);
  outlined(() => { g.save(); g.translate(360, 300); circ(0, 0, 120, '#fff'); g.restore(); }, 6);
  txt('CO', 360, 290, '900 90px Arial Black, Arial', '#555'); txt('👁‍🗨 ✖   👂 ✖', 360, 360, '34px Segoe UI Emoji', '#000');
};

// 4. Колодец заколочен на ночь
DRAW.wellBoard = (t) => {
  rect(0, 0, W, H, vgrad(0, 700, ['#b9e0f2', '#eef6f2'])); rect(0, 760, W, 520, GRASS);
  dachaHouse(580, 780, 0.55, {});
  g.save(); g.translate(330, 1080);
  rr(-160, -170, 320, 170, 18, '#8f8f8f'); rect(-160, -420, 22, 260, WOOD_D); rect(138, -420, 22, 260, WOOD_D); poly([-200, -410, 0, -520, 200, -410], ROOF);
  for (let i = 0; i < 3; i++) { g.save(); g.translate(0, -190 + i * 6); g.rotate((i - 1) * 0.12); outlined(() => rr(-190, -16, 380, 32, 6, '#b0885a'), 4); circ(-160, 0, 5, '#666'); circ(160, 0, 5, '#666'); g.restore(); }
  g.restore();
  const k = ease((t - 0.3) / 0.4); if (k > 0) { g.save(); g.translate(560, 980); g.rotate(-0.4); g.globalAlpha = k; outlined(() => { rr(-10, -70, 20, 90, 6, '#6b4c36'); rr(-50, -90, 100, 36, 8, '#555'); }, 4); g.restore(); g.globalAlpha = 1; }
};

// 5. Генератор крупно
DRAW.genIntro = (t) => {
  rect(0, 0, W, H, vgrad(0, 700, ['#b9e0f2', '#eef6f2'])); rect(0, 760, W, 520, GRASS);
  genBox(360, 1040, 1.6, false, t);
  outlined(() => { rr(430, 640, 200, 70, 35, '#2fb65a'); }, 4); txt('БЕНЗИН + ГАЗ', 530, 675, '900 22px Arial Black, Arial', '#fff');
  txt('⚡', 150, 420, '120px Segoe UI Emoji', '#000');
};

// 6. Схема двора: 6 метров, выхлоп от дома
DRAW.genDistance = (t, d) => {
  rect(0, 0, W, H, '#8fa865'); const r = rng(6); for (let i = 0; i < 60; i++) circ(r() * W, r() * H, 6 + r() * 14, 'rgba(60,90,40,.3)');
  outlined(() => { rr(60, 140, 340, 420, 10, '#c9a77a'); }, 6); poly([60, 140, 230, 60, 400, 140], ROOF);
  rect(170, 548, 80, 16, '#5a3a24'); rect(380, 260, 16, 90, '#bcd9e6');  // дверь и окно
  txt('ДОМ', 230, 360, '900 46px Arial Black, Arial', '#5a3d1e');
  const gx = 520, gy = 900;
  const k = ease(t / (d * 0.5));
  g.setLineDash([14, 10]); g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.arc(gx, gy, 330 * k, 0, 6.283); g.stroke(); g.setLineDash([]);
  genBox(gx, gy + 40, 0.45, true, t);
  line(gx - 20, gy - 20, 330, 560, '#ffd43b', 6); rr(400, 680, 150, 60, 30, '#ffd43b'); txt('≥ 6 м', 475, 711, '900 32px Arial Black, Arial', '#222');
  // выхлоп в сторону от дома
  const k2 = ease((t - d * 0.5) / 0.3); if (k2 > 0) { g.globalAlpha = k2; line(gx + 80, gy, gx + 180, gy + 120, '#e2362b', 10); poly([gx + 180, gy + 140, gx + 200, gy + 100, gx + 160, gy + 110], '#e2362b'); txt('ВЫХЛОП', gx + 120, gy + 190, '900 26px Arial Black, Arial', '#e2362b'); g.globalAlpha = 1; }
};

// 7. Датчик угарного газа
DRAW.coDetector = (t) => {
  room('#e6dccb', '#9a7350');
  const blink = Math.sin(t * 8) > 0;
  outlined(() => { circ(360, 520, 150, '#f4f4f4'); circ(360, 520, 120, '#e8e8e8'); }, 6);
  for (let i = 0; i < 5; i++) rect(290, 470 + i * 22, 140, 8, '#cfcfcf');
  circ(440, 460, 16, blink ? '#e2362b' : '#661f1a'); if (blink) glow(440, 460, 60, 'rgba(255,60,50,.5)');
  txt('CO', 360, 620, '900 44px Arial Black, Arial', '#555');
  outlined(() => { rr(300, 720, 120, 60, 10, '#333'); rr(310, 730, 70, 40, 6, '#2fb65a'); }, 4); txt('🔋', 455, 750, '40px Segoe UI Emoji', '#000');
};

// 8. Бензин: ~6 месяцев, со стабилизатором 1–2 года
DRAW.fuelGas = (t, d) => {
  rect(0, 0, W, H, vgrad(0, H, ['#dfe6ea', '#c3ccd2']));
  canister(240, 1000, 1.3, '#e2362b', 'БЕНЗИН');
  const k = ease((t - 0.3) / 0.4);
  g.save(); g.translate(520, 420); g.scale(k, k); circ(0, 0, 110, '#fff'); g.strokeStyle = '#e2362b'; g.lineWidth = 14; g.beginPath(); g.arc(0, 0, 96, -Math.PI / 2, -Math.PI / 2 + Math.PI * Math.min(1, t / 2)); g.stroke(); txt('~6 мес', 0, 6, '900 38px Arial Black, Arial', '#e2362b'); g.restore();
  const k2 = ease((t - d * 0.55) / 0.3); if (k2 > 0) { g.globalAlpha = k2; outlined(() => rr(440, 580, 160, 200, 20, '#2f6fb0'), 4); txt('СТАБИ-', 520, 655, '900 22px Arial Black, Arial', '#fff'); txt('ЛИЗАТОР', 520, 685, '900 22px Arial Black, Arial', '#fff'); rr(400, 800, 240, 70, 35, '#2fb65a'); txt('1–2 года', 520, 836, '900 34px Arial Black, Arial', '#fff'); g.globalAlpha = 1; }
};
// 9. Дизель: вода и микробы
DRAW.fuelDiesel = (t, d) => {
  rect(0, 0, W, H, vgrad(0, H, ['#dfe6ea', '#c3ccd2']));
  outlined(() => { rr(170, 360, 380, 640, 40, '#3a3f46'); ell(360, 360, 190, 40, '#4b525a'); }, 6);
  txt('ДИЗЕЛЬ', 360, 520, '900 50px Arial Black, Arial', '#ffd43b');
  const k = ease((t - 0.4) / 0.4);
  if (k > 0) { ell(360, 940, 160 * k, 40 * k, 'rgba(90,170,240,.85)'); txt('ВОДА', 360, 944, '900 30px Arial Black, Arial', '#fff');
    for (let i = 0; i < 9; i++) { const x = 230 + i * 30 + Math.sin(t * 3 + i) * 10, y = 860 - (i % 3) * 40 + Math.cos(t * 2 + i) * 8; circ(x, y, 10 * k, '#7cc456'); circ(x - 3, y - 3, 3 * k, '#2f5a24'); } }
  tick(560, 300, 1.1, false, ease((t - d * 0.5) / 0.3));
};
// 10. Газовый баллон: не портится
DRAW.fuelGasCyl = (t, d) => {
  rect(0, 0, W, H, vgrad(0, H, ['#dfe6ea', '#c3ccd2']));
  outlined(() => { rr(240, 420, 240, 560, 110, '#e2362b'); rr(320, 350, 80, 80, 14, '#888'); rr(300, 330, 120, 30, 10, '#666'); }, 6);
  txt('ГАЗ', 360, 700, '900 60px Arial Black, Arial', '#fff');
  bigLabel('∞', 230, '#2fb65a', ease((t - 0.3) / 0.3), 160);
  const k = ease((t - d * 0.55) / 0.3); if (k > 0) { g.globalAlpha = k; genBox(560, 1150, 0.5, false, t); rr(430, 1170, 260, 50, 25, '#2fb65a'); txt('2 ТОПЛИВА', 560, 1196, '900 24px Arial Black, Arial', '#fff'); g.globalAlpha = 1; }
};

// 12. Зомби поворачиваются на звук и идут к дому
DRAW.zombiesTurn = (t, d) => {
  rect(0, 0, W, H, vgrad(0, H, ['#070915', '#18142a'])); rect(0, 820, W, 460, '#141c12');
  dachaHouse(360, 820, 0.7, { lit: true });
  for (let i = 0; i < 5; i++) { const k = ((t * 1.3 + i / 5) % 1); g.strokeStyle = `rgba(255,200,120,${0.4 * (1 - k)})`; g.lineWidth = 5; g.beginPath(); g.arc(360, 760, 60 + k * 600, 0, 6.283); g.stroke(); }
  const r = rng(12);
  for (let i = 0; i < 12; i++) { const side = i % 2 ? 1 : -1, start = 40 + r() * 260, p = ease((t + r()) / (d + 1)); const x = side > 0 ? W + 40 - start * p * 1.6 : -40 + start * p * 1.6; zombie(clamp(x, -60, W + 60), 900 + (i % 4) * 60, 0.55 + (i % 4) * 0.08, t, i); }
  txt('🍽', 360, 300, '90px Segoe UI Emoji', '#000');
};

// 13. Генератор только днём, 1–2 часа → аккумуляторы
DRAW.schedule = (t, d) => {
  rect(0, 0, W, H, vgrad(0, 700, ['#9fd0ee', '#f3eedc'])); rect(0, 820, W, 460, GRASS);
  circ(560, 200, 70, '#ffd43b'); glow(560, 200, 200, 'rgba(255,220,100,.4)');
  g.save(); g.translate(200, 300); circ(0, 0, 120, '#fff'); g.strokeStyle = '#222'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 120, 0, 7); g.stroke();
  g.fillStyle = 'rgba(47,182,90,.6)'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 110, -Math.PI / 2, -Math.PI / 2 + Math.PI / 3); g.fill();
  line(0, 0, 0, -80, '#222', 7); line(0, 0, Math.cos(-Math.PI / 2 + t) * 60, Math.sin(-Math.PI / 2 + t) * 60, '#e2362b', 6); g.restore();
  txt('1–2 ЧАСА ДНЁМ', 200, 470, '900 30px Arial Black, Arial', '#2f5a24');
  genBox(220, 1060, 0.7, true, t);
  // аккумуляторы заряжаются
  const ch = (t / d) % 1;
  for (let i = 0; i < 2; i++) { outlined(() => { rr(430 + i * 130, 860, 110, 180, 12, '#333'); rr(455 + i * 130, 845, 60, 20, 6, '#555'); }, 4); rr(445 + i * 130, 1025 - 150 * ch, 80, 150 * ch, 6, '#2fb65a'); }
  line(330, 990, 430, 990, '#222', 6);
};
// 14. Ночью — солнечная панель и тихая станция
DRAW.solar = (t) => {
  rect(0, 0, W, H, vgrad(0, H, ['#0a0d1c', '#1b2238'])); rect(0, 860, W, 420, '#18220f');
  const r = rng(14); for (let i = 0; i < 70; i++) circ(r() * W, r() * 600, r() * 1.6 + 0.4, `rgba(255,255,255,${0.3 + 0.5 * Math.abs(Math.sin(t + i))})`);
  dachaHouse(470, 860, 0.75, { lit: true });
  g.save(); g.translate(500, 560); g.rotate(-0.25); outlined(() => { rr(-170, -60, 340, 120, 6, '#1f3f7a'); }, 5); for (let i = 1; i < 4; i++) rect(-170 + i * 85, -60, 4, 120, '#8fb3e0'); rect(-170, -2, 340, 4, '#8fb3e0'); g.restore();
  outlined(() => { rr(80, 920, 200, 150, 18, '#e6e6e6'); rr(100, 940, 90, 60, 8, '#2c2c30'); }, 5); txt('87%', 145, 972, '800 24px Consolas, monospace', '#2fb65a');
  txt('🔇', 230, 860, '60px Segoe UI Emoji', '#000');
  glow(470, 760, 200, 'rgba(255,210,120,.25)');
};
// 15. Тахмина с телефоном
DRAW.tahminaPhone = (t) => {
  room('#e1cfa8', '#8a6544'); rect(0, 0, W, H, 'rgba(20,20,60,.35)');
  drawAnya(360, 560, 2.0, { look: 4 });
  outlined(() => { g.save(); g.translate(430, 860); g.rotate(-0.25); rr(-60, -110, 120, 220, 18, '#151518'); rr(-50, -98, 100, 196, 12, '#9fd0ee'); g.restore(); }, 4);
  glow(430, 840, 160, 'rgba(160,210,255,.35)');
};
// 16. Тахмина читает новость вслух
DRAW.tahminaNews = (t) => {
  room('#e1cfa8', '#8a6544'); rect(0, 0, W, H, 'rgba(20,20,60,.4)');
  drawAnya(360, 560, 2.2, { talk: true });
  outlined(() => { g.save(); g.translate(400, 900); g.rotate(-0.15); rr(-70, -120, 140, 240, 20, '#151518'); rr(-58, -106, 116, 212, 12, '#f2f2f2'); rect(-58, -106, 116, 34, '#e2362b'); g.restore(); }, 4);
  glow(400, 880, 180, 'rgba(160,210,255,.3)');
};

// ---------- тизер серии 7 ----------
DRAW.doorStrike = (t) => {
  room('#d9c7a6', '#8a6544');
  outlined(() => { rr(170, 250, 380, 730, 8, '#7a5235'); rr(150, 230, 420, 30, 6, '#5a3a24'); rect(150, 230, 26, 760, '#5a3a24'); rect(544, 230, 26, 760, '#5a3a24'); }, 6);
  circ(500, 620, 16, '#d4af37');
  // разрез: короткий шуруп (красный) и длинный (зелёный)
  rr(560, 560, 120, 120, 10, 'rgba(255,255,255,.9)'); line(580, 600, 610, 600, '#e2362b', 8); line(580, 640, 670, 640, '#2fb65a', 8);
  const hit = (t % 1.2) < 0.15; if (hit) { rect(0, 0, W, H, 'rgba(255,255,255,.15)'); txt('БАМ!', 360, 420, '900 90px Arial Black, Arial', '#e2362b'); }
};
DRAW.tahminaNote = (t) => {
  room('#d4dde2', '#7d8a90');
  outlined(() => { rr(120, 760, 480, 200, 30, '#f2f2f2'); rr(140, 720, 160, 70, 24, '#ffffff'); }, 6);
  g.save(); g.translate(400, 790); g.rotate(-0.1); outlined(() => rr(-110, -80, 220, 160, 4, '#fff7c2'), 3); txt('Я за мамой.', 0, -20, '700 28px Segoe Print, Comic Sans MS, cursive', '#333'); txt('Не ищи.', 0, 26, '700 28px Segoe Print, Comic Sans MS, cursive', '#c0392b'); g.restore();
  glow(360, 300, 300, 'rgba(255,255,255,.3)');
};
