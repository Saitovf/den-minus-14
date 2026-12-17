// ДЕНЬ МИНУС 14 — Сезон 2 · Серия 3: «Побег»

// рация (x, y — центр корпуса)
function radioBox(x, y, s, a = 0, lit = false) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
  outlined(() => { rr(-50, -120, 100, 220, 18, '#2b2f36'); rr(15, -210, 14, 100, 6, '#2b2f36'); rr(-32, -95, 64, 46, 8, lit ? '#c8ff9a' : '#6a8a5a'); for (let i = 0; i < 5; i++) rect(-32, -25 + i * 16, 64, 5, '#15171b'); }, 4);
  if (lit) glow(0, -72, 90, 'rgba(180,255,140,.5)');
  g.restore();
}
// легковушка сбоку (x — центр, by — земля)
function sideCar(x, by, s, col = '#5a7a8a', dmg = 0) {
  g.save(); g.translate(x, by); g.scale(s, s);
  outlined(() => { rr(-190, -100, 380, 90, 28, col); poly([-120, -100, -80, -175, 90, -175, 130, -100], col); rr(-70, -165, 70, 55, 8, '#2a3a44'); rr(15, -165, 70, 55, 8, '#2a3a44'); circ(-115, -10, 40, '#222'); circ(115, -10, 40, '#222'); }, 5);
  if (dmg) { g.strokeStyle = 'rgba(230,240,250,.85)'; g.lineWidth = 2.5; const r = rng(3); for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(50, -138); g.lineTo(50 + (r() - 0.5) * 70, -138 + (r() - 0.5) * 50); g.stroke(); } poly([-20, -95, 10, -70, -10, -40, -40, -60], 'rgba(0,0,0,.35)'); }
  g.restore();
}
// улица: дома и асфальт
function street(c1 = '#1a1c26', c2 = '#2c2a32') {
  rect(0, 0, W, H, vgrad(0, H, [c1, c2]));
  for (let i = 0; i < 5; i++) outlined(() => rr(i * 160 - 30, 240 + (i % 2) * 90, 150, 760, 6, i % 2 ? '#2e323c' : '#262a33'), 4);
  rect(0, 980, W, 300, '#202024'); for (let i = 0; i < 6; i++) rect(i * 140 + 20, 1120, 70, 10, 'rgba(255,255,255,.25)');
}
function badge(text, y, bg = '#e2362b', fg = '#fff', k = 1) { if (k <= 0) return; g.save(); g.translate(360, y); g.scale(k, k); const w = Math.max(260, text.length * 30 + 60); rr(-w / 2, -48, w, 96, 22, bg); txt(text, 0, 4, '900 46px Arial Black, Arial', fg); g.restore(); }

