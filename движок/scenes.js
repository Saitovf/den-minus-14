// ДЕНЬ МИНУС 14 — серия 1. Рисование сцен (плоская 2D-графика на canvas).
const W = 720, H = 1280;
let g; // контекст canvas, задаётся в main.js

// ---------- утилиты ----------
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, t) => a + (b - a) * t;
function rect(x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
function rr(x, y, w, h, r, c) { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }
function circ(x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
function ell(x, y, rx, ry, c, rot = 0) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); g.fill(); }
function poly(pts, c) { g.fillStyle = c; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); g.fill(); }
function line(x1, y1, x2, y2, c, w) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
function vgrad(y1, y2, stops) { const gr = g.createLinearGradient(0, y1, 0, y2); stops.forEach((c, i) => gr.addColorStop(i / (stops.length - 1), c)); return gr; }
function glow(x, y, r, c) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, c); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
function txt(s, x, y, font, c, align = 'center') { g.font = font; g.fillStyle = c; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); }

const SKIN = '#e9b48c', HAIR = '#3a281e', OLIVE = '#66753a', OLIVE_D = '#4f5c2b', JEANS = '#2c3652', RED = '#c0392b';

// ---------- персонажи ----------
// Жирная мультяшная обводка: рисуем объект во внешний холст, делаем силуэт и обводим им по кругу
const INK = '#1c1512';
let OFFC, SILC;
function outlined(fn, w = 6, col = INK) {
  if (!OFFC) { OFFC = document.createElement('canvas'); SILC = document.createElement('canvas'); }
  if (OFFC.width !== g.canvas.width) { OFFC.width = SILC.width = g.canvas.width; OFFC.height = SILC.height = g.canvas.height; }
  const main = g, m = main.getTransform(), oc = OFFC.getContext('2d'), sc = SILC.getContext('2d');
  oc.setTransform(1, 0, 0, 1, 0, 0); oc.clearRect(0, 0, OFFC.width, OFFC.height); oc.setTransform(m);
  g = oc; try { fn(); } finally { g = main; }
  sc.setTransform(1, 0, 0, 1, 0, 0); sc.globalCompositeOperation = 'source-over'; sc.clearRect(0, 0, SILC.width, SILC.height);
  sc.drawImage(OFFC, 0, 0); sc.globalCompositeOperation = 'source-in'; sc.fillStyle = col; sc.fillRect(0, 0, SILC.width, SILC.height); sc.globalCompositeOperation = 'source-over';
  main.save(); main.setTransform(1, 0, 0, 1, 0, 0);
  for (let a = 0; a < 12; a++) main.drawImage(SILC, Math.cos(a / 12 * 6.283) * w, Math.sin(a / 12 * 6.283) * w);
  main.drawImage(OFFC, 0, 0); main.restore();
}
// уровень громкости голоса сейчас (для движения губ); задаётся в main.js
const talkLevel = () => (typeof voiceLevel === 'function' && window.CUR_T != null ? voiceLevel(window.CUR_T) : 0);
const blinkNow = (seed = 0) => { const T = (window.CUR_T || 0) + seed * 1.7; return (T % 3.3) < 0.12; };
// тонкая контурная линия внутри (нос, складки)
function inkLine(pts, w = 4, col = INK) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.stroke(); }
// глаза: белок с обводкой, зрачок с бликом, моргание, веки по эмоции
function eyes(cx, cy, r, o) {
  const { look = 0, big, blink, lid = 0 } = o;
  [-1, 1].forEach(side => {
    const x = cx + side * r * 2.4;
    if (blink) { inkLine([x - r, cy + 2, x, cy + 6, x + r, cy + 2], 5); return; }
    ell(x, cy, r, r * (big ? 1.25 : 1.12), '#fff'); g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.ellipse(x, cy, r, r * (big ? 1.25 : 1.12), 0, 0, 7); g.stroke();
    const pr = big ? r * 0.42 : r * 0.55;
    circ(x + look, cy + 2, pr, '#2a1a12'); circ(x + look, cy + 2, pr * 0.55, '#0d0806');
    circ(x + look - pr * 0.35, cy - pr * 0.35, pr * 0.32, '#fff');
    if (lid > 0) { g.save(); g.beginPath(); g.ellipse(x, cy, r + 2, r * 1.2 + 2, 0, 0, 7); g.clip(); rect(x - r - 4, cy - r * 1.3 - 4, r * 2 + 8, r * 1.3 * lid * 1.2, SKIN); g.restore(); inkLine([x - r, cy - r * 1.3 + r * 1.3 * lid * 1.2 - 2, x + r, cy - r * 1.3 + r * 1.3 * lid * 1.2 - 2], 4); }
  });
}
// рот: если говорит — открывается по громкости голоса
function mouth(x, y, face, lvl, talk) {
  if (talk && lvl > 0.06) {
    const h = 6 + lvl * 26, w = 18 + lvl * 8;
    ell(x, y + h * 0.3, w, h, '#4a1d17'); g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y + h * 0.3, w, h, 0, 0, 7); g.stroke();
    ell(x, y + h * 0.3 + h * 0.5, w * 0.6, h * 0.35, '#d9696a'); rect(x - w * 0.7, y + h * 0.3 - h + 2, w * 1.4, 5, '#fff');
    return;
  }
  if (face === 'gasp' || face === 'scared') { const h = face === 'gasp' ? 20 : 12; ell(x, y + 4, 15, h, '#4a1d17'); g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y + 4, 15, h, 0, 0, 7); g.stroke(); }
  else if (face === 'sad') { g.strokeStyle = INK; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.arc(x, y + 16, 18, 1.2 * Math.PI, 1.8 * Math.PI); g.stroke(); }
  else if (face === 'smile') { g.strokeStyle = INK; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.arc(x, y - 8, 20, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }
  else inkLine([x - 16, y, x + 16, y - (face === 'determined' ? 3 : 0)], 5);
}

