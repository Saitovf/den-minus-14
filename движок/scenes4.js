// ДЕНЬ МИНУС 14 — сцены серии 4 «Год еды в одной кладовке»
const SACK = '#d9c08a', SACK_D = '#b89a5e', CAN = '#c9ced3', CAN_D = '#8d969b';

function sack(x, by, s, label, col = SACK) { outlined(() => { g.save(); g.translate(x, by); g.scale(s, s);
  g.fillStyle = col; g.beginPath(); g.moveTo(-60, 0); g.bezierCurveTo(-74, -60, -64, -120, -40, -140); g.lineTo(40, -140); g.bezierCurveTo(64, -120, 74, -60, 60, 0); g.closePath(); g.fill();
  rr(-34, -160, 68, 26, 10, SACK_D); inkLine([-30, -146, 30, -146], 3, 'rgba(0,0,0,.25)');
  g.restore(); }, Math.max(3, 4 * s)); if (label) txt(label, x, by - 60 * s, `800 ${Math.round(22 * s)}px Arial Black, Arial`, '#5a3d1e'); }
function can(x, by, s, label, col = '#c0392b') { outlined(() => { g.save(); g.translate(x, by); g.scale(s, s);
  rr(-40, -110, 80, 110, 8, CAN); rect(-40, -86, 80, 56, col); ell(0, -110, 40, 10, '#dfe3e6'); ell(0, -110, 30, 6, CAN_D);
  g.restore(); }, Math.max(3, 4 * s)); if (label) txt(label, x, by - 58 * s, `800 ${Math.round(15 * s)}px Arial Black, Arial`, '#fff'); }
function bottle(x, by, s, col = '#3d2a12') { outlined(() => { g.save(); g.translate(x, by); g.scale(s, s);
  rr(-32, -150, 64, 150, 16, col); rr(-14, -200, 28, 54, 8, col); rr(-16, -214, 32, 18, 5, '#d4af37'); rect(-32, -110, 64, 46, '#f2d36b'); txt('МАСЛО', 0, -87, '800 15px Arial Black, Arial', '#5a3d1e');
  g.restore(); }, Math.max(3, 4 * s)); }
function infoBg() { rect(0, 0, W, H, vgrad(0, H, ['#1e2a3a', '#0f1622'])); g.strokeStyle = 'rgba(255,255,255,.06)'; g.lineWidth = 2; for (let x = 0; x < W; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } }
function bigLabel(text, y, col = '#ffd43b', k = 1, size = 84) { if (k <= 0) return; g.save(); g.translate(360, y); g.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); g.globalAlpha = k; txt(text, 0, 0, `900 ${size}px Arial Black, Arial`, col); g.restore(); g.globalAlpha = 1; }

// 1. Пустой холодильник (флешбек)
DRAW.fridge = (t) => {
  rect(0, 0, W, H, '#1d1b1e'); rect(0, 980, W, 300, '#2a2626');
  outlined(() => { rr(150, 160, 420, 860, 20, '#d9dde0'); rr(170, 180, 380, 780, 12, '#eef2f4'); for (const y of [380, 560, 740]) rect(170, y, 380, 10, '#c8ced2'); }, 6);
  glow(360, 300, 360, 'rgba(200,230,255,.35)');
  // одинокая банка кетчупа и записка
  outlined(() => { rr(420, 690, 46, 50, 8, '#c0392b'); rr(430, 676, 26, 18, 4, '#fff'); }, 3);
  g.save(); g.translate(250, 860); g.rotate(-0.08 + Math.sin(t * 2) * 0.01); rr(-70, -50, 140, 100, 4, '#fff7c2'); txt('ДЕНЬ 7', 0, 0, '900 30px Arial Black, Arial', '#c0392b'); g.restore();
  // свет мигает
  if (Math.sin(t * 17) > 0.7) rect(0, 0, W, H, 'rgba(0,0,0,.35)');
};

