// Kaugummi-Krake: Fangarme brechen aus dem Rasen, der Krake wirft sich den Ball ins Maul, kaut ihn durch und bläst eine
// riesige Kaugummiblase mit dem Ball darin. PLOPP: Der Gegner trägt eine Kaugummi-Haube, der Ball landet auf dem Krakenkopf.
// Feld-Koordinaten wie in goalfx-neu.js, alles relativ zu s.X (Mitte des Kraken).
import { ENDE, INK, TAU, at, aus, back, blit, box, clamp, drawBall, einmal, ell, eo, feld, frei, inside, layer, mix, poly, rand, rng, shade, shape, smooth, staub, strich, welt } from "../kit.js";
import { reducedMotion } from "/js/ui/render/powerup-art.js";

const WURF = 0.24, HAPS = 0.38, PUST = 0.55, PLOPP = 0.97, GRINS = 1.2, WEG = 1.37, STILL = 1.27, REST = PLOPP + 0.46;   // REST: die Blase des Gegners platzt
const SCHWER = 4200;   // Fall der Spritzer
const HAUT = "#8a3ff0", DUNKEL = "#5f1fbd", HELL = "#bb8cff", BAUCH = "#ffd9a0", NAPF = "#ff9a4d";
const GUM = "#ff9ad6", GUMD = "#ee5fb2", GUMH = "#ffe3f4";
const BLASE = { x: 112, y: -190, r: 140 };   // Ansatz am Mund, Höhe und Größe der vollen Blase
/** 0..1 zwischen den Zeiten a und b */
const teil = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
/** Steigt ab a und fällt ab b wieder, je Flanke d lang */
const puls = (t, a, b, d) => smooth((t - a) / d) * (1 - smooth((t - b) / d));

// ---------- Fangarm ----------
/** Fangarm ab x,y: rot Richtung (0 = nach oben), bieg Biegung im Ganzen, roll Einrollen der Spitze, wip Schlängeln.
 *  Die Saugnäpfe sitzen innen, also auf der Seite, zu der er sich einrollt. Gibt den Ort der Spitze zurück. */
function arm(c, x, y, { w = 50, l = 220, rot = 0, bieg = 0, roll = 1, wip = 0, ph = 0 }) {
  const n = 22, m = Math.sign(roll) || 1, q = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, a = rot + bieg * u + roll * u ** 3 + wip * u * Math.sin(ph - u * 4);
    q.push({ x, y, nx: Math.cos(a) * m, ny: Math.sin(a) * m, w: mix(w, w * 0.32, u) / 2 }); x += Math.sin(a) * l / n; y -= Math.cos(a) * l / n;
  }
  const seite = (o, a, b) => { for (let i = a; i !== b; i += Math.sign(b - a)) c.lineTo(q[i].x + q[i].nx * q[i].w * o, q[i].y + q[i].ny * q[i].w * o); };
  const band = (o0, o1, a, b, col) => { c.beginPath(); seite(o0, a, b); seite(o1, b, a); c.closePath(); c.fillStyle = col; c.fill(); };
  const e = q[n], w0 = Math.atan2(-e.ny, -e.nx);
  c.beginPath(); seite(-1, 0, n); c.arc(e.x, e.y, e.w, w0, w0 + Math.PI, m < 0); seite(1, n, -1);
  strich(c, 11, INK); c.fillStyle = HAUT; c.fill();
  band(-0.72, -0.36, 1, n - 3, HELL); band(0.1, 1, 0, n, DUNKEL); band(0.28, 1, 0, n, BAUCH);
  // Saugnäpfe: erst alle dunkel, dann alle hell (billiger als je eine Kontur)
  const napf = [];
  for (let d = w * 0.4, weg = 0, i = 1; i < n - 1; i++) {
    weg += l / n; if (weg < d) continue;
    const p = q[i], r = Math.max(3, p.w * 0.4); d = weg + r * 2.5; napf.push([p.x + p.nx * p.w * 0.68, p.y + p.ny * p.w * 0.68, r]);
  }
  for (const [mehr, col] of [[1.5, INK], [-1.5, NAPF]]) { c.beginPath(); for (const [px, py, r] of napf) { c.moveTo(px + r + mehr, py); c.arc(px, py, r + mehr, 0, TAU); } c.fillStyle = col; c.fill(); }
  return e;
}

