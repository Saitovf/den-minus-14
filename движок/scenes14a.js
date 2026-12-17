// ДЕНЬ МИНУС 14 — Сезон 2 · Серия 6, сцены 1–8: «живая» анимация.
// Подключать ПОСЛЕ scenes14.js — переопределяет DRAW.nightLight … DRAW.errNoise.
// Всё — чистая функция (t, d): без состояния между кадрами, случайность только через rng(seed).

// ---------- помощники (префикс a14_) ----------
const a14_backOut = x => { x = clamp(x); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
// «поп» с перелётом: 0 до t0, потом 0 → ~1.1 → 1 за dur
function a14_pop(t, t0, dur = 0.3) { return t < t0 ? 0 : a14_backOut((t - t0) / dur); }
// плавный псевдошум -1..1 (дрожание руки, ветер)
const a14_noise = (t, s = 0) => Math.sin(t * 1.7 + s) * 0.5 + Math.sin(t * 3.1 + s * 2.3) * 0.3 + Math.sin(t * 7.3 + s * 0.7) * 0.2;
// ключевые точки [[время, [x, y]], ...] → точка с плавными переходами
function a14_path(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) { const [t0, p0] = keys[i], [t1, p1] = keys[i + 1]; if (t < t1) { const k = ease((t - t0) / Math.max(1e-3, t1 - t0)); return [lerp(p0[0], p1[0], k), lerp(p0[1], p1[1], k)]; } }
  return keys[keys.length - 1][1];
}
// сосна, качающаяся от ветра (скос от основания)
function a14_pine(x, by, s, c, t, seed = 0, amp = 0.03) {
  g.save(); g.translate(x, by); g.transform(1, 0, Math.sin(t * 1.3 + seed) * amp + Math.sin(t * 2.9 + seed * 1.7) * amp * 0.35, 1, 0, 0); pine(0, 0, s, c); g.restore();
}
function a14_cloud(x, y, s, col) { ell(x, y, 90 * s, 22 * s, col); ell(x - 40 * s, y - 12 * s, 46 * s, 22 * s, col); ell(x + 30 * s, y - 16 * s, 54 * s, 26 * s, col); }
// ночное небо: мерцающие звёзды, луна, облака плывут через луну (с серебристой каймой)
function a14_nightSky(t, mx = 590, my = 220) {
  rect(-120, -120, W + 240, H + 240, vgrad(0, H, ['#070914', '#141a2c']));
  const r = rng(1414);
  for (let i = 0; i < 46; i++) { const x = r() * W, y = r() * 720, sp = 0.8 + r() * 2.2, sz = 0.8 + r() * 1.4; const tw = 0.3 + 0.7 * Math.abs(Math.sin(t * sp + i)); circ(x, y, sz, `rgba(255,255,240,${(0.6 * tw).toFixed(3)})`); }
  glow(mx, my, 220, 'rgba(230,225,200,.16)'); circ(mx, my, 46, '#e8e2c8'); circ(mx - 14, my - 8, 9, 'rgba(170,165,140,.45)'); circ(mx + 13, my + 14, 6, 'rgba(170,165,140,.4)');
  [[440, 212, 1.1, 22], [80, 140, 0.9, 11], [260, 330, 1.3, 8]].forEach(([x0, y, s, v]) => {
    const x = x0 + t * v, rim = clamp(1 - Math.hypot(x - mx, y - my) / 240) * 0.45;
    if (rim > 0) a14_cloud(x, y - 4, s, `rgba(220,220,235,${rim.toFixed(3)})`);
    a14_cloud(x, y, s, 'rgba(16,20,36,.82)');
  });
}
// трава на переднем плане, качается
function a14_grass(y0, y1, n, t, seed, col) {
  const r = rng(seed); g.strokeStyle = col; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath();
  for (let i = 0; i < n; i++) { const x = r() * (W + 80) - 40, y = y0 + r() * (y1 - y0), h = 14 + r() * 24, sw = Math.sin(t * 2 + x * 0.02) * 7; g.moveTo(x, y); g.quadraticCurveTo(x + sw * 0.3, y - h * 0.6, x + sw, y - h); }
  g.stroke();
}
// пылинки в области (col с буквой A вместо альфы, напр. 'rgba(255,240,200,A)')
function a14_motes(seed, n, x0, y0, w, h, t, col, sz = 2.2, spd = 10, amul = 1) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const bx = r() * w, by = r() * h, vx = (r() - 0.4) * spd, vy = (0.3 + r()) * spd, s = sz * (0.6 + r() * 0.8);
    const px = x0 + (((bx + Math.sin(t * 0.7 + i) * 16 + t * vx) % w) + w) % w, py = y0 + (((by - t * vy) % h) + h) % h;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.3 + i * 2.1));
    circ(px, py, s, col.replace('A', (tw * amul).toFixed(3)));
  }
}
// конус фонаря: мягкий свет + яркое ядро + пылинки в луче (в мировых координатах)
function a14_cone(sx, sy, a, len, half, al, t, seed = 7) {
  if (al <= 0) return;
  const c = Math.cos(a), s = Math.sin(a), P = (u, v) => [sx + u * c - v * s, sy + u * s + v * c];
  const p1 = P(0, -7), p2 = P(len, -half), p3 = P(len, half), p4 = P(0, 7), q2 = P(len * 0.85, -half * 0.35), q3 = P(len * 0.85, half * 0.35);
  g.save(); g.globalCompositeOperation = 'lighter';
  const gr = g.createLinearGradient(sx, sy, sx + c * len, sy + s * len);
  gr.addColorStop(0, `rgba(255,244,205,${0.42 * al})`); gr.addColorStop(0.55, `rgba(255,240,195,${0.15 * al})`); gr.addColorStop(1, 'rgba(255,240,190,0)');
  g.fillStyle = gr; g.beginPath(); g.moveTo(...p1); g.lineTo(...p2); g.lineTo(...p3); g.lineTo(...p4); g.closePath(); g.fill();
  const gr2 = g.createLinearGradient(sx, sy, sx + c * len * 0.85, sy + s * len * 0.85);
  gr2.addColorStop(0, `rgba(255,250,225,${0.3 * al})`); gr2.addColorStop(1, 'rgba(255,250,225,0)');
  g.fillStyle = gr2; g.beginPath(); g.moveTo(...p1); g.lineTo(...q2); g.lineTo(...q3); g.lineTo(...p4); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(...p1); g.lineTo(...p2); g.lineTo(...p3); g.lineTo(...p4); g.closePath(); g.clip();
  const r = rng(seed);
  for (let i = 0; i < 70; i++) {
    const bx = r() * W, by = 280 + r() * 860, ph = r() * 6.283, sz = 1.1 + r() * 1.9;
    const x = bx + Math.sin(t * 0.6 + ph) * 25 + t * 6, y = by + Math.cos(t * 0.45 + ph) * 18 - t * 5;
    const dd = Math.hypot(x - sx, y - sy) / len; if (dd > 1) continue;
    const tw = 0.5 + 0.5 * Math.sin(t * 2 + ph * 3);
    circ(x, y, sz, `rgba(255,250,225,${(0.6 * al * (1 - dd) * tw).toFixed(3)})`);
  }
  g.restore();
}
// вспышка-кольцо с искрами при «попе» значка
function a14_burst(x, y, age, rgb = '47,182,90', r0 = 34) {
  if (age < 0 || age > 0.45) return; const k = age / 0.45, a = (1 - k).toFixed(3);
  g.strokeStyle = `rgba(${rgb},${a})`; g.lineWidth = 5 * (1 - k) + 1; g.beginPath(); g.arc(x, y, r0 + k * 70, 0, 6.283); g.stroke();
  g.lineCap = 'round'; g.beginPath();
  for (let i = 0; i < 8; i++) { const an = i * 0.785 + 0.3, r1 = r0 + 10 + k * 60, r2 = r1 + 16 * (1 - k); g.moveTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1); g.lineTo(x + Math.cos(an) * r2, y + Math.sin(an) * r2); }
  g.lineWidth = 4; g.stroke();
}
// карточка ошибки: въезжает слева, рамка тревожно пульсирует
function a14_errCard(n, title, sub, t) {
  const k = ease(t / 0.35);
  g.save(); g.translate((1 - k) * -70, 0); errCard(n, title, sub, t);
  g.strokeStyle = `rgba(255,106,90,${(0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * 6))) * k})`; g.lineWidth = 3; g.beginPath(); g.roundRect(60, 180, 600, 120, 22); g.stroke();
  g.restore();
}
// значок «плохо → исправлено»: красный крест выскакивает в tBad, в tFix сменяется зелёной галочкой
function a14_swapTick(x, y, s, t, tBad, tFix) {
  if (t < tFix) {
    const k = a14_pop(t, tBad, 0.28); if (k <= 0) return;
    const a = t - tBad, sh = Math.sin(a * 40) * 5 * Math.exp(-a * 6);
    tick(x + sh, y, s, false, k); a14_burst(x, y, a, '226,54,43', 30 * s);
  } else {
    const out = 1 - ease((t - tFix) / 0.12); if (out > 0 && t > tBad) tick(x, y, s, false, out);
    const kin = a14_pop(t, tFix + 0.08, 0.3); if (kin > 0) tick(x, y, s, true, kin);
    a14_burst(x, y, t - tFix - 0.08, '47,182,90', 30 * s);
  }
}

