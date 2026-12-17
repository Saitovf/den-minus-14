// ДЕНЬ МИНУС 14 — сцены серии 2 «Дом, который не найдут»
const WOOD = '#9a6a3c', WOOD_D = '#7a5230', ROOF = '#5b3a2a', GRASS = '#7fa35a', GRASS_D = '#5e8443';

// Дачный домик: (x, by) — центр и земля, s — масштаб
function dachaHouse(x, by, s, o = {}) { outlined(() => dachaBody(x, by, s, o), Math.max(3, 6 * s)); }
function dachaBody(x, by, s, o) {
  g.save(); g.translate(x, by); g.scale(s, s);
  rr(-150, -230, 300, 230, 6, WOOD);
  for (let y = -220; y < 0; y += 22) rect(-150, y, 300, 3, WOOD_D);
  poly([-180, -225, 0, -370, 180, -225], ROOF); poly([-150, -225, 0, -340, 150, -225], '#6e4733');
  rect(70, -345, 34, 80, '#6d6d6d');
  if (o.smoke) for (let i = 0; i < 4; i++) { const k = ((o.t || 0) * 0.5 + i / 4) % 1; circ(87 + Math.sin(k * 6 + i) * 10, -360 - k * 160, 14 + k * 22, `rgba(220,220,220,${0.5 * (1 - k)})`); }
  rr(-40, -140, 70, 140, 4, '#5a3a24'); circ(18, -70, 5, '#d4b04a');
  const win = (wx, wy) => { rr(wx, wy, 60, 60, 4, o.lit ? '#ffd27a' : '#bcd9e6'); rect(wx + 28, wy, 4, 60, '#fff'); rect(wx, wy + 28, 60, 4, '#fff'); if (o.lit) glow(wx + 30, wy + 30, 90, 'rgba(255,200,100,.3)'); };
  win(-125, -170); win(65, -170); win(-30, -310 + 20);
  g.restore();
}
function tick(x, y, s, ok, k = 1) {
  g.save(); g.translate(x, y); g.scale(s * k, s * k);
  circ(0, 0, 30, ok ? '#2fb65a' : '#e2362b');
  g.strokeStyle = '#fff'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath();
  if (ok) { g.moveTo(-13, 0); g.lineTo(-3, 11); g.lineTo(14, -10); } else { g.moveTo(-11, -11); g.lineTo(11, 11); g.moveTo(11, -11); g.lineTo(-11, 11); }
  g.stroke(); g.restore();
}
function card(x, y, w, h, title, col = '#e2362b') {
  rr(x, y, w, h, 18, 'rgba(255,255,255,.95)'); rr(x, y, w, 58, 18, col); rect(x, y + 40, w, 18, col);
  txt(title, x + w / 2, y + 30, '900 30px Arial Black, Arial', '#fff');
}
function pine(x, by, s, c = '#3e6b3a') { poly([x, by - 160 * s, x - 55 * s, by - 40 * s, x + 55 * s, by - 40 * s], c); poly([x, by - 210 * s, x - 42 * s, by - 100 * s, x + 42 * s, by - 100 * s], c); rect(x - 8 * s, by - 40 * s, 16 * s, 40 * s, '#5a3a24'); }

// 1. Коттеджи у трассы ночью (флешбек)
DRAW.cottages = (t) => {
  rect(0, 0, W, H, vgrad(0, 900, ['#0d0b18', '#2a1622', '#4a1d1a']));
  glow(560, 520, 380, 'rgba(255,90,40,.28)');
  // трасса
  poly([0, 980, W, 820, W, 900, 0, 1080], '#2a2a30');
  for (let i = 0; i < 9; i++) { const k = ((i / 9) + t * 0.08) % 1; circ(lerp(-40, W + 40, k), lerp(1030, 860, k), 6, '#ffeeb0'); glow(lerp(-40, W + 40, k), lerp(1030, 860, k), 30, 'rgba(255,240,180,.4)'); }
  // коттеджи
  [[140, 800, 0.9], [420, 760, 1.05], [640, 720, 0.8]].forEach(([x, y, s], i) => {
    g.save(); g.translate(x, y); g.scale(s, s);
    rr(-120, -200, 240, 200, 4, '#cbbfa8'); rect(-130, -215, 260, 20, '#8f8577');
    for (let k = 0; k < 2; k++) { const wx = -95 + k * 110; rr(wx, -170, 80, 90, 4, (i + k) % 2 ? '#ff9a3c' : '#1b1b22'); if ((i + k) % 2) glow(wx + 40, -125, 90, 'rgba(255,140,40,.45)'); }
    rr(-30, -80, 60, 80, 3, '#3a2c22');
    g.restore();
  });
  // толпа идёт к домам
  for (let i = 0; i < 12; i++) { const x = ((i * 97 + t * 40) % (W + 160)) - 80; zombie(x, 960 - (x / W) * 120 + (i % 3) * 12, 0.45 + (i % 3) * 0.06, t, i); }
};