// 4. Калории: 2 000 × 365 = 730 000
DRAW.kcal = (t, d) => {
  infoBg();
  const k1 = ease((t - 0.2) / 0.3), k2 = ease((t - d * 0.4) / 0.3), k3 = ease((t - d * 0.62) / 0.3);
  if (k1 > 0) { g.globalAlpha = k1; rr(110, 240, 500, 130, 24, 'rgba(255,255,255,.1)'); txt('🔥 2 000 ккал', 360, 305, '900 54px Arial Black, Arial', '#fff'); txt('в день', 360, 400, '700 32px Segoe UI, Arial', '#9fb8d6'); g.globalAlpha = 1; }
  if (k2 > 0) { g.globalAlpha = k2; txt('× 365 дней', 360, 520, '900 56px Arial Black, Arial', '#cfe6ff'); g.globalAlpha = 1; }
  if (k3 > 0) { const n = Math.round(730000 * ease((t - d * 0.62) / 0.6)); bigLabel(`${n.toLocaleString('ru-RU')}`, 690, '#ffd43b', k3, 92); g.globalAlpha = k3; txt('ккал в год', 360, 770, '800 36px Segoe UI, Arial', '#ffd43b'); g.globalAlpha = 1; }
};

// 5. Весы: ≈200 кг еды против человека
DRAW.weight = (t, d) => {
  infoBg();
  // человек-силуэт для масштаба
  g.globalAlpha = 0.85; silhouette(170, 1030, 2.6, '#8fa3b8', 0); g.globalAlpha = 1; txt('75 кг', 170, 1080, '800 30px Segoe UI, Arial', '#8fa3b8');
  // гора мешков растёт
  const n = Math.min(9, Math.floor(ease(t / (d * 0.7)) * 9.99));
  for (let i = 0; i < n; i++) { const row = i < 4 ? 0 : i < 7 ? 1 : 2, col = i < 4 ? i : i < 7 ? i - 4 : i - 7; sack(400 + col * 90 + row * 45, 1040 - row * 120, 0.72); }
  bigLabel('≈ 200 КГ', 330, '#ffd43b', ease((t - d * 0.45) / 0.3), 96);
  const k = ease((t - d * 0.7) / 0.3); if (k > 0) { g.globalAlpha = k; txt('на одного человека', 360, 420, '700 34px Segoe UI, Arial', '#cfe6ff'); g.globalAlpha = 1; }
};

// 6. Крупы: рис, гречка, овсянка — 120 кг
DRAW.grains = (t, d) => {
  room('#d9c7a6', '#8a6544');
  [['РИС', '#f1ece0'], ['ГРЕЧКА', '#c9a06a'], ['ОВСЯНКА', '#e6d3a3']].forEach(([lb, c], i) => { const k = ease((t - 0.2 - i * 0.3) / 0.3); if (k <= 0) return; g.save(); g.translate(0, (1 - k) * -400); sack(150 + i * 210, 980, 1.2, lb, c); g.restore(); });
  bigLabel('120–130 КГ', 330, '#c0392b', ease((t - d * 0.55) / 0.3), 80);
};

// 7. Рис: герметичное ведро, 20+ лет
DRAW.rice = (t, d) => {
  room('#d4dde2', '#7d8a90');
  outlined(() => { g.save(); g.translate(360, 1000); rr(-150, -360, 300, 360, 26, '#f2f2f2'); rr(-162, -390, 324, 46, 14, '#3a7bd5'); rect(-150, -250, 300, 90, '#3a7bd5'); g.restore(); }, 6);
  txt('РИС', 360, 795, '900 54px Arial Black, Arial', '#fff');
  // крупинки сыплются
  for (let i = 0; i < 30; i++) { const k = ((t * 0.8 + i / 30) % 1); ell(300 + (i * 37) % 120, 420 + k * 180, 6, 3, '#fffdf3', i); }
  // штамп
  const k = ease((t - d * 0.5) / 0.25); if (k > 0) { g.save(); g.translate(520, 560); g.rotate(-0.2); g.scale(1.6 - 0.6 * k, 1.6 - 0.6 * k); g.globalAlpha = k; g.strokeStyle = '#c0392b'; g.lineWidth = 10; g.strokeRect(-130, -55, 260, 110); txt('20+ ЛЕТ', 0, 4, '900 56px Arial Black, Arial', '#c0392b'); g.restore(); g.globalAlpha = 1; }
  txt('герметично · прохладно · темно', 360, 1160, '700 30px Segoe UI, Arial', '#33414a');
};

