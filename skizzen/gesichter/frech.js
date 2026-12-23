// Gesicht Frech: grüner Kobold, zwinkert und streckt die Zunge heraus. Einheit = r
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
const linie = (c, lw, col, ...p) => { c.beginPath(); c.moveTo(p[0], p[1]); p.length === 4 ? c.lineTo(p[2], p[3]) : c.quadraticCurveTo(p[2], p[3], p[4], p[5]); c.lineWidth = lw; c.strokeStyle = col; c.stroke(); };
const wangen = (c, x, y, col, s = 0.1) => { c.fillStyle = col; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * x, y, s, s * 0.7, 0, 0, TAU); c.fill(); } };
/** Runder Stern: n Zacken, R außen (Zahl oder je Zacke), q innen, w Drehung, z Rundung */
const stern = (x, y, R, q, n = 5, w = 0, z = 0.1) => c => {
  const e = []; for (let i = 0; i < n * 2; i++) { const a = w - Math.PI / 2 + i * Math.PI / n, d = i % 2 ? q : typeof R === "function" ? R(i / 2) : R; e.push([x + Math.cos(a) * d, y + Math.sin(a) * d]); }
  c.beginPath(); const m = [(e[0][0] + e[2 * n - 1][0]) / 2, (e[0][1] + e[2 * n - 1][1]) / 2]; c.moveTo(...m); for (let i = 0; i < 2 * n; i++) { const f = e[(i + 1) % (2 * n)]; c.arcTo(...e[i], (e[i][0] + f[0]) / 2, (e[i][1] + f[1]) / 2, i % 2 ? z * 0.6 : z); } c.closePath();
};
const GR = ["#c9f56b", "#6fd62f", "#3a9a2a"], HORN = ["#fff3c4", "#ffc53d", "#e08a1a"], ZU = ["#ffa3bd", "#ff5c8a", "#d42f66"];
const spiegel = (d, f) => c => { c.save(); c.scale(d, 1); f(c); c.restore(); };
const horn = (x, y, h, k = 0.2) => c => { c.beginPath(); c.moveTo(x - 0.13, y); c.quadraticCurveTo(x - 0.1, y - h * 0.65, x + k, y - h); c.quadraticCurveTo(x + k * 0.95, y - h * 0.4, x + 0.15, y + 0.06); c.closePath(); };
/** Zunge hängt von (x, y) l lang nach unten, b = halbe Breite, s = Spitze zur Seite */
const zunge = (x, y, l, b, s) => c => { c.beginPath(); c.moveTo(x - b * 0.85, y); c.bezierCurveTo(x - b * 1.05, y + l * 0.5, x + s - b * 1.15, y + l, x + s, y + l); c.bezierCurveTo(x + s + b * 1.15, y + l, x + b * 1.05, y + l * 0.5, x + b * 0.85, y); c.closePath(); };
const falte = (c, x, y, l, s) => linie(c, 0.04, "#b31f55", x, y + 0.03, x + s * 0.2, y + l * 0.4, x + s * 0.55, y + l * 0.68);