// 2. Поток по трассе сверху (флешбек)
DRAW.flow = (t) => {
  rect(0, 0, W, H, '#33402f');
  const r = rng(31); for (let i = 0; i < 60; i++) circ(r() * W, r() * H, 10 + r() * 20, 'rgba(20,30,18,.55)');
  rect(0, H - 220, W, 220, '#2a272c'); const r2 = rng(7);
  for (let y = H - 210; y < H; y += 40) for (let x = 10; x < W; x += 52) { rect(x, y, 42, 30, '#3d3840'); if (r2() < 0.2) glow(x + 20, y + 15, 50, 'rgba(255,110,40,.5)'); }
  rect(310, -20, 100, H, '#3b3b40'); rect(308, -20, 4, H, '#ddd'); rect(408, -20, 4, H, '#ddd');
  txt('ТРАССА', 360, 60, '900 28px Arial Black, Arial', 'rgba(255,255,255,.7)');
  // коттеджи вдоль трассы
  [[200, 300], [520, 420], [190, 620], [530, 760]].forEach(([x, y], i) => { rr(x - 50, y - 40, 100, 80, 6, '#cbbfa8'); const inv = ease((t - 0.6 - i * 0.35) / 0.8); if (inv > 0) { g.globalAlpha = inv; rr(x - 50, y - 40, 100, 80, 6, 'rgba(200,30,30,.75)'); g.globalAlpha = 1; } });
  // точки-толпа
  for (let i = 0; i < 220; i++) { const lane = (i % 7) - 3, y = H - 230 - ((i * 23 + t * 120 * (0.6 + (i % 5) * 0.1)) % (H - 200)); let x = 360 + lane * 12 + Math.sin(i) * 6;
    const tgt = [[200, 300], [520, 420], [190, 620], [530, 760]].find(([hx, hy]) => Math.abs(y - hy) < 90);
    if (tgt && i % 3 === 0) x = lerp(x, tgt[0], clamp((90 - Math.abs(y - tgt[1])) / 90));
    circ(x, y, 4.5, '#0a0a0a'); }
  // далёкий домик в лесу — нетронут
  for (let i = 0; i < 8; i++) circ(600 + (i % 4) * 26, 110 + Math.floor(i / 4) * 30, 22, '#2d4a2a');
  rr(612, 140, 46, 36, 5, '#c79a5a'); glow(635, 158, 70, 'rgba(120,255,140,.25)');
};

// 4. Продажа машины
DRAW.carsale = (t) => {
  rect(0, 0, W, H, vgrad(0, 900, ['#bfe0f0', '#e9f2ee']));
  skyline(41, 820, '#c9d3d8', '#e4ecef');
  rect(0, 820, W, 460, '#9a9a96'); rect(0, 980, W, 300, '#6c6c6a');
  // машина
  g.save(); g.translate(250, 970);
  rr(-200, -120, 400, 90, 30, '#c0392b'); poly([-120, -120, -80, -200, 90, -200, 140, -120], '#c0392b'); poly([-100, -125, -70, -185, 0, -185, 0, -125], '#bfe0f0'); poly([12, -125, 12, -185, 80, -185, 120, -125], '#bfe0f0');
  circ(-110, -30, 42, '#222'); circ(-110, -30, 18, '#aaa'); circ(120, -30, 42, '#222'); circ(120, -30, 18, '#aaa');
  g.restore();
  // табличка продано
  const k = ease((t - 0.8) / 0.3);
  if (k > 0) { g.save(); g.translate(250, 760); g.rotate(-0.15); g.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); g.globalAlpha = k;
    rr(-150, -50, 300, 100, 10, 'rgba(255,255,255,.9)'); g.strokeStyle = '#e2362b'; g.lineWidth = 8; g.strokeRect(-140, -40, 280, 80);
    txt('ПРОДАНО −50%', 0, 2, '900 34px Arial Black, Arial', '#e2362b'); g.restore(); g.globalAlpha = 1; }
  drawKir(560, 1260, 0.95, { face: 'determined', t });
  // пачка денег в руке
  g.save(); g.translate(470, 1010); g.rotate(-0.2 + Math.sin(t * 3) * 0.05);
  for (let i = 0; i < 4; i++) rr(-55, -30 - i * 7, 110, 50, 6, i % 2 ? '#5f9e5f' : '#6fb36f');
  txt('$', 0, -30, '900 34px Arial Black, Arial', '#e8ffe8'); g.restore();
};