// ================= 1. Полночь: фонарь шарит по окнам =================
DRAW.nightLight = (t, d = 4) => {
  const p = ease(t / d), par = lerp(-12, 12, p);
  const WIN = [[217.5, 679], [464.5, 679], [341, 523]]; // окна дома (левый-верхний угол, 78×78)
  const Lw = [256.5, 718], Rw = [503.5, 718], Aw = [380, 562];
  g.save(); g.translate(Lw[0], Lw[1]); const z = 1 + 0.05 * p; g.scale(z, z); g.translate(-Lw[0], -Lw[1]); // медленный наезд на окно
  // дальние слои — параллакс
  g.save(); g.translate(-par * 0.7, 0); a14_nightSky(t); g.restore();
  g.save(); g.translate(-par * 0.4, 0); for (let i = -1; i < 11; i++) a14_pine(i * 80 + 20, 860 + ((i + 3) % 3) * 20, 1.1, '#0c140e', t, i); g.restore();
  rect(-120, 960, W + 240, 440, '#0e130c');
  dachaHouse(380, 900, 1.3, {});
  WIN.forEach(([x, y]) => rr(x + 2, y + 2, 74, 74, 4, '#0b1222')); // ночью стёкла тёмные
  // фонарь: рука идёт и дрожит; луч ищет окна: влево → вправо → чердак
  const sx = 70 + Math.sin(t * 1.3) * 5, sy = 1080 + Math.sin(t * 2.1) * 4;
  let [tx, ty] = a14_path([[0, [700, 520]], [0.35, Lw], [d * 0.5, Lw], [d * 0.6, Rw], [d * 0.78, Rw], [d * 0.9, Aw]], t);
  tx += a14_noise(t * 2.5, 1) * 12; ty += a14_noise(t * 2.5, 4) * 9;
  const ang = Math.atan2(ty - sy, tx - sx), dist = Math.hypot(tx - sx, ty - sy);
  // окна вспыхивают, когда в них попадает луч
  WIN.forEach(([x, y]) => {
    const k = clamp(1 - Math.hypot(tx - (x + 39), ty - (y + 39)) / 120); if (k <= 0) return;
    rr(x + 2, y + 2, 74, 74, 4, `rgba(255,246,210,${(0.85 * k).toFixed(3)})`);
    g.save(); g.globalCompositeOperation = 'lighter'; glow(x + 39, y + 39, 170, `rgba(255,248,220,${(0.5 * k).toFixed(3)})`); g.restore();
  });
  WIN.forEach(([x, y]) => { rect(x + 36.4, y, 5.2, 78, '#d9d2bf'); rect(x, y + 36.4, 78, 5.2, '#d9d2bf'); });
  // пятно света на стене
  g.save(); g.globalCompositeOperation = 'lighter'; glow(tx, ty, 120, 'rgba(255,245,210,.32)'); g.restore();
  // «кто-то» за забором — тёмный силуэт с лунной каймой
  const bob = Math.sin(t * 1.6) * 3;
  rr(34, 996 + bob, 120, 90, 34, '#04060a'); circ(92, 968 + bob, 27, '#04060a');
  g.strokeStyle = 'rgba(160,170,210,.35)'; g.lineWidth = 2.5; g.beginPath(); g.arc(92, 968 + bob, 27, -1.3, 0.4); g.stroke();
  a14_cone(sx, sy, ang, dist * 1.25, dist * 0.2, 0.95 + 0.05 * Math.sin(t * 31), t, 11);
  fence(1040, '#2a2218');
  // сам фонарь: блик и горизонтальная «вспышка» объектива
  const fl = 0.9 + 0.1 * Math.sin(t * 23) * Math.sin(t * 7);
  glow(sx, sy, 80, `rgba(255,250,220,${(0.75 * fl).toFixed(3)})`); circ(sx, sy, 14, '#fff8d8');
  ell(sx, sy, 90, 3, 'rgba(255,250,220,.5)'); ell(sx, sy, 3, 40, 'rgba(255,250,220,.3)');
  a14_grass(1215, 1300, 70, t, 3, '#080c07');
  g.restore();
  badge('КТО ТАМ?', 260, '#e2362b', '#fff', a14_pop(t, 0.3, 0.3) * (1 + 0.025 * Math.sin(t * 5)));
};

