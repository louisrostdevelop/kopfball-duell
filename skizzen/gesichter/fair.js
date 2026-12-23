// Gesicht Fair: ein herzliches Herz, umarmt und reicht die Hand nach dem Spiel. Einheit = r
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";
const L = 0.075, RAND = 0.05, cl = x => Math.max(0, Math.min(1, x)), glatt = x => (x = cl(x), x * x * (3 - 2 * x));
const mitte = (t, m, T) => ((t - m) % T + T * 1.5) % T - T / 2; // Abstand zum Zeitpunkt m in der Schleife, -T/2..T/2
const huegel = (t, m, w, T) => glatt((w - Math.abs(mitte(t, m, T))) / (w * 0.45));
const raum = f => (c, r, t = 0) => { c.save(); c.scale(r, r); c.lineJoin = c.lineCap = "round"; f(c, t); c.restore(); };
/** Weißer Sticker-Rand unter allen Teilen der Silhouette */
const rand = (c, ...teile) => { c.strokeStyle = "#fff"; c.lineWidth = L + RAND * 2; for (const p of teile) { p(c); c.stroke(); } };
/** Fläche mit Licht oben links, Schattensichel unten rechts und Kontur; muster zeichnet beschnitten */
function teil(c, p, [hell, col, dunkel], muster, sx = 0.05, sy = 0.09) {
  p(c); c.fillStyle = dunkel; c.fill(); c.save(); c.clip(); c.save(); c.translate(-sx, -sy); p(c);
  const g = c.createRadialGradient(-0.35, -0.45, 0.05, -0.1, -0.1, 1.05); g.addColorStop(0, hell); g.addColorStop(0.6, col); c.fillStyle = g; c.fill(); c.restore();
  if (muster) muster(c); c.restore(); p(c); stroke(c, L);
}
function glanz(c, x, y, a = -0.7, s = 1) { c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.ellipse(x, y, 0.12 * s, 0.055 * s, a, 0, TAU); c.fill(); circ(c, x - 0.13 * s, y + 0.13 * s, 0.035 * s); c.fill(); }
function auge(c, x, y, s, bx = 0, by = 0, p = 0.52) {
  c.beginPath(); c.ellipse(x, y, s * 0.86, s, 0, 0, TAU); c.fillStyle = "#fff"; c.fill(); stroke(c, 0.055);
  circ(c, x + bx * s, y + by * s, s * p); c.fillStyle = INK; c.fill(); circ(c, x + (bx - p * 0.36) * s, y + (by - p * 0.4) * s, s * p * 0.36); c.fillStyle = "#fff"; c.fill();
}
const bogen = (c, x, y, s, lw = 0.075) => { c.beginPath(); c.moveTo(x - s, y + s * 0.35); c.quadraticCurveTo(x, y - s * 0.95, x + s, y + s * 0.35); stroke(c, lw); };
const linie = (c, lw, col, ...p) => { c.beginPath(); c.moveTo(p[0], p[1]); p.length === 4 ? c.lineTo(p[2], p[3]) : c.quadraticCurveTo(p[2], p[3], p[4], p[5]); c.lineWidth = lw; c.strokeStyle = col; c.stroke(); };
const wangen = (c, x, y, col, s = 0.1) => { c.fillStyle = col; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * x, y, s, s * 0.7, 0, 0, TAU); c.fill(); } };
const ROT = ["#ff9db0", "#ff4766", "#c21d47"], BLAU = ["#a8d8ff", "#3d95ff", "#1c59c4"], CREME = ["#ffffff", "#fff0d8", "#e0b98c"];
const halb = (c, d) => { c.bezierCurveTo(d * 0.13, -0.78, d * 0.84, -0.82, d * 0.83, -0.14); c.bezierCurveTo(d * 0.8, 0.28, d * 0.28, 0.54, 0, 0.8); };
const herz = c => { c.beginPath(); c.moveTo(0, -0.42); halb(c, 1); c.bezierCurveTo(-0.28, 0.54, -0.8, 0.28, -0.83, -0.14); c.bezierCurveTo(-0.84, -0.82, -0.13, -0.78, 0, -0.42); c.closePath(); };
const bei = (x, y, s, w, f) => c => { c.save(); c.translate(x, y); c.rotate(w); c.scale(s, s); f(c); c.restore(); };
const herzchen = (c, x, y, s, w = 0, col = "#ff7ab0") => { if (s < 0.04) return; const p = bei(x, y, s, w, herz); p(c); c.strokeStyle = "#fff"; c.lineWidth = 0.17; c.stroke(); stroke(c, 0.09); c.fillStyle = col; c.fill(); };
const arm = (c, col, ...p) => { linie(c, 0.235, INK, ...p); linie(c, 0.1, col, ...p); };
const laecheln = (c, x, y, b, h) => { const p = () => { c.beginPath(); c.moveTo(x - b, y); c.quadraticCurveTo(x, y + h * 0.2, x + b, y); c.bezierCurveTo(x + b * 0.8, y + h * 1.2, x - b * 0.8, y + h * 1.2, x - b, y); c.closePath(); }; p(); c.fillStyle = "#7a1f2b"; c.fill(); c.save(); c.clip(); c.fillStyle = "#ff9aa8"; c.beginPath(); c.ellipse(x, y + h, b * 0.65, h * 0.42, 0, 0, TAU); c.fill(); c.restore(); p(); stroke(c, 0.06); };
/** Patschhand mit zwei Fingerstrichen, zeigt nach +x */
const patsch = c => { c.beginPath(); c.ellipse(0, 0, 0.16, 0.135, 0, 0, TAU); }, hand = (c, x, y, w, spiegel = 1) => { c.save(); c.translate(x, y); c.scale(spiegel, 1); c.rotate(w); teil(c, patsch, CREME, null, 0.02, 0.04); for (const y of [-0.045, 0.045]) linie(c, 0.04, INK, 0.05, y, 0.12, y); c.restore(); };