// 1. Толпа идёт прямо на нас — видна с первого кадра
DRAW.hordeClose = (t, d) => {
  street('#1a0a10', '#3a1a1e'); glow(360, 300, 420, `rgba(255,40,40,${0.18 + 0.1 * Math.sin(t * 10)})`);
  const p = ease(t / Math.max(1, d));
  horde(90, 560 + p * 120, 1000 + p * 180, t, 21, true);
  amirSmall(250, 1270, 0.62, t, { face: 'scared' }); drawTahmina(470, 1270, 0.6, { t, look: 4 });
  badge('ОНИ ИДУТ!', 190, '#e2362b', '#fff', ease((t - 0.2) / 0.25));
};
// 2. Путь к машине перекрыт толпой
DRAW.blockedPath = (t, d) => {
  street('#202430', '#30303a');
  sideCar(560, 1000, 0.7);
  g.setLineDash([16, 12]); g.strokeStyle = '#ffd43b'; g.lineWidth = 7; g.beginPath(); g.moveTo(120, 1150); g.quadraticCurveTo(330, 900, 520, 990); g.stroke(); g.setLineDash([]);
  horde(45, 880, 1140, t, 22, true, 40);
  const k = ease((t - d * 0.4) / 0.25);
  if (k > 0) { g.save(); g.translate(330, 960); g.scale(k, k); g.strokeStyle = '#e2362b'; g.lineWidth = 26; g.beginPath(); g.moveTo(-90, -90); g.lineTo(90, 90); g.moveTo(90, -90); g.lineTo(-90, 90); g.stroke(); g.restore(); }
  badge('СКВОЗЬ ТОЛПУ = ☠', 200, 'rgba(0,0,0,.7)', '#ff5a4e', ease(t / 0.3));
};
// 3. Идея: две рации
DRAW.radioIdea = (t, d) => {
  rect(0, 0, W, H, vgrad(0, H, ['#1c1e2a', '#3a3440'])); glow(360, 560, 420, 'rgba(255,220,140,.22)');
  drawKir(360, 1280, 1.05, { face: 'determined', t, talk: true });
  const k = ease((t - d * 0.35) / 0.3);
  if (k > 0) { g.save(); g.globalAlpha = k; radioBox(110, 760, 0.8, -0.15); radioBox(610, 760, 0.8, 0.15); txt('×2', 610, 560, '900 70px Arial Black, Arial', '#ffd43b'); g.restore(); }
  txt('💡', 600, 200, '100px Segoe UI Emoji', '#000');
};
// 4. Рация на крыше брошенной машины, громкость на максимум
DRAW.radioRoof = (t, d) => {
  street('#161820', '#26262c');
  sideCar(360, 1060, 1.1, '#6a5a4a');
  radioBox(360, 1060 - 175 * 1.1 - 110, 0.75);
  const k = Math.min(1, t / (d * 0.7));
  rr(170, 300, 380, 60, 30, 'rgba(0,0,0,.6)'); rr(180, 310, 360 * k, 40, 20, k > 0.95 ? '#e2362b' : '#ffd43b');
  txt('🔊 ГРОМКОСТЬ', 360, 260, '900 40px Arial Black, Arial', '#fff'); if (k > 0.95) txt('MAX', 360, 412, '900 54px Arial Black, Arial', '#e2362b');
};
// 5. Прячемся за мусорными баками
DRAW.hideBins = (t) => {
  street('#12141c', '#1e1e24');
  horde(20, 520, 640, t, 23, true);
  for (const x of [130, 360, 590]) outlined(() => { rr(x - 105, 640, 210, 300, 14, '#2f5a3a'); rr(x - 115, 615, 230, 46, 12, '#244a2e'); }, 5);
  amirSmall(250, 1260, 0.6, t, { face: 'scared' }); drawTahmina(440, 1260, 0.58, { t, look: 2 });
  radioBox(520, 1060, 0.45, 0.2);
  txt('🤫', 360, 360, '90px Segoe UI Emoji', '#000');
};
// 6. Тахмина: «Готов? Жму на кнопку!»
DRAW.tahminaPress = (t) => {
  rect(0, 0, W, H, vgrad(0, H, ['#14161e', '#2e2a34'])); glow(360, 520, 420, 'rgba(255,220,170,.22)');
  drawAnya(360, 560, 2.3, { talk: true });
  const press = Math.floor(t * 2) % 2;
  radioBox(560, 900, 1.0, 0.15, press);
  const k = (t * 1.5) % 1; g.strokeStyle = `rgba(124,242,255,${1 - k})`; g.lineWidth = 6; g.beginPath(); g.arc(585, 700, 20 + k * 80, -2.4, -0.7); g.stroke();
};
// 7. Рация орёт на всю улицу
DRAW.radioBlast = (t) => {
  street('#161820', '#26262c');
  const sh = Math.sin(t * 60) * 4;
  sideCar(360, 1060, 1.1, '#6a5a4a');
  radioBox(360 + sh, 1060 - 175 * 1.1 - 110, 0.75, 0, true);
  for (let i = 0; i < 5; i++) { const k = (t * 1.6 + i / 5) % 1; g.strokeStyle = `rgba(255,220,90,${0.8 * (1 - k)})`; g.lineWidth = 8; g.beginPath(); g.arc(360, 760, 40 + k * 520, 0, 6.283); g.stroke(); }
  txt('ШШШ-ТРРР!', 360 + sh, 250, '900 64px Arial Black, Arial', '#ffd43b');
};
// 8. Толпа поворачивает — от нас, к рации
DRAW.hordeLure = (t, d) => {
  street('#1a0a10', '#30161a');
  const p = ease(t / Math.max(1, d));
  radioBox(600, 640, 0.55, 0, Math.floor(t * 4) % 2);
  horde(80, 700, 1150, t, 24, true, p * 260);
  g.save(); g.translate(360 - 40 + p * 40, 480); outlined(() => { rr(-160, -26, 220, 52, 10, '#ffd43b'); poly([60, -70, 170, 0, 60, 70], '#ffd43b'); }, 4); g.restore();
  badge('ОТ НАС!', 340, '#2fb65a', '#fff', ease((t - d * 0.3) / 0.25));
};
// 9. Бежим двести метров
DRAW.sprint = (t, d) => {
  rect(0, 0, W, H, vgrad(0, H, ['#5a6a80', '#8a8078'])); rect(0, 980, W, 300, '#3a3a40');
  for (let i = 0; i < 6; i++) { const x = ((i * 160 - t * 900) % (W + 200) + W + 200) % (W + 200) - 100; outlined(() => rr(x, 300 + (i % 2) * 70, 140, 680, 6, '#4c505c'), 4); }
  for (let i = 0; i < 8; i++) { const y = 500 + i * 80, x = ((i * 97 - t * 1400) % W + W) % W; line(x, y, x + 120, y, 'rgba(255,255,255,.35)', 4); }
  const b = Math.abs(Math.sin(t * 12)) * 14;
  amirSmall(260, 1220 - b, 0.7, t, { face: 'determined' }); drawTahmina(460, 1220 - (14 - b), 0.68, { t, look: 1 });
  const m = Math.max(0, Math.round(200 * (1 - Math.min(1, t / Math.max(1, d))))); badge(m + ' м', 200, '#ffd43b', '#222');
};
// 10. Мотор не заводится
DRAW.carNoStart = (t, d) => {
  rect(0, 0, W, H, '#0c0d12');
  outlined(() => { rr(60, 760, 600, 520, 40, '#1e2128'); }, 5);
  g.save(); g.translate(360, 900); outlined(() => { g.strokeStyle = '#2b2f38'; g.lineWidth = 34; g.beginPath(); g.arc(0, 0, 170, 0, 6.283); g.stroke(); rr(-24, -10, 48, 180, 10, '#2b2f38'); }, 4); g.restore();
  const k = ease((t - d * 0.3) / 0.2);
  g.save(); g.translate(520, 1150); g.rotate(k * 0.9); outlined(() => { rr(-14, -60, 28, 70, 6, '#c9ced3'); circ(0, 20, 26, '#444'); }, 3); g.restore();
  if (t > d * 0.55) { const on = Math.floor(t * 5) % 2; circ(220, 700, 26, on ? '#ff3b2b' : '#4a0e0a'); circ(500, 700, 26, on ? '#ffb02b' : '#4a300a'); badge('НЕ ЗАВОДИТСЯ', 230, '#e2362b', '#fff', ease((t - d * 0.55) / 0.2)); }
  rect(0, 0, W, 640, 'rgba(30,40,55,.5)'); horde(14, 380, 600, t, 25, true);
};
// 11. Зомби бьёт в стекло
DRAW.zombieWindow = (t, d) => {
  rect(0, 0, W, H, vgrad(0, H, ['#1a1e28', '#0c0d12']));
  const hit = d * 0.5, k = ease(Math.min(1, t / hit));
  zombie(360, 1420 - k * 160, 3.2 + k * 0.8, t, 40); zEyes(360, 1420 - k * 160 - (3.2 + k * 0.8) * 190, 1.2, t, 40, '255,40,40');
  outlined(() => { rect(0, 0, W, 60, '#14161c'); rect(0, 1080, W, 200, '#14161c'); rect(0, 0, 50, H, '#14161c'); rect(W - 50, 0, 50, H, '#14161c'); }, 0);
  rect(50, 60, W - 100, 1020, 'rgba(150,180,210,.08)');
  if (t > hit) { g.strokeStyle = 'rgba(235,245,255,.9)'; g.lineWidth = 3; const r = rng(11); for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(380, 560); let x = 380, y = 560; for (let q = 0; q < 4; q++) { x += (r() - 0.5) * 200; y += (r() - 0.5) * 200; g.lineTo(x, y); } g.stroke(); }
    const f = 1 - Math.min(1, (t - hit) / 0.3); if (f > 0) rect(0, 0, W, H, `rgba(255,255,255,${0.5 * f})`); txt('БАМ!', 360, 260, '900 90px Arial Black, Arial', '#ff3b2b'); }
};
// 12. Завёлся — газ в пол
DRAW.engineStart = (t, d) => {
  rect(0, 0, W, H, vgrad(0, H, ['#1e1a24', '#3a2a22']));
  const on = t > d * 0.3;
  g.save(); g.translate(360, 760); outlined(() => { circ(0, 0, 220, '#1a1c22'); }, 5);
  for (let i = 0; i <= 8; i++) { const a = Math.PI * (0.8 + i * 0.175); line(Math.cos(a) * 180, Math.sin(a) * 180, Math.cos(a) * 205, Math.sin(a) * 205, i > 6 ? '#e2362b' : '#ddd', 6); }
  const v = on ? Math.min(1, (t - d * 0.3) / 0.6) * (0.92 + 0.05 * Math.sin(t * 30)) : 0.02; const a = Math.PI * (0.8 + v * 1.4);
  line(0, 0, Math.cos(a) * 170, Math.sin(a) * 170, '#ff5a2b', 10); circ(0, 0, 20, '#ff5a2b'); g.restore();
  if (on) { circ(250, 1080, 22, '#2fb65a'); badge('ЗАВЁЛСЯ!', 330, '#2fb65a', '#fff', ease((t - d * 0.3) / 0.2)); }
};
// 13. Вырвались, машина помята
DRAW.escapeRoad = (t) => {
  rect(0, 0, W, H, vgrad(0, 800, ['#6a7a98', '#e0a878'])); rect(0, 800, W, 480, '#5a6a44'); poly([300, 800, 420, 800, 720, 1280, 0, 1280], '#7a7a7a');
  const bob = Math.sin(t * 16) * 3;
  sideCar(360, 1110 + bob, 1.0, '#5a7a8a', 1);
  for (let i = 0; i < 4; i++) { const q = (t * 2 + i / 4) % 1; circ(150 - q * 140, 1080 - q * 40, 14 + q * 26, `rgba(200,190,170,${0.5 * (1 - q)})`); }
  horde(10, 760, 820, t, 26, false, -200 - t * 40);
};
// 14. Урок: обычная машина толпу не выдержит
DRAW.lessonCar = (t, d) => {
  rect(0, 0, W, H, vgrad(0, H, ['#24201a', '#3a2e22']));
  rr(60, 180, 600, 120, 22, 'rgba(0,0,0,.55)'); txt('УРОК', 360, 226, '900 48px Arial Black, Arial', '#ffd43b'); txt('обычная машина толпу не выдержит', 360, 274, '700 26px Segoe UI, Arial', '#e8dcc4');
  sideCar(360, 860, 1.15, '#5a7a8a', 1);
  const k = ease((t - d * 0.3) / 0.25); if (k > 0) { g.save(); g.translate(360, 700); g.scale(k, k); g.strokeStyle = '#e2362b'; g.lineWidth = 24; g.beginPath(); g.moveTo(-170, -130); g.lineTo(170, 130); g.moveTo(170, -130); g.lineTo(-170, 130); g.stroke(); g.restore(); }
  for (let i = 0; i < 5; i++) zombie(80 + i * 140, 1250, 0.45, t, 50 + i);
};
// 15. Гараж инкассаторов
DRAW.bankGarage = (t) => {
  rect(0, 0, W, H, vgrad(0, H, ['#0d0f18', '#1e2230'])); rect(0, 1000, W, 280, '#1a1a1e');
  outlined(() => { rr(60, 380, 600, 620, 8, '#3a3f46'); rr(110, 560, 500, 440, 6, '#2a2e34'); for (let i = 0; i < 8; i++) rect(110, 580 + i * 52, 500, 8, '#22252b'); }, 6);
  rr(110, 400, 500, 100, 10, '#1b2530'); txt('ИНКАССАЦИЯ', 360, 452, '900 50px Arial Black, Arial', '#7cf2ff');
  const on = Math.floor(t * 2) % 2; if (on) glow(360, 450, 260, 'rgba(124,242,255,.15)');
  txt('🛡️', 360, 250, '100px Segoe UI Emoji', '#000');
};
// тизер: глаза в тёмном гараже
DRAW.garageEyes = (t) => {
  rect(0, 0, W, H, '#05060a');
  for (let i = 0; i < 8; i++) rect(0, 300 + i * 90, W, 10, '#101216');
  for (let i = 0; i < 4; i++) { const r = rng(i + 70); zEyes(120 + r() * 480, 600 + r() * 400, 0.8, t, i + 70, '255,40,40'); }
};
