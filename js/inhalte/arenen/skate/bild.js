// Skatepark „Das Wandbild lebt“: Hinterhof in der Abendsonne. Auf der Brandmauer wohnt eine gesprühte Riesenkrake mit
// sechs Sprühdosen, davor steht eine Halfpipe. Die Krake sieht dem Ball zu; beim Tor lacht sie, alle Dosen füllen sich mit
// der Farbe des Schützen und sprühen, dicke Kleckse fliegen auf Mauer und Hof. Reine Zeichnung.
// Grafik „Schnell“: Der Hof liegt ruhend im Hintergrund, je Bild kommen nur Augen dazu, beim Tor Mund, Lichter und Farbe.
import { FT, G, INK, JUBEL, TAU, TEAMFARBE, TEAM_RGB, W, W0, back, blit, bodenX, box, clamp, ell, eo, glow, inside, layer, lin, linX, poly, rng, shape, smooth, star, streu } from "../../zeichnen.js";

const HELL = ["#ffd84d", "#a98bff"];                // zweite Farbe je Team: hebt die Kleckse vom Ziegel ab
const KONTUR = "#35193f", KONTUR_KRAKE = "#0f3b4a", KONTUR_KIND = "#5f3a63"; // Kontur im Hof, in der Krake und (weicher) an Kindern
const PETROL = "#2f9f9c", PFIRSICH = "#ffd2a6", CREME = "#fff3d6", METALL = "#f6fbff";
// Lage im Bild: Feldmitte, Verhältnis zur normalen Feldbreite, Mauerkrone, Böden der Balkone, Größe und Höhe der Krake.
// Breite Handybilder zeigen oben weniger: Dann rückt alles unter den Bildrand und die Krake unter die Anzeigetafel
let M = W / 2, WEITE = 1, KRONE = -176, BALKON_Y = [46, -92], KRAKE_GR = 1, KRAKE_Y = 0, FREI_AB = -999, TIEFER = 0;
/** oben: Oberkante des Bilds, tafel: Unterkante der Anzeige (Vorschaubilder haben keine) */
function frisch({ oben, tafel, y0 }) {
  const o = oben ?? y0, hoch = clamp(o + 106, -92, 18);
  M = W / 2; WEITE = W / W0; KRONE = Math.max(-176, o + 24); BALKON_Y = [clamp(hoch + 122, 46, 140), hoch]; TIEFER = Math.max(0, KRONE + 100);
  FREI_AB = Math.max(tafel ?? o, o) + 6; KRAKE_GR = clamp((275 - FREI_AB) / 297, 0.56, 1); KRAKE_Y = Math.max(0, FREI_AB + 82 * KRAKE_GR);
}
const hoehe = y => KRAKE_Y + y * KRAKE_GR;                     // Höhe am Wandbild
const boden = (dx, y) => bodenX(M + dx, y);   // Ort in der Bodenebene auf Bildhöhe y
/** Linienzug mit dunkler Kontur */
function linienzug(c, pts, w, col, line = KONTUR, lw = 7) {
  c.lineCap = c.lineJoin = "round"; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  if (line) { c.lineWidth = w + lw; c.strokeStyle = line; c.stroke(); }
  c.lineWidth = w; c.strokeStyle = col; c.stroke();
}
const punkt = (c, x, y, rx, ry = rx) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); };

// ---------- Kinder ----------
// Hemd, Kopfbedeckung oder Haar, Haut, Art, Größe; die ersten beiden fahren
const LEUTE = [["#f2695a", "#f7c945", "#e9b98f", "helm", 1], ["#ee6f9f", "#4b93e0", "#f3d2b3", "helm", 1], ["#f2c14b", "#3a2433", "#8d5a3b", "locken", 1.04], ["#7ccf7f", "#f2695a", "#c98b5e", "kappe", 0.92],
  ["#4b93e0", "#c9622f", "#f3d2b3", "zopf", 0.98], ["#f6ead6", "#8f6bea", "#a86f4a", "strick", 1.06], ["#4b93e0", "#f7efe0", "#e9b98f", "kappe", 1.08], ["#b58be8", "#5a3423", "#c98b5e", "zopf", 0.86], ["#ff9a4d", "#4ab0a8", "#8d5a3b", "strick", 1]];
