// ДЕНЬ МИНУС 14 — сцены серии 5 «Семена, которые не врут» (+ кадры тизера серии 6)
const SOIL = '#6b4226', SOIL_D = '#54331d', LEAF = '#5ea83c', LEAF_L = '#7cc456';

function seedPack(x, y, s, title, col, mark, rot = 0) {
  outlined(() => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
    rr(-70, -100, 140, 200, 10, '#fbf7ee'); rr(-60, -88, 120, 120, 8, col); circ(0, -28, 34, 'rgba(255,255,255,.35)');
    txt(title, 0, 58, '800 20px Arial Black, Arial', '#333');
    if (mark) { rr(18, -96, 50, 34, 8, '#e2362b'); txt(mark, 43, -78, '900 20px Arial Black, Arial', '#fff'); }
    g.restore(); }, Math.max(3, 4 * s));
}
function plant(x, by, s, healthy, t) {
  g.save(); g.translate(x, by); g.scale(s, s); g.rotate(Math.sin(t * 1.5 + x) * 0.04);
  line(0, 0, 0, healthy ? -160 : -70, healthy ? '#3f7d2a' : '#8a8a4a', 8);
  const n = healthy ? 5 : 2;
  for (let i = 0; i < n; i++) { const y = -30 - i * 28, sd = i % 2 ? 1 : -1; ell(sd * 30, y, 30, 12, healthy ? LEAF : '#a8a060', sd * 0.5); }
  if (healthy) { circ(0, -170, 16, '#e2362b'); circ(14, -150, 13, '#e2362b'); } else { circ(4, -76, 7, '#9a8a5a'); }
  g.restore();
}
function bed(y) { rr(-20, y, W + 40, 90, 30, SOIL); for (let x = 10; x < W; x += 60) ell(x, y + 18, 18, 6, SOIL_D); }

// 1. Мёртвое поле весной (флешбек)
DRAW.deadfield = (t) => {
  rect(0, 0, W, H, vgrad(0, 800, ['#3a3438', '#6a5a52'])); rect(0, 760, W, 520, '#5a4636');
  for (let r = 0; r < 5; r++) { const y = 800 + r * 90; rect(0, y, W, 6, '#4a3828'); for (let x = 30 + (r % 2) * 40; x < W; x += 90) { line(x, y, x + 6, y - 40, '#7a6a4a', 4); line(x + 6, y - 40, x + 18, y - 52, '#7a6a4a', 3); } }
  const r = rng(51); for (let i = 0; i < 6; i++) { const x = ((i * 160 + t * 30) % (W + 200)) - 100; zombie(x, 790, 0.45, t, i); }
  // пустая банка-ведро с надписью «семена»
  outlined(() => { rr(260, 980, 200, 160, 14, '#9aa3a8'); ell(360, 980, 100, 20, '#6e767a'); }, 5); txt('СЕМЕНА: 0', 360, 1070, '900 30px Arial Black, Arial', '#c0392b');
};

// 3. Пакетики семян
DRAW.seedpacks = (t) => {
  rect(0, 0, W, H, '#7a5235'); for (let y = 0; y < H; y += 90) rect(0, y, W, 3, 'rgba(0,0,0,.18)');
  const items = [['ТОМАТ', '#e2362b'], ['ОГУРЕЦ', '#5ea83c'], ['МОРКОВЬ', '#f08a24'], ['ТЫКВА', '#f0a020'], ['ФАСОЛЬ', '#b6553a'], ['ЛУК', '#c9a0d8']];
  items.forEach(([n, c], i) => { const k = ease((t - 0.1 - i * 0.12) / 0.3); if (k <= 0) return; g.save(); g.translate(0, (1 - k) * -200); seedPack(140 + (i % 3) * 220, 380 + Math.floor(i / 3) * 300, 1.1, n, c, null, (i % 2 ? 0.06 : -0.06)); g.restore(); });
};

