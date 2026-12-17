// ДЕНЬ МИНУС 14 — сцены серии 8 «День ноль» (финал сезона) + кадры тизера сезона 2

// 1. Таймер обнуляется и разбивается
DRAW.zeroTimer = (t, d) => {
  rect(0, 0, W, H, vgrad(0, H, ['#05060c', '#1d0c12']));
  const k = clamp(t / 0.9);
  const left = Math.max(0, 3 - Math.floor(k * 3.99));
  glow(360, 560, 380, `rgba(220,30,40,${0.25 + 0.2 * Math.sin(t * 8)})`);
  if (t < 1.0) {
    rr(90, 470, 540, 180, 28, 'rgba(20,0,4,.8)'); g.strokeStyle = '#ff4a4a'; g.lineWidth = 4; g.beginPath(); g.roundRect(90, 470, 540, 180, 28); g.stroke();
    txt('ДО ЗАРАЖЕНИЯ', 360, 505, '700 30px Segoe UI, Arial', '#ff8a8a'); txt(`0 Д 00:00:0${left}`, 360, 590, '800 70px Consolas, monospace', '#ff4a4a');
  } else {
    // осколки
    const p = ease((t - 1.0) / 0.6), r = rng(3);
    for (let i = 0; i < 14; i++) { const a = r() * 6.283, dist = p * (160 + r() * 260); g.save(); g.translate(360 + Math.cos(a) * dist, 560 + Math.sin(a) * dist); g.rotate(p * (r() - 0.5) * 4); g.globalAlpha = 1 - p * 0.6; poly([-40, -20, 50, -30, 30, 30, -50, 20], '#3a0a10'); g.restore(); }
    g.globalAlpha = 1;
    const k2 = ease((t - 1.1) / 0.3); g.save(); g.translate(360, 590); g.scale(0.5 + 0.5 * k2, 0.5 + 0.5 * k2); g.globalAlpha = k2; txt('ДЕНЬ 0', 0, 0, '900 130px Arial Black, Arial', '#ff2d2d'); g.restore(); g.globalAlpha = 1;
  }
};
// 2. Телефон: Тахмина не в сети
DRAW.offlinePhone = (t) => {
  rect(0, 0, W, H, '#14141c');
  outlined(() => { rr(170, 230, 380, 780, 46, '#151518'); rr(186, 246, 348, 748, 34, '#eef1f4'); }, 6);
  circ(360, 420, 70, '#e0a91c'); txt('Т', 360, 424, '700 64px Segoe UI, Arial', '#fff');
  txt('Тахмина', 360, 540, '800 44px Segoe UI, Arial', '#222'); txt('не в сети', 360, 595, '600 32px Segoe UI, Arial', '#e2362b');
  for (let i = 0; i < 3; i++) { rr(230, 660 + i * 90, 260, 64, 20, '#2f8af0'); txt(['Ты где?', 'Ответь!!', 'Я еду за тобой'][i], 360, 692 + i * 90, '600 26px Segoe UI, Arial', '#fff'); txt('✓', 470, 712 + i * 90, '700 18px Segoe UI', '#cfe0ff'); }
  if (Math.floor(t * 2) % 2) circ(430, 545, 8, '#e2362b');
};
// 5. Набрать воду во всё
DRAW.fillAll = (t, d) => {
  room('#d4dde2', '#7d8a90');
  outlined(() => { rr(60, 760, 360, 220, 60, '#f4f4f4'); }, 6); // ванна
  const p = ease(t / d);
  rect(90, 960 - 170 * p, 300, 170 * p, 'rgba(90,170,240,.75)');
  outlined(() => { rr(230, 640, 30, 120, 10, '#9aa3a8'); rr(200, 630, 90, 26, 10, '#9aa3a8'); }, 4);
  g.fillStyle = 'rgba(110,180,240,.8)'; rr(238, 760, 14, 200 - 170 * p, 6, g.fillStyle);
  // вёдра и бутыли
  for (let i = 0; i < 4; i++) { const x = 470 + (i % 2) * 120, y = 900 + Math.floor(i / 2) * 170, f = clamp(p * 1.4 - i * 0.15); outlined(() => rr(x, y, 90, 120, 14, '#2f6fb0'), 3); rect(x + 6, y + 116 - 108 * f, 78, 108 * f, 'rgba(140,200,255,.8)'); }
};
// 6. Шторы: свет видно / не видно
DRAW.curtains = (t, d) => {
  rect(0, 0, W, H, vgrad(0, H, ['#05060c', '#141a2e'])); rect(0, 900, W, 380, '#10160c');
  const k = ease((t - d * 0.4) / 0.4);
  dachaHouse(360, 900, 1.1, { lit: true });
  // плотные шторы закрывают окна
  if (k > 0) { g.save(); g.globalAlpha = k; for (const [x, y] of [[-125, -170], [65, -170], [-30, -290]]) rr(360 + x * 1.1, 900 + y * 1.1, 66, 66, 4, '#2a1a24'); g.restore(); }
  // лучи света от окон наружу (гаснут)
  g.save(); g.globalAlpha = 1 - k; glow(360, 700, 420, 'rgba(255,210,120,.35)'); g.restore();
  for (let i = 0; i < 4; i++) zEyes(80 + i * 180, 840 + (i % 2) * 40, 0.5, t, i, '255,80,60');
};
// 7. Авиарежим и минимальная яркость
DRAW.airplane = (t, d) => {
  rect(0, 0, W, H, '#14141c');
  outlined(() => { rr(170, 230, 380, 780, 46, '#151518'); rr(186, 246, 348, 748, 34, '#2c3a4a'); }, 6);
  const k = ease((t - 0.3) / 0.4);
  rr(230, 320, 260, 110, 30, k > 0.5 ? '#f0a020' : '#555'); txt('✈', 300, 375, '60px Segoe UI Emoji', '#fff'); txt(k > 0.5 ? 'ВКЛ' : 'ВЫКЛ', 410, 377, '900 34px Arial Black, Arial', '#fff');
  // ползунок яркости
  rr(230, 520, 260, 26, 13, '#555'); const b = lerp(0.9, 0.08, ease((t - d * 0.4) / 0.4)); rr(230, 520, 260 * b, 26, 13, '#ffd43b'); circ(230 + 260 * b, 533, 22, '#fff'); txt('☀', 360, 480, '40px Segoe UI Emoji', '#fff');
  // батарея
  outlined(() => { rr(290, 640, 140, 260, 20, '#222'); rr(330, 620, 60, 26, 8, '#222'); }, 4); rr(304, 680, 112, 206, 10, '#2fb65a'); txt('96%', 360, 790, '900 36px Arial Black, Arial', '#fff');
  g.globalAlpha = 1 - b * 0.6; rect(186, 246, 348, 748, 'rgba(0,0,0,.4)'); g.globalAlpha = 1;
};
// 8. С крыши: зарево и змея фар
DRAW.roofView = (t) => {
  rect(0, 0, W, H, vgrad(0, 900, ['#04050a', '#1a1430', '#6a2a1a'])); glow(360, 700, 520, 'rgba(255,90,40,.4)');
  skyline(81, 760, '#120a0c', '#b04020');
  // красная змея фар
  g.strokeStyle = 'rgba(255,40,40,.9)'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); for (let x = -20; x <= W + 20; x += 20) g.lineTo(x, 820 + Math.sin(x * 0.012 + 1) * 40); g.stroke();
  for (let i = 0; i < 40; i++) { const x = (i * 23 + t * 6) % W; circ(x, 820 + Math.sin(x * 0.012 + 1) * 40, 4, '#ffdede'); }
  rect(0, 1000, W, 280, '#0a0c08'); poly([0, 1000, 260, 900, 520, 1000], '#141010');
  // Амир-силуэт на крыше со спины
  g.save(); g.globalAlpha = 0.95; ell(250, 860, 34, 40, '#0a0808'); rr(206, 890, 88, 120, 30, '#0a0808'); g.restore();
};
// 9. Амир грустный крупно
DRAW.amirSad = (t) => {
  rect(0, 0, W, H, vgrad(0, H, ['#1a1430', '#4a2a2a'])); glow(360, 300, 400, 'rgba(255,90,40,.25)');
  drawKir(360, 2000, 1.85, { face: 'sad', t, talk: false });
};
// 10. План маршрута: не трасса, а грунтовка
DRAW.routePlan = (t, d) => {
  rect(0, 0, W, H, '#8ea476'); const r = rng(10); for (let i = 0; i < 70; i++) circ(r() * W, r() * H, 8 + r() * 16, 'rgba(60,90,50,.3)');
  // город сверху, дом снизу
  circ(360, 160, 150, '#9a958c'); glow(360, 160, 240, 'rgba(255,90,40,.35)'); txt('ГОРОД', 360, 166, '900 34px Arial Black, Arial', '#fff');
  rr(320, 1100, 80, 60, 8, '#c79a5a'); poly([310, 1104, 360, 1060, 410, 1104], ROOF);
  line(360, 1100, 360, 310, '#e2362b', 24); line(330, 700, 390, 760, '#fff', 8); line(390, 700, 330, 760, '#fff', 8); txt('ТРАССА', 470, 600, '900 26px Arial Black, Arial', '#e2362b');
  const p = ease(t / (d * 0.8));
  g.setLineDash([16, 12]); g.strokeStyle = '#ffd43b'; g.lineWidth = 10; g.beginPath(); g.moveTo(360, 1100);
  const pts = [[200, 980], [140, 780], [210, 560], [180, 400], [280, 290]]; const n = p * pts.length;
  for (let i = 0; i < pts.length; i++) { if (n >= i + 1) g.lineTo(pts[i][0], pts[i][1]); else { const prevP = i ? pts[i - 1] : [360, 1100], f = n - i; if (f > 0) g.lineTo(lerp(prevP[0], pts[i][0], f), lerp(prevP[1], pts[i][1], f)); break; } }
  g.stroke(); g.setLineDash([]);
  txt('ГРУНТОВКА', 140, 690, '900 26px Arial Black, Arial', '#7a5a10');
  txt('🌅', 600, 1050, '70px Segoe UI Emoji', '#000');
};
// 13. За воротами — не она
DRAW.notHer = (t, d) => {
  rect(0, 0, W, H, vgrad(0, H, ['#020308', '#0d1220'])); rect(0, 1000, W, 280, '#0a0e08');
  const k = ease(t / 0.8);
  // ворота приоткрываются
  outlined(() => { rr(80, 360, 280 - 120 * k, 640, 8, '#4a3a2a'); rr(360 + 120 * k, 360, 280 - 120 * k, 640, 8, '#4a3a2a'); }, 6);
  // высокая фигура в жёлтом худи (худи Тахмины) — но не она
  g.save(); g.translate(360, 1000); const sway = Math.sin(t * 2) * 0.04; g.rotate(sway);
  rr(-110, -640, 220, 330, 60, '#6e4529');                                   // длинные каштановые волосы, как у Тахмины
  rr(-60, -520, 120, 300, 30, '#1f1f22'); rr(-80, -520, 22, 260, 10, '#7d8a6a'); rr(58, -520, 22, 260, 10, '#7d8a6a'); // чёрный топ, серые руки
  rr(-58, -220, 48, 220, 20, '#2a2a30'); rr(10, -220, 48, 220, 20, '#2a2a30');
  ell(0, -600, 56, 66, '#7d8a6a'); ell(0, -650, 70, 36, '#6e4529');
  g.restore();
  zEyes(360, 400 + Math.sin(t * 2) * 6, 1.0, t, 13, '255,40,40');
  for (let k2 = 0; k2 < 4; k2++) circ(360 + Math.cos(k2 * 1.5708) * 4, 560 + Math.sin(k2 * 1.5708) * 4, 3, '#d9d9de'); // цепочка с клевером
};

