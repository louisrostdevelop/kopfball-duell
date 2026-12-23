// Tortenkatapult: der Schütze springt auf den roten Knopf, das Kochlöffel-Katapult schleudert die Hochzeitstorte über den Gegner, und PLATSCH: er steckt darin.
// Die Kirsche hüpft ihm auf den Kopf, er schleckt sich den Sahnebart ab, hüpft heraus beißt einmal ab und saugt den Rest im Ganzen ein, bis die Backen fast platzen. Schluck, Rülps, und schon ist er wieder klein!
import { charById } from "/js/content/config.js";
import { drawWornShoe } from "/js/ui/render/art.js";
import { linX } from "/js/ui/render/layers.js";
import { reducedMotion } from "/js/ui/render/powerup-art.js";
import { GOAL_W, INK, L, TAU, W, at, back, blit, box, clamp, drawHead, einmal, ell, eo, feld, glow, inside, layer, mix, poly, rng, rohr, shade, shape, smooth, strich } from "/skizzen/h.js";

const AB = 0.32, LOS = 0.37, OBEN = 0.5, FALL = 0.57, PL = 0.64, HOPS = 0.8, PLOPP = 0.92;   // Abschuss, Torte verlässt den Löffel, steht über ihm, Sturz, Platsch, Kirsche unten und oben
const LECK = 0.93, BISS = 1.13, SAUG = 1.2, SATT = 1.27, SCHLUCK = 1.45, HEIM = 1.46, ENDE = 1.54;   // Zunge, Happs, Rest wird eingesaugt, volle Backen, Schluck, Rückweg, echte Köpfe
const ROSA = "#ff86bd", CREME = "#fff0cc", MINT = "#aef0db", SCHOKO = "#7a3d22", TEIG = "#ffcf6b", ZUNGE = "#ff6f91", MUND = "#8c1f3a", HOLZ = "#d08a48", HOLZ2 = "#9a5a2a", GELB = "#ffe14d", SCHATTEN = "#bcc8f0", FALTE = "#c3cef5", TIEF = "#8c9fdc";
const KG = 0.8, ARM = 158 * KG, KOPF = 0.8, KY = -182, RAUS = 0.12, KNOPF = 140;   // Katapult: Größe, Armlänge; Kopf in der Torte: Größe, Höhe, Auftauchen nach dem Platsch; Knopf vor dem Wagen

