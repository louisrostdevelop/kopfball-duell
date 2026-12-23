// Gesicht Nervös: Wackelpudding schwitzt, zittert und beißt die Zähne zusammen. Einheit = r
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
const LILA = ["#e3b8ff", "#a764f0", "#6d34b8"], TUERKIS = ["#b9fff2", "#3bd6d0", "#158f9e"], MANGO = ["#ffe0a0", "#ff9a3d", "#d65f1c"], NASS = ["#e8faff", "#6fd0ff", "#2c93e0"];
/** Verformt alle Punkte eines Umrisses: wackel(x, y) -> [x, y]; b = Liste aus Bezier-Stücken */
const form = (start, stuecke, W) => c => { c.beginPath(); c.moveTo(...W(...start)); for (const s of stuecke) { const p = []; for (let i = 0; i < s.length; i += 2) p.push(...W(s[i], s[i + 1])); p.length === 2 ? c.lineTo(...p) : p.length === 4 ? c.quadraticCurveTo(...p) : c.bezierCurveTo(...p); } c.closePath(); };
const tropfen = (x, y, s, a = 0) => c => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, -s * 1.5); c.bezierCurveTo(s * 0.3, -s * 0.8, s, -s * 0.3, s, s * 0.2); c.arc(0, s * 0.2, s, 0, Math.PI); c.bezierCurveTo(-s, -s * 0.3, -s * 0.3, -s * 0.8, 0, -s * 1.5); c.closePath(); c.restore(); };
function schweiss(c, x, y, s, a = 0, aussen = false) { if (s < 0.04) return; const p = tropfen(x, y, s, a), k = Math.min(1, s / 0.08); if (aussen) { p(c); c.strokeStyle = "#fff"; c.lineWidth = 0.14 * k; c.stroke(); } p(c); c.fillStyle = NASS[1]; c.fill(); stroke(c, 0.055 * k); circ(c, x - s * 0.3, y + s * 0.15, s * 0.28); c.fillStyle = "#fff"; c.fill(); }
/** Zusammengebissene Zähne: b x h, auf = Spalt beim Klappern, n Zähne */
function zaehne(c, x, y, b, h, auf = 0, n = 5, w = 0) {
  const p = () => { c.beginPath(); c.moveTo(x - b, y - h * 0.7); c.quadraticCurveTo(x - b * 0.5, y - h * (1.2 + w), x, y - h); c.quadraticCurveTo(x + b * 0.5, y - h * (0.8 - w), x + b, y - h * 0.7); c.quadraticCurveTo(x + b * 1.22, y, x + b, y + h * 0.8); c.quadraticCurveTo(x + b * 0.5, y + h * (0.8 - w), x, y + h); c.quadraticCurveTo(x - b * 0.5, y + h * (1.2 + w), x - b, y + h * 0.8); c.quadraticCurveTo(x - b * 1.22, y, x - b, y - h * 0.7); c.closePath(); };
  p(); c.fillStyle = "#fff"; c.fill(); c.save(); c.clip(); for (let i = 1; i < n; i++) { const q = x - b + 2 * b * i / n; linie(c, 0.035, INK, q, y - h * 1.3, q, y + h * 1.3); } linie(c, 0.045 + auf, "#5a1838", x - b * 1.3, y, x + b * 1.3, y); c.restore(); p(); stroke(c, 0.065);
}
const brauen = (c, x, y, col, hoch = 0) => { for (const d of [-1, 1]) linie(c, 0.08, col, d * (x + 0.14), y + 0.06, d * x, y - 0.03, d * (x - 0.13), y - 0.1 - hoch); };

