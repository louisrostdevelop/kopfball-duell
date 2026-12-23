// Gesicht Sternaugen: eine Sternschnuppe saust jubelnd los. Einheit = r
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";
const L = 0.08, RAND = 0.055, cl = x => Math.max(0, Math.min(1, x)), glatt = x => (x = cl(x), x * x * (3 - 2 * x));
/** Weißer Sticker-Rand unter allen Teilen der Silhouette */
const rand = (c, ...teile) => { c.strokeStyle = "#fff"; c.lineWidth = L + RAND * 2; for (const p of teile) { p(c); c.stroke(); } };
/** Fläche mit Licht oben links, Schattensichel unten rechts und Kontur; muster zeichnet beschnitten */
function teil(c, p, [hell, col, dunkel], muster, sx = 0.05, sy = 0.09) {
  p(c); c.fillStyle = dunkel; c.fill(); c.save(); c.clip(); c.save(); c.translate(-sx, -sy); p(c);
  if (hell === col) c.fillStyle = col;
  else { const g = c.createRadialGradient(-0.35, -0.45, 0.05, -0.1, -0.1, 1.05); g.addColorStop(0, hell); g.addColorStop(0.6, col); c.fillStyle = g; }
  c.fill(); c.restore(); if (muster) muster(c); c.restore(); p(c); stroke(c, L);
}
const oval = (c, x, y, a, b, w, col) => { c.beginPath(); c.ellipse(x, y, a, b, w, 0, TAU); c.fillStyle = col; c.fill(); };
const punkt = (c, x, y, r, col) => { circ(c, x, y, r); c.fillStyle = col; c.fill(); };
const glanz = (c, x, y, w = -0.7) => { oval(c, x, y, 0.12, 0.055, w, "rgba(255,255,255,.85)"); punkt(c, x - 0.13, y + 0.13, 0.035, "rgba(255,255,255,.85)"); };
const linie = (c, lw, col, x, y, ...p) => { c.beginPath(); c.moveTo(x, y); p.length === 2 ? c.lineTo(...p) : c.quadraticCurveTo(...p); c.lineWidth = lw; c.strokeStyle = col; c.stroke(); };
/** Runder Stern aus Ecken [Winkel ab oben, Radius], z = Rundung */
const stern = (ecken, z) => c => {
  const e = ecken.map(([a, R]) => [Math.sin(a) * R, -Math.cos(a) * R]), n = e.length, mid = i => [(e[i % n][0] + e[(i + 1) % n][0]) / 2, (e[i % n][1] + e[(i + 1) % n][1]) / 2];
  c.beginPath(); c.moveTo(...mid(n - 1)); e.forEach((p, i) => c.arcTo(...p, ...mid(i), i % 2 ? z * 0.6 : z)); c.closePath();
};
const zacken = (n, R, q, z) => stern(Array.from({ length: n * 2 }, (_, i) => [i * Math.PI / n, i % 2 ? q : R]), z);
const AUGE = zacken(5, 1, 0.47, 0.07), FUNKE = zacken(4, 1, 0.34, 0.05);
const GOLD = ["#fff6a8", "#ffce2e", "#f08a12"];
const setz = (c, x, y, s, w, f) => { c.save(); c.translate(x, y); c.rotate(w); c.scale(s, s); f(c); c.restore(); };
/** Sternauge mit wanderndem Funkeln */
const sternauge = (c, x, y, s, w, f) => {
  setz(c, x, y, s, w, c => { AUGE(c); c.lineWidth = 0.1 / s; c.strokeStyle = INK; c.stroke(); c.fillStyle = "#ff2f86"; c.fill(); });
  setz(c, x - s * 0.2, y - s * 0.12, s * (0.4 + 0.1 * f), f * 0.6, c => { FUNKE(c); c.fillStyle = "#fff"; c.fill(); }); punkt(c, x + s * 0.28, y + s * 0.26, s * 0.11, "#ffc2dc");
};
/** Großer Lachmund mit Zahnreihe und Zunge */
function lachen(c, y, b, h) {
  const p = c => { c.beginPath(); c.moveTo(-b, y); c.quadraticCurveTo(0, y + h * 0.16, b, y); c.bezierCurveTo(b * 0.95, y + h * 1.25, -b * 0.95, y + h * 1.25, -b, y); c.closePath(); };
  p(c); c.fillStyle = "#7a1f3b"; c.fill(); c.save(); c.clip(); oval(c, 0, y + h * 0.98, b * 0.62, h * 0.42, 0, "#ff6f91"); c.fillStyle = "#fff"; c.fillRect(-b, y - 0.05, b * 2, 0.05 + h * 0.3); c.restore(); p(c); stroke(c, 0.07);
}
const SCHWEIF = [["#5fe0ff", -0.25, 0.92], ["#ff7ab8", 0.25, 0.92], ["#fff27a", 0, 1.08]], FLUG = [["#5fe0ff", -0.62, -0.5, 0], ["#ff7ab8", 0.58, 0.54, 0.5]]; // Farbe, Versatz, Länge; Farbe, Ziel, Phase

