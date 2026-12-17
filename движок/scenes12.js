// ДЕНЬ МИНУС 14 — Сезон 2 · Серия 4: «Неубиваемая машина»

// броневик инкассаторов сбоку (x — центр, by — земля)
function vanSide(x, by, s, o = {}) {
  g.save(); g.translate(x, by); g.scale(s, s); if (o.flip) g.scale(-1, 1);
  outlined(() => {
    rr(-300, -230, 600, 200, 30, '#3e4a3a'); rr(-300, -380, 360, 170, 24, '#3e4a3a'); rr(40, -330, 160, 120, 20, '#3e4a3a');
    rr(-270, -350, 130, 90, 10, '#1c262e'); rr(-120, -350, 150, 90, 10, '#1c262e'); rr(70, -310, 110, 70, 10, '#1c262e');
    for (let i = -1; i <= 1; i += 2) { circ(i * 190, -20, 80, '#141414'); circ(i * 190, -20, 36, '#555'); }
    rr(250, -150, 70, 40, 10, o.lights ? '#ffe9a0' : '#555'); rect(-200, -150, 300, 40, '#2e382c');
  }, 6);
  txt('ИНКАССАЦИЯ', -50, -125, '900 30px Arial Black, Arial', '#d8e4c8');
  if (o.lights) glow(300, -130, 260, 'rgba(255,230,160,.35)');
  g.restore();
}
function headlampBeam(x, y, a, len = 600) { g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.rotate(a); const gr = g.createLinearGradient(0, 0, len, 0); gr.addColorStop(0, 'rgba(255,240,190,.45)'); gr.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.lineTo(len, -150); g.lineTo(len, 150); g.closePath(); g.fill(); g.restore(); }
function garageBack() { rect(0, 0, W, H, '#07080c'); for (let i = 0; i < 9; i++) rect(0, 200 + i * 80, W, 8, '#101318'); rect(0, 1000, W, 280, '#121316'); for (let i = 0; i < 5; i++) rect(i * 160 + 40, 1100, 80, 6, 'rgba(255,220,90,.2)'); }
// охранник-зомби в бронежилете
function guard(x, by, s, t) {
  g.save(); g.translate(x, by); g.scale(s, s); g.rotate(Math.sin(t * 2.4) * 0.05);
  outlined(() => {
    rr(-48, -230, 40, 230, 16, '#20242c'); rr(8, -230, 40, 230, 16, '#20242c');
    rr(-80, -520, 160, 300, 40, '#33404a'); rr(-70, -500, 140, 230, 20, '#1f2a20');
    g.save(); g.translate(-75, -500); g.rotate(-1.4); rr(-14, 0, 28, 220, 14, '#7d8a6a'); g.restore();
    g.save(); g.translate(75, -500); g.rotate(-1.7); rr(-14, 0, 28, 220, 14, '#7d8a6a'); g.restore();
    ell(0, -580, 56, 64, '#7d8a6a'); rr(-62, -650, 124, 40, 16, '#1e2836');
    rr(-80, -250, 160, 24, 6, '#111');
  }, 5);
  txt('ОХРАНА', 0, -400, '900 26px Arial Black, Arial', '#d8e4c8');
  zEyes(0, -590, 0.9, t, 61, '255,40,40');
  g.restore();
}