// модельки персонажей (папка «персонажи», загружаются в main.js)
const CHAR_IMG = {};
const charImg = (name, face, blink, open) => CHAR_IMG[`${name}_${face}_${blink ? 'c' : 'o'}${open ? 'o' : 'c'}`] || CHAR_IMG[`${name}_calm_oc`];
// Амир. (cx, by) — центр по X и линия стоп. o.face: calm | scared | gasp | sad | determined | smile
// o.talk: двигать губами под голос (по умолчанию да, кроме испуга)
function drawKir(cx, by, s, o = {}) { outlined(() => kirBody(cx, by, s, o), Math.max(3, 6 * s)); }
function kirBody(cx, by, s, o) {
  // Цельная фигура: моделька Avataaars (голова + шея + плечи одним куском), под ней — продолжение худи, руки из плеч, ноги.
  const face = o.face || 'calm', t = o.t || 0;
  const talk = o.talk !== undefined ? o.talk : !(face === 'scared' || face === 'gasp');
  const lvl = talk ? talkLevel() : 0;
  const K = 1.25, B = -450, TOP = B - 280 * K; // низ модельки (линия плеч) и её верх
  g.save(); g.translate(cx, by); g.scale(s, s);
  ell(0, 2, 120, 16, 'rgba(0,0,0,.18)');            // тень
  g.rotate(Math.sin(t * 1.3) * 0.01);               // лёгкое покачивание от стоп
  // ноги
  rr(-64, -262, 58, 262, 16, JEANS); rr(6, -262, 58, 262, 16, JEANS);
  inkLine([0, -240, 0, -40], 3, 'rgba(0,0,0,.25)');
  rr(-74, -30, 70, 32, 14, '#f2f2f2'); rr(4, -30, 70, 32, 14, '#f2f2f2'); rect(-74, -8, 70, 8, '#cfcfcf'); rect(4, -8, 70, 8, '#cfcfcf');
  // верх тела «дышит» целиком: туловище, руки и моделька вместе
  const br = Math.sin(t * 2.2) * 2.5;
  g.save(); g.translate(0, -br);
  // руки рисуются ДО модельки — плечо модельки закрывает их начало, руки «растут» из плеч
  const arm = (sx, sy, ex, ey, hx, hy) => {
    g.strokeStyle = INK; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 52;
    g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.lineTo(hx, hy); g.stroke();
    g.strokeStyle = OLIVE; g.lineWidth = 42; g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.lineTo(hx, hy); g.stroke();
    const a = Math.atan2(hy - ey, hx - ex);
    circ(hx - Math.cos(a) * 4, hy - Math.sin(a) * 4, 22, OLIVE_D);
    circ(hx + Math.cos(a) * 17, hy + Math.sin(a) * 17, 25, INK); circ(hx + Math.cos(a) * 17, hy + Math.sin(a) * 17, 21, '#edb98a');
  };
  const sw = Math.sin(t * 1.5) * 4 + lvl * 8;
  arm(-104, B - 50, -126, B + 90 + sw, -118, -250);
  if (o.arm === 'up') { const k = Math.sin(t * 2) * 6; arm(104, B - 50, 170, B - 170 + k, 178, B - 330 + k); }
  else if (o.arm !== 'neck') arm(104, B - 50, 126, B + 90 - sw, 118 + lvl * 14, -250 - lvl * 24);
  // туловище: продолжение худи от линии плеч модельки к поясу
  g.fillStyle = OLIVE; g.beginPath(); g.moveTo(-122, B - 30); g.lineTo(-122, B); g.lineTo(-106, -252); g.lineTo(106, -252); g.lineTo(122, B); g.lineTo(122, B - 30); g.closePath(); g.fill();
  rr(-108, -270, 216, 26, 12, OLIVE_D);                              // резинка худи
  rr(-60, B + 70, 120, 70, 18, OLIVE_D);                              // карман-кенгуру
  inkLine([0, B, 0, B + 70], 3, OLIVE_D);
  // моделька: голова, шея, плечи
  const big = face === 'scared' || face === 'gasp';
  const img = charImg('amir', face, !big && blinkNow(1), talk && lvl > 0.12);
  if (img) g.drawImage(img, -140 * K, TOP - lvl * 2, 280 * K, 280 * K);
  // светящийся шрам на шее
  const pulse = 0.5 + 0.5 * Math.sin(t * 3);
  glow(14, TOP + 180 * K, 18 + pulse * 8, `rgba(230,255,240,${0.35 + pulse * 0.35})`); ell(14, TOP + 180 * K, 7, 4.5, '#f4fff6');
  // рука у шеи — поверх модельки
  if (o.arm === 'neck') arm(104, B - 50, 150, B - 120, 30, TOP + 182 * K);
  g.restore();
  g.restore();
}
// Тахмина — по модельке пользователя: стройная, длинные каштановые волнистые волосы с прямым пробором,
// овальное лицо, большие глаза с белыми ободками, брови, румянец, чёрный кроп-топ, цепочка с клевером
function drawAnya(cx, cy, s, o = {}) { outlined(() => tahminaBody(cx, cy, s, o), Math.max(3, 4.5 * s), '#3d2416'); }
// Тахмина в полный рост: (cx, by) — линия стоп
function drawTahmina(cx, by, s, o = {}) { drawAnya(cx, by - 600 * s, s, { ...o, full: true }); }
function tahminaBody(cx, cy, s, o = {}) {
  const HAIR = '#6e4529', HAIR_D = '#553620', HAIR_L = '#a7764f', SK = '#f5c08e', SK_D = '#e3a873', LINE = '#3d2416', TOP = '#1f1f22';
  const ln = (w = 4, c = LINE) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; };
  const T = window.CUR_T || 0, sway = Math.sin(T * 1.2) * 2;
  g.save(); g.translate(cx, cy); g.scale(s, s);
  if (o.full) { ell(0, 602, 80, 12, 'rgba(0,0,0,.18)'); rr(-38, 300, 36, 280, 14, '#2a2a30'); rr(2, 300, 36, 280, 14, '#2a2a30'); rr(-46, 572, 46, 28, 12, '#f2f2f2'); rr(0, 572, 46, 28, 12, '#f2f2f2'); }

  // ---- волосы сзади: объёмные, волнистые, с локонами на концах
  g.fillStyle = HAIR; g.beginPath(); g.moveTo(0, -108);
  g.bezierCurveTo(-78, -108, -104, -50, -94, 10);
  g.bezierCurveTo(-110, 44, -88, 70, -104, 104); g.bezierCurveTo(-118, 138, -92, 160, -106, 194);
  g.bezierCurveTo(-112, 214, -96, 232, -80, 226); g.bezierCurveTo(-70, 238, -50, 234, -44, 222);
  g.lineTo(44, 222); g.bezierCurveTo(50, 234, 70, 238, 80, 226); g.bezierCurveTo(96, 232, 112, 214, 106, 194);
  g.bezierCurveTo(92, 160, 118, 138, 104, 104); g.bezierCurveTo(88, 70, 110, 44, 94, 10);
  g.bezierCurveTo(104, -50, 78, -108, 0, -108); g.fill();

  // ---- тело одним силуэтом: шея → покатые плечи → руки до низа кадра
  g.fillStyle = SK; g.beginPath(); g.moveTo(-11, 56);
  g.quadraticCurveTo(-14, 70, -30, 74); g.quadraticCurveTo(-52, 80, -56, 104);
  g.lineTo(-60, 320); g.lineTo(60, 320); g.lineTo(56, 104);
  g.quadraticCurveTo(52, 80, 30, 74); g.quadraticCurveTo(14, 70, 11, 56); g.closePath(); g.fill();
  // тень под подбородком
  ell(0, 64, 14, 6, SK_D);
  // кроп-топ: от подмышек до талии, руки остаются по бокам
  g.fillStyle = TOP; g.beginPath(); g.moveTo(-40, 104); g.quadraticCurveTo(-40, 84, -26, 78); g.quadraticCurveTo(0, 96, 26, 78); g.quadraticCurveTo(40, 84, 40, 104);
  g.lineTo(38, 216); g.lineTo(-38, 216); g.closePath(); g.fill();
  rect(-38, 216, 76, 12, SK); rr(-40, 226, 80, 100, 6, '#2a2a30'); circ(0, 238, 3.5, '#bbb');
  // линии между рукой и телом (подмышка), складка локтя
  ln(2.5); g.beginPath(); g.moveTo(-40, 106); g.lineTo(-41, 320); g.moveTo(40, 106); g.lineTo(41, 320); g.stroke();
  ln(2, 'rgba(61,36,22,.45)'); g.beginPath(); g.moveTo(-54, 220); g.quadraticCurveTo(-49, 224, -44, 220); g.moveTo(54, 220); g.quadraticCurveTo(49, 224, 44, 220); g.stroke();
  // цепочка с клевером
  g.strokeStyle = '#d9d9de'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-18, 72); g.quadraticCurveTo(-8, 104, 0, 110); g.quadraticCurveTo(8, 104, 18, 72); g.stroke();
  for (let k = 0; k < 4; k++) circ(Math.cos(k * 1.5708) * 3.4, 115 + Math.sin(k * 1.5708) * 3.4, 3, '#eeeef2'); circ(0, 115, 1.4, '#aaa');

  // ---- голова (лёгкое покачивание)
  g.save(); g.rotate(sway * 0.004);
  // лицо: мягкий овал, подбородок чуть уже
  g.fillStyle = SK; g.beginPath(); g.moveTo(-58, -16); g.bezierCurveTo(-60, -80, 60, -80, 58, -16); g.bezierCurveTo(58, 22, 38, 54, 0, 62); g.bezierCurveTo(-38, 54, -58, 22, -58, -16); g.fill();
  // румянец
  circ(-36, 20, 10, 'rgba(240,130,120,.42)'); circ(36, 20, 10, 'rgba(240,130,120,.42)');
  // брови: мягкие дуги
  ln(4, '#4a2a16');
  if (o.sad) { g.beginPath(); g.moveTo(-40, -22); g.quadraticCurveTo(-26, -26, -13, -36); g.stroke(); g.beginPath(); g.moveTo(40, -22); g.quadraticCurveTo(26, -26, 13, -36); g.stroke(); }
  else { g.beginPath(); g.moveTo(-40, -26); g.quadraticCurveTo(-26, -34, -13, -28); g.stroke(); g.beginPath(); g.moveTo(40, -26); g.quadraticCurveTo(26, -34, 13, -28); g.stroke(); }
  // глаза с белыми ободками
  const bl = blinkNow(2);
  [-1, 1].forEach(sd => { const x = sd * 25, y = -4;
    if (o.happy) { ln(4); g.beginPath(); g.arc(x, y + 4, 11, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); return; }
    if (bl) { ln(3.5); g.beginPath(); g.arc(x, y - 2, 11, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); return; }
    circ(x, y, 13, '#fff'); ln(3); g.beginPath(); g.arc(x, y, 13, 0, 7); g.stroke();
    circ(x + (o.look || 0), y + 1, 8.5, '#2a1a10'); circ(x - 3 + (o.look || 0), y - 3, 2.6, '#fff'); circ(x + 3 + (o.look || 0), y + 3, 1.2, '#fff'); });
  // нос и улыбка
  ln(2.2); g.beginPath(); g.moveTo(2, 10); g.quadraticCurveTo(-5, 15, 2, 20); g.stroke();
  const lv = o.talk ? talkLevel() : 0;
  if (o.happy) { const w = 20 + lv * 4, h = 14 + lv * 8; g.fillStyle = '#7a2a2a'; g.beginPath(); g.moveTo(-w, 24); g.quadraticCurveTo(0, 30, w, 24); g.quadraticCurveTo(w * 0.8, 24 + h * 1.6, 0, 24 + h * 1.6); g.quadraticCurveTo(-w * 0.8, 24 + h * 1.6, -w, 24); g.fill(); rect(-w * 0.7, 25, w * 1.4, 5, '#fff'); ell(0, 24 + h * 1.2, w * 0.45, h * 0.35, '#e0707a'); ln(3); g.beginPath(); g.moveTo(-w, 24); g.quadraticCurveTo(0, 30, w, 24); g.quadraticCurveTo(w * 0.8, 24 + h * 1.6, 0, 24 + h * 1.6); g.quadraticCurveTo(-w * 0.8, 24 + h * 1.6, -w, 24); g.stroke(); }
  else if (lv > 0.1) { const h = 4 + lv * 12; ell(0, 32, 11 + lv * 3, h, '#7a2a2a'); ln(3); g.beginPath(); g.ellipse(0, 32, 11 + lv * 3, h, 0, 0, 7); g.stroke(); rect(-8, 32 - h + 2, 16, 4, '#fff'); }
  else if (o.sad) { ln(3); g.beginPath(); g.arc(0, 42, 10, 1.2 * Math.PI, 1.8 * Math.PI); g.stroke(); }
  else { ln(3); g.beginPath(); g.arc(0, 26, 12, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }

  // ---- волосы спереди: прямой пробор, низкая линия роста (лоб меньше), пряди обрамляют лицо
  const front = (sd) => {
    g.fillStyle = HAIR; g.beginPath(); g.moveTo(0, -96);
    g.bezierCurveTo(sd * -40, -96, sd * -74, -76, sd * -76, -30);
    g.bezierCurveTo(sd * -80, 14, sd * -66, 54, sd * -84, 96); g.bezierCurveTo(sd * -96, 132, sd * -72, 162, sd * -86, 200);
    g.bezierCurveTo(sd * -90, 214, sd * -78, 222, sd * -66, 214);
    g.bezierCurveTo(sd * -58, 168, sd * -78, 134, sd * -66, 96); g.bezierCurveTo(sd * -54, 56, sd * -68, 12, sd * -62, -22);
    g.bezierCurveTo(sd * -58, -48, sd * -34, -62, 0, -64); g.closePath(); g.fill();
  };
  front(1); front(-1);
  // пряди и волны (тёмные линии)
  ln(2.5, HAIR_D);
  [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(sd * 14, -84); g.quadraticCurveTo(sd * 46, -76, sd * 58, -40); g.stroke();
    g.beginPath(); g.moveTo(sd * 86, 30); g.bezierCurveTo(sd * 98, 70, sd * 80, 100, sd * 94, 140); g.stroke();
    g.beginPath(); g.moveTo(sd * 74, 110); g.bezierCurveTo(sd * 84, 140, sd * 68, 170, sd * 78, 200); g.stroke(); });
  ln(2.5, HAIR_D); g.beginPath(); g.moveTo(0, -104); g.lineTo(0, -66); g.stroke();
  // блики
  ln(5, HAIR_L); [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(sd * 22, -88); g.quadraticCurveTo(sd * 40, -86, sd * 50, -72); g.stroke(); g.beginPath(); g.moveTo(sd * 100, 60); g.quadraticCurveTo(sd * 104, 80, sd * 98, 96); g.stroke(); });
  g.restore();
  g.restore();
}
function silhouette(x, by, s, c, phase) {
  g.save(); g.translate(x, by); g.scale(s, s);
  const sw = Math.sin(phase) * 0.5;
  g.strokeStyle = c; g.lineWidth = 16; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, -110); g.lineTo(0, -55); g.moveTo(0, -55); g.lineTo(-25 * sw - 10, 0); g.moveTo(0, -55); g.lineTo(25 * sw + 10, 0);
  g.moveTo(0, -100); g.lineTo(30 * sw + 15, -60); g.moveTo(0, -100); g.lineTo(-30 * sw - 15, -60); g.stroke();
  circ(0, -132, 18, c);
  g.restore();
}
function skyline(seed, baseY, col, winCol, n = 14) {
  const r = rng(seed); let x = -20;
  while (x < W + 20) { const w = 40 + r() * 70, h = 120 + r() * 340; rect(x, baseY - h, w, h, col);
    if (winCol) for (let yy = baseY - h + 15; yy < baseY - 20; yy += 26) for (let xx = x + 8; xx < x + w - 10; xx += 18) if (r() < 0.25) rect(xx, yy, 8, 12, winCol);
    x += w + 4; }
}
function room(wall, floor) { rect(0, 0, W, H, wall); rect(0, 980, W, 300, floor); rect(0, 975, W, 10, 'rgba(0,0,0,.15)'); }