// ================= 2. У окна: бита и арбалет. Фонарь гаснет — тишина =================
DRAW.windowWatch = (t, d = 4) => {
  const offT = d * 0.45, off = t > offT, dk = ease((t - offT) / 0.45);
  // свет: лёгкий гул, у offT — мерцание и гаснет
  const FL = [1, 0.15, 0.9, 0, 0.65, 0, 0.3, 0, 0.12, 0];
  let f; if (t < offT - 0.05) f = 0.93 + 0.07 * Math.sin(t * 37); else { const i = Math.floor((t - offT + 0.05) / 0.035); f = i < FL.length ? FL[i] : 0; }
  const jolt = off ? Math.exp(-(t - offT) * 7) * Math.sin((t - offT) * 38) : 0; // вздрогнули
  const rise = -7 * ease((t - offT) / 0.25);                                     // подобрались
  const z = 1 + 0.035 * ease(t / d) + 0.03 * dk;
  g.save(); g.translate(360, 640); g.scale(z, z); g.translate(-360, -640 + jolt * 3);
  room('#141620', '#0c0d12');
  // окно: вид наружу
  rr(172, 252, 376, 396, 12, INK);
  g.save(); g.beginPath(); g.roundRect(180, 260, 360, 380, 8); g.clip();
  rect(180, 260, 360, 380, vgrad(260, 640, ['#0a0e1c', '#18203a']));
  const r = rng(202); for (let i = 0; i < 16; i++) { const x = 180 + r() * 360, y = 260 + r() * 260, sp = 1 + r() * 2; circ(x, y, 1.3, `rgba(255,255,240,${(0.25 + 0.5 * Math.abs(Math.sin(t * sp + i))).toFixed(3)})`); }
  glow(470, 340, 90, 'rgba(230,225,200,.18)'); circ(470, 340, 26, '#e8e2c8');
  a14_cloud(lerp(330, 600, t / (d + 1)), 352, 0.6, 'rgba(14,18,32,.85)'); // облако наползает на луну
  for (let i = 0; i < 6; i++) a14_pine(190 + i * 68, 655 + (i % 2) * 10, 0.55, '#05080b', t, i + 3, 0.04);
  rect(180, 618, 360, 22, '#07090c');
  const sw = Math.sin(t * 3) * 60 + a14_noise(t * 4, 2) * 10;
  if (f > 0) { const lx = 280 + sw * 0.25; glow(lx, 602, 60, `rgba(255,245,210,${(0.75 * f).toFixed(3)})`); circ(lx, 602, 5, `rgba(255,250,225,${f})`); }
  line(220, 300, 300, 380, 'rgba(255,255,255,.05)', 6); line(400, 470, 470, 540, 'rgba(255,255,255,.04)', 8);
  g.restore();
  rect(356, 260, 8, 380, '#3a3026'); rect(180, 446, 360, 8, '#3a3026'); rr(160, 636, 400, 18, 6, '#3a3026');
  // луч фонаря в комнату + пыль в нём
  if (f > 0) {
    g.save(); g.globalCompositeOperation = 'lighter';
    g.beginPath(); g.moveTo(200 + sw, 280); g.lineTo(520 + sw, 280); g.lineTo(720, 1280); g.lineTo(0, 1280); g.closePath();
    g.fillStyle = vgrad(280, 1280, [`rgba(255,245,210,${0.26 * f})`, `rgba(255,245,210,${0.07 * f})`]); g.fill();
    g.clip(); a14_motes(33, 55, 0, 280, W, 1000, t, 'rgba(255,245,215,A)', 2, 14, 0.55 * f);
    ell(360 + sw * 0.2, 1160, 300, 60, `rgba(255,245,210,${0.1 * f})`);
    g.restore();
    glow(360 + sw, 450, 200, `rgba(255,250,220,${0.5 * f})`);
  }
  // Тахмина с арбалетом, Амир с битой — после щелчка вздрагивают и поднимают оружие
  const look = off ? lerp(2, 5, ease((t - offT) / 0.2)) : 2 + Math.sin(t * 1.6) * 2;
  drawTahmina(190 + jolt * 4, 1250 + rise, 0.7, { t, look });
  const cb = lerp(-0.35, -0.58, ease((t - offT - 0.08) / 0.35)) + Math.sin(t * 1.9) * 0.015;
  crossbow(250 + jolt * 4, 830 + rise, cb, 0.8);
  amirSmall(520 - jolt * 4, 1250 + rise, 0.72, t, { arm: 'up', face: 'scared' });
  const th = Math.sin(t * 1.3) * 0.01, hy = -780 + Math.sin(t * 2) * 6 - Math.sin(t * 2.2) * 2.5;
  const batA = off ? lerp(-0.4, -0.12, ease((t - offT - 0.05) / 0.3)) + Math.sin(t * 23) * 0.015 : -0.4 + Math.sin(t * 2.4) * 0.03;
  nailBat(520 - jolt * 4 + (178 - hy * th) * 0.72, 1250 + rise + hy * 0.72 + 8, 0.9, batA);
  // свет фонаря скользит по лицам
  if (f > 0) { g.save(); g.globalCompositeOperation = 'lighter'; glow(190, 830, 130, `rgba(255,240,200,${(0.16 * f * clamp(0.5 - sw / 120)).toFixed(3)})`); glow(520, 800, 130, `rgba(255,240,200,${(0.16 * f * clamp(0.5 + sw / 120)).toFixed(3)})`); g.restore(); }
  // темнота и лунный холодок
  if (dk > 0) { rect(-60, -60, W + 120, H + 120, `rgba(2,3,12,${0.42 * dk})`); g.save(); g.globalCompositeOperation = 'lighter'; glow(470, 360, 300, `rgba(120,150,255,${0.1 * dk})`); g.restore(); }
  g.restore();
  // стук сердца — пульсирующая виньетка
  if (dk > 0) { const beat = Math.pow(Math.abs(Math.sin((t - offT) * Math.PI * 1.25)), 8); const gr = g.createRadialGradient(360, 640, 240, 360, 640, 820); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${(0.3 + 0.22 * beat) * dk})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  badge('ТИШИНА', 180, 'rgba(0,0,0,.7)', '#7cf2ff', a14_pop(t, d * 0.5, 0.35) * (1 + 0.02 * Math.sin(t * 3)));
};