const A = { idee: "Herz drückt sich selbst fest, oben ploppt ein Herzchen heraus", draw: raum((c, t) => {
  const T = 1.8, w = t / T * TAU, d = huegel(t, 0.1, 0.62, T);
  const u = ((t - 0.1) / T % 1 + 1) % 1; herzchen(c, Math.sin(u * 7) * 0.04, -0.42 - glatt(u * 2) * 0.36, 0.17 * glatt(u * 5) * glatt((1 - u) * 3), Math.sin(u * 7) * 0.2);
  c.translate(0, 0.08); c.rotate(Math.sin(w) * 0.07); c.scale(1.02 - d * 0.05, 0.98 + d * 0.035);
  rand(c, herz); teil(c, herz, ROT); glanz(c, -0.47, -0.42);
  c.save(); c.translate(0, -0.08 - d * 0.02); wangen(c, 0.46, 0.04, "rgba(255,190,190,.75)", 0.1);
  if (d > 0.45) { bogen(c, -0.24, -0.12, 0.15, 0.08); bogen(c, 0.24, -0.12, 0.15, 0.08); } else { auge(c, -0.23, -0.13, 0.19, 0.08, 0.05, 0.56); auge(c, 0.23, -0.13, 0.19, -0.08, 0.05, 0.56); }
  laecheln(c, 0, 0.07, 0.22, 0.2 + d * 0.03); c.restore();
  const e = (1 - d) * 0.09; // Arme gehen auf und drücken wieder zu
  for (const [m, col] of [[-1, "#e8325a"], [1, "#ff5a78"]]) { c.save(); c.scale(m, 1); arm(c, col, -0.73, 0.06, -0.52, 0.62 + e, 0.2 + e, 0.42 + e); c.restore(); }
  for (const m of [-1, 1]) hand(c, m * (0.3 + e), 0.35 + e, -0.6, m);
}) };

const B = { idee: "Rot und Blau: zwei Hälften umarmen sich und werden ein Herz", draw: raum((c, t) => {
  const T = 1.8, w = t / T * TAU, a = huegel(t, 1.0, 0.42, T), x = a * 0.075, kn = Math.max(0, 1 - Math.abs(mitte(t, 1.42, T)) * 9) * 0.03;
  c.translate(0, 0.02); c.rotate(Math.sin(w) * 0.05); c.scale(0.955 + kn, 0.955 - kn);
  const h = d => bei(d * x, 0, 1, d * a * 0.09, c => { c.beginPath(); c.moveTo(0, -0.42); halb(c, d); c.quadraticCurveTo(0.1, 0.5, 0, 0.2); c.quadraticCurveTo(-0.1, -0.1, 0, -0.42); c.closePath(); });
  rand(c, h(-1), h(1)); teil(c, h(-1), ROT); teil(c, h(1), BLAU, null, 0.05, 0.09); glanz(c, -0.48 - x, -0.4); glanz(c, 0.3 + x, -0.52, -0.5, 0.7);
  for (const d of [-1, 1]) { c.save(); c.translate(d * x, 0); c.rotate(d * a * 0.09); c.fillStyle = d < 0 ? "rgba(255,200,200,.75)" : "rgba(255,170,210,.75)"; c.beginPath(); c.ellipse(d * 0.47, 0.06, 0.1, 0.07, 0, 0, TAU); c.fill(); if (a < 0.4) bogen(c, d * 0.29, -0.1, 0.16, 0.08); else auge(c, d * 0.28, -0.12, 0.2, -d * 0.3, 0, 0.55); if (a >= 0.4) linie(c, 0.07, INK, d * 0.1, 0.19, d * 0.19, 0.29, d * 0.29, 0.17); c.restore(); }
  if (a < 0.4) laecheln(c, 0, 0.07, 0.24, 0.26);
  for (const [d, C] of [[-1, BLAU], [1, ROT]]) teil(c, bei(d * (0.69 - a * 0.02), 0.2 + a * 0.05, 0.95, d > 0 ? 2.6 : 0.54, c => { c.beginPath(); c.moveTo(-0.14, -0.1); for (const y of [-0.1, 0, 0.1]) { c.lineTo(0.08, y - 0.055); c.arc(0.1, y, 0.056, -Math.PI / 2, Math.PI / 2); } c.quadraticCurveTo(-0.1, 0.2, -0.16, 0.1); c.closePath(); }), C, null, 0.01, 0.03);
  const u = mitte(t, 0.05, T) + 0.4; if (u > 0 && u < 0.9) for (const d of [-1, 1]) herzchen(c, d * (0.13 + u * 0.05), -0.52 - u * 0.28, 0.12 * Math.sin(u / 0.9 * Math.PI), d * 0.25, d < 0 ? "#ff7a96" : "#74bcff");
}) };