// ---------- сцены ----------
const DRAW = {};

// 1. Пробка на мосту (флешбек)
DRAW[1] = (t) => {
  rect(0, 0, W, H, vgrad(0, 800, ['#120c1c', '#3b1a1c', '#7a2f1e']));
  glow(380, 640, 420, 'rgba(255,120,40,.35)');
  skyline(7, 690, '#1c1418', null);
  for (let i = 0; i < 6; i++) { const fx = 80 + i * 120, fl = Math.sin(t * 9 + i) * 8; poly([fx - 20, 690, fx, 610 + fl - i * 6, fx + 20, 690], 'rgba(255,140,40,.8)'); }
  rect(0, 690, W, 590, '#241b22');
  // ряды машин
  [[760, 0.55, 3], [860, 0.8, 9]].forEach(([y, s, seed]) => { const r = rng(seed);
    for (let x = -40; x < W + 60; x += 150 * s) { const c = ['#4a4f63', '#5c3a3a', '#3e5250', '#55513f'][Math.floor(r() * 4)];
      rr(x, y - 60 * s, 130 * s, 60 * s, 14 * s, c); rr(x + 18 * s, y - 95 * s, 92 * s, 45 * s, 12 * s, c);
      circ(x + 12 * s, y - 35 * s, 8 * s, '#ff3b2f'); circ(x + 118 * s, y - 35 * s, 8 * s, '#ff3b2f');
      glow(x + 12 * s, y - 35 * s, 26 * s, 'rgba(255,40,30,.5)'); glow(x + 118 * s, y - 35 * s, 26 * s, 'rgba(255,40,30,.5)'); } });
  // бегущие люди
  for (let i = 0; i < 7; i++) { const sp = 120 + i * 25, x = ((i * 173 + t * sp) % (W + 200)) - 100; silhouette(x, 905 + (i % 3) * 12, 0.75, '#0b0709', t * 10 + i); }
  // салон машины + Амир
  g.save(); g.beginPath(); g.moveTo(40, 940); g.lineTo(680, 940); g.lineTo(720, 1280); g.lineTo(0, 1280); g.closePath(); g.clip();
  rect(0, 940, W, 340, '#1a2230'); drawKir(360, 1700, 0.95, { face: 'scared', t }); glow(360, 1050, 300, 'rgba(90,140,255,.18)');
  g.restore();
  g.strokeStyle = '#0d0d12'; g.lineWidth = 40; g.beginPath(); g.moveTo(20, 1280); g.lineTo(40, 940); g.lineTo(680, 940); g.lineTo(700, 1280); g.stroke();
  g.strokeStyle = '#111'; g.lineWidth = 26; g.beginPath(); g.arc(360, 1300, 150, Math.PI, 2 * Math.PI); g.stroke();
};