const schopf = (ky, r, tief) => q => { q.arc(0, ky - 1, r, Math.PI, TAU); q.quadraticCurveTo(0, ky - tief, -r, ky - 1); q.closePath(); };
/** Was hinter dem Kopf liegt: Locken und Zopf */
function haarHinten(c, art, col, ky, dir) {
  if (art === "locken") shape(c, b => { for (let k = 0; k < 8; k++) { const w = Math.PI * (0.92 + k * 0.166), x = Math.cos(w) * 19, y = ky - 3 + Math.sin(w) * 17; b.moveTo(x + 10, y); b.arc(x, y, 10, 0, TAU); } }, col, KONTUR_KIND, 6);
  if (art === "zopf") shape(c, b => { b.moveTo(-dir * 13, ky - 14); b.quadraticCurveTo(-dir * 42, ky - 16, -dir * 32, ky + 20); b.quadraticCurveTo(-dir * 25, ky + 2, -dir * 13, ky + 2); b.closePath(); }, col, KONTUR_KIND, 3.5);
}
function kopfputz(c, art, col, ky, dir) {
  if (art === "locken") { shape(c, schopf(ky, 18, 14), col, null); return; }
  if (art === "strick") { shape(c, ell(0, ky - 27, 6), "#fff3d6", KONTUR_KIND, 3.2); shape(c, schopf(ky - 3, 20.5, 6), col, KONTUR_KIND, 3.5); shape(c, box(-22, ky - 12, 44, 9, 4), "#fff3d6", KONTUR_KIND, 3.2); return; }
  shape(c, schopf(ky, 20.5, art === "zopf" ? 14 : 8), col, KONTUR_KIND, 3.5);
  if (art === "kappe") shape(c, box(dir > 0 ? 0 : -33, ky - 9, 33, 7, 3.5), col, KONTUR_KIND, 3.2);
  c.fillStyle = "rgba(255,255,255,.45)"; punkt(c, -8, ky - 14, 6, 2.6);
}
/** Körper ohne Gesicht. Nullpunkt unter den Rollen (ohne Brett: unter den Schuhen); arm: Brett unter dem Arm */
function koerper(c, wer, { auf, dir, hocke, brett, arm }) {
  const [col, kopfCol, haut, art] = LEUTE[wer], H = huefte(brett, hocke), F = brett ? -14 : -3, S = H - 21, ky = S - 19;
  if (brett) { for (const d of [-1, 1]) shape(c, ell(d * 17, -4, 5), "#fff", KONTUR_KIND, 3); linienzug(c, [[-32, -15], [-23, -9], [23, -9], [32, -15]], 5, brett, KONTUR_KIND, 5); }
  haarHinten(c, art, kopfCol, ky, dir);
  for (const d of [-1, 1]) { const f = brett ? 15 : 8; linienzug(c, [[d * 5, H], [d * (f + hocke * 5), (H + F) / 2 + 1], [d * f, F]], 8.5, "#4d5688", KONTUR_KIND, 5); shape(c, ell(d * f + 2 * dir, F, 8, 5), "#fff", KONTUR_KIND, 3); }
  for (const d of [-1, 1]) linienzug(c, [[d * 9, S + 4], [d * (18 + 2 * auf), S + 6], auf > 0.05 ? [d * (19 + 5 * auf), S + 6 - 30 * auf] : brett ? [d * 27, S + 3 - d * dir * 5] : [d * 14, H - 4]], 7, haut, KONTUR_KIND, 5);
  shape(c, box(-12, S - 4, 24, H - S + 9, 9), col, KONTUR_KIND, 3.2); c.fillStyle = "rgba(255,255,255,.3)"; punkt(c, -5, S + 5, 3, 7);
  if (arm && auf < 0.5) { shape(c, box(dir * 17 - 6, S - 7, 12, 46, 6), arm, KONTUR_KIND, 3.2); shape(c, ell(dir * 24, S + 1, 3.4), "#fff", KONTUR_KIND, 2.5); shape(c, ell(dir * 24, S + 29, 3.4), "#fff", KONTUR_KIND, 2.5); linienzug(c, [[dir * 9, S + 5], [dir * 17, S + 17]], 7, haut, KONTUR_KIND, 5); }
  shape(c, ell(0, ky, 19), haut, KONTUR_KIND, 3.5); kopfputz(c, art, kopfCol, ky, dir);
}
const huefte = (brett, hocke) => (brett ? -34 + hocke * 9 : -24);
/** Kleiner Hofhund: sieht dem Ball zu, wedelt und hüpft beim Tor */
function hund(c, x, y, k, t, ball, auf) {
  const [lx, ly] = blick(ball, x, y, 0, -1);
  c.save(); c.translate(x, y); c.scale(k, k);
  linienzug(c, [[18, -12], [30, -20], [34 + Math.sin(t * (6 + auf * 5)) * 4, -34]], 6, "#e9a45c", KONTUR_KIND, 5);
  blit(c, layer("skate-hund", -34, -64, 34, 6, b => {
    shape(b, ell(4, -17, 19, 17), "#e9a45c", KONTUR_KIND, 3.5); shape(b, ell(-8, -14, 9, 12), "#fff0d8", null);
    for (const f of [-13, 0, 15]) shape(b, ell(f, -2, 7, 5), "#fff0d8", KONTUR_KIND, 3);
    shape(b, ell(-8, -39, 17, 15), "#e9a45c", KONTUR_KIND, 3.5); shape(b, ell(-13, -33, 11, 8), "#fff0d8", null); shape(b, ell(-19, -37, 4.5, 3.5), KONTUR_KIND, null);
    for (const [ex, w] of [[-21, 0.5], [7, -0.5]]) shape(b, ell(ex, -45, 6, 12, w), "#a8623a", KONTUR_KIND, 3); shape(b, box(-20, -26, 24, 6, 3), "#f2695a", KONTUR_KIND, 2.6);
  }));
  for (const ex of [-14, -2]) { c.fillStyle = "#fff"; punkt(c, ex, -43, 4.4, 5); c.fillStyle = KONTUR; punkt(c, ex + lx * 1.8, -43 + ly * 1.8, 2.6); }
  if (auf > 0.4) shape(c, box(-16, -31, 7, 9, 3.5), "#ff8a92", KONTUR_KIND, 2.4);
  c.restore();
}
/** Richtung zum Ball (ohne Ball geradeaus) */
const blick = (ball, x, y, rot, dir) => { const a = ball ? Math.atan2(ball.y - y, ball.x - x) - rot : dir > 0 ? 0 : Math.PI; return [Math.cos(a), Math.sin(a)]; };
/** Kind, das dem Ball zusieht; auf: jubelt mit den Armen oben (0 oder 1), hocke 0..1, brett: Farbe des Skateboards (sonst steht es), arm: Farbe des Bretts unter dem Arm */
function kind(c, x, y, k, wer, { ball, auf = 0, dir = 1, rot = 0, hocke = 0, brett = null, arm = null }) {
  const stufe = Math.round(hocke * 3) / 3, ky = huefte(brett, stufe) - 40, g = k * LEUTE[wer][4];
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(g, g);
  blit(c, layer(`skate-kind${wer}|${dir}|${auf}|${stufe}`, -44, -102, 44, 3, b => koerper(b, wer, { auf, dir, hocke: stufe, brett, arm }), 1.06));
  const [lx, ly] = blick(ball, x, y, rot, dir);
  for (const d of [-1, 1]) { c.fillStyle = "#fff"; punkt(c, d * 7 + lx * 2, ky + 3, 5.2, 6); c.fillStyle = KONTUR; punkt(c, d * 7 + lx * 4.4, ky + 3 + ly * 2.8, 2.8); }
  c.beginPath();
  if (auf) { c.arc(lx * 2, ky + 9, 5, 0, Math.PI); c.closePath(); c.fillStyle = "#7c2233"; c.fill(); }
  else { c.arc(lx * 2, ky + 9, 4.5, 0.4, Math.PI - 0.4); c.lineWidth = 2.5; c.strokeStyle = KONTUR_KIND; c.stroke(); }
  c.restore();
}
// ---------- Farbe aus der Dose ----------
/** Sprühkegel: Düse im Nullpunkt, nach rechts; vorne dicht, hinten in Körnchen ausfransend */
const kegel = rgb => layer("skate-kegel" + rgb, -6, -130, 270, 130, b => {
  const q = rng(17);
  for (const [w, l, a] of [[0.34, 215, 0.3], [0.24, 200, 0.4], [0.13, 180, 0.55]]) { b.fillStyle = linX(b, 0, l, [[0, `rgba(${rgb},${a + 0.4})`], [0.45, `rgba(${rgb},${a})`], [1, `rgba(${rgb},0)`]]); b.beginPath(); b.moveTo(0, -3); b.lineTo(l, -l * w); b.quadraticCurveTo(l * 1.12, 0, l, l * w); b.lineTo(0, 3); b.fill(); }
  for (let i = 0; i < 560; i++) { const u = Math.sqrt(q(0.02, 1)), w = (q() + q() + q() - 1.5) * 0.52, x = 262 * u, r = q(0.8, 1.4 + 2.6 * u); b.fillStyle = `rgba(${rgb},${1 - u * 0.62})`; punkt(b, x * Math.cos(w), x * Math.sin(w), r); }
}, 0.8);
/** Farbwolke mit körnigem Rand, Mitte im Nullpunkt */
const nebel = rgb => layer("skate-nebel" + rgb, -80, -64, 80, 64, b => {
  const q = rng(5); b.fillStyle = `rgba(${rgb},.85)`; b.beginPath(); for (const [x, y, r] of [[-32, 8, 24], [-10, -12, 30], [22, -6, 27], [36, 12, 18], [2, 14, 28]]) { b.moveTo(x + r, y); b.arc(x, y, r, 0, TAU); } b.fill();
  for (let i = 0; i < 260; i++) { const w = q(0, TAU), r = 0.72 + q() * q() * 0.75; b.fillStyle = `rgba(${rgb},${1.35 - r * 0.9})`; punkt(b, Math.cos(w) * 54 * r, Math.sin(w) * 40 * r, q(0.8, 3)); }
}, 0.6);
/** Weicher Tupfer Sprühstaub */
const tupfer = rgb => layer("skate-tupfer" + rgb, -20, -20, 20, 20, b => { glow(b, 0, 0, 20, rgb, 0.9); b.fillStyle = `rgba(${rgb},.7)`; punkt(b, 0, 0, 5); });
/** Fetter Klecks mit Spritzern (an der Mauer mit Nasen) und hellem Rand, Mitte im Nullpunkt */
const klecks = (farbe, wand) => layer(`skate-klecks${farbe}${wand}`, -84, -78, 84, wand ? 120 : 78, b => {
  const q = rng(23), T = []; for (let k = 0; k < 9; k++) { const w = k / 9 * TAU + q(-0.2, 0.2), r = q(38, 60); T.push([Math.cos(w) * r, Math.sin(w) * r * 0.9, q(5, 12)]); }
  for (const [e, col] of [[11, CREME], [5, KONTUR], [0, farbe]]) {
    b.fillStyle = b.strokeStyle = col; punkt(b, 0, 0, 38 + e, 35 + e);
    for (const [x, y, r] of T) { b.lineWidth = r * 1.3 + e * 2; b.beginPath(); b.moveTo(x * 0.5, y * 0.5); b.lineTo(x, y); b.stroke(); punkt(b, x, y, r + e); }
    if (wand) for (const [x, l, w] of [[-20, 66, 9], [4, 96, 11], [24, 58, 8]]) { b.lineWidth = w + e * 2; b.beginPath(); b.moveTo(x, 10); b.lineTo(x, l); b.stroke(); }
  }
  b.fillStyle = "rgba(255,255,255,.55)"; b.beginPath(); b.ellipse(-15, -16, 14, 7, -0.6, 0, TAU); b.fill(); punkt(b, 5, -24, 4);
}, 0.8);
const setze = (c, l, x, y, kx, ky = kx, a = 1, rot = 0) => { if (a <= 0.01) return; c.save(); c.globalAlpha *= Math.min(1, a); c.translate(x, y); if (rot) c.rotate(rot); c.scale(kx, ky); blit(c, l); c.restore(); };

// Ziele der Kleckse beim Tor: Abstand zur Mitte, Höhe, Größe, Dose, Abflug in s; unter FT liegen sie flach auf dem Hof
const ZIELE = [[-436, -112, 0.8, 0, 0.12], [430, -118, 0.9, 1, 0.3], [-230, -112, 0.6, 4, 0.5], [236, -104, 0.7, 5, 0.18], [-458, 34, 0.5, 2, 0.4], [456, 40, 0.54, 3, 0.55], [-640, 360, 1, 2, 0.25], [634, 356, 1.05, 3, 0.42]];
const landung = n => { const [dx, y, , dose] = ZIELE[n]; return { x: M + dx, y: y > FT ? y : Math.max(KRONE + 44, Math.abs(dx) < 300 ? FREI_AB + 48 : KRONE, hoehe(y)), farbe: i => (dose > 1 && dose < 5 && y < FT ? HELL : TEAMFARBE)[i] }; };   // Ort auf Mauer oder Hof; einzelne in der zweiten Farbe
const FLUG = 0.55;
/** Gelandete Kleckse; amBoden: die auf dem Hof, sonst die an der Mauer */
function kleckse(c, s, amBoden) {
  if (s.goalT >= JUBEL) return;
  for (let n = 0; n < ZIELE.length; n++) {
    const [, , k, , ab] = ZIELE[n], { x, y, farbe } = landung(n), u = s.goalT - ab - FLUG; if (amBoden !== y > FT || u < 0) continue;
    const p = s.calm ? 1 : back(u / 0.22), a = clamp((JUBEL - s.goalT) / 1.2, 0, 1) * (s.calm ? clamp(u / 0.3, 0, 1) : 1);
    setze(c, klecks(farbe(s.goalI), !amBoden), x, y, k * p, k * p * (amBoden ? 0.34 : 1), a);
  }
}
function fliegendeKleckse(c, s, dosen) {
  if (s.calm) return;
  for (let j = 0; j < ZIELE.length; j++) {
    const [, , k, n, ab] = ZIELE[j], z = landung(j), u = (s.goalT - ab) / FLUG; if (u <= 0 || u >= 1) continue;
    const d = dosen[n], ort = v => [d.x + (z.x - d.x) * v, d.y + (z.y - d.y) * v - Math.sin(v * Math.PI) * 130], [x, py] = ort(u), [vx, vy] = ort(u - 0.05), r = 20 * k + 6;
    c.save(); c.translate(x, py); c.rotate(Math.atan2(py - vy, x - vx)); shape(c, b => { b.moveTo(-r * 2.3, 0); b.quadraticCurveTo(-r * 0.6, -r, r * 0.2, -r); b.arc(r * 0.2, 0, r, -Math.PI / 2, Math.PI / 2); b.quadraticCurveTo(-r * 0.6, r, -r * 2.3, 0); }, z.farbe(s.goalI), KONTUR, 6); c.fillStyle = "rgba(255,255,255,.6)"; punkt(c, r * 0.3, -r * 0.4, r * 0.34, r * 0.2); c.restore();
  }
}

