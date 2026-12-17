// ДЕНЬ МИНУС 14 — Сезон 2 · Серия 2: «Рейд в оружейный»

// маленький силуэт зомби в толпе (быстро рисуется, годится для сотен)
function hordeDot(x, by, s, t, seed) {
  const sw = Math.sin(t * 3 + seed) * 6 * s;
  g.fillStyle = '#0c0a0c'; g.beginPath(); g.ellipse(x + sw, by - 120 * s, 22 * s, 26 * s, 0, 0, 6.283); g.fill();
  rr(x - 24 * s + sw * 0.5, by - 100 * s, 48 * s, 100 * s, 14 * s, '#0c0a0c');
  line(x + 18 * s + sw, by - 85 * s, x + 50 * s + sw, by - 95 * s, '#0c0a0c', 10 * s);
}
function horde(n, y0, y1, t, seed, eyes = true, dx = 0) {
  const r = rng(seed); const arr = [];
  for (let i = 0; i < n; i++) arr.push([r() * (W + 120) - 60 + dx, lerp(y0, y1, r()), r()]);
  arr.sort((a, b) => a[1] - b[1]);
  for (const [x, y, q] of arr) { const s = lerp(0.35, 1, (y - y0) / Math.max(1, y1 - y0)); hordeDot(x, y, s, t, q * 10); if (eyes && q < 0.3) zEyes(x, y - 125 * s, s * 0.5, t, q * 100 | 0, '255,60,50'); }
}
function shopFront(x, y, w, h, sign, col, glass = '#1b2530') {
  outlined(() => { rr(x, y, w, h, 8, '#3a3f46'); rr(x, y - 80, w, 90, 8, '#2c3036'); rr(x + 40, y + 120, w - 80, h - 180, 6, glass); }, 6);
  txt(sign, x + w / 2, y - 34, '900 40px Arial Black, Arial', col);
}
function amirSmall(x, by, s, t, o = {}) { drawKir(x, by, s, { face: o.face || 'determined', t, talk: false, arm: o.arm }); }
function lootCard(title, sub, t) { weaponCard(title, sub, t); }