// ---------- тизер сезона 2 ----------
DRAW.armory = (t) => {
  rect(0, 0, W, H, vgrad(0, H, ['#0d0f18', '#1e2230'])); rect(0, 1000, W, 280, '#1a1a1e');
  outlined(() => { rr(80, 360, 560, 640, 8, '#3a3f46'); rr(80, 300, 560, 90, 8, '#2c3036'); rr(130, 520, 200, 300, 6, '#1b2530'); rr(390, 520, 200, 480, 6, '#1b2530'); }, 6);
  txt('ОХОТА · РЫБАЛКА', 360, 346, '900 40px Arial Black, Arial', '#ffd43b');
  for (let i = 0; i < 3; i++) zombie(160 + i * 200, 1060, 0.7, t, i + 20);
  for (let i = 0; i < 6; i++) { const x = ((i * 130 + t * 40) % W); line(x, 0, x - 20, H, 'rgba(255,255,255,.03)', 30); }
};
DRAW.armoredCar = (t) => {
  rect(0, 0, W, H, vgrad(0, H, ['#20242e', '#3a2a22'])); rect(0, 940, W, 340, '#2a2a2c');
  const x = 360 + Math.sin(t * 1.5) * 6;
  outlined(() => { g.save(); g.translate(x, 900);
    rr(-300, -230, 600, 200, 30, '#3e4a3a'); rr(-220, -380, 380, 170, 24, '#3e4a3a'); rr(-190, -350, 140, 100, 10, '#1c262e'); rr(-30, -350, 160, 100, 10, '#1c262e');
    for (let i = -1; i <= 1; i += 2) { circ(i * 190, -20, 80, '#141414'); circ(i * 190, -20, 36, '#555'); }
    rr(-320, -140, 70, 50, 10, '#222'); rr(250, -140, 70, 50, 10, '#222'); rect(-330, -120, 60, 8, '#888');
    g.restore(); }, 6);
  for (let i = 0; i < 4; i++) { const k = ((t + i / 4) % 1); circ(x - 360 - k * 200, 860 - k * 60, 20 + k * 30, `rgba(150,140,120,${0.4 * (1 - k)})`); }
};
DRAW.pharmacy = (t) => {
  rect(0, 0, W, H, vgrad(0, H, ['#0a0d16', '#1a2030'])); rect(0, 1000, W, 280, '#14181c');
  outlined(() => { rr(90, 380, 540, 620, 8, '#d8dde0'); rr(160, 560, 400, 300, 6, '#2c3a44'); }, 6);
  const on = Math.floor(t * 3) % 2;
  g.save(); g.translate(360, 280); rr(-90, -30, 180, 60, 10, on ? '#2fb65a' : '#1a5a2a'); rr(-30, -90, 60, 180, 10, on ? '#2fb65a' : '#1a5a2a'); if (on) glow(0, 0, 200, 'rgba(60,255,120,.35)'); g.restore();
  txt('АПТЕКА', 360, 470, '900 50px Arial Black, Arial', '#2fb65a');
  for (let i = 0; i < 2; i++) zEyes(260 + i * 200, 700, 0.7, t, i + 30, '255,80,60');
};