const A = { idee: "Spitzohr-Kobold: Zwinkern mit Pling, Zunge schnellt heraus", draw: raum((c, t) => {
  const T = 1.6, z = 1 - 0.8 * huegel(t, 0.95, 0.28, T), zw = huegel(t, 0.1, 0.46, T), sch = Math.sin(t / T * TAU), wip = Math.sin(t / T * TAU * 3), ohr = zw * 0.07;
  c.rotate(-0.09 + sch * 0.06); c.translate(0, 0.02);
  const kopf = c => { c.beginPath(); c.moveTo(0, -0.42); c.bezierCurveTo(0.42, -0.42, 0.62, -0.18, 0.62, 0.12); c.bezierCurveTo(0.62, 0.46, 0.3, 0.64, 0, 0.64); c.bezierCurveTo(-0.3, 0.64, -0.62, 0.46, -0.62, 0.12); c.bezierCurveTo(-0.62, -0.18, -0.42, -0.42, 0, -0.42); c.closePath(); };
  const ohrP = d => spiegel(d, c => { c.beginPath(); c.moveTo(0.46, -0.2); c.quadraticCurveTo(0.64, -0.3, 0.85, -0.24 - ohr); c.quadraticCurveTo(0.8, 0.1, 0.52, 0.24); c.closePath(); }), h = d => spiegel(d, horn(0.24, -0.32, 0.5, 0.14));
  const l = 0.14 + 0.42 * z, zg = zunge(0.08, 0.31, l, 0.17, wip * 0.05 * z);
  rand(c, ohrP(1), ohrP(-1), h(1), h(-1), kopf, zg);
  for (const d of [-1, 1]) { teil(c, ohrP(d), GR); spiegel(d, c => { c.beginPath(); c.moveTo(0.6, -0.14); c.quadraticCurveTo(0.68, -0.18, 0.76, -0.17 - ohr); c.quadraticCurveTo(0.72, 0.0, 0.62, 0.08); c.closePath(); c.fillStyle = "#ff9db5"; c.fill(); })(c); teil(c, h(d), HORN, c => { for (const y of [-0.45, -0.6]) linie(c, 0.045, "#e08a1a", d * 0.1, y, d * 0.42, y - 0.06); }); }
  teil(c, kopf, GR); glanz(c, -0.34, -0.2); wangen(c, 0.43, 0.24, "rgba(255,160,150,.75)");
  auge(c, -0.23, 0.0, 0.2, 0.22, 0.05);
  if (zw > 0.5) { c.beginPath(); c.moveTo(0.38, -0.09); c.lineTo(0.17, 0.01); c.lineTo(0.38, 0.1); stroke(c, 0.08); } else auge(c, 0.25, 0.0, 0.19, -0.1, 0.05);
  linie(c, 0.085, "#24661c", -0.4, -0.26 - 0.03 * z, -0.24, -0.35 - 0.03 * z, -0.08, -0.25); linie(c, 0.085, "#24661c", 0.12, -0.18, 0.4, -0.25 + zw * 0.05);
  c.beginPath(); c.moveTo(-0.27, 0.27); c.quadraticCurveTo(0.08, 0.42, 0.37, 0.2); c.quadraticCurveTo(0.34, 0.5, 0.08, 0.5); c.quadraticCurveTo(-0.18, 0.49, -0.27, 0.27); c.closePath(); c.fillStyle = "#6b1630"; c.fill(); stroke(c, 0.06);
  c.beginPath(); c.moveTo(-0.2, 0.31); c.lineTo(-0.13, 0.42); c.lineTo(-0.07, 0.34); c.closePath(); c.fillStyle = "#fff"; c.fill(); stroke(c, 0.03);
  teil(c, zg, ZU, null, 0.03, 0.05); falte(c, 0.08, 0.31, l, wip * 0.05 * z);
  const pl = mitte(t, 0, T); if (pl > -0.12 && pl < 0.5) { const u = (pl + 0.12) / 0.62, s = Math.sin(u * Math.PI) * 0.17, p = stern(0.6 + u * 0.06, -0.42 - u * 0.08, s, s * 0.42, 4, u * 0.8, 0.02); c.lineWidth = 0.1; c.strokeStyle = INK; p(c); c.stroke(); c.fillStyle = "#fff27a"; c.fill(); }
}) };