const A = { idee: "Gestürzter Pudding auf dem Teller, wackelt von unten nach oben", draw: raum((c, t) => {
  const T = 1.2, w = t / T * TAU, zit = Math.sin(w * 9) * 0.012, wa = Math.sin(w * 2);
  const W = (x, y) => { const h = cl((0.6 - y) / 1.2); return [x * (1 - 0.05 * Math.sin(w * 4 + 1) * h) + wa * 0.13 * h * h + zit, y + Math.sin(w * 4) * 0.03 * h]; };
  c.scale(0.93, 0.93); const teller = c => { c.beginPath(); c.ellipse(0, 0.63, 0.74, 0.16, 0, 0, TAU); };
  const pud = form([-0.36, -0.62], [[-0.2, -0.72, 0.2, -0.72, 0.36, -0.62], [0.46, -0.55, 0.52, 0.1, 0.62, 0.48], [0.62, 0.64, 0.46, 0.64], [0.32, 0.72, 0.24, 0.62], [0.1, 0.72, 0, 0.64], [-0.1, 0.72, -0.24, 0.62], [-0.32, 0.72, -0.46, 0.64], [-0.62, 0.64, -0.62, 0.48], [-0.52, 0.1, -0.46, -0.55, -0.36, -0.62]], W);
  rand(c, teller, pud); teil(c, teller, ["#fff", "#dfe9ff", "#9fb4e0"], null, 0, 0.05);
  teil(c, pud, LILA, c => {
    for (const x of [-0.42, 0.42]) linie(c, 0.06, "rgba(90,30,160,.35)", ...W(x * 0.72, -0.4), ...W(x * 0.86, 0.1), ...W(x * 1.0, 0.7));
    form([-0.7, -0.9], [[0.7, -0.9], [0.62, -0.46], [0.5, -0.3, 0.4, -0.45], [0.32, -0.55, 0.22, -0.48], [0.1, -0.4, 0.0, -0.49], [-0.1, -0.56, -0.18, -0.44], [-0.28, -0.26, -0.37, -0.42], [-0.48, -0.5, -0.7, -0.46]], W)(c); c.fillStyle = "#ff6aa8"; c.fill(); stroke(c, 0.05);
  });
  c.save(); c.translate(...W(0, 0)); c.rotate(wa * 0.05); glanz(c, -0.22, -0.54, -0.2, 0.9);
  const b = Math.sin(w) * 0.16; auge(c, -0.2, 0, 0.19, b, 0.05, 0.4); auge(c, 0.2, 0, 0.19, b, 0.05, 0.4); brauen(c, 0.24, -0.21, "#4a1f86");
  zaehne(c, 0, 0.35, 0.31, 0.12, 0.02 + 0.03 * Math.abs(Math.sin(w * 4)), 5, Math.sin(w * 4) * 0.25); c.restore();
  const f = (t / T) % 1, g = (t / T + 0.5) % 1; schweiss(c, 0.4 + wa * 0.05 + f * 0.09, -0.24 + f * f * 0.6, 0.1 * glatt(f * 5) * glatt((1 - f) * 6)); schweiss(c, -0.42 + wa * 0.05 - g * 0.09, -0.2 + g * g * 0.6, 0.09 * glatt(g * 5) * glatt((1 - g) * 6));
}) };

const B = { idee: "Götterspeise-Würfel kaut Nägel, Blick huscht hin und her", draw: raum((c, t) => {
  c.scale(0.98, 0.98); const T = 1.6, w = t / T * TAU, zit = Math.sin(w * 11) * 0.012, wa = Math.sin(w * 2) * 0.09, q = Math.sin(w * 4) * 0.03, blick = Math.max(-1, Math.min(1, Math.sin(w) * 3)) * 0.36;
  const W = (x, y) => { const h = (0.68 - y) / 1.2; return [x * (1 + q * (1 - 2 * Math.abs(h - 0.5))) + wa * h + zit - 0.02, y + q * h * 0.8]; };
  const huelle = form([-0.6, -0.28], [[-0.58, -0.38, -0.46, -0.48], [-0.32, -0.62, -0.18, -0.6], [0.1, -0.57, 0.52, -0.6], [0.66, -0.6, 0.65, -0.46], [0.62, 0, 0.64, 0.34], [0.64, 0.44, 0.5, 0.58], [0.44, 0.67, 0.3, 0.66], [-0.1, 0.62, -0.48, 0.66], [-0.6, 0.67, -0.6, 0.54], [-0.56, 0.1, -0.6, -0.28]], W);
  rand(c, huelle); teil(c, huelle, TUERKIS, c => {
    form([0.44, -0.32], [[0.68, -0.66], [0.8, 0.4], [0.42, 0.72], [0.38, 0.2, 0.44, -0.32]], W)(c); c.fillStyle = "rgba(12,110,135,.5)"; c.fill();
    form([-0.62, -0.32], [[-0.36, -0.7], [0.75, -0.7], [0.44, -0.33], [0, -0.29, -0.62, -0.32]], W)(c); c.fillStyle = "#dcfff8"; c.fill();
    for (const p of [[-0.6, -0.31, 0, -0.29, 0.44, -0.32], [0.44, -0.32, 0.39, 0.2, 0.42, 0.68], [0.44, -0.32, 0.55, -0.44, 0.64, -0.56]]) linie(c, 0.05, "#f2fffd", ...W(p[0], p[1]), ...W(p[2], p[3]), ...W(p[4], p[5]));
    c.fillStyle = "rgba(255,255,255,.7)"; for (const [x, y, s, n] of [[-0.48, 0.44, 0.045, 0], [-0.42, 0.55, 0.03, 1], [0.53, 0.1, 0.035, 2], [0.52, -0.12, 0.025, 3]]) { circ(c, ...W(x, y + Math.sin(w * 2 + n) * 0.03), s); c.fill(); }
  });
  c.save(); c.translate(...W(-0.08, 0.1)); c.rotate(wa * 0.3);
  auge(c, -0.21, -0.14, 0.19, blick, 0.02, 0.38); auge(c, 0.19, -0.14, 0.21, blick, 0.02, 0.38); brauen(c, 0.22, -0.4, "#0c6272"); zaehne(c, 0, 0.2, 0.29, 0.12, 0.02, 6);
  for (const d of [-1, 1]) { const y = 0.38 + Math.sin(w * 8 + d) * 0.022, x = d * 0.2; for (const [lw, col] of [[0.2, INK], [0.09, "#8ff5ea"]]) for (const i of [0, 1, 2]) linie(c, lw, col, x + d * (i * 0.105 - 0.07), y - 0.07, x + d * (i * 0.1 - 0.05), y + 0.05); }
  c.restore(); const f = (t / T * 2) % 1; schweiss(c, ...W(0.34, -0.4 + f * f * 0.55), 0.095 * glatt(f * 5) * glatt((1 - f) * 6));
  for (const [n, d] of [[0, -1], [0.5, 1]]) { const u = (t / T * 2 + n) % 1; schweiss(c, d * (0.46 + u * 0.16), -0.6 + (u - 0.4) ** 2 * 0.5, 0.095 * Math.sin(u * Math.PI), d * 0.9, true); }
}) };

