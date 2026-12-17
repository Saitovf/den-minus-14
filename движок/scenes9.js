// ДЕНЬ МИНУС 14 — Сезон 2 · Серия 1: «Не она» — ночь у ворот, самодельная защита, возвращение Тахмины
const WOOD_L = '#c89a5a', NAIL = '#c9ced3';

// бита с гвоздями: (x, y) — рукоять, a — угол
function nailBat(x, y, s, a) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
  outlined(() => { g.fillStyle = WOOD_L; g.beginPath(); g.moveTo(-8, 0); g.lineTo(8, 0); g.lineTo(22, -260); g.quadraticCurveTo(0, -300, -22, -260); g.closePath(); g.fill(); rr(-11, -10, 22, 60, 8, '#5a3a24'); }, 4);
  for (let i = 0; i < 10; i++) { const yy = -170 - (i % 5) * 20, sd = i < 5 ? -1 : 1; line(sd * 16, yy, sd * 34, yy - 6, NAIL, 4); }
  g.restore();
}
// зомби-девушка (длинные волосы, но серая кожа и рваная кофта)
function zombieGirl(x, by, s, t, lunge = 0) {
  g.save(); g.translate(x, by); g.scale(s, s); g.rotate(Math.sin(t * 3) * 0.05 - lunge * 0.2);
  outlined(() => {
    rr(-100, -640, 200, 320, 60, '#3b2a20');                         // спутанные волосы
    rr(-60, -520, 120, 300, 30, '#2a2a2e'); poly([-60, -300, -30, -260, 0, -300, 30, -250, 60, -300, 60, -220, -60, -220], '#2a2a2e');
    g.save(); g.translate(-55, -500); g.rotate(-1.3 - lunge); rr(-12, 0, 24, 230, 12, '#7d8a6a'); g.restore();
    g.save(); g.translate(55, -500); g.rotate(-1.8 + lunge * 0.4); rr(-12, 0, 24, 230, 12, '#7d8a6a'); g.restore();
    rr(-56, -220, 46, 220, 18, '#26262c'); rr(10, -220, 46, 220, 18, '#26262c');
    ell(0, -600, 54, 64, '#7d8a6a'); ell(-18, -560, 14, 10, '#5a6a50');
  }, 5);
  zEyes(0, -610, 0.9, t, 21, '255,40,40');
  g.restore();
}
function gateBars() { outlined(() => { rr(40, 420, 640, 34, 6, '#4a3a2a'); rr(40, 860, 640, 34, 6, '#4a3a2a'); for (let i = 0; i < 9; i++) { const x = 52 + i * 70; rr(x, 300, 46, 700, 6, '#5a4430'); poly([x, 300, x + 23, 268, x + 46, 300], '#5a4430'); } }, 6); }
function weaponCard(title, sub, t) {
  rect(0, 0, W, H, vgrad(0, H, ['#24201a', '#3a2e22'])); for (let y = 0; y < H; y += 90) rect(0, y, W, 3, 'rgba(0,0,0,.25)');
  const k = ease(t / 0.35); g.save(); g.globalAlpha = k; rr(60, 200, 600, 110, 22, 'rgba(0,0,0,.55)'); txt(title, 360, 242, '900 46px Arial Black, Arial', '#ffd43b'); txt(sub, 360, 288, '700 26px Segoe UI, Arial', '#e8dcc4'); g.restore(); g.globalAlpha = 1;
}