// 8. Белок: бобовые и консервы — 40 кг
DRAW.protein = (t, d) => {
  room('#d9c7a6', '#8a6544');
  sack(150, 900, 0.95, 'ФАСОЛЬ', '#b6553a'); sack(330, 900, 0.95, 'ЧЕЧЕВИЦА', '#d38b3e'); sack(510, 900, 0.95, 'ГОРОХ', '#b9b25a');
  for (let i = 0; i < 8; i++) { const k = ease((t - 0.4 - i * 0.1) / 0.25); if (k <= 0) continue; g.save(); g.translate(0, (1 - k) * -300); can(110 + (i % 4) * 165, 1110 + Math.floor(i / 4) * 10, 0.9, i % 2 ? 'РЫБА' : 'МЯСО', i % 2 ? '#2f6fb0' : '#c0392b'); g.restore(); }
  bigLabel('+ 40 КГ', 330, '#c0392b', ease((t - d * 0.55) / 0.3), 84);
};

// 9. Бобовым нужна вода — отсылка к колодцу
DRAW.beanswater = (t, d) => {
  room('#d8c3a0', '#8a6544');
  rr(140, 760, 440, 220, 16, '#ececec'); circ(360, 770, 90, '#333'); glow(360, 780, 120, 'rgba(255,120,40,.45)');
  outlined(() => { rr(230, 600, 260, 170, 20, '#8d969b'); rr(210, 600, 300, 26, 12, '#5f686d'); }, 5);
  for (let i = 0; i < 10; i++) circ(260 + i * 22, 612 + Math.sin(t * 10 + i) * 3, 9, i % 2 ? '#b6553a' : '#c8673f');
  // капли воды летят в кастрюлю
  for (let i = 0; i < 8; i++) { const k = ((t * 1.1 + i / 8) % 1); ell(240 + i * 30, 300 + k * 290, 7, 10, 'rgba(90,170,240,.9)'); }
  const k = ease((t - d * 0.55) / 0.3); if (k > 0) { g.globalAlpha = k; rr(470, 230, 200, 200, 30, '#fff'); txt('💧', 570, 300, '70px Segoe UI Emoji', '#000'); txt('КОЛОДЕЦ ✔', 570, 390, '900 26px Arial Black, Arial', '#2fb65a'); g.globalAlpha = 1; }
};

// 10. Жиры: масло, топлёное, орехи
DRAW.fats = (t, d) => {
  room('#e1cfa8', '#8a6544');
  rect(60, 820, 600, 18, '#6b4c36');
  [0, 1, 2].forEach(i => { const k = ease((t - 0.2 - i * 0.2) / 0.3); if (k <= 0) return; g.save(); g.translate(0, (1 - k) * -300); bottle(140 + i * 95, 820, 1.0); g.restore(); });
  outlined(() => { rr(440, 700, 110, 120, 14, '#f4e0a0'); rr(434, 690, 122, 24, 8, '#d4af37'); }, 4); txt('ГХИ', 495, 770, '800 22px Arial Black, Arial', '#7a5a2a');
  for (let i = 0; i < 9; i++) ell(590 + (i % 3) * 26, 800 - Math.floor(i / 3) * 20, 14, 10, '#a2703d', i);
  bigLabel('20–25 Л', 330, '#c0392b', ease((t - d * 0.5) / 0.3), 84);
};