const C = { idee: "Pudding im Dessertglas: schwappt, Sahne und Kirsche halten gerade noch", draw: raum((c, t) => {
  const T = 1.6, w = t / T * TAU, zit = Math.sin(w * 11) * 0.01, S = h => Math.sin(w - h * 1.2) * 0.13 * h * h + Math.sin(w * 4 - h * 4) * 0.02 * h, W = (x, y) => { const h = cl((0.36 - y) / 0.9) * 1.1; return [x * (1 + Math.sin(w * 4 - h * 4) * 0.035) + S(h) + zit, y + Math.sin(w * 4 - 1) * 0.02 * h]; };
  c.scale(0.95, 0.95); c.translate(0, 0.03);
  const kuppel = form([-0.55, 0.4], [[-0.68, 0.0, -0.52, -0.44, 0, -0.46], [0.52, -0.44, 0.68, 0.0, 0.55, 0.4]], W);
  const glas = c => { c.beginPath(); c.moveTo(-0.66 + zit, 0.27); c.lineTo(0.66 + zit, 0.27); c.bezierCurveTo(0.62, 0.52, 0.36, 0.6, 0.12, 0.64); c.lineTo(0.12, 0.7); c.quadraticCurveTo(0.36, 0.7, 0.38, 0.83); c.lineTo(-0.38, 0.83); c.quadraticCurveTo(-0.36, 0.7, -0.12, 0.7); c.lineTo(-0.12, 0.64); c.bezierCurveTo(-0.36, 0.6, -0.62, 0.52, -0.66 + zit, 0.27); c.closePath(); };
  const sahne = form([-0.38, -0.38], [[-0.44, -0.56, -0.24, -0.58], [-0.14, -0.72, 0, -0.68], [0.16, -0.72, 0.24, -0.58], [0.44, -0.56, 0.38, -0.38], [0.28, -0.26, 0.18, -0.38], [0.06, -0.24, -0.06, -0.37], [-0.2, -0.24, -0.38, -0.38]], W);
  const [kx, ky] = W(0, -0.74), kipp = Math.sin(w - 2.2) * 0.4, k = c => circ(c, kx + kipp * 0.16, ky + Math.abs(kipp) * 0.04, 0.125);
  rand(c, kuppel, glas, sahne, k); teil(c, kuppel, MANGO); teil(c, k, ["#ff9aa8", "#f0324f", "#a8142f"], null, 0.02, 0.04); circ(c, kx + kipp * 0.16 - 0.04, ky - 0.04, 0.03); c.fillStyle = "#fff"; c.fill(); teil(c, sahne, ["#fff", "#fff6e6", "#e9c9a0"], null, 0.02, 0.05);
  c.save(); c.translate(...W(0, -0.06)); c.rotate(Math.sin(w - 0.9) * 0.08); auge(c, -0.21, 0, 0.18, 0, -0.26, 0.4); auge(c, 0.21, 0, 0.18, 0, -0.26, 0.4); brauen(c, 0.27, -0.2, "#8a3208", 0.01); c.restore();
  teil(c, glas, ["#f2fdff", "#a9e4ff", "#5aa9e6"], c => { c.beginPath(); c.moveTo(-0.55, 0.36); c.lineTo(0.55, 0.36); c.bezierCurveTo(0.48, 0.5, 0.3, 0.55, 0, 0.56); c.bezierCurveTo(-0.3, 0.55, -0.48, 0.5, -0.55, 0.36); c.fillStyle = "#ffb35c"; c.fill(); linie(c, 0.05, "#fff", -0.44, 0.42, -0.36, 0.49, -0.24, 0.51); }, 0.02, 0.04);
  zaehne(c, S(0.2) + zit, 0.25, 0.27, 0.115, 0.02 + 0.045 * Math.max(0, Math.sin(w * 6)), 5);
  for (const [n, d, h] of [[0.1, -1, 0], [0.6, 1, 0], [0.35, 1, 0.24], [0.85, -1, 0.24]]) { const u = (t / T * 2 + n) % 1; schweiss(c, d * (0.6 + u * 0.16), -0.36 + h - Math.sin(u * 2.6) * 0.14 + u * 0.14, 0.105 * Math.sin(u * Math.PI), d * (0.9 + u * 0.6), true); }
}) };
export const varianten = [A, B, C];
