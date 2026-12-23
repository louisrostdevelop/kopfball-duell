// Gesicht Fair: Rot und Blau klatschen ab und umarmen sich zu einem Herz. Einheit = r
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";
const L = 0.08, RAND = 0.055, cl = x => Math.max(0, Math.min(1, x)), glatt = x => (x = cl(x), x * x * (3 - 2 * x));
const mitte = (t, m, T) => ((t - m) % T + T * 1.5) % T - T / 2; // Abstand zum Zeitpunkt m in der Schleife, -T/2..T/2
const huegel = (t, m, w, T) => glatt((w - Math.abs(mitte(t, m, T))) / (w * 0.45));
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
/** Auge: s = halbe Höhe, bx/by = Blick, p = Pupille */
function auge(c, x, y, s, bx = 0, by = 0, p = 0.52) {
  oval(c, x, y, s * 0.88, s, 0, "#fff"); stroke(c, 0.06); x += bx * s; y += by * s; punkt(c, x, y, s * p, INK); punkt(c, x - p * 0.36 * s, y - p * 0.4 * s, s * p * 0.38, "#fff");
}
const ROT = ["#ff9db0", "#ff4766", "#c21d47"], BLAU = ["#c6f0ff", "#52baff", "#2478dc"], CREME = "#fff3df";
const bogen = (c, x, y, s) => { c.beginPath(); c.moveTo(x - s, y + s * 0.45); c.quadraticCurveTo(x, y - s * 1.15, x + s, y + s * 0.45); stroke(c, 0.125); };
const halb = (c, d) => { c.beginPath(); c.moveTo(0, -0.42); c.bezierCurveTo(d * 0.13, -0.78, d * 0.86, -0.82, d * 0.86, -0.14); c.bezierCurveTo(d * 0.86, 0.32, d * 0.32, 0.56, 0, 0.82); };
/** Hälfte: a = 0 gerade Naht im Herz, a = 1 runder Bauch zum Partner hin, damit sie allein wie ein ganzer Kerl aussieht */
const haelfte = (d, a) => c => { halb(c, d); c.bezierCurveTo(-d * 0.24 * a, 0.45, -d * 0.24 * a, -0.2, 0, -0.42); c.closePath(); };
const HERZ = c => { halb(c, 1); c.bezierCurveTo(-0.32, 0.56, -0.86, 0.32, -0.86, -0.14); c.bezierCurveTo(-0.86, -0.82, -0.13, -0.78, 0, -0.42); c.closePath(); };
function lachen(c, x, y, b, h) {
  const p = c => { c.beginPath(); c.moveTo(x - b, y); c.quadraticCurveTo(x, y + h * 0.2, x + b, y); c.bezierCurveTo(x + b * 0.85, y + h * 1.25, x - b * 0.85, y + h * 1.25, x - b, y); c.closePath(); };
  p(c); c.fillStyle = "#7a1f2b"; c.fill(); c.save(); c.clip(); oval(c, x, y + h, b * 0.65, h * 0.42, 0, "#ff9aa8"); c.restore(); p(c); stroke(c, 0.07);
}
/** Arm von der eigenen Schulter (x0, y0) zur Hand (x, y): Schulter läuft ohne Kontur in den Körper, Hand ist ein runder Handschuh */
function arm(c, x0, y0, x, y, col, s) {
  const n = Math.hypot(x - x0, y - y0), ux = (x - x0) / n, uy = (y - y0) / n;
  linie(c, 0.3, INK, x0 + ux * 0.1, y0 + uy * 0.1, x, y); linie(c, 0.175, col, x0, y0, x, y);
  c.save(); c.translate(x, y); c.rotate(Math.atan2(uy, ux)); c.scale(s, s);
  oval(c, 0.03, 0, 0.19, 0.165, 0, CREME); stroke(c, 0.07); for (const q of [-0.055, 0.055]) linie(c, 0.04, INK, 0.1, q, 0.2, q * 1.1); c.restore();
}

const umarmung = { idee: "Rot und Blau klatschen ab, umarmen sich und werden ein Herz", draw(c, r, t = 0) {
  const T = 1.8, a = huegel(t, 0.95, 0.36, T), w = t / T * TAU, offen = a > 0.5, m = mitte(t, 0.95, T), klatsch = glatt(1 - Math.abs(m) * 6), druck = glatt(1 - Math.abs(mitte(t, 1.42, T)) * 6) * 0.05;
  c.save(); c.scale(r * 0.97, r * 0.97); c.lineJoin = c.lineCap = "round";
  const u = (mitte(t, 0.3, T) + 0.9) / 1.5, s = 0.235 * glatt(u * 6) * glatt((1 - u) * 4); // ein großes Herz steigt frei über der Kerbe auf
  c.save(); c.translate(0, 0.15); c.rotate(Math.sin(w) * 0.04); c.scale(0.86 + druck, 0.86 - druck);
  // Teilnehmer im eigenen Koordinatensystem: d = -1 Rot, 1 Blau; auseinander neigen sich die Köpfe zueinander
  const lage = (d, f) => c => { c.save(); c.translate(d * a * 0.3, a * 0.02); c.rotate(-d * a * 0.2); c.scale(1 - a * 0.16, 1 - a * 0.1); f(c); c.restore(); };
  rand(c, lage(-1, haelfte(-1, a)), lage(1, haelfte(1, a)));
  for (const d of [-1, 1]) lage(d, c => {
    teil(c, haelfte(d, a), d < 0 ? ROT : BLAU); glanz(c, d < 0 ? -0.52 : 0.3, d < 0 ? -0.46 : -0.54, d < 0 ? -0.7 : -0.4);
    if (offen) { auge(c, d * 0.3, -0.22, 0.24, -d * 0.36, 0.04, 0.55); lachen(c, d * 0.3, 0.09, 0.17, 0.17); } else bogen(c, d * 0.4, -0.24, 0.19);
  })(c);
  if (!offen) lachen(c, 0, -0.16, 0.28, 0.29);
  // Ein Arm je Kerl: klatscht in der Mitte ab und greift dann über den Partner
  const mix = (p, q) => p + (q - p) * a, weit = 0.17 + 0.2 * (1 - klatsch);
  if (klatsch > 0.3) for (const g of [-0.75, 0, 0.75]) for (const [lw, col] of [[0.17, INK], [0.085, "#fff27a"]]) linie(c, lw * klatsch, col, Math.sin(g) * 0.33, 0.5 + Math.cos(g) * 0.33, Math.sin(g) * 0.45, 0.5 + Math.cos(g) * 0.45);
  arm(c, mix(-0.12, -0.52), mix(0.55, 0.42), mix(0.53, -weit), mix(0.37, 0.44), ROT[1], 1 + 0.2 * a);
  arm(c, mix(0.12, 0.52), mix(0.29, 0.42), mix(-0.64, weit), mix(0.17, 0.44), BLAU[1], 1 + 0.2 * a);
  c.restore();
  if (s > 0.1) { c.translate(Math.sin(u * 6) * 0.04, -0.63 - glatt(u * 1.4) * 0.08); c.rotate(Math.sin(u * 6) * 0.16); c.scale(s, s); HERZ(c); c.strokeStyle = "#fff"; c.lineWidth = 0.2 / s; c.stroke(); stroke(c, 0.12 / s); c.fillStyle = "#ff7ab8"; c.fill(); oval(c, -0.4, -0.35, 0.17, 0.1, -0.7, "#fff"); }
  c.restore();
} };
export const varianten = [umarmung];