// 2. Пробка сверху (флешбек)
DRAW[2] = (t) => {
  rect(0, 0, W, H, '#2f3a2c');
  const r = rng(11); for (let i = 0; i < 60; i++) circ(r() * W, r() * H, 10 + r() * 22, 'rgba(20,30,18,.6)');
  // город сверху
  rect(0, 0, W, 220, '#262329'); const r2 = rng(5);
  for (let y = 10; y < 210; y += 40) for (let x = 10; x < W; x += 52) { rect(x, y, 42, 30, '#3a353d'); if (r2() < 0.18) glow(x + 20, y + 15, 50, 'rgba(255,110,40,.55)'); }
  // трасса
  g.save(); g.translate(W / 2, 0); g.rotate(0.12);
  rect(-150, -100, 300, H + 300, '#3b3b40'); rect(-152, -100, 6, H + 300, '#ddd'); rect(146, -100, 6, H + 300, '#ddd');
  for (let l = 0; l < 4; l++) { const r3 = rng(20 + l), lx = -130 + l * 72;
    for (let y = -60; y < H + 200; y += 64) { const c = ['#b8473a', '#d9c25a', '#5a7fb0', '#e6e6e6', '#4d6b4a', '#7a5ba6'][Math.floor(r3() * 6)]; rr(lx, y, 44, 54, 8, c); rr(lx + 6, y + 12, 32, 18, 5, 'rgba(0,0,0,.35)'); } }
  // толпа на обочинах
  for (let i = 0; i < 140; i++) { const side = i % 2 ? -175 : 175, y = ((i * 37 + t * (30 + (i % 5) * 8)) % (H + 200)) - 100; circ(side + Math.sin(i) * 14, y, 5, '#0c0c0c'); }
  g.restore();
};

// 3. Разбитое стекло (флешбек)
DRAW[3] = (t) => {
  const hit = 0.55, sh = t > hit && t < hit + 0.4 ? (Math.random() - 0.5) * 24 : 0;
  g.save(); g.translate(sh, sh * 0.6);
  rect(-30, -30, W + 60, H + 60, '#0e1016');
  rr(70, 230, 580, 700, 30, vgrad(230, 930, ['#1b2438', '#2a1f2a']));
  for (let i = 0; i < 5; i++) silhouette(150 + i * 110, 900, 0.9, 'rgba(0,0,0,.5)', i);
  const k = ease((t - 0.1) / (hit - 0.1));
  g.save(); g.translate(360, 560); g.scale(0.6 + k * 0.7, 0.6 + k * 0.7); g.globalAlpha = clamp(k * 2);
  ell(0, 40, 95, 110, '#a9b2a4'); [[-70, -60], [-25, -95], [22, -98], [66, -70]].forEach(([x, y]) => rr(x - 20, y - 60, 40, 120, 20, '#a9b2a4')); rr(80, -10, 40, 100, 20, '#a9b2a4');
  g.restore();
  if (t > hit) { const p = ease((t - hit) / 0.3), r = rng(3);
    g.strokeStyle = 'rgba(230,240,255,.9)'; g.lineWidth = 3;
    for (let i = 0; i < 16; i++) { const a = r() * Math.PI * 2, len = (150 + r() * 300) * p; let x = 360, y = 560; g.beginPath(); g.moveTo(x, y);
      for (let j = 1; j <= 4; j++) { x = 360 + Math.cos(a + (r() - 0.5) * 0.4) * len * j / 4; y = 560 + Math.sin(a + (r() - 0.5) * 0.4) * len * j / 4; g.lineTo(x, y); } g.stroke(); }
    g.lineWidth = 2; for (let k2 = 1; k2 < 4; k2++) { g.beginPath(); g.arc(360, 560, 60 * k2 * p, 0, Math.PI * 2); g.stroke(); } }
  g.restore();
};