// ---------- Zuckerbäckerei ----------
const kreise = l => c => { for (const [x, y, r] of l) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } };
/** Sahne: Kreise mit gemeinsamer Kontur, unten kühler Schatten */
const sahne = (c, l, lw = L, col = "#fff", dunkel = SCHATTEN) => { c.beginPath(); kreise(l)(c); strich(c, lw * 2, INK); c.fillStyle = dunkel; c.fill(); inside(c, kreise(l), () => { c.fillStyle = col; c.beginPath(); kreise(l.map(([x, y, r]) => [x - r * 0.14, y - r * 0.27, r]))(c); c.fill(); }); };
/** Ein Stockwerk: Oberkante y, halbe Breite w; rund durch Seitenschatten und gewölbte Unterkante, Guss in Nasen, Girlande, unten Sahnetupfen */
function stock(c, y, w, h, teig, guss, seed) {
  const e = w * 0.13, r = rng(seed), leib = q => { q.moveTo(-w, y); q.lineTo(-w, y + h); q.ellipse(0, y + h, w, e, 0, Math.PI, 0, true); q.lineTo(w, y); q.closePath(); };
  const n = Math.round(w / 15), st = 2 * w / n, nasen = []; for (let i = 0; i < n; i++) nasen.push(y + e * 0.9 * Math.sin((i + 0.5) / n * Math.PI) + (i % 2 ? r(9, 15) : r(20, h * 0.42)));
  const decke = q => { q.moveTo(-w - 3, y); nasen.forEach((u, i) => { const x = -w + i * st; q.lineTo(x, u - 8); q.quadraticCurveTo(x + st / 2, u + 12, x + st, u - 8); }); q.lineTo(w + 3, y); q.ellipse(0, y, w + 3, e, 0, 0, Math.PI, true); q.closePath(); };
  shape(c, leib, teig, INK, L + 1);
  inside(c, leib, () => {
    at(c, 0, 11, 0, 1, () => shape(c, decke, "rgba(150,60,40,.22)", null));
    const m = Math.round(w / 25), b = 2 * w / m, bogen = q => { for (let i = 0; i < m; i++) { const x = -w + i * b, u = y + h * 0.6 + e * Math.sin((i + 0.5) / m * Math.PI) * 0.8; q.moveTo(x, u - 6); q.quadraticCurveTo(x + b / 2, u + 18, x + b, u - 6); } };
    c.beginPath(); bogen(c); strich(c, 9, shade(teig, -0.2)); c.beginPath(); bogen(c); strich(c, 5, "#fff");
    c.fillStyle = linX(c, -w, w, [[0, "rgba(150,70,60,.12)"], [0.1, "rgba(255,255,255,.55)"], [0.24, "rgba(255,255,255,0)"], [0.45, "rgba(170,70,60,0)"], [1, "rgba(150,50,80,.42)"]]); c.fillRect(-w, y, 2 * w, h + e);
  });
  shape(c, decke, guss, INK, L); inside(c, decke, () => { c.fillStyle = linX(c, 0, w, [[0, "rgba(90,20,110,0)"], [1, "rgba(90,20,110,.35)"]]); c.fillRect(0, y - e, w + 4, h + e); });
  shape(c, ell(0, y, w - 6, e - 4), shade(guss, 0.22), null);
  for (let i = 0; i < w / 7; i++) at(c, r(-w * 0.86, w * 0.86), y + e * 0.4 + r(0, 12), r(0, 3), 1, () => { c.fillStyle = [GELB, "#35d6ff", "#fff", "#7ff0a0"][i % 4]; c.fillRect(-6, -2.5, 12, 5); });
  for (let i = 0, m = Math.round(w / 13.5); i < m; i++) { const u = (i + 0.5) / m * 2 - 1, yy = y + h + e * Math.sqrt(1 - u * u); sahne(c, [[u * w, yy, 13], [u * w, yy - 10, 8]], 4); }
}
const kirsche = (c, x, y, rot = 0) => at(c, x, y, rot, 1, () => blit(c, layer("tk-kirsche", -36, -64, 40, 34, k => {
  const stiel = q => { q.moveTo(2, -18); q.quadraticCurveTo(6, -44, 22, -50); };
  k.beginPath(); stiel(k); strich(k, 11, INK); strich(k, 5, "#4fae3a"); shape(k, ell(0, 0, 27, 25), "#ff3048", INK, L); k.beginPath(); k.arc(-2, 0, 16, 3.4, 4.5); strich(k, 6, "#ffc3cb");
})));
/** Dreistöckig, Boden bei 0, mit Kirsche 300 hoch; weißer Rand, damit sie sich vom Blitzbild abhebt */
const torte = c => blit(c, layer("tk-torte", -190, -345, 190, 40, k => {
  k.beginPath(); poly([[-152, 6], [-152, -94], [-106, -96], [-106, -170], [-64, -172], [-64, -234], [-24, -250], [-22, -296], [22, -296], [24, -250], [64, -234], [64, -172], [106, -170], [106, -96], [152, -94], [152, 6]])(k); strich(k, 34, "#fff");
  stock(k, -92, 150, 82, CREME, ROSA, 7); stock(k, -168, 104, 74, MINT, SCHOKO, 21); stock(k, -232, 62, 62, CREME, ROSA, 5);
  sahne(k, [[-14, -242, 15], [14, -242, 15], [0, -252, 15]], 4); kirsche(k, 0, -276);
}));
/** Der Rest nach dem Platsch, gestaucht mit Sahnekragen; angebissen fehlen rechts drei große Zahnbögen, die Schnittfläche zeigt Teig, Creme, Teig, Schoko, Teig */
const rest = (c, biss) => blit(c, layer("tk-rest" + biss, -190, -160, 190, 34, k => {
  at(k, 0, 0, 0, 1.05, () => stock(k, -92, 150, 82, CREME, ROSA, 7), 0.74);
  at(k, 0, -66, 0, 1.08, () => stock(k, -76, 104, 74, MINT, SCHOKO, 21), 0.72);
  sahne(k, [[-112, -112, 16], [-90, -104, 20], [-60, -98, 17], [-32, -95, 19], [0, -94, 16], [30, -95, 20], [62, -98, 17], [90, -104, 19], [112, -113, 15], [-32, -78, 12], [62, -82, 11]]);
  stueck(k, -128, -72, -0.3, ROSA, 1.15); if (!biss) { stueck(k, 131, -74, 0.4, SCHOKO, 1.15); return; }
  const weg = dx => q => { for (const y of [-124, -60, 4]) { q.moveTo(134 + dx, y); q.arc(98 + dx, y, 37, 0, TAU); } q.rect(98 + dx, -170, 200, 220); };
  k.globalCompositeOperation = "source-atop";
  k.beginPath(); weg(-34)(k); strich(k, L * 2, INK);
  inside(k, weg(-34), () => { for (const [y, col] of [[-170, "#fff"], [-98, TEIG], [-70, ROSA], [-56, TEIG], [-28, SCHOKO], [-14, TEIG]]) { k.fillStyle = col; k.fillRect(0, y, 200, 210); } k.fillStyle = "rgba(150,70,30,.28)"; k.beginPath(); weg(-9)(k); k.fill(); });
  k.beginPath(); weg(0)(k); strich(k, L * 2 + 1, INK); k.globalCompositeOperation = "destination-out"; k.beginPath(); weg(0)(k); k.fill();
}));
const stueck = (c, x, y, w, col, g = 1) => at(c, x, y, w, g, () => { shape(c, poly([[-23, 14], [24, 13], [18, -16], [-19, -14]]), TEIG, INK, L); shape(c, poly([[-22, -4], [21, -6], [18, -18], [-19, -16]]), col, INK, 4); });
/** Dicke Sahnewurst mit Schatten darunter */
const wulst = (c, path, w) => { for (const [dy, b, col] of [[8, w + 6, TIEF], [2, w, FALTE], [-5, w * 0.66, "#fff"]]) { c.save(); c.translate(0, dy); c.beginPath(); path(c); c.restore(); strich(c, b, col); } };
/** Platsch: am Boden breit und flach, nach oben ungleich lange Spritzer; Fuß bei 0,0 */
const klatsch = c => blit(c, layer("tk-klatsch", -330, -372, 330, 40, k => {
  const arm = (x, y, u, v, r) => Array.from({ length: 9 }, (_, i) => { const w = i / 8; return [mix(x, u, w), mix(y, v, w) - 14 * Math.sin(w * Math.PI), r * (w < 0.8 ? 1.9 - 1.5 * w : mix(0.7, 1.15, (w - 0.8) / 0.2))]; });
  const tropfen = (x, y, u, g, col) => at(k, x, y, u, g, () => shape(k, q => { q.moveTo(-34, 0); q.quadraticCurveTo(-6, -13, 7, -12); q.arc(7, 0, 12, -1.6, 1.6); q.quadraticCurveTo(-6, 13, -34, 0); }, col, INK, L));
  sahne(k, [...arm(-70, -150, -168, -258, 30), ...arm(80, -140, 206, -212, 30), ...arm(20, -190, 52, -272, 26), [-196, -84, 34], [-160, -120, 40], [206, -78, 32], [-240, -14, 24], [244, -14, 26]], 6, ROSA, "#d9559a");
  stueck(k, -226, -196, -0.6, SCHOKO, 1.7); stueck(k, 176, -262, 0.7, ROSA, 1.5); stueck(k, 274, -98, 1.1, "#5fd6b4", 1.3);
  sahne(k, [[0, -150, 108], [0, -56, 70], [-84, -92, 80], [86, -90, 82], [-152, -44, 46], [156, -42, 48], [-206, -18, 28], [208, -18, 26], [-104, -14, 30], [-40, -12, 34], [30, -12, 32], [104, -14, 30],
    ...arm(-56, -190, -84, -306, 30), ...arm(-110, -130, -250, -212, 27), ...arm(66, -190, 112, -262, 30), ...arm(120, -110, 268, -148, 25), ...arm(-170, -50, -290, -40, 17), ...arm(176, -40, 292, -28, 18)], 6, "#fff", TIEF);
  wulst(k, q => { q.moveTo(-150, -40); q.bezierCurveTo(-100, 4, 70, 8, 148, -42); }, 34); wulst(k, q => { q.moveTo(-92, -200); q.quadraticCurveTo(-62, -238, -14, -238); }, 24);
  tropfen(-150, -308, -2.1, 1, "#fff"); tropfen(-296, -262, -2.6, 0.9, ROSA); tropfen(306, -206, -0.4, 1, "#fff");
  const r = rng(12); for (let i = 0; i < 14; i++) { const u = i / 14 * TAU; at(k, Math.cos(u) * r(84, 112), -112 + Math.sin(u) * r(62, 82), r(0, 3), 1, () => shape(k, box(-10, -4.5, 20, 9, 4.5), [GELB, "#35d6ff", ROSA, "#5fd6b4"][i % 4], null)); }
}));
/** Krümel, Sahne und Streusel auf festen Wurfbahnen, k = Zeit seit dem Platsch oder Happs, wucht = Wurfweite; ein Teil bleibt verstreut liegen */
function kruemel(c, x, y0, k, n, al, wucht, seed) {
  if (k < 0) return;
  const r = rng(seed), art = i => layer("tk-kr" + i, -30, -26, 30, 26, q => (i > 3 ? shape(q, box(-13, -5, 26, 10, 5), [GELB, ROSA][i - 4], INK, 4) : i > 1 ? stueck(q, 0, 0, 0, [ROSA, "#5fd6b4"][i - 2], 0.8) : sahne(q, i ? [[0, 0, 11]] : [[-4, 2, 13], [11, 5, 8]], 4)));
  for (let i = 0; i < n; i++) {
    const f = i % 2 ? 1 : -1, vx = f * r(120, 900) * wucht, vy = r(-760, -200) * wucht, h = y0 * r(0.5, 1.2), boden = r(-8, 40), dreh = r(-0.5, 0.5), g = r(0.45, 1.1), bleibt = r() < 0.55, da = (-vy + Math.sqrt(vy * vy + 7600 * (boden - h))) / 3800, m = Math.min(k, da);
    if (k > da && !bleibt) continue;
    at(c, x + f * (30 + 50 * wucht) + vx * m, h + vy * m + 1900 * m * m, dreh + (m - da) * 9 * f, g * al, () => blit(c, art(i % 6)), g * al * (k < da ? 1 : 0.75));
  }
}
/** Comicwölkchen, das aufquillt, steigt und zergeht; k läuft von 0 bis 1 */
const puff = (c, x, y, g, k) => { const m = g * eo(k * 4) * (1 - smooth((k - 0.45) / 0.55)); if (k > 0 && m > 0.04) at(c, x, y - 34 * eo(k), k * 0.5, m, () => blit(c, layer("tk-puff", -56, -44, 56, 40, q => sahne(q, [[-26, 8, 18], [26, 8, 17], [-9, -8, 23], [15, -5, 19], [2, 12, 18]], 4)))); };
const puffs = (c, x, breite, k, g = 1) => { for (const [u, v, m] of [[-1, 0.7, 0.8], [-0.62, 1, 1.05], [0.6, 0.95, 1], [1, 0.72, 0.75]]) puff(c, x + u * breite * (0.6 + 0.6 * eo(k * v)), -10, m * g, k * v); };