// 6. Шесть правил
DRAW.rules = (t) => {
  rect(0, 0, W, H, vgrad(0, H, ['#1e2a3a', '#0f1622']));
  g.strokeStyle = 'rgba(255,255,255,.06)'; g.lineWidth = 2; for (let x = 0; x < W; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  // чертёж домика
  g.strokeStyle = '#8fd3ff'; g.lineWidth = 5; g.beginPath(); g.moveTo(200, 620); g.lineTo(200, 430); g.lineTo(360, 300); g.lineTo(520, 430); g.lineTo(520, 620); g.closePath(); g.stroke();
  g.strokeRect(330, 520, 60, 100); g.strokeRect(235, 460, 60, 50); g.strokeRect(425, 460, 60, 50);
  const k = ease(t / 0.4);
  g.save(); g.translate(360, 760); g.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k); g.globalAlpha = k;
  txt('6 ПРАВИЛ', 0, 0, '900 92px Arial Black, Arial', '#ffd43b'); txt('дома для выживания', 0, 70, '700 34px Segoe UI, Arial', '#cfe6ff'); g.restore(); g.globalAlpha = 1;
  ['🛣️', '⛰️', '💧', '🔥', '🧱', '🌱'].forEach((ic, i) => { const a = ease((t - 0.4 - i * 0.12) / 0.25); if (a <= 0) return; g.globalAlpha = a; rr(70 + i * 100, 200, 80, 80, 16, 'rgba(255,255,255,.12)'); txt(ic, 110 + i * 100, 242, '44px Segoe UI Emoji', '#fff'); g.globalAlpha = 1; });
};

// 7. Карта: 50 км от города
DRAW.map50 = (t, d) => {
  rect(0, 0, W, H, '#8ea476'); const r = rng(50); for (let i = 0; i < 90; i++) circ(r() * W, r() * H, 8 + r() * 18, 'rgba(60,90,50,.35)');
  // лес вверху
  for (let i = 0; i < 30; i++) circ(380 + r() * 340, 80 + r() * 260, 24 + r() * 14, '#3f6b3a');
  // город внизу
  circ(250, 1120, 200, '#9a958c'); const r2 = rng(3); for (let y = 940; y < 1300; y += 32) for (let x = 60; x < 450; x += 32) if (Math.hypot(x - 250, y - 1120) < 185) rect(x, y, 26, 26, r2() < 0.5 ? '#77726a' : '#86817a');
  // трасса
  line(250, 1120, 180, -50, '#e2362b', 26); txt('ТРАССА', 120, 560, '900 26px Arial Black, Arial', '#e2362b');
  // грунтовка
  const p = ease(t / (d * 0.7));
  g.setLineDash([18, 14]); g.strokeStyle = '#b07a45'; g.lineWidth = 12; g.beginPath(); g.moveTo(220, 700); g.quadraticCurveTo(450, 640, 520, 420); g.quadraticCurveTo(560, 300, 590, 230); g.stroke(); g.setLineDash([]);
  // дом
  rr(560, 190, 70, 56, 6, '#c79a5a'); poly([550, 195, 595, 150, 640, 195], ROOF); glow(595, 210, 90, 'rgba(255,240,150,.4)');
  // линейка расстояния
  g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.moveTo(300, 960); g.lineTo(lerp(300, 580, p), lerp(960, 270, p)); g.stroke();
  if (p > 0.5) { const a = (p - 0.5) * 2; g.globalAlpha = a; rr(390, 560, 200, 80, 40, '#ffd43b'); txt('50 КМ', 490, 602, '900 44px Arial Black, Arial', '#222'); g.globalAlpha = 1; }
};