// 4. Пробуждение
DRAW[4] = (t) => {
  room('#ead2ad', '#a8794f');
  rr(420, 160, 240, 330, 10, '#bfe0f0'); rect(535, 160, 10, 330, '#fff'); rect(420, 320, 240, 10, '#fff');
  g.fillStyle = 'rgba(255,240,190,.35)'; g.beginPath(); g.moveTo(420, 160); g.lineTo(660, 160); g.lineTo(380, 1000); g.lineTo(0, 1000); g.lineTo(0, 700); g.closePath(); g.fill();
  rr(70, 200, 120, 170, 6, '#5b7aa6'); rr(210, 240, 100, 130, 6, '#c96a4a');
  const rise = ease(t / 0.45);
  drawKir(360, 1330 + (1 - rise) * 260, 1.05, { face: 'gasp', arm: 'neck', t });
  rr(-20, 1020, W + 40, 300, 40, '#3e5f8f'); rr(-20, 1010, W + 40, 40, 20, '#4e72a8');
  const r = rng(4); for (let i = 0; i < 30; i++) circ((r() * W + t * 10) % W, (r() * 900 + t * 15 * (1 + r())) % 1000, 2 + r() * 2, 'rgba(255,250,220,.6)');
};

// 5. Телефон
DRAW[5] = (t) => {
  rect(0, 0, W, H, vgrad(0, H, ['#e7cfa6', '#c79b6b']));
  g.save(); g.filter = 'blur(14px)'; rr(420, 120, 240, 330, 10, '#cfe6f0'); rr(-20, 980, W + 40, 300, 40, '#4e72a8'); g.restore();
  const sh = Math.sin(t * 30) * 1.5;
  g.save(); g.translate(360 + sh, 640); g.rotate(-0.06);
  rr(-200, 180, 120, 300, 50, SKIN); rr(150, 120, 90, 260, 45, SKIN);
  rr(-190, -390, 380, 780, 48, '#151518');
  const on = ease(t / 0.4);
  g.globalAlpha = on; rr(-172, -372, 344, 744, 36, vgrad(-372, 372, ['#ffb46b', '#e86f6f', '#6b4f9a']));
  circ(60, 120, 70, 'rgba(255,230,150,.8)');
  txt('07:12', 0, -230, '200 110px Segoe UI, Arial', '#fff');
  txt('вторник, 31 марта', 0, -140, '600 30px Segoe UI, Arial', '#fff');
  if (t > 0.9) { const k = ease((t - 0.9) / 0.3); g.globalAlpha = k; rr(-150, -70 + (1 - k) * -30, 300, 90, 22, 'rgba(255,255,255,.85)');
    txt('Будильник', -128, -42, '700 22px Segoe UI, Arial', '#333', 'left'); txt('Доброе утро ☀️', -128, -8, '400 24px Segoe UI, Arial', '#333', 'left'); }
  g.restore(); g.globalAlpha = 1;
  rr(170, 760, 120, 60, 30, SKIN);
};

// 6. Амир смотрит в камеру
DRAW[6] = (t) => {
  room('#d9c4a0', '#8a6544');
  rr(80, 300, 150, 680, 8, '#7a5a3a'); circ(205, 640, 8, '#d4b04a');
  rect(560, 520, 10, 460, '#333'); poly([510, 520, 620, 520, 595, 440, 535, 440], '#e8d9b0'); glow(565, 500, 160, 'rgba(255,220,140,.35)');
  g.fillStyle = 'rgba(255,230,180,.25)'; g.beginPath(); g.moveTo(W, 100); g.lineTo(W, 500); g.lineTo(200, 1000); g.lineTo(450, 1000); g.closePath(); g.fill();
  drawKir(360, 1250, 1.1, { face: 'determined', t: t * 2 });
};

// 7. Отражение в окне
DRAW[7] = (t) => {
  rect(0, 0, W, H, '#cdb894');
  rr(110, 120, 520, 860, 12, '#5d4a36');
  g.save(); g.beginPath(); g.rect(130, 140, 480, 820); g.clip();
  rect(130, 140, 480, 820, vgrad(140, 960, ['#9fc3dc', '#dce9ee']));
  skyline(21, 960, '#8aa0b0', '#c5d6df');
  g.filter = 'grayscale(1) brightness(.75) contrast(1.2)'; g.globalAlpha = 0.25 + 0.3 * ease(t / 2);
  drawKir(400, 1340, 1.05, { face: 'scared', look: -4 + 8 * ease(t / 2.5) });
  g.globalAlpha = 1; g.filter = 'none';
  g.restore();
  rect(365, 140, 12, 820, '#5d4a36'); rect(130, 540, 480, 12, '#5d4a36');
  rect(90, 975, 560, 30, '#e7e1d3');
  drawKir(170, 1380, 1.0, { face: 'sad', look: 6 });
};

// 8. Карта города, красные дороги
DRAW[8] = (t, d) => {
  rect(0, 0, W, H, '#8ea476');
  const r = rng(8); for (let i = 0; i < 80; i++) circ(r() * W, r() * H, 8 + r() * 16, 'rgba(60,90,50,.35)');
  const cx = 360, cy = 600;
  const roads = [[-1, -0.9], [0.2, -1], [1, -0.6], [1, 0.3], [0.6, 1], [-0.3, 1], [-1, 0.5], [-1, -0.1]];
  roads.forEach(([dx, dy]) => line(cx, cy, cx + dx * 900, cy + dy * 900, '#d8d2c4', 26));
  circ(cx, cy, 210, '#9a958c'); const r2 = rng(2);
  for (let y = cy - 200; y < cy + 200; y += 34) for (let x = cx - 200; x < cx + 200; x += 34) if (Math.hypot(x + 14 - cx, y + 14 - cy) < 195) rect(x, y, 28, 28, r2() < 0.5 ? '#77726a' : '#86817a');
  const p = ease(t / (d * 0.8));
  roads.forEach(([dx, dy], i) => { const L = 210 + p * 700; line(cx + dx * 200, cy + dy * 200, cx + dx * L, cy + dy * L, '#e2362b', 18);
    for (let k = 0; k < 8; k++) { const q = ((k / 8 + t * 0.05) % 1) * p; circ(cx + dx * (210 + q * 700), cy + dy * (210 + q * 700), 6, '#fff'); } });
  glow(cx, cy, 260 + Math.sin(t * 4) * 20, 'rgba(255,40,30,.25)');
};