// ---------- Rasenloch ----------
/** Aufgebrochener Rasen, b halbe Breite, k 0..1 offen; vorn: Erdbrocken, die vor dem Kraken liegen */
function loch(c, x, b, k, vorn) {
  if (k < 0.03) return;
  at(c, x, 0, 0, k, () => blit(c, layer(`krake-loch${b}${vorn}`, -b - 45, -45, b + 45, 45, q => {
    const r = rng(b + 5);
    if (!vorn) {
      shape(q, u => { for (let i = 0; i <= 14; i++) { const w = Math.PI + i / 14 * Math.PI, z = i % 2 ? 1.24 : 1.02; u.lineTo(Math.cos(w) * (b + 8) * z, 4 + Math.sin(w) * 22 * z); } u.closePath(); }, "#3fc763", INK, 5);
      shape(q, ell(0, 4, b, 16), "#3a2230", INK, 5); return;
    }
    const n = Math.round(b / 9);
    for (let i = 0; i <= n; i++) {
      const u = i / n * 2 - 1, g = r(12, 19), px = u * (b + 6), py = 6 + Math.sqrt(1 - u * u) * 12;
      shape(q, v => { for (let j = 0; j < 6; j++) { const w = j / 6 * TAU + r(0, 0.5); v.lineTo(px + Math.cos(w) * g, py + Math.sin(w) * g * 0.8); } v.closePath(); }, i % 3 ? "#8a5a3c" : "#a87148", INK, 4);
      if (i % 2 === 0) shape(q, poly([[-17, -5], [-12, -23], [-3, -12], [4, -27], [10, -12], [18, -19], [17, -3]].map(([a, d]) => [px + a, py + d])), "#3fc763", INK, 4);
    }
  })), k);
}
/** Alles unter der Rasenlinie wegschneiden: was darüber ist, kommt aus dem Boden */
const ausBoden = (c, fn) => inside(c, q => q.rect(-1500, -1500, 4000, 1508), fn);

// ---------- Kopf ----------
const kopfForm = u => { u.moveTo(-104, 60); u.bezierCurveTo(-84, -50, -128, -120, -130, -212); u.bezierCurveTo(-132, -300, -72, -338, 0, -338); u.bezierCurveTo(72, -338, 132, -300, 130, -212); u.bezierCurveTo(128, -120, 84, -50, 104, 60); u.closePath(); };
/** Kopf ohne Gesicht, mit Stirnband in der Farbe des Torschützen; Fuß bei 0,0 */
const kopf = (c, col) => blit(c, layer("krake-kopf" + col, -140, -346, 140, 20, q => {
  shape(q, kopfForm, HAUT, null);
  inside(q, kopfForm, () => {
    shape(q, u => { u.moveTo(60, -345); u.bezierCurveTo(128, -260, 104, -150, 40, -104); u.quadraticCurveTo(-40, -70, -120, -100); u.lineTo(-120, 70); u.lineTo(150, 70); u.lineTo(150, -345); u.closePath(); }, DUNKEL, null);
    for (const [x, y, r] of [[34, -318, 15], [64, -302, 9], [-92, -150, 12], [-76, -128, 7]]) shape(q, ell(x, y, r, r * 0.75), DUNKEL, null);
    q.beginPath(); q.ellipse(0, -214, 108, 104, 0, Math.PI * 1.22, Math.PI * 1.42); strich(q, 15, HELL);
    // Stirnband
    const band = (o, h) => u => { u.moveTo(-150, -296 + o); u.quadraticCurveTo(0, -244 + o, 150, -296 + o); u.lineTo(150, -296 + o + h); u.quadraticCurveTo(0, -244 + o + h, -150, -296 + o + h); u.closePath(); };
    shape(q, band(0, 34), col, INK, 5); shape(q, band(23, 9), shade(col, -0.3), null); shape(q, band(5, 5), "#fff", null);
  });
  shape(q, kopfForm, null, INK, 7);
}));
/** Auge: bx, by Blick (-1..1), lid 0 offen bis 1 zu, col Farbe des Lids, pup Größe der Pupille */
function auge(c, x, y, r, bx, by, lid = 0, col = DUNKEL, pup = 1) {
  const e = ell(x, y, r, r * 1.1);
  shape(c, e, "#fff", null);
  inside(c, e, () => {
    const px = x + bx * r * 0.42, py = y + by * r * 0.45, g = r * pup;
    shape(c, ell(px, py, g * 0.54, g * 0.6), INK, null); shape(c, ell(px - g * 0.18, py - g * 0.24, g * 0.19), "#fff", null); shape(c, ell(px + g * 0.2, py + g * 0.22, g * 0.09), "#fff", null);
    if (lid > 0) { const h = r * 2.3 * lid; shape(c, box(x - r - 6, y - r * 1.15 - 6, r * 2 + 12, h + 6, 0), col, INK, 5); }
  });
  shape(c, e, null, INK, 5);
}
/** Zugekniffenes Auge (Zwinkern) */
const zwinker = (c, x, y, r) => { c.beginPath(); c.arc(x, y + r * 0.45, r * 0.8, Math.PI * 1.1, Math.PI * 1.9); strich(c, 11, INK); };
/** Offener Mund mit Zunge */
const mund = (c, path, x, y, b) => { shape(c, path, "#5c0f38", null); inside(c, path, () => shape(c, ell(x, y, b, b * 0.7), "#ff7a94", INK, 4)); shape(c, path, null, INK, 6); };