// 1. Зомби бросается на ворота — голова и руки над забором
DRAW.gateLunge = (t, d) => {
  rect(0, 0, W, H, vgrad(0, H, ['#020308', '#141a30'])); rect(0, 1000, W, 280, '#0a0e08');
  circ(560, 200, 70, '#e9ecf5'); glow(560, 200, 300, 'rgba(200,215,255,.25)');
  const lunge = ease((t - 0.4) / 0.25) * (t < 1.6 ? 1 : 0.5), shake = t > 0.5 && t < 0.9 ? (Math.random() - 0.5) * 16 : 0;
  zombieGirl(360 + shake, 990 - lunge * 40, 1.25 + lunge * 0.12, t, lunge);
  g.save(); g.translate(shake, 0); gateBars(); g.restore();
  if (t > 0.5 && t < 0.85) { rect(0, 0, W, H, 'rgba(255,255,255,.14)'); txt('БАМ!', 360 + shake, 620, '900 110px Arial Black, Arial', '#e2362b'); }
};
// 2. Амир с битой: замах — удар
DRAW.batSwing = (t, d) => {
  rect(0, 0, W, H, vgrad(0, H, ['#05060c', '#141a2e'])); rect(0, 1000, W, 280, '#10160c');
  outlined(() => rr(660, 300, 200, 700, 8, '#5a4430'), 6);
  const sw = ease((t - d * 0.5) / 0.2), hit = sw > 0.85;
  // зомби справа отлетает после удара
  g.save(); g.translate(hit ? 40 * ease((t - d * 0.5 - 0.2) / 0.3) : 0, 0); zombieGirl(620, 1150, 0.9, t, hit ? -0.6 : 0.3); g.restore();
  drawKir(260, 1240, 0.95, { face: 'determined', arm: 'up', t, talk: false });
  nailBat(260 + 178 * 0.95, 1240 - 780 * 0.95 + 10, 1.25, lerp(-0.5, 1.85, sw));
  if (sw > 0.6) { g.strokeStyle = `rgba(255,255,255,${0.5 * (1 - clamp((t - d * 0.7) / 0.4))})`; g.lineWidth = 12; g.beginPath(); g.arc(430, 500, 330, -2.1, 0.35); g.stroke(); }
  if (hit && t < d * 0.5 + 1.0) txt('ХРЯСЬ!', 470, 700, '900 80px Arial Black, Arial', '#ffd43b');
};
// 3. Ворота снова закрыты, тишина
DRAW.gateSafe = (t) => {
  rect(0, 0, W, H, vgrad(0, H, ['#05060c', '#141a2e'])); rect(0, 1000, W, 280, '#10160c');
  const r = rng(3); for (let i = 0; i < 60; i++) circ(r() * W, r() * 300, r() * 1.6 + 0.3, `rgba(255,255,255,${0.3 + 0.5 * Math.abs(Math.sin(t + i))})`);
  gateBars();
  outlined(() => { rr(40, 640, 640, 60, 10, '#6b4c36'); }, 5); txt('ЗАПЕРТО', 360, 672, '900 32px Arial Black, Arial', '#ffd43b');
  nailBat(620, 1180, 0.8, 0.25);
  glow(360, 300, 300, 'rgba(255,240,200,.08)');
};
// 4. Правило оружия: тихо и на расстоянии
DRAW.weaponsIntro = (t, d) => {
  rect(0, 0, W, H, vgrad(0, H, ['#1e2a3a', '#0f1622']));
  const k1 = ease((t - 0.2) / 0.3), k2 = ease((t - d * 0.5) / 0.3);
  if (k1 > 0) { g.globalAlpha = k1; rr(110, 300, 500, 150, 26, 'rgba(255,255,255,.1)'); txt('🤫 ТИХО', 360, 375, '900 60px Arial Black, Arial', '#7cf2ff'); g.globalAlpha = 1; }
  if (k2 > 0) { g.globalAlpha = k2; rr(110, 520, 500, 150, 26, 'rgba(255,255,255,.1)'); txt('↔ НА РАССТОЯНИИ', 360, 595, '900 46px Arial Black, Arial', '#ffd43b'); g.globalAlpha = 1; }
  zombie(600, 1150, 0.8, t, 4); drawKir(150, 1230, 0.55, { face: 'determined', t, talk: false });
  g.setLineDash([12, 10]); g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.moveTo(230, 1000); g.lineTo(540, 1000); g.stroke(); g.setLineDash([]);
};
// 5–9. Оружие и защита
DRAW.wBat = (t) => { weaponCard('БИТА', 'есть в любом сарае', t); nailBat(360, 1050, 2.2, -0.15); tick(560, 560, 1.1, true, ease((t - 0.6) / 0.25)); };
DRAW.wSpear = (t) => {
  weaponCard('КОПЬЁ', 'держит на расстоянии', t);
  g.save(); g.translate(80, 1000); g.rotate(-0.75); outlined(() => { rr(0, -10, 720, 20, 10, '#9a6a3c'); poly([720, -22, 800, 0, 720, 22], '#c9ced3'); rect(690, -14, 40, 28, '#555'); }, 4); g.restore();
  const k = ease((t - 0.5) / 0.4); if (k > 0) { g.globalAlpha = k; rr(400, 860, 230, 70, 35, '#ffd43b'); txt('≈ 2 м', 515, 896, '900 38px Arial Black, Arial', '#222'); g.globalAlpha = 1; }
};
DRAW.wCrowbar = (t) => {
  weaponCard('ЛОМ / МОНТИРОВКА', 'оружие + инструмент', t);
  g.save(); g.translate(250, 1080); g.rotate(-0.5); outlined(() => { rr(0, -10, 520, 20, 10, '#3a3f46'); g.save(); g.translate(520, 0); g.rotate(-0.9); rr(-10, -10, 90, 20, 10, '#3a3f46'); g.restore(); rr(-10, -12, 40, 24, 6, '#c0392b'); }, 4); g.restore();
  txt('🚪 🔓', 360, 520, '80px Segoe UI Emoji', '#000');
};
DRAW.wAxe = (t) => {
  weaponCard('ТОПОР', 'дрова днём · защита ночью', t);
  g.save(); g.translate(330, 1100); g.rotate(-0.35 + Math.sin(t * 2) * 0.03); outlined(() => { rr(-14, -560, 28, 560, 14, '#9a6a3c'); g.fillStyle = '#9aa0a6'; g.beginPath(); g.moveTo(10, -540); g.lineTo(130, -600); g.quadraticCurveTo(160, -520, 130, -440); g.lineTo(10, -470); g.closePath(); g.fill(); }, 4); g.restore();
  txt('🪵 ☀  ·  🌙 🛡', 360, 520, '56px Segoe UI Emoji', '#000');
};
DRAW.wShield = (t) => {
  weaponCard('ЩИТ', 'крышка бочки или фанера', t);
  outlined(() => { circ(360, 760, 240, '#2f6fb0'); circ(360, 760, 200, '#3a82c8'); rr(260, 740, 200, 40, 14, '#24578c'); }, 6);
  for (let i = 0; i < 3; i++) { g.save(); g.translate(120 + i * 230, 1100 + Math.sin(t * 4 + i) * 10); g.rotate(-0.6); rr(-10, 0, 20, 120, 10, '#7d8a6a'); g.restore(); }
};
DRAW.wArmor = (t, d) => {
  weaponCard('ЗАЩИТА ОТ УКУСА', 'куртка · перчатки · журналы на предплечьях', t);
  drawKir(360, 1230, 0.95, { face: 'determined', t, talk: false });
  // журналы под скотчем на предплечьях
  const k = ease((t - 0.4) / 0.4);
  if (k > 0) { g.globalAlpha = k; for (const sx of [-1, 1]) { g.save(); g.translate(360 + sx * 118 * 0.95, 1230 - 330 * 0.95); rr(-30, -60, 60, 120, 8, '#e8e2d0'); for (let i = 0; i < 3; i++) rect(-34, -50 + i * 44, 68, 12, 'rgba(160,160,170,.9)'); g.restore(); } g.globalAlpha = 1; }
  const k2 = ease((t - d * 0.6) / 0.3); if (k2 > 0) { g.save(); g.translate(560, 520); g.scale(k2, k2); circ(0, 0, 70, '#e2362b'); txt('🦷', 0, 4, '70px Segoe UI Emoji', '#000'); line(-50, -50, 50, 50, '#fff', 10); g.restore(); }
};
// 11. Почему не ружьё: шум
DRAW.wNoGun = (t) => {
  rect(0, 0, W, H, vgrad(0, H, ['#070915', '#18142a'])); rect(0, 820, W, 460, '#141c12');
  dachaHouse(360, 820, 0.7, {});
  for (let i = 0; i < 5; i++) { const k = ((t * 1.2 + i / 5) % 1); g.strokeStyle = `rgba(255,120,80,${0.5 * (1 - k)})`; g.lineWidth = 6; g.beginPath(); g.arc(360, 600, 60 + k * 600, 0, 6.283); g.stroke(); }
  txt('БАХ!', 360, 380, '900 90px Arial Black, Arial', '#ff5a4e');
  for (let i = 0; i < 10; i++) { const side = i % 2 ? 1 : -1, x = side > 0 ? W + 20 - ((t * 60 + i * 30) % 300) : -20 + ((t * 60 + i * 30) % 300); zombie(x, 900 + (i % 4) * 60, 0.5, t, i); }
  tick(600, 220, 1.1, false, 1);
};
// 12–13. Сообщение от Тахмины
DRAW.phoneMsg = (t) => {
  rect(0, 0, W, H, vgrad(0, H, ['#f3d9b5', '#d9b38a']));
  outlined(() => { rr(170, 230, 380, 780, 46, '#151518'); rr(186, 246, 348, 748, 34, '#eef1f4'); }, 6);
  const bars = Math.floor(t * 3) % 2 ? '▂▄▆█' : '▂___'; txt(bars, 470, 280, '700 26px Consolas, monospace', '#2fb65a');
  const k = ease((t - 0.8) / 0.3); if (k > 0) { g.save(); g.translate(360, 500); g.scale(k, k); rr(-150, -50, 300, 100, 24, '#2fb65a'); txt('1 сообщение', 0, 3, '800 30px Segoe UI, Arial', '#fff'); g.restore(); }
};
DRAW.phoneMsgText = (t) => {
  rect(0, 0, W, H, vgrad(0, H, ['#f3d9b5', '#d9b38a']));
  outlined(() => { rr(170, 230, 380, 780, 46, '#151518'); rr(186, 246, 348, 748, 34, '#eef1f4'); }, 6);
  circ(260, 340, 40, '#e0a91c'); txt('Т', 260, 343, '700 40px Segoe UI, Arial', '#fff'); txt('Тахмина', 400, 343, '800 34px Segoe UI, Arial', '#222');
  const n = Math.floor(clamp(t / 1.6) * 3);
  ['Я жива 🙏', 'Иду к тебе', '❤️'].forEach((m, i) => { if (i > n) return; rr(210, 430 + i * 100, 230, 70, 22, '#e6e9ee'); txt(m, 325, 466 + i * 100, '600 30px Segoe UI, Arial', '#222'); });
};
// 14. Вечер: стук в ворота, за ними — она
DRAW.gateTahmina = (t, d) => {
  rect(0, 0, W, H, vgrad(0, 900, ['#2c2f55', '#b5675a', '#e6a36a'])); rect(0, 1000, W, 280, '#4f6a3e');
  const k = ease((t - d * 0.5) / 0.6);
  drawTahmina(360, 1010, 0.95, { t, look: 0 });
  outlined(() => { rr(60, 300, 290 - 150 * k, 700, 8, '#4a3a2a'); rr(370 + 150 * k, 300, 290 - 150 * k, 700, 8, '#4a3a2a'); }, 6);
  const knock = [0.4, 0.8, 1.2].some(x => t > x && t < x + 0.12); if (knock && k === 0) txt('ТУК!', 360, 240, '900 80px Arial Black, Arial', '#fff');
};
// 15. Тахмина у ворот: «Амир, открывай! Это я!»
DRAW.tahminaGate = (t) => {
  rect(0, 0, W, H, vgrad(0, 900, ['#2c2f55', '#b5675a', '#e6a36a'])); glow(360, 500, 420, 'rgba(255,200,150,.35)');
  drawAnya(360, 560, 2.3, { talk: true, happy: t > 1.4 });
  txt('❤', 600, 320, '70px Segoe UI Emoji', '#ff4d6d');
};