// 9. Пустой магазин (флешбек)
DRAW[9] = (t) => {
  rect(0, 0, W, H, '#cfd3cf'); rect(0, 860, W, 420, '#a7aaa4');
  poly([0, 120, 250, 520, 250, 900, 0, 1180], '#6f7f8c'); poly([W, 120, 470, 520, 470, 900, W, 1180], '#6f7f8c');
  for (let i = 0; i < 6; i++) { const y1 = 200 + i * 160, y2 = 560 + i * 60; line(0, y1, 250, y2, '#e6e9ea', 8); line(W, y1, 470, y2, '#e6e9ea', 8); }
  rect(250, 520, 220, 380, '#b9bdb8');
  const r = rng(9); for (let i = 0; i < 10; i++) { g.save(); g.translate(120 + r() * 480, 960 + r() * 260); g.rotate(r() - 0.5); rr(-30, -20, 60, 40, 4, '#c79a5a'); g.restore(); }
  const tug = Math.sin(t * 7) * 18;
  silhouette(220 + tug, 1060, 2.2, '#2b2b2b', 0.6); silhouette(500 + tug, 1060, 2.2, '#2b2b2b', -0.6);
  rr(300 + tug, 860, 120, 70, 8, '#4f8fd6'); for (let i = 0; i < 4; i++) rect(312 + tug + i * 28, 848, 18, 20, '#7fb3ea');
  for (let i = 0; i < 3; i++) rect(80 + i * 240, 20, 160, 16, '#fff');
  if (Math.sin(t * 23) > 0.6) rect(0, 0, W, H, 'rgba(0,0,0,.35)');
};

// 10. Кран и лампа (флешбек)
DRAW[10] = (t, d) => {
  rect(0, 0, W, H, '#2a2f33');
  for (let y = 300; y < 1000; y += 60) for (let x = (y / 60) % 2 ? 0 : 30; x < W; x += 60) rr(x + 2, y + 2, 56, 56, 4, '#343a3f');
  const off = t > d * 0.6;
  line(360, 0, 360, 140, '#111', 4);
  if (!off && Math.sin(t * 40) > -0.6) { glow(360, 190, 360, 'rgba(255,220,140,.4)'); circ(360, 190, 44, '#ffe9a8'); } else circ(360, 190, 44, '#555');
  rr(330, 120, 60, 40, 6, '#222');
  rect(0, 1000, W, 280, '#4b4f52'); rr(140, 960, 440, 70, 20, '#8d969b');
  rr(330, 560, 60, 220, 14, '#9aa3a8'); rr(330, 560, 200, 54, 26, '#9aa3a8'); rr(470, 600, 50, 80, 12, '#9aa3a8');
  rr(260, 640, 120, 30, 10, '#b5bdc2');
  const ph = (t % 1.4) / 1.4; if (t < d * 0.75) ell(495, 700 + ph * 280, 9, 13, 'rgba(160,210,255,.9)');
  rr(240, 600, 110, 70, 30, SKIN);
};

// 11. Срывает календарь
DRAW[11] = (t) => {
  room('#e2cda6', '#9a7350');
  const k = ease((t - 0.25) / 0.9);
  g.save(); g.translate(170 - k * 120, 420 + k * 700); g.rotate(-k * 1.4); g.globalAlpha = 1 - k * 0.3;
  rr(-110, -150, 220, 300, 6, '#fff'); rect(-110, -150, 220, 60, '#c0392b'); txt('МАРТ', 0, -120, '900 30px Arial Black, Arial', '#fff');
  for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) rect(-96 + j * 28, -70 + i * 40, 20, 26, '#e5e5e5');
  g.restore(); g.globalAlpha = 1;
  const r = rng(12); for (let i = 0; i < 6; i++) { g.save(); g.translate(120 + r() * 200, 400 + (t * 300 + i * 120) % 700); g.rotate(t * 2 + i); rect(-30, -40, 60, 80, '#f4f4f4'); g.restore(); }
  rr(200, 230, 260, 340, 4, '#fbf8ef'); circ(330, 245, 10, '#c0392b');
  drawKir(520, 1300, 1.0, { face: 'determined', arm: 'up', t });
};

// 12–18. Стол и чек-лист (общий фон, пункты появляются по сценам)
const CHECK = [
  { from: 12, icon: '🏠', text: 'ДОМ ЗА ГОРОДОМ' },
  { from: 13, icon: '💧', text: 'СВОЯ ВОДА' },
  { from: 14, icon: '🍚', text: 'ЕДА НА ГОД' },
  { from: 15, icon: '🌱', text: 'СЕМЕНА' },
  { from: 16, icon: '⚡', text: 'СВЕТ И ЗАЩИТА' },
  { from: 17, icon: '❤️', text: 'ЗАБРАТЬ ТАХМИНУ', blur: true },
];
function drawDesk(T, sceneId, lt) {
  rect(0, 0, W, H, '#8a5a36');
  for (let y = 0; y < H; y += 90) { rect(0, y, W, 3, 'rgba(0,0,0,.18)'); const r = rng(y); for (let i = 0; i < 4; i++) rect(r() * W, y + 20 + r() * 50, 80 + r() * 160, 2, 'rgba(0,0,0,.08)'); }
  circ(610, 150, 70, '#f1ede4'); circ(610, 150, 54, '#5a3a22'); for (let i = 0; i < 3; i++) { g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 5; g.beginPath(); const y0 = 120 - ((T * 40 + i * 30) % 90); g.moveTo(600 + i * 10, y0 + 30); g.quadraticCurveTo(590 + i * 10 + Math.sin(T * 2 + i) * 15, y0 + 10, 605 + i * 10, y0 - 10); g.stroke(); }
  rr(30, 1080, 130, 230, 18, '#1c1c20'); rr(540, 1100, 170, 120, 10, '#d8d0b8');
  g.save(); g.translate(360, 640); g.rotate(-0.03);
  rr(-290, -470, 580, 900, 6, 'rgba(0,0,0,.25)'); rr(-300, -480, 580, 900, 6, '#fbf8ee');
  for (let y = -380; y < 400; y += 62) rect(-270, y + 30, 520, 2, '#c9d9ea');
  txt('ЧЕК-ЛИСТ АМИРА', -10, -410, '700 46px Segoe Print, Comic Sans MS, cursive', '#2b2b2b');
  CHECK.forEach((it, i) => {
    if (sceneId < it.from) return;
    const age = sceneId === it.from ? lt : 99, k = ease(age / 0.35);
    g.save(); g.globalAlpha = k; g.translate(-250, -300 + i * 120); g.scale(0.8 + 0.2 * k, 0.8 + 0.2 * k);
    g.strokeStyle = '#2b2b2b'; g.lineWidth = 4; g.strokeRect(0, -26, 52, 52);
    txt(it.icon, 26, 2, '34px Segoe UI Emoji', '#000');
    const hide = it.blur && sceneId < 18;
    if (hide) g.filter = 'blur(10px)';
    // текст «пишется» слева направо
    const wr = ease(age / 0.7);
    g.save(); g.beginPath(); g.rect(70, -40, 480 * wr, 80); g.clip();
    txt(it.text, 78, 2, '700 40px Segoe Print, Comic Sans MS, cursive', it.icon === '❤️' ? '#c0392b' : '#1f3f7a', 'left');
    g.restore();
    if (wr < 1 && wr > 0) { g.save(); g.translate(78 + 470 * wr, 10); g.rotate(-0.7); rr(-6, -60, 12, 70, 4, '#2d4b8a'); poly([-6, 10, 6, 10, 0, 24], '#222'); g.restore(); }
    g.filter = 'none'; g.restore();
  });
  g.restore();
}