// 4. Пакетики F1 — гибриды
DRAW.f1 = (t, d) => {
  rect(0, 0, W, H, '#7a5235'); for (let y = 0; y < H; y += 90) rect(0, y, W, 3, 'rgba(0,0,0,.18)');
  seedPack(220, 560, 1.6, 'ТОМАТ', '#e2362b', 'F1', -0.08); seedPack(500, 600, 1.6, 'ОГУРЕЦ', '#5ea83c', 'F1', 0.08);
  const k = ease((t - d * 0.45) / 0.3); if (k > 0) { g.save(); g.translate(360, 840); g.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); g.globalAlpha = k; rr(-200, -60, 400, 120, 20, '#fff'); txt('ГИБРИД', 0, 4, '900 64px Arial Black, Arial', '#e2362b'); g.restore(); g.globalAlpha = 1; }
};

// 5. Урожай F1 отличный, а из его семян — чахлое растение
DRAW.f1grow = (t, d) => {
  rect(0, 0, W, H, vgrad(0, 600, ['#b9e0f2', '#eef6f2'])); rect(0, 640, W, 640, GRASS);
  bed(560); bed(1000);
  const k1 = ease(t / (d * 0.35));
  for (let i = 0; i < 4; i++) plant(120 + i * 160, 580, 0.6 + 0.6 * k1, true, t);
  txt('ГОД 1', 90, 470, '900 34px Arial Black, Arial', '#2f5a24', 'left'); if (k1 > 0.9) tick(620, 450, 0.9, true, 1);
  const k2 = ease((t - d * 0.5) / (d * 0.3));
  if (k2 > 0) { for (let i = 0; i < 4; i++) plant(120 + i * 160, 1020, 0.5 + 0.4 * k2, false, t); txt('ГОД 2', 90, 900, '900 34px Arial Black, Arial', '#7a5a2a', 'left'); tick(620, 880, 0.9, false, k2); }
};

// 6. Сортовые семена: бесконечный цикл
DRAW.heirloom = (t, d) => {
  rect(0, 0, W, H, vgrad(0, H, ['#eaf4e2', '#cfe3bd']));
  const cx = 360, cy = 640, R = 220;
  g.strokeStyle = '#2f8a3a'; g.lineWidth = 12; g.beginPath(); g.arc(cx, cy, R, 0, 6.283); g.stroke();
  const a = t * 1.2; poly([cx + Math.cos(a) * R, cy + Math.sin(a) * R, cx + Math.cos(a - 0.25) * (R + 30), cy + Math.sin(a - 0.25) * (R + 30), cx + Math.cos(a - 0.25) * (R - 30), cy + Math.sin(a - 0.25) * (R - 30)], '#2f8a3a');
  [['🌱', -Math.PI / 2], ['🍅', 0], ['🫘', Math.PI / 2], ['🌾', Math.PI]].forEach(([ic, an]) => { const x = cx + Math.cos(an) * R, y = cy + Math.sin(an) * R; circ(x, y, 56, '#fff'); g.strokeStyle = '#2f8a3a'; g.lineWidth = 5; g.beginPath(); g.arc(x, y, 56, 0, 7); g.stroke(); txt(ic, x, y + 4, '56px Segoe UI Emoji', '#000'); });
  txt('∞', cx, cy + 10, '900 150px Arial Black, Arial', '#2f8a3a');
  seedPack(130, 1080, 1.0, 'СОРТ', '#5ea83c', null, -0.06); tick(190, 990, 0.9, true, ease((t - d * 0.4) / 0.25));
};

// 7. Картошка: 1 кг → 10+ кг
DRAW.potato = (t, d) => {
  rect(0, 0, W, H, '#8a5a36');
  const potato = (x, y, s) => outlined(() => { ell(x, y, 34 * s, 26 * s, '#c99a5a'); circ(x - 10 * s, y - 6 * s, 3 * s, '#9a6e3a'); circ(x + 12 * s, y + 4 * s, 3 * s, '#9a6e3a'); }, 3);
  potato(150, 520, 1.6); txt('1 КГ', 150, 640, '900 46px Arial Black, Arial', '#fff');
  txt('→', 300, 520, '900 90px Arial Black, Arial', '#ffd43b');
  const n = Math.floor(ease(t / (d * 0.7)) * 22);
  for (let i = 0; i < n; i++) potato(420 + (i % 5) * 56, 680 - Math.floor(i / 5) * 46, 1.0);
  const k = ease((t - d * 0.6) / 0.3); if (k > 0) { g.globalAlpha = k; txt('10+ КГ', 540, 780, '900 60px Arial Black, Arial', '#ffd43b'); g.globalAlpha = 1; }
  txt('больше всего калорий с сотки', 360, 1110, '700 30px Segoe UI, Arial', '#f5e6d3');
};

