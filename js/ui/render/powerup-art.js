// Power-ups als Sticker: Der Umriss zeigt die Familie (Zackenstern Angriff, Schild Abwehr, Pfeil Tempo, Wolke Chaos,
// Krone Gold), der farbige Gegenstand (powerup-dinge.js) das einzelne Power-up. Dazu runde Abzeichen mit einfachem Zeichen und
// Ablauf-Ring, fliegender Gegenstand und Zacken-Knall. Alles einmal vorgezeichnet (layers.js), im Bild nur kopiert.
import { POWERUPS, PU_FAM } from "../../content/config.js";
import { blit, layer } from "./layers.js";
import { INK, TAU, circ, shade } from "./paint.js";
import { ding, zeichen } from "./powerup-dinge.js";

/** Helle Zweitfarbe der Familie (Glanz, Teilchen) */
export const FAM_HI = { atk: "#ffd36b", def: "#c9f2ff", mov: "#d9ffe9", chaos: "#ffc2f4", gold: "#fff4b8" };
export const famOf = k => (POWERUPS[k] ? POWERUPS[k].fam : "gold");
export const famCol = fam => PU_FAM[fam] || PU_FAM.gold;

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
/** Farbe mit Deckkraft aus #rrggbb */
export function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }

// Reduzierte Bewegung (System): kein Flackern, nur sanftes Pulsieren. Allgemein pulsiert nichts schneller als 3 Hz.
const mq = globalThis.matchMedia ? globalThis.matchMedia("(prefers-reduced-motion: reduce)") : null;   // i18n-ok: Media-Query
let reduce = !!(mq && mq.matches);
if (mq && mq.addEventListener) mq.addEventListener("change", e => { reduce = e.matches; });
/** Weniger Bewegung gewünscht (System): kein Wackeln, keine Blitze, weniger Teilchen */
export const reducedMotion = () => reduce;
/** Deckkraft für „läuft gleich ab“: weiches Pulsieren mit 2,5 Hz, bei weniger Bewegung langsam und schwach */
export const endPulse = t => (reduce ? 0.8 + 0.15 * Math.cos(t * TAU * 0.8) : 0.62 + 0.38 * Math.cos(t * TAU * 2.5));