// 19. Фото на холодильнике
DRAW[19] = (t) => {
  rect(0, 0, W, H, vgrad(0, H, ['#f3f4f2', '#d9dcd8'])); rect(0, 640, W, 6, '#c9ccc8');
  g.save(); g.translate(360, 600); g.rotate(-0.07);
  rr(-250, -300, 500, 600, 6, 'rgba(0,0,0,.18)'); rr(-260, -310, 500, 600, 6, '#fff');
  g.save(); g.beginPath(); g.rect(-235, -285, 450, 440); g.clip();
  rect(-235, -285, 450, 440, vgrad(-285, 155, ['#8fd0f2', '#d6f0fb'])); circ(150, -200, 50, '#ffe08a'); rect(-235, 40, 450, 120, '#8cc46a');
  drawKir(-90, 330, 0.55, { face: 'smile', t, talk: false }); drawAnya(90, 20, 0.95);
  g.restore();
  circ(-10, -290, 26, '#c0392b'); circ(-16, -296, 8, 'rgba(255,255,255,.5)');
  g.restore();
  glow(500, 200, 400, 'rgba(255,240,200,.25)');
};

// 20. Телефон на асфальте (флешбек)
DRAW[20] = (t) => {
  rect(0, 0, W, H, '#1d1f22'); const r = rng(20); for (let i = 0; i < 400; i++) rect(r() * W, r() * H, 3, 3, r() < 0.5 ? '#2a2c30' : '#141518');
  const vib = Math.sin(t * 60) * (Math.sin(t * 6) > 0 ? 5 : 0);
  g.save(); g.translate(360 + vib, 620); g.rotate(0.12);
  rr(-170, -340, 340, 680, 40, '#0c0c0e'); rr(-155, -325, 310, 650, 30, '#1f2a3a');
  txt('Тахмина', 0, -200, '600 54px Segoe UI, Arial', '#fff'); txt('Пропущенные (14)', 0, -140, '400 28px Segoe UI, Arial', '#ff7b72');
  circ(0, 20, 70, '#e0a91c'); txt('Т', 0, 22, '700 64px Segoe UI, Arial', '#fff');
  circ(-80, 220, 40, '#e0463c'); circ(80, 220, 40, '#2fb65a');
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-150, -300); g.lineTo(-20, -80); g.lineTo(60, -120); g.lineTo(150, 100); g.moveTo(-20, -80); g.lineTo(-90, 200); g.stroke();
  g.restore();
  g.strokeStyle = 'rgba(180,200,230,.35)'; g.lineWidth = 2; for (let i = 0; i < 60; i++) { const x = (i * 97 + t * 200) % W, y = (i * 211 + t * 1400) % H; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 6, y + 40); g.stroke(); }
};

// 21–22. Кухня, телефон, баланс
function drawKitchen(sceneId, lt) {
  room('#e8dcc4', '#b08a62');
  rr(60, 150, 240, 300, 10, '#cfe3ea'); rect(176, 150, 8, 300, '#fff');
  rr(470, 120, 210, 520, 12, '#f1f1ef'); rect(470, 330, 210, 6, '#d0d0cc');
  drawKir(360, 1360, 1.0, { face: 'sad', t: lt });
  rr(-20, 960, W + 40, 340, 10, '#7a5235'); rect(-20, 960, W + 40, 18, '#8c6142');
  poly([430, 960, 640, 960, 610, 790, 460, 790], '#30343a'); poly([440, 955, 630, 955, 602, 800, 468, 800], '#5c87b8');
  rr(250, 900, 90, 70, 20, SKIN); rr(262, 860, 66, 110, 10, '#151518'); glow(295, 860, 140, 'rgba(160,200,255,.25)');
  if (sceneId === 22) { const k = ease(lt / 0.35);
    g.save(); g.translate(0, (1 - k) * 500); rr(110, 300, 500, 330, 30, '#ffffff'); txt('БАЛАНС', 360, 370, '700 34px Segoe UI, Arial', '#888');
    txt('$612', 360, 460, '800 104px Segoe UI, Arial', '#1f1f1f'); rr(170, 540, 380, 50, 25, '#fde4e1'); txt('Нужно: ~ $20 000', 360, 566, '600 28px Segoe UI, Arial', '#c0392b'); g.restore(); }
}

// 23. Ключи от машины
DRAW[23] = (t) => {
  rect(0, 0, W, H, '#6e4a2f'); for (let y = 0; y < H; y += 110) rect(0, y, W, 3, 'rgba(0,0,0,.2)');
  g.save(); g.filter = `blur(${lerp(2, 12, ease(t / 1.2))}px)`;
  poly([60, 120, 660, 120, 620, 560, 100, 560], '#202328'); poly([80, 140, 640, 140, 604, 540, 116, 540], '#2c3138');
  g.globalAlpha = 0.25; ell(300, 330, 30, 18, '#fff'); ell(420, 330, 30, 18, '#fff'); g.globalAlpha = 1;
  g.restore();
  g.save(); g.filter = `blur(${lerp(10, 0, ease(t / 1.2))}px)`;
  g.strokeStyle = '#c9ccd1'; g.lineWidth = 12; g.beginPath(); g.arc(360, 860, 80, 0, Math.PI * 2); g.stroke();
  rr(250, 900, 120, 70, 30, '#1b1b1d'); circ(285, 935, 12, '#c0392b');
  g.save(); g.translate(420, 930); g.rotate(0.5); rr(0, -16, 200, 32, 6, '#b9bcc2'); rect(140, 10, 16, 20, '#b9bcc2'); rect(170, 10, 14, 26, '#b9bcc2'); g.restore();
  g.restore();
};

// 24. Финал
DRAW[24] = (t, d, voiceEnd) => {
  rect(0, 0, W, H, vgrad(0, H, ['#05060c', '#121733', '#1d1426']));
  const r = rng(24); for (let i = 0; i < 120; i++) circ(r() * W, r() * 900, r() * 2 + 0.5, `rgba(255,255,255,${0.3 + 0.7 * Math.abs(Math.sin(t * 2 + i))})`);
  rect(0, 1120, W, 160, '#07080d'); poly([260, 1120, 260, 1040, 360, 980, 460, 1040, 460, 1120], '#0b0c12'); rect(330, 1060, 40, 40, '#f3c76a'); glow(350, 1080, 120, 'rgba(243,199,106,.3)');
  const pulse = 0.5 + 0.5 * Math.sin(t * 4);
  glow(360, 560, 360, `rgba(220,30,40,${0.18 + pulse * 0.12})`);
  rr(110, 470, 500, 180, 28, 'rgba(20,0,4,.7)'); g.strokeStyle = `rgba(255,70,70,${0.6 + pulse * 0.4})`; g.lineWidth = 4; g.beginPath(); g.roundRect(110, 470, 500, 180, 28); g.stroke();
  const E = window.END_CFG || { timer: '13 Д 23:59', part: 'ЧАСТЬ 2', name: 'ДОМ, КОТОРЫЙ НЕ НАЙДУТ' };
  txt(E.label || 'ДО ЗАРАЖЕНИЯ', 360, 505, '700 30px Segoe UI, Arial', '#ff8a8a');
  const s = Math.max(0, 59 - Math.floor(t)); txt(E.noCount ? E.timer : `${E.timer}:${String(s).padStart(2, '0')}`, 360, 590, `800 ${E.noCount ? 60 : 76}px Consolas, monospace`, '#ff4a4a');
  if (t > voiceEnd) { const k = ease((t - voiceEnd) / 0.5);
    g.globalAlpha = k; txt(E.part, 360, 760, '900 96px Arial Black, Arial', '#fff');
    txt(E.name, 360, 850, `900 ${E.name.length > 22 ? 38 : 44}px Arial Black, Arial`, '#f6c343');
    txt('подпишись, чтобы не пропустить', 360, 920, '600 30px Segoe UI, Arial', '#bbb'); g.globalAlpha = 1; }
};