// 8. Фасоль: белок, хранится годами
DRAW.beansSeed = (t, d) => {
  room('#e1cfa8', '#8a6544');
  outlined(() => { rr(220, 560, 280, 360, 30, 'rgba(220,235,245,.7)'); rr(240, 540, 240, 40, 12, '#c0392b'); }, 6);
  const r = rng(8); for (let i = 0; i < 60; i++) { const fill = ease(t / (d * 0.6)); if (r() > fill) continue; ell(250 + r() * 220, 900 - r() * 320 * fill, 16, 10, r() < 0.5 ? '#b6553a' : '#e9e1d2', r() * 3); }
  bigLabel('БЕЛОК', 330, '#c0392b', ease((t - 0.3) / 0.3), 76);
  const k = ease((t - d * 0.55) / 0.3); if (k > 0) { g.globalAlpha = k; txt('хранится годами', 360, 1110, '800 36px Segoe UI, Arial', '#5a3d1e'); g.globalAlpha = 1; }
};

// 9. Тыква: лежит месяцами
DRAW.squash = (t, d) => {
  room('#d9c7a6', '#8a6544');
  const pumpkin = (x, y, s) => outlined(() => { g.save(); g.translate(x, y); g.scale(s, s); ell(-38, 0, 40, 58, '#e08a1e'); ell(38, 0, 40, 58, '#e08a1e'); ell(0, 0, 46, 62, '#f0a020'); rr(-8, -78, 16, 26, 6, '#5a7a2a'); g.restore(); }, 4);
  pumpkin(360, 760, 2.2);
  const k = ease((t - 0.3) / 0.4);
  if (k > 0) { g.save(); g.globalAlpha = k; for (let i = 0; i < 6; i++) { const m = i + 1; rr(70 + i * 100, 300, 80, 70, 10, '#fff'); txt(['ОКТ', 'НОЯ', 'ДЕК', 'ЯНВ', 'ФЕВ', 'МАР'][i], 110 + i * 100, 335, '800 22px Arial Black, Arial', '#333'); if (ease((t - 0.3 - i * 0.2) / 0.2) > 0.5) tick(140 + i * 100, 300, 0.45, true, 1); } g.restore(); g.globalAlpha = 1; }
  txt('без холодильника', 360, 1120, '800 36px Segoe UI, Arial', '#5a3d1e');
};

// 10. Морковь, лук, чеснок, зелень — витамины
DRAW.greens = (t, d) => {
  rect(0, 0, W, H, vgrad(0, 500, ['#b9e0f2', '#eef6f2'])); rect(0, 520, W, 760, GRASS);
  bed(640); bed(880); bed(1120);
  for (let i = 0; i < 9; i++) { const x = 60 + i * 75, k = ease((t - i * 0.08) / 0.4); poly([x - 12, 650, x + 12, 650, x, 650 + 60 * k], '#f08a24'); for (let j = -1; j <= 1; j++) line(x, 650, x + j * 14, 650 - 50 * k, LEAF, 5); }
  for (let i = 0; i < 9; i++) { const x = 60 + i * 75, k = ease((t - 0.3 - i * 0.08) / 0.4); ell(x, 900, 22 * k, 18 * k, '#e8d4b0'); line(x, 885, x, 885 - 70 * k, '#3f8a2a', 6); }
  for (let i = 0; i < 12; i++) { const x = 40 + i * 56, k = ease((t - 0.6 - i * 0.05) / 0.4); for (let j = -2; j <= 2; j++) ell(x + j * 6, 1130 - 26 * k, 6, 22 * k, LEAF_L, j * 0.3); }
  bigLabel('ВИТАМИНЫ', 320, '#2f8a3a', ease((t - d * 0.5) / 0.3), 76);
};