// ================= 3. Утро: следы сапог появляются шаг за шагом — трое =================
DRAW.bootPrints = (t, d = 4) => {
  const e1 = ease(t / (d * 0.55)), s = lerp(1.14, 1, e1), fy = lerp(860, 640, e1); // камера идёт за следами вверх
  const push = 1 + 0.035 * ease((t - d * 0.6) / (d * 0.4));
  g.save(); g.translate(360, 640); g.scale(s * push, s * push); g.translate(-360, -fy);
  rect(-300, -300, W + 600, H + 700, vgrad(0, H, ['#7a6448', '#5a4632']));
  const r = rng(14);
  for (let i = 0; i < 80; i++) ell(r() * (W + 200) - 100, r() * (H + 300) - 100, 20 + r() * 40, 6 + r() * 8, 'rgba(40,28,18,.18)');
  for (let i = 0; i < 34; i++) { const x = r() * (W + 160) - 80, y = r() * (H + 260) - 60, sw = Math.sin(t * 2.2 + x * 0.03) * 5; poly([x, y, x + 6 + sw, y - 30, x + 12, y], '#5e7a3e'); poly([x + 8, y, x + 15 + sw * 1.2, y - 22, x + 20, y], '#6c8a46'); }
  for (let i = 0; i < 14; i++) { const x = r() * W, y = r() * H, tw = Math.pow(Math.abs(Math.sin(t * 2.5 + i * 1.9)), 12); if (tw > 0.05) circ(x, y, 2.5 * tw + 0.5, `rgba(255,255,240,${tw.toFixed(3)})`); } // роса блестит
  // три цепочки: каждый «идёт» к воротам, отпечаток вдавливается с облачком пыли
  const trails = [[200, -0.15], [360, 0], [520, 0.15]], stepDt = d * 0.45 / 8, hit = d * 0.35;
  trails.forEach(([x0, dx], j) => {
    for (let i = 0; i < 8; i++) {
      const tp = d * 0.04 + j * d * 0.05 + i * stepDt, age = t - tp; if (age < 0) break;
      const y = 1230 - i * 140, x = x0 + dx * (1230 - y) + (i % 2 ? 26 : -26), k = ease(age / 0.16);
      if (age < 0.5) { const q = age / 0.5; for (let m = 0; m < 6; m++) { const an = m * 1.047 + i + j; circ(x + Math.cos(an) * (24 + q * 46), y + Math.sin(an) * (24 + q * 46) * 0.6, 7 * (1 - q) + 1, `rgba(215,190,150,${(0.5 * (1 - q)).toFixed(3)})`); } }
      if (t > hit && t < hit + 0.9) ell(x, y + 6, 30, 46, `rgba(226,54,43,${(0.35 * (1 - (t - hit) / 0.9)).toFixed(3)})`, dx * 0.8);
      bootPrint(x, y, dx * 0.8, lerp(1.4, 1.15, k), 0.75 * k);
    }
    // номер у цепочки: 1, 2, 3
    const kn = a14_pop(t, hit + 0.1 + j * 0.12, 0.3);
    if (kn > 0) { const nx = x0 + dx * 560 - 26, ny = 590; g.save(); g.translate(nx, ny); g.scale(kn, kn); circ(0, 0, 30, '#e2362b'); g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 30, 0, 6.283); g.stroke(); txt(String(j + 1), 0, 3, '900 34px Arial Black, Arial', '#fff'); g.restore(); }
  });
  // ворота-забор и записка, трепещущая на ветру
  outlined(() => { for (let i = 0; i < 9; i++) rr(30 + i * 76, -40, 50, 150, 6, '#5a4430'); rr(0, 70, W, 24, 6, '#4a3a2a'); }, 5);
  g.save(); g.translate(359, 62); g.rotate(Math.sin(t * 2.3) * 0.08 + Math.sin(t * 5.1) * 0.03);
  rr(-32, -3, 64, 78, 4, INK); rr(-29, 0, 58, 72, 3, '#f3ecd8'); for (let i = 0; i < 4; i++) rect(-22, 16 + i * 13, 30 + (i % 2) * 14, 3, 'rgba(28,42,90,.6)'); rect(-22, 42, 40, 4, 'rgba(176,32,26,.8)');
  circ(0, 4, 5, '#5a5e66');
  g.restore();
  const pn = clamp((t - d * 0.72) / 0.25);
  if (pn > 0) { g.strokeStyle = `rgba(255,212,59,${(0.75 + 0.25 * Math.sin(t * 8)).toFixed(3)})`; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.ellipse(359, 98, 62, 66, 0, -2.4, -2.4 + pn * 6.5); g.stroke(); }
  g.restore();
  // утренняя дымка плывёт поверх
  for (let i = 0; i < 4; i++) ell(((i * 260 + t * (14 + i * 5)) % (W + 600)) - 300, 420 + i * 230, 280, 46, 'rgba(255,248,235,.06)');
  badge('ТРОЕ', 300, '#e2362b', '#fff', a14_pop(t, hit, 0.3));
};