// ---------- Krake ----------
const AUGE = 60, DOSEN = ["#ee4f7d", "#ffc933", "#ffc933", "#8f6bea", "#ff8636", "#3f9df0"], REIHE = [0, 3, 4, 1, 2, 5];
// Arme von hinten nach vorne, je einer links und rechts, Maße für den rechten: Ansatz, zwei Führungspunkte, Ende, Neigung des Sprühstrahls,
// Farbnasen (Stelle, Länge) dazu das Zwischenbild: Drehung und Kasten um den Ansatz, damit es wenig Leeres enthält
const ARME = [
  { ansatz: [104, 112], p1: [236, 178], p2: [280, 6], ende: [386, -32], strahl: -0.42, nasen: [], kipp: -0.45, kasten: [-29, -27, 320, 78] },
  { ansatz: [84, 150], p1: [232, 226], p2: [296, 92], ende: [408, 128], strahl: -0.12, nasen: [[11, 30], [13, 14], [15, 44]], kipp: 0, kasten: [-18, -50, 332, 58] },
  { ansatz: [40, 168], p1: [104, 236], p2: [212, 252], ende: [240, 176], strahl: -0.35, nasen: [], kipp: 0, kasten: [-28, -27, 219, 87] }];
const N = 18, dick = () => 0.3 + 0.7 * KRAKE_GR;           // Dosen und Arme schrumpfen weniger als der Kopf
/** Punkt des Arms, gemessen vom Ansatz */
const vomAnsatz = ({ ansatz }, [x, y]) => [x * (0.75 + 0.25 * KRAKE_GR) - ansatz[0] * KRAKE_GR, (y - ansatz[1]) * KRAKE_GR];
/** Mittellinie eines Arms mit Richtung und halber Breite */
function armForm(arm) {
  const P = [[0, 0], vomAnsatz(arm, arm.p1), vomAnsatz(arm, arm.p2), vomAnsatz(arm, arm.ende)];
  const ort = (k, u) => 3 * (1 - u) ** 2 * u * P[1][k] + 3 * (1 - u) * u * u * P[2][k] + u ** 3 * P[3][k];
  return Array.from({ length: N + 1 }, (_, i) => { const u = i / N; return [ort(0, u), ort(1, u), Math.atan2(ort(1, u + 0.01) - ort(1, u - 0.01), ort(0, u + 0.01) - ort(0, u - 0.01)), (30 - 17 * u) * dick()]; });
}
/** Punkt am Arm: Stelle m, quer zur Mittellinie (1 Bauch, -1 Rücken), dazu e Einheiten nach außen */
const amArm = (form, m, quer, e = 0) => { const [x, y, w, r] = form[m], l = quer * r + Math.sign(quer) * e; return [x - Math.sin(w) * l, y + Math.cos(w) * l]; };
/** Streifen längs am Arm zwischen zwei Querlagen, von Stelle m0 bis m1 */
function streifenPfad(b, form, q0, q1, e = 0, m0 = 0, m1 = N) {
  for (let m = m0; m <= m1; m++) b.lineTo(...amArm(form, m, q0, e));
  for (let m = m1; m >= m0; m--) b.lineTo(...amArm(form, m, q1, e));
}
function streifen(b, farbe, ...lage) { b.fillStyle = farbe; b.beginPath(); streifenPfad(b, ...lage); b.fill(); }
/** Farbnasen mit Tropfen */
function nasen(b, arm, form, farbe, e) {
  for (const [m, l] of arm.nasen) { const [x, y, , r] = form[m], u = y + r + l * dick(); linienzug(b, [[x, y], [x, u]], 5 + e, farbe, null); b.fillStyle = farbe; punkt(b, x, u, 4.6 + e / 2, 6.5 + e / 2); }
}
/** Heller Aufkleberrand eines Arms, Nullpunkt im Ansatz; als Fläche billiger als ein gedrehtes Zwischenbild */
function armRand(c, arm) { const form = armForm(arm); streifen(c, CREME, form, 1, -1, 13); nasen(c, arm, form, CREME, 14); }
/** Arm mit Bauchseite, Saugnäpfen und Glanz auf dem Rücken, Nullpunkt im Ansatz */
const armBild = k => layer("skate-arm" + k, ...ARME[k].kasten, b => {
  const form = armForm(ARME[k]); b.rotate(-ARME[k].kipp);
  nasen(b, ARME[k], form, KONTUR_KRAKE, 6); nasen(b, ARME[k], form, PETROL, 0);
  streifen(b, KONTUR_KRAKE, form, 1, -1, 3.5); streifen(b, PETROL, form, 1, -1, -3.5); streifen(b, "#23838a", form, 0.86, 0.2); streifen(b, "#7fdccb", form, -0.65, -0.42, 0, 6, N - 4);
  for (let m = 4; m < N; m += 2) { const [x, y] = amArm(form, m, 0.5), r = form[m][3]; b.fillStyle = PFIRSICH; punkt(b, x, y, r * 0.32); b.fillStyle = "#e58a6a"; punkt(b, x, y, r * 0.13); }
  inside(b, c => streifenPfad(c, form, 1, -1), () => { b.translate(-M - ARME[k].ansatz[0] * KRAKE_GR, -hoehe(ARME[k].ansatz[1])); fugen(b); });
});
const atem = (t, an) => Math.sin(t * 1.3) * 4 - an * 8;
const kopfForm = b => {
  b.moveTo(M - 116, 128); b.bezierCurveTo(M - 140, 96, M - 172, 62, M - 156, -2); b.bezierCurveTo(M - 134, -102, M + 134, -102, M + 156, -2);
  b.bezierCurveTo(M + 172, 62, M + 140, 96, M + 116, 128); b.bezierCurveTo(M + 86, 218, M - 86, 218, M - 116, 128); b.closePath();
};
/** Dose, einmal von der Armspitze umschlungen, nach rechts sprühend, Nullpunkt in der Armspitze */
const dose = farbe => layer("skate-dose" + farbe, -32, -84, 38, 25, b => {
  const leib = box(-17, -52, 34, 68, 6), band = (pts, w) => { for (const [e, col] of [[8, KONTUR_KRAKE], [0, PETROL]]) { b.lineWidth = w + e; b.strokeStyle = col; b.beginPath(); b.moveTo(...pts[0]); b.bezierCurveTo(...pts[1], ...pts[2], ...pts[3]); b.stroke(); } };
  b.lineCap = b.lineJoin = "round"; shape(b, leib, CREME, CREME, 14); shape(b, box(-13, -76, 26, 24, 5), CREME, CREME, 12); shape(b, ell(0, -10, 27, 18), CREME, CREME, 6);
  band([[20, 2], [31, -4], [30, -18], [16, -19]], 11);                                           // Schlinge hinter der Dose
  shape(b, leib, farbe, KONTUR_KRAKE, 4.5); b.fillStyle = CREME; b.fillRect(-15, -44, 30, 9); b.fillStyle = "rgba(255,255,255,.45)"; b.fillRect(-11, -50, 6, 64);
  shape(b, box(-13, -62, 26, 12, 4), "#cfd9e6", KONTUR_KRAKE, 4); shape(b, box(-8, -76, 18, 14, 4), METALL, KONTUR_KRAKE, 4); shape(b, ell(10, -69, 3.4), KONTUR_KRAKE, null);
  band([[17, -20], [6, -14], [-8, -14], [-20, -27]], 9); band([[-10, 0], [0, 8], [12, 8], [20, 1]], 15);   // Spitze oben, Arm unten herum
  b.fillStyle = PFIRSICH; for (const [x, y, r] of [[-7, 3, 3.4], [4, 6, 3.4], [14, 4, 2.8], [-2, -16, 2.4], [8, -17, 2.4]]) punkt(b, x, y, r);
});
/** Miene folgt dem Spiel weich: nah (Ball vor einem Tor), wucht (harter Schuss) */
const miene = { t: 0, nah: 0, wucht: 0 };
function fuehle(ball, t) {
  const dt = clamp(t - miene.t, 0, 0.1), zu = (k, ziel) => { miene[k] += (ziel - miene[k]) * (1 - Math.exp(-dt * 9)); }; miene.t = t;
  zu("nah", ball ? smooth((330 - Math.min(ball.x, W - ball.x)) / 130) : 0); zu("wucht", ball ? smooth((Math.hypot(ball.vx || 0, ball.vy || 0) - 800) / 500) : 0);
  return miene;
}
const RUHE = { nah: 0, wucht: 0 };
/** Zeichnet in den Maßen des Kopfs (Mitte M, Höhe 0 zwischen den Brauen); draw bekommt den Ball in diesen Maßen */
function imKopf(c, ball, draw) { c.save(); c.translate(M, KRAKE_Y); c.scale(KRAKE_GR, KRAKE_GR); c.translate(-M, 0); draw(ball && { x: M + (ball.x - M) / KRAKE_GR, y: (ball.y - KRAKE_Y) / KRAKE_GR }); c.restore(); }
/** Augen mit Pupillen am Ball; zu: 0..1, das Auge wird flach und schließt als Lidbogen mit Wimpern; froh: Unterlid 0..1 */
function augen(c, y0, ball, { nah }, zu = 0, froh = 0) {
  for (const d of [-1, 1]) {
    const x = M + d * 66, voll = 53 + nah * 5, y = AUGE + y0 + voll * 0.3 * zu, rx = 51, ry = voll * (1 - zu); if (zu > 0.72) { lidbogen(c, x, y, d); continue; }
    const dx = (ball ? ball.x : M) - x, dy = (ball ? ball.y : 480) - y, w = Math.atan2(dy, dx), m = Math.min(1, Math.hypot(dx, dy) / 230), r = 23 - nah * 3 + froh * 3, px = x + Math.cos(w) * m * 22, py = y + Math.sin(w) * m * 23;
    shape(c, ell(x, y, rx, ry), "#d6dac5", KONTUR_KRAKE, 7); c.fillStyle = "#fff1d2"; punkt(c, x, y + 4, rx - 4, ry - 8);   // oben Schatten des Lids
    const pupille = () => {
      shape(c, ell(px, py, r, r + 3), "#ff9a3d", KONTUR_KRAKE, 5); c.fillStyle = KONTUR; punkt(c, px, py, r * 0.55, r * 0.66);
      c.fillStyle = "#fff"; punkt(c, px - 8, py - 9, 6.5); punkt(c, px + 7, py + 8, 3);
    };
    if (zu > 0) inside(c, ell(x, y, rx - 3, ry - 3), pupille); else pupille();
    if (froh > 0) shape(c, b => { const a = Math.PI / 2 - froh * 1.05; b.ellipse(x, y, rx, ry, 0, a, Math.PI - a); b.quadraticCurveTo(x, y + ry * (Math.sin(a) - 0.45 * froh), x + rx * Math.cos(a), y + ry * Math.sin(a)); }, "#3db0a9", KONTUR_KRAKE, 6);
  }
}
function lidbogen(c, x, y, d) {
  c.lineCap = "round"; c.strokeStyle = KONTUR_KRAKE; c.lineWidth = 11; c.beginPath(); c.moveTo(x - 44, y - 8); c.quadraticCurveTo(x, y + 30, x + 44, y - 8); c.stroke();
  c.lineWidth = 8; c.beginPath(); for (const [a, b, e, f] of [[18, 8, 25, 24], [34, 1, 46, 14], [43, -7, 60, 0]]) { c.moveTo(x + d * a, y + b); c.lineTo(x + d * e, y + f); } c.stroke();
}
/** Kopf ohne Gesicht */
const schaedel = () => layer("skate-kopf", M - 163, -84, M + 163, 202, b => {
  shape(b, kopfForm, lin(b, -80, 200, [[0, "#5fcdbd"], [0.55, "#37aaa5"], [1, "#25858d"]]), KONTUR_KRAKE, 9);
  inside(b, kopfForm, () => {
    b.fillStyle = "#a6ead6"; for (const [x, y, rx] of [[-104, -28, 15], [-76, -52, 9], [106, -12, 12], [92, -42, 18], [56, -58, 8], [-128, 10, 8], [122, 92, 9], [-118, 100, 11], [-100, 124, 6]]) punkt(b, M + x, y, rx, rx * 0.8);
    b.fillStyle = "rgba(15,59,74,.16)"; b.beginPath(); b.ellipse(M + 158, 110, 44, 150, 0.2, 0, TAU); b.fill();
    b.lineWidth = 9; b.strokeStyle = "rgba(255,255,255,.75)"; b.lineCap = "round"; b.beginPath(); b.ellipse(M, 40, 132, 98, 0, -2.45, -1.95); b.stroke(); b.beginPath(); b.ellipse(M, 40, 132, 98, 0, -1.84, -1.79); b.stroke();
    b.fillStyle = "rgba(255,142,134,.72)"; for (const d of [-1, 1]) punkt(b, M + d * 100, 130, 21, 13);
  });
});
/** Haltung der Krake: Arme (Ansatz, Drehung um den Ansatz), Dosen (Spitze des Arms, Düse, Richtung), Miene. an: Jubel 0..1 */
function haltung(s, an) {
  const t = s.calm ? 2 : s.t, zug = s.calm ? 0 : an, ball = s.view && s.view.b, y0 = atem(t, zug), { n: wer, u } = stoss(t), g = dick();
  const arme = Array.from({ length: 6 }, (_, n) => {
    const k = n >> 1, arm = ARME[k], schwung = Math.sin(t * 1.4 + n * 1.3) * (0.028 + zug * 0.045), schuettelt = !s.calm && !an && n === wer && u > -0.7 && u < 0;
    return { k, d: n % 2 ? 1 : -1, x: arm.ansatz[0] * KRAKE_GR, y: hoehe(arm.ansatz[1] + y0), w: schwung - zug * 0.04, kippt: 0.2 + schwung * 3 + (schuettelt ? Math.sin(u * 40) * 0.14 : 0) };
  });
  const dosen = arme.map(({ k, d, x, y, w, kippt }) => {
    const [ex, ey] = vomAnsatz(ARME[k], ARME[k].ende), sx = x + ex * Math.cos(w) - ey * Math.sin(w), sy = y + ex * Math.sin(w) + ey * Math.cos(w), sn = Math.sin(kippt), cs = Math.cos(kippt);
    return { d, kippt, fuss: [M + d * sx, sy], x: M + d * (sx + (13 * cs + 69 * sn) * g), y: sy + (13 * sn - 69 * cs) * g, rot: kippt + ARME[k].strahl };
  });
  return { an, arme, dosen, wer, u, ball, y0, miene: s.calm ? RUHE : fuehle(ball, t), lid: s.calm || an ? 0 : clamp(1.7 - Math.abs((t % 4.3) - 0.14) / 0.08, 0, 1) };
}
const setzeDose = (c, { fuss, d, kippt }, farbe, a) => setze(c, dose(farbe), ...fuss, d * dick(), dick(), a, kippt * d);
/** Wandbild: heller Aufkleberrand, dann Arme mit Dosen und Kopf */
function krake(c, { an, arme, dosen, ball, y0, miene: gemuet, lid }, i) {
  const amAnsatz = ({ d, x, y, w }, malen) => { c.save(); c.translate(M + d * x, y); c.scale(d, 1); c.rotate(w); malen(); c.restore(); };
  for (const a of arme) amAnsatz(a, () => armRand(c, ARME[a.k]));
  imKopf(c, null, () => { c.translate(0, y0); shape(c, kopfForm, null, CREME, 28); });
  arme.forEach((a, n) => { amAnsatz(a, () => { c.rotate(ARME[a.k].kipp); blit(c, armBild(a.k)); }); if (an < 1) setzeDose(c, dosen[n], DOSEN[n], 1); setzeDose(c, dosen[n], TEAMFARBE[i], an); });
  imKopf(c, ball, b => {
    blit(c, schaedel(), 0, y0);
    augen(c, y0, b, gemuet, lid, smooth((an - 0.4) / 0.5));
    c.lineCap = "round"; c.lineWidth = 11; c.strokeStyle = KONTUR_KRAKE;
    for (const d of [-1, 1]) {
      const x = M + d * 66, y = AUGE - 68 + y0 - an * 9 - gemuet.nah * 11, zorn = gemuet.wucht * 13 * (1 - an);
      c.beginPath(); c.moveTo(x - d * 36, y + 3 + zorn); c.quadraticCurveTo(x, y - 14 + zorn * 0.4, x + d * 38, y + 6 - zorn * 0.4); c.stroke();
    }
    mund(c, 143 + y0, an, gemuet);
  });
}
function mund(c, y, an, { nah, wucht }) {
  const auf = Math.max(an, wucht * 0.45), lachen = b => { const w = 34 + auf * 24; b.moveTo(M - w, y - 5); b.quadraticCurveTo(M, y + 8, M + w, y - 5); b.quadraticCurveTo(M + w * 0.8, y + 52 * auf, M, y + 54 * auf); b.quadraticCurveTo(M - w * 0.8, y + 52 * auf, M - w, y - 5); b.closePath(); };
  if (auf > 0.12) { shape(c, lachen, "#7c2233", KONTUR_KRAKE, 7); inside(c, lachen, () => { c.fillStyle = "#ff8a92"; punkt(c, M, y + 56 * auf, 32, 18); c.fillStyle = "#fff"; c.fillRect(M - 60, y - 14, 120, 18); }); }
  else if (nah > 0.35) shape(c, ell(M, y + 8, 9 + nah * 7, 8 + nah * 11), "#7c2233", KONTUR_KRAKE, 7);
  else { c.lineWidth = 8; c.strokeStyle = KONTUR_KRAKE; c.beginPath(); c.moveTo(M - 40, y - 2); c.quadraticCurveTo(M + 4, y + 26, M + 44, y - 8); c.stroke(); }
}
/** Zwischendurch sprüht eine Dose kurz: welche, und Zeit seit dem Drücken (davor schüttelt sie der Arm) */
const stoss = zeit => { const t = Math.max(0, zeit); return { n: REIHE[Math.floor(t / 3.6) % 6], u: (t % 3.6) - 2.2 }; };   // beim ersten Bild kurz negativ
const rgbVon = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)).join(",");
function strahl(c, d, rgb, l, a) { c.save(); c.globalAlpha *= a; c.translate(d.x, d.y); c.scale(d.d * l, l); c.rotate(d.rot); blit(c, kegel(rgb)); c.restore(); }
/** Farbwolke, die von der Düse wegzieht und wächst (ph 0..1); bleibt vor den Balkonen stehen */
function wolke(c, d, rgb, ph, k, a) { const l = (110 + ph * 110) * k, gr = (0.5 + ph * 0.7) * k; setze(c, nebel(rgb), d.x + d.d * Math.cos(d.rot) * l, d.y + Math.sin(d.rot) * l - ph * 26 * k, d.d * gr, gr, a); }
/** So stark sprühen die Dosen beim Tor */
const druck = g => smooth((g - 0.15) / 0.25) * smooth((2.9 - g) / 0.5);
/** Sprühkegel an den Düsen und Wolken, die über den Mauerrand hinausziehen; innen: die beiden inneren Dosen, sie sprühen hinter den Armen auf die Mauer */
function spruehen(c, s, { dosen, wer, u }, innen) {
  const g = s.goalT;
  if (g < JUBEL) {
    const an = druck(g), rgb = TEAM_RGB[s.goalI];
    dosen.forEach((d, n) => {
      if (innen !== n > 3) return;
      const k = innen ? 0.8 : 1;
      for (let j = 0; j < 2; j++) {
        const start = 0.3 + j * 0.85 + n * 0.07, ph = s.calm ? 0.4 + j * 0.4 : (g - start) / 1.6;
        if (ph > 0 && ph < 1) wolke(c, d, rgb, eo(ph), k, 0.9 * Math.min(1, ph * 6) * Math.sqrt(1 - ph) * (s.calm ? an : 1));
      }
      if (an > 0) strahl(c, d, rgb, k * (0.55 + 0.45 * an) * (s.calm ? 1 : 1 + 0.05 * Math.sin(s.t * 11 + n)), an);
    });
  } else if (!s.calm && innen === wer > 3 && u > 0 && u < 1.3) {
    const rgb = rgbVon(DOSEN[wer]), a = smooth(u / 0.1) * smooth((0.6 - u) / 0.15);
    if (u > 0.12) wolke(c, dosen[wer], rgb, eo((u - 0.12) / 1.2), 0.55, 0.8 * (1 - (u - 0.12) / 1.18));
    if (a > 0) strahl(c, dosen[wer], rgb, 0.58, a);
  }
}
/** Mauerfugen, auf der Wand und durch die Arme hindurch: Das Bild bleibt ein Bild */
function fugen(b) {
  b.lineWidth = 2; b.strokeStyle = "rgba(96,38,48,.17)"; b.beginPath();
  for (let k = 1; k < 25; k++) {
    const y = KRONE + k * 20; b.moveTo(M - WAND, y); b.lineTo(M + WAND, y);
    for (let x = M - WAND + (k % 2) * 21; x < M + WAND; x += 42) { b.moveTo(x, y); b.lineTo(x, y + 20); }
  }
  b.stroke();
}