const B = { idee: "Nänänä: Hände an den Schläfen, Finger wackeln, schielt", draw: raum((c, t) => {
  const T = 1.4, w = t / T * TAU, zw = huegel(t, 0.95, 0.24, T), wip = Math.sin(w * 4), hub = Math.abs(Math.sin(w)) * 0.03;
  c.scale(0.96, 0.96); c.translate(0, -hub); c.rotate(Math.sin(w) * 0.05);
  const G2 = ["#b8f7a0", "#3ecb5f", "#18874a"];
  const kopf = c => { c.beginPath(); c.moveTo(-0.3, -0.42); c.quadraticCurveTo(0, -0.5, 0.3, -0.42); c.bezierCurveTo(0.52, -0.36, 0.44, -0.05, 0.53, 0.18); c.bezierCurveTo(0.62, 0.5, 0.34, 0.62, 0, 0.62); c.bezierCurveTo(-0.34, 0.62, -0.62, 0.5, -0.53, 0.18); c.bezierCurveTo(-0.44, -0.05, -0.52, -0.36, -0.3, -0.42); c.closePath(); };
  const h = d => spiegel(d, horn(0.2, -0.36, 0.46, 0.06));
  // Hand: Handfläche und drei dicke Finger, erst alles in Konturbreite, dann alles in Farbe
  const hand = (c, d, plus, col) => spiegel(d, c => { [-1.25, -0.5, 0.25].forEach((a0, i) => { const a = a0 + Math.sin(w * 3 + i * 1.2 + d) * 0.16, R = 0.27; linie(c, 0.125 + plus, col, 0.55, -0.04, 0.57 + Math.cos(a) * R, -0.05 + Math.sin(a) * R); }); circ(c, 0.53, -0.01, 0.12 + plus / 2); c.fillStyle = col; c.fill(); })(c);
  const l = 0.42 + Math.sin(w * 2) * 0.05, zg = zunge(0, 0.34, l, 0.18, wip * 0.09);
  rand(c, h(1), h(-1), kopf, zg); for (const d of [-1, 1]) hand(c, d, L * 2 + RAND * 2, "#fff");
  for (const d of [-1, 1]) teil(c, h(d), HORN);
  teil(c, kopf, G2); glanz(c, -0.3, -0.27, -0.4, 0.9); for (const d of [-1, 1]) { hand(c, d, L * 2, INK); hand(c, d, 0, "#d8f54a"); spiegel(d, c => linie(c, 0.045, "#8fbf1f", 0.46, 0.06, 0.53, 0.11, 0.6, 0.06))(c); }
  c.fillStyle = "#18874a"; for (const [x, y] of [[-0.37, 0.4], [-0.44, 0.29], [0.41, 0.34]]) { circ(c, x, y, 0.035); c.fill(); }
  auge(c, -0.18, -0.06, 0.2, 0.34, 0.12, 0.48); if (zw > 0.5) { c.beginPath(); c.moveTo(0.33, -0.13); c.lineTo(0.12, -0.04); c.lineTo(0.33, 0.06); stroke(c, 0.08); } else auge(c, 0.21, -0.06, 0.22, -0.34, 0.12, 0.48);
  c.beginPath(); c.moveTo(-0.33, 0.25); c.quadraticCurveTo(0, 0.31, 0.33, 0.25); c.quadraticCurveTo(0.3, 0.5, 0, 0.51); c.quadraticCurveTo(-0.3, 0.5, -0.33, 0.25); c.closePath(); c.fillStyle = "#6b1630"; c.fill(); stroke(c, 0.06);
  c.beginPath(); c.roundRect(-0.09, 0.275, 0.18, 0.09, 0.02); c.fillStyle = "#fff"; c.fill(); stroke(c, 0.03);
  teil(c, zg, ZU, null, 0.03, 0.05); falte(c, 0, 0.34, l, wip * 0.09);
}) };