// 1. Ворота приоткрыты, внутри глаза (видно с первого кадра)
DRAW.garageOpen = (t) => {
  rect(0, 0, W, H, vgrad(0, H, ['#0d0f18', '#1e2230'])); rect(0, 1000, W, 280, '#1a1a1e');
  outlined(() => { rr(60, 380, 600, 620, 8, '#3a3f46'); rr(110, 560, 500, 440, 6, '#05060a'); for (let i = 0; i < 5; i++) rect(110, 560 + i * 52, 500, 8, '#2a2e34'); }, 6);
  rr(110, 400, 500, 100, 10, '#1b2530'); txt('ИНКАССАЦИЯ', 360, 452, '900 50px Arial Black, Arial', '#7cf2ff');
  for (let i = 0; i < 3; i++) zEyes(220 + i * 140, 880 + (i % 2) * 40, 0.8, t, i + 80, '255,40,40');
  txt('👀', 360, 250, '100px Segoe UI Emoji', '#000');
};
// 2. Зачем броневик
DRAW.whyArmored = (t, d) => {
  rect(0, 0, W, H, vgrad(0, H, ['#24201a', '#3a2e22']));
  rr(60, 180, 600, 120, 22, 'rgba(0,0,0,.55)'); txt('БРОНЕВИК', 360, 226, '900 48px Arial Black, Arial', '#ffd43b'); txt('толстые стёкла · тяжёлый кузов', 360, 274, '700 26px Segoe UI, Arial', '#e8dcc4');
  vanSide(360, 900, 0.95);
  const k1 = ease((t - d * 0.3) / 0.25), k2 = ease((t - d * 0.55) / 0.25);
  if (k1 > 0) { g.globalAlpha = k1; txt('🛡️', 150, 1080, '80px Segoe UI Emoji', '#000'); g.globalAlpha = 1; }
  if (k2 > 0) { g.globalAlpha = k2; txt('⚖️', 570, 1080, '80px Segoe UI Emoji', '#000'); g.globalAlpha = 1; }
};
// 3. Заходим тихо: Тахмина с арбалетом, Амир с битой, фонари на лбу
DRAW.enterQuiet = (t) => {
  garageBack();
  const step = Math.sin(t * 5) * 5;
  drawTahmina(240, 1230 + step * 0.3, 0.74, { t, look: 2 });
  amirSmall(480, 1230, 0.76, t, { arm: 'up' }); nailBat(480 + 178 * 0.76, 1230 - 780 * 0.76 + 8, 0.9, -0.4);
  for (const [x, y] of [[240, 1230 - 690 * 0.74 + 40], [480, 1230 - 690 * 0.76]]) { circ(x, y, 10, '#ffe9a0'); headlampBeam(x, y, -1.2, 520); }
  txt('🤫', 360, 330, '80px Segoe UI Emoji', '#000');
};
// 4. Три броневика в темноте
DRAW.threeVans = (t) => {
  garageBack();
  const bx = 360 + Math.sin(t * 1.1) * 240;
  for (let i = 0; i < 3; i++) vanSide(170 + i * 200, 620 + i * 230, 0.42 + i * 0.12);
  g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(bx, 700, 0, bx, 700, 260); gr.addColorStop(0, 'rgba(255,240,200,.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.restore();
  badge('×3', 330, '#ffd43b', '#222');
};
// 5. Выходит охранник в бронежилете
DRAW.guardZombie = (t, d) => {
  garageBack(); vanSide(560, 1000, 0.6);
  const k = ease(t / Math.max(0.5, d * 0.5));
  guard(lerp(720, 300, k), 1240, 1.0, t);
  headlampBeam(0, 700, -0.1, 700);
};
// 6. Бита по бронежилету бесполезна
DRAW.vestBat = (t, d) => {
  rect(0, 0, W, H, vgrad(0, H, ['#24201a', '#3a2e22']));
  guard(360, 1240, 1.05, t);
  const sw = ease(Math.min(1, t / (d * 0.4)));
  nailBat(120, 800, 1.0, lerp(-0.6, 1.2, sw));
  if (sw >= 1) { badge('НЕ ПРОБИТЬ', 330, '#e2362b', '#fff', ease((t - d * 0.4) / 0.2)); txt('↔️', 600, 1100, '80px Segoe UI Emoji', '#000'); }
};
// 7. Выстрел из арбалета — без подробностей
DRAW.crossbowShot = (t, d) => {
  garageBack();
  drawTahmina(220, 1250, 0.78, { t, look: 4 });
  g.save(); g.translate(300, 1250 - 600 * 0.78); g.rotate(-0.05); outlined(() => { rr(-20, -10, 260, 20, 8, '#6b4a30'); g.strokeStyle = '#2a2a2e'; g.lineWidth = 12; g.beginPath(); g.moveTo(10, -90); g.quadraticCurveTo(50, 0, 10, 90); g.stroke(); }, 4); g.restore();
  const fire = d * 0.5;
  if (t > fire) { const k = Math.min(1, (t - fire) / 0.15); line(540, 1250 - 600 * 0.78, 540 + k * 200, 1250 - 600 * 0.78, '#c0392b', 6); const f = 1 - Math.min(1, (t - fire) / 0.4); if (f > 0) rect(0, 0, W, H, `rgba(0,0,0,${0.8 * f})`); badge('ТИШИНА', 330, 'rgba(0,0,0,.7)', '#7cf2ff'); }
  else { g.save(); g.globalAlpha = 0.85; guard(620, 1150, 0.55, t); g.restore(); g.strokeStyle = 'rgba(255,60,60,.7)'; g.lineWidth = 3; g.beginPath(); g.arc(620, 1150 - 590 * 0.55, 40, 0, 6.283); g.stroke(); }
};
// 8. Щит с ключами — пустой
DRAW.keyBoardEmpty = (t, d) => {
  garageBack();
  outlined(() => { rr(140, 420, 440, 560, 12, '#6b4a30'); }, 6);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const x = 210 + c * 100, y = 500 + r * 120; circ(x, y, 8, '#c9ced3'); }
  const bx = 360 + Math.sin(t * 2) * 120; glow(bx, 700, 220, 'rgba(255,240,200,.25)');
  if (t > d * 0.5) badge('ПУСТО', 330, '#e2362b', '#fff', ease((t - d * 0.5) / 0.2));
};
// 9. Тахмина: ключи у него на поясе
DRAW.tahminaKeys = (t) => {
  rect(0, 0, W, H, vgrad(0, H, ['#14161e', '#2e2a34'])); glow(360, 520, 420, 'rgba(255,220,170,.22)');
  drawAnya(360, 560, 2.3, { talk: true });
  g.save(); g.translate(580, 980); g.rotate(Math.sin(t * 4) * 0.15); outlined(() => { g.strokeStyle = '#c9ced3'; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, 34, 0, 6.283); g.stroke(); for (let i = 0; i < 3; i++) { g.save(); g.rotate(0.5 + i * 0.5); rr(30, -8, 90, 16, 6, '#d9b44a'); g.restore(); } }, 3); g.restore();
  txt('🔑', 580, 820, '70px Segoe UI Emoji', '#000');
};
// 10. Ключ подошёл — мотор рычит
DRAW.vanStart = (t, d) => {
  garageBack();
  const on = t > d * 0.3, sh = on ? Math.sin(t * 70) * 3 : 0;
  vanSide(360 + sh, 1040, 1.0, { lights: on });
  if (on) { for (let i = 0; i < 4; i++) { const q = (t * 2 + i / 4) % 1; circ(40 - q * 60, 960 - q * 50, 16 + q * 30, `rgba(170,160,150,${0.5 * (1 - q)})`); } badge('ВРРРУМ!', 330, '#ffd43b', '#222', ease((t - d * 0.3) / 0.2)); }
};
// 11. Зомби бегут на звук, ворота закрыты
DRAW.hordeGate = (t, d) => {
  rect(0, 0, W, H, vgrad(0, H, ['#1a0a10', '#30161a']));
  outlined(() => { rr(60, 380, 600, 700, 8, '#3a3f46'); for (let i = 0; i < 12; i++) rect(70, 400 + i * 56, 580, 10, '#2a2e34'); }, 6);
  horde(40, 1000, 1270, t, 91, true, Math.sin(t * 3) * 8);
  const on = Math.floor(t * 3) % 2; badge('ЗАКРЫТО', 270, on ? '#e2362b' : '#8a1a14', '#fff');
};
// 12. Сквозь ворота
DRAW.gateCrash = (t, d) => {
  rect(0, 0, W, H, vgrad(0, H, ['#3a2a3a', '#d98a6a'])); rect(0, 1040, W, 240, '#3a3a40');
  const hit = d * 0.35, k = ease(Math.min(1, t / hit));
  if (t < hit) outlined(() => { rr(60, 380, 600, 660, 8, '#3a3f46'); for (let i = 0; i < 12; i++) rect(70, 400 + i * 54, 580, 10, '#2a2e34'); }, 6);
  else { const q = Math.min(1, (t - hit) / 0.6); const r = rng(4); for (let i = 0; i < 9; i++) { g.save(); g.translate(360 + (r() - 0.5) * 300 + (r() - 0.5) * 700 * q, 700 + (r() - 0.5) * 300 - 300 * q); g.rotate((r() - 0.5) * 6 * q); rr(-90, -14, 180, 28, 6, '#3a3f46'); g.restore(); }
    const f = 1 - Math.min(1, (t - hit) / 0.25); if (f > 0) rect(0, 0, W, H, `rgba(255,255,255,${0.6 * f})`); }
  vanSide(lerp(-300, 360, k), 1180, 0.9, { lights: true });
  if (t > hit) badge('БА-БАХ!', 270, '#e2362b', '#fff');
};
// 13. Зомби отскакивают от брони
DRAW.vanPush = (t, d) => {
  rect(0, 0, W, H, vgrad(0, H, ['#6a7a98', '#c8b898'])); rect(0, 980, W, 300, '#4a4a50');
  const sh = Math.sin(t * 20) * 2; vanSide(330, 1140 + sh, 0.95, { lights: true });
  for (let i = 0; i < 4; i++) { const q = ((t * 0.9 + i / 4) % 1); g.save(); g.translate(560 + q * 300, 1100 - Math.sin(q * Math.PI) * 400); g.rotate(q * 5); zombie(0, 0, 0.55, t, 100 + i); g.restore(); }
  badge('БРОНЯ!', 330, 'rgba(0,0,0,.6)', '#7cf2ff');
};
// 14. Броневик у ворот дачи
DRAW.vanHome = (t) => {
  rect(0, 0, W, H, vgrad(0, 900, ['#3a3f6a', '#d98a6a', '#f2c48a'])); circ(560, 700, 80, '#ffdca0'); glow(560, 700, 300, 'rgba(255,200,140,.35)');
  rect(0, 900, W, 380, '#5a6a44');
  gateBars();
  vanSide(380, 1150, 0.85);
  drawTahmina(620, 1260, 0.4, { t, look: 2 }); amirSmall(90, 1260, 0.42, t, {});
  badge('НАША КРЕПОСТЬ', 300, 'rgba(0,0,0,.55)', '#ffd43b');
};
// 15. Бак наполовину пуст (и для тизера)
DRAW.fuelGauge = (t) => {
  rect(0, 0, W, H, vgrad(0, H, ['#14161c', '#26222a']));
  g.save(); g.translate(360, 820); outlined(() => circ(0, 0, 240, '#1a1c22'), 6);
  for (let i = 0; i <= 4; i++) { const a = Math.PI * (1 + i * 0.25); line(Math.cos(a) * 190, Math.sin(a) * 190, Math.cos(a) * 225, Math.sin(a) * 225, i === 0 ? '#e2362b' : '#ddd', 8); }
  txt('E', -170, -40, '900 44px Arial Black, Arial', '#e2362b'); txt('F', 170, -40, '900 44px Arial Black, Arial', '#ddd'); txt('½', 0, -150, '900 44px Arial Black, Arial', '#ffd43b');
  const a = Math.PI * (1.5 + Math.sin(t * 3) * 0.02); line(0, 0, Math.cos(a) * 190, Math.sin(a) * 190, '#ff5a2b', 12); circ(0, 0, 24, '#ff5a2b'); g.restore();
  txt('⛽', 360, 1130, '90px Segoe UI Emoji', '#000');
};
// тизер: заправка
DRAW.gasStation = (t) => {
  rect(0, 0, W, H, vgrad(0, H, ['#0d0f18', '#2a1e22'])); rect(0, 1000, W, 280, '#1c1c20');
  outlined(() => { rect(60, 380, 600, 70, '#c0392b'); rr(100, 450, 40, 550, 6, '#d8dde0'); rr(580, 450, 40, 550, 6, '#d8dde0'); rr(240, 700, 100, 300, 12, '#d8dde0'); rr(400, 700, 100, 300, 12, '#d8dde0'); }, 6);
  txt('АЗС', 360, 420, '900 50px Arial Black, Arial', '#fff');
  const on = Math.floor(t * 3) % 2; if (on) glow(360, 415, 300, 'rgba(255,60,40,.2)');
  for (let i = 0; i < 3; i++) zombie(160 + i * 200, 1120, 0.7, t, i + 110);
};