// 8. Низина у реки vs пригорок
DRAW.hill = (t, d) => {
  rect(0, 0, W, H, vgrad(0, 800, ['#a9d6f0', '#e8f4f8']));
  // холм справа
  g.fillStyle = GRASS; g.beginPath(); g.moveTo(260, 1000); g.quadraticCurveTo(520, 440, W + 40, 500); g.lineTo(W + 40, 1300); g.lineTo(260, 1300); g.closePath(); g.fill();
  // низина слева
  rect(0, 900, 420, 400, GRASS_D);
  const flood = ease(t / (d * 0.6));
  dachaHouse(150, 905, 0.55, {});
  rect(0, 1000 - flood * 120, 430, 400, 'rgba(70,130,190,.82)');
  for (let i = 0; i < 6; i++) line(20 + i * 70, 1000 - flood * 120 + 10 + Math.sin(t * 3 + i) * 4, 60 + i * 70, 1000 - flood * 120 + 10 + Math.sin(t * 3 + i) * 4, 'rgba(255,255,255,.6)', 4);
  dachaHouse(560, 560, 0.55, { smoke: true, t });
  // обзор с пригорка
  g.fillStyle = 'rgba(255,230,120,.18)'; g.beginPath(); g.moveTo(560, 470); g.lineTo(0, 300); g.lineTo(0, 760); g.closePath(); g.fill();
  if (t > d * 0.35) tick(150, 700, 1, false, ease((t - d * 0.35) / 0.25));
  if (t > d * 0.6) tick(560, 330, 1, true, ease((t - d * 0.6) / 0.25));
};

// 9. Колодец
DRAW.well = (t) => {
  rect(0, 0, W, H, vgrad(0, 700, ['#b9e0f2', '#eef6f2'])); rect(0, 700, W, 580, GRASS);
  pine(80, 720, 1.2); pine(650, 730, 1.0); dachaHouse(560, 760, 0.6, {});
  g.save(); g.translate(330, 1060);
  rr(-150, -170, 300, 170, 20, '#8f8f8f'); for (let y = -160; y < 0; y += 40) for (let x = -140 + ((y / 40) % 2 ? 20 : 0); x < 140; x += 60) rr(x, y, 52, 32, 6, '#a5a5a5');
  rect(-150, -420, 22, 260, WOOD_D); rect(128, -420, 22, 260, WOOD_D); poly([-190, -410, 0, -520, 190, -410], ROOF); rect(-140, -330, 280, 16, WOOD);
  const y = -310 + (Math.sin(t * 1.6) * 0.5 + 0.5) * 140;
  line(0, -322, 0, y, '#ddd', 4); rr(-32, y, 64, 54, 8, '#6f7f8c'); rect(-32, y, 64, 10, '#55606a');
  g.restore();
  glow(330, 900, 160, 'rgba(120,200,255,.25)');
};

// 10. Печь
DRAW.stove = (t) => {
  room('#d8c3a0', '#8a6544');
  g.save(); g.translate(360, 1000);
  rr(-220, -620, 440, 620, 12, '#f1ece2'); rect(-240, -640, 480, 40, '#e4ddd0'); rr(-80, -800, 160, 180, 6, '#ece6da');
  for (let y = -600; y < 0; y += 30) for (let x = -210 + ((y / 30) % 2 ? 25 : 0); x < 210; x += 50) rect(x, y, 46, 2, 'rgba(0,0,0,.06)');
  rr(-110, -330, 220, 170, 60, '#2a1a14');
  const fl = Math.sin(t * 12) * 6;
  glow(0, -230, 260, 'rgba(255,140,40,.55)');
  poly([-80, -170, -50, -270 + fl, -20, -190, 10, -300 - fl, 40, -190, 70, -260 + fl, 90, -170], '#ff8a2a'); poly([-50, -170, -20, -230 - fl, 10, -180, 40, -240 + fl, 60, -170], '#ffd23a');
  for (let i = 0; i < 3; i++) rr(-90 + i * 55, -180, 80, 22, 10, '#6b4226');
  g.restore();
  // дрова сбоку
  for (let i = 0; i < 9; i++) { const x = 40 + (i % 3) * 52, y = 1080 - Math.floor(i / 3) * 44; circ(x, y, 24, '#b07a45'); circ(x, y, 14, '#d9a46a'); }
  const r = rng(10); for (let i = 0; i < 14; i++) circ(360 + Math.sin(t * 2 + i) * 60, 760 - ((t * 60 + i * 50) % 300), 3, `rgba(255,180,80,${r()})`);
};

