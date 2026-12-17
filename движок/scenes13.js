// ДЕНЬ МИНУС 14 — Сезон 2 · Серия 5: «Топливо» (газогенератор на дровах — принцип, без чертежей)

function infoBack() { rect(0, 0, W, H, vgrad(0, H, ['#1c2430', '#2a2e3a'])); for (let y = 0; y < H; y += 60) rect(0, y, W, 1, 'rgba(124,242,255,.06)'); for (let x = 0; x < W; x += 60) rect(x, 0, 1, H, 'rgba(124,242,255,.06)'); }
function stepCard(n, title, sub, t) { const k = ease(t / 0.35); g.save(); g.globalAlpha = k; rr(60, 200, 600, 120, 22, 'rgba(0,0,0,.6)'); txt(n ? `ШАГ ${n} · ${title}` : title, 360, 246, '900 40px Arial Black, Arial', '#ffd43b'); txt(sub, 360, 292, '700 26px Segoe UI, Arial', '#e8dcc4'); g.restore(); }
// схема газогенератора: stage 1 — бункер, 2 — топка, 3 — охладитель и фильтр, 4 — смеситель и мотор
function gasifier(t, stage) {
  const hl = n => stage === n ? 1 : (stage ? 0.35 : 1);
  // газ бежит по трубам
  const flow = (pts, on) => { if (!on) return; for (let i = 0; i < 6; i++) { const q = (t * 0.8 + i / 6) % 1; const L = pts.length - 1, sgm = Math.min(L - 1, Math.floor(q * L)), f = q * L - sgm; const x = lerp(pts[sgm][0], pts[sgm + 1][0], f), y = lerp(pts[sgm][1], pts[sgm + 1][1], f); circ(x, y, 9, 'rgba(200,200,210,.8)'); } };
  // бункер + топка (вертикальная бочка)
  g.globalAlpha = hl(1); outlined(() => { rr(80, 420, 200, 300, 16, '#5a5e66'); rr(70, 400, 220, 40, 10, '#4a4e56'); }, 5);
  const r = rng(3); for (let i = 0; i < 14; i++) rr(100 + r() * 150, 450 + r() * 240, 28, 20, 6, '#9a6a3c');
  g.globalAlpha = hl(2); outlined(() => rr(80, 720, 200, 200, 16, '#4a4e56'), 5);
  const fl = 0.6 + 0.3 * Math.sin(t * 9); glow(180, 840, 120, `rgba(255,120,40,${0.5 * fl * hl(2)})`); for (let i = 0; i < 6; i++) rr(110 + i * 25, 840 + Math.sin(t * 7 + i) * 6, 22, 40, 8, `rgba(255,${120 + i * 15},40,${hl(2)})`);
  rr(120, 900, 120, 20, 6, '#222'); // зольник
  // труба к охладителю
  g.globalAlpha = hl(3); line(280, 760, 380, 760, '#7a7e86', 22); outlined(() => { for (let i = 0; i < 5; i++) rr(380, 560 + i * 60, 140, 26, 12, '#7a7e86'); rr(370, 560, 20, 266, 6, '#7a7e86'); rr(510, 560, 20, 266, 6, '#7a7e86'); }, 4);
  outlined(() => rr(560, 520, 110, 160, 14, '#6a5a3a'), 4); txt('ФИЛЬТР', 615, 610, '900 18px Arial Black, Arial', '#e8dcc4');
  line(520, 600, 560, 600, '#7a7e86', 18);
  // смеситель и мотор
  g.globalAlpha = hl(4); line(615, 680, 615, 960, '#7a7e86', 20); outlined(() => { circ(615, 990, 40, '#3a5a7a'); rr(470, 1040, 220, 140, 16, '#3a3f46'); }, 4);
  txt('ВОЗДУХ', 470, 990, '900 20px Arial Black, Arial', '#7cf2ff'); line(510, 990, 575, 990, '#7cf2ff', 6); txt('МОТОР', 580, 1116, '900 26px Arial Black, Arial', '#ffd43b');
  g.globalAlpha = 1;
  flow([[280, 760], [380, 760], [450, 700], [450, 600], [560, 600]], stage >= 2 || !stage);
  flow([[615, 680], [615, 980]], stage >= 3 || !stage);
  if (stage) { const P = [null, [180, 560, 130], [180, 820, 130], [520, 680, 190], [600, 1070, 150]][stage]; g.strokeStyle = '#ffd43b'; g.lineWidth = 6; g.setLineDash([14, 10]); g.beginPath(); g.arc(P[0], P[1], P[2] + Math.sin(t * 5) * 6, 0, 6.283); g.stroke(); g.setLineDash([]); }
}
function gunman(x, by, s) { g.save(); g.translate(x, by); g.scale(s, s); g.fillStyle = '#0a0b10'; g.beginPath(); g.ellipse(0, -170, 24, 28, 0, 0, 6.283); g.fill(); rr(-30, -140, 60, 140, 16, '#0a0b10'); g.save(); g.translate(10, -110); g.rotate(-0.25); rr(0, -6, 120, 12, 4, '#0a0b10'); g.restore(); g.restore(); }