// ================= НОВОЕ: зомби, перемотка, привязка сцен =================

// Пара горящих глаз в темноте (моргают)
function zEyes(x, y, s, t, seed, col = '255,225,90') {
  const blink = Math.sin(t * 1.7 + seed * 3.1) > 0.96 ? 0.15 : 1;
  glow(x, y, 46 * s, `rgba(${col},.28)`);
  ell(x - 14 * s, y, 7 * s, 4.5 * s * blink, `rgb(${col})`, -0.25); ell(x + 14 * s, y, 7 * s, 4.5 * s * blink, `rgb(${col})`, 0.25);
}
// Силуэт зомби: сутулый, руки вперёд, качается
function zombie(x, by, s, t, seed, c = '#0c0a0c') {
  g.save(); g.translate(x, by); g.scale(s, s); g.rotate(Math.sin(t * 2 + seed) * 0.06);
  rr(-34, -160, 68, 160, 26, c); rr(-30, -10, 24, 20, 6, c); rr(6, -10, 24, 20, 6, c);
  ell(0, -195, 36, 40, c);
  g.save(); g.translate(-20, -140); g.rotate(-1.35 + Math.sin(t * 3 + seed) * 0.12); rr(-10, 0, 20, 110, 10, c); g.restore();
  g.save(); g.translate(20, -135); g.rotate(-1.6 + Math.sin(t * 2.6 + seed) * 0.12); rr(-10, 0, 20, 115, 10, c); g.restore();
  g.restore();
  zEyes(x + 4 * s, by - 198 * s, s * 0.7, t, seed);
}

DRAW.glass = (t, d) => {
  DRAW[3](t + 0.2, d);
  // за стеклом — толпа с горящими глазами
  for (let i = 0; i < 5; i++) zEyes(150 + i * 105, 760 + (i % 2) * 40, 0.8, t, i);
};

DRAW.jam = (t, d) => {
  DRAW[1](t, d);
  for (let i = 0; i < 4; i++) { const x = ((i * 211 + t * 60) % (W + 200)) - 100; zombie(x, 905 + (i % 2) * 15, 0.55, t, i); }
};

// Перемотка назад (VHS), потом пробуждение
DRAW.rewind = (t, d) => {
  const split = Math.max(1.6, d * 0.55);
  if (t < split) {
    const p = t / split;
    // кадры «прошлой жизни» крутятся назад
    if (Math.floor(t * 8) % 3 === 0) DRAW[2](3 - t * 6); else DRAW[1](3 - t * 6);
    g.fillStyle = 'rgba(10,20,40,.55)'; g.fillRect(0, 0, W, H);
    // календарь листается назад
    const dates = []; for (let i = 14; i >= 1; i--) dates.push(`${i} АПРЕЛЯ`); dates.push('31 МАРТА');
    const idx = Math.min(dates.length - 1, Math.floor(Math.pow(p, 0.7) * dates.length));
    const jig = (Math.random() - 0.5) * 8;
    g.save(); g.translate(360 + jig, 560); g.rotate(-0.04);
    rr(-210, -170, 420, 340, 18, '#f7f3ea'); rr(-210, -170, 420, 90, 18, '#c0392b'); rect(-210, -100, 420, 20, '#c0392b');
    const [num, mon] = dates[idx].split(' ');
    txt(mon, 0, -125, '900 44px Arial Black, Arial', '#fff'); txt(num, 0, 50, '900 150px Arial Black, Arial', '#1f1f1f');
    g.restore();
    // часы со стрелками назад
    g.save(); g.translate(360, 900); circ(0, 0, 90, 'rgba(255,255,255,.9)'); g.strokeStyle = '#222'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 90, 0, 7); g.stroke();
    line(0, 0, Math.cos(-t * 30) * 70, Math.sin(-t * 30) * 70, '#222', 6); line(0, 0, Math.cos(-t * 4) * 45, Math.sin(-t * 4) * 45, '#c0392b', 9); g.restore();
    // эффекты плёнки
    for (let y = 0; y < H; y += 4) rect(0, y, W, 1, 'rgba(0,0,0,.25)');
    const band = (t * 900) % (H + 200) - 100; rect(0, band, W, 40, 'rgba(255,255,255,.18)'); for (let i = 0; i < 40; i++) rect(Math.random() * W, band + Math.random() * 40, 30, 2, 'rgba(255,255,255,.5)');
    if (Math.floor(t * 3) % 2 === 0) txt('◀◀ ПЕРЕМОТКА', 40, 150, '700 40px Consolas, monospace', '#fff', 'left');
    txt(`-${String(14 - Math.min(14, Math.floor(p * 15))).padStart(2, '0')} ДНЕЙ`, 680, 150, '700 34px Consolas, monospace', '#9ff', 'right');
  } else {
    DRAW[4](t - split);
    const k = 1 - clamp((t - split) / 0.5); if (k > 0) { g.fillStyle = `rgba(255,255,255,${k})`; g.fillRect(0, 0, W, H); }
  }
};

DRAW.phone = DRAW[5];
DRAW.kirtimer = DRAW[6];
DRAW.reflect = DRAW[7];
DRAW.map = DRAW[8];
DRAW.store = (t, d) => { DRAW[9](t, d); zEyes(360, 640, 0.6, t, 9, '255,80,60'); };
DRAW.faucet = DRAW[10];
DRAW.calendar = DRAW[11];
DRAW.photo = DRAW[19];
DRAW.asphalt = (t, d) => { DRAW[20](t, d); zombie(110, 1300, 1.3, t, 4); };
DRAW.kitchen = (t, d) => { const at = Math.max(1.2, d * 0.62); drawKitchen(t > at ? 22 : 21, t > at ? t - at : t); };
DRAW.keys = DRAW[23];
DRAW.end = (t, d, voiceEnd) => {
  DRAW[24](t, d, voiceEnd);
  // из темноты появляются глаза
  const r = rng(77);
  for (let i = 0; i < 9; i++) { const ap = clamp((t - voiceEnd + 0.8 - i * 0.18) / 0.5); if (ap <= 0) continue; g.globalAlpha = ap; zEyes(60 + r() * 600, 1150 + r() * 100, 0.6 + r() * 0.4, t, i, '255,60,50'); g.globalAlpha = 1; }
};