// 11. Стены и окна: стеклянный коттедж vs бревенчатый дом
DRAW.walls = (t, d) => {
  rect(0, 0, W, H, vgrad(0, 800, ['#bfe0f0', '#eef6f2'])); rect(0, 820, W, 460, GRASS);
  // коттедж с панорамными окнами
  g.save(); g.translate(185, 820);
  rr(-150, -300, 300, 300, 4, '#e6e1d6'); for (let k = 0; k < 3; k++) rr(-135 + k * 92, -280, 80, 270, 3, '#9fc9e0'); rect(-160, -316, 320, 20, '#555');
  g.restore();
  // бревенчатый дом с маленькими окнами
  g.save(); g.translate(540, 820);
  rr(-150, -300, 300, 300, 4, WOOD); for (let y = -290; y < 0; y += 26) { rect(-150, y, 300, 4, WOOD_D); circ(-150, y + 12, 12, '#b07a45'); circ(150, y + 12, 12, '#b07a45'); }
  rr(-40, -120, 80, 120, 4, '#4a3020'); rr(-110, -250, 50, 44, 3, '#bcd9e6'); rr(60, -250, 50, 44, 3, '#bcd9e6'); rect(-120, -255, 70, 8, '#5a3a24'); rect(50, -255, 70, 8, '#5a3a24');
  poly([-180, -295, 0, -420, 180, -295], ROOF);
  g.restore();
  // «каждое окно — дверь»: зомби лезут в большие окна
  if (t > d * 0.4) for (let k = 0; k < 3; k++) zEyes(85 + k * 92, 690, 0.7, t, k, '255,80,60');
  if (t > d * 0.3) tick(185, 430, 1.1, false, ease((t - d * 0.3) / 0.25));
  if (t > d * 0.5) tick(540, 330, 1.1, true, ease((t - d * 0.5) / 0.25));
};

// 12. Огород сверху
DRAW.garden = (t, d) => {
  rect(0, 0, W, H, '#6f9a4e');
  g.save(); g.translate(360, 640); g.rotate(-0.05);
  rr(-280, -420, 560, 840, 10, '#8a5a36');
  for (let i = 0; i < 9; i++) { const y = -390 + i * 92; rr(-255, y, 510, 60, 20, '#6b4226');
    const grow = ease((t - i * 0.12) / 0.6); for (let x = -230; x < 240; x += 42) { const h = 8 + 18 * grow; ell(x, y + 30, h * 0.6, h, '#7cc456'); ell(x + 6, y + 26, h * 0.4, h * 0.7, '#5ea83c'); } }
  g.strokeStyle = '#d8c08a'; g.lineWidth = 10; g.strokeRect(-290, -430, 580, 860);
  g.restore();
  const k = ease((t - d * 0.4) / 0.3); if (k > 0) { g.globalAlpha = k; rr(210, 260, 300, 100, 50, '#ffd43b'); txt('6 СОТОК', 360, 312, '900 50px Arial Black, Arial', '#222'); g.globalAlpha = 1; }
};

// 13. Заброшенная дача «ПРОДАЮ»
DRAW.forsale = (t) => {
  rect(0, 0, W, H, vgrad(0, 760, ['#c8dce6', '#eef1ea'])); rect(0, 760, W, 520, '#8fa865');
  pine(90, 780, 1.3, '#4d6e44'); pine(660, 790, 1.1, '#4d6e44');
  dachaHouse(380, 800, 0.95, {});
  // заросли
  const r = rng(13); for (let i = 0; i < 70; i++) { const x = r() * W, y = 800 + r() * 120; line(x, y, x + (r() - 0.5) * 20, y - 30 - r() * 40, '#6e8f4a', 4); }
  // забор
  for (let x = -10; x < W; x += 46) { rr(x, 860, 34, 180, 6, '#a88a62'); poly([x, 862, x + 17, 840, x + 34, 862], '#a88a62'); } rect(0, 900, W, 14, '#8a6e4a'); rect(0, 990, W, 14, '#8a6e4a');
  // табличка
  g.save(); g.translate(360, 940); g.rotate(Math.sin(t * 2) * 0.03);
  rr(-170, -80, 340, 150, 8, '#f6f1e3'); g.strokeStyle = '#333'; g.lineWidth = 4; g.strokeRect(-160, -70, 320, 130);
  txt('ПРОДАЮ', 0, -25, '900 54px Arial Black, Arial', '#c0392b'); txt('8-9XX-XXX-XX-XX', 0, 32, '700 28px Consolas, monospace', '#333'); g.restore();
};

