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
/** Schweißtropfen mit Sticker-Rand: ploppt frei neben dem Pudding auf, spritzt hoch, fällt und schrumpft; u = 0..1 */
function tropfen(c, d, u, y, weg) {
  const s = 0.105 * glatt(u * 6) * glatt((1 - u) * 3.5); if (s < 0.02) return;
  c.save(); c.translate(d * (0.84 + 0.03 * u + weg), y - 0.42 * u + 0.72 * u * u); c.rotate(-d * (1.2 - u * 1.2)); c.scale(s, s);
  c.beginPath(); c.moveTo(0, -1.7); c.bezierCurveTo(0.3, -0.8, 1, -0.4, 1, 0.2); c.arc(0, 0.2, 1, 0, Math.PI); c.bezierCurveTo(-1, -0.4, -0.3, -0.8, 0, -1.7); c.closePath();
  c.strokeStyle = "#fff"; c.lineWidth = 1.6; c.stroke(); stroke(c, 0.8); c.fillStyle = "#5fd0ff"; c.fill(); c.restore();
}
/** Zusammengebissene Zähne, vier große je Reihe, auf = Spalt */
function zaehne(c, y, b, h, auf) {
  const p = c => { c.beginPath(); c.roundRect(-b, y - h, b * 2, h * 2, h * 0.75); };
  p(c); c.fillStyle = "#fff"; c.fill(); c.save(); c.clip(); for (const x of [-0.5, 0, 0.5]) linie(c, 0.04, INK, x * b, y - h, x * b, y + h);
  linie(c, 0.045 + auf, "#5a1838", -b, y, b, y); c.restore(); p(c); stroke(c, 0.07);
}

const pudding = { idee: "Geriffelter Pudding auf dem Teller schlackert, die Kirsche hüpft, er beißt die Zähne zusammen und schwitzt", draw(c, r, t = 0) {
  const T = 1.2, w = t / T * TAU, phase = w * 2 + 0.9, zit = Math.sin(w * 9) * 0.01, klapp = Math.max(0, Math.sin(w * 4 + 0.6)), stauch = 0.075 * Math.sin(w * 2 + 0.4);
  // Bauch und Deckel schwingen gegenläufig, der Fuß klebt am Teller; gestaucht wird er breit
  const bug = h => 0.085 * Math.sin(phase) * Math.sin(h * 4.3) + 0.035 * h * Math.sin(w) + zit * h, hoehe = h => 0.56 - 1.06 * h * (1 + stauch);
  const W = (x, y) => { const h = (0.56 - y) / 1.06; return [x * (1 - stauch * 1.3 * Math.sin(cl(h) * 2.6)) + bug(cl(h)), hoehe(h)]; };
  c.save(); c.scale(r * 0.93, r * 0.93); c.lineJoin = c.lineCap = "round"; c.translate(0, 0.02);
  const leib = form(W, [-0.42, -0.5], [-0.3, -0.62, 0.3, -0.62, 0.42, -0.5], [0.48, -0.2, 0.52, 0.1, 0.59, 0.47], [0.6, 0.64, 0.4, 0.6], [0.2, 0.7, 0, 0.62], [-0.2, 0.7, -0.4, 0.6], [-0.6, 0.64, -0.59, 0.47], [-0.52, 0.1, -0.48, -0.2, -0.42, -0.5]);
  const guss = form(W, [-0.7, -0.8], [0.7, -0.8], [0.7, -0.34], [0.44, -0.2, 0.38, -0.36], [0.33, -0.44, 0.2, -0.42], [0, -0.33, -0.18, -0.42], [-0.32, -0.44, -0.37, -0.32], [-0.42, -0.14, -0.7, -0.3]);
  const teller = ellipse(0, 0.63, 0.82, 0.19), hops = 0.13 * Math.max(0, Math.sin(w * 2 - 0.9)), [kx, ky] = W(0, -0.62);
  const kirsche = ellipse(kx + 0.05 * Math.sin(phase - 1.2), ky - 0.07 - hops, 0.15, 0.15 + hops * 0.12);
  for (const [d, start, y] of [[1, 0.35, -0.36], [-1, 0.6, -0.3], [1, 0.85, -0.3], [-1, 0.1, -0.36]]) tropfen(c, d, ((t / T + start) % 1) * 2, y, Math.max(0, d * bug(0.9)));
  rand(c, teller, leib, kirsche);
  teil(c, teller, TELLER, null, 0, 0.05); oval(c, 0, 0.62, 0.66, 0.1, 0, "#c3d6f7"); teil(c, kirsche, KIRSCHE, null, 0.03, 0.04); oval(c, kx - 0.05, ky - 0.13 - hops, 0.04, 0.03, -0.6, "#fff");
  teil(c, leib, LILA, c => {
    for (const x of [-0.42, -0.2, 0, 0.2, 0.42]) linie(c, 0.055, "#a970f2", ...W(x * 0.8, -0.4), ...W(x * 0.88, 0.1), ...W(x, 0.62)); // Rillen der Puddingform
    guss(c); c.fillStyle = GUSS; c.fill(); stroke(c, 0.055); linie(c, 0.07, "rgba(255,255,255,.9)", ...W(-0.33, -0.46), ...W(-0.22, -0.515), ...W(-0.06, -0.51));
  });
  c.save(); c.translate(bug(0.42), hoehe(0.46) - 0.072); c.rotate((bug(0.65) - bug(0.25)) * 0.8);
  const blick = 0.36 * (glatt(Math.sin(w) * 2 + 0.9) * 2 - 1), bebt = Math.sin(w * 7) * 0.13; // Seitenblick springt, Pupillen zittern
  for (const d of [-1, 1]) { auge(c, d * 0.2, 0.05, 0.19, blick + bebt, 0.06 + Math.cos(w * 7) * 0.08, 0.44); linie(c, 0.08, BRAUE, d * 0.38, -0.13, d * 0.29, -0.19, d * 0.14, -0.25); }
  zaehne(c, 0.38, 0.33, 0.115 + 0.025 * klapp, 0.07 * klapp); c.restore(); c.restore();
} };
export const varianten = [pudding];