// 11. Погреб: термометр +4…+12
DRAW.cellarTemp = (t, d) => {
  rect(0, 0, W, H, '#0e0b09');
  rect(80, 160, 560, 980, '#3a2d22'); for (let y = 180; y < 1120; y += 60) for (let x = (y / 60) % 2 ? 90 : 120; x < 630; x += 80) rr(x, y, 72, 52, 6, '#45362a');
  // мешки картошки и тыквы
  for (let i = 0; i < 3; i++) outlined(() => { rr(120 + i * 140, 900, 120, 160, 30, '#b89a5e'); }, 4);
  for (let i = 0; i < 3; i++) outlined(() => { ell(180 + i * 140, 1100, 50, 36, '#f0a020'); }, 3);
  glow(360, 500, 420, 'rgba(255,230,170,.22)');
  // термометр
  g.save(); g.translate(560, 560); rr(-26, -260, 52, 420, 26, '#fff'); circ(0, 170, 50, '#fff');
  const h = 120 + Math.sin(t * 2) * 6; rr(-12, 150 - h, 24, h + 10, 12, '#2f8af0'); circ(0, 170, 36, '#2f8af0');
  for (let i = 0; i < 6; i++) rect(-26, -220 + i * 60, 16, 4, '#333'); g.restore();
  rr(150, 320, 300, 110, 20, 'rgba(255,255,255,.95)'); txt('+4…+12 °C', 300, 376, '900 46px Arial Black, Arial', '#1f5f9a');
  // доски крышки с гвоздями на переднем плане
  const k = ease((t - d * 0.6) / 0.3); if (k > 0) { g.globalAlpha = k; rr(-20, 1150, W + 40, 140, 8, '#5b4230'); for (let i = 0; i < 8; i++) poly([60 + i * 85, 1160, 72 + i * 85, 1160, 66 + i * 85, 1130], '#9aa0a6'); g.globalAlpha = 1; }
};

// 12. Палыч одобрительно хмыкнул
DRAW.palychSmile = (t) => {
  rect(0, 0, W, H, vgrad(0, 700, ['#b9e0f2', '#eef6f2'])); rect(0, 760, W, 520, GRASS);
  bed(1150);
  drawPalych(360, 1180, 1.15, { t, face: 'smile' });
  fence(940, '#a88a62');
  txt('👍', 560, 520, '90px Segoe UI Emoji', '#000');
};

// 13. Такси у ворот, Тахмина с чемоданом (вечер)
DRAW.taxi = (t, d) => {
  rect(0, 0, W, H, vgrad(0, 900, ['#2c2f55', '#b5675a', '#e6a36a'])); rect(0, 860, W, 420, '#4f6a3e');
  dachaHouse(560, 860, 0.6, { lit: true });
  // такси уезжает
  const x = 80 - ease(t / d) * 400;
  outlined(() => { g.save(); g.translate(x, 1010); rr(-180, -90, 360, 80, 26, '#f6c343'); poly([-110, -90, -70, -150, 70, -150, 110, -90], '#f6c343'); rr(-30, -170, 60, 22, 6, '#222'); circ(-110, -10, 38, '#222'); circ(110, -10, 38, '#222'); g.restore(); }, 5);
  // чемодан и Тахмина
  outlined(() => { rr(470, 1060, 110, 150, 16, '#c0392b'); rr(505, 1030, 40, 36, 10, '#222'); }, 4);
  drawTahmina(360, 1230, 1.0, { t, look: 3 });
};

// 14. Тахмина смотрит на запасы
DRAW.tahminaPantry = (t, d) => {
  DRAW.pantry(t, d);
  drawTahmina(540, 1300, 1.05, { look: -4 + 8 * Math.sin(t * 0.8) });
};

// 15. Тахмина смеётся: «ты что, в секту попал?»
DRAW.tahminaTalk = (t) => {
  rect(0, 0, W, H, vgrad(0, H, ['#e8d6b8', '#c9a27a'])); rect(0, 980, W, 300, '#8a6544');
  glow(360, 500, 420, 'rgba(255,230,180,.35)');
  const shake = t < 1.2 ? Math.sin(t * 30) * 3 : 0;
  drawAnya(360 + shake, 560, 2.3, { talk: true, happy: t < 1.1 });
};