// ---------- Kaugummi ----------
/** Kaugummi-Haube um x,y, b halbe Breite, h Höhe darüber, tropf Längen der Nasen von rechts nach links */
function haube(c, x, y, b, h, tropf) {
  const n = tropf.length, w = 2 * b / n;
  shape(c, u => {
    u.moveTo(x - b, y); u.bezierCurveTo(x - b * 0.98, y - h * 1.3, x + b * 0.98, y - h * 1.3, x + b, y);
    tropf.forEach((l, i) => { const x0 = x + b - i * w; u.bezierCurveTo(x0, y + l, x0 - w * 0.7, y + l, x0 - w * 0.68, y + 4); u.quadraticCurveTo(x0 - w * 0.85, y - 6, x0 - w, y); });
    u.closePath();
  }, GUM, INK, 5);
  c.beginPath(); c.moveTo(x - b * 0.7, y - h * 0.3); c.quadraticCurveTo(x - b * 0.5, y - h * 0.75, x - b * 0.1, y - h * 0.8); strich(c, Math.max(4, b * 0.08), GUMH);
}
/** Blase im Umkreis r um 0,0: Haut vorgezeichnet, Kontur in gleicher Stärke; deck Dichte der Haut, innen zeichnet, was darin schwebt */
function blase(c, r, deck, innen) {
  c.save(); c.globalAlpha *= deck; shape(c, ell(0, 0, r), GUM, null); c.restore();
  innen?.();
  at(c, 0, 0, 0, r / 140, () => blit(c, layer("krake-blase", -142, -142, 142, 142, q => {
    const rund = ell(0, 0, 140);
    q.globalAlpha = 0.14; shape(q, rund, GUM, null); q.globalAlpha = 0.8;
    inside(q, rund, () => { q.fillStyle = GUMD; q.beginPath(); q.rect(-150, -150, 300, 300); q.ellipse(-14, -18, 136, 132, 0, 0, TAU); q.fill("evenodd"); });
    q.globalAlpha = 1;
    q.beginPath(); q.arc(0, 0, 112, 3.35, 4.3); strich(q, 17, "#fff"); q.beginPath(); q.arc(0, 0, 112, 4.52, 4.6); strich(q, 17, "#fff");
    q.beginPath(); q.arc(0, 0, 118, 0.3, 1.1); strich(q, 8, GUMH);
  })));
  shape(c, ell(0, 0, r), null, INK, 6);
}
/** Kaugummispritzer: dicker Tropfen, der seinen Schweif hinter sich herzieht (fliegt nach +x) */
const spritzer = c => blit(c, layer("krake-spritzer", -84, -34, 36, 34, q => {
  shape(q, u => { u.moveTo(-78, -6); u.bezierCurveTo(-56, -2, -46, -14, -30, -12); u.bezierCurveTo(-22, -10, -20, -28, 2, -28); u.bezierCurveTo(40, -28, 40, 28, 2, 28); u.bezierCurveTo(-18, 28, -20, 12, -34, 12); u.bezierCurveTo(-50, 12, -56, 4, -78, 0); u.closePath(); }, GUM, INK, 6);
  shape(q, ell(2, -13, 13, 6, 0.15), GUMH, null);
}));
/** Gelandeter Spritzer: flacher Klecks auf dem Rasen */
const klecks = c => blit(c, layer("krake-klecks", -56, -20, 56, 20, q => {
  for (const x of [-46, 47]) shape(q, ell(x, 4, 6, 4), GUM, INK, 4);
  shape(q, u => { u.moveTo(-38, 6); u.bezierCurveTo(-44, -8, -22, -4, -16, -10); u.bezierCurveTo(0, -18, 14, -14, 18, -7); u.bezierCurveTo(30, -8, 44, -4, 38, 7); u.bezierCurveTo(24, 16, -28, 16, -38, 6); u.closePath(); }, GUM, INK, 5);
  shape(q, ell(-4, -6, 10, 3), GUMH, null);
}));