// ---------- Gesicht: Radius r, Mitte 0,0, d Blickrichtung ----------
const glubsch = (c, d, r, wx, wy, gr = 1) => { for (const f of [-1, 1]) { const x = d * r * 0.14 + f * r * 0.27; shape(c, ell(x, -r * 0.04, r * 0.25 * gr, r * 0.29 * gr), "#fff", INK, r * 0.08); c.fillStyle = INK; c.beginPath(); c.arc(x + wx * r * 0.11, -r * 0.04 + wy * r * 0.14, r * 0.115, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x + wx * r * 0.11 + r * 0.04, -r * 0.09 + wy * r * 0.14, r * 0.04, 0, TAU); c.fill(); } };
/** Sahnetuff auf dem Scheitel (0,0) */
const tuff = c => blit(c, layer("tk-tuff", -90, -70, 90, 40, k => { sahne(k, [[-46, 4, 21], [-16, 9, 23], [18, 9, 23], [48, 4, 20], [-26, -14, 22], [22, -14, 22], [0, -26, 23]]); k.beginPath(); k.moveTo(-34, -10); k.quadraticCurveTo(0, 8, 34, -12); strich(k, 5, FALTE); }));
/** Wunderkerze: Fuß bei 0,0; Strahlen drehen ruhig, Funken rieseln, nichts blitzt */
function kerze(c, t, k) {
  rohr(c, q => { q.moveTo(0, 0); q.lineTo(0, -62); }, 7, "#aab4cc"); if (k <= 0.02) return;
  at(c, 0, -66, t * 1.6, k, () => {
    glow(c, 0, 0, 120, "255,205,70", 0.9); c.beginPath(); for (let i = 0; i < 12; i++) { const u = i / 12 * TAU, r = (i % 2 ? 34 : 50) + 7 * Math.sin(i * 2.4 + t * 12); c.moveTo(Math.cos(u) * 13, Math.sin(u) * 13); c.lineTo(Math.cos(u) * r, Math.sin(u) * r); }
    strich(c, 14, INK); strich(c, 7, "#ffd23c"); shape(c, ell(0, 0, 16), "#fff8cf", null);
    for (let i = 0; i < 7; i++) { const w = (t * 1.7 + i * 0.37) % 1, u = i * 2.4; shape(c, ell(Math.cos(u) * (46 + 34 * w), Math.sin(u) * (46 + 34 * w), 6 * (1 - w)), i % 2 ? "#fff3a8" : "#ffb52e", null); }
  });
}
/** Gezwirbelter Sahneschnurrbart: nur über dem Mund, das Gesicht bleibt frei */
const bart = c => blit(c, layer("tk-bart", -100, -50, 100, 30, k => {
  const l = [[0, -5, 9]]; for (const f of [-1, 1]) for (const [x, y, r] of [[13, -2, 13], [28, 3, 13], [43, 4, 11], [57, 0, 9], [68, -9, 7.5], [74, -20, 6.5], [71, -31, 5.5], [62, -34, 4.5]]) l.push([x * f, y, r]); sahne(k, l, 6, "#fff", TIEF);
}));
/** Hamsterbacken: zwei pralle Kugeln auf Mundhöhe, dazwischen ein gepresstes Mündchen; g = Füllung, mund = false beim Aufreißen */
function backen(c, s, d, g, w, mund) {
  const haut = charById(s.gegner).skin;
  if (mund) shape(c, ell(d * 12, 50, 36, 25), haut, null);
  for (const f of [-1, 1]) {
    const x = d * 8 + f * (46 + 34 * g), y = 38 + Math.sin(w + f * 1.2) * 4, r = 24 + 27 * g, licht = c.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r * 1.05);
    licht.addColorStop(0, shade(haut, 0.32)); licht.addColorStop(0.55, haut); licht.addColorStop(1, shade(haut, -0.3));
    shape(c, ell(x, y, r, r), licht, null); c.beginPath(); c.arc(x, y, r, f > 0 ? -1.75 : Math.PI - 2.3, f > 0 ? 2.3 : Math.PI + 1.75); strich(c, 8, INK);
    c.save(); c.globalAlpha *= 0.45; shape(c, ell(x + f * r * 0.1, y + r * 0.2, r * 0.42, r * 0.3), "#ff6a80", null); c.restore();
    at(c, x - r * 0.3, y - r * 0.5, -0.5, 1, () => shape(c, ell(0, 0, r * 0.26, r * 0.13), "rgba(255,255,255,.85)", null));
  }
  if (mund) { c.beginPath(); c.moveTo(d * 10 - 16, 46); c.quadraticCurveTo(d * 10 - 8, 62, d * 10, 50); c.quadraticCurveTo(d * 10 + 8, 62, d * 10 + 16, 46); strich(c, 8, INK); }
}

