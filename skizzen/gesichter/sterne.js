// Gesicht Sternaugen: ein begeisterter Stern strahlt. Einheit = r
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
/** Runder Stern: n Zacken, R außen (Zahl oder je Zacke), q innen, w Drehung, z Rundung */
const stern = (x, y, R, q, n = 5, w = 0, z = 0.1) => c => {
  const e = []; for (let i = 0; i < n * 2; i++) { const a = w - Math.PI / 2 + i * Math.PI / n, d = i % 2 ? q : typeof R === "function" ? R(i / 2) : R; e.push([x + Math.cos(a) * d, y + Math.sin(a) * d]); }
  c.beginPath(); const m = [(e[0][0] + e[2 * n - 1][0]) / 2, (e[0][1] + e[2 * n - 1][1]) / 2]; c.moveTo(...m); for (let i = 0; i < 2 * n; i++) { const f = e[(i + 1) % (2 * n)]; c.arcTo(...e[i], (e[i][0] + f[0]) / 2, (e[i][1] + f[1]) / 2, i % 2 ? z * 0.6 : z); } c.closePath();
};
const GOLD = ["#fff6a8", "#ffce2e", "#f08a12"];
/** Großer Lachmund mit Zahnreihe und Zunge */
function lachen(c, x, y, b, h) {
  const p = () => { c.beginPath(); c.moveTo(x - b, y); c.quadraticCurveTo(x, y + h * 0.16, x + b, y); c.bezierCurveTo(x + b * 0.95, y + h * 1.25, x - b * 0.95, y + h * 1.25, x - b, y); c.closePath(); };
  p(); c.fillStyle = "#7a1f3b"; c.fill(); c.save(); c.clip(); c.fillStyle = "#ff6f91"; c.beginPath(); c.ellipse(x, y + h * 0.98, b * 0.62, h * 0.42, 0, 0, TAU); c.fill(); c.beginPath(); c.rect(x - b, y - 0.05, b * 2, 0.05 + h * 0.3); c.fillStyle = "#fff"; c.fill(); c.restore(); p(); stroke(c, 0.065);
}
const sternauge = (c, x, y, s, w, col = "#ff3f8e", lw = 0.06) => { stern(x, y, s, s * 0.54, 5, w, s * 0.18)(c); c.fillStyle = col; c.fill(); stroke(c, lw); circ(c, x - s * 0.24, y - s * 0.2, s * 0.19); c.fillStyle = "#fff"; c.fill(); };
const funke = (c, x, y, s, w = 0, col = "#fff27a") => { if (s < 0.06) return; const p = stern(x, y, s, s * 0.4, 4, w, s * 0.1); p(c); c.strokeStyle = INK; c.lineWidth = 0.1; c.stroke(); c.fillStyle = col; c.fill(); };

const A = { idee: "Goldstern hüpft vor Freude, Strahlen schießen heraus", draw: raum((c, t) => {
  const T = 1.2, w = t / T * TAU, h = Math.abs(Math.cos(w)), q = 1 + 0.07 * (h - 0.6);
  for (let i = 0; i < 5; i++) { const a = Math.PI / 2 + i * TAU / 5, u = 0.5 + 0.5 * Math.cos(w * 2 - i * 0.5), r0 = 0.6 + 0.04 * u, r1 = 0.74 + 0.13 * u; for (const [b, col] of [[0.24, "#fff"], [0.16, INK], [0.085, i % 2 ? "#ff7ab8" : "#5fe0ff"]]) linie(c, b, col, Math.cos(a) * r0, Math.sin(a) * r0, Math.cos(a) * r1, Math.sin(a) * r1); }
  c.translate(0, 0.07 - h * 0.05); c.scale(2 - q, q); c.rotate(Math.sin(w) * 0.07);
  const k = stern(0, 0, 0.92, 0.55, 5, 0, 0.17); rand(c, k); teil(c, k, GOLD); glanz(c, -0.07, -0.55, -1.1, 0.9); wangen(c, 0.43, 0.13, "rgba(255,90,110,.55)", 0.085);
  const s = 0.2 + 0.035 * Math.cos(w * 2); sternauge(c, -0.22, -0.1, s, Math.sin(w) * 0.25); sternauge(c, 0.22, -0.1, s, -Math.sin(w) * 0.25); lachen(c, 0, 0.13, 0.27, 0.28 + 0.05 * h);
}) };

