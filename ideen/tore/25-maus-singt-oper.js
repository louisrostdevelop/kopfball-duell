// Maus singt Oper: Das Walross pumpt sich zur großen Arie auf, heraus kommt ein Pff. Die Maus auf seinem Kopf bläst alle weg.
import * as K from "../kit.js";
const { COL, GOAL_W, INK, TAU, W, at, aus, back, box, clamp, drawBall, drawHead, drawWornShoe, ell, eo, feld, glow, inside, lin, linX, mix, poly, rng, rohr, shape, smooth, strich } = K;
const L = 5, SAMT = "#b3213f", SAMTD = "#6f0f2c", SAMTH = "#dc4660", GOLD = "#ffc93c", GOLDD = "#d98a16", GOLDH = "#fff0a8", GRAU = "#a3a9c4", GRAUD = "#737a9c", GRAUH = "#c9cde2", FRACK = "#2a2850", FRACKH = "#46437c", CREME = "#fff6df", ROSA = "#ff9db5";
const form = (c, pfad, col, innen, lw = L) => { shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const ort = (s, i) => Math.abs(s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) / s.gr;
const team = i => [COL.p1, COL.p2][i];
const hand = (c, x, y, r = 17) => shape(c, ell(x, y, r, r * 0.94), "#fff", INK, 4.5);
const WX = 246, BY = -36, MX = WX + 14;                      // Walross, Bühnenboden, Maus

const kopfHoch = k => mix(186, 292, k), mausHoch = k => kopfHoch(k) + 90 + k * 6;   // Höhe von Walrosskopf und Mausfüßen über den Brettern

/** Alle Zeitverläufe an einer Stelle */
function lauf(s) {
  const t = s.t, leer = smooth((t - 0.985) / 0.07), luft = smooth((t - 0.45) / 0.36) * (1 - 0.9 * leer);
  return { t, da: back(t / 0.24), auf: smooth((t - 0.1) / 0.22), luft, zug: smooth((t - 0.6) / 0.12) * (1 - smooth((t - 0.96) / 0.04)), pff: smooth((t - 0.985) / 0.06), sing: back((t - 1.02) / 0.12), wind: smooth((t - 1.03) / 0.11), weg: aus(s, 0.16) };
}

// ---------- Bühne ----------
function buehneHinten(c, p) {
  const oben = -606;
  form(c, box(-46, oben, 588, -oben - 20, 10), lin(c, oben, 0, [[0, "#3c0a22"], [1, "#7c1a35"]]), () => {
    c.fillStyle = "rgba(255,255,255,.05)"; for (let i = 0; i < 9; i++) c.fillRect(-30 + i * 68, oben, 28, 620);
    // Scheinwerfer auf die Hauptrolle, zur Pointe schwenkt er zur Maus
    const y = mix(-40, -430, p.pff); c.fillStyle = "rgba(255,240,180,.26)"; c.beginPath(); c.moveTo(505, oben); c.lineTo(WX + 175 - p.pff * 45, y); c.lineTo(WX - 175 + p.pff * 110, y + p.pff * 70); c.lineTo(490, oben); c.fill();
    glow(c, WX + 20, mix(-210, -440, p.pff), 250, "255,214,130", 0.5);
  }, L + 1);
}
/** Halber Vorhang, gerafft; k 0 zu .. 1 offen; w Wind */
function vorhang(c, li, k, w, t) {
  c.save(); if (!li) { c.translate(496, 0); c.scale(-1, 1); }
  const b = mix(282, 92, k), u = mix(290, 118, k), r = mix(286, 48, k), fl = li ? 0 : -w;
  const pf = q => { q.moveTo(-34, -600); q.lineTo(b, -600); q.bezierCurveTo(b + 6, -420, r, -330, r, -236); q.bezierCurveTo(r + 4, -190, u + fl * 60, -120, u + fl * 150, -34 + fl * 60 * (1 + 0.2 * Math.sin(t * 20))); q.lineTo(-34 + fl * 100, -28 + fl * 30); q.closePath(); };
  form(c, pf, SAMT, () => {
    for (let i = 0; i < 5; i++) { const o = i / 5, f = (x0, y) => -34 + (x0 + 34) * o + y; c.beginPath(); c.moveTo(f(b, 0), -610); c.bezierCurveTo(f(b, 0), -400, f(r, 0), -330, f(r, 0), -236); c.bezierCurveTo(f(r, 0), -190, f(u, 0), -120, f(u, 0) + fl * 130, -20); strich(c, 15, SAMTD); c.save(); c.translate(15, 0); strich(c, 7, SAMTH); c.restore(); }
  }, L + 1);
  if (k > 0.3) { form(c, box(-40, -250, r + 50, 24, 10), GOLD, () => { c.fillStyle = GOLDD; c.fillRect(-60, -234, 400, 12); }, 4); at(c, r - 6, -230, -0.1 + fl * 0.8, 1, () => { rohr(c, q => { q.moveTo(0, 0); q.lineTo(2, 20); }, 5, GOLD); form(c, q => { q.moveTo(-10, 20); q.lineTo(14, 20); q.lineTo(19, 58); q.lineTo(-15, 58); q.closePath(); }, GOLD, () => { c.fillStyle = GOLDD; for (const x of [-7, 2, 11]) c.fillRect(x, 28, 4, 40); }, 4); }); }
  c.restore();
}
function buehneVorn(c, p) {
  // Goldrahmen mit Schabracke
  const y = -628;
  for (let i = 0; i < 5; i++) form(c, q => { const x = -50 + i * 119; q.moveTo(x, y + 30); q.lineTo(x + 119, y + 30); q.quadraticCurveTo(x + 112, y + 78, x + 59.5, y + 82); q.quadraticCurveTo(x + 7, y + 78, x, y + 30); }, SAMT, () => { fleck(c, 9 + i * 119, y + 40, 44, 26, SAMTH); c.beginPath(); const x = -50 + i * 119; c.moveTo(x, y + 58); c.quadraticCurveTo(x + 59, y + 96, x + 119, y + 58); strich(c, 9, GOLD); });
  form(c, box(-64, y - 4, 624, 42, 12), GOLD, () => { c.fillStyle = GOLDH; c.fillRect(-70, y - 4, 640, 11); c.fillStyle = GOLDD; c.fillRect(-70, y + 25, 640, 20); }, L + 1);
  // Bretter mit Muschellampen
  form(c, box(-66, -40, 628, 46, 8), "#b4632e", () => { c.fillStyle = "#e08d49"; c.fillRect(-70, -40, 640, 12); c.fillStyle = "#7d3c1c"; c.fillRect(-70, -8, 640, 20); }, L + 1);
}
function lampen(c) { for (let i = 0; i < 5; i++) { const x = 4 + i * 122; glow(c, x, -52, 56, "255,226,140", 0.55); form(c, q => { q.arc(x, -32, 21, Math.PI, 0); q.closePath(); }, GOLD, () => { c.beginPath(); for (const d of [-0.6, 0, 0.6]) { c.moveTo(x, -32); c.lineTo(x + d * 26, -60); } strich(c, 3.5, GOLDD); }, 4); } }

// ---------- Walross: 0,0 = Bühnenboden ----------
function walross(c, p) {
  const { t, luft: k, pff, wind } = p, bw = mix(134, 232, k), bh = mix(200, 296, k), hy = -kopfHoch(k) + pff * 6, zit = k > 0.8 ? Math.sin(t * 60) * 2 * (1 - pff) : 0;
  c.translate(zit, 0);
  // Frackschöße und Schwanzflosse
  form(c, q => { q.moveTo(-60, -60); q.quadraticCurveTo(-150, -50, -196, -10); q.quadraticCurveTo(-206, 4, -180, 4); q.quadraticCurveTo(-110, 8, -20, -4); }, GRAUD);
  for (const d of [-1, 1]) form(c, q => { q.moveTo(d * 30 - 26, -20); q.quadraticCurveTo(d * 74, -44, d * 112 + 10, -8); q.quadraticCurveTo(d * 118 + 10, 6, d * 90, 4); q.lineTo(d * 20, 4); }, GRAU, () => fleck(c, d * 66, 6, 70, 9, GRAUD));
  const rumpf = q => { q.moveTo(-bw * 0.62, -8); q.bezierCurveTo(-bw * 1.22, -20, -bw * 1.12, -bh * 0.86, -58, -bh); q.lineTo(74, -bh); q.bezierCurveTo(bw * 1.14, -bh * 0.86, bw * 1.22, -20, bw * 0.62, -8); q.quadraticCurveTo(0, 6, -bw * 0.62, -8); q.closePath(); };
  // ferner Arm
  const arm = (x, y, r, l, col) => at(c, x, y, r, 1, () => { form(c, q => { q.moveTo(-24, -22); q.quadraticCurveTo(l * 0.5, -40, l, -20); q.lineTo(l, 24); q.quadraticCurveTo(l * 0.4, 40, -24, 24); q.closePath(); }, col, () => fleck(c, l * 0.5, 36, l, 16, "#1c1a3c")); form(c, box(l - 6, -26, 20, 54, 7), "#fff", null, 4); form(c, q => { q.moveTo(l + 12, -20); q.quadraticCurveTo(l + 64, -34, l + 78, -4); q.quadraticCurveTo(l + 70, 26, l + 12, 22); q.closePath(); }, GRAU, () => fleck(c, l + 40, 24, 44, 10, GRAUD)); });
  arm(bw * 0.82, -bh * 0.62, mix(mix(-0.5, 0.35, k), 0.62, pff) - wind * 0.3, 58, FRACK);
  form(c, rumpf, FRACK, () => {
    fleck(c, -bw * 0.7, -bh * 0.7, 50, 92, FRACKH, 0.4);
    // Hemdbrust
    const hb = mix(46, 120, k); shape(c, q => { q.moveTo(-34, -bh - 10); q.quadraticCurveTo(-hb * 1.1, -bh * 0.5, 14, -26); q.quadraticCurveTo(hb * 1.5, -bh * 0.5, 74, -bh - 10); }, CREME, INK, 4);
    c.beginPath(); c.moveTo(18, -bh); c.quadraticCurveTo(24 + k * 8, -bh * 0.5, 14, -26); strich(c, 3.5, "#d6c7a4");
    fleck(c, 14, -18, bw * 1.05, 26, "rgba(12,10,40,.45)");
    // Weste: zwei Flügel mit Spitzen
    for (const d of [-1, 1]) form(c, q => { q.moveTo(14 + d * hb * 1.3, -bh * 0.62); q.quadraticCurveTo(14 + d * hb * 0.8, -bh * 0.4, 14, -bh * 0.3); q.lineTo(14, -44); q.lineTo(14 + d * 24, -18); q.lineTo(14 + d * hb * 1.6, -30); q.closePath(); }, "#f2b437", () => { fleck(c, 14 + d * hb * 0.7, -20, hb, 34, GOLDD); }, 4);
    for (const d of [-1, 1]) form(c, q => { q.moveTo(d * 40 + 18, -bh - 6); q.quadraticCurveTo(14 + d * hb * 1.7, -bh * 0.72, 14 + d * hb * 1.32, -bh * 0.34); q.quadraticCurveTo(14 + d * hb * 1.24, -bh * 0.16, 14 + d * hb * 1.7, 0); q.lineTo(14 + d * 420, 0); q.lineTo(14 + d * 420, -bh - 20); q.closePath(); }, FRACK, () => { fleck(c, d * bw * 0.86, -bh * 0.72, 40, 80, FRACKH, -d * 0.35); }, L);
  }, L + 1.5);
  for (const [i, y] of [0.68, 0.52].entries()) if (i || t < 0.99) shape(c, ell(21 + k * 6, -bh * y, 8.5), GOLD, INK, 3.5);
  for (const y of [0.24, 0.13]) shape(c, ell(14, -bh * y, 7.5), '#fff', INK, 3.5);
  // Flosse an der Brust
  arm(-bw * 0.92, -bh * 0.56, mix(mix(0.12, -0.12, k), 1.0, pff), mix(62, 78, k), FRACKH);

  // Kopf
  at(c, 12, hy, (k * -0.12) * (1 - pff) + 0.03 * pff, 1 + k * 0.05, () => {
    form(c, q => { q.moveTo(-98, 42); q.bezierCurveTo(-118, -40, -64, -98, 4, -98); q.bezierCurveTo(74, -98, 118, -40, 100, 42); q.bezierCurveTo(90, 86, -84, 86, -98, 42); q.closePath(); }, GRAU, () => { fleck(c, -24, -84, 74, 26, GRAUH, -0.1); fleck(c, 0, 82, 120, 26, GRAUD); fleck(c, -92, 10, 20, 50, GRAUD); c.beginPath(); for (const y of [-50, -62]) { c.moveTo(-26, y); c.quadraticCurveTo(6, y - 8, 36, y); } strich(c, 4, GRAUD); }, L + 1);
    // Fliege
    at(c, 14, 78, 0, 1.15, () => { for (const d of [-1, 1]) form(c, q => { q.moveTo(0, -8); q.lineTo(d * 42, -22); q.quadraticCurveTo(d * 50, 0, d * 42, 22); q.lineTo(0, 8); q.closePath(); }, SAMT, () => fleck(c, d * 28, -16, 22, 8, SAMTH), 4); shape(c, box(-10, -11, 20, 22, 6), SAMTH, INK, 4); });
    // Augen: feierlich zu, dann Schielen nach oben
    const zu = pff < 0.3 && k > 0.12, au = pff > 0.3, voll = smooth((k - 0.45) / 0.5) * (1 - pff);
    // dicke Backen: prall und rosig, weit über den Kopfrand hinaus
    if (voll > 0.02) for (const d of [-1, 1]) at(c, 13 + d * 84, 26, 0, 0.5 + 0.5 * voll, () => form(c, ell(0, 0, 58, 54), GRAUH, () => { fleck(c, 0, 48, 60, 22, "#a7aeca"); fleck(c, d * 6, 6, 32, 28, "rgba(255,120,150,.65)"); fleck(c, -d * 4, -28, 20, 10, "rgba(255,255,255,.75)", d * 0.3); }, L));
    for (const d of [-1, 1]) {
      const x = 12 + d * 34, y = -32;
      if (zu) { c.beginPath(); c.arc(x, y + (k > 0.8 ? -4 : 0), 15, k > 0.8 ? 0.15 * Math.PI : 0.1 * Math.PI, 0.9 * Math.PI, false); strich(c, 7, INK); }
      else { shape(c, ell(x, y, 19, 22), "#fff", INK, L); fleck(c, x + (au ? -d * 4 + 3 : 5), y + (au ? -11 : 2), 9.5, 10, INK); fleck(c, x + (au ? -d * 4 + 6 : 9), y + (au ? -15 : -3), 3.8, 3.8, "#fff"); if (au) { c.beginPath(); c.arc(x, y, 21, 0.2 * Math.PI, 0.8 * Math.PI); strich(c, 4, GRAUD); } }
      c.beginPath(); c.moveTo(x - 17, y - 26 - au * 11 + d * au * 5); c.quadraticCurveTo(x, y - 38 - au * 11, x + 17, y - 26 - au * 11 - d * au * 4); strich(c, 8, INK);
    }
    // Backen, Mund, Hauer, Schnauze
    const bk = 1 + k * 0.42 * (1 - pff);
    for (const d of [-1, 1]) form(c, q => { const x = 14 + d * 33; q.moveTo(x - 13, 34); q.lineTo(x + 13, 34); q.quadraticCurveTo(x + 13, 82, x - d * 2, 108); q.quadraticCurveTo(x - 14, 80, x - 13, 34); }, "#fffaf0", () => { c.fillStyle = "#e6d3a8"; c.fillRect(14 + d * 33 + 3, 30, 14, 90); }, L);
    if (pff <= 0.3) { const mu = mix(9, 21, k); shape(c, ell(14, 58, mu + 9 * k, mu + 7 * k), GRAUH, INK, L); shape(c, ell(14, 58, mu, mu * 0.95), "#5c1230", INK, L); }
    for (const d of [-1, 1]) at(c, 14 + d * 35 * bk, 22 - 7 * pff, 0, bk, () => { form(c, ell(0, 0, 42, 32 - 4 * pff), GRAUH, () => { fleck(c, 0, 26, 46, 14, "#a7aeca"); }, L); for (const [x, y] of [[-14, -3], [4, -9], [18, 2], [0, 7]]) fleck(c, x, y, 3, 3, GRAUD); });
    form(c, q => { q.moveTo(-10, -10); q.quadraticCurveTo(14, -22, 38, -10); q.quadraticCurveTo(34, 12, 14, 14); q.quadraticCurveTo(-6, 12, -10, -10); }, "#3d3a66", () => fleck(c, 10, -10, 12, 4, "#7d7ab0"), L);
    // Schnurrbart: hängt, steht beim Luftholen ab, weht im Schall
    for (const d of [-1, 1]) for (let i = 0; i < 4; i++) {
      const f = Math.sin(t * 26 + i * 0.7) * 4 * wind, x = 14 + d * (48 + (i % 2) * 14) * bk, y = 6 + i * 9;
      const ruhe = [x + d * 30, y + 8, x + d * (52 + k * 14), y + 30 - k * 26 + i * 4], weht = d > 0 ? [x + 46, y - 18 + i * 5 + f, x + 104 - i * 5, y - 20 + i * 15 + f] : [x - 34, y + 4, x - 62 + i * 3, y - 26 + i * 11 + f];
      const z = ruhe.map((v, j) => mix(v, weht[j], wind)); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(...z); strich(c, 9.5, INK); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(...z); strich(c, 4, "#fff6df");
    }
    if (pff > 0.3) { fleck(c, 14, 60, 17, 13, GRAUH); c.beginPath(); c.moveTo(3, 60); c.quadraticCurveTo(9, 52, 14, 58); c.quadraticCurveTo(20, 64, 26, 56); strich(c, 6.5, INK); }
    // Das große Ergebnis: ein Wölkchen
    if (pff > 0.1) { const u = eo((t - 1.0) / 0.24); at(c, 46 + u * 84, 66 + u * 30, 0, 0.5 + u * 1.0, () => { const w = q => { for (const [x, y, r] of [[-19, 3, 10], [-7, -8, 12], [9, -6, 13], [20, 4, 9], [2, 6, 12]]) { q.moveTo(x + r, y); q.arc(x, y, r, 0, TAU); } }; c.beginPath(); w(c); strich(c, 7, INK); shape(c, w, '#fff', null); fleck(c, 2, 13, 16, 4, '#c9d3ec'); }); }
  });
}

// ---------- Maus: 0,0 = Füße, singt nach +x ----------
const MAUS = "#dcd7ec", MAUSD = "#a9a2c4", MAUSH = "#f6f3fd";
function maus(c, p) {
  const { t, sing } = p, g = clamp(sing, 0, 1.08), zit = g > 0.5 ? Math.sin(t * 58) * 1.6 : 0;
  rohr(c, q => { q.moveTo(-18, -14); q.bezierCurveTo(-60, 6, -70, -40, -100, -30 + Math.sin(t * 12) * 6); }, 5.5, ROSA);
  // Füßchen, Beine
  for (const d of [-1, 1]) shape(c, ell(d * 15 + 5, -4, 15, 7.5), ROSA, INK, 4);
  // ferner Arm, Glitzerkleid, naher Arm
  const arm = (d, x, y) => { rohr(c, q => { q.moveTo(d * 11, -56); q.quadraticCurveTo(d * 34, -40, x, y); }, 9, MAUS); for (const o of [-0.7, 0, 0.7]) { const a = Math.atan2(y + 44, x - d * 28) + o; rohr(c, q => { q.moveTo(x, y); q.lineTo(x + Math.cos(a) * 11, y + Math.sin(a) * 11); }, 3.5, ROSA); } shape(c, ell(x, y, 7.5), ROSA, null); };
  const w = Math.sin(t * 20) * 4 * g;
  arm(-1, mix(-26, -74, g), mix(-30, -66, g) + w);
  form(c, q => { q.moveTo(-12, -66); q.quadraticCurveTo(-15, -40, -38, -12); q.quadraticCurveTo(-19, -4, 0, -10); q.quadraticCurveTo(19, -4, 38, -12); q.quadraticCurveTo(15, -40, 13, -66); q.closePath(); }, "#ff4f9e", () => { fleck(c, -28, -16, 16, 44, "#c4246f", 0.4); const r = rng(9); for (let i = 0; i < 15; i++) { const x = r(-28, 28), y = r(-56, -14); shape(c, K.star(x, y, 1.6, 4.6 + 1.6 * Math.sin(t * 9 + i * 2), 4), i % 3 ? GOLDH : "#fff", null); } }, 4.5);
  arm(1, mix(26, 78, g), mix(-30, -46, g) - w);
  at(c, zit + 2, -62 - g * 66, mix(0, -0.1, g), mix(0.8, 1.04, g), () => mausKopf(c, g, t));
}
/** Kopf im Halbprofil, 0,0 = Mitte; g 0 still .. 1 aus vollem Hals */
function mausKopf(c, g, t) {
  at(c, -34, -44, -0.35, 1, () => { form(c, ell(0, 0, 30, 31), MAUS, null, 4.5); fleck(c, 2, 3, 19, 20, ROSA); });
  // Schädel, Schnauze und runder Unterkiefer sind eine einzige Form
  const um = q => {
    q.moveTo(-46, 2); q.bezierCurveTo(-50, -44, -8, -58, 22, -44); q.quadraticCurveTo(mix(44, 52, g), mix(-30, -58, g), mix(70, 86, g), mix(-12, -60, g));
    q.quadraticCurveTo(mix(80, 100, g), mix(-6, -52, g), mix(72, 90, g), mix(2, -38, g)); q.quadraticCurveTo(mix(62, 74, g), mix(10, 6, g), mix(46, 70, g), mix(18, 40, g));
    q.quadraticCurveTo(mix(36, 66, g), mix(28, 66, g), mix(12, 30, g), mix(32, 66, g)); q.bezierCurveTo(-24, mix(34, 66, g), -46, 34, -46, 2); q.closePath();
  };
  form(c, um, MAUS, () => { fleck(c, -6, -46, 36, 12, MAUSH, -0.1); fleck(c, mix(0, 20, g), mix(36, 70, g), 62, 13, MAUSD); fleck(c, -48, 14, 12, 34, MAUSD); }, 5);
  at(c, 16, -50, 0.2, 1, () => { form(c, ell(0, -6, 28, 29), MAUS, null, 4.5); fleck(c, 1, -3, 17, 18, ROSA); });
  if (g > 0.1) {
    // Mundhöhle: eine geschlossene dunkelrote Form, Zunge unten, zwei Schneidezähne fest am oberen Rand
    const m = q => { q.moveTo(80, -42 * g); q.quadraticCurveTo(38, -40 * g, 12, -10 * g); q.quadraticCurveTo(-8, 40 * g, 28, 54 * g); q.quadraticCurveTo(54, 58 * g, 60, 38 * g); q.quadraticCurveTo(66, 4 * g, 80, -42 * g); q.closePath(); };
    form(c, m, "#8d1240", () => { fleck(c, 18, 18, 24, 34, "#520626"); fleck(c, 40, 54 * g, 30, 20, "#ff6f91"); fleck(c, 42, 45 * g, 16, 6, "#ffa3b8");
      for (const [x, y] of [[52, -39], [66, -42]]) at(c, x, y * g, 0.12, 1, () => shape(c, box(-7, -8, 14, 28, 4), "#fff", INK, 3.5)); }, 5);
  }
  at(c, mix(72, 92, g), mix(-10, -58, g), 0, 1, () => { shape(c, ell(0, 0, 12, 11), "#ff5c86", INK, 4.5); fleck(c, -3, -4, 4, 2.8, "#ffd0dc"); });
  // Auge: Knopfauge, beim Singen fest zugekniffen
  if (g < 0.2) { fleck(c, 30, -12, 7.5, 9, INK); fleck(c, 33, -16, 3, 3, "#fff"); c.beginPath(); c.moveTo(50, 12); c.quadraticCurveTo(42, 20, 32, 15); strich(c, 4, INK); }
  else { c.beginPath(); c.moveTo(6, -36); c.lineTo(30, -28); c.lineTo(8, -16); strich(c, 7.5, INK); }
  fleck(c, mix(12, -14, g), mix(8, 14, g), 12, 9, "rgba(255,110,140,.6)");
  at(c, mix(-10, -12, g), -56, -0.25, mix(0.75, 1.05, g), () => shape(c, poly([[-19, 12], [-22, -20], [-10, -8], [0, -28], [10, -8], [22, -20], [19, 12]]), GOLD, INK, 4.5));
}
const mausAn = (c, p, fn) => at(c, MX, BY - mausHoch(p.luft), 0, mix(0.8, 1.36, clamp(p.sing, 0, 1)), fn);

// ---------- Schall: fünf goldene Bänder fächern aus dem Mund, laufen nach außen spitz aus ----------
const LAENGE = 1060, QX = MX + 88, QY = -500;
const linie = (i, u, t) => { const x = u * LAENGE, w = i - 2; return [x, w * (7 + 15 * smooth(u * 7) + u * 76) + u * u * 118 + u * 70 + Math.sin(u * 10 - t * 19) * 26 * u * Math.min(1, u * 4)]; };
function schall(c, p) {
  const k = eo((p.t - 1.04) / 0.16); if (k < 0.03 || p.t < 1.04) return;
  c.save(); c.translate(QX, QY); const N = 40, t = p.t;
  // Glut dahinter: reines Licht, dadurch bleibt die Tribüne sauber
  c.save(); c.globalCompositeOperation = "lighter"; c.beginPath(); for (const [i, r] of [[-0.6, 0], [4.6, 1]]) for (let j = 0; j <= N; j++) { const [x, y] = linie(i, (r ? N - j : j) / N * k, t); c.lineTo(x, y); } c.closePath(); c.fillStyle = linX(c, 0, LAENGE * k, [[0, "rgba(255,190,40,.85)"], [0.3, "rgba(255,170,30,.42)"], [0.75, "rgba(255,150,20,0)"]]); c.fill(); c.restore();
  // Bänder: deckend, vorn breit, hinten spitz
  for (let i = 0; i < 5; i++) { const o = [], un = []; for (let j = 0; j <= N; j++) { const u = j / N * k, [x, y] = linie(i, u, t), b = mix(2.5, 15, smooth(u * 6)) * Math.pow(1 - j / N * 0.97, 0.7); o.push([x, y - b]); un.push([x, y + b]); } const f = poly([...o, ...un.reverse()]); shape(c, f, null, INK, 9); shape(c, f, linX(c, 0, LAENGE, i % 2 ? [[0, "#fffbe0"], [0.5, GOLDH], [1, "#ffe07a"]] : [[0, "#ffe27a"], [0.4, GOLD], [1, "#ffab1f"]]), null); }
  // Druckringe direkt am Maul
  for (let n = 0; n < 3; n++) { const v = (t * 3 + n / 3) % 1, x = 24 + v * 190, h = 52 + v * 74; if (x / LAENGE > k) continue; c.beginPath(); c.ellipse(x, 70 * x / LAENGE, 15 + v * 12, h, 0.06, -1.25, 1.25); const d = Math.min(1, (1 - v) * 2.2); if (d > 0.4) { strich(c, 8 + 9 * d, INK); strich(c, 9 * d, "#fffdf0"); } }
  for (let n = 0; n < 4; n++) { const u = ((t * 1.5 + n * 0.25 + 0.06) % 1); if (u > k - 0.04 || u < 0.3) continue; const [x, y] = linie(u > 0.55 ? -0.3 : (n * 2 + 1) % 4, u, t); at(c, x, y, 0.18 * Math.sin(t * 12 + n), 0.6 + u * 0.95, () => note(c, n % 2)); }
  c.restore();
}
function note(c, zwei) {
  const pf = q => { q.ellipse(0, 0, 17, 12.5, -0.4, 0, TAU); if (zwei) { q.moveTo(63, -8); q.ellipse(46, -8, 17, 12.5, -0.4, 0, TAU); } };
  const st = q => { q.moveTo(13, -4); q.lineTo(13, -58); if (zwei) { q.lineTo(59, -66); q.lineTo(59, -12); } else q.quadraticCurveTo(22, -38, 36, -34); };
  c.beginPath(); st(c); strich(c, 15, "#fff"); c.beginPath(); pf(c); strich(c, 9, "#fff"); c.beginPath(); st(c); strich(c, 8, INK); shape(c, pf, INK, null);
}

// ---------- Kleinkram ----------
function rose(c, rot, sc) {
  at(c, 0, 0, rot, sc, () => { rohr(c, q => { q.moveTo(0, 0); q.quadraticCurveTo(30, 8, 74, 0); }, 5, "#3fae4a"); form(c, q => { q.moveTo(38, 4); q.quadraticCurveTo(46, -22, 66, -18); q.quadraticCurveTo(62, 0, 38, 4); }, "#53c95c", null, 4); form(c, ell(-14, 0, 23, 21), "#ff2f4f", () => fleck(c, -14, 14, 26, 9, "#b9122f"), 4.5); c.beginPath(); c.arc(-14, 0, 12, 0.4, 4.6); c.moveTo(-8, 0); c.arc(-14, 0, 5, 0, 3.6); strich(c, 3.8, "#8c0d28"); });
}
function blatt(c, rot, sc) { at(c, 0, 0, rot, sc, () => { form(c, q => { q.moveTo(-26, -32); q.quadraticCurveTo(0, -42, 28, -30); q.quadraticCurveTo(22, 4, 30, 34); q.quadraticCurveTo(0, 26, -24, 34); q.quadraticCurveTo(-32, 0, -26, -32); }, "#fff", null, 4); c.beginPath(); for (const y of [-16, -2, 12]) { c.moveTo(-16, y); c.lineTo(17, y); } strich(c, 3, "#9aa3c6"); fleck(c, -6, 0, 5, 4, INK); fleck(c, 9, -12, 5, 4, INK); }); }
/** Notenständer, 0,0 = Fuß; b = Biegung im Wind */
function staender(c, b) {
  for (const d of [-1, 1]) rohr(c, q => { q.moveTo(0, -30); q.lineTo(d * 38, 0); }, 7, GOLDD);
  rohr(c, q => { q.moveTo(0, -8); q.quadraticCurveTo(0, -130, b * 74, -222 + b * 16); }, 10, GOLD);
  at(c, b * 74, -222 + b * 16, b * 0.55, 1, () => { form(c, q => { q.moveTo(-50, -66); q.lineTo(50, -66); q.lineTo(58, 8); q.lineTo(-58, 8); q.closePath(); }, FRACK, () => { c.fillStyle = FRACKH; c.fillRect(-60, -70, 120, 14); shape(c, K.star(0, -30, 7, 17), GOLD, null); }); form(c, box(-64, 2, 128, 13, 5), GOLD, null, 4); });
}
function glas(c, p) {
  const w = p.wind, z = w * Math.sin(p.t * 64) * 3;
  // Hocker
  for (const x of [-26, 26]) rohr(c, q => { q.moveTo(x * 0.8, -60); q.lineTo(x, 0); }, 8, GOLD); form(c, box(-42, -82, 84, 26, 11), SAMT, () => { c.fillStyle = SAMTH; c.fillRect(-50, -84, 100, 9); });
  at(c, z, -84, w * 0.14, 1.12, () => {
    rohr(c, q => { q.moveTo(-18, -2); q.lineTo(18, -2); q.moveTo(0, -2); q.lineTo(0, -40); }, 5, "#d8f4ff");
    form(c, q => { q.moveTo(-26, -108); q.quadraticCurveTo(-36, -44, 0, -40); q.quadraticCurveTo(36, -44, 26, -108); q.closePath(); }, "rgba(225,247,255,.85)", () => { fleck(c, 0, -52, 40, 28, "#ff9a2b"); c.fillStyle = "#fff"; c.fillRect(-20, -100, 6, 34); }, 4.5);
    if (w > 0.4) { c.beginPath(); c.moveTo(26, -96); c.lineTo(8, -88); c.lineTo(13, -76); c.lineTo(-8, -68); c.lineTo(0, -56); c.moveTo(8, -88); c.lineTo(-3, -98); c.moveTo(-8, -68); c.lineTo(-22, -74); strich(c, 4, INK); const u = eo((p.t - 1.14) / 0.2); for (const [a, b, r] of [[30, -118, 1], [46, -96, 2.4], [40, -132, 4]]) at(c, a + u * 34, b - u * 14, r + u * 3, 1, () => shape(c, poly([[-8, 6], [0, -10], [9, 5]]), "#e8faff", INK, 3.5)); }
  });
}

export default {
  name: "Maus singt Oper", satz: "Das Walross holt Luft für die große Arie. Singen tut dann die Maus auf seinem Kopf.",
  momente: [0.36, 0.95, 1.2],
  szene: {
    dur: K.ENDE, still: 1.2, hoch: 400, ball: true, react: { opp: "mausWeg", me: "mausWeg" }, reaktionen: { mausWeg: () => ({ feet: true, dy: 5000 }) },
    back(c, s) { // Licht auf den Rängen geht aus, damit die goldenen Linien stehen
      const k = smooth((s.t - 0.9) / 0.14) * aus(s, 0.2); if (k > 0.02) { c.save(); c.fillStyle = lin(c, -270, 470, [[0, `rgba(12,8,38,${0.5 * k})`], [0.75, `rgba(12,8,38,${0.62 * k})`], [1, "rgba(12,8,38,0)"]]); c.fillRect(-300, -400, W + 600, 870); c.restore(); }
    },
    front(c, s, a) {
      const p = lauf(s), { t, wind } = p, S = ort(s, s.i), O = ort(s, 1 - s.i);
      K.einmal(s, "auf", 0.16, () => { a.shake(10); K.staub(s, a, 250, 300, 12); });
      K.einmal(s, "ton", 1.04, () => { a.shake(20); });
      feld(c, s, () => {
        c.globalAlpha *= p.weg;
        // Bühne wächst aus dem Rasen
        const gro = mix(0.53, 1, smooth((t - 0.83) / 0.11)), maus0 = () => mausAn(c, p, () => maus(c, p));
        at(c, 250 * (1 - gro), 0, 0, gro, () => {
          K.schatten(c, 250, 350, 0.3, 6); buehneHinten(c, p); buehneVorn(c, p);
          vorhang(c, true, p.auf, 0, t); if (p.auf < 0.96) { at(c, WX, BY, 0, 1, () => walross(c, p)); maus0(); }
          vorhang(c, false, p.auf, wind, t); if (p.auf < 0.96) vorhang(c, true, p.auf, 0, t); lampen(c); if (p.auf >= 0.96) { at(c, WX, BY, 0, 1, () => walross(c, p)); maus0(); }
        }, gro * Math.max(0.01, p.da));

        // Luft holen: alles strömt ins Maul, auch die Notenblätter
        if (p.zug > 0.02) { const mx = 250 * (1 - gro) + (WX + 26) * gro, my = (BY - kopfHoch(p.luft) + 58) * gro; c.save(); c.globalAlpha *= p.zug;
          for (let i = 0; i < 6; i++) { const v = (t * 3.2 + i * 0.29) % 1, a = -0.6 + i * 0.24, R0 = mix(470, 92, v) * gro, R1 = R0 + mix(150, 70, v) * gro, kr = (i - 2.5) * 26 * gro, pt = R => [mx + Math.cos(a) * R, my + Math.sin(a) * R * 0.75], A = pt(R0), B = pt(R1); c.beginPath(); c.moveTo(...A); c.quadraticCurveTo((A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + kr * 0.5, ...B); strich(c, 14 * gro, INK); strich(c, 7 * gro, "#fff"); }
          for (let i = 0; i < 3; i++) { const v = (t * 1.9 + i * 0.36) % 1, x = mix(mx + 620 * gro, mx + 70 * gro, v), y = my + (i - 1) * 130 * (1 - v) * gro + Math.sin(v * 7 + i) * 24 * gro; at(c, x, y, v * 5 + i, mix(1.25, 0.6, v) * gro, () => blatt(c, 0, 1)); } c.restore(); }
        schall(c, p);
        const da = smooth((t - 0.1) / 0.16), lehn = smooth((t - 0.45) / 0.25) * (1 - smooth((t - 0.98) / 0.05)), f = wind, tc = team(1 - s.i);
        // Weinglas; der Westenknopf trifft es genau in der Pointe
        const GLX = 1046, GLY = -150;
        if (da > 0) at(c, GLX, 0, 0, da * 0.94, () => { K.schatten(c, 0, 52, 0.3, 4); glas(c, p); });
        // Gegner am Notenständer
        const GX = 890, ox = mix(O, GX + 66, smooth((t - 0.12) / 0.26)), fl = Math.sin(t * 24) * 0.07 * f;
        K.schatten(c, GX, 60, 0.28, 4);
        if (da > 0) at(c, GX, 0, -lehn * 0.05, da, () => staender(c, f * 0.8 - lehn * 0.1));
        if (f > 0.1) for (const i of [0, 1]) { const u = eo((t - 1.03 - i * 0.05) / 0.5), x = GX + (i ? 60 + u * 230 : -40 + u * 330), y = i ? -300 - Math.sin(u * 2.4) * 210 : -230 - u * 70 + Math.sin(u * 9) * 16; if (i) at(c, x, y, u * 5, f * 1.1, () => blatt(c, 0, 1)); }
        const hx = mix(ox, GX + 226, f), hy = mix(-62, -306, f);
        K.schatten(c, hx, 60 * (1 - f * 0.3), 0.3 * (1 - f * 0.5), 4);
        if (f > 0.05) for (const [d, gy] of [[-1, -206], [1, -170]]) { rohr(c, q => { q.moveTo(hx - 40, hy + d * 22 + fl * 200); q.quadraticCurveTo(mix(hx, GX + 40, 0.5), gy - 30 + d * 16 + fl * 80, GX + 44 - (d > 0 ? 10 : 0), gy); }, 14, tc); hand(c, GX + 42 - (d > 0 ? 10 : 0), gy, 18); }
        at(c, hx, hy, f * -1.42 + fl - lehn * 0.1, 1, () => { drawHead(c, s.gegner, 0, 0, 64, { dir: -1, mood: f > 0.3 ? "sad" : "", look: f > 0.3 ? 0 : Math.PI, t }); drawWornShoe(c, undefined, -8, 56 + f * 22, 25, -1, tc, Math.sin(t * 30) * 0.35 * f, 0); }, 1 + f * 0.14);
        // Knopf: springt vom prallen Bauch, fliegt flach übers Feld ins Glas
        if (t > 0.99 && t < 1.5) { const u = clamp((t - 0.99) / 0.17, 0, 1), n = clamp((t - 1.24) / 0.26, 0, 1), x = mix(WX + 40, GLX - 52, u) - n * 60, y = mix(-190, GLY, u) - Math.sin(u * Math.PI) * 40 + n * n * 130 - Math.sin(n * 3) * 40;
          if (u < 1 || n === 0) { c.beginPath(); for (const d of [-9, 9]) { c.moveTo(x - 24, y + d); c.lineTo(x - 78 + Math.abs(d), y + d * 1.2); } strich(c, 10, INK); strich(c, 4.5, "#fff"); }
          if (u >= 1 && n < 0.3) shape(c, K.star(GLX - 26, y, 13, 34, 7, 0.2), "#fff", INK, 4);
          at(c, x, y, t * 20, 1, () => { shape(c, ell(0, 0, 18), GOLD, INK, 5); c.beginPath(); c.arc(0, 0, 11, 0, TAU); strich(c, 2.5, GOLDD); fleck(c, -4.5, 0, 3, 3, INK); fleck(c, 4.5, 0, 3, 3, INK); }); }

        // Schütze jubelt mit der Rose hoch über dem Kopf, der Wind zupft Blätter ab
        const sx = mix(S, 646, smooth((t - 0.16) / 0.26)), kipp = -lehn * 0.06 + wind * 0.12, hoch = smooth((t - 0.6) / 0.16), jub = Math.abs(Math.sin((t - 1.04) * 15)) * 12 * wind;
        K.schatten(c, sx, 62, 0.32, 4);
        at(c, sx, -jub, kipp, 1, () => {
          const hx2 = mix(46, 26, hoch), hy2 = mix(-50, -176, hoch);
          if (hoch > 0.02) rohr(c, q => { q.moveTo(50, -58); q.quadraticCurveTo(84, -120, hx2, hy2); }, 14, s.col);
          drawHead(c, s.ch, 0, -66, 62, { dir: -1, mood: "happy", look: Math.PI, t }); drawWornShoe(c, undefined, -10, -9, 25, -1, s.col, 0, 0);
          if (hoch > 0.02) { at(c, hx2 + 4, hy2 + 14, wind * 0.22, hoch, () => { c.rotate(1.5); c.translate(-70, 0); rose(c, 0, 1.25); }); hand(c, hx2, hy2, 18); }
        });
        if (f > 0.2) for (let i = 0; i < 3; i++) { const u = ((t - 1.05) * 2.4 + i * 0.33) % 1; if (u > 0) at(c, sx + 60 + u * 230, -262 + Math.sin(u * 6 + i * 2) * 26 + u * 70, u * 8 + i, 1 - u * 0.5, () => shape(c, ell(0, 0, 13, 8), "#ff2f4f", INK, 3.5)); }
        // Ball mit Ohrenschützern steht frei daneben
        const rollt = eo(t / 0.45), bx = mix(-40, 796, rollt), by = -36 - Math.abs(Math.sin(t * 13)) * 60 * Math.max(0, 1 - t / 0.42);
        K.schatten(c, bx, 42, 0.3, 4);
        at(c, bx, by, 0, 1, () => { drawBall(c, s.skin, 0, 0, 36, t < 0.45 ? t * 9 : 0.2); const m = back((t - 0.5) / 0.14); if (m > 0.02) at(c, 0, 0, wind * 0.08, m, () => { c.beginPath(); c.arc(0, -2, 43, Math.PI * 1.06, Math.PI * 1.94); strich(c, 16, INK); strich(c, 7, "#2fb8ff"); for (const d of [-1, 1]) form(c, ell(d * 40, 2, 14, 20), "#55c9ff", () => fleck(c, d * 40 - 4, -8, 6, 6, "#c9f0ff"), 4.5); }); });
      });
    },
  },
};