// 14. Найденная дача: все шесть правил
DRAW.dacha = (t, d) => {
  rect(0, 0, W, H, vgrad(0, 700, ['#9fd0ee', '#f3eedc']));
  g.fillStyle = GRASS; g.beginPath(); g.moveTo(-20, 900); g.quadraticCurveTo(360, 560, W + 20, 880); g.lineTo(W + 20, 1300); g.lineTo(-20, 1300); g.closePath(); g.fill();
  pine(70, 860, 1.2); pine(130, 900, 0.9); pine(650, 860, 1.1);
  dachaHouse(360, 720, 0.85, { smoke: true, t });
  // колодец и грядки
  rr(560, 780, 70, 50, 10, '#999'); poly([545, 760, 595, 720, 645, 760], ROOF);
  for (let i = 0; i < 4; i++) rr(120 + i * 70, 800 + i * 6, 54, 120, 12, '#6b4226');
  // значки правил
  ['⛰️', '💧', '🔥', '🌱'].forEach((ic, i) => { const k = ease((t - 0.4 - i * 0.35) / 0.25); if (k <= 0) return; g.save(); g.translate(150 + i * 140, 280); g.scale(k, k); rr(-55, -55, 110, 110, 24, 'rgba(255,255,255,.92)'); txt(ic, 0, 0, '58px Segoe UI Emoji', '#000'); g.restore(); tick(190 + i * 140, 320, 0.6, true, k); });
  const k = ease((t - d * 0.7) / 0.3); if (k > 0) { g.save(); g.translate(360, 440); g.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k); g.globalAlpha = k; rr(-130, -50, 260, 100, 50, '#2fb65a'); txt('6 / 6', 0, 3, '900 56px Arial Black, Arial', '#fff'); g.restore(); g.globalAlpha = 1; }
};

// 15. Ключи у калитки
DRAW.keysgate = (t) => {
  rect(0, 0, W, H, vgrad(0, 700, ['#c7dfe9', '#f1eee2'])); rect(0, 760, W, 520, '#8fa865');
  dachaHouse(250, 780, 0.7, {});
  for (let x = -10; x < W; x += 46) rr(x, 820, 34, 200, 6, '#a88a62'); rect(0, 860, W, 14, '#8a6e4a'); rect(0, 960, W, 14, '#8a6e4a');
  rr(430, 800, 160, 230, 8, '#8a6e4a');
  drawKir(520, 1300, 1.0, { face: 'calm', arm: 'up', t });
  // ключи в поднятой руке
  const kx = 520 + 178, ky = 1300 - 780 - 30 + Math.sin(t * 4) * 4;
  g.strokeStyle = '#c9ccd1'; g.lineWidth = 6; g.beginPath(); g.arc(kx, ky + 30, 18, 0, 7); g.stroke();
  g.save(); g.translate(kx, ky + 48); g.rotate(0.3 + Math.sin(t * 4) * 0.2); rr(-6, 0, 12, 60, 4, '#d8b25a'); rect(6, 40, 10, 8, '#d8b25a'); rect(6, 52, 14, 8, '#d8b25a'); g.restore();
  glow(kx, ky + 40, 70, 'rgba(255,230,120,.35)');
  // «слишком быстро» — тень за окном
  if (t > 1.5) { g.globalAlpha = 0.6 * ease((t - 1.5) / 0.6); circ(202, 664, 16, '#111'); g.globalAlpha = 1; }
};

// 16. Чек-лист: «дом» — галочка
DRAW.check2 = (t, d) => {
  drawDesk(0, 99, 99);
  const k = ease((t - 0.3) / 0.5);
  g.save(); g.translate(360, 640); g.rotate(-0.03); g.translate(-250, -300);
  g.strokeStyle = '#2fb65a'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath();
  const pts = [[6, 0], [22, 18], [60, -34]]; g.moveTo(pts[0][0], pts[0][1]);
  if (k < 0.4) g.lineTo(lerp(6, 22, k / 0.4), lerp(0, 18, k / 0.4)); else { g.lineTo(22, 18); g.lineTo(lerp(22, 60, (k - 0.4) / 0.6), lerp(18, -34, (k - 0.4) / 0.6)); }
  g.stroke();
  if (k >= 1) { g.strokeStyle = 'rgba(40,40,40,.7)'; g.lineWidth = 4; g.beginPath(); g.moveTo(78, 2); g.lineTo(78 + 390 * ease((t - 0.8) / 0.4), 2); g.stroke(); }
  g.restore();
};