// 11. Жиры портятся за 1–3 года
DRAW.fatswarn = (t, d) => {
  infoBg();
  bottle(360, 880, 1.8);
  const k = ease((t - 0.3) / 0.3);
  if (k > 0) { g.save(); g.translate(360, 380); g.scale(k, k); circ(0, 0, 120, '#fff'); g.strokeStyle = '#e2362b'; g.lineWidth = 14; g.beginPath(); g.arc(0, 0, 104, 0, 7); g.stroke();
    line(0, 0, 0, -70, '#222', 8); line(0, 0, Math.cos(t * 3) * 60, Math.sin(t * 3) * 60, '#e2362b', 6); g.restore(); }
  bigLabel('1–3 ГОДА', 600, '#ff5a4e', ease((t - d * 0.4) / 0.3), 80);
};

// 12. Умножаем на два: Амир и Тахмина
DRAW.x2 = (t, d) => {
  infoBg();
  drawKir(230, 1200, 0.8, { face: 'determined', t });
  g.save(); g.translate(500, 820); drawAnya(0, 0, 1.15); g.restore();
  const k = ease((t - 0.4) / 0.3);
  bigLabel('× 2', 300, '#ffd43b', k, 150);
  const k2 = ease((t - d * 0.5) / 0.3); if (k2 > 0) { g.globalAlpha = k2; txt('≈ 400 КГ', 360, 450, '900 60px Arial Black, Arial', '#fff'); g.globalAlpha = 1; }
  glow(360, 760, 200 + Math.sin(t * 3) * 20, 'rgba(255,80,120,.15)');
  txt('❤', 365, 700, '70px Segoe UI Emoji', '#ff4d6d');
};

// 13. Разные магазины: маршрут по карте
DRAW.shops = (t, d) => {
  rect(0, 0, W, H, '#8ea476'); const r = rng(13); for (let i = 0; i < 70; i++) circ(r() * W, r() * H, 8 + r() * 16, 'rgba(60,90,50,.3)');
  for (let x = 60; x < W; x += 150) rect(x, 0, 26, H, '#d8d2c4'); for (let y = 100; y < H; y += 200) rect(0, y, W, 26, '#d8d2c4');
  const pts = [[150, 260], [560, 460], [170, 760], [540, 1030]];
  const p = ease(t / (d * 0.85));
  // маршрут
  g.setLineDash([16, 12]); g.strokeStyle = '#e2362b'; g.lineWidth = 8; g.beginPath(); g.moveTo(360, 1220);
  const segs = [[360, 1220], ...pts]; const total = segs.length - 1, cur = p * total;
  for (let i = 1; i < segs.length; i++) { if (cur >= i) g.lineTo(segs[i][0], segs[i][1]); else if (cur > i - 1) { const f = cur - (i - 1); g.lineTo(lerp(segs[i - 1][0], segs[i][0], f), lerp(segs[i - 1][1], segs[i][1], f)); break; } }
  g.stroke(); g.setLineDash([]);
  pts.forEach(([x, y], i) => { const k = ease((cur - i) * 2); outlined(() => { rr(x - 60, y - 50, 120, 90, 10, '#f4f1ea'); rect(x - 60, y - 50, 120, 24, ['#e2362b', '#2f6fb0', '#2fb65a', '#f0a020'][i]); }, 4);
    txt('🛒', x, y + 12, '40px Segoe UI Emoji', '#000'); if (k > 0) tick(x + 55, y - 55, 0.7, true, k); });
  // тележка Амира едет
  const seg = Math.min(total - 1, Math.floor(cur)), f = cur - seg; const cx = lerp(segs[seg][0], segs[seg + 1][0], f), cy = lerp(segs[seg][1], segs[seg + 1][1], f);
  circ(cx, cy, 26, '#fff'); txt('🛒', cx, cy + 2, '34px Segoe UI Emoji', '#000');
};