/** Weit aufgerissener Mund, auf = 0..1 */
const maul = (c, x, y, auf) => { const m = ell(x, y, 26 + 20 * auf, 6 + 36 * auf); shape(c, m, MUND, null); inside(c, m, () => { shape(c, ell(x, y + 38 * auf, 30, 22), ZUNGE, null); c.fillStyle = "#fff"; c.fillRect(x - 50, y - 6 - 36 * auf, 100, 17 * auf); }); c.beginPath(); m(c); strich(c, 7, INK); };

// ---------- Ablauf ----------
const STREIFEN = [[-52, "#fff"], [-16, ROSA], [20, "#fff"], [54, MINT]];   // Flugspur: Abstand zur Mitte, Farbe
const feldX = (s, p) => (p - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.ende;
const winkel = t => (t < AB ? Math.PI + 0.34 - 0.42 * smooth((t - 0.12) / 0.17) : mix(Math.PI - 0.08, Math.PI * 1.5 + 0.42, back((t - AB) / 0.14)) + Math.sin((t - AB) * 38) * 0.2 * Math.exp(-(t - AB) * 6));
/** Feld-x aus start() bei laufender Kamerafahrt: so bleibt es über dem echten Spieler */
const steht = (s, x) => x * s.ende / s.gr;
/** Ort des Katapults, hält auch bei laufender Kamera Abstand zum Gegner, rollt im Blitz herein; s.v = Wurfrichtung */
const stand = s => (s.ruhig ? s.K : steht(s, s.o) + s.K - s.o), fahrt = (s, t) => stand(s) - (s.ruhig ? 0 : s.v * 260 * (1 - eo(t / 0.14)));
/** Ort der Kirsche neben der Torte: abgeplatzt, einmal am Boden aufgehüpft, dann auf den Kopf */
const kirschOrt = t => { const u = clamp((t - PL) / (HOPS - PL), 0, 1), v = clamp((t - HOPS) / (PLOPP - HOPS), 0, 1), oben = KY - 142 * KOPF; return u < 1 ? [205 * Math.sqrt(u), mix(-260, -24, u) - 520 * u * (1 - u)] : [205 * (1 - v), mix(-24, oben, v) - 330 * v * (1 - v)]; };
/** Kopf beim Verputzen, Zeit -> [Abstand zur Tortenmitte, y, Neigung, Mund auf]: hüpft neben die Torte, happs, saugt den Rest ein */
const FRESSEN = [[1.03, 0, KY, 0, 0], [1.065, 150, -248, 0.15, 0.4], [1.1, 246, -104, 0.12, 1], [BISS, 188, -96, -0.22, 0.1], [SAUG, 236, -102, 0.1, 1], [SATT - 0.02, 218, -96, -0.05, 1], [SATT + 0.02, 212, -84, 0, 0]];
const fressen = t => { const i = FRESSEN.findIndex(f => f[0] > t); if (i < 0) return FRESSEN.at(-1).slice(1); if (!i) return FRESSEN[0].slice(1); const a = FRESSEN[i - 1], b = FRESSEN[i], k = smooth((t - a[0]) / (b[0] - a[0])); return a.slice(1).map((v, j) => mix(v, b[j + 1], k)); };

export const react = {
  // Gegner: reißt vor dem Treffer Augen und Mund auf, der Schatten der Torte legt sich auf ihn; steckt dann in der Torte und kommt mit Tuff und Kirsche zurück
  tortenziel: (p, r, k) => {
    const d = p.i ? 1 : -1, w = smooth((k - 0.2) / 0.1);
    if (reducedMotion() || (k >= PL && k < ENDE)) return { dy: 4000, feet: true };
    if (k >= ENDE) return { dir: d, mood: "happy", face: c => at(c, p.x, p.y - r * 0.88, 0, r / 100, () => { tuff(c); kirsche(c, 4, -54); }) };
    return {
      dir: d, mood: "sad", rot: -d * 0.16 * w, dy: 7 * smooth((k - FALL) / 0.05),
      face: c => { if (w > 0.02) at(c, p.x, p.y, 0, 1, () => { const nah = smooth((k - 0.46) / 0.16); shape(c, ell(0, 0, r * 0.94), `rgba(20,16,70,${0.18 * nah})`, null); glubsch(c, d, r, d * 0.6 * (1 - smooth((k - 0.4) / 0.1)), -0.9, 0.8 + 0.35 * w); shape(c, ell(d * r * 0.14, r * 0.56, r * 0.2 * w, r * 0.25 * w), MUND, INK, r * 0.06); shape(c, ell(d * r * 0.14, r * 0.69, r * 0.12 * w, r * 0.09 * w), ZUNGE, null); }); },
    };
  },
  // Schütze: bis zum Schluss spielt ihn die Szene, danach steht er mit seinem Sahneklecks wieder da
  tortenmeister: (p, r, k) => (reducedMotion() || k >= ENDE ? { mood: "happy", face: c => at(c, p.x - r * 0.1, p.y - r * 0.98, -0.1, r / 100 * 0.72, () => tuff(c)) } : { dy: 4000, feet: true }),
};

/** Der Schütze: läuft zum Knopf, springt darauf, hüpft vor dem Platsch aus dem Weg und lacht mit */
function schuetze(c, s) {
  const t = s.t, o = steht(s, s.o), heim = steht(s, s.m), da = steht(s, s.S), knopf = stand(s) + s.v * KNOPF, wege = [[0, 0.15, heim, knopf, Math.sign(o - heim) === Math.sign(o - knopf) ? 60 : 170], [0.15, AB, knopf, knopf, 130], [0.6, 0.76, knopf, da, 230], [HEIM, ENDE, da, heim, 50]];
  const [a, b, von, nach, h] = wege.findLast(w => w[0] <= t), u = clamp((t - a) / (b - a), 0, 1), lach = smooth((t - PL) / 0.1), g = 0.52 / s.ende, d = t < 0.6 ? s.v : s.seite, klecks = back((t - 0.84) / 0.12);
  const platt = t > AB && t < 0.55 ? 0.24 * Math.exp(-(t - AB) * 14) * Math.cos((t - AB) * 34) : 0, y = (t < 0.6 ? -22 * smooth((t - 0.1) / 0.08) : 0) - h * 4 * u * (1 - u) - 10 * lach * Math.abs(Math.sin(t * 17));
  at(c, mix(von, nach, u), y, 0.09 * lach * Math.sin(t * 17), g * (1 + platt), () => {
    drawHead(c, s.ch, 0, -112, 100, { dir: d, mood: "happy", t }); if (klecks > 0.02) at(c, -10, -210, -0.1, 0.72 * klecks, () => tuff(c));
    drawWornShoe(c, null, d * 10, -12, 38, d, s.col, 0, t);
  }, g * (1 - platt));
}
/** Die Torte im Löffel, im Bogen bis über den Gegner, dort holt sie Schwung und fällt langgezogen herunter */
function flug(c, s) {
  const t = s.t, v = s.v, o = steht(s, s.o), w = winkel(Math.min(t, LOS)), x0 = fahrt(s, Math.min(t, LOS)) + v * Math.cos(w) * ARM, y0 = -96 * KG + Math.sin(w) * ARM, hock = t < AB ? 0.13 * smooth((t - 0.16) / 0.13) : 0;
  if (t < LOS) { const g = 0.52 * Math.min(1, 0.6 + t * 4); at(c, x0, y0 - 14, v * (w - Math.PI), g * (1 + hock), () => torte(c), g * (1 - hock)); return; }
  const q = clamp((t - LOS) / (OBEN - LOS), 0, 1), holt = Math.sin(clamp((t - OBEN) / (FALL - OBEN + 0.02), 0, 1) * Math.PI), f = clamp((t - FALL) / (PL - FALL), 0, 1) ** 1.6;
  const x = mix(x0, o, smooth(q * 0.5 + 0.5) * 2 - 1), y = mix(mix(y0 - 40, -238, eo(q)) - 18 * holt, -128, f), g = mix(0.52, 0.5, q) + 0.2 * f, dehn = 0.24 * Math.sin(q * Math.PI) - 0.16 * holt + 0.3 * Math.min(1, f * 2.5);
  const nah = mix(0.35 * q, 1, f); c.fillStyle = `rgba(0,0,20,${0.2 + 0.25 * nah})`; c.beginPath(); c.ellipse(o, 4, 40 + 110 * nah, 8 + 9 * nah, 0, 0, TAU); c.fill();
  const lang = 190 * (1 - q) * Math.min(1, q * 6);
  if (lang > 12) { c.save(); c.globalAlpha *= 0.85; STREIFEN.forEach(([dy, col], i) => { const l = lang * (i % 2 ? 1.25 : 0.9); c.beginPath(); c.moveTo(x - v * 40, y + dy); c.quadraticCurveTo(x - v * (40 + l * 0.5), y + dy, x - v * (40 + l), y + dy + 0.3 * l); strich(c, 11, col); }); c.restore(); }
  if (f > 0.05) for (const [dx, l] of [[-52, 26], [-18, 46], [20, 36], [54, 22]]) { c.beginPath(); c.moveTo(o + dx, y - 96); c.lineTo(o + dx, y - 96 - l * Math.min(1, f * 3)); strich(c, 8, "rgba(255,255,255,.8)"); }
  at(c, x, y, v * (mix(w - Math.PI, Math.PI * 0.84, eo(q)) + Math.PI * 0.16 * back((t - OBEN) / 0.09)), g * (1 - dehn), () => { c.translate(0, 140); torte(c); }, g * (1 + dehn));
}
/** Standbild: Flugspur vom Löffel hinüber zur Torte */
function spur(c, s) {
  const w = winkel(9), x = s.K + s.v * Math.cos(w) * ARM * 1.3, y = -96 * KG + Math.sin(w) * ARM * 1.3, z = s.X - s.v * 128;
  STREIFEN.forEach(([dy, col]) => { const u = dy * 0.3; rohr(c, q => { q.moveTo(x + s.v * 26, y + u - 6); q.quadraticCurveTo(mix(x, z, 0.62), y - 74 + u, z + s.v * u * 0.8, -122 + u * 0.4); }, 9, col); });
}
function katapult(c, s) {
  const t = s.t, n = t - AB, x = fahrt(s, t), stoss = n > 0 ? Math.exp(-n * 5) * Math.sin(n * 16) : 0, da = s.ruhig ? 1 : 1 - smooth((t - PL) / 0.07); if (da < 0.02) return;
  if (!s.ruhig) at(c, x + s.v * KNOPF, 0, 0, s.v * 1.25 * da, () => {
    const p = ell(0, -14, 34, mix(26, 7, smooth((t - AB + 0.02) / 0.03))), klick = clamp(n / 0.13, 0, 1);
    if (klick > 0 && klick < 1) for (const u of [-2.9, -2.4, -0.75, -0.25]) rohr(c, q => { for (const r of [58 + 30 * klick, 62 + 52 * Math.sqrt(klick)]) q.lineTo(Math.cos(u) * r, -10 + Math.sin(u) * r); }, 8 * (1 - klick) + 2, GELB);
    rohr(c, q => { q.moveTo(-KNOPF + 60, -20); q.quadraticCurveTo(-62, 4, -44, -6); }, 6, "#59627e");
    c.beginPath(); p(c); c.rect(-46, -14, 92, 14); strich(c, 18, "#fff"); shape(c, p, "#ff3048", INK, L); shape(c, box(-46, -14, 92, 14, 6), GELB, INK, L);
  }, 1.25 * da);
  at(c, x - s.v * 26 * stoss, 0, -s.v * 0.16 * stoss, s.v * KG * da, () => {
    c.fillStyle = "rgba(0,0,20,.25)"; c.beginPath(); c.ellipse(0, 3, 130, 11, 0, 0, TAU); c.fill();
    at(c, 0, -96, winkel(t), 1, () => blit(c, layer("tk-loeffel" + s.col, -84, -50, 226, 50, q => {
      const arm = u => { u.moveTo(-46, 0); u.lineTo(120, 0); }; q.beginPath(); arm(q); q.moveTo(208, 0); q.ellipse(158, 0, 50, 27, 0, 0, TAU); q.rect(-64, -20, 34, 40); strich(q, 36, "#fff");
      rohr(q, arm, 17, HOLZ); shape(q, ell(158, 0, 50, 27), HOLZ, INK, L + 1); shape(q, ell(160, 5, 36, 16), HOLZ2, null); shape(q, box(-64, -20, 34, 40, 8), s.col, INK, L);
    }))); if (n > LOS - AB) at(c, 0, -96, winkel(t), 1, () => blit(c, layer("tk-klecks", 110, -40, 215, 50, q => sahne(q, [[140, 2, 14], [162, -4, 19], [184, 3, 14], [160, 14, 13]], 4))));
    blit(c, layer("tk-wagen" + s.col, -125, -125, 125, 14, q => {
      const bein = u => { u.moveTo(-74, -26); u.lineTo(0, -96); u.lineTo(74, -26); }; q.beginPath(); bein(q); strich(q, 35, "#fff"); q.beginPath(); q.rect(-100, -44, 200, 24); kreise([[-66, -24, 25], [66, -24, 25]])(q); strich(q, 17, "#fff");
      rohr(q, bein, 15, HOLZ); shape(q, box(-100, -44, 200, 24, 8), s.col, INK, L); shape(q, ell(0, -96, 13), GELB, INK, L);
    }));
    for (const r of [-66, 66]) at(c, r, -24, s.v * x / 25 / KG, 1, () => blit(c, layer("tk-rad", -30, -30, 30, 30, q => { shape(q, ell(0, 0, 25), HOLZ, INK, L); q.beginPath(); q.moveTo(-17, 0); q.lineTo(17, 0); q.moveTo(0, -17); q.lineTo(0, 17); strich(q, 5, HOLZ2); shape(q, ell(0, 0, 7), GELB, INK, 4); })));
  }, KG * da);
}
/** Der Gegner als Tortenfigur: taucht auf, schaut der Kirsche nach, schleckt den Bart ab, frisst, schluckt; heim = 1 auf der Bühne, 0 zurück am eigenen Platz */
function schlemmer(c, s, calm, X, heim) {
  const t = s.t, k = t - PL, p = t - PLOPP, drauf = p >= 0, [fx, fy, neig, auf] = fressen(t), kir = kirschOrt(t), zu = (t - LECK) / 0.1, d = -s.seite, mx = d * 14;
  const feder = (t0, a) => (t > t0 && !calm ? a * Math.exp(-(t - t0) * 13) * Math.cos((t - t0) * 36) : 0), tup = feder(PLOPP, 0.15) + feder(SATT, 0.18) - feder(SCHLUCK, 0.24), g = mix(0.52 / s.ende, KOPF, heim);
  const voll = (0.45 * back((t - BISS) / 0.05) + 0.6 * back((t - SATT) / 0.08)) * (1 - smooth((t - SCHLUCK) / 0.04)), x = mix(steht(s, s.o), X + fx * s.seite, heim);
  at(c, x, mix(-62 / s.ende, mix(-60, fy, back((k - RAUS) / 0.13)), heim) - 420 * heim * (1 - heim), calm ? 0.05 : neig * s.seite + Math.sin(t * 13) * 0.04, g * (1 + tup), () => {
    c.translate(0, 60 * tup);
    if (voll > 0.02) for (const f of [-1, 1]) shape(c, ell(d * 8 + f * (46 + 34 * voll), 38, 38 + 27 * voll, 38 + 27 * voll), "#fff", null);
    drawHead(c, s.gegner, 0, 0, 100, { dir: d, mood: drauf ? "happy" : "", look: Math.PI, t });
    if (!drauf) { const dx = kir[0] * s.seite, dy = kir[1] - KY, n = Math.hypot(dx, dy) || 1; glubsch(c, d, 100, dx / n, dy / n, 1.08); shape(c, ell(mx, 66, 15, 13), MUND, INK, 7); }
    if (voll > 0.02) backen(c, s, d, voll, t * 40, auf < 0.3);
    if (auf > 0.05) maul(c, d * mix(14, 40, auf), 46, auf);
    // Die Zunge wischt den Schnurrbart von einer Seite zur anderen weg
    const z = smooth(zu); if (z < 1) { c.save(); if (z > 0) { c.beginPath(); c.rect(mx + mix(-84, 84, z), -60, 200, 140); c.clip(); } at(c, mx, 38, 0, 1, () => bart(c)); c.restore(); }
    if (zu > -0.35 && zu < 1.1) { const l = smooth((zu + 0.35) / 0.35) * (1 - smooth((zu - 0.9) / 0.2)), zx = mix(-66, 66, z), zug = q => { q.moveTo(mx, 58); q.quadraticCurveTo(mx + zx * 0.8 * l, 70, mx + zx * l, mix(60, 28, l)); }; rohr(c, zug, 26, ZUNGE); c.beginPath(); zug(c); strich(c, 5, "#d9426c"); }
    at(c, 0, -88, 0, 1, () => { const an = calm ? 1 : back((p - 0.03) / 0.1) * heim; if (drauf) at(c, -36, -10, -0.72, 1, () => kerze(c, calm ? 0.2 : t, an)); tuff(c); if (drauf) { kirsche(c, 4, -54); glow(c, -50, -10, 130, "255,190,70", 0.42 * clamp(an, 0, 1)); } });
  }, g * (1 - tup));
  if (!drauf) kirsche(c, X + kir[0] * s.seite, kir[1], p * 15 * s.seite);
  if (!calm) puff(c, X + fx * s.seite + d * 105, fy + 10, 0.95, (t - SCHLUCK) / 0.17);   // Rülps
}

/** Ab dem Platsch: Sahneberg, dann die Torte mit dem Gegner darin */
function pointe(c, s, calm, n) {
  const t = s.t, k = t - PL, o = steht(s, s.o), heim = 1 - smooth((t - HEIM) / (ENDE - HEIM)), X = calm ? s.X : mix(o, s.X, eo(k / 0.2)), da = back(k / 0.1), wab = calm ? 0 : Math.sin(k * 36) * 0.13 * Math.exp(-k * 6) + (t > BISS ? 0.12 * Math.exp(-(t - BISS) * 22) : 0);
  const schatten = (x, b) => { c.fillStyle = "rgba(0,0,20,.28)"; c.beginPath(); c.ellipse(x, 6, b, 13, 0, 0, TAU); c.fill(); }, vorn = t >= FRESSEN[1][0], saug = smooth((t - SAUG) / (SATT - SAUG)), fleck = 1 - smooth((k - RAUS) / 0.12);
  // Den Rest saugt er im Ganzen ein: er schrumpft in den offenen Mund
  const kuchen = () => { if (t < SATT) at(c, X + s.seite * 178 * saug, -64 * saug, -0.5 * saug * s.seite, s.seite * Math.min(da, 1.12) * (1 + wab) * (1 - 0.8 * saug), () => rest(c, t >= BISS), (1 - wab) * (1 - 0.9 * saug)); };
  const berg = () => at(c, X, 0, 0, (0.66 + 0.34 * da) * (0.5 + 0.5 * fleck), () => klatsch(c), (0.55 + 0.45 * Math.min(da, 1.04)) * fleck);
  if (t < SATT) schatten(X, 190); if (vorn) schatten(mix(o, X + fressen(t)[0] * s.seite, heim), mix(56, 90, heim));
  if (k < RAUS) {
    berg(); const kir = kirschOrt(t); kirsche(c, X + kir[0] * s.seite, kir[1], (t - PLOPP) * 15 * s.seite);
    const lid = back((k - 0.03) / 0.05) * (1 - 0.9 * Math.exp(-(((k - 0.095) / 0.012) ** 2))); if (lid > 0.03) at(c, X, KY + 24, 0, KOPF * 1.55, () => glubsch(c, 0, 100, 0, 0.2, 1.1), KOPF * 1.55 * lid);   // blinzelt durch die Sahne
    return;
  }
  if (fleck > 0.03) berg();
  if (vorn) { kuchen(); [BISS, SATT].forEach((b, i) => kruemel(c, X + s.seite * [195, 200][i], -75, t - b, n(8), 1 - smooth((t - HEIM) / 0.07), 0.55, 40 + i)); }
  schlemmer(c, s, calm, X, heim);
  if (!vorn) kuchen();
}

export default {
  dur: 1.6, still: 1, hoch: 388, react: { opp: "tortenziel", me: "tortenmeister" },
  start(s, a) {
    const o = s.o = s.pos.length ? feldX(s, s.pos[1 - s.i]) : 650, m = s.m = s.pos.length ? feldX(s, s.pos[s.i]) : 300, zuviel = x => Math.max(0, x), wahl = (a, b, preis) => { let x = a; for (let i = a; i <= b; i += 10) if (preis(i) < preis(x)) x = i; return x; };
    s.ruhig = a.calm;
    // Torte nah am Gegner; auf der einen Seite steht der Schütze (s.S), auf der anderen (s.seite) hüpft die Kirsche und wird gefuttert, beides bleibt im Bild
    s.X = wahl(200, 860, x => Math.abs(x - o) + zuviel((m > x ? 350 : 390) - x) * 4 + zuviel(x - (m > x ? 730 : 790)) * 4 + (a.calm ? zuviel(250 - Math.abs(x - m)) * 4 : 0));
    s.seite = m > s.X ? -1 : 1; s.S = s.seite > 0 ? Math.min(m, s.X - 330) : s.X + 330;
    // Das Katapult steht samt Löffel zwischen Torblitz und Bildrand, der Knopf dem Gegner zugewandt; im Standbild steht es frei neben der Torte
    const hinten = x => x + 0.14 * o + Math.sign(x - o) * 205;   // im Heranzoomen zu Beginn liegt alles weiter vom Tor weg
    s.K = a.calm ? wahl(100, 1300, x => zuviel(175 - Math.abs(x - m)) * 9 + zuviel(310 - Math.abs(x - s.X)) * 9 + Math.abs(x - s.X)) : wahl(100, 1100, x => zuviel(248 - Math.abs(o - x)) * 9 + (zuviel(240 - hinten(x)) + zuviel(hinten(x) - 1000)) * 3 + Math.abs(x - o) * 0.2);
    s.v = Math.sign((a.calm ? s.X : o) - s.K) || 1;
  },
  back(c, s, a) {
    if (a.calm) return;
    const t = s.t;
    einmal(s, "ab", AB, () => a.shake(8));
    feld(c, s, () => {
      if (t > PL) kruemel(c, mix(steht(s, s.o), s.X, eo((t - PL) / 0.2)), -130, t - PL, a.n(22), 1 - smooth((t - HEIM) / 0.07), 1, 31);
      katapult(c, s);
      puffs(c, s.X, 190, (t - PL) / 0.4, 1.2); puffs(c, stand(s), 105, (t - AB) / 0.3); puffs(c, stand(s), 70, (t - PL) / 0.26, 1.4);
      if (t < ENDE) schuetze(c, s);
    });
  },
  front(c, s, a) {
    const t = s.t;
    // Das Standbild ist eine einzige Ebene, damit alles gemeinsam ein- und ausblendet
    if (a.calm) { feld(c, s, () => blit(c, layer(["tk-ruhe", s.gegner, s.col, s.X, s.K, s.seite].join(), -200, -420, 1500, 70, k => { kruemel(k, s.X, -130, 1, 20, 1, 1, 31); katapult(k, s); spur(k, s); pointe(k, s, true, a.n); }))); return; }
    einmal(s, "platsch", PL, () => a.shake(26));
    einmal(s, "plopp", PLOPP, () => a.shake(5));
    einmal(s, "schluck", SCHLUCK, () => a.shake(9));
    feld(c, s, () => {
      if (t < PL) flug(c, s); else if (t < ENDE) pointe(c, s, false, a.n);
      const k = (t - HEIM - 0.02) / 0.12, o = steht(s, s.o); puffs(c, o, 46, k, 0.8); puff(c, o, -40, 1.35, k);   // im Sahnewölkchen wird er wieder klein
    });
  },
};

export const ton = ({ osc, noise }) => {
  osc("sawtooth", 90, 150, 0.14, 0.08, 0.05); osc("square", 210, 90, 0.05, 0.16, AB); osc("triangle", 150, 640, 0.16, 0.34, AB); osc("sine", 1300, 420, 0.14, 0.13, OBEN);
  noise(0.26, 0.75, "lowpass", 1100, 0.8, PL, 180); osc("sine", 150, 42, 0.22, 0.6, PL);
  osc("sine", 300, 1150, 0.09, 0.38, PLOPP); noise(0.3, 0.12, "highpass", 5200, 0.7, PLOPP + 0.05);
  noise(0.07, 0.45, "bandpass", 1300, 1.5, BISS, 400); osc("sine", 260, 900, 0.08, 0.24, SAUG);
  osc("sine", 480, 110, 0.06, 0.45, SCHLUCK); osc("sawtooth", 130, 70, 0.13, 0.22, SCHLUCK + 0.04);
};
