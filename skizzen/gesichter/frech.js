// Gesicht Frech: grüner Kobold, zwinkert und streckt die Zunge heraus. Einheit = r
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
const linie = (c, lw, col, x, y, ...p) => { c.beginPath(); c.moveTo(x, y); p.length === 2 ? c.lineTo(...p) : c.quadraticCurveTo(...p); c.lineWidth = lw; c.strokeStyle = col; c.stroke(); };
/** Auge: s = halbe Höhe, bx/by = Blick, p = Pupille */
function auge(c, x, y, s, bx = 0, by = 0, p = 0.52) {
  oval(c, x, y, s * 0.88, s, 0, "#fff"); stroke(c, 0.06); x += bx * s; y += by * s; punkt(c, x, y, s * p, INK); punkt(c, x - p * 0.36 * s, y - p * 0.4 * s, s * p * 0.38, "#fff");
}
const GRUEN = ["#d2fa72", "#74dc30", "#33962a"], HORN = ["#fff3c4", "#ffc53d", "#e08a1a"], ZUNGE = ["#ff86a8", "#ff5c8a", "#d42f66"], BRAUE = "#0f3d1c";
const spiegel = (d, f) => c => { c.save(); c.scale(d, 1); f(c); c.restore(); };
const pfad = (x, y, ...b) => c => { c.beginPath(); c.moveTo(x, y); for (const p of b) p.length === 4 ? c.quadraticCurveTo(...p) : p.length === 2 ? c.lineTo(...p) : c.bezierCurveTo(...p); c.closePath(); };
const KOPF = pfad(0, -0.4, [0.42, -0.4, 0.64, -0.18, 0.64, 0.12], [0.64, 0.46, 0.32, 0.64, 0, 0.64], [-0.32, 0.64, -0.64, 0.46, -0.64, 0.12], [-0.64, -0.18, -0.42, -0.4, 0, -0.4]);
const horn = (d, m, h, k) => spiegel(d, pfad(m - 0.15, -0.3, [m - 0.12, -0.32 - h * 0.65, m + k, -0.32 - h], [m + k, -0.32 - h * 0.35, m + 0.15, -0.26]));
const ohr = (d, z) => spiegel(d, pfad(0.46, -0.18, [0.66, -0.3, 0.88, -0.24 - z], [0.83, 0.12, 0.52, 0.26]));
const innenohr = (d, z) => spiegel(d, pfad(0.62, -0.1, [0.7, -0.16, 0.78, -0.16 - z], [0.75, 0.02, 0.63, 0.1]));
/** Zunge hängt von (x, y) l lang nach unten, b = halbe Breite, s = Spitze zur Seite */
const zunge = (x, y, l, b, s) => pfad(x - b * 0.85, y, [x - b * 1.05, y + l * 0.5, x + s - b * 1.2, y + l, x + s, y + l], [x + s + b * 1.2, y + l, x + b * 1.05, y + l * 0.5, x + b * 0.85, y]);
const MUND = pfad(-0.42, 0.2, [0.05, 0.38, 0.46, 0.08], [0.5, 0.54, 0.08, 0.54], [-0.32, 0.54, -0.42, 0.2]), ZAHN = pfad(-0.33, 0.22, [-0.23, 0.42], [-0.12, 0.27]);
const PLING = pfad(0, -1, [0.2, -0.2, 1, 0], [0.2, 0.2, 0, 1], [-0.2, 0.2, -1, 0], [-0.2, -0.2, 0, -1]);

const kobold = { idee: "Kobold zwinkert mit Pling, die Zunge schnellt heraus", draw(c, r, t = 0) {
  const T = 1.6, w = t / T * TAU, z = 1 - huegel(t, 0.86, 0.26, T), zw = huegel(t, 0, 0.58, T), wip = Math.sin(w * 3) * 0.05 * z, hebt = zw * 0.07;
  c.save(); c.scale(r, r); c.lineJoin = c.lineCap = "round";
  c.save(); c.translate(-0.07, 0.1); c.rotate(0.08 + Math.sin(w) * 0.07 - (1 - z) * 0.12); c.scale(0.94, 0.94);
  const l = 0.12 + 0.44 * z, zg = zunge(0.1, 0.3, l, 0.19, wip), horner = [horn(-1, 0.3, 0.52, 0.14), horn(1, 0.18, 0.36, -0.03)], ohren = [-1, 1].map(d => ohr(d, hebt));
  rand(c, ...ohren, ...horner, KOPF, ...(z > 0.3 ? [zg] : []));
  ohren.forEach((o, i) => { teil(c, o, GRUEN); innenohr(i * 2 - 1, hebt)(c); c.fillStyle = "#ff9db5"; c.fill(); });
  horner.forEach((h, i) => teil(c, h, HORN, c => { for (const y of [-0.44, -0.6]) linie(c, 0.05, "#e08a1a", i ? 0 : -0.55, y, i ? 0.4 : -0.1, y - 0.06); }));
  teil(c, KOPF, GRUEN); oval(c, 0.02, -0.29, 0.09, 0.045, -0.1, "rgba(255,255,255,.85)"); for (const d of [-1, 1]) oval(c, d * 0.5, 0.19, 0.09, 0.06, 0, "rgba(255,150,140,.8)");
  auge(c, -0.23, 0.0, 0.225, 0.24, 0.05);
  if (zw > 0.5) { c.beginPath(); c.moveTo(0.45, -0.11); c.lineTo(0.16, 0); c.lineTo(0.45, 0.1); stroke(c, 0.11); } else auge(c, 0.27, -0.02, 0.2, -0.1, 0.05);
  linie(c, 0.11, BRAUE, -0.45, -0.22 - hebt * 0.6, -0.27, -0.4 - hebt * 0.6, -0.08, -0.25 - hebt * 0.6); linie(c, 0.12, BRAUE, 0.17, -0.21 - (1 - zw) * 0.05, 0.45, -0.27 - (1 - zw) * 0.06);
  MUND(c); c.fillStyle = "#6b1630"; c.fill(); stroke(c, 0.065);
  if (z > 0.3) { teil(c, zg, ZUNGE, null, 0.03, 0.05); linie(c, 0.045, "#b31f55", 0.1, 0.36, 0.1 + wip * 0.3, 0.3 + l * 0.45, 0.1 + wip * 0.6, 0.3 + l * 0.68); }
  else { c.save(); MUND(c); c.clip(); oval(c, 0.1, 0.56, 0.24, 0.12, 0, ZUNGE[1]); c.restore(); }
  ZAHN(c); c.fillStyle = "#fff"; c.fill(); stroke(c, 0.045); c.restore();
  // Pling: Funkelstern ploppt frei neben dem Horn auf
  const u = (mitte(t, 0, T) + 0.45) / 1.0, s = 0.25 * glatt(u * 4) * glatt((1 - u) * 4);
  if (s > 0.05) { c.translate(0.63, -0.58); c.rotate((u - 0.45) * 0.7); c.scale(s, s); PLING(c); c.strokeStyle = "#fff"; c.lineWidth = 0.23 / s; c.stroke(); stroke(c, 0.13 / s); c.fillStyle = "#fff27a"; c.fill(); }
  c.restore();
} };
export const varianten = [kobold];