// 1. Заправка занята — люди с ружьями на крыше (с первого кадра)
DRAW.gasOccupied = (t) => {
  rect(0, 0, W, H, vgrad(0, H, ['#2a3044', '#8a6a5a'])); rect(0, 1000, W, 280, '#2c2c30');
  outlined(() => { rect(40, 420, 640, 70, '#c0392b'); rr(90, 490, 40, 510, 6, '#d8dde0'); rr(590, 490, 40, 510, 6, '#d8dde0'); rr(250, 740, 90, 260, 12, '#d8dde0'); rr(390, 740, 90, 260, 12, '#d8dde0'); }, 6);
  txt('АЗС', 360, 462, '900 50px Arial Black, Arial', '#fff');
  for (let i = 0; i < 3; i++) gunman(160 + i * 200, 420, 0.9 + (i % 2) * 0.1);
  rr(170, 560, 380, 90, 10, '#e8dcc4'); txt('ЗАНЯТО', 360, 608, '900 50px Arial Black, Arial', '#c0392b');
  const on = Math.floor(t * 2) % 2; if (on) glow(360, 300, 300, 'rgba(255,240,200,.12)');
};
// 2. Уезжаем
DRAW.gasLeave = (t, d) => {
  rect(0, 0, W, H, vgrad(0, 900, ['#2a3044', '#8a6a5a'])); rect(0, 900, W, 380, '#2c2c30');
  outlined(() => { rect(380, 560, 340, 50, '#c0392b'); rr(420, 610, 30, 290, 6, '#d8dde0'); }, 5);
  for (let i = 0; i < 2; i++) gunman(480 + i * 140, 560, 0.7);
  const k = ease(t / Math.max(1, d)); vanSide(lerp(300, -150, k), 1150, 0.7, { flip: true });
  badge('УЕЗЖАЕМ', 300, 'rgba(0,0,0,.6)', '#fff');
};
// 3. Четверть бака
DRAW.fuelQuarter = (t) => {
  rect(0, 0, W, H, vgrad(0, H, ['#14161c', '#26222a']));
  g.save(); g.translate(360, 820); outlined(() => circ(0, 0, 240, '#1a1c22'), 6);
  for (let i = 0; i <= 4; i++) { const a = Math.PI * (1 + i * 0.25); line(Math.cos(a) * 190, Math.sin(a) * 190, Math.cos(a) * 225, Math.sin(a) * 225, i === 0 ? '#e2362b' : '#ddd', 8); }
  txt('E', -170, -40, '900 44px Arial Black, Arial', '#e2362b'); txt('F', 170, -40, '900 44px Arial Black, Arial', '#ddd');
  const a = Math.PI * (1.25 + Math.sin(t * 3) * 0.02); line(0, 0, Math.cos(a) * 190, Math.sin(a) * 190, '#ff5a2b', 12); circ(0, 0, 24, '#ff5a2b'); g.restore();
  const on = Math.floor(t * 2) % 2; circ(560, 1060, 26, on ? '#ffb02b' : '#4a300a'); txt('¼', 360, 1200, '900 90px Arial Black, Arial', '#ffd43b');
};
// 4. Палыч: в войну грузовики ездили на дровах
DRAW.palychWood = (t) => {
  rect(0, 0, W, H, vgrad(0, 900, ['#2c2f55', '#b5675a', '#e6a36a'])); rect(0, 920, W, 360, '#4f6a3e');
  // старый грузовик с бочками по бокам кабины — силуэт-«воспоминание» в рамке
  g.save(); g.globalAlpha = 0.85; rr(110, 330, 500, 300, 18, '#d8c8a0'); g.fillStyle = '#6a5a40';
  rr(170, 470, 220, 110, 10, '#6a5a40'); rr(390, 420, 150, 160, 10, '#6a5a40'); rr(140, 400, 50, 170, 14, '#4a3e2c'); circ(230, 590, 34, '#3a3020'); circ(470, 590, 34, '#3a3020');
  txt('1940-е', 360, 375, '900 34px Arial Black, Arial', '#6a5a40'); g.restore();
  drawPalych(360, 1360, 1.45, { t, talk: true });
  fence(1080, '#7d6548');
  txt('🪵', 600, 760, '90px Segoe UI Emoji', '#000');
};
// 5. Принцип: тлеют без воздуха → горючий газ
DRAW.gasPrinciple = (t, d) => {
  infoBack(); stepCard(0, 'ДРОВА → ГАЗ', 'тлеют почти без воздуха', t);
  outlined(() => rr(230, 560, 260, 360, 20, '#4a4e56'), 5);
  const fl = 0.6 + 0.3 * Math.sin(t * 9); glow(360, 840, 140, `rgba(255,120,40,${0.5 * fl})`); for (let i = 0; i < 7; i++) rr(255 + i * 30, 820 + Math.sin(t * 7 + i) * 6, 24, 50, 8, `rgb(255,${120 + i * 12},40)`);
  txt('O₂ ↓', 140, 870, '900 40px Arial Black, Arial', '#7cf2ff'); line(190, 860, 230, 860, '#7cf2ff', 4);
  for (let i = 0; i < 5; i++) { const q = (t * 0.7 + i / 5) % 1; circ(360 + Math.sin(q * 9 + i) * 30, 560 - q * 220, 16 + q * 20, `rgba(200,200,210,${0.7 * (1 - q)})`); }
  const k = ease((t - d * 0.5) / 0.3); if (k > 0) { g.globalAlpha = k; txt('🔥 ГОРЮЧИЙ ГАЗ', 360, 440, '900 40px Arial Black, Arial', '#ffd43b'); g.globalAlpha = 1; }
};
// 6–9. Схема по шагам
DRAW.genHopper = (t) => { infoBack(); stepCard(1, 'БУНКЕР', 'только сухие чурки', t); gasifier(t, 1); txt('💧✕', 600, 440, '60px Segoe UI Emoji', '#000'); };
DRAW.genHearth = (t) => { infoBack(); stepCard(2, 'ТОПКА', 'дрова тлеют → газ', t); gasifier(t, 2); };
DRAW.genCooler = (t) => { infoBack(); stepCard(3, 'ОЧИСТКА', 'трубы + фильтр', t); gasifier(t, 3); };
DRAW.genEngine = (t) => { infoBack(); stepCard(4, 'В МОТОР', 'газ + воздух вместо бензина', t); gasifier(t, 4); };
// 10. Тахмина: «Мы правда поедем на дровах?»
DRAW.tahminaWood = (t) => {
  rect(0, 0, W, H, vgrad(0, H, ['#2c2f55', '#b5675a'])); glow(360, 520, 420, 'rgba(255,220,170,.22)');
  drawAnya(360, 560, 2.3, { talk: true });
  txt('🪵❓', 580, 980, '80px Segoe UI Emoji', '#000');
};
// 11. Угарный газ — только на улице
DRAW.coWarning = (t, d) => {
  rect(0, 0, W, H, vgrad(0, H, ['#2a0a0e', '#140608']));
  outlined(() => { rr(120, 520, 480, 420, 12, '#3a3f46'); poly([100, 540, 360, 360, 620, 540], '#4a4f56'); }, 6);
  const k = ease((t - d * 0.4) / 0.25); if (k > 0) { g.save(); g.translate(360, 730); g.scale(k, k); g.strokeStyle = '#e2362b'; g.lineWidth = 26; g.beginPath(); g.moveTo(-200, -200); g.lineTo(200, 200); g.moveTo(200, -200); g.lineTo(-200, 200); g.stroke(); g.restore(); }
  badge('☠ CO · УГАРНЫЙ ГАЗ', 250, '#e2362b', '#fff');
  txt('НИКОГДА В ГАРАЖЕ', 360, 1120, '900 44px Arial Black, Arial', '#ffd43b');
};
// 12. 3 кг дров ≈ 1 литр бензина
DRAW.woodRatio = (t, d) => {
  infoBack(); stepCard(0, '3 КГ ДРОВ ≈ 1 Л', 'бензина', t);
  const r = rng(5); for (let i = 0; i < 12; i++) { const x = 120 + (i % 4) * 60, y = 760 - Math.floor(i / 4) * 50; rr(x, y, 54, 40, 10, '#9a6a3c'); circ(x + 10, y + 20, 8, '#c9a070'); }
  txt('=', 360, 760, '900 90px Arial Black, Arial', '#fff');
  outlined(() => { rr(470, 620, 140, 200, 18, '#c0392b'); rr(560, 590, 40, 40, 8, '#c0392b'); }, 5); txt('1 Л', 540, 730, '900 40px Arial Black, Arial', '#fff');
  const k = ease((t - d * 0.6) / 0.3); if (k > 0) { g.globalAlpha = k; for (let i = 0; i < 7; i++) txt('🌲', 70 + i * 96, 1100 + (i % 2) * 30, '70px Segoe UI Emoji', '#000'); g.globalAlpha = 1; }
};
// 13. Собираем во дворе
DRAW.genBuild = (t) => {
  rect(0, 0, W, H, vgrad(0, H, ['#8aa0b8', '#c8b898'])); rect(0, 900, W, 380, '#6a7a4a');
  vanSide(400, 1060, 0.7);
  outlined(() => { rr(40, 760, 130, 300, 14, '#5a5e66'); rr(30, 740, 150, 30, 8, '#4a4e56'); }, 5); line(170, 840, 210, 840, '#7a7e86', 14);
  amirSmall(150, 1270, 0.42, t, { arm: 'up' }); drawTahmina(600, 1270, 0.4, { t, look: 2 });
  const sp = Math.floor(t * 6) % 3 === 0; if (sp) { glow(190, 850, 60, 'rgba(255,240,150,.8)'); for (let i = 0; i < 5; i++) circ(190 + Math.cos(i) * 30, 850 + Math.sin(i * 2) * 30, 3, '#fff6b0'); }
  txt('🛢️ + 🔧', 360, 300, '80px Segoe UI Emoji', '#000');
};
// 14. Первый запуск — завёлся
DRAW.genFirstStart = (t, d) => {
  rect(0, 0, W, H, vgrad(0, 900, ['#3a3f6a', '#d98a6a', '#f2c48a'])); rect(0, 900, W, 380, '#5a6a44');
  const on = t > d * 0.5, sh = on ? Math.sin(t * 60) * 2 : 0;
  vanSide(420 + sh, 1120, 0.75, { lights: on });
  outlined(() => { rr(40, 820, 130, 300, 14, '#5a5e66'); rr(80, 700, 26, 130, 6, '#4a4e56'); }, 5);
  for (let i = 0; i < 5; i++) { const q = (t * 0.6 + i / 5) % 1; circ(93 + Math.sin(q * 6 + i) * 20, 690 - q * 380, 18 + q * 40, `rgba(120,120,130,${0.6 * (1 - q)})`); }
  if (on) badge('ЗАВЁЛСЯ! 🪵', 300, '#2fb65a', '#fff', ease((t - d * 0.5) / 0.2)); else txt('⏱ 10 МИН', 360, 300, '900 50px Arial Black, Arial', '#fff');
};
// 15. Дым видно за километр (и тизер)
DRAW.smokeSeen = (t) => {
  rect(0, 0, W, H, vgrad(0, H, ['#1a1e30', '#4a3a40'])); rect(0, 980, W, 300, '#1e2418');
  for (let i = 0; i < 9; i++) poly([i * 90 - 20, 980, i * 90 + 40, 820 - (i % 3) * 40, i * 90 + 100, 980], '#141a12');
  for (let i = 0; i < 8; i++) { const q = (t * 0.3 + i / 8) % 1; circ(520 + q * 60 + Math.sin(q * 5) * 20, 900 - q * 700, 30 + q * 90, `rgba(190,190,200,${0.8 * (1 - q)})`); }
  // бинокль: кто-то смотрит издалека
  g.save(); g.fillStyle = '#000'; g.beginPath(); g.rect(0, 0, W, H); g.moveTo(330, 640); g.arc(190, 640, 140, 0, 6.283); g.moveTo(670, 640); g.arc(530, 640, 140, 0, 6.283); g.globalAlpha = 0.85; g.fill('evenodd'); g.restore();
  txt('👁', 360, 1150, '80px Segoe UI Emoji', '#000');
};
