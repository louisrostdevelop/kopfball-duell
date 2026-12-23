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
  setz(c, x, y, s, w, c => { AUGE(c); c.lineWidth = 0.075 / s; c.strokeStyle = INK; c.stroke(); c.fillStyle = "#ff2f86"; c.fill(); });
  setz(c, x - s * 0.2, y - s * 0.12, s * (0.4 + 0.1 * f), f * 0.6, c => { FUNKE(c); c.fillStyle = "#fff"; c.fill(); }); punkt(c, x + s * 0.28, y + s * 0.26, s * 0.11, "#ffc2dc");
};
/** Großer Lachmund mit Zahnreihe und Zunge */
function lachen(c, y, b, h) {
  const p = c => { c.beginPath(); c.moveTo(-b, y); c.quadraticCurveTo(0, y + h * 0.16, b, y); c.bezierCurveTo(b * 0.95, y + h * 1.25, -b * 0.95, y + h * 1.25, -b, y); c.closePath(); };
  p(c); c.fillStyle = "#7a1f3b"; c.fill(); c.save(); c.clip(); oval(c, 0, y + h * 0.98, b * 0.62, h * 0.42, 0, "#ff6f91"); c.fillStyle = "#fff"; c.fillRect(-b, y - 0.05, b * 2, 0.05 + h * 0.3); c.restore(); p(c); stroke(c, 0.07);
}
const SCHWEIF = ["#5fe0ff", "#fff6a0", "#ff7ab8"], FUNKEN = [["#5fe0ff", -0.64, -0.5, 0], ["#ff7ab8", 0.5, 0.7, 0.5]]; // Bänder; Farbe, Platz, Phase
/** Stück des Schweifs zwischen den Querlagen a und b (-1..1): Bogen nach unten links, läuft spitz aus, Wellen wandern nach hinten */
const schweif = (a, b, w) => c => {
  const n = 18, p = (i, q) => { const s = i / n, v = q * 0.4 * (1 - s) ** 0.75 + Math.sin(s * 5 - w * 2) * 0.075 * s; return [0.22 - 1.02 * s + v * 0.75, -0.16 + 0.28 * s + 0.62 * s * s + v * 0.75]; };
  c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(...p(i, a)); for (let i = n; i >= 0; i--) c.lineTo(...p(i, b)); c.closePath();
};

const jubel = { idee: "Sternschnuppe saust mit Sternaugen und langem bunten Schweif durchs Bild", draw(c, r, t = 0) {
  const T = 1.3, w = t / T * TAU, h = 0.5 + 0.5 * Math.cos(w); // h: 1 = Schub nach vorn
  c.save(); c.scale(r * 0.96, r * 0.96); c.lineJoin = c.lineCap = "round";
  for (const [col, x, y, p] of FUNKEN) { // zwei Sternchen ploppen frei neben der Figur auf
    const u = (t / T + 0.35 + p) % 1, s = 0.17 * glatt(u * 5) * glatt((0.85 - u) * 5);
    if (s > 0.03) setz(c, x, y, s, u * 1.6 - 0.5, c => { AUGE(c); c.strokeStyle = "#fff"; c.lineWidth = 0.18 / s; c.stroke(); stroke(c, 0.09 / s); c.fillStyle = col; c.fill(); });
  }
  c.translate(0.03 * h, -0.03 * h);
  const ganz = schweif(-1, 1, w); rand(c, ganz); ganz(c); stroke(c, L);
  SCHWEIF.forEach((col, i) => { schweif(i * 2 / 3 - 1, i * 2 / 3 - 1 / 3, w)(c); c.fillStyle = col; c.fill(); });
  c.translate(0.24, -0.2); c.rotate(0.3 + Math.sin(w * 2) * 0.05); c.scale(0.79 - h * 0.02, 0.77 + h * 0.03);
  const arm = 1.3 - h * 0.16, bein = 2.52; // Seitenzacken als Arme reißen beim Schub hoch
  const k = stern([[0, 0.86], [0.55, 0.57], [arm, 0.95], [1.95, 0.58], [bein, 0.84], [Math.PI, 0.6], [-bein, 0.84], [-1.95, 0.58], [-arm, 0.95], [-0.55, 0.57]], 0.17);
  rand(c, k); teil(c, k, GOLD); glanz(c, -0.05, -0.55, -1.1);
  for (const d of [-1, 1]) sternauge(c, d * 0.31, -0.1, 0.25 + 0.02 * h, d * 0.12, Math.sin(w * 2 + d));
  lachen(c, 0.2, 0.32, 0.3 + 0.06 * h); c.restore();
} };
export const varianten = [jubel];