// ---------- Hof ----------
const WAND = 486, SOHLE = 302, FLACH = 430, BOGEN = 135, KANTE = FLACH + BOGEN, DECK = SOHLE - BOGEN;   // halbe Mauerbreite; Halfpipe: flacher Teil, Radius, Kante
const haus = () => 650 * WEITE;                         // Innenkante der Seitenhäuser ab Feldmitte
const balkon = () => 764 * WEITE;                       // Mitte der Balkone
const LICHT = () => { // Lichterkette: Haus, Mauerkrone, Haus
  const ab = Math.max(38, 128 - 3 * TIEFER);
  const P = [[-haus(), ab], [-WAND, 36], [-243, 30], [0, 30], [243, 30], [WAND, 36], [haus(), ab]].map(([x, y]) => [x, KRONE + y]), B = [];
  for (let i = 0; i < P.length - 1; i++) { const [a, b] = [P[i], P[i + 1]], n = i % 5 ? 6 : 5; for (let k = i ? 1 : 0; k <= n; k++) { const u = k / n; B.push([M + a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + Math.sin(u * Math.PI) * (i % 5 ? 17 : 34), k % n === 0]); } }
  return B;
};
function lichterkette(b) {
  const B = LICHT(); b.lineWidth = 4; b.strokeStyle = KONTUR; b.beginPath(); B.forEach(([x, y], i) => (i ? b.lineTo(x, y) : b.moveTo(x, y))); b.stroke();
  for (const [x, y, halt] of B) if (halt) shape(b, ell(x, y, 5), KONTUR, null); else { glow(b, x, y + 9, 24, "255,226,140", 0.5); shape(b, ell(x, y + 9, 6, 8), "#fff0b0", KONTUR, 3.5); }
}
/** Beim Tor leuchtet die Kette in der Farbe des Schützen */
const lichterAn = i => layer("skate-lichter" + i, M - haus(), KRONE + 20, M + haus(), KRONE + 190, b => { for (const [x, y, halt] of LICHT()) if (!halt) { b.fillStyle = `rgba(${TEAM_RGB[i]},.3)`; punkt(b, x, y + 9, 19); shape(b, ell(x, y + 9, 7.5, 9.5), TEAMFARBE[i], KONTUR, 3.5); b.fillStyle = "#fff"; punkt(b, x - 2, y + 6, 2.4); } });