// 1. Супермаркет, у которого сотни зомби
DRAW.supermarketHorde = (t) => {
  rect(0, 0, W, H, vgrad(0, H, ['#120c14', '#2a1a1e'])); glow(360, 360, 420, 'rgba(255,70,40,.25)');
  shopFront(60, 300, 600, 420, 'СУПЕРМАРКЕТ', '#ff5a4e', '#2a1a1a');
  const on = Math.floor(t * 4) % 2; if (on) glow(360, 260, 300, 'rgba(255,60,40,.18)');
  rect(0, 720, W, 560, '#16131a');
  horde(70, 700, 1250, t, 7, true);
  const k = ease((t - 0.8) / 0.3); if (k > 0) { g.save(); g.translate(360, 160); g.scale(k, k); rr(-170, -50, 340, 100, 20, '#e2362b'); txt('500+ 🧟', 0, 4, '900 54px Arial Black, Arial', '#fff'); g.restore(); }
};
// 2. Пустая улица у оружейного
DRAW.armoryStreet = (t, d) => {
  rect(0, 0, W, H, vgrad(0, H, ['#202838', '#3a3a44'])); rect(0, 1000, W, 280, '#26262a');
  shopFront(90, 400, 540, 600, 'ОХОТА · РЫБАЛКА', '#ffd43b');
  for (let i = 0; i < 6; i++) { const x = ((i * 130 + t * 40) % W); line(x, 0, x - 20, H, 'rgba(255,255,255,.03)', 30); }
  const k1 = ease((t - d * 0.45) / 0.3), k2 = ease((t - d * 0.7) / 0.3);
  if (k1 > 0) { g.globalAlpha = k1; rr(120, 130, 480, 90, 22, 'rgba(0,0,0,.6)'); txt('1. 🛡 ЗАЩИТА', 360, 176, '900 46px Arial Black, Arial', '#7cf2ff'); g.globalAlpha = 1; }
  if (k2 > 0) { g.globalAlpha = k2; rr(120, 240, 480, 90, 22, 'rgba(0,0,0,.6)'); txt('2. 🥫 ЕДА', 360, 286, '900 46px Arial Black, Arial', '#ffd43b'); g.globalAlpha = 1; }
};
// 3. Рассвет, машина на грунтовке, мотор глушим
DRAW.dawnDrive = (t, d) => {
  rect(0, 0, W, H, vgrad(0, 800, ['#3a3f6a', '#d98a6a', '#f2c48a'])); circ(560, 760, 90, '#ffdca0'); glow(560, 760, 320, 'rgba(255,200,140,.4)');
  rect(0, 800, W, 480, '#5a6a44'); poly([300, 800, 420, 800, 720, 1280, 0, 1280], '#9a8460');
  const stop = d * 0.6, k = ease(Math.min(t, stop) / stop), x = lerp(-200, 360, k), bob = t < stop ? Math.sin(t * 18) * 3 : 0;
  outlined(() => { g.save(); g.translate(x, 1060 + bob); rr(-190, -100, 380, 90, 28, '#5a7a8a'); poly([-120, -100, -80, -175, 90, -175, 130, -100], '#5a7a8a'); rr(-70, -165, 70, 55, 8, '#2a3a44'); rr(15, -165, 70, 55, 8, '#2a3a44'); circ(-115, -10, 40, '#222'); circ(115, -10, 40, '#222'); g.restore(); }, 5);
  if (t < stop) for (let i = 0; i < 4; i++) { const q = (t * 2 + i / 4) % 1; circ(x - 200 - q * 120, 1040 - q * 40, 14 + q * 24, `rgba(220,200,170,${0.5 * (1 - q)})`); }
  else { g.save(); g.translate(360, 820); rr(-150, -45, 300, 90, 20, 'rgba(0,0,0,.6)'); txt('🔇 МОТОР OFF', 0, 3, '900 34px Arial Black, Arial', '#fff'); g.restore(); }
};
// 4. Пешком: Амир с битой, Тахмина с копьём
DRAW.walkSilent = (t) => {
  rect(0, 0, W, H, vgrad(0, H, ['#4a5068', '#8a7a78'])); rect(0, 980, W, 300, '#3a3a40');
  for (let i = 0; i < 4; i++) outlined(() => rr(i * 200 - 40, 260 + (i % 2) * 80, 170, 720, 6, i % 2 ? '#5a5e6a' : '#4c505c'), 4);
  const step = Math.sin(t * 5) * 6;
  drawTahmina(230, 1190 + step * 0.3, 0.8, { t, look: 2 });
  g.save(); g.translate(330, 1200); g.rotate(-1.5); outlined(() => { rr(0, -8, 560, 16, 8, '#9a6a3c'); poly([560, -16, 610, 0, 560, 16], '#c9ced3'); }, 3); g.restore();
  amirSmall(480, 1215, 0.82, t, { arm: 'up' });
  nailBat(480 + 178 * 0.82, 1215 - 780 * 0.82 + 8, 0.95, -0.4);
  txt('🤫', 360, 200, '80px Segoe UI Emoji', '#000');
};
// 5. Разбитая витрина, темно
DRAW.shopDoor = (t) => {
  rect(0, 0, W, H, vgrad(0, H, ['#1a1e28', '#2a2e38'])); rect(0, 1000, W, 280, '#202024');
  shopFront(90, 400, 540, 600, 'ОХОТА · РЫБАЛКА', '#ffd43b', '#06080c');
  g.strokeStyle = 'rgba(220,230,240,.7)'; g.lineWidth = 3; const r = rng(5);
  for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(360, 700); let x = 360, y = 700; for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 140; y += (r() - 0.5) * 140; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 14; i++) poly([150 + r() * 420, 1000 + r() * 30, 160 + r() * 420, 990, 170 + r() * 420, 1010], 'rgba(200,220,240,.6)');
  const eye = Math.floor(t * 0.8) % 3 === 2; if (eye) zEyes(420, 640, 0.5, t, 3, '255,60,50');
};
// 6. Внутри: пустые стойки, луч фонаря
DRAW.darkRacks = (t) => {
  rect(0, 0, W, H, '#07080b');
  for (let i = 0; i < 4; i++) { outlined(() => { rr(60 + i * 160, 300, 130, 640, 6, '#2a2620'); for (let k = 0; k < 5; k++) rect(70 + i * 160, 360 + k * 120, 110, 10, '#4a4030'); }, 4); }
  const bx = 360 + Math.sin(t * 1.3) * 220, by = 600 + Math.cos(t * 0.9) * 140;
  g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(bx, by, 0, bx, by, 220); gr.addColorStop(0, 'rgba(255,240,200,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.restore();
  txt('ПУСТО', 360, 220, '900 60px Arial Black, Arial', '#e2362b'); tick(560, 190, 0.8, false, 1);
};
// 7–11. Что взяли
DRAW.lCrossbow = (t) => {
  lootCard('АРБАЛЕТ', 'почти бесшумный', t);
  g.save(); g.translate(360, 760); g.rotate(-0.2 + Math.sin(t * 2) * 0.03); outlined(() => {
    rr(-260, -16, 480, 32, 10, '#6b4a30'); rr(200, -30, 90, 60, 14, '#3a2a20');
    g.strokeStyle = '#2a2a2e'; g.lineWidth = 18; g.beginPath(); g.moveTo(-230, -190); g.quadraticCurveTo(-170, 0, -230, 190); g.stroke();
  }, 5); line(-226, -186, -60, 0, '#ddd', 3); line(-226, 186, -60, 0, '#ddd', 3); rr(-280, -5, 260, 10, 4, '#c0392b'); g.restore();
  txt('🔇', 560, 1060, '90px Segoe UI Emoji', '#000');
};
DRAW.lHeadlamp = (t) => {
  lootCard('НАЛОБНЫЙ ФОНАРЬ', 'руки свободны', t);
  drawKir(360, 1240, 0.95, { face: 'determined', t, talk: false });
  const hy = 1240 - 690 * 0.95; rr(300, hy - 10, 120, 26, 10, '#222'); circ(360, hy + 3, 18, '#ffe9a0');
  g.save(); g.globalAlpha = 0.35; poly([360, hy, 720, hy - 200, 720, hy + 200], '#fff3c0'); g.restore();
  txt('🙌', 140, 1000, '80px Segoe UI Emoji', '#000');
};
DRAW.lRadio = (t) => {
  lootCard('РАЦИИ', 'без вышек · несколько км', t);
  for (const [x, a] of [[200, -0.1], [520, 0.1]]) { g.save(); g.translate(x, 820); g.rotate(a); outlined(() => { rr(-60, -150, 120, 260, 20, '#2b2f36'); rr(20, -260, 16, 120, 6, '#2b2f36'); rr(-40, -120, 80, 60, 8, '#9fd18a'); for (let i = 0; i < 6; i++) rect(-40, -30 + i * 18, 80, 6, '#15171b'); }, 4); g.restore(); }
  for (let i = 0; i < 3; i++) { const k = (t * 1.5 + i / 3) % 1; g.strokeStyle = `rgba(124,242,255,${1 - k})`; g.lineWidth = 6; g.beginPath(); g.arc(360, 640, 30 + k * 120, -2.6, -0.5); g.stroke(); }
  txt('📵 ✕   📻 ✓', 360, 1100, '60px Segoe UI Emoji', '#000');
};
DRAW.lBinoculars = (t) => {
  rect(0, 0, W, H, vgrad(0, H, ['#8aa0b8', '#c8b898'])); rect(0, 680, W, 600, '#6a7a4a');
  horde(30, 660, 780, t, 31, false);
  g.save(); g.fillStyle = '#000'; g.beginPath(); g.rect(0, 0, W, H); g.moveTo(355, 640); g.arc(165, 640, 190, 0, 6.283); g.moveTo(745, 640); g.arc(555, 640, 190, 0, 6.283); g.fill('evenodd'); g.restore();
  line(165, 600, 165, 680, 'rgba(255,255,255,.5)', 2); line(125, 640, 205, 640, 'rgba(255,255,255,.5)', 2);
  rr(60, 200, 600, 110, 22, 'rgba(0,0,0,.55)'); txt('БИНОКЛЬ', 360, 242, '900 46px Arial Black, Arial', '#ffd43b'); txt('увидеть их раньше', 360, 288, '700 26px Segoe UI, Arial', '#e8dcc4');
};DRAW.lClothes = (t) => {
  lootCard('ТЁПЛАЯ ОДЕЖДА', 'непромокаемая · зима близко', t);
  outlined(() => { rr(200, 520, 320, 420, 40, '#3e5a3a'); rr(140, 540, 90, 340, 40, '#3e5a3a'); rr(490, 540, 90, 340, 40, '#3e5a3a'); rr(340, 540, 40, 400, 6, '#2c402a'); }, 5);
  const r = rng(9); for (let i = 0; i < 40; i++) { const y = (r() * H + t * 80 * (0.5 + r())) % H; circ(r() * W, y, 3 + r() * 4, 'rgba(255,255,255,.8)'); }
  txt('❄️', 600, 1080, '90px Segoe UI Emoji', '#000');
};
// 12. Тахмина с рацией
DRAW.tahminaRadio = (t) => {
  rect(0, 0, W, H, vgrad(0, H, ['#1a1e28', '#3a3440'])); glow(360, 500, 420, 'rgba(255,220,170,.25)');
  drawAnya(360, 560, 2.3, { talk: true, happy: true });
  g.save(); g.translate(560, 900); g.rotate(0.15); outlined(() => { rr(-50, -120, 100, 220, 18, '#2b2f36'); rr(15, -210, 14, 100, 6, '#2b2f36'); rr(-32, -95, 64, 46, 8, '#9fd18a'); }, 4); g.restore();
  const k = (t * 1.5) % 1; g.strokeStyle = `rgba(124,242,255,${1 - k})`; g.lineWidth = 6; g.beginPath(); g.arc(582, 700, 20 + k * 80, -2.4, -0.7); g.stroke();
};
// 13. Задела дверь — сигнализация
DRAW.alarmTrip = (t, d) => {
  const on = t > d * 0.45 && Math.floor(t * 6) % 2;
  rect(0, 0, W, H, on ? '#3a0606' : '#0a0a0e');
  outlined(() => { rr(180, 300, 360, 700, 8, '#3a3f46'); rr(200, 320, 320, 660, 6, '#2a2e34'); circ(480, 660, 14, '#888'); }, 6);
  txt('СКЛАД', 360, 260, '900 40px Arial Black, Arial', '#aaa');
  drawTahmina(150, 1250, 0.8, { t, look: 4 });
  if (t > d * 0.45) { g.save(); g.translate(560, 200); circ(0, 0, 60, on ? '#ff2a2a' : '#5a0a0a'); if (on) glow(0, 0, 300, 'rgba(255,40,40,.5)'); g.restore(); txt('🚨', 560, 206, '70px Segoe UI Emoji', '#000'); }
};
// 14. Вся толпа поворачивается к нам
DRAW.hordeTurn = (t, d) => {
  rect(0, 0, W, H, vgrad(0, H, ['#1a0a10', '#3a1a1e'])); glow(360, 200, 400, `rgba(255,40,40,${0.2 + 0.15 * Math.sin(t * 12)})`);
  for (let i = 0; i < 5; i++) { const k = ((t * 1.2 + i / 5) % 1); g.strokeStyle = `rgba(255,60,60,${0.5 * (1 - k)})`; g.lineWidth = 6; g.beginPath(); g.arc(360, 200, 40 + k * 700, 0, 6.283); g.stroke(); }
  const k = ease(t / Math.max(1, d)); horde(110, 520, 1270, t, 14, true, Math.sin(t * 2) * 10);
  g.save(); g.globalAlpha = k; for (let i = 0; i < 14; i++) { const r = rng(i + 40); zEyes(r() * W, 600 + r() * 600, 0.6, t, i, '255,40,40'); } g.restore();
  txt('🚨', 360, 210, '80px Segoe UI Emoji', '#000');
};
// 15. Двести метров до машины
DRAW.trapped = (t, d) => {
  rect(0, 0, W, H, vgrad(0, H, ['#2a2e3a', '#3a3a40'])); rect(0, 900, W, 380, '#26262a');
  outlined(() => { g.save(); g.translate(600, 960); rr(-110, -60, 220, 56, 20, '#5a7a8a'); poly([-70, -60, -45, -105, 55, -105, 80, -60], '#5a7a8a'); circ(-70, -4, 24, '#222'); circ(70, -4, 24, '#222'); g.restore(); }, 4);
  amirSmall(150, 1080, 0.45, t, { face: 'scared' }); drawTahmina(220, 1080, 0.42, { t, look: 4 });
  g.setLineDash([16, 12]); g.strokeStyle = '#ffd43b'; g.lineWidth = 6; g.beginPath(); g.moveTo(250, 1000); g.lineTo(480, 960); g.stroke(); g.setLineDash([]);
  rr(250, 820, 220, 80, 40, '#ffd43b'); txt('200 м', 360, 862, '900 44px Arial Black, Arial', '#222');
  const p = ease(t / Math.max(1, d)); horde(40, 940, 1260, t, 15, true, (1 - p) * -500 + 200);
  horde(20, 880, 1000, t, 16, true, W - p * 260);
};