// ================= 4. Записка на заборе: трепещет, наезд, «В 12:00» обводится маркером =================
DRAW.noteGate = (t, d = 4) => {
  rect(0, 0, W, H, vgrad(0, H, ['#9ab0c4', '#d8c8a8']));
  for (let i = 0; i < 3; i++) a14_cloud(((i * 300 + t * 16) % (W + 400)) - 200, 80 + i * 60, 1.2, 'rgba(255,255,255,.7)');
  const push = ease(t / d), focY = lerp(680, 735, ease((t - d * 0.3) / (d * 0.5)));
  g.save(); g.translate(360 + Math.sin(t * 0.6) * 4, focY); g.scale(1 + 0.1 * push, 1 + 0.1 * push); g.translate(-360, -focY);
  // забор одним контуром (дешевле, чем по доске)
  outlined(() => { for (let x = -102; x < W + 92; x += 92) { rr(x, 160, 80, 1200, 8, '#8a6a46'); poly([x, 162, x + 40, 120, x + 80, 162], '#8a6a46'); } }, 4);
  for (let x = -102; x < W + 92; x += 92) for (let k = 0; k < 3; k++) rect(x + 18 + k * 22, 200 + Math.abs((x * 7 + k * 131) % 300), 3, 260, 'rgba(70,48,28,.25)'); // волокна досок
  rect(-60, 300, W + 120, 30, '#6e5234'); rect(-60, 1060, W + 120, 30, '#6e5234');
  // пятна тени от листвы бегают по забору
  for (let i = 0; i < 7; i++) ell(100 + i * 90 + Math.sin(t * 0.9 + i * 1.7) * 26, 220 + ((i * 173) % 900) + Math.cos(t * 0.7 + i) * 18, 70, 38, 'rgba(40,30,20,.08)');
  // записка: вращается вокруг гвоздя, скос от ветра, загибается уголок
  const gust = 0.6 + 0.4 * Math.sin(t * 0.9);
  g.save(); g.translate(360, 448);
  g.rotate(-0.05 + Math.sin(t * 1.7) * 0.03 * gust + Math.sin(t * 4.1) * 0.012);
  g.transform(1, 0, Math.sin(t * 2.3) * 0.035 * gust, 1, 0, 0); g.translate(0, 232);
  const c = 26 + 16 * (0.5 + 0.5 * Math.sin(t * 3.2)) * gust;
  outlined(() => poly([-250, -260, 250, -260, 250, 260 - c, 250 - c, 260, -250, 260], '#f3ecd8'), 5);
  for (let i = 0; i < 9; i++) rect(-230, -190 + i * 52, 460, 2, 'rgba(90,120,170,.35)');
  poly([250, 260 - c, 250 - c, 260, 250 - c, 260 - c], '#d9cfb4'); line(250, 260 - c, 250 - c, 260, 'rgba(0,0,0,.25)', 2);
  const hand = '700 42px "Segoe Print", "Comic Sans MS", cursive';
  txt('ВИДЕЛИ', 0, -170, hand, '#1c2a5a'); txt('ВАШ ДЫМ.', 0, -110, hand, '#1c2a5a');
  txt('ЗАВТРА', 0, -10, hand, '#1c2a5a'); txt('В 12:00', 0, 52, '700 58px "Segoe Print", "Comic Sans MS", cursive', '#b0201a');
  // «ЗА МАШИНОЙ» — толчок и подчёркивание на ударе
  const hk = clamp((t - d * 0.75) / 0.3), pk = 1 + 0.14 * Math.sin(Math.PI * hk);
  g.save(); g.translate(0, 150); g.scale(pk, pk); txt('ЗА МАШИНОЙ.', 0, 0, hand, '#1c2a5a'); g.restore();
  const ul = clamp((t - d * 0.75) / 0.2);
  if (ul > 0) { g.strokeStyle = 'rgba(226,54,43,.9)'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); for (let x = -170; x <= -170 + 340 * ul; x += 10) { const y = 186 + Math.sin(x * 0.08) * 3; x === -170 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
  // красный маркер обводит «В 12:00»
  const mp = clamp((t - d * 0.45) / (d * 0.22));
  if (mp > 0) {
    const a0 = -2.7, a1 = a0 + mp * (6.283 + 0.45), R = a => [Math.cos(a) * 165 * (1 + 0.035 * Math.sin(a * 3)), 52 + Math.sin(a) * 50 * (1 + 0.05 * Math.cos(a * 2))];
    g.strokeStyle = 'rgba(226,54,43,.92)'; g.lineWidth = 8; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
    for (let a = a0; a <= a1; a += 0.08) { const [x, y] = R(a); a === a0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
    if (mp < 1) { const [x, y] = R(a1); g.save(); g.translate(x, y); g.rotate(0.6); rr(-10, -96, 20, 84, 6, '#c0392b'); rr(-10, -110, 20, 22, 6, '#222'); poly([-10, -12, 10, -12, 0, 4], '#e2362b'); g.restore(); }
  }
  circ(0, -232, 12, '#5a5e66'); circ(-3, -235, 4, '#c9ced3');
  g.restore();
  g.restore();
  // листья проносит ветер
  for (let i = 0; i < 5; i++) { const x = ((i * 173 + t * (150 + i * 30)) % (W + 200)) - 100, y = 240 + i * 170 + Math.sin(t * 2 + i) * 40; g.save(); g.translate(x, y); g.rotate(t * 3 + i); ell(0, 0, 14, 7, i % 2 ? '#8a9a3a' : '#b0772e'); line(-14, 0, 14, 0, 'rgba(0,0,0,.25)', 1.5); g.restore(); }
};

// ================= 5. Палыч считает: 4 красных креста по одному =================
DRAW.palychCount = (t, d = 4) => {
  const step = Math.max(0.4, d * 0.18), T = i => (i + 1) * step, SL = [150, 290, 430, 570];
  const lampDx = Math.sin(t * 1.1) * 16, lampA = 0.22 + 0.04 * Math.sin(t * 7) * Math.sin(t * 3.3);
  let dip = 0; for (let i = 0; i < 4; i++) { const a = t - T(i); if (a > 0 && a < 0.4) dip += Math.sin(a / 0.4 * Math.PI) * 10; } // кивает на каждом кресте
  const z = 1 + 0.05 * ease(t / d);
  g.save(); g.translate(360, 560); g.scale(z, z); g.translate(-360, -560);
  room('#c9b48e', '#7a5a3c');
  for (let y = 60; y < 980; y += 70) rect(-40, y, W + 80, 3, 'rgba(90,60,30,.12)');
  glow(360 + lampDx, 380, 420, `rgba(255,220,150,${lampA.toFixed(3)})`);
  ell(360 - lampDx * 1.6, 760, 280, 380, 'rgba(60,40,20,.16)'); // тень на стене гуляет от лампы
  a14_motes(55, 28, 60, 300, 600, 680, t, 'rgba(255,235,190,A)', 2, 7);
  drawPalych(360, 1600 + dip, 1.4, { t, talk: true }); // ниже, чтобы кресты на y=400 не ложились на очки
  g.restore();
  // табличка переворачивается: «КАК НАС НАШЛИ?» → «4 ОШИБКИ»
  const fp = clamp((t - T(3) - 0.1) / 0.3), sy = Math.max(0.02, Math.abs(Math.cos(fp * Math.PI)));
  g.save(); g.translate(360, 235); g.scale(1, sy); rr(-300, -65, 600, 130, 22, 'rgba(0,0,0,.55)');
  if (fp < 0.5) txt('КАК НАС НАШЛИ?', 0, 1, '900 46px Arial Black, Arial', '#ffd43b'); else txt('4 ОШИБКИ', 0, 1, '900 54px Arial Black, Arial', '#ff6a5a');
  g.restore();
  // слоты и кресты
  for (let i = 0; i < 4; i++) {
    const x = SL[i], a = t - T(i);
    if (a < 0) { g.save(); g.setLineDash([10, 8]); g.lineDashOffset = -t * 20; g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 4; g.beginPath(); g.arc(x, 400, 38 + Math.sin(t * 4 + i) * 2, 0, 6.283); g.stroke(); g.restore(); continue; }
    g.save(); g.translate(x, 400); g.rotate(Math.sin(a * 18) * 0.25 * Math.exp(-a * 6)); tick(0, 0, 1.4, false, a14_pop(t, T(i), 0.28)); g.restore();
    a14_burst(x, 400, a, '226,54,43', 42);
  }
  // красный маркер летает от слота к слоту и «ставит» крест
  const n = SL.filter((_, i) => t >= T(i)).length;
  const lift = 55 * (1 - Math.max(...[0, 1, 2, 3].map(i => clamp(1 - Math.abs(t - T(i)) / 0.1)))); // остриё касается слота ровно в момент креста
  let mx, my, ma = 1;
  if (n < 4) {
    const from = n === 0 ? [680, 560] : [SL[n - 1], 400], t0 = n === 0 ? 0 : T(n - 1), k = ease((t - t0 - 0.08) / Math.min(0.3, step * 0.6));
    mx = lerp(from[0], SL[n], k); my = lerp(from[1], 400, k) - lift;
  } else { const k = ease((t - T(3) - 0.1) / 0.4); mx = lerp(SL[3], 760, k); my = lerp(400 - lift, 160, k); ma = 1 - k; }
  if (ma > 0) { g.save(); g.globalAlpha = ma; g.translate(mx + 6, my - 6); g.rotate(0.55); rr(-11, -100, 22, 88, 7, '#c0392b'); rr(-11, -116, 22, 24, 7, '#222'); rect(-11, -40, 22, 6, '#f3ecd8'); poly([-11, -12, 11, -12, 0, 6], '#e2362b'); g.restore(); }
};

// ================= 6. Ошибка 1: дым. Сырые — столб, сухие — почти нет, и в сумерках =================
DRAW.errSmoke = (t, d = 4) => {
  const fixT = d * 0.6, fx = ease((t - fixT) / 0.5);
  infoBack();
  if (fx > 0) rect(0, 0, W, H, vgrad(0, H, [`rgba(70,30,100,${0.4 * fx})`, `rgba(240,120,60,${0.2 * fx})`])); // сумерки
  a14_errCard(1, 'ДЫМ', 'сырые дрова → белый столб', t);
  outlined(() => { for (const x of [200, 520]) { rr(x - 60, 820, 120, 260, 10, '#4a4e56'); rr(x - 18, 640, 36, 190, 6, '#5a5e66'); rr(x - 26, 632, 52, 18, 4, '#5a5e66'); } }, 5);
  for (const [x, wet] of [[200, 1], [520, 0]]) {
    // топка: сырые тлеют красным, сухие горят ярко
    rr(x - 38, 1000, 76, 56, 8, '#1a0e08');
    g.save(); g.beginPath(); g.roundRect(x - 38, 1000, 76, 56, 8); g.clip();
    for (let m = 0; m < 4; m++) { const fxm = x - 27 + m * 18, h = (wet ? 14 : 34) + Math.sin(t * 12 + m * 2.1) * (wet ? 4 : 10); poly([fxm - 9, 1056, fxm, 1056 - h, fxm + 9, 1056], wet ? '#9a3a1a' : '#ff8a2a'); if (!wet) poly([fxm - 5, 1056, fxm, 1056 - h * 0.6, fxm + 5, 1056], '#ffd43b'); }
    g.restore();
    glow(x, 1030, 90, `rgba(255,140,40,${((wet ? 0.12 : 0.35) * (0.8 + 0.2 * Math.sin(t * 9 + x))).toFixed(3)})`);
  }
  // сырые: густой клубящийся столб, сносит ветром; после исправления тускнеет
  const wa = 1 - 0.45 * fx;
  for (let i = 0; i < 16; i++) {
    const q = (t * 0.42 + i / 16) % 1, rad = 24 + q * 95, x = 200 + Math.sin(q * 5 + i + t * 0.8) * (10 + q * 35) + q * q * 70, y = 630 - q * 360, a = 0.85 * (1 - q) * wa;
    circ(x + 6, y + 8, rad, `rgba(160,166,178,${(a * 0.6).toFixed(3)})`); circ(x, y, rad, `rgba(238,238,243,${a.toFixed(3)})`);
  }
  // сухие: тонкие струйки, в сумерках почти не видны
  for (let i = 0; i < 5; i++) { const q = (t * 0.5 + i / 5) % 1; circ(520 + Math.sin(q * 6 + i + t) * 12 + q * 20, 630 - q * 260, 8 + q * 22, `rgba(235,235,240,${(0.22 * (1 - q) * (1 - 0.75 * fx)).toFixed(3)})`); }
  // подписи и значки: сначала «плохо», потом «исправлено»
  txt('💧 СЫРЫЕ', 200, 1130, '900 34px Arial Black, Arial', '#7cf2ff');
  const dk = 1 + 0.12 * Math.sin(Math.PI * clamp((t - fixT) / 0.3));
  g.save(); g.globalAlpha = lerp(0.5, 1, ease((t - fixT) / 0.2)); g.translate(520, 1130); g.scale(dk, dk); txt('🪵 СУХИЕ', 0, 0, '900 34px Arial Black, Arial', '#ffd43b'); g.restore();
  const kx = a14_pop(t, d * 0.22, 0.28); if (kx > 0) { const a = t - d * 0.22; tick(200 + Math.sin(a * 40) * 5 * Math.exp(-a * 6), 1200, 1.2, false, kx); a14_burst(200, 1200, a, '226,54,43', 36); }
  if (t < fixT + 0.08) { g.save(); g.setLineDash([8, 7]); g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 3; g.beginPath(); g.arc(520, 1200, 34, 0, 6.283); g.stroke(); g.restore(); }
  const kt = a14_pop(t, fixT + 0.08, 0.3); if (kt > 0) tick(520, 1200, 1.2, true, kt); a14_burst(520, 1200, t - fixT - 0.08, '47,182,90', 36);
  badge('🌆 В СУМЕРКАХ', 400, '#2fb65a', '#fff', a14_pop(t, fixT + 0.15, 0.35));
};

// ================= 7. Ошибка 2: свет. Щель в шторе видна издалека → одеяло на окно =================
DRAW.errLight = (t, d = 4) => {
  const fixT = d * 0.6, covT = d * 0.14, cov = ease((t - fixT) / covT);
  a14_nightYard7(t, lerp(-10, 10, ease(t / d)));
  a14_errCard(2, 'СВЕТ', 'щель в шторе — маяк', t);
  dachaHouse(360, 980, 1.2, {});
  const wx = 360 - 125 * 1.2, wy = 980 - 170 * 1.2, cx = wx + 36, cy = wy + 36; // левое окно 72×72
  for (const [x, y] of [[438, 776], [324, 632]]) { rr(x + 2, y + 2, 68, 68, 4, '#0a0d18'); line(x + 10, y + 50, x + 28, y + 14, 'rgba(200,210,255,.14)', 4); rect(x + 33.6, y, 4.8, 72, '#cfc6b0'); rect(x, y + 33.6, 72, 4.8, '#cfc6b0'); }
  // штора с щелью; лампа внутри подрагивает
  const L = (1 - cov) * (0.8 + 0.2 * Math.sin(t * 6) * Math.sin(t * 2.3)), sl = 9 + Math.sin(t * 1.3) * 2.5;
  rr(wx, wy, 72, 72, 4, '#0a0c14');
  rr(wx + 2, wy + 2, 30, 68, 3, '#2a1e2e'); rr(wx + 32 + sl, wy + 2, 38 - sl, 68, 3, '#2a1e2e');
  for (let i = 0; i < 3; i++) { rect(wx + 8 + i * 9, wy + 4, 2, 64, 'rgba(0,0,0,.35)'); rect(wx + 46 + i * 8, wy + 4, 2, 64, 'rgba(0,0,0,.35)'); }
  if (cov < 1) rect(wx + 32, wy + 2 + 68 * cov, sl, 68 * (1 - cov), `rgba(255,227,154,${(0.6 + 0.4 * L / Math.max(0.01, 1 - cov)).toFixed(3)})`);
  // глаз вдали
  const ex = 600, ey = 590, ea = 1 - ease((t - fixT - 0.55) / 0.3);
  if (L > 0.01) {
    g.save(); g.globalCompositeOperation = 'lighter'; glow(cx, cy, 260, `rgba(255,220,130,${(0.45 * L).toFixed(3)})`);
    const an = Math.atan2(ey - cy, ex - cx), ds = Math.hypot(ex - cx, ey - cy), ca = Math.cos(an), sa = Math.sin(an);
    g.fillStyle = `rgba(255,220,130,${(0.12 * L).toFixed(3)})`; g.beginPath(); g.moveTo(cx - sa * 4, cy + ca * 4); g.lineTo(ex - sa * 44, ey + ca * 44); g.lineTo(ex + sa * 44, ey - ca * 44); g.lineTo(cx + sa * 4, cy - ca * 4); g.closePath(); g.fill();
    g.restore();
    g.save(); g.setLineDash([12, 12]); g.lineDashOffset = -t * 50; g.strokeStyle = `rgba(255,220,130,${(0.7 * L).toFixed(3)})`; g.lineWidth = 4; g.beginPath(); g.moveTo(cx + 4, cy - 6); g.lineTo(ex - 50, ey + 20); g.stroke(); g.restore();
    for (let i = 0; i < 4; i++) circ(cx + Math.cos(t * 5 + i * 1.6) * (22 + i * 6), cy - 4 + Math.sin(t * 7 + i) * (14 + i * 4), 2.5, `rgba(240,235,210,${(0.8 * L).toFixed(3)})`); // мошки летят на свет
  }
  if (ea > 0) {
    g.save(); g.globalAlpha = ea; circ(ex, ey, 60, 'rgba(0,0,0,.55)'); g.strokeStyle = 'rgba(255,220,130,.5)'; g.lineWidth = 3; g.beginPath(); g.arc(ex, ey, 60, 0, 6.283); g.stroke();
    const blink = ((t + 0.7) % 2.2) < 0.12 ? 0.08 : 1, op = t < fixT ? blink : Math.max(0.02, 1 - ease((t - fixT - 0.3) / 0.25));
    const dx = cx - ex, dy = cy - ey, dl = Math.hypot(dx, dy), lx = t < fixT ? dx / dl * 10 : Math.sin((t - fixT) * 14) * 11, ly = t < fixT ? dy / dl * 6 : 0;
    g.translate(ex, ey);
    g.save(); g.beginPath(); g.ellipse(0, 0, 40, 23 * op, 0, 0, 6.283); g.clip(); rect(-42, -26, 84, 52, '#f4f1e6'); circ(lx, ly, 14, '#4a8a5a'); circ(lx, ly, 7, '#111'); circ(lx - 4, ly - 4, 3, '#fff'); g.restore();
    g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, 40, Math.max(0.5, 23 * op), 0, 0, 6.283); g.stroke();
    g.restore();
  }
  // одеяло съезжает по карнизу и закрывает окно; после — лёгкое покачивание
  rect(wx - 12, wy - 12, 96, 6, '#2a1e16');
  if (cov > 0) {
    const bh = 84 * cov, swing = t > fixT + covT ? Math.sin((t - fixT - covT) * 9) * 0.04 * Math.exp(-(t - fixT - covT) * 3) : 0;
    g.save(); g.translate(wx + 36, wy - 6); g.transform(1, 0, swing, 1, 0, 0); g.translate(-(wx + 36), -(wy - 6));
    rr(wx - 6, wy - 6, 84, bh, 6, '#5a3a3a');
    for (let i = 0; i < 4; i++) { const y = wy + 8 + i * 18; if (y + 4 < wy - 6 + bh) rect(wx - 6, y, 84, 4, '#4a2a2a'); }
    for (let k = 0; k < 7; k++) poly([wx - 4 + k * 12, wy - 6 + bh - 1, wx + 2 + k * 12, wy - 6 + bh + 7, wx + 8 + k * 12, wy - 6 + bh - 1], '#6a4444');
    g.restore();
  }
  a14_swapTick(cx, wy - 46, 1, t, d * 0.25, fixT + covT);
  badge('ОДЕЯЛА НА ОКНА', 470, '#2fb65a', '#fff', a14_pop(t, fixT + 0.1, 0.35));
};
// ночной двор для сцены 7 (небо с облаками, качающиеся сосны, параллакс)
function a14_nightYard7(t, par) {
  g.save(); g.translate(-par * 0.6, 0); a14_nightSky(t); g.restore();
  g.save(); g.translate(-par * 0.3, 0); for (let i = -1; i < 11; i++) a14_pine(i * 80 + 20, 910 + ((i + 3) % 3) * 20, 1.1, '#0c140e', t, i); g.restore();
  rect(-120, 1010, W + 240, 400, '#0e130c');
  a14_grass(1150, 1300, 50, t, 77, '#0a0f08');
}

// ================= 8. Ошибка 3: шум. Мотор будит лес → глушим, глаза закрываются =================
DRAW.errNoise = (t, d = 4) => {
  const stopT = d * 0.6, run = t < stopT, as = t - stopT;
  rect(0, 0, W, H, vgrad(0, H, ['#1a2030', '#26302a']));
  const r = rng(808); for (let i = 0; i < 26; i++) { const x = r() * W, y = 320 + r() * 360, sp = 1 + r() * 2; circ(x, y, 1.2, `rgba(255,255,240,${(0.2 + 0.4 * Math.abs(Math.sin(t * sp + i))).toFixed(3)})`); }
  a14_errCard(3, 'ШУМ', 'мотор слышно на весь лес', t);
  for (let i = -1; i < 10; i++) a14_pine(i * 80 + 40, 960 + (i % 3) * 10, 1.1, '#141f18', t, i + 20, 0.02); // дальний ряд
  for (let i = 0; i < 9; i++) a14_pine(i * 86 + 10, 1000 + (i % 2) * 30, 1.5, '#1c2c1c', t, i, 0.025);
  rect(-60, 1000, W + 120, 340, '#2a3424');
  // кольца шума: рождаются, пока мотор работает; после остановки досматриваем уже пущенные
  const P = 0.38, LIFE = 1.5;
  for (let i = 0; i < 6; i++) {
    const te = (Math.floor(t / P) - i) * P, age = t - te; if (te >= stopT || age < 0 || age > LIFE) continue;
    const q = age / LIFE; g.strokeStyle = `rgba(255,212,59,${(0.8 * (1 - q)).toFixed(3)})`; g.lineWidth = 8 * (1 - q * 0.6);
    g.beginPath(); g.arc(360, 1050, 120 + q * 560, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
  }
  // глаза в лесу: открываются, когда до них доходит звук; после остановки — «?» и закрываются
  const EY = [[60, 780], [210, 840], [360, 780], [510, 840], [660, 780]];
  EY.forEach(([x, y], i) => {
    const dist = Math.hypot(x - 360, y - 1050), to = d * 0.08 + (dist - 200) / 500 * d * 0.25, tc = stopT + 0.1 + (i % 3) * 0.09 + (i > 2 ? 0.05 : 0);
    let op = ease((t - to) / 0.15) * (1 - ease((t - tc) / 0.18));
    if (t < tc && ((t * 0.6 + i * 0.37) % 1.7) < 0.08) op *= 0.15; // моргают
    const look = t < tc ? clamp((360 - x) / 300, -1, 1) * 4 : -clamp((360 - x) / 300, -1, 1) * 6 * ease((t - tc) / 0.15);
    if (op > 0.02) {
      glow(x, y, 46, `rgba(255,225,90,${(0.3 * op).toFixed(3)})`);
      const h = 4.8 * op; ell(x - 14 + look, y, 7, h, '#ffe15a', -0.25); ell(x + 14 + look, y, 7, h, '#ffe15a', 0.25);
      if (op > 0.5) { rect(x - 15 + look, y - h * 0.8, 2, h * 1.6, 'rgba(70,30,0,.85)'); rect(x + 13 + look, y - h * 0.8, 2, h * 1.6, 'rgba(70,30,0,.85)'); }
    }
    const qa = t - tc; if (qa > 0 && qa < 0.7) { g.save(); g.globalAlpha = Math.sin(Math.PI * qa / 0.7); txt('?', x, y - 40 - qa * 30, '900 30px Arial Black, Arial', '#ffd43b'); g.restore(); }
  });
  // броневик: дрожит на холостых, после — затухающее покачивание
  const sh = run ? Math.sin(t * 60) * 2 : Math.exp(-as * 6) * Math.sin(as * 30) * 3, vy = run ? Math.sin(t * 47) * 1.5 : Math.exp(-as * 6) * Math.sin(as * 26) * 2;
  const lights = run || (as < 0.15 && Math.floor(as * 40) % 2 === 0);
  if (lights) headlampBeam(360 + sh + 0.75 * 300, 1180 + vy - 0.75 * 130, 0.08, 420);
  // выхлоп
  for (let i = 0; i < 8; i++) {
    const te = (Math.floor(t / 0.18) - i) * 0.18, age = t - te; if (te >= stopT || age < 0 || age > 1.2) continue;
    circ(135 - age * 90, 1135 - age * 40 - age * age * 20, 8 + age * 26, `rgba(150,155,160,${(0.4 * (1 - age / 1.2)).toFixed(3)})`);
  }
  vanSide(360 + sh, 1180 + vy, 0.75, { lights });
  a14_swapTick(360, 545, 1.2, t, d * 0.25, stopT + 0.1);
  badge('🔑 ТОЛЬКО В ПУТЬ', 420, '#2fb65a', '#fff', a14_pop(t, stopT + 0.05, 0.35));
};