function himmel(b, R) {
  b.fillStyle = lin(b, -270, 240, [[0, "#3c9cc6"], [0.4, "#86cbc8"], [0.7, "#ffe3a3"], [1, "#ffb469"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0 + 20);
  const sx = M - 566 * WEITE; glow(b, sx, 60, 380, "255,240,180", 0.95); b.fillStyle = "#fffbe2"; punkt(b, sx, 60, 46);
  for (const [dx, wy, k] of [[-600, -128, 0.9], [590, -84, 1], [360, -232, 0.8], [-330, -226, 0.7], [1050, -150, 1.2], [-1050, -170, 1.1]]) { // Wolken, von unten angestrahlt
    const x = M + dx * WEITE, y = wy + TIEFER * 0.6, p = c => { for (const [px, py, r] of [[-46, 6, 20], [-18, -10, 28], [18, -14, 32], [48, 3, 22]]) { c.moveTo(x + (px + r) * k, y + py * k); c.arc(x + px * k, y + py * k, r * k, 0, TAU); } c.rect(x - 46 * k, y, 94 * k, 25 * k); };
    b.fillStyle = "#fff4dc"; b.beginPath(); p(b); b.fill(); inside(b, p, () => { b.fillStyle = "rgba(255,150,110,.5)"; b.fillRect(x - 80 * k, y + 10 * k, 160 * k, 30 * k); });
  }
  const stadt = (seed, fuss, hoch, col, licht) => { const q = rng(seed); for (let x = M - 1500; x < M + 1500;) { const w = q(46, 84), h = q(hoch * 0.45, hoch), o = fuss - h; b.fillStyle = col; b.fillRect(x, o, w + 1, h + 200); if (q() < 0.35) { b.beginPath(); b.moveTo(x - 4, o + 1); b.lineTo(x + w / 2, o - 26); b.lineTo(x + w + 4, o + 1); b.fill(); } else if (q() < 0.5) b.fillRect(x + w * 0.6, o - 24, 10, 26); if (licht) { b.fillStyle = licht; for (let fy = o + 14; fy < fuss + 30; fy += 24) for (let fx = x + 9; fx < x + w - 12; fx += 17) if (q() < 0.45) b.fillRect(fx, fy, 8, 11); } x += w; } };
  stadt(11, 180, 190, "#e79a86", null); stadt(37, 190, 120, "#9a5a7c", "#ffd77e");
  const tank = (x, y) => { b.strokeStyle = "#5f3158"; b.lineWidth = 6; b.beginPath(); for (const d of [-20, 0, 20]) { b.moveTo(x + d, y); b.lineTo(x + d * 1.25, y + 70); } b.moveTo(x - 24, y + 48); b.lineTo(x + 22, y + 16); b.stroke(); shape(b, box(x - 28, y - 44, 56, 48, 4), "#7c4168", null); b.fillStyle = "rgba(255,190,130,.35)"; b.fillRect(x - 28, y - 44, 13, 48); shape(b, poly([[x - 35, y - 42], [x, y - 70], [x + 35, y - 42]]), "#5f3158", null); };
  tank(M + 548 * WEITE, 44); tank(M - 1010 * WEITE, 20);
}
function mauer(b) {
  for (const [dx, h] of [[-392, 52], [330, 64]]) { shape(b, box(M + dx, KRONE - h, 60, h + 30, 2), "#a94b3e", KONTUR, 5); b.fillStyle = "rgba(255,190,120,.35)"; b.fillRect(M + dx + 3, KRONE - h, 14, h); shape(b, box(M + dx - 7, KRONE - h - 6, 74, 15, 3), "#e39a68", KONTUR, 5); }
  const l = M - WAND, w = WAND * 2, q = rng(8); shape(b, box(l, KRONE, w, FT - KRONE + 10, 0), linX(b, l, l + w, [[0, "#f08a5a"], [0.5, "#dd7450"], [1, "#c9614c"]]), KONTUR, 6);
  inside(b, box(l + 3, KRONE, w - 6, FT - KRONE + 10, 0), () => {
    for (let i = 0; i < 110; i++) { const zeile = Math.floor(q(0, 26)); b.fillStyle = i % 2 ? "rgba(255,206,150,.2)" : "rgba(120,30,50,.14)"; b.fillRect(l + Math.floor(q(-1, 24)) * 42 + (zeile % 2) * 21, KRONE + zeile * 20, 42, 20); }
    // Farbgrund mit gesprühtem Rand und Nasen
    b.fillStyle = b.strokeStyle = "#ffc88a"; const kante = a => 1 + 0.05 * Math.sin(a * 3 + 1) + 0.035 * Math.sin(a * 7), ort = (a, r) => [M + Math.cos(a) * 436 * r * kante(a), hoehe(52 + Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.8 * 196 * r * kante(a))];
    b.beginPath(); for (let a = 0; a < TAU; a += 0.06) b.lineTo(...ort(a, 1)); b.closePath(); b.fill();
    for (let i = 0; i < 1500; i++) { const [x, y] = ort(q(0, TAU), 0.98 + q() * q() * 0.17); b.globalAlpha = q(0.35, 0.95); punkt(b, x, y, q(0.8, 4.2)); } b.globalAlpha = 1; b.lineCap = "round";
    for (const [dx, len, br] of [[-330, 66, 11], [-262, 34, 8], [-150, 46, 12], [-96, 24, 8], [118, 40, 10], [176, 26, 8], [286, 58, 12], [344, 30, 8]]) { b.lineWidth = br; b.beginPath(); b.moveTo(M + dx, hoehe(190)); b.lineTo(M + dx, hoehe(226 + len * 0.9)); b.stroke(); }
    glow(b, M, hoehe(70), 400, "255,238,196", 0.85, 0.62);
    b.fillStyle = "rgba(255,236,190,.5)"; for (const [x, y, r] of [[-452, 6, 20], [456, 26, 16]]) shape(b, star(M + x, hoehe(y), r, r * 0.45), b.fillStyle, null);   // blasse alte Sterne, weg von der Fahrspur
    b.fillStyle = lin(b, KRONE, KRONE + 40, [[0, "rgba(90,24,60,.4)"], [1, "rgba(90,24,60,0)"]]); b.fillRect(l, KRONE, w, 40); fugen(b);
  });
  shape(b, box(l - 12, KRONE - 12, w + 24, 20, 3), "#ffd9a0", KONTUR, 5);
}
/** Fenster mit Licht, Vorhang und Rahmen; Nullpunkt: Mitte der Unterkante */
function fenster(b, x, y, w, h, vorhang) {
  shape(b, box(x - w / 2 - 5, y - h - 5, w + 10, h + 9, 3), "#fff0d2", KONTUR, 4.5); const glas = box(x - w / 2 + 1, y - h + 1, w - 2, h - 2, 2);
  shape(b, glas, lin(b, y - h, y, [[0, "#ffdf7e"], [1, "#ffb452"]]), KONTUR, 3.5);
  inside(b, glas, () => { b.fillStyle = vorhang; for (const d of [-1, 1]) { b.beginPath(); b.moveTo(x + d * w / 2, y - h); b.lineTo(x + d * w * 0.08, y - h); b.quadraticCurveTo(x + d * w * 0.2, y - h * 0.4, x + d * w / 2, y - h * 0.22); b.fill(); } });
  b.fillStyle = KONTUR; b.fillRect(x - 2, y - h, 4, h); b.fillRect(x - w / 2, y - h * 0.5, w, 3.5);
}
function seitenhaus(b, d, R) {
  const x = M + d * haus(), aus = d < 0 ? R.x0 - 20 : R.x1 + 20, o = d < 0 ? -214 : -188, form = poly([[x, FT + 6], [x, o], [aus, o], [aus, FT + 6]]), [wand, tief, licht] = d < 0 ? ["#8d4f78", "#6b3a66", "#a8638a"] : ["#e3a552", "#b8703f", "#f4c274"];
  shape(b, form, wand, KONTUR, 6);
  inside(b, form, () => {
    const q = rng(60 + d); if (d < 0) for (let i = 0; i < 60; i++) { b.fillStyle = i % 2 ? licht : tief; b.globalAlpha = 0.4; const z = Math.floor(q(0, 26)); b.fillRect(x - Math.floor(q(0, 16)) * 40 - (z % 2) * 20, o + z * 21, 36, 17); } b.globalAlpha = 1;
    if (d > 0) { b.fillStyle = "rgba(176,96,56,.4)"; for (const [dx, y, r] of [[52, 20, 3], [168, 128, 4], [186, -30, 3], [350, 60, 4]]) for (let k = 0; k < r * 3; k++) b.fillRect(x + dx + (k % r) * 25 + (Math.floor(k / r) % 2) * 12, y + Math.floor(k / r) * 13, 22, 10); }
    b.fillStyle = tief; b.fillRect(d < 0 ? x - 20 : x, o, 20, 560);                                    // abgewandte Kante
    b.fillStyle = "rgba(53,25,63,.2)"; b.fillRect(Math.min(x, aus), o, Math.abs(aus - x), 26);       // Schatten unter dem Dach
    b.fillStyle = lin(b, 120, FT, [[0, "rgba(53,25,63,0)"], [1, "rgba(53,25,63,.35)"]]); b.fillRect(Math.min(x, aus), 120, Math.abs(aus - x), 230);
    for (let k = 0; k < 4; k++) BALKON_Y.forEach((y, e) => fenster(b, M + d * (balkon() + k * 190) + (e ? 16 : -20) * d, y - 4, 62, 82, [["#ee6f9f", "#4ab0a8"], ["#f7efe0", "#f2695a"]][e][(k + (d > 0 ? 1 : 0)) % 2]));
  });
  shape(b, box(Math.min(x + (d < 0 ? 12 : -12), aus), o - 14, Math.abs(aus - x) + 12, 22, 3), licht, KONTUR, 5);
  const r = x + d * 34; linienzug(b, [[r, o + 10], [r, 170]], 9, d < 0 ? "#c4b3cf" : "#8f5a3c"); for (const y of [-130, -20, 90]) shape(b, box(r - 9, y, 18, 8, 2), d < 0 ? "#e3d6ea" : "#b27a52", KONTUR, 3.5);   // Regenrohr
}
/** Geländer liegen vor den Kindern: links Balkone mit Blumen, rechts eine Feuertreppe */
function gelaender(b, d) {
  const x = M + d * balkon(), eisen = d < 0 ? "#5b3a72" : "#3d5a78";
  if (d > 0) { linienzug(b, [[x + 78, BALKON_Y[1] + 6], [x + 22, BALKON_Y[0] + 2]], 5, eisen, KONTUR, 5); linienzug(b, [[x + 58, BALKON_Y[1] + 6], [x + 2, BALKON_Y[0] + 2]], 5, eisen, KONTUR, 5); const st = (BALKON_Y[0] - BALKON_Y[1] - 2) / 8; for (let k = 1; k < 8; k++) linienzug(b, [[x + 58 - k * 7, BALKON_Y[1] + 6 + k * st], [x + 78 - k * 7, BALKON_Y[1] + 6 + k * st]], 3, "#8fb0cc", KONTUR, 4); }
  for (const y of BALKON_Y) {
    for (let k = -4; k <= 4; k++) linienzug(b, [[x + k * 20, y - 34], [x + k * 20, y]], d < 0 ? 4 : 3, eisen, KONTUR, 4);
    linienzug(b, [[x - 84, y - 36], [x + 84, y - 36]], 6, d < 0 ? "#b98ad0" : "#8fb0cc", KONTUR, 6); shape(b, box(x - 90, y - 3, 180, 13, 3), d < 0 ? "#e9c9a6" : eisen, KONTUR, 4.5);
  }
  if (d < 0) for (const [bx, y] of [[x + 40, BALKON_Y[0]], [x - 42, BALKON_Y[1]]]) { b.fillStyle = "#4fae72"; for (let k = -3; k <= 3; k++) punkt(b, bx + k * 11, y - 36 - (k & 1) * 6, 11, 9); b.fillStyle = "#ff7b9c"; for (let k = -3; k <= 3; k += 2) punkt(b, bx + k * 11, y - 42, 6); b.fillStyle = "#ffe07a"; for (let k = -2; k <= 2; k += 2) punkt(b, bx + k * 11, y - 45, 5); shape(b, box(bx - 40, y - 34, 80, 17, 4), "#d9684c", KONTUR, 4); }
}
/** Halfpipe im Schnitt: geschwungene Fahrfläche mit Metallrohr an beiden Kanten */
function halfpipe(b) {
  const l = haus() + 60, kurve = z => { z.arc(M - FLACH, DECK, BOGEN, Math.PI, Math.PI / 2, true); z.lineTo(M + FLACH, SOHLE); z.arc(M + FLACH, DECK, BOGEN, Math.PI / 2, 0, true); };
  const holz = z => { z.moveTo(M - l, FT + 9); z.lineTo(M - l, DECK); z.lineTo(M - KANTE, DECK); kurve(z); z.lineTo(M + l, DECK); z.lineTo(M + l, FT + 9); z.closePath(); };
  shape(b, holz, lin(b, DECK, FT, [[0, "#f0b06a"], [1, "#b8694a"]]), KONTUR, 7);
  inside(b, holz, () => {
    b.strokeStyle = "rgba(90,36,46,.28)"; b.lineWidth = 4; b.beginPath(); for (let y = DECK + 36; y < FT; y += 36) { b.moveTo(M - l, y); b.lineTo(M + l, y); } for (const d of [-1, 1]) for (const x of [KANTE + 22, FLACH + 40]) { b.moveTo(M + d * x, DECK); b.lineTo(M + d * x, FT); } b.stroke();
    for (const d of [-1, 1]) { // gemalte Welle in Petrol auf der Seitenwand
      const x = M + d * (KANTE + 40); b.fillStyle = PETROL; b.beginPath(); b.moveTo(M + d * (l + 6), 206); b.lineTo(x + d * 90, 206); b.bezierCurveTo(x + d * 20, 206, x + d * 30, 276, x - d * 40, 268); b.bezierCurveTo(x - d * 90, 262, x - d * 110, 300, x - d * 190, FT + 8); b.lineTo(M + d * (l + 6), FT + 8); b.fill(); b.lineWidth = 4; b.strokeStyle = KONTUR_KRAKE; b.stroke();
      b.fillStyle = PFIRSICH; for (const [dx, y, r] of [[44, 246, 9], [22, 278, 8], [-14, 292, 7], [-50, 292, 6], [-82, 304, 5]]) punkt(b, x + d * dx, y, r);
    }
    b.fillStyle = "rgba(53,25,63,.25)"; b.fillRect(M - l, FT - 6, l * 2, 20);
  });
  b.lineCap = "round"; for (const [w, col] of [[15, KONTUR], [8, "#ffe2b0"]]) { b.lineWidth = w; b.strokeStyle = col; b.beginPath(); kurve(b); b.stroke(); }
  for (const d of [-1, 1]) { linienzug(b, [[M + d * KANTE, DECK], [M + d * l, DECK]], 8, "#ffe2b0"); shape(b, ell(M + d * KANTE, DECK, 10), METALL, KONTUR, 5); b.fillStyle = "#a9bccd"; punkt(b, M + d * KANTE + 2, DECK + 3, 4); }
}
/** Weg des Skaters: s = Strecke ab Mitte, über der Kante fliegt er senkrecht */
function bahn(s) {
  const a = Math.abs(s), d = Math.sign(s), auf = FLACH + BOGEN * Math.PI / 2;
  if (a < FLACH) return { x: M + s, y: SOHLE - 4, rot: 0, luft: 0 };
  if (a < auf) { const w = (a - FLACH) / BOGEN; return { x: M + d * (FLACH + Math.sin(w) * BOGEN - Math.sin(w) * 4), y: DECK + Math.cos(w) * BOGEN - Math.cos(w) * 4, rot: -d * w, luft: 0 }; }
  const h = a - auf; return { x: M + d * (KANTE - 4), y: DECK - h, rot: -d * (Math.PI / 2 - smooth(h / 110) * 1.15), luft: h };
}
function skater(c, s, zug, auf) {
  const t = s.calm ? 2 : s.t, ph = [-2.8, -0.3], ort = (k, z) => bahn(Math.sin(z * 1.2 + ph[k]) * (596 + zug * 190)), P = [ort(0, t), ort(1, t)];
  if (!s.calm && !P[0].rot && !P[1].rot) P[1].y -= 74 * smooth((190 - Math.abs(P[0].x - P[1].x)) / 150);   // beim Begegnen springt der eine über den anderen
  P.forEach((p, k) => {
    const v = Math.cos(t * 1.2 + ph[k]); if (zug) for (let j = 5; j > 0; j--) { const h = ort(k, t - j * 0.09); if (h.luft || p.luft) setze(c, nebel(TEAM_RGB[s.goalI]), h.x, h.y - 8, 0.46 - j * 0.044, 0.5 - j * 0.046, 1.1 - j * 0.16); }
    kind(c, p.x, p.y, 0.56 + 0.36 * KRAKE_GR, k, { ball: s.view && s.view.b, rot: p.rot, dir: v > 0 ? 1 : -1, hocke: p.luft ? 1 : 1 - Math.min(1, Math.abs(p.rot)), auf, brett: k ? "#7ccf7f" : "#ee6f9f" });
  });
}
function waesche(c, t) {
  const a = [M - haus(), 10 + TIEFER * 0.55], b = [M - WAND, -22 + TIEFER * 0.55], n = 3, hang = u => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + Math.sin(u * Math.PI) * 14];
  c.lineWidth = 3.5; c.strokeStyle = KONTUR; c.beginPath(); for (let i = 0; i <= 8; i++) c[i ? "lineTo" : "moveTo"](...hang(i / 8)); c.stroke();
  for (let i = 0; i < n; i++) { const [x, y] = hang(0.2 + i * 0.3); c.save(); c.translate(x, y); c.rotate(Math.sin(t * 1.7 + i * 0.9) * 0.09); if (i === 1) for (const d of [-1, 1]) shape(c, box(d * 9 - 5, -2, 11, 30, [2, 2, 6, 6]), "#fff3d6", KONTUR, 3.5); else shape(c, poly([[-11, -2], [11, -2], [21, 8], [14, 16], [11, 13], [12, 38], [-12, 38], [-11, 13], [-14, 16], [-21, 8]]), i ? "#4b93e0" : "#f2695a", KONTUR, 3.5); c.restore(); }
}
/** Betonhof: gegossene Platten mit Fugen, Rollspuren und alte Farbe am Rand */
function hof(b, R, pitch, fieldLines, front) {
  const weit = 1500 * WEITE, REIHEN = [FT, 366, 424, 520, 690, Math.max(960, R.y1)], platte = 420 * WEITE, linie = (dx, y0, y1) => { b.moveTo(boden(dx, y0), y0); b.lineTo(boden(dx, y1), y1); };
  b.fillStyle = "#c2aaa8"; b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); pitch(b, R, "#cdb3a8", "#cdb3a8", null);
  b.save(); b.beginPath(); b.rect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); b.clip();
  const q = rng(41); // einzelne Platten heller oder dunkler, feine Körnung
  for (let z = 0; z < 5; z++) for (let n = -5; n < 5; n++) { const ton = q(); if (ton < 0.4) continue; const [y0, y1] = [REIHEN[z], REIHEN[z + 1]], [l, r] = [(n - 0.5) * platte, (n + 0.5) * platte]; shape(b, poly([[boden(l, y0), y0], [boden(r, y0), y0], [boden(r, y1), y1], [boden(l, y1), y1]]), ton < 0.7 ? "rgba(255,240,226,.12)" : "rgba(96,66,110,.07)", null); }
  for (let i = 0; i < 420; i++) { const y = FT + (R.y1 - FT) * q() ** 1.4; b.fillStyle = i % 2 ? "rgba(90,60,96,.16)" : "rgba(255,246,234,.26)"; punkt(b, M + q(-weit, weit), y, q(1.2, 3), 1.2); }
  for (const [dy, w, col] of [[2.5, 2.5, "rgba(255,244,230,.3)"], [0, 3, "rgba(84,54,92,.26)"]]) { b.lineWidth = w; b.strokeStyle = col; b.beginPath(); for (const y of REIHEN.slice(1, 5)) { b.moveTo(R.x0, y + dy); b.lineTo(R.x1, y + dy); } for (let n = -5; n <= 5; n++) linie((n + 0.5) * platte + dy, FT, R.y1); b.stroke(); }
  // Rollspuren: je zwei schmale Bögen
  b.lineCap = "round"; b.lineWidth = 4; b.strokeStyle = "rgba(74,48,88,.17)"; b.beginPath();
  for (const [p0, p1, p2, p3] of [[[-640, 352], [-420, 520], [-60, 420], [210, 372]], [[690, 420], [430, 392], [360, 560], [40, 520]], [[-560, 700], [-420, 590], [-250, 560], [-110, 596]]]) for (const e of [0, 11]) { const p = ([dx, y]) => [boden(dx * WEITE, y), y + e]; b.moveTo(...p(p0)); b.bezierCurveTo(...p(p1), ...p(p2), ...p(p3)); }
  b.stroke();
  // kühler, weicher Schatten der Häuser und der Halfpipe
  b.fillStyle = linX(b, M - 900 * WEITE, M + 900 * WEITE, [[0, "rgba(92,74,170,.28)"], [0.2, "rgba(92,74,150,0)"], [0.68, "rgba(92,74,150,0)"], [1, "rgba(92,74,170,.32)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT);
  b.fillStyle = lin(b, FT, FT + 60, [[0, "rgba(72,48,120,.42)"], [1, "rgba(72,48,120,0)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 60);
  for (const [dx, y, k, col] of [[-640, 380, 0.75, "#f0568c"], [-655, 690, 1.2, "#ffbe3d"], [650, 386, 0.8, PETROL], [660, 694, 1.25, "#f0568c"], [-1120, 470, 1.2, "#f0568c"], [1130, 440, 1.2, PETROL]]) {
    const x = boden(dx * WEITE, y), T = [...Array(9)].map((_, j) => { const w = j / 9 * TAU + q(-0.3, 0.3), f = q(0.9, 1.5); return [x + Math.cos(w) * 62 * k * f, y + Math.sin(w) * 15 * k * f, q(5, 14) * k, q(2.4, 5) * k]; });
    b.globalAlpha = 0.82; b.fillStyle = b.strokeStyle = col; b.beginPath(); b.ellipse(x, y, 60 * k, 14 * k, 0, 0, TAU); for (const [px, py, rx, ry] of T) { b.moveTo(px + rx, py); b.ellipse(px, py, rx, ry, 0, 0, TAU); } b.fill();
    b.globalAlpha = 0.4; b.fillStyle = "#fff"; punkt(b, x - 20 * k, y - 6 * k, 17 * k, 2.6 * k); b.globalAlpha = 1;
  }
  b.restore(); fieldLines(b, "rgba(255,252,240,.95)", R); front(b, R, "", "#3a2140", "", true);
}

// ---------- Rampen ----------
/** Sperrholzrampe genau auf der Kante der Physik: Alles liegt innerhalb des Umrisses. Kleine Rampen tragen Platten, Farbstreifen und Tupfen */
function rampe(b, { top, L, R, h }) {
  const a = -top / 2, e = top / 2, x0 = a - L, x1 = e + R, y = G - h, gross = top + L + R > 220, form = poly([[x0, G + 3], [x0, G], [a, y], [e, y], [x1, G], [x1, G + 3]]), kante = [[x0, G], [a, y], [e, y], [x1, G]];
  inside(b, form, () => {
    b.fillStyle = lin(b, y, G, [[0, "#ffc25e"], [1, "#e0822f"]]); b.fillRect(x0, y, x1 - x0, h + 4);
    b.fillStyle = PETROL; b.beginPath(); b.moveTo(x0, G + 4);
    if (gross) { b.bezierCurveTo(-70, G - 8, -86, y + 14, -34, y + 20); b.bezierCurveTo(-8, y + 24, -14, y + 42, -30, y + 38); b.bezierCurveTo(-20, y + 62, 30, G - 2, x1, y + h * 0.55); } else { b.lineTo(x0, G - h * 0.34); b.quadraticCurveTo((x0 + x1) / 2, G - h * 0.5, x1, G - h * 0.34); }
    b.lineTo(x1, G + 4); b.closePath(); b.fill(); b.lineWidth = 3.5; b.strokeStyle = KONTUR_KRAKE; b.stroke();
    b.fillStyle = PFIRSICH; for (const [x, dy, r] of gross ? [[-62, 14, 4.5], [-34, 11, 5], [0, 10, 5.5], [34, 11, 5], [64, 12, 4.5]] : [[-20, 8, 3], [0, 9, 3.6], [20, 8, 3]]) punkt(b, x + (gross ? 0 : (x0 + x1) / 2), G - dy, r);
    if (gross) shape(b, star(30, y + 27, 11, 5), "#ee4f7d", KONTUR_KRAKE, 3);
    else { b.lineWidth = 2.5; b.strokeStyle = "rgba(110,48,40,.5)"; b.beginPath(); for (const d of [-1, 1]) { const x = (a + e) / 2 + d * Math.max(top * 0.3, 9); b.moveTo(x, y); b.lineTo(x, G - h * 0.42); } b.stroke(); }
    // Fahrkante: dunkel, helles Metall, dunkel. Doppelte Breite, weil die äußere Hälfte abgeschnitten wird
    for (const [w, col] of [[26, INK], [19, "#ffe9c4"], [6, INK]]) { b.lineWidth = w; b.strokeStyle = col; b.lineJoin = "round"; b.beginPath(); kante.forEach(([x, z], i) => (i ? b.lineTo(x, z) : b.moveTo(x, z))); b.stroke(); }
    b.fillStyle = INK; b.fillRect(x0, G, x1 - x0, 4);
  });
  // Metallkante, läuft an beiden Seiten ein Stück die Schräge hinunter
  const m = Math.min(0.24, 18 / h), rohr = [[a - L * m, y + h * m + 5], [a, y + 5], [e, y + 5], [e + R * m, y + h * m + 5]];
  inside(b, form, () => linienzug(b, rohr, 6, METALL, INK, 5));
}

// Zuschauer: Seite, Balkon oder Rampe (Stock, Ort), wer, Brett unter dem Arm
const BALKON = [[-1, 0, 34, 2], [-1, 1, -30, 4], [1, 0, -48, 5], [1, 1, -30, 3, "#ffd34f"]], DECKS = [[-1, 34, 6, "#ee4f7d"], [-1, 84, 7], [1, 36, 8]];
// Reihenfolge: erst die Balkone mit ihren Geländern, nach der Halfpipe (vorn) die Kinder und der Hund an der Rampe
function zuschauer(c, t, ball, an, zug, vorn) {
  const hops = (n, h) => zug * Math.abs(Math.sin(t * 7 + n * 1.7)) * h;
  if (!vorn) {
    BALKON.forEach(([d, st, dx, wer, arm], n) => {
      const x = M + d * (balkon() + dx), y = BALKON_Y[st];
      kind(c, x, y - 2 - hops(n, 9), 1.02, wer, { ball, auf: an, dir: -d, arm });
      blit(c, layer(`skate-gelaender${n}`, x - 46, y - 56, x + 46, y + 12, b => gelaender(b, d)));   // nur das Stück vor dem Kind, der Rest steht im Hintergrund
    });
    return;
  }
  if (WEITE < 0.9 && TIEFER) return;   // schmales Feld im breiten Bild: Dort hängen die Balkone schon vor der Rampe
  DECKS.forEach(([d, dx, wer, arm], n) => kind(c, M + d * (KANTE + dx), DECK - 4 - hops(n, 15), 0.96, wer, { ball, auf: an, dir: -d, arm }));
  hund(c, M + KANTE + 90, DECK - 4 - hops(4, 12), 0.95, t, ball, an);
}
const jubel = g => smooth(g / 0.3) * smooth((JUBEL - g) / 0.6);
/** Lichterkette in der Farbe des Schützen */
function jubellichter(c, i, an) { c.save(); c.globalAlpha = an; blit(c, lichterAn(i)); c.restore(); }
/** Bewegter Hof; für Grafik „Schnell“ und Vorschaubilder einmal ruhend im Hintergrund */
function szene(c, s) {
  const t = s.calm ? 2 : s.t, an = jubel(s.goalT), zug = s.calm ? 0 : an, ball = s.view ? s.view.b : null, auf = an > 0.4 ? 1 : 0, k = haltung(s, an);
  if (an) jubellichter(c, s.goalI, an);
  kleckse(c, s, false); spruehen(c, s, k, true); c.save(); c.beginPath(); c.rect(M - WAND, KRONE - 60, WAND * 2, SOHLE - 7 - KRONE + 60); c.clip(); krake(c, k, s.goalI); c.restore();   // die Halfpipe steht davor
  spruehen(c, s, k, false);
  if (haus() - WAND > 90 && TIEFER < 60) waesche(c, t);
  zuschauer(c, t, ball, auf, zug, false); zuschauer(c, t, ball, auf, zug, true);
  skater(c, s, zug, auf); kleckse(c, s, true); fliegendeKleckse(c, s, k.dosen);
}
/** Grafik „Schnell“: das Nötigste über dem ruhenden Bild. Die äußeren Dosen sprühen kurz, damit nichts über die Kinder zieht */
function sparsam(c, s) {
  const an = jubel(s.goalT), { dosen, ball, y0 } = haltung({ ...s, calm: true }, an);
  if (an) {
    jubellichter(c, s.goalI, an); kleckse(c, s, false);
    const kraft = druck(s.goalT); if (kraft > 0) for (const d of dosen.slice(0, 4)) strahl(c, d, TEAM_RGB[s.goalI], 0.4 + 0.3 * kraft, kraft);
    for (const d of dosen) setzeDose(c, d, TEAMFARBE[s.goalI], an);
  }
  imKopf(c, ball, b => { augen(c, y0, b, RUHE, 0, smooth((an - 0.4) / 0.5)); if (an > 0.3) mund(c, 143 + y0, Math.max(an, 0.5), RUHE); });
  kleckse(c, s, true); fliegendeKleckse(c, s, dosen);
}
export default ({ pitch, fieldLines, front }) => ({
  bg(b, R) { frisch(R); himmel(b, R); mauer(b); for (const d of [-1, 1]) { seitenhaus(b, d, R); gelaender(b, d); } lichterkette(b); halfpipe(b); hof(b, R, pitch, fieldLines, front); },
  mid(c, s) { frisch(s); szene(c, s); },
  lite(c, s) { frisch(s); sparsam(c, s); },
  obs(c, o, q) {
    if (o.t !== "ramp") return false;
    c.fillStyle = "rgba(53,25,80,.28)"; punkt(c, q.x, G + 4, (o.top + o.L + o.R) / 2 + 12, 8);
    blit(c, layer(`skate-rampe${o.top}|${o.L}|${o.R}|${o.h}`, -o.top / 2 - o.L - 4, G - o.h - 6, o.top / 2 + o.R + 4, G + 6, b => rampe(b, o)), q.x); return true;
  },
  air(c, s) { // Sprühstaub: wenige weiche Tupfer, beim Tor dichter und in der Farbe des Schützen
    if (s.calm) return;
    const mitte = W / 2, t = s.t, an = smooth(s.goalT / 0.6) * smooth((JUBEL - s.goalT) / 0.8);
    for (let i = 0; i < (an ? 15 : 8); i++) {
      const [u, v] = streu(i + 1), x = s.x0 + ((u + t * 0.012) % 1) * (s.x1 - s.x0), y = -90 + ((v + t * (i < 8 ? 0.008 : 0.05)) % 1) * 380 + Math.sin(t * 0.8 + i) * 12;
      if (Math.abs(x - mitte) > 190) setze(c, tupfer(an ? TEAM_RGB[s.goalI] : ["255,236,170", "255,150,120", "150,232,215"][i % 3]), x, y, 0.5 + (i % 3) * 0.3, undefined, an ? an * 0.8 : 0.6);
    }
  },
});