const C = { idee: "Zunge rollt sich aus wie eine Partytröte", draw: raum((c, t) => {
  const T = 1.5, u = 1 - huegel(t, 0.78, 0.42, T), w = t / T * TAU, wip = Math.sin(w * 4) * u;
  c.scale(0.92, 0.92); c.rotate(-0.05 * u); c.translate(-0.02 * u, 0.04);
  const G3 = ["#dcff8a", "#8fdc2e", "#4b9a1e"];
  const kopf = c => { c.beginPath(); c.moveTo(-0.3, -0.42); c.bezierCurveTo(0.08, -0.5, 0.3, -0.22, 0.28, 0.06); c.bezierCurveTo(0.34, 0.4, 0.14, 0.64, -0.2, 0.64); c.bezierCurveTo(-0.58, 0.64, -0.76, 0.38, -0.74, 0.08); c.bezierCurveTo(-0.72, -0.22, -0.55, -0.38, -0.3, -0.42); c.closePath(); };
  const h1 = c => { c.beginPath(); c.moveTo(-0.6, -0.2); c.bezierCurveTo(-0.72, -0.4, -0.7, -0.52, -0.56, -0.68); c.bezierCurveTo(-0.52, -0.5, -0.46, -0.44, -0.34, -0.38); c.closePath(); };
  const h2 = c => { c.beginPath(); c.moveTo(-0.16, -0.38); c.bezierCurveTo(-0.16, -0.62, -0.06, -0.78, 0.16, -0.84); c.bezierCurveTo(0.08, -0.64, 0.1, -0.5, 0.14, -0.28); c.closePath(); };
  const R = 0.2 - 0.07 * u, x1 = 0.24 + 0.42 * u, y1 = 0.27 - 0.03 * u + wip * 0.03, zy = 0.33;
  const zg = c => { c.beginPath(); c.moveTo(-0.12, zy - 0.09); c.quadraticCurveTo(0.2, zy - 0.02, x1 - R * 0.2, y1 + R - 0.2); c.lineTo(x1, y1 + R * 0.5); c.lineTo(x1, y1 + R); c.quadraticCurveTo(0.2, zy + 0.18, -0.12, zy + 0.11); c.closePath(); }, rolle = c => circ(c, x1 + 0.02, y1, R);
  rand(c, h1, h2, kopf, zg, rolle);
  teil(c, h1, HORN); teil(c, h2, HORN, c => { for (const y of [-0.5, -0.64]) linie(c, 0.045, "#e08a1a", -0.2, y + 0.04, 0.16, y - 0.03); });
  teil(c, kopf, G3); glanz(c, -0.5, -0.17); c.fillStyle = "rgba(255,160,150,.75)"; c.beginPath(); c.ellipse(-0.5, 0.26, 0.11, 0.08, 0, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(-0.42, 0.24); c.quadraticCurveTo(-0.1, 0.3, 0.2, 0.18); c.quadraticCurveTo(0.24, 0.5, -0.06, 0.51); c.quadraticCurveTo(-0.34, 0.5, -0.42, 0.24); c.closePath(); c.fillStyle = "#6b1630"; c.fill(); stroke(c, 0.06);
  c.beginPath(); c.moveTo(-0.34, 0.27); c.lineTo(-0.26, 0.38); c.lineTo(-0.2, 0.28); c.closePath(); c.fillStyle = "#fff"; c.fill(); stroke(c, 0.03);
  teil(c, zg, ZU, null, 0, 0.05); teil(c, rolle, ZU, null, 0.02, 0.03);
  c.beginPath(); for (let i = 0; i <= 24; i++) { const q = i / 24, a = Math.PI * 0.5 - q * TAU * 1.25; c.lineTo(x1 + 0.02 + Math.cos(a) * R * (0.95 - q * 0.8), y1 + Math.sin(a) * R * (0.95 - q * 0.8)); } stroke(c, 0.045);
  if (u > 0.5) { c.beginPath(); c.moveTo(-0.55, -0.09); c.lineTo(-0.34, 0.01); c.lineTo(-0.55, 0.1); stroke(c, 0.08); } else auge(c, -0.42, 0.0, 0.18, 0.25, 0);
  auge(c, -0.02, -0.03, 0.21, 0.24, 0.12); linie(c, 0.085, "#2f6b12", -0.14, -0.28 - 0.04 * u, 0.02, -0.38 - 0.04 * u, 0.16, -0.25);
  if (u > 0.8) for (const a of [-0.7, 0.05, 0.8]) { const q = R + 0.12 + Math.abs(wip) * 0.03; for (const [lw, col] of [[0.11, INK], [0.05, "#fff27a"]]) linie(c, lw, col, x1 + 0.02 + Math.cos(a) * q * 0.86, y1 + Math.sin(a) * q * 0.95, x1 + 0.02 + Math.cos(a) * (q + 0.02), y1 + Math.sin(a) * (q + 0.05)); }
}) };
export const varianten = [A, B, C];