// 17. Подвал с фонариком
DRAW.cellar = (t) => {
  rect(0, 0, W, H, '#0a0908');
  g.save(); g.beginPath(); const sw = Math.sin(t * 0.8) * 40; g.moveTo(80, 0); g.lineTo(420 + sw - 260, 1150); g.lineTo(420 + sw + 260, 1150); g.lineTo(140, 0); g.closePath(); g.clip();
  rect(0, 0, W, H, '#3a3026');
  for (let y = 0; y < 900; y += 60) for (let x = (y / 60) % 2 ? 0 : 40; x < W; x += 80) rr(x, y, 76, 56, 6, '#463a2e');
  rect(0, 880, W, 400, '#2c241c');
  // полки с банками
  rect(40, 300, 260, 12, '#5a4632'); rect(40, 460, 260, 12, '#5a4632');
  for (let i = 0; i < 5; i++) { rr(55 + i * 50, 240, 36, 60, 8, 'rgba(180,120,60,.7)'); rr(55 + i * 50, 400, 36, 60, 8, 'rgba(120,150,60,.6)'); }
  // крышка погреба
  g.save(); g.translate(420, 1030); g.scale(1, 0.45); rr(-170, -170, 340, 340, 8, '#5b4230'); for (let i = -150; i < 170; i += 64) rect(i, -165, 8, 330, '#3d2c20'); rect(-170, -20, 340, 30, '#3d2c20'); g.restore();
  glow(420 + sw, 1000, 330, 'rgba(255,240,200,.25)');
  g.restore();
  // пыль в луче
  const r = rng(17); for (let i = 0; i < 40; i++) { const y = (r() * 1100 + t * 20 * (0.5 + r())) % 1100; const x = 110 + (y / 1150) * (sw + 260) * (r() * 2 - 1) + 200 * (y / 1150); circ(x, y, 1.5 + r() * 2, 'rgba(255,240,210,.5)'); }
};

// 18. Крышка: гвозди торчат изнутри
DRAW.hatch = (t, d) => {
  rect(0, 0, W, H, '#070605');
  const jump = t > d * 0.75 && t < d * 0.75 + 0.25 ? Math.sin((t - d * 0.75) * 60) * 10 : 0;
  g.save(); g.translate(360, 640 + jump);
  rr(-300, -300, 600, 600, 10, '#5b4230');
  for (let x = -290; x < 300; x += 98) { rr(x, -290, 90, 580, 6, '#6b4c36'); for (let y = -260; y < 280; y += 70) line(x + 10, y, x + 80, y + 4, 'rgba(0,0,0,.15)', 2); }
  // острия гвоздей, пробившие доски снизу
  const r = rng(18);
  for (let i = 0; i < 14; i++) { const x = -250 + r() * 500, y = -250 + r() * 500, k = ease((t - 0.2 - i * 0.05) / 0.3); if (k <= 0) continue;
    circ(x, y, 10, '#3a2a1e'); poly([x - 6, y, x + 6, y, x + (r() - 0.5) * 6, y - 34 * k], '#9aa0a6'); line(x, y, x, y - 30 * k, 'rgba(255,255,255,.35)', 2); circ(x + 3, y + 4, 5, 'rgba(140,70,30,.6)'); }
  // царапины
  g.strokeStyle = 'rgba(30,20,15,.7)'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-120 + i * 40, 120); g.lineTo(-100 + i * 42, 220); g.stroke(); }
  g.restore();
  // круг фонарика
  g.save(); const gr = g.createRadialGradient(380, 600, 120, 380, 600, 520); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.92)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.restore();
  if (t > d * 0.75) { const k = ease((t - d * 0.75) / 0.3); g.globalAlpha = k; zEyes(360, 640, 1.4, t, 3, '255,60,50'); g.globalAlpha = 1; }
};

DRAW.end2 = (t, d, voiceEnd) => DRAW.end(t, d, voiceEnd);
