// ДЕНЬ МИНУС 14 — сцены серии 7 «Дверь, которую не выбить» (+ кадр тизера серии 8)
const DOOR = '#7a5235', JAMB = '#5a3a24', STEEL = '#b9bcc2';

function doorFrame(x, y, w, h) { outlined(() => { rect(x - 26, y - 20, w + 52, 26, JAMB); rect(x - 26, y, 26, h, JAMB); rect(x + w, y, 26, h, JAMB); }, 5); }
function screw(x, y, len, col, k = 1) { g.save(); g.translate(x, y); rr(-14, -14, 14, 28, 4, '#888'); const L = len * k; rect(0, -6, L, 12, col); for (let i = 8; i < L; i += 12) line(i, -6, i + 6, 6, 'rgba(0,0,0,.35)', 2); poly([L, -6, L + 14, 0, L, 6], col); g.restore(); }

// 1. Дверь вылетает (флешбек)
DRAW.doorFly = (t, d) => {
  room('#5a4a40', '#3a2d26');
  const hit = 0.6, k = ease((t - hit) / 0.35);
  doorFrame(200, 260, 320, 720);
  g.save(); g.translate(200, 260); if (k > 0) { g.translate(320 * 0.5, 720 * 0.5); g.rotate(-0.35 * k); g.translate(-320 * 0.5 + 60 * k, -720 * 0.5 + 40 * k); }
  outlined(() => { rr(0, 0, 320, 720, 6, DOOR); rr(30, 40, 260, 280, 6, '#6b4630'); rr(30, 380, 260, 300, 6, '#6b4630'); circ(280, 380, 18, '#d4af37'); rr(262, 400, 36, 60, 6, '#d4af37'); }, 5);
  g.restore();
  if (k > 0) { for (let i = 0; i < 10; i++) { const a = i * 0.6, r = 80 + k * 260; rr(520 + Math.cos(a) * r * 0.5, 640 + Math.sin(a) * r * 0.6, 20, 8, 2, '#b0885a'); } rr(540 + k * 120, 600 - k * 80, 26, 90, 4, '#9aa0a6'); }
  if (t > hit && t < hit + 0.3) { rect(0, 0, W, H, 'rgba(255,255,255,.25)'); txt('БАМ!', 360, 200, '900 100px Arial Black, Arial', '#e2362b'); }
  for (let i = 0; i < 3; i++) silhouette(380 + i * 90, 1100, 2, '#140c0c', t * 6 + i);
};
// 2. Замок цел — вылетела ответная планка
DRAW.strikeTorn = (t) => {
  rect(0, 0, W, H, '#3a2d26');
  outlined(() => { rr(80, 200, 260, 860, 10, DOOR); rr(250, 560, 120, 160, 10, '#d4af37'); rr(330, 600, 60, 70, 8, STEEL); }, 6);
  txt('ЗАМОК ✔', 220, 470, '900 40px Arial Black, Arial', '#2fb65a');
  // вырванная планка с кусками дерева и короткими шурупами
  g.save(); g.translate(530, 640); g.rotate(0.5 + Math.sin(t * 2) * 0.05);
  outlined(() => { rr(-30, -110, 60, 220, 8, STEEL); rr(-50, -70, 100, 140, 6, '#b0885a'); rr(-30, -110, 60, 220, 8, STEEL); }, 5);
  screw(-10, -80, 26, '#c0c4c9'); screw(-10, 80, 26, '#c0c4c9');
  g.restore();
  txt('ПЛАНКА ✖', 540, 880, '900 40px Arial Black, Arial', '#e2362b');
};
// 4. Короткие шурупы в наличнике (разрез)
DRAW.strikeScrews = (t, d) => {
  rect(0, 0, W, H, '#efe6d6');
  rect(0, 300, 160, 700, '#c9a77a'); txt('ДВЕРЬ', 80, 650, '900 30px Arial Black, Arial', '#5a3d1e');
  outlined(() => rect(200, 300, 120, 700, '#b0885a'), 4); txt('НАЛИЧНИК', 260, 270, '800 24px Arial Black, Arial', '#5a3d1e');
  outlined(() => rect(320, 300, 300, 700, '#8a6a4a'), 4); txt('БРУС СТЕНЫ', 470, 270, '800 24px Arial Black, Arial', '#5a3d1e');
  rr(186, 520, 28, 260, 6, STEEL);
  const k = ease(t / 0.8); screw(214, 580, 60, '#c0c4c9', k); screw(214, 720, 60, '#c0c4c9', k);
  const k2 = ease((t - d * 0.5) / 0.3); if (k2 > 0) { g.globalAlpha = k2; rr(220, 400, 150, 60, 30, '#e2362b'); txt('1,5 см', 295, 431, '900 30px Arial Black, Arial', '#fff'); g.globalAlpha = 1; }
};
// 5. Длинные шурупы до бруса
DRAW.longScrews = (t, d) => {
  rect(0, 0, W, H, '#efe6d6');
  rect(0, 300, 160, 700, '#c9a77a');
  outlined(() => rect(200, 300, 120, 700, '#b0885a'), 4); outlined(() => rect(320, 300, 300, 700, '#8a6a4a'), 4);
  rr(186, 520, 28, 260, 6, STEEL);
  const k = ease(t / (d * 0.6)); screw(214, 580, 300, '#9fd17a', k); screw(214, 720, 300, '#9fd17a', k);
  if (k > 0.95) { rr(330, 400, 220, 60, 30, '#2fb65a'); txt('8 см', 440, 431, '900 32px Arial Black, Arial', '#fff'); tick(600, 860, 1, true, 1); }
};
// 6. Петли и шуруповёрт на малых оборотах
DRAW.hinges = (t) => {
  room('#d9c7a6', '#8a6544');
  doorFrame(200, 220, 320, 760);
  outlined(() => { rr(200, 220, 320, 760, 6, DOOR); }, 5);
  for (const y of [320, 820]) { outlined(() => { rr(170, y, 60, 110, 6, STEEL); }, 3); for (let i = 0; i < 3; i++) circ(200, y + 22 + i * 34, 6, '#666'); }
  // шуруповёрт
  g.save(); g.translate(330, 400 + Math.sin(t * 3) * 6); g.rotate(-0.15); outlined(() => { rr(0, -40, 200, 80, 20, '#f0a020'); rr(60, 30, 60, 150, 16, '#333'); rr(-60, -10, 70, 20, 6, '#999'); }, 4); g.restore();
  rr(400, 640, 220, 70, 35, '#2f6fb0'); txt('НИЗКИЕ ОБ.', 510, 676, '900 26px Arial Black, Arial', '#fff');
};
// 7. Плёнка на стекле: трескается, но не высыпается
DRAW.windowFilm = (t, d) => {
  room('#d9c7a6', '#8a6544');
  outlined(() => { rr(140, 260, 440, 560, 10, '#6b4c36'); }, 6);
  rect(166, 286, 388, 508, vgrad(286, 794, ['#9fc9e0', '#d7eaf3']));
  const k = ease((t - d * 0.35) / 0.15);
  if (k > 0) { const r = rng(7); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 3; for (let i = 0; i < 14; i++) { const a = r() * 6.283, L = (80 + r() * 200) * k; g.beginPath(); g.moveTo(360, 540); g.lineTo(360 + Math.cos(a) * L, 540 + Math.sin(a) * L); g.stroke(); } for (let c = 1; c < 4; c++) { g.beginPath(); g.arc(360, 540, 40 * c * k, 0, 7); g.stroke(); } }
  g.fillStyle = 'rgba(180,220,255,.18)'; g.fillRect(166, 286, 388, 508);
  rr(160, 860, 400, 70, 35, '#2fb65a'); txt('СТЕКЛО ДЕРЖИТСЯ', 360, 896, '900 28px Arial Black, Arial', '#fff');
};
// 8. Щиты изнутри
DRAW.windowBoards = (t) => {
  room('#d9c7a6', '#8a6544');
  outlined(() => rr(140, 260, 440, 560, 10, '#6b4c36'), 6); rect(166, 286, 388, 508, '#9fc9e0');
  for (let i = 0; i < 4; i++) { const k = ease((t - 0.2 - i * 0.2) / 0.25); if (k <= 0) continue; g.save(); g.translate(360, 330 + i * 128); g.rotate((i % 2 ? 0.05 : -0.05) * k); g.translate((1 - k) * -500, 0); outlined(() => rr(-230, -50, 460, 100, 8, '#b0885a'), 4); circ(-200, 0, 6, '#555'); circ(200, 0, 6, '#555'); g.restore(); }
};
// 9. Двор: убрать лестницу, бочки, дрова
DRAW.yardClear = (t, d) => {
  rect(0, 0, W, H, '#8fa865'); const r = rng(9); for (let i = 0; i < 50; i++) circ(r() * W, r() * H, 6 + r() * 14, 'rgba(60,90,40,.3)');
  outlined(() => rr(150, 300, 420, 520, 10, '#c9a77a'), 6); txt('ДОМ', 360, 560, '900 50px Arial Black, Arial', '#5a3d1e');
  const items = [[130, 360, '🪜'], [600, 420, '🛢️'], [600, 720, '🪵']];
  items.forEach(([x, y, ic], i) => { const k = ease((t - 0.4 - i * 0.4) / 0.3); txt(ic, x, y, '80px Segoe UI Emoji', '#000'); if (k > 0) tick(x + 40, y - 40, 0.8, false, k); });
};
// 10. Один вход
DRAW.oneEntry = (t) => {
  rect(0, 0, W, H, '#8fa865');
  outlined(() => rr(150, 300, 420, 560, 10, '#c9a77a'), 6);
  // двери: две закрыты щитами, одна — вход
  rr(330, 830, 60, 30, 4, '#5a3a24'); tick(360, 900, 0.8, true, 1);
  rr(140, 520, 30, 70, 4, '#5a3a24'); line(130, 510, 180, 600, '#e2362b', 8); line(180, 510, 130, 600, '#e2362b', 8);
  rr(550, 420, 30, 70, 4, '#5a3a24'); line(540, 410, 590, 500, '#e2362b', 8); line(590, 410, 540, 500, '#e2362b', 8);
  bigLabel('1 ВХОД', 220, '#2f5a24', ease((t - 0.3) / 0.3), 84);
};
// 11. Банки на проволоке
DRAW.cansAlarm = (t) => {
  rect(0, 0, W, H, vgrad(0, H, ['#0d1020', '#1b2235'])); rect(0, 860, W, 420, '#18220f');
  fence(820, '#5d4b37');
  g.strokeStyle = '#bbb'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 780); for (let x = 0; x <= W; x += 40) g.lineTo(x, 780 + Math.sin(x * 0.02 + t * 6) * (t % 2 < 0.4 ? 8 : 1)); g.stroke();
  for (let i = 0; i < 6; i++) { const x = 60 + i * 120, sw = (t % 2 < 0.4) ? Math.sin(t * 30 + i) * 0.4 : Math.sin(t + i) * 0.05; g.save(); g.translate(x, 780); g.rotate(sw); line(0, 0, 0, 40, '#bbb', 2); can(0, 140, 0.8, null, '#c9ced3'); g.restore(); }
  if (t % 2 < 0.4) txt('ДЗЫНЬ!', 360, 600, '900 70px Arial Black, Arial', '#ffd43b');
  zEyes(560, 760, 0.6, t, 2, '255,80,60');
};
// 12. Тахмина звонит, тревожная
DRAW.tahminaCall = (t) => {
  room('#d4dde2', '#7d8a90'); rect(0, 0, W, H, 'rgba(20,20,60,.35)');
  drawAnya(360, 560, 2.0, { sad: true, look: 3 });
  outlined(() => { g.save(); g.translate(500, 520); g.rotate(0.2); rr(-40, -80, 80, 160, 14, '#151518'); rr(-32, -70, 64, 140, 8, '#9fd0ee'); g.restore(); }, 4);
  if (Math.floor(t * 2) % 2) txt('📞 …', 560, 380, '50px Segoe UI Emoji', '#000');
};
// 13. «Мама… не берёт трубку»
DRAW.tahminaSadTalk = (t) => {
  room('#d4dde2', '#7d8a90'); rect(0, 0, W, H, 'rgba(20,20,60,.4)');
  drawAnya(360, 560, 2.3, { sad: true, talk: true });
};
// 14. Крыльцо, зарево над городом
DRAW.porch = (t) => {
  rect(0, 0, W, H, vgrad(0, 900, ['#05060c', '#1a1430', '#5a2a2a'])); glow(160, 760, 380, 'rgba(255,90,40,.35)');
  skyline(91, 800, '#140c10', '#a04020');
  rect(0, 800, W, 480, '#141c12');
  outlined(() => { rr(300, 960, 420, 40, 6, '#6b4c36'); rect(330, 1000, 20, 280, '#5a3a24'); rect(680, 1000, 20, 280, '#5a3a24'); }, 4);
  drawTahmina(470, 970, 0.72, { sad: true, look: -6 });
  const r = rng(14); for (let i = 0; i < 50; i++) circ(r() * W, r() * 500, r() * 1.5 + 0.3, `rgba(255,255,255,${0.3 + 0.5 * Math.abs(Math.sin(t + i))})`);
};

// ---------- тизер серии 8 ----------
DRAW.gateKnock = (t) => {
  rect(0, 0, W, H, vgrad(0, H, ['#05060c', '#121a2a'])); rect(0, 980, W, 300, '#10160c');
  outlined(() => { rr(140, 420, 440, 580, 8, '#4a3a2a'); for (let i = 0; i < 6; i++) rect(150 + i * 72, 430, 8, 560, '#3a2c20'); }, 6);
  const knock = [0.5, 0.9, 1.3].some(k => (t % 2) > k && (t % 2) < k + 0.12);
  if (knock) { rect(0, 0, W, H, 'rgba(255,255,255,.08)'); txt('ТУК!', 360 + (Math.random() - 0.5) * 20, 330, '900 90px Arial Black, Arial', '#fff'); }
  // тень за воротами — слишком высокая
  g.globalAlpha = 0.7; ell(360, 400, 60, 70, '#000'); rr(300, 440, 120, 300, 30, '#000'); g.globalAlpha = 1;
  zEyes(360, 400, 0.8, t, 8, '255,60,50');
};