const C = { idee: "Herz schüttelt dem Gegner die Hand und zwinkert", draw: raum((c, t) => {
  const T = 1.4, w = t / T * TAU, s = Math.sin(w * 2) * 0.055, zw = huegel(t, 0.95, 0.24, T);
  const lage = c => { c.translate(-0.17, -0.15 - s * 0.25); c.rotate(-0.1 + Math.sin(w) * 0.04); c.scale(0.84, 0.84); }, H = c => { c.save(); lage(c); herz(c); c.restore(); }, hx = 0.2, hy = 0.44 + s;
  const aermel = c => { c.beginPath(); c.moveTo(hx + 0.1, hy - 0.12); c.lineTo(0.8, 0.27 + s * 0.3); c.quadraticCurveTo(0.86, 0.42 + s * 0.3, 0.76, 0.55 + s * 0.3); c.lineTo(hx + 0.1, hy + 0.14); c.closePath(); };
  // Hand des Gegners greift von rechts zu: drei Fingerkuppen links
  const griff = c => { c.beginPath(); c.moveTo(hx + 0.27, hy - 0.17); c.lineTo(hx - 0.08, hy - 0.18); for (const i of [0, 1, 2]) c.arc(hx - 0.1 + i * 0.015, hy - 0.115 + i * 0.125, 0.0625, -Math.PI / 2, Math.PI / 2, true); c.lineTo(hx + 0.27, hy + 0.18); c.closePath(); };
  const palme = c => { c.beginPath(); c.roundRect(hx - 0.34, hy - 0.18, 0.42, 0.34, 0.12); }, bund = c => { c.beginPath(); c.roundRect(hx + 0.2, hy - 0.2, 0.13, 0.41, 0.05); };
  const daumen = c => { c.save(); c.translate(hx + 0.0, hy - 0.17); c.rotate(0.3); c.beginPath(); c.ellipse(0, 0, 0.17, 0.085, 0, 0, TAU); c.restore(); };
  c.scale(0.93, 0.93); rand(c, H, aermel, griff, bund, palme); teil(c, H, ROT);
  c.save(); lage(c); glanz(c, -0.47, -0.42); wangen(c, 0.5, 0.06, "rgba(255,190,190,.75)", 0.1);
  auge(c, -0.21, -0.14, 0.21, 0.22, 0.12, 0.54); if (zw > 0.5) bogen(c, 0.26, -0.13, 0.17, 0.085); else auge(c, 0.26, -0.14, 0.21, 0.22, 0.12, 0.54);
  laecheln(c, 0.04, 0.1, 0.25, 0.27); c.restore();
  teil(c, aermel, BLAU, null, 0, 0.05); arm(c, "#ff5a78", -0.72, 0.02, -0.62, 0.52, hx - 0.28, hy);
  teil(c, palme, CREME, null, 0.02, 0.05); teil(c, griff, ["#d3ecff", "#8fcaff", "#5a9ee8"], null, 0, 0.04); for (const i of [0, 1]) linie(c, 0.045, INK, hx - 0.1, hy - 0.052 + i * 0.125, hx + 0.06, hy - 0.052 + i * 0.125);
  teil(c, bund, ["#fff", "#fff", "#c9d8f5"], null, 0.02, 0.03); teil(c, daumen, CREME, null, 0.01, 0.03);
  const u = (t / T + 0.3) % 1; herzchen(c, 0.6 + Math.sin(u * 7) * 0.04, 0.12 - glatt(u * 1.3) * 0.36, 0.19 * glatt(u * 4) * glatt((1 - u) * 4), Math.sin(u * 7) * 0.2);
}) };
export const varianten = [A, B, C];
