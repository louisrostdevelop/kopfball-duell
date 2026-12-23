// Gesicht Nervös: Wackelpudding schwitzt, zittert und beißt die Zähne zusammen. Einheit = r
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
const linie = (c, lw, col, x, y, ...p) => { c.beginPath(); c.moveTo(x, y); p.length === 2 ? c.lineTo(...p) : c.quadraticCurveTo(...p); c.lineWidth = lw; c.strokeStyle = col; c.stroke(); };
/** Auge: s = halbe Höhe, bx/by = Blick, p = Pupille */
function auge(c, x, y, s, bx = 0, by = 0, p = 0.52) {
  oval(c, x, y, s * 0.88, s, 0, "#fff"); stroke(c, 0.06); x += bx * s; y += by * s; punkt(c, x, y, s * p, INK); punkt(c, x - p * 0.36 * s, y - p * 0.4 * s, s * p * 0.38, "#fff");
}
const LILA = ["#f1dcff", "#cf9bff", "#9a5cf0"], TELLER = ["#fff", "#fff", "#b9cdf2"], GUSS = "#ff5a9e", KIRSCHE = ["#ff8a8a", "#f5273f", "#a80f31"], BRAUE = "#1d0b3d";
/** Umriss aus Kurvenstücken, W(x, y) -> [x, y] verbiegt jeden Punkt */
const form = (W, start, ...stuecke) => c => {
  c.beginPath(); c.moveTo(...W(...start));
  for (const s of stuecke) { const p = []; for (let i = 0; i < s.length; i += 2) p.push(...W(s[i], s[i + 1])); p.length === 2 ? c.lineTo(...p) : p.length === 4 ? c.quadraticCurveTo(...p) : c.bezierCurveTo(...p); }
  c.closePath();
};
const ellipse = (x, y, a, b) => c => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); };
/** Kleiner Schweißtropfen mit Sticker-Rand; u = 0..1: schießt hinter dem Kopf hervor, Spitze zeigt zurück, fällt und schrumpft */
function tropfen(c, d, u, y, weit) {
  const s = 0.105 * glatt(u * 12 - 0.8) * glatt((1 - u) * 5); if (s < 0.045) return;
  c.save(); c.translate(d * (0.43 + weit * (1 - (1 - u) ** 3)), y - 0.4 * u + 0.62 * u * u); c.rotate(-d * (2.0 - u * 1.6)); c.scale(s, s);
  c.beginPath(); c.moveTo(0, -1.7); c.bezierCurveTo(0.3, -0.8, 1, -0.4, 1, 0.2); c.arc(0, 0.2, 1, 0, Math.PI); c.bezierCurveTo(-1, -0.4, -0.3, -0.8, 0, -1.7); c.closePath();
  c.strokeStyle = "#fff"; c.lineWidth = 1.7; c.stroke(); stroke(c, 0.85); c.fillStyle = "#5fd0ff"; c.fill(); c.restore();
}
/** Zusammengebissene Zähne, vier große je Reihe, Wellenlinie w */
function zaehne(c, y, b, h, auf, w) {
  const p = c => { c.beginPath(); c.moveTo(-b, y - h); c.bezierCurveTo(-b * 0.4, y - h * (1.5 + w), b * 0.4, y - h * (0.5 - w), b, y - h); c.quadraticCurveTo(b * 1.3, y, b, y + h); c.bezierCurveTo(b * 0.4, y + h * (0.5 - w), -b * 0.4, y + h * (1.5 + w), -b, y + h); c.quadraticCurveTo(-b * 1.3, y, -b, y - h); c.closePath(); };
  p(c); c.fillStyle = "#fff"; c.fill(); c.save(); c.clip(); for (const x of [-0.5, 0, 0.5]) linie(c, 0.04, INK, x * b, y - h * 2, x * b, y + h * 2);
  c.beginPath(); c.moveTo(-b * 1.3, y); c.bezierCurveTo(-b * 0.4, y - h * (0.5 + w), b * 0.4, y + h * (0.5 + w), b * 1.3, y); c.lineWidth = 0.05 + auf; c.strokeStyle = "#5a1838"; c.stroke(); c.restore(); p(c); stroke(c, 0.07);
}