// 16. Амир крупно: «Пока»
DRAW.amirClose = (t) => {
  rect(0, 0, W, H, vgrad(0, H, ['#e8d6b8', '#c9a27a'])); rect(0, 980, W, 300, '#8a6544');
  drawKir(360, 2000, 1.85, { face: 'determined', t });
};

// 17. Ночь, колодец, стук
DRAW.wellKnock = (t, d) => {
  rect(0, 0, W, H, vgrad(0, H, ['#070915', '#141a2e'])); rect(0, 860, W, 420, '#1b2418');
  const r = rng(17); for (let i = 0; i < 80; i++) circ(r() * W, r() * 700, r() * 1.8 + 0.3, `rgba(255,255,255,${0.3 + 0.5 * Math.abs(Math.sin(t + i))})`);
  const knock = [0.6, 1.1, 1.6].some(k => t > k && t < k + 0.15);
  g.save(); g.translate(360 + (knock ? (Math.random() - 0.5) * 10 : 0), 1060);
  rr(-170, -200, 340, 200, 20, '#4a4a4a'); rect(-170, -480, 26, 300, '#3d2c20'); rect(144, -480, 26, 300, '#3d2c20'); poly([-220, -470, 0, -590, 220, -470], '#2c1f18');
  ell(0, -200, 156, 32, '#000');
  g.restore();
  glow(360, 860, 260 + (knock ? 60 : 0), 'rgba(120,255,140,.18)');
  if (knock) { txt('ТУК!', 360 + (Math.random() - 0.5) * 20, 640, '900 80px Arial Black, Arial', '#fff'); }
  if (t > d * 0.7) { const k = ease((t - d * 0.7) / 0.3); g.globalAlpha = k; zEyes(360, 860, 0.9, t, 5, '160,255,160'); g.globalAlpha = 1; }
};

// ---------- тизер серии 6 ----------
DRAW.generator = (t) => {
  rect(0, 0, W, H, vgrad(0, H, ['#0b0f1e', '#1d2333'])); rect(0, 900, W, 380, '#1e2a1c');
  dachaHouse(560, 900, 0.6, { lit: true });
  outlined(() => { g.save(); g.translate(260, 1000); rr(-150, -170, 300, 170, 14, '#e2362b'); rr(-130, -150, 160, 110, 8, '#333'); rect(-160, -10, 320, 20, '#222'); circ(80, -100, 30, '#888'); g.restore(); }, 5);
  for (let i = 0; i < 4; i++) { const k = ((t * 1.2 + i / 4) % 1); g.strokeStyle = `rgba(255,255,255,${0.5 * (1 - k)})`; g.lineWidth = 6; g.beginPath(); g.arc(260, 920, 80 + k * 500, -2.6, -0.5); g.stroke(); }
  for (let i = 0; i < 5; i++) zEyes(60 + i * 150, 820 + (i % 2) * 30, 0.6, t, i, '255,80,60');
};
DRAW.newsPhone = (t) => {
  rect(0, 0, W, H, '#1a1a22');
  outlined(() => { rr(170, 240, 380, 760, 46, '#151518'); rr(186, 256, 348, 728, 34, '#f2f2f2'); }, 6);
  rr(206, 290, 308, 60, 10, '#e2362b'); txt('СРОЧНО', 360, 320, '900 30px Arial Black, Arial', '#fff');
  txt('Неизвестная', 360, 420, '800 34px Segoe UI, Arial', '#222'); txt('инфекция', 360, 465, '800 34px Segoe UI, Arial', '#222'); txt('в порту', 360, 510, '800 34px Segoe UI, Arial', '#e2362b');
  rr(210, 560, 300, 200, 10, '#9fb8c8'); for (let i = 0; i < 5; i++) silhouette(240 + i * 60, 750, 0.8, '#333', t * 6 + i);
  txt('Люди кусаются…', 360, 820, '600 28px Segoe UI, Arial', '#555');
};