/** Radius der Blase: drei Atemstöße, dann hält sie zitternd bis zum Knall */
function blasenRadius(t) {
  const p = 3 * teil(t, PUST, 0.84), stoss = Math.min(3, Math.floor(p) + eo(p % 1)) / 3, halt = teil(t, 0.84, PLOPP);
  return 14 + (BLASE.r - 14) * stoss + halt * (5 + Math.sin(t * 95) * 3);
}
const blasenMitte = r => [BLASE.x + r * 0.97, mix(-150, BLASE.y, r / BLASE.r)];

// ---------- Teile des Ablaufs ----------
/** Fischt den Ball aus dem Boden, wirft ihn hoch und liegt danach eingerollt unter der Blase */
function wurfarm(c, s, t, w, raus, schreck) {
  const holt = smooth((t - 0.16) / 0.05), schwung = smooth((t - WURF + 0.02) / 0.07), ruht = smooth((t - 0.36) / 0.14);
  const e = arm(c, 214, 24, { w: 56, l: mix(255, 175, ruht) * raus, rot: mix(mix(0.1, 0.4, holt), mix(-0.25, 0.35, ruht), schwung) - schreck * 0.2, bieg: mix(0.1, -0.2, schwung) * (1 - ruht), roll: mix(-1, mix(-4.4, -1, schreck), ruht), wip: 0.2 * ruht, ph: w * 12 });
  if (t < WURF) { s.hand = [e.x - 6, e.y - 30]; drawBall(c, s.skin, ...s.hand, 34, t * 9); }
}
/** Enden des Stirnbands, sie flattern hinter dem Kopf */
function zipfel(c, s, w) {
  for (const [y, ph] of [[-268, 0], [-256, 1.4]]) {
    const z = Math.sin(w * 14 + ph) * 12;
    shape(c, u => { u.moveTo(-112, y - 12); u.quadraticCurveTo(-150, y - 26 + z, -186, y + (ph ? 26 : -14) + z); u.lineTo(-176, y + (ph ? 50 : 14) + z); u.quadraticCurveTo(-146, y + 4 + z, -112, y + 12); u.closePath(); }, ph ? shade(s.col, -0.3) : s.col, INK, 5);
  }
}
/** Augen und Mund je nach Abschnitt: kau -1..1 Kaubewegung, kaut 0..1 dicke Backen, r Radius der Blase */
function gesicht(c, s, kau, kaut, r) {
  const t = s.t, n = t - PLOPP, blaest = t > PUST && n < 0, bang = smooth((t - 0.82) / 0.05), L = [-48, -196, 40], R = [48, -200, 43];
  c.fillStyle = "rgba(255,140,200,.6)"; for (const x of [-88, 84]) { c.beginPath(); c.ellipse(x, -146, 19, 12, 0, 0, TAU); c.fill(); }
  if (n >= 0) {
    verklebt(c, s, n, L, R);
  } else if (t < HAPS) {
    // schielt zum Ball und reißt das Maul auf
    const auf = smooth((t - 0.12) / 0.12) * (1 - smooth((t - HAPS + 0.02) / 0.03)), b = mix(26, 52, auf), h = mix(9, 47, auf);
    for (const [x, y, g] of [L, R]) auge(c, x - 26 * auf, y - 6 * auf, g, 0.95, mix(-0.6, 0.1, auf));
    mund(c, ell(38, -118 - h * 0.3, b, h), 38, -118 + h * 0.6, b * 0.7);
  } else if (!blaest) {
    // dicke Backen: der Ball wandert beim Kauen von einer in die andere
    const lid = 0.38 + Math.abs(kau) * 0.22; auge(c, ...L, kau * 0.4, 0.3, lid); auge(c, ...R, kau * 0.4, 0.3, lid);
    for (const f of [-1, 1]) { const g = (38 + f * kau * 15) * (0.4 + 0.6 * kaut), x = 18 + f * 58; shape(c, ell(x, -124, g * 1.1, g), HAUT, INK, 6); shape(c, ell(x - 8, -124 - g * 0.5, g * 0.4, g * 0.17, -0.2), HELL, null); }
    shape(c, ell(18, -126, 50, 30), HAUT, null);
    c.beginPath(); c.moveTo(-14, -120 + kau * 5); c.bezierCurveTo(2, -106, 12, -134, 24, -120); c.quadraticCurveTo(36, -108, 50, -122 - kau * 5); strich(c, 7, INK);
  } else {
    // gelangweilt beim Pusten; kurz vor dem Knall gehen die Augen auf
    const lid = 0.42 * (1 - bang), pup = 1 - 0.4 * bang; auge(c, ...L, 0.95, 0.1, lid, DUNKEL, pup); auge(c, ...R, 0.95, 0.1, lid, DUNKEL, pup);
    const p = 4 * Math.sin(r * 0.3); shape(c, u => { u.moveTo(26, -168 - p); u.quadraticCurveTo(76, -168 - p, 88, -148); u.lineTo(112, -164); u.quadraticCurveTo(122, -142, 112, -120); u.lineTo(88, -134); u.quadraticCurveTo(74, -106 + p, 22, -108 + p); }, HAUT, INK, 6);
    shape(c, ell(54, -150, 14, 6, 0.1), HELL, null);
  }
}
/** Nach dem Knall: verdutzt unter Kaugummi, schielt zum Ball auf dem Kopf, grinst und zwinkert dem Schützen zu */
function verklebt(c, s, n, L, R) {
  const t = s.t, froh = t > GRINS, auf = clamp(1 - (n - 0.05) / 0.04, 0, 1), blinzelt = puls(n, 0.14, 0.15, 0.02);
  auge(c, ...L, 0.55, froh ? 0.1 : -0.95, Math.max(auf, blinzelt), GUM, 0.85);
  if (froh) zwinker(c, ...R); else auge(c, ...R, -0.55, -0.95, Math.max(auf, blinzelt), GUM, 0.85);
  if (froh) mund(c, u => { u.moveTo(-34, -146); u.quadraticCurveTo(20, -128, 76, -150); u.quadraticCurveTo(74, -88, 22, -86); u.quadraticCurveTo(-26, -88, -34, -146); u.closePath(); }, 26, -86, 30);
  else mund(c, ell(22, -118, 19, 22), 22, -98, 14);
  const kl = back(n / 0.14), lauf = 0.35 + 0.65 * smooth(n / 0.4);
  at(c, 4, -286, 0, kl, () => haube(c, 0, 0, 112, 62, [38, 96, 26, 58, 30, 118, 44].map(l => l * lauf)));
}
/** Kaugummiblase am Mund, darin der Ball */
function blaeht(c, s, t, w) {
  const r = blasenRadius(t), [x, y] = blasenMitte(r), rb = Math.min(44, r * 0.55);
  at(c, x, y, 0, 1, () => {
    blase(c, r, 0.74, () => drawBall(c, s.skin, Math.sin(w * 7) * 8, (r - rb) * 0.2 + Math.sin(w * 9) * 6, rb, w * 4));
  });
  shape(c, ell(BLASE.x + 3, y * 0.25 - 107, 10, 19), GUMD, INK, 5);
}
/** Der Ball außerhalb der Blase: im Bogen ins Maul, nach dem Knall auf den Kopf, dort hüpft er aus */
function ballFlug(c, s, t, n) {
  if (t >= WURF && t < HAPS) { const k = teil(t, WURF, HAPS), [x, y] = s.hand; drawBall(c, s.skin, mix(x, 40, k), mix(y, -130, k) - Math.sin(k * Math.PI) * 30, mix(34, 29, k), t * 9); }
  if (n <= 0) return;
  const k = teil(n, 0, 0.17), huepf = n > 0.17 && n < 0.41 ? Math.abs(Math.sin((n - 0.17) / 0.12 * Math.PI)) * (n < 0.29 ? 20 : 9) : 0, tief = smooth((t - WEG) / 0.13) * 400;
  drawBall(c, s.skin, mix(250, 6, k) + Math.sin(n * 16) * 4 * k, mix(BLASE.y, -314, k) - Math.sin(k * Math.PI) * 24 - huepf + tief, 34, -n * 5 * (1 - 0.6 * k));
}
/** Der Knall: ein zerrissener Stern, unregelmäßig und nur kurz */
function knallstern(c, n) {
  const k = eo(n / 0.08), z = 1.15 * (1 - smooth((n - 0.05) / 0.06)); if (z <= 0) return;
  at(c, 250, BLASE.y, 0, 1, () => { for (const [f, col] of [[1, GUM], [0.72, GUMH], [0.42, "#fff"]]) { const r = rng(23); shape(c, u => { for (let i = 0; i < 26; i++) { const w = (i + r(-0.3, 0.3)) / 26 * TAU, g = (i % 2 ? r(78, 104) : r(140, 205)) * f * mix(0.6, 1, k) * z; u.lineTo(Math.cos(w) * g, Math.sin(w) * g * 0.72); } u.closePath(); }, col, f === 1 ? INK : null, 7); } });
}
/** Spritzer fliegen vom Kraken weg, ziehen anfangs Fäden und bleiben als Kleckse auf dem Rasen liegen */
function spritzerFlug(c, s, a, n) {
  const r = rng(77), weg = aus(s, 0.2), anz = a.n(13);
  for (let i = 0; i < anz; i++) {
    const w = mix(-2.2, 1.9, i / (anz - 1)) + r(-0.2, 0.2), v = r(150, 1050), g = r(0.45, 1.1), d = r(20, 120), x0 = 250 + Math.cos(w) * d, y0 = BLASE.y + Math.sin(w) * d, vx = Math.cos(w) * v, vy = Math.max(-420, Math.sin(w) * v * 0.5 - 160), boden = r(4, 28);
    const fall = (-vy + Math.sqrt(vy * vy + 2 * SCHWER * (boden - y0))) / SCHWER, z = Math.min(n, fall), x = x0 + vx * z, y = y0 + vy * z + SCHWER / 2 * z * z;
    if (n < 0.12 && i % 2) { const h = 1 - n / 0.12; c.beginPath(); c.moveTo(250 + Math.cos(w) * 40, BLASE.y + Math.sin(w) * 40); c.quadraticCurveTo(x0, y0 + 24, x, y); strich(c, 15 * h + 10, INK); strich(c, 15 * h, GUM); }
    if (n < fall) at(c, x, y, Math.atan2(vy + SCHWER * z, vx), g, () => spritzer(c));
    else { const platsch = back((n - fall) / 0.1) * weg * g; at(c, x, y, 0, platsch * 1.1, () => klecks(c)); }
  }
}