const B = { idee: "Sternschnuppe düst mit buntem Schweif, Funken sprühen", draw: raum((c, t) => {
  const T = 1.2, w = t / T * TAU, cx = 0.3, cy = -0.28 + Math.sin(w) * 0.02; c.scale(0.97, 0.97);
  // Schweif: ein Umriss aus drei flatternden Bändern, u = 0 am Stern, 1 am Ende, m = quer
  const pu = Math.sin(w * 2) * 0.03, len = [0.98 + pu, 1.24 - pu, 0.92 + pu], ort = (d, m) => { const q = m * (1 - d * 0.42) + Math.sin(w * 2 - d * 5) * 0.05 * d; return [cx - d * 0.74 + q * 0.67, cy + d * 0.67 + q * 0.74]; };
  const kante = (c, m, a, b) => { for (let i = 0; i <= 8; i++) c.lineTo(...ort(a + (b - a) * i / 8, m)); }, band = i => c => { const m = (i - 1.5) * 0.27; c.beginPath(); kante(c, m, 0, len[i] - 0.3); c.lineTo(...ort(len[i], m + 0.135)); kante(c, m + 0.27, len[i] - 0.3, 0); c.closePath(); };
  const schweif = c => { c.beginPath(); kante(c, -0.405, 0, len[0] - 0.3); for (const i of [0, 1, 2]) { const m = (i - 1.5) * 0.27; c.lineTo(...ort(len[i] - 0.3, m)); c.lineTo(...ort(len[i], m + 0.135)); c.lineTo(...ort(len[i] - 0.3, m + 0.27)); } kante(c, 0.405, len[2] - 0.3, 0); c.closePath(); };
  const k = stern(cx, cy, 0.62, 0.38, 5, 0.38 + Math.sin(w) * 0.06, 0.13);
  rand(c, schweif, k); schweif(c); stroke(c, L); ["#ff5fae", "#8d5bff", "#38c6f4"].forEach((col, i) => { band(i)(c); c.fillStyle = col; c.fill(); }); for (const m of [-0.27, 0.23]) { c.beginPath(); kante(c, m, 0.3, 0.66); c.lineWidth = 0.045; c.strokeStyle = "rgba(255,255,255,.6)"; c.stroke(); } schweif(c); stroke(c, L);
  teil(c, k, GOLD); c.save(); c.translate(cx, cy); c.rotate(0.2 + Math.sin(w) * 0.06); glanz(c, -0.02, -0.4, -0.9, 0.7); wangen(c, 0.33, 0.12, "rgba(255,90,110,.55)", 0.07);
  for (const d of [-1, 1]) sternauge(c, d * 0.17, -0.07, 0.175 + 0.02 * Math.cos(w * 2 + d), d * Math.sin(w) * 0.25, "#ff3f8e", 0.055);
  lachen(c, 0, 0.12, 0.2, 0.21 + 0.03 * Math.cos(w * 2)); c.restore();
  for (const [n, x, y] of [[0, -0.62, -0.02], [0.5, 0.08, 0.66]]) { const u = (t / T + n + 0.35) % 1; funke(c, x - u * 0.08, y + u * 0.08, 0.15 * Math.sin(u * Math.PI), u); }
}) };

const C = { idee: "Hält sich vor Staunen die Wangen, Zacken pulsieren wie eine kleine Supernova", draw: raum((c, t) => {
  const T = 1.4, w = t / T * TAU, puls = Math.cos(w * 2), n = 9;
  const k = stern(0, 0, i => 0.86 + 0.09 * Math.cos(w * 2 - i * TAU * 3 / n), 0.64, n, Math.sin(w) * 0.06, 0.09), innen = stern(0, 0, i => 0.69 + 0.05 * Math.cos(w * 2 - i * TAU * 3 / n), 0.56, n, Math.sin(w) * 0.06, 0.06);
  rand(c, k); teil(c, k, ["#ffb3e2", "#ff4fa5", "#b81f77"]); innen(c); { const g = c.createRadialGradient(-0.25, -0.3, 0.05, 0, 0, 0.75); g.addColorStop(0, "#d3a2ff"); g.addColorStop(0.7, "#8e50ff"); g.addColorStop(1, "#7238ea"); c.fillStyle = g; } c.fill(); glanz(c, -0.3, -0.42, -0.7, 0.9);
  c.save(); c.translate(0, -0.02 - 0.015 * puls); for (const d of [-1, 1]) { circ(c, d * 0.24, -0.1, 0.235); c.fillStyle = "#fff"; c.fill(); stroke(c, 0.055); circ(c, d * 0.24, -0.1, 0.172); c.fillStyle = INK; c.fill(); const s = 0.16 + 0.018 * puls; stern(d * 0.24, -0.09, s, s * 0.5, 5, d * w / 5, 0.02)(c); c.fillStyle = "#ffe14d"; c.fill(); circ(c, d * 0.24 - 0.09, -0.2, 0.035); c.fillStyle = "#fff"; c.fill(); }
  c.beginPath(); c.ellipse(0, 0.29, 0.12 + 0.01 * puls, 0.13 + 0.035 * puls, 0, 0, TAU); c.fillStyle = "#7a1f3b"; c.fill(); c.save(); c.clip(); c.fillStyle = "#ff6f91"; circ(c, 0, 0.42, 0.1); c.fill(); c.restore(); c.beginPath(); c.ellipse(0, 0.29, 0.12 + 0.01 * puls, 0.13 + 0.035 * puls, 0, 0, TAU); stroke(c, 0.06); c.restore();
  for (const d of [-1, 1]) { c.save(); c.scale(d, 1); c.translate(0.38, 0.3 - 0.02 * puls); c.rotate(-0.25); const p = c => { c.beginPath(); c.moveTo(0.14, 0.12); c.bezierCurveTo(0.2, -0.02, 0.16, -0.22, 0.03, -0.22); c.bezierCurveTo(-0.07, -0.22, -0.08, -0.12, -0.07, -0.05); c.bezierCurveTo(-0.2, -0.13, -0.25, 0.02, -0.12, 0.08); c.bezierCurveTo(-0.08, 0.19, 0.09, 0.2, 0.14, 0.12); c.closePath(); }; teil(c, p, GOLD, null, 0.02, 0.05); c.restore(); }
}) };
export const varianten = [A, B, C];