/** Stern mit 4 Zacken als Teilpfad (ohne beginPath: mehrere Sterne in einem Pfad, eine Füllung), rot: Drehung */
export function starPath(c, x, y, r, rot = 0) {
  for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * 0.38 : r, a = i * Math.PI / 4 - Math.PI / 2 + rot; c[i ? "lineTo" : "moveTo"](x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  c.closePath();
}
/** Gefüllter Stern mit 4 Zacken, rot: Drehung */
export function star(c, x, y, r, col, rot = 0) { c.beginPath(); starPath(c, x, y, r, rot); c.fillStyle = col; c.fill(); }

// ---------- Umriss der Familie: Linienzug mit Radius etwa 1 ----------
const kurve = (p, n = 8) => { const out = []; for (let i = 1; i <= n; i++) { const u = i / n, v = 1 - u; out.push([0, 1].map(d => v * v * v * p[0][d] + 3 * v * v * u * p[1][d] + 3 * v * u * u * p[2][d] + u * u * u * p[3][d])); } return out; };
const spiegeln = r => [...r, ...r.slice(1, -1).reverse().map(([x, y]) => [-x, y])];
const zacken = (n, aussen, innen) => Array.from({ length: n * 2 }, (_, i) => { const a = i * Math.PI / n - Math.PI / 2, r = i % 2 ? innen : aussen; return [Math.cos(a) * r, Math.sin(a) * r]; });
const FORM = {
  atk: zacken(9, 1.34, 0.95),
  def: spiegeln([[0, -1.16], ...kurve([[0, -1.16], [0.35, -0.92], [0.7, -0.9], [1.04, -0.92]], 4), ...kurve([[1.04, -0.92], [1.14, 0.2], [0.78, 0.9], [0, 1.26]])]),
  mov: [[0, -0.98], [0.62, -0.98], [1.38, 0], [0.62, 0.98], [-1.16, 0.98], [-0.72, 0], [-1.16, -0.98]],
  chaos: Array.from({ length: 70 }, (_, i) => { const a = i / 70 * TAU - Math.PI / 2, r = 0.94 + 0.26 * Math.abs(Math.cos(a * 3.5 + Math.PI * 1.75)); return [Math.cos(a) * r, Math.sin(a) * r]; }),
  gold: spiegeln([[0, -1.42], [0.2, -1.3], [0.17, -1.12], [0.5, -0.36], [1.12, -0.82], [1.16, -1.02], [1.36, -1.02], [1.42, -0.8], [1.26, -0.68], [1.06, 0.62], [1.12, 0.96], [0, 1.04]]),
};
/** Umriss der Familie als Pfad, Radius r um den Ursprung */
export function form(c, fam, r) { c.beginPath(); for (const [x, y] of FORM[fam]) c.lineTo(x * r, y * r); c.closePath(); }
// Grund hinter dem Gegenstand [oben, unten], deutlich heller oder dunkler als die Dinge der Familie; Platz des Gegenstands [x, y, Größe]
const GRUND = { atk: ["#fffbe6", "#ffd98a"], def: ["#f4fdff", "#a6e0ff"], mov: ["#fbfff0", "#b4f5be"], chaos: ["#6a35c4", "#35136f"], gold: ["#a3203f", "#6e0f33"] };
const PLATZ = { atk: [0, -0.02, 0.76], def: [0, -0.02, 0.76], mov: [0.1, 0, 0.78], chaos: [0, 0, 0.8], gold: [0, 0.1, 0.66] };

/**
 * Zeichnung mit gemeinsamem Stanzrand: außen Tinte, darin Weiß, beides folgt der Silhouette von draw. Nur zum
 * Vorzeichnen in eine Ebene (die ganze Fläche von c wird kopiert). weiss, tinte: Randbreiten; schatten: [x, y] Versatz
 */
export function gestanzt(c, draw, { weiss, tinte, schatten = null, rand = "#fff" }) {
  const T = c.getTransform(), { width, height } = c.canvas;
  const neu = () => { const cv = document.createElement("canvas"); cv.width = width; cv.height = height; return cv.getContext("2d", { willReadFrequently: true }); };
  const bild = neu(); bild.setTransform(T); bild.lineJoin = bild.lineCap = "round"; draw(bild);
  // Silhouette von q um r verbreitern: zwölf versetzte Kopien reichen bei diesen schmalen Rändern
  const breiter = (q, r, col) => {
    const z = neu(); for (let i = 0; i < 12; i++) z.drawImage(q.canvas, Math.cos(i / 12 * TAU) * r * T.a, Math.sin(i / 12 * TAU) * r * T.a);
    z.globalCompositeOperation = "source-in"; z.fillStyle = col; z.fillRect(0, 0, width, height); return z;
  };
  const innen = breiter(bild, weiss, rand), aussen = breiter(innen, tinte, INK);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  if (schatten) { c.globalAlpha = 0.4; c.drawImage(aussen.canvas, schatten[0] * T.a, schatten[1] * T.a); c.globalAlpha = 1; }
  for (const q of [aussen, innen, bild]) c.drawImage(q.canvas, 0, 0);
  c.restore();
}

/** Fläche des Umrisses: Familienfarbe mit Lichtkante oben links, dunkler Unterkante, Punkten am Rand und ruhigem Grund */
function flaeche(c, fam, r) {
  const F = famCol(fam), kante = c.createLinearGradient(-r, -r, r, r), grund = c.createLinearGradient(0, -r, 0, r);
  c.save(); form(c, fam, r); c.fillStyle = F; c.fill(); c.clip();
  c.beginPath(); c.rect(-2 * r, r * 0.25, 4 * r, 2 * r);
  for (let i = -9; i < 10; i++) for (let j = 0; j < 2; j++) { const x = (i + j / 2) * r * 0.2, y = r * (0.16 - j * 0.13); c.moveTo(x + r, y); c.arc(x, y, r * (0.065 - j * 0.02), 0, TAU); }
  c.fillStyle = shade(F, -0.26); c.fill();
  kante.addColorStop(0, "rgba(255,255,255,.75)"); kante.addColorStop(0.36, "rgba(255,255,255,0)"); kante.addColorStop(0.6, "rgba(20,10,60,0)"); kante.addColorStop(1, "rgba(20,10,60,.45)");
  form(c, fam, r); c.lineWidth = r * 0.17; c.strokeStyle = kante; c.stroke(); c.restore();
  GRUND[fam].forEach((col, i) => grund.addColorStop(i, col));
  // Zacken und Kronenspitzen bleiben ganz in der Familienfarbe
  c.save(); if (fam === "gold") { c.beginPath(); c.rect(-2 * r, -r * 0.24, 4 * r, 3 * r); c.clip(); }
  if (fam === "atk") circ(c, 0, 0, r * 0.88); else form(c, fam, r * (fam === "gold" ? 0.82 : 0.74));
  c.fillStyle = grund; c.fill(); c.restore();
}
function setzDing(c, k, r, gr = 1) { const [x, y, s] = PLATZ[famOf(k)]; c.save(); c.translate(x * r, y * r); c.scale(s * r * gr, s * r * gr); ding(c, k); c.restore(); }
/** Fahrtstreifen hinter dem Tempo-Pfeil: gehören mit zur Silhouette */
function streifen(c, r) {
  for (const [y, x0, x1] of [[-0.6, -1.62, -1.2], [0, -1.5, -0.95], [0.6, -1.62, -1.2]]) {
    c.beginPath(); c.moveTo(x0 * r, y * r); c.lineTo(x1 * r, y * r); c.lineWidth = r * 0.36; c.strokeStyle = INK; c.stroke(); c.lineWidth = r * 0.2; c.strokeStyle = famCol("mov"); c.stroke();
  }
}

const RAND = 2.05;   // Platz um den Sticker in Radien (Stanzrand, Schatten, Fahrtstreifen)
const stickerBild = (k, r) => layer("pu-" + k + r, -r * RAND, -r * RAND, r * RAND, r * RAND, c => gestanzt(c, x => {
  if (famOf(k) === "mov") streifen(x, r);
  flaeche(x, famOf(k), r); form(x, famOf(k), r); x.lineWidth = r * 0.08; x.strokeStyle = INK; x.stroke();
  setzDing(x, k, r, 1.08);
}, { weiss: r * 0.12, tinte: r * 0.1, schatten: [r * 0.09, r * 0.16] }));

/** Power-up in der Luft, Radius R; wippt und atmet leicht. o: { alpha, s (Größe 0..1) } */
export function drawOrb(c, k, x, y, R, t, { alpha = 1, s = 1 } = {}) {
  const w = reduce ? 0 : Math.sin(t * 2.2), q = 1 + w * 0.035;
  c.save(); c.globalAlpha *= alpha; c.translate(x, y); c.rotate(w * 0.07); c.scale(s * q, s * (2 - q)); blit(c, stickerBild(k, R)); c.restore();
}
/** Gegenstand allein, mit Stanzrand, halbe Kantenlänge r: Ebene für drawDing. Früh aufgerufen zeichnet sie vor (kein Stocken) */
export const dingBild = (k, r) => layer("puding-" + k + r, -r * 1.7, -r * 1.7, r * 1.7, r * 1.7, q => gestanzt(q, z => { z.scale(r, r); ding(z, k); }, { weiss: r * 0.16, tinte: r * 0.13 }));
/** Gegenstand, der beim Einsammeln zum Ziel fliegt */
export function drawDing(c, k, x, y, r) { blit(c, dingBild(k, r), x, y); }
/** Comic-Knall in Familienfarbe (Einsammeln), Radius r; der Kern ist sonst dunkel, damit ein Ball davor sichtbar bleibt */
export function drawKnall(c, fam, x, y, r, s, alpha, kern = shade(famCol(fam), -0.55)) {
  c.save(); c.globalAlpha *= alpha; c.translate(x, y); c.scale(s, s);
  blit(c, layer("puknall-" + fam + r + kern, -r * 1.3, -r * 1.3, r * 1.3, r * 1.3, q => {
    for (const [f, col] of [[1, famCol(fam)], [0.72, FAM_HI[fam]], [0.46, kern]]) {
      q.beginPath(); zacken(12, 1, 0.68).forEach(([u, v], i) => { const z = i % 4 ? 0.88 : 1.12; q.lineTo(u * r * f * z, v * r * f * z); }); q.closePath();
      if (f === 1) { q.lineWidth = r * 0.24; q.strokeStyle = INK; q.stroke(); q.lineWidth = r * 0.13; q.strokeStyle = "#fff"; q.stroke(); }
      q.fillStyle = col; q.fill();
    }
  }));
  c.restore();
}

// Größe und Versatz des Familienumrisses hinter der Scheibe: Zacken, Spitzen und Bögen schauen ringsum heraus
const BADGE_FORM = { atk: [1.08, 0], def: [1.18, 0.02], mov: [1.16, 0], chaos: [1.16, 0], gold: [1.12, -0.06] };
/**
 * Abzeichen: Umriss der Familie, darauf eine Scheibe mit einfachem Zeichen, der Ablauf-Ring (left 0..1) läuft außen herum. Unter 20 %
 * wechselt er mit 2 Hz nach Gelb (weniger Bewegung: bleibt gelb), in der letzten Sekunde (last) pulsiert das Abzeichen weich.
 */
export function drawBadge(c, k, x, y, r, left, t, last = false) {
  c.save(); if (last) c.globalAlpha *= endPulse(t);
  c.translate(x, y);
  blit(c, layer("pubadge-" + k + r, -r * 1.7, -r * 1.7, r * 1.7, r * 1.7, q => {
    const F = famOf(k), g = BADGE_FORM[F]; q.lineJoin = "round";
    q.save(); q.translate(0, g[1] * r); form(q, F, r * g[0]); q.lineWidth = r * 0.26; q.strokeStyle = INK; q.stroke(); q.fillStyle = shade(famCol(F), 0.12); q.fill(); q.restore();
    circ(q, 0, 0, r * 1.08); q.fillStyle = INK; q.fill();
    circ(q, 0, 0, r * 0.84); q.fillStyle = shade(famCol(famOf(k)), -0.12); q.fill(); q.scale(r * 0.76, r * 0.76); zeichen(q, k);
  }, 1.3));
  c.beginPath(); c.arc(0, 0, r * 0.96, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(left, 0, 1));
  c.lineCap = "butt"; c.lineWidth = r * 0.17; c.strokeStyle = left < 0.2 && (reduce || Math.sin(t * TAU * 2) > 0) ? "#ffd02b" : "#fff";
  c.stroke(); c.restore();
}