const jubel = { idee: "Sternschnuppe saust mit hochgerissenen Zacken los, bunter Schweif flattert hinterher", draw(c, r, t = 0) {
  const T = 1.3, w = t / T * TAU, h = 0.5 + 0.5 * Math.cos(w), wackel = Math.sin(w * 2) * 0.05; // h: 1 = vorn im Schuss, 0 = holt aus
  c.save(); c.scale(r * 0.96, r * 0.96); c.lineJoin = c.lineCap = "round";
  for (const [col, x, y, p] of FLUG) { // zwei Sternchen fliegen aus dem Stern in die freien Ecken und schrumpfen dort
    const u = (t / T + 0.45 + p) % 1, s = 0.19 * glatt((1 - u) * 3.5), weg = 1 - (1 - u) ** 3;
    if (s > 0.05) setz(c, 0.1 + (x - 0.1) * weg, y * weg, s, u * 2.5, c => { AUGE(c); c.strokeStyle = "#fff"; c.lineWidth = 0.18 / s; c.stroke(); stroke(c, 0.1 / s); c.fillStyle = col; c.fill(); });
  }
  c.translate(0.13 + 0.07 * h, -0.1 - 0.08 * h);
  c.save(); c.rotate(0.72); // Schweif nach unten links, Bänder schlagen Wellen
  const band = (lw, i, col) => { const [f, x, l] = SCHWEIF[i], lang = l * (0.8 + 0.2 * h), v = Math.sin(w * 2 - i * 1.3) * 0.07; c.beginPath(); c.moveTo(x, 0.1); c.bezierCurveTo(x, lang * 0.5, x * 0.8 + v, lang * 0.6, x * 0.82 - v, lang); c.lineWidth = lw; c.strokeStyle = col || f; c.stroke(); };
  for (const [lw, col] of [[0.4, "#fff"], [0.29, INK], [0.15]]) for (const i of [0, 1, 2]) band(lw, i, col);
  c.restore();
  c.rotate(0.24 + wackel); c.scale(0.86 - h * 0.04, 0.8 + h * 0.05);
  const arm = 1.4 - h * 0.34, bein = 2.52; // Seitenzacken als Arme: unten waagrecht, vorn hoch gerissen
  const k = stern([[0, 0.8], [0.5, 0.5], [arm, 0.92], [1.95, 0.52], [bein, 0.8], [Math.PI, 0.54], [-bein, 0.8], [-1.95, 0.52], [-arm, 0.92], [-0.5, 0.5]], 0.16);
  rand(c, k); teil(c, k, GOLD); glanz(c, -0.05, -0.5, -1.1);
  for (const d of [-1, 1]) sternauge(c, d * 0.27, -0.07, 0.245 + 0.02 * h, d * 0.12, Math.sin(w * 2 + d));
  lachen(c, 0.19, 0.27, 0.23 + 0.09 * h); c.restore();
} };
export const varianten = [jubel];