const pudding = { idee: "Pudding mit Kirsche wackelt in Wellen, klappert mit den Zähnen, Schweiß spritzt", draw(c, r, t = 0) {
  const T = 1.2, w = t / T * TAU, phase = w * 2 + 1.1, zit = Math.sin(w * 9) * 0.012, klapp = Math.sin(w * 4 + 0.6);
  const bug = h => 0.2 * h * Math.sin(phase - 2.8 * h) + zit, hoch = h => 0.03 * h * klapp; // S-Kurve: oben schwingt nach
  const W = (x, y) => { const h = cl((0.56 - y) / 1.2); return [x * (1 - 0.05 * klapp * h) + bug(h), y + hoch(h)]; };
  c.save(); c.scale(r * 0.925, r * 0.925); c.lineJoin = c.lineCap = "round"; c.translate(0, 0.02);
  const teller = ellipse(0, 0.62, 0.72, 0.21), kipp = Math.sin(phase - 3.4) * 0.22;
  const leib = form(W, [-0.24, -0.6], [-0.1, -0.66, 0.1, -0.66, 0.24, -0.6], [0.46, -0.52, 0.44, 0.02, 0.62, 0.4], [0.74, 0.62, 0.5, 0.66], [0.36, 0.76, 0.24, 0.68], [0, 0.8, -0.24, 0.68], [-0.36, 0.76, -0.5, 0.66], [-0.74, 0.62, -0.62, 0.4], [-0.44, 0.02, -0.46, -0.52, -0.24, -0.6]);
  const guss = form(W, [-0.8, -0.8], [0.8, -0.8], [0.8, -0.38], [0.36, -0.26, 0.22, -0.38], [0.08, -0.46, 0.05, -0.32], [0, -0.16, -0.07, -0.32], [-0.1, -0.46, -0.22, -0.38], [-0.36, -0.26, -0.8, -0.38]);
  const kirsche = c => { c.save(); c.translate(...W(0, -0.6)); c.rotate(kipp); c.beginPath(); c.arc(0, -0.12, 0.165, 0, TAU); c.restore(); };
  for (const [d, start, y, weit] of [[1, 0.42, -0.42, 0.33], [-1, 0.72, -0.34, 0.36], [1, 0.02, -0.16, 0.36]]) tropfen(c, d, (t / T + start) % 1, y, weit);
  rand(c, teller, leib, kirsche);
  teil(c, teller, TELLER, null, 0, 0.07); teil(c, kirsche, KIRSCHE, null, 0.03, 0.04);
  teil(c, leib, LILA, c => { guss(c); c.fillStyle = GUSS; c.fill(); stroke(c, 0.055); linie(c, 0.075, "rgba(255,255,255,.85)", ...W(-0.3, -0.5), ...W(-0.24, -0.54), ...W(-0.14, -0.55)); });
  c.save(); c.translate(bug(0.42), hoch(0.42)); c.rotate((bug(0.75) - bug(0.25)) * 0.8);
  const blick = 0.36 * (glatt(Math.sin(w) * 2 + 0.9) * 2 - 1), bebt = Math.sin(w * 7) * 0.13, eng = Math.max(0, klapp) * 0.025; // Seitenblick springt, Pupillen zittern
  for (const d of [-1, 1]) { auge(c, d * 0.215, 0.04, 0.21 - eng, blick + bebt, 0.06 + Math.cos(w * 7) * 0.08, 0.42); linie(c, 0.085, BRAUE, d * 0.4, -0.13, d * 0.3, -0.16 - eng, d * 0.17, -0.26 - eng); }
  zaehne(c, 0.41, 0.35, 0.115 + 0.035 * Math.max(0, klapp), 0.1 * Math.max(0, klapp), klapp * 0.35); c.restore(); c.restore();
} };
export const varianten = [pudding];