export default {
  dur: ENDE, still: STILL, hoch: 362, ball: true, react: { opp: ["krakeGummi", 0], me: ["krakeLacht", 0] },
  // Beide Reaktionen beginnen mit der Szene: k ist die Szenenzeit
  reaktionen: {
    // Gegner: schaut erschrocken zur Blase hoch, dann Kaugummi-Haube und eine kleine Restblase vor der Nase
    krakeGummi: (p, r, k) => {
      const t = reducedMotion() ? STILL : k, n = t - PLOPP, zu = p.i ? 1 : -1, x = p.x + p.dir * r * 0.14;
      if (t < 0.6) return {};
      if (n < 0) return {
        mood: "sad", rot: -zu * 0.16 * smooth((t - 0.6) / 0.12), dx: Math.sin(t * 60) * 2 * teil(t, 0.8, 0.86),
        face: c => { for (const f of [-1, 1]) { shape(c, ell(x + f * r * 0.29, p.y - r * 0.06, r * 0.27, r * 0.3), "#fff", INK, 3); shape(c, ell(x + f * r * 0.29 + zu * r * 0.08, p.y - r * 0.22, r * 0.1), INK, null); } shape(c, ell(x, p.y + r * 0.5, r * 0.14, r * 0.18), "#5c0f38", INK, 3); },
      };
      const auf = back(n / 0.16), lauf = 0.45 + 0.55 * smooth(n / 0.35), rest = eo(teil(n, 0.12, 0.3)), peng = teil(t, REST, REST + 0.1);
      return {
        mood: "sad",
        front: c => {
          c.lineJoin = c.lineCap = "round";
          at(c, p.x, p.y - r * 0.5, 0, 1.3 - 0.3 * auf, () => haube(c, 0, 0, r * 1.08, r * 0.78, [0.5, 1.15, 0.35, 0.8, 1.3].map(l => l * r * lauf)), auf);
          if (rest > 0 && peng < 1) at(c, x + p.dir * r * 0.5 * rest, p.y + r * 0.42, 0, rest * r * 0.56 / 50, () => {
            if (!peng) { blase(c, 50, 0.95); return; }
            c.beginPath(); for (let i = 0; i < 8; i++) { const w = i / 8 * TAU + 0.2, a = 30 + 40 * peng; c.moveTo(Math.cos(w) * a, Math.sin(w) * a); c.lineTo(Math.cos(w) * (a + 24), Math.sin(w) * (a + 24)); } strich(c, 18 * (1 - peng) + 7, INK); strich(c, 18 * (1 - peng), GUM);
          });
        },
      };
    },
    // Schütze: lacht und hüpft vor Freude
    krakeLacht: (p, r, k) => ({ mood: "happy", feet: true, dy: reducedMotion() || k < PLOPP ? 0 : -Math.abs(Math.sin((k - PLOPP) * 11)) * r * 0.4 * (1 - teil(k, 1.3, 1.55)) }),
  },
  start(s, a) { s.X = frei(s, [235, 290, 345], 110); s.hand = [200, -250]; a.shake(16); },
  back(c, s, a) {
    const t = s.t, n = t - PLOPP, w = a.calm ? 0 : t, tief = smooth((t - WEG) / 0.13);
    const auf = back((t - 0.06) / 0.26), kaut = puls(t, HAPS + 0.02, PUST - 0.04, 0.03), kau = kaut * Math.sin((t - HAPS) * 44), r = blasenRadius(t);
    const schreck = puls(t, PLOPP, PLOPP + 0.16, 0.06), knall = smooth(n / 0.07), wippe = a.calm ? 0 : Math.sin(t * 20) * 0.02;
    einmal(s, "auf", 0.04, () => {
      staub(s, a, s.X, 230, 18);
      for (let i = 0; i < a.n(22); i++) a.P({ type: "rock", ...welt(s, s.X + rand(-240, 240), -4), vx: rand(-420, 420), vy: rand(-800, -300), life: rand(0.5, 0.9), size: rand(8, 15), col: i % 2 ? "#8a5a3c" : "#3fc763", g: 1800, rot: rand(0, TAU), vr: rand(-10, 10) });
    });
    einmal(s, "plopp", PLOPP, () => {
      a.shake(26);
      for (let i = 0; i < a.n(30); i++) { const w = rand(0, TAU), v = rand(200, 860); a.P({ type: "dot", ...welt(s, s.X + 250 + Math.cos(w) * 100, BLASE.y + Math.sin(w) * 100), vx: Math.cos(w) * v, vy: Math.sin(w) * v - 160, g: 1100, life: rand(0.35, 0.65), size: rand(6, 17), col: i % 3 ? GUM : GUMH }); }
    });
    /** Wie weit ein Fangarm draußen ist, wenn er bei t0 hervorschießt */
    const raus = t0 => back((t - t0) / 0.2) * (1 - tief);
    feld(c, s, () => {
      c.translate(s.X, 0);
      const zu = 1 - smooth((t - 1.52) / 0.08), auf0 = eo(t / 0.12), seiten = auf0 * (1 - smooth((t - WEG - 0.04) / 0.12));
      loch(c, -222, 40, seiten, false); loch(c, 214, 40, seiten, false); loch(c, 0, 132, auf0 * zu, false);
      ausBoden(c, () => {
        const links = raus(0), wurf = raus(0.02), hoch = raus(0.1);
        // Fangarme an den Seiten, jeder aus seinem eigenen Loch
        if (links > 0.05) arm(c, -222, 24, { w: 58, l: 300 * links, rot: -0.1 + schreck * -0.15, bieg: 0.35, roll: mix(-4.6, -1.2, schreck), wip: 0.25, ph: w * 13 });
        if (hoch > 0.05) arm(c, -70, 10, { w: 54, l: 250 * hoch, rot: -0.75, bieg: 0.2, roll: mix(-3.6, -1, schreck), wip: 0.3, ph: w * 11 + 2 });
        if (wurf > 0.05) wurfarm(c, s, t, w, wurf, schreck);
        // Zwei Fangarme wachsen seitlich aus dem Körper, zwei kommen vor ihm aus dem Loch
        const rest = raus(0.2), b = kau * 0.1, locker = 1 - schreck * 0.6;
        const paar = (x, y, l, rot, bieg, roll, ph) => { if (rest > 0.05) for (const f of [-1, 1]) arm(c, f * x, y, { w: 52, l: l * rest, rot: f * (rot + b), bieg: f * bieg, roll: -f * roll * locker, wip: 0.16, ph: w * 12 + ph + f }); };
        paar(52, -62, 235, 1.62, 0.3, 4.4, 0);
        // Kopf
        c.save(); c.translate(0, (1 - auf) * 360 + tief * 400);
        const q = kau * 0.05 + knall * 0.125 - puls(t, PLOPP, PLOPP + 0.03, 0.04) * 0.05 + puls(t, HAPS, HAPS + 0.01, 0.04) * 0.08;
        c.scale(1 + q * 0.6, 1 - q); c.rotate(wippe + knall * -0.03);
        zipfel(c, s, w); kopf(c, s.col); gesicht(c, s, kau, kaut, r);
        c.restore();
        ballFlug(c, s, t, n);
        if (t > PUST && n < 0) blaeht(c, s, t, w);
        if (n > 0) knallstern(c, n);
        paar(44, 26, 150, 0.95, 0.5, 3.8, 2);
      });
      if (n > 0) spritzerFlug(c, s, a, a.calm ? 9 : n);
      // Zum Abschied winkt ein Fangarm aus dem Loch
      const wink = back((t - WEG - 0.06) / 0.08) * (1 - smooth((t - 1.53) / 0.06));
      if (wink > 0.05) ausBoden(c, () => arm(c, 0, 24, { w: 60, l: 235 * wink, rot: Math.sin((t - WEG) * 42) * 0.32, bieg: 0.2, roll: -2.4, wip: 0.2, ph: w * 20 }));
      loch(c, -222, 40, seiten, true); loch(c, 214, 40, seiten, true); loch(c, 0, 132, auf0 * zu, true);
    });
  },
  ton({ osc, noise }) {
    // Rasen bricht auf, Fangarme schnalzen hervor
    noise(0.35, 0.34, "lowpass", 280, 1, 0.02, 110); for (let k = 0; k < 3; k++) osc("sine", 180 + k * 70, 420 + k * 90, 0.07, 0.12, 0.04 + k * 0.05);
    // Wurf, Haps, zweimal schmatzen
    osc("triangle", 300, 700, 0.12, 0.08, WURF); osc("sine", 420, 130, 0.12, 0.26, HAPS); for (let k = 0; k < 2; k++) { noise(0.06, 0.24, "bandpass", 800 - k * 150, 4, HAPS + 0.05 + k * 0.07, 380); osc("sine", 190, 120, 0.05, 0.12, HAPS + 0.05 + k * 0.07); }
    // drei Atemstöße, jeder höher, dann quietscht die Blase
    for (let k = 0; k < 3; k++) { osc("triangle", 180 + k * 120, 330 + k * 170, 0.09, 0.14, PUST + k * 0.097); noise(0.08, 0.07, "highpass", 2400, 1, PUST + k * 0.097); }
    osc("sine", 1250, 1700, 0.13, 0.05, 0.84); osc("sine", 1290, 1780, 0.13, 0.04, 0.84);
    // PLOPP, Klatscher auf dem Gegner, Ball hüpft auf dem Kopf
    osc("sine", 1300, 90, 0.12, 0.45, PLOPP); noise(0.1, 0.42, "bandpass", 1500, 1, PLOPP, 400); noise(0.09, 0.2, "lowpass", 900, 2, PLOPP + 0.09, 250);
    osc("sine", 300, 150, 0.1, 0.18, PLOPP + 0.17); osc("sine", 340, 180, 0.08, 0.12, PLOPP + 0.29);
    // Zwinkern, die Restblase des Gegners platzt, der Krake taucht ab
    osc("triangle", 880, 1320, 0.09, 0.1, GRINS); osc("sine", 1500, 500, 0.05, 0.16, REST); noise(0.2, 0.18, "lowpass", 500, 1, WEG, 120); osc("sine", 420, 110, 0.17, 0.12, WEG);
  },
};
