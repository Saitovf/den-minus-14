// ДЕНЬ МИНУС 14 — Сезон 2 · Серия 6, сцены 9–15: «живая» анимация.
// Подключать ПОСЛЕ scenes14.js — переопределяет DRAW.errTracks … DRAW.kidGate.
// Всё — чистая функция от (t, d): никаких состояний между кадрами, случайность только через rng(seed).

// ---------- утилиты b14_ ----------
const b14_TAU = Math.PI * 2;
// «выстрел» с перелётом (0 → ~1.1 → 1)
function b14_back(x, c = 1.9) { x = clamp(x); const y = x - 1; return 1 + (c + 1) * y * y * y + c * y * y; }
// линейный прогресс t на отрезке [a, b] → 0..1
function b14_seg(t, a, b) { return clamp((t - a) / Math.max(1e-4, b - a)); }
// камера: масштаб s вокруг точки (fx, fy) + сдвиг
function b14_cam(fx, fy, s, dx = 0, dy = 0) { g.translate(fx + dx, fy + dy); g.scale(s, s); g.translate(-fx, -fy); }
// альфа в строку для rgba()
function b14_a(v) { return clamp(v).toFixed(3); }
// плашка с перелётом
function b14_badge(text, y, bg, fg, k) { if (k <= 0) return; badge(text, y, bg, fg, b14_back(k)); }
// жирная надпись с обводкой
function b14_label(s, x, y, px, col, rot = 0, k = 1, al = 1) {
  if (k <= 0.001 || al <= 0) return;
  g.save(); g.globalAlpha = clamp(al); g.translate(x, y); g.rotate(rot); g.scale(k, k);
  g.font = `900 ${px}px Arial Black, Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = px * 0.2; g.strokeStyle = INK; g.strokeText(s, 0, 0); g.fillStyle = col; g.fillText(s, 0, 0);
  g.restore();
}
// ёлка, качающаяся на ветру (sk — наклон верхушки)
function b14_pine(x, by, s, c, sk) { g.save(); g.translate(x, by); g.transform(1, 0, sk, 1, 0, 0); pine(0, 0, s, c); g.restore(); }
// мерцающие звёзды в прямоугольнике
function b14_stars(t, n, seed, x0, y0, w, h, k = 1) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * w, y = y0 + r() * h, ph = r() * b14_TAU, sp = 1.5 + r() * 2.5, sz = 1 + r() * 1.8;
    const a = (0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * sp + ph))) * k;
    circ(x, y, sz, `rgba(235,240,255,${b14_a(a)})`);
  }
}
// луна
function b14_moon(x, y, r0) {
  glow(x, y, r0 * 4.5, 'rgba(230,225,200,.16)'); circ(x, y, r0, '#e8e2c8');
  circ(x - r0 * 0.3, y - r0 * 0.2, r0 * 0.18, 'rgba(180,175,150,.5)'); circ(x + r0 * 0.25, y + r0 * 0.3, r0 * 0.12, 'rgba(180,175,150,.45)');
}
// одно облако (кучка эллипсов)
function b14_cloud(x, y, w, col) { ell(x, y, w * 0.5, 24, col); ell(x - w * 0.22, y - 14, w * 0.28, 22, col); ell(x + w * 0.18, y - 12, w * 0.3, 24, col); }
// облака, плывущие вправо (с заворотом за край)
function b14_clouds(t, seed, y0, y1, n, col, speed) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const w = 160 + r() * 200, y = y0 + r() * (y1 - y0), sp = speed * (0.6 + r() * 0.8), span = W + w * 2;
    const x = ((r() * span + t * sp) % span) - w;
    b14_cloud(x, y, w, col);
  }
}
// светлячки
function b14_flies(t, n, seed, x0, y0, w, h, col = '255,240,140') {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const bx = x0 + r() * w, by = y0 + r() * h, ph = r() * b14_TAU, sp = 0.5 + r() * 0.7;
    const x = bx + Math.sin(t * sp + ph) * 30, y = by + Math.cos(t * sp * 1.3 + ph) * 18;
    const a = Math.max(0, Math.sin(t * 2.2 * sp + ph * 2));
    if (a < 0.05) continue;
    glow(x, y, 16, `rgba(${col},${b14_a(0.5 * a)})`); circ(x, y, 2.2, `rgba(${col},${b14_a(a)})`);
  }
}
// пар изо рта (dir — куда сносит, per — период дыхания, k — сила)
function b14_breath(x, y, t, dir = 1, per = 2.4, k = 1) {
  if (k <= 0) return;
  for (let j = 0; j < 2; j++) {
    const q = ((t + j * per * 0.5) / per) % 1; if (q > 0.7) continue;
    const p = q / 0.7, a = Math.sin(p * Math.PI) * 0.35 * k;
    circ(x + dir * p * 70, y - p * 40, 8 + p * 26, `rgba(220,230,245,${b14_a(a)})`);
    circ(x + dir * (p * 70 + 16), y - p * 48 - 6, 6 + p * 18, `rgba(220,230,245,${b14_a(a * 0.7)})`);
  }
}
// световой конус (аддитивно)
function b14_cone(x, y, a, len, half, alpha, col = '255,245,210') {
  if (alpha <= 0) return;
  g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.rotate(a);
  const gr = g.createLinearGradient(0, 0, len, 0); gr.addColorStop(0, `rgba(${col},${b14_a(alpha)})`); gr.addColorStop(1, `rgba(${col},0)`);
  const w = Math.tan(half) * len;
  g.fillStyle = gr; g.beginPath(); g.moveTo(0, -7); g.lineTo(len, -w); g.lineTo(len, w); g.lineTo(0, 7); g.closePath(); g.fill();
  g.restore();
}
// пылинки в луче
function b14_dust(t, x, y, a, len, half, n, seed, k = 1) {
  if (k <= 0) return;
  const r = rng(seed), ca = Math.cos(a), sa = Math.sin(a), tn = Math.tan(half);
  for (let i = 0; i < n; i++) {
    const u = r(), v = r() * 2 - 1, ph = r() * b14_TAU, sp = 0.5 + r();
    const dd = ((u + t * 0.05 * sp) % 1) * len;
    const off = v * tn * dd * 0.9 + Math.sin(t * 0.8 + ph) * 8;
    const px = x + ca * dd - sa * off, py = y + sa * dd + ca * off;
    const s2 = Math.sin(t * 2 + ph);
    const al = (0.25 + 0.4 * s2 * s2) * (1 - dd / len) * k;
    circ(px, py, 1.4 + (i % 3) * 0.7, `rgba(255,250,225,${b14_a(al)})`);
  }
}
// трава, качающаяся на ветру; wind(x, y) — множитель ветра в точке
function b14_grass(t, seed, n, y0, y1, col, hgt = 26, wind = null) {
  const r = rng(seed); g.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = y0 + r() * (y1 - y0), h = hgt * (0.7 + r() * 0.6), ph = r() * b14_TAU;
    const wk = wind ? wind(x, y) : 1;
    const sw = (Math.sin(t * 1.6 + x * 0.02 + ph * 0.3) * 6 + Math.sin(t * 17 + ph) * 2 * Math.max(0, wk - 1)) * wk;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 4 + sw * 0.4, y - h * 0.6, x + 6 + sw, y - h); g.lineTo(x + 12, y); g.closePath(); g.fill();
  }
}
// банка на леске: (x, y) — точка подвеса, a — угол качания, str — длина нитки (без outlined — дёшево)
function b14_can(x, y, s, a, str = 40) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
  line(0, 0, 0, str + 2, 'rgba(235,235,235,.85)', 1.6);
  g.translate(0, str);
  g.fillStyle = '#a9b0b6'; g.beginPath(); g.roundRect(-22, 0, 44, 60, 6); g.fill();
  for (let i = 0; i < 4; i++) rect(-20, 8 + i * 13, 40, 3, '#7d858c');
  rect(-21, 20, 42, 18, '#c0392b'); rect(-14, 3, 6, 54, 'rgba(255,255,255,.3)');
  g.lineWidth = 3.5; g.strokeStyle = INK; g.beginPath(); g.roundRect(-22, 0, 44, 60, 6); g.stroke();
  ell(0, 3, 17, 4, '#d8dde0');
  g.restore();
}
// центр банки (для колец/полосок)
function b14_canCenter(x, y, s, a, str = 40) { const L = (str + 30) * s; return [x - Math.sin(a) * L, y + Math.cos(a) * L]; }
// кольца «дзынь» вокруг точки (q — фаза 0..1)
function b14_rings(x, y, q, al = 1, col = '255,212,59') {
  for (let j = 0; j < 3; j++) {
    const pp = q * 1.4 - j * 0.2; if (pp <= 0 || pp >= 1) continue;
    const rad = 34 + pp * 70, a = (1 - pp) * al; if (a <= 0.01) continue;
    g.strokeStyle = `rgba(${col},${b14_a(a)})`; g.lineWidth = 5 * (1 - pp) + 1.5; g.lineCap = 'round';
    for (const c of [0, Math.PI]) { g.beginPath(); g.arc(x, y, rad, c - 0.55, c + 0.55); g.stroke(); }
  }
}
// полоски движения у трясущегося предмета
function b14_motion(x, y, al) {
  if (al <= 0.02) return;
  for (const sd of [-1, 1]) for (let j = 0; j < 3; j++) line(x + sd * (40 + j * 4), y - 24 + j * 22, x + sd * (62 + j * 6), y - 30 + j * 22, `rgba(255,255,255,${b14_a(al * (1 - j * 0.2))})`, 4);
}
// ветка с листьями (вид сверху)
function b14_branch(x, y, a, t, al = 1) {
  if (al <= 0) return;
  g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = clamp(al);
  line(0, 80, 0, -120, INK, 15); line(0, 80, 0, -120, '#6a4428', 9);
  line(0, -20, -44, -72, '#6a4428', 6); line(0, -50, 40, -98, '#6a4428', 6); line(0, 10, 38, -26, '#6a4428', 5); line(0, 30, -36, 0, '#6a4428', 5);
  const L = [[0, -128, 0], [-48, -80, -0.7], [-32, -42, -0.9], [42, -106, 0.6], [46, -36, 0.9], [-20, -104, -0.3], [22, -72, 0.4], [-50, -6, -1.1], [16, -146, 0.1], [-40, 4, -1.6], [40, -8, 1.4]];
  L.forEach(([lx, ly, la], i) => {
    const fl = Math.sin(t * 14 + i * 1.3) * 0.25;
    g.save(); g.translate(lx, ly); g.rotate(la + fl);
    ell(0, -16, 14, 26, INK); ell(0, -16, 11, 23, i % 2 ? '#4c8a34' : '#3a7028'); line(0, -2, 0, -32, 'rgba(20,50,15,.6)', 2);
    g.restore();
  });
  g.restore();
}
// фонарик в кулаке: (x, y) — кулак, a — направление луча, on — яркость линзы
function b14_torch(x, y, a, on) {
  g.save(); g.translate(x, y); g.rotate(a);
  outlined(() => { rr(-64, -15, 100, 30, 10, '#2a2d33'); rr(30, -24, 38, 48, 8, '#3a3e46'); rect(-44, -15, 6, 30, '#4a4e56'); ell(-16, 4, 32, 27, '#f5c08e'); }, 4);
  for (let i = 0; i < 3; i++) line(-34 + i * 14, 16, -30 + i * 14, 29, 'rgba(61,36,22,.6)', 2.5);
  ell(68, 0, 6, 20, on > 0 ? `rgba(255,250,225,${b14_a(0.4 + 0.6 * on)})` : '#8a93a0');
  g.restore();
}
// рука в рукаве худи (Амир привязывает леску): (hx, hy) — кулак
function b14_arm(hx, hy) {
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = INK; g.lineWidth = 52; g.beginPath(); g.moveTo(hx - 110, hy + 460); g.lineTo(hx - 8, hy + 30); g.stroke();
  g.strokeStyle = OLIVE; g.lineWidth = 42; g.stroke();
  circ(hx, hy, 28, INK); circ(hx, hy, 24, '#edb98a');
  circ(hx + 10, hy - 8, 12, INK); circ(hx + 10, hy - 8, 9, '#a9b0b6'); circ(hx + 10, hy - 8, 3, '#555'); // катушка лески
}

// ================= 9. Ошибка 4: колея к воротам — заметаем ветками =================
// 0–0.3d колея «прорастает» к воротам, красные стрелки бегут к воротам; 0.45d–0.8d ветка метёт снизу вверх,
// колея гаснет за ней; 0.8d — галочка и «НЕТ СЛЕДОВ» с перелётом.
DRAW.errTracks = (t, d) => {
  const p = t / d, s0 = d * 0.45, s1 = d * 0.8;
  const byAt = tt => lerp(1330, 430, b14_seg(tt, s0, s1));
  const bxAt = tt => 360 + Math.sin(tt * 7) * 110;
  const sweep = b14_seg(t, s0, s1), by = byAt(t);

  g.save(); b14_cam(360, 760, 1 + 0.05 * ease(p));
  rect(-80, -80, W + 160, H + 160, '#6a7a4a');
  const r = rng(9); for (let i = 0; i < 26; i++) ell(r() * W, 330 + r() * 950, 30 + r() * 50, 10 + r() * 10, 'rgba(70,60,30,.16)');
  // колея: проявляется снизу вверх, за веткой — тает
  const top = lerp(1000, 425, ease(b14_seg(t, 0, d * 0.3)));
  for (const off of [-70, 70]) for (let y = 420; y < 1300; y += 26) {
    if (y < top) continue;
    let a = 0.85 * clamp((y - top) / 60);
    if (sweep > 0 && y > by) a *= 1 - clamp((y - by) / 90);
    if (a <= 0.01) continue;
    const xx = 360 + off + Math.sin(y * 0.01) * 20;
    rect(xx - 24, y - 4, 48, 26, `rgba(74,56,34,${b14_a(a * 0.45)})`);
    rect(xx - 18, y, 36, 16, `rgba(60,44,28,${b14_a(a)})`);
  }
  // следы метлы — светлые дуги там, где ветка уже прошла
  if (sweep > 0) for (let y = Math.ceil(by / 34) * 34; y < 1300; y += 34) {
    const a = 0.32 * clamp((y - by) / 80); if (a <= 0.01) continue;
    const w0 = Math.sin(y * 0.13) * 30;
    g.strokeStyle = `rgba(165,185,115,${b14_a(a)})`; g.lineWidth = 3; g.beginPath(); g.moveTo(220 + w0, y); g.quadraticCurveTo(360, y - 18 + Math.sin(y) * 6, 500 + w0, y); g.stroke();
  }
  // красные стрелки «прямо к воротам»
  const chev = b14_seg(t, d * 0.08, d * 0.2) * (1 - b14_seg(t, s0 - d * 0.05, s0 + d * 0.05));
  if (chev > 0) {
    glow(360, 380, 220, `rgba(226,54,43,${b14_a(0.35 * chev * (0.6 + 0.4 * Math.sin(t * 6)))})`);
    for (let j = 0; j < 7; j++) {
      const y = 1240 - ((j / 7 + t * 0.35) % 1) * 800; if (y < top + 20) continue;
      const a = chev * 0.9 * Math.sin(clamp((1240 - y) / 800) * Math.PI);
      g.strokeStyle = `rgba(226,54,43,${b14_a(a)})`; g.lineWidth = 10; g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(328, y + 20); g.lineTo(360, y - 8); g.lineTo(392, y + 20); g.stroke();
    }
  }
  // трава (у ветки шуршит сильнее)
  b14_grass(t, 19, 46, 430, 1300, '#56693a', 28, (x, y) => 1 + (sweep > 0 && sweep < 1 ? 3 * Math.exp(-Math.abs(y - by) / 70) : 0));
  // ворота
  outlined(() => { rr(170, 340, 380, 70, 8, '#5a4430'); for (let i = 0; i < 6; i++) rr(190 + i * 60, 330, 30, 90, 4, '#6a5038'); }, 4);
  // листья и пыль, слетающие с ветки
  for (let j = 0; j < 18; j++) {
    const tb = s0 + (j + 0.5) / 18 * (s1 - s0), age = t - tb; if (age < 0 || age > 0.9) continue;
    const r2 = rng(300 + j), x0 = bxAt(tb) + (r2() - 0.5) * 90, y0 = byAt(tb) - 40, vx = (r2() - 0.5) * 280, vy = -120 - r2() * 120;
    const x = x0 + vx * age, y = y0 + vy * age + 240 * age * age, fa = 1 - age / 0.9;
    circ(x0 - vx * age * 0.3, y0 + 50 - age * 30, 14 + age * 40, `rgba(150,130,90,${b14_a(0.25 * fa)})`); // пыль
    g.save(); g.translate(x, y); g.rotate(age * 8 + j); ell(0, 0, 7, 12, `rgba(76,138,52,${b14_a(fa)})`); g.restore();
  }
  // ветка: метёт из стороны в сторону, поднимаясь к воротам, потом улетает вбок
  if (t > s0 - 0.25) {
    let x = bxAt(Math.min(t, s1)), y = by, al = clamp((t - (s0 - 0.25)) / 0.25);
    if (t > s1) { const e = t - s1; x += e * 900; y -= e * 300; al *= 1 - b14_seg(t, s1, s1 + 0.4); }
    b14_branch(x, y, Math.cos(t * 7) * 0.55, t, al);
  }
  g.restore();

  errCard(4, 'СЛЕДЫ', 'колея ведёт к воротам', t);
  if (t > s1) {
    const k = b14_back((t - s1) / 0.35), q = b14_seg(t, s1, s1 + 0.55);
    for (let i = 0; i < 8; i++) { const an = i / 8 * b14_TAU + 0.3, r1 = 60 + q * 60; if (q < 1) line(360 + Math.cos(an) * r1, 520 + Math.sin(an) * r1, 360 + Math.cos(an) * (r1 + 22 * (1 - q)), 520 + Math.sin(an) * (r1 + 22 * (1 - q)), `rgba(255,240,150,${b14_a(1 - q)})`, 5); }
    if (k > 0.001) tick(360, 520, 1.7, true, k);
    b14_badge('НЕТ СЛЕДОВ', 640, '#2fb65a', '#fff', (t - s1 - 0.08) / 0.3);
  }
};

// ================= 10. Тахмина: «выйду за ворота» — крупный план в сумерках =================
// Наезд камеры, фон в параллаксе (облака, солнце садится, ёлки качаются); фонарик поднимается в кадр,
// в 0.5d — «ЩЁЛК!», моргнул и загорелся: луч с пылинками водит по сторонам, тёплый подсвет на лице.
DRAW.tahminaCheck = (t, d) => {
  const p = t / d, tOn = d * 0.5, dt = t - tOn;
  const on = dt < 0 ? 0 : dt < 0.18 ? (Math.sin(dt * 90) > -0.2 ? 1 : 0.15) : 1;
  // фон
  g.save(); b14_cam(360, 600, 1.02 + 0.015 * p, -10 * p, 0);
  rect(-80, -80, W + 160, H + 160, vgrad(0, H, ['#262a50', '#5c3f68', '#b5675a', '#e09a68']));
  b14_stars(t, 14, 102, 0, 0, W, 320, 0.5);
  const sy = 860 + 40 * p; glow(150, sy, 380, 'rgba(255,190,120,.4)'); circ(150, sy, 54, 'rgba(255,214,150,.9)');
  b14_clouds(t, 101, 120, 440, 5, 'rgba(255,170,160,.22)', 18);
  for (let i = 0; i < 10; i++) b14_pine(i * 80 + 10, 1010 + (i % 3) * 18, 1.25, '#2a2236', Math.sin(t * 0.9 + i) * 0.03);
  rect(-80, 1000, W + 160, 400, '#2a2632');
  b14_flies(t, 8, 103, 0, 860, W, 320);
  g.restore();
  // Тахмина (наезд)
  g.save(); b14_cam(360, 520, 1 + 0.07 * ease(p));
  glow(360, 520, 420, 'rgba(255,220,170,.16)');
  drawAnya(360, 560, 2.3, { talk: true });
  const fy = lerp(1190, 1050, ease(b14_seg(t, 0, d * 0.4))) + Math.sin(t * 2) * 4, fx = 590 + Math.sin(t * 1.3) * 5;
  const a = -1.35 + (dt > 0 ? Math.sin(dt * 1.4) * 0.32 : Math.sin(t * 1.1) * 0.05);
  const lx = fx + Math.cos(a) * 72, ly = fy + Math.sin(a) * 72;
  if (on > 0) {
    b14_cone(lx, ly, a, 1250, 0.2, 0.34 * on); b14_dust(t, lx, ly, a, 900, 0.2, 40, 104, on);
    g.save(); g.globalCompositeOperation = 'lighter'; glow(480, 600, 300, `rgba(255,235,190,${b14_a(0.12 * on)})`); g.restore();
  }
  b14_torch(fx, fy, a, on);
  if (on > 0) { g.save(); g.globalCompositeOperation = 'lighter'; glow(lx, ly, 70 + 10 * Math.sin(t * 20), `rgba(255,250,220,${b14_a(0.75 * on)})`); g.restore(); }
  if (dt > 0 && dt < 0.9) b14_label('ЩЁЛК!', 470, 1130, 44, '#ffd43b', -0.12, b14_back(dt / 0.2), 1 - b14_seg(dt, 0.5, 0.9));
  g.restore();
};

// ================= 11. Банки на леске вокруг забора =================
// 0–0.42d рука тянет леску вдоль забора, банки по очереди падают на леску и раскачиваются;
// 0.55d — палка цепляет банку: большой мах, кольца «дзынь», ноты, дрожь камеры, плашка с перелётом.
DRAW.canAlarm = (t, d) => {
  const p = t / d, tie = d * 0.42, hit = d * 0.55, dh = t - hit, ly = 720, POST = 240, S = 1.2, HIT_I = 4;
  const shake = dh > 0 ? 7 * Math.exp(-dh * 9) : 0;
  g.save(); b14_cam(360, 760, 1.01 + 0.04 * ease(p), Math.sin(t * 57) * shake, Math.cos(t * 49) * shake);
  rect(-80, -80, W + 160, H + 160, vgrad(0, 900, ['#3a3f6a', '#b5675a', '#e6a36a']));
  const sy = 560 + 50 * p; glow(520, sy, 300, 'rgba(255,200,130,.45)'); circ(520, sy, 46, 'rgba(255,220,160,.95)');
  b14_clouds(t, 111, 90, 420, 5, 'rgba(255,190,170,.25)', 16);
  for (let i = 0; i < 10; i++) b14_pine(i * 80 + 30, 670 + (i % 3) * 14, 1.0, '#3a2c3e', Math.sin(t * 1.1 + i * 0.7) * 0.035);
  rect(-80, 860, W + 160, 500, '#4f5e3a');
  fence(660, '#7d6548');
  // леска
  const endX = lerp(-30, W + 30, b14_seg(t, 0, tie));
  const vib = x => dh > 0 ? Math.sin(x * 0.05 - dh * 34) * 7 * Math.exp(-dh * 3) * Math.exp(-Math.abs(x - 540) / 260) : 0;
  const lineY = x => ly + 12 * Math.sin(Math.PI * (((x % POST) + POST) % POST) / POST) + vib(x);
  if (endX > -30) {
    g.strokeStyle = 'rgba(245,245,245,.9)'; g.lineWidth = 2.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-30, lineY(-30));
    for (let x = -30; x <= endX; x += 12) g.lineTo(x, lineY(x)); g.lineTo(endX, lineY(endX)); g.stroke();
    if (dh > 0 && dh < 0.3) { g.strokeStyle = `rgba(255,212,59,${b14_a(1 - dh / 0.3)})`; g.lineWidth = 5; g.stroke(); }
    for (let x = 0; x <= W; x += POST) if (x < endX) circ(x, ly, 5, '#e8e8e8'); // узелки на столбах
  }
  // банки
  for (let i = 0; i < 6; i++) {
    const x = 60 + i * 120, ti = tie * (x + 30) / (W + 60), da = t - ti; if (da < 0) continue;
    const str = 40 * b14_back(da / 0.35, 2.4);
    let a = 0.32 * Math.exp(-da * 2.2) * Math.sin(da * 8) + Math.sin(t * 1.7 + i * 1.3) * 0.05;
    if (dh > 0) {
      if (i === HIT_I) a += 0.95 * Math.exp(-dh * 1.6) * Math.sin(dh * 13);
      else if (Math.abs(i - HIT_I) === 1 && dh > 0.05) a += 0.25 * Math.exp(-dh * 2.5) * Math.sin((dh - 0.05) * 15);
      else if (dh > 0.12) a += 0.08 * Math.exp(-dh * 3) * Math.sin((dh - 0.12) * 15 + i);
    }
    const hy = lineY(x); b14_can(x, hy, S, a, str);
    if (i === HIT_I && dh > 0 && dh < 1.6) {
      const [cx, cy] = b14_canCenter(x, hy, S, a, str), fade = 1 - dh / 1.6;
      b14_rings(cx, cy, (dh % 0.5) / 0.5, fade); b14_motion(cx, cy, fade * 0.9);
      for (let j = 0; j < 3; j++) { const q = clamp((dh - j * 0.14) / 0.9); if (q > 0 && q < 1) b14_label('♪', cx + 36 + j * 22 + Math.sin(q * 6 + j) * 10, cy - 40 - q * 150, 36, '#ffd43b', Math.sin(q * 4) * 0.3, 1, 1 - q); }
    }
  }
  // рука с катушкой ведёт леску, потом уходит вниз
  if (t < tie + 0.5) {
    const ex = ease(b14_seg(t, tie, tie + 0.45)), hx = Math.min(endX, W + 30);
    b14_arm(hx, lineY(hx) + 16 + ex * 700 + Math.sin(t * 9) * 3 * (1 - ex));
  }
  // палка цепляет банку
  const sa = b14_seg(t, hit - d * 0.12, hit), sr = b14_seg(t, hit + 0.05, hit + 0.45);
  if (sa > 0 && sr < 1) {
    const cx = 60 + HIT_I * 120 + 30, cy = lineY(60 + HIT_I * 120) + 84;
    const tx = lerp(lerp(840, cx, ease(sa)), 840, ease(sr)), ty = lerp(lerp(1020, cy, ease(sa)), 1020, ease(sr));
    line(tx + 260, ty + 330, tx, ty, INK, 18); line(tx + 260, ty + 330, tx, ty, '#7a5432', 11);
    line(tx + 70, ty + 89, tx + 84, ty + 44, INK, 9); line(tx + 70, ty + 89, tx + 84, ty + 44, '#7a5432', 5);
  }
  b14_grass(t, 112, 40, 900, 1300, '#3e4c2c', 34);
  b14_flies(t, 7, 113, 0, 860, W, 260);
  g.restore();
  b14_badge('ЗАДЕЛ — ДЗЫНЬ!', 330, '#ffd43b', '#222', dh / 0.3);
};

// ================= 12. Ночное дежурство по 2 часа =================
// Часовая стрелка проходит красный сектор «2 часа» за всю сцену, минутная крутится; Тахмина дышит во сне
// (спальник поднимается, Zzz плывут), облако проходит по луне — лунный луч тускнеет; Амир в 0.2–0.4d
// наклоняется к окну и «слушает», в 0.72–0.9d выпрямляется. «2 ЧАСА» выскакивает в 0.15d.
DRAW.watchShift = (t, d) => {
  const p = t / d;
  g.save(); b14_cam(360, 700, 1.04, lerp(8, -8, p), 0);
  room('#141620', '#0c0d12'); rect(-60, 0, 60, H, '#141620'); rect(W, 0, 60, H, '#141620');
  // окно: ночное небо, луна, облако
  const WX = 400, WY = 260, WW = 260, WH = 300;
  const mx = lerp(600, 530, p), my = lerp(330, 305, p), cx = lerp(330, 760, p), ml = 1 - 0.55 * Math.exp(-(((cx - mx) / 70) ** 2));
  g.save(); g.beginPath(); g.rect(WX, WY, WW, WH); g.clip();
  rect(WX, WY, WW, WH, vgrad(WY, WY + WH, ['#0a1024', '#1c2440']));
  b14_stars(t, 14, 121, WX, WY, WW, WH * 0.7);
  b14_moon(mx, my, 24);
  b14_cloud(cx, my + 8, 170, 'rgba(40,48,78,.88)'); b14_cloud(cx - 200, my + 60, 140, 'rgba(40,48,78,.7)');
  for (let i = 0; i < 4; i++) b14_pine(WX + 20 + i * 70, WY + WH + 14 + (i % 2) * 20, 0.6, '#070a12', Math.sin(t * 0.8 + i) * 0.05);
  g.restore();
  g.strokeStyle = INK; g.lineWidth = 12; g.strokeRect(WX, WY, WW, WH);
  rect(WX + WW / 2 - 4, WY, 8, WH, '#3a3026'); rect(WX, WY + WH / 2 - 4, WW, 8, '#3a3026');
  // одеяло-штора, чуть колышется
  const bs = Math.sin(t * 1.3) * 5;
  g.fillStyle = '#5a3a3a'; g.beginPath(); g.moveTo(WX - 16, WY - 18); g.lineTo(WX + 84, WY - 18);
  g.quadraticCurveTo(WX + 62 + bs, WY + WH * 0.5, WX + 80 + bs * 1.6, WY + WH + 16); g.lineTo(WX - 16, WY + WH + 16); g.closePath(); g.fill();
  g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
  for (let i = 0; i < 3; i++) line(WX + 6 + i * 24, WY - 10, WX + 10 + i * 24 + bs * (0.4 + i * 0.3), WY + WH + 10, 'rgba(0,0,0,.28)', 3);
  rect(WX - 34, WY - 28, WW + 68, 12, '#3a3026');
  // лунный луч в комнату
  g.save(); g.globalCompositeOperation = 'lighter';
  const sh = lerp(-60, -140, p);
  g.fillStyle = `rgba(150,170,230,${b14_a(0.07 * ml)})`; g.beginPath(); g.moveTo(WX + 90, WY); g.lineTo(WX + WW, WY); g.lineTo(WX + WW + sh + 40, 1220); g.lineTo(WX + 90 + sh - 160, 1220); g.closePath(); g.fill();
  g.restore();
  glow(mx, my, 170, `rgba(200,210,255,${b14_a(0.14 * ml)})`);
  // часы: сектор «2 часа», стрелки
  const hr = (Math.PI / 3) * clamp(p * 1.04), up = -Math.PI / 2;
  g.save(); g.translate(170, 420);
  outlined(() => circ(0, 0, 110, '#e8dcc4'), 5);
  for (let i = 0; i < 12; i++) { const an = i / 12 * b14_TAU; line(Math.cos(an) * 88, Math.sin(an) * 88, Math.cos(an) * 100, Math.sin(an) * 100, INK, i % 3 ? 3 : 6); }
  g.fillStyle = 'rgba(226,54,43,.22)'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 80, up, up + Math.PI / 3); g.closePath(); g.fill();
  if (hr > 0.001) { g.fillStyle = 'rgba(226,54,43,.7)'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 80, up, up + hr); g.closePath(); g.fill(); }
  g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 80, up, up + Math.PI / 3); g.closePath(); g.stroke();
  line(0, 0, Math.cos(up + hr * 12) * 84, Math.sin(up + hr * 12) * 84, '#3a2a20', 5);
  line(0, 0, Math.cos(up + hr) * 60, Math.sin(up + hr) * 60, INK, 10);
  circ(0, 0, 10, '#c0392b');
  g.restore();
  b14_label('2 ЧАСА', 170, 580, 44, '#ffd43b', 0, b14_back((t - d * 0.15) / 0.3));
  // спальник с Тахминой: дышит
  const br = Math.sin(t * b14_TAU / 3.2), hb = br * 2.5;
  outlined(() => {
    rr(26, 1060, 170, 60, 28, '#c9c2b0');
    g.save(); g.translate(0, 1200); g.scale(1, 1 + 0.035 + 0.035 * br); g.translate(0, -1200);
    rr(40, 1080, 360, 120, 50, '#3a5a7a'); rr(150, 1086, 236, 22, 11, '#4a6a8c');
    g.restore();
    ell(110, 1096 - hb, 50, 44, '#f5c08e'); rr(56, 1052 - hb, 116, 42, 20, '#6e4529'); ell(64, 1098 - hb, 14, 30, '#6e4529');
  }, 4);
  g.strokeStyle = '#3d2416'; g.lineWidth = 3; g.lineCap = 'round';
  for (const ex of [98, 132]) { g.beginPath(); g.arc(ex, 1096 - hb, 8, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
  ell(118, 1122 - hb, 4, 2.5 + (br + 1) * 1.6, '#7a2a2a');
  for (let i = 0; i < 3; i++) {
    const q = (t * 0.45 + i / 3) % 1;
    b14_label('Z', 170 + q * 80 + Math.sin(q * 7 + i) * 12, 1040 - q * 150, 26 + q * 26, '#7cf2ff', -0.2 + Math.sin(q * 5) * 0.15, 1, Math.sin(q * Math.PI));
  }
  // Амир у окна: наклоняется и прислушивается
  const lean = -0.03 * ease(b14_seg(t, d * 0.2, d * 0.4)) + 0.03 * ease(b14_seg(t, d * 0.72, d * 0.9));
  g.save(); g.translate(540, 1260); g.rotate(lean); g.translate(-540, -1260);
  amirSmall(540, 1260, 0.62, t, { face: 'determined' }); nailBat(540 + 178 * 0.62, 1260 - 780 * 0.62 + 8, 0.8, -0.2 + Math.sin(t * 1.4) * 0.03);
  g.restore();
  const lk = ease(b14_seg(t, d * 0.25, d * 0.4)) * (1 - ease(b14_seg(t, d * 0.7, d * 0.85)));
  if (lk > 0) for (let j = 0; j < 3; j++) {
    const ph = (t * 1.6 - j * 0.25) % 1, a = lk * Math.sin(clamp(ph) * Math.PI) * 0.8;
    g.strokeStyle = `rgba(124,242,255,${b14_a(a)})`; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath(); g.arc(640, 800, 16 + j * 14, -0.6, 0.6); g.stroke();
  }
  g.restore();
};

// ================= 13. Без пятнадцати двенадцать — банки зазвенели =================
// Спокойно: облака плывут по луне, ёлки качаются, банки чуть покачиваются; трава слева начинает шуршать с 0.5d.
// Ровно в 0.65d («зазвенели»): леска рывком натягивается, по ней бежит волна слева направо, банки бешено
// звенят (полоски движения, кольца), красная вспышка, своя тряска камеры, «ДЗЫНЬ!» с перелётом.
DRAW.cansRing = (t, d) => {
  const p = t / d, hit = d * 0.65, dh = t - hit, on = dh > 0, ly = 640, POST = 240, S = 1.3, WAVE = 1600;
  const sh = on ? 16 * Math.exp(-dh * 7) : 0, sx = Math.sin(t * 71) * sh, sy = Math.cos(t * 59) * sh * 0.7;
  // дальний слой
  g.save(); b14_cam(360, 640, 1.02 + 0.02 * p, sx * 0.4, sy * 0.4);
  rect(-80, -80, W + 160, H + 160, vgrad(0, H, ['#070914', '#141a2c']));
  b14_stars(t, 40, 131, 0, 0, W, 520);
  b14_moon(590, 220, 46);
  b14_clouds(t, 132, 150, 300, 4, 'rgba(30,36,60,.82)', 26);
  for (let i = 0; i < 10; i++) b14_pine(i * 80 + 20, 660 + (i % 3) * 20, 1.1, '#0c140e', Math.sin(t * 0.9 + i) * 0.03);
  rect(-80, 760, W + 160, 700, '#0e130c');
  b14_flies(t, 6, 133, 0, 520, W, 200, '200,255,170');
  g.restore();
  // ближний слой: забор, леска, банки
  g.save(); b14_cam(360, 680, 1.03 + 0.04 * ease(p), sx, sy);
  fence(560, '#2a2218');
  const sag = on ? 14 * Math.max(0, 1 - dh / 0.06) : 14;
  const lineY = x => {
    let y = ly - (on ? 6 * Math.min(1, dh / 0.06) : 0) + sag * Math.sin(Math.PI * (((x % POST) + POST) % POST) / POST);
    if (on && x < dh * WAVE) y += Math.sin(x * 0.045 - dh * 40) * 14 * Math.exp(-dh * 2.5);
    return y;
  };
  g.strokeStyle = 'rgba(220,220,220,.85)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(-40, lineY(-40));
  for (let x = -40; x <= W + 40; x += 10) g.lineTo(x, lineY(x)); g.stroke();
  if (on && dh < 0.35) { g.strokeStyle = `rgba(255,212,59,${b14_a(1 - dh / 0.35)})`; g.lineWidth = 6; g.stroke(); }
  for (let i = 0; i < 6; i++) {
    const x = 60 + i * 120, dc = t - (hit + x / WAVE);
    const amp = dc > 0 ? 0.65 * Math.exp(-dc * 1.1) + 0.1 : 0;
    const a = Math.sin(t * 1.4 + i * 1.2) * 0.04 + (dc > 0 ? Math.sin(dc * 24 + i * 1.7) * amp : 0);
    const hy = lineY(x); b14_can(x, hy, S, a);
    if (dc > 0) {
      const [cx, cy] = b14_canCenter(x, hy, S, a);
      b14_motion(cx, cy, amp * 1.2); b14_rings(cx, cy, (dc % 0.4) / 0.4, amp * 1.3);
    }
  }
  // трава у самого кадра: слева шуршит перед звоном
  const rus = b14_seg(t, d * 0.5, hit) * (on ? Math.exp(-dh * 2) : 1);
  b14_grass(t, 134, 44, 1120, 1300, '#0a0f08', 60, x => 1 + (x < 260 ? 3 * rus : 0));
  g.restore();
  if (on) {
    const f = Math.max(0, 1 - dh / 0.35); if (f > 0) rect(0, 0, W, H, `rgba(226,54,43,${b14_a(0.38 * f)})`);
    g.save(); g.translate(sx * 0.6, sy * 0.6); b14_badge('ДЗЫНЬ!', 330, '#e2362b', '#fff', dh / 0.18); g.restore();
  }
};

// ================= 14. Тахмина целится в темноту — детский голос =================
// Наезд на куст-цель, луна за облаками, пар изо рта; прицел гуляет и успокаивается; в 0.4d куст шуршит
// (тряска + листья) — прицел защёлкивается на нём, Тахмина затаивает дыхание; в 0.55d — «НЕ…» с перелётом.
DRAW.crossbowDark = (t, d) => {
  const p = t / d, rs = d * 0.4, dr = t - rs, bub = d * 0.55, BX = 580, BY = 840;
  g.save(); b14_cam(BX, BY, 1 + 0.08 * ease(p));
  rect(-80, -80, W + 160, H + 160, vgrad(0, H, ['#05060c', '#121624']));
  b14_stars(t, 36, 141, 0, 0, W, 600);
  b14_moon(130, 250, 34);
  b14_clouds(t, 142, 200, 320, 3, 'rgba(20,24,40,.85)', 22);
  for (let i = 0; i < 9; i++) b14_pine(i * 88 + 10, 780 + (i % 2) * 22, 1.0, '#080d0a', Math.sin(t * 0.8 + i) * 0.03);
  rect(-80, 800, W + 160, 700, '#090d0b');
  for (let i = 0; i < 7; i++) {
    let bx = 80 + i * 100, by = 820 + (i % 2) * 40, sq = 1;
    if (i === 5) { bx = BX; by = BY; }
    bx += Math.sin(t * 1.2 + i) * 2;
    if (i === 5 && dr > 0) { const e = Math.exp(-dr * 3); bx += Math.sin(dr * 45) * 13 * e; sq = 1 + Math.sin(dr * 38) * 0.06 * e; }
    g.save(); g.translate(bx, by); g.scale(1 / sq, sq);
    ell(0, 0, 90, 70, '#0a120c'); ell(-52, 12, 60, 50, '#0b140d'); ell(52, 14, 60, 48, '#0b140d');
    g.strokeStyle = 'rgba(140,160,190,.14)'; g.lineWidth = 4; g.beginPath(); g.ellipse(0, 0, 88, 68, 0, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
    g.restore();
  }
  // листья из куста
  if (dr > 0 && dr < 1.3) for (let j = 0; j < 12; j++) {
    const r2 = rng(400 + j), age = dr - r2() * 0.25; if (age <= 0) continue;
    const vx = (r2() - 0.5) * 320, vy = -160 - r2() * 200, x = BX + (r2() - 0.5) * 80 + vx * age, y = BY - 40 + vy * age + 300 * age * age;
    g.save(); g.translate(x, y); g.rotate(age * 9 + j); ell(0, 0, 6, 11, `rgba(40,70,40,${b14_a(1 - age / 1.1)})`); g.restore();
  }
  g.restore();
  // прицел: гуляет, успокаивается, после шороха защёлкивается на кусте
  const lock = ease(clamp(dr / 0.35)), wa = lerp(1, 0.35, ease(b14_seg(t, 0, rs)));
  const wx = 470 + Math.sin(t * 1.3) * 70 * wa, wy = 770 + Math.cos(t * 1.1) * 40 * wa;
  const rx = lerp(wx, BX, lock) + Math.sin(t * 9) * 3 * (1 - 0.6 * lock), ry = lerp(wy, BY - 20, lock) + Math.cos(t * 8) * 3 * (1 - 0.6 * lock);
  // Тахмина с арбалетом (передний план, свой параллакс)
  g.save(); b14_cam(200, 1000, 1 + 0.03 * ease(p), -10 * ease(p), 0);
  drawTahmina(200, 1260, 0.78, { t, look: 4 });
  crossbow(235, 862, Math.atan2(ry - 862, rx - 235) * 0.9 + Math.sin(t * 6) * 0.004, 1); // у плеча, не на лице
  b14_breath(214, 820, t, 1, lock > 0.5 ? 3.2 : 2.0, 1 - 0.75 * lock);
  g.restore();
  const R = lerp(46, 34, lock);
  glow(rx, ry, 50, `rgba(255,40,40,${b14_a(0.1 + 0.15 * lock)})`);
  g.strokeStyle = `rgba(255,60,60,${b14_a(0.75 + 0.25 * lock)})`; g.lineWidth = 3; g.lineCap = 'round';
  g.beginPath(); g.arc(rx, ry, R, 0, b14_TAU);
  g.moveTo(rx - R - 18, ry); g.lineTo(rx - 10, ry); g.moveTo(rx + 10, ry); g.lineTo(rx + R + 18, ry);
  g.moveTo(rx, ry - R - 18); g.lineTo(rx, ry - 10); g.moveTo(rx, ry + 10); g.lineTo(rx, ry + R + 18); g.stroke();
  circ(rx, ry, 3, '#ff4040');
  if (lock > 0.6) { const q = (lock - 0.6) / 0.4, o = lerp(R + 40, R + 10, q); g.strokeStyle = `rgba(255,80,80,${b14_a(q)})`; g.lineWidth = 4;
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.beginPath(); g.moveTo(rx + sx * o, ry + sy * (o - 14)); g.lineTo(rx + sx * o, ry + sy * o); g.lineTo(rx + sx * (o - 14), ry + sy * o); g.stroke(); } }
  // «НЕ…» из куста
  if (t > bub) {
    const k = b14_back((t - bub) / 0.3);
    g.save(); g.translate(BX - 30, 610); g.scale(k, k); g.rotate(Math.sin(t * 12) * 0.02);
    poly([10, 40, 56, 40, 52, 140], '#f3ecd8');
    rr(-150, -60, 300, 110, 30, '#f3ecd8'); g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.roundRect(-150, -60, 300, 110, 30); g.stroke();
    txt('🧒 «НЕ…»', 0, -4, '900 40px Arial Black, Arial', '#1c1512');
    g.restore();
  }
};

// ================= 15. За воротами — мальчик с поднятыми руками, а на холме огни (и для тизера) =================
// Мальчик дрожит за тонкой решёткой, дышит паром, на нём качается луч фонаря от зрителя (с пылью);
// огни на холме загораются по одному с 0.44d каждые 0.04d (пятый — 0.6d → «ИХ НЕ ТРОЕ» с перелётом).
// Для тизера (d=3, t=1.6…3.1) на t=1.6 уже горят 3 огня, к t=1.8 — 5 и плашка.
DRAW.kidGate = (t, d) => {
  d = d || 3; const p = clamp(t / d), L0 = d * 0.44, LS = d * 0.04, NL = 10;
  const hy = x => 640 + 36 * Math.sin(x * 0.009 + 1) + 18 * Math.sin(x * 0.023 + 2);
  // дальний слой: небо, холм, огни
  g.save(); b14_cam(360, 700, 1.01 + 0.02 * p, 6 * p, 0);
  rect(-80, -80, W + 160, H + 160, vgrad(0, H, ['#05060c', '#141a2c']));
  b14_stars(t, 40, 151, 0, 0, W, 560);
  b14_clouds(t, 152, 160, 380, 3, 'rgba(26,30,50,.7)', 14);
  g.fillStyle = '#0a0f12'; g.beginPath(); g.moveTo(-80, 1000);
  for (let x = -80; x <= W + 80; x += 20) g.lineTo(x, hy(x)); g.lineTo(W + 80, 1000); g.closePath(); g.fill();
  for (let i = 0; i < 14; i++) { const x = i * 56 - 10; b14_pine(x, hy(x) + 14, 0.32, '#070b0c', Math.sin(t * 0.9 + i) * 0.04); }
  for (let i = 0; i < NL; i++) {
    const ti = L0 + i * LS; if (t < ti) continue;
    const r = rng(i + 50); let x = 50 + r() * 620; if (Math.abs(x - 360) < 120) x += x < 360 ? -130 : 130;
    const y = hy(x) + 22 + r() * 76, age = t - ti, k = b14_back(age / 0.3);
    x += Math.sin(t * 0.8 + i * 1.7) * 8;
    const fl = 0.75 + 0.25 * Math.sin(t * 13 + i * 2.1);
    if (age < 0.35) glow(x, y, 70 * (1 - age / 0.35) + 10, `rgba(255,240,190,${b14_a(0.6 * (1 - age / 0.35))})`);
    glow(x, y, (28 + 6 * Math.sin(t * 5 + i)) * k, `rgba(255,240,190,${b14_a(0.5 * fl)})`);
    circ(x, y, Math.max(0.1, 5 * k), '#fff2c0');
  }
  g.restore();
  // средний слой: ёлки, земля
  g.save(); b14_cam(360, 760, 1.02 + 0.03 * p, 3 * p, 0);
  for (let i = 0; i < 9; i++) b14_pine(i * 85 + 10, 960 + (i % 3) * 14, 0.75, '#0b120c', Math.sin(t * 1.0 + i * 0.8) * 0.035);
  rect(-80, 940, W + 160, 500, '#0e130c');
  g.restore();
  // передний слой: мальчик в луче фонаря, решётка
  const fs = Math.sin(t * 1.7) * 18 + Math.sin(t * 4.3) * 5, fl = 0.9 + 0.1 * Math.sin(t * 23) * Math.sin(t * 7);
  g.save(); b14_cam(360, 760, 1 + 0.05 * ease(p));
  g.save(); g.translate(360 + fs, 1115); g.scale(1, 0.28); glow(0, 0, 320, `rgba(255,245,210,${b14_a(0.3 * fl)})`); g.restore();
  glow(360 + fs, 820, 380, `rgba(255,245,210,${b14_a(0.26 * fl)})`);
  ell(360 - fs * 0.4, 1122, 95, 16, 'rgba(0,0,0,.5)');
  kidFig(360 + Math.sin(t * 37) * 1.5, 1120, 0.95, t, 1);
  b14_breath(366, 678, t, 1, 1.7, 0.9);
  const ca = -Math.PI / 2 + fs * 0.0012;
  b14_cone(360 + fs * 1.5, 1520, ca, 1150, 0.33, 0.13 * fl);
  b14_dust(t, 360 + fs * 1.5, 1520, ca, 1000, 0.3, 36, 153, fl);
  g.save(); g.translate(-8 * ease(p), 0);
  outlined(() => { rr(20, 470, 680, 22, 6, '#4a3a2a'); rr(20, 1000, 680, 22, 6, '#4a3a2a'); for (let i = 0; i < 9; i++) rr(40 + i * 80, 420, 14, 640, 5, '#5a4430'); }, 4);
  for (let i = 0; i < 9; i++) { const bx = 40 + i * 80, lk = Math.exp(-(((bx + 7 - 360 - fs) / 220) ** 2)); if (lk > 0.05) rect(bx + 2, 430, 3, 620, `rgba(255,240,200,${b14_a(0.35 * lk * fl)})`); }
  g.restore();
  g.restore();
  b14_badge('ИХ НЕ ТРОЕ', 300, '#e2362b', '#fff', (t - (L0 + 4 * LS)) / 0.3);
};
